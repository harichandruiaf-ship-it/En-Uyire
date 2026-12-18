export type SkyAnimalKind = 'elephant' | 'deer' | 'panda' | 'lovebird';

export interface FootPoint {
  x: number;
  y: number;
}

export interface SkyAnimalMember {
  kind: SkyAnimalKind;
  isBaby: boolean;
  scale: number;
  phaseOffset: number;
  followDist: number;
  followYOffset: number;
}

export interface SkyHerd {
  id: string;
  direction: 1 | -1;
  progress: number; // -0.2 to 1.2 across screen width
  speed: number;
  startYRatio: number;
  endYRatio: number;
  arcAmplitude: number;
  arcFreq: number;
  stridePhase: number;
  strideSpeed: number;
  cooldown: number;
  members: SkyAnimalMember[];
}

function drawLimb(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  kneeX: number,
  kneeY: number,
  footX: number,
  footY: number,
  upperWidth: number,
  lowerWidth: number
) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = upperWidth;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(kneeX, kneeY);
  ctx.stroke();

  ctx.lineWidth = lowerWidth;
  ctx.beginPath();
  ctx.moveTo(kneeX, kneeY);
  ctx.lineTo(footX, footY);
  ctx.stroke();
}

/**
 * Draws an articulated trotting elephant (or baby calf) facing +X,
 * returning world-space foot coordinates whenever a foot plants.
 */
