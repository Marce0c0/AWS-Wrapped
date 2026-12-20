import { motion } from 'framer-motion';
import { useState } from 'react';
import { FileQuestion } from 'lucide-react';
import { SPRING_HEAVY, SPRING_STAMP } from '../../lib/motion';

interface PowerMemeFrameProps {
  memeAsset: string;
  memeStamp: string;
  memeCaption: string;
  onSaveMeme?: () => void;
  isExporting?: boolean;
}

export function PowerMemeFrame({ memeAsset, memeStamp, memeCaption, onSaveMeme, isExporting }: PowerMemeFrameProps) {
  // Estado ligado al src: un meme distinto no hereda el estado del anterior, y una imagen
  // en caché que dispara onLoad antes de cualquier efecto no se queda en "cargando".
  const [loadedSrc, setLoadedSrc] = useState('');
  const [failedSrc, setFailedSrc] = useState('');
  const imageLoaded = loadedSrc === memeAsset;
  const imageError = failedSrc === memeAsset;

  return (
    <motion.div
      initial={{ rotate: -2, y: 36, opacity: 0 }}
      animate={{ rotate: 0, y: 0, opacity: 1 }}
      transition={SPRING_HEAVY}
      className="w-full max-w-sm mx-auto"
    >
      {/* Marco del expediente */}
      <div className="relative bg-squid-ink border border-glass-border rounded-xl p-4 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.75)]">
        {/* Header del expediente */}
        <div className="flex justify-between items-start mb-3 [@media(max-height:700px)]:hidden">
          <div className="text-xs font-mono text-slate-400">
            EXHIBIT_ID: MEME-2026
          </div>
        </div>

        {/* Imagen o placeholder: la imagen manda su propia proporción, sin franjas negras */}
        <div
          className={`relative rounded-lg overflow-hidden mb-3 flex justify-center ${imageLoaded ? '' : 'bg-obsidian min-h-[26dvh]'}`}
        >
          {!imageError && !imageLoaded && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-aws-orange border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {imageError || !memeAsset ? (
            // Placeholder editorial elegante
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
              <FileQuestion className="w-16 h-16 text-slate-500 mb-3" />
              <div className="text-sm text-slate-400 mb-2">
                Archivo de meme no encontrado
              </div>
              <div className="text-xs text-slate-500 font-mono">
                {memeAsset.split('/').pop()}
              </div>
              <div className="mt-4 text-xs text-slate-500">
                Agrega el .webp correspondiente en<br/>
                <code className="text-aws-orange">/public/assets/memes/</code>
              </div>
            </div>
          ) : (
            <img
              src={memeAsset}
              alt="Tu meme del 2026"
              className={`block max-w-full max-h-[34dvh] [@media(max-height:700px)]:max-h-[22dvh] w-auto h-auto rounded-lg transition-opacity duration-300 ${imageLoaded ? 'opacity-100' : 'opacity-0 absolute'}`}
              onLoad={() => setLoadedSrc(memeAsset)}
              onError={() => setFailedSrc(memeAsset)}
            />
          )}
        </div>

        {/* Sello estampado */}
        <motion.div
          initial={{ scale: 2.4, opacity: 0, rotate: -18 }}
          animate={{ scale: 1, opacity: 1, rotate: -8 }}
          transition={{ ...SPRING_STAMP, delay: 0.45 }}
          className="absolute -top-3 right-4 px-3 py-1 bg-[var(--blk-red)] rotate-[-8deg] shadow-[0_6px_14px_-6px_rgba(0,0,0,0.6)]"
          onAnimationComplete={() => {
            // Micro-retroceso del marco
            const frame = document.querySelector('.power-meme-frame-shake');
            if (frame) {
              (frame as HTMLElement).style.transform = 'translateY(-2px)';
              setTimeout(() => {
                (frame as HTMLElement).style.transform = 'translateY(0)';
              }, 60);
            }
          }}
        >
          <div className="text-xs font-mono font-bold text-[var(--blk-ink)] whitespace-nowrap">
            {memeStamp}
          </div>
        </motion.div>

        {/* Caption */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="text-sm text-slate-300 mb-3"
        >
          {memeCaption}
        </motion.div>

        {/* Botón guardar */}
        {onSaveMeme && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            onClick={onSaveMeme}
            disabled={isExporting}
            data-no-story-nav="true"
            className="w-full px-4 py-2 bg-glass-elevated hover:bg-squid-ink disabled:bg-slate-800 disabled:cursor-not-allowed border border-glass-border rounded-lg text-sm font-medium transition-colors"
          >
            {isExporting ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                Generando PNG...
              </span>
            ) : (
              'Guardar este meme'
            )}
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}
