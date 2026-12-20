import { motion, useAnimate } from 'framer-motion';
import { useEffect, useState } from 'react';
import type { MemberWrappedPayload } from '../../types/wrapped';
import { wrappedService } from '../../services/wrappedService';
import { EASE_SNAP } from '../../lib/motion';

interface Slide01BillingProps {
  data: MemberWrappedPayload;
}

export function Slide01Billing({ data }: Slide01BillingProps) {
  const { stats } = data;
  const config = wrappedService.getCommunityConfig();
  const [scope, animate] = useAnimate();
  const [showResolved, setShowResolved] = useState(false);

  useEffect(() => {
    let cancelled = false;
    
    const sequence = async () => {
      if (cancelled) return;
      
      // Fase 1: Tensión - contador subiendo con borde rojo pulsante
      await animate('#alert-border', 
        { opacity: [0.3, 1, 0.3] }, 
        { duration: 1.1, repeat: 0, ease: 'easeInOut' }
      );
      
      if (cancelled) return;

      // Pausa para alcanzar a leer el error antes de tachar la factura.
      await new Promise((resolve) => setTimeout(resolve, 1500));

      if (cancelled) return;
      
      // Fase 2: Tachar y colapsar
      await animate('#strike-line', { scaleX: [0, 1] }, { duration: 0.3 });
      await animate('#bad-counter', { opacity: 0.3, scale: 0.95 }, { duration: 0.2 });
      
      if (cancelled) return;
      
      // Fase 3: Revelar $0.00 con cambio de ambiente
      setShowResolved(true);
      await animate('#good-counter', 
        { scale: [0, 1.08, 1], opacity: [0, 1, 1] }, 
        { duration: 0.5, times: [0, 0.6, 1], type: 'spring', stiffness: 400, damping: 20 }
      );
    };
    
    sequence();
    
    return () => {
      cancelled = true;
    };
  }, [animate]);

  return (
    <div 
      ref={scope}
      className="h-full flex flex-col"
      style={{
        paddingTop: 'calc(60px + var(--safe-top))',
        paddingBottom: 'calc(16px + var(--safe-bottom))',
      }}
    >
      {/* Banda Superior - Badge de alerta con borde superior pulsante */}
      <div className="shrink-0 px-6 mb-6 relative">
        <div
          id="alert-border"
          className="absolute left-0 right-0 h-1"
          style={{ 
            top: 'calc(-60px - var(--safe-top))',
            opacity: 0.3,
            backgroundColor: showResolved ? 'var(--status-ok)' : 'var(--status-alert)',
          }}
        />
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="inline-block px-3 py-1 rounded-full"
          style={{
            backgroundColor: showResolved ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            borderColor: showResolved ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)',
            borderWidth: '1px',
          }}
        >
          <span className="text-xs font-mono" style={{
            color: showResolved ? 'var(--status-ok)' : 'var(--status-alert)',
          }}>
            {showResolved 
              ? `[RESUELTO] INVITA LA COMUNIDAD` 
              : `[ALERTA] TU FACTURA ${config.year}`
            }
          </span>
        </motion.div>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-4 text-lg font-bold leading-snug"
        >
          {stats.attendedCount > 0
            ? `${data.firstName}, si la comunidad cobrara por cada meetup, este año tu cuenta sería:`
            : `${data.firstName}, este año la comunidad no te cobró nada. Tampoco te vio, pero no te cobró:`}
        </motion.p>
      </div>

      {/* Banda Central - Contador dramático */}
      <div className="flex-1 min-h-0 flex flex-col justify-center px-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6, ease: EASE_SNAP }}
          className="text-center"
        >
          {/* Contador que se tacha */}
          <div className="relative mb-4" id="bad-counter">
            <motion.div 
              className="text-[length:var(--text-metric-xl)] font-bold text-status-alert font-mono"
              style={{ fontVariantNumeric: 'tabular-nums' }}
              initial={{ opacity: 1 }}
              animate={{ 
                opacity: 1,
              }}
            >
              <AnimatedCounter prefix={`${config.currencySymbol} `} decimals={0} from={0} to={stats.freeTierSavedBs} duration={1000} />
            </motion.div>
            <div
              id="strike-line"
              className="absolute inset-0 flex items-center justify-center origin-left"
              style={{ transform: 'scaleX(0)' }}
            >
              <div className="w-full h-1 bg-status-alert" />
            </div>
          </div>

          {/* Mensaje de error y valor final comparten celda: uno se desvanece y el otro aparece sin mover el layout */}
          <div className="grid mb-6">
            {stats.attendedCount > 0 && (
              <motion.div
                className="col-start-1 row-start-1"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: showResolved ? 0 : 1, y: 0 }}
                transition={{ delay: showResolved ? 0 : 1.2, duration: 0.3 }}
                aria-hidden={showResolved}
              >
                <div className="text-xs font-mono tracking-wide text-status-alert">
                  ERROR 402 · PAGO REQUERIDO
                </div>
                <div className="mt-2 text-lg font-semibold leading-snug text-slate-200 text-balance">
                  “No sé, pero creo que fue mucho.”
                </div>
              </motion.div>
            )}

            {/* Valor final */}
            <div id="good-counter" className="col-start-1 row-start-1" style={{ opacity: 0, transform: 'scale(0)' }}>
              <div 
                className="text-[length:var(--text-metric-xl)] font-bold text-status-ok font-mono"
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                $0.00 USD
              </div>
              <div className="text-sm text-slate-400 mt-2">
                {stats.attendedCount > 0
                  ? 'Lo que pagaste. La pizza, el café y las charlas corrieron por la comunidad.'
                  : 'Lo que pagaste. La pizza del próximo meetup te sigue esperando.'}
              </div>
            </div>
          </div>

          {/* Telemetría de apoyo */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.8 }}
            className="space-y-2 text-left max-w-xs mx-auto"
          >
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Meetups a los que fuiste</span>
              <span className="font-mono text-slate-200">{stats.attendedCount}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Días en el grupo</span>
              <span className="font-mono text-slate-200">{stats.daysInCloud}</span>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Banda Inferior - Footer */}
      <div className="shrink-0 px-6 text-center">
        <p className="text-xs text-slate-400 font-mono">
          01 // FACTURA
        </p>
      </div>
    </div>
  );
}

function AnimatedCounter({ from, to, duration, prefix = '$', decimals = 2 }: { from: number; to: number; duration: number; prefix?: string; decimals?: number }) {
  const [scope, animate] = useAnimate();
  
  useEffect(() => {
    const start = Date.now();
    const range = to - from;
    let rafId: number;
    
    const updateCounter = () => {
      const now = Date.now();
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing: rápido al inicio, frena al final
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = from + range * eased;
      
      if (scope.current) {
        scope.current.textContent = `${prefix}${formatNumber(current, decimals)}`;
      }
      
      if (progress < 1) {
        rafId = requestAnimationFrame(updateCounter);
      }
    };
    
    updateCounter();
    
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [from, to, duration, prefix, decimals, scope, animate]);
  
  return <span ref={scope} className="whitespace-nowrap">{prefix}{formatNumber(from, decimals)}</span>;
}

// Miles con punto (es-BO): "Bs. 6.500" se lee mejor que "Bs. 6500".
function formatNumber(value: number, decimals: number): string {
  return value.toLocaleString('es-BO', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}
