import { motion, useAnimate } from 'framer-motion';
import { useEffect, useState } from 'react';
import type { MemberWrappedPayload } from '../../types/wrapped';
import { wrappedService } from '../../services/wrappedService';

interface Slide05RankingProps {
  data: MemberWrappedPayload;
}

export function Slide05Ranking({ data }: Slide05RankingProps) {
  const { stats, forecast2027 } = data;
  const config = wrappedService.getCommunityConfig();
  const [displayedText, setDisplayedText] = useState('');
  const [showCursor, setShowCursor] = useState(false);
  const [scope] = useAnimate();

  useEffect(() => {
    let rafId: number;
    let typewriterIntervalId: number;
    let cursorTimeoutId: number;

    const animateCounter = async () => {
      const start = 99;
      const end = stats.communityPercentile;
      const duration = 1200;
      const startTime = Date.now();

      const updateCounter = () => {
        const now = Date.now();
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);

        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(start - (start - end) * eased);

        if (scope.current) {
          scope.current.textContent = `${current}%`;
        }

        if (progress < 1) {
          rafId = requestAnimationFrame(updateCounter);
        } else {
          // Iniciar typewriter después del contador
          setTimeout(() => {
            setShowCursor(true);
            typewriterIntervalId = typewriterEffect();
          }, 400);
        }
      };

      updateCounter();
    };

    const typewriterEffect = (): number => {
      let currentIndex = 0;
      const text = forecast2027;
      const intervalMs = 18;

      const typeInterval = setInterval(() => {
        if (currentIndex < text.length) {
          setDisplayedText(text.slice(0, currentIndex + 1));
          currentIndex++;
        } else {
          clearInterval(typeInterval);
          cursorTimeoutId = setTimeout(() => setShowCursor(false), 2000) as unknown as number;
        }
      }, intervalMs);

      return typeInterval as unknown as number;
    };

    animateCounter();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (typewriterIntervalId) clearInterval(typewriterIntervalId);
      if (cursorTimeoutId) clearTimeout(cursorTimeoutId);
    };
  }, [stats.communityPercentile, forecast2027, scope]);



  return (
    <div 
      className="h-full flex flex-col"
      style={{
        paddingTop: 'calc(60px + var(--safe-top))',
        paddingBottom: 'calc(16px + var(--safe-bottom))',
      }}
    >
      {/* Banda Superior */}
      <motion.div
        className="shrink-0 px-6 mb-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="text-sm text-slate-400">
          Tu lugar en la comunidad
        </div>
      </motion.div>

      {/* Banda Central - Número gigante */}
      <div className="flex-1 min-h-0 flex flex-col justify-center px-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-center mb-8"
        >
          {/* Sin asistencias no hay ranking que mostrar: un "TOP 99%" sonaría a burla. */}
          {stats.attendedCount > 0 && (
            <>
              <div className="text-sm font-mono text-slate-500 mb-2">TOP</div>
              <div
                ref={scope}
                className="text-[length:var(--text-metric-xl)] font-bold text-aws-orange font-mono leading-none"
                style={{ 
                  fontVariantNumeric: 'tabular-nums',
                  letterSpacing: '-0.08em',
                }}
              >
                99%
              </div>
            </>
          )}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4 }}
            className="mt-4 text-base text-slate-300 leading-snug"
          >
            {stats.attendedCount > 0
              ? `Fuiste más constante que el ${100 - stats.communityPercentile}% de la comunidad.`
              : 'Todavía no entras a la tabla. Tu primer meetup te mete directo.'}
          </motion.p>
        </motion.div>

        {/* Madrugador / último minuto: solo aparece si el pipeline encontró fechas de RSVP */}
        {stats.rsvpTiming && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.45 }}
            className="w-full max-w-md mx-auto mb-4 px-4 py-3"
            style={{
              backgroundColor: stats.rsvpTiming.kind === 'early' ? 'var(--blk-lime)' : 'var(--blk-pink)',
              color: 'var(--blk-ink)',
            }}
          >
            <div className="text-xs font-mono font-bold tracking-wide">
              {stats.rsvpTiming.kind === 'early' ? 'MADRUGADOR DEL RSVP' : 'RSVP DE ÚLTIMO MINUTO'} · {stats.rsvpTiming.pct}%
            </div>
            <div className="text-sm leading-snug mt-0.5">
              {stats.rsvpTiming.kind === 'early'
                ? `El ${stats.rsvpTiming.pct}% de tus reservas las hiciste con una semana o más de anticipación. Tu calendario te tiene miedo.`
                : `El ${stats.rsvpTiming.pct}% de tus reservas cayó el mismo día o la víspera. Vives al filo del deploy.`}
            </div>
          </motion.div>
        )}

        {/* Terminal forecast */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5 }}
          className="liquid-glass rounded-xl p-4 w-full max-w-md mx-auto"
        >
          <div className="text-sm font-mono text-status-ok mb-2">
            {'> forecast --year '}{config.nextYear || 2027}
          </div>
          <div className="text-sm text-slate-300 font-mono whitespace-pre-wrap">
            {displayedText}
            {showCursor && (
              <motion.span
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 0.8, repeat: Infinity }}
                className="inline-block w-2 h-4 bg-aws-orange ml-1"
              />
            )}
          </div>
        </motion.div>
      </div>

      {/* Banda Inferior */}
      <div className="shrink-0 px-6 text-center">
        <p className="text-xs text-slate-400 font-mono">
          05 // RANKING & FORECAST
        </p>
      </div>
    </div>
  );
}
