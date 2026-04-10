import { useState } from 'react';
import { motion } from 'motion/react';
import { Profile, ProfileKey } from '../types';
import { User } from 'lucide-react';

const profiles: Profile[] = [
  { key: 'ti', label: 'Técnico de TI', icon: '🖥️', desc: 'Redes, SO, Hardware, Segurança' },
  { key: 'web', label: 'Técnico para Internet', icon: '🌐', desc: 'Web, Banco de Dados, Dev, Cloud' },
  { key: 'full', label: 'Curso Completo', icon: '🚀', desc: 'Todo o conteúdo de TI' },
];

interface OnboardingProps {
  onComplete: (profile: ProfileKey, userName: string) => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [selected, setSelected] = useState<ProfileKey | null>(null);
  const [userName, setUserName] = useState('');

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-br from-[#0f0f1a] via-[#1a1a2e] to-[#16213e]"
    >
      <motion.div 
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 10 }}
        className="text-6xl mb-4 filter drop-shadow-[0_0_30px_rgba(108,99,255,0.5)]"
      >
        💻
      </motion.div>
      
      <h1 className="text-4xl font-black mb-2 bg-gradient-to-r from-white to-blue-400 bg-clip-text text-transparent text-center">
        EduTI
      </h1>
      
      <p className="text-slate-400 text-center mb-8 leading-relaxed max-w-xs">
        Domine Tecnologia da Informação com questões adaptativas.<br />
        Escolha seu perfil e comece!
      </p>

      <div className="flex flex-col gap-3 w-full max-w-sm mb-6">
        {profiles.map((p, idx) => (
          <motion.button
            key={p.key}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
            onClick={() => setSelected(p.key)}
            className={`flex items-center gap-4 p-4 rounded-2xl border-2 text-left transition-all ${
              selected === p.key
                ? 'border-blue-500 bg-blue-500/10 scale-[1.02]'
                : 'border-slate-800 bg-slate-900/50 hover:border-blue-500/50'
            }`}
          >
            <span className="text-3xl">{p.icon}</span>
            <div>
              <div className="font-bold text-white">{p.label}</div>
              <div className="text-xs text-slate-500 mt-0.5">{p.desc}</div>
            </div>
            {selected === p.key && (
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="ml-auto w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs"
              >
                ✓
              </motion.div>
            )}
          </motion.button>
        ))}
      </div>

      <div className="w-full max-w-sm mb-8">
        <label className="block text-xs font-mono text-slate-500 uppercase mb-2 ml-1">Seu Nome</label>
        <div className="relative">
          <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input 
            type="text"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="Como quer ser chamado?"
            className="w-full bg-slate-900/50 border-2 border-slate-800 rounded-2xl py-3 pl-12 pr-4 text-sm text-white focus:border-blue-500 outline-none transition-all"
          />
        </div>
      </div>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        disabled={!selected || !userName.trim()}
        onClick={() => selected && onComplete(selected, userName)}
        className="w-full max-w-sm bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold py-4 rounded-2xl text-base shadow-[0_8px_30px_rgba(37,99,235,0.4)] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
      >
        Começar Agora →
      </motion.button>
      
      <p className="text-xs text-slate-500 mt-4">Questões geradas em tempo real por IA</p>
    </motion.div>
  );
}
