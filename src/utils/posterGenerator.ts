export interface SharedPosterPayload {
  h: number; // heartsGiven
  c: string; // feelingChip
  t: string; // thoughts
}

export function encodePosterPayload(payload: SharedPosterPayload): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodePosterPayload(encoded: string): SharedPosterPayload | null {
  try {
    const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Partial<SharedPosterPayload>;
    return {
      h: typeof parsed.h === 'number' && Number.isFinite(parsed.h) ? parsed.h : 0,
      c: typeof parsed.c === 'string' ? parsed.c : '',
      t: typeof parsed.t === 'string' ? parsed.t : '',
    };
  } catch {
    return null;
  }
}

export function buildPosterShareUrl(payload: SharedPosterPayload): string {
  const url = new URL(window.location.origin + window.location.pathname);
  url.searchParams.set('poster', encodePosterPayload(payload));
  return url.toString();
}

export interface EnvelopePosterParams {
  herName: string;
  yourName: string;
  songTitle: string;
  tamilTitle: string;
  heartsGiven: number;
  feelingChip: string;
  thoughts: string;
}

export interface GeneratedPoster {
  blob: Blob;
  file: File;
  dataUrl: string;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawHeart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  size: number
) {
  ctx.beginPath();
  const topCurve = size * 0.3;
  ctx.moveTo(cx, topY + topCurve);
  ctx.bezierCurveTo(cx, topY, cx - size / 2, topY, cx - size / 2, topY + topCurve);
  ctx.bezierCurveTo(
    cx - size / 2,
    topY + (size + topCurve) / 2,
    cx,
    topY + (size + topCurve) / 1.15,
    cx,
    topY + size
  );
  ctx.bezierCurveTo(
    cx,
    topY + (size + topCurve) / 1.15,
    cx + size / 2,
    topY + (size + topCurve) / 2,
    cx + size / 2,
    topY + topCurve
  );
  ctx.bezierCurveTo(cx + size / 2, topY, cx, topY, cx, topY + topCurve);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const paragraphs = text.split(/\n+/);
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
        if (lines.length >= maxLines) break;
      }
    }
    if (current && lines.length < maxLines) {
      lines.push(current);
    }
    if (lines.length >= maxLines) break;
  }

  if (lines.length === maxLines) {
    const last = lines[maxLines - 1];
    if (last.length > 3) {
      lines[maxLines - 1] = `${last.slice(0, Math.max(1, last.length - 1))}…`;
    }
  }
  return lines;
}

