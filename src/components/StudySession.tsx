import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Question, ProfileKey, UserStats } from '../types';
import { geminiService } from '../services/gemini';
import { Loader2, CheckCircle2, XCircle, ArrowRight, X, WifiOff } from 'lucide-react';

interface StudySessionProps {
  profile: ProfileKey;
  stats: UserStats;
  onComplete: (correctCount: number) => void;
  onClose: () => void;
}

export default function StudySession({ profile, stats, onComplete, onClose }: StudySessionProps) {
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(false);

  const fetchNextQuestion = async () => {
    setLoading(true);
    setIsAnswered(false);
    setSelectedOption(null);
    setError(null);
    
    // Determine difficulty based on level
    const difficulty = stats.level < 3 ? 'easy' : stats.level < 6 ? 'medium' : 'hard';
    
    try {
      // Check if online
      if (!navigator.onLine) {
        const q = geminiService.getOfflineQuestion(profile);
        setCurrentQuestion(q);
        setIsOffline(true);
      } else {
        const q = await geminiService.generateStudyQuestion(profile, difficulty);
        setCurrentQuestion(q);
        setIsOffline(q.id.startsWith('offline'));
      }
    } catch (e) {
      console.error(e);
      const q = geminiService.getOfflineQuestion(profile);
      setCurrentQuestion(q);
      setIsOffline(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNextQuestion();
  }, []);

  const handleAnswer = () => {
    if (selectedOption === null || !currentQuestion) return;
    
    const correct = selectedOption === currentQuestion.correctAnswer;
    if (correct) setCorrectCount(c => c + 1);
    setTotalAnswered(t => t + 1);
    setIsAnswered(true);
  };

  if (loading && !currentQuestion) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center p-6">
        <Loader2 className="w-12 h-12 text-slate-400 animate-spin mb-4" />
        <h2 className="text-xl font-bold text-slate-200">Gerando próxima questão...</h2>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 text-slate-200 overflow-y-auto">
      <div className="max-w-2xl mx-auto p-6 min-h-screen flex flex-col">
        <header className="flex justify-between items-center mb-12">
          <div className="flex items-center gap-4">
            <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full transition-colors">
              <X className="w-6 h-6" />
            </button>
            <div>
              <h2 className="font-bold">Sessão de Estudo</h2>
              <p className="text-xs text-slate-500 uppercase font-mono">{profile}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <div className="px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full text-xs font-bold text-green-500">
              {correctCount} Acertos
            </div>
            <div className="px-3 py-1 bg-slate-800 rounded-full text-xs font-bold text-slate-400">
              {totalAnswered} Total
            </div>
          </div>
        </header>

        <main className="flex-1 flex flex-col justify-center">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div 
                key="loader"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center py-20"
              >
                <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-4" />
                <p className="text-slate-400">Carregando...</p>
              </motion.div>
            ) : error ? (
              <motion.div 
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center py-20 text-center"
              >
                <XCircle className="w-12 h-12 text-red-500 mb-4" />
                <h3 className="text-xl font-bold mb-2">Erro</h3>
                <p className="text-slate-400 mb-6">{error}</p>
                <button 
                  onClick={fetchNextQuestion}
                  className="px-6 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl transition-all"
                >
                  Tentar Novamente
                </button>
              </motion.div>
            ) : currentQuestion && (
              <motion.div
                key={currentQuestion.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-slate-900/50 border border-slate-800 p-8 rounded-3xl shadow-2xl"
              >
                <div className="mb-4 flex justify-between items-center">
                  <span className="px-2 py-1 bg-slate-800 text-slate-300 text-[10px] font-bold uppercase tracking-tighter rounded border border-slate-700">
                    {currentQuestion.category}
                  </span>
                  {isOffline && (
                    <div className="flex items-center gap-1 text-[10px] font-bold text-slate-500 uppercase">
                      <WifiOff className="w-3 h-3" />
                      Modo Offline
                    </div>
                  )}
                </div>
                
                <h3 className="text-xl font-bold mb-8 leading-tight">{currentQuestion.text}</h3>

                <div className="grid gap-3">
                  {currentQuestion.options.map((option, idx) => {
                    const isCorrect = idx === currentQuestion.correctAnswer;
                    const isSelected = idx === selectedOption;
                    
                    let borderColor = "border-slate-800";
                    let bgColor = "bg-slate-800/30";
                    
                    if (isAnswered) {
                      if (isCorrect) {
                        borderColor = "border-emerald-500";
                        bgColor = "bg-emerald-500/10";
                      } else if (isSelected) {
                        borderColor = "border-rose-500";
                        bgColor = "bg-rose-500/10";
                      }
                    } else if (isSelected) {
                      borderColor = "border-slate-400";
                      bgColor = "bg-slate-800";
                    }

                    return (
                      <button
                        key={idx}
                        disabled={isAnswered}
                        onClick={() => setSelectedOption(idx)}
                        className={`p-4 rounded-xl border-2 text-left transition-all flex items-center gap-3 ${borderColor} ${bgColor} ${!isAnswered && 'hover:border-blue-500/50'}`}
                      >
                        <span className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-sm font-bold border border-slate-700">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="flex-1">{option}</span>
                        {isAnswered && isCorrect && <CheckCircle2 className="text-green-500 w-5 h-5" />}
                        {isAnswered && isSelected && !isCorrect && <XCircle className="text-red-500 w-5 h-5" />}
                      </button>
                    );
                  })}
                </div>

                {!isAnswered ? (
                  <button
                    disabled={selectedOption === null || loading}
                    onClick={handleAnswer}
                    className="w-full mt-8 py-4 bg-slate-100 hover:bg-white text-slate-950 font-bold rounded-2xl transition-all disabled:opacity-50"
                  >
                    Verificar Resposta
                  </button>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-8 p-6 bg-slate-900 border border-slate-800 rounded-2xl"
                  >
                    <p className="text-sm text-slate-300 leading-relaxed">
                      <span className="font-bold block mb-1 text-slate-100">Explicação:</span>
                      {currentQuestion.explanation}
                    </p>
                    <div className="flex gap-3 mt-6">
                      <button
                        onClick={() => onComplete(correctCount)}
                        className="flex-1 py-3 border border-slate-800 hover:bg-slate-800 text-slate-400 font-bold rounded-xl transition-all"
                      >
                        Encerrar
                      </button>
                      <button
                        onClick={fetchNextQuestion}
                        className="flex-[2] py-3 bg-slate-100 hover:bg-white text-slate-950 font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        Próxima Questão
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