export function drawArticulatedElephant(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  direction: 1 | -1,
  scale: number,
  phase: number,
  isBaby: boolean,
  alpha: number,
  tilt = 0
): FootPoint[] {
  const plantedFeet: FootPoint[] = [];

  const bodyBob = Math.sin(phase * 2) * 1.6;
  const trunkSwing = Math.sin(phase + 0.4) * (isBaby ? 5.5 : 3.5);
  const trunkCurl = Math.cos(phase * 0.9) * (isBaby ? 4 : 2.5);
  const earFlap = Math.sin(phase * 1.5) * 2.5;
  const tailSwing = Math.sin(phase * 2 + 0.8) * 3;

  const legSpecs = [
    { hipX: -18, hipY: 3, offset: 0, isFar: true },
    { hipX: 11, hipY: 3, offset: Math.PI * 0.55, isFar: true },
    { hipX: -14, hipY: 4, offset: Math.PI, isFar: false },
    { hipX: 15, hipY: 4, offset: Math.PI * 1.55, isFar: false },
  ];

  const computeLeg = (hipX: number, hipY: number, offset: number) => {
    const p = phase + offset;
    const strideX = Math.sin(p) * 8.5;
    const lift = Math.max(0, -Math.cos(p)) * 7.5;
    const kneeX = hipX + strideX * 0.55 + (hipX > 0 ? 1.5 : -1);
    const kneeY = hipY + 9.5 - lift * 0.55;
    const footX = hipX + strideX;
    const footY = 22 - lift;
    const isPlanted = lift < 0.7 && Math.sin(p) < 0.25;
    return { kneeX, kneeY, footX, footY, isPlanted };
  };

  ctx.save();
  ctx.translate(cx, cy + bodyBob * scale);
  ctx.scale(direction * scale, scale);
  ctx.rotate(tilt);

  const farColor = `rgba(232, 184, 109, ${alpha * 0.65})`;
  const nearColor = `rgba(247, 215, 148, ${alpha})`;
  const earColor = `rgba(244, 169, 186, ${alpha * 0.92})`;

  ctx.shadowColor = `rgba(244, 169, 186, ${alpha * 0.55})`;
  ctx.shadowBlur = 14;

  // Far legs
  ctx.strokeStyle = farColor;
  for (const leg of legSpecs.filter((l) => l.isFar)) {
    const pos = computeLeg(leg.hipX, leg.hipY, leg.offset);
    drawLimb(ctx, leg.hipX, leg.hipY, pos.kneeX, pos.kneeY, pos.footX, pos.footY, 6.2, 5.2);
    if (pos.isPlanted) {
      plantedFeet.push({
        x: cx + direction * pos.footX * scale,
        y: cy + (bodyBob + pos.footY) * scale,
      });
    }
  }

  // Tail
  ctx.strokeStyle = nearColor;
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-25, -4);
  ctx.quadraticCurveTo(-31, 1, -32, 7 + tailSwing);
  ctx.stroke();

  // Body & Head Silhouette
  const bodyGrad = ctx.createLinearGradient(-28, -24, 34, 14);
  bodyGrad.addColorStop(0, `rgba(244, 169, 186, ${alpha * 0.92})`);
  bodyGrad.addColorStop(0.55, `rgba(247, 215, 148, ${alpha})`);
  bodyGrad.addColorStop(1, `rgba(252, 227, 236, ${alpha * 0.95})`);
  ctx.fillStyle = bodyGrad;

  ctx.beginPath();
  ctx.moveTo(-25, -4);
  ctx.bezierCurveTo(-24, -20, -6, -24, 11, -18);
  ctx.bezierCurveTo(17, -23, 27, -23, 30, -13);
  ctx.bezierCurveTo(34, -4, 34 + trunkSwing * 0.6, 5, 39 + trunkSwing, 8 - trunkCurl);
  ctx.bezierCurveTo(42 + trunkSwing, 10 - trunkCurl, 37 + trunkSwing * 0.7, 13 - trunkCurl * 0.5, 33 + trunkSwing * 0.5, 9);
  ctx.bezierCurveTo(29, 3, 29, -4, 24, -3);
  ctx.bezierCurveTo(22, 4, 19, 8, 13, 8);
  ctx.bezierCurveTo(2, 10, -14, 9, -22, 5);
  ctx.bezierCurveTo(-26, 2, -26, -1, -25, -4);
  ctx.closePath();
  ctx.fill();

  if (!isBaby) {
    ctx.strokeStyle = `rgba(255, 248, 238, ${alpha * 0.9})`;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(27, -4);
    ctx.quadraticCurveTo(34, -1, 37, -5);
    ctx.stroke();
  }

  // Near legs
  ctx.strokeStyle = nearColor;
  for (const leg of legSpecs.filter((l) => !l.isFar)) {
    const pos = computeLeg(leg.hipX, leg.hipY, leg.offset);
    drawLimb(ctx, leg.hipX, leg.hipY, pos.kneeX, pos.kneeY, pos.footX, pos.footY, 6.6, 5.5);
    if (pos.isPlanted) {
      plantedFeet.push({
        x: cx + direction * pos.footX * scale,
        y: cy + (bodyBob + pos.footY) * scale,
      });
    }
  }

  // Expressive curved ear
  ctx.fillStyle = earColor;
  ctx.beginPath();
  ctx.moveTo(16, -15);
  ctx.bezierCurveTo(6 - earFlap * 0.4, -19, 2 - earFlap, -7, 8 - earFlap * 0.4, -1);
  ctx.bezierCurveTo(14, 2, 20, -4, 19, -12);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
  return plantedFeet;
}

/**
 * Draws a graceful bounding deer (or baby fawn) facing +X,
 * returning world-space hoof coordinates whenever a hoof touches down.
 */
