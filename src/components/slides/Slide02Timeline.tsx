import { motion } from 'framer-motion';
import type { MemberWrappedPayload } from '../../types/wrapped';
import { BLOCK_COLORS, BuildingBlock } from '../shared/BuildingBlocks';
import { EASE_EDITORIAL } from '../../lib/motion';

interface Slide02TimelineProps {
  data: MemberWrappedPayload;
}

const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

export function Slide02Timeline({ data }: Slide02TimelineProps) {
  const { stats } = data;
  const allYear = stats.peakMonth === 'Todo el año';
  const attended = stats.attendedCount > 0;

  return (
    <div 
      className="h-full flex flex-col"
      style={{
        paddingTop: 'calc(60px + var(--safe-top))',
        paddingBottom: 'calc(16px + var(--safe-bottom))',
      }}
    >
      {/* Banda Superior */}
      <div className="shrink-0 px-6 mb-6">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-[length:var(--text-slide-title)] font-bold"
          style={{ letterSpacing: '-0.03em' }}
        >
          {allYear ? `Todo tu año ${data.year}` : `Tu Timeline ${data.year}`}
        </motion.h2>
      </div>

      {/* Banda Central - Timeline */}
      <div className="flex-1 min-h-0 flex items-center px-6">
        <div className="w-full max-w-sm mx-auto grid grid-cols-[44px_1fr] gap-x-4">
          {/* Nodo 1: primer meetup */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.4, type: 'spring', stiffness: 300, damping: 22 }}
          >
            <BuildingBlock index={0} size={44} />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.55, ease: EASE_EDITORIAL }}
          >
            <div className="text-xs font-mono text-slate-400 tracking-wide">TU PRIMER MEETUP</div>
            <div className="text-lg font-semibold leading-snug text-balance">{stats.firstDeployEvent}</div>
          </motion.div>

          {/* Conector + meses */}
          <div className="flex justify-center py-2">
            <motion.div
              className="w-0.5 bg-white/20 origin-top"
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ delay: 0.7, duration: 0.7, ease: EASE_EDITORIAL }}
            />
          </div>
          <div className="py-6" aria-label={attended ? `Mes más activo: ${stats.peakMonth}` : 'Sin meetups este año'}>
            <div className="flex items-end gap-1 h-16">
              {MONTHS.map((m, i) => {
                const lit = attended && (allYear || stats.peakMonth === m);
                return (
                  <motion.div
                    key={m}
                    className="flex-1 rounded-sm origin-bottom"
                    style={{
                      height: lit ? '100%' : '30%',
                      backgroundColor: lit
                        ? (allYear ? BLOCK_COLORS[i % BLOCK_COLORS.length] : 'var(--aws-orange)')
                        : 'rgba(255, 255, 255, 0.12)',
                    }}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ delay: 1 + i * 0.03, duration: 0.4, ease: EASE_EDITORIAL }}
                  />
                );
              })}
            </div>
            <div className="flex gap-1 mt-1.5" aria-hidden="true">
              {MONTHS.map((m) => (
                <div
                  key={m}
                  className={`flex-1 text-center text-xs font-mono ${attended && (allYear || stats.peakMonth === m) ? 'text-slate-100' : 'text-slate-500'}`}
                >
                  {m[0]}
                </div>
              ))}
            </div>
          </div>

          {/* Nodo 2: momento top */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 1.5, type: 'spring', stiffness: 300, damping: 22 }}
          >
            <BuildingBlock index={attended ? 3 : 7} size={44} />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.65, ease: EASE_EDITORIAL }}
          >
            <div className="text-xs font-mono text-slate-400 tracking-wide">TU MOMENTO TOP</div>
            <div className="text-lg font-semibold leading-snug" style={{ color: 'var(--aws-orange)' }}>
              {stats.peakMonth}
            </div>
            <div className="text-sm text-slate-300 leading-snug text-balance">
              {stats.signatureEvent || `Sin check-in en ${data.year}`}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Resumen en palabras simples */}
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2.2 }}
        className="shrink-0 px-6 mb-4 text-center text-base text-slate-200 leading-snug text-balance"
      >
        {!attended
          ? 'Este año tu calendario de meetups quedó en blanco. El próximo lo llenamos.'
          : allYear
            ? `Fuiste a ${stats.attendedCount} de ${stats.totalCommunityEvents} meetups. Tu año fue casi pura nube.`
            : `Fuiste a ${stats.attendedCount === 1 ? '1 meetup' : `${stats.attendedCount} meetups`} este año. Cada uno contó.`}
      </motion.p>

      {/* Banda Inferior */}
      <div className="shrink-0 px-6 text-center">
        <p className="text-xs text-slate-400 font-mono">
          02 // TIMELINE
        </p>
      </div>
    </div>
  );
}
