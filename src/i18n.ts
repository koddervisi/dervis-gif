export type Lang = 'tr' | 'en';

export interface Dict {
  appName: string;
  appSubtitle: string;
  privacyBadge: string;
  demoBtn: string;
  clearAll: string;
  topExportGif: string;
  topExportWebp: string;
  heroTitleA: string;
  heroTitleAccent: string;
  heroSub: string;
  dropTitle: string;
  dropSub: string;
  selectFiles: string;
  loadDemoHero: string;
  privacyFoot: string;
  modeGif: string;
  modeSticker: string;
  gifBadge: string;
  stickerBadge: string;
  framesLabel: string;
  addFrames: string;
  fpsLabel: string;
  loopLabel: string;
  loopOn: string;
  loopOff: string;
  widthLabel: string;
  captionLabel: string;
  captionPlaceholder: string;
  downloadGif: string;
  encodingGif: string;
  stickerShapeLabel: string;
  shapeSquircle: string;
  shapeCircle: string;
  shapeBadge: string;
  borderToggleLabel: string;
  borderSizeLabel: string;
  stickerTextLabel: string;
  stickerTextPlaceholder: string;
  downloadWebp: string;
  whatsappReady: string;
  whatsappLimitWarn: string;
  zeroByteBanner: string;
  downloadedToastGif: string;
  downloadedToastWebp: string;
  defaultGifCaption: string;
  defaultStickerText: string;
  stickerPresets: string[];
  panelTitle: string;
  selectedFrameHint: string;
}

