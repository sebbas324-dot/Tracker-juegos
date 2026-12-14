// Ludoteca v2.1 — Módulo Lazy: Tarjetas PNG Flagship (Claro/Oscuro, Notas S+–F por Partida y Recuento del Día)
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

function canvasDrawBrandHex(ctx, cx, cy, r, isLight = false) {
  ctx.save();
  const box = r * 2.1;
  canvasRoundRect(ctx, cx - box / 2, cy - box / 2, box, box, box * 0.30);
  ctx.fillStyle = isLight ? '#12241E' : 'rgba(13, 22, 19, 0.92)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = isLight ? 'rgba(217, 119, 6, 0.55)' : 'rgba(253, 224, 71, 0.44)';
  ctx.stroke();

  if (typeof Path2D !== 'undefined' && typeof BRAND_MEEPLE_PATH === 'string') {
    const sc = (box * 0.72) / 36;
    ctx.translate(cx - 18 * sc, cy - 18 * sc);
    ctx.scale(sc, sc);
    const grad = ctx.createLinearGradient(5, 3, 31, 34);
    grad.addColorStop(0, '#FFFDF6');
    grad.addColorStop(0.46, '#F9E5B4');
    grad.addColorStop(1, '#CE861B');
    ctx.fillStyle = grad;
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
    const pm = String(match.meta?.playMode || match.extraLabel || '').toLowerCase();
    const lvl = Number(match.meta?.level) || 0;
    const isHard = won && (/rojo|negro|6 epidemias|difícil|experto/i.test(pm) || lvl >= 8);
    const teamGrade = won ? (isHard ? 'S' : 'A') : 'F';
    players.forEach((p) => {
      const k = normName(p.name);
      if (k) byKey[k] = { grade: teamGrade, marginTxt: won ? 'Equipo ✓' : 'Derrota', barPct: won ? 1 : 0.25 };
    });
    return {
      byKey,
      teamGrade,
      verdict: won ? (isHard ? 'HAZANA EN EQUIPO' : 'MISION SUPERADA') : 'DERROTA EN EQUIPO',
      verdictTone: won ? 'emerald' : 'rose',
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

    // Para barra visual proporcional en [0.08, 1.0]
    const span = Math.max(1, Math.abs(best - worst));

    numericPlayers.forEach((item) => {
      const { p, k, score } = item;
      if (!k) return;
      const isLast = N >= 3 && score === worst && !p.winner;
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
        barPct = 1;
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

        if (!lowestWins && score < 0) {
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
        } else {
          const minRef = Math.min(0, worst);
          const denom = Math.max(1, best - minRef);
          barPct = Math.max(0.08, Math.min(0.96, (score - minRef) / denom));
        }
      }

      byKey[k] = { grade, marginTxt, barPct };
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

function loadGameIconImage(iconName, colorHex = '#FFFFFF', size = 280) {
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
function buildMatchCardCanvas(match, iconImg = null, theme = 'dark') {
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

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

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
  const subLine = match.extraLabel || g.tagline || 'Diario de Ludoteca';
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
    const cgW = canvasMeasureMatchGradeWidth(ctx, perf.teamGrade, 46);
    canvasDrawMatchGradePill(ctx, W - 134 - cgW, winBoxY + 39, perf.teamGrade, 46, pal.isLight);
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

    // Barra visual proporcional al rendimiento de esta partida
    const barW = 330;
    const barY = curY + 62;
    canvasRoundRect(ctx, nameX, barY, barW, 9, 5);
    ctx.fillStyle = pal.barTrack;
    ctx.fill();
    const fillW = Math.max(18, Math.round(barW * Math.max(0.06, Math.min(1, pPerf.barPct))));
    canvasRoundRect(ctx, nameX, barY, fillW, 9, 5);
    ctx.fillStyle = prof.color;
    ctx.fill();

    // Zona derecha: [ Puntos ] [ Margen real ] [ Nota S+..F ]
    let rightCursor = W - 92;

    // 1) Nota de partida (S+, S, A, B, C, D, F)
    const gradeW = canvasMeasureMatchGradeWidth(ctx, pPerf.grade, 42);
    canvasDrawMatchGradePill(ctx, rightCursor - gradeW, curY + (rowH - 42) / 2, pPerf.grade, 42, pal.isLight);
    rightCursor -= (gradeW + 16);

    // 2) Margen real respecto al líder (o estado de mesa)
    if (pPerf.marginTxt) {
      ctx.save();
      ctx.font = '700 19px "IBM Plex Mono", "Manrope", monospace';
      const mW = Math.max(76, Math.ceil(ctx.measureText(pPerf.marginTxt).width) + 24);
      canvasRoundRect(ctx, rightCursor - mW, curY + (rowH - 38) / 2, mW, 38, 11);
      if (p.winner) {
        ctx.fillStyle = pal.emeraldBg;
        ctx.fill();
        ctx.fillStyle = pal.emeraldText;
      } else if (pPerf.grade === 'F') {
        ctx.fillStyle = pal.roseBg;
        ctx.fill();
        ctx.fillStyle = pal.roseText;
      } else {
        ctx.fillStyle = pal.chipBg;
        ctx.fill();
        ctx.fillStyle = pal.chipText;
      }
      ctx.textAlign = 'center';
      ctx.fillText(pPerf.marginTxt, rightCursor - mW / 2, curY + rowH / 2 + 7);
      ctx.restore();
      rightCursor -= (mW + 18);
    }

    // 3) Puntuación real de la partida
    const hasScore = p.score !== null && p.score !== undefined && p.score !== '';
    if (hasScore) {
      ctx.textAlign = 'right';
      ctx.font = '800 32px "Space Grotesk", sans-serif';
      ctx.fillStyle = p.winner ? pal.emeraldText : pal.inkStrong;
      ctx.fillText(`${p.score} pts`, rightCursor, curY + rowH / 2 + 11);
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
// 2. RECUENTO DEL DÍA / VELADA (PNG) — TODAS LAS PARTIDAS DE LA JORNADA
// =========================================================================
function buildDayLogCardCanvas(sessionData, iconMap = {}, theme = 'dark') {
  const pal = getShareThemePalette(theme);
  const matches = (sessionData.matches || []).slice(0, 16);
  const W = 1080;
  const innerW = W - 128; // 952
  const useTwoCol = matches.length >= 5;
  const colGap = 18;
  const colW = (innerW - colGap) / 2; // 467

  const getSingleColHeight = (m) => {
    const isCoop = getMatchScoringType(m) === 'coop';
    if (isCoop) return 156;
    const pCount = Math.min(6, (m.players || []).length);
    return 104 + Math.max(1, pCount) * 52 + 16;
  };

  const getCompactColHeight = (m) => {
    const isCoop = getMatchScoringType(m) === 'coop';
    if (isCoop) return 140;
    const pCount = Math.min(4, (m.players || []).length);
    return 86 + Math.max(1, pCount) * 40 + 14;
  };

  // Construye filas adaptativas: 1 col (1-4 partidas) o 2 cols (5+ partidas, con span-2 en mesas grandes 5+ jug. o impar final)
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
        // Última tarjeta impar o siguiente es mesa grande -> ancho completo elegante
        layoutRows.push({
          type: 'single',
          items: [{ m: mA, idx: i, x: 64, w: innerW }],
          h: getSingleColHeight(mA),
        });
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

  const rowGap = useTwoCol ? 16 : 20;
  const totalCardsH = layoutRows.reduce((sum, r) => sum + r.h + rowGap, 0);
  const dayContentBottom = 296 + totalCardsH + 4 + 112;
  const H = dayContentBottom + 124;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  drawCanvasBackground(ctx, W, H, pal, '#10B981', '#D97706');

  // Cabecera editorial de la jornada
  ctx.save();
  canvasRoundRect(ctx, 64, 66, innerW, 204, 32);
  const hdrGrad = ctx.createLinearGradient(64, 66, W - 64, 270);
  hdrGrad.addColorStop(0, pal.heroTop);
  hdrGrad.addColorStop(1, pal.heroBot);
  ctx.fillStyle = hdrGrad;
  ctx.fill();
  ctx.clip();
  const rail = ctx.createLinearGradient(64, 66, W - 64, 66);
  rail.addColorStop(0, '#10B981');
  rail.addColorStop(1, '#FBBF24');
  ctx.fillStyle = rail;
  ctx.fillRect(64, 66, innerW, 10);
  ctx.restore();

  canvasRoundRect(ctx, 64, 66, innerW, 204, 32);
  ctx.strokeStyle = pal.heroStroke;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.font = '800 19px "IBM Plex Mono", "Space Grotesk", monospace';
  ctx.fillStyle = pal.goldText;
  ctx.fillText(sessionData.kind === 'velada' ? 'RECUENTO DE LA VELADA' : 'RECUENTO DEL DÍA', 104, 118);

  ctx.font = '800 50px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = pal.inkStrong;
  ctx.fillText(canvasTruncateText(ctx, sessionData.title, W - 210), 104, 180);

  const statPills = [
    `${sessionData.totalPlays} ${sessionData.totalPlays === 1 ? 'partida' : 'partidas'}`,
    sessionData.durLabel && sessionData.durLabel !== '—' ? sessionData.durLabel : null,
    `${sessionData.uniqueGamesCount} ${sessionData.uniqueGamesCount === 1 ? 'juego' : 'juegos'}`,
  ].filter(Boolean);
  let px = 104;
  statPills.forEach((txt) => {
    ctx.font = '700 19px "IBM Plex Mono", monospace';
    const pw = Math.ceil(ctx.measureText(txt).width) + 28;
    canvasRoundRect(ctx, px, 206, pw, 36, 11);
    ctx.fillStyle = pal.chipBg;
    ctx.fill();
    ctx.strokeStyle = pal.chipStroke;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = pal.inkBody;
    ctx.fillText(txt, px + 14, 230);
    px += pw + 12;
  });

  // Renderizado de tarjeta individual (1 columna completa)
  const drawFullCard = (m, idx, x, y, w, h) => {
    const g = getGameById(m.gameId);
    const isCoop = getMatchScoringType(m) === 'coop';
    const perf = computeMatchPerformanceGrades(m);
    const players = (m.players || []).slice(0, 6);

    canvasRoundRect(ctx, x, y, w, h, 26);
    ctx.fillStyle = pal.cardBg;
    ctx.fill();
    ctx.strokeStyle = pal.cardStroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    canvasRoundRect(ctx, x, y + 18, 7, h - 36, 4);
    ctx.fillStyle = g.color || '#10B981';
    ctx.fill();

    const icoImg = iconMap[g.icon] || null;
    canvasRoundRect(ctx, x + 30, y + 22, 58, 58, 16);
    ctx.fillStyle = (g.color || '#10B981') + (pal.isLight ? '1E' : '30');
    ctx.fill();
    ctx.strokeStyle = (g.color || '#10B981') + (pal.isLight ? '42' : '58');
    ctx.lineWidth = 1.5;
    ctx.stroke();
    if (icoImg) ctx.drawImage(icoImg, x + 42, y + 34, 34, 34);

    ctx.font = '800 30px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = pal.inkStrong;
    ctx.fillText(canvasTruncateText(ctx, m.gameName, 530), x + 106, y + 50);

    const subBits = [];
    if (m.duration) subBits.push(`${m.duration}m`);
    if (m.extraLabel) {
      const cleanedExtra = String(m.extraLabel).split(/\s*·\s*/).filter((pt) => !isCoop || !/^(superado|derrota)$/i.test(pt.trim())).join(' · ');
      if (cleanedExtra) subBits.push(cleanedExtra);
    }
    ctx.font = '600 18px "IBM Plex Mono", "Manrope", monospace';
    ctx.fillStyle = pal.inkMuted;
    ctx.fillText(canvasTruncateText(ctx, subBits.join(' · ') || `Partida #${idx + 1}`, 520), x + 106, y + 78);

    if (perf.verdict && perf.verdict !== 'PARTIDA EN MESA' && !isCoop) {
      ctx.font = '800 15px "IBM Plex Mono", monospace';
      const vw = Math.ceil(ctx.measureText(perf.verdict).width) + 24;
      canvasRoundRect(ctx, x + w - 28 - vw, y + 31, vw, 30, 9);
      ctx.fillStyle = perf.verdictTone === 'rose' ? pal.roseBg : (perf.verdictTone === 'emerald' ? pal.emeraldBg : pal.winBoxBg);
      ctx.fill();
      ctx.fillStyle = perf.verdictTone === 'rose' ? pal.roseText : (perf.verdictTone === 'emerald' ? pal.emeraldText : pal.goldText);
      ctx.textAlign = 'center';
      ctx.fillText(perf.verdict, x + w - 28 - vw / 2, y + 51);
      ctx.textAlign = 'left';
    }

    ctx.fillStyle = pal.cardStroke;
    ctx.fillRect(x + 30, y + 94, w - 60, 1.2);

    if (isCoop) {
      const won = Boolean(m.meta?.coopWon);
      const pillTxt = won ? '✓ Superado' : '✕ Derrota';
      ctx.font = '800 20px "Space Grotesk", sans-serif';
      const pw = Math.ceil(ctx.measureText(pillTxt).width) + 28;
      canvasRoundRect(ctx, x + 30, y + 106, pw, 36, 11);
      ctx.fillStyle = won ? pal.emeraldBg : pal.roseBg;
      ctx.fill();
      ctx.fillStyle = won ? pal.emeraldText : pal.roseText;
      ctx.fillText(pillTxt, x + 44, y + 131);

      let cx = x + 30 + pw + 20;
      const maxCoopX = x + w - 104;
      players.forEach((pl) => {
        const prof = getPlayerProfile(pl.name);
        ctx.font = '700 22px "Manrope", sans-serif';
        const nw = Math.ceil(ctx.measureText(pl.name).width);
        if (cx + nw + 26 > maxCoopX) return;
        ctx.beginPath();
        ctx.arc(cx + 8, y + 124, 7, 0, Math.PI * 2);
        ctx.fillStyle = prof.color;
        ctx.fill();
        ctx.fillStyle = pal.inkBody;
        ctx.fillText(pl.name, cx + 22, y + 132);
        cx += nw + 42;
      });

      const cgW = canvasMeasureMatchGradeWidth(ctx, perf.teamGrade, 34);
      canvasDrawMatchGradePill(ctx, x + w - 28 - cgW, y + 107, perf.teamGrade, 34, pal.isLight);
    } else {
      let py = y + 106;
      players.forEach((pl, pIdx) => {
        const prof = getPlayerProfile(pl.name);
        const pPerf = perf.byKey[normName(pl.name)] || { grade: 'B' };

        if (pl.winner) {
          canvasRoundRect(ctx, x + 26, py - 4, w - 52, 44, 12);
          ctx.fillStyle = pal.winBoxBg;
          ctx.fill();
        }

        ctx.font = '700 18px "IBM Plex Mono", monospace';
        ctx.fillStyle = pl.winner ? pal.goldText : pal.inkDim;
        ctx.fillText(pl.winner ? '#1' : `#${pl.rank || (pIdx + 1)}`, x + 40, py + 24);

        ctx.beginPath();
        ctx.arc(x + 90, py + 18, 7.5, 0, Math.PI * 2);
        ctx.fillStyle = prof.color;
        ctx.fill();

        const nmX = x + 112;
        ctx.font = pl.winner ? '800 24px "Space Grotesk", "Manrope", sans-serif' : '600 23px "Manrope", sans-serif';
        ctx.fillStyle = pl.winner ? pal.inkStrong : pal.inkBody;
        const pName = canvasTruncateText(ctx, pl.tag ? `${pl.name} · ${pl.tag}` : pl.name, 420);
        ctx.fillText(pName, nmX, py + 26);
        if (pl.winner) {
          canvasDrawCrown(ctx, nmX + ctx.measureText(pName).width + 10, py + 4, 21, pal.crownColor);
        }

        let rx = x + w - 36;
        const gw = canvasMeasureMatchGradeWidth(ctx, pPerf.grade, 32);
        canvasDrawMatchGradePill(ctx, rx - gw, py + 2, pPerf.grade, 32, pal.isLight);
        rx -= (gw + 18);

        const hasSc = pl.score !== null && pl.score !== undefined && pl.score !== '';
        if (hasSc) {
          ctx.textAlign = 'right';
          ctx.font = pl.winner ? '800 26px "Space Grotesk", sans-serif' : '700 24px "Space Grotesk", sans-serif';
          ctx.fillStyle = pl.winner ? pal.emeraldText : pal.inkBody;
          ctx.fillText(`${pl.score}`, rx, py + 26);
          ctx.textAlign = 'left';
        }
        py += 52;
      });
    }
  };

  // Renderizado de tarjeta compacta (2 columnas para días con 5+ partidas)
  const drawCompactCard = (m, idx, x, y, w, h) => {
    const g = getGameById(m.gameId);
    const isCoop = getMatchScoringType(m) === 'coop';
    const perf = computeMatchPerformanceGrades(m);
    const players = (m.players || []).slice(0, 4);

    canvasRoundRect(ctx, x, y, w, h, 22);
    ctx.fillStyle = pal.cardBg;
    ctx.fill();
    ctx.strokeStyle = pal.cardStroke;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    canvasRoundRect(ctx, x, y + 16, 6, h - 32, 3);
    ctx.fillStyle = g.color || '#10B981';
    ctx.fill();

    const icoImg = iconMap[g.icon] || null;
    canvasRoundRect(ctx, x + 20, y + 16, 44, 44, 13);
    ctx.fillStyle = (g.color || '#10B981') + (pal.isLight ? '1E' : '30');
    ctx.fill();
    ctx.strokeStyle = (g.color || '#10B981') + (pal.isLight ? '40' : '56');
    ctx.lineWidth = 1.3;
    ctx.stroke();
    if (icoImg) ctx.drawImage(icoImg, x + 29, y + 25, 26, 26);

    ctx.font = '800 23px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = pal.inkStrong;
    ctx.fillText(canvasTruncateText(ctx, m.gameName, w - 94), x + 76, y + 38);

    const subBits = [];
    if (m.duration) subBits.push(`${m.duration}m`);
    if (m.extraLabel) {
      const cleanedExtra = String(m.extraLabel).split(/\s*·\s*/).filter((pt) => !isCoop || !/^(superado|derrota)$/i.test(pt.trim())).join(' · ');
      if (cleanedExtra) subBits.push(cleanedExtra);
    }
    ctx.font = '600 14.5px "IBM Plex Mono", "Manrope", monospace';
    ctx.fillStyle = pal.inkMuted;
    ctx.fillText(canvasTruncateText(ctx, subBits.join(' · ') || `Partida #${idx + 1}`, w - 94), x + 76, y + 60);

    ctx.fillStyle = pal.cardStroke;
    ctx.fillRect(x + 20, y + 74, w - 40, 1);

    if (isCoop) {
      const won = Boolean(m.meta?.coopWon);
      const pillTxt = won ? '✓ Superado' : '✕ Derrota';
      ctx.font = '800 16px "Space Grotesk", sans-serif';
      const pw = Math.ceil(ctx.measureText(pillTxt).width) + 22;
      canvasRoundRect(ctx, x + 20, y + 88, pw, 32, 9);
      ctx.fillStyle = won ? pal.emeraldBg : pal.roseBg;
      ctx.fill();
      ctx.fillStyle = won ? pal.emeraldText : pal.roseText;
      ctx.fillText(pillTxt, x + 31, y + 109);

      const namesStr = players.map((p) => p.name).join(' · ');
      ctx.font = '600 16.5px "Manrope", sans-serif';
      ctx.fillStyle = pal.inkBody;
      const cgW = canvasMeasureMatchGradeWidth(ctx, perf.teamGrade, 28);
      ctx.fillText(canvasTruncateText(ctx, namesStr, w - 62 - pw - cgW), x + 28 + pw, y + 110);
      canvasDrawMatchGradePill(ctx, x + w - 20 - cgW, y + 90, perf.teamGrade, 28, pal.isLight);
    } else {
      let py = y + 86;
      players.forEach((pl, pIdx) => {
        const prof = getPlayerProfile(pl.name);
        const pPerf = perf.byKey[normName(pl.name)] || { grade: 'B' };

        if (pl.winner) {
          canvasRoundRect(ctx, x + 16, py - 2, w - 32, 34, 10);
          ctx.fillStyle = pal.winBoxBg;
          ctx.fill();
        }

        ctx.font = '700 15px "IBM Plex Mono", monospace';
        ctx.fillStyle = pl.winner ? pal.goldText : pal.inkDim;
        ctx.fillText(pl.winner ? '#1' : `#${pl.rank || (pIdx + 1)}`, x + 25, py + 20);

        ctx.beginPath();
        ctx.arc(x + 62, py + 15, 6, 0, Math.PI * 2);
        ctx.fillStyle = prof.color;
        ctx.fill();

        const hasSc = pl.score !== null && pl.score !== undefined && pl.score !== '';
        let rx = x + w - 22;
        const gw = canvasMeasureMatchGradeWidth(ctx, pPerf.grade, 28);
        canvasDrawMatchGradePill(ctx, rx - gw, py + 1, pPerf.grade, 28, pal.isLight);
        rx -= (gw + 12);

        if (hasSc) {
          ctx.textAlign = 'right';
          ctx.font = pl.winner ? '800 21px "Space Grotesk", sans-serif' : '700 19.5px "Space Grotesk", sans-serif';
          ctx.fillStyle = pl.winner ? pal.emeraldText : pal.inkBody;
          ctx.fillText(`${pl.score}`, rx, py + 21);
          ctx.textAlign = 'left';
          rx -= (Math.ceil(ctx.measureText(`${pl.score}`).width) + 12);
        }

        const nmX = x + 78;
        const maxNmW = Math.max(80, rx - nmX - (pl.winner ? 28 : 6));
        ctx.font = pl.winner ? '800 20px "Space Grotesk", "Manrope", sans-serif' : '600 19px "Manrope", sans-serif';
        ctx.fillStyle = pl.winner ? pal.inkStrong : pal.inkBody;
        const pName = canvasTruncateText(ctx, pl.name, maxNmW);
        ctx.fillText(pName, nmX, py + 21);
        if (pl.winner) {
          canvasDrawCrown(ctx, nmX + ctx.measureText(pName).width + 7, py + 3, 18, pal.crownColor);
        }
        py += 40;
      });
    }
  };

  let curY = 296;
  layoutRows.forEach((row) => {
    if (row.type === 'single') {
      const it = row.items[0];
      drawFullCard(it.m, it.idx, it.x, curY, it.w, row.h);
    } else {
      row.items.forEach((it) => drawCompactCard(it.m, it.idx, it.x, curY, it.w, row.h));
    }
    curY += row.h + rowGap;
  });

  // Balance rápido de la jornada
  curY += 4;
  canvasRoundRect(ctx, 64, curY, innerW, 112, 24);
  ctx.fillStyle = pal.cardBg;
  ctx.fill();
  ctx.strokeStyle = pal.cardStroke;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.font = '800 17px "IBM Plex Mono", monospace';
  ctx.fillStyle = pal.inkMuted;
  ctx.fillText('BALANCE DE LA JORNADA', 96, curY + 37);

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
      if (!winTally[k]) winTally[k] = { name: p.name, wins: 0, plays: 0 };
      winTally[k].plays += 1;
      if (p.winner) winTally[k].wins += 1;
    });
  });
  const tallyList = Object.values(winTally).sort((a, b) => (b.wins - a.wins) || (b.plays - a.plays)).slice(0, 5);
  let tx = 96;
  tallyList.forEach((t) => {
    const prof = getPlayerProfile(t.name);
    const chipTxt = `${t.name} ${t.wins}V`;
    ctx.font = '800 19px "Space Grotesk", sans-serif';
    const tw = Math.ceil(ctx.measureText(chipTxt).width) + 42;
    if (tx + tw > W - 96) return;
    canvasRoundRect(ctx, tx, curY + 55, tw, 38, 12);
    ctx.fillStyle = pal.chipBg;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(tx + 18, curY + 74, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = prof.color;
    ctx.fill();
    ctx.fillStyle = pal.inkStrong;
    ctx.fillText(chipTxt, tx + 32, curY + 81);
    tx += tw + 12;
  });
  if (coopTotalToday > 0) {
    const cTxt = `Coop ${coopWinsToday}/${coopTotalToday}`;
    ctx.font = '800 19px "Space Grotesk", sans-serif';
    const cw = Math.ceil(ctx.measureText(cTxt).width) + 28;
    if (tx + cw <= W - 96) {
      canvasRoundRect(ctx, tx, curY + 55, cw, 38, 12);
      ctx.fillStyle = pal.emeraldBg;
      ctx.fill();
      ctx.fillStyle = pal.emeraldText;
      ctx.fillText(cTxt, tx + 14, curY + 81);
    }
  }

  drawCenteredBrandFooter(ctx, W, H, pal, dayContentBottom);
  return canvas;
}

// =========================================================================
// 3. RESUMEN DE SESIÓN (COPA DE LA NOCHE) — CON CLARO/OSCURO + CORONA A LA DERECHA
// =========================================================================
function buildSessionCardCanvas(sessionData, theme = 'dark') {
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

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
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
// 4. RESUMEN PERIÓDICO DE STATS (MES / AÑO / HISTÓRICO) — CON CLARO/OSCURO
// =========================================================================
function buildRecapCardCanvas({ title, subtitle, matches, playerCtx = null, theme = 'dark' }) {
  const pal = getShareThemePalette(theme);
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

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
  ctx.fillText('LUDOTECA · RESUMEN', 148, 120);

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

  const [iconDark, iconLight] = await Promise.all([
    loadGameIconImage(g.icon, '#FFFFFF', 280),
    loadGameIconImage(g.icon, g.color || '#12241E', 280),
  ]);

  const safeName = slugifyShareFilename(m.gameName, 'partida');
  const filename = `ludoteca_${safeName}_${m.date || todayISO()}.png`;

  const renderMatchShare = () => {
    const canvas = buildMatchCardCanvas(m, theme === 'light' ? iconLight : iconDark, theme);
    const previewUrl = canvas.toDataURL('image/png');

    const bodyHtml = `
      <div class="space-y-3">
        ${renderShareThemeToggleHtml(theme)}
        <div class="share-png-frame ${theme === 'light' ? 'is-light' : ''}">
          <img src="${previewUrl}" alt="Tarjeta de partida" class="w-full h-auto block" />
        </div>
        <p class="text-[11px] text-center text-inkMuted dark:text-white/55">Alta resolución (1080px) con notas S+–F y margen real de esta mesa.</p>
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
  const data = buildSessionSummaryData(sessionOpts);
  if (!data) {
    showToast('No hay partidas en esta jornada', 'neutral');
    return;
  }
  let theme = getDefaultShareTheme();

  // Precarga iconos únicos de todos los juegos de ese día (en color de marca y en blanco)
  const uniqueGames = [];
  const seenIconKey = new Set();
  (data.matches || []).forEach((m) => {
    const g = getGameById(m.gameId);
    if (!seenIconKey.has(g.icon)) {
      seenIconKey.add(g.icon);
      uniqueGames.push(g);
    }
  });

  const darkMap = {};
  const lightMap = {};
  await Promise.all(uniqueGames.map(async (g) => {
    const [dImg, lImg] = await Promise.all([
      loadGameIconImage(g.icon, '#FFFFFF', 160),
      loadGameIconImage(g.icon, g.color || '#12241E', 160),
    ]);
    darkMap[g.icon] = dImg;
    lightMap[g.icon] = lImg;
  }));

  const safeName = slugifyShareFilename(data.title, 'dia');
  const filename = `ludoteca_recuento_${safeName}.png`;

  const renderDayLogShare = () => {
    const canvas = buildDayLogCardCanvas(data, theme === 'light' ? lightMap : darkMap, theme);
    const previewUrl = canvas.toDataURL('image/png');

    openModal({
      title: data.kind === 'velada' ? 'Recuento de Velada (PNG)' : 'Recuento del Día (PNG)',
      subtitle: `${data.title} · ${data.totalPlays} ${data.totalPlays === 1 ? 'partida' : 'partidas'}`,
      bodyHtml: `
        <div class="space-y-3">
          ${renderShareThemeToggleHtml(theme)}
          <div class="share-png-frame ${theme === 'light' ? 'is-light' : ''}">
            <img src="${previewUrl}" alt="Recuento del día" class="w-full h-auto block" />
          </div>
          <p class="text-[11px] text-center text-inkMuted dark:text-white/55">Todas las partidas del día con sus marcadores y notas de mesa (1080px).</p>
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
        const tBtn = e.target.closest('[data-share-theme]');
        if (!tBtn) return;
        const nextTheme = tBtn.dataset.shareTheme === 'light' ? 'light' : 'dark';
        if (nextTheme !== theme) {
          theme = nextTheme;
          renderDayLogShare();
        }
      };
    }
  };

  renderDayLogShare();
}

function openShareSessionPngModal(sessionOpts = {}) {
  if (typeof buildSessionSummaryData !== 'function') return;
  const data = buildSessionSummaryData(sessionOpts);
  if (!data) {
    showToast('No hay partidas en esta sesión', 'neutral');
    return;
  }
  let theme = getDefaultShareTheme();
  const safeName = slugifyShareFilename(data.title, 'sesion');
  const filename = `ludoteca_sesion_${safeName}.png`;

  const renderSessionShare = () => {
    const canvas = buildSessionCardCanvas(data, theme);
    const previewUrl = canvas.toDataURL('image/png');

    openModal({
      title: 'Resumen de Sesión (PNG)',
      subtitle: `${data.title} · ${data.totalPlays} partidas`,
      bodyHtml: `
        <div class="space-y-3">
          ${renderShareThemeToggleHtml(theme)}
          <div class="share-png-frame ${theme === 'light' ? 'is-light' : ''}">
            <img src="${previewUrl}" alt="Resumen de sesión" class="w-full h-auto block" />
          </div>
          <p class="text-[11px] text-center text-inkMuted dark:text-white/55">Copa de la Noche en alta resolución (1080px) lista para WhatsApp.</p>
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

function openRecapPngModal() {
  const pCtx = resolveStatsPlayerContext();
  const baseMatches = pCtx.scopedMatches;
  if (baseMatches.length === 0) {
    showToast('Registra partidas primero para generar tu resumen', 'neutral');
    return;
  }

  const now = new Date();
  const curYear = String(now.getFullYear());
  const curMonthKey = `${curYear}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const curMonthLabel = now.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  const curMonthCap = curMonthLabel.charAt(0).toUpperCase() + curMonthLabel.slice(1);

  let period = 'year';
  let theme = getDefaultShareTheme();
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
      ? buildRecapCardCanvas({ title, subtitle, matches: filtered, playerCtx: pCtx, theme })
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

        ${renderShareThemeToggleHtml(theme)}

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
