# 数据库表结构设计

## 概述
本数据库设计支持 AI 自主学习规划系统的学术研究需求，包含用户管理、学习画像、计划任务、打卡记录、反思问卷等核心模块。

---

## 一、用户管理模块

### 1. users 表 (用户基础信息)
```sql
CREATE TABLE users (
    id              VARCHAR(36) PRIMARY KEY,      -- UUID
    student_id      VARCHAR(20) UNIQUE NOT NULL,  -- 学号/实验编号
    password_hash   VARCHAR(255) NOT NULL,        -- 密码哈希
    role            ENUM('student', 'admin') DEFAULT 'student',
    group_type      ENUM('experimental', 'control') DEFAULT 'experimental', -- 实验组/对照组
    status          ENUM('active', 'inactive', 'withdrawn') DEFAULT 'active',
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login_at   TIMESTAMP NULL,
    
    INDEX idx_student_id (student_id),
    INDEX idx_group_type (group_type)
);
```

### 2. user_profiles 表 (学生详细画像)
```sql
CREATE TABLE user_profiles (
    id                  VARCHAR(36) PRIMARY KEY,
    user_id             VARCHAR(36) NOT NULL,
    
    -- 基本信息
    grade               INT,                        -- 年级 (1-4)
    major               VARCHAR(100),               -- 专业
    gpa                 DECIMAL(3,2),               -- 当前GPA (0.00-4.00)
    self_assessed_level ENUM('excellent', 'good', 'average', 'below_average'),
    
    -- 学习时间投入
    weekly_study_hours  INT,                        -- 每周可投入学习时长(小时)
    
    -- 学习目标 (多选，JSON数组)
    learning_goals      JSON,                       -- ["improve_gpa", "cet4", "cet6", "postgraduate", "course_improvement"]
    
    -- 自律程度
    self_discipline_score INT,                      -- 1-5分
    
    -- 前测问卷得分 (JSON存储)
    pretest_scores      JSON,                       -- { "self_regulation": 3.5, "learning_engagement": 4.0 }
    
    -- 后测问卷得分 (实验结束后填写)
    posttest_scores     JSON,
    
    -- 知情同意
    consent_agreed      BOOLEAN DEFAULT FALSE,
    consent_agreed_at   TIMESTAMP NULL,
    
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id)
);
```

---

## 二、学习规划模块

### 3. weekly_plans 表 (周学习计划)
```sql
CREATE TABLE weekly_plans (
    id              VARCHAR(36) PRIMARY KEY,
    user_id         VARCHAR(36) NOT NULL,
    week_start_date DATE NOT NULL,                  -- 本周开始日期(周一)
    week_end_date   DATE NOT NULL,                  -- 本周结束日期(周日)
    
    -- 周目标
    week_goal       TEXT,                           -- 本周主要目标描述
    
    -- AI生成的计划内容 (JSON存储)
    plan_content    JSON,                           -- 结构化计划内容
    
    -- 计划状态
    status          ENUM('draft', 'active', 'completed', 'adjusted') DEFAULT 'draft',
    
    -- 生成信息
    generated_by_ai BOOLEAN DEFAULT TRUE,
    ai_model_version VARCHAR(50),
    
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_week (user_id, week_start_date),
    INDEX idx_status (status)
);

-- plan_content JSON 结构示例:
-- {
--   "week_goal": "完成高等数学第三章复习",
--   "daily_tasks": [
--     {
--       "date": "2024-01-15",
--       "tasks": [
--         { "id": "t1", "name": "阅读教材3.1节", "type": "preview", "duration": 45, "completed": false },
--         { "id": "t2", "name": "做课后习题1-5", "type": "practice", "duration": 60, "completed": false }
--       ]
--     }
--   ]
-- }
```

