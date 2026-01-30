import type { 
  User, UserProfile, WeeklyPlan, DailyCheckin, 
  WeeklyReflection, UserStats, ResearchData,
  LearningGoal, PretestScores, DifficultyType
} from '@/types';
import { 
  mockCurrentUser, mockUserProfile, mockWeeklyPlan, 
  mockTodayCheckin, mockWeeklyReflection, mockUserStats, mockResearchData 
} from './mockData';

// 模拟 API 延迟
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// 认证相关 API
export const authApi = {
  login: async (studentId: string, password: string): Promise<{ user: User; token: string }> => {
    await delay(800);
    if (studentId && password) {
      return {
        user: mockCurrentUser,
        token: 'mock-jwt-token-' + Date.now(),
      };
    }
    throw new Error('学号或密码错误');
  },

  register: async (data: { studentId: string; password: string; consentAgreed: boolean }): Promise<{ user: User; token: string }> => {
    await delay(1000);
    if (data.consentAgreed) {
      return {
        user: mockCurrentUser,
        token: 'mock-jwt-token-' + Date.now(),
      };
    }
    throw new Error('请先同意知情同意书');
  },

  logout: async (): Promise<void> => {
    await delay(300);
    // 清除本地存储的 token
    localStorage.removeItem('token');
  },

  getCurrentUser: async (): Promise<User | null> => {
    await delay(500);
    const token = localStorage.getItem('token');
    if (token) {
      return mockCurrentUser;
    }
    return null;
  },
};

// 用户画像 API
export const profileApi = {
  getProfile: async (userId: string): Promise<UserProfile | null> => {
    await delay(600);
    return mockUserProfile;
  },

  createProfile: async (data: {
    userId: string;
    grade: number;
    major: string;
    gpa?: number;
    weeklyStudyHours: number;
    learningGoals: LearningGoal[];
    selfDisciplineScore: number;
    pretestScores: PretestScores;
  }): Promise<UserProfile> => {
    await delay(1000);
    return {
      ...mockUserProfile,
      ...data,
    };
  },

  updateProfile: async (userId: string, data: Partial<UserProfile>): Promise<UserProfile> => {
    await delay(800);
    return {
      ...mockUserProfile,
      ...data,
    };
  },
};

// 学习计划 API
export const planApi = {
  getCurrentPlan: async (userId: string): Promise<WeeklyPlan | null> => {
    await delay(700);
    return mockWeeklyPlan;
  },

  getPlanByWeek: async (userId: string, weekStartDate: string): Promise<WeeklyPlan | null> => {
    await delay(600);
    return mockWeeklyPlan;
  },

  generatePlan: async (userId: string, weekStartDate: string): Promise<WeeklyPlan> => {
    await delay(3000); // AI 生成需要更长时间
    return mockWeeklyPlan;
  },

  updateTaskStatus: async (userId: string, taskId: string, status: string): Promise<void> => {
    await delay(400);
    // 模拟更新任务状态
    console.log(`Task ${taskId} status updated to ${status}`);
  },

  adjustPlan: async (userId: string, planId: string, adjustments: unknown): Promise<WeeklyPlan> => {
    await delay(2000);
    return mockWeeklyPlan;
  },
};

// 打卡与反思 API
export const checkinApi = {
  getTodayCheckin: async (userId: string): Promise<DailyCheckin | null> => {
    await delay(500);
    return mockTodayCheckin;
  },

  getCheckinByDate: async (userId: string, date: string): Promise<DailyCheckin | null> => {
    await delay(500);
    return mockTodayCheckin;
  },

  saveCheckin: async (data: {
    userId: string;
    checkinDate: string;
    completedTasks: number;
    totalTasks: number;
    completionRate: number;
    difficulties: DifficultyType[];
    difficultyOther?: string;
    dailyReflection?: string;
    engagementScore?: number;
  }): Promise<DailyCheckin> => {
    await delay(800);
    return {
      ...mockTodayCheckin,
      ...data,
    };
  },

  getWeeklyReflection: async (userId: string, weekStartDate: string): Promise<WeeklyReflection | null> => {
    await delay(600);
    return mockWeeklyReflection;
  },

  saveWeeklyReflection: async (data: Partial<WeeklyReflection>): Promise<WeeklyReflection> => {
    await delay(800);
    return {
      ...mockWeeklyReflection,
      ...data,
    } as WeeklyReflection;
  },
};

