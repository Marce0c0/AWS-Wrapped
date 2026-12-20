import { useState } from 'react';
import { FileQuestion } from 'lucide-react';
import type { MemberWrappedPayload } from '../../types/wrapped';
import { wrappedService } from '../../services/wrappedService';
import { UGBadge } from '../shared/UGBadge';
import { BlockStrip } from '../shared/BuildingBlocks';

interface ShareableMemeCardProps {
  data: MemberWrappedPayload;
  id: string;
}

export function ShareableMemeCard({ data, id }: ShareableMemeCardProps) {
  const { archetype } = data;
  const config = wrappedService.getCommunityConfig();
  // Estado ligado al src: un meme distinto no hereda el error del anterior.
  const [failedSrc, setFailedSrc] = useState('');
  const imageError = failedSrc === archetype.memeAsset;

  return (
    <div
      id={id}
      className="relative overflow-hidden"
      style={{
        width: '1080px',
        height: '1350px',
        backgroundColor: '#0C0D24',
        fontFamily: 'Space Grotesk, sans-serif',
        color: '#F8FAFC',
      }}
    >
      <BlockStrip count={9} size={120} offset={1} className="absolute top-0 left-0" />

      {/* Contenido centrado entre las dos franjas */}
      <div
        className="absolute left-0 right-0 flex flex-col justify-center"
        style={{ top: '120px', bottom: '120px', paddingLeft: '64px', paddingRight: '64px' }}
      >
        <div
          className="relative"
          style={{
            backgroundColor: '#171A3A',
            border: '2px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '28px',
            padding: '36px',
          }}
        >
          <div className="font-mono" style={{ fontSize: '24px', color: '#A5B4CF', marginBottom: '20px' }}>
            EXHIBIT_ID: MEME-{data.year}
          </div>

          {/* Imagen del meme: proporción propia, sin franjas negras */}
          <div className="flex justify-center" style={{ marginBottom: '24px' }}>
            {imageError ? (
              <div className="flex flex-col items-center justify-center text-center" style={{ height: '560px', color: '#A5B4CF' }}>
                <FileQuestion style={{ width: 80, height: 80, strokeWidth: 1.5, marginBottom: 16 }} />
                <div style={{ fontSize: '28px' }}>Meme no encontrado</div>
                <div className="font-mono" style={{ fontSize: '22px', marginTop: 8 }}>
                  {archetype.memeAsset.split('/').pop()}
                </div>
              </div>
            ) : (
              <img
                src={archetype.memeAsset}
                alt="Meme"
                crossOrigin="anonymous"
                onError={() => setFailedSrc(archetype.memeAsset)}
                style={{ display: 'block', maxWidth: '100%', maxHeight: '680px', borderRadius: '16px' }}
              />
            )}
          </div>

          {/* Sello estampado */}
          <div
            className="absolute"
            style={{
              top: '-26px',
              right: '48px',
              padding: '12px 26px',
              backgroundColor: '#FF5638',
              color: '#0A0A14',
              transform: 'rotate(-8deg)',
              boxShadow: '0 10px 24px -8px rgba(0,0,0,0.5)',
            }}
          >
            <div className="font-mono font-bold" style={{ fontSize: '30px', letterSpacing: '0.04em' }}>
              {archetype.memeStamp}
            </div>
          </div>

          <div style={{ fontSize: '34px', lineHeight: 1.4, color: '#E2E8F0', marginBottom: '28px' }}>
            {archetype.memeCaption}
          </div>

          <div
            className="flex items-center justify-center"
            style={{ gap: '18px', paddingTop: '24px', borderTop: '1px solid rgba(255, 255, 255, 0.12)' }}
          >
            <UGBadge size={56} withText={false} />
            <div className="font-mono" style={{ fontSize: '24px', color: '#CBD5E1' }}>
              {config.communityName.toUpperCase()} · {data.year}
            </div>
          </div>
        </div>
      </div>

      <BlockStrip count={9} size={120} offset={5} className="absolute bottom-0 left-0" />
    </div>
  );
}
