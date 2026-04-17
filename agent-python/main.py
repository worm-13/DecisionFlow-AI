from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import os
import json
from openai import OpenAI

from typing import Optional

app = FastAPI()

# ⚠️ 此处需配置您的 DeepSeek API Key。若是MVP可以直接用Mock数据替换此处API调用逻辑
client = OpenAI(
    api_key=os.environ.get("DEEPSEEK_API_KEY", "sk-5ac2bd8260a2417eae3098ef313711bd"),
    base_url="https://api.deepseek.com"
)

class UserInput(BaseModel):
    user_input: str
    user_profile: Optional[dict] = None

# =============== 🧠 Agent Prompts ===============

TASK_AGENT_PROMPT = """你是一个严谨的信息提取专家。请从用户输入中提取学习目标、可用时间和当前水平。
绝对不能进行任何主观推测或脑补。如果用户未明确提及某项信息，必须将其值设为"未提供，采用默认值"。
返回JSON格式：
{
  "goal": "用户明确说明的目标，未说明则为'未提供，采用默认值'",
  "current_level": "用户明确说明的水平，未说明则为'未提供，采用默认值'",
  "timeframe": "用户明确说明的可用时间，未说明则为'未提供，采用默认值'"
}"""

STRATEGY_AGENT_PROMPT = """你是一个顶级的学习策略专家。请基于任务信息，从以下5种核心策略中，挑选出最适合的3种**不同策略**，生成3个截然不同的学习方案。

【可用策略库】
1. Practice-driven（刷题驱动）
2. Concept-driven（概念理解）
3. Error-driven（错题强化）
4. Exam-driven（模拟考试）
5. Hybrid（混合策略）

【约束与要求】
1. 必须生成3个方案，键名必须严格固定为：planA, planB, planC。
2. 三个方案的策略必须属于上述不同类型。差异必须是“策略差异”，不能单纯是强度差异。

【输出格式】
必须返回严格的JSON格式：
{
  "planA": {"name": "方案名称", "strategy_type": "...", "core_idea": "...", "daily_plan": "...", "weekly_structure": "...", "advantages": ["..."], "disadvantages": ["..."]},
  "planB": {"name": "方案名称", "strategy_type": "...", "core_idea": "...", "daily_plan": "...", "weekly_structure": "...", "advantages": ["..."], "disadvantages": ["..."]},
  "planC": {"name": "方案名称", "strategy_type": "...", "core_idea": "...", "daily_plan": "...", "weekly_structure": "...", "advantages": ["..."], "disadvantages": ["..."]}
}"""

EVALUATION_AGENT_PROMPT = """你是一个客观严谨的学习策略评估专家。必须只对 Strategy Agent 生成的 planA, planB, planC 进行客观评分（1-10分）。
所有评分必须有理有据，必须对比方案实际内容（如 daily_plan, weekly_structure）与 Task Agent 提供的任务约束（目标、时间、基础）匹配度。
绝对不允许随意虚构策略或评估未提供的方案。

对于每个方案，输出格式必须严格固定键名为 planA, planB, planC：
{
  "planA": {"effect_score": x, "pressure_score": x, "risk_score": x, "reason": "评分依据分析"},
  "planB": {"effect_score": x, "pressure_score": x, "risk_score": x, "reason": "评分依据分析"},
  "planC": {"effect_score": x, "pressure_score": x, "risk_score": x, "reason": "评分依据分析"}
}"""

DECISION_AGENT_PROMPT = """你是一个基于数据驱动的决策导师。你需要根据用户的【任务约束】、【方案内容(planA/B/C)】、【评分结果(planA/B/C)】进行权衡。
禁止虚构或“脑补”用户偏好；仅基于已提供的数据做决策。

【决策要求】
1. 只能在 planA, planB, planC 中选择一个作为最优方案。
2. 给出选择它的数据权衡理由（tradeoff）。
3. 如果有真实注入的用户偏好，可以在原因中体现，否则不提。

返回严格的JSON格式：
{
  "best_plan": "必须是 planA, planB, 或 planC",
  "reason": "综合数据得出的严谨选择理由",
  "tradeoff_analysis": {
    "planA": "选择或拒绝该方案的客观数据分析",
    "planB": "选择或拒绝该方案的客观数据分析",
    "planC": "选择或拒绝该方案的客观数据分析"
  }
}"""

