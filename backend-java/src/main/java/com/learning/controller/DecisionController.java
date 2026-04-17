package com.learning.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.learning.entity.DecisionHistory;
import com.learning.repository.DecisionHistoryRepository;
import com.learning.service.AgentServiceClient;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*") // 允许前端跨域
public class DecisionController {

    private final AgentServiceClient agentServiceClient;
    private final DecisionHistoryRepository repository;
    private final ObjectMapper objectMapper;

    public DecisionController(AgentServiceClient agentServiceClient, DecisionHistoryRepository repository) {
        this.agentServiceClient = agentServiceClient;
        this.repository = repository;
        this.objectMapper = new ObjectMapper();
    }

    @PostMapping("/decision")
    public String getDecision(@RequestBody Map<String, String> request) {
        String userInput = request.get("user_input");
        // 调用 Python Agent 核心逻辑
        String jsonResult = agentServiceClient.callAgent(userInput);

        // 存库
        try {
            JsonNode rootNode = objectMapper.readTree(jsonResult);
            DecisionHistory history = new DecisionHistory();
            history.setUserInput(userInput);
            history.setResult(jsonResult); // 确保兼顾旧数据的完整度

            if (rootNode.has("task")) {
                history.setTaskResult(rootNode.get("task").toString());
            }
            if (rootNode.has("plans")) {
                history.setPlans(rootNode.get("plans").toString());
            }
            if (rootNode.has("evaluation")) {
                history.setEvaluation(rootNode.get("evaluation").toString());
            }
            if (rootNode.has("decision")) {
                history.setDecision(rootNode.get("decision").toString());
            }

            repository.save(history);
        } catch (Exception e) {
            e.printStackTrace();
        }

        return jsonResult;
    }

    @GetMapping("/history")
    public List<DecisionHistory> getHistory() {
        return repository.findAllByOrderByCreatedAtDesc();
    }

    @GetMapping("/history/{id}")
    public DecisionHistory getHistoryById(@PathVariable Long id) {
        Optional<DecisionHistory> history = repository.findById(id);
        return history.orElse(null);
    }
}