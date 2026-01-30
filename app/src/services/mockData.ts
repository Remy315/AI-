import type { 
  User, UserProfile, WeeklyPlan, DailyCheckin, 
  WeeklyReflection, UserStats, ResearchData, Task 
} from '@/types';

// 模拟当前登录用户
export const mockCurrentUser: User = {
  id: 'user-001',
  studentId: '20213001',
  role: 'student',
  groupType: 'experimental',
  status: 'active',
  createdAt: '2024-01-01T00:00:00Z',
  lastLoginAt: '2024-01-29T08:00:00Z',
};

// 模拟用户画像
export const mockUserProfile: UserProfile = {
  id: 'profile-001',
  userId: 'user-001',
  grade: 2,
  major: '工商管理',
  gpa: 3.4,
  selfAssessedLevel: 'good',
  weeklyStudyHours: 20,
  learningGoals: ['improve_gpa', 'cet6', 'postgraduate'],
  selfDisciplineScore: 3,
  pretestScores: {
    selfRegulation: 3.2,
    learningEngagement: 3.8,
    timeManagement: 3.0,
    goalSetting: 3.5,
  },
  consentAgreed: true,
  consentAgreedAt: '2024-01-01T00:05:00Z',
};

// 生成本周计划
export const mockWeeklyPlan: WeeklyPlan = {
  id: 'plan-001',
  userId: 'user-001',
  weekStartDate: '2024-01-29',
  weekEndDate: '2024-02-04',
  weekGoal: '本周重点：完成管理学原理第三章复习，每天背诵30个英语六级单词，准备周五的小组报告',
  totalEstimatedHours: 18.5,
  status: 'active',
  generatedByAi: true,
  planRationale: '根据你的自律程度3分和上周75%的完成率，本周任务量适中，重点放在管理学复习和英语词汇积累上。',
  dailyPlans: [
    {
      date: '2024-01-29',
      dayOfWeek: '周一',
      tasks: [
        {
          id: 'task-001',
          name: '阅读管理学原理3.1节（组织理论）',
          type: 'preview',
          estimatedDuration: 45,
          description: '重点理解古典组织理论和现代组织理论的区别',
          status: 'completed',
          isManualAdded: false,
          isAdjusted: false,
        },
        {
          id: 'task-002',
          name: '背诵六级单词List 1',
          type: 'memorization',
          estimatedDuration: 30,
          description: '使用艾宾浩斯记忆法',
          status: 'completed',
          isManualAdded: false,
          isAdjusted: false,
        },
        {
          id: 'task-003',
          name: '完成课后习题3.1: 1-5题',
          type: 'practice',
          estimatedDuration: 40,
          description: '注意理论联系实际',
          status: 'in_progress',
          isManualAdded: false,
          isAdjusted: false,
        },
        {
          id: 'task-004',
          name: '小组报告资料收集',
          type: 'preview',
          estimatedDuration: 30,
          description: '收集关于企业组织结构的案例',
          status: 'pending',
          isManualAdded: false,
          isAdjusted: false,
        },
      ],
    },
    {
      date: '2024-01-30',
      dayOfWeek: '周二',
      tasks: [
        {
          id: 'task-005',
          name: '复习昨日管理学内容',
          type: 'review',
          estimatedDuration: 25,
          description: '整理笔记，画思维导图',
          status: 'pending',
          isManualAdded: false,
          isAdjusted: false,
        },
        {
          id: 'task-006',
          name: '阅读管理学原理3.2节（组织结构）',
          type: 'preview',
          estimatedDuration: 50,
          description: '掌握各种组织结构类型的特点',
          status: 'pending',
          isManualAdded: false,
          isAdjusted: false,
        },
        {
          id: 'task-007',
          name: '背诵六级单词List 2',
          type: 'memorization',
          estimatedDuration: 30,
          description: '复习List 1',
          status: 'pending',
          isManualAdded: false,
          isAdjusted: false,
        },
      ],
    },
    {
      date: '2024-01-31',
      dayOfWeek: '周三',
      tasks: [
        {
          id: 'task-008',
          name: '管理学案例分析',
          type: 'practice',
          estimatedDuration: 60,
          description: '分析华为组织架构案例',
          status: 'pending',
          isManualAdded: false,
          isAdjusted: false,
        },
        {
          id: 'task-009',
          name: '背诵六级单词List 3',
          type: 'memorization',
          estimatedDuration: 30,
          description: '复习List 1-2',
          status: 'pending',
          isManualAdded: false,
          isAdjusted: false,
        },
        {
          id: 'task-010',
          name: '小组报告大纲撰写',
          type: 'summary',
          estimatedDuration: 45,
          description: '完成报告框架和分工',
          status: 'pending',
          isManualAdded: false,
          isAdjusted: false,
        },
      ],
    },
    {
      date: '2024-02-01',
      dayOfWeek: '周四',
      tasks: [
        {
          id: 'task-011',
          name: '阅读管理学原理3.3节（组织变革）',
          type: 'preview',
          estimatedDuration: 45,
          description: '理解组织变革的阻力和策略',
          status: 'pending',
          isManualAdded: false,
          isAdjusted: false,
        },
        {
          id: 'task-012',
          name: '背诵六级单词List 4',
          type: 'memorization',
          estimatedDuration: 30,
          description: '复习List 1-3',
          status: 'pending',
          isManualAdded: false,
          isAdjusted: false,
        },
        {
          id: 'task-013',
          name: '小组报告PPT制作',
          type: 'practice',
          estimatedDuration: 60,
          description: '完成PPT初稿',
          status: 'pending',
          isManualAdded: false,
          isAdjusted: false,
        },
      ],
    },
    {
      date: '2024-02-02',
      dayOfWeek: '周五',
      tasks: [
        {
          id: 'task-014',
          name: '管理学第三章复习总结',
          type: 'summary',
          estimatedDuration: 50,
          description: '整理本章知识框架',
          status: 'pending',
          isManualAdded: false,
          isAdjusted: false,
        },
        {
          id: 'task-015',
          name: '背诵六级单词List 5',
          type: 'memorization',
          estimatedDuration: 30,
          description: '复习本周所有单词',
          status: 'pending',
          isManualAdded: false,
          isAdjusted: false,
        },
        {
          id: 'task-016',
          name: '小组报告演讲准备',
          type: 'practice',
          estimatedDuration: 40,
          description: '练习演讲，控制时间',
          status: 'pending',
          isManualAdded: false,
          isAdjusted: false,
        },
      ],
    },
    {
      date: '2024-02-03',
      dayOfWeek: '周六',
      tasks: [
        {
          id: 'task-017',
          name: '管理学第三章综合练习',
          type: 'practice',
          estimatedDuration: 60,
          description: '完成章节测试题',
          status: 'pending',
          isManualAdded: false,
          isAdjusted: false,
        },
        {
          id: 'task-018',
          name: '六级听力练习',
          type: 'practice',
          estimatedDuration: 45,
          description: '完成一套听力真题',
          status: 'pending',
          isManualAdded: false,
          isAdjusted: false,
        },
      ],
    },
    {
      date: '2024-02-04',
      dayOfWeek: '周日',
      tasks: [
        {
          id: 'task-019',
          name: '本周学习回顾',
          type: 'review',
          estimatedDuration: 30,
          description: '回顾本周学习内容，查漏补缺',
          status: 'pending',
          isManualAdded: false,
          isAdjusted: false,
        },
        {
          id: 'task-020',
          name: '下周计划预览',
          type: 'preview',
          estimatedDuration: 20,
          description: '了解下周学习内容',
          status: 'pending',
          isManualAdded: false,
          isAdjusted: false,
        },
      ],
    },
  ],
};

