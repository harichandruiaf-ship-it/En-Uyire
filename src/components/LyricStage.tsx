import React, { useEffect, useMemo, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookHeart,
  Heart,
  Music2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Sparkles,
} from 'lucide-react';
import {
  ACT_META,
  ActId,
  DedicationConfig,
  LYRIC_CUES,
  LyricLanguageMode,
} from '../data/dedication';
import { AudioEnergy } from '../hooks/useAudioEngine';

interface LyricStageProps {
  config: DedicationConfig;
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  hasEnded: boolean;
  heartsGiven: number;
  langMode: LyricLanguageMode;
  energyRef: React.MutableRefObject<AudioEnergy>;
  onLangModeChange: (mode: LyricLanguageMode) => void;
  onTogglePlay: () => void;
  onSeek: (seconds: number) => void;
  onOpenLetter: () => void;
  onHeartBurst: () => void;
  onHeartGiven: () => void;
}

function formatTime(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function getActForTime(t: number): ActId {
  if (t < 16.5) return 'prelude';
  if (t < 69.5) return 'verses';
  if (t < 95) return 'longing';
  if (t < 120.5) return 'solo';
  if (t < 154.5) return 'chorus';
  return 'vow';
}

const SONG_STAGES: { id: ActId; label: string; time: number }[] = [
  { id: 'prelude', label: 'Intro', time: 0 },
  { id: 'verses', label: 'Falling', time: 16.5 },
  { id: 'longing', label: 'Waiting', time: 69.5 },
  { id: 'solo', label: 'Melody', time: 95 },
  { id: 'chorus', label: 'Promise', time: 120.5 },
  { id: 'vow', label: 'Forever', time: 154.5 },
];

const AudioSpectrumBars: React.FC<{
  energyRef: React.MutableRefObject<AudioEnergy>;
  isPlaying: boolean;
}> = ({ energyRef, isPlaying }) => {
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    let rafId = 0;
    const barCount = 22;

    const update = () => {
      const { bands, overall } = energyRef.current;
      for (let i = 0; i < barCount; i++) {
        const el = barRefs.current[i];
        if (!el) continue;
        const distFromCenter = Math.abs(i - (barCount - 1) / 2) / ((barCount - 1) / 2);
        const bandIdx = Math.min(bands.length - 1, Math.floor(distFromCenter * 14));
        const energy = isPlaying ? bands[bandIdx] ?? overall : 0;
        const height = isPlaying
          ? Math.max(3, Math.min(22, 3 + energy * 20 * (1.15 - distFromCenter * 0.4)))
          : 3;
        el.style.height = `${height}px`;
        el.style.opacity = isPlaying ? `${0.38 + energy * 0.56}` : '0.22';
      }
      rafId = requestAnimationFrame(update);
    };

    rafId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafId);
  }, [energyRef, isPlaying]);

  return (
    <div className="flex h-6 items-center justify-center gap-[3px]" aria-hidden="true">
      {Array.from({ length: 22 }).map((_, i) => (
        <span
          key={i}
          ref={(el) => {
            barRefs.current[i] = el;
          }}
          className="w-[2.5px] rounded-full bg-gradient-to-t from-[#f4a9ba] via-[#e8b86d] to-[#fce3ec] transition-[opacity] duration-150"
          style={{ height: '3px', opacity: 0.22 }}
        />
      ))}
    </div>
  );
};

