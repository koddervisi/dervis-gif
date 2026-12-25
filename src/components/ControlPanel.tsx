import { CheckCircle2, Download, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import type { Dict } from '../i18n';
import { MAX_GIF_FPS, MIN_GIF_FPS } from '../utils/gifEncoder';
import type { GifSettings, StickerSettings, StickerShape } from '../utils/mediaCanvas';
import type { StudioMode } from './TopBar';

interface ControlPanelProps {
  t: Dict;
  mode: StudioMode;
  gifSettings: GifSettings;
  onGifSettingsChange: (next: GifSettings) => void;
  stickerSettings: StickerSettings;
  onStickerSettingsChange: (next: StickerSettings) => void;
  onDownloadGif: () => void;
  onDownloadWebp: () => void;
  isEncodingGif: boolean;
  canDownloadGif: boolean;
  canDownloadWebp: boolean;
  lastToast: string | null;
}

export function ControlPanel({
  t,
  mode,
  gifSettings,
  onGifSettingsChange,
  stickerSettings,
  onStickerSettingsChange,
  onDownloadGif,
  onDownloadWebp,
  isEncodingGif,
  canDownloadGif,
  canDownloadWebp,
  lastToast,
}: ControlPanelProps) {
  const shapes: { id: StickerShape; label: string; testid: string }[] = [
    { id: 'squircle', label: t.shapeSquircle, testid: 'shape-squircle' },
    { id: 'circle', label: t.shapeCircle, testid: 'shape-circle' },
    { id: 'badge', label: t.shapeBadge, testid: 'shape-badge' },
  ];

  return (
    <aside className="flex h-full flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-[#111216] p-3.5">
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-zinc-100">
            <SlidersHorizontal className="h-4 w-4 text-blue-400" />
            <span>{t.panelTitle}</span>
          </div>
          <span className="rounded-md border border-white/10 bg-[#09090b] px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-400">
            {mode === 'gif' ? 'GIF89a' : 'WEBP 512'}
          </span>
        </div>

        {mode === 'gif' ? (
          <div className="space-y-3">
            {/* FPS Slider */}
            <div className="rounded-xl border border-white/10 bg-[#16181f] p-3">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-200">{t.fpsLabel}</span>
                <span
                  data-testid="fps-value"
                  className="font-mono font-bold text-blue-400"
                >
                  {gifSettings.fps} FPS
                </span>
              </div>
              <input
                data-testid="slider-fps"
                type="range"
                min={MIN_GIF_FPS}
                max={MAX_GIF_FPS}
                step={1}
                value={gifSettings.fps}
                onChange={(e) =>
                  onGifSettingsChange({ ...gifSettings, fps: Number(e.target.value) })
                }
                className="h-1.5 w-full cursor-pointer accent-blue-500"
              />
              <div className="mt-1 flex justify-between font-mono text-[10px] text-zinc-500">
                <span>{MIN_GIF_FPS} fps</span>
                <span>{MAX_GIF_FPS} fps</span>
              </div>
            </div>

            {/* Output Width */}
            <div>
              <div className="mb-1.5 font-mono text-[11px] font-semibold text-zinc-400">
                {t.widthLabel}
              </div>
              <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/10 bg-[#09090b] p-1">
                {[360, 480, 600].map((w) => (
                  <button
                    key={w}
                    type="button"
                    data-testid={`gif-width-${w}`}
                    onClick={() => onGifSettingsChange({ ...gifSettings, width: w })}
                    className={`rounded-lg py-1.5 font-mono text-xs font-bold transition ${
                      gifSettings.width === w
                        ? 'bg-blue-500 text-white'
                        : 'text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    {w}px
                  </button>
                ))}
              </div>
            </div>

            {/* Loop toggle */}
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#16181f] px-3 py-2.5">
              <span className="text-xs font-semibold text-zinc-200">{t.loopLabel}</span>
              <button
                type="button"
                data-testid="toggle-loop"
                onClick={() =>
                  onGifSettingsChange({ ...gifSettings, loop: !gifSettings.loop })
                }
                className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold transition ${
                  gifSettings.loop
                    ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300'
                    : 'border-white/15 bg-[#09090b] text-zinc-400'
                }`}
              >
                {gifSettings.loop ? t.loopOn : t.loopOff}
              </button>
            </div>

            {/* Optional GIF Caption */}
            <div>
              <label
                htmlFor="gif-caption-input"
                className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-400"
              >
                {t.captionLabel}
              </label>
              <input
                id="gif-caption-input"
                data-testid="input-gif-caption"
                type="text"
                maxLength={32}
                value={gifSettings.caption}
                placeholder={t.captionPlaceholder}
                onChange={(e) =>
                  onGifSettingsChange({ ...gifSettings, caption: e.target.value })
                }
                className="w-full rounded-xl border border-white/15 bg-[#09090b] px-3 py-2 text-xs font-semibold text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-blue-500"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Cutout Shape */}
            <div>
              <div className="mb-1.5 font-mono text-[11px] font-semibold text-zinc-400">
                {t.stickerShapeLabel}
              </div>
              <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/10 bg-[#09090b] p-1">
                {shapes.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    data-testid={s.testid}
                    onClick={() =>
                      onStickerSettingsChange({ ...stickerSettings, shape: s.id })
                    }
                    className={`rounded-lg py-1.5 text-xs font-bold transition ${
                      stickerSettings.shape === s.id
                        ? 'bg-emerald-500 text-[#04140d]'
                        : 'text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* White Sticker Border Toggle + Thickness */}
            <div className="space-y-2.5 rounded-xl border border-white/10 bg-[#16181f] p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-200">
                  {t.borderToggleLabel}
                </span>
                <button
                  type="button"
                  data-testid="toggle-sticker-border"
                  onClick={() =>
                    onStickerSettingsChange({
                      ...stickerSettings,
                      showBorder: !stickerSettings.showBorder,
                    })
                  }
                  className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold transition ${
                    stickerSettings.showBorder
                      ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300'
                      : 'border-white/15 bg-[#09090b] text-zinc-400'
                  }`}
                >
                  {stickerSettings.showBorder ? 'ON' : 'OFF'}
                </button>
              </div>

              {stickerSettings.showBorder && (
                <div>
                  <div className="mb-1 flex items-center justify-between text-[11px]">
                    <span className="text-zinc-400">{t.borderSizeLabel}</span>
                    <span className="font-mono font-bold text-emerald-400">
                      {stickerSettings.borderPx}px
                    </span>
                  </div>
                  <input
                    data-testid="slider-border-px"
                    type="range"
                    min={6}
                    max={22}
                    step={2}
                    value={stickerSettings.borderPx}
                    onChange={(e) =>
                      onStickerSettingsChange({
                        ...stickerSettings,
                        borderPx: Number(e.target.value),
                      })
                    }
                    className="h-1.5 w-full cursor-pointer accent-emerald-500"
                  />
                </div>
              )}
            </div>

            {/* Sticker Text + Quick Pills */}
            <div>
              <label
                htmlFor="sticker-text-input"
                className="mb-1.5 block font-mono text-[11px] font-semibold text-zinc-400"
              >
                {t.stickerTextLabel}
              </label>
              <input
                id="sticker-text-input"
                data-testid="input-sticker-text"
                type="text"
                maxLength={24}
                value={stickerSettings.text}
                placeholder={t.stickerTextPlaceholder}
                onChange={(e) =>
                  onStickerSettingsChange({ ...stickerSettings, text: e.target.value })
                }
                className="w-full rounded-xl border border-white/15 bg-[#09090b] px-3 py-2 text-xs font-bold text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-emerald-500"
              />
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {t.stickerPresets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() =>
                      onStickerSettingsChange({ ...stickerSettings, text: preset })
                    }
                    className="truncate rounded-lg border border-white/10 bg-[#16181f] px-2 py-1 text-[11px] font-semibold text-zinc-300 transition hover:border-emerald-500/40 hover:text-emerald-300"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Export CTA + 0-Byte Banner */}
      <div className="space-y-2 border-t border-white/10 pt-3">
        {mode === 'gif' ? (
          <button
            type="button"
            data-testid="btn-download-gif"
            disabled={!canDownloadGif || isEncodingGif}
            onClick={onDownloadGif}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-500 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-blue-500/25 transition hover:bg-blue-400 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Download className="h-4 w-4" />
            <span>{isEncodingGif ? t.encodingGif : t.downloadGif}</span>
          </button>
        ) : (
          <button
            type="button"
            data-testid="btn-download-webp"
            disabled={!canDownloadWebp}
            onClick={onDownloadWebp}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-xs font-extrabold text-[#04140d] shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Download className="h-4 w-4" />
            <span>{t.downloadWebp}</span>
          </button>
        )}

        {lastToast ? (
          <div
            data-testid="download-toast"
            className="flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/12 px-2.5 py-2 text-[11px] font-semibold text-emerald-300"
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>{lastToast}</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#09090b] px-2.5 py-2 font-mono text-[10px] text-zinc-400">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
            <span>{t.zeroByteBanner}</span>
          </div>
        )}
      </div>
    </aside>
  );
}
