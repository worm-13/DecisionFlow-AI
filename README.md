# 🚀 DecisionFlow-AI

*A Multi-Agent Decision Intelligence System*

---

## 📌 Overview

DecisionFlow-AI is a multi-agent decision system designed to transform AI from a simple “answer generator” into a **decision-making assistant**.

Given a user goal (e.g., improving academic performance within a time constraint), the system:

* Generates multiple strategies
* Evaluates them across different dimensions
* Performs trade-off analysis
* Outputs the most suitable decision

---

## 🧠 Key Features

* 🔹 **Multi-Agent Architecture**
  Task / Strategy / Evaluation / Decision agents collaborate to complete the decision pipeline

* 🔹 **Multi-Strategy Generation**
  Supports diverse strategies such as:

  * Concept-driven (understanding-focused)
  * Error-driven (mistake-focused)
  * Exam-driven (practice-focused)

* 🔹 **Explainable Evaluation System**
  Each plan is evaluated based on:

  * Effectiveness
  * Time pressure
  * Risk

* 🔹 **Trade-off Decision Making**
  Instead of selecting the highest score, the system performs **constraint-aware decision analysis**

* 🔹 **User Memory & Personalization**
  Stores historical decisions and builds a simple user profile to optimize future recommendations

* 🔹 **Decision Traceability**
  Full decision process (input → plans → evaluation → decision) is stored and can be reviewed

---

## 🏗️ System Architecture

```text
User Input
   ↓
Task Agent (parse request)
   ↓
Strategy Agent (generate plans)
   ↓
Evaluation Agent (score plans)
   ↓
Decision Agent (select best plan)
   ↓
Store to MySQL + Return Result
```

---

## 🛠️ Tech Stack

* **Backend:** Java (Spring Boot)
* **Agent Service:** Python (FastAPI)
* **Frontend:** React
* **Database:** MySQL
* **Communication:** HTTP API

---

## 📊 Example Workflow

Input:

> "I want to improve my math score from 60 to 80 in 3 months"

Output:

* 3 different learning strategies
* Quantitative evaluation table
* Final recommended plan with reasoning
* Trade-off analysis between all options

---

## 🌟 Highlights

* ✅ Transforms AI from **Q&A system → Decision system**
* ✅ Multi-agent collaboration with clear responsibility separation
* ✅ Explainable and structured decision-making process
* ✅ Personalized optimization based on historical data

---

## 🚀 Getting Started

### 1. Start Backend (Spring Boot)

```bash
cd backend-java
mvn spring-boot:run
```

### 2. Start Agent Service (FastAPI)

```bash
cd agent-python
uvicorn main:app --reload
```

### 3. Start Frontend (React)

```bash
cd frontend-react
npm install
npm start
```

---

## 📌 Future Work

* Dynamic decision model (weight-based optimization)
* Multi-round interactive decision making
* Advanced user profiling
* Visualization improvements

---

## 📄 License

MIT License