// 今日打卡数据
export const mockTodayCheckin: DailyCheckin = {
  id: 'checkin-001',
  userId: 'user-001',
  checkinDate: '2024-01-29',
  totalTasks: 4,
  completedTasks: 2,
  completionRate: 50,
  difficulties: [],
  dailyReflection: '',
  aiSuggestion: '',
  aiPromptQuestion: '今天你最想改进的学习方法是什么？',
};

// 周度反思数据
export const mockWeeklyReflection: WeeklyReflection = {
  id: 'reflection-001',
  userId: 'user-001',
  weeklyPlanId: 'plan-001',
  weekStartDate: '2024-01-22',
  avgCompletionRate: 0.75,
  totalStudyHours: 16.5,
  overallEngagement: 4,
  aiPlanSatisfaction: 4,
  willingnessToContinue: 5,
  systemUsefulness: 4,
  openFeedback: 'AI建议很实用，希望能增加更多时间管理方面的指导',
  adjustmentFeedback: '希望下周任务量能稍微减少一些，期末考试临近',
};

// 用户统计数据
export const mockUserStats: UserStats = {
  totalStudyDays: 28,
  avgCompletionRate: 0.72,
  totalTasksCompleted: 186,
  totalStudyHours: 142.5,
  weeklyTrend: [
    { weekStartDate: '2024-01-01', completionRate: 0.65, taskCount: 18 },
    { weekStartDate: '2024-01-08', completionRate: 0.70, taskCount: 20 },
    { weekStartDate: '2024-01-15', completionRate: 0.68, taskCount: 19 },
    { weekStartDate: '2024-01-22', completionRate: 0.75, taskCount: 21 },
    { weekStartDate: '2024-01-29', completionRate: 0.50, taskCount: 20 },
  ],
  taskTypeDistribution: {
    preview: 45,
    review: 32,
    practice: 68,
    memorization: 28,
    summary: 13,
    other: 5,
  },
  engagementTrend: [
    { date: '2024-01-22', engagementScore: 4, satisfactionScore: 4 },
    { date: '2024-01-23', engagementScore: 3, satisfactionScore: 3 },
    { date: '2024-01-24', engagementScore: 4, satisfactionScore: 4 },
    { date: '2024-01-25', engagementScore: 3, satisfactionScore: 4 },
    { date: '2024-01-26', engagementScore: 4, satisfactionScore: 5 },
    { date: '2024-01-27', engagementScore: 5, satisfactionScore: 4 },
    { date: '2024-01-28', engagementScore: 4, satisfactionScore: 4 },
  ],
};