### 4. daily_tasks 表 (每日任务 - 冗余存储便于查询)
```sql
CREATE TABLE daily_tasks (
    id              VARCHAR(36) PRIMARY KEY,
    user_id         VARCHAR(36) NOT NULL,
    weekly_plan_id  VARCHAR(36) NOT NULL,
    task_date       DATE NOT NULL,
    
    -- 任务内容
    task_name       VARCHAR(255) NOT NULL,
    task_type       ENUM('preview', 'review', 'practice', 'summary', 'memorization', 'other'),
    estimated_duration INT,                         -- 预计时长(分钟)
    
    -- 执行状态
    status          ENUM('pending', 'in_progress', 'completed', 'skipped') DEFAULT 'pending',
    actual_duration INT,                            -- 实际用时(分钟)
    
    -- 手动调整标记
    is_manual_added BOOLEAN DEFAULT FALSE,          -- 是否学生手动添加
    is_adjusted     BOOLEAN DEFAULT FALSE,          -- 是否被调整过
    
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (weekly_plan_id) REFERENCES weekly_plans(id) ON DELETE CASCADE,
    INDEX idx_user_date (user_id, task_date),
    INDEX idx_status (status)
);
```

---

## 三、执行与反思模块

### 5. daily_checkins 表 (每日打卡记录)
```sql
CREATE TABLE daily_checkins (
    id                  VARCHAR(36) PRIMARY KEY,
    user_id             VARCHAR(36) NOT NULL,
    checkin_date        DATE NOT NULL,
    
    -- 完成情况统计
    total_tasks         INT DEFAULT 0,
    completed_tasks     INT DEFAULT 0,
    completion_rate     DECIMAL(5,2),               -- 完成百分比
    
    -- 困难点 (多选)
    difficulties        JSON,                       -- ["time_shortage", "too_difficult", "dont_understand", "mood", "other"]
    difficulty_other    TEXT,                       -- 其他困难的文字描述
    
    -- 每日反思
    daily_reflection    TEXT,                       -- 50-200字反思
    
    -- AI建议
    ai_suggestion       TEXT,                       -- AI生成的建议
    ai_prompt_question  TEXT,                       -- AI提示的反思问题
    
    -- 学习投入自评
    engagement_score    INT,                        -- 1-5分
    
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_date (user_id, checkin_date),
    INDEX idx_date (checkin_date)
);
```

### 6. weekly_reflections 表 (周度反思)
```sql
CREATE TABLE weekly_reflections (
    id                      VARCHAR(36) PRIMARY KEY,
    user_id                 VARCHAR(36) NOT NULL,
    weekly_plan_id          VARCHAR(36) NOT NULL,
    week_start_date         DATE NOT NULL,
    
    -- 周度统计数据 (冗余存储，便于分析)
    avg_completion_rate     DECIMAL(5,2),
    total_study_hours       DECIMAL(5,1),
    
    -- 周反思问卷
    overall_engagement      INT,                    -- 整体学习投入 1-5
    ai_plan_satisfaction    INT,                    -- AI计划满意度 1-5
    willingness_to_continue INT,                    -- 愿意继续使用 1-5
    system_usefulness       INT,                    -- 系统有用性 1-5
    
    -- 开放式反馈
    open_feedback           TEXT,
    
    -- 下周计划调整意见
    adjustment_feedback     TEXT,
    
    created_at              TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at              TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (weekly_plan_id) REFERENCES weekly_plans(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_week (user_id, week_start_date)
);
```

---

## 四、问卷量表模块

### 7. questionnaires 表 (问卷定义)
```sql
CREATE TABLE questionnaires (
    id              VARCHAR(36) PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,          -- 问卷名称
    code            VARCHAR(50) UNIQUE NOT NULL,   -- 问卷代码
    description     TEXT,
    type            ENUM('pretest', 'posttest', 'weekly', 'daily'),
    
    -- 问卷内容 (JSON存储题目)
    questions       JSON,
    
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- questions JSON 结构示例:
-- [
--   {
--     "id": "q1",
--     "text": "我能够有效地安排学习时间",
--     "dimension": "time_management",
--     "reverse_scored": false
--   }
-- ]
```

