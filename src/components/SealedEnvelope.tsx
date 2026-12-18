import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Headphones, Heart, Lock, Sparkles } from 'lucide-react';
import { DedicationConfig } from '../data/dedication';

interface SealedEnvelopeProps {
  config: DedicationConfig;
  isAudioReady: boolean;
  onUnseal: () => void;
}

export const SealedEnvelope: React.FC<SealedEnvelopeProps> = ({
  config,
  isAudioReady,
  onUnseal,
}) => {
  const [passInput, setPassInput] = useState('');
  const [passError, setPassError] = useState(false);
  const [isOpening, setIsOpening] = useState(false);

  const needsPasscode = config.passcode.trim().length > 0;

  const triggerUnseal = () => {
    if (needsPasscode) {
      if (passInput.trim().toLowerCase() !== config.passcode.trim().toLowerCase()) {
        setPassError(true);
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          navigator.vibrate?.([25, 35, 25]);
        }
        return;
      }
    }
    setPassError(false);
    setIsOpening(true);
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.([18, 45, 28]);
    }
    onUnseal();
  };

  const handleOpen = (e: React.FormEvent) => {
    e.preventDefault();
    triggerUnseal();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.06, y: -10, filter: 'blur(12px)' }}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-20 flex min-h-dvh w-full flex-col items-center justify-center px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))] sm:px-5 sm:py-10"
    >
      {/* Dreamy Blush & Rose-Gold Ambient Glow */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[350px] w-[350px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[100px] sm:h-[460px] sm:w-[460px] sm:blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(244,169,186,0.26) 0%, rgba(232,184,109,0.18) 50%, transparent 76%)',
        }}
      />

      {/* Top Headphones Pill */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.7 }}
        className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#f4a9ba]/30 bg-[#1a1124]/80 px-3.5 py-1.5 text-[11px] tracking-wide text-[#f9d8e0] shadow-lg backdrop-blur-md sm:mb-5 sm:text-xs"
      >
        <Headphones className="h-3.5 w-3.5 shrink-0 text-[#f4a9ba]" />
        <span>Put on your earphones · Turn up sound</span>
        <span className="ml-0.5 flex items-end gap-0.5" aria-hidden="true">
          {[0.4, 0.9, 0.6, 1].map((h, i) => (
            <motion.span
              key={i}
              animate={{ scaleY: [0.35, h, 0.4] }}
              transition={{
                duration: 1.1,
                repeat: Infinity,
                delay: i * 0.16,
                ease: 'easeInOut',
              }}
              className="h-2.5 w-[2px] origin-bottom rounded-full bg-gradient-to-t from-[#f4a9ba] to-[#f7d794]"
            />
          ))}
        </span>
      </motion.div>

      {/* Main Tactile Rose-Velvet Keepsake Envelope */}
      <motion.form
        onSubmit={handleOpen}
        initial={{ y: 26, opacity: 0, scale: 0.97 }}
        animate={{
          y: isOpening ? -8 : 0,
          opacity: 1,
          scale: isOpening ? 1.02 : 1,
        }}
        transition={{ duration: 0.85, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-[23.5rem] overflow-hidden rounded-[2rem] border border-[#f4a9ba]/32 bg-gradient-to-b from-[#1d1328]/92 via-[#150f22]/94 to-[#0f0b19]/96 px-6 pb-8 pt-6 text-center shadow-[0_30px_85px_rgba(0,0,0,0.74),inset_0_1px_0_rgba(244,169,186,0.22)] backdrop-blur-2xl sm:max-w-md sm:px-9 sm:pb-9 sm:pt-7"
      >
        {/* Envelope Flap SVG geometry */}
        <svg
          viewBox="0 0 400 88"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[76px] w-full sm:h-[86px]"
        >
          <defs>
            <linearGradient id="flapGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(244, 169, 186, 0.14)" />
              <stop offset="50%" stopColor="rgba(247, 215, 148, 0.10)" />
              <stop offset="100%" stopColor="rgba(244, 169, 186, 0.08)" />
            </linearGradient>
          </defs>
          <path d="M0,0 L400,0 L200,78 Z" fill="url(#flapGrad)" />
          <path
            d="M0,0 L200,78 L400,0"
            fill="none"
            stroke="rgba(244, 169, 186, 0.38)"
            strokeWidth="1.25"
          />
        </svg>

        {/* Delicate corner filigree accents */}
        <span className="pointer-events-none absolute left-4 top-4 h-4 w-4 rounded-tl-lg border-l border-t border-[#f7d794]/35" />
        <span className="pointer-events-none absolute right-4 top-4 h-4 w-4 rounded-tr-lg border-r border-t border-[#f7d794]/35" />
        <span className="pointer-events-none absolute bottom-4 left-4 h-4 w-4 rounded-bl-lg border-b border-l border-[#f4a9ba]/30" />
        <span className="pointer-events-none absolute bottom-4 right-4 h-4 w-4 rounded-br-lg border-b border-r border-[#f4a9ba]/30" />

        {/* Interactive Rose-Gold Wax Seal Crest */}
        <div className="relative mx-auto mt-4 mb-5 flex h-24 w-24 items-center justify-center sm:mt-5">
          <span className="animate-gold-ring pointer-events-none absolute inset-1 rounded-full border border-[#f4a9ba]/55" />
          <motion.button
            type="button"
            onClick={triggerUnseal}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.92 }}
            aria-label="Tap wax seal to unseal letter"
            className="relative flex h-20 w-20 cursor-pointer items-center justify-center rounded-full border border-[#f7d794]/60 bg-gradient-to-br from-[#e8849d]/60 via-[#b24565]/65 to-[#e8b86d]/45 shadow-[0_0_44px_rgba(244,169,186,0.48),inset_0_2px_8px_rgba(255,255,255,0.22)]"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#f7d794]/45 bg-[#1b1126]/75">
              <Heart className="h-6 w-6 fill-[#f4a9ba] text-[#f9dce3] drop-shadow-[0_0_10px_rgba(244,169,186,0.8)]" />
            </div>
            <Sparkles className="absolute -right-0.5 -top-0.5 h-4 w-4 text-[#f7d794]" />
          </motion.button>
        </div>

        {/* Dedicated To */}
        <p className="font-hand text-[1.75rem] text-[#f7d794] sm:text-3xl">
          For {config.herName}
        </p>
        <p className="mt-0.5 text-[11px] font-medium tracking-[0.2em] text-[#f4a9ba]/80 uppercase">
          En Uyire
        </p>

        {/* Song Title */}
        <h1 className="font-editorial mt-1.5 text-[1.8rem] leading-[1.14] font-medium tracking-wide text-[#fff7fa] sm:text-4xl">
          {config.songTitle}
        </h1>
        <p className="font-tamil mt-1.5 text-[13px] text-[#f4a9ba]/90 sm:text-sm">
          {config.tamilTitle}
        </p>

        <div className="mx-auto my-4 flex items-center justify-center gap-2">
          <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#f4a9ba]/50" />
          <Heart className="h-2.5 w-2.5 fill-[#f4a9ba]/70 text-[#f4a9ba]/70" />
          <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#f4a9ba]/50" />
        </div>

        <p className="text-[13.5px] leading-relaxed text-[#f5efe6]/84 sm:text-sm">
          {config.envelopeGreeting}
        </p>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#f5efe6]/56 sm:text-xs">
          {config.envelopeHint}
        </p>

        {needsPasscode && (
          <div className="mt-5">
            <div className="relative flex items-center">
              <Lock className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#f4a9ba]/70" />
              <input
                type="password"
                value={passInput}
                onChange={(e) => {
                  setPassInput(e.target.value);
                  setPassError(false);
                }}
                placeholder="Enter our secret word..."
                className="w-full rounded-xl border border-[#f4a9ba]/30 bg-[#0d0814]/80 py-3 pl-10 pr-4 text-base text-[#f5efe6] placeholder-[#f5efe6]/35 outline-none transition focus:border-[#f7d794]/70 sm:text-sm"
              />
            </div>
            {passError && (
              <p className="mt-2 text-xs text-[#f48b9c]">
                Hmm, that didn’t match—try our secret word again.
              </p>
            )}
          </div>
        )}

        <motion.button
          type="submit"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          className="mt-6 flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#f4a9ba] via-[#f7d794] to-[#e89bb0] px-6 py-3.5 text-[15px] font-semibold tracking-wide text-[#170e1d] shadow-[0_12px_36px_rgba(244,169,186,0.34)] transition active:brightness-95 sm:text-sm"
        >
          <Heart className="h-4 w-4 fill-[#170e1d]" />
          <span>{isAudioReady ? 'Unseal & Listen' : 'Open & Start Song'}</span>
        </motion.button>

        <p className="mt-3.5 text-[10.5px] tracking-widest text-[#f4a9ba]/55 uppercase">
          Made just for you · Tap the wax seal
        </p>
      </motion.form>
    </motion.div>
  );
};

