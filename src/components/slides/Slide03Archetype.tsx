import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { MemberWrappedPayload } from '../../types/wrapped';
import { ArchetypePowerCard } from '../cards/ArchetypePowerCard';

interface Slide03ArchetypeProps {
  data: MemberWrappedPayload;
}

export function Slide03Archetype({ data }: Slide03ArchetypeProps) {
  const [showCard, setShowCard] = useState(false);
  const { archetype } = data;

  return (
    <div 
      className="h-full flex flex-col"
      style={{
        paddingTop: 'calc(60px + var(--safe-top))',
        paddingBottom: 'calc(16px + var(--safe-bottom))',
      }}
    >
      {/* Banda Superior - Pre-reveal */}
      {!showCard && (
        <motion.div
          className="shrink-0 px-6 mb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="text-xs font-mono text-slate-500">
            ANALYZING TELEMETRY...
          </div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-sm font-mono text-aws-orange mt-1"
          >
            MATCHING AWS SERVICE...
          </motion.div>
        </motion.div>
      )}

      {/* Banda Central - Reveal Animation + Carta */}
      <div className="flex-1 min-h-0 flex items-center justify-center px-6">
        <AnimatePresence mode="wait">
          {!showCard ? (
            <RevealSignature
              key="reveal"
              archetypeId={archetype.id}
              accentColor={archetype.accentHex}
              onComplete={() => setShowCard(true)}
            />
          ) : (
            <motion.div
              key="card"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="w-full"
            >
              <ArchetypePowerCard data={data} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Banda Inferior */}
      <div className="shrink-0 px-6 text-center">
        <p className="text-xs text-slate-400 font-mono">
          03 // ARQUETIPO
        </p>
      </div>
    </div>
  );
}

interface RevealSignatureProps {
  archetypeId: string;
  accentColor: string;
  onComplete: () => void;
}

function RevealSignature({ archetypeId, accentColor, onComplete }: RevealSignatureProps) {
  const signatures: Record<string, JSX.Element> = {
    root_account: <RootAccountReveal accentColor={accentColor} onComplete={onComplete} />,
    ec2_reserved: <EC2ReservedReveal onComplete={onComplete} />,
    lambda_cold_start: <LambdaColdStartReveal onComplete={onComplete} />,
    s3_glacier: <S3GlacierReveal onComplete={onComplete} />,
    spot_instance: <SpotInstanceReveal onComplete={onComplete} />,
    cloudfront_edge: <CloudFrontEdgeReveal onComplete={onComplete} />,
    fresh_iam: <FreshIAMReveal onComplete={onComplete} />,
    auto_scaling: <AutoScalingReveal onComplete={onComplete} />,
    cloudwatch_lurker: <CloudWatchLurkerReveal onComplete={onComplete} />,
  };

  return signatures[archetypeId] || signatures.ec2_reserved;
}

// === 9 Firmas de Reveal ===

function RootAccountReveal({ accentColor, onComplete }: { accentColor: string; onComplete: () => void }) {
  useEffect(() => {
    const timer = setTimeout(() => onComplete(), 1200);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      className="text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <motion.div
        className="text-6xl font-bold font-mono"
        style={{ color: accentColor }}
        initial={{ scale: 0 }}
        animate={{ scale: [0, 1.2, 1] }}
        transition={{ duration: 0.6, times: [0, 0.6, 1] }}
      >
        ROOT ACCESS
      </motion.div>
      <motion.div
        className="mt-2 text-sm text-slate-400"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        // Sin MFA
      </motion.div>
    </motion.div>
  );
}

function EC2ReservedReveal({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const timer = setTimeout(() => onComplete(), 1400);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      className="flex flex-col items-center gap-2"
    >
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="w-48 h-3 bg-aws-orange rounded"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: i * 0.15, duration: 0.4 }}
          style={{ transformOrigin: 'left' }}
        />
      ))}
      <motion.div
        className="text-xs font-mono text-slate-400 mt-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        99.9% UPTIME
      </motion.div>
    </motion.div>
  );
}

