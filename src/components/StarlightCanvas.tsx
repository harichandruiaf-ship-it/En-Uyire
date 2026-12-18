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

interface GrandHeartEffect {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  vowText: string;
}

const GRAND_HEART_VOWS = [
  'My Heart Beats For You ♥',
  'En Uyire · Lakshu ♥',
  'Love You, தங்கம் ♥',
  'Every Beat Is Yours ♥',
];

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

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.closePath();
}

export const StarlightCanvas: React.FC<StarlightCanvasProps> = ({
  act,
  isPlaying,
  energyRef,
  heartBurstSignal,
  burstPoint,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const actRef = useRef<ActId>(act);
  const isPlayingRef = useRef<boolean>(isPlaying);
  const sparksRef = useRef<TrailSpark[]>([]);
  const heartWavesRef = useRef<HeartPulseWave[]>([]);
  const heartsRef = useRef<FloatingHeart[]>([]);
  const placedHeartsRef = useRef<PlacedHeartStar[]>([]);
  const whispersRef = useRef<FloatingWhisper[]>([]);
  const footstepHeartsRef = useRef<FootstepHeart[]>([]);
  const grandHeartsRef = useRef<GrandHeartEffect[]>([]);
  const grandVowIdxRef = useRef(0);
  const whisperDeckRef = useRef<number[]>(createShuffledIndices(TAP_WHISPERS.length));
  const lastWhisperIdxRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    actRef.current = act;
  }, [act]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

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

    const numHearts = large ? 12 : 6;
    const spread = large ? Math.min(w * 0.55, 220) : 44;
    for (let i = 0; i < numHearts; i++) {
      heartsRef.current.push({
        x: cx + (Math.random() - 0.5) * spread,
        y: cy + (Math.random() - 0.5) * (large ? 70 : 18),
        vx: (Math.random() - 0.5) * 0.75,
        vy: -1.15 - Math.random() * 1.35,
        size: (large ? 11 : 10) + Math.random() * 11,
        life: 0,
        maxLife: 80 + Math.random() * 35,
        swayPhase: Math.random() * Math.PI * 2,
        color: i % 3 === 0 ? '#F7D794' : '#F4A9BA',
      });
    }

    if (sparksRef.current.length > 260) {
      sparksRef.current.splice(0, sparksRef.current.length - 260);
    }
    if (heartsRef.current.length > 80) {
      heartsRef.current.splice(0, heartsRef.current.length - 80);
    }
  };

  const spawnGrandCenterHeart = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const cx = w / 2;
    const cy = h * 0.47;
    const vowText = GRAND_HEART_VOWS[grandVowIdxRef.current % GRAND_HEART_VOWS.length];
    grandVowIdxRef.current += 1;

    grandHeartsRef.current.push({
      x: cx,
      y: cy,
      life: 0,
      maxLife: 112,
      vowText,
    });
    if (grandHeartsRef.current.length > 3) {
      grandHeartsRef.current.shift();
    }

    // Swirling spiral sparks & rising mini-hearts around the grand center bloom
    const numSpiral = 28;
    for (let i = 0; i < numSpiral; i++) {
      const angle = (i / numSpiral) * Math.PI * 2;
      const speed = 1.6 + (i % 3) * 0.65;
      sparksRef.current.push({
        x: cx + Math.cos(angle) * 26,
        y: cy + Math.sin(angle) * 26,
        vx: Math.cos(angle + 0.45) * speed,
        vy: Math.sin(angle + 0.45) * speed - 0.35,
        life: 0,
        maxLife: 62 + Math.random() * 26,
        size: 1.8 + Math.random() * 1.8,
        color: i % 2 === 0 ? '#F7D794' : '#F4A9BA',
      });
    }

    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2;
      heartsRef.current.push({
        x: cx + Math.cos(angle) * 48,
        y: cy + Math.sin(angle) * 32,
        vx: Math.cos(angle) * 0.55,
        vy: -1.1 - Math.random() * 1.1,
        size: 11 + Math.random() * 9,
        life: 0,
        maxLife: 92 + Math.random() * 28,
        swayPhase: Math.random() * Math.PI * 2,
        color: i % 2 === 0 ? '#F7D794' : '#F4A9BA',
      });
    }
  };

  useEffect(() => {
    if (heartBurstSignal === 0) return;
    spawnGrandCenterHeart();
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
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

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
        scale: 0.9,
        fromPerch: 1,
        toPerch: 2,
        jumpProgress: 0,
        jumpSpeed: 0.018,
        isJumping: false,
        isHanging: true,
        waitFrames: 45,
        idlePhase: 0,
        idleSpeed: 0.075,
        arcHeight: 42,
        facing: 1,
      },
      {
        id: 'monkey-2',
        scale: 0.76,
        fromPerch: 4,
        toPerch: 3,
        jumpProgress: 0,
        jumpSpeed: 0.022,
        isJumping: false,
        isHanging: false,
        waitFrames: 95,
        idlePhase: 2.4,
        idleSpeed: 0.092,
        arcHeight: 48,
        facing: -1,
      },
    ];

    let rafId = 0;

    const render = (timeMs: number) => {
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
        const boost = 1 + energy.overall * 1.4;
        star.x += star.vx * boost;
        star.y += star.vy * boost;

        if (star.y < -20) {
          star.y = height + 20;
          star.x = Math.random() * width;
        }
        if (star.x < -20) star.x = width + 20;
        if (star.x > width + 20) star.x = -20;

        const twinkle = 0.55 + 0.45 * Math.sin(t * 1.8 + star.phase);
        const alpha =
          star.alpha *
          twinkle *
          (star.isBokeh ? 0.26 + energy.bass * 0.35 : 0.75 + energy.treble * 0.35);

        if (star.isBokeh) {
          const grad = ctx.createRadialGradient(
            star.x,
            star.y,
            0,
            star.x,
            star.y,
            star.radius * (1 + energy.bass * 0.5)
          );
          grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha})`);
          grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.radius * (1 + energy.bass * 0.5), 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${Math.min(1, alpha)})`;
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Drifting soft rose-gold & sakura petals
      for (const petal of petals) {
        petal.x += petal.vx + Math.sin(t * 0.9 + petal.swayPhase) * 0.28;
        petal.y += petal.vy * (1 + energy.overall * 0.4);
        petal.angle += petal.spin;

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
        sp.life += 1;
        sp.x += sp.vx;
        sp.y += sp.vy;
        if (sp.life >= sp.maxLife) {
          sparksRef.current.splice(i, 1);
          continue;
        }
        const progress = sp.life / sp.maxLife;
        const alpha = (1 - progress) * 0.88;
        const [sr, sg, sb] = hexToRgb(sp.color);
        ctx.fillStyle = `rgba(${sr}, ${sg}, ${sb}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * (1 - progress * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }

      // Floating hearts
      for (let i = heartsRef.current.length - 1; i >= 0; i--) {
        const ht = heartsRef.current[i];
        ht.life += 1;
        ht.x += ht.vx + Math.sin(t * 2.5 + ht.swayPhase) * 0.45;
        ht.y += ht.vy;
        if (ht.life >= ht.maxLife) {
          heartsRef.current.splice(i, 1);
          continue;
        }
        const progress = ht.life / ht.maxLife;
        const alpha = progress < 0.15 ? (progress / 0.15) * 0.82 : (1 - progress) * 0.82;
        const [hr, hg, hb] = hexToRgb(ht.color);
        ctx.save();
        ctx.fillStyle = `rgba(${hr}, ${hg}, ${hb}, ${alpha})`;
        ctx.shadowColor = `rgba(${hr}, ${hg}, ${hb}, 0.5)`;
        ctx.shadowBlur = 10;
        drawHeartPath(ctx, ht.x, ht.y - ht.size / 2, ht.size * (0.9 + progress * 0.28));
        ctx.fill();
        ctx.restore();
      }

      // Celestial Deer, Elephant, Panda & Lovebird families gliding randomly across the sky
      const responsiveScale = width < 640 ? 0.72 : 1.0;
      const animalAlpha = isPlayingRef.current ? 0.44 + energy.overall * 0.14 : 0.35;

      for (const herd of herds) {
        if (herd.cooldown > 0) {
          herd.cooldown -= 1;
          continue;
        }

        const speedBoost = 1 + (isPlayingRef.current ? energy.overall * 0.3 : 0);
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
          footCooldowns[key] = (footCooldowns[key] || 0) - 1;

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
        perchVelocities[i] += -perchImpulses[i] * 0.06;
        perchVelocities[i] *= 0.92;
        perchImpulses[i] += perchVelocities[i];
      }

      const branchAlpha = isPlayingRef.current ? 0.56 + energy.overall * 0.14 : 0.45;
      const perches = drawTopSkyBranches(ctx, width, height, t, branchAlpha, perchImpulses);
      const monkeyScaleBase = width < 640 ? 0.78 : 1.0;

      for (const mk of monkeys) {
        mk.idlePhase += mk.idleSpeed;
        const pFrom = perches[mk.fromPerch] || perches[0];
        const pTo = perches[mk.toPerch] || perches[1];

        let mx = pFrom.x;
        let my = pFrom.y;
        let dir: 1 | -1 = mk.facing;

        if (mk.isJumping) {
          dir = pTo.x >= pFrom.x ? 1 : -1;
          mk.jumpProgress += mk.jumpSpeed;

          if (mk.jumpProgress >= 1) {
            mk.isJumping = false;
            mk.jumpProgress = 0;
            mk.fromPerch = mk.toPerch;
            // Randomly decide whether to hang beneath a hanging tip or perch on top
            const landedPerch = perches[mk.fromPerch];
            mk.isHanging = landedPerch?.isHangingTip ? Math.random() > 0.35 : false;
            mk.waitFrames = 32 + Math.floor(Math.random() * 115);
            mk.idleSpeed = 0.065 + Math.random() * 0.045;
            mk.facing = Math.random() > 0.4 ? dir : (dir === 1 ? -1 : 1);
            mx = pTo.x;
            my = pTo.y;

            // Gentle vine bounce on landing
            perchVelocities[mk.fromPerch] += dir * (1.8 + Math.random() * 1.4);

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
          mk.waitFrames -= 1;
          // Occasionally glance the other way while resting/hanging
          if (mk.waitFrames === 35 && Math.random() > 0.45) {
            mk.facing = mk.facing === 1 ? -1 : 1;
          }
          if (mk.waitFrames <= 0) {
            // Randomly pick next perch (local vine hop or wide leap across the sky)
            const candidates = [0, 1, 2, 3, 4, 5].filter((idx) => idx !== mk.fromPerch);
            const nextPerch = candidates[Math.floor(Math.random() * candidates.length)];
            mk.toPerch = nextPerch;
            const pTarget = perches[nextPerch];
            const distRatio = Math.abs(pTarget.x - pFrom.x) / Math.max(1, width);

            mk.jumpSpeed =
              distRatio > 0.4
                ? 0.013 + Math.random() * 0.005
                : 0.022 + Math.random() * 0.012;
            mk.arcHeight =
              distRatio > 0.4
                ? (width < 640 ? 44 : 66) + Math.random() * 18
                : 18 + Math.random() * 24;
            mk.isJumping = true;
            mk.jumpProgress = 0;

            // Push off the vine smoothly
            const pushDir = pTarget.x >= pFrom.x ? -1 : 1;
            perchVelocities[mk.fromPerch] += pushDir * (2.0 + Math.random() * 1.5);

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
          animalAlpha * 1.05
        );
      }

      // Heart-shaped footsteps left behind by running deer & elephants
      for (let i = footstepHeartsRef.current.length - 1; i >= 0; i--) {
        const fh = footstepHeartsRef.current[i];
        fh.life += 1;
        fh.y += fh.vy;
        if (fh.life >= fh.maxLife) {
          footstepHeartsRef.current.splice(i, 1);
          continue;
        }
        const p = fh.life / fh.maxLife;
        const alpha = p < 0.12 ? (p / 0.12) * 0.85 : (1 - p) * 0.85;
        const [fhr, fhg, fhb] = hexToRgb(fh.color);
        ctx.save();
        ctx.fillStyle = `rgba(${fhr}, ${fhg}, ${fhb}, ${alpha})`;
        ctx.shadowColor = `rgba(${fhr}, ${fhg}, ${fhb}, 0.6)`;
        ctx.shadowBlur = 8;
        drawHeartPath(ctx, fh.x, fh.y - fh.size / 2, fh.size * (0.9 + p * 0.25));
        ctx.fill();
        ctx.restore();
      }

      // Persistent twinkling heart-stars placed by her taps
      for (const ph of placedHeartsRef.current) {
        const px = ph.nx * width;
        const py = ph.ny * height;
        const pulse = 0.52 + 0.48 * Math.sin(t * 2.4 + ph.phase);
        const alpha = 0.32 + pulse * 0.48 + energy.overall * 0.2;
        const [phr, phg, phb] = hexToRgb(ph.color);
        ctx.save();
        ctx.fillStyle = `rgba(${phr}, ${phg}, ${phb}, ${Math.min(0.95, alpha)})`;
        ctx.shadowColor = `rgba(${phr}, ${phg}, ${phb}, 0.65)`;
        ctx.shadowBlur = 10 + pulse * 6;
        drawHeartPath(ctx, px, py - ph.size / 2, ph.size * (0.9 + pulse * 0.16));
        ctx.fill();
        ctx.restore();
      }

      // Expanding glowing heart-shaped pulse outlines (replaces circular waves!)
      for (let i = heartWavesRef.current.length - 1; i >= 0; i--) {
        const hw = heartWavesRef.current[i];
        hw.size += 2.3;
        hw.alpha *= 0.935;
        if (hw.alpha < 0.025) {
          heartWavesRef.current.splice(i, 1);
          continue;
        }
        const [hwr, hwg, hwb] = hexToRgb(hw.color);
        ctx.save();
        ctx.strokeStyle = `rgba(${hwr}, ${hwg}, ${hwb}, ${hw.alpha})`;
        ctx.lineWidth = 1.4;
        ctx.shadowColor = `rgba(${hwr}, ${hwg}, ${hwb}, 0.4)`;
        ctx.shadowBlur = 8;
        drawHeartPath(ctx, hw.x, hw.y - hw.size / 2, hw.size);
        ctx.stroke();
        ctx.restore();
      }

      // Grand Center Heart Bloom (triggers every 3rd click + special moments)
      for (let i = grandHeartsRef.current.length - 1; i >= 0; i--) {
        const gh = grandHeartsRef.current[i];
        gh.life += 1;
        if (gh.life >= gh.maxLife) {
          grandHeartsRef.current.splice(i, 1);
          continue;
        }
        const p = gh.life / gh.maxLife;

        // Genuine double "lub-dub" cardiac pulse envelope
        let beatScale = 1;
        if (p < 0.14) {
          beatScale = 0.35 + (p / 0.14) * 0.82; // 1st beat up
        } else if (p < 0.24) {
          beatScale = 1.17 - ((p - 0.14) / 0.1) * 0.22; // dip
        } else if (p < 0.38) {
          beatScale = 0.95 + ((p - 0.24) / 0.14) * 0.35; // 2nd stronger beat
        } else {
          beatScale = 1.3 + (p - 0.38) * 0.28; // gentle bloom outward
        }

        const fade = p < 0.12 ? p / 0.12 : p > 0.65 ? Math.max(0, (1 - p) / 0.35) : 1;
        const baseHeartSize = (width < 640 ? 112 : 148) * beatScale;

        // 1. Soft wide rose-gold radial halo behind the grand heart
        const haloRadius = baseHeartSize * 1.45;
        const halo = ctx.createRadialGradient(gh.x, gh.y, 10, gh.x, gh.y, haloRadius);
        halo.addColorStop(0, `rgba(244, 169, 186, ${0.34 * fade})`);
        halo.addColorStop(0.5, `rgba(247, 215, 148, ${0.14 * fade})`);
        halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(gh.x, gh.y, haloRadius, 0, Math.PI * 2);
        ctx.fill();

        // 2. Triple staggered concentric expanding heart rings
        const ringDelays = [0, 0.12, 0.24];
        const ringColors = [
          [247, 215, 148],
          [244, 169, 186],
          [224, 195, 252],
        ];
        for (let rIdx = 0; rIdx < ringDelays.length; rIdx++) {
          const rp = p - ringDelays[rIdx];
          if (rp > 0 && rp < 0.85) {
            const rAlpha = (1 - rp / 0.85) * 0.68;
            const rSize = (width < 640 ? 74 : 96) + rp * (width < 640 ? 185 : 240);
            const [rr, rg, rb] = ringColors[rIdx];
            ctx.save();
            ctx.strokeStyle = `rgba(${rr}, ${rg}, ${rb}, ${rAlpha})`;
            ctx.lineWidth = 2.1 - rp * 1.2;
            ctx.shadowColor = `rgba(${rr}, ${rg}, ${rb}, 0.55)`;
            ctx.shadowBlur = 12;
            drawHeartPath(ctx, gh.x, gh.y - rSize / 2, rSize);
            ctx.stroke();
            ctx.restore();
          }
        }

        // 3. Central luminous filled rose-gold heart with pearl rim
        ctx.save();
        const heartGrad = ctx.createLinearGradient(
          gh.x - baseHeartSize * 0.5,
          gh.y - baseHeartSize * 0.5,
          gh.x + baseHeartSize * 0.5,
          gh.y + baseHeartSize * 0.5
        );
        heartGrad.addColorStop(0, `rgba(244, 169, 186, ${0.42 * fade})`);
        heartGrad.addColorStop(0.55, `rgba(232, 184, 109, ${0.32 * fade})`);
        heartGrad.addColorStop(1, `rgba(252, 227, 236, ${0.38 * fade})`);
        ctx.fillStyle = heartGrad;
        ctx.strokeStyle = `rgba(255, 244, 248, ${0.75 * fade})`;
        ctx.lineWidth = 2.0;
        ctx.shadowColor = `rgba(244, 169, 186, ${0.75 * fade})`;
        ctx.shadowBlur = 24;
        drawHeartPath(ctx, gh.x, gh.y - baseHeartSize / 2, baseHeartSize);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // 4. Orbiting 4-point diamond star glints around the grand heart curve
        const glintScale = (baseHeartSize / 34) * 1.08;
        for (let g = 0; g < 16; g++) {
          const angle = (g / 16) * Math.PI * 2 + p * 1.4;
          const hx = 16 * Math.pow(Math.sin(angle), 3);
          const hy = -(
            13 * Math.cos(angle) -
            5 * Math.cos(2 * angle) -
            2 * Math.cos(3 * angle) -
            Math.cos(4 * angle)
          );
          const gx = gh.x + hx * glintScale;
          const gy = gh.y + hy * glintScale;
          const glintRadius = (g % 2 === 0 ? 5.5 : 3.6) * (0.7 + 0.5 * Math.sin(p * 12 + g));
          ctx.save();
          ctx.fillStyle =
            g % 2 === 0
              ? `rgba(255, 248, 238, ${0.9 * fade})`
              : `rgba(247, 215, 148, ${0.88 * fade})`;
          ctx.shadowColor = 'rgba(247, 215, 148, 0.8)';
          ctx.shadowBlur = 10;
          drawFourPointStar(ctx, gx, gy, glintRadius);
          ctx.fill();
          ctx.restore();
        }

        // 5. Glowing romantic vow shimmer inside the grand heart bloom
        ctx.save();
        ctx.font = `600 ${width < 640 ? 22 : 28}px "Noto Sans Tamil", Caveat, cursive`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = `rgba(255, 247, 250, ${0.96 * fade})`;
        ctx.shadowColor = 'rgba(244, 169, 186, 0.85)';
        ctx.shadowBlur = 14;
        ctx.fillText(gh.vowText, gh.x, gh.y - 4);
        ctx.restore();
      }

      // Whispered cursive words rising from her taps
      for (let i = whispersRef.current.length - 1; i >= 0; i--) {
        const w = whispersRef.current[i];
        w.life += 1;
        w.y -= 0.72;
        if (w.life >= w.maxLife) {
          whispersRef.current.splice(i, 1);
          continue;
        }
        const p = w.life / w.maxLife;
        const alpha = p < 0.2 ? (p / 0.2) * 0.9 : (1 - p) * 0.9;
        ctx.save();
        ctx.font = '600 17px "Noto Sans Tamil", Caveat, cursive';
        ctx.textAlign = 'center';
        ctx.fillStyle = `rgba(252, 227, 236, ${alpha})`;
        ctx.shadowColor = 'rgba(244, 169, 186, 0.55)';
        ctx.shadowBlur = 8;
        ctx.fillText(w.text, w.x, w.y);
        ctx.restore();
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
