import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BarChart3, TrendingUp, Calendar, Target, Clock, 
  ChevronLeft, Download, Info, Award, Zap, BookOpen 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useApp } from '@/contexts/AppContext';
import { statsApi } from '@/services/api';
import { taskTypeLabels } from '@/services/mockData';

// 模拟统计数据
const mockStats = {
  totalStudyDays: 28,
  avgCompletionRate: 0.72,
  totalTasksCompleted: 186,
  totalStudyHours: 142.5,
  weeklyTrend: [
    { weekStartDate: '2024-01-01', completionRate: 0.65, taskCount: 18 },
    { weekStartDate: '2024-01-08', completionRate: 0.70, taskCount: 20 },
    { weekStartDate: '2024-01-15', completionRate: 0.68, taskCount: 19 },
    { weekStartDate: '2024-01-22', completionRate: 0.75, taskCount: 21 },
    { weekStartDate: '2024-01-29', completionRate: 0.76, taskCount: 20 },
  ],
  taskTypeDistribution: {
    preview: 45,
    review: 32,
    practice: 68,
    memorization: 28,
    summary: 13,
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

export default function StatsPage() {
  const navigate = useNavigate();
  const { state, setLoading } = useApp();
  const [stats, setStats] = useState(mockStats);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    try {
      const data = await statsApi.getUserStats(state.user?.id || '');
      setStats(data);
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCompletionColor = (rate: number) => {
    if (rate >= 0.8) return 'text-green-600';
    if (rate >= 0.6) return 'text-[#0070a0]';
    return 'text-orange-500';
  };

  const getCompletionBg = (rate: number) => {
    if (rate >= 0.8) return 'bg-green-100';
    if (rate >= 0.6) return 'bg-[#cceff6]';
    return 'bg-orange-100';
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}>
              <ChevronLeft className="w-4 h-4 mr-1" />
              返回
            </Button>
            <h1 className="text-xl font-bold text-slate-800">学习数据看板</h1>
          </div>
          <Button variant="outline" size="sm" className="gap-2">
            <Download className="w-4 h-4" />
            导出数据
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Disclaimer */}
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-3">
          <Info className="w-5 h-5 text-[#0070a0] flex-shrink-0 mt-0.5" />
          <div className="text-sm text-slate-700">
            <p className="font-medium text-slate-800 mb-1">数据说明</p>
            <p>
              以上数据仅用于帮助你反思和调整学习策略，不作为任何正式学业评价依据。
              所有数据在研究分析时将进行匿名化处理。
            </p>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#cceff6] rounded-lg flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-[#0070a0]" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-800">{stats.totalStudyDays}</p>
                  <p className="text-xs text-slate-500">累计学习天数</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <Target className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className={`text-2xl font-bold ${getCompletionColor(stats.avgCompletionRate)}`}>
                    {Math.round(stats.avgCompletionRate * 100)}%
                  </p>
                  <p className="text-xs text-slate-500">平均完成率</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Award className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-800">{stats.totalTasksCompleted}</p>
                  <p className="text-xs text-slate-500">已完成任务</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-800">{stats.totalStudyHours}</p>
                  <p className="text-xs text-slate-500">总学习时长(小时)</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="trend" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="trend">完成度趋势</TabsTrigger>
            <TabsTrigger value="distribution">任务分布</TabsTrigger>
            <TabsTrigger value="engagement">投入度分析</TabsTrigger>
          </TabsList>

          <TabsContent value="trend" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-[#0070a0]" />
                  多周完成度趋势
                </CardTitle>
                <CardDescription>
                  过去几周的任务完成率变化趋势
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {stats.weeklyTrend.map((week, index) => (
                    <div key={index} className="flex items-center gap-4">
                      <span className="text-sm text-slate-500 w-24">
                        {week.weekStartDate.slice(5)}
                      </span>
                      <div className="flex-1 h-10 bg-slate-100 rounded-lg overflow-hidden relative">
                        <div
                          className={`h-full transition-all duration-500 ${getCompletionBg(week.completionRate)}`}
                          style={{ width: `${week.completionRate * 100}%` }}
                        />
                        <span className="absolute inset-0 flex items-center justify-center text-sm font-medium">
                          {Math.round(week.completionRate * 100)}%
                        </span>
                      </div>
                      <span className="text-sm text-slate-500 w-16 text-right">
                        {week.taskCount}个任务
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-6 p-4 bg-slate-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">趋势分析</span>
                    <Badge variant="outline" className="text-green-600 border-green-300 bg-green-50">
                      稳步提升
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-500 mt-2">
                    你的完成率从65%提升到76%，呈现稳步上升趋势。继续保持！
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="distribution" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-[#0070a0]" />
                  任务类型分布
                </CardTitle>
                <CardDescription>
                  不同类型任务的完成数量统计
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(stats.taskTypeDistribution).map(([type, count]) => {
                    const total = Object.values(stats.taskTypeDistribution).reduce((a, b) => a + b, 0);
                    const percentage = Math.round((count / total) * 100);
                    const colors: Record<string, string> = {
                      preview: 'bg-blue-500',
                      review: 'bg-green-500',
                      practice: 'bg-orange-500',
                      memorization: 'bg-purple-500',
                      summary: 'bg-pink-500',
                    };
                    return (
                      <div key={type} className="flex items-center gap-4">
                        <span className="text-sm text-slate-600 w-20">
                          {taskTypeLabels[type]}
                        </span>
                        <div className="flex-1 h-8 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${colors[type]} transition-all duration-500`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium w-24 text-right">
                          {count}个 ({percentage}%)
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-6 grid grid-cols-3 gap-4">
                  <div className="p-3 bg-slate-50 rounded-lg text-center">
                    <div className="text-lg font-bold text-orange-600">
                      {stats.taskTypeDistribution.practice}
                    </div>
                    <div className="text-xs text-slate-500">练习最多</div>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg text-center">
                    <div className="text-lg font-bold text-blue-600">
                      {stats.taskTypeDistribution.preview}
                    </div>
                    <div className="text-xs text-slate-500">预习任务</div>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg text-center">
                    <div className="text-lg font-bold text-green-600">
                      {stats.taskTypeDistribution.review}
                    </div>
                    <div className="text-xs text-slate-500">复习任务</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="engagement" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Zap className="w-5 h-5 text-[#0070a0]" />
                  学习投入度与满意度趋势
                </CardTitle>
                <CardDescription>
                  过去7天的学习投入度和系统满意度变化
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {stats.engagementTrend.map((day, index) => (
                    <div key={index} className="flex items-center gap-4 p-3 bg-slate-50 rounded-lg">
                      <span className="text-sm text-slate-500 w-20">
                        {day.date.slice(5)}
                      </span>
                      <div className="flex-1 flex items-center gap-4">
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs text-slate-500">学习投入</span>
                            <span className="text-xs font-medium">{day.engagementScore}/5</span>
                          </div>
                          <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#0070a0]"
                              style={{ width: `${(day.engagementScore / 5) * 100}%` }}
                            />
                          </div>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs text-slate-500">满意度</span>
                            <span className="text-xs font-medium">{day.satisfactionScore}/5</span>
                          </div>
                          <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-green-500"
                              style={{ width: `${(day.satisfactionScore / 5) * 100}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-6 p-4 bg-[#cceff6]/30 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <BookOpen className="w-4 h-4 text-[#0070a0]" />
                    <span className="font-medium text-slate-800">洞察</span>
                  </div>
                  <p className="text-sm text-slate-600">
                    你的学习投入度和满意度呈现正相关。周六的投入度最高（5分），
                    可能与周末时间更充裕有关。建议在工作日适当减少任务量，保持可持续性。
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Achievement Section */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              学习成就
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl border border-amber-200 text-center">
                <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Zap className="w-6 h-6 text-amber-600" />
                </div>
                <p className="font-semibold text-slate-800">连续打卡</p>
                <p className="text-2xl font-bold text-amber-600">7天</p>
              </div>
              <div className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border border-blue-200 text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Target className="w-6 h-6 text-blue-600" />
                </div>
                <p className="font-semibold text-slate-800">完美周</p>
                <p className="text-2xl font-bold text-blue-600">1周</p>
              </div>
              <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border border-green-200 text-center">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <BookOpen className="w-6 h-6 text-green-600" />
                </div>
                <p className="font-semibold text-slate-800">学习达人</p>
                <p className="text-2xl font-bold text-green-600">142h</p>
              </div>
              <div className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border border-purple-200 text-center">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <TrendingUp className="w-6 h-6 text-purple-600" />
                </div>
                <p className="font-semibold text-slate-800">进步之星</p>
                <p className="text-2xl font-bold text-purple-600">+11%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