export async function generateEnvelopePoster(
  params: EnvelopePosterParams
): Promise<GeneratedPoster> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready.catch(() => {});
  }

  const width = 1080;
  const height = 1440;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  // 1. Deep Midnight Plum-Velvet Sky Background
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, '#0d0715');
  bgGrad.addColorStop(0.5, '#190e26');
  bgGrad.addColorStop(1, '#0b0612');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Ambient Blush & Champagne Radial Glows
  const glow1 = ctx.createRadialGradient(width * 0.5, height * 0.32, 30, width * 0.5, height * 0.32, 520);
  glow1.addColorStop(0, 'rgba(244, 169, 186, 0.24)');
  glow1.addColorStop(0.6, 'rgba(232, 184, 109, 0.10)');
  glow1.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, width, height);

  // Deterministic Starlight Motes
  for (let i = 0; i < 68; i++) {
    const sx = ((i * 197 + 43) % (width - 80)) + 40;
    const sy = ((i * 313 + 71) % (height - 80)) + 40;
    const sr = i % 9 === 0 ? 3.2 : 1.1 + (i % 3) * 0.6;
    const alpha = i % 9 === 0 ? 0.45 : 0.25 + (i % 4) * 0.14;
    ctx.fillStyle = i % 2 === 0 ? `rgba(244, 169, 186, ${alpha})` : `rgba(247, 215, 148, ${alpha})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Luxury Velvet Keepsake Envelope Container
  const envX = 96;
  const envY = 148;
  const envW = width - envX * 2;
  const envH = height - envY * 2;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.68)';
  ctx.shadowBlur = 65;
  ctx.shadowOffsetY = 24;
  drawRoundedRect(ctx, envX, envY, envW, envH, 48);
  const envGrad = ctx.createLinearGradient(envX, envY, envX, envY + envH);
  envGrad.addColorStop(0, '#221431');
  envGrad.addColorStop(0.5, '#170e23');
  envGrad.addColorStop(1, '#110a1b');
  ctx.fillStyle = envGrad;
  ctx.fill();
  ctx.restore();

  // Envelope Outer Rose-Gold Border
  ctx.save();
  drawRoundedRect(ctx, envX, envY, envW, envH, 48);
  ctx.strokeStyle = 'rgba(244, 169, 186, 0.36)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // 3. Envelope V-Flap Geometry at Top
  ctx.save();
  drawRoundedRect(ctx, envX, envY, envW, envH, 48);
  ctx.clip();

  const flapTipY = envY + 210;
  const flapGrad = ctx.createLinearGradient(envX, envY, envX + envW, flapTipY);
  flapGrad.addColorStop(0, 'rgba(244, 169, 186, 0.14)');
  flapGrad.addColorStop(0.5, 'rgba(247, 215, 148, 0.10)');
  flapGrad.addColorStop(1, 'rgba(244, 169, 186, 0.08)');
  ctx.fillStyle = flapGrad;
  ctx.beginPath();
  ctx.moveTo(envX, envY);
  ctx.lineTo(envX + envW, envY);
  ctx.lineTo(width / 2, flapTipY);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(244, 169, 186, 0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(envX, envY);
  ctx.lineTo(width / 2, flapTipY);
  ctx.lineTo(envX + envW, envY);
  ctx.stroke();
  ctx.restore();

  // Corner Filigree Brackets
  const cornerLen = 28;
  const pad = 28;
  ctx.strokeStyle = 'rgba(247, 215, 148, 0.42)';
  ctx.lineWidth = 2;
  // Bottom-left
  ctx.beginPath();
  ctx.moveTo(envX + pad, envY + envH - pad - cornerLen);
  ctx.lineTo(envX + pad, envY + envH - pad);
  ctx.lineTo(envX + pad + cornerLen, envY + envH - pad);
  ctx.stroke();
  // Bottom-right
  ctx.beginPath();
  ctx.moveTo(envX + envW - pad - cornerLen, envY + envH - pad);
  ctx.lineTo(envX + envW - pad, envY + envH - pad);
  ctx.lineTo(envX + envW - pad, envY + envH - pad - cornerLen);
  ctx.stroke();

  // 4. Wax Seal Crest Anchored on the Flap Tip
  const sealY = flapTipY;
  ctx.save();
  ctx.shadowColor = 'rgba(244, 169, 186, 0.55)';
  ctx.shadowBlur = 32;
  const sealGrad = ctx.createLinearGradient(width / 2 - 58, sealY - 58, width / 2 + 58, sealY + 58);
  sealGrad.addColorStop(0, '#e8849d');
  sealGrad.addColorStop(0.55, '#b24565');
  sealGrad.addColorStop(1, '#e8b86d');
  ctx.fillStyle = sealGrad;
  ctx.beginPath();
  ctx.arc(width / 2, sealY, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(247, 215, 148, 0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(width / 2, sealY, 44, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#fce3ec';
  drawHeart(ctx, width / 2, sealY - 17, 36);
  ctx.fill();

  // 5. Header & Dedicated Title
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(247, 215, 148, 0.9)';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('A HEARTBEAT KEEPSAKE', width / 2, sealY + 115);

  ctx.fillStyle = '#fff7fa';
  ctx.font = 'italic 500 54px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(`From your ${params.herName}`, width / 2, sealY + 185);

  // 6. Heartbeats Pill
  const pillW = 540;
  const pillH = 74;
  const pillX = (width - pillW) / 2;
  const pillY = sealY + 225;
  drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 37);
  ctx.fillStyle = 'rgba(244, 169, 186, 0.14)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(244, 169, 186, 0.45)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  const heartText =
    params.heartsGiven > 0
      ? `${params.heartsGiven} ${params.heartsGiven === 1 ? 'Heartbeat' : 'Heartbeats'} Left in the Sky`
      : 'Sealed With Love & Heartbeats';
  ctx.fillStyle = '#fce3ec';
  ctx.font = '600 27px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`♥  ${heartText}  ♥`, width / 2, pillY + 47);

  // 7. Stationery Card Inside Envelope for Her Feeling & Typed Note
  const noteBoxX = envX + 64;
  const noteBoxY = pillY + 115;
  const noteBoxW = envW - 128;
  const noteBoxH = 380;

  drawRoundedRect(ctx, noteBoxX, noteBoxY, noteBoxW, noteBoxH, 28);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(247, 215, 148, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  let cursorY = noteBoxY + 72;

  if (params.feelingChip.trim()) {
    ctx.fillStyle = '#f7d794';
    ctx.font = '600 28px "Noto Sans Tamil", "Plus Jakarta Sans", sans-serif';
    const chipLines = wrapLines(ctx, params.feelingChip.trim(), noteBoxW - 72, 2);
    for (const line of chipLines) {
      ctx.fillText(line, width / 2, cursorY);
      cursorY += 42;
    }
    cursorY += 16;
  }

  const thoughtsBody =
    params.thoughts.trim() ||
    'Every note of this song felt like home. Holding these moments close to my heart.';

  ctx.fillStyle = 'rgba(253, 245, 248, 0.92)';
  ctx.font = 'italic 400 34px "Noto Sans Tamil", "Cormorant Garamond", Georgia, serif';
  const bodyLines = wrapLines(ctx, `“${thoughtsBody}”`, noteBoxW - 84, 5);
  for (const line of bodyLines) {
    ctx.fillText(line, width / 2, cursorY);
    cursorY += 48;
  }

  // 8. Signature & Song Footer
  const sigY = noteBoxY + noteBoxH + 74;
  ctx.fillStyle = '#f4a9ba';
  ctx.font = '600 44px Caveat, cursive';
  ctx.fillText(`Forever yours, ${params.herName} ♥`, width / 2, sigY);

  // Subtle Divider
  ctx.strokeStyle = 'rgba(244, 169, 186, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 160, sigY + 38);
  ctx.lineTo(width / 2 + 160, sigY + 38);
  ctx.stroke();

  ctx.fillStyle = 'rgba(245, 239, 230, 0.85)';
  ctx.font = '500 26px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(params.songTitle, width / 2, sigY + 84);

  ctx.fillStyle = 'rgba(247, 215, 148, 0.85)';
  ctx.font = '500 22px "Noto Sans Tamil", sans-serif';
  ctx.fillText(`${params.tamilTitle}  ·  Love you, தங்கம் ♥`, width / 2, sigY + 122);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => {
      if (b) resolve(b);
      else reject(new Error('Failed to create poster image'));
    }, 'image/png');
  });

  const file = new File([blob], 'lakshu-keepsake-envelope.png', {
    type: 'image/png',
  });
  const dataUrl = canvas.toDataURL('image/png');

  return { blob, file, dataUrl };
}
