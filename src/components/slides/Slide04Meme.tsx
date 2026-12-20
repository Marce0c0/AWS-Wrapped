import type { MemberWrappedPayload } from '../../types/wrapped';
import { PowerMemeFrame } from '../cards/PowerMemeFrame';

interface Slide04MemeProps {
  data: MemberWrappedPayload;
  onSaveMeme?: () => void;
  isExporting?: boolean;
}

export function Slide04Meme({ data, onSaveMeme, isExporting }: Slide04MemeProps) {
  const { archetype } = data;

  return (
    <div 
      className="h-full flex flex-col power-meme-frame-shake transition-transform duration-75"
      style={{
        paddingTop: 'calc(60px + var(--safe-top))',
        paddingBottom: 'calc(16px + var(--safe-bottom))',
      }}
    >
      {/* Banda Central */}
      <div className="flex-1 min-h-0 flex items-center justify-center px-6">
        <PowerMemeFrame
          memeAsset={archetype.memeAsset}
          memeStamp={archetype.memeStamp}
          memeCaption={archetype.memeCaption}
          onSaveMeme={onSaveMeme}
          isExporting={isExporting}
        />
      </div>

      {/* Banda Inferior */}
      <div className="shrink-0 px-6 text-center">
        <p className="text-xs text-slate-400 font-mono">
          04 // TU MEME DEL 2026
        </p>
      </div>
    </div>
  );
}
