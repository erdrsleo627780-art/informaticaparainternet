import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { geminiService } from '../services/gemini';
import { Question } from '../types';
import { Loader2, Sparkles, ArrowLeft, CheckCircle2, XCircle, Wifi } from 'lucide-react';

interface CreateQuestionProps {
  onClose: () => void;
}

export default function CreateQuestion({ onClose }: CreateQuestionProps) {
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatedQuestion, setGeneratedQuestion] = useState<Question | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    
    setLoading(true);
    setError(null);
    setGeneratedQuestion(null);
    setIsAnswered(false);
    setSelectedOption(null);

    try {
      if (!navigator.onLine) {
        throw new Error("Você precisa estar conectado à internet para criar novas questões com IA.");
      }
      
      const q = await geminiService.generateStudyQuestion('full', 'medium', topic);
      setGeneratedQuestion(q);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao gerar questão.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 text-slate-200 overflow-y-auto">
      <div className="max-w-2xl mx-auto p-6 min-h-screen flex flex-col">
        <header className="flex items-center gap-4 mb-12">
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6 text-slate-400" />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-slate-100">Criador de Questões</h2>
            <p className="text-sm text-slate-400">Use a IA para gerar questões sobre qualquer tema</p>
          </div>
        </header>

        <main className="flex-1">
          <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-3xl mb-8">
            <label className="block text-xs font-mono text-slate-500 uppercase mb-3 ml-1">Tema ou Assunto Específico</label>
            <div className="flex gap-3">
              <input 
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Ex: Docker, Python, Criptografia..."
                className="flex-1 bg-slate-800/50 border-2 border-slate-800 rounded-2xl py-3 px-4 text-slate-200 focus:border-slate-500 outline-none transition-all"
              />
              <button 
                onClick={handleGenerate}
                disabled={loading || !topic.trim()}
                className="bg-slate-100 hover:bg-white text-slate-950 disabled:opacity-50 px-6 rounded-2xl font-bold flex items-center gap-2 transition-all"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                Gerar
              </button>
            </div>
            {!navigator.onLine && (
              <div className="mt-4 flex items-center gap-2 text-yellow-500 text-xs font-bold uppercase">
                <Wifi className="w-4 h-4" />
                Conecte-se ao Wi-Fi ou Dados Móveis para usar esta função
              </div>
            )}
          </div>

          <AnimatePresence mode="wait">
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 bg-red-500/10 border border-red-500/20 rounded-3xl text-center"
              >
                <XCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
                <p className="text-red-200">{error}</p>
              </motion.div>
            )}

            {generatedQuestion && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-slate-900/50 border border-slate-800 p-8 rounded-3xl shadow-2xl"
              >
                <div className="mb-4">
                  <span className="px-2 py-1 bg-purple-500/10 text-purple-400 text-[10px] font-bold uppercase tracking-tighter rounded border border-purple-500/20">
                    Questão Personalizada: {topic}
                  </span>
                </div>
                
                <h3 className="text-xl font-bold mb-8 leading-tight">{generatedQuestion.text}</h3>

                <div className="grid gap-3">
                  {generatedQuestion.options.map((option, idx) => {
                    const isCorrect = idx === generatedQuestion.correctAnswer;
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
                    disabled={selectedOption === null}
                    onClick={() => setIsAnswered(true)}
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
                      <span className="font-bold block mb-1 text-slate-100">Explicação da IA:</span>
                      {generatedQuestion.explanation}
                    </p>
                    <button 
                      onClick={handleGenerate}
                      className="mt-6 w-full py-3 bg-slate-800 hover:bg-slate-700 rounded-xl font-bold transition-all text-slate-200"
                    >
                      Gerar Outra sobre "{topic}"
                    </button>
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
