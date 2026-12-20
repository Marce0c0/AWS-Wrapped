import { useState, useEffect, useRef, ReactNode } from 'react';
import { motion, AnimatePresence, PanInfo } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { wrappedService } from '../services/wrappedService';
import { BLOCK_COLORS } from './shared/BuildingBlocks';

interface StoryViewportProps {
  slides: ReactNode[];
  onClose: () => void;
  accentColor?: string;
  slideDurations?: (number | null)[];
}

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);

  useEffect(() => {
    const mediaQuery = window.matchMedia(query);
    const handler = (e: MediaQueryListEvent) => setMatches(e.matches);
    
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, [query]);

  return matches;
}

export function StoryViewport({ slides, onClose, accentColor = '#FF9900', slideDurations }: StoryViewportProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [direction, setDirection] = useState(0);
  
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const pointerStartRef = useRef({ x: 0, y: 0, time: 0 });
  const stageRef = useRef<HTMLDivElement>(null);
  const hasPanned = useRef(false);

  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const isWide = useMediaQuery('(min-width: 1280px)');
  
  const config = wrappedService.getCommunityConfig();
  
  // Duración por defecto 7.5s, o null para sin auto-avance
  const durations = slideDurations || slides.map(() => 7500);
  const currentDuration = durations[currentIndex];

  const goNext = () => {
    if (currentIndex < slides.length - 1) {
      setDirection(1);
      setCurrentIndex(prev => prev + 1);
    }
  };

  const goPrev = () => {
    if (currentIndex > 0) {
      setDirection(-1);
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    // Verificar si se tocó un elemento interactivo
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, [data-no-story-nav="true"]')) {
      return;
    }

    hasPanned.current = false;
    pointerStartRef.current = { 
      x: e.clientX, 
      y: e.clientY, 
      time: Date.now() 
    };

    // Iniciar timer de long-press
    longPressTimerRef.current = setTimeout(() => {
      setIsPaused(true);
    }, 180);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }

    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, [data-no-story-nav="true"]')) {
      return;
    }

    // Si hubo pan, no hacer tap
    if (hasPanned.current) {
      hasPanned.current = false;
      return;
    }

    const duration = Date.now() - pointerStartRef.current.time;
    
    // Si fue long-press, solo reanudar
    if (duration > 180 && isPaused) {
      setIsPaused(false);
      return;
    }

    // Zonas de tap: izquierda 30%, derecha 70%
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const tapX = e.clientX - rect.left;
    const stageWidth = rect.width;

    if (tapX < stageWidth * 0.3) {
      goPrev();
    } else {
      goNext();
    }
  };

  const handlePanEnd = (_: PointerEvent, info: PanInfo) => {
    const deltaX = info.offset.x;
    const deltaY = Math.abs(info.offset.y);

    // Solo marcar como panned si el movimiento fue significativo
    if (Math.abs(deltaX) > 24) {
      hasPanned.current = true;
    }

    // Swipe horizontal si |deltaX| > 48 y mayor que |deltaY|
    if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > deltaY) {
      if (deltaX > 0) {
        goPrev();
      } else {
        goNext();
      }
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Enter') {
        goNext();
      } else if (e.key === 'ArrowLeft') {
        goPrev();
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPaused(prev => !prev);
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [currentIndex, slides.length, onClose]);

  // Actualizar acento CSS
  useEffect(() => {
    document.documentElement.style.setProperty('--slide-accent', accentColor);
  }, [accentColor]);

  return (
    <div className="fixed inset-0 z-50 console-dot-grid">
      <div className="film-grain" />
      
      {/* Foco radial ambiental sutil */}
      <div 
        className="fixed inset-0 pointer-events-none transition-opacity duration-[600ms]"
        style={{
          background: `radial-gradient(circle at 50% 20%, var(--slide-accent), transparent 60%)`,
          opacity: 0.14,
        }}
      />
      
      {/* Cinema Stage Layout para desktop */}
      <div className={`h-full ${isDesktop ? 'flex items-center justify-center gap-12 px-12' : ''}`}>
        
        {/* Columna Izquierda - HUD Técnico (desktop >= 1280px) */}
        {isDesktop && isWide && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col gap-4 text-sm text-slate-400 font-mono"
          >
            <div className="text-xs text-slate-500">REGION</div>
            <div className="text-aws-orange">{config.regionTag}</div>
            
            <div className="mt-6 text-xs text-slate-500">SLIDE</div>
            <div className="text-slate-200">{String(currentIndex + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</div>

            <div className="mt-8 space-y-2 text-xs">
              <div><kbd className="px-2 py-1 bg-squid-ink rounded">←</kbd> Anterior</div>
              <div><kbd className="px-2 py-1 bg-squid-ink rounded">→</kbd> Siguiente</div>
              <div><kbd className="px-2 py-1 bg-squid-ink rounded">SPACE</kbd> Pausar</div>
            </div>
          </motion.div>
        )}

        {/* Escenario Central */}
        <motion.div
          ref={stageRef}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`
            relative overflow-hidden
            ${isDesktop 
              ? 'rounded-[28px] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.8)] ring-1 ring-white/10' 
              : 'w-full h-full'
            }
          `}
          style={{
            width: isDesktop ? 'clamp(390px, 46dvh, 450px)' : '100vw',
            height: isDesktop ? 'min(90dvh, 860px)' : '100dvh',
          }}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPanEnd={handlePanEnd}
        >
          {/* Barras de progreso */}
          <div 
            className="absolute top-0 left-0 right-0 z-30 flex gap-1 transition-opacity duration-300"
            style={{ 
              padding: `calc(12px + var(--safe-top)) 16px 0`,
              opacity: isPaused ? 0.25 : 1,
            }}
          >
            {slides.map((_, i) => (
              <div key={i} className="flex-1 h-1 bg-white/15 rounded-full overflow-hidden">
                {i < currentIndex && (
                  <div className="h-full" style={{ backgroundColor: BLOCK_COLORS[i % BLOCK_COLORS.length] }} />
                )}
                {i === currentIndex && (
                  currentDuration === null ? (
                    // Sin auto-avance, barra estática al 100%
                    <div className="h-full" style={{ backgroundColor: BLOCK_COLORS[i % BLOCK_COLORS.length] }} />
                  ) : (
                    // Con auto-avance
                    <div 
                      className="h-full origin-left"
                      style={{
                        backgroundColor: BLOCK_COLORS[i % BLOCK_COLORS.length],
                        animation: `story-progress ${currentDuration}ms linear forwards`,
                        animationPlayState: isPaused ? 'paused' : 'running',
                      }}
                      onAnimationEnd={() => {
                        if (i === currentIndex && !isPaused) goNext();
                      }}
                    />
                  )
                )}
              </div>
            ))}
          </div>

          {/* Close button */}
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="absolute top-0 right-0 z-30 p-3 text-slate-400 hover:text-slate-200 transition-colors"
            style={{ marginTop: 'calc(12px + var(--safe-top))', marginRight: '16px' }}
          >
            <X className="w-6 h-6" />
          </button>

          {/* Slides */}
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={currentIndex}
              custom={direction}
              initial={{ opacity: 0, x: direction > 0 ? 50 : -50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction > 0 ? -50 : 50 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              {slides[currentIndex]}
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Columna Derecha - Controles (desktop >= 1280px) */}
        {isDesktop && isWide && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col gap-3"
          >
            <button
              onClick={goPrev}
              aria-label="Anterior"
              disabled={currentIndex === 0}
              className="p-3 rounded-xl bg-glass-elevated hover:bg-squid-ink disabled:opacity-30 disabled:cursor-not-allowed border border-glass-border transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={goNext}
              aria-label="Siguiente"
              disabled={currentIndex === slides.length - 1}
              className="p-3 rounded-xl bg-glass-elevated hover:bg-squid-ink disabled:opacity-30 disabled:cursor-not-allowed border border-glass-border transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
