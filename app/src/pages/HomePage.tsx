import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BookOpen, Brain, BarChart3, Shield, CheckCircle, 
  ChevronRight, Users, Sparkles, Lock 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useApp } from '@/contexts/AppContext';
import { authApi } from '@/services/api';

export default function HomePage() {
  const navigate = useNavigate();
  const { setUser, setLoading, setError } = useApp();
  const [isLogin, setIsLogin] = useState(true);
  const [showConsent, setShowConsent] = useState(false);
  const [consentChecked, setConsentChecked] = useState(false);
  const [formData, setFormData] = useState({
    studentId: '',
    password: '',
    confirmPassword: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isLogin && !consentChecked) {
      setShowConsent(true);
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        const { user } = await authApi.login(formData.studentId, formData.password);
        setUser(user);
        localStorage.setItem('token', 'mock-jwt-token');
        navigate('/dashboard');
      } else {
        if (formData.password !== formData.confirmPassword) {
          setError('两次输入的密码不一致');
          setLoading(false);
          return;
        }
        const { user } = await authApi.register({
          studentId: formData.studentId,
          password: formData.password,
          consentAgreed: consentChecked,
        });
        setUser(user);
        localStorage.setItem('token', 'mock-jwt-token');
        navigate('/profile');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '操作失败');
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: Brain,
      title: 'AI 智能规划',
      description: '基于大语言模型，根据你的学习画像和目标，生成个性化的周学习计划',
    },
    {
      icon: BarChart3,
      title: '数据可视化',
      description: '实时追踪学习进度，多维度数据看板帮助你反思和调整学习策略',
    },
    {
      icon: Users,
      title: '学术研究',
      description: '参与工商管理学术研究，探索AI学习助手对学习效果的影响',
    },
    {
      icon: Shield,
      title: '隐私保护',
      description: '数据仅用于匿名统计分析，可随时退出，不影响任何学业评价',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-[#0070a0] to-[#004968] rounded-xl flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <span className="font-semibold text-slate-800 text-lg">AI学习规划系统</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-500 hidden sm:inline">学术研究工具</span>
            <div className="px-3 py-1 bg-[#cceff6] text-[#0070a0] text-xs font-medium rounded-full">
              Beta
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: Content */}
            <div className="space-y-8">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#cceff6] rounded-full text-sm text-[#0070a0] font-medium">
                  <Sparkles className="w-4 h-4" />
                  <span>基于大语言模型的智能学习系统</span>
                </div>
                <h1 className="text-4xl lg:text-5xl font-bold text-slate-900 leading-tight">
                  基于大语言模型的
                  <span className="text-[#0070a0]">大学生自主学习规划</span>
                  智能系统
                </h1>
                <p className="text-lg text-slate-600 leading-relaxed max-w-xl">
                  这是一个学术研究项目，旨在探索AI学习助手如何影响大学生的学习投入、自我调节能力和学习效果。
                  你的参与将帮助我们更好地理解智能技术在教育中的应用。
                </p>
              </div>

              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <CheckCircle className="w-5 h-5 text-[#0070a0]" />
                  <span>数据匿名化处理</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <CheckCircle className="w-5 h-5 text-[#0070a0]" />
                  <span>可随时退出</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <CheckCircle className="w-5 h-5 text-[#0070a0]" />
                  <span>不影响学业评价</span>
                </div>
              </div>

              {/* Features Grid */}
              <div className="grid sm:grid-cols-2 gap-4 pt-4">
                {features.map((feature, index) => (
                  <div 
                    key={index} 
                    className="flex items-start gap-3 p-4 rounded-xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="w-10 h-10 bg-[#0070a0]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                      <feature.icon className="w-5 h-5 text-[#0070a0]" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800 text-sm">{feature.title}</h3>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">{feature.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Login/Register Form */}
            <div className="lg:pl-8">
              <Card className="shadow-xl border-0 bg-white/90 backdrop-blur">
                <CardHeader className="space-y-1 pb-6">
                  <CardTitle className="text-2xl font-bold text-center">
                    {isLogin ? '欢迎回来' : '创建账户'}
                  </CardTitle>
                  <p className="text-center text-sm text-slate-500">
                    {isLogin 
                      ? '登录你的学习账户继续旅程' 
                      : '注册参与学术研究项目'}
                  </p>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="studentId">学号 / 实验编号</Label>
                      <Input
                        id="studentId"
                        type="text"
                        placeholder="请输入学号"
                        value={formData.studentId}
                        onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                        className="h-11"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="password">密码</Label>
                      <Input
                        id="password"
                        type="password"
                        placeholder="请输入密码"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="h-11"
                        required
                      />
                    </div>
                    {!isLogin && (
                      <div className="space-y-2">
                        <Label htmlFor="confirmPassword">确认密码</Label>
                        <Input
                          id="confirmPassword"
                          type="password"
                          placeholder="请再次输入密码"
                          value={formData.confirmPassword}
                          onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                          className="h-11"
                          required
                        />
                      </div>
                    )}

                    {!isLogin && (
                      <div className="flex items-start gap-2 p-3 bg-[#f7f9fa] rounded-lg">
                        <Checkbox
                          id="consent"
                          checked={consentChecked}
                          onCheckedChange={(checked) => setConsentChecked(checked as boolean)}
                          className="mt-0.5"
                        />
                        <div className="space-y-1">
                          <label
                            htmlFor="consent"
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                          >
                            我已阅读并同意知情同意书
                          </label>
                          <p className="text-xs text-slate-500">
                            点击
                            <button
                              type="button"
                              onClick={() => setShowConsent(true)}
                              className="text-[#0070a0] hover:underline mx-1"
                            >
                              查看详情
                            </button>
                            了解数据使用说明
                          </p>
                        </div>
                      </div>
                    )}

                    <Button
                      type="submit"
                      className="w-full h-11 bg-[#0070a0] hover:bg-[#004968] text-white"
                    >
                      {isLogin ? '登录' : '注册'}
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </form>

                  <div className="mt-6 text-center">
                    <p className="text-sm text-slate-500">
                      {isLogin ? '还没有账户？' : '已有账户？'}
                      <button
                        type="button"
                        onClick={() => {
                          setIsLogin(!isLogin);
                          setConsentChecked(false);
                        }}
                        className="text-[#0070a0] hover:underline font-medium ml-1"
                      >
                        {isLogin ? '立即注册' : '立即登录'}
                      </button>
                    </p>
                  </div>

                  {isLogin && (
                    <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                      <p className="text-xs text-amber-700 text-center">
                        <strong>演示账户：</strong>学号任意，密码任意
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-50 border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-slate-400" />
              <span className="text-sm text-slate-500">
                数据仅用于学术研究，严格保密处理
              </span>
            </div>
            <div className="flex items-center gap-6 text-sm text-slate-500">
              <a href="#" className="hover:text-[#0070a0]">关于项目</a>
              <a href="#" className="hover:text-[#0070a0]">隐私说明</a>
              <a href="#" className="hover:text-[#0070a0]">联系方式</a>
            </div>
          </div>
          <p className="text-center text-xs text-slate-400 mt-4">
            © 2024 基于大语言模型的大学生自主学习规划智能系统 · 学术研究项目
          </p>
        </div>
      </footer>

      {/* Consent Dialog */}
      <Dialog open={showConsent} onOpenChange={setShowConsent}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#0070a0]" />
              知情同意书与隐私说明
            </DialogTitle>
            <DialogDescription>
              请仔细阅读以下内容，了解本研究项目的数据使用方式
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 text-sm text-slate-600 py-4">
            <div className="space-y-2">
              <h4 className="font-semibold text-slate-800">1. 研究目的</h4>
              <p>
                本研究旨在探索基于大语言模型的AI学习助手对大学生学习投入、自我调节能力和学习效果的影响。
                你的参与将帮助我们更好地理解智能技术在教育中的应用价值。
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold text-slate-800">2. 数据收集内容</h4>
              <p>我们将收集以下类型的数据：</p>
              <ul className="list-disc list-inside space-y-1 pl-2">
                <li>基本信息：年级、专业（用于分组分析）</li>
                <li>学习画像：学习目标、自律程度自评、每周学习时间</li>
                <li>学习计划：AI生成的计划内容、你的调整记录</li>
                <li>执行数据：任务完成情况、打卡记录</li>
                <li>反思内容：每日反思、周度反馈（可选）</li>
                <li>问卷数据：自我调节学习能力、学习投入等量表得分</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold text-slate-800">3. 数据使用与保护</h4>
              <ul className="list-disc list-inside space-y-1 pl-2">
                <li>所有数据仅用于学术统计分析，不用于商业目的</li>
                <li>发表研究成果时，所有数据将匿名化处理</li>
                <li>数据存储在安全的服务器上，仅限研究人员访问</li>
                <li>你可以随时导出或删除自己的数据</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold text-slate-800">4. 参与权益</h4>
              <ul className="list-disc list-inside space-y-1 pl-2">
                <li><strong>自愿参与：</strong>你可以随时退出研究，无需说明理由</li>
                <li><strong>无影响：</strong>参与或退出不会影响你的学业评价</li>
                <li><strong>免费使用：</strong>你可以免费使用AI学习规划功能</li>
                <li><strong>数据查看：</strong>你可以随时查看自己的学习数据</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold text-slate-800">5. 联系方式</h4>
              <p>
                如对研究有任何疑问，请联系研究团队：
                <a href="mailto:research@example.edu" className="text-[#0070a0] hover:underline ml-1">
                  research@example.edu
                </a>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => setShowConsent(false)}
              className="flex-1"
            >
              关闭
            </Button>
            {!isLogin && (
              <Button
                onClick={() => {
                  setConsentChecked(true);
                  setShowConsent(false);
                }}
                className="flex-1 bg-[#0070a0] hover:bg-[#004968]"
              >
                我同意参与研究
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
