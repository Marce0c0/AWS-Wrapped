import { motion, useMotionValue, useTransform, useMotionTemplate } from 'framer-motion';
import { useEffect, useRef } from 'react';
import type { MemberWrappedPayload } from '../../types/wrapped';
import { SPRING_HEAVY } from '../../lib/motion';
import { ServiceEmblem } from '../shared/ServiceEmblem';

interface ArchetypePowerCardProps {
  data: MemberWrappedPayload;
  onRevealComplete?: () => void;
}

export function ArchetypePowerCard({ data, onRevealComplete }: ArchetypePowerCardProps) {
  const { archetype } = data;
  const cardRef = useRef<HTMLDivElement>(null);
  
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  
  const rotateX = useTransform(mouseY, [0, 1], [8, -8]);
  const rotateY = useTransform(mouseX, [0, 1], [-8, 8]);
  const foilX = useTransform(mouseX, [0, 1], [0, 100]);
  const foilY = useTransform(mouseY, [0, 1], [0, 100]);
  const backgroundPosition = useMotionTemplate`${foilX}% ${foilY}%`;

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const handleMove = (e: MouseEvent | TouchEvent) => {
      const rect = card.getBoundingClientRect();
      const x = 'touches' in e ? e.touches[0]?.clientX : e.clientX;
      const y = 'touches' in e ? e.touches[0]?.clientY : e.clientY;
      
      if (x === undefined || y === undefined) return;
      
      mouseX.set((x - rect.left) / rect.width);
      mouseY.set((y - rect.top) / rect.height);
    };

    const handleLeave = () => {
      mouseX.set(0.5);
      mouseY.set(0.5);
    };

    card.addEventListener('mousemove', handleMove);
    card.addEventListener('touchmove', handleMove, { passive: true });
    card.addEventListener('mouseleave', handleLeave);
    card.addEventListener('touchend', handleLeave);

    return () => {
      card.removeEventListener('mousemove', handleMove);
      card.removeEventListener('touchmove', handleMove);
      card.removeEventListener('mouseleave', handleLeave);
      card.removeEventListener('touchend', handleLeave);
    };
  }, [mouseX, mouseY]);

  return (
    <motion.div
      ref={cardRef}
      className="relative w-full max-w-sm mx-auto"
      style={{
        perspective: 1000,
        transformStyle: 'preserve-3d',
        rotateX,
        rotateY,
      }}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={SPRING_HEAVY}
      onAnimationComplete={onRevealComplete}
    >
      {/* Carta base */}
      <div className="relative liquid-glass rounded-2xl p-4 sm:p-5 overflow-hidden">
        {/* Foil especular */}
        <motion.div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            background: `linear-gradient(115deg, transparent 35%, rgba(255,255,255,0.18) 50%, transparent 65%)`,
            backgroundPosition,
            backgroundSize: '200% 200%',
          }}
        />

        {/* Header */}
        <div className="relative z-10 mb-3">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1 mr-2">
              <h3 className="text-lg sm:text-xl font-bold mb-1" style={{ color: archetype.accentHex }}>
                {archetype.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-400">{archetype.subtitle}</p>
            </div>
            <RarityBadge rarity={archetype.rarity} />
          </div>
        </div>

        {/* Emblema central - compacto */}
        <div className="relative z-10 flex items-center justify-center my-4">
          <div style={{ color: archetype.accentHex }}>
            <ServiceEmblem archetypeId={archetype.id} size={64} />
          </div>
        </div>

        {/* Copy del arquetipo */}
        <div className="relative z-10 mb-3 text-sm text-slate-300">
          {archetype.copy}
        </div>

        {/* Habilidad y Debilidad - compacto */}
        <div className="relative z-10 space-y-2 mb-3 text-xs sm:text-sm">
          <div>
            <div className="text-xs font-mono text-slate-400 mb-0.5">HABILIDAD ESPECIAL</div>
            <div className="text-slate-200">{archetype.specialAbility}</div>
          </div>
          <div>
            <div className="text-xs font-mono text-slate-400 mb-0.5">DEBILIDAD</div>
            <div className="text-slate-400">{archetype.weakness}</div>
          </div>
        </div>

        {/* Power Stats - compacto */}
        <div className="relative z-10 space-y-1.5">
          {(['uptime', 'hype', 'networking'] as const).map((stat, i) => {
            const value = archetype.powerStats[stat];
            return (
              <div key={stat}>
                <div className="flex justify-between text-xs font-mono text-slate-400 mb-0.5">
                  <span>{stat.toUpperCase()}</span>
                  <span>{value}</span>
                </div>
                <div className="h-1 sm:h-1.5 bg-squid-ink rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: archetype.accentHex, transformOrigin: 'left' }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: value / 100 }}
                    transition={{ delay: 1 + i * 0.12, duration: 0.6, ease: 'easeOut' }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

function RarityBadge({ rarity }: { rarity: string }) {
  const colors: Record<string, string> = {
    COMMON: '#94A3B8',
    UNCOMMON: '#22C55E',
    RARE: '#38BDF8',
    EPIC: '#FB7185',
    LEGENDARY: '#FF9900',
    MYTHIC: '#F59E0B',
    ANOMALY: '#94A3B8',
  };

  return (
    <div
      className="px-2 py-0.5 rounded text-xs font-mono font-bold uppercase"
      style={{
        backgroundColor: `${colors[rarity]}20`,
        color: colors[rarity],
        border: `1px solid ${colors[rarity]}40`,
      }}
    >
      {rarity}
    </div>
  );
}
