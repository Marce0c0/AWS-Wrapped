import { motion, AnimatePresence } from 'framer-motion';
import { X, Info } from 'lucide-react';

interface ManualSaveModalProps {
  isOpen: boolean;
  previewUrl: string;
  onClose: () => void;
}

export function ManualSaveModal({ isOpen, previewUrl, onClose }: ManualSaveModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-6">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/90"
          />

          {/* Modal */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative z-10 max-w-sm w-full liquid-glass rounded-2xl p-6"
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-2">
                <Info className="w-5 h-5 text-aws-orange" />
                <h3 className="text-lg font-bold">Guardar imagen</h3>
              </div>
              <button
                onClick={onClose}
                className="p-1 hover:bg-glass-elevated rounded-lg transition-colors"
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Instrucciones */}
            <p className="text-sm text-slate-300 mb-4">
              Mantén presionada la imagen y toca <strong>"Guardar en Fotos"</strong> para
              subirla a tus Stories o compartirla en WhatsApp.
            </p>

            {/* Preview */}
            <div className="rounded-xl overflow-hidden border border-glass-border mb-4">
              <img
                src={previewUrl}
                alt="Preview"
                className="w-full h-auto"
                style={{ maxHeight: '50dvh', objectFit: 'contain' }}
              />
            </div>

            {/* Botón cerrar */}
            <button
              onClick={onClose}
              className="w-full px-4 py-3 bg-aws-orange hover:bg-orange-600 text-slate-900 font-semibold rounded-xl transition-colors"
            >
              Entendido
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
