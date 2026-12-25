import { Film, Plus, Sticker, X } from 'lucide-react';
import type { Dict } from '../i18n';
import { estimateGifDurationSec, formatBytes } from '../utils/gifEncoder';
import type { RenderedSticker, SourceFrame } from '../utils/mediaCanvas';
import type { StudioMode } from './TopBar';

interface StudioStageProps {
  t: Dict;
  mode: StudioMode;
  onModeChange: (mode: StudioMode) => void;
  frames: SourceFrame[];
  selectedFrameIdx: number;
  onSelectFrame: (index: number) => void;
  onRemoveFrame: (index: number) => void;
  onAddMoreClick: () => void;
  gifUrl: string | null;
  gifBytes: number;
  gifDimensions: { width: number; height: number } | null;
  fps: number;
  isEncodingGif: boolean;
  sticker: RenderedSticker | null;
}

export function StudioStage({
  t,
  mode,
  onModeChange,
  frames,
  selectedFrameIdx,
  onSelectFrame,
  onRemoveFrame,
  onAddMoreClick,
  gifUrl,
  gifBytes,
  gifDimensions,
  fps,
  isEncodingGif,
  sticker,
}: StudioStageProps) {
  const durationSec = estimateGifDurationSec(frames.length, fps);

  return (
    <section className="flex h-full min-h-0 flex-col gap-2.5">
      {/* Mode Switcher + Live Output Telemetry */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#111216] px-3 py-2">
        <div
          role="tablist"
          aria-label="Studio Mode"
          className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#09090b] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'gif'}
            data-testid="tab-mode-gif"
            onClick={() => onModeChange('gif')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              mode === 'gif'
                ? 'bg-blue-500 text-white shadow-sm shadow-blue-500/30'
                : 'text-zinc-400 hover:text-zinc-100'
            }`}
          >
            <Film className="h-3.5 w-3.5" />
            <span>{t.modeGif}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'sticker'}
            data-testid="tab-mode-sticker"
            onClick={() => onModeChange('sticker')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              mode === 'sticker'
                ? 'bg-emerald-500 text-[#04140d] shadow-sm shadow-emerald-500/30'
                : 'text-zinc-400 hover:text-zinc-100'
            }`}
          >
            <Sticker className="h-3.5 w-3.5" />
            <span>{t.modeSticker}</span>
          </button>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px]">
          {mode === 'gif' ? (
            <>
              <span className="rounded-md border border-blue-500/30 bg-blue-500/12 px-2 py-1 font-bold text-blue-300">
                {t.gifBadge}
              </span>
              {gifDimensions && (
                <span className="rounded-md border border-white/10 bg-[#09090b] px-2 py-1 text-zinc-300">
                  {gifDimensions.width}×{gifDimensions.height} · {fps} FPS · {durationSec}s
                </span>
              )}
              <span
                data-testid="gif-size-badge"
                className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 font-semibold text-emerald-300"
              >
                {isEncodingGif ? '...' : formatBytes(gifBytes)}
              </span>
            </>
          ) : (
            <>
              <span className="rounded-md border border-emerald-500/30 bg-emerald-500/12 px-2 py-1 font-bold text-emerald-300">
                {t.stickerBadge}
              </span>
              {sticker && (
                <span
                  data-testid="sticker-size-badge"
                  className={`rounded-md border px-2 py-1 font-semibold ${
                    sticker.underWhatsAppLimit
                      ? 'border-emerald-500/35 bg-emerald-500/12 text-emerald-300'
                      : 'border-amber-500/40 bg-amber-500/12 text-amber-300'
                  }`}
                >
                  {formatBytes(sticker.bytes)} ·{' '}
                  {sticker.underWhatsAppLimit ? t.whatsappReady : t.whatsappLimitWarn}
                </span>
              )}
            </>
          )}
        </div>
      </div>

      {/* Live Preview Stage */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#111216] p-4">
        {mode === 'gif' ? (
          gifUrl ? (
            <img
              data-testid="gif-preview-img"
              src={gifUrl}
              alt="Animated GIF preview"
              className="max-h-full max-w-full rounded-xl border border-white/10 object-contain shadow-2xl shadow-black/60"
            />
          ) : (
            <div className="font-mono text-xs text-zinc-400">{t.encodingGif}</div>
          )
        ) : (
          <div className="checker-bg flex aspect-square h-full max-h-[410px] items-center justify-center rounded-2xl border border-white/15 p-3 shadow-2xl shadow-black/60">
            {sticker ? (
              <img
                data-testid="sticker-preview-img"
                src={sticker.url}
                alt="WhatsApp 512x512 WebP Sticker preview"
                className="h-full w-full object-contain"
              />
            ) : null}
          </div>
        )}
      </div>

      {/* Filmstrip Frame Selector */}
      <div className="rounded-2xl border border-white/10 bg-[#111216] px-3 py-2.5">
        <div className="mb-1.5 flex items-center justify-between text-[11px]">
          <span className="font-mono font-semibold text-zinc-300">
            {t.framesLabel} ({frames.length})
          </span>
          <span className="text-zinc-400">{t.selectedFrameHint}</span>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
          {frames.map((frame, i) => {
            const active = i === selectedFrameIdx;
            return (
              <div
                key={frame.id}
                onClick={() => onSelectFrame(i)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onSelectFrame(i);
                }}
                className={`group relative h-14 w-20 shrink-0 cursor-pointer overflow-hidden rounded-lg border transition ${
                  active
                    ? 'border-emerald-400 ring-2 ring-emerald-500/30'
                    : 'border-white/10 hover:border-white/30'
                }`}
              >
                <img
                  src={frame.previewUrl}
                  alt={frame.label}
                  className="h-full w-full object-cover"
                />
                <span className="absolute bottom-0.5 left-1 rounded bg-black/75 px-1 font-mono text-[9px] font-bold text-zinc-200">
                  #{i + 1}
                </span>
                {frames.length > 1 && (
                  <button
                    type="button"
                    aria-label="Remove frame"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveFrame(i);
                    }}
                    className="absolute right-0.5 top-0.5 hidden rounded bg-black/80 p-0.5 text-zinc-300 hover:text-rose-400 group-hover:block"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}

          <button
            type="button"
            onClick={onAddMoreClick}
            className="flex h-14 shrink-0 items-center gap-1 rounded-lg border border-dashed border-white/20 bg-[#09090b] px-3 text-xs font-semibold text-zinc-300 transition hover:border-blue-400 hover:text-blue-300"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t.addFrames}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