// AI 建议 API
export const aiApi = {
  getDailySuggestion: async (userId: string, date: string): Promise<{
    suggestions: string[];
    encouragement: string;
    tomorrowPreview: string;
  }> => {
    await delay(1500);
    return {
      suggestions: [
        '建议为高数练习预留更多缓冲时间，或拆分到两天完成。',
        '如果今天确实时间不够，可以将单词背诵调整到明天早晨。',
      ],
      encouragement: '虽然今天没有完全完成计划，但你坚持完成了高数学习，继续保持！',
      tomorrowPreview: '明天任务相对轻松，可以补上今天的单词背诵。',
    };
  },

  getWeeklySummary: async (userId: string, weekStartDate: string): Promise<{
    summaryText: string;
    keyObservations: string[];
    strengths: string[];
    areasForImprovement: string[];
    nextWeekRecommendations: string[];
  }> => {
    await delay(2000);
    return {
      summaryText: '本周你平均完成率为75%，总体表现良好。周三和周六是你的高效日，完成率分别达到85%和90%。',
      keyObservations: [
        '周三完成率最高(85%)，状态最佳',
        '练习类任务完成度较高',
        '时间不足是最常见的困难',
      ],
      strengths: [
        '周末学习状态回升',
        '能够坚持完成难度较大的任务',
      ],
      areasForImprovement: [
        '周一完成率较低，需要调整',
        '预习类任务完成度有待提高',
      ],
      nextWeekRecommendations: [
        '建议将部分周一任务分散到其他日期',
        '继续保持高数的学习节奏',
      ],
    };
  },

  getReflectionPrompt: async (userId: string, date: string): Promise<{
    promptQuestion: string;
    alternativeQuestions: string[];
  }> => {
    await delay(800);
    return {
      promptQuestion: '今天你最想改进的学习方法是什么？',
      alternativeQuestions: [
        '今天的学习中，哪个任务让你感到最有成就感？',
        '如果重新安排今天的时间，你会做何改变？',
      ],
    };
  },
};

// 统计数据 API
export const statsApi = {
  getUserStats: async (userId: string): Promise<UserStats> => {
    await delay(700);
    return mockUserStats;
  },

  getWeeklyStats: async (userId: string, weekStartDate: string): Promise<{
    completionRate: number;
    taskDistribution: Record<string, number>;
    dailyRates: number[];
  }> => {
    await delay(600);
    return {
      completionRate: 0.75,
      taskDistribution: {
        preview: 5,
        review: 3,
        practice: 8,
        memorization: 4,
        summary: 1,
      },
      dailyRates: [0.67, 0.80, 0.85, 0.70, 0.75, 0.90, 0.80],
    };
  },
};

// 研究数据 API (仅管理员)
export const researchApi = {
  getParticipants: async (): Promise<ResearchData['participants']> => {
    await delay(800);
    return mockResearchData.participants;
  },

  getGroupStats: async (): Promise<ResearchData['groupStats']> => {
    await delay(600);
    return mockResearchData.groupStats;
  },

  exportData: async (filters: {
    groupType?: string;
    dateRange?: { start: string; end: string };
    includeReflections?: boolean;
  }): Promise<{
    downloadUrl: string;
    recordCount: number;
  }> => {
    await delay(1500);
    return {
      downloadUrl: '#', // 模拟下载链接
      recordCount: 156,
    };
  },
};
