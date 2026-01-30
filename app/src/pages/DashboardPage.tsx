import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Calendar, CheckCircle2, Circle, Clock, 
  TrendingUp, MessageSquare, Lightbulb, ChevronRight, 
  MoreHorizontal, Plus, Edit3, Sparkles, BarChart3 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { useApp } from '@/contexts/AppContext';
import { planApi, checkinApi, aiApi } from '@/services/api';
import { taskTypeLabels, difficultyLabels } from '@/services/mockData';
import type { Task, DifficultyType } from '@/types';

const difficultyOptions: { value: DifficultyType; label: string }[] = [
  { value: 'time_shortage', label: '时间不够' },
  { value: 'too_difficult', label: '任务太难' },
  { value: 'dont_understand', label: '看不懂内容' },
  { value: 'mood', label: '心情状态不好' },
  { value: 'other', label: '其他' },
];

const taskTypeColors: Record<string, string> = {
  preview: 'bg-blue-100 text-blue-700 border-blue-200',
  review: 'bg-green-100 text-green-700 border-green-200',
  practice: 'bg-orange-100 text-orange-700 border-orange-200',
  memorization: 'bg-purple-100 text-purple-700 border-purple-200',
  summary: 'bg-pink-100 text-pink-700 border-pink-200',
  other: 'bg-slate-100 text-slate-700 border-slate-200',
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const { state, isAdmin, setCurrentPlan, setTodayCheckin, updateTaskStatus, setLoading } = useApp();
  
  const [activeTab, setActiveTab] = useState('today');
  const [reflection, setReflection] = useState('');
  const [selectedDifficulties, setSelectedDifficulties] = useState<DifficultyType[]>([]);
  const [aiSuggestion, setAiSuggestion] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [showAiSuggestion, setShowAiSuggestion] = useState(false);
  const [engagementScore, setEngagementScore] = useState(3);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [plan, checkin] = await Promise.all([
        planApi.getCurrentPlan(state.user?.id || ''),
        checkinApi.getTodayCheckin(state.user?.id || ''),
      ]);
      
      if (plan) setCurrentPlan(plan);
      if (checkin) {
        setTodayCheckin(checkin);
        setReflection(checkin.dailyReflection || '');
        setSelectedDifficulties(checkin.difficulties || []);
        setEngagementScore(checkin.engagementScore || 3);
        if (checkin.aiPromptQuestion) setAiPrompt(checkin.aiPromptQuestion);
      }

      // 获取AI反思提示
      const prompt = await aiApi.getReflectionPrompt(state.user?.id || '', new Date().toISOString().split('T')[0]);
      setAiPrompt(prompt.promptQuestion);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTaskToggle = async (taskId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
    updateTaskStatus(taskId, newStatus);
    
    try {
      await planApi.updateTaskStatus(state.user?.id || '', taskId, newStatus);
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const handleGetAiSuggestion = async () => {
    setLoading(true);
    try {
      const todayTasks = getTodayTasks();
      const completedCount = todayTasks.filter(t => t.status === 'completed').length;
      
      const suggestion = await aiApi.getDailySuggestion(
        state.user?.id || '',
        new Date().toISOString().split('T')[0]
      );
      
      setAiSuggestion(suggestion.suggestions.join('\n\n'));
      setShowAiSuggestion(true);
    } catch (error) {
      console.error('Failed to get AI suggestion:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCheckin = async () => {
    setLoading(true);
    try {
      const todayTasks = getTodayTasks();
      const completedCount = todayTasks.filter(t => t.status === 'completed').length;
      
      await checkinApi.saveCheckin({
        userId: state.user?.id || '',
        checkinDate: new Date().toISOString().split('T')[0],
        totalTasks: todayTasks.length,
        completedTasks: completedCount,
        completionRate: todayTasks.length > 0 ? completedCount / todayTasks.length : 0,
        difficulties: selectedDifficulties,
        dailyReflection: reflection,
        engagementScore,
      });
      
      alert('打卡保存成功！');
    } catch (error) {
      console.error('Failed to save checkin:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTodayTasks = (): Task[] => {
    if (!state.currentPlan) return [];
    const today = new Date().toISOString().split('T')[0];
    const todayPlan = state.currentPlan.dailyPlans.find(d => d.date === today);
    return todayPlan?.tasks || [];
  };

  const getWeekTasks = (): { date: string; dayOfWeek: string; tasks: Task[] }[] => {
    if (!state.currentPlan) return [];
    return state.currentPlan.dailyPlans;
  };

  const todayTasks = getTodayTasks();
  const completedCount = todayTasks.filter(t => t.status === 'completed').length;
  const completionRate = todayTasks.length > 0 ? Math.round((completedCount / todayTasks.length) * 100) : 0;

  const renderTaskItem = (task: Task, showDate?: string) => (
    <div 
      key={task.id}
      className={`flex items-start gap-3 p-4 rounded-xl border transition-all ${
        task.status === 'completed' 
          ? 'bg-slate-50 border-slate-200' 
          : 'bg-white border-slate-200 hover:border-[#0070a0]/50 hover:shadow-sm'
      }`}
    >
      <Checkbox
        checked={task.status === 'completed'}
        onCheckedChange={() => handleTaskToggle(task.id, task.status)}
        className="mt-1"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`font-medium ${task.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-800'}`}>
            {task.name}
          </span>
          <Badge variant="outline" className={`text-xs ${taskTypeColors[task.type]}`}>
            {taskTypeLabels[task.type]}
          </Badge>
          {task.isManualAdded && (
            <Badge variant="outline" className="text-xs bg-slate-100">
              手动添加
            </Badge>
          )}
        </div>
        {task.description && (
          <p className={`text-sm mt-1 ${task.status === 'completed' ? 'text-slate-400' : 'text-slate-500'}`}>
            {task.description}
          </p>
        )}
        <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {task.estimatedDuration} 分钟
          </span>
          {showDate && <span>{showDate}</span>}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 bg-gradient-to-br from-[#0070a0] to-[#004968] rounded-lg flex items-center justify-center">
                <LayoutDashboard className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-slate-800">AI学习规划系统</span>
            </div>
            <nav className="hidden md:flex items-center gap-1">
              <Button variant="ghost" size="sm" className="text-[#0070a0] bg-[#cceff6]/50">
                <Calendar className="w-4 h-4 mr-2" />
                规划中心
              </Button>
              <Button variant="ghost" size="sm" onClick={() => navigate('/stats')}>
                <BarChart3 className="w-4 h-4 mr-2" />
                数据看板
              </Button>
              {isAdmin && (
                <Button variant="ghost" size="sm" onClick={() => navigate('/admin')}>
                  研究者后台
                </Button>
              )}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-slate-700">{state.user?.studentId}</p>
              <p className="text-xs text-slate-500">{state.profile?.major}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
              退出
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Week Goal Banner */}
        {state.currentPlan && (
          <div className="mb-6 p-4 bg-gradient-to-r from-[#0070a0] to-[#004968] rounded-xl text-white">
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm text-white/80 mb-1">本周目标</p>
                <p className="font-medium">{state.currentPlan.weekGoal}</p>
              </div>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column: Task Plan */}
          <div className="lg:col-span-2 space-y-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="today">今日任务</TabsTrigger>
                <TabsTrigger value="week">本周计划</TabsTrigger>
                <TabsTrigger value="adjust">调整计划</TabsTrigger>
              </TabsList>

              <TabsContent value="today" className="mt-4">
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Calendar className="w-5 h-5 text-[#0070a0]" />
                          今日任务清单
                        </CardTitle>
                        <CardDescription>
                          {new Date().toLocaleDateString('zh-CN', { 
                            month: 'long', 
                            day: 'numeric', 
                            weekday: 'long' 
                          })}
                        </CardDescription>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-[#0070a0]">{completionRate}%</div>
                        <div className="text-xs text-slate-500">完成度</div>
                      </div>
                    </div>
                    <Progress value={completionRate} className="mt-3" />
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {todayTasks.length > 0 ? (
                      todayTasks.map(task => renderTaskItem(task))
                    ) : (
                      <div className="text-center py-8 text-slate-500">
                        <Circle className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                        <p>今日暂无任务</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="week" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-[#0070a0]" />
                      本周学习计划
                    </CardTitle>
                    <CardDescription>
                      {state.currentPlan?.weekStartDate} 至 {state.currentPlan?.weekEndDate}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {getWeekTasks().map((day) => (
                      <div key={day.date} className="border rounded-lg overflow-hidden">
                        <div className="bg-slate-50 px-4 py-2 border-b flex items-center justify-between">
                          <span className="font-medium text-slate-700">
                            {day.dayOfWeek} ({day.date})
                          </span>
                          <Badge variant="secondary">
                            {day.tasks.filter(t => t.status === 'completed').length}/{day.tasks.length} 完成
                          </Badge>
                        </div>
                        <div className="p-3 space-y-2">
                          {day.tasks.map(task => (
                            <div key={task.id} className="flex items-center gap-3 text-sm">
                              {task.status === 'completed' ? (
                                <CheckCircle2 className="w-4 h-4 text-green-500" />
                              ) : (
                                <Circle className="w-4 h-4 text-slate-300" />
                              )}
                              <span className={task.status === 'completed' ? 'line-through text-slate-400' : ''}>
                                {task.name}
                              </span>
                              <Badge variant="outline" className={`text-xs ml-auto ${taskTypeColors[task.type]}`}>
                                {taskTypeLabels[task.type]}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="adjust" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">调整本周计划</CardTitle>
                    <CardDescription>
                      你可以添加新任务或调整现有任务
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-8 text-center border-2 border-dashed border-slate-200 rounded-lg">
                      <Plus className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                      <p className="text-slate-500 mb-4">添加新任务或调整现有任务</p>
                      <Button variant="outline" className="gap-2">
                        <Plus className="w-4 h-4" />
                        添加任务
                      </Button>
                    </div>
                    <div className="flex items-center gap-2 p-3 bg-amber-50 rounded-lg text-sm text-amber-700">
                      <Lightbulb className="w-4 h-4" />
                      <span>建议：每周调整计划不宜超过3次，以保持学习的连贯性</span>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Column: Reflection & AI */}
          <div className="space-y-6">
            {/* Daily Checkin Card */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  今日打卡
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 bg-slate-50 rounded-lg">
                    <div className="text-2xl font-bold text-[#0070a0]">{todayTasks.length}</div>
                    <div className="text-xs text-slate-500">总任务</div>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{completedCount}</div>
                    <div className="text-xs text-slate-500">已完成</div>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-500">{todayTasks.length - completedCount}</div>
                    <div className="text-xs text-slate-500">待完成</div>
                  </div>
                </div>

                {/* Difficulties */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">今天遇到的困难（可多选）</Label>
                  <div className="flex flex-wrap gap-2">
                    {difficultyOptions.map((opt) => (
                      <Badge
                        key={opt.value}
                        variant={selectedDifficulties.includes(opt.value) ? 'default' : 'outline'}
                        className={`cursor-pointer ${
                          selectedDifficulties.includes(opt.value) 
                            ? 'bg-[#0070a0] hover:bg-[#004968]' 
                            : 'hover:border-[#0070a0]'
                        }`}
                        onClick={() => {
                          setSelectedDifficulties(prev => 
                            prev.includes(opt.value)
                              ? prev.filter(d => d !== opt.value)
                              : [...prev, opt.value]
                          );
                        }}
                      >
                        {opt.label}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Engagement Score */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    今日学习投入度: <span className="text-[#0070a0]">{engagementScore} 分</span>
                  </Label>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    step="1"
                    value={engagementScore}
                    onChange={(e) => setEngagementScore(Number(e.target.value))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>1 - 很低</span>
                    <span>5 - 很高</span>
                  </div>
                </div>

                <Button 
                  onClick={handleSaveCheckin}
                  className="w-full bg-[#0070a0] hover:bg-[#004968]"
                >
                  保存打卡
                </Button>
              </CardContent>
            </Card>

            {/* Reflection Card */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-[#0070a0]" />
                  每日反思
                </CardTitle>
                <CardDescription>
                  {aiPrompt || '今天最妨碍你学习的因素是什么？你打算如何调整？'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="写下你的反思（50-200字）..."
                  value={reflection}
                  onChange={(e) => setReflection(e.target.value)}
                  className="min-h-[120px] resize-none"
                />
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>{reflection.length} 字</span>
                  <span>建议 50-200 字</span>
                </div>
              </CardContent>
            </Card>

            {/* AI Suggestion Card */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-amber-500" />
                  AI 学习建议
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {!showAiSuggestion ? (
                  <div className="text-center py-4">
                    <p className="text-sm text-slate-500 mb-4">
                      基于今天的完成情况，AI可以为你提供个性化建议
                    </p>
                    <Button 
                      variant="outline" 
                      onClick={handleGetAiSuggestion}
                      className="gap-2"
                    >
                      <Sparkles className="w-4 h-4" />
                      获取AI建议
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="p-3 bg-amber-50 rounded-lg text-sm text-slate-700 whitespace-pre-line">
                      {aiSuggestion}
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setShowAiSuggestion(false)}
                      className="w-full"
                    >
                      重新获取
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-[#0070a0]" />
                  本周概览
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">本周完成率</span>
                    <span className="font-semibold text-[#0070a0]">75%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">连续打卡</span>
                    <span className="font-semibold text-green-600">5 天</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">总学习时长</span>
                    <span className="font-semibold text-slate-800">16.5 小时</span>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  className="w-full mt-4 gap-2"
                  onClick={() => navigate('/stats')}
                >
                  查看详细数据
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

// 缺少的导入
import { Label } from '@/components/ui/label';