### 8. questionnaire_responses 表 (问卷回答)
```sql
CREATE TABLE questionnaire_responses (
    id                  VARCHAR(36) PRIMARY KEY,
    user_id             VARCHAR(36) NOT NULL,
    questionnaire_id    VARCHAR(36) NOT NULL,
    response_type       ENUM('pretest', 'posttest', 'weekly', 'daily'),
    
    -- 回答内容 (JSON存储)
    answers             JSON,                       -- { "q1": 4, "q2": 3, ... }
    
    -- 计算得分
    total_score         DECIMAL(5,2),
    dimension_scores    JSON,                       -- { "time_management": 3.5, "self_regulation": 4.0 }
    
    -- 关联信息
    related_week_id     VARCHAR(36),                -- 关联的周计划ID(周度问卷)
    related_date        DATE,                       -- 关联的日期(日度问卷)
    
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (questionnaire_id) REFERENCES questionnaires(id),
    INDEX idx_user_type (user_id, response_type),
    INDEX idx_created (created_at)
);
```

---

## 五、AI 交互记录模块

### 9. ai_interactions 表 (AI 交互日志)
```sql
CREATE TABLE ai_interactions (
    id              VARCHAR(36) PRIMARY KEY,
    user_id         VARCHAR(36) NOT NULL,
    
    -- 交互类型
    interaction_type ENUM('plan_generation', 'plan_adjustment', 'daily_suggestion', 'weekly_summary', 'reflection_prompt'),
    
    -- 输入
    input_context   JSON,                           -- 输入上下文
    prompt_text     TEXT,                           -- 完整prompt(用于研究分析)
    
    -- 输出
    output_text     TEXT,                           -- AI输出内容
    output_parsed   JSON,                           -- 解析后的结构化输出
    
    -- 模型信息
    model_name      VARCHAR(50),
    tokens_used     INT,
    
    -- 时间
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    response_time_ms INT,                          -- 响应时间(毫秒)
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_type (user_id, interaction_type),
    INDEX idx_created (created_at)
);
```

---

## 六、系统日志模块

### 10. user_activities 表 (用户行为日志)
```sql
CREATE TABLE user_activities (
    id              VARCHAR(36) PRIMARY KEY,
    user_id         VARCHAR(36) NOT NULL,
    activity_type   VARCHAR(50) NOT NULL,           -- login, logout, view_page, complete_task, etc.
    activity_detail JSON,                           -- 详细信息
    ip_address      VARCHAR(45),
    user_agent      TEXT,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_time (user_id, created_at),
    INDEX idx_activity_type (activity_type)
);
```

---

## 数据导出视图 (用于研究分析)

### 视图 1: 用户完整数据视图
```sql
CREATE VIEW v_user_complete_data AS
SELECT 
    u.id as user_id,
    u.student_id,
    u.group_type,
    u.status,
    u.created_at as join_date,
    up.grade,
    up.major,
    up.gpa,
    up.weekly_study_hours,
    up.learning_goals,
    up.self_discipline_score,
    up.pretest_scores,
    up.posttest_scores
FROM users u
LEFT JOIN user_profiles up ON u.id = up.user_id
WHERE u.role = 'student';
```

### 视图 2: 每日执行数据视图
```sql
CREATE VIEW v_daily_execution AS
SELECT 
    dc.user_id,
    dc.checkin_date,
    dc.total_tasks,
    dc.completed_tasks,
    dc.completion_rate,
    dc.difficulties,
    dc.engagement_score,
    COUNT(dt.id) as actual_task_count,
    SUM(CASE WHEN dt.status = 'completed' THEN 1 ELSE 0 END) as actual_completed_count
FROM daily_checkins dc
LEFT JOIN daily_tasks dt ON dc.user_id = dt.user_id AND dc.checkin_date = dt.task_date
GROUP BY dc.user_id, dc.checkin_date;
```

---

## 数据安全与隐私

1. **敏感字段加密**: password_hash 使用 bcrypt 加密
2. **数据脱敏**: 导出时 student_id 使用哈希处理
3. **访问控制**: 研究者只能看到聚合数据，无法查看个人反思内容
4. **数据保留**: 用户退出研究后，保留匿名化统计数据，删除个人身份信息
