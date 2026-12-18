import { useCallback, useEffect, useRef, useState } from 'react';

export interface AudioEnergy {
  bass: number;
  mid: number;
  treble: number;
  overall: number;
  bands: number[];
}

const INITIAL_ENERGY: AudioEnergy = {
  bass: 0,
  mid: 0,
  treble: 0,
  overall: 0,
  bands: new Array(24).fill(0),
};

export function useAudioEngine(audioSrc: string) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceConnectedRef = useRef(false);
  const dataArrayRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const rafRef = useRef<number | null>(null);

  const energyRef = useRef<AudioEnergy>({ ...INITIAL_ENERGY, bands: [...INITIAL_ENERGY.bands] });

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(197);

  useEffect(() => {
    const audio = new Audio(audioSrc);
    audio.preload = 'auto';
    audio.crossOrigin = 'anonymous';
    audio.setAttribute('playsinline', '');
    audioRef.current = audio;

    const onLoadedMetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
      setIsLoaded(true);
    };

    const onCanPlay = () => setIsLoaded(true);
    const onEnded = () => {
      setIsPlaying(false);
      setHasEnded(true);
    };
    const onPlay = () => {
      setIsPlaying(true);
      setHasEnded(false);
    };
    const onPause = () => {
      setIsPlaying(false);
    };

    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('canplaythrough', onCanPlay);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      audio.pause();
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('canplaythrough', onCanPlay);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [audioSrc]);

  const initAnalyser = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || sourceConnectedRef.current) return;

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.82;

      const source = ctx.createMediaElementSource(audio);
      source.connect(analyser);
      analyser.connect(ctx.destination);

      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      dataArrayRef.current = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      sourceConnectedRef.current = true;
    } catch {
      // Fallback to synthetic pulse if Web Audio API is restricted
    }
  }, []);

  useEffect(() => {
    let lastTimeSync = 0;
    let lastReportedTime = -1;
    let zeroEnergyFrames = 0;

    const tick = (now: number) => {
      const audio = audioRef.current;
      if (audio && isPlaying) {
        if (now - lastTimeSync > 125) {
          if (Math.abs(audio.currentTime - lastReportedTime) >= 0.08) {
            lastReportedTime = audio.currentTime;
            setCurrentTime(audio.currentTime);
          }
          lastTimeSync = now;
        }
      }

      const analyser = analyserRef.current;
      const buffer = dataArrayRef.current;

      if (analyser && buffer && isPlaying) {
        analyser.getByteFrequencyData(buffer);

        const len = buffer.length;
        let bassSum = 0;
        let midSum = 0;
        let trebleSum = 0;

        for (let i = 0; i < len; i++) {
          const val = buffer[i] / 255;
          if (i < 6) bassSum += val;
          else if (i < 24) midSum += val;
          else trebleSum += val;
        }

        const bass = bassSum / 6;
        const mid = midSum / 18;
        const treble = trebleSum / Math.max(1, len - 24);
        const overall = bass * 0.45 + mid * 0.4 + treble * 0.15;

        if (overall < 0.005) {
          zeroEnergyFrames += 1;
        } else {
          zeroEnergyFrames = 0;
        }

        if (zeroEnergyFrames > 18) {
          // Graceful rhythmic fallback for mobile browsers that restrict WebAudio analysis
          const pulse = 0.26 + 0.16 * Math.sin(now * 0.0036);
          energyRef.current = {
            bass: pulse,
            mid: pulse * 0.9,
            treble: pulse * 0.65,
            overall: pulse,
            bands: energyRef.current.bands.map((_, i) =>
              0.22 + 0.24 * Math.abs(Math.sin(now * 0.0042 + i * 0.35))
            ),
          };
        } else {
          const bands: number[] = [];
          for (let b = 0; b < 24; b++) {
            const idx = Math.min(len - 1, Math.floor((b / 24) * (len * 0.72)));
            bands.push(buffer[idx] / 255);
          }

          energyRef.current = { bass, mid, treble, overall, bands };
        }
      } else if (isPlaying) {
        const pulse = 0.25 + 0.15 * Math.sin(now * 0.0035);
        energyRef.current = {
          bass: pulse,
          mid: pulse * 0.9,
          treble: pulse * 0.6,
          overall: pulse,
          bands: energyRef.current.bands.map((_, i) =>
            0.2 + 0.2 * Math.abs(Math.sin(now * 0.004 + i * 0.35))
          ),
        };
      } else {
        energyRef.current = {
          bass: energyRef.current.bass * 0.9,
          mid: energyRef.current.mid * 0.9,
          treble: energyRef.current.treble * 0.9,
          overall: energyRef.current.overall * 0.9,
          bands: energyRef.current.bands.map((v) => v * 0.9),
        };
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying]);

  const play = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;

    initAnalyser();
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume().catch(() => {});
    }
    await audio.play().catch(() => {});
  }, [initAnalyser]);

  const pause = useCallback(() => {
    audioRef.current?.pause();
  }, []);

  const togglePlay = useCallback(() => {
    if (isPlaying) pause();
    else void play();
  }, [isPlaying, pause, play]);

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const clamped = Math.max(0, Math.min(seconds, audio.duration || duration));
    audio.currentTime = clamped;
    setCurrentTime(clamped);
    if (clamped < (audio.duration || duration) - 0.5) {
      setHasEnded(false);
    }
  }, [duration]);

  const restart = useCallback(async () => {
    seek(0);
    setHasEnded(false);
    await play();
  }, [play, seek]);

  return {
    isPlaying,
    isLoaded,
    hasEnded,
    currentTime,
    duration,
    energyRef,
    play,
    pause,
    togglePlay,
    seek,
    restart,
  };
}
