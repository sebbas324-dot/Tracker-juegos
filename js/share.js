// Ludoteca v1.6 — Módulo Lazy: Tarjetas PNG Técnico Suizo (Partida y Resumen con Elo + Maestría C–SS)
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

function canvasDrawBrandHex(ctx, cx, cy, r) {
  ctx.save();
  const box = r * 2.1;
  canvasRoundRect(ctx, cx - box / 2, cy - box / 2, box, box, box * 0.30);
  ctx.fillStyle = 'rgba(13, 22, 19, 0.92)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.44)';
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

function canvasMeasureMasteryPillWidth(ctx, gradeMeta) {
  if (!gradeMeta) return 0;
  ctx.save();
  ctx.font = '800 18px "Space Grotesk", "Manrope", sans-serif';
  const w = Math.max(46, Math.ceil(ctx.measureText(String(gradeMeta.id || 'B')).width) + 24);
  ctx.restore();
  return w;
}

function canvasDrawMasteryPill(ctx, x, y, gradeMeta, height = 34) {
  if (!gradeMeta) return 0;
  const label = String(gradeMeta.id || 'B');
  ctx.save();
  ctx.font = '800 18px "Space Grotesk", "Manrope", sans-serif';
  const w = Math.max(46, Math.ceil(ctx.measureText(label).width) + 24);
  canvasRoundRect(ctx, x, y, w, height, 10);
  ctx.fillStyle = (gradeMeta.color || '#10B981') + '2E';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = (gradeMeta.color || '#10B981') + '88';
  ctx.stroke();
  ctx.fillStyle = gradeMeta.colorLight || '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + height * 0.69);
  ctx.restore();
  return w;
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

function buildMatchCardCanvas(match, iconImg = null) {
  const g = getGameById(match.gameId);
  const players = (match.players || []).slice(0, 8);
  const hasNote = Boolean((match.notes || '').trim());
  const veladaName = String(match.meta?.veladaName || '').trim();
  const isCoop = getMatchScoringType(match) === 'coop';

  const scopeRes = typeof getStatsScopeResolution === 'function' ? getStatsScopeResolution() : null;
  const fitsScope = scopeRes && scopeRes.active && typeof doesRecordFitStatsScope === 'function'
    ? doesRecordFitStatsScope(match, scopeRes)
    : false;
  const scopeMatches = fitsScope ? (scopeRes.filteredMatches || []) : (matchHistory || []);
  const chronoPool = [...scopeMatches];
  if (!chronoPool.some((m) => m && m.id === match.id)) chronoPool.push(match);
  chronoPool.sort((a, b) => matchChronoKey(a).localeCompare(matchChronoKey(b)) || String(a.id || '').localeCompare(String(b.id || '')));
  const recIdx = chronoPool.findIndex((m) => m && m.id === match.id);
  const upToMatches = recIdx >= 0 ? chronoPool.slice(0, recIdx + 1) : [match];

  const ratingMap = (!isCoop && typeof computeRatingSystem === 'function')
    ? (computeRatingSystem(upToMatches, { includeTimeline: false, includeByMatch: true, maxHistory: 0 }).byMatch?.[match.id] || null)
    : null;
  const masteryMap = (!isCoop && typeof computeMasterySystem === 'function')
    ? (computeMasterySystem(upToMatches, { includeTimeline: false }).byKey || null)
    : null;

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
  const H = 568 + players.length * 100 + (winnerBd ? 96 : 0) + (hasNote ? 124 : 0) + 110;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#080C0C');
  bg.addColorStop(0.55, '#0E1514');
  bg.addColorStop(1, '#090C0C');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow1 = ctx.createRadialGradient(W * 0.16, 130, 20, W * 0.16, 130, 620);
  glow1.addColorStop(0, (g.color || '#227554') + '48');
  glow1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  const glow2 = ctx.createRadialGradient(W * 0.90, H * 0.88, 20, W * 0.90, H * 0.88, 520);
  glow2.addColorStop(0, 'rgba(217, 119, 6, 0.16)');
  glow2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  canvasRoundRect(ctx, 36, 36, W - 72, H - 72, 42);
  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.save();
  canvasRoundRect(ctx, 64, 68, W - 128, 392, 34);
  const heroGrad = ctx.createLinearGradient(64, 68, W - 64, 460);
  heroGrad.addColorStop(0, '#111817');
  heroGrad.addColorStop(1, '#0B100F');
  ctx.fillStyle = heroGrad;
  ctx.fill();
  ctx.clip();

  const railGrad = ctx.createLinearGradient(64, 68, W - 64, 68);
  railGrad.addColorStop(0, g.color || '#227554');
  railGrad.addColorStop(1, g.color2 || g.color || '#10B981');
  ctx.fillStyle = railGrad;
  ctx.fillRect(64, 68, W - 128, 10);

  const innerGlow = ctx.createRadialGradient(180, 120, 10, 180, 120, 420);
  innerGlow.addColorStop(0, (g.color || '#227554') + '42');
  innerGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = innerGlow;
  ctx.fillRect(64, 68, W - 128, 392);

  if (iconImg) {
    ctx.save();
    ctx.globalAlpha = 0.09;
    ctx.translate(W - 160, 290);
    ctx.rotate(-10 * Math.PI / 180);
    ctx.drawImage(iconImg, -140, -140, 280, 280);
    ctx.restore();
  }
  ctx.restore();

  canvasRoundRect(ctx, 64, 68, W - 128, 392, 34);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.font = '800 20px "IBM Plex Mono", "Space Grotesk", monospace';
  ctx.fillStyle = veladaName ? '#FDE68A' : 'rgba(255,255,255,0.58)';
  const topTag = veladaName
    ? `VELADA · ${veladaName.toUpperCase().slice(0, 24)}`
    : (fitsScope ? `GRUPO · ${String(scopeRes.label || '').toUpperCase()}` : 'RESUMEN DE PARTIDA');
  ctx.fillText(topTag, 106, 122);

  const metaRight = `${formatDisplayDate(match.date, match.createdAtMs)}${match.duration ? ` · ${match.duration}m` : ''}`;
  ctx.font = '600 22px "IBM Plex Mono", "Manrope", monospace';
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.fillText(metaRight, W - 106, 122);
  ctx.textAlign = 'left';

  let titleX = 106;
  let titleMaxW = W - 212;
  if (iconImg) {
    canvasRoundRect(ctx, 106, 152, 112, 112, 28);
    ctx.fillStyle = (g.color || '#227554') + '36';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.24)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.drawImage(iconImg, 130, 176, 64, 64);
    titleX = 244;
    titleMaxW = W - 356;
  }

  ctx.font = '800 50px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(canvasTruncateText(ctx, match.gameName, titleMaxW), titleX, 204);

  ctx.font = '600 24px "Manrope", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  const subLine = match.extraLabel || g.tagline || 'Diario de Ludoteca';
  ctx.fillText(canvasTruncateText(ctx, subLine, titleMaxW), titleX, 250);

  const winBoxY = 304;
  canvasRoundRect(ctx, 102, winBoxY, W - 204, 124, 26);
  ctx.fillStyle = 'rgba(255,255,255,0.055)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.34)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  const winPlayers = players.filter((p) => p.winner);
  let wTextX = 138;
  if (!isCoop && winPlayers.length > 0) {
    const wProf = getPlayerProfile(winPlayers[0].name);
    ctx.beginPath();
    ctx.arc(162, winBoxY + 62, 32, 0, Math.PI * 2);
    ctx.fillStyle = wProf.color;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
    ctx.stroke();
    ctx.font = '800 24px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(wProf.initials, 162, winBoxY + 70);
    ctx.textAlign = 'left';
    wTextX = 216;
  }

  canvasDrawCrown(ctx, wTextX, winBoxY + 22, 22, '#FBBF24');
  ctx.font = '800 18px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = '#FCD34D';
  ctx.fillText(isCoop ? 'RESULTADO DEL EQUIPO' : 'CAMPEÓN EN MESA', wTextX + 30, winBoxY + 41);

  ctx.font = '800 38px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(canvasTruncateText(ctx, match.winnerLabel || '—', W - wTextX - 310), wTextX, winBoxY + 94);

  if (match.topScore !== null && match.topScore !== undefined && match.topScore !== '') {
    ctx.textAlign = 'right';
    ctx.font = '800 44px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#FDE68A';
    ctx.fillText(`${match.topScore} pts`, W - 134, winBoxY + 78);
    ctx.textAlign = 'left';
  } else if (match.meta?.winType) {
    ctx.textAlign = 'right';
    ctx.font = '700 24px "Manrope", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText(canvasTruncateText(ctx, String(match.meta.winType), 260), W - 134, winBoxY + 74);
    ctx.textAlign = 'left';
  }

  let curY = 498;

  players.forEach((p) => {
    const prof = getPlayerProfile(p.name);
    const pKey = normName(p.name);
    const rEntry = ratingMap ? ratingMap[pKey] : null;
    const mEntry = masteryMap ? masteryMap[pKey] : null;

    canvasRoundRect(ctx, 64, curY, W - 128, 84, 22);
    ctx.fillStyle = p.winner ? 'rgba(255,255,255,0.085)' : 'rgba(255,255,255,0.042)';
    ctx.fill();
    ctx.strokeStyle = p.winner ? 'rgba(251,191,36,0.38)' : 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    canvasRoundRect(ctx, 64, curY + 14, 7, 56, 4);
    ctx.fillStyle = prof.color;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(116, curY + 42, 24, 0, Math.PI * 2);
    ctx.fillStyle = prof.color;
    ctx.fill();
    ctx.font = '800 19px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(prof.initials, 116, curY + 49);
    ctx.textAlign = 'left';

    let nameX = 158;
    if (p.winner) {
      canvasDrawCrown(ctx, nameX, curY + 28, 24, '#FBBF24');
      nameX += 32;
    }
    ctx.font = '800 29px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    const label = p.tag ? `${p.name} · ${p.tag}` : p.name;
    ctx.fillText(canvasTruncateText(ctx, label, 430), nameX, curY + 52);

    let rightCursor = W - 96;
    if (rEntry && rEntry.delta !== 0) {
      const dTxt = rEntry.delta > 0 ? `+${rEntry.delta}` : `${rEntry.delta}`;
      const isPos = rEntry.delta > 0;
      canvasRoundRect(ctx, rightCursor - 76, curY + 23, 76, 38, 12);
      ctx.fillStyle = isPos ? 'rgba(16,185,129,0.22)' : 'rgba(244,63,94,0.22)';
      ctx.fill();
      ctx.font = '800 21px "IBM Plex Mono", "Space Grotesk", monospace';
      ctx.fillStyle = isPos ? '#6EE7B7' : '#FDA4AF';
      ctx.textAlign = 'center';
      ctx.fillText(dTxt, rightCursor - 38, curY + 49);
      ctx.textAlign = 'left';
      rightCursor -= 90;
    }

    if (mEntry && mEntry.grade) {
      const pillW = canvasMeasureMasteryPillWidth(ctx, mEntry.grade);
      canvasDrawMasteryPill(ctx, rightCursor - pillW, curY + 25, mEntry.grade, 34);
      rightCursor -= (pillW + 16);
    }

    const hasScore = p.score !== null && p.score !== undefined && p.score !== '';
    if (hasScore) {
      ctx.textAlign = 'right';
      ctx.font = '800 32px "Space Grotesk", sans-serif';
      ctx.fillStyle = p.winner ? '#6EE7B7' : 'rgba(255,255,255,0.88)';
      ctx.fillText(`${p.score} pts`, rightCursor, curY + 53);
      ctx.textAlign = 'left';
    }
    curY += 100;
  });

  if (winnerBd) {
    curY += 4;
    canvasRoundRect(ctx, 64, curY, W - 128, 76, 20);
    ctx.fillStyle = 'rgba(255,255,255,0.045)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.09)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    const bdLine = winnerBd.items.map((it) => `${it.l}: ${it.v}`).join('   ·   ');
    ctx.font = '700 21px "IBM Plex Mono", "Manrope", monospace';
    ctx.fillStyle = '#FDE68A';
    ctx.textAlign = 'center';
    ctx.fillText(canvasTruncateText(ctx, bdLine, W - 180), W / 2, curY + 46);
    ctx.textAlign = 'left';
    curY += 90;
  }

  if (hasNote) {
    curY += 10;
    canvasRoundRect(ctx, 64, curY, W - 128, 92, 22);
    ctx.fillStyle = 'rgba(255,255,255,0.045)';
    ctx.fill();
    canvasRoundRect(ctx, 64, curY + 18, 6, 56, 3);
    ctx.fillStyle = '#10B981';
    ctx.fill();
    ctx.font = 'italic 500 23px "Manrope", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.fillText(canvasTruncateText(ctx, `"${match.notes.trim()}"`, W - 180), 96, curY + 55);
    curY += 112;
  }

  const footY = H - 70;
  canvasDrawBrandHex(ctx, 94, footY - 8, 22);
  ctx.font = '800 24px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.fillText('Ludoteca', 130, footY);
  ctx.textAlign = 'right';
  ctx.font = '600 20px "IBM Plex Mono", "Manrope", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.44)';
  ctx.fillText(`${typeof APP_VERSION === 'string' ? APP_VERSION : 'v1.6'} · Diario de Partidas`, W - 74, footY);
  ctx.textAlign = 'left';

  return canvas;
}

function buildRecapCardCanvas({ title, subtitle, matches, playerCtx = null }) {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#080C0C');
  bg.addColorStop(0.55, '#0F1716');
  bg.addColorStop(1, '#090D0D');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glowA = ctx.createRadialGradient(160, 140, 20, 160, 140, 620);
  glowA.addColorStop(0, 'rgba(16, 185, 129, 0.24)');
  glowA.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glowA;
  ctx.fillRect(0, 0, W, H);

  const glowB = ctx.createRadialGradient(W - 140, H - 220, 20, W - 140, H - 220, 580);
  glowB.addColorStop(0, 'rgba(217, 119, 6, 0.20)');
  glowB.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glowB;
  ctx.fillRect(0, 0, W, H);

  canvasRoundRect(ctx, 36, 36, W - 72, H - 72, 42);
  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const topRail = ctx.createLinearGradient(74, 36, W - 74, 36);
  topRail.addColorStop(0, '#10B981');
  topRail.addColorStop(0.5, '#FBBF24');
  topRail.addColorStop(1, '#7C3AED');
  ctx.fillStyle = topRail;
  ctx.fillRect(140, 36, W - 280, 5);

  canvasDrawBrandHex(ctx, 102, 112, 28);
  ctx.font = '800 22px "IBM Plex Mono", "Space Grotesk", monospace';
  ctx.fillStyle = '#FCD34D';
  ctx.fillText('LUDOTECA · RESUMEN', 148, 120);

  ctx.font = '800 60px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(canvasTruncateText(ctx, title, W - 148), 74, 212);

  ctx.font = '600 25px "Manrope", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.fillText(canvasTruncateText(ctx, subtitle, W - 148), 74, 256);

  const totalPlays = matches.length;
  const totalMins = matches.reduce((s, m) => s + (Number(m.duration) || 0), 0);
  const totalHours = (totalMins / 60).toFixed(1);
  const uniqueGames = new Set(matches.map((m) => m.gameId)).size;
  const rankData = computeGamerRank(matches);

  const kpis = [
    { label: 'PARTIDAS', val: String(totalPlays), accent: '#34D399' },
    { label: 'HORAS EN MESA', val: `${totalHours}h`, accent: '#38BDF8' },
    { label: 'JUEGOS', val: String(uniqueGames), accent: '#FBBF24' },
    { label: 'RANGO', val: `Nv. ${rankData.level}`, accent: '#C084FC' },
  ];

  const cardW = (W - 148 - 36) / 4;
  kpis.forEach((k, i) => {
    const x = 74 + i * (cardW + 12);
    const y = 302;
    canvasRoundRect(ctx, x, y, cardW, 146, 24);
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.09)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    canvasRoundRect(ctx, x + 22, y + 18, 36, 4, 2);
    ctx.fillStyle = k.accent;
    ctx.fill();

    ctx.font = '800 17px "IBM Plex Mono", "Manrope", monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.58)';
    ctx.fillText(k.label, x + 22, y + 52);

    ctx.font = '800 44px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#FFFFFF';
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
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.fillText('TOP JUEGOS EN MESA', 74, curY);
  curY += 22;

  canvasRoundRect(ctx, 74, curY, W - 148, 386, 28);
  ctx.fillStyle = 'rgba(255,255,255,0.045)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.09)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  topGames.forEach((item, idx) => {
    const ry = curY + 46 + idx * 69;
    ctx.font = '800 21px "IBM Plex Mono", monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.fillText(`0${idx + 1}`, 104, ry);

    ctx.font = '700 26px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(canvasTruncateText(ctx, item.game.name, 490), 158, ry);

    ctx.textAlign = 'right';
    ctx.font = '700 22px "IBM Plex Mono", monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.fillText(`${item.count}p`, W - 108, ry);
    ctx.textAlign = 'left';

    const barX = 158, barY = ry + 14, barW = W - 266;
    canvasRoundRect(ctx, barX, barY, barW, 11, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.fill();
    const fillW = Math.max(24, Math.round((item.count / maxGamePlays) * barW));
    canvasRoundRect(ctx, barX, barY, fillW, 11, 6);
    ctx.fillStyle = item.game.color || '#10B981';
    ctx.fill();
  });

  const pMap = {};
  const hasCompInRecap = matches.some((m) => getMatchScoringType(m) !== 'coop');
  const recapRatings = hasCompInRecap && typeof computeRatingSystem === 'function'
    ? computeRatingSystem(matches, { includeTimeline: false, includeByMatch: false, maxHistory: 0 })
    : null;
  const recapMastery = hasCompInRecap && typeof computeMasterySystem === 'function'
    ? computeMasterySystem(matches, { includeTimeline: false })
    : null;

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
    .map((pl) => ({
      ...pl,
      ratingInfo: recapRatings?.byKey?.[normName(pl.name)] || null,
      masteryInfo: recapMastery?.byKey?.[normName(pl.name)] || null,
    }))
    .sort((a, b) => {
      if (hasCompInRecap) {
        const aCal = a.ratingInfo && !a.ratingInfo.isCalibrating ? 2 : (a.ratingInfo ? 1 : 0);
        const bCal = b.ratingInfo && !b.ratingInfo.isCalibrating ? 2 : (b.ratingInfo ? 1 : 0);
        if (aCal !== bCal) return bCal - aCal;
        if (a.ratingInfo && b.ratingInfo && a.ratingInfo.points !== b.ratingInfo.points) {
          return b.ratingInfo.points - a.ratingInfo.points;
        }
      }
      return (b.wins - a.wins) || (b.plays - a.plays);
    })
    .slice(0, 3);

  curY += 438;
  ctx.font = '800 22px "IBM Plex Mono", "Space Grotesk", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.fillText(hasCompInRecap ? 'PODIO · ELO 0–10 Y MAESTRÍA C–SS' : 'PODIO DE JUGADORES', 74, curY);
  curY += 22;

  const pCardW = (W - 148 - 28) / 3;
  topPlayers.forEach((pl, idx) => {
    const px = 74 + idx * (pCardW + 14);
    const prof = getPlayerProfile(pl.name);
    const rate = pl.plays > 0 ? Math.round((pl.wins / pl.plays) * 100) : 0;

    canvasRoundRect(ctx, px, curY, pCardW, 218, 26);
    ctx.fillStyle = idx === 0 ? 'rgba(245, 158, 11, 0.12)' : 'rgba(255,255,255,0.048)';
    ctx.fill();
    ctx.strokeStyle = idx === 0 ? 'rgba(251, 191, 36, 0.44)' : 'rgba(255,255,255,0.09)';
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
    ctx.fillStyle = idx === 0 ? '#FBBF24' : 'rgba(255,255,255,0.52)';
    ctx.fillText(`#${idx + 1}`, px + 84, curY + 59);

    if (pl.masteryInfo && pl.masteryInfo.grade) {
      const pillW = canvasMeasureMasteryPillWidth(ctx, pl.masteryInfo.grade);
      canvasDrawMasteryPill(ctx, px + pCardW - pillW - 20, curY + 34, pl.masteryInfo.grade, 34);
    }

    ctx.font = '800 27px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(canvasTruncateText(ctx, pl.name, pCardW - 44), px + 24, curY + 118);

    ctx.font = '700 21px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#6EE7B7';
    const ratingStr = pl.ratingInfo ? `${pl.ratingInfo.note} Elo` : `${rate}%`;
    const masteryStr = pl.masteryInfo ? ` · ${pl.masteryInfo.index}/100` : '';
    ctx.fillText(canvasTruncateText(ctx, `${ratingStr}${masteryStr}`, pCardW - 44), px + 24, curY + 156);

    ctx.font = '600 19px "Manrope", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.58)';
    ctx.fillText(`${pl.wins}V / ${pl.plays}P · ${rate}%`, px + 24, curY + 190);
  });

  const footY = H - 70;
  ctx.font = '600 20px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.48)';
  ctx.fillText(`Generado el ${formatDisplayDate(todayISO())}`, 74, footY);
  ctx.textAlign = 'right';
  ctx.font = '800 21px "Space Grotesk", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.fillText(`Ludoteca ${typeof APP_VERSION === 'string' ? APP_VERSION : 'v1.6'} · Diario de Partidas`, W - 74, footY);
  ctx.textAlign = 'left';

  return canvas;
}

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
  const iconImg = await loadGameIconImage(g.icon, '#FFFFFF', 280);
  const canvas = buildMatchCardCanvas(m, iconImg);
  const previewUrl = canvas.toDataURL('image/png');
  const safeName = (m.gameName || 'partida').toLowerCase().replace(/[^a-z0-9]+/g, '_');
  const filename = `ludoteca_${safeName}_${m.date || todayISO()}.png`;

  const bodyHtml = `
    <div class="space-y-3">
      <div class="share-png-frame">
        <img src="${previewUrl}" alt="Tarjeta de partida" class="w-full h-auto block" />
      </div>
      <p class="text-[11px] text-center text-inkMuted dark:text-white/55">Lista en alta resolución (1080px) con Elo y Maestría para compartir.</p>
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

  let period = 'year'; // 'month' | 'year' | 'all'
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
      ? buildRecapCardCanvas({ title, subtitle, matches: filtered, playerCtx: pCtx })
      : null;
    const previewUrl = canvas ? canvas.toDataURL('image/png') : '';
    const filename = `ludoteca_resumen_${period === 'month' ? curMonthKey : period === 'year' ? curYear : 'historico'}.png`;

    const bodyHtml = `
      <div class="space-y-3.5">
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

        ${previewUrl ? `
          <div class="share-png-frame">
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
      const el = e.target.closest('[data-rc="period"]');
      if (!el) return;
      period = el.dataset.val;
      renderRecapModal();
    };
  };

  renderRecapModal();
}
function buildSessionCardCanvas(sessionData) {
  const W = 1080;
  const players = (sessionData.rankedPlayers || []).slice(0, 6);
  const matches = (sessionData.matches || []).slice(0, 8);
  const H = 640 + players.length * 96 + (matches.length > 0 ? 78 + matches.length * 64 : 0) + 120;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#080C0C');
  bg.addColorStop(0.55, '#0F1716');
  bg.addColorStop(1, '#090D0D');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow1 = ctx.createRadialGradient(180, 140, 20, 180, 140, 560);
  glow1.addColorStop(0, 'rgba(16, 185, 129, 0.28)');
  glow1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  const glow2 = ctx.createRadialGradient(W - 140, H - 200, 20, W - 140, H - 200, 520);
  glow2.addColorStop(0, 'rgba(217, 119, 6, 0.20)');
  glow2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  canvasRoundRect(ctx, 36, 36, W - 72, H - 72, 42);
  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.save();
  canvasRoundRect(ctx, 64, 68, W - 128, 456, 34);
  ctx.fillStyle = '#101716';
  ctx.fill();
  ctx.clip();
  const rail = ctx.createLinearGradient(64, 68, W - 64, 68);
  rail.addColorStop(0, '#10B981');
  rail.addColorStop(1, '#FBBF24');
  ctx.fillStyle = rail;
  ctx.fillRect(64, 68, W - 128, 10);
  ctx.restore();

  canvasRoundRect(ctx, 64, 68, W - 128, 456, 34);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.font = '800 20px "IBM Plex Mono", "Space Grotesk", monospace';
  ctx.fillStyle = '#FCD34D';
  const eyebrow = sessionData.kind === 'velada' ? 'RESUMEN DE VELADA' : 'RESUMEN DE JORNADA';
  ctx.fillText(sessionData.scopeLabel ? `${eyebrow} · ${sessionData.scopeLabel.toUpperCase()}` : eyebrow, 106, 124);

  ctx.font = '800 50px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(canvasTruncateText(ctx, sessionData.title, W - 212), 106, 186);

  ctx.font = '600 23px "Manrope", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.fillText(canvasTruncateText(ctx, sessionData.subtitle, W - 212), 106, 224);

  const kpis = [
    { l: 'PARTIDAS', v: String(sessionData.totalPlays) },
    { l: 'EN MESA',  v: String(sessionData.durLabel || '—') },
    { l: 'JUEGOS',   v: String(sessionData.uniqueGamesCount) },
  ];
  const kw = (W - 212 - 28) / 3;
  kpis.forEach((k, i) => {
    const kx = 106 + i * (kw + 14);
    canvasRoundRect(ctx, kx, 250, kw, 98, 20);
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.09)';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.font = '700 17px "IBM Plex Mono", monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.52)';
    ctx.fillText(k.l, kx + 22, 282);
    ctx.font = '800 36px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(k.v, kx + 22, 328);
  });

  const mvpY = 370;
  canvasRoundRect(ctx, 106, mvpY, W - 212, 122, 24);
  ctx.fillStyle = 'rgba(255,255,255,0.055)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.36)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  if (sessionData.mvp?.kind === 'mvp') {
    const mp = sessionData.mvp.player;
    const prof = getPlayerProfile(mp.name);
    ctx.beginPath();
    ctx.arc(164, mvpY + 61, 30, 0, Math.PI * 2);
    ctx.fillStyle = prof.color;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
    ctx.stroke();
    ctx.font = '800 22px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(prof.initials, 164, mvpY + 69);
    ctx.textAlign = 'left';

    canvasDrawCrown(ctx, 214, mvpY + 24, 21, '#FBBF24');
    ctx.font = '800 18px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#FCD34D';
    ctx.fillText('MVP DE LA SESIÓN', 242, mvpY + 42);
    ctx.font = '800 36px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(canvasTruncateText(ctx, mp.name, 420), 214, mvpY + 90);

    ctx.textAlign = 'right';
    ctx.font = '800 34px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#FDE68A';
    ctx.fillText(`${mp.wins}V / ${mp.plays}P`, W - 134, mvpY + 64);
    if (mp.ratedPlays > 0) {
      ctx.font = '700 21px "IBM Plex Mono", monospace';
      ctx.fillStyle = mp.netDelta >= 0 ? '#6EE7B7' : '#FDA4AF';
      ctx.fillText(`${mp.netDelta > 0 ? `+${mp.netDelta}` : mp.netDelta} Elo`, W - 134, mvpY + 98);
    }
    ctx.textAlign = 'left';
  } else if (sessionData.mvp?.kind === 'tie') {
    canvasDrawCrown(ctx, 134, mvpY + 24, 21, '#FBBF24');
    ctx.font = '800 18px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#FCD34D';
    ctx.fillText('EMPATE EN CABEZA', 162, mvpY + 42);
    ctx.font = '800 32px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(canvasTruncateText(ctx, sessionData.mvp.players.map((p) => p.name).join(' · '), W - 360), 134, mvpY + 90);
    ctx.textAlign = 'right';
    ctx.font = '800 36px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#FDE68A';
    ctx.fillText(`${sessionData.mvp.wins}V`, W - 134, mvpY + 76);
    ctx.textAlign = 'left';
  } else {
    ctx.font = '800 28px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(`${sessionData.totalPlays} partidas jugadas en equipo`, 134, mvpY + 72);
  }

  let curY = 562;
  if (players.length > 0) {
    ctx.font = '800 20px "IBM Plex Mono", monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.fillText('CLASIFICACIÓN DE LA SESIÓN', 68, curY);
    curY += 26;

    players.forEach((pl, idx) => {
      const prof = getPlayerProfile(pl.name);
      const isTop = idx === 0 && pl.wins > 0;
      canvasRoundRect(ctx, 64, curY, W - 128, 80, 20);
      ctx.fillStyle = isTop ? 'rgba(245, 158, 11, 0.12)' : 'rgba(255,255,255,0.045)';
      ctx.fill();
      ctx.strokeStyle = isTop ? 'rgba(251, 191, 36, 0.40)' : 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      canvasRoundRect(ctx, 64, curY + 14, 7, 52, 4);
      ctx.fillStyle = prof.color;
      ctx.fill();

      ctx.font = '800 22px "IBM Plex Mono", monospace';
      ctx.fillStyle = isTop ? '#FBBF24' : 'rgba(255,255,255,0.48)';
      ctx.fillText(isTop ? '★' : `#${idx + 1}`, 94, curY + 48);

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
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(canvasTruncateText(ctx, pl.name, 420), 198, curY + 50);

      let rx = W - 94;
      if (pl.ratedPlays > 0) {
        const dTxt = pl.netDelta > 0 ? `+${pl.netDelta}` : `${pl.netDelta}`;
        canvasRoundRect(ctx, rx - 80, curY + 21, 80, 38, 12);
        ctx.fillStyle = pl.netDelta > 0 ? 'rgba(16,185,129,0.22)' : (pl.netDelta < 0 ? 'rgba(244,63,94,0.22)' : 'rgba(255,255,255,0.10)');
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.font = '800 21px "IBM Plex Mono", monospace';
        ctx.fillStyle = pl.netDelta > 0 ? '#6EE7B7' : (pl.netDelta < 0 ? '#FDA4AF' : '#FFFFFF');
        ctx.fillText(dTxt, rx - 40, curY + 47);
        ctx.textAlign = 'left';
        rx -= 98;
      }

      ctx.textAlign = 'right';
      ctx.font = '800 26px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(`${pl.wins}V/${pl.plays}P`, rx, curY + 49);
      ctx.textAlign = 'left';
      curY += 96;
    });
  }

  if (matches.length > 0) {
    curY += 20;
    ctx.font = '800 20px "IBM Plex Mono", monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.fillText('JUEGOS EN MESA', 68, curY);
    curY += 24;

    matches.forEach((m, i) => {
      const g = getGameById(m.gameId);
      canvasRoundRect(ctx, 64, curY, W - 128, 54, 14);
      ctx.fillStyle = 'rgba(255,255,255,0.038)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(92, curY + 27, 7, 0, Math.PI * 2);
      ctx.fillStyle = g.color || '#10B981';
      ctx.fill();

      ctx.font = '700 22px "Space Grotesk", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(canvasTruncateText(ctx, `${i + 1}. ${m.gameName}`, 480), 114, curY + 35);

      ctx.textAlign = 'right';
      ctx.font = '600 20px "Manrope", sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      const winStr = getMatchScoringType(m) === 'coop'
        ? (m.meta?.coopWon ? 'Superado' : 'Derrota')
        : `★ ${m.winnerLabel || '—'}${m.topScore !== null && m.topScore !== undefined && m.topScore !== '' ? ` · ${m.topScore}p` : ''}`;
      ctx.fillText(canvasTruncateText(ctx, winStr, 360), W - 92, curY + 35);
      ctx.textAlign = 'left';
      curY += 64;
    });
  }

  const footY = H - 68;
  canvasDrawBrandHex(ctx, 94, footY - 8, 22);
  ctx.font = '800 24px "Space Grotesk", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.fillText('Ludoteca', 130, footY);
  ctx.textAlign = 'right';
  ctx.font = '600 20px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.44)';
  ctx.fillText(`${typeof APP_VERSION === 'string' ? APP_VERSION : 'v1.7'} · Diario de Partidas`, W - 74, footY);
  ctx.textAlign = 'left';

  return canvas;
}

function openShareSessionPngModal(sessionOpts = {}) {
  if (typeof buildSessionSummaryData !== 'function') return;
  const data = buildSessionSummaryData(sessionOpts);
  if (!data) {
    showToast('No hay partidas en esta sesión', 'neutral');
    return;
  }
  const canvas = buildSessionCardCanvas(data);
  const previewUrl = canvas.toDataURL('image/png');
  const safeName = (data.title || 'sesion').toLowerCase().replace(/[^a-z0-9]+/g, '_');
  const filename = `ludoteca_sesion_${safeName}.png`;

  openModal({
    title: 'Resumen de Sesión (PNG)',
    subtitle: `${data.title} · ${data.totalPlays} partidas`,
    bodyHtml: `
      <div class="space-y-3">
        <div class="share-png-frame">
          <img src="${previewUrl}" alt="Resumen de sesión" class="w-full h-auto block" />
        </div>
        <p class="text-[11px] text-center text-inkMuted dark:text-white/55">Lista en alta resolución (1080px) para compartir la noche por WhatsApp.</p>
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
}
