import React, { createContext, useContext, useReducer, useCallback } from 'react';
import type { User, UserProfile, WeeklyPlan, DailyCheckin, AppState } from '@/types';

type Action =
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_PROFILE'; payload: UserProfile | null }
  | { type: 'SET_CURRENT_PLAN'; payload: WeeklyPlan | null }
  | { type: 'SET_TODAY_CHECKIN'; payload: DailyCheckin | null }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'UPDATE_TASK_STATUS'; payload: { taskId: string; status: string } }
  | { type: 'RESET_STATE' };

const initialState: AppState = {
  user: null,
  profile: null,
  currentPlan: null,
  todayCheckin: null,
  isLoading: false,
  error: null,
};

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload };
    case 'SET_PROFILE':
      return { ...state, profile: action.payload };
    case 'SET_CURRENT_PLAN':
      return { ...state, currentPlan: action.payload };
    case 'SET_TODAY_CHECKIN':
      return { ...state, todayCheckin: action.payload };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'UPDATE_TASK_STATUS':
      if (!state.currentPlan) return state;
      return {
        ...state,
        currentPlan: {
          ...state.currentPlan,
          dailyPlans: state.currentPlan.dailyPlans.map(day => ({
            ...day,
            tasks: day.tasks.map(task =>
              task.id === action.payload.taskId
                ? { ...task, status: action.payload.status as Task['status'] }
                : task
            ),
          })),
        },
      };
    case 'RESET_STATE':
      return initialState;
    default:
      return state;
  }
}

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  setUser: (user: User | null) => void;
  setProfile: (profile: UserProfile | null) => void;
  setCurrentPlan: (plan: WeeklyPlan | null) => void;
  setTodayCheckin: (checkin: DailyCheckin | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  updateTaskStatus: (taskId: string, status: string) => void;
  resetState: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
  hasProfile: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const setUser = useCallback((user: User | null) => {
    dispatch({ type: 'SET_USER', payload: user });
  }, []);

  const setProfile = useCallback((profile: UserProfile | null) => {
    dispatch({ type: 'SET_PROFILE', payload: profile });
  }, []);

  const setCurrentPlan = useCallback((plan: WeeklyPlan | null) => {
    dispatch({ type: 'SET_CURRENT_PLAN', payload: plan });
  }, []);

  const setTodayCheckin = useCallback((checkin: DailyCheckin | null) => {
    dispatch({ type: 'SET_TODAY_CHECKIN', payload: checkin });
  }, []);

  const setLoading = useCallback((loading: boolean) => {
    dispatch({ type: 'SET_LOADING', payload: loading });
  }, []);

  const setError = useCallback((error: string | null) => {
    dispatch({ type: 'SET_ERROR', payload: error });
  }, []);

  const updateTaskStatus = useCallback((taskId: string, status: string) => {
    dispatch({ type: 'UPDATE_TASK_STATUS', payload: { taskId, status } });
  }, []);

  const resetState = useCallback(() => {
    dispatch({ type: 'RESET_STATE' });
  }, []);

  const value: AppContextType = {
    state,
    dispatch,
    setUser,
    setProfile,
    setCurrentPlan,
    setTodayCheckin,
    setLoading,
    setError,
    updateTaskStatus,
    resetState,
    isAuthenticated: !!state.user,
    isAdmin: state.user?.role === 'admin' || true, // 演示模式下允许访问
    hasProfile: !!state.profile && state.profile.consentAgreed,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

// 导入 Task 类型
import type { Task } from '@/types';
