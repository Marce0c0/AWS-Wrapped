import { useState } from 'react';
import { toPng, toBlob } from 'html-to-image';
import { wrappedService } from '../services/wrappedService';

const REVOKE_DOWNLOAD_URL_AFTER_MS = 10_000;

export type ShareResult =
  | { method: 'native-share' }
  | { method: 'download'; previewUrl: string }
  | { method: 'manual-save-modal'; previewUrl: string }
  | { method: 'cancelled' };

function isRestrictiveInAppWebView(): boolean {
  const ua = navigator.userAgent || '';
  return /Instagram|FBAN|FBAV|WhatsApp|Line|Snapchat/i.test(ua);
}

export async function shareOrSaveBlob(
  blob: Blob,
  filename: string,
  archetypeTitle: string,
  forceDownload?: boolean
): Promise<ShareResult> {
  const file = new File([blob], filename, { type: 'image/png' });
  const config = wrappedService.getCommunityConfig();

  // Nivel 1: Compartir archivo nativo (Safari iOS 15+, Chrome Android) - solo si no fuerza descarga
  if (!forceDownload && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title: `Mi AWS Cloud Wrapped ${config.year}`,
        text: `Soy ${archetypeTitle} en ${config.communityName} ${config.year}.`,
      });
      return { method: 'native-share' };
    } catch (err) {
      if ((err as DOMException).name === 'AbortError') {
        return { method: 'cancelled' };
      }
    }
  }

  // Nivel 2: Descarga directa (Desktop y navegadores móviles estándar)
  const objectUrl = URL.createObjectURL(blob);
  if (!isRestrictiveInAppWebView()) {
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    // La descarga ya se disparó; liberamos el blob para no retener la imagen en memoria.
    setTimeout(() => URL.revokeObjectURL(objectUrl), REVOKE_DOWNLOAD_URL_AFTER_MS);
    return { method: 'download', previewUrl: objectUrl };
  }

  // Nivel 3: Fallback infalible para WebView de Instagram / WhatsApp / Facebook
  return { method: 'manual-save-modal', previewUrl: objectUrl };
}

interface UseShareCardReturn {
  isCapturing: boolean;
  captureAndShare: (
    nodeId: string,
    filename: string,
    archetypeTitle: string,
    forceDownload?: boolean
  ) => Promise<ShareResult | null>;
}

export function useShareCard(): UseShareCardReturn {
  const [isCapturing, setIsCapturing] = useState(false);

  const captureAndShare = async (
    nodeId: string,
    filename: string,
    archetypeTitle: string,
    forceDownload?: boolean
  ): Promise<ShareResult | null> => {
    setIsCapturing(true);

    try {
      const node = document.getElementById(nodeId);
      if (!node) {
        console.error(`[useShareCard] Node #${nodeId} not found`);
        return null;
      }

      // Esperar a que todas las fuentes estén cargadas
      await document.fonts.ready;

      // Warm-up render en iOS para garantizar carga de fuentes
      const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
      if (isIOS) {
        await toPng(node, { pixelRatio: 1 }); // Descartado, solo warm-up
        await new Promise((resolve) => setTimeout(resolve, 100));
      }

      // Captura real con toBlob (nunca bloqueado por CSP)
      const blob = await toBlob(node, {
        pixelRatio: 1,
        cacheBust: true,
        backgroundColor: '#0C0D24', // obsidian fallback
      });

      if (!blob) {
        console.error('[useShareCard] toBlob returned null');
        return null;
      }

      const result = await shareOrSaveBlob(blob, filename, archetypeTitle, forceDownload);
      return result;
    } catch (error) {
      console.error('[useShareCard] Capture failed:', error);
      return null;
    } finally {
      setIsCapturing(false);
    }
  };

  return { isCapturing, captureAndShare };
}
