import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Download,
  Heart,
  Image as ImageIcon,
  MessageCircleHeart,
  RotateCcw,
  Send,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import { DedicationConfig } from '../data/dedication';
import { GeneratedPoster, generateEnvelopePoster } from '../utils/posterGenerator';

interface LoveLetterModalProps {
  open: boolean;
  config: DedicationConfig;
  heartsGiven: number;
  onClose: () => void;
  onReplay: () => void;
  onHeartBurst: () => void;
  onAddHeart: () => void;
}

const QUICK_REPLIES = [
  'My heart is so full right now ♥',
  'Love you too, தங்கம் 💕',
  'Smiling through happy tears 🥹',
  'Always your பைத்தியம் ♥',
];

export const LoveLetterModal: React.FC<LoveLetterModalProps> = ({
  open,
  config,
  heartsGiven,
  onClose,
  onReplay,
  onHeartBurst,
  onAddHeart,
}) => {
  const [selectedChip, setSelectedChip] = useState(QUICK_REPLIES[0]);
  const [herThoughts, setHerThoughts] = useState('');
  const [activeCharm, setActiveCharm] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [poster, setPoster] = useState<GeneratedPoster | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [shareHint, setShareHint] = useState<string | null>(null);

  const shareText = useMemo(() => {
    const heartLine =
      heartsGiven > 0
        ? `I tapped ${heartsGiven} ${heartsGiven === 1 ? 'heartbeat' : 'heartbeats'} into the sky while listening to "${config.songTitle}" ♥`
        : `I just finished listening to "${config.songTitle}" ♥`;

    const feelingLines: string[] = [];
    if (selectedChip.trim()) feelingLines.push(selectedChip.trim());
    if (herThoughts.trim()) feelingLines.push(`"${herThoughts.trim()}"`);

    const body = feelingLines.length > 0 ? `\n\n${feelingLines.join('\n')}` : '';
    return `${heartLine}${body}\n\n— Your ${config.herName} (En Uyire)`;
  }, [config.herName, config.songTitle, heartsGiven, herThoughts, selectedChip]);

  const handleSendHeartbeat = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.([18, 42, 26]);
    }
    onAddHeart();
    onHeartBurst();
    setPoster(null);
  };

  const handleCharmTap = (name: string) => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.([14, 28, 16]);
    }
    setActiveCharm(name);
    onHeartBurst();
  };

  const buildPoster = async (): Promise<GeneratedPoster> => {
    setIsGenerating(true);
    try {
      const generated = await generateEnvelopePoster({
        herName: config.herName,
        yourName: config.yourName,
        songTitle: config.songTitle,
        tamilTitle: config.tamilTitle,
        heartsGiven,
        feelingChip: selectedChip,
        thoughts: herThoughts,
      });
      setPoster(generated);
      return generated;
    } finally {
      setIsGenerating(false);
    }
  };

  const triggerDownload = (dataUrl: string) => {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = 'lakshu-keepsake-envelope.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSharePoster = async () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.([16, 36, 22]);
    }
    setShareHint(null);
    const created = await buildPoster();

    const canShareFile =
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [created.file] });

    if (canShareFile) {
      try {
        await navigator.share({
          files: [created.file],
          title: `${config.songTitle} — From ${config.herName}`,
          text: shareText,
        });
        setShareHint('Envelope poster shared ♥');
        return;
      } catch {
        // If user cancelled or share sheet rejected file, fall back gracefully below
      }
    }

    // Fallback: download poster PNG and prompt to attach on WhatsApp
    triggerDownload(created.dataUrl);
    await navigator.clipboard?.writeText(shareText).catch(() => {});
    setShareHint('Envelope poster saved! Tap "Open WhatsApp" below & attach the image ♥');
  };

  const handleOpenWhatsApp = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.(16);
    }
    const cleanPhone = config.whatsappNumber.replace(/\D/g, '');
    const target = cleanPhone ? `https://wa.me/${cleanPhone}` : 'https://wa.me/';
    const url = `${target}?text=${encodeURIComponent(shareText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const displayMiniHearts = Math.min(heartsGiven, 12);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 flex items-end justify-center bg-[#090510]/85 p-0 backdrop-blur-md sm:items-center sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 54, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.98 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="no-scrollbar relative max-h-[93dvh] w-full max-w-2xl overflow-y-auto rounded-t-[2.1rem] border border-[#f4a9ba]/32 bg-gradient-to-b from-[#20132b] via-[#150e21] to-[#0e0917] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-20px_80px_rgba(0,0,0,0.88)] sm:max-h-[89dvh] sm:rounded-3xl sm:p-10"
          >
            {/* Mobile sheet handle */}
            <div className="mx-auto mb-3 h-1 w-11 rounded-full bg-[#f4a9ba]/30 sm:hidden" />

            {/* Soft top shimmer & corner filigree */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#f4a9ba]/65 to-transparent" />
            <span className="pointer-events-none absolute left-5 top-5 hidden h-5 w-5 rounded-tl-xl border-l border-t border-[#f7d794]/35 sm:block" />
            <span className="pointer-events-none absolute right-5 top-5 hidden h-5 w-5 rounded-tr-xl border-r border-t border-[#f7d794]/35 sm:block" />

            {/* Soft background rose glow */}
            <div
              className="pointer-events-none absolute left-1/2 top-10 h-44 w-72 -translate-x-1/2 rounded-full blur-[70px]"
              style={{
                background:
                  'radial-gradient(circle, rgba(244,169,186,0.22) 0%, rgba(247,215,148,0.12) 60%, transparent 100%)',
              }}
            />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close letter"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/8 text-[#f5efe6]/70 transition hover:text-[#f5efe6] sm:right-5 sm:top-5"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Centered Wax Seal Crest Header */}
            <div className="relative mt-1 flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#f4a9ba]/50 bg-gradient-to-br from-[#e8849d]/45 to-[#e8b86d]/30 shadow-[0_0_24px_rgba(244,169,186,0.35)]">
                <Heart className="h-5 w-5 fill-[#f4a9ba] text-[#fce3ec]" />
              </div>
              <div className="mt-3 flex items-center gap-1.5 text-[10.5px] font-medium tracking-[0.2em] text-[#f7d794]/90 uppercase">
                <Sparkles className="h-3 w-3" />
                <span>Sealed For {config.herName} · En Uyire</span>
                <Sparkles className="h-3 w-3" />
              </div>
            </div>

            {/* Salutation & Headline */}
            <div className="relative mt-5">
              <p className="font-hand text-[1.75rem] leading-tight text-[#f4a9ba] sm:text-3xl">
                My dearest {config.herName},
              </p>
              <h2 className="font-editorial mt-1 text-[1.6rem] leading-snug font-medium text-[#fff7fa] sm:text-3xl">
                {config.letterTitle}
              </h2>
            </div>

            {/* Letter Stationery Body */}
            <div className="relative mt-5 space-y-4 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4.5 text-[15px] leading-[1.78] text-[#fdf5f8]/90 sm:p-6 sm:text-base">
              {config.letterParagraphs.map((para, idx) => (
                <p
                  key={idx}
                  className={
                    idx === 0
                      ? 'first-letter:font-editorial first-letter:mr-1.5 first-letter:float-left first-letter:text-4xl first-letter:leading-[0.88] first-letter:text-[#f7d794]'
                      : ''
                  }
                >
                  {para}
                </p>
              ))}

              <div className="mt-5 border-t border-[#f4a9ba]/15 pt-4">
                <p className="text-xs text-[#f5efe6]/68">{config.letterClosing}</p>
                <div className="mt-1 flex items-center gap-2">
                  <p className="font-hand text-[1.75rem] text-[#f7d794]">
                    {config.yourName}
                  </p>
                  <Heart className="h-3.5 w-3.5 fill-[#f4a9ba] text-[#f4a9ba]" />
                </div>
                <p className="font-tamil mt-1 text-xs font-medium text-[#f4a9ba]/95">
                  Love you, தங்கம் ♥
                </p>
              </div>
            </div>

            {/* Interactive Pet-Name Charms */}
            {config.herPetNames.length > 0 && (
              <div className="mt-6 rounded-2xl border border-[#f4a9ba]/20 bg-white/[0.02] p-4 text-center">
                <p className="text-[10px] font-semibold tracking-[0.18em] text-[#f4a9ba]/85 uppercase">
                  Names My Heart Calls You
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  {config.herPetNames.map((pet) => {
                    const isPicked = activeCharm === pet;
                    return (
                      <motion.button
                        key={pet}
                        type="button"
                        whileTap={{ scale: 0.92 }}
                        onClick={() => handleCharmTap(pet)}
                        className={`font-tamil cursor-pointer rounded-full border px-3 py-1 text-xs transition ${
                          isPicked
                            ? 'border-[#f7d794] bg-gradient-to-r from-[#f4a9ba]/30 to-[#f7d794]/25 text-[#fff7fa] shadow-[0_0_16px_rgba(244,169,186,0.4)]'
                            : 'border-[#f4a9ba]/25 bg-[#1b1025]/70 text-[#f9d8e0]/88 hover:border-[#f4a9ba]/50'
                        }`}
                      >
                        {pet}
                      </motion.button>
                    );
                  })}
                </div>
                {activeCharm && (
                  <p className="font-tamil mt-2.5 text-[11.5px] text-[#f7d794]">
                    Forever my {activeCharm} ♥
                  </p>
                )}
              </div>
            )}

            {/* Secret Heartbeats Reveal Card */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="mt-6 overflow-hidden rounded-2xl border border-[#f4a9ba]/32 bg-gradient-to-br from-[#f4a9ba]/14 via-[#26142f]/75 to-[#f7d794]/12 p-4.5 text-center shadow-[0_12px_36px_rgba(0,0,0,0.35)]"
            >
              <p className="text-[10px] font-semibold tracking-[0.18em] text-[#f7d794] uppercase">
                Heartbeats You Left In The Sky
              </p>

              <div className="mt-2.5 flex items-center justify-center gap-2">
                <span className="font-editorial text-4xl font-semibold text-[#fff7fa] sm:text-5xl">
                  {heartsGiven}
                </span>
                <Heart className="h-6 w-6 fill-[#f4a9ba] text-[#fce3ec] drop-shadow-[0_0_12px_rgba(244,169,186,0.75)]" />
              </div>

              {displayMiniHearts > 0 && (
                <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
                  {Array.from({ length: displayMiniHearts }).map((_, i) => (
                    <motion.span
                      key={i}
                      initial={{ scale: 0 }}
                      animate={{ scale: [0.9, 1.12, 1] }}
                      transition={{ delay: i * 0.04, duration: 0.45 }}
                    >
                      <Heart className="h-3 w-3 fill-[#f4a9ba]/85 text-[#f4a9ba]" />
                    </motion.span>
                  ))}
                  {heartsGiven > displayMiniHearts && (
                    <span className="text-[11px] font-medium text-[#f7d794]">
                      +{heartsGiven - displayMiniHearts} more
                    </span>
                  )}
                </div>
              )}

              <p className="mt-2 text-xs leading-relaxed text-[#f9d8e0]/82">
                {heartsGiven > 0
                  ? `Every single one of your ${heartsGiven} ${
                      heartsGiven === 1 ? 'heartbeat' : 'heartbeats'
                    } lit up the night while this song played for you.`
                  : 'Tap below to add your first glowing heartbeat to this letter.'}
              </p>

              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={handleSendHeartbeat}
                className="mt-3.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#f4a9ba]/45 bg-[#f4a9ba]/18 px-4 py-2 text-xs font-medium text-[#fce3ec] transition hover:bg-[#f4a9ba]/28"
              >
                <Heart className="h-3.5 w-3.5 fill-[#f4a9ba]" />
                <span>Add Another Heartbeat</span>
              </motion.button>
            </motion.div>

            {/* Keepsake Memory Cards — swipeable blush Polaroids on mobile */}
            {config.memories.length > 0 && (
              <div className="mt-7">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-xs font-medium tracking-widest text-[#f4a9ba]/85 uppercase">
                    Moments Held Close
                  </p>
                  <span className="text-[10px] text-[#f5efe6]/45 sm:hidden">
                    Swipe cards →
                  </span>
                </div>
                <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
                  {config.memories.map((mem) => {
                    const showImg = Boolean(mem.imageUrl) && !failedImages[mem.id];
                    return (
                      <div
                        key={mem.id}
                        className="min-w-[78%] snap-center overflow-hidden rounded-2xl border border-[#f4a9ba]/24 bg-gradient-to-b from-white/[0.065] to-white/[0.02] p-3.5 shadow-lg transition hover:border-[#f4a9ba]/40 sm:min-w-0"
                      >
                        {showImg && (
                          <div className="mb-3 overflow-hidden rounded-xl border border-white/10 bg-black/30 p-1">
                            <img
                              src={mem.imageUrl}
                              alt={mem.title}
                              onError={() =>
                                setFailedImages((prev) => ({ ...prev, [mem.id]: true }))
                              }
                              className="h-36 w-full rounded-lg object-cover sm:h-28"
                            />
                          </div>
                        )}
                        <div className="flex items-center gap-1.5">
                          <Heart className="h-2.5 w-2.5 fill-[#f4a9ba]/80 text-[#f4a9ba]" />
                          <p className="text-[10px] font-semibold tracking-wider text-[#f7d794]/88 uppercase">
                            {mem.dateLabel}
                          </p>
                        </div>
                        <p className="mt-1 text-[13px] font-semibold text-[#fff7fa] sm:text-xs">
                          {mem.title}
                        </p>
                        <p className="font-tamil mt-1.5 text-xs leading-relaxed text-[#f5efe6]/72">
                          {mem.note}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Send Envelope Poster Image & Thoughts to Your WhatsApp */}
            <div className="mt-7 rounded-2xl border border-[#f7d794]/35 bg-gradient-to-b from-[#281636]/90 to-[#180e24]/95 p-4.5 shadow-xl sm:p-5">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#f7d794]">
                <MessageCircleHeart className="h-4 w-4 text-[#f4a9ba]" />
                <span>Seal your reply as an Envelope Poster</span>
              </div>
              <p className="mt-1 text-[11.5px] text-[#f5efe6]/64">
                Pick a feeling or write what’s in your heart—we’ll turn it into a keepsake envelope image to share with me on WhatsApp.
              </p>

              {/* Quick romantic reply pills */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {QUICK_REPLIES.map((preset) => {
                  const active = selectedChip === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setSelectedChip(active ? '' : preset);
                        setPoster(null);
                      }}
                      className={`font-tamil cursor-pointer rounded-full border px-3 py-1 text-[11px] transition ${
                        active
                          ? 'border-[#f4a9ba] bg-[#f4a9ba]/24 text-[#fff7fa]'
                          : 'border-white/12 bg-white/[0.04] text-[#f5efe6]/72 hover:text-[#fff7fa]'
                      }`}
                    >
                      {preset}
                    </button>
                  );
                })}
              </div>

              <textarea
                rows={3}
                value={herThoughts}
                onChange={(e) => {
                  setHerThoughts(e.target.value);
                  setPoster(null);
                }}
                placeholder="Write anything you want to tell me right now..."
                className="mt-3 w-full resize-none rounded-xl border border-[#f4a9ba]/28 bg-[#0d0814]/80 px-3.5 py-2.5 text-base text-[#f5efe6] placeholder-[#f5efe6]/35 outline-none focus:border-[#f7d794]/70 sm:text-sm"
              />

              {/* Generated Envelope Poster Preview */}
              {poster && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-4 overflow-hidden rounded-2xl border border-[#f4a9ba]/35 bg-[#0d0814]/80 p-3 text-center"
                >
                  <div className="mb-2 flex items-center justify-center gap-1.5 text-[10.5px] font-medium tracking-wider text-[#f7d794] uppercase">
                    <ImageIcon className="h-3.5 w-3.5" />
                    <span>Your Envelope Poster Preview</span>
                  </div>
                  <img
                    src={poster.dataUrl}
                    alt="Keepsake Envelope Poster"
                    className="mx-auto max-h-64 rounded-xl border border-white/10 object-contain shadow-lg"
                  />
                </motion.div>
              )}

              {shareHint && (
                <p className="mt-3 text-center text-[11.5px] font-medium text-[#f7d794]">
                  {shareHint}
                </p>
              )}

              {/* Primary CTA: Share Envelope Poster Image */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                disabled={isGenerating}
                onClick={handleSharePoster}
                className="mt-3.5 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#f4a9ba] via-[#f7d794] to-[#e89bb0] px-5 text-xs font-semibold tracking-wide text-[#170e1d] shadow-[0_0_28px_rgba(244,169,186,0.42)] transition hover:brightness-105 disabled:opacity-60"
              >
                <Share2 className="h-4 w-4" />
                <span>
                  {isGenerating
                    ? 'Creating Your Envelope Poster…'
                    : 'Share Envelope Poster to WhatsApp ♥'}
                </span>
              </motion.button>

              {/* Secondary Actions: Direct WhatsApp + Save Image + Replay */}
              <div className="mt-3 grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={handleOpenWhatsApp}
                  className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#f4a9ba]/30 bg-[#f4a9ba]/12 px-2.5 text-[11.5px] font-medium text-[#fce3ec] transition hover:bg-[#f4a9ba]/22 active:scale-95"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>WhatsApp</span>
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    const created = poster ?? (await buildPoster());
                    triggerDownload(created.dataUrl);
                    setShareHint('Envelope poster downloaded ♥');
                  }}
                  className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/14 bg-white/[0.05] px-2.5 text-[11.5px] font-medium text-[#f5efe6]/85 transition hover:border-[#f4a9ba]/40 hover:text-[#f9d8e0] active:scale-95"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Save Poster</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onReplay();
                  }}
                  className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/14 bg-white/[0.05] px-2.5 text-[11.5px] font-medium text-[#f5efe6]/85 transition hover:border-[#f4a9ba]/40 hover:text-[#f9d8e0] active:scale-95"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Replay</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