export function drawArticulatedDeer(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  direction: 1 | -1,
  scale: number,
  phase: number,
  isBaby: boolean,
  alpha: number,
  tilt = 0
): FootPoint[] {
  const plantedFeet: FootPoint[] = [];

  const leapArc = -Math.abs(Math.sin(phase)) * (isBaby ? 7.5 : 6.0);
  const pitch = Math.cos(phase) * 0.08 + tilt;
  const headBob = Math.sin(phase + 0.5) * 1.8;
  const tailBob = Math.sin(phase * 2) * 2.2;

  const legSpecs = [
    { hipX: -17, hipY: 1, offset: 0.25, isHind: true, isFar: true },
    { hipX: 13, hipY: 1, offset: Math.PI + 0.25, isHind: false, isFar: true },
    { hipX: -15, hipY: 2, offset: 0, isHind: true, isFar: false },
    { hipX: 15, hipY: 2, offset: Math.PI, isHind: false, isFar: false },
  ];

  const computeDeerLeg = (hipX: number, hipY: number, offset: number, isHind: boolean) => {
    const p = phase + offset;
    const swing = Math.sin(p) * 12;
    const lift = Math.max(0, -Math.cos(p)) * 9;
    const kneeX = hipX + swing * 0.45 + (isHind ? -3.5 : 4);
    const kneeY = hipY + 9 - lift * 0.45;
    const footX = hipX + swing;
    const footY = 22 - lift;
    const isPlanted = lift < 0.85 && Math.sin(p) < 0.2;
    return { kneeX, kneeY, footX, footY, isPlanted };
  };

  ctx.save();
  ctx.translate(cx, cy + leapArc * scale);
  ctx.scale(direction * scale, scale);
  ctx.rotate(pitch);

  const farColor = `rgba(244, 169, 186, ${alpha * 0.62})`;
  const nearColor = `rgba(252, 227, 236, ${alpha * 0.96})`;

  ctx.shadowColor = `rgba(244, 169, 186, ${alpha * 0.6})`;
  ctx.shadowBlur = 13;

  // Far legs
  ctx.strokeStyle = farColor;
  for (const leg of legSpecs.filter((l) => l.isFar)) {
    const pos = computeDeerLeg(leg.hipX, leg.hipY, leg.offset, leg.isHind);
    drawLimb(ctx, leg.hipX, leg.hipY, pos.kneeX, pos.kneeY, pos.footX, pos.footY, 2.9, 1.9);
    if (pos.isPlanted) {
      plantedFeet.push({
        x: cx + direction * pos.footX * scale,
        y: cy + (leapArc + pos.footY) * scale,
      });
    }
  }

  const bodyGrad = ctx.createLinearGradient(-22, -26, 32, 8);
  bodyGrad.addColorStop(0, `rgba(244, 169, 186, ${alpha * 0.9})`);
  bodyGrad.addColorStop(0.55, `rgba(247, 215, 148, ${alpha})`);
  bodyGrad.addColorStop(1, `rgba(255, 244, 248, ${alpha})`);
  ctx.fillStyle = bodyGrad;

  const neckLen = isBaby ? 0.82 : 1;

  ctx.beginPath();
  ctx.moveTo(-20, -4);
  ctx.bezierCurveTo(-12, -8, 2, -6, 12, -7);
  ctx.bezierCurveTo(16, -13 * neckLen, 19, -20 * neckLen, 21, -24 * neckLen + headBob);
  ctx.bezierCurveTo(24, -27 * neckLen + headBob, 31, -23 * neckLen + headBob, 34, -20 * neckLen + headBob);
  ctx.bezierCurveTo(33, -17 * neckLen + headBob, 28, -17 * neckLen + headBob, 25, -18 * neckLen + headBob);
  ctx.bezierCurveTo(23, -12 * neckLen, 20, -5, 18, 0);
  ctx.bezierCurveTo(14, 6, 3, 5, -7, 4);
  ctx.bezierCurveTo(-14, 4, -20, 2, -20, -4);
  ctx.closePath();
  ctx.fill();

  // Alert ears
  ctx.fillStyle = `rgba(244, 169, 186, ${alpha * 0.95})`;
  ctx.beginPath();
  ctx.moveTo(21, -24 * neckLen + headBob);
  ctx.quadraticCurveTo(14, -34 * neckLen + headBob, 16, -35 * neckLen + headBob);
  ctx.quadraticCurveTo(21, -31 * neckLen + headBob, 23, -25 * neckLen + headBob);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(23, -25 * neckLen + headBob);
  ctx.quadraticCurveTo(19, -35 * neckLen + headBob, 21, -36 * neckLen + headBob);
  ctx.quadraticCurveTo(24, -31 * neckLen + headBob, 25, -25 * neckLen + headBob);
  ctx.closePath();
  ctx.fill();

  // Short upright tail
  ctx.strokeStyle = nearColor;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-19, -4);
  ctx.quadraticCurveTo(-24, -8, -25, -11 + tailBob);
  ctx.stroke();

  // Near legs
  ctx.strokeStyle = nearColor;
  for (const leg of legSpecs.filter((l) => !l.isFar)) {
    const pos = computeDeerLeg(leg.hipX, leg.hipY, leg.offset, leg.isHind);
    drawLimb(ctx, leg.hipX, leg.hipY, pos.kneeX, pos.kneeY, pos.footX, pos.footY, 3.2, 2.0);
    if (pos.isPlanted) {
      plantedFeet.push({
        x: cx + direction * pos.footX * scale,
        y: cy + (leapArc + pos.footY) * scale,
      });
    }
  }

  ctx.restore();
  return plantedFeet;
}

