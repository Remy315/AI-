# 大语言模型 (LLM) API 接口设计

## 概述
本系统使用 LLM 实现智能学习规划功能。以下定义所有与 LLM 交互的接口规范。

---

## 通用规范

### 请求基础
```
Base URL: /api/v1/ai
Content-Type: application/json
Authorization: Bearer {token}
```

### 通用响应格式
```json
{
  "success": true,
  "data": {},
  "error": null,
  "meta": {
    "model": "gpt-4",
    "tokens_used": 150,
    "response_time_ms": 1200
  }
}
```

---

## 接口 1: 生成周学习计划

### 请求
```http
POST /api/v1/ai/generate-weekly-plan
```

### 请求体
```json
{
  "user_id": "uuid-string",
  "week_start_date": "2024-01-15",
  "user_profile": {
    "grade": 2,
    "major": "计算机科学",
    "gpa": 3.5,
    "weekly_study_hours": 20,
    "learning_goals": ["improve_gpa", "cet6"],
    "self_discipline_score": 3,
    "pretest_scores": {
      "self_regulation": 3.2,
      "learning_engagement": 3.8
    }
  },
  "previous_week_data": {
    "completion_rate": 0.75,
    "main_difficulties": ["time_shortage", "too_difficult"],
    "reflection": "上周时间分配不够合理"
  }
}
```

### 响应体
```json
{
  "success": true,
  "data": {
    "week_goal": "本周重点：完成高等数学第三章复习，每天背诵30个英语六级单词",
    "daily_plans": [
      {
        "date": "2024-01-15",
        "day_of_week": "周一",
        "tasks": [
          {
            "id": "task-001",
            "name": "阅读高数教材3.1节（导数概念）",
            "type": "preview",
            "estimated_duration": 45,
            "description": "重点理解导数的定义和几何意义"
          },
          {
            "id": "task-002",
            "name": "背诵六级单词List 1",
            "type": "memorization",
            "estimated_duration": 30,
            "description": "使用艾宾浩斯记忆法"
          },
          {
            "id": "task-003",
            "name": "完成课后习题3.1: 1-8题",
            "type": "practice",
            "estimated_duration": 60,
            "description": "注意计算准确性"
          }
        ]
      },
      {
        "date": "2024-01-16",
        "day_of_week": "周二",
        "tasks": [
          {
            "id": "task-004",
            "name": "复习昨日错题",
            "type": "review",
            "estimated_duration": 30,
            "description": "整理到错题本"
          },
          {
            "id": "task-005",
            "name": "阅读高数教材3.2节（求导法则）",
            "type": "preview",
            "estimated_duration": 50,
            "description": "掌握基本求导公式"
          },
          {
            "id": "task-006",
            "name": "背诵六级单词List 2",
            "type": "memorization",
            "estimated_duration": 30,
            "description": "复习List 1"
          }
        ]
      }
      // ... 周三至周日
    ],
    "total_estimated_hours": 18.5,
    "plan_rationale": "根据你的自律程度3分和上周75%的完成率，本周任务量适中，重点放在高数基础概念理解和英语词汇积累上。"
  },
  "meta": {
    "model": "gpt-4",
    "tokens_used": 850,
    "response_time_ms": 3200
  }
}
```

### Prompt 模板
```
你是一位专业的大学生学习规划顾问。请根据以下学生信息，生成一份详细的周学习计划。

【学生画像】
- 年级: {grade}年级
- 专业: {major}
- 当前GPA: {gpa}
- 每周可学习时间: {weekly_study_hours}小时
- 学习目标: {learning_goals}
- 自律程度(1-5): {self_discipline_score}
- 自我调节学习能力得分: {self_regulation_score}
- 学习投入得分: {engagement_score}

{previous_week_context}

【要求】
1. 生成 {week_start_date} 开始的一周学习计划
2. 每天安排3-5个具体任务
3. 任务类型包括: preview(预习), review(复习), practice(练习), memorization(背诵), summary(总结)
4. 总时长控制在学生可用时间范围内
5. 任务描述要具体、可操作
6. 考虑学生的自律程度，任务难度要适中

【输出格式】
请以JSON格式输出，包含:
- week_goal: 本周总体目标(一句话)
- daily_plans: 每天的计划数组
- total_estimated_hours: 预计总时长
- plan_rationale: 计划制定的简要说明
```

