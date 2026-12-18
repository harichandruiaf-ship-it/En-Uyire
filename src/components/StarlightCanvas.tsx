import React, { useEffect, useRef } from 'react';
import { ACT_META, ActId } from '../data/dedication';
import { AudioEnergy } from '../hooks/useAudioEngine';
import {
  drawArticulatedDeer,
  drawArticulatedElephant,
  drawArticulatedPanda,
  drawBabyMonkey,
  drawSkyLovebird,
  drawTopSkyBranches,
  FootPoint,
  SkyHerd,
  SkyMonkey,
} from '../utils/skyAnimals';

export interface HeartBurstPoint {
  x: number;
  y: number;
  id: number;
}

interface StarlightCanvasProps {
  act: ActId;
  isPlaying: boolean;
  energyRef: React.MutableRefObject<AudioEnergy>;
  heartBurstSignal: number;
  burstPoint?: HeartBurstPoint | null;
  onSkyTap?: () => void;
}

interface StarParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
  isBokeh: boolean;
}

interface PetalParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  swayPhase: number;
  alpha: number;
  color: string;
}

interface TrailSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface HeartPulseWave {
  x: number;
  y: number;
  size: number;
  alpha: number;
  color: string;
}

interface FloatingHeart {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  swayPhase: number;
  color: string;
}

interface PlacedHeartStar {
  nx: number;
  ny: number;
  size: number;
  phase: number;
  color: string;
}

interface FloatingWhisper {
  x: number;
  y: number;
  text: string;
  life: number;
  maxLife: number;
  color: string;
}

interface FootstepHeart {
  x: number;
  y: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

const TAP_WHISPERS = [
  'Thanga kutti ♥',
  'for you forever ♥',
  'Chella kutti ♥',
  'till the last beat',
  'Ammu kutti ♥',
  'always yours ♥',
  'Love you kutti ♥',
  'only your name',
  'En Uyire ♥',
  'every heartbeat ♥',
  'My Lakshu ♥',
  'my safe place',
  'Love you தங்கம் ♥',
  'worth the wait ♥',
  'Kannukutti ♥',
  'my favorite smile',
  'Ammu ♥',
  'under every star',
  'லக்ஷு ♥',
  'home is you ♥',
  'தங்கக்குட்டி ♥',
  'forever & always',
  'செல்லக்குட்டி ♥',
  'you & me ♥',
  'my பைத்தியம் ♥',
  'all my heart ♥',
  'purest love',
  'my whole world ♥',
];

function createShuffledIndices(length: number, lastShown?: number): number[] {
  const arr = Array.from({ length }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Avoid repeating the immediately preceding whisper across reshuffles
  if (lastShown !== undefined && arr.length > 1 && arr[0] === lastShown) {
    const swapIdx = 1 + Math.floor(Math.random() * (arr.length - 1));
    [arr[0], arr[swapIdx]] = [arr[swapIdx], arr[0]];
  }
  return arr;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function drawHeartPath(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.beginPath();
  const topCurveHeight = size * 0.3;
  ctx.moveTo(x, y + topCurveHeight);
  ctx.bezierCurveTo(x, y, x - size / 2, y, x - size / 2, y + topCurveHeight);
  ctx.bezierCurveTo(
    x - size / 2,
    y + (size + topCurveHeight) / 2,
    x,
    y + (size + topCurveHeight) / 1.15,
    x,
    y + size
  );
  ctx.bezierCurveTo(
    x,
    y + (size + topCurveHeight) / 1.15,
    x + size / 2,
    y + (size + topCurveHeight) / 2,
    x + size / 2,
    y + topCurveHeight
  );
  ctx.bezierCurveTo(x + size / 2, y, x, y, x, y + topCurveHeight);
  ctx.closePath();
}

export const StarlightCanvas: React.FC<StarlightCanvasProps> = ({
  act,
  isPlaying,
  energyRef,
  heartBurstSignal,
  burstPoint,
  onSkyTap,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const actRef = useRef<ActId>(act);
  const isPlayingRef = useRef<boolean>(isPlaying);
  const onSkyTapRef = useRef<(() => void) | undefined>(onSkyTap);
  const sparksRef = useRef<TrailSpark[]>([]);
  const heartWavesRef = useRef<HeartPulseWave[]>([]);
  const heartsRef = useRef<FloatingHeart[]>([]);
  const placedHeartsRef = useRef<PlacedHeartStar[]>([]);
  const whispersRef = useRef<FloatingWhisper[]>([]);
  const footstepHeartsRef = useRef<FootstepHeart[]>([]);
  const whisperDeckRef = useRef<number[]>(createShuffledIndices(TAP_WHISPERS.length));
  const lastWhisperIdxRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    actRef.current = act;
  }, [act]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    onSkyTapRef.current = onSkyTap;
  }, [onSkyTap]);

  const spawnHeartbeatAt = (cx: number, cy: number, large = false) => {
    const tint = ACT_META[actRef.current].particleTint;
    const w = window.innerWidth;
    const numSparks = large ? 32 : 22;
    const ringScale = large ? (w < 640 ? 3.2 : 4.0) : 1.75;
    const velFactor = large ? 0.14 : 0.085;

    heartWavesRef.current.push({
      x: cx,
      y: cy,
      size: large ? 26 : 16,
      alpha: 0.78,
      color: '#F4A9BA',
    });

    for (let i = 0; i < numSparks; i++) {
      const t = (i / numSparks) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t)
      );
      sparksRef.current.push({
        x: cx + hx * ringScale,
        y: cy + hy * ringScale,
        vx: hx * velFactor + (Math.random() - 0.5) * 0.35,
        vy: hy * velFactor + (Math.random() - 0.5) * 0.35,
        life: 0,
        maxLife: (large ? 68 : 48) + Math.random() * 26,
        size: (large ? 1.8 : 1.4) + Math.random() * 1.8,
        color: i % 2 === 0 ? tint : '#F4A9BA',
      });
    }

