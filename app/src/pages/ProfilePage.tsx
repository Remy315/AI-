import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, BookOpen, Target, Clock, TrendingUp, 
  ChevronRight, ChevronLeft, CheckCircle, Info 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useApp } from '@/contexts/AppContext';
import { profileApi } from '@/services/api';
import { learningGoalLabels, disciplineLabels } from '@/services/mockData';
import type { LearningGoal, PretestScores } from '@/types';

const learningGoalsList: { value: LearningGoal; label: string }[] = [
  { value: 'improve_gpa', label: '提高绩点' },
  { value: 'cet4', label: '通过英语四级' },
  { value: 'cet6', label: '通过英语六级' },
  { value: 'postgraduate', label: '考研准备' },
  { value: 'course_improvement', label: '某门课提分' },
  { value: 'skill_learning', label: '技能学习（如编程、设计等）' },
  { value: 'other', label: '其他' },
];

// 自我调节学习能力问卷
const selfRegulationQuestions = [
  { id: 'sr1', text: '我能够有效地安排自己的学习时间', dimension: 'time_management' },
  { id: 'sr2', text: '我能够为自己设定明确的学习目标', dimension: 'goal_setting' },
  { id: 'sr3', text: '当学习遇到困难时，我会主动寻找解决方法', dimension: 'problem_solving' },
  { id: 'sr4', text: '我能够抵制诱惑，专注于学习任务', dimension: 'self_control' },
  { id: 'sr5', text: '我会定期回顾和评估自己的学习进度', dimension: 'self_monitoring' },
];

// 学习投入问卷
const engagementQuestions = [
  { id: 'en1', text: '我对学习充满热情', dimension: 'emotional' },
  { id: 'en2', text: '我愿意为学习付出额外努力', dimension: 'behavioral' },
  { id: 'en3', text: '学习时我能够全身心投入', dimension: 'cognitive' },
  { id: 'en4', text: '我认为学习是有意义和价值的', dimension: 'value' },
];

