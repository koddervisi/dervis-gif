import assert from 'node:assert/strict';
import {
  clampFps,
  computeGifDimensions,
  computeStickerFit,
  encodeGif89a,
  encodeLzw,
  estimateGifDurationSec,
  formatBytes,
  fpsToDelayCs,
  sanitizeFilename,
  WHATSAPP_STICKER_SIZE,
} from './gifEncoder.ts';

function decodeLzw(stream: Uint8Array): number[] {
  // Unpack sub-blocks
  const bytes: number[] = [];
  let pos = 0;
  while (pos < stream.length) {
    const len = stream[pos++];
    if (len === 0) break;
    for (let i = 0; i < len; i++) bytes.push(stream[pos++]);
  }

  let bitPos = 0;
  let codeSize = 9;
  const readCode = (): number => {
    let val = 0;
    for (let i = 0; i < codeSize; i++) {
      const byteIdx = bitPos >> 3;
      const bitIdx = bitPos & 7;
      val |= ((bytes[byteIdx] >> bitIdx) & 1) << i;
      bitPos++;
    }
    return val;
  };

  const clearCode = 256;
  const eoiCode = 257;
  let table: number[][] = [];
  const reset = () => {
    table = [];
    for (let i = 0; i < 256; i++) table.push([i]);
    table.push([], []); // 256 clear, 257 eoi
    codeSize = 9;
  };
  reset();

  const result: number[] = [];
  let prev: number[] | null = null;
  while (true) {
    const code = readCode();
    if (code === eoiCode) break;
    if (code === clearCode) {
      reset();
      prev = null;
      continue;
    }
    let entry: number[];
    if (code < table.length) {
      entry = table[code];
    } else if (code === table.length && prev) {
      entry = [...prev, prev[0]];
    } else {
      throw new Error(`Invalid LZW code: ${code}`);
    }
    for (const v of entry) result.push(v);
    if (prev) {
      if (table.length < 4096) {
        table.push([...prev, entry[0]]);
        if (table.length === 1 << codeSize && codeSize < 12) {
          codeSize++;
        }
      }
    }
    prev = entry;
  }
  return result;
}

// 1. LZW roundtrip across dictionary growth & clear boundary (> 4096 codes)
{
  const indices = new Uint8Array(12000);
  for (let i = 0; i < indices.length; i++) {
    indices[i] = (i * 37 + (i >> 3) * 13) & 255;
  }
  const encoded = encodeLzw(indices);
  const decoded = decodeLzw(encoded);
  assert.equal(decoded.length, indices.length);
  for (let i = 0; i < indices.length; i++) {
    assert.equal(decoded[i], indices[i], `mismatch at ${i}`);
  }
}

// 2. GIF89a header, NETSCAPE2.0 loop block, trailer & frame count
{
  const w = 32;
  const h = 24;
  const makeFrame = (seed: number) => {
    const rgba = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < w * h; i++) {
      rgba[i * 4] = (i * 5 + seed * 40) & 255;
      rgba[i * 4 + 1] = (seed * 80) & 255;
      rgba[i * 4 + 2] = 200;
      rgba[i * 4 + 3] = 255;
    }
    return { rgba };
  };

  const gifLoop = encodeGif89a([makeFrame(0), makeFrame(1), makeFrame(2)], {
    width: w,
    height: h,
    fps: 10,
    loop: true,
  });

  const sig = new TextDecoder().decode(gifLoop.slice(0, 6));
  assert.equal(sig, 'GIF89a');
  assert.equal(gifLoop[gifLoop.length - 1], 0x3b);
  assert.ok(new TextDecoder().decode(gifLoop).includes('NETSCAPE2.0'));

  const gifNoLoop = encodeGif89a([makeFrame(0)], {
    width: w,
    height: h,
    fps: 8,
    loop: false,
  });
  assert.equal(new TextDecoder().decode(gifNoLoop.slice(0, 6)), 'GIF89a');
  assert.ok(!new TextDecoder().decode(gifNoLoop).includes('NETSCAPE2.0'));
}

// 3. Sizing, FPS, sticker layout & filename helpers
{
  assert.equal(clampFps(1), 4);
  assert.equal(clampFps(30), 15);
  assert.equal(clampFps(10), 10);
  assert.equal(fpsToDelayCs(10), 10);
  assert.equal(estimateGifDurationSec(6, 10), 0.6);

  const dim = computeGifDimensions(1920, 1080, 480);
  assert.equal(dim.width, 480);
  assert.equal(dim.height, 270);

  const fit = computeStickerFit(1600, 900, 14);
  assert.ok(fit.x >= 28 && fit.x + fit.width <= WHATSAPP_STICKER_SIZE - 28);
  assert.ok(fit.y >= 28 && fit.y + fit.height <= WHATSAPP_STICKER_SIZE - 28);

  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(45 * 1024), '45.0 KB');
  assert.equal(sanitizeFilename('Çay Tamamdır! 🍵', 'gif'), 'cay-tamamdir');
}

console.log('ALL GIF89A & STICKER TESTS PASSED');
