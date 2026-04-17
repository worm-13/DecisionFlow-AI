package com.learning.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.util.HashMap;
import java.util.Map;

@Service
public class AgentServiceClient {
    private final RestTemplate restTemplate;

    @Value("${agent.service.url}")
    private String agentUrl;

    public AgentServiceClient(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public String callAgent(String userInput) {
        Map<String, Object> request = new HashMap<>(); // 修改为Object接收各类数据类型
        request.put("user_input", userInput);

        // 【新增逻辑】模拟从数据库查询用户画像和历史表现
        Map<String, Object> userProfile = new HashMap<>();
        userProfile.put("user_preference", "激进型"); // 模拟：用户偏爱高强度高回报
        userProfile.put("performance_trend", "近期执行力较强，历史多次完成中高强度学习计划，未发生重大崩盘");
        userProfile.put("past_decisions", "曾选择过【激进型】且拿到了不错的结果");

        request.put("user_profile", userProfile);

        ResponseEntity<String> response = restTemplate.postForEntity(agentUrl, request, String.class);
        return response.getBody();
    }
}