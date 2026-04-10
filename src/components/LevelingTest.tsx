import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Question, ProfileKey } from '../types';
import { geminiService } from '../services/gemini';
import { Loader2, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';

interface LevelingTestProps {
  profile: ProfileKey;
  onComplete: (score: number) => void;
}

export default function LevelingTest({ profile, onComplete }: LevelingTestProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuestions = async () => {
      const q = await geminiService.generateLevelingQuestions(profile);
      setQuestions(q);
      setLoading(false);
    };
    fetchQuestions();
  }, [profile]);

  const handleAnswer = () => {
    if (selectedOption === null) return;
    
    const correct = selectedOption === questions[currentIndex].correctAnswer;
    if (correct) setScore(s => s + 1);
    setIsAnswered(true);
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(i => i + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      onComplete(score);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#0f0f1a] text-white p-6">
        <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
        <h2 className="text-xl font-bold">Preparando seu teste...</h2>
        <p className="text-slate-400 text-center mt-2">O Gemini está gerando questões personalizadas para seu perfil.</p>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];

  return (
    <div className="min-h-screen bg-[#0f0f1a] text-white p-6 flex flex-col items-center">
      <div className="w-full max-w-2xl mt-8">
        <div className="flex justify-between items-center mb-8">
          <span className="text-xs font-mono text-blue-400 uppercase tracking-widest">Questão {currentIndex + 1} de {questions.length}</span>
          <div className="h-1 w-32 bg-slate-800 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-blue-500"
              initial={{ width: 0 }}
              animate={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-slate-900/50 border border-slate-800 p-8 rounded-3xl shadow-2xl"
          >
            <h2 className="text-2xl font-bold mb-8 leading-tight">{currentQuestion.text}</h2>

            <div className="grid gap-3">
              {currentQuestion.options.map((option, idx) => {
                const isCorrect = idx === currentQuestion.correctAnswer;
                const isSelected = idx === selectedOption;
                
                let borderColor = "border-slate-800";
                let bgColor = "bg-slate-800/30";
                
                if (isAnswered) {
                  if (isCorrect) {
                    borderColor = "border-green-500";
                    bgColor = "bg-green-500/10";
                  } else if (isSelected) {
                    borderColor = "border-red-500";
                    bgColor = "bg-red-500/10";
                  }
                } else if (isSelected) {
                  borderColor = "border-blue-500";
                  bgColor = "bg-blue-500/10";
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

            {isAnswered && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 p-4 bg-blue-500/5 border border-blue-500/20 rounded-xl"
              >
                <p className="text-sm text-blue-200 leading-relaxed">
                  <span className="font-bold block mb-1">Explicação:</span>
                  {currentQuestion.explanation}
                </p>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-8 flex justify-end">
          {!isAnswered ? (
            <button
              disabled={selectedOption === null}
              onClick={handleAnswer}
              className="px-8 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold rounded-xl transition-all flex items-center gap-2"
            >
              Confirmar Resposta
            </button>
          ) : (
            <button
              onClick={nextQuestion}
              className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all flex items-center gap-2"
            >
              {currentIndex === questions.length - 1 ? 'Finalizar Teste' : 'Próxima Questão'}
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