    const numHearts = large ? 18 : 6;
    const spread = large ? Math.min(w * 0.72, 320) : 44;
    for (let i = 0; i < numHearts; i++) {
      heartsRef.current.push({
        x: cx + (Math.random() - 0.5) * spread,
        y: cy + (Math.random() - 0.5) * (large ? 140 : 18),
        vx: (Math.random() - 0.5) * 0.85,
        vy: -1.15 - Math.random() * 1.45,
        size: (large ? 11 : 10) + Math.random() * 11,
        life: 0,
        maxLife: 88 + Math.random() * 38,
        swayPhase: Math.random() * Math.PI * 2,
        color: i % 3 === 0 ? '#F7D794' : '#F4A9BA',
      });
    }

    if (sparksRef.current.length > 260) {
      sparksRef.current.splice(0, sparksRef.current.length - 260);
    }
    if (heartsRef.current.length > 100) {
      heartsRef.current.splice(0, heartsRef.current.length - 100);
    }
  };

  useEffect(() => {
    if (heartBurstSignal === 0) return;
    spawnHeartbeatAt(window.innerWidth / 2, window.innerHeight / 2, true);
  }, [heartBurstSignal]);

  useEffect(() => {
    if (!burstPoint) return;
    spawnHeartbeatAt(burstPoint.x, burstPoint.y, false);
  }, [burstPoint]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = width < 640
      ? Math.min(window.devicePixelRatio || 1, 1.5)
      : Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const starCount = width < 640 ? 64 : 110;
    const stars: StarParticle[] = Array.from({ length: starCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.2,
      vy: -0.07 - Math.random() * 0.22,
      radius: i % 8 === 0 ? 4.5 + Math.random() * 6 : 0.8 + Math.random() * 1.8,
      alpha: 0.22 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
      isBokeh: i % 8 === 0,
    }));

    const petalColors = ['#F4A9BA', '#F7C6D4', '#E8B86D', '#E8A5B8'];
    const petalCount = width < 640 ? 11 : 16;
    const petals: PetalParticle[] = Array.from({ length: petalCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: -0.15 + Math.random() * 0.35,
      vy: 0.22 + Math.random() * 0.35,
      size: 4 + Math.random() * 4.5,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.02,
      swayPhase: Math.random() * Math.PI * 2,
      alpha: 0.16 + Math.random() * 0.24,
      color: petalColors[i % petalColors.length],
    }));

    const spawnTrailSparks = (px: number, py: number, count = 2) => {
      const tint = ACT_META[actRef.current].particleTint;
      for (let i = 0; i < count; i++) {
        sparksRef.current.push({
          x: px + (Math.random() - 0.5) * 8,
          y: py + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 0.85,
          vy: -0.45 - Math.random() * 0.85,
          life: 0,
          maxLife: 36 + Math.random() * 22,
          size: 1.2 + Math.random() * 1.8,
          color: Math.random() > 0.3 ? '#F4A9BA' : tint,
        });
      }
      if (sparksRef.current.length > 260) {
        sparksRef.current.splice(0, sparksRef.current.length - 260);
      }
    };

    let lastMove = 0;
    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMove < 28) return;
      lastMove = now;
      spawnTrailSparks(e.clientX, e.clientY, 2);
    };

    const onTouchMove = (e: TouchEvent) => {
      const now = performance.now();
      if (now - lastMove < 28 || e.touches.length === 0) return;
      lastMove = now;
      const touch = e.touches[0];
      spawnTrailSparks(touch.clientX, touch.clientY, 2);
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, input, a, textarea, select')) return;
      onSkyTapRef.current?.();
      spawnHeartbeatAt(e.clientX, e.clientY, false);

      // Leave a persistent twinkling heart-star where she tapped
      placedHeartsRef.current.push({
        nx: e.clientX / Math.max(1, width),
        ny: e.clientY / Math.max(1, height),
        size: 6 + Math.random() * 4.5,
        phase: Math.random() * Math.PI * 2,
        color: Math.random() > 0.35 ? '#F4A9BA' : '#F7D794',
      });
      if (placedHeartsRef.current.length > 65) {
        placedHeartsRef.current.shift();
      }

      // Float a non-repeating whispered phrase from her tap
      if (whisperDeckRef.current.length === 0) {
        whisperDeckRef.current = createShuffledIndices(
          TAP_WHISPERS.length,
          lastWhisperIdxRef.current
        );
      }
      const nextIdx = whisperDeckRef.current.shift()!;
      lastWhisperIdxRef.current = nextIdx;
      const text = TAP_WHISPERS[nextIdx];
      whispersRef.current.push({
        x: Math.min(width - 68, Math.max(68, e.clientX)),
        y: Math.max(48, e.clientY - 14),
        text,
        life: 0,
        maxLife: 68,
        color: '#FCE3EC',
      });
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });

    const pickRandomY = () => 0.14 + Math.random() * 0.66;

    const randomizeHerdPath = (herd: SkyHerd) => {
      herd.direction = Math.random() > 0.5 ? 1 : -1;
      herd.progress = herd.direction === 1 ? -0.18 : 1.18;
      herd.startYRatio = pickRandomY();
      herd.endYRatio = pickRandomY();
      herd.arcAmplitude = 12 + Math.random() * 22;
      herd.arcFreq = 1.1 + Math.random() * 1.1;
      herd.cooldown = 45 + Math.floor(Math.random() * 115);
    };

    const herds: SkyHerd[] = [
      {
        id: 'deer-family',
        direction: 1,
        progress: -0.04,
        speed: 0.0012,
        startYRatio: 0.22,
        endYRatio: 0.34,
        arcAmplitude: 20,
        arcFreq: 1.4,
        stridePhase: 0,
        strideSpeed: 0.095,
        cooldown: 0,
        members: [
          { kind: 'deer', isBaby: false, scale: 1.0, phaseOffset: 0, followDist: 0, followYOffset: 0 },
          { kind: 'deer', isBaby: true, scale: 0.62, phaseOffset: 1.2, followDist: 50, followYOffset: 4 },
        ],
      },
      {
        id: 'elephant-family',
        direction: -1,
        progress: 1.22,
        speed: 0.00078,
        startYRatio: 0.74,
        endYRatio: 0.62,
        arcAmplitude: 14,
        arcFreq: 1.2,
        stridePhase: 0,
        strideSpeed: 0.062,
        cooldown: 0,
        members: [
          { kind: 'elephant', isBaby: false, scale: 0.96, phaseOffset: 0, followDist: 0, followYOffset: 0 },
          { kind: 'elephant', isBaby: true, scale: 0.56, phaseOffset: 0.95, followDist: 56, followYOffset: 5 },
        ],
      },
      {
        id: 'panda-family',
        direction: 1,
        progress: -0.18,
        speed: 0.0009,
        startYRatio: 0.68,
        endYRatio: 0.76,
        arcAmplitude: 16,
        arcFreq: 1.5,
        stridePhase: 0,
        strideSpeed: 0.082,
        cooldown: 160,
        members: [
          { kind: 'panda', isBaby: false, scale: 0.94, phaseOffset: 0, followDist: 0, followYOffset: 0 },
          { kind: 'panda', isBaby: true, scale: 0.58, phaseOffset: 1.1, followDist: 44, followYOffset: 4 },
        ],
      },
      {
        id: 'lovebirds-pair',
        direction: -1,
        progress: 1.18,
        speed: 0.00135,
        startYRatio: 0.28,
        endYRatio: 0.16,
        arcAmplitude: 24,
        arcFreq: 1.7,
        stridePhase: 0,
        strideSpeed: 0.14,
        cooldown: 70,
        members: [
          { kind: 'lovebird', isBaby: false, scale: 1.0, phaseOffset: 0, followDist: 0, followYOffset: 0 },
          { kind: 'lovebird', isBaby: true, scale: 0.86, phaseOffset: 0.7, followDist: 28, followYOffset: 12 },
        ],
      },
    ];
    const footCooldowns: Record<string, number> = {};

    const perchImpulses = [0, 0, 0, 0, 0, 0];
    const perchVelocities = [0, 0, 0, 0, 0, 0];

    const monkeys: SkyMonkey[] = [
      {
        id: 'monkey-1',
        scale: 0.88,
        fromPerch: 1,
        toPerch: 2,
        jumpProgress: 0,
        jumpSpeed: 0.014,
        isJumping: false,
        isHanging: true,
        waitFrames: 160,
        idlePhase: 0,
        idleSpeed: 0.032,
        arcHeight: 38,
        facing: 1,
      },
      {
        id: 'monkey-2',
        scale: 0.74,
        fromPerch: 4,
        toPerch: 3,
        jumpProgress: 0,
        jumpSpeed: 0.016,
        isJumping: false,
        isHanging: false,
        waitFrames: 420,
        idlePhase: 2.4,
        idleSpeed: 0.038,
        arcHeight: 42,
        facing: -1,
      },
    ];

    let rafId = 0;
    let lastTimeMs = 0;

    const render = (timeMs: number) => {
      const dt = lastTimeMs > 0 ? Math.min(2.2, Math.max(0.4, (timeMs - lastTimeMs) / 16.667)) : 1;
      lastTimeMs = timeMs;
      const t = timeMs * 0.001;
      const currentAct = actRef.current;
      const meta = ACT_META[currentAct];
      const energy = energyRef.current;
      const [r, g, b] = hexToRgb(meta.particleTint);

      ctx.clearRect(0, 0, width, height);

      // Constellation heart-matrix during Act III (Solo) & Act IV (Chorus)
      if (isPlayingRef.current && (currentAct === 'solo' || currentAct === 'chorus')) {
        const cx = width / 2;
        const cy = height / 2 - (width < 640 ? 28 : 20);
        const baseScale =
          width < 640
            ? currentAct === 'solo'
              ? 0.017
              : 0.015
            : currentAct === 'solo'
              ? 0.0115
              : 0.0095;
        const scale = Math.min(width, height) * baseScale * (1 + energy.bass * 0.15);
        const pts: { x: number; y: number }[] = [];
        const numPts = 28;
        for (let i = 0; i < numPts; i++) {
          const angle = (i / numPts) * Math.PI * 2 + t * 0.08;
          const hx = 16 * Math.pow(Math.sin(angle), 3);
          const hy = -(
            13 * Math.cos(angle) -
            5 * Math.cos(2 * angle) -
            2 * Math.cos(3 * angle) -
            Math.cos(4 * angle)
          );
          pts.push({ x: cx + hx * scale, y: cy + hy * scale });
        }

        ctx.save();
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.15 + energy.mid * 0.25})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i < pts.length; i++) {
          const next = pts[(i + 1) % pts.length];
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(next.x, next.y);
        }
        ctx.stroke();

        for (let i = 0; i < pts.length; i++) {
          const pulse = 1.4 + (energy.bands[i % energy.bands.length] || 0) * 3;
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.48 + energy.overall * 0.45})`;
          ctx.beginPath();
          ctx.arc(pts[i].x, pts[i].y, pulse, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Floating stars & warm bokeh
      for (const star of stars) {
        const boost = (1.15 + energy.overall * 1.45) * dt;
        star.x += star.vx * boost;
        star.y += star.vy * boost;

        if (star.y < -20) {
          star.y = height + 20;
          star.x = Math.random() * width;
        }
        if (star.x < -20) star.x = width + 20;
        if (star.x > width + 20) star.x = -20;

        const twinkle = 0.55 + 0.45 * Math.sin(t * 2.0 + star.phase);
        const alpha =
          star.alpha *
          twinkle *
          (star.isBokeh ? 0.24 + energy.bass * 0.35 : 0.75 + energy.treble * 0.35);

        if (star.isBokeh) {
          const br = star.radius * (1 + energy.bass * 0.5);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(alpha * 0.32).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(star.x, star.y, br, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(alpha * 0.65).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(star.x, star.y, br * 0.46, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${Math.min(1, alpha).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Drifting soft rose-gold & sakura petals
      for (const petal of petals) {
        petal.x += (petal.vx + Math.sin(t * 0.9 + petal.swayPhase) * 0.3) * 1.15 * dt;
        petal.y += petal.vy * (1.15 + energy.overall * 0.4) * dt;
        petal.angle += petal.spin * 1.15 * dt;

        if (petal.y > height + 16) {
          petal.y = -16;
          petal.x = Math.random() * width;
        }
        if (petal.x < -16) petal.x = width + 16;
        if (petal.x > width + 16) petal.x = -16;

        const [pr, pg, pb] = hexToRgb(petal.color);
        ctx.save();
        ctx.translate(petal.x, petal.y);
        ctx.rotate(petal.angle);
        ctx.fillStyle = `rgba(${pr}, ${pg}, ${pb}, ${petal.alpha})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, petal.size, petal.size * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Pointer & heart-burst sparks
      for (let i = sparksRef.current.length - 1; i >= 0; i--) {
        const sp = sparksRef.current[i];
        sp.life += 1.18 * dt;
        sp.x += sp.vx * 1.18 * dt;
        sp.y += sp.vy * 1.18 * dt;
        if (sp.life >= sp.maxLife) {
          sparksRef.current.splice(i, 1);
          continue;
        }
        const progress = sp.life / sp.maxLife;
        const alpha = (1 - progress) * 0.88;
        const [sr, sg, sb] = hexToRgb(sp.color);
        ctx.fillStyle = `rgba(${sr}, ${sg}, ${sb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * (1 - progress * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }

      // Floating hearts
      for (let i = heartsRef.current.length - 1; i >= 0; i--) {
        const ht = heartsRef.current[i];
        ht.life += 1.18 * dt;
        ht.x += (ht.vx + Math.sin(t * 2.5 + ht.swayPhase) * 0.45) * 1.18 * dt;
        ht.y += ht.vy * 1.2 * dt;
        if (ht.life >= ht.maxLife) {
          heartsRef.current.splice(i, 1);
          continue;
        }
        const progress = ht.life / ht.maxLife;
        const alpha = progress < 0.15 ? (progress / 0.15) * 0.82 : (1 - progress) * 0.82;
        const [hr, hg, hb] = hexToRgb(ht.color);
        const hSize = ht.size * (0.9 + progress * 0.28);
        ctx.fillStyle = `rgba(${hr}, ${hg}, ${hb}, ${(alpha * 0.24).toFixed(3)})`;
        drawHeartPath(ctx, ht.x, ht.y - hSize * 0.65, hSize * 1.32);
        ctx.fill();
        ctx.fillStyle = `rgba(${hr}, ${hg}, ${hb}, ${alpha.toFixed(3)})`;
        drawHeartPath(ctx, ht.x, ht.y - hSize / 2, hSize);
        ctx.fill();
      }

      // Celestial Deer, Elephant, Panda & Lovebird families gliding randomly across the sky
      const responsiveScale = width < 640 ? 0.72 : 1.0;
      const animalAlpha = isPlayingRef.current ? 0.44 + energy.overall * 0.14 : 0.35;

      for (const herd of herds) {
        if (herd.cooldown > 0) {
          herd.cooldown -= dt;
          continue;
        }

        const speedBoost = (1.15 + (isPlayingRef.current ? energy.overall * 0.3 : 0)) * dt;
        herd.progress += herd.direction * herd.speed * speedBoost;
        herd.stridePhase += herd.strideSpeed * speedBoost;

        const outOfBounds =
          (herd.direction === 1 && herd.progress > 1.22) ||
          (herd.direction === -1 && herd.progress < -0.22);

        if (outOfBounds) {
          randomizeHerdPath(herd);
          continue;
        }

        const slopeDy = (herd.endYRatio - herd.startYRatio) * height;
        const rawTilt = Math.atan2(slopeDy, Math.max(1, width)) * 0.52;
        // Since draw routines scale X by direction, keep tilt relative to facing direction
        const facingTilt = herd.direction === 1 ? rawTilt : -rawTilt;

        for (let mIdx = 0; mIdx < herd.members.length; mIdx++) {
          const member = herd.members[mIdx];
          const mx =
            herd.progress * width - herd.direction * member.followDist * responsiveScale;
          const tTravel =
            herd.direction === 1
              ? mx / Math.max(1, width)
              : 1 - mx / Math.max(1, width);
          const clampedT = Math.max(-0.2, Math.min(1.2, tTravel));
          const baseRatio =
            herd.startYRatio + (herd.endYRatio - herd.startYRatio) * clampedT;
          const arcY =
            Math.sin(clampedT * Math.PI * herd.arcFreq) * herd.arcAmplitude +
            member.followYOffset * responsiveScale;
          const my = baseRatio * height + arcY;

          if (mx < -95 || mx > width + 95) continue;

          const mScale = member.scale * responsiveScale;
          const mPhase =
            herd.stridePhase * (member.isBaby ? 1.14 : 1) + member.phaseOffset;

          let plantedFeet: FootPoint[] = [];
          if (member.kind === 'deer') {
            plantedFeet = drawArticulatedDeer(
              ctx,
              mx,
              my,
              herd.direction,
              mScale,
              mPhase,
              member.isBaby,
              animalAlpha,
              facingTilt
            );
          } else if (member.kind === 'elephant') {
            plantedFeet = drawArticulatedElephant(
              ctx,
              mx,
              my,
              herd.direction,
              mScale,
              mPhase,
              member.isBaby,
              animalAlpha,
              facingTilt
            );
          } else if (member.kind === 'panda') {
            plantedFeet = drawArticulatedPanda(
              ctx,
              mx,
              my,
              herd.direction,
              mScale,
              mPhase,
              member.isBaby,
              animalAlpha,
              facingTilt
            );
          } else {
            const drop = drawSkyLovebird(
              ctx,
              mx,
              my,
              herd.direction,
              mScale,
              mPhase,
              animalAlpha,
              facingTilt
            );
            if (drop) plantedFeet = [drop];
          }

          const key = `${herd.id}-${mIdx}`;
          footCooldowns[key] = (footCooldowns[key] || 0) - dt;

          if (plantedFeet.length > 0 && footCooldowns[key] <= 0) {
            const foot = plantedFeet[0];
            footCooldowns[key] =
              member.kind === 'deer'
                ? member.isBaby
                  ? 14
                  : 17
                : member.kind === 'elephant'
                  ? member.isBaby
                    ? 20
                    : 24
                  : member.kind === 'panda'
                    ? member.isBaby
                      ? 15
                      : 18
                    : 22;
            footstepHeartsRef.current.push({
              x: foot.x,
              y: foot.y,
              vy: -0.18 - Math.random() * 0.14,
              size: (member.isBaby ? 5.2 : 7.5) * responsiveScale,
              life: 0,
              maxLife: 135 + Math.random() * 30,
              color: mIdx === 0 ? '#F7D794' : '#F4A9BA',
            });
            if (footstepHeartsRef.current.length > 130) {
              footstepHeartsRef.current.shift();
            }
            sparksRef.current.push({
              x: foot.x,
              y: foot.y,
              vx: -herd.direction * 0.25 + (Math.random() - 0.5) * 0.35,
              vy: -0.25 - Math.random() * 0.3,
              life: 0,
              maxLife: 34,
              size: 1.3,
              color: '#FCE3EC',
            });
          }
        }
      }

      // Hanging Aalamaram / Banyan boughs (kilai) & baby monkeys with organic random motions
      for (let i = 0; i < perchImpulses.length; i++) {
        // Gentle damped spring physics when monkeys push off or land on a hanging vine
        perchVelocities[i] += -perchImpulses[i] * 0.06 * dt;
        perchVelocities[i] *= Math.pow(0.92, dt);
        perchImpulses[i] += perchVelocities[i] * dt;
      }

      const branchAlpha = isPlayingRef.current ? 0.56 + energy.overall * 0.14 : 0.45;
      const perches = drawTopSkyBranches(ctx, width, height, t, branchAlpha, perchImpulses);
      const monkeyScaleBase = width < 640 ? 0.78 : 1.0;

      for (const mk of monkeys) {
        mk.idlePhase += mk.idleSpeed * dt;
        const pFrom = perches[mk.fromPerch] || perches[0];
        const pTo = perches[mk.toPerch] || perches[1];

        let mx = pFrom.x;
        let my = pFrom.y;
        let dir: 1 | -1 = mk.facing;

        if (mk.isJumping) {
          dir = pTo.x >= pFrom.x ? 1 : -1;
          mk.jumpProgress += mk.jumpSpeed * dt;

          if (mk.jumpProgress >= 1) {
            mk.isJumping = false;
            mk.jumpProgress = 0;
            mk.fromPerch = mk.toPerch;
            // Randomly decide whether to hang beneath a hanging tip or perch on top
            const landedPerch = perches[mk.fromPerch];
            mk.isHanging = landedPerch?.isHangingTip ? Math.random() > 0.35 : false;
            mk.waitFrames = 300 + Math.floor(Math.random() * 360);
            mk.idleSpeed = 0.028 + Math.random() * 0.015;
            mk.facing = Math.random() > 0.4 ? dir : (dir === 1 ? -1 : 1);
            mx = pTo.x;
            my = pTo.y;

            // Gentle vine bounce on landing
            perchVelocities[mk.fromPerch] += dir * (1.2 + Math.random() * 0.9);

            // Leave a landing heart on the hanging vine
            footstepHeartsRef.current.push({
              x: mx,
              y: my + (mk.isHanging ? 12 : -4),
              vy: -0.22,
              size: 7.2 * monkeyScaleBase,
              life: 0,
              maxLife: 120,
              color: '#F4A9BA',
            });
            for (let s = 0; s < 3; s++) {
              sparksRef.current.push({
                x: mx,
                y: my,
                vx: (Math.random() - 0.5) * 1.1,
                vy: -0.35 - Math.random() * 0.5,
                life: 0,
                maxLife: 34,
                size: 1.5,
                color: '#F7D794',
              });
            }
          } else {
            const p = mk.jumpProgress;
            const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
            mx = pFrom.x + (pTo.x - pFrom.x) * ease;
            const linearY = pFrom.y + (pTo.y - pFrom.y) * ease;
            my = linearY - Math.sin(p * Math.PI) * mk.arcHeight;
          }
        } else {
          mk.waitFrames -= dt;
          // Occasionally glance the other way calmly while resting
          if (mk.waitFrames > 138 && mk.waitFrames <= 140 && Math.random() > 0.45) {
            mk.facing = mk.facing === 1 ? -1 : 1;
          }
          if (mk.waitFrames <= 0) {
            // Randomly pick next perch (local vine hop or occasional leap across)
            const candidates = [0, 1, 2, 3, 4, 5].filter((idx) => idx !== mk.fromPerch);
            const nextPerch = candidates[Math.floor(Math.random() * candidates.length)];
            mk.toPerch = nextPerch;
            const pTarget = perches[nextPerch];
            const distRatio = Math.abs(pTarget.x - pFrom.x) / Math.max(1, width);

            mk.jumpSpeed =
              distRatio > 0.4
                ? 0.011 + Math.random() * 0.004
                : 0.016 + Math.random() * 0.007;
            mk.arcHeight =
              distRatio > 0.4
                ? (width < 640 ? 40 : 58) + Math.random() * 14
                : 16 + Math.random() * 20;
            mk.isJumping = true;
            mk.jumpProgress = 0;

            // Push off the vine softly
            const pushDir = pTarget.x >= pFrom.x ? -1 : 1;
            perchVelocities[mk.fromPerch] += pushDir * (1.3 + Math.random() * 0.9);

            // Leave a takeoff heart right as the baby monkey jumps
            footstepHeartsRef.current.push({
              x: pFrom.x,
              y: pFrom.y + (mk.isHanging ? 12 : -4),
              vy: -0.22,
              size: 6.4 * monkeyScaleBase,
              life: 0,
              maxLife: 115,
              color: '#F7D794',
            });
          }
        }

        drawBabyMonkey(
          ctx,
          mx,
          my,
          dir,
          mk.scale * monkeyScaleBase,
          mk.isJumping,
          mk.isHanging,
          mk.jumpProgress,
          mk.idlePhase,
          animalAlpha * 0.85
        );
      }

      // Heart-shaped footsteps left behind by running animals
      for (let i = footstepHeartsRef.current.length - 1; i >= 0; i--) {
        const fh = footstepHeartsRef.current[i];
        fh.life += 1.15 * dt;
        fh.y += fh.vy * 1.15 * dt;
        if (fh.life >= fh.maxLife) {
          footstepHeartsRef.current.splice(i, 1);
          continue;
        }
        const p = fh.life / fh.maxLife;
        const alpha = p < 0.12 ? (p / 0.12) * 0.85 : (1 - p) * 0.85;
        const [fhr, fhg, fhb] = hexToRgb(fh.color);
        const fhSize = fh.size * (0.9 + p * 0.25);
        ctx.fillStyle = `rgba(${fhr}, ${fhg}, ${fhb}, ${(alpha * 0.22).toFixed(3)})`;
        drawHeartPath(ctx, fh.x, fh.y - fhSize * 0.65, fhSize * 1.35);
        ctx.fill();
        ctx.fillStyle = `rgba(${fhr}, ${fhg}, ${fhb}, ${alpha.toFixed(3)})`;
        drawHeartPath(ctx, fh.x, fh.y - fhSize / 2, fhSize);
        ctx.fill();
      }

      // Persistent twinkling heart-stars placed by her taps
      for (const ph of placedHeartsRef.current) {
        const px = ph.nx * width;
        const py = ph.ny * height;
        const pulse = 0.52 + 0.48 * Math.sin(t * 2.4 + ph.phase);
        const alpha = 0.32 + pulse * 0.48 + energy.overall * 0.2;
        const [phr, phg, phb] = hexToRgb(ph.color);
        const phSize = ph.size * (0.9 + pulse * 0.16);
        ctx.fillStyle = `rgba(${phr}, ${phg}, ${phb}, ${Math.min(0.3, alpha * 0.28).toFixed(3)})`;
        drawHeartPath(ctx, px, py - phSize * 0.72, phSize * 1.45);
        ctx.fill();
        ctx.fillStyle = `rgba(${phr}, ${phg}, ${phb}, ${Math.min(0.95, alpha).toFixed(3)})`;
        drawHeartPath(ctx, px, py - phSize / 2, phSize);
        ctx.fill();
      }

      // Expanding glowing heart-shaped pulse outlines
      for (let i = heartWavesRef.current.length - 1; i >= 0; i--) {
        const hw = heartWavesRef.current[i];
        hw.size += 2.7 * dt;
        hw.alpha *= Math.pow(0.925, dt);
        if (hw.alpha < 0.025) {
          heartWavesRef.current.splice(i, 1);
          continue;
        }
        const [hwr, hwg, hwb] = hexToRgb(hw.color);
        ctx.strokeStyle = `rgba(${hwr}, ${hwg}, ${hwb}, ${hw.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.4;
        drawHeartPath(ctx, hw.x, hw.y - hw.size / 2, hw.size);
        ctx.stroke();
      }

      // Whispered cursive words rising from her taps
      if (whispersRef.current.length > 0) {
        ctx.font = '600 17px "Noto Sans Tamil", Caveat, cursive';
        ctx.textAlign = 'center';
        for (let i = whispersRef.current.length - 1; i >= 0; i--) {
          const w = whispersRef.current[i];
          w.life += 1.2 * dt;
          w.y -= 0.85 * dt;
          if (w.life >= w.maxLife) {
            whispersRef.current.splice(i, 1);
            continue;
          }
          const p = w.life / w.maxLife;
          const alpha = p < 0.2 ? (p / 0.2) * 0.9 : (1 - p) * 0.9;
          ctx.fillStyle = `rgba(252, 227, 236, ${alpha.toFixed(3)})`;
          ctx.fillText(w.text, w.x, w.y);
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, [energyRef]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-10"
      aria-hidden="true"
    />
  );
};
