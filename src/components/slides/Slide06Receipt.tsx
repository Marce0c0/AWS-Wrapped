import { motion } from 'framer-motion';
import { Share2, Download } from 'lucide-react';
import type { MemberWrappedPayload } from '../../types/wrapped';
import { wrappedService } from '../../services/wrappedService';
import { UGBadge } from '../shared/UGBadge';
import { BlockStrip } from '../shared/BuildingBlocks';

interface Slide06ReceiptProps {
  data: MemberWrappedPayload;
  onShare?: () => void;
  onDownload?: () => void;
  isExporting?: boolean;
}

export function Slide06Receipt({ data, onShare, onDownload, isExporting }: Slide06ReceiptProps) {
  const { stats, archetype, year } = data;
  const config = wrappedService.getCommunityConfig();

  return (
    <div 
      className="h-full flex flex-col"
      style={{
        paddingTop: 'calc(60px + var(--safe-top))',
        paddingBottom: 'calc(16px + var(--safe-bottom))',
      }}
    >
      {/* Banda Central - Recibo */}
      <div className="flex-1 min-h-0 flex items-center justify-center px-6 overflow-y-auto">
        <motion.div
          initial={{ clipPath: 'inset(0 0 100% 0)' }}
          animate={{ clipPath: 'inset(0 0 0% 0)' }}
          transition={{ duration: 0.75, ease: 'easeOut' }}
          className="w-full max-w-sm"
        >
          {/* Recibo térmico: franja de bloques arriba y borde dentado real abajo (máscara) */}
          <div
            className="bg-squid-ink rounded-t-xl overflow-hidden"
            style={{
              WebkitMask: 'conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 16px 100%',
              mask: 'conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 16px 100%',
            }}
          >
            <BlockStrip count={20} size={20} offset={2} />
            <div className="p-4 pb-7">

            {/* Header del recibo */}
            <div className="flex items-center gap-3 mb-4 pb-3 border-b border-glass-border">
              <UGBadge size={40} withText={false} />
              <div className="min-w-0">
                <div className="text-xs font-mono text-slate-400">
                  {config.communityName.toUpperCase()}
                </div>
                <div className="text-lg font-bold leading-tight">
                  CLOUD WRAPPED {year}
                </div>
                <div className="text-xs text-slate-400 break-all">
                  {data.userArn}
                </div>
              </div>
            </div>

            {/* Líneas del recibo */}
            <div className="space-y-1.5 font-mono text-sm mb-4">
              <ReceiptLine label="EVENTOS" value={stats.attendedCount.toString()} />
              <ReceiptLine label="ASISTENCIA" value={`${Math.round(stats.slaUptime)}%`} />
              <ReceiptLine label="RANKING" value={`TOP ${stats.communityPercentile}%`} />
              <ReceiptLine label="HORAS DE CHARLAS" value={stats.estimatedHoursLearned.toString()} />
              <ReceiptLine label="TE AHORRASTE" value={`${config.currencySymbol} ${stats.freeTierSavedBs.toLocaleString('es-BO')}`} />
              
              <div className="border-t border-glass-border pt-3 mt-4">
                <ReceiptLine 
                  label="ARQUETIPO" 
                  value={archetype.id.replace(/_/g, ' ').toUpperCase()} 
                  valueColor={archetype.accentHex}
                />
                <ReceiptLine 
                  label="RAREZA" 
                  value={archetype.rarity} 
                  valueColor={archetype.accentHex}
                />
              </div>

              <div className="border-t border-glass-border pt-3 mt-4">
                <ReceiptLine label="TOTAL PAGADO" value="$0.00 USD" valueColor="var(--status-ok)" bold />
              </div>
            </div>

            {/* Botones de acción */}
            <div className="space-y-1.5">
              <button
                onClick={onShare}
                data-no-story-nav="true"
                disabled={isExporting}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-aws-orange enabled:hover:bg-orange-500 disabled:opacity-50 disabled:cursor-not-allowed text-slate-900 font-semibold rounded-xl transition-colors"
              >
                {isExporting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                    Generando PNG...
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4" />
                    Compartir en Stories
                  </>
                )}
              </button>

              <button
                onClick={onDownload}
                data-no-story-nav="true"
                disabled={isExporting}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-glass-elevated hover:bg-squid-ink disabled:bg-slate-800 disabled:cursor-not-allowed border border-glass-border rounded-xl font-medium transition-colors"
              >
                {isExporting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                    Generando PNG...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    Descargar PNG (9:16)
                  </>
                )}
              </button>
            </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Banda Inferior */}
      <div className="shrink-0 px-6 text-center">
        <p className="text-xs text-slate-400 font-mono">
          06 // RECIBO FINAL
        </p>
      </div>
    </div>
  );
}

interface ReceiptLineProps {
  label: string;
  value: string;
  valueColor?: string;
  bold?: boolean;
}

function ReceiptLine({ label, value, valueColor = 'var(--text-primary)', bold }: ReceiptLineProps) {
  return (
    <div className="flex justify-between items-baseline">
      <span className="text-slate-400">{label}</span>
      <span 
        className={bold ? 'font-bold' : ''}
        style={{ 
          color: valueColor,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {value}
      </span>
    </div>
  );
}
