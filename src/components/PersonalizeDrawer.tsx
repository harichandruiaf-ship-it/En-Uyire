import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, RotateCcw, X } from 'lucide-react';
import { DedicationConfig, DEFAULT_DEDICATION } from '../data/dedication';

interface PersonalizeDrawerProps {
  open: boolean;
  config: DedicationConfig;
  onSave: (next: DedicationConfig) => void;
  onReset: () => void;
  onClose: () => void;
}

export const PersonalizeDrawer: React.FC<PersonalizeDrawerProps> = ({
  open,
  config,
  onSave,
  onReset,
  onClose,
}) => {
  const [draft, setDraft] = useState<DedicationConfig>(config);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setDraft(config);
    }
  }, [open, config]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
    onClose();
  };

  const handleCopyShareUrl = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('to', draft.herName);
    if (draft.yourName) url.searchParams.set('from', draft.yourName);
    await navigator.clipboard.writeText(url.toString()).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={onClose}
        >
          <motion.form
            onSubmit={handleSave}
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 32, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="no-scrollbar relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[2rem] border border-white/15 bg-[#111526] px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 text-left shadow-2xl sm:max-h-[88dvh] sm:rounded-3xl sm:p-6"
          >
            {/* Mobile sheet handle */}
            <div className="mx-auto mb-3 h-1 w-11 rounded-full bg-white/20 sm:hidden" />

            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-2xl text-[#f5efe6]">
                Personalize Her Dedication
              </h3>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close personalize panel"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/8 text-[#f5efe6]/65 hover:text-[#f5efe6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[#f5efe6]/55">
              Changes preview immediately on this device. For permanent deployment, update{' '}
              <code className="text-[#f7d794]">src/data/dedication.ts</code>.
            </p>

            <div className="mt-5 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs text-[#f5efe6]/70">Her Name</span>
                  <input
                    type="text"
                    value={draft.herName}
                    onChange={(e) => setDraft({ ...draft, herName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#0a0d18] px-3.5 py-2.5 text-base text-[#f5efe6] outline-none focus:border-[#f7d794] sm:py-2 sm:text-sm"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[#f5efe6]/70">Your Name / Signature</span>
                  <input
                    type="text"
                    value={draft.yourName}
                    onChange={(e) => setDraft({ ...draft, yourName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#0a0d18] px-3.5 py-2.5 text-base text-[#f5efe6] outline-none focus:border-[#f7d794] sm:py-2 sm:text-sm"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs text-[#f5efe6]/70">
                  Optional Envelope Secret Word (leave blank for open access)
                </span>
                <input
                  type="text"
                  value={draft.passcode}
                  onChange={(e) => setDraft({ ...draft, passcode: e.target.value })}
                  placeholder="e.g. her nickname or special date"
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#0a0d18] px-3.5 py-2.5 text-base text-[#f5efe6] placeholder-[#f5efe6]/30 outline-none focus:border-[#f7d794] sm:py-2 sm:text-sm"
                />
              </label>

              <label className="block">
                <span className="text-xs text-[#f5efe6]/70">Letter Headline</span>
                <input
                  type="text"
                  value={draft.letterTitle}
                  onChange={(e) => setDraft({ ...draft, letterTitle: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#0a0d18] px-3.5 py-2.5 text-base text-[#f5efe6] outline-none focus:border-[#f7d794] sm:py-2 sm:text-sm"
                />
              </label>

              <label className="block">
                <span className="text-xs text-[#f5efe6]/70">
                  Love Letter (separate paragraphs with a blank line)
                </span>
                <textarea
                  rows={5}
                  value={draft.letterParagraphs.join('\n\n')}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      letterParagraphs: e.target.value
                        .split(/\n\s*\n/)
                        .map((p) => p.trim())
                        .filter(Boolean),
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#0a0d18] px-3.5 py-2.5 text-base text-[#f5efe6] outline-none focus:border-[#f7d794] sm:py-2 sm:text-sm"
                />
              </label>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDraft(DEFAULT_DEDICATION);
                    onReset();
                  }}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-white/12 px-3.5 text-xs text-[#f5efe6]/70 hover:text-[#f5efe6]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyShareUrl}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#e8b86d]/25 bg-[#e8b86d]/10 px-3.5 text-xs text-[#f7d794]"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? 'Link Copied' : 'Copy ?to= Link'}</span>
                </button>
              </div>

              <button
                type="submit"
                className="h-10 cursor-pointer rounded-full bg-gradient-to-r from-[#e8b86d] to-[#f7d794] px-5 text-xs font-semibold text-[#0a0d18] hover:brightness-105"
              >
                Save & Apply
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