export default function ProfilePage() {
  const navigate = useNavigate();
  const { state, setProfile, setLoading, setError } = useApp();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    grade: '',
    major: '',
    gpa: '',
    weeklyStudyHours: 20,
    learningGoals: [] as LearningGoal[],
    selfDisciplineScore: 3,
    selfRegulationAnswers: {} as Record<string, number>,
    engagementAnswers: {} as Record<string, number>,
  });

  const handleGoalToggle = (goal: LearningGoal) => {
    setFormData(prev => ({
      ...prev,
      learningGoals: prev.learningGoals.includes(goal)
        ? prev.learningGoals.filter(g => g !== goal)
        : [...prev.learningGoals, goal]
    }));
  };

  const handleLikertChange = (questionId: string, value: number, type: 'sr' | 'en') => {
    if (type === 'sr') {
      setFormData(prev => ({
        ...prev,
        selfRegulationAnswers: { ...prev.selfRegulationAnswers, [questionId]: value }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        engagementAnswers: { ...prev.engagementAnswers, [questionId]: value }
      }));
    }
  };

  const calculateScores = (): PretestScores => {
    const srValues = Object.values(formData.selfRegulationAnswers);
    const enValues = Object.values(formData.engagementAnswers);
    
    const avgSr = srValues.length > 0 ? srValues.reduce((a, b) => a + b, 0) / srValues.length : 0;
    const avgEn = enValues.length > 0 ? enValues.reduce((a, b) => a + b, 0) / enValues.length : 0;
    
    return {
      selfRegulation: Number(avgSr.toFixed(2)),
      learningEngagement: Number(avgEn.toFixed(2)),
    };
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setLoading(true);
    
    try {
      const pretestScores = calculateScores();
      
      const profile = await profileApi.createProfile({
        userId: state.user?.id || '',
        grade: Number(formData.grade),
        major: formData.major,
        gpa: formData.gpa ? Number(formData.gpa) : undefined,
        weeklyStudyHours: formData.weeklyStudyHours,
        learningGoals: formData.learningGoals,
        selfDisciplineScore: formData.selfDisciplineScore,
        pretestScores,
      });
      
      setProfile(profile);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存失败');
    } finally {
      setIsSubmitting(false);
      setLoading(false);
    }
  };

  const canProceedStep1 = formData.grade && formData.major && formData.learningGoals.length > 0;
  const canProceedStep2 = Object.keys(formData.selfRegulationAnswers).length === selfRegulationQuestions.length;
  const canProceedStep3 = Object.keys(formData.engagementAnswers).length === engagementQuestions.length;

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="grade">年级</Label>
          <select
            id="grade"
            value={formData.grade}
            onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
            className="w-full h-11 px-3 rounded-md border border-input bg-background"
          >
            <option value="">请选择年级</option>
            <option value="1">大一</option>
            <option value="2">大二</option>
            <option value="3">大三</option>
            <option value="4">大四</option>
            <option value="5">研究生</option>
          </select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="major">专业</Label>
          <Input
            id="major"
            placeholder="请输入你的专业"
            value={formData.major}
            onChange={(e) => setFormData({ ...formData, major: e.target.value })}
            className="h-11"
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="gpa">当前GPA（选填）</Label>
          <Input
            id="gpa"
            type="number"
            step="0.1"
            min="0"
            max="4"
            placeholder="0.00 - 4.00"
            value={formData.gpa}
            onChange={(e) => setFormData({ ...formData, gpa: e.target.value })}
            className="h-11"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="weeklyHours">
            每周可投入学习时间: <span className="text-[#0070a0] font-semibold">{formData.weeklyStudyHours} 小时</span>
          </Label>
          <Slider
            id="weeklyHours"
            value={[formData.weeklyStudyHours]}
            onValueChange={(value) => setFormData({ ...formData, weeklyStudyHours: value[0] })}
            min={5}
            max={40}
            step={1}
            className="py-4"
          />
          <div className="flex justify-between text-xs text-slate-400">
            <span>5h</span>
            <span>40h</span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <Label>主要学习目标（可多选）</Label>
        <div className="grid sm:grid-cols-2 gap-3">
          {learningGoalsList.map((goal) => (
            <div
              key={goal.value}
              className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                formData.learningGoals.includes(goal.value)
                  ? 'border-[#0070a0] bg-[#cceff6]/30'
                  : 'border-slate-200 hover:border-[#0070a0]/50'
              }`}
              onClick={() => handleGoalToggle(goal.value)}
            >
              <Checkbox
                checked={formData.learningGoals.includes(goal.value)}
                onCheckedChange={() => {}}
                className="pointer-events-none"
              />
              <span className="text-sm">{goal.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <Label>
          自律程度自评: <span className="text-[#0070a0] font-semibold">
            {disciplineLabels[formData.selfDisciplineScore as keyof typeof disciplineLabels]}
          </span>
        </Label>
        <div className="px-2">
          <Slider
            value={[formData.selfDisciplineScore]}
            onValueChange={(value) => setFormData({ ...formData, selfDisciplineScore: value[0] })}
            min={1}
            max={5}
            step={1}
            className="py-2"
          />
        </div>
        <div className="flex justify-between text-xs text-slate-500 px-1">
          <span>1 - 很低</span>
          <span>3 - 一般</span>
          <span>5 - 很高</span>
        </div>
      </div>
    </div>
  );

  const renderLikertScale = (
    questions: typeof selfRegulationQuestions,
    answers: Record<string, number>,
    type: 'sr' | 'en'
  ) => (
    <div className="space-y-6">
      {questions.map((q, index) => (
        <div key={q.id} className="space-y-3 p-4 bg-slate-50 rounded-lg">
          <p className="text-sm font-medium text-slate-700">
            {index + 1}. {q.text}
          </p>
          <RadioGroup
            value={answers[q.id]?.toString() || ''}
            onValueChange={(value) => handleLikertChange(q.id, Number(value), type)}
            className="flex justify-between gap-2"
          >
            {[1, 2, 3, 4, 5].map((value) => (
              <div key={value} className="flex flex-col items-center gap-1">
                <RadioGroupItem
                  value={value.toString()}
                  id={`${q.id}-${value}`}
                  className="w-5 h-5"
                />
                <Label htmlFor={`${q.id}-${value}`} className="text-xs text-slate-500 cursor-pointer">
                  {value}
                </Label>
              </div>
            ))}
          </RadioGroup>
          <div className="flex justify-between text-xs text-slate-400">
            <span>完全不同意</span>
            <span>完全同意</span>
          </div>
        </div>
      ))}
    </div>
  );

  const steps = [
    { number: 1, title: '基本信息', icon: User },
    { number: 2, title: '自我调节学习', icon: TrendingUp },
    { number: 3, title: '学习投入', icon: Target },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#cceff6] rounded-full text-sm text-[#0070a0] font-medium mb-4">
            <BookOpen className="w-4 h-4" />
            <span>创建你的学习画像</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900">完善个人信息</h1>
          <p className="text-slate-500 mt-2">
            这些信息将帮助AI为你生成个性化的学习计划
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-4 mb-8">
          {steps.map((s, index) => (
            <React.Fragment key={s.number}>
              <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${
                step === s.number 
                  ? 'bg-[#0070a0] text-white' 
                  : step > s.number 
                    ? 'bg-green-100 text-green-700' 
                    : 'bg-slate-100 text-slate-500'
              }`}>
                {step > s.number ? (
                  <CheckCircle className="w-4 h-4" />
                ) : (
                  <s.icon className="w-4 h-4" />
                )}
                <span className="text-sm font-medium hidden sm:inline">{s.title}</span>
              </div>
              {index < steps.length - 1 && (
                <div className={`w-8 h-0.5 ${step > s.number ? 'bg-green-300' : 'bg-slate-200'}`} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Form Card */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {step === 1 && <User className="w-5 h-5 text-[#0070a0]" />}
              {step === 2 && <TrendingUp className="w-5 h-5 text-[#0070a0]" />}
              {step === 3 && <Target className="w-5 h-5 text-[#0070a0]" />}
              {steps[step - 1].title}
            </CardTitle>
            <CardDescription>
              {step === 1 && '请填写你的基本信息和学习目标'}
              {step === 2 && '请根据你的实际情况，选择最符合的选项（1=完全不同意，5=完全同意）'}
              {step === 3 && '请评估你的学习投入程度（1=完全不同意，5=完全同意）'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {step === 1 && renderStep1()}
            {step === 2 && renderLikertScale(selfRegulationQuestions, formData.selfRegulationAnswers, 'sr')}
            {step === 3 && renderLikertScale(engagementQuestions, formData.engagementAnswers, 'en')}

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8 pt-6 border-t">
              <Button
                variant="outline"
                onClick={() => step > 1 ? setStep(step - 1) : navigate('/')}
                className="gap-2"
              >
                <ChevronLeft className="w-4 h-4" />
                {step > 1 ? '上一步' : '返回首页'}
              </Button>
              
              {step < 3 ? (
                <Button
                  onClick={() => setStep(step + 1)}
                  disabled={step === 1 ? !canProceedStep1 : !canProceedStep2}
                  className="gap-2 bg-[#0070a0] hover:bg-[#004968]"
                >
                  下一步
                  <ChevronRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={!canProceedStep3 || isSubmitting}
                  className="gap-2 bg-[#0070a0] hover:bg-[#004968]"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      生成中...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      生成我的学习档案
                    </>
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Info Note */}
        <div className="mt-6 flex items-start gap-3 p-4 bg-blue-50 rounded-lg">
          <Info className="w-5 h-5 text-[#0070a0] flex-shrink-0 mt-0.5" />
          <div className="text-sm text-slate-600">
            <p className="font-medium text-slate-800 mb-1">为什么需要这些信息？</p>
            <p>
              你的学习画像将帮助AI系统了解你的学习背景、目标和能力特点，从而生成更适合你的学习计划。
              所有信息仅用于生成个性化计划，研究分析时将完全匿名化处理。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
