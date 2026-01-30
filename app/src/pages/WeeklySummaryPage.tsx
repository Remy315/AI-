import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Calendar, TrendingUp, PieChart, BarChart3, ChevronLeft, 
  ChevronRight, CheckCircle, MessageSquare, Star, 
  ThumbsUp, AlertCircle, Lightbulb, Sparkles 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Slider } from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';
import { useApp } from '@/contexts/AppContext';
import { aiApi, checkinApi } from '@/services/api';
import { taskTypeLabels } from '@/services/mockData';

// 模拟周数据
const weeklyData = {
  weekStartDate: '2024-01-22',
  weekEndDate: '2024-01-28',
  dailyRates: [0.67, 0.80, 0.85, 0.70, 0.75, 0.90, 0.80],
  taskTypeDistribution: {
    preview: 5,
    review: 3,
    practice: 8,
    memorization: 4,
    summary: 1,
  },
  totalTasks: 21,
  completedTasks: 16,
  avgCompletionRate: 0.76,
  totalStudyHours: 16.5,
};

export default function WeeklySummaryPage() {
  const navigate = useNavigate();
  const { state, setLoading } = useApp();
  
  const [aiSummary, setAiSummary] = useState<any>(null);
  const [showSurvey, setShowSurvey] = useState(false);
  const [surveyData, setSurveyData] = useState({
    overallEngagement: 4,
    aiPlanSatisfaction: 4,
    willingnessToContinue: 5,
    systemUsefulness: 4,
    openFeedback: '',
    adjustmentFeedback: '',
  });

  useEffect(() => {
    loadAiSummary();
  }, []);

  const loadAiSummary = async () => {
    setLoading(true);
    try {
      const summary = await aiApi.getWeeklySummary(
        state.user?.id || '',
        weeklyData.weekStartDate
      );
      setAiSummary(summary);
    } catch (error) {
      console.error('Failed to load AI summary:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveReflection = async () => {
    setLoading(true);
    try {
      await checkinApi.saveWeeklyReflection({
        userId: state.user?.id || '',
        weeklyPlanId: 'plan-001',
        weekStartDate: weeklyData.weekStartDate,
        ...surveyData,
      });
      alert('周度反思保存成功！');
      navigate('/dashboard');
    } catch (error) {
      console.error('Failed to save reflection:', error);
    } finally {
      setLoading(false);
    }
  };

  const weekDays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

  const getBarColor = (rate: number) => {
    if (rate >= 0.8) return 'bg-green-500';
    if (rate >= 0.6) return 'bg-[#0070a0]';
    return 'bg-orange-400';
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}>
              <ChevronLeft className="w-4 h-4 mr-1" />
              返回
            </Button>
            <h1 className="text-xl font-bold text-slate-800">周度总结与调整</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm text-slate-600 px-2">
              {weeklyData.weekStartDate} 至 {weeklyData.weekEndDate}
            </span>
            <Button variant="outline" size="sm">
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* AI Summary Card */}
          {aiSummary && (
            <Card className="border-[#0070a0]/20 bg-gradient-to-r from-[#cceff6]/30 to-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#0070a0]" />
                  AI 周度总结
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-slate-700 leading-relaxed">{aiSummary.summaryText}</p>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h4 className="font-medium text-slate-800 flex items-center gap-2">
                      <ThumbsUp className="w-4 h-4 text-green-600" />
                      本周亮点
                    </h4>
                    <ul className="space-y-1">
                      {aiSummary.strengths.map((s: string, i: number) => (
                        <li key={i} className="text-sm text-slate-600 flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-medium text-slate-800 flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-amber-500" />
                      改进建议
                    </h4>
                    <ul className="space-y-1">
                      {aiSummary.areasForImprovement.map((s: string, i: number) => (
                        <li key={i} className="text-sm text-slate-600 flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Data Visualization */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Daily Completion Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-[#0070a0]" />
                  每日完成度
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {weeklyData.dailyRates.map((rate, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <span className="text-sm text-slate-500 w-10">{weekDays[index]}</span>
                      <div className="flex-1 h-8 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${getBarColor(rate)} transition-all duration-500`}
                          style={{ width: `${rate * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium w-12 text-right">
                        {Math.round(rate * 100)}%
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 p-3 bg-slate-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">本周平均完成率</span>
                    <span className="text-lg font-bold text-[#0070a0]">
                      {Math.round(weeklyData.avgCompletionRate * 100)}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Task Type Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-[#0070a0]" />
                  任务类型分布
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(weeklyData.taskTypeDistribution).map(([type, count]) => {
                    const total = Object.values(weeklyData.taskTypeDistribution).reduce((a, b) => a + b, 0);
                    const percentage = Math.round((count / total) * 100);
                    return (
                      <div key={type} className="flex items-center gap-3">
                        <Badge variant="outline" className="w-16 justify-center">
                          {taskTypeLabels[type]}
                        </Badge>
                        <div className="flex-1 h-4 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#0070a0] transition-all duration-500"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-sm text-slate-600 w-16 text-right">
                          {count}个 ({percentage}%)
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-50 rounded-lg text-center">
                    <div className="text-2xl font-bold text-[#0070a0]">{weeklyData.totalTasks}</div>
                    <div className="text-xs text-slate-500">总任务数</div>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg text-center">
                    <div className="text-2xl font-bold text-green-600">{weeklyData.completedTasks}</div>
                    <div className="text-xs text-slate-500">已完成</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Weekly Reflection Survey */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#0070a0]" />
                周度反思问卷
              </CardTitle>
              <CardDescription>
                你的反馈将帮助我们改进系统，并为研究提供重要数据
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    本周整体学习投入度: <span className="text-[#0070a0]">{surveyData.overallEngagement} 分</span>
                  </Label>
                  <Slider
                    value={[surveyData.overallEngagement]}
                    onValueChange={(value) => setSurveyData({ ...surveyData, overallEngagement: value[0] })}
                    min={1}
                    max={5}
                    step={1}
                  />
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>1 - 很低</span>
                    <span>5 - 很高</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    对AI生成计划的满意度: <span className="text-[#0070a0]">{surveyData.aiPlanSatisfaction} 分</span>
                  </Label>
                  <Slider
                    value={[surveyData.aiPlanSatisfaction]}
                    onValueChange={(value) => setSurveyData({ ...surveyData, aiPlanSatisfaction: value[0] })}
                    min={1}
                    max={5}
                    step={1}
                  />
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>1 - 很不满意</span>
                    <span>5 - 很满意</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    愿意继续使用该系统: <span className="text-[#0070a0]">{surveyData.willingnessToContinue} 分</span>
                  </Label>
                  <Slider
                    value={[surveyData.willingnessToContinue]}
                    onValueChange={(value) => setSurveyData({ ...surveyData, willingnessToContinue: value[0] })}
                    min={1}
                    max={5}
                    step={1}
                  />
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>1 - 完全不愿意</span>
                    <span>5 - 非常愿意</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    系统对学习的帮助程度: <span className="text-[#0070a0]">{surveyData.systemUsefulness} 分</span>
                  </Label>
                  <Slider
                    value={[surveyData.systemUsefulness]}
                    onValueChange={(value) => setSurveyData({ ...surveyData, systemUsefulness: value[0] })}
                    min={1}
                    max={5}
                    step={1}
                  />
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>1 - 完全没帮助</span>
                    <span>5 - 非常有帮助</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">开放式反馈（选填）</Label>
                  <Textarea
                    placeholder="你对系统有什么建议或意见？"
                    value={surveyData.openFeedback}
                    onChange={(e) => setSurveyData({ ...surveyData, openFeedback: e.target.value })}
                    className="min-h-[80px]"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">下周计划调整意见（选填）</Label>
                  <Textarea
                    placeholder="你希望下周的计划做何调整？"
                    value={surveyData.adjustmentFeedback}
                    onChange={(e) => setSurveyData({ ...surveyData, adjustmentFeedback: e.target.value })}
                    className="min-h-[80px]"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => navigate('/dashboard')}
                >
                  稍后再说
                </Button>
                <Button 
                  className="flex-1 bg-[#0070a0] hover:bg-[#004968]"
                  onClick={handleSaveReflection}
                >
                  保存反思并生成下周计划
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

// 缺少的导入
import { Label } from '@/components/ui/label';
