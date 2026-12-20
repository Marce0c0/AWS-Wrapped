import { useState } from 'react';
import { motion } from 'framer-motion';
import { User } from 'lucide-react';
import { wrappedService } from '../services/wrappedService';
import { EASE_EDITORIAL } from '../lib/motion';
import { UGBadge } from './shared/UGBadge';
import { BlockStrip } from './shared/BuildingBlocks';

interface LandingProps {
  onViewWrapped: (name?: string) => void;
}

export function Landing({ onViewWrapped }: LandingProps) {
  const [name, setName] = useState('');
  const config = wrappedService.getCommunityConfig();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onViewWrapped(name.trim() || undefined);
  };

  return (
    <div className="min-h-[100dvh] console-dot-grid relative flex flex-col">
      <div className="film-grain" />

      <div className="flex-1 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="w-full max-w-md"
        >
          {/* Header */}
          <motion.div
            initial={{ clipPath: 'inset(0 100% 0 0)' }}
            animate={{ clipPath: 'inset(0 0% 0 0)' }}
            transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
            className="mb-6 flex flex-col items-center gap-3"
          >
            <UGBadge size={108} />
          </motion.div>

          {/* Título con stagger */}
          <div className="mb-10 overflow-hidden">
            <motion.h1
              className="text-[length:var(--text-hero)] font-bold text-center leading-tight"
              style={{ letterSpacing: '-0.03em' }}
            >
              {['Tu', 'AWS Cloud', 'Wrapped', config.year.toString()].map((word, i) => (
                <motion.span
                  key={i}
                  initial={{ y: 24, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ 
                    delay: 0.4 + i * 0.065, 
                    duration: 0.5, 
                    ease: EASE_EDITORIAL 
                  }}
                  className={`inline-block mr-2 ${word === 'Wrapped' ? 'px-2 bg-[var(--blk-pink)] text-[var(--blk-ink)]' : ''}`}
                >
                  {word}
                </motion.span>
              ))}
            </motion.h1>
          </div>

          {/* Form */}
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.3 }}
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            <div className="liquid-glass p-6 rounded-2xl">
              <label className="block text-sm font-medium text-slate-300 mb-3">
                Pon tu nombre
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Tu nombre"
                  className="w-full bg-squid-ink border border-glass-border rounded-xl px-12 py-4 text-slate-50 placeholder:text-slate-500 focus:outline-none focus:border-aws-orange transition-colors"
                  maxLength={30}
                />
              </div>
              <p className="text-slate-500 text-xs mt-3 text-center">
                Sin cuenta, sin correo. Todo es inventado y cambia cada vez.
              </p>
            </div>

            <button
              type="submit"
              className="w-full bg-aws-orange hover:bg-orange-500 text-slate-900 font-semibold py-4 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              Ver mi Wrapped {config.year}
            </button>
          </motion.form>

        </motion.div>
      </div>

      <motion.div
        initial={{ clipPath: 'inset(0 100% 0 0)' }}
        animate={{ clipPath: 'inset(0 0% 0 0)' }}
        transition={{ delay: 0.8, duration: 0.7, ease: EASE_EDITORIAL }}
        className="shrink-0 overflow-hidden"
        style={{ paddingBottom: 'var(--safe-bottom)' }}
      >
        <BlockStrip count={40} size={56} />
      </motion.div>
    </div>
  );
}
