import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [step, setStep] = useState(0);

    // 历史记录状态
    const [historyList, setHistoryList] = useState([]);
    const [selectedHistoryId, setSelectedHistoryId] = useState(null);

    // 页面加载获取历史记录
    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            const response = await axios.get('http://localhost:8082/api/history');
            setHistoryList(response.data);
        } catch (error) {
            console.error('获取历史记录失败', error);
        }
    };

    const loadHistoryDetail = async (id) => {
        try {
            const response = await axios.get(`http://localhost:8082/api/history/${id}`);
            const data = response.data;

            // 安全解析JSON函数，兼容新旧数据结构
            const safeParse = (val) => {
                if (!val) return null;
                if (typeof val === 'object') return val;
                try { return JSON.parse(val); } catch (e) { return null; }
            };

            const oldResult = safeParse(data.result) || {};

            setResult({
                task: safeParse(data.taskResult) || oldResult.task,
                plans: safeParse(data.plans) || oldResult.plans,
                evaluation: safeParse(data.evaluation) || oldResult.evaluation,
                decision: safeParse(data.decision) || oldResult.decision
            });

            setInput(data.userInput);
            setStep(4);
            setSelectedHistoryId(id);
        } catch (error) {
            console.error('获取详细记录失败', error);
            alert('获取记录失败，请检查后端是否重启完毕');
        }
    };

    const handleSubmit = async () => {
        if (!input.trim()) return;
        setLoading(true);
        setResult(null);
        setStep(1);
        setSelectedHistoryId(null);

        const interval = setInterval(() => {
            setStep(prev => prev < 4 ? prev + 1 : prev);
        }, 800);

        try {
            const response = await axios.post('http://localhost:8082/api/decision', {
                user_input: input
            });
            clearInterval(interval);
            setStep(4);
            setResult(response.data);
            // 提交完成后重新拉取一次历史记录
            fetchHistory();
        } catch (error) {
            console.error(error);
            alert('服务请求失败，请确保Java和Python服务正在运行');
        } finally {
            clearInterval(interval);
            setLoading(false);
        }
    };

    return (
        <div className="layout-wrapper">
            <div className={`container ${!result && !loading ? 'centered-mode' : 'top-mode'}`}>
                <h1 className="header">🎯 AI 学习决策系统</h1>

                <div className="input-section">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="请输入你的学习目标，例如：希望在3个月内雅思提升到7分"
                        disabled={loading}
                    />
                    <button onClick={handleSubmit} disabled={loading || !input.trim()}>
                        {loading ? <><span className="loader"></span> 生成方案中...</> : '生成学习方案'}
                    </button>
                </div>

                {loading && (
                    <div className="workflow">
                        <span className={step >= 1 ? 'active' : ''}>🤖 Task 解析</span> ➡
                        <span className={step >= 2 ? 'active' : ''}>🧠 Strategy 生成</span> ➡
                        <span className={step >= 3 ? 'active' : ''}>⚖️ Evaluation 评估</span> ➡
                        <span className={step >= 4 ? 'active' : ''}>🎯 Decision 决策</span>
                    </div>
                )}

                {result && !loading && (
                    <div className="result-container">

                        {/* 任务解析结果 */}
                        <div className="task-box">
                            <h3>📑 任务拆解 (Task Agent)</h3>
                            <p><strong>核心目标：</strong> {result.task?.goal}</p>
                            <p><strong>当前预测水平：</strong> {result.task?.current_level}</p>
                            <p><strong>预期时间窗口：</strong> {result.task?.timeframe}</p>
                        </div>

                        {/* 方案卡片 */}
                        <h3 style={{ color: '#2c3e50' }}>💡 学习方案 (Strategy Agent)</h3>
                        <div className="plans-grid">
                            {result.plans && Object.entries(result.plans).map(([planId, plan]) => {
                                const isRecommended = planId === result.decision?.best_plan;
                                return (
                                    <div key={planId} className={`plan-card ${isRecommended ? 'recommended' : ''}`}>
                                        {isRecommended && <span className="badge">⭐ 推荐方案 ({planId})</span>}
                                        <h3>{plan.name}</h3>
                                        <p className="strategy-type"><strong>🎯 策略类型:</strong> {plan.strategy_type}</p>
                                        <p><strong>💡 核心思想:</strong> {plan.core_idea}</p>
                                        <p><strong>📅 每日安排:</strong> {plan.daily_plan}</p>
                                        <p><strong>🗓️ 每周结构:</strong> {plan.weekly_structure}</p>
                                        <div className="pros-cons">
                                            <p style={{ color: '#27ae60' }}><strong>✅ 优势:</strong> {plan.advantages?.join('; ')}</p>
                                            <p style={{ color: '#c0392b' }}><strong>❌ 劣势:</strong> {plan.disadvantages?.join('; ')}</p>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>

                        {/* 评估表格 */}
                        <h3 style={{ color: '#2c3e50' }}>⚖️ 方案评估对比表 (Evaluation Agent)</h3>
                        <table>
                            <thead>
                                <tr>
                                    <th>策略名称 (方案ID)</th>
                                    <th>提分效果 (1-10)</th>
                                    <th>时间压力 (1-10)</th>
                                    <th>崩盘风险 (1-10)</th>
                                    <th>📋 评分逻辑依据</th>
                                </tr>
                            </thead>
                            <tbody>
                                {result.evaluation && !Array.isArray(result.evaluation) && Object.entries(result.evaluation).map(([planId, evalItem]) => {
                                    const isRecommended = planId === result.decision?.best_plan;
                                    const planName = result.plans && result.plans[planId] ? result.plans[planId].name : planId;
                                    return (
                                        <tr key={planId} style={isRecommended ? { backgroundColor: '#f0fdf4' } : {}}>
                                            <td style={{ minWidth: '120px' }}><strong>{planName} <br /><span style={{ fontSize: '12px', color: '#7f8c8d' }}>({planId})</span></strong></td>
                                            <td style={{ color: '#e74c3c', textAlign: 'center', fontSize: '18px' }}><strong>{evalItem.effect_score}</strong></td>
                                            <td style={{ color: '#e67e22', textAlign: 'center', fontSize: '18px' }}><strong>{evalItem.pressure_score}</strong></td>
                                            <td style={{ color: '#c0392b', textAlign: 'center', fontSize: '18px' }}><strong>{evalItem.risk_score}</strong></td>
                                            <td style={{ fontSize: '14px', color: '#34495e', lineHeight: '1.5' }}>{evalItem.reason}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>

                        {/* 决策结果 */}
                        <div className="decision-box">
                            <h3>🏆 最终决策报告 (Decision Agent)</h3>
                            <p><strong>最推荐方案：</strong> <span style={{ fontSize: '20px', color: '#d35400', fontWeight: 'bold' }}>{result.plans && result.plans[result.decision?.best_plan]?.name} ({result.decision?.best_plan})</span></p>
                            <p><strong>🌟 核心权衡理由：</strong> {result.decision?.reason}</p>

                            <h4 style={{ marginTop: '20px', color: '#2c3e50' }}>🔍 深度权衡分析 (Trade-off Analysis)：</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {result.decision?.tradeoff_analysis && Object.entries(result.decision.tradeoff_analysis).map(([planId, analysisText]) => {
                                    const isRecommended = planId === result.decision?.best_plan;
                                    const planName = result.plans && result.plans[planId] ? result.plans[planId].name : planId;
                                    return (
                                        <div key={planId} style={{
                                            background: '#fff',
                                            padding: '15px',
                                            borderRadius: '6px',
                                            borderLeft: isRecommended ? '4px solid #2ecc71' : '4px solid #bdc3c7'
                                        }}>
                                            <strong style={{ color: isRecommended ? '#27ae60' : '#7f8c8d' }}>{planName} ({planId})：</strong>
                                            <span style={{ color: '#34495e', marginLeft: '5px' }}>{analysisText}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                    </div>
                )}
            </div>

            {/* 右侧历史记录边线栏 */}
            <div className="sidebar">
                <h3 style={{ color: '#2c3e50', paddingBottom: '10px', borderBottom: '1px solid #ddd' }}>📚 历史决策记录</h3>
                <div className="history-list">
                    {historyList.map(item => (
                        <div
                            key={item.id}
                            className={`history-card ${selectedHistoryId === item.id ? 'active-history' : ''}`}
                            onClick={() => loadHistoryDetail(item.id)}
                        >
                            <p className="history-query">"{item.userInput}"</p>
                            <p className="history-time">{new Date(item.createdAt).toLocaleString()}</p>
                        </div>
                    ))}
                    {historyList.length === 0 && <p style={{ color: '#95a5a6', fontSize: '14px', marginTop: '20px', textAlign: 'center' }}>暂无记录</p>}
                </div>
            </div>
        </div>
    );
}

export default App;