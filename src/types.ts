export type ProfileKey = 'ti' | 'web' | 'full';

export interface Profile {
  key: ProfileKey;
  label: string;
  icon: string;
  desc: string;
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
}

export interface UserStats {
  level: number;
  xp: number;
  questionsAnswered: number;
  correctAnswers: number;
  streak: number;
  profile: ProfileKey | null;
  userName: string;
  password?: string;
  avatar?: string;
}

export interface AppState {
  step: 'onboarding' | 'login' | 'leveling' | 'dashboard' | 'study' | 'create_question';
  userStats: UserStats;
  currentQuestions: Question[];
  currentQuestionIndex: number;
}