// 研究数据
export const mockResearchData: ResearchData = {
  participants: [
    {
      userId: 'user-001',
      studentIdHash: 'a1b2c3d4',
      groupType: 'experimental',
      joinDate: '2024-01-01',
      status: 'active',
      totalActiveDays: 28,
      avgCompletionRate: 0.72,
      lastActiveDate: '2024-01-29',
    },
    {
      userId: 'user-002',
      studentIdHash: 'e5f6g7h8',
      groupType: 'control',
      joinDate: '2024-01-01',
      status: 'active',
      totalActiveDays: 25,
      avgCompletionRate: 0.65,
      lastActiveDate: '2024-01-28',
    },
    {
      userId: 'user-003',
      studentIdHash: 'i9j0k1l2',
      groupType: 'experimental',
      joinDate: '2024-01-02',
      status: 'active',
      totalActiveDays: 26,
      avgCompletionRate: 0.78,
      lastActiveDate: '2024-01-29',
    },
    {
      userId: 'user-004',
      studentIdHash: 'm3n4o5p6',
      groupType: 'control',
      joinDate: '2024-01-02',
      status: 'withdrawn',
      totalActiveDays: 10,
      avgCompletionRate: 0.55,
      lastActiveDate: '2024-01-12',
    },
    {
      userId: 'user-005',
      studentIdHash: 'q7r8s9t0',
      groupType: 'experimental',
      joinDate: '2024-01-03',
      status: 'active',
      totalActiveDays: 24,
      avgCompletionRate: 0.70,
      lastActiveDate: '2024-01-28',
    },
  ],
  groupStats: {
    experimental: {
      count: 3,
      avgCompletionRate: 0.73,
      avgEngagementScore: 4.1,
      retentionRate: 1.0,
    },
    control: {
      count: 2,
      avgCompletionRate: 0.60,
      avgEngagementScore: 3.5,
      retentionRate: 0.5,
    },
  },
};

// 学习目标和对应的中文标签
export const learningGoalLabels: Record<string, string> = {
  improve_gpa: '提高绩点',
  cet4: '英语四级',
  cet6: '英语六级',
  postgraduate: '考研准备',
  course_improvement: '某门课提分',
  skill_learning: '技能学习',
  other: '其他',
};

// 任务类型标签
export const taskTypeLabels: Record<string, string> = {
  preview: '预习',
  review: '复习',
  practice: '练习',
  memorization: '背诵',
  summary: '总结',
  other: '其他',
};

// 困难类型标签
export const difficultyLabels: Record<string, string> = {
  time_shortage: '时间不够',
  too_difficult: '任务太难',
  dont_understand: '看不懂内容',
  mood: '心情状态不好',
  other: '其他',
};

// 自律程度标签
export const disciplineLabels: Record<number, string> = {
  1: '很低 - 经常拖延',
  2: '较低 - 容易分心',
  3: '一般 - 需要督促',
  4: '较高 - 比较自觉',
  5: '很高 - 非常自律',
};
