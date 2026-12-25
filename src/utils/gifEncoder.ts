export interface GifFrameInput {
  rgba: Uint8ClampedArray;
  delayCs?: number;
}

export interface GifEncodeOptions {
  width: number;
  height: number;
  fps: number;
  loop: boolean;
}

export interface Dimensions {
  width: number;
  height: number;
}

export interface StickerRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const WHATSAPP_STICKER_SIZE = 512;
export const WHATSAPP_STICKER_MAX_BYTES = 100 * 1024;
export const MIN_GIF_FPS = 4;
export const MAX_GIF_FPS = 15;

export function clampFps(fps: number): number {
  if (!Number.isFinite(fps)) return 8;
  return Math.max(MIN_GIF_FPS, Math.min(MAX_GIF_FPS, Math.round(fps)));
}

export function fpsToDelayCs(fps: number): number {
  return Math.max(2, Math.round(100 / clampFps(fps)));
}

export function estimateGifDurationSec(frameCount: number, fps: number): number {
  if (frameCount <= 0) return 0;
  return Number(((frameCount * fpsToDelayCs(fps)) / 100).toFixed(2));
}

export function computeGifDimensions(
  srcWidth: number,
  srcHeight: number,
  targetWidth: number,
): Dimensions {
  const safeW = Math.max(16, Math.round(srcWidth));
  const safeH = Math.max(16, Math.round(srcHeight));
  const clampedTarget = Math.max(120, Math.min(720, Math.round(targetWidth)));
  const outW = Math.min(safeW, clampedTarget);
  const rawH = Math.round((safeH * outW) / safeW);
  return {
    width: Math.max(16, outW - (outW % 2)),
    height: Math.max(16, rawH - (rawH % 2)),
  };
}

