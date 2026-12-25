import {
  computeGifDimensions,
  computeStickerFit,
  encodeGif89a,
  WHATSAPP_STICKER_MAX_BYTES,
  WHATSAPP_STICKER_SIZE,
  type GifFrameInput,
} from './gifEncoder';

export interface SourceFrame {
  id: string;
  label: string;
  canvas: HTMLCanvasElement;
  previewUrl: string;
}

export type StickerShape = 'squircle' | 'circle' | 'badge';

export interface GifSettings {
  fps: number;
  loop: boolean;
  width: number;
  caption: string;
}

export interface StickerSettings {
  text: string;
  borderPx: number;
  showBorder: boolean;
  shape: StickerShape;
}

export interface RenderedSticker {
  blob: Blob;
  url: string;
  bytes: number;
  quality: number;
  underWhatsAppLimit: boolean;
}

export function generateDemoFrames(lang: 'tr' | 'en'): SourceFrame[] {
  const frames: SourceFrame[] = [];
  const total = 6;
  const w = 640;
  const h = 480;
  const labelsTr = ['Kare 1', 'Kare 2', 'Kare 3', 'Kare 4', 'Kare 5', 'Kare 6'];
  const labelsEn = ['Frame 1', 'Frame 2', 'Frame 3', 'Frame 4', 'Frame 5', 'Frame 6'];

  for (let idx = 0; idx < total; idx++) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    const t = idx / total;
    const angle = t * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(angle);

    // Rich dark studio gradient background
    const bg = ctx.createRadialGradient(
      w * (0.45 + 0.1 * Math.cos(angle)),
      h * (0.38 + 0.08 * Math.sin(angle)),
      24,
      w * 0.5,
      h * 0.5,
      w * 0.72,
    );
    bg.addColorStop(0, '#1e3a8a');
    bg.addColorStop(0.5, '#0f172a');
    bg.addColorStop(1, '#09090b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle studio grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.09)';
    ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 24; y < h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Animated glowing rings
    ctx.save();
    ctx.translate(w / 2, h / 2 - 14);
    for (let r = 0; r < 3; r++) {
      const radius = 104 + r * 32 + pulse * 10;
      ctx.beginPath();
      ctx.arc(0, 0, radius, angle + r * 1.1, angle + r * 1.1 + Math.PI * 1.35);
      ctx.strokeStyle = r === 1 ? 'rgba(16, 185, 129, 0.72)' : 'rgba(59, 130, 246, 0.55)';
      ctx.lineWidth = r === 1 ? 5 : 3;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // Center badge disc
    const disc = ctx.createLinearGradient(-74, -74, 74, 74);
    disc.addColorStop(0, '#10b981');
    disc.addColorStop(1, '#2563eb');
    ctx.fillStyle = disc;
    ctx.beginPath();
    ctx.arc(0, 0, 76 + pulse * 4, 0, Math.PI * 2);
    ctx.fill();

    // Inner dark glass
    ctx.fillStyle = 'rgba(9, 9, 11, 0.78)';
    ctx.beginPath();
    ctx.arc(0, 0, 64, 0, Math.PI * 2);
    ctx.fill();

    // Animated Turkish tea glass silhouette + steam waves
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    for (let s = -1; s <= 1; s++) {
      const sx = s * 16;
      const sway = Math.sin(angle + s) * 5;
      ctx.beginPath();
      ctx.moveTo(sx, -24);
      ctx.quadraticCurveTo(sx + sway, -38, sx - sway * 0.6, -50);
      ctx.stroke();
    }

    // Teacup body (ince belli)
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(-22, -16);
    ctx.quadraticCurveTo(-15, 2, -24, 24);
    ctx.quadraticCurveTo(0, 34, 24, 24);
    ctx.quadraticCurveTo(15, 2, 22, -16);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Saucer
    ctx.beginPath();
    ctx.ellipse(0, 33, 34, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();
    ctx.restore();

    // Orbiting sparkle dots
    for (let d = 0; d < 6; d++) {
      const a = angle + (d * Math.PI) / 3;
      const ox = w / 2 + Math.cos(a) * 148;
      const oy = h / 2 - 14 + Math.sin(a) * 148;
      ctx.fillStyle = d % 2 === 0 ? '#34d399' : '#60a5fa';
      ctx.beginPath();
      ctx.arc(ox, oy, d % 2 === 0 ? 7 : 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Top studio badge + frame counter
    ctx.fillStyle = 'rgba(17, 18, 22, 0.82)';
    ctx.beginPath();
    ctx.roundRect(22, 20, 178, 34, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#34d399';
    ctx.font = '700 14px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`DERVIS GIF · 0${idx + 1}/0${total}`, 34, 37);

    // Animated kinetic progress bar
    const barW = 240;
    const barX = (w - barW) / 2;
    const barY = h - 54;
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, 10, 5);
    ctx.fill();

    const fillW = Math.max(24, Math.round(((idx + 1) / total) * barW));
    const barGrad = ctx.createLinearGradient(barX, barY, barX + fillW, barY);
    barGrad.addColorStop(0, '#3b82f6');
    barGrad.addColorStop(1, '#10b981');
    ctx.fillStyle = barGrad;
    ctx.beginPath();
    ctx.roundRect(barX, barY, fillW, 10, 5);
    ctx.fill();

    frames.push({
      id: `demo-${idx}-${Date.now()}`,
      label: lang === 'tr' ? labelsTr[idx] : labelsEn[idx],
      canvas,
      previewUrl: canvas.toDataURL('image/png'),
    });
  }

  return frames;
}

export async function decodeImageFile(file: File): Promise<SourceFrame> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Could not load image ${file.name}`));
      el.src = url;
    });
    const maxDim = 960;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(16, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(16, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return {
      id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: file.name.replace(/\.[^.]+$/, '').slice(0, 18),
      canvas,
      previewUrl: canvas.toDataURL('image/jpeg', 0.85),
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function extractVideoFrames(file: File, maxFrames = 10): Promise<SourceFrame[]> {
  const url = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  video.src = url;

  try {
    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () => reject(new Error('Could not read video metadata'));
    });

    const duration = Number.isFinite(video.duration) && video.duration > 0 ? Math.min(video.duration, 8) : 2;
    const count = Math.max(4, Math.min(maxFrames, Math.round(duration * 3)));
    const scale = Math.min(1, 640 / Math.max(1, video.videoWidth));
    const w = Math.max(16, Math.round(video.videoWidth * scale));
    const h = Math.max(16, Math.round(video.videoHeight * scale));

    const frames: SourceFrame[] = [];
    for (let i = 0; i < count; i++) {
      const targetTime = (duration * i) / Math.max(1, count - 1);
      await new Promise<void>((resolve) => {
        const onSeeked = () => {
          video.removeEventListener('seeked', onSeeked);
          resolve();
        };
        video.addEventListener('seeked', onSeeked);
        video.currentTime = Math.min(targetTime, Math.max(0, duration - 0.05));
      });
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(video, 0, 0, w, h);
      frames.push({
        id: `vid-${Date.now()}-${i}`,
        label: `Video #${i + 1}`,
        canvas,
        previewUrl: canvas.toDataURL('image/jpeg', 0.82),
      });
    }
    return frames;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function buildAnimatedGifBlob(
  frames: SourceFrame[],
  settings: GifSettings,
): { blob: Blob; width: number; height: number } {
  const base = frames[0].canvas;
  const { width, height } = computeGifDimensions(base.width, base.height, settings.width);
  const stage = document.createElement('canvas');
  stage.width = width;
  stage.height = height;
  const ctx = stage.getContext('2d', { willReadFrequently: true })!;

  const encodedFrames: GifFrameInput[] = [];
  const trimmedCaption = settings.caption.trim();

  for (const frame of frames) {
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, width, height);

    // Aspect-preserving cover/contain fit
    const scale = Math.min(width / frame.canvas.width, height / frame.canvas.height);
    const dw = Math.round(frame.canvas.width * scale);
    const dh = Math.round(frame.canvas.height * scale);
    const dx = Math.round((width - dw) / 2);
    const dy = Math.round((height - dh) / 2);
    ctx.drawImage(frame.canvas, dx, dy, dw, dh);

    if (trimmedCaption) {
      const fontSize = Math.max(16, Math.round(width * 0.056));
      ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const textWidth = Math.min(width - 28, ctx.measureText(trimmedCaption).width + 26);
      const pillH = Math.round(fontSize * 1.55);
      const pillX = Math.round((width - textWidth) / 2);
      const pillY = height - pillH - 12;

      ctx.fillStyle = 'rgba(9, 9, 11, 0.82)';
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, textWidth, pillH, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.65)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.lineWidth = 4;
      ctx.strokeStyle = '#09090b';
      ctx.strokeText(trimmedCaption, width / 2, pillY + pillH / 2 + 1, width - 36);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(trimmedCaption, width / 2, pillY + pillH / 2 + 1, width - 36);
    }

    const imageData = ctx.getImageData(0, 0, width, height);
    encodedFrames.push({ rgba: imageData.data });
  }

  const gifBytes = encodeGif89a(encodedFrames, {
    width,
    height,
    fps: settings.fps,
    loop: settings.loop,
  });

  const buffer = new ArrayBuffer(gifBytes.byteLength);
  new Uint8Array(buffer).set(gifBytes);
  return {
    blob: new Blob([buffer], { type: 'image/gif' }),
    width,
    height,
  };
}

