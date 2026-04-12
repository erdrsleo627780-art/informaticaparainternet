import { motion } from 'motion/react';
import { ReactNode } from 'react';
import { UserStats, ProfileKey } from '../types';
import { Trophy, Target, Zap, BookOpen, ChevronRight, Award, Sparkles } from 'lucide-react';

interface DashboardProps {
  stats: UserStats;
  onStartStudy: () => void;
  onCreateQuestion: () => void;
}

export default function Dashboard({ stats, onStartStudy, onCreateQuestion }: DashboardProps) {
  const progress = (stats.xp % 1000) / 10;

  return (
    <div className="min-h-screen bg-[#0f0f1a] text-white p-6">
      <div className="max-w-4xl mx-auto">
        <header className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-3xl font-black">Olá, {stats.userName}!</h1>
            <p className="text-slate-400">Seu progresso em {stats.profile === 'ti' ? 'Técnico de TI' : stats.profile === 'web' ? 'Técnico para Internet' : 'Curso Completo'}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-xs font-mono text-blue-400 uppercase">Nível {stats.level}</div>
              <div className="text-xl font-bold">{stats.xp} XP</div>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Award className="text-white" />
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <StatCard icon={<Trophy className="text-yellow-500" />} label="Acertos" value={`${stats.correctAnswers}`} subValue={`${Math.round((stats.correctAnswers / (stats.questionsAnswered || 1)) * 100)}% de precisão`} />
          <StatCard icon={<Target className="text-blue-500" />} label="Questões" value={`${stats.questionsAnswered}`} subValue="Total respondido" />
          <StatCard icon={<Zap className="text-purple-500" />} label="Ofensiva" value={`${stats.streak} dias`} subValue="Continue assim!" />
        </div>

        <section className="bg-slate-900/50 border border-slate-800 rounded-3xl p-8 mb-12">
          <div className="flex justify-between items-end mb-6">
            <div>
              <h2 className="text-xl font-bold mb-1">Próximo Nível</h2>
              <p className="text-sm text-slate-400">Faltam {1000 - (stats.xp % 1000)} XP para o nível {stats.level + 1}</p>
            </div>
            <span className="text-2xl font-black text-blue-500">{Math.round(progress)}%</span>
          </div>
          <div className="h-4 bg-slate-800 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-gradient-to-r from-blue-500 to-purple-600"
            />
          </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="flex flex-col gap-4">
            <h3 className="text-lg font-bold">Atividades Recomendadas</h3>
            <ActivityCard 
              title="Sessão de Estudo" 
              desc="Questões adaptativas baseadas no seu nível atual." 
              icon={<BookOpen className="text-blue-400" />}
              onClick={onStartStudy}
            />
            <ActivityCard 
              title="Criador de Questões" 
              desc="Gere questões sobre qualquer tema com IA." 
              icon={<Sparkles className="text-purple-400" />}
              onClick={onCreateQuestion}
              badge="Novo"
            />
          </div>
          
          <div className="bg-slate-900/30 border border-slate-800/50 rounded-3xl p-6">
            <h3 className="text-lg font-bold mb-4">Conquistas Recentes</h3>
            <div className="flex flex-col gap-4">
              <AchievementItem title="Primeiros Passos" date="Hoje" />
              <AchievementItem title="Nivelamento Concluído" date="Hoje" />
              <div className="text-center py-4">
                <button className="text-sm text-blue-400 hover:underline">Ver todas as conquistas</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, subValue }: { icon: ReactNode, label: string, value: string, subValue: string }) {
  return (
    <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-3xl">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-slate-800 rounded-xl">{icon}</div>
        <span className="text-sm font-medium text-slate-400">{label}</span>
      </div>
      <div className="text-3xl font-black mb-1">{value}</div>
      <div className="text-xs text-slate-500">{subValue}</div>
    </div>
  );
}

function ActivityCard({ title, desc, icon, onClick, disabled, badge }: { title: string, desc: string, icon: ReactNode, onClick?: () => void, disabled?: boolean, badge?: string }) {
  return (
    <button 
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center gap-4 p-6 rounded-3xl border-2 text-left transition-all relative ${disabled ? 'opacity-50 cursor-not-allowed border-slate-800 bg-slate-900/20' : 'border-slate-800 bg-slate-900/50 hover:border-blue-500/50 group'}`}
    >
      {badge && (
        <span className="absolute -top-2 -right-2 px-2 py-0.5 bg-purple-500 text-[10px] font-bold uppercase rounded-lg shadow-lg">
          {badge}
        </span>
      )}
      <div className="p-3 bg-slate-800 rounded-2xl group-hover:scale-110 transition-transform">{icon}</div>
      <div className="flex-1">
        <div className="font-bold">{title}</div>
        <div className="text-sm text-slate-400">{desc}</div>
      </div>
      {!disabled && <ChevronRight className="text-slate-600 group-hover:text-blue-500 transition-colors" />}
    </button>
  );
}

function AchievementItem({ title, date }: { title: string, date: string }) {
  return (
    <div className="flex items-center gap-4">
      <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
        <Award className="w-5 h-5 text-blue-500" />
      </div>
      <div>
        <div className="text-sm font-bold">{title}</div>
        <div className="text-xs text-slate-500">{date}</div>
      </div>
    </div>
  );
}