export function computeStickerFit(
  srcWidth: number,
  srcHeight: number,
  borderPx: number,
  canvasSize = WHATSAPP_STICKER_SIZE,
): StickerRect {
  const pad = Math.max(12, Math.min(48, Math.round(borderPx) + 14));
  const avail = Math.max(64, canvasSize - pad * 2);
  const scale = Math.min(avail / Math.max(1, srcWidth), avail / Math.max(1, srcHeight));
  const width = Math.max(1, Math.round(srcWidth * scale));
  const height = Math.max(1, Math.round(srcHeight * scale));
  return {
    x: Math.round((canvasSize - width) / 2),
    y: Math.round((canvasSize - height) / 2),
    width,
    height,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function sanitizeFilename(raw: string, fallback: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return cleaned || fallback;
}

// Median-cut 256-color palette quantization across all frames
function buildPalette(frames: GifFrameInput[]): Uint8Array {
  const samples: number[] = [];
  const maxSamples = 24000;
  let totalPixels = 0;
  for (const f of frames) totalPixels += f.rgba.length >>> 2;
  const stride = Math.max(1, Math.floor(totalPixels / maxSamples));

  let seen = 0;
  for (const f of frames) {
    const data = f.rgba;
    for (let i = 0; i < data.length; i += 4) {
      if (seen % stride === 0) {
        samples.push((data[i] << 16) | (data[i + 1] << 8) | data[i + 2]);
      }
      seen++;
    }
  }

  if (samples.length === 0) {
    return new Uint8Array(256 * 3);
  }

  type Box = { colors: number[]; range: number };
  const makeBox = (colors: number[]): Box => {
    let minR = 255, maxR = 0, minG = 255, maxG = 0, minB = 255, maxB = 0;
    for (let i = 0; i < colors.length; i++) {
      const c = colors[i];
      const r = (c >> 16) & 255;
      const g = (c >> 8) & 255;
      const b = c & 255;
      if (r < minR) minR = r;
      if (r > maxR) maxR = r;
      if (g < minG) minG = g;
      if (g > maxG) maxG = g;
      if (b < minB) minB = b;
      if (b > maxB) maxB = b;
    }
    return { colors, range: Math.max(maxR - minR, maxG - minG, maxB - minB) };
  };

  const boxes: Box[] = [makeBox(samples)];
  while (boxes.length < 256) {
    let bestIdx = -1;
    let bestScore = 0;
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      if (b.colors.length < 2 || b.range === 0) continue;
      const score = b.range * Math.log2(b.colors.length + 1);
      if (score > bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }
    if (bestIdx === -1) break;
    const box = boxes.splice(bestIdx, 1)[0];
    let minR = 255, maxR = 0, minG = 255, maxG = 0, minB = 255, maxB = 0;
    for (const c of box.colors) {
      const r = (c >> 16) & 255;
      const g = (c >> 8) & 255;
      const b = c & 255;
      if (r < minR) minR = r;
      if (r > maxR) maxR = r;
      if (g < minG) minG = g;
      if (g > maxG) maxG = g;
      if (b < minB) minB = b;
      if (b > maxB) maxB = b;
    }
    const rSpan = maxR - minR;
    const gSpan = maxG - minG;
    const bSpan = maxB - minB;
    const shift = rSpan >= gSpan && rSpan >= bSpan ? 16 : gSpan >= bSpan ? 8 : 0;
    box.colors.sort((a, b) => ((a >> shift) & 255) - ((b >> shift) & 255));
    const mid = box.colors.length >>> 1;
    boxes.push(makeBox(box.colors.slice(0, mid)), makeBox(box.colors.slice(mid)));
  }

  const palette = new Uint8Array(256 * 3);
  for (let i = 0; i < boxes.length && i < 256; i++) {
    const arr = boxes[i].colors;
    let sr = 0, sg = 0, sb = 0;
    for (let j = 0; j < arr.length; j++) {
      const c = arr[j];
      sr += (c >> 16) & 255;
      sg += (c >> 8) & 255;
      sb += c & 255;
    }
    const n = Math.max(1, arr.length);
    palette[i * 3] = Math.round(sr / n);
    palette[i * 3 + 1] = Math.round(sg / n);
    palette[i * 3 + 2] = Math.round(sb / n);
  }
  return palette;
}

function quantizeFrame(
  rgba: Uint8ClampedArray,
  palette: Uint8Array,
  lut: Int16Array,
): Uint8Array {
  const count = rgba.length >>> 2;
  const indexed = new Uint8Array(count);
  for (let i = 0, p = 0; i < count; i++, p += 4) {
    const r = rgba[p];
    const g = rgba[p + 1];
    const b = rgba[p + 2];
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let idx = lut[key];
    if (idx < 0) {
      let bestDist = Infinity;
      let best = 0;
      for (let c = 0; c < 256; c++) {
        const dr = r - palette[c * 3];
        const dg = g - palette[c * 3 + 1];
        const db = b - palette[c * 3 + 2];
        const dist = dr * dr + dg * dg + db * db;
        if (dist < bestDist) {
          bestDist = dist;
          best = c;
          if (dist === 0) break;
        }
      }
      idx = best;
      lut[key] = best;
    }
    indexed[i] = idx;
  }
  return indexed;
}

// GIF89a LSB-first variable-width LZW encoder (8-bit min code size)
export function encodeLzw(indices: Uint8Array): Uint8Array {
  const clearCode = 256;
  const eoiCode = 257;
  let codeSize = 9;
  let nextCode = 258;
  const dict = new Map<number, number>();

  const out: number[] = [];
  const block = new Uint8Array(255);
  let blockLen = 0;
  let bitBuf = 0;
  let bitCount = 0;

  const flushBlock = () => {
    if (blockLen === 0) return;
    out.push(blockLen);
    for (let i = 0; i < blockLen; i++) out.push(block[i]);
    blockLen = 0;
  };

  const emitCode = (code: number) => {
    bitBuf |= code << bitCount;
    bitCount += codeSize;
    while (bitCount >= 8) {
      block[blockLen++] = bitBuf & 0xff;
      bitBuf >>>= 8;
      bitCount -= 8;
      if (blockLen === 255) flushBlock();
    }
  };

  emitCode(clearCode);
  if (indices.length > 0) {
    let prefix = indices[0];
    for (let i = 1; i < indices.length; i++) {
      const k = indices[i];
      const key = (prefix << 8) | k;
      const found = dict.get(key);
      if (found !== undefined) {
        prefix = found;
      } else {
        emitCode(prefix);
        if (nextCode < 4096) {
          dict.set(key, nextCode++);
          if (nextCode > (1 << codeSize) && codeSize < 12) {
            codeSize++;
          }
        } else {
          emitCode(clearCode);
          dict.clear();
          codeSize = 9;
          nextCode = 258;
        }
        prefix = k;
      }
    }
    emitCode(prefix);
  }
  emitCode(eoiCode);

  if (bitCount > 0) {
    block[blockLen++] = bitBuf & 0xff;
  }
  flushBlock();
  out.push(0x00); // block terminator
  return new Uint8Array(out);
}

export function encodeGif89a(frames: GifFrameInput[], options: GifEncodeOptions): Uint8Array {
  if (frames.length === 0) {
    throw new Error('At least one frame is required to encode GIF');
  }
  const width = Math.max(1, Math.round(options.width));
  const height = Math.max(1, Math.round(options.height));
  const expectedLen = width * height * 4;
  for (const frame of frames) {
    if (frame.rgba.length !== expectedLen) {
      throw new Error(`Frame RGBA length mismatch: expected ${expectedLen}, got ${frame.rgba.length}`);
    }
  }

  const palette = buildPalette(frames);
  const lut = new Int16Array(32768).fill(-1);
  const defaultDelayCs = fpsToDelayCs(options.fps);

  const chunks: Uint8Array[] = [];

  // Header + Logical Screen Descriptor
  const header = new Uint8Array(13);
  header.set([0x47, 0x49, 0x46, 0x38, 0x39, 0x61], 0); // GIF89a
  header[6] = width & 0xff;
  header[7] = (width >> 8) & 0xff;
  header[8] = height & 0xff;
  header[9] = (height >> 8) & 0xff;
  header[10] = 0xf7; // GCT flag=1, color res=7, sort=0, size=7 (256 colors)
  header[11] = 0x00;
  header[12] = 0x00;
  chunks.push(header, palette);

  if (options.loop) {
    chunks.push(
      new Uint8Array([
        0x21, 0xff, 0x0b,
        0x4e, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, 0x32, 0x2e, 0x30,
        0x03, 0x01, 0x00, 0x00, 0x00,
      ]),
    );
  }

  for (const frame of frames) {
    const delayCs = Math.max(2, Math.round(frame.delayCs ?? defaultDelayCs));
    const gce = new Uint8Array([
      0x21, 0xf9, 0x04, 0x04,
      delayCs & 0xff, (delayCs >> 8) & 0xff,
      0x00, 0x00,
    ]);
    const desc = new Uint8Array([
      0x2c,
      0x00, 0x00, 0x00, 0x00,
      width & 0xff, (width >> 8) & 0xff,
      height & 0xff, (height >> 8) & 0xff,
      0x00,
      0x08, // LZW min code size
    ]);
    const indexed = quantizeFrame(frame.rgba, palette, lut);
    const lzw = encodeLzw(indexed);
    chunks.push(gce, desc, lzw);
  }

  chunks.push(new Uint8Array([0x3b])); // GIF trailer

  let total = 0;
  for (const c of chunks) total += c.length;
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return out;
}