---

## 接口 2: 生成每日反思提示问题

### 请求
```http
POST /api/v1/ai/generate-reflection-prompt
```

### 请求体
```json
{
  "user_id": "uuid-string",
  "date": "2024-01-15",
  "today_tasks": [
    { "name": "阅读高数教材3.1节", "completed": true, "duration": 45 },
    { "name": "背诵六级单词", "completed": false, "duration": 0 },
    { "name": "完成课后习题", "completed": true, "duration": 70 }
  ],
  "completion_rate": 0.67,
  "yesterday_reflection": "昨天时间管理还可以"
}
```

### 响应体
```json
{
  "success": true,
  "data": {
    "prompt_question": "今天你最想改进的学习方法是什么？",
    "alternative_questions": [
      "今天的学习中，哪个任务让你感到最有成就感？",
      "如果重新安排今天的时间，你会做何改变？"
    ],
    "context_hint": "今天背诵任务未完成，建议思考原因"
  }
}
```

---

## 接口 3: 生成每日AI建议

### 请求
```http
POST /api/v1/ai/generate-daily-suggestion
```

### 请求体
```json
{
  "user_id": "uuid-string",
  "date": "2024-01-15",
  "today_completion": {
    "total_tasks": 3,
    "completed_tasks": 2,
    "completion_rate": 0.67
  },
  "difficulties": ["time_shortage", "too_difficult"],
  "difficulty_other": "",
  "reflection": "今天高数习题比预计花了更多时间，导致单词没背完",
  "consecutive_low_completion_days": 0
}
```

### 响应体
```json
{
  "success": true,
  "data": {
    "suggestions": [
      {
        "type": "time_management",
        "content": "建议为高数练习预留更多缓冲时间，或拆分到两天完成。可以尝试番茄工作法，每25分钟休息5分钟。"
      },
      {
        "type": "task_adjustment",
        "content": "如果今天确实时间不够，可以将单词背诵调整到明天早晨，利用碎片时间完成。"
      }
    ],
    "encouragement": "虽然今天没有完全完成计划，但你坚持完成了高数学习，这是本周的重点任务，继续保持！",
    "tomorrow_preview": "明天任务相对轻松，可以补上今天的单词背诵。"
  }
}
```

---

## 接口 4: 生成周度总结

### 请求
```http
POST /api/v1/ai/generate-weekly-summary
```

### 请求体
```json
{
  "user_id": "uuid-string",
  "week_start_date": "2024-01-15",
  "weekly_stats": {
    "total_tasks": 21,
    "completed_tasks": 15,
    "avg_completion_rate": 0.71,
    "daily_completion_rates": [0.67, 0.75, 0.80, 0.67, 0.60, 0.90, 0.75],
    "task_type_distribution": {
      "preview": 5,
      "review": 3,
      "practice": 8,
      "memorization": 4,
      "summary": 1
    },
    "total_study_hours": 16.5
  },
  "difficulties_summary": {
    "time_shortage": 3,
    "too_difficult": 2,
    "dont_understand": 1,
    "mood": 0,
    "other": 0
  },
  "reflections": [
    "周一: 高数习题比预计花了更多时间",
    "周三: 状态不错，完成了额外任务",
    "周五: 课程太多，学习时间被压缩"
  ]
}
```

