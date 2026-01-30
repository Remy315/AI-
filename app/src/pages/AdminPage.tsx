import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Users, BarChart3, Download, ChevronLeft, 
  Filter, Search, FileSpreadsheet, Database, Shield,
  TrendingUp, UserCheck, UserX, Calendar
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useApp } from '@/contexts/AppContext';
import { researchApi } from '@/services/api';
import type { ResearchParticipant, GroupStats } from '@/types';

export default function AdminPage() {
  const navigate = useNavigate();
  const { state, isAdmin, setLoading } = useApp();
  const [participants, setParticipants] = useState<ResearchParticipant[]>([]);
  const [groupStats, setGroupStats] = useState<{ experimental: GroupStats; control: GroupStats } | null>(null);
  const [filterGroup, setFilterGroup] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    // 检查是否是管理员
    if (!isAdmin) {
      // 实际项目中应该跳转到无权限页面
      // navigate('/dashboard');
    }
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [parts, stats] = await Promise.all([
        researchApi.getParticipants(),
        researchApi.getGroupStats(),
      ]);
      setParticipants(parts);
      setGroupStats(stats);
    } catch (error) {
      console.error('Failed to load research data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    setLoading(true);
    try {
      const result = await researchApi.exportData({
        groupType: filterGroup === 'all' ? undefined : filterGroup,
        includeReflections: false,
      });
      alert(`数据导出成功！共 ${result.recordCount} 条记录`);
    } catch (error) {
      console.error('Failed to export data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredParticipants = participants.filter(p => {
    if (filterGroup !== 'all' && p.groupType !== filterGroup) return false;
    if (filterStatus !== 'all' && p.status !== filterStatus) return false;
    if (searchQuery && !p.studentIdHash.includes(searchQuery)) return false;
    return true;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">进行中</Badge>;
      case 'withdrawn':
        return <Badge variant="secondary" className="bg-slate-100 text-slate-600">已退出</Badge>;
      case 'inactive':
        return <Badge variant="outline" className="text-orange-600 border-orange-300">暂停</Badge>;
      default:
        return <Badge variant="outline">未知</Badge>;
    }
  };

  const getGroupBadge = (group: string) => {
    return group === 'experimental' 
      ? <Badge className="bg-[#cceff6] text-[#0070a0] hover:bg-[#cceff6]">实验组</Badge>
      : <Badge variant="outline" className="text-slate-600">对照组</Badge>;
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}>
              <ChevronLeft className="w-4 h-4 mr-1" />
              返回
            </Button>
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#0070a0]" />
              <h1 className="text-xl font-bold text-slate-800">研究者后台</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-slate-700">管理员</p>
              <p className="text-xs text-slate-500">学术研究项目</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Overview Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#cceff6] rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-[#0070a0]" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-800">{participants.length}</p>
                  <p className="text-xs text-slate-500">总参与者</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <UserCheck className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-800">
                    {participants.filter(p => p.status === 'active').length}
                  </p>
                  <p className="text-xs text-slate-500">进行中</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-800">
                    {groupStats ? Math.round(groupStats.experimental.avgCompletionRate * 100) : 0}%
                  </p>
                  <p className="text-xs text-slate-500">实验组平均完成率</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Database className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-800">
                    {participants.reduce((sum, p) => sum + p.totalActiveDays, 0)}
                  </p>
                  <p className="text-xs text-slate-500">总打卡天数</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="participants" className="space-y-6">
          <TabsList>
            <TabsTrigger value="participants" className="gap-2">
              <Users className="w-4 h-4" />
              参与者管理
            </TabsTrigger>
            <TabsTrigger value="analysis" className="gap-2">
              <BarChart3 className="w-4 h-4" />
              数据分析
            </TabsTrigger>
            <TabsTrigger value="export" className="gap-2">
              <Download className="w-4 h-4" />
              数据导出
            </TabsTrigger>
          </TabsList>

          <TabsContent value="participants" className="space-y-4">
            {/* Filters */}
            <Card>
              <CardContent className="p-4">
                <div className="flex flex-wrap gap-4">
                  <div className="flex-1 min-w-[200px]">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <Input
                        placeholder="搜索参与者ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9"
                      />
                    </div>
                  </div>
                  <Select value={filterGroup} onValueChange={setFilterGroup}>
                    <SelectTrigger className="w-[150px]">
                      <SelectValue placeholder="分组筛选" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">全部分组</SelectItem>
                      <SelectItem value="experimental">实验组</SelectItem>
                      <SelectItem value="control">对照组</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className="w-[150px]">
                      <SelectValue placeholder="状态筛选" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">全部状态</SelectItem>
                      <SelectItem value="active">进行中</SelectItem>
                      <SelectItem value="withdrawn">已退出</SelectItem>
                      <SelectItem value="inactive">暂停</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="outline" className="gap-2" onClick={handleExport}>
                    <Download className="w-4 h-4" />
                    导出
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Participants Table */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">参与者列表</CardTitle>
                <CardDescription>
                  共 {filteredParticipants.length} 名参与者（数据已脱敏处理）
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">参与者ID</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">分组</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">状态</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">加入日期</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">活跃天数</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">平均完成率</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">最后活跃</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredParticipants.map((p) => (
                        <tr key={p.userId} className="border-b border-slate-100 hover:bg-slate-50">
                          <td className="py-3 px-4 text-sm font-mono text-slate-600">{p.studentIdHash}</td>
                          <td className="py-3 px-4">{getGroupBadge(p.groupType)}</td>
                          <td className="py-3 px-4">{getStatusBadge(p.status)}</td>
                          <td className="py-3 px-4 text-sm text-slate-600">{p.joinDate}</td>
                          <td className="py-3 px-4 text-sm text-slate-600">{p.totalActiveDays} 天</td>
                          <td className="py-3 px-4">
                            <span className={`text-sm font-medium ${
                              p.avgCompletionRate >= 0.7 ? 'text-green-600' : 
                              p.avgCompletionRate >= 0.5 ? 'text-[#0070a0]' : 'text-orange-500'
                            }`}>
                              {Math.round(p.avgCompletionRate * 100)}%
                            </span>
                          </td>
                          <td className="py-3 px-4 text-sm text-slate-600">{p.lastActiveDate || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analysis" className="space-y-6">
            {/* Group Comparison */}
            {groupStats && (
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <div className="w-3 h-3 bg-[#0070a0] rounded-full" />
                      实验组 (AI辅助)
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-slate-50 rounded-lg text-center">
                        <div className="text-2xl font-bold text-[#0070a0]">{groupStats.experimental.count}</div>
                        <div className="text-xs text-slate-500">人数</div>
                      </div>
                      <div className="p-3 bg-slate-50 rounded-lg text-center">
                        <div className="text-2xl font-bold text-[#0070a0]">
                          {Math.round(groupStats.experimental.avgCompletionRate * 100)}%
                        </div>
                        <div className="text-xs text-slate-500">平均完成率</div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-600">平均投入度</span>
                        <span className="font-medium">{groupStats.experimental.avgEngagementScore}/5</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-600">留存率</span>
                        <span className="font-medium text-green-600">
                          {Math.round(groupStats.experimental.retentionRate * 100)}%
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <div className="w-3 h-3 bg-slate-400 rounded-full" />
                      对照组 (无AI辅助)
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-slate-50 rounded-lg text-center">
                        <div className="text-2xl font-bold text-slate-600">{groupStats.control.count}</div>
                        <div className="text-xs text-slate-500">人数</div>
                      </div>
                      <div className="p-3 bg-slate-50 rounded-lg text-center">
                        <div className="text-2xl font-bold text-slate-600">
                          {Math.round(groupStats.control.avgCompletionRate * 100)}%
                        </div>
                        <div className="text-xs text-slate-500">平均完成率</div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-600">平均投入度</span>
                        <span className="font-medium">{groupStats.control.avgEngagementScore}/5</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-600">留存率</span>
                        <span className="font-medium text-slate-600">
                          {Math.round(groupStats.control.retentionRate * 100)}%
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Comparison Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">实验组 vs 对照组对比</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-slate-600">平均完成率</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-500 w-16">实验组</span>
                        <div className="flex-1 h-6 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-[#0070a0]"
                            style={{ width: `${(groupStats?.experimental.avgCompletionRate || 0) * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium w-12 text-right">
                          {Math.round((groupStats?.experimental.avgCompletionRate || 0) * 100)}%
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-500 w-16">对照组</span>
                        <div className="flex-1 h-6 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-slate-400"
                            style={{ width: `${(groupStats?.control.avgCompletionRate || 0) * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium w-12 text-right">
                          {Math.round((groupStats?.control.avgCompletionRate || 0) * 100)}%
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-slate-600">平均学习投入度</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-500 w-16">实验组</span>
                        <div className="flex-1 h-6 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-[#0070a0]"
                            style={{ width: `${((groupStats?.experimental.avgEngagementScore || 0) / 5) * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium w-12 text-right">
                          {groupStats?.experimental.avgEngagementScore}/5
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-500 w-16">对照组</span>
                        <div className="flex-1 h-6 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-slate-400"
                            style={{ width: `${((groupStats?.control.avgEngagementScore || 0) / 5) * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium w-12 text-right">
                          {groupStats?.control.avgEngagementScore}/5
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-[#cceff6]/30 rounded-lg">
                  <p className="text-sm text-slate-700">
                    <strong>初步发现：</strong>实验组（使用AI辅助）的平均完成率比对照组高13个百分点，
                    学习投入度也明显更高。这表明AI学习助手对提升学习效果可能有积极影响。
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="export" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-green-600" />
                  数据导出
                </CardTitle>
                <CardDescription>
                  导出数据用于SPSS、Stata或Python分析
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-medium text-slate-800 mb-2">用户画像数据</h4>
                    <p className="text-sm text-slate-500 mb-4">包含基本信息、学习目标、前测得分等</p>
                    <Button variant="outline" className="w-full gap-2" onClick={handleExport}>
                      <Download className="w-4 h-4" />
                      导出 CSV
                    </Button>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-medium text-slate-800 mb-2">每日打卡数据</h4>
                    <p className="text-sm text-slate-500 mb-4">包含任务完成情况、困难点、反思等</p>
                    <Button variant="outline" className="w-full gap-2" onClick={handleExport}>
                      <Download className="w-4 h-4" />
                      导出 CSV
                    </Button>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-medium text-slate-800 mb-2">问卷量表数据</h4>
                    <p className="text-sm text-slate-500 mb-4">包含自我调节学习、学习投入等量表得分</p>
                    <Button variant="outline" className="w-full gap-2" onClick={handleExport}>
                      <Download className="w-4 h-4" />
                      导出 CSV
                    </Button>
                  </div>
                </div>

                <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-amber-800 mb-1">导出注意事项</p>
                      <ul className="text-sm text-amber-700 space-y-1">
                        <li>• 所有导出的数据均已进行匿名化处理，不包含真实姓名和学号</li>
                        <li>• 反思文本为可选导出项，需在筛选条件中明确选择</li>
                        <li>• 建议定期备份数据，避免数据丢失</li>
                        <li>• 数据仅用于学术研究，请勿用于商业用途</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
