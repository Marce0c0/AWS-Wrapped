import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import type { MemberWrappedPayload } from '../../types/wrapped';
import { wrappedService } from '../../services/wrappedService';
import { ServiceEmblem } from '../shared/ServiceEmblem';
import { UGBadge } from '../shared/UGBadge';
import { BlockStrip } from '../shared/BuildingBlocks';

interface ShareableStoryCardProps {
  data: MemberWrappedPayload;
  id: string;
}

const INK = '#0A0A14';

export function ShareableStoryCard({ data, id }: ShareableStoryCardProps) {
  const { stats, archetype } = data;
  const config = wrappedService.getCommunityConfig();
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    const generateQR = async () => {
      try {
        const url = config.meetupUrl || 'https://www.meetup.com/aws-user-group-cochabamba/';
        const dataUrl = await QRCode.toDataURL(url, {
          width: 240,
          margin: 1,
          color: {
            dark: '#0A0A14',
            light: '#FFFFFF',
          },
        });
        setQrDataUrl(dataUrl);
      } catch (error) {
        console.error('[ShareableStoryCard] QR generation failed:', error);
      }
    };

    generateQR();
  }, [config.meetupUrl]);

  const attended = stats.attendedCount > 0;
  const tiles = [
    { label: 'EVENTOS', value: String(stats.attendedCount), color: '#FF9900' },
    { label: 'ASISTENCIA', value: `${Math.round(stats.slaUptime)}%`, color: '#FF6EB4' },
    { label: 'TOP', value: attended ? `${stats.communityPercentile}%` : '—', color: '#C8F031' },
    { label: 'PAGASTE', value: '$0.00', color: '#6CCBFF' },
  ];

  return (
    <div
      id={id}
      className="relative overflow-hidden"
      style={{
        width: '1080px',
        height: '1920px',
        backgroundColor: '#0C0D24',
        fontFamily: 'Space Grotesk, sans-serif',
        color: '#F8FAFC',
      }}
    >
      {/* Safe zone superior: solo bloques de color (IG pone encima avatar y barras) */}
      <BlockStrip count={9} size={120} className="absolute top-0 left-0" />

      {/* Contenedor central seguro 220–1660px (1440px altura) */}
      <div
        className="absolute left-0 right-0 flex flex-col justify-between"
        style={{ top: '220px', height: '1440px', paddingLeft: '72px', paddingRight: '72px' }}
      >
        {/* Header */}
        <div className="flex items-center" style={{ gap: '36px' }}>
          <UGBadge size={140} withText={false} />
          <div>
            <div className="font-mono" style={{ fontSize: '26px', color: '#CBD5E1', letterSpacing: '0.04em', marginBottom: '14px' }}>
              {config.communityName.toUpperCase()}
            </div>
            <div className="font-bold" style={{ fontSize: '72px', lineHeight: 1.05, letterSpacing: '-0.03em' }}>
              Cloud{' '}
              <span style={{ backgroundColor: '#FF6EB4', color: INK, padding: '0 14px' }}>Wrapped</span>{' '}
              <span style={{ color: '#FF9900' }}>{data.year}</span>
            </div>
          </div>
        </div>

        {/* Carta de Poder */}
        <div
          className="relative"
          style={{
            backgroundColor: '#171A3A',
            border: `3px solid ${archetype.accentHex}`,
            borderRadius: '32px',
            padding: '44px',
          }}
        >
          <div
            className="absolute flex items-center justify-center"
            style={{
              top: '44px',
              right: '44px',
              width: '120px',
              height: '120px',
              backgroundColor: archetype.accentHex,
              color: INK,
            }}
          >
            <ServiceEmblem archetypeId={archetype.id} size={92} />
          </div>

          <div className="font-mono uppercase" style={{ fontSize: '26px', color: archetype.accentHex, letterSpacing: '0.08em' }}>
            {archetype.rarity}
          </div>
          <div className="font-bold" style={{ fontSize: '64px', lineHeight: 1.05, letterSpacing: '-0.03em', marginTop: '10px', paddingRight: '150px' }}>
            {archetype.title}
          </div>
          <div style={{ fontSize: '32px', color: '#A5B4CF', marginTop: '14px' }}>
            {archetype.subtitle}
          </div>
          <div style={{ fontSize: '34px', lineHeight: 1.4, color: '#E2E8F0', marginTop: '24px' }}>
            {archetype.copy}
          </div>
        </div>

        {/* Stats como bloques de color planos */}
        <div className="grid grid-cols-2" style={{ gap: '20px' }}>
          {tiles.map((t) => (
            <div key={t.label} style={{ backgroundColor: t.color, color: INK, padding: '24px 32px', height: '160px' }} className="flex flex-col justify-between">
              <div className="font-mono font-bold" style={{ fontSize: '24px', letterSpacing: '0.06em' }}>{t.label}</div>
              <div className="font-bold" style={{ fontSize: '76px', lineHeight: 1, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums' }}>
                {t.value}
              </div>
            </div>
          ))}
        </div>

        {/* Forecast */}
        <div
          style={{
            backgroundColor: '#171A3A',
            border: '2px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '24px',
            padding: '28px 36px',
          }}
        >
          <div className="font-mono" style={{ fontSize: '26px', color: '#C8F031' }}>
            {'> forecast --year '}{config.nextYear || 2027}
          </div>
          <div style={{ fontSize: '32px', lineHeight: 1.4, color: '#E2E8F0', marginTop: '10px' }}>
            {data.forecast2027}
          </div>
        </div>

        {/* QR + Footer */}
        <div className="flex items-center justify-between">
          {qrDataUrl && (
            <img src={qrDataUrl} alt="QR" style={{ width: '132px', height: '132px', borderRadius: '12px' }} />
          )}
          <div className="text-right">
            <div style={{ fontSize: '30px', fontWeight: 600 }}>¿Quieres el tuyo? Únete al grupo</div>
            <div className="font-mono" style={{ fontSize: '24px', color: '#A5B4CF', marginTop: '6px' }}>
              {config.shortName} · {config.regionTag}
            </div>
          </div>
        </div>
      </div>

      {/* ARN discreto en safe zone inferior */}
      <div
        className="absolute left-0 right-0 text-center font-mono"
        style={{ top: '1700px', fontSize: '22px', color: '#7C88A8' }}
      >
        {data.userArn}
      </div>

      <BlockStrip count={9} size={120} offset={4} className="absolute left-0 bottom-0" />
    </div>
  );
}