function LambdaColdStartReveal({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const timer = setTimeout(() => onComplete(), 1600);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div className="text-center">
      <motion.div
        className="text-5xl font-mono text-status-alert"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 1] }}
        transition={{ duration: 1.2 }}
      >
        <motion.span
          animate={{ x: [0, -3, 3, 0] }}
          transition={{ delay: 0.8, duration: 0.2, repeat: 2 }}
        >
          504 TIMEOUT
        </motion.span>
      </motion.div>
      <motion.div
        className="mt-2 text-sm text-slate-500"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
      >
        Cold start detected...
      </motion.div>
    </motion.div>
  );
}

function S3GlacierReveal({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const timer = setTimeout(() => onComplete(), 1200);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      className="text-center"
      initial={{ filter: 'blur(14px) brightness(1.3)' }}
      animate={{ filter: 'blur(0px) brightness(1)' }}
      transition={{ duration: 0.8, delay: 0.4 }}
    >
      <div className="text-5xl font-mono text-status-glacier">
        RESTORED
      </div>
      <div className="mt-2 text-sm text-slate-400">
        // Deep Archive
      </div>
    </motion.div>
  );
}

function SpotInstanceReveal({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const timer = setTimeout(() => onComplete(), 1000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      className="text-center"
      initial={{ x: 60, opacity: 0, skewX: -6 }}
      animate={{ x: 0, opacity: 1, skewX: 0 }}
      transition={{ duration: 0.28, type: 'tween' }}
    >
      <div className="text-5xl font-mono text-lime-400">
        -90% COST
      </div>
      <div className="mt-2 text-sm text-slate-400">
        // Spot Instance
      </div>
    </motion.div>
  );
}

function CloudFrontEdgeReveal({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const timer = setTimeout(() => onComplete(), 1200);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div className="relative w-48 h-48 flex items-center justify-center">
      <svg width="200" height="200" viewBox="0 0 200 200">
        {[0, 1].map((i) => (
          <motion.circle
            key={i}
            cx="100"
            cy="100"
            r={40 + i * 30}
            fill="none"
            stroke="var(--aws-orange)"
            strokeWidth="2"
            initial={{ scale: 0.4, opacity: 0.5 }}
            animate={{ scale: 1.8, opacity: 0 }}
            transition={{ duration: 1, delay: i * 0.15 }}
          />
        ))}
        <circle cx="100" cy="100" r="12" fill="var(--aws-orange)" />
      </svg>
      <motion.div
        className="absolute bottom-4 text-xs font-mono text-slate-400"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        12ms · BO-COCHA-EDGE
      </motion.div>
    </motion.div>
  );
}

function FreshIAMReveal({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const timer = setTimeout(() => onComplete(), 1200);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div className="text-left font-mono text-sm text-status-ok">
      {['AttachUserPolicy', 'PolicyName: CochaBuilder2026', 'Status: ACTIVE'].map((line, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.2 }}
        >
          {line}
        </motion.div>
      ))}
    </motion.div>
  );
}

function AutoScalingReveal({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const timer = setTimeout(() => onComplete(), 1200);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div className="relative w-64 h-32">
      {[-8, 0, 8].map((rotate, i) => (
        <motion.div
          key={i}
          className="absolute inset-0 liquid-glass rounded-xl"
          style={{
            rotate: `${rotate}deg`,
            x: i * 12 - 12,
            zIndex: i === 1 ? 10 : 5,
            opacity: i === 1 ? 1 : 0.4,
          }}
          initial={{ scale: 0, rotate: 0 }}
          animate={{ scale: 1, rotate: `${rotate}deg` }}
          transition={{ delay: i * 0.1, type: 'spring', stiffness: 340, damping: 28, mass: 1.1 }}
        />
      ))}
    </motion.div>
  );
}

function CloudWatchLurkerReveal({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const timer = setTimeout(() => onComplete(), 1200);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div className="relative w-64 h-32 bg-squid-ink rounded-xl overflow-hidden">
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-aws-orange/20 to-transparent"
        initial={{ y: '-100%' }}
        animate={{ y: '200%' }}
        transition={{ duration: 1.2, ease: 'linear' }}
      />
      <div className="absolute inset-0 flex items-center justify-center text-slate-400 text-sm font-mono">
        OBSERVING...
      </div>
    </motion.div>
  );
}
