import { useState } from 'react';
import Onboarding from './components/Onboarding';
import LevelingTest from './components/LevelingTest';
import Dashboard from './components/Dashboard';
import StudySession from './components/StudySession';
import { AppState, ProfileKey, UserStats } from './types';

const INITIAL_STATS: UserStats = {
  level: 1,
  xp: 0,
  questionsAnswered: 0,
  correctAnswers: 0,
  streak: 1,
  profile: null,
};

export default function App() {
  const [state, setState] = useState<AppState>({
    step: 'onboarding',
    userStats: INITIAL_STATS,
    currentQuestions: [],
    currentQuestionIndex: 0,
  });

  const handleOnboardingComplete = (profile: ProfileKey) => {
    setState(prev => ({
      ...prev,
      step: 'leveling',
      userStats: { ...prev.userStats, profile }
    }));
  };

  const handleLevelingComplete = (score: number) => {
    const initialLevel = Math.max(1, score);
    const initialXP = score * 200;

    setState(prev => ({
      ...prev,
      step: 'dashboard',
      userStats: {
        ...prev.userStats,
        level: initialLevel,
        xp: initialXP,
        questionsAnswered: 5,
        correctAnswers: score,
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
    <main className="min-h-screen bg-[#0f0f1a]">
      {state.step === 'onboarding' && (
        <Onboarding onComplete={handleOnboardingComplete} />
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
