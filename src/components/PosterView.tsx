import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Download, Heart, Music2, Sparkles } from 'lucide-react';
import { DedicationConfig } from '../data/dedication';
import {
  GeneratedPoster,
  generateEnvelopePoster,
  SharedPosterPayload,
} from '../utils/posterGenerator';

interface PosterViewProps {
  config: DedicationConfig;
  payload: SharedPosterPayload;
  onOpenExperience: () => void;
}

export const PosterView: React.FC<PosterViewProps> = ({
  config,
  payload,
  onOpenExperience,
}) => {
  const [poster, setPoster] = useState<GeneratedPoster | null>(null);

  useEffect(() => {
    let cancelled = false;
    void generateEnvelopePoster({
      herName: config.herName,
      yourName: config.yourName,
      songTitle: config.songTitle,
      tamilTitle: config.tamilTitle,
      heartsGiven: payload.h,
      feelingChip: payload.c,
      thoughts: payload.t,
    }).then((result) => {
      if (!cancelled) setPoster(result);
    });
    return () => {
      cancelled = true;
    };
  }, [config, payload]);

  const handleDownload = () => {
    if (!poster) return;
    const link = document.createElement('a');
    link.href = poster.dataUrl;
    link.download = 'lakshu-keepsake-envelope.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="relative z-20 flex min-h-dvh w-full flex-col items-center justify-center px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))]">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md text-center"
      >
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#f4a9ba]/35 bg-[#1b1026]/80 px-4 py-1.5 text-[11px] font-medium tracking-[0.16em] text-[#f7d794] uppercase backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-[#f4a9ba]" />
          <span>Envelope Poster From {config.herName}</span>
        </div>

        {poster ? (
          <div className="overflow-hidden rounded-[1.75rem] border border-[#f4a9ba]/35 bg-[#140c1f]/85 p-2.5 shadow-[0_24px_70px_rgba(0,0,0,0.75)] backdrop-blur-xl">
            <img
              src={poster.dataUrl}
              alt={`Keepsake envelope poster from ${config.herName}`}
              className="w-full rounded-[1.25rem] object-contain"
            />
          </div>
        ) : (
          <div className="flex aspect-[3/4] w-full flex-col items-center justify-center rounded-[1.75rem] border border-[#f4a9ba]/25 bg-[#170e23]/80 p-8 backdrop-blur-xl">
            <Heart className="h-8 w-8 animate-pulse fill-[#f4a9ba] text-[#fce3ec]" />
            <p className="mt-3 text-xs tracking-wide text-[#f9d8e0]/80">
              Unsealing {config.herName}’s envelope poster…
            </p>
          </div>
        )}

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            disabled={!poster}
            onClick={handleDownload}
            className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#f4a9ba] via-[#f7d794] to-[#e89bb0] px-5 text-sm font-semibold text-[#170e1d] shadow-[0_10px_30px_rgba(244,169,186,0.35)] transition hover:brightness-105 active:scale-95 disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            <span>Save Envelope Poster (PNG)</span>
          </button>

          <button
            type="button"
            onClick={onOpenExperience}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/14 bg-white/[0.05] px-5 text-xs font-medium text-[#f5efe6]/85 transition hover:border-[#f4a9ba]/40 hover:text-[#f9d8e0] active:scale-95"
          >
            <Music2 className="h-3.5 w-3.5" />
            <span>Open Song & Letter Experience</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