export const LyricStage: React.FC<LyricStageProps> = ({
  config,
  currentTime,
  duration,
  isPlaying,
  hasEnded,
  heartsGiven,
  langMode,
  energyRef,
  onLangModeChange,
  onTogglePlay,
  onSeek,
  onOpenLetter,
  onHeartBurst,
  onHeartGiven,
}) => {
  const activeIndex = useMemo(() => {
    const idx = LYRIC_CUES.findIndex(
      (cue) => currentTime >= cue.start && currentTime < cue.end
    );
    if (idx !== -1) return idx;
    if (currentTime >= LYRIC_CUES[LYRIC_CUES.length - 1].start) {
      return LYRIC_CUES.length - 1;
    }
    return 0;
  }, [currentTime]);

  const activeCue = LYRIC_CUES[activeIndex];
  const prevCue = activeIndex > 0 ? LYRIC_CUES[activeIndex - 1] : null;
  const nextCue =
    activeIndex < LYRIC_CUES.length - 1 ? LYRIC_CUES[activeIndex + 1] : null;

  const act = getActForTime(currentTime);
  const actMeta = ACT_META[act];
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  // Trigger a celebratory heart burst automatically when her name moment arrives
  const triggeredHighlightRef = useRef(false);
  useEffect(() => {
    if (activeCue.isHighlightName && !triggeredHighlightRef.current) {
      triggeredHighlightRef.current = true;
      onHeartBurst();
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate?.([15, 40, 25]);
      }
    } else if (!activeCue.isHighlightName) {
      triggeredHighlightRef.current = false;
    }
  }, [activeCue.isHighlightName, onHeartBurst]);

  const handleStageTap = (e: React.PointerEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, input, a')) return;
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.([12, 26, 18]);
    }
    onHeartGiven();
  };

  const skipBy = (delta: number) => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.(12);
    }
    onSeek(Math.max(0, Math.min(duration || 197, currentTime + delta)));
  };

  const getSecondaryCueText = (cue: typeof activeCue) => {
    if (cue.isInstrumental || !cue.tamil) return cue.tanglish;
    return langMode === 'tamil' ? cue.tamil : cue.tanglish;
  };

  return (
    <div
      onPointerDown={handleStageTap}
      className="relative z-20 flex min-h-dvh w-full flex-col justify-between overflow-x-hidden px-4 pb-[max(0.95rem,env(safe-area-inset-bottom))] pt-[max(0.9rem,env(safe-area-inset-top))] sm:px-8 sm:pb-8 sm:pt-7"
    >
      {/* Dynamic Ambient Lighting */}
      <div
        className="pointer-events-none fixed inset-0 -z-10 transition-all duration-1000"
        style={{
          background: `radial-gradient(circle at 50% 38%, ${actMeta.primaryGlow} 0%, transparent 58%), radial-gradient(circle at 75% 75%, ${actMeta.secondaryGlow} 0%, transparent 62%)`,
        }}
      />

      {/* Minimal Top Bar — no Act labels, no Letter button, no Settings */}
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
          <motion.div
            animate={
              isPlaying
                ? { scale: [1, 1.2, 0.96, 1.14, 1] }
                : { scale: 1 }
            }
            transition={{
              duration: 1.5,
              times: [0, 0.14, 0.26, 0.4, 1],
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#f4a9ba]/40 bg-[#f4a9ba]/15 text-[#f4a9ba] shadow-[0_0_18px_rgba(244,169,186,0.28)]"
          >
            <Heart className="h-4 w-4 fill-[#f4a9ba] text-[#fce3ec]" />
          </motion.div>
          <div className="min-w-0">
            <p className="truncate text-[11px] font-semibold tracking-[0.14em] text-[#f7d794] uppercase sm:text-xs">
              For {config.herName}
            </p>
            <p className="truncate text-[11px] text-[#f5efe6]/58">{config.songTitle}</p>
          </div>
        </div>

        {/* Language Toggle Pill */}
        <div className="flex shrink-0 items-center rounded-full border border-white/12 bg-[#171024]/80 p-1 backdrop-blur-md">
          {(
            [
              { id: 'both', mobile: 'Both', desktop: 'தமிழ் + Tanglish' },
              { id: 'tamil', mobile: 'தமிழ்', desktop: 'தமிழ்' },
              { id: 'tanglish', mobile: 'Tanglish', desktop: 'Tanglish' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onLangModeChange(opt.id)}
              className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                langMode === opt.id
                  ? 'bg-gradient-to-r from-[#f4a9ba] to-[#f7d794] text-[#170e1d] shadow-sm'
                  : 'text-[#f5efe6]/65 hover:text-[#f5efe6]'
              }`}
            >
              <span className="sm:hidden">{opt.mobile}</span>
              <span className="hidden sm:inline">{opt.desktop}</span>
            </button>
          ))}
        </div>
      </header>

      {/* Center Kinetic Lyric Stage — Pure, Immersive, Touch-Reactive */}
      <main className="relative mx-auto flex w-full max-w-4xl flex-1 cursor-pointer flex-col items-center justify-center py-3 text-center select-none sm:py-6">
        {/* Soft breathing halo during instrumentals, chorus, or vow */}
        {(activeCue.isInstrumental || act === 'chorus' || act === 'vow') && (
          <motion.div
            animate={{
              scale: isPlaying ? [1, 1.14, 1] : 1,
              opacity: isPlaying ? [0.26, 0.54, 0.26] : 0.2,
            }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute h-60 w-60 rounded-full border border-[#f4a9ba]/28 bg-gradient-to-br from-[#f4a9ba]/14 to-[#f7d794]/10 blur-[2px] sm:h-80 sm:w-80"
          />
        )}

        {/* Prelude Title Moment */}
        {act === 'prelude' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 px-2 sm:mb-6"
          >
            <p className="font-hand text-xl text-[#f7d794] sm:text-2xl">
              A song dedicated to {config.herName}
            </p>
            <h2 className="font-editorial mt-1 text-2xl font-medium text-[#fff7fa] sm:text-5xl">
              {config.songTitle}
            </h2>
          </motion.div>
        )}

        {/* Previous Lyric Line */}
        <div className="mb-3 min-h-[2rem] px-3 sm:mb-5 sm:min-h-[2.5rem] sm:px-4">
          <AnimatePresence mode="wait">
            {prevCue && (
              <motion.p
                key={`prev-${prevCue.id}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 0.34, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.45 }}
                className="font-editorial line-clamp-2 text-[13px] italic text-[#f5efe6] sm:text-base"
              >
                {getSecondaryCueText(prevCue)}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Active Lyric / Instrumental Moment */}
        <div className="relative flex min-h-[9.5rem] w-full flex-col items-center justify-center px-1 sm:min-h-[13rem] sm:px-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCue.id}
              initial={{ opacity: 0, y: 16, scale: 0.97, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -16, scale: 0.97, filter: 'blur(4px)' }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-3xl px-1"
            >
              {activeCue.isInstrumental ? (
                <div className="mx-auto flex max-w-md flex-col items-center">
                  <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#f4a9ba]/30 bg-[#f4a9ba]/12 px-3.5 py-1 text-[11px] font-medium tracking-widest text-[#f4a9ba] uppercase">
                    <Music2 className="h-3.5 w-3.5 animate-pulse" />
                    <span>Feel The Melody</span>
                  </div>
                  <p className="font-editorial text-2xl italic text-[#f7d794] drop-shadow-[0_0_20px_rgba(247,215,148,0.3)] sm:text-3xl">
                    {activeCue.tanglish}
                  </p>
                  <p className="mt-2.5 max-w-sm text-[12.5px] leading-relaxed tracking-wide text-[#f5efe6]/75 sm:text-sm">
                    {activeCue.english}
                  </p>
                </div>
              ) : (
                <>
                  {(langMode === 'tamil' || langMode === 'both') && activeCue.tamil && (
                    <p
                      className={`font-tamil leading-[1.6] tracking-wide ${
                        act === 'chorus'
                          ? 'text-[1.45rem] font-semibold text-[#fff8ee] drop-shadow-[0_0_24px_rgba(244,169,186,0.48)] sm:text-4xl'
                          : 'text-[1.28rem] font-semibold text-[#f5efe6] drop-shadow-[0_0_18px_rgba(232,184,109,0.28)] sm:text-3xl'
                      }`}
                    >
                      {activeCue.tamil}
                    </p>
                  )}

                  {(langMode === 'tanglish' || langMode === 'both') && (
                    <p
                      className={`font-editorial mt-2 leading-snug sm:mt-2.5 ${
                        langMode === 'tanglish'
                          ? 'text-2xl font-medium text-[#f5efe6] drop-shadow-[0_0_22px_rgba(244,169,186,0.35)] sm:text-4xl'
                          : 'text-[15.5px] italic text-[#f7d794]/90 sm:text-xl'
                      }`}
                    >
                      {activeCue.tanglish}
                    </p>
                  )}

                  <p className="mx-auto mt-2.5 max-w-md text-[12px] leading-relaxed tracking-wide text-[#f5efe6]/70 sm:mt-3 sm:max-w-xl sm:text-sm">
                    {activeCue.english}
                  </p>
                </>
              )}

              {/* Special Her-Name Reveal on "En manam ucharikkum peyar ondruthaan" */}
              {activeCue.isHighlightName && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.82 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3, duration: 0.7 }}
                  className="mt-4 flex flex-col items-center sm:mt-5"
                >
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#f4a9ba]/55 bg-gradient-to-r from-[#f4a9ba]/26 via-[#f7d794]/22 to-[#f4a9ba]/26 px-5 py-1.5 shadow-[0_0_44px_rgba(244,169,186,0.45)] sm:px-6 sm:py-2">
                    <Sparkles className="h-4 w-4 text-[#f7d794]" />
                    <span className="font-hand text-2xl text-[#f7d794] sm:text-3xl">
                      {config.herName}
                    </span>
                    <Sparkles className="h-4 w-4 text-[#f7d794]" />
                  </div>
                  <p className="mt-2 text-[11px] font-medium tracking-[0.2em] text-[#f9d8e0]/80 uppercase">
                    En Uyire
                  </p>
                </motion.div>
              )}

              {/* End-of-song Open Our Letter Reveal */}
              {(activeCue.id === 'outro' || hasEnded) && (
                <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.45, duration: 0.55 }}
                  className="mt-6"
                >
                  <button
                    type="button"
                    onClick={onOpenLetter}
                    className="inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-gradient-to-r from-[#f4a9ba] via-[#f7d794] to-[#e89bb0] px-6 py-3 text-xs font-semibold tracking-wide text-[#170e1d] shadow-[0_0_32px_rgba(244,169,186,0.5)] transition hover:brightness-105 active:scale-95"
                  >
                    <BookHeart className="h-4 w-4" />
                    <span>Open Our Letter</span>
                  </button>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Next Lyric Line */}
        <div className="mt-3 min-h-[1.8rem] px-3 sm:mt-4 sm:min-h-[2.2rem] sm:px-4">
          <AnimatePresence mode="wait">
            {nextCue && (
              <motion.p
                key={`next-${nextCue.id}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 0.28, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.45 }}
                className="font-editorial line-clamp-2 text-[13px] text-[#f5efe6] sm:text-base"
              >
                {getSecondaryCueText(nextCue)}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Blush Keepsake Memory Whisper Card OR Enticing Tap-Sky Invitation */}
        <div className="mt-3 flex min-h-[4.4rem] items-center justify-center px-2 sm:mt-5">
          <AnimatePresence mode="wait">
            {activeCue.memoryNote ? (
              <motion.div
                key={activeCue.id + '-mem'}
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.96 }}
                transition={{ duration: 0.45 }}
                className="relative w-full max-w-[20.5rem] rounded-2xl border border-[#f4a9ba]/32 bg-gradient-to-br from-[#23152e]/85 to-[#160f23]/88 px-4 py-2.5 text-left shadow-[0_14px_34px_rgba(0,0,0,0.45)] backdrop-blur-lg sm:max-w-sm sm:px-5 sm:py-3"
              >
                <div className="flex items-center gap-1.5">
                  <Heart className="h-3 w-3 fill-[#f4a9ba] text-[#f4a9ba]" />
                  <p className="text-[10px] font-semibold tracking-widest text-[#f4a9ba] uppercase">
                    {activeCue.memoryNote.tag}
                  </p>
                </div>
                <p className="font-hand mt-0.5 text-[18px] leading-snug text-[#fff5f8] sm:text-lg">
                  {activeCue.memoryNote.caption}
                </p>
              </motion.div>
            ) : heartsGiven === 0 ? (
              <motion.div
                key="tap-invite"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.5 }}
                className="pointer-events-none inline-flex items-center gap-2 rounded-full border border-[#f4a9ba]/35 bg-[#22132d]/70 px-4 py-2 shadow-[0_0_24px_rgba(244,169,186,0.2)] backdrop-blur-md"
              >
                <motion.span
                  animate={{ scale: [1, 1.25, 1] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <Heart className="h-3.5 w-3.5 fill-[#f4a9ba] text-[#fce3ec]" />
                </motion.span>
                <span className="text-[11.5px] font-medium tracking-wide text-[#f9d8e0]">
                  Tap the sky whenever a line touches your heart
                </span>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </main>

      {/* Simpler, Dreamier Floating Player Dock */}
      <footer className="mx-auto w-full max-w-md sm:max-w-lg">
        {/* Subtle Live Spectrum Visualizer */}
        <div className="mb-1.5 flex justify-center">
          <AudioSpectrumBars energyRef={energyRef} isPlaying={isPlaying} />
        </div>

        <div className="rounded-[1.6rem] border border-[#f4a9ba]/16 bg-[#140d21]/72 px-4 pb-3 pt-2.5 shadow-[0_18px_46px_rgba(0,0,0,0.58)] backdrop-blur-2xl sm:px-5">
          {/* Aligned 6-Stage Romantic Story Arc Strip */}
          <div className="relative mb-2 flex items-center justify-between px-1">
            <div
              className="pointer-events-none absolute left-4 right-4 top-[5px] h-px bg-white/10"
              aria-hidden="true"
            />
            {SONG_STAGES.map((stage) => {
              const isCurrent = act === stage.id;
              const isPast = currentTime >= stage.time && !isCurrent;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => onSeek(stage.time)}
                  className="group relative z-10 flex cursor-pointer flex-col items-center gap-1 px-1"
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${
                      isCurrent
                        ? 'scale-110 bg-[#f4a9ba] shadow-[0_0_10px_rgba(244,169,186,0.95)] ring-2 ring-[#f7d794]/55'
                        : isPast
                          ? 'bg-[#e8b86d]/75'
                          : 'bg-white/25 group-hover:bg-white/45'
                    }`}
                  />
                  <span
                    className={`text-[9.5px] tracking-wide transition ${
                      isCurrent
                        ? 'font-semibold text-[#fce3ec]'
                        : isPast
                          ? 'text-[#f7d794]/65'
                          : 'text-[#f5efe6]/38 group-hover:text-[#f5efe6]/70'
                    }`}
                  >
                    {stage.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Sleek Touch Scrubber */}
          <div className="relative flex items-center gap-2.5">
            <span className="w-8 text-right text-[10.5px] tabular-nums text-[#f5efe6]/55">
              {formatTime(currentTime)}
            </span>
            <div className="relative flex h-7 flex-1 items-center">
              <div className="pointer-events-none h-1 w-full overflow-hidden rounded-full bg-white/12">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#f4a9ba] via-[#f7d794] to-[#e496a5]"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div
                className="pointer-events-none absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fce3ec] shadow-[0_0_10px_rgba(244,169,186,0.95)]"
                style={{ left: `${progressPct}%` }}
              />
              <input
                type="range"
                min={0}
                max={duration || 197}
                step={0.1}
                value={currentTime}
                onChange={(e) => onSeek(parseFloat(e.target.value))}
                aria-label="Seek song timeline"
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            </div>
            <span className="w-8 text-[10.5px] tabular-nums text-[#f5efe6]/55">
              {formatTime(duration)}
            </span>
          </div>

          {/* Minimal Controls: -10s · Play/Pause · +10s */}
          <div className="mt-1 flex items-center justify-center gap-9 sm:gap-11">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => skipBy(-10)}
              aria-label="Rewind 10 seconds"
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-1 rounded-full px-2.5 text-[11.5px] font-medium text-[#f5efe6]/70 transition hover:text-[#f9d8e0]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>10s</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause song' : 'Play song'}
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-gradient-to-br from-[#f4a9ba] via-[#f7d794] to-[#e89bb0] text-[#170e1d] shadow-[0_0_24px_rgba(244,169,186,0.45)] transition hover:brightness-105"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4 fill-[#170e1d]" />
              ) : (
                <Play className="ml-0.5 h-4 w-4 fill-[#170e1d]" />
              )}
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => skipBy(10)}
              aria-label="Forward 10 seconds"
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-1 rounded-full px-2.5 text-[11.5px] font-medium text-[#f5efe6]/70 transition hover:text-[#f9d8e0]"
            >
              <span>10s</span>
              <RotateCw className="h-3.5 w-3.5" />
            </motion.button>
          </div>
        </div>
      </footer>
    </div>
  );
};
