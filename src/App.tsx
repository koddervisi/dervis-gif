import { useEffect, useRef, useState } from 'react';
import { Film, ShieldCheck, Sparkles, Sticker, Upload } from 'lucide-react';
import { ControlPanel } from './components/ControlPanel';
import { StudioStage } from './components/StudioStage';
import { TopBar, type StudioMode } from './components/TopBar';
import { detectInitialLang, I18N, type Lang } from './i18n';
import { sanitizeFilename } from './utils/gifEncoder';
import {
  buildAnimatedGifBlob,
  buildWhatsAppStickerWebp,
  decodeImageFile,
  extractVideoFrames,
  generateDemoFrames,
  type GifSettings,
  type RenderedSticker,
  type SourceFrame,
  type StickerSettings,
} from './utils/mediaCanvas';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectInitialLang());
  const t = I18N[lang];

  const [mode, setMode] = useState<StudioMode>('gif');
  const [frames, setFrames] = useState<SourceFrame[]>([]);
  const [selectedFrameIdx, setSelectedFrameIdx] = useState(0);
  const [dragActive, setDragActive] = useState(false);

  const [gifSettings, setGifSettings] = useState<GifSettings>({
    fps: 8,
    loop: true,
    width: 480,
    caption: I18N[detectInitialLang()].defaultGifCaption,
  });

  const [stickerSettings, setStickerSettings] = useState<StickerSettings>({
    text: I18N[detectInitialLang()].defaultStickerText,
    borderPx: 14,
    showBorder: true,
    shape: 'squircle',
  });

  const [gifOutput, setGifOutput] = useState<{
    blob: Blob;
    url: string;
    width: number;
    height: number;
  } | null>(null);
  const [isEncodingGif, setIsEncodingGif] = useState(false);

  const [stickerOutput, setStickerOutput] = useState<RenderedSticker | null>(null);
  const [lastToast, setLastToast] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleLangChange = (next: Lang) => {
    setLang(next);
    setGifSettings((prev) => ({
      ...prev,
      caption:
        prev.caption === I18N.tr.defaultGifCaption || prev.caption === I18N.en.defaultGifCaption
          ? I18N[next].defaultGifCaption
          : prev.caption,
    }));
    setStickerSettings((prev) => ({
      ...prev,
      text:
        prev.text === I18N.tr.defaultStickerText || prev.text === I18N.en.defaultStickerText
          ? I18N[next].defaultStickerText
          : prev.text,
    }));
    try {
      localStorage.setItem('dervis-gif-lang', next);
    } catch {
      // ignore storage errors
    }
    const url = new URL(window.location.href);
    url.searchParams.set('lang', next);
    window.history.replaceState({}, '', url.toString());
  };

  // Re-encode live animated GIF whenever frames or GIF settings change
  useEffect(() => {
    if (frames.length === 0) {
      setGifOutput((prev) => {
        if (prev) URL.revokeObjectURL(prev.url);
        return null;
      });
      return;
    }
    setIsEncodingGif(true);
    const timer = window.setTimeout(() => {
      try {
        const res = buildAnimatedGifBlob(frames, gifSettings);
        const url = URL.createObjectURL(res.blob);
        setGifOutput((prev) => {
          if (prev) URL.revokeObjectURL(prev.url);
          return { ...res, url };
        });
      } finally {
        setIsEncodingGif(false);
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [frames, gifSettings]);

  // Re-render 512x512 WhatsApp WebP sticker whenever selected frame or sticker settings change
  useEffect(() => {
    const activeFrame = frames[selectedFrameIdx] ?? frames[0];
    if (!activeFrame) {
      setStickerOutput((prev) => {
        if (prev) URL.revokeObjectURL(prev.url);
        return null;
      });
      return;
    }
    let cancelled = false;
    buildWhatsAppStickerWebp(activeFrame.canvas, stickerSettings).then((rendered) => {
      if (cancelled) {
        URL.revokeObjectURL(rendered.url);
        return;
      }
      setStickerOutput((prev) => {
        if (prev) URL.revokeObjectURL(prev.url);
        return rendered;
      });
    });
    return () => {
      cancelled = true;
    };
  }, [frames, selectedFrameIdx, stickerSettings]);

  const handleLoadDemo = () => {
    const demo = generateDemoFrames(lang);
    setFrames(demo);
    setSelectedFrameIdx(0);
    setLastToast(null);
  };

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const added: SourceFrame[] = [];
    for (let i = 0; i < fileList.length; i++) {
      const f = fileList[i];
      try {
        if (f.type.startsWith('video/')) {
          const extracted = await extractVideoFrames(f, 10);
          added.push(...extracted);
        } else if (f.type.startsWith('image/')) {
          added.push(await decodeImageFile(f));
        }
      } catch {
        // skip unsupported/unreadable files
      }
    }
    if (added.length > 0) {
      setFrames((prev) => [...prev, ...added]);
      setLastToast(null);
    }
  };

  const handleDownloadGif = () => {
    if (!gifOutput) return;
    const stem = sanitizeFilename(gifSettings.caption || 'dervis-animasyon', 'dervis-gif');
    triggerDownload(gifOutput.blob, `${stem}.gif`);
    setLastToast(t.downloadedToastGif);
  };

  const handleDownloadWebp = () => {
    if (!stickerOutput) return;
    const stem = sanitizeFilename(stickerSettings.text || 'dervis-cikartma', 'dervis-sticker');
    triggerDownload(stickerOutput.blob, `${stem}-512x512.webp`);
    setLastToast(t.downloadedToastWebp);
  };

  const handleClear = () => {
    setFrames([]);
    setSelectedFrameIdx(0);
    setLastToast(null);
  };

  const handleRemoveFrame = (idx: number) => {
    setFrames((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((_, i) => i !== idx);
      setSelectedFrameIdx((cur) => Math.min(cur, next.length - 1));
      return next;
    });
  };

  return (
    <div className="studio-grid-bg flex h-screen flex-col overflow-hidden">
      <TopBar
        lang={lang}
        t={t}
        mode={mode}
        onLangChange={handleLangChange}
        onLoadDemo={handleLoadDemo}
        onClear={handleClear}
        onExportCurrent={mode === 'gif' ? handleDownloadGif : handleDownloadWebp}
        hasFrames={frames.length > 0}
        canExport={mode === 'gif' ? Boolean(gifOutput && !isEncodingGif) : Boolean(stickerOutput)}
      />

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,video/*"
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />

      <main className="mx-auto flex h-[calc(100vh-56px)] w-full max-w-6xl flex-col px-4 py-3">
        {frames.length === 0 ? (
          <div className="my-auto flex flex-col items-center text-center">
            <div className="mb-3 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/35 bg-blue-500/12 px-3 py-1 font-mono text-[11px] font-bold text-blue-300">
                <Film className="h-3.5 w-3.5" />
                GIF89a
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-3 py-1 font-mono text-[11px] font-bold text-emerald-300">
                <Sticker className="h-3.5 w-3.5" />
                WhatsApp 512×512 WebP
              </span>
            </div>

            <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight text-zinc-100 sm:text-4xl">
              {t.heroTitleA}{' '}
              <span className="text-emerald-400">{t.heroTitleAccent}</span>
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm text-zinc-400">{t.heroSub}</p>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                handleFiles(e.dataTransfer.files);
              }}
              className={`mt-6 flex w-full max-w-2xl flex-col items-center rounded-2xl border-2 border-dashed p-7 transition ${
                dragActive
                  ? 'border-emerald-400 bg-emerald-500/10'
                  : 'border-white/15 bg-[#111216]/90 hover:border-blue-500/50'
              }`}
            >
              <div className="flex h-13 w-13 items-center justify-center rounded-2xl border border-blue-500/35 bg-blue-500/12 text-blue-400">
                <Upload className="h-6 w-6" />
              </div>
              <div className="mt-3.5 text-base font-bold text-zinc-100">{t.dropTitle}</div>
              <div className="mt-1 font-mono text-xs text-zinc-400">{t.dropSub}</div>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-[#04140d] transition hover:bg-emerald-400"
                >
                  {t.selectFiles}
                </button>
                <button
                  type="button"
                  data-testid="btn-hero-demo"
                  onClick={handleLoadDemo}
                  className="flex items-center gap-2 rounded-xl border border-blue-500/45 bg-blue-500/15 px-5 py-2.5 text-sm font-bold text-blue-300 transition hover:bg-blue-500/25"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{t.loadDemoHero}</span>
                </button>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 font-mono text-xs text-zinc-400">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>{t.privacyFoot}</span>
            </div>
          </div>
        ) : (
          <div className="grid h-full min-h-0 grid-cols-1 gap-3 md:grid-cols-[1fr_300px]">
            <StudioStage
              t={t}
              mode={mode}
              onModeChange={setMode}
              frames={frames}
              selectedFrameIdx={selectedFrameIdx}
              onSelectFrame={setSelectedFrameIdx}
              onRemoveFrame={handleRemoveFrame}
              onAddMoreClick={() => fileInputRef.current?.click()}
              gifUrl={gifOutput?.url ?? null}
              gifBytes={gifOutput?.blob.size ?? 0}
              gifDimensions={
                gifOutput ? { width: gifOutput.width, height: gifOutput.height } : null
              }
              fps={gifSettings.fps}
              isEncodingGif={isEncodingGif}
              sticker={stickerOutput}
            />
            <ControlPanel
              t={t}
              mode={mode}
              gifSettings={gifSettings}
              onGifSettingsChange={setGifSettings}
              stickerSettings={stickerSettings}
              onStickerSettingsChange={setStickerSettings}
              onDownloadGif={handleDownloadGif}
              onDownloadWebp={handleDownloadWebp}
              isEncodingGif={isEncodingGif}
              canDownloadGif={Boolean(gifOutput)}
              canDownloadWebp={Boolean(stickerOutput)}
              lastToast={lastToast}
            />
          </div>
        )}
      </main>
    </div>
  );
}
