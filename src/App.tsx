import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  DedicationConfig,
  DEFAULT_DEDICATION,
  LyricLanguageMode,
} from './data/dedication';
import { useAudioEngine } from './hooks/useAudioEngine';
import { StarlightCanvas } from './components/StarlightCanvas';
import { SealedEnvelope } from './components/SealedEnvelope';
import { getActForTime, LyricStage } from './components/LyricStage';
import { LoveLetterModal } from './components/LoveLetterModal';

function loadInitialConfig(): DedicationConfig {
  const merged = { ...DEFAULT_DEDICATION };
  try {
    const params = new URLSearchParams(window.location.search);
    const to = params.get('to');
    const from = params.get('from');
    if (to && to.trim()) merged.herName = to.trim();
    if (from && from.trim()) merged.yourName = from.trim();
  } catch {
    // Ignore URL errors
  }
  return merged;
}

export function App() {
  const [config] = useState<DedicationConfig>(loadInitialConfig);
  const [unsealed, setUnsealed] = useState(false);
  const [langMode, setLangMode] = useState<LyricLanguageMode>('both');
  const [letterOpen, setLetterOpen] = useState(false);
  const [heartBurstSignal, setHeartBurstSignal] = useState(0);
  const [heartsGiven, setHeartsGiven] = useState(0);

  const {
    isPlaying,
    isLoaded,
    hasEnded,
    currentTime,
    duration,
    energyRef,
    play,
    togglePlay,
    seek,
    restart,
  } = useAudioEngine('/song.mp3');

  const act = useMemo(() => getActForTime(currentTime), [currentTime]);

  useEffect(() => {
    if (hasEnded) {
      const timer = setTimeout(() => {
        setLetterOpen(true);
      }, 900);
      return () => clearTimeout(timer);
    }
  }, [hasEnded]);

  const handleUnseal = async () => {
    setUnsealed(true);
    setHeartBurstSignal((n) => n + 1);
    await play();
  };

  const handleHeartBurst = useCallback(() => {
    setHeartBurstSignal((n) => n + 1);
  }, []);

  const handleHeartGiven = useCallback(() => {
    setHeartsGiven((c) => c + 1);
  }, []);

  return (
    <div className="relative min-h-dvh w-full overflow-x-hidden bg-[#0b0713] text-[#f5efe6]">
      <StarlightCanvas
        act={unsealed ? act : 'prelude'}
        isPlaying={isPlaying}
        energyRef={energyRef}
        heartBurstSignal={heartBurstSignal}
      />

      <AnimatePresence mode="wait">
        {!unsealed ? (
          <SealedEnvelope
            key="envelope"
            config={config}
            isAudioReady={isLoaded}
            onUnseal={handleUnseal}
          />
        ) : (
          <LyricStage
            key="stage"
            config={config}
            currentTime={currentTime}
            duration={duration}
            isPlaying={isPlaying}
            hasEnded={hasEnded}
            heartsGiven={heartsGiven}
            langMode={langMode}
            energyRef={energyRef}
            onLangModeChange={setLangMode}
            onTogglePlay={togglePlay}
            onSeek={seek}
            onOpenLetter={() => setLetterOpen(true)}
            onHeartBurst={handleHeartBurst}
            onHeartGiven={handleHeartGiven}
          />
        )}
      </AnimatePresence>

      <LoveLetterModal
        open={letterOpen}
        config={config}
        heartsGiven={heartsGiven}
        onClose={() => setLetterOpen(false)}
        onReplay={restart}
        onHeartBurst={handleHeartBurst}
        onAddHeart={handleHeartGiven}
      />
    </div>
  );
}

export default App;