/**
 * Draws an adorable trotting Panda (or Baby Panda) facing +X,
 * returning world-space paw coordinates whenever a paw plants.
 */
export function drawArticulatedPanda(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  direction: 1 | -1,
  scale: number,
  phase: number,
  isBaby: boolean,
  alpha: number,
  tilt = 0
): FootPoint[] {
  const plantedFeet: FootPoint[] = [];

  const waddleBob = Math.abs(Math.sin(phase)) * (isBaby ? -3.4 : -2.4);
  const headNod = Math.sin(phase + 0.3) * 1.5;

  const legSpecs = [
    { hipX: -12, hipY: 4, offset: 0, isFar: true },
    { hipX: 11, hipY: 4, offset: Math.PI * 0.7, isFar: true },
    { hipX: -10, hipY: 5, offset: Math.PI, isFar: false },
    { hipX: 13, hipY: 5, offset: Math.PI * 1.7, isFar: false },
  ];

  const computePaw = (hipX: number, hipY: number, offset: number) => {
    const p = phase + offset;
    const swing = Math.sin(p) * 7.5;
    const lift = Math.max(0, -Math.cos(p)) * 6.5;
    const kneeX = hipX + swing * 0.5;
    const kneeY = hipY + 7 - lift * 0.45;
    const footX = hipX + swing;
    const footY = 18 - lift;
    const isPlanted = lift < 0.75 && Math.sin(p) < 0.25;
    return { kneeX, kneeY, footX, footY, isPlanted };
  };

  ctx.save();
  ctx.translate(cx, cy + waddleBob * scale);
  ctx.scale(direction * scale, scale);
  ctx.rotate(tilt);

  const darkPatch = `rgba(38, 22, 48, ${Math.min(0.9, alpha * 1.35)})`;
  const farPaw = `rgba(48, 28, 60, ${alpha * 0.9})`;

  ctx.shadowColor = `rgba(244, 169, 186, ${alpha * 0.65})`;
  ctx.shadowBlur = 14;

  // Far dark panda limbs
  ctx.strokeStyle = farPaw;
  for (const leg of legSpecs.filter((l) => l.isFar)) {
    const pos = computePaw(leg.hipX, leg.hipY, leg.offset);
    drawLimb(ctx, leg.hipX, leg.hipY, pos.kneeX, pos.kneeY, pos.footX, pos.footY, 6.4, 5.4);
    if (pos.isPlanted) {
      plantedFeet.push({
        x: cx + direction * pos.footX * scale,
        y: cy + (waddleBob + pos.footY) * scale,
      });
    }
  }

  // Plump ivory-blush torso
  const bodyGrad = ctx.createLinearGradient(-22, -16, 24, 12);
  bodyGrad.addColorStop(0, `rgba(255, 244, 248, ${alpha * 0.98})`);
  bodyGrad.addColorStop(0.6, `rgba(249, 216, 224, ${alpha * 0.95})`);
  bodyGrad.addColorStop(1, `rgba(247, 215, 148, ${alpha * 0.92})`);
  ctx.fillStyle = bodyGrad;

  ctx.beginPath();
  ctx.ellipse(-2, 0, 20, 13.5, -0.05, 0, Math.PI * 2);
  ctx.fill();

  // Signature dark shoulder band
  ctx.fillStyle = darkPatch;
  ctx.beginPath();
  ctx.ellipse(9, -1, 7, 11.5, 0.22, 0, Math.PI * 2);
  ctx.fill();

  // Cute round tail puff
  ctx.fillStyle = `rgba(255, 244, 248, ${alpha * 0.95})`;
  ctx.beginPath();
  ctx.arc(-21, -2, 3.6, 0, Math.PI * 2);
  ctx.fill();

  // Round Panda Head
  const hx = 18;
  const hy = -10 + headNod;
  ctx.fillStyle = `rgba(255, 245, 249, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(hx, hy, isBaby ? 13 : 12, isBaby ? 11.5 : 10.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Signature dark round panda ears
  ctx.fillStyle = darkPatch;
  ctx.beginPath();
  ctx.arc(hx - 6, hy - 10, 4.4, 0, Math.PI * 2);
  ctx.arc(hx + 5, hy - 10, 4.2, 0, Math.PI * 2);
  ctx.fill();

  // Cute dark eye patch & nose
  ctx.beginPath();
  ctx.ellipse(hx + 5.5, hy - 1.5, 3.2, 2.4, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(hx + 11, hy + 1.5, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Near dark panda limbs
  ctx.strokeStyle = darkPatch;
  for (const leg of legSpecs.filter((l) => !l.isFar)) {
    const pos = computePaw(leg.hipX, leg.hipY, leg.offset);
    drawLimb(ctx, leg.hipX, leg.hipY, pos.kneeX, pos.kneeY, pos.footX, pos.footY, 6.8, 5.6);
    if (pos.isPlanted) {
      plantedFeet.push({
        x: cx + direction * pos.footX * scale,
        y: cy + (waddleBob + pos.footY) * scale,
      });
    }
  }

  ctx.restore();
  return plantedFeet;
}

/**
 * Draws a graceful glowing lovebird flying through the starlight facing +X.
 */
export function drawSkyLovebird(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  direction: 1 | -1,
  scale: number,
  phase: number,
  alpha: number,
  tilt = 0
): FootPoint | null {
  const wingFlap = Math.sin(phase) * 13;
  const glideBob = Math.sin(phase) * 2.5;

  ctx.save();
  ctx.translate(cx, cy + glideBob * scale);
  ctx.scale(direction * scale, scale);
  ctx.rotate(tilt);

  ctx.shadowColor = `rgba(244, 169, 186, ${alpha * 0.7})`;
  ctx.shadowBlur = 12;

  // Back wing
  ctx.fillStyle = `rgba(247, 215, 148, ${alpha * 0.72})`;
  ctx.beginPath();
  ctx.moveTo(-2, -1);
  ctx.quadraticCurveTo(-8, -14 - wingFlap * 0.75, -18, -8 - wingFlap * 0.55);
  ctx.quadraticCurveTo(-10, -2, -2, 1);
  ctx.closePath();
  ctx.fill();

  // Sleek bird body & tail
  const birdGrad = ctx.createLinearGradient(-16, -6, 14, 6);
  birdGrad.addColorStop(0, `rgba(244, 169, 186, ${alpha * 0.95})`);
  birdGrad.addColorStop(1, `rgba(255, 244, 248, ${alpha})`);
  ctx.fillStyle = birdGrad;

  ctx.beginPath();
  ctx.moveTo(-18, 2);
  ctx.quadraticCurveTo(-8, -4, 4, -4);
  ctx.quadraticCurveTo(10, -6, 13, -2);
  ctx.lineTo(17, -1);
  ctx.lineTo(13, 1);
  ctx.quadraticCurveTo(8, 5, -4, 4);
  ctx.quadraticCurveTo(-12, 4, -18, 2);
  ctx.closePath();
  ctx.fill();

  // Near sweeping wing
  ctx.fillStyle = `rgba(252, 227, 236, ${alpha * 0.94})`;
  ctx.beginPath();
  ctx.moveTo(1, 0);
  ctx.quadraticCurveTo(-5, -16 - wingFlap, -16, -10 - wingFlap * 0.8);
  ctx.quadraticCurveTo(-8, -1, 1, 2);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  if (Math.sin(phase) > 0.88) {
    return { x: cx - direction * 12 * scale, y: cy + (glideBob + 4) * scale };
  }
  return null;
}

export interface BranchPerch {
  x: number;
  y: number;
}

export interface SkyMonkey {
  id: string;
  scale: number;
  fromPerch: number;
  toPerch: number;
  jumpProgress: number; // 0..1 when leaping
  isJumping: boolean;
  waitFrames: number;
  idlePhase: number;
  arcHeight: number;
}

/**
 * Draws delicate, moonlit blossom branches (kilai) framing the top left and top right sky,
 * returning perch coordinates where baby monkeys rest, swing, and leap.
 */
export function drawTopSkyBranches(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  alpha: number
): BranchPerch[] {
  const swayL = Math.sin(timeSec * 0.75) * 2.5;
  const swayR = Math.cos(timeSec * 0.68) * 2.5;

  const baseTopL = Math.max(68, height * 0.088);
  const baseTopR = Math.max(76, height * 0.105);
  const span = width < 640 ? width * 0.28 : Math.min(width * 0.24, 290);

  const lTipX = span;
  const lTipY = baseTopL + 16 + swayL;
  const lMidX = span * 0.52;
  const lMidY = baseTopL + 5 + swayL * 0.5;

  const rTipX = width - span;
  const rTipY = baseTopR + 14 + swayR;
  const rMidX = width - span * 0.5;
  const rMidY = baseTopR + 4 + swayR * 0.5;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const branchColor = `rgba(186, 134, 168, ${alpha * 0.72})`;
  const highlightColor = `rgba(244, 169, 186, ${alpha * 0.5})`;

  ctx.shadowColor = `rgba(244, 169, 186, ${alpha * 0.35})`;
  ctx.shadowBlur = 10;

  // Left main bough
  ctx.strokeStyle = branchColor;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-6, baseTopL - 10);
  ctx.quadraticCurveTo(span * 0.45, baseTopL + 8, lTipX, lTipY);
  ctx.stroke();

  // Left secondary twig
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(span * 0.38, baseTopL + 3);
  ctx.quadraticCurveTo(span * 0.58, baseTopL - 10, span * 0.76, baseTopL - 4 + swayL * 0.6);
  ctx.stroke();

  // Right main bough
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(width + 6, baseTopR - 12);
  ctx.quadraticCurveTo(width - span * 0.44, baseTopR + 8, rTipX, rTipY);
  ctx.stroke();

  // Right secondary twig
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(width - span * 0.36, baseTopR + 3);
  ctx.quadraticCurveTo(width - span * 0.58, baseTopR - 11, width - span * 0.74, baseTopR - 5 + swayR * 0.6);
  ctx.stroke();

  // Delicate moonlit blossoms along the twigs
  const blossoms = [
    { x: lTipX - 4, y: lTipY - 2, r: 3.1 },
    { x: span * 0.76, y: baseTopL - 4 + swayL * 0.6, r: 2.8 },
    { x: span * 0.25, y: baseTopL - 3, r: 2.6 },
    { x: lMidX + 8, y: lMidY + 3, r: 2.4 },
    { x: rTipX + 4, y: rTipY - 2, r: 3.1 },
    { x: width - span * 0.74, y: baseTopR - 5 + swayR * 0.6, r: 2.8 },
    { x: width - span * 0.24, y: baseTopR - 4, r: 2.6 },
    { x: rMidX - 8, y: rMidY + 3, r: 2.4 },
  ];

  for (let i = 0; i < blossoms.length; i++) {
    const b = blossoms[i];
    const glow = 0.65 + 0.35 * Math.sin(timeSec * 1.8 + i);
    ctx.fillStyle = i % 2 === 0 ? `rgba(244, 169, 186, ${alpha * glow})` : `rgba(247, 215, 148, ${alpha * glow})`;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft golden rim highlight
  ctx.strokeStyle = highlightColor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-4, baseTopL - 11);
  ctx.quadraticCurveTo(span * 0.45, baseTopL + 6.5, lTipX, lTipY - 1);
  ctx.moveTo(width + 4, baseTopR - 13);
  ctx.quadraticCurveTo(width - span * 0.44, baseTopR + 6.5, rTipX, rTipY - 1);
  ctx.stroke();

  ctx.restore();

  return [
    { x: lMidX, y: lMidY },
    { x: lTipX - 6, y: lTipY },
    { x: rTipX + 6, y: rTipY },
    { x: rMidX, y: rMidY },
  ];
}

/**
 * Draws an adorable Baby Monkey either perched on a branch or mid-leap across the sky.
 */
export function drawBabyMonkey(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  direction: 1 | -1,
  scale: number,
  isJumping: boolean,
  jumpProgress: number,
  idlePhase: number,
  alpha: number
) {
  const bob = isJumping ? 0 : Math.sin(idlePhase) * 1.8;
  const tailCurl = isJumping
    ? Math.sin(jumpProgress * Math.PI) * 8
    : Math.sin(idlePhase * 1.2) * 5;
  const bodyTilt = isJumping ? (0.5 - jumpProgress) * -0.55 : Math.sin(idlePhase * 0.8) * 0.06;

  ctx.save();
  // Anchor slightly above the branch when perched
  ctx.translate(cx, cy - 11 * scale + bob * scale);
  ctx.scale(direction * scale, scale);
  ctx.rotate(bodyTilt);

  ctx.shadowColor = `rgba(244, 169, 186, ${alpha * 0.6})`;
  ctx.shadowBlur = 12;

  const bodyGrad = ctx.createLinearGradient(-12, -14, 12, 12);
  bodyGrad.addColorStop(0, `rgba(247, 215, 148, ${alpha * 0.96})`);
  bodyGrad.addColorStop(0.55, `rgba(244, 169, 186, ${alpha * 0.95})`);
  bodyGrad.addColorStop(1, `rgba(252, 227, 236, ${alpha})`);

  // Expressive curly monkey tail
  ctx.strokeStyle = `rgba(244, 169, 186, ${alpha * 0.92})`;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 5);
  ctx.bezierCurveTo(
    -15,
    4 - tailCurl * 0.4,
    -21,
    -8 - tailCurl * 0.7,
    -14,
    -15 - tailCurl * 0.5
  );
  ctx.bezierCurveTo(-9, -18 - tailCurl * 0.3, -11, -11 - tailCurl * 0.3, -14, -12 - tailCurl * 0.3);
  ctx.stroke();

  // Legs (tucked when perched, stretched playfully when jumping)
  ctx.strokeStyle = `rgba(247, 215, 148, ${alpha * 0.9})`;
  ctx.lineWidth = 3.1;
  ctx.beginPath();
  if (isJumping) {
    ctx.moveTo(-5, 6);
    ctx.quadraticCurveTo(-11, 13, -14, 11);
    ctx.moveTo(-1, 7);
    ctx.quadraticCurveTo(-5, 14, -8, 13);
  } else {
    ctx.moveTo(-4, 6);
    ctx.quadraticCurveTo(-6, 11, -2, 12);
    ctx.moveTo(1, 6);
    ctx.quadraticCurveTo(3, 11, 6, 12);
  }
  ctx.stroke();

  // Cute nimble torso
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, 1, 7.2, 8.8, isJumping ? 0.35 : 0.12, 0, Math.PI * 2);
  ctx.fill();

  // Playful reaching arms
  ctx.strokeStyle = `rgba(252, 227, 236, ${alpha * 0.96})`;
  ctx.lineWidth = 2.9;
  ctx.beginPath();
  if (isJumping) {
    // Both arms reaching joyfully forward!
    ctx.moveTo(4, -3);
    ctx.quadraticCurveTo(11, -9, 15, -5);
    ctx.moveTo(3, -1);
    ctx.quadraticCurveTo(10, -4, 14, 1);
  } else {
    // Resting/hanging softly
    ctx.moveTo(3, -2);
    ctx.quadraticCurveTo(7, 4, 5, 11);
    ctx.moveTo(-2, -2);
    ctx.quadraticCurveTo(1, 5, 0, 11);
  }
  ctx.stroke();

  // Cute Round Head + Ears
  const hx = 4;
  const hy = -10;
  ctx.fillStyle = `rgba(244, 169, 186, ${alpha * 0.95})`;
  // Big adorable monkey ears
  ctx.beginPath();
  ctx.arc(hx - 6.5, hy - 0.5, 3.3, 0, Math.PI * 2);
  ctx.arc(hx + 5.5, hy - 1.2, 3.1, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.arc(hx, hy, 6.4, 0, Math.PI * 2);
  ctx.fill();

  // Soft face highlight
  ctx.fillStyle = `rgba(255, 244, 248, ${alpha * 0.85})`;
  ctx.beginPath();
  ctx.ellipse(hx + 2.2, hy + 1.4, 3.6, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

