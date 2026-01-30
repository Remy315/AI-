import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from '@/contexts/AppContext';
import { Toaster } from '@/components/ui/sonner';

// Pages
import HomePage from '@/pages/HomePage';
import ProfilePage from '@/pages/ProfilePage';
import DashboardPage from '@/pages/DashboardPage';
import WeeklySummaryPage from '@/pages/WeeklySummaryPage';
import StatsPage from '@/pages/StatsPage';
import AdminPage from '@/pages/AdminPage';

// 路由守卫组件
function PrivateRoute({ children, requireProfile = true }: { children: React.ReactNode; requireProfile?: boolean }) {
  const { isAuthenticated, hasProfile } = useApp();
  
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  
  if (requireProfile && !hasProfile) {
    return <Navigate to="/profile" replace />;
  }
  
  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isAdmin } = useApp();
  
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  
  // 实际项目中应该检查是否是管理员
  // 这里为了演示，允许所有登录用户访问
  return <>{children}</>;
}

function AppRoutes() {
  const { setUser, setProfile, setCurrentPlan, setTodayCheckin } = useApp();

  useEffect(() => {
    // 检查本地存储的token，尝试恢复登录状态
    const token = localStorage.getItem('token');
    if (token) {
      // 模拟恢复用户状态
      // 实际项目中应该调用API验证token
    }
  }, []);

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route 
        path="/profile" 
        element={
          <PrivateRoute requireProfile={false}>
            <ProfilePage />
          </PrivateRoute>
        } 
      />
      <Route 
        path="/dashboard" 
        element={
          <PrivateRoute>
            <DashboardPage />
          </PrivateRoute>
        } 
      />
      <Route 
        path="/weekly-summary" 
        element={
          <PrivateRoute>
            <WeeklySummaryPage />
          </PrivateRoute>
        } 
      />
      <Route 
        path="/stats" 
        element={
          <PrivateRoute>
            <StatsPage />
          </PrivateRoute>
        } 
      />
      <Route 
        path="/admin" 
        element={
          <AdminRoute>
            <AdminPage />
          </AdminRoute>
        } 
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AppProvider>
      <Router>
        <AppRoutes />
        <Toaster position="top-center" />
      </Router>
    </AppProvider>
  );
}

export default App;
