import React, { ReactNode } from 'react';
import { motion } from 'motion/react';
import { UserStats, ProfileKey } from '../types';
import { Trophy, Target, Zap, BookOpen, ChevronRight, Award, Sparkles, LogOut, Camera, User } from 'lucide-react';

interface DashboardProps {
  stats: UserStats;
  onStartStudy: () => void;
  onCreateQuestion: () => void;
  onLogout: () => void;
  onUpdateAvatar: (avatar: string) => void;
}

export default function Dashboard({ stats, onStartStudy, onCreateQuestion, onLogout, onUpdateAvatar }: DashboardProps) {
  const progress = (stats.xp % 1000) / 10;

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-6">
      <div className="max-w-4xl mx-auto">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div className="flex items-center gap-6">
            <div className="relative group">
              <div className="w-20 h-20 rounded-3xl bg-slate-800 border-2 border-slate-700 overflow-hidden flex items-center justify-center shadow-xl">
                {stats.avatar ? (
                  <img src={stats.avatar} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <User className="w-10 h-10 text-slate-500" />
                )}
              </div>
              <label className="absolute -bottom-2 -right-2 w-8 h-8 bg-slate-100 rounded-xl flex items-center justify-center cursor-pointer shadow-lg hover:bg-white transition-colors border border-slate-300">
                <Camera className="w-4 h-4 text-slate-950" />
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
              </label>
            </div>
            <div>
              <h1 className="text-3xl font-black text-slate-100">Olá, {stats.userName}!</h1>
              <p className="text-slate-400 text-sm">
                Perfil: <span className="text-slate-200 font-medium">{stats.profile === 'ti' ? 'Técnico de TI' : stats.profile === 'web' ? 'Técnico para Internet' : 'Curso Completo'}</span>
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-xs font-mono text-slate-400 uppercase">Nível {stats.level}</div>
                <div className="text-xl font-bold text-slate-100">{stats.xp} XP</div>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center border border-slate-700 shadow-lg">
                <Award className="text-slate-200" />
              </div>
            </div>
            
            <button 
              onClick={onLogout}
              className="p-3 bg-slate-900 border border-slate-800 rounded-2xl text-slate-400 hover:text-rose-400 hover:border-rose-500/30 transition-all"
              title="Sair da conta"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <StatCard icon={<Trophy className="text-slate-400" />} label="Acertos" value={`${stats.correctAnswers}`} subValue={`${Math.round((stats.correctAnswers / (stats.questionsAnswered || 1)) * 100)}% de precisão`} />
          <StatCard icon={<Target className="text-slate-400" />} label="Questões" value={`${stats.questionsAnswered}`} subValue="Total respondido" />
          <StatCard icon={<Zap className="text-slate-400" />} label="Ofensiva" value={`${stats.streak} dias`} subValue="Continue assim!" />
        </div>

        <section className="bg-slate-900/50 border border-slate-800 rounded-3xl p-8 mb-12">
          <div className="flex justify-between items-end mb-6">
            <div>
              <h2 className="text-xl font-bold mb-1 text-slate-100">Próximo Nível</h2>
              <p className="text-sm text-slate-400">Faltam {1000 - (stats.xp % 1000)} XP para o nível {stats.level + 1}</p>
            </div>
            <span className="text-2xl font-black text-slate-300">{Math.round(progress)}%</span>
          </div>
          <div className="h-4 bg-slate-800 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-slate-400"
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
              <AchievementItem title="Primeiros Passos" date="Concluído" isUnlocked={true} />
              <AchievementItem title="Nivelamento Concluído" date="Concluído" isUnlocked={true} />
              
              {/* Dynamic Level Achievements */}
              {[5, 10, 15, 20].map(lvl => (
                <AchievementItem 
                  key={lvl}
                  title={`Mestre Nível ${lvl}`} 
                  date={stats.level >= lvl ? "Desbloqueado" : `Alcançar nível ${lvl}`}
                  isUnlocked={stats.level >= lvl}
                />
              ))}
              
              <div className="text-center py-4">
                <button className="text-sm text-slate-500 hover:text-slate-300 transition-colors">Ver todas as conquistas</button>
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

function AchievementItem({ title, date, isUnlocked }: { title: string, date: string, isUnlocked: boolean, key?: any }) {
  return (
    <div className={`flex items-center gap-4 transition-all ${!isUnlocked ? 'opacity-40 grayscale' : ''}`}>
      <div className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all ${
        isUnlocked 
          ? 'bg-amber-500/20 border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.2)]' 
          : 'bg-slate-800 border-slate-700'
      }`}>
        <Award className={`w-5 h-5 ${isUnlocked ? 'text-amber-400' : 'text-slate-500'}`} />
      </div>
      <div>
        <div className={`text-sm font-bold ${isUnlocked ? 'text-amber-100' : 'text-slate-400'}`}>{title}</div>
        <div className="text-[10px] font-mono text-slate-500 uppercase">{date}</div>
      </div>
    </div>
  );
}