### 响应体
```json
{
  "success": true,
  "data": {
    "summary_text": "本周你平均完成率为71%，总体表现良好。周三和周六是你的高效日，完成率分别达到80%和90%。练习类任务占比最高(38%)，说明你在积极巩固知识。",
    "key_observations": [
      "周三完成率最高(80%)，状态最佳",
      "练习类任务完成度较高，预习类稍低",
      "时间不足是最常见的困难(出现3次)"
    ],
    "strengths": [
      "周末学习状态回升，周六完成率达90%",
      "能够坚持完成高数等难度较大的任务"
    ],
    "areas_for_improvement": [
      "周五完成率较低(60%)，可能与课程安排有关，建议提前规划",
      "预习类任务完成度有待提高"
    ],
    "next_week_recommendations": [
      "建议将部分周五任务分散到周四或周六",
      "继续保持高数的学习节奏",
      "尝试利用碎片时间完成背诵类任务"
    ],
    "adjusted_plan_suggestion": {
      "adjustment_type": "slight_reduction",
      "reason": "考虑到本周71%的完成率和时间困难，建议下周任务量减少10%，重点保证核心任务完成",
      "specific_changes": [
        "将每日单词背诵从30个减少到25个",
        "高数练习每两天一次，间隔日用于复习"
      ]
    }
  }
}
```

---

## 接口 5: 调整下周计划

### 请求
```http
POST /api/v1/ai/adjust-next-week-plan
```

### 请求体
```json
{
  "user_id": "uuid-string",
  "current_week_plan_id": "uuid-string",
  "next_week_start_date": "2024-01-22",
  "this_week_performance": {
    "completion_rate": 0.71,
    "main_difficulties": ["time_shortage"],
    "satisfaction_score": 4
  },
  "user_feedback": "希望下周任务量能稍微减少一些，期末考试临近需要复习其他科目",
  "adjustment_type": "reduce_load"  // reduce_load, increase_load, keep_same
}
```

### 响应体
```json
{
  "success": true,
  "data": {
    "week_goal": "本周重点：平衡高数学习与期末复习，保持英语单词积累节奏",
    "daily_plans": [ /* 调整后的计划 */ ],
    "adjustment_explanation": "根据你的反馈和本周71%的完成率，本周任务量减少15%，高数练习调整为隔天一次，为你留出期末复习时间。",
    "changes_made": [
      "总任务时长从18.5小时减少到15.5小时",
      "高数练习从每天一次改为隔天一次",
      "单词背诵每日从30个减少到25个",
      "新增'期末复习'弹性时间块"
    ]
  }
}
```

---

## 接口 6: 解析反思文本情感

### 请求
```http
POST /api/v1/ai/analyze-reflection-sentiment
```

### 请求体
```json
{
  "reflection_text": "今天高数习题比预计花了更多时间，导致单词没背完，有点沮丧但明天会加油"
}
```

### 响应体
```json
{
  "success": true,
  "data": {
    "sentiment": "mixed_negative",  // positive, mixed_positive, neutral, mixed_negative, negative
    "confidence": 0.85,
    "emotions": {
      "frustration": 0.6,
      "determination": 0.4,
      "disappointment": 0.5
    },
    "key_themes": ["time_management", "task_difficulty"],
    "action_orientation": "proactive"  // proactive, passive, neutral
  }
}
```

---

## 错误处理

### 错误响应格式
```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "MODEL_TIMEOUT",
    "message": "AI模型响应超时，请稍后重试",
    "details": {
      "timeout_ms": 30000,
      "retry_after": 5
    }
  }
}
```

### 错误代码表
| 错误代码 | 说明 | 处理建议 |
|---------|------|---------|
| MODEL_TIMEOUT | 模型响应超时 | 重试请求 |
| RATE_LIMITED | 请求频率限制 | 等待后重试 |
| INVALID_INPUT | 输入参数错误 | 检查请求体 |
| MODEL_ERROR | 模型内部错误 | 联系管理员 |
| CONTENT_FILTERED | 内容被过滤 | 检查输入内容 |

---

## 实现建议

### 1. 缓存策略
- 相同输入的 plan generation 结果缓存 1 小时
- reflection prompt 可以预生成一周的

### 2. 降级方案
- LLM 不可用时，使用模板化响应
- 关键功能(如计划生成)应有规则-based 备用方案

### 3. 成本控制
- 使用 cheaper model (如 GPT-3.5) 进行简单任务
- 限制输出 token 长度
- 批量处理非实时任务

### 4. 隐私保护
- 不向 LLM 发送真实姓名、学号等 PII
- 使用 user_id 哈希值作为 identifier
- 本地存储完整 prompt，仅发送必要上下文
