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

async function ensureShareFontsReady() {
  try {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 700)),
      ]);
    }
  } catch (e) {}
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

async function loadThemedCoopShareAssets(match, g) {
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
function canvasDrawInkGradeStamp(ctx, cx, cy, gradeId, { radius = 25, angleDeg = null, isLight = true, seedKey = '' } = {}) {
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
  applyInkStampDistress(sctx, logicalSz, logicalSz, hSeed, { intensity: 1.08 });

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
  if (botLine) {
    sctx.font = '800 16.5px "IBM Plex Mono", monospace';
    sctx.fillText(canvasTruncateText(sctx, topLine, w - 24), 0, -9.5);
    sctx.font = '700 11.5px "IBM Plex Mono", monospace';
    sctx.fillText(canvasTruncateText(sctx, botLine, w - 24), 0, 11.5);
  } else {
    sctx.font = '800 17.5px "IBM Plex Mono", monospace';
    sctx.fillText(canvasTruncateText(sctx, topLine, w - 24), 0, 1);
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

function buildMatchCardCanvas(match, iconImg = null, theme = 'dark', style = 'editorial', coopAssets = null) {
  const _gThemed = getGameById(match.gameId);
  if (_gThemed?.extraType === 'the_crew') {
    return style === 'classic'
      ? buildTheCrewArchiveCanvas(match, iconImg, theme, coopAssets)
      : buildTheCrewShareCanvas(match, iconImg, theme, 'editorial', coopAssets);
  }
  if (_gThemed?.extraType === 'pandemic') {
    return style === 'classic'
      ? buildPandemicNewspaperCanvas(match, iconImg, theme, coopAssets)
      : buildPandemicShareCanvas(match, iconImg, theme, 'editorial', coopAssets);
  }
  if (_gThemed?.extraType === 'sky_team') {
    return style === 'classic'
      ? buildSkyTeamBoardingPassCanvas(match, iconImg, theme, coopAssets)
      : buildSkyTeamShareCanvas(match, iconImg, theme, 'editorial', coopAssets);
  }
  if (style === 'editorial') {
    return buildEditorialMatchCardCanvas(match, iconImg, theme);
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
// 2. RECUENTO DEL DÍA / VELADA (PNG) — PÓSTER EDITORIAL TOPE DE GAMA
// =========================================================================
function buildDayLogCardCanvas(sessionData, iconMaps = {}, theme = 'dark', style = 'editorial') {
  if (style === 'editorial') {
    return buildEditorialDayLogCardCanvas(sessionData, iconMaps, theme);
  }
  const pal = getShareThemePalette(theme);
  // Orden cronológico real (1.ª partida arriba → última abajo)
  const matches = (sessionData.matches || []).slice(0, 16);
  const W = 1080;
  const innerW = W - 128; // 952
  const useTwoCol = matches.length >= 5;
  const colGap = 18;
  const colW = (innerW - colGap) / 2; // 467
  const centeredCompactX = 64 + Math.round((innerW - colW) / 2); // 306

  const whiteIconMap = (iconMaps && iconMaps.white) ? iconMaps.white : (iconMaps || {});
  const colorIconMap = (iconMaps && iconMaps.color) ? iconMaps.color : (iconMaps || {});

  // Juegos únicos del día en orden de aparición
  const uniqueDayGames = [];
  const seenGameIds = new Set();
  matches.forEach((m) => {
    const g = getGameById(m.gameId);
    if (!seenGameIds.has(g.id)) {
      seenGameIds.add(g.id);
      uniqueDayGames.push(g);
    }
  });

  // Recuento de victorias de la jornada (Balance final)
  const winTally = {};
  let coopWinsToday = 0;
  let coopTotalToday = 0;
  matches.forEach((m) => {
    if (getMatchScoringType(m) === 'coop') {
      coopTotalToday += 1;
      if (m.meta?.coopWon) coopWinsToday += 1;
      return;
    }
    (m.players || []).forEach((p) => {
      const k = normName(p.name);
      if (!k) return;
      if (!winTally[k]) winTally[k] = { key: k, name: p.name, wins: 0, plays: 0 };
      winTally[k].plays += 1;
      if (p.winner) winTally[k].wins += 1;
    });
  });
  const tallyAll = Object.values(winTally).sort((a, b) => (b.wins - a.wins) || (b.plays - a.plays) || a.name.localeCompare(b.name, 'es'));
  const tallyList = tallyAll.slice(0, 5);
  const maxDayWins = tallyList.length > 0 ? tallyList[0].wins : 0;
  const totalCompWins = tallyAll.reduce((s, t) => s + t.wins, 0);

  // Calificación media del día por jugador (para la tarjeta gemela «Nota del día» en jornadas impares de 2 cols)
  const gradeAgg = {};
  matches.forEach((m) => {
    const isCoop = getMatchScoringType(m) === 'coop';
    const perf = computeMatchPerformanceGrades(m);
    (m.players || []).forEach((p) => {
      const k = normName(p.name);
      if (!k) return;
      const gId = perf.byKey[k]?.grade || (isCoop ? perf.teamGrade : 'C');
      const val = MATCH_GRADE_NUM_VAL[gId] || 3;
      if (!gradeAgg[k]) gradeAgg[k] = { key: k, name: p.name, sum: 0, count: 0, wins: 0 };
      gradeAgg[k].sum += val;
      gradeAgg[k].count += 1;
      if (isCoop ? Boolean(m.meta?.coopWon) : Boolean(p.winner)) gradeAgg[k].wins += 1;
    });
  });
  const dayGradesRanked = Object.values(gradeAgg)
    .map((x) => {
      const avg = x.count > 0 ? (x.sum / x.count) : 3;
      const idxGrade = Math.max(1, Math.min(7, Math.round(avg)));
      return { ...x, avg, grade: MATCH_NUM_TO_GRADE[idxGrade] || 'C' };
    })
    .sort((a, b) => (b.avg - a.avg) || (b.wins - a.wins) || (b.count - a.count) || a.name.localeCompare(b.name, 'es'))
    .slice(0, 4);

  const getDayGradesCardHeight = () => 86 + Math.max(1, dayGradesRanked.length) * 42 + 14;

  const matchHasScoredMargin = (m) => {
    if (getMatchScoringType(m) !== 'points') return false;
    const pls = m.players || [];
    return pls.length >= 2 && pls.every((p) => p.score !== null && p.score !== undefined && p.score !== '');
  };

  const getSingleColHeight = (m) => {
    const isCoop = getMatchScoringType(m) === 'coop';
    if (isCoop) return 180;
    const pCount = Math.min(6, (m.players || []).length);
    return 106 + Math.max(1, pCount) * 60 + 16;
  };

  const getCompactColHeight = (m) => {
    const isCoop = getMatchScoringType(m) === 'coop';
    if (isCoop) return 150;
    const pCount = Math.min(4, (m.players || []).length);
    const rStep = matchHasScoredMargin(m) ? 48 : 42;
    return 86 + Math.max(1, pCount) * rStep + 14;
  };

  // Filas adaptativas:
  // - 1–4 partidas: tarjetas detalladas a 1 columna
  // - 5+ partidas: cuadrícula de 2 columnas; si queda una tarjeta impar (y tiene ≤4 jug.), va en tamaño compacto CENTRADA
  //   (solo mesas grandes de 5+ jugadores ocupan ancho completo para que respiren bien).
  const layoutRows = [];
  if (!useTwoCol) {
    matches.forEach((m, idx) => {
      layoutRows.push({
        type: 'single',
        items: [{ m, idx, x: 64, w: innerW }],
        h: getSingleColHeight(m),
      });
    });
  } else {
    let i = 0;
    while (i < matches.length) {
      const mA = matches[i];
      const isLargeA = getMatchScoringType(mA) !== 'coop' && (mA.players || []).length >= 5;
      if (isLargeA) {
        layoutRows.push({
          type: 'single',
          items: [{ m: mA, idx: i, x: 64, w: innerW }],
          h: getSingleColHeight(mA),
        });
        i += 1;
        continue;
      }

      const mB = i + 1 < matches.length ? matches[i + 1] : null;
      const isLargeB = mB ? (getMatchScoringType(mB) !== 'coop' && (mB.players || []).length >= 5) : false;

      if (!mB || isLargeB) {
        if (!mB && dayGradesRanked.length > 0) {
          const hPair = Math.max(getCompactColHeight(mA), getDayGradesCardHeight());
          layoutRows.push({
            type: 'pair_summary',
            items: [
              { kind: 'match', m: mA, idx: i, x: 64, w: colW },
              { kind: 'day_grades', x: 64 + colW + colGap, w: colW },
            ],
            h: hPair,
          });
        } else {
          layoutRows.push({
            type: 'centered',
            items: [{ m: mA, idx: i, x: centeredCompactX, w: colW }],
            h: getCompactColHeight(mA),
          });
        }
        i += 1;
      } else {
        const hPair = Math.max(getCompactColHeight(mA), getCompactColHeight(mB));
        layoutRows.push({
          type: 'pair',
          items: [
            { m: mA, idx: i, x: 64, w: colW },
            { m: mB, idx: i + 1, x: 64 + colW + colGap, w: colW },
          ],
          h: hPair,
        });
        i += 2;
      }
    }
  }

  const heroSubText = /^mesa:/i.test(String(sessionData.subtitle || '').trim()) ? '' : String(sessionData.subtitle || '').trim();
  const hasHeroSub = Boolean(heroSubText);
  const heroY = 64;
  const heroH = hasHeroSub ? 214 : 196;
  const sectionHdrY = heroY + heroH + 34;
  const cardsStartY = sectionHdrY + 24;
  const rowGap = useTwoCol ? 16 : 20;
  const totalCardsH = layoutRows.reduce((sum, r) => sum + r.h + rowGap, 0);

  const hasCompBalance = tallyList.length > 0;
  const hasDomBar = totalCompWins > 0 && tallyList.length > 0;
  const balanceH = hasCompBalance ? (hasDomBar ? 196 : 168) : 114;
  const balanceY = cardsStartY + totalCardsH + 8;
  const dayContentBottom = balanceY + balanceH;
  const H = dayContentBottom + 126;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  // 1) Fondo atmosférico + textura arquitectónica de micro-puntos dentro del marco
  const primaryGameCol = uniqueDayGames[0]?.color || '#10B981';
  const secondaryGameCol = uniqueDayGames[1]?.color || uniqueDayGames[0]?.color2 || '#D97706';
  drawCanvasBackground(ctx, W, H, pal, primaryGameCol, secondaryGameCol);

  ctx.save();
  canvasRoundRect(ctx, 36, 36, W - 72, H - 72, 42);
  ctx.clip();
  ctx.fillStyle = pal.isLight ? 'rgba(15, 23, 28, 0.042)' : 'rgba(255, 255, 255, 0.036)';
  for (let gx = 56; gx < W - 44; gx += 32) {
    for (let gy = 56; gy < H - 44; gy += 32) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.35, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // 2) PORTADA HERO OBSIDIANA COMPACTA (sin Protagonista duplicado; telemetría limpia a la derecha)
  ctx.save();
  if (pal.isLight) {
    ctx.shadowColor = 'rgba(10, 18, 15, 0.20)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 12;
  }
  canvasRoundRect(ctx, 64, heroY, innerW, heroH, 30);
  const heroBg = ctx.createLinearGradient(64, heroY, W - 64, heroY + heroH);
  heroBg.addColorStop(0, '#0A1210');
  heroBg.addColorStop(0.54, '#111D19');
  heroBg.addColorStop(1, '#0C1211');
  ctx.fillStyle = heroBg;
  ctx.fill();
  ctx.restore();

  ctx.save();
  canvasRoundRect(ctx, 64, heroY, innerW, heroH, 30);
  ctx.clip();

  const hGlow1 = ctx.createRadialGradient(140, heroY + 34, 10, 140, heroY + 34, 400);
  hGlow1.addColorStop(0, primaryGameCol + '46');
  hGlow1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = hGlow1;
  ctx.fillRect(64, heroY, innerW, heroH);

  const hGlow2 = ctx.createRadialGradient(W - 140, heroY + heroH - 16, 10, W - 140, heroY + heroH - 16, 360);
  hGlow2.addColorStop(0, 'rgba(245, 158, 11, 0.24)');
  hGlow2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = hGlow2;
  ctx.fillRect(64, heroY, innerW, heroH);

  const heroWmImg = uniqueDayGames[0] ? whiteIconMap[uniqueDayGames[0].icon] : null;
  if (heroWmImg) {
    ctx.save();
    ctx.globalAlpha = 0.055;
    ctx.translate(570, heroY + heroH * 0.56);
    ctx.rotate(-12 * Math.PI / 180);
    ctx.drawImage(heroWmImg, -96, -96, 192, 192);
    ctx.restore();
  }

  // Cinta cromática superior con la paleta real del día
  const ribbonGrad = ctx.createLinearGradient(64, heroY, W - 64, heroY);
  if (uniqueDayGames.length >= 2) {
    const stops = uniqueDayGames.slice(0, 4);
    stops.forEach((dg, sIdx) => {
      ribbonGrad.addColorStop(sIdx / (stops.length - 1), dg.color || '#10B981');
    });
  } else {
    ribbonGrad.addColorStop(0, primaryGameCol);
    ribbonGrad.addColorStop(0.6, '#10B981');
    ribbonGrad.addColorStop(1, '#FBBF24');
  }
  ctx.fillStyle = ribbonGrad;
  ctx.fillRect(64, heroY, innerW, 8);
  ctx.restore();

  canvasRoundRect(ctx, 64, heroY, innerW, heroH, 30);
  ctx.strokeStyle = pal.isLight ? 'rgba(15, 23, 28, 0.16)' : 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Izquierda del Hero: Eyebrow + Fecha/Título + Tira pura de iconos de juegos
  ctx.beginPath();
  ctx.arc(106, heroY + 42, 4.8, 0, Math.PI * 2);
  ctx.fillStyle = '#34D399';
  ctx.fill();

  ctx.font = '800 16px "IBM Plex Mono", "Space Grotesk", monospace';
  ctx.fillStyle = '#FCD34D';
  ctx.fillText(sessionData.kind === 'velada' ? 'RECUENTO DE LA VELADA' : 'RECUENTO DEL DÍA', 122, heroY + 48);

  ctx.font = '800 50px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(canvasTruncateText(ctx, sessionData.title, 496), 100, heroY + 105);

  if (hasHeroSub) {
    ctx.font = '600 19px "Manrope", sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.66)';
    ctx.fillText(canvasTruncateText(ctx, heroSubText, 496), 100, heroY + 134);
  }

  // Strip limpio solo con los emblemas de color de los juegos del día
  const badgeY = hasHeroSub ? (heroY + 150) : (heroY + 128);
  let bx = 100;
  const maxShownBadges = 8;
  uniqueDayGames.slice(0, maxShownBadges).forEach((dg) => {
    canvasRoundRect(ctx, bx, badgeY, 42, 42, 12);
    const bgG = ctx.createLinearGradient(bx, badgeY, bx + 42, badgeY + 42);
    bgG.addColorStop(0, dg.color || '#227554');
    bgG.addColorStop(1, dg.color2 || dg.color || '#123B2B');
    ctx.fillStyle = bgG;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.26)';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    const wIco = whiteIconMap[dg.icon] || null;
    if (wIco) ctx.drawImage(wIco, bx + 8.5, badgeY + 8.5, 25, 25);
    bx += 51;
  });
  if (uniqueDayGames.length > maxShownBadges) {
    const extraTxt = `+${uniqueDayGames.length - maxShownBadges}`;
    canvasRoundRect(ctx, bx, badgeY + 5, 42, 32, 10);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.font = '800 15px "IBM Plex Mono", monospace';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fillText(extraTxt, bx + 21, badgeY + 26);
    ctx.textAlign = 'left';
  }

  // Derecha del Hero: Placa de 3 métricas limpias en línea (PARTIDAS | EN MESA | JUEGOS)
  const dockW = 362;
  const dockH = 118;
  const dockX = W - 64 - 30 - dockW; // 624
  const dockY = heroY + Math.round((heroH - dockH) / 2);

  canvasRoundRect(ctx, dockX, dockY, dockW, dockH, 22);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.065)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  const durHeroVal = sessionData.durLabel && sessionData.durLabel !== '—' ? sessionData.durLabel : '—';
  const colWidths = [104, 154, 104];
  const heroMetrics = [
    { val: String(sessionData.totalPlays), lbl: sessionData.totalPlays === 1 ? 'PARTIDA' : 'PARTIDAS', color: '#FFFFFF', size: 38 },
    { val: durHeroVal, lbl: 'EN MESA', color: '#FDE68A', size: durHeroVal.length > 5 ? 29 : 34 },
    { val: String(sessionData.uniqueGamesCount), lbl: sessionData.uniqueGamesCount === 1 ? 'JUEGO' : 'JUEGOS', color: '#6EE7B7', size: 38 },
  ];

  let mCursorX = dockX;
  heroMetrics.forEach((hm, mIdx) => {
    const cw = colWidths[mIdx];
    const cx = mCursorX + cw / 2;
    if (mIdx > 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.fillRect(mCursorX, dockY + 22, 1.2, dockH - 44);
    }
    ctx.textAlign = 'center';
    ctx.font = `800 ${hm.size}px "Space Grotesk", sans-serif`;
    ctx.fillStyle = hm.color;
    ctx.fillText(hm.val, cx, dockY + 61);

    ctx.font = '700 12.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.54)';
    ctx.fillText(hm.lbl, cx, dockY + 90);
    mCursorX += cw;
  });
  ctx.textAlign = 'left';

  // 3) CABECERA EDITORIAL DE LA CRÓNICA (01 → N)
  ctx.font = '800 16px "IBM Plex Mono", monospace';
  ctx.fillStyle = pal.inkMuted;
  const chronLeft = 'CRÓNICA DE LA JORNADA';
  ctx.fillText(chronLeft, 68, sectionHdrY);
  const leftW = ctx.measureText(chronLeft).width;

  const chronRight = matches.length >= 2
    ? `01 → ${String(matches.length).padStart(2, '0')} · ORDEN DE MESA`
    : '01 · PARTIDA DEL DÍA';
  ctx.textAlign = 'right';
  ctx.font = '700 15px "IBM Plex Mono", monospace';
  ctx.fillStyle = pal.inkDim;
  ctx.fillText(chronRight, W - 68, sectionHdrY);
  const rightW = ctx.measureText(chronRight).width;
  ctx.textAlign = 'left';

  ctx.fillStyle = pal.cardStroke;
  ctx.fillRect(68 + leftW + 18, sectionHdrY - 5, Math.max(20, innerW - leftW - rightW - 44), 1.2);

  // 4) TARJETAS DE PARTIDA (1 COLUMNA — 1–4 partidas o mesas de 5+ jug.)
  const drawFullCard = (m, idx, x, y, w, h) => {
    const g = getGameById(m.gameId);
    const gCol = g.color || '#10B981';
    const gCol2 = g.color2 || gCol;
    const scoringType = getMatchScoringType(m);
    const isCoop = scoringType === 'coop';
    const isPointsGame = scoringType === 'points';
    const perf = computeMatchPerformanceGrades(m);
    const players = (m.players || []).slice(0, 6);

    ctx.save();
    if (pal.isLight) {
      ctx.shadowColor = 'rgba(15, 23, 28, 0.065)';
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = 9;
    }
    canvasRoundRect(ctx, x, y, w, h, 28);
    ctx.fillStyle = pal.cardBg;
    ctx.fill();
    ctx.restore();

    ctx.save();
    canvasRoundRect(ctx, x, y, w, h, 28);
    ctx.clip();

    const wash = ctx.createRadialGradient(x + 60, y + 36, 10, x + 60, y + 36, 380);
    wash.addColorStop(0, gCol + (pal.isLight ? '16' : '2A'));
    wash.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = wash;
    ctx.fillRect(x, y, w, h);

    const wmImg = pal.isLight ? (colorIconMap[g.icon] || whiteIconMap[g.icon]) : (whiteIconMap[g.icon] || colorIconMap[g.icon]);
    if (wmImg) {
      ctx.save();
      ctx.globalAlpha = pal.isLight ? 0.048 : 0.068;
      ctx.translate(x + w - 78, y + h - 42);
      ctx.rotate(-12 * Math.PI / 180);
      ctx.drawImage(wmImg, -84, -84, 168, 168);
      ctx.restore();
    }

    const railG = ctx.createLinearGradient(x, y, x, y + h);
    railG.addColorStop(0, gCol);
    railG.addColorStop(1, gCol2);
    ctx.fillStyle = railG;
    ctx.fillRect(x, y, 7, h);
    ctx.restore();

    canvasRoundRect(ctx, x, y, w, h, 28);
    ctx.strokeStyle = pal.isLight ? (gCol + '2E') : (gCol + '40');
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Insignia del juego
    ctx.save();
    if (pal.isLight) {
      ctx.shadowColor = gCol + '44';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 4;
    }
    canvasRoundRect(ctx, x + 28, y + 20, 60, 60, 17);
    const icoGrad = ctx.createLinearGradient(x + 28, y + 20, x + 88, y + 80);
    icoGrad.addColorStop(0, gCol);
    icoGrad.addColorStop(1, gCol2);
    ctx.fillStyle = icoGrad;
    ctx.fill();
    ctx.restore();

    const wIco = whiteIconMap[g.icon] || colorIconMap[g.icon] || null;
    if (wIco) ctx.drawImage(wIco, x + 41, y + 33, 34, 34);

    // Micro-índice cronológico (01, 02, 03)
    const idxTag = String(idx + 1).padStart(2, '0');
    canvasRoundRect(ctx, x + 104, y + 23, 38, 24, 7);
    ctx.fillStyle = gCol + (pal.isLight ? '1B' : '38');
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.font = '800 13.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = pal.isLight ? gCol : '#FFFFFF';
    ctx.fillText(idxTag, x + 123, y + 40);
    ctx.textAlign = 'left';

    // Sello de veredicto a la derecha
    let titleMaxW = 540;
    const verdictLabel = isCoop
      ? (m.meta?.coopWon ? perf.verdict : 'DERROTA')
      : (perf.verdict && perf.verdict !== 'PARTIDA EN MESA' ? perf.verdict : '');
    if (verdictLabel) {
      ctx.font = '800 14.5px "IBM Plex Mono", monospace';
      const vw = Math.ceil(ctx.measureText(verdictLabel).width) + 26;
      const vx = x + w - 28 - vw;
      canvasRoundRect(ctx, vx, y + 26, vw, 32, 10);
      if (perf.verdictTone === 'rose') {
        ctx.fillStyle = pal.roseBg;
        ctx.strokeStyle = pal.isLight ? 'rgba(225, 29, 72, 0.30)' : 'rgba(251, 113, 133, 0.38)';
      } else if (perf.verdictTone === 'emerald') {
        ctx.fillStyle = pal.emeraldBg;
        ctx.strokeStyle = pal.isLight ? 'rgba(16, 185, 129, 0.32)' : 'rgba(52, 211, 153, 0.40)';
      } else {
        ctx.fillStyle = pal.winBoxBg;
        ctx.strokeStyle = pal.winBoxStroke;
      }
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = perf.verdictTone === 'rose' ? pal.roseText : (perf.verdictTone === 'emerald' ? pal.emeraldText : pal.goldText);
      ctx.textAlign = 'center';
      ctx.fillText(verdictLabel, vx + vw / 2, y + 47);
      ctx.textAlign = 'left';
      titleMaxW = Math.max(240, vx - (x + 154) - 18);
    }

    ctx.font = '800 30px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = pal.inkStrong;
    ctx.fillText(canvasTruncateText(ctx, m.gameName, titleMaxW), x + 152, y + 47);

    const subBits = [];
    if (m.duration) subBits.push(`${m.duration}m`);
    if (m.extraLabel) {
      const cleanedExtra = String(m.extraLabel)
        .split(/\s*·\s*/)
        .filter((pt) => !isCoop || !/^(superado|derrota)$/i.test(pt.trim()))
        .join(' · ');
      if (cleanedExtra) subBits.push(cleanedExtra);
    }
    ctx.font = '600 17px "IBM Plex Mono", "Manrope", monospace';
    ctx.fillStyle = pal.inkMuted;
    ctx.fillText(canvasTruncateText(ctx, subBits.join(' · ') || `Partida #${idx + 1}`, w - 160), x + 104, y + 76);

    ctx.fillStyle = pal.cardStroke;
    ctx.fillRect(x + 28, y + 94, w - 56, 1.2);

    if (isCoop) {
      const won = Boolean(m.meta?.coopWon);
      const pillTxt = won ? '✓ SUPERADO' : '✕ DERROTA';
      ctx.font = '800 18px "Space Grotesk", sans-serif';
      const pw = Math.ceil(ctx.measureText(pillTxt).width) + 32;
      canvasRoundRect(ctx, x + 28, y + 112, pw, 44, 13);
      ctx.fillStyle = won ? pal.emeraldBg : pal.roseBg;
      ctx.fill();
      ctx.strokeStyle = won
        ? (pal.isLight ? 'rgba(16, 185, 129, 0.35)' : 'rgba(52, 211, 153, 0.42)')
        : (pal.isLight ? 'rgba(225, 29, 72, 0.32)' : 'rgba(251, 113, 133, 0.42)');
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.fillStyle = won ? pal.emeraldText : pal.roseText;
      ctx.fillText(pillTxt, x + 44, y + 141);

      const maxCoopX = x + w - 92;
      let cx = x + 28 + pw + 16;
      players.forEach((pl) => {
        const prof = getPlayerProfile(pl.name);
        ctx.font = '700 20px "Manrope", sans-serif';
        const nw = Math.ceil(ctx.measureText(pl.name).width);
        const chipW = 46 + nw + 16;
        if (cx + chipW > maxCoopX) return;
        canvasRoundRect(ctx, cx, y + 114, chipW, 40, 20);
        ctx.fillStyle = pal.chipBg;
        ctx.fill();
        ctx.strokeStyle = pal.chipStroke;
        ctx.lineWidth = 1.1;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx + 20, y + 134, 14, 0, Math.PI * 2);
        ctx.fillStyle = prof.color;
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.font = '800 11.5px "Space Grotesk", sans-serif';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(prof.initials, cx + 20, y + 138);
        ctx.textAlign = 'left';

        ctx.font = '700 20px "Manrope", sans-serif';
        ctx.fillStyle = pal.inkStrong;
        ctx.fillText(pl.name, cx + 41, y + 141);
        cx += chipW + 10;
      });

      // Calificación grupal en Estilo 3 (tipografía + barra vertical)
      canvasDrawSwissGrade(ctx, x + w - 30, y + 134, perf.teamGrade, {
        fontSize: 25,
        barH: 26,
        barW: 4,
        gap: 9,
        isLight: pal.isLight,
      });
    } else {
      let py = y + 106;
      const showMargins = matchHasScoredMargin(m);
      players.forEach((pl, pIdx) => {
        const prof = getPlayerProfile(pl.name);
        const pPerf = perf.byKey[normName(pl.name)] || { grade: 'B', marginTxt: '', barPct: 0.45 };

        if (pl.winner) {
          canvasRoundRect(ctx, x + 22, py - 1, w - 44, 52, 14);
          ctx.fillStyle = pal.winBoxBg;
          ctx.fill();
          ctx.strokeStyle = pal.isLight ? 'rgba(217, 119, 6, 0.22)' : 'rgba(251, 191, 36, 0.26)';
          ctx.lineWidth = 1.15;
          ctx.stroke();
        }

        // Puesto tipográfico limpio (sin caja; guion '—' en no ganadores de juegos sin puntos)
        const rankTxt = pl.winner ? '#1' : (isPointsGame ? `#${pl.rank || (pIdx + 1)}` : '—');
        ctx.textAlign = 'center';
        ctx.font = pl.winner ? '800 16px "IBM Plex Mono", monospace' : '700 15.5px "IBM Plex Mono", monospace';
        ctx.fillStyle = pl.winner ? pal.goldText : pal.inkDim;
        ctx.fillText(rankTxt, x + 50, py + 31);
        ctx.textAlign = 'left';

        // Avatar circular con iniciales
        ctx.beginPath();
        ctx.arc(x + 92, py + 25, 17.5, 0, Math.PI * 2);
        ctx.fillStyle = prof.color;
        ctx.fill();
        if (pl.winner) {
          ctx.lineWidth = 2.2;
          ctx.strokeStyle = pal.crownColor;
          ctx.stroke();
        }
        ctx.textAlign = 'center';
        ctx.font = '800 13.5px "Space Grotesk", sans-serif';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(prof.initials, x + 92, py + 30);
        ctx.textAlign = 'left';

        // Nombre + corona + barra fina de rendimiento debajo
        const nmX = x + 122;
        ctx.font = pl.winner ? '800 24px "Space Grotesk", "Manrope", sans-serif' : '700 22px "Manrope", sans-serif';
        ctx.fillStyle = pl.winner ? pal.inkStrong : pal.inkBody;
        const pName = canvasTruncateText(ctx, pl.tag ? `${pl.name} · ${pl.tag}` : pl.name, pl.winner ? 420 : 450);
        ctx.fillText(pName, nmX, py + 23);
        if (pl.winner) {
          canvasDrawCrown(ctx, nmX + ctx.measureText(pName).width + 9, py + 2, 20, pal.crownColor);
        }

        canvasDrawPlayerScoreBar(ctx, nmX, py + 35, 350, 5.5, {
          barPct: pPerf.barPct ?? 0.45,
          isNegative: Boolean(pPerf.isNegative),
          playerColor: prof.color,
          pal,
        });

        // Bloque derecho limpio: [ Puntos + margen discreto debajo ]   [ Calificación Estilo 3 ]
        const gradeRightX = x + w - 34;
        canvasDrawSwissGrade(ctx, gradeRightX, py + 25, pPerf.grade, {
          fontSize: 23,
          barH: 24,
          barW: 3.5,
          gap: 8,
          isLight: pal.isLight,
        });

        const scoreRightX = gradeRightX - 48 - 20;
        const hasSc = pl.score !== null && pl.score !== undefined && pl.score !== '';
        if (hasSc) {
          const shortMargin = showMargins && pPerf.marginTxt ? String(pPerf.marginTxt).replace(/\s*pts$/i, '') : '';
          ctx.textAlign = 'right';
          if (shortMargin) {
            ctx.font = pl.winner ? '800 26px "Space Grotesk", sans-serif' : '700 23.5px "Space Grotesk", sans-serif';
            ctx.fillStyle = pl.winner ? pal.emeraldText : pal.inkStrong;
            ctx.fillText(`${pl.score}`, scoreRightX, py + 25);

            ctx.font = '600 13px "IBM Plex Mono", monospace';
            ctx.fillStyle = pl.winner ? pal.emeraldText : (pPerf.grade === 'F' ? pal.roseText : pal.inkDim);
            ctx.save();
            ctx.globalAlpha = pl.winner ? 0.85 : 0.80;
            ctx.fillText(shortMargin, scoreRightX, py + 43);
            ctx.restore();
          } else {
            ctx.font = pl.winner ? '800 27px "Space Grotesk", sans-serif' : '700 24.5px "Space Grotesk", sans-serif';
            ctx.fillStyle = pl.winner ? pal.emeraldText : pal.inkStrong;
            ctx.fillText(`${pl.score}`, scoreRightX, py + 33);
          }
          ctx.textAlign = 'left';
        }
        py += 60;
      });
    }
  };

  // 5) TARJETAS COMPACTAS (2 COLUMNAS + IMPAR CENTRADA PARA 5+ PARTIDAS)
  const drawCompactCard = (m, idx, x, y, w, h) => {
    const g = getGameById(m.gameId);
    const gCol = g.color || '#10B981';
    const gCol2 = g.color2 || gCol;
    const scoringType = getMatchScoringType(m);
    const isCoop = scoringType === 'coop';
    const isPointsGame = scoringType === 'points';
    const showMargins = matchHasScoredMargin(m);
    const perf = computeMatchPerformanceGrades(m);
    const players = (m.players || []).slice(0, 4);

    ctx.save();
    if (pal.isLight) {
      ctx.shadowColor = 'rgba(15, 23, 28, 0.055)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 6;
    }
    canvasRoundRect(ctx, x, y, w, h, 24);
    ctx.fillStyle = pal.cardBg;
    ctx.fill();
    ctx.restore();

    ctx.save();
    canvasRoundRect(ctx, x, y, w, h, 24);
    ctx.clip();

    const wash = ctx.createRadialGradient(x + 40, y + 26, 8, x + 40, y + 26, 240);
    wash.addColorStop(0, gCol + (pal.isLight ? '15' : '28'));
    wash.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = wash;
    ctx.fillRect(x, y, w, h);

    const wmImg = pal.isLight ? (colorIconMap[g.icon] || whiteIconMap[g.icon]) : (whiteIconMap[g.icon] || colorIconMap[g.icon]);
    if (wmImg) {
      ctx.save();
      ctx.globalAlpha = pal.isLight ? 0.045 : 0.06;
      ctx.translate(x + w - 48, y + h - 26);
      ctx.rotate(-12 * Math.PI / 180);
      ctx.drawImage(wmImg, -56, -56, 112, 112);
      ctx.restore();
    }

    const railG = ctx.createLinearGradient(x, y, x, y + h);
    railG.addColorStop(0, gCol);
    railG.addColorStop(1, gCol2);
    ctx.fillStyle = railG;
    ctx.fillRect(x, y, 6, h);
    ctx.restore();

    canvasRoundRect(ctx, x, y, w, h, 24);
    ctx.strokeStyle = pal.isLight ? (gCol + '2C') : (gCol + '3E');
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Insignia compacta con degradado vivo + icono blanco
    canvasRoundRect(ctx, x + 20, y + 16, 46, 46, 13);
    const icoGrad = ctx.createLinearGradient(x + 20, y + 16, x + 66, y + 62);
    icoGrad.addColorStop(0, gCol);
    icoGrad.addColorStop(1, gCol2);
    ctx.fillStyle = icoGrad;
    ctx.fill();
    const wIco = whiteIconMap[g.icon] || colorIconMap[g.icon] || null;
    if (wIco) ctx.drawImage(wIco, x + 30, y + 26, 26, 26);

    // Número de orden arriba a la derecha
    const idxTag = String(idx + 1).padStart(2, '0');
    canvasRoundRect(ctx, x + w - 50, y + 18, 32, 20, 6);
    ctx.fillStyle = gCol + (pal.isLight ? '1A' : '34');
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.font = '800 11.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = pal.isLight ? gCol : '#FFFFFF';
    ctx.fillText(idxTag, x + w - 34, y + 32);
    ctx.textAlign = 'left';

    ctx.font = '800 22px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = pal.inkStrong;
    ctx.fillText(canvasTruncateText(ctx, m.gameName, w - 142), x + 78, y + 38);

    const subBits = [];
    if (m.duration) subBits.push(`${m.duration}m`);
    if (m.extraLabel) {
      const cleanedExtra = String(m.extraLabel)
        .split(/\s*·\s*/)
        .filter((pt) => !isCoop || !/^(superado|derrota)$/i.test(pt.trim()))
        .join(' · ');
      if (cleanedExtra) subBits.push(cleanedExtra);
    }
    ctx.font = '600 14px "IBM Plex Mono", "Manrope", monospace';
    ctx.fillStyle = pal.inkMuted;
    ctx.fillText(canvasTruncateText(ctx, subBits.join(' · ') || `Partida #${idx + 1}`, w - 98), x + 78, y + 60);

    ctx.fillStyle = pal.cardStroke;
    ctx.fillRect(x + 20, y + 74, w - 40, 1);

    if (isCoop) {
      const won = Boolean(m.meta?.coopWon);
      const pillTxt = won ? '✓ Superado' : '✕ Derrota';
      ctx.font = '800 15.5px "Space Grotesk", sans-serif';
      const pw = Math.ceil(ctx.measureText(pillTxt).width) + 22;
      canvasRoundRect(ctx, x + 20, y + 90, pw, 34, 10);
      ctx.fillStyle = won ? pal.emeraldBg : pal.roseBg;
      ctx.fill();
      ctx.fillStyle = won ? pal.emeraldText : pal.roseText;
      ctx.fillText(pillTxt, x + 31, y + 112);

      const namesStr = players.map((p) => p.name).join(' · ');
      ctx.font = '700 16.5px "Manrope", sans-serif';
      ctx.fillStyle = pal.inkBody;
      ctx.fillText(canvasTruncateText(ctx, namesStr, w - 98 - pw), x + 28 + pw, y + 113);

      canvasDrawSwissGrade(ctx, x + w - 22, y + 107, perf.teamGrade, {
        fontSize: 19,
        barH: 20,
        barW: 3,
        gap: 7,
        isLight: pal.isLight,
      });
    } else {
      const rStep = showMargins ? 48 : 42;
      const rowMidOff = Math.round(rStep / 2) - 1;
      let py = y + 86;

      players.forEach((pl, pIdx) => {
        const prof = getPlayerProfile(pl.name);
        const pPerf = perf.byKey[normName(pl.name)] || { grade: 'B', marginTxt: '' };
        const cy = py + rowMidOff;

        if (pl.winner) {
          canvasRoundRect(ctx, x + 15, py - 1, w - 30, rStep - 4, 11);
          ctx.fillStyle = pal.winBoxBg;
          ctx.fill();
        }

        // Puesto discreto tipográfico (#1, #2 en puntos; #1 / — en juegos sin puntos)
        const rankTxt = pl.winner ? '#1' : (isPointsGame ? `#${pl.rank || (pIdx + 1)}` : '—');
        ctx.textAlign = 'center';
        ctx.font = pl.winner ? '800 13px "IBM Plex Mono", monospace' : '700 12.5px "IBM Plex Mono", monospace';
        ctx.fillStyle = pl.winner ? pal.goldText : pal.inkDim;
        ctx.fillText(rankTxt, x + 31, cy + 4.5);
        ctx.textAlign = 'left';

        // Mini avatar circular con iniciales
        ctx.beginPath();
        ctx.arc(x + 60, cy, 12.5, 0, Math.PI * 2);
        ctx.fillStyle = prof.color;
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.font = '800 10px "Space Grotesk", sans-serif';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(prof.initials, x + 60, cy + 3.5);
        ctx.textAlign = 'left';

        // Calificación Estilo 3 fija a la derecha
        const gradeRightX = x + w - 22;
        canvasDrawSwissGrade(ctx, gradeRightX, cy, pPerf.grade, {
          fontSize: 18.5,
          barH: 19,
          barW: 3,
          gap: 7,
          isLight: pal.isLight,
        });

        const hasSc = pl.score !== null && pl.score !== undefined && pl.score !== '';
        let nameRightLimit = gradeRightX - 42 - 10;

        if (hasSc) {
          const scoreRightX = gradeRightX - 42 - 14;
          const shortMargin = showMargins && pPerf.marginTxt ? String(pPerf.marginTxt).replace(/\s*pts$/i, '') : '';
          ctx.textAlign = 'right';
          if (shortMargin) {
            ctx.font = pl.winner ? '800 20.5px "Space Grotesk", sans-serif' : '700 19px "Space Grotesk", sans-serif';
            ctx.fillStyle = pl.winner ? pal.emeraldText : pal.inkStrong;
            ctx.fillText(`${pl.score}`, scoreRightX, py + 20);
            const sw = Math.ceil(ctx.measureText(`${pl.score}`).width);

            ctx.font = '600 11.5px "IBM Plex Mono", monospace';
            ctx.fillStyle = pl.winner ? pal.emeraldText : (pPerf.grade === 'F' ? pal.roseText : pal.inkDim);
            ctx.save();
            ctx.globalAlpha = pl.winner ? 0.85 : 0.78;
            ctx.fillText(shortMargin, scoreRightX, py + 35);
            ctx.restore();
            const mw = Math.ceil(ctx.measureText(shortMargin).width);
            nameRightLimit = scoreRightX - Math.max(sw, mw) - 12;
          } else {
            ctx.font = pl.winner ? '800 20.5px "Space Grotesk", sans-serif' : '700 19px "Space Grotesk", sans-serif';
            ctx.fillStyle = pl.winner ? pal.emeraldText : pal.inkBody;
            ctx.fillText(`${pl.score}`, scoreRightX, cy + 7);
            nameRightLimit = scoreRightX - Math.ceil(ctx.measureText(`${pl.score}`).width) - 12;
          }
          ctx.textAlign = 'left';
        }

        const nmX = x + 80;
        const maxNmW = Math.max(76, nameRightLimit - nmX - (pl.winner ? 24 : 4));
        ctx.font = pl.winner ? '800 19.5px "Space Grotesk", "Manrope", sans-serif' : '600 18.5px "Manrope", sans-serif';
        ctx.fillStyle = pl.winner ? pal.inkStrong : pal.inkBody;
        const pName = canvasTruncateText(ctx, pl.name, maxNmW);
        ctx.fillText(pName, nmX, cy + 6.5);
        if (pl.winner) {
          canvasDrawCrown(ctx, nmX + ctx.measureText(pName).width + 7, cy - 11, 17, pal.crownColor);
        }
        py += rStep;
      });
    }
  };

  // 5B) TARJETA GEMELA «NOTA DEL DÍA» (CIERRA LA CUADRÍCULA EN JORNADAS IMPARES DE 2 COLS)
  const drawDayGradesSummaryCard = (x, y, w, h) => {
    const accent1 = '#D97706';
    const accent2 = '#10B981';

    ctx.save();
    if (pal.isLight) {
      ctx.shadowColor = 'rgba(15, 23, 28, 0.055)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 6;
    }
    canvasRoundRect(ctx, x, y, w, h, 24);
    ctx.fillStyle = pal.cardBg;
    ctx.fill();
    ctx.restore();

    ctx.save();
    canvasRoundRect(ctx, x, y, w, h, 24);
    ctx.clip();

    const wash = ctx.createRadialGradient(x + 40, y + 26, 8, x + 40, y + 26, 250);
    wash.addColorStop(0, pal.isLight ? 'rgba(217, 119, 6, 0.11)' : 'rgba(251, 191, 36, 0.16)');
    wash.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = wash;
    ctx.fillRect(x, y, w, h);

    // Marca de agua geométrica de estrella de 4 puntas en la esquina inferior derecha
    ctx.save();
    ctx.globalAlpha = pal.isLight ? 0.05 : 0.065;
    ctx.translate(x + w - 44, y + h - 28);
    ctx.fillStyle = pal.isLight ? '#B45309' : '#FDE68A';
    ctx.beginPath();
    ctx.moveTo(0, -48);
    ctx.quadraticCurveTo(8, -8, 48, 0);
    ctx.quadraticCurveTo(8, 8, 0, 48);
    ctx.quadraticCurveTo(-8, 8, -48, 0);
    ctx.quadraticCurveTo(-8, -8, 0, -48);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    const railG = ctx.createLinearGradient(x, y, x, y + h);
    railG.addColorStop(0, accent1);
    railG.addColorStop(1, accent2);
    ctx.fillStyle = railG;
    ctx.fillRect(x, y, 6, h);
    ctx.restore();

    canvasRoundRect(ctx, x, y, w, h, 24);
    ctx.strokeStyle = pal.isLight ? 'rgba(217, 119, 6, 0.24)' : 'rgba(251, 191, 36, 0.28)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Insignia izquierda con estrella editorial en oro sobre obsidiana
    canvasRoundRect(ctx, x + 20, y + 16, 46, 46, 13);
    const icoGrad = ctx.createLinearGradient(x + 20, y + 16, x + 66, y + 62);
    icoGrad.addColorStop(0, '#132620');
    icoGrad.addColorStop(1, '#0A1210');
    ctx.fillStyle = icoGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.save();
    ctx.translate(x + 43, y + 39);
    ctx.fillStyle = '#FCD34D';
    ctx.beginPath();
    ctx.moveTo(0, -11.5);
    ctx.quadraticCurveTo(2.4, -2.4, 11.5, 0);
    ctx.quadraticCurveTo(2.4, 2.4, 0, 11.5);
    ctx.quadraticCurveTo(-2.4, 2.4, -11.5, 0);
    ctx.quadraticCurveTo(-2.4, -2.4, 0, -11.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Micro-píldora superior derecha alineada con el número de orden
    canvasRoundRect(ctx, x + w - 58, y + 18, 40, 20, 6);
    ctx.fillStyle = pal.isLight ? 'rgba(217, 119, 6, 0.13)' : 'rgba(251, 191, 36, 0.20)';
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.font = '800 11px "IBM Plex Mono", monospace';
    ctx.fillStyle = pal.goldText;
    ctx.fillText('MEDIA', x + w - 38, y + 32);
    ctx.textAlign = 'left';

    ctx.font = '800 22px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = pal.inkStrong;
    ctx.fillText('Nota del día', x + 78, y + 38);

    ctx.font = '600 14px "IBM Plex Mono", "Manrope", monospace';
    ctx.fillStyle = pal.inkMuted;
    ctx.fillText(`Rendimiento en ${matches.length}p`, x + 78, y + 60);

    ctx.fillStyle = pal.cardStroke;
    ctx.fillRect(x + 20, y + 74, w - 40, 1);

    const rStep = 42;
    const rowMidOff = Math.round(rStep / 2) - 1;
    const bestAvg = dayGradesRanked.length > 0 ? dayGradesRanked[0].avg : 0;
    let py = y + 86;

    dayGradesRanked.forEach((pl, pIdx) => {
      const prof = getPlayerProfile(pl.name);
      const isTopPerf = bestAvg > 0 && Math.abs(pl.avg - bestAvg) < 0.001;
      const cy = py + rowMidOff;

      if (isTopPerf) {
        canvasRoundRect(ctx, x + 15, py - 1, w - 30, rStep - 4, 11);
        ctx.fillStyle = pal.winBoxBg;
        ctx.fill();
      }

      ctx.textAlign = 'center';
      ctx.font = isTopPerf ? '800 13px "IBM Plex Mono", monospace' : '700 12.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = isTopPerf ? pal.goldText : pal.inkDim;
      ctx.fillText(`#${pIdx + 1}`, x + 31, cy + 4.5);
      ctx.textAlign = 'left';

      ctx.beginPath();
      ctx.arc(x + 60, cy, 12.5, 0, Math.PI * 2);
      ctx.fillStyle = prof.color;
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.font = '800 10px "Space Grotesk", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(prof.initials, x + 60, cy + 3.5);
      ctx.textAlign = 'left';

      const gradeRightX = x + w - 22;
      canvasDrawSwissGrade(ctx, gradeRightX, cy, pl.grade, {
        fontSize: 18.5,
        barH: 19,
        barW: 3,
        isLight: pal.isLight,
      });

      // Micro-contador de partidas evaluadas junto a la nota (ej. 5p)
      const cntRightX = gradeRightX - 42 - 14;
      const cntTxt = `${pl.count}p`;
      ctx.textAlign = 'right';
      ctx.font = '600 13px "IBM Plex Mono", monospace';
      ctx.fillStyle = pal.inkDim;
      ctx.fillText(cntTxt, cntRightX, cy + 4.5);
      const cw = Math.ceil(ctx.measureText(cntTxt).width);
      ctx.textAlign = 'left';

      const nmX = x + 80;
      const maxNmW = Math.max(76, cntRightX - cw - nmX - 12);
      ctx.font = isTopPerf ? '800 19.5px "Space Grotesk", "Manrope", sans-serif' : '600 18.5px "Manrope", sans-serif';
      ctx.fillStyle = isTopPerf ? pal.inkStrong : pal.inkBody;
      ctx.fillText(canvasTruncateText(ctx, pl.name, maxNmW), nmX, cy + 6.5);

      py += rStep;
    });
  };

  let curY = cardsStartY;
  layoutRows.forEach((row) => {
    if (row.type === 'single') {
      const it = row.items[0];
      drawFullCard(it.m, it.idx, it.x, curY, it.w, row.h);
    } else if (row.type === 'pair_summary') {
      row.items.forEach((it) => {
        if (it.kind === 'day_grades') drawDayGradesSummaryCard(it.x, curY, it.w, row.h);
        else drawCompactCard(it.m, it.idx, it.x, curY, it.w, row.h);
      });
    } else {
      row.items.forEach((it) => drawCompactCard(it.m, it.idx, it.x, curY, it.w, row.h));
    }
    curY += row.h + rowGap;
  });

  // 6) MARCADOR VISUAL DE LA JORNADA (BALANCE + BARRA DE DOMINIO + FICHAS DE JUGADOR)
  ctx.save();
  if (pal.isLight) {
    ctx.shadowColor = 'rgba(15, 23, 28, 0.065)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 8;
  }
  canvasRoundRect(ctx, 64, balanceY, innerW, balanceH, 28);
  ctx.fillStyle = pal.cardBg;
  ctx.fill();
  ctx.restore();

  canvasRoundRect(ctx, 64, balanceY, innerW, balanceH, 28);
  ctx.strokeStyle = pal.cardStroke;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.font = '800 16.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = pal.inkMuted;
  ctx.fillText('BALANCE DE LA JORNADA', 94, balanceY + 38);

  if (coopTotalToday > 0) {
    const allCoopOk = coopWinsToday === coopTotalToday;
    const cTxt = `COOP ${coopWinsToday}/${coopTotalToday} ${allCoopOk ? '✓' : ''}`.trim();
    ctx.font = '800 15px "IBM Plex Mono", monospace';
    const cw = Math.ceil(ctx.measureText(cTxt).width) + 24;
    canvasRoundRect(ctx, W - 94 - cw, balanceY + 18, cw, 30, 9);
    ctx.fillStyle = allCoopOk ? pal.emeraldBg : pal.roseBg;
    ctx.fill();
    ctx.fillStyle = allCoopOk ? pal.emeraldText : pal.roseText;
    ctx.textAlign = 'center';
    ctx.fillText(cTxt, W - 94 - cw / 2, balanceY + 38);
    ctx.textAlign = 'left';
  }

  if (hasCompBalance) {
    let tilesTopY = balanceY + 58;

    if (hasDomBar) {
      const domX = 94;
      const domW = innerW - 60;
      const domY = balanceY + 54;
      const winPlayersForBar = tallyAll.filter((t) => t.wins > 0);
      const segGap = winPlayersForBar.length > 1 ? 5 : 0;
      const availW = domW - segGap * Math.max(0, winPlayersForBar.length - 1);
      let sx = domX;
      winPlayersForBar.forEach((t) => {
        const prof = getPlayerProfile(t.name);
        const sw = Math.max(18, Math.round((t.wins / totalCompWins) * availW));
        canvasRoundRect(ctx, sx, domY, Math.min(sw, domX + domW - sx), 10, 5);
        ctx.fillStyle = prof.color;
        ctx.fill();
        sx += sw + segGap;
      });
      tilesTopY = balanceY + 80;
    }

    const tGap = 14;
    const tCount = tallyList.length;
    const tileW = (innerW - 60 - tGap * (tCount - 1)) / tCount;
    const tileH = 92;

    tallyList.forEach((t, tIdx) => {
      const tx = 94 + tIdx * (tileW + tGap);
      const prof = getPlayerProfile(t.name);
      const isLeader = maxDayWins > 0 && t.wins === maxDayWins;

      canvasRoundRect(ctx, tx, tilesTopY, tileW, tileH, 18);
      ctx.fillStyle = isLeader ? pal.winBoxBg : pal.cardBgAlt;
      ctx.fill();
      ctx.strokeStyle = isLeader ? pal.winBoxStroke : pal.cardStroke;
      ctx.lineWidth = isLeader ? 1.5 : 1.2;
      ctx.stroke();

      ctx.save();
      canvasRoundRect(ctx, tx, tilesTopY, tileW, tileH, 18);
      ctx.clip();
      ctx.fillStyle = prof.color;
      ctx.fillRect(tx, tilesTopY, tileW, 4);
      ctx.restore();

      const compactTile = tCount >= 4;
      const avR = compactTile ? 17 : 20;
      const avCx = tx + (compactTile ? 28 : 34);
      const avCy = tilesTopY + tileH / 2 + 2;

      ctx.beginPath();
      ctx.arc(avCx, avCy, avR, 0, Math.PI * 2);
      ctx.fillStyle = prof.color;
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.font = `800 ${compactTile ? 13 : 15}px "Space Grotesk", sans-serif`;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(prof.initials, avCx, avCy + 5);
      ctx.textAlign = 'left';

      const infoX = avCx + avR + (compactTile ? 10 : 14);
      const maxInfoW = Math.max(54, tx + tileW - infoX - 12);

      ctx.font = `800 ${compactTile ? 17 : 20}px "Space Grotesk", "Manrope", sans-serif`;
      ctx.fillStyle = pal.inkStrong;
      const dispName = canvasTruncateText(ctx, t.name, maxInfoW - (isLeader ? 22 : 0));
      ctx.fillText(dispName, infoX, tilesTopY + 38);
      if (isLeader) {
        canvasDrawCrown(ctx, infoX + ctx.measureText(dispName).width + 6, tilesTopY + 20, compactTile ? 16 : 18, pal.crownColor);
      }

      const winTxt = `${t.wins}V`;
      ctx.font = `800 ${compactTile ? 22 : 25}px "Space Grotesk", sans-serif`;
      ctx.fillStyle = isLeader ? pal.goldStrong : pal.inkStrong;
      ctx.fillText(winTxt, infoX, tilesTopY + 72);
      const winW = ctx.measureText(winTxt).width;

      ctx.font = `600 ${compactTile ? 13.5 : 15}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = pal.inkMuted;
      ctx.fillText(`de ${t.plays}p`, infoX + winW + 8, tilesTopY + 71);
    });
  } else {
    ctx.font = '700 22px "Space Grotesk", sans-serif';
    ctx.fillStyle = pal.inkStrong;
    const msg = coopWinsToday === coopTotalToday
      ? `Pleno cooperativo en mesa · ${coopWinsToday}/${coopTotalToday} superadas`
      : `${coopWinsToday} de ${coopTotalToday} misiones cooperativas superadas`;
    ctx.fillText(canvasTruncateText(ctx, msg, innerW - 60), 94, balanceY + 82);
  }

  drawCenteredBrandFooter(ctx, W, H, pal, dayContentBottom);
  return canvas;
}


// =========================================================================
// 2B. RECUENTO DEL DÍA / VELADA — MODO EDITORIAL (CLARO REVISTA / OSCURO TELEMETRÍA)
// =========================================================================
function buildEditorialDayLogCardCanvas(sessionData, iconMaps = {}, theme = 'dark') {
  const isDark = theme !== 'light';
  const matches = (sessionData.matches || []).slice(0, 16);
  const W = 1080;
  const padX = 64;
  const innerW = W - padX * 2; // 952

  const whiteIconMap = (iconMaps && iconMaps.white) ? iconMaps.white : (iconMaps || {});
  const uniqueDayGames = [];
  const seenGameIds = new Set();
  matches.forEach((m) => {
    const g = getGameById(m.gameId);
    if (!seenGameIds.has(g.id)) {
      seenGameIds.add(g.id);
      uniqueDayGames.push(g);
    }
  });

  // Balance competitivo + cooperativo
  const winTally = {};
  let coopWinsToday = 0;
  let coopTotalToday = 0;
  matches.forEach((m) => {
    if (getMatchScoringType(m) === 'coop') {
      coopTotalToday += 1;
      if (m.meta?.coopWon) coopWinsToday += 1;
      return;
    }
    (m.players || []).forEach((p) => {
      const k = normName(p.name);
      if (!k) return;
      if (!winTally[k]) winTally[k] = { key: k, name: p.name, wins: 0, plays: 0 };
      winTally[k].plays += 1;
      if (p.winner) winTally[k].wins += 1;
    });
  });
  const tallyAll = Object.values(winTally).sort((a, b) => (b.wins - a.wins) || (b.plays - a.plays) || a.name.localeCompare(b.name, 'es'));
  const tallyList = tallyAll.slice(0, 5);
  const maxDayWins = tallyList.length > 0 ? tallyList[0].wins : 0;
  const totalCompWins = tallyAll.reduce((s, t) => s + t.wins, 0);

  const primaryCol = uniqueDayGames[0]?.color || '#0284C7';
  const secondaryCol = uniqueDayGames[1]?.color || uniqueDayGames[0]?.color2 || '#D97706';

  const inkStrong = isDark ? '#F8FAFC' : '#141716';
  const inkBody = isDark ? '#CBD5E1' : '#27302E';
  const inkMuted = isDark ? '#94A3B8' : '#6B7280';
  const inkDim = isDark ? '#64748B' : '#9CA3AF';
  const ruleStrong = isDark ? 'rgba(255,255,255,0.22)' : '#141716';
  const ruleLight = isDark ? 'rgba(255,255,255,0.09)' : 'rgba(20,23,22,0.13)';
  const ruleMicro = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(20,23,22,0.08)';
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

  // Cálculo de altura exacta de cada fila del ledger
  const rowHeights = matches.map((m) => {
    const isCoop = getMatchScoringType(m) === 'coop';
    if (isCoop) return 146;
    const pCount = Math.min(6, (m.players || []).length);
    return 94 + Math.max(1, pCount) * 56 + 14;
  });

  const mastheadH = 310;
  const bodyTop = mastheadH + 34;
  const secHdrH = 32;
  const ledgerStartY = bodyTop + secHdrH;
  const ledgerTotalH = rowHeights.reduce((a, b) => a + b, 0);

  const hasCompBalance = tallyList.length > 0;
  const hasDomBar = totalCompWins > 0 && tallyList.length > 0;
  const balanceTop = ledgerStartY + ledgerTotalH + 30;
  const balanceH = hasCompBalance ? (hasDomBar ? 142 : 122) : 84;
  const footerY = balanceTop + balanceH + 46;
  const H = footerY + 42;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  // 1) Fondo base (Papel cálido editorial en Claro | Carbón telemetría en Oscuro)
  ctx.fillStyle = isDark ? '#080C0E' : '#F4F1EA';
  ctx.fillRect(0, 0, W, H);
  drawEditorialPaperGrain(ctx, 0, 0, W, H, isDark);

  // 2) Cabecera a sangre (Masthead)
  ctx.save();
  if (isDark) {
    const topRail = ctx.createLinearGradient(0, 0, W, 0);
    topRail.addColorStop(0, primaryCol);
    topRail.addColorStop(0.55, secondaryCol);
    topRail.addColorStop(1, '#FBBF24');
    ctx.fillStyle = topRail;
    ctx.fillRect(0, 0, W, 6);

    const hGlow = ctx.createRadialGradient(W * 0.14, 70, 10, W * 0.14, 70, 520);
    hGlow.addColorStop(0, primaryCol + '28');
    hGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hGlow;
    ctx.fillRect(0, 0, W, mastheadH);
  } else {
    const mhGrad = ctx.createLinearGradient(0, 0, W, mastheadH);
    mhGrad.addColorStop(0, '#0C1317');
    mhGrad.addColorStop(0.55, '#111A1E');
    mhGrad.addColorStop(1, '#0B1012');
    ctx.fillStyle = mhGrad;
    ctx.fillRect(0, 0, W, mastheadH);

    const g1 = ctx.createRadialGradient(W * 0.14, 40, 10, W * 0.14, 40, 480);
    g1.addColorStop(0, primaryCol + '44');
    g1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, mastheadH);

    const g2 = ctx.createRadialGradient(W * 0.88, mastheadH - 20, 10, W * 0.88, mastheadH - 20, 420);
    g2.addColorStop(0, 'rgba(217,119,6,0.20)');
    g2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, mastheadH);

    drawEditorialPaperGrain(ctx, 0, 0, W, mastheadH, true);

    const borderGrad = ctx.createLinearGradient(0, mastheadH, W, mastheadH);
    borderGrad.addColorStop(0, primaryCol);
    borderGrad.addColorStop(1, secondaryCol);
    ctx.fillStyle = borderGrad;
    ctx.fillRect(0, mastheadH - 4, W, 4);
  }
  ctx.restore();

  // Top bar dentro de la cabecera
  const topY = 50;
  ctx.beginPath();
  ctx.arc(padX + 4, topY - 1, 4.2, 0, Math.PI * 2);
  ctx.fillStyle = '#34D399';
  ctx.fill();

  ctx.save();
  ctx.font = '800 14px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#FDE68A';
  ctx.textBaseline = 'middle';
  ctx.fillText(sessionData.kind === 'velada' ? 'RECUENTO DE LA VELADA' : 'RECUENTO DEL DÍA', padX + 18, topY);

  ctx.textAlign = 'right';
  ctx.font = '700 13.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.48)';
  const orderTxt = matches.length >= 2
    ? `01 → ${String(matches.length).padStart(2, '0')} · ORDEN DE MESA`
    : '01 · PARTIDA DEL DÍA';
  ctx.fillText(orderTxt, W - padX, topY);
  ctx.restore();

  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(padX, 74, innerW, 1);

  // Título de la jornada + emblemas de los juegos a la derecha
  const shownGames = uniqueDayGames.slice(0, 6);
  const emblemsW = shownGames.length * 56;
  ctx.save();
  ctx.font = '800 56px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(canvasTruncateText(ctx, sessionData.title, innerW - emblemsW - 24), padX, 152);
  ctx.restore();

  let ex = W - padX - (shownGames.length * 56 - 10);
  const ey = 110;
  shownGames.forEach((dg) => {
    canvasRoundRect(ctx, ex, ey, 46, 46, 12);
    const bgG = ctx.createLinearGradient(ex, ey, ex + 46, ey + 46);
    bgG.addColorStop(0, dg.color || '#227554');
    bgG.addColorStop(1, dg.color2 || dg.color || '#123B2B');
    ctx.fillStyle = bgG;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.24)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    const wIco = whiteIconMap[dg.icon] || null;
    if (wIco) ctx.drawImage(wIco, ex + 10, ey + 10, 26, 26);
    ex += 56;
  });

  // Franja tipográfica de 3 KPIs (sin cajas flotantes)
  const kpiTopY = 184;
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(padX, kpiTopY, innerW, 1);

  const durVal = sessionData.durLabel && sessionData.durLabel !== '—' ? sessionData.durLabel : '—';
  const kpis = [
    { val: String(sessionData.totalPlays), lbl: sessionData.totalPlays === 1 ? 'PARTIDA' : 'PARTIDAS', col: '#FFFFFF' },
    { val: durVal, lbl: 'EN MESA', col: '#FDE68A' },
    { val: String(sessionData.uniqueGamesCount), lbl: sessionData.uniqueGamesCount === 1 ? 'JUEGO' : 'JUEGOS', col: '#6EE7B7' },
  ];
  const kpiW = innerW / 3;
  kpis.forEach((k, i) => {
    const kx = padX + i * kpiW;
    if (i > 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(kx, kpiTopY + 18, 1, 70);
    }
    const tx = kx + (i > 0 ? 28 : 0);
    ctx.save();
    ctx.font = '800 42px "Space Grotesk", sans-serif';
    ctx.fillStyle = k.col;
    ctx.fillText(k.val, tx, kpiTopY + 58);

    ctx.font = '700 12.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.48)';
    ctx.fillText(k.lbl, tx, kpiTopY + 84);
    ctx.restore();
  });

  // 3) Cabecera de la Crónica
  ctx.save();
  ctx.font = '800 13px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  ctx.fillText('CRÓNICA DE LA JORNADA', padX, bodyTop + 14);
  ctx.textAlign = 'right';
  ctx.fillStyle = inkDim;
  ctx.fillText('NOTA EN MESA · S⁺–F', W - padX, bodyTop + 14);
  ctx.restore();

  ctx.fillStyle = ruleStrong;
  ctx.fillRect(padX, ledgerStartY - 2, innerW, 2);

  // 4) Filas de partida estilo Ledger
  let curY = ledgerStartY;
  matches.forEach((m, idx) => {
    const rh = rowHeights[idx];
    const g = getGameById(m.gameId);
    const gCol = g.color || '#10B981';
    const gCol2 = g.color2 || gCol;
    const scoringType = getMatchScoringType(m);
    const isCoop = scoringType === 'coop';
    const isPointsGame = scoringType === 'points';
    const perf = computeMatchPerformanceGrades(m);
    const players = (m.players || []).slice(0, 6);

    // Número de orden + Emblema del juego
    ctx.save();
    ctx.font = '800 15px "IBM Plex Mono", monospace';
    ctx.fillStyle = inkMuted;
    ctx.textBaseline = 'middle';
    ctx.fillText(String(idx + 1).padStart(2, '0'), padX, curY + 46);
    ctx.restore();

    const icoX = padX + 34;
    const icoY = curY + 22;
    canvasRoundRect(ctx, icoX, icoY, 48, 48, 13);
    const icoGrad = ctx.createLinearGradient(icoX, icoY, icoX + 48, icoY + 48);
    icoGrad.addColorStop(0, gCol);
    icoGrad.addColorStop(1, gCol2);
    ctx.fillStyle = icoGrad;
    ctx.fill();
    const wIco = whiteIconMap[g.icon] || null;
    if (wIco) ctx.drawImage(wIco, icoX + 11, icoY + 11, 26, 26);

    // Columna principal
    const mainX = padX + 104;
    const rightEdge = W - padX;

    // Veredicto editorial tipográfico a la derecha
    const verdictLabel = isCoop
      ? (m.meta?.coopWon ? perf.verdict : 'DERROTA')
      : (perf.verdict && perf.verdict !== 'PARTIDA EN MESA' ? perf.verdict : '');
    let verdictW = 0;
    if (verdictLabel) {
      ctx.save();
      ctx.font = '800 12.5px "IBM Plex Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillStyle = perf.verdictTone === 'rose' ? rsText : (perf.verdictTone === 'emerald' ? emText : gdText);
      ctx.fillText(verdictLabel, rightEdge, curY + 40);
      verdictW = Math.ceil(ctx.measureText(verdictLabel).width) + 20;
      ctx.restore();
    }

    ctx.save();
    ctx.font = '800 28px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = inkStrong;
    ctx.fillText(canvasTruncateText(ctx, m.gameName, rightEdge - mainX - verdictW), mainX, curY + 44);

    const subBits = [];
    if (m.duration) subBits.push(`${m.duration}m`);
    if (m.extraLabel) {
      const cleanedExtra = String(m.extraLabel)
        .split(/\s*·\s*/)
        .filter((pt) => !isCoop || !/^(superado|derrota)$/i.test(pt.trim()))
        .join(' · ');
      if (cleanedExtra) subBits.push(cleanedExtra);
    }
    ctx.font = '600 14px "IBM Plex Mono", monospace';
    ctx.fillStyle = inkMuted;
    ctx.fillText(canvasTruncateText(ctx, subBits.join(' · ') || `Partida #${idx + 1}`, rightEdge - mainX - 90), mainX, curY + 68);
    ctx.restore();

    if (isCoop) {
      const won = Boolean(m.meta?.coopWon);
      const stTxt = won ? '✓ SUPERADO' : '✕ DERROTA';
      const stY = curY + 86;
      ctx.save();
      ctx.font = '800 13.5px "IBM Plex Mono", monospace';
      const stW = Math.ceil(ctx.measureText(stTxt).width) + 24;
      canvasRoundRect(ctx, mainX, stY, stW, 32, 7);
      ctx.fillStyle = won ? emBg : rsBg;
      ctx.fill();
      ctx.fillStyle = won ? emText : rsText;
      ctx.textBaseline = 'middle';
      ctx.fillText(stTxt, mainX + 12, stY + 16.5);

      let px = mainX + stW + 18;
      const maxPx = rightEdge - 92;
      players.forEach((pl, pIdx) => {
        if (px > maxPx) return;
        const pCol = isDark ? getPlayerColorOnDark(pl.name) : getPlayerColor(pl.name);
        if (pIdx > 0) {
          ctx.font = '500 16px "Manrope", sans-serif';
          ctx.fillStyle = inkDim;
          ctx.fillText('·', px, stY + 16);
          px += 16;
        }
        ctx.beginPath();
        ctx.arc(px + 4.5, stY + 16, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = pCol;
        ctx.fill();
        px += 15;

        ctx.font = '700 17px "Manrope", sans-serif';
        ctx.fillStyle = inkBody;
        const nm = canvasTruncateText(ctx, pl.name, Math.max(40, maxPx - px));
        ctx.fillText(nm, px, stY + 16.5);
        px += Math.ceil(ctx.measureText(nm).width) + 12;
      });
      ctx.restore();

      canvasDrawSwissGrade(ctx, rightEdge, stY + 16, perf.teamGrade, {
        fontSize: 25,
        barH: 26,
        barW: 4,
        isLight: !isDark,
      });
    } else {
      const showMargins = matchHasScoredMargin(m);
      let py = curY + 86;
      players.forEach((pl, pIdx) => {
        const pCol = isDark ? getPlayerColorOnDark(pl.name) : getPlayerColor(pl.name);
        const pPerf = perf.byKey[normName(pl.name)] || { grade: 'B', marginTxt: '', barPct: 0.45 };

        if (pIdx > 0) {
          ctx.fillStyle = ruleMicro;
          ctx.fillRect(mainX, py - 4, rightEdge - mainX, 1);
        }

        const rowMid = py + 24;
        const rankTxt = pl.winner ? '#1' : (isPointsGame ? `#${pl.rank || (pIdx + 1)}` : '—');
        ctx.save();
        ctx.font = pl.winner ? '800 14px "IBM Plex Mono", monospace' : '700 13.5px "IBM Plex Mono", monospace';
        ctx.fillStyle = pl.winner ? gdText : inkDim;
        ctx.textBaseline = 'middle';
        ctx.fillText(rankTxt, mainX, rowMid);

        // Punto + Nombre + estrella si ganador
        const nmX = mainX + 38;
        ctx.beginPath();
        ctx.arc(nmX + 4.5, py + 14, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = pCol;
        ctx.fill();

        ctx.font = pl.winner ? '800 20px "Space Grotesk", "Manrope", sans-serif' : '700 19px "Manrope", sans-serif';
        ctx.fillStyle = pl.winner ? inkStrong : inkBody;
        const rawNm = pl.tag ? `${pl.name} · ${pl.tag}` : pl.name;
        const dispNm = canvasTruncateText(ctx, rawNm, 430);
        ctx.fillText(dispNm, nmX + 16, py + 15);
        if (pl.winner) {
          const nw = ctx.measureText(dispNm).width;
          canvasDrawRoundedStar(ctx, nmX + 16 + nw + 12.5, canvasGetTextVisualMidY(ctx, py + 15, 'H', -1), 12.5, isDark ? '#FBBF24' : '#D97706');
        }
        ctx.restore();

        // Barra fina proporcional debajo del nombre
        const barW = Math.max(220, rightEdge - nmX - 210);
        canvasDrawPlayerScoreBar(ctx, nmX, py + 31, barW, 5.5, {
          barPct: pPerf.barPct ?? 0.45,
          isNegative: Boolean(pPerf.isNegative),
          playerColor: pCol,
          pal: { isLight: !isDark, barTrack: isDark ? 'rgba(255,255,255,0.09)' : 'rgba(20,23,22,0.085)' },
        });

        // Nota suiza alineada al borde derecho
        canvasDrawSwissGrade(ctx, rightEdge, rowMid, pPerf.grade, {
          fontSize: 24,
          barH: 25,
          barW: 4,
          isLight: !isDark,
        });

        // Puntos + margen discreto
        const scoreRightX = rightEdge - 72;
        const hasSc = pl.score !== null && pl.score !== undefined && pl.score !== '';
        if (hasSc) {
          const shortMargin = showMargins && pPerf.marginTxt ? String(pPerf.marginTxt).replace(/\s*pts$/i, '') : '';
          ctx.save();
          ctx.textAlign = 'right';
          if (shortMargin) {
            ctx.font = pl.winner ? '800 24px "IBM Plex Mono", monospace' : '700 22px "IBM Plex Mono", monospace';
            ctx.fillStyle = pl.winner ? emText : inkStrong;
            ctx.fillText(String(pl.score), scoreRightX, py + 22);

            ctx.font = '700 12.5px "IBM Plex Mono", monospace';
            ctx.fillStyle = pl.winner ? emText : (pPerf.grade === 'F' ? rsText : inkMuted);
            ctx.fillText(shortMargin, scoreRightX, py + 40);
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

    // Separador inferior (2px en la última partida, 1px en el resto)
    const isLast = idx === matches.length - 1;
    ctx.fillStyle = isLast ? ruleStrong : ruleLight;
    ctx.fillRect(padX, curY + rh - (isLast ? 2 : 1), innerW, isLast ? 2 : 1);
    curY += rh;
  });

  // 5) Balance de la jornada (franja tipográfica editorial)
  ctx.save();
  ctx.font = '800 13px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  ctx.fillText('BALANCE DE LA JORNADA', padX, balanceTop + 12);

  if (coopTotalToday > 0) {
    const allOk = coopWinsToday === coopTotalToday;
    ctx.textAlign = 'right';
    ctx.font = '800 13px "IBM Plex Mono", monospace';
    ctx.fillStyle = allOk ? emText : rsText;
    ctx.fillText(`COOP ${coopWinsToday}/${coopTotalToday}${allOk ? ' ✓' : ''}`, W - padX, balanceTop + 12);
  }
  ctx.restore();

  let gridTop = balanceTop + 30;
  if (hasDomBar) {
    const winPlayersForBar = tallyAll.filter((t) => t.wins > 0);
    const segGap = winPlayersForBar.length > 1 ? 5 : 0;
    const availW = innerW - segGap * Math.max(0, winPlayersForBar.length - 1);
    let sx = padX;
    winPlayersForBar.forEach((t) => {
      const pCol = isDark ? getPlayerColorOnDark(t.name) : getPlayerColor(t.name);
      const sw = Math.max(18, Math.round((t.wins / totalCompWins) * availW));
      canvasRoundRect(ctx, sx, gridTop, Math.min(sw, padX + innerW - sx), 6, 3);
      ctx.fillStyle = pCol;
      ctx.fill();
      sx += sw + segGap;
    });
    gridTop += 22;
  }

  ctx.fillStyle = ruleStrong;
  ctx.fillRect(padX, gridTop, innerW, 1.5);

  if (hasCompBalance) {
    const tCount = tallyList.length;
    const colW = innerW / tCount;
    const colH = 84;
    tallyList.forEach((t, i) => {
      const cx = padX + i * colW;
      const pCol = isDark ? getPlayerColorOnDark(t.name) : getPlayerColor(t.name);
      const isLeader = maxDayWins > 0 && t.wins === maxDayWins;
      if (i > 0) {
        ctx.fillStyle = ruleLight;
        ctx.fillRect(cx, gridTop + 14, 1, colH - 28);
      }
      const tx = cx + (i > 0 ? 24 : 0);
      ctx.save();
      ctx.beginPath();
      ctx.arc(tx + 4.5, gridTop + 26, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = pCol;
      ctx.fill();

      ctx.font = `800 ${tCount >= 4 ? 16 : 18}px "Space Grotesk", "Manrope", sans-serif`;
      ctx.fillStyle = inkStrong;
      const nm = canvasTruncateText(ctx, t.name, colW - (i > 0 ? 44 : 24) - (isLeader ? 18 : 0));
      ctx.fillText(nm, tx + 15, gridTop + 31);
      if (isLeader) {
        const nw = ctx.measureText(nm).width;
        canvasDrawRoundedStar(ctx, tx + 15 + nw + 11.5, canvasGetTextVisualMidY(ctx, gridTop + 31, 'H', -6), 12, isDark ? '#FBBF24' : '#D97706');
      }

      const vTxt = `${t.wins}V`;
      ctx.font = `800 ${tCount >= 4 ? 23 : 27}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = isLeader ? gdText : inkStrong;
      ctx.fillText(vTxt, tx, gridTop + 67);
      const vw = ctx.measureText(vTxt).width;

      ctx.font = '600 13.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = inkMuted;
      ctx.fillText(`de ${t.plays}p`, tx + vw + 8, gridTop + 66);
      ctx.restore();
    });
    ctx.fillStyle = ruleStrong;
    ctx.fillRect(padX, gridTop + colH, innerW, 1.5);
  } else {
    ctx.save();
    ctx.font = '700 20px "Space Grotesk", sans-serif';
    ctx.fillStyle = inkStrong;
    const msg = coopWinsToday === coopTotalToday
      ? `Pleno cooperativo en mesa · ${coopWinsToday}/${coopTotalToday} superadas`
      : `${coopWinsToday} de ${coopTotalToday} misiones cooperativas superadas`;
    ctx.fillText(canvasTruncateText(ctx, msg, innerW), padX, gridTop + 36);
    ctx.restore();
    ctx.fillStyle = ruleStrong;
    ctx.fillRect(padX, gridTop + 54, innerW, 1.5);
  }

  // 6) Pie editorial limpio (solo emblema meeple dorado a la derecha)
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
  const isThemedCoop = isThemedCoopShareGame(g);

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
    const footerHint = g.extraType === 'the_crew'
      ? (style === 'classic'
          ? 'Archivo NASA (2160px) · parche de misión, carta estelar y manifiesto.'
          : 'Expediente Orbital (2160px) · trayectoria, misiones y tripulación.')
      : (g.extraType === 'pandemic'
          ? (style === 'classic'
              ? 'Edición Periódico (2160px) · crónica de portada, mapa CDC y parte oficial.'
              : 'Informe CDC (2160px) · mapa epidemiológico, cepas y especialistas.')
          : (g.extraType === 'sky_team'
              ? (style === 'classic'
                  ? 'Tarjeta de Embarque (2160px) · vuelo, cabina EFIS, sello y código de barras.'
                  : 'Registro EFIS (2160px) · cabina, sistemas ECAM y tripulación.')
              : 'Alta resolución (2160px) · notas S+–F y margen real de mesa.'));

    const altModeLabel = g.extraType === 'pandemic'
      ? 'Periódico'
      : (g.extraType === 'sky_team'
          ? 'Embarque'
          : (g.extraType === 'the_crew' ? 'Archivo' : 'Clásico'));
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
  await Promise.all([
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
    currentCanvas = buildDayLogCardCanvas(activeData, { white: whiteMap, color: colorMap }, theme, style);
    const previewUrl = currentCanvas.toDataURL('image/png');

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
            ${renderShareStyleToggleHtml(style)}
            ${renderShareThemeToggleHtml(theme)}
          </div>
          ${tableChipsHtml}
          ${matchPickerHtml}
          <div class="share-png-frame ${theme === 'light' ? 'is-light' : ''}">
            <img src="${previewUrl}" alt="Recuento del día" class="w-full h-auto block" />
          </div>
          <p class="text-[11px] text-center text-inkMuted dark:text-white/55">Crónica del día (2160px) en orden de mesa, lista para compartir.</p>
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

function buildBreakdownCardCanvas(match, { viewMode = 'round', iconImg = null, iconWhiteImg = null, theme = 'dark', style = 'editorial' } = {}) {
  if (style === 'editorial') {
    return buildEditorialBreakdownCardCanvas(match, { viewMode, iconImg, iconWhiteImg, theme });
  }
  const g = getGameById(match.gameId);
  const pal = getShareThemePalette(theme);
  const isLight = pal.isLight;
  const bdKind = getMatchBreakdownKind(match);
  const isRounds = bdKind === 'rounds';
  const isCum = isRounds && viewMode === 'cum';

  const roundModel = isRounds ? extractRoundBreakdownModel(match) : null;
  const catModel = !isRounds ? extractCategoryBreakdownModel(match, g, match.meta?.breakdown) : null;
  const players = roundModel ? roundModel.players : (catModel ? catModel.players : []);
  const rows = roundModel ? roundModel.rows : (catModel ? catModel.rows : []);
  if (players.length === 0) return null;

  const story = roundModel ? roundModel.story : null;
  const isVioletStory = Boolean(story && story.tone === 'violet');
  const turnIdx = story && typeof story.turningRoundIdx === 'number' ? story.turningRoundIdx : -1;
  const turnHeroIdx = story && typeof story.heroPlayerIdx === 'number' ? story.heroPlayerIdx : -1;
  const hasSpark = Boolean(roundModel && rows.length >= 2);
  const hasTags = Boolean(roundModel && rows.some((r) => Boolean(r.tag)));
  const nPl = players.length;

  // Distribución inteligente de tarjetas de marcador en la portada
  const scoreCols = nPl <= 4 ? nPl : Math.ceil(nPl / 2);
  const scoreRows = nPl <= 4 ? 1 : 2;
  const scoreCardH = scoreRows === 1 ? 126 : 106;
  const scoreGap = 14;
  const scoreBlockH = scoreRows * scoreCardH + (scoreRows - 1) * scoreGap;

  const W = 1080;
  const padX = 64;
  const cardW = W - padX * 2; // 952

  // Cálculo preciso de alturas para que nada se corte y el pie respire simétrico
  const heroTop = 66;
  let heroInnerY = 34 + 36 + 22 + 86; // rail+topmeta+gap+titleblock = 178
  if (story) heroInnerY += 18 + 48;   // píldora historia = +66
  heroInnerY += 22 + scoreBlockH;
  const sparkH = 172;
  if (hasSpark) heroInnerY += 22 + sparkH;
  const heroH = heroInnerY + 28;

  const tableTop = heroTop + heroH + 22;
  const theadH = 56;
  const rowH = isRounds
    ? (rows.length >= 8 ? 58 : (rows.length >= 6 ? 64 : 70))
    : (rows.length >= 8 ? 52 : 58);
  const tfootH = 64;
  const tableH = rows.length > 0 ? (theadH + rows.length * rowH + tfootH) : 112;

  const baseLegend = isRounds
    ? (isCum ? '★ líder acumulado · subtexto = puntos de ronda' : (roundModel.legend || ''))
    : (catModel?.tieNotes?.length
        ? catModel.tieNotes.map((p) => `${p.name}: ${p.tieNote}`).join(' · ')
        : '');
  const hasComebackLegend = isRounds && turnIdx >= 0;
  const hasAnyLegend = Boolean(baseLegend || hasComebackLegend);

  const legendY = tableTop + tableH + 34;
  const contentBottom = hasAnyLegend ? (legendY + 20) : (tableTop + tableH + 10);
  const H = contentBottom + 112;

  const { canvas, ctx } = createHiDpiShareCanvas(W, H);

  // 1. Fondo arquitectónico (en Claro: papel piedra suave para que las tarjetas blancas ganen relieve real)
  if (isLight) {
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#E6ECEF');
    bg.addColorStop(0.52, '#EDF1F4');
    bg.addColorStop(1, '#E2E8EC');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const g1 = ctx.createRadialGradient(W * 0.14, 130, 20, W * 0.14, 130, 620);
    g1.addColorStop(0, (g.color || '#227554') + '2A');
    g1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    const g2 = ctx.createRadialGradient(W * 0.88, H * 0.86, 20, W * 0.88, H * 0.86, 520);
    g2.addColorStop(0, isVioletStory ? 'rgba(147, 51, 234, 0.10)' : 'rgba(217, 119, 6, 0.10)');
    g2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);

    canvasRoundRect(ctx, 36, 36, W - 72, H - 72, 42);
    ctx.strokeStyle = 'rgba(15, 23, 28, 0.11)';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    drawCanvasBackground(ctx, W, H, pal, g.color || '#227554', isVioletStory ? '#A855F7' : (g.color2 || '#D97706'));
  }

  if (isVioletStory) {
    const vGlow = ctx.createRadialGradient(W * 0.86, 210, 15, W * 0.86, 210, 460);
    vGlow.addColorStop(0, isLight ? 'rgba(147, 51, 234, 0.11)' : 'rgba(168, 85, 247, 0.22)');
    vGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = vGlow;
    ctx.fillRect(0, 0, W, H);
  }

  // Helper de tarjeta elevada con sombra suave de doble capa
  const fillElevatedCard = (x, y, w, h, r, fillStyle) => {
    ctx.save();
    ctx.shadowColor = isLight ? 'rgba(15, 23, 28, 0.10)' : 'rgba(0, 0, 0, 0.42)';
    ctx.shadowBlur = isLight ? 28 : 34;
    ctx.shadowOffsetY = isLight ? 12 : 12;
    canvasRoundRect(ctx, x, y, w, h, r);
    ctx.fillStyle = fillStyle;
    ctx.fill();
    ctx.restore();

    if (isLight) {
      ctx.save();
      ctx.shadowColor = 'rgba(15, 23, 28, 0.05)';
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 2;
      canvasRoundRect(ctx, x, y, w, h, r);
      ctx.fillStyle = fillStyle;
      ctx.fill();
      ctx.restore();
    }
  };

  // 2. PORTADA EDITORIAL (HERO CARD)
  const heroGrad = ctx.createLinearGradient(padX, heroTop, padX + cardW, heroTop + heroH);
  heroGrad.addColorStop(0, isLight ? '#FFFFFF' : pal.heroTop);
  heroGrad.addColorStop(1, isLight ? '#FAFBFD' : pal.heroBot);
  fillElevatedCard(padX, heroTop, cardW, heroH, 32, heroGrad);

  ctx.save();
  canvasRoundRect(ctx, padX, heroTop, cardW, heroH, 32);
  ctx.clip();

  // Riel superior degradado 9px
  const railGrad = ctx.createLinearGradient(padX, heroTop, padX + cardW, heroTop);
  railGrad.addColorStop(0, g.color || '#227554');
  railGrad.addColorStop(0.62, g.color2 || g.color || '#10B981');
  railGrad.addColorStop(1, isVioletStory ? '#C084FC' : '#FBBF24');
  ctx.fillStyle = railGrad;
  ctx.fillRect(padX, heroTop, cardW, 9);

  // Halo cromático interior en cabecera
  const innerGlow = ctx.createRadialGradient(padX + 120, heroTop + 70, 10, padX + 120, heroTop + 70, 420);
  innerGlow.addColorStop(0, (g.color || '#227554') + (isLight ? '15' : '34'));
  innerGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = innerGlow;
  ctx.fillRect(padX, heroTop, cardW, heroH);

  // Marca de agua del icono del juego: situada arriba a la derecha, sin invadir la píldora de historia
  const wmImg = iconImg || iconWhiteImg;
  if (wmImg) {
    ctx.save();
    ctx.globalAlpha = isLight ? 0.052 : 0.072;
    ctx.translate(padX + cardW - 88, heroTop + 98);
    ctx.rotate(-9 * Math.PI / 180);
    ctx.drawImage(wmImg, -92, -92, 184, 184);
    ctx.restore();
  }
  ctx.restore();

  canvasRoundRect(ctx, padX, heroTop, cardW, heroH, 32);
  ctx.strokeStyle = isLight ? 'rgba(15, 23, 28, 0.105)' : pal.heroStroke;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // 2A. Fila superior: píldora de tipo + fecha/extra
  const innerPad = 34;
  const ix = padX + innerPad;
  const iw = cardW - innerPad * 2; // 884
  let curY = heroTop + 34;

  const modePillTxt = isRounds
    ? (isCum ? 'DESGLOSE · ACUMULADO' : 'DESGLOSE · RONDAS')
    : 'DESGLOSE · CATEGORÍAS';
  ctx.save();
  ctx.font = '800 16px "IBM Plex Mono", monospace';
  const mpW = Math.ceil(ctx.measureText(modePillTxt).width) + 28;
  canvasRoundRect(ctx, ix, curY, mpW, 34, 10);
  ctx.fillStyle = isLight ? '#EEF2F5' : 'rgba(255, 255, 255, 0.085)';
  ctx.strokeStyle = isLight ? 'rgba(15, 23, 28, 0.10)' : 'rgba(255, 255, 255, 0.13)';
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = pal.inkBody;
  ctx.textBaseline = 'middle';
  ctx.fillText(modePillTxt, ix + 14, curY + 17.5);
  ctx.restore();

  const metaRight = `${formatDisplayDate(match.date, match.createdAtMs)}${match.extraLabel ? ` · ${match.extraLabel}` : ''}`;
  ctx.save();
  ctx.font = '600 18px "IBM Plex Mono", "Manrope", monospace';
  ctx.fillStyle = pal.inkMuted;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(canvasTruncateText(ctx, metaRight, iw - mpW - 24), ix + iw, curY + 17.5);
  ctx.restore();

  // 2B. Icono ancla sólido en color del juego + Título + subtítulo técnico
  curY += 34 + 22;
  let titleX = ix;
  const badgeIcon = iconWhiteImg || iconImg;
  if (badgeIcon) {
    ctx.save();
    if (isLight) {
      ctx.shadowColor = (g.color || '#227554') + '4D';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
      canvasRoundRect(ctx, ix, curY, 84, 84, 22);
      const icoGrad = ctx.createLinearGradient(ix, curY, ix + 84, curY + 84);
      icoGrad.addColorStop(0, g.color || '#227554');
      icoGrad.addColorStop(1, g.color2 || g.color || '#12241E');
      ctx.fillStyle = icoGrad;
      ctx.fill();
    } else {
      canvasRoundRect(ctx, ix, curY, 84, 84, 22);
      ctx.fillStyle = (g.color || '#227554') + '38';
      ctx.fill();
    }
    ctx.restore();

    canvasRoundRect(ctx, ix, curY, 84, 84, 22);
    ctx.strokeStyle = isLight ? 'rgba(255, 255, 255, 0.35)' : ((g.color || '#227554') + '70');
    ctx.lineWidth = isLight ? 1.4 : 1.8;
    ctx.stroke();

    ctx.drawImage(badgeIcon, ix + 15, curY + 15, 54, 54);
    titleX = ix + 104;
  }

  ctx.save();
  ctx.font = '800 42px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = pal.inkStrong;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(canvasTruncateText(ctx, match.gameName || g.name, ix + iw - titleX), titleX, curY + 42);

  const subLine = isRounds ? roundModel.roundCountLabel : catModel.eyebrow;
  ctx.font = '700 18px "IBM Plex Mono", monospace';
  ctx.fillStyle = pal.inkMuted;
  ctx.fillText(canvasTruncateText(ctx, subLine.toUpperCase(), ix + iw - titleX), titleX, curY + 72);
  ctx.restore();

  curY += 86;

  // 2C. Sello editorial de historia (Remontada épica en violeta / 4 Sirenas en oro / De principio a fin en esmeralda)
  if (story) {
    curY += 18;
    const pillH = 48;
    canvasRoundRect(ctx, ix, curY, iw, pillH, 14);
    let pBg, pStroke, pTitleCol, pDetCol;
    if (story.tone === 'violet') {
      pBg = isLight ? '#F5EEFF' : 'rgba(168, 85, 247, 0.22)';
      pStroke = isLight ? 'rgba(147, 51, 234, 0.32)' : 'rgba(192, 132, 252, 0.44)';
      pTitleCol = isLight ? '#6B21A8' : '#F3E8FF';
      pDetCol = isLight ? '#7E22CE' : '#DDD6FE';
    } else if (story.tone === 'emerald') {
      pBg = isLight ? '#ECFDF5' : 'rgba(16, 185, 129, 0.20)';
      pStroke = isLight ? 'rgba(16, 185, 129, 0.34)' : 'rgba(52, 211, 153, 0.38)';
      pTitleCol = isLight ? '#047857' : '#D1FAE5';
      pDetCol = isLight ? '#059669' : '#A7F3D0';
    } else {
      pBg = isLight ? '#FFFBEB' : 'rgba(245, 158, 11, 0.20)';
      pStroke = isLight ? 'rgba(217, 119, 6, 0.36)' : 'rgba(251, 191, 36, 0.42)';
      pTitleCol = isLight ? '#92400E' : '#FEF3C7';
      pDetCol = isLight ? '#B45309' : '#FDE68A';
    }
    ctx.fillStyle = pBg;
    ctx.fill();
    ctx.strokeStyle = pStroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.save();
    ctx.textBaseline = 'middle';
    const cyPill = curY + pillH / 2 + 0.5;
    let px = ix + 20;
    if (story.icon === '⚡') {
      canvasDrawVectorBolt(ctx, px + 8, cyPill - 0.5, 19, pTitleCol);
      px += 24;
    } else if (story.icon === '★') {
      canvasDrawRoundedStar(ctx, px + 8, cyPill - 0.5, 17, pTitleCol);
      px += 24;
    } else if (story.icon) {
      ctx.font = '800 18px "Manrope", sans-serif';
      ctx.fillStyle = pTitleCol;
      ctx.fillText(story.icon, px, cyPill);
      px += ctx.measureText(story.icon).width + 8;
    }
    ctx.font = '800 20px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = pTitleCol;
    ctx.fillText(story.title, px, cyPill);
    px += ctx.measureText(story.title).width + 12;

    if (story.detail) {
      ctx.font = '700 17px "IBM Plex Mono", monospace';
      ctx.fillStyle = pDetCol;
      ctx.fillText(`·  ${canvasTruncateText(ctx, story.detail, ix + iw - px - 22)}`, px, cyPill);
    }
    ctx.restore();
    curY += pillH;
  }

  // 2D. Tarjetas de marcador con jerarquía diferenciada y medallón de corona calibrado
  curY += 22;
  const scoreCardW = (iw - (scoreCols - 1) * scoreGap) / scoreCols;
  players.forEach((p, idx) => {
    const r = Math.floor(idx / scoreCols);
    const c = idx % scoreCols;
    const cxCard = ix + c * (scoreCardW + scoreGap);
    const cyCard = curY + r * (scoreCardH + scoreGap);
    const pCol = isLight ? p.color : (typeof getPlayerColorOnDark === 'function' ? getPlayerColorOnDark(p.name) : p.color);

    ctx.save();
    canvasRoundRect(ctx, cxCard, cyCard, scoreCardW, scoreCardH, 18);
    if (p.isWinner) {
      const wGrad = ctx.createLinearGradient(cxCard, cyCard, cxCard + scoreCardW, cyCard + scoreCardH);
      if (isLight) {
        wGrad.addColorStop(0, '#FFFDF5');
        wGrad.addColorStop(1, '#FEF5DC');
      } else {
        wGrad.addColorStop(0, 'rgba(251, 191, 36, 0.13)');
        wGrad.addColorStop(1, 'rgba(255, 255, 255, 0.045)');
      }
      ctx.fillStyle = wGrad;
    } else {
      ctx.fillStyle = isLight ? '#F3F6F9' : 'rgba(255, 255, 255, 0.042)';
    }
    ctx.fill();
    ctx.clip();

    // Riel superior del color del jugador
    ctx.fillStyle = pCol;
    ctx.fillRect(cxCard, cyCard, scoreCardW, 5);
    ctx.restore();

    canvasRoundRect(ctx, cxCard, cyCard, scoreCardW, scoreCardH, 18);
    ctx.strokeStyle = p.isWinner
      ? (isLight ? 'rgba(217, 119, 6, 0.40)' : 'rgba(251, 191, 36, 0.42)')
      : (isLight ? 'rgba(15, 23, 28, 0.09)' : 'rgba(255, 255, 255, 0.095)');
    ctx.lineWidth = p.isWinner ? 1.8 : 1.2;
    ctx.stroke();

    // Punto + Nombre + Medallón de corona bien anclado si ganador
    const padC = 18;
    const topLineY = cyCard + 30;
    ctx.beginPath();
    ctx.arc(cxCard + padC + 5, topLineY, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = pCol;
    ctx.fill();

    const crownSpace = p.isWinner ? 34 : 0;
    ctx.save();
    ctx.font = `${p.isWinner ? '800' : '700'} ${nPl >= 4 ? 19 : 21}px "Space Grotesk", "Manrope", sans-serif`;
    ctx.fillStyle = p.isWinner ? pal.inkStrong : pal.inkBody;
    ctx.textBaseline = 'middle';
    ctx.fillText(canvasTruncateText(ctx, p.name, scoreCardW - padC * 2 - 20 - crownSpace), cxCard + padC + 18, topLineY);
    ctx.restore();

    if (p.isWinner) {
      const cSz = 22;
      canvasDrawCrown(
        ctx,
        cxCard + scoreCardW - padC - cSz,
        topLineY - cSz * (12.5 / 24),
        cSz,
        isLight ? '#D97706' : '#FBBF24'
      );
    }

    // Puntuación total
    const scoreY = cyCard + (scoreRows === 1 ? 80 : 68);
    ctx.save();
    ctx.font = `800 ${scoreRows === 1 ? 42 : 34}px "Space Grotesk", "IBM Plex Mono", sans-serif`;
    ctx.fillStyle = p.isWinner ? pal.goldText : pal.inkStrong;
    ctx.textBaseline = 'alphabetic';
    const totStr = String(p.total);
    ctx.fillText(totStr, cxCard + padC, scoreY);
    const totW = ctx.measureText(totStr).width;

    ctx.font = '600 17px "IBM Plex Mono", monospace';
    ctx.fillStyle = pal.inkDim;
    ctx.fillText('pts', cxCard + padC + totW + 7, scoreY - 2);

    if (p.subStat) {
      ctx.font = '600 15px "IBM Plex Mono", monospace';
      ctx.fillStyle = pal.inkMuted;
      ctx.fillText(canvasTruncateText(ctx, p.subStat, scoreCardW - padC * 2), cxCard + padC, cyCard + scoreCardH - 16);
    }
    ctx.restore();
  });

  curY += scoreBlockH;

  // 2E. Curva de evolución tipo instrumento técnico (con META a la izquierda sin solapamientos)
  if (hasSpark) {
    curY += 22;
    const spX = ix;
    const spY = curY;
    const spW = iw;
    const spH = sparkH;

    canvasRoundRect(ctx, spX, spY, spW, spH, 18);
    ctx.fillStyle = isLight ? '#F2F6F9' : 'rgba(0, 0, 0, 0.32)';
    ctx.fill();
    ctx.strokeStyle = isLight ? 'rgba(15, 23, 28, 0.09)' : 'rgba(255, 255, 255, 0.085)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    const R = rows.length;
    const gL = spX + 26;
    const gR = spX + spW - 26;
    const gT = spY + 26;
    const gB = spY + spH - 34;
    const gW = gR - gL;
    const gH = gB - gT;

    const series = players.map((p, pIdx) => {
      const vals = [0];
      for (let r = 0; r < R; r++) vals.push(Number(rows[r].cells[pIdx]?.cum) || 0);
      return {
        p,
        vals,
        color: isLight ? p.color : (typeof getPlayerColorOnDark === 'function' ? getPlayerColorOnDark(p.name) : p.color),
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
    const lo = minV - span * 0.1;
    const hi = maxV + span * 0.13;

    const xAt = (step) => gL + (step / R) * gW;
    const yAt = (v) => gT + (1 - (v - lo) / (hi - lo)) * gH;

    // Líneas guía horizontales sutiles
    ctx.save();
    ctx.strokeStyle = isLight ? 'rgba(15, 23, 28, 0.068)' : 'rgba(255, 255, 255, 0.065)';
    ctx.lineWidth = 1;
    [0.25, 0.5, 0.75].forEach((f) => {
      const gy = gT + gH * f;
      ctx.beginPath();
      ctx.moveTo(gL, gy);
      ctx.lineTo(gR, gy);
      ctx.stroke();
    });

    // Línea de 0 si hay negativos
    if (minV < 0) {
      const zy = yAt(0);
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = isLight ? 'rgba(15, 23, 28, 0.22)' : 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(gL, zy);
      ctx.lineTo(gR, zy);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Línea de meta con etiqueta a la IZQUIERDA (zona libre, cero choques con los nodos finales)
    if (targetLine && targetLine > 0 && targetLine >= lo && targetLine <= hi) {
      const ty = yAt(targetLine);
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = isLight ? 'rgba(217, 119, 6, 0.42)' : 'rgba(251, 191, 36, 0.34)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(gL, ty);
      ctx.lineTo(gR, ty);
      ctx.stroke();
      ctx.setLineDash([]);

      const metaLbl = `META ${targetLine}`;
      ctx.font = '700 12px "IBM Plex Mono", monospace';
      ctx.fillStyle = isLight ? 'rgba(180, 83, 9, 0.78)' : 'rgba(252, 211, 77, 0.68)';
      ctx.textAlign = 'left';
      const placeBelow = ty - 16 < spY + 6;
      ctx.fillText(metaLbl, gL, placeBelow ? (ty + 15) : (ty - 7));
    }

    // Línea vertical violeta de ronda de remontada
    const turnStep = turnIdx >= 0 && turnIdx < R ? turnIdx + 1 : -1;
    const turnX = turnStep > 0 ? xAt(turnStep) : 0;
    const turnY = turnStep > 0 && series[0] ? yAt(series[0].vals[turnStep]) : 0;
    if (turnStep > 0) {
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = isLight ? 'rgba(147, 51, 234, 0.48)' : 'rgba(192, 132, 252, 0.55)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(turnX, gT - 4);
      ctx.lineTo(turnX, gB + 4);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Área suave bajo la curva del ganador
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
      areaGrad.addColorStop(0, winSeries.color + (isLight ? '32' : '34'));
      areaGrad.addColorStop(1, winSeries.color + '00');
      ctx.fillStyle = areaGrad;
      ctx.fill();
      ctx.restore();
    }

    // Trazado de curvas (ganador encima)
    const drawOrder = [...series].sort((a, b) => (a.isWinner ? 1 : 0) - (b.isWinner ? 1 : 0));
    drawOrder.forEach((s) => {
      const pts = s.vals.map((v, st) => [xAt(st), yAt(v)]);
      if (s.isWinner) {
        ctx.save();
        ctx.beginPath();
        canvasTraceMonotoneCurve(ctx, pts);
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = isLight ? 0.20 : 0.26;
        ctx.lineWidth = 9;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.beginPath();
      canvasTraceMonotoneCurve(ctx, pts);
      ctx.strokeStyle = s.color;
      ctx.globalAlpha = s.isWinner ? 1 : 0.74;
      ctx.lineWidth = s.isWinner ? 3.8 : 2.6;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();

      const last = pts[pts.length - 1];
      ctx.beginPath();
      ctx.arc(last[0], last[1], s.isWinner ? 5.8 : 4.2, 0, Math.PI * 2);
      ctx.fillStyle = s.color;
      ctx.fill();
      ctx.strokeStyle = isLight ? '#F2F6F9' : '#0B100F';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // Nodo destacado en violeta en la ronda de remontada
    if (turnStep > 0) {
      ctx.beginPath();
      ctx.arc(turnX, turnY, 11, 0, Math.PI * 2);
      ctx.fillStyle = isLight ? 'rgba(147, 51, 234, 0.20)' : 'rgba(192, 132, 252, 0.28)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(turnX, turnY, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = isLight ? '#9333EA' : '#C084FC';
      ctx.fill();
      ctx.strokeStyle = isLight ? '#F2F6F9' : '#0B100F';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Etiquetas eje X
    const axisY = spY + spH - 12;
    ctx.font = '700 14px "IBM Plex Mono", monospace';
    ctx.fillStyle = pal.inkDim;
    ctx.textAlign = 'left';
    ctx.fillText('0', gL, axisY);
    ctx.textAlign = 'center';
    ctx.fillText(rows[0].label, xAt(1), axisY);
    if (R >= 4) {
      const midStep = Math.round(R / 2);
      if (Math.abs(midStep - turnStep) >= 2 && midStep > 1 && midStep < R) {
        ctx.fillText(rows[midStep - 1].label, xAt(midStep), axisY);
      }
    }
    if (turnStep > 1 && turnStep < R) {
      ctx.fillStyle = isLight ? '#7E22CE' : '#C084FC';
      ctx.fillText(rows[turnIdx].label, turnX, axisY);
    }
    ctx.fillStyle = turnStep === R ? (isLight ? '#7E22CE' : '#C084FC') : pal.inkDim;
    ctx.textAlign = 'right';
    ctx.fillText(rows[R - 1].label, gR, axisY);
    ctx.restore();
  }

  // 3. TABLA COMPARATIVA EDITORIAL COMPLETA
  fillElevatedCard(padX, tableTop, cardW, tableH, 28, pal.cardBg);

  ctx.save();
  canvasRoundRect(ctx, padX, tableTop, cardW, tableH, 28);
  ctx.clip();

  if (rows.length > 0) {
    const leftColW = !isRounds ? 248 : (hasTags ? 154 : 118);
    const plColW = (cardW - leftColW) / nPl;
    const sepLine = isLight ? 'rgba(15, 23, 28, 0.07)' : 'rgba(255, 255, 255, 0.075)';
    const headBg = isLight ? '#F3F6F9' : 'rgba(255, 255, 255, 0.045)';

    // Cabecera de tabla
    ctx.fillStyle = headBg;
    ctx.fillRect(padX, tableTop, cardW, theadH);

    ctx.strokeStyle = isLight ? 'rgba(15, 23, 28, 0.095)' : 'rgba(255, 255, 255, 0.10)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(padX, tableTop + theadH);
    ctx.lineTo(padX + cardW, tableTop + theadH);
    ctx.stroke();

    ctx.font = '800 15px "IBM Plex Mono", monospace';
    ctx.fillStyle = pal.inkDim;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(isRounds ? 'RONDA' : 'CATEGORÍA', padX + 26, tableTop + theadH / 2);

    players.forEach((p, idx) => {
      const colX = padX + leftColW + idx * plColW;
      const colCx = colX + plColW / 2;
      const pCol = isLight ? p.color : (typeof getPlayerColorOnDark === 'function' ? getPlayerColorOnDark(p.name) : p.color);
      const fontSz = nPl >= 6 ? 16 : (nPl >= 5 ? 18 : 20);
      ctx.font = `800 ${fontSz}px "Space Grotesk", "Manrope", sans-serif`;
      const dispName = canvasTruncateText(ctx, p.name, plColW - 34);
      const nw = ctx.measureText(dispName).width;
      const totalW = 14 + nw;
      const startX = colCx - totalW / 2;

      ctx.beginPath();
      ctx.arc(startX + 4.5, tableTop + theadH / 2, 5, 0, Math.PI * 2);
      ctx.fillStyle = pCol;
      ctx.fill();

      ctx.fillStyle = p.isWinner ? pal.inkStrong : pal.inkBody;
      ctx.textAlign = 'left';
      ctx.fillText(dispName, startX + 15, tableTop + theadH / 2);
    });

    // Filas de datos
    const valFontSz = nPl >= 6 ? 20 : (rowH <= 58 ? 22 : 24);
    const subFontSz = nPl >= 6 ? 13 : 14.5;

    rows.forEach((row, rIdx) => {
      const ry = tableTop + theadH + rIdx * rowH;
      const rMidY = ry + rowH / 2;
      const isTurning = isRounds && turnIdx === rIdx;
      const isSumRow = Boolean(row.isSummaryRow);

      if (isSumRow) {
        ctx.fillStyle = isLight ? 'rgba(245, 158, 11, 0.055)' : 'rgba(251, 191, 36, 0.055)';
        ctx.fillRect(padX, ry, cardW, rowH);
      }

      if (isTurning) {
        ctx.fillStyle = isLight ? '#FAF5FF' : '#1E152C';
        ctx.fillRect(padX, ry, leftColW, rowH);
        ctx.fillStyle = isLight ? '#9333EA' : '#C084FC';
        ctx.fillRect(padX, ry, 6, rowH);
      }

      ctx.save();
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      if (isRounds) {
        ctx.font = '800 19px "IBM Plex Mono", monospace';
        ctx.fillStyle = pal.inkStrong;
        let lx = padX + 24;
        ctx.fillText(row.label, lx, rMidY);
        lx += ctx.measureText(row.label).width + 8;

        if (row.tag) {
          ctx.font = '800 13px "IBM Plex Mono", monospace';
          const tw = Math.ceil(ctx.measureText(row.tag).width) + 16;
          const th = 24;
          canvasRoundRect(ctx, lx, rMidY - th / 2, tw, th, 7);
          if (row.tagTone === 'emerald') {
            ctx.fillStyle = pal.emeraldBg;
            ctx.fill();
            ctx.fillStyle = pal.emeraldText;
          } else if (row.tagTone === 'coral') {
            ctx.fillStyle = pal.roseBg;
            ctx.fill();
            ctx.fillStyle = pal.roseText;
          } else {
            ctx.fillStyle = pal.chipBg;
            ctx.fill();
            ctx.fillStyle = pal.inkMuted;
          }
          ctx.fillText(row.tag, lx + 8, rMidY + 0.5);
        }
      } else {
        ctx.font = '700 19px "Manrope", sans-serif';
        ctx.fillStyle = pal.inkBody;
        ctx.fillText(canvasTruncateText(ctx, row.label, leftColW - 36), padX + 26, rMidY);
      }
      ctx.restore();

      if (isRounds) {
        row.cells.forEach((c, cIdx) => {
          const cellX = padX + leftColW + cIdx * plColW;
          const cellCx = cellX + plColW / 2;
          const isComebackCell = isTurning && cIdx === turnHeroIdx;

          if (isComebackCell) {
            ctx.fillStyle = isLight ? 'rgba(168, 85, 247, 0.14)' : 'rgba(192, 132, 252, 0.19)';
            ctx.fillRect(cellX, ry, plColW, rowH);
          } else if (isCum && c.isCumLeader) {
            ctx.fillStyle = isLight ? 'rgba(245, 158, 11, 0.085)' : 'rgba(251, 191, 36, 0.10)';
            ctx.fillRect(cellX, ry, plColW, rowH);
          } else if (!isCum && c.tone === 'pos-soft') {
            ctx.fillStyle = isLight ? 'rgba(16, 185, 129, 0.065)' : 'rgba(16, 185, 129, 0.095)';
            ctx.fillRect(cellX, ry, plColW, rowH);
          } else if (!isCum && c.tone === 'neg-soft') {
            ctx.fillStyle = isLight ? 'rgba(225, 29, 72, 0.06)' : 'rgba(244, 63, 94, 0.095)';
            ctx.fillRect(cellX, ry, plColW, rowH);
          }

          const hasSub = isCum ? (c.delta !== null) : Boolean(c.subText || c.subBonus);
          const mainY = hasSub ? (rMidY - 9) : rMidY;
          const subY = rMidY + 14;

          const mainText = isCum ? (c.cum !== null ? String(c.cum) : '—') : c.deltaText;
          let mainCol = pal.inkStrong;
          if (isComebackCell) {
            mainCol = isLight ? '#6B21A8' : '#E9D5FF';
          } else if (isCum) {
            mainCol = c.isCumLeader ? (isLight ? '#0F172A' : '#FEF3C7') : pal.inkStrong;
          } else if (c.tone === 'pos-soft' || c.tone === 'pos-txt') {
            mainCol = pal.emeraldText;
          } else if (c.tone === 'neg-soft' || c.tone === 'neg-txt') {
            mainCol = pal.roseText;
          } else if (c.tone === 'muted') {
            mainCol = pal.inkDim;
          }

          ctx.save();
          ctx.font = `800 ${valFontSz}px "IBM Plex Mono", monospace`;
          ctx.fillStyle = mainCol;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(mainText, cellCx, mainY);
          const mainW = ctx.measureText(mainText).width;

          if (isCum && c.isCumLeader) {
            const starCol = isComebackCell ? (isLight ? '#9333EA' : '#C084FC') : pal.crownColor;
            const numMidY = canvasGetTextVisualMidY(ctx, mainY, mainText || '0', 0);
            canvasDrawRoundedStar(ctx, cellCx + mainW / 2 + 9, numMidY, 11, starCol);
          } else if (!isCum && (c.badge === 'caller-win' || c.badge === 'caller-loss')) {
            const bx = cellCx + mainW / 2 + 15;
            const by = mainY;
            const isWinB = c.badge === 'caller-win';
            ctx.beginPath();
            ctx.arc(bx, by, 10, 0, Math.PI * 2);
            ctx.fillStyle = isWinB ? pal.emeraldBg : pal.roseBg;
            ctx.fill();
            ctx.font = '900 12px "Manrope", sans-serif';
            ctx.fillStyle = isWinB ? pal.emeraldText : pal.roseText;
            ctx.textAlign = 'center';
            ctx.fillText(isWinB ? '✓' : '✕', bx, by + 0.5);
          }

          if (hasSub) {
            ctx.font = `700 ${subFontSz}px "IBM Plex Mono", monospace`;
            if (isCum) {
              const sCol = (c.tone === 'pos-soft' || c.tone === 'pos-txt') ? pal.emeraldText
                : ((c.tone === 'neg-soft' || c.tone === 'neg-txt') ? pal.roseText : pal.inkMuted);
              ctx.fillStyle = sCol;
              ctx.textAlign = 'center';
              ctx.fillText(c.deltaText, cellCx, subY);
            } else if (c.subBonus) {
              const basePart = `${c.subText} `;
              const wBase = ctx.measureText(basePart).width;
              const wBon = ctx.measureText(c.subBonus).width;
              const sx = cellCx - (wBase + wBon) / 2;
              ctx.textAlign = 'left';
              ctx.fillStyle = pal.inkMuted;
              ctx.fillText(basePart, sx, subY);
              ctx.fillStyle = pal.goldText;
              ctx.fillText(c.subBonus, sx + wBase, subY);
            } else {
              ctx.fillStyle = pal.inkMuted;
              ctx.textAlign = 'center';
              ctx.fillText(c.subText, cellCx, subY);
            }
          }
          ctx.restore();
        });
      } else {
        row.vals.forEach((v, cIdx) => {
          const cellX = padX + leftColW + cIdx * plColW;
          const cellCx = cellX + plColW / 2;
          const isBest = row.hasSpread && v === row.maxV && row.maxV > 0;
          if (isBest) {
            ctx.fillStyle = isLight ? 'rgba(16, 185, 129, 0.055)' : 'rgba(16, 185, 129, 0.08)';
            ctx.fillRect(cellX, ry, plColW, rowH);
          }
          ctx.save();
          ctx.font = `800 ${valFontSz}px "IBM Plex Mono", monospace`;
          ctx.fillStyle = v < 0 ? pal.roseText : (isBest ? pal.emeraldText : (v === 0 ? pal.inkDim : pal.inkStrong));
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(v < 0 ? `−${Math.abs(v)}` : String(v), cellCx, rMidY);
          ctx.restore();
        });
      }

      if (rIdx < rows.length - 1) {
        const nextSum = Boolean(rows[rIdx + 1]?.isSummaryRow);
        ctx.save();
        ctx.strokeStyle = nextSum ? (isLight ? 'rgba(217, 119, 6, 0.35)' : 'rgba(251, 191, 36, 0.32)') : sepLine;
        ctx.lineWidth = nextSum ? 2 : 1.2;
        if (nextSum) ctx.setLineDash([7, 6]);
        ctx.beginPath();
        ctx.moveTo(padX, ry + rowH);
        ctx.lineTo(padX + cardW, ry + rowH);
        ctx.stroke();
        ctx.restore();
      }
    });

    ctx.strokeStyle = isLight ? 'rgba(15, 23, 28, 0.085)' : 'rgba(255, 255, 255, 0.085)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(padX + leftColW, tableTop);
    ctx.lineTo(padX + leftColW, tableTop + tableH);
    ctx.stroke();

    const footY = tableTop + theadH + rows.length * rowH;
    ctx.fillStyle = headBg;
    ctx.fillRect(padX, footY, cardW, tfootH);

    ctx.strokeStyle = isLight ? 'rgba(15, 23, 28, 0.105)' : 'rgba(255, 255, 255, 0.11)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padX, footY);
    ctx.lineTo(padX + cardW, footY);
    ctx.stroke();

    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.font = '800 16px "IBM Plex Mono", monospace';
    ctx.fillStyle = pal.inkMuted;
    ctx.textAlign = 'left';
    ctx.fillText('TOTAL', padX + 26, footY + tfootH / 2);

    players.forEach((p, idx) => {
      const colCx = padX + leftColW + idx * plColW + plColW / 2;
      ctx.font = `800 ${nPl >= 6 ? 22 : 26}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = p.isWinner ? pal.emeraldText : pal.inkStrong;
      ctx.textAlign = 'center';
      ctx.fillText(String(p.total), colCx, footY + tfootH / 2);
    });
    ctx.restore();
  } else {
    ctx.font = '600 20px "Manrope", sans-serif';
    ctx.fillStyle = pal.inkMuted;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Partida finalizada sin rondas puntuadas.', padX + cardW / 2, tableTop + tableH / 2);
  }
  ctx.restore();

  // Borde exterior tabla
  canvasRoundRect(ctx, padX, tableTop, cardW, tableH, 28);
  ctx.strokeStyle = isLight ? 'rgba(15, 23, 28, 0.105)' : pal.cardStroke;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // 4. Leyenda limpia con punto morado vectorial + pie de marca Ludoteca centrado
  if (hasAnyLegend) {
    ctx.save();
    ctx.font = '600 15px "IBM Plex Mono", monospace';
    ctx.fillStyle = pal.inkDim;
    ctx.textBaseline = 'middle';
    if (hasComebackLegend) {
      const prefixTxt = baseLegend ? `${baseLegend}  ·  ` : '';
      const suffixTxt = '= remontada';
      const dotR = 5.2;
      const dotGap = 9;
      const maxPrefixW = Math.max(0, cardW - (dotR * 2 + dotGap + ctx.measureText(suffixTxt).width));
      const cleanPrefix = prefixTxt ? canvasTruncateText(ctx, prefixTxt, maxPrefixW) : '';
      const wPre = cleanPrefix ? ctx.measureText(cleanPrefix).width : 0;
      const wSuf = ctx.measureText(suffixTxt).width;
      const totalW = wPre + dotR * 2 + dotGap + wSuf;
      let lx = (W - totalW) / 2;

      ctx.textAlign = 'left';
      if (cleanPrefix) {
        canvasDrawTextWithStars(ctx, cleanPrefix, lx, legendY, { align: 'left', starSize: 11, starColor: pal.crownColor, sample: 'H', yOffset: -0.6 });
        lx += canvasMeasureTextWithStars(ctx, cleanPrefix, 11);
      }
      ctx.beginPath();
      ctx.arc(lx + dotR, legendY - 0.5, dotR, 0, Math.PI * 2);
      ctx.fillStyle = isLight ? '#9333EA' : '#C084FC';
      ctx.fill();
      lx += dotR * 2 + dotGap;

      ctx.fillStyle = pal.inkDim;
      ctx.fillText(suffixTxt, lx, legendY);
    } else {
      canvasDrawTextWithStars(ctx, canvasTruncateText(ctx, baseLegend, cardW), W / 2, legendY, { align: 'center', starSize: 11, starColor: pal.crownColor, sample: 'H', yOffset: -0.6 });
    }
    ctx.restore();
  }

  drawCenteredBrandFooter(ctx, W, H, pal, contentBottom);
  return canvas;
}


// =========================================================================
// 5B. DESGLOSE EDITORIAL / TELEMETRÍA (PNG 2× RETINA 2160px — RONDAS Y CATEGORÍAS)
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
  const padX = 64;
  const innerW = W - padX * 2; // 952

  const scoreCols = nPl <= 4 ? nPl : Math.ceil(nPl / 2);
  const scoreRows = nPl <= 4 ? 1 : 2;
  const scoreRowH = scoreRows === 1 ? 114 : 96;
  const scoreBlockH = scoreRows * scoreRowH + (scoreRows > 1 ? 16 : 0);

  const sparkH = 210;
  const mastheadTopPad = isDark ? 48 : 46;
  const titleBlockY = mastheadTopPad + 48;
  const scoreStripY = titleBlockY + 104;
  const sparkY = scoreStripY + scoreBlockH + 22;
  const mastheadH = hasSpark ? (sparkY + sparkH + 26) : (scoreStripY + scoreBlockH + 30);

  const bodyTop = mastheadH + 36;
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
  const accentBorder = isVioletStory ? '#C084FC' : gCol;

  const inkStrong = isDark ? '#F8FAFC' : '#141716';
  const inkBody = isDark ? '#CBD5E1' : '#27302E';
  const inkMuted = isDark ? '#94A3B8' : '#6B7280';
  const inkDim = isDark ? '#64748B' : '#9CA3AF';
  const ruleStrong = isDark ? 'rgba(255,255,255,0.20)' : '#141716';
  const ruleLight = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(20,23,22,0.11)';
  const emText = isDark ? '#34D399' : '#047857';
  const rsText = isDark ? '#FB7185' : '#BE123C';
  const gdText = isDark ? '#FBBF24' : '#B45309';

  // 1) Fondo base con grano sutil
  ctx.fillStyle = isDark ? '#080C0E' : '#F4F1EA';
  ctx.fillRect(0, 0, W, H);
  drawEditorialPaperGrain(ctx, 0, 0, W, H, isDark);

  // 2) Cabecera a sangre (Obsidiana Editorial en Claro | Carbón Telemetría en Oscuro)
  ctx.save();
  if (isDark) {
    const topRail = ctx.createLinearGradient(0, 0, W, 0);
    topRail.addColorStop(0, '#38BDF8');
    topRail.addColorStop(0.55, isVioletStory ? '#C084FC' : gCol);
    topRail.addColorStop(1, '#FBBF24');
    ctx.fillStyle = topRail;
    ctx.fillRect(0, 0, W, 6);

    const hGlow = ctx.createRadialGradient(W * 0.14, 80, 10, W * 0.14, 80, 520);
    hGlow.addColorStop(0, gCol + '24');
    hGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hGlow;
    ctx.fillRect(0, 0, W, mastheadH);
  } else {
    const mhGrad = ctx.createLinearGradient(0, 0, W, mastheadH);
    mhGrad.addColorStop(0, '#101518');
    mhGrad.addColorStop(0.55, '#161E24');
    mhGrad.addColorStop(1, '#0D1114');
    ctx.fillStyle = mhGrad;
    ctx.fillRect(0, 0, W, mastheadH);

    const g1 = ctx.createRadialGradient(W * 0.14, 50, 10, W * 0.14, 50, 520);
    g1.addColorStop(0, gCol + '38');
    g1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, mastheadH);

    drawEditorialPaperGrain(ctx, 0, 0, W, mastheadH, true);

    ctx.fillStyle = accentBorder;
    ctx.fillRect(0, mastheadH - 4, W, 4);
  }
  ctx.restore();

  // 2A. Top bar (sin la palabra "Ludoteca")
  ctx.save();
  ctx.font = '800 13.5px "IBM Plex Mono", monospace';
  ctx.textBaseline = 'middle';
  const modeTag = isRounds
    ? (isCum ? 'DESGLOSE · ACUMULADO' : 'DESGLOSE · RONDAS')
    : 'DESGLOSE · CATEGORÍAS';
  let tagX = padX;
  if (isDark) {
    ctx.beginPath();
    ctx.arc(padX + 4, mastheadTopPad, 4, 0, Math.PI * 2);
    ctx.fillStyle = isVioletStory ? '#C084FC' : '#34D399';
    ctx.fill();
    tagX += 16;
  }
  ctx.fillStyle = isVioletStory ? '#E9D5FF' : '#FDE68A';
  ctx.fillText(modeTag, tagX, mastheadTopPad);

  const cleanExtra = (isRounds && roundModel?.targetLine && /^objetivo/i.test(String(match.extraLabel || '').trim())) ? '' : (match.extraLabel || '');
  const metaRight = `${formatDisplayDate(match.date, match.createdAtMs)}${cleanExtra ? ` · ${cleanExtra}` : ''}`.toUpperCase();
  ctx.textAlign = 'right';
  ctx.font = '600 13.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.48)';
  ctx.fillText(canvasTruncateText(ctx, metaRight, 460), W - padX, mastheadTopPad);
  ctx.restore();

  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(padX, mastheadTopPad + 22, innerW, 1);

  // 2B. Icono del juego + Título grande + Callout editorial de historia a la derecha
  let titleX = padX;
  const badgeIcon = iconWhiteImg || iconImg;
  if (badgeIcon) {
    canvasRoundRect(ctx, padX, titleBlockY, 76, 76, 20);
    const icoGrad = ctx.createLinearGradient(padX, titleBlockY, padX + 76, titleBlockY + 76);
    icoGrad.addColorStop(0, gCol);
    icoGrad.addColorStop(1, gCol2);
    ctx.fillStyle = icoGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.drawImage(badgeIcon, padX + 14, titleBlockY + 14, 48, 48);
    titleX = padX + 96;
  }

  let storyBlockW = 0;
  if (showStory) {
    ctx.save();
    ctx.font = '700 16.5px "IBM Plex Mono", monospace';
    const detW = story.detail ? Math.ceil(ctx.measureText(story.detail).width) : 0;
    ctx.font = '800 12.5px "IBM Plex Mono", monospace';
    const titW = Math.ceil(ctx.measureText(story.title.toUpperCase()).width) + 22;
    storyBlockW = Math.min(360, Math.max(190, Math.max(detW, titW) + 24));
    const sx = W - padX - storyBlockW;
    const sy = titleBlockY + 8;

    const stCol = story.tone === 'violet' ? '#C084FC' : (story.tone === 'emerald' ? '#34D399' : '#FBBF24');
    const stTextCol = story.tone === 'violet' ? '#E9D5FF' : (story.tone === 'emerald' ? '#A7F3D0' : '#FEF3C7');

    if (isDark) {
      canvasRoundRect(ctx, sx, sy, storyBlockW, 58, 10);
      ctx.fillStyle = story.tone === 'violet' ? 'rgba(168,85,247,0.16)' : 'rgba(255,255,255,0.07)';
      ctx.fill();
      ctx.strokeStyle = stCol + '70';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      const titUp = story.title.toUpperCase();
      ctx.textAlign = 'right';
      ctx.font = '800 11.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = stTextCol;
      const rightEdgeS = W - padX - 14;
      const titUpW = ctx.measureText(titUp).width;
      if (story.icon === '⚡') {
        canvasDrawVectorBolt(ctx, rightEdgeS - titUpW - 11, sy + 18, 14, stCol);
        ctx.fillText(titUp, rightEdgeS, sy + 22);
      } else if (story.icon === '★') {
        canvasDrawRoundedStar(ctx, rightEdgeS - titUpW - 11, sy + 18, 13, stCol);
        ctx.fillText(titUp, rightEdgeS, sy + 22);
      } else {
        ctx.fillText(`${story.icon ? `${story.icon} ` : ''}${titUp}`, rightEdgeS, sy + 22);
      }
      if (story.detail) {
        ctx.font = '700 15.5px "IBM Plex Mono", monospace';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(canvasTruncateText(ctx, story.detail, storyBlockW - 28), rightEdgeS, sy + 44);
      }
    } else {
      ctx.fillStyle = stCol;
      ctx.fillRect(sx, sy + 2, 3.5, 52);

      const titUp = story.title.toUpperCase();
      ctx.textAlign = 'left';
      ctx.font = '800 12px "IBM Plex Mono", monospace';
      ctx.fillStyle = stTextCol;
      let txS = sx + 14;
      if (story.icon === '⚡') {
        canvasDrawVectorBolt(ctx, txS + 6, sy + 16, 14, stCol);
        txS += 18;
        ctx.fillText(titUp, txS, sy + 20);
      } else if (story.icon === '★') {
        canvasDrawRoundedStar(ctx, txS + 6, sy + 16, 13, stCol);
        txS += 18;
        ctx.fillText(titUp, txS, sy + 20);
      } else {
        ctx.fillText(`${story.icon ? `${story.icon} ` : ''}${titUp}`, txS, sy + 20);
      }
      if (story.detail) {
        ctx.font = '700 16px "IBM Plex Mono", monospace';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(canvasTruncateText(ctx, story.detail, storyBlockW - 18), sx + 14, sy + 44);
      }
    }
    ctx.restore();
  }

  ctx.save();
  ctx.font = '800 54px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  const maxTitleW = W - padX - titleX - (storyBlockW > 0 ? storyBlockW + 24 : 0);
  ctx.fillText(canvasTruncateText(ctx, match.gameName || g.name, maxTitleW), titleX, titleBlockY + 46);

  const subLine = (isRounds ? roundModel.roundCountLabel : catModel.eyebrow).toUpperCase();
  ctx.font = '700 14px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.52)';
  ctx.fillText(canvasTruncateText(ctx, subLine, maxTitleW), titleX, titleBlockY + 72);
  ctx.restore();

  // 2C. Franja tipográfica de marcadores (Editorial Claro) / Tarjetas HUD (Telemetría Oscuro)
  if (!isDark) {
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(padX, scoreStripY, innerW, 1);
  }
  const winTotal = players[0]?.total ?? 0;
  const colGap = isDark ? 14 : 0;
  const scW = (innerW - (scoreCols - 1) * colGap) / scoreCols;

  players.forEach((p, idx) => {
    const r = Math.floor(idx / scoreCols);
    const c = idx % scoreCols;
    const cx = padX + c * (scW + colGap);
    const cy = scoreStripY + r * (scoreRowH + (scoreRows > 1 ? 16 : 0));
    const pCol = typeof getPlayerColorOnDark === 'function' ? getPlayerColorOnDark(p.name) : p.color;

    if (isDark) {
      ctx.save();
      canvasRoundRect(ctx, cx, cy, scW, scoreRowH, 12);
      ctx.fillStyle = p.isWinner ? 'rgba(192,132,252,0.10)' : '#10171B';
      ctx.fill();
      ctx.clip();
      ctx.fillStyle = pCol;
      ctx.fillRect(cx, cy, scW, 3.5);
      ctx.restore();

      canvasRoundRect(ctx, cx, cy, scW, scoreRowH, 12);
      ctx.strokeStyle = p.isWinner ? (pCol + '60') : 'rgba(255,255,255,0.09)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else if (c > 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.11)';
      ctx.fillRect(cx, cy + 16, 1, scoreRowH - 28);
    }

    const tx = cx + (isDark ? 18 : (c > 0 ? 24 : 0));
    const maxW = scW - (isDark ? 36 : (c > 0 ? 34 : 18));

    ctx.save();
    ctx.beginPath();
    ctx.arc(tx + 4.5, cy + 26, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = pCol;
    ctx.fill();

    ctx.font = `700 ${nPl >= 4 ? 15.5 : 17}px "Space Grotesk", "Manrope", sans-serif`;
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    const nm = canvasTruncateText(ctx, p.name, maxW - 36);
    ctx.fillText(nm, tx + 15, cy + 31);
    if (p.isWinner) {
      const nw = ctx.measureText(nm).width;
      canvasDrawRoundedStar(ctx, tx + 15 + nw + 12, canvasGetTextVisualMidY(ctx, cy + 31, 'H', -5.5), 12, '#FBBF24');
    }

    const scoreFont = scoreRows === 1 ? (nPl >= 4 ? 40 : 48) : 34;
    ctx.font = `800 ${scoreFont}px "Space Grotesk", "IBM Plex Mono", sans-serif`;
    ctx.fillStyle = p.isWinner ? '#FDE68A' : '#FFFFFF';
    const totStr = String(p.total);
    const numY = cy + (scoreRows === 1 ? 82 : 68);
    ctx.fillText(totStr, tx, numY);
    const tw = ctx.measureText(totStr).width;

    ctx.font = '600 14px "IBM Plex Mono", monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.44)';
    ctx.fillText('pts', tx + tw + 6, numY - 2);

    const diff = (Number(p.total) || 0) - (Number(winTotal) || 0);
    const diffStr = p.isWinner ? 'Ganador' : (diff !== 0 ? (diff > 0 ? `+${diff}` : `−${Math.abs(diff)}`) : '');
    const subParts = [p.subStat, diffStr].filter(Boolean).join(' · ');
    if (subParts) {
      ctx.font = '600 13px "IBM Plex Mono", monospace';
      ctx.fillStyle = 'rgba(255,255,255,0.48)';
      ctx.fillText(canvasTruncateText(ctx, subParts, maxW), tx, cy + scoreRowH - 10);
    }
    ctx.restore();
  });

  if (!isDark && hasSpark) {
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(padX, sparkY - 12, innerW, 1);
  }

  // 2D. Curva de evolución integrada en oscuro con valores finales al lado de cada nodo
  if (hasSpark) {
    const spX = padX;
    const spW = innerW;
    const spH = sparkH;

    if (isDark) {
      canvasRoundRect(ctx, spX, sparkY, spW, spH, 14);
      ctx.fillStyle = '#0D1317';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.085)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    const R = rows.length;
    const gL = spX + (isDark ? 26 : 12);
    const gR = spX + spW - 68; // espacio reservado para etiquetas finales (240, 200, 160)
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
    ctx.strokeStyle = 'rgba(255,255,255,0.07)';
    ctx.lineWidth = 1;
    [0.25, 0.5, 0.75].forEach((f) => {
      const gy = gT + gH * f;
      ctx.beginPath();
      ctx.moveTo(gL, gy);
      ctx.lineTo(gR, gy);
      ctx.stroke();
    });

    if (minV < 0) {
      const zy = yAt(0);
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(gL, zy);
      ctx.lineTo(gR, zy);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (targetLine && targetLine > 0 && targetLine >= lo && targetLine <= hi) {
      const ty = yAt(targetLine);
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = 'rgba(251,191,36,0.36)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(gL, ty);
      ctx.lineTo(gR, ty);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '700 11.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = 'rgba(252,211,77,0.72)';
      ctx.fillText(`META ${targetLine}`, gL, ty - 6 < sparkY + 14 ? ty + 14 : ty - 6);
    }

    const turnStep = turnIdx >= 0 && turnIdx < R ? turnIdx + 1 : -1;
    const turnX = turnStep > 0 ? xAt(turnStep) : 0;
    const turnY = turnStep > 0 && series[0] ? yAt(series[0].vals[turnStep]) : 0;
    if (turnStep > 0) {
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(192,132,252,0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(turnX, gT - 4);
      ctx.lineTo(turnX, gB + 4);
      ctx.stroke();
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
        ctx.beginPath();
        canvasTraceMonotoneCurve(ctx, pts);
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = 0.26;
        ctx.lineWidth = 9;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.beginPath();
      canvasTraceMonotoneCurve(ctx, pts);
      ctx.strokeStyle = s.color;
      ctx.globalAlpha = s.isWinner ? 1 : 0.78;
      ctx.lineWidth = s.isWinner ? 3.6 : 2.3;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();

      const last = pts[pts.length - 1];
      ctx.beginPath();
      ctx.arc(last[0], last[1], s.isWinner ? 5.6 : 4, 0, Math.PI * 2);
      ctx.fillStyle = s.color;
      ctx.fill();
      ctx.strokeStyle = '#0D1114';
      ctx.lineWidth = 2;
      ctx.stroke();

      endLabelPos.push({ y: last[1], x: last[0] + 12, text: String(s.p.total), color: s.color, isWinner: s.isWinner });
    });

    // Evitar solape vertical en las etiquetas finales
    endLabelPos.sort((a, b) => a.y - b.y);
    for (let i = 1; i < endLabelPos.length; i++) {
      if (endLabelPos[i].y - endLabelPos[i - 1].y < 16) {
        endLabelPos[i].y = endLabelPos[i - 1].y + 16;
      }
    }
    endLabelPos.forEach((lb) => {
      ctx.font = `700 ${lb.isWinner ? 15 : 13}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = lb.color;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(lb.text, lb.x, lb.y);
    });

    if (turnStep > 0) {
      ctx.beginPath();
      ctx.arc(turnX, turnY, 11, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(192,132,252,0.24)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(turnX, turnY, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#C084FC';
      ctx.fill();
      ctx.strokeStyle = '#0D1114';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Eje X (en partidas cortas ≤ 6 rondas muestra todas las rondas sin saltarse ninguna)
    const axisY = sparkY + spH - 10;
    ctx.font = '700 12.5px "IBM Plex Mono", monospace';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.textAlign = 'left';
    ctx.fillText('0', gL, axisY);
    if (R <= 6) {
      for (let st = 1; st <= R; st++) {
        ctx.fillStyle = (turnStep === st) ? '#C084FC' : 'rgba(255,255,255,0.42)';
        ctx.textAlign = st === R ? 'right' : 'center';
        ctx.fillText(rows[st - 1].label, st === R ? gR : xAt(st), axisY);
      }
    } else {
      ctx.textAlign = 'center';
      ctx.fillText(rows[0].label, xAt(1), axisY);
      const midStep = Math.round(R / 2);
      if (Math.abs(midStep - turnStep) >= 2 && midStep > 1 && midStep < R) {
        ctx.fillText(rows[midStep - 1].label, xAt(midStep), axisY);
      }
      if (turnStep > 1 && turnStep < R) {
        ctx.fillStyle = '#C084FC';
        ctx.fillText(rows[turnIdx].label, turnX, axisY);
      }
      ctx.fillStyle = turnStep === R ? '#C084FC' : 'rgba(255,255,255,0.42)';
      ctx.textAlign = 'right';
      ctx.fillText(rows[R - 1].label, gR, axisY);
    }
    ctx.restore();
  }

  // 3) Tabla estilo Box Score editorial (sin cajas redondeadas en Claro)
  const secLabel = isRounds
    ? (isCum ? 'CUADRO ACUMULADO · ★ LÍDER · SUBTEXTO = RONDA' : `CUADRO DE RONDAS${roundModel.legend ? ` · ${roundModel.legend.toUpperCase()}` : ''}`)
    : 'DESGLOSE POR CATEGORÍA · MEJOR MARCA EN VERDE';
  ctx.save();
  ctx.font = '700 12px "IBM Plex Mono", monospace';
  ctx.fillStyle = inkMuted;
  canvasDrawTextWithStars(ctx, canvasTruncateText(ctx, secLabel, innerW), padX, bodyTop + 12, {
    align: 'left',
    starSize: 10,
    starColor: isDark ? '#FBBF24' : '#D97706',
    sample: 'L',
    yOffset: -1.2,
  });
  ctx.restore();

  if (rows.length > 0) {
    if (isDark) {
      canvasRoundRect(ctx, padX, tableTop, innerW, tableH, 14);
      ctx.fillStyle = '#0D1317';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.09)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    const leftColW = !isRounds ? 260 : (hasTags ? 150 : 114);
    const plColW = (innerW - leftColW) / nPl;
    const winColTint = isDark ? 'rgba(192,132,252,0.04)' : 'rgba(20,23,22,0.032)';

    // Regla superior de tabla
    ctx.fillStyle = ruleStrong;
    ctx.fillRect(padX, tableTop, innerW, isDark ? 1 : 2);
    if (isDark) {
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.fillRect(padX, tableTop, innerW, theadH);
    }

    // Cabecera de columnas
    ctx.save();
    ctx.font = '700 13px "IBM Plex Mono", monospace';
    ctx.fillStyle = inkMuted;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(isRounds ? 'RONDA' : 'CATEGORÍA', padX + 14, tableTop + theadH / 2);

    players.forEach((p, idx) => {
      const colX = padX + leftColW + idx * plColW;
      const colCx = colX + plColW / 2;
      const pCol = isDark ? (typeof getPlayerColorOnDark === 'function' ? getPlayerColorOnDark(p.name) : p.color) : p.color;
      if (p.isWinner) {
        ctx.fillStyle = isDark ? 'rgba(192,132,252,0.08)' : 'rgba(20,23,22,0.04)';
        ctx.fillRect(colX, tableTop, plColW, theadH);
      }
      ctx.font = `800 ${nPl >= 5 ? 14 : 15.5}px "IBM Plex Mono", monospace`;
      const dispName = canvasTruncateText(ctx, p.name.toUpperCase(), plColW - 30);
      const nw = ctx.measureText(dispName).width;
      const sx = colCx - (14 + nw) / 2;
      ctx.beginPath();
      ctx.arc(sx + 4, tableTop + theadH / 2, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = pCol;
      ctx.fill();
      ctx.fillStyle = p.isWinner ? inkStrong : inkMuted;
      ctx.textAlign = 'left';
      ctx.fillText(dispName, sx + 14, tableTop + theadH / 2);
    });
    ctx.restore();

    ctx.fillStyle = ruleStrong;
    ctx.fillRect(padX, tableTop + theadH - 1.5, innerW, 1.5);

    // Filas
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
        ctx.fillStyle = isDark ? 'rgba(192,132,252,0.12)' : 'rgba(126,34,206,0.065)';
        ctx.fillRect(padX, ry, leftColW, rowH);
        ctx.fillStyle = isDark ? '#C084FC' : '#7E22CE';
        ctx.fillRect(padX, ry, 5, rowH);
      }

      ctx.save();
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      if (isRounds) {
        ctx.font = '800 17px "IBM Plex Mono", monospace';
        ctx.fillStyle = isTurning ? (isDark ? '#E9D5FF' : '#581C87') : inkBody;
        ctx.fillText(row.label, padX + 14, rMidY);
        if (row.tag) {
          const lx = padX + 14 + ctx.measureText(row.label).width + 8;
          ctx.font = '800 12px "IBM Plex Mono", monospace';
          ctx.fillStyle = row.tagTone === 'emerald' ? emText : (row.tagTone === 'coral' ? rsText : inkMuted);
          ctx.fillText(row.tag, lx, rMidY);
        }
      } else {
        ctx.font = '700 18px "Manrope", sans-serif';
        ctx.fillStyle = inkBody;
        ctx.fillText(canvasTruncateText(ctx, row.label, leftColW - 24), padX + 14, rMidY);
      }
      ctx.restore();

      if (isRounds) {
        row.cells.forEach((c, cIdx) => {
          const cellX = padX + leftColW + cIdx * plColW;
          const cellCx = cellX + plColW / 2;
          const isComebackCell = isTurning && cIdx === turnHeroIdx;
          const isWinCol = Boolean(players[cIdx]?.isWinner);

          if (isComebackCell) {
            ctx.fillStyle = isDark ? 'rgba(192,132,252,0.20)' : 'rgba(147,51,234,0.11)';
            ctx.fillRect(cellX, ry, plColW, rowH);
          } else if (isCum && c.isCumLeader) {
            ctx.fillStyle = isDark ? 'rgba(251,191,36,0.09)' : 'rgba(245,158,11,0.075)';
            ctx.fillRect(cellX, ry, plColW, rowH);
          } else if (isWinCol) {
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
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(mainText, cellCx, mainY);
          const mainW = ctx.measureText(mainText).width;

          if (isCum && c.isCumLeader) {
            const starCol = isComebackCell ? (isDark ? '#C084FC' : '#7E22CE') : (isDark ? '#FBBF24' : '#D97706');
            const numMidY = canvasGetTextVisualMidY(ctx, mainY, mainText || '0', 0);
            canvasDrawRoundedStar(ctx, cellCx + mainW / 2 + 9, numMidY, 11, starCol);
          } else if (!isCum && (c.badge === 'caller-win' || c.badge === 'caller-loss')) {
            const bx = cellCx + mainW / 2 + 14;
            const by = mainY;
            const isWinB = c.badge === 'caller-win';
            ctx.beginPath();
            ctx.arc(bx, by, 9.5, 0, Math.PI * 2);
            ctx.fillStyle = isWinB
              ? (isDark ? 'rgba(16,185,129,0.22)' : 'rgba(4,120,87,0.13)')
              : (isDark ? 'rgba(244,63,94,0.22)' : 'rgba(190,18,60,0.12)');
            ctx.fill();
            ctx.font = '900 11.5px "Manrope", sans-serif';
            ctx.fillStyle = isWinB ? emText : rsText;
            ctx.textAlign = 'center';
            ctx.fillText(isWinB ? '✓' : '✕', bx, by + 0.5);
          }

          if (hasSub) {
            ctx.font = `700 ${subFontSz}px "IBM Plex Mono", monospace`;
            if (isCum) {
              ctx.fillStyle = (c.tone === 'pos-soft' || c.tone === 'pos-txt') ? emText : ((c.tone === 'neg-soft' || c.tone === 'neg-txt') ? rsText : inkMuted);
              ctx.textAlign = 'center';
              ctx.fillText(c.deltaText, cellCx, subY);
            } else if (c.subBonus) {
              const basePart = `${c.subText} `;
              const wBase = ctx.measureText(basePart).width;
              const wBon = ctx.measureText(c.subBonus).width;
              const sx = cellCx - (wBase + wBon) / 2;
              ctx.textAlign = 'left';
              ctx.fillStyle = inkMuted;
              ctx.fillText(basePart, sx, subY);
              ctx.fillStyle = gdText;
              ctx.fillText(c.subBonus, sx + wBase, subY);
            } else {
              ctx.fillStyle = inkMuted;
              ctx.textAlign = 'center';
              ctx.fillText(c.subText, cellCx, subY);
            }
          }
          ctx.restore();
        });
      } else {
        row.vals.forEach((v, cIdx) => {
          const cellX = padX + leftColW + cIdx * plColW;
          const cellCx = cellX + plColW / 2;
          const isBest = row.hasSpread && v === row.maxV && row.maxV > 0;
          const isWinCol = Boolean(players[cIdx]?.isWinner);
          if (isWinCol) {
            ctx.fillStyle = winColTint;
            ctx.fillRect(cellX, ry, plColW, rowH);
          }
          ctx.save();
          ctx.font = `800 ${valFontSz}px "IBM Plex Mono", monospace`;
          ctx.fillStyle = v < 0 ? rsText : (isBest ? emText : (v === 0 ? inkDim : inkStrong));
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(v < 0 ? `−${Math.abs(v)}` : String(v), cellCx, rMidY);
          ctx.restore();
        });
      }

      if (rIdx < rows.length - 1) {
        const nextSum = Boolean(rows[rIdx + 1]?.isSummaryRow);
        if (nextSum) {
          ctx.save();
          ctx.strokeStyle = isDark ? 'rgba(251,191,36,0.34)' : 'rgba(180,83,9,0.36)';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([6, 5]);
          ctx.beginPath();
          ctx.moveTo(padX, ry + rowH - 0.5);
          ctx.lineTo(padX + innerW, ry + rowH - 0.5);
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.fillStyle = ruleLight;
          ctx.fillRect(padX, ry + rowH - 1, innerW, 1);
        }
      }
    });

    // Fila TOTAL
    const footY = tableTop + theadH + rows.length * rowH;
    ctx.fillStyle = ruleStrong;
    ctx.fillRect(padX, footY, innerW, 2);
    if (isDark) {
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.fillRect(padX, footY + 2, innerW, tfootH - 2);
    }

    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.font = '800 14.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = inkMuted;
    ctx.textAlign = 'left';
    ctx.fillText('TOTAL', padX + 14, footY + tfootH / 2);

    players.forEach((p, idx) => {
      const colX = padX + leftColW + idx * plColW;
      const colCx = colX + plColW / 2;
      if (p.isWinner) {
        ctx.fillStyle = isDark ? 'rgba(52,211,153,0.08)' : 'rgba(20,23,22,0.045)';
        ctx.fillRect(colX, footY + 2, plColW, tfootH - 4);
      }
      ctx.font = `800 ${nPl >= 6 ? 22 : 26}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = p.isWinner ? emText : inkStrong;
      ctx.textAlign = 'center';
      ctx.fillText(String(p.total), colCx, footY + tfootH / 2);
    });
    ctx.restore();

    ctx.fillStyle = ruleStrong;
    ctx.fillRect(padX, footY + tfootH - 2, innerW, 2);
  } else {
    ctx.fillStyle = ruleStrong;
    ctx.fillRect(padX, tableTop, innerW, isDark ? 1 : 2);
    ctx.save();
    ctx.font = '600 18px "Manrope", sans-serif';
    ctx.fillStyle = inkMuted;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Partida finalizada sin rondas puntuadas.', padX + innerW / 2, tableTop + tableH / 2);
    ctx.restore();
    ctx.fillStyle = ruleStrong;
    ctx.fillRect(padX, tableTop + tableH - 2, innerW, isDark ? 1 : 2);
  }

  // 4) Pie limpio (solo leyenda discreta a la izquierda + emblema meeple dorado a la derecha)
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

  const [iconWhite, iconTinted] = await Promise.all([
    loadGameIconImage(g.icon, '#FFFFFF', 512),
    loadGameIconImage(g.icon, g.color || '#12241E', 512),
    ensureShareFontsReady(),
  ]);

  const safeName = slugifyShareFilename(m.gameName, 'desglose');

  const renderPreview = () => {
    const canvas = buildBreakdownCardCanvas(m, {
      viewMode,
      iconImg: theme === 'light' ? iconTinted : iconWhite,
      iconWhiteImg: iconWhite,
      theme,
      style,
    });
    if (!canvas) {
      showToast('No se pudo generar el desglose PNG', 'danger');
      return;
    }
    const previewUrl = canvas.toDataURL('image/png');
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
          ${renderShareStyleToggleHtml(style)}
          ${renderShareThemeToggleHtml(theme)}
        </div>
        ${modeSwitchHtml ? `<div class="flex justify-center">${modeSwitchHtml}</div>` : ''}
        <div class="share-png-frame ${theme === 'light' ? 'is-light' : ''}">
          <img src="${previewUrl}" alt="Desglose de ${esc(m.gameName)}" class="w-full h-auto block" />
        </div>
        <p class="text-[11px] text-center text-inkMuted dark:text-white/55">Alta resolución (2160px) · desglose completo en una sola imagen.</p>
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
