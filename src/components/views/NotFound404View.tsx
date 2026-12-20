import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { PowerMemeFrame } from '../cards/PowerMemeFrame';
import { BlockStrip } from '../shared/BuildingBlocks';
import { wrappedService } from '../../services/wrappedService';

interface NotFound404ViewProps {
  onRetry: () => void;
}

export function NotFound404View({ onRetry }: NotFound404ViewProps) {
  const config = wrappedService.getCommunityConfig();

  return (
    <div className="min-h-[100dvh] console-dot-grid relative flex flex-col">
      <div className="film-grain" />

      <div className="flex-1 flex items-center justify-center px-6 py-6 [@media(max-height:700px)]:py-3">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          {/* Badge pulsante */}
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="mb-4 [@media(max-height:700px)]:hidden text-center"
          >
            <div className="inline-block px-3 py-1 rounded-full bg-status-alert/10 border border-status-alert/30">
              <span className="text-xs font-mono text-status-alert">
                HTTP 404 · NO ESTÁS EN LA LISTA
              </span>
            </div>
          </motion.div>

          {/* Titular */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-[length:var(--text-slide-title)] font-bold text-center leading-tight mb-5 [@media(max-height:700px)]:mb-3 text-balance"
            style={{ letterSpacing: '-0.03em' }}
          >
            Uff… este año no sales en el Wrapped.
          </motion.h1>

          {/* Meme Frame */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="mb-5 [@media(max-height:700px)]:mb-3"
          >
            <PowerMemeFrame
              memeAsset="/assets/memes/404-not-found.webp"
              memeStamp="NO CHECK-IN"
              memeCaption={`Buscamos tu correo en todos los buckets de ${config.city}. Ni en Glacier apareciste.`}
            />
          </motion.div>

          {/* Copy */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-slate-200 text-center leading-snug mb-5 [@media(max-height:700px)]:mb-3 text-balance"
          >
            ¿Otro correo, o {config.year} se te pasó volando? Tranqui: en {config.nextYear} te
            guardamos silla, pizza y tu propio Wrapped.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="space-y-3"
          >
            <a
              href={config.meetupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-aws-orange hover:bg-orange-500 text-slate-900 font-semibold rounded-xl transition-colors"
            >
              Quiero mi Wrapped {config.nextYear}
              <ExternalLink className="w-4 h-4" />
            </a>

            <button
              onClick={onRetry}
              className="w-full py-1 text-slate-400 hover:text-slate-200 text-sm transition-colors"
            >
              ← Probar con otro correo
            </button>
          </motion.div>
        </motion.div>
      </div>

      <div className="shrink-0 overflow-hidden" style={{ paddingBottom: 'var(--safe-bottom)' }}>
        <BlockStrip count={40} size={28} offset={3} />
      </div>
    </div>
  );
}
