CREATE DATABASE IF NOT EXISTS ai_learning_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE ai_learning_db;

CREATE TABLE IF NOT EXISTS decision_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_input VARCHAR(1000) NOT NULL COMMENT '用户输入的学习目标',
    result JSON NOT NULL COMMENT 'Agent系统返回的完整JSON决策结果',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'
);