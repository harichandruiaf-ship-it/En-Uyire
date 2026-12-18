import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { PosterView } from './components/PosterView';
import { decodePosterPayload, SharedPosterPayload } from './utils/posterGenerator';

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

function loadSharedPoster(): SharedPosterPayload | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('poster');
    if (!raw) return null;
    return decodePosterPayload(raw);
  } catch {
    return null;
  }
}

export function App() {
  const [config] = useState<DedicationConfig>(loadInitialConfig);
  const [sharedPoster, setSharedPoster] = useState<SharedPosterPayload | null>(
    loadSharedPoster
  );
  const [unsealed, setUnsealed] = useState(false);
  const [langMode, setLangMode] = useState<LyricLanguageMode>('both');
  const [letterOpen, setLetterOpen] = useState(false);
  const [heartBurstSignal, setHeartBurstSignal] = useState(0);
  const [heartsGiven, setHeartsGiven] = useState(0);
  const [hasTappedSky, setHasTappedSky] = useState(false);
  const heartsCountRef = useRef(0);
  const canCountSkyTapsRef = useRef(false);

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
    canCountSkyTapsRef.current = unsealed && !letterOpen && !sharedPoster;
  }, [unsealed, letterOpen, sharedPoster]);

  useEffect(() => {
    if (hasEnded) {
      const timer = setTimeout(() => {
        setHeartsGiven(heartsCountRef.current);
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

  const handleSkyTap = useCallback(() => {
    if (!canCountSkyTapsRef.current) return;
    heartsCountRef.current += 1;
    const next = heartsCountRef.current;

    if (next === 1) {
      setHasTappedSky(true);
    }
    if (next % 3 === 0) {
      setHeartBurstSignal((n) => n + 1);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate?.([22, 40, 28, 40, 36]);
      }
    } else if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.(12);
    }
  }, []);

  const handleAddHeartInLetter = useCallback(() => {
    heartsCountRef.current += 1;
    setHeartsGiven(heartsCountRef.current);
  }, []);

  const handleOpenLetter = useCallback(() => {
    setHeartsGiven(heartsCountRef.current);
    setLetterOpen(true);
  }, []);

  const handleOpenExperienceFromPoster = () => {
    setSharedPoster(null);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('poster');
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore history errors
    }
  };

  return (
    <div className="relative min-h-dvh w-full overflow-x-hidden bg-[#0b0713] text-[#f5efe6]">
      <StarlightCanvas
        act={unsealed ? act : 'prelude'}
        isPlaying={isPlaying}
        energyRef={energyRef}
        heartBurstSignal={heartBurstSignal}
        onSkyTap={handleSkyTap}
      />

      {sharedPoster ? (
        <PosterView
          config={config}
          payload={sharedPoster}
          onOpenExperience={handleOpenExperienceFromPoster}
        />
      ) : (
        <>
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
                hasTappedSky={hasTappedSky}
                langMode={langMode}
                energyRef={energyRef}
                onLangModeChange={setLangMode}
                onTogglePlay={togglePlay}
                onSeek={seek}
                onOpenLetter={handleOpenLetter}
                onHeartBurst={handleHeartBurst}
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
            onAddHeart={handleAddHeartInLetter}
          />
        </>
      )}
    </div>
  );
}

export default App;
