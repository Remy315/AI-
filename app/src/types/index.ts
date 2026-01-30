// 用户相关类型
export interface User {
  id: string;
  studentId: string;
  role: 'student' | 'admin';
  groupType: 'experimental' | 'control';
  status: 'active' | 'inactive' | 'withdrawn';
  createdAt: string;
  lastLoginAt?: string;
}

export interface UserProfile {
  id: string;
  userId: string;
  grade?: number;
  major?: string;
  gpa?: number;
  selfAssessedLevel?: 'excellent' | 'good' | 'average' | 'below_average';
  weeklyStudyHours?: number;
  learningGoals: LearningGoal[];
  selfDisciplineScore?: number;
  pretestScores?: PretestScores;
  posttestScores?: PretestScores;
  consentAgreed: boolean;
  consentAgreedAt?: string;
}

export type LearningGoal = 
  | 'improve_gpa' 
  | 'cet4' 
  | 'cet6' 
  | 'postgraduate' 
  | 'course_improvement' 
  | 'skill_learning' 
  | 'other';

export interface PretestScores {
  selfRegulation: number;
  learningEngagement: number;
  timeManagement?: number;
  goalSetting?: number;
}

// 任务相关类型
export type TaskType = 'preview' | 'review' | 'practice' | 'memorization' | 'summary' | 'other';
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'skipped';

export interface Task {
  id: string;
  name: string;
  type: TaskType;
  estimatedDuration: number;
  actualDuration?: number;
  description?: string;
  status: TaskStatus;
  isManualAdded: boolean;
  isAdjusted: boolean;
}

export interface DailyPlan {
  date: string;
  dayOfWeek: string;
  tasks: Task[];
}

export interface WeeklyPlan {
  id: string;
  userId: string;
  weekStartDate: string;
  weekEndDate: string;
  weekGoal: string;
  dailyPlans: DailyPlan[];
  totalEstimatedHours: number;
  status: 'draft' | 'active' | 'completed' | 'adjusted';
  generatedByAi: boolean;
  planRationale?: string;
}

// 打卡与反思类型
export type DifficultyType = 'time_shortage' | 'too_difficult' | 'dont_understand' | 'mood' | 'other';

export interface DailyCheckin {
  id: string;
  userId: string;
  checkinDate: string;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  difficulties: DifficultyType[];
  difficultyOther?: string;
  dailyReflection?: string;
  aiSuggestion?: string;
  aiPromptQuestion?: string;
  engagementScore?: number;
}

export interface WeeklyReflection {
  id: string;
  userId: string;
  weeklyPlanId: string;
  weekStartDate: string;
  avgCompletionRate: number;
  totalStudyHours: number;
  overallEngagement?: number;
  aiPlanSatisfaction?: number;
  willingnessToContinue?: number;
  systemUsefulness?: number;
  openFeedback?: string;
  adjustmentFeedback?: string;
}

// 问卷类型
export interface Question {
  id: string;
  text: string;
  dimension: string;
  reverseScored: boolean;
}

export interface QuestionnaireResponse {
  id: string;
  userId: string;
  questionnaireId: string;
  responseType: 'pretest' | 'posttest' | 'weekly' | 'daily';
  answers: Record<string, number>;
  totalScore?: number;
  dimensionScores?: Record<string, number>;
  relatedWeekId?: string;
  relatedDate?: string;
}

// AI 交互类型
export interface AIInteraction {
  id: string;
  userId: string;
  interactionType: 'plan_generation' | 'plan_adjustment' | 'daily_suggestion' | 'weekly_summary' | 'reflection_prompt';
  inputContext: Record<string, unknown>;
  outputText: string;
  outputParsed?: Record<string, unknown>;
  modelName: string;
  createdAt: string;
}

// 统计数据类型
export interface UserStats {
  totalStudyDays: number;
  avgCompletionRate: number;
  totalTasksCompleted: number;
  totalStudyHours: number;
  weeklyTrend: WeeklyTrendPoint[];
  taskTypeDistribution: Record<TaskType, number>;
  engagementTrend: EngagementPoint[];
}

export interface WeeklyTrendPoint {
  weekStartDate: string;
  completionRate: number;
  taskCount: number;
}

export interface EngagementPoint {
  date: string;
  engagementScore: number;
  satisfactionScore: number;
}

// 研究数据类型
export interface ResearchParticipant {
  userId: string;
  studentIdHash: string;
  groupType: 'experimental' | 'control';
  joinDate: string;
  status: string;
  totalActiveDays: number;
  avgCompletionRate: number;
  lastActiveDate?: string;
}

export interface ResearchData {
  participants: ResearchParticipant[];
  groupStats: {
    experimental: GroupStats;
    control: GroupStats;
  };
}

export interface GroupStats {
  count: number;
  avgCompletionRate: number;
  avgEngagementScore: number;
  retentionRate: number;
}

// 应用状态类型
export interface AppState {
  user: User | null;
  profile: UserProfile | null;
  currentPlan: WeeklyPlan | null;
  todayCheckin: DailyCheckin | null;
  isLoading: boolean;
  error: string | null;
}
