// Ludoteca v3.0 — Módulo Lazy: Tarjetas PNG 2× Retina (2160px, Claro/Oscuro, Desglose, Notas S+–F y Recuento del Día)
const SHARE_PNG_SCALE = 2;
const SHARE_PNG_MAX_PIXELS = 15500000; // Margen seguro bajo el límite 16.7M px de Safari iOS

function createHiDpiShareCanvas(logicalW, logicalH, targetScale = SHARE_PNG_SCALE) {
  let scale = targetScale;
  const maxScaleByArea = Math.sqrt(SHARE_PNG_MAX_PIXELS / Math.max(1, logicalW * logicalH));
  if (maxScaleByArea < scale) {
    scale = Math.max(1, Math.floor(maxScaleByArea * 100) / 100);
  }
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(logicalW * scale);
  canvas.height = Math.round(logicalH * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = true;
  if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
  return { canvas, ctx, scale };
}

const SHARE_FONT_CLAIM      = '"Fraunces", "Baskerville", Georgia, serif';
const SHARE_FONT_LUXURY     = '"Fraunces", "Baskerville", Georgia, serif';
const SHARE_FONT_TOLKIEN    = '"Fraunces", "Palatino Linotype", Georgia, serif';
const SHARE_FONT_FOLIO      = '"Fraunces", "Baskerville", Georgia, serif';
const SHARE_FONT_BAZAAR     = '"Yeseva One", "Fraunces", Georgia, serif';
const SHARE_FONT_AZULEJO    = '"Marcellus", "Palatino Linotype", Georgia, serif';
const SHARE_FONT_FLAMECRAFT = '"Berkshire Swash", "Lora", Georgia, serif';
const SHARE_FONT_WYRMSPAN   = '"Cinzel", "Lora", Georgia, serif';
const SHARE_FONT_WYRM_NUM   = '"Carter One", "Fredoka", "Space Grotesk", sans-serif';
const SHARE_FONT_STORY_NUM  = '"Lora", "Georgia", serif';
const SHARE_FONT_STORY_UI   = '"Nunito", "Manrope", system-ui, sans-serif';
const SHARE_FONT_COMIC      = '"Bangers", "Fredoka", "Space Grotesk", sans-serif';
const SHARE_FONT_COMIC_BODY = '"Fredoka", "Space Grotesk", sans-serif';
const SHARE_ROYAL_DISPLAY_FONT = SHARE_FONT_CLAIM;
const SHARE_ROYAL_SERIF_FONT   = SHARE_FONT_CLAIM;

let _royalShareFontsCssPromise = null;
let _royalShareFontsReadyPromise = null;

function injectRoyalShareFontsLink() {
  if (_royalShareFontsCssPromise) return _royalShareFontsCssPromise;
  _royalShareFontsCssPromise = new Promise((resolve) => {
    try {
      if (typeof document === 'undefined' || !document.head) { resolve(); return; }
      const linkId = 'ludo-royal-share-fonts-v9';
      let lk = document.getElementById(linkId);
      if (lk && lk.sheet) { resolve(); return; }
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve();
      };
      const timer = setTimeout(done, 3500);
      if (!lk) {
        lk = document.createElement('link');
        lk.id = linkId;
        lk.rel = 'stylesheet';
        lk.href = 'https://fonts.googleapis.com/css2?family=Bangers&family=Berkshire+Swash&family=Carter+One&family=Cinzel:wght@600;700;800&family=Fraunces:ital,opsz,wght@0,9..144,600;0,9..144,700;0,9..144,800;1,9..144,500;1,9..144,600&family=Fredoka:wght@600;700&family=Lora:ital,wght@0,600;0,700;1,500;1,600&family=Marcellus&family=Nunito:wght@700;800&family=Yeseva+One&display=swap';
        lk.addEventListener('load', done, { once: true });
        lk.addEventListener('error', done, { once: true });
        document.head.appendChild(lk);
      } else {
        lk.addEventListener('load', done, { once: true });
        lk.addEventListener('error', done, { once: true });
      }
    } catch (e) {
      resolve();
    }
  });
  return _royalShareFontsCssPromise;
}

// Inicia la descarga del CSS de Google Fonts en segundo plano en cuanto arranca la app (evita saltos en el 1er PNG!)
try {
  if (typeof document !== 'undefined') {
    if (document.head) injectRoyalShareFontsLink();
    else document.addEventListener('DOMContentLoaded', () => injectRoyalShareFontsLink(), { once: true });
  }
} catch (e) {}

async function ensureShareFontsReady() {
  if (_royalShareFontsReadyPromise) return _royalShareFontsReadyPromise;
  _royalShareFontsReadyPromise = (async () => {
    try {
      // 1) Espera primero a que descargue y se parsee la hoja @font-face de Google Fonts!
      await injectRoyalShareFontsLink();
      if (typeof document !== 'undefined' && document.fonts) {
        // 2) Carga explícitamente TODOS los pesos + tildes españolas + números (latin + latin-ext!)
        const sample = 'ÁÉÍÓÚÑáéíóúñ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const specs = [
          '400 48px "Berkshire Swash"',
          '700 48px "Berkshire Swash"',
          '400 48px "Carter One"',
          '400 24px "Carter One"',
          '600 24px "Cinzel"',
          '700 48px "Cinzel"',
          '800 52px "Cinzel"',
          '600 22px "Lora"',
          '700 48px "Lora"',
          'italic 500 20px "Lora"',
          'italic 600 20px "Lora"',
          'italic 700 32px "Lora"',
          '700 20px "Nunito"',
          '800 24px "Nunito"',
          '400 52px "Bangers"',
          '600 22px "Fredoka"',
          '700 44px "Fredoka"',
          '700 52px "Fraunces"',
          '800 52px "Fraunces"',
          'italic 500 20px "Fraunces"',
          '400 48px "Yeseva One"',
          '400 44px "Marcellus"',
        ];
        await Promise.race([
          Promise.allSettled(specs.map((sp) => document.fonts.load(sp, sample))),
          new Promise((resolve) => setTimeout(resolve, 3500)),
        ]);
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 800)),
        ]);
      }
    } catch (e) {}
  })();
  return _royalShareFontsReadyPromise;
}

function getDefaultShareTheme() {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

function getShareThemePalette(theme = 'dark') {
  const isLight = theme === 'light';
  if (isLight) {
    return {
      isLight: true,
      bgTop: '#EFF3F6',
      bgMid: '#F6F8FA',
      bgBot: '#EAEFF3',
      frameStroke: 'rgba(15, 23, 28, 0.09)',
      cardBg: '#FFFFFF',
      cardBgAlt: '#F8FAFC',
      cardStroke: 'rgba(15, 23, 28, 0.095)',
      heroTop: '#FFFFFF',
      heroBot: '#F8FAFB',
      heroStroke: 'rgba(15, 23, 28, 0.10)',
      winBoxBg: 'rgba(245, 158, 11, 0.085)',
      winBoxStroke: 'rgba(217, 119, 6, 0.34)',
      rowBg: '#FFFFFF',
      rowWinBg: '#FFFDF7',
      rowStroke: 'rgba(15, 23, 28, 0.085)',
      rowWinStroke: 'rgba(217, 119, 6, 0.40)',
      barTrack: 'rgba(15, 23, 28, 0.075)',
      inkStrong: '#101615',
      inkBody: '#27302E',
      inkMuted: '#5B6470',
      inkDim: '#7C8591',
      goldText: '#B45309',
      goldStrong: '#92400E',
      crownColor: '#D97706',
      emeraldText: '#047857',
      emeraldBg: 'rgba(16, 185, 129, 0.13)',
      roseText: '#BE123C',
      roseBg: 'rgba(225, 29, 72, 0.12)',
      chipBg: 'rgba(15, 23, 28, 0.055)',
      chipStroke: 'rgba(15, 23, 28, 0.10)',
      chipText: '#334155',
      shadowColor: 'rgba(15, 23, 28, 0.075)',
      iconBoxBorder: 'rgba(15, 23, 28, 0.10)',
      watermarkAlpha: 0.065,
      glowAlphaHex: '22',
    };
  }
  return {
    isLight: false,
    bgTop: '#080C0C',
    bgMid: '#0E1514',
    bgBot: '#090C0C',
    frameStroke: 'rgba(255, 255, 255, 0.10)',
    cardBg: '#121918',
    cardBgAlt: 'rgba(255, 255, 255, 0.045)',
    cardStroke: 'rgba(255, 255, 255, 0.095)',
    heroTop: '#121A18',
    heroBot: '#0B100F',
    heroStroke: 'rgba(255, 255, 255, 0.12)',
    winBoxBg: 'rgba(255, 255, 255, 0.055)',
    winBoxStroke: 'rgba(251, 191, 36, 0.36)',
    rowBg: 'rgba(255, 255, 255, 0.045)',
    rowWinBg: 'rgba(251, 191, 36, 0.09)',
    rowStroke: 'rgba(255, 255, 255, 0.085)',
    rowWinStroke: 'rgba(251, 191, 36, 0.42)',
    barTrack: 'rgba(255, 255, 255, 0.09)',
    inkStrong: '#FFFFFF',
    inkBody: 'rgba(255, 255, 255, 0.88)',
    inkMuted: 'rgba(255, 255, 255, 0.64)',
    inkDim: 'rgba(255, 255, 255, 0.44)',
    goldText: '#FCD34D',
    goldStrong: '#FDE68A',
    crownColor: '#FBBF24',
    emeraldText: '#6EE7B7',
    emeraldBg: 'rgba(16, 185, 129, 0.22)',
    roseText: '#FDA4AF',
    roseBg: 'rgba(244, 63, 94, 0.22)',
    chipBg: 'rgba(255, 255, 255, 0.09)',
    chipStroke: 'rgba(255, 255, 255, 0.14)',
    chipText: 'rgba(255, 255, 255, 0.86)',
    shadowColor: 'rgba(0, 0, 0, 0.32)',
    iconBoxBorder: 'rgba(255, 255, 255, 0.22)',
    watermarkAlpha: 0.09,
    glowAlphaHex: '44',
  };
}

const SHARE_STYLE_STORAGE_KEY = 'ludoteca_share_style_v1';

function getDefaultShareStyle() {
  try {
    const saved = localStorage.getItem(SHARE_STYLE_STORAGE_KEY);
    if (saved === 'classic' || saved === 'editorial') return saved;
  } catch (e) {}
  return 'editorial';
}

function setDefaultShareStyle(style) {
  try {
    localStorage.setItem(SHARE_STYLE_STORAGE_KEY, style === 'classic' ? 'classic' : 'editorial');
  } catch (e) {}
}

function renderShareStyleToggleHtml(activeStyle = 'editorial', secondLabel = 'Clásico') {
  const isEd = activeStyle !== 'classic';
  return `
    <div class="share-theme-switch" role="group" aria-label="Diseño de tarjeta PNG">
      <button type="button" data-share-style="editorial"
        class="btn-tap share-theme-btn ${isEd ? 'is-active' : ''}">
        <span>Editorial</span>
      </button>
      <button type="button" data-share-style="classic"
        class="btn-tap share-theme-btn ${!isEd ? 'is-active' : ''}">
        <span>${esc(secondLabel || 'Clásico')}</span>
      </button>
    </div>
  `;
}

let _shareGrainPatternLight = null;
let _shareGrainPatternDark = null;

function drawEditorialPaperGrain(ctx, x, y, w, h, isDark = false) {
  try {
    let patCanvas = isDark ? _shareGrainPatternDark : _shareGrainPatternLight;
    if (!patCanvas) {
      patCanvas = document.createElement('canvas');
      patCanvas.width = 128;
      patCanvas.height = 128;
      const pctx = patCanvas.getContext('2d');
      const imgData = pctx.createImageData(128, 128);
      const d = imgData.data;
      let seed = isDark ? 1337 : 4242;
      for (let i = 0; i < d.length; i += 4) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        const v = (seed >>> 24) & 255;
        d[i] = v;
        d[i + 1] = v;
        d[i + 2] = v;
        d[i + 3] = isDark ? 9 : 11;
      }
      pctx.putImageData(imgData, 0, 0);
      if (isDark) _shareGrainPatternDark = patCanvas;
      else _shareGrainPatternLight = patCanvas;
    }
    const pat = ctx.createPattern(patCanvas, 'repeat');
    if (pat) {
      ctx.save();
      ctx.fillStyle = pat;
      ctx.fillRect(x, y, w, h);
      ctx.restore();
    }
  } catch (e) {}
}

function drawEditorialBrandFooter(ctx, W, footerY, leftText = '', isDark = false, hasVioletDot = false) {
  const padX = 64;
  ctx.save();
  if (leftText) {
    ctx.font = '600 14px "IBM Plex Mono", monospace';
    ctx.fillStyle = isDark ? '#64748B' : '#6B7280';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    let lx = padX;
    if (hasVioletDot) {
      ctx.beginPath();
      ctx.arc(lx + 4.5, footerY - 0.5, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? '#C084FC' : '#7E22CE';
      ctx.fill();
      lx += 16;
    }
    ctx.fillText(canvasTruncateText(ctx, leftText, W - padX * 2 - 72), lx, footerY);
  }
  ctx.restore();
  // Solo el emblema del meeple dorado a la derecha (sin texto "Ludoteca")
  canvasDrawBrandHex(ctx, W - padX - 18, footerY, 17, !isDark);
}

function renderShareThemeToggleHtml(activeTheme = 'dark') {
  return `
    <div class="share-theme-switch" role="group" aria-label="Estilo de tarjeta PNG">
      <button type="button" data-share-theme="light"
        class="btn-tap share-theme-btn ${activeTheme === 'light' ? 'is-active' : ''}">
        <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
        <span>Claro</span>
      </button>
      <button type="button" data-share-theme="dark"
        class="btn-tap share-theme-btn ${activeTheme === 'dark' ? 'is-active' : ''}">
        <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
        <span>Oscuro</span>
      </button>
    </div>
  `;
}

function canvasRoundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function canvasTruncateText(ctx, text, maxW) {
  const s = String(text || '');
  if (ctx.measureText(s).width <= maxW) return s;
  let out = s;
  while (out.length > 1 && ctx.measureText(out + '…').width > maxW) {
    out = out.slice(0, -1);
  }
  return out + '…';
}

function canvasDrawCrown(ctx, x, y, size = 22, color = '#FBBF24') {
  ctx.save();
  ctx.translate(x, y);
  const sc = size / 24;
  ctx.scale(sc, sc);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(3, 18); ctx.lineTo(21, 18); ctx.lineTo(21, 20); ctx.lineTo(3, 20); ctx.closePath();
  ctx.moveTo(3, 16); ctx.lineTo(5, 7); ctx.lineTo(9.8, 11.2); ctx.lineTo(12, 5);
  ctx.lineTo(14.2, 11.2); ctx.lineTo(19, 7); ctx.lineTo(21, 16); ctx.closePath();
  ctx.fill();
  ctx.restore();
}

const SHARE_STAR_PTS = [
  [12.00,  2.35],
  [14.96,  8.33],
  [21.56,  9.29],
  [16.78, 13.94],
  [17.91, 20.51],
  [12.00, 17.40],
  [ 6.09, 20.51],
  [ 7.22, 13.94],
  [ 2.44,  9.29],
  [ 9.04,  8.33],
];

function canvasGetTextVisualMidY(ctx, textY, sample = '0', fallbackOffset = 0) {
  try {
    const m = ctx.measureText(sample);
    if (typeof m.actualBoundingBoxAscent === 'number' && typeof m.actualBoundingBoxDescent === 'number') {
      const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      if (h > 1) return textY + (m.actualBoundingBoxDescent - m.actualBoundingBoxAscent) / 2;
    }
  } catch (e) {}
  return textY + fallbackOffset;
}

let _cachedShareStarFontSpec = null;

function getShareStarGlyphFontSpec() {
  if (_cachedShareStarFontSpec) return _cachedShareStarFontSpec;
  const fallbackFamily = '"Apple Symbols", "Segoe UI Symbol", "Noto Sans Symbols 2", "SF Pro Text", -apple-system, sans-serif';
  let family = fallbackFamily;
  let weight = '400';
  let gotDom = false;
  try {
    if (typeof document !== 'undefined' && document.body && typeof window !== 'undefined' && window.getComputedStyle) {
      const probe = document.createElement('span');
      probe.className = 'star-glyph';
      probe.textContent = '★';
      probe.style.cssText = 'position:fixed;left:-9999px;top:-9999px;visibility:hidden;pointer-events:none;font-size:16px;line-height:1;';
      document.body.appendChild(probe);
      const cs = window.getComputedStyle(probe);
      if (cs && cs.fontFamily && cs.fontFamily.trim()) family = cs.fontFamily.trim();
      if (cs && cs.fontWeight && cs.fontWeight.trim()) weight = cs.fontWeight.trim();
      probe.remove();
      gotDom = true;
    }
  } catch (e) {}
  const spec = { family, weight };
  if (gotDom) _cachedShareStarFontSpec = spec;
  return spec;
}

function canvasDrawRoundedStar(ctx, cx, cy, size = 14, color = '#FBBF24') {
  ctx.save();
  const { family, weight } = getShareStarGlyphFontSpec();
  const glyph = '★';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${family}`;

  let drawn = false;
  try {
    const m1 = ctx.measureText(glyph);
    if (m1 && m1.width > 0) {
      const hasBox = typeof m1.actualBoundingBoxAscent === 'number' && typeof m1.actualBoundingBoxDescent === 'number';
      if (hasBox) {
        const rawH = m1.actualBoundingBoxAscent + m1.actualBoundingBoxDescent;
        if (rawH > 0.5) {
          const adjPx = Math.max(size * 0.85, Math.min(size * 1.75, size * (size / rawH)));
          ctx.font = `${weight} ${adjPx.toFixed(2)}px ${family}`;
        }
        const m = ctx.measureText(glyph);
        const drawX = (typeof m.actualBoundingBoxLeft === 'number' && typeof m.actualBoundingBoxRight === 'number')
          ? cx + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2
          : cx;
        const drawY = cy + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
        ctx.fillText(glyph, drawX, drawY);
        drawn = true;
      } else {
        ctx.textBaseline = 'middle';
        ctx.fillText(glyph, cx, cy);
        drawn = true;
      }
    }
  } catch (e) {}

  if (!drawn) {
    ctx.translate(cx, cy);
    const sc = size / 19.12;
    ctx.scale(sc, sc);
    ctx.translate(-12.0, -11.43);
    ctx.beginPath();
    for (let i = 0; i < SHARE_STAR_PTS.length; i++) {
      const pt = SHARE_STAR_PTS[i];
      if (i === 0) ctx.moveTo(pt[0], pt[1]);
      else ctx.lineTo(pt[0], pt[1]);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.restore();
}

function canvasMeasureTextWithStars(ctx, text, starSize = 12.5) {
  const parts = String(text || '').split('★');
  let w = 0;
  parts.forEach((pt, idx) => {
    w += ctx.measureText(pt).width;
    if (idx < parts.length - 1) w += starSize + 2;
  });
  return w;
}

function canvasDrawTextWithStars(ctx, text, x, y, { align = 'left', starSize = 12.5, starColor = '#FBBF24', sample = 'H', yOffset = 0 } = {}) {
  const str = String(text || '');
  if (!str.includes('★')) {
    ctx.textAlign = align;
    ctx.fillText(str, x, y);
    return;
  }
  const parts = str.split('★');
  const totalW = canvasMeasureTextWithStars(ctx, str, starSize);
  let curX = align === 'center' ? (x - totalW / 2) : (align === 'right' ? (x - totalW) : x);
  const starY = canvasGetTextVisualMidY(ctx, y, sample, 0) + yOffset;
  const savedAlign = ctx.textAlign;
  const savedFill = ctx.fillStyle;
  ctx.textAlign = 'left';
  parts.forEach((pt, idx) => {
    if (pt) {
      ctx.fillStyle = savedFill;
      ctx.fillText(pt, curX, y);
      curX += ctx.measureText(pt).width;
    }
    if (idx < parts.length - 1) {
      canvasDrawRoundedStar(ctx, curX + starSize / 2 + 1, starY, starSize, starColor);
      curX += starSize + 2;
    }
  });
  ctx.textAlign = savedAlign;
  ctx.fillStyle = savedFill;
}

function canvasDrawBrandHex(ctx, cx, cy, r, isLight = false) {
  ctx.save();
  if (typeof Path2D !== 'undefined' && typeof BRAND_MEEPLE_PATH === 'string') {
    const sc = (r * 1.95) / 36;
    ctx.translate(cx - 18 * sc, cy - 18 * sc);
    ctx.scale(sc, sc);
    if (isLight) {
      ctx.fillStyle = '#142620';
    } else {
      const grad = ctx.createLinearGradient(5, 3, 31, 34);
      grad.addColorStop(0, '#FFFDF6');
      grad.addColorStop(0.46, '#F9E5B4');
      grad.addColorStop(1, '#CE861B');
      ctx.fillStyle = grad;
    }
    ctx.fill(new Path2D(BRAND_MEEPLE_PATH));
  }
  ctx.restore();
}

function slugifyShareFilename(str, fallback = 'ludoteca') {
  const clean = String(str || fallback)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return clean || fallback;
}

function drawCenteredBrandFooter(ctx, W, H, pal, contentBottom = null) {
  const frameBottom = H - 36;
  const cy = contentBottom !== null
    ? Math.round((contentBottom + frameBottom) / 2)
    : (frameBottom - 44);
  const cx = W / 2;
  const r = 20;
  const halfBox = (r * 2.1) / 2;
  const gap = 22;
  const lineLen = 148;

  ctx.save();
  const lineColor = pal.isLight ? 'rgba(15, 23, 28, 0.14)' : 'rgba(255, 255, 255, 0.14)';
  const leftGrad = ctx.createLinearGradient(cx - halfBox - gap - lineLen, cy, cx - halfBox - gap, cy);
  leftGrad.addColorStop(0, 'rgba(0,0,0,0)');
  leftGrad.addColorStop(1, lineColor);
  ctx.strokeStyle = leftGrad;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - halfBox - gap - lineLen, cy);
  ctx.lineTo(cx - halfBox - gap, cy);
  ctx.stroke();

  const rightGrad = ctx.createLinearGradient(cx + halfBox + gap, cy, cx + halfBox + gap + lineLen, cy);
  rightGrad.addColorStop(0, lineColor);
  rightGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.strokeStyle = rightGrad;
  ctx.beginPath();
  ctx.moveTo(cx + halfBox + gap, cy);
  ctx.lineTo(cx + halfBox + gap + lineLen, cy);
  ctx.stroke();
  ctx.restore();

  canvasDrawBrandHex(ctx, cx, cy, r, pal.isLight);
}

function canvasMeasureMasteryPillWidth(ctx, gradeMeta) {
  if (!gradeMeta) return 0;
  ctx.save();
  ctx.font = '800 18px "Space Grotesk", "Manrope", sans-serif';
  const w = Math.max(46, Math.ceil(ctx.measureText(String(gradeMeta.id || 'B')).width) + 24);
  ctx.restore();
  return w;
}

function canvasDrawMasteryPill(ctx, x, y, gradeMeta, height = 34, isLight = false) {
  if (!gradeMeta) return 0;
  const label = String(gradeMeta.id || 'B');
  ctx.save();
  ctx.font = '800 18px "Space Grotesk", "Manrope", sans-serif';
  const w = Math.max(46, Math.ceil(ctx.measureText(label).width) + 24);
  canvasRoundRect(ctx, x, y, w, height, 10);
  ctx.fillStyle = (gradeMeta.color || '#10B981') + (isLight ? '1F' : '2E');
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = (gradeMeta.color || '#10B981') + (isLight ? '66' : '88');
  ctx.stroke();
  ctx.fillStyle = isLight ? (gradeMeta.colorDark || gradeMeta.color || '#0F172A') : (gradeMeta.colorLight || '#FFFFFF');
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + height * 0.69);
  ctx.restore();
  return w;
}

const MATCH_GRADE_PALETTE = {
  'S+': { id: 'S+', label: 'Exhibición', darkBg: 'rgba(244, 63, 94, 0.24)', darkStroke: '#FDE68A', darkText: '#FFF1F2', lightBg: '#E11D48', lightStroke: '#9F1239', lightText: '#FFFFFF' },
  'S':  { id: 'S',  label: 'Dominante',  darkBg: 'rgba(245, 158, 11, 0.24)', darkStroke: '#FBBF24', darkText: '#FDE68A', lightBg: '#F59E0B', lightStroke: '#B45309', lightText: '#FFFFFF' },
  'A':  { id: 'A',  label: 'Sólido',     darkBg: 'rgba(16, 185, 129, 0.22)', darkStroke: '#34D399', darkText: '#6EE7B7', lightBg: 'rgba(16, 185, 129, 0.16)', lightStroke: 'rgba(5, 150, 105, 0.45)', lightText: '#047857' },
  'B':  { id: 'B',  label: 'En pelea',   darkBg: 'rgba(59, 130, 246, 0.22)', darkStroke: '#60A5FA', darkText: '#BFDBFE', lightBg: 'rgba(37, 99, 235, 0.14)', lightStroke: 'rgba(37, 99, 235, 0.40)', lightText: '#1D4ED8' },
  'C':  { id: 'C',  label: 'Justito',    darkBg: 'rgba(148, 163, 184, 0.18)', darkStroke: 'rgba(148, 163, 184, 0.48)', darkText: '#E2E8F0', lightBg: 'rgba(100, 116, 139, 0.13)', lightStroke: 'rgba(100, 116, 139, 0.34)', lightText: '#475569' },
  'D':  { id: 'D',  label: 'Lejos',      darkBg: 'rgba(234, 88, 12, 0.20)', darkStroke: 'rgba(251, 146, 60, 0.55)', darkText: '#FDBA74', lightBg: 'rgba(234, 88, 12, 0.13)', lightStroke: 'rgba(234, 88, 12, 0.38)', lightText: '#C2410C' },
  'F':  { id: 'F',  label: 'Desastre',   darkBg: 'rgba(225, 29, 72, 0.22)', darkStroke: 'rgba(251, 113, 133, 0.55)', darkText: '#FDA4AF', lightBg: 'rgba(225, 29, 72, 0.13)', lightStroke: 'rgba(225, 29, 72, 0.40)', lightText: '#BE123C' },
};

function canvasMeasureMatchGradeWidth(ctx, gradeId, height = 38) {
  ctx.save();
  ctx.font = `800 ${Math.round(height * 0.52)}px "Space Grotesk", "Manrope", sans-serif`;
  const w = Math.max(height + 12, Math.ceil(ctx.measureText(String(gradeId || 'B')).width) + 24);
  ctx.restore();
  return w;
}

function canvasDrawMatchGradePill(ctx, x, y, gradeId, height = 38, isLight = false) {
  const meta = MATCH_GRADE_PALETTE[gradeId] || MATCH_GRADE_PALETTE.C;
  ctx.save();
  ctx.font = `800 ${Math.round(height * 0.52)}px "Space Grotesk", "Manrope", sans-serif`;
  const w = Math.max(height + 12, Math.ceil(ctx.measureText(meta.id).width) + 24);
  canvasRoundRect(ctx, x, y, w, height, Math.round(height * 0.30));
  ctx.fillStyle = isLight ? meta.lightBg : meta.darkBg;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = isLight ? meta.lightStroke : meta.darkStroke;
  ctx.stroke();
  ctx.fillStyle = isLight ? meta.lightText : meta.darkText;
  ctx.textAlign = 'center';
  ctx.fillText(meta.id, x + w / 2, y + height * 0.68);
  ctx.restore();
  return w;
}

const SWISS_GRADE_STYLE = {
  'S+': {
    lightText: '#7C3AED', lightBarTop: '#7C3AED', lightBarBot: '#5B21B6', lightGlow: 'rgba(124, 58, 237, 0.24)',
    darkText: '#C084FC',  darkBarTop: '#D8B4FE',  darkBarBot: '#9333EA',  darkGlow: 'rgba(168, 85, 247, 0.62)',
  },
  'S':  { lightText: '#B45309', lightBarTop: '#D97706', lightBarBot: '#B45309', darkText: '#FBBF24', darkBarTop: '#FBBF24', darkBarBot: '#D97706' },
  'A':  { lightText: '#047857', lightBarTop: '#059669', lightBarBot: '#047857', darkText: '#34D399', darkBarTop: '#34D399', darkBarBot: '#10B981' },
  'B':  { lightText: '#1D4ED8', lightBarTop: '#2563EB', lightBarBot: '#1D4ED8', darkText: '#60A5FA', darkBarTop: '#60A5FA', darkBarBot: '#3B82F6' },
  'C':  { lightText: '#475569', lightBarTop: '#64748B', lightBarBot: '#475569', darkText: '#CBD5E1', darkBarTop: '#CBD5E1', darkBarBot: '#94A3B8' },
  'D':  { lightText: '#C2410C', lightBarTop: '#EA580C', lightBarBot: '#C2410C', darkText: '#FB923C', darkBarTop: '#FB923C', darkBarBot: '#EA580C' },
  'F':  { lightText: '#DC2626', lightBarTop: '#DC2626', lightBarBot: '#B91C1C', darkText: '#FF4D5E', darkBarTop: '#FF4D5E', darkBarBot: '#E11D48' },
};

const MATCH_GRADE_NUM_VAL = { F: 1, D: 2, C: 3, B: 4, A: 5, S: 6, 'S+': 7 };
const MATCH_NUM_TO_GRADE = ['', 'F', 'D', 'C', 'B', 'A', 'S', 'S+'];

function canvasDrawSwissGrade(ctx, rightEdgeX, centerY, gradeId, { fontSize = 22, barH = 22, barW = 3.5, isLight = false } = {}) {
  const rawId = String(gradeId || 'C');
  const hasPlus = rawId.endsWith('+');
  const baseChar = hasPlus ? rawId.slice(0, -1) : rawId;
  const st = SWISS_GRADE_STYLE[rawId] || SWISS_GRADE_STYLE.C;
  const barX = rightEdgeX - barW;
  const barY = centerY - barH / 2;
  const glowCol = isLight ? st.lightGlow : st.darkGlow;

  ctx.save();
  if (glowCol) {
    ctx.shadowColor = glowCol;
    ctx.shadowBlur = isLight ? 7 : 12;
  }

  const barGrad = ctx.createLinearGradient(barX, barY, barX, barY + barH);
  barGrad.addColorStop(0, isLight ? st.lightBarTop : st.darkBarTop);
  barGrad.addColorStop(1, isLight ? st.lightBarBot : st.darkBarBot);
  canvasRoundRect(ctx, barX, barY, barW, barH, barW / 2);
  ctx.fillStyle = barGrad;
  ctx.fill();

  // Eje vertical fijo para la letra base con respiro limpio para el '+' en superíndice
  const letterCx = barX - Math.round(fontSize * 0.98);
  const textFill = isLight ? st.lightText : st.darkText;
  ctx.font = `800 ${fontSize}px "Space Grotesk", "Manrope", sans-serif`;
  ctx.fillStyle = textFill;
  ctx.textAlign = 'center';
  ctx.fillText(baseChar, letterCx, centerY + Math.round(fontSize * 0.35));

  if (hasPlus) {
    const plusSize = Math.max(10, Math.round(fontSize * 0.56));
    ctx.font = `800 ${plusSize}px "Space Grotesk", "Manrope", sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText('+', letterCx + Math.round(fontSize * 0.32), centerY - Math.round(fontSize * 0.11));
  }
  ctx.restore();
}

function canvasDrawPlayerScoreBar(ctx, x, y, w, h, { barPct = 0, isNegative = false, playerColor = '#10B981', pal } = {}) {
  const rad = Math.ceil(h / 2);
  canvasRoundRect(ctx, x, y, w, h, rad);
  ctx.fillStyle = pal ? pal.barTrack : 'rgba(15, 23, 28, 0.08)';
  ctx.fill();

  if (isNegative) {
    // Barra segmentada en gris piedra neutro (cálido y desaturado: nunca se confunde con el gris pizarra #475569 de un jugador)
    const dashW = h >= 8 ? 16 : 14;
    const dashGap = h >= 8 ? 8 : 7;
    const step = dashW + dashGap;
    const clampedPct = Math.max(0.12, Math.min(0.85, Number(barPct) || 0.25));
    const maxCount = Math.max(2, Math.floor((w + dashGap) / step));
    const count = Math.max(2, Math.min(maxCount, Math.round((w * clampedPct + dashGap) / step)));
    const segColor = (pal && pal.isLight) ? '#9C9A95' : '#8A8883';

    ctx.save();
    ctx.fillStyle = segColor;
    for (let i = 0; i < count; i++) {
      const sx = x + i * step;
      if (sx + dashW > x + w) break;
      const t = count > 1 ? (i / (count - 1)) : 0;
      ctx.globalAlpha = 0.94 - t * 0.36;
      canvasRoundRect(ctx, sx, y, dashW, h, rad);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  const pct = Number(barPct) || 0;
  if (pct <= 0) return;

  const minFill = h >= 8 ? 18 : 16;
  const fillW = Math.min(w, Math.max(minFill, Math.round(w * Math.max(0.05, Math.min(1, pct)))));
  canvasRoundRect(ctx, x, y, fillW, h, rad);
  ctx.fillStyle = playerColor || '#10B981';
  ctx.fill();
}


// =========================================================================
// MOTOR DE NOTA DE PARTIDA (S+ · S · A · B · C · D · F) — 100% DE ESA MESA
// =========================================================================
function computeMatchPerformanceGrades(match) {
  const g = getGameById(match.gameId);
  const scoringType = getMatchScoringType(match);
  const players = Array.isArray(match.players) ? match.players : [];
  const N = players.length;
  const byKey = {};

  if (scoringType === 'coop') {
    const won = Boolean(match.meta?.coopWon);
    const meta = match.meta || {};
    const pm = String(meta.playMode || match.extraLabel || '').toLowerCase();
    const lvl = Number(meta.level) || 0;
    const chap = Number(meta.chapter) || 0;
    let teamGrade = won ? 'A' : 'F';
    let verdict = won ? 'MISIÓN SUPERADA' : 'DERROTA EN EQUIPO';
    let verdictTone = won ? 'emerald' : 'rose';

    if (g.extraType === 'the_crew') {
      const mFrom = Math.max(1, Math.min(50, Number(meta.missionFrom || meta.missionTo) || 1));
      const mTo = Math.max(mFrom, Math.min(50, Number(meta.missionTo || meta.missionFrom) || mFrom));
      const fails = Math.max(0, Number(meta.fails) || 0);
      const cleared = won ? (mTo - mFrom + 1) : Math.max(0, mTo - mFrom);
      if (won) {
        if ((fails === 0 && cleared >= 5) || mTo >= 50) { teamGrade = 'S+'; verdict = 'VUELO LEGENDARIO'; verdictTone = 'gold'; }
        else if (fails === 0 || cleared >= 3) { teamGrade = 'S'; verdict = 'VUELO LIMPIO'; verdictTone = 'emerald'; }
        else { teamGrade = 'A'; verdict = 'MISIÓN SUPERADA'; verdictTone = 'emerald'; }
      } else {
        teamGrade = cleared >= 3 ? 'C' : (cleared >= 1 ? 'D' : 'F');
        verdict = cleared > 0 ? `DETENIDOS EN M${mTo}` : 'MISIÓN FALLIDA';
      }
    } else if (g.extraType === 'pandemic') {
      const eradCnt = Array.isArray(meta.eradicatedColors) ? meta.eradicatedColors.length : 0;
      const curesCnt = won ? 4 : (Array.isArray(meta.curedColors) ? meta.curedColors.length : (Number(meta.cures) || 0));
      const ob = meta.outbreaks !== undefined && meta.outbreaks !== null ? Number(meta.outbreaks) : null;
      if (won) {
        if (eradCnt >= 4) { teamGrade = 'S+'; verdict = 'PROTOCOLO OMEGA'; verdictTone = 'gold'; }
        else if (eradCnt >= 2 || /6 epidemias/i.test(pm) || (ob !== null && ob <= 1)) { teamGrade = 'S'; verdict = 'CONTENCIÓN EJEMPLAR'; verdictTone = 'emerald'; }
        else { teamGrade = 'A'; verdict = 'PANDEMIA CONTENIDA'; verdictTone = 'emerald'; }
      } else {
        teamGrade = curesCnt >= 3 ? 'C' : (curesCnt >= 2 ? 'D' : 'F');
        verdict = curesCnt >= 3 ? 'A UN PASO DE LA CURA' : 'CÓDIGO ROJO';
      }
    } else if (g.extraType === 'sky_team') {
      if (won) {
        if (/negro/i.test(pm)) { teamGrade = 'S+'; verdict = 'ATERRIZAJE LEGENDARIO'; verdictTone = 'gold'; }
        else if (/rojo/i.test(pm)) { teamGrade = 'S'; verdict = 'TOMA DE PRECISIÓN'; verdictTone = 'emerald'; }
        else { teamGrade = 'A'; verdict = 'ATERRIZAJE SEGURO'; verdictTone = 'emerald'; }
      } else {
        teamGrade = 'F';
        verdict = 'APROXIMACIÓN ABORTADA';
      }
    } else {
      const isHard = won && (/rojo|negro|6 epidemias|difícil|experto/i.test(pm) || lvl >= 8 || chap >= 7);
      teamGrade = won ? (isHard ? 'S' : 'A') : 'F';
      verdict = won ? (isHard ? 'HAZAÑA EN EQUIPO' : 'MISIÓN SUPERADA') : 'DERROTA EN EQUIPO';
    }

    players.forEach((p) => {
      const k = normName(p.name);
      if (k) byKey[k] = { grade: teamGrade, marginTxt: won ? 'Equipo ✓' : 'Derrota', barPct: won ? 1 : 0.25 };
    });
    return {
      byKey,
      teamGrade,
      verdict,
      verdictTone,
      isNewRecord: false,
      winnerGrade: teamGrade,
    };
  }

  const lowestWins = Boolean(g.lowestWins);
  const numericPlayers = players
    .map((p) => ({
      p,
      k: normName(p.name),
      hasScore: p.score !== null && p.score !== undefined && p.score !== '' && !isNaN(p.score),
      score: (p.score !== null && p.score !== undefined && p.score !== '' && !isNaN(p.score)) ? Number(p.score) : null,
    }));
  const allScored = scoringType === 'points' && numericPlayers.length > 0 && numericPlayers.every((x) => x.hasScore);

  // Comprueba si el ganador batió un récord histórico anterior del juego
  let isNewRecord = false;
  if (allScored && match.topScore !== null && match.topScore !== undefined && match.topScore !== '' && !isNaN(match.topScore)) {
    const curKey = matchChronoKey(match);
    const priors = (matchHistory || []).filter((hm) => hm.gameId === match.gameId && hm.id !== match.id && matchChronoKey(hm) < curKey);
    if (priors.length > 0) {
      let prevBest = null;
      priors.forEach((hm) => {
        (hm.players || []).forEach((hp) => {
          if (hp.score !== null && hp.score !== undefined && hp.score !== '' && !isNaN(hp.score)) {
            const v = Number(hp.score);
            if (prevBest === null || (lowestWins ? v < prevBest : v > prevBest)) prevBest = v;
          }
        });
      });
      if (prevBest !== null) {
        const curTop = Number(match.topScore);
        isNewRecord = lowestWins ? curTop < prevBest : curTop > prevBest;
      }
    }
  }

  if (allScored) {
    const sorted = [...numericPlayers].sort((a, b) => (lowestWins ? a.score - b.score : b.score - a.score));
    const best = sorted[0].score;
    const second = sorted.length >= 2 ? sorted[1].score : null;
    const worst = sorted[sorted.length - 1].score;
    const winnersCount = players.filter((p) => p.winner).length;

    let marginPct = 0;
    let leadDiff = 0;
    if (second !== null) {
      leadDiff = Math.abs(best - second);
      if (lowestWins) {
        marginPct = second !== best ? (second - best) / Math.max(1, Math.abs(second)) : 0;
      } else if (second < 0 && best > 0) {
        marginPct = 0.50;
      } else {
        marginPct = best !== 0 ? (best - second) / Math.max(1, Math.abs(best)) : 0;
      }
    }

    const winGrade = isNewRecord || marginPct >= 0.35
      ? 'S+'
      : (marginPct >= 0.15 ? 'S' : 'A');

    // Escala real respecto al 0 (positivos contra el líder; negativos marcados con isNegative)
    const maxAbsScore = Math.max(Math.abs(best), Math.abs(worst), 1);

    numericPlayers.forEach((item) => {
      const { p, k, score } = item;
      if (!k) return;
      const isLast = N >= 3 && score === worst && !p.winner;
      const isNegative = !lowestWins && score < 0;
      let grade = 'B';
      let marginTxt = '';
      let barPct = 1;

      if (p.winner) {
        grade = winGrade;
        if (second !== null && leadDiff > 0) {
          marginTxt = lowestWins ? `−${leadDiff} pts` : `+${leadDiff} pts`;
        } else if (winnersCount > 1) {
          marginTxt = 'Empate';
        }
        barPct = isNegative
          ? Math.max(0.12, Math.min(0.85, Math.abs(score) / maxAbsScore))
          : 1;
      } else {
        const diffFromWin = Math.abs(best - score);
        marginTxt = lowestWins ? `+${diffFromWin}` : `−${diffFromWin}`;

        let ratio = 0;
        if (lowestWins) {
          const shift = best <= 0 ? (1 - best) : 0;
          ratio = (best + shift) / Math.max(1, score + shift);
        } else if (score < 0) {
          ratio = -1;
        } else if (best > 0) {
          ratio = score / best;
        } else {
          ratio = 0.5;
        }

        if (isNegative) {
          grade = 'F';
        } else if (isLast && ratio < 0.25) {
          grade = 'F';
        } else if (ratio >= 0.85) {
          grade = 'A';
        } else if (ratio >= 0.65) {
          grade = 'B';
        } else if (ratio >= 0.40) {
          grade = 'C';
        } else if (ratio >= 0.25) {
          grade = 'D';
        } else {
          grade = 'F';
        }

        if (lowestWins) {
          barPct = Math.max(0.14, Math.min(0.96, ratio));
        } else if (isNegative) {
          barPct = Math.max(0.12, Math.min(0.85, Math.abs(score) / maxAbsScore));
        } else if (score === 0 && best > 0) {
          barPct = 0;
        } else if (best > 0) {
          barPct = Math.max(0.06, Math.min(0.96, score / best));
        } else {
          barPct = 0;
        }
      }

      byKey[k] = { grade, marginTxt, barPct, isNegative };
    });

    let verdict = 'PARTIDA EN MESA';
    let verdictTone = 'neutral';
    if (isNewRecord) {
      verdict = 'NUEVO RÉCORD';
      verdictTone = 'gold';
    } else if (winnersCount > 1) {
      verdict = 'EMPATE EN CABEZA';
      verdictTone = 'gold';
    } else if (second !== null && marginPct >= 0.35) {
      verdict = 'PALIZA EN MESA';
      verdictTone = 'rose';
    } else if (second !== null && marginPct > 0 && marginPct <= 0.08) {
      verdict = 'FINAL DE INFARTO';
      verdictTone = 'emerald';
    } else if (second !== null && marginPct >= 0.15) {
      verdict = 'VICTORIA DOMINANTE';
      verdictTone = 'gold';
    }

    return { byKey, verdict, verdictTone, isNewRecord, winnerGrade: winGrade };
  }

  // Juegos sin puntos (winner_only / bandos)
  const winners = players.filter((p) => p.winner);
  const losersCount = Math.max(0, N - winners.length);
  const winGrade = losersCount >= 3 ? 'S' : 'A';
  const loseGrade = N >= 4 ? 'D' : 'C';

  players.forEach((p) => {
    const k = normName(p.name);
    if (!k) return;
    byKey[k] = {
      grade: p.winner ? winGrade : loseGrade,
      marginTxt: p.tag ? p.tag : (p.winner ? 'Ganador' : 'Mesa'),
      barPct: p.winner ? 1 : 0.34,
    };
  });

  const isFaction = Boolean(g.allowMultiWinner || winners.length > 1);
  return {
    byKey,
    verdict: isFaction ? 'VICTORIA POR BANDOS' : (losersCount >= 3 ? 'VICTORIA EN MESA GRANDE' : 'VICTORIA EN MESA'),
    verdictTone: 'gold',
    isNewRecord: false,
    winnerGrade: winGrade,
  };
}

function loadGameIconImage(iconName, colorHex = '#FFFFFF', size = 512) {
  return new Promise((resolve) => {
    try {
      const rawSvg = gameIconSvg(iconName || 'dice', '');
      const innerMatch = rawSvg.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
      if (!innerMatch) { resolve(null); return; }
      const inner = innerMatch[1].replace(/currentColor/g, colorHex);
      const fullSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">${inner}</svg>`;
      const dataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(fullSvg);
      const img = new Image();
      let settled = false;
      const done = (val) => { if (!settled) { settled = true; resolve(val); } };
      img.onload = () => done(img);
      img.onerror = () => done(null);
      setTimeout(() => done(null), 650);
      img.src = dataUrl;
    } catch (e) {
      resolve(null);
    }
  });
}

function drawCanvasBackground(ctx, W, H, pal, accentHex1 = '#10B981', accentHex2 = '#D97706') {
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, pal.bgTop);
  bg.addColorStop(0.55, pal.bgMid);
  bg.addColorStop(1, pal.bgBot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow1 = ctx.createRadialGradient(W * 0.16, 130, 20, W * 0.16, 130, 620);
  glow1.addColorStop(0, (accentHex1 || '#227554') + pal.glowAlphaHex);
  glow1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  const glow2 = ctx.createRadialGradient(W * 0.90, H * 0.88, 20, W * 0.90, H * 0.88, 520);
  glow2.addColorStop(0, pal.isLight ? 'rgba(217, 119, 6, 0.08)' : 'rgba(217, 119, 6, 0.16)');
  glow2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  canvasRoundRect(ctx, 36, 36, W - 72, H - 72, 42);
  ctx.strokeStyle = pal.frameStroke;
  ctx.lineWidth = 2;
  ctx.stroke();
}

// =========================================================================
// 1. TARJETA DE PARTIDA (PNG) — NOTAS S+..F, MARGEN REAL, CORONA A LA DERECHA
// =========================================================================
// =========================================================================
// 1C. PÓSTERES TEMÁTICOS COOPERATIVOS (2× RETINA 2160px)
//     THE CREW (Orbital) · PANDEMIC (CDC Global) · SKY TEAM (Cabina EFIS)
// =========================================================================
function isThemedCoopShareGame(g) {
  return Boolean(g && (g.extraType === 'the_crew' || g.extraType === 'pandemic' || g.extraType === 'sky_team'));
}

function getThemedDuelKind(g) {
  if (!g) return '';
  if (g.id === 'claim') return 'claim';
  if (g.id === 'splendor_duel' || g.extraType === 'splendor') return 'splendor_duel';
  if (g.id === 'lotr_duel' || g.extraType === 'lotr_duel') return 'lotr_duel';
  if (g.id === 'jaipur') return 'jaipur';
  if (g.id === 'azul_duel') return 'azul_duel';
  if (g.id === 'flamecraft') return 'flamecraft';
  if (g.id === 'wyrmspan') return 'wyrmspan';
  if (g.id === 'ext_demo_crazy') return 'demo_crazy';
  if (g.id === 'traitors_on_board') return 'traitors_on_board';
  if (g.id === 'fliptoons') return 'fliptoons';
  if (typeof COLLECTION_POSTER_REGISTRY !== 'undefined' && COLLECTION_POSTER_REGISTRY[g.id]) return g.id;
  return '';
}

function pickMatchLoreVariant(match, salt, variants) {
  if (!Array.isArray(variants) || variants.length === 0) return '';
  if (variants.length === 1) return variants[0];
  const seedStr = `${match?.id || ''}|${match?.date || ''}|${match?.createdAtMs || ''}|${match?.winnerLabel || ''}|${salt}`;
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return variants[(h >>> 0) % variants.length];
}

function isThemedDuelShareGame(g) {
  return Boolean(getThemedDuelKind(g));
}

function isThemedMatchShareGame(g) {
  return isThemedCoopShareGame(g) || isThemedDuelShareGame(g);
}

function extractFirstRootSvgMarkup(markup) {
  const src = String(markup || '');
  const openRe = /<svg\b[^>]*>|<\/svg>/gi;
  let startIdx = -1;
  let depth = 0;
  let m;
  while ((m = openRe.exec(src)) !== null) {
    const tok = m[0].toLowerCase();
    if (tok.startsWith('</svg')) {
      if (depth > 0) {
        depth -= 1;
        if (depth === 0 && startIdx >= 0) {
          return src.slice(startIdx, openRe.lastIndex);
        }
      }
    } else {
      if (startIdx < 0) startIdx = m.index;
      if (!/\/\s*>$/.test(tok)) depth += 1;
      else if (depth === 0) return src.slice(startIdx, openRe.lastIndex);
    }
  }
  return '';
}

function loadRawSvgImage(svgMarkup, width = 1200, height = 600, { inlineCss = '', colorReplace = '' } = {}) {
  return new Promise((resolve) => {
    try {
      let s = extractFirstRootSvgMarkup(svgMarkup).trim();
      if (!s) { resolve(null); return; }

      // Garantiza xmlns, width y height explícitos para render 2× Retina en Safari iOS
      s = s.replace(/<svg\b([^>]*)>/i, (full, attrs) => {
        let a = attrs
          .replace(/\sclass="[^"]*"/gi, '')
          .replace(/\swidth="[^"]*"/gi, '')
          .replace(/\sheight="[^"]*"/gi, '');
        if (!/xmlns=/i.test(a)) a += ' xmlns="http://www.w3.org/2000/svg"';
        return `<svg${a} width="${Math.round(width)}" height="${Math.round(height)}">`;
      });

      if (colorReplace) {
        s = s.replace(/currentColor/g, colorReplace);
      }
      // Resuelve nested SVG currentColor dentro de medallones Pandemic (color="rgba(9,16,28,0.82)")
      s = s.replace(/color="rgba\(9,16,28,0\.82\)">([\s\S]*?)<\/g>/g, (full, inner) =>
        `color="rgba(9,16,28,0.84)">${inner.replace(/currentColor/g, 'rgba(9,16,28,0.84)')}</g>`
      );
      // En <img> SVG, Safari no carga Google Fonts: usa pila monospace nativa nítida
      s = s.replace(/IBM Plex Mono,\s*monospace/g, 'ui-monospace, SFMono-Regular, Menlo, Monaco, monospace');

      if (inlineCss) {
        s = s.replace(/<svg\b[^>]*>/i, (openTag) => `${openTag}<style><![CDATA[${inlineCss}]]></style>`);
      }

      const dataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
      const img = new Image();
      let settled = false;
      const done = (val) => { if (!settled) { settled = true; resolve(val); } };
      img.onload = () => done(img);
      img.onerror = () => done(null);
      setTimeout(() => done(null), 900);
      img.src = dataUrl;
    } catch (e) {
      resolve(null);
    }
  });
}

function canvasSafeDrawImage(ctx, img, dx, dy, dw, dh) {
  if (!img) return false;
  try {
    ctx.drawImage(img, dx, dy, dw, dh);
    return true;
  } catch (e) {
    return false;
  }
}

function canvasSafeDrawImageCrop(ctx, img, sx, sy, sw, sh, dx, dy, dw, dh) {
  if (!img) return false;
  try {
    ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
    return true;
  } catch (e) {
    return false;
  }
}

const _shareAssetImgCache = {};
function loadShareAssetImage(urlOrList, timeoutMs = 9000) {
  const candidates = Array.isArray(urlOrList) ? urlOrList.filter(Boolean) : [urlOrList].filter(Boolean);
  if (candidates.length === 0) return Promise.resolve(null);
  for (let i = 0; i < candidates.length; i++) {
    if (_shareAssetImgCache[candidates[i]]) return Promise.resolve(_shareAssetImgCache[candidates[i]]);
  }
  const tryOne = (url) => new Promise((resolve) => {
    try {
      const img = new Image();
      let settled = false;
      const done = (res) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (res) _shareAssetImgCache[url] = res;
        resolve(res);
      };
      const timer = setTimeout(() => done(null), timeoutMs);
      img.crossOrigin = 'anonymous';
      img.onload = () => done(img.naturalWidth > 0 ? img : null);
      img.onerror = () => done(null);
      img.src = url;
    } catch (e) {
      resolve(null);
    }
  });
  return (async () => {
    for (let i = 0; i < candidates.length; i++) {
      const img = await tryOne(candidates[i]);
      if (img) {
        _shareAssetImgCache[candidates[0]] = img;
        return img;
      }
    }
    return null;
  })();
}

async function loadThemedCoopShareAssets(match, g) {
  if (g && g.id === 'flamecraft') {
    const baseImg = await loadShareAssetImage([
      'assets/flamecraft/aldea-base.webp?v=3',
      './assets/flamecraft/aldea-base.webp',
    ]).catch(() => null);
    return { kind: 'flamecraft', baseImg };
  }
  if (g && g.id === 'wyrmspan') {
    const baseImg = await loadShareAssetImage([
      'assets/wyrmspan/codice-base.webp?v=5',
      './assets/wyrmspan/codice-base.webp?v=5',
      'assets/codice-base.webp?v=5',
    ]).catch(() => null);
    return { kind: 'wyrmspan', baseImg };
  }
  if (g && g.id === 'ext_demo_crazy') {
    const baseImg = await loadShareAssetImage([
      'assets/democrazy/congreso-base.webp?v=3',
      './assets/democrazy/congreso-base.webp',
      'assets/congreso-base.webp?v=3',
    ]).catch(() => null);
    return { kind: 'demo_crazy', baseImg };
  }
  if (g && g.id === 'fliptoons') {
    const baseImg = await loadShareAssetImage([
      'assets/fliptoons/estudio-atlas.webp?v=1',
      './assets/fliptoons/estudio-atlas.webp?v=1',
      'assets/estudio-atlas.webp?v=1',
    ]).catch(() => null);
    return { kind: 'fliptoons', baseImg };
  }
  if (!isThemedCoopShareGame(g)) return null;
  const meta = match.meta || {};
  const players = Array.isArray(match.players) ? match.players : [];
  const won = Boolean(meta.coopWon || players.some((p) => p.winner));

  if (g.extraType === 'pandemic') {
    const diseases = typeof PANDEMIC_DISEASES !== 'undefined' ? PANDEMIC_DISEASES : [
      { id: 'blue', label: 'Azul', col: '#2563EB' },
      { id: 'yellow', label: 'Amarilla', col: '#D97706' },
      { id: 'black', label: 'Negra', col: '#334155' },
      { id: 'red', label: 'Roja', col: '#DC2626' },
    ];
    const hasExactColors = Array.isArray(meta.curedColors) && meta.curedColors.length > 0;
    const curedSet = won
      ? new Set(['blue', 'yellow', 'black', 'red'])
      : (hasExactColors
          ? new Set(meta.curedColors)
          : new Set(diseases.slice(0, Math.max(0, Number(meta.cures) || 0)).map((d) => d.id)));
    const eradSet = new Set(
      (Array.isArray(meta.eradicatedColors) ? meta.eradicatedColors : []).filter((c) => curedSet.has(c))
    );
    const curesCount = won ? 4 : (hasExactColors ? curedSet.size : (meta.cures !== undefined && meta.cures !== null ? Number(meta.cures) : null));
    const outbreaks = meta.outbreaks !== undefined && meta.outbreaks !== null ? Number(meta.outbreaks) : null;
    const reason = String(meta.lossReason || '');
    const assignedRoles = players.map((p) => String(p.tag || '').trim()).filter(Boolean);
    const outcome = typeof getPandemicOutcomeProfile === 'function'
      ? getPandemicOutcomeProfile({ won, curesCount, eradCount: eradSet.size, outbreaks, lossReason: reason })
      : { tier: won ? 'win' : 'collapse' };
    const synergy = typeof getPandemicUnitSynergy === 'function' ? getPandemicUnitSynergy(assignedRoles) : null;

    const mapCss = `
      .pand-role-arc-glow{opacity:0.16}
      .pand-role-arc-line{opacity:0.74}
      .pand-role-extra-arc{opacity:0.86}
      .pand-role-marker{opacity:0.95}
      .pand-map-pulse{opacity:0.62}
    `;
    let mapSvgHtml = '';
    if (typeof renderPandemicWorldMapSvg === 'function') {
      mapSvgHtml = renderPandemicWorldMapSvg({
        won,
        curedSet,
        eradSet,
        deployedPlayers: players,
        outbreaks,
        lossReason: reason,
        tier: outcome.tier,
        curesCount,
        synergy,
      });
    }

    const uniqueRoles = [...new Set(assignedRoles)];
    const rolePortraits = {};
    const roleSilhouettes = {};
    const [worldMapImg] = await Promise.all([
      mapSvgHtml ? loadRawSvgImage(mapSvgHtml, 1900, 930, { inlineCss: mapCss }) : Promise.resolve(null),
      ...uniqueRoles.map(async (rTag) => {
        if (typeof renderPandemicRoleSvg !== 'function') return;
        const rMeta = typeof getPandemicRoleMeta === 'function' ? getPandemicRoleMeta(rTag) : null;
        const raw = renderPandemicRoleSvg(rTag, 160);
        const [portImg, silImg] = await Promise.all([
          loadRawSvgImage(raw, 160, 160, { colorReplace: 'rgba(11,20,32,0.84)' }),
          loadRawSvgImage(raw, 200, 200, { colorReplace: rMeta?.glow || rMeta?.col || '#BAE6FD' }),
        ]);
        rolePortraits[rTag] = portImg;
        roleSilhouettes[rTag] = silImg;
      }),
    ]);

    return { kind: 'pandemic', worldMapImg, rolePortraits, roleSilhouettes };
  }

  if (g.extraType === 'sky_team') {
    const track = meta.playMode || 'Verde';
    const air = String(meta.airport || '').trim();
    const incidents = Array.isArray(meta.incidents) && meta.incidents.length > 0
      ? meta.incidents
      : (meta.lossReason ? String(meta.lossReason).split(',').map((s) => s.trim()).filter(Boolean) : []);
    const incSet = new Set(incidents.map((s) => normName(s)));
    const apMeta = typeof getSkyTeamAirportMeta === 'function' ? getSkyTeamAirportMeta(air, track) : null;
    const systems = typeof SKY_TEAM_INCIDENTS !== 'undefined' ? SKY_TEAM_INCIDENTS : ['Inclinación', 'Colisión', 'Tren', 'Flaps', 'Frenos', 'Pista'];

    let efisHtml = '';
    if (typeof renderSkyTeamCockpitSvg === 'function') {
      efisHtml = renderSkyTeamCockpitSvg({ won, track, airportMeta: apMeta, incidents, focusSys: '' });
    }
    const efisCss = `.pand-map-pulse{opacity:0.65}`;

    const sysIconsOk = {};
    const sysIconsFail = {};
    const sysIconsNom = {};
    const [cockpitImg, pilotPortrait, copilotPortrait, pilotSil, copilotSil] = await Promise.all([
      efisHtml ? loadRawSvgImage(efisHtml, 1900, 800, { inlineCss: efisCss }) : Promise.resolve(null),
      typeof renderSkyTeamRoleSvg === 'function' ? loadRawSvgImage(renderSkyTeamRoleSvg('Piloto', 160), 160, 160, { colorReplace: 'rgba(11,20,32,0.84)' }) : Promise.resolve(null),
      typeof renderSkyTeamRoleSvg === 'function' ? loadRawSvgImage(renderSkyTeamRoleSvg('Copiloto', 160), 160, 160, { colorReplace: 'rgba(11,20,32,0.84)' }) : Promise.resolve(null),
      typeof renderSkyTeamRoleSvg === 'function' ? loadRawSvgImage(renderSkyTeamRoleSvg('Piloto', 200), 200, 200, { colorReplace: '#7DD3FC' }) : Promise.resolve(null),
      typeof renderSkyTeamRoleSvg === 'function' ? loadRawSvgImage(renderSkyTeamRoleSvg('Copiloto', 200), 200, 200, { colorReplace: '#FCD34D' }) : Promise.resolve(null),
      ...systems.map(async (sys) => {
        if (typeof renderSkyTeamSystemSvg !== 'function') return;
        const raw = renderSkyTeamSystemSvg(sys, 64);
        const [iOk, iFail, iNom] = await Promise.all([
          loadRawSvgImage(raw, 64, 64, { colorReplace: '#059669' }),
          loadRawSvgImage(raw, 64, 64, { colorReplace: '#E11D48' }),
          loadRawSvgImage(raw, 64, 64, { colorReplace: '#64748B' }),
        ]);
        sysIconsOk[sys] = iOk;
        sysIconsFail[sys] = iFail;
        sysIconsNom[sys] = iNom;
      }),
    ]);

    return {
      kind: 'sky_team',
      cockpitImg,
      pilotPortrait,
      copilotPortrait,
      pilotSil,
      copilotSil,
      sysIconsOk,
      sysIconsFail,
      sysIconsNom,
    };
  }

  if (g.extraType === 'the_crew') {
    const isJarvis = players.length === 2;
    const roleKeys = ['commander', 'astronaut', 'navigator', 'jarvis'];
    const portraits = {};
    const silhouettes = [];
    const silEntries = players.slice(0, isJarvis ? 2 : 3).map((p, idx) => ({
      roleKey: typeof getTheCrewMemberRoleKey === 'function' ? getTheCrewMemberRoleKey(idx, false) : (idx === 0 ? 'commander' : (idx === 1 ? 'astronaut' : 'navigator')),
      col: typeof getPlayerColorOnDark === 'function' ? getPlayerColorOnDark(p.name) : (idx === 0 ? '#7DD3FC' : '#C4B5FD'),
    }));
    if (isJarvis) silEntries.push({ roleKey: 'jarvis', col: '#38BDF8' });

    try {
      await Promise.all([
        ...roleKeys.map(async (rk) => {
          if (typeof renderTheCrewRoleSvg !== 'function') return;
          portraits[rk] = await loadRawSvgImage(renderTheCrewRoleSvg(rk, 160), 160, 160, { colorReplace: 'rgba(11,20,32,0.84)' });
        }),
        ...silEntries.map(async (se, i) => {
          if (typeof renderTheCrewRoleSvg !== 'function') return;
          silhouettes[i] = await loadRawSvgImage(renderTheCrewRoleSvg(se.roleKey, 200), 200, 200, { colorReplace: se.col });
        }),
      ]);
    } catch (e) {}

    return { kind: 'the_crew', portraits, silhouettes };
  }

  return { kind: 'the_crew' };
}

function canvasDrawCheckMark(ctx, cx, cy, size = 14, color = '#FFFFFF', lw = 2.6) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const r = size * 0.44;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + r * 0.08);
  ctx.lineTo(cx - r * 0.2, cy + r * 0.82);
  ctx.lineTo(cx + r, cy - r * 0.68);
  ctx.stroke();
  ctx.restore();
}

function canvasDrawCrossMark(ctx, cx, cy, size = 13, color = '#FFFFFF', lw = 2.6) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  const r = size * 0.38;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy - r);
  ctx.lineTo(cx + r, cy + r);
  ctx.moveTo(cx + r, cy - r);
  ctx.lineTo(cx - r, cy + r);
  ctx.stroke();
  ctx.restore();
}

function canvasDrawEradMark(ctx, cx, cy, size = 15, color = '#FFFFFF', lw = 2.2) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  const r = size * 0.42;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  const d = r * 0.7;
  ctx.beginPath();
  ctx.moveTo(cx - d, cy - d);
  ctx.lineTo(cx + d, cy + d);
  ctx.stroke();
  ctx.restore();
}

function canvasDrawBotIcon(ctx, cx, cy, size = 22, color = '#FFFFFF') {
  ctx.save();
  ctx.translate(cx, cy);
  const sc = size / 24;
  ctx.scale(sc, sc);
  ctx.translate(-12, -12);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  canvasRoundRect(ctx, 3, 10, 18, 10, 3);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(12, 5, 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(12, 7);
  ctx.lineTo(12, 10);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(8.5, 15, 1.3, 0, Math.PI * 2);
  ctx.arc(15.5, 15, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function canvasDrawShieldCheck(ctx, cx, cy, size = 16, color = '#047857') {
  ctx.save();
  ctx.translate(cx, cy);
  const sc = size / 24;
  ctx.scale(sc, sc);
  ctx.translate(-12, -12);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(12, 2.5);
  ctx.lineTo(20, 5.5);
  ctx.lineTo(20, 12);
  ctx.bezierCurveTo(20, 17, 16, 20.5, 12, 22);
  ctx.bezierCurveTo(8, 20.5, 4, 17, 4, 12);
  ctx.lineTo(4, 5.5);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(8.8, 12.2);
  ctx.lineTo(11.1, 14.5);
  ctx.lineTo(15.5, 9.8);
  ctx.stroke();
  ctx.restore();
}

function drawThemedCoopHeroKpis(ctx, x, y, w, kpis = []) {
  const gap = 16;
  const kw = (w - gap * (kpis.length - 1)) / Math.max(1, kpis.length);
  const kh = 114;
  kpis.forEach((k, i) => {
    const kx = x + i * (kw + gap);
    canvasRoundRect(ctx, kx, y, kw, kh, 18);
    ctx.fillStyle = 'rgba(255,255,255,0.072)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.save();
    ctx.font = '800 13.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = 'rgba(203,213,225,0.72)';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(String(k.lbl || '').toUpperCase(), kx + 20, y + 32);

    ctx.font = '800 36px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = k.col || '#FFFFFF';
    ctx.fillText(canvasTruncateText(ctx, String(k.val ?? '—'), kw - 36), kx + 20, y + 74);

    ctx.font = '600 15.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = 'rgba(226,232,240,0.72)';
    ctx.fillText(canvasTruncateText(ctx, String(k.sub || ''), kw - 36), kx + 20, y + 100);
    ctx.restore();
  });
  return kh;
}

function drawThemedStatusPill(ctx, rightX, cy, text, { bg, stroke, textCol, isWin = true } = {}) {
  ctx.save();
  ctx.font = '800 15.5px "IBM Plex Mono", monospace';
  const tw = Math.ceil(ctx.measureText(text).width);
  const pw = tw + 46;
  const ph = 34;
  const px = rightX - pw;
  const py = cy - ph / 2;
  canvasRoundRect(ctx, px, py, pw, ph, 17);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  if (isWin) canvasDrawCheckMark(ctx, px + 18, cy, 14, textCol, 2.5);
  else canvasDrawCrossMark(ctx, px + 18, cy, 13, textCol, 2.5);
  ctx.fillStyle = textCol;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(text, px + 32, cy + 0.5);
  ctx.restore();
  return pw;
}

function getThemedCoopShellColors(theme = 'dark', style = 'editorial') {
  const isDark = theme !== 'light';
  const isEd = style !== 'classic';
  if (isDark) {
    return {
      isDark: true,
      isEd,
      pageBg: isEd ? '#070B10' : '#080C0E',
      cardBg: isEd ? '#0E151D' : '#11191D',
      cardBgSoft: 'rgba(255,255,255,0.045)',
      cardStroke: 'rgba(255,255,255,0.10)',
      inkStrong: '#F8FAFC',
      inkBody: '#CBD5E1',
      inkMuted: '#94A3B8',
      inkDim: '#64748B',
      rule: 'rgba(255,255,255,0.09)',
      emText: '#6EE7B7',
      rsText: '#FDA4AF',
      gdText: '#FDE68A',
      shadow: 'rgba(0,0,0,0.42)',
    };
  }
  return {
    isDark: false,
    isEd,
    pageBg: isEd ? '#F4F1EA' : '#E8EEF2',
    cardBg: '#FFFFFF',
    cardBgSoft: '#F6F8FA',
    cardStroke: 'rgba(15,23,28,0.095)',
    inkStrong: '#101615',
    inkBody: '#27302E',
    inkMuted: '#5B6470',
    inkDim: '#808A96',
    rule: 'rgba(15,23,28,0.085)',
    emText: '#047857',
    rsText: '#BE123C',
    gdText: '#B45309',
    shadow: 'rgba(15,23,28,0.09)',
  };
}

function drawThemedCoopCardBox(ctx, x, y, w, h, r, sh) {
  ctx.save();
  ctx.shadowColor = sh.shadow;
  ctx.shadowBlur = sh.isDark ? 26 : 22;
  ctx.shadowOffsetY = sh.isDark ? 10 : 8;
  canvasRoundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = sh.cardBg;
  ctx.fill();
  ctx.restore();

  canvasRoundRect(ctx, x, y, w, h, r);
  ctx.strokeStyle = sh.cardStroke;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

// -------------------------------------------------------------------------
// Panorama del Sistema Solar 100% nativo en Canvas 2D (2× Retina · Cero dependencia SVG en iOS Safari)
function drawTheCrewSolarSystemCanvas(ctx, boxX, boxY, boxW, boxH, { mFrom = 1, mTo = 1, won = true, fails = 0 } = {}) {
  const lo = Math.max(1, Math.min(50, Number(mFrom) || 1));
  const hi = Math.max(lo, Math.min(50, Number(mTo) || lo));
  const nextM = won ? (hi < 50 ? hi + 1 : 0) : hi;
  const activeSector = typeof getTheCrewMissionSector === 'function'
    ? getTheCrewMissionSector(hi)
    : { id: 1, roman: 'I', name: 'Órbita Terrestre', col: '#38BDF8' };
  const pctTotal = Math.round(((won ? hi : Math.max(0, hi - 1)) / 50) * 100);

  ctx.save();
  canvasRoundRect(ctx, boxX, boxY, boxW, boxH, 20);
  ctx.clip();

  // Escala uniforme a espacio lógico 960×430
  const sx = boxW / 960;
  const sy = boxH / 430;
  ctx.translate(boxX, boxY);
  ctx.scale(sx, sy);

  // 1) Fondo cósmico profundo + Nebulosas
  const bg = ctx.createLinearGradient(0, 0, 960, 430);
  bg.addColorStop(0, '#030713');
  bg.addColorStop(0.38, '#08142C');
  bg.addColorStop(0.72, '#0D1128');
  bg.addColorStop(1, '#04151C');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 960, 430);

  [
    [180, 210, 230, 'rgba(56,189,248,0.18)'],
    [530, 175, 250, 'rgba(168,85,247,0.18)'],
    [860, 175, 210, 'rgba(16,185,129,0.20)'],
  ].forEach(([nx, ny, nr, col]) => {
    const ng = ctx.createRadialGradient(nx, ny, 8, nx, ny, nr);
    ng.addColorStop(0, col);
    ng.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ng;
    ctx.fillRect(0, 0, 960, 430);
  });

  // 2) Corona Solar en el borde izquierdo + Órbitas heliocéntricas
  const sunG = ctx.createRadialGradient(-28, 215, 20, -28, 215, 165);
  sunG.addColorStop(0, 'rgba(254,240,138,0.95)');
  sunG.addColorStop(0.35, 'rgba(245,158,11,0.52)');
  sunG.addColorStop(0.72, 'rgba(234,88,12,0.14)');
  sunG.addColorStop(1, 'rgba(3,7,19,0)');
  ctx.fillStyle = sunG;
  ctx.fillRect(0, 0, 240, 430);

  ctx.beginPath();
  ctx.arc(-46, 215, 64, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(254,240,138,0.92)';
  ctx.fill();

  ctx.strokeStyle = 'rgba(148,163,184,0.09)';
  ctx.lineWidth = 1;
  [170, 320, 495, 625, 750, 895].forEach((rr) => {
    ctx.beginPath();
    ctx.arc(-46, 215, rr, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 3) Campo de 140 estrellas + destellos + Cometa
  let seed = 881923;
  for (let i = 0; i < 140; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const stX = 16 + ((seed >>> 16) % 928);
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const stY = 14 + ((seed >>> 16) % 402);
    const r = i % 19 === 0 ? 1.85 : (i % 5 === 0 ? 1.25 : 0.78);
    const op = i % 7 === 0 ? 0.85 : (i % 3 === 0 ? 0.48 : 0.26);
    const col = i % 13 === 0 ? '#7DD3FC' : (i % 17 === 0 ? '#E9D5FF' : (i % 23 === 0 ? '#FEF08A' : '#FFFFFF'));
    ctx.save();
    ctx.globalAlpha = op;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(stX, stY, r, 0, Math.PI * 2);
    ctx.fill();
    if (i % 27 === 0) {
      ctx.strokeStyle = col;
      ctx.globalAlpha = 0.52;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(stX, stY - 5.5); ctx.lineTo(stX, stY + 5.5);
      ctx.moveTo(stX - 5.5, stY); ctx.lineTo(stX + 5.5, stY);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Cometa en espacio profundo
  const comG = ctx.createLinearGradient(654, 78, 728, 114);
  comG.addColorStop(0, 'rgba(224,242,254,0.95)');
  comG.addColorStop(0.45, 'rgba(56,189,248,0.35)');
  comG.addColorStop(1, 'rgba(56,189,248,0)');
  ctx.strokeStyle = comG;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(654, 78); ctx.lineTo(728, 114); ctx.stroke();
  ctx.beginPath(); ctx.arc(654, 78, 2.6, 0, Math.PI * 2); ctx.fillStyle = '#FFFFFF'; ctx.fill();

  // 4) Divisiones y etiquetas de los 5 Sectores
  const secMeta = [
    { id: 1, label: 'S·I  ÓRBITA TERRESTRE', x: 74,  w: 164 },
    { id: 2, label: 'S·II  ASTEROIDES',      x: 238, w: 164 },
    { id: 3, label: 'S·III  GIGANTES',       x: 402, w: 164 },
    { id: 4, label: 'S·IV  ESPACIO PROF.',   x: 566, w: 164 },
    { id: 5, label: 'S·V  NOVENO PLANETA',   x: 730, w: 186 },
  ];
  secMeta.forEach((s, idx) => {
    if (idx > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(148,163,184,0.13)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]);
      ctx.beginPath(); ctx.moveTo(s.x, 44); ctx.lineTo(s.x, 386); ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.font = '800 9.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = s.id === activeSector.id ? '#7DD3FC' : 'rgba(148,163,184,0.54)';
    ctx.textAlign = 'center';
    ctx.fillText(s.label, s.x + s.w / 2, 58);
    ctx.restore();
  });

  // 5) Cinturón de Asteroides rocosos
  const asteroids = [
    [244, 68, 3.2], [254, 92, 2.5], [248, 122, 3.8], [262, 148, 2.2],
    [266, 224, 3.6], [256, 256, 2.8], [268, 286, 4.1], [254, 322, 2.6],
    [264, 352, 3.2], [242, 376, 2.2], [278, 108, 2.4], [274, 338, 2.3],
  ];
  asteroids.forEach(([ax, ay, ar], idx) => {
    const r2 = ar * 0.72;
    ctx.beginPath();
    ctx.moveTo(ax - ar, ay - 1);
    ctx.lineTo(ax - 1, ay - ar);
    ctx.lineTo(ax + ar, ay - r2);
    ctx.lineTo(ax + r2, ay + ar);
    ctx.lineTo(ax - r2, ay + r2);
    ctx.closePath();
    ctx.fillStyle = idx % 2 === 0 ? 'rgba(148,163,184,0.46)' : 'rgba(203,213,225,0.36)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(226,232,240,0.22)';
    ctx.lineWidth = 0.6;
    ctx.stroke();
  });

  // Helper de planeta esférico con gradiente + etiqueta
  const drawPlanetSphere = (cx, cy, r, c0, c1, c2, strokeCol, glowCol) => {
    if (glowCol) {
      ctx.beginPath(); ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
      ctx.fillStyle = glowCol; ctx.fill();
    }
    const g = ctx.createRadialGradient(cx - r * 0.34, cy - r * 0.34, r * 0.1, cx, cy, r);
    g.addColorStop(0, c0);
    g.addColorStop(0.52, c1);
    g.addColorStop(1, c2);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = g; ctx.fill();
    if (strokeCol) {
      ctx.strokeStyle = strokeCol; ctx.lineWidth = 1.1; ctx.stroke();
    }
  };

  // --- PLANETA 1: TIERRA Y LUNA ---
  drawPlanetSphere(138, 282, 40, '#7DD3FC', '#0284C7', '#0C2447', 'rgba(186,230,253,0.44)', 'rgba(56,189,248,0.14)');
  ctx.save();
  ctx.beginPath(); ctx.arc(138, 282, 39.5, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = 'rgba(52,211,153,0.48)';
  ctx.beginPath(); ctx.moveTo(112, 260); ctx.quadraticCurveTo(128, 250, 140, 264); ctx.quadraticCurveTo(146, 276, 134, 286); ctx.quadraticCurveTo(120, 292, 110, 278); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(52,211,153,0.42)';
  ctx.beginPath(); ctx.moveTo(148, 274); ctx.quadraticCurveTo(166, 266, 174, 282); ctx.quadraticCurveTo(170, 302, 152, 308); ctx.quadraticCurveTo(140, 296, 148, 274); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.34)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(106, 274); ctx.quadraticCurveTo(138, 268, 168, 276); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.24)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(118, 296); ctx.quadraticCurveTo(146, 292, 168, 298); ctx.stroke();
  ctx.restore();
  // Luna
  ctx.beginPath(); ctx.arc(194, 246, 10.5, 0, Math.PI * 2); ctx.fillStyle = '#CBD5E1'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 0.9; ctx.stroke();
  ctx.beginPath(); ctx.arc(191, 243, 2.2, 0, Math.PI * 2); ctx.fillStyle = 'rgba(100,116,139,0.42)'; ctx.fill();
  ctx.beginPath(); ctx.arc(197, 249, 1.6, 0, Math.PI * 2); ctx.fill();

  // --- PLANETA 2: MARTE ---
  drawPlanetSphere(306, 294, 28, '#FDBA74', '#EA580C', '#431407', 'rgba(253,186,116,0.38)', 'rgba(249,115,22,0.14)');
  ctx.fillStyle = 'rgba(255,255,255,0.42)';
  ctx.beginPath(); ctx.moveTo(294, 270); ctx.quadraticCurveTo(306, 266, 318, 270); ctx.quadraticCurveTo(306, 275, 294, 270); ctx.fill();
  ctx.fillStyle = 'rgba(124,45,18,0.30)';
  ctx.beginPath(); ctx.arc(298, 292, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(315, 302, 3, 0, Math.PI * 2); ctx.fill();

  // --- PLANETA 3: JÚPITER ---
  drawPlanetSphere(478, 126, 38, '#FDE68A', '#D97706', '#451A03', 'rgba(253,230,138,0.36)', 'rgba(245,158,11,0.12)');
  ctx.save();
  ctx.beginPath(); ctx.arc(478, 126, 37.5, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = 'rgba(254,243,199,0.28)'; ctx.fillRect(436, 106, 84, 7);
  ctx.fillStyle = 'rgba(146,64,14,0.34)';   ctx.fillRect(436, 121, 84, 8);
  ctx.fillStyle = 'rgba(254,243,199,0.22)'; ctx.fillRect(436, 136, 84, 6);
  ctx.fillStyle = 'rgba(220,38,38,0.54)';
  ctx.beginPath(); ctx.ellipse(492, 134, 9, 5.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // --- PLANETA 4: SATURNO ANILLADO (3D back ring + sphere + front ring) ---
  ctx.save();
  ctx.translate(594, 152);
  ctx.rotate(-19 * Math.PI / 180);
  ctx.beginPath(); ctx.ellipse(0, 0, 64, 15, 0, Math.PI, Math.PI * 2);
  ctx.strokeStyle = 'rgba(216,180,254,0.52)'; ctx.lineWidth = 5; ctx.stroke();
  ctx.restore();
  drawPlanetSphere(594, 152, 31, '#F3E8FF', '#9333EA', '#2E1065', 'rgba(233,213,255,0.42)', 'rgba(168,85,247,0.12)');
  ctx.save();
  ctx.translate(594, 152);
  ctx.rotate(-19 * Math.PI / 180);
  ctx.beginPath(); ctx.ellipse(0, 0, 64, 15, 0, 0, Math.PI);
  ctx.strokeStyle = 'rgba(233,213,255,0.86)'; ctx.lineWidth = 4.4; ctx.lineCap = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, 54, 12, 0, 0.1, Math.PI - 0.1);
  ctx.strokeStyle = 'rgba(125,211,252,0.50)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.restore();

  // --- PLANETA 5: URANO & NEPTUNO ---
  drawPlanetSphere(718, 286, 24, '#BAE6FD', '#06B6D4', '#083344', 'rgba(186,230,253,0.40)', null);
  ctx.save();
  ctx.translate(718, 286); ctx.rotate(14 * Math.PI / 180);
  ctx.beginPath(); ctx.ellipse(0, 0, 8, 37, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(186,230,253,0.42)'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.restore();
  drawPlanetSphere(798, 272, 22, '#93C5FD', '#2563EB', '#172554', 'rgba(147,197,253,0.42)', null);

  // --- DESTINO FINAL: PLANETA IX (M50 en 886, 147.5) ---
  ctx.save();
  ctx.beginPath(); ctx.arc(886, 147.5, 50, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(16,185,129,0.11)'; ctx.fill();
  ctx.setLineDash([4, 5]); ctx.strokeStyle = 'rgba(52,211,153,0.36)'; ctx.lineWidth = 1.1; ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(886, 147.5, 36, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(253,224,71,0.48)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.strokeStyle = 'rgba(253,224,71,0.68)'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(886, 88); ctx.lineTo(886, 100);
  ctx.moveTo(886, 195); ctx.lineTo(886, 207);
  ctx.moveTo(826, 147.5); ctx.lineTo(838, 147.5);
  ctx.moveTo(934, 147.5); ctx.lineTo(946, 147.5);
  ctx.stroke();
  ctx.translate(886, 147.5); ctx.rotate(-24 * Math.PI / 180);
  ctx.beginPath(); ctx.ellipse(0, 0, 44, 12, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(253,224,71,0.62)'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.restore();
  drawPlanetSphere(886, 147.5, 24, '#FEF08A', '#10B981', '#042F2E', 'rgba(254,240,138,0.84)', null);

  // Etiquetas de los planetas
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '800 8.8px "IBM Plex Mono", monospace';
  [
    ['TIERRA', 138, 340, 'rgba(186,230,253,0.74)'],
    ['MARTE', 306, 338, 'rgba(253,186,116,0.74)'],
    ['JÚPITER', 478, 180, 'rgba(253,230,138,0.72)'],
    ['SATURNO', 594, 200, 'rgba(233,213,255,0.74)'],
    ['URANO', 718, 334, 'rgba(186,230,253,0.70)'],
    ['NEPTUNO', 798, 310, 'rgba(147,197,253,0.70)'],
    ['PLANETA IX · M50', 886, 220, '#FEF08A'],
  ].forEach(([lbl, px, py, col]) => {
    ctx.fillStyle = col;
    ctx.fillText(lbl, px, py);
  });
  ctx.restore();

  // 6) Curva orbital de las 50 misiones
  const pts = [];
  for (let n = 1; n <= 50; n++) {
    const t = (n - 1) / 49;
    const x = 74 + t * 812;
    const y = 226 - Math.sin(t * Math.PI * 2.55) * 68 + Math.cos(t * Math.PI * 1.2) * 14;
    pts.push([x, y]);
  }
  const traceCurve = (i0, i1) => {
    if (i1 <= i0) return;
    ctx.beginPath();
    ctx.moveTo(pts[i0][0], pts[i0][1]);
    for (let i = i0; i < i1; i++) {
      const a = pts[i], b = pts[i + 1];
      ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    }
    ctx.lineTo(pts[i1][0], pts[i1][1]);
  };

  // Base punteada 1..50
  ctx.save();
  traceCurve(0, 49);
  ctx.strokeStyle = 'rgba(148,163,184,0.28)';
  ctx.lineWidth = 2.2;
  ctx.setLineDash([5, 7]);
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.setLineDash([]);

  // Tramo previo M1..lo
  if (lo > 1) {
    traceCurve(0, lo - 1);
    ctx.strokeStyle = 'rgba(56,189,248,0.52)';
    ctx.lineWidth = 2.8;
    ctx.stroke();
  }

  // Tramo brillante de esta sesión (lo..hi)
  if (hi > lo) {
    traceCurve(lo - 1, hi - 1);
    ctx.strokeStyle = won ? 'rgba(16,185,129,0.34)' : 'rgba(244,63,94,0.34)';
    ctx.lineWidth = 12;
    ctx.stroke();
    ctx.strokeStyle = won ? '#34D399' : '#FB7185';
    ctx.lineWidth = 3.6;
    ctx.stroke();
  }

  // Salto al siguiente objetivo
  if (won && hi < 50) {
    traceCurve(hi - 1, hi);
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();

  // 7) Nodos de las 50 misiones
  for (let n = 1; n <= 50; n++) {
    const [nx, ny] = pts[n - 1];
    const inSess = n >= lo && n <= hi;
    const isPrior = n < lo;
    const isFailNode = !won && n === hi;
    const isNextNode = won && hi < 50 && n === hi + 1;
    const tCnt = typeof getTheCrewMissionTaskCount === 'function' ? getTheCrewMissionTaskCount(n) : 1;
    const isChal = tCnt === 0;

    if (inSess) {
      ctx.beginPath(); ctx.arc(nx, ny, 11.5, 0, Math.PI * 2);
      ctx.fillStyle = isFailNode ? 'rgba(244,63,94,0.34)' : (isChal ? 'rgba(168,85,247,0.34)' : 'rgba(16,185,129,0.32)');
      ctx.fill();
      if (isChal) {
        ctx.save();
        ctx.translate(nx, ny); ctx.rotate(-22 * Math.PI / 180);
        ctx.beginPath(); ctx.ellipse(0, 0, 12.5, 4.4, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(233,213,255,0.92)'; ctx.lineWidth = 1.45; ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath(); ctx.arc(nx, ny, isFailNode ? 7.2 : 6.4, 0, Math.PI * 2);
      ctx.fillStyle = isFailNode ? '#F43F5E' : (isChal ? '#A855F7' : '#10B981');
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.6; ctx.stroke();
    } else if (isNextNode) {
      ctx.save();
      ctx.beginPath(); ctx.arc(nx, ny, 16, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(56,189,248,0.16)'; ctx.fill();
      ctx.setLineDash([3, 3]); ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 1.3; ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(nx, ny, 9.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(56,189,248,0.28)'; ctx.fill();
      ctx.beginPath(); ctx.arc(nx, ny, 5.6, 0, Math.PI * 2);
      ctx.fillStyle = '#38BDF8'; ctx.fill();
      ctx.strokeStyle = '#E0F2FE'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
    } else if (n === 50) {
      ctx.beginPath(); ctx.arc(nx, ny, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#FDE047'; ctx.fill();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.4; ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(nx, ny, isChal ? 4.2 : 3.0, 0, Math.PI * 2);
      ctx.fillStyle = isPrior
        ? (isChal ? 'rgba(192,132,252,0.82)' : 'rgba(56,189,248,0.80)')
        : (isChal ? 'rgba(192,132,252,0.44)' : 'rgba(148,163,184,0.40)');
      ctx.fill();
    }
  }

  // 8) Nave espacial volando hacia el siguiente objetivo
  const leadPt = pts[hi - 1];
  const aimPt = hi < 50 ? pts[hi] : pts[49];
  const shipRad = hi < 50 ? Math.atan2(aimPt[1] - leadPt[1], aimPt[0] - leadPt[0]) : 0;
  ctx.save();
  ctx.translate(leadPt[0], leadPt[1] - 26);
  ctx.rotate(shipRad);
  const plG = ctx.createLinearGradient(-12, 0, -28, 0);
  plG.addColorStop(0, '#FEF08A');
  plG.addColorStop(0.45, 'rgba(56,189,248,0.85)');
  plG.addColorStop(1, 'rgba(56,189,248,0)');
  ctx.fillStyle = plG;
  ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(-27, -4); ctx.lineTo(-23, 0); ctx.lineTo(-27, 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = won ? '#38BDF8' : '#FB7185';
  ctx.beginPath(); ctx.moveTo(-9, -3.5); ctx.lineTo(-13, -9.5); ctx.lineTo(-4, -4); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-9, 3.5); ctx.lineTo(-13, 9.5); ctx.lineTo(-4, 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath(); ctx.moveTo(-10, -4.2); ctx.lineTo(5, -4.2); ctx.quadraticCurveTo(13, -4.2, 16, 0); ctx.quadraticCurveTo(13, 4.2, 5, 4.2); ctx.lineTo(-10, 4.2); ctx.quadraticCurveTo(-12, 0, -10, -4.2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#FBBF24'; ctx.fillRect(-5, -4, 2.4, 8);
  ctx.beginPath(); ctx.arc(4.5, 0, 2.4, 0, Math.PI * 2); ctx.fillStyle = '#0EA5E9'; ctx.fill();
  ctx.strokeStyle = '#E0F2FE'; ctx.lineWidth = 0.7; ctx.stroke();
  ctx.restore();

  // 9) Etiquetas limpias sin colisiones (M_from, M_to y SIG · M_next)
  const drawCalloutPill = (cx, cy, txt, bgCol, brdCol, txtCol) => {
    ctx.save();
    ctx.font = '800 9.5px "IBM Plex Mono", monospace';
    const w = Math.max(36, Math.ceil(ctx.measureText(txt).width) + 16);
    const h = 18;
    canvasRoundRect(ctx, cx - w / 2, cy - h / 2, w, h, 5.5);
    ctx.fillStyle = bgCol; ctx.fill();
    ctx.strokeStyle = brdCol; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.fillStyle = txtCol;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(txt, cx, cy + 0.5);
    ctx.restore();
  };
  const startPt = pts[lo - 1];
  const endPt = pts[hi - 1];
  drawCalloutPill(startPt[0], startPt[1] + 24, `M${lo}`, 'rgba(5,12,26,0.92)', 'rgba(52,211,153,0.70)', '#A7F3D0');
  if (hi !== lo) {
    drawCalloutPill(endPt[0] - 8, endPt[1] + 26, `M${hi}`, won ? 'rgba(6,78,59,0.94)' : 'rgba(136,19,55,0.94)', won ? '#34D399' : '#FB7185', '#FFFFFF');
  }
  if (won && hi < 50) {
    const np = pts[hi];
    const lx = Math.min(846, np[0] + 52);
    const ly = Math.max(84, np[1] - 32);
    ctx.strokeStyle = 'rgba(125,211,252,0.65)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(np[0] + 8, np[1] - 9); ctx.lineTo(lx - 34, ly + 6); ctx.stroke();
    drawCalloutPill(lx, ly, `SIG · M${hi + 1}`, 'rgba(12,74,110,0.94)', '#38BDF8', '#E0F2FE');
  }

  // 10) HUD Telemetría superior e inferior
  ctx.save();
  ctx.font = '800 9.5px "IBM Plex Mono", monospace';
  const navTxt = `ORBITAL NAV · SECTOR ${activeSector.roman} · ${String(activeSector.name || '').toUpperCase()}`;
  const navW = Math.min(340, Math.ceil(ctx.measureText(navTxt).width) + 34);
  canvasRoundRect(ctx, 18, 16, navW, 24, 7);
  ctx.fillStyle = 'rgba(4,10,22,0.86)'; ctx.fill();
  ctx.strokeStyle = 'rgba(125,211,252,0.34)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.beginPath(); ctx.arc(31, 28, 3.6, 0, Math.PI * 2); ctx.fillStyle = won ? '#34D399' : '#FB7185'; ctx.fill();
  ctx.fillStyle = '#E0F2FE'; ctx.textBaseline = 'middle';
  ctx.fillText(navTxt, 42, 28.5);

  // Leyenda inferior izquierda
  const legW = 310;
  canvasRoundRect(ctx, 18, 392, legW, 24, 7);
  ctx.fillStyle = 'rgba(4,10,22,0.86)'; ctx.fill();
  ctx.strokeStyle = 'rgba(148,163,184,0.26)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.beginPath(); ctx.arc(32, 404, 3.8, 0, Math.PI * 2); ctx.fillStyle = '#10B981'; ctx.fill();
  ctx.fillStyle = '#CBD5E1'; ctx.fillText('TAREAS', 41, 404.5);
  ctx.beginPath(); ctx.arc(102, 404, 3.8, 0, Math.PI * 2); ctx.fillStyle = '#A855F7'; ctx.fill();
  ctx.fillStyle = '#CBD5E1'; ctx.fillText('RETOS', 111, 404.5);
  ctx.beginPath(); ctx.arc(166, 404, 3.8, 0, Math.PI * 2); ctx.fillStyle = '#38BDF8'; ctx.fill();
  ctx.fillStyle = '#BAE6FD'; ctx.fillText(nextM ? `OBJETIVO: M${nextM}` : 'CAMPAÑA 50/50', 175, 404.5);

  // Veredicto inferior derecha
  const stampTxt = won
    ? (fails === 0 ? `VUELO LIMPIO · ${pctTotal}% CAMPAÑA` : `TRAMO SUPERADO · ${pctTotal}% CAMPAÑA`)
    : `DETENIDOS EN M${hi} · REINTENTO`;
  const stampW = Math.ceil(ctx.measureText(stampTxt).width) + 28;
  canvasRoundRect(ctx, 942 - stampW, 392, stampW, 24, 7);
  ctx.fillStyle = won ? 'rgba(6,78,59,0.80)' : 'rgba(136,19,55,0.84)'; ctx.fill();
  ctx.strokeStyle = won ? 'rgba(110,231,183,0.52)' : 'rgba(253,164,175,0.52)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = won ? '#6EE7B7' : '#FDA4AF';
  ctx.textAlign = 'center';
  ctx.fillText(stampTxt, 942 - stampW / 2, 404.5);
  ctx.restore();

  ctx.restore(); // end clip & scale
}

// -------------------------------------------------------------------------
// POSTER 1: THE CREW — EXPEDIENTE ORBITAL (2160px)
// -------------------------------------------------------------------------
function buildTheCrewShareCanvas(match, iconWhiteImg = null, theme = 'dark', style = 'editorial', assets = null) {
  const g = getGameById(match.gameId);
  const sh = getThemedCoopShellColors(theme, style);
  const meta = match.meta || {};
  const players = Array.isArray(match.players) ? match.players : [];
  const won = Boolean(meta.coopWon || players.some((p) => p.winner));
  const perf = computeMatchPerformanceGrades(match);

  const mFrom = Math.max(1, Math.min(50, Number(meta.missionFrom || meta.missionTo) || 1));
  const mTo = Math.max(mFrom, Math.min(50, Number(meta.missionTo || meta.missionFrom) || mFrom));
  const fails = Math.max(0, Number(meta.fails) || 0);
  const totalInSession = mTo - mFrom + 1;
  const crewStats = typeof getTheCrewRangeStats === 'function'
    ? getTheCrewRangeStats(mFrom, mTo, won)
    : { clearedMissions: won ? totalInSession : Math.max(0, totalInSession - 1), tasks: 0, challenges: 0 };
  const clearedInSession = crewStats.clearedMissions;
  const pctDelta = Math.round((clearedInSession / 50) * 100);
  const isJarvis = players.length === 2;
  const sector = typeof getTheCrewMissionSector === 'function' ? getTheCrewMissionSector(mTo) : { roman: 'I', name: 'Órbita Terrestre', col: '#38BDF8' };

  const W = 1080;
  const padX = sh.isEd ? 56 : 64;
  const cardW = W - padX * 2;
  const heroTop = sh.isEd ? 0 : 62;
  const heroH = sh.isEd ? 378 : 372;

  const maxNodes = Math.min(totalInSession, 20);
  const showShortTag = maxNodes <= 10;
  const nodeRows = Math.max(1, Math.ceil(Math.min(totalInSession, 21) / 5));
  const nodeH = showShortTag ? 86 : 68;
  const nodeGap = 12;
  const gridH = nodeRows * nodeH + (nodeRows - 1) * nodeGap;

  const orreryW = cardW - 64;
  const orreryH = Math.round(orreryW * (430 / 960));
  const trajTop = heroTop + heroH + 26;
  const trajH = (56 + orreryH + 20) + gridH + 74;

  const crewTop = trajTop + trajH + 22;
  const hasNote = Boolean((match.notes || '').trim());
  const crewMembersCount = players.length + (isJarvis ? 1 : 0);
  const crewCols = crewMembersCount <= 3 ? crewMembersCount : Math.ceil(crewMembersCount / 2);
  const crewRows = crewMembersCount <= 3 ? 1 : 2;
  const crewH = 62 + crewRows * 92 + (crewRows > 1 ? 14 : 0) + (hasNote ? 58 : 0) + 22;

  const contentBottom = crewTop + crewH;
  const footerY = contentBottom + 54;
  const H = footerY + 46;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  // Fondo base
  ctx.fillStyle = sh.pageBg;
  ctx.fillRect(0, 0, W, H);
  if (sh.isEd) {
    drawEditorialPaperGrain(ctx, 0, 0, W, H, sh.isDark);
  } else {
    drawCanvasBackground(ctx, W, H, getShareThemePalette(theme), '#1E3A8A', '#38BDF8');
  }

  // ===== 1. CABECERA ORBITAL =====
  const hx = sh.isEd ? 0 : padX;
  const hw = sh.isEd ? W : cardW;
  const hr = sh.isEd ? 0 : 32;

  ctx.save();
  if (!sh.isEd) {
    ctx.shadowColor = sh.shadow;
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 12;
  }
  canvasRoundRect(ctx, hx, heroTop, hw, heroH, hr);
  const spGrad = ctx.createLinearGradient(hx, heroTop, hx + hw, heroTop + heroH);
  spGrad.addColorStop(0, '#050A15');
  spGrad.addColorStop(0.55, '#0D1B36');
  spGrad.addColorStop(1, '#152548');
  ctx.fillStyle = spGrad;
  ctx.fill();
  ctx.restore();

  ctx.save();
  canvasRoundRect(ctx, hx, heroTop, hw, heroH, hr);
  ctx.clip();

  // Nebulosas espaciales
  const neb1 = ctx.createRadialGradient(hx + hw * 0.85, heroTop + 60, 10, hx + hw * 0.85, heroTop + 60, 400);
  neb1.addColorStop(0, 'rgba(56,189,248,0.28)');
  neb1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = neb1;
  ctx.fillRect(hx, heroTop, hw, heroH);

  const neb2 = ctx.createRadialGradient(hx + hw * 0.14, heroTop + heroH - 20, 10, hx + hw * 0.14, heroTop + heroH - 20, 380);
  neb2.addColorStop(0, 'rgba(139,92,246,0.24)');
  neb2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = neb2;
  ctx.fillRect(hx, heroTop, hw, heroH);

  // Campo de estrellas determinista
  let seed = 48271;
  for (let i = 0; i < 65; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const sx = hx + 20 + ((seed >>> 16) % (hw - 40));
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const sy = heroTop + 18 + ((seed >>> 16) % (heroH - 36));
    const r = i % 9 === 0 ? 2.1 : (i % 3 === 0 ? 1.4 : 0.9);
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fillStyle = i % 7 === 0 ? 'rgba(125,211,252,0.72)' : (i % 11 === 0 ? 'rgba(216,180,254,0.65)' : 'rgba(255,255,255,0.48)');
    ctx.fill();
  }

  // Planeta anillado en la esquina derecha
  const px = hx + hw - 132;
  const py = heroTop + 114;
  ctx.save();
  ctx.strokeStyle = 'rgba(147,197,253,0.16)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([6, 8]);
  ctx.beginPath();
  ctx.arc(px, py, 96, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.beginPath();
  ctx.arc(px, py, 46, 0, Math.PI * 2);
  const plGrad = ctx.createRadialGradient(px - 14, py - 14, 4, px, py, 46);
  plGrad.addColorStop(0, 'rgba(125,211,252,0.28)');
  plGrad.addColorStop(1, 'rgba(30,58,138,0.16)');
  ctx.fillStyle = plGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(125,211,252,0.28)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.translate(px, py);
  ctx.rotate(-19 * Math.PI / 180);
  ctx.beginPath();
  ctx.ellipse(0, 0, 78, 20, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(192,132,252,0.34)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();

  // Siluetas iluminadas de los astronautas en la cabecera orbital
  if (assets && Array.isArray(assets.silhouettes) && assets.silhouettes.length > 0) {
    const sList = assets.silhouettes.filter(Boolean);
    const silSz = sList.length >= 3 ? 112 : 126;
    const stepX = sList.length >= 3 ? 80 : 94;
    const startSX = hx + hw - 52 - silSz - (sList.length - 1) * stepX;
    ctx.save();
    ctx.globalAlpha = 0.28;
    sList.forEach((sImg, idx) => {
      canvasSafeDrawImage(ctx, sImg, startSX + idx * stepX, heroTop + 72, silSz, silSz);
    });
    ctx.restore();
  }

  // Riel superior degradado espacial
  const rail = ctx.createLinearGradient(hx, heroTop, hx + hw, heroTop);
  rail.addColorStop(0, '#38BDF8');
  rail.addColorStop(0.5, '#6366F1');
  rail.addColorStop(1, '#34D399');
  ctx.fillStyle = rail;
  ctx.fillRect(hx, heroTop, hw, 8);
  if (sh.isEd) ctx.fillRect(hx, heroTop + heroH - 4, hw, 4);
  ctx.restore();

  if (!sh.isEd) {
    canvasRoundRect(ctx, hx, heroTop, hw, heroH, hr);
    ctx.strokeStyle = 'rgba(148,163,184,0.24)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  const hix = sh.isEd ? padX : (padX + 34);
  const hiw = sh.isEd ? cardW : (cardW - 68);
  const hTopBarY = heroTop + 44;

  // Top bar: Fecha · Duración + Pill estado + Nota Suiza
  const dStr = formatDisplayDate(match.date, match.createdAtMs);
  ctx.save();
  ctx.font = '700 16px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(186,230,253,0.80)';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${dStr}${match.duration ? ` · ${match.duration}m` : ''} · THE CREW`.toUpperCase(), hix, hTopBarY);
  ctx.restore();

  canvasDrawInkGradeStamp(ctx, hix + hiw - 24, hTopBarY + 2, perf.teamGrade, { radius: 22, isLight: false, seedKey: 'crew_ed' });
  drawThemedStatusPill(ctx, hix + hiw - 64, hTopBarY, won ? 'SUPERADO' : 'DERROTA', {
    bg: won ? 'rgba(16,185,129,0.24)' : 'rgba(244,63,94,0.24)',
    stroke: won ? 'rgba(52,211,153,0.52)' : 'rgba(251,113,133,0.50)',
    textCol: won ? '#6EE7B7' : '#FDA4AF',
    isWin: won,
  });

  // Icono Cohete + Título Misiones
  const tRowY = heroTop + 86;
  canvasRoundRect(ctx, hix, tRowY, 82, 82, 22);
  ctx.fillStyle = 'rgba(56,189,248,0.16)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(125,211,252,0.38)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  if (iconWhiteImg) canvasSafeDrawImage(ctx, iconWhiteImg, hix + 17, tRowY + 17, 48, 48);

  const heroMain = mFrom === mTo ? `Misión ${mTo}` : `Misiones ${mFrom} → ${mTo}`;
  const heroSub = won
    ? `Sector ${sector.roman} · ${sector.name} · Noveno Planeta`
    : `Detenidos en Misión ${mTo} · Sector ${sector.roman} · ${sector.name}`;
  ctx.save();
  ctx.font = '800 46px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(canvasTruncateText(ctx, heroMain, hiw - 110), hix + 102, tRowY + 42);
  ctx.font = '600 18px "IBM Plex Mono", "Manrope", monospace';
  ctx.fillStyle = 'rgba(224,242,254,0.76)';
  ctx.fillText(canvasTruncateText(ctx, heroSub, hiw - 110), hix + 102, tRowY + 72);
  ctx.restore();

  // 3 KPIs de Cabecera (misma fuente y presencia que la Bitácora)
  drawThemedCoopHeroKpis(ctx, hix, heroTop + 196, hiw, [
    {
      lbl: 'Tramo',
      val: `+${pctDelta}%`,
      sub: `${clearedInSession} ${clearedInSession === 1 ? 'misión' : 'misiones'}`,
      col: '#6EE7B7',
    },
    {
      lbl: 'Objetivos',
      val: crewStats.tasks > 0 ? `${crewStats.tasks}T` : (crewStats.challenges > 0 ? `${crewStats.challenges}R` : '0'),
      sub: crewStats.tasks > 0
        ? (crewStats.challenges > 0 ? `+${crewStats.challenges} ${crewStats.challenges === 1 ? 'reto' : 'retos'}` : (crewStats.tasks === 1 ? '1 tarea' : `${crewStats.tasks} tareas`))
        : (crewStats.challenges > 0 ? 'retos especiales' : 'sin tareas'),
      col: '#FFFFFF',
    },
    {
      lbl: 'Vuelo',
      val: fails === 0 ? 'Limpio' : `${fails}F`,
      sub: meta.distress ? 'Con socorro' : (fails === 0 ? '0 fallos' : `${fails} ${fails === 1 ? 'fallo' : 'fallos'}`),
      col: fails === 0 ? '#FCD34D' : '#FDA4AF',
    },
  ]);

  // ===== 2. TARJETA TRAYECTORIA ORBITAL + REJILLA DE MISIONES =====
  drawThemedCoopCardBox(ctx, padX, trajTop, cardW, trajH, 28, sh);
  const tx = padX + 32;
  const tw = cardW - 64;
  let cy = trajTop + 36;

  ctx.save();
  ctx.font = '800 15px "IBM Plex Mono", monospace';
  ctx.fillStyle = sh.inkMuted;
  ctx.fillText('TRAYECTORIA ORBITAL · CAMPAÑA 1 → 50', tx, cy);
  ctx.textAlign = 'right';
  const nextLbl = won && mTo < 50 ? `PRÓXIMA: M${mTo + 1}` : (!won ? `REINTENTAR: M${mTo}` : '50/50 COMPLETA ★');
  ctx.fillStyle = won ? sh.emText : sh.rsText;
  ctx.fillText(nextLbl, tx + tw, cy);
  ctx.restore();

  cy += 18;
  drawTheCrewSolarSystemCanvas(ctx, tx, cy, orreryW, orreryH, { mFrom, mTo, won, fails });
  canvasRoundRect(ctx, tx, cy, orreryW, orreryH, 20);
  ctx.strokeStyle = sh.isDark ? 'rgba(125,211,252,0.28)' : 'rgba(15,23,42,0.16)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  cy += orreryH + 20;
  const nodeW = (tw - 4 * nodeGap) / 5;
  const renderCount = Math.min(totalInSession, 20);
  for (let i = 0; i < renderCount; i++) {
    const mNum = mFrom + i;
    const col = i % 5;
    const row = Math.floor(i / 5);
    const nx = tx + col * (nodeW + nodeGap);
    const ny = cy + row * (nodeH + nodeGap);
    const isFailCell = !won && mNum === mTo;
    const info = typeof getTheCrewMissionInfo === 'function'
      ? getTheCrewMissionInfo(mNum)
      : { tasks: typeof getTheCrewMissionTaskCount === 'function' ? getTheCrewMissionTaskCount(mNum) : 0, tag: '' };
    const isChal = info.tasks === 0;

    canvasRoundRect(ctx, nx, ny, nodeW, nodeH, 16);
    if (isFailCell) {
      ctx.fillStyle = sh.isDark ? 'rgba(244,63,94,0.20)' : 'rgba(244,63,94,0.11)';
      ctx.strokeStyle = sh.isDark ? 'rgba(251,113,133,0.46)' : 'rgba(244,63,94,0.38)';
    } else if (isChal) {
      ctx.fillStyle = sh.isDark ? 'rgba(167,139,250,0.20)' : 'rgba(139,92,246,0.11)';
      ctx.strokeStyle = sh.isDark ? 'rgba(192,132,252,0.44)' : 'rgba(139,92,246,0.36)';
    } else {
      ctx.fillStyle = sh.isDark ? 'rgba(16,185,129,0.17)' : 'rgba(16,185,129,0.10)';
      ctx.strokeStyle = sh.isDark ? 'rgba(52,211,153,0.38)' : 'rgba(16,185,129,0.32)';
    }
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '800 22px "Space Grotesk", "IBM Plex Mono", sans-serif';
    ctx.fillStyle = isFailCell ? sh.rsText : sh.inkStrong;
    ctx.fillText(`M${mNum}`, nx + nodeW / 2, ny + (showShortTag ? 31 : 33));

    const badgeTxt = isFailCell ? 'FALLO' : (isChal ? 'RETO' : `${info.tasks}T`);
    ctx.font = '800 13.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = isFailCell ? sh.rsText : (isChal ? (sh.isDark ? '#D8B4FE' : '#7E22CE') : sh.emText);
    ctx.fillText(badgeTxt, nx + nodeW / 2, ny + (showShortTag ? 52 : 54));

    if (showShortTag && info.tag) {
      ctx.font = '600 12px "Manrope", sans-serif';
      ctx.fillStyle = sh.inkMuted;
      ctx.fillText(canvasTruncateText(ctx, info.tag, nodeW - 16), nx + nodeW / 2, ny + 73);
    }
    ctx.restore();
  }
  if (totalInSession > 20) {
    const idxExtra = 20;
    const nx = tx + (idxExtra % 5) * (nodeW + nodeGap);
    const ny = cy + Math.floor(idxExtra / 5) * (nodeH + nodeGap);
    canvasRoundRect(ctx, nx, ny, nodeW, nodeH, 16);
    ctx.fillStyle = sh.cardBgSoft;
    ctx.fill();
    ctx.strokeStyle = sh.cardStroke;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '800 20px "IBM Plex Mono", monospace';
    ctx.fillStyle = sh.inkStrong;
    ctx.fillText(`+${totalInSession - 20}`, nx + nodeW / 2, ny + nodeH / 2 + 6);
    ctx.restore();
  }

  // Pie de tarjeta Trayectoria: Vuelo limpio + Señal socorro + Tareas/Retos
  const trajFootY = cy + gridH + 22;
  ctx.fillStyle = sh.rule;
  ctx.fillRect(tx, trajFootY, tw, 1.2);

  let pillX = tx;
  const pillY = trajFootY + 14;
  const pillH = 34;

  if (fails === 0) {
    const lbl = 'Vuelo limpio';
    ctx.save();
    ctx.font = '800 14.5px "IBM Plex Mono", monospace';
    const pw = Math.ceil(ctx.measureText(lbl).width) + 42;
    canvasRoundRect(ctx, pillX, pillY, pw, pillH, 10);
    ctx.fillStyle = sh.isDark ? 'rgba(16,185,129,0.20)' : 'rgba(16,185,129,0.12)';
    ctx.fill();
    ctx.strokeStyle = sh.isDark ? 'rgba(52,211,153,0.36)' : 'rgba(16,185,129,0.28)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    canvasDrawShieldCheck(ctx, pillX + 17, pillY + pillH / 2, 16, sh.emText);
    ctx.fillStyle = sh.emText;
    ctx.textBaseline = 'middle';
    ctx.fillText(lbl, pillX + 31, pillY + pillH / 2 + 0.5);
    ctx.restore();
    pillX += pw + 10;
  } else {
    const lbl = `${fails} ${fails === 1 ? 'fallo' : 'fallos'}`;
    ctx.save();
    ctx.font = '800 14.5px "IBM Plex Mono", monospace';
    const pw = Math.ceil(ctx.measureText(lbl).width) + 28;
    canvasRoundRect(ctx, pillX, pillY, pw, pillH, 10);
    ctx.fillStyle = sh.isDark ? 'rgba(244,63,94,0.20)' : 'rgba(225,29,72,0.11)';
    ctx.fill();
    ctx.fillStyle = sh.rsText;
    ctx.textBaseline = 'middle';
    ctx.fillText(lbl, pillX + 14, pillY + pillH / 2 + 0.5);
    ctx.restore();
    pillX += pw + 10;
  }

  if (meta.distress) {
    const lbl = 'Señal socorro';
    ctx.save();
    ctx.font = '800 14.5px "IBM Plex Mono", monospace';
    const pw = Math.ceil(ctx.measureText(lbl).width) + 28;
    canvasRoundRect(ctx, pillX, pillY, pw, pillH, 10);
    ctx.fillStyle = sh.isDark ? 'rgba(251,191,36,0.18)' : 'rgba(245,158,11,0.14)';
    ctx.fill();
    ctx.fillStyle = sh.gdText;
    ctx.textBaseline = 'middle';
    ctx.fillText(lbl, pillX + 14, pillY + pillH / 2 + 0.5);
    ctx.restore();
  }

  ctx.save();
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.font = '700 14px "IBM Plex Mono", monospace';
  ctx.fillStyle = sh.inkMuted;
  ctx.fillText('T = cartas de tarea · RETO = misión especial', tx + tw, pillY + pillH / 2 + 0.5);
  ctx.restore();

  // ===== 3. TARJETA TRIPULACIÓN DE VUELO (+ JARVIS IA) =====
  drawThemedCoopCardBox(ctx, padX, crewTop, cardW, crewH, 26, sh);
  ctx.save();
  ctx.font = '800 15px "IBM Plex Mono", monospace';
  ctx.fillStyle = sh.inkMuted;
  ctx.fillText('TRIPULACIÓN DE VUELO', tx, crewTop + 36);
  ctx.textAlign = 'right';
  ctx.fillText(isJarvis ? '2 + JARVIS IA' : `${players.length} ASTRONAUTAS`, tx + tw, crewTop + 36);
  ctx.restore();

  const edRoleLabels = ['Comandante', 'Especialista', 'Navegante', 'Ingeniero', 'Piloto'];
  const allCrew = [
    ...players.slice(0, 5).map((p, idx) => ({
      kind: 'human',
      name: p.name,
      roleKey: typeof getTheCrewMemberRoleKey === 'function' ? getTheCrewMemberRoleKey(idx, false) : (idx === 0 ? 'commander' : (idx === 1 ? 'astronaut' : 'navigator')),
      sub: edRoleLabels[idx] || 'Tripulación',
      duty: idx === 0 ? 'Líder de misión' : 'Tripulación orbital',
    })),
    ...(isJarvis ? [{ kind: 'jarvis', name: 'Jarvis', roleKey: 'jarvis', sub: 'Copiloto IA', duty: 'Apoyo · 2p' }] : []),
  ];
  const cGap = 14;
  const cStartY = crewTop + 58;

  allCrew.forEach((mObj, idx) => {
    const isRow2Of5 = allCrew.length === 5 && idx >= 3;
    const rowCols = allCrew.length === 5 ? (isRow2Of5 ? 2 : 3) : crewCols;
    const col = isRow2Of5 ? (idx - 3) : (idx % crewCols);
    const row = isRow2Of5 ? 1 : Math.floor(idx / crewCols);
    const cW = (tw - (rowCols - 1) * cGap) / rowCols;
    const cx = tx + col * (cW + cGap);
    const cyC = cStartY + row * (92 + 14);
    const isJ = mObj.kind === 'jarvis';
    const prof = isJ ? { color: '#0284C7', initials: 'IA' } : getPlayerProfile(mObj.name);
    const cCol = isJ ? '#0284C7' : prof.color;
    const cGlow = isJ ? '#38BDF8' : (typeof getPlayerColorOnDark === 'function' ? getPlayerColorOnDark(mObj.name) : cCol);

    canvasRoundRect(ctx, cx, cyC, cW, 92, 18);
    ctx.fillStyle = sh.isDark ? (cCol + '24') : (cCol + '11');
    ctx.fill();
    ctx.save();
    if (isJ) ctx.setLineDash([5, 4]);
    ctx.strokeStyle = cCol + (sh.isDark ? '5C' : '42');
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    // Retrato enmarcado con busto ilustrado de astronauta / Jarvis IA
    canvasRoundRect(ctx, cx + 13, cyC + 13, 66, 66, 15);
    const ptG = ctx.createRadialGradient(cx + 46, cyC + 27, 4, cx + 46, cyC + 46, 44);
    ptG.addColorStop(0, cGlow);
    ptG.addColorStop(1, cCol);
    ctx.fillStyle = ptG;
    ctx.fill();

    const pImg = assets?.portraits?.[mObj.roleKey];
    if (pImg) {
      ctx.save();
      canvasRoundRect(ctx, cx + 13, cyC + 13, 66, 66, 15);
      ctx.clip();
      canvasSafeDrawImage(ctx, pImg, cx + 15, cyC + 16, 62, 62);
      ctx.restore();
    } else if (isJ) {
      canvasDrawBotIcon(ctx, cx + 46, cyC + 46, 26, '#FFFFFF');
    } else {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = '800 21px "Space Grotesk", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(prof.initials, cx + 46, cyC + 54);
      ctx.restore();
    }

    ctx.save();
    ctx.font = '800 22px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = sh.inkStrong;
    ctx.fillText(canvasTruncateText(ctx, mObj.name, cW - 102), cx + 91, cyC + 36);
    ctx.font = '800 14px "IBM Plex Mono", monospace';
    ctx.fillStyle = sh.isDark ? cGlow : cCol;
    ctx.fillText(mObj.sub, cx + 91, cyC + 58);
    ctx.font = '600 13px "Manrope", sans-serif';
    ctx.fillStyle = sh.inkMuted;
    ctx.fillText(canvasTruncateText(ctx, mObj.duty, cW - 102), cx + 91, cyC + 78);
    ctx.restore();
  });

  if (hasNote) {
    const ny = cStartY + crewRows * 92 + (crewRows > 1 ? 14 : 0) + 16;
    ctx.fillStyle = sh.rule;
    ctx.fillRect(tx, ny, tw, 1.2);
    ctx.save();
    ctx.font = 'italic 600 17.5px "Manrope", sans-serif';
    ctx.fillStyle = sh.inkBody;
    ctx.fillText(canvasTruncateText(ctx, `“${match.notes.trim()}”`, tw), tx, ny + 32);
    ctx.restore();
  }

  // Footer
  if (sh.isEd) {
    drawEditorialBrandFooter(ctx, W, footerY, `The Crew · ${dStr}`, sh.isDark, false);
  } else {
    drawCenteredBrandFooter(ctx, W, H, getShareThemePalette(theme), contentBottom);
  }
  return canvas;
}

// -------------------------------------------------------------------------
// POSTER 2: PANDEMIC — INFORME GLOBAL CDC (2160px)
// -------------------------------------------------------------------------
function buildPandemicShareCanvas(match, iconWhiteImg = null, theme = 'dark', style = 'editorial', assets = null) {
  const g = getGameById(match.gameId);
  const sh = getThemedCoopShellColors(theme, style);
  const meta = match.meta || {};
  const players = Array.isArray(match.players) ? match.players : [];
  const won = Boolean(meta.coopWon || players.some((p) => p.winner));
  const perf = computeMatchPerformanceGrades(match);

  const diff = meta.playMode || 'Estándar';
  const diffShortNum = diff.match(/\d+/) ? diff.match(/\d+/)[0] : diff;
  const diffTierLbl = /4/.test(diff) ? 'Iniciación' : (/5/.test(diff) ? 'Estándar' : (/6/.test(diff) ? 'Heroico' : 'Dificultad'));
  const diseases = typeof PANDEMIC_DISEASES !== 'undefined' ? PANDEMIC_DISEASES : [
    { id: 'blue', label: 'Azul', col: '#2563EB' },
    { id: 'yellow', label: 'Amarilla', col: '#D97706' },
    { id: 'black', label: 'Negra', col: '#334155' },
    { id: 'red', label: 'Roja', col: '#DC2626' },
  ];
  const regionSubMap = { blue: 'América · Europa', yellow: 'Latam · África', black: 'Oriente · India', red: 'Asia · Oceanía' };
  const hasExactColors = Array.isArray(meta.curedColors) && meta.curedColors.length > 0;
  const curedSet = won
    ? new Set(['blue', 'yellow', 'black', 'red'])
    : (hasExactColors
        ? new Set(meta.curedColors)
        : new Set(diseases.slice(0, Math.max(0, Number(meta.cures) || 0)).map((d) => d.id)));
  const eradSet = new Set(
    (Array.isArray(meta.eradicatedColors) ? meta.eradicatedColors : []).filter((c) => curedSet.has(c))
  );
  const curesCount = won ? 4 : (hasExactColors ? curedSet.size : (meta.cures !== undefined && meta.cures !== null ? Number(meta.cures) : null));
  const eradCount = eradSet.size;
  const outbreaks = meta.outbreaks !== undefined && meta.outbreaks !== null ? Number(meta.outbreaks) : null;
  const reason = String(meta.lossReason || '');
  const effectiveOb = !won && /8\s*brote/i.test(reason) ? 8 : outbreaks;
  const assignedRoles = players.map((p) => String(p.tag || '').trim()).filter(Boolean);
  const outcome = typeof getPandemicOutcomeProfile === 'function'
    ? getPandemicOutcomeProfile({ won, curesCount, eradCount, outbreaks, lossReason: reason })
    : { tier: won ? 'win' : 'collapse', code: won ? 'Cura Global' : 'Código Rojo', title: won ? 'Pandemia Contenida' : 'Colapso Global', sub: diff };
  const synergy = typeof getPandemicUnitSynergy === 'function' ? getPandemicUnitSynergy(assignedRoles) : null;

  const W = 1080;
  const padX = sh.isEd ? 56 : 64;
  const cardW = W - padX * 2;
  const tw = cardW - 64;
  const heroTop = sh.isEd ? 0 : 62;
  const heroH = sh.isEd ? 378 : 372;

  const mapW = tw;
  const mapImgH = Math.round(mapW * (186 / 380)); // ~443px
  const mapStripH = assignedRoles.length > 0 ? 52 : 0;
  const mapBoxH = mapImgH + mapStripH;
  const strainsH = 166;
  const obH = (effectiveOb !== null || reason) ? 74 : 0;

  const mainCardTop = heroTop + heroH + 24;
  const mainCardH = 56 + mapBoxH + 20 + strainsH + (obH ? 20 + obH : 0) + 26;

  const crewTop = mainCardTop + mainCardH + 22;
  const hasNote = Boolean((match.notes || '').trim());
  const crewRows = Math.max(1, Math.ceil(players.length / 2));
  const crewH = 62 + crewRows * 96 + (crewRows > 1 ? 14 : 0) + (hasNote ? 58 : 0) + 24;

  const contentBottom = crewTop + crewH;
  const footerY = contentBottom + 54;
  const H = footerY + 46;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  ctx.fillStyle = sh.pageBg;
  ctx.fillRect(0, 0, W, H);
  if (sh.isEd) drawEditorialPaperGrain(ctx, 0, 0, W, H, sh.isDark);
  else drawCanvasBackground(ctx, W, H, getShareThemePalette(theme), won ? '#0EA5E9' : '#DC2626', '#10B981');

  // ===== 1. CABECERA CDC DINÁMICA =====
  const hx = sh.isEd ? 0 : padX;
  const hw = sh.isEd ? W : cardW;
  const hr = sh.isEd ? 0 : 32;

  const tierPal = {
    omega:    { c0: '#051613', c1: '#0A2922', c2: '#133329', g1: 'rgba(251,191,36,0.26)', g2: 'rgba(16,185,129,0.24)', r0: '#10B981', r1: '#FBBF24' },
    near:     { c0: '#1D0D0F', c1: '#2E1418', c2: '#361A14', g1: 'rgba(251,146,60,0.26)', g2: 'rgba(225,29,72,0.24)',  r0: '#F59E0B', r1: '#E11D48' },
    collapse: { c0: '#1A070B', c1: '#2D0B14', c2: '#3B0F1A', g1: 'rgba(244,63,94,0.28)',  g2: 'rgba(159,18,57,0.24)',  r0: '#DC2626', r1: '#9F1239' },
    default:  { c0: '#06111B', c1: '#0A1E2E', c2: '#0E2836', g1: 'rgba(14,165,233,0.26)', g2: 'rgba(16,185,129,0.20)', r0: '#0EA5E9', r1: '#10B981' },
  };
  const tp = tierPal[outcome.tier] || tierPal.default;

  ctx.save();
  if (!sh.isEd) { ctx.shadowColor = sh.shadow; ctx.shadowBlur = 32; ctx.shadowOffsetY = 12; }
  canvasRoundRect(ctx, hx, heroTop, hw, heroH, hr);
  const hBg = ctx.createLinearGradient(hx, heroTop, hx + hw, heroTop + heroH);
  hBg.addColorStop(0, tp.c0);
  hBg.addColorStop(0.55, tp.c1);
  hBg.addColorStop(1, tp.c2);
  ctx.fillStyle = hBg;
  ctx.fill();
  ctx.restore();

  ctx.save();
  canvasRoundRect(ctx, hx, heroTop, hw, heroH, hr);
  ctx.clip();

  const gl1 = ctx.createRadialGradient(hx + hw * 0.85, heroTop + 66, 10, hx + hw * 0.85, heroTop + 66, 420);
  gl1.addColorStop(0, tp.g1);
  gl1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gl1;
  ctx.fillRect(hx, heroTop, hw, heroH);

  const gl2 = ctx.createRadialGradient(hx + hw * 0.14, heroTop + heroH - 20, 10, hx + hw * 0.14, heroTop + heroH - 20, 380);
  gl2.addColorStop(0, tp.g2);
  gl2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gl2;
  ctx.fillRect(hx, heroTop, hw, heroH);

  // Retícula radar CDC en la esquina derecha
  const rcx = hx + hw - 146;
  const rcy = heroTop + 124;
  ctx.strokeStyle = 'rgba(148,163,184,0.14)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(rcx, rcy, 118, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(rcx, rcy, 72, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(rcx - 130, rcy); ctx.lineTo(rcx + 130, rcy);
  ctx.moveTo(rcx, rcy - 130); ctx.lineTo(rcx, rcy + 130);
  ctx.stroke();

  // Siluetas de los especialistas que jugaron esta partida en el fondo de la cabecera
  if (assets && assets.roleSilhouettes) {
    const uniqR = [...new Set(assignedRoles)].slice(0, 4);
    const silSz = uniqR.length >= 3 ? 112 : 128;
    const stepX = uniqR.length >= 3 ? 82 : 96;
    const startSX = hx + hw - 52 - silSz - (uniqR.length - 1) * stepX;
    ctx.save();
    ctx.globalAlpha = 0.28;
    uniqR.forEach((rt, idx) => {
      const sImg = assets.roleSilhouettes[rt];
      if (sImg) canvasSafeDrawImage(ctx, sImg, startSX + idx * stepX, heroTop + 72, silSz, silSz);
    });
    ctx.restore();
  }

  const rail = ctx.createLinearGradient(hx, heroTop, hx + hw, heroTop);
  rail.addColorStop(0, tp.r0);
  rail.addColorStop(1, tp.r1);
  ctx.fillStyle = rail;
  ctx.fillRect(hx, heroTop, hw, 8);
  if (sh.isEd) ctx.fillRect(hx, heroTop + heroH - 4, hw, 4);
  ctx.restore();

  if (!sh.isEd) {
    canvasRoundRect(ctx, hx, heroTop, hw, heroH, hr);
    ctx.strokeStyle = 'rgba(125,211,252,0.24)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  const hix = sh.isEd ? padX : (padX + 34);
  const hiw = sh.isEd ? cardW : (cardW - 68);
  const hTopBarY = heroTop + 44;
  const dStr = formatDisplayDate(match.date, match.createdAtMs);

  ctx.save();
  ctx.font = '700 16px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(226,232,240,0.74)';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${dStr}${match.duration ? ` · ${match.duration}m` : ''} · PANDEMIC CDC`.toUpperCase(), hix, hTopBarY);
  ctx.restore();

  canvasDrawInkGradeStamp(ctx, hix + hiw - 24, hTopBarY + 2, perf.teamGrade, { radius: 22, isLight: false, seedKey: 'pand_ed' });
  drawThemedStatusPill(ctx, hix + hiw - 64, hTopBarY, String(outcome.code || (won ? 'CURA GLOBAL' : 'CÓDIGO ROJO')).toUpperCase(), {
    bg: outcome.tier === 'omega' ? 'rgba(251,191,36,0.24)' : (won ? 'rgba(16,185,129,0.24)' : 'rgba(244,63,94,0.24)'),
    stroke: outcome.tier === 'omega' ? 'rgba(253,224,71,0.52)' : (won ? 'rgba(52,211,153,0.50)' : 'rgba(251,113,133,0.50)'),
    textCol: outcome.tier === 'omega' ? '#FEF08A' : (won ? '#6EE7B7' : '#FDA4AF'),
    isWin: won,
  });

  const tRowY = heroTop + 86;
  canvasRoundRect(ctx, hix, tRowY, 82, 82, 22);
  ctx.fillStyle = won ? 'rgba(14,165,233,0.18)' : 'rgba(244,63,94,0.20)';
  ctx.fill();
  ctx.strokeStyle = won ? 'rgba(125,211,252,0.38)' : 'rgba(251,113,133,0.42)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  if (iconWhiteImg) canvasSafeDrawImage(ctx, iconWhiteImg, hix + 17, tRowY + 17, 48, 48);

  const heroSubLine = synergy ? `${synergy.name} · ${outcome.sub}` : outcome.sub;
  ctx.save();
  ctx.font = '800 44px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(canvasTruncateText(ctx, outcome.title, hiw - 220), hix + 102, tRowY + 42);
  ctx.font = '600 18px "IBM Plex Mono", "Manrope", monospace';
  ctx.fillStyle = 'rgba(226,232,240,0.80)';
  ctx.fillText(canvasTruncateText(ctx, heroSubLine, hiw - 130), hix + 102, tRowY + 72);
  ctx.restore();

  const kpi3Lbl = won ? 'Brotes' : (reason ? 'Crisis' : 'Estado');
  const kpi3Val = won
    ? (outbreaks !== null ? `${outbreaks}/8` : 'OK')
    : (reason ? reason.replace(/^8 Brotes$/i, '8/8').replace(/^Sin cubos$/i, 'Cubos').replace(/^Sin mazo$/i, 'Mazo') : 'Caída');
  const kpi3Sub = won
    ? (outbreaks === null ? 'Sin registro' : (outbreaks === 0 ? 'Cero brotes' : (outbreaks <= 2 ? 'Bajo control' : (outbreaks >= 5 ? 'Al límite' : 'Estable'))))
    : (reason || 'Mundo perdido');

  drawThemedCoopHeroKpis(ctx, hix, heroTop + 196, hiw, [
    {
      lbl: 'Curas',
      val: curesCount !== null ? `${curesCount}/4` : '—',
      sub: eradCount > 0 ? `${eradCount} errad.` : (won ? 'Contenidas' : 'Sin errad.'),
      col: won ? (eradCount >= 4 ? '#FDE68A' : '#6EE7B7') : '#FFFFFF',
    },
    { lbl: 'Epidemias', val: String(diffShortNum), sub: diffTierLbl, col: '#FFFFFF' },
    { lbl: kpi3Lbl, val: kpi3Val, sub: kpi3Sub, col: won ? '#FCD34D' : '#FDA4AF' },
  ]);

  // ===== 2. TARJETA MAPA GLOBAL CDC + 4 CEPAS + ESCALA DE BROTES =====
  drawThemedCoopCardBox(ctx, padX, mainCardTop, cardW, mainCardH, 28, sh);
  const tx = padX + 32;
  let cy = mainCardTop + 36;

  ctx.save();
  ctx.font = '800 15px "IBM Plex Mono", monospace';
  ctx.fillStyle = sh.inkMuted;
  ctx.fillText('MAPA GLOBAL CDC', tx, cy);
  ctx.textAlign = 'right';
  ctx.fillStyle = won ? sh.emText : sh.rsText;
  ctx.fillText(`${curesCount !== null ? `${curesCount}/4` : '—'}${eradCount > 0 ? ` · ${eradCount} ERRAD.` : ''}`, tx + tw, cy);
  ctx.restore();

  cy += 18;
  // Caja oscura del Mapamundi
  ctx.save();
  canvasRoundRect(ctx, tx, cy, mapW, mapBoxH, 20);
  const mBg = ctx.createRadialGradient(tx + mapW / 2, cy + mapImgH / 2, 20, tx + mapW / 2, cy + mapImgH / 2, mapW * 0.65);
  if (outcome.tier === 'omega') { mBg.addColorStop(0, '#09261F'); mBg.addColorStop(1, '#04110E'); }
  else if (!won) { mBg.addColorStop(0, '#240E16'); mBg.addColorStop(1, '#0D0508'); }
  else { mBg.addColorStop(0, '#0D2034'); mBg.addColorStop(1, '#050C16'); }
  ctx.fillStyle = mBg;
  ctx.fill();
  ctx.clip();

  if (assets && assets.worldMapImg) {
    canvasSafeDrawImage(ctx, assets.worldMapImg, tx, cy, mapW, mapImgH);
  }

  if (mapStripH > 0) {
    const syBar = cy + mapImgH;
    ctx.fillStyle = 'rgba(4,10,19,0.88)';
    ctx.fillRect(tx, syBar, mapW, mapStripH);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(tx, syBar, mapW, 1.2);

    const uniqRoleMetas = [];
    const seenM = new Set();
    assignedRoles.forEach((rt) => {
      const rm = typeof getPandemicRoleMeta === 'function' ? getPandemicRoleMeta(rt) : null;
      if (rm && !seenM.has(rm.id)) { seenM.add(rm.id); uniqRoleMetas.push(rm); }
    });
    let lx = tx + 22;
    ctx.save();
    ctx.textBaseline = 'middle';
    uniqRoleMetas.forEach((rm, idx) => {
      if (idx > 0) lx += 22;
      ctx.beginPath();
      ctx.arc(lx + 5, syBar + mapStripH / 2, 5, 0, Math.PI * 2);
      ctx.fillStyle = rm.glow || rm.col;
      ctx.fill();
      ctx.font = '800 14.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#F8FAFC';
      const txt = `${rm.short} · ${rm.layer}`;
      ctx.fillText(txt, lx + 16, syBar + mapStripH / 2 + 0.5);
      lx += 16 + ctx.measureText(txt).width;
    });
    if (synergy) {
      ctx.textAlign = 'right';
      ctx.font = '700 13.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = synergy.col || '#7DD3FC';
      ctx.fillText(synergy.name.toUpperCase(), tx + mapW - 22, syBar + mapStripH / 2 + 0.5);
    }
    ctx.restore();
  }
  ctx.restore();

  canvasRoundRect(ctx, tx, cy, mapW, mapBoxH, 20);
  ctx.strokeStyle = outcome.tier === 'omega' ? 'rgba(52,211,153,0.36)' : (!won ? 'rgba(244,63,94,0.32)' : 'rgba(148,163,184,0.24)');
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // 4 Cápsulas de Cepas (2×2)
  cy += mapBoxH + 20;
  const sGap = 14;
  const sW = (tw - sGap) / 2;
  const sH = 76;
  diseases.forEach((v, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const sx = tx + col * (sW + sGap);
    const sy = cy + row * (sH + sGap);
    const isErad = eradSet.has(v.id);
    const isCured = curesCount !== null && curedSet.has(v.id);

    canvasRoundRect(ctx, sx, sy, sW, sH, 16);
    if (isErad) {
      ctx.fillStyle = sh.isDark ? (v.col + '34') : (v.col + '18');
      ctx.strokeStyle = v.col + (sh.isDark ? '88' : '66');
    } else if (isCured) {
      ctx.fillStyle = sh.isDark ? (v.col + '22') : (v.col + '10');
      ctx.strokeStyle = v.col + (sh.isDark ? '55' : '44');
    } else {
      ctx.fillStyle = sh.isDark ? 'rgba(244,63,94,0.14)' : 'rgba(244,63,94,0.07)';
      ctx.strokeStyle = 'rgba(244,63,94,0.34)';
    }
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Icono cepa
    canvasRoundRect(ctx, sx + 14, sy + 15, 46, 46, 13);
    ctx.save();
    if (!isCured && !isErad) ctx.globalAlpha = 0.55;
    ctx.fillStyle = v.col;
    ctx.fill();
    ctx.restore();
    if (isErad) canvasDrawEradMark(ctx, sx + 37, sy + 38, 22, '#FFFFFF', 2.4);
    else if (isCured) canvasDrawCheckMark(ctx, sx + 37, sy + 38, 20, '#FFFFFF', 2.8);
    else canvasDrawCrossMark(ctx, sx + 37, sy + 38, 18, '#FFFFFF', 2.6);

    ctx.save();
    ctx.font = '800 22px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = sh.inkStrong;
    ctx.fillText(v.label, sx + 74, sy + 36);
    ctx.font = '600 15px "Manrope", sans-serif';
    ctx.fillStyle = sh.inkMuted;
    ctx.fillText(regionSubMap[v.id] || '', sx + 74, sy + 58);

    const stTxt = isErad ? 'ERRAD.' : (isCured ? 'CURADA' : 'ACTIVA');
    ctx.font = '800 13.5px "IBM Plex Mono", monospace';
    const pw = Math.ceil(ctx.measureText(stTxt).width) + 22;
    canvasRoundRect(ctx, sx + sW - 14 - pw, sy + 23, pw, 30, 8);
    ctx.fillStyle = isErad
      ? (sh.isDark ? 'rgba(16,185,129,0.28)' : 'rgba(16,185,129,0.16)')
      : (isCured ? (v.col + (sh.isDark ? '34' : '1E')) : (sh.isDark ? 'rgba(244,63,94,0.26)' : 'rgba(225,29,72,0.14)'));
    ctx.fill();
    ctx.fillStyle = isErad ? sh.emText : (isCured ? (sh.isDark ? '#E2E8F0' : v.col) : sh.rsText);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(stTxt, sx + sW - 14 - pw / 2, sy + 38.5);
    ctx.restore();
  });

  // Escala de Brotes numerada (1..8!)
  if (obH > 0) {
    cy += strainsH + 20;
    ctx.fillStyle = sh.rule;
    ctx.fillRect(tx, cy, tw, 1.2);
    cy += 24;

    if (effectiveOb !== null) {
      ctx.save();
      ctx.font = '800 14.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = sh.inkMuted;
      ctx.fillText(won ? 'ESCALA DE BROTES' : 'ESCALA DE CRISIS', tx, cy);
      ctx.textAlign = 'right';
      ctx.fillStyle = effectiveOb >= 7 ? sh.rsText : (effectiveOb >= 4 ? sh.gdText : sh.emText);
      ctx.fillText(`${effectiveOb} / 8${effectiveOb === 8 ? ' · COLAPSO' : ''}`, tx + tw, cy);
      ctx.restore();

      const pipGap = 10;
      const pipW = (tw - 7 * pipGap) / 8;
      const pipY = cy + 14;
      const pipH = 30;
      for (let step = 1; step <= 8; step++) {
        const px = tx + (step - 1) * (pipW + pipGap);
        const on = step <= effectiveOb;
        canvasRoundRect(ctx, px, pipY, pipW, pipH, 9);
        let bg = sh.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)';
        let st = sh.isDark ? 'rgba(255,255,255,0.09)' : 'rgba(15,23,42,0.08)';
        let tc = sh.inkDim;
        if (on) {
          if (step >= 7) { bg = '#E11D48'; st = '#FB7185'; tc = '#FFFFFF'; }
          else if (step >= 5) { bg = sh.isDark ? 'rgba(249,115,22,0.34)' : 'rgba(249,115,22,0.22)'; st = '#F97316'; tc = sh.isDark ? '#FDBA74' : '#C2410C'; }
          else if (step >= 3) { bg = sh.isDark ? 'rgba(245,158,11,0.30)' : 'rgba(245,158,11,0.20)'; st = '#F59E0B'; tc = sh.isDark ? '#FCD34D' : '#B45309'; }
          else { bg = sh.isDark ? 'rgba(16,185,129,0.28)' : 'rgba(16,185,129,0.18)'; st = '#10B981'; tc = sh.emText; }
        } else if (step === 8) {
          st = 'rgba(225,29,72,0.38)';
          tc = 'rgba(225,29,72,0.65)';
        }
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.strokeStyle = st;
        ctx.lineWidth = 1.3;
        ctx.stroke();

        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '800 14px "IBM Plex Mono", monospace';
        ctx.fillStyle = tc;
        ctx.fillText(step === 8 ? '8!' : String(step), px + pipW / 2, pipY + pipH / 2 + 0.5);
        ctx.restore();
      }
    } else if (reason) {
      ctx.save();
      ctx.font = '700 16px "IBM Plex Mono", monospace';
      ctx.fillStyle = sh.inkMuted;
      ctx.fillText('CAUSA DE COLAPSO', tx, cy + 16);
      ctx.textAlign = 'right';
      ctx.fillStyle = sh.rsText;
      ctx.fillText(reason, tx + tw, cy + 16);
      ctx.restore();
    }
  }

  // ===== 3. TARJETA UNIDAD CDC (ESPECIALISTAS CON RETRATO VECTORIAL) =====
  drawThemedCoopCardBox(ctx, padX, crewTop, cardW, crewH, 26, sh);
  ctx.save();
  ctx.font = '800 15px "IBM Plex Mono", monospace';
  ctx.fillStyle = sh.inkMuted;
  ctx.fillText('UNIDAD CDC DESPLEGADA', tx, crewTop + 36);
  if (synergy) {
    ctx.textAlign = 'right';
    ctx.fillStyle = synergy.col || '#0284C7';
    ctx.fillText(synergy.name.toUpperCase(), tx + tw, crewTop + 36);
  }
  ctx.restore();

  const pCols = players.length === 1 ? 1 : 2;
  const pGap = 14;
  const pW = (tw - (pCols - 1) * pGap) / pCols;
  const pStartY = crewTop + 58;

  players.forEach((p, idx) => {
    const col = idx % pCols;
    const row = Math.floor(idx / pCols);
    const px = tx + col * (pW + pGap);
    const py = pStartY + row * (96 + 14);
    const rMeta = p.tag && typeof getPandemicRoleMeta === 'function' ? getPandemicRoleMeta(p.tag) : null;
    const rCol = rMeta ? rMeta.col : (p.tag && typeof getPlayerTagColor === 'function' ? getPlayerTagColor(p.tag, 'pandemic') : '#0369A1');

    canvasRoundRect(ctx, px, py, pW, 96, 18);
    ctx.fillStyle = sh.isDark ? (rCol + '24') : (rCol + '12');
    ctx.fill();
    ctx.strokeStyle = rCol + (sh.isDark ? '5A' : '44');
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Retrato del personaje
    canvasRoundRect(ctx, px + 14, py + 14, 68, 68, 16);
    const ptG = ctx.createRadialGradient(px + 48, py + 28, 4, px + 48, py + 48, 46);
    ptG.addColorStop(0, rMeta?.glow || rCol);
    ptG.addColorStop(1, rCol);
    ctx.fillStyle = ptG;
    ctx.fill();
    const portImg = p.tag && assets?.rolePortraits?.[p.tag];
    if (portImg) {
      ctx.save();
      canvasRoundRect(ctx, px + 14, py + 14, 68, 68, 16);
      ctx.clip();
      canvasSafeDrawImage(ctx, portImg, px + 16, py + 17, 64, 64);
      ctx.restore();
    } else {
      const prof = getPlayerProfile(p.name);
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = '800 22px "Space Grotesk", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(prof.initials, px + 48, py + 56);
      ctx.restore();
    }

    ctx.save();
    ctx.font = '800 23px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = sh.inkStrong;
    ctx.fillText(canvasTruncateText(ctx, p.name, pW - 108), px + 96, py + 38);
    ctx.font = '800 15px "IBM Plex Mono", monospace';
    ctx.fillStyle = sh.isDark ? (rMeta?.glow || rCol) : rCol;
    ctx.fillText(rMeta ? rMeta.short : (p.tag || 'Especialista'), px + 96, py + 60);
    if (rMeta?.trait) {
      ctx.font = '600 14px "Manrope", sans-serif';
      ctx.fillStyle = sh.inkMuted;
      ctx.fillText(canvasTruncateText(ctx, rMeta.trait, pW - 108), px + 96, py + 81);
    }
    ctx.restore();
  });

  if (hasNote) {
    const ny = pStartY + crewRows * 96 + (crewRows > 1 ? 14 : 0) + 16;
    ctx.fillStyle = sh.rule;
    ctx.fillRect(tx, ny, tw, 1.2);
    ctx.save();
    ctx.font = 'italic 600 17.5px "Manrope", sans-serif';
    ctx.fillStyle = sh.inkBody;
    ctx.fillText(canvasTruncateText(ctx, `“${match.notes.trim()}”`, tw), tx, ny + 32);
    ctx.restore();
  }

  if (sh.isEd) drawEditorialBrandFooter(ctx, W, footerY, `Pandemic CDC · ${dStr}`, sh.isDark, false);
  else drawCenteredBrandFooter(ctx, W, H, getShareThemePalette(theme), contentBottom);
  return canvas;
}

// -------------------------------------------------------------------------
// POSTER 3: SKY TEAM — REGISTRO DE VUELO EFIS / ECAM (2160px)
// -------------------------------------------------------------------------
function buildSkyTeamShareCanvas(match, iconWhiteImg = null, theme = 'dark', style = 'editorial', assets = null) {
  const g = getGameById(match.gameId);
  const sh = getThemedCoopShellColors(theme, style);
  const meta = match.meta || {};
  const players = Array.isArray(match.players) ? match.players : [];
  const won = Boolean(meta.coopWon || players.some((p) => p.winner));
  const perf = computeMatchPerformanceGrades(match);

  const track = meta.playMode || 'Verde';
  const air = String(meta.airport || '').trim();
  const incidents = Array.isArray(meta.incidents) && meta.incidents.length > 0
    ? meta.incidents
    : (meta.lossReason ? String(meta.lossReason).split(',').map((s) => s.trim()).filter(Boolean) : []);
  const incSet = new Set(incidents.map((s) => normName(s)));
  const systems = typeof SKY_TEAM_INCIDENTS !== 'undefined' ? SKY_TEAM_INCIDENTS : ['Inclinación', 'Colisión', 'Tren', 'Flaps', 'Frenos', 'Pista'];
  const tMeta = (typeof SKY_TEAM_TRACK_META !== 'undefined' && SKY_TEAM_TRACK_META[track]) || { id: track, tier: 'Estándar', col: '#16A34A', glow: '#34D399' };
  const apMeta = typeof getSkyTeamAirportMeta === 'function' ? getSkyTeamAirportMeta(air, track) : { iata: '', city: air || `Pista ${track}`, rwy: 'ILS FINAL', isGeneric: !air };
  const outcome = typeof getSkyTeamOutcomeProfile === 'function'
    ? getSkyTeamOutcomeProfile({ won, track, airportMeta: apMeta, incidents })
    : { tier: won ? 'clean' : 'incident', code: won ? 'Aterrizaje' : 'Incidente', title: won ? 'Aterrizaje Seguro' : 'Incidente', sub: apMeta.city };
  const sysMetaMap = typeof SKY_TEAM_SYSTEM_META !== 'undefined' ? SKY_TEAM_SYSTEM_META : {};
  const hasRealIata = Boolean(apMeta && !apMeta.isGeneric && apMeta.iata);

  const W = 1080;
  const padX = sh.isEd ? 56 : 64;
  const cardW = W - padX * 2;
  const tw = cardW - 64;
  const heroTop = sh.isEd ? 0 : 62;
  const heroH = sh.isEd ? 378 : 372;

  const efisTopH = 40;
  const efisImgH = Math.round(tw * (160 / 380)); // ~380px
  const efisFootH = 44;
  const efisBoxH = efisTopH + efisImgH + efisFootH;
  const ecamH = 196;

  const mainCardTop = heroTop + heroH + 24;
  const mainCardH = 56 + efisBoxH + 20 + ecamH + 26;

  const crewTop = mainCardTop + mainCardH + 22;
  const hasNote = Boolean((match.notes || '').trim());
  const crewH = 62 + 96 + (hasNote ? 58 : 0) + 24;

  const contentBottom = crewTop + crewH;
  const footerY = contentBottom + 54;
  const H = footerY + 46;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  ctx.fillStyle = sh.pageBg;
  ctx.fillRect(0, 0, W, H);
  if (sh.isEd) drawEditorialPaperGrain(ctx, 0, 0, W, H, sh.isDark);
  else drawCanvasBackground(ctx, W, H, getShareThemePalette(theme), won ? '#0284C7' : '#DC2626', '#F59E0B');

  // ===== 1. CABECERA DE CABINA AERONÁUTICA =====
  const hx = sh.isEd ? 0 : padX;
  const hw = sh.isEd ? W : cardW;
  const hr = sh.isEd ? 0 : 32;

  ctx.save();
  if (!sh.isEd) { ctx.shadowColor = sh.shadow; ctx.shadowBlur = 32; ctx.shadowOffsetY = 12; }
  canvasRoundRect(ctx, hx, heroTop, hw, heroH, hr);
  const hBg = ctx.createLinearGradient(hx, heroTop, hx + hw, heroTop + heroH);
  if (outcome.tier === 'incident') {
    hBg.addColorStop(0, '#190910'); hBg.addColorStop(0.55, '#2B1019'); hBg.addColorStop(1, '#35141D');
  } else if (outcome.tier === 'ace') {
    hBg.addColorStop(0, '#070E1A'); hBg.addColorStop(0.55, '#101E34'); hBg.addColorStop(1, '#17263A');
  } else {
    hBg.addColorStop(0, '#060F1E'); hBg.addColorStop(0.55, '#0B1D36'); hBg.addColorStop(1, '#102542');
  }
  ctx.fillStyle = hBg;
  ctx.fill();
  ctx.restore();

  ctx.save();
  canvasRoundRect(ctx, hx, heroTop, hw, heroH, hr);
  ctx.clip();

  const gl1 = ctx.createRadialGradient(hx + hw * 0.85, heroTop + 66, 10, hx + hw * 0.85, heroTop + 66, 420);
  gl1.addColorStop(0, outcome.tier === 'incident' ? 'rgba(244,63,94,0.28)' : (outcome.tier === 'ace' ? 'rgba(251,191,36,0.24)' : 'rgba(14,165,233,0.26)'));
  gl1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gl1;
  ctx.fillRect(hx, heroTop, hw, heroH);

  // Radar de torre + siluetas Piloto y Copiloto
  const rcx = hx + hw - 146;
  const rcy = heroTop + 124;
  ctx.strokeStyle = won ? 'rgba(56,189,248,0.16)' : 'rgba(251,113,133,0.18)';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(rcx, rcy, 114, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(rcx, rcy, 70, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(rcx - 126, rcy); ctx.lineTo(rcx + 126, rcy);
  ctx.moveTo(rcx, rcy - 126); ctx.lineTo(rcx, rcy + 126);
  ctx.stroke();

  if (assets) {
    ctx.save();
    ctx.globalAlpha = 0.28;
    if (assets.pilotSil) canvasSafeDrawImage(ctx, assets.pilotSil, hx + hw - 266, heroTop + 72, 126, 126);
    if (assets.copilotSil) canvasSafeDrawImage(ctx, assets.copilotSil, hx + hw - 170, heroTop + 72, 126, 126);
    ctx.restore();
  }

  const rail = ctx.createLinearGradient(hx, heroTop, hx + hw, heroTop);
  if (won) {
    rail.addColorStop(0, '#38BDF8');
    rail.addColorStop(0.6, '#10B981');
    rail.addColorStop(1, outcome.tier === 'ace' ? '#FBBF24' : '#34D399');
  } else {
    rail.addColorStop(0, '#F59E0B');
    rail.addColorStop(1, '#E11D48');
  }
  ctx.fillStyle = rail;
  ctx.fillRect(hx, heroTop, hw, 8);
  if (sh.isEd) ctx.fillRect(hx, heroTop + heroH - 4, hw, 4);
  ctx.restore();

  if (!sh.isEd) {
    canvasRoundRect(ctx, hx, heroTop, hw, heroH, hr);
    ctx.strokeStyle = won ? 'rgba(125,211,252,0.26)' : 'rgba(251,113,133,0.32)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  const hix = sh.isEd ? padX : (padX + 34);
  const hiw = sh.isEd ? cardW : (cardW - 68);
  const hTopBarY = heroTop + 44;
  const dStr = formatDisplayDate(match.date, match.createdAtMs);

  ctx.save();
  ctx.font = '700 16px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(226,232,240,0.74)';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${dStr}${match.duration ? ` · ${match.duration}m` : ''} · SKY TEAM`.toUpperCase(), hix, hTopBarY);
  ctx.restore();

  canvasDrawInkGradeStamp(ctx, hix + hiw - 24, hTopBarY + 2, perf.teamGrade, { radius: 22, isLight: false, seedKey: 'sky_ed' });
  drawThemedStatusPill(ctx, hix + hiw - 64, hTopBarY, String(outcome.code || (won ? 'ATERRIZAJE' : 'INCIDENTE')).toUpperCase(), {
    bg: outcome.tier === 'ace' ? 'rgba(251,191,36,0.24)' : (won ? 'rgba(16,185,129,0.24)' : 'rgba(244,63,94,0.24)'),
    stroke: outcome.tier === 'ace' ? 'rgba(253,224,71,0.52)' : (won ? 'rgba(52,211,153,0.50)' : 'rgba(251,113,133,0.50)'),
    textCol: outcome.tier === 'ace' ? '#FEF08A' : (won ? '#6EE7B7' : '#FDA4AF'),
    isWin: won,
  });

  // Placa IATA + Título
  const tRowY = heroTop + 86;
  canvasRoundRect(ctx, hix, tRowY, 82, 82, 22);
  ctx.fillStyle = won ? 'rgba(14,165,233,0.18)' : 'rgba(244,63,94,0.20)';
  ctx.fill();
  ctx.strokeStyle = won ? 'rgba(125,211,252,0.40)' : 'rgba(251,113,133,0.42)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  if (hasRealIata) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '800 24px "Space Grotesk", "IBM Plex Mono", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(apMeta.iata, hix + 41, tRowY + 46);
    ctx.restore();
    canvasRoundRect(ctx, hix + 21, tRowY + 58, 40, 6, 3);
    ctx.fillStyle = tMeta.glow || tMeta.col;
    ctx.fill();
  } else if (iconWhiteImg) {
    canvasSafeDrawImage(ctx, iconWhiteImg, hix + 19, tRowY + 13, 44, 44);
    canvasRoundRect(ctx, hix + 21, tRowY + 64, 40, 5, 2.5);
    ctx.fillStyle = tMeta.glow || tMeta.col;
    ctx.fill();
  }

  ctx.save();
  ctx.font = '800 44px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(canvasTruncateText(ctx, outcome.title, hiw - 220), hix + 102, tRowY + 42);
  ctx.font = '600 18px "IBM Plex Mono", "Manrope", monospace';
  ctx.fillStyle = 'rgba(226,232,240,0.80)';
  ctx.fillText(canvasTruncateText(ctx, outcome.sub, hiw - 130), hix + 102, tRowY + 72);
  ctx.restore();

  const okSystemsCnt = won ? systems.length : Math.max(0, systems.length - incidents.length);
  const firstIncMeta = incidents.length === 1 ? sysMetaMap[incidents[0]] : null;
  const kpi3Val = won ? 'R7' : (incidents.length === 1 ? incidents[0] : (incidents.length > 1 ? `${incidents.length} fallos` : 'Abort'));
  const kpi3Sub = won ? 'Toma final' : (firstIncMeta ? firstIncMeta.ownerLbl : (incidents.length > 1 ? 'Múltiple' : 'Incidente'));

  drawThemedCoopHeroKpis(ctx, hix, heroTop + 196, hiw, [
    { lbl: 'Pista', val: track, sub: tMeta.tier, col: tMeta.glow || '#FFFFFF' },
    { lbl: 'Sistemas', val: `${okSystemsCnt}/${systems.length}`, sub: won ? 'Todos OK' : `${incidents.length} ${incidents.length === 1 ? 'fallo' : 'fallos'}`, col: won ? '#6EE7B7' : '#FFFFFF' },
    { lbl: won ? 'Toma' : 'Fallo', val: kpi3Val, sub: kpi3Sub, col: won ? '#FCD34D' : '#FDA4AF' },
  ]);

  // ===== 2. TARJETA CABINA EFIS + PANEL ECAM 3×2 =====
  drawThemedCoopCardBox(ctx, padX, mainCardTop, cardW, mainCardH, 28, sh);
  const tx = padX + 32;
  let cy = mainCardTop + 36;

  ctx.save();
  ctx.font = '800 15px "IBM Plex Mono", monospace';
  ctx.fillStyle = sh.inkMuted;
  ctx.fillText(`CABINA EFIS · ${hasRealIata ? apMeta.rwy : 'APROXIMACIÓN'}`, tx, cy);
  const trkLbl = track.toUpperCase();
  const trkW = Math.ceil(ctx.measureText(trkLbl).width) + 24;
  canvasRoundRect(ctx, tx + tw - trkW, cy - 18, trkW, 26, 7);
  ctx.fillStyle = tMeta.col;
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(trkLbl, tx + tw - trkW / 2, cy - 4.5);
  ctx.restore();

  cy += 18;
  // Bezel oscuro EFIS con barra superior + SVG Glass Cockpit + barra de telemetría inferior
  ctx.save();
  canvasRoundRect(ctx, tx, cy, tw, efisBoxH, 20);
  const efBg = ctx.createLinearGradient(tx, cy, tx, cy + efisBoxH);
  efBg.addColorStop(0, '#050C18');
  efBg.addColorStop(1, '#091628');
  ctx.fillStyle = efBg;
  ctx.fill();
  ctx.clip();

  // Barra superior EFIS
  ctx.fillStyle = 'rgba(4,10,20,0.92)';
  ctx.fillRect(tx, cy, tw, efisTopH);
  ctx.fillStyle = 'rgba(148,163,184,0.18)';
  ctx.fillRect(tx, cy + efisTopH - 1, tw, 1);

  ctx.beginPath();
  ctx.arc(tx + 22, cy + efisTopH / 2, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = tMeta.glow || tMeta.col;
  ctx.fill();

  const efisLeftTxt = hasRealIata ? `ILS · ${apMeta.iata} · ${apMeta.rwy}` : `ILS · PISTA ${track.toUpperCase()}`;
  const efisRightTxt = won
    ? 'GS 134 KT · ALT 0 FT'
    : (incidents.length >= 2 ? `${incidents.length} ALERTAS ECAM` : (incidents[0] ? `ALERTA · ${incidents[0].toUpperCase()}` : 'MASTER CAUTION'));
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.font = '800 14.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#E2E8F0';
  ctx.fillText(efisLeftTxt, tx + 36, cy + efisTopH / 2 + 0.5);
  ctx.textAlign = 'right';
  ctx.fillStyle = won ? '#6EE7B7' : '#FDA4AF';
  ctx.fillText(efisRightTxt, tx + tw - 20, cy + efisTopH / 2 + 0.5);
  ctx.restore();

  // Dibujo del SVG Glass-Cockpit EFIS a 2× Retina
  if (assets && assets.cockpitImg) {
    canvasSafeDrawImage(ctx, assets.cockpitImg, tx, cy + efisTopH, tw, efisImgH);
  }

  // Barra inferior de lectura EFIS
  const rdY = cy + efisTopH + efisImgH;
  ctx.fillStyle = 'rgba(4,10,20,0.92)';
  ctx.fillRect(tx, rdY, tw, efisFootH);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(tx, rdY, tw, 1);
  const rdTxt = won
    ? `${hasRealIata ? `${apMeta.city} (${apMeta.iata}) · ` : ''}Aproximación estabilizada · 6/6 sistemas OK`
    : `${hasRealIata ? `${apMeta.city} (${apMeta.iata}) · ` : ''}${incidents.length > 0 ? `Fallo en ${incidents.join(' + ')} · Resto de sistemas sin incidencia` : 'Incidente en aproximación'}`;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 14.5px "IBM Plex Mono", "Manrope", monospace';
  ctx.fillStyle = 'rgba(226,232,240,0.88)';
  ctx.fillText(canvasTruncateText(ctx, rdTxt, tw - 36), tx + tw / 2, rdY + efisFootH / 2 + 0.5);
  ctx.restore();
  ctx.restore();

  canvasRoundRect(ctx, tx, cy, tw, efisBoxH, 20);
  ctx.strokeStyle = won ? 'rgba(148,163,184,0.26)' : 'rgba(251,113,133,0.38)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Panel ECAM 3×2
  cy += efisBoxH + 20;
  const eGap = 12;
  const eW = (tw - 2 * eGap) / 3;
  const eH = 92;
  systems.forEach((sys, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const ex = tx + col * (eW + eGap);
    const ey = cy + row * (eH + eGap);
    const failed = !won && incSet.has(normName(sys));
    const sMeta = sysMetaMap[sys] || { ownerLbl: 'Ambos' };

    canvasRoundRect(ctx, ex, ey, eW, eH, 16);
    if (failed) {
      ctx.fillStyle = sh.isDark ? 'rgba(244,63,94,0.22)' : 'rgba(244,63,94,0.12)';
      ctx.strokeStyle = sh.isDark ? 'rgba(251,113,133,0.52)' : 'rgba(244,63,94,0.44)';
    } else if (won) {
      ctx.fillStyle = sh.isDark ? 'rgba(16,185,129,0.16)' : 'rgba(16,185,129,0.10)';
      ctx.strokeStyle = sh.isDark ? 'rgba(52,211,153,0.36)' : 'rgba(16,185,129,0.30)';
    } else {
      ctx.fillStyle = sh.cardBgSoft;
      ctx.strokeStyle = sh.cardStroke;
    }
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // LED de estado arriba a la derecha
    ctx.beginPath();
    ctx.arc(ex + eW - 15, ey + 15, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = failed ? '#F43F5E' : '#10B981';
    ctx.fill();

    // Icono vectorial del sistema
    const sImg = failed ? assets?.sysIconsFail?.[sys] : (won ? assets?.sysIconsOk?.[sys] : assets?.sysIconsNom?.[sys]);
    if (sImg) canvasSafeDrawImage(ctx, sImg, ex + eW / 2 - 12, ey + 13, 24, 24);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '800 17.5px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = failed ? sh.rsText : (won ? sh.emText : sh.inkStrong);
    ctx.fillText(sys, ex + eW / 2, ey + 58);

    ctx.font = '800 12.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = failed ? sh.rsText : sh.inkMuted;
    const subLbl = failed ? 'FALLO' : (won ? 'OK' : `OK · ${sMeta.ownerLbl.slice(0, 3).toUpperCase()}`);
    ctx.fillText(subLbl, ex + eW / 2, ey + 78);
    ctx.restore();
  });

  // ===== 3. TARJETA TRIPULACIÓN EN CABINA (PILOTO & COPILOTO) =====
  drawThemedCoopCardBox(ctx, padX, crewTop, cardW, crewH, 26, sh);
  ctx.save();
  ctx.font = '800 15px "IBM Plex Mono", monospace';
  ctx.fillStyle = sh.inkMuted;
  ctx.fillText('TRIPULACIÓN EN CABINA', tx, crewTop + 36);
  ctx.textAlign = 'right';
  ctx.fillText(`${players.length} ${players.length === 1 ? 'AVIADOR' : 'AVIADORES'}`, tx + tw, crewTop + 36);
  ctx.restore();

  const pCols = players.length === 1 ? 1 : 2;
  const pGap = 14;
  const pW = (tw - (pCols - 1) * pGap) / pCols;
  const pStartY = crewTop + 58;

  players.slice(0, 2).forEach((p, idx) => {
    const isCop = normName(p.tag) === 'copiloto' || (!p.tag && idx === 1);
    const seatLbl = isCop ? 'Copiloto' : 'Piloto';
    const seatCol = isCop ? '#D97706' : '#0284C7';
    const seatGlow = isCop ? '#FBBF24' : '#38BDF8';
    const seatDuty = isCop ? 'Eje · Flaps · Radio' : 'Eje · Tren · Frenos';
    const px = tx + idx * (pW + pGap);
    const py = pStartY;

    canvasRoundRect(ctx, px, py, pW, 96, 18);
    ctx.fillStyle = sh.isDark ? (seatCol + '26') : (seatCol + '12');
    ctx.fill();
    ctx.strokeStyle = seatCol + (sh.isDark ? '60' : '44');
    ctx.lineWidth = 1.5;
    ctx.stroke();

    canvasRoundRect(ctx, px + 14, py + 14, 68, 68, 16);
    const ptG = ctx.createRadialGradient(px + 48, py + 28, 4, px + 48, py + 48, 46);
    ptG.addColorStop(0, seatGlow);
    ptG.addColorStop(1, seatCol);
    ctx.fillStyle = ptG;
    ctx.fill();

    const pImg = isCop ? assets?.copilotPortrait : assets?.pilotPortrait;
    if (pImg) {
      ctx.save();
      canvasRoundRect(ctx, px + 14, py + 14, 68, 68, 16);
      ctx.clip();
      canvasSafeDrawImage(ctx, pImg, px + 16, py + 17, 64, 64);
      ctx.restore();
    }

    ctx.save();
    ctx.font = '800 23px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = sh.inkStrong;
    ctx.fillText(canvasTruncateText(ctx, p.name, pW - 108), px + 96, py + 38);
    ctx.font = '800 15px "IBM Plex Mono", monospace';
    ctx.fillStyle = sh.isDark ? seatGlow : seatCol;
    ctx.fillText(seatLbl, px + 96, py + 60);
    ctx.font = '600 14px "Manrope", sans-serif';
    ctx.fillStyle = sh.inkMuted;
    ctx.fillText(seatDuty, px + 96, py + 81);
    ctx.restore();
  });

  if (hasNote) {
    const ny = pStartY + 96 + 16;
    ctx.fillStyle = sh.rule;
    ctx.fillRect(tx, ny, tw, 1.2);
    ctx.save();
    ctx.font = 'italic 600 17.5px "Manrope", sans-serif';
    ctx.fillStyle = sh.inkBody;
    ctx.fillText(canvasTruncateText(ctx, `“${match.notes.trim()}”`, tw), tx, ny + 32);
    ctx.restore();
  }

  if (sh.isEd) drawEditorialBrandFooter(ctx, W, footerY, `Sky Team · ${dStr}`, sh.isDark, false);
  else drawCenteredBrandFooter(ctx, W, H, getShareThemePalette(theme), contentBottom);
  return canvas;
}

// =========================================================================
// 1D. MODOS DE COLECCIONISTA TEMATIZADOS v2 (REEMPLAZAN «CLÁSICO» EN LOS 3 COOP)
//     · PANDEMIC  -> PERIÓDICO  ("La Crónica Global" · Capitular + Parte Oficial)
//     · SKY TEAM  -> EMBARQUE   ("Sky Team Airlines · Boarding Pass")
//     · THE CREW  -> ARCHIVO    ("Dossier NASA · Parche + Carta Estelar")
// =========================================================================
function canvasWrapParagraph(ctx, text, maxW, maxLines = 12, firstLineIndent = 0) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines = [];
  let idx = 0;
  while (idx < words.length && lines.length < maxLines) {
    const lineLimitW = lines.length < 2 ? Math.max(80, maxW - firstLineIndent) : maxW;
    const isLastAllowed = lines.length === maxLines - 1;
    if (isLastAllowed) {
      const rem = words.slice(idx).join(' ');
      lines.push(canvasTruncateText(ctx, rem, lineLimitW));
      break;
    }
    let cur = words[idx++];
    while (idx < words.length) {
      const test = cur + ' ' + words[idx];
      if (ctx.measureText(test).width <= lineLimitW) {
        cur = test;
        idx++;
      } else {
        break;
      }
    }
    lines.push(cur);
  }
  return lines;
}

// Equilibra líneas centradas para evitar palabras huérfanas al final de un titular o subtítulo
function canvasBalanceLines(ctx, text, maxW, maxLines = 3) {
  const raw = canvasWrapParagraph(ctx, text, maxW, maxLines, 0);
  if (raw.length === 2) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    let bestSplit = -1;
    let bestDiff = Infinity;
    for (let k = 1; k < words.length; k++) {
      const a = words.slice(0, k).join(' ');
      const b = words.slice(k).join(' ');
      const wa = ctx.measureText(a).width;
      const wb = ctx.measureText(b).width;
      if (wa <= maxW && wb <= maxW) {
        const diff = Math.abs(wa - wb);
        if (diff < bestDiff) { bestDiff = diff; bestSplit = k; }
      }
    }
    if (bestSplit > 0) {
      return [words.slice(0, bestSplit).join(' '), words.slice(bestSplit).join(' ')];
    }
  }
  return raw;
}

function formatSpanishList(items = []) {
  const arr = (Array.isArray(items) ? items : []).filter(Boolean);
  if (arr.length === 0) return '';
  if (arr.length === 1) return arr[0];
  if (arr.length === 2) return `${arr[0]} y ${arr[1]}`;
  return `${arr.slice(0, -1).join(', ')} y ${arr[arr.length - 1]}`;
}

const INK_GRADE_STAMP_PALETTE = {
  'S+': { light: '#6D28D9', dark: '#C084FC', angle: -9 },
  'S':  { light: '#B45309', dark: '#FBBF24', angle: -8 },
  'A':  { light: '#047857', dark: '#34D399', angle: -8 },
  'B':  { light: '#1D4ED8', dark: '#60A5FA', angle: -7 },
  'C':  { light: '#475569', dark: '#CBD5E1', angle: -6 },
  'D':  { light: '#C2410C', dark: '#FB923C', angle: -9 },
  'F':  { light: '#B91C1C', dark: '#FB7185', angle: -10 },
};

function applyInkStampDistress(sctx, w, h, seedInit = 1337, { intensity = 1 } = {}) {
  let seed = (seedInit >>> 0) || 1337;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed >>> 8) / 16777216;
  };

  sctx.save();
  sctx.globalCompositeOperation = 'destination-out';

  // 1) Presión irregular del tampón de madera (1–2 zonas ligeramente más secas en el borde)
  for (let p = 0; p < 2; p++) {
    const px = w * (0.12 + rand() * 0.76);
    const py = h * (0.12 + rand() * 0.76);
    const pr = Math.max(w, h) * (0.24 + rand() * 0.22);
    const pg = sctx.createRadialGradient(px, py, pr * 0.1, px, py, pr);
    pg.addColorStop(0, `rgba(0,0,0,${(0.24 * intensity).toFixed(2)})`);
    pg.addColorStop(1, 'rgba(0,0,0,0)');
    sctx.fillStyle = pg;
    sctx.fillRect(0, 0, w, h);
  }

  // 2) Micro-poros y grano de tinta seca sobre papel (imperfecciones orgánicas reales)
  const area = w * h;
  const speckCount = Math.min(540, Math.max(150, Math.round((area / 28) * intensity)));
  for (let i = 0; i < speckCount; i++) {
    const sx = rand() * w;
    const sy = rand() * h;
    const rx = 0.45 + rand() * 1.55;
    const ry = 0.35 + rand() * 1.05;
    const rot = rand() * Math.PI;
    const al = (0.34 + rand() * 0.56) * Math.min(1.15, intensity);
    sctx.fillStyle = `rgba(0,0,0,${Math.min(0.92, al).toFixed(2)})`;
    sctx.beginPath();
    sctx.ellipse(sx, sy, rx, ry, rot, 0, Math.PI * 2);
    sctx.fill();
  }

  // 3) Micro-vetas finas de goma seca cruzando el trazo
  const scratchCount = Math.max(10, Math.round(16 * intensity));
  sctx.lineCap = 'round';
  for (let k = 0; k < scratchCount; k++) {
    const x1 = rand() * w;
    const y1 = rand() * h;
    const len = 3 + rand() * 9;
    const ang = rand() * Math.PI * 2;
    sctx.strokeStyle = `rgba(0,0,0,${(0.32 + rand() * 0.42).toFixed(2)})`;
    sctx.lineWidth = 0.45 + rand() * 0.65;
    sctx.beginPath();
    sctx.moveTo(x1, y1);
    sctx.lineTo(x1 + Math.cos(ang) * len, y1 + Math.sin(ang) * len);
    sctx.stroke();
  }

  sctx.restore();
}

// Sello circular de tinta real con doble aro orgánico e imperfecciones de tampón (S+ · S · A · B · C · D · F)
function canvasDrawInkGradeStamp(ctx, cx, cy, gradeId, { radius = 25, angleDeg = null, isLight = true, seedKey = '', distressIntensity = 1.05 } = {}) {
  const rawId = String(gradeId || 'A').trim();
  const hasPlus = rawId.endsWith('+');
  const baseChar = hasPlus ? rawId.slice(0, -1) : rawId;
  const spec = INK_GRADE_STAMP_PALETTE[rawId] || INK_GRADE_STAMP_PALETTE.A;
  const inkCol = isLight ? spec.light : spec.dark;
  const tilt = angleDeg !== null ? angleDeg : spec.angle;

  const pad = 10;
  const logicalSz = Math.ceil((radius + pad) * 2);
  const half = logicalSz / 2;
  const dpr = 2;

  const off = document.createElement('canvas');
  off.width = Math.round(logicalSz * dpr);
  off.height = Math.round(logicalSz * dpr);
  const sctx = off.getContext('2d');
  sctx.scale(dpr, dpr);

  // Semilla determinista por nota + clave
  let hSeed = 2166136261;
  const seedTxt = `${rawId}:${seedKey || 'std'}`;
  for (let i = 0; i < seedTxt.length; i++) {
    hSeed ^= seedTxt.charCodeAt(i);
    hSeed = Math.imul(hSeed, 16777619) >>> 0;
  }

  sctx.save();
  sctx.translate(half, half);
  sctx.rotate((tilt * Math.PI) / 180);

  // Traza un aro circular con ligera irregularidad orgánica de sello de goma presionado a mano
  const traceOrganicRing = (rBase, startAng = -0.32, endAng = Math.PI * 2 - 0.14, wobble = 0.55) => {
    const steps = 64;
    sctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = startAng + t * (endAng - startAng);
      const dw = (Math.sin(a * 3 + 0.6) * 0.52 + Math.cos(a * 5 + 1.9) * 0.34 + Math.sin(a * 7 + 0.2) * 0.18) * wobble;
      const rr = rBase + dw;
      const px = Math.cos(a) * rr;
      const py = Math.sin(a) * rr;
      if (i === 0) sctx.moveTo(px, py);
      else sctx.lineTo(px, py);
    }
  };

  // Fondo tintado muy suave de absorción de tinta
  sctx.save();
  sctx.beginPath();
  sctx.arc(0, 0, radius - 1.5, 0, Math.PI * 2);
  sctx.fillStyle = inkCol;
  sctx.globalAlpha = isLight ? 0.065 : 0.10;
  sctx.fill();
  sctx.restore();

  // 1) Aro exterior principal grueso (con pequeño solape/apertura manual al estilo tampón real)
  const outerW = Math.max(2.6, radius * 0.135);
  sctx.strokeStyle = inkCol;
  sctx.lineCap = 'round';
  sctx.lineJoin = 'round';
  sctx.lineWidth = outerW;
  traceOrganicRing(radius - outerW * 0.45, -0.45, Math.PI * 2 - 0.10, 0.58);
  sctx.stroke();

  // Segunda pasada fina desplazada para simular borde irregular de goma entintada
  sctx.save();
  sctx.globalAlpha = 0.58;
  sctx.lineWidth = Math.max(1.2, outerW * 0.46);
  traceOrganicRing(radius - outerW * 0.45 + 0.45, -0.18, Math.PI * 2 + 0.14, 0.72);
  sctx.stroke();
  sctx.restore();

  // 2) Aro concéntrico fino interior (como los sellos redondos de laboratorio/oficina)
  sctx.save();
  sctx.globalAlpha = 0.76;
  sctx.lineWidth = Math.max(1.0, radius * 0.044);
  traceOrganicRing(radius * 0.78, 0.12, Math.PI * 2 + 0.02, 0.32);
  sctx.stroke();
  sctx.restore();

  // 3) Letra de calificación con grosor de imprenta/sello centrada dentro del círculo
  sctx.fillStyle = inkCol;
  sctx.textBaseline = 'middle';
  const mainFontPx = Math.round(radius * (hasPlus ? 0.98 : 1.12));
  const letterX = hasPlus ? -radius * 0.16 : 0;

  // Ligero "bleed" de tinta en papel
  sctx.save();
  sctx.globalAlpha = 0.24;
  sctx.font = `900 ${mainFontPx}px "Space Grotesk", "Manrope", sans-serif`;
  sctx.textAlign = 'center';
  sctx.fillText(baseChar, letterX + 0.5, 1.4);
  sctx.restore();

  sctx.font = `900 ${mainFontPx}px "Space Grotesk", "Manrope", sans-serif`;
  sctx.textAlign = 'center';
  sctx.fillText(baseChar, letterX, 1.0);

  if (hasPlus) {
    const plusPx = Math.round(radius * 0.66);
    sctx.font = `900 ${plusPx}px "Space Grotesk", "Manrope", sans-serif`;
    sctx.textAlign = 'center';
    sctx.fillText('+', radius * 0.36, -radius * 0.10);
  }
  sctx.restore();

  // 4) Erosión real de tinta con `destination-out` (imperfecciones de tampón auténticas!)
  applyInkStampDistress(sctx, logicalSz, logicalSz, hSeed, { intensity: distressIntensity });

  // Estampado final sobre el lienzo principal
  ctx.save();
  ctx.globalAlpha = isLight ? 0.92 : 0.95;
  ctx.drawImage(off, cx - half, cy - half, logicalSz, logicalSz);
  ctx.restore();
}

function canvasDrawRubberStamp(ctx, cx, cy, topLine, botLine = '', { angleDeg = -7, color = '#B91C1C', bgAlpha = 0.12, width = 224 } = {}) {
  const h = botLine ? 64 : 42;
  const w = width;
  const pad = 12;
  const offW = Math.ceil(w + pad * 2);
  const offH = Math.ceil(h + pad * 2);
  const dpr = 2;

  const off = document.createElement('canvas');
  off.width = Math.round(offW * dpr);
  off.height = Math.round(offH * dpr);
  const sctx = off.getContext('2d');
  sctx.scale(dpr, dpr);

  sctx.save();
  sctx.translate(offW / 2, offH / 2);

  canvasRoundRect(sctx, -w / 2, -h / 2, w, h, 8);
  sctx.fillStyle = color;
  sctx.globalAlpha = bgAlpha;
  sctx.fill();
  sctx.globalAlpha = 0.95;
  sctx.strokeStyle = color;
  sctx.lineWidth = 3;
  sctx.stroke();

  canvasRoundRect(sctx, -w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 4);
  sctx.lineWidth = 1.2;
  sctx.stroke();

  sctx.textAlign = 'center';
  sctx.textBaseline = 'middle';
  sctx.fillStyle = color;
  const fitStampFont = (txt, weight, maxSz, minSz, maxW) => {
    let sz = maxSz;
    while (sz > minSz) {
      sctx.font = `${weight} ${sz.toFixed(1)}px "IBM Plex Mono", monospace`;
      if (sctx.measureText(txt).width <= maxW) break;
      sz -= 0.7;
    }
    sctx.font = `${weight} ${sz.toFixed(1)}px "IBM Plex Mono", monospace`;
  };
  if (botLine) {
    fitStampFont(topLine, 800, 16.5, 10.5, w - 24);
    sctx.fillText(canvasTruncateText(sctx, topLine, w - 20), 0, -9.5);
    fitStampFont(botLine, 700, 11.5, 8.8, w - 24);
    sctx.fillText(canvasTruncateText(sctx, botLine, w - 20), 0, 11.5);
  } else {
    fitStampFont(topLine, 800, 17.5, 11, w - 24);
    sctx.fillText(canvasTruncateText(sctx, topLine, w - 20), 0, 1);
  }
  sctx.restore();

  let hSeed = 98765;
  const seedStr = `${topLine}:${botLine}`;
  for (let i = 0; i < seedStr.length; i++) {
    hSeed = (Math.imul(hSeed ^ seedStr.charCodeAt(i), 16777619)) >>> 0;
  }
  applyInkStampDistress(sctx, offW, offH, hSeed, { intensity: 0.92 });

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((angleDeg * Math.PI) / 180);
  ctx.globalAlpha = 0.94;
  ctx.drawImage(off, -offW / 2, -offH / 2, offW, offH);
  ctx.restore();
}

function canvasDrawBarcode(ctx, x, y, w, h, seedStr = 'ST2026', color = '#0F172A') {
  ctx.save();
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  ctx.fillStyle = color;
  let cx = x;
  const endX = x + w;
  let idx = 0;
  while (cx < endX - 3) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const isGuard = (cx - x) < 10 || (endX - cx) < 12;
    const barW = isGuard ? 2.5 : (((hash >>> 28) % 3) + 1.3);
    const gapW = isGuard ? 2.2 : (((hash >>> 24) % 3) + 1.7);
    if (cx + barW <= endX) {
      ctx.fillRect(cx, y, barW, h);
    }
    cx += barW + gapW;
    idx++;
    if (idx > 150) break;
  }
  ctx.restore();
}

// -------------------------------------------------------------------------
// MODO PERIÓDICO v2 — PANDEMIC ("LA CRÓNICA GLOBAL")
// -------------------------------------------------------------------------
function buildPandemicNewspaperCanvas(match, iconWhiteImg = null, theme = 'dark', assets = null) {
  const isDark = theme !== 'light';
  const meta = match.meta || {};
  const players = Array.isArray(match.players) ? match.players : [];
  const won = Boolean(meta.coopWon || players.some((p) => p.winner));
  const perf = computeMatchPerformanceGrades(match);

  const diff = meta.playMode || 'Estándar';
  const diffNum = diff.match(/\d+/) ? diff.match(/\d+/)[0] : '5';
  const diffTier = /4/.test(diff) ? 'Iniciación' : (/5/.test(diff) ? 'Estándar' : (/6/.test(diff) ? 'Heroico' : diff));
  const diseases = typeof PANDEMIC_DISEASES !== 'undefined' ? PANDEMIC_DISEASES : [
    { id: 'blue', label: 'Azul', col: '#2563EB' },
    { id: 'yellow', label: 'Amarilla', col: '#D97706' },
    { id: 'black', label: 'Negra', col: '#334155' },
    { id: 'red', label: 'Roja', col: '#DC2626' },
  ];
  const hasExactColors = Array.isArray(meta.curedColors) && meta.curedColors.length > 0;
  const curedSet = won
    ? new Set(['blue', 'yellow', 'black', 'red'])
    : (hasExactColors
        ? new Set(meta.curedColors)
        : new Set(diseases.slice(0, Math.max(0, Number(meta.cures) || 0)).map((d) => d.id)));
  const eradSet = new Set(
    (Array.isArray(meta.eradicatedColors) ? meta.eradicatedColors : []).filter((c) => curedSet.has(c))
  );
  const curesCount = won ? 4 : (hasExactColors ? curedSet.size : (meta.cures !== undefined && meta.cures !== null ? Number(meta.cures) : 0));
  const eradCount = eradSet.size;
  const outbreaks = meta.outbreaks !== undefined && meta.outbreaks !== null ? Number(meta.outbreaks) : null;
  const reason = String(meta.lossReason || '').trim();
  const effectiveOb = !won && /8\s*brote/i.test(reason) ? 8 : outbreaks;
  const assignedRoles = players.map((p) => String(p.tag || '').trim()).filter(Boolean);
  const outcome = typeof getPandemicOutcomeProfile === 'function'
    ? getPandemicOutcomeProfile({ won, curesCount, eradCount, outbreaks, lossReason: reason })
    : { tier: won ? 'win' : 'collapse', code: won ? 'Cura Global' : 'Código Rojo', title: won ? 'Pandemia Contenida' : 'Colapso Global', sub: diff };
  const synergy = typeof getPandemicUnitSynergy === 'function' ? getPandemicUnitSynergy(assignedRoles) : null;

  const paperBg = isDark ? '#121110' : '#F3EDE0';
  const cardTint = isDark ? '#1A1816' : '#E9E1CF';
  const ink = isDark ? '#F3ECE0' : '#161412';
  const inkBody = isDark ? '#D5CEC0' : '#2A2723';
  const inkMuted = isDark ? '#9E9587' : '#5E574D';
  const ruleHard = isDark ? 'rgba(243,236,224,0.34)' : '#161412';
  const ruleSoft = isDark ? 'rgba(243,236,224,0.14)' : 'rgba(22,20,18,0.22)';
  const accent = !won
    ? (isDark ? '#F87171' : '#B91C1C')
    : (outcome.tier === 'omega' ? (isDark ? '#FBBF24' : '#92400E') : (isDark ? '#34D399' : '#065F46'));
  const bannerBg = !won ? '#991B1B' : (outcome.tier === 'omega' ? '#78350F' : '#064E3B');

  const headline = (() => {
    if (won) {
      if (eradCount >= 4) return 'ERRADICACIÓN TOTAL: EL PLANETA QUEDA LIBRE DE PATÓGENOS';
      if (eradCount >= 2) return `VICTORIA HISTÓRICA: CUATRO CURAS Y ${eradCount} CEPAS ERRADICADAS`;
      if (eradCount === 1) return 'EL MUNDO RESPIRA: CUATRO CURAS Y UNA CEPA ERRADICADA';
      if (outbreaks !== null && outbreaks <= 2) return 'OPERACIÓN QUIRÚRGICA: LAS CUATRO VACUNAS LISTAS A TIEMPO';
      if (outbreaks !== null && outbreaks >= 5) return 'RESCATE AL LÍMITE: LA HUMANIDAD SE SALVA IN EXTREMIS';
      return 'PANDEMIA CONTENIDA: COMPLETADAS LAS CUATRO VACUNAS';
    }
    if (curesCount >= 3) return 'CRISIS GLOBAL: EL MUNDO CAE A UN PASO DE LA CURA FINAL';
    if (/8\s*brote/i.test(reason)) return 'CÓDIGO ROJO: OCHO BROTES DESBORDAN LA RED SANITARIA';
    if (/cubo/i.test(reason)) return 'EMERGENCIA MUNDIAL: SATURACIÓN PATÓGENA SIN CONTROL';
    if (/mazo/i.test(reason)) return 'TIEMPO AGOTADO: SE CIERRA LA VENTANA DE CONTENCIÓN';
    return 'CÓDIGO ROJO: COLAPSO GLOBAL ANTE EL AVANCE VIRAL';
  })();

  const tickerTxt = won
    ? (outcome.tier === 'omega' ? 'EDICIÓN EXTRAORDINARIA · PROTOCOLO OMEGA' : `ÚLTIMA HORA · ${String(outcome.code || 'CURA GLOBAL').toUpperCase()}`)
    : `ALERTA MÁXIMA · ${String(outcome.code || 'CÓDIGO ROJO').toUpperCase()}`;

  const roleDescStr = formatSpanishList(players.map((p) => (p.tag ? `${p.name} (${p.tag})` : p.name))) || 'el equipo CDC';
  const eradNamesStr = formatSpanishList(diseases.filter((d) => eradSet.has(d.id)).map((d) => d.label.toLowerCase()));
  const activeNamesStr = formatSpanishList(diseases.filter((d) => !curedSet.has(d.id)).map((d) => d.label.toLowerCase()));

  const deckLine = synergy
    ? `El operativo «${synergy.name}» (${diff}) concluye con ${curesCount}/4 curas${eradCount > 0 ? ` y ${eradCount} ${eradCount === 1 ? 'cepa erradicada' : 'cepas erradicadas'}` : ''}${outbreaks !== null ? ` tras ${outbreaks} ${outbreaks === 1 ? 'brote' : 'brotes'}` : ''}.`
    : `Operativo sanitario en nivel ${diff} (${diffTier}) resuelto con ${curesCount}/4 curas${eradCount > 0 ? ` y ${eradCount} erradicaciones` : ''}.`;

  const para1Rest = won
    ? `TLANTA — La unidad integrada por ${roleDescStr} ha culminado con éxito la contención planetaria en escenario de ${diff.toLowerCase()}. Tras asegurar las cuatro vacunas${eradNamesStr ? ` y erradicar por completo la cepa ${eradNamesStr}` : ''}, el centro de control decretó el fin de la emergencia.`
    : `TLANTA — Pese al esfuerzo coordinado de ${roleDescStr} en escenario de ${diff.toLowerCase()}, el operativo se vio superado${reason ? ` por ${reason.toLowerCase()}` : ''} cuando el laboratorio contaba con ${curesCount} de las 4 curas necesarias.`;

  const para2 = won
    ? `${outbreaks !== null ? `El parte sanitario registró apenas ${outbreaks} ${outbreaks === 1 ? 'brote' : 'brotes'} en toda la jornada` : 'La red global de ciudades resistió sin colapsar'}${synergy ? `, destacando la sinergia «${synergy.name}»: ${synergy.desc.toLowerCase()}.` : ', sellando una actuación sobresaliente.'}`
    : `${activeNamesStr ? `Las cepas ${activeNamesStr} permanecían activas al cierre de esta edición.` : 'Las autoridades ya preparan un nuevo protocolo de respuesta.'}${synergy ? ` La unidad «${synergy.name}» prepara su próximo despliegue.` : ''}`;

  const quoteTxt = (match.notes || '').trim()
    ? `“${match.notes.trim()}”`
    : (synergy ? `“${synergy.name}: ${synergy.desc}.”` : `“${outcome.title} · Registro de archivo CDC.”`);

  const W = 1080;
  const padX = 56;
  const innerW = W - padX * 2; // 968

  const tmpCanvas = document.createElement('canvas');
  const tctx = tmpCanvas.getContext('2d');
  tctx.font = '900 46px Georgia, "Times New Roman", serif';
  const headLines = canvasBalanceLines(tctx, headline, innerW - 12, 3);
  tctx.font = 'italic 400 19.5px Georgia, "Times New Roman", serif';
  const deckLines = canvasBalanceLines(tctx, deckLine, innerW - 24, 2);

  const mapBoxW = innerW;
  const mapImgH = Math.round(mapBoxW * (186 / 380));

  const colGap = 32;
  const leftColW = Math.round(innerW * 0.56);
  const rightColW = innerW - leftColW - colGap;
  const dropCapW = 54;

  tctx.font = '400 18.5px Georgia, "Times New Roman", serif';
  const p1Lines = canvasWrapParagraph(tctx, para1Rest, leftColW, 9, dropCapW);
  const p2Lines = canvasWrapParagraph(tctx, para2, leftColW, 7, 0);
  tctx.font = 'italic 700 18px Georgia, "Times New Roman", serif';
  const qLines = canvasWrapParagraph(tctx, quoteTxt, leftColW - 44, 4, 0);

  const leftColH = 44 + p1Lines.length * 27 + 16 + p2Lines.length * 27 + 24 + (qLines.length * 25 + 34);
  const rightStrainsH = 38 + 4 * 40 + 12;
  const rightObH = effectiveOb !== null ? 74 : 0;
  const rightCrewH = 34 + players.length * 64 + 10;
  const rightColH = rightStrainsH + rightObH + 18 + rightCrewH;
  const bodyColsH = Math.max(leftColH, rightColH);

  const topFolioY = 58;
  const mastheadY = topFolioY + 26;
  const tickerY = mastheadY + 114;
  const headStartY = tickerY + 46;
  const deckStartY = headStartY + headLines.length * 52 + 8;
  const photoTopY = deckStartY + deckLines.length * 26 + 16;
  const photoTotalH = mapImgH + 46;
  const colsTopY = photoTopY + photoTotalH + 22;
  const footerY = colsTopY + bodyColsH + 54;
  const H = footerY + 52;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  ctx.fillStyle = paperBg;
  ctx.fillRect(0, 0, W, H);
  drawEditorialPaperGrain(ctx, 0, 0, W, H, isDark);

  ctx.strokeStyle = ruleHard;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(22, 22, W - 44, H - 44);
  ctx.strokeStyle = ruleSoft;
  ctx.lineWidth = 1;
  ctx.strokeRect(28, 28, W - 56, H - 56);

  const dStr = formatDisplayDate(match.date, match.createdAtMs).toUpperCase();
  ctx.fillStyle = ruleHard;
  ctx.fillRect(padX, topFolioY - 14, innerW, 2.5);
  ctx.save();
  ctx.font = '700 12.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  ctx.textBaseline = 'middle';
  ctx.fillText('EDICIÓN ESPECIAL · ARCHIVO CDC', padX, topFolioY + 2);
  ctx.textAlign = 'center';
  ctx.fillStyle = ink;
  ctx.fillText(`${dStr}${match.duration ? ` · ${match.duration} MIN` : ''}`, W / 2, topFolioY + 2);
  ctx.textAlign = 'right';
  ctx.fillStyle = inkMuted;
  ctx.fillText(`N.º ${diffNum} · ${diffTier.toUpperCase()}`, W - padX, topFolioY + 2);
  ctx.restore();
  ctx.fillStyle = ruleHard;
  ctx.fillRect(padX, topFolioY + 16, innerW, 1);

  const earW = 132;
  const earH = 74;
  const earY = mastheadY + 10;

  // Orejilla izquierda: doble filete clásico de prensa
  ctx.fillStyle = cardTint;
  ctx.fillRect(padX, earY, earW, earH);
  ctx.strokeStyle = ruleHard;
  ctx.lineWidth = 1.25;
  ctx.strokeRect(padX, earY, earW, earH);
  ctx.strokeStyle = ruleSoft;
  ctx.lineWidth = 0.85;
  ctx.strokeRect(padX + 3.5, earY + 3.5, earW - 7, earH - 7);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '800 10.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = accent;
  ctx.fillText('PANDEMIC', padX + earW / 2, earY + 21);
  ctx.font = '800 13.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = ink;
  ctx.fillText(`${curesCount}/4 CURAS`, padX + earW / 2, earY + 42);
  ctx.fillStyle = inkMuted;
  ctx.font = '600 10.5px "IBM Plex Mono", monospace';
  ctx.fillText(eradCount > 0 ? `${eradCount} ERRAD.` : (effectiveOb !== null ? `${effectiveOb}/8 BROTES` : 'CDC HQ'), padX + earW / 2, earY + 59);
  ctx.restore();

  // Orejilla derecha: Crítica Editorial de Prensa (Tipografía Serif + filetes + 5 estrellas)
  const rEarX = W - padX - earW;
  const rEarCx = rEarX + earW / 2;
  const gradeSpec = INK_GRADE_STAMP_PALETTE[perf.teamGrade] || INK_GRADE_STAMP_PALETTE.A;
  const gradeInk = isDark ? gradeSpec.dark : gradeSpec.light;
  const starScoreMap = { 'S+': 5, 'S': 5, 'A': 4, 'B': 3, 'C': 2, 'D': 1, 'F': 0 };
  const filledStars = starScoreMap[perf.teamGrade] ?? (won ? 4 : 0);

  ctx.fillStyle = cardTint;
  ctx.fillRect(rEarX, earY, earW, earH);
  ctx.strokeStyle = ruleHard;
  ctx.lineWidth = 1.25;
  ctx.strokeRect(rEarX, earY, earW, earH);
  ctx.strokeStyle = ruleSoft;
  ctx.lineWidth = 0.85;
  ctx.strokeRect(rEarX + 3.5, earY + 3.5, earW - 7, earH - 7);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '800 9.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  ctx.fillText('ÍNDICE CDC', rEarCx, earY + 17);

  // Nota tipográfica monumental en Georgia Serif flanqueada por filetes de imprenta
  const gText = String(perf.teamGrade || 'A');
  const hasPlusG = gText.endsWith('+');
  ctx.font = `900 ${hasPlusG ? 27 : 29}px Georgia, "Times New Roman", serif`;
  const gW = ctx.measureText(gText).width;
  ctx.fillStyle = gradeInk;
  ctx.fillText(gText, rEarCx, earY + 46);

  const fRuleY = earY + 37;
  const fInnerGap = Math.max(18, gW / 2 + 8);
  const fOuterLim = earW / 2 - 12;
  if (fOuterLim > fInnerGap + 4) {
    ctx.strokeStyle = ruleHard;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(rEarCx - fOuterLim, fRuleY); ctx.lineTo(rEarCx - fInnerGap, fRuleY);
    ctx.moveTo(rEarCx + fInnerGap, fRuleY); ctx.lineTo(rEarCx + fOuterLim, fRuleY);
    ctx.stroke();
  }

  // Fila inferior: 5 estrellas editoriales (o "CÓDIGO ROJO" en F)
  if (filledStars > 0) {
    const sStep = 15.5;
    const sStartX = rEarCx - sStep * 2;
    const sY = earY + 59;
    for (let si = 0; si < 5; si++) {
      const sx = sStartX + si * sStep;
      if (si < filledStars) {
        canvasDrawRoundedStar(ctx, sx, sY, 10.5, gradeInk);
      } else {
        ctx.save();
        ctx.globalAlpha = 0.24;
        canvasDrawRoundedStar(ctx, sx, sY, 10.5, inkMuted);
        ctx.restore();
      }
    }
  } else {
    ctx.font = '800 9.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = gradeInk;
    ctx.fillText('CÓDIGO ROJO', rEarCx, earY + 61);
  }
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '900 54px Georgia, "Times New Roman", serif';
  ctx.fillStyle = ink;
  ctx.fillText('LA CRÓNICA GLOBAL', W / 2, mastheadY + 57);
  ctx.font = '700 11px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  ctx.fillText('◆  DIARIO INDEPENDIENTE DE ALERTA EPIDEMIOLÓGICA · ATLANTA · GINEBRA  ◆', W / 2, mastheadY + 84);
  ctx.restore();

  ctx.fillStyle = ruleHard;
  ctx.fillRect(padX, mastheadY + 98, innerW, 3);
  ctx.fillRect(padX, mastheadY + 104, innerW, 1);

  ctx.fillStyle = bannerBg;
  ctx.fillRect(padX, tickerY, innerW, 30);
  ctx.save();
  ctx.font = '800 13.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#FFFDF7';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillText(tickerTxt, W / 2, tickerY + 15.5);
  ctx.restore();

  ctx.save();
  ctx.font = '900 46px Georgia, "Times New Roman", serif';
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  headLines.forEach((ln, i) => {
    ctx.fillText(ln, W / 2, headStartY + 32 + i * 52);
  });

  ctx.font = 'italic 400 19.5px Georgia, "Times New Roman", serif';
  ctx.fillStyle = inkBody;
  deckLines.forEach((ln, i) => {
    ctx.fillText(ln, W / 2, deckStartY + 16 + i * 26);
  });
  ctx.restore();

  ctx.fillStyle = isDark ? '#0B0E12' : '#FFFFFF';
  ctx.fillRect(padX, photoTopY, mapBoxW, mapImgH + 12);
  ctx.strokeStyle = ruleHard;
  ctx.lineWidth = 2;
  ctx.strokeRect(padX, photoTopY, mapBoxW, mapImgH + 12);

  ctx.save();
  ctx.beginPath();
  ctx.rect(padX + 6, photoTopY + 6, mapBoxW - 12, mapImgH);
  ctx.clip();
  const mBg = ctx.createRadialGradient(padX + mapBoxW / 2, photoTopY + mapImgH / 2, 20, padX + mapBoxW / 2, photoTopY + mapImgH / 2, mapBoxW * 0.65);
  if (outcome.tier === 'omega') { mBg.addColorStop(0, '#09261F'); mBg.addColorStop(1, '#04110E'); }
  else if (!won) { mBg.addColorStop(0, '#240E16'); mBg.addColorStop(1, '#0D0508'); }
  else { mBg.addColorStop(0, '#0D2034'); mBg.addColorStop(1, '#050C16'); }
  ctx.fillStyle = mBg;
  ctx.fillRect(padX + 6, photoTopY + 6, mapBoxW - 12, mapImgH);
  if (assets && assets.worldMapImg) {
    canvasSafeDrawImage(ctx, assets.worldMapImg, padX + 6, photoTopY + 6, mapBoxW - 12, mapImgH);
  }
  canvasDrawRubberStamp(
    ctx,
    padX + mapBoxW - 144,
    photoTopY + 56,
    won ? (outcome.tier === 'omega' ? 'PROTOCOLO OMEGA' : 'VERIFICADO · CDC') : 'CÓDIGO ROJO',
    won ? `${curesCount}/4 CURAS · ${eradCount} ERRAD.` : (reason ? reason.toUpperCase() : 'ALERTA GLOBAL'),
    {
      angleDeg: 5,
      color: won ? (outcome.tier === 'omega' ? '#FBBF24' : '#34D399') : '#FB7185',
      bgAlpha: 0.18,
      width: 214,
    }
  );
  ctx.restore();

  const capTxt = `FIG. 1 — Cartografía epidemiológica desde Atlanta HQ · Despliegue: ${assignedRoles.length > 0 ? assignedRoles.join(', ') : formatSpanishList(players.map((p) => p.name))}.`;
  ctx.save();
  ctx.font = 'italic 600 13.5px Georgia, "Times New Roman", serif';
  ctx.fillStyle = inkMuted;
  ctx.fillText(canvasTruncateText(ctx, capTxt, innerW), padX, photoTopY + mapImgH + 34);
  ctx.restore();

  ctx.fillStyle = ruleSoft;
  ctx.fillRect(padX, colsTopY - 10, innerW, 1.2);

  const divX = padX + leftColW + colGap / 2;
  ctx.fillStyle = ruleSoft;
  ctx.fillRect(divX, colsTopY + 4, 1.2, bodyColsH - 8);

  let ly = colsTopY + 18;
  ctx.save();
  ctx.font = '800 12px "IBM Plex Mono", monospace';
  ctx.fillStyle = accent;
  ctx.fillText('CRÓNICA DE PORTADA · SERVICIO ESPECIAL', padX, ly);
  ctx.font = 'italic 400 13.5px Georgia, "Times New Roman", serif';
  ctx.fillStyle = inkMuted;
  ctx.fillText('Por Redacción Científica · Enviado Especial', padX, ly + 19);
  ctx.restore();

  ly += 44;
  const capBoxW = 44;
  const capBoxH = 48;
  ctx.fillStyle = isDark ? '#F3ECE0' : '#161412';
  ctx.fillRect(padX, ly - 17, capBoxW, capBoxH);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 38px Georgia, "Times New Roman", serif';
  ctx.fillStyle = isDark ? '#121110' : '#F3EDE0';
  ctx.fillText('A', padX + capBoxW / 2, ly + 8);
  ctx.restore();

  ctx.save();
  ctx.font = '400 18.5px Georgia, "Times New Roman", serif';
  ctx.fillStyle = inkBody;
  p1Lines.forEach((ln, idx) => {
    const xOff = idx < 2 ? dropCapW : 0;
    ctx.fillText(ln, padX + xOff, ly + idx * 27);
  });
  ly += p1Lines.length * 27 + 16;
  p2Lines.forEach((ln, idx) => {
    ctx.fillText(ln, padX, ly + idx * 27);
  });
  ly += p2Lines.length * 27 + 20;
  ctx.restore();

  const qBoxH = qLines.length * 25 + 28;
  ctx.fillStyle = cardTint;
  ctx.fillRect(padX, ly, leftColW, qBoxH);
  ctx.fillStyle = accent;
  ctx.fillRect(padX, ly, 4, qBoxH);
  ctx.fillRect(padX, ly, leftColW, 2);
  ctx.save();
  ctx.font = 'italic 700 18px Georgia, "Times New Roman", serif';
  ctx.fillStyle = ink;
  qLines.forEach((ln, idx) => {
    ctx.fillText(ln, padX + 20, ly + 28 + idx * 25);
  });
  ctx.restore();
  ctx.fillStyle = ruleSoft;
  ctx.fillRect(padX, ly + qBoxH, leftColW, 1.2);

  const rx = padX + leftColW + colGap;
  let ry = colsTopY + 4;
  const statsBoxH = rightStrainsH + rightObH;

  ctx.fillStyle = cardTint;
  ctx.fillRect(rx, ry, rightColW, statsBoxH);
  ctx.strokeStyle = ruleHard;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(rx, ry, rightColW, statsBoxH);

  ctx.fillStyle = isDark ? '#F3ECE0' : '#161412';
  ctx.fillRect(rx, ry, rightColW, 34);
  ctx.save();
  ctx.font = '800 12.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = isDark ? '#121110' : '#F3EDE0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PARTE EPIDEMIOLÓGICO CDC', rx + rightColW / 2, ry + 17.5);
  ctx.restore();

  let sy = ry + 40;
  diseases.forEach((v, idx) => {
    const isErad = eradSet.has(v.id);
    const isCured = curedSet.has(v.id);
    const rowMid = sy + 18;
    if (idx > 0) {
      ctx.fillStyle = ruleSoft;
      ctx.fillRect(rx + 14, sy, rightColW - 28, 1);
    }
    canvasRoundRect(ctx, rx + 16, rowMid - 9, 18, 18, 5);
    ctx.fillStyle = v.col;
    ctx.fill();

    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.font = '700 17px Georgia, "Times New Roman", serif';
    ctx.fillStyle = ink;
    ctx.fillText(`Cepa ${v.label}`, rx + 44, rowMid + 1);

    const stTxt = isErad ? 'ERRADICADA' : (isCured ? 'CURADA' : 'ACTIVA');
    ctx.textAlign = 'right';
    ctx.font = '800 12px "IBM Plex Mono", monospace';
    ctx.fillStyle = isErad ? (isDark ? '#6EE7B7' : '#047857') : (isCured ? inkMuted : (isDark ? '#FDA4AF' : '#B91C1C'));
    ctx.fillText(stTxt, rx + rightColW - 16, rowMid + 1);
    ctx.restore();
    sy += 40;
  });

  if (effectiveOb !== null) {
    ctx.fillStyle = ruleSoft;
    ctx.fillRect(rx + 14, sy + 2, rightColW - 28, 1);
    ctx.save();
    ctx.font = '800 11.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = inkMuted;
    ctx.fillText('ESCALA DE BROTES', rx + 16, sy + 23);
    ctx.textAlign = 'right';
    ctx.fillStyle = effectiveOb >= 7 ? (isDark ? '#FDA4AF' : '#B91C1C') : ink;
    ctx.fillText(`${effectiveOb} / 8`, rx + rightColW - 16, sy + 23);
    ctx.restore();

    const pGap = 6;
    const pW = (rightColW - 32 - 7 * pGap) / 8;
    const pH = 22;
    const pY = sy + 34;
    for (let s = 1; s <= 8; s++) {
      const px = rx + 16 + (s - 1) * (pW + pGap);
      const on = s <= effectiveOb;
      canvasRoundRect(ctx, px, pY, pW, pH, 5);
      ctx.fillStyle = !on ? (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(22,20,18,0.08)') : (s >= 7 ? '#B91C1C' : (s >= 4 ? '#D97706' : '#059669'));
      ctx.fill();
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 10.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = on ? '#FFFFFF' : inkMuted;
      ctx.fillText(s === 8 ? '8!' : String(s), px + pW / 2, pY + pH / 2 + 0.5);
      ctx.restore();
    }
  }

  ry += statsBoxH + 18;
  ctx.save();
  ctx.font = '800 12px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  ctx.fillText('ESPECIALISTAS EN CAMPO', rx, ry + 12);
  ctx.restore();
  ctx.fillStyle = ruleHard;
  ctx.fillRect(rx, ry + 20, rightColW, 1.5);

  let py = ry + 30;
  players.forEach((p, idx) => {
    const rMeta = p.tag && typeof getPandemicRoleMeta === 'function' ? getPandemicRoleMeta(p.tag) : null;
    const rCol = rMeta ? rMeta.col : '#475569';
    if (idx > 0) {
      ctx.fillStyle = ruleSoft;
      ctx.fillRect(rx, py - 4, rightColW, 1);
    }
    canvasRoundRect(ctx, rx, py + 4, 48, 48, 10);
    ctx.fillStyle = rCol;
    ctx.fill();
    const portImg = p.tag && assets?.rolePortraits?.[p.tag];
    if (portImg) {
      ctx.save();
      canvasRoundRect(ctx, rx, py + 4, 48, 48, 10);
      ctx.clip();
      canvasSafeDrawImage(ctx, portImg, rx + 2, py + 6, 44, 44);
      ctx.restore();
    }
    ctx.save();
    ctx.font = '700 18.5px Georgia, "Times New Roman", serif';
    ctx.fillStyle = ink;
    ctx.fillText(canvasTruncateText(ctx, p.name, rightColW - 64), rx + 60, py + 23);
    ctx.font = '700 12px "IBM Plex Mono", monospace';
    ctx.fillStyle = isDark ? (rMeta?.glow || rCol) : rCol;
    ctx.fillText(canvasTruncateText(ctx, `${rMeta ? rMeta.short : (p.tag || 'CDC')}${rMeta?.trait ? ` · ${rMeta.trait}` : ''}`, rightColW - 64), rx + 60, py + 43);
    ctx.restore();
    py += 64;
  });

  ctx.fillStyle = ruleHard;
  ctx.fillRect(padX, footerY - 24, innerW, 1.5);
  drawEditorialBrandFooter(ctx, W, footerY, `LA CRÓNICA GLOBAL · ${dStr} · ARCHIVO CDC`, isDark, false);
  return canvas;
}

// -------------------------------------------------------------------------
// MODO EMBARQUE v2 — SKY TEAM (BOARDING PASS DE PRECISIÓN · CERO RECORTES)
// -------------------------------------------------------------------------
function buildSkyTeamBoardingPassCanvas(match, iconWhiteImg = null, theme = 'dark', assets = null) {
  const isDark = theme !== 'light';
  const meta = match.meta || {};
  const players = Array.isArray(match.players) ? match.players : [];
  const won = Boolean(meta.coopWon || players.some((p) => p.winner));
  const perf = computeMatchPerformanceGrades(match);

  const track = meta.playMode || 'Verde';
  const air = String(meta.airport || '').trim();
  const incidents = Array.isArray(meta.incidents) && meta.incidents.length > 0
    ? meta.incidents
    : (meta.lossReason ? String(meta.lossReason).split(',').map((s) => s.trim()).filter(Boolean) : []);
  const incSet = new Set(incidents.map((s) => normName(s)));
  const systems = typeof SKY_TEAM_INCIDENTS !== 'undefined' ? SKY_TEAM_INCIDENTS : ['Inclinación', 'Colisión', 'Tren', 'Flaps', 'Frenos', 'Pista'];
  const tMeta = (typeof SKY_TEAM_TRACK_META !== 'undefined' && SKY_TEAM_TRACK_META[track]) || { id: track, tier: 'Estándar', col: '#16A34A', glow: '#34D399' };
  const apMeta = typeof getSkyTeamAirportMeta === 'function' ? getSkyTeamAirportMeta(air, track) : { iata: '', city: air || `Pista ${track}`, rwy: 'ILS FINAL', feat: tMeta.tier, isGeneric: !air };
  const outcome = typeof getSkyTeamOutcomeProfile === 'function'
    ? getSkyTeamOutcomeProfile({ won, track, airportMeta: apMeta, incidents })
    : { tier: won ? 'clean' : 'incident', code: won ? 'Aterrizaje' : 'Incidente', title: won ? 'Aterrizaje Seguro' : 'Incidente', sub: apMeta.city };
  const hasRealIata = Boolean(apMeta && !apMeta.isGeneric && apMeta.iata);
  const okSystemsCnt = won ? systems.length : Math.max(0, systems.length - incidents.length);

  const rwyClean = hasRealIata ? String(apMeta.rwy || '').replace(/^RWY\s*/i, '').trim() : '';
  const fltNo = hasRealIata && rwyClean
    ? `ST-${rwyClean}`
    : (hasRealIata ? `ST-${apMeta.iata}` : `ST-${track.slice(0, 3).toUpperCase()}`);

  const W = 1080;
  const pageBg = isDark ? '#060B13' : '#DCE4EC';
  const ticketBg = isDark ? '#0E1726' : '#FFFFFF';
  const stubBg = isDark ? '#0A1220' : '#F6F9FC';
  const ink = isDark ? '#F8FAFC' : '#0B192C';
  const inkMuted = isDark ? '#94A3B8' : '#5B6B7C';
  const rule = isDark ? 'rgba(255,255,255,0.10)' : 'rgba(11,25,44,0.10)';

  const padX = 50;
  const tkW = W - padX * 2;
  const tkX = padX;
  const tkY = 48;

  const hdrH = 98;
  const routeH = 250;
  const perf1Y = tkY + hdrH + routeH;
  const efisPadX = 34;
  const efisW = tkW - efisPadX * 2;
  const efisTopH = 38;
  const efisImgH = Math.round(efisW * (160 / 380));
  const ecamBarH = 64;
  const midSectionH = 28 + efisTopH + efisImgH + 14 + ecamBarH + 28;
  const perf2Y = perf1Y + midSectionH;
  const hasNote = Boolean((match.notes || '').trim());
  const stubH = 266 + (hasNote ? 48 : 0);
  const tkH = (perf2Y - tkY) + stubH;
  const footerY = tkY + tkH + 52;
  const H = footerY + 44;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  ctx.fillStyle = pageBg;
  ctx.fillRect(0, 0, W, H);
  drawEditorialPaperGrain(ctx, 0, 0, W, H, isDark);

  ctx.save();
  ctx.shadowColor = isDark ? 'rgba(0,0,0,0.58)' : 'rgba(15,23,42,0.16)';
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 14;
  canvasRoundRect(ctx, tkX, tkY, tkW, tkH, 30);
  ctx.fillStyle = ticketBg;
  ctx.fill();
  ctx.restore();

  ctx.save();
  canvasRoundRect(ctx, tkX, tkY, tkW, tkH, 30);
  ctx.clip();

  ctx.fillStyle = ticketBg;
  ctx.fillRect(tkX, tkY, tkW, tkH);
  ctx.fillStyle = stubBg;
  ctx.fillRect(tkX, perf2Y, tkW, stubH);

  const hdrGrad = ctx.createLinearGradient(tkX, tkY, tkX + tkW, tkY + hdrH);
  if (!won) { hdrGrad.addColorStop(0, '#2A0B14'); hdrGrad.addColorStop(1, '#4C1122'); }
  else if (outcome.tier === 'ace') { hdrGrad.addColorStop(0, '#071122'); hdrGrad.addColorStop(1, '#1B2D48'); }
  else { hdrGrad.addColorStop(0, '#07152B'); hdrGrad.addColorStop(1, '#0D2A52'); }
  ctx.fillStyle = hdrGrad;
  ctx.fillRect(tkX, tkY, tkW, hdrH);

  ctx.fillStyle = tMeta.col;
  ctx.fillRect(tkX, tkY + hdrH - 6, tkW, 6);

  if (iconWhiteImg) canvasSafeDrawImage(ctx, iconWhiteImg, tkX + 34, tkY + 25, 42, 42);
  ctx.save();
  ctx.font = '800 28px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('SKY TEAM AIRLINES', tkX + 88, tkY + 50);
  ctx.font = '700 12.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(186,230,253,0.78)';
  ctx.fillText('BOARDING PASS · FLIGHT DECK TELEMETRY', tkX + 88, tkY + 72);

  ctx.textAlign = 'right';
  ctx.font = '800 12px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.62)';
  ctx.fillText('VUELO', tkX + tkW - 106, tkY + 37);
  ctx.font = '800 24px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(fltNo, tkX + tkW - 106, tkY + 67);
  ctx.restore();

  canvasDrawInkGradeStamp(ctx, tkX + tkW - 56, tkY + 46, perf.teamGrade, { radius: 26, isLight: false, seedKey: 'sky_pass' });

  const rY = tkY + hdrH;
  const destCode = hasRealIata ? apMeta.iata : track.slice(0, 3).toUpperCase();
  const destCity = hasRealIata ? apMeta.city : `Pista ${track}`;

  ctx.save();
  ctx.font = '800 12px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  ctx.fillText('APROXIMACIÓN', tkX + 36, rY + 36);
  ctx.font = '800 54px "Space Grotesk", "IBM Plex Mono", sans-serif';
  ctx.fillStyle = ink;
  ctx.fillText('ILS', tkX + 36, rY + 92);
  ctx.font = '600 14px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  ctx.fillText('6000 FT · R1', tkX + 36, rY + 118);

  const lineL = tkX + 162;
  const lineR = tkX + 324;
  const lineMid = (lineL + lineR) / 2;
  ctx.strokeStyle = rule;
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(lineL, rY + 74);
  ctx.lineTo(lineR, rY + 74);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.save();
  ctx.translate(lineMid, rY + 74);
  ctx.fillStyle = won ? '#0284C7' : '#E11D48';
  ctx.beginPath();
  ctx.moveTo(15, 0); ctx.lineTo(4, -2.8); ctx.lineTo(-4, -13); ctx.lineTo(-7.5, -13);
  ctx.lineTo(-4, -2.8); ctx.lineTo(-13, -1.8); ctx.lineTo(-16, -6.5); ctx.lineTo(-18, -6.5);
  ctx.lineTo(-16, 0); ctx.lineTo(-18, 6.5); ctx.lineTo(-16, 6.5); ctx.lineTo(-13, 1.8);
  ctx.lineTo(-4, 2.8); ctx.lineTo(-7.5, 13); ctx.lineTo(-4, 13); ctx.lineTo(4, 2.8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.font = '800 11.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = won ? (isDark ? '#6EE7B7' : '#047857') : (isDark ? '#FDA4AF' : '#BE123C');
  ctx.fillText(won ? 'RONDA 7 · TOMA' : String(outcome.code || 'INCIDENTE').toUpperCase(), lineMid, rY + 102);

  ctx.textAlign = 'left';
  ctx.font = '800 12px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  ctx.fillText('DESTINO / PISTA', tkX + 352, rY + 36);
  ctx.font = '800 54px "Space Grotesk", "IBM Plex Mono", sans-serif';
  ctx.fillStyle = won ? (isDark ? '#7DD3FC' : '#0369A1') : (isDark ? '#FDA4AF' : '#BE123C');
  ctx.fillText(destCode, tkX + 352, rY + 92);
  ctx.font = '700 14.5px "Manrope", sans-serif';
  ctx.fillStyle = ink;
  ctx.fillText(canvasTruncateText(ctx, `${destCity} · ${apMeta.rwy}`, 225), tkX + 352, rY + 118);

  const resMaxW = 355;
  ctx.textAlign = 'right';
  ctx.font = '800 12px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  ctx.fillText('RESOLUCIÓN', tkX + tkW - 36, rY + 36);

  let resFont = 26;
  ctx.font = `800 ${resFont}px "Space Grotesk", "Manrope", sans-serif`;
  while (resFont > 20 && ctx.measureText(outcome.title).width > resMaxW) {
    resFont -= 1;
    ctx.font = `800 ${resFont}px "Space Grotesk", "Manrope", sans-serif`;
  }
  ctx.fillStyle = won ? (isDark ? '#6EE7B7' : '#047857') : (isDark ? '#FDA4AF' : '#BE123C');
  ctx.fillText(canvasTruncateText(ctx, outcome.title, resMaxW), tkX + tkW - 36, rY + 78);

  ctx.font = '600 14px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  ctx.fillText(canvasTruncateText(ctx, apMeta.feat || tMeta.tier, resMaxW), tkX + tkW - 36, rY + 112);
  ctx.restore();

  const fY = rY + 148;
  ctx.fillStyle = rule;
  ctx.fillRect(tkX + 36, fY, tkW - 72, 1.2);
  const dStr = formatDisplayDate(match.date, match.createdAtMs);
  const fields = [
    { l: 'FECHA', v: dStr },
    { l: 'DURACIÓN', v: match.duration ? `${match.duration} min` : '—' },
    { l: 'DIFICULTAD', v: `${track} · ${tMeta.tier}`, col: tMeta.col },
    { l: 'SISTEMAS ECAM', v: won ? '6/6 OK' : `${okSystemsCnt}/6 · ${incidents.join('+') || 'Fallo'}`, col: won ? (isDark ? '#6EE7B7' : '#047857') : (isDark ? '#FDA4AF' : '#BE123C') },
  ];
  const fW = (tkW - 72) / 4;
  fields.forEach((fl, i) => {
    const fx = tkX + 36 + i * fW;
    ctx.save();
    ctx.font = '800 11.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = inkMuted;
    ctx.fillText(fl.l, fx, fY + 28);
    ctx.font = '800 20px "Space Grotesk", "IBM Plex Mono", sans-serif';
    ctx.fillStyle = fl.col || ink;
    ctx.fillText(canvasTruncateText(ctx, fl.v, fW - 14), fx, fY + 58);
    ctx.restore();
  });

  const mY = perf1Y + 26;
  const ex = tkX + efisPadX;
  ctx.save();
  canvasRoundRect(ctx, ex, mY, efisW, efisTopH + efisImgH, 18);
  ctx.fillStyle = '#050C18';
  ctx.fill();
  ctx.clip();

  ctx.fillStyle = 'rgba(4,10,20,0.92)';
  ctx.fillRect(ex, mY, efisW, efisTopH);
  ctx.fillStyle = 'rgba(148,163,184,0.16)';
  ctx.fillRect(ex, mY + efisTopH - 1, efisW, 1);
  ctx.beginPath();
  ctx.arc(ex + 20, mY + efisTopH / 2, 4, 0, Math.PI * 2);
  ctx.fillStyle = tMeta.glow || tMeta.col;
  ctx.fill();

  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.font = '800 13.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#E2E8F0';
  ctx.fillText(hasRealIata ? `FLIGHT RECORDER · ${apMeta.iata} · ${apMeta.rwy}` : `FLIGHT RECORDER · PISTA ${track.toUpperCase()}`, ex + 34, mY + efisTopH / 2 + 0.5);
  ctx.textAlign = 'right';
  ctx.fillStyle = won ? '#6EE7B7' : '#FDA4AF';
  ctx.fillText(won ? 'ALL SYSTEMS NOMINAL' : 'ECAM ALERT RECORDED', ex + efisW - 18, mY + efisTopH / 2 + 0.5);
  ctx.restore();

  if (assets && assets.cockpitImg) {
    canvasSafeDrawImage(ctx, assets.cockpitImg, ex, mY + efisTopH, efisW, efisImgH);
  }
  ctx.restore();

  canvasRoundRect(ctx, ex, mY, efisW, efisTopH + efisImgH, 18);
  ctx.strokeStyle = won ? 'rgba(148,163,184,0.26)' : 'rgba(251,113,133,0.40)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const barY = mY + efisTopH + efisImgH + 14;
  const sGap = 10;
  const sW = (efisW - 5 * sGap) / 6;
  systems.forEach((sys, idx) => {
    const sx = ex + idx * (sW + sGap);
    const failed = !won && incSet.has(normName(sys));
    canvasRoundRect(ctx, sx, barY, sW, ecamBarH, 12);
    ctx.fillStyle = failed
      ? (isDark ? 'rgba(244,63,94,0.22)' : 'rgba(244,63,94,0.11)')
      : (won ? (isDark ? 'rgba(16,185,129,0.16)' : 'rgba(16,185,129,0.09)') : (isDark ? 'rgba(255,255,255,0.04)' : '#F1F5F9'));
    ctx.fill();
    ctx.strokeStyle = failed ? 'rgba(244,63,94,0.48)' : (won ? 'rgba(16,185,129,0.34)' : rule);
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(sx + sW - 12, barY + 12, 3.8, 0, Math.PI * 2);
    ctx.fillStyle = failed ? '#F43F5E' : '#10B981';
    ctx.fill();

    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '800 14.5px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = failed ? (isDark ? '#FDA4AF' : '#BE123C') : (won ? (isDark ? '#6EE7B7' : '#047857') : ink);
    ctx.fillText(sys, sx + sW / 2, barY + 31);
    ctx.font = '800 11px "IBM Plex Mono", monospace';
    ctx.fillStyle = failed ? (isDark ? '#FDA4AF' : '#BE123C') : inkMuted;
    ctx.fillText(failed ? 'FALLO' : 'OK', sx + sW / 2, barY + 50);
    ctx.restore();
  });

  const stY = perf2Y + 26;
  const crewColW = 556;
  ctx.save();
  ctx.font = '800 12.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  ctx.fillText('TRIPULACIÓN EN CABINA · CREW MANIFEST', ex, stY + 12);
  ctx.restore();

  players.slice(0, 2).forEach((p, idx) => {
    const isCop = normName(p.tag) === 'copiloto' || (!p.tag && idx === 1);
    const seatLbl = isCop ? 'COPILOTO · F/O' : 'PILOTO · CAPT.';
    const seatCode = isCop ? 'ASIENTO 01B' : 'ASIENTO 01A';
    const seatCol = isCop ? '#D97706' : '#0284C7';
    const seatGlow = isCop ? '#FBBF24' : '#38BDF8';
    const seatDuty = isCop ? 'Eje · Flaps · Radio' : 'Eje · Tren · Frenos';
    const py = stY + 28 + idx * 96;

    canvasRoundRect(ctx, ex, py, crewColW, 84, 16);
    ctx.fillStyle = isDark ? (seatCol + '20') : (seatCol + '0F');
    ctx.fill();
    ctx.strokeStyle = seatCol + (isDark ? '55' : '3C');
    ctx.lineWidth = 1.4;
    ctx.stroke();

    canvasRoundRect(ctx, ex + 12, py + 12, 60, 60, 14);
    const ptG = ctx.createRadialGradient(ex + 42, py + 24, 4, ex + 42, py + 42, 40);
    ptG.addColorStop(0, seatGlow);
    ptG.addColorStop(1, seatCol);
    ctx.fillStyle = ptG;
    ctx.fill();
    const pImg = isCop ? assets?.copilotPortrait : assets?.pilotPortrait;
    if (pImg) {
      ctx.save();
      canvasRoundRect(ctx, ex + 12, py + 12, 60, 60, 14);
      ctx.clip();
      canvasSafeDrawImage(ctx, pImg, ex + 14, py + 14, 56, 56);
      ctx.restore();
    }

    ctx.save();
    ctx.font = '800 22px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = ink;
    ctx.fillText(canvasTruncateText(ctx, p.name, 250), ex + 86, py + 36);
    ctx.font = '800 13.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = isDark ? seatGlow : seatCol;
    ctx.fillText(seatLbl, ex + 86, py + 58);

    ctx.textAlign = 'right';
    ctx.font = '800 11.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = isDark ? seatGlow : seatCol;
    ctx.fillText(seatCode, ex + crewColW - 18, py + 34);
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.fillStyle = inkMuted;
    ctx.fillText(seatDuty, ex + crewColW - 18, py + 56);
    ctx.restore();
  });

  const rightStubX = ex + crewColW + 30;
  const rightStubW = efisW - crewColW - 30;
  ctx.fillStyle = rule;
  ctx.fillRect(rightStubX - 16, stY + 14, 1.2, 202);

  canvasDrawRubberStamp(
    ctx,
    rightStubX + rightStubW / 2,
    stY + 64,
    won ? (outcome.tier === 'ace' ? 'ACE LANDING' : 'CLEARED · LANDED') : 'FLIGHT ABORTED',
    won ? `${destCode} · ${apMeta.rwy}` : (incidents[0] ? `ECAM · ${incidents[0].toUpperCase()}` : 'INCIDENT LOG'),
    {
      angleDeg: -6,
      color: won ? (outcome.tier === 'ace' ? '#D97706' : '#059669') : '#DC2626',
      bgAlpha: 0.12,
      width: Math.min(284, rightStubW - 10),
    }
  );

  const bcY = stY + 130;
  canvasDrawBarcode(ctx, rightStubX + 6, bcY, rightStubW - 12, 56, `${fltNo}-${match.date}-${destCode}-${won ? 'OK' : 'INC'}`, isDark ? '#E2E8F0' : '#0B192C');
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '700 12px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  ctx.fillText(`${fltNo} · ${destCode} · ${String(match.date || '').replace(/-/g, '')} · ${won ? 'CLR' : 'ABT'}`, rightStubX + rightStubW / 2, bcY + 74);
  ctx.restore();

  if (hasNote) {
    const ny = stY + 228;
    ctx.fillStyle = rule;
    ctx.fillRect(ex, ny, efisW, 1.2);
    ctx.save();
    ctx.font = 'italic 600 16.5px "Manrope", sans-serif';
    ctx.fillStyle = inkMuted;
    ctx.fillText(canvasTruncateText(ctx, `CAPTAIN'S LOG: “${match.notes.trim()}”`, efisW), ex, ny + 28);
    ctx.restore();
  }

  [perf1Y, perf2Y].forEach((pyLine) => {
    ctx.save();
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.18)' : 'rgba(15,23,42,0.18)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.moveTo(tkX + 20, pyLine);
    ctx.lineTo(tkX + tkW - 20, pyLine);
    ctx.stroke();
    ctx.restore();
  });
  ctx.restore();

  canvasRoundRect(ctx, tkX, tkY, tkW, tkH, 30);
  ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.20)' : 'rgba(15,23,42,0.11)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  [perf1Y, perf2Y].forEach((pyLine) => {
    [tkX, tkX + tkW].forEach((nx) => {
      ctx.beginPath();
      ctx.arc(nx, pyLine, 14, 0, Math.PI * 2);
      ctx.fillStyle = pageBg;
      ctx.fill();
    });
  });

  drawEditorialBrandFooter(ctx, W, footerY, `SKY TEAM AIRLINES · ${fltNo} · ${destCode} · ${dStr}`, isDark, false);
  return canvas;
}

// -------------------------------------------------------------------------
// MODO ARCHIVO v4 — THE CREW (CARPETA DE EXPEDIENTE DE MISIÓN NASA / ARCHIVO)
// -------------------------------------------------------------------------
function buildTheCrewArchiveCanvas(match, iconWhiteImg = null, theme = 'dark', assets = null) {
  const isDark = theme !== 'light';
  const meta = match.meta || {};
  const players = Array.isArray(match.players) ? match.players : [];
  const won = Boolean(meta.coopWon || players.some((p) => p.winner));
  const perf = computeMatchPerformanceGrades(match);

  const mFrom = Math.max(1, Math.min(50, Number(meta.missionFrom || meta.missionTo) || 1));
  const mTo = Math.max(mFrom, Math.min(50, Number(meta.missionTo || meta.missionFrom) || mFrom));
  const fails = Math.max(0, Number(meta.fails) || 0);
  const totalInSession = mTo - mFrom + 1;
  const crewStats = typeof getTheCrewRangeStats === 'function'
    ? getTheCrewRangeStats(mFrom, mTo, won)
    : { clearedMissions: won ? totalInSession : Math.max(0, totalInSession - 1), tasks: 0, challenges: 0 };
  const clearedInSession = crewStats.clearedMissions;
  const pctDelta = Math.round((clearedInSession / 50) * 100);
  const isJarvis = players.length === 2;
  const sector = typeof getTheCrewMissionSector === 'function'
    ? getTheCrewMissionSector(mTo)
    : { id: 1, roman: 'I', name: 'Órbita Terrestre', sub: 'Despegue y calibración orbital', col: '#38BDF8' };

  const nextNum = won ? (mTo < 50 ? mTo + 1 : 50) : mTo;
  const nextInfo = typeof getTheCrewMissionInfo === 'function' ? getTheCrewMissionInfo(nextNum) : { tasks: 0, tag: '' };
  const chalNums = [];
  for (let n = mFrom; n <= (won ? mTo : mTo - 1); n++) {
    const t = typeof getTheCrewMissionTaskCount === 'function' ? getTheCrewMissionTaskCount(n) : 1;
    if (t === 0) chalNums.push(`M${n}`);
  }

  // Paleta de Carpeta Física de Expediente (Manila/Archival en Claro | Blueprint Clasificado en Oscuro)
  const deskBg = isDark ? '#04070E' : '#CFC8B8';
  const folderBg = isDark ? '#0B1322' : '#F2EDE0';
  const folderAlt = isDark ? '#101B30' : '#E7E0CE';
  const folderCell = isDark ? '#0E182B' : '#F8F5EC';
  const ink = isDark ? '#F1F5F9' : '#14171A';
  const inkBody = isDark ? '#CBD5E1' : '#2D343C';
  const inkMuted = isDark ? '#8FA3BC' : '#585E66';
  const ruleHard = isDark ? 'rgba(148,197,255,0.42)' : '#1C1E21';
  const ruleSoft = isDark ? 'rgba(148,197,255,0.16)' : 'rgba(28,30,33,0.22)';
  const accent = isDark ? '#38BDF8' : '#1D4ED8';
  const emCol = isDark ? '#34D399' : '#047857';
  const vioCol = isDark ? '#C084FC' : '#6D28D9';
  const gdCol = isDark ? '#FCD34D' : '#92400E';
  const rsCol = isDark ? '#FB7185' : '#B91C1C';

  const W = 1080;
  const fPadX = 36;         // margen de escritorio alrededor de la carpeta
  const fX = fPadX;
  const fW = W - fPadX * 2; // 1008
  const tabH = 40;
  const fTopY = 34 + tabH;  // cuerpo de la carpeta empieza en y=74
  const inPad = 36;
  const ix = fX + inPad;    // 72
  const iw = fW - inPad * 2;// 936

  // Alturas exactas de cada bloque impreso en el expediente
  const agencyBarY = fTopY + 26;
  const formTopY = agencyBarY + 34;
  const formMainH = 216;
  const formTeleH = 88;
  const formTotalH = formMainH + formTeleH;

  const plateTopY = formTopY + formTotalH + 22;
  const platePad = 8;
  const plateImgW = iw - platePad * 2;
  const plateImgH = Math.round(plateImgW * (430 / 960)); // ~412px
  const plateTotalH = plateImgH + platePad * 2 + 28; // marco + pie de lámina

  const showLogCount = Math.min(totalInSession, 10);
  const addNextPreviewTile = (showLogCount % 2 === 1);
  const logTilesTotal = showLogCount + (addNextPreviewTile ? 1 : 0);
  const logRows = Math.ceil(logTilesTotal / 2);
  const logTopY = plateTopY + plateTotalH + 20;
  const logRowH = 42;
  const logTableH = 34 + logRows * logRowH + (totalInSession > 10 ? 28 : 0);

  const crewTopY = logTopY + logTableH + 22;
  const hasNote = Boolean((match.notes || '').trim());
  const crewTotalCount = players.length + (isJarvis ? 1 : 0);
  const isTwoRowManifest = crewTotalCount >= 4;
  const manifestBodyH = isTwoRowManifest ? 172 : 98;
  const crewBlockH = 34 + manifestBodyH + (hasNote ? 46 : 0);

  const fFootY = crewTopY + crewBlockH + 34;
  const fBottomY = fFootY + 34;
  const H = fBottomY + 34;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);
  const dStr = formatDisplayDate(match.date, match.createdAtMs).toUpperCase();
  const docCode = `CRW-${String(mFrom).padStart(2, '0')}${mTo !== mFrom ? `-${String(mTo).padStart(2, '0')}` : ''}`;

  // 1) Superficie de escritorio + sombra proyectada de la carpeta física
  ctx.fillStyle = deskBg;
  ctx.fillRect(0, 0, W, H);
  drawEditorialPaperGrain(ctx, 0, 0, W, H, isDark);

  // Silueta de carpeta física con pestaña superior izquierda (Manila Folder Tab)
  const tabW = 354;
  const traceFolderPath = () => {
    const r = 14;
    ctx.beginPath();
    ctx.moveTo(fX + r, 34);
    ctx.lineTo(fX + tabW - 22, 34);
    ctx.lineTo(fX + tabW + 10, fTopY);
    ctx.lineTo(fX + fW - r, fTopY);
    ctx.arcTo(fX + fW, fTopY, fX + fW, fTopY + r, r);
    ctx.lineTo(fX + fW, fBottomY - r);
    ctx.arcTo(fX + fW, fBottomY, fX + fW - r, fBottomY, r);
    ctx.lineTo(fX + r, fBottomY);
    ctx.arcTo(fX, fBottomY, fX, fBottomY - r, r);
    ctx.lineTo(fX, 34 + r);
    ctx.arcTo(fX, 34, fX + r, 34, r);
    ctx.closePath();
  };

  ctx.save();
  ctx.shadowColor = isDark ? 'rgba(0,0,0,0.65)' : 'rgba(20,18,14,0.22)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 14;
  traceFolderPath();
  ctx.fillStyle = folderBg;
  ctx.fill();
  ctx.restore();

  ctx.save();
  traceFolderPath();
  ctx.clip();
  ctx.fillStyle = folderBg;
  ctx.fillRect(fX, 34, fW, fBottomY - 34);
  drawEditorialPaperGrain(ctx, fX, 34, fW, fBottomY - 34, isDark);

  // Tira superior de la pestaña ligeramente sombreada para dar relieve de cartulina
  ctx.fillStyle = folderAlt;
  ctx.fillRect(fX, 34, tabW + 16, tabH);
  ctx.fillStyle = ruleSoft;
  ctx.fillRect(fX, fTopY - 1, fW, 1);

  // Rejilla milimetrada ultra-tenue de expediente técnico
  ctx.strokeStyle = isDark ? 'rgba(56,189,248,0.032)' : 'rgba(20,23,26,0.030)';
  ctx.lineWidth = 1;
  for (let gx = fX + 36; gx < fX + fW; gx += 36) {
    ctx.beginPath(); ctx.moveTo(gx, fTopY); ctx.lineTo(gx, fBottomY); ctx.stroke();
  }
  for (let gy = fTopY + 36; gy < fBottomY; gy += 36) {
    ctx.beginPath(); ctx.moveTo(fX, gy); ctx.lineTo(fX + fW, gy); ctx.stroke();
  }
  ctx.restore();

  // Borde exterior de la carpeta
  traceFolderPath();
  ctx.strokeStyle = isDark ? 'rgba(148,197,255,0.28)' : 'rgba(28,30,33,0.26)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Etiqueta impresa en la pestaña superior izquierda de la carpeta
  ctx.save();
  ctx.beginPath();
  ctx.arc(fX + 26, 34 + tabH / 2, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = won ? emCol : rsCol;
  ctx.fill();
  ctx.font = '800 13px "IBM Plex Mono", monospace';
  ctx.fillStyle = ink;
  ctx.textBaseline = 'middle';
  ctx.fillText(`EXPEDIENTE #${docCode} · ARCHIVO`, fX + 40, 34 + tabH / 2 + 0.5);
  ctx.restore();

  // Pequeña marca de clasificación fuera de la pestaña (arriba a la derecha del borde de la carpeta)
  ctx.save();
  ctx.textAlign = 'right';
  ctx.font = '800 11.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = isDark ? 'rgba(148,197,255,0.58)' : 'rgba(28,30,33,0.56)';
  ctx.fillText(`FORM. NASA-50B · COPIA CONTROLADA`, fX + fW - 22, fTopY - 12);
  ctx.restore();

  // ===== 2) CABECERA DE AGENCIA + FORMULARIO IMPRESO CON REJILLA =====
  ctx.fillStyle = ruleHard;
  ctx.fillRect(ix, agencyBarY - 6, iw, 2.5);
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.font = '800 12.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = ink;
  ctx.fillText('AGENCIA DE EXPLORACIÓN ORBITAL · EXPEDIENTE DE MISIÓN', ix, agencyBarY + 12);
  ctx.textAlign = 'right';
  ctx.fillStyle = inkMuted;
  ctx.fillText(`${dStr}${match.duration ? ` · ${match.duration} MIN` : ''} · THE CREW`, ix + iw, agencyBarY + 12);
  ctx.restore();

  // Caja principal del Formulario Técnico (Rejilla impresa sin tarjetas flotantes)
  ctx.fillStyle = folderCell;
  ctx.fillRect(ix, formTopY, iw, formTotalH);
  ctx.strokeStyle = ruleHard;
  ctx.lineWidth = 1.8;
  ctx.strokeRect(ix, formTopY, iw, formTotalH);

  // División vertical alineada al píxel con la cuadrícula de 4 columnas (234px × 4 = 936px):
  // Izq: Título (542px) | Centro: Sello de Evaluación grande (160px) | Der: Parche NASA (234px)
  const patchColW = iw / 4; // 234px exactos -> alineado con columna 04 debajo!
  const infoColW = iw - patchColW; // 702px
  const gradeColW = 160;
  const titleColW = infoColW - gradeColW; // 542px
  const upperH = 156;
  const subRowY = formTopY + upperH;
  const subRowH = formMainH - upperH; // 60px estilizados sin espacio vacío!

  ctx.fillStyle = ruleHard;
  ctx.fillRect(ix + infoColW, formTopY, 1.5, formMainH);

  // Sub-barra superior del bloque izquierdo + cabecera de EVALUACIÓN
  ctx.fillStyle = folderAlt;
  ctx.fillRect(ix + 1, formTopY + 1, infoColW - 1, 30);
  ctx.fillStyle = ruleSoft;
  ctx.fillRect(ix, formTopY + 31, infoColW, 1);
  ctx.fillRect(ix + titleColW, formTopY + 1, 1.2, upperH - 1);

  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.font = '800 11.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  ctx.fillText(`SECTOR ${sector.roman} — ${sector.name.toUpperCase()}`, ix + 18, formTopY + 16.5);
  ctx.textAlign = 'right';
  ctx.fillStyle = accent;
  ctx.fillText(`REF: ${docCode}`, ix + titleColW - 16, formTopY + 16.5);
  ctx.textAlign = 'center';
  ctx.fillStyle = inkMuted;
  ctx.fillText('EVALUACIÓN', ix + titleColW + gradeColW / 2, formTopY + 16.5);
  ctx.restore();

  // Titular monumental de expediente con ajuste automático de tamaño
  const heroMain = mFrom === mTo ? `MISIÓN ${mTo}` : `MISIONES ${mFrom} → ${mTo}`;
  ctx.save();
  let heroFontSz = 58;
  ctx.font = `800 ${heroFontSz}px "Space Grotesk", "IBM Plex Mono", sans-serif`;
  while (heroFontSz > 44 && ctx.measureText(heroMain).width > titleColW - 36) {
    heroFontSz -= 2;
    ctx.font = `800 ${heroFontSz}px "Space Grotesk", "IBM Plex Mono", sans-serif`;
  }
  ctx.fillStyle = ink;
  ctx.fillText(canvasTruncateText(ctx, heroMain, titleColW - 36), ix + 18, formTopY + 100);

  ctx.font = '600 15.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  const subTxt = won
    ? `${sector.sub || 'Expedición al Noveno Planeta'}`
    : `Operación interrumpida en Misión ${mTo} · ${clearedInSession} previas completadas`;
  ctx.fillText(canvasTruncateText(ctx, subTxt, titleColW - 36), ix + 18, formTopY + 132);
  ctx.restore();

  // Celda dedicada de EVALUACIÓN junto a MISIONES -> Sello de tinta circular GRANDE (r=42px!)
  canvasDrawInkGradeStamp(
    ctx,
    ix + titleColW + gradeColW / 2,
    formTopY + 31 + (upperH - 31) / 2,
    perf.teamGrade,
    { radius: 42, isLight: !isDark, seedKey: 'crew_arc' }
  );

  // Sub-fila inferior estilizada (60px): [ ESTADO DE VUELO (351px) | INTEGRIDAD (351px) ]
  ctx.fillStyle = ruleSoft;
  ctx.fillRect(ix, subRowY, infoColW, 1.2);
  const halfInfoW = infoColW / 2;
  ctx.fillRect(ix + halfInfoW, subRowY, 1.2, subRowH);

  // Subcelda 1: Estado de Vuelo
  ctx.save();
  ctx.font = '800 10.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  ctx.fillText('ESTADO DE VUELO', ix + 18, subRowY + 20);
  ctx.font = '800 17px "IBM Plex Mono", monospace';
  ctx.fillStyle = won ? emCol : rsCol;
  ctx.fillText(won ? (fails === 0 ? '✓ VUELO LIMPIO' : '✓ CUMPLIDA') : `✕ REINTENTAR M${mTo}`, ix + 18, subRowY + 45);
  ctx.restore();

  // Subcelda 2: Integridad
  ctx.save();
  ctx.font = '800 10.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  ctx.fillText('INTEGRIDAD', ix + halfInfoW + 18, subRowY + 20);
  ctx.font = '800 17px "IBM Plex Mono", monospace';
  ctx.fillStyle = fails === 0 ? gdCol : rsCol;
  ctx.fillText(fails === 0 ? (meta.distress ? '0 FALLOS · SOS' : '0 FALLOS · OK') : `${fails} ${fails === 1 ? 'FALLO' : 'FALLOS'}`, ix + halfInfoW + 18, subRowY + 45);
  ctx.restore();

  // Celda Derecha del Formulario: PARCHE OFICIAL DE MISIÓN (234px, alineado con col 04)
  const pBoxX = ix + infoColW;
  const pCx = pBoxX + patchColW / 2;
  const pCy = formTopY + 98;
  const pR = 78;

  // Marcas de montaje "+" en las 4 esquinas de la celda del parche
  ctx.save();
  ctx.font = '700 11px "IBM Plex Mono", monospace';
  ctx.fillStyle = ruleSoft;
  ctx.textAlign = 'center';
  ctx.fillText('+', pBoxX + 16, formTopY + 18);
  ctx.fillText('+', pBoxX + patchColW - 16, formTopY + 18);
  ctx.restore();

  ctx.save();
  ctx.shadowColor = isDark ? 'rgba(0,0,0,0.55)' : 'rgba(11,22,44,0.22)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  ctx.beginPath();
  ctx.arc(pCx, pCy, pR, 0, Math.PI * 2);
  const patchBg = ctx.createRadialGradient(pCx - 18, pCy - 22, 6, pCx, pCy, pR);
  patchBg.addColorStop(0, '#1D3A75');
  patchBg.addColorStop(0.62, '#0B1838');
  patchBg.addColorStop(1, '#040917');
  ctx.fillStyle = patchBg;
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath(); ctx.arc(pCx, pCy, pR, 0, Math.PI * 2); ctx.clip();
  ctx.beginPath();
  ctx.arc(pCx, pCy + 96, 68, Math.PI * 1.12, Math.PI * 1.88);
  const horG = ctx.createLinearGradient(pCx, pCy + 28, pCx, pCy + 82);
  horG.addColorStop(0, won ? 'rgba(56,189,248,0.48)' : 'rgba(244,63,94,0.42)');
  horG.addColorStop(1, 'rgba(5,10,24,0)');
  ctx.fillStyle = horG;
  ctx.fill();
  ctx.strokeStyle = won ? 'rgba(125,211,252,0.72)' : 'rgba(251,113,133,0.72)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  [[pCx - 46, pCy - 20], [pCx + 45, pCy - 24], [pCx - 38, pCy + 22], [pCx + 40, pCy + 19], [pCx + 20, pCy - 44]].forEach(([sx, sy]) => {
    ctx.beginPath(); ctx.arc(sx, sy, 1.7, 0, Math.PI * 2); ctx.fillStyle = '#FEF08A'; ctx.fill();
  });
  ctx.save();
  ctx.translate(pCx, pCy + 2);
  ctx.rotate(-20 * Math.PI / 180);
  ctx.beginPath(); ctx.ellipse(0, 0, 58, 14, 0, 0, Math.PI * 2);
  ctx.strokeStyle = won ? '#38BDF8' : '#FDA4AF';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  if (iconWhiteImg) canvasSafeDrawImage(ctx, iconWhiteImg, pCx - 22, pCy - 24, 44, 44);

  ctx.textAlign = 'center';
  ctx.font = '800 10px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#FDE68A';
  ctx.fillText(`SECTOR ${sector.roman}`, pCx, pCy - 46);
  ctx.font = '800 12.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(mFrom === mTo ? `M${mTo}` : `M${mFrom} → M${mTo}`, pCx, pCy + 53);
  ctx.restore();

  ctx.save();
  ctx.beginPath(); ctx.arc(pCx, pCy, pR, 0, Math.PI * 2);
  ctx.lineWidth = 4.5; ctx.strokeStyle = won ? '#D97706' : '#E11D48'; ctx.stroke();
  ctx.beginPath(); ctx.arc(pCx, pCy, pR - 7.5, 0, Math.PI * 2);
  ctx.setLineDash([4, 3.5]); ctx.strokeStyle = 'rgba(254,240,138,0.68)'; ctx.lineWidth = 1.3; ctx.stroke();
  ctx.setLineDash([]);
  ctx.textAlign = 'center';
  ctx.font = '800 10.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  ctx.fillText('INSIGNIA DE MISIÓN', pCx, formTopY + formMainH - 16);
  ctx.restore();

  // Fila inferior del Formulario: 4 Celdas de Telemetría pegadas a la rejilla
  const teleY = formTopY + formMainH;
  ctx.fillStyle = ruleHard;
  ctx.fillRect(ix, teleY, iw, 1.5);

  const tCells = [
    { num: '01', l: 'AVANCE CAMPAÑA', v: `+${pctDelta}%`, s: `${clearedInSession} de 50 mis.`, c: emCol },
    { num: '02', l: 'CARTAS TAREA',   v: `${crewStats.tasks}T`, s: 'Objetivos cumplidos', c: accent },
    { num: '03', l: 'RETOS ESP.',     v: `${crewStats.challenges}R`, s: chalNums.length > 0 ? chalNums.slice(0, 4).join(' · ') : 'Sin retos', c: vioCol },
    { num: '04', l: won && mTo < 50 ? 'SIG. OBJETIVO' : 'ESTADO FINAL', v: won && mTo < 50 ? `M${mTo + 1}` : (won ? '50/50' : `M${mTo}`), s: won && mTo < 50 ? (nextInfo.tag || 'Siguiente') : (won ? 'Noveno Planeta' : 'Reintentar'), c: won ? gdCol : rsCol },
  ];
  const tCellW = iw / 4;
  tCells.forEach((tc, i) => {
    const cx = ix + i * tCellW;
    if (i > 0) {
      ctx.fillStyle = ruleSoft;
      ctx.fillRect(cx, teleY + 1, 1.2, formTeleH - 2);
    }
    ctx.save();
    ctx.font = '800 10.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = inkMuted;
    ctx.fillText(`${tc.num} · ${tc.l}`, cx + 16, teleY + 23);
    ctx.font = '800 28px "Space Grotesk", "IBM Plex Mono", sans-serif';
    ctx.fillStyle = tc.c;
    ctx.fillText(canvasTruncateText(ctx, tc.v, tCellW - 28), cx + 16, teleY + 56);
    ctx.font = '600 12px "IBM Plex Mono", monospace';
    ctx.fillStyle = inkMuted;
    ctx.fillText(canvasTruncateText(ctx, tc.s, tCellW - 28), cx + 16, teleY + 76);
    ctx.restore();
  });

  // ===== 3) LÁMINA FOTOGRÁFICA MONTADA: SISTEMA SOLAR NATIVO 2× RETINA =====
  ctx.fillStyle = isDark ? '#060D1A' : '#FFFFFF';
  ctx.fillRect(ix, plateTopY, iw, plateImgH + platePad * 2);
  ctx.strokeStyle = ruleHard;
  ctx.lineWidth = 1.8;
  ctx.strokeRect(ix, plateTopY, iw, plateImgH + platePad * 2);

  drawTheCrewSolarSystemCanvas(ctx, ix + platePad, plateTopY + platePad, plateImgW, plateImgH, { mFrom, mTo, won, fails });

  ctx.save();
  ctx.font = 'italic 600 13px Georgia, "Times New Roman", serif';
  ctx.fillStyle = inkMuted;
  ctx.fillText(
    canvasTruncateText(ctx, `LÁMINA 01 — Carta de navegación heliocéntrica (${mFrom === mTo ? `Misión ${mTo}` : `Misiones ${mFrom} → ${mTo}`}) · Trayectoria al Noveno Planeta (M50).`, iw),
    ix,
    plateTopY + plateImgH + platePad * 2 + 20
  );
  ctx.restore();

  // ===== 4) BITÁCORA DE MISIONES — TABLA IMPRESA DE ARCHIVO (2 COLUMNAS) =====
  ctx.fillStyle = folderCell;
  ctx.fillRect(ix, logTopY, iw, logTableH);
  ctx.strokeStyle = ruleHard;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(ix, logTopY, iw, logTableH);

  ctx.fillStyle = isDark ? '#182844' : '#1C1E21';
  ctx.fillRect(ix, logTopY, iw, 34);
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.font = '800 12px "IBM Plex Mono", monospace';
  ctx.fillStyle = isDark ? '#E0F2FE' : '#F2EDE0';
  ctx.fillText('BITÁCORA DE MISIONES · REGISTRO OFICIAL DE CARGA', ix + 16, logTopY + 17.5);
  ctx.textAlign = 'right';
  ctx.fillStyle = won ? '#6EE7B7' : '#FDA4AF';
  ctx.fillText(`${clearedInSession}/${totalInSession} SUPERADAS`, ix + iw - 16, logTopY + 17.5);
  ctx.restore();

  const halfW = iw / 2;
  ctx.fillStyle = ruleSoft;
  ctx.fillRect(ix + halfW, logTopY + 34, 1.2, logRows * logRowH);

  for (let i = 0; i < showLogCount; i++) {
    const mNum = mFrom + i;
    const col = i % 2;
    const row = Math.floor(i / 2);
    const lx = ix + col * halfW;
    const ly = logTopY + 34 + row * logRowH;
    const isFailCell = !won && mNum === mTo;
    const info = typeof getTheCrewMissionInfo === 'function'
      ? getTheCrewMissionInfo(mNum)
      : { tasks: typeof getTheCrewMissionTaskCount === 'function' ? getTheCrewMissionTaskCount(mNum) : 0, tag: '' };
    const isChal = info.tasks === 0;
    const rowAccent = isFailCell ? rsCol : (isChal ? vioCol : emCol);

    if (row % 2 === 1) {
      ctx.fillStyle = isDark ? 'rgba(255,255,255,0.025)' : 'rgba(20,23,26,0.028)';
      ctx.fillRect(lx + 1, ly, halfW - 2, logRowH);
    }
    if (row > 0) {
      ctx.fillStyle = ruleSoft;
      ctx.fillRect(lx, ly, halfW, 1);
    }
    ctx.fillStyle = rowAccent;
    ctx.fillRect(lx + 1, ly + 8, 3.5, logRowH - 16);

    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.font = '800 14.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = isFailCell ? rsCol : ink;
    ctx.fillText(`M${String(mNum).padStart(2, '0')}`, lx + 16, ly + logRowH / 2 + 0.5);

    ctx.font = '600 14px "Manrope", sans-serif';
    ctx.fillStyle = inkBody;
    ctx.fillText(canvasTruncateText(ctx, info.tag || `Misión ${mNum}`, halfW - 176), lx + 62, ly + logRowH / 2 + 0.5);

    const tagR = isFailCell ? 'FALLO' : (isChal ? 'RETO' : `${info.tasks}T`);
    ctx.textAlign = 'right';
    ctx.font = '800 12.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = rowAccent;
    ctx.fillText(tagR, lx + halfW - 16, ly + logRowH / 2 + 0.5);

    if (!isFailCell) {
      if (isChal) {
        canvasDrawRoundedStar(ctx, lx + halfW - 64, ly + logRowH / 2, 11.5, vioCol);
      } else if (info.tasks > 0) {
        const pipCount = Math.min(info.tasks, 6);
        const px = lx + halfW - 56 - pipCount * 8.5;
        for (let k = 0; k < pipCount; k++) {
          canvasRoundRect(ctx, px + k * 8.5, ly + logRowH / 2 - 6, 6, 12, 1.5);
          ctx.fillStyle = emCol;
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  if (addNextPreviewTile) {
    const i = showLogCount;
    const col = i % 2;
    const row = Math.floor(i / 2);
    const lx = ix + col * halfW;
    const ly = logTopY + 34 + row * logRowH;
    const isComplete = won && mTo >= 50;
    if (row > 0) { ctx.fillStyle = ruleSoft; ctx.fillRect(lx, ly, halfW, 1); }
    ctx.fillStyle = isDark ? 'rgba(56,189,248,0.08)' : 'rgba(29,78,216,0.05)';
    ctx.fillRect(lx + 1, ly + 1, halfW - 2, logRowH - 2);
    ctx.fillStyle = isComplete ? gdCol : accent;
    ctx.fillRect(lx + 1, ly + 8, 3.5, logRowH - 16);

    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.font = '800 14.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = isComplete ? gdCol : accent;
    ctx.fillText(isComplete ? '★ 50' : `M${String(nextNum).padStart(2, '0')}`, lx + 16, ly + logRowH / 2 + 0.5);
    ctx.font = 'italic 600 13.5px "Manrope", sans-serif';
    ctx.fillStyle = inkMuted;
    ctx.fillText(canvasTruncateText(ctx, isComplete ? 'Noveno Planeta alcanzado' : `Próx.: ${nextInfo.tag || `Misión ${nextNum}`}`, halfW - 140), lx + 62, ly + logRowH / 2 + 0.5);
    ctx.textAlign = 'right';
    ctx.font = '800 12.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = isComplete ? gdCol : accent;
    ctx.fillText(isComplete ? 'FIN' : (nextInfo.tasks > 0 ? `${nextInfo.tasks}T` : 'RETO'), lx + halfW - 16, ly + logRowH / 2 + 0.5);
    ctx.restore();
  }

  if (totalInSession > 10) {
    ctx.fillStyle = ruleSoft;
    ctx.fillRect(ix, logTopY + 34 + logRows * logRowH, iw, 1);
    ctx.save();
    ctx.font = '700 12px "IBM Plex Mono", monospace';
    ctx.fillStyle = inkMuted;
    ctx.textBaseline = 'middle';
    ctx.fillText(`+ ${totalInSession - 10} misiones adicionales registradas hasta M${mTo}`, ix + 16, logTopY + 34 + logRows * logRowH + 14);
    ctx.restore();
  }

  // ===== 5) MANIFIESTO DE TRIPULACIÓN + FIRMA Y SELLO DE APROBACIÓN =====
  ctx.fillStyle = folderCell;
  ctx.fillRect(ix, crewTopY, iw, crewBlockH);
  ctx.strokeStyle = ruleHard;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(ix, crewTopY, iw, crewBlockH);

  ctx.fillStyle = folderAlt;
  ctx.fillRect(ix + 1, crewTopY + 1, iw - 2, 32);
  ctx.fillStyle = ruleSoft;
  ctx.fillRect(ix, crewTopY + 33, iw, 1);
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.font = '800 12px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  ctx.fillText('MANIFIESTO DE TRIPULACIÓN · FLIGHT CREW', ix + 16, crewTopY + 17);
  ctx.textAlign = 'right';
  ctx.fillText(isJarvis ? '2 HUMANOS + JARVIS IA' : `${players.length} ASTRONAUTAS`, ix + iw - 16, crewTopY + 17);
  ctx.restore();

  const crewRolesCatalog = ['COMANDANTE', 'ESPECIALISTA', 'NAVEGANTE', 'INGENIERO', 'PILOTO'];
  const allCrew = [
    ...players.slice(0, 5).map((p, idx) => ({
      kind: 'human',
      name: p.name,
      roleKey: typeof getTheCrewMemberRoleKey === 'function' ? getTheCrewMemberRoleKey(idx, false) : (idx === 0 ? 'commander' : (idx === 1 ? 'astronaut' : 'navigator')),
      role: crewRolesCatalog[idx] || 'TRIPULACIÓN',
    })),
    ...(isJarvis ? [{ kind: 'jarvis', name: 'Jarvis', roleKey: 'jarvis', role: 'COPILOTO IA' }] : []),
  ];

  const crewRowY = crewTopY + 34;
  const drawManifestCrewCell = (mObj, cx, cyCell, cellW, cellH) => {
    const isJ = mObj.kind === 'jarvis';
    const prof = isJ ? { color: '#0284C7', initials: 'IA' } : getPlayerProfile(mObj.name);
    const cCol = isJ ? '#0284C7' : prof.color;
    const cGlow = isJ ? '#38BDF8' : (typeof getPlayerColorOnDark === 'function' ? getPlayerColorOnDark(mObj.name) : cCol);
    const ptSz = cellH <= 88 ? 56 : 62;
    const ptY = cyCell + Math.round((cellH - ptSz) / 2);

    canvasRoundRect(ctx, cx + 14, ptY, ptSz, ptSz, 12);
    const ptG = ctx.createRadialGradient(cx + 14 + ptSz / 2, ptY + ptSz * 0.25, 3, cx + 14 + ptSz / 2, ptY + ptSz / 2, ptSz * 0.68);
    ptG.addColorStop(0, cGlow);
    ptG.addColorStop(1, cCol);
    ctx.fillStyle = ptG;
    ctx.fill();
    ctx.strokeStyle = cCol;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    const pImg = assets?.portraits?.[mObj.roleKey];
    if (pImg) {
      ctx.save();
      canvasRoundRect(ctx, cx + 14, ptY, ptSz, ptSz, 12);
      ctx.clip();
      canvasSafeDrawImage(ctx, pImg, cx + 16, ptY + 2, ptSz - 4, ptSz - 4);
      ctx.restore();
    } else if (isJ) {
      canvasDrawBotIcon(ctx, cx + 14 + ptSz / 2, ptY + ptSz / 2, 24, '#FFFFFF');
    }

    const txtX = cx + 14 + ptSz + 12;
    const maxTxtW = Math.max(60, cellW - (14 + ptSz + 22));
    ctx.save();
    ctx.font = `800 ${cellH <= 88 ? 18.5 : 19}px "Space Grotesk", "Manrope", sans-serif`;
    ctx.fillStyle = isJ ? accent : ink;
    ctx.fillText(canvasTruncateText(ctx, mObj.name, maxTxtW), txtX, cyCell + Math.round(cellH * 0.45));
    ctx.font = '800 11px "IBM Plex Mono", monospace';
    ctx.fillStyle = isDark ? cGlow : cCol;
    ctx.fillText(canvasTruncateText(ctx, mObj.role, maxTxtW), txtX, cyCell + Math.round(cellH * 0.70));
    ctx.restore();
  };

  const drawManifestStampCell = (sx, syCell, sw, shCell) => {
    const sigY = syCell + shCell - 22;
    ctx.save();
    ctx.strokeStyle = ruleSoft;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(sx + 20, sigY); ctx.lineTo(sx + sw - 20, sigY); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = '700 9.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = inkMuted;
    ctx.fillText('CONTROL DE MISIÓN · SELLO OFICIAL', sx + sw / 2, syCell + shCell - 9);
    ctx.restore();

    canvasDrawRubberStamp(
      ctx,
      sx + sw / 2,
      syCell + Math.round((shCell - 24) / 2) + 4,
      won ? (fails === 0 ? 'FLIGHT CLEARED' : 'MISSION LOGGED') : 'FLIGHT ABORTED',
      won ? `M${mFrom}→M${mTo} · +${pctDelta}%` : `RETRY M${mTo}`,
      {
        angleDeg: -6,
        color: won ? emCol : rsCol,
        bgAlpha: 0.13,
        width: Math.min(220, sw - 26),
      }
    );
  };

  if (allCrew.length >= 5) {
    // 5 JUGADORES -> Rejilla 3×2 a ancho completo (5 astronautas + Sello Oficial en la 6.ª casilla, ¡cero huecos y 312px por ficha!)
    const colW = iw / 3;
    const rowHCell = manifestBodyH / 2; // 86px
    ctx.fillStyle = ruleSoft;
    ctx.fillRect(ix, crewRowY + rowHCell, iw, 1.2);
    ctx.fillRect(ix + colW, crewRowY, 1.2, manifestBodyH);
    ctx.fillRect(ix + colW * 2, crewRowY, 1.2, manifestBodyH);

    allCrew.slice(0, 5).forEach((mObj, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      drawManifestCrewCell(mObj, ix + col * colW, crewRowY + row * rowHCell, colW, rowHCell);
    });
    drawManifestStampCell(ix + colW * 2, crewRowY + rowHCell, colW, rowHCell);
  } else if (allCrew.length === 4) {
    // 4 JUGADORES -> Rejilla 2×2 espaciosa a la izquierda (344px por ficha) + Sello Oficial alto a la derecha
    const stampColW = 248;
    const crewGridW = iw - stampColW;
    const colW = crewGridW / 2;
    const rowHCell = manifestBodyH / 2; // 86px
    ctx.fillStyle = ruleSoft;
    ctx.fillRect(ix, crewRowY + rowHCell, crewGridW, 1.2);
    ctx.fillRect(ix + colW, crewRowY, 1.2, manifestBodyH);
    ctx.fillRect(ix + crewGridW, crewRowY, 1.2, manifestBodyH);

    allCrew.forEach((mObj, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      drawManifestCrewCell(mObj, ix + col * colW, crewRowY + row * rowHCell, colW, rowHCell);
    });
    drawManifestStampCell(ix + crewGridW, crewRowY, stampColW, manifestBodyH);
  } else {
    // 1–3 TRIPULANTES (ej. 2p + Jarvis, o 3p) -> 1 fila limpia + Sello Oficial a la derecha
    const stampColW = 248;
    const crewGridW = iw - stampColW;
    const colW = crewGridW / Math.max(1, allCrew.length);
    allCrew.forEach((mObj, idx) => {
      const cx = ix + idx * colW;
      if (idx > 0) {
        ctx.fillStyle = ruleSoft;
        ctx.fillRect(cx, crewRowY, 1.2, manifestBodyH);
      }
      drawManifestCrewCell(mObj, cx, crewRowY, colW, manifestBodyH);
    });
    ctx.fillStyle = ruleSoft;
    ctx.fillRect(ix + crewGridW, crewRowY, 1.2, manifestBodyH);
    drawManifestStampCell(ix + crewGridW, crewRowY, stampColW, manifestBodyH);
  }

  if (hasNote) {
    const ny = crewRowY + manifestBodyH;
    ctx.fillStyle = ruleSoft;
    ctx.fillRect(ix, ny, iw, 1.2);
    ctx.save();
    ctx.font = 'italic 600 15.5px Georgia, "Times New Roman", serif';
    ctx.fillStyle = inkBody;
    ctx.textBaseline = 'middle';
    ctx.fillText(canvasTruncateText(ctx, `ANOTACIÓN DE VUELO: “${match.notes.trim()}”`, iw - 32), ix + 16, ny + 23);
    ctx.restore();
  }

  // Pie impreso dentro de la carpeta
  ctx.fillStyle = ruleSoft;
  ctx.fillRect(ix, fFootY - 16, iw, 1.2);
  drawEditorialBrandFooter(ctx, W, fFootY + 4, `ARCHIVO ORBITAL · EXPEDIENTE #${docCode} · ${dStr}`, isDark, false);
  return canvas;
}

// =========================================================================
// 1E. PÓSTERES TEMÁTICOS DE DUELO (2 JUGADORES) — 100% CANVAS 2D RETINA
//     · CLAIM         -> Pergamino Iluminado · 5 Banderas Temáticas de Facción + Lacre 3D
//     · SPLENDOR DUEL -> 3 Cédulas Reales del Gremio según Condición de Victoria:
//                        [10 Coronas Forjadas | 20 Puntos | 10 de un Color]
// =========================================================================

function extractDuelMatchSides(match) {
  const players = Array.isArray(match.players) ? match.players : [];
  const perf = computeMatchPerformanceGrades(match);
  const sorted = [...players].sort((a, b) => (b.winner ? 1 : 0) - (a.winner ? 1 : 0));
  const winner = sorted[0] || { name: 'Jugador 1', winner: true, score: '' };
  const rival = sorted[1] || null;
  const isTie = players.length >= 2 && players.every((p) => p.winner);
  const wPerf = perf.byKey[normName(winner.name)] || { grade: 'A', marginTxt: '' };
  const rPerf = rival ? (perf.byKey[normName(rival.name)] || { grade: 'C', marginTxt: '' }) : null;
  return { players: sorted, winner, rival, isTie, perf, wPerf, rPerf };
}

// Helper: centra texto verticalmente por su caja real de glifos (actualBoundingBox),
// evitando el desfase de 1.5–3px de textBaseline='middle' en Safari iOS!
// Helper: dibuja texto con Berkshire Swash nivelando CADA dígito (0–9) a la misma
// línea óptica central (corrige los números "saltarines" old-style como 85, 97, 36 o 18!)
function canvasFillAlignedStorybookText(ctx, text, x, cy, { strokeToo = false, fillToo = true } = {}) {
  const str = String(text ?? '');
  if (!str) return cy;
  if (!/[0-9]/.test(str)) {
    return canvasFillTextOpticalCenter(ctx, str, x, cy, { strokeToo });
  }
  const prevAlign = ctx.textAlign;
  const prevBase = ctx.textBaseline;
  ctx.textBaseline = 'alphabetic';

  // Calcula el ancho total para respetar align ('center' | 'right' | 'left')
  const parts = str.match(/[0-9]|[^0-9]+/g) || [str];
  const refM = ctx.measureText('A');
  const refAsc = Number.isFinite(refM.actualBoundingBoxAscent) && refM.actualBoundingBoxAscent > 0 ? refM.actualBoundingBoxAscent : 14;
  const refDesc = Number.isFinite(refM.actualBoundingBoxDescent) ? refM.actualBoundingBoxDescent : 2;
  const targetMidOffset = (refAsc - refDesc) / 2;

  const widths = parts.map((p) => {
    const isShortDigit = p === '0' || p === '1' || p === '2';
    return ctx.measureText(p).width * (isShortDigit ? 1.08 : 1.0);
  });
  const totalW = widths.reduce((a, b) => a + b, 0);
  let curX = x;
  if (prevAlign === 'center') curX = x - totalW / 2;
  else if (prevAlign === 'right' || prevAlign === 'end') curX = x - totalW;

  ctx.textAlign = 'left';
  parts.forEach((p, idx) => {
    const isDigit = p.length === 1 && p >= '0' && p <= '9';
    if (isDigit) {
      const m = ctx.measureText(p);
      const asc = Number.isFinite(m.actualBoundingBoxAscent) ? m.actualBoundingBoxAscent : refAsc;
      const desc = Number.isFinite(m.actualBoundingBoxDescent) ? m.actualBoundingBoxDescent : 0;
      const isShort = p === '0' || p === '1' || p === '2';
      const sc = isShort ? 1.12 : 1.0;
      const drawY = cy + ((asc - desc) / 2) * sc;
      if (sc !== 1) {
        ctx.save();
        ctx.translate(curX, cy);
        ctx.scale(sc, sc);
        const localY = (asc - desc) / 2;
        if (strokeToo) ctx.strokeText(p, 0, localY);
        if (fillToo) ctx.fillText(p, 0, localY);
        ctx.restore();
      } else {
        if (strokeToo) ctx.strokeText(p, curX, drawY);
        if (fillToo) ctx.fillText(p, curX, drawY);
      }
    } else {
      const drawY = cy + targetMidOffset;
      if (strokeToo) ctx.strokeText(p, curX, drawY);
      if (fillToo) ctx.fillText(p, curX, drawY);
    }
    curX += widths[idx];
  });

  ctx.textAlign = prevAlign;
  ctx.textBaseline = prevBase;
  return cy;
}

// Helper: centra texto en X e Y usando la caja real de píxeles de tinta (actualBoundingBoxLeft/Right/Ascent/Descent),
// eliminando el desplazamiento horizontal de fuentes cursivas/inclinadas como Bangers ("15")!
function canvasFillTextExactBoxCenter(ctx, text, cx, cy, { strokeToo = false, fillToo = true, ignoreAccentsY = false } = {}) {
  const str = String(text ?? '');
  if (!str) return;
  const prevAlign = ctx.textAlign;
  const prevBase = ctx.textBaseline;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  let drawX = cx;
  let drawY = cy;
  try {
    const m = ctx.measureText(str);
    if (Number.isFinite(m.actualBoundingBoxLeft) && Number.isFinite(m.actualBoundingBoxRight)) {
      const inkW = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      drawX = cx - inkW / 2 + m.actualBoundingBoxLeft;
    } else {
      drawX = cx - m.width / 2;
    }
    const mY = ignoreAccentsY ? ctx.measureText(str.normalize('NFD').replace(/[̀-ͯ]/g, '') || str) : m;
    if (Number.isFinite(mY.actualBoundingBoxAscent) && Number.isFinite(mY.actualBoundingBoxDescent) && (mY.actualBoundingBoxAscent + mY.actualBoundingBoxDescent) > 0) {
      drawY = cy + (mY.actualBoundingBoxAscent - mY.actualBoundingBoxDescent) / 2;
    } else {
      ctx.textBaseline = 'middle';
      drawY = cy;
    }
  } catch (e) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawX = cx;
    drawY = cy;
  }
  if (strokeToo) ctx.strokeText(str, drawX, drawY);
  if (fillToo) ctx.fillText(str, drawX, drawY);
  ctx.textAlign = prevAlign;
  ctx.textBaseline = prevBase;
}

// Helper: dibuja texto curvado siguiendo suavemente un arco o sonrisa (y = cy + quadK * dx^2)
// quadK > 0 -> arco convexo (baja en los extremos, ej. TARJETA DE PARTIDA)
// quadK < 0 -> sonrisa cóncava (sube en los extremos, ej. VOTOS EN EL PLENO / PUNTOS DE DRAGONOLOGÍA)
function canvasDrawCurvedRibbonText(ctx, text, cx, cy, quadK = 0, { letterSpacing = 0.6, strokeToo = false, fillToo = true } = {}) {
  const str = String(text ?? '');
  if (!str) return;
  if (Math.abs(quadK) < 1e-7) {
    canvasFillTextExactBoxCenter(ctx, str, cx, cy, { strokeToo, fillToo });
    return;
  }
  const chars = [...str];
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalW = widths.reduce((a, b) => a + b, 0) + Math.max(0, chars.length - 1) * letterSpacing;
  let curX = -totalW / 2;
  const prevAlign = ctx.textAlign;
  const prevBase = ctx.textBaseline;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  const refM = ctx.measureText('H');
  const refOffY = (Number.isFinite(refM.actualBoundingBoxAscent) && Number.isFinite(refM.actualBoundingBoxDescent))
    ? (refM.actualBoundingBoxAscent - refM.actualBoundingBoxDescent) / 2
    : 5;

  chars.forEach((ch, idx) => {
    const cw = widths[idx];
    const dx = curX + cw / 2;
    const py = cy + quadK * dx * dx;
    const ang = Math.atan(2 * quadK * dx);
    ctx.save();
    ctx.translate(cx + dx, py);
    ctx.rotate(ang);
    if (strokeToo) ctx.strokeText(ch, 0, refOffY);
    if (fillToo) ctx.fillText(ch, 0, refOffY);
    ctx.restore();
    curX += cw + letterSpacing;
  });

  ctx.textAlign = prevAlign;
  ctx.textBaseline = prevBase;
}

// Helper: aclara (amount > 0) u oscurece (amount < 0) un color hexadecimal para gradientes cómic del jugador
function shiftHexColor(hex, amount = 0) {
  const m = String(hex || '#2563EB').trim().match(/^#?([0-9a-f]{6})$/i);
  if (!m) return '#2563EB';
  const n = parseInt(m[1], 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (amount >= 0) {
    r = Math.round(r + (255 - r) * amount);
    g = Math.round(g + (255 - g) * amount);
    b = Math.round(b + (255 - b) * amount);
  } else {
    const k = 1 + amount;
    r = Math.round(r * k);
    g = Math.round(g * k);
    b = Math.round(b * k);
  }
  const cl = (v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0');
  return `#${cl(r)}${cl(g)}${cl(b)}`;
}

function canvasFillTextOpticalCenter(ctx, text, x, cy, { strokeToo = false } = {}) {
  const prevBase = ctx.textBaseline;
  ctx.textBaseline = 'alphabetic';
  let drawY = cy;
  try {
    const m = ctx.measureText(text);
    if (Number.isFinite(m.actualBoundingBoxAscent) && Number.isFinite(m.actualBoundingBoxDescent) && (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) > 0) {
      drawY = cy + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    } else {
      ctx.textBaseline = 'middle';
      drawY = cy;
    }
  } catch (e) {
    ctx.textBaseline = 'middle';
    drawY = cy;
  }
  if (strokeToo) ctx.strokeText(text, x, drawY);
  ctx.fillText(text, x, drawY);
  ctx.textBaseline = prevBase;
  return drawY;
}

// Helper: ajusta tamaño de fuente automáticamente para evitar recortes en titulares y nombres largos
function canvasFitRoyalText(ctx, text, weight, maxPx, minPx, fontFamily, maxW, { italic = false } = {}) {
  let sz = maxPx;
  const prefix = italic ? `italic ${weight}` : `${weight}`;
  while (sz > minPx) {
    ctx.font = `${prefix} ${sz}px ${fontFamily}`;
    if (ctx.measureText(text).width <= maxW) break;
    sz -= 2;
  }
  ctx.font = `${prefix} ${sz}px ${fontFamily}`;
  return sz;
}

// Pie interno para pergaminos y cédulas con doble marco (jamás pisa el borde!)
function drawParchmentInnerFooter(ctx, padX, innerW, footerY, leftText, { isDark = false, inkMuted = '#6D5D50', ruleSoft = 'rgba(74,55,40,0.22)' } = {}) {
  ctx.fillStyle = ruleSoft;
  ctx.fillRect(padX, footerY - 22, innerW, 1.2);
  ctx.save();
  ctx.font = '600 13px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(canvasTruncateText(ctx, leftText, innerW - 56), padX, footerY);
  ctx.restore();
  canvasDrawBrandHex(ctx, padX + innerW - 16, footerY, 15.5, !isDark);
}

// Filigrana barroca en las 4 esquinas de una galería de terciopelo
function drawVelvetCornerFiligree(ctx, x, y, w, h, strokeCol = 'rgba(230,200,130,0.48)') {
  const drawOne = (cx, cy, sx, sy) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sx, sy);
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 36); ctx.lineTo(0, 0); ctx.lineTo(36, 0);
    ctx.moveTo(7, 26); ctx.quadraticCurveTo(7, 7, 26, 7);
    ctx.moveTo(13, 18); ctx.quadraticCurveTo(13, 13, 18, 13);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(6, 6, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = strokeCol; ctx.fill();
    ctx.restore();
  };
  drawOne(x + 15, y + 15, 1, 1);
  drawOne(x + w - 15, y + 15, -1, 1);
  drawOne(x + 15, y + h - 15, 1, -1);
  drawOne(x + w - 15, y + h - 15, -1, -1);
}

// Corona heráldica esculpida de alta joyería (versiones simple e imperial con cúpula de terciopelo y orbe)
function canvasDrawRoyalCrown(ctx, cx, cy, size = 34, { fill = '#D97706', fillHi = '#FEF08A', stroke = '#92400E', gem1 = '#B91C1C', gem2 = '#1D4ED8', imperial = false } = {}) {
  const s = size / 34;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);

  if (imperial) {
    // Cúpula interior de terciopelo carmesí + arcos dorados imperiales + orbe con cruz
    ctx.beginPath();
    ctx.arc(0, -1, 13.5, Math.PI * 1.04, Math.PI * 1.96);
    ctx.closePath();
    const capG = ctx.createRadialGradient(-3, -7, 2, 0, -2, 15);
    capG.addColorStop(0, '#DC2626');
    capG.addColorStop(0.6, '#881337');
    capG.addColorStop(1, '#3B0716');
    ctx.fillStyle = capG;
    ctx.fill();

    // Arcos de oro con perlas que convergen en el orbe superior
    ctx.strokeStyle = fillHi;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-13, 2); ctx.quadraticCurveTo(-11, -15, 0, -16.5);
    ctx.moveTo(13, 2); ctx.quadraticCurveTo(11, -15, 0, -16.5);
    ctx.moveTo(0, 2); ctx.lineTo(0, -16.5);
    ctx.stroke();

    // Orbe real y cruz en la cima
    ctx.beginPath(); ctx.arc(0, -18.5, 2.7, 0, Math.PI * 2);
    ctx.fillStyle = fillHi; ctx.fill();
    ctx.strokeStyle = stroke; ctx.lineWidth = 0.8; ctx.stroke();
    ctx.strokeStyle = fillHi; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -25.2); ctx.lineTo(0, -20.5);
    ctx.moveTo(-2.6, -23.2); ctx.lineTo(2.6, -23.2);
    ctx.stroke();
  }

  const g = ctx.createLinearGradient(-15, -12, 15, 12);
  g.addColorStop(0, fillHi);
  g.addColorStop(0.45, fill);
  g.addColorStop(1, stroke);

  ctx.beginPath();
  ctx.moveTo(-14.8, 8.6);
  ctx.lineTo(-17.4, -6.2);
  ctx.lineTo(-8.2, 0.8);
  ctx.lineTo(0, -11.5);
  ctx.lineTo(8.2, 0.8);
  ctx.lineTo(17.4, -6.2);
  ctx.lineTo(14.8, 8.6);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.3;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Diadema base cincelada
  canvasRoundRect(ctx, -15.4, 7.2, 30.8, 5.2, 2.4);
  const bandG = ctx.createLinearGradient(-15, 7, 15, 12);
  bandG.addColorStop(0, stroke);
  bandG.addColorStop(0.5, fill);
  bandG.addColorStop(1, stroke);
  ctx.fillStyle = bandG;
  ctx.fill();
  ctx.strokeStyle = fillHi;
  ctx.lineWidth = 0.85;
  ctx.stroke();

  // Perlas en las puntas + gemas engastadas en el aro
  [[-17.4, -6.2], [0, -11.5], [17.4, -6.2]].forEach(([px, py]) => {
    ctx.beginPath(); ctx.arc(px, py, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFDF7'; ctx.fill();
    ctx.strokeStyle = stroke; ctx.lineWidth = 0.7; ctx.stroke();
  });
  ctx.beginPath(); ctx.arc(0, 3.2, 2.5, 0, Math.PI * 2); ctx.fillStyle = gem1; ctx.fill();
  ctx.strokeStyle = fillHi; ctx.lineWidth = 0.6; ctx.stroke();
  ctx.beginPath(); ctx.arc(-8.6, 4.4, 1.8, 0, Math.PI * 2); ctx.fillStyle = gem2; ctx.fill();
  ctx.beginPath(); ctx.arc(8.6, 4.4, 1.8, 0, Math.PI * 2); ctx.fillStyle = '#10B981'; ctx.fill();
  ctx.restore();
}

// Escudo heráldico medieval (Heater Shield) para las Casas de Claim
function traceHeraldicShield(ctx, cx, topY, w, h) {
  const hw = w / 2;
  ctx.beginPath();
  ctx.moveTo(cx - hw, topY + 6);
  ctx.quadraticCurveTo(cx - hw, topY, cx - hw + 6, topY);
  ctx.lineTo(cx + hw - 6, topY);
  ctx.quadraticCurveTo(cx + hw, topY, cx + hw, topY + 6);
  ctx.lineTo(cx + hw, topY + h * 0.44);
  ctx.bezierCurveTo(cx + hw, topY + h * 0.76, cx + hw * 0.42, topY + h * 0.92, cx, topY + h);
  ctx.bezierCurveTo(cx - hw * 0.42, topY + h * 0.92, cx - hw, topY + h * 0.76, cx - hw, topY + h * 0.44);
  ctx.closePath();
}

// Dibuja un blasón heráldico medieval único (Flor de Lis, Espadas, Torre, Sol, Cáliz o Llave Real) sin iniciales!
function drawHeraldicChargeIcon(ctx, cx, cy, r, sigilIdx = 0, inkCol = '#FFF8E7') {
  const kind = ((sigilIdx % 6) + 6) % 6;
  ctx.save();
  ctx.translate(cx, cy);
  const s = r / 18;
  ctx.scale(s, s);
  ctx.fillStyle = inkCol;
  ctx.strokeStyle = inkCol;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (kind === 0) {
    // Flor de Lis Real
    ctx.beginPath();
    ctx.moveTo(0, -14); ctx.quadraticCurveTo(5.5, -5, 2.5, 4); ctx.lineTo(-2.5, 4); ctx.quadraticCurveTo(-5.5, -5, 0, -14); ctx.closePath(); ctx.fill();
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.moveTo(dir * 2, 3);
      ctx.bezierCurveTo(dir * 13, -10, dir * 16, 4, dir * 7, 7);
      ctx.quadraticCurveTo(dir * 10, 2, dir * 2, 5);
      ctx.closePath(); ctx.fill();
    });
    canvasRoundRect(ctx, -7, 4, 14, 3, 1.5); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-4, 12); ctx.quadraticCurveTo(0, 7, 4, 12); ctx.lineTo(0, 14.5); ctx.closePath(); ctx.fill();
  } else if (kind === 1) {
    // Espadas Cruzadas de Caballero
    [-1, 1].forEach((dir) => {
      ctx.save(); ctx.rotate(dir * 0.72);
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(2.4, -8); ctx.lineTo(2, 6); ctx.lineTo(-2, 6); ctx.lineTo(-2.4, -8); ctx.closePath(); ctx.fill();
      ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-6, 5.5); ctx.lineTo(6, 5.5); ctx.stroke();
      ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, 12.5); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 13.5, 2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
  } else if (kind === 2) {
    // Torreón Real Almenado
    ctx.beginPath();
    ctx.moveTo(-8, 12); ctx.lineTo(-6.5, -6); ctx.lineTo(-9, -6); ctx.lineTo(-9, -12.5);
    ctx.lineTo(-4.8, -12.5); ctx.lineTo(-4.8, -9.5); ctx.lineTo(-2, -9.5); ctx.lineTo(-2, -12.5);
    ctx.lineTo(2, -12.5); ctx.lineTo(2, -9.5); ctx.lineTo(4.8, -9.5); ctx.lineTo(4.8, -12.5);
    ctx.lineTo(9, -12.5); ctx.lineTo(9, -6); ctx.lineTo(6.5, -6); ctx.lineTo(8, 12); ctx.closePath();
    ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(0, 12, 3.6, Math.PI, 0); ctx.fill();
    ctx.fillRect(-1.5, -3, 3, 5);
    ctx.restore();
  } else if (kind === 3) {
    // Sol Heráldico de 8 Puntas
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.rotate((i / 8) * Math.PI * 2);
      ctx.beginPath(); ctx.moveTo(-2.3, -5); ctx.lineTo(0, i % 2 === 0 ? -14.5 : -11.5); ctx.lineTo(2.3, -5); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 4) {
    // Cáliz Real de la Corte
    ctx.beginPath();
    ctx.moveTo(-9, -11); ctx.lineTo(9, -11); ctx.quadraticCurveTo(9, 1, 0, 2.5); ctx.quadraticCurveTo(-9, 1, -9, -11); ctx.closePath(); ctx.fill();
    ctx.fillRect(-1.8, 2, 3.6, 8);
    ctx.beginPath(); ctx.moveTo(-6.5, 12); ctx.quadraticCurveTo(0, 8.5, 6.5, 12); ctx.lineTo(6.5, 13.5); ctx.lineTo(-6.5, 13.5); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -14, 2.1, 0, Math.PI * 2); ctx.fill();
  } else {
    // Llave Real del Trono
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(0, -7.5, 5.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(0, 13); ctx.moveTo(0, 7); ctx.lineTo(5.5, 7); ctx.moveTo(0, 11.5); ctx.lineTo(4.5, 11.5); ctx.stroke();
  }
  ctx.restore();
}

function drawClaimHouseShield(ctx, cx, cy, size, playerName, { isKing = false, isDark = false, sigilIdx = null } = {}) {
  const prof = getPlayerProfile(playerName);
  const pCol = prof.color || '#1D4ED8';
  const w = size;
  const h = size * 1.14;
  const topY = cy - h / 2;

  let autoSigil = 0;
  if (typeof sigilIdx === 'number') {
    autoSigil = sigilIdx;
  } else {
    const nm = normName(playerName || '');
    let hv = 17;
    for (let i = 0; i < nm.length; i++) hv = (hv * 31 + nm.charCodeAt(i)) >>> 0;
    autoSigil = isKing ? (hv % 3) : (3 + (hv % 3));
  }

  ctx.save();
  traceHeraldicShield(ctx, cx, topY, w, h);
  const bg = ctx.createLinearGradient(cx - w / 2, topY, cx + w / 2, topY + h);
  bg.addColorStop(0, pCol);
  bg.addColorStop(1, '#0F172A');
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.clip();

  // División heráldica sutil y reflejo metálico
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.fillRect(cx, topY, w / 2, h);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.65, topY + h * 0.72);
  ctx.lineTo(cx + w * 0.65, topY + h * 0.14);
  ctx.lineTo(cx + w * 0.65, topY + h * 0.34);
  ctx.lineTo(cx - w * 0.65, topY + h * 0.92);
  ctx.closePath();
  ctx.fill();

  // Blasón heráldico real en oro marfil (CERO iniciales SE/JU!)
  drawHeraldicChargeIcon(ctx, cx, cy - 1, size * 0.36, autoSigil, isKing ? '#FEF3C7' : '#F8FAFC');
  ctx.restore();

  ctx.save();
  traceHeraldicShield(ctx, cx, topY, w, h);
  ctx.strokeStyle = isKing ? '#D97706' : (isDark ? 'rgba(226,192,120,0.52)' : '#574A38');
  ctx.lineWidth = isKing ? 2.5 : 1.6;
  ctx.stroke();

  if (isKing) {
    canvasDrawRoyalCrown(ctx, cx, topY - 10, Math.round(size * 0.42), {
      fill: '#F59E0B', fillHi: '#FEF08A', stroke: '#92400E',
    });
  }
  ctx.restore();
}

// Sello de Lacre 3D esculpido con cintas de seda
function drawRoyalWaxSeal(ctx, cx, cy, r = 42, labelTop = '3/5', labelBot = 'REX', { c0 = '#DC2626', c1 = '#991B1B', c2 = '#5B0D11', ribbon = '#7F1D1D', inner = '#88131A' } = {}) {
  ctx.save();
  ctx.save();
  ctx.translate(cx, cy);
  [[-11, 0.22], [11, -0.22]].forEach(([ox, rot]) => {
    ctx.save();
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(ox - 9, r * 0.44);
    ctx.lineTo(ox + 9, r * 0.44);
    ctx.lineTo(ox + 11, r * 1.38);
    ctx.lineTo(ox, r * 1.18);
    ctx.lineTo(ox - 11, r * 1.38);
    ctx.closePath();
    ctx.fillStyle = ribbon;
    ctx.fill();
    ctx.strokeStyle = 'rgba(253,224,71,0.45)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  });
  ctx.restore();

  ctx.shadowColor = 'rgba(20, 8, 8, 0.34)';
  ctx.shadowBlur = 13;
  ctx.shadowOffsetY = 5;
  ctx.beginPath();
  const pts = 48;
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const wobble = Math.sin(a * 7 + 0.5) * 2.2 + Math.cos(a * 11 + 1.2) * 1.4 + Math.sin(a * 3) * 1.2;
    const rr = r + wobble;
    const px = cx + Math.cos(a) * rr;
    const py = cy + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  const wGrad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r * 1.1);
  wGrad.addColorStop(0, c0);
  wGrad.addColorStop(0.55, c1);
  wGrad.addColorStop(1, c2);
  ctx.fillStyle = wGrad;
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2);
  ctx.fillStyle = inner; ctx.fill();
  ctx.strokeStyle = 'rgba(254,240,138,0.34)'; ctx.lineWidth = 2; ctx.stroke();

  ctx.beginPath(); ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(15,4,8,0.42)'; ctx.lineWidth = 1.3; ctx.stroke();

  ctx.beginPath(); ctx.arc(cx, cy, r * 0.88, Math.PI * 1.12, Math.PI * 1.48);
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2.8; ctx.lineCap = 'round'; ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 17px ${SHARE_ROYAL_DISPLAY_FONT}`;
  ctx.fillStyle = '#FDE68A';
  ctx.fillText(labelTop, cx, cy - 6);
  ctx.font = '800 8.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(254,240,138,0.88)';
  ctx.fillText(labelBot, cx, cy + 12);
  ctx.restore();
}

// Gema facetada de alta joyería con destello opcional en Canvas 2D
function canvasDrawFacetedGem(ctx, cx, cy, r = 18, type = 'sapphire', { customHex = '', sparkle = false } = {}) {
  const specs = {
    emerald:  { c0: '#D1FAE5', c1: '#10B981', c2: '#064E3B', stroke: '#6EE7B7', shape: 'oct' },
    sapphire: { c0: '#E0F2FE', c1: '#2563EB', c2: '#172554', stroke: '#93C5FD', shape: 'cushion' },
    ruby:     { c0: '#FFE4E6', c1: '#DC2626', c2: '#7F1D1D', stroke: '#FDA4AF', shape: 'diamond' },
    diamond:  { c0: '#FFFFFF', c1: '#E2E8F0', c2: '#64748B', stroke: '#FFFFFF', shape: 'brilliant' },
    onyx:     { c0: '#CBD5E1', c1: '#334155', c2: '#090D16', stroke: '#E2E8F0', shape: 'oct' },
    pearl:    { c0: '#FFF1F2', c1: '#F472B6', c2: '#831843', stroke: '#FBCFE8', shape: 'sphere' },
    gold:     { c0: '#FEF9C3', c1: '#F59E0B', c2: '#92400E', stroke: '#FDE047', shape: 'brilliant' },
  };
  const sp = customHex
    ? { c0: '#FFFFFF', c1: customHex, c2: '#0F172A', stroke: '#FDE68A', shape: 'oct' }
    : (specs[type] || specs.sapphire);

  ctx.save();
  ctx.translate(cx, cy);
  if (sp.shape === 'sphere') {
    const g = ctx.createRadialGradient(-r * 0.34, -r * 0.34, r * 0.08, 0, 0, r);
    g.addColorStop(0, sp.c0); g.addColorStop(0.55, sp.c1); g.addColorStop(1, sp.c2);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = sp.stroke; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-r * 0.32, -r * 0.34, r * 0.25, r * 0.14, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.84)'; ctx.fill();
  } else {
    const poly = (pts) => {
      ctx.beginPath();
      pts.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x * r, y * r); else ctx.lineTo(x * r, y * r); });
      ctx.closePath();
    };
    let outer;
    if (sp.shape === 'oct') {
      outer = [[-0.52, -0.96], [0.52, -0.96], [0.96, -0.52], [0.96, 0.52], [0.52, 0.96], [-0.52, 0.96], [-0.96, 0.52], [-0.96, -0.52]];
    } else if (sp.shape === 'diamond') {
      outer = [[0, -1.04], [0.88, -0.10], [0, 1.04], [-0.88, -0.10]];
    } else if (sp.shape === 'brilliant') {
      outer = [[-0.56, -0.84], [0.56, -0.84], [1.0, -0.22], [0, 0.98], [-1.0, -0.22]];
    } else {
      outer = [[-0.68, -0.92], [0.68, -0.92], [0.94, -0.55], [0.94, 0.55], [0.68, 0.92], [-0.68, 0.92], [-0.94, 0.55], [-0.94, -0.55]];
    }
    const g = ctx.createLinearGradient(-r, -r, r, r);
    g.addColorStop(0, sp.c0); g.addColorStop(0.40, sp.c1); g.addColorStop(1, sp.c2);
    poly(outer);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = sp.stroke; ctx.lineWidth = 1.3; ctx.lineJoin = 'round'; ctx.stroke();

    const inner = outer.map(([x, y]) => [x * 0.52, y * 0.52]);
    poly(inner);
    ctx.fillStyle = 'rgba(255,255,255,0.24)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.50)'; ctx.lineWidth = 0.85; ctx.stroke();

    ctx.strokeStyle = 'rgba(255,255,255,0.36)';
    ctx.lineWidth = 0.8;
    for (let i = 0; i < outer.length; i++) {
      ctx.beginPath(); ctx.moveTo(outer[i][0] * r, outer[i][1] * r); ctx.lineTo(inner[i][0] * r, inner[i][1] * r); ctx.stroke();
    }
  }

  if (sparkle) {
    // Destello de 4 puntas en la arista superior izquierda
    const sx = -r * 0.42, sy = -r * 0.46, sr = Math.max(5, r * 0.34);
    ctx.beginPath();
    ctx.moveTo(sx, sy - sr); ctx.quadraticCurveTo(sx, sy, sx + sr, sy);
    ctx.quadraticCurveTo(sx, sy, sx, sy + sr); ctx.quadraticCurveTo(sx, sy, sx - sr, sy);
    ctx.quadraticCurveTo(sx, sy, sx, sy - sr);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
  }
  ctx.restore();
}

// =========================================================================
// CLAIM — LAS 5 BANDERAS MEDIEVALES TEMATIZADAS POR RAZA (ESTILO ESTANDARTE)
// =========================================================================
const CLAIM_FACTIONS_META = [
  { id: 'goblins',      name: 'Goblins',     power: 'Horda numerosa',  col: '#15803D', mid: '#166534', hi: '#4ADE80', deep: '#062111' },
  { id: 'knights',      name: 'Caballeros',  power: 'Vencen Goblins',  col: '#B91C1C', mid: '#991B1B', hi: '#FCA5A5', deep: '#2D090E' },
  { id: 'undead',       name: 'No Muertos',  power: 'Puntos Fase I',   col: '#6B21A8', mid: '#4C1D95', hi: '#D8B4FE', deep: '#160726' },
  { id: 'dwarves',      name: 'Enanos',      power: 'Van al perdedor', col: '#B45309', mid: '#92400E', hi: '#FCD34D', deep: '#291506' },
  { id: 'doppelganger', name: 'Dobles',      power: 'Copian palo',     col: '#1D4ED8', mid: '#1E40AF', hi: '#93C5FD', deep: '#0A1638' },
];

function parseClaimVictoryInfo(match) {
  const raw = String(match?.meta?.winType || match?.extraLabel || '').trim();
  const low = raw.toLowerCase();
  const validIds = CLAIM_FACTIONS_META.map((f) => f.id);
  const chosenFactions = Array.isArray(match?.meta?.claimFactions)
    ? [...new Set(match.meta.claimFactions)].filter((id) => validIds.includes(id))
    : [];
  const hasExplicitFactions = chosenFactions.length > 0;
  const chosenNames = CLAIM_FACTIONS_META.filter((f) => chosenFactions.includes(f.id)).map((f) => f.name);

  if (/5\s*facc/i.test(low) || chosenFactions.length === 5) {
    return { raw: raw || '5 facciones', count: 5, isTiebreak: false, chosenFactions, hasExplicitFactions, chosenNames, waxTop: '5/5', waxBot: 'UNÁNIME', stampTop: 'TRONO UNÁNIME', stampBot: '5 DE 5 FACCIONES' };
  }
  if (/4\s*facc/i.test(low) || chosenFactions.length === 4) {
    return { raw: raw || '4 facciones', count: 4, isTiebreak: false, chosenFactions, hasExplicitFactions, chosenNames, waxTop: '4/5', waxBot: 'CORONA', stampTop: 'CORONA RATIFICADA', stampBot: '4 DE 5 FACCIONES' };
  }
  if (/desemp/i.test(low)) {
    return { raw: raw || 'Desempate', count: 2, isTiebreak: true, chosenFactions, hasExplicitFactions, chosenNames, waxTop: '2–2', waxBot: 'CARTA', stampTop: 'DESEMPATE REAL', stampBot: 'CARTA MAYOR DECIDE' };
  }
  if (/3\s*facc/i.test(low) || chosenFactions.length === 3 || !raw) {
    return { raw: raw || '3 facciones', count: 3, isTiebreak: false, chosenFactions, hasExplicitFactions, chosenNames, waxTop: '3/5', waxBot: 'REX', stampTop: 'CORONA OTORGADA', stampBot: '3 DE 5 FACCIONES' };
  }
  return { raw, count: Math.max(1, chosenFactions.length || 3), isTiebreak: false, chosenFactions, hasExplicitFactions, chosenNames, waxTop: 'REX', waxBot: 'CLAIM', stampTop: 'CORONA OTORGADA', stampBot: raw.toUpperCase() };
}

function canvasDrawClaimFactionEmblem(ctx, cx, cy, r, factionId, inkCol = '#FFFDF7') {
  ctx.save();
  ctx.translate(cx, cy);
  const s = r / 24;
  ctx.scale(s, s);
  ctx.strokeStyle = inkCol;
  ctx.fillStyle = inkCol;
  ctx.lineWidth = 2.1;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (factionId === 'goblins') {
    // Cabeza de goblin con orejas largas puntiagudas y dagas cruzadas detrás
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.beginPath(); ctx.moveTo(-15, -14); ctx.lineTo(15, 14); ctx.moveTo(15, -14); ctx.lineTo(-15, 14); ctx.stroke();
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(-19, -5); ctx.lineTo(-9, -2); ctx.quadraticCurveTo(-8, -12, 0, -12);
    ctx.quadraticCurveTo(8, -12, 9, -2); ctx.lineTo(19, -5); ctx.lineTo(10, 4);
    ctx.quadraticCurveTo(8, 13, 0, 14); ctx.quadraticCurveTo(-8, 13, -10, 4);
    ctx.closePath();
    ctx.globalAlpha = 0.28; ctx.fill(); ctx.globalAlpha = 1; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, -1); ctx.lineTo(-2, 1.6); ctx.moveTo(6, -1); ctx.lineTo(2, 1.6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-5, 7); ctx.lineTo(-2, 5); ctx.lineTo(0, 7.8); ctx.lineTo(2, 5); ctx.lineTo(5, 7); ctx.stroke();
  } else if (factionId === 'knights') {
    // Yelmo de caballero con penacho y cruz heráldica
    ctx.beginPath();
    ctx.moveTo(-5, -14); ctx.quadraticCurveTo(0, -21, 7, -14);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-11, -3); ctx.quadraticCurveTo(-11, -14, 0, -14); ctx.quadraticCurveTo(11, -14, 11, -3);
    ctx.lineTo(10, 11); ctx.lineTo(0, 15.5); ctx.lineTo(-10, 11); ctx.closePath();
    ctx.globalAlpha = 0.26; ctx.fill(); ctx.globalAlpha = 1; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-7.5, -2); ctx.lineTo(7.5, -2); ctx.moveTo(0, -10); ctx.lineTo(0, 11.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-5, 5); ctx.lineTo(5, 5); ctx.stroke();
  } else if (factionId === 'undead') {
    // Calavera coronada con llamas espectrales
    ctx.beginPath();
    ctx.moveTo(-7, -11); ctx.lineTo(-5, -17); ctx.lineTo(-1, -13); ctx.lineTo(0, -18); ctx.lineTo(1, -13); ctx.lineTo(5, -17); ctx.lineTo(7, -11);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -1, 11, Math.PI * 0.85, Math.PI * 2.15);
    ctx.lineTo(7, 12); ctx.lineTo(-7, 12); ctx.closePath();
    ctx.globalAlpha = 0.26; ctx.fill(); ctx.globalAlpha = 1; ctx.stroke();
    ctx.beginPath(); ctx.arc(-4.2, -1, 2.6, 0, Math.PI * 2); ctx.arc(4.2, -1, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-3, 7.5); ctx.lineTo(-3, 12); ctx.moveTo(0, 7.5); ctx.lineTo(0, 12); ctx.moveTo(3, 7.5); ctx.lineTo(3, 12); ctx.stroke();
  } else if (factionId === 'dwarves') {
    // Martillo de guerra y forja enano (cabezal macizo biselado + remate + mango con pomo)
    ctx.beginPath();
    ctx.rect(-2.4, -3, 4.8, 17.5);
    ctx.globalAlpha = 0.28; ctx.fill(); ctx.globalAlpha = 1; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-4.8, 14.5); ctx.lineTo(4.8, 14.5); ctx.lineTo(3.2, 17.8); ctx.lineTo(-3.2, 17.8); ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-4.5, -14.2); ctx.lineTo(0, -18.2); ctx.lineTo(4.5, -14.2); ctx.closePath();
    ctx.globalAlpha = 0.35; ctx.fill(); ctx.globalAlpha = 1; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-12.5, -14.2); ctx.lineTo(12.5, -14.2);
    ctx.lineTo(16, -11.2); ctx.lineTo(16, -4.4); ctx.lineTo(12.5, -1.4);
    ctx.lineTo(-12.5, -1.4); ctx.lineTo(-16, -4.4); ctx.lineTo(-16, -11.2);
    ctx.closePath();
    ctx.globalAlpha = 0.30; ctx.fill(); ctx.globalAlpha = 1; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-10.5, -14); ctx.lineTo(-10.5, -1.6);
    ctx.moveTo(10.5, -14); ctx.lineTo(10.5, -1.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -11.4); ctx.lineTo(3.6, -7.8); ctx.lineTo(0, -4.2); ctx.lineTo(-3.6, -7.8); ctx.closePath();
    ctx.fill();
  } else {
    // Dobles: dos máscaras gemelas espejadas con eje arcano
    ctx.beginPath(); ctx.ellipse(-5.8, -1, 8.2, 11.2, -0.14, 0, Math.PI * 2);
    ctx.globalAlpha = 0.28; ctx.fill(); ctx.globalAlpha = 1; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(5.8, 1, 8.2, 11.2, 0.14, 0, Math.PI * 2);
    ctx.globalAlpha = 0.14; ctx.fill(); ctx.globalAlpha = 1; ctx.stroke();
    ctx.beginPath(); ctx.arc(-7.2, -3, 1.5, 0, Math.PI * 2); ctx.arc(7.2, -1, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-8.5, 3.5); ctx.quadraticCurveTo(-5.8, 6.2, -3.2, 3.5); ctx.moveTo(3.2, 5.5); ctx.quadraticCurveTo(5.8, 2.8, 8.5, 5.5); ctx.stroke();
  }
  ctx.restore();
}

// Traza una bandera medieval vertical en cola de golondrina (swallowtail gonfalon) tematizada por raza
function traceFactionBannerShape(ctx, cx, topY, w, h, factionId) {
  const lx = cx - w / 2;
  const rx = cx + w / 2;
  const botY = topY + h;
  const notchY = botY - 26;

  ctx.beginPath();
  ctx.moveTo(lx, topY);
  ctx.lineTo(rx, topY);

  if (factionId === 'goblins') {
    // Bordes rústicos ligeramente mordidos/irregulares + escote en V desgarrado
    ctx.lineTo(rx, topY + h * 0.28);
    ctx.lineTo(rx - 4, topY + h * 0.34);
    ctx.lineTo(rx, topY + h * 0.40);
    ctx.lineTo(rx, botY - 4);
    ctx.lineTo(cx + 12, notchY + 8);
    ctx.lineTo(cx + 4, notchY + 13);
    ctx.lineTo(cx, notchY - 2);
    ctx.lineTo(cx - 10, notchY + 10);
    ctx.lineTo(lx, botY);
    ctx.lineTo(lx, topY + h * 0.68);
    ctx.lineTo(lx + 4, topY + h * 0.62);
    ctx.lineTo(lx, topY + h * 0.56);
  } else if (factionId === 'undead') {
    // Estandarte raído y carcomido en el borde inferior con jirones espectrales
    ctx.lineTo(rx, topY + h * 0.52);
    ctx.lineTo(rx - 5, topY + h * 0.60);
    ctx.lineTo(rx - 1, topY + h * 0.67);
    ctx.lineTo(rx, botY - 2);
    ctx.lineTo(rx - 14, botY - 16);
    ctx.lineTo(rx - 20, botY - 6);
    ctx.lineTo(cx, notchY - 4);
    ctx.lineTo(lx + 22, botY - 7);
    ctx.lineTo(lx + 15, botY - 17);
    ctx.lineTo(lx, botY);
    ctx.lineTo(lx + 4, topY + h * 0.72);
    ctx.lineTo(lx, topY + h * 0.62);
  } else {
    // Silueta clásica impecable de estandarte medieval en cola de golondrina (como la referencia!)
    ctx.lineTo(rx, botY);
    ctx.lineTo(cx, notchY);
    ctx.lineTo(lx, botY);
  }
  ctx.closePath();
}

// Friso de las 5 Banderas Medievales Tematizadas de Claim (colgadas de travesaños dorados con cordel)
function drawClaimFactionBannersFrieze(ctx, x, y, w, h, claimInfo, { isDark = false } = {}) {
  ctx.save();
  ctx.fillStyle = isDark ? '#0B0912' : '#191413';
  ctx.fillRect(x, y, w, h);

  drawEditorialPaperGrain(ctx, x, y, w, h, true);
  const glow = ctx.createRadialGradient(x + w / 2, y + h * 0.44, 24, x + w / 2, y + h * 0.44, w * 0.56);
  glow.addColorStop(0, 'rgba(217,119,6,0.18)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x, y, w, h);

  ctx.strokeStyle = '#C9A45C';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(201,164,92,0.34)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);

  // Plaqueta superior centrada del Consejo
  const rodBanner = claimInfo.hasExplicitFactions
    ? `CONSEJO REAL · ${claimInfo.chosenFactions.length} DE 5 RAZAS LEALES`
    : (claimInfo.isTiebreak ? 'CONSEJO DE LAS CINCO RAZAS · DESEMPATE' : `CONSEJO DE LAS CINCO RAZAS · MAYORÍA ${claimInfo.count}/5`);
  ctx.save();
  ctx.font = '800 10.5px "IBM Plex Mono", monospace';
  const rbW = Math.ceil(ctx.measureText(rodBanner).width) + 30;
  ctx.strokeStyle = 'rgba(201,164,92,0.44)';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(x + 28, y + 26); ctx.lineTo(x + w - 28, y + 26); ctx.stroke();
  canvasRoundRect(ctx, x + w / 2 - rbW / 2, y + 14, rbW, 24, 6);
  ctx.fillStyle = '#191413'; ctx.fill();
  ctx.strokeStyle = '#C9A45C'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FDE68A';
  ctx.fillText(rodBanner, x + w / 2, y + 26.5);
  ctx.restore();

  const colW = (w - 44) / 5;
  const bW = 104;
  const bH = 166;
  const hookY = y + 54;
  const barY = hookY + 20;
  const clothTop = barY + 2;

  CLAIM_FACTIONS_META.forEach((fac, idx) => {
    const cx = x + 22 + (idx + 0.5) * colW;
    const isExplicitSworn = claimInfo.hasExplicitFactions && claimInfo.chosenFactions.includes(fac.id);
    const isLit = !claimInfo.hasExplicitFactions || isExplicitSworn;
    const barHalf = bW / 2 + 12;

    // 1) Cordel triangular /\ + remate superior dorado (idéntico al estandarte de referencia!)
    ctx.save();
    ctx.strokeStyle = isLit ? 'rgba(230,200,130,0.72)' : 'rgba(148,163,184,0.28)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(cx - barHalf + 6, barY);
    ctx.lineTo(cx, hookY);
    ctx.lineTo(cx + barHalf - 6, barY);
    ctx.stroke();

    // Esfera dorada en el vértice superior del cordel
    ctx.beginPath(); ctx.arc(cx, hookY, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = isLit ? '#FDE68A' : '#475569'; ctx.fill();
    ctx.strokeStyle = isLit ? '#92400E' : '#1E293B'; ctx.lineWidth = 1; ctx.stroke();

    // 2) Paño vertical en cola de golondrina con caída realista de tela + sombra
    if (isLit) {
      ctx.shadowColor = fac.col + (isExplicitSworn ? '88' : '44');
      ctx.shadowBlur = isExplicitSworn ? 20 : 12;
      ctx.shadowOffsetY = 6;
    }
    traceFactionBannerShape(ctx, cx, clothTop, bW, bH, fac.id);
    const fg = ctx.createLinearGradient(cx - bW / 2, clothTop, cx + bW / 2, clothTop + bH);
    if (isLit) {
      fg.addColorStop(0, fac.col);
      fg.addColorStop(0.55, fac.mid);
      fg.addColorStop(1, fac.deep);
    } else {
      fg.addColorStop(0, '#272322');
      fg.addColorStop(1, '#141212');
    }
    ctx.fillStyle = fg;
    ctx.fill();
    ctx.restore();

    // 3) AMBIENTACIÓN ARTESANAL EXCLUSIVA DENTRO DE CADA BANDERA!
    ctx.save();
    traceFactionBannerShape(ctx, cx, clothTop, bW, bH, fac.id);
    ctx.clip();

    // Pliegues verticales suaves de tela en todas las banderas (da volumen físico!)
    const foldG = ctx.createLinearGradient(cx - bW / 2, clothTop, cx + bW / 2, clothTop);
    foldG.addColorStop(0, 'rgba(0,0,0,0.26)');
    foldG.addColorStop(0.18, 'rgba(255,255,255,0.08)');
    foldG.addColorStop(0.38, 'rgba(0,0,0,0.10)');
    foldG.addColorStop(0.62, 'rgba(255,255,255,0.09)');
    foldG.addColorStop(0.84, 'rgba(0,0,0,0.12)');
    foldG.addColorStop(1, 'rgba(0,0,0,0.28)');
    ctx.fillStyle = foldG;
    ctx.fillRect(cx - bW / 2, clothTop, bW, bH);

    // Sombra bajo el travesaño superior
    const topSh = ctx.createLinearGradient(cx, clothTop, cx, clothTop + 18);
    topSh.addColorStop(0, 'rgba(0,0,0,0.42)');
    topSh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = topSh;
    ctx.fillRect(cx - bW / 2, clothTop, bW, 18);

    const decoAlpha = isLit ? 1 : 0.28;
    ctx.globalAlpha = decoAlpha;

    if (fac.id === 'goblins') {
      // Estilo Goblin: parche cosido en la esquina inferior + costuras en X + arañazos diagonales
      ctx.fillStyle = isLit ? 'rgba(6,33,17,0.45)' : 'rgba(255,255,255,0.04)';
      ctx.fillRect(cx + 12, clothTop + 18, 30, 24);
      ctx.strokeStyle = isLit ? '#86EFAC' : '#64748B';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.strokeRect(cx + 12, clothTop + 18, 30, 24);
      ctx.setLineDash([]);
      // Marcas de garra rústicas
      ctx.strokeStyle = 'rgba(0,0,0,0.42)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - 38, clothTop + 114); ctx.lineTo(cx - 12, clothTop + 132);
      ctx.moveTo(cx - 40, clothTop + 122); ctx.lineTo(cx - 16, clothTop + 138);
      ctx.stroke();
    } else if (fac.id === 'knights') {
      // Estilo Caballeros: galones dorados verticales, cruz heráldica sutil y galón inferior
      ctx.strokeStyle = isLit ? '#FDE68A' : '#78716C';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - bW / 2 + 8, clothTop + 6); ctx.lineTo(cx - bW / 2 + 8, clothTop + bH - 12);
      ctx.moveTo(cx + bW / 2 - 8, clothTop + 6); ctx.lineTo(cx + bW / 2 - 8, clothTop + bH - 12);
      ctx.stroke();
      ctx.fillStyle = isLit ? 'rgba(253,224,71,0.16)' : 'rgba(255,255,255,0.03)';
      ctx.fillRect(cx - 7, clothTop, 14, bH);
      ctx.fillRect(cx - bW / 2, clothTop + 70, bW, 14);
    } else if (fac.id === 'undead') {
      // Estilo No Muertos: telarañas en esquinas superiores + bruma violácea fantasmal abajo
      ctx.strokeStyle = isLit ? 'rgba(216,180,254,0.42)' : 'rgba(148,163,184,0.22)';
      ctx.lineWidth = 0.9;
      // Telaraña izquierda
      for (let a = 0; a <= 4; a++) {
        const ang = (a / 4) * (Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(cx - bW / 2, clothTop);
        ctx.lineTo(cx - bW / 2 + Math.cos(ang) * 34, clothTop + Math.sin(ang) * 34);
        ctx.stroke();
      }
      [14, 24].forEach((rr) => {
        ctx.beginPath(); ctx.arc(cx - bW / 2, clothTop, rr, 0, Math.PI / 2); ctx.stroke();
      });
      // Niebla espectral inferior
      const mistG = ctx.createLinearGradient(cx, clothTop + bH - 52, cx, clothTop + bH);
      mistG.addColorStop(0, 'rgba(192,132,252,0)');
      mistG.addColorStop(1, isLit ? 'rgba(192,132,252,0.28)' : 'rgba(148,163,184,0.08)');
      ctx.fillStyle = mistG;
      ctx.fillRect(cx - bW / 2, clothTop + bH - 52, bW, 52);
    } else if (fac.id === 'dwarves') {
      // Estilo Enanos: franja metálica superior con remaches + greca rúnica geométrica en los laterales
      ctx.fillStyle = isLit ? 'rgba(251,191,36,0.22)' : 'rgba(255,255,255,0.04)';
      ctx.fillRect(cx - bW / 2, clothTop, bW, 20);
      ctx.strokeStyle = isLit ? '#FCD34D' : '#78716C';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(cx - bW / 2, clothTop + 20); ctx.lineTo(cx + bW / 2, clothTop + 20); ctx.stroke();
      // Remaches forjados
      [-34, -17, 17, 34].forEach((ox) => {
        ctx.beginPath(); ctx.arc(cx + ox, clothTop + 10, 2.1, 0, Math.PI * 2);
        ctx.fillStyle = isLit ? '#FEF08A' : '#64748B'; ctx.fill();
      });
      // Greca rúnica en zigzag vertical en ambos bordes
      ctx.strokeStyle = isLit ? 'rgba(252,211,77,0.58)' : 'rgba(148,163,184,0.22)';
      ctx.lineWidth = 1.25;
      [-bW / 2 + 9, bW / 2 - 9].forEach((gx) => {
        ctx.beginPath();
        for (let gy = clothTop + 26; gy < clothTop + bH - 22; gy += 14) {
          ctx.moveTo(gx - 3, gy); ctx.lineTo(gx + 3, gy + 7); ctx.lineTo(gx - 3, gy + 14);
        }
        ctx.stroke();
      });
    } else {
      // Estilo Dobles: partición vertical en espejo (mitad luminosa / mitad sombría) + reflejo diagonal
      ctx.fillStyle = isLit ? 'rgba(6,13,38,0.48)' : 'rgba(0,0,0,0.28)';
      ctx.fillRect(cx, clothTop, bW / 2, bH);
      ctx.strokeStyle = isLit ? 'rgba(147,197,253,0.62)' : 'rgba(148,163,184,0.22)';
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(cx, clothTop); ctx.lineTo(cx, clothTop + bH - 26); ctx.stroke();
      // Destellos espejados
      ctx.fillStyle = isLit ? 'rgba(224,242,254,0.55)' : 'rgba(148,163,184,0.18)';
      [[-28, 30], [28, 30], [-30, 122], [30, 122]].forEach(([dx, dy]) => {
        ctx.beginPath(); ctx.arc(cx + dx, clothTop + dy, 1.8, 0, Math.PI * 2); ctx.fill();
      });
    }
    ctx.restore();

    // 4) Borde exterior limpio de la bandera
    ctx.save();
    traceFactionBannerShape(ctx, cx, clothTop, bW, bH, fac.id);
    ctx.strokeStyle = isExplicitSworn ? '#FDE68A' : (isLit ? 'rgba(230,200,130,0.68)' : 'rgba(168,162,158,0.24)');
    ctx.lineWidth = isExplicitSworn ? 2.2 : (isLit ? 1.4 : 1.1);
    ctx.stroke();
    ctx.restore();

    // 5) Travesaño horizontal de latón/oro con puntas de lanza a ambos lados
    ctx.save();
    const rodG = ctx.createLinearGradient(cx - barHalf, barY - 3, cx + barHalf, barY + 3);
    if (isLit) {
      rodG.addColorStop(0, '#B45309'); rodG.addColorStop(0.5, '#FEF08A'); rodG.addColorStop(1, '#B45309');
    } else {
      rodG.addColorStop(0, '#334155'); rodG.addColorStop(0.5, '#64748B'); rodG.addColorStop(1, '#334155');
    }
    canvasRoundRect(ctx, cx - barHalf, barY - 2.6, barHalf * 2, 5.2, 2.6);
    ctx.fillStyle = rodG; ctx.fill();

    // Remates laterales (puntas de lanza)
    [-1, 1].forEach((dir) => {
      const tipBase = cx + dir * barHalf;
      ctx.beginPath();
      ctx.moveTo(tipBase, barY - 3.6);
      ctx.lineTo(tipBase + dir * 7.5, barY);
      ctx.lineTo(tipBase, barY + 3.6);
      ctx.closePath();
      ctx.fillStyle = isLit ? '#FDE68A' : '#64748B';
      ctx.fill();
    });
    ctx.restore();

    // 6) Estrella dorada en la parte superior del paño si la facción fue marcada como ganada
    if (isExplicitSworn) {
      canvasDrawRoundedStar(ctx, cx, clothTop + 21, 11.5, '#FDE047');
    }

    // 7) Emblema heráldico centrado en la bandera
    canvasDrawClaimFactionEmblem(ctx, cx, clothTop + 82, 25, fac.id, isLit ? '#FFFDF7' : 'rgba(168,162,158,0.38)');

    // 8) Nombre de la facción en Playfair Display elegante + estado debajo de las puntas de la bandera
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = `700 15px ${SHARE_ROYAL_DISPLAY_FONT}`;
    ctx.fillStyle = isLit ? '#FFFDF7' : 'rgba(214,211,209,0.44)';
    ctx.fillText(fac.name, cx, clothTop + bH + 22);

    ctx.font = '700 9.8px "IBM Plex Mono", monospace';
    ctx.fillStyle = isExplicitSworn ? '#FDE68A' : (isLit ? fac.hi : 'rgba(168,162,158,0.36)');
    const subLbl = isExplicitSworn
      ? '★ LEAL AL REY'
      : (claimInfo.hasExplicitFactions ? 'RIVAL' : fac.power.toUpperCase());
    ctx.fillText(subLbl, cx, clothTop + bH + 38);
    ctx.restore();
  });

  // Barra inferior de las 2 fases de Claim
  ctx.fillStyle = 'rgba(201,164,92,0.20)';
  ctx.fillRect(x + 28, y + h - 30, w - 56, 1);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '700 10.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(230,200,130,0.74)';
  ctx.fillText('FASE I · RECLUTAMIENTO (13 BAZAS)   ◆   FASE II · DUELO DE FACCIONES (13 BAZAS)', x + w / 2, y + h - 14);
  ctx.restore();
  ctx.restore();
}

// -------------------------------------------------------------------------
// CLAIM — MODO DECRETO (PERGAMINO ILUMINADO · BANDERAS TEMÁTICAS · CINZEL)
// -------------------------------------------------------------------------
function buildClaimDecreeCanvas(match, iconWhiteImg = null, theme = 'dark', assets = null) {
  const isDark = theme !== 'light';
  const { winner, rival, isTie, wPerf, rPerf } = extractDuelMatchSides(match);
  const claimInfo = parseClaimVictoryInfo(match);
  const dStr = formatDisplayDate(match.date, match.createdAtMs).toUpperCase();
  const hasNote = Boolean((match.notes || '').trim());

  const deskBg = isDark ? '#07050A' : '#CFC3AB';
  const parchBg = isDark ? '#14101A' : '#F4EBDA';
  const parchInner = isDark ? '#1B1523' : '#FAF4E6';
  const ink = isDark ? '#FAF5EB' : '#1E1512';
  const inkBody = isDark ? '#D6CFC4' : '#3A2D26';
  const inkMuted = isDark ? '#9B8F85' : '#6D5D50';
  const crimson = isDark ? '#FB7185' : '#8C1D24';
  const gold = isDark ? '#FBBF24' : '#9A6B1E';
  const ruleHard = isDark ? 'rgba(226,192,120,0.48)' : '#4A3728';
  const ruleSoft = isDark ? 'rgba(226,192,120,0.20)' : 'rgba(74,55,40,0.22)';

  const W = 1080;
  const fPad = 30;
  const fX = fPad, fW = W - fPad * 2;
  const padX = 76;
  const innerW = W - padX * 2; // 928

  const facListStr = claimInfo.hasExplicitFactions ? formatSpanishList(claimInfo.chosenNames) : '';
  const rNmCl = rival?.name || 'su rival';
  const chronicleTxt = isTie
    ? pickMatchLoreVariant(match, 'claim_tie', [
        `Tras las trece bazas de reclutamiento y el duelo final por el trono, ${winner.name} y ${rNmCl} igualan el favor de las cinco facciones, compartiendo la corona del reino.`,
        `Ni la astucia de la Fase I ni las intrigas del consejo rompen la balanza: ${winner.name} y ${rNmCl} dividen el reino en paz solemne.`,
      ])
    : (claimInfo.isTiebreak
        ? pickMatchLoreVariant(match, 'claim_tb', [
            `Tras una reñida igualdad en el consejo de las cinco razas${facListStr ? ` (${facListStr})` : ''}, ${winner.name} se impone a ${rNmCl} por carta mayor y reclama el trono vacante.`,
            `Dividido el consejo en dos mitades exactas, el voto supremo de la carta más alta inclina la corona hacia ${winner.name} frente a ${rNmCl}.`,
            `Con las cinco facciones en vilo hasta la última baza, el desempate real proclama soberano a ${winner.name} sobre ${rNmCl}.`,
          ])
        : (facListStr
            ? pickMatchLoreVariant(match, 'claim_fac', [
                `Tras el reclutamiento de la Fase I y el duelo decisivo de la Fase II, ${winner.name} conquista la lealtad de ${facListStr} frente a ${rNmCl}, alzándose con el trono.`,
                `Bajo los estandartes de ${facListStr}, el consejo aclama a ${winner.name} como legítimo heredero de la corona, dejando atrás las aspiraciones de ${rNmCl}.`,
                `Las intrigas de palacio culminan con el juramento de ${facListStr} en favor de ${winner.name}, que toma el cetro real tras doblegar a ${rNmCl}.`,
                `Entre pactos secretos y bazas decisivas, ${winner.name} reúne a ${facListStr} bajo su blasón y arrebata la sucesión a ${rNmCl}.`,
                `El heraldo anuncia la voluntad del reino: con el respaldo firme de ${facListStr}, ${winner.name} asciende al trono frente a ${rNmCl}.`,
              ])
            : pickMatchLoreVariant(match, 'claim_cnt', [
                `Tras el reclutamiento de la Fase I y el duelo decisivo de la Fase II, ${winner.name} conquista la lealtad de ${claimInfo.count} de las 5 facciones frente a ${rNmCl}, alzándose con el trono.`,
                `Con ${claimInfo.count} de las 5 razas jurando obediencia a su casa, ${winner.name} recibe la corona del reino y supera en el consejo a ${rNmCl}.`,
                `El consejo de las cinco razas dicta sentencia: ${winner.name} asegura ${claimInfo.count} mayorías decisivas frente a ${rNmCl} y toma posesión del trono.`,
                `Tras veintiséis bazas de astucia y engaño, ${winner.name} inclina ${claimInfo.count} de las 5 facciones a su favor y es coronado soberano ante ${rNmCl}.`,
              ])));

  const headerTop = 82;
  const crownY = headerTop + 62;
  const titleY = crownY + 54;
  const winnerNameY = titleY + 76;
  const chronTop = winnerNameY + 30;

  const tmpC = document.createElement('canvas').getContext('2d');
  tmpC.font = `italic 500 18.5px ${SHARE_ROYAL_SERIF_FONT}`;
  const chronLines = canvasWrapParagraph(tmpC, chronicleTxt, innerW - 44).slice(0, 3);
  const chronH = chronLines.length * 27 + 16;

  const friezeTop = chronTop + chronH + 16;
  const friezeH = 332;
  const housesTop = friezeTop + friezeH + 24;
  const housesH = 152;
  const noteTop = housesTop + housesH + 16;
  const noteH = hasNote ? 52 : 0;
  const waxRowTop = (hasNote ? (noteTop + noteH + 18) : (housesTop + housesH + 22));
  const waxRowH = 114;
  const footerY = waxRowTop + waxRowH + 40;
  const H = footerY + 78;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  ctx.fillStyle = deskBg;
  ctx.fillRect(0, 0, W, H);
  drawEditorialPaperGrain(ctx, 0, 0, W, H, isDark);

  ctx.save();
  ctx.shadowColor = isDark ? 'rgba(0,0,0,0.68)' : 'rgba(30,20,10,0.24)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 12;
  canvasRoundRect(ctx, fX, fPad, fW, H - fPad * 2, 10);
  ctx.fillStyle = parchBg;
  ctx.fill();
  ctx.restore();

  ctx.save();
  canvasRoundRect(ctx, fX, fPad, fW, H - fPad * 2, 10);
  ctx.clip();
  ctx.fillStyle = parchBg;
  ctx.fillRect(fX, fPad, fW, H - fPad * 2);
  const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.25, W / 2, H / 2, H * 0.65);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, isDark ? 'rgba(0,0,0,0.36)' : 'rgba(120,86,44,0.13)');
  ctx.fillStyle = vig;
  ctx.fillRect(fX, fPad, fW, H - fPad * 2);
  drawEditorialPaperGrain(ctx, fX, fPad, fW, H - fPad * 2, isDark);
  ctx.restore();

  const m1 = fPad + 14;
  const m2 = fPad + 21;
  ctx.save();
  ctx.strokeStyle = crimson; ctx.lineWidth = 2.4; ctx.strokeRect(m1, m1, W - m1 * 2, H - m1 * 2);
  ctx.strokeStyle = gold; ctx.lineWidth = 1.1; ctx.strokeRect(m2, m2, W - m2 * 2, H - m2 * 2);
  [[m2 + 12, m2 + 12], [W - m2 - 12, m2 + 12], [m2 + 12, H - m2 - 12], [W - m2 - 12, H - m2 - 12]].forEach(([qx, qy]) => {
    ctx.beginPath(); ctx.moveTo(qx, qy - 5.5); ctx.lineTo(qx + 5.5, qy); ctx.lineTo(qx, qy + 5.5); ctx.lineTo(qx - 5.5, qy); ctx.closePath();
    ctx.fillStyle = crimson; ctx.fill();
    ctx.strokeStyle = gold; ctx.lineWidth = 1; ctx.stroke();
  });
  ctx.restore();

  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.font = '800 11.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = crimson;
  ctx.fillText('EDICTO REAL DE LA CORONA · CLAIM', padX, headerTop);
  ctx.textAlign = 'right';
  ctx.fillStyle = inkMuted;
  ctx.fillText(`${dStr}${match.duration ? ` · ${match.duration} MIN` : ''}`, W - padX, headerTop);
  ctx.restore();

  ctx.fillStyle = ruleHard; ctx.fillRect(padX, headerTop + 16, innerW, 2);
  ctx.fillStyle = ruleSoft; ctx.fillRect(padX, headerTop + 21, innerW, 1);

  ctx.strokeStyle = gold; ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(padX + 80, crownY); ctx.lineTo(W / 2 - 44, crownY);
  ctx.moveTo(W / 2 + 44, crownY); ctx.lineTo(W - padX - 80, crownY);
  ctx.stroke();
  canvasDrawRoyalCrown(ctx, W / 2, crownY - 2, 42, { imperial: true });

  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '800 12.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = crimson;
  ctx.fillText('PROCLAMA DE SUCESIÓN AL TRONO', W / 2, titleY - 12);

  ctx.font = `italic 500 16.5px ${SHARE_ROYAL_SERIF_FONT}`;
  ctx.fillStyle = inkMuted;
  ctx.fillText(isTie ? '«Corona compartida por voluntad del Consejo»' : '«El Rey ha muerto · Larga vida al nuevo Soberano»', W / 2, titleY + 14);

  const champDisp = isTie ? `${winner.name} & ${rival?.name || ''}` : winner.name;
  canvasFitRoyalText(ctx, champDisp, 700, 66, 36, SHARE_ROYAL_DISPLAY_FONT, innerW - 120);
  ctx.fillStyle = ink;
  const cw = ctx.measureText(champDisp).width;
  ctx.fillText(champDisp, W / 2, winnerNameY);

  const sideSpan = Math.min(180, Math.max(24, (innerW - cw - 52) / 2));
  if (sideSpan > 26) {
    ctx.strokeStyle = crimson; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - cw / 2 - 20 - sideSpan, winnerNameY - 18); ctx.lineTo(W / 2 - cw / 2 - 20, winnerNameY - 18);
    ctx.moveTo(W / 2 + cw / 2 + 20, winnerNameY - 18); ctx.lineTo(W / 2 + cw / 2 + 20 + sideSpan, winnerNameY - 18);
    ctx.stroke();
  }

  ctx.font = `italic 500 18.5px ${SHARE_ROYAL_SERIF_FONT}`;
  ctx.fillStyle = inkBody;
  chronLines.forEach((ln, i) => ctx.fillText(ln, W / 2, chronTop + 14 + i * 27));
  ctx.restore();

  // 3) FRISO DE LAS 5 BANDERAS MEDIEVALES TEMATIZADAS
  drawClaimFactionBannersFrieze(ctx, padX, friezeTop, innerW, friezeH, claimInfo, { isDark });

  // 4) REGISTRO DE CASAS PRETENDIENTES
  ctx.fillStyle = parchInner;
  ctx.fillRect(padX, housesTop, innerW, housesH);
  ctx.strokeStyle = ruleHard; ctx.lineWidth = 1.6; ctx.strokeRect(padX, housesTop, innerW, housesH);

  ctx.fillStyle = isDark ? '#231A2D' : '#E7DAC0';
  ctx.fillRect(padX + 1, housesTop + 1, innerW - 2, 30);
  ctx.fillStyle = ruleSoft; ctx.fillRect(padX, housesTop + 31, innerW, 1);

  const halfW = innerW / 2;
  ctx.fillStyle = ruleSoft; ctx.fillRect(padX + halfW, housesTop, 1.4, housesH);

  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.font = '800 11px "IBM Plex Mono", monospace';
  ctx.fillStyle = crimson;
  ctx.fillText(isTie ? 'CASA CO-SOBERANA I' : 'CASA DEL NUEVO SOBERANO', padX + 18, housesTop + 16);
  ctx.fillStyle = inkMuted;
  ctx.fillText(isTie ? 'CASA CO-SOBERANA II' : 'CASA PRETENDIENTE RIVAL', padX + halfW + 18, housesTop + 16);
  ctx.restore();

  const houseRows = [
    { pl: winner, pPerf: wPerf, sub: claimInfo.isTiebreak ? 'Victoria por carta mayor' : `${claimInfo.count} de 5 facciones leales`, isKing: true, x: padX },
    ...(rival ? [{ pl: rival, pPerf: rPerf, sub: claimInfo.isTiebreak ? 'Igualdad en el consejo' : `${Math.max(0, 5 - claimInfo.count)} de 5 facciones`, isKing: isTie, x: padX + halfW }] : []),
  ];

  houseRows.forEach((hr, idx) => {
    const cyH = housesTop + 31 + (housesH - 31) / 2;
    drawClaimHouseShield(ctx, hr.x + 54, cyH + 4, 52, hr.pl.name, { isKing: hr.isKing, isDark });

    ctx.save();
    canvasFitRoyalText(ctx, hr.pl.name, 700, 30, 18, SHARE_ROYAL_DISPLAY_FONT, halfW - 196);
    ctx.fillStyle = ink;
    ctx.fillText(hr.pl.name, hr.x + 98, cyH - 1);

    ctx.font = '700 12.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = hr.isKing ? gold : inkMuted;
    ctx.fillText(hr.sub, hr.x + 98, cyH + 26);
    ctx.restore();

    if (hr.pPerf?.grade) {
      canvasDrawInkGradeStamp(ctx, hr.x + halfW - 48, cyH + 2, hr.pPerf.grade, {
        radius: 27,
        isLight: !isDark,
        seedKey: `claim_dec_${idx}_${hr.pl.name}`,
        distressIntensity: 0.92,
      });
    }
  });

  if (hasNote) {
    ctx.fillStyle = parchInner;
    ctx.fillRect(padX, noteTop, innerW, noteH);
    ctx.strokeStyle = ruleSoft; ctx.lineWidth = 1.2; ctx.strokeRect(padX, noteTop, innerW, noteH);
    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.font = `italic 500 16.5px ${SHARE_ROYAL_SERIF_FONT}`;
    ctx.fillStyle = inkBody;
    ctx.fillText(canvasTruncateText(ctx, `ANOTACIÓN DEL CRONISTA: “${match.notes.trim()}”`, innerW - 36), padX + 18, noteTop + noteH / 2);
    ctx.restore();
  }

  // 5) Lacre 3D + Firma + Tampón auto-ajustado (CERO recortes!)
  drawRoyalWaxSeal(ctx, padX + 58, waxRowTop + 44, 41, claimInfo.waxTop, claimInfo.waxBot);

  ctx.save();
  ctx.font = '800 11.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = crimson;
  ctx.fillText('SELLO DE LACRE DEL CONSEJO REAL', padX + 122, waxRowTop + 30);
  ctx.font = `italic 500 16.5px ${SHARE_ROYAL_SERIF_FONT}`;
  ctx.fillStyle = inkBody;
  ctx.fillText(`Sancionado ante las cinco razas el ${formatDisplayDate(match.date, match.createdAtMs)}`, padX + 122, waxRowTop + 56);
  ctx.strokeStyle = ruleSoft; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(padX + 122, waxRowTop + 74); ctx.lineTo(W - padX - 252, waxRowTop + 74); ctx.stroke();
  ctx.font = '700 10px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  ctx.fillText('FIRMA DEL CANCILLER DEL REINO', padX + 122, waxRowTop + 89);
  ctx.restore();

  canvasDrawRubberStamp(
    ctx,
    W - padX - 118,
    waxRowTop + 52,
    claimInfo.stampTop,
    claimInfo.stampBot,
    { angleDeg: -6, color: crimson, bgAlpha: 0.12, width: 230 }
  );

  drawParchmentInnerFooter(ctx, padX, innerW, footerY, `PROCLAMA DE SUCESIÓN · CLAIM · ${dStr}`, { isDark, inkMuted, ruleSoft });
  return canvas;
}

// -------------------------------------------------------------------------
// CLAIM — MODO EDITORIAL (USA LAS 5 BANDERAS TEMÁTICAS)
// -------------------------------------------------------------------------
function buildClaimEditorialCanvas(match, iconWhiteImg = null, theme = 'dark', assets = null) {
  const sh = getThemedCoopShellColors(theme, 'editorial');
  const { winner, rival, isTie, wPerf, rPerf } = extractDuelMatchSides(match);
  const claimInfo = parseClaimVictoryInfo(match);
  const dStr = formatDisplayDate(match.date, match.createdAtMs);
  const hasNote = Boolean((match.notes || '').trim());

  const W = 1080;
  const padX = 56;
  const innerW = W - padX * 2;
  const heroH = 318;
  const friezeTop = heroH + 26;
  const friezeH = 332;
  const duelCardTop = friezeTop + friezeH + 22;
  const duelCardH = 198 + (hasNote ? 54 : 0);
  const footerY = duelCardTop + duelCardH + 46;
  const H = footerY + 42;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  drawEditorialCanvasShell(ctx, W, H, heroH, { isDark: sh.isDark, accent1: '#1D4ED8', accent2: '#B91C1C' });

  ctx.save();
  ctx.globalAlpha = 0.22;
  canvasDrawRoyalCrown(ctx, W - padX - 72, 124, 96, { fill: '#F59E0B', fillHi: '#FEF08A', stroke: '#92400E', imperial: true });
  ctx.restore();

  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.beginPath(); ctx.arc(padX + 4.5, 44, 4.2, 0, Math.PI * 2); ctx.fillStyle = '#FBBF24'; ctx.fill();
  ctx.font = '800 13px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#FDE68A';
  ctx.fillText(`DUELO POR EL TRONO · CLAIM · ${dStr.toUpperCase()}${match.duration ? ` · ${match.duration}M` : ''}`, padX + 18, 44);
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(padX, 66, innerW, 1);

  canvasRoundRect(ctx, padX, 86, 74, 74, 18);
  const ig = ctx.createLinearGradient(padX, 86, padX + 74, 160);
  ig.addColorStop(0, '#2563EB'); ig.addColorStop(1, '#172554');
  ctx.fillStyle = ig; ctx.fill();
  ctx.strokeStyle = 'rgba(251,191,36,0.48)'; ctx.lineWidth = 1.5; ctx.stroke();
  if (iconWhiteImg) canvasSafeDrawImage(ctx, iconWhiteImg, padX + 14, 100, 46, 46);

  ctx.save();
  const heroTitle = isTie ? 'Trono Compartido' : `${winner.name} Reina`;
  canvasFitRoyalText(ctx, heroTitle, 800, 46, 28, SHARE_ROYAL_DISPLAY_FONT, innerW - 260);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(heroTitle, padX + 94, 126);
  ctx.font = '600 15px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(226,232,240,0.78)';
  const subEd = claimInfo.hasExplicitFactions
    ? `LEALTAD: ${claimInfo.chosenNames.join(' · ').toUpperCase()}`
    : (claimInfo.isTiebreak ? 'SUCESIÓN POR DESEMPATE · CARTA MAYOR' : `CONSEJO DE LAS 5 FACCIONES · ${claimInfo.count}/5`);
  ctx.fillText(canvasTruncateText(ctx, subEd, innerW - 260), padX + 94, 154);
  ctx.restore();

  drawThemedCoopHeroKpis(ctx, padX, 186, innerW, [
    { label: 'SOBERANO', val: winner.name, sub: isTie ? 'Empate real' : 'Nuevo rey', col: '#FDE68A' },
    { label: 'FACCIONES', val: claimInfo.isTiebreak ? 'Desempate' : `${claimInfo.count} / 5`, sub: claimInfo.hasExplicitFactions ? claimInfo.chosenNames.slice(0, 2).join(', ') : (claimInfo.isTiebreak ? 'Carta mayor' : 'Mayoría lograda'), col: '#60A5FA' },
    { label: 'DURACIÓN', val: match.duration ? `${match.duration}m` : '2 fases', sub: 'Reclutamiento + Duelo', col: '#6EE7B7' },
  ]);

  drawClaimFactionBannersFrieze(ctx, padX, friezeTop, innerW, friezeH, claimInfo, { isDark: sh.isDark });

  drawThemedCoopCardBox(ctx, padX, duelCardTop, innerW, duelCardH, 20, sh);
  ctx.save();
  ctx.font = '800 13px "IBM Plex Mono", monospace';
  ctx.fillStyle = sh.inkMuted;
  ctx.fillText('CASAS PRETENDIENTES', padX + 26, duelCardTop + 34);
  ctx.textAlign = 'right';
  ctx.fillText('NOTA EN MESA · S⁺–F', padX + innerW - 26, duelCardTop + 34);
  ctx.restore();

  const rows = [
    { pl: winner, pPerf: wPerf, role: isTie ? 'Co-Soberano' : `${claimInfo.isTiebreak ? 'Carta mayor' : `${claimInfo.count}/5 facciones`} · Coronado`, isWin: true },
    ...(rival ? [{ pl: rival, pPerf: rPerf, role: isTie ? 'Co-Soberano' : 'Pretendiente rival', isWin: isTie }] : []),
  ];
  rows.forEach((rw, idx) => {
    const ry = duelCardTop + 52 + idx * 66;
    const rx = padX + 24;
    const rwW = innerW - 48;

    canvasRoundRect(ctx, rx, ry, rwW, 56, 14);
    ctx.fillStyle = rw.isWin ? (sh.isDark ? 'rgba(251,191,36,0.10)' : '#FDF8EC') : sh.cardBgSoft;
    ctx.fill();
    ctx.strokeStyle = rw.isWin ? (sh.isDark ? 'rgba(251,191,36,0.34)' : 'rgba(217,119,6,0.28)') : sh.cardStroke;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    drawClaimHouseShield(ctx, rx + 32, ry + 29, 32, rw.pl.name, { isKing: rw.isWin, isDark: sh.isDark });

    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.font = rw.isWin ? `800 22px ${SHARE_ROYAL_DISPLAY_FONT}` : `700 20px ${SHARE_ROYAL_DISPLAY_FONT}`;
    ctx.fillStyle = sh.inkStrong;
    ctx.fillText(rw.pl.name, rx + 64, ry + 28);
    if (rw.isWin) canvasDrawRoundedStar(ctx, rx + 64 + ctx.measureText(rw.pl.name).width + 13, ry + 27.5, 13, '#F59E0B');

    ctx.textAlign = 'right';
    ctx.font = '700 13.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = rw.isWin ? sh.emText : sh.inkMuted;
    ctx.fillText(rw.role, rx + rwW - 76, ry + 28);
    ctx.restore();

    if (rw.pPerf?.grade) {
      canvasDrawSwissGrade(ctx, rx + rwW - 14, ry + 28, rw.pPerf.grade, { fontSize: 24, barH: 25, barW: 4, isLight: !sh.isDark });
    }
  });

  if (hasNote) {
    const ny = duelCardTop + 188;
    ctx.fillStyle = sh.rule;
    ctx.fillRect(padX + 24, ny, innerW - 48, 1.2);
    ctx.save();
    ctx.font = `italic 500 16.5px ${SHARE_ROYAL_SERIF_FONT}`;
    ctx.fillStyle = sh.inkBody;
    ctx.fillText(canvasTruncateText(ctx, `“${match.notes.trim()}”`, innerW - 48), padX + 24, ny + 32);
    ctx.restore();
  }

  drawEditorialBrandFooter(ctx, W, footerY, `Claim · ${dStr}`, sh.isDark, false);
  return canvas;
}

// =========================================================================
// SPLENDOR DUEL — ARCO VENECIANO DE LA CORTE REAL (PATRONAZGO DE JOYEROS)
//   Objeto físico único: Carta de Patronazgo Veneciano con Arco Gótico en
//   terciopelo joyero (cambia arte según 10 Coronas / 20 Puntos / 10 Color),
//   tipografía Fraunces escultural, placas grabadas de Gremios y Punzón 24K.
// =========================================================================
const SPLENDOR_GEM_THEME_SPECS = {
  emerald:  { id: 'emerald',  name: 'Esmeralda', col: '#047857', hi: '#34D399', velvet0: '#041F17', velvet1: '#0C4634' },
  sapphire: { id: 'sapphire', name: 'Zafiro',    col: '#1D4ED8', hi: '#60A5FA', velvet0: '#07112E', velvet1: '#14337A' },
  ruby:     { id: 'ruby',     name: 'Rubí',      col: '#B91C1C', hi: '#FB7185', velvet0: '#22060D', velvet1: '#571223' },
  diamond:  { id: 'diamond',  name: 'Diamante',  col: '#475569', hi: '#E2E8F0', velvet0: '#0F172A', velvet1: '#27364F' },
  onyx:     { id: 'onyx',     name: 'Ónice',     col: '#334155', hi: '#CBD5E1', velvet0: '#0A0D14', velvet1: '#1F2738' },
};

function parseSplendorDuelVictoryInfo(match) {
  const raw = String(match?.meta?.winType || match?.extraLabel || '').trim();
  const low = raw.toLowerCase();
  const gemKey = String(match?.meta?.splendorGemColor || '').trim();
  const gemSpec = SPLENDOR_GEM_THEME_SPECS[gemKey] || SPLENDOR_GEM_THEME_SPECS.ruby;

  if (/corona/i.test(low)) {
    return {
      kind: 'crowns',
      raw: raw || '10 coronas',
      proclamation: 'EL FAVOR DE LOS MONARCAS',
      title: '10 CORONAS FORJADAS',
      subline: 'Diez coronas forjadas para la Corte Real de Venecia',
      accentLight: '#8C1D24',
      accentDark: '#FBBF24',
      velvet0: '#1D050D',
      velvet1: '#521126',
      hallTop: 'X',
      hallBot: 'CORONAS',
      stampTop: 'FAVOR REAL',
      stampBot: '10 CORONAS FORJADAS',
      gemSpec: SPLENDOR_GEM_THEME_SPECS.ruby,
    };
  }
  if (/color/i.test(low)) {
    const hasSpecGem = Boolean(SPLENDOR_GEM_THEME_SPECS[gemKey]);
    return {
      kind: 'color',
      raw: raw || '10 de un color',
      proclamation: hasSpecGem ? `OBRA MAESTRA EN ${gemSpec.name.toUpperCase()}` : 'OBRA MAESTRA EN UNA GEMA',
      title: hasSpecGem ? `10 PTS · ${gemSpec.name.toUpperCase()}` : '10 PTS DE UN COLOR',
      subline: hasSpecGem
        ? `Diez puntos tallados en ${gemSpec.name.toLowerCase()} de máxima pureza`
        : 'Diez puntos forjados en una sola familia de gemas',
      accentLight: gemSpec.col,
      accentDark: gemSpec.hi,
      velvet0: gemSpec.velvet0,
      velvet1: gemSpec.velvet1,
      hallTop: 'X',
      hallBot: hasSpecGem ? gemSpec.name.slice(0, 6).toUpperCase() : 'GEMA',
      stampTop: 'OBRA MAESTRA',
      stampBot: hasSpecGem ? `10 PTS · ${gemSpec.name.toUpperCase()}` : '10 PTS DE UN COLOR',
      gemSpec,
      hasSpecGem,
    };
  }
  return {
    kind: 'points',
    raw: raw || '20 puntos',
    proclamation: 'GRAN MAESTRE DEL PRESTIGIO',
    title: '20 PUNTOS DE PRESTIGIO',
    subline: 'Prestigio supremo ante el Consejo de la Nobleza',
    accentLight: '#1B3B82',
    accentDark: '#60A5FA',
    velvet0: '#06112B',
    velvet1: '#16347A',
    hallTop: 'XX',
    hallBot: 'PRESTIGIO',
    stampTop: 'GRAN MAESTRE',
    stampBot: raw ? raw.toUpperCase() : '20 PUNTOS',
    gemSpec: SPLENDOR_GEM_THEME_SPECS.sapphire,
  };
}

// Broche Renacentista de Alta Joyería en el color del jugador (gema facetada engastada en garras de oro — CERO iniciales!)
function drawSplendorGuildSeal(ctx, cx, cy, r, playerName, { isWinner = false } = {}) {
  const prof = getPlayerProfile(playerName);
  const pCol = prof.color || '#1D4ED8';
  ctx.save();
  // Bisel exterior metálico (oro bruñido para ganador, plata pulida para rival)
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  const rimG = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  if (isWinner) { rimG.addColorStop(0, '#FEF9C3'); rimG.addColorStop(0.45, '#EAB308'); rimG.addColorStop(1, '#78350F'); }
  else { rimG.addColorStop(0, '#F8FAFC'); rimG.addColorStop(0.5, '#94A3B8'); rimG.addColorStop(1, '#334155'); }
  ctx.fillStyle = rimG; ctx.fill();

  // Fondo de terciopelo oscuro profundo para hacer brillar la gema
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.82, 0, Math.PI * 2);
  const inG = ctx.createRadialGradient(cx, cy, 2, cx, cy, r * 0.84);
  inG.addColorStop(0, '#2B2233'); inG.addColorStop(1, '#0D0B14');
  ctx.fillStyle = inG; ctx.fill();

  // 4 garras de joyería sujetando la gema central
  const prongCol = isWinner ? '#FEF08A' : '#E2E8F0';
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62, Math.max(1.8, r * 0.095), 0, Math.PI * 2);
    ctx.fillStyle = prongCol; ctx.fill();
  }

  // Gema facetada brillante en el color propio del jugador!
  canvasDrawFacetedGem(ctx, cx, cy, r * 0.56, 'sapphire', { customHex: pCol, sparkle: true });

  // Pequeña coronita dorada sobre el broche del gremio favorecido
  if (isWinner && r >= 22) {
    canvasDrawRoyalCrown(ctx, cx, cy - r - 4, Math.round(r * 0.72), { fill: '#F59E0B', fillHi: '#FEF08A', stroke: '#78350F' });
  }
  ctx.restore();
}

// Punzón octogonal metálico de Contraste 24K (Venecia)
function drawGoldAssayHallmark(ctx, cx, cy, r = 46, topTxt = 'X', botTxt = 'CORONAS') {
  const traceOct = (rad) => {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  };
  ctx.save();
  ctx.translate(cx, cy);
  ctx.shadowColor = 'rgba(0,0,0,0.32)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
  traceOct(r);
  const g1 = ctx.createLinearGradient(-r, -r, r, r);
  g1.addColorStop(0, '#FEF9C3'); g1.addColorStop(0.35, '#EAB308'); g1.addColorStop(0.7, '#92400E'); g1.addColorStop(1, '#FDE047');
  ctx.fillStyle = g1; ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(cx, cy);
  traceOct(r * 0.85);
  const g2 = ctx.createRadialGradient(-r * 0.25, -r * 0.25, 4, 0, 0, r * 0.9);
  g2.addColorStop(0, '#3D2709'); g2.addColorStop(1, '#1A1004');
  ctx.fillStyle = g2; ctx.fill();
  ctx.strokeStyle = '#FEF08A'; ctx.lineWidth = 1.5; ctx.stroke();

  traceOct(r * 0.72);
  ctx.strokeStyle = 'rgba(254,240,138,0.40)'; ctx.lineWidth = 0.9; ctx.setLineDash([2.5, 2.5]); ctx.stroke(); ctx.setLineDash([]);

  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '800 7.5px "IBM Plex Mono", monospace'; ctx.fillStyle = 'rgba(254,240,138,0.72)';
  ctx.fillText('ORO 24K', 0, -r * 0.44);
  ctx.font = `700 ${Math.round(r * 0.50)}px ${SHARE_FONT_LUXURY}`; ctx.fillStyle = '#FEF9C3';
  ctx.fillText(topTxt, 0, -2);
  ctx.font = '800 8.5px "IBM Plex Mono", monospace'; ctx.fillStyle = '#FDE047';
  ctx.fillText(botTxt, 0, r * 0.34);
  ctx.restore();
}

// Mini carta de joya de Splendor para la variante de 20 puntos
function drawMiniSplendorJewelCard(ctx, cx, cy, w, h, rotDeg, { gem = 'emerald', pts = '3', col = '#047857' } = {}) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((rotDeg * Math.PI) / 180);
  ctx.shadowColor = 'rgba(0,0,0,0.42)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
  canvasRoundRect(ctx, -w / 2, -h / 2, w, h, 8);
  const bg = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  bg.addColorStop(0, '#FFFDF7'); bg.addColorStop(1, '#E6DEC8');
  ctx.fillStyle = bg; ctx.fill();
  ctx.strokeStyle = '#E6C882'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((rotDeg * Math.PI) / 180);
  // Cabecera superior de la carta con valor de prestigio y gema
  canvasRoundRect(ctx, -w / 2 + 4, -h / 2 + 4, w - 8, 26, 5);
  ctx.fillStyle = col; ctx.fill();
  ctx.font = `800 16px ${SHARE_FONT_LUXURY}`; ctx.fillStyle = '#FFFDF7';
  ctx.fillText(pts, -w / 2 + 11, -h / 2 + 23);
  canvasDrawFacetedGem(ctx, w / 2 - 15, -h / 2 + 17, 7.5, gem);
  // Gema central ilustrada en el cuerpo de la carta
  canvasDrawFacetedGem(ctx, 0, 12, 18, gem, { sparkle: true });
  ctx.restore();
}

// ARCO VENECIANO DE ALTA JOYERÍA (traza silueta arquitectónica de arco ojival/renacentista!)
function traceVenetianArchPath(ctx, x, y, w, h) {
  const rArch = Math.min(w * 0.24, 155);
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + rArch);
  ctx.quadraticCurveTo(x, y, x + w * 0.26, y);
  ctx.lineTo(x + w * 0.74, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rArch);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

function drawSplendorVictoryCenterpiece(ctx, x, y, w, h, spInfo, winner, rival) {
  const cx = x + w / 2;

  ctx.save();
  ctx.shadowColor = 'rgba(10,8,16,0.34)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  traceVenetianArchPath(ctx, x, y, w, h);
  const vGrad = ctx.createRadialGradient(cx, y + h * 0.44, 24, cx, y + h * 0.5, w * 0.62);
  vGrad.addColorStop(0, spInfo.velvet1);
  vGrad.addColorStop(1, spInfo.velvet0);
  ctx.fillStyle = vGrad;
  ctx.fill();
  ctx.restore();

  ctx.save();
  traceVenetianArchPath(ctx, x, y, w, h);
  ctx.clip();
  drawEditorialPaperGrain(ctx, x, y, w, h, true);

  // Halo dorado cenital suave
  const spotG = ctx.createRadialGradient(cx, y + h * 0.42, 14, cx, y + h * 0.48, w * 0.48);
  spotG.addColorStop(0, 'rgba(254,240,138,0.22)'); spotG.addColorStop(0.55, 'rgba(251,191,36,0.06)'); spotG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = spotG; ctx.fillRect(x, y, w, h);

  // Columnas doradas laterales grabadas dentro del arco veneciano
  [x + 30, x + w - 30].forEach((px) => {
    ctx.strokeStyle = 'rgba(230,200,130,0.24)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(px - 5, y + 86); ctx.lineTo(px - 5, y + h - 18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px + 5, y + 86); ctx.lineTo(px + 5, y + h - 18); ctx.stroke();
    ctx.fillStyle = 'rgba(230,200,130,0.44)';
    ctx.fillRect(px - 10, y + 80, 20, 6);
    ctx.fillRect(px - 10, y + h - 18, 20, 6);
  });

  if (spInfo.kind === 'crowns') {
    // ===== 10 CORONAS: GRAN CORONA IMPERIAL SOBRE COJÍN + DIADEMA SIMÉTRICA DE 10 CORONAS =====
    const pedY = y + h * 0.69;
    // Rayos solares discretos y arco dorado detrás del cojín
    ctx.save();
    for (let i = 0; i < 24; i++) {
      const a = Math.PI + (i / 23) * Math.PI;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(253,224,71,0.22)' : 'rgba(253,224,71,0.08)';
      ctx.lineWidth = i % 2 === 0 ? 1.3 : 0.8;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 76, pedY + Math.sin(a) * 76); ctx.lineTo(cx + Math.cos(a) * 164, pedY + Math.sin(a) * 164); ctx.stroke();
    }
    // Arco de filigrana que une las 10 coronas en herradura elegante
    ctx.strokeStyle = 'rgba(230,200,130,0.34)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(cx, pedY - 6, 304, 134, 0, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke();
    ctx.restore();

    // 10 coronas grandes, nítidas y perfectamente alineadas en arco real (5 izq + 5 der!)
    for (let i = 0; i < 10; i++) {
      const t = i < 5 ? (i / 4) * 0.36 : 0.64 + ((i - 5) / 4) * 0.36;
      const ang = Math.PI * (1.07 + t * 0.86);
      const gx = cx + Math.cos(ang) * 304;
      const gy = (pedY - 6) + Math.sin(ang) * 134;
      ctx.save();
      ctx.beginPath(); ctx.arc(gx, gy, 24, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(20,5,12,0.72)'; ctx.fill();
      ctx.strokeStyle = 'rgba(253,224,71,0.58)'; ctx.lineWidth = 1.4; ctx.stroke();
      canvasDrawRoyalCrown(ctx, gx, gy, 27, { fill: '#F59E0B', fillHi: '#FEF08A', stroke: '#92400E', gem1: i % 2 === 0 ? '#E11D48' : '#10B981', gem2: '#38BDF8' });
      ctx.restore();
    }

    // Cojín de terciopelo burdeos con borlas de oro + Gran Corona Imperial
    ctx.save();
    const baseG = ctx.createLinearGradient(cx - 110, pedY + 24, cx + 110, pedY + 24);
    baseG.addColorStop(0, '#5C3D12'); baseG.addColorStop(0.5, '#E6C882'); baseG.addColorStop(1, '#5C3D12');
    canvasRoundRect(ctx, cx - 104, pedY + 20, 208, 10, 4); ctx.fillStyle = baseG; ctx.fill();

    ctx.shadowColor = 'rgba(0,0,0,0.52)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
    ctx.beginPath();
    ctx.moveTo(cx - 92, pedY + 18); ctx.quadraticCurveTo(cx - 86, pedY - 18, cx, pedY - 22);
    ctx.quadraticCurveTo(cx + 86, pedY - 18, cx + 92, pedY + 18); ctx.quadraticCurveTo(cx, pedY + 27, cx - 92, pedY + 18);
    ctx.closePath();
    const cushG = ctx.createRadialGradient(cx - 16, pedY - 10, 8, cx, pedY + 4, 98);
    cushG.addColorStop(0, '#B91C1C'); cushG.addColorStop(0.55, '#7F1D1D'); cushG.addColorStop(1, '#3B0812');
    ctx.fillStyle = cushG; ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - 92, pedY + 18); ctx.quadraticCurveTo(cx, pedY + 26, cx + 92, pedY + 18); ctx.stroke();
    [-92, 92].forEach((ox) => {
      ctx.beginPath(); ctx.arc(cx + ox, pedY + 18, 4.4, 0, Math.PI * 2); ctx.fillStyle = '#F59E0B'; ctx.fill();
    });
    ctx.shadowColor = 'rgba(251,191,36,0.45)'; ctx.shadowBlur = 24;
    canvasDrawRoyalCrown(ctx, cx, pedY - 46, 102, { fill: '#F59E0B', fillHi: '#FEF08A', stroke: '#78350F', gem1: '#E11D48', gem2: '#2563EB', imperial: true });
    ctx.restore();

  } else if (spInfo.kind === 'color') {
    // ===== 10 DE UN COLOR: BROCHE SOLAR REAL DE 10 GEMAS TALLADAS EN ORO =====
    const gemId = spInfo.gemSpec.id;
    const cy = y + h * 0.50;

    // Aro solar grabado + 10 gemas perfectamente engastadas en corona circular de alta joyería!
    ctx.save();
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(253,224,71,0.34)' : 'rgba(255,255,255,0.10)';
      ctx.lineWidth = i % 3 === 0 ? 1.5 : 0.9;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 66, cy + Math.sin(a) * 66); ctx.lineTo(cx + Math.cos(a) * 144, cy + Math.sin(a) * 144); ctx.stroke();
    }
    // Doble aro de oro engarzando las 10 piedras del broche real
    ctx.beginPath(); ctx.arc(cx, cy, 114, 0, Math.PI * 2);
    ctx.strokeStyle = '#E6C882'; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 92, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(253,224,71,0.44)'; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.restore();

    // 10 gemas idénticas engastadas en círculo perfecto (36° entre cada una = simetría de museo!)
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const gx = cx + Math.cos(a) * 114;
      const gy = cy + Math.sin(a) * 114;
      ctx.save();
      ctx.beginPath(); ctx.arc(gx, gy, 21, 0, Math.PI * 2);
      ctx.fillStyle = '#12080C'; ctx.fill();
      ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 1.8; ctx.stroke();
      canvasDrawFacetedGem(ctx, gx, gy, 15.5, gemId, { sparkle: i === 0 || i === 5 });
      ctx.restore();
    }

    // Ornamentos laterales barrocos en oro equilibrando el ancho del arco
    [-250, 250].forEach((ox) => {
      ctx.save();
      ctx.strokeStyle = 'rgba(230,200,130,0.40)'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(cx + ox * 0.62, cy); ctx.lineTo(cx + ox, cy); ctx.stroke();
      canvasDrawFacetedGem(ctx, cx + ox, cy, 18, gemId, { sparkle: true });
      ctx.restore();
    });

    // Gran Joya Maestra Central en engaste de 8 garras de oro
    ctx.save(); ctx.shadowColor = spInfo.gemSpec.col + 'CC'; ctx.shadowBlur = 32;
    ctx.beginPath(); ctx.arc(cx, cy, 64, 0, Math.PI * 2); ctx.fillStyle = '#12080C'; ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.arc(cx, cy, 64, 0, Math.PI * 2); ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 3.2; ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 52, cy + Math.sin(a) * 52, 3.3, 0, Math.PI * 2);
      ctx.fillStyle = '#FEF08A'; ctx.fill();
    }
    canvasDrawFacetedGem(ctx, cx, cy, 46, gemId, { sparkle: true });

  } else {
    // ===== 20 PUNTOS: ESCUDO DE PRESTIGIO CON LAURELES + 4 CARTAS DE JOYA SPLENDOR =====
    const cy = y + h * 0.48;
    const winPts = Number(winner?.score) || 20;

    // 4 cartas de joya Splendor en abanico elegante a izquierda y derecha del escudo central!
    drawMiniSplendorJewelCard(ctx, cx - 236, cy + 12, 82, 114, -14, { gem: 'emerald', pts: '3', col: '#047857' });
    drawMiniSplendorJewelCard(ctx, cx - 156, cy - 4,  86, 120, -6,  { gem: 'sapphire', pts: '4', col: '#1D4ED8' });
    drawMiniSplendorJewelCard(ctx, cx + 156, cy - 4,  86, 120, 6,   { gem: 'ruby', pts: '4', col: '#B91C1C' });
    drawMiniSplendorJewelCard(ctx, cx + 236, cy + 12, 82, 114, 14,  { gem: 'diamond', pts: '5', col: '#334155' });

    // Laureles dorados + Medallón Central de Prestigio
    const drawLaurel = (dir) => {
      ctx.save(); ctx.strokeStyle = '#E6C882'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(cx, cy, 94, dir < 0 ? Math.PI * 0.64 : -Math.PI * 0.36, dir < 0 ? Math.PI * 1.36 : Math.PI * 0.36); ctx.stroke();
      for (let i = 0; i < 7; i++) {
        const t = i / 6, a = dir < 0 ? (Math.PI * (0.70 + t * 0.60)) : (Math.PI * (0.30 - t * 0.60));
        ctx.save(); ctx.translate(cx + Math.cos(a) * 94, cy + Math.sin(a) * 94); ctx.rotate(a + (dir < 0 ? 0.52 : -0.52));
        ctx.beginPath(); ctx.ellipse(8, 0, 10, 4.2, 0, 0, Math.PI * 2); ctx.fillStyle = i % 2 === 0 ? '#FBBF24' : '#E6C882'; ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    };
    drawLaurel(-1); drawLaurel(1);

    ctx.save(); ctx.shadowColor = 'rgba(251,191,36,0.40)'; ctx.shadowBlur = 26;
    ctx.beginPath(); ctx.arc(cx, cy, 74, 0, Math.PI * 2);
    const mG = ctx.createRadialGradient(cx - 14, cy - 20, 6, cx, cy, 74);
    mG.addColorStop(0, '#1E40AF'); mG.addColorStop(1, '#07122E');
    ctx.fillStyle = mG; ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.arc(cx, cy, 74, 0, Math.PI * 2); ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 3; ctx.stroke();
    canvasDrawRoyalCrown(ctx, cx, cy - 42, 26, { fill: '#F59E0B', fillHi: '#FEF08A', stroke: '#92400E' });

    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `800 54px ${SHARE_FONT_LUXURY}`; ctx.fillStyle = '#FFFDF7'; ctx.fillText(String(winPts), cx, cy + 5);
    ctx.font = '800 10.5px "IBM Plex Mono", monospace'; ctx.fillStyle = '#FDE68A'; ctx.fillText('PRESTIGIO', cx, cy + 42);
    ctx.restore();
  }
  ctx.restore();

  // Moldura dorada esculpida del arco veneciano + clave superior con gema
  ctx.save();
  traceVenetianArchPath(ctx, x, y, w, h);
  ctx.strokeStyle = '#D9B36C'; ctx.lineWidth = 3; ctx.stroke();
  traceVenetianArchPath(ctx, x + 7, y + 7, w - 14, h - 14);
  ctx.strokeStyle = 'rgba(253,224,71,0.42)'; ctx.lineWidth = 1.1; ctx.stroke();
  // Clave central superior del arco con joya engastada
  ctx.beginPath(); ctx.arc(cx, y, 16, 0, Math.PI * 2);
  ctx.fillStyle = spInfo.velvet0; ctx.fill();
  ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 2; ctx.stroke();
  canvasDrawFacetedGem(ctx, cx, y, 10, spInfo.gemSpec.id);
  ctx.restore();
}

// SPLENDOR DUEL — MODO PATENTE (FOLIO VENECIANO CON ARCO GÓTICO, FRAUNCES Y PUNZÓN 24K)
function buildSplendorDuelGuildCanvas(match, iconWhiteImg = null, theme = 'dark', assets = null) {
  const isDark = theme !== 'light';
  const { winner, rival, isTie, wPerf, rPerf } = extractDuelMatchSides(match);
  const spInfo = parseSplendorDuelVictoryInfo(match);
  const dStr = formatDisplayDate(match.date, match.createdAtMs).toUpperCase();
  const certNo = `VN-${String(match.date || '2026').replace(/-/g, '').slice(2, 8)}`;
  const hasNote = Boolean((match.notes || '').trim());

  const W = 1080;
  const fPad = 30, fX = fPad, fW = W - fPad * 2;
  const padX = 72, innerW = W - padX * 2; // 936

  // Paleta Veneciana de Lujo (Seda Marfil & Oro en Claro | Terciopelo Zafiro & Oro en Oscuro)
  const deskBg = isDark ? '#06070C' : '#DDD6C9';
  const folioBg = isDark ? '#101320' : '#FAF6EE';
  const plaqueBg = isDark ? '#171C2E' : '#FFFFFF';
  const plaqueSoft = isDark ? '#1D243B' : '#F3ECE0';
  const ink = isDark ? '#FAF6EE' : '#181822';
  const inkBody = isDark ? '#D2D7E4' : '#3B3F4E';
  const inkMuted = isDark ? '#8E97AE' : '#6B7082';
  const gold = isDark ? '#FBBF24' : '#A67521';
  const accent = isDark ? spInfo.accentDark : spInfo.accentLight;
  const emCol = isDark ? '#34D399' : '#047857';
  const ruleSoft = isDark ? 'rgba(230,200,130,0.22)' : 'rgba(24,24,34,0.14)';

  const topMetaY = 76;
  const titleY = 166;
  const subPillY = 208;
  const archTop = 252;
  const archH = 334;
  const guildsTop = archTop + archH + 24;
  const guildsH = 148;
  const noteTop = guildsTop + guildsH + 14;
  const noteH = hasNote ? 48 : 0;
  const assayTop = (hasNote ? (noteTop + noteH + 18) : (guildsTop + guildsH + 20));
  const assayH = 106;
  const footerY = assayTop + assayH + 34;
  const H = footerY + 68;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  // 1) Hoja de Seda Veneciana con marco de marquetería dorada
  ctx.fillStyle = deskBg; ctx.fillRect(0, 0, W, H);
  drawEditorialPaperGrain(ctx, 0, 0, W, H, isDark);

  ctx.save();
  ctx.shadowColor = isDark ? 'rgba(0,0,0,0.70)' : 'rgba(20,16,12,0.20)';
  ctx.shadowBlur = 32; ctx.shadowOffsetY = 12;
  canvasRoundRect(ctx, fX, fPad, fW, H - fPad * 2, 16);
  ctx.fillStyle = folioBg; ctx.fill();
  ctx.restore();

  ctx.save();
  canvasRoundRect(ctx, fX, fPad, fW, H - fPad * 2, 16); ctx.clip();
  ctx.fillStyle = folioBg; ctx.fillRect(fX, fPad, fW, H - fPad * 2);
  drawEditorialPaperGrain(ctx, fX, fPad, fW, H - fPad * 2, isDark);
  ctx.restore();

  // Marco doble de oro bruñido con gemas en esquinas
  const m1 = fPad + 14, m2 = fPad + 21;
  ctx.save();
  canvasRoundRect(ctx, m1, m1, W - m1 * 2, H - m1 * 2, 10);
  ctx.strokeStyle = gold; ctx.lineWidth = 2.2; ctx.stroke();
  canvasRoundRect(ctx, m2, m2, W - m2 * 2, H - m2 * 2, 6);
  ctx.strokeStyle = ruleSoft; ctx.lineWidth = 1; ctx.stroke();
  [[m2 + 12, m2 + 12], [W - m2 - 12, m2 + 12], [m2 + 12, H - m2 - 12], [W - m2 - 12, H - m2 - 12]].forEach(([qx, qy]) => {
    canvasDrawFacetedGem(ctx, qx, qy, 6, spInfo.gemSpec.id);
  });
  ctx.restore();

  // 2) CABECERA VENECIANA EN FRAUNCES (ESCUETA, REGIA Y SUPER LEGIBLE!)
  ctx.save(); ctx.textBaseline = 'middle';
  ctx.font = '800 11px "IBM Plex Mono", monospace'; ctx.fillStyle = accent;
  ctx.fillText(`SPLENDOR DUEL  ·  ${spInfo.proclamation}`, padX, topMetaY);
  ctx.textAlign = 'right'; ctx.fillStyle = inkMuted;
  ctx.fillText(`${dStr}${match.duration ? ` · ${match.duration} MIN` : ''}`, W - padX, topMetaY);
  ctx.restore();
  ctx.fillStyle = ruleSoft; ctx.fillRect(padX, topMetaY + 15, innerW, 1.2);

  // Nombre monumental del Gremio Ganador en Fraunces
  ctx.save(); ctx.textAlign = 'center';
  const winBig = isTie ? `Gremios de ${winner.name} & ${rival?.name || ''}` : `Gremio de ${winner.name}`;
  canvasFitRoyalText(ctx, winBig, 700, 56, 32, SHARE_FONT_LUXURY, innerW - 60);
  ctx.fillStyle = ink;
  ctx.fillText(winBig, W / 2, titleY);

  // Píldora dorada limpia con la vía de victoria exacta
  ctx.font = '800 12px "IBM Plex Mono", monospace';
  const pillTxt = `★  ${spInfo.title}  ·  ${spInfo.subline.toUpperCase()}  ★`;
  const pillW = Math.min(innerW - 20, Math.ceil(ctx.measureText(pillTxt).width) + 34);
  canvasRoundRect(ctx, W / 2 - pillW / 2, subPillY - 14, pillW, 28, 14);
  ctx.fillStyle = isDark ? 'rgba(251,191,36,0.14)' : 'rgba(180,83,9,0.09)'; ctx.fill();
  ctx.strokeStyle = isDark ? 'rgba(251,191,36,0.42)' : 'rgba(180,83,9,0.32)'; ctx.lineWidth = 1.1; ctx.stroke();
  ctx.textBaseline = 'middle'; ctx.fillStyle = accent;
  ctx.fillText(canvasTruncateText(ctx, pillTxt, pillW - 22), W / 2, subPillY + 0.5);
  ctx.restore();

  // 3) PIEZA CENTRAL: ARCO VENECIANO EN TERCIOPELO CON OBRA EXCLUSIVA DE LA CONDICIÓN
  drawSplendorVictoryCenterpiece(ctx, padX, archTop, innerW, archH, spInfo, winner, rival);

  // 4) DOS PLACAS SIMÉTRICAS DE GREMIOS RIVALES (SIN BARRAS DE PROGRESO GENÉRICAS!)
  const gGap = 20, gCardW = (innerW - gGap) / 2;
  const gRows = [
    { pl: winner, pPerf: wPerf, role: isTie ? 'GREMIO CO-GANADOR' : 'GREMIO FAVORECIDO POR LA CORTE', isWin: true, idx: 0 },
    ...(rival ? [{ pl: rival, pPerf: rPerf, role: isTie ? 'GREMIO CO-GANADOR' : 'GREMIO RIVAL', isWin: isTie, idx: 1 }] : []),
  ];
  gRows.forEach((gr) => {
    const gx = padX + gr.idx * (gCardW + gGap);
    const hasSc = gr.pl.score !== null && gr.pl.score !== undefined && gr.pl.score !== '';

    ctx.save();
    ctx.shadowColor = isDark ? 'rgba(0,0,0,0.42)' : 'rgba(20,16,12,0.06)';
    ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
    canvasRoundRect(ctx, gx, guildsTop, gCardW, guildsH, 16);
    ctx.fillStyle = gr.isWin ? (isDark ? '#1A2036' : '#FFFDF8') : plaqueBg; ctx.fill();
    ctx.restore();

    canvasRoundRect(ctx, gx, guildsTop, gCardW, guildsH, 16);
    ctx.strokeStyle = gr.isWin ? gold : ruleSoft; ctx.lineWidth = gr.isWin ? 1.8 : 1.2; ctx.stroke();

    // Tira superior de cabecera de cada placa
    ctx.save();
    canvasRoundRect(ctx, gx, guildsTop, gCardW, guildsH, 16); ctx.clip();
    ctx.fillStyle = gr.isWin ? (isDark ? 'rgba(251,191,36,0.14)' : 'rgba(180,83,9,0.08)') : plaqueSoft;
    ctx.fillRect(gx, guildsTop, gCardW, 30);
    ctx.restore();

    ctx.save(); ctx.textBaseline = 'middle';
    ctx.font = '800 10px "IBM Plex Mono", monospace'; ctx.fillStyle = gr.isWin ? accent : inkMuted;
    ctx.fillText(gr.role, gx + 18, guildsTop + 15.5);
    ctx.restore();

    const midY = guildsTop + 30 + (guildsH - 30) / 2;
    drawSplendorGuildSeal(ctx, gx + 52, midY, 28, gr.pl.name, { isWinner: gr.isWin });

    ctx.save();
    canvasFitRoyalText(ctx, gr.pl.name, 700, 28, 18, SHARE_FONT_LUXURY, gCardW - 190);
    ctx.fillStyle = ink; ctx.fillText(gr.pl.name, gx + 94, midY - 9);

    if (hasSc) {
      const scStr = String(gr.pl.score);
      ctx.font = '800 26px "Space Grotesk", "IBM Plex Mono", sans-serif';
      ctx.fillStyle = gr.isWin ? emCol : inkBody;
      ctx.fillText(scStr, gx + 94, midY + 24);
      const sw = ctx.measureText(scStr).width;
      ctx.font = '700 12px "IBM Plex Mono", monospace'; ctx.fillStyle = inkMuted;
      ctx.fillText(`pts${gr.pPerf?.marginTxt ? ` · ${gr.pPerf.marginTxt}` : ''}`, gx + 100 + sw, midY + 22);
    } else {
      ctx.font = '700 12px "IBM Plex Mono", monospace'; ctx.fillStyle = gr.isWin ? gold : inkMuted;
      ctx.fillText(gr.isWin ? spInfo.raw : 'Gremio rival', gx + 94, midY + 22);
    }
    ctx.restore();

    if (gr.pPerf?.grade) {
      canvasDrawInkGradeStamp(ctx, gx + gCardW - 46, midY, gr.pPerf.grade, {
        radius: 26, isLight: !isDark, seedKey: `sp_ven_${gr.idx}_${gr.pl.name}`, distressIntensity: 0.90,
      });
    }
  });

  if (hasNote) {
    canvasRoundRect(ctx, padX, noteTop, innerW, noteH, 10);
    ctx.fillStyle = plaqueSoft; ctx.fill();
    ctx.strokeStyle = ruleSoft; ctx.lineWidth = 1; ctx.stroke();
    ctx.save(); ctx.textBaseline = 'middle';
    ctx.font = `italic 500 16px ${SHARE_FONT_LUXURY}`; ctx.fillStyle = inkBody;
    ctx.fillText(canvasTruncateText(ctx, `“${match.notes.trim()}”`, innerW - 36), padX + 18, noteTop + noteH / 2);
    ctx.restore();
  }

  // 5) FRANJA DE CONTRASTE 24K: PUNZÓN OCTOGONAL + 5 GEMAS + SELLO REAL
  drawGoldAssayHallmark(ctx, padX + 52, assayTop + 52, 46, spInfo.hallTop, spInfo.hallBot);

  ctx.save();
  ctx.font = '800 10.5px "IBM Plex Mono", monospace'; ctx.fillStyle = accent;
  ctx.fillText(`PUNZÓN DE CONTRASTE · GREMIO DE VENECIA · ${certNo}`, padX + 118, assayTop + 26);
  ctx.font = `italic 500 16.5px ${SHARE_FONT_LUXURY}`; ctx.fillStyle = inkBody;
  ctx.fillText(`Certificado ante los monarcas el ${formatDisplayDate(match.date, match.createdAtMs)}`, padX + 118, assayTop + 52);
  ['emerald', 'sapphire', 'ruby', 'diamond', 'onyx'].forEach((gt, i) => {
    canvasDrawFacetedGem(ctx, padX + 128 + i * 30, assayTop + 80, 9.5, gt);
  });
  ctx.restore();

  canvasDrawRubberStamp(ctx, W - padX - 118, assayTop + 52, spInfo.stampTop, spInfo.stampBot, {
    angleDeg: -5, color: accent, bgAlpha: 0.12, width: 228,
  });

  drawParchmentInnerFooter(ctx, padX, innerW, footerY, `CORTE DE VENECIA · SPLENDOR DUEL · ${dStr}`, { isDark, inkMuted, ruleSoft });
  return canvas;
}

// SPLENDOR DUEL — MODO EDITORIAL
function buildSplendorDuelEditorialCanvas(match, iconWhiteImg = null, theme = 'dark', assets = null) {
  const sh = getThemedCoopShellColors(theme, 'editorial');
  const { winner, rival, isTie, wPerf, rPerf } = extractDuelMatchSides(match);
  const spInfo = parseSplendorDuelVictoryInfo(match);
  const dStr = formatDisplayDate(match.date, match.createdAtMs);
  const hasNote = Boolean((match.notes || '').trim());

  const W = 1080, padX = 56, innerW = W - padX * 2, heroH = 318, stageTop = heroH + 26, stageH = 336;
  const duelCardTop = stageTop + stageH + 22, duelCardH = 204 + (hasNote ? 54 : 0), footerY = duelCardTop + duelCardH + 46, H = footerY + 42;
  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  const ac1 = spInfo.kind === 'crowns' ? '#B91C1C' : (spInfo.kind === 'color' ? spInfo.gemSpec.col : '#1D4ED8');
  drawEditorialCanvasShell(ctx, W, H, heroH, { isDark: sh.isDark, accent1: ac1, accent2: '#F59E0B' });
  ctx.save(); ctx.globalAlpha = 0.22;
  if (spInfo.kind === 'crowns') canvasDrawRoyalCrown(ctx, W - padX - 72, 124, 96, { imperial: true });
  else canvasDrawFacetedGem(ctx, W - padX - 66, 122, 48, spInfo.gemSpec.id, { sparkle: true });
  ctx.restore();

  ctx.save(); ctx.textBaseline = 'middle';
  ctx.beginPath(); ctx.arc(padX + 4.5, 44, 4.2, 0, Math.PI * 2); ctx.fillStyle = '#FBBF24'; ctx.fill();
  ctx.font = '800 13px "IBM Plex Mono", monospace'; ctx.fillStyle = '#FDE68A';
  ctx.fillText(`${spInfo.proclamation} · SPLENDOR DUEL · ${dStr.toUpperCase()}${match.duration ? ` · ${match.duration}M` : ''}`, padX + 18, 44);
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(padX, 66, innerW, 1);

  canvasRoundRect(ctx, padX, 86, 74, 74, 18);
  const ig = ctx.createLinearGradient(padX, 86, padX + 74, 160);
  ig.addColorStop(0, ac1); ig.addColorStop(1, '#0F172A');
  ctx.fillStyle = ig; ctx.fill(); ctx.strokeStyle = 'rgba(251,191,36,0.48)'; ctx.lineWidth = 1.5; ctx.stroke();
  if (iconWhiteImg) canvasSafeDrawImage(ctx, iconWhiteImg, padX + 14, 100, 46, 46);

  ctx.save();
  ctx.font = `700 46px ${SHARE_FONT_LUXURY}`; ctx.fillStyle = '#FFFFFF';
  ctx.fillText('Splendor Duel', padX + 94, 126);
  ctx.font = '600 15px "IBM Plex Mono", monospace'; ctx.fillStyle = 'rgba(226,232,240,0.78)';
  ctx.fillText(canvasTruncateText(ctx, `${spInfo.title} · Gremio de ${winner.name}`, innerW - 260), padX + 94, 154);
  ctx.restore();

  const wHasSc = winner.score !== null && winner.score !== undefined && winner.score !== '';
  const rHasSc = rival && rival.score !== null && rival.score !== undefined && rival.score !== '';
  const scoreSummary = (wHasSc && rHasSc) ? `${winner.score} – ${rival.score}` : (wHasSc ? `${winner.score} pts` : spInfo.raw);

  drawThemedCoopHeroKpis(ctx, padX, 186, innerW, [
    { label: 'FAVOR MONARCAS', val: winner.name, sub: isTie ? 'Empate' : 'Gremio ganador', col: '#FDE68A' },
    { label: 'VÍA DE VICTORIA', val: spInfo.raw, sub: spInfo.kind === 'crowns' ? 'Coronas forjadas' : (spInfo.kind === 'color' ? 'Obra maestra' : 'Prestigio'), col: '#93C5FD' },
    { label: 'MARCADOR', val: scoreSummary, sub: match.duration ? `${match.duration} min en mesa` : 'Duelo a 2', col: '#6EE7B7' },
  ]);

  drawSplendorVictoryCenterpiece(ctx, padX, stageTop, innerW, stageH, spInfo, winner, rival);

  drawThemedCoopCardBox(ctx, padX, duelCardTop, innerW, duelCardH, 20, sh);
  ctx.save(); ctx.font = '800 13px "IBM Plex Mono", monospace'; ctx.fillStyle = sh.inkMuted;
  ctx.fillText('GREMIOS DE ORFEBRES', padX + 26, duelCardTop + 34);
  ctx.textAlign = 'right'; ctx.fillText('NOTA EN MESA · S⁺–F', padX + innerW - 26, duelCardTop + 34);
  ctx.restore();

  const rows = [
    { pl: winner, pPerf: wPerf, isWin: true },
    ...(rival ? [{ pl: rival, pPerf: rPerf, isWin: isTie }] : []),
  ];
  rows.forEach((rw, idx) => {
    const ry = duelCardTop + 52 + idx * 70, rx = padX + 24, rwW = innerW - 48;
    const prof = getPlayerProfile(rw.pl.name);
    const pCol = sh.isDark ? getPlayerColorOnDark(rw.pl.name) : prof.color;
    const hasSc = rw.pl.score !== null && rw.pl.score !== undefined && rw.pl.score !== '';
    canvasRoundRect(ctx, rx, ry, rwW, 60, 14);
    ctx.fillStyle = rw.isWin ? (sh.isDark ? 'rgba(251,191,36,0.10)' : '#FDF8EC') : sh.cardBgSoft; ctx.fill();
    ctx.strokeStyle = rw.isWin ? (sh.isDark ? 'rgba(251,191,36,0.34)' : 'rgba(217,119,6,0.28)') : sh.cardStroke; ctx.lineWidth = 1.2; ctx.stroke();
    drawSplendorGuildSeal(ctx, rx + 34, ry + 30, 20, rw.pl.name, { isWinner: rw.isWin });
    ctx.save();
    ctx.font = rw.isWin ? `700 22px ${SHARE_FONT_LUXURY}` : `600 20px ${SHARE_FONT_LUXURY}`;
    ctx.fillStyle = sh.inkStrong; ctx.fillText(rw.pl.name, rx + 68, ry + 26);
    if (rw.isWin) canvasDrawRoundedStar(ctx, rx + 68 + ctx.measureText(rw.pl.name).width + 12, ry + 19, 12.5, '#F59E0B');
    ctx.restore();
    canvasDrawPlayerScoreBar(ctx, rx + 68, ry + 39, Math.max(240, rwW - 260), 6, {
      barPct: rw.pPerf?.barPct ?? (rw.isWin ? 1 : 0.6), isNegative: Boolean(rw.pPerf?.isNegative), playerColor: pCol,
      pal: { isLight: !sh.isDark, barTrack: sh.isDark ? 'rgba(255,255,255,0.09)' : 'rgba(20,23,22,0.08)' },
    });
    if (hasSc) {
      ctx.save(); ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.font = rw.isWin ? '800 26px "IBM Plex Mono", monospace' : '700 23px "IBM Plex Mono", monospace';
      ctx.fillStyle = rw.isWin ? sh.emText : sh.inkStrong;
      ctx.fillText(String(rw.pl.score), rx + rwW - 80, ry + (rw.pPerf?.marginTxt ? 23 : 30));
      if (rw.pPerf?.marginTxt) {
        ctx.font = '700 12px "IBM Plex Mono", monospace'; ctx.fillStyle = rw.isWin ? sh.emText : sh.inkMuted;
        ctx.fillText(String(rw.pPerf.marginTxt).replace(/\s*pts$/i, ''), rx + rwW - 80, ry + 43);
      }
      ctx.restore();
    }
    if (rw.pPerf?.grade) canvasDrawSwissGrade(ctx, rx + rwW - 14, ry + 30, rw.pPerf.grade, { fontSize: 24, barH: 25, barW: 4, isLight: !sh.isDark });
  });

  if (hasNote) {
    const ny = duelCardTop + 196;
    ctx.fillStyle = sh.rule; ctx.fillRect(padX + 24, ny, innerW - 48, 1.2);
    ctx.save(); ctx.font = `italic 500 16px ${SHARE_FONT_LUXURY}`; ctx.fillStyle = sh.inkBody;
    ctx.fillText(canvasTruncateText(ctx, `“${match.notes.trim()}”`, innerW - 48), padX + 24, ny + 32);
    ctx.restore();
  }

  drawEditorialBrandFooter(ctx, W, footerY, `Splendor Duel · ${dStr}`, sh.isDark, false);
  return canvas;
}

// =========================================================================
// LORD OF THE RINGS: DUEL — MAPA ANTIGUO DE TIERRA MEDIA (COMUNIDAD vs SAURON!)
//   Cambia por completo de atmósfera según el bando ganador (Comunidad: luz
//   dorada/esmeralda + Árbol Blanco | Sauron: ceniza volcánica + Ojo de Sauron)
//   y según las 4 condiciones: Anillo/Monte, 6 Razas, 7 Regiones, Dominio!
// =========================================================================
function parseLotrDuelVictoryInfo(match, winner = null) {
  const raw = String(match?.meta?.winType || match?.extraLabel || '').trim();
  const low = raw.toLowerCase();
  const winTag = normName(winner?.tag || '');
  const side = winTag === 'sauron' ? 'sauron' : (winTag === 'comunidad' ? 'fellowship' : 'neutral');

  if (/raza|pueblo|alianz/i.test(low)) {
    return {
      kind: 'races',
      side,
      raw: '6 Razas',
      title: side === 'sauron' ? '6 Razas Sometidas' : 'Alianza de las 6 Razas',
      shortBadge: side === 'sauron' ? 'SAURON · 6 RAZAS' : (side === 'fellowship' ? 'COMUNIDAD · 6 RAZAS' : '6 RAZAS ALIADAS'),
      chronicle: (w, r) => pickMatchLoreVariant(match, `lotr_races_${side}`, side === 'sauron' ? [
        `Desde los salones de Erebor hasta los bosques de Lindon, ${w} doblega la voluntad de las seis razas y somete la Tierra Media ante el avance imparable de ${r}.`,
        `Mediante promesas envenenadas y temor, ${w} arranca la sumisión de Elfos, Enanos, Hombres, Hobbits, Magos y Ents, sellando el triunfo de Sauron frente a ${r}.`,
        `Las alianzas del Oeste se quiebran una a una: bajo la bandera oscura de ${w}, las seis razas inclinan la cabeza y dejan sin esperanza la defensa de ${r}.`,
        `Ni la sabiduría de los Istari ni el orgullo de los Enanos resisten el cerco de ${w}, que ata a las seis razas al destino de Mordor sobre ${r}.`,
        `El eco de los tambores de guerra silencia los concilios libres: ${w} impone el yugo de la Sombra sobre las seis razas y vence a ${r}.`,
      ] : [
        `De los puertos de Lindon a la ciudad blanca de Gondor, ${w} reúne a las seis razas libres en un pacto inquebrantable que detiene la sombra de ${r}.`,
        `Elfos, Enanos, Hombres, Hobbits, Magos y Ents responden al llamado de ${w}, forjando la gran alianza de la Tercera Edad para prevalecer sobre ${r}.`,
        `Cuando todo parecía perdido, la diplomacia de ${w} enciende las almenaras y une a las seis razas bajo una misma causa, derrotando el designio de ${r}.`,
        `Las antiguas rencillas quedan atrás: ${w} entrelaza la fuerza de los seis linajes libres y hace brillar la esperanza en la Tierra Media frente a ${r}.`,
        `Convocados en concilio solemne, los seis linajes alzan sus estandartes junto a ${w}, sellando una victoria luminosa sobre las huestes de ${r}.`,
      ]),
      epilogue: pickMatchLoreVariant(match, `lotr_ep_races_${side}`, side === 'sauron' ? [
        '«En la oscuridad atarlos, sin un solo concilio que ose alzarse.»',
        '«Ningún estandarte del Oeste permaneció en pie ante la Sombra.»',
        '«El Libro Rojo registra en ceniza el día en que callaron las seis razas.»',
      ] : [
        '«Hasta la criatura más pequeña puede cambiar el curso del futuro.»',
        '«Unidos los seis linajes, ninguna sombra prevalece sobre el Oeste.»',
        '«Inscrito con tinta dorada en el Libro Rojo de la Frontera del Oeste.»',
      ]),
      accentLight: side === 'sauron' ? '#B91C1C' : '#1E5631',
      accentDark: side === 'sauron' ? '#F87171' : '#4ADE80',
      stampTop: side === 'sauron' ? 'SOMBRA TOTAL' : 'ALIANZA SELLADA',
      stampBot: side === 'sauron' ? '6 RAZAS SOMETIDAS' : '6 RAZAS UNIDAS',
    };
  }
  if (/domin|mayor[ií]a|cap[ií]tulo\s*3/i.test(low)) {
    return {
      kind: 'majority',
      side,
      raw: 'Dominio',
      title: side === 'sauron' ? 'Dominio de la Sombra' : 'Dominio de la Tierra Media',
      shortBadge: side === 'sauron' ? 'SAURON · DOMINIO' : (side === 'fellowship' ? 'COMUNIDAD · DOMINIO' : 'DOMINIO · CAP. III'),
      chronicle: (w, r) => pickMatchLoreVariant(match, `lotr_dom_${side}`, side === 'sauron' ? [
        `Al cerrarse el tercer capítulo de la guerra, las legiones de Sauron guiadas por ${w} controlan más fortalezas y tierras clave que ${r}, tiñendo el mapa de ceniza.`,
        `Tras una campaña agotadora de asedios y batallas en la frontera, ${w} asegura la supremacía territorial de Mordor y doblega la resistencia de ${r}.`,
        `Aunque el Anillo no alcanzó su fin, el peso de los ejércitos de ${w} inclina la balanza al cierre del Capítulo III y deja a ${r} sin dominio en el mapa.`,
        `Las torres negras vigilan los pasos del Anduin: al terminar la tercera edad del duelo, ${w} impone su dominio estratégico sobre las tierras de ${r}.`,
        `Sin tregua desde Rohan hasta Rhovanion, ${w} reclama la mayoría de los territorios en disputa y proclama la supremacía oscura ante ${r}.`,
      ] : [
        `Al concluir el tercer capítulo sin que caiga el Oeste, los ejércitos libres guiados por ${w} mantienen el dominio sobre la mayoría de regiones frente a ${r}.`,
        `Fortaleza a fortaleza, ${w} resiste la embestida del Este y cierra la campaña con presencia mayoritaria en el mapa, forzando la retirada de ${r}.`,
        `Con las almenaras encendidas a lo largo de la frontera, ${w} asegura el control estratégico de la Tierra Media al término del Capítulo III frente a ${r}.`,
        `La contienda se decide en el tablero de los reinos: la defensa tenaz de ${w} prevalece por dominio territorial y contiene la amenaza de ${r}.`,
        `Al disiparse el humo del último asedio, los estandartes de ${w} ondean en más tierras que los de ${r}, sellando la paz del Oeste.`,
      ]),
      epilogue: pickMatchLoreVariant(match, `lotr_ep_dom_${side}`, side === 'sauron' ? [
        '«Las fronteras cayeron y el Ojo contempló sus nuevos dominios.»',
        '«Al caer la noche del Capítulo III, la Sombra era dueña del mapa.»',
      ] : [
        '«Mientras queden torres firmes en el Oeste, la esperanza resiste.»',
        '«El valor en cada frontera decidió el destino del Capítulo III.»',
      ]),
      accentLight: side === 'sauron' ? '#B91C1C' : '#92400E',
      accentDark: side === 'sauron' ? '#FB7185' : '#FBBF24',
      stampTop: side === 'sauron' ? 'EL OJO PREVALECE' : 'CAPÍTULO III',
      stampBot: 'DOMINIO EN TIERRA MEDIA',
    };
  }
  if (/7\s*regi|regi[oó]n/i.test(low)) {
    return {
      kind: 'regions',
      side,
      raw: '7 Regiones',
      title: side === 'sauron' ? 'Sombra sobre las 7 Regiones' : 'Las 7 Regiones Liberadas',
      shortBadge: side === 'sauron' ? 'SAURON · 7 REGIONES' : (side === 'fellowship' ? 'COMUNIDAD · 7 REGIONES' : '7/7 REGIONES'),
      chronicle: (w, r) => pickMatchLoreVariant(match, `lotr_reg_${side}`, side === 'sauron' ? [
        `Desde la Puerta Negra hasta los puertos grises de Lindon, las huestes de Sauron al mando de ${w} ocupan las siete regiones y borran toda resistencia de ${r}.`,
        `Ninguna comarca queda a salvo: ${w} despliega torres oscuras en los siete reinos del mapa y consuma la conquista total de la Tierra Media sobre ${r}.`,
        `De Arnor a Mordor, el estandarte sin ojos de ${w} domina cada camino y cada fortaleza, sellando una victoria aplastante ante ${r}.`,
        `Un solo imperio de ceniza cubre ahora las siete tierras: la marcha implacable de ${w} no concede respiro alguno a las fuerzas de ${r}.`,
      ] : [
        `De Lindon hasta las mismísimas puertas de Mordor, ${w} extiende los estandartes libres por las siete regiones y expulsa definitivamente la sombra de ${r}.`,
        `Las siete tierras de la Tierra Media amanecen bajo la guardia de ${w}, cuyas fortalezas y tropas sellan un triunfo total frente a ${r}.`,
        `Ni una sola región queda en tinieblas: el avance coordinado de ${w} asegura los siete territorios del mapa y desbarata los planes de ${r}.`,
        `Desde los bosques del Norte hasta la Bahía de Belfalas, los pueblos celebran la liberación completa lograda por ${w} frente a ${r}.`,
      ]),
      epilogue: pickMatchLoreVariant(match, `lotr_ep_reg_${side}`, side === 'sauron' ? [
        '«Siete reinos cayeron bajo la sombra que partió de Barad-dûr.»',
        '«Del mar occidental al fuego del Este, solo impera una voluntad.»',
      ] : [
        '«Siete tierras libres vuelven a respirar bajo el cielo despejado.»',
        '«De Lindon a Gondor, todos los caminos pertenecen a la luz.»',
      ]),
      accentLight: side === 'sauron' ? '#991B1B' : '#7C2D12',
      accentDark: side === 'sauron' ? '#F87171' : '#FB923C',
      stampTop: side === 'sauron' ? 'OSCURIDAD TOTAL' : 'TIERRA MEDIA LIBRE',
      stampBot: '7 DE 7 REGIONES',
    };
  }
  return {
    kind: 'ring',
    side,
    raw: raw || 'Anillo / Monte',
    title: side === 'sauron' ? 'El Anillo Reclamado' : (side === 'fellowship' ? 'El Anillo Destruido' : 'La Búsqueda del Anillo'),
    shortBadge: side === 'sauron' ? 'SAURON · ANILLO' : (side === 'fellowship' ? 'COMUNIDAD · MONTE' : 'ANILLO · MONTE'),
    chronicle: (w, r) => pickMatchLoreVariant(match, `lotr_ring_${side}`, side === 'sauron' ? [
      `Los Jinetes Negros cierran la cacería antes de que el Portador alcance el volcán: ${w} recupera el Anillo Único para Sauron y frustra la gesta de ${r}.`,
      `A pocos pasos de su destino, la sombra de los Nazgûl guiados por ${w} atrapa al Portador y devuelve la joya suprema a su amo, derrotando a ${r}.`,
      `El Ojo descubre la senda oculta a tiempo: ${w} intercepta la misión de la Comunidad y reclama el Anillo Único en una persecución implacable frente a ${r}.`,
      `Ni el sigilo ni la valentía bastaron frente al acoso de ${w}: el Anillo vuelve a la mano de Sauron y la Tercera Edad se sume en tinieblas ante ${r}.`,
    ] : [
      `Tras sortear los peligros de Moria y las llanuras de Mordor, ${w} lleva el Anillo Único hasta las grietas del Monte del Destino y vence a ${r}.`,
      `El oro forjado en la oscuridad se funde al fin en el fuego que lo creó: la audaz travesía de ${w} hace triunfar a la Comunidad frente al asedio de ${r}.`,
      `Paso a paso desde La Comarca hasta el corazón de Mordor, ${w} elude a los Nazgûl de ${r} y cumple la mayor gesta de la Tierra Media.`,
      `Cuando el Ojo miraba hacia otro frente, ${w} culmina el último tramo de la senda del Anillo y derrumba la torre oscura de ${r}.`,
    ]),
    epilogue: pickMatchLoreVariant(match, `lotr_ep_ring_${side}`, side === 'sauron' ? [
      '«Un Anillo para encontrarlos y en la oscuridad atarlos para siempre.»',
      '«Los Nazgûl no descansaron hasta reclamar lo que pertenecía a su Señor.»',
    ] : [
      '«El peso ha terminado: el Anillo regresó al fuego del Monte del Destino.»',
      '«Así se canta en el Libro Rojo la hazaña del Portador.»',
    ]),
    accentLight: side === 'sauron' ? '#B91C1C' : '#9A3412',
    accentDark: side === 'sauron' ? '#FB923C' : '#FBBF24',
    stampTop: side === 'sauron' ? 'ANILLO RECLAMADO' : 'ANILLO DESTRUIDO',
    stampBot: side === 'sauron' ? 'TRIUNFO DE SAURON' : 'LA COMUNIDAD TRIUNFA',
  };
}

function canvasDrawOneRing(ctx, cx, cy, r = 36) {
  ctx.save();
  const halo = ctx.createRadialGradient(cx, cy, r * 0.65, cx, cy, r * 1.65);
  halo.addColorStop(0, 'rgba(245,158,11,0.46)'); halo.addColorStop(0.55, 'rgba(217,119,6,0.15)'); halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, r * 1.65, 0, Math.PI * 2); ctx.fill();

  const rg = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  rg.addColorStop(0, '#FEF08A'); rg.addColorStop(0.35, '#F59E0B'); rg.addColorStop(0.7, '#B45309'); rg.addColorStop(1, '#FDE047');
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2, true);
  ctx.fillStyle = rg; ctx.fill();
  ctx.strokeStyle = '#92400E'; ctx.lineWidth = 1.2; ctx.stroke();

  ctx.beginPath(); ctx.arc(cx, cy, r * 0.86, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,247,214,0.88)'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 4, 2, 4]); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
}

// Ojo de Sauron ardiente en Canvas 2D (para victorias de Sauron y Barad-dûr!)
function canvasDrawEyeOfSauron(ctx, cx, cy, r = 28) {
  ctx.save();
  const glow = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r * 1.9);
  glow.addColorStop(0, 'rgba(254,240,138,0.85)');
  glow.addColorStop(0.35, 'rgba(249,115,22,0.58)');
  glow.addColorStop(0.7, 'rgba(185,28,28,0.22)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, r * 1.9, 0, Math.PI * 2); ctx.fill();

  // Contorno almendrado de fuego del Ojo
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.quadraticCurveTo(cx, cy - r * 0.72, cx + r, cy);
  ctx.quadraticCurveTo(cx, cy + r * 0.72, cx - r, cy);
  ctx.closePath();
  const iris = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
  iris.addColorStop(0, '#FEF08A'); iris.addColorStop(0.45, '#F97316'); iris.addColorStop(1, '#991B1B');
  ctx.fillStyle = iris; ctx.fill();
  ctx.strokeStyle = '#FDE047'; ctx.lineWidth = 1.5; ctx.stroke();

  // Pupila vertical rasgada negra
  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.14, r * 0.56, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#090404'; ctx.fill();
  ctx.restore();
}

function drawCartographicCompassRose(ctx, cx, cy, r = 44, inkCol = '#5C452C', goldCol = '#B45309') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = inkCol; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.setLineDash([2.5, 3]); ctx.stroke(); ctx.setLineDash([]);

  for (let i = 0; i < 4; i++) {
    ctx.save(); ctx.rotate((i * Math.PI) / 2 + Math.PI / 4);
    ctx.beginPath(); ctx.moveTo(0, -r * 0.68); ctx.lineTo(r * 0.14, 0); ctx.lineTo(0, 0); ctx.closePath();
    ctx.fillStyle = inkCol; ctx.globalAlpha = 0.45; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -r * 0.68); ctx.lineTo(-r * 0.14, 0); ctx.lineTo(0, 0); ctx.closePath();
    ctx.strokeStyle = inkCol; ctx.lineWidth = 0.9; ctx.stroke();
    ctx.restore();
  }
  for (let i = 0; i < 4; i++) {
    ctx.save(); ctx.rotate((i * Math.PI) / 2);
    ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.19, 0); ctx.lineTo(0, 0); ctx.closePath();
    ctx.fillStyle = i === 0 ? goldCol : inkCol; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(-r * 0.19, 0); ctx.lineTo(0, 0); ctx.closePath();
    ctx.fillStyle = '#F5ECD8'; ctx.fill(); ctx.strokeStyle = inkCol; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fillStyle = goldCol; ctx.fill();
  ctx.font = '800 10px "IBM Plex Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = inkCol;
  ctx.fillText('N', 0, -r - 11); ctx.fillText('S', 0, r + 11);
  ctx.fillText('E', r + 11, 0); ctx.fillText('O', -r - 11, 0);
  ctx.restore();
}

// Mapa Antiguo de la Tierra Media — Cartografía Tolkien Detallada (costas fractales,
// triple oleaje costero, red fluvial con anchura variable y delta del Anduin, 65+ picos
// montañosos sombreados a pluma, bosques densos, colinas, navío élfico y marco graduado!)
function drawMiddleEarthParchmentMap(ctx, x, y, w, h, info, { isDark = false } = {}) {
  const isSauron = info.side === 'sauron';
  const isFellow = info.side === 'fellowship';
  const darkMap = isDark || isSauron;

  const inkMain   = darkMap ? '#F3E5CA' : '#352213';
  const inkSepia  = darkMap ? 'rgba(243,229,202,0.58)' : 'rgba(66,43,24,0.62)';
  const inkSoft   = darkMap ? 'rgba(243,229,202,0.18)' : 'rgba(66,43,24,0.19)';
  const inkCoast  = isSauron ? 'rgba(248,113,113,0.64)' : (darkMap ? 'rgba(243,229,202,0.62)' : 'rgba(54,34,18,0.72)');
  const seaCol0   = isSauron ? '#140709' : (darkMap ? '#0B1626' : '#DDD0B2');
  const seaCol1   = isSauron ? '#220B0D' : (darkMap ? '#13243B' : '#C9B896');
  const waterCol  = isSauron ? 'rgba(239,68,68,0.44)' : (darkMap ? 'rgba(96,165,250,0.56)' : 'rgba(52,102,134,0.62)');
  const waterEdge = isSauron ? 'rgba(127,29,29,0.55)' : (darkMap ? 'rgba(30,58,138,0.55)' : 'rgba(42,68,86,0.42)');
  const gold      = isSauron ? '#F97316' : (darkMap ? '#FBBF24' : '#9A6316');
  const accent    = darkMap ? info.accentDark : info.accentLight;

  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();

  // 1) Atmósfera base del mapa (ceniza volcánica si gana Sauron | pergamino luminoso si gana Comunidad)
  if (isSauron) {
    const sBg = ctx.createRadialGradient(x + w * 0.86, y + h * 0.62, 16, x + w * 0.72, y + h * 0.56, w * 0.86);
    sBg.addColorStop(0, '#44120D'); sBg.addColorStop(0.45, '#1E1110'); sBg.addColorStop(1, '#0F0A0A');
    ctx.fillStyle = sBg; ctx.fillRect(x, y, w, h);
    drawEditorialPaperGrain(ctx, x, y, w, h, true);
  } else {
    // Manchas sutiles de pergamino envejecido (viñeteado cartográfico cálido)
    const pGlow = ctx.createRadialGradient(x + w * 0.52, y + h * 0.45, w * 0.08, x + w * 0.50, y + h * 0.50, w * 0.68);
    if (isFellow && !isDark) {
      pGlow.addColorStop(0, 'rgba(255,248,224,0.42)'); pGlow.addColorStop(0.65, 'rgba(217,191,140,0.10)'); pGlow.addColorStop(1, 'rgba(120,84,42,0.16)');
    } else {
      pGlow.addColorStop(0, 'rgba(255,255,255,0.06)'); pGlow.addColorStop(1, 'rgba(0,0,0,0.22)');
    }
    ctx.fillStyle = pGlow; ctx.fillRect(x, y, w, h);
  }

  // 2) COSTA OCCIDENTAL DETALLADA (42 vértices fieles: Forochel, Golfo de Lune, Minhiriath, Andrast, Bahía de Belfalas)
  const coastNorm = [
    [0.24, 0.00], [0.22, 0.05], [0.20, 0.09], [0.16, 0.12], [0.18, 0.16],
    [0.14, 0.21], [0.12, 0.25], [0.19, 0.27], [0.24, 0.29], [0.21, 0.32],
    [0.15, 0.34], [0.14, 0.38], [0.16, 0.42], [0.18, 0.46], [0.21, 0.49],
    [0.24, 0.53], [0.23, 0.57], [0.26, 0.61], [0.29, 0.64], [0.28, 0.68],
    [0.32, 0.72], [0.36, 0.75], [0.33, 0.78], [0.38, 0.80], [0.43, 0.79],
    [0.47, 0.81], [0.50, 0.84], [0.53, 0.88], [0.57, 0.91], [0.59, 0.95], [0.62, 1.00],
  ];
  const traceCoastSea = (offsetX = 0) => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    coastNorm.forEach(([cxN, cyN], i) => {
      const px = x + cxN * w + offsetX;
      const py = y + cyN * h;
      if (i === 0) ctx.lineTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.lineTo(x, y + h);
    ctx.closePath();
  };

  // Relleno de Mar Belegaer con gradiente oceánico antiguo
  traceCoastSea(0);
  const seaG = ctx.createLinearGradient(x, y, x + w * 0.55, y + h);
  seaG.addColorStop(0, seaCol0); seaG.addColorStop(1, seaCol1);
  ctx.fillStyle = seaG; ctx.fill();

  // Triple oleaje costero paralelo (efecto grabado de mapa de Tolkien!)
  ctx.save();
  traceCoastSea(0); ctx.clip();
  [6, 13, 21].forEach((off, idx) => {
    ctx.beginPath();
    coastNorm.forEach(([cxN, cyN], i) => {
      const px = x + cxN * w - off, py = y + cyN * h + off * 0.12;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.strokeStyle = isSauron ? `rgba(248,113,113,${0.26 - idx * 0.07})` : (darkMap ? `rgba(243,229,202,${0.22 - idx * 0.06})` : `rgba(74,52,32,${0.28 - idx * 0.08})`);
    ctx.lineWidth = idx === 0 ? 1.2 : 0.85;
    ctx.stroke();
  });

  // Pequeña isla de Tol Falas en la Bahía de Belfalas
  const tfX = x + w * 0.44, tfY = y + h * 0.90;
  ctx.beginPath(); ctx.ellipse(tfX, tfY, 12, 6, -0.35, 0, Math.PI * 2);
  ctx.fillStyle = isSauron ? '#1E1110' : (darkMap ? '#1A1612' : '#EFE4CA'); ctx.fill();
  ctx.strokeStyle = inkCoast; ctx.lineWidth = 1.3; ctx.stroke();

  // Onditas oceánicas finas + pequeño barco velero antiguo en el Mar Belegaer
  ctx.strokeStyle = inkSoft; ctx.lineWidth = 0.9;
  for (let wy = y + 72; wy < y + h - 22; wy += 28) {
    ctx.beginPath();
    for (let wx = x + 22; wx < x + w * 0.52; wx += 58) {
      const shift = (wy % 56 === 0) ? 16 : 0;
      ctx.moveTo(wx + shift, wy); ctx.quadraticCurveTo(wx + shift + 8, wy - 3, wx + shift + 16, wy);
      ctx.quadraticCurveTo(wx + shift + 24, wy - 3, wx + shift + 32, wy);
    }
    ctx.stroke();
  }
  // Mini navío élfico navegando en aguas del oeste (arriba-izquierda del sello)
  const shX = x + w * 0.085, shY = y + h * 0.62;
  ctx.save(); ctx.translate(shX, shY);
  ctx.strokeStyle = inkSepia; ctx.fillStyle = inkSepia; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(-12, 2); ctx.quadraticCurveTo(0, 9, 12, 2); ctx.lineTo(8, 6); ctx.lineTo(-8, 6); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, 3); ctx.lineTo(0, -14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -13); ctx.quadraticCurveTo(10, -7, 0, -1); ctx.closePath(); ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1; ctx.stroke();
  ctx.restore();
  ctx.restore();

  // Contorno principal de la costa en tinta sepia oscura
  ctx.beginPath();
  coastNorm.forEach(([cxN, cyN], i) => {
    const px = x + cxN * w, py = y + cyN * h;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.strokeStyle = inkCoast; ctx.lineWidth = 2.0; ctx.lineJoin = 'round'; ctx.stroke();

  // 3) LÍNEAS DE RUMBO CARTOGRÁFICAS + MAR DE RHÛN & LAGO NÛRNEN
  const roseX = x + w - 76, roseY = y + 76;
  ctx.save();
  ctx.strokeStyle = inkSoft; ctx.lineWidth = 0.65;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(roseX, roseY); ctx.lineTo(roseX + Math.cos(a) * w, roseY + Math.sin(a) * w); ctx.stroke();
  }
  // Mar de Rhûn (borde este) y Lago Nûrnen (sur de Mordor)
  const drawInlandLake = (lx, ly, rx, ry, rot) => {
    ctx.beginPath(); ctx.ellipse(lx, ly, rx, ry, rot, 0, Math.PI * 2);
    ctx.fillStyle = seaCol1; ctx.fill();
    ctx.strokeStyle = inkCoast; ctx.lineWidth = 1.2; ctx.stroke();
  };
  drawInlandLake(x + w * 0.94, y + h * 0.36, 32, 22, 0.3);
  drawInlandLake(x + w * 0.87, y + h * 0.77, 19, 10, -0.2);
  ctx.restore();

  // 4) RED FLUVIAL DE ANCHURA VARIABLE + DELTA RAMIFICADO DEL GRAN RÍO ANDUIN!
  // Helper: dibuja un río orgánico que nace fino y se ensancha progresivamente con orillas entintadas
  const drawTaperedRiver = (ptsNorm, wStart, wEnd) => {
    const pts = ptsNorm.map(([rx, ry]) => [x + rx * w, y + ry * h]);
    // Subdividimos cada segmento con ligera sinuosidad natural y grosor interpolado
    for (let i = 0; i < pts.length - 1; i++) {
      const t0 = i / (pts.length - 1);
      const t1 = (i + 1) / (pts.length - 1);
      const ww = wStart + (wEnd - wStart) * ((t0 + t1) * 0.5);
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const mx = (x0 + x1) * 0.5 + Math.sin(i * 2.7) * 5;
      const my = (y0 + y1) * 0.5 + Math.cos(i * 2.1) * 3;
      // Orilla exterior sutil
      ctx.strokeStyle = waterEdge; ctx.lineWidth = ww + 1.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
      // Cauce central azul/agua
      ctx.strokeStyle = waterCol; ctx.lineWidth = ww;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
    }
  };

  ctx.save();
  // Gran Río Anduin (desde el norte entre Montañas Nubladas y Bosque Negro hasta la Bahía de Belfalas)
  drawTaperedRiver([
    [0.54, 0.05], [0.555, 0.14], [0.548, 0.24], [0.562, 0.34], [0.552, 0.43],
    [0.578, 0.52], [0.608, 0.60], [0.622, 0.68], [0.606, 0.76], [0.575, 0.83], [0.542, 0.89],
  ], 1.6, 7.6);
  // Delta ramificado (Desembocadura del Anduin en 3 canales!)
  drawTaperedRiver([[0.575, 0.83], [0.546, 0.86], [0.518, 0.87]], 3.6, 1.8);
  drawTaperedRiver([[0.568, 0.84], [0.564, 0.88], [0.562, 0.91]], 3.8, 2.0);
  // Afluentes principales del Anduin y ríos de Eriador/Gondor:
  drawTaperedRiver([[0.48, 0.07], [0.515, 0.11], [0.555, 0.14]], 1.0, 2.2); // Langwell
  drawTaperedRiver([[0.48, 0.45], [0.52, 0.46], [0.564, 0.48]], 1.2, 2.6);  // Celebrant (Lothlórien)
  drawTaperedRiver([[0.51, 0.56], [0.555, 0.60], [0.605, 0.62]], 1.2, 2.8); // Entaguas (Fangorn -> Anduin)
  drawTaperedRiver([[0.47, 0.58], [0.42, 0.64], [0.37, 0.70], [0.34, 0.74]], 1.1, 2.8); // Río Isen
  drawTaperedRiver([[0.44, 0.31], [0.39, 0.42], [0.34, 0.52], [0.27, 0.61]], 1.1, 3.2); // Bruinen / Gwathló
  drawTaperedRiver([[0.32, 0.28], [0.30, 0.40], [0.28, 0.50], [0.24, 0.55]], 1.1, 2.6); // Brandivino (Comarca)
  drawTaperedRiver([[0.74, 0.78], [0.66, 0.81], [0.59, 0.84]], 1.0, 2.2);   // Poros (sur de Gondor)
  drawTaperedRiver([[0.70, 0.16], [0.76, 0.24], [0.85, 0.31], [0.91, 0.35]], 1.1, 2.8); // Río Rápido (Erebor -> Rhûn)

  // Ciénagas de los Muertos (pequeños trazos horizontales de pantano)
  ctx.strokeStyle = inkSoft; ctx.lineWidth = 1;
  [[0.66, 0.60], [0.68, 0.62], [0.65, 0.63], [0.69, 0.64]].forEach(([mx, my]) => {
    const px = x + mx * w, py = y + my * h;
    ctx.beginPath(); ctx.moveTo(px - 8, py); ctx.lineTo(px + 8, py); ctx.moveTo(px - 4, py + 3); ctx.lineTo(px + 5, py + 3); ctx.stroke();
  });
  ctx.restore();

  // 5) BOSQUES DENSO-ESCALONADOS ESTILO TOLKIEN (Bosque Negro, Fangorn, Lothlórien, Bosque Viejo)
  const drawTolkienForest = (blobs) => {
    ctx.save();
    blobs.forEach(([rx, ry, rad]) => {
      const fx = x + rx * w, fy = y + ry * h;
      // Sombra verde-sepia suave bajo la copa
      ctx.beginPath(); ctx.arc(fx, fy, rad, 0, Math.PI * 2);
      ctx.fillStyle = isSauron ? 'rgba(90,26,22,0.34)' : (darkMap ? 'rgba(34,74,52,0.34)' : 'rgba(116,136,88,0.22)');
      ctx.fill();
      // Copas onduladas entintadas
      ctx.strokeStyle = isSauron ? 'rgba(248,113,113,0.34)' : (darkMap ? 'rgba(167,243,208,0.28)' : 'rgba(62,74,42,0.46)');
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.arc(fx - rad * 0.35, fy - rad * 0.1, rad * 0.52, Math.PI * 0.85, Math.PI * 2.05);
      ctx.arc(fx + rad * 0.25, fy - rad * 0.15, rad * 0.56, Math.PI * 1.1, Math.PI * 2.25);
      ctx.stroke();
      // Tronquitos sutiles en la base
      ctx.beginPath();
      ctx.moveTo(fx - rad * 0.25, fy + rad * 0.22); ctx.lineTo(fx - rad * 0.25, fy + rad * 0.55);
      ctx.moveTo(fx + rad * 0.25, fy + rad * 0.20); ctx.lineTo(fx + rad * 0.25, fy + rad * 0.52);
      ctx.stroke();
    });
    ctx.restore();
  };
  // Bosque Negro (Mirkwood — gran masa al este del Anduin)
  drawTolkienForest([
    [0.62, 0.22, 13], [0.65, 0.20, 14], [0.69, 0.22, 13], [0.72, 0.25, 12],
    [0.61, 0.27, 14], [0.65, 0.27, 15], [0.69, 0.29, 14], [0.72, 0.32, 13],
    [0.62, 0.33, 13], [0.66, 0.35, 14], [0.70, 0.36, 13], [0.65, 0.40, 12], [0.68, 0.41, 11],
  ]);
  // Fangorn & Lothlórien
  drawTolkienForest([[0.52, 0.51, 10], [0.54, 0.53, 11], [0.51, 0.56, 11], [0.54, 0.58, 10], [0.55, 0.45, 9]]);
  // Bosque Viejo / Comarca / Trollshaws
  drawTolkienForest([[0.32, 0.39, 10], [0.35, 0.41, 9], [0.40, 0.32, 9], [0.38, 0.35, 9]]);

  // Colinas onduladas en Eriador y Emyn Muil
  ctx.save();
  ctx.strokeStyle = inkSoft; ctx.lineWidth = 1.1;
  [[0.26, 0.36], [0.28, 0.38], [0.35, 0.27], [0.38, 0.25], [0.61, 0.53], [0.63, 0.55]].forEach(([hx, hy]) => {
    const px = x + hx * w, py = y + hy * h;
    ctx.beginPath(); ctx.moveTo(px - 11, py + 3); ctx.quadraticCurveTo(px, py - 7, px + 11, py + 3); ctx.stroke();
  });
  ctx.restore();

  // 6) CORDILLERAS TOLKIEN CON SOMBREO A PLUMA (65+ PICOS SUPERPUESTOS CON RAYADO EN LADERA ESTE!)
  const drawShadedPeak = (px, py, sc = 1, isVolcano = false) => {
    ctx.save(); ctx.translate(px, py); ctx.scale(sc, sc);
    const fillBase = isVolcano
      ? (darkMap ? '#2A0C09' : '#D5BFA2')
      : (isSauron ? '#1D1210' : (darkMap ? '#1A1612' : '#EFE4CA'));

    ctx.beginPath();
    if (isVolcano) {
      ctx.moveTo(-25, 17); ctx.lineTo(-12, -4); ctx.lineTo(-7, -16);
      ctx.lineTo(0, -13); ctx.lineTo(7, -16); ctx.lineTo(13, -3); ctx.lineTo(25, 17);
    } else {
      ctx.moveTo(-18, 12); ctx.lineTo(-7, -3); ctx.lineTo(0, -15);
      ctx.lineTo(8, -2); ctx.lineTo(18, 12);
    }
    ctx.closePath();
    ctx.fillStyle = fillBase; ctx.fill();

    // Sombra derecha (ladera oriental) con rayado a pluma de mapa antiguo!
    ctx.beginPath();
    if (isVolcano) {
      ctx.moveTo(0, -13); ctx.lineTo(7, -16); ctx.lineTo(25, 17); ctx.lineTo(3, 17);
    } else {
      ctx.moveTo(0, -15); ctx.lineTo(8, -2); ctx.lineTo(18, 12); ctx.lineTo(2, 12);
    }
    ctx.closePath();
    ctx.fillStyle = isVolcano ? 'rgba(185,28,28,0.36)' : (darkMap ? 'rgba(0,0,0,0.42)' : 'rgba(62,40,20,0.20)');
    ctx.fill();

    // Rayado fino en la vertiente derecha + cresta central
    ctx.strokeStyle = isVolcano ? (darkMap ? '#FB923C' : '#991B1B') : inkCoast;
    ctx.lineWidth = isVolcano ? 1.9 : 1.25; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath();
    if (isVolcano) {
      ctx.moveTo(-25, 17); ctx.lineTo(-12, -4); ctx.lineTo(-7, -16); ctx.lineTo(7, -16); ctx.lineTo(13, -3); ctx.lineTo(25, 17);
      // Resplandor de lava del cráter
      ctx.stroke();
      ctx.strokeStyle = '#F97316'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-6, -15); ctx.quadraticCurveTo(0, -11, 6, -15); ctx.stroke();
      // Penacho de humo volcánico saliendo hacia el este
      ctx.fillStyle = isSauron ? 'rgba(248,113,113,0.22)' : 'rgba(90,72,62,0.18)';
      [[6, -24, 7], [15, -31, 9], [26, -35, 10]].forEach(([sx, sy, sr]) => {
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
      });
    } else {
      ctx.moveTo(-18, 12); ctx.lineTo(-7, -3); ctx.lineTo(0, -15); ctx.lineTo(8, -2); ctx.lineTo(18, 12);
      ctx.moveTo(0, -15); ctx.quadraticCurveTo(1.5, -2, 3, 11);
      // 3 trazos cortos de hachura en la sombra
      ctx.moveTo(2, -4); ctx.lineTo(9, 2);
      ctx.moveTo(3, 2); ctx.lineTo(12, 8);
      ctx.moveTo(3, 7); ctx.lineTo(14, 11);
      ctx.stroke();
    }
    ctx.restore();
  };

  // Lista completa ordenada de Norte a Sur para superposición 3D limpia!
  const allPeaks = [
    // Ered Mithrin (Montañas Grises norte)
    [0.50, 0.08, 0.78], [0.55, 0.09, 0.85], [0.60, 0.08, 0.82], [0.66, 0.10, 0.80],
    // Ered Luin (Montañas Azules oeste)
    [0.23, 0.14, 0.72], [0.22, 0.20, 0.78], [0.21, 0.25, 0.74], [0.19, 0.35, 0.72], [0.20, 0.40, 0.70],
    // Erebor (Montaña Solitaria)
    [0.72, 0.17, 1.05], [0.76, 0.18, 0.72],
    // Montañas Nubladas (doble cresta densa N -> S!)
    [0.46, 0.13, 0.86], [0.49, 0.16, 0.96], [0.45, 0.20, 0.92], [0.48, 0.24, 1.06],
    [0.44, 0.28, 0.94], [0.47, 0.32, 1.12], [0.44, 0.36, 0.98], [0.47, 0.40, 1.10],
    [0.45, 0.45, 1.04], [0.48, 0.49, 0.96], [0.46, 0.54, 0.92], [0.48, 0.58, 0.84],
    // Muro Norte de Mordor (Ered Lithui)
    [0.74, 0.50, 0.86], [0.78, 0.49, 0.94], [0.83, 0.50, 0.92], [0.88, 0.51, 0.88], [0.93, 0.52, 0.82],
    // Muro Oeste de Mordor (Ephel Dúath)
    [0.71, 0.55, 0.88], [0.72, 0.61, 0.96], [0.73, 0.67, 0.94], [0.74, 0.73, 0.92], [0.76, 0.79, 0.88],
    // Montañas Blancas (Ered Nimrais — Gondor)
    [0.37, 0.70, 0.78], [0.42, 0.72, 0.92], [0.47, 0.74, 1.02], [0.52, 0.76, 1.00], [0.57, 0.75, 0.94], [0.61, 0.73, 0.86],
    // Muro Sur de Mordor
    [0.80, 0.81, 0.85], [0.85, 0.82, 0.84], [0.91, 0.81, 0.80],
  ].sort((a, b) => a[1] - b[1]);

  allPeaks.forEach(([rx, ry, sc]) => drawShadedPeak(x + rx * w, y + ry * h, sc, false));
  // Monte del Destino (Orodruin) en el corazón de Mordor
  drawShadedPeak(x + w * 0.83, y + h * 0.65, 1.32, true);

  // 7) TOPONIMIA CARTOGRÁFICA SUTIL EN CURSIVA SEPIA (da vida real de mapa antiguo!)
  ctx.save();
  ctx.textAlign = 'center';
  const mapLabels = [
    { txt: 'Mar Belegaer',       rx: 0.11, ry: 0.93, sz: 16.5, rot: 0 },
    { txt: 'Bahía de Belfalas',  rx: 0.40, ry: 0.88, sz: 12.5, rot: 0.08 },
    { txt: 'Eriador',            rx: 0.34, ry: 0.30, sz: 13.5, rot: 0 },
    { txt: 'Montañas Nubladas',  rx: 0.42, ry: 0.42, sz: 11.5, rot: -1.42 },
    { txt: 'Río Anduin',         rx: 0.59, ry: 0.44, sz: 11.5, rot: 1.38 },
    { txt: 'Bosque Negro',       rx: 0.67, ry: 0.28, sz: 12.5, rot: 0 },
    { txt: 'Rohan',              rx: 0.52, ry: 0.66, sz: 13.0, rot: 0 },
    { txt: 'Mordor',             rx: 0.85, ry: 0.73, sz: 14.5, rot: 0 },
  ];
  mapLabels.forEach((lb) => {
    ctx.save();
    ctx.translate(x + lb.rx * w, y + lb.ry * h);
    ctx.rotate(lb.rot);
    ctx.font = `italic 600 ${lb.sz}px ${SHARE_FONT_FOLIO}`;
    ctx.fillStyle = isSauron ? 'rgba(248,113,113,0.34)' : (darkMap ? 'rgba(243,229,202,0.30)' : 'rgba(66,43,24,0.38)');
    ctx.fillText(lb.txt, 0, 0);
    ctx.restore();
  });
  ctx.restore();

  // 8) SI GANA SAURON: BARAD-DÛR + OJO DE SAURON BARRIENDO EL MAPA CON HACES DE SOMBRA
  if (isSauron) {
    const eyeX = x + w * 0.90, eyeY = y + h * 0.57;
    ctx.save();
    const beamG = ctx.createLinearGradient(eyeX, eyeY, x + w * 0.22, y + h * 0.46);
    beamG.addColorStop(0, 'rgba(249,115,22,0.34)'); beamG.addColorStop(0.55, 'rgba(185,28,28,0.12)'); beamG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.beginPath(); ctx.moveTo(eyeX, eyeY); ctx.lineTo(x + w * 0.16, y + h * 0.24); ctx.lineTo(x + w * 0.22, y + h * 0.72); ctx.closePath();
    ctx.fillStyle = beamG; ctx.fill();
    ctx.fillStyle = '#090404'; ctx.strokeStyle = 'rgba(248,113,113,0.55)'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(eyeX - 16, eyeY + 56); ctx.lineTo(eyeX - 10, eyeY + 12); ctx.lineTo(eyeX - 16, eyeY - 4);
    ctx.lineTo(eyeX - 7, eyeY + 4); ctx.lineTo(eyeX + 7, eyeY + 4); ctx.lineTo(eyeX + 16, eyeY - 4);
    ctx.lineTo(eyeX + 10, eyeY + 12); ctx.lineTo(eyeX + 16, eyeY + 56); ctx.closePath();
    ctx.fill(); ctx.stroke();
    canvasDrawEyeOfSauron(ctx, eyeX, eyeY - 4, 24);
    ctx.restore();
  }

  // 9) ROSA DE LOS VIENTOS + CARTELA DE TÍTULO DEL MAPA
  drawCartographicCompassRose(ctx, roseX, roseY, 40, inkMain, gold);

  ctx.save();
  canvasRoundRect(ctx, x + 22, y + 20, 356, 80, 10);
  ctx.fillStyle = isSauron ? 'rgba(24,8,8,0.90)' : (darkMap ? 'rgba(20,16,12,0.88)' : 'rgba(250,244,228,0.94)'); ctx.fill();
  ctx.strokeStyle = isSauron ? '#DC2626' : inkCoast; ctx.lineWidth = 1.6; ctx.stroke();
  canvasRoundRect(ctx, x + 27, y + 25, 346, 70, 6);
  ctx.strokeStyle = gold; ctx.lineWidth = 0.85; ctx.stroke();
  ctx.font = `700 28px ${SHARE_FONT_TOLKIEN}`; ctx.fillStyle = inkMain;
  ctx.fillText('Tierra Media', x + 44, y + 58);
  ctx.font = '800 10.5px "IBM Plex Mono", monospace'; ctx.fillStyle = accent;
  ctx.fillText(info.shortBadge, x + 44, y + 81);
  if (isSauron) canvasDrawEyeOfSauron(ctx, x + 344, y + 60, 16);
  else canvasDrawOneRing(ctx, x + 344, y + 60, 16);
  ctx.restore();

  // 10) CAPA DE CONDICIÓN DE VICTORIA SOBRE EL MAPA
  if (info.kind === 'ring') {
    const stops = [
      { name: 'La Comarca', rx: 0.27, ry: 0.42 },
      { name: 'Rivendel',   rx: 0.42, ry: 0.32 },
      { name: 'Moria',      rx: 0.47, ry: 0.48 },
      { name: 'Lothlórien', rx: 0.56, ry: 0.55 },
      { name: 'Monte del Destino', rx: 0.83, ry: 0.65 },
    ];
    ctx.save();
    ctx.strokeStyle = isSauron ? '#EF4444' : '#B45309';
    ctx.lineWidth = 3.2; ctx.setLineDash([8, 6]); ctx.lineCap = 'round';
    ctx.beginPath();
    stops.forEach((s, i) => {
      const px = x + w * s.rx, py = y + h * s.ry;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.stroke(); ctx.setLineDash([]);

    stops.forEach((s, i) => {
      const px = x + w * s.rx, py = y + h * s.ry, isEnd = i === stops.length - 1;
      if (isEnd) {
        canvasDrawOneRing(ctx, px, py - 40, 38);
      } else {
        ctx.beginPath(); ctx.arc(px, py, i === 0 ? 7.5 : 5.5, 0, Math.PI * 2);
        ctx.fillStyle = isSauron ? '#DC2626' : (i === 0 ? '#059669' : '#B45309'); ctx.fill();
        ctx.strokeStyle = '#FFFDF7'; ctx.lineWidth = 1.6; ctx.stroke();
      }
      ctx.font = `700 15.5px ${SHARE_FONT_FOLIO}`; ctx.textAlign = 'center';
      ctx.fillStyle = isEnd ? (darkMap ? '#FDBA74' : '#991B1B') : inkMain;
      ctx.fillText(s.name, px, py + (isEnd ? 34 : 22));
    });
    ctx.restore();

  } else if (info.kind === 'races') {
    const races = [
      { name: 'Elfos',   sub: 'Lindon',   rx: 0.16, ry: 0.46, col: '#059669', sym: 'leaf' },
      { name: 'Hobbits', sub: 'Comarca',  rx: 0.30, ry: 0.44, col: '#65A30D', sym: 'door' },
      { name: 'Enanos',  sub: 'Erebor',   rx: 0.67, ry: 0.25, col: '#B45309', sym: 'hammer' },
      { name: 'Magos',   sub: 'Isengard', rx: 0.42, ry: 0.68, col: '#7C3AED', sym: 'star' },
      { name: 'Ents',    sub: 'Fangorn',  rx: 0.56, ry: 0.55, col: '#0D9488', sym: 'tree' },
      { name: 'Hombres', sub: 'Gondor',   rx: 0.65, ry: 0.80, col: '#1D4ED8', sym: 'crown' },
    ];
    ctx.save();
    ctx.strokeStyle = isSauron ? 'rgba(248,113,113,0.52)' : (darkMap ? 'rgba(251,191,36,0.48)' : 'rgba(180,83,9,0.46)');
    ctx.lineWidth = 1.8; ctx.setLineDash([5, 5]);
    const centerP = [x + w * 0.48, y + h * 0.52];
    races.forEach((rc) => {
      ctx.beginPath(); ctx.moveTo(centerP[0], centerP[1]); ctx.lineTo(x + w * rc.rx, y + h * rc.ry); ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.restore();

    races.forEach((rc) => {
      const rx = x + w * rc.rx, ry = y + h * rc.ry;
      const rM = 28;
      // 1) Medallón esmaltado con bisel metálico dorado y sombra realista sobre el mapa
      ctx.save();
      ctx.shadowColor = 'rgba(20,12,6,0.42)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
      ctx.beginPath(); ctx.arc(rx, ry, rM, 0, Math.PI * 2);
      const rimG = ctx.createLinearGradient(rx - rM, ry - rM, rx + rM, ry + rM);
      if (isSauron) { rimG.addColorStop(0, '#FCA5A5'); rimG.addColorStop(0.5, '#B91C1C'); rimG.addColorStop(1, '#450A0A'); }
      else { rimG.addColorStop(0, '#FEF9C3'); rimG.addColorStop(0.45, '#D99B26'); rimG.addColorStop(1, '#78460C'); }
      ctx.fillStyle = rimG; ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.beginPath(); ctx.arc(rx, ry, rM - 3.2, 0, Math.PI * 2);
      const enamelG = ctx.createRadialGradient(rx - 7, ry - 8, 3, rx, ry, rM - 3);
      if (isSauron) {
        enamelG.addColorStop(0, '#7F1D1D'); enamelG.addColorStop(0.65, '#3B080A'); enamelG.addColorStop(1, '#140304');
      } else {
        enamelG.addColorStop(0, rc.col); enamelG.addColorStop(0.72, rc.col); enamelG.addColorStop(1, '#0F172A');
      }
      ctx.fillStyle = enamelG; ctx.fill();
      ctx.strokeStyle = 'rgba(255,250,220,0.45)'; ctx.lineWidth = 0.9; ctx.stroke();

      // 2) Emblema ilustrado detallado propio de cada una de las 6 Razas de la Tierra Media!
      ctx.translate(rx, ry);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';

      if (rc.sym === 'leaf') {
        // ELFOS (LINDON): Broche de Hoja de Mallorn de Lórien con nervaduras plateadas y espiral dorada
        const lg = ctx.createLinearGradient(-10, -14, 10, 14);
        lg.addColorStop(0, '#D1FAE5'); lg.addColorStop(0.55, '#34D399'); lg.addColorStop(1, '#065F46');
        ctx.beginPath();
        ctx.moveTo(0, -15);
        ctx.bezierCurveTo(12, -8, 13, 6, 0, 13);
        ctx.bezierCurveTo(-13, 6, -12, -8, 0, -15);
        ctx.closePath();
        ctx.fillStyle = lg; ctx.fill();
        ctx.strokeStyle = '#FEF08A'; ctx.lineWidth = 1.6; ctx.stroke();
        // Nervio central y venas élficas + tallo en espiral
        ctx.strokeStyle = '#FFFBEB'; ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -13); ctx.lineTo(0, 15);
        ctx.moveTo(0, -5); ctx.quadraticCurveTo(5, -6, 7.5, -9);
        ctx.moveTo(0, -5); ctx.quadraticCurveTo(-5, -6, -7.5, -9);
        ctx.moveTo(0, 2); ctx.quadraticCurveTo(6, 0.5, 8.5, -2.5);
        ctx.moveTo(0, 2); ctx.quadraticCurveTo(-6, 0.5, -8.5, -2.5);
        ctx.stroke();
        ctx.beginPath(); ctx.arc(3, 15, 2.5, Math.PI, Math.PI * 2.4); ctx.strokeStyle = '#FEF08A'; ctx.stroke();

      } else if (rc.sym === 'door') {
        // HOBBITS (COMARCA): Puerta redonda de Bolsón Cerrado con tablas de madera, marco de piedra y pomo de latón!
        ctx.beginPath(); ctx.arc(0, 0.5, 14, 0, Math.PI * 2);
        ctx.fillStyle = '#78350F'; ctx.fill(); // marco de madera exterior
        ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0.5, 11.4, 0, Math.PI * 2);
        const dg = ctx.createRadialGradient(-3, -3, 1, 0, 0.5, 12);
        dg.addColorStop(0, '#84CC16'); dg.addColorStop(1, '#365314');
        ctx.fillStyle = dg; ctx.fill();
        // Tablas verticales de la puerta
        ctx.save();
        ctx.beginPath(); ctx.arc(0, 0.5, 11.2, 0, Math.PI * 2); ctx.clip();
        ctx.strokeStyle = 'rgba(20,40,8,0.45)'; ctx.lineWidth = 1.1;
        [-6, -2, 2, 6].forEach((tx) => { ctx.beginPath(); ctx.moveTo(tx, -12); ctx.lineTo(tx, 13); ctx.stroke(); });
        // Bisagras de hierro a la izquierda
        ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(-11, -4); ctx.lineTo(-5, -4); ctx.moveTo(-11, 5); ctx.lineTo(-5, 5); ctx.stroke();
        ctx.restore();
        // Pomo central brillante de latón dorado
        ctx.beginPath(); ctx.arc(0, 0.5, 3.1, 0, Math.PI * 2);
        ctx.fillStyle = '#FEF08A'; ctx.fill();
        ctx.strokeStyle = '#92400E'; ctx.lineWidth = 1; ctx.stroke();

      } else if (rc.sym === 'hammer') {
        // ENANOS (EREBOR): Martillo de Guerra Khazad de acero biselado con runa de oro y pomo
        // Mango de roble reforzado
        ctx.fillStyle = '#FDE68A'; ctx.strokeStyle = '#451A03'; ctx.lineWidth = 1.2;
        canvasRoundRect(ctx, -2.5, -4, 5, 19, 1.5); ctx.fill(); ctx.stroke();
        // Pomo inferior dorado
        ctx.beginPath(); ctx.moveTo(-5, 13.5); ctx.lineTo(5, 13.5); ctx.lineTo(3.2, 16.8); ctx.lineTo(-3.2, 16.8); ctx.closePath();
        ctx.fillStyle = '#F59E0B'; ctx.fill(); ctx.stroke();
        // Remate piramidal superior
        ctx.beginPath(); ctx.moveTo(-4.5, -13); ctx.lineTo(0, -17); ctx.lineTo(4.5, -13); ctx.closePath();
        ctx.fillStyle = '#FEF08A'; ctx.fill(); ctx.stroke();
        // Cabezal macizo biselado de acero enano
        ctx.beginPath();
        ctx.moveTo(-11, -13); ctx.lineTo(11, -13); ctx.lineTo(14.5, -10); ctx.lineTo(14.5, -3.5);
        ctx.lineTo(11, -0.5); ctx.lineTo(-11, -0.5); ctx.lineTo(-14.5, -3.5); ctx.lineTo(-14.5, -10); ctx.closePath();
        const hg = ctx.createLinearGradient(-14, -13, 14, -1);
        hg.addColorStop(0, '#F8FAFC'); hg.addColorStop(0.5, '#CBD5E1'); hg.addColorStop(1, '#64748B');
        ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.3; ctx.stroke();
        // Runa geométrica dorada en el centro del cabezal
        ctx.beginPath(); ctx.moveTo(0, -10.5); ctx.lineTo(3.8, -6.8); ctx.lineTo(0, -3.1); ctx.lineTo(-3.8, -6.8); ctx.closePath();
        ctx.fillStyle = '#F59E0B'; ctx.fill();

      } else if (rc.sym === 'star') {
        // MAGOS (ISENGARD): Sombrero puntiagudo de Mago Istari con banda de oro y estrella arcana destellando!
        // Ala ancha curva del sombrero
        ctx.beginPath(); ctx.ellipse(0, 8.5, 15.5, 5.2, -0.06, 0, Math.PI * 2);
        ctx.fillStyle = '#E9D5FF'; ctx.fill(); ctx.strokeStyle = '#2E1065'; ctx.lineWidth = 1.3; ctx.stroke();
        // Copa cónica inclinada con punta doblada de mago
        ctx.beginPath();
        ctx.moveTo(-10, 7.5); ctx.quadraticCurveTo(-8, -6, 3, -16);
        ctx.quadraticCurveTo(9, -14, 13, -8); ctx.quadraticCurveTo(6, -9, 6, -4);
        ctx.quadraticCurveTo(8, 2, 10, 7.5); ctx.closePath();
        const wg = ctx.createLinearGradient(-8, -14, 10, 8);
        wg.addColorStop(0, '#F5D0FE'); wg.addColorStop(0.5, '#A855F7'); wg.addColorStop(1, '#3B0764');
        ctx.fillStyle = wg; ctx.fill(); ctx.strokeStyle = '#FEF08A'; ctx.lineWidth = 1.2; ctx.stroke();
        // Banda dorada en la base del sombrero
        ctx.strokeStyle = '#FDE047'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(-9.5, 6.2); ctx.quadraticCurveTo(0, 9.2, 9.5, 6.2); ctx.stroke();
        // Estrella arcana brillante flotando junto a la punta
        canvasDrawRoundedStar(ctx, -10.5, -8.5, 9.5, '#FEF08A');

      } else if (rc.sym === 'tree') {
        // ENTS (FANGORN): Árbol Ancestral Ent con raíces nudosas, copa frondosa y 2 ojitos ámbar brillantes!
        // Copa de hojas en 3 lóbulos exuberantes
        ctx.fillStyle = '#86EFAC'; ctx.strokeStyle = '#052E16'; ctx.lineWidth = 1.2;
        [[-7, -5, 6.5], [7, -5, 6.5], [0, -10, 8]].forEach(([cxL, cyL, rL]) => {
          ctx.beginPath(); ctx.arc(cxL, cyL, rL, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
        ctx.fillStyle = '#4ADE80';
        ctx.beginPath(); ctx.arc(0, -6.5, 7.2, 0, Math.PI * 2); ctx.fill();
        // Tronco y raíces nudosas del Ent
        ctx.beginPath();
        ctx.moveTo(-4.5, -2); ctx.lineTo(-5.5, 10); ctx.lineTo(-10, 14); ctx.lineTo(-3, 12.5);
        ctx.lineTo(0, 15); ctx.lineTo(3, 12.5); ctx.lineTo(10, 14); ctx.lineTo(5.5, 10); ctx.lineTo(4.5, -2); ctx.closePath();
        ctx.fillStyle = '#B45309'; ctx.fill(); ctx.strokeStyle = '#451A03'; ctx.lineWidth = 1.2; ctx.stroke();
        // Dos ojitos sabios ámbar luminosos en el tronco del Ent!
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath(); ctx.arc(-2.2, 3.5, 1.45, 0, Math.PI * 2); ctx.arc(2.2, 3.5, 1.45, 0, Math.PI * 2); ctx.fill();

      } else {
        // HOMBRES (GONDOR): Corona Alada de los Reyes de Gondor (yelmo plateado + alas de cisne + estrella!)
        // Dos alas de cisne estilizadas a izquierda y derecha
        [-1, 1].forEach((dir) => {
          ctx.beginPath();
          ctx.moveTo(dir * 5, 6);
          ctx.bezierCurveTo(dir * 16, 4, dir * 18, -8, dir * 11, -14);
          ctx.quadraticCurveTo(dir * 11, -5, dir * 5.5, -1);
          ctx.closePath();
          ctx.fillStyle = '#F8FAFC'; ctx.fill();
          ctx.strokeStyle = '#1E3A8A'; ctx.lineWidth = 1.1; ctx.stroke();
        });
        // Yelmo/corona central cónica de Gondor
        ctx.beginPath();
        ctx.moveTo(-6.5, 9); ctx.lineTo(-5.5, -5); ctx.quadraticCurveTo(0, -14.5, 5.5, -5); ctx.lineTo(6.5, 9); ctx.closePath();
        const cg = ctx.createLinearGradient(-6, -12, 6, 9);
        cg.addColorStop(0, '#FFFFFF'); cg.addColorStop(0.55, '#DBEAFE'); cg.addColorStop(1, '#93C5FD');
        ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = '#1E3A8A'; ctx.lineWidth = 1.2; ctx.stroke();
        // Diadema dorada en la base + estrella real en el frente
        canvasRoundRect(ctx, -7.5, 6.5, 15, 3.8, 1.8); ctx.fillStyle = '#FACC15'; ctx.fill(); ctx.strokeStyle = '#92400E'; ctx.lineWidth = 0.9; ctx.stroke();
        canvasDrawRoundedStar(ctx, 0, -2, 7.5, '#FEF08A');
      }
      ctx.restore();

      // 3) Píldora cartográfica limpia debajo de cada raza para legibilidad impecable sobre cualquier relieve!
      ctx.save(); ctx.textAlign = 'center';
      ctx.font = `700 14.5px ${SHARE_FONT_FOLIO}`;
      const nw = Math.max(64, Math.ceil(ctx.measureText(rc.name).width) + 20);
      canvasRoundRect(ctx, rx - nw / 2, ry + 32, nw, 31, 7);
      ctx.fillStyle = darkMap ? 'rgba(20,12,10,0.82)' : 'rgba(250,244,228,0.88)'; ctx.fill();
      ctx.strokeStyle = isSauron ? 'rgba(248,113,113,0.45)' : 'rgba(120,86,42,0.34)'; ctx.lineWidth = 0.9; ctx.stroke();

      ctx.fillStyle = inkMain;
      ctx.fillText(rc.name, rx, ry + 46);
      ctx.font = '800 8.5px "IBM Plex Mono", monospace'; ctx.fillStyle = accent;
      ctx.fillText(rc.sub.toUpperCase(), rx, ry + 58);
      ctx.restore();
    });

  } else {
    const isMaj = info.kind === 'majority';
    const regions = [
      { name: 'Lindon',    rx: 0.16, ry: 0.45, won: !isMaj || !isSauron },
      { name: 'Arnor',     rx: 0.34, ry: 0.36, won: !isMaj || !isSauron },
      { name: 'Rhovanion', rx: 0.64, ry: 0.34, won: !isMaj || isSauron },
      { name: 'Enedwaith', rx: 0.33, ry: 0.64, won: !isMaj || !isSauron },
      { name: 'Rohan',     rx: 0.54, ry: 0.58, won: true },
      { name: 'Gondor',    rx: 0.63, ry: 0.80, won: !isMaj || isSauron },
      { name: 'Mordor',    rx: 0.83, ry: 0.66, won: !isMaj || isSauron },
    ];
    const links = [[0,1],[1,2],[1,3],[1,4],[2,4],[2,6],[3,4],[3,5],[4,5],[4,6],[5,6]];
    ctx.save();
    ctx.strokeStyle = inkSoft; ctx.lineWidth = 1.6; ctx.setLineDash([5, 4]);
    links.forEach(([a, b]) => {
      ctx.beginPath(); ctx.moveTo(x + w * regions[a].rx, y + h * regions[a].ry);
      ctx.lineTo(x + w * regions[b].rx, y + h * regions[b].ry); ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.restore();

    regions.forEach((rg) => {
      const rx = x + w * rg.rx, ry = y + h * rg.ry;
      ctx.save();
      if (rg.won) {
        ctx.beginPath(); ctx.arc(rx, ry, 24, 0, Math.PI * 2);
        ctx.fillStyle = isSauron ? 'rgba(220,38,38,0.28)' : 'rgba(180,83,9,0.22)'; ctx.fill();
      }
      ctx.beginPath(); ctx.arc(rx, ry, 16, 0, Math.PI * 2);
      ctx.fillStyle = rg.won ? (isSauron ? '#991B1B' : '#047857') : (darkMap ? '#29231C' : '#D9CDB4'); ctx.fill();
      ctx.strokeStyle = rg.won ? (isSauron ? '#FCA5A5' : '#FEF08A') : inkCoast; ctx.lineWidth = rg.won ? 2.2 : 1.4; ctx.stroke();
      ctx.fillStyle = rg.won ? '#FFFDF7' : inkMain;
      ctx.fillRect(rx - 6, ry - 4, 12, 9);
      ctx.fillRect(rx - 6, ry - 7, 3, 3); ctx.fillRect(rx - 1.5, ry - 7, 3, 3); ctx.fillRect(rx + 3, ry - 7, 3, 3);
      ctx.textAlign = 'center'; ctx.font = `700 15.5px ${SHARE_FONT_FOLIO}`;
      ctx.fillStyle = rg.won ? inkMain : (darkMap ? 'rgba(241,226,198,0.44)' : 'rgba(58,39,23,0.48)');
      ctx.fillText(rg.name, rx, ry + 33);
      ctx.restore();
    });
  }
  ctx.restore();
}

// Medallón de Bando de la Tierra Media (Árbol Blanco de Gondor para Comunidad | Ojo de Sauron sobre Barad-dûr para Sauron!)
function drawLotrFactionMedallion(ctx, cx, cy, r, tagStr = '', { isWinner = false, isDark = false } = {}) {
  const nk = normName(tagStr);
  const isSauron = nk === 'sauron';
  const isFellow = nk === 'comunidad';

  ctx.save();
  // Sombra suave del medallón
  ctx.shadowColor = isSauron ? 'rgba(185,28,28,0.36)' : 'rgba(15,40,25,0.28)';
  ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;

  if (isSauron) {
    // 8 púas de hierro negro forjado de Mordor alrededor del aro
    ctx.fillStyle = '#1C0708';
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 1;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(-4, -r + 2); ctx.lineTo(0, -r - 5.5); ctx.lineTo(4, -r + 2); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    const bg = ctx.createRadialGradient(cx, cy - r * 0.2, 2, cx, cy, r);
    bg.addColorStop(0, '#5C1111'); bg.addColorStop(0.65, '#1F0709'); bg.addColorStop(1, '#0A0304');
    ctx.fillStyle = bg; ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = isWinner ? '#FB923C' : '#DC2626'; ctx.lineWidth = isWinner ? 2.4 : 1.8; ctx.stroke();

    // Cuernos gemelos de la torre Barad-dûr en la base
    ctx.fillStyle = '#090304';
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.52, cy + r * 0.72);
    ctx.lineTo(cx - r * 0.42, cy - r * 0.08);
    ctx.lineTo(cx - r * 0.16, cy + r * 0.28);
    ctx.lineTo(cx + r * 0.16, cy + r * 0.28);
    ctx.lineTo(cx + r * 0.42, cy - r * 0.08);
    ctx.lineTo(cx + r * 0.52, cy + r * 0.72);
    ctx.closePath();
    ctx.fill();

    // Ojo de Sauron ardiente en el corazón del medallón
    canvasDrawEyeOfSauron(ctx, cx, cy - r * 0.08, r * 0.58);
    ctx.restore();

  } else if (isFellow) {
    // Medallón Esmeralda y Oro de la Comunidad con el Árbol Blanco de Gondor + 7 Estrellas!
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    const bg = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.28, 3, cx, cy, r);
    bg.addColorStop(0, '#10B981'); bg.addColorStop(0.58, '#065F46'); bg.addColorStop(1, '#022C22');
    ctx.fillStyle = bg; ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = isWinner ? '#FEF08A' : '#E6C882'; ctx.lineWidth = isWinner ? 2.6 : 1.8; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.85, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(254,240,138,0.42)'; ctx.lineWidth = 0.9; ctx.stroke();

    // Árbol Blanco de Gondor en plata pura
    const s = r / 26;
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.strokeStyle = '#FFFDF7'; ctx.fillStyle = '#FFFDF7'; ctx.lineCap = 'round';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(0, -1); ctx.stroke();
    // Raíces suaves
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, 11); ctx.quadraticCurveTo(-5, 13, -8, 15); ctx.moveTo(0, 11); ctx.quadraticCurveTo(5, 13, 8, 15); ctx.stroke();
    // 6 Ramas simétricas del Árbol Blanco
    ctx.lineWidth = 1.55;
    [[-12, -5], [-9, -10], [-4, -12], [4, -12], [9, -10], [12, -5]].forEach(([bx, by]) => {
      ctx.beginPath(); ctx.moveTo(0, 1); ctx.quadraticCurveTo(bx * 0.45, by * 0.55, bx, by); ctx.stroke();
      ctx.beginPath(); ctx.arc(bx, by, 1.35, 0, Math.PI * 2); ctx.fill();
    });
    // 7 Estrellas de los Reyes en arco dorado sobre la copa
    [[-12, -10], [-8, -14], [-4, -16], [0, -17], [4, -16], [8, -14], [12, -10]].forEach(([sx, sy]) => {
      ctx.beginPath(); ctx.arc(sx, sy, 1.45, 0, Math.PI * 2);
      ctx.fillStyle = '#FEF08A'; ctx.fill();
    });
    ctx.restore();

  } else {
    // Partidas antiguas sin bando marcado: Anillo Único dorado (ganador) o Espadas cruzadas (rival)
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    const bg = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.2, 2, cx, cy, r);
    if (isWinner) { bg.addColorStop(0, '#92400E'); bg.addColorStop(1, '#3B1B07'); }
    else { bg.addColorStop(0, '#475569'); bg.addColorStop(1, '#1E293B'); }
    ctx.fillStyle = bg; ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = isWinner ? '#FEF08A' : 'rgba(203,213,225,0.55)'; ctx.lineWidth = 2; ctx.stroke();
    if (isWinner) {
      canvasDrawOneRing(ctx, cx, cy, r * 0.56);
    } else {
      ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      const d = r * 0.46;
      ctx.beginPath(); ctx.moveTo(cx - d, cy - d); ctx.lineTo(cx + d, cy + d); ctx.moveTo(cx + d, cy - d); ctx.lineTo(cx - d, cy + d); ctx.stroke();
    }
    ctx.restore();
  }
}

// LOTR: DUEL — MODO MAPA (SE ADAPTA A COMUNIDAD vs SAURON!)
// Traza un borde orgánico de pergamino antiguo rasgado/envejecido (efecto mapa antiguo real!)
function traceAntiqueDeckledParchment(ctx, x, y, w, h, seed = 42) {
  let s = seed >>> 0;
  const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return (s >>> 0) / 4294967296; };
  const step = 18;
  ctx.beginPath();
  ctx.moveTo(x + 6, y + 4);
  for (let px = x + step; px < x + w - step; px += step) {
    const dy = (rnd() - 0.45) * 4.5 + (rnd() > 0.88 ? 4.5 : 0);
    ctx.lineTo(px, y + dy);
  }
  ctx.lineTo(x + w - 5, y + 5);
  for (let py = y + step; py < y + h - step; py += step) {
    const dx = (rnd() - 0.55) * 4.5 - (rnd() > 0.88 ? 4.5 : 0);
    ctx.lineTo(x + w + dx, py);
  }
  ctx.lineTo(x + w - 6, y + h - 5);
  for (let px = x + w - step; px > x + step; px -= step) {
    const dy = (rnd() - 0.55) * 4.5 - (rnd() > 0.88 ? 4.5 : 0);
    ctx.lineTo(px, y + h + dy);
  }
  ctx.lineTo(x + 5, y + h - 6);
  for (let py = y + h - step; py > y + step; py -= step) {
    const dx = (rnd() - 0.45) * 4.5 + (rnd() > 0.88 ? 4.5 : 0);
    ctx.lineTo(x + dx, py);
  }
  ctx.closePath();
}

// Filigrana cartográfica barroca para las 4 esquinas del mapa antiguo
function drawAntiqueMapCornerScrollwork(ctx, x, y, w, h, col = '#5A3E24', gold = '#9A6316') {
  const drawOne = (cx, cy, sx, sy) => {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(sx, sy);
    ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 38); ctx.lineTo(0, 0); ctx.lineTo(38, 0);
    ctx.moveTo(6, 28); ctx.quadraticCurveTo(6, 6, 28, 6);
    ctx.moveTo(12, 18); ctx.quadraticCurveTo(12, 12, 18, 12);
    ctx.stroke();
    ctx.strokeStyle = gold; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.arc(10, 10, 4.2, 0, Math.PI * 1.5); ctx.stroke();
    ctx.fillStyle = gold;
    ctx.beginPath(); ctx.moveTo(22, 2); ctx.lineTo(25, 5); ctx.lineTo(22, 8); ctx.lineTo(19, 5); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(2, 22); ctx.lineTo(5, 25); ctx.lineTo(8, 22); ctx.lineTo(5, 19); ctx.closePath(); ctx.fill();
    ctx.restore();
  };
  drawOne(x, y, 1, 1);
  drawOne(x + w, y, -1, 1);
  drawOne(x, y + h, 1, -1);
  drawOne(x + w, y + h, -1, -1);
}

function buildLotrDuelChronicleCanvas(match, iconWhiteImg = null, theme = 'dark', assets = null) {
  const { winner, rival, isTie, wPerf, rPerf } = extractDuelMatchSides(match);
  const info = parseLotrDuelVictoryInfo(match, winner);
  const isSauronWin = info.side === 'sauron';
  const isDark = theme !== 'light' || isSauronWin;
  const dStr = formatDisplayDate(match.date, match.createdAtMs).toUpperCase();
  const hasNote = Boolean((match.notes || '').trim());

  const mapBg = isSauronWin ? '#110A0A' : (isDark ? '#14110D' : '#EFE4CA');
  const legendBg = isSauronWin ? '#1B1010' : (isDark ? '#1B1712' : '#F8F1DE');
  const ink = isDark ? '#F6EBDC' : '#261A10';
  const inkBody = isDark ? '#D9CBB8' : '#433324';
  const inkMuted = isDark ? '#A39280' : '#73614D';
  const accent = isDark ? info.accentDark : info.accentLight;
  const gold = isSauronWin ? '#F97316' : (isDark ? '#FBBF24' : '#9A6316');
  const rule = isSauronWin ? 'rgba(248,113,113,0.28)' : (isDark ? 'rgba(226,192,120,0.28)' : 'rgba(60,42,26,0.26)');

  const W = 1080, mapH = 548, legPad = 42, legW = W - legPad * 2, legTop = mapH + 20;
  const legH = 266 + (hasNote ? 44 : 0), footerY = legTop + legH + 38, H = footerY + 34;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  // 1) FOLIO EXTERIOR ELEGANTE DEL LIBRO ROJO (limpio, señorial, SIN borde rasgado exterior!)
  const folioOuterBg = isSauronWin ? '#0A0506' : (isDark ? '#0B0908' : '#D2C5AE');
  const folioPageBg  = isSauronWin ? '#170D0E' : (isDark ? '#181410' : '#F4EBDA');
  const fPad = 20;
  ctx.fillStyle = folioOuterBg; ctx.fillRect(0, 0, W, H);
  drawEditorialPaperGrain(ctx, 0, 0, W, H, isDark);

  // Hoja del folio con sombra limpia y doble marco dorado/sepia refinado
  ctx.save();
  ctx.shadowColor = isDark ? 'rgba(0,0,0,0.65)' : 'rgba(42,28,14,0.22)';
  ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  canvasRoundRect(ctx, fPad, fPad, W - fPad * 2, H - fPad * 2, 14);
  ctx.fillStyle = folioPageBg; ctx.fill();
  ctx.restore();

  ctx.save();
  canvasRoundRect(ctx, fPad, fPad, W - fPad * 2, H - fPad * 2, 14); ctx.clip();
  ctx.fillStyle = folioPageBg; ctx.fillRect(fPad, fPad, W - fPad * 2, H - fPad * 2);
  drawEditorialPaperGrain(ctx, fPad, fPad, W - fPad * 2, H - fPad * 2, isDark);
  ctx.restore();

  // Doble marco perimetral fino del Libro Rojo + pequeños rombos dorados en las 4 esquinas del folio
  const fb1 = fPad + 10, fb2 = fPad + 16;
  ctx.save();
  canvasRoundRect(ctx, fb1, fb1, W - fb1 * 2, H - fb1 * 2, 8);
  ctx.strokeStyle = isSauronWin ? 'rgba(220,38,38,0.52)' : (isDark ? 'rgba(226,192,120,0.42)' : 'rgba(92,62,32,0.48)');
  ctx.lineWidth = 1.8; ctx.stroke();
  canvasRoundRect(ctx, fb2, fb2, W - fb2 * 2, H - fb2 * 2, 5);
  ctx.strokeStyle = gold; ctx.lineWidth = 0.9; ctx.globalAlpha = 0.72; ctx.stroke();
  ctx.globalAlpha = 1;
  [[fb2 + 9, fb2 + 9], [W - fb2 - 9, fb2 + 9], [fb2 + 9, H - fb2 - 9], [W - fb2 - 9, H - fb2 - 9]].forEach(([qx, qy]) => {
    ctx.beginPath(); ctx.moveTo(qx, qy - 4.5); ctx.lineTo(qx + 4.5, qy); ctx.lineTo(qx, qy + 4.5); ctx.lineTo(qx - 4.5, qy); ctx.closePath();
    ctx.fillStyle = gold; ctx.fill();
  });
  ctx.restore();

  // 2) SOLO EL MAPA DE TIERRA MEDIA TIENE EFECTO DE PERGAMINO ANTIGUO RASGADO Y ENVEJECIDO!
  //    Montado físicamente sobre la mitad superior del folio con sombra proyectada, bordes tostados y pliegues!
  const mapX = 44, mapY = 46, mapW = W - 88, mapInnerH = mapH - 52;

  // Sombra física del mapa antiguo apoyado sobre el folio del Libro Rojo
  ctx.save();
  ctx.shadowColor = isDark ? 'rgba(0,0,0,0.72)' : 'rgba(46,28,12,0.34)';
  ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  traceAntiqueDeckledParchment(ctx, mapX, mapY, mapW, mapInnerH, 137);
  ctx.fillStyle = mapBg; ctx.fill();
  ctx.restore();

  // Interior del mapa recortado exactamente a su silueta rasgada de mapa antiguo
  ctx.save();
  traceAntiqueDeckledParchment(ctx, mapX, mapY, mapW, mapInnerH, 137);
  ctx.clip();

  ctx.fillStyle = mapBg; ctx.fillRect(mapX, mapY, mapW, mapInnerH);
  drawEditorialPaperGrain(ctx, mapX, mapY, mapW, mapInnerH, isDark);

  // Cartografía detallada de la Tierra Media dentro del mapa rasgado
  drawMiddleEarthParchmentMap(ctx, mapX, mapY, mapW, mapInnerH, info, { isDark });

  // Pátina tostada/quemada perimetral SOLO en los bordes del mapa antiguo!
  const edgeTint = isSauronWin ? 'rgba(185,28,28,0.34)' : (isDark ? 'rgba(0,0,0,0.44)' : 'rgba(116,72,26,0.28)');
  const gTop = ctx.createLinearGradient(0, mapY, 0, mapY + 26);
  gTop.addColorStop(0, edgeTint); gTop.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gTop; ctx.fillRect(mapX, mapY, mapW, 26);
  const gBot = ctx.createLinearGradient(0, mapY + mapInnerH, 0, mapY + mapInnerH - 26);
  gBot.addColorStop(0, edgeTint); gBot.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gBot; ctx.fillRect(mapX, mapY + mapInnerH - 26, mapW, 26);
  const gLft = ctx.createLinearGradient(mapX, 0, mapX + 26, 0);
  gLft.addColorStop(0, edgeTint); gLft.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gLft; ctx.fillRect(mapX, mapY, 26, mapInnerH);
  const gRgt = ctx.createLinearGradient(mapX + mapW, 0, mapX + mapW - 26, 0);
  gRgt.addColorStop(0, edgeTint); gRgt.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gRgt; ctx.fillRect(mapX + mapW - 26, mapY, 26, mapInnerH);

  // Pliegues sutiles de mapa antiguo doblado en cuadrantes (solo en el mapa!)
  ctx.save();
  ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(72,44,18,0.11)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(mapX + mapW * 0.5, mapY + 6); ctx.lineTo(mapX + mapW * 0.5, mapY + mapInnerH - 6);
  ctx.moveTo(mapX + 6, mapY + mapInnerH * 0.5); ctx.lineTo(mapX + mapW - 6, mapY + mapInnerH * 0.5);
  ctx.stroke();
  ctx.restore();

  // Filigranas cartográficas delicadas en las 4 esquinas internas del mapa
  const fineInk = isSauronWin ? 'rgba(248,113,113,0.48)' : (isDark ? 'rgba(230,216,188,0.42)' : 'rgba(68,44,22,0.48)');
  drawAntiqueMapCornerScrollwork(ctx, mapX + 12, mapY + 12, mapW - 24, mapInnerH - 24, fineInk, gold);
  ctx.restore();

  // Contorno quemado/entintado exterior SOLO rodeando la silueta rasgada del mapa!
  traceAntiqueDeckledParchment(ctx, mapX, mapY, mapW, mapInnerH, 137);
  ctx.strokeStyle = isSauronWin ? 'rgba(185,28,28,0.68)' : (isDark ? 'rgba(226,192,120,0.44)' : 'rgba(78,46,18,0.66)');
  ctx.lineWidth = 1.7; ctx.stroke();

  // Leyenda del Cartógrafo
  ctx.save();
  ctx.shadowColor = isDark ? 'rgba(0,0,0,0.52)' : 'rgba(40,26,10,0.12)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  canvasRoundRect(ctx, legPad, legTop, legW, legH, 12); ctx.fillStyle = legendBg; ctx.fill();
  ctx.restore();
  canvasRoundRect(ctx, legPad, legTop, legW, legH, 12);
  ctx.strokeStyle = isSauronWin ? 'rgba(220,38,38,0.46)' : (isDark ? 'rgba(230,216,188,0.34)' : '#3C2A1A'); ctx.lineWidth = 1.8; ctx.stroke();

  const splitX = legPad + Math.round(legW * 0.54);
  ctx.fillStyle = rule; ctx.fillRect(splitX, legTop + 18, 1.4, legH - 36);

  ctx.save();
  ctx.font = '800 10.5px "IBM Plex Mono", monospace'; ctx.fillStyle = accent;
  const sideHeader = isSauronWin ? 'VICTORIA DE SAURON' : (info.side === 'fellowship' ? 'VICTORIA DE LA COMUNIDAD' : 'LEYENDA DE LA CONTIENDA');
  ctx.fillText(`${sideHeader}  ·  ${dStr}${match.duration ? `  ·  ${match.duration}M` : ''}`, legPad + 24, legTop + 34);

  const winTitle = isTie ? `${winner.name} & ${rival?.name || ''}` : winner.name;
  canvasFitRoyalText(ctx, winTitle, 700, 46, 28, SHARE_FONT_TOLKIEN, splitX - legPad - 48);
  ctx.fillStyle = ink; ctx.fillText(winTitle, legPad + 24, legTop + 86);

  ctx.font = '800 11.5px "IBM Plex Mono", monospace'; ctx.fillStyle = gold;
  ctx.fillText(`★  ${info.title.toUpperCase()}`, legPad + 24, legTop + 114);

  const chron = isTie
    ? `El duelo por la Tierra Media cierra en equilibrio entre ${winner.name} y ${rival?.name || 'su rival'}, quedando en suspenso el destino del Anillo y de los pueblos libres.`
    : info.chronicle(winner.name, rival?.name || 'su rival');
  ctx.font = `italic 500 16px ${SHARE_FONT_FOLIO}`; ctx.fillStyle = inkBody;
  const cLines = canvasWrapParagraph(ctx, chron, splitX - legPad - 46).slice(0, 4);
  cLines.forEach((ln, i) => ctx.fillText(ln, legPad + 24, legTop + 142 + i * 22.5));

  // Filete dorado y epílogo del Libro Rojo ocupando el hueco inferior izquierdo!
  const epY = legTop + legH - 36;
  ctx.fillStyle = rule; ctx.fillRect(legPad + 24, epY - 18, splitX - legPad - 52, 1);
  ctx.font = `italic 600 13.5px ${SHARE_FONT_FOLIO}`; ctx.fillStyle = gold;
  ctx.fillText(canvasTruncateText(ctx, info.epilogue || '«Inscrito en el Libro Rojo de la Frontera del Oeste.»', splitX - legPad - 48), legPad + 24, epY + 4);
  ctx.restore();

  // Sello oficial estampado sobre las aguas abiertas del Mar Belegaer (dentro del mapa rasgado!)
  canvasDrawRubberStamp(ctx, 198, 424, info.stampTop, info.stampBot, {
    angleDeg: -6, color: accent, bgAlpha: 0.14, width: 226,
  });

  // Contendientes con su Bando (Comunidad / Sauron)
  const rxStart = splitX + 24, rwCol = legPad + legW - rxStart - 22;
  ctx.save(); ctx.font = '800 10.5px "IBM Plex Mono", monospace'; ctx.fillStyle = inkMuted;
  ctx.fillText('CONTENDIENTES EN LA TIERRA MEDIA', rxStart, legTop + 34); ctx.restore();

  const dRows = [
    { pl: winner, pPerf: wPerf, isWin: true },
    ...(rival ? [{ pl: rival, pPerf: rPerf, isWin: isTie }] : []),
  ];
  dRows.forEach((dr, idx) => {
    const ry = legTop + 52 + idx * 94;
    const tagClean = String(dr.pl.tag || '').trim();
    const isSauronP = normName(tagClean) === 'sauron';
    const isFellowP = normName(tagClean) === 'comunidad';
    const subTxt = isSauronP
      ? `Sauron${dr.isWin ? ` · ${info.raw}` : ''}`
      : (isFellowP ? `La Comunidad${dr.isWin ? ` · ${info.raw}` : ''}` : (dr.isWin ? info.raw : 'Contendiente rival'));

    canvasRoundRect(ctx, rxStart, ry, rwCol, 82, 10);
    ctx.fillStyle = dr.isWin ? (isSauronWin ? 'rgba(220,38,38,0.14)' : (isDark ? 'rgba(251,191,36,0.10)' : 'rgba(180,83,9,0.08)')) : (isDark ? 'rgba(255,255,255,0.03)' : 'rgba(60,42,26,0.04)');
    ctx.fill();
    ctx.strokeStyle = dr.isWin ? gold : rule; ctx.lineWidth = dr.isWin ? 1.6 : 1; ctx.stroke();

    drawLotrFactionMedallion(ctx, rxStart + 44, ry + 41, 24, dr.pl.tag, { isWinner: dr.isWin, isDark });
    ctx.save();
    canvasFitRoyalText(ctx, dr.pl.name, 700, 26, 17, SHARE_FONT_FOLIO, rwCol - 180);
    ctx.fillStyle = ink; ctx.fillText(dr.pl.name, rxStart + 90, ry + 36);
    ctx.font = '800 11.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = isSauronP ? (isDark ? '#FCA5A5' : '#B91C1C') : (isFellowP ? (isDark ? '#6EE7B7' : '#047857') : (dr.isWin ? gold : inkMuted));
    ctx.fillText(subTxt, rxStart + 90, ry + 60);
    ctx.restore();

    if (dr.pPerf?.grade) {
      canvasDrawInkGradeStamp(ctx, rxStart + rwCol - 40, ry + 41, dr.pPerf.grade, {
        radius: 25, isLight: !isDark, seedKey: `lotr_m_${idx}_${dr.pl.name}`, distressIntensity: 0.92,
      });
    }
  });

  if (hasNote) {
    const ny = legTop + legH - 36;
    ctx.save(); ctx.font = `italic 500 15px ${SHARE_FONT_FOLIO}`; ctx.fillStyle = inkMuted;
    ctx.fillText(canvasTruncateText(ctx, `“${match.notes.trim()}”`, rwCol), rxStart, ny + 14);
    ctx.restore();
  }

  drawParchmentInnerFooter(ctx, legPad, legW, footerY - 10, `MAPA DE LA TIERRA MEDIA · LOTR: DUEL · ${dStr}`, { isDark, inkMuted, ruleSoft: rule });
  return canvas;
}

function buildLotrDuelEditorialCanvas(match, iconWhiteImg = null, theme = 'dark', assets = null) {
  const sh = getThemedCoopShellColors(theme, 'editorial');
  const { winner, rival, isTie, wPerf, rPerf } = extractDuelMatchSides(match);
  const info = parseLotrDuelVictoryInfo(match, winner);
  const isSauronWin = info.side === 'sauron';
  const dStr = formatDisplayDate(match.date, match.createdAtMs);
  const hasNote = Boolean((match.notes || '').trim());

  const W = 1080, padX = 56, innerW = W - padX * 2, heroH = 318, mapTop = heroH + 26, mapH = 362;
  const duelCardTop = mapTop + mapH + 22, duelCardH = 198 + (hasNote ? 54 : 0), footerY = duelCardTop + duelCardH + 46, H = footerY + 42;
  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  drawEditorialCanvasShell(ctx, W, H, heroH, { isDark: sh.isDark, accent1: isSauronWin ? '#991B1B' : info.accentLight, accent2: isSauronWin ? '#F97316' : '#D97706' });
  ctx.save(); ctx.globalAlpha = 0.28;
  if (isSauronWin) canvasDrawEyeOfSauron(ctx, W - padX - 72, 122, 42);
  else canvasDrawOneRing(ctx, W - padX - 72, 122, 42);
  ctx.restore();

  ctx.save(); ctx.textBaseline = 'middle';
  ctx.beginPath(); ctx.arc(padX + 4.5, 44, 4.2, 0, Math.PI * 2); ctx.fillStyle = isSauronWin ? '#FB7185' : '#FBBF24'; ctx.fill();
  ctx.font = '800 13px "IBM Plex Mono", monospace'; ctx.fillStyle = isSauronWin ? '#FECACA' : '#FDE68A';
  ctx.fillText(`${info.shortBadge} · LOTR: DUEL · ${dStr.toUpperCase()}${match.duration ? ` · ${match.duration}M` : ''}`, padX + 18, 44);
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(padX, 66, innerW, 1);

  canvasRoundRect(ctx, padX, 86, 74, 74, 18);
  const ig = ctx.createLinearGradient(padX, 86, padX + 74, 160);
  ig.addColorStop(0, isSauronWin ? '#B91C1C' : '#8A7336'); ig.addColorStop(1, isSauronWin ? '#450A0A' : '#3B2F12');
  ctx.fillStyle = ig; ctx.fill(); ctx.strokeStyle = 'rgba(251,191,36,0.48)'; ctx.lineWidth = 1.5; ctx.stroke();
  if (iconWhiteImg) canvasSafeDrawImage(ctx, iconWhiteImg, padX + 14, 100, 46, 46);

  ctx.save();
  ctx.font = `700 44px ${SHARE_FONT_TOLKIEN}`; ctx.fillStyle = '#FFFFFF';
  ctx.fillText('LOTR: Duel', padX + 94, 126);
  ctx.font = '600 15px "IBM Plex Mono", monospace'; ctx.fillStyle = 'rgba(226,232,240,0.78)';
  ctx.fillText(canvasTruncateText(ctx, `${info.title} · ${winner.name}`, innerW - 260), padX + 94, 154);
  ctx.restore();

  drawThemedCoopHeroKpis(ctx, padX, 186, innerW, [
    { label: 'VENCEDOR', val: winner.name, sub: isSauronWin ? 'Sauron' : (info.side === 'fellowship' ? 'La Comunidad' : 'Tierra Media'), col: isSauronWin ? '#FCA5A5' : '#FDE68A' },
    { label: 'VICTORIA', val: info.raw, sub: info.title, col: '#6EE7B7' },
    { label: 'DURACIÓN', val: match.duration ? `${match.duration}m` : '3 cap.', sub: 'Duelo a 2', col: '#93C5FD' },
  ]);

  ctx.save();
  canvasRoundRect(ctx, padX, mapTop, innerW, mapH, 18);
  ctx.fillStyle = (sh.isDark || isSauronWin) ? '#15120D' : '#EFE4CA'; ctx.fill();
  ctx.clip();
  drawMiddleEarthParchmentMap(ctx, padX, mapTop, innerW, mapH, info, { isDark: sh.isDark });
  ctx.restore();
  canvasRoundRect(ctx, padX, mapTop, innerW, mapH, 18);
  ctx.strokeStyle = isSauronWin ? 'rgba(248,113,113,0.42)' : (sh.isDark ? 'rgba(226,192,120,0.34)' : 'rgba(60,42,26,0.28)'); ctx.lineWidth = 1.6; ctx.stroke();

  drawThemedCoopCardBox(ctx, padX, duelCardTop, innerW, duelCardH, 20, sh);
  ctx.save(); ctx.font = '800 13px "IBM Plex Mono", monospace'; ctx.fillStyle = sh.inkMuted;
  ctx.fillText('CONTENDIENTES EN LA TIERRA MEDIA', padX + 26, duelCardTop + 34);
  ctx.textAlign = 'right'; ctx.fillText('NOTA EN MESA · S⁺–F', padX + innerW - 26, duelCardTop + 34);
  ctx.restore();

  const rows = [
    { pl: winner, pPerf: wPerf, isWin: true },
    ...(rival ? [{ pl: rival, pPerf: rPerf, isWin: isTie }] : []),
  ];
  rows.forEach((rw, idx) => {
    const ry = duelCardTop + 52 + idx * 66, rx = padX + 24, rwW = innerW - 48;
    const tClean = String(rw.pl.tag || '').trim();
    const roleTxt = tClean ? `${tClean}${rw.isWin ? ` · ${info.raw}` : ''}` : (rw.isWin ? `${info.raw} · Victoria` : 'Contendiente rival');
    canvasRoundRect(ctx, rx, ry, rwW, 56, 14);
    ctx.fillStyle = rw.isWin ? (sh.isDark ? 'rgba(251,191,36,0.10)' : '#FDF8EC') : sh.cardBgSoft; ctx.fill();
    ctx.strokeStyle = rw.isWin ? (sh.isDark ? 'rgba(251,191,36,0.34)' : 'rgba(217,119,6,0.28)') : sh.cardStroke; ctx.lineWidth = 1.2; ctx.stroke();
    drawLotrFactionMedallion(ctx, rx + 32, ry + 28, 20, rw.pl.tag, { isWinner: rw.isWin, isDark: sh.isDark });
    ctx.save(); ctx.textBaseline = 'middle';
    ctx.font = `700 22px ${SHARE_FONT_FOLIO}`;
    ctx.fillStyle = sh.inkStrong; ctx.fillText(rw.pl.name, rx + 64, ry + 28);
    if (rw.isWin) canvasDrawRoundedStar(ctx, rx + 64 + ctx.measureText(rw.pl.name).width + 13, ry + 27.5, 13, '#F59E0B');
    ctx.textAlign = 'right'; ctx.font = '700 13.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = rw.isWin ? sh.emText : sh.inkMuted; ctx.fillText(roleTxt, rx + rwW - 76, ry + 28);
    ctx.restore();
    if (rw.pPerf?.grade) canvasDrawSwissGrade(ctx, rx + rwW - 14, ry + 28, rw.pPerf.grade, { fontSize: 24, barH: 25, barW: 4, isLight: !sh.isDark });
  });

  if (hasNote) {
    const ny = duelCardTop + 188;
    ctx.fillStyle = sh.rule; ctx.fillRect(padX + 24, ny, innerW - 48, 1.2);
    ctx.save(); ctx.font = `italic 500 16px ${SHARE_FONT_FOLIO}`; ctx.fillStyle = sh.inkBody;
    ctx.fillText(canvasTruncateText(ctx, `“${match.notes.trim()}”`, innerW - 48), padX + 24, ny + 32);
    ctx.restore();
  }

  drawEditorialBrandFooter(ctx, W, footerY, `LOTR: Duel · ${dStr}`, sh.isDark, false);
  return canvas;
}

// =========================================================================
// JAIPUR — BOLETO REAL & ALBARÁN DEL BAZAR (6 ICONOS DE MERCANCÍAS FIELES!)
// =========================================================================
function parseJaipurVictoryInfo(match) {
  const raw = String(match?.meta?.winType || match?.extraLabel || '').trim();
  const low = raw.toLowerCase();
  if (/2\s*[–-]\s*0|2-0/.test(low)) {
    return { raw: raw || '2–0 Sellos', winSeals: 2, rivSeals: 0, headline: 'DOS SELLOS SIN RÉPLICA (2–0)', stampTop: 'INVITACIÓN REAL', stampBot: '2–0 EN SELLOS' };
  }
  if (/2\s*[–-]\s*1|2-1/.test(low)) {
    return { raw: raw || '2–1 Sellos', winSeals: 2, rivSeals: 1, headline: 'DUELO AL TERCER SELLO (2–1)', stampTop: 'INVITACIÓN REAL', stampBot: '2–1 EN SELLOS' };
  }
  return { raw: raw || 'Por puntos', winSeals: 2, rivSeals: 0, headline: 'MERCADER FAVORITO DEL MAHARAJÁ', stampTop: 'INVITACIÓN REAL', stampBot: raw ? raw.toUpperCase() : 'CORTE DE JAIPUR' };
}

// Iconos ilustrativos fieles de las 6 mercancías reales de Jaipur en Canvas 2D!
function canvasDrawJaipurGoodIcon(ctx, cx, cy, r = 15, goodId = 'diamonds') {
  ctx.save();
  ctx.translate(cx, cy);
  const s = r / 15;
  ctx.scale(s, s);

  if (goodId === 'diamonds') {
    // Diamante rojo brillante de Jaipur (talla brillante)
    ctx.beginPath();
    ctx.moveTo(-7.5, -9.5); ctx.lineTo(7.5, -9.5); ctx.lineTo(12.5, -2.5); ctx.lineTo(0, 12); ctx.lineTo(-12.5, -2.5); ctx.closePath();
    const g = ctx.createLinearGradient(-12, -10, 12, 12);
    g.addColorStop(0, '#FFE4E6'); g.addColorStop(0.4, '#E11D48'); g.addColorStop(1, '#881337');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = '#FDA4AF'; ctx.lineWidth = 1.2; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-12.2, -2.5); ctx.lineTo(12.2, -2.5);
    ctx.moveTo(-7.5, -9.5); ctx.lineTo(-4.5, -2.5); ctx.lineTo(0, 11.5);
    ctx.moveTo(7.5, -9.5); ctx.lineTo(4.5, -2.5); ctx.lineTo(0, 11.5);
    ctx.stroke();

  } else if (goodId === 'gold') {
    // 3 Lingotes de oro macizo apilados (2 abajo + 1 arriba)
    const drawIngot = (ix, iy) => {
      ctx.beginPath();
      ctx.moveTo(ix - 6.8, iy + 3.4); ctx.lineTo(ix - 4.8, iy - 3.4); ctx.lineTo(ix + 4.8, iy - 3.4); ctx.lineTo(ix + 6.8, iy + 3.4); ctx.closePath();
      const ig = ctx.createLinearGradient(ix - 6, iy - 3.5, ix + 6, iy + 3.5);
      ig.addColorStop(0, '#FEF9C3'); ig.addColorStop(0.45, '#F59E0B'); ig.addColorStop(1, '#92400E');
      ctx.fillStyle = ig; ctx.fill();
      ctx.strokeStyle = '#78350F'; ctx.lineWidth = 1; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ix - 3.4, iy - 1.8); ctx.lineTo(ix + 3.4, iy - 1.8);
      ctx.strokeStyle = '#FFFBEB'; ctx.lineWidth = 1.1; ctx.stroke();
    };
    drawIngot(-5.8, 4.2);
    drawIngot(5.8, 4.2);
    drawIngot(0, -3.2);

  } else if (goodId === 'silver') {
    // Pila de monedas/lingotes de plata reluciente con reflejo metálico
    [5.5, 0.8, -4.0].forEach((yy, idx) => {
      ctx.beginPath(); ctx.ellipse(idx === 1 ? 1.5 : -0.5, yy, 9.8, 4.2, 0, 0, Math.PI * 2);
      const sg = ctx.createLinearGradient(-10, yy - 4, 10, yy + 4);
      sg.addColorStop(0, '#FFFFFF'); sg.addColorStop(0.5, '#CBD5E1'); sg.addColorStop(1, '#475569');
      ctx.fillStyle = sg; ctx.fill();
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 1; ctx.stroke();
    });
    // Destello en la moneda superior
    ctx.beginPath(); ctx.ellipse(-2.5, -4.6, 4.5, 1.5, -0.2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill();

  } else if (goodId === 'cloth') {
    // Rollo de tela de seda púrpura desplegándose con banda dorada
    // Paño desplegado abajo
    ctx.beginPath();
    ctx.moveTo(-6, 1.5); ctx.lineTo(11, 1.5); ctx.quadraticCurveTo(13, 8, 9.5, 10.5); ctx.lineTo(-9.5, 10.5); ctx.quadraticCurveTo(-8, 6, -6, 1.5); ctx.closePath();
    const cg = ctx.createLinearGradient(-10, 0, 12, 10);
    cg.addColorStop(0, '#A855F7'); cg.addColorStop(1, '#581C87');
    ctx.fillStyle = cg; ctx.fill();
    ctx.strokeStyle = '#3B0764'; ctx.lineWidth = 1; ctx.stroke();
    // Cenefa dorada del tejido
    ctx.strokeStyle = '#FDE047'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-8.5, 8.2); ctx.lineTo(9.8, 8.2); ctx.stroke();
    // Cilindro del rollo de tela arriba
    canvasRoundRect(ctx, -11, -8.5, 22, 10.5, 5);
    const rg = ctx.createLinearGradient(0, -8.5, 0, 2);
    rg.addColorStop(0, '#E9D5FF'); rg.addColorStop(0.45, '#9333EA'); rg.addColorStop(1, '#4C1D95');
    ctx.fillStyle = rg; ctx.fill(); ctx.strokeStyle = '#3B0764'; ctx.lineWidth = 1; ctx.stroke();
    // Espiral lateral del rollo enrollado
    ctx.beginPath(); ctx.ellipse(-7.5, -3.2, 3.2, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#D8B4FE'; ctx.fill(); ctx.strokeStyle = '#581C87'; ctx.lineWidth = 1; ctx.stroke();
    ctx.beginPath(); ctx.arc(-7.5, -3.2, 1.3, 0, Math.PI * 2); ctx.fillStyle = '#581C87'; ctx.fill();

  } else if (goodId === 'spice') {
    // Cuenco de bazar rebosante de especias verdes (cardamomo) y azafrán dorado
    // Montículo de especias arriba
    ctx.beginPath();
    ctx.moveTo(-10.5, 0.5); ctx.quadraticCurveTo(-5, -10.5, 0, -10.5); ctx.quadraticCurveTo(5, -10.5, 10.5, 0.5); ctx.closePath();
    const spG = ctx.createRadialGradient(-2, -6, 1, 0, -3, 12);
    spG.addColorStop(0, '#86EFAC'); spG.addColorStop(0.55, '#16A34A'); spG.addColorStop(1, '#14532D');
    ctx.fillStyle = spG; ctx.fill();
    ctx.strokeStyle = '#14532D'; ctx.lineWidth = 1; ctx.stroke();
    // Granos de azafrán / especias encima
    [[-3.5, -5.5, '#FDE047'], [2.5, -6.2, '#FACC15'], [0, -2.5, '#FEF08A'], [-5.5, -1.8, '#BBF7D0'], [5.2, -2.2, '#FDE047']].forEach(([px, py, pc]) => {
      ctx.beginPath(); ctx.arc(px, py, 1.3, 0, Math.PI * 2); ctx.fillStyle = pc; ctx.fill();
    });
    // Cuenco de terracota/bronce
    ctx.beginPath();
    ctx.moveTo(-11.5, 0); ctx.lineTo(11.5, 0); ctx.quadraticCurveTo(10, 10.5, 0, 10.5); ctx.quadraticCurveTo(-10, 10.5, -11.5, 0); ctx.closePath();
    const bG = ctx.createLinearGradient(-11, 0, 11, 10);
    bG.addColorStop(0, '#FDBA74'); bG.addColorStop(0.45, '#B45309'); bG.addColorStop(1, '#451A03');
    ctx.fillStyle = bG; ctx.fill();
    ctx.strokeStyle = '#451A03'; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-11.8, 0.2); ctx.lineTo(11.8, 0.2); ctx.strokeStyle = '#FEF08A'; ctx.lineWidth = 1.4; ctx.stroke();

  } else {
    // Piel curtida de Cuero marrón con costuras tradicionales
    ctx.beginPath();
    ctx.moveTo(-4, -10.5); ctx.quadraticCurveTo(0, -8.5, 4, -10.5);
    ctx.lineTo(11, -7.5); ctx.quadraticCurveTo(8, -2, 8.5, 2); ctx.lineTo(11, 7.8);
    ctx.lineTo(4.5, 11); ctx.quadraticCurveTo(0, 8.5, -4.5, 11);
    ctx.lineTo(-11, 7.8); ctx.lineTo(-8.5, 2); ctx.quadraticCurveTo(-8, -2, -11, -7.5);
    ctx.closePath();
    const lG = ctx.createLinearGradient(-10, -10, 10, 10);
    lG.addColorStop(0, '#D99B66'); lG.addColorStop(0.5, '#92400E'); lG.addColorStop(1, '#451A03');
    ctx.fillStyle = lG; ctx.fill();
    ctx.strokeStyle = '#451A03'; ctx.lineWidth = 1.2; ctx.lineJoin = 'round'; ctx.stroke();
    // Pespunte interior sutil de cuero curtido
    ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 0.9; ctx.setLineDash([2.2, 2.2]);
    ctx.beginPath(); ctx.ellipse(0, 0, 5.2, 6.2, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

function drawBrassExcellenceCoin(ctx, cx, cy, r, numTxt, active = true) {
  ctx.save();
  if (active) { ctx.shadowColor = 'rgba(217,119,6,0.38)'; ctx.shadowBlur = 16; }
  ctx.beginPath();
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    const rr = i % 2 === 0 ? r + 4 : r - 1;
    const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  const sg = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.3, 4, cx, cy, r + 4);
  if (active) { sg.addColorStop(0, '#FEF9C3'); sg.addColorStop(0.45, '#F59E0B'); sg.addColorStop(1, '#92400E'); }
  else { sg.addColorStop(0, '#94A3B8'); sg.addColorStop(1, '#334155'); }
  ctx.fillStyle = sg; ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2);
  ctx.fillStyle = active ? '#7C2D12' : '#1E293B'; ctx.fill();
  ctx.strokeStyle = active ? '#FEF08A' : 'rgba(203,213,225,0.45)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `400 ${Math.round(r * 0.62)}px ${SHARE_FONT_BAZAAR}`;
  ctx.fillStyle = active ? '#FEF9C3' : 'rgba(226,232,240,0.58)'; ctx.fillText(numTxt, cx, cy - 4);
  ctx.font = '800 8px "IBM Plex Mono", monospace';
  ctx.fillStyle = active ? '#FDE68A' : 'rgba(148,163,184,0.55)'; ctx.fillText('SELLO', cx, cy + r * 0.42);
  ctx.restore();
}

function buildJaipurBazaarCanvas(match, iconWhiteImg = null, theme = 'dark') {
  const isDark = theme !== 'light';
  const { winner, rival, isTie, wPerf, rPerf } = extractDuelMatchSides(match);
  const jInfo = parseJaipurVictoryInfo(match);
  const dStr = formatDisplayDate(match.date, match.createdAtMs).toUpperCase();
  const serial = `JPR-${String(match.date || '2026').replace(/-/g, '').slice(2, 8)}-${String(match.id || '77').slice(-3).toUpperCase()}`;
  const hasNote = Boolean((match.notes || '').trim());

  const deskBg = isDark ? '#0B060A' : '#DFD3C3';
  const ticketBg = isDark ? '#190E18' : '#FFF8EC';
  const ticketAlt = isDark ? '#241422' : '#F6E8D3';
  const ink = isDark ? '#FEF8EC' : '#2A111D';
  const inkBody = isDark ? '#DFCBD6' : '#532D3F';
  const inkMuted = isDark ? '#AC8E9E' : '#855E70';
  const pinkCity = '#B83354';
  const saffron = isDark ? '#FACC15' : '#C26D0A';
  const teal = isDark ? '#2DD4BF' : '#0F766E';
  const rule = isDark ? 'rgba(250,204,21,0.22)' : 'rgba(184,51,84,0.22)';

  const W = 1080, tX = 48, tY = 38, tW = W - 96;
  const archH = 224, bodyH = 402 + (hasNote ? 48 : 0), stubH = 166;
  const tH = archH + bodyH + stubH, perfY = tY + archH + bodyH;
  const footerY = tY + tH + 40, H = footerY + 34;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);
  ctx.fillStyle = deskBg; ctx.fillRect(0, 0, W, H);
  drawEditorialPaperGrain(ctx, 0, 0, W, H, isDark);

  const traceTicket = () => {
    const r = 24, nr = 20;
    ctx.beginPath();
    ctx.moveTo(tX + r, tY); ctx.lineTo(tX + tW - r, tY);
    ctx.quadraticCurveTo(tX + tW, tY, tX + tW, tY + r);
    ctx.lineTo(tX + tW, perfY - nr); ctx.arc(tX + tW, perfY, nr, -Math.PI / 2, Math.PI / 2, true);
    ctx.lineTo(tX + tW, tY + tH - r); ctx.quadraticCurveTo(tX + tW, tY + tH, tX + tW - r, tY + tH);
    ctx.lineTo(tX + r, tY + tH); ctx.quadraticCurveTo(tX, tY + tH, tX, tY + tH - r);
    ctx.lineTo(tX, perfY + nr); ctx.arc(tX, perfY, nr, Math.PI / 2, -Math.PI / 2, true);
    ctx.lineTo(tX, tY + r); ctx.quadraticCurveTo(tX, tY, tX + r, tY); ctx.closePath();
  };

  ctx.save();
  ctx.shadowColor = isDark ? 'rgba(0,0,0,0.68)' : 'rgba(56,22,38,0.22)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  traceTicket(); ctx.fillStyle = ticketBg; ctx.fill();
  ctx.restore();

  ctx.save();
  traceTicket(); ctx.clip();
  ctx.fillStyle = ticketBg; ctx.fillRect(tX, tY, tW, tH);
  drawEditorialPaperGrain(ctx, tX, tY, tW, tH, isDark);

  const hGrad = ctx.createLinearGradient(tX, tY, tX + tW, tY + archH);
  hGrad.addColorStop(0, '#5A1134'); hGrad.addColorStop(0.5, pinkCity); hGrad.addColorStop(1, '#7A1940');
  ctx.fillStyle = hGrad; ctx.fillRect(tX, tY, tW, archH);

  ctx.fillStyle = ticketBg;
  const arcCount = 16, arcW = tW / arcCount;
  for (let i = 0; i < arcCount; i++) {
    ctx.beginPath(); ctx.arc(tX + (i + 0.5) * arcW, tY + archH + 2, arcW * 0.44, Math.PI, 0); ctx.fill();
  }
  ctx.fillStyle = '#FACC15'; ctx.fillRect(tX, tY, tW, 7);

  ctx.save();
  ctx.font = '800 11.5px "IBM Plex Mono", monospace'; ctx.fillStyle = '#FEF08A';
  ctx.fillText('★   BAZAR REAL DE RAJASTÁN   ·   MERCADER DEL MAHARAJÁ', tX + 34, tY + 38);
  ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(255,248,236,0.82)';
  ctx.fillText(`${dStr}${match.duration ? ` · ${match.duration} MIN` : ''}`, tX + tW - 34, tY + 38);

  ctx.textAlign = 'left'; ctx.font = `400 60px ${SHARE_FONT_BAZAAR}`; ctx.fillStyle = '#FFFDF7';
  ctx.fillText('JAIPUR', tX + 34, tY + 124);

  ctx.textAlign = 'right'; ctx.font = '800 11px "IBM Plex Mono", monospace'; ctx.fillStyle = '#FDE68A';
  ctx.fillText(isTie ? 'MERCADERES EMPATADOS' : 'NOMBRADO MERCADER REAL', tX + tW - 34, tY + 86);
  const wName = isTie ? `${winner.name} & ${rival?.name || ''}` : winner.name;
  canvasFitRoyalText(ctx, wName, 400, 48, 28, SHARE_FONT_BAZAAR, 460);
  ctx.fillStyle = '#FFFFFF'; ctx.fillText(wName, tX + tW - 34, tY + 136);
  ctx.font = '700 12.5px "IBM Plex Mono", monospace'; ctx.fillStyle = '#FEF08A';
  ctx.fillText(jInfo.headline, tX + tW - 34, tY + 172);
  ctx.restore();

  const bTop = tY + archH + 20, colSplit = tX + 448;
  ctx.fillStyle = rule; ctx.fillRect(colSplit, bTop + 8, 1.4, bodyH - 46);

  ctx.save(); ctx.font = '800 11px "IBM Plex Mono", monospace'; ctx.fillStyle = saffron;
  ctx.fillText('SELLOS DE EXCELENCIA CONQUISTADOS', tX + 34, bTop + 22); ctx.restore();

  const coinY = bTop + 98;
  if (jInfo.rivSeals === 1) {
    drawBrassExcellenceCoin(ctx, tX + 108, coinY, 44, 'I', true);
    drawBrassExcellenceCoin(ctx, tX + 216, coinY - 8, 48, 'II', true);
    drawBrassExcellenceCoin(ctx, tX + 324, coinY, 38, 'I', false);
  } else {
    drawBrassExcellenceCoin(ctx, tX + 152, coinY - 2, 48, 'I', true);
    drawBrassExcellenceCoin(ctx, tX + 278, coinY - 2, 48, 'II', true);
  }

  ctx.save(); ctx.font = '800 10.5px "IBM Plex Mono", monospace'; ctx.fillStyle = inkMuted;
  ctx.fillText('MERCANCÍAS DEL BAZAR REAL', tX + 34, bTop + 186); ctx.restore();

  // 6 Mercancías con sus ICONOS FIELES (Diamante, Lingotes Oro, Monedas Plata, Rollo Tela, Cuenco Especias, Piel Cuero!)
  const goods = [
    { name: 'Diamantes', id: 'diamonds' },
    { name: 'Oro',       id: 'gold' },
    { name: 'Plata',     id: 'silver' },
    { name: 'Telas',     id: 'cloth' },
    { name: 'Especias',  id: 'spice' },
    { name: 'Cuero',     id: 'leather' },
  ];
  goods.forEach((gd, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const gx = tX + 34 + col * 130, gy = bTop + 204 + row * 72;
    canvasRoundRect(ctx, gx, gy, 120, 60, 12);
    ctx.fillStyle = ticketAlt; ctx.fill();
    ctx.strokeStyle = rule; ctx.lineWidth = 1.1; ctx.stroke();
    canvasDrawJaipurGoodIcon(ctx, gx + 27, gy + 30, 15, gd.id);
    ctx.save(); ctx.textBaseline = 'middle';
    ctx.font = '800 11px "IBM Plex Mono", monospace'; ctx.fillStyle = ink;
    ctx.fillText(gd.name, gx + 49, gy + 30.5);
    ctx.restore();
  });

  const rx = colSplit + 28, rw = tX + tW - rx - 34;
  ctx.save(); ctx.font = '800 11px "IBM Plex Mono", monospace'; ctx.fillStyle = pinkCity;
  ctx.fillText('CUENTA DE RUPIAS · RESUMEN DE RONDA', rx, bTop + 22); ctx.restore();

  const mRows = [
    { pl: winner, pPerf: wPerf, tag: isTie ? 'EMPATE' : 'MERCADER REAL', isWin: true },
    ...(rival ? [{ pl: rival, pPerf: rPerf, tag: isTie ? 'EMPATE' : 'MERCADER RIVAL', isWin: isTie }] : []),
  ];
  mRows.forEach((mr, idx) => {
    const ry = bTop + 44 + idx * 124;
    const hasSc = mr.pl.score !== null && mr.pl.score !== undefined && mr.pl.score !== '';
    canvasRoundRect(ctx, rx, ry, rw, 108, 16);
    ctx.fillStyle = mr.isWin ? (isDark ? 'rgba(250,204,21,0.10)' : '#FFFDF7') : ticketAlt; ctx.fill();
    ctx.strokeStyle = mr.isWin ? saffron : rule; ctx.lineWidth = mr.isWin ? 2 : 1.2; ctx.stroke();

    ctx.save();
    ctx.font = '800 10px "IBM Plex Mono", monospace'; ctx.fillStyle = mr.isWin ? saffron : inkMuted;
    ctx.fillText(mr.tag, rx + 20, ry + 26);
    canvasFitRoyalText(ctx, mr.pl.name, 400, 30, 18, SHARE_FONT_BAZAAR, rw - 134);
    ctx.fillStyle = ink; ctx.fillText(mr.pl.name, rx + 20, ry + 60);
    if (hasSc) {
      ctx.font = '800 22px "IBM Plex Mono", monospace'; ctx.fillStyle = mr.isWin ? teal : inkBody;
      ctx.fillText(`${mr.pl.score} rupias`, rx + 20, ry + 90);
      if (mr.pPerf?.marginTxt) {
        const mw = ctx.measureText(`${mr.pl.score} rupias`).width;
        ctx.font = '700 12px "IBM Plex Mono", monospace'; ctx.fillStyle = inkMuted;
        ctx.fillText(`(${mr.pPerf.marginTxt})`, rx + 28 + mw, ry + 89);
      }
    } else {
      ctx.font = '700 13px "IBM Plex Mono", monospace'; ctx.fillStyle = mr.isWin ? saffron : inkMuted;
      ctx.fillText(mr.isWin ? jInfo.raw : 'Bazar rival', rx + 20, ry + 88);
    }
    ctx.restore();
    if (mr.pPerf?.grade) {
      canvasDrawInkGradeStamp(ctx, rx + rw - 48, ry + 54, mr.pPerf.grade, {
        radius: 28, isLight: !isDark, seedKey: `jpr_${idx}_${mr.pl.name}`, distressIntensity: 0.92,
      });
    }
  });

  if (hasNote) {
    const ny = bTop + 360;
    ctx.fillStyle = rule; ctx.fillRect(tX + 34, ny, tW - 68, 1);
    ctx.save(); ctx.font = 'italic 600 15.5px Georgia, serif'; ctx.fillStyle = inkBody;
    ctx.fillText(canvasTruncateText(ctx, `NOTA DEL BAZAR: “${match.notes.trim()}”`, tW - 68), tX + 34, ny + 30);
    ctx.restore();
  }

  ctx.save();
  ctx.strokeStyle = isDark ? 'rgba(250,204,21,0.38)' : 'rgba(184,51,84,0.38)';
  ctx.lineWidth = 2; ctx.setLineDash([8, 8]);
  ctx.beginPath(); ctx.moveTo(tX + 26, perfY); ctx.lineTo(tX + tW - 26, perfY); ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  ctx.fillStyle = ticketAlt; ctx.fillRect(tX, perfY + 1, tW, stubH);
  ctx.save();
  ctx.font = '800 11px "IBM Plex Mono", monospace'; ctx.fillStyle = pinkCity;
  ctx.fillText('TALÓN DE INVITACIÓN OFICIAL · PALACIO DE JAIPUR', tX + 34, perfY + 42);
  ctx.font = `400 28px ${SHARE_FONT_BAZAAR}`; ctx.fillStyle = ink;
  ctx.fillText(isTie ? 'Audiencia Compartida' : `Audiencia Real · ${winner.name}`, tX + 34, perfY + 84);
  ctx.font = '700 12px "IBM Plex Mono", monospace'; ctx.fillStyle = inkMuted;
  ctx.fillText(`CUPÓN Nº ${serial}   ·   ${dStr}   ·   ${jInfo.raw.toUpperCase()}`, tX + 34, perfY + 122);
  ctx.restore();

  canvasDrawRubberStamp(ctx, tX + tW - 146, perfY + stubH / 2 + 2, jInfo.stampTop, jInfo.stampBot, {
    angleDeg: -6, color: pinkCity, bgAlpha: 0.13, width: 224,
  });

  ctx.restore();
  traceTicket();
  ctx.strokeStyle = isDark ? 'rgba(250,204,21,0.34)' : 'rgba(184,51,84,0.34)';
  ctx.lineWidth = 1.6; ctx.stroke();

  drawEditorialBrandFooter(ctx, W, footerY, `Boleto del Bazar · Jaipur · ${dStr}`, isDark, false);
  return canvas;
}

function buildJaipurEditorialCanvas(match, iconWhiteImg = null, theme = 'dark') {
  const sh = getThemedCoopShellColors(theme, 'editorial');
  const { winner, rival, isTie, wPerf, rPerf } = extractDuelMatchSides(match);
  const jInfo = parseJaipurVictoryInfo(match);
  const dStr = formatDisplayDate(match.date, match.createdAtMs);
  const hasNote = Boolean((match.notes || '').trim());

  const W = 1080, padX = 56, innerW = W - padX * 2, heroH = 318, stageTop = heroH + 26, stageH = 224;
  const duelCardTop = stageTop + stageH + 22, duelCardH = 204 + (hasNote ? 54 : 0), footerY = duelCardTop + duelCardH + 46, H = footerY + 42;
  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  drawEditorialCanvasShell(ctx, W, H, heroH, { isDark: sh.isDark, accent1: '#B83354', accent2: '#EAB308' });
  ctx.save(); ctx.globalAlpha = 0.24; drawBrassExcellenceCoin(ctx, W - padX - 66, 122, 40, 'II', true); ctx.restore();

  ctx.save(); ctx.textBaseline = 'middle';
  ctx.beginPath(); ctx.arc(padX + 4.5, 44, 4.2, 0, Math.PI * 2); ctx.fillStyle = '#FACC15'; ctx.fill();
  ctx.font = '800 13px "IBM Plex Mono", monospace'; ctx.fillStyle = '#FEF08A';
  ctx.fillText(`BAZAR DEL MAHARAJÁ · JAIPUR · ${dStr.toUpperCase()}${match.duration ? ` · ${match.duration}M` : ''}`, padX + 18, 44);
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(padX, 66, innerW, 1);

  canvasRoundRect(ctx, padX, 86, 74, 74, 18);
  const ig = ctx.createLinearGradient(padX, 86, padX + 74, 160);
  ig.addColorStop(0, '#EAB308'); ig.addColorStop(1, '#9A6E00');
  ctx.fillStyle = ig; ctx.fill(); ctx.strokeStyle = 'rgba(254,240,138,0.55)'; ctx.lineWidth = 1.5; ctx.stroke();
  if (iconWhiteImg) canvasSafeDrawImage(ctx, iconWhiteImg, padX + 14, 100, 46, 46);

  ctx.save();
  ctx.font = `400 46px ${SHARE_FONT_BAZAAR}`; ctx.fillStyle = '#FFFFFF';
  ctx.fillText('Jaipur', padX + 94, 128);
  ctx.font = '600 15px "IBM Plex Mono", monospace'; ctx.fillStyle = 'rgba(226,232,240,0.78)';
  ctx.fillText(canvasTruncateText(ctx, `${jInfo.raw} · Mercader ${winner.name}`, innerW - 260), padX + 94, 154);
  ctx.restore();

  const wHasSc = winner.score !== null && winner.score !== undefined && winner.score !== '';
  const rHasSc = rival && rival.score !== null && rival.score !== undefined && rival.score !== '';
  const scoreSummary = (wHasSc && rHasSc) ? `${winner.score} – ${rival.score}` : (wHasSc ? `${winner.score} pts` : jInfo.raw);

  drawThemedCoopHeroKpis(ctx, padX, 186, innerW, [
    { label: 'MERCADER REAL', val: winner.name, sub: isTie ? 'Empate' : 'Corte de Jaipur', col: '#FDE68A' },
    { label: 'SELLOS', val: jInfo.raw, sub: 'Al mejor de 3', col: '#F9A8D4' },
    { label: 'RUPIAS', val: scoreSummary, sub: match.duration ? `${match.duration} min en mesa` : 'Duelo a 2', col: '#6EE7B7' },
  ]);

  ctx.save();
  canvasRoundRect(ctx, padX, stageTop, innerW, stageH, 20);
  const bg = ctx.createLinearGradient(padX, stageTop, padX + innerW, stageTop + stageH);
  bg.addColorStop(0, '#3D0B29'); bg.addColorStop(1, '#1D0516');
  ctx.fillStyle = bg; ctx.fill();
  ctx.strokeStyle = 'rgba(250,204,21,0.42)'; ctx.lineWidth = 1.6; ctx.stroke();

  const sY = stageTop + 82;
  if (jInfo.rivSeals === 1) {
    drawBrassExcellenceCoin(ctx, padX + 130, sY, 38, 'I', true);
    drawBrassExcellenceCoin(ctx, padX + 224, sY - 4, 42, 'II', true);
    drawBrassExcellenceCoin(ctx, padX + 318, sY, 34, 'I', false);
  } else {
    drawBrassExcellenceCoin(ctx, padX + 162, sY, 42, 'I', true);
    drawBrassExcellenceCoin(ctx, padX + 266, sY, 42, 'II', true);
  }
  const goodsEd = [['Diamantes', 'diamonds'], ['Oro', 'gold'], ['Plata', 'silver'], ['Telas', 'cloth'], ['Especias', 'spice'], ['Cuero', 'leather']];
  goodsEd.forEach(([nm, gid], i) => {
    const gx = padX + 434 + i * 86, gy = stageTop + 98;
    ctx.beginPath(); ctx.arc(gx, gy, 24, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fill();
    ctx.strokeStyle = 'rgba(250,204,21,0.36)'; ctx.lineWidth = 1.2; ctx.stroke();
    canvasDrawJaipurGoodIcon(ctx, gx, gy, 15, gid);
    ctx.textAlign = 'center'; ctx.font = '700 9px "IBM Plex Mono", monospace'; ctx.fillStyle = '#FDE68A';
    ctx.fillText(nm.toUpperCase(), gx, gy + 38);
  });
  ctx.textAlign = 'center'; ctx.font = '800 11px "IBM Plex Mono", monospace'; ctx.fillStyle = 'rgba(254,240,138,0.84)';
  ctx.fillText(jInfo.headline, padX + innerW / 2, stageTop + stageH - 22);
  ctx.restore();

  drawThemedCoopCardBox(ctx, padX, duelCardTop, innerW, duelCardH, 20, sh);
  ctx.save(); ctx.font = '800 13px "IBM Plex Mono", monospace'; ctx.fillStyle = sh.inkMuted;
  ctx.fillText('MERCADERES DEL BAZAR', padX + 26, duelCardTop + 34);
  ctx.textAlign = 'right'; ctx.fillText('NOTA EN MESA · S⁺–F', padX + innerW - 26, duelCardTop + 34);
  ctx.restore();

  const rows = [
    { pl: winner, pPerf: wPerf, isWin: true },
    ...(rival ? [{ pl: rival, pPerf: rPerf, isWin: isTie }] : []),
  ];
  rows.forEach((rw, idx) => {
    const ry = duelCardTop + 52 + idx * 70, rx = padX + 24, rwW = innerW - 48;
    const prof = getPlayerProfile(rw.pl.name);
    const pCol = sh.isDark ? getPlayerColorOnDark(rw.pl.name) : prof.color;
    const hasSc = rw.pl.score !== null && rw.pl.score !== undefined && rw.pl.score !== '';
    canvasRoundRect(ctx, rx, ry, rwW, 60, 14);
    ctx.fillStyle = rw.isWin ? (sh.isDark ? 'rgba(251,191,36,0.10)' : '#FDF8EC') : sh.cardBgSoft; ctx.fill();
    ctx.strokeStyle = rw.isWin ? (sh.isDark ? 'rgba(251,191,36,0.34)' : 'rgba(217,119,6,0.28)') : sh.cardStroke; ctx.lineWidth = 1.2; ctx.stroke();
    drawSplendorGuildSeal(ctx, rx + 34, ry + 30, 20, rw.pl.name, { isWinner: rw.isWin });
    ctx.save();
    ctx.font = `400 21px ${SHARE_FONT_BAZAAR}`; ctx.fillStyle = sh.inkStrong; ctx.fillText(rw.pl.name, rx + 68, ry + 26);
    if (rw.isWin) canvasDrawRoundedStar(ctx, rx + 68 + ctx.measureText(rw.pl.name).width + 12, ry + 19, 12.5, '#F59E0B');
    ctx.restore();
    canvasDrawPlayerScoreBar(ctx, rx + 68, ry + 39, Math.max(240, rwW - 260), 6, {
      barPct: rw.pPerf?.barPct ?? (rw.isWin ? 1 : 0.6), isNegative: Boolean(rw.pPerf?.isNegative), playerColor: pCol,
      pal: { isLight: !sh.isDark, barTrack: sh.isDark ? 'rgba(255,255,255,0.09)' : 'rgba(20,23,22,0.08)' },
    });
    if (hasSc) {
      ctx.save(); ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.font = rw.isWin ? '800 26px "IBM Plex Mono", monospace' : '700 23px "IBM Plex Mono", monospace';
      ctx.fillStyle = rw.isWin ? sh.emText : sh.inkStrong;
      ctx.fillText(String(rw.pl.score), rx + rwW - 80, ry + (rw.pPerf?.marginTxt ? 23 : 30));
      if (rw.pPerf?.marginTxt) {
        ctx.font = '700 12px "IBM Plex Mono", monospace'; ctx.fillStyle = rw.isWin ? sh.emText : sh.inkMuted;
        ctx.fillText(String(rw.pPerf.marginTxt).replace(/\s*pts$/i, ''), rx + rwW - 80, ry + 43);
      }
      ctx.restore();
    }
    if (rw.pPerf?.grade) canvasDrawSwissGrade(ctx, rx + rwW - 14, ry + 30, rw.pPerf.grade, { fontSize: 24, barH: 25, barW: 4, isLight: !sh.isDark });
  });

  if (hasNote) {
    const ny = duelCardTop + 196;
    ctx.fillStyle = sh.rule; ctx.fillRect(padX + 24, ny, innerW - 48, 1.2);
    ctx.save(); ctx.font = 'italic 600 16px Georgia, serif'; ctx.fillStyle = sh.inkBody;
    ctx.fillText(canvasTruncateText(ctx, `“${match.notes.trim()}”`, innerW - 48), padX + 24, ny + 32);
    ctx.restore();
  }

  drawEditorialBrandFooter(ctx, W, footerY, `Jaipur · ${dStr}`, sh.isDark, false);
  return canvas;
}

// =========================================================================
// AZUL DUEL — PAINEL DE AZULEJOS REALES DEL PALACIO DE SINTRA (MURAL 2K)
//   Objeto físico único: Mural cerámico portugués esmaltado con cenefa barroca
//   de 3 motivos de Sintra, Gran Cúpula Celestial Día y Noche (Sol dorado y
//   Luna de plata) con 10 baldosas de resina 3D esmaltadas (los 5 diseños reales
//   de Azul), placas cerámicas de Artesanos sin iniciales y sello de alfarero.
// =========================================================================

// Dibuja una baldosa de resina 3D esmaltada estilo Azul (con bisel, brillo cerámico y 5 patrones auténticos!)
function drawPortugueseAzulejoTile(ctx, cx, cy, size, {
  fill = '#1D4ED8',
  hi = '#93C5FD',
  deep = '#0B1D4A',
  motif = '#FFFFFF',
  lightFace = false,
  pattern = 'star', // 'star' | 'sun' | 'cross' | 'snowflake' | 'rosette' | 'corner'
} = {}) {
  const hs = size / 2;
  const r = Math.max(2.2, size * 0.12);
  ctx.save();
  ctx.translate(cx, cy);

  if (lightFace) {
    // Azulejo tradicional portugués blanco esmaltado pintado a mano en azul cobalto
    canvasRoundRect(ctx, -hs, -hs, size, size, r);
    const bg = ctx.createLinearGradient(-hs, -hs, hs, hs);
    bg.addColorStop(0, '#FFFDF9'); bg.addColorStop(1, '#E8EEF5');
    ctx.fillStyle = bg; ctx.fill();
    ctx.strokeStyle = 'rgba(29,78,216,0.28)'; ctx.lineWidth = 1; ctx.stroke();

    // Marco interior fino pintado a pincel en cobalto
    ctx.strokeStyle = fill; ctx.lineWidth = Math.max(1.1, size * 0.04);
    ctx.strokeRect(-hs + 3.2, -hs + 3.2, size - 6.4, size - 6.4);

    ctx.fillStyle = fill;
    ctx.strokeStyle = fill;
    if (pattern === 'rosette') {
      // Flor de 8 pétalos de Sintra + cuatro pétalos esquineros
      for (let i = 0; i < 8; i++) {
        ctx.save(); ctx.rotate((i / 8) * Math.PI * 2);
        ctx.beginPath(); ctx.ellipse(0, -hs * 0.42, hs * 0.13, hs * 0.25, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.restore();
      }
      ctx.beginPath(); ctx.arc(0, 0, hs * 0.18, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFDF9'; ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, hs * 0.10, 0, Math.PI * 2);
      ctx.fillStyle = fill; ctx.fill();
    } else {
      // Estrella mudéjar de 8 puntas en cobalto sobre blanco
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const rr = i % 2 === 0 ? hs * 0.72 : hs * 0.28;
        const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, hs * 0.17, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFDF9'; ctx.fill();
    }
    // Cuadrantes decorativos en las 4 esquinas del azulejo
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => {
      ctx.beginPath(); ctx.arc(sx * hs * 0.78, sy * hs * 0.78, hs * 0.15, 0, Math.PI * 2);
      ctx.fillStyle = fill; ctx.fill();
    });
  } else {
    // Baldosa de resina 3D esmaltada con bisel pulido y brillo de porcelana
    canvasRoundRect(ctx, -hs, -hs, size, size, r);
    const g = ctx.createLinearGradient(-hs, -hs, hs, hs);
    g.addColorStop(0, hi);
    g.addColorStop(0.24, fill);
    g.addColorStop(0.76, fill);
    g.addColorStop(1, deep);
    ctx.fillStyle = g; ctx.fill();

    // Bisel interno 3D (luz arriba-izquierda, sombra abajo-derecha)
    ctx.strokeStyle = 'rgba(255,255,255,0.44)'; ctx.lineWidth = Math.max(1, size * 0.036);
    ctx.stroke();

    const inset = Math.max(2.5, size * 0.11);
    canvasRoundRect(ctx, -hs + inset, -hs + inset, size - inset * 2, size - inset * 2, Math.max(1.5, r * 0.6));
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fill();

    // Motivo esmaltado auténtico de los 5 azulejos de Azul
    ctx.fillStyle = motif;
    ctx.strokeStyle = motif;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (pattern === 'sun') {
      // Baldosa Dorada/Ocre con Sol radiante de 8 puntas
      for (let i = 0; i < 8; i++) {
        ctx.save(); ctx.rotate((i / 8) * Math.PI * 2);
        ctx.beginPath(); ctx.moveTo(-hs * 0.11, -hs * 0.24); ctx.lineTo(0, -hs * 0.66); ctx.lineTo(hs * 0.11, -hs * 0.24); ctx.closePath();
        ctx.fill(); ctx.restore();
      }
      ctx.beginPath(); ctx.arc(0, 0, hs * 0.22, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, hs * 0.10, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
    } else if (pattern === 'snowflake') {
      // Baldosa Turquesa/Obsidiana con estrella calada de 6 brazos
      ctx.lineWidth = Math.max(1.3, size * 0.055);
      for (let i = 0; i < 6; i++) {
        ctx.save(); ctx.rotate((i / 6) * Math.PI * 2);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -hs * 0.62); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-hs * 0.14, -hs * 0.38); ctx.lineTo(0, -hs * 0.50); ctx.lineTo(hs * 0.14, -hs * 0.38); ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath(); ctx.arc(0, 0, hs * 0.14, 0, Math.PI * 2); ctx.fill();
    } else if (pattern === 'cross') {
      // Baldosa Carmesí con cruz floral portuguesa y diamantes
      for (let i = 0; i < 4; i++) {
        ctx.save(); ctx.rotate((i / 4) * Math.PI * 2);
        ctx.beginPath(); ctx.moveTo(0, -hs * 0.68); ctx.quadraticCurveTo(hs * 0.24, -hs * 0.32, 0, -hs * 0.06); ctx.quadraticCurveTo(-hs * 0.24, -hs * 0.32, 0, -hs * 0.68); ctx.closePath();
        ctx.fill(); ctx.restore();
      }
      ctx.beginPath(); ctx.arc(0, 0, hs * 0.14, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
    } else if (pattern === 'corner') {
      // Baldosa de esquina dorada con flor barroca
      for (let i = 0; i < 8; i++) {
        ctx.save(); ctx.rotate((i / 8) * Math.PI * 2);
        ctx.beginPath(); ctx.moveTo(0, -hs * 0.68); ctx.lineTo(hs * 0.16, -hs * 0.22); ctx.lineTo(-hs * 0.16, -hs * 0.22); ctx.closePath();
        ctx.fill(); ctx.restore();
      }
      ctx.beginPath(); ctx.arc(0, 0, hs * 0.20, 0, Math.PI * 2); ctx.fillStyle = '#FEF08A'; ctx.fill();
    } else {
      // Baldosa Azul Cobalto clásica: estrella mudéjar de 8 puntas calada
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const rr = i % 2 === 0 ? hs * 0.68 : hs * 0.26;
        const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, hs * 0.17, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
    }

    // Reflejo diagonal de esmalte cerámico vítreo en la esquina superior izquierda
    ctx.save();
    canvasRoundRect(ctx, -hs, -hs, size, size, r); ctx.clip();
    const sheen = ctx.createLinearGradient(-hs, -hs, hs * 0.4, hs * 0.4);
    sheen.addColorStop(0, 'rgba(255,255,255,0.34)');
    sheen.addColorStop(0.45, 'rgba(255,255,255,0.06)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen; ctx.fillRect(-hs, -hs, size, size);
    ctx.restore();
  }
  ctx.restore();
}

// Los 5 azulejos oficiales de Azul Duel
const AZUL_OFFICIAL_TILES = [
  { fill: '#1D4ED8', hi: '#60A5FA', deep: '#0F1F5C', motif: '#FFFFFF', pattern: 'star' },
  { fill: '#D97706', hi: '#FDE047', deep: '#78350F', motif: '#FFFBEB', pattern: 'sun' },
  { fill: '#B91C1C', hi: '#FB7185', deep: '#5C0B12', motif: '#FEF08A', pattern: 'cross' },
  { fill: '#1E293B', hi: '#94A3B8', deep: '#070B14', motif: '#38BDF8', pattern: 'snowflake' },
  { fill: '#0284C7', hi: '#7DD3FC', deep: '#0C4A6E', motif: '#FFFFFF', pattern: 'rosette' },
];

// Escenario Monumental: Cúpula Celestial Día y Noche del Palacio de Sintra (Arco Mudéjar + 10 Azulejos 3D + Sol/Luna!)
function drawAzulSintraCelestialDomeStage(ctx, x, y, w, h) {
  const cx = x + w / 2;
  const cy = y + h * 0.48;

  ctx.save();
  // Silueta de vitrina arquitectónica con bordes suavemente redondeados
  canvasRoundRect(ctx, x, y, w, h, 18);
  ctx.clip();

  // 1) Fondo Celestial Día (Izquierda: Azul Real luminoso con calidez solar) -> Noche (Derecha: Índigo profundo estrellado)
  const skyG = ctx.createLinearGradient(x, y, x + w, y + h * 0.4);
  skyG.addColorStop(0, '#1B4196');
  skyG.addColorStop(0.38, '#132C6E');
  skyG.addColorStop(0.65, '#0B1A45');
  skyG.addColorStop(1, '#060D26');
  ctx.fillStyle = skyG; ctx.fillRect(x, y, w, h);

  // Halo solar cálido en la mitad izquierda (DÍA) y bruma lunar plateada en la derecha (NOCHE)
  const dayGlow = ctx.createRadialGradient(x + w * 0.17, cy - 8, 10, x + w * 0.17, cy - 8, 220);
  dayGlow.addColorStop(0, 'rgba(251,191,36,0.34)');
  dayGlow.addColorStop(0.55, 'rgba(245,158,11,0.10)');
  dayGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = dayGlow; ctx.fillRect(x, y, w, h);

  const nightGlow = ctx.createRadialGradient(x + w * 0.83, cy - 8, 10, x + w * 0.83, cy - 8, 210);
  nightGlow.addColorStop(0, 'rgba(125,211,252,0.22)');
  nightGlow.addColorStop(0.6, 'rgba(56,189,248,0.06)');
  nightGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = nightGlow; ctx.fillRect(x, y, w, h);

  drawEditorialPaperGrain(ctx, x, y, w, h, true);

  // 2) ARCOS MUDÉJARES LATERALES GRABADOS EN ORO FINO (enmarcando Sol a la izquierda y Luna a la derecha!)
  const drawMoorishSideArch = (acx, topY, aw, ah, strokeCol) => {
    const lx = acx - aw / 2, rx = acx + aw / 2, botY = topY + ah;
    ctx.save();
    ctx.strokeStyle = strokeCol; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(lx, botY); ctx.lineTo(lx, topY + aw * 0.56);
    ctx.arc(acx, topY + aw * 0.50, aw * 0.52, Math.PI * 0.92, Math.PI * 2.08);
    ctx.lineTo(rx, botY);
    ctx.stroke();
    ctx.strokeStyle = strokeCol; ctx.globalAlpha = 0.42; ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(lx + 7, botY); ctx.lineTo(lx + 7, topY + aw * 0.56);
    ctx.arc(acx, topY + aw * 0.50, aw * 0.52 - 7, Math.PI * 0.92, Math.PI * 2.08);
    ctx.lineTo(rx - 7, botY);
    ctx.stroke();
    ctx.restore();
  };
  const sunX = x + 150, moonX = x + w - 150;
  drawMoorishSideArch(sunX, y + 40, 152, h - 98, 'rgba(253,224,71,0.45)');
  drawMoorishSideArch(moonX, y + 40, 152, h - 98, 'rgba(147,197,253,0.45)');

  // 3) SOL DE DÍA ESCULPIDO EN ORO (IZQUIERDA)
  const sunY = cy - 10;
  ctx.save();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const isLong = i % 2 === 0;
    ctx.save(); ctx.translate(sunX, sunY); ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(-4, -26); ctx.lineTo(0, isLong ? -46 : -37); ctx.lineTo(4, -26); ctx.closePath();
    ctx.fillStyle = isLong ? '#FDE047' : 'rgba(251,191,36,0.68)'; ctx.fill();
    ctx.restore();
  }
  const sDisk = ctx.createRadialGradient(sunX - 6, sunY - 6, 3, sunX, sunY, 26);
  sDisk.addColorStop(0, '#FEF9C3'); sDisk.addColorStop(0.55, '#F59E0B'); sDisk.addColorStop(1, '#B45309');
  ctx.beginPath(); ctx.arc(sunX, sunY, 24, 0, Math.PI * 2); ctx.fillStyle = sDisk; ctx.fill();
  ctx.strokeStyle = '#FEF08A'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.beginPath(); ctx.arc(sunX, sunY, 17, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(255,251,235,0.55)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.textAlign = 'center'; ctx.font = '800 10.5px "IBM Plex Mono", monospace'; ctx.fillStyle = '#FEF08A';
  ctx.fillText('SOL · DÍA', sunX, sunY + 66);
  ctx.restore();

  // 4) LUNA DE NOCHE ESCULPIDA EN PLATA Y ESTRELLAS (DERECHA)
  const moonY = cy - 10;
  ctx.save();
  // Constelación sutil alrededor de la luna
  [[-36, -34, 9], [34, -28, 7.5], [38, 22, 8.5], [-34, 28, 6.5], [4, -44, 6]].forEach(([dx, dy, sr]) => {
    canvasDrawRoundedStar(ctx, moonX + dx, moonY + dy, sr, '#E0F2FE');
  });
  const mDisk = ctx.createRadialGradient(moonX - 10, moonY - 10, 4, moonX, moonY, 28);
  mDisk.addColorStop(0, '#FFFFFF'); mDisk.addColorStop(0.65, '#BAE6FD'); mDisk.addColorStop(1, '#60A5FA');
  ctx.beginPath(); ctx.arc(moonX, moonY, 26, 0, Math.PI * 2); ctx.fillStyle = mDisk; ctx.fill();
  ctx.beginPath(); ctx.arc(moonX + 11, moonY - 6, 22, 0, Math.PI * 2); ctx.fillStyle = '#091538'; ctx.fill();
  ctx.textAlign = 'center'; ctx.font = '800 10.5px "IBM Plex Mono", monospace'; ctx.fillStyle = '#BAE6FD';
  ctx.fillText('LUNA · NOCHE', moonX, moonY + 66);
  ctx.restore();

  // 5) GRAN CÚPULA CENTRAL DEL PALACIO DE SINTRA (16 RAYOS + 10 BALDOSAS DE RESINA 3D + ECLIPSE CENTRAL!)
  const domeR = Math.min(134, h * 0.39);
  ctx.save();
  // Rayos radiales arquitectónicos saliendo de la cúpula
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(230,200,130,0.22)' : 'rgba(147,197,253,0.10)';
    ctx.lineWidth = i % 2 === 0 ? 1.3 : 0.8;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (domeR - 2), cy - 6 + Math.sin(a) * (domeR - 2));
    ctx.lineTo(cx + Math.cos(a) * (domeR + 26), cy - 6 + Math.sin(a) * (domeR + 26)); ctx.stroke();
  }

  // Plato cóncavo de la cúpula esmaltada con triple anillo dorado
  ctx.shadowColor = 'rgba(0,0,0,0.52)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  ctx.beginPath(); ctx.arc(cx, cy - 6, domeR, 0, Math.PI * 2);
  const dG = ctx.createRadialGradient(cx, cy - 14, 14, cx, cy - 6, domeR);
  dG.addColorStop(0, '#254AB0'); dG.addColorStop(0.58, '#10245E'); dG.addColorStop(1, '#060E2B');
  ctx.fillStyle = dG; ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy - 6, domeR, 0, Math.PI * 2); ctx.strokeStyle = '#E6C882'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy - 6, domeR - 9, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(254,240,138,0.48)'; ctx.lineWidth = 1.1; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy - 6, domeR * 0.44, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(230,200,130,0.50)'; ctx.lineWidth = 1.2; ctx.stroke();

  // Estrella arquitectónica de 10 puntas grabada en oro detrás de los azulejos
  ctx.beginPath();
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 === 0 ? domeR - 14 : domeR * 0.46;
    const px = cx + Math.cos(a) * rr, py = cy - 6 + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(230,200,130,0.08)'; ctx.fill();
  ctx.strokeStyle = 'rgba(230,200,130,0.34)'; ctx.lineWidth = 1; ctx.stroke();

  // 10 Azulejos 3D de resina de Azul (2 de cada uno de los 5 diseños reales!) dispuestos en corona perfecta
  const ringR = domeR * 0.69;
  const tSz = Math.round(domeR * 0.27);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const tx = cx + Math.cos(a) * ringR;
    const ty = cy - 6 + Math.sin(a) * ringR;
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(a + Math.PI / 4);
    ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 7; ctx.shadowOffsetY = 2;
    drawPortugueseAzulejoTile(ctx, 0, 0, tSz, AZUL_OFFICIAL_TILES[i % 5]);
    ctx.restore();
  }

  // Azulejo Maestro Central en rombo con bisel dorado y destello
  ctx.save();
  ctx.translate(cx, cy - 6);
  ctx.rotate(Math.PI / 4);
  ctx.shadowColor = 'rgba(251,191,36,0.45)'; ctx.shadowBlur = 16;
  const mSz = Math.round(domeR * 0.36);
  drawPortugueseAzulejoTile(ctx, 0, 0, mSz, { fill: '#1D4ED8', hi: '#93C5FD', deep: '#0A194A', motif: '#FEF08A', pattern: 'sun' });
  ctx.strokeStyle = '#FEF08A'; ctx.lineWidth = 2;
  canvasRoundRect(ctx, -mSz / 2, -mSz / 2, mSz, mSz, 5); ctx.stroke();
  ctx.restore();
  ctx.restore();

  // 6) FRISO INFERIOR DE LAS 5 RONDAS DE SINTRA (5 pequeños azulejos romboidales en la base)
  const frY = y + h - 26;
  ctx.save();
  ctx.strokeStyle = 'rgba(230,200,130,0.32)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x + 48, frY); ctx.lineTo(cx - 172, frY); ctx.moveTo(cx + 172, frY); ctx.lineTo(x + w - 48, frY); ctx.stroke();

  const roundRoman = ['I', 'II', 'III', 'IV', 'V'];
  roundRoman.forEach((rm, idx) => {
    const rx = cx - 128 + idx * 64;
    ctx.save(); ctx.translate(rx, frY); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = AZUL_OFFICIAL_TILES[idx].fill;
    ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 1.1;
    ctx.fillRect(-6, -6, 12, 12); ctx.strokeRect(-6, -6, 12, 12);
    ctx.restore();
    ctx.font = '800 9px "IBM Plex Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FEF08A'; ctx.fillText(rm, rx, frY + 0.5);
  });
  ctx.restore();

  ctx.restore(); // fin clip

  // Marco doble dorado + cobalto del escenario de la cúpula
  canvasRoundRect(ctx, x, y, w, h, 18);
  ctx.strokeStyle = '#D4AF6A'; ctx.lineWidth = 2.4; ctx.stroke();
  canvasRoundRect(ctx, x + 6, y + 6, w - 12, h - 12, 13);
  ctx.strokeStyle = 'rgba(147,197,253,0.34)'; ctx.lineWidth = 1; ctx.stroke();
}

// Placa Cerámica de Artesano de Sintra (esquinas recortadas estilo azulejo real + baldosa 3D sin iniciales!)
function drawAzulArtisanCeramicPlaque(ctx, pl, pPerf, x, y, w, h, { isWinner = false, isDark = false, isTie = false, seedKey = 'az' } = {}) {
  const prof = getPlayerProfile(pl.name);
  const hasSc = pl.score !== null && pl.score !== undefined && pl.score !== '';
  const cobalt = isDark ? '#60A5FA' : '#1D4ED8';
  const gold = isDark ? '#FBBF24' : '#B45309';
  const ink = isDark ? '#F8FAFC' : '#0E1F46';
  const inkMuted = isDark ? '#93A9CE' : '#586E96';
  const emCol = isDark ? '#34D399' : '#047857';

  // Silueta de placa cerámica portuguesa con esquinas cóncavas (notch corners!)
  const tracePlaque = (px, py, pw, ph, n = 12) => {
    ctx.beginPath();
    ctx.moveTo(px + n, py);
    ctx.lineTo(px + pw - n, py);
    ctx.arc(px + pw, py, n, Math.PI, Math.PI * 0.5, true);
    ctx.lineTo(px + pw, py + ph - n);
    ctx.arc(px + pw, py + ph, n, -Math.PI * 0.5, Math.PI, true);
    ctx.lineTo(px + n, py + ph);
    ctx.arc(px, py + ph, n, 0, -Math.PI * 0.5, true);
    ctx.lineTo(px, py + n);
    ctx.arc(px, py, n, Math.PI * 0.5, 0, true);
    ctx.closePath();
  };

  ctx.save();
  ctx.shadowColor = isDark ? 'rgba(0,0,0,0.48)' : 'rgba(15,30,68,0.10)';
  ctx.shadowBlur = 16; ctx.shadowOffsetY = 5;
  tracePlaque(x, y, w, h, 12);
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  if (isDark) {
    if (isWinner) { bg.addColorStop(0, '#182A54'); bg.addColorStop(1, '#101D3D'); }
    else { bg.addColorStop(0, '#13203E'); bg.addColorStop(1, '#0D1730'); }
  } else {
    if (isWinner) { bg.addColorStop(0, '#FFFDF7'); bg.addColorStop(1, '#F5EEDB'); }
    else { bg.addColorStop(0, '#FCFDFE'); bg.addColorStop(1, '#EDF3FA'); }
  }
  ctx.fillStyle = bg; ctx.fill();
  ctx.restore();

  tracePlaque(x, y, w, h, 12);
  ctx.strokeStyle = isWinner ? gold : (isDark ? 'rgba(96,165,250,0.42)' : 'rgba(29,78,216,0.34)');
  ctx.lineWidth = isWinner ? 2.2 : 1.5; ctx.stroke();

  tracePlaque(x + 5, y + 5, w - 10, h - 10, 9);
  ctx.strokeStyle = isWinner ? 'rgba(217,119,6,0.34)' : (isDark ? 'rgba(147,197,253,0.18)' : 'rgba(29,78,216,0.16)');
  ctx.lineWidth = 1; ctx.stroke();

  // Baldosa 3D en rombo con color propio del artesano + motivo floral dorado/blanco (CERO iniciales!)
  const midY = y + h / 2;
  ctx.save();
  ctx.translate(x + 56, midY);
  ctx.rotate(Math.PI / 4);
  ctx.shadowColor = 'rgba(15,23,42,0.28)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
  drawPortugueseAzulejoTile(ctx, 0, 0, 46, {
    fill: prof.color, hi: '#FFFFFF', deep: '#0F172A',
    motif: isWinner ? '#FEF08A' : '#FFFFFF',
    pattern: isWinner ? 'sun' : 'star',
  });
  ctx.restore();
  if (isWinner) {
    canvasDrawRoyalCrown(ctx, x + 56, midY - 36, 22, { fill: '#F59E0B', fillHi: '#FEF08A', stroke: '#78350F' });
  }

  // Rol, Nombre en Fraunces y Puntuación (o subtítulo elegante si no hubo puntos)
  const tx = x + 104, maxW = w - 190;
  ctx.save();
  ctx.font = '800 9.8px "IBM Plex Mono", monospace';
  ctx.fillStyle = isWinner ? gold : cobalt;
  ctx.fillText(isTie ? 'CO-MAESTRO DE SINTRA' : (isWinner ? '★ MAESTRO DE SINTRA' : 'ARTESANO RIVAL'), tx, y + 34);

  canvasFitRoyalText(ctx, pl.name, 700, 30, 18, SHARE_FONT_CLAIM, maxW);
  ctx.fillStyle = ink;
  ctx.fillText(pl.name, tx, y + 68);

  if (hasSc) {
    const scStr = String(pl.score);
    ctx.font = '800 24px "Space Grotesk", "IBM Plex Mono", sans-serif';
    ctx.fillStyle = isWinner ? emCol : (isDark ? '#CBD5E1' : '#334870');
    ctx.fillText(scStr, tx, y + 102);
    const sw = ctx.measureText(scStr).width;
    ctx.font = '700 12px "IBM Plex Mono", monospace'; ctx.fillStyle = inkMuted;
    ctx.fillText(`pts${pPerf?.marginTxt ? ` · ${pPerf.marginTxt}` : ''}`, tx + sw + 7, y + 100);
  } else {
    ctx.font = '700 12px "IBM Plex Mono", monospace';
    ctx.fillStyle = isWinner ? gold : inkMuted;
    ctx.fillText(isWinner ? 'Cúpula coronada · 5 rondas' : 'Mosaico de Sintra', tx, y + 98);
  }
  ctx.restore();

  if (pPerf?.grade) {
    canvasDrawInkGradeStamp(ctx, x + w - 46, midY, pPerf.grade, {
      radius: 26, isLight: !isDark, seedKey: `${seedKey}_${pl.name}`, distressIntensity: 0.90,
    });
  }
}

// AZUL DUEL — MODO MURAL (PAINEL DE AZULEJOS PORTUGUESES DEL PALACIO DE SINTRA)
function buildAzulDuelTileCanvas(match, iconWhiteImg = null, theme = 'dark') {
  const isDark = theme !== 'light';
  const { winner, rival, isTie, wPerf, rPerf } = extractDuelMatchSides(match);
  const rawWin = String(match?.meta?.winType || match?.extraLabel || '').trim();
  const isBonusTie = /desemp|bono/i.test(rawWin);
  const dStr = formatDisplayDate(match.date, match.createdAtMs).toUpperCase();
  const hasNote = Boolean((match.notes || '').trim());
  const wHasSc = winner.score !== null && winner.score !== undefined && winner.score !== '';
  const rHasSc = rival && rival.score !== null && rival.score !== undefined && rival.score !== '';
  const rNm = rival?.name || 'su rival';

  const chronicleTxt = isTie
    ? pickMatchLoreVariant(match, 'azul_tie', [
        `Tras cinco rondas decorando la cúpula de Sintra, ${winner.name} y ${rNm} igualan en maestría artesanal y comparten los honores reales.`,
        `Bajo la luz del día y la noche, los mosaicos de ${winner.name} y ${rNm} brillan con idéntica perfección en el palacio.`,
      ])
    : (isBonusTie
        ? pickMatchLoreVariant(match, 'azul_tb', [
            `Tras empatar en los muros del Palacio de Sintra, ${winner.name} se impone a ${rNm} en desempate por fichas de bonificación.`,
            `Igualados en puntuación tras cinco rondas, los bonos de cúpula consagran el mosaico de ${winner.name} frente a ${rNm}.`,
          ])
        : pickMatchLoreVariant(match, 'azul_win', [
            `Con precisión artesanal en cada loseta de día y noche${wHasSc && rHasSc ? ` (${winner.score} a ${rival.score})` : ''}, ${winner.name} conquista el encargo real de Sintra frente a ${rNm}.`,
            `Sus azulejos esmaltados en cobalto y oro iluminan la cúpula del Palacio de Sintra, superando la obra de ${rNm}.`,
            `Tras cinco rondas entrelazando soles dorados y lunas de plata, ${winner.name} recibe el título de Maestro Azulejero ante ${rNm}.`,
            `Bajo el techo celestial de Sintra, la armonía cromática de ${winner.name} deslumbra a la corte portuguesa frente a ${rNm}.`,
            `Cada baldosa encajada con maestría corona el mural de ${winner.name}, proclamado artesano predilecto sobre ${rNm}.`,
          ]));

  const W = 1080;
  const tileSz = 45; // 1080 / 45 = 24 baldosas exactas de esquina a esquina!
  const cols = 24;
  const pX0 = tileSz + 6, pY0 = tileSz + 6, pW0 = W - (tileSz + 6) * 2;
  const inW0 = pW0 - 84;
  const tmpAz = document.createElement('canvas').getContext('2d');
  tmpAz.font = `italic 500 18px ${SHARE_FONT_CLAIM}`;
  const preChronLines = canvasWrapParagraph(tmpAz, chronicleTxt, inW0 - 44).slice(0, 3);
  const preOrnY = (pY0 + 42) + 48;
  const preDomeTop = preOrnY + 132 + Math.max(2, preChronLines.length) * 25 + 14;
  const prePlaquesTop = preDomeTop + 342 + 22;
  const preSealRowY = prePlaquesTop + 130 + 18 + (hasNote ? 60 : 0) + 4;
  // Altura exacta para que entre el sello y la línea del pie queden solo ~24px (cero espacio blanco!)
  const minFootY = preSealRowY + 114;
  const rows = Math.max(22, Math.ceil((minFootY + 34 + tileSz + 6) / tileSz));
  const H = rows * tileSz;

  const groutBg = isDark ? '#071026' : '#C3D0E2';
  const glazeBg = isDark ? '#0B1633' : '#F8F4EA';
  const ink = isDark ? '#FAF8F2' : '#0E1F46';
  const inkBody = isDark ? '#CFD9EB' : '#2C3F66';
  const inkMuted = isDark ? '#8FA6CC' : '#5E7299';
  const cobalt = isDark ? '#60A5FA' : '#1D4ED8';
  const gold = isDark ? '#FBBF24' : '#A8701A';
  const rule = isDark ? 'rgba(147,197,253,0.22)' : 'rgba(29,78,216,0.20)';

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  // 1) CENEFAS CONTINUAS DE AZULEJOS PORTUGUESES EN LOS 4 BORDES (3 motivos alternos + esquinas de oro!)
  ctx.fillStyle = groutBg; ctx.fillRect(0, 0, W, H);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const isEdge = r === 0 || r === rows - 1 || c === 0 || c === cols - 1;
      if (!isEdge) continue;
      const cxT = c * tileSz + tileSz / 2;
      const cyT = r * tileSz + tileSz / 2;
      const isCorner = (r === 0 || r === rows - 1) && (c === 0 || c === cols - 1);
      if (isCorner) {
        drawPortugueseAzulejoTile(ctx, cxT, cyT, tileSz - 2, {
          fill: '#C77D1A', hi: '#FEF08A', deep: '#6B3D08', motif: '#FFFDF7', pattern: 'corner',
        });
      } else {
        const mod = (r + c) % 3;
        if (mod === 0) {
          drawPortugueseAzulejoTile(ctx, cxT, cyT, tileSz - 2, { fill: '#1D4ED8', lightFace: true, pattern: 'rosette' });
        } else if (mod === 1) {
          drawPortugueseAzulejoTile(ctx, cxT, cyT, tileSz - 2, { fill: '#1E3A8A', hi: '#60A5FA', deep: '#0B1638', motif: '#FFFFFF', pattern: 'star' });
        } else {
          drawPortugueseAzulejoTile(ctx, cxT, cyT, tileSz - 2, { fill: '#1D4ED8', lightFace: true, pattern: 'star' });
        }
      }
    }
  }

  // 2) GRAN PANEL CERÁMICO INTERIOR ESMALTADO (con sutil retícula de baldosas de porcelana!)
  const pX = tileSz + 6, pY = tileSz + 6, pW = W - (tileSz + 6) * 2, pH = H - (tileSz + 6) * 2;
  ctx.save();
  ctx.shadowColor = 'rgba(8,16,42,0.28)'; ctx.shadowBlur = 18;
  canvasRoundRect(ctx, pX, pY, pW, pH, 6);
  ctx.fillStyle = glazeBg; ctx.fill();
  ctx.restore();

  ctx.save();
  canvasRoundRect(ctx, pX, pY, pW, pH, 6); ctx.clip();
  // Textura sutil de panel de porcelana pintada a mano (cuadrícula de azulejos ultra fina + papel)
  ctx.strokeStyle = isDark ? 'rgba(147,197,253,0.045)' : 'rgba(29,78,216,0.05)';
  ctx.lineWidth = 1;
  for (let gx = pX + 54; gx < pX + pW; gx += 54) {
    ctx.beginPath(); ctx.moveTo(gx, pY); ctx.lineTo(gx, pY + pH); ctx.stroke();
  }
  for (let gy = pY + 54; gy < pY + pH; gy += 54) {
    ctx.beginPath(); ctx.moveTo(pX, gy); ctx.lineTo(pX + pW, gy); ctx.stroke();
  }
  drawEditorialPaperGrain(ctx, pX, pY, pW, pH, isDark);
  ctx.restore();

  // Doble filete azul cobalto y oro bruñido interior
  ctx.strokeStyle = cobalt; ctx.lineWidth = 2.4; ctx.strokeRect(pX + 10, pY + 10, pW - 20, pH - 20);
  ctx.strokeStyle = gold; ctx.lineWidth = 1.1; ctx.strokeRect(pX + 16, pY + 16, pW - 32, pH - 32);

  const inX = pX + 42, inW = pW - 84; // 894px útiles

  // 3) CABECERA SEÑORIAL DEL PALACIO DE SINTRA (META + EMBL. ROMBO + NOMBRE EN FRAUNCES + CRÓNICA!)
  const metaY = pY + 42;
  ctx.save(); ctx.textBaseline = 'middle';
  ctx.font = '800 11px "IBM Plex Mono", monospace';
  ctx.fillStyle = cobalt; ctx.fillText('PALACIO REAL DE SINTRA · AZUL DUEL', inX, metaY);
  ctx.textAlign = 'right'; ctx.fillStyle = inkMuted;
  ctx.fillText(`${dStr}${match.duration ? ` · ${match.duration} MIN` : ''}`, inX + inW, metaY);
  ctx.restore();

  ctx.fillStyle = cobalt; ctx.fillRect(inX, metaY + 14, inW, 1.8);
  ctx.fillStyle = rule; ctx.fillRect(inX, metaY + 18, inW, 1);

  // Ornamento central Sol-Azulejo-Luna con filetes dorados
  const ornY = metaY + 48;
  ctx.strokeStyle = gold; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(inX + 84, ornY); ctx.lineTo(W / 2 - 36, ornY); ctx.moveTo(W / 2 + 36, ornY); ctx.lineTo(inX + inW - 84, ornY); ctx.stroke();
  ctx.save(); ctx.translate(W / 2, ornY); ctx.rotate(Math.PI / 4);
  drawPortugueseAzulejoTile(ctx, 0, 0, 26, { fill: '#1D4ED8', hi: '#93C5FD', deep: '#0A194A', motif: '#FEF08A', pattern: 'sun' });
  ctx.restore();

  ctx.save(); ctx.textAlign = 'center';
  ctx.font = '800 11.5px "IBM Plex Mono", monospace'; ctx.fillStyle = cobalt;
  ctx.fillText(isTie ? 'MAESTROS ARTESANOS DE LA CÚPULA' : 'MAESTRO ARTESANO DE LOS AZULEJOS', W / 2, ornY + 34);

  const champDisp = isTie ? `${winner.name} & ${rival?.name || ''}` : winner.name;
  canvasFitRoyalText(ctx, champDisp, 700, 62, 34, SHARE_FONT_CLAIM, inW - 120);
  ctx.fillStyle = ink;
  const cw = ctx.measureText(champDisp).width;
  ctx.fillText(champDisp, W / 2, ornY + 96);

  // Líneas laterales doradas flanqueando el nombre (como Claim!)
  const sideSpan = Math.min(168, Math.max(24, (inW - cw - 52) / 2));
  if (sideSpan > 24) {
    ctx.strokeStyle = gold; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - cw / 2 - 18 - sideSpan, ornY + 78); ctx.lineTo(W / 2 - cw / 2 - 18, ornY + 78);
    ctx.moveTo(W / 2 + cw / 2 + 18, ornY + 78); ctx.lineTo(W / 2 + cw / 2 + 18 + sideSpan, ornY + 78);
    ctx.stroke();
  }

  // Crónica cerámica en cursiva Fraunces (2–3 líneas limpias!)
  ctx.font = `italic 500 18px ${SHARE_FONT_CLAIM}`; ctx.fillStyle = inkBody;
  const cLines = canvasWrapParagraph(ctx, chronicleTxt, inW - 44).slice(0, 3);
  cLines.forEach((ln, i) => ctx.fillText(ln, W / 2, ornY + 132 + i * 25));
  ctx.restore();

  // 4) ESCENARIO MONUMENTAL: LA CÚPULA CELESTIAL DÍA Y NOCHE DE SINTRA (348px de alto!)
  const domeTop = ornY + 132 + Math.max(2, cLines.length) * 25 + 14;
  const domeH = 342;
  drawAzulSintraCelestialDomeStage(ctx, inX, domeTop, inW, domeH);

  // 5) DOS PLACAS CERÁMICAS SIMÉTRICAS DE ARTESANOS (SIN INICIALES!)
  const plaquesTop = domeTop + domeH + 22;
  const plaquesH = 130;
  const gap = 20, cardW = (inW - gap) / 2;
  drawAzulArtisanCeramicPlaque(ctx, winner, wPerf, inX, plaquesTop, cardW, plaquesH, {
    isWinner: true, isDark, isTie, seedKey: 'az_w',
  });
  if (rival) {
    drawAzulArtisanCeramicPlaque(ctx, rival, rPerf, inX + cardW + gap, plaquesTop, cardW, plaquesH, {
      isWinner: isTie, isDark, isTie, seedKey: 'az_r',
    });
  }

  // Nota opcional
  let nextY = plaquesTop + plaquesH + 18;
  if (hasNote) {
    canvasRoundRect(ctx, inX, nextY, inW, 44, 10);
    ctx.fillStyle = isDark ? 'rgba(29,78,216,0.16)' : 'rgba(29,78,216,0.06)'; ctx.fill();
    ctx.strokeStyle = rule; ctx.lineWidth = 1; ctx.stroke();
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `italic 500 16px ${SHARE_FONT_CLAIM}`; ctx.fillStyle = inkBody;
    ctx.fillText(canvasTruncateText(ctx, `“${match.notes.trim()}”`, inW - 36), W / 2, nextY + 22);
    ctx.restore();
    nextY += 60;
  }

  // 6) FILA DE COLOFÓN REAL: SELLO DE LACRE COBALTO + FIRMA DE OFICINA + TAMPÓN REAL (CERO HUECOS MUERTOS!)
  const sealRowY = nextY + 4;
  drawRoyalWaxSeal(ctx, inX + 52, sealRowY + 44, 38, 'V', 'SINTRA', {
    c0: '#2563EB', c1: '#1D4ED8', c2: '#0F1F5C', ribbon: '#1E3A8A', inner: '#1E40AF',
  });

  ctx.save();
  ctx.font = '800 11px "IBM Plex Mono", monospace'; ctx.fillStyle = cobalt;
  ctx.fillText('SELLO DE LA OFICINA REAL DE AZULEJOS', inX + 112, sealRowY + 26);
  ctx.font = `italic 500 17px ${SHARE_FONT_CLAIM}`; ctx.fillStyle = inkBody;
  ctx.fillText(`Mural sancionado en Sintra el ${formatDisplayDate(match.date, match.createdAtMs)}`, inX + 112, sealRowY + 52);
  ctx.strokeStyle = rule; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(inX + 112, sealRowY + 68); ctx.lineTo(inX + inW - 246, sealRowY + 68); ctx.stroke();
  ctx.font = '700 9.8px "IBM Plex Mono", monospace'; ctx.fillStyle = inkMuted;
  ctx.fillText('GREMIO DE MAESTROS AZULEJEROS DE PORTUGAL', inX + 112, sealRowY + 83);
  ctx.restore();

  canvasDrawRubberStamp(
    ctx,
    inX + inW - 116,
    sealRowY + 48,
    isBonusTie ? 'DESEMPATE REAL' : 'OBRA DE SINTRA',
    isBonusTie ? 'POR BONIFICACIONES' : (wHasSc && rHasSc ? `${winner.score} – ${rival.score} PUNTOS` : 'CÚPULA DÍA Y NOCHE'),
    { angleDeg: -5, color: cobalt, bgAlpha: 0.12, width: 226 }
  );

  // Pie interior limpio
  const footY = pY + pH - 34;
  drawParchmentInnerFooter(ctx, inX, inW, footY, `PALACIO REAL DE SINTRA · AZUL DUEL · ${dStr}`, { isDark, inkMuted, ruleSoft: rule });
  return canvas;
}

// AZUL DUEL — MODO EDITORIAL (USA LA NUEVA CÚPULA CELESTIAL DÍA/NOCHE + AZULEJOS 3D!)
function buildAzulDuelEditorialCanvas(match, iconWhiteImg = null, theme = 'dark') {
  const sh = getThemedCoopShellColors(theme, 'editorial');
  const { winner, rival, isTie, wPerf, rPerf } = extractDuelMatchSides(match);
  const dStr = formatDisplayDate(match.date, match.createdAtMs);
  const hasNote = Boolean((match.notes || '').trim());

  const W = 1080, padX = 56, innerW = W - padX * 2, heroH = 318, stageTop = heroH + 26, stageH = 332;
  const duelCardTop = stageTop + stageH + 22, duelCardH = 204 + (hasNote ? 54 : 0), footerY = duelCardTop + duelCardH + 46, H = footerY + 42;
  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  drawEditorialCanvasShell(ctx, W, H, heroH, { isDark: sh.isDark, accent1: '#1D4ED8', accent2: '#F59E0B' });
  ctx.save(); ctx.globalAlpha = 0.24; ctx.translate(W - padX - 66, 122); ctx.rotate(Math.PI / 4);
  drawPortugueseAzulejoTile(ctx, 0, 0, 68, { fill: '#2563EB', hi: '#93C5FD', deep: '#0F1F5C', motif: '#FEF08A', pattern: 'sun' }); ctx.restore();

  ctx.save(); ctx.textBaseline = 'middle';
  ctx.beginPath(); ctx.arc(padX + 4.5, 44, 4.2, 0, Math.PI * 2); ctx.fillStyle = '#38BDF8'; ctx.fill();
  ctx.font = '800 13px "IBM Plex Mono", monospace'; ctx.fillStyle = '#BAE6FD';
  ctx.fillText(`PALACIO DE SINTRA · AZUL DUEL · ${dStr.toUpperCase()}${match.duration ? ` · ${match.duration}M` : ''}`, padX + 18, 44);
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(padX, 66, innerW, 1);

  canvasRoundRect(ctx, padX, 86, 74, 74, 18);
  const ig = ctx.createLinearGradient(padX, 86, padX + 74, 160);
  ig.addColorStop(0, '#1D4ED8'); ig.addColorStop(1, '#111C45');
  ctx.fillStyle = ig; ctx.fill(); ctx.strokeStyle = 'rgba(147,197,253,0.48)'; ctx.lineWidth = 1.5; ctx.stroke();
  if (iconWhiteImg) canvasSafeDrawImage(ctx, iconWhiteImg, padX + 14, 100, 46, 46);

  ctx.save();
  ctx.font = `700 46px ${SHARE_FONT_CLAIM}`; ctx.fillStyle = '#FFFFFF';
  ctx.fillText('Azul Duel', padX + 94, 126);
  ctx.font = '600 15px "IBM Plex Mono", monospace'; ctx.fillStyle = 'rgba(226,232,240,0.78)';
  ctx.fillText(canvasTruncateText(ctx, `Maestro Artesano · ${winner.name}`, innerW - 260), padX + 94, 154);
  ctx.restore();

  const wHasSc = winner.score !== null && winner.score !== undefined && winner.score !== '';
  const rHasSc = rival && rival.score !== null && rival.score !== undefined && rival.score !== '';
  const scoreSummary = (wHasSc && rHasSc) ? `${winner.score} – ${rival.score}` : (wHasSc ? `${winner.score} pts` : '5 rondas');

  drawThemedCoopHeroKpis(ctx, padX, 186, innerW, [
    { label: 'MAESTRO', val: winner.name, sub: isTie ? 'Empate' : 'Cúpula de Sintra', col: '#FDE68A' },
    { label: 'MARCADOR', val: scoreSummary, sub: 'Día y Noche', col: '#93C5FD' },
    { label: 'DURACIÓN', val: match.duration ? `${match.duration}m` : '5 rondas', sub: 'Duelo a 2', col: '#6EE7B7' },
  ]);

  drawAzulSintraCelestialDomeStage(ctx, padX, stageTop, innerW, stageH);

  drawThemedCoopCardBox(ctx, padX, duelCardTop, innerW, duelCardH, 20, sh);
  ctx.save(); ctx.font = '800 13px "IBM Plex Mono", monospace'; ctx.fillStyle = sh.inkMuted;
  ctx.fillText('ARTESANOS DE SINTRA', padX + 26, duelCardTop + 34);
  ctx.textAlign = 'right'; ctx.fillText('NOTA EN MESA · S⁺–F', padX + innerW - 26, duelCardTop + 34);
  ctx.restore();

  const rows = [
    { pl: winner, pPerf: wPerf, isWin: true },
    ...(rival ? [{ pl: rival, pPerf: rPerf, isWin: isTie }] : []),
  ];
  rows.forEach((rw, idx) => {
    const ry = duelCardTop + 52 + idx * 70, rx = padX + 24, rwW = innerW - 48;
    const prof = getPlayerProfile(rw.pl.name);
    const pCol = sh.isDark ? getPlayerColorOnDark(rw.pl.name) : prof.color;
    const hasSc = rw.pl.score !== null && rw.pl.score !== undefined && rw.pl.score !== '';
    canvasRoundRect(ctx, rx, ry, rwW, 60, 14);
    ctx.fillStyle = rw.isWin ? (sh.isDark ? 'rgba(251,191,36,0.10)' : '#FDF8EC') : sh.cardBgSoft; ctx.fill();
    ctx.strokeStyle = rw.isWin ? (sh.isDark ? 'rgba(251,191,36,0.34)' : 'rgba(217,119,6,0.28)') : sh.cardStroke; ctx.lineWidth = 1.2; ctx.stroke();

    ctx.save(); ctx.translate(rx + 34, ry + 30); ctx.rotate(Math.PI / 4);
    drawPortugueseAzulejoTile(ctx, 0, 0, 30, { fill: prof.color, hi: '#FFFFFF', deep: '#0F172A', motif: rw.isWin ? '#FEF08A' : '#FFFFFF', pattern: rw.isWin ? 'sun' : 'star' });
    ctx.restore();

    ctx.save();
    ctx.font = `700 22px ${SHARE_FONT_CLAIM}`; ctx.fillStyle = sh.inkStrong; ctx.fillText(rw.pl.name, rx + 68, ry + 26);
    if (rw.isWin) canvasDrawRoundedStar(ctx, rx + 68 + ctx.measureText(rw.pl.name).width + 12, ry + 19, 12.5, '#F59E0B');
    ctx.restore();

    canvasDrawPlayerScoreBar(ctx, rx + 68, ry + 39, Math.max(240, rwW - 260), 6, {
      barPct: rw.pPerf?.barPct ?? (rw.isWin ? 1 : 0.6), isNegative: Boolean(rw.pPerf?.isNegative), playerColor: pCol,
      pal: { isLight: !sh.isDark, barTrack: sh.isDark ? 'rgba(255,255,255,0.09)' : 'rgba(20,23,22,0.08)' },
    });
    if (hasSc) {
      ctx.save(); ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.font = rw.isWin ? '800 26px "IBM Plex Mono", monospace' : '700 23px "IBM Plex Mono", monospace';
      ctx.fillStyle = rw.isWin ? sh.emText : sh.inkStrong;
      ctx.fillText(String(rw.pl.score), rx + rwW - 80, ry + (rw.pPerf?.marginTxt ? 23 : 30));
      if (rw.pPerf?.marginTxt) {
        ctx.font = '700 12px "IBM Plex Mono", monospace'; ctx.fillStyle = rw.isWin ? sh.emText : sh.inkMuted;
        ctx.fillText(String(rw.pPerf.marginTxt).replace(/\s*pts$/i, ''), rx + rwW - 80, ry + 43);
      }
      ctx.restore();
    }
    if (rw.pPerf?.grade) canvasDrawSwissGrade(ctx, rx + rwW - 14, ry + 30, rw.pPerf.grade, { fontSize: 24, barH: 25, barW: 4, isLight: !sh.isDark });
  });

  if (hasNote) {
    const ny = duelCardTop + 196;
    ctx.fillStyle = sh.rule; ctx.fillRect(padX + 24, ny, innerW - 48, 1.2);
    ctx.save(); ctx.font = `italic 500 16px ${SHARE_FONT_CLAIM}`; ctx.fillStyle = sh.inkBody;
    ctx.fillText(canvasTruncateText(ctx, `“${match.notes.trim()}”`, innerW - 48), padX + 24, ny + 32);
    ctx.restore();
  }

  drawEditorialBrandFooter(ctx, W, footerY, `Azul Duel · ${dStr}`, sh.isDark, false);
  return canvas;
}

// =========================================================================
// 1G. FLAMECRAFT — LÁMINA ILUSTRADA OFICIAL DE LA ALDEA + HUELLA & HUEVO
//     · Aldea:     Pergamino ilustrado 2K (assets/flamecraft/aldea-base.webp),
//                  tipografía fairytale Berkshire Swash, tarjetas tematizadas
//                  (Guardián dorado con Huella de Dragón | Artesano verde-azulado
//                  con Sello de Huevo de Dragón) y retrato exacto del dragón
//                  según el color de ficha elegido en Registrar.
//     · Editorial: Claro y Oscuro con galería de los 6 dragones ilustrados.
// =========================================================================

// Cajas normalizadas (0..1) de los 6 dragones ilustrados en assets/flamecraft/aldea-base.webp
const FLAMECRAFT_DRAGON_CROPS = [
  { id: 'potion',  name: 'Potion',  token: 'Morado',      col: '#7E22CE', hi: '#C084FC', soft: '#F3E8FF', box: [0.1356, 0.2437, 0.1775, 0.1507] },
  { id: 'crystal', name: 'Crystal', token: 'Celeste',     col: '#0369A1', hi: '#38BDF8', soft: '#E0F2FE', box: [0.6861, 0.2437, 0.1849, 0.1507] },
  { id: 'plant',   name: 'Plant',   token: 'Verde',       col: '#15803D', hi: '#4ADE80', soft: '#DCFCE7', box: [0.0524, 0.4174, 0.2066, 0.1537] },
  { id: 'iron',    name: 'Iron',    token: 'Azul oscuro', col: '#334155', hi: '#94A3B8', soft: '#E2E8F0', box: [0.7531, 0.4125, 0.1975, 0.1584] },
  { id: 'bread',   name: 'Bread',   token: 'Naranja',     col: '#C2410C', hi: '#F59E0B', soft: '#FEF3C7', box: [0.1219, 0.5979, 0.1547, 0.1502] },
  { id: 'meat',    name: 'Meat',    token: 'Rojo',        col: '#B91C1C', hi: '#F87171', soft: '#FFE4E6', box: [0.6815, 0.5979, 0.2106, 0.1502] },
];

// Resuelve qué dragón corresponde a cada jugador según el color de ficha elegido en Registrar
function resolveFlamecraftPlayerDragons(players) {
  const tagToId = {
    rojo: 'meat', carne: 'meat',
    naranja: 'bread', amarillo: 'bread', pan: 'bread',
    verde: 'plant', planta: 'plant',
    celeste: 'crystal', 'azul claro': 'crystal', turquesa: 'crystal', cristal: 'crystal',
    morado: 'potion', lila: 'potion', violeta: 'potion', pocion: 'potion',
    'azul oscuro': 'iron', azul: 'iron', gris: 'iron', negro: 'iron', hierro: 'iron',
  };
  const fallbackOrder = ['bread', 'potion', 'crystal', 'plant', 'iron', 'meat'];
  const assigned = players.map((pl) => {
    const nk = normName(pl?.tag || '');
    const id = tagToId[nk] || '';
    return id ? (FLAMECRAFT_DRAGON_CROPS.find((d) => d.id === id) || null) : null;
  });
  const used = new Set(assigned.filter(Boolean).map((d) => d.id));
  return assigned.map((d) => {
    if (d) return d;
    const nextId = fallbackOrder.find((fid) => !used.has(fid)) || fallbackOrder[0];
    used.add(nextId);
    return FLAMECRAFT_DRAGON_CROPS.find((c) => c.id === nextId) || FLAMECRAFT_DRAGON_CROPS[0];
  });
}

// Corazón dorado de Reputación de Flamecraft
function canvasDrawReputationHeart(ctx, cx, cy, r = 14, { fill0 = '#FEF08A', fill1 = '#F59E0B', stroke = '#92400E' } = {}) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = r / 14;
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, 11);
  ctx.bezierCurveTo(-14, 3, -15, -8, -7, -11);
  ctx.bezierCurveTo(-3, -12.5, 0, -9, 0, -6);
  ctx.bezierCurveTo(0, -9, 3, -12.5, 7, -11);
  ctx.bezierCurveTo(15, -8, 14, 3, 0, 11);
  ctx.closePath();
  const hg = ctx.createRadialGradient(-3, -5, 1, 0, 0, 15);
  hg.addColorStop(0, fill0); hg.addColorStop(0.55, fill1); hg.addColorStop(1, stroke);
  ctx.fillStyle = hg; ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = 1.3; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-4.5, -5.5, 2.4, 1.3, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.72)'; ctx.fill();
  ctx.restore();
}

// Medallón circular con el retrato real recortado del dragón asignado al jugador
function drawFlamecraftDragonPortraitMedallion(ctx, baseImg, dragonMeta, cx, cy, r, { isWinner = false, isDark = false } = {}) {
  ctx.save();
  // Halo suave en el color de la ficha del jugador
  if (dragonMeta?.col) {
    const halo = ctx.createRadialGradient(cx, cy, r * 0.72, cx, cy, r * 1.24);
    halo.addColorStop(0, dragonMeta.col + (isWinner ? '38' : '24'));
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(cx, cy, r * 1.24, 0, Math.PI * 2); ctx.fill();
  }

  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = isDark ? '#F7EFE0' : '#FFFDF6';
  ctx.fill();
  ctx.save();
  ctx.clip();
  if (baseImg && dragonMeta?.box) {
    const iw = baseImg.naturalWidth || baseImg.width;
    const ih = baseImg.naturalHeight || baseImg.height;
    const [nx, ny, nw, nh] = dragonMeta.box;
    const sx = nx * iw, sy = ny * ih, sw = nw * iw, sh = nh * ih;
    const ar = sw / Math.max(1, sh);
    const pad = r * 1.94;
    let dw = pad, dh = pad;
    if (ar > 1) dh = pad / ar; else dw = pad * ar;
    canvasSafeDrawImageCrop(ctx, baseImg, sx, sy, sw, sh, cx - dw / 2, cy - dh / 2, dw, dh);
  } else {
    canvasDrawReputationHeart(ctx, cx, cy, r * 0.55);
  }
  ctx.restore();

  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = isWinner ? '#C48120' : (dragonMeta?.col || '#5E8494');
  ctx.lineWidth = isWinner ? 2.8 : 2.1;
  ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r - 3, 0, Math.PI * 2);
  ctx.strokeStyle = isWinner ? 'rgba(254,240,138,0.72)' : 'rgba(255,255,255,0.62)';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.restore();
}

// =========================================================================
// SELLO 1 (GANADOR): HUELLA DE PATA DE DRAGÓN EN TINTA BRASA ENVEJECIDA
// =========================================================================
function canvasDrawDragonPawStamp(ctx, cx, cy, { size = 66, angleDeg = -13, color = '#B8381E', seedKey = 'paw', alpha = 0.92, withRing = true } = {}) {
  const offSz = Math.ceil(size * 1.56);
  const dpr = 2;
  const off = document.createElement('canvas');
  off.width = Math.round(offSz * dpr);
  off.height = Math.round(offSz * dpr);
  const sctx = off.getContext('2d');
  sctx.scale(dpr, dpr);

  const u = size / 100;
  sctx.save();
  sctx.translate(offSz / 2, offSz / 2);
  sctx.fillStyle = color;
  sctx.strokeStyle = color;
  sctx.lineCap = 'round';
  sctx.lineJoin = 'round';

  // Aro artesanal opcional enmarcando la huella como sello real del gremio
  if (withRing) {
    sctx.beginPath(); sctx.arc(0, 0, 56 * u, 0, Math.PI * 2);
    sctx.lineWidth = 2.6 * u; sctx.stroke();
    sctx.beginPath(); sctx.arc(0, 0, 50 * u, 0, Math.PI * 2);
    sctx.lineWidth = 1.1 * u; sctx.setLineDash([4 * u, 3.5 * u]); sctx.stroke(); sctx.setLineDash([]);
  }

  // Escala interna de la pata para que encaje perfecta dentro del aro
  const ps = withRing ? 0.78 : 1.0;
  sctx.scale(ps, ps);
  sctx.translate(0, 6 * u);

  // 1) Almohadilla central de la pata de dragón
  sctx.beginPath();
  sctx.moveTo(0, -4 * u);
  sctx.bezierCurveTo(16 * u, -4 * u, 25 * u, 9 * u, 21 * u, 24 * u);
  sctx.bezierCurveTo(17 * u, 36 * u, 7 * u, 34 * u, 0, 29 * u);
  sctx.bezierCurveTo(-7 * u, 34 * u, -17 * u, 36 * u, -21 * u, 24 * u);
  sctx.bezierCurveTo(-25 * u, 9 * u, -16 * u, -4 * u, 0, -4 * u);
  sctx.closePath();
  sctx.fill();

  // Llamita hueca grabada en el centro de la almohadilla
  sctx.save();
  sctx.globalCompositeOperation = 'destination-out';
  sctx.beginPath();
  sctx.moveTo(0, 21 * u);
  sctx.bezierCurveTo(-7 * u, 16 * u, -7 * u, 8 * u, 0, 3 * u);
  sctx.bezierCurveTo(7 * u, 8 * u, 7 * u, 16 * u, 0, 21 * u);
  sctx.closePath();
  sctx.fill();
  sctx.restore();

  // 2) Tres dedos de dragón con garras afiladas
  const toes = [
    { x: -27 * u, y: -15 * u, rx: 8.6 * u, ry: 14.5 * u, rot: -0.44, clawH: 15 * u },
    { x: 0,       y: -25 * u, rx: 9.4 * u, ry: 16.5 * u, rot: 0,     clawH: 17 * u },
    { x: 27 * u,  y: -15 * u, rx: 8.6 * u, ry: 14.5 * u, rot: 0.44,  clawH: 15 * u },
  ];
  toes.forEach((t) => {
    sctx.save();
    sctx.translate(t.x, t.y);
    sctx.rotate(t.rot);
    sctx.beginPath(); sctx.ellipse(0, 0, t.rx, t.ry, 0, 0, Math.PI * 2); sctx.fill();
    sctx.beginPath();
    sctx.moveTo(-t.rx * 0.52, -t.ry - 2.5 * u);
    sctx.quadraticCurveTo(0, -t.ry - t.clawH * 1.25, 0, -t.ry - t.clawH);
    sctx.quadraticCurveTo(t.rx * 0.25, -t.ry - t.clawH * 0.55, t.rx * 0.52, -t.ry - 2.5 * u);
    sctx.quadraticCurveTo(0, -t.ry - 5 * u, -t.rx * 0.52, -t.ry - 2.5 * u);
    sctx.closePath();
    sctx.fill();
    sctx.restore();
  });

  // 3) Espolón trasero característico
  sctx.save();
  sctx.translate(29 * u, 28 * u);
  sctx.rotate(1.12);
  sctx.beginPath(); sctx.ellipse(0, 0, 5.2 * u, 8.2 * u, 0, 0, Math.PI * 2); sctx.fill();
  sctx.beginPath(); sctx.moveTo(-2.8 * u, -9.5 * u); sctx.lineTo(0, -17.5 * u); sctx.lineTo(2.8 * u, -9.5 * u); sctx.closePath(); sctx.fill();
  sctx.restore();

  sctx.restore();

  let hSeed = 77321;
  const sStr = String(seedKey || 'paw');
  for (let i = 0; i < sStr.length; i++) {
    hSeed = (Math.imul(hSeed ^ sStr.charCodeAt(i), 16777619)) >>> 0;
  }
  if (typeof applyInkStampDistress === 'function') {
    applyInkStampDistress(sctx, offSz, offSz, hSeed, { intensity: 0.84 });
  }

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((angleDeg * Math.PI) / 180);
  ctx.globalAlpha = alpha;
  ctx.drawImage(off, -offSz / 2, -offSz / 2, offSz, offSz);
  ctx.restore();
}

// =========================================================================
// SELLO 2 (ARTESANOS / RIVALES): SELLO DE HUEVO DE DRAGÓN CON CHISPA DE ALDEA
// =========================================================================
function canvasDrawDragonEggStamp(ctx, cx, cy, { size = 64, angleDeg = 10, color = '#3C6978', seedKey = 'egg', alpha = 0.88 } = {}) {
  const offSz = Math.ceil(size * 1.56);
  const dpr = 2;
  const off = document.createElement('canvas');
  off.width = Math.round(offSz * dpr);
  off.height = Math.round(offSz * dpr);
  const sctx = off.getContext('2d');
  sctx.scale(dpr, dpr);

  const u = size / 100;
  sctx.save();
  sctx.translate(offSz / 2, offSz / 2);
  sctx.fillStyle = color;
  sctx.strokeStyle = color;
  sctx.lineCap = 'round';
  sctx.lineJoin = 'round';

  // Aro artesanal doble del sello de aprendiz
  sctx.beginPath(); sctx.arc(0, 0, 56 * u, 0, Math.PI * 2);
  sctx.lineWidth = 2.4 * u; sctx.stroke();
  sctx.beginPath(); sctx.arc(0, 0, 50 * u, 0, Math.PI * 2);
  sctx.lineWidth = 1.0 * u; sctx.setLineDash([3.5 * u, 3.5 * u]); sctx.stroke(); sctx.setLineDash([]);

  // Silueta orgánica de Huevo de Dragón en el centro
  sctx.beginPath();
  sctx.moveTo(0, -32 * u);
  sctx.bezierCurveTo(22 * u, -30 * u, 31 * u, 2 * u, 25 * u, 22 * u);
  sctx.bezierCurveTo(19 * u, 37 * u, -19 * u, 37 * u, -25 * u, 22 * u);
  sctx.bezierCurveTo(-31 * u, 2 * u, -22 * u, -30 * u, 0, -32 * u);
  sctx.closePath();
  sctx.fill();

  // Escamas de dragón y grieta mágica talladas en negativo dentro del huevo
  sctx.save();
  sctx.globalCompositeOperation = 'destination-out';
  // Grieta en zigzag en la mitad superior (¡a punto de nacer!)
  sctx.lineWidth = 3.2 * u;
  sctx.beginPath();
  sctx.moveTo(-18 * u, -4 * u);
  sctx.lineTo(-9 * u, -11 * u);
  sctx.lineTo(-1 * u, -3 * u);
  sctx.lineTo(8 * u, -12 * u);
  sctx.lineTo(18 * u, -5 * u);
  sctx.stroke();
  // 3 escamitas en arco en la mitad inferior del huevo
  sctx.lineWidth = 2.4 * u;
  [[-11, 12], [0, 15], [11, 12], [-6, 23], [6, 23]].forEach(([sx, sy]) => {
    sctx.beginPath(); sctx.arc(sx * u, sy * u, 5.5 * u, 0.1 * Math.PI, 0.9 * Math.PI); sctx.stroke();
  });
  sctx.restore();

  // 3 estrellitas / chispas alrededor de la punta del huevo
  [[-28, -26, 7], [28, -24, 6.5], [0, -40, 5.5]].forEach(([sx, sy, sr]) => {
    const r = sr * u;
    sctx.beginPath();
    sctx.moveTo(sx * u, sy * u - r);
    sctx.quadraticCurveTo(sx * u, sy * u, sx * u + r, sy * u);
    sctx.quadraticCurveTo(sx * u, sy * u, sx * u, sy * u + r);
    sctx.quadraticCurveTo(sx * u, sy * u, sx * u - r, sy * u);
    sctx.quadraticCurveTo(sx * u, sy * u, sx * u, sy * u - r);
    sctx.fill();
  });

  sctx.restore();

  let hSeed = 51903;
  const sStr = String(seedKey || 'egg');
  for (let i = 0; i < sStr.length; i++) {
    hSeed = (Math.imul(hSeed ^ sStr.charCodeAt(i), 16777619)) >>> 0;
  }
  if (typeof applyInkStampDistress === 'function') {
    applyInkStampDistress(sctx, offSz, offSz, hSeed, { intensity: 0.84 });
  }

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((angleDeg * Math.PI) / 180);
  ctx.globalAlpha = alpha;
  ctx.drawImage(off, -offSz / 2, -offSz / 2, offSz, offSz);
  ctx.restore();
}

// Mini-iconos esculpidos de Flamecraft en el mismo estilo ilustrado que el Corazón Dorado
function canvasDrawFlamecraftMiniCoin(ctx, cx, cy, r = 9) {
  ctx.save();
  ctx.translate(cx, cy);
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
  g.addColorStop(0, '#FEF9C3'); g.addColorStop(0.55, '#F59E0B'); g.addColorStop(1, '#92400E');
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = '#78350F'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,251,235,0.72)'; ctx.lineWidth = 0.9; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -r * 0.34); ctx.lineTo(r * 0.24, 0); ctx.lineTo(0, r * 0.34); ctx.lineTo(-r * 0.24, 0); ctx.closePath();
  ctx.fillStyle = '#FFFBEB'; ctx.fill();
  ctx.restore();
}

function canvasDrawFlamecraftMiniMoon(ctx, cx, cy, r = 9.2) {
  ctx.save();
  ctx.translate(cx, cy);
  const g = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.1, 0, 0, r);
  g.addColorStop(0, '#EFF6FF'); g.addColorStop(0.55, '#93C5FD'); g.addColorStop(1, '#1E3A8A');
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = '#1E3A8A'; ctx.lineWidth = 1.15; ctx.stroke();
  ctx.beginPath(); ctx.arc(r * 0.38, -r * 0.18, r * 0.66, 0, Math.PI * 2);
  ctx.fillStyle = '#334E7A'; ctx.fill();
  ctx.beginPath(); ctx.arc(r * 0.36, -r * 0.12, r * 0.18, 0, Math.PI * 2);
  ctx.fillStyle = '#FEF08A'; ctx.fill();
  ctx.restore();
}

function canvasDrawFlamecraftMiniResource(ctx, cx, cy, r = 9) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, -r); ctx.lineTo(r * 0.85, -r * 0.22); ctx.lineTo(r * 0.56, r * 0.88);
  ctx.lineTo(-r * 0.56, r * 0.88); ctx.lineTo(-r * 0.85, -r * 0.22); ctx.closePath();
  const g = ctx.createRadialGradient(-r * 0.25, -r * 0.35, r * 0.1, 0, 0, r);
  g.addColorStop(0, '#D1FAE5'); g.addColorStop(0.55, '#10B981'); g.addColorStop(1, '#065F46');
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = '#064E3B'; ctx.lineWidth = 1.15; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-r * 0.22, -r * 0.36, r * 0.22, r * 0.12, -0.4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.72)'; ctx.fill();
  ctx.restore();
}

// Extrae las métricas individuales (Reputación, Monedas, Dragones Luna / Recursos) de CADA jugador
function extractFlamecraftPlayerMetrics(match, playerName) {
  const bd = Array.isArray(match?.meta?.breakdown) ? match.meta.breakdown : [];
  if (bd.length === 0) return [];
  const pk = normName(playerName);
  const entry = bd.find((b) => normName(b?.jugador) === pk);
  if (!entry || !Array.isArray(entry.items)) return [];
  const out = [];
  entry.items.forEach((it) => {
    if (!it || !it.l) return;
    const lbl = String(it.l);
    const val = String(it.v ?? 0);
    if (/reput/i.test(lbl)) out.push({ kind: 'heart', val });
    else if (/moned|oro/i.test(lbl)) out.push({ kind: 'coin', val });
    else if (/luna|select/i.test(lbl)) out.push({ kind: 'moon', val });
    else out.push({ kind: 'resource', val });
  });
  return out.slice(0, 4);
}

// Extrae Reputación, Monedas y Dragones Luna del desglose del ganador (si se usó calculadora)
function extractFlamecraftScrollTriplet(match, winner, players, wPerf) {
  const bd = Array.isArray(match?.meta?.breakdown) ? match.meta.breakdown : [];
  const wk = normName(winner?.name);
  const entry = bd.find((b) => normName(b?.jugador) === wk) || bd[0] || null;
  const items = Array.isArray(entry?.items) ? entry.items : [];

  if (items.length > 0) {
    const findItem = (re) => items.find((it) => it && re.test(String(it.l || '')));
    const rep = findItem(/reput/i);
    const coins = findItem(/moned|oro/i);
    const moon = findItem(/luna|select/i);
    if (rep || coins || moon) {
      return [
        rep ? `Reputación: ${rep.v}` : `Total: ${winner.score ?? '—'}`,
        coins ? `Monedas: ${coins.v}` : 'Monedas: 0',
        moon ? `Dragones Luna: ${moon.v}` : 'Dragones Luna: 0',
      ];
    }
    return [
      items[0] ? `${items[0].l}: ${items[0].v}` : '',
      items[1] ? `${items[1].l}: ${items[1].v}` : '',
      items[2] ? `${items[2].l}: ${items[2].v}` : '',
    ];
  }

  const wSc = winner?.score !== null && winner?.score !== undefined && winner?.score !== '' ? `${winner.score} pts` : '—';
  const marginStr = wPerf?.marginTxt ? `Margen: ${wPerf.marginTxt}` : `${players.length} ${players.length === 1 ? 'artesano' : 'artesanos'}`;
  const durStr = match.duration ? `Duración: ${match.duration}m` : (players.length <= 1 ? 'Modo Solitario' : `${players.length} jugadores`);
  return [`Total: ${wSc}`, marginStr, durStr];
}

// Filigrana artesanal en las 4 esquinas de las tarjetas de jugador de Flamecraft
function drawFlamecraftCardCornerOrnament(ctx, x, y, w, h, { isWinner = false } = {}) {
  const col = isWinner ? '#B97820' : '#5F8796';
  const accent = isWinner ? '#E6B24A' : '#8EB0BD';
  const corners = [[x + 11, y + 11, 1, 1], [x + w - 11, y + 11, -1, 1], [x + 11, y + h - 11, 1, -1], [x + w - 11, y + h - 11, -1, -1]];
  corners.forEach(([cx, cy, sx, sy]) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sx, sy);
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 16); ctx.quadraticCurveTo(0, 0, 16, 0);
    ctx.moveTo(3, 10); ctx.quadraticCurveTo(3, 3, 10, 3);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(4.5, 4.5, 1.8, 0, Math.PI * 2);
    ctx.fillStyle = accent; ctx.fill();
    ctx.restore();
  });
}

// Tarjeta de jugador tematizada Storybook (Nombre + Corazón centrados arriba | Reputación/Monedas/Luna abajo | Sello centrado!)
function drawFlamecraftStorybookPlayerCard(ctx, baseImg, pl, pPerf, dragonMeta, x, y, w, h, {
  isWinner = false, rankNum = 1, showRank = false, seedKey = 'fc', metrics = [],
} = {}) {
  const hasSc = pl.score !== null && pl.score !== undefined && pl.score !== '';
  const borderOut = isWinner ? '#C28226' : '#6A91A1';
  const borderIn = isWinner ? 'rgba(194,130,38,0.44)' : 'rgba(106,145,161,0.40)';

  // 1) Cuerpo de tarjeta en pergamino acuarela cálido (Ganador) o bruma aguamarina-pizarra (Artesano)
  ctx.save();
  ctx.shadowColor = isWinner ? 'rgba(146,84,22,0.20)' : 'rgba(46,74,88,0.13)';
  ctx.shadowBlur = isWinner ? 18 : 12;
  ctx.shadowOffsetY = 5;
  canvasRoundRect(ctx, x, y, w, h, 16);
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  if (isWinner) {
    bg.addColorStop(0, '#FFFDF5');
    bg.addColorStop(0.55, '#FDF1D2');
    bg.addColorStop(1, '#F6DFB0');
  } else {
    bg.addColorStop(0, '#F7FAFA');
    bg.addColorStop(0.55, '#ECF3F3');
    bg.addColorStop(1, '#DFEAEA');
  }
  ctx.fillStyle = bg; ctx.fill();
  ctx.restore();

  if (isWinner) {
    ctx.save();
    canvasRoundRect(ctx, x, y, w, h, 16); ctx.clip();
    const glow = ctx.createRadialGradient(x + w * 0.42, y + 12, 8, x + w * 0.42, y + h * 0.5, w * 0.58);
    glow.addColorStop(0, 'rgba(254,240,138,0.42)');
    glow.addColorStop(1, 'rgba(254,240,138,0)');
    ctx.fillStyle = glow; ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  // Marco doble artesanal + filigranas en las 4 esquinas
  canvasRoundRect(ctx, x, y, w, h, 16);
  ctx.strokeStyle = borderOut; ctx.lineWidth = isWinner ? 2.4 : 1.7; ctx.stroke();
  canvasRoundRect(ctx, x + 5, y + 5, w - 10, h - 10, 12);
  ctx.strokeStyle = borderIn; ctx.lineWidth = 1.0; ctx.stroke();
  drawFlamecraftCardCornerOrnament(ctx, x, y, w, h, { isWinner });

  // 2) Cinta plegada superior centrada con extremos en cola de golondrina
  const ribTxt = isWinner ? '★ GUARDIÁN DE LAS LLAMAS ★' : 'ARTESANO DE LA ALDEA';
  ctx.save();
  ctx.font = '800 10px "IBM Plex Mono", monospace';
  const rW = Math.min(w - 64, Math.ceil(ctx.measureText(ribTxt).width) + 32);
  const rH = 22;
  const rX = x + w / 2 - rW / 2, rY = y - 6;
  const tailCol = isWinner ? '#D3A657' : '#A6C0CC';
  [[-1, rX], [1, rX + rW]].forEach(([dir, ex]) => {
    ctx.beginPath();
    ctx.moveTo(ex, rY + 4);
    ctx.lineTo(ex + dir * 13, rY + 4);
    ctx.lineTo(ex + dir * 8, rY + rH / 2 + 2);
    ctx.lineTo(ex + dir * 13, rY + rH);
    ctx.lineTo(ex, rY + rH);
    ctx.closePath();
    ctx.fillStyle = tailCol; ctx.fill();
    ctx.strokeStyle = borderOut; ctx.lineWidth = 1; ctx.stroke();
  });
  canvasRoundRect(ctx, rX, rY, rW, rH, 5);
  const ribG = ctx.createLinearGradient(rX, rY, rX, rY + rH);
  if (isWinner) { ribG.addColorStop(0, '#F7E2AF'); ribG.addColorStop(1, '#DFB465'); }
  else { ribG.addColorStop(0, '#DCEAEF'); ribG.addColorStop(1, '#BDDAE3'); }
  ctx.fillStyle = ribG; ctx.fill();
  ctx.strokeStyle = borderOut; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = isWinner ? '#5B310B' : '#294957';
  ctx.fillText(ribTxt, x + w / 2, rY + rH / 2 + 0.5);
  ctx.restore();

  // Centro óptico exacto del interior de la tarjeta (retrato y sello centrados sin caer abajo!)
  const bodyMidY = y + h * 0.535;
  const avR = h >= 118 ? 35 : 27;
  const avX = x + (showRank ? 80 : 54);
  const stampSlotW = h >= 118 ? 98 : 84;
  const dividerX = x + w - stampSlotW;

  if (showRank) {
    ctx.save(); ctx.textBaseline = 'middle';
    ctx.font = '800 13.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = isWinner ? '#A6631B' : '#587482';
    ctx.fillText(`#${rankNum}`, x + 18, bodyMidY);
    ctx.restore();
  }

  // 3) Medallón con retrato real del dragón del color elegido
  drawFlamecraftDragonPortraitMedallion(ctx, baseImg, dragonMeta, avX, bodyMidY, avR, { isWinner, isDark: false });

  // 4) ZONA CENTRAL EQUILIBRADA:
  //    · Fila 1 centrada: Nombre en Berkshire Swash + Corazón esculpido y puntuación justo al lado!
  //    · Fila 2 centrada: Desglose propio del jugador (Reputación · Monedas · Dragones Luna / Recursos) con mini-iconos!
  const midLeft = avX + avR + 10;
  const midRight = dividerX - 8;
  const midW = Math.max(120, midRight - midLeft);
  const midCx = (midLeft + midRight) / 2;
  const hasMetrics = Array.isArray(metrics) && metrics.length > 0;
  const row1Y = (hasMetrics || (hasSc && pPerf?.marginTxt)) ? (bodyMidY - (h >= 118 ? 14 : 10)) : (bodyMidY + 3);

  ctx.save();
  let nameSz = h >= 118 ? 35 : 26;
  const scStr = hasSc ? String(pl.score) : '';
  const scFontPx = h >= 118 ? 24 : 19;
  ctx.font = `800 ${scFontPx}px ${SHARE_FONT_STORY_UI}`;
  const scNumW = hasSc ? ctx.measureText(scStr).width : 0;
  const heartBlockW = hasSc ? (27 + scNumW) : 0;
  const gapNameScore = hasSc ? 14 : 0;

  while (nameSz > 18) {
    ctx.font = `700 ${nameSz}px ${SHARE_FONT_FLAMECRAFT}`;
    if (ctx.measureText(pl.name).width + gapNameScore + heartBlockW <= midW - 8) break;
    nameSz -= 2;
  }
  ctx.font = `700 ${nameSz}px ${SHARE_FONT_FLAMECRAFT}`;
  const nameW = ctx.measureText(pl.name).width;
  const totalRow1W = nameW + gapNameScore + heartBlockW;
  const startX1 = midCx - totalRow1W / 2;

  ctx.textAlign = 'left';
  ctx.fillStyle = isWinner ? '#4F1E0A' : '#213B47';
  canvasFillTextOpticalCenter(ctx, pl.name, startX1, row1Y);

  if (hasSc) {
    const hCx = startX1 + nameW + gapNameScore + 11;
    canvasDrawReputationHeart(ctx, hCx, row1Y + 0.5, h >= 118 ? 11.5 : 9.5, isWinner
      ? { fill0: '#FEF9C3', fill1: '#F59E0B', stroke: '#92400E' }
      : { fill0: '#E0F2FE', fill1: '#5E8CA0', stroke: '#2F4F5E' });
    ctx.font = `800 ${scFontPx}px ${SHARE_FONT_STORY_UI}`;
    ctx.fillStyle = isWinner ? '#B45309' : '#255E75';
    canvasFillTextOpticalCenter(ctx, scStr, hCx + 16, row1Y);
  }
  ctx.restore();

  // Fila 2 centrada: Mini-iconos esculpidos + dígitos nítidos en Fraunces 800 con color acorde a cada icono!
  const row2Y = bodyMidY + (h >= 118 ? 24 : 18);
  if (hasMetrics) {
    ctx.save();
    ctx.strokeStyle = isWinner ? 'rgba(194,130,38,0.22)' : 'rgba(106,145,161,0.24)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(midLeft + 14, bodyMidY + 6); ctx.lineTo(midRight - 14, bodyMidY + 6); ctx.stroke();
    ctx.restore();

    ctx.save();
    const itemFontPx = h >= 118 ? 16 : 13.5;
    const iconR = h >= 118 ? 8.5 : 7.2;
    const iconTxtGap = 6;
    ctx.textAlign = 'left';
    ctx.font = `800 ${itemFontPx}px ${SHARE_FONT_STORY_UI}`;
    const gapBetween = metrics.length >= 4 ? 10 : 18;
    const itemWidths = metrics.map((m) => (iconR * 2 + iconTxtGap + ctx.measureText(m.val).width));
    const totW = itemWidths.reduce((a, b) => a + b, 0) + (metrics.length - 1) * gapBetween;
    let mx = midCx - totW / 2;

    metrics.forEach((m, idx) => {
      const icx = mx + iconR;
      let valCol = '#6E3A14';
      if (m.kind === 'heart') {
        canvasDrawReputationHeart(ctx, icx, row2Y + 0.8, iconR, { fill0: '#FECDD3', fill1: '#E11D48', stroke: '#881337' });
        valCol = '#BE123C';
      } else if (m.kind === 'coin') {
        canvasDrawFlamecraftMiniCoin(ctx, icx, row2Y, iconR);
        valCol = '#B45309';
      } else if (m.kind === 'moon') {
        canvasDrawFlamecraftMiniMoon(ctx, icx, row2Y, iconR);
        valCol = '#1D4ED8';
      } else {
        canvasDrawFlamecraftMiniResource(ctx, icx, row2Y, iconR);
        valCol = '#047857';
      }
      ctx.fillStyle = valCol;
      canvasFillTextOpticalCenter(ctx, m.val, mx + iconR * 2 + iconTxtGap, row2Y);
      mx += itemWidths[idx] + gapBetween;
    });
    ctx.restore();
  } else if (hasSc && pPerf?.marginTxt) {
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '700 12px "IBM Plex Mono", monospace';
    ctx.fillStyle = isWinner ? '#8C5B2B' : '#587482';
    ctx.fillText(`${pPerf.marginTxt} frente a mesa`, midCx, row2Y);
    ctx.restore();
  }

  // Separador vertical punteado antes del sello
  ctx.save();
  ctx.strokeStyle = isWinner ? 'rgba(194,130,38,0.28)' : 'rgba(106,145,161,0.28)';
  ctx.lineWidth = 1.1; ctx.setLineDash([3, 3]);
  ctx.beginPath(); ctx.moveTo(dividerX, y + 22); ctx.lineTo(dividerX, y + h - 16); ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // 5) SELLO TEMÁTICO CENTRADO A LA PERFECCIÓN (Huella de Dragón para Ganador | Huevo de Dragón para Artesano)
  const stampCx = dividerX + stampSlotW / 2 - 2;
  const stampCy = y + h * 0.52;
  const stampSz = h >= 118 ? 60 : 48;
  if (isWinner) {
    canvasDrawDragonPawStamp(ctx, stampCx, stampCy, {
      size: stampSz,
      angleDeg: -12,
      color: '#B8381E',
      seedKey: `paw_${seedKey}_${pl.name}`,
      alpha: 0.90,
      withRing: true,
    });
  } else {
    canvasDrawDragonEggStamp(ctx, stampCx, stampCy, {
      size: stampSz,
      angleDeg: 10,
      color: '#3B6678',
      seedKey: `egg_${seedKey}_${pl.name}`,
      alpha: 0.86,
    });
  }
}

// FLAMECRAFT — MODO ALDEA (SIEMPRE PERGAMINO CÁLIDO ILUSTRADO 2K — CONTRASTE OSCURO SOLO EN EDITORIAL)
function buildFlamecraftVillageCanvas(match, iconWhiteImg = null, theme = 'dark', assets = null) {
  const baseImg = assets?.baseImg || null;
  const players = Array.isArray(match.players) ? [...match.players] : [];
  const perf = computeMatchPerformanceGrades(match);
  players.sort((a, b) => (b.winner ? 1 : 0) - (a.winner ? 1 : 0) || (Number(b.score) || 0) - (Number(a.score) || 0));
  const winner = players[0] || { name: 'Jugador', score: '', winner: true };
  const winners = players.filter((p) => p.winner);
  const isTie = winners.length > 1;
  const isSolo = players.length <= 1;
  const dStr = formatDisplayDate(match.date, match.createdAtMs).toUpperCase();
  const hasNote = Boolean((match.notes || '').trim());
  const wPerf = perf.byKey[normName(winner.name)] || {};
  const wSc = winner.score !== null && winner.score !== undefined && winner.score !== '' ? String(winner.score) : '';
  const playerDragons = resolveFlamecraftPlayerDragons(players);

  const chronicleTxt = isSolo
    ? pickMatchLoreVariant(match, 'flm_solo', [
        `De la panadería a la botica, ${winner.name} encanta la aldea junto a los seis dragones artesanos y cosecha ${wSc ? `${wSc} corazones de reputación` : 'gran prestigio'}.`,
        `Entre hornos cálidos, pociones turquesa y cristales brillantes, ${winner.name} culmina su jornada solitaria bajo el aplauso de toda la calle.`,
      ])
    : (isTie
        ? pickMatchLoreVariant(match, 'flm_tie', [
            `Las llamas de los seis gremios arden en perfecta armonía: ${winners.map((w) => w.name).join(' y ')} comparten el título de Guardianes de las Llamas.`,
            `Panaderos, herreros y alquimistas celebran el empate: ${winners.map((w) => w.name).join(' y ')} empatan en la cima de la reputación.`,
          ])
        : pickMatchLoreVariant(match, 'flm_win', [
            `Entre chispas de yunque, aromas de especias y corazones dorados, ${winner.name} guía a los seis gremios hacia una tarde inolvidable.`,
            `Entre hogazas recién horneadas, pociones burbujeantes y cristales encantados, ${winner.name} conquista el corazón de toda la aldea.`,
            `Los seis linajes de dragones artesanos celebran el ingenio de ${winner.name}, cuyas tiendas brillan hoy con la llama más cálida del pueblo.`,
            `Desde la forja de hierro hasta el jardín botánico, cada rincón guarda el encanto de ${winner.name}, proclamado Guardián de las Llamas.`,
            `Al caer la tarde sobre las tiendas de la plaza, vecinos y dragones selectos coronan a ${winner.name} como Maestro Encantador.`,
            `Las chimeneas dibujan corazones de humo en el cielo: ${winner.name} lidera la reputación del mercado y se gana el favor de los seis gremios.`,
          ]));

  const W = 1080;
  const baseH = 1440;
  const nP = players.length;

  let cardsBlockH = 136;
  if (nP === 4) cardsBlockH = 264;
  else if (nP === 3) cardsBlockH = 278;
  else if (nP >= 5) cardsBlockH = nP * 86 + (nP - 1) * 12;

  const extraH = Math.max(0, cardsBlockH - 136) + (hasNote ? 48 : 0);
  const H = baseH + extraH;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  // 1) Lámina ilustrada 2K con extensión vertical invisible
  ctx.fillStyle = '#FBF4E2';
  ctx.fillRect(0, 0, W, H);
  if (baseImg) {
    const iw = baseImg.naturalWidth || baseImg.width;
    const ih = baseImg.naturalHeight || baseImg.height;
    if (extraH <= 0) {
      canvasSafeDrawImage(ctx, baseImg, 0, 0, W, baseH);
    } else {
      const splitY = 1150;
      const srcSplitY = Math.round((splitY / baseH) * ih);
      const srcBandTop = Math.round((1142 / baseH) * ih);
      const srcBandH = Math.max(8, Math.round((16 / baseH) * ih));
      canvasSafeDrawImageCrop(ctx, baseImg, 0, 0, iw, srcSplitY, 0, 0, W, splitY);
      canvasSafeDrawImageCrop(ctx, baseImg, 0, srcBandTop, iw, srcBandH, 0, splitY, W, extraH);
      canvasSafeDrawImageCrop(ctx, baseImg, 0, srcSplitY, iw, ih - srcSplitY, 0, splitY + extraH, W, baseH - splitY);
    }
  } else {
    drawEditorialPaperGrain(ctx, 0, 0, W, H, false);
  }

  // 2) CINTA SUPERIOR BAJO "FLAMECRAFT" (más grande y nítida!)
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const topRibbonTxt = `LOS SEIS DRAGONES ARTESANOS · ${dStr}${match.duration ? ` · ${match.duration} MIN` : ''}`;
  let trSz = 14.5;
  while (trSz > 11.5) {
    ctx.font = `800 ${trSz.toFixed(1)}px "IBM Plex Mono", monospace`;
    if (ctx.measureText(topRibbonTxt).width <= 448) break;
    trSz -= 0.5;
  }
  ctx.fillStyle = '#381E10';
  ctx.fillText(topRibbonTxt, W / 2, 343.5);
  ctx.restore();

  // 3) INTERIOR DEL MEDALLÓN CENTRAL DE LLAMAS (calibrado al píxel dentro de las curvas de la llama!)
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '800 12.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#7A3814';
  ctx.fillText(isSolo ? 'JORNADA EN SOLITARIO' : (isTie ? 'GUARDIANES DE LAS LLAMAS' : 'GUARDIÁN DE LAS LLAMAS'), W / 2, 570);

  const champDisp = isTie ? winners.map((w) => w.name).join(' & ') : winner.name;
  canvasFitRoyalText(ctx, champDisp, 700, 72, 36, SHARE_FONT_FLAMECRAFT, 308);
  ctx.shadowColor = 'rgba(255,246,218,0.92)';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 2.5;
  ctx.fillStyle = '#5C1E0B';
  ctx.fillText(champDisp, W / 2, 646);
  ctx.shadowColor = 'transparent';
  ctx.shadowOffsetY = 0;

  // Puntuación esculpida en Lora 700 (serif literaria clásica, afilada, elegante y sin saltos!)
  if (wSc) {
    const heartCx = W / 2;
    const heartCy = 724;
    const scSz = wSc.length >= 3 ? 38 : 48;
    ctx.save();
    ctx.font = `700 ${scSz}px ${SHARE_FONT_STORY_NUM}`;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    ctx.shadowColor = 'rgba(255,248,210,0.90)';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetY = 0;
    ctx.strokeStyle = 'rgba(255,250,226,0.86)';
    ctx.lineWidth = 2.6;
    canvasFillTextExactBoxCenter(ctx, wSc, heartCx, heartCy, { strokeToo: true, fillToo: false });

    ctx.shadowColor = 'rgba(72,22,6,0.30)';
    ctx.shadowBlur = 3;
    ctx.shadowOffsetY = 1.8;
    const numG = ctx.createLinearGradient(heartCx, heartCy - scSz * 0.45, heartCx, heartCy + scSz * 0.45);
    numG.addColorStop(0, '#7F2E0E');
    numG.addColorStop(0.5, '#451507');
    numG.addColorStop(1, '#6E240B');
    ctx.fillStyle = numG;
    canvasFillTextExactBoxCenter(ctx, wSc, heartCx, heartCy, { strokeToo: false, fillToo: true });
    ctx.restore();
  }

  // Crónica storybook contenida al 100% dentro del corazón crema de la llama (wrapWidth 266px)
  ctx.textBaseline = 'alphabetic';
  ctx.font = `italic 600 17px ${SHARE_FONT_CLAIM}`;
  ctx.fillStyle = '#3B1E10';
  const cLines = canvasWrapParagraph(ctx, chronicleTxt, 266).slice(0, 4);
  const lineH = 22.5;
  const blockTopY = cLines.length >= 4 ? 866 : (cLines.length === 3 ? 878 : 892);
  cLines.forEach((ln, i) => ctx.fillText(ln, W / 2, blockTopY + i * lineH));
  ctx.restore();

  // 4) PERGAMINO DE DESGLOSE BAJO LOS 3 ICONOS (Nunito 800 limpia y redondeada + color acorde a cada icono!)
  const triplet = extractFlamecraftScrollTriplet(match, winner, players, wPerf);
  ctx.save();
  const triX = [405, 539, 672];
  const triCols = ['#B91C1C', '#B45309', '#1D4ED8'];
  triplet.forEach((txt, i) => {
    if (!txt) return;
    let sz = 15.0;
    while (sz > 11.5) {
      ctx.font = `800 ${sz.toFixed(1)}px ${SHARE_FONT_STORY_UI}`;
      if (ctx.measureText(txt).width <= 136) break;
      sz -= 0.5;
    }
    ctx.fillStyle = triCols[i] || '#3D2112';
    canvasFillTextExactBoxCenter(ctx, txt, triX[i], 1103);
  });
  ctx.restore();

  // 5) TARJETAS TEMATIZADAS DE JUGADORES (Guardián Dorado vs Artesano Verde-Azulado)
  const cardsTop = 1172;
  const areaX = 108, areaW = 864;

  if (nP === 1) {
    const cW = 560, cX = W / 2 - cW / 2;
    drawFlamecraftStorybookPlayerCard(ctx, baseImg, players[0], wPerf, playerDragons[0], cX, cardsTop, cW, 134, {
      isWinner: true, rankNum: 1, showRank: false, seedKey: 'flm_1p', metrics: extractFlamecraftPlayerMetrics(match, players[0].name),
    });
  } else if (nP === 2) {
    const gap = 22, cW = (areaW - gap) / 2; // 421px cada tarjeta
    players.forEach((pl, idx) => {
      const pPerf = perf.byKey[normName(pl.name)] || {};
      drawFlamecraftStorybookPlayerCard(ctx, baseImg, pl, pPerf, playerDragons[idx], areaX + idx * (cW + gap), cardsTop, cW, 134, {
        isWinner: Boolean(pl.winner), rankNum: pl.rank || idx + 1, showRank: false, seedKey: `flm_2p_${idx}`, metrics: extractFlamecraftPlayerMetrics(match, pl.name),
      });
    });
  } else if (nP === 4) {
    const gapX = 22, gapY = 20, cW = (areaW - gapX) / 2, cH = 122;
    players.forEach((pl, idx) => {
      const col = idx % 2, row = Math.floor(idx / 2);
      const pPerf = perf.byKey[normName(pl.name)] || {};
      drawFlamecraftStorybookPlayerCard(ctx, baseImg, pl, pPerf, playerDragons[idx], areaX + col * (cW + gapX), cardsTop + row * (cH + gapY), cW, cH, {
        isWinner: Boolean(pl.winner), rankNum: pl.rank || idx + 1, showRank: false, seedKey: `flm_4p_${idx}`, metrics: extractFlamecraftPlayerMetrics(match, pl.name),
      });
    });
  } else {
    const rH = 86, gap = 12;
    players.forEach((pl, idx) => {
      const pPerf = perf.byKey[normName(pl.name)] || {};
      drawFlamecraftStorybookPlayerCard(ctx, baseImg, pl, pPerf, playerDragons[idx], areaX, cardsTop + idx * (rH + gap), areaW, rH, {
        isWinner: Boolean(pl.winner), rankNum: pl.rank || idx + 1, showRank: true, seedKey: `flm_mp_${idx}`, metrics: extractFlamecraftPlayerMetrics(match, pl.name),
      });
    });
  }

  if (hasNote) {
    const noteY = cardsTop + cardsBlockH + 22;
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `italic 600 17px ${SHARE_FONT_CLAIM}`;
    ctx.fillStyle = '#4B2B18';
    ctx.fillText(canvasTruncateText(ctx, `“${match.notes.trim()}”`, 700), W / 2, noteY);
    ctx.restore();
  }

  // 6) PIE DE PÁGINA MINIMALISTA: SOLO EL EMBLEMA DE LUDOTECA CENTRADO CON FLORES DORADAS
  const footY = 1358 + extraH;
  ctx.save();
  ctx.strokeStyle = 'rgba(135,107,86,0.42)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 108, footY); ctx.lineTo(W / 2 - 34, footY);
  ctx.moveTo(W / 2 + 34, footY); ctx.lineTo(W / 2 + 108, footY);
  ctx.stroke();
  [W / 2 - 114, W / 2 + 114].forEach((dx) => {
    ctx.beginPath(); ctx.moveTo(dx, footY - 3.5); ctx.lineTo(dx + 3.5, footY); ctx.lineTo(dx, footY + 3.5); ctx.lineTo(dx - 3.5, footY); ctx.closePath();
    ctx.fillStyle = '#B88948'; ctx.fill();
  });
  canvasDrawBrandHex(ctx, W / 2, footY, 18.5, true);
  ctx.restore();

  return canvas;
}

// FLAMECRAFT — MODO EDITORIAL (CLARO Y OSCURO · CON LOS 6 DRAGONES ILUSTRADOS REALES Y FICHAS DE JUGADOR)
function buildFlamecraftEditorialCanvas(match, iconWhiteImg = null, theme = 'dark', assets = null) {
  const sh = getThemedCoopShellColors(theme, 'editorial');
  const baseImg = assets?.baseImg || null;
  const players = Array.isArray(match.players) ? [...match.players] : [];
  const perf = computeMatchPerformanceGrades(match);
  players.sort((a, b) => (b.winner ? 1 : 0) - (a.winner ? 1 : 0) || (Number(b.score) || 0) - (Number(a.score) || 0));
  const winner = players[0] || { name: 'Jugador', score: '', winner: true };
  const playerDragons = resolveFlamecraftPlayerDragons(players);
  const dStr = formatDisplayDate(match.date, match.createdAtMs);
  const hasNote = Boolean((match.notes || '').trim());

  const W = 1080, padX = 56, innerW = W - padX * 2, heroH = 318, stageTop = heroH + 26, stageH = 226;
  const rowH = players.length >= 4 ? 64 : 70;
  const cardTop = stageTop + stageH + 22;
  const cardH = 54 + players.length * (rowH + 8) + (hasNote ? 54 : 12);
  const footerY = cardTop + cardH + 46, H = footerY + 42;
  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  drawEditorialCanvasShell(ctx, W, H, heroH, { isDark: sh.isDark, accent1: '#1D6F75', accent2: '#E05A2B' });
  canvasDrawDragonPawStamp(ctx, W - padX - 66, 118, { size: 92, angleDeg: -16, color: '#FDBA74', seedKey: 'ed_paw_bg', alpha: 0.22, withRing: false });

  ctx.save(); ctx.textBaseline = 'middle';
  ctx.beginPath(); ctx.arc(padX + 4.5, 44, 4.2, 0, Math.PI * 2); ctx.fillStyle = '#5EEAD4'; ctx.fill();
  ctx.font = '800 13px "IBM Plex Mono", monospace'; ctx.fillStyle = '#99F6E4';
  ctx.fillText(`LOS SEIS DRAGONES ARTESANOS · FLAMECRAFT · ${dStr.toUpperCase()}${match.duration ? ` · ${match.duration}M` : ''}`, padX + 18, 44);
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(padX, 66, innerW, 1);

  canvasRoundRect(ctx, padX, 86, 74, 74, 18);
  const ig = ctx.createLinearGradient(padX, 86, padX + 74, 160);
  ig.addColorStop(0, '#E05A2B'); ig.addColorStop(1, '#8C2318');
  ctx.fillStyle = ig; ctx.fill(); ctx.strokeStyle = 'rgba(253,224,71,0.50)'; ctx.lineWidth = 1.5; ctx.stroke();
  if (iconWhiteImg) canvasSafeDrawImage(ctx, iconWhiteImg, padX + 14, 100, 46, 46);

  ctx.save();
  ctx.font = `400 50px ${SHARE_FONT_FLAMECRAFT}`; ctx.fillStyle = '#FFFFFF';
  ctx.fillText('Flamecraft', padX + 94, 128);
  ctx.font = '600 15px "IBM Plex Mono", monospace'; ctx.fillStyle = 'rgba(226,232,240,0.80)';
  ctx.fillText(canvasTruncateText(ctx, `Guardián de las Llamas · ${winner.name}`, innerW - 260), padX + 94, 156);
  ctx.restore();

  const wSc = winner.score !== null && winner.score !== undefined && winner.score !== '' ? `♥ ${winner.score}` : '—';
  drawThemedCoopHeroKpis(ctx, padX, 186, innerW, [
    { label: 'GUARDIÁN', val: winner.name, sub: players.length <= 1 ? 'Solitario' : `${players.length} artesanos`, col: '#FDE68A' },
    { label: 'REPUTACIÓN', val: wSc, sub: 'Corazones ganados', col: '#FDBA74' },
    { label: 'DURACIÓN', val: match.duration ? `${match.duration}m` : '60m', sub: '6 gremios de dragones', col: '#99F6E4' },
  ]);

  // Galería panorámica de los 6 Dragones reales
  ctx.save();
  canvasRoundRect(ctx, padX, stageTop, innerW, stageH, 20);
  ctx.fillStyle = sh.isDark ? '#1A1322' : '#FAF3E5'; ctx.fill();
  ctx.strokeStyle = sh.isDark ? 'rgba(253,224,71,0.26)' : 'rgba(180,126,74,0.26)'; ctx.lineWidth = 1.5; ctx.stroke();

  const colW = (innerW - 28) / 6;
  FLAMECRAFT_DRAGON_CROPS.forEach((art, idx) => {
    const cx = padX + 14 + (idx + 0.5) * colW;
    drawFlamecraftDragonPortraitMedallion(ctx, baseImg, art, cx, stageTop + 88, 60, { isWinner: false, isDark: sh.isDark });
    ctx.textAlign = 'center';
    ctx.font = `400 20px ${SHARE_FONT_FLAMECRAFT}`; ctx.fillStyle = sh.isDark ? art.hi : art.col;
    ctx.fillText(art.name, cx, stageTop + 178);
    ctx.font = '800 9px "IBM Plex Mono", monospace'; ctx.fillStyle = sh.inkMuted;
    ctx.fillText('DRAGON', cx, stageTop + 196);
  });
  ctx.restore();

  drawThemedCoopCardBox(ctx, padX, cardTop, innerW, cardH, 20, sh);
  ctx.save(); ctx.font = '800 13px "IBM Plex Mono", monospace'; ctx.fillStyle = sh.inkMuted;
  ctx.fillText('ARTESANOS DE LA ALDEA', padX + 26, cardTop + 34);
  ctx.textAlign = 'right'; ctx.fillText('REPUTACIÓN · NOTA', padX + innerW - 26, cardTop + 34);
  ctx.restore();

  players.forEach((pl, idx) => {
    const ry = cardTop + 50 + idx * (rowH + 8), rx = padX + 24, rwW = innerW - 48;
    const pPerf = perf.byKey[normName(pl.name)] || {};
    const prof = getPlayerProfile(pl.name);
    const pCol = sh.isDark ? getPlayerColorOnDark(pl.name) : prof.color;
    const isWin = Boolean(pl.winner);
    const hasSc = pl.score !== null && pl.score !== undefined && pl.score !== '';
    const dMeta = playerDragons[idx] || FLAMECRAFT_DRAGON_CROPS[0];

    canvasRoundRect(ctx, rx, ry, rwW, rowH, 14);
    ctx.fillStyle = isWin ? (sh.isDark ? 'rgba(251,146,60,0.12)' : '#FFF9EC') : sh.cardBgSoft; ctx.fill();
    ctx.strokeStyle = isWin ? (sh.isDark ? 'rgba(251,146,60,0.36)' : 'rgba(224,90,43,0.28)') : sh.cardStroke; ctx.lineWidth = 1.2; ctx.stroke();

    drawFlamecraftDragonPortraitMedallion(ctx, baseImg, dMeta, rx + 34, ry + rowH / 2, 23, { isWinner: isWin, isDark: sh.isDark });

    ctx.save();
    ctx.font = `400 24px ${SHARE_FONT_FLAMECRAFT}`; ctx.fillStyle = sh.inkStrong; ctx.fillText(pl.name, rx + 70, ry + rowH / 2 - 4);
    if (isWin) {
      canvasDrawDragonPawStamp(ctx, rx + 70 + ctx.measureText(pl.name).width + 18, ry + rowH / 2 - 11, {
        size: 22, angleDeg: -12, color: sh.isDark ? '#FDBA74' : '#C8441F', seedKey: `ed_pw_${pl.name}`, alpha: 0.92, withRing: false,
      });
    }
    ctx.restore();

    canvasDrawPlayerScoreBar(ctx, rx + 70, ry + rowH / 2 + 10, Math.max(220, rwW - 260), 6, {
      barPct: pPerf.barPct ?? (isWin ? 1 : 0.6), isNegative: Boolean(pPerf.isNegative), playerColor: pCol,
      pal: { isLight: !sh.isDark, barTrack: sh.isDark ? 'rgba(255,255,255,0.09)' : 'rgba(20,23,22,0.08)' },
    });

    if (hasSc) {
      ctx.save(); ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.font = isWin ? '800 25px "IBM Plex Mono", monospace' : '700 22px "IBM Plex Mono", monospace';
      ctx.fillStyle = isWin ? sh.emText : sh.inkStrong;
      ctx.fillText(String(pl.score), rx + rwW - 80, ry + (pPerf.marginTxt ? rowH / 2 - 7 : rowH / 2));
      if (pPerf.marginTxt) {
        ctx.font = '700 11.5px "IBM Plex Mono", monospace'; ctx.fillStyle = isWin ? sh.emText : sh.inkMuted;
        ctx.fillText(String(pPerf.marginTxt).replace(/\s*pts$/i, ''), rx + rwW - 80, ry + rowH / 2 + 13);
      }
      ctx.restore();
    }
    if (pPerf.grade) canvasDrawSwissGrade(ctx, rx + rwW - 14, ry + rowH / 2, pPerf.grade, { fontSize: 24, barH: 25, barW: 4, isLight: !sh.isDark });
  });

  if (hasNote) {
    const ny = cardTop + cardH - 44;
    ctx.fillStyle = sh.rule; ctx.fillRect(padX + 24, ny, innerW - 48, 1.2);
    ctx.save(); ctx.font = `italic 500 16px ${SHARE_FONT_CLAIM}`; ctx.fillStyle = sh.inkBody;
    ctx.fillText(canvasTruncateText(ctx, `“${match.notes.trim()}”`, innerW - 48), padX + 24, ny + 28);
    ctx.restore();
  }

  drawEditorialBrandFooter(ctx, W, footerY, `Flamecraft · ${dStr}`, sh.isDark, false);
  return canvas;
}

// =========================================================================
// 1H. COLECCIÓN COMPLETA DE PÓSTERES TEMÁTICOS ÚNICOS (24 JUEGOS RESTANTES)
//     Cada juego posee su propio objeto físico, ilustración Canvas 2D exclusiva,
//     emblema de jugador sin iniciales, sello temático y crónicas variables!
// =========================================================================

const COLLECTION_POSTER_REGISTRY = {
  wyrmspan: {
    modeLabel: 'Códice',
    hintClassic: 'Códice de Dragonología (2160px) · 3 cavernas, huevos, gremio y crónica.',
    hintEditorial: 'Expediente Dracónico (2160px) · cavernas, puntuación y notas.',
    shell: 'field_journal',
    eyebrow: 'SOCIEDAD REAL DE DRAGONOLOGÍA · WYRMSPAN',
    kicker: 'EXPEDICIÓN DE CAMPO · TRES CAVERNAS',
    badgeKind: 'egg',
    fontDisp: SHARE_FONT_CLAIM,
    light: { desk: '#CFC2AB', page: '#F6EEDF', card: '#FCF8EE', alt: '#EAE0C9', ink: '#261812', body: '#493429', muted: '#7A6454', accent: '#9B2226', accent2: '#B45309', rule: 'rgba(104,70,44,0.22)' },
    dark:  { desk: '#080607', page: '#151013', card: '#1F171C', alt: '#291F25', ink: '#FAF2E6', body: '#D9CBBF', muted: '#9F8D84', accent: '#F87171', accent2: '#FBBF24', rule: 'rgba(251,191,36,0.20)' },
    edAcc1: '#9B2226', edAcc2: '#D97706',
    stampTop: 'GREMIO DRAGONES', stampBot: 'CAVERNA COMPLETADA',
    loreWin: [
      (w, s) => `Explorando la Caverna Carmesí, la Gruta Dorada y el Abismo Amatista, ${w} consolida el santuario más célebre del Gremio de Dragones${s}.`,
      (w, s) => `Entre nidadas de huevos moteados y dragones ancianos, el cuaderno de campo de ${w} brilla en lo más alto de la Dragonología${s}.`,
      (w, s) => `Con excavaciones impecables y el favor del Gremio, ${w} atrae a las criaturas más majestuosas hacia sus grutas${s}.`,
      (w, s) => `Tras cuatro rondas de expediciones subterráneas, ${w} corona el catálogo dracónico de la sociedad científica${s}.`,
    ],
  },
  ttr_europa: {
    modeLabel: 'Billete',
    hintClassic: 'Billete Ferroviario Belle Époque (2160px) · ruta europea, vagones y revisor.',
    hintEditorial: 'Registro Ferroviario (2160px) · red europea, trayectos y clasificación.',
    shell: 'railway_ticket',
    eyebrow: 'COMPAGNIE INTERNATIONALE DES WAGONS-LITS · 1900',
    kicker: 'GRAN EXPRESO TRANS-EUROPEO',
    badgeKind: 'train',
    fontDisp: SHARE_FONT_CLAIM,
    light: { desk: '#C9BEA9', page: '#F8F0DD', card: '#FFFDF6', alt: '#EDE1C5', ink: '#1D222B', body: '#3B4250', muted: '#6D6B62', accent: '#1D4ED8', accent2: '#B45309', rule: 'rgba(29,34,43,0.18)' },
    dark:  { desk: '#070A10', page: '#101622', card: '#172032', alt: '#1F2A40', ink: '#FAF5E8', body: '#CBD5E1', muted: '#8E9CB4', accent: '#60A5FA', accent2: '#FBBF24', rule: 'rgba(251,191,36,0.20)' },
    edAcc1: '#1D4ED8', edAcc2: '#B45309',
    stampTop: 'BILLETE VALIDADO', stampBot: 'EXPRESO DE EUROPA',
    loreWin: [
      (w, s) => `Enlazando capitales entre túneles alpinos, ferris y estaciones monumentales, ${w} domina la red ferroviaria europea${s}.`,
      (w, s) => `A todo vapor de Lisboa a Constantinopla, el expreso de ${w} completa los billetes más codiciados del continente${s}.`,
      (w, s) => `Con rutas impecables y estaciones estratégicas, ${w} conquista el Gran Expreso Europeo ante el aplauso del revisor${s}.`,
      (w, s) => `De los muelles del Atlántico a los puentes del Danubio, ${w} traza la trayectoria ferroviaria más brillante${s}.`,
    ],
  },
  terraforming_mars: {
    modeLabel: 'Dossier',
    hintClassic: 'Dossier de Terraformación (2160px) · globo de Marte, parámetros y corporaciones.',
    hintEditorial: 'Informe Marciano (2160px) · globo, generación y valoraciones.',
    shell: 'mars_dossier',
    eyebrow: 'COMITÉ DE TERRAFORMACIÓN DE MARTE · ARCHIVO OFICIAL',
    kicker: 'INFORME DE HABITABILIDAD PLANETARIA',
    badgeKind: 'hex_corp',
    fontDisp: '"Space Grotesk", sans-serif',
    light: { desk: '#C5BAB2', page: '#F4F0EC', card: '#FFFFFF', alt: '#EAE3DC', ink: '#18181B', body: '#3F3F46', muted: '#71717A', accent: '#C2410C', accent2: '#0284C7', rule: 'rgba(24,24,27,0.15)' },
    dark:  { desk: '#06070B', page: '#0D1017', card: '#141925', alt: '#1B2232', ink: '#F8FAFC', body: '#CBD5E1', muted: '#8B97AD', accent: '#FB923C', accent2: '#38BDF8', rule: 'rgba(251,146,60,0.22)' },
    edAcc1: '#C2410C', edAcc2: '#0284C7',
    stampTop: 'MARTE HABITABLE', stampBot: 'COMITÉ PLANETARIO',
    loreWin: [
      (w, s) => `Elevando oxígeno, temperatura y océanos sobre las llanuras rojizas, la corporación de ${w} lidera la nueva era marciana${s}.`,
      (w, s) => `Entre hitos conquistados, ciudades abovedadas y bosques en expansión, ${w} marca el rumbo de la terraformación${s}.`,
      (w, s) => `El Comité de Marte certifica el triunfo corporativo de ${w}, principal arquitecto del cielo azul sobre el planeta rojo${s}.`,
      (w, s) => `Generación tras generación, los proyectos científicos de ${w} transforman el desierto marciano en un nuevo hogar${s}.`,
    ],
  },
  harmonies: {
    modeLabel: 'Tapiz',
    hintClassic: 'Tapiz de Ecosistemas (2160px) · isla hexagonal 3D, hábitats y fauna.',
    hintEditorial: 'Crónica Naturalista (2160px) · ecosistema hexagonal y puntuaciones.',
    shell: 'botanical_tapestry',
    eyebrow: 'ATLAS DE BIODIVERSIDAD · HARMONIES',
    kicker: 'PAISAJE DE HÁBITATS EN EQUILIBRIO',
    badgeKind: 'hex_nature',
    fontDisp: SHARE_FONT_CLAIM,
    light: { desk: '#CBD3C5', page: '#F6F7F0', card: '#FFFFFF', alt: '#EBF0E4', ink: '#1B2A22', body: '#3B4D42', muted: '#697B70', accent: '#15803D', accent2: '#0284C7', rule: 'rgba(27,42,34,0.15)' },
    dark:  { desk: '#070C0A', page: '#0F1814', card: '#16231D', alt: '#1E2E27', ink: '#F4F7F4', body: '#CBD8D0', muted: '#8BA295', accent: '#4ADE80', accent2: '#38BDF8', rule: 'rgba(74,222,128,0.20)' },
    edAcc1: '#15803D', edAcc2: '#0284C7',
    stampTop: 'ARMONÍA NATURAL', stampBot: 'ECOSISTEMA VIVO',
    loreWin: [
      (w, s) => `Esculpiendo montañas, ríos cristalinos y bosques dorados, ${w} crea el santuario de fauna más armonioso${s}.`,
      (w, s) => `Cada ficha de terreno encaja en paz perfecta: el paisaje de ${w} atrae a las criaturas más extraordinarias${s}.`,
      (w, s) => `Entre campos de trigo, aldeas apacibles y corrientes de agua, ${w} teje un ecosistema digno de leyenda${s}.`,
      (w, s) => `La naturaleza responde al equilibrio de ${w}, coronando su tablero como el hábitat más próspero${s}.`,
    ],
  },
  oceanos_de_papel: {
    modeLabel: 'Origami',
    hintClassic: 'Postal de Origami (2160px) · océano plegado, figuras de papel y marea.',
    hintEditorial: 'Crónica de Origami (2160px) · escena marina plegada y marcador.',
    shell: 'origami_postcard',
    eyebrow: 'POSTAL NÁUTICA · SEA SALT & PAPER',
    kicker: 'OCÉANO DE PAPEL PLEGADO',
    badgeKind: 'origami',
    fontDisp: SHARE_FONT_CLAIM,
    light: { desk: '#C6D4E0', page: '#F7FAFC', card: '#FFFFFF', alt: '#E8F1F8', ink: '#0F243C', body: '#2E4763', muted: '#647C96', accent: '#0369A1', accent2: '#EA580C', rule: 'rgba(15,36,60,0.15)' },
    dark:  { desk: '#060B12', page: '#0C1624', card: '#132236', alt: '#1B2E47', ink: '#F0F7FF', body: '#C7DAEE', muted: '#84A0BD', accent: '#38BDF8', accent2: '#FB923C', rule: 'rgba(56,189,248,0.22)' },
    edAcc1: '#0369A1', edAcc2: '#EA580C',
    stampTop: 'OCÉANO PLEGADO', stampBot: 'CORREO MARÍTIMO',
    loreWin: [
      (w, s) => `Entre barcos de papel, cangrejos veloces y el canto de las sirenas, ${w} domina las mareas de origami${s}.`,
      (w, s) => `Con el último pliegue maestro y la apuesta precisa en la ronda decisiva, ${w} conquista el océano${s}.`,
      (w, s) => `Navegando entre tiburones, conchas y cardúmenes de colores, ${w} supera todas las colecciones marinas${s}.`,
      (w, s) => `El viento sopla a favor de las velas de papel de ${w}, alzándose con la victoria sobre las olas${s}.`,
    ],
  },
  skull_king: {
    modeLabel: 'Bitácora',
    hintClassic: 'Carta Pirata (2160px) · Skull King, triángulo de bazas y botín.',
    hintEditorial: 'Diario Corsario (2160px) · bazas, doblones y tripulación.',
    shell: 'pirate_chart',
    eyebrow: 'CUADERNO DE BITÁCORA · SKULL KING',
    kicker: 'LEY DE LOS SIETE MARES · 10 RONDAS',
    badgeKind: 'doubloon',
    fontDisp: SHARE_FONT_CLAIM,
    light: { desk: '#BEB098', page: '#F1E5CB', card: '#FAF2E1', alt: '#E3D3B3', ink: '#1E1410', body: '#412D23', muted: '#755D4B', accent: '#991B1B', accent2: '#B45309', rule: 'rgba(65,45,35,0.24)' },
    dark:  { desk: '#070606', page: '#14100E', card: '#1F1916', alt: '#2A221E', ink: '#FAF2E1', body: '#D9CBB9', muted: '#9F8E7F', accent: '#F87171', accent2: '#FBBF24', rule: 'rgba(251,191,36,0.22)' },
    edAcc1: '#991B1B', edAcc2: '#D97706',
    stampTop: 'REY DE LOS MARES', stampBot: 'BOTÍN RECLAMADO',
    loreWin: [
      (w, s) => `Clavando apuestas arriesgadas entre piratas, sirenas y el temible Skull King, ${w} reclama el botín de los siete mares${s}.`,
      (w, s) => `Ni el Kraken ni los motines de cubierta pudieron frenar la astucia de ${w} tras diez rondas de alta mar${s}.`,
      (w, s) => `¡Yo-ho-ho! Con nervios de acero en las bazas decisivas, ${w} se corona capitán indiscutible del navío${s}.`,
      (w, s) => `Entre capturas legendarias y apuestas a cero perfectas, ${w} se alza con el cofre de doblones${s}.`,
    ],
  },
  sushi_go: {
    modeLabel: 'Menú',
    hintClassic: 'Carta Izakaya (2160px) · farolillos, 6 platos de sushi y sello Hanko.',
    hintEditorial: 'Barra Sushi (2160px) · platos ilustrados, rondas y cuenta.',
    shell: 'izakaya_menu',
    eyebrow: 'BARRA IZAKAYA · SUSHI GO!',
    kicker: 'MENÚ DEGUSTACIÓN · 3 RONDAS',
    badgeKind: 'sushi_badge',
    fontDisp: SHARE_FONT_CLAIM,
    light: { desk: '#D6C8BE', page: '#FAF4EA', card: '#FFFFFF', alt: '#F2E7D8', ink: '#241414', body: '#4E3131', muted: '#856565', accent: '#DC2626', accent2: '#D97706', rule: 'rgba(220,38,38,0.20)' },
    dark:  { desk: '#0A0708', page: '#161012', card: '#21181B', alt: '#2C2024', ink: '#FFF8F2', body: '#E0CFCF', muted: '#A68E92', accent: '#FB7185', accent2: '#FBBF24', rule: 'rgba(251,113,133,0.22)' },
    edAcc1: '#DC2626', edAcc2: '#F59E0B',
    stampTop: 'ITADAKIMASU', stampBot: 'CHEF DEL MENÚ',
    loreWin: [
      (w, s) => `Combinando tempura crujiente, sashimi perfecto y pudines de caramelo, ${w} domina la cinta giratoria${s}.`,
      (w, s) => `Con palillos rápidos y el toque exacto de wasabi sobre el nigiri, ${w} se lleva los honores de la barra${s}.`,
      (w, s) => `Desde los rollos de maki hasta el último postre de la tercera ronda, ${w} firma el menú ganador${s}.`,
      (w, s) => `El maestro sushi aplaude el festín de ${w}, imbatible eligiendo cada plato al vuelo${s}.`,
    ],
  },
  faraway: {
    modeLabel: 'Diario',
    hintClassic: 'Diario de Alula (2160px) · horizonte místico, viaje VIII→I y biomas.',
    hintEditorial: 'Expedición Alula (2160px) · 8 regiones, santuarios y marcador.',
    shell: 'alula_journal',
    eyebrow: 'DIARIO DE EXPEDICIÓN · CONTINENTE DE ALULA',
    kicker: 'VIAJE DE IDA Y VUELTA · VIII → I',
    badgeKind: 'alula_gem',
    fontDisp: SHARE_FONT_CLAIM,
    light: { desk: '#C9C4D6', page: '#F7F4FA', card: '#FFFFFF', alt: '#ECE6F4', ink: '#1D1833', body: '#423B5C', muted: '#766F91', accent: '#4F46E5', accent2: '#D97706', rule: 'rgba(79,70,229,0.18)' },
    dark:  { desk: '#080712', page: '#121024', card: '#1B1836', alt: '#242047', ink: '#F6F4FF', body: '#D3CEF0', muted: '#9791BA', accent: '#818CF8', accent2: '#FBBF24', rule: 'rgba(129,140,248,0.22)' },
    edAcc1: '#4F46E5', edAcc2: '#F59E0B',
    stampTop: 'EXPLORADOR ALULA', stampBot: '8 REGIONES · VIII→I',
    loreWin: [
      (w, s) => `Descifrando los secretos del continente al volver sobre sus pasos (VIII → I), ${w} firma la expedición más sabia de Alula${s}.`,
      (w, s) => `Entre santuarios ocultos, quimeras y piedras rúnicas, el diario de ${w} deslumbra al Consejo de Exploradores${s}.`,
      (w, s) => `De los bosques dorados a los desiertos nocturnos, ${w} encadena las ocho regiones en orden perfecto${s}.`,
      (w, s) => `Bajo las lunas cambiantes de Alula, ${w} regresa con más fama que ningún otro viajero${s}.`,
    ],
  },
  propolis: {
    modeLabel: 'Colmena',
    hintClassic: 'Crónica de la Colmena (2160px) · miel goteando, panal hexagonal y reina.',
    hintEditorial: 'Registro Apícola (2160px) · panal hexagonal, flores y clasificación.',
    shell: 'honeycomb_charter',
    eyebrow: 'PALACIO DE LA COLMENA · PROPOLIS',
    kicker: 'COSECHA DE NÉCTAR, POLEN Y PROPÓLEO',
    badgeKind: 'honey_hex',
    fontDisp: SHARE_FONT_CLAIM,
    light: { desk: '#D8C7A4', page: '#FBF4E0', card: '#FFFDF7', alt: '#F3E5BF', ink: '#2B1B07', body: '#523815', muted: '#85663A', accent: '#B45309', accent2: '#15803D', rule: 'rgba(180,83,9,0.22)' },
    dark:  { desk: '#0A0704', page: '#171108', card: '#221A0D', alt: '#2E2312', ink: '#FFF7E4', body: '#E5D3B3', muted: '#A8916A', accent: '#FBBF24', accent2: '#4ADE80', rule: 'rgba(251,191,36,0.24)' },
    edAcc1: '#D97706', edAcc2: '#15803D',
    stampTop: 'COLMENA REAL', stampBot: 'MIEL DORADA',
    loreWin: [
      (w, s) => `Edificando celdas hexagonales rebosantes de polen y miel dorada, el enjambre de ${w} levanta el mayor palacio apícola${s}.`,
      (w, s) => `De pradera en pradera, las abejas de ${w} recolectan el néctar más puro y conquistan la corona de la colmena${s}.`,
      (w, s) => `Con arquitectura perfecta en cera y propóleo, ${w} asegura la prosperidad de su reina frente al resto del prado${s}.`,
    ],
  },
  take_time: {
    modeLabel: 'Reloj',
    hintClassic: 'Esfera Astronómica (2160px) · reloj romano, capítulo, sol/luna y equipo.',
    hintEditorial: 'Registro Horológico (2160px) · esfera astral, capítulo y equipo.',
    shell: 'horology_dial',
    eyebrow: 'OBSERVATORIO DEL TIEMPO · TAKE TIME',
    kicker: 'CRONÓMETRO COOPERATIVO DE SOL Y LUNA',
    badgeKind: 'clock_gear',
    fontDisp: SHARE_FONT_CLAIM,
    light: { desk: '#C3C9D4', page: '#F4F5F8', card: '#FFFFFF', alt: '#E6EAF2', ink: '#12192E', body: '#344061', muted: '#697594', accent: '#1D4ED8', accent2: '#B45309', rule: 'rgba(18,25,46,0.16)' },
    dark:  { desk: '#05070E', page: '#0B1020', card: '#121A33', alt: '#192445', ink: '#F8FAFC', body: '#CBD5E1', muted: '#8E9CB8', accent: '#FBBF24', accent2: '#60A5FA', rule: 'rgba(251,191,36,0.22)' },
    edAcc1: '#1E3A8A', edAcc2: '#D97706',
    stampTop: 'RELOJ SUPERADO', stampBot: 'SINCRONÍA ASTRAL',
    loreWin: [
      (w, s) => `En silencio absoluto y perfecta sintonía, el equipo resuelve las doce horas del reloj antes de que se detenga el tiempo${s}.`,
      (w, s) => `Sol y luna alinean sus manecillas: la coordinación del grupo conquista este capítulo del reloj astral${s}.`,
    ],
    loreLoss: [
      (w, s) => `Las manecillas se detuvieron antes de completar el cuadrante; el reloj guarda su secreto para el próximo intento${s}.`,
      (w, s) => `Un desajuste en las horas frenó el engranaje astral; el equipo volverá a desafiar al tiempo${s}.`,
    ],
  },
  the_mind: {
    modeLabel: 'Sincro',
    hintClassic: 'Registro Telepático (2160px) · ondas mentales, nivel, vidas y shurikens.',
    hintEditorial: 'Informe Telepático (2160px) · nivel alcanzado, mentes y sincronía.',
    shell: 'psychic_plate',
    eyebrow: 'EXPERIENCIA TELEPÁTICA · THE MIND',
    kicker: 'CONEXIÓN MENTAL SIN PALABRAS',
    badgeKind: 'mind_orb',
    fontDisp: '"Space Grotesk", sans-serif',
    light: { desk: '#C8C2D8', page: '#F4F2FA', card: '#FFFFFF', alt: '#EAE5F5', ink: '#19132E', body: '#3E345E', muted: '#756A96', accent: '#6D28D9', accent2: '#DB2777', rule: 'rgba(109,40,217,0.18)' },
    dark:  { desk: '#05040D', page: '#0D0A1F', card: '#161133', alt: '#201947', ink: '#FAF8FF', body: '#D6CFF2', muted: '#998EC2', accent: '#A78BFA', accent2: '#F472B6', rule: 'rgba(167,139,250,0.24)' },
    edAcc1: '#6D28D9', edAcc2: '#DB2777',
    stampTop: 'MENTES UNIDAS', stampBot: 'SINCRONÍA TOTAL',
    loreWin: [
      (w, s) => `Sin cruzar una sola palabra ni gesto, las mentes del equipo fluyen al unísono y completan todos los niveles${s}.`,
      (w, s) => `El silencio se convirtió en telepatía pura: cada carta cayó en el instante exacto hasta conquistar la prueba${s}.`,
    ],
    loreLoss: [
      (w, s) => `El pulso colectivo alcanzó un gran nivel antes de perder la sintonía; la conexión telepática volverá más fuerte${s}.`,
    ],
  },
  splendor_marvel: {
    modeLabel: 'Portada',
    hintClassic: 'Portada de Cómic (2160px) · 6 Gemas del Infinito, halftone y Vengadores.',
    hintEditorial: 'Archivo Vengadores (2160px) · Gemas del Infinito y clasificación.',
    shell: 'comic_cover',
    eyebrow: 'EDICIÓN ESPECIAL · SPLENDOR MARVEL',
    kicker: 'LA BÚSQUEDA DEL GUANTELETE DEL INFINITO',
    badgeKind: 'infinity_gem',
    fontDisp: '"Space Grotesk", sans-serif',
    light: { desk: '#C9C0B6', page: '#FAF7F0', card: '#FFFFFF', alt: '#F2EDE2', ink: '#141418', body: '#32323D', muted: '#646475', accent: '#DC2626', accent2: '#1D4ED8', rule: 'rgba(20,20,24,0.18)' },
    dark:  { desk: '#06070B', page: '#10121B', card: '#181C2B', alt: '#21273B', ink: '#FFFFFF', body: '#D4DBE8', muted: '#8E99B2', accent: '#F87171', accent2: '#FBBF24', rule: 'rgba(248,113,113,0.24)' },
    edAcc1: '#DC2626', edAcc2: '#1D4ED8',
    stampTop: '¡ENSAMBLADOS!', stampBot: 'GUANTELETE COMPLETO',
    loreWin: [
      (w, s) => `Reuniendo a los héroes más poderosos y reclamando las Gemas del Infinito, ${w} empuña el Guantelete vencedor${s}.`,
      (w, s) => `Con un escuadrón imparable de Vengadores y el poder cósmico de las gemas, ${w} firma un número histórico${s}.`,
      (w, s) => `De Nueva York a Asgard, la alianza liderada por ${w} completa el Guantelete antes que ningún rival${s}.`,
    ],
  },
  virus: {
    modeLabel: 'Clínica',
    hintClassic: 'Parte Hospitalario (2160px) · portapapeles clínico, 4 órganos y alta médica.',
    hintEditorial: 'Informe Clínico (2160px) · órganos inmunes y resultados.',
    shell: 'medical_clipboard',
    eyebrow: 'HOSPITAL GENERAL · PARTE DE INMUNOLOGÍA',
    kicker: 'PROTOCOLO VIRUS! · CUATRO ÓRGANOS SANOS',
    badgeKind: 'medical_shield',
    fontDisp: '"Space Grotesk", sans-serif',
    light: { desk: '#BFCFD8', page: '#F6FAFC', card: '#FFFFFF', alt: '#E6F2F7', ink: '#0E2433', body: '#2E4C61', muted: '#628094', accent: '#059669', accent2: '#DC2626', rule: 'rgba(14,36,51,0.14)' },
    dark:  { desk: '#050B10', page: '#0C1821', card: '#132430', alt: '#1A3040', ink: '#F0F9FF', body: '#C4DCEB', muted: '#7FA3B8', accent: '#34D399', accent2: '#FB7185', rule: 'rgba(52,211,153,0.22)' },
    edAcc1: '#059669', edAcc2: '#DC2626',
    stampTop: 'ALTA MÉDICA', stampBot: '4 ÓRGANOS SANOS',
    loreWin: [
      (w, s) => `Superando contagios, trasplantes y errores médicos de último segundo, ${w} completa un cuerpo sano e inmune${s}.`,
      (w, s) => `Con vacunas a tiempo y bisturí afilado, el equipo clínico de ${w} erradica el brote y logra el alta total${s}.`,
      (w, s) => `Corazón, cerebro, hueso y estómago fuera de peligro: ${w} firma la victoria médica más limpia de la sala${s}.`,
    ],
  },
  unstable_unicorns: {
    modeLabel: 'Establo',
    hintClassic: 'Certificado del Establo (2160px) · arcoíris mágico, unicornio y herraduras.',
    hintEditorial: 'Crónica Mágica (2160px) · arcoíris del establo y jugadores.',
    shell: 'rainbow_certificate',
    eyebrow: 'CONSEJO MÁGICO DEL ESTABLO · UNSTABLE UNICORNS',
    kicker: 'CERTIFICADO DE ESTABLO COMPLETO',
    badgeKind: 'horseshoe',
    fontDisp: SHARE_FONT_FLAMECRAFT,
    light: { desk: '#D8C7DE', page: '#FDF6FB', card: '#FFFFFF', alt: '#F6E8F5', ink: '#2B1438', body: '#523063', muted: '#856594', accent: '#A21CAF', accent2: '#0284C7', rule: 'rgba(162,28,175,0.18)' },
    dark:  { desk: '#0B0612', page: '#170E24', card: '#221536', alt: '#2D1D47', ink: '#FDF7FF', body: '#E2D0ED', muted: '#A58CB5', accent: '#E879F9', accent2: '#38BDF8', rule: 'rgba(232,121,249,0.24)' },
    edAcc1: '#A21CAF', edAcc2: '#0284C7',
    stampTop: '¡ESTABLO LLENO!', stampBot: 'ARMY OF UNICORNS',
    loreWin: [
      (w, s) => `Esquivando relinchos y destrucciones traicioneras, ${w} llena su establo con el ejército de unicornios más brillante${s}.`,
      (w, s) => `Entre mejoras arcanas, magia caótica y alianzas rotas, ${w} conquista el reino del arcoíris${s}.`,
      (w, s) => `¡Nada pudo detener la estampida mágica! ${w} completa su establo ganador entre destellos y confeti${s}.`,
    ],
  },
  odin: {
    modeLabel: 'Runas',
    hintClassic: 'Piedra Rúnica (2160px) · cuervos Huginn y Muninn, Valknut y menor puntaje.',
    hintEditorial: 'Saga Vikinga (2160px) · cuervos de Odín y clasificación.',
    shell: 'nordic_runestone',
    eyebrow: 'SAGA DEL NORTE · PIEDRA RÚNICA DE ODÍN',
    kicker: 'EL FAVOR DEL PADRE DE TODOS · MENOR PUNTAJE GANA',
    badgeKind: 'rune_stone',
    fontDisp: SHARE_FONT_CLAIM,
    light: { desk: '#BEBDB8', page: '#EEECE5', card: '#F9F8F4', alt: '#E2DFD6', ink: '#1B1E23', body: '#3C414A', muted: '#6D727C', accent: '#9A3412', accent2: '#1E3A8A', rule: 'rgba(27,30,35,0.18)' },
    dark:  { desk: '#07080A', page: '#12151C', card: '#1B1F29', alt: '#242A36', ink: '#F4F5F7', body: '#CBD2DC', muted: '#8B94A4', accent: '#FB923C', accent2: '#93C5FD', rule: 'rgba(251,146,60,0.22)' },
    edAcc1: '#334155', edAcc2: '#C2410C',
    stampTop: 'FAVOR DE ODÍN', stampBot: 'SAGA DEL VALHALLA',
    loreWin: [
      (w, s) => `Vaciando su mano con precisión vikinga bajo la mirada de Huginn y Muninn, ${w} logra el menor puntaje y gana el favor de Odín${s}.`,
      (w, s) => `Jugando cada clan en el instante oportuno, ${w} supera las rondas con la mínima carga y graba su nombre en la piedra rúnica${s}.`,
      (w, s) => `Los cuervos anuncian la gesta en Asgard: ${w} domina las cartas nórdicas con maestría impecable${s}.`,
    ],
  },
  flip_7: {
    modeLabel: 'Casino',
    hintClassic: 'Boleto Lucky 7 (2160px) · 7 cartas en abanico, modificadores y marcador.',
    hintEditorial: 'Salón Flip 7 (2160px) · abanico de cartas, puntos y notas.',
    shell: 'casino_marquee',
    eyebrow: 'GRAN SALÓN · FLIP 7 · TIENTA TU SUERTE',
    kicker: 'SIETE CARTAS ÚNICAS · JACKPOT DE MESA',
    badgeKind: 'lucky_card',
    fontDisp: SHARE_FONT_BAZAAR,
    light: { desk: '#D4C2B2', page: '#FBF5E8', card: '#FFFFFF', alt: '#F4E8D1', ink: '#261414', body: '#4D2B2B', muted: '#87635B', accent: '#BE123C', accent2: '#D97706', rule: 'rgba(190,18,60,0.20)' },
    dark:  { desk: '#0A0607', page: '#180D10', card: '#241318', alt: '#301A21', ink: '#FFF8EC', body: '#E5D1D4', muted: '#AB8C92', accent: '#FB7185', accent2: '#FBBF24', rule: 'rgba(251,113,133,0.24)' },
    edAcc1: '#BE123C', edAcc2: '#F59E0B',
    stampTop: '¡LUCKY FLIP 7!', stampBot: 'BANCA GANADA',
    loreWin: [
      (w, s) => `Tentando la suerte al límite sin repetir carta y aprovechando cada bonificador, ${w} rompe la banca en Flip 7${s}.`,
      (w, s) => `Entre segundas oportunidades, congelaciones y multiplicadores ×2, ${w} alcanza la cumbre del salón${s}.`,
      (w, s) => `Con sangre fría para plantarse en el segundo exacto, ${w} firma una partida memorable${s}.`,
    ],
  },
  exploding_kittens: {
    modeLabel: 'Alerta',
    hintClassic: 'Informe de Desactivación (2160px) · cinta de peligro, gato-bomba y superviviente.',
    hintEditorial: 'Archivo Explosivo (2160px) · alerta felina y superviviente.',
    shell: 'hazard_dossier',
    eyebrow: 'UNIDAD ANTI-EXPLOSIVOS FELINOS · EXPLODING KITTENS',
    kicker: 'INFORME DE DESACTIVACIÓN CONFIRMADA',
    badgeKind: 'cat_paw',
    fontDisp: '"Space Grotesk", sans-serif',
    light: { desk: '#CEC7B8', page: '#FAF7EE', card: '#FFFFFF', alt: '#F2ECD9', ink: '#18181B', body: '#3F3F46', muted: '#71717A', accent: '#DC2626', accent2: '#D97706', rule: 'rgba(24,24,27,0.18)' },
    dark:  { desk: '#08080A', page: '#141418', card: '#1E1E24', alt: '#292932', ink: '#FAFAFA', body: '#D4D4D8', muted: '#9CA3AF', accent: '#F87171', accent2: '#FACC15', rule: 'rgba(250,204,21,0.24)' },
    edAcc1: '#DC2626', edAcc2: '#EAB308',
    stampTop: 'DESACTIVADO', stampBot: 'ÚNICO SUPERVIVIENTE',
    loreWin: [
      (w, s) => `Con puntero láser, hierba gatera y nervios de acero, ${w} desactiva la amenaza y sobrevive a la explosión felina${s}.`,
      (w, s) => `Mientras los demás saltaban por los aires entre ¡Nopes! y ataques, ${w} quedó en pie como único superviviente${s}.`,
      (w, s) => `Ver el futuro funcionó a la perfección: ${w} esquivó hasta el último gatito explosivo del mazo${s}.`,
    ],
  },
  monopoly_deal: {
    modeLabel: 'Escritura',
    hintClassic: 'Título de Propiedad (2160px) · escritura legal, 3 sets completos y banca.',
    hintEditorial: 'Balance Inmobiliario (2160px) · sets de propiedad y ganador.',
    shell: 'title_deed',
    eyebrow: 'REGISTRO DE LA PROPIEDAD · MONOPOLY DEAL',
    kicker: 'ESCRITURA DE TRES GRUPOS COMPLETOS',
    badgeKind: 'house_token',
    fontDisp: '"Space Grotesk", sans-serif',
    light: { desk: '#C6D4CA', page: '#F7FAF7', card: '#FFFFFF', alt: '#EAF2EC', ink: '#111827', body: '#374151', muted: '#6B7280', accent: '#15803D', accent2: '#DC2626', rule: 'rgba(17,24,39,0.18)' },
    dark:  { desk: '#060B08', page: '#0E1712', card: '#15221B', alt: '#1D2E25', ink: '#F8FAFC', body: '#CBD5E1', muted: '#8EA396', accent: '#4ADE80', accent2: '#F87171', rule: 'rgba(74,222,128,0.22)' },
    edAcc1: '#15803D', edAcc2: '#DC2626',
    stampTop: '3 SETS COMPLETOS', stampBot: 'ESCRITURA SELLADA',
    loreWin: [
      (w, s) => `Entre cobros de alquiler, acuerdos forzosos y un Deal Breaker demoledor, ${w} cierra tres grupos completos de propiedades${s}.`,
      (w, s) => `Con la banca llena y el «¡Solo Di No!» guardado para el momento clave, ${w} se corona magnate de la mesa${s}.`,
      (w, s) => `Escrituras firmadas sin apelación: ${w} completa su imperio inmobiliario antes que el resto${s}.`,
    ],
  },
  trio: {
    modeLabel: 'Trío',
    hintClassic: 'Carta de Tres Coronas (2160px) · abanico de 3 cartas, memoria y deducción.',
    hintEditorial: 'Crónica Trío (2160px) · cartas coincidentes y mesa.',
    shell: 'trio_frieze',
    eyebrow: 'CORTE DE LAS TRES CARTAS · TRÍO',
    kicker: 'DEDUCCIÓN Y MEMORIA EN MESA',
    badgeKind: 'crown_three',
    fontDisp: SHARE_FONT_CLAIM,
    light: { desk: '#C9D0DC', page: '#F6F8FC', card: '#FFFFFF', alt: '#E8EEF8', ink: '#141E36', body: '#344466', muted: '#6A7A9C', accent: '#2563EB', accent2: '#D97706', rule: 'rgba(37,99,235,0.18)' },
    dark:  { desk: '#060912', page: '#0E1426', card: '#151F38', alt: '#1E2B4D', ink: '#F8FAFF', body: '#CBD6EC', muted: '#8C9DC2', accent: '#60A5FA', accent2: '#FBBF24', rule: 'rgba(96,165,250,0.24)' },
    edAcc1: '#2563EB', edAcc2: '#F59E0B',
    stampTop: '¡TRÍO PERFECTO!', stampBot: 'MEMORIA INFALIBLE',
    loreWin: [
      (w, s) => `Leyendo cada mano con memoria quirúrgica entre la carta más alta y la más baja, ${w} reúne los tríos ganadores${s}.`,
      (w, s) => `Sin fallar una sola deducción sobre la mesa, ${w} completa la jugada maestra de Trío${s}.`,
      (w, s) => `Tres cartas iguales reveladas al unísono: la intuición de ${w} decide la partida${s}.`,
    ],
  },
  sleeping_queens: {
    modeLabel: 'Reino',
    hintClassic: 'Crónica del Reino Dormido (2160px) · luna mágica, coronas reales y hechizos.',
    hintEditorial: 'Cuento de Reinas (2160px) · coronas despertadas y puntuación.',
    shell: 'storybook_slumber',
    eyebrow: 'CRÓNICA DEL REINO DORMIDO · SLEEPING QUEENS',
    kicker: 'HECHIZO ROTO · REINAS DESPERTADAS',
    badgeKind: 'queen_crown',
    fontDisp: SHARE_FONT_FLAMECRAFT,
    light: { desk: '#CCC3DA', page: '#F7F3FB', card: '#FFFFFF', alt: '#ECE4F6', ink: '#221638', body: '#483566', muted: '#7D6A9C', accent: '#7C3AED', accent2: '#DB2777', rule: 'rgba(124,58,237,0.18)' },
    dark:  { desk: '#080512', page: '#120C24', card: '#1B1336', alt: '#251B47', ink: '#FAF7FF', body: '#D9CEEE', muted: '#9C8CC0', accent: '#C084FC', accent2: '#F472B6', rule: 'rgba(192,132,252,0.24)' },
    edAcc1: '#7C3AED', edAcc2: '#DB2777',
    stampTop: 'REINO DESPIERTO', stampBot: 'CORONAS REALES',
    loreWin: [
      (w, s) => `Despertando a las reinas con reyes valientes y defendiendo su corte con dragones y varitas, ${w} rompe el hechizo real${s}.`,
      (w, s) => `Entre pociones somníferas, caballeros y cuentas rápidas, ${w} reúne la corte más luminosa del reino${s}.`,
    ],
  },
  traitors_on_board: {
    modeLabel: 'Motín',
    hintClassic: 'Manifiesto de Cubierta (2160px) · timón pirata, bandos y tesoro.',
    hintEditorial: 'Parte de Motín (2160px) · cubierta, bandos y tripulación.',
    shell: 'ship_manifest',
    eyebrow: 'MANIFIESTO DE CUBIERTA · TRAIDORES A BORDO',
    kicker: 'PIRATAS LEALES CONTRA AMOTINADOS',
    badgeKind: 'anchor_coin',
    fontDisp: SHARE_FONT_CLAIM,
    light: { desk: '#C4B7A4', page: '#F3EAD9', card: '#FBF6EC', alt: '#E6D9C2', ink: '#1E1510', body: '#453226', muted: '#7A6352', accent: '#991B1B', accent2: '#1D4ED8', rule: 'rgba(69,50,38,0.22)' },
    dark:  { desk: '#070606', page: '#14100D', card: '#1F1914', alt: '#2A221B', ink: '#FAF3E6', body: '#DACDBB', muted: '#9F8E7B', accent: '#F87171', accent2: '#60A5FA', rule: 'rgba(248,113,113,0.22)' },
    edAcc1: '#7C2D12', edAcc2: '#1D4ED8',
    stampTop: 'CUBIERTA DECIDIDA', stampBot: 'LEY DEL NAVÍO',
    loreWin: [
      (w, s) => `Entre acusaciones cruzadas, cofres ocultos y giros de lealtad en alta mar, el bando de ${w} toma el timón del barco${s}.`,
      (w, s) => `La verdad sale a flote sobre la cubierta: ${w} se impone en la intriga pirata y reclama el tesoro${s}.`,
    ],
  },
  last_bullet: {
    modeLabel: 'Duelo',
    hintClassic: 'Cartel Se Busca (2160px) · tambor de revólver, estrella y último en pie.',
    hintEditorial: 'Crónica del Oeste (2160px) · tambor de 6 balas y duelo.',
    shell: 'wanted_poster',
    eyebrow: 'TERRITORIO DE LA FRONTERA · LAST BULLET',
    kicker: 'SEIS RECÁMARAS · SOLO UNO QUEDA EN PIE',
    badgeKind: 'sheriff_star',
    fontDisp: SHARE_FONT_CLAIM,
    light: { desk: '#C2B199', page: '#F1E3CB', card: '#FAF1DF', alt: '#E4D1B1', ink: '#24150D', body: '#4A2F1F', muted: '#7D5E49', accent: '#9A3412', accent2: '#B45309', rule: 'rgba(74,47,31,0.24)' },
    dark:  { desk: '#090605', page: '#16100C', card: '#221812', alt: '#2E2119', ink: '#FAF0E1', body: '#DCCBB6', muted: '#A38C76', accent: '#FB923C', accent2: '#FBBF24', rule: 'rgba(251,146,60,0.24)' },
    edAcc1: '#9A3412', edAcc2: '#D97706',
    stampTop: 'ÚLTIMO EN PIE', stampBot: 'LEY DEL OESTE',
    loreWin: [
      (w, s) => `Con pulso de acero al girar el tambor en el mediodía de la frontera, ${w} sobrevive al duelo como el último pistolero en pie${s}.`,
      (w, s) => `Entre faroles, disparos al vacío y la bala decisiva, ${w} se adueña del salón del Oeste${s}.`,
    ],
  },
  got_five: {
    modeLabel: 'Póker',
    hintClassic: 'Tapete de Club (2160px) · 5 cartas doradas, fichas de club y ganador.',
    hintEditorial: 'Mesa Got Five! (2160px) · tapete esmeralda y clasificación.',
    shell: 'poker_felt',
    eyebrow: 'CLUB PRIVADO DE CARTAS · GOT FIVE!',
    kicker: 'CINCO CARTAS · RAPIDEZ Y REFLEJOS',
    badgeKind: 'poker_chip',
    fontDisp: SHARE_FONT_CLAIM,
    light: { desk: '#BDD0C6', page: '#F3F8F5', card: '#FFFFFF', alt: '#E2EFE8', ink: '#0E241A', body: '#2C4A3C', muted: '#607D6F', accent: '#047857', accent2: '#B45309', rule: 'rgba(14,36,26,0.16)' },
    dark:  { desk: '#040A07', page: '#0A1912', card: '#10261C', alt: '#173427', ink: '#F2FAF6', body: '#C6DED2', muted: '#82A695', accent: '#34D399', accent2: '#FBBF24', rule: 'rgba(52,211,153,0.22)' },
    edAcc1: '#047857', edAcc2: '#D97706',
    stampTop: '¡GOT FIVE!', stampBot: 'MESA CONQUISTADA',
    loreWin: [
      (w, s) => `Reuniendo la jugada exacta sobre el tapete verde antes que nadie, ${w} canta «¡Got Five!» y se lleva la mesa${s}.`,
      (w, s) => `Con reflejos felinos y lectura perfecta de la ronda, ${w} domina el club de cartas${s}.`,
    ],
  },
  lotr_battle: {
    modeLabel: 'Batalla',
    hintClassic: 'Estandarte de Batalla (2160px) · espadas de Gondor, puntos y crónica.',
    hintEditorial: 'Parte de Batalla (2160px) · campaña de la Tierra Media y tabla.',
    shell: 'war_banner',
    eyebrow: 'CRÓNICA DE CAMPAÑA · BATTLE FOR MIDDLE-EARTH',
    kicker: 'BATALLA POR LA TIERRA MEDIA',
    badgeKind: 'war_crest',
    fontDisp: SHARE_FONT_CLAIM,
    light: { desk: '#C6BEA8', page: '#F4EEDB', card: '#FCF8EC', alt: '#E7DEC4', ink: '#1E1A12', body: '#423A2A', muted: '#756A54', accent: '#4D6B1E', accent2: '#9A6316', rule: 'rgba(66,58,42,0.22)' },
    dark:  { desk: '#070805', page: '#13160E', card: '#1C2115', alt: '#262C1D', ink: '#F8F5EA', body: '#D6D2C0', muted: '#9B9682', accent: '#A3E635', accent2: '#FBBF24', rule: 'rgba(163,230,53,0.22)' },
    edAcc1: '#4D6B1E', edAcc2: '#B45309',
    stampTop: 'BATALLA DECIDIDA', stampBot: 'TIERRA MEDIA',
    loreWin: [
      (w, s) => `Derrotando villanos temibles y defendiendo las tierras libres de la Tierra Media, ${w} encabeza el recuento de honor${s}.`,
      (w, s) => `Espada en alto frente a la sombra, ${w} suma más victorias en campaña que ningún otro comandante${s}.`,
    ],
  },
  castle_combo: {
    modeLabel: 'Corte',
    hintClassic: 'Edicto de la Corte (2160px) · cuadrícula 3×3, Castillo y Aldea, llaves y oro.',
    hintEditorial: 'Edición Editorial unificada (2160px) · notas S+–F y mismo diseño para toda la colección.',
    shell: 'storybook_slumber',
    eyebrow: 'CRÓNICA DE LA CORTE · CASTLE COMBO',
    kicker: 'NUEVE RONDAS · CASTILLO Y ALDEA',
    badgeKind: 'queen_crown',
    fontDisp: SHARE_FONT_CLAIM,
    light: { desk: '#C9C4B8', page: '#F6F2E8', card: '#FFFFFF', alt: '#EBE4D4', ink: '#172138', body: '#37425C', muted: '#69748C', accent: '#1D4ED8', accent2: '#B45309', rule: 'rgba(29,78,216,0.20)' },
    dark:  { desk: '#070B14', page: '#0F1629', card: '#172038', alt: '#1F2B4A', ink: '#F8FAFC', body: '#CBD5E1', muted: '#94A3B8', accent: '#60A5FA', accent2: '#FBBF24', rule: 'rgba(96,165,250,0.24)' },
    edAcc1: '#1D4ED8', edAcc2: '#B45309',
    stampTop: 'CUADRÍCULA 3×3', stampBot: 'CORTE COMPLETA',
    loreWin: [
      (w, s) => `Tejiendo sinergias entre el Castillo y la Aldea con llaves medidas al milímetro, ${w} levanta la corte más brillante del reino${s}.`,
      (w, s) => `Guiando al Mensajero en los turnos decisivos, ${w} cierra su cuadrícula 3×3 con una cadena de combos imparable${s}.`,
    ],
  },
  fliptoons: {
    modeLabel: 'Estudio',
    hintClassic: 'Cartel de Estudio (2160px) · elenco cartoon 3×2, estrella de Fama y estética años 30.',
    hintEditorial: 'Edición Editorial unificada (2160px) · notas S+–F y mismo diseño para toda la colección.',
    shell: 'comic_cover',
    eyebrow: 'ESTUDIO DE ANIMACIÓN · FLIPTOONS',
    kicker: 'ELENCO 3×2 · FAVORITO DE LOS CRÍTICOS',
    badgeKind: 'lucky_card',
    fontDisp: SHARE_FONT_COMIC,
    light: { desk: '#D8CDB8', page: '#FDF8EC', card: '#FFFFFF', alt: '#F5EBD6', ink: '#181412', body: '#3D322C', muted: '#7A6B61', accent: '#DC2626', accent2: '#D97706', rule: 'rgba(220,38,38,0.22)' },
    dark:  { desk: '#0D0908', page: '#1A1311', card: '#241B18', alt: '#302420', ink: '#FFFBEB', body: '#E7DCD0', muted: '#A8978A', accent: '#F87171', accent2: '#FBBF24', rule: 'rgba(251,191,36,0.24)' },
    edAcc1: '#DC2626', edAcc2: '#F59E0B',
    stampTop: '¡EN CARTELERA!', stampBot: '30+ FAMA CRÍTICOS',
    loreWin: [
      (w, s) => `Con un elenco 3×2 digno de estreno de gala, ${w} conquista a los críticos y arrasa en taquilla${s}.`,
      (w, s) => `Encadenando personajes estrella y gags de estudio en cada tirada, ${w} se lleva todos los aplausos de la noche${s}.`,
    ],
  }
};

function isCollectionPosterGame(g) {
  return Boolean(g && COLLECTION_POSTER_REGISTRY[g.id]);
}

function drawCollectionPhysicalShell(ctx, W, H, shell, pal, isDark, pad) {
  const x = pad, y = pad, w = W - pad * 2, h = H - pad * 2;
  ctx.fillStyle = pal.desk;
  ctx.fillRect(0, 0, W, H);
  drawEditorialPaperGrain(ctx, 0, 0, W, H, isDark);

  const traceBase = () => {
    if (shell === 'railway_ticket') {
      const r = 18, py = y + 356, nr = 20;
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, py - nr); ctx.arc(x + w, py, nr, -Math.PI / 2, Math.PI / 2, true);
      ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, py + nr); ctx.arc(x, py, nr, Math.PI / 2, -Math.PI / 2, true);
      ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
    } else if (shell === 'casino_marquee') {
      const n = 22;
      ctx.beginPath();
      ctx.moveTo(x + n, y); ctx.lineTo(x + w - n, y); ctx.arc(x + w, y, n, Math.PI, Math.PI * 0.5, true);
      ctx.lineTo(x + w, y + h - n); ctx.arc(x + w, y + h, n, -Math.PI * 0.5, Math.PI, true);
      ctx.lineTo(x + n, y + h); ctx.arc(x, y + h, n, 0, -Math.PI * 0.5, true);
      ctx.lineTo(x, y + n); ctx.arc(x, y, n, Math.PI * 0.5, 0, true); ctx.closePath();
    } else if (shell === 'origami_postcard') {
      const fold = 62;
      ctx.beginPath();
      ctx.moveTo(x + 12, y); ctx.lineTo(x + w - fold, y); ctx.lineTo(x + w, y + fold);
      ctx.lineTo(x + w, y + h - 12); ctx.quadraticCurveTo(x + w, y + h, x + w - 12, y + h);
      ctx.lineTo(x + 12, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - 12);
      ctx.lineTo(x, y + 12); ctx.quadraticCurveTo(x, y, x + 12, y); ctx.closePath();
    } else {
      canvasRoundRect(ctx, x, y, w, h, shell === 'comic_cover' || shell === 'title_deed' ? 6 : 16);
    }
  };

  ctx.save();
  ctx.shadowColor = isDark ? 'rgba(0,0,0,0.70)' : 'rgba(20,16,12,0.22)';
  ctx.shadowBlur = 28; ctx.shadowOffsetY = 10;
  traceBase();
  ctx.fillStyle = pal.page; ctx.fill();
  ctx.restore();

  ctx.save();
  traceBase(); ctx.clip();
  ctx.fillStyle = pal.page; ctx.fillRect(x, y, w, h);
  drawEditorialPaperGrain(ctx, x, y, w, h, isDark);

  if (shell === 'mars_dossier') {
    ctx.strokeStyle = isDark ? 'rgba(56,189,248,0.06)' : 'rgba(24,24,27,0.045)';
    ctx.lineWidth = 1;
    for (let gx = x + 40; gx < x + w; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); ctx.stroke(); }
    for (let gy = y + 40; gy < y + h; gy += 40) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke(); }
    ctx.fillStyle = pal.accent; ctx.fillRect(x, y, w, 8);
  } else if (shell === 'hazard_dossier') {
    [y, y + h - 24].forEach((by) => {
      ctx.fillStyle = '#FACC15'; ctx.fillRect(x, by, w, 24);
      ctx.fillStyle = '#18181B';
      for (let sx = x - 30; sx < x + w + 30; sx += 38) {
        ctx.beginPath(); ctx.moveTo(sx, by + 24); ctx.lineTo(sx + 18, by + 24); ctx.lineTo(sx + 32, by); ctx.lineTo(sx + 14, by); ctx.closePath(); ctx.fill();
      }
    });
  } else if (shell === 'honeycomb_charter') {
    const hg = ctx.createLinearGradient(x, y, x, y + 66);
    hg.addColorStop(0, '#D97706'); hg.addColorStop(0.55, '#F59E0B'); hg.addColorStop(1, '#FDE047');
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + 24);
    const drips = [0.94, 0.86, 0.77, 0.68, 0.56, 0.44, 0.33, 0.22, 0.13, 0.05];
    for (let i = 0; i < drips.length; i++) {
      const dx = x + w * drips[i];
      const depth = 26 + ((i * 17) % 28);
      ctx.quadraticCurveTo(dx + 22, y + 18, dx + 10, y + depth);
      ctx.quadraticCurveTo(dx, y + depth + 12, dx - 10, y + depth);
      ctx.quadraticCurveTo(dx - 22, y + 18, dx - 34, y + 22);
    }
    ctx.lineTo(x, y + 22); ctx.closePath(); ctx.fill();
  } else if (shell === 'izakaya_menu') {
    ctx.fillStyle = '#B91C1C'; ctx.fillRect(x, y, w, 22); ctx.fillRect(x, y + h - 22, w, 22);
    ctx.fillStyle = '#F59E0B'; ctx.fillRect(x, y + 22, w, 3); ctx.fillRect(x, y + h - 25, w, 3);
  } else if (shell === 'title_deed') {
    ctx.fillStyle = pal.accent; ctx.fillRect(x + 14, y + 14, w - 28, 16);
  } else if (shell === 'comic_cover') {
    ctx.fillStyle = isDark ? 'rgba(248,113,113,0.08)' : 'rgba(220,38,38,0.06)';
    for (let gy = y + 18; gy < y + 160; gy += 14) {
      for (let gx = x + 18; gx < x + w - 18; gx += 14) {
        ctx.beginPath(); ctx.arc(gx, gy, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (shell === 'medical_clipboard') {
    ctx.strokeStyle = isDark ? 'rgba(52,211,153,0.05)' : 'rgba(5,150,105,0.055)';
    ctx.lineWidth = 1;
    for (let gy = y + 36; gy < y + h; gy += 28) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke(); }
  } else if (shell === 'poker_felt') {
    const fg = ctx.createRadialGradient(W / 2, H * 0.42, 40, W / 2, H * 0.48, H * 0.65);
    fg.addColorStop(0, isDark ? 'rgba(16,185,129,0.14)' : 'rgba(5,150,105,0.07)');
    fg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fg; ctx.fillRect(x, y, w, h);
  } else if (shell === 'rainbow_certificate') {
    const pastel = ['#F472B6', '#FBBF24', '#34D399', '#38BDF8', '#C084FC'];
    for (let i = 0; i < 18; i++) {
      const sx = x + 44 + ((i * 197) % (w - 88));
      const sy = y + 40 + ((i * 131) % (h - 80));
      canvasDrawRoundedStar(ctx, sx, sy, 6 + (i % 4), pastel[i % pastel.length] + '55');
    }
  }
  ctx.restore();

  ctx.save();
  traceBase();
  ctx.strokeStyle = shell === 'comic_cover' ? (isDark ? '#F87171' : '#141418') : (isDark ? 'rgba(255,255,255,0.16)' : pal.accent);
  ctx.lineWidth = shell === 'comic_cover' ? 4 : (shell === 'pirate_chart' ? 3 : 2);
  ctx.stroke();

  if (shell === 'origami_postcard') {
    const fold = 62;
    ctx.beginPath(); ctx.moveTo(x + w - fold, y); ctx.lineTo(x + w - fold, y + fold); ctx.lineTo(x + w, y + fold); ctx.closePath();
    ctx.fillStyle = isDark ? '#1E344D' : '#D9E7F2'; ctx.fill();
    ctx.strokeStyle = pal.accent; ctx.lineWidth = 1.6; ctx.stroke();
  } else if (shell === 'medical_clipboard') {
    const cw = 204, cx = W / 2 - cw / 2, cy = y - 10;
    canvasRoundRect(ctx, cx, cy, cw, 34, 10);
    const mg = ctx.createLinearGradient(cx, cy, cx, cy + 34);
    mg.addColorStop(0, '#E2E8F0'); mg.addColorStop(0.5, '#94A3B8'); mg.addColorStop(1, '#475569');
    ctx.fillStyle = mg; ctx.fill(); ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.beginPath(); ctx.arc(W / 2, cy + 12, 7, 0, Math.PI * 2); ctx.fillStyle = pal.desk; ctx.fill();
  } else if (shell === 'field_journal' || shell === 'wanted_poster' || shell === 'ship_manifest') {
    [[x + 22, y + 22], [x + w - 22, y + 22], [x + 22, y + h - 22], [x + w - 22, y + h - 22]].forEach(([rx, ry]) => {
      ctx.beginPath(); ctx.arc(rx, ry, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#C9963A'; ctx.fill();
      ctx.strokeStyle = '#451A03'; ctx.lineWidth = 1.3; ctx.stroke();
      ctx.beginPath(); ctx.arc(rx - 1.5, ry - 1.5, 1.8, 0, Math.PI * 2); ctx.fillStyle = '#FEF9C3'; ctx.fill();
    });
  } else if (shell === 'pirate_chart') {
    canvasRoundRect(ctx, x + 11, y + 11, w - 22, h - 22, 10);
    ctx.strokeStyle = isDark ? 'rgba(251,191,36,0.42)' : 'rgba(120,76,34,0.52)';
    ctx.lineWidth = 2.6; ctx.setLineDash([10, 6]); ctx.stroke(); ctx.setLineDash([]);
  } else if (shell === 'nordic_runestone') {
    ctx.strokeRect(x + 12, y + 12, w - 24, h - 24);
    ctx.strokeStyle = pal.accent2; ctx.lineWidth = 1.1; ctx.strokeRect(x + 18, y + 18, w - 36, h - 36);
  } else {
    canvasRoundRect(ctx, x + 10, y + 10, w - 20, h - 20, 10);
    ctx.strokeStyle = pal.rule; ctx.lineWidth = 1.2; ctx.stroke();
  }
  ctx.restore();
}

function drawCollectionPlayerEmblem(ctx, cx, cy, r, badgeKind, playerName, { isWinner = false, isDark = false } = {}) {
  const prof = getPlayerProfile(playerName);
  const pCol = prof.color || '#1D4ED8';

  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  const bg = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, 2, cx, cy, r);
  bg.addColorStop(0, pCol); bg.addColorStop(1, '#0F172A');
  ctx.fillStyle = bg; ctx.fill();
  ctx.strokeStyle = isWinner ? '#FBBF24' : 'rgba(255,255,255,0.48)';
  ctx.lineWidth = isWinner ? 2.4 : 1.5; ctx.stroke();

  ctx.translate(cx, cy);
  const s = r / 22;
  ctx.scale(s, s);
  ctx.fillStyle = '#FFFDF7'; ctx.strokeStyle = '#FFFDF7'; ctx.lineWidth = 1.9; ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  if (badgeKind === 'egg') {
    ctx.beginPath(); ctx.ellipse(0, 1, 8.5, 11.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = pCol;
    ctx.beginPath(); ctx.arc(-3, -2, 2, 0, Math.PI * 2); ctx.arc(3.5, 2.5, 2.2, 0, Math.PI * 2); ctx.arc(-1, 6, 1.5, 0, Math.PI * 2); ctx.fill();
  } else if (badgeKind === 'train') {
    canvasRoundRect(ctx, -10, -5, 20, 10, 2.5); ctx.fill();
    ctx.fillRect(-10, -8, 6, 3);
    ctx.fillStyle = pCol; ctx.fillRect(-3, -3, 11, 4);
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath(); ctx.arc(-6, 7.5, 2.4, 0, Math.PI * 2); ctx.arc(6, 7.5, 2.4, 0, Math.PI * 2); ctx.fill();
  } else if (badgeKind === 'hex_corp' || badgeKind === 'hex_nature' || badgeKind === 'honey_hex') {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 6;
      const px = Math.cos(a) * 11, py = Math.sin(a) * 11;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
  } else if (badgeKind === 'origami') {
    ctx.beginPath(); ctx.moveTo(-11, 5); ctx.lineTo(11, 5); ctx.lineTo(7, 10); ctx.lineTo(-7, 10); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-1, 3); ctx.lineTo(-1, -11); ctx.lineTo(9, 3); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-3, 3); ctx.lineTo(-3, -7); ctx.lineTo(-9, 3); ctx.closePath(); ctx.globalAlpha = 0.72; ctx.fill();
  } else if (badgeKind === 'doubloon' || badgeKind === 'anchor_coin') {
    ctx.beginPath(); ctx.arc(0, -2, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-4.5, 4, 9, 5);
    ctx.fillStyle = pCol;
    ctx.beginPath(); ctx.arc(-2.6, -2, 1.8, 0, Math.PI * 2); ctx.arc(2.6, -2, 1.8, 0, Math.PI * 2); ctx.fill();
  } else if (badgeKind === 'sushi_badge') {
    ctx.beginPath(); ctx.ellipse(0, 0, 11, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0, 7.5, 5, 0, 0, Math.PI * 2); ctx.fillStyle = '#FB923C'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 2.8, 0, Math.PI * 2); ctx.fillStyle = '#22C55E'; ctx.fill();
  } else if (badgeKind === 'infinity_gem' || badgeKind === 'alula_gem') {
    canvasDrawFacetedGem(ctx, 0, 0, 11, 'sapphire', { customHex: isWinner ? '#F59E0B' : '#38BDF8', sparkle: true });
  } else if (badgeKind === 'medical_shield') {
    ctx.fillRect(-3.2, -9.5, 6.4, 19); ctx.fillRect(-9.5, -3.2, 19, 6.4);
  } else if (badgeKind === 'horseshoe') {
    ctx.lineWidth = 3.2; ctx.beginPath(); ctx.arc(0, 0, 9, Math.PI * 0.8, Math.PI * 2.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(-7.5, 5.5, 2, 0, Math.PI * 2); ctx.arc(7.5, 5.5, 2, 0, Math.PI * 2); ctx.fill();
  } else if (badgeKind === 'rune_stone') {
    ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-2, -11); ctx.lineTo(-2, 11); ctx.moveTo(-2, -9); ctx.lineTo(8, -3); ctx.lineTo(-2, 2); ctx.moveTo(-2, 1); ctx.lineTo(8, 10); ctx.stroke();
  } else if (badgeKind === 'lucky_card' || badgeKind === 'poker_chip') {
    canvasRoundRect(ctx, -7.5, -10.5, 15, 21, 2.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(4.5, 0); ctx.lineTo(0, 5); ctx.lineTo(-4.5, 0); ctx.closePath(); ctx.fill();
  } else if (badgeKind === 'cat_paw') {
    ctx.beginPath(); ctx.ellipse(0, 4, 6.5, 5, 0, 0, Math.PI * 2); ctx.fill();
    [[-6, -4], [0, -7], [6, -4]].forEach(([px, py]) => { ctx.beginPath(); ctx.arc(px, py, 2.5, 0, Math.PI * 2); ctx.fill(); });
  } else if (badgeKind === 'house_token') {
    ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(10, -1); ctx.lineTo(7, -1); ctx.lineTo(7, 9); ctx.lineTo(-7, 9); ctx.lineTo(-7, -1); ctx.lineTo(-10, -1); ctx.closePath(); ctx.fill();
  } else if (badgeKind === 'clock_gear') {
    ctx.beginPath(); ctx.arc(0, 0, 9.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -6); ctx.moveTo(0, 0); ctx.lineTo(5, 2); ctx.stroke();
  } else if (badgeKind === 'mind_orb') {
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, Math.PI * 2); ctx.fill();
  } else if (badgeKind === 'sheriff_star') {
    canvasDrawRoundedStar(ctx, 0, 0, 16, '#FEF08A');
  } else if (badgeKind === 'war_crest') {
    ctx.beginPath(); ctx.moveTo(-8, -8); ctx.lineTo(8, 8); ctx.moveTo(8, -8); ctx.lineTo(-8, 8); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, Math.PI * 2); ctx.fill();
  } else {
    canvasDrawRoyalCrown(ctx, 0, 1, 21, { fill: '#FEF08A', fillHi: '#FFFFFF', stroke: '#92400E' });
  }
  ctx.restore();
}

function drawCollectionGameCenterpiece(ctx, gameId, x, y, w, h, match, winner, pal, isDark) {
  const cx = x + w / 2, cy = y + h / 2;
  const meta = match.meta || {};
  ctx.save();
  canvasRoundRect(ctx, x, y, w, h, 16);
  ctx.clip();

  if (gameId === 'wyrmspan') {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#1C1116'); bg.addColorStop(1, '#0F090C');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);
    const caves = [
      { name: 'CAVERNA CARMESÍ',  c0: '#991B1B', c1: '#450A0A', egg: '#FCA5A5', dot: '#7F1D1D' },
      { name: 'GRUTA DORADA',     c0: '#B45309', c1: '#451A03', egg: '#FDE68A', dot: '#92400E' },
      { name: 'ABISMO AMATISTA',  c0: '#6B21A8', c1: '#2E1065', egg: '#D8B4FE', dot: '#581C87' },
    ];
    const cw = (w - 64) / 3;
    caves.forEach((cv, i) => {
      const gx = x + 20 + i * (cw + 12), gy = y + 24, gh = h - 48;
      ctx.beginPath();
      ctx.moveTo(gx, gy + gh); ctx.lineTo(gx, gy + 72);
      ctx.quadraticCurveTo(gx + cw / 2, gy - 12, gx + cw, gy + 72);
      ctx.lineTo(gx + cw, gy + gh); ctx.closePath();
      const cg = ctx.createRadialGradient(gx + cw / 2, gy + gh * 0.45, 10, gx + cw / 2, gy + gh * 0.5, cw * 0.72);
      cg.addColorStop(0, cv.c0); cg.addColorStop(1, cv.c1);
      ctx.fillStyle = cg; ctx.fill();
      ctx.strokeStyle = 'rgba(253,224,71,0.52)'; ctx.lineWidth = 1.6; ctx.stroke();

      [[-32, 18, -0.22, 17], [32, 18, 0.22, 17], [0, 8, 0, 22]].forEach(([dx, dy, rot, er]) => {
        ctx.save(); ctx.translate(gx + cw / 2 + dx, gy + gh * 0.55 + dy); ctx.rotate(rot);
        ctx.beginPath(); ctx.ellipse(0, 0, er * 0.76, er, 0, 0, Math.PI * 2);
        const eg = ctx.createRadialGradient(-er * 0.25, -er * 0.3, 2, 0, 0, er);
        eg.addColorStop(0, '#FFFDF7'); eg.addColorStop(0.55, cv.egg); eg.addColorStop(1, cv.dot);
        ctx.fillStyle = eg; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = cv.dot; ctx.globalAlpha = 0.55;
        ctx.beginPath(); ctx.arc(-3, -4, 2.6, 0, Math.PI * 2); ctx.arc(4, 3, 3, 0, Math.PI * 2); ctx.arc(-2, 7, 2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      [0.32, 0.50, 0.68].forEach((f) => {
        ctx.beginPath(); ctx.moveTo(gx + cw * f - 8, gy + 36); ctx.lineTo(gx + cw * f, gy + 58); ctx.lineTo(gx + cw * f + 8, gy + 36); ctx.closePath(); ctx.fill();
      });
      ctx.textAlign = 'center'; ctx.font = '800 10.5px "IBM Plex Mono", monospace'; ctx.fillStyle = '#FEF08A';
      ctx.fillText(cv.name, gx + cw / 2, gy + gh - 14);
    });

  } else if (gameId === 'ttr_europa') {
    const bg = ctx.createLinearGradient(x, y, x + w, y + h);
    bg.addColorStop(0, '#102242'); bg.addColorStop(0.55, '#19355E'); bg.addColorStop(1, '#0C1A33');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(253,224,71,0.10)'; ctx.lineWidth = 1;
    for (let gy = y + 40; gy < y + h; gy += 48) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke(); }

    const cities = [
      { n: 'LISBOA',    rx: 0.09, ry: 0.72 }, { n: 'MADRID',    rx: 0.21, ry: 0.68 },
      { n: 'LONDRES',   rx: 0.26, ry: 0.24 }, { n: 'PARÍS',     rx: 0.36, ry: 0.44 },
      { n: 'ÁMSTERDAM', rx: 0.44, ry: 0.22 }, { n: 'ZÚRICH',    rx: 0.50, ry: 0.56 },
      { n: 'BERLÍN',    rx: 0.61, ry: 0.26 }, { n: 'ROMA',      rx: 0.57, ry: 0.78 },
      { n: 'VIENA',     rx: 0.70, ry: 0.48 }, { n: 'ESTAMBUL',  rx: 0.89, ry: 0.70 },
    ];
    const routes = [
      [0,1,'#F59E0B'], [1,3,'#EF4444'], [2,3,'#38BDF8'], [2,4,'#22C55E'], [3,5,'#F59E0B'],
      [4,6,'#A855F7'], [3,6,'#38BDF8'], [5,7,'#22C55E'], [5,8,'#EF4444'], [6,8,'#F59E0B'], [7,9,'#38BDF8'], [8,9,'#EF4444'],
    ];
    const pt = (c) => [x + c.rx * w, y + c.ry * (h - 26) + 8];
    routes.forEach(([a, b, col]) => {
      const [ax, ay] = pt(cities[a]), [bx, by] = pt(cities[b]);
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 4.2; ctx.setLineDash([12, 6]);
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      ctx.setLineDash([]);
    });
    cities.forEach((c) => {
      const [px, py] = pt(c);
      ctx.beginPath(); ctx.arc(px, py, 7.5, 0, Math.PI * 2); ctx.fillStyle = '#FEF08A'; ctx.fill();
      ctx.strokeStyle = '#78350F'; ctx.lineWidth = 2; ctx.stroke();
      ctx.textAlign = 'center'; ctx.font = '800 9.5px "IBM Plex Mono", monospace'; ctx.fillStyle = '#FFFDF7';
      ctx.fillText(c.n, px, py + 19);
    });
    ctx.textAlign = 'center'; ctx.font = '800 10.5px "IBM Plex Mono", monospace'; ctx.fillStyle = '#FDE68A';
    ctx.fillText('ORIENT EXPRESS  ·  RED FERROVIARIA DE EUROPA  ·  1900', cx, y + h - 14);

  } else if (gameId === 'terraforming_mars') {
    const bg = ctx.createRadialGradient(cx, cy, 24, cx, cy, w * 0.6);
    bg.addColorStop(0, '#1D1426'); bg.addColorStop(1, '#080A12');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);
    for (let i = 0; i < 36; i++) {
      const sx = x + ((i * 197) % w), sy = y + ((i * 89) % h);
      ctx.fillStyle = `rgba(255,255,255,${0.25 + (i % 4) * 0.15})`;
      ctx.beginPath(); ctx.arc(sx, sy, 1.1 + (i % 2) * 0.6, 0, Math.PI * 2); ctx.fill();
    }
    const mr = Math.min(96, h * 0.36);
    ctx.save();
    const atm = ctx.createRadialGradient(cx, cy, mr * 0.88, cx, cy, mr * 1.28);
    atm.addColorStop(0, 'rgba(56,189,248,0.44)'); atm.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = atm; ctx.beginPath(); ctx.arc(cx, cy, mr * 1.28, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, mr, 0, Math.PI * 2);
    const mg = ctx.createRadialGradient(cx - mr * 0.32, cy - mr * 0.32, mr * 0.1, cx, cy, mr);
    mg.addColorStop(0, '#FB923C'); mg.addColorStop(0.55, '#C2410C'); mg.addColorStop(1, '#45120A');
    ctx.fillStyle = mg; ctx.fill(); ctx.clip();
    ctx.fillStyle = 'rgba(14,165,233,0.72)';
    ctx.beginPath(); ctx.ellipse(cx - 28, cy + 16, 44, 24, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 38, cy - 26, 32, 18, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(34,197,94,0.68)';
    ctx.beginPath(); ctx.ellipse(cx + 12, cy + 28, 34, 16, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx - 32, cy - 24, 26, 14, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(248,250,252,0.78)';
    ctx.beginPath(); ctx.ellipse(cx, cy - mr + 8, 38, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    const mapNm = String(meta.map || 'Tharsis').toUpperCase();
    const genStr = meta.generations ? `GEN ${meta.generations}` : 'MARTE';
    const drawTeleBox = (bx, by, bw, bh, lbl, val, col) => {
      canvasRoundRect(ctx, bx, by, bw, bh, 10);
      ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fill();
      ctx.strokeStyle = col + '66'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.textAlign = 'left'; ctx.font = '800 9.5px "IBM Plex Mono", monospace'; ctx.fillStyle = col;
      ctx.fillText(lbl, bx + 14, by + 20);
      ctx.font = '800 20px "Space Grotesk", sans-serif'; ctx.fillStyle = '#FFFFFF';
      ctx.fillText(val, bx + 14, by + 46);
    };
    drawTeleBox(x + 26, y + 48, 214, 62, 'SECTOR PLANETARIO', mapNm, '#FB923C');
    drawTeleBox(x + 26, y + 126, 214, 62, 'CRONOLOGÍA', genStr, '#FDE047');
    drawTeleBox(x + w - 240, y + 32, 214, 54, 'OXÍGENO ATM.', '14 %  ●', '#4ADE80');
    drawTeleBox(x + w - 240, y + 98, 214, 54, 'TEMPERATURA', '+8 °C  ●', '#FB923C');
    drawTeleBox(x + w - 240, y + 164, 214, 54, 'OCÉANOS', '9 / 9  ●', '#38BDF8');

  } else if (gameId === 'harmonies') {
    const bg = ctx.createRadialGradient(cx, cy, 20, cx, cy, w * 0.62);
    bg.addColorStop(0, '#1D4D4A'); bg.addColorStop(1, '#0C2528');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);

    const drawHex3D = (hx, hy, hr, colTop, colSide, kind) => {
      ctx.save(); ctx.translate(hx, hy);
      const hexPath = (dy, r) => {
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 - Math.PI / 6;
          const px = Math.cos(a) * r, py = Math.sin(a) * r + dy;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
      };
      hexPath(8, hr); ctx.fillStyle = colSide; ctx.fill();
      hexPath(0, hr); ctx.fillStyle = colTop; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.42)'; ctx.lineWidth = 1.4; ctx.stroke();

      if (kind === 'tree') {
        ctx.fillStyle = '#92400E'; ctx.fillRect(-5, -4, 10, 14);
        ctx.beginPath(); ctx.arc(0, -10, 14, 0, Math.PI * 2); ctx.fillStyle = '#16A34A'; ctx.fill();
        ctx.strokeStyle = '#BBF7D0'; ctx.lineWidth = 1.2; ctx.stroke();
      } else if (kind === 'mountain') {
        ctx.beginPath(); ctx.moveTo(-16, 10); ctx.lineTo(0, -16); ctx.lineTo(16, 10); ctx.closePath();
        ctx.fillStyle = '#94A3B8'; ctx.fill();
        ctx.beginPath(); ctx.moveTo(-5, -8); ctx.lineTo(0, -16); ctx.lineTo(5, -8); ctx.closePath(); ctx.fillStyle = '#FFFFFF'; ctx.fill();
      } else if (kind === 'house') {
        ctx.fillStyle = '#DC2626'; ctx.fillRect(-11, -4, 22, 14);
        ctx.beginPath(); ctx.moveTo(-14, -4); ctx.lineTo(0, -15); ctx.lineTo(14, -4); ctx.closePath(); ctx.fillStyle = '#991B1B'; ctx.fill();
      } else if (kind === 'field') {
        ctx.strokeStyle = '#FEF08A'; ctx.lineWidth = 2;
        [-8, 0, 8].forEach((ox) => { ctx.beginPath(); ctx.moveTo(ox, 9); ctx.lineTo(ox, -9); ctx.stroke(); });
      } else {
        ctx.strokeStyle = '#BAE6FD'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(-14, 2); ctx.quadraticCurveTo(-5, -6, 0, 2); ctx.quadraticCurveTo(6, 9, 14, 0); ctx.stroke();
      }
      ctx.restore();
    };
    const hr = 42, dx = hr * 1.78, dy = hr * 1.54;
    [
      [cx - dx, cy, '#38BDF8', '#0369A1', 'water'],
      [cx - dx / 2, cy - dy, '#86EFAC', '#15803D', 'tree'],
      [cx + dx / 2, cy - dy, '#CBD5E1', '#475569', 'mountain'],
      [cx, cy, '#FDE047', '#B45309', 'field'],
      [cx + dx, cy, '#FCA5A5', '#991B1B', 'house'],
      [cx - dx / 2, cy + dy, '#38BDF8', '#0369A1', 'water'],
      [cx + dx / 2, cy + dy, '#86EFAC', '#15803D', 'tree'],
    ].forEach(([tx, ty, c1, c2, k]) => drawHex3D(tx, ty, hr, c1, c2, k));

    const sideTxt = meta.boardSide === 'B' ? 'CARA B · ISLAS' : 'CARA A · RÍO';
    ctx.textAlign = 'center'; ctx.font = '800 10.5px "IBM Plex Mono", monospace'; ctx.fillStyle = '#FEF08A';
    ctx.fillText(`${sideTxt}${meta.spirit ? '  ·  ✦ ESPÍRITU ACTIVO' : ''}  ·  5 HÁBITATS`, cx, y + h - 14);

  } else if (gameId === 'oceanos_de_papel') {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#0C2D57'); bg.addColorStop(0.55, '#0E4D82'); bg.addColorStop(1, '#072240');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);
    [[0.62, '#1D6FA5', '#155885'], [0.74, '#0284C7', '#0369A1'], [0.86, '#38BDF8', '#0EA5E9']].forEach(([yf, cA, cB], row) => {
      const wy = y + h * yf;
      for (let i = 0; i < 9; i++) {
        const bx = x + i * (w / 8) - 20;
        ctx.beginPath(); ctx.moveTo(bx, wy + 55); ctx.lineTo(bx + w / 16, wy - (row % 2 === 0 ? 18 : 12)); ctx.lineTo(bx + w / 8, wy + 55); ctx.closePath();
        ctx.fillStyle = i % 2 === 0 ? cA : cB; ctx.fill();
      }
    });
    ctx.beginPath(); ctx.arc(x + 98, y + 66, 26, 0, Math.PI * 2); ctx.fillStyle = '#FDE047'; ctx.fill();

    ctx.save(); ctx.translate(cx, cy - 6);
    ctx.beginPath(); ctx.moveTo(-64, 18); ctx.lineTo(64, 18); ctx.lineTo(42, 48); ctx.lineTo(-42, 48); ctx.closePath();
    ctx.fillStyle = '#F8FAFC'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(64, 18); ctx.lineTo(42, 48); ctx.lineTo(0, 48); ctx.closePath();
    ctx.fillStyle = '#CBD5E1'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-4, 15); ctx.lineTo(-4, -56); ctx.lineTo(52, 15); ctx.closePath();
    ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-10, 15); ctx.lineTo(-10, -38); ctx.lineTo(-48, 15); ctx.closePath();
    ctx.fillStyle = '#E2E8F0'; ctx.fill();
    ctx.restore();

    ctx.save(); ctx.translate(x + 170, cy + 28);
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(28, 0); ctx.lineTo(18, 22); ctx.lineTo(-18, 22); ctx.lineTo(-28, 0); ctx.closePath();
    ctx.fillStyle = '#F97316'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-26, -2); ctx.lineTo(-42, -24); ctx.lineTo(-20, -18); ctx.closePath();
    ctx.moveTo(26, -2); ctx.lineTo(42, -24); ctx.lineTo(20, -18); ctx.closePath();
    ctx.fillStyle = '#EA580C'; ctx.fill();
    ctx.restore();

    ctx.save(); ctx.translate(x + w - 170, cy + 16);
    ctx.beginPath(); ctx.moveTo(-36, 0); ctx.lineTo(12, -26); ctx.lineTo(40, 0); ctx.lineTo(12, 26); ctx.closePath();
    ctx.fillStyle = '#38BDF8'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-36, 0); ctx.lineTo(-56, -20); ctx.lineTo(-48, 0); ctx.lineTo(-56, 20); ctx.closePath();
    ctx.fillStyle = '#0284C7'; ctx.fill();
    ctx.restore();

  } else if (gameId === 'skull_king') {
    const bg = ctx.createRadialGradient(cx, cy, 18, cx, cy, w * 0.62);
    bg.addColorStop(0, '#361214'); bg.addColorStop(1, '#12080A');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);

    ctx.save(); ctx.translate(cx, cy);
    [-1, 1].forEach((dir) => {
      ctx.save(); ctx.rotate(dir * 0.68);
      ctx.fillStyle = '#CBD5E1';
      ctx.beginPath(); ctx.moveTo(-5, -82); ctx.quadraticCurveTo(10, -30, 5, 42); ctx.lineTo(-5, 42); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#D97706'; ctx.fillRect(-14, 38, 28, 7); ctx.fillRect(-4, 44, 8, 22);
      ctx.restore();
    });
    ctx.beginPath(); ctx.arc(0, -10, 38, 0, Math.PI * 2); ctx.fillStyle = '#FAF3E1'; ctx.fill();
    ctx.strokeStyle = '#78350F'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillRect(-20, 22, 40, 20); ctx.strokeRect(-20, 22, 40, 20);
    ctx.fillStyle = '#18100E';
    ctx.beginPath(); ctx.arc(-14, -8, 9, 0, Math.PI * 2); ctx.arc(14, -8, 9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(-5, 14); ctx.lineTo(5, 14); ctx.closePath(); ctx.fill();
    [-10, 0, 10].forEach((tx) => { ctx.fillRect(tx - 1, 24, 2, 16); });
    canvasDrawRoyalCrown(ctx, 0, -52, 46, { fill: '#F59E0B', fillHi: '#FEF08A', stroke: '#78350F' });
    ctx.restore();

    [[x + 150, 'PIRATAS', 'Vencen a Sirenas', '#DC2626'], [x + w - 150, 'SIRENAS', 'Capturan al Rey', '#0284C7']].forEach(([px, t1, t2, col]) => {
      canvasRoundRect(ctx, px - 92, cy - 36, 184, 72, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.textAlign = 'center';
      ctx.font = '800 13px "IBM Plex Mono", monospace'; ctx.fillStyle = '#FEF08A'; ctx.fillText(t1, px, cy - 4);
      ctx.font = '700 10.5px "IBM Plex Mono", monospace'; ctx.fillStyle = '#E2E8F0'; ctx.fillText(t2, px, cy + 18);
    });

  } else if (gameId === 'sushi_go') {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#2B1418'); bg.addColorStop(1, '#1A0B0E');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);

    [0.16, 0.38, 0.62, 0.84].forEach((f) => {
      const lx = x + w * f;
      ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(lx, y); ctx.lineTo(lx, y + 18); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(lx, y + 36, 17, 20, 0, 0, Math.PI * 2);
      const lg = ctx.createRadialGradient(lx, y + 34, 2, lx, y + 36, 22);
      lg.addColorStop(0, '#FEF08A'); lg.addColorStop(0.45, '#EF4444'); lg.addColorStop(1, '#991B1B');
      ctx.fillStyle = lg; ctx.fill();
      ctx.fillStyle = '#18181B'; ctx.fillRect(lx - 9, y + 15, 18, 4); ctx.fillRect(lx - 9, y + 54, 18, 4);
    });

    const dishes = ['MAKI', 'TEMPURA', 'SASHIMI', 'NIGIRI', 'GYOZA', 'PUDDING'];
    const step = (w - 84) / 6;
    const py = y + h * 0.64;
    ctx.fillStyle = '#6B341E'; ctx.fillRect(x, py + 24, w, h - (py + 24 - y));
    ctx.fillStyle = '#F59E0B'; ctx.fillRect(x, py + 24, w, 2.5);

    dishes.forEach((nm, i) => {
      const dx = x + 42 + (i + 0.5) * step;
      ctx.beginPath(); ctx.ellipse(dx, py + 18, 42, 11, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#F8FAFC'; ctx.fill(); ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 1.4; ctx.stroke();

      ctx.save(); ctx.translate(dx, py + 4);
      if (i === 0) {
        ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI * 2); ctx.fillStyle = '#14261C'; ctx.fill();
        ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fillStyle = '#FFFDF7'; ctx.fill();
        ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fillStyle = '#FB7185'; ctx.fill();
      } else if (i === 1) {
        ctx.beginPath(); ctx.ellipse(0, 0, 22, 11, -0.2, 0, Math.PI * 2); ctx.fillStyle = '#F59E0B'; ctx.fill();
        ctx.beginPath(); ctx.moveTo(18, -2); ctx.lineTo(30, -10); ctx.lineTo(28, 4); ctx.closePath(); ctx.fillStyle = '#EF4444'; ctx.fill();
      } else if (i === 2) {
        canvasRoundRect(ctx, -22, -10, 44, 20, 8); ctx.fillStyle = '#FB923C'; ctx.fill();
        ctx.strokeStyle = '#FFF7ED'; ctx.lineWidth = 2;
        [-12, -2, 8].forEach((ox) => { ctx.beginPath(); ctx.moveTo(ox, -9); ctx.lineTo(ox + 6, 9); ctx.stroke(); });
      } else if (i === 3) {
        canvasRoundRect(ctx, -18, 0, 36, 13, 6); ctx.fillStyle = '#FFFFFF'; ctx.fill();
        canvasRoundRect(ctx, -20, -10, 40, 13, 6); ctx.fillStyle = '#EF4444'; ctx.fill();
        ctx.fillStyle = '#18181B'; ctx.fillRect(-4, -10, 8, 23);
      } else if (i === 4) {
        ctx.beginPath(); ctx.arc(0, 8, 21, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#FDE68A'; ctx.fill();
        ctx.strokeStyle = '#B45309'; ctx.lineWidth = 1.6; ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(-16, 12); ctx.lineTo(-12, -12); ctx.lineTo(12, -12); ctx.lineTo(16, 12); ctx.closePath();
        ctx.fillStyle = '#FDE047'; ctx.fill();
        ctx.beginPath(); ctx.ellipse(0, -12, 12, 4.5, 0, 0, Math.PI * 2); ctx.fillStyle = '#92400E'; ctx.fill();
      }
      ctx.restore();
      ctx.textAlign = 'center'; ctx.font = '800 9.5px "IBM Plex Mono", monospace'; ctx.fillStyle = '#FEF3C7';
      ctx.fillText(nm, dx, py + 44);
    });

  } else if (gameId === 'faraway') {
    const sky = ctx.createLinearGradient(x, y, x, y + h);
    sky.addColorStop(0, '#1E1B4B'); sky.addColorStop(0.5, '#6D28D9'); sky.addColorStop(0.85, '#F59E0B'); sky.addColorStop(1, '#FEF3C7');
    ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);

    ctx.beginPath(); ctx.arc(cx - 56, y + 72, 28, 0, Math.PI * 2); ctx.fillStyle = '#FEF08A'; ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 56, y + 72, 24, 0, Math.PI * 2); ctx.fillStyle = '#E0E7FF'; ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 66, y + 66, 20, 0, Math.PI * 2); ctx.fillStyle = '#3730A3'; ctx.fill();

    ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + h * 0.56);
    ctx.quadraticCurveTo(x + w * 0.24, y + h * 0.42, cx, y + h * 0.58);
    ctx.quadraticCurveTo(x + w * 0.78, y + h * 0.40, x + w, y + h * 0.54);
    ctx.lineTo(x + w, y + h); ctx.closePath();
    ctx.fillStyle = '#1E163B'; ctx.fill();

    const romans = ['VIII', 'VII', 'VI', 'V', 'IV', 'III', 'II', 'I'];
    const biCols = ['#EF4444', '#22C55E', '#38BDF8', '#F59E0B'];
    const ty = y + h * 0.72;
    ctx.strokeStyle = 'rgba(254,240,138,0.65)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(x + 70, ty); ctx.lineTo(x + w - 70, ty); ctx.stroke();
    romans.forEach((rm, i) => {
      const rx = x + 70 + (i / 7) * (w - 140);
      ctx.beginPath(); ctx.arc(rx, ty, 20, 0, Math.PI * 2);
      ctx.fillStyle = biCols[i % 4]; ctx.fill();
      ctx.strokeStyle = '#FEF08A'; ctx.lineWidth = 2; ctx.stroke();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '800 12px "IBM Plex Mono", monospace'; ctx.fillStyle = '#FFFFFF';
      ctx.fillText(rm, rx, ty + 0.5);
    });
    ctx.textBaseline = 'alphabetic';
    ctx.font = '800 10.5px "IBM Plex Mono", monospace'; ctx.fillStyle = '#FEF08A';
    ctx.fillText('RECORRIDO INVERSO DE PUNTUACIÓN  ·  VIII  →  I', cx, y + h - 16);

  } else if (gameId === 'propolis') {
    const bg = ctx.createRadialGradient(cx, cy, 20, cx, cy, w * 0.6);
    bg.addColorStop(0, '#5C3409'); bg.addColorStop(1, '#241203');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);

    const hr = 44, dx = hr * 1.80, dy = hr * 1.56;
    [
      [cx, cy, '#F59E0B', true],
      [cx - dx, cy, '#D97706', false], [cx + dx, cy, '#D97706', false],
      [cx - dx / 2, cy - dy, '#B45309', false], [cx + dx / 2, cy - dy, '#B45309', false],
      [cx - dx / 2, cy + dy, '#B45309', false], [cx + dx / 2, cy + dy, '#B45309', false],
    ].forEach(([hx, hy, fill, isCenter]) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 6;
        const px = hx + Math.cos(a) * hr, py = hy + Math.sin(a) * hr;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = fill; ctx.fill();
      ctx.strokeStyle = '#FEF08A'; ctx.lineWidth = isCenter ? 3 : 1.6; ctx.stroke();
    });

    ctx.save(); ctx.translate(cx, cy);
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.beginPath(); ctx.ellipse(-15, -10, 14, 7, -0.5, 0, Math.PI * 2); ctx.ellipse(15, -10, 14, 7, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 4, 13, 18, 0, 0, Math.PI * 2); ctx.fillStyle = '#FACC15'; ctx.fill();
    ctx.fillStyle = '#1C1104'; ctx.fillRect(-12, -2, 24, 4); ctx.fillRect(-11, 6, 22, 4);
    ctx.beginPath(); ctx.arc(0, -14, 8, 0, Math.PI * 2); ctx.fillStyle = '#1C1104'; ctx.fill();
    canvasDrawRoyalCrown(ctx, 0, -24, 18, { fill: '#FEF08A', fillHi: '#FFFFFF', stroke: '#92400E' });
    ctx.restore();

  } else if (gameId === 'take_time') {
    const bg = ctx.createRadialGradient(cx, cy, 16, cx, cy, w * 0.62);
    bg.addColorStop(0, '#1B2D63'); bg.addColorStop(1, '#070C1F');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);

    const dr = Math.min(108, h * 0.41);
    ctx.beginPath(); ctx.arc(cx, cy, dr, 0, Math.PI * 2); ctx.fillStyle = '#0D1736'; ctx.fill();
    ctx.strokeStyle = '#E6C882'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, dr - 10, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(253,224,71,0.45)'; ctx.lineWidth = 1; ctx.stroke();

    const rom = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '800 12px "IBM Plex Mono", monospace';
    rom.forEach((rTxt, i) => {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.fillStyle = i % 3 === 0 ? '#FEF08A' : 'rgba(226,232,240,0.75)';
      ctx.fillText(rTxt, cx + Math.cos(a) * (dr - 22), cy + Math.sin(a) * (dr - 22));
    });
    const clkNum = Number(meta.clock) || 3;
    const chpNum = Number(meta.chapter) || 1;
    const hAng = ((chpNum % 12) / 12) * Math.PI * 2 - Math.PI / 2;
    const mAng = ((clkNum % 12) / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hAng) * (dr * 0.48), cy + Math.sin(hAng) * (dr * 0.48)); ctx.stroke();
    ctx.strokeStyle = '#BAE6FD'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(mAng) * (dr * 0.68), cy + Math.sin(mAng) * (dr * 0.68)); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 6.5, 0, Math.PI * 2); ctx.fillStyle = '#FEF08A'; ctx.fill();

    [[x + 146, 'CAPÍTULO', `CAP. ${chpNum}`, '#FDE047'], [x + w - 146, 'RELOJ', `RELOJ ${clkNum}`, '#93C5FD']].forEach(([px, l1, v1, col]) => {
      canvasRoundRect(ctx, px - 86, cy - 34, 172, 68, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fill(); ctx.strokeStyle = col + '66'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.font = '800 10px "IBM Plex Mono", monospace'; ctx.fillStyle = col; ctx.fillText(l1, px, cy - 12);
      ctx.font = `700 24px ${SHARE_FONT_CLAIM}`; ctx.fillStyle = '#FFFFFF'; ctx.fillText(v1, px, cy + 14);
    });

  } else if (gameId === 'the_mind') {
    const bg = ctx.createRadialGradient(cx, cy, 12, cx, cy, w * 0.6);
    bg.addColorStop(0, '#311B69'); bg.addColorStop(1, '#09061A');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);

    [46, 78, 112, 148, 186].forEach((rr, idx) => {
      ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2);
      ctx.strokeStyle = idx % 2 === 0 ? 'rgba(167,139,250,0.34)' : 'rgba(244,114,182,0.22)';
      ctx.lineWidth = 1.5; ctx.stroke();
    });
    const lvl = Number(meta.level) || 8;
    const tgt = Number(meta.targetLevel) || 12;
    ctx.beginPath(); ctx.arc(cx, cy, 56, 0, Math.PI * 2); ctx.fillStyle = '#1E1145'; ctx.fill();
    ctx.strokeStyle = '#F472B6'; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 10px "IBM Plex Mono", monospace'; ctx.fillStyle = '#F9A8D4'; ctx.fillText('NIVEL', cx, cy - 22);
    ctx.font = '800 38px "Space Grotesk", sans-serif'; ctx.fillStyle = '#FFFFFF'; ctx.fillText(`${lvl}/${tgt}`, cx, cy + 8);

    const lives = meta.livesLeft !== undefined ? `${meta.livesLeft} ♥` : '♥';
    const shur = meta.shurikensLeft !== undefined ? `${meta.shurikensLeft} ✦` : '✦';
    [[x + 150, 'VIDAS RESTANTES', lives, '#FB7185'], [x + w - 150, 'SHURIKENS', shur, '#38BDF8']].forEach(([px, l1, v1, col]) => {
      canvasRoundRect(ctx, px - 86, cy - 34, 172, 68, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fill(); ctx.strokeStyle = col + '66'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.font = '800 9.5px "IBM Plex Mono", monospace'; ctx.fillStyle = col; ctx.fillText(l1, px, cy - 12);
      ctx.font = '800 24px "Space Grotesk", sans-serif'; ctx.fillStyle = '#FFFFFF'; ctx.fillText(v1, px, cy + 14);
    });

  } else if (gameId === 'splendor_marvel') {
    const bg = ctx.createRadialGradient(cx, cy, 18, cx, cy, w * 0.62);
    bg.addColorStop(0, '#3B111C'); bg.addColorStop(0.55, '#17122B'); bg.addColorStop(1, '#090914');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      ctx.strokeStyle = 'rgba(251,191,36,0.14)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * w, cy + Math.sin(a) * w); ctx.stroke();
    }
    const stones = [
      { n: 'ESPACIO', hex: '#2563EB' }, { n: 'REALIDAD', hex: '#DC2626' }, { n: 'PODER', hex: '#9333EA' },
      { n: 'TIEMPO',  hex: '#16A34A' }, { n: 'ALMA',     hex: '#EA580C' }, { n: 'MENTE', hex: '#EAB308' },
    ];
    const span = w - 160;
    stones.forEach((st, i) => {
      const gx = x + 80 + (i / 5) * span;
      const gy = cy + Math.sin((i / 5) * Math.PI) * -32 + 6;
      const gl = ctx.createRadialGradient(gx, gy, 4, gx, gy, 40);
      gl.addColorStop(0, st.hex + 'AA'); gl.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(gx, gy, 40, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(gx, gy, 28, 0, Math.PI * 2); ctx.fillStyle = '#120F1C'; ctx.fill();
      ctx.strokeStyle = '#FDE047'; ctx.lineWidth = 2.2; ctx.stroke();
      canvasDrawFacetedGem(ctx, gx, gy, 20, 'sapphire', { customHex: st.hex, sparkle: true });
      ctx.textAlign = 'center'; ctx.font = '800 9.5px "IBM Plex Mono", monospace'; ctx.fillStyle = '#FEF08A';
      ctx.fillText(st.n, gx, gy + 44);
    });

  } else if (gameId === 'virus') {
    ctx.fillStyle = '#071B24'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(52,211,153,0.45)'; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x, cy - 58); ctx.lineTo(x + w * 0.22, cy - 58); ctx.lineTo(x + w * 0.25, cy - 92);
    ctx.lineTo(x + w * 0.28, cy - 32); ctx.lineTo(x + w * 0.31, cy - 58); ctx.lineTo(x + w * 0.68, cy - 58);
    ctx.lineTo(x + w * 0.71, cy - 92); ctx.lineTo(x + w * 0.74, cy - 32); ctx.lineTo(x + w * 0.77, cy - 58); ctx.lineTo(x + w, cy - 58);
    ctx.stroke();

    const organs = [
      { n: 'CORAZÓN', col: '#EF4444', sym: 'heart' }, { n: 'CEREBRO', col: '#3B82F6', sym: 'brain' },
      { n: 'HUESO',   col: '#EAB308', sym: 'bone' },  { n: 'ESTÓMAGO', col: '#22C55E', sym: 'stomach' },
    ];
    const step = (w - 110) / 4;
    organs.forEach((og, i) => {
      const ox = x + 55 + (i + 0.5) * step, oy = cy + 12;
      ctx.beginPath(); ctx.arc(ox, oy, 42, 0, Math.PI * 2);
      ctx.fillStyle = og.col + '26'; ctx.fill();
      ctx.strokeStyle = og.col; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.save(); ctx.translate(ox, oy);
      ctx.fillStyle = og.col; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.6;
      if (og.sym === 'heart') {
        canvasDrawReputationHeart(ctx, 0, 2, 19, { fill0: '#FECDD3', fill1: '#EF4444', stroke: '#991B1B' });
      } else if (og.sym === 'brain') {
        ctx.beginPath(); ctx.arc(-7, -2, 11, 0, Math.PI * 2); ctx.arc(7, -2, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (og.sym === 'bone') {
        ctx.fillRect(-13, -4, 26, 8);
        [[-13, -4], [-13, 4], [13, -4], [13, 4]].forEach(([bx, by]) => { ctx.beginPath(); ctx.arc(bx, by, 5, 0, Math.PI * 2); ctx.fill(); });
      } else {
        ctx.beginPath(); ctx.arc(0, 2, 14, -0.3, Math.PI * 1.4); ctx.quadraticCurveTo(10, -14, 14, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
      ctx.textAlign = 'center'; ctx.font = '800 10px "IBM Plex Mono", monospace'; ctx.fillStyle = '#E0F2FE';
      ctx.fillText(`✓ ${og.n}`, ox, oy + 58);
    });

  } else if (gameId === 'unstable_unicorns') {
    const bg = ctx.createLinearGradient(x, y, x + w, y + h);
    bg.addColorStop(0, '#2D1047'); bg.addColorStop(0.5, '#4A186B'); bg.addColorStop(1, '#1A2456');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);

    ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#38BDF8', '#A855F7'].forEach((c, idx) => {
      ctx.beginPath(); ctx.arc(cx, y + h + 18, 224 - idx * 14, Math.PI * 1.08, Math.PI * 1.92);
      ctx.strokeStyle = c; ctx.lineWidth = 12; ctx.globalAlpha = 0.78; ctx.stroke();
    });
    ctx.globalAlpha = 1;

    ctx.beginPath(); ctx.arc(cx, cy + 12, 62, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFDF9'; ctx.fill(); ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 3.2; ctx.stroke();
    ctx.save(); ctx.translate(cx, cy + 16);
    ctx.beginPath(); ctx.moveTo(4, -24); ctx.lineTo(24, -52); ctx.lineTo(13, -18); ctx.closePath();
    ctx.fillStyle = '#F59E0B'; ctx.fill(); ctx.strokeStyle = '#92400E'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-22, 30); ctx.quadraticCurveTo(-24, -18, 4, -26); ctx.lineTo(28, -4);
    ctx.quadraticCurveTo(28, 8, 14, 10); ctx.lineTo(4, 30); ctx.closePath();
    ctx.fillStyle = '#E879F9'; ctx.fill(); ctx.strokeStyle = '#701A75'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(8, -10, 3.2, 0, Math.PI * 2); ctx.fillStyle = '#1E1033'; ctx.fill();
    ctx.restore();

  } else if (gameId === 'odin') {
    const bg = ctx.createRadialGradient(cx, cy, 18, cx, cy, w * 0.62);
    bg.addColorStop(0, '#252B36'); bg.addColorStop(1, '#0E1117');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);

    ctx.save(); ctx.translate(cx, cy - 6);
    ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 5; ctx.lineJoin = 'round';
    [[0, -24], [-22, 16], [22, 16]].forEach(([tx, ty]) => {
      ctx.beginPath(); ctx.moveTo(tx, ty - 34); ctx.lineTo(tx + 34, ty + 24); ctx.lineTo(tx - 34, ty + 24); ctx.closePath(); ctx.stroke();
    });
    ctx.restore();

    [-1, 1].forEach((dir) => {
      ctx.save(); ctx.translate(cx + dir * 210, cy - 10); ctx.scale(dir, 1);
      ctx.fillStyle = '#090B0F'; ctx.strokeStyle = 'rgba(251,191,36,0.55)'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-40, 26); ctx.quadraticCurveTo(-12, -26, 42, -32); ctx.quadraticCurveTo(18, 2, 12, 24);
      ctx.quadraticCurveTo(-8, 12, -40, 26); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    });
    ctx.textAlign = 'center'; ctx.font = '800 11px "IBM Plex Mono", monospace'; ctx.fillStyle = '#FDE68A';
    ctx.fillText('ᚠ  ᚢ  ᚦ  ᚨ  ᚱ  ᚲ   ·   HUGINN & MUNINN   ·   ᚷ  ᚹ  ᚺ  ᚾ  ᛁ  ᛃ', cx, y + h - 16);

  } else if (gameId === 'flip_7') {
    const bg = ctx.createRadialGradient(cx, cy, 18, cx, cy, w * 0.6);
    bg.addColorStop(0, '#5A1123'); bg.addColorStop(1, '#1F060D');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);

    const cardCols = ['#0284C7', '#16A34A', '#EA580C', '#9333EA', '#E11D48', '#D97706', '#0F172A'];
    for (let i = 0; i < 7; i++) {
      const ang = ((i - 3) * 11 * Math.PI) / 180;
      ctx.save();
      ctx.translate(cx + (i - 3) * 66, cy + Math.abs(i - 3) * 10);
      ctx.rotate(ang);
      ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
      canvasRoundRect(ctx, -38, -56, 76, 112, 10);
      ctx.fillStyle = '#FFFDF7'; ctx.fill();
      ctx.strokeStyle = '#FDE047'; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(cx + (i - 3) * 66, cy + Math.abs(i - 3) * 10);
      ctx.rotate(ang);
      canvasRoundRect(ctx, -31, -49, 62, 98, 7);
      ctx.fillStyle = cardCols[i]; ctx.fill();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `400 42px ${SHARE_FONT_BAZAAR}`; ctx.fillStyle = '#FFFFFF';
      ctx.fillText(String(i + 1), 0, 2);
      ctx.restore();
    }

  } else if (gameId === 'exploding_kittens') {
    const bg = ctx.createRadialGradient(cx, cy, 18, cx, cy, w * 0.6);
    bg.addColorStop(0, '#4A120E'); bg.addColorStop(1, '#170707');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);

    ctx.save(); ctx.translate(cx, cy + 16);
    ctx.beginPath(); ctx.moveTo(-36, -34); ctx.lineTo(-46, -64); ctx.lineTo(-14, -46); ctx.closePath();
    ctx.moveTo(36, -34); ctx.lineTo(46, -64); ctx.lineTo(14, -46); ctx.closePath();
    ctx.fillStyle = '#18181B'; ctx.fill(); ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 54, 0, Math.PI * 2);
    const bg2 = ctx.createRadialGradient(-16, -18, 6, 0, 0, 56);
    bg2.addColorStop(0, '#52525B'); bg2.addColorStop(0.5, '#18181B'); bg2.addColorStop(1, '#09090B');
    ctx.fillStyle = bg2; ctx.fill(); ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath(); ctx.arc(-18, -6, 9, 0, Math.PI * 2); ctx.arc(18, -6, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#09090B';
    ctx.beginPath(); ctx.ellipse(-18, -6, 3, 7, 0, 0, Math.PI * 2); ctx.ellipse(18, -6, 3, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#E5D3B3'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -54); ctx.quadraticCurveTo(18, -82, 46, -78); ctx.stroke();
    canvasDrawRoundedStar(ctx, 50, -78, 22, '#F97316');
    canvasDrawRoundedStar(ctx, 50, -78, 12, '#FEF08A');
    ctx.restore();

  } else if (gameId === 'monopoly_deal') {
    ctx.fillStyle = '#0E2418'; ctx.fillRect(x, y, w, h);
    const sets = [
      { name: 'SET AZUL', col: '#1D4ED8', n: 2 }, { name: 'SET VERDE', col: '#16A34A', n: 3 }, { name: 'SET ROJO', col: '#DC2626', n: 3 },
    ];
    sets.forEach((st, idx) => {
      const sx = x + 130 + idx * 310, sy = cy + 6;
      for (let k = 0; k < st.n; k++) {
        canvasRoundRect(ctx, sx - 64 + k * 14, sy - 66 + k * 12, 118, 134, 9);
        ctx.fillStyle = '#FFFDF7'; ctx.fill(); ctx.strokeStyle = '#18181B'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = st.col; ctx.fillRect(sx - 58 + k * 14, sy - 60 + k * 12, 106, 28);
      }
      ctx.textAlign = 'center'; ctx.font = '800 10.5px "IBM Plex Mono", monospace'; ctx.fillStyle = '#FFFFFF';
      ctx.fillText(st.name, sx - 5 + (st.n - 1) * 14, sy - 42 + (st.n - 1) * 12);
    });

  } else if (gameId === 'trio') {
    const bg = ctx.createRadialGradient(cx, cy, 16, cx, cy, w * 0.6);
    bg.addColorStop(0, '#1D3E8A'); bg.addColorStop(1, '#0B1638');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);
    const isSeven = /7/.test(String(meta.winType || ''));
    const vals = isSeven ? ['7', '7', '7'] : ['I', 'II', 'III'];
    [-1, 0, 1].forEach((pos, idx) => {
      ctx.save(); ctx.translate(cx + pos * 116, cy + Math.abs(pos) * 14); ctx.rotate(pos * 0.16);
      canvasRoundRect(ctx, -56, -78, 112, 156, 14);
      ctx.fillStyle = '#FFFDF7'; ctx.fill(); ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 3; ctx.stroke();
      canvasRoundRect(ctx, -46, -68, 92, 136, 9);
      ctx.fillStyle = isSeven ? '#D97706' : ['#2563EB', '#059669', '#9333EA'][idx]; ctx.fill();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `700 54px ${SHARE_FONT_CLAIM}`; ctx.fillStyle = '#FFFFFF'; ctx.fillText(vals[idx], 0, 6);
      ctx.restore();
    });

  } else if (gameId === 'sleeping_queens') {
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#1B0E3D'); bg.addColorStop(1, '#4C1D95');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);
    [[0.15, 0.25, 10], [0.30, 0.18, 7], [0.72, 0.22, 9], [0.86, 0.30, 8]].forEach(([rx, ry, sr]) => {
      canvasDrawRoundedStar(ctx, x + w * rx, y + h * ry, sr, '#FEF08A');
    });
    [
      { n: 'REINA ROSA', col: '#EC4899', dx: -185, dy: 14 },
      { n: 'REINA CORONA', col: '#F59E0B', dx: 0, dy: -8 },
      { n: 'REINA LUNA', col: '#38BDF8', dx: 185, dy: 14 },
    ].forEach((q) => {
      const qx = cx + q.dx, qy = cy + q.dy;
      ctx.beginPath(); ctx.arc(qx, qy, 50, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fill(); ctx.strokeStyle = q.col; ctx.lineWidth = 2.2; ctx.stroke();
      canvasDrawRoyalCrown(ctx, qx, qy - 4, 48, { fill: q.col, fillHi: '#FEF9C3', stroke: '#78350F' });
      ctx.textAlign = 'center'; ctx.font = '800 10px "IBM Plex Mono", monospace'; ctx.fillStyle = '#FEF3C7';
      ctx.fillText(q.n, qx, qy + 68);
    });

  } else if (gameId === 'traitors_on_board') {
    const bg = ctx.createRadialGradient(cx, cy, 16, cx, cy, w * 0.62);
    bg.addColorStop(0, '#362116'); bg.addColorStop(1, '#120A07');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);
    ctx.save(); ctx.translate(cx, cy);
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.rotate((i / 8) * Math.PI * 2);
      ctx.fillStyle = '#B45309'; ctx.fillRect(-4, -92, 8, 92);
      ctx.beginPath(); ctx.arc(0, -94, 6, 0, Math.PI * 2); ctx.fillStyle = '#FDE047'; ctx.fill();
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, 68, 0, Math.PI * 2); ctx.strokeStyle = '#92400E'; ctx.lineWidth = 14; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fillStyle = '#D97706'; ctx.fill();
    ctx.restore();

  } else if (gameId === 'last_bullet') {
    const bg = ctx.createRadialGradient(cx, cy, 16, cx, cy, w * 0.62);
    bg.addColorStop(0, '#3D2114'); bg.addColorStop(1, '#140A06');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);
    ctx.save(); ctx.translate(cx, cy);
    ctx.beginPath(); ctx.arc(0, 0, 88, 0, Math.PI * 2);
    const cg = ctx.createRadialGradient(-20, -20, 8, 0, 0, 90);
    cg.addColorStop(0, '#94A3B8'); cg.addColorStop(0.6, '#475569'); cg.addColorStop(1, '#1E293B');
    ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = '#FDE047'; ctx.lineWidth = 3; ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const bx = Math.cos(a) * 52, by = Math.sin(a) * 52;
      ctx.beginPath(); ctx.arc(bx, by, 20, 0, Math.PI * 2);
      ctx.fillStyle = i === 0 ? '#F59E0B' : '#090D16'; ctx.fill();
      ctx.strokeStyle = i === 0 ? '#FEF08A' : '#334155'; ctx.lineWidth = 2; ctx.stroke();
      if (i === 0) { ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI * 2); ctx.fillStyle = '#FEF9C3'; ctx.fill(); }
    }
    ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fillStyle = '#0F172A'; ctx.fill();
    ctx.restore();

  } else if (gameId === 'got_five') {
    const bg = ctx.createRadialGradient(cx, cy, 20, cx, cy, w * 0.6);
    bg.addColorStop(0, '#0D5C3B'); bg.addColorStop(1, '#042416');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);
    for (let i = 0; i < 5; i++) {
      const pos = i - 2;
      ctx.save(); ctx.translate(cx + pos * 74, cy + Math.abs(pos) * 10); ctx.rotate(pos * 0.14);
      canvasRoundRect(ctx, -40, -58, 80, 116, 10);
      ctx.fillStyle = '#FFFDF7'; ctx.fill(); ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `700 44px ${SHARE_FONT_CLAIM}`; ctx.fillStyle = i % 2 === 0 ? '#DC2626' : '#0F172A';
      ctx.fillText('5', 0, 2);
      ctx.restore();
    }

  } else if (gameId === 'castle_combo') {
    const bg = ctx.createLinearGradient(x, y, x + w, y + h);
    bg.addColorStop(0, '#0F1B3D'); bg.addColorStop(0.5, '#1E3A8A'); bg.addColorStop(1, '#451A03');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);

    // Intenta recuperar la cuadrícula 3×3 real del ganador desde meta.calcSnapshot
    const snap = match?.meta?.calcSnapshot;
    let winGrid = null;
    if (snap && snap.kind === 'castlecombo' && Array.isArray(snap.state?.players)) {
      const sp = snap.state.players.find((p) => normName(p.name) === normName(winner?.name)) || snap.state.players[0];
      if (sp && Array.isArray(sp.grid) && sp.grid.length === 9) winGrid = sp.grid;
    }

    // Dibuja la cuadrícula 3×3 centrada con cartas de Castillo (azul real) y Aldea (terracota/oro)
    const cw = 82, ch = 64, gx = 12, gy = 10;
    const gridW = cw * 3 + gx * 2, gridH = ch * 3 + gy * 2;
    const x0 = cx - gridW / 2, y0 = cy - gridH / 2;
    for (let i = 0; i < 9; i++) {
      const r = Math.floor(i / 3), c = i % 3;
      const rx = x0 + c * (cw + gx), ry = y0 + r * (ch + gy);
      const isCastle = (r + c) % 2 === 0;
      const val = winGrid ? (Number(winGrid[i]) || 0) : null;
      canvasRoundRect(ctx, rx, ry, cw, ch, 9);
      ctx.fillStyle = isCastle ? 'rgba(37,99,235,0.28)' : 'rgba(217,119,6,0.28)';
      ctx.fill();
      ctx.strokeStyle = isCastle ? '#93C5FD' : '#FCD34D';
      ctx.lineWidth = 1.6; ctx.stroke();

      ctx.save();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (val !== null) {
        ctx.font = `800 22px "IBM Plex Mono", monospace`;
        ctx.fillStyle = val > 0 ? '#FFFFFF' : 'rgba(255,255,255,0.42)';
        ctx.fillText(val > 0 ? `+${val}` : '—', rx + cw / 2, ry + ch / 2);
      } else {
        ctx.font = `700 13px ${SHARE_FONT_CLAIM}`;
        ctx.fillStyle = isCastle ? '#DBEAFE' : '#FEF3C7';
        ctx.fillText(isCastle ? 'CASTILLO' : 'ALDEA', rx + cw / 2, ry + ch / 2);
      }
      ctx.restore();
    }

    // Emblemas laterales decorativos: Corona (izq) y Llave dorada (der)
    canvasDrawRoyalCrown(ctx, x + 110, cy, 46, { fill: '#F59E0B', fillHi: '#FEF08A', stroke: '#78350F', imperial: true });
    ctx.save();
    ctx.translate(x + w - 110, cy);
    ctx.strokeStyle = '#FCD34D'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-14, 0, 14, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(32, 0); ctx.moveTo(20, 0); ctx.lineTo(20, 11); ctx.moveTo(29, 0); ctx.lineTo(29, 9); ctx.stroke();
    ctx.restore();

  } else if (gameId === 'fliptoons') {
    const bg = ctx.createRadialGradient(cx, cy, 24, cx, cy, w * 0.62);
    bg.addColorStop(0, '#FEF3C7'); bg.addColorStop(0.55, '#DC2626'); bg.addColorStop(1, '#450A0A');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);

    // Rayos sunburst de estudio cartoon clásico de los años 30
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = 'rgba(255,251,235,0.11)';
    for (let k = 0; k < 12; k++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      const a0 = (k * Math.PI) / 6;
      ctx.arc(0, 0, w * 0.65, a0, a0 + Math.PI / 12);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // Cuadrícula 3×2 de 6 cartas de Elenco Cartoon inclinadas con dinamismo
    const cw = 96, ch = 84, gx = 16, gy = 14;
    const gridW = cw * 3 + gx * 2, gridH = ch * 2 + gy;
    const x0 = cx - gridW / 2, y0 = cy - gridH / 2;
    const cardCols = ['#FBBF24', '#FB7185', '#38BDF8', '#34D399', '#A78BFA', '#F97316'];
    const labels = ['★', '🎬', '★', '★', '★', '30+'];
    for (let i = 0; i < 6; i++) {
      const r = Math.floor(i / 3), c = i % 3;
      const rx = x0 + c * (cw + gx) + cw / 2;
      const ry = y0 + r * (ch + gy) + ch / 2;
      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(((i % 3) - 1) * 0.045);
      canvasRoundRect(ctx, -cw / 2, -ch / 2, cw, ch, 10);
      ctx.fillStyle = '#FFFDF5'; ctx.fill();
      ctx.strokeStyle = '#181412'; ctx.lineWidth = 2.8; ctx.stroke();
      canvasRoundRect(ctx, -cw / 2 + 6, -ch / 2 + 6, cw - 12, ch - 12, 6);
      ctx.fillStyle = cardCols[i]; ctx.globalAlpha = 0.24; ctx.fill();
      ctx.globalAlpha = 1;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `700 ${i === 5 ? 24 : 28}px ${SHARE_FONT_COMIC}`;
      ctx.fillStyle = '#181412';
      ctx.fillText(labels[i], 0, 2);
      ctx.restore();
    }

  } else {
    const bg = ctx.createRadialGradient(cx, cy, 20, cx, cy, w * 0.62);
    bg.addColorStop(0, '#2B3A14'); bg.addColorStop(1, '#101409');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);
    ctx.save(); ctx.translate(cx, cy);
    [-1, 1].forEach((dir) => {
      ctx.save(); ctx.rotate(dir * 0.65);
      ctx.fillStyle = '#E2E8F0'; ctx.fillRect(-4, -84, 8, 116);
      ctx.fillStyle = '#D97706'; ctx.fillRect(-18, 28, 36, 7); ctx.fillRect(-4, 34, 8, 24);
      ctx.restore();
    });
    canvasDrawRoyalCrown(ctx, 0, -14, 58, { fill: '#F59E0B', fillHi: '#FEF08A', stroke: '#78350F', imperial: true });
    ctx.restore();
  }

  ctx.restore();
  canvasRoundRect(ctx, x, y, w, h, 16);
  ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.16)' : pal.rule;
  ctx.lineWidth = 1.6; ctx.stroke();
}

function buildCollectionThemedCanvas(match, gameId, iconWhiteImg = null, theme = 'dark') {
  const spec = COLLECTION_POSTER_REGISTRY[gameId];
  if (!spec) return null;
  const g = getGameById(gameId) || { id: gameId, name: match.gameName || gameId };
  const isDark = theme !== 'light';
  const pal = isDark ? spec.dark : spec.light;
  const meta = match.meta || {};
  const isCoop = getEffectiveScoringType(g) === 'coop';
  const coopWon = Boolean(meta.coopWon || (match.players || []).some((p) => p.winner));

  const players = Array.isArray(match.players) ? [...match.players] : [];
  const perf = computeMatchPerformanceGrades(match);
  players.sort((a, b) => (b.winner ? 1 : 0) - (a.winner ? 1 : 0) || (Number(a.rank) || 99) - (Number(b.rank) || 99));
  const winner = players[0] || { name: 'Jugador', score: '', winner: true };
  const winners = players.filter((p) => p.winner);
  const isTie = !isCoop && winners.length > 1;
  const dStr = formatDisplayDate(match.date, match.createdAtMs).toUpperCase();
  const hasNote = Boolean((match.notes || '').trim());

  const wScStr = winner.score !== null && winner.score !== undefined && winner.score !== '' ? ` con ${winner.score} puntos` : '';
  const winDisp = isCoop
    ? (coopWon ? '¡Misión Cumplida!' : 'Intento Registrado')
    : (isTie ? winners.map((p) => p.name).join(' & ') : winner.name);

  const lorePool = (isCoop && !coopWon && spec.loreLoss) ? spec.loreLoss : spec.loreWin;
  const loreFn = pickMatchLoreVariant(match, `col_${gameId}_${coopWon ? 'w' : 'l'}`, lorePool);
  const chronicleTxt = typeof loreFn === 'function' ? loreFn(winDisp, wScStr) : '';

  const bdList = Array.isArray(meta.breakdown) ? meta.breakdown : [];
  const wBdEntry = bdList.find((b) => normName(b?.jugador) === normName(winner.name)) || bdList[0] || null;
  const bdChips = Array.isArray(wBdEntry?.items)
    ? wBdEntry.items.filter((it) => it && it.l && Number(it.v) !== 0).slice(0, 4)
    : [];
  const hasBd = bdChips.length > 0;

  const W = 1080, pad = 28, inPadX = 68, innerW = W - inPadX * 2;
  const topOffset = spec.shell === 'honeycomb_charter' ? 42 : (spec.shell === 'hazard_dossier' || spec.shell === 'izakaya_menu' ? 28 : 16);
  const hdrY = pad + topOffset + 34;
  const titleY = hdrY + 86;

  const tmpC = document.createElement('canvas').getContext('2d');
  tmpC.font = `italic 500 18px ${SHARE_FONT_CLAIM}`;
  const cLines = canvasWrapParagraph(tmpC, chronicleTxt, innerW - 60).slice(0, 3);
  const chronTop = titleY + 34;
  const chronH = cLines.length * 25 + 10;

  const stageTop = chronTop + chronH + 14;
  const stageH = 266;
  const bdTop = stageTop + stageH + 14;
  const bdH = hasBd ? 34 : 0;

  const listTop = bdTop + bdH + 18;
  const useTwoCol = players.length === 2;
  const useGrid4 = players.length === 4;
  const rowH = useTwoCol ? 116 : (useGrid4 ? 104 : (players.length >= 6 ? 62 : 76));
  const listBodyH = useTwoCol ? rowH : (useGrid4 ? (rowH * 2 + 14) : (players.length * (rowH + 9) - 9));
  const listH = 42 + listBodyH + 16;

  const noteTop = listTop + listH + 14;
  const noteH = hasNote ? 48 : 0;
  const stampRowTop = hasNote ? (noteTop + noteH + 16) : (listTop + listH + 18);
  const stampRowH = 82;
  const footerY = stampRowTop + stampRowH + 34;
  const H = footerY + pad + (spec.shell === 'hazard_dossier' || spec.shell === 'izakaya_menu' ? 42 : 34);

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);
  drawCollectionPhysicalShell(ctx, W, H, spec.shell, pal, isDark, pad);

  ctx.save(); ctx.textBaseline = 'middle';
  ctx.font = '800 11px "IBM Plex Mono", monospace'; ctx.fillStyle = pal.accent;
  ctx.fillText(spec.eyebrow, inPadX, hdrY);
  ctx.textAlign = 'right'; ctx.fillStyle = pal.muted;
  ctx.fillText(`${dStr}${match.duration ? ` · ${match.duration} MIN` : ''}`, W - inPadX, hdrY);
  ctx.restore();
  ctx.fillStyle = pal.accent; ctx.fillRect(inPadX, hdrY + 15, innerW, 1.8);
  ctx.fillStyle = pal.rule; ctx.fillRect(inPadX, hdrY + 19, innerW, 1);

  ctx.save(); ctx.textAlign = 'center';
  ctx.font = '800 11.5px "IBM Plex Mono", monospace'; ctx.fillStyle = pal.accent2;
  const extraPill = match.extraLabel ? `${spec.kicker}  ·  ${String(match.extraLabel).toUpperCase()}` : spec.kicker;
  ctx.fillText(canvasTruncateText(ctx, extraPill, innerW - 40), W / 2, hdrY + 38);

  canvasFitRoyalText(ctx, winDisp, 700, 56, 30, spec.fontDisp, innerW - 110);
  ctx.fillStyle = pal.ink;
  const cw = ctx.measureText(winDisp).width;
  ctx.fillText(winDisp, W / 2, titleY);

  const sideSpan = Math.min(150, Math.max(20, (innerW - cw - 48) / 2));
  if (sideSpan > 22) {
    ctx.strokeStyle = pal.accent; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(W / 2 - cw / 2 - 18 - sideSpan, titleY - 16); ctx.lineTo(W / 2 - cw / 2 - 18, titleY - 16);
    ctx.moveTo(W / 2 + cw / 2 + 18, titleY - 16); ctx.lineTo(W / 2 + cw / 2 + 18 + sideSpan, titleY - 16);
    ctx.stroke();
  }

  ctx.font = `italic 500 18px ${SHARE_FONT_CLAIM}`; ctx.fillStyle = pal.body;
  cLines.forEach((ln, i) => ctx.fillText(ln, W / 2, chronTop + 10 + i * 25));
  ctx.restore();

  drawCollectionGameCenterpiece(ctx, gameId, inPadX, stageTop, innerW, stageH, match, winner, pal, isDark);

  if (hasBd) {
    ctx.save(); ctx.font = '800 10.5px "IBM Plex Mono", monospace';
    const ws = bdChips.map((it) => Math.ceil(ctx.measureText(`${it.l}: ${it.v}`).width) + 22);
    const tot = ws.reduce((a, b) => a + b, 0) + (bdChips.length - 1) * 8;
    let bx = W / 2 - tot / 2;
    bdChips.forEach((it, i) => {
      canvasRoundRect(ctx, bx, bdTop, ws[i], 28, 14);
      ctx.fillStyle = pal.alt; ctx.fill(); ctx.strokeStyle = pal.rule; ctx.lineWidth = 1; ctx.stroke();
      ctx.textAlign = 'center'; ctx.fillStyle = pal.ink;
      canvasFillTextOpticalCenter(ctx, `${it.l}: ${it.v}`, bx + ws[i] / 2, bdTop + 14);
      bx += ws[i] + 8;
    });
    ctx.restore();
  }

  canvasRoundRect(ctx, inPadX, listTop, innerW, listH, 16);
  ctx.fillStyle = pal.card; ctx.fill(); ctx.strokeStyle = pal.rule; ctx.lineWidth = 1.4; ctx.stroke();

  ctx.save(); ctx.font = '800 10.5px "IBM Plex Mono", monospace'; ctx.fillStyle = pal.muted;
  ctx.fillText(isCoop ? `EQUIPO EN MESA · ${players.length} JUGADORES` : `CLASIFICACIÓN EN MESA · ${players.length} JUGADORES`, inPadX + 20, listTop + 26);
  ctx.textAlign = 'right'; ctx.fillText(isCoop ? (coopWon ? 'VICTORIA' : 'INTENTO') : 'PUNTOS · NOTA', inPadX + innerW - 20, listTop + 26);
  ctx.restore();

  const renderPlayerCard = (pl, idx, cxC, cyC, cwC, chC) => {
    const pPerf = perf.byKey[normName(pl.name)] || {};
    const isWin = isCoop ? coopWon : Boolean(pl.winner);
    const hasSc = pl.score !== null && pl.score !== undefined && pl.score !== '';
    const tagTxt = String(pl.tag || '').trim();

    canvasRoundRect(ctx, cxC, cyC, cwC, chC, 13);
    ctx.fillStyle = isWin ? (isDark ? pal.accent + '22' : pal.alt) : (isDark ? 'rgba(255,255,255,0.03)' : '#F8FAFC');
    ctx.fill();
    ctx.strokeStyle = isWin ? pal.accent : pal.rule; ctx.lineWidth = isWin ? 1.8 : 1.1; ctx.stroke();

    const midY = cyC + chC / 2;
    const embR = chC >= 100 ? 26 : (chC >= 70 ? 21 : 17);
    drawCollectionPlayerEmblem(ctx, cxC + embR + 18, midY, embR, spec.badgeKind, pl.name, { isWinner: isWin, isDark });

    const tx = cxC + embR * 2 + 30;
    const maxNW = Math.max(100, (cxC + cwC - (hasSc ? 148 : 88)) - tx);
    ctx.save();
    canvasFitRoyalText(ctx, pl.name, 700, chC >= 100 ? 25 : (chC >= 70 ? 21 : 18), 15, SHARE_FONT_CLAIM, maxNW);
    ctx.fillStyle = pal.ink;
    const subStr = tagTxt || (isCoop ? (coopWon ? 'Equipo vencedor' : 'Equipo') : (isWin ? '★ Ganador' : `#${pl.rank || idx + 1} en mesa`));
    canvasFillTextOpticalCenter(ctx, pl.name, tx, chC >= 70 ? midY - 10 : midY);
    if (chC >= 70) {
      ctx.font = '700 11px "IBM Plex Mono", monospace';
      ctx.fillStyle = isWin ? pal.accent : pal.muted;
      canvasFillTextOpticalCenter(ctx, canvasTruncateText(ctx, subStr, maxNW), tx, midY + 15);
    }
    ctx.restore();

    if (hasSc) {
      ctx.save(); ctx.textAlign = 'right';
      ctx.font = `800 ${chC >= 100 ? 26 : 22}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = isWin ? pal.accent : pal.ink;
      canvasFillTextOpticalCenter(ctx, String(pl.score), cxC + cwC - 74, pPerf.marginTxt && chC >= 70 ? midY - 8 : midY);
      if (pPerf.marginTxt && chC >= 70) {
        ctx.font = '700 11px "IBM Plex Mono", monospace'; ctx.fillStyle = pal.muted;
        canvasFillTextOpticalCenter(ctx, String(pPerf.marginTxt), cxC + cwC - 74, midY + 14);
      }
      ctx.restore();
    }
    if (pPerf.grade && !isCoop) {
      canvasDrawInkGradeStamp(ctx, cxC + cwC - 38, midY, pPerf.grade, {
        radius: chC >= 100 ? 24 : 20, isLight: !isDark, seedKey: `col_${gameId}_${idx}_${pl.name}`, distressIntensity: 0.90,
      });
    }
  };

  if (useTwoCol) {
    const gap = 16, cwC = (innerW - 40 - gap) / 2;
    players.forEach((pl, idx) => renderPlayerCard(pl, idx, inPadX + 20 + idx * (cwC + gap), listTop + 42, cwC, rowH));
  } else if (useGrid4) {
    const gap = 14, cwC = (innerW - 40 - gap) / 2;
    players.forEach((pl, idx) => renderPlayerCard(pl, idx, inPadX + 20 + (idx % 2) * (cwC + gap), listTop + 42 + Math.floor(idx / 2) * (rowH + 14), cwC, rowH));
  } else {
    players.forEach((pl, idx) => renderPlayerCard(pl, idx, inPadX + 20, listTop + 42 + idx * (rowH + 9), innerW - 40, rowH));
  }

  if (hasNote) {
    canvasRoundRect(ctx, inPadX, noteTop, innerW, noteH, 10);
    ctx.fillStyle = pal.alt; ctx.fill(); ctx.strokeStyle = pal.rule; ctx.lineWidth = 1; ctx.stroke();
    ctx.save(); ctx.textAlign = 'center';
    ctx.font = `italic 500 16px ${SHARE_FONT_CLAIM}`; ctx.fillStyle = pal.body;
    canvasFillTextOpticalCenter(ctx, canvasTruncateText(ctx, `“${match.notes.trim()}”`, innerW - 36), W / 2, noteTop + noteH / 2);
    ctx.restore();
  }

  ctx.save();
  ctx.font = '800 11px "IBM Plex Mono", monospace'; ctx.fillStyle = pal.accent;
  ctx.fillText(`ARCHIVO OFICIAL · ${g.name.toUpperCase()}`, inPadX, stampRowTop + 26);
  ctx.font = `italic 500 16.5px ${SHARE_FONT_CLAIM}`; ctx.fillStyle = pal.body;
  ctx.fillText(`Registrado en mesa el ${formatDisplayDate(match.date, match.createdAtMs)}`, inPadX, stampRowTop + 52);
  ctx.restore();

  const stTop = isCoop ? (coopWon ? spec.stampTop : 'INTENTO GUARDADO') : spec.stampTop;
  canvasDrawRubberStamp(ctx, W - inPadX - 116, stampRowTop + 40, stTop, spec.stampBot, {
    angleDeg: -5, color: pal.accent, bgAlpha: 0.12, width: 224,
  });

  drawParchmentInnerFooter(ctx, inPadX, innerW, footerY, `${g.name.toUpperCase()} · ${dStr}`, { isDark, inkMuted: pal.muted, ruleSoft: pal.rule });
  return canvas;
}

function buildCollectionEditorialCanvas(match, gameId, iconWhiteImg = null, theme = 'dark') {
  const spec = COLLECTION_POSTER_REGISTRY[gameId];
  if (!spec) return null;
  const g = getGameById(gameId) || { id: gameId, name: match.gameName || gameId };
  const sh = getThemedCoopShellColors(theme, 'editorial');
  const pal = sh.isDark ? spec.dark : spec.light;
  const isCoop = getEffectiveScoringType(g) === 'coop';
  const coopWon = Boolean(match.meta?.coopWon || (match.players || []).some((p) => p.winner));

  const players = Array.isArray(match.players) ? [...match.players] : [];
  const perf = computeMatchPerformanceGrades(match);
  players.sort((a, b) => (b.winner ? 1 : 0) - (a.winner ? 1 : 0) || (Number(a.rank) || 99) - (Number(b.rank) || 99));
  const winner = players[0] || { name: 'Jugador', score: '', winner: true };
  const dStr = formatDisplayDate(match.date, match.createdAtMs);
  const hasNote = Boolean((match.notes || '').trim());

  const W = 1080, padX = 56, innerW = W - padX * 2, heroH = 318, stageTop = heroH + 26, stageH = 264;
  const rowH = players.length >= 5 ? 58 : 68;
  const cardTop = stageTop + stageH + 22;
  const cardH = 54 + players.length * (rowH + 8) + (hasNote ? 52 : 12);
  const footerY = cardTop + cardH + 46, H = footerY + 42;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);
  drawEditorialCanvasShell(ctx, W, H, heroH, { isDark: sh.isDark, accent1: spec.edAcc1, accent2: spec.edAcc2 });

  ctx.save(); ctx.textBaseline = 'middle';
  ctx.beginPath(); ctx.arc(padX + 4.5, 44, 4.2, 0, Math.PI * 2); ctx.fillStyle = '#FBBF24'; ctx.fill();
  ctx.font = '800 13px "IBM Plex Mono", monospace'; ctx.fillStyle = '#FDE68A';
  ctx.fillText(`${spec.kicker} · ${dStr.toUpperCase()}${match.duration ? ` · ${match.duration}M` : ''}`, padX + 18, 44);
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(padX, 66, innerW, 1);

  canvasRoundRect(ctx, padX, 86, 74, 74, 18);
  const ig = ctx.createLinearGradient(padX, 86, padX + 74, 160);
  ig.addColorStop(0, spec.edAcc1); ig.addColorStop(1, '#0F172A');
  ctx.fillStyle = ig; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.34)'; ctx.lineWidth = 1.5; ctx.stroke();
  if (iconWhiteImg) canvasSafeDrawImage(ctx, iconWhiteImg, padX + 14, 100, 46, 46);

  ctx.save();
  canvasFitRoyalText(ctx, g.name, 700, 44, 28, spec.fontDisp, innerW - 220);
  ctx.fillStyle = '#FFFFFF'; ctx.fillText(g.name, padX + 94, 126);
  ctx.font = '600 14.5px "IBM Plex Mono", monospace'; ctx.fillStyle = 'rgba(226,232,240,0.80)';
  ctx.fillText(canvasTruncateText(ctx, match.extraLabel || (isCoop ? (coopWon ? 'Victoria del equipo' : 'Intento registrado') : `Ganador · ${winner.name}`), innerW - 220), padX + 94, 154);
  ctx.restore();

  const wSc = winner.score !== null && winner.score !== undefined && winner.score !== '' ? `${winner.score} pts` : (isCoop ? (coopWon ? 'Superado' : 'Derrota') : 'Victoria');
  drawThemedCoopHeroKpis(ctx, padX, 186, innerW, [
    { label: isCoop ? 'RESULTADO' : 'GANADOR', val: isCoop ? (coopWon ? 'Victoria' : 'Derrota') : winner.name, sub: `${players.length} jugadores`, col: '#FDE68A' },
    { label: isCoop ? 'DETALLE' : 'MARCADOR', val: isCoop ? (match.extraLabel ? String(match.extraLabel).slice(0, 14) : wSc) : wSc, sub: g.name, col: '#93C5FD' },
    { label: 'DURACIÓN', val: match.duration ? `${match.duration}m` : `${g.defaultDuration || 30}m`, sub: dStr, col: '#6EE7B7' },
  ]);

  drawCollectionGameCenterpiece(ctx, gameId, padX, stageTop, innerW, stageH, match, winner, pal, sh.isDark);

  drawThemedCoopCardBox(ctx, padX, cardTop, innerW, cardH, 20, sh);
  ctx.save(); ctx.font = '800 13px "IBM Plex Mono", monospace'; ctx.fillStyle = sh.inkMuted;
  ctx.fillText(isCoop ? 'EQUIPO' : 'CLASIFICACIÓN', padX + 26, cardTop + 34);
  ctx.textAlign = 'right'; ctx.fillText(isCoop ? 'ROL' : 'PUNTOS · NOTA', padX + innerW - 26, cardTop + 34);
  ctx.restore();

  players.forEach((pl, idx) => {
    const ry = cardTop + 50 + idx * (rowH + 8), rx = padX + 24, rwW = innerW - 48;
    const pPerf = perf.byKey[normName(pl.name)] || {};
    const prof = getPlayerProfile(pl.name);
    const pCol = sh.isDark ? getPlayerColorOnDark(pl.name) : prof.color;
    const isWin = isCoop ? coopWon : Boolean(pl.winner);
    const hasSc = pl.score !== null && pl.score !== undefined && pl.score !== '';

    canvasRoundRect(ctx, rx, ry, rwW, rowH, 14);
    ctx.fillStyle = isWin ? (sh.isDark ? 'rgba(251,191,36,0.10)' : '#FDF8EC') : sh.cardBgSoft; ctx.fill();
    ctx.strokeStyle = isWin ? (sh.isDark ? 'rgba(251,191,36,0.34)' : 'rgba(217,119,6,0.28)') : sh.cardStroke; ctx.lineWidth = 1.2; ctx.stroke();

    drawCollectionPlayerEmblem(ctx, rx + 34, ry + rowH / 2, 19, spec.badgeKind, pl.name, { isWinner: isWin, isDark: sh.isDark });
    ctx.save();
    ctx.font = `700 ${rowH >= 64 ? 21 : 18.5}px ${SHARE_FONT_CLAIM}`; ctx.fillStyle = sh.inkStrong;
    ctx.fillText(pl.name, rx + 68, ry + rowH / 2 - (hasSc ? 4 : -6));
    if (isWin && !isCoop) canvasDrawRoundedStar(ctx, rx + 68 + ctx.measureText(pl.name).width + 12, ry + rowH / 2 - 11, 12, '#F59E0B');
    ctx.restore();

    if (hasSc) {
      canvasDrawPlayerScoreBar(ctx, rx + 68, ry + rowH / 2 + 10, Math.max(200, rwW - 260), 6, {
        barPct: pPerf.barPct ?? (isWin ? 1 : 0.6), isNegative: Boolean(pPerf.isNegative), playerColor: pCol,
        pal: { isLight: !sh.isDark, barTrack: sh.isDark ? 'rgba(255,255,255,0.09)' : 'rgba(20,23,22,0.08)' },
      });
      ctx.save(); ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.font = isWin ? '800 24px "IBM Plex Mono", monospace' : '700 21px "IBM Plex Mono", monospace';
      ctx.fillStyle = isWin ? sh.emText : sh.inkStrong;
      ctx.fillText(String(pl.score), rx + rwW - 80, ry + (pPerf.marginTxt ? rowH / 2 - 7 : rowH / 2));
      if (pPerf.marginTxt) {
        ctx.font = '700 11.5px "IBM Plex Mono", monospace'; ctx.fillStyle = isWin ? sh.emText : sh.inkMuted;
        ctx.fillText(String(pPerf.marginTxt).replace(/\s*pts$/i, ''), rx + rwW - 80, ry + rowH / 2 + 13);
      }
      ctx.restore();
    }
    if (pPerf.grade && !isCoop) canvasDrawSwissGrade(ctx, rx + rwW - 14, ry + rowH / 2, pPerf.grade, { fontSize: 23, barH: 24, barW: 4, isLight: !sh.isDark });
  });

  if (hasNote) {
    const ny = cardTop + cardH - 42;
    ctx.fillStyle = sh.rule; ctx.fillRect(padX + 24, ny, innerW - 48, 1.2);
    ctx.save(); ctx.font = `italic 500 16px ${SHARE_FONT_CLAIM}`; ctx.fillStyle = sh.inkBody;
    ctx.fillText(canvasTruncateText(ctx, `“${match.notes.trim()}”`, innerW - 48), padX + 24, ny + 26);
    ctx.restore();
  }

  drawEditorialBrandFooter(ctx, W, footerY, `${g.name} · ${dStr}`, sh.isDark, false);
  return canvas;
}

// =========================================================================
// 1I. WYRMSPAN — CÓDICE ILUSTRADO 2K INTEGRADO CON TABLERO DE OBJETIVOS DE RONDA
//     · Recorte limpio del dragón superior (estrictamente sobre WYRMSPAN, sin "MS"!)
//     · Fichas compactas lado a lado arriba (cero espacio muerto!)
//     · Tablero auténtico de Objetivos de las 4 Rondas debajo (losetas con rayado
//       manual, 3 carriles acuarela 1.º/2.º/3.º, escalas 4/1 · 5/2/1 · 6/3/2 · 7/4/3
//       y cubos de madera 3D en el color acuarela de cada jugador — con empates!)
//     · Comparativa inferior y Leyenda calibradas al medio píxel bajo sus títulos.
// =========================================================================

// Recortes exactos de los 3 dragones reales (antler en y=66..228, 12px libre sobre las letras "WYRMSPAN"!)
const WYRMSPAN_CAVERN_DRAGONS = [
  { id: 'antler',   name: 'Dragón Ciervo',    cave: 'Gruta Dorada',    col: '#8C6230', hi: '#FDE68A', box: [0.4370, 0.0458, 0.1500, 0.1125] },
  { id: 'crimson',  name: 'Dragón Esmeralda', cave: 'Caverna Carmesí', col: '#844242', hi: '#FCA5A5', box: [0.0704, 0.4437, 0.1426, 0.0993] },
  { id: 'amethyst', name: 'Dragón Cristal',   cave: 'Abismo Amatista', col: '#5C4A72', hi: '#D8B4FE', box: [0.7676, 0.4194, 0.1389, 0.1396] },
  { id: 'egg_seal', name: 'Nidada Dorada',    cave: 'Gruta Dorada',    col: '#8E662E', hi: '#FDE047', box: null, iconKind: 'egg' },
  { id: 'gld_seal', name: 'Gremio Dragones',  cave: 'Consejo Real',    col: '#515A64', hi: '#CBD5E1', box: null, iconKind: 'guild' },
];

// Cajas normalizadas EXACTAS (0..1) de los 5 iconos reales de la franja comparativa (y = 1228..1284)
const WYRMSPAN_REAL_ICON_BOXES = {
  // Recorte del dragón desde la Leyenda inferior (100% limpio sobre pergamino, cero rayas de esquina!)
  dragon: [0.0929, 0.9253, 0.0398, 0.0251],
  egg:    [0.2626, 0.8539, 0.0402, 0.0353],
  coin:   [0.4273, 0.8565, 0.0436, 0.0310],
  guild:  [0.5928, 0.8552, 0.0442, 0.0332],
  cards:  [0.7595, 0.8520, 0.0488, 0.0384],
};

// Pigmento acuarela suave y apagado a partir del color de perfil del jugador
function getWyrmspanWatercolorPlayerColor(hex) {
  const m = String(hex || '#5C4A72').trim().match(/^#?([0-9a-f]{6})$/i);
  if (!m) return '#5C4A72';
  const n = parseInt(m[1], 16);
  let r = ((n >> 16) & 255) / 255;
  let g = ((n >> 8) & 255) / 255;
  let b = (n & 255) / 255;

  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }

  const targetS = Math.min(0.36, Math.max(0.24, s * 0.44));
  const targetL = Math.min(0.42, Math.max(0.32, l * 0.78));

  const hue2rgb = (p, q, t) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = targetL < 0.5 ? targetL * (1 + targetS) : targetL + targetS - targetL * targetS;
  const p = 2 * targetL - q;
  let rr = Math.round(hue2rgb(p, q, h + 1 / 3) * 255);
  let gg = Math.round(hue2rgb(p, q, h) * 255);
  let bb = Math.round(hue2rgb(p, q, h - 1 / 3) * 255);

  rr = Math.round(rr * 0.82 + 78 * 0.18);
  gg = Math.round(gg * 0.82 + 63 * 0.18);
  bb = Math.round(bb * 0.82 + 56 * 0.18);
  const toHex = (v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0');
  return `#${toHex(rr)}${toHex(gg)}${toHex(bb)}`;
}

// Dibuja números/texto en Lora Cursiva 700 con un micro-refuerzo de trazo
function canvasFillWyrmspanLoraBold(ctx, text, x, cy, fontSize, color, { align = 'center', weightBoost = 0.028 } = {}) {
  ctx.save();
  ctx.font = `italic 700 ${fontSize}px ${SHARE_FONT_STORY_NUM}`;
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(0.35, fontSize * weightBoost);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (align === 'center') {
    canvasFillTextExactBoxCenter(ctx, text, x, cy, { strokeToo: true, fillToo: true });
  } else {
    ctx.textAlign = align;
    canvasFillTextOpticalCenter(ctx, text, x, cy, { strokeToo: true });
  }
  ctx.restore();
}

// Símbolo oficial de puntuación de las cartas de Wyrmspan (cola continua ahusada con escamas + color propio de cada tarjeta!)
function canvasDrawWyrmspanCardVpCrest(ctx, cx, cy, scoreStr, { scale = 1.0, inkColor = '#4B3224', fillBand = '#F2E2BD', fillBandEnd = '#D9BC84', scoreColor = '#3E1E12' } = {}) {
  const txt = String(scoreStr ?? '').trim();
  const is3Digits = txt.length >= 3;
  const rx = (is3Digits ? 27.5 : 22.5) * scale;
  const ry = 14.2 * scale;

  ctx.save();
  ctx.translate(cx, cy);

  const N = 44;
  const outerPts = [], innerPts = [], centerPts = [], halfWidths = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const deg = 194 - t * 214;
    const rad = (deg * Math.PI) / 180;
    const curlIn = t > 0.80 ? Math.pow((t - 0.80) / 0.20, 1.8) * 3.6 * scale : 0;
    centerPts.push([Math.cos(rad) * (rx - curlIn), Math.sin(rad) * (ry - curlIn * 0.42) + 1.2 * scale]);
    let hw;
    if (t < 0.08) hw = (3.2 + (t / 0.08) * 0.9) * scale;
    else if (t < 0.52) hw = (4.1 + Math.sin(((t - 0.08) / 0.44) * Math.PI) * 0.55) * scale;
    else hw = Math.max(0.35 * scale, 4.1 * Math.pow(1 - (t - 0.52) / 0.48, 1.35) * scale);
    halfWidths.push(hw);
  }
  for (let i = 0; i <= N; i++) {
    const pPrev = centerPts[Math.max(0, i - 1)];
    const pNext = centerPts[Math.min(N, i + 1)];
    const tx = pNext[0] - pPrev[0], ty = pNext[1] - pPrev[1];
    const len = Math.hypot(tx, ty) || 1;
    const nx = ty / len, ny = -tx / len, hw = halfWidths[i];
    outerPts.push([centerPts[i][0] + nx * hw, centerPts[i][1] + ny * hw]);
    innerPts.push([centerPts[i][0] - nx * hw, centerPts[i][1] - ny * hw]);
  }

  ctx.beginPath();
  ctx.moveTo(outerPts[0][0], outerPts[0][1]);
  for (let i = 1; i <= N; i++) ctx.lineTo(outerPts[i][0], outerPts[i][1]);
  for (let i = N; i >= 0; i--) ctx.lineTo(innerPts[i][0], innerPts[i][1]);
  ctx.closePath();

  const bg = ctx.createLinearGradient(-rx, -ry, rx, ry);
  bg.addColorStop(0, '#FFFDF9');
  bg.addColorStop(0.52, fillBand);
  bg.addColorStop(1, fillBandEnd);
  ctx.fillStyle = bg; ctx.fill();

  ctx.save(); ctx.clip();
  ctx.strokeStyle = inkColor; ctx.globalAlpha = 0.58; ctx.lineWidth = 1.08 * scale; ctx.lineCap = 'round';
  for (let idx = 4; idx <= N - 7; idx += 4) {
    const o = outerPts[idx], inn = innerPts[idx];
    ctx.beginPath();
    ctx.moveTo(inn[0], inn[1]);
    ctx.quadraticCurveTo((o[0] + inn[0]) * 0.5 + 0.9 * scale, (o[1] + inn[1]) * 0.5 + 0.5 * scale, o[0], o[1]);
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = inkColor; ctx.lineWidth = 1.48 * scale; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();

  if (txt) {
    const fSz = Math.round(22.0 * scale);
    canvasFillWyrmspanLoraBold(ctx, txt, 0, -2.0 * scale, fSz, scoreColor, { align: 'center', weightBoost: 0.032 });
  }
  ctx.restore();
}

// Cubo de madera 3D isométrico 100% geométrico (todas las aristas de igual longitud E + sombra centrada en x=0!)
function drawWyrmspanWoodenCube(ctx, cx, cy, sz, baseCol) {
  const E = sz * 0.50;              // arista proyectada exacta (las 9 aristas visibles miden exactamente E)
  const dx = E * 0.8660254;         // cos(30°) * E -> ancho total = 1.732 * E
  const dy = E * 0.5;               // sin(30°) * E -> alto total = 2.000 * E (hexágono regular perfecto!)

  ctx.save();
  ctx.translate(cx, cy);

  // Sombra de contacto perfectamente centrada en x = 0 justo bajo la base del cubo
  ctx.fillStyle = 'rgba(42,28,18,0.20)';
  ctx.beginPath();
  ctx.ellipse(0, E * 0.72, dx * 1.02, dy * 0.86, 0, 0, Math.PI * 2);
  ctx.fill();

  const topCol   = shiftHexColor(baseCol, 0.28);
  const leftCol  = baseCol;
  const rightCol = shiftHexColor(baseCol, -0.26);
  const edgeCol  = shiftHexColor(baseCol, -0.44);

  // Cara superior (rombo equilátero)
  ctx.beginPath();
  ctx.moveTo(0, -E);
  ctx.lineTo(dx, -dy);
  ctx.lineTo(0, 0);
  ctx.lineTo(-dx, -dy);
  ctx.closePath();
  ctx.fillStyle = topCol; ctx.fill();
  ctx.strokeStyle = edgeCol; ctx.lineWidth = 0.78; ctx.lineJoin = 'round'; ctx.stroke();

  // Cara izquierda (rombo equilátero)
  ctx.beginPath();
  ctx.moveTo(-dx, -dy);
  ctx.lineTo(0, 0);
  ctx.lineTo(0, E);
  ctx.lineTo(-dx, dy);
  ctx.closePath();
  ctx.fillStyle = leftCol; ctx.fill();
  ctx.strokeStyle = edgeCol; ctx.lineWidth = 0.78; ctx.lineJoin = 'round'; ctx.stroke();

  // Cara derecha (rombo equilátero más sombreado)
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(dx, -dy);
  ctx.lineTo(dx, dy);
  ctx.lineTo(0, E);
  ctx.closePath();
  ctx.fillStyle = rightCol; ctx.fill();
  ctx.strokeStyle = edgeCol; ctx.lineWidth = 0.78; ctx.lineJoin = 'round'; ctx.stroke();

  ctx.restore();
}

// Estampa uno de los 5 iconos acuarela REALES recortados de codice-base.webp (modo 'multiply')
function drawWyrmspanRealAssetIcon(ctx, baseImg, kind, cx, cy, targetSize = 20) {
  const box = WYRMSPAN_REAL_ICON_BOXES[kind];
  if (!baseImg || !box) return;
  const iw = baseImg.naturalWidth || baseImg.width;
  const ih = baseImg.naturalHeight || baseImg.height;
  const [nx, ny, nw, nh] = box;
  const sx = nx * iw, sy = ny * ih, sw = nw * iw, sh = nh * ih;
  const ar = sw / Math.max(1, sh);
  let dw = targetSize, dh = targetSize;
  if (ar > 1) dh = targetSize / ar; else dw = targetSize * ar;
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  canvasSafeDrawImageCrop(ctx, baseImg, sx, sy, sw, sh, cx - dw / 2, cy - dh / 2, dw, dh);
  ctx.restore();
}

// Medallón circular naturalista rodeado únicamente por el aro en el pigmento acuarela del jugador
function drawWyrmspanDragonPortrait(ctx, baseImg, dMeta, cx, cy, r, { isWinner = false, ringColor = '' } = {}) {
  ctx.save();
  ctx.shadowColor = isWinner ? 'rgba(130,84,22,0.20)' : 'rgba(42,32,26,0.14)';
  ctx.shadowBlur = 7; ctx.shadowOffsetY = 2;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = isWinner ? '#FCF5E3' : '#F4F0EA'; ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r - 1.5, 0, Math.PI * 2); ctx.clip();
  if (baseImg && dMeta?.box) {
    const iw = baseImg.naturalWidth || baseImg.width;
    const ih = baseImg.naturalHeight || baseImg.height;
    const [nx, ny, nw, nh] = dMeta.box;
    const sx = nx * iw, sy = ny * ih, sw = nw * iw, sh = nh * ih;
    const scale = Math.max((r * 2.12) / Math.max(1, sw), (r * 2.12) / Math.max(1, sh));
    const dw = sw * scale, dh = sh * scale;
    canvasSafeDrawImageCrop(ctx, baseImg, sx, sy, sw, sh, cx - dw / 2, cy - dh / 2, dw, dh);
  } else {
    const bg = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, 2, cx, cy, r);
    bg.addColorStop(0, '#FCF6E6'); bg.addColorStop(1, '#E2D4BA');
    ctx.fillStyle = bg; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    drawWyrmspanRealAssetIcon(ctx, baseImg, dMeta?.iconKind || 'egg', cx, cy, r * 1.15);
  }
  ctx.restore();

  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = ringColor || (isWinner ? '#B6832D' : '#85756B');
  ctx.lineWidth = isWinner ? 3.1 : 2.5; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r - 3.1, 0, Math.PI * 2);
  ctx.strokeStyle = isWinner ? 'rgba(255,248,220,0.82)' : 'rgba(255,255,255,0.62)';
  ctx.lineWidth = 0.85; ctx.stroke();
  ctx.restore();
}

// Reconciliación exacta 100% de los 5 iconos de Wyrmspan
function extractWyrmspanDetailedStats(match, playerName, fallbackTotalScore = null) {
  const bd = Array.isArray(match?.meta?.breakdown) ? match.meta.breakdown : [];
  if (bd.length === 0) return null;
  const pk = normName(playerName);
  const entry = bd.find((b) => normName(b?.jugador) === pk);
  if (!entry || !Array.isArray(entry.items) || entry.items.length === 0) return null;

  const s = {
    dragons: 0, abilities: 0, eggs: 0, coins: 0, leftover: 0,
    cached: 0, guild: 0, objectives: 0, tucked: 0, other: 0,
  };
  entry.items.forEach((it) => {
    if (!it || !it.l) return;
    const lbl = String(it.l).trim();
    const val = Number(it.v) || 0;
    if (/gremio|guild/i.test(lbl)) s.guild += val;
    else if (/objetiv|ronda|meta|logro/i.test(lbl)) s.objectives += val;
    else if (/huevo|egg|nid/i.test(lbl)) s.eggs += val;
    else if (/solap|carta|escond|bajo|tuck|mano|mazo/i.test(lbl)) s.tucked += val;
    else if (/almac|alij|cach|comida|carne|oro|leche|cristal/i.test(lbl)) s.cached += val;
    else if (/moned|coin/i.test(lbl)) s.coins += val;
    else if (/sobr|recurs|restant/i.test(lbl)) s.leftover += val;
    else if (/habil|fin|poder|cueva|cavern/i.test(lbl)) s.abilities += val;
    else if (/drag/i.test(lbl)) s.dragons += val;
    else s.other += val;
  });

  const bDragon = s.dragons + s.abilities;
  const bEgg    = s.eggs;
  const bTesoro = s.coins + s.cached + s.leftover;
  const bGremio = s.guild + s.objectives;
  const bCartas = s.tucked + s.other;

  const sum5 = bDragon + bEgg + bTesoro + bGremio + bCartas;
  let adjTesoro = bTesoro;
  if (fallbackTotalScore !== null && fallbackTotalScore !== undefined && fallbackTotalScore !== '' && !isNaN(Number(fallbackTotalScore))) {
    const diff = Number(fallbackTotalScore) - sum5;
    if (diff !== 0 && Math.abs(diff) <= 15) adjTesoro = Math.max(0, bTesoro + diff);
  }

  return {
    raw: s,
    five: [
      { kind: 'dragon', label: 'DRAGONES', num: bDragon,   val: String(bDragon),   col: '#7D3B32' },
      { kind: 'egg',    label: 'HUEVOS',   num: bEgg,      val: String(bEgg),      col: '#8A5D24' },
      { kind: 'coin',   label: 'MONEDAS',  num: adjTesoro, val: String(adjTesoro), col: '#474F59' },
      { kind: 'guild',  label: 'GREMIO',   num: bGremio,   val: String(bGremio),   col: '#735834' },
      { kind: 'cards',  label: 'CARTAS',   num: bCartas,   val: String(bCartas),   col: '#5D4873' },
    ],
  };
}

// Logros dinámicos y Punto Fuerte del ganador para el pergamino NOTAS / LOGROS
function buildWyrmspanDynamicAchievements(match, winner, players, wPerf, allStats) {
  const wSc = Number(winner?.score) || 0;
  const nP = players.length;
  const winners = players.filter((p) => p.winner);
  const isTie = winners.length > 1;
  const winStats = Array.isArray(allStats) ? allStats[0] : null;
  const s = winStats?.raw || null;
  const five = winStats?.five || null;

  let catsLed = 0;
  if (nP >= 2 && five && Array.isArray(allStats)) {
    const others = allStats.slice(1).filter((st) => st && Array.isArray(st.five));
    if (others.length > 0) {
      for (let i = 0; i < 5; i++) {
        if (five[i].num > Math.max(...others.map((o) => o.five[i].num))) catsLed += 1;
      }
    }
  }

  let badge = '★ Victoria en Cavernas';
  if (isTie) badge = '★ Empate en el Gremio';
  else if (wSc >= 120) badge = '★ Leyenda Dracónica';
  else if (wSc >= 100) badge = '★ Centurión (+100 pts)';
  else if (catsLed >= 4) badge = `★ Dominio en ${catsLed}/5 Áreas`;
  else if (s && (s.dragons + s.abilities) >= 48) badge = '★ Señor de los Dragones';
  else if (s && (s.guild + s.objectives) >= 26) badge = '★ Maestro del Gremio';
  else if (s && s.eggs >= 10) badge = '★ Gran Nidada Dorada';
  else if (nP >= 2) {
    const scores = players.map((p) => Number(p.score)).filter((v) => !isNaN(v)).sort((a, b) => b - a);
    const diff = scores.length >= 2 ? (scores[0] - scores[1]) : 0;
    if (diff >= 25) badge = `★ Dominio Total (+${diff})`;
    else if (diff > 0 && diff <= 5) badge = `★ Duelo al Límite (+${diff})`;
    else if (diff > 0) badge = `★ Ventaja de +${diff} pts`;
  }

  const prettyNames = { dragon: 'Dragones', egg: 'Huevos', coin: 'Monedas', guild: 'Gremio', cards: 'Cartas' };
  let line2 = '';
  if (five && five.length > 0) {
    const totalPts = Math.max(1, wSc || five.reduce((a, x) => a + Math.max(0, x.num), 0));
    const best = [...five].sort((a, b) => b.num - a.num)[0];
    if (best && best.num > 0) {
      line2 = `Fuerte: ${prettyNames[best.kind] || 'Dragones'} (${Math.round((best.num / totalPts) * 100)}%)`;
    }
  }
  const dStr = formatDisplayDate(match.date, match.createdAtMs);
  if (!line2) {
    line2 = catsLed >= 3 ? `Líder en ${catsLed}/5 áreas` : `${dStr}${match.duration ? ` · ${match.duration}m` : ''}`;
  }

  const rawNote = String(match.notes || '').trim();
  const line3 = rawNote
    ? `“${rawNote}”`
    : (catsLed >= 3
        ? `Líder en ${catsLed}/5 áreas · ${match.duration || 90} min`
        : `${dStr}${match.duration ? ` · ${match.duration} min` : ''}`);

  return { badge, line2, line3 };
}

// Calcula un apodo/epíteto dinámico y único para CADA jugador según su rendimiento real en esta partida!
function computeWyrmspanPlayerEpithets(players, allStats) {
  const used = new Set();
  const scores = players.map((p) => Number(p.score)).filter((v) => !isNaN(v));
  const maxSc = scores.length > 0 ? Math.max(...scores) : 0;

  // Máximo de cada una de las 5 categorías en la mesa para detectar al especialista de cada área
  const validSt = (allStats || []).filter((st) => st && Array.isArray(st.five));
  const catMax = [0, 1, 2, 3, 4].map((ci) =>
    validSt.length > 0 ? Math.max(...validSt.map((st) => st.five[ci].num)) : 0
  );

  return players.map((pl, idx) => {
    const isWin = Boolean(pl.winner);
    const sc = Number(pl.score) || 0;
    const st = allStats?.[idx] || null;
    const candidates = [];

    if (st && Array.isArray(st.five)) {
      const [dr, eg, co, gu, ca] = st.five.map((x) => x.num);
      const tot = Math.max(1, sc || (dr + eg + co + gu + ca));

      // 1) Especialidades sobresalientes según rendimiento real en esta partida
      if (eg >= 9 && eg === catMax[1]) candidates.push('Nidada Dorada');
      if (gu >= 24 && gu === catMax[3]) candidates.push('Voz del Gremio');
      if (co >= 10 && co === catMax[2]) candidates.push('Caudal de Oro');
      if (ca >= 10 && ca === catMax[4]) candidates.push('Archivo Secreto');
      if (dr >= 46 && dr === catMax[0]) candidates.push('Legión Alada');

      // 2) Hazañas por puntaje o duelo reñido
      if (sc >= 120) candidates.push('Leyenda Alada');
      else if (sc >= 100 && isWin) candidates.push('Centurión Real');
      if (!isWin && maxSc > 0 && (maxSc - sc) > 0 && (maxSc - sc) <= 5) candidates.push('A un Suspiro');

      // 3) Motor proporcional principal del jugador
      const shares = [
        { k: 'eg', ratio: eg / tot, title: 'Nidada Dorada',    val: eg },
        { k: 'gu', ratio: gu / tot, title: 'Voz del Gremio',   val: gu },
        { k: 'ca', ratio: ca / tot, title: 'Archivo Secreto',  val: ca },
        { k: 'co', ratio: co / tot, title: 'Caudal de Oro',    val: co },
        { k: 'dr', ratio: dr / tot, title: 'Fuerza Dracónica', val: dr },
      ].filter((x) => x.val > 0);
      // Prioriza especialidad distintiva (huevos/gremio/cartas/oro si destacan, si no dragones)
      if (eg / tot >= 0.14) candidates.push('Nidada Dorada');
      if (gu / tot >= 0.28) candidates.push('Voz del Gremio');
      if (ca / tot >= 0.12) candidates.push('Archivo Secreto');
      if (co / tot >= 0.12) candidates.push('Caudal de Oro');
      shares.sort((a, b) => b.ratio - a.ratio);
      shares.forEach((sh) => candidates.push(sh.title));
      candidates.push('Senda Equilibrada');
    } else {
      // Sin calculadora: apodos según resultado y margen
      if (isWin && sc >= 100) candidates.push('Centurión Real');
      if (isWin && scores.length >= 2) {
        const sorted = [...scores].sort((a, b) => b - a);
        const diff = sorted[0] - sorted[1];
        if (diff >= 20) candidates.push('Dominio Total');
        else if (diff <= 5) candidates.push('Victoria al Límite');
      }
      if (!isWin && maxSc > 0 && (maxSc - sc) <= 5) candidates.push('A un Suspiro');
      candidates.push(isWin ? 'Llama Suprema' : 'Senda de Cavernas', 'Vuelo Certero', 'Aliento Ancestral', 'Eco de Gruta');
    }

    const picked = candidates.find((c) => c && !used.has(c)) || candidates[0] || '';
    if (picked) used.add(picked);
    return picked;
  });
}

// =========================================================================
// TARJETA COMPACTA DE DRACÓLOGO (LADO A LADO — CERO ESPACIO EN BLANCO!)
// =========================================================================
function drawWyrmspanCodexPlayerCard(ctx, baseImg, match, pl, pPerf, dMeta, x, y, w, h, { isWinner = false, rankNum = 1, ultraCompact = false, epithet = '' } = {}) {
  const hasSc = pl.score !== null && pl.score !== undefined && pl.score !== '';
  const stats = extractWyrmspanDetailedStats(match, pl.name, pl.score);
  const metrics5 = stats?.five || null;
  const hasMetrics = Array.isArray(metrics5) && metrics5.length > 0;
  const prof = getPlayerProfile(pl.name);
  const pCol = getWyrmspanWatercolorPlayerColor(prof.color);
  const bOut = isWinner ? '#B88635' : '#968480';
  const bIn  = isWinner ? 'rgba(184,134,53,0.40)' : 'rgba(134,116,112,0.28)';

  const traceNotched = (px, py, pw, ph, n = 8) => {
    ctx.beginPath();
    ctx.moveTo(px + n, py); ctx.lineTo(px + pw - n, py);
    ctx.arc(px + pw, py, n, Math.PI, Math.PI * 0.5, true);
    ctx.lineTo(px + pw, py + ph - n);
    ctx.arc(px + pw, py + ph, n, -Math.PI * 0.5, Math.PI, true);
    ctx.lineTo(px + n, py + ph);
    ctx.arc(px, py + ph, n, 0, -Math.PI * 0.5, true);
    ctx.lineTo(px, py + n);
    ctx.arc(px, py, n, Math.PI * 0.5, 0, true);
    ctx.closePath();
  };

  ctx.save();
  ctx.shadowColor = isWinner ? 'rgba(128,82,22,0.15)' : 'rgba(48,34,30,0.09)';
  ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
  traceNotched(x, y, w, h, 8);
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  if (isWinner) { bg.addColorStop(0, '#FFFDF7'); bg.addColorStop(0.55, '#FAF0D5'); bg.addColorStop(1, '#F2DFB4'); }
  else { bg.addColorStop(0, '#FDFBF9'); bg.addColorStop(0.55, '#F5EFEF'); bg.addColorStop(1, '#EBE2E6'); }
  ctx.fillStyle = bg; ctx.fill();
  ctx.restore();

  traceNotched(x, y, w, h, 8);
  ctx.strokeStyle = bOut; ctx.lineWidth = isWinner ? 2.0 : 1.35; ctx.stroke();
  traceNotched(x + 4, y + 4, w - 8, h - 8, 6);
  ctx.strokeStyle = bIn; ctx.lineWidth = 0.85; ctx.stroke();

  // Mini cinta superior integrada en el borde
  const ribTxt = isWinner ? '★ GRAN DRACÓLOGO ★' : `DRACÓLOGO · #${rankNum}`;
  ctx.save();
  ctx.font = `700 ${ultraCompact ? 7.6 : 8.6}px ${SHARE_FONT_WYRMSPAN}`;
  const rW = Math.min(w - 50, Math.ceil(ctx.measureText(ribTxt).width) + 18);
  const rH = ultraCompact ? 14 : 16;
  const rX = x + w / 2 - rW / 2, rY = y - Math.round(rH * 0.42);
  canvasRoundRect(ctx, rX, rY, rW, rH, 4);
  ctx.fillStyle = isWinner ? '#E9D099' : '#DFD4D8'; ctx.fill();
  ctx.strokeStyle = bOut; ctx.lineWidth = 0.95; ctx.stroke();
  ctx.fillStyle = isWinner ? '#542A0E' : '#4C3B44';
  canvasFillTextExactBoxCenter(ctx, ribTxt, x + w / 2, rY + rH / 2, { ignoreAccentsY: true });
  ctx.restore();

  const bodyMidY = y + 7 + (h - 7) / 2;
  const scStr = hasSc ? String(pl.score) : '';

  if (ultraCompact) {
    // 3 JUGADORES LADO A LADO (w ~ 274px): Retrato + Nombre + Escudo VP arriba | 5 iconos limpios a todo lo ancho abajo!
    const topY = y + 39;
    const avR = 20;
    const avX = x + avR + 12;
    drawWyrmspanDragonPortrait(ctx, baseImg, dMeta, avX, topY, avR, { isWinner, ringColor: pCol });

    const crestScale = 0.78;
    const crestReserve = hasSc ? (scStr.length >= 3 ? 52 : 46) : 0;
    const nLeft = avX + avR + 9;
    const maxNW = Math.max(66, (x + w - 12 - crestReserve) - nLeft);
    ctx.save();
    let nSz = 20;
    while (nSz > 13.5) {
      ctx.font = `italic 700 ${nSz}px ${SHARE_FONT_STORY_NUM}`;
      if (ctx.measureText(pl.name).width <= maxNW) break;
      nSz -= 1;
    }
    ctx.textAlign = 'left'; ctx.fillStyle = isWinner ? '#3F1C10' : '#32262C';
    canvasFillTextOpticalCenter(ctx, pl.name, nLeft, topY);
    ctx.restore();

    if (hasSc) {
      canvasDrawWyrmspanCardVpCrest(ctx, x + w - 12 - crestReserve * 0.5, topY - 1, scStr, {
        scale: crestScale,
        inkColor: isWinner ? '#5A3214' : '#534452',
        fillBand: isWinner ? '#F4DFB0' : '#EAE1E8',
        fillBandEnd: isWinner ? '#D9BC84' : '#CEC0CA',
        scoreColor: isWinner ? '#7A2614' : '#3B2C38',
      });
    }

    // Separador fino + 5 iconos acuarela a todo el ancho de la tarjeta
    const divY = y + 66;
    const row2Y = y + 86;
    ctx.save();
    ctx.strokeStyle = isWinner ? 'rgba(184,134,53,0.32)' : 'rgba(134,116,112,0.24)'; ctx.lineWidth = 0.85;
    ctx.beginPath(); ctx.moveTo(x + 12, divY); ctx.lineTo(x + w - 12, divY); ctx.stroke();
    ctx.restore();

    if (hasMetrics) {
      const innerX = x + 12, innerW = w - 24;
      const icSz = 14.5, fPx = 12.2, iGap = 3;
      ctx.save();
      ctx.font = `italic 700 ${fPx}px ${SHARE_FONT_STORY_NUM}`;
      const itemWs = metrics5.map((m) => icSz + iGap + ctx.measureText(m.val).width + 1);
      const gap = Math.max(3, (innerW - itemWs.reduce((a, b) => a + b, 0)) / 4);
      let mx = innerX;
      metrics5.forEach((m, idx) => {
        drawWyrmspanRealAssetIcon(ctx, baseImg, m.kind, mx + icSz / 2, row2Y, icSz);
        canvasFillWyrmspanLoraBold(ctx, m.val, mx + icSz + iGap, row2Y, fPx, m.col, { align: 'left', weightBoost: 0.028 });
        mx += itemWs[idx] + gap;
      });
      ctx.restore();
    } else if (pPerf?.marginTxt) {
      canvasFillWyrmspanLoraBold(ctx, `${dMeta?.cave || ''} · ${pPerf.marginTxt}`, x + w / 2, row2Y, 12, '#6A5B62', { align: 'center', weightBoost: 0.02 });
    }
    return;
  }

  // FORMATO ESTÁNDAR LADO A LADO (1P, 2P, 4–6P — w ~ 414px, h ~ 94..108px)
  const avR = h >= 104 ? 32 : 26;
  const avX = x + avR + 14;
  drawWyrmspanDragonPortrait(ctx, baseImg, dMeta, avX, bodyMidY, avR, { isWinner, ringColor: pCol });

  const leftTxt = avX + avR + 13;
  const rightPad = x + w - 14;
  const availW = Math.max(120, rightPad - leftTxt);

  const row1Y = (hasMetrics || (hasSc && pPerf?.marginTxt)) ? (bodyMidY - (h >= 104 ? 20 : 17)) : bodyMidY;
  const crestScale = h >= 104 ? 0.94 : 0.84;
  const crestReserveW = hasSc ? (scStr.length >= 3 ? 62 : 54) * crestScale : 0;

  ctx.save();
  const maxNameW = Math.max(88, availW - crestReserveW - 10);
  let nSz = h >= 104 ? 25 : 21;
  while (nSz > 14.5) {
    ctx.font = `italic 700 ${nSz}px ${SHARE_FONT_STORY_NUM}`;
    if (ctx.measureText(pl.name).width <= maxNameW) break;
    nSz -= 1;
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = isWinner ? '#3F1C10' : '#32262C';
  const nameActualW = ctx.measureText(pl.name).width;
  canvasFillTextOpticalCenter(ctx, pl.name, leftTxt, row1Y);

  // Epíteto / apodo dinámico según el rendimiento del jugador en esta partida (rellena con clase el espacio tras el nombre!)
  const epClean = String(epithet || '').trim();
  const remSpace = (availW - crestReserveW - 12) - nameActualW;
  if (epClean && remSpace >= 74) {
    const sepX = leftTxt + nameActualW + 10;
    // Pequeño rombo ornamental en bronce/dorado separando nombre y apodo
    ctx.beginPath();
    ctx.moveTo(sepX, row1Y - 2.6); ctx.lineTo(sepX + 2.6, row1Y); ctx.lineTo(sepX, row1Y + 2.6); ctx.lineTo(sepX - 2.6, row1Y);
    ctx.closePath();
    ctx.fillStyle = isWinner ? 'rgba(182,131,45,0.68)' : 'rgba(130,108,122,0.58)';
    ctx.fill();

    const epX = sepX + 9;
    const maxEpW = Math.max(54, remSpace - 22);
    let epSz = h >= 104 ? 13.4 : 11.8;
    while (epSz > 10.2) {
      ctx.font = `italic 600 ${epSz.toFixed(1)}px ${SHARE_FONT_STORY_NUM}`;
      if (ctx.measureText(epClean).width <= maxEpW) break;
      epSz -= 0.4;
    }
    ctx.fillStyle = isWinner ? '#8C6226' : '#76616F';
    canvasFillTextOpticalCenter(ctx, canvasTruncateText(ctx, epClean, maxEpW), epX, row1Y + 0.8);
  }
  ctx.restore();

  if (hasSc) {
    const crestCx = rightPad - (scStr.length >= 3 ? 29 : 24) * crestScale;
    canvasDrawWyrmspanCardVpCrest(ctx, crestCx, row1Y - 2.0, scStr, {
      scale: crestScale,
      inkColor: isWinner ? '#5A3214' : '#534452',
      fillBand: isWinner ? '#F4DFB0' : '#EAE1E8',
      fillBandEnd: isWinner ? '#D9BC84' : '#CEC0CA',
      scoreColor: isWinner ? '#7A2614' : '#3B2C38',
    });
  }

  const dividerY = bodyMidY + 7;
  const row2Y = bodyMidY + (h >= 104 ? 23 : 19.5);
  ctx.save();
  ctx.strokeStyle = isWinner ? 'rgba(184,134,53,0.32)' : 'rgba(134,116,112,0.24)'; ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.moveTo(leftTxt, dividerY); ctx.lineTo(rightPad, dividerY); ctx.stroke();
  ctx.restore();

  if (hasMetrics) {
    ctx.save();
    const icSz = h >= 104 ? 17.5 : 15.0;
    const fPx  = h >= 104 ? 14.5 : 12.8;
    const iGap = 4;
    ctx.font = `italic 700 ${fPx}px ${SHARE_FONT_STORY_NUM}`;
    const itemWs = metrics5.map((m) => icSz + iGap + ctx.measureText(m.val).width + 1);
    const sumW = itemWs.reduce((a, b) => a + b, 0);
    const gap = Math.max(4, Math.min(18, (availW - sumW) / Math.max(1, metrics5.length - 1)));
    let mx = leftTxt;
    metrics5.forEach((m, idx) => {
      drawWyrmspanRealAssetIcon(ctx, baseImg, m.kind, mx + icSz / 2, row2Y, icSz);
      canvasFillWyrmspanLoraBold(ctx, m.val, mx + icSz + iGap, row2Y, fPx, m.col, { align: 'left', weightBoost: 0.030 });
      mx += itemWs[idx] + gap;
    });
    ctx.restore();
  } else {
    ctx.save(); ctx.textAlign = 'left';
    ctx.font = `italic 600 ${h >= 104 ? 13.5 : 12.0}px ${SHARE_FONT_STORY_NUM}`;
    ctx.fillStyle = isWinner ? '#845017' : '#6A5B62';
    canvasFillTextOpticalCenter(ctx, dMeta?.cave || 'Expedición Dracónica', leftTxt, row2Y);
    if (pPerf?.marginTxt) {
      canvasFillWyrmspanLoraBold(ctx, String(pPerf.marginTxt), rightPad, row2Y, h >= 104 ? 14 : 12.5, isWinner ? '#8C2F1B' : '#6A5B62', { align: 'right', weightBoost: 0.028 });
    }
    ctx.restore();
  }
}

// =========================================================================
// TABLERO AUTÉNTICO DE OBJETIVOS DE LAS 4 RONDAS DE WYRMSPAN
// (Fiel al tablero físico: 4 losetas con rayado manual, 3 carriles acuarela
//  1.º oro / 2.º plata / 3.º bronce, puntos 4/1·5/2/1·6/3/2·7/4/3 y cubos 3D!)
// Si la partida aún no tiene los 4 objetivos guardados, construye el podio de
// 4 Pilares reales de la partida (Dragones, Gremio, Huevos, Cartas y Tesoro)!
// =========================================================================
function buildWyrmspanObjectivesBoardData(match, players, allStats) {
  const officialPts = [
    ['4', '1', '0'],
    ['5', '2', '1'],
    ['6', '3', '2'],
    ['7', '4', '3'],
  ];
  const romans = ['I', 'II', 'III', 'IV'];

  // 1) Lee directamente los puestos de las 4 rondas desde `meta.calcSnapshot` de la calculadora de Wyrmspan!
  //    Usa títulos limpios y generales ("Objetivo 1", "Objetivo 2", "Objetivo 3", "Objetivo 4") sin pedir seleccionar losetas.
  const snap = match?.meta?.calcSnapshot;
  const snapState = (snap && snap.kind === 'wyrmspan' && snap.state && Array.isArray(snap.state.players)) ? snap.state : null;
  if (snapState) {
    const hasAnyRank = snapState.players.some((sp) => Array.isArray(sp?.objRanks) && sp.objRanks.some((r) => Number(r) > 0));
    if (hasAnyRank) {
      return {
        mode: 'objectives',
        header: 'OBJETIVOS DE RONDA · PUESTOS EN TABLERO',
        cols: [0, 1, 2, 3].map((rIdx) => {
          const p1 = [], p2 = [], p3 = [];
          snapState.players.forEach((sp, sIdx) => {
            const rk = Array.isArray(sp?.objRanks) ? (Number(sp.objRanks[rIdx]) || 0) : 0;
            if (rk <= 0) return;
            const spName = String(sp.name || '').trim();
            const matchedPl = players.find((pl) => normName(pl.name) === normName(spName)) || players[sIdx] || { name: spName };
            const finalName = matchedPl?.name || spName;
            if (!finalName) return;
            if (rk === 1) p1.push(finalName);
            else if (rk === 2) p2.push(finalName);
            else if (rk === 3) p3.push(finalName);
          });
          return {
            tag: `RONDA ${romans[rIdx]}`,
            title: `Objetivo ${rIdx + 1}`,
            pts: officialPts[rIdx],
            p1, p2, p3,
          };
        }),
      };
    }
  }

  // 2) Fallback automático para partidas antiguas sin calculadora: Podio por 4 Pilares de la partida
  const validWithStats = players.map((pl, idx) => ({ pl, st: allStats[idx] })).filter((x) => x.st);
  const pillars = [
    { tag: 'PILAR I',   title: 'Dragones', fn: (st) => st.five[0].num },
    { tag: 'PILAR II',  title: 'Gremio',   fn: (st) => st.five[3].num },
    { tag: 'PILAR III', title: 'Huevos',   fn: (st) => st.five[1].num },
    { tag: 'PILAR IV',  title: 'Cartas',   fn: (st) => st.five[4].num + st.five[2].num },
  ];

  const cols = pillars.map((pil) => {
    if (validWithStats.length === 0) {
      return { tag: pil.tag, title: pil.title, pts: ['', '', ''], p1: [], p2: [], p3: [] };
    }
    const scored = validWithStats.map((x) => ({ name: x.pl.name, v: pil.fn(x.st) })).sort((a, b) => b.v - a.v);
    const uniqVals = [...new Set(scored.map((x) => x.v))];
    const p1 = scored.filter((x) => x.v === uniqVals[0]).map((x) => x.name);
    const p2 = uniqVals.length >= 2 ? scored.filter((x) => x.v === uniqVals[1]).map((x) => x.name) : [];
    const p3 = uniqVals.length >= 3 ? scored.filter((x) => x.v === uniqVals[2]).map((x) => x.name) : [];
    return {
      tag: pil.tag,
      title: pil.title,
      pts: [
        uniqVals[0] !== undefined ? String(uniqVals[0]) : '',
        uniqVals[1] !== undefined ? String(uniqVals[1]) : '',
        uniqVals[2] !== undefined ? String(uniqVals[2]) : '',
      ],
      p1, p2, p3,
    };
  });

  return {
    mode: 'pillars',
    header: 'PODIO POR PILARES · PUESTOS EN MESA',
    cols,
  };
}

function drawWyrmspanRoundObjectivesBoard(ctx, match, players, allStats, x, y, w, h) {
  const data = buildWyrmspanObjectivesBoardData(match, players, allStats);
  const compact = h < 135;

  const colMap = {};
  players.forEach((p) => {
    colMap[normName(p.name)] = getWyrmspanWatercolorPlayerColor(getPlayerProfile(p.name).color);
  });
  const colorFor = (name) => colMap[normName(name)] || getWyrmspanWatercolorPlayerColor(getPlayerProfile(name).color);

  // Marco contenedor naturalista del tablero de Objetivos
  ctx.save();
  canvasRoundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = '#FAF6EC'; ctx.fill();
  ctx.strokeStyle = '#B8A793'; ctx.lineWidth = 1.3; ctx.stroke();
  ctx.restore();

  const hdrH = compact ? 18 : 23;
  ctx.save();
  ctx.font = `700 ${compact ? 8.8 : 9.6}px ${SHARE_FONT_WYRMSPAN}`;
  ctx.fillStyle = '#6E5A4C';
  canvasFillTextExactBoxCenter(ctx, data.header, x + w / 2, y + hdrH / 2 + 1, { ignoreAccentsY: true });
  ctx.restore();

  const innerX = x + 10, innerW = w - 20;
  const labelColW = 64; // Columna izquierda con insignia "PUESTO" arriba y aros 1.º / 2.º (/ 3.º) abajo
  const gridX = innerX + labelColW;
  const gridW = innerW - labelColW;
  const colW = gridW / 4;

  // 1) FILA SUPERIOR: INSIGNIA DE ESQUINA "PUESTO" A LA IZQUIERDA + 4 LOSETAS DE PERGAMINO A LA DERECHA
  const tileTop = y + hdrH + 2;
  const tileH = compact ? 30 : 44;

  // Celda de esquina izquierda (llena el hueco en blanco a la izquierda de los cuadros de objetivo!)
  const cornerW = labelColW - 6;
  ctx.save();
  canvasRoundRect(ctx, innerX, tileTop, cornerW, tileH, 5);
  const cg = ctx.createLinearGradient(innerX, tileTop, innerX, tileTop + tileH);
  cg.addColorStop(0, '#F5ECDA'); cg.addColorStop(1, '#E8DAC1');
  ctx.fillStyle = cg; ctx.fill();
  ctx.strokeStyle = '#B59E82'; ctx.lineWidth = 1.0; ctx.stroke();
  // Pequeño emblema de estrella-rombo dorado + rótulo "PUESTO"
  const cCx = innerX + cornerW / 2;
  if (!compact) {
    const syStar = tileTop + 13;
    ctx.beginPath();
    ctx.moveTo(cCx, syStar - 5.5); ctx.lineTo(cCx + 4.2, syStar); ctx.lineTo(cCx, syStar + 5.5); ctx.lineTo(cCx - 4.2, syStar);
    ctx.closePath();
    ctx.fillStyle = '#B6832D'; ctx.fill();
    ctx.strokeStyle = 'rgba(138,94,30,0.45)'; ctx.lineWidth = 0.85;
    ctx.beginPath(); ctx.moveTo(cCx - 16, syStar); ctx.lineTo(cCx - 7, syStar); ctx.moveTo(cCx + 7, syStar); ctx.lineTo(cCx + 16, syStar); ctx.stroke();
    ctx.font = `700 8.5px ${SHARE_FONT_WYRMSPAN}`;
    ctx.fillStyle = '#5E432C';
    canvasFillTextExactBoxCenter(ctx, 'PUESTO', cCx, tileTop + 30.5, { ignoreAccentsY: true });
  } else {
    ctx.font = `700 8.0px ${SHARE_FONT_WYRMSPAN}`;
    ctx.fillStyle = '#5E432C';
    canvasFillTextExactBoxCenter(ctx, 'PUESTO', cCx, tileTop + tileH / 2, { ignoreAccentsY: true });
  }
  ctx.restore();

  // Las 4 losetas generales de objetivo (RONDA I–IV · Objetivo 1–4)
  data.cols.forEach((col, i) => {
    const tx = gridX + i * colW + 4;
    const tw = colW - 8;
    ctx.save();
    ctx.shadowColor = 'rgba(54,38,24,0.09)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 1.5;
    canvasRoundRect(ctx, tx, tileTop, tw, tileH, 5);
    const tg = ctx.createLinearGradient(tx, tileTop, tx, tileTop + tileH);
    tg.addColorStop(0, '#FDFBF5'); tg.addColorStop(1, '#EFE8D8');
    ctx.fillStyle = tg; ctx.fill();
    ctx.restore();

    canvasRoundRect(ctx, tx, tileTop, tw, tileH, 5);
    ctx.strokeStyle = '#AA9884'; ctx.lineWidth = 1.0; ctx.stroke();

    // Rayado manual característico en las esquinas de la loseta
    ctx.save();
    ctx.strokeStyle = 'rgba(110,92,76,0.34)'; ctx.lineWidth = 0.85;
    for (let k = 0; k < 5; k++) {
      const hx = tx + 6 + k * 5;
      ctx.beginPath(); ctx.moveTo(hx, tileTop + 4); ctx.lineTo(hx + 4, tileTop + 1); ctx.stroke();
      const bx = tx + tw - 28 + k * 5;
      ctx.beginPath(); ctx.moveTo(bx, tileTop + tileH - 1); ctx.lineTo(bx + 4, tileTop + tileH - 4); ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    if (!compact) {
      ctx.font = `700 8.5px ${SHARE_FONT_WYRMSPAN}`;
      ctx.fillStyle = '#8C5B24';
      canvasFillTextExactBoxCenter(ctx, col.tag, tx + tw / 2, tileTop + 12.5, { ignoreAccentsY: true });
      ctx.font = `italic 700 13.5px ${SHARE_FONT_STORY_NUM}`;
      ctx.fillStyle = '#3B281E';
      canvasFillTextExactBoxCenter(ctx, col.title, tx + tw / 2, tileTop + 30.5);
    } else {
      ctx.font = `italic 700 11.5px ${SHARE_FONT_STORY_NUM}`;
      ctx.fillStyle = '#3B281E';
      canvasFillTextExactBoxCenter(ctx, col.title, tx + tw / 2, tileTop + tileH / 2);
    }
    ctx.restore();
  });

  // 2) CARRILES ADAPTATIVOS AL NÚMERO REAL DE JUGADORES:
  //    1P -> 1 fila (1.º) | 2P -> 2 filas (1.º y 2.º) | 3P+ -> 3 filas (1.º, 2.º y 3.º)!
  const anyP3 = data.cols.some((c) => (c.p3 || []).length > 0);
  const laneCount = anyP3
    ? 3
    : (players.length <= 1 ? 1 : (players.length === 2 ? 2 : 3));

  const lanesTop = tileTop + tileH + 7;
  const lanesH = (y + h - 9) - lanesTop;
  const laneH = lanesH / laneCount;

  const laneSpecs = [
    { rankKey: 'p1', label: '1.º', bg: 'rgba(218,178,94,0.28)',  ring: '#B6832D', txtCol: '#6B4510' },
    { rankKey: 'p2', label: '2.º', bg: 'rgba(156,163,175,0.22)', ring: '#7D828A', txtCol: '#474C54' },
    { rankKey: 'p3', label: '3.º', bg: 'rgba(168,120,86,0.22)',  ring: '#8C5B3C', txtCol: '#5E3A24' },
  ];

  for (let lIdx = 0; lIdx < laneCount; lIdx++) {
    const sp = laneSpecs[lIdx];
    const ly = lanesTop + lIdx * laneH;
    const lMidY = ly + laneH / 2;

    ctx.save();
    canvasRoundRect(ctx, innerX, ly + 2.5, innerW, laneH - 5, 6);
    ctx.fillStyle = sp.bg; ctx.fill();
    ctx.restore();

    // Aro oficial 1.º / 2.º / 3.º centrado exactamente bajo la insignia "PUESTO"
    const badgeR = Math.min(14.5, (laneH - 10) / 2);
    const badgeCx = innerX + cornerW / 2;
    ctx.save();
    ctx.beginPath(); ctx.arc(badgeCx, lMidY, badgeR, 0, Math.PI * 2);
    ctx.fillStyle = '#FCF9F0'; ctx.fill();
    ctx.strokeStyle = sp.ring; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.font = `italic 700 ${badgeR >= 13 ? 12.2 : 10.5}px ${SHARE_FONT_STORY_NUM}`;
    ctx.fillStyle = sp.txtCol;
    canvasFillTextExactBoxCenter(ctx, sp.label, badgeCx, lMidY);
    ctx.restore();

    // Celdas de las 4 rondas — número fijo en columna vertical recta + cubos 3D compactos centrados!
    data.cols.forEach((col, cIdx) => {
      const cxCell = gridX + cIdx * colW;
      const centerColX = cxCell + colW / 2;
      if (cIdx > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(120,104,88,0.22)'; ctx.lineWidth = 0.85;
        ctx.beginPath(); ctx.moveTo(cxCell, ly + 5); ctx.lineTo(cxCell, ly + laneH - 5); ctx.stroke();
        ctx.restore();
      }

      const ptTxt = col.pts[lIdx] || '';
      const rankedPlayers = col[sp.rankKey] || [];
      const hasCubes = rankedPlayers.length > 0;
      const numFontSz = laneCount <= 2 && !compact ? 17.5 : (compact ? 13.5 : 15.5);
      const cubeSz = laneCount <= 2 && !compact ? 19.5 : (compact ? 14.5 : 16.5);

      // Posición X fija del número en todas las filas de esta columna -> alineación vertical perfecta (4 / 1 / 0)!
      const numX = centerColX - 18;
      if (ptTxt) {
        ctx.save();
        if (!hasCubes) ctx.globalAlpha = 0.56;
        canvasFillWyrmspanLoraBold(ctx, ptTxt, numX, lMidY, numFontSz, sp.txtCol, { align: 'center', weightBoost: hasCubes ? 0.028 : 0.020 });
        ctx.restore();
      }

      if (hasCubes) {
        const step = cubeSz * 1.15;
        const firstCubeX = rankedPlayers.length === 1
          ? (centerColX + 12)
          : (centerColX + 12 - ((rankedPlayers.length - 1) * step) * 0.35);
        rankedPlayers.forEach((pName, pIdx) => {
          drawWyrmspanWoodenCube(ctx, firstCubeX + pIdx * step, lMidY, cubeSz, colorFor(pName));
        });
      }
    });
  }
}

// =========================================================================
// FRANJA COMPARATIVA INTEGRADA BAJO LOS 5 TÍTULOS YA IMPRESOS EN LA LÁMINA
// Centros calibrados EXACTAMENTE bajo los 5 títulos impresos (203 · 372 · 553 · 732 · 910)!
// =========================================================================
function drawWyrmspanComparativeBottomBar(ctx, players, allStats, numY) {
  const cellCx = [203.0, 371.9, 553.1, 731.8, 909.8];

  const validPlayers = players
    .map((pl, idx) => ({
      pl,
      idx,
      col: getWyrmspanWatercolorPlayerColor(getPlayerProfile(pl.name).color),
      stats: allStats[idx],
    }))
    .filter((entry) => entry.stats && Array.isArray(entry.stats.five));

  cellCx.forEach((cx, catIdx) => {
    if (validPlayers.length === 0) {
      canvasFillWyrmspanLoraBold(ctx, '—', cx, numY, 20, '#9E8F83', { align: 'center', weightBoost: 0.02 });
      return;
    }

    const vals = validPlayers.map((vp) => ({
      name: vp.pl.name,
      col: vp.col,
      num: vp.stats.five[catIdx].num,
      val: vp.stats.five[catIdx].val,
    }));
    const sumCat = vals.reduce((a, v) => a + Math.max(0, v.num), 0);
    const maxCat = Math.max(...vals.map((v) => v.num));

    if (vals.length === 1) {
      const soloTot = Math.max(1, Number(validPlayers[0].pl.score) || sumCat || 1);
      const pct = Math.round((vals[0].num / soloTot) * 100);
      canvasFillWyrmspanLoraBold(ctx, `${vals[0].val}`, cx - 18, numY, 25, vals[0].col, { align: 'center', weightBoost: 0.032 });
      canvasFillWyrmspanLoraBold(ctx, `(${pct}%)`, cx + 22, numY + 1, 14, '#736154', { align: 'center', weightBoost: 0.02 });
    } else if (vals.length === 2) {
      const [a, b] = vals;
      const aLead = a.num > b.num;
      const bLead = b.num > a.num;
      const aSz = aLead ? 25.5 : 22;
      const bSz = bLead ? 25.5 : 22;
      ctx.save();
      ctx.font = `italic 700 ${aSz}px ${SHARE_FONT_STORY_NUM}`;
      const wa = ctx.measureText(a.val).width;
      ctx.font = `italic 700 ${bSz}px ${SHARE_FONT_STORY_NUM}`;
      const wb = ctx.measureText(b.val).width;
      const sepW = 16;
      const sx0 = cx - (wa + sepW + wb) / 2;
      ctx.restore();

      canvasFillWyrmspanLoraBold(ctx, a.val, sx0 + wa / 2, numY, aSz, a.col, { align: 'center', weightBoost: aLead ? 0.036 : 0.025 });
      ctx.save();
      ctx.font = `700 13px ${SHARE_FONT_WYRMSPAN}`; ctx.fillStyle = '#A8998B';
      canvasFillTextExactBoxCenter(ctx, '·', sx0 + wa + sepW / 2, numY);
      ctx.restore();
      canvasFillWyrmspanLoraBold(ctx, b.val, sx0 + wa + sepW + wb / 2, numY, bSz, b.col, { align: 'center', weightBoost: bLead ? 0.036 : 0.025 });
    } else if (vals.length === 3) {
      const sz = 18.5;
      ctx.save();
      ctx.font = `italic 700 ${sz}px ${SHARE_FONT_STORY_NUM}`;
      const ws = vals.map((v) => ctx.measureText(v.val).width);
      const sep = 10;
      let curX = cx - (ws.reduce((a, b) => a + b, 0) + sep * 2) / 2;
      ctx.restore();
      vals.forEach((v, i) => {
        const isTop = v.num === maxCat && maxCat > 0;
        canvasFillWyrmspanLoraBold(ctx, v.val, curX + ws[i] / 2, numY, sz, v.col, { align: 'center', weightBoost: isTop ? 0.036 : 0.024 });
        curX += ws[i];
        if (i < 2) {
          ctx.save(); ctx.font = `700 11px ${SHARE_FONT_WYRMSPAN}`; ctx.fillStyle = '#A8998B';
          canvasFillTextExactBoxCenter(ctx, '·', curX + sep / 2, numY); ctx.restore();
          curX += sep;
        }
      });
    } else {
      const sorted = [...vals].sort((a, b) => b.num - a.num);
      const top = sorted[0];
      const tiedTop = sorted.filter((v) => v.num === top.num && top.num > 0).length > 1;
      const leaderTxt = top.num === 0 ? '0' : (tiedTop ? `= ${top.val}` : `${top.name.slice(0, 6)} ${top.val}`);
      canvasFillWyrmspanLoraBold(ctx, leaderTxt, cx, numY, 18, top.num === 0 ? '#8C7B6E' : top.col, { align: 'center', weightBoost: 0.030 });
    }
  });
}

// Textos nítidos y perfectamente centrados dentro de la caja nativa "LEYENDA DE SÍMBOLOS"
function drawWyrmspanNativeLegendTexts(ctx, yBase = 1350.0) {
  const items = [
    { x: 152, maxW: 112, l1: 'Dragones',        l2: 'y hab. de fin' },
    { x: 325, maxW: 118, l1: 'Huevos puestos',  l2: '1 pt por huevo' },
    { x: 505, maxW: 118, l1: 'Monedas, almac.', l2: 'y sobrantes' },
    { x: 687, maxW: 115, l1: 'Gremio',          l2: 'y obj. de ronda' },
    { x: 867, maxW: 115, l1: 'Solapadas',       l2: '1 pt por carta' },
  ];

  items.forEach((it) => {
    ctx.save();
    ctx.textAlign = 'left';
    let sz1 = 13.6;
    while (sz1 > 10.5) {
      ctx.font = `italic 700 ${sz1.toFixed(1)}px ${SHARE_FONT_STORY_NUM}`;
      if (ctx.measureText(it.l1).width <= it.maxW) break;
      sz1 -= 0.4;
    }
    ctx.fillStyle = '#3B271D';
    canvasFillTextOpticalCenter(ctx, it.l1, it.x, yBase - 8.5);

    let sz2 = 12.6;
    while (sz2 > 10.0) {
      ctx.font = `italic 600 ${sz2.toFixed(1)}px ${SHARE_FONT_STORY_NUM}`;
      if (ctx.measureText(it.l2).width <= it.maxW) break;
      sz2 -= 0.4;
    }
    ctx.fillStyle = '#5E483C';
    canvasFillTextOpticalCenter(ctx, it.l2, it.x, yBase + 9.0);
    ctx.restore();
  });
}

// WYRMSPAN — MODO CÓDICE (FICHAS LADO A LADO ARRIBA + TABLERO DE OBJETIVOS DE RONDA CON CUBOS 3D ABAJO!)
function buildWyrmspanCodexCanvas(match, iconWhiteImg = null, theme = 'dark', assets = null) {
  const baseImg = assets?.baseImg || null;
  const players = Array.isArray(match.players) ? [...match.players] : [];
  const perf = computeMatchPerformanceGrades(match);
  players.sort((a, b) => (b.winner ? 1 : 0) - (a.winner ? 1 : 0) || (Number(b.score) || 0) - (Number(a.score) || 0));
  const winner = players[0] || { name: 'Jugador', score: '', winner: true };
  const winners = players.filter((p) => p.winner);
  const isTie = winners.length > 1;
  const isSolo = players.length <= 1;
  const wPerf = perf.byKey[normName(winner.name)] || {};
  const wSc = winner.score !== null && winner.score !== undefined && winner.score !== '' ? String(winner.score) : '';
  const nP = players.length;

  const allStats = players.map((pl) => extractWyrmspanDetailedStats(match, pl.name, pl.score));
  const ach = buildWyrmspanDynamicAchievements(match, winner, players, wPerf, allStats);
  const epithets = computeWyrmspanPlayerEpithets(players, allStats);

  // 1–4P encajan 100% en 3:4 NATIVO con Fichas lado a lado + Tablero de Objetivos de Ronda debajo!
  // 5–6P extiende suavemente (+156px) para mostrar también el Tablero de Objetivos sin apretar las 3 filas de fichas!
  const W = 1080, baseH = 1440;
  const extraH = nP >= 5 ? 168 : 0;
  const H = baseH + extraH;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);
  ctx.fillStyle = '#F5F0E4'; ctx.fillRect(0, 0, W, H);

  if (baseImg) {
    const iw = baseImg.naturalWidth || baseImg.width;
    const ih = baseImg.naturalHeight || baseImg.height;
    if (extraH <= 0) {
      canvasSafeDrawImage(ctx, baseImg, 0, 0, W, baseH);
    } else {
      const splitY = 1060;
      const srcSplit = Math.round((splitY / baseH) * ih);
      const srcBandY = Math.round((1055 / baseH) * ih);
      const srcBandH = Math.max(8, Math.round((10 / baseH) * ih));
      canvasSafeDrawImageCrop(ctx, baseImg, 0, 0, iw, srcSplit, 0, 0, W, splitY);
      canvasSafeDrawImageCrop(ctx, baseImg, 0, srcBandY, iw, srcBandH, 0, splitY, W, extraH);
      canvasSafeDrawImageCrop(ctx, baseImg, 0, srcSplit, iw, ih - srcSplit, 0, splitY + extraH, W, baseH - splitY);
    }
  } else {
    drawEditorialPaperGrain(ctx, 0, 0, W, H, false);
    canvasRoundRect(ctx, 28, 28, W - 56, H - 56, 16);
    ctx.strokeStyle = '#9A7D56'; ctx.lineWidth = 2.2; ctx.stroke();
  }

  // 1) NOMBRE DEL GANADOR EN LA CINTA BAJO "GANADOR · DRACÓLOGO" (y = 487.5..530.0)
  const champDisp = isTie ? winners.map((w) => w.name).join(' & ') : winner.name;
  ctx.save();
  let cSz = 31.5;
  while (cSz > 17) {
    ctx.font = `italic 700 ${cSz.toFixed(1)}px ${SHARE_FONT_STORY_NUM}`;
    if (ctx.measureText(champDisp).width <= 264) break;
    cSz -= 1;
  }
  ctx.fillStyle = '#3A1D12';
  const mFull = ctx.measureText(champDisp);
  const mRef  = ctx.measureText('H');
  const capAsc = Number.isFinite(mRef.actualBoundingBoxAscent) && mRef.actualBoundingBoxAscent > 0 ? mRef.actualBoundingBoxAscent : (cSz * 0.70);
  const desc   = Number.isFinite(mFull.actualBoundingBoxDescent) ? mFull.actualBoundingBoxDescent : 0;
  const drawY  = Math.min(528.2 - desc, 510.2 + capAsc / 2 - desc * 0.20);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(champDisp, 539.7, drawY);
  ctx.restore();

  // 2) GRAN PUNTUACIÓN SOBRE LA PANZA DEL HUEVO DORADO (cx = 539.7, cy = 587.5!)
  if (wSc) {
    const eggCx = 539.7, eggCy = 587.5;
    const scSz = wSc.length >= 3 ? 38 : 48;
    ctx.save();
    ctx.font = `italic 700 ${scSz}px ${SHARE_FONT_STORY_NUM}`;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    ctx.shadowColor = 'rgba(255,248,215,0.92)'; ctx.shadowBlur = 7;
    ctx.strokeStyle = 'rgba(255,250,232,0.90)'; ctx.lineWidth = 4.2;
    canvasFillTextExactBoxCenter(ctx, wSc, eggCx, eggCy, { strokeToo: true, fillToo: false });

    ctx.shadowColor = 'rgba(54,24,10,0.34)'; ctx.shadowBlur = 3; ctx.shadowOffsetY = 2;
    const eg = ctx.createLinearGradient(eggCx, eggCy - scSz * 0.45, eggCx, eggCy + scSz * 0.45);
    eg.addColorStop(0, '#6F2A12'); eg.addColorStop(0.5, '#341207'); eg.addColorStop(1, '#59200E');
    ctx.fillStyle = eg;
    ctx.strokeStyle = '#341207'; ctx.lineWidth = 1.1;
    canvasFillTextExactBoxCenter(ctx, wSc, eggCx, eggCy, { strokeToo: true, fillToo: true });
    ctx.restore();
  }

  // 3) PERGAMINO "NOTAS / LOGROS" (Hazaña + Punto Fuerte + Nota/Resumen)
  ctx.save();
  let bSz = 12.2;
  while (bSz > 9.5) {
    ctx.font = `700 ${bSz.toFixed(1)}px ${SHARE_FONT_WYRMSPAN}`;
    if (ctx.measureText(ach.badge).width <= 170) break;
    bSz -= 0.4;
  }
  ctx.fillStyle = '#8C2F1B';
  canvasFillTextExactBoxCenter(ctx, ach.badge, 540.5, 721.5, { ignoreAccentsY: true });

  canvasFillWyrmspanLoraBold(ctx, canvasTruncateText(ctx, ach.line2, 170), 540.5, 740.5, 12.4, '#543822', { align: 'center', weightBoost: 0.022 });

  ctx.font = `italic 600 11.8px ${SHARE_FONT_STORY_NUM}`;
  ctx.fillStyle = '#6A5344';
  canvasFillTextExactBoxCenter(ctx, canvasTruncateText(ctx, ach.line3, 170), 540.5, 758.5);
  ctx.restore();

  // 4) PESTAÑA SUPERIOR DEL PANEL PRINCIPAL
  ctx.save();
  ctx.font = `700 13.5px ${SHARE_FONT_WYRMSPAN}`;
  ctx.fillStyle = '#452C20';
  const tabTxt = isSolo ? 'EXPEDICIÓN SOLITARIA' : `CLASIFICACIÓN · ${nP}P`;
  canvasFillTextExactBoxCenter(ctx, tabTxt, 539.1, 863.0, { ignoreAccentsY: true });
  ctx.restore();

  // 5) MITAD SUPERIOR: FICHAS COMPACTAS LADO A LADO + MITAD INFERIOR: TABLERO DE OBJETIVOS DE RONDA!
  const areaX = 118, areaW = 844;
  let objTopY = 1020;
  let objH = 184;

  if (nP === 1) {
    const cW = 500, cH = 110;
    drawWyrmspanCodexPlayerCard(
      ctx, baseImg, match, players[0], wPerf,
      WYRMSPAN_CAVERN_DRAGONS[0], W / 2 - cW / 2, 896, cW, cH,
      { isWinner: true, rankNum: 1, epithet: epithets[0] }
    );
    objTopY = 1018; objH = 186;
  } else if (nP === 2) {
    // 2 JUGADORES LADO A LADO (cero espacio muerto!) + Gran Tablero de 4 Rondas debajo!
    const gapX = 16, cW = (areaW - gapX) / 2, cH = 110;
    players.forEach((pl, idx) => {
      const pPerf = perf.byKey[normName(pl.name)] || {};
      drawWyrmspanCodexPlayerCard(
        ctx, baseImg, match, pl, pPerf,
        WYRMSPAN_CAVERN_DRAGONS[idx % WYRMSPAN_CAVERN_DRAGONS.length],
        areaX + idx * (cW + gapX), 896, cW, cH,
        { isWinner: Boolean(pl.winner), rankNum: pl.rank || idx + 1, epithet: epithets[idx] }
      );
    });
    objTopY = 1018; objH = 186;
  } else if (nP === 3) {
    // 3 JUGADORES LADO A LADO EN UNA SOLA FILA + Gran Tablero de 4 Rondas debajo!
    const gapX = 11, cW = (areaW - gapX * 2) / 3, cH = 108;
    players.forEach((pl, idx) => {
      const pPerf = perf.byKey[normName(pl.name)] || {};
      drawWyrmspanCodexPlayerCard(
        ctx, baseImg, match, pl, pPerf,
        WYRMSPAN_CAVERN_DRAGONS[idx % WYRMSPAN_CAVERN_DRAGONS.length],
        areaX + idx * (cW + gapX), 896, cW, cH,
        { isWinner: Boolean(pl.winner), rankNum: pl.rank || idx + 1, ultraCompact: true }
      );
    });
    objTopY = 1018; objH = 186;
  } else if (nP === 4) {
    // 4 JUGADORES (2x2 compacto) + Tablero de 4 Rondas compacto debajo (todo en 3:4 exacto!)
    const gapX = 16, gapY = 12, cW = (areaW - gapX) / 2, cH = 92;
    players.forEach((pl, idx) => {
      const pPerf = perf.byKey[normName(pl.name)] || {};
      drawWyrmspanCodexPlayerCard(
        ctx, baseImg, match, pl, pPerf,
        WYRMSPAN_CAVERN_DRAGONS[idx % WYRMSPAN_CAVERN_DRAGONS.length],
        areaX + (idx % 2) * (cW + gapX), 894 + Math.floor(idx / 2) * (cH + gapY), cW, cH,
        { isWinner: Boolean(pl.winner), rankNum: pl.rank || idx + 1, epithet: epithets[idx] }
      );
    });
    objTopY = 1098; objH = 108;
  } else {
    // 5–6 JUGADORES (3x2 compacto + extensión suave) + Tablero completo de 4 Rondas debajo!
    const gapX = 16, gapY = 12, cW = (areaW - gapX) / 2, cH = 92;
    players.forEach((pl, idx) => {
      const row = Math.floor(idx / 2), col = idx % 2;
      const isLastOdd = (nP % 2 === 1) && (idx === nP - 1);
      const cxC = isLastOdd ? (W / 2 - cW / 2) : (areaX + col * (cW + gapX));
      const pPerf = perf.byKey[normName(pl.name)] || {};
      drawWyrmspanCodexPlayerCard(
        ctx, baseImg, match, pl, pPerf,
        WYRMSPAN_CAVERN_DRAGONS[idx % WYRMSPAN_CAVERN_DRAGONS.length],
        cxC, 894 + row * (cH + gapY), cW, cH,
        { isWinner: Boolean(pl.winner), rankNum: pl.rank || idx + 1, epithet: epithets[idx] }
      );
    });
    const rows56 = Math.ceil(nP / 2);
    objTopY = 894 + rows56 * (cH + gapY) + 4;
    objH = (1204 + extraH) - objTopY;
  }

  // Dibuja el Tablero de Objetivos de las 4 Rondas (con cubos de madera 3D!)
  drawWyrmspanRoundObjectivesBoard(ctx, match, players, allStats, areaX, objTopY, areaW, objH);

  // 6) FRANJA COMPARATIVA CALIBRADA AL MEDIO PÍXEL BAJO LOS 5 TÍTULOS IMPRESOS (y = 1261.0 + extraH!)
  drawWyrmspanComparativeBottomBar(ctx, players, allStats, 1261.0 + extraH);

  // 7) LEYENDA DE SÍMBOLOS NATIVA EN EL CUADRO INFERIOR (y = 1350.0 + extraH!)
  drawWyrmspanNativeLegendTexts(ctx, 1350.0 + extraH);

  return canvas;
}

// WYRMSPAN — MODO EDITORIAL (CLARO/OSCURO CON LORA CURSIVA REFORZADA + 3 DRAGONES REALES!)
function buildWyrmspanEditorialCanvas(match, iconWhiteImg = null, theme = 'dark', assets = null) {
  const sh = getThemedCoopShellColors(theme, 'editorial');
  const baseImg = assets?.baseImg || null;
  const players = Array.isArray(match.players) ? [...match.players] : [];
  const perf = computeMatchPerformanceGrades(match);
  players.sort((a, b) => (b.winner ? 1 : 0) - (a.winner ? 1 : 0) || (Number(b.score) || 0) - (Number(a.score) || 0));
  const winner = players[0] || { name: 'Jugador', score: '', winner: true };
  const dStr = formatDisplayDate(match.date, match.createdAtMs);
  const hasNote = Boolean((match.notes || '').trim());

  const W = 1080, padX = 56, innerW = W - padX * 2, heroH = 318, stageTop = heroH + 26, stageH = 224;
  const rowH = players.length >= 4 ? 64 : 70;
  const cardTop = stageTop + stageH + 22;
  const cardH = 54 + players.length * (rowH + 8) + (hasNote ? 52 : 12);
  const footerY = cardTop + cardH + 46, H = footerY + 42;
  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  drawEditorialCanvasShell(ctx, W, H, heroH, { isDark: sh.isDark, accent1: '#831843', accent2: '#D97706' });
  ctx.save(); ctx.textBaseline = 'middle';
  ctx.beginPath(); ctx.arc(padX + 4.5, 44, 4.2, 0, Math.PI * 2); ctx.fillStyle = '#FBBF24'; ctx.fill();
  ctx.font = '800 13px "IBM Plex Mono", monospace'; ctx.fillStyle = '#FDE68A';
  ctx.fillText(`CÓDICE DE DRAGONOLOGÍA · WYRMSPAN · ${dStr.toUpperCase()}${match.duration ? ` · ${match.duration}M` : ''}`, padX + 18, 44);
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(padX, 66, innerW, 1);

  canvasRoundRect(ctx, padX, 86, 74, 74, 18);
  const ig = ctx.createLinearGradient(padX, 86, padX + 74, 160);
  ig.addColorStop(0, '#831843'); ig.addColorStop(1, '#450A0A');
  ctx.fillStyle = ig; ctx.fill(); ctx.strokeStyle = 'rgba(253,224,71,0.50)'; ctx.lineWidth = 1.5; ctx.stroke();
  if (iconWhiteImg) canvasSafeDrawImage(ctx, iconWhiteImg, padX + 14, 100, 46, 46);

  ctx.save();
  ctx.font = `700 44px ${SHARE_FONT_WYRMSPAN}`; ctx.fillStyle = '#FFFFFF';
  ctx.fillText('WYRMSPAN', padX + 94, 128);
  ctx.font = '600 15px "IBM Plex Mono", monospace'; ctx.fillStyle = 'rgba(226,232,240,0.80)';
  ctx.fillText(canvasTruncateText(ctx, `Gran Dracólogo · ${winner.name}`, innerW - 240), padX + 94, 155);
  ctx.restore();

  const wSc = winner.score !== null && winner.score !== undefined && winner.score !== '' ? `${winner.score} pts` : '—';
  drawThemedCoopHeroKpis(ctx, padX, 186, innerW, [
    { label: 'DRACÓLOGO', val: winner.name, sub: `${players.length} en mesa`, col: '#FDE68A' },
    { label: 'PUNTUACIÓN', val: wSc, sub: '3 Cavernas · 4 Rondas', col: '#F9A8D4' },
    { label: 'DURACIÓN', val: match.duration ? `${match.duration}m` : '90m', sub: dStr, col: '#6EE7B7' },
  ]);

  ctx.save();
  canvasRoundRect(ctx, padX, stageTop, innerW, stageH, 20);
  ctx.fillStyle = sh.isDark ? '#1A111C' : '#FAF3E4'; ctx.fill();
  ctx.strokeStyle = sh.isDark ? 'rgba(253,224,71,0.24)' : 'rgba(131,24,67,0.22)'; ctx.lineWidth = 1.5; ctx.stroke();
  const colW = (innerW - 36) / 3;
  WYRMSPAN_CAVERN_DRAGONS.slice(0, 3).forEach((dr, i) => {
    const cxD = padX + 18 + (i + 0.5) * colW;
    drawWyrmspanDragonPortrait(ctx, baseImg, dr, cxD, stageTop + 88, 62, { isWinner: i === 0 });
    ctx.textAlign = 'center';
    ctx.font = `700 15px ${SHARE_FONT_WYRMSPAN}`; ctx.fillStyle = sh.isDark ? dr.hi : dr.col;
    ctx.fillText(dr.cave.toUpperCase(), cxD, stageTop + 178);
    ctx.font = `italic 600 13.5px ${SHARE_FONT_STORY_NUM}`; ctx.fillStyle = sh.inkMuted;
    ctx.fillText(dr.name, cxD, stageTop + 198);
  });
  ctx.restore();

  drawThemedCoopCardBox(ctx, padX, cardTop, innerW, cardH, 20, sh);
  ctx.save(); ctx.font = '800 13px "IBM Plex Mono", monospace'; ctx.fillStyle = sh.inkMuted;
  ctx.fillText('DRACÓLOGOS DEL GREMIO', padX + 26, cardTop + 34);
  ctx.textAlign = 'right'; ctx.fillText('PUNTOS · NOTA', padX + innerW - 26, cardTop + 34);
  ctx.restore();

  players.forEach((pl, idx) => {
    const ry = cardTop + 50 + idx * (rowH + 8), rx = padX + 24, rwW = innerW - 48;
    const pPerf = perf.byKey[normName(pl.name)] || {};
    const prof = getPlayerProfile(pl.name);
    const pCol = sh.isDark ? getPlayerColorOnDark(pl.name) : getWyrmspanWatercolorPlayerColor(prof.color);
    const isWin = Boolean(pl.winner);
    const hasSc = pl.score !== null && pl.score !== undefined && pl.score !== '';

    canvasRoundRect(ctx, rx, ry, rwW, rowH, 14);
    ctx.fillStyle = isWin ? (sh.isDark ? 'rgba(251,191,36,0.12)' : '#FFF9EC') : sh.cardBgSoft; ctx.fill();
    ctx.strokeStyle = isWin ? (sh.isDark ? 'rgba(251,191,36,0.36)' : 'rgba(180,83,9,0.28)') : sh.cardStroke; ctx.lineWidth = 1.2; ctx.stroke();

    drawWyrmspanDragonPortrait(ctx, baseImg, WYRMSPAN_CAVERN_DRAGONS[idx % WYRMSPAN_CAVERN_DRAGONS.length], rx + 34, ry + rowH / 2, 22, { isWinner: isWin, ringColor: pCol });
    ctx.save();
    ctx.font = `italic 700 22px ${SHARE_FONT_STORY_NUM}`; ctx.fillStyle = sh.inkStrong; ctx.fillText(pl.name, rx + 70, ry + rowH / 2 - 4);
    if (isWin) canvasDrawRoundedStar(ctx, rx + 70 + ctx.measureText(pl.name).width + 12, ry + rowH / 2 - 11, 12.5, '#F59E0B');
    ctx.restore();

    canvasDrawPlayerScoreBar(ctx, rx + 70, ry + rowH / 2 + 10, Math.max(200, rwW - 260), 6, {
      barPct: pPerf.barPct ?? (isWin ? 1 : 0.6), isNegative: Boolean(pPerf.isNegative), playerColor: pCol,
      pal: { isLight: !sh.isDark, barTrack: sh.isDark ? 'rgba(255,255,255,0.09)' : 'rgba(20,23,22,0.08)' },
    });
    if (hasSc) {
      canvasFillWyrmspanLoraBold(ctx, String(pl.score), rx + rwW - 80, ry + (pPerf.marginTxt ? rowH / 2 - 7 : rowH / 2), isWin ? 26 : 23, isWin ? sh.emText : sh.inkStrong, { align: 'right', weightBoost: 0.03 });
      if (pPerf.marginTxt) {
        ctx.save(); ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
        ctx.font = '700 11.5px "IBM Plex Mono", monospace'; ctx.fillStyle = isWin ? sh.emText : sh.inkMuted;
        ctx.fillText(String(pPerf.marginTxt).replace(/\s*pts$/i, ''), rx + rwW - 80, ry + rowH / 2 + 13);
        ctx.restore();
      }
    }
    if (pPerf.grade) canvasDrawSwissGrade(ctx, rx + rwW - 14, ry + rowH / 2, pPerf.grade, { fontSize: 24, barH: 25, barW: 4, isLight: !sh.isDark });
  });

  if (hasNote) {
    const ny = cardTop + cardH - 42;
    ctx.fillStyle = sh.rule; ctx.fillRect(padX + 24, ny, innerW - 48, 1.2);
    ctx.save(); ctx.font = `italic 500 16px ${SHARE_FONT_STORY_NUM}`; ctx.fillStyle = sh.inkBody;
    ctx.fillText(canvasTruncateText(ctx, `“${match.notes.trim()}”`, innerW - 48), padX + 24, ny + 26);
    ctx.restore();
  }

  drawEditorialBrandFooter(ctx, W, footerY, `Wyrmspan · ${dStr}`, sh.isDark, false);
  return canvas;
}

// =========================================================================
// 1J. DEMO CRAZY — CONGRESO CÓMICO 2K CALIBRADO AL PÍXEL
//     · Color real del jugador ganador en "PRESIDENTE DEL PLENO", en el gran
//       nombre estilo logo "CRAZY" (degradado vivo + trazo negro + sombra dura),
//       y en su tarjeta y sello "¡ELECTO!".
//     · "15" centrado al medio píxel por caja real de tinta dentro de la moneda.
//     · "VOTOS EN EL PLENO" curvado siguiendo exactamente la sonrisa de su cinta.
//     · Todos los textos de cintas y barra inferior centrados con precisión exacta!
// =========================================================================

function drawDemoCrazyPartyBadge(ctx, cx, cy, r, idx, playerColor, isWinner = false) {
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = playerColor || (isWinner ? '#2563EB' : '#475569'); ctx.fill();
  ctx.strokeStyle = '#18181B'; ctx.lineWidth = 2.4; ctx.stroke();

  ctx.translate(cx, cy);
  const s = r / 22;
  ctx.scale(s, s);
  const ink = '#FFFFFF';
  ctx.fillStyle = ink; ctx.strokeStyle = ink; ctx.lineWidth = 2.1; ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  const kind = isWinner ? 0 : ((idx % 6) + 1);
  if (kind === 0) {
    // Corona dorada brillante sobre el color característico del ganador!
    canvasDrawRoyalCrown(ctx, 0, 1, 23, { fill: '#FACC15', fillHi: '#FEF9C3', stroke: '#18181B' });
  } else if (kind === 1) {
    canvasRoundRect(ctx, -9, -2, 18, 12, 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, -2); ctx.lineTo(-4, -10); ctx.lineTo(4, -10); ctx.lineTo(4, -2); ctx.stroke();
  } else if (kind === 2) {
    ctx.save(); ctx.rotate(-0.6);
    canvasRoundRect(ctx, -9, -10, 18, 7, 2); ctx.fill();
    ctx.fillRect(-2, -3, 4, 14);
    ctx.restore();
  } else if (kind === 3) {
    ctx.beginPath(); ctx.moveTo(-9, 1); ctx.lineTo(7, -8); ctx.lineTo(7, 8); ctx.lineTo(-9, 3); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-5, 3); ctx.lineTo(-7, 10); ctx.stroke();
  } else if (kind === 4) {
    canvasRoundRect(ctx, -10, -5, 20, 14, 2.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, -5); ctx.lineTo(-4, -9); ctx.lineTo(4, -9); ctx.lineTo(4, -5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-10, 1); ctx.lineTo(10, 1); ctx.stroke();
  } else if (kind === 5) {
    ctx.beginPath(); ctx.moveTo(-3.5, -10); ctx.lineTo(3.5, -10); ctx.lineTo(2, -5); ctx.lineTo(5, 6); ctx.lineTo(0, 11); ctx.lineTo(-5, 6); ctx.lineTo(-2, -5); ctx.closePath(); ctx.fill();
  } else {
    canvasDrawRoundedStar(ctx, 0, 0, 15, ink);
  }
  ctx.restore();
}

function drawDemoCrazySatiricalStamp(ctx, cx, cy, { isWinner = false, winnerColor = '#2563EB', rankIdx = 1, compact = false } = {}) {
  const rivalLabels = ['OPOSICIÓN', 'VETADO', 'ENMIENDA', 'MOCIÓN', 'MINORÍA', 'COALICIÓN', 'EXILIO'];
  const txt = isWinner ? '¡ELECTO!' : rivalLabels[(Math.max(1, rankIdx) - 1) % rivalLabels.length];
  const col = isWinner ? shiftHexColor(winnerColor, -0.15) : '#334155';
  const bg  = isWinner ? (winnerColor + '1F') : 'rgba(51,65,85,0.08)';
  const w = compact ? 74 : 92;
  const h = compact ? 24 : 30;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((isWinner ? -10 : 8) * Math.PI / 180);
  canvasRoundRect(ctx, -w / 2, -h / 2, w, h, 5);
  ctx.fillStyle = bg; ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = compact ? 1.8 : 2.3; ctx.stroke();
  canvasRoundRect(ctx, -w / 2 + 2.5, -h / 2 + 2.5, w - 5, h - 5, 3);
  ctx.strokeStyle = col; ctx.lineWidth = 0.8; ctx.setLineDash([2.5, 2]); ctx.stroke(); ctx.setLineDash([]);
  ctx.font = `400 ${compact ? 13.5 : 17}px ${SHARE_FONT_COMIC}`;
  ctx.fillStyle = col;
  canvasFillTextExactBoxCenter(ctx, txt, 0, 0);
  ctx.restore();
}

// Dibuja el nombre del ganador limpio en Fredoka Bold con el MISMO estilo limpio del 15:
// sombra cómic sólida + trazo negro nítido + relleno plano en el color característico del ganador!
function drawDemoCrazyComicHeroTitle(ctx, text, cx, cy, baseColor, maxW = 196) {
  const disp = String(text || '').trim();
  ctx.save();
  let sz = 40;
  while (sz > 20) {
    ctx.font = `700 ${sz}px ${SHARE_FONT_COMIC_BODY}`;
    if (ctx.measureText(disp).width <= maxW) break;
    sz -= 1.5;
  }
  ctx.font = `700 ${sz.toFixed(1)}px ${SHARE_FONT_COMIC_BODY}`;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // 1) Sombra cómic sólida desplazada (idéntica al estilo del 15!)
  ctx.fillStyle = '#18181B';
  ctx.strokeStyle = '#18181B';
  ctx.lineWidth = 4.6;
  canvasFillTextExactBoxCenter(ctx, disp, cx + 2.3, cy + 2.7, { strokeToo: true, fillToo: true, ignoreAccentsY: true });

  // 2) Contorno negro nítido
  ctx.strokeStyle = '#18181B';
  ctx.lineWidth = 4.4;
  canvasFillTextExactBoxCenter(ctx, disp, cx, cy, { strokeToo: true, fillToo: false, ignoreAccentsY: true });

  // 3) Relleno sólido y limpio en el color característico del ganador (sin brillos raros ni degradados burbuja!)
  ctx.fillStyle = baseColor || '#2563EB';
  canvasFillTextExactBoxCenter(ctx, disp, cx, cy, { strokeToo: false, fillToo: true, ignoreAccentsY: true });
  ctx.restore();
}

// Dibuja un efecto realista de MONEDA DE ORO ACUÑADA (relieve metálico, brillo cepillado, perlado de canto y cifra en bajorrelieve!)
function drawDemoCrazyMintedGoldCoin(ctx, cx, cy, scoreStr) {
  const rInner = 47.5;
  ctx.save();

  // 1) Superficie metálica cepillada sobre el disco dorado de la moneda (sin tapar los laureles exteriores!)
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, rInner, 0, Math.PI * 2); ctx.clip();
  // Destello diagonal metálico (luz desde arriba-izquierda -> sombra cálida abajo-derecha)
  const sheen = ctx.createLinearGradient(cx - rInner, cy - rInner, cx + rInner, cy + rInner);
  sheen.addColorStop(0.00, 'rgba(255,253,235,0.44)');
  sheen.addColorStop(0.28, 'rgba(255,251,214,0.12)');
  sheen.addColorStop(0.46, 'rgba(255,255,255,0.30)');
  sheen.addColorStop(0.54, 'rgba(217,119,6,0.06)');
  sheen.addColorStop(1.00, 'rgba(120,53,15,0.28)');
  ctx.fillStyle = sheen;
  ctx.fillRect(cx - rInner, cy - rInner, rInner * 2, rInner * 2);

  // Sombra cóncava interior superior-izquierda + reflejo biselado inferior-derecha (efecto moneda troquelada real!)
  ctx.beginPath(); ctx.arc(cx + 1.5, cy + 1.8, rInner - 2, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(120,53,15,0.28)'; ctx.lineWidth = 3.2; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx - 1.2, cy - 1.5, rInner - 2, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,252,228,0.48)'; ctx.lineWidth = 2.0; ctx.stroke();
  ctx.restore();

  // 2) Gráfila / aro perlado clásico de moneda real (36 puntitos de oro acuñado en r = 42.5)
  const beadR = 42.2;
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const bx = cx + Math.cos(a) * beadR;
    const by = cy + Math.sin(a) * beadR;
    ctx.beginPath(); ctx.arc(bx + 0.6, by + 0.7, 1.35, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(116,56,8,0.48)'; ctx.fill();
    ctx.beginPath(); ctx.arc(bx - 0.3, by - 0.3, 1.2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,250,218,0.84)'; ctx.fill();
  }

  // Aro interior sutil en bajorrelieve
  ctx.beginPath(); ctx.arc(cx, cy, 37.8, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(138,72,10,0.34)'; ctx.lineWidth = 1.1; ctx.stroke();

  // 3) Cifra acuñada en RELIEVE METÁLICO DE ORO centrada ópticamente en el disco (compensando sombra y forma del "1"!)
  if (scoreStr) {
    const scSz = scoreStr.length >= 3 ? 35 : 46;
    ctx.font = `700 ${scSz}px ${SHARE_FONT_COMIC_BODY}`;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    // Compensa el peso óptico de la sombra abajo-derecha (+1.4, +1.6) y el cuerpo estrecho del '1' inicial
    const nCx = cx - (scoreStr.startsWith('1') && scoreStr.length === 2 ? 1.8 : 0.7);
    const nCy = cy - 1.4;

    // Sombra proyectada por el relieve troquelado hacia abajo-derecha
    ctx.fillStyle = 'rgba(92,40,6,0.66)';
    ctx.strokeStyle = 'rgba(92,40,6,0.60)';
    ctx.lineWidth = 2.4;
    canvasFillTextExactBoxCenter(ctx, scoreStr, nCx + 1.5, nCy + 1.8, { strokeToo: true, fillToo: true });

    // Filo luminoso de oro pulido en el borde superior-izquierdo del relieve
    ctx.strokeStyle = 'rgba(255,253,230,0.92)';
    ctx.lineWidth = 2.2;
    canvasFillTextExactBoxCenter(ctx, scoreStr, nCx - 1.0, nCy - 1.1, { strokeToo: true, fillToo: false });

    // Perfil fino grabado en bronce oscuro para máxima nitidez
    ctx.strokeStyle = '#7A3E08';
    ctx.lineWidth = 2.0;
    canvasFillTextExactBoxCenter(ctx, scoreStr, nCx, nCy, { strokeToo: true, fillToo: false });

    // Cara superior metálica del relieve (oro bruñido con gradiente real!)
    const mg = ctx.createLinearGradient(nCx - scSz * 0.3, nCy - scSz * 0.45, nCx + scSz * 0.3, nCy + scSz * 0.45);
    mg.addColorStop(0.00, '#FFF8C9');
    mg.addColorStop(0.32, '#F7C948');
    mg.addColorStop(0.68, '#CF8212');
    mg.addColorStop(1.00, '#8A4807');
    ctx.fillStyle = mg;
    canvasFillTextExactBoxCenter(ctx, scoreStr, nCx, nCy, { strokeToo: false, fillToo: true });
  } else {
    canvasDrawRoundedStar(ctx, cx, cy, 32, '#8A4807');
    canvasDrawRoundedStar(ctx, cx - 1, cy - 1, 24, '#FEF08A');
  }
  ctx.restore();
}

function buildDemoCrazyCongressCanvas(match, iconWhiteImg = null, theme = 'dark', assets = null) {
  const baseImg = assets?.baseImg || null;
  const players = Array.isArray(match.players) ? [...match.players] : [];
  const perf = computeMatchPerformanceGrades(match);
  players.sort((a, b) => (b.winner ? 1 : 0) - (a.winner ? 1 : 0) || (Number(b.score) || 0) - (Number(a.score) || 0));
  const winner = players[0] || { name: 'Diputado', score: '', winner: true };
  const winners = players.filter((p) => p.winner);
  const isTie = winners.length > 1;
  const winnerProf = getPlayerProfile(winner.name);
  const winnerCol = winnerProf.color || '#2563EB';
  const dStr = formatDisplayDate(match.date, match.createdAtMs).toUpperCase();
  const hasNote = Boolean((match.notes || '').trim());
  const wSc = winner.score !== null && winner.score !== undefined && winner.score !== '' ? String(winner.score) : '';
  const nP = players.length;

  const loreTxt = isTie
    ? pickMatchLoreVariant(match, 'dc_tie', [
        `¡Caos total en el hemiciclo! ${winners.map((w) => w.name).join(' y ')} empatan en votos tras una sesión de infarto.`,
        `Ni los aviones de papel ni las mociones sorpresa rompen el empate entre ${winners.map((w) => w.name).join(' y ')}.`,
      ])
    : pickMatchLoreVariant(match, 'dc_win', [
        `Entre gritos, vetos traicioneros y leyes absurdas, ${winner.name} conquista la presidencia del hemiciclo${wSc ? ` con ${wSc} puntos` : ''}.`,
        `Con pactos de pasillo y una votación demoledora, ${winner.name} se corona líder indiscutible del Parlamento.`,
        `¡Aprobado por mayoría caótica! ${winner.name} sobrevive a los escándalos del pleno y se lleva el escaño de oro.`,
        `Entre maletines sospechosos y enmiendas de último minuto, ${winner.name} triunfa en la sesión más loca del año.`,
        `Tras aprobar las leyes más disparatadas del Congreso, ${winner.name} arrasa en las urnas sin oposición.`,
      ]);

  const W = 1080, baseH = 1440;
  const cols = nP <= 1 ? 1 : 2;
  const rows = Math.ceil(nP / cols);
  const targetCardH = rows <= 1 ? 156 : (rows === 2 ? 108 : 92);
  const gapY = rows <= 2 ? 14 : 11;
  const neededBlockH = rows * targetCardH + (rows - 1) * gapY + (hasNote ? 38 : 0);
  const extraH = Math.max(0, neededBlockH - 236);
  const H = baseH + extraH;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);
  ctx.fillStyle = '#FACC15'; ctx.fillRect(0, 0, W, H);

  if (baseImg) {
    const iw = baseImg.naturalWidth || baseImg.width;
    const ih = baseImg.naturalHeight || baseImg.height;
    if (extraH <= 0) {
      canvasSafeDrawImage(ctx, baseImg, 0, 0, W, baseH);
    } else {
      const splitY = 1242;
      const srcSplit = Math.round((splitY / baseH) * ih);
      const srcBandY = Math.round((1237 / baseH) * ih);
      const srcBandH = Math.max(8, Math.round((10 / baseH) * ih));
      canvasSafeDrawImageCrop(ctx, baseImg, 0, 0, iw, srcSplit, 0, 0, W, splitY);
      canvasSafeDrawImageCrop(ctx, baseImg, 0, srcBandY, iw, srcBandH, 0, splitY, W, extraH);
      canvasSafeDrawImageCrop(ctx, baseImg, 0, srcSplit, iw, ih - srcSplit, 0, splitY + extraH, W, baseH - splitY);
    }
  } else {
    drawEditorialPaperGrain(ctx, 0, 0, W, H, false);
  }

  // 1) CINTA HORIZONTAL BAJO "DEMO CRAZY" — CENTRADO EXACTO IGNORANDO LA TILDE DE "CAÓTICO" (cx=539.1, cy=471.5!)
  ctx.save();
  const topMeta = `PARLAMENTO CAÓTICO  ·  ${dStr}${match.duration ? `  ·  ${match.duration} MIN` : ''}`;
  let tmSz = 19.0;
  while (tmSz > 13.5) {
    ctx.font = `400 ${tmSz.toFixed(1)}px ${SHARE_FONT_COMIC}`;
    if (ctx.measureText(topMeta).width <= 426) break;
    tmSz -= 0.5;
  }
  ctx.fillStyle = '#18181B';
  canvasFillTextExactBoxCenter(ctx, topMeta, 539.1, 473.5, { ignoreAccentsY: true });
  ctx.restore();

  // 2) MEDALLÓN PRESIDENCIAL ROJO Y ORO — CON EL COLOR CARACTERÍSTICO DEL GANADOR!
  ctx.save();
  ctx.font = `400 20.5px ${SHARE_FONT_COMIC}`;
  ctx.fillStyle = shiftHexColor(winnerCol, -0.14);
  canvasFillTextExactBoxCenter(ctx, isTie ? 'COALICIÓN EN EMPATE' : 'PRESIDENTE DEL PLENO', 539.7, 584.2, { ignoreAccentsY: true });
  ctx.restore();

  // Gran Nombre del Ganador limpio en Fredoka Bold (mismo estilo sombra + contorno del 15 en su color real!)
  const champDisp = isTie ? winners.map((w) => w.name).join(' & ') : winner.name;
  drawDemoCrazyComicHeroTitle(ctx, champDisp, 539.7, 636.0, winnerCol, 196);

  // Moneda Dorada con efecto de MONEDA REAL ACUÑADA (misma fuente Fredoka 700, relieve metálico!)
  drawDemoCrazyMintedGoldCoin(ctx, 540.0, 728.0, wSc);

  // Cinta curvada en sonrisa debajo de la moneda ("VOTOS EN EL PLENO" siguiendo el arco exacto!)
  ctx.save();
  ctx.font = `400 17px ${SHARE_FONT_COMIC}`;
  ctx.fillStyle = '#18181B';
  canvasDrawCurvedRibbonText(ctx, wSc ? 'VOTOS EN EL PLENO' : 'MAYORÍA ABSOLUTA', W / 2, 798.2, -1 / 560, { letterSpacing: 0.7 });
  ctx.restore();

  // Crónica satírica centrada dentro del recuadro crema bajo la medalla (y = 824..920)
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `600 14.5px ${SHARE_FONT_COMIC_BODY}`;
  ctx.fillStyle = '#27272A';
  const lLines = canvasWrapParagraph(ctx, loreTxt, 244).slice(0, 4);
  const lineH = 20;
  const blockH = lLines.length * lineH;
  const midBoxY = 873;
  const firstY = midBoxY - blockH / 2 + 14;
  lLines.forEach((ln, i) => ctx.fillText(ln, W / 2, firstY + i * lineH));
  ctx.restore();

  // 3) ESCAÑOS DEL CONGRESO — CINTA EXACTA (cy = 999.4) + TARJETAS CON COLOR REAL DE CADA JUGADOR!
  ctx.save();
  ctx.font = `400 22px ${SHARE_FONT_COMIC}`;
  ctx.fillStyle = '#18181B';
  canvasFillTextExactBoxCenter(ctx, `ESCAÑOS DEL CONGRESO · ${nP} DIPUTADOS`, W / 2, 999.4);
  ctx.restore();

  const pX = 156, pY = 1030, pW = 768, pH = 256 + extraH - (hasNote ? 36 : 0);
  const gapX = 18;
  const cardW = cols === 1 ? 540 : (pW - gapX) / 2;
  const cardH = Math.min(targetCardH, Math.floor((pH - gapY * (rows - 1)) / rows));
  const startY = pY + Math.max(0, Math.floor((pH - (rows * cardH + (rows - 1) * gapY)) / 2));

  const partyTitles = ['★ PARTIDO EN EL PODER ★', 'LÍDER OPOSICIÓN', 'COALICIÓN', 'BANCADA SUR', 'PARTIDO CAOS', 'GRUPO MIXTO', 'MOCIÓN LIBRE', 'SENADO EXTRA'];
  const partyColors = ['#2563EB', '#9333EA', '#DC2626', '#059669', '#D97706', '#0891B2', '#DB2777', '#475569'];

  players.forEach((pl, idx) => {
    const col = idx % cols, row = Math.floor(idx / cols);
    const cxC = cols === 1 ? (W / 2 - cardW / 2) : (pX + col * (cardW + gapX));
    const cyC = startY + row * (cardH + gapY);
    const pPerf = perf.byKey[normName(pl.name)] || {};
    const prof = getPlayerProfile(pl.name);
    const isWin = Boolean(pl.winner);
    const hasSc = pl.score !== null && pl.score !== undefined && pl.score !== '';
    // ¡Usa SIEMPRE el color característico del jugador (también para el ganador)!
    const hdrCol = prof.color || partyColors[idx % partyColors.length];
    const hdrH = cardH >= 120 ? 28 : 22;

    ctx.save();
    canvasRoundRect(ctx, cxC + 4, cyC + 4, cardW, cardH, 12);
    ctx.fillStyle = '#18181B'; ctx.fill();

    canvasRoundRect(ctx, cxC, cyC, cardW, cardH, 12);
    ctx.fillStyle = isWin ? '#FEF9E7' : '#FFFFFF'; ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = hdrCol; ctx.fillRect(cxC, cyC, cardW, hdrH);
    ctx.fillStyle = '#18181B'; ctx.fillRect(cxC, cyC + hdrH, cardW, 2);
    ctx.fillStyle = isWin ? (hdrCol + '14') : 'rgba(24,24,27,0.045)';
    for (let hy = cyC + hdrH + 12; hy < cyC + cardH - 6; hy += 11) {
      for (let hx = cxC + cardW - 96; hx < cxC + cardW - 8; hx += 11) {
        ctx.beginPath(); ctx.arc(hx, hy, 2, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();

    canvasRoundRect(ctx, cxC, cyC, cardW, cardH, 12);
    ctx.strokeStyle = '#18181B'; ctx.lineWidth = isWin ? 2.8 : 2.2; ctx.stroke();
    ctx.restore();

    // Calcula margen numérico real directamente desde los puntos (evita "(Ganador)" o "(Mesa)"!)
    const numericScores = players
      .map((p) => (p.score !== null && p.score !== undefined && p.score !== '' && !isNaN(Number(p.score)) ? Number(p.score) : null))
      .filter((v) => v !== null)
      .sort((a, b) => b - a);
    let realMargin = '';
    if (hasSc && numericScores.length >= 2) {
      const mySc = Number(pl.score);
      if (isWin) {
        const diff = mySc - numericScores[1];
        if (diff > 0) realMargin = `+${diff}`;
        else if (diff === 0) realMargin = 'Empate';
      } else {
        const diff = mySc - numericScores[0];
        if (diff < 0) realMargin = `${diff}`;
      }
    }

    ctx.save();
    ctx.font = `400 ${cardH >= 120 ? 15.5 : 13}px ${SHARE_FONT_COMIC}`;
    // Letras de PARTIDO EN EL PODER en tono muy claro del color característico del ganador (¡nunca amarillo!)
    ctx.fillStyle = isWin ? shiftHexColor(hdrCol, 0.84) : '#FFFFFF';
    ctx.textAlign = 'left';
    canvasFillTextOpticalCenter(ctx, isWin ? partyTitles[0] : partyTitles[idx % partyTitles.length], cxC + 12, cyC + hdrH / 2);
    ctx.textAlign = 'right';
    ctx.font = '800 9.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = isWin ? shiftHexColor(hdrCol, 0.86) : 'rgba(255,255,255,0.92)';
    canvasFillTextOpticalCenter(ctx, `ESCAÑO #${pl.rank || idx + 1}`, cxC + cardW - 12, cyC + hdrH / 2);
    ctx.restore();

    const bodyMidY = cyC + hdrH + 2 + (cardH - hdrH - 2) / 2;
    const rAv = cardH >= 130 ? 30 : (cardH >= 100 ? 23 : 19);
    drawDemoCrazyPartyBadge(ctx, cxC + rAv + 14, bodyMidY, rAv, idx, hdrCol, isWin);

    const tx = cxC + rAv * 2 + 24;
    const rightSlot = cardH >= 100 ? 114 : 96;
    const maxNW = Math.max(88, cardW - (tx - cxC) - rightSlot);

    ctx.save();
    canvasFitRoyalText(ctx, pl.name, 700, cardH >= 130 ? 29 : (cardH >= 100 ? 23 : 19), 15, SHARE_FONT_COMIC_BODY, maxNW);
    ctx.fillStyle = '#18181B';
    canvasFillTextOpticalCenter(ctx, pl.name, tx, hasSc ? bodyMidY - (cardH >= 120 ? 16 : 12) : bodyMidY);

    if (hasSc) {
      const pTxt = `${pl.score} PTS${realMargin ? ` (${realMargin})` : ''}`;
      const pH = cardH >= 120 ? 26 : 21;
      ctx.font = `700 ${cardH >= 120 ? 14 : 11.5}px ${SHARE_FONT_COMIC_BODY}`;
      const pW2 = Math.min(maxNW, Math.ceil(ctx.measureText(pTxt).width) + 20);
      const py2 = bodyMidY + (cardH >= 120 ? 16 : 12) - pH / 2;
      canvasRoundRect(ctx, tx, py2, pW2, pH, 7);
      // Píldora del ganador en un tono más claro de su propio color característico (¡nunca amarillo!)
      ctx.fillStyle = isWin ? shiftHexColor(hdrCol, 0.76) : '#F1F5F9'; ctx.fill();
      ctx.strokeStyle = isWin ? shiftHexColor(hdrCol, -0.25) : '#18181B'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = isWin ? shiftHexColor(hdrCol, -0.45) : '#1E293B';
      canvasFillTextOpticalCenter(ctx, canvasTruncateText(ctx, pTxt, pW2 - 12), tx + 10, py2 + pH / 2);
    }
    ctx.restore();

    drawDemoCrazySatiricalStamp(ctx, cxC + cardW - (cardH >= 100 ? 54 : 45), bodyMidY, {
      isWinner: isWin,
      winnerColor: hdrCol,
      rankIdx: idx,
      compact: cardH < 100,
    });
  });

  if (hasNote) {
    ctx.save();
    ctx.font = `600 14.5px ${SHARE_FONT_COMIC_BODY}`; ctx.fillStyle = '#27272A';
    canvasFillTextExactBoxCenter(ctx, canvasTruncateText(ctx, `ACTA DEL PLENO: “${match.notes.trim()}”`, pW - 24), W / 2, 1274 + extraH);
    ctx.restore();
  }

  // 4) TIRA INFERIOR CALIBRADA AL CENTRO EXACTO DE LOS 5 ICONOS (cy = 1320.4 + extraH!)
  const stripY = 1320.4 + extraH;
  const sortedScores = players
    .map((p) => (p.score !== null && p.score !== undefined && p.score !== '' && !isNaN(Number(p.score)) ? Number(p.score) : null))
    .filter((v) => v !== null)
    .sort((a, b) => b - a);
  const topDiff = sortedScores.length >= 2 ? (sortedScores[0] - sortedScores[1]) : null;
  const difTxt = topDiff !== null ? (topDiff > 0 ? `DIF: +${topDiff}` : 'EMPATE') : `${nP} ESCAÑOS`;

  ctx.save(); ctx.textAlign = 'left';
  ctx.font = `700 12px ${SHARE_FONT_COMIC_BODY}`; ctx.fillStyle = '#18181B';
  canvasFillTextOpticalCenter(ctx, canvasTruncateText(ctx, `LÍDER: ${winner.name.toUpperCase()}`, 146), 170, stripY);
  canvasFillTextOpticalCenter(ctx, canvasTruncateText(ctx, wSc ? `PTS: ${wSc}` : 'MAYORÍA', 88), 352, stripY);
  canvasFillTextOpticalCenter(ctx, canvasTruncateText(ctx, difTxt, 96), 475, stripY);
  canvasFillTextOpticalCenter(ctx, canvasTruncateText(ctx, match.duration ? `SESIÓN: ${match.duration} MIN` : dStr, 158), 606, stripY);
  canvasFillTextOpticalCenter(ctx, canvasTruncateText(ctx, 'PLENO CERRADO', 132), 801, stripY);
  ctx.restore();

  return canvas;
}

function buildDemoCrazyEditorialCanvas(match, iconWhiteImg = null, theme = 'dark') {
  const sh = getThemedCoopShellColors(theme, 'editorial');
  const players = Array.isArray(match.players) ? [...match.players] : [];
  const perf = computeMatchPerformanceGrades(match);
  players.sort((a, b) => (b.winner ? 1 : 0) - (a.winner ? 1 : 0) || (Number(b.score) || 0) - (Number(a.score) || 0));
  const winner = players[0] || { name: 'Diputado', score: '', winner: true };
  const dStr = formatDisplayDate(match.date, match.createdAtMs);
  const hasNote = Boolean((match.notes || '').trim());

  const W = 1080, padX = 56, innerW = W - padX * 2, heroH = 318;
  const rowH = players.length >= 6 ? 56 : 66;
  const cardTop = heroH + 26;
  const cardH = 54 + players.length * (rowH + 8) + (hasNote ? 52 : 12);
  const footerY = cardTop + cardH + 46, H = footerY + 42;
  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  drawEditorialCanvasShell(ctx, W, H, heroH, { isDark: sh.isDark, accent1: '#EA580C', accent2: '#EAB308' });
  ctx.save(); ctx.textBaseline = 'middle';
  ctx.beginPath(); ctx.arc(padX + 4.5, 44, 4.2, 0, Math.PI * 2); ctx.fillStyle = '#FACC15'; ctx.fill();
  ctx.font = '800 13px "IBM Plex Mono", monospace'; ctx.fillStyle = '#FEF08A';
  ctx.fillText(`PARLAMENTO CAÓTICO · DEMO CRAZY · ${dStr.toUpperCase()}${match.duration ? ` · ${match.duration}M` : ''}`, padX + 18, 44);
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(padX, 66, innerW, 1);

  canvasRoundRect(ctx, padX, 86, 74, 74, 18);
  const ig = ctx.createLinearGradient(padX, 86, padX + 74, 160);
  ig.addColorStop(0, '#EA580C'); ig.addColorStop(1, '#9A3412');
  ctx.fillStyle = ig; ctx.fill(); ctx.strokeStyle = 'rgba(250,204,21,0.55)'; ctx.lineWidth = 1.5; ctx.stroke();
  if (iconWhiteImg) canvasSafeDrawImage(ctx, iconWhiteImg, padX + 14, 100, 46, 46);

  ctx.save();
  ctx.font = `400 54px ${SHARE_FONT_COMIC}`; ctx.fillStyle = '#FACC15';
  ctx.fillText('DEMO CRAZY', padX + 94, 130);
  ctx.font = '600 15px "IBM Plex Mono", monospace'; ctx.fillStyle = 'rgba(226,232,240,0.82)';
  ctx.fillText(canvasTruncateText(ctx, `Presidente del Pleno · ${winner.name}`, innerW - 220), padX + 94, 156);
  ctx.restore();

  const wSc = winner.score !== null && winner.score !== undefined && winner.score !== '' ? `${winner.score} pts` : 'Mayoría';
  drawThemedCoopHeroKpis(ctx, padX, 186, innerW, [
    { label: 'PRESIDENTE', val: winner.name, sub: `${players.length} diputados`, col: '#FDE047' },
    { label: 'VOTOS / PTS', val: wSc, sub: 'Sesión plenaria', col: '#FDBA74' },
    { label: 'DURACIÓN', val: match.duration ? `${match.duration}m` : '25m', sub: dStr, col: '#6EE7B7' },
  ]);

  drawThemedCoopCardBox(ctx, padX, cardTop, innerW, cardH, 20, sh);
  ctx.save(); ctx.font = '800 13px "IBM Plex Mono", monospace'; ctx.fillStyle = sh.inkMuted;
  ctx.fillText('ESCAÑOS DEL CONGRESO', padX + 26, cardTop + 34);
  ctx.textAlign = 'right'; ctx.fillText('PUNTOS · NOTA', padX + innerW - 26, cardTop + 34);
  ctx.restore();

  players.forEach((pl, idx) => {
    const ry = cardTop + 50 + idx * (rowH + 8), rx = padX + 24, rwW = innerW - 48;
    const pPerf = perf.byKey[normName(pl.name)] || {};
    const prof = getPlayerProfile(pl.name);
    const pCol = sh.isDark ? getPlayerColorOnDark(pl.name) : prof.color;
    const isWin = Boolean(pl.winner);
    const hasSc = pl.score !== null && pl.score !== undefined && pl.score !== '';

    canvasRoundRect(ctx, rx, ry, rwW, rowH, 14);
    ctx.fillStyle = isWin ? (sh.isDark ? 'rgba(250,204,21,0.12)' : '#FEF9E7') : sh.cardBgSoft; ctx.fill();
    ctx.strokeStyle = isWin ? (sh.isDark ? 'rgba(250,204,21,0.38)' : 'rgba(234,88,12,0.32)') : sh.cardStroke; ctx.lineWidth = 1.2; ctx.stroke();

    drawDemoCrazyPartyBadge(ctx, rx + 34, ry + rowH / 2, 19, idx, prof.color, isWin);
    ctx.save();
    ctx.font = `700 21px ${SHARE_FONT_COMIC_BODY}`; ctx.fillStyle = sh.inkStrong;
    ctx.fillText(pl.name, rx + 68, ry + rowH / 2 - (hasSc ? 4 : -6));
    if (isWin) canvasDrawRoundedStar(ctx, rx + 68 + ctx.measureText(pl.name).width + 12, ry + rowH / 2 - 11, 12, '#F59E0B');
    ctx.restore();

    if (hasSc) {
      canvasDrawPlayerScoreBar(ctx, rx + 68, ry + rowH / 2 + 10, Math.max(200, rwW - 260), 6, {
        barPct: pPerf.barPct ?? (isWin ? 1 : 0.6), isNegative: Boolean(pPerf.isNegative), playerColor: pCol,
        pal: { isLight: !sh.isDark, barTrack: sh.isDark ? 'rgba(255,255,255,0.09)' : 'rgba(20,23,22,0.08)' },
      });
      ctx.save(); ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.font = isWin ? '800 24px "IBM Plex Mono", monospace' : '700 21px "IBM Plex Mono", monospace';
      ctx.fillStyle = isWin ? sh.emText : sh.inkStrong;
      ctx.fillText(String(pl.score), rx + rwW - 80, ry + (pPerf.marginTxt ? rowH / 2 - 7 : rowH / 2));
      if (pPerf.marginTxt) {
        ctx.font = '700 11.5px "IBM Plex Mono", monospace'; ctx.fillStyle = isWin ? sh.emText : sh.inkMuted;
        ctx.fillText(String(pPerf.marginTxt).replace(/\s*pts$/i, ''), rx + rwW - 80, ry + rowH / 2 + 13);
      }
      ctx.restore();
    }
    if (pPerf.grade) canvasDrawSwissGrade(ctx, rx + rwW - 14, ry + rowH / 2, pPerf.grade, { fontSize: 23, barH: 24, barW: 4, isLight: !sh.isDark });
  });

  if (hasNote) {
    const ny = cardTop + cardH - 42;
    ctx.fillStyle = sh.rule; ctx.fillRect(padX + 24, ny, innerW - 48, 1.2);
    ctx.save(); ctx.font = `italic 500 16px ${SHARE_FONT_CLAIM}`; ctx.fillStyle = sh.inkBody;
    ctx.fillText(canvasTruncateText(ctx, `“${match.notes.trim()}”`, innerW - 48), padX + 24, ny + 26);
    ctx.restore();
  }

  drawEditorialBrandFooter(ctx, W, footerY, `Demo Crazy · ${dStr}`, sh.isDark, false);
  return canvas;
}

// =========================================================================
// 1K. TRAITORS ON BOARD — CARTA NÁUTICA DEL MOTÍN & MANIFIESTO PIRATA
// =========================================================================

function drawTraitorsFactionMedallion(ctx, cx, cy, r, tagStr = '', { isWinner = false } = {}) {
  const isMutineer = /amotin|traid/i.test(String(tagStr || ''));
  ctx.save();
  ctx.shadowColor = isMutineer ? 'rgba(185,28,28,0.38)' : 'rgba(14,70,58,0.32)';
  ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  const rim = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  if (isWinner) { rim.addColorStop(0, '#FEF9C3'); rim.addColorStop(0.5, '#D99B26'); rim.addColorStop(1, '#78460C'); }
  else { rim.addColorStop(0, '#E2E8F0'); rim.addColorStop(0.5, '#64748B'); rim.addColorStop(1, '#1E293B'); }
  ctx.fillStyle = rim; ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r - 2.6, 0, Math.PI * 2);
  const bg = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, 2, cx, cy, r - 2);
  if (isMutineer) {
    bg.addColorStop(0, '#B91C1C'); bg.addColorStop(0.65, '#450A0A'); bg.addColorStop(1, '#140304');
  } else {
    bg.addColorStop(0, '#0D9488'); bg.addColorStop(0.65, '#115E59'); bg.addColorStop(1, '#042F2E');
  }
  ctx.fillStyle = bg; ctx.fill();
  ctx.strokeStyle = 'rgba(255,250,220,0.45)'; ctx.lineWidth = 0.9; ctx.stroke();

  ctx.translate(cx, cy);
  const s = r / 24;
  ctx.scale(s, s);
  if (isMutineer) {
    [-1, 1].forEach((dir) => {
      ctx.save(); ctx.rotate(dir * 0.72);
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath(); ctx.moveTo(-2.2, -14); ctx.quadraticCurveTo(5, -5, 2.4, 6); ctx.lineTo(-2.2, 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#F59E0B'; ctx.fillRect(-6.5, 5.5, 13, 2.8); ctx.fillRect(-1.6, 8, 3.2, 5.5);
      ctx.restore();
    });
    ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, Math.PI * 2); ctx.fillStyle = '#EF4444'; ctx.fill();
    ctx.strokeStyle = '#FEF08A'; ctx.lineWidth = 1.1; ctx.stroke();
  } else {
    ctx.strokeStyle = '#FEF08A'; ctx.fillStyle = '#FEF08A'; ctx.lineWidth = 2.1;
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.rotate((i / 8) * Math.PI * 2);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -13.5); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -14.5, 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, 9.2, 0, Math.PI * 2); ctx.lineWidth = 2.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, Math.PI * 2); ctx.fillStyle = '#F59E0B'; ctx.fill();
  }
  ctx.restore();
}

function drawTraitorsCrewStamp(ctx, cx, cy, { isWinner = false, isMutiny = false, isDark = false, size = 46 } = {}) {
  const r = size / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((isWinner ? -10 : 9) * Math.PI / 180);

  if (isWinner) {
    ctx.shadowColor = 'rgba(0,0,0,0.28)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
    const cg = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 2, 0, 0, r);
    if (isMutiny) { cg.addColorStop(0, '#FCA5A5'); cg.addColorStop(0.5, '#DC2626'); cg.addColorStop(1, '#7F1D1D'); }
    else { cg.addColorStop(0, '#FEF9C3'); cg.addColorStop(0.45, '#F59E0B'); cg.addColorStop(1, '#92400E'); }
    ctx.fillStyle = cg; ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = isMutiny ? '#FEF08A' : '#78350F'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r - 3.2, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,251,235,0.62)'; ctx.lineWidth = 0.9; ctx.setLineDash([2.5, 2]); ctx.stroke(); ctx.setLineDash([]);

    const ink = isMutiny ? '#FFFDF7' : '#451A03';
    ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, -r * 0.46); ctx.lineTo(0, r * 0.08); ctx.moveTo(-r * 0.28, -r * 0.24); ctx.lineTo(r * 0.28, -r * 0.24); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -r * 0.14, r * 0.32, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
    ctx.font = `800 ${Math.round(r * 0.39)}px "IBM Plex Mono", monospace`;
    canvasFillTextExactBoxCenter(ctx, isMutiny ? 'MOTÍN' : 'BOTÍN', 0, r * 0.40);
  } else {
    const col = isDark ? 'rgba(203,213,225,0.68)' : 'rgba(66,48,34,0.76)';
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(54,38,24,0.09)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r - 3.2, 0, Math.PI * 2);
    ctx.strokeStyle = col; ctx.lineWidth = 0.8; ctx.setLineDash([2, 2.5]); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(0, -r * 0.18, r * 0.31, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-r * 0.16, r * 0.06, r * 0.32, r * 0.16);
    ctx.fillStyle = isDark ? '#1A1410' : '#F6EDDA';
    ctx.beginPath(); ctx.arc(-r * 0.12, -r * 0.18, r * 0.08, 0, Math.PI * 2); ctx.arc(r * 0.12, -r * 0.18, r * 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.font = `800 ${Math.round(r * 0.31)}px "IBM Plex Mono", monospace`;
    ctx.fillStyle = col;
    canvasFillTextExactBoxCenter(ctx, 'PLANCHA', 0, r * 0.48);
  }
  ctx.restore();
}

function drawBrassMapTack(ctx, cx, cy, r = 7.5) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(cx - r * 0.32, cy - r * 0.32, 1, cx, cy, r);
  g.addColorStop(0, '#FEF9C3'); g.addColorStop(0.5, '#C98A28'); g.addColorStop(1, '#5C3408');
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = '#3B1F04'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.restore();
}

function drawTraitorsPirateTreasureMap(ctx, x, y, w, h, { isMutiny = false, isDark = false } = {}) {
  const darkMap = isDark || isMutiny;
  const sea0 = isMutiny ? '#130A0B' : (darkMap ? '#0C1726' : '#DFD2B4');
  const sea1 = isMutiny ? '#261010' : (darkMap ? '#15273D' : '#C3AE86');
  const landFill = isMutiny ? '#2E1C19' : (darkMap ? '#242019' : '#F3E7CB');
  const inkMain = darkMap ? '#F3E5CA' : '#321F11';
  const inkCoast = isMutiny ? 'rgba(248,113,113,0.74)' : (darkMap ? 'rgba(243,229,202,0.70)' : 'rgba(52,32,16,0.80)');
  const inkSoft = darkMap ? 'rgba(243,229,202,0.18)' : 'rgba(66,43,24,0.22)';
  const gold = isMutiny ? '#F97316' : (darkMap ? '#FBBF24' : '#9A6316');
  const accent = isMutiny ? '#F87171' : (darkMap ? '#34D399' : '#0F766E');

  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();

  const sg = ctx.createRadialGradient(x + w * 0.48, y + h * 0.48, 28, x + w * 0.5, y + h * 0.5, w * 0.70);
  sg.addColorStop(0, sea0); sg.addColorStop(1, sea1);
  ctx.fillStyle = sg; ctx.fillRect(x, y, w, h);
  if (isMutiny) {
    const glow = ctx.createRadialGradient(x + w * 0.54, y + h * 0.52, 16, x + w * 0.54, y + h * 0.55, w * 0.54);
    glow.addColorStop(0, 'rgba(220,38,38,0.26)'); glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow; ctx.fillRect(x, y, w, h);
  }
  drawEditorialPaperGrain(ctx, x, y, w, h, darkMap);

  const roseX = x + w - 74, roseY = y + 74;
  ctx.strokeStyle = inkSoft; ctx.lineWidth = 0.72;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(roseX, roseY); ctx.lineTo(roseX + Math.cos(a) * w, roseY + Math.sin(a) * w); ctx.stroke();
  }
  const secX = x + w * 0.34, secY = y + h * 0.80;
  ctx.strokeStyle = inkSoft; ctx.lineWidth = 0.5;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(secX, secY); ctx.lineTo(secX + Math.cos(a) * w * 0.45, secY + Math.sin(a) * w * 0.45); ctx.stroke();
  }

  ctx.strokeStyle = inkSoft; ctx.lineWidth = 0.95;
  for (let wy = y + 36; wy < y + h - 18; wy += 24) {
    ctx.beginPath();
    for (let wx = x + 18; wx < x + w - 22; wx += 58) {
      const sh = (wy % 48 === 0) ? 20 : 0;
      ctx.moveTo(wx + sh, wy); ctx.quadraticCurveTo(wx + sh + 8, wy - 3.2, wx + sh + 16, wy);
      ctx.quadraticCurveTo(wx + sh + 24, wy - 3.2, wx + sh + 32, wy);
    }
    ctx.stroke();
  }

  const drawDetailedIsland = (ptsNorm, label, lx, ly) => {
    const pts = ptsNorm.map(([nx, ny]) => [x + nx * w, y + ny * h]);
    const cxI = pts.reduce((a, p) => a + p[0], 0) / pts.length;
    const cyI = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    [20, 13, 6.5].forEach((expand, idx) => {
      ctx.beginPath();
      pts.forEach(([px, py], i) => {
        const dx = px - cxI, dy = py - cyI, len = Math.hypot(dx, dy) || 1;
        const ex = px + (dx / len) * expand, ey = py + (dy / len) * expand;
        if (i === 0) ctx.moveTo(ex, ey); else ctx.lineTo(ex, ey);
      });
      ctx.closePath();
      ctx.strokeStyle = isMutiny ? `rgba(248,113,113,${0.12 + idx * 0.08})` : (darkMap ? `rgba(243,229,202,${0.11 + idx * 0.07})` : `rgba(68,46,24,${0.14 + idx * 0.09})`);
      ctx.lineWidth = 1; ctx.stroke();
    });
    ctx.beginPath();
    pts.forEach(([px, py], i) => { if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
    ctx.closePath();
    ctx.fillStyle = landFill; ctx.fill();
    ctx.save(); ctx.clip();
    const lg = ctx.createRadialGradient(cxI, cyI, 12, cxI, cyI, Math.max(w, h) * 0.24);
    lg.addColorStop(0, 'rgba(0,0,0,0)');
    lg.addColorStop(1, isMutiny ? 'rgba(90,18,14,0.40)' : (darkMap ? 'rgba(0,0,0,0.38)' : 'rgba(128,88,42,0.24)'));
    ctx.fillStyle = lg; ctx.fillRect(x, y, w, h);
    ctx.restore();
    ctx.beginPath();
    pts.forEach(([px, py], i) => { if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
    ctx.closePath();
    ctx.strokeStyle = inkCoast; ctx.lineWidth = 2.1; ctx.lineJoin = 'round'; ctx.stroke();

    if (label) {
      ctx.save(); ctx.textAlign = 'center';
      ctx.font = `italic 700 13.5px ${SHARE_FONT_FOLIO}`;
      ctx.fillStyle = darkMap ? 'rgba(243,229,202,0.78)' : 'rgba(54,34,18,0.78)';
      ctx.fillText(label, x + lx * w, y + ly * h);
      ctx.restore();
    }
  };

  const drawPiratePeak = (px, py, sc = 1, isVolcano = false) => {
    ctx.save(); ctx.translate(px, py); ctx.scale(sc, sc);
    ctx.beginPath();
    if (isVolcano) { ctx.moveTo(-22, 14); ctx.lineTo(-7, -14); ctx.lineTo(7, -14); ctx.lineTo(22, 14); }
    else { ctx.moveTo(-16, 11); ctx.lineTo(-5, -3); ctx.lineTo(0, -14); ctx.lineTo(6, -2); ctx.lineTo(16, 11); }
    ctx.closePath();
    ctx.fillStyle = landFill; ctx.fill();
    ctx.beginPath();
    if (isVolcano) { ctx.moveTo(0, -14); ctx.lineTo(7, -14); ctx.lineTo(22, 14); ctx.lineTo(3, 14); }
    else { ctx.moveTo(0, -14); ctx.lineTo(6, -2); ctx.lineTo(16, 11); ctx.lineTo(2, 11); }
    ctx.closePath();
    ctx.fillStyle = isVolcano ? 'rgba(185,28,28,0.34)' : (darkMap ? 'rgba(0,0,0,0.44)' : 'rgba(62,40,20,0.25)'); ctx.fill();
    ctx.strokeStyle = isVolcano ? (darkMap ? '#FB923C' : '#991B1B') : inkCoast;
    ctx.lineWidth = isVolcano ? 1.8 : 1.25; ctx.lineJoin = 'round';
    ctx.beginPath();
    if (isVolcano) {
      ctx.moveTo(-22, 14); ctx.lineTo(-7, -14); ctx.lineTo(7, -14); ctx.lineTo(22, 14); ctx.stroke();
      ctx.strokeStyle = '#F97316'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-5.5, -13.5); ctx.quadraticCurveTo(0, -10, 5.5, -13.5); ctx.stroke();
      ctx.fillStyle = isMutiny ? 'rgba(248,113,113,0.24)' : 'rgba(92,72,58,0.22)';
      [[6, -22, 6.5], [14, -29, 8.5], [24, -33, 9.5]].forEach(([sxP, syP, sr]) => { ctx.beginPath(); ctx.arc(sxP, syP, sr, 0, Math.PI * 2); ctx.fill(); });
    } else {
      ctx.moveTo(-16, 11); ctx.lineTo(-5, -3); ctx.lineTo(0, -14); ctx.lineTo(6, -2); ctx.lineTo(16, 11);
      ctx.moveTo(0, -14); ctx.lineTo(2, 10); ctx.moveTo(2, -3); ctx.lineTo(9, 3); ctx.moveTo(2, 3); ctx.lineTo(12, 9); ctx.stroke();
    }
    ctx.restore();
  };

  const drawPalm = (px, py, sc = 1) => {
    ctx.save(); ctx.translate(px, py); ctx.scale(sc, sc);
    ctx.strokeStyle = inkCoast; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 10); ctx.quadraticCurveTo(-3, 0, 2, -10); ctx.stroke();
    [[-11, -12], [-9, -5], [11, -12], [9, -5], [0, -16], [-5, -15], [6, -15]].forEach(([fxP, fyP]) => {
      ctx.beginPath(); ctx.moveTo(2, -10); ctx.quadraticCurveTo(2 + fxP * 0.55, -13, 2 + fxP, fyP); ctx.stroke();
    });
    ctx.restore();
  };

  // Isla 1: Puerto Tortuga
  drawDetailedIsland([
    [0.05,0.44],[0.08,0.36],[0.14,0.32],[0.19,0.29],[0.26,0.31],[0.31,0.36],[0.33,0.43],
    [0.28,0.47],[0.31,0.53],[0.26,0.59],[0.19,0.61],[0.13,0.59],[0.08,0.54],[0.05,0.49],
  ], 'Puerto Tortuga', 0.18, 0.56);
  const fx = x + w * 0.16, fy = y + h * 0.43;
  ctx.save(); ctx.fillStyle = inkCoast; ctx.strokeStyle = inkMain; ctx.lineWidth = 1.3;
  ctx.fillRect(fx - 13, fy - 4, 26, 11); ctx.fillRect(fx - 14, fy - 13, 7, 20); ctx.fillRect(fx + 7, fy - 13, 7, 20);
  ctx.beginPath(); ctx.moveTo(fx + 10.5, fy - 13); ctx.lineTo(fx + 10.5, fy - 24); ctx.stroke();
  ctx.fillStyle = isMutiny ? '#EF4444' : '#0F766E'; ctx.fillRect(fx + 10.5, fy - 24, 11, 5.5);
  ctx.strokeStyle = inkCoast; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(x + w * 0.27, y + h * 0.46); ctx.lineTo(x + w * 0.335, y + h * 0.445); ctx.stroke();
  ctx.restore();
  drawPiratePeak(x + w * 0.23, y + h * 0.37, 0.85);
  drawPalm(x + w * 0.10, y + h * 0.47, 0.9); drawPalm(x + w * 0.23, y + h * 0.50, 0.85);

  // Isla 2: Arrecife del Motín
  drawDetailedIsland([
    [0.41,0.22],[0.45,0.13],[0.52,0.09],[0.60,0.11],[0.66,0.18],[0.68,0.27],
    [0.62,0.34],[0.56,0.31],[0.52,0.25],[0.47,0.32],[0.41,0.29],
  ], 'Arrecife del Motín', 0.54, 0.17);
  drawPiratePeak(x + w * 0.47, y + h * 0.22, 0.82);
  drawPiratePeak(x + w * 0.61, y + h * 0.22, 0.88);
  drawPalm(x + w * 0.57, y + h * 0.26, 0.82);
  const wxN = x + w * 0.42, wyN = y + h * 0.35;
  ctx.save(); ctx.translate(wxN, wyN); ctx.rotate(-0.35);
  ctx.strokeStyle = inkCoast; ctx.fillStyle = inkCoast; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(-10, 4); ctx.lineTo(10, 4); ctx.lineTo(7, 9); ctx.lineTo(-7, 9); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(2, -10); ctx.moveTo(-4, -3); ctx.lineTo(7, -5); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = inkCoast;
  [[0.39,0.34],[0.44,0.38],[0.48,0.37],[0.65,0.36],[0.68,0.33]].forEach(([rx, ry]) => {
    ctx.beginPath(); ctx.arc(x + rx * w, y + ry * h, 2.0, 0, Math.PI * 2); ctx.fill();
  });

  // Isla 3: Isla del Tesoro
  drawDetailedIsland([
    [0.62,0.52],[0.68,0.43],[0.76,0.39],[0.85,0.41],[0.92,0.47],[0.96,0.56],
    [0.95,0.67],[0.91,0.77],[0.85,0.85],[0.76,0.88],[0.68,0.84],[0.63,0.75],[0.59,0.64],[0.63,0.58],
  ], 'Isla del Tesoro', 0.78, 0.84);
  ctx.beginPath(); ctx.ellipse(x + w * 0.86, y + h * 0.70, 22, 12, -0.25, 0, Math.PI * 2);
  ctx.fillStyle = sea0; ctx.fill(); ctx.strokeStyle = inkCoast; ctx.lineWidth = 1.2; ctx.stroke();
  drawPiratePeak(x + w * 0.73, y + h * 0.48, 0.86);
  drawPiratePeak(x + w * 0.80, y + h * 0.48, 1.02, true);
  drawPiratePeak(x + w * 0.88, y + h * 0.53, 0.84);
  [[0.66,0.71],[0.71,0.76],[0.90,0.62],[0.90,0.75]].forEach(([rx, ry]) => drawPalm(x + rx * w, y + ry * h, 0.90));

  // Cayo Vigía
  drawDetailedIsland([[0.32,0.69],[0.37,0.67],[0.41,0.71],[0.38,0.76],[0.33,0.74]], 'Cayo Vigía', 0.365, 0.80);
  drawPalm(x + w * 0.36, y + h * 0.70, 0.78);

  ctx.save(); ctx.textAlign = 'center';
  ctx.font = `italic 600 13px ${SHARE_FONT_FOLIO}`;
  ctx.fillStyle = darkMap ? 'rgba(243,229,202,0.34)' : 'rgba(66,43,24,0.40)';
  ctx.fillText('Mar de los Traidores', x + w * 0.46, y + h * 0.94);
  ctx.restore();

  // Galeón pirata 3 palos
  const gx = x + w * 0.45, gy = y + h * 0.57;
  ctx.save(); ctx.translate(gx, gy);
  ctx.strokeStyle = inkSoft; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-46, 18); ctx.quadraticCurveTo(-18, 23, 30, 20); ctx.moveTo(-38, 25); ctx.quadraticCurveTo(-8, 29, 20, 26); ctx.stroke();
  ctx.fillStyle = isMutiny ? '#4A0E0E' : '#4E2A14'; ctx.strokeStyle = inkMain; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-36, 4); ctx.lineTo(-27, -5); ctx.lineTo(25, -2); ctx.lineTo(40, -9); ctx.lineTo(29, 17); ctx.lineTo(-25, 17); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FACC15';
  [-15, -5, 5, 15].forEach((cxP) => ctx.fillRect(cxP, 5, 4.2, 3.2));
  ctx.strokeStyle = inkMain; ctx.lineWidth = 1.8;
  [-17, 0, 17].forEach((mx, i) => {
    const mh = i === 1 ? 44 : 33;
    ctx.beginPath(); ctx.moveTo(mx, 2); ctx.lineTo(mx, -mh); ctx.stroke();
    ctx.fillStyle = isMutiny ? '#B91C1C' : '#FAF3E1';
    ctx.beginPath(); ctx.moveTo(mx, -mh + 4); ctx.quadraticCurveTo(mx + 15, -mh * 0.56, mx, -5); ctx.closePath(); ctx.fill(); ctx.stroke();
  });
  ctx.strokeStyle = inkCoast; ctx.lineWidth = 0.85;
  ctx.beginPath(); ctx.moveTo(-17, -33); ctx.lineTo(0, -44); ctx.lineTo(17, -33); ctx.lineTo(38, -8); ctx.stroke();
  ctx.fillStyle = '#18181B';
  ctx.beginPath(); ctx.moveTo(0, -44); ctx.lineTo(16, -41); ctx.lineTo(13, -35); ctx.lineTo(0, -36); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(6.5, -39.5, 1.5, 0, Math.PI * 2); ctx.fillStyle = '#FFFFFF'; ctx.fill();
  ctx.restore();

  // Kraken emergiendo de un remolino
  const kx = x + w * 0.51, ky = y + h * 0.82;
  ctx.save(); ctx.translate(kx, ky);
  ctx.strokeStyle = inkSoft; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.ellipse(0, 8, 38, 10, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = inkCoast; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
  [[-28, 6, -36, -18, -14, -22, -10, -4], [-8, 8, -12, -24, 5, -30, 9, -10], [8, 8, 14, -20, 30, -17, 25, 0], [22, 6, 38, -12, 32, -25, 21, -14]].forEach(([x0,y0,c1x,c1y,c2x,c2y,x1,y1]) => {
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(c1x, c1y, c2x, c2y, x1, y1); ctx.stroke();
  });
  ctx.restore();

  // Ruta limpia sin cruzar palmeras hacia la X y el cofre
  const route = [[0.33, 0.445], [0.40, 0.40], [0.51, 0.34], [0.57, 0.50], [0.74, 0.63]];
  ctx.save();
  ctx.strokeStyle = isMutiny ? '#EF4444' : '#B91C1C';
  ctx.lineWidth = 3.2; ctx.setLineDash([9, 6]); ctx.lineCap = 'round';
  ctx.beginPath();
  route.forEach(([rx, ry], i) => {
    const px = x + rx * w, py = y + ry * h;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.stroke(); ctx.setLineDash([]);

  const txX = x + w * 0.745, txY = y + h * 0.635;
  ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 7.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(txX - 18, txY - 18); ctx.lineTo(txX + 18, txY + 18); ctx.moveTo(txX + 18, txY - 18); ctx.lineTo(txX - 18, txY + 18); ctx.stroke();

  const chX = txX + 38, chY = txY - 10;
  ctx.save(); ctx.translate(chX, chY);
  const tg = ctx.createRadialGradient(0, -4, 3, 0, 0, 34);
  tg.addColorStop(0, 'rgba(250,204,21,0.58)'); tg.addColorStop(1, 'rgba(250,204,21,0)');
  ctx.fillStyle = tg; ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#92400E'; ctx.strokeStyle = '#451A03'; ctx.lineWidth = 1.6;
  canvasRoundRect(ctx, -18, -4, 36, 22, 3.5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FACC15'; ctx.fillRect(-15, -10, 30, 7);
  ctx.strokeStyle = '#FEF08A'; ctx.lineWidth = 2; ctx.strokeRect(-18, -4, 36, 22);
  ctx.beginPath(); ctx.arc(0, 7, 3.2, 0, Math.PI * 2); ctx.fillStyle = '#FEF08A'; ctx.fill();
  ctx.restore();
  ctx.restore();

  drawCartographicCompassRose(ctx, roseX, roseY, 40, inkMain, gold);

  ctx.save();
  canvasRoundRect(ctx, x + 22, y + 20, 358, 80, 10);
  ctx.fillStyle = isMutiny ? 'rgba(24,8,8,0.92)' : (darkMap ? 'rgba(18,15,12,0.90)' : 'rgba(250,244,228,0.95)'); ctx.fill();
  ctx.strokeStyle = isMutiny ? '#DC2626' : inkCoast; ctx.lineWidth = 1.6; ctx.stroke();
  canvasRoundRect(ctx, x + 27, y + 25, 348, 70, 6);
  ctx.strokeStyle = gold; ctx.lineWidth = 0.85; ctx.stroke();
  ctx.font = `700 26px ${SHARE_FONT_TOLKIEN}`; ctx.fillStyle = inkMain;
  ctx.fillText('Traidores a Bordo', x + 44, y + 57);
  ctx.font = '800 10.5px "IBM Plex Mono", monospace'; ctx.fillStyle = accent;
  ctx.fillText(isMutiny ? 'MOTÍN · VICTORIA AMOTINADOS' : 'CUBIERTA · VICTORIA PIRATAS', x + 44, y + 80);
  drawTraitorsFactionMedallion(ctx, x + 345, y + 60, 19, isMutiny ? 'Amotinados' : 'Piratas', { isWinner: true });
  ctx.restore();

  ctx.restore();
}

function drawTraitorsNauticalCrewPlaque(ctx, pl, roleTitle, factionLabel, x, y, w, h, { isWinner = false, isMutiny = false, isDark = false } = {}) {
  const isMutP = /amotin|traid/i.test(factionLabel);
  const bOut = isWinner
    ? (isMutiny ? '#DC2626' : (isDark ? '#F59E0B' : '#B87C22'))
    : (isDark ? 'rgba(180,162,140,0.34)' : 'rgba(92,66,42,0.34)');
  const ink = isDark ? '#FAF3E6' : '#26180E';
  const subCol = isMutP ? (isDark ? '#FCA5A5' : '#B91C1C') : (isDark ? '#5EEAD4' : '#0F766E');

  const traceNotch = (px, py, pw, ph, n = 10) => {
    ctx.beginPath();
    ctx.moveTo(px + n, py); ctx.lineTo(px + pw - n, py);
    ctx.arc(px + pw, py, n, Math.PI, Math.PI * 0.5, true);
    ctx.lineTo(px + pw, py + ph - n);
    ctx.arc(px + pw, py + ph, n, -Math.PI * 0.5, Math.PI, true);
    ctx.lineTo(px + n, py + ph);
    ctx.arc(px, py + ph, n, 0, -Math.PI * 0.5, true);
    ctx.lineTo(px, py + n);
    ctx.arc(px, py, n, Math.PI * 0.5, 0, true);
    ctx.closePath();
  };

  ctx.save();
  ctx.shadowColor = isDark ? 'rgba(0,0,0,0.45)' : 'rgba(54,34,14,0.12)';
  ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
  traceNotch(x, y, w, h, 10);
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  if (isDark) {
    if (isWinner) { bg.addColorStop(0, isMutiny ? '#341315' : '#1E2A26'); bg.addColorStop(1, isMutiny ? '#220B0D' : '#131C19'); }
    else { bg.addColorStop(0, '#221C18'); bg.addColorStop(1, '#191410'); }
  } else {
    if (isWinner) { bg.addColorStop(0, '#FFFDF7'); bg.addColorStop(1, isMutiny ? '#FBEAEA' : '#F3E8CE'); }
    else { bg.addColorStop(0, '#F7F2E6'); bg.addColorStop(1, '#ECE2CE'); }
  }
  ctx.fillStyle = bg; ctx.fill();
  ctx.restore();

  traceNotch(x, y, w, h, 10);
  ctx.strokeStyle = bOut; ctx.lineWidth = isWinner ? 2.0 : 1.3; ctx.stroke();
  traceNotch(x + 4.5, y + 4.5, w - 9, h - 9, 7);
  ctx.strokeStyle = isWinner ? (isMutiny ? 'rgba(220,38,38,0.30)' : 'rgba(184,124,34,0.34)') : 'rgba(92,66,42,0.16)';
  ctx.lineWidth = 0.9; ctx.stroke();

  const nailCol = isWinner ? '#D99B26' : (isDark ? '#7A6B5C' : '#8C745C');
  [[x + 11, y + 11], [x + w - 11, y + 11], [x + 11, y + h - 11], [x + w - 11, y + h - 11]].forEach(([nx, ny]) => {
    ctx.beginPath(); ctx.arc(nx, ny, 2.2, 0, Math.PI * 2); ctx.fillStyle = nailCol; ctx.fill();
  });

  const midY = y + h / 2;
  const mR = h >= 82 ? 25 : 22;
  drawTraitorsFactionMedallion(ctx, x + mR + 18, midY, mR, factionLabel, { isWinner });

  const tx = x + mR * 2 + 30;
  const rightSlot = h >= 82 ? 78 : 70;
  const maxNW = Math.max(96, (x + w - rightSlot) - tx);

  ctx.save();
  ctx.font = '800 9.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = subCol;
  canvasFillTextOpticalCenter(ctx, `${roleTitle.toUpperCase()}  ·  ${factionLabel.toUpperCase()}`, tx, midY - 15);

  canvasFitRoyalText(ctx, pl.name, 700, h >= 82 ? 27 : 23, 15, SHARE_FONT_CLAIM, maxNW);
  ctx.fillStyle = ink;
  canvasFillTextOpticalCenter(ctx, pl.name, tx, midY + 9);
  ctx.restore();

  drawTraitorsCrewStamp(ctx, x + w - (h >= 82 ? 40 : 36), midY, {
    isWinner, isMutiny, isDark, size: h >= 82 ? 50 : 44,
  });
}

function buildTraitorsMapCanvas(match, iconWhiteImg = null, theme = 'dark') {
  const players = Array.isArray(match.players) ? [...match.players] : [];
  players.sort((a, b) => (b.winner ? 1 : 0) - (a.winner ? 1 : 0));
  const winners = players.filter((p) => p.winner);
  const losers = players.filter((p) => !p.winner);
  const winModeRaw = String(match.meta?.winType || match.extraLabel || '').trim();
  const isMutiny = /amotin|traid/i.test(winModeRaw) || winners.some((p) => /amotin|traid/i.test(String(p.tag || '')));
  const isDark = theme !== 'light' || isMutiny;
  const dStr = formatDisplayDate(match.date, match.createdAtMs).toUpperCase();
  const hasNote = Boolean((match.notes || '').trim());

  const folioOuterBg = isMutiny ? '#0A0506' : (isDark ? '#0B0908' : '#3E2A1B');
  const folioPageBg  = isMutiny ? '#170D0E' : (isDark ? '#181410' : '#F4EBDA');
  const mapBg        = isMutiny ? '#140A0B' : (isDark ? '#121820' : '#E9DCBE');
  const legendBg     = isMutiny ? '#1E1112' : (isDark ? '#1B1712' : '#F8F1DE');
  const ink          = isDark ? '#F6EBDC' : '#261A10';
  const inkBody      = isDark ? '#D9CBB8' : '#433324';
  const inkMuted     = isDark ? '#A39280' : '#73614D';
  const accent       = isMutiny ? '#F87171' : (isDark ? '#34D399' : '#0F766E');
  const gold         = isMutiny ? '#F97316' : (isDark ? '#FBBF24' : '#9A6316');
  const rule         = isMutiny ? 'rgba(248,113,113,0.28)' : (isDark ? 'rgba(226,192,120,0.28)' : 'rgba(60,42,26,0.26)');

  const winNames = winners.length > 0 ? winners.map((p) => p.name).join(', ') : (players[0]?.name || 'Tripulación');
  const loseNames = losers.length > 0 ? losers.map((p) => p.name).join(', ') : 'el bando rival';

  const chronicleTxt = pickMatchLoreVariant(match, `tob_${isMutiny ? 'mut' : 'pir'}`, isMutiny ? [
    `Entre susurros bajo la cubierta y cofres saboteados en secreto, ${winNames} desatan el motín perfecto y arrebatan el timón a ${loseNames}.`,
    `La traición permaneció oculta hasta el último cofre: ${winNames} toman el control del navío pirata dejando sin respuesta a ${loseNames}.`,
    `Con engaños brillantes y alianzas en la sombra, los amotinados (${winNames}) se adueñan del botín frente a ${loseNames}.`,
    `Cuando el capitán miró el cofre ya era tarde: ${winNames} consuman el motín más audaz de los siete mares ante ${loseNames}.`,
  ] : [
    `Desenmascarando a los traidores antes de tocar puerto, los piratas leales (${winNames}) aseguran el cofre del tesoro frente a ${loseNames}.`,
    `Ni los sabotajes en bodega ni las acusaciones falsas quebraron a la tripulación: ${winNames} mantienen el rumbo y vencen a ${loseNames}.`,
    `Con ojo de halcón sobre cada carta jugada al cofre, ${winNames} frustran el motín de ${loseNames} y protegen el oro del navío.`,
    `¡El tesoro llega intacto a la isla! La astucia de ${winNames} supera las intrigas de ${loseNames} sobre la cubierta.`,
  ]);

  const epilogueTxt = pickMatchLoreVariant(match, `tob_ep_${isMutiny ? 'mut' : 'pir'}`, isMutiny ? [
    '«En cubierta todos son hermanos... hasta que se abre el cofre.»',
    '«Quien confía demasiado en su vigía acaba caminando por la plancha.»',
  ] : [
    '«Buen viento, cofre lleno y ni un solo amotinado al timón.»',
    '«Inscrito con tinta de pólvora en el Cuaderno de Bitácora.»',
  ]);

  const pirateRoles   = ['Capitán', 'Contramaestre', 'Timonel', 'Artillero', 'Vigía', 'Navegante', 'Corsario', 'Grumete'];
  const mutineerRoles = ['Cabecilla', 'Conspirador', 'Saboteador', 'Traidor', 'Espía', 'Amotinado', 'Bucanero', 'Filibustero'];

  const W = 1080, fPad = 20;
  const mapX = 52, mapY = 50, mapW = W - 104, mapInnerH = 498;
  const legPad = 54, legW = W - legPad * 2;
  const legTop = mapY + mapInnerH + 22;

  const nP = players.length;
  const cardH = nP <= 3 ? 86 : 78;
  const gapY = 12;

  const tmpC = document.createElement('canvas').getContext('2d');
  tmpC.font = `italic 500 16.5px ${SHARE_FONT_CLAIM}`;
  const chronLines = canvasWrapParagraph(tmpC, chronicleTxt, legW - 56).slice(0, 3);

  const hdrBlockH = 126 + chronLines.length * 23 + 30;
  const winRows = Math.ceil(Math.max(1, winners.length) / 2);
  const loseRows = losers.length > 0 ? Math.ceil(losers.length / 2) : 0;
  const winSecH = 38 + winRows * cardH + Math.max(0, winRows - 1) * gapY;
  const loseSecH = losers.length > 0 ? (22 + 38 + loseRows * cardH + Math.max(0, loseRows - 1) * gapY) : 0;
  const noteBlockH = hasNote ? 46 : 0;
  const legH = hdrBlockH + winSecH + loseSecH + noteBlockH + 24;

  // Franja inferior exactamente simétrica (66px entre caja de bitácora y marco punteado interior H-37)
  const footerY = legTop + legH + 33;
  const H = legTop + legH + 103;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  ctx.fillStyle = folioOuterBg; ctx.fillRect(0, 0, W, H);
  drawEditorialPaperGrain(ctx, 0, 0, W, H, true);

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.58)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 8;
  canvasRoundRect(ctx, fPad, fPad, W - fPad * 2, H - fPad * 2, 14);
  ctx.fillStyle = folioPageBg; ctx.fill();
  ctx.restore();

  ctx.save();
  canvasRoundRect(ctx, fPad, fPad, W - fPad * 2, H - fPad * 2, 14); ctx.clip();
  ctx.fillStyle = folioPageBg; ctx.fillRect(fPad, fPad, W - fPad * 2, H - fPad * 2);
  drawEditorialPaperGrain(ctx, fPad, fPad, W - fPad * 2, H - fPad * 2, isDark);
  ctx.restore();

  const fb1 = fPad + 10, fb2 = fPad + 17;
  ctx.save();
  canvasRoundRect(ctx, fb1, fb1, W - fb1 * 2, H - fb1 * 2, 8);
  ctx.strokeStyle = isMutiny ? 'rgba(220,38,38,0.55)' : (isDark ? 'rgba(226,192,120,0.44)' : 'rgba(92,62,32,0.52)');
  ctx.lineWidth = 2.0; ctx.stroke();
  canvasRoundRect(ctx, fb2, fb2, W - fb2 * 2, H - fb2 * 2, 5);
  ctx.strokeStyle = gold; ctx.lineWidth = 0.95; ctx.setLineDash([7, 4]); ctx.stroke(); ctx.setLineDash([]);
  [[fb2 + 10, fb2 + 10], [W - fb2 - 10, fb2 + 10], [fb2 + 10, H - fb2 - 10], [W - fb2 - 10, H - fb2 - 10]].forEach(([qx, qy]) => {
    ctx.beginPath(); ctx.moveTo(qx, qy - 5); ctx.lineTo(qx + 5, qy); ctx.lineTo(qx, qy + 5); ctx.lineTo(qx - 5, qy); ctx.closePath();
    ctx.fillStyle = gold; ctx.fill();
  });
  ctx.restore();

  ctx.save();
  ctx.shadowColor = isDark ? 'rgba(0,0,0,0.72)' : 'rgba(46,28,12,0.36)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  traceAntiqueDeckledParchment(ctx, mapX, mapY, mapW, mapInnerH, 309);
  ctx.fillStyle = mapBg; ctx.fill();
  ctx.restore();

  ctx.save();
  traceAntiqueDeckledParchment(ctx, mapX, mapY, mapW, mapInnerH, 309);
  ctx.clip();
  drawTraitorsPirateTreasureMap(ctx, mapX, mapY, mapW, mapInnerH, { isMutiny, isDark });

  const edgeTint = isMutiny ? 'rgba(185,28,28,0.36)' : (isDark ? 'rgba(0,0,0,0.44)' : 'rgba(116,72,26,0.30)');
  const gTop = ctx.createLinearGradient(0, mapY, 0, mapY + 28); gTop.addColorStop(0, edgeTint); gTop.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gTop; ctx.fillRect(mapX, mapY, mapW, 28);
  const gBot = ctx.createLinearGradient(0, mapY + mapInnerH, 0, mapY + mapInnerH - 28); gBot.addColorStop(0, edgeTint); gBot.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gBot; ctx.fillRect(mapX, mapY + mapInnerH - 28, mapW, 28);
  const gLft = ctx.createLinearGradient(mapX, 0, mapX + 26, 0); gLft.addColorStop(0, edgeTint); gLft.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gLft; ctx.fillRect(mapX, mapY, 26, mapInnerH);
  const gRgt = ctx.createLinearGradient(mapX + mapW, 0, mapX + mapW - 26, 0); gRgt.addColorStop(0, edgeTint); gRgt.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gRgt; ctx.fillRect(mapX + mapW - 26, mapY, 26, mapInnerH);

  ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(72,44,18,0.11)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(mapX + mapW * 0.5, mapY + 6); ctx.lineTo(mapX + mapW * 0.5, mapY + mapInnerH - 6); ctx.moveTo(mapX + 6, mapY + mapInnerH * 0.5); ctx.lineTo(mapX + mapW - 6, mapY + mapInnerH * 0.5); ctx.stroke();

  const fineInk = isMutiny ? 'rgba(248,113,113,0.50)' : (isDark ? 'rgba(230,216,188,0.44)' : 'rgba(68,44,22,0.48)');
  drawAntiqueMapCornerScrollwork(ctx, mapX + 12, mapY + 12, mapW - 24, mapInnerH - 24, fineInk, gold);
  ctx.restore();

  traceAntiqueDeckledParchment(ctx, mapX, mapY, mapW, mapInnerH, 309);
  ctx.strokeStyle = isMutiny ? 'rgba(185,28,28,0.70)' : (isDark ? 'rgba(226,192,120,0.48)' : 'rgba(78,46,18,0.68)');
  ctx.lineWidth = 1.7; ctx.stroke();

  [[mapX + 18, mapY + 18], [mapX + mapW - 18, mapY + 18], [mapX + 18, mapY + mapInnerH - 18], [mapX + mapW - 18, mapY + mapInnerH - 18]].forEach(([tx, ty]) => {
    drawBrassMapTack(ctx, tx, ty, 6.8);
  });

  canvasDrawRubberStamp(
    ctx, mapX + 148, mapY + mapInnerH - 92,
    isMutiny ? '¡MOTÍN TRIUNFANTE!' : 'TESORO A SALVO',
    isMutiny ? 'CUBIERTA TOMADA' : 'VICTORIA PIRATA',
    { angleDeg: -6, color: accent, bgAlpha: 0.14, width: 222 }
  );

  ctx.save();
  ctx.shadowColor = isDark ? 'rgba(0,0,0,0.48)' : 'rgba(40,26,10,0.12)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  canvasRoundRect(ctx, legPad, legTop, legW, legH, 14); ctx.fillStyle = legendBg; ctx.fill();
  ctx.restore();
  canvasRoundRect(ctx, legPad, legTop, legW, legH, 14);
  ctx.strokeStyle = isMutiny ? 'rgba(220,38,38,0.46)' : (isDark ? 'rgba(230,216,188,0.34)' : '#3C2A1A'); ctx.lineWidth = 1.8; ctx.stroke();

  const innerX = legPad + 28, innerW = legW - 56;
  ctx.save();
  ctx.font = '800 11px "IBM Plex Mono", monospace'; ctx.fillStyle = accent;
  ctx.fillText(`${isMutiny ? 'TRIUNFO DE LOS AMOTINADOS' : 'VICTORIA DE LOS PIRATAS'}  ·  ${nP} TRIPULANTES  ·  ${dStr}${match.duration ? `  ·  ${match.duration}M` : ''}`, innerX, legTop + 34);

  const headlineTxt = `${isMutiny ? 'Amotinados' : 'Piratas'}: ${winNames}`;
  canvasFitRoyalText(ctx, headlineTxt, 700, 38, 22, SHARE_FONT_CLAIM, innerW - 86);
  ctx.fillStyle = ink;
  ctx.fillText(headlineTxt, innerX, legTop + 78);

  ctx.font = `italic 500 16.5px ${SHARE_FONT_CLAIM}`; ctx.fillStyle = inkBody;
  chronLines.forEach((ln, i) => ctx.fillText(ln, innerX, legTop + 108 + i * 23));

  const epLineY = legTop + 108 + chronLines.length * 23 + 12;
  ctx.font = `italic 600 13.5px ${SHARE_FONT_CLAIM}`; ctx.fillStyle = gold;
  ctx.fillText(canvasTruncateText(ctx, epilogueTxt, innerW - 86), innerX, epLineY);
  ctx.restore();

  drawTraitorsFactionMedallion(ctx, legPad + legW - 58, legTop + 62, 32, isMutiny ? 'Amotinados' : 'Piratas', { isWinner: true });

  const drawFactionBanner = (by, title, countTxt, bCol) => {
    ctx.save();
    canvasRoundRect(ctx, innerX, by, innerW, 26, 7);
    ctx.fillStyle = bCol + (isDark ? '28' : '16'); ctx.fill();
    ctx.strokeStyle = bCol + '66'; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.font = '800 10.5px "IBM Plex Mono", monospace'; ctx.fillStyle = bCol;
    ctx.textAlign = 'left'; canvasFillTextOpticalCenter(ctx, title, innerX + 12, by + 13);
    ctx.textAlign = 'right'; canvasFillTextOpticalCenter(ctx, countTxt, innerX + innerW - 12, by + 13);
    ctx.restore();
  };

  let curY = legTop + hdrBlockH;
  const gGapX = 16;

  drawFactionBanner(
    curY,
    isMutiny ? '★  AMOTINADOS VENCEDORES · CONTROL DE LA CUBIERTA' : '★  PIRATAS VENCEDORES · EL TESORO ES VUESTRO',
    `${winners.length} ${winners.length === 1 ? 'VENCEDOR' : 'VENCEDORES'}`,
    isMutiny ? (isDark ? '#F87171' : '#B91C1C') : (isDark ? '#34D399' : '#0F766E')
  );
  curY += 38;

  const winSingleCol = winners.length === 1;
  const winCardW = winSingleCol ? innerW : (innerW - gGapX) / 2;
  winners.forEach((pl, idx) => {
    const col = winSingleCol ? 0 : (idx % 2);
    const row = winSingleCol ? 0 : Math.floor(idx / 2);
    const facLbl = String(pl.tag || '').trim() || (isMutiny ? 'Amotinados' : 'Piratas');
    const role = isMutiny ? mutineerRoles[idx % mutineerRoles.length] : pirateRoles[idx % pirateRoles.length];
    drawTraitorsNauticalCrewPlaque(
      ctx, pl, role, facLbl,
      innerX + col * (winCardW + gGapX),
      curY + row * (cardH + gapY),
      winCardW, cardH,
      { isWinner: true, isMutiny, isDark }
    );
  });
  curY += winRows * cardH + Math.max(0, winRows - 1) * gapY;

  if (losers.length > 0) {
    curY += 22;
    drawFactionBanner(
      curY,
      isMutiny ? '☠  PIRATAS DERROTADOS · A LA PLANCHA' : '☠  AMOTINADOS DESCUBIERTOS · A LA PLANCHA',
      `${losers.length} ${losers.length === 1 ? 'DERROTADO' : 'DERROTADOS'}`,
      isDark ? '#A39280' : '#6B523C'
    );
    curY += 38;

    const loseSingleCol = losers.length === 1;
    const loseCardW = loseSingleCol ? innerW : (innerW - gGapX) / 2;
    losers.forEach((pl, idx) => {
      const col = loseSingleCol ? 0 : (idx % 2);
      const row = loseSingleCol ? 0 : Math.floor(idx / 2);
      const facLbl = String(pl.tag || '').trim() || (isMutiny ? 'Piratas' : 'Amotinados');
      const role = isMutiny ? pirateRoles[idx % pirateRoles.length] : mutineerRoles[idx % mutineerRoles.length];
      drawTraitorsNauticalCrewPlaque(
        ctx, pl, role, facLbl,
        innerX + col * (loseCardW + gGapX),
        curY + row * (cardH + gapY),
        loseCardW, cardH,
        { isWinner: false, isMutiny, isDark }
      );
    });
    curY += loseRows * cardH + Math.max(0, loseRows - 1) * gapY;
  }

  if (hasNote) {
    curY += 26;
    ctx.save(); ctx.textAlign = 'center';
    ctx.font = `italic 500 15.5px ${SHARE_FONT_CLAIM}`; ctx.fillStyle = inkMuted;
    canvasFillTextExactBoxCenter(ctx, canvasTruncateText(ctx, `“${match.notes.trim()}”`, innerW), W / 2, curY);
    ctx.restore();
  }

  // Pie limpio y minimalista: SOLO el emblema de Ludoteca centrado exactamente en el medio de la franja!
  ctx.save();
  ctx.strokeStyle = rule; ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 114, footerY); ctx.lineTo(W / 2 - 30, footerY);
  ctx.moveTo(W / 2 + 30, footerY); ctx.lineTo(W / 2 + 114, footerY);
  ctx.stroke();
  [W / 2 - 120, W / 2 + 120].forEach((dx) => {
    ctx.beginPath(); ctx.moveTo(dx, footerY - 3.5); ctx.lineTo(dx + 3.5, footerY); ctx.lineTo(dx, footerY + 3.5); ctx.lineTo(dx - 3.5, footerY); ctx.closePath();
    ctx.fillStyle = gold; ctx.fill();
  });
  canvasDrawBrandHex(ctx, W / 2, footerY, 16.5, !isDark);
  ctx.restore();
  return canvas;
}

function buildTraitorsEditorialCanvas(match, iconWhiteImg = null, theme = 'dark') {
  const sh = getThemedCoopShellColors(theme, 'editorial');
  const players = Array.isArray(match.players) ? [...match.players] : [];
  players.sort((a, b) => (b.winner ? 1 : 0) - (a.winner ? 1 : 0));
  const winners = players.filter((p) => p.winner);
  const winModeRaw = String(match.meta?.winType || match.extraLabel || '').trim();
  const isMutiny = /amotin|traid/i.test(winModeRaw) || winners.some((p) => /amotin|traid/i.test(String(p.tag || '')));
  const dStr = formatDisplayDate(match.date, match.createdAtMs);
  const hasNote = Boolean((match.notes || '').trim());

  const W = 1080, padX = 56, innerW = W - padX * 2, heroH = 318, mapTop = heroH + 26, mapH = 340;
  const useTwoCol = players.length >= 4;
  const rowH = useTwoCol ? 64 : 66;
  const rowsCnt = useTwoCol ? Math.ceil(players.length / 2) : players.length;
  const cardTop = mapTop + mapH + 22;
  const cardH = 54 + rowsCnt * (rowH + 8) + (hasNote ? 50 : 12);
  const footerY = cardTop + cardH + 46, H = footerY + 42;
  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  drawEditorialCanvasShell(ctx, W, H, heroH, { isDark: sh.isDark, accent1: isMutiny ? '#991B1B' : '#0F766E', accent2: '#D97706' });
  ctx.save(); ctx.textBaseline = 'middle';
  ctx.beginPath(); ctx.arc(padX + 4.5, 44, 4.2, 0, Math.PI * 2); ctx.fillStyle = isMutiny ? '#FB7185' : '#5EEAD4'; ctx.fill();
  ctx.font = '800 13px "IBM Plex Mono", monospace'; ctx.fillStyle = isMutiny ? '#FECACA' : '#99F6E4';
  ctx.fillText(`${isMutiny ? 'MOTÍN TRIUNFANTE' : 'VICTORIA PIRATA'} · TRAITORS ON BOARD · ${dStr.toUpperCase()}${match.duration ? ` · ${match.duration}M` : ''}`, padX + 18, 44);
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(padX, 66, innerW, 1);

  canvasRoundRect(ctx, padX, 86, 74, 74, 18);
  const ig = ctx.createLinearGradient(padX, 86, padX + 74, 160);
  ig.addColorStop(0, isMutiny ? '#991B1B' : '#0F766E'); ig.addColorStop(1, '#111827');
  ctx.fillStyle = ig; ctx.fill(); ctx.strokeStyle = 'rgba(251,191,36,0.48)'; ctx.lineWidth = 1.5; ctx.stroke();
  if (iconWhiteImg) canvasSafeDrawImage(ctx, iconWhiteImg, padX + 14, 100, 46, 46);

  ctx.save();
  ctx.font = `700 42px ${SHARE_FONT_CLAIM}`; ctx.fillStyle = '#FFFFFF';
  ctx.fillText('Traitors on Board', padX + 94, 126);
  ctx.font = '600 15px "IBM Plex Mono", monospace'; ctx.fillStyle = 'rgba(226,232,240,0.80)';
  ctx.fillText(canvasTruncateText(ctx, `${isMutiny ? 'Amotinados' : 'Piratas'} · ${winners.map((w) => w.name).join(', ')}`, innerW - 220), padX + 94, 154);
  ctx.restore();

  drawThemedCoopHeroKpis(ctx, padX, 186, innerW, [
    { label: 'BANDO GANADOR', val: isMutiny ? 'Amotinados' : 'Piratas', sub: `${winners.length} vencedores`, col: isMutiny ? '#FCA5A5' : '#6EE7B7' },
    { label: 'TRIPULACIÓN', val: `${players.length} piratas`, sub: 'Cubierta y motín', col: '#FDE68A' },
    { label: 'DURACIÓN', val: match.duration ? `${match.duration}m` : '25m', sub: dStr, col: '#93C5FD' },
  ]);

  ctx.save();
  canvasRoundRect(ctx, padX, mapTop, innerW, mapH, 18); ctx.clip();
  drawTraitorsPirateTreasureMap(ctx, padX, mapTop, innerW, mapH, { isMutiny, isDark: sh.isDark });
  ctx.restore();
  canvasRoundRect(ctx, padX, mapTop, innerW, mapH, 18);
  ctx.strokeStyle = isMutiny ? 'rgba(248,113,113,0.42)' : (sh.isDark ? 'rgba(226,192,120,0.34)' : 'rgba(60,42,26,0.28)'); ctx.lineWidth = 1.6; ctx.stroke();

  drawThemedCoopCardBox(ctx, padX, cardTop, innerW, cardH, 20, sh);
  ctx.save(); ctx.font = '800 13px "IBM Plex Mono", monospace'; ctx.fillStyle = sh.inkMuted;
  ctx.fillText('TRIPULACIÓN A BORDO', padX + 26, cardTop + 34);
  ctx.textAlign = 'right'; ctx.fillText('BANDO · SELLO', padX + innerW - 26, cardTop + 34);
  ctx.restore();

  const colW = useTwoCol ? (innerW - 48 - 12) / 2 : (innerW - 48);
  players.forEach((pl, idx) => {
    const col = useTwoCol ? (idx % 2) : 0;
    const row = useTwoCol ? Math.floor(idx / 2) : idx;
    const rx = padX + 24 + col * (colW + 12), ry = cardTop + 50 + row * (rowH + 8);
    const isWin = Boolean(pl.winner);
    const facLbl = String(pl.tag || '').trim() || (isWin ? (isMutiny ? 'Amotinados' : 'Piratas') : (isMutiny ? 'Piratas' : 'Amotinados'));
    canvasRoundRect(ctx, rx, ry, colW, rowH, 14);
    ctx.fillStyle = isWin ? (sh.isDark ? 'rgba(251,191,36,0.10)' : '#FDF8EC') : sh.cardBgSoft; ctx.fill();
    ctx.strokeStyle = isWin ? (sh.isDark ? 'rgba(251,191,36,0.34)' : 'rgba(217,119,6,0.28)') : sh.cardStroke; ctx.lineWidth = 1.2; ctx.stroke();
    drawTraitorsFactionMedallion(ctx, rx + 30, ry + rowH / 2, 18, facLbl, { isWinner: isWin });
    ctx.save();
    canvasFitRoyalText(ctx, pl.name, 700, useTwoCol ? 19 : 21, 14, SHARE_FONT_CLAIM, colW - 140);
    ctx.fillStyle = sh.inkStrong;
    canvasFillTextOpticalCenter(ctx, pl.name, rx + 60, ry + rowH / 2 - (useTwoCol ? 9 : 0));
    if (useTwoCol) {
      ctx.font = '700 10.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = isWin ? sh.emText : sh.inkMuted;
      canvasFillTextOpticalCenter(ctx, facLbl, rx + 60, ry + rowH / 2 + 12);
    } else {
      ctx.textAlign = 'right'; ctx.font = '700 13px "IBM Plex Mono", monospace';
      ctx.fillStyle = isWin ? sh.emText : sh.inkMuted;
      canvasFillTextOpticalCenter(ctx, facLbl, rx + colW - 66, ry + rowH / 2);
    }
    ctx.restore();
    drawTraitorsCrewStamp(ctx, rx + colW - 30, ry + rowH / 2, { isWinner: isWin, isMutiny, isDark: sh.isDark, size: 40 });
  });

  if (hasNote) {
    const ny = cardTop + cardH - 42;
    ctx.fillStyle = sh.rule; ctx.fillRect(padX + 24, ny, innerW - 48, 1.2);
    ctx.save(); ctx.font = `italic 500 16px ${SHARE_FONT_CLAIM}`; ctx.fillStyle = sh.inkBody;
    ctx.fillText(canvasTruncateText(ctx, `“${match.notes.trim()}”`, innerW - 48), padX + 24, ny + 26);
    ctx.restore();
  }

  drawEditorialBrandFooter(ctx, W, footerY, `Traitors on Board · ${dStr}`, sh.isDark, false);
  return canvas;
}

// =========================================================================
// 1L. FLIPTOONS — MODO ESTUDIO MODULAR (ATLAS RECORTABLE 2K: assets/fliptoons/estudio-atlas.webp)
//     · Ensambla dinámicamente Cabecera + Director Ganador + 1 a 6 fichas de
//       Director (sin huecos muertos ni estiramientos) + Barra de Producción.
//     · Modo Editorial intacto y unificado en buildEditorialMatchCardCanvas().
// =========================================================================

const FLIPTOONS_ATLAS_RECTS = {
  header: [0.0146, 0.0094, 0.9708, 0.2371], // 1398 x 403
  winner: [0.0681, 0.2582, 0.8639, 0.2382], // 1244 x 405
  dirs: [
    { box: [0.0326, 0.5082, 0.2931, 0.2306], col: '#1F868B', name: 'Gallo Héroe'   }, // #1 Teal
    { box: [0.3535, 0.5082, 0.2931, 0.2306], col: '#BE652A', name: 'Cabra Rebelde' }, // #2 Naranja
    { box: [0.6743, 0.5082, 0.2931, 0.2306], col: '#BA424B', name: 'Tigre Chef'    }, // #3 Carmesí
    { box: [0.0326, 0.7529, 0.2931, 0.2306], col: '#6B8040', name: 'Cocodrilo'     }, // #4 Oliva
    { box: [0.3535, 0.7529, 0.2931, 0.2306], col: '#C7586D', name: 'Conejo Estelar'}, // #5 Rosa
    { box: [0.6743, 0.7529, 0.2931, 0.2306], col: '#4E7690', name: 'Gato Cantante' }, // #6 Acero
  ],
};

function drawFliptoonsAtlasPiece(ctx, atlasImg, normRect, dx, dy, dw, dh, { shadow = false } = {}) {
  if (!atlasImg || !normRect) return;
  const iw = atlasImg.naturalWidth || atlasImg.width;
  const ih = atlasImg.naturalHeight || atlasImg.height;
  const [nx, ny, nw, nh] = normRect;
  ctx.save();
  if (shadow) {
    ctx.shadowColor = 'rgba(42,28,18,0.13)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
  }
  canvasSafeDrawImageCrop(ctx, atlasImg, nx * iw, ny * ih, nw * iw, nh * ih, dx, dy, dw, dh);
  ctx.restore();
}

function drawFliptoonsMiniClapperIcon(ctx, cx, cy, sz = 18) {
  const w = sz, h = sz * 0.84;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#2B211A';
  canvasRoundRect(ctx, -w / 2, -h * 0.25, w, h * 0.75, 2.5); ctx.fill();
  ctx.save();
  ctx.translate(-w / 2, -h * 0.25);
  ctx.rotate(-0.18);
  canvasRoundRect(ctx, 0, -h * 0.34, w, h * 0.32, 1.8); ctx.fill();
  ctx.fillStyle = '#FAF0E4';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(2.5 + i * 5.2, -h * 0.32);
    ctx.lineTo(5.0 + i * 5.2, -h * 0.32);
    ctx.lineTo(3.6 + i * 5.2, -h * 0.04);
    ctx.lineTo(1.1 + i * 5.2, -h * 0.04);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = '#FAF0E4';
  ctx.fillRect(-w * 0.34, h * 0.06, w * 0.68, 1.6);
  ctx.fillRect(-w * 0.34, h * 0.26, w * 0.44, 1.6);
  ctx.restore();
}

function drawFliptoonsMiniFilmIcon(ctx, cx, cy, sz = 17) {
  const w = sz, h = sz * 0.76;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#2B211A';
  canvasRoundRect(ctx, -w / 2, -h / 2, w, h, 2.5); ctx.fill();
  ctx.fillStyle = '#FAF0E4';
  [-w * 0.33, 0, w * 0.33].forEach((px) => {
    ctx.fillRect(px - 1.4, -h * 0.38, 2.8, 2.2);
    ctx.fillRect(px - 1.4, h * 0.20, 2.8, 2.2);
  });
  ctx.beginPath();
  ctx.moveTo(-2.2, -2.8); ctx.lineTo(3.8, 0); ctx.lineTo(-2.2, 2.8); ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFliptoonsMiniClockIcon(ctx, cx, cy, sz = 17) {
  const r = sz * 0.44;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = '#2B211A'; ctx.lineWidth = 1.9;
  ctx.beginPath(); ctx.arc(0, 1, r, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-3, -r - 1.5); ctx.lineTo(3, -r - 1.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 1); ctx.lineTo(0, -r * 0.45); ctx.moveTo(0, 1); ctx.lineTo(r * 0.48, 2.6); ctx.stroke();
  ctx.restore();
}

function drawFliptoonsMiniTrophyIcon(ctx, cx, cy, sz = 17, col = '#2B211A') {
  const s = sz * 0.5;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = col;
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-s * 0.65, -s * 0.72); ctx.lineTo(s * 0.65, -s * 0.72);
  ctx.lineTo(s * 0.46, s * 0.14);
  ctx.quadraticCurveTo(0, s * 0.45, -s * 0.46, s * 0.14);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, s * 0.25); ctx.lineTo(0, s * 0.72);
  ctx.moveTo(-s * 0.48, s * 0.76); ctx.lineTo(s * 0.48, s * 0.76);
  ctx.stroke();
  ctx.restore();
}

function buildFliptoonsDynamicFilmSubtitle(match, winner, players) {
  const rawNote = String(match?.notes || '').trim();
  if (rawNote) return rawNote;
  const wSc = Number(winner?.score);
  const scores = players.map((p) => Number(p.score)).filter((v) => !isNaN(v)).sort((a, b) => b - a);
  const diff = scores.length >= 2 ? (scores[0] - scores[1]) : 0;
  if (players.length <= 1) return wSc >= 30 ? 'Estreno Solitario 30+' : 'Estudio en Solitario';
  if (!isNaN(wSc) && wSc >= 40) return 'Superproducción de Oro';
  if (!isNaN(wSc) && wSc >= 30) return 'Favorito de los Críticos';
  if (diff >= 10) return `Taquillazo (+${diff} pts)`;
  if (diff > 0 && diff <= 3) return `Final de Infarto (+${diff})`;
  return 'Estreno de Gala';
}

function buildFliptoonsStudioCanvas(match, iconWhiteImg = null, theme = 'dark', assets = null) {
  const atlasImg = assets?.baseImg || null;
  const players = Array.isArray(match.players) ? [...match.players] : [];
  const perf = computeMatchPerformanceGrades(match);
  players.sort((a, b) => (b.winner ? 1 : 0) - (a.winner ? 1 : 0) || (Number(b.score) || 0) - (Number(a.score) || 0));
  const winner = players[0] || { name: 'Director', score: '', winner: true };
  const winners = players.filter((p) => p.winner);
  const isTie = winners.length > 1;
  const isSolo = players.length <= 1;
  const nP = Math.max(1, Math.min(6, players.length));
  const visPlayers = players.slice(0, 6);
  const wScNum = winner.score !== null && winner.score !== undefined && winner.score !== '' ? Number(winner.score) : NaN;
  const hasWinSc = !isNaN(wScNum);
  const hitCritics = hasWinSc && wScNum >= 30;
  const dStr = formatDisplayDate(match.date, match.createdAtMs).toUpperCase();

  // Geometría modular adaptable a 1, 2, 3, 4, 5 ó 6 directores (sin espacios muertos ni recortes!)
  const W = 1080;
  const hdrX = 46, hdrY = 34, hdrW = 988, hdrH = 285;
  const winX = 60, winY = hdrY + hdrH + 20, winW = 960, winH = 313;
  const gridTop = winY + winH + 24;

  let cardW = 468, cardH = 435, gapX = 24, gapY = 20, cols = 2;
  if (nP === 1) {
    cardW = 440; cardH = 409; cols = 1;
  } else if (nP === 2) {
    cardW = 468; cardH = 435; gapX = 24; cols = 2;
  } else if (nP === 3) {
    cardW = 308; cardH = 286; gapX = 18; cols = 3;
  } else if (nP === 4) {
    cardW = 436; cardH = 405; gapX = 24; gapY = 20; cols = 2;
  } else {
    cardW = 308; cardH = 286; gapX = 18; gapY = 18; cols = 3;
  }
  const rows = Math.ceil(nP / cols);
  const gridH = rows * cardH + (rows - 1) * gapY;

  const barTop = gridTop + gridH + 26;
  const barH = 62;
  const H = barTop + barH + 46;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  // 1) Fondo papel crema estudio vintage (#FAF0E4 — coincide al píxel con el atlas!)
  ctx.fillStyle = '#FAF0E4';
  ctx.fillRect(0, 0, W, H);
  drawEditorialPaperGrain(ctx, 0, 0, W, H, false);

  // Doble marco editorial retro alrededor de toda la lámina ensamblada
  ctx.save();
  canvasRoundRect(ctx, 18, 18, W - 36, H - 36, 18);
  ctx.strokeStyle = 'rgba(43,33,26,0.22)'; ctx.lineWidth = 2.0; ctx.stroke();
  canvasRoundRect(ctx, 25, 25, W - 50, H - 50, 13);
  ctx.strokeStyle = 'rgba(186,66,75,0.20)'; ctx.lineWidth = 1.0; ctx.stroke();
  ctx.restore();

  // 2) MÓDULO 1 — CABECERA FLIPTOONS + CINTA DE PRODUCCIÓN
  if (atlasImg) {
    drawFliptoonsAtlasPiece(ctx, atlasImg, FLIPTOONS_ATLAS_RECTS.header, hdrX, hdrY, hdrW, hdrH, { shadow: false });
  } else {
    canvasRoundRect(ctx, hdrX, hdrY, hdrW, hdrH, 16);
    ctx.fillStyle = '#F5E4C8'; ctx.fill();
    ctx.font = `800 58px ${SHARE_FONT_COMIC}`; ctx.fillStyle = '#BA424B'; ctx.textAlign = 'center';
    ctx.fillText('FLIPTOONS', W / 2, hdrY + 135);
  }
  // Texto limpio dentro de la cinta blanca inferior de la cabecera
  const modeTxt = isSolo ? 'SOLITARIO' : `${nP} DIRECTORES`;
  const durTxt = match.duration ? `${match.duration} MIN` : '';
  const hdrLine = [dStr, durTxt, modeTxt].filter(Boolean).join('  ·  ');
  ctx.save();
  ctx.font = '800 14.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#2B211A';
  canvasFillTextExactBoxCenter(ctx, canvasTruncateText(ctx, hdrLine, hdrW * 0.47), hdrX + hdrW * 0.500, hdrY + hdrH * 0.800, { ignoreAccentsY: true });
  ctx.restore();

  // 3) MÓDULO 2 — TARJETA DE DIRECTOR GANADOR
  if (atlasImg) {
    drawFliptoonsAtlasPiece(ctx, atlasImg, FLIPTOONS_ATLAS_RECTS.winner, winX, winY, winW, winH, { shadow: true });
  } else {
    canvasRoundRect(ctx, winX, winY, winW, winH, 16);
    ctx.fillStyle = '#F5E4C8'; ctx.fill();
  }
  // 3A) Nombre del ganador centrado en la gran cinta blanca superior
  const champDisp = isTie ? winners.map((w) => w.name).join(' & ') : winner.name;
  ctx.save();
  let cSz = 36;
  const maxChampW = winW * 0.52;
  while (cSz > 18) {
    ctx.font = `700 ${cSz}px ${SHARE_FONT_COMIC}`;
    if (ctx.measureText(champDisp).width <= maxChampW) break;
    cSz -= 1;
  }
  ctx.fillStyle = '#231A15';
  canvasFillTextExactBoxCenter(ctx, champDisp, winX + winW * 0.6696, winY + winH * 0.1309);
  ctx.restore();

  // 3B) Puntos de Fama centrados en la cinta bajo el trofeo dorado
  const vpTxt = hasWinSc ? `${winner.score} PUNTOS DE FAMA` : 'DIRECTOR GANADOR';
  ctx.save();
  let vpSz = 16.5;
  while (vpSz > 11.5) {
    ctx.font = `800 ${vpSz.toFixed(1)}px "IBM Plex Mono", monospace`;
    if (ctx.measureText(vpTxt).width <= winW * 0.29) break;
    vpSz -= 0.5;
  }
  ctx.fillStyle = '#9F2B25';
  canvasFillTextExactBoxCenter(ctx, vpTxt, winX + winW * 0.6773, winY + winH * 0.6531, { ignoreAccentsY: true });

  // 3C) Subtítulo dinámico de gala bajo la cinta de puntos
  const winScores = players.map((p) => Number(p.score)).filter((v) => !isNaN(v)).sort((a, b) => b - a);
  const winDiff = winScores.length >= 2 ? (winScores[0] - winScores[1]) : 0;
  const galaTag = isTie
    ? '★ EMPATE EN LA GALA ★'
    : (hitCritics
        ? '★ FAVORITO DE LOS CRÍTICOS (30+) ★'
        : (winDiff >= 8
            ? `★ TAQUILLAZO (+${winDiff} PTS) ★`
            : (winDiff > 0 ? `★ ESTRENO GANADOR (+${winDiff} PTS) ★` : '★ ESTRENO DE ESTUDIO ★')));
  ctx.font = '800 12.2px "IBM Plex Mono", monospace';
  ctx.fillStyle = hitCritics ? '#B45309' : '#7A5C43';
  canvasFillTextExactBoxCenter(ctx, galaTag, winX + winW * 0.6773, winY + winH * 0.838, { ignoreAccentsY: true });
  ctx.restore();

  // 4) MÓDULO 3 — FICHAS MODULARES DE DIRECTOR (#1 A #6, ADAPTADAS A 1–6 JUGADORES!)
  visPlayers.forEach((pl, idx) => {
    const row = Math.floor(idx / cols);
    const col = idx % cols;
    const itemsInRow = (row === rows - 1 && (nP % cols) !== 0) ? (nP % cols) : cols;
    const rowW = itemsInRow * cardW + (itemsInRow - 1) * gapX;
    const rowStartX = (W - rowW) / 2;
    const cxCard = rowStartX + col * (cardW + gapX);
    const cyCard = gridTop + row * (cardH + gapY);

    const dirMeta = FLIPTOONS_ATLAS_RECTS.dirs[idx % FLIPTOONS_ATLAS_RECTS.dirs.length];
    const pPerf = perf.byKey[normName(pl.name)] || {};
    const isWin = Boolean(pl.winner);
    const hasSc = pl.score !== null && pl.score !== undefined && pl.score !== '';

    if (atlasImg) {
      drawFliptoonsAtlasPiece(ctx, atlasImg, dirMeta.box, cxCard, cyCard, cardW, cardH, { shadow: true });
    } else {
      canvasRoundRect(ctx, cxCard, cyCard, cardW, cardH, 16);
      ctx.fillStyle = dirMeta.col; ctx.fill();
    }

    // Coordenadas exactas del cajón crema limpio inferior de la tarjeta
    const npX = cxCard + cardW * 0.055;
    const npW = cardW * 0.89;
    const npTop = cyCard + cardH * 0.642;
    const npH = cardH * 0.316;
    const npCx = cxCard + cardW / 2;

    // Nombre del director (mitad superior del cajón crema)
    const isCompactCard = cardW < 340;
    ctx.save();
    let nSz = isCompactCard ? 23 : 30;
    while (nSz > 14) {
      ctx.font = `700 ${nSz}px ${SHARE_FONT_COMIC}`;
      if (ctx.measureText(pl.name).width <= npW - 18) break;
      nSz -= 1;
    }
    ctx.fillStyle = '#231A15';
    canvasFillTextExactBoxCenter(ctx, pl.name, npCx, npTop + npH * 0.30);

    // Línea divisoria cálida fina
    ctx.strokeStyle = 'rgba(43,33,26,0.16)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(npX + 10, npTop + npH * 0.56);
    ctx.lineTo(npX + npW - 10, npTop + npH * 0.56);
    ctx.stroke();

    // Fila inferior: Puntuación grande + insignia limpia (★ Ganador / margen)
    const scoreY = npTop + npH * 0.785;
    const scLabel = hasSc ? `${pl.score} pts` : '—';
    const badgeTxt = isWin
      ? (Number(pl.score) >= 30 ? '★ 30+' : '★ Ganador')
      : (pPerf.marginTxt ? String(pPerf.marginTxt).replace(/\s*pts$/i, '') : `#${pl.rank || idx + 1}`);

    const scSz = isCompactCard ? 21 : 27;
    ctx.font = `800 ${scSz}px "IBM Plex Mono", monospace`;
    const scW = ctx.measureText(scLabel).width;
    ctx.font = `800 ${isCompactCard ? 10.5 : 12.5}px "IBM Plex Mono", monospace`;
    const bgW = Math.ceil(ctx.measureText(badgeTxt).width) + (isCompactCard ? 14 : 18);
    const bgH = isCompactCard ? 21 : 25;
    const gapB = isCompactCard ? 10 : 14;
    const groupW = scW + gapB + bgW;
    const startX = npCx - groupW / 2;

    // Puntuación en el color propio del personaje/ficha
    ctx.font = `800 ${scSz}px "IBM Plex Mono", monospace`;
    ctx.fillStyle = dirMeta.col;
    ctx.textAlign = 'left';
    canvasFillTextOpticalCenter(ctx, scLabel, startX, scoreY);

    // Pastilla compacta de estado/margen a la derecha del puntaje
    const pillX = startX + scW + gapB;
    const pillY = scoreY - bgH / 2;
    canvasRoundRect(ctx, pillX, pillY, bgW, bgH, 6);
    ctx.fillStyle = isWin ? dirMeta.col : 'rgba(43,33,26,0.09)';
    ctx.fill();
    ctx.font = `800 ${isCompactCard ? 10.5 : 12.5}px "IBM Plex Mono", monospace`;
    ctx.fillStyle = isWin ? '#FFFFFF' : '#5E4D42';
    canvasFillTextExactBoxCenter(ctx, badgeTxt, pillX + bgW / 2, scoreY, { ignoreAccentsY: true });
    ctx.restore();
  });

  // 5) MÓDULO 4 — BARRA INFERIOR DE RESUMEN DE PRODUCCIÓN (ESTILO ORIGINAL EN ALTA NITIDEZ!)
  const barX = 60, barW = 960, barMidY = barTop + barH / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(42,28,18,0.10)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
  canvasRoundRect(ctx, barX, barTop, barW, barH, 10);
  ctx.fillStyle = '#FFFDF7'; ctx.fill();
  ctx.restore();
  canvasRoundRect(ctx, barX, barTop, barW, barH, 10);
  ctx.strokeStyle = '#2B211A'; ctx.lineWidth = 2.0; ctx.stroke();

  // 4 bloques proporcionados: PELÍCULA (38%) | DIRECTORES (20%) | SESIÓN (21%) | GALA/CRÍTICOS (21%)
  const div1 = barX + 372;
  const div2 = barX + 566;
  const div3 = barX + 762;
  ctx.save();
  ctx.strokeStyle = 'rgba(43,33,26,0.28)'; ctx.lineWidth = 1.4;
  [div1, div2, div3].forEach((dx) => {
    ctx.beginPath(); ctx.moveTo(dx, barTop + 14); ctx.lineTo(dx, barTop + barH - 14); ctx.stroke();
  });
  ctx.restore();

  // Bloque 1: Claqueta + PELÍCULA
  drawFliptoonsMiniClapperIcon(ctx, barX + 26, barMidY, 19);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.font = '800 11.5px "IBM Plex Mono", monospace'; ctx.fillStyle = '#7A6758';
  canvasFillTextOpticalCenter(ctx, 'PELÍCULA:', barX + 44, barMidY - 8.5);
  ctx.font = `700 15px ${SHARE_FONT_COMIC}`; ctx.fillStyle = '#231A15';
  const filmTxt = buildFliptoonsDynamicFilmSubtitle(match, winner, players);
  canvasFillTextOpticalCenter(ctx, canvasTruncateText(ctx, filmTxt, div1 - (barX + 54)), barX + 44, barMidY + 9.5);
  ctx.restore();

  // Bloque 2: Fotograma + DIRECTORES
  drawFliptoonsMiniFilmIcon(ctx, div1 + 24, barMidY, 18);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.font = '800 11px "IBM Plex Mono", monospace'; ctx.fillStyle = '#7A6758';
  canvasFillTextOpticalCenter(ctx, 'DIRECTORES', div1 + 42, barMidY - 8.5);
  ctx.font = '800 16px "IBM Plex Mono", monospace'; ctx.fillStyle = '#231A15';
  canvasFillTextOpticalCenter(ctx, `${nP} ${nP === 1 ? 'en estudio' : 'en mesa'}`, div1 + 42, barMidY + 9.5);
  ctx.restore();

  // Bloque 3: Cronómetro + SESIÓN
  drawFliptoonsMiniClockIcon(ctx, div2 + 24, barMidY, 18);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.font = '800 11px "IBM Plex Mono", monospace'; ctx.fillStyle = '#7A6758';
  canvasFillTextOpticalCenter(ctx, 'SESIÓN', div2 + 42, barMidY - 8.5);
  ctx.font = '800 16px "IBM Plex Mono", monospace'; ctx.fillStyle = '#231A15';
  canvasFillTextOpticalCenter(ctx, match.duration ? `${match.duration} MIN` : dStr, div2 + 42, barMidY + 9.5);
  ctx.restore();

  // Bloque 4: Trofeo + CRÍTICOS 30+ o GALA FINAL
  drawFliptoonsMiniTrophyIcon(ctx, div3 + 24, barMidY, 18, hitCritics ? '#BA424B' : '#2B211A');
  ctx.save();
  ctx.textAlign = 'left';
  ctx.font = '800 11px "IBM Plex Mono", monospace'; ctx.fillStyle = hitCritics ? '#BA424B' : '#7A6758';
  canvasFillTextOpticalCenter(ctx, hitCritics ? 'CRÍTICOS' : 'ESTUDIO', div3 + 42, barMidY - 8.5);
  ctx.font = '800 15px "IBM Plex Mono", monospace'; ctx.fillStyle = hitCritics ? '#9F2B25' : '#231A15';
  canvasFillTextOpticalCenter(ctx, hitCritics ? '★ 30+ FAMA' : 'GALA FINAL', div3 + 42, barMidY + 9.5);
  ctx.restore();

  // Sello minimalista inferior
  canvasDrawBrandHex(ctx, W - 46, H - 26, 12, true);
  ctx.save();
  ctx.font = '700 10.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(43,33,26,0.42)';
  ctx.textAlign = 'left';
  canvasFillTextOpticalCenter(ctx, `FLIPTOONS · ESTUDIO DE ANIMACIÓN · ${dStr}`, 44, H - 26);
  ctx.restore();

  return canvas;
}

function buildMatchCardCanvas(match, iconImg = null, theme = 'dark', style = 'editorial', coopAssets = null) {
  // Modo Editorial unificado: TODOS los juegos comparten exactamente el mismo diseño editorial limpio (claro/oscuro)
  if (style === 'editorial') {
    return buildEditorialMatchCardCanvas(match, iconImg, theme);
  }
  // Modo Temático (style === 'classic'): cada juego mantiene su diseño característico único!
  const _gThemed = getGameById(match.gameId);
  if (_gThemed?.extraType === 'the_crew') return buildTheCrewArchiveCanvas(match, iconImg, theme, coopAssets);
  if (_gThemed?.extraType === 'pandemic') return buildPandemicNewspaperCanvas(match, iconImg, theme, coopAssets);
  if (_gThemed?.extraType === 'sky_team') return buildSkyTeamBoardingPassCanvas(match, iconImg, theme, coopAssets);
  const _duelKind = getThemedDuelKind(_gThemed);
  if (_duelKind === 'claim') return buildClaimDecreeCanvas(match, iconImg, theme, coopAssets);
  if (_duelKind === 'splendor_duel') return buildSplendorDuelGuildCanvas(match, iconImg, theme, coopAssets);
  if (_duelKind === 'lotr_duel') return buildLotrDuelChronicleCanvas(match, iconImg, theme, coopAssets);
  if (_duelKind === 'jaipur') return buildJaipurBazaarCanvas(match, iconImg, theme);
  if (_duelKind === 'azul_duel') return buildAzulDuelTileCanvas(match, iconImg, theme);
  if (_duelKind === 'flamecraft') return buildFlamecraftVillageCanvas(match, iconImg, theme, coopAssets);
  if (_duelKind === 'wyrmspan') return buildWyrmspanCodexCanvas(match, iconImg, theme, coopAssets);
  if (_duelKind === 'demo_crazy') return buildDemoCrazyCongressCanvas(match, iconImg, theme, coopAssets);
  if (_duelKind === 'traitors_on_board') return buildTraitorsMapCanvas(match, iconImg, theme);
  if (_duelKind === 'fliptoons') return buildFliptoonsStudioCanvas(match, iconImg, theme, coopAssets);
  if (_duelKind && COLLECTION_POSTER_REGISTRY[_duelKind]) {
    return buildCollectionThemedCanvas(match, _duelKind, iconImg, theme);
  }
  const pal = getShareThemePalette(theme);
  const g = getGameById(match.gameId);
  const players = (match.players || []).slice(0, 8);
  const hasNote = Boolean((match.notes || '').trim());
  const veladaName = String(match.meta?.veladaName || '').trim();
  const isCoop = getMatchScoringType(match) === 'coop';
  const perf = computeMatchPerformanceGrades(match);

  const winnerBd = (() => {
    if (!Array.isArray(match.meta?.breakdown) || match.meta.breakdown.length === 0) return null;
    const winPl = players.find((p) => p.winner) || players[0];
    const found = match.meta.breakdown.find((b) => normName(b.jugador) === normName(winPl?.name)) || match.meta.breakdown[0];
    if (!found) return null;
    const items = Array.isArray(found.items) && found.items.length > 0
      ? found.items
      : [
          { l: 'Árb', v: found.arboles ?? 0 }, { l: 'Mont', v: found.montanas ?? 0 },
          { l: 'Camp', v: found.campos ?? 0 }, { l: 'Edif', v: found.edificios ?? 0 },
          { l: 'Agua', v: found.agua ?? 0 },   { l: 'Anim', v: found.animales ?? 0 },
          ...(found.espiritu ? [{ l: 'Esp', v: found.espiritu }] : []),
        ];
    const clean = items.filter((it) => Number(it.v) !== 0).slice(0, 6);
    return clean.length > 0 ? { player: found.jugador || winPl?.name || '', items: clean } : null;
  })();

  const W = 1080;
  const rowH = 98;
  const rowGap = 14;
  const rowsEndY = 496 + players.length * (rowH + rowGap);
  let matchContentBottom = players.length > 0 ? (rowsEndY - rowGap) : 464;
  let extraY = rowsEndY;
  if (winnerBd) {
    matchContentBottom = extraY + 4 + 76;
    extraY += 94;
  }
  if (hasNote) {
    matchContentBottom = extraY + 8 + 92;
  }
  const H = matchContentBottom + 124;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  drawCanvasBackground(ctx, W, H, pal, g.color || '#227554', g.color2 || '#D97706');

  // Portada de la partida
  ctx.save();
  canvasRoundRect(ctx, 64, 68, W - 128, 396, 34);
  const heroGrad = ctx.createLinearGradient(64, 68, W - 64, 464);
  heroGrad.addColorStop(0, pal.heroTop);
  heroGrad.addColorStop(1, pal.heroBot);
  ctx.fillStyle = heroGrad;
  ctx.fill();
  ctx.clip();

  const railGrad = ctx.createLinearGradient(64, 68, W - 64, 68);
  railGrad.addColorStop(0, g.color || '#227554');
  railGrad.addColorStop(1, g.color2 || g.color || '#10B981');
  ctx.fillStyle = railGrad;
  ctx.fillRect(64, 68, W - 128, 10);

  const innerGlow = ctx.createRadialGradient(180, 120, 10, 180, 120, 420);
  innerGlow.addColorStop(0, (g.color || '#227554') + (pal.isLight ? '1C' : '3E'));
  innerGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = innerGlow;
  ctx.fillRect(64, 68, W - 128, 396);

  if (iconImg) {
    ctx.save();
    ctx.globalAlpha = pal.watermarkAlpha;
    ctx.translate(W - 160, 290);
    ctx.rotate(-10 * Math.PI / 180);
    ctx.drawImage(iconImg, -140, -140, 280, 280);
    ctx.restore();
  }
  ctx.restore();

  canvasRoundRect(ctx, 64, 68, W - 128, 396, 34);
  ctx.strokeStyle = pal.heroStroke;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Sello de veredicto a la izquierda + fecha/duración a la derecha
  const verdictTxt = veladaName ? `VELADA · ${veladaName.toUpperCase().slice(0, 22)}` : perf.verdict;
  ctx.save();
  ctx.font = '800 18px "IBM Plex Mono", "Space Grotesk", monospace';
  const vW = Math.min(460, Math.ceil(ctx.measureText(verdictTxt).width) + 32);
  canvasRoundRect(ctx, 102, 100, vW, 34, 10);
  if (perf.verdictTone === 'gold' || veladaName) {
    ctx.fillStyle = pal.isLight ? 'rgba(245, 158, 11, 0.14)' : 'rgba(251, 191, 36, 0.18)';
    ctx.strokeStyle = pal.isLight ? 'rgba(217, 119, 6, 0.34)' : 'rgba(252, 211, 77, 0.38)';
    ctx.fill(); ctx.lineWidth = 1.3; ctx.stroke();
    ctx.fillStyle = pal.goldText;
  } else if (perf.verdictTone === 'rose') {
    ctx.fillStyle = pal.roseBg;
    ctx.strokeStyle = pal.isLight ? 'rgba(225, 29, 72, 0.35)' : 'rgba(251, 113, 133, 0.40)';
    ctx.fill(); ctx.lineWidth = 1.3; ctx.stroke();
    ctx.fillStyle = pal.roseText;
  } else if (perf.verdictTone === 'emerald') {
    ctx.fillStyle = pal.emeraldBg;
    ctx.strokeStyle = pal.isLight ? 'rgba(16, 185, 129, 0.36)' : 'rgba(52, 211, 153, 0.42)';
    ctx.fill(); ctx.lineWidth = 1.3; ctx.stroke();
    ctx.fillStyle = pal.emeraldText;
  } else {
    ctx.fillStyle = pal.chipBg;
    ctx.strokeStyle = pal.chipStroke;
    ctx.fill(); ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = pal.inkMuted;
  }
  ctx.fillText(canvasTruncateText(ctx, verdictTxt, vW - 24), 118, 123);
  ctx.restore();

  const metaRight = `${formatDisplayDate(match.date, match.createdAtMs)}${match.duration ? ` · ${match.duration}m` : ''}`;
  ctx.font = '600 21px "IBM Plex Mono", "Manrope", monospace';
  ctx.textAlign = 'right';
  ctx.fillStyle = pal.inkMuted;
  ctx.fillText(metaRight, W - 102, 124);
  ctx.textAlign = 'left';

  let titleX = 102;
  let titleMaxW = W - 204;
  if (iconImg) {
    canvasRoundRect(ctx, 102, 158, 112, 112, 28);
    ctx.fillStyle = (g.color || '#227554') + (pal.isLight ? '1E' : '36');
    ctx.fill();
    ctx.strokeStyle = (g.color || '#227554') + (pal.isLight ? '45' : '66');
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.drawImage(iconImg, 126, 182, 64, 64);
    titleX = 240;
    titleMaxW = W - 348;
  }

  ctx.font = '800 50px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = pal.inkStrong;
  ctx.fillText(canvasTruncateText(ctx, match.gameName, titleMaxW), titleX, 208);

  ctx.font = '600 23px "Manrope", sans-serif';
  ctx.fillStyle = pal.inkMuted;
  const subLine = match.extraLabel || g.tagline || 'Partida en mesa';
  ctx.fillText(canvasTruncateText(ctx, subLine, titleMaxW), titleX, 252);

  // Caja Campeón en Mesa / Resultado Equipo
  const winBoxY = 304;
  canvasRoundRect(ctx, 102, winBoxY, W - 204, 124, 26);
  ctx.fillStyle = pal.winBoxBg;
  ctx.fill();
  ctx.strokeStyle = pal.winBoxStroke;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  const winPlayers = players.filter((p) => p.winner);
  let wTextX = 136;
  if (!isCoop && winPlayers.length > 0) {
    const wProf = getPlayerProfile(winPlayers[0].name);
    ctx.beginPath();
    ctx.arc(162, winBoxY + 62, 32, 0, Math.PI * 2);
    ctx.fillStyle = wProf.color;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = pal.isLight ? '#F59E0B' : 'rgba(251, 191, 36, 0.72)';
    ctx.stroke();
    ctx.font = '800 24px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(wProf.initials, 162, winBoxY + 70);
    ctx.textAlign = 'left';
    wTextX = 216;
  }

  ctx.font = '800 17px "IBM Plex Mono", "Space Grotesk", monospace';
  ctx.fillStyle = pal.goldText;
  ctx.fillText(isCoop ? 'RESULTADO DEL EQUIPO' : 'CAMPEÓN EN MESA', wTextX, winBoxY + 41);

  const heroWinName = canvasTruncateText(ctx, match.winnerLabel || '—', W - wTextX - 350);
  ctx.font = '800 38px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = pal.inkStrong;
  ctx.fillText(heroWinName, wTextX, winBoxY + 94);
  if (!isCoop && winPlayers.length > 0) {
    const nmW = ctx.measureText(heroWinName).width;
    canvasDrawCrown(ctx, wTextX + nmW + 12, winBoxY + 64, 28, pal.crownColor);
  }

  if (match.topScore !== null && match.topScore !== undefined && match.topScore !== '') {
    ctx.textAlign = 'right';
    ctx.font = '800 44px "Space Grotesk", sans-serif';
    ctx.fillStyle = pal.goldStrong;
    ctx.fillText(`${match.topScore} pts`, W - 134, winBoxY + 78);
    ctx.textAlign = 'left';
  } else if (match.meta?.winType) {
    ctx.textAlign = 'right';
    ctx.font = '700 24px "Manrope", sans-serif';
    ctx.fillStyle = pal.inkBody;
    ctx.fillText(canvasTruncateText(ctx, String(match.meta.winType), 260), W - 134, winBoxY + 74);
    ctx.textAlign = 'left';
  } else if (isCoop) {
    canvasDrawSwissGrade(ctx, W - 134, winBoxY + 62, perf.teamGrade, {
      fontSize: 32,
      barH: 34,
      barW: 4.5,
      isLight: pal.isLight,
    });
  }

  // Filas de jugadores (Corona a la derecha del nombre + barra proporcional + margen real + Nota S+..F)
  let curY = 496;
  players.forEach((p, idx) => {
    const prof = getPlayerProfile(p.name);
    const pKey = normName(p.name);
    const pPerf = perf.byKey[pKey] || { grade: 'B', marginTxt: '', barPct: 0.5 };

    canvasRoundRect(ctx, 64, curY, W - 128, rowH, 24);
    ctx.fillStyle = p.winner ? pal.rowWinBg : pal.rowBg;
    ctx.fill();
    ctx.strokeStyle = p.winner ? pal.rowWinStroke : pal.rowStroke;
    ctx.lineWidth = p.winner ? 1.8 : 1.4;
    ctx.stroke();

    // Riel de color del jugador
    canvasRoundRect(ctx, 64, curY + 16, 7, rowH - 32, 4);
    ctx.fillStyle = prof.color;
    ctx.fill();

    // Avatar alineado en columna fija
    ctx.beginPath();
    ctx.arc(118, curY + rowH / 2, 25, 0, Math.PI * 2);
    ctx.fillStyle = prof.color;
    ctx.fill();
    ctx.font = '800 19px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(prof.initials, 118, curY + rowH / 2 + 7);
    ctx.textAlign = 'left';

    // Nombre alineado perfectamente + Corona a la DERECHA del nombre (Tommy 👑)
    const nameX = 162;
    const rawName = p.tag ? `${p.name} · ${p.tag}` : p.name;
    ctx.font = '800 28px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = pal.inkStrong;
    const truncName = canvasTruncateText(ctx, rawName, p.winner ? 350 : 388);
    ctx.fillText(truncName, nameX, curY + 45);
    if (p.winner && !isCoop) {
      const nameW = ctx.measureText(truncName).width;
      canvasDrawCrown(ctx, nameX + nameW + 10, curY + 21, 24, pal.crownColor);
    }

    // Barra visual proporcional al rendimiento de esta partida (segmentada en gris neutro si está en negativo)
    canvasDrawPlayerScoreBar(ctx, nameX, curY + 62, 330, 9, {
      barPct: pPerf.barPct,
      isNegative: Boolean(pPerf.isNegative),
      playerColor: prof.color,
      pal,
    });

    // Zona derecha unificada (Estilo 3): [ Puntos + margen discreto debajo ]   [ Nota S⁺..F | ]
    const gradeRightX = W - 92;
    canvasDrawSwissGrade(ctx, gradeRightX, curY + rowH / 2, pPerf.grade, {
      fontSize: 29,
      barH: 30,
      barW: 4,
      isLight: pal.isLight,
    });

    const scoreRightX = gradeRightX - 70;
    const hasScore = p.score !== null && p.score !== undefined && p.score !== '';
    if (hasScore) {
      const shortMargin = pPerf.marginTxt ? String(pPerf.marginTxt).replace(/\s*pts$/i, '') : '';
      ctx.textAlign = 'right';
      if (shortMargin) {
        ctx.font = p.winner ? '800 34px "Space Grotesk", sans-serif' : '700 31px "Space Grotesk", sans-serif';
        ctx.fillStyle = p.winner ? pal.emeraldText : pal.inkStrong;
        ctx.fillText(`${p.score}`, scoreRightX, curY + 46);

        ctx.font = '600 16px "IBM Plex Mono", monospace';
        ctx.fillStyle = p.winner ? pal.emeraldText : (pPerf.grade === 'F' ? pal.roseText : pal.inkDim);
        ctx.save();
        ctx.globalAlpha = p.winner ? 0.88 : 0.82;
        ctx.fillText(shortMargin, scoreRightX, curY + 72);
        ctx.restore();
      } else {
        ctx.font = p.winner ? '800 34px "Space Grotesk", sans-serif' : '700 31px "Space Grotesk", sans-serif';
        ctx.fillStyle = p.winner ? pal.emeraldText : pal.inkStrong;
        ctx.fillText(`${p.score} pts`, scoreRightX, curY + rowH / 2 + 11);
      }
      ctx.textAlign = 'left';
    } else if (pPerf.marginTxt) {
      ctx.textAlign = 'right';
      ctx.font = '700 18px "IBM Plex Mono", monospace';
      ctx.fillStyle = p.winner ? pal.emeraldText : (pPerf.grade === 'F' ? pal.roseText : pal.inkMuted);
      ctx.fillText(canvasTruncateText(ctx, pPerf.marginTxt, 190), scoreRightX, curY + rowH / 2 + 6);
      ctx.textAlign = 'left';
    }

    curY += (rowH + rowGap);
  });

  if (winnerBd) {
    curY += 4;
    canvasRoundRect(ctx, 64, curY, W - 128, 76, 20);
    ctx.fillStyle = pal.cardBgAlt;
    ctx.fill();
    ctx.strokeStyle = pal.cardStroke;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    const bdLine = winnerBd.items.map((it) => `${it.l}: ${it.v}`).join('   ·   ');
    ctx.font = '700 21px "IBM Plex Mono", "Manrope", monospace';
    ctx.fillStyle = pal.goldText;
    ctx.textAlign = 'center';
    ctx.fillText(canvasTruncateText(ctx, bdLine, W - 180), W / 2, curY + 46);
    ctx.textAlign = 'left';
    curY += 90;
  }

  if (hasNote) {
    curY += 8;
    canvasRoundRect(ctx, 64, curY, W - 128, 92, 22);
    ctx.fillStyle = pal.cardBgAlt;
    ctx.fill();
    ctx.strokeStyle = pal.cardStroke;
    ctx.lineWidth = 1.3;
    ctx.stroke();
    canvasRoundRect(ctx, 64, curY + 18, 6, 56, 3);
    ctx.fillStyle = '#10B981';
    ctx.fill();
    ctx.font = 'italic 500 23px "Manrope", sans-serif';
    ctx.fillStyle = pal.inkBody;
    ctx.fillText(canvasTruncateText(ctx, `"${match.notes.trim()}"`, W - 180), 96, curY + 55);
    curY += 110;
  }

  drawCenteredBrandFooter(ctx, W, H, pal, matchContentBottom);

  return canvas;
}


// =========================================================================
// 1B. TARJETA DE PARTIDA — MODO EDITORIAL (CLARO REVISTA / OSCURO TELEMETRÍA)
// =========================================================================
function buildEditorialMatchCardCanvas(match, iconImg = null, theme = 'dark') {
  const isDark = theme !== 'light';
  const g = getGameById(match.gameId);
  const gCol = g.color || '#227554';
  const gCol2 = g.color2 || gCol;
  const players = (match.players || []).slice(0, 8);
  const hasNote = Boolean((match.notes || '').trim());
  const veladaName = String(match.meta?.veladaName || '').trim();
  const scoringType = getMatchScoringType(match);
  const isCoop = scoringType === 'coop';
  const isPointsGame = scoringType === 'points';
  const perf = computeMatchPerformanceGrades(match);

  const winnerBd = (() => {
    if (!Array.isArray(match.meta?.breakdown) || match.meta.breakdown.length === 0) return null;
    const winPl = players.find((p) => p.winner) || players[0];
    const found = match.meta.breakdown.find((b) => normName(b.jugador) === normName(winPl?.name)) || match.meta.breakdown[0];
    if (!found) return null;
    const items = Array.isArray(found.items) && found.items.length > 0
      ? found.items
      : [
          { l: 'Árb', v: found.arboles ?? 0 }, { l: 'Mont', v: found.montanas ?? 0 },
          { l: 'Camp', v: found.campos ?? 0 }, { l: 'Edif', v: found.edificios ?? 0 },
          { l: 'Agua', v: found.agua ?? 0 },   { l: 'Anim', v: found.animales ?? 0 },
          ...(found.espiritu ? [{ l: 'Esp', v: found.espiritu }] : []),
        ];
    const clean = items.filter((it) => Number(it.v) !== 0).slice(0, 6);
    return clean.length > 0 ? { player: found.jugador || winPl?.name || '', items: clean } : null;
  })();

  const W = 1080;
  const padX = 64;
  const innerW = W - padX * 2;
  const mastheadH = 338;
  const bodyTop = mastheadH + 34;
  const secHdrH = 30;
  const rowH = 74;
  const rowsStartY = bodyTop + secHdrH;
  let curEnd = rowsStartY + players.length * rowH;
  if (winnerBd) curEnd += 62;
  if (hasNote) curEnd += 68;
  const footerY = curEnd + 46;
  const H = footerY + 42;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  const inkStrong = isDark ? '#F8FAFC' : '#141716';
  const inkBody = isDark ? '#CBD5E1' : '#27302E';
  const inkMuted = isDark ? '#94A3B8' : '#6B7280';
  const inkDim = isDark ? '#64748B' : '#9CA3AF';
  const ruleStrong = isDark ? 'rgba(255,255,255,0.22)' : '#141716';
  const ruleLight = isDark ? 'rgba(255,255,255,0.09)' : 'rgba(20,23,22,0.12)';
  const emText = isDark ? '#34D399' : '#047857';
  const rsText = isDark ? '#FB7185' : '#BE123C';
  const gdText = isDark ? '#FDE68A' : '#B45309';

  ctx.fillStyle = isDark ? '#080C0E' : '#F4F1EA';
  ctx.fillRect(0, 0, W, H);
  drawEditorialPaperGrain(ctx, 0, 0, W, H, isDark);

  // Cabecera a sangre
  ctx.save();
  if (isDark) {
    const rail = ctx.createLinearGradient(0, 0, W, 0);
    rail.addColorStop(0, gCol);
    rail.addColorStop(1, '#FBBF24');
    ctx.fillStyle = rail;
    ctx.fillRect(0, 0, W, 6);
    const gl = ctx.createRadialGradient(W * 0.14, 70, 10, W * 0.14, 70, 500);
    gl.addColorStop(0, gCol + '28');
    gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gl;
    ctx.fillRect(0, 0, W, mastheadH);
  } else {
    const mh = ctx.createLinearGradient(0, 0, W, mastheadH);
    mh.addColorStop(0, '#0C1317');
    mh.addColorStop(0.55, '#121B1F');
    mh.addColorStop(1, '#0B1012');
    ctx.fillStyle = mh;
    ctx.fillRect(0, 0, W, mastheadH);
    const gl = ctx.createRadialGradient(W * 0.14, 50, 10, W * 0.14, 50, 500);
    gl.addColorStop(0, gCol + '40');
    gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gl;
    ctx.fillRect(0, 0, W, mastheadH);
    drawEditorialPaperGrain(ctx, 0, 0, W, mastheadH, true);
    ctx.fillStyle = gCol;
    ctx.fillRect(0, mastheadH - 4, W, 4);
  }
  ctx.restore();

  // Top bar
  const verdictTxt = veladaName ? `VELADA · ${veladaName.toUpperCase().slice(0, 24)}` : perf.verdict;
  ctx.save();
  ctx.font = '800 13.5px "IBM Plex Mono", monospace';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = perf.verdictTone === 'rose' ? '#FDA4AF' : (perf.verdictTone === 'emerald' ? '#6EE7B7' : '#FDE68A');
  ctx.fillText(verdictTxt, padX, 48);

  const metaRight = `${formatDisplayDate(match.date, match.createdAtMs)}${match.duration ? ` · ${match.duration}M` : ''}`.toUpperCase();
  ctx.textAlign = 'right';
  ctx.font = '600 13.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.48)';
  ctx.fillText(metaRight, W - padX, 48);
  ctx.restore();

  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(padX, 72, innerW, 1);

  // Icono + Título
  let titleX = padX;
  if (iconImg) {
    canvasRoundRect(ctx, padX, 96, 78, 78, 20);
    const ig = ctx.createLinearGradient(padX, 96, padX + 78, 174);
    ig.addColorStop(0, gCol);
    ig.addColorStop(1, gCol2);
    ctx.fillStyle = ig;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.drawImage(iconImg, padX + 15, 111, 48, 48);
    titleX = padX + 98;
  }

  ctx.save();
  ctx.font = '800 52px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(canvasTruncateText(ctx, match.gameName, W - padX - titleX), titleX, 144);
  ctx.font = '700 14.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.52)';
  const subLine = (match.extraLabel || g.tagline || 'Partida en mesa').toUpperCase();
  ctx.fillText(canvasTruncateText(ctx, subLine, W - padX - titleX), titleX, 170);
  ctx.restore();

  // Franja Campeón / Resultado Equipo
  const winY = 204;
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(padX, winY, innerW, 1);

  ctx.save();
  ctx.font = '800 12.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#FDE68A';
  ctx.fillText(isCoop ? 'RESULTADO DEL EQUIPO' : 'CAMPEÓN EN MESA', padX, winY + 34);

  const heroWinName = canvasTruncateText(ctx, match.winnerLabel || '—', innerW - 260);
  ctx.font = '800 44px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(heroWinName, padX, winY + 88);
  if (!isCoop && players.some((p) => p.winner)) {
    const nw = ctx.measureText(heroWinName).width;
    canvasDrawRoundedStar(ctx, padX + nw + 22, canvasGetTextVisualMidY(ctx, winY + 88, 'H', -15), 20, '#FBBF24');
  }

  if (match.topScore !== null && match.topScore !== undefined && match.topScore !== '') {
    ctx.textAlign = 'right';
    ctx.font = '800 48px "Space Grotesk", "IBM Plex Mono", sans-serif';
    ctx.fillStyle = '#FDE68A';
    ctx.fillText(`${match.topScore}`, W - padX - 46, winY + 86);
    ctx.font = '600 16px "IBM Plex Mono", monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillText('pts', W - padX, winY + 84);
  } else if (match.meta?.winType) {
    ctx.textAlign = 'right';
    ctx.font = '700 22px "IBM Plex Mono", "Manrope", monospace';
    ctx.fillStyle = '#FDE68A';
    ctx.fillText(canvasTruncateText(ctx, String(match.meta.winType), 270), W - padX, winY + 84);
  } else if (isCoop) {
    canvasDrawSwissGrade(ctx, W - padX, winY + 66, perf.teamGrade, { fontSize: 32, barH: 34, barW: 4.5, isLight: false });
  }
  ctx.restore();

  // Tabla de jugadores
  ctx.save();
  ctx.font = '800 12.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  ctx.fillText('CLASIFICACIÓN EN MESA', padX, bodyTop + 12);
  ctx.textAlign = 'right';
  ctx.fillStyle = inkDim;
  ctx.fillText('NOTA · S⁺–F', W - padX, bodyTop + 12);
  ctx.restore();

  ctx.fillStyle = ruleStrong;
  ctx.fillRect(padX, rowsStartY - 2, innerW, 2);

  let cy = rowsStartY;
  players.forEach((p, idx) => {
    const pCol = isDark ? getPlayerColorOnDark(p.name) : getPlayerColor(p.name);
    const pPerf = perf.byKey[normName(p.name)] || { grade: 'B', marginTxt: '', barPct: 0.5 };
    const rowMid = cy + rowH / 2;

    if (p.winner && !isCoop) {
      ctx.fillStyle = isDark ? 'rgba(251,191,36,0.06)' : 'rgba(20,23,22,0.03)';
      ctx.fillRect(padX, cy, innerW, rowH);
    }

    ctx.save();
    ctx.font = p.winner ? '800 15px "IBM Plex Mono", monospace' : '700 14.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = p.winner ? gdText : inkDim;
    ctx.textBaseline = 'middle';
    const rankTxt = isCoop ? '•' : (p.winner ? '#1' : (isPointsGame ? `#${p.rank || (idx + 1)}` : '—'));
    ctx.fillText(rankTxt, padX, rowMid);

    const nmX = padX + 44;
    ctx.beginPath();
    ctx.arc(nmX + 5, cy + 25, 5, 0, Math.PI * 2);
    ctx.fillStyle = pCol;
    ctx.fill();

    ctx.font = p.winner ? '800 22px "Space Grotesk", "Manrope", sans-serif' : '700 20px "Manrope", sans-serif';
    ctx.fillStyle = p.winner ? inkStrong : inkBody;
    const rawNm = p.tag ? `${p.name} · ${p.tag}` : p.name;
    const dispNm = canvasTruncateText(ctx, rawNm, 430);
    ctx.fillText(dispNm, nmX + 18, cy + 26);
    if (p.winner && !isCoop) {
      const nw = ctx.measureText(dispNm).width;
      canvasDrawRoundedStar(ctx, nmX + 18 + nw + 13, canvasGetTextVisualMidY(ctx, cy + 26, 'H', -1), 13.5, isDark ? '#FBBF24' : '#D97706');
    }
    ctx.restore();

    canvasDrawPlayerScoreBar(ctx, nmX, cy + 45, 420, 6.5, {
      barPct: pPerf.barPct,
      isNegative: Boolean(pPerf.isNegative),
      playerColor: pCol,
      pal: { isLight: !isDark, barTrack: isDark ? 'rgba(255,255,255,0.09)' : 'rgba(20,23,22,0.085)' },
    });

    const rightEdge = W - padX;
    canvasDrawSwissGrade(ctx, rightEdge, rowMid, pPerf.grade, { fontSize: 25, barH: 26, barW: 4, isLight: !isDark });

    const scoreRightX = rightEdge - 74;
    const hasScore = p.score !== null && p.score !== undefined && p.score !== '';
    if (hasScore) {
      const shortMargin = pPerf.marginTxt ? String(pPerf.marginTxt).replace(/\s*pts$/i, '') : '';
      ctx.save();
      ctx.textAlign = 'right';
      if (shortMargin) {
        ctx.font = p.winner ? '800 26px "IBM Plex Mono", monospace' : '700 24px "IBM Plex Mono", monospace';
        ctx.fillStyle = p.winner ? emText : inkStrong;
        ctx.fillText(String(p.score), scoreRightX, cy + 31);
        ctx.font = '700 13px "IBM Plex Mono", monospace';
        ctx.fillStyle = p.winner ? emText : (pPerf.grade === 'F' ? rsText : inkMuted);
        ctx.fillText(shortMargin, scoreRightX, cy + 52);
      } else {
        ctx.font = p.winner ? '800 26px "IBM Plex Mono", monospace' : '700 24px "IBM Plex Mono", monospace';
        ctx.fillStyle = p.winner ? emText : inkStrong;
        ctx.textBaseline = 'middle';
        ctx.fillText(String(p.score), scoreRightX, rowMid);
      }
      ctx.restore();
    } else if (pPerf.marginTxt) {
      ctx.save();
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.font = '700 16px "IBM Plex Mono", monospace';
      ctx.fillStyle = p.winner ? emText : (pPerf.grade === 'F' ? rsText : inkMuted);
      ctx.fillText(canvasTruncateText(ctx, String(pPerf.marginTxt), 180), scoreRightX, rowMid);
      ctx.restore();
    }

    const isLast = idx === players.length - 1;
    ctx.fillStyle = isLast ? ruleStrong : ruleLight;
    ctx.fillRect(padX, cy + rowH - (isLast ? 2 : 1), innerW, isLast ? 2 : 1);
    cy += rowH;
  });

  if (winnerBd) {
    cy += 22;
    const bdLine = winnerBd.items.map((it) => `${it.l}: ${it.v}`).join('   ·   ');
    ctx.save();
    ctx.font = '700 16px "IBM Plex Mono", monospace';
    ctx.fillStyle = gdText;
    ctx.fillText(canvasTruncateText(ctx, bdLine, innerW), padX, cy + 16);
    ctx.restore();
    cy += 40;
  }

  if (hasNote) {
    cy += 18;
    ctx.fillStyle = '#10B981';
    ctx.fillRect(padX, cy, 4, 34);
    ctx.save();
    ctx.font = 'italic 600 18px "Manrope", sans-serif';
    ctx.fillStyle = inkBody;
    ctx.fillText(canvasTruncateText(ctx, `"${match.notes.trim()}"`, innerW - 24), padX + 18, cy + 23);
    ctx.restore();
  }

  drawEditorialBrandFooter(ctx, W, footerY, formatDisplayDate(match.date, match.createdAtMs), isDark, false);
  return canvas;
}

// =========================================================================
// 2. SISTEMA VISUAL UNIFICADO — RECUENTO DEL DÍA & DESGLOSE (2× RETINA 2160px)
//    · MODO EDITORIAL -> Revista moderna + paneles elevados + notas suizas S+–F
//    · MODO ACTA      -> Hoja de Tanteo de Club (algodón / pino-oro) + sellos de tinta
// =========================================================================
function getActaLedgerPalette(isDark = false) {
  if (isDark) {
    return {
      isDark: true,
      pageBg: '#07100D',
      surface: '#0D1A15',
      surfaceAlt: '#12241D',
      surfaceWin: 'rgba(226, 192, 120, 0.095)',
      headerBg0: '#07130F',
      headerBg1: '#0F241C',
      tblHeadBg: '#12261F',
      tblHeadInk: '#F4E5C0',
      inkStrong: '#F6F3EA',
      inkBody: '#D6DCD8',
      inkMuted: '#8DA39A',
      inkDim: '#627870',
      cardStroke: 'rgba(226, 192, 120, 0.22)',
      ruleHard: 'rgba(226, 192, 120, 0.42)',
      ruleSoft: 'rgba(226, 192, 120, 0.16)',
      ruleMicro: 'rgba(255, 255, 255, 0.068)',
      accent: '#E2C078',
      accentSoft: 'rgba(226, 192, 120, 0.24)',
      emText: '#34D399',
      emBg: 'rgba(16, 185, 129, 0.20)',
      rsText: '#FB7185',
      rsBg: 'rgba(244, 63, 94, 0.20)',
      gdText: '#FCD34D',
      vioText: '#C084FC',
      vioBg: 'rgba(192, 132, 252, 0.18)',
      barTrack: 'rgba(255, 255, 255, 0.095)',
      shadow: 'rgba(0, 0, 0, 0.44)',
    };
  }
  return {
    isDark: false,
    pageBg: '#F3EEE3',
    surface: '#FCF9F3',
    surfaceAlt: '#EFE8D8',
    surfaceWin: '#FDF6E3',
    headerBg0: '#0E211A',
    headerBg1: '#163227',
    tblHeadBg: '#132A21',
    tblHeadInk: '#F5E7C6',
    inkStrong: '#13221C',
    inkBody: '#2A3932',
    inkMuted: '#5C6962',
    inkDim: '#84908A',
    cardStroke: 'rgba(23, 50, 39, 0.17)',
    ruleHard: '#173227',
    ruleSoft: 'rgba(23, 50, 39, 0.16)',
    ruleMicro: 'rgba(23, 50, 39, 0.08)',
    accent: '#9A6F26',
    accentSoft: 'rgba(154, 111, 38, 0.22)',
    emText: '#047857',
    emBg: 'rgba(4, 120, 87, 0.11)',
    rsText: '#B91C1C',
    rsBg: 'rgba(185, 28, 28, 0.10)',
    gdText: '#9A6F26',
    vioText: '#6D28D9',
    vioBg: 'rgba(124, 58, 237, 0.10)',
    barTrack: 'rgba(23, 50, 39, 0.09)',
    shadow: 'rgba(18, 32, 26, 0.07)',
  };
}

// Fondo limpio de Acta de Club + Cabecera a sangre tematizada con el juego (Cero bordes anidados)
function drawActaClubShell(ctx, W, H, headerH, lp, { accent1 = '#1E5B45', accent2 = '#C9A45C' } = {}) {
  // 1) Papel algodón pesado / terciopelo pino a sangre completa
  ctx.fillStyle = lp.pageBg;
  ctx.fillRect(0, 0, W, H);
  drawEditorialPaperGrain(ctx, 0, 0, W, H, lp.isDark);

  // 2) Cabecera a sangre en verde club profundo bañada en los colores del juego
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, headerH);
  ctx.clip();

  const hGrad = ctx.createLinearGradient(0, 0, W, headerH);
  hGrad.addColorStop(0, lp.headerBg0);
  hGrad.addColorStop(0.55, lp.headerBg1);
  hGrad.addColorStop(1, '#0B1813');
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, W, headerH);

  // Baño cromático del juego (suave y elegante, nunca choca con iconos)
  const wash1 = ctx.createRadialGradient(W * 0.14, headerH * 0.22, 16, W * 0.14, headerH * 0.22, W * 0.52);
  wash1.addColorStop(0, (accent1 || '#1E5B45') + '48');
  wash1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = wash1;
  ctx.fillRect(0, 0, W, headerH);

  const wash2 = ctx.createRadialGradient(W * 0.88, headerH * 0.84, 10, W * 0.88, headerH * 0.84, W * 0.40);
  wash2.addColorStop(0, (accent2 || '#C9A45C') + '24');
  wash2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = wash2;
  ctx.fillRect(0, 0, W, headerH);

  // Trama de rombos / tapete de club ultra-sutil (sin doble marca de agua bajo los iconos)
  ctx.strokeStyle = 'rgba(226, 192, 120, 0.048)';
  ctx.lineWidth = 1;
  const step = 44;
  for (let gx = -headerH; gx < W + headerH; gx += step) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx + headerH * 0.65, headerH);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gx + headerH * 0.65, 0);
    ctx.lineTo(gx, headerH);
    ctx.stroke();
  }

  drawEditorialPaperGrain(ctx, 0, 0, W, headerH, true);

  // Riel superior en degradado juego/oro + doble filete dorado inferior
  const topRail = ctx.createLinearGradient(0, 0, W, 0);
  topRail.addColorStop(0, accent1 || '#34D399');
  topRail.addColorStop(0.5, '#E2C078');
  topRail.addColorStop(1, accent2 || '#C9A45C');
  ctx.fillStyle = topRail;
  ctx.fillRect(0, 0, W, 5.5);

  ctx.fillStyle = '#C9A45C';
  ctx.fillRect(0, headerH - 3.5, W, 3.5);
  ctx.fillStyle = 'rgba(226, 192, 120, 0.34)';
  ctx.fillRect(0, headerH - 7.5, W, 1);
  ctx.restore();
}

function drawActaCardBox(ctx, x, y, w, h, r, lp) {
  ctx.save();
  ctx.shadowColor = lp.shadow;
  ctx.shadowBlur = lp.isDark ? 24 : 18;
  ctx.shadowOffsetY = lp.isDark ? 8 : 6;
  canvasRoundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = lp.surface;
  ctx.fill();
  ctx.restore();

  canvasRoundRect(ctx, x, y, w, h, r);
  ctx.strokeStyle = lp.cardStroke;
  ctx.lineWidth = 1.4;
  ctx.stroke();
}

function drawActaBrandFooter(ctx, padX, innerW, footerY, leftText = '', lp, hasVioletDot = false) {
  ctx.fillStyle = lp.ruleSoft;
  ctx.fillRect(padX, footerY - 24, innerW, 1.2);

  ctx.save();
  if (leftText) {
    ctx.font = '600 13.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = lp.inkMuted;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    let lx = padX;
    if (hasVioletDot) {
      ctx.beginPath();
      ctx.arc(lx + 4.5, footerY - 0.5, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = lp.vioText;
      ctx.fill();
      lx += 16;
    }
    ctx.fillText(canvasTruncateText(ctx, leftText, innerW - 64), lx, footerY);
  }
  ctx.restore();
  canvasDrawBrandHex(ctx, padX + innerW - 17, footerY, 17, !lp.isDark);
}

async function loadActaPlayerAvatars(playerNames = []) {
  const map = {};
  if (typeof renderPlayerAvatarSvg !== 'function') return map;
  const uniq = [];
  const seen = new Set();
  (Array.isArray(playerNames) ? playerNames : []).forEach((n) => {
    const clean = String(n || '').trim();
    const k = normName(clean);
    if (k && !seen.has(k)) {
      seen.add(k);
      uniq.push({ key: k, name: clean });
    }
  });
  await Promise.all(uniq.map(async ({ key, name }) => {
    try {
      const prof = getPlayerProfile(name);
      const pCol = typeof getPlayerColorOnDark === 'function' ? getPlayerColorOnDark(name) : (prof.color || '#38BDF8');
      const svg = renderPlayerAvatarSvg(prof.avatar || name, { size: 320, profileColor: pCol });
      map[key] = await loadRawSvgImage(svg, 320, 320, { colorReplace: pCol });
    } catch (e) {
      map[key] = null;
    }
  }));
  return map;
}

// Escuadrón atmosférico de siluetas temáticas con fundido inferior suave (estilo Pandemic / The Crew)
function drawActaHeaderCharacterSquad(ctx, rightEdgeX, bottomLineY, entries = [], avatarMap = {}, { maxCount = 5, maxHeight = 122 } = {}) {
  const list = (Array.isArray(entries) ? entries : []).slice(0, maxCount);
  if (list.length === 0) return 0;

  const n = list.length;
  const sz = Math.min(maxHeight, n <= 3 ? 124 : (n === 4 ? 112 : (n === 5 ? 102 : 90)));
  const stepX = Math.round(sz * (n <= 3 ? 0.80 : (n === 4 ? 0.76 : 0.72)));
  const totalW = sz + (n - 1) * stepX;
  const startX = rightEdgeX - totalW + 8;
  const drawY = bottomLineY - Math.round(sz * (57 / 64));

  const ordered = list.map((e, i) => ({ ...e, origIdx: i }));
  ordered.sort((a, b) => (a.isWinner ? 1 : 0) - (b.isWinner ? 1 : 0));

  ordered.forEach((entry) => {
    const idx = entry.origIdx;
    const dx = startX + idx * stepX;
    const cx = dx + sz / 2;
    const cy = drawY + sz * 0.50;
    const key = normName(entry.name);
    const pCol = typeof getPlayerColorOnDark === 'function' ? getPlayerColorOnDark(entry.name) : getPlayerColor(entry.name);
    const img = avatarMap && avatarMap[key];
    const isChamp = Boolean(entry.isWinner);

    ctx.save();
    const glow = ctx.createRadialGradient(cx, cy, sz * 0.08, cx, cy, sz * 0.62);
    glow.addColorStop(0, pCol + (isChamp ? '46' : '2E'));
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, sz * 0.62, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (img) {
      const dpr = 2;
      const off = document.createElement('canvas');
      off.width = Math.round(sz * dpr);
      off.height = Math.round(sz * dpr);
      const octx = off.getContext('2d');
      octx.scale(dpr, dpr);
      canvasSafeDrawImage(octx, img, 0, 0, sz, sz);

      octx.save();
      octx.globalCompositeOperation = 'destination-in';
      const fadeG = octx.createLinearGradient(0, 0, 0, sz);
      fadeG.addColorStop(0, 'rgba(0,0,0,1)');
      fadeG.addColorStop(0.74, 'rgba(0,0,0,1)');
      fadeG.addColorStop(0.93, 'rgba(0,0,0,0.38)');
      fadeG.addColorStop(1, 'rgba(0,0,0,0)');
      octx.fillStyle = fadeG;
      octx.fillRect(0, 0, sz, sz);
      octx.restore();

      ctx.save();
      ctx.globalAlpha = isChamp ? 0.88 : 0.72;
      canvasSafeDrawImage(ctx, off, dx, drawY, sz, sz);
      ctx.restore();
    }
  });

  return totalW;
}

function drawEditorialCanvasShell(ctx, W, H, mastheadH, { isDark = false, accent1 = '#227554', accent2 = '#D97706' } = {}) {
  ctx.fillStyle = isDark ? '#070B0E' : '#F5F2EB';
  ctx.fillRect(0, 0, W, H);
  drawEditorialPaperGrain(ctx, 0, 0, W, H, isDark);

  ctx.save();
  if (isDark) {
    const rail = ctx.createLinearGradient(0, 0, W, 0);
    rail.addColorStop(0, accent1);
    rail.addColorStop(0.55, accent2);
    rail.addColorStop(1, '#FBBF24');
    ctx.fillStyle = rail;
    ctx.fillRect(0, 0, W, 5.5);

    const g1 = ctx.createRadialGradient(W * 0.14, 72, 12, W * 0.14, 72, 540);
    g1.addColorStop(0, accent1 + '2A');
    g1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, mastheadH + 40);

    const g2 = ctx.createRadialGradient(W * 0.88, 60, 10, W * 0.88, 60, 420);
    g2.addColorStop(0, accent2 + '1A');
    g2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, mastheadH);
  } else {
    const mh = ctx.createLinearGradient(0, 0, W, mastheadH);
    mh.addColorStop(0, '#0B1215');
    mh.addColorStop(0.54, '#111B20');
    mh.addColorStop(1, '#0B1012');
    ctx.fillStyle = mh;
    ctx.fillRect(0, 0, W, mastheadH);

    const g1 = ctx.createRadialGradient(W * 0.14, 48, 12, W * 0.14, 48, 500);
    g1.addColorStop(0, accent1 + '44');
    g1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, mastheadH);

    const g2 = ctx.createRadialGradient(W * 0.88, mastheadH - 22, 10, W * 0.88, mastheadH - 22, 420);
    g2.addColorStop(0, accent2 + '22');
    g2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, mastheadH);

    drawEditorialPaperGrain(ctx, 0, 0, W, mastheadH, true);

    const borderGrad = ctx.createLinearGradient(0, mastheadH, W, mastheadH);
    borderGrad.addColorStop(0, accent1);
    borderGrad.addColorStop(0.65, accent2);
    borderGrad.addColorStop(1, '#FBBF24');
    ctx.fillStyle = borderGrad;
    ctx.fillRect(0, mastheadH - 4, W, 4);
  }

  // Micro-malla de puntos arquitectónica ultra-sutil en la cabecera oscura
  ctx.fillStyle = 'rgba(255, 255, 255, 0.032)';
  for (let gx = 48; gx < W - 36; gx += 32) {
    for (let gy = 28; gy < mastheadH - 18; gy += 32) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.05, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawEditorialPanelBox(ctx, x, y, w, h, r, isDark = false) {
  ctx.save();
  ctx.shadowColor = isDark ? 'rgba(0,0,0,0.42)' : 'rgba(15,23,28,0.065)';
  ctx.shadowBlur = isDark ? 24 : 20;
  ctx.shadowOffsetY = isDark ? 8 : 6;
  canvasRoundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = isDark ? '#0E151B' : '#FCFBF8';
  ctx.fill();
  ctx.restore();

  canvasRoundRect(ctx, x, y, w, h, r);
  ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.09)' : 'rgba(20,23,22,0.095)';
  ctx.lineWidth = 1.25;
  ctx.stroke();
}

function computeDaySessionCoreData(sessionData) {
  const matches = (sessionData.matches || []).slice(0, 16);
  const uniqueDayGames = [];
  const seenGameIds = new Set();
  const winTally = {};
  const gradeAgg = {};
  let coopWinsToday = 0;
  let coopTotalToday = 0;

  const matchMetaList = matches.map((m, idx) => {
    const g = getGameById(m.gameId);
    if (!seenGameIds.has(g.id)) {
      seenGameIds.add(g.id);
      uniqueDayGames.push(g);
    }
    const scoringType = getMatchScoringType(m);
    const isCoop = scoringType === 'coop';
    const perf = computeMatchPerformanceGrades(m);

    if (isCoop) {
      coopTotalToday += 1;
      const won = Boolean(m.meta?.coopWon);
      if (won) coopWinsToday += 1;
      const gVal = MATCH_GRADE_NUM_VAL[perf.teamGrade] || 3;
      (m.players || []).forEach((p) => {
        const k = normName(p.name);
        if (!k) return;
        if (!gradeAgg[k]) gradeAgg[k] = { key: k, name: p.name, sum: 0, count: 0, wins: 0 };
        gradeAgg[k].sum += gVal;
        gradeAgg[k].count += 1;
        if (won) gradeAgg[k].wins += 1;
      });
    } else {
      (m.players || []).forEach((p) => {
        const k = normName(p.name);
        if (!k) return;
        if (!winTally[k]) winTally[k] = { key: k, name: p.name, wins: 0, plays: 0 };
        winTally[k].plays += 1;
        if (p.winner) winTally[k].wins += 1;

        const pPerf = perf.byKey[k] || { grade: 'C' };
        const gVal = MATCH_GRADE_NUM_VAL[pPerf.grade] || 3;
        if (!gradeAgg[k]) gradeAgg[k] = { key: k, name: p.name, sum: 0, count: 0, wins: 0 };
        gradeAgg[k].sum += gVal;
        gradeAgg[k].count += 1;
        if (p.winner) gradeAgg[k].wins += 1;
      });
    }

    return { m, g, idx, scoringType, isCoop, perf };
  });

  const tallyAll = Object.values(winTally).sort((a, b) => (b.wins - a.wins) || (b.plays - a.plays) || a.name.localeCompare(b.name, 'es'));
  const tallyList = tallyAll.slice(0, 5);
  const maxDayWins = tallyList.length > 0 ? tallyList[0].wins : 0;
  const totalCompWins = tallyAll.reduce((s, t) => s + t.wins, 0);

  const dayGradesRanked = Object.values(gradeAgg)
    .map((x) => {
      const avg = x.count > 0 ? (x.sum / x.count) : 3;
      const idxGrade = Math.max(1, Math.min(7, Math.round(avg)));
      return { ...x, avg, grade: MATCH_NUM_TO_GRADE[idxGrade] || 'C' };
    })
    .sort((a, b) => (b.avg - a.avg) || (b.wins - a.wins) || (b.count - a.count) || a.name.localeCompare(b.name, 'es'))
    .slice(0, 4);

  return {
    matches,
    matchMetaList,
    uniqueDayGames,
    tallyAll,
    tallyList,
    maxDayWins,
    totalCompWins,
    coopWinsToday,
    coopTotalToday,
    dayGradesRanked,
  };
}

function buildDayLogCardCanvas(sessionData, iconMaps = {}, theme = 'dark', style = 'editorial', playerAvatars = {}) {
  if (style === 'classic') {
    return buildActaDayLogCardCanvas(sessionData, iconMaps, theme, playerAvatars);
  }
  return buildEditorialDayLogCardCanvas(sessionData, iconMaps, theme);
}

// =========================================================================
// 2A. RECUENTO DEL DÍA — MODO ACTA (CUADERNO DE CLUB + SELLOS DE TINTA)
// =========================================================================
function buildActaDayLogCardCanvas(sessionData, iconMaps = {}, theme = 'dark', playerAvatars = {}) {
  const isDark = theme !== 'light';
  const lp = getActaLedgerPalette(isDark);
  const data = computeDaySessionCoreData(sessionData);
  const {
    matches, matchMetaList, uniqueDayGames, tallyAll, tallyList,
    maxDayWins, totalCompWins, coopWinsToday, coopTotalToday, dayGradesRanked,
  } = data;

  const whiteIconMap = (iconMaps && iconMaps.white) ? iconMaps.white : (iconMaps || {});
  const primaryCol = uniqueDayGames[0]?.color || '#1E5B45';
  const secondaryCol = uniqueDayGames[1]?.color || uniqueDayGames[0]?.color2 || '#C9A45C';

  // UNA ÚNICA REJILLA MAESTRA SIMÉTRICA (padX = 56 a izquierda y derecha)
  const W = 1080;
  const padX = 56;
  const innerW = W - padX * 2; // 968
  const useTwoCol = matches.length >= 5;
  const colW2 = innerW / 2;

  const matchHasScoredMargin = (m) => {
    if (getMatchScoringType(m) !== 'points') return false;
    const pls = m.players || [];
    return pls.length >= 2 && pls.every((p) => p.score !== null && p.score !== undefined && p.score !== '');
  };

  const getSingleH = (it) => {
    if (it.isCoop) return 138;
    const pCnt = Math.min(6, (it.m.players || []).length);
    return 86 + Math.max(1, pCnt) * 58 + 14;
  };
  const getCompactH = (it) => {
    if (it.isCoop) return 126;
    const pCnt = Math.min(4, (it.m.players || []).length);
    return 74 + Math.max(1, pCnt) * 44 + 12;
  };
  const getGradesTwinH = () => 74 + Math.max(1, dayGradesRanked.length) * 44 + 12;

  const layoutRows = [];
  if (!useTwoCol) {
    matchMetaList.forEach((it) => {
      layoutRows.push({ type: 'single', items: [it], h: getSingleH(it) });
    });
  } else {
    let i = 0;
    while (i < matchMetaList.length) {
      const a = matchMetaList[i];
      const largeA = !a.isCoop && (a.m.players || []).length >= 5;
      if (largeA) {
        layoutRows.push({ type: 'single', items: [a], h: getSingleH(a) });
        i += 1;
        continue;
      }
      const b = i + 1 < matchMetaList.length ? matchMetaList[i + 1] : null;
      const largeB = b ? (!b.isCoop && (b.m.players || []).length >= 5) : false;
      if (!b || largeB) {
        if (!b && dayGradesRanked.length > 0) {
          layoutRows.push({ type: 'pair_summary', items: [a, { isSummary: true }], h: Math.max(getCompactH(a), getGradesTwinH()) });
        } else {
          layoutRows.push({ type: 'single', items: [a], h: getSingleH(a) });
        }
        i += 1;
      } else {
        layoutRows.push({ type: 'pair', items: [a, b], h: Math.max(getCompactH(a), getCompactH(b)) });
        i += 2;
      }
    }
  }

  const headerH = 292;
  const ledgerTopY = headerH + 28;
  const ledgerHdrH = 40;
  const ledgerBodyH = layoutRows.reduce((s, r) => s + r.h, 0);
  const ledgerTotalH = ledgerHdrH + ledgerBodyH;

  const hasCompBalance = tallyList.length > 0;
  const hasDomBar = totalCompWins > 0 && tallyList.length > 0;
  const balanceTopY = ledgerTopY + ledgerTotalH + 22;
  const balanceHdrH = 38;
  const domBandH = hasCompBalance && hasDomBar ? 34 : 0;
  const balanceColsH = hasCompBalance ? 88 : 64;
  const balanceTotalH = balanceHdrH + domBandH + balanceColsH;

  const footerY = balanceTopY + balanceTotalH + 52;
  const H = footerY + 42;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  // 1) Fondo limpio de Cuaderno de Club + Cabecera a sangre tematizada
  drawActaClubShell(ctx, W, H, headerH, lp, { accent1: primaryCol, accent2: secondaryCol });

  // 2) Cabecera (Tipografía unificada Space Grotesk + IBM Plex Mono)
  const topY = 44;
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.beginPath();
  ctx.arc(padX + 4.5, topY - 0.5, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#E2C078';
  ctx.fill();
  ctx.font = '800 13px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#E6C882';
  ctx.fillText(sessionData.kind === 'velada' ? 'ACTA DE VELADA · LIBRO DE MESA' : 'ACTA DE JORNADA · LIBRO DE MESA', padX + 18, topY);

  ctx.textAlign = 'right';
  ctx.font = '700 13px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(245, 236, 215, 0.62)';
  const ordTxt = matches.length >= 2
    ? `01 → ${String(matches.length).padStart(2, '0')} · ORDEN DE MESA`
    : '01 · PARTIDA DEL DÍA';
  ctx.fillText(ordTxt, W - padX, topY);
  ctx.restore();

  ctx.fillStyle = 'rgba(226, 192, 120, 0.22)';
  ctx.fillRect(padX, 66, innerW, 1);

  // Personajes personalizados de los jugadores del día en la zona derecha de la cabecera
  const daySquadEntries = (() => {
    const list = [];
    const seen = new Set();
    tallyAll.forEach((t) => {
      if (!seen.has(t.key)) {
        seen.add(t.key);
        list.push({ name: t.name, isWinner: maxDayWins > 0 && t.wins === maxDayWins });
      }
    });
    matches.forEach((m) => {
      (m.players || []).forEach((p) => {
        const k = normName(p.name);
        if (k && !seen.has(k)) {
          seen.add(k);
          list.push({ name: p.name, isWinner: false });
        }
      });
    });
    return list.slice(0, 5);
  })();

  const squadW = drawActaHeaderCharacterSquad(ctx, W - padX, 172, daySquadEntries, playerAvatars, { maxCount: 5, maxHeight: 122 });

  // Título en Space Grotesk 800 a la izquierda, respetando el ancho del escuadrón
  ctx.save();
  ctx.font = '800 54px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = '#FFFDF7';
  ctx.fillText(canvasTruncateText(ctx, sessionData.title, innerW - squadW - 28), padX, 136);
  ctx.restore();

  // Banda inferior de 3 KPIs puros (PARTIDAS | EN MESA | JUEGOS) perfectamente alineados
  const kpiY = 172;
  ctx.fillStyle = 'rgba(226, 192, 120, 0.22)';
  ctx.fillRect(padX, kpiY, innerW, 1);

  const durVal = sessionData.durLabel && sessionData.durLabel !== '—' ? sessionData.durLabel : '—';
  const kpis = [
    { l: sessionData.totalPlays === 1 ? 'PARTIDA' : 'PARTIDAS', v: String(sessionData.totalPlays), col: '#FFFFFF' },
    { l: 'EN MESA', v: durVal, col: '#F6D992' },
    { l: sessionData.uniqueGamesCount === 1 ? 'JUEGO' : 'JUEGOS', v: String(sessionData.uniqueGamesCount), col: '#6EE7B7' },
  ];
  const kw = innerW / 3;
  kpis.forEach((k, i) => {
    const kx = padX + i * kw;
    if (i > 0) {
      ctx.fillStyle = 'rgba(226, 192, 120, 0.22)';
      ctx.fillRect(kx, kpiY + 20, 1, 66);
    }
    const tx = kx + (i > 0 ? 28 : 0);
    ctx.save();
    ctx.font = '800 42px "Space Grotesk", "IBM Plex Mono", sans-serif';
    ctx.fillStyle = k.col;
    ctx.fillText(k.v, tx, kpiY + 60);
    ctx.font = '700 11.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = 'rgba(245, 236, 215, 0.56)';
    ctx.fillText(k.l, tx, kpiY + 86);
    ctx.restore();

    // Mini emblemas de los juegos del día alineados en la columna de JUEGOS
    if (i === 2 && uniqueDayGames.length > 0) {
      const miniGames = uniqueDayGames.slice(0, 4);
      let gx = W - padX - (miniGames.length * 38 - 6);
      const gy = kpiY + 38;
      miniGames.forEach((dg) => {
        canvasRoundRect(ctx, gx, gy, 32, 32, 8.5);
        const bgG = ctx.createLinearGradient(gx, gy, gx + 32, gy + 32);
        bgG.addColorStop(0, dg.color || '#227554');
        bgG.addColorStop(1, dg.color2 || dg.color || '#123B2B');
        ctx.fillStyle = bgG;
        ctx.fill();
        ctx.strokeStyle = 'rgba(230, 200, 130, 0.50)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
        const wIco = whiteIconMap[dg.icon] || null;
        if (wIco) canvasSafeDrawImage(ctx, wIco, gx + 7, gy + 7, 18, 18);
        gx += 38;
      });
    }
  });

  // 3) PANEL PRINCIPAL: CRÓNICA DE LA JORNADA (1 sola tarjeta limpia con barra de tinta profunda)
  drawActaCardBox(ctx, padX, ledgerTopY, innerW, ledgerTotalH, 16, lp);

  ctx.save();
  canvasRoundRect(ctx, padX, ledgerTopY, innerW, ledgerTotalH, 16);
  ctx.clip();

  // Barra cabecera de sección
  ctx.fillStyle = lp.tblHeadBg;
  ctx.fillRect(padX, ledgerTopY, innerW, ledgerHdrH);
  ctx.fillStyle = 'rgba(226, 192, 120, 0.56)';
  ctx.fillRect(padX, ledgerTopY + ledgerHdrH - 2, innerW, 2);

  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.font = '800 12px "IBM Plex Mono", monospace';
  ctx.fillStyle = lp.tblHeadInk;
  ctx.fillText('CRÓNICA DE LA JORNADA', padX + 22, ledgerTopY + ledgerHdrH / 2);
  ctx.restore();

  const drawActaSingleMatch = (it, rx, ry, rw, rh) => {
    const { m, g, idx, isCoop, scoringType, perf } = it;
    const gCol = g.color || '#10B981';
    const gCol2 = g.color2 || gCol;
    const isPointsGame = scoringType === 'points';
    const players = (m.players || []).slice(0, 6);

    // Espina lateral cromática de 5px
    ctx.fillStyle = gCol;
    ctx.fillRect(rx, ry, 5.5, rh);

    // Medallón numerado 01, 02
    ctx.beginPath();
    ctx.arc(rx + 32, ry + 42, 13, 0, Math.PI * 2);
    ctx.fillStyle = lp.surfaceAlt;
    ctx.fill();
    ctx.strokeStyle = lp.accent;
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 11.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = lp.inkStrong;
    ctx.fillText(String(idx + 1).padStart(2, '0'), rx + 32, ry + 42.5);
    ctx.restore();

    // Icono del juego
    canvasRoundRect(ctx, rx + 56, ry + 19, 46, 46, 12);
    const ig = ctx.createLinearGradient(rx + 56, ry + 19, rx + 102, ry + 65);
    ig.addColorStop(0, gCol); ig.addColorStop(1, gCol2);
    ctx.fillStyle = ig; ctx.fill();
    const wIco = whiteIconMap[g.icon] || null;
    if (wIco) canvasSafeDrawImage(ctx, wIco, rx + 67, ry + 30, 24, 24);

    const mx = rx + 116;
    const rEdge = rx + rw - 24;

    // Veredicto arriba a la derecha
    const vLbl = isCoop
      ? (m.meta?.coopWon ? perf.verdict : 'DERROTA')
      : (perf.verdict && perf.verdict !== 'PARTIDA EN MESA' ? perf.verdict : '');
    let vW = 0;
    if (vLbl) {
      ctx.save();
      ctx.font = '800 11px "IBM Plex Mono", monospace';
      const twV = Math.ceil(ctx.measureText(vLbl).width) + 20;
      canvasRoundRect(ctx, rEdge - twV, ry + 23, twV, 24, 6);
      ctx.fillStyle = perf.verdictTone === 'rose' ? lp.rsBg : (perf.verdictTone === 'emerald' ? lp.emBg : lp.surfaceAlt);
      ctx.fill();
      ctx.fillStyle = perf.verdictTone === 'rose' ? lp.rsText : (perf.verdictTone === 'emerald' ? lp.emText : lp.gdText);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(vLbl, rEdge - twV / 2, ry + 35.5);
      vW = twV + 16;
      ctx.restore();
    }

    // Título del juego en Space Grotesk 800 (cohesión tipográfica total!)
    ctx.save();
    ctx.font = '800 26px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = lp.inkStrong;
    ctx.fillText(canvasTruncateText(ctx, m.gameName, rEdge - mx - vW), mx, ry + 41);

    const subBits = [];
    if (m.duration) subBits.push(`${m.duration}m`);
    if (m.extraLabel) {
      const cleaned = String(m.extraLabel).split(/\s*·\s*/).filter((pt) => !isCoop || !/^(superado|derrota)$/i.test(pt.trim())).join(' · ');
      if (cleaned) subBits.push(cleaned);
    }
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.fillStyle = lp.inkMuted;
    ctx.fillText(canvasTruncateText(ctx, subBits.join(' · ') || `Partida #${idx + 1}`, rEdge - mx - 70), mx, ry + 63);
    ctx.restore();

    if (isCoop) {
      const won = Boolean(m.meta?.coopWon);
      const stTxt = won ? '✓ SUPERADO' : '✕ DERROTA';
      const stY = ry + 82;
      ctx.save();
      ctx.font = '800 12.5px "IBM Plex Mono", monospace';
      const stW = Math.ceil(ctx.measureText(stTxt).width) + 22;
      canvasRoundRect(ctx, mx, stY, stW, 34, 7);
      ctx.fillStyle = won ? lp.emBg : lp.rsBg; ctx.fill();
      ctx.strokeStyle = won ? lp.emText : lp.rsText; ctx.globalAlpha = 0.42; ctx.lineWidth = 1; ctx.stroke(); ctx.globalAlpha = 1;
      ctx.fillStyle = won ? lp.emText : lp.rsText;
      ctx.textBaseline = 'middle';
      ctx.fillText(stTxt, mx + 11, stY + 17.5);

      let px = mx + stW + 16;
      const maxPx = rEdge - 86;
      players.forEach((pl, pIdx) => {
        if (px > maxPx) return;
        const pCol = isDark ? getPlayerColorOnDark(pl.name) : getPlayerColor(pl.name);
        if (pIdx > 0) { ctx.font = '500 16px "Manrope", sans-serif'; ctx.fillStyle = lp.inkDim; ctx.fillText('·', px, stY + 17); px += 15; }
        ctx.beginPath(); ctx.arc(px + 4.5, stY + 17, 4.5, 0, Math.PI * 2); ctx.fillStyle = pCol; ctx.fill(); px += 15;
        ctx.font = '700 17px "Manrope", sans-serif'; ctx.fillStyle = lp.inkBody;
        const nm = canvasTruncateText(ctx, pl.name, Math.max(40, maxPx - px));
        ctx.fillText(nm, px, stY + 17.5);
        px += Math.ceil(ctx.measureText(nm).width) + 12;
      });
      ctx.restore();

      canvasDrawInkGradeStamp(ctx, rEdge - 22, stY + 17, perf.teamGrade, {
        radius: 21,
        isLight: !isDark,
        seedKey: `acta_c_${idx}`,
        distressIntensity: 0.78,
      });
    } else {
      const showMargins = matchHasScoredMargin(m);
      let py = ry + 84;
      players.forEach((pl, pIdx) => {
        const pCol = isDark ? getPlayerColorOnDark(pl.name) : getPlayerColor(pl.name);
        const pPerf = perf.byKey[normName(pl.name)] || { grade: 'B', marginTxt: '', barPct: 0.45 };
        const rowMid = py + 29; // Eje vertical óptico común de toda la fila

        if (pIdx > 0 && !pl.winner && !players[pIdx - 1]?.winner) {
          ctx.fillStyle = lp.ruleMicro;
          ctx.fillRect(mx, py, rEdge - mx, 1);
        }
        if (pl.winner) {
          canvasRoundRect(ctx, mx - 12, py + 3, (rEdge + 4) - (mx - 12), 52, 11);
          ctx.fillStyle = lp.surfaceWin;
          ctx.fill();
          ctx.strokeStyle = isDark ? 'rgba(226,192,120,0.22)' : 'rgba(154,111,38,0.18)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // #1 / #2 / #3 centrado ópticamente en rowMid
        const rankTxt = pl.winner ? '#1' : (isPointsGame ? `#${pl.rank || (pIdx + 1)}` : '—');
        ctx.save();
        ctx.textBaseline = 'middle';
        ctx.font = pl.winner ? '800 14px "IBM Plex Mono", monospace' : '700 13.5px "IBM Plex Mono", monospace';
        ctx.fillStyle = pl.winner ? lp.gdText : lp.inkDim;
        ctx.fillText(rankTxt, mx, rowMid);

        // Nombre + barra centrados en torno a rowMid
        const nmX = mx + 38;
        const nameCenterY = py + 21;
        ctx.beginPath(); ctx.arc(nmX + 4.5, nameCenterY, 4.5, 0, Math.PI * 2); ctx.fillStyle = pCol; ctx.fill();
        ctx.font = pl.winner ? '800 19.5px "Space Grotesk", "Manrope", sans-serif' : '700 18.5px "Manrope", sans-serif';
        ctx.fillStyle = pl.winner ? lp.inkStrong : lp.inkBody;
        const rawNm = pl.tag ? `${pl.name} · ${pl.tag}` : pl.name;
        const dispNm = canvasTruncateText(ctx, rawNm, 390);
        ctx.fillText(dispNm, nmX + 16, nameCenterY + 0.5);
        if (pl.winner) {
          canvasDrawRoundedStar(ctx, nmX + 16 + ctx.measureText(dispNm).width + 13, nameCenterY, 13, isDark ? '#FBBF24' : '#B45309');
        }
        ctx.restore();

        const stampCx = rEdge - 22;
        const scoreRightX = stampCx - 38;
        const barW = Math.max(210, scoreRightX - nmX - 96);
        canvasDrawPlayerScoreBar(ctx, nmX, py + 36, barW, 5.5, {
          barPct: pPerf.barPct ?? 0.45,
          isNegative: Boolean(pPerf.isNegative),
          playerColor: pCol,
          pal: { isLight: !isDark, barTrack: lp.barTrack },
        });

        // Sello circular de tinta centrado exactamente en rowMid
        const baseSpec = INK_GRADE_STAMP_PALETTE[pPerf.grade] || INK_GRADE_STAMP_PALETTE.B;
        const tiltDelta = ((idx * 3 + pIdx * 5) % 5) - 2;
        canvasDrawInkGradeStamp(ctx, stampCx, rowMid, pPerf.grade, {
          radius: 19.5,
          angleDeg: baseSpec.angle + tiltDelta,
          isLight: !isDark,
          seedKey: `acta_p_${idx}_${pIdx}_${pl.name}`,
          distressIntensity: 0.74,
        });

        // Puntuación + margen centrados ópticamente en rowMid
        const hasSc = pl.score !== null && pl.score !== undefined && pl.score !== '';
        if (hasSc) {
          const shortMargin = showMargins && pPerf.marginTxt ? String(pPerf.marginTxt).replace(/\s*pts$/i, '') : '';
          ctx.save();
          ctx.textAlign = 'right';
          ctx.textBaseline = 'middle';
          if (shortMargin) {
            ctx.font = pl.winner ? '800 23.5px "IBM Plex Mono", monospace' : '700 21.5px "IBM Plex Mono", monospace';
            ctx.fillStyle = pl.winner ? lp.emText : lp.inkStrong;
            ctx.fillText(String(pl.score), scoreRightX, py + 21.5);
            ctx.font = '700 12px "IBM Plex Mono", monospace';
            ctx.fillStyle = pl.winner ? lp.emText : (pPerf.grade === 'F' ? lp.rsText : lp.inkMuted);
            ctx.fillText(shortMargin, scoreRightX, py + 40);
          } else {
            ctx.font = pl.winner ? '800 23.5px "IBM Plex Mono", monospace' : '700 21.5px "IBM Plex Mono", monospace';
            ctx.fillStyle = pl.winner ? lp.emText : lp.inkStrong;
            ctx.fillText(String(pl.score), scoreRightX, rowMid);
          }
          ctx.restore();
        }
        py += 58;
      });
    }
  };

  const drawActaCompactMatch = (it, rx, ry, rw, rh) => {
    const { m, g, idx, isCoop, scoringType, perf } = it;
    const gCol = g.color || '#10B981';
    const gCol2 = g.color2 || gCol;
    const isPointsGame = scoringType === 'points';
    const players = (m.players || []).slice(0, 4);

    ctx.fillStyle = gCol;
    ctx.fillRect(rx, ry, 4.5, rh);

    canvasRoundRect(ctx, rx + 18, ry + 14, 38, 38, 10);
    const ig = ctx.createLinearGradient(rx + 18, ry + 14, rx + 56, ry + 52);
    ig.addColorStop(0, gCol); ig.addColorStop(1, gCol2);
    ctx.fillStyle = ig; ctx.fill();
    const wIco = whiteIconMap[g.icon] || null;
    if (wIco) canvasSafeDrawImage(ctx, wIco, rx + 26, ry + 22, 22, 22);

    const rEdge = rx + rw - 18;
    ctx.save();
    ctx.font = '800 11.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = lp.accent;
    ctx.textAlign = 'right';
    ctx.fillText(String(idx + 1).padStart(2, '0'), rEdge, ry + 28);

    ctx.textAlign = 'left';
    ctx.font = '800 20px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = lp.inkStrong;
    ctx.fillText(canvasTruncateText(ctx, m.gameName, rw - 114), rx + 66, ry + 32);

    const subBits = [];
    if (m.duration) subBits.push(`${m.duration}m`);
    if (m.extraLabel) {
      const cleaned = String(m.extraLabel).split(/\s*·\s*/).filter((pt) => !isCoop || !/^(superado|derrota)$/i.test(pt.trim())).join(' · ');
      if (cleaned) subBits.push(cleaned);
    }
    ctx.font = '600 12px "IBM Plex Mono", monospace';
    ctx.fillStyle = lp.inkMuted;
    ctx.fillText(canvasTruncateText(ctx, subBits.join(' · ') || `Partida #${idx + 1}`, rw - 92), rx + 66, ry + 50);
    ctx.restore();

    ctx.fillStyle = lp.ruleMicro;
    ctx.fillRect(rx + 18, ry + 64, rw - 36, 1);

    if (isCoop) {
      const won = Boolean(m.meta?.coopWon);
      const stTxt = won ? '✓ Superado' : '✕ Derrota';
      ctx.save();
      ctx.font = '800 13px "IBM Plex Mono", monospace';
      const sw = Math.ceil(ctx.measureText(stTxt).width) + 18;
      canvasRoundRect(ctx, rx + 18, ry + 76, sw, 28, 6);
      ctx.fillStyle = won ? lp.emBg : lp.rsBg; ctx.fill();
      ctx.fillStyle = won ? lp.emText : lp.rsText;
      ctx.textBaseline = 'middle';
      ctx.fillText(stTxt, rx + 27, ry + 90.5);
      ctx.font = '700 15px "Manrope", sans-serif';
      ctx.fillStyle = lp.inkBody;
      ctx.fillText(canvasTruncateText(ctx, players.map((p) => p.name).join(' · '), rw - sw - 98), rx + 26 + sw, ry + 90.5);
      ctx.restore();
      canvasDrawInkGradeStamp(ctx, rEdge - 16, ry + 90, perf.teamGrade, { radius: 16, isLight: !isDark, seedKey: `acta_cc_${idx}`, distressIntensity: 0.72 });
    } else {
      let py = ry + 72;
      players.forEach((pl, pIdx) => {
        const pCol = isDark ? getPlayerColorOnDark(pl.name) : getPlayerColor(pl.name);
        const pPerf = perf.byKey[normName(pl.name)] || { grade: 'B' };
        const cy = py + 21;
        if (pl.winner) {
          canvasRoundRect(ctx, rx + 12, py + 2, rw - 24, 38, 9);
          ctx.fillStyle = lp.surfaceWin;
          ctx.fill();
        }
        ctx.save();
        ctx.textBaseline = 'middle';
        ctx.font = '800 11.5px "IBM Plex Mono", monospace';
        ctx.fillStyle = pl.winner ? lp.gdText : lp.inkDim;
        ctx.fillText(pl.winner ? '#1' : (isPointsGame ? `#${pl.rank || (pIdx + 1)}` : '—'), rx + 20, cy);
        ctx.beginPath(); ctx.arc(rx + 48, cy, 4, 0, Math.PI * 2); ctx.fillStyle = pCol; ctx.fill();

        const stampCx = rEdge - 16;
        const baseSpec = INK_GRADE_STAMP_PALETTE[pPerf.grade] || INK_GRADE_STAMP_PALETTE.B;
        canvasDrawInkGradeStamp(ctx, stampCx, cy, pPerf.grade, { radius: 15, angleDeg: baseSpec.angle + (((idx + pIdx) % 3) - 1), isLight: !isDark, seedKey: `acta_cm_${idx}_${pIdx}`, distressIntensity: 0.70 });

        const hasSc = pl.score !== null && pl.score !== undefined && pl.score !== '';
        const scX = stampCx - 28;
        let nameLim = scX;
        if (hasSc) {
          ctx.textAlign = 'right';
          ctx.font = pl.winner ? '800 18px "IBM Plex Mono", monospace' : '700 17px "IBM Plex Mono", monospace';
          ctx.fillStyle = pl.winner ? lp.emText : lp.inkStrong;
          ctx.fillText(String(pl.score), scX, cy);
          nameLim = scX - Math.ceil(ctx.measureText(String(pl.score)).width) - 10;
        }
        ctx.textAlign = 'left';
        ctx.font = pl.winner ? '800 16.5px "Space Grotesk", "Manrope", sans-serif' : '600 15.5px "Manrope", sans-serif';
        ctx.fillStyle = pl.winner ? lp.inkStrong : lp.inkBody;
        const nm = canvasTruncateText(ctx, pl.name, Math.max(60, nameLim - (rx + 60) - (pl.winner ? 18 : 2)));
        ctx.fillText(nm, rx + 60, cy);
        if (pl.winner) canvasDrawRoundedStar(ctx, rx + 60 + ctx.measureText(nm).width + 10, cy - 0.5, 10.5, isDark ? '#FBBF24' : '#B45309');
        ctx.restore();
        py += 44;
      });
    }
  };

  const drawActaGradesTwinCell = (rx, ry, rw, rh) => {
    ctx.fillStyle = lp.accent;
    ctx.fillRect(rx, ry, 4.5, rh);
    ctx.save();
    ctx.font = '800 20px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = lp.inkStrong;
    ctx.fillText('Nota Media', rx + 20, ry + 32);
    ctx.font = '600 12px "IBM Plex Mono", monospace';
    ctx.fillStyle = lp.inkMuted;
    ctx.fillText(`PROMEDIO EN ${matches.length} PARTIDAS`, rx + 20, ry + 50);
    ctx.restore();
    ctx.fillStyle = lp.ruleMicro;
    ctx.fillRect(rx + 18, ry + 64, rw - 36, 1);

    let py = ry + 72;
    dayGradesRanked.slice(0, 4).forEach((pl, idx) => {
      const pCol = isDark ? getPlayerColorOnDark(pl.name) : getPlayerColor(pl.name);
      const cy = py + 21;
      ctx.save();
      ctx.textBaseline = 'middle';
      ctx.font = '800 11.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = idx === 0 ? lp.gdText : lp.inkDim;
      ctx.fillText(`#${idx + 1}`, rx + 20, cy);
      ctx.beginPath(); ctx.arc(rx + 48, cy, 4, 0, Math.PI * 2); ctx.fillStyle = pCol; ctx.fill();
      ctx.font = idx === 0 ? '800 16.5px "Space Grotesk", sans-serif' : '600 15.5px "Manrope", sans-serif';
      ctx.fillStyle = idx === 0 ? lp.inkStrong : lp.inkBody;
      ctx.fillText(canvasTruncateText(ctx, pl.name, rw - 164), rx + 60, cy);
      ctx.textAlign = 'right';
      ctx.font = '600 12px "IBM Plex Mono", monospace';
      ctx.fillStyle = lp.inkMuted;
      ctx.fillText(`${pl.count}p`, rx + rw - 62, cy);
      ctx.restore();
      canvasDrawInkGradeStamp(ctx, rx + rw - 34, cy, pl.grade, { radius: 15, isLight: !isDark, seedKey: `acta_avg_${idx}`, distressIntensity: 0.70 });
      py += 44;
    });
  };

  let curY = ledgerTopY + ledgerHdrH;
  layoutRows.forEach((row, rIdx) => {
    if (rIdx > 0) {
      ctx.fillStyle = lp.ruleSoft;
      ctx.fillRect(padX, curY, innerW, 1.2);
    }
    if (row.type === 'single') {
      drawActaSingleMatch(row.items[0], padX, curY, innerW, row.h);
    } else if (row.type === 'pair_summary') {
      ctx.fillStyle = lp.ruleSoft;
      ctx.fillRect(padX + colW2, curY, 1.2, row.h);
      drawActaCompactMatch(row.items[0], padX, curY, colW2, row.h);
      drawActaGradesTwinCell(padX + colW2, curY, colW2, row.h);
    } else {
      ctx.fillStyle = lp.ruleSoft;
      ctx.fillRect(padX + colW2, curY, 1.2, row.h);
      drawActaCompactMatch(row.items[0], padX, curY, colW2, row.h);
      drawActaCompactMatch(row.items[1], padX + colW2, curY, colW2, row.h);
    }
    curY += row.h;
  });
  ctx.restore(); // fin clip panel crónica

  // 4) PANEL BALANCE DE LA JORNADA (Simétrico, sin solapes entre barra y celdas de ganador)
  drawActaCardBox(ctx, padX, balanceTopY, innerW, balanceTotalH, 16, lp);

  ctx.save();
  canvasRoundRect(ctx, padX, balanceTopY, innerW, balanceTotalH, 16);
  ctx.clip();

  ctx.fillStyle = lp.tblHeadBg;
  ctx.fillRect(padX, balanceTopY, innerW, balanceHdrH);
  ctx.fillStyle = 'rgba(226, 192, 120, 0.52)';
  ctx.fillRect(padX, balanceTopY + balanceHdrH - 1.5, innerW, 1.5);

  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.font = '800 12px "IBM Plex Mono", monospace';
  ctx.fillStyle = lp.tblHeadInk;
  ctx.fillText('BALANCE DE LA JORNADA', padX + 22, balanceTopY + balanceHdrH / 2);
  if (coopTotalToday > 0) {
    const allOk = coopWinsToday === coopTotalToday;
    ctx.textAlign = 'right';
    ctx.fillStyle = allOk ? '#6EE7B7' : '#FDA4AF';
    ctx.fillText(`COOP ${coopWinsToday}/${coopTotalToday}${allOk ? ' ✓' : ''}`, padX + innerW - 22, balanceTopY + balanceHdrH / 2);
  }
  ctx.restore();

  const colsTopY = balanceTopY + balanceHdrH + domBandH;
  if (hasCompBalance && hasDomBar) {
    const barPadX = 24;
    const domW = innerW - barPadX * 2;
    const barY = balanceTopY + balanceHdrH + Math.round((domBandH - 7) / 2);
    const winPlayersForBar = tallyAll.filter((t) => t.wins > 0);
    const segGap = winPlayersForBar.length > 1 ? 5 : 0;
    const availW = domW - segGap * Math.max(0, winPlayersForBar.length - 1);
    let sx = padX + barPadX;
    winPlayersForBar.forEach((t) => {
      const pCol = isDark ? getPlayerColorOnDark(t.name) : getPlayerColor(t.name);
      const sw = Math.max(18, Math.round((t.wins / totalCompWins) * availW));
      canvasRoundRect(ctx, sx, barY, Math.min(sw, padX + barPadX + domW - sx), 7, 3.5);
      ctx.fillStyle = pCol;
      ctx.fill();
      sx += sw + segGap;
    });
    // Línea separadora limpia entre barra de dominio y las columnas de jugadores
    ctx.fillStyle = lp.ruleMicro;
    ctx.fillRect(padX, colsTopY, innerW, 1);
  }

  if (hasCompBalance) {
    const tCount = tallyList.length;
    const colW = innerW / tCount;
    tallyList.forEach((t, i) => {
      const cx = padX + i * colW;
      const pCol = isDark ? getPlayerColorOnDark(t.name) : getPlayerColor(t.name);
      const isLeader = maxDayWins > 0 && t.wins === maxDayWins;
      if (isLeader) {
        ctx.fillStyle = lp.surfaceWin;
        ctx.fillRect(cx, colsTopY + 1, colW, balanceColsH - 1);
      }
      if (i > 0) {
        ctx.fillStyle = lp.ruleSoft;
        ctx.fillRect(cx, colsTopY + 14, 1.2, balanceColsH - 28);
      }
      const tx = cx + 24;
      ctx.save();
      ctx.textBaseline = 'middle';
      ctx.beginPath(); ctx.arc(tx + 4.5, colsTopY + 28, 4.5, 0, Math.PI * 2); ctx.fillStyle = pCol; ctx.fill();
      ctx.font = `800 ${tCount >= 4 ? 16 : 18}px "Space Grotesk", "Manrope", sans-serif`;
      ctx.fillStyle = lp.inkStrong;
      const nm = canvasTruncateText(ctx, t.name, colW - 48 - (isLeader ? 18 : 0));
      ctx.fillText(nm, tx + 15, colsTopY + 28.5);
      if (isLeader) {
        canvasDrawRoundedStar(ctx, tx + 15 + ctx.measureText(nm).width + 12, colsTopY + 28, 12, isDark ? '#FBBF24' : '#B45309');
      }
      const vTxt = `${t.wins}V`;
      ctx.font = `800 ${tCount >= 4 ? 22 : 26}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = isLeader ? lp.gdText : lp.inkStrong;
      ctx.fillText(vTxt, tx, colsTopY + 61);
      const vw = ctx.measureText(vTxt).width;
      ctx.font = '600 13.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = lp.inkMuted;
      ctx.fillText(`de ${t.plays}p`, tx + vw + 8, colsTopY + 61);
      ctx.restore();
    });
  } else {
    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.font = '700 18.5px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = lp.inkStrong;
    const msg = coopWinsToday === coopTotalToday
      ? `Pleno cooperativo en mesa · ${coopWinsToday}/${coopTotalToday} superadas`
      : `${coopWinsToday} de ${coopTotalToday} misiones cooperativas superadas`;
    ctx.fillText(canvasTruncateText(ctx, msg, innerW - 44), padX + 22, colsTopY + balanceColsH / 2);
    ctx.restore();
  }
  ctx.restore(); // fin clip panel balance

  // 5) Pie perfectamente alineado a la rejilla maestra (Cero colisiones!)
  const leftFoot = `${sessionData.totalPlays} ${sessionData.totalPlays === 1 ? 'partida registrada' : 'partidas registradas'}${sessionData.subtitle ? ` · ${sessionData.subtitle}` : ''}`;
  drawActaBrandFooter(ctx, padX, innerW, footerY, leftFoot, lp, false);
  return canvas;
}

// =========================================================================
// 2B. RECUENTO DEL DÍA — MODO EDITORIAL (REDISEÑO GEMELO DE DESGLOSE EDITORIAL)
// =========================================================================
function buildEditorialDayLogCardCanvas(sessionData, iconMaps = {}, theme = 'dark') {
  const isDark = theme !== 'light';
  const data = computeDaySessionCoreData(sessionData);
  const {
    matches, matchMetaList, uniqueDayGames, tallyAll, tallyList,
    maxDayWins, totalCompWins, coopWinsToday, coopTotalToday,
  } = data;

  const W = 1080;
  const padX = 56;
  const innerW = W - padX * 2; // 968
  const whiteIconMap = (iconMaps && iconMaps.white) ? iconMaps.white : (iconMaps || {});

  const primaryCol = uniqueDayGames[0]?.color || '#0284C7';
  const secondaryCol = uniqueDayGames[1]?.color || uniqueDayGames[0]?.color2 || '#D97706';

  const inkStrong = isDark ? '#F8FAFC' : '#141716';
  const inkBody = isDark ? '#CBD5E1' : '#27302E';
  const inkMuted = isDark ? '#94A3B8' : '#64706C';
  const inkDim = isDark ? '#64748B' : '#949E9A';
  const ruleStrong = isDark ? 'rgba(255,255,255,0.20)' : '#141716';
  const ruleLight = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(20,23,22,0.10)';
  const ruleMicro = isDark ? 'rgba(255,255,255,0.055)' : 'rgba(20,23,22,0.065)';
  const emText = isDark ? '#34D399' : '#047857';
  const emBg = isDark ? 'rgba(16,185,129,0.18)' : 'rgba(4,120,87,0.11)';
  const rsText = isDark ? '#FB7185' : '#BE123C';
  const rsBg = isDark ? 'rgba(244,63,94,0.18)' : 'rgba(190,18,60,0.10)';
  const gdText = isDark ? '#FDE68A' : '#B45309';

  const matchHasScoredMargin = (m) => {
    if (getMatchScoringType(m) !== 'points') return false;
    const pls = m.players || [];
    return pls.length >= 2 && pls.every((p) => p.score !== null && p.score !== undefined && p.score !== '');
  };

  const cardHeights = matchMetaList.map((it) => {
    if (it.isCoop) return 140;
    const pCount = Math.min(6, (it.m.players || []).length);
    return 94 + Math.max(1, pCount) * 56 + 14;
  });
  const cardGap = 16;

  const mastheadH = 314;
  const bodyTop = mastheadH + 34;
  const secHdrH = 30;
  const cardsStartY = bodyTop + secHdrH;
  const totalCardsH = cardHeights.reduce((a, b) => a + b, 0) + Math.max(0, cardHeights.length - 1) * cardGap;

  const hasCompBalance = tallyList.length > 0;
  const hasDomBar = totalCompWins > 0 && tallyList.length > 0;
  const balanceTop = cardsStartY + totalCardsH + 30;
  const balanceCardH = hasCompBalance ? (hasDomBar ? 126 : 104) : 70;
  const footerY = balanceTop + 26 + balanceCardH + 46;
  const H = footerY + 42;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  // 1) Shell Editorial Unificado (exacto a Desglose Editorial)
  drawEditorialCanvasShell(ctx, W, H, mastheadH, { isDark, accent1: primaryCol, accent2: secondaryCol });

  // Top bar
  const topY = 48;
  ctx.beginPath();
  ctx.arc(padX + 4.5, topY - 1, 4.2, 0, Math.PI * 2);
  ctx.fillStyle = '#34D399';
  ctx.fill();

  ctx.save();
  ctx.font = '800 13.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#FDE68A';
  ctx.textBaseline = 'middle';
  ctx.fillText(sessionData.kind === 'velada' ? 'RECUENTO DE LA VELADA' : 'RECUENTO DEL DÍA', padX + 18, topY);

  ctx.textAlign = 'right';
  ctx.font = '700 13px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.50)';
  const orderTxt = matches.length >= 2
    ? `01 → ${String(matches.length).padStart(2, '0')} · ORDEN DE MESA`
    : '01 · PARTIDA DEL DÍA';
  ctx.fillText(orderTxt, W - padX, topY);
  ctx.restore();

  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(padX, 70, innerW, 1);

  // Título + Emblemas
  const shownGames = uniqueDayGames.slice(0, 6);
  const emblemsW = shownGames.length * 56;
  ctx.save();
  ctx.font = '800 56px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(canvasTruncateText(ctx, sessionData.title, innerW - emblemsW - 24), padX, 144);
  ctx.restore();

  let ex = W - padX - (shownGames.length * 56 - 10);
  const ey = 102;
  shownGames.forEach((dg) => {
    canvasRoundRect(ctx, ex, ey, 46, 46, 12);
    const bgG = ctx.createLinearGradient(ex, ey, ex + 46, ey + 46);
    bgG.addColorStop(0, dg.color || '#227554');
    bgG.addColorStop(1, dg.color2 || dg.color || '#123B2B');
    ctx.fillStyle = bgG;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.26)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    const wIco = whiteIconMap[dg.icon] || null;
    if (wIco) canvasSafeDrawImage(ctx, wIco, ex + 10, ey + 10, 26, 26);
    ex += 56;
  });

  // 3 Tarjetas KPI arquitectónicas integradas en la cabecera (misma firma que el Dock de jugadores en Desglose Editorial!)
  const kpiTopY = 178;
  const kGap = 14;
  const kW = (innerW - kGap * 2) / 3;
  const kH = 104;
  const durVal = sessionData.durLabel && sessionData.durLabel !== '—' ? sessionData.durLabel : '—';
  const kpis = [
    { val: String(sessionData.totalPlays), lbl: sessionData.totalPlays === 1 ? 'PARTIDA' : 'PARTIDAS', col: '#FFFFFF', rail: primaryCol },
    { val: durVal, lbl: 'EN MESA', col: '#FDE68A', rail: '#FBBF24' },
    { val: String(sessionData.uniqueGamesCount), lbl: sessionData.uniqueGamesCount === 1 ? 'JUEGO' : 'JUEGOS', col: '#6EE7B7', rail: '#34D399' },
  ];
  kpis.forEach((k, i) => {
    const kx = padX + i * (kW + kGap);
    ctx.save();
    canvasRoundRect(ctx, kx, kpiTopY, kW, kH, 14);
    ctx.fillStyle = isDark ? '#10171D' : 'rgba(255,255,255,0.065)';
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = k.rail;
    ctx.fillRect(kx, kpiTopY, kW, 3.5);
    ctx.restore();

    canvasRoundRect(ctx, kx, kpiTopY, kW, kH, 14);
    ctx.strokeStyle = 'rgba(255,255,255,0.11)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.save();
    ctx.font = '800 42px "Space Grotesk", sans-serif';
    ctx.fillStyle = k.col;
    ctx.fillText(k.val, kx + 22, kpiTopY + 58);
    ctx.font = '700 12px "IBM Plex Mono", monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.52)';
    ctx.fillText(k.lbl, kx + 22, kpiTopY + 85);
    ctx.restore();
  });

  // 2) Cabecera de la Crónica
  ctx.save();
  ctx.font = '800 12.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  ctx.fillText('CRÓNICA DE LA JORNADA', padX, bodyTop + 12);
  ctx.textAlign = 'right';
  ctx.fillStyle = inkDim;
  ctx.fillText('NOTA EN MESA · S⁺–F', W - padX, bodyTop + 12);
  ctx.restore();

  // 3) Tarjetas Elevadas Editorial por Partida (limpias, con espina cromática + notas suizas S+ |)
  let curY = cardsStartY;
  matchMetaList.forEach((it, idx) => {
    const { m, g, isCoop, scoringType, perf } = it;
    const ch = cardHeights[idx];
    const gCol = g.color || '#10B981';
    const gCol2 = g.color2 || gCol;
    const isPointsGame = scoringType === 'points';
    const players = (m.players || []).slice(0, 6);

    drawEditorialPanelBox(ctx, padX, curY, innerW, ch, 18, isDark);

    // Espina lateral cromática de 5px
    ctx.save();
    canvasRoundRect(ctx, padX, curY, innerW, ch, 18);
    ctx.clip();
    const spG = ctx.createLinearGradient(padX, curY, padX, curY + ch);
    spG.addColorStop(0, gCol);
    spG.addColorStop(1, gCol2);
    ctx.fillStyle = spG;
    ctx.fillRect(padX, curY, 5.5, ch);
    ctx.restore();

    const pIn = 22;
    const numCx = padX + pIn + 12;
    const numCy = curY + 44;

    ctx.beginPath();
    ctx.arc(numCx, numCy, 13, 0, Math.PI * 2);
    ctx.fillStyle = gCol + (isDark ? '26' : '15');
    ctx.fill();
    ctx.strokeStyle = gCol + (isDark ? '68' : '48');
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 11.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = isDark ? '#F8FAFC' : gCol;
    ctx.fillText(String(idx + 1).padStart(2, '0'), numCx, numCy + 0.5);
    ctx.restore();

    const icoX = padX + pIn + 36;
    const icoY = curY + 20;
    canvasRoundRect(ctx, icoX, icoY, 48, 48, 13);
    const icoGrad = ctx.createLinearGradient(icoX, icoY, icoX + 48, icoY + 48);
    icoGrad.addColorStop(0, gCol); icoGrad.addColorStop(1, gCol2);
    ctx.fillStyle = icoGrad; ctx.fill();
    const wIco = whiteIconMap[g.icon] || null;
    if (wIco) canvasSafeDrawImage(ctx, wIco, icoX + 11, icoY + 11, 26, 26);

    const mainX = padX + pIn + 102;
    const rightEdge = padX + innerW - pIn;

    const verdictLabel = isCoop
      ? (m.meta?.coopWon ? perf.verdict : 'DERROTA')
      : (perf.verdict && perf.verdict !== 'PARTIDA EN MESA' ? perf.verdict : '');
    let verdictW = 0;
    if (verdictLabel) {
      ctx.save();
      ctx.font = '800 11.5px "IBM Plex Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillStyle = perf.verdictTone === 'rose' ? rsText : (perf.verdictTone === 'emerald' ? emText : gdText);
      ctx.fillText(verdictLabel, rightEdge, curY + 38);
      verdictW = Math.ceil(ctx.measureText(verdictLabel).width) + 20;
      ctx.restore();
    }

    ctx.save();
    ctx.font = '800 26px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = inkStrong;
    ctx.fillText(canvasTruncateText(ctx, m.gameName, rightEdge - mainX - verdictW), mainX, curY + 42);

    const subBits = [];
    if (m.duration) subBits.push(`${m.duration}m`);
    if (m.extraLabel) {
      const cleaned = String(m.extraLabel).split(/\s*·\s*/).filter((pt) => !isCoop || !/^(superado|derrota)$/i.test(pt.trim())).join(' · ');
      if (cleaned) subBits.push(cleaned);
    }
    ctx.font = '600 13.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = inkMuted;
    ctx.fillText(canvasTruncateText(ctx, subBits.join(' · ') || `Partida #${idx + 1}`, rightEdge - mainX - 90), mainX, curY + 65);
    ctx.restore();

    if (isCoop) {
      const won = Boolean(m.meta?.coopWon);
      const stTxt = won ? '✓ SUPERADO' : '✕ DERROTA';
      const stY = curY + 84;
      ctx.save();
      ctx.font = '800 13px "IBM Plex Mono", monospace';
      const stW = Math.ceil(ctx.measureText(stTxt).width) + 24;
      canvasRoundRect(ctx, mainX, stY, stW, 32, 7);
      ctx.fillStyle = won ? emBg : rsBg; ctx.fill();
      ctx.fillStyle = won ? emText : rsText;
      ctx.textBaseline = 'middle';
      ctx.fillText(stTxt, mainX + 12, stY + 16.5);

      let px = mainX + stW + 18;
      const maxPx = rightEdge - 92;
      players.forEach((pl, pIdx) => {
        if (px > maxPx) return;
        const pCol = isDark ? getPlayerColorOnDark(pl.name) : getPlayerColor(pl.name);
        if (pIdx > 0) { ctx.font = '500 16px "Manrope", sans-serif'; ctx.fillStyle = inkDim; ctx.fillText('·', px, stY + 16); px += 16; }
        ctx.beginPath(); ctx.arc(px + 4.5, stY + 16, 4.5, 0, Math.PI * 2); ctx.fillStyle = pCol; ctx.fill(); px += 15;
        ctx.font = '700 17px "Manrope", sans-serif'; ctx.fillStyle = inkBody;
        const nm = canvasTruncateText(ctx, pl.name, Math.max(40, maxPx - px));
        ctx.fillText(nm, px, stY + 16.5);
        px += Math.ceil(ctx.measureText(nm).width) + 12;
      });
      ctx.restore();

      canvasDrawSwissGrade(ctx, rightEdge, stY + 16, perf.teamGrade, { fontSize: 24, barH: 25, barW: 4, isLight: !isDark });
    } else {
      const showMargins = matchHasScoredMargin(m);
      let py = curY + 84;
      players.forEach((pl, pIdx) => {
        const pCol = isDark ? getPlayerColorOnDark(pl.name) : getPlayerColor(pl.name);
        const pPerf = perf.byKey[normName(pl.name)] || { grade: 'B', marginTxt: '', barPct: 0.45 };

        if (pIdx > 0) {
          ctx.fillStyle = ruleMicro;
          ctx.fillRect(mainX, py - 2, rightEdge - mainX, 1);
        }
        if (pl.winner) {
          canvasRoundRect(ctx, mainX - 10, py, rightEdge - mainX + 18, 52, 11);
          ctx.fillStyle = isDark ? 'rgba(251,191,36,0.075)' : '#FDF8EC';
          ctx.fill();
        }

        const rowMid = py + 26;
        const rankTxt = pl.winner ? '#1' : (isPointsGame ? `#${pl.rank || (pIdx + 1)}` : '—');
        ctx.save();
        ctx.font = pl.winner ? '800 14px "IBM Plex Mono", monospace' : '700 13.5px "IBM Plex Mono", monospace';
        ctx.fillStyle = pl.winner ? gdText : inkDim;
        ctx.textBaseline = 'middle';
        ctx.fillText(rankTxt, mainX, rowMid);

        const nmX = mainX + 38;
        ctx.beginPath(); ctx.arc(nmX + 4.5, py + 15, 4.5, 0, Math.PI * 2); ctx.fillStyle = pCol; ctx.fill();
        ctx.font = pl.winner ? '800 19.5px "Space Grotesk", "Manrope", sans-serif' : '700 18.5px "Manrope", sans-serif';
        ctx.fillStyle = pl.winner ? inkStrong : inkBody;
        const rawNm = pl.tag ? `${pl.name} · ${pl.tag}` : pl.name;
        const dispNm = canvasTruncateText(ctx, rawNm, 410);
        ctx.fillText(dispNm, nmX + 16, py + 16);
        if (pl.winner) {
          canvasDrawRoundedStar(ctx, nmX + 16 + ctx.measureText(dispNm).width + 12.5, canvasGetTextVisualMidY(ctx, py + 16, 'H', -1), 12.5, isDark ? '#FBBF24' : '#D97706');
        }
        ctx.restore();

        const barW = Math.max(210, rightEdge - nmX - 208);
        canvasDrawPlayerScoreBar(ctx, nmX, py + 33, barW, 5.5, {
          barPct: pPerf.barPct ?? 0.45,
          isNegative: Boolean(pPerf.isNegative),
          playerColor: pCol,
          pal: { isLight: !isDark, barTrack: isDark ? 'rgba(255,255,255,0.09)' : 'rgba(20,23,22,0.08)' },
        });

        canvasDrawSwissGrade(ctx, rightEdge, rowMid, pPerf.grade, { fontSize: 24, barH: 25, barW: 4, isLight: !isDark });

        const scoreRightX = rightEdge - 72;
        const hasSc = pl.score !== null && pl.score !== undefined && pl.score !== '';
        if (hasSc) {
          const shortMargin = showMargins && pPerf.marginTxt ? String(pPerf.marginTxt).replace(/\s*pts$/i, '') : '';
          ctx.save();
          ctx.textAlign = 'right';
          if (shortMargin) {
            ctx.font = pl.winner ? '800 24px "IBM Plex Mono", monospace' : '700 22px "IBM Plex Mono", monospace';
            ctx.fillStyle = pl.winner ? emText : inkStrong;
            ctx.fillText(String(pl.score), scoreRightX, py + 23);
            ctx.font = '700 12.5px "IBM Plex Mono", monospace';
            ctx.fillStyle = pl.winner ? emText : (pPerf.grade === 'F' ? rsText : inkMuted);
            ctx.fillText(shortMargin, scoreRightX, py + 41);
          } else {
            ctx.font = pl.winner ? '800 24px "IBM Plex Mono", monospace' : '700 22px "IBM Plex Mono", monospace';
            ctx.fillStyle = pl.winner ? emText : inkStrong;
            ctx.textBaseline = 'middle';
            ctx.fillText(String(pl.score), scoreRightX, rowMid);
          }
          ctx.restore();
        }
        py += 56;
      });
    }

    curY += ch + cardGap;
  });

  // 4) Balance de la Jornada en panel elevado a juego (limpio, sin pastillas redundantes)
  ctx.save();
  ctx.font = '800 12.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  ctx.fillText('BALANCE DE LA JORNADA', padX, balanceTop + 10);
  if (coopTotalToday > 0) {
    const allOk = coopWinsToday === coopTotalToday;
    ctx.textAlign = 'right';
    ctx.fillStyle = allOk ? emText : rsText;
    ctx.fillText(`COOP ${coopWinsToday}/${coopTotalToday}${allOk ? ' ✓' : ''}`, W - padX, balanceTop + 10);
  }
  ctx.restore();

  const bBoxY = balanceTop + 26;
  drawEditorialPanelBox(ctx, padX, bBoxY, innerW, balanceCardH, 18, isDark);

  let rowTop = bBoxY + 18;
  if (hasCompBalance && hasDomBar) {
    const domW = innerW - 44;
    const winPlayersForBar = tallyAll.filter((t) => t.wins > 0);
    const segGap = winPlayersForBar.length > 1 ? 5 : 0;
    const availW = domW - segGap * Math.max(0, winPlayersForBar.length - 1);
    let sx = padX + 22;
    winPlayersForBar.forEach((t) => {
      const pCol = isDark ? getPlayerColorOnDark(t.name) : getPlayerColor(t.name);
      const sw = Math.max(18, Math.round((t.wins / totalCompWins) * availW));
      canvasRoundRect(ctx, sx, rowTop, Math.min(sw, padX + 22 + domW - sx), 6.5, 3.25);
      ctx.fillStyle = pCol;
      ctx.fill();
      sx += sw + segGap;
    });
    rowTop += 22;
  }

  if (hasCompBalance) {
    const tCount = tallyList.length;
    const colW = (innerW - 44) / tCount;
    tallyList.forEach((t, i) => {
      const cx = padX + 22 + i * colW;
      const pCol = isDark ? getPlayerColorOnDark(t.name) : getPlayerColor(t.name);
      const isLeader = maxDayWins > 0 && t.wins === maxDayWins;
      if (i > 0) {
        ctx.fillStyle = ruleLight;
        ctx.fillRect(cx, rowTop + 6, 1, 60);
      }
      const tx = cx + (i > 0 ? 22 : 0);
      ctx.save();
      ctx.beginPath(); ctx.arc(tx + 4.5, rowTop + 20, 4.5, 0, Math.PI * 2); ctx.fillStyle = pCol; ctx.fill();
      ctx.font = `800 ${tCount >= 4 ? 16 : 18}px "Space Grotesk", "Manrope", sans-serif`;
      ctx.fillStyle = inkStrong;
      const nm = canvasTruncateText(ctx, t.name, colW - (i > 0 ? 44 : 24) - (isLeader ? 20 : 0));
      ctx.fillText(nm, tx + 15, rowTop + 25);
      if (isLeader) {
        canvasDrawRoundedStar(ctx, tx + 15 + ctx.measureText(nm).width + 11.5, canvasGetTextVisualMidY(ctx, rowTop + 25, 'H', -6), 12, isDark ? '#FBBF24' : '#D97706');
      }
      const vTxt = `${t.wins}V`;
      ctx.font = `800 ${tCount >= 4 ? 22 : 26}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = isLeader ? gdText : inkStrong;
      ctx.fillText(vTxt, tx, rowTop + 60);
      const vw = ctx.measureText(vTxt).width;
      ctx.font = '600 13.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = inkMuted;
      ctx.fillText(`de ${t.plays}p`, tx + vw + 8, rowTop + 59);
      ctx.restore();
    });
  } else {
    ctx.save();
    ctx.font = '700 19px "Space Grotesk", sans-serif';
    ctx.fillStyle = inkStrong;
    const msg = coopWinsToday === coopTotalToday
      ? `Pleno cooperativo en mesa · ${coopWinsToday}/${coopTotalToday} superadas`
      : `${coopWinsToday} de ${coopTotalToday} misiones cooperativas superadas`;
    ctx.fillText(canvasTruncateText(ctx, msg, innerW - 44), padX + 22, bBoxY + 42);
    ctx.restore();
  }

  // 5) Pie editorial limpio
  const leftFoot = `${sessionData.totalPlays} ${sessionData.totalPlays === 1 ? 'partida registrada' : 'partidas registradas'}${sessionData.subtitle ? ` · ${sessionData.subtitle}` : ''}`;
  drawEditorialBrandFooter(ctx, W, footerY, leftFoot, isDark, false);
  return canvas;
}

// =========================================================================
// 3. RESUMEN DE SESIÓN (COPA DE LA NOCHE) — CON CLARO/OSCURO + CORONA A LA DERECHA
// =========================================================================
function buildSessionCardCanvas(sessionData, theme = 'dark', style = 'editorial') {
  if (style === 'editorial') {
    return buildEditorialSessionCardCanvas(sessionData, theme);
  }
  const pal = getShareThemePalette(theme);
  const W = 1080;
  const players = (sessionData.rankedPlayers || []).slice(0, 6);
  const matches = (sessionData.matches || []).slice(0, 8);
  let calcY = 542;
  let sessionContentBottom = 502;
  if (players.length > 0) {
    calcY += 26 + players.length * 96;
    sessionContentBottom = calcY - 16;
  }
  if (matches.length > 0) {
    calcY += 20 + 24 + matches.length * 64;
    sessionContentBottom = calcY - 10;
  }
  const H = sessionContentBottom + 124;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);
  const fmtPts = (v) => (Number(v) || 0).toFixed(1);

  drawCanvasBackground(ctx, W, H, pal, '#10B981', '#D97706');

  ctx.save();
  canvasRoundRect(ctx, 64, 68, W - 128, 434, 34);
  const hGrad = ctx.createLinearGradient(64, 68, W - 64, 502);
  hGrad.addColorStop(0, pal.heroTop);
  hGrad.addColorStop(1, pal.heroBot);
  ctx.fillStyle = hGrad;
  ctx.fill();
  ctx.clip();
  const rail = ctx.createLinearGradient(64, 68, W - 64, 68);
  rail.addColorStop(0, '#10B981');
  rail.addColorStop(1, '#FBBF24');
  ctx.fillStyle = rail;
  ctx.fillRect(64, 68, W - 128, 10);
  ctx.restore();

  canvasRoundRect(ctx, 64, 68, W - 128, 434, 34);
  ctx.strokeStyle = pal.heroStroke;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.font = '800 20px "IBM Plex Mono", "Space Grotesk", monospace';
  ctx.fillStyle = pal.goldText;
  ctx.fillText(sessionData.kind === 'velada' ? 'COPA DE LA VELADA' : 'COPA DE LA JORNADA', 106, 122);

  ctx.font = '800 48px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = pal.inkStrong;
  ctx.fillText(canvasTruncateText(ctx, sessionData.subtitle ? `${sessionData.title} · ${sessionData.subtitle.replace(/^Mesa:\s*/i, '')}` : sessionData.title, W - 212), 106, 182);

  const kpis = [
    { l: 'PARTIDAS', v: String(sessionData.totalPlays) },
    { l: 'EN MESA',  v: String(sessionData.durLabel || '—') },
    { l: 'JUEGOS',   v: String(sessionData.uniqueGamesCount) },
  ];
  const kw = (W - 212 - 28) / 3;
  kpis.forEach((k, i) => {
    const kx = 106 + i * (kw + 14);
    canvasRoundRect(ctx, kx, 214, kw, 94, 20);
    ctx.fillStyle = pal.cardBgAlt;
    ctx.fill();
    ctx.strokeStyle = pal.cardStroke;
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.font = '700 17px "IBM Plex Mono", monospace';
    ctx.fillStyle = pal.inkMuted;
    ctx.fillText(k.l, kx + 22, 246);
    ctx.font = '800 35px "Space Grotesk", sans-serif';
    ctx.fillStyle = pal.inkStrong;
    ctx.fillText(k.v, kx + 22, 290);
  });

  const mvpY = 334;
  canvasRoundRect(ctx, 106, mvpY, W - 212, 130, 24);
  ctx.fillStyle = pal.winBoxBg;
  ctx.fill();
  ctx.strokeStyle = pal.winBoxStroke;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  if (sessionData.mvp?.kind === 'mvp') {
    const mp = sessionData.mvp.player;
    const prof = getPlayerProfile(mp.name);
    ctx.beginPath();
    ctx.arc(164, mvpY + 65, 31, 0, Math.PI * 2);
    ctx.fillStyle = prof.color;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = pal.isLight ? '#F59E0B' : 'rgba(251, 191, 36, 0.72)';
    ctx.stroke();
    ctx.font = '800 22px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(prof.initials, 164, mvpY + 73);
    ctx.textAlign = 'left';

    ctx.font = '800 18px "IBM Plex Mono", sans-serif';
    ctx.fillStyle = pal.goldText;
    ctx.fillText('MVP DE LA SESIÓN', 214, mvpY + 44);
    ctx.font = '800 38px "Space Grotesk", sans-serif';
    ctx.fillStyle = pal.inkStrong;
    const mpName = canvasTruncateText(ctx, mp.name, 390);
    ctx.fillText(mpName, 214, mvpY + 94);
    canvasDrawCrown(ctx, 214 + ctx.measureText(mpName).width + 12, mvpY + 64, 26, pal.crownColor);

    ctx.textAlign = 'right';
    ctx.font = '800 38px "Space Grotesk", sans-serif';
    ctx.fillStyle = pal.goldStrong;
    ctx.fillText(`${fmtPts(mp.sessionPts)} pts`, W - 134, mvpY + 66);
    ctx.font = '700 21px "IBM Plex Mono", monospace';
    ctx.fillStyle = pal.inkMuted;
    ctx.fillText(`${mp.wins}V/${mp.plays}P · ${mp.winRate}%`, W - 134, mvpY + 102);
    ctx.textAlign = 'left';
  } else if (sessionData.mvp?.kind === 'tie') {
    ctx.font = '800 18px "IBM Plex Mono", sans-serif';
    ctx.fillStyle = pal.goldText;
    ctx.fillText('EMPATE EN CABEZA', 134, mvpY + 44);
    ctx.font = '800 32px "Space Grotesk", sans-serif';
    ctx.fillStyle = pal.inkStrong;
    ctx.fillText(canvasTruncateText(ctx, sessionData.mvp.players.map((p) => p.name).join(' · '), W - 380), 134, mvpY + 94);
    ctx.textAlign = 'right';
    ctx.font = '800 36px "Space Grotesk", sans-serif';
    ctx.fillStyle = pal.goldStrong;
    ctx.fillText(`${fmtPts(sessionData.mvp.sessionPts)} pts`, W - 134, mvpY + 76);
    ctx.textAlign = 'left';
  } else {
    ctx.font = '800 28px "Space Grotesk", sans-serif';
    ctx.fillStyle = pal.inkStrong;
    ctx.fillText(`${sessionData.totalPlays} partidas jugadas en equipo`, 134, mvpY + 74);
  }

  let curY = 542;
  if (players.length > 0) {
    ctx.font = '800 20px "IBM Plex Mono", monospace';
    ctx.fillStyle = pal.inkMuted;
    ctx.fillText('TOP DE LA SESIÓN · COPA DE LA NOCHE', 68, curY);
    curY += 26;

    players.forEach((pl, idx) => {
      const prof = getPlayerProfile(pl.name);
      const isTop = sessionData.mvp?.kind === 'mvp'
        ? sessionData.mvp.player.key === pl.key
        : (sessionData.mvp?.kind === 'tie' && sessionData.mvp.players.some((t) => t.key === pl.key));
      canvasRoundRect(ctx, 64, curY, W - 128, 80, 20);
      ctx.fillStyle = isTop ? pal.rowWinBg : pal.rowBg;
      ctx.fill();
      ctx.strokeStyle = isTop ? pal.rowWinStroke : pal.rowStroke;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      canvasRoundRect(ctx, 64, curY + 14, 7, 52, 4);
      ctx.fillStyle = prof.color;
      ctx.fill();

      ctx.font = '800 22px "IBM Plex Mono", monospace';
      ctx.fillStyle = isTop ? pal.goldText : pal.inkDim;
      ctx.fillText(isTop ? '#1' : `#${idx + 1}`, 94, curY + 48);

      ctx.beginPath();
      ctx.arc(158, curY + 40, 22, 0, Math.PI * 2);
      ctx.fillStyle = prof.color;
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.font = '800 18px "Space Grotesk", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(prof.initials, 158, curY + 47);
      ctx.textAlign = 'left';

      ctx.font = '800 28px "Space Grotesk", sans-serif';
      ctx.fillStyle = pal.inkStrong;
      const nm = canvasTruncateText(ctx, pl.name, 380);
      ctx.fillText(nm, 198, curY + 50);
      if (isTop) {
        canvasDrawCrown(ctx, 198 + ctx.measureText(nm).width + 10, curY + 26, 22, pal.crownColor);
      }

      const ptsTxt = `${fmtPts(pl.sessionPts)} pts`;
      canvasRoundRect(ctx, W - 216, curY + 20, 124, 40, 12);
      ctx.fillStyle = isTop ? pal.winBoxBg : pal.chipBg;
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.font = '800 21px "IBM Plex Mono", monospace';
      ctx.fillStyle = isTop ? pal.goldStrong : pal.inkStrong;
      ctx.fillText(ptsTxt, W - 154, curY + 47);

      ctx.textAlign = 'right';
      ctx.font = '700 22px "IBM Plex Mono", monospace';
      ctx.fillStyle = pal.inkMuted;
      ctx.fillText(`${pl.wins}V/${pl.plays}P`, W - 236, curY + 48);
      ctx.textAlign = 'left';
      curY += 96;
    });
  }

  if (matches.length > 0) {
    curY += 20;
    ctx.font = '800 20px "IBM Plex Mono", monospace';
    ctx.fillStyle = pal.inkMuted;
    ctx.fillText('JUEGOS EN MESA', 68, curY);
    curY += 24;

    matches.forEach((m, i) => {
      const g = getGameById(m.gameId);
      canvasRoundRect(ctx, 64, curY, W - 128, 54, 14);
      ctx.fillStyle = pal.cardBg;
      ctx.fill();
      ctx.strokeStyle = pal.cardStroke;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(92, curY + 27, 7, 0, Math.PI * 2);
      ctx.fillStyle = g.color || '#10B981';
      ctx.fill();

      ctx.font = '700 22px "Space Grotesk", sans-serif';
      ctx.fillStyle = pal.inkStrong;
      ctx.fillText(canvasTruncateText(ctx, `${i + 1}. ${m.gameName}`, 480), 114, curY + 35);

      ctx.textAlign = 'right';
      ctx.font = '600 20px "Manrope", sans-serif';
      ctx.fillStyle = pal.inkMuted;
      const winStr = getMatchScoringType(m) === 'coop'
        ? (m.meta?.coopWon ? 'Superado' : 'Derrota')
        : `${m.winnerLabel || '—'}${m.topScore !== null && m.topScore !== undefined && m.topScore !== '' ? ` · ${m.topScore}p` : ''}`;
      ctx.fillText(canvasTruncateText(ctx, winStr, 360), W - 92, curY + 35);
      ctx.textAlign = 'left';
      curY += 64;
    });
  }

  drawCenteredBrandFooter(ctx, W, H, pal, sessionContentBottom);

  return canvas;
}


// =========================================================================
// 3B. RESUMEN DE SESIÓN (COPA DE LA NOCHE) — MODO EDITORIAL
// =========================================================================
function buildEditorialSessionCardCanvas(sessionData, theme = 'dark') {
  const isDark = theme !== 'light';
  const W = 1080;
  const padX = 64;
  const innerW = W - padX * 2;
  const players = (sessionData.rankedPlayers || []).slice(0, 6);
  const matches = (sessionData.matches || []).slice(0, 8);
  const fmtPts = (v) => (Number(v) || 0).toFixed(1);

  const mastheadH = 382;
  let curEnd = mastheadH + 34;
  if (players.length > 0) curEnd += 30 + players.length * 64 + 26;
  if (matches.length > 0) curEnd += 30 + matches.length * 50;
  const footerY = curEnd + 46;
  const H = footerY + 42;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);
  const inkStrong = isDark ? '#F8FAFC' : '#141716';
  const inkBody = isDark ? '#CBD5E1' : '#27302E';
  const inkMuted = isDark ? '#94A3B8' : '#6B7280';
  const inkDim = isDark ? '#64748B' : '#9CA3AF';
  const ruleStrong = isDark ? 'rgba(255,255,255,0.22)' : '#141716';
  const ruleLight = isDark ? 'rgba(255,255,255,0.09)' : 'rgba(20,23,22,0.12)';
  const gdText = isDark ? '#FDE68A' : '#B45309';

  ctx.fillStyle = isDark ? '#080C0E' : '#F4F1EA';
  ctx.fillRect(0, 0, W, H);
  drawEditorialPaperGrain(ctx, 0, 0, W, H, isDark);

  ctx.save();
  if (isDark) {
    const rail = ctx.createLinearGradient(0, 0, W, 0);
    rail.addColorStop(0, '#10B981');
    rail.addColorStop(1, '#FBBF24');
    ctx.fillStyle = rail;
    ctx.fillRect(0, 0, W, 6);
  } else {
    const mh = ctx.createLinearGradient(0, 0, W, mastheadH);
    mh.addColorStop(0, '#0C1317');
    mh.addColorStop(1, '#101A17');
    ctx.fillStyle = mh;
    ctx.fillRect(0, 0, W, mastheadH);
    drawEditorialPaperGrain(ctx, 0, 0, W, mastheadH, true);
    ctx.fillStyle = '#10B981';
    ctx.fillRect(0, mastheadH - 4, W, 4);
  }
  ctx.restore();

  ctx.save();
  ctx.font = '800 13.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#FDE68A';
  ctx.fillText(sessionData.kind === 'velada' ? 'COPA DE LA VELADA' : 'COPA DE LA JORNADA', padX, 50);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.48)';
  ctx.fillText(`${sessionData.totalPlays}P · ${sessionData.durLabel || '—'} · ${sessionData.uniqueGamesCount} JUEGOS`.toUpperCase(), W - padX, 50);
  ctx.restore();

  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(padX, 70, innerW, 1);

  ctx.save();
  ctx.font = '800 50px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  const hdrTitle = sessionData.subtitle ? `${sessionData.title} · ${sessionData.subtitle.replace(/^Mesa:\s*/i, '')}` : sessionData.title;
  ctx.fillText(canvasTruncateText(ctx, hdrTitle, innerW), padX, 140);
  ctx.restore();

  const mvpY = 178;
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(padX, mvpY, innerW, 1);

  ctx.save();
  if (sessionData.mvp?.kind === 'mvp') {
    const mp = sessionData.mvp.player;
    ctx.font = '800 12.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#FDE68A';
    ctx.fillText('MVP DE LA SESIÓN', padX, mvpY + 34);
    ctx.font = '800 46px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    const mpNm = canvasTruncateText(ctx, mp.name, 480);
    ctx.fillText(mpNm, padX, mvpY + 88);
    canvasDrawRoundedStar(ctx, padX + ctx.measureText(mpNm).width + 22, canvasGetTextVisualMidY(ctx, mvpY + 88, 'H', -15), 20, '#FBBF24');

    ctx.textAlign = 'right';
    ctx.font = '800 44px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#FDE68A';
    ctx.fillText(`${fmtPts(mp.sessionPts)} pts`, W - padX, mvpY + 72);
    ctx.font = '600 15px "IBM Plex Mono", monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillText(`${mp.wins}V/${mp.plays}P · ${mp.winRate}%`, W - padX, mvpY + 102);
  } else if (sessionData.mvp?.kind === 'tie') {
    ctx.font = '800 12.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#FDE68A';
    ctx.fillText('EMPATE EN CABEZA', padX, mvpY + 34);
    ctx.font = '800 36px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(canvasTruncateText(ctx, sessionData.mvp.players.map((p) => p.name).join(' · '), 560), padX, mvpY + 84);
    ctx.textAlign = 'right';
    ctx.font = '800 40px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#FDE68A';
    ctx.fillText(`${fmtPts(sessionData.mvp.sessionPts)} pts`, W - padX, mvpY + 82);
  } else {
    ctx.font = '700 30px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(`${sessionData.totalPlays} partidas jugadas en equipo`, padX, mvpY + 72);
  }
  ctx.restore();

  let cy = mastheadH + 34;
  if (players.length > 0) {
    ctx.save();
    ctx.font = '800 12.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = inkMuted;
    ctx.fillText('TOP DE LA SESIÓN · COPA DE LA NOCHE', padX, cy + 12);
    ctx.restore();
    cy += 30;
    ctx.fillStyle = ruleStrong;
    ctx.fillRect(padX, cy - 2, innerW, 2);

    players.forEach((pl, idx) => {
      const isTop = sessionData.mvp?.kind === 'mvp'
        ? sessionData.mvp.player.key === pl.key
        : (sessionData.mvp?.kind === 'tie' && sessionData.mvp.players.some((t) => t.key === pl.key));
      const pCol = isDark ? getPlayerColorOnDark(pl.name) : getPlayerColor(pl.name);
      const midY = cy + 32;
      if (isTop) {
        ctx.fillStyle = isDark ? 'rgba(251,191,36,0.06)' : 'rgba(20,23,22,0.032)';
        ctx.fillRect(padX, cy, innerW, 64);
      }
      ctx.save();
      ctx.textBaseline = 'middle';
      ctx.font = '800 15px "IBM Plex Mono", monospace';
      ctx.fillStyle = isTop ? gdText : inkDim;
      ctx.fillText(isTop ? '#1' : `#${idx + 1}`, padX, midY);

      ctx.beginPath();
      ctx.arc(padX + 48, midY, 5, 0, Math.PI * 2);
      ctx.fillStyle = pCol;
      ctx.fill();

      ctx.font = isTop ? '800 22px "Space Grotesk", sans-serif' : '700 20px "Manrope", sans-serif';
      ctx.fillStyle = isTop ? inkStrong : inkBody;
      const nm = canvasTruncateText(ctx, pl.name, 420);
      ctx.fillText(nm, padX + 64, midY);
      if (isTop) {
        canvasDrawRoundedStar(ctx, padX + 64 + ctx.measureText(nm).width + 13, canvasGetTextVisualMidY(ctx, midY, 'H', 0), 13.5, isDark ? '#FBBF24' : '#D97706');
      }

      ctx.textAlign = 'right';
      ctx.font = '800 22px "IBM Plex Mono", monospace';
      ctx.fillStyle = isTop ? gdText : inkStrong;
      ctx.fillText(`${fmtPts(pl.sessionPts)} pts`, W - padX, midY);
      ctx.font = '600 15px "IBM Plex Mono", monospace';
      ctx.fillStyle = inkMuted;
      ctx.fillText(`${pl.wins}V/${pl.plays}P`, W - padX - 138, midY);
      ctx.restore();

      const isLast = idx === players.length - 1;
      ctx.fillStyle = isLast ? ruleStrong : ruleLight;
      ctx.fillRect(padX, cy + 64 - (isLast ? 2 : 1), innerW, isLast ? 2 : 1);
      cy += 64;
    });
    cy += 26;
  }

  if (matches.length > 0) {
    ctx.save();
    ctx.font = '800 12.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = inkMuted;
    ctx.fillText('JUEGOS EN MESA', padX, cy + 12);
    ctx.restore();
    cy += 30;
    ctx.fillStyle = ruleStrong;
    ctx.fillRect(padX, cy - 2, innerW, 2);

    matches.forEach((m, i) => {
      const g = getGameById(m.gameId);
      const midY = cy + 25;
      ctx.save();
      ctx.textBaseline = 'middle';
      ctx.beginPath();
      ctx.arc(padX + 6, midY, 5, 0, Math.PI * 2);
      ctx.fillStyle = g.color || '#10B981';
      ctx.fill();

      ctx.font = '700 19px "Space Grotesk", sans-serif';
      ctx.fillStyle = inkStrong;
      ctx.fillText(canvasTruncateText(ctx, `${String(i + 1).padStart(2, '0')} · ${m.gameName}`, 520), padX + 22, midY);

      ctx.textAlign = 'right';
      ctx.font = '600 16px "IBM Plex Mono", monospace';
      ctx.fillStyle = inkMuted;
      const winStr = getMatchScoringType(m) === 'coop'
        ? (m.meta?.coopWon ? 'Superado' : 'Derrota')
        : `${m.winnerLabel || '—'}${m.topScore !== null && m.topScore !== undefined && m.topScore !== '' ? ` · ${m.topScore}p` : ''}`;
      ctx.fillText(canvasTruncateText(ctx, winStr, 360), W - padX, midY);
      ctx.restore();

      const isLast = i === matches.length - 1;
      ctx.fillStyle = isLast ? ruleStrong : ruleLight;
      ctx.fillRect(padX, cy + 50 - (isLast ? 2 : 1), innerW, isLast ? 2 : 1);
      cy += 50;
    });
  }

  drawEditorialBrandFooter(ctx, W, footerY, `${sessionData.totalPlays} partidas · ${sessionData.title}`, isDark, false);
  return canvas;
}

// =========================================================================
// 4. RESUMEN PERIÓDICO DE STATS (MES / AÑO / HISTÓRICO) — CON CLARO/OSCURO
// =========================================================================
function buildRecapCardCanvas({ title, subtitle, matches, playerCtx = null, theme = 'dark', style = 'editorial' }) {
  if (style === 'editorial') {
    return buildEditorialRecapCardCanvas({ title, subtitle, matches, playerCtx, theme });
  }
  const pal = getShareThemePalette(theme);
  const W = 1080;
  const H = 1350;
  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  drawCanvasBackground(ctx, W, H, pal, '#10B981', '#D97706');

  const topRail = ctx.createLinearGradient(74, 36, W - 74, 36);
  topRail.addColorStop(0, '#10B981');
  topRail.addColorStop(0.5, '#FBBF24');
  topRail.addColorStop(1, '#7C3AED');
  ctx.fillStyle = topRail;
  ctx.fillRect(140, 36, W - 280, 5);

  canvasDrawBrandHex(ctx, 102, 112, 28, pal.isLight);
  ctx.font = '800 22px "IBM Plex Mono", "Space Grotesk", monospace';
  ctx.fillStyle = pal.goldText;
  ctx.fillText('RESUMEN DE MESA', 148, 120);

  ctx.font = '800 60px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = pal.inkStrong;
  ctx.fillText(canvasTruncateText(ctx, title, W - 148), 74, 212);

  ctx.font = '600 25px "Manrope", sans-serif';
  ctx.fillStyle = pal.inkMuted;
  ctx.fillText(canvasTruncateText(ctx, subtitle, W - 148), 74, 256);

  const totalPlays = matches.length;
  const totalMins = matches.reduce((s, m) => s + (Number(m.duration) || 0), 0);
  const totalHours = (totalMins / 60).toFixed(1);
  const uniqueGames = new Set(matches.map((m) => m.gameId)).size;
  const rankData = computeGamerRank(matches);

  const kpis = [
    { label: 'PARTIDAS', val: String(totalPlays), accent: '#10B981' },
    { label: 'HORAS EN MESA', val: `${totalHours}h`, accent: '#0284C7' },
    { label: 'JUEGOS', val: String(uniqueGames), accent: '#F59E0B' },
    { label: 'RANGO', val: `Nv. ${rankData.level}`, accent: '#7C3AED' },
  ];

  const cardW = (W - 148 - 36) / 4;
  kpis.forEach((k, i) => {
    const x = 74 + i * (cardW + 12);
    const y = 302;
    canvasRoundRect(ctx, x, y, cardW, 146, 24);
    ctx.fillStyle = pal.cardBg;
    ctx.fill();
    ctx.strokeStyle = pal.cardStroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    canvasRoundRect(ctx, x + 22, y + 18, 36, 4, 2);
    ctx.fillStyle = k.accent;
    ctx.fill();

    ctx.font = '800 17px "IBM Plex Mono", "Manrope", monospace';
    ctx.fillStyle = pal.inkMuted;
    ctx.fillText(k.label, x + 22, y + 52);

    ctx.font = '800 44px "Space Grotesk", sans-serif';
    ctx.fillStyle = pal.inkStrong;
    ctx.fillText(k.val, x + 22, y + 114);
  });

  const gCounts = {};
  matches.forEach((m) => { gCounts[m.gameId] = (gCounts[m.gameId] || 0) + 1; });
  const topGames = Object.entries(gCounts)
    .map(([gid, c]) => ({ game: getGameById(gid), count: c }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  const maxGamePlays = Math.max(1, ...topGames.map((x) => x.count));

  let curY = 496;
  ctx.font = '800 22px "IBM Plex Mono", "Space Grotesk", monospace';
  ctx.fillStyle = pal.inkMuted;
  ctx.fillText('TOP JUEGOS EN MESA', 74, curY);
  curY += 22;

  canvasRoundRect(ctx, 74, curY, W - 148, 386, 28);
  ctx.fillStyle = pal.cardBg;
  ctx.fill();
  ctx.strokeStyle = pal.cardStroke;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  topGames.forEach((item, idx) => {
    const ry = curY + 46 + idx * 69;
    ctx.font = '800 21px "IBM Plex Mono", monospace';
    ctx.fillStyle = pal.inkDim;
    ctx.fillText(`0${idx + 1}`, 104, ry);

    ctx.font = '700 26px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = pal.inkStrong;
    ctx.fillText(canvasTruncateText(ctx, item.game.name, 490), 158, ry);

    ctx.textAlign = 'right';
    ctx.font = '700 22px "IBM Plex Mono", monospace';
    ctx.fillStyle = pal.inkBody;
    ctx.fillText(`${item.count}p`, W - 108, ry);
    ctx.textAlign = 'left';

    const barX = 158, barY = ry + 14, barW = W - 266;
    canvasRoundRect(ctx, barX, barY, barW, 11, 6);
    ctx.fillStyle = pal.barTrack;
    ctx.fill();
    const fillW = Math.max(24, Math.round((item.count / maxGamePlays) * barW));
    canvasRoundRect(ctx, barX, barY, fillW, 11, 6);
    ctx.fillStyle = item.game.color || '#10B981';
    ctx.fill();
  });

  const pMap = {};
  const hasCompInRecap = matches.some((m) => getMatchScoringType(m) !== 'coop');
  matches.forEach((m) => {
    const isCoop = getMatchScoringType(m) === 'coop';
    if (hasCompInRecap && isCoop) return;
    (m.players || []).forEach((p) => {
      const n = (p.name || '').trim();
      if (!n) return;
      if (playerCtx?.allowedKeys && !playerCtx.allowedKeys.has(normName(n))) return;
      if (!pMap[n]) pMap[n] = { name: n, plays: 0, wins: 0 };
      pMap[n].plays++;
      if (p.winner) pMap[n].wins++;
    });
  });

  const topPlayers = Object.values(pMap)
    .sort((a, b) => (b.wins - a.wins) || (b.plays - a.plays))
    .slice(0, 3);

  curY += 438;
  ctx.font = '800 22px "IBM Plex Mono", "Space Grotesk", monospace';
  ctx.fillStyle = pal.inkMuted;
  ctx.fillText('PODIO DE JUGADORES DEL PERIODO', 74, curY);
  curY += 22;

  const pCardW = (W - 148 - 28) / 3;
  topPlayers.forEach((pl, idx) => {
    const px = 74 + idx * (pCardW + 14);
    const prof = getPlayerProfile(pl.name);
    const rate = pl.plays > 0 ? Math.round((pl.wins / pl.plays) * 100) : 0;

    canvasRoundRect(ctx, px, curY, pCardW, 218, 26);
    ctx.fillStyle = idx === 0 ? pal.rowWinBg : pal.cardBg;
    ctx.fill();
    ctx.strokeStyle = idx === 0 ? pal.rowWinStroke : pal.cardStroke;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(px + 50, curY + 52, 24, 0, Math.PI * 2);
    ctx.fillStyle = prof.color;
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.font = '800 20px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(prof.initials, px + 50, curY + 59);
    ctx.textAlign = 'left';

    ctx.font = '800 20px "IBM Plex Mono", monospace';
    ctx.fillStyle = idx === 0 ? pal.goldText : pal.inkDim;
    ctx.fillText(`#${idx + 1}`, px + 84, curY + 59);

    ctx.font = '800 27px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = pal.inkStrong;
    const nm = canvasTruncateText(ctx, pl.name, pCardW - 72);
    ctx.fillText(nm, px + 24, curY + 118);
    if (idx === 0) {
      canvasDrawCrown(ctx, px + 24 + ctx.measureText(nm).width + 8, curY + 95, 22, pal.crownColor);
    }

    ctx.font = '800 25px "IBM Plex Mono", monospace';
    ctx.fillStyle = pal.emeraldText;
    ctx.fillText(`${pl.wins}V / ${pl.plays}P`, px + 24, curY + 158);

    ctx.font = '600 19px "Manrope", sans-serif';
    ctx.fillStyle = pal.inkMuted;
    ctx.fillText(`${rate}% victorias`, px + 24, curY + 190);
  });

  drawCenteredBrandFooter(ctx, W, H, pal, 1196);

  return canvas;
}


// =========================================================================
// 4B. RESUMEN PERIÓDICO (MES / AÑO / HISTÓRICO) — MODO EDITORIAL
// =========================================================================
function buildEditorialRecapCardCanvas({ title, subtitle, matches, playerCtx = null, theme = 'dark' }) {
  const isDark = theme !== 'light';
  const W = 1080;
  const H = 1350;
  const padX = 64;
  const innerW = W - padX * 2;
  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  const inkStrong = isDark ? '#F8FAFC' : '#141716';
  const inkBody = isDark ? '#CBD5E1' : '#27302E';
  const inkMuted = isDark ? '#94A3B8' : '#6B7280';
  const inkDim = isDark ? '#64748B' : '#9CA3AF';
  const ruleStrong = isDark ? 'rgba(255,255,255,0.22)' : '#141716';
  const ruleLight = isDark ? 'rgba(255,255,255,0.09)' : 'rgba(20,23,22,0.12)';
  const emText = isDark ? '#34D399' : '#047857';
  const gdText = isDark ? '#FDE68A' : '#B45309';

  const mastheadH = 360;
  ctx.fillStyle = isDark ? '#080C0E' : '#F4F1EA';
  ctx.fillRect(0, 0, W, H);
  drawEditorialPaperGrain(ctx, 0, 0, W, H, isDark);

  ctx.save();
  if (isDark) {
    const rail = ctx.createLinearGradient(0, 0, W, 0);
    rail.addColorStop(0, '#10B981');
    rail.addColorStop(0.5, '#FBBF24');
    rail.addColorStop(1, '#7C3AED');
    ctx.fillStyle = rail;
    ctx.fillRect(0, 0, W, 6);
  } else {
    const mh = ctx.createLinearGradient(0, 0, W, mastheadH);
    mh.addColorStop(0, '#0C1317');
    mh.addColorStop(1, '#121C18');
    ctx.fillStyle = mh;
    ctx.fillRect(0, 0, W, mastheadH);
    drawEditorialPaperGrain(ctx, 0, 0, W, mastheadH, true);
    const borderG = ctx.createLinearGradient(0, mastheadH, W, mastheadH);
    borderG.addColorStop(0, '#10B981');
    borderG.addColorStop(1, '#FBBF24');
    ctx.fillStyle = borderG;
    ctx.fillRect(0, mastheadH - 4, W, 4);
  }
  ctx.restore();

  ctx.save();
  ctx.font = '800 13.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#FDE68A';
  ctx.fillText('RESUMEN DE MESA', padX, 50);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.48)';
  ctx.fillText(canvasTruncateText(ctx, String(subtitle || '').toUpperCase(), 480), W - padX, 50);
  ctx.restore();

  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(padX, 72, innerW, 1);

  ctx.save();
  ctx.font = '800 60px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(canvasTruncateText(ctx, title, innerW), padX, 152);
  ctx.restore();

  const totalPlays = matches.length;
  const totalMins = matches.reduce((s, m) => s + (Number(m.duration) || 0), 0);
  const totalHours = (totalMins / 60).toFixed(1);
  const uniqueGames = new Set(matches.map((m) => m.gameId)).size;
  const rankData = computeGamerRank(matches);

  const kpiY = 200;
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(padX, kpiY, innerW, 1);

  const kpis = [
    { label: 'PARTIDAS', val: String(totalPlays), col: '#FFFFFF' },
    { label: 'HORAS', val: `${totalHours}h`, col: '#7DD3FC' },
    { label: 'JUEGOS', val: String(uniqueGames), col: '#FDE68A' },
    { label: 'RANGO', val: `Nv. ${rankData.level}`, col: '#C4B5FD' },
  ];
  const kw = innerW / 4;
  kpis.forEach((k, i) => {
    const kx = padX + i * kw;
    if (i > 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(kx, kpiY + 20, 1, 88);
    }
    const tx = kx + (i > 0 ? 24 : 0);
    ctx.save();
    ctx.font = '800 44px "Space Grotesk", sans-serif';
    ctx.fillStyle = k.col;
    ctx.fillText(k.val, tx, kpiY + 68);
    ctx.font = '700 12.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.48)';
    ctx.fillText(k.label, tx, kpiY + 96);
    ctx.restore();
  });

  // Top 5 juegos
  const gCounts = {};
  matches.forEach((m) => { gCounts[m.gameId] = (gCounts[m.gameId] || 0) + 1; });
  const topGames = Object.entries(gCounts)
    .map(([gid, c]) => ({ game: getGameById(gid), count: c }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  const maxGamePlays = Math.max(1, ...topGames.map((x) => x.count));

  let cy = mastheadH + 42;
  ctx.save();
  ctx.font = '800 13px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  ctx.fillText('TOP JUEGOS EN MESA', padX, cy + 10);
  ctx.restore();
  cy += 28;
  ctx.fillStyle = ruleStrong;
  ctx.fillRect(padX, cy, innerW, 2);

  topGames.forEach((item, idx) => {
    const ry = cy + 16 + idx * 78;
    ctx.save();
    ctx.font = '800 16px "IBM Plex Mono", monospace';
    ctx.fillStyle = inkDim;
    ctx.fillText(`0${idx + 1}`, padX, ry + 22);

    ctx.font = '800 24px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = inkStrong;
    ctx.fillText(canvasTruncateText(ctx, item.game.name, 620), padX + 46, ry + 23);

    ctx.textAlign = 'right';
    ctx.font = '800 20px "IBM Plex Mono", monospace';
    ctx.fillStyle = inkBody;
    ctx.fillText(`${item.count}p`, W - padX, ry + 22);
    ctx.restore();

    const barX = padX + 46;
    const barW = innerW - 46;
    canvasRoundRect(ctx, barX, ry + 38, barW, 8, 4);
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(20,23,22,0.08)';
    ctx.fill();
    const fillW = Math.max(20, Math.round((item.count / maxGamePlays) * barW));
    canvasRoundRect(ctx, barX, ry + 38, fillW, 8, 4);
    ctx.fillStyle = item.game.color || '#10B981';
    ctx.fill();

    if (idx < topGames.length - 1) {
      ctx.fillStyle = ruleLight;
      ctx.fillRect(padX, ry + 64, innerW, 1);
    }
  });
  cy += 16 + topGames.length * 78 + 8;
  ctx.fillStyle = ruleStrong;
  ctx.fillRect(padX, cy, innerW, 2);

  // Podio de jugadores
  const pMap = {};
  const hasCompInRecap = matches.some((m) => getMatchScoringType(m) !== 'coop');
  matches.forEach((m) => {
    const isCoop = getMatchScoringType(m) === 'coop';
    if (hasCompInRecap && isCoop) return;
    (m.players || []).forEach((p) => {
      const n = (p.name || '').trim();
      if (!n) return;
      if (playerCtx?.allowedKeys && !playerCtx.allowedKeys.has(normName(n))) return;
      if (!pMap[n]) pMap[n] = { name: n, plays: 0, wins: 0 };
      pMap[n].plays++;
      if (p.winner) pMap[n].wins++;
    });
  });
  const topPlayers = Object.values(pMap)
    .sort((a, b) => (b.wins - a.wins) || (b.plays - a.plays))
    .slice(0, 3);

  cy += 42;
  ctx.save();
  ctx.font = '800 13px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  ctx.fillText('PODIO DE JUGADORES DEL PERIODO', padX, cy + 10);
  ctx.restore();
  cy += 28;
  ctx.fillStyle = ruleStrong;
  ctx.fillRect(padX, cy, innerW, 2);

  if (topPlayers.length > 0) {
    const colW = innerW / topPlayers.length;
    const podH = 148;
    topPlayers.forEach((pl, idx) => {
      const px = padX + idx * colW;
      const pCol = isDark ? getPlayerColorOnDark(pl.name) : getPlayerColor(pl.name);
      const rate = pl.plays > 0 ? Math.round((pl.wins / pl.plays) * 100) : 0;
      if (idx > 0) {
        ctx.fillStyle = ruleLight;
        ctx.fillRect(px, cy + 18, 1, podH - 36);
      }
      const tx = px + (idx > 0 ? 28 : 0);
      ctx.save();
      ctx.font = '800 14px "IBM Plex Mono", monospace';
      ctx.fillStyle = idx === 0 ? gdText : inkDim;
      ctx.fillText(`#${idx + 1}`, tx, cy + 36);

      ctx.beginPath();
      ctx.arc(tx + 5, cy + 68, 5, 0, Math.PI * 2);
      ctx.fillStyle = pCol;
      ctx.fill();

      ctx.font = '800 26px "Space Grotesk", "Manrope", sans-serif';
      ctx.fillStyle = inkStrong;
      const nm = canvasTruncateText(ctx, pl.name, colW - 60);
      ctx.fillText(nm, tx + 18, cy + 75);
      if (idx === 0) {
        canvasDrawRoundedStar(ctx, tx + 18 + ctx.measureText(nm).width + 14, canvasGetTextVisualMidY(ctx, cy + 75, 'H', -9), 15, isDark ? '#FBBF24' : '#D97706');
      }

      ctx.font = '800 24px "IBM Plex Mono", monospace';
      ctx.fillStyle = emText;
      ctx.fillText(`${pl.wins}V / ${pl.plays}P`, tx, cy + 114);

      ctx.font = '600 13.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = inkMuted;
      ctx.fillText(`${rate}% victorias`, tx, cy + 138);
      ctx.restore();
    });
    ctx.fillStyle = ruleStrong;
    ctx.fillRect(padX, cy + podH, innerW, 2);
  }

  drawEditorialBrandFooter(ctx, W, H - 56, `${title} · ${totalPlays} partidas`, isDark, false);
  return canvas;
}

// =========================================================================
// 5. EXPORTACIÓN Y MODALES INTERACTIVOS (CON SELECTOR CLARO | OSCURO)
// =========================================================================
async function shareOrDownloadCanvasPng(canvas, filename, shareTitle, forceDownload = false) {
  return new Promise((resolve) => {
    canvas.toBlob(async (blob) => {
      if (!blob) {
        showToast('No se pudo generar la imagen PNG', 'danger');
        resolve(false);
        return;
      }
      const file = new File([blob], filename, { type: 'image/png' });
      if (!forceDownload && navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ title: shareTitle, files: [file] });
          resolve(true);
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') { resolve(false); return; }
        }
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      showToast('Tarjeta PNG descargada', 'success');
      resolve(true);
    }, 'image/png');
  });
}

async function openShareMatchPngModal(matchId) {
  const m = matchHistory.find((x) => x.id === matchId);
  if (!m) return;
  const g = getGameById(m.gameId);
  let theme = getDefaultShareTheme();
  let style = getDefaultShareStyle();
  const isThemedCoop = isThemedMatchShareGame(g);
  const duelKind = getThemedDuelKind(g);

  const [iconDark, iconLight, coopAssets] = await Promise.all([
    loadGameIconImage(g.icon, '#FFFFFF', 512).catch(() => null),
    loadGameIconImage(g.icon, g.color || '#12241E', 512).catch(() => null),
    isThemedCoop ? loadThemedCoopShareAssets(m, g).catch(() => null) : Promise.resolve(null),
    ensureShareFontsReady().catch(() => {}),
  ]);

  const safeName = slugifyShareFilename(m.gameName, 'partida');
  const filename = `ludoteca_${safeName}_${m.date || todayISO()}.png`;

  const renderMatchShare = () => {
    let canvas = null;
    let previewUrl = '';
    try {
      const useWhiteIcon = isThemedCoop || style === 'editorial' || theme === 'dark';
      canvas = buildMatchCardCanvas(m, useWhiteIcon ? iconDark : iconLight, theme, style, coopAssets);
      previewUrl = canvas.toDataURL('image/png');
    } catch (err) {
      console.error('Error al generar tarjeta PNG:', err);
      showToast('Error al generar PNG: ' + (err?.message || 'reintenta'), 'danger');
      return;
    }
    const footerHint = (() => {
      if (style !== 'classic') {
        return 'Edición Editorial unificada (2160px) · notas S+–F y mismo diseño para toda la colección.';
      }
      if (g.extraType === 'the_crew') return 'Archivo NASA (2160px) · parche de misión, carta estelar y manifiesto.';
      if (g.extraType === 'pandemic') return 'Edición Periódico (2160px) · crónica de portada, mapa CDC y parte oficial.';
      if (g.extraType === 'sky_team') return 'Tarjeta de Embarque (2160px) · vuelo, cabina EFIS, sello y código de barras.';
      if (duelKind === 'claim') return 'Pergamino Real (2160px) · 5 banderas temáticas, crónica y sello de lacre.';
      if (duelKind === 'splendor_duel') return 'Patente Veneciana (2160px) · arco de terciopelo, gremios y punzón 24K.';
      if (duelKind === 'lotr_duel') return 'Mapa de Tierra Media (2160px) · cartografía a sangre, rosa de vientos y leyenda.';
      if (duelKind === 'jaipur') return 'Boleto del Bazar (2160px) · ticket indio con talón perforado y sellos.';
      if (duelKind === 'azul_duel') return 'Mural de Sintra (2160px) · marco continuo de azulejos y rosetón esmaltado.';
      if (duelKind === 'flamecraft') return 'Guía Ilustrada (2160px) · los 6 dragones artesanos, reputación y huella de dragón.';
      if (duelKind === 'wyrmspan') return 'Códice de las Cavernas (2160px) · dragón real, huevo dorado y objetivos de ronda.';
      if (duelKind === 'demo_crazy') return 'Congreso Caótico (2160px) · parlamento ilustrado, medalla presidencial y escaños.';
      if (duelKind === 'traitors_on_board') return 'Carta Náutica del Motín (2160px) · mapa pirata rasgado, tesoro y tripulación.';
      if (duelKind === 'fliptoons') return 'Estudio Fliptoons (2160px) · tarjetas modulares, director ganador y elenco ilustrado.';
      if (duelKind && COLLECTION_POSTER_REGISTRY[duelKind]) return COLLECTION_POSTER_REGISTRY[duelKind].hintClassic;
      return 'Alta resolución (2160px) · notas S+–F y margen real de mesa.';
    })();

    const altModeLabel = (() => {
      if (g.extraType === 'pandemic') return 'Periódico';
      if (g.extraType === 'sky_team') return 'Embarque';
      if (g.extraType === 'the_crew') return 'Archivo';
      if (duelKind === 'claim') return 'Decreto';
      if (duelKind === 'splendor_duel') return 'Corte';
      if (duelKind === 'lotr_duel') return 'Mapa';
      if (duelKind === 'jaipur') return 'Boleto';
      if (duelKind === 'azul_duel') return 'Mural';
      if (duelKind === 'flamecraft') return 'Aldea';
      if (duelKind === 'wyrmspan') return 'Códice';
      if (duelKind === 'demo_crazy') return 'Congreso';
      if (duelKind === 'traitors_on_board') return 'Motín';
      if (duelKind === 'fliptoons') return 'Estudio';
      if (duelKind && COLLECTION_POSTER_REGISTRY[duelKind]) return COLLECTION_POSTER_REGISTRY[duelKind].modeLabel;
      return 'Clásico';
    })();
    const bodyHtml = `
      <div class="space-y-3">
        <div class="grid grid-cols-2 gap-1.5">
          ${renderShareStyleToggleHtml(style, altModeLabel)}
          ${renderShareThemeToggleHtml(theme)}
        </div>
        <div class="share-png-frame ${theme === 'light' ? 'is-light' : ''}">
          <img src="${previewUrl}" alt="Tarjeta de partida" class="w-full h-auto block" />
        </div>
        <p class="text-[11px] text-center text-inkMuted dark:text-white/55">${footerHint}</p>
      </div>
    `;

    openModal({
      title: 'Tarjeta de Partida (PNG)',
      subtitle: `${m.gameName} · ${formatDisplayDate(m.date, m.createdAtMs)}`,
      bodyHtml,
      actions: [
        {
          label: 'Descargar PNG',
          keepOpen: true,
          onClick: () => shareOrDownloadCanvasPng(canvas, filename, m.gameName, true),
        },
        {
          label: 'Compartir',
          className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
          keepOpen: true,
          onClick: () => shareOrDownloadCanvasPng(canvas, filename, `Partida de ${m.gameName}`, false),
        },
      ],
    });

    const bodyEl = document.getElementById('modal-body');
    if (bodyEl) {
      bodyEl.onclick = (e) => {
        const sBtn = e.target.closest('[data-share-style]');
        if (sBtn) {
          const nextStyle = sBtn.dataset.shareStyle === 'classic' ? 'classic' : 'editorial';
          if (nextStyle !== style) {
            style = nextStyle;
            setDefaultShareStyle(style);
            renderMatchShare();
          }
          return;
        }
        const tBtn = e.target.closest('[data-share-theme]');
        if (!tBtn) return;
        const nextTheme = tBtn.dataset.shareTheme === 'light' ? 'light' : 'dark';
        if (nextTheme !== theme) {
          theme = nextTheme;
          renderMatchShare();
        }
      };
    }
  };

  let _fontsRefreshDone = false;
  if (typeof document !== 'undefined' && document.fonts && typeof document.fonts.addEventListener === 'function') {
    const onFontsDone = () => {
      if (_fontsRefreshDone) return;
      _fontsRefreshDone = true;
      const modalImg = document.querySelector('.share-png-frame img');
      if (modalImg) {
        try {
          const useWhiteIcon = isThemedCoop || style === 'editorial' || theme === 'dark';
          const freshCanvas = buildMatchCardCanvas(m, useWhiteIcon ? iconDark : iconLight, theme, style, coopAssets);
          modalImg.src = freshCanvas.toDataURL('image/png');
        } catch (e) {}
      }
    };
    document.fonts.addEventListener('loadingdone', onFontsDone, { once: true });
    setTimeout(() => {
      try { document.fonts.removeEventListener('loadingdone', onFontsDone); } catch (e) {}
    }, 6000);
  }

  renderMatchShare();
}

async function openShareDayLogPngModal(sessionOpts = {}) {
  if (typeof buildSessionSummaryData !== 'function') return;
  const fullData = buildSessionSummaryData({ ...sessionOpts, tableKey: '' });
  if (!fullData || !Array.isArray(fullData.matches) || fullData.matches.length === 0) {
    showToast('No hay partidas en esta jornada', 'neutral');
    return;
  }

  let theme = getDefaultShareTheme();
  let style = getDefaultShareStyle();
  let pickerOpen = false;
  let currentCanvas = null;

  const allMatches = fullData.matches;
  const tableGroups = Array.isArray(fullData.tableGroups) ? fullData.tableGroups : [];

  const getMatchTableKey = (m) => {
    if (typeof getSessionMatchTableInfo === 'function') {
      return getSessionMatchTableInfo(m).key;
    }
    return [...new Set((m.players || []).map((p) => normName(p.name)).filter(Boolean))].sort().join('|');
  };

  // Inicializa selección (si venía filtrada por mesa desde Resumen, respeta esa mesa; si no, todas)
  let selectedIds = new Set(
    sessionOpts.tableKey && tableGroups.some((tg) => tg.key === sessionOpts.tableKey)
      ? allMatches.filter((m) => getMatchTableKey(m) === sessionOpts.tableKey).map((m) => m.id)
      : allMatches.map((m) => m.id)
  );
  if (selectedIds.size === 0) {
    selectedIds = new Set(allMatches.map((m) => m.id));
  }

  // Precarga iconos únicos de todos los juegos de ese día en alta nitidez (blanco + color de marca)
  const uniqueGames = [];
  const seenIconKey = new Set();
  allMatches.forEach((m) => {
    const g = getGameById(m.gameId);
    if (!seenIconKey.has(g.icon)) {
      seenIconKey.add(g.icon);
      uniqueGames.push(g);
    }
  });

  const whiteMap = {};
  const colorMap = {};
  const allDayPlayerNames = [];
  allMatches.forEach((m) => (m.players || []).forEach((p) => { if (p?.name) allDayPlayerNames.push(p.name); }));
  const [playerAvatars] = await Promise.all([
    loadActaPlayerAvatars(allDayPlayerNames),
    ensureShareFontsReady(),
    ...uniqueGames.map(async (g) => {
      const [wImg, cImg] = await Promise.all([
        loadGameIconImage(g.icon, '#FFFFFF', 512),
        loadGameIconImage(g.icon, g.color || '#12241E', 512),
      ]);
      whiteMap[g.icon] = wImg;
      colorMap[g.icon] = cImg;
    }),
  ]);

  const safeName = slugifyShareFilename(fullData.title, 'dia');
  const filename = `ludoteca_recuento_${safeName}.png`;

  const getActiveTableGroupMatch = () => {
    if (tableGroups.length <= 1) return null;
    if (selectedIds.size === allMatches.length) return { key: '__all__' };
    for (const tg of tableGroups) {
      const tgIds = allMatches.filter((m) => getMatchTableKey(m) === tg.key).map((m) => m.id);
      if (tgIds.length === selectedIds.size && tgIds.every((id) => selectedIds.has(id))) {
        return tg;
      }
    }
    return null;
  };

  const buildFilteredDayData = () => {
    const filteredMatches = allMatches.filter((m) => selectedIds.has(m.id));
    const totalPlays = filteredMatches.length;
    const totalMins = filteredMatches.reduce((s, m) => s + (Number(m.duration) || 0), 0);
    const durLabel = formatSessionDuration(totalMins) || '—';
    const uniqueGamesCount = new Set(filteredMatches.map((m) => m.gameId)).size;
    const matchedTbl = getActiveTableGroupMatch();

    let subtitle = '';
    if (fullData.kind === 'velada') {
      subtitle = typeof formatVeladaDateSpan === 'function'
        ? formatVeladaDateSpan(filteredMatches)
        : '';
    }

    return {
      ...fullData,
      subtitle,
      totalPlays,
      totalMins,
      durLabel,
      uniqueGamesCount,
      matches: filteredMatches,
    };
  };

  const renderDayLogShare = () => {
    const activeData = buildFilteredDayData();
    let previewUrl = '';
    try {
      currentCanvas = buildDayLogCardCanvas(activeData, { white: whiteMap, color: colorMap }, theme, style, playerAvatars);
      previewUrl = currentCanvas.toDataURL('image/png');
    } catch (err) {
      console.error('Error al generar Recuento del Día PNG:', err);
      showToast('Error al generar PNG: ' + (err?.message || 'reintenta'), 'danger');
      return;
    }

    const matchedTbl = getActiveTableGroupMatch();
    const isFiltered = selectedIds.size < allMatches.length;

    const tableChipsHtml = tableGroups.length > 1 ? `
      <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        <button type="button" data-day-tbl="__all__"
          class="btn-tap sess-table-chip shrink-0 ${matchedTbl?.key === '__all__' ? 'is-active' : ''}">
          <span>Todo el día</span>
          <span class="font-mono-num text-[9.5px] opacity-70">${allMatches.length}p</span>
        </button>
        ${tableGroups.map((tg) => `
          <button type="button" data-day-tbl="${esc(tg.key)}"
            class="btn-tap sess-table-chip shrink-0 ${matchedTbl?.key === tg.key ? 'is-active' : ''}">
            <span class="truncate max-w-[140px]">${esc(tg.label)}</span>
            <span class="font-mono-num text-[9.5px] opacity-70">${tg.count}p</span>
          </button>
        `).join('')}
      </div>
    ` : '';

    const matchPickerHtml = allMatches.length >= 2 ? `
      <div class="rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 overflow-hidden">
        <button type="button" data-day-toggle-picker="1"
          class="btn-tap w-full px-3 py-2 flex items-center justify-between gap-2 text-left">
          <div class="flex items-center gap-2 min-w-0">
            <span class="text-[11.5px] font-extrabold text-ink dark:text-white">Partidas en el PNG</span>
            <span class="px-1.5 py-0.5 rounded-md font-mono-num text-[10px] font-extrabold ${
              isFiltered
                ? 'bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300'
                : 'bg-black/[0.05] dark:bg-white/10 text-inkMuted dark:text-white/65'
            }">${selectedIds.size}/${allMatches.length}</span>
          </div>
          <span class="inline-flex items-center gap-1 text-[11px] font-bold text-inkMuted dark:text-white/60 shrink-0">
            <span>${pickerOpen ? 'Ocultar' : 'Elegir'}</span>
            <svg class="w-3.5 h-3.5 transition-transform" style="${pickerOpen ? 'transform:rotate(180deg);' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </span>
        </button>

        ${pickerOpen ? `
          <div class="px-2.5 pb-2.5 pt-1 border-t border-black/[0.06] dark:border-white/10 space-y-2">
            <div class="flex items-center justify-between gap-2 px-0.5">
              <span class="text-[10px] font-semibold text-inkMuted dark:text-white/50">Marca solo las partidas que quieras mostrar</span>
              ${isFiltered ? `
                <button type="button" data-day-select-all="1"
                  class="btn-tap text-[10.5px] font-extrabold text-emeraldBrand dark:text-emerald-300">
                  Marcar todas
                </button>
              ` : ''}
            </div>
            <div class="space-y-1.5 max-h-[250px] overflow-y-auto pr-0.5">
              ${allMatches.map((m, idx) => {
                const g = getGameById(m.gameId);
                const checked = selectedIds.has(m.id);
                const isCoop = getMatchScoringType(m) === 'coop';
                const pNames = (m.players || []).map((p) => p.name).join(' · ');
                const resBit = isCoop
                  ? (m.meta?.coopWon ? 'Superado' : 'Derrota')
                  : (m.winnerLabel ? `Gana ${m.winnerLabel}` : '');
                return `
                  <button type="button" data-day-pick-id="${esc(m.id)}"
                    class="btn-tap velada-pick-row ${checked ? 'is-checked' : ''}">
                    <div class="flex items-center gap-2 min-w-0 flex-1">
                      <span class="font-mono-num text-[10px] font-bold text-inkMuted/65 dark:text-white/40 w-4 shrink-0">${String(idx + 1).padStart(2, '0')}</span>
                      <span class="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0"
                        style="background:${g.color || '#227554'};">
                        ${gameIconSvg(g.icon, 'w-3.5 h-3.5')}
                      </span>
                      <div class="min-w-0 flex-1">
                        <div class="text-xs font-extrabold text-ink dark:text-white truncate">${esc(m.gameName)}</div>
                        <div class="text-[10px] text-inkMuted dark:text-white/55 truncate">
                          ${esc(pNames)}${resBit ? ` · ${esc(resBit)}` : ''}
                        </div>
                      </div>
                    </div>
                    <span class="velada-check-box" aria-hidden="true">
                      ${checked ? `<svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>` : ''}
                    </span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    ` : '';

    openModal({
      title: fullData.kind === 'velada' ? 'Recuento de Velada (PNG)' : 'Recuento del Día (PNG)',
      subtitle: `${activeData.title} · ${activeData.totalPlays} ${activeData.totalPlays === 1 ? 'partida' : 'partidas'}`,
      bodyHtml: `
        <div class="space-y-3">
          <div class="grid grid-cols-2 gap-1.5">
            ${renderShareStyleToggleHtml(style, 'Acta')}
            ${renderShareThemeToggleHtml(theme)}
          </div>
          ${tableChipsHtml}
          ${matchPickerHtml}
          <div class="share-png-frame ${theme === 'light' ? 'is-light' : ''}">
            <img src="${previewUrl}" alt="Recuento del día" class="w-full h-auto block" />
          </div>
          <p class="text-[11px] text-center text-inkMuted dark:text-white/55">${style === 'classic' ? 'Acta de Jornada (2160px) · hoja de tanteo y sellos de tinta por jugador.' : 'Crónica Editorial (2160px) · a juego con el desglose de partida.'}</p>
        </div>
      `,
      actions: [
        {
          label: 'Descargar PNG',
          keepOpen: true,
          onClick: () => currentCanvas && shareOrDownloadCanvasPng(currentCanvas, filename, activeData.title, true),
        },
        {
          label: 'Compartir',
          className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
          keepOpen: true,
          onClick: () => currentCanvas && shareOrDownloadCanvasPng(currentCanvas, filename, `Ludoteca · ${activeData.title}`, false),
        },
      ],
    });

    const bodyEl = document.getElementById('modal-body');
    if (bodyEl) {
      bodyEl.onclick = (e) => {
        const sBtn = e.target.closest('[data-share-style]');
        if (sBtn) {
          const nextStyle = sBtn.dataset.shareStyle === 'classic' ? 'classic' : 'editorial';
          if (nextStyle !== style) {
            style = nextStyle;
            setDefaultShareStyle(style);
            renderDayLogShare();
          }
          return;
        }
        const tBtn = e.target.closest('[data-share-theme]');
        if (tBtn) {
          const nextTheme = tBtn.dataset.shareTheme === 'light' ? 'light' : 'dark';
          if (nextTheme !== theme) {
            theme = nextTheme;
            renderDayLogShare();
          }
          return;
        }

        const tblBtn = e.target.closest('[data-day-tbl]');
        if (tblBtn) {
          const tKey = tblBtn.dataset.dayTbl;
          if (tKey === '__all__') {
            selectedIds = new Set(allMatches.map((m) => m.id));
          } else {
            const ids = allMatches.filter((m) => getMatchTableKey(m) === tKey).map((m) => m.id);
            if (ids.length > 0) selectedIds = new Set(ids);
          }
          try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
          renderDayLogShare();
          return;
        }

        if (e.target.closest('[data-day-toggle-picker]')) {
          pickerOpen = !pickerOpen;
          renderDayLogShare();
          return;
        }

        if (e.target.closest('[data-day-select-all]')) {
          selectedIds = new Set(allMatches.map((m) => m.id));
          renderDayLogShare();
          return;
        }

        const pickBtn = e.target.closest('[data-day-pick-id]');
        if (pickBtn) {
          const mid = pickBtn.dataset.dayPickId;
          if (selectedIds.has(mid)) {
            if (selectedIds.size <= 1) {
              showToast('Deja al menos 1 partida seleccionada', 'neutral');
              return;
            }
            selectedIds.delete(mid);
          } else {
            selectedIds.add(mid);
          }
          try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
          renderDayLogShare();
        }
      };
    }
  };

  renderDayLogShare();
}

async function openShareSessionPngModal(sessionOpts = {}) {
  if (typeof buildSessionSummaryData !== 'function') return;
  const data = buildSessionSummaryData(sessionOpts);
  if (!data) {
    showToast('No hay partidas en esta sesión', 'neutral');
    return;
  }
  await ensureShareFontsReady();
  let theme = getDefaultShareTheme();
  let style = getDefaultShareStyle();
  const safeName = slugifyShareFilename(data.title, 'sesion');
  const filename = `ludoteca_sesion_${safeName}.png`;

  const renderSessionShare = () => {
    const canvas = buildSessionCardCanvas(data, theme, style);
    const previewUrl = canvas.toDataURL('image/png');

    openModal({
      title: 'Resumen de Sesión (PNG)',
      subtitle: `${data.title} · ${data.totalPlays} partidas`,
      bodyHtml: `
        <div class="space-y-3">
          <div class="grid grid-cols-2 gap-1.5">
            ${renderShareStyleToggleHtml(style)}
            ${renderShareThemeToggleHtml(theme)}
          </div>
          <div class="share-png-frame ${theme === 'light' ? 'is-light' : ''}">
            <img src="${previewUrl}" alt="Resumen de sesión" class="w-full h-auto block" />
          </div>
          <p class="text-[11px] text-center text-inkMuted dark:text-white/55">Copa de la Noche en alta resolución (2160px) lista para compartir.</p>
        </div>
      `,
      actions: [
        {
          label: 'Descargar PNG',
          keepOpen: true,
          onClick: () => shareOrDownloadCanvasPng(canvas, filename, data.title, true),
        },
        {
          label: 'Compartir',
          className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
          keepOpen: true,
          onClick: () => shareOrDownloadCanvasPng(canvas, filename, `Ludoteca · ${data.title}`, false),
        },
      ],
    });

    const bodyEl = document.getElementById('modal-body');
    if (bodyEl) {
      bodyEl.onclick = (e) => {
        const sBtn = e.target.closest('[data-share-style]');
        if (sBtn) {
          const nextStyle = sBtn.dataset.shareStyle === 'classic' ? 'classic' : 'editorial';
          if (nextStyle !== style) {
            style = nextStyle;
            setDefaultShareStyle(style);
            renderSessionShare();
          }
          return;
        }
        const tBtn = e.target.closest('[data-share-theme]');
        if (!tBtn) return;
        const nextTheme = tBtn.dataset.shareTheme === 'light' ? 'light' : 'dark';
        if (nextTheme !== theme) {
          theme = nextTheme;
          renderSessionShare();
        }
      };
    }
  };

  renderSessionShare();
}

async function openRecapPngModal() {
  const pCtx = resolveStatsPlayerContext();
  const baseMatches = pCtx.scopedMatches;
  if (baseMatches.length === 0) {
    showToast('Registra partidas primero para generar tu resumen', 'neutral');
    return;
  }
  await ensureShareFontsReady();

  const now = new Date();
  const curYear = String(now.getFullYear());
  const curMonthKey = `${curYear}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const curMonthLabel = now.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  const curMonthCap = curMonthLabel.charAt(0).toUpperCase() + curMonthLabel.slice(1);

  let period = 'year';
  let theme = getDefaultShareTheme();
  let style = getDefaultShareStyle();
  const hasThisMonth = baseMatches.some((m) => String(m.date || '').startsWith(curMonthKey));
  const hasThisYear = baseMatches.some((m) => String(m.date || '').startsWith(curYear));
  if (!hasThisYear) period = 'all';

  const renderRecapModal = () => {
    let filtered = baseMatches;
    let title = 'Resumen Histórico';
    let subtitle = pCtx.mode === 'vs'
      ? `${pCtx.playerA} vs ${pCtx.playerB}`
      : pCtx.mode === 'single'
        ? `Estadísticas de ${pCtx.playerA}`
        : 'Toda tu trayectoria en mesa';

    if (period === 'month') {
      filtered = baseMatches.filter((m) => String(m.date || '').startsWith(curMonthKey));
      title = curMonthCap;
    } else if (period === 'year') {
      filtered = baseMatches.filter((m) => String(m.date || '').startsWith(curYear));
      title = `Resumen ${curYear}`;
    }

    const canvas = filtered.length > 0
      ? buildRecapCardCanvas({ title, subtitle, matches: filtered, playerCtx: pCtx, theme, style })
      : null;
    const previewUrl = canvas ? canvas.toDataURL('image/png') : '';
    const filename = `ludoteca_resumen_${period === 'month' ? curMonthKey : period === 'year' ? curYear : 'historico'}.png`;

    const bodyHtml = `
      <div class="space-y-3">
        <div class="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/12">
          <button type="button" data-rc="period" data-val="month" ${!hasThisMonth ? 'disabled' : ''}
            class="btn-tap py-2 rounded-xl text-xs font-extrabold disabled:opacity-40 ${period === 'month' ? 'bg-pine dark:bg-emeraldBrand text-white shadow-xs' : 'text-inkMuted dark:text-white/65'}">
            Este mes
          </button>
          <button type="button" data-rc="period" data-val="year" ${!hasThisYear ? 'disabled' : ''}
            class="btn-tap py-2 rounded-xl text-xs font-extrabold disabled:opacity-40 ${period === 'year' ? 'bg-pine dark:bg-emeraldBrand text-white shadow-xs' : 'text-inkMuted dark:text-white/65'}">
            Año ${curYear}
          </button>
          <button type="button" data-rc="period" data-val="all"
            class="btn-tap py-2 rounded-xl text-xs font-extrabold ${period === 'all' ? 'bg-pine dark:bg-emeraldBrand text-white shadow-xs' : 'text-inkMuted dark:text-white/65'}">
            Histórico
          </button>
        </div>

        <div class="grid grid-cols-2 gap-1.5">
          ${renderShareStyleToggleHtml(style)}
          ${renderShareThemeToggleHtml(theme)}
        </div>

        ${previewUrl ? `
          <div class="share-png-frame ${theme === 'light' ? 'is-light' : ''}">
            <img src="${previewUrl}" alt="Resumen PNG" class="w-full h-auto block" />
          </div>
        ` : `
          <div class="p-8 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-dashed border-black/[0.10] dark:border-white/15 text-center text-xs text-inkMuted">
            No hay partidas en este periodo todavía.
          </div>
        `}
      </div>
    `;

    openModal({
      title: 'Resumen Compartible (PNG)',
      subtitle: 'Exporta tu mes, año o histórico en alta resolución',
      bodyHtml,
      actions: canvas ? [
        {
          label: 'Descargar PNG',
          keepOpen: true,
          onClick: () => shareOrDownloadCanvasPng(canvas, filename, title, true),
        },
        {
          label: 'Compartir',
          className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
          keepOpen: true,
          onClick: () => shareOrDownloadCanvasPng(canvas, filename, `Ludoteca · ${title}`, false),
        },
      ] : [{ label: 'Cerrar' }],
    });

    document.getElementById('modal-body').onclick = (e) => {
      const sBtn = e.target.closest('[data-share-style]');
      if (sBtn) {
        const nextStyle = sBtn.dataset.shareStyle === 'classic' ? 'classic' : 'editorial';
        if (nextStyle !== style) {
          style = nextStyle;
          setDefaultShareStyle(style);
          renderRecapModal();
        }
        return;
      }
      const tBtn = e.target.closest('[data-share-theme]');
      if (tBtn) {
        const nextTheme = tBtn.dataset.shareTheme === 'light' ? 'light' : 'dark';
        if (nextTheme !== theme) {
          theme = nextTheme;
          renderRecapModal();
        }
        return;
      }
      const el = e.target.closest('[data-rc="period"]');
      if (!el) return;
      period = el.dataset.val;
      renderRecapModal();
    };
  };

  renderRecapModal();
}
// =========================================================================
// 5. TARJETA EDITORIAL DE DESGLOSE COMPLETO (PNG 2× RETINA 2160px — RONDAS Y CATEGORÍAS)
// =========================================================================
function canvasTraceMonotoneCurve(ctx, pts) {
  if (!pts || pts.length === 0) return;
  ctx.moveTo(pts[0][0], pts[0][1]);
  if (pts.length === 1) return;
  if (pts.length === 2) {
    ctx.lineTo(pts[1][0], pts[1][1]);
    return;
  }
  const n = pts.length;
  const dx = [];
  const m = [];
  for (let i = 0; i < n - 1; i++) {
    const dxi = Math.max(0.001, pts[i + 1][0] - pts[i][0]);
    dx.push(dxi);
    m.push((pts[i + 1][1] - pts[i][1]) / dxi);
  }
  const t = new Array(n).fill(0);
  t[0] = m[0];
  t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) {
    t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  }
  for (let i = 0; i < n - 1; i++) {
    if (Math.abs(m[i]) < 1e-6) { t[i] = 0; t[i + 1] = 0; }
    else {
      const a = t[i] / m[i];
      const b = t[i + 1] / m[i];
      const s = a * a + b * b;
      if (s > 9) {
        const k = 3 / Math.sqrt(s);
        t[i] = k * a * m[i];
        t[i + 1] = k * b * m[i];
      }
    }
  }
  for (let i = 0; i < n - 1; i++) {
    const c1x = pts[i][0] + dx[i] / 3;
    const c1y = pts[i][1] + (t[i] * dx[i]) / 3;
    const c2x = pts[i + 1][0] - dx[i] / 3;
    const c2y = pts[i + 1][1] - (t[i + 1] * dx[i]) / 3;
    ctx.bezierCurveTo(c1x, c1y, c2x, c2y, pts[i + 1][0], pts[i + 1][1]);
  }
}

function canvasDrawVectorBolt(ctx, cx, cy, size = 18, color = '#7E22CE') {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 24;
  ctx.scale(s, s);
  ctx.translate(-12, -12);
  ctx.beginPath();
  ctx.moveTo(13, 2);
  ctx.lineTo(4.5, 13.2);
  ctx.lineTo(10.8, 13.2);
  ctx.lineTo(9.8, 22);
  ctx.lineTo(19.5, 10.2);
  ctx.lineTo(13.1, 10.2);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function buildBreakdownCardCanvas(match, { viewMode = 'round', iconImg = null, iconWhiteImg = null, theme = 'dark', style = 'editorial', playerAvatars = {} } = {}) {
  if (style === 'editorial') {
    return buildEditorialBreakdownCardCanvas(match, { viewMode, iconImg, iconWhiteImg, theme });
  }
  return buildActaBreakdownCardCanvas(match, { viewMode, iconImg, iconWhiteImg, theme, playerAvatars });
}

// =========================================================================
// 5A. DESGLOSE — MODO ACTA (CUADERNO DE CLUB TEMATIZADO + SELLOS DE TINTA)
// =========================================================================
function buildActaBreakdownCardCanvas(match, { viewMode = 'round', iconImg = null, iconWhiteImg = null, theme = 'dark', playerAvatars = {} } = {}) {
  const g = getGameById(match.gameId);
  const isDark = theme !== 'light';
  const lp = getActaLedgerPalette(isDark);
  const bdKind = getMatchBreakdownKind(match);
  const isRounds = bdKind === 'rounds';
  const isCum = isRounds && viewMode === 'cum';

  const roundModel = isRounds ? extractRoundBreakdownModel(match) : null;
  const catModel = !isRounds ? extractCategoryBreakdownModel(match, g, match.meta?.breakdown) : null;
  const players = roundModel ? roundModel.players : (catModel ? catModel.players : []);
  const rows = roundModel ? roundModel.rows : (catModel ? catModel.rows : []);
  if (players.length === 0) return null;

  const perf = computeMatchPerformanceGrades(match);
  const story = roundModel ? roundModel.story : null;
  const showStory = Boolean(story && story.title);
  const turnIdx = story && typeof story.turningRoundIdx === 'number' ? story.turningRoundIdx : -1;
  const turnHeroIdx = story && typeof story.heroPlayerIdx === 'number' ? story.heroPlayerIdx : -1;
  const hasSpark = Boolean(roundModel && rows.length >= 2);
  const hasTags = Boolean(roundModel && rows.some((r) => Boolean(r.tag)));
  const nPl = players.length;

  // MISMA REJILLA MAESTRA SIMÉTRICA QUE RECUENTO DEL DÍA ACTA (padX = 56, innerW = 968)
  const W = 1080;
  const padX = 56;
  const innerW = W - padX * 2; // 968
  const gCol = g.color || '#1E5B45';
  const gCol2 = g.color2 || gCol;

  const scoreCols = nPl <= 4 ? nPl : Math.ceil(nPl / 2);
  const scoreRows = nPl <= 4 ? 1 : 2;
  const scoreRowH = scoreRows === 1 ? 114 : 98;
  const scoreBlockH = scoreRows * scoreRowH;

  const headerH = showStory ? 238 : 194;
  const scoreTopY = headerH + 26;
  const sparkH = hasSpark ? 204 : 0;
  const sparkTopY = scoreTopY + scoreBlockH + 18;
  const tableTopY = (hasSpark ? (sparkTopY + sparkH) : (scoreTopY + scoreBlockH)) + 20;

  const theadH = 48;
  const rowH = isRounds
    ? (rows.length >= 8 ? 56 : (rows.length >= 6 ? 62 : 66))
    : (rows.length >= 8 ? 52 : 58);
  const tfootH = 60;
  const tableH = rows.length > 0 ? (theadH + rows.length * rowH + tfootH) : 96;

  const footerY = tableTopY + tableH + 52;
  const H = footerY + 42;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  // 1) Mismo fondo limpio + Cabecera a sangre tematizada con el color del juego
  drawActaClubShell(ctx, W, H, headerH, lp, {
    accent1: gCol,
    accent2: story?.tone === 'violet' ? '#C084FC' : gCol2,
  });

  // 2) Cabecera con tipografía unificada Space Grotesk + IBM Plex Mono
  const topY = 44;
  const modeLbl = isRounds
    ? (isCum ? 'ACTA · DESGLOSE ACUMULADO' : 'ACTA · DESGLOSE DE RONDAS')
    : 'ACTA · DESGLOSE POR CATEGORÍAS';
  const cleanExtra = (isRounds && roundModel?.targetLine && /^objetivo/i.test(String(match.extraLabel || '').trim())) ? '' : (match.extraLabel || '');
  const metaRight = `${formatDisplayDate(match.date, match.createdAtMs)}${cleanExtra ? ` · ${cleanExtra}` : ''}`.toUpperCase();

  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.beginPath();
  ctx.arc(padX + 4.5, topY - 0.5, 4, 0, Math.PI * 2);
  ctx.fillStyle = story?.tone === 'violet' ? '#C084FC' : '#E2C078';
  ctx.fill();
  ctx.font = '800 13px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#E6C882';
  ctx.fillText(modeLbl, padX + 18, topY);
  ctx.textAlign = 'right';
  ctx.font = '700 13px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(245, 236, 215, 0.62)';
  ctx.fillText(canvasTruncateText(ctx, metaRight, 440), W - padX, topY);
  ctx.restore();

  ctx.fillStyle = 'rgba(226, 192, 120, 0.22)';
  ctx.fillRect(padX, 66, innerW, 1);

  // Medallón con marco latón + Título en Space Grotesk 800
  const badgeIcon = iconWhiteImg || iconImg;
  let titleX = padX;
  if (badgeIcon) {
    canvasRoundRect(ctx, padX, 86, 74, 74, 18);
    const ig = ctx.createLinearGradient(padX, 86, padX + 74, 160);
    ig.addColorStop(0, gCol); ig.addColorStop(1, gCol2);
    ctx.fillStyle = ig; ctx.fill();
    ctx.strokeStyle = 'rgba(230, 200, 130, 0.64)';
    ctx.lineWidth = 1.6; ctx.stroke();
    canvasSafeDrawImage(ctx, badgeIcon, padX + 14, 100, 46, 46);
    titleX = padX + 94;
  }

  // Personajes personalizados de los jugadores en la zona derecha de la cabecera del Acta
  const bdSquadEntries = players.slice(0, 6).map((p) => ({ name: p.name, isWinner: Boolean(p.isWinner) }));
  const bdSquadW = drawActaHeaderCharacterSquad(ctx, W - padX, showStory ? 176 : 188, bdSquadEntries, playerAvatars, { maxCount: 6, maxHeight: 122 });

  ctx.save();
  const maxTitleW = Math.max(220, W - padX - titleX - bdSquadW - 24);
  let titleFontPx = 50;
  ctx.font = `800 ${titleFontPx}px "Space Grotesk", "Manrope", sans-serif`;
  while (titleFontPx > 34 && ctx.measureText(match.gameName || g.name).width > maxTitleW) {
    titleFontPx -= 2;
    ctx.font = `800 ${titleFontPx}px "Space Grotesk", "Manrope", sans-serif`;
  }
  ctx.fillStyle = '#FFFDF7';
  ctx.fillText(canvasTruncateText(ctx, match.gameName || g.name, maxTitleW), titleX, 128);
  const subLine = (isRounds ? roundModel.roundCountLabel : catModel.eyebrow).toUpperCase();
  ctx.font = '700 13.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(245, 236, 215, 0.68)';
  ctx.fillText(canvasTruncateText(ctx, subLine, maxTitleW), titleX, 155);
  ctx.restore();

  // Cintillo de historia integrado en la cabecera profunda
  if (showStory) {
    const sy = 180;
    const stCol = story.tone === 'violet' ? '#E9D5FF' : (story.tone === 'emerald' ? '#A7F3D0' : '#FDE68A');
    const stBar = story.tone === 'violet' ? '#C084FC' : (story.tone === 'emerald' ? '#34D399' : '#FBBF24');
    canvasRoundRect(ctx, padX, sy, innerW, 36, 8);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.075)';
    ctx.fill();
    ctx.save();
    canvasRoundRect(ctx, padX, sy, innerW, 36, 8);
    ctx.clip();
    ctx.fillStyle = stBar;
    ctx.fillRect(padX, sy, 4.5, 36);
    ctx.restore();

    ctx.save();
    ctx.textBaseline = 'middle';
    const cyS = sy + 18.5;
    let px = padX + 18;
    if (story.icon === '⚡') { canvasDrawVectorBolt(ctx, px + 7, cyS - 0.5, 16, stBar); px += 22; }
    else if (story.icon === '★') { canvasDrawRoundedStar(ctx, px + 7, cyS - 0.5, 13.5, stBar); px += 22; }
    ctx.font = '800 14px "IBM Plex Mono", monospace';
    ctx.fillStyle = stCol;
    ctx.fillText(story.title.toUpperCase(), px, cyS);
    px += ctx.measureText(story.title.toUpperCase()).width + 12;
    if (story.detail) {
      ctx.font = '600 14.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = 'rgba(255, 253, 247, 0.88)';
      ctx.fillText(`·  ${canvasTruncateText(ctx, story.detail, W - padX - px - 16)}`, px, cyS);
    }
    ctx.restore();
  }

  // 3) Tarjeta de Marcadores con SELLO CIRCULAR DE TINTA por jugador
  drawActaCardBox(ctx, padX, scoreTopY, innerW, scoreBlockH, 16, lp);
  ctx.save();
  canvasRoundRect(ctx, padX, scoreTopY, innerW, scoreBlockH, 16);
  ctx.clip();

  const scW = innerW / scoreCols;
  const winTotal = players[0]?.total ?? 0;
  players.forEach((p, idx) => {
    const r = Math.floor(idx / scoreCols);
    const c = idx % scoreCols;
    const cx = padX + c * scW;
    const cy = scoreTopY + r * scoreRowH;
    const pCol = isDark ? (typeof getPlayerColorOnDark === 'function' ? getPlayerColorOnDark(p.name) : p.color) : p.color;
    const pPerf = perf.byKey[normName(p.name)];

    if (p.isWinner) {
      ctx.fillStyle = lp.surfaceWin;
      ctx.fillRect(cx, cy, scW, scoreRowH);
    }
    if (c > 0) { ctx.fillStyle = lp.ruleSoft; ctx.fillRect(cx, cy, 1.2, scoreRowH); }
    if (r > 0) { ctx.fillStyle = lp.ruleSoft; ctx.fillRect(cx, cy, scW, 1.2); }
    ctx.fillStyle = pCol;
    ctx.fillRect(cx, cy, scW, 4);

    const stampR = nPl >= 4 ? 19.5 : 23.5;
    const stampCx = cx + scW - stampR - 16;
    const stampCy = cy + Math.round(scoreRowH * 0.54);
    if (pPerf?.grade) {
      const baseSpec = INK_GRADE_STAMP_PALETTE[pPerf.grade] || INK_GRADE_STAMP_PALETTE.B;
      canvasDrawInkGradeStamp(ctx, stampCx, stampCy, pPerf.grade, {
        radius: stampR,
        angleDeg: baseSpec.angle + ((idx % 3) - 1) * 2,
        isLight: !isDark,
        seedKey: `bd_acta_${idx}_${p.name}`,
        distressIntensity: 0.78,
      });
    }

    const tx = cx + 20;
    const maxTxtW = Math.max(70, (pPerf?.grade ? (stampCx - stampR - 10) : (cx + scW - 18)) - tx);
    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.beginPath(); ctx.arc(tx + 4.5, cy + 27, 4.5, 0, Math.PI * 2); ctx.fillStyle = pCol; ctx.fill();
    ctx.font = `800 ${nPl >= 4 ? 16 : 18}px "Space Grotesk", "Manrope", sans-serif`;
    ctx.fillStyle = p.isWinner ? lp.inkStrong : lp.inkBody;
    const nm = canvasTruncateText(ctx, p.name, maxTxtW - (p.isWinner ? 28 : 16));
    ctx.fillText(nm, tx + 15, cy + 27.5);
    if (p.isWinner) {
      canvasDrawRoundedStar(ctx, tx + 15 + ctx.measureText(nm).width + 12, cy + 27, 12, isDark ? '#FBBF24' : '#B45309');
    }

    ctx.textBaseline = 'alphabetic';
    const scFont = scoreRows === 1 ? (nPl >= 4 ? 34 : 42) : 30;
    const numY = cy + (scoreRows === 1 ? 77 : 65);
    ctx.font = `800 ${scFont}px "Space Grotesk", "IBM Plex Mono", sans-serif`;
    ctx.fillStyle = p.isWinner ? lp.gdText : lp.inkStrong;
    const totStr = String(p.total);
    ctx.fillText(totStr, tx, numY);
    const tw = ctx.measureText(totStr).width;
    ctx.font = '600 13.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = lp.inkDim;
    ctx.fillText('pts', tx + tw + 6, numY - 2);

    const diff = (Number(p.total) || 0) - (Number(winTotal) || 0);
    const diffStr = p.isWinner ? 'Ganador' : (diff !== 0 ? (diff > 0 ? `+${diff}` : `−${Math.abs(diff)}`) : '');
    const subParts = [p.subStat, diffStr].filter(Boolean).join(' · ');
    if (subParts) {
      ctx.font = '600 12.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = lp.inkMuted;
      ctx.fillText(canvasTruncateText(ctx, subParts, maxTxtW), tx, cy + scoreRowH - 13);
    }
    ctx.restore();
  });
  ctx.restore();

  // 4) Gráfica de Evolución sobre Papel Milimetrado en tarjeta limpia
  if (hasSpark) {
    drawActaCardBox(ctx, padX, sparkTopY, innerW, sparkH, 16, lp);
    ctx.save();
    canvasRoundRect(ctx, padX, sparkTopY, innerW, sparkH, 16);
    ctx.clip();
    ctx.fillStyle = isDark ? '#0A1511' : '#F7F3E8';
    ctx.fillRect(padX, sparkTopY, innerW, sparkH);

    const R = rows.length;
    const gL = padX + 54;
    const gR = padX + innerW - 78;
    const gT = sparkTopY + 28;
    const gB = sparkTopY + sparkH - 34;
    const gW = gR - gL;
    const gH = gB - gT;

    const series = players.map((p, pIdx) => {
      const vals = [0];
      for (let r = 0; r < R; r++) vals.push(Number(rows[r].cells[pIdx]?.cum) || 0);
      return {
        p,
        vals,
        color: isDark ? (typeof getPlayerColorOnDark === 'function' ? getPlayerColorOnDark(p.name) : p.color) : p.color,
        isWinner: Boolean(p.isWinner),
      };
    });

    const allVals = [0];
    series.forEach((s) => s.vals.forEach((v) => allVals.push(v)));
    const targetLine = roundModel.targetLine;
    if (targetLine && targetLine > 0 && Math.max(...allVals) >= targetLine * 0.7) allVals.push(targetLine);
    let minV = Math.min(...allVals);
    let maxV = Math.max(...allVals);
    if (minV === maxV) { minV -= 5; maxV += 5; }
    const span = maxV - minV;
    const lo = minV - span * 0.12;
    const hi = maxV + span * 0.14;

    const xAt = (step) => gL + (step / R) * gW;
    const yAt = (v) => gT + (1 - (v - lo) / (hi - lo)) * gH;

    ctx.strokeStyle = lp.ruleMicro;
    ctx.lineWidth = 1;
    for (let st = 1; st <= R; st++) {
      const vx = xAt(st);
      ctx.beginPath(); ctx.moveTo(vx, gT); ctx.lineTo(vx, gB); ctx.stroke();
    }
    [0, 0.33, 0.66, 1].forEach((f) => {
      const gy = gT + gH * f;
      ctx.beginPath(); ctx.moveTo(gL, gy); ctx.lineTo(gR, gy); ctx.stroke();
    });

    ctx.font = '700 11px "IBM Plex Mono", monospace';
    ctx.fillStyle = lp.inkDim;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(Math.round(maxV)), gL - 10, yAt(maxV));
    if (minV < 0) {
      const zy = yAt(0);
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = lp.ruleSoft; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(gL, zy); ctx.lineTo(gR, zy); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillText('0', gL - 10, zy);
    } else {
      ctx.fillText('0', gL - 10, yAt(0));
    }

    if (targetLine && targetLine > 0 && targetLine >= lo && targetLine <= hi) {
      const ty = yAt(targetLine);
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = lp.accent; ctx.globalAlpha = 0.65; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(gL, ty); ctx.lineTo(gR, ty); ctx.stroke();
      ctx.setLineDash([]); ctx.globalAlpha = 1;
      ctx.textAlign = 'left'; ctx.font = '800 11px "IBM Plex Mono", monospace'; ctx.fillStyle = lp.gdText;
      ctx.fillText(`META ${targetLine}`, gL + 6, ty - 9 < sparkTopY + 14 ? ty + 11 : ty - 9);
    }

    const turnStep = turnIdx >= 0 && turnIdx < R ? turnIdx + 1 : -1;
    const turnX = turnStep > 0 ? xAt(turnStep) : 0;
    const turnY = turnStep > 0 && series[0] ? yAt(series[0].vals[turnStep]) : 0;
    if (turnStep > 0) {
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = lp.vioText; ctx.globalAlpha = 0.65; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(turnX, gT - 4); ctx.lineTo(turnX, gB + 4); ctx.stroke();
      ctx.setLineDash([]); ctx.globalAlpha = 1;
    }

    const winSeries = series.find((s) => s.isWinner) || series[0];
    if (winSeries) {
      const winPts = winSeries.vals.map((v, st) => [xAt(st), yAt(v)]);
      ctx.save();
      ctx.beginPath();
      canvasTraceMonotoneCurve(ctx, winPts);
      ctx.lineTo(winPts[winPts.length - 1][0], gB);
      ctx.lineTo(winPts[0][0], gB);
      ctx.closePath();
      const areaGrad = ctx.createLinearGradient(0, gT, 0, gB);
      areaGrad.addColorStop(0, winSeries.color + '2E');
      areaGrad.addColorStop(1, winSeries.color + '00');
      ctx.fillStyle = areaGrad;
      ctx.fill();
      ctx.restore();
    }

    const drawOrder = [...series].sort((a, b) => (a.isWinner ? 1 : 0) - (b.isWinner ? 1 : 0));
    const endLabelPos = [];
    drawOrder.forEach((s) => {
      const pts = s.vals.map((v, st) => [xAt(st), yAt(v)]);
      ctx.save();
      ctx.beginPath();
      canvasTraceMonotoneCurve(ctx, pts);
      ctx.strokeStyle = s.color; ctx.globalAlpha = s.isWinner ? 1 : 0.80;
      ctx.lineWidth = s.isWinner ? 3.6 : 2.3; ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();

      const last = pts[pts.length - 1];
      ctx.beginPath(); ctx.arc(last[0], last[1], s.isWinner ? 5.4 : 3.9, 0, Math.PI * 2);
      ctx.fillStyle = s.color; ctx.fill();
      ctx.strokeStyle = isDark ? '#0A1511' : '#F7F3E8'; ctx.lineWidth = 2; ctx.stroke();
      endLabelPos.push({ y: last[1], x: last[0] + 12, text: String(s.p.total), color: s.color, isWinner: s.isWinner });
    });

    endLabelPos.sort((a, b) => a.y - b.y);
    const minGapY = 15;
    for (let i = 1; i < endLabelPos.length; i++) {
      if (endLabelPos[i].y - endLabelPos[i - 1].y < minGapY) endLabelPos[i].y = endLabelPos[i - 1].y + minGapY;
    }
    const maxBotY = gB + 2;
    if (endLabelPos.length > 0 && endLabelPos[endLabelPos.length - 1].y > maxBotY) {
      const shift = endLabelPos[endLabelPos.length - 1].y - maxBotY;
      endLabelPos.forEach((lb) => { lb.y -= shift; });
    }
    endLabelPos.forEach((lb) => {
      ctx.font = `800 ${lb.isWinner ? 14.5 : 13}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = lb.color;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(lb.text, lb.x, lb.y + 0.5);
    });

    if (turnStep > 0) {
      ctx.beginPath(); ctx.arc(turnX, turnY, 10.5, 0, Math.PI * 2); ctx.fillStyle = lp.vioBg; ctx.fill();
      ctx.beginPath(); ctx.arc(turnX, turnY, 5.2, 0, Math.PI * 2); ctx.fillStyle = lp.vioText; ctx.fill();
    }

    const axisY = sparkTopY + sparkH - 11;
    ctx.font = '700 11.5px "IBM Plex Mono", monospace';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = lp.inkDim;
    ctx.textAlign = 'center';
    ctx.fillText('0', gL, axisY);
    if (R <= 6) {
      for (let st = 1; st <= R; st++) {
        ctx.fillStyle = (turnStep === st) ? lp.vioText : lp.inkDim;
        ctx.fillText(rows[st - 1].label, xAt(st), axisY);
      }
    } else {
      ctx.fillText(rows[0].label, xAt(1), axisY);
      const midStep = Math.round(R / 2);
      if (Math.abs(midStep - turnStep) >= 2 && midStep > 1 && midStep < R) ctx.fillText(rows[midStep - 1].label, xAt(midStep), axisY);
      if (turnStep > 1 && turnStep < R) { ctx.fillStyle = lp.vioText; ctx.fillText(rows[turnIdx].label, turnX, axisY); }
      ctx.fillStyle = turnStep === R ? lp.vioText : lp.inkDim;
      ctx.fillText(rows[R - 1].label, gR, axisY);
    }
    ctx.restore();
  }

  // 5) TABLA DE TANTEO CON CABECERA EN TINTA PROFUNDA (Mismo estilo que Crónica del Día Acta)
  drawActaCardBox(ctx, padX, tableTopY, innerW, tableH, 16, lp);
  ctx.save();
  canvasRoundRect(ctx, padX, tableTopY, innerW, tableH, 16);
  ctx.clip();

  if (rows.length > 0) {
    const leftColW = !isRounds ? 256 : (hasTags ? 152 : 116);
    const plColW = (innerW - leftColW) / nPl;

    ctx.fillStyle = lp.tblHeadBg;
    ctx.fillRect(padX, tableTopY, innerW, theadH);
    ctx.fillStyle = 'rgba(226, 192, 120, 0.56)';
    ctx.fillRect(padX, tableTopY + theadH - 2, innerW, 2);

    ctx.save();
    ctx.font = '800 12.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = lp.tblHeadInk;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(isRounds ? 'RONDA' : 'CATEGORÍA', padX + 20, tableTopY + theadH / 2);

    players.forEach((p, idx) => {
      const colX = padX + leftColW + idx * plColW;
      const colCx = colX + plColW / 2;
      const pCol = typeof getPlayerColorOnDark === 'function' ? getPlayerColorOnDark(p.name) : p.color;
      ctx.font = `800 ${nPl >= 5 ? 13.5 : 15}px "IBM Plex Mono", monospace`;
      const dispName = canvasTruncateText(ctx, p.name.toUpperCase(), plColW - 30);
      const nw = ctx.measureText(dispName).width;
      const sx = colCx - (14 + nw) / 2;
      ctx.beginPath(); ctx.arc(sx + 4, tableTopY + theadH / 2, 4.5, 0, Math.PI * 2); ctx.fillStyle = pCol; ctx.fill();
      ctx.fillStyle = p.isWinner ? '#FFFDF7' : 'rgba(245, 231, 198, 0.80)';
      ctx.textAlign = 'left';
      ctx.fillText(dispName, sx + 14, tableTopY + theadH / 2);
    });
    ctx.restore();

    const valFontSz = nPl >= 6 ? 19 : (rowH <= 56 ? 21 : 23);
    const subFontSz = nPl >= 6 ? 12 : 13;

    rows.forEach((row, rIdx) => {
      const ry = tableTopY + theadH + rIdx * rowH;
      const rMidY = ry + rowH / 2;
      const isTurning = isRounds && turnIdx === rIdx;
      const isSumRow = Boolean(row.isSummaryRow);

      if (isSumRow) {
        ctx.fillStyle = lp.surfaceWin;
        ctx.fillRect(padX, ry, innerW, rowH);
      }
      if (isTurning) {
        ctx.fillStyle = lp.vioText;
        ctx.fillRect(padX, ry, 5.5, rowH);
      }

      ctx.save();
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      if (isRounds) {
        ctx.font = '800 17px "IBM Plex Mono", monospace';
        ctx.fillStyle = isTurning ? lp.vioText : lp.inkBody;
        ctx.fillText(row.label, padX + 20, rMidY);
        if (row.tag) {
          const lx = padX + 20 + ctx.measureText(row.label).width + 8;
          ctx.font = '800 12px "IBM Plex Mono", monospace';
          ctx.fillStyle = row.tagTone === 'emerald' ? lp.emText : (row.tagTone === 'coral' ? lp.rsText : lp.inkMuted);
          ctx.fillText(row.tag, lx, rMidY);
        }
      } else {
        ctx.font = '700 17.5px "Manrope", sans-serif';
        ctx.fillStyle = lp.inkBody;
        ctx.fillText(canvasTruncateText(ctx, row.label, leftColW - 30), padX + 20, rMidY);
      }
      ctx.restore();

      if (isRounds) {
        row.cells.forEach((c, cIdx) => {
          const cellX = padX + leftColW + cIdx * plColW;
          const cellCx = cellX + plColW / 2;
          const isComebackCell = isTurning && cIdx === turnHeroIdx;
          const isWinCol = Boolean(players[cIdx]?.isWinner);

          if (isComebackCell) {
            ctx.fillStyle = lp.vioBg;
            ctx.fillRect(cellX, ry, plColW, rowH);
          } else if (isCum && c.isCumLeader) {
            ctx.fillStyle = lp.surfaceWin;
            ctx.fillRect(cellX, ry, plColW, rowH);
          } else if (!isCum && isWinCol) {
            ctx.fillStyle = isDark ? 'rgba(217,179,108,0.028)' : 'rgba(154,111,38,0.024)';
            ctx.fillRect(cellX, ry, plColW, rowH);
          }

          const hasSub = isCum ? (c.delta !== null) : Boolean(c.subText || c.subBonus);
          const mainY = hasSub ? (rMidY - 9) : rMidY;
          const subY = rMidY + 13;
          const mainText = isCum ? (c.cum !== null ? String(c.cum) : '—') : c.deltaText;

          let mainCol = lp.inkStrong;
          if (isComebackCell) mainCol = lp.vioText;
          else if (isCum) mainCol = c.isCumLeader ? lp.inkStrong : lp.inkBody;
          else if (c.tone === 'pos-soft' || c.tone === 'pos-txt') mainCol = lp.emText;
          else if (c.tone === 'neg-soft' || c.tone === 'neg-txt') mainCol = lp.rsText;
          else if (c.tone === 'muted') mainCol = lp.inkDim;

          ctx.save();
          ctx.font = `800 ${valFontSz}px "IBM Plex Mono", monospace`;
          ctx.fillStyle = mainCol;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(mainText, cellCx, mainY);
          const mainW = ctx.measureText(mainText).width;

          if (isCum && c.isCumLeader) {
            canvasDrawRoundedStar(ctx, cellCx + mainW / 2 + 9, canvasGetTextVisualMidY(ctx, mainY, mainText || '0', 0), 11, isComebackCell ? lp.vioText : (isDark ? '#FBBF24' : '#B45309'));
          } else if (!isCum && (c.badge === 'caller-win' || c.badge === 'caller-loss')) {
            const bx = cellCx + mainW / 2 + 14;
            const isWinB = c.badge === 'caller-win';
            ctx.beginPath(); ctx.arc(bx, mainY, 9.5, 0, Math.PI * 2);
            ctx.fillStyle = isWinB ? lp.emBg : lp.rsBg; ctx.fill();
            ctx.font = '900 11.5px "Manrope", sans-serif';
            ctx.fillStyle = isWinB ? lp.emText : lp.rsText;
            ctx.fillText(isWinB ? '✓' : '✕', bx, mainY + 0.5);
          }

          if (hasSub) {
            ctx.font = `700 ${subFontSz}px "IBM Plex Mono", monospace`;
            if (isCum) {
              ctx.fillStyle = (c.tone === 'pos-soft' || c.tone === 'pos-txt') ? lp.emText : ((c.tone === 'neg-soft' || c.tone === 'neg-txt') ? lp.rsText : lp.inkMuted);
              ctx.fillText(c.deltaText, cellCx, subY);
            } else if (c.subBonus) {
              const basePart = `${c.subText} `;
              const wBase = ctx.measureText(basePart).width;
              const wBon = ctx.measureText(c.subBonus).width;
              const sx = cellCx - (wBase + wBon) / 2;
              ctx.textAlign = 'left';
              ctx.fillStyle = lp.inkMuted; ctx.fillText(basePart, sx, subY);
              ctx.fillStyle = lp.gdText; ctx.fillText(c.subBonus, sx + wBase, subY);
            } else {
              ctx.fillStyle = lp.inkMuted; ctx.fillText(c.subText, cellCx, subY);
            }
          }
          ctx.restore();
        });
      } else {
        row.vals.forEach((v, cIdx) => {
          const cellX = padX + leftColW + cIdx * plColW;
          const cellCx = cellX + plColW / 2;
          const isBest = row.hasSpread && v === row.maxV && row.maxV > 0;
          if (players[cIdx]?.isWinner) {
            ctx.fillStyle = isDark ? 'rgba(217,179,108,0.032)' : 'rgba(154,111,38,0.030)';
            ctx.fillRect(cellX, ry, plColW, rowH);
          }
          ctx.save();
          ctx.font = `800 ${valFontSz}px "IBM Plex Mono", monospace`;
          ctx.fillStyle = v < 0 ? lp.rsText : (isBest ? lp.emText : (v === 0 ? lp.inkDim : lp.inkStrong));
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(v < 0 ? `−${Math.abs(v)}` : String(v), cellCx, rMidY);
          ctx.restore();
        });
      }

      if (rIdx < rows.length - 1) {
        const nextSum = Boolean(rows[rIdx + 1]?.isSummaryRow);
        if (nextSum) {
          ctx.save();
          ctx.strokeStyle = lp.gdText; ctx.globalAlpha = 0.48; ctx.lineWidth = 1.5; ctx.setLineDash([6, 5]);
          ctx.beginPath(); ctx.moveTo(padX, ry + rowH - 0.5); ctx.lineTo(padX + innerW, ry + rowH - 0.5); ctx.stroke();
          ctx.restore();
        } else {
          ctx.fillStyle = lp.ruleMicro;
          ctx.fillRect(padX, ry + rowH - 1, innerW, 1);
        }
      }
    });

    ctx.fillStyle = lp.ruleSoft;
    ctx.fillRect(padX + leftColW, tableTopY + theadH, 1.2, tableH - theadH);
    for (let cIdx = 1; cIdx < nPl; cIdx++) {
      ctx.fillStyle = lp.ruleMicro;
      ctx.fillRect(padX + leftColW + cIdx * plColW, tableTopY + theadH, 1, tableH - theadH);
    }

    const footY = tableTopY + theadH + rows.length * rowH;
    ctx.fillStyle = lp.surfaceAlt;
    ctx.fillRect(padX, footY, innerW, tfootH);
    ctx.fillStyle = lp.ruleHard;
    ctx.fillRect(padX, footY, innerW, 1.8);

    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.font = '800 14.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = lp.inkStrong;
    ctx.textAlign = 'left';
    ctx.fillText('TOTAL', padX + 20, footY + tfootH / 2 + 1);

    players.forEach((p, idx) => {
      const colX = padX + leftColW + idx * plColW;
      const colCx = colX + plColW / 2;
      ctx.font = `800 ${nPl >= 6 ? 22 : 26}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = p.isWinner ? lp.gdText : lp.inkStrong;
      ctx.textAlign = 'center';
      ctx.fillText(String(p.total), colCx, footY + tfootH / 2 + 1);
    });
    ctx.restore();
  } else {
    ctx.save();
    ctx.font = '600 18px "Manrope", sans-serif';
    ctx.fillStyle = lp.inkMuted;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Partida finalizada sin rondas puntuadas.', padX + innerW / 2, tableTopY + tableH / 2);
    ctx.restore();
  }
  ctx.restore();

  // 6) Pie perfectamente alineado a la rejilla maestra
  let footLeft = isRounds
    ? (turnIdx >= 0 ? `Remontada ganadora en ${rows[turnIdx]?.label || ''}` : (isCum ? '★ líder acumulado · subtexto = puntos de ronda' : (roundModel.legend || `${match.gameName || g.name}`)))
    : (catModel?.tieNotes?.length ? catModel.tieNotes.map((p) => `${p.name}: ${p.tieNote}`).join(' · ') : `${match.gameName || g.name} · ${formatDisplayDate(match.date, match.createdAtMs)}`);
  drawActaBrandFooter(ctx, padX, innerW, footerY, footLeft, lp, isRounds && turnIdx >= 0);

  return canvas;
}

// =========================================================================
// 5B. DESGLOSE — MODO EDITORIAL (REDISEÑO GEMELO DE RECUENTO DEL DÍA EDITORIAL)
// =========================================================================
function buildEditorialBreakdownCardCanvas(match, { viewMode = 'round', iconImg = null, iconWhiteImg = null, theme = 'dark' } = {}) {
  const g = getGameById(match.gameId);
  const isDark = theme !== 'light';
  const bdKind = getMatchBreakdownKind(match);
  const isRounds = bdKind === 'rounds';
  const isCum = isRounds && viewMode === 'cum';

  const roundModel = isRounds ? extractRoundBreakdownModel(match) : null;
  const catModel = !isRounds ? extractCategoryBreakdownModel(match, g, match.meta?.breakdown) : null;
  const players = roundModel ? roundModel.players : (catModel ? catModel.players : []);
  const rows = roundModel ? roundModel.rows : (catModel ? catModel.rows : []);
  if (players.length === 0) return null;

  const story = roundModel ? roundModel.story : null;
  const showStory = Boolean(story && story.title);
  const isVioletStory = Boolean(showStory && story.tone === 'violet');
  const turnIdx = story && typeof story.turningRoundIdx === 'number' ? story.turningRoundIdx : -1;
  const turnHeroIdx = story && typeof story.heroPlayerIdx === 'number' ? story.heroPlayerIdx : -1;
  const hasSpark = Boolean(roundModel && rows.length >= 2);
  const hasTags = Boolean(roundModel && rows.some((r) => Boolean(r.tag)));
  const nPl = players.length;

  const W = 1080;
  const padX = 56;
  const innerW = W - padX * 2; // 968

  const scoreCols = nPl <= 4 ? nPl : Math.ceil(nPl / 2);
  const scoreRows = nPl <= 4 ? 1 : 2;
  const scoreRowH = scoreRows === 1 ? 112 : 94;
  const scoreBlockH = scoreRows * scoreRowH + (scoreRows > 1 ? 14 : 0);

  const sparkH = 206;
  const mastheadTopPad = 48;
  const titleBlockY = mastheadTopPad + 46;
  const scoreStripY = titleBlockY + 100;
  const sparkY = scoreStripY + scoreBlockH + 20;
  const mastheadH = hasSpark ? (sparkY + sparkH + 26) : (scoreStripY + scoreBlockH + 28);

  const bodyTop = mastheadH + 34;
  const secLblH = 28;
  const tableTop = bodyTop + secLblH;
  const theadH = 52;
  const rowH = isRounds
    ? (rows.length >= 8 ? 58 : (rows.length >= 6 ? 64 : 68))
    : (rows.length >= 8 ? 54 : 62);
  const tfootH = 64;
  const tableH = rows.length > 0 ? (theadH + rows.length * rowH + tfootH) : 100;

  const footerY = tableTop + tableH + 46;
  const H = footerY + 42;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  const gCol = g.color || '#227554';
  const gCol2 = g.color2 || gCol;
  const accent2 = isVioletStory ? '#C084FC' : gCol2;

  const inkStrong = isDark ? '#F8FAFC' : '#141716';
  const inkBody = isDark ? '#CBD5E1' : '#27302E';
  const inkMuted = isDark ? '#94A3B8' : '#64706C';
  const inkDim = isDark ? '#64748B' : '#949E9A';
  const ruleStrong = isDark ? 'rgba(255,255,255,0.18)' : 'rgba(20,23,22,0.18)';
  const ruleLight = isDark ? 'rgba(255,255,255,0.075)' : 'rgba(20,23,22,0.09)';
  const emText = isDark ? '#34D399' : '#047857';
  const rsText = isDark ? '#FB7185' : '#BE123C';
  const gdText = isDark ? '#FBBF24' : '#B45309';

  // 1) Mismo Shell Editorial Unificado que Recuento del Día
  drawEditorialCanvasShell(ctx, W, H, mastheadH, { isDark, accent1: gCol, accent2 });

  // 2A. Top bar
  ctx.save();
  ctx.font = '800 13.5px "IBM Plex Mono", monospace';
  ctx.textBaseline = 'middle';
  const modeTag = isRounds
    ? (isCum ? 'DESGLOSE · ACUMULADO' : 'DESGLOSE · RONDAS')
    : 'DESGLOSE · CATEGORÍAS';
  ctx.beginPath();
  ctx.arc(padX + 4.5, mastheadTopPad - 1, 4.2, 0, Math.PI * 2);
  ctx.fillStyle = isVioletStory ? '#C084FC' : '#34D399';
  ctx.fill();
  ctx.fillStyle = isVioletStory ? '#E9D5FF' : '#FDE68A';
  ctx.fillText(modeTag, padX + 18, mastheadTopPad);

  const cleanExtra = (isRounds && roundModel?.targetLine && /^objetivo/i.test(String(match.extraLabel || '').trim())) ? '' : (match.extraLabel || '');
  const metaRight = `${formatDisplayDate(match.date, match.createdAtMs)}${cleanExtra ? ` · ${cleanExtra}` : ''}`.toUpperCase();
  ctx.textAlign = 'right';
  ctx.font = '600 13px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.50)';
  ctx.fillText(canvasTruncateText(ctx, metaRight, 460), W - padX, mastheadTopPad);
  ctx.restore();

  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(padX, mastheadTopPad + 22, innerW, 1);

  // 2B. Icono + Título + Callout editorial de historia
  let titleX = padX;
  const badgeIcon = iconWhiteImg || iconImg;
  if (badgeIcon) {
    canvasRoundRect(ctx, padX, titleBlockY, 76, 76, 20);
    const icoGrad = ctx.createLinearGradient(padX, titleBlockY, padX + 76, titleBlockY + 76);
    icoGrad.addColorStop(0, gCol); icoGrad.addColorStop(1, gCol2);
    ctx.fillStyle = icoGrad; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.4; ctx.stroke();
    canvasSafeDrawImage(ctx, badgeIcon, padX + 14, titleBlockY + 14, 48, 48);
    titleX = padX + 96;
  }

  let storyBlockW = 0;
  if (showStory) {
    ctx.save();
    ctx.font = '700 16px "IBM Plex Mono", monospace';
    const detW = story.detail ? Math.ceil(ctx.measureText(story.detail).width) : 0;
    ctx.font = '800 12px "IBM Plex Mono", monospace';
    const titW = Math.ceil(ctx.measureText(story.title.toUpperCase()).width) + 24;
    storyBlockW = Math.min(368, Math.max(196, Math.max(detW, titW) + 32));
    const sx = W - padX - storyBlockW;
    const sy = titleBlockY + 8;
    const stCol = story.tone === 'violet' ? '#C084FC' : (story.tone === 'emerald' ? '#34D399' : '#FBBF24');
    const stTextCol = story.tone === 'violet' ? '#E9D5FF' : (story.tone === 'emerald' ? '#A7F3D0' : '#FEF3C7');

    canvasRoundRect(ctx, sx, sy, storyBlockW, 60, 12);
    ctx.fillStyle = story.tone === 'violet' ? 'rgba(168,85,247,0.16)' : 'rgba(255,255,255,0.075)';
    ctx.fill();
    ctx.strokeStyle = stCol + '72';
    ctx.lineWidth = 1.25;
    ctx.stroke();

    const titUp = story.title.toUpperCase();
    ctx.textAlign = 'right';
    ctx.font = '800 11.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = stTextCol;
    const rightEdgeS = W - padX - 16;
    const titUpW = ctx.measureText(titUp).width;
    if (story.icon === '⚡') {
      canvasDrawVectorBolt(ctx, rightEdgeS - titUpW - 11, sy + 19, 14, stCol);
      ctx.fillText(titUp, rightEdgeS, sy + 23);
    } else if (story.icon === '★') {
      canvasDrawRoundedStar(ctx, rightEdgeS - titUpW - 11, sy + 19, 13, stCol);
      ctx.fillText(titUp, rightEdgeS, sy + 23);
    } else {
      ctx.fillText(`${story.icon ? `${story.icon} ` : ''}${titUp}`, rightEdgeS, sy + 23);
    }
    if (story.detail) {
      ctx.font = '700 15.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(canvasTruncateText(ctx, story.detail, storyBlockW - 30), rightEdgeS, sy + 46);
    }
    ctx.restore();
  }

  ctx.save();
  ctx.font = '800 54px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  const maxTitleW = W - padX - titleX - (storyBlockW > 0 ? storyBlockW + 24 : 0);
  ctx.fillText(canvasTruncateText(ctx, match.gameName || g.name, maxTitleW), titleX, titleBlockY + 46);

  const subLine = (isRounds ? roundModel.roundCountLabel : catModel.eyebrow).toUpperCase();
  ctx.font = '700 13.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.54)';
  ctx.fillText(canvasTruncateText(ctx, subLine, maxTitleW), titleX, titleBlockY + 72);
  ctx.restore();

  // 2C. Dock de tarjetas de marcador (misma arquitectura exacta que los KPIs de Recuento del Día Editorial!)
  const winTotal = players[0]?.total ?? 0;
  const colGap = 14;
  const scW = (innerW - (scoreCols - 1) * colGap) / scoreCols;

  players.forEach((p, idx) => {
    const r = Math.floor(idx / scoreCols);
    const c = idx % scoreCols;
    const cx = padX + c * (scW + colGap);
    const cy = scoreStripY + r * (scoreRowH + (scoreRows > 1 ? 14 : 0));
    const pCol = typeof getPlayerColorOnDark === 'function' ? getPlayerColorOnDark(p.name) : p.color;

    ctx.save();
    canvasRoundRect(ctx, cx, cy, scW, scoreRowH, 14);
    ctx.fillStyle = p.isWinner ? 'rgba(251,191,36,0.10)' : (isDark ? '#10171D' : 'rgba(255,255,255,0.065)');
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = pCol;
    ctx.fillRect(cx, cy, scW, 3.5);
    ctx.restore();

    canvasRoundRect(ctx, cx, cy, scW, scoreRowH, 14);
    ctx.strokeStyle = p.isWinner ? 'rgba(251,191,36,0.44)' : 'rgba(255,255,255,0.11)';
    ctx.lineWidth = 1.25;
    ctx.stroke();

    const tx = cx + 18;
    const maxW = scW - 36;
    ctx.save();
    ctx.beginPath(); ctx.arc(tx + 4.5, cy + 25, 4.5, 0, Math.PI * 2); ctx.fillStyle = pCol; ctx.fill();

    ctx.font = `700 ${nPl >= 4 ? 15.5 : 17}px "Space Grotesk", "Manrope", sans-serif`;
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    const nm = canvasTruncateText(ctx, p.name, maxW - 34);
    ctx.fillText(nm, tx + 15, cy + 30);
    if (p.isWinner) {
      canvasDrawRoundedStar(ctx, tx + 15 + ctx.measureText(nm).width + 12, canvasGetTextVisualMidY(ctx, cy + 30, 'H', -5.5), 12, '#FBBF24');
    }

    const scoreFont = scoreRows === 1 ? (nPl >= 4 ? 38 : 44) : 32;
    ctx.font = `800 ${scoreFont}px "Space Grotesk", "IBM Plex Mono", sans-serif`;
    ctx.fillStyle = p.isWinner ? '#FDE68A' : '#FFFFFF';
    const totStr = String(p.total);
    const numY = cy + (scoreRows === 1 ? 78 : 65);
    ctx.fillText(totStr, tx, numY);
    const tw = ctx.measureText(totStr).width;

    ctx.font = '600 13.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.46)';
    ctx.fillText('pts', tx + tw + 6, numY - 2);

    const diff = (Number(p.total) || 0) - (Number(winTotal) || 0);
    const diffStr = p.isWinner ? 'Ganador' : (diff !== 0 ? (diff > 0 ? `+${diff}` : `−${Math.abs(diff)}`) : '');
    const subParts = [p.subStat, diffStr].filter(Boolean).join(' · ');
    if (subParts) {
      ctx.font = '600 12.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = 'rgba(255,255,255,0.50)';
      ctx.fillText(canvasTruncateText(ctx, subParts, maxW), tx, cy + scoreRowH - 12);
    }
    ctx.restore();
  });

  // 2D. Curva de evolución encapsulada en panel oscuro refinado
  if (hasSpark) {
    const spX = padX;
    const spW = innerW;
    const spH = sparkH;

    canvasRoundRect(ctx, spX, sparkY, spW, spH, 14);
    ctx.fillStyle = isDark ? '#0D1318' : 'rgba(0,0,0,0.28)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.095)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    const R = rows.length;
    const gL = spX + 24;
    const gR = spX + spW - 68;
    const gT = sparkY + 24;
    const gB = sparkY + spH - 34;
    const gW = gR - gL;
    const gH = gB - gT;

    const series = players.map((p, pIdx) => {
      const vals = [0];
      for (let r = 0; r < R; r++) vals.push(Number(rows[r].cells[pIdx]?.cum) || 0);
      return {
        p,
        vals,
        color: typeof getPlayerColorOnDark === 'function' ? getPlayerColorOnDark(p.name) : p.color,
        isWinner: Boolean(p.isWinner),
      };
    });

    const allVals = [0];
    series.forEach((s) => s.vals.forEach((v) => allVals.push(v)));
    const targetLine = roundModel.targetLine;
    if (targetLine && targetLine > 0 && Math.max(...allVals) >= targetLine * 0.7) allVals.push(targetLine);
    let minV = Math.min(...allVals);
    let maxV = Math.max(...allVals);
    if (minV === maxV) { minV -= 5; maxV += 5; }
    const span = maxV - minV;
    const lo = minV - span * 0.10;
    const hi = maxV + span * 0.13;

    const xAt = (step) => gL + (step / R) * gW;
    const yAt = (v) => gT + (1 - (v - lo) / (hi - lo)) * gH;

    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.068)';
    ctx.lineWidth = 1;
    [0.25, 0.5, 0.75].forEach((f) => {
      const gy = gT + gH * f;
      ctx.beginPath(); ctx.moveTo(gL, gy); ctx.lineTo(gR, gy); ctx.stroke();
    });

    if (minV < 0) {
      const zy = yAt(0);
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(gL, zy); ctx.lineTo(gR, zy); ctx.stroke();
      ctx.setLineDash([]);
    }

    if (targetLine && targetLine > 0 && targetLine >= lo && targetLine <= hi) {
      const ty = yAt(targetLine);
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = 'rgba(251,191,36,0.38)';
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(gL, ty); ctx.lineTo(gR, ty); ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '700 11.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = 'rgba(252,211,77,0.75)';
      ctx.fillText(`META ${targetLine}`, gL, ty - 6 < sparkY + 14 ? ty + 14 : ty - 6);
    }

    const turnStep = turnIdx >= 0 && turnIdx < R ? turnIdx + 1 : -1;
    const turnX = turnStep > 0 ? xAt(turnStep) : 0;
    const turnY = turnStep > 0 && series[0] ? yAt(series[0].vals[turnStep]) : 0;
    if (turnStep > 0) {
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(192,132,252,0.58)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(turnX, gT - 4); ctx.lineTo(turnX, gB + 4); ctx.stroke();
      ctx.setLineDash([]);
    }

    const winSeries = series.find((s) => s.isWinner) || series[0];
    if (winSeries) {
      const winPts = winSeries.vals.map((v, st) => [xAt(st), yAt(v)]);
      ctx.save();
      ctx.beginPath();
      canvasTraceMonotoneCurve(ctx, winPts);
      ctx.lineTo(winPts[winPts.length - 1][0], gB);
      ctx.lineTo(winPts[0][0], gB);
      ctx.closePath();
      const areaGrad = ctx.createLinearGradient(0, gT, 0, gB);
      areaGrad.addColorStop(0, winSeries.color + '32');
      areaGrad.addColorStop(1, winSeries.color + '00');
      ctx.fillStyle = areaGrad;
      ctx.fill();
      ctx.restore();
    }

    const drawOrder = [...series].sort((a, b) => (a.isWinner ? 1 : 0) - (b.isWinner ? 1 : 0));
    const endLabelPos = [];
    drawOrder.forEach((s) => {
      const pts = s.vals.map((v, st) => [xAt(st), yAt(v)]);
      if (s.isWinner) {
        ctx.save();
        ctx.beginPath(); canvasTraceMonotoneCurve(ctx, pts);
        ctx.strokeStyle = s.color; ctx.globalAlpha = 0.24; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.beginPath(); canvasTraceMonotoneCurve(ctx, pts);
      ctx.strokeStyle = s.color; ctx.globalAlpha = s.isWinner ? 1 : 0.78; ctx.lineWidth = s.isWinner ? 3.6 : 2.3; ctx.lineCap = 'round'; ctx.stroke();
      ctx.restore();

      const last = pts[pts.length - 1];
      ctx.beginPath(); ctx.arc(last[0], last[1], s.isWinner ? 5.6 : 4, 0, Math.PI * 2);
      ctx.fillStyle = s.color; ctx.fill();
      ctx.strokeStyle = '#0D1318'; ctx.lineWidth = 2; ctx.stroke();
      endLabelPos.push({ y: last[1], x: last[0] + 12, text: String(s.p.total), color: s.color, isWinner: s.isWinner });
    });

    endLabelPos.sort((a, b) => a.y - b.y);
    for (let i = 1; i < endLabelPos.length; i++) {
      if (endLabelPos[i].y - endLabelPos[i - 1].y < 16) endLabelPos[i].y = endLabelPos[i - 1].y + 16;
    }
    endLabelPos.forEach((lb) => {
      ctx.font = `700 ${lb.isWinner ? 15 : 13}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = lb.color; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(lb.text, lb.x, lb.y);
    });

    if (turnStep > 0) {
      ctx.beginPath(); ctx.arc(turnX, turnY, 11, 0, Math.PI * 2); ctx.fillStyle = 'rgba(192,132,252,0.24)'; ctx.fill();
      ctx.beginPath(); ctx.arc(turnX, turnY, 5.5, 0, Math.PI * 2); ctx.fillStyle = '#C084FC'; ctx.fill();
      ctx.strokeStyle = '#0D1318'; ctx.lineWidth = 2; ctx.stroke();
    }

    const axisY = sparkY + spH - 10;
    ctx.font = '700 12.5px "IBM Plex Mono", monospace';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = 'rgba(255,255,255,0.44)';
    ctx.textAlign = 'left';
    ctx.fillText('0', gL, axisY);
    if (R <= 6) {
      for (let st = 1; st <= R; st++) {
        ctx.fillStyle = (turnStep === st) ? '#C084FC' : 'rgba(255,255,255,0.44)';
        ctx.textAlign = st === R ? 'right' : 'center';
        ctx.fillText(rows[st - 1].label, st === R ? gR : xAt(st), axisY);
      }
    } else {
      ctx.textAlign = 'center';
      ctx.fillText(rows[0].label, xAt(1), axisY);
      const midStep = Math.round(R / 2);
      if (Math.abs(midStep - turnStep) >= 2 && midStep > 1 && midStep < R) ctx.fillText(rows[midStep - 1].label, xAt(midStep), axisY);
      if (turnStep > 1 && turnStep < R) { ctx.fillStyle = '#C084FC'; ctx.fillText(rows[turnIdx].label, turnX, axisY); }
      ctx.fillStyle = turnStep === R ? '#C084FC' : 'rgba(255,255,255,0.44)';
      ctx.textAlign = 'right';
      ctx.fillText(rows[R - 1].label, gR, axisY);
    }
    ctx.restore();
  }

  // 3) Tabla Box Score dentro de un Panel Elevado Editorial (exacto a las tarjetas de Recuento del Día Editorial!)
  const secLabel = isRounds
    ? (isCum ? 'CUADRO ACUMULADO · ★ LÍDER · SUBTEXTO = RONDA' : `CUADRO DE RONDAS${roundModel.legend ? ` · ${roundModel.legend.toUpperCase()}` : ''}`)
    : 'DESGLOSE POR CATEGORÍA · MEJOR MARCA EN VERDE';
  ctx.save();
  ctx.font = '800 12px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  canvasDrawTextWithStars(ctx, canvasTruncateText(ctx, secLabel, innerW), padX, bodyTop + 12, {
    align: 'left', starSize: 10, starColor: isDark ? '#FBBF24' : '#D97706', sample: 'L', yOffset: -1.2,
  });
  ctx.restore();

  drawEditorialPanelBox(ctx, padX, tableTop, innerW, tableH, 18, isDark);

  ctx.save();
  canvasRoundRect(ctx, padX, tableTop, innerW, tableH, 18);
  ctx.clip();

  if (rows.length > 0) {
    const leftColW = !isRounds ? 260 : (hasTags ? 154 : 118);
    const plColW = (innerW - leftColW) / nPl;
    const winColTint = isDark ? 'rgba(251,191,36,0.04)' : 'rgba(217,119,6,0.032)';

    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.035)' : '#F4F1EA';
    ctx.fillRect(padX, tableTop, innerW, theadH);

    ctx.save();
    ctx.font = '800 12.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = inkMuted;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(isRounds ? 'RONDA' : 'CATEGORÍA', padX + 20, tableTop + theadH / 2);

    players.forEach((p, idx) => {
      const colX = padX + leftColW + idx * plColW;
      const colCx = colX + plColW / 2;
      const pCol = isDark ? (typeof getPlayerColorOnDark === 'function' ? getPlayerColorOnDark(p.name) : p.color) : p.color;
      if (p.isWinner) {
        ctx.fillStyle = isDark ? 'rgba(251,191,36,0.075)' : 'rgba(217,119,6,0.06)';
        ctx.fillRect(colX, tableTop, plColW, theadH);
      }
      ctx.font = `800 ${nPl >= 5 ? 14 : 15}px "IBM Plex Mono", monospace`;
      const dispName = canvasTruncateText(ctx, p.name.toUpperCase(), plColW - 30);
      const nw = ctx.measureText(dispName).width;
      const sx = colCx - (14 + nw) / 2;
      ctx.beginPath(); ctx.arc(sx + 4, tableTop + theadH / 2, 4.5, 0, Math.PI * 2); ctx.fillStyle = pCol; ctx.fill();
      ctx.fillStyle = p.isWinner ? inkStrong : inkMuted;
      ctx.textAlign = 'left';
      ctx.fillText(dispName, sx + 14, tableTop + theadH / 2);
    });
    ctx.restore();

    ctx.fillStyle = ruleStrong;
    ctx.fillRect(padX, tableTop + theadH - 1.5, innerW, 1.5);

    const valFontSz = nPl >= 6 ? 19 : (rowH <= 58 ? 21 : 23);
    const subFontSz = nPl >= 6 ? 12 : 13.5;

    rows.forEach((row, rIdx) => {
      const ry = tableTop + theadH + rIdx * rowH;
      const rMidY = ry + rowH / 2;
      const isTurning = isRounds && turnIdx === rIdx;
      const isSumRow = Boolean(row.isSummaryRow);

      if (isSumRow) {
        ctx.fillStyle = isDark ? 'rgba(251,191,36,0.06)' : 'rgba(217,119,6,0.055)';
        ctx.fillRect(padX, ry, innerW, rowH);
      }
      if (isTurning) {
        ctx.fillStyle = isDark ? '#C084FC' : '#7E22CE';
        ctx.fillRect(padX, ry, 5.5, rowH);
      }

      ctx.save();
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      if (isRounds) {
        ctx.font = '800 17px "IBM Plex Mono", monospace';
        ctx.fillStyle = isTurning ? (isDark ? '#E9D5FF' : '#581C87') : inkBody;
        ctx.fillText(row.label, padX + 20, rMidY);
        if (row.tag) {
          const lx = padX + 20 + ctx.measureText(row.label).width + 8;
          ctx.font = '800 12px "IBM Plex Mono", monospace';
          ctx.fillStyle = row.tagTone === 'emerald' ? emText : (row.tagTone === 'coral' ? rsText : inkMuted);
          ctx.fillText(row.tag, lx, rMidY);
        }
      } else {
        ctx.font = '700 18px "Manrope", sans-serif';
        ctx.fillStyle = inkBody;
        ctx.fillText(canvasTruncateText(ctx, row.label, leftColW - 30), padX + 20, rMidY);
      }
      ctx.restore();

      if (isRounds) {
        row.cells.forEach((c, cIdx) => {
          const cellX = padX + leftColW + cIdx * plColW;
          const cellCx = cellX + plColW / 2;
          const isComebackCell = isTurning && cIdx === turnHeroIdx;
          const isWinCol = Boolean(players[cIdx]?.isWinner);

          if (isComebackCell) {
            ctx.fillStyle = isDark ? 'rgba(192,132,252,0.20)' : 'rgba(147,51,234,0.12)';
            ctx.fillRect(cellX, ry, plColW, rowH);
          } else if (isCum && c.isCumLeader) {
            ctx.fillStyle = isDark ? 'rgba(251,191,36,0.09)' : 'rgba(245,158,11,0.075)';
            ctx.fillRect(cellX, ry, plColW, rowH);
          } else if (!isCum && isWinCol) {
            ctx.fillStyle = winColTint;
            ctx.fillRect(cellX, ry, plColW, rowH);
          }

          const hasSub = isCum ? (c.delta !== null) : Boolean(c.subText || c.subBonus);
          const mainY = hasSub ? (rMidY - 9) : rMidY;
          const subY = rMidY + 13;
          const mainText = isCum ? (c.cum !== null ? String(c.cum) : '—') : c.deltaText;

          let mainCol = inkStrong;
          if (isComebackCell) mainCol = isDark ? '#F3E8FF' : '#6B21A8';
          else if (isCum) mainCol = c.isCumLeader ? (isDark ? '#FEF3C7' : '#141716') : inkStrong;
          else if (c.tone === 'pos-soft' || c.tone === 'pos-txt') mainCol = emText;
          else if (c.tone === 'neg-soft' || c.tone === 'neg-txt') mainCol = rsText;
          else if (c.tone === 'muted') mainCol = inkDim;

          ctx.save();
          ctx.font = `800 ${valFontSz}px "IBM Plex Mono", monospace`;
          ctx.fillStyle = mainCol;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(mainText, cellCx, mainY);
          const mainW = ctx.measureText(mainText).width;

          if (isCum && c.isCumLeader) {
            const starCol = isComebackCell ? (isDark ? '#C084FC' : '#7E22CE') : (isDark ? '#FBBF24' : '#D97706');
            canvasDrawRoundedStar(ctx, cellCx + mainW / 2 + 9, canvasGetTextVisualMidY(ctx, mainY, mainText || '0', 0), 11, starCol);
          } else if (!isCum && (c.badge === 'caller-win' || c.badge === 'caller-loss')) {
            const bx = cellCx + mainW / 2 + 14;
            const isWinB = c.badge === 'caller-win';
            ctx.beginPath(); ctx.arc(bx, mainY, 9.5, 0, Math.PI * 2);
            ctx.fillStyle = isWinB
              ? (isDark ? 'rgba(16,185,129,0.22)' : 'rgba(4,120,87,0.13)')
              : (isDark ? 'rgba(244,63,94,0.22)' : 'rgba(190,18,60,0.12)');
            ctx.fill();
            ctx.font = '900 11.5px "Manrope", sans-serif';
            ctx.fillStyle = isWinB ? emText : rsText;
            ctx.fillText(isWinB ? '✓' : '✕', bx, mainY + 0.5);
          }

          if (hasSub) {
            ctx.font = `700 ${subFontSz}px "IBM Plex Mono", monospace`;
            if (isCum) {
              ctx.fillStyle = (c.tone === 'pos-soft' || c.tone === 'pos-txt') ? emText : ((c.tone === 'neg-soft' || c.tone === 'neg-txt') ? rsText : inkMuted);
              ctx.fillText(c.deltaText, cellCx, subY);
            } else if (c.subBonus) {
              const basePart = `${c.subText} `;
              const wBase = ctx.measureText(basePart).width;
              const wBon = ctx.measureText(c.subBonus).width;
              const sx = cellCx - (wBase + wBon) / 2;
              ctx.textAlign = 'left';
              ctx.fillStyle = inkMuted; ctx.fillText(basePart, sx, subY);
              ctx.fillStyle = gdText; ctx.fillText(c.subBonus, sx + wBase, subY);
            } else {
              ctx.fillStyle = inkMuted; ctx.fillText(c.subText, cellCx, subY);
            }
          }
          ctx.restore();
        });
      } else {
        row.vals.forEach((v, cIdx) => {
          const cellX = padX + leftColW + cIdx * plColW;
          const cellCx = cellX + plColW / 2;
          const isBest = row.hasSpread && v === row.maxV && row.maxV > 0;
          if (players[cIdx]?.isWinner) {
            ctx.fillStyle = winColTint;
            ctx.fillRect(cellX, ry, plColW, rowH);
          }
          ctx.save();
          ctx.font = `800 ${valFontSz}px "IBM Plex Mono", monospace`;
          ctx.fillStyle = v < 0 ? rsText : (isBest ? emText : (v === 0 ? inkDim : inkStrong));
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(v < 0 ? `−${Math.abs(v)}` : String(v), cellCx, rMidY);
          ctx.restore();
        });
      }

      if (rIdx < rows.length - 1) {
        const nextSum = Boolean(rows[rIdx + 1]?.isSummaryRow);
        if (nextSum) {
          ctx.save();
          ctx.strokeStyle = isDark ? 'rgba(251,191,36,0.34)' : 'rgba(180,83,9,0.36)';
          ctx.lineWidth = 1.6; ctx.setLineDash([6, 5]);
          ctx.beginPath(); ctx.moveTo(padX, ry + rowH - 0.5); ctx.lineTo(padX + innerW, ry + rowH - 0.5); ctx.stroke();
          ctx.restore();
        } else {
          ctx.fillStyle = ruleLight;
          ctx.fillRect(padX, ry + rowH - 1, innerW, 1);
        }
      }
    });

    // Fila TOTAL
    const footY = tableTop + theadH + rows.length * rowH;
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.035)' : '#F4F1EA';
    ctx.fillRect(padX, footY, innerW, tfootH);
    ctx.fillStyle = ruleStrong;
    ctx.fillRect(padX, footY, innerW, 1.8);

    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.font = '800 14.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = inkMuted;
    ctx.textAlign = 'left';
    ctx.fillText('TOTAL', padX + 20, footY + tfootH / 2);

    players.forEach((p, idx) => {
      const colX = padX + leftColW + idx * plColW;
      const colCx = colX + plColW / 2;
      ctx.font = `800 ${nPl >= 6 ? 22 : 26}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = p.isWinner ? emText : inkStrong;
      ctx.textAlign = 'center';
      ctx.fillText(String(p.total), colCx, footY + tfootH / 2);
    });
    ctx.restore();
  } else {
    ctx.save();
    ctx.font = '600 18px "Manrope", sans-serif';
    ctx.fillStyle = inkMuted;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Partida finalizada sin rondas puntuadas.', padX + innerW / 2, tableTop + tableH / 2);
    ctx.restore();
  }
  ctx.restore();

  // 4) Pie Editorial limpio
  let footLeft = '';
  if (isRounds && turnIdx >= 0) {
    footLeft = `Remontada ganadora en ${rows[turnIdx]?.label || ''}`;
  } else if (!isRounds && catModel?.tieNotes?.length) {
    footLeft = catModel.tieNotes.map((p) => `${p.name}: ${p.tieNote}`).join(' · ');
  }
  drawEditorialBrandFooter(ctx, W, footerY, footLeft, isDark, isRounds && turnIdx >= 0);
  return canvas;
}

async function openShareBreakdownPngModal(matchId, initialViewMode = 'round') {
  const m = matchHistory.find((x) => x.id === matchId);
  if (!m) return;
  const g = getGameById(m.gameId);
  const isRounds = getMatchBreakdownKind(m) === 'rounds';
  let theme = getDefaultShareTheme();
  let style = getDefaultShareStyle();
  let viewMode = initialViewMode === 'cum' ? 'cum' : 'round';

  const bdPlayerNames = (m.players || []).map((p) => p?.name).filter(Boolean);
  const [iconWhite, iconTinted, playerAvatars] = await Promise.all([
    loadGameIconImage(g.icon, '#FFFFFF', 512),
    loadGameIconImage(g.icon, g.color || '#12241E', 512),
    loadActaPlayerAvatars(bdPlayerNames),
    ensureShareFontsReady(),
  ]);

  const safeName = slugifyShareFilename(m.gameName, 'desglose');

  const renderPreview = () => {
    let canvas = null;
    let previewUrl = '';
    try {
      canvas = buildBreakdownCardCanvas(m, {
        viewMode,
        iconImg: theme === 'light' ? iconTinted : iconWhite,
        iconWhiteImg: iconWhite,
        theme,
        style,
        playerAvatars,
      });
      if (!canvas) {
        showToast('No se pudo generar el desglose PNG', 'danger');
        return;
      }
      previewUrl = canvas.toDataURL('image/png');
    } catch (err) {
      console.error('Error al generar desglose PNG:', err);
      showToast('Error al generar PNG: ' + (err?.message || 'reintenta'), 'danger');
      return;
    }
    const modeSuffix = isRounds ? (viewMode === 'cum' ? '_acumulado' : '_rondas') : '_categorias';
    const filename = `ludoteca_${safeName}_desglose${modeSuffix}_${m.date || todayISO()}.png`;

    const modeSwitchHtml = isRounds ? `
      <div class="rbd-png-mode-switch" role="tablist" aria-label="Vista del desglose PNG">
        <button type="button" role="tab" aria-selected="${viewMode === 'round'}" data-bd-png-mode="round"
          class="btn-tap rbd-png-mode-btn ${viewMode === 'round' ? 'is-active' : ''}">Ronda</button>
        <button type="button" role="tab" aria-selected="${viewMode === 'cum'}" data-bd-png-mode="cum"
          class="btn-tap rbd-png-mode-btn ${viewMode === 'cum' ? 'is-active' : ''}">Acum.</button>
      </div>
    ` : '';

    const bodyHtml = `
      <div class="space-y-2.5">
        <div class="grid grid-cols-2 gap-1.5">
          ${renderShareStyleToggleHtml(style, 'Acta')}
          ${renderShareThemeToggleHtml(theme)}
        </div>
        ${modeSwitchHtml ? `<div class="flex justify-center">${modeSwitchHtml}</div>` : ''}
        <div class="share-png-frame ${theme === 'light' ? 'is-light' : ''}">
          <img src="${previewUrl}" alt="Desglose de ${esc(m.gameName)}" class="w-full h-auto block" />
        </div>
        <p class="text-[11px] text-center text-inkMuted dark:text-white/55">${style === 'classic' ? 'Acta de Tanteo (2160px) · hoja reglada y sellos de tinta por jugador.' : 'Desglose Editorial (2160px) · a juego con el recuento del día.'}</p>
      </div>
    `;

    openModal({
      title: `Desglose PNG · ${m.gameName}`,
      subtitle: `${formatDisplayDate(m.date, m.createdAtMs)}${m.extraLabel ? ` · ${m.extraLabel}` : ''}`,
      bodyHtml,
      actions: [
        {
          label: 'Descargar PNG',
          keepOpen: true,
          onClick: () => shareOrDownloadCanvasPng(canvas, filename, `Desglose · ${m.gameName}`, true),
        },
        {
          label: 'Compartir',
          className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
          keepOpen: true,
          onClick: () => shareOrDownloadCanvasPng(canvas, filename, `Desglose de ${m.gameName}`, false),
        },
      ],
    });

    const bodyEl = document.getElementById('modal-body');
    if (bodyEl) {
      bodyEl.onclick = (e) => {
        const sBtn = e.target.closest('[data-share-style]');
        if (sBtn) {
          const nextStyle = sBtn.dataset.shareStyle === 'classic' ? 'classic' : 'editorial';
          if (nextStyle !== style) {
            style = nextStyle;
            setDefaultShareStyle(style);
            renderPreview();
          }
          return;
        }
        const tBtn = e.target.closest('[data-share-theme]');
        if (tBtn) {
          const nextTheme = tBtn.dataset.shareTheme === 'light' ? 'light' : 'dark';
          if (nextTheme !== theme) {
            theme = nextTheme;
            renderPreview();
          }
          return;
        }
        const mBtn = e.target.closest('[data-bd-png-mode]');
        if (mBtn) {
          const nextMode = mBtn.dataset.bdPngMode === 'cum' ? 'cum' : 'round';
          if (nextMode !== viewMode) {
            viewMode = nextMode;
            renderPreview();
          }
        }
      };
    }
  };

  renderPreview();
}