function traceShapePath(
  ctx: CanvasRenderingContext2D,
  shape: StickerShape,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  ctx.beginPath();
  if (shape === 'circle') {
    const r = Math.min(w, h) / 2;
    ctx.arc(x + w / 2, y + h / 2, r, 0, Math.PI * 2);
  } else if (shape === 'badge') {
    const cx = x + w / 2;
    const cy = y + h / 2;
    const outer = Math.min(w, h) / 2;
    const inner = outer * 0.91;
    const spikes = 16;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (i * Math.PI) / spikes;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else {
    ctx.roundRect(x, y, w, h, Math.round(Math.min(w, h) * 0.2));
  }
}

export async function buildWhatsAppStickerWebp(
  sourceCanvas: HTMLCanvasElement,
  settings: StickerSettings,
): Promise<RenderedSticker> {
  const size = WHATSAPP_STICKER_SIZE;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  const border = settings.showBorder ? Math.max(4, Math.min(24, settings.borderPx)) : 0;
  const rect = computeStickerFit(sourceCanvas.width, sourceCanvas.height, border, size);
  const side = Math.min(rect.width, rect.height);
  const drawW = settings.shape === 'squircle' ? rect.width : side;
  const drawH = settings.shape === 'squircle' ? rect.height : side;
  const drawX = Math.round((size - drawW) / 2);
  const drawY = Math.round((size - drawH) / 2) - (settings.text.trim() ? 10 : 0);

  // Crisp die-cut white sticker border + soft drop shadow
  if (border > 0) {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
    traceShapePath(ctx, settings.shape, drawX, drawY, drawW, drawH);
    ctx.lineWidth = border * 2;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();
  }

  // Clipped sticker artwork
  ctx.save();
  traceShapePath(ctx, settings.shape, drawX, drawY, drawW, drawH);
  ctx.clip();
  const coverScale = Math.max(drawW / sourceCanvas.width, drawH / sourceCanvas.height);
  const cw = sourceCanvas.width * coverScale;
  const ch = sourceCanvas.height * coverScale;
  ctx.drawImage(
    sourceCanvas,
    drawX + (drawW - cw) / 2,
    drawY + (drawH - ch) / 2,
    cw,
    ch,
  );
  ctx.restore();

  // Crisp WhatsApp sticker caption banner with thick die-cut white outline
  const text = settings.text.trim();
  if (text) {
    const fontSize = text.length > 14 ? 38 : 46;
    ctx.save();
    ctx.font = `900 ${fontSize}px "Plus Jakarta Sans", "Segoe UI Emoji", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const textY = size - 54;

    // Outer white die-cut stroke
    ctx.lineJoin = 'round';
    ctx.lineWidth = border > 0 ? 18 : 12;
    ctx.strokeStyle = '#ffffff';
    ctx.strokeText(text, size / 2, textY, size - 48);

    // Inner dark contrast stroke
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#09090b';
    ctx.strokeText(text, size / 2, textY, size - 48);

    // Vivid fill
    ctx.fillStyle = '#34d399';
    ctx.fillText(text, size / 2, textY, size - 48);
    ctx.restore();
  }

  // Step down WebP quality if needed so WhatsApp 100 KB cap is always met
  const qualities = [0.9, 0.82, 0.72, 0.62, 0.5, 0.38];
  let bestBlob: Blob | null = null;
  let chosenQuality = qualities[0];

  for (const q of qualities) {
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('WebP export failed'))),
        'image/webp',
        q,
      );
    });
    bestBlob = blob;
    chosenQuality = q;
    if (blob.size <= WHATSAPP_STICKER_MAX_BYTES) break;
  }

  const finalBlob = bestBlob!;
  return {
    blob: finalBlob,
    url: URL.createObjectURL(finalBlob),
    bytes: finalBlob.size,
    quality: chosenQuality,
    underWhatsAppLimit: finalBlob.size <= WHATSAPP_STICKER_MAX_BYTES,
  };
}
