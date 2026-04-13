import { useState, useEffect } from 'react';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import StudySession from './components/StudySession';
import CreateQuestion from './components/CreateQuestion';
import LevelingTest from './components/LevelingTest';
import Login from './components/Login';
import { AppState, ProfileKey, UserStats } from './types';

const STORAGE_KEY = 'eduti_user_data';

const INITIAL_STATS: UserStats = {
  level: 1,
  xp: 0,
  questionsAnswered: 0,
  correctAnswers: 0,
  streak: 1,
  profile: null,
  userName: '',
};

export default function App() {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          ...parsed,
          step: parsed.userStats.password ? 'login' : 'onboarding',
          currentQuestions: [],
          currentQuestionIndex: 0
        };
      } catch (e) {
        console.error("Failed to parse saved state", e);
      }
    }
    return {
      step: 'onboarding',
      userStats: INITIAL_STATS,
      currentQuestions: [],
      currentQuestionIndex: 0,
    };
  });

  // Save state to localStorage whenever userStats changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      userStats: state.userStats
    }));
  }, [state.userStats]);

  const handleOnboardingComplete = (profile: ProfileKey, userName: string, password: string) => {
    setState(prev => ({
      ...prev,
      step: 'leveling',
      userStats: { ...prev.userStats, profile, userName, password }
    }));
  };

  const handleLogin = () => {
    setState(prev => ({ ...prev, step: 'dashboard' }));
  };

  const handleLogout = () => {
    setState(prev => ({ ...prev, step: 'login' }));
  };

  const handleUpdateAvatar = (avatar: string) => {
    setState(prev => ({
      ...prev,
      userStats: { ...prev.userStats, avatar }
    }));
  };

  const handleLevelingComplete = (correctCount: number) => {
    const initialLevel = correctCount >= 4 ? 3 : correctCount >= 2 ? 2 : 1;
    const initialXP = (initialLevel - 1) * 1000;

    setState(prev => ({
      ...prev,
      step: 'dashboard',
      userStats: { 
        ...prev.userStats, 
        level: initialLevel, 
        xp: initialXP,
        correctAnswers: correctCount,
        questionsAnswered: 5
      }
    }));
  };

  const handleStartStudy = () => {
    setState(prev => ({ ...prev, step: 'study' }));
  };

  const handleStudyComplete = (correctCount: number) => {
    // Update stats after study session
    setState(prev => {
      const newXP = prev.userStats.xp + (correctCount * 50);
      const newLevel = Math.floor(newXP / 1000) + 1;
      
      return {
        ...prev,
        step: 'dashboard',
        userStats: {
          ...prev.userStats,
          xp: newXP,
          level: newLevel,
          questionsAnswered: prev.userStats.questionsAnswered + 1, // This is simplified
          correctAnswers: prev.userStats.correctAnswers + correctCount,
        }
      };
    });
  };

  return (
    <main className="min-h-screen bg-slate-950">
      {state.step === 'onboarding' && (
        <Onboarding onComplete={handleOnboardingComplete} />
      )}

      {state.step === 'login' && (
        <Login savedStats={state.userStats} onLogin={handleLogin} />
      )}

      {state.step === 'leveling' && state.userStats.profile && (
        <LevelingTest 
          profile={state.userStats.profile} 
          onComplete={handleLevelingComplete} 
        />
      )}

      {state.step === 'dashboard' && (
        <Dashboard 
          stats={state.userStats} 
          onStartStudy={handleStartStudy} 
          onCreateQuestion={() => setState(prev => ({ ...prev, step: 'create_question' }))}
          onLogout={handleLogout}
          onUpdateAvatar={handleUpdateAvatar}
        />
      )}

      {state.step === 'create_question' && (
        <CreateQuestion 
          onClose={() => setState(prev => ({ ...prev, step: 'dashboard' }))}
        />
      )}

      {state.step === 'study' && state.userStats.profile && (
        <StudySession 
          profile={state.userStats.profile}
          stats={state.userStats}
          onComplete={handleStudyComplete}
          onClose={() => setState(prev => ({ ...prev, step: 'dashboard' }))}
        />
      )}
    </main>
  );
}