export const I18N: Record<Lang, Dict> = {
  tr: {
    appName: 'Derviş GIF',
    appSubtitle: 'Filigransız HD GIF & WhatsApp Çıkartma',
    privacyBadge: '0 Byte Sunucu · Filigransız',
    demoBtn: 'Örnek Yükle',
    clearAll: 'Temizle',
    topExportGif: 'GIF İndir',
    topExportWebp: 'WebP İndir',
    heroTitleA: 'Filigransız HD GIF ve',
    heroTitleAccent: 'WhatsApp Çıkartma Stüdyosu',
    heroSub: 'Fotoğraf veya videonu seç — tarayıcında anında gerçek GIF89a animasyon veya 512×512 WhatsApp WebP çıkartması üret. 0 byte sunucuya gider.',
    dropTitle: 'Fotoğrafları veya Kısa Videoyu Buraya Bırak',
    dropSub: 'PNG · JPG · WebP · MP4/WebM · Filigransız · Üyeliksiz',
    selectFiles: 'Dosya Seç',
    loadDemoHero: 'Örnek Animasyon & Çıkartma Yükle',
    privacyFoot: 'Pure-TS GIF89a + Canvas WebP · İnternet kesilse bile cihazında çalışır',
    modeGif: 'HD GIF Yapıcı',
    modeSticker: 'WhatsApp Çıkartma',
    gifBadge: 'GERÇEK GIF89a',
    stickerBadge: '512×512 WEBP',
    framesLabel: 'Kareler',
    addFrames: '+ Kare Ekle',
    fpsLabel: 'Hız (FPS)',
    loopLabel: 'Sonsuz Döngü',
    loopOn: 'Açık (∞)',
    loopOff: '1 Kez',
    widthLabel: 'Çıkış Genişliği',
    captionLabel: 'GIF Alt Yazısı (Opsiyonel)',
    captionPlaceholder: 'Örn: ÇAY HAZIR 🍵',
    downloadGif: 'Filigransız .GIF İndir',
    encodingGif: 'GIF89a Kodlanıyor...',
    stickerShapeLabel: 'Kesim Şekli',
    shapeSquircle: 'Yumuşak',
    shapeCircle: 'Yuvarlak',
    shapeBadge: 'Rozet',
    borderToggleLabel: 'Beyaz Çıkartma Kenarı',
    borderSizeLabel: 'Kenar Kalınlığı',
    stickerTextLabel: 'Çıkartma Yazısı / Emoji',
    stickerTextPlaceholder: 'Örn: TAMAMDIR 🍵',
    downloadWebp: 'WhatsApp 512×512 .WebP İndir',
    whatsappReady: '≤ 100 KB · WhatsApp Hazır',
    whatsappLimitWarn: '> 100 KB',
    zeroByteBanner: '0 Byte Sunucu · %100 Tarayıcı İçi İşlem',
    downloadedToastGif: 'GIF89a indirildi — 0 byte sunucuya gitti',
    downloadedToastWebp: '512×512 WebP çıkartma indirildi (< 100 KB)',
    defaultGifCaption: 'FİLİGRANSIZ GIF',
    defaultStickerText: 'TAMAMDIR 🍵',
    stickerPresets: ['TAMAMDIR 🍵', 'HARİKA 🔥', 'BAŞARILI ✅', 'KOD HAZIR 💻'],
    panelTitle: 'Stüdyo Ayarları',
    selectedFrameHint: 'Çıkartma karesini seçmek için kareye tıkla',
  },
  en: {
    appName: 'Dervis GIF',
    appSubtitle: 'Watermark-Free HD GIF & WhatsApp Sticker',
    privacyBadge: '0 Bytes Server · No Watermark',
    demoBtn: 'Load Demo',
    clearAll: 'Clear',
    topExportGif: 'Download GIF',
    topExportWebp: 'Download WebP',
    heroTitleA: 'Watermark-Free HD GIF &',
    heroTitleAccent: 'WhatsApp Sticker Studio',
    heroSub: 'Drop photos or a short clip — encode a real looping GIF89a or 512×512 WhatsApp WebP sticker locally in your browser with 0 bytes uploaded.',
    dropTitle: 'Drop Photos or Short Video Here',
    dropSub: 'PNG · JPG · WebP · MP4/WebM · Zero Watermarks · No Signup',
    selectFiles: 'Choose Files',
    loadDemoHero: 'Load Demo Animation & Sticker',
    privacyFoot: 'Pure-TS GIF89a + Canvas WebP · Runs 100% offline on your device',
    modeGif: 'HD GIF Maker',
    modeSticker: 'WhatsApp Sticker',
    gifBadge: 'REAL GIF89a',
    stickerBadge: '512×512 WEBP',
    framesLabel: 'Frames',
    addFrames: '+ Add Frames',
    fpsLabel: 'Speed (FPS)',
    loopLabel: 'Infinite Loop',
    loopOn: 'On (∞)',
    loopOff: 'Once',
    widthLabel: 'Output Width',
    captionLabel: 'GIF Caption (Optional)',
    captionPlaceholder: 'e.g. SHIP IT 🚀',
    downloadGif: 'Download .GIF (No Watermark)',
    encodingGif: 'Encoding GIF89a...',
    stickerShapeLabel: 'Cutout Shape',
    shapeSquircle: 'Squircle',
    shapeCircle: 'Circle',
    shapeBadge: 'Badge',
    borderToggleLabel: 'White Sticker Outline',
    borderSizeLabel: 'Outline Thickness',
    stickerTextLabel: 'Sticker Text / Emoji',
    stickerTextPlaceholder: 'e.g. DONE DEAL 🍵',
    downloadWebp: 'Download 512×512 .WebP',
    whatsappReady: '≤ 100 KB · WhatsApp Ready',
    whatsappLimitWarn: '> 100 KB',
    zeroByteBanner: '0 Bytes Uploaded · 100% Local Processing',
    downloadedToastGif: 'GIF89a downloaded — 0 bytes sent to server',
    downloadedToastWebp: '512×512 WebP sticker downloaded (< 100 KB)',
    defaultGifCaption: 'ZERO WATERMARK',
    defaultStickerText: 'DONE DEAL 🍵',
    stickerPresets: ['DONE DEAL 🍵', 'SHIP IT 🚀', 'ON FIRE 🔥', 'CLEAN CODE 💻'],
    panelTitle: 'Studio Controls',
    selectedFrameHint: 'Click any frame to use for Sticker mode',
  },
};

export function detectInitialLang(): Lang {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('lang');
    if (q === 'en' || q === 'tr') return q;
    try {
      const saved = localStorage.getItem('dervis-gif-lang');
      if (saved === 'en' || saved === 'tr') return saved;
    } catch {
      // ignore
    }
  }
  return 'tr';
}
