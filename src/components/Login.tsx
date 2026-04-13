import { useState } from 'react';
import { motion } from 'motion/react';
import { User, Lock, AlertCircle } from 'lucide-react';
import { UserStats } from '../types';

interface LoginProps {
  savedStats: UserStats;
  onLogin: () => void;
}

export default function Login({ savedStats, onLogin }: LoginProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleLogin = () => {
    if (password === savedStats.password) {
      onLogin();
    } else {
      setError(true);
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-950"
    >
      <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center mb-6 border border-slate-700">
        <Lock className="text-slate-400 w-8 h-8" />
      </div>

      <h1 className="text-3xl font-black mb-2 text-slate-100 text-center">Bem-vindo de volta!</h1>
      <p className="text-slate-400 text-center mb-8">Olá, <span className="text-slate-100 font-bold">{savedStats.userName}</span>. Digite sua senha para entrar.</p>

      <div className="w-full max-w-sm mb-8">
        <div className="relative">
          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input 
            type="password"
            maxLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value.replace(/\D/g, ''))}
            placeholder="000000"
            className={`w-full bg-slate-900/50 border-2 rounded-2xl py-4 pl-12 pr-4 text-sm text-white outline-none tracking-[0.5em] transition-all ${error ? 'border-rose-500 animate-shake' : 'border-slate-800 focus:border-slate-500'}`}
          />
        </div>
        {error && (
          <motion.p 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs text-rose-500 mt-2 flex items-center gap-1 font-mono"
          >
            <AlertCircle className="w-3 h-3" /> Senha incorreta
          </motion.p>
        )}
      </div>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        disabled={password.length !== 6}
        onClick={handleLogin}
        className="w-full max-w-sm bg-slate-100 text-slate-950 font-bold py-4 rounded-2xl text-base shadow-[0_8px_30px_rgba(255,255,255,0.1)] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
      >
        Entrar →
      </motion.button>

      <button 
        onClick={() => {
          if(confirm("Deseja realmente resetar todos os dados? Esta ação não pode ser desfeita.")) {
            localStorage.clear();
            window.location.reload();
          }
        }}
        className="mt-8 text-xs text-slate-600 hover:text-slate-400 transition-colors"
      >
        Esqueceu a senha? Resetar App
      </button>
    </motion.div>
  );
}
