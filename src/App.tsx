import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Landing } from './components/Landing';
import { StoryViewport } from './components/StoryViewport';
import { Slide01Billing } from './components/slides/Slide01Billing';
import { Slide02Timeline } from './components/slides/Slide02Timeline';
import { Slide03Archetype } from './components/slides/Slide03Archetype';
import { Slide04Meme } from './components/slides/Slide04Meme';
import { Slide05Ranking } from './components/slides/Slide05Ranking';
import { Slide06Receipt } from './components/slides/Slide06Receipt';
import { ShareableStoryCard } from './components/cards/ShareableStoryCard';
import { ShareableMemeCard } from './components/cards/ShareableMemeCard';
import { ManualSaveModal } from './components/modals/ManualSaveModal';
import { wrappedService } from './services/wrappedService';
import { generateDemoWrapped } from './data/demoWrapped';
import { useShareCard } from './hooks/useShareCard';
import type { MemberWrappedPayload } from './types/wrapped';

const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

function App() {
  const config = wrappedService.getCommunityConfig();
  const exportFileName = (kind: 'wrapped' | 'meme', archetypeId: string) =>
    `${slugify(config.communityName)}-${kind}-${config.year}-${archetypeId}.png`;

  const [wrappedData, setWrappedData] = useState<MemberWrappedPayload | null>(null);
  const [manualSaveModal, setManualSaveModal] = useState<{ isOpen: boolean; previewUrl: string }>({
    isOpen: false,
    previewUrl: '',
  });
  
  const { isCapturing, captureAndShare } = useShareCard();

  const handleViewWrapped = (name?: string) => {
    setWrappedData(generateDemoWrapped(name));
  };

  const handleClose = () => {
    setWrappedData(null);
  };

  const handleShare = async () => {
    if (!wrappedData) return;
    
    const result = await captureAndShare(
      'shareable-story-card',
      exportFileName('wrapped', wrappedData.archetype.id),
      wrappedData.archetype.title,
      false
    );

    if (result?.method === 'manual-save-modal') {
      setManualSaveModal({ isOpen: true, previewUrl: result.previewUrl });
    }
  };

  const handleDownload = async () => {
    if (!wrappedData) return;
    
    const result = await captureAndShare(
      'shareable-story-card',
      exportFileName('wrapped', wrappedData.archetype.id),
      wrappedData.archetype.title,
      true
    );

    if (result?.method === 'manual-save-modal') {
      setManualSaveModal({ isOpen: true, previewUrl: result.previewUrl });
    }
  };

  const handleDownloadMeme = async (data: MemberWrappedPayload) => {
    const result = await captureAndShare(
      'shareable-meme-card',
      exportFileName('meme', data.archetype.id),
      data.archetype.title,
      true
    );

    if (result?.method === 'manual-save-modal') {
      setManualSaveModal({ isOpen: true, previewUrl: result.previewUrl });
    }
  };

  const memberSlides = wrappedData ? [
    <Slide01Billing key="billing" data={wrappedData} />,
    <Slide02Timeline key="timeline" data={wrappedData} />,
    <Slide03Archetype key="archetype" data={wrappedData} />,
    <Slide04Meme 
      key="meme" 
      data={wrappedData} 
      onSaveMeme={() => handleDownloadMeme(wrappedData)}
      isExporting={isCapturing}
    />,
    <Slide05Ranking key="ranking" data={wrappedData} />,
    <Slide06Receipt 
      key="receipt" 
      data={wrappedData}
      onShare={handleShare}
      onDownload={handleDownload}
      isExporting={isCapturing}
    />,
  ] : [];

  const memberDurations = [7500, 7500, 9000, 8500, 8000, null];

  if (wrappedData) {
    return (
      <MotionConfig reducedMotion="user">
        <StoryViewport
          slides={memberSlides}
          onClose={handleClose}
          accentColor={wrappedData.archetype.accentHex}
          slideDurations={memberDurations}
        />
        
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: '-9999px',
            pointerEvents: 'none',
          }}
          aria-hidden="true"
        >
          <ShareableStoryCard data={wrappedData} id="shareable-story-card" />
          <ShareableMemeCard data={wrappedData} id="shareable-meme-card" />
        </div>

        <ManualSaveModal
          isOpen={manualSaveModal.isOpen}
          previewUrl={manualSaveModal.previewUrl}
          onClose={() => {
            if (manualSaveModal.previewUrl) {
              URL.revokeObjectURL(manualSaveModal.previewUrl);
            }
            setManualSaveModal({ isOpen: false, previewUrl: '' });
          }}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <Landing onViewWrapped={handleViewWrapped} />
    </MotionConfig>
  );
}

export default App;
