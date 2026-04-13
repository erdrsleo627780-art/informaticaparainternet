import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Question, ProfileKey } from '../types';
import { OFFLINE_QUESTIONS } from '../constants/offlineQuestions';
import { CheckCircle2, XCircle, ArrowRight, Loader2 } from 'lucide-react';

interface LevelingTestProps {
  profile: ProfileKey;
  onComplete: (correctCount: number) => void;
}

export default function LevelingTest({ profile, onComplete }: LevelingTestProps) {
  // Select 5 random questions from the offline bank for this profile
  const [questions] = useState(() => {
    const all = OFFLINE_QUESTIONS[profile];
    return [...all].sort(() => Math.random() - 0.5).slice(0, 5);
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [showResults, setShowResults] = useState(false);

  const currentQuestion = questions[currentIndex];

  const handleAnswer = () => {
    if (selectedOption === null) return;
    
    if (selectedOption === currentQuestion.correctAnswer) {
      setCorrectCount(prev => prev + 1);
    }
    setIsAnswered(true);
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setShowResults(true);
    }
  };

  if (showResults) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-950 text-slate-200"
      >
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl max-w-md w-full text-center shadow-2xl">
          <div className="text-6xl mb-6">🎯</div>
          <h2 className="text-3xl font-black mb-2 text-slate-100">Teste Concluído!</h2>
          <p className="text-slate-400 mb-8">Analisamos seu nível de conhecimento inicial.</p>
          
          <div className="flex justify-center gap-8 mb-10">
            <div>
              <div className="text-xs font-mono text-slate-500 uppercase mb-1">Acertos</div>
              <div className="text-4xl font-black text-slate-100">{correctCount}/5</div>
            </div>
            <div>
              <div className="text-xs font-mono text-slate-500 uppercase mb-1">Nível Inicial</div>
              <div className="text-4xl font-black text-slate-100">{correctCount >= 4 ? 3 : correctCount >= 2 ? 2 : 1}</div>
            </div>
          </div>

          <button
            onClick={() => onComplete(correctCount)}
            className="w-full py-4 bg-slate-100 text-slate-950 font-bold rounded-2xl hover:bg-white transition-all shadow-lg"
          >
            Ir para o Dashboard
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-6 flex flex-col">
      <div className="max-w-2xl mx-auto w-full flex-1 flex flex-col">
        <header className="mb-12">
          <div className="flex justify-between items-end mb-4">
            <div>
              <h2 className="text-sm font-mono text-slate-500 uppercase tracking-widest">Teste de Nivelamento</h2>
              <h1 className="text-2xl font-black text-slate-100">Questão {currentIndex + 1} de 5</h1>
            </div>
            <span className="text-slate-500 font-mono text-sm">{Math.round(((currentIndex) / 5) * 100)}%</span>
          </div>
          <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${((currentIndex) / 5) * 100}%` }}
              className="h-full bg-slate-100"
            />
          </div>
        </header>

        <main className="flex-1 flex flex-col justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-slate-900/50 border border-slate-800 p-8 rounded-3xl shadow-xl"
            >
              <span className="inline-block px-2 py-1 bg-slate-800 text-slate-400 text-[10px] font-bold uppercase rounded mb-4 border border-slate-700">
                {currentQuestion.category}
              </span>
              
              <h3 className="text-xl font-bold mb-8 leading-tight text-slate-100">{currentQuestion.text}</h3>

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
                      className={`p-4 rounded-xl border-2 text-left transition-all flex items-center gap-3 ${borderColor} ${bgColor} ${!isAnswered && 'hover:border-slate-700'}`}
                    >
                      <span className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-sm font-bold border border-slate-800">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="flex-1">{option}</span>
                      {isAnswered && isCorrect && <CheckCircle2 className="text-emerald-500 w-5 h-5" />}
                      {isAnswered && isSelected && !isCorrect && <XCircle className="text-rose-500 w-5 h-5" />}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="mt-12 flex justify-end">
          {!isAnswered ? (
            <button
              disabled={selectedOption === null}
              onClick={handleAnswer}
              className="px-10 py-4 bg-slate-100 text-slate-950 font-bold rounded-2xl hover:bg-white disabled:opacity-50 transition-all shadow-lg"
            >
              Confirmar
            </button>
          ) : (
            <button
              onClick={nextQuestion}
              className="px-10 py-4 bg-slate-100 text-slate-950 font-bold rounded-2xl hover:bg-white transition-all flex items-center gap-2 shadow-lg"
            >
              {currentIndex < 4 ? 'Próxima Questão' : 'Ver Resultados'}
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