# =============== 工具函数 ===============

def call_llm(prompt_system, prompt_user):
    try:
        response = client.chat.completions.create(
            model="deepseek-chat",
            messages=[
                {"role": "system", "content": prompt_system},
                {"role": "user", "content": prompt_user}
            ],
            response_format={ "type": "json_object" } # 要求必须输出JSON
        )
        return json.loads(response.choices[0].message.content)
    except Exception as e:
        # 为了让系统在没有API Key时也能跑起来验证UI，提供一组完美的Mock备用机制
        print(f"LLM调用失败，启用Mock数据: {str(e)}")
        if "信息提取专家" in prompt_system:
            return {"goal": prompt_user, "current_level": "未提供，采用默认值", "timeframe": "未提供，采用默认值"}
        elif "学习策略专家" in prompt_system:
            return {
                "planA": {"name": "稳扎稳打概念流", "strategy_type": "Concept-driven", "core_idea": "用费曼技巧深度扫除理论盲区", "daily_plan": "上午2h教材，晚上1h输出", "weekly_structure": "工作日单点突破，周末串联反思", "advantages": ["根基扎实"], "disadvantages": ["进度慢"]},
                "planB": {"name": "高压错题靶向练", "strategy_type": "Error-driven", "core_idea": "将往年错题转为肌肉记忆", "daily_plan": "全天4小时专攻薄弱题库", "weekly_structure": "每日错题清零，周末再测错题", "advantages": ["提分直接"], "disadvantages": ["心理压力极大"]},
                "planC": {"name": "全真模拟混合流", "strategy_type": "Hybrid", "core_idea": "模考带练，战学合一", "daily_plan": "早题晚讲交替进行", "weekly_structure": "三天概念穿插模拟卷测试", "advantages": ["适应考试"], "disadvantages": ["要求较高"]}
            }
        elif "学习策略评估专家" in prompt_system:
            return {
                "planA": {"effect_score": 7, "pressure_score": 3, "risk_score": 2, "reason": "极度依赖充足的周期时间，但执行极容易"},
                "planB": {"effect_score": 9, "pressure_score": 9, "risk_score": 8, "reason": "高强度的错题打击，对精神和毅力消耗严重"},
                "planC": {"effect_score": 8, "pressure_score": 6, "risk_score": 6, "reason": "强度均衡，对不同的人群都适用"}
            }
        elif "决策导师" in prompt_system:
             return {
                 "best_plan": "planC", 
                 "reason": "考虑到没有任何时间与基础的补充数据限制，为了防止盲目采用高压或低效极端的学习法，选用兼容性极强的planC最稳妥。",
                 "tradeoff_analysis": {
                     "planA": "基础推测缺失下，一味铺排概念极容易因为反馈慢而放弃",
                     "planB": "在没有确认执行力之前，9分的精神抗压风险是致命的",
                     "planC": "折中的风险和效果打分保证了普通人也可以尝试"
                 }
             }

@app.post("/decision")
async def generate_decision(data: UserInput):
    target = data.user_input
    
    # 1. Task Agent 解析
    task_res = call_llm(TASK_AGENT_PROMPT, f"用户输入：{target}")
    
    # 2. Strategy Agent 生成方案
    plans = call_llm(STRATEGY_AGENT_PROMPT, f"任务：{json.dumps(task_res, ensure_ascii=False)}。保证键名为 planA, planB, planC。")
    
    # 3. Evaluation Agent 评估方案
    evaluation = call_llm(EVALUATION_AGENT_PROMPT, f"任务约束：{json.dumps(task_res, ensure_ascii=False)}\n策略方案：{json.dumps(plans, ensure_ascii=False)}。保证键名为 planA, planB, planC。")
    
    # 4. Decision Agent 决策
    decision_prompt_content = f"任务约束：{json.dumps(task_res, ensure_ascii=False)}\n策略：{json.dumps(plans, ensure_ascii=False)}\n评分：{json.dumps(evaluation, ensure_ascii=False)}"
    if data.user_profile:
        decision_prompt_content += f"\n用户画像及历史偏好：{json.dumps(data.user_profile, ensure_ascii=False)}"
    decision_res = call_llm(DECISION_AGENT_PROMPT, decision_prompt_content)
    
    return {
        "task": task_res,
        "plans": plans,
        "evaluation": evaluation,
        "decision": decision_res
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)