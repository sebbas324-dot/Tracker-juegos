// Ludoteca v5.0 — Módulo Lazy: Generador de Tarjetas PNG en Canvas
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

function canvasDrawBrandHex(ctx, cx, cy, r) {
  ctx.save();
  const box = r * 2.1;
  canvasRoundRect(ctx, cx - box / 2, cy - box / 2, box, box, box * 0.32);
  ctx.fillStyle = 'rgba(11, 30, 23, 0.85)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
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
  const ratingMap = (typeof computeRatingSystem === 'function' && getMatchScoringType(match) !== 'coop')
    ? (computeRatingSystem(matchHistory, { includeTimeline: false, includeByMatch: true, maxHistory: 0 }).byMatch?.[match.id] || null)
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
  const H = 560 + players.length * 98 + (winnerBd ? 96 : 0) + (hasNote ? 128 : 0) + 110;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Fondo degradado profundo con identidad del juego
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0C1A15');
  bg.addColorStop(0.55, '#11261E');
  bg.addColorStop(1, '#08120E');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Resplandor superior con el color del juego
  const glow1 = ctx.createRadialGradient(W * 0.16, 120, 20, W * 0.16, 120, 620);
  glow1.addColorStop(0, (g.color || '#227554') + '88');
  glow1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  const glow2 = ctx.createRadialGradient(W * 0.9, H * 0.85, 20, W * 0.9, H * 0.85, 520);
  glow2.addColorStop(0, 'rgba(212, 138, 23, 0.22)');
  glow2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  // Marco interior editorial
  canvasRoundRect(ctx, 36, 36, W - 72, H - 72, 44);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Franja de cabecera con degradado, brillo especular y marca de agua SVG del juego
  ctx.save();
  canvasRoundRect(ctx, 64, 68, W - 128, 250, 36);
  const hdrGrad = ctx.createLinearGradient(64, 68, W - 64, 318);
  hdrGrad.addColorStop(0, g.color || '#227554');
  hdrGrad.addColorStop(1, g.color2 || '#12241E');
  ctx.fillStyle = hdrGrad;
  ctx.fill();
  ctx.clip();

  // Luz especular superior derecha + velo de contraste editorial (como .cover-sheen)
  const sheen = ctx.createRadialGradient(W - 140, 96, 10, W - 140, 96, 360);
  sheen.addColorStop(0, 'rgba(255,255,255,0.22)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(64, 68, W - 128, 250);

  const veil = ctx.createLinearGradient(64, 68, 64, 318);
  veil.addColorStop(0, 'rgba(0,0,0,0.03)');
  veil.addColorStop(0.55, 'rgba(0,0,0,0.12)');
  veil.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = veil;
  ctx.fillRect(64, 68, W - 128, 250);

  // Marca de agua del icono propio del juego rotada -10°
  if (iconImg) {
    ctx.save();
    ctx.globalAlpha = 0.14;
    ctx.translate(W - 164, 246);
    ctx.rotate(-10 * Math.PI / 180);
    ctx.drawImage(iconImg, -124, -124, 248, 248);
    ctx.restore();
  }
  ctx.restore();

  // Filo sutil sobre la cabecera
  canvasRoundRect(ctx, 64, 68, W - 128, 250, 36);
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Etiqueta superior (incluye Velada si aplica) + Fecha/Duración
  ctx.font = '800 22px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = veladaName ? '#FDE68A' : 'rgba(255,255,255,0.80)';
  ctx.fillText(veladaName ? `VELADA · ${veladaName.toUpperCase().slice(0, 26)}` : 'RESULTADO DE PARTIDA', 106, 120);

  const metaRight = `${formatDisplayDate(match.date, match.createdAtMs)}${match.duration ? `  ·  ${match.duration} min` : ''}`;
  ctx.font = '700 24px "Manrope", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.fillText(metaRight, W - 106, 120);
  ctx.textAlign = 'left';

  // Badge del icono del juego + Título y subtítulo
  let titleX = 106;
  let titleMaxW = W - 212;
  if (iconImg) {
    canvasRoundRect(ctx, 106, 152, 114, 114, 28);
    ctx.fillStyle = 'rgba(255,255,255,0.17)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.drawImage(iconImg, 131, 177, 64, 64);
    titleX = 248;
    titleMaxW = W - 360;
  }

  ctx.font = '800 52px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(canvasTruncateText(ctx, match.gameName, titleMaxW), titleX, 206);

  ctx.font = '600 25px "Manrope", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.86)';
  const subLine = match.extraLabel || g.tagline || 'Diario de Ludoteca';
  ctx.fillText(canvasTruncateText(ctx, subLine, titleMaxW), titleX, 256);

  // Banner del ganador
  let curY = 352;
  canvasRoundRect(ctx, 64, curY, W - 128, 128, 30);
  const winBg = ctx.createLinearGradient(64, curY, W - 64, curY + 128);
  winBg.addColorStop(0, 'rgba(245, 158, 11, 0.24)');
  winBg.addColorStop(1, 'rgba(245, 158, 11, 0.08)');
  ctx.fillStyle = winBg;
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = '800 20px "Manrope", sans-serif';
  ctx.fillStyle = '#FCD34D';
  ctx.fillText(getMatchScoringType(match) === 'coop' ? 'RESULTADO DEL EQUIPO' : 'CAMPEÓN EN MESA', 104, curY + 44);

  ctx.font = '800 40px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(canvasTruncateText(ctx, match.winnerLabel || '—', W - 380), 104, curY + 96);

  if (match.topScore !== null && match.topScore !== undefined) {
    ctx.textAlign = 'right';
    ctx.font = '800 46px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = '#FBBF24';
    ctx.fillText(`${match.topScore} pts`, W - 104, curY + 86);
    ctx.textAlign = 'left';
  }

  curY += 164;

  // Lista de jugadores
  players.forEach((p) => {
    const prof = getPlayerProfile(p.name);
    canvasRoundRect(ctx, 64, curY, W - 128, 82, 22);
    ctx.fillStyle = p.winner ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.055)';
    ctx.fill();
    ctx.strokeStyle = p.winner ? 'rgba(251,191,36,0.45)' : 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Posición
    ctx.font = '800 26px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = p.winner ? '#FBBF24' : 'rgba(255,255,255,0.55)';
    ctx.fillText(p.winner ? '★' : `#${p.rank || ''}`, 96, curY + 50);

    // Avatar fijo
    ctx.beginPath();
    ctx.arc(166, curY + 41, 24, 0, Math.PI * 2);
    ctx.fillStyle = prof.color;
    ctx.fill();
    ctx.font = '800 20px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(prof.initials, 166, curY + 48);
    ctx.textAlign = 'left';

    // Nombre + tag
    ctx.font = '700 30px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    const label = p.tag ? `${p.name}  ·  ${p.tag}` : p.name;
    ctx.fillText(canvasTruncateText(ctx, label, W - 440), 210, curY + 51);

    // Puntuación + Delta Elo v7.0
    const rEntry = ratingMap ? ratingMap[normName(p.name)] : null;
    const hasScore = p.score !== null && p.score !== undefined;
    let rightCursor = W - 104;
    if (rEntry && rEntry.delta !== 0) {
      const dTxt = rEntry.delta > 0 ? `+${rEntry.delta}` : `${rEntry.delta}`;
      const isPos = rEntry.delta > 0;
      canvasRoundRect(ctx, rightCursor - 76, curY + 22, 76, 38, 12);
      ctx.fillStyle = isPos ? 'rgba(52,211,153,0.22)' : 'rgba(251,113,133,0.22)';
      ctx.fill();
      ctx.font = '800 22px "Space Grotesk", "Manrope", sans-serif';
      ctx.fillStyle = isPos ? '#6EE7B7' : '#FDA4AF';
      ctx.textAlign = 'center';
      ctx.fillText(dTxt, rightCursor - 38, curY + 49);
      ctx.textAlign = 'left';
      rightCursor -= 92;
    }
    if (hasScore) {
      ctx.textAlign = 'right';
      ctx.font = '800 34px "Space Grotesk", "Manrope", sans-serif';
      ctx.fillStyle = p.winner ? '#6EE7B7' : 'rgba(255,255,255,0.88)';
      ctx.fillText(`${p.score} pts`, rightCursor, curY + 52);
      ctx.textAlign = 'left';
    }
    curY += 98;
  });

  // Desglose compacto de categorías del ganador (Harmonies / Wyrmspan / TFM)
  if (winnerBd) {
    curY += 6;
    canvasRoundRect(ctx, 64, curY, W - 128, 76, 20);
    ctx.fillStyle = 'rgba(255,255,255,0.055)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.10)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    const bdLine = winnerBd.items.map((it) => `${it.l}: ${it.v}`).join('   ·   ');
    ctx.font = '700 22px "Manrope", sans-serif';
    ctx.fillStyle = '#FDE68A';
    ctx.textAlign = 'center';
    ctx.fillText(canvasTruncateText(ctx, bdLine, W - 180), W / 2, curY + 46);
    ctx.textAlign = 'left';
    curY += 90;
  }

  // Nota opcional
  if (hasNote) {
    curY += 12;
    canvasRoundRect(ctx, 64, curY, W - 128, 92, 22);
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fill();
    ctx.fillStyle = '#34D399';
    ctx.fillRect(64, curY + 18, 6, 56);
    ctx.font = 'italic 500 24px "Manrope", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.fillText(canvasTruncateText(ctx, `"${match.notes.trim()}"`, W - 180), 96, curY + 55);
    curY += 116;
  }

  // Pie de marca
  const footY = H - 72;
  canvasDrawBrandHex(ctx, 94, footY - 8, 22);
  ctx.font = '800 24px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText('Ludoteca', 130, footY);
  ctx.textAlign = 'right';
  ctx.font = '600 22px "Manrope", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillText('Diario de Partidas', W - 76, footY);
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

  // Fondo nocturno esmeralda-oro de lujo
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#091612');
  bg.addColorStop(0.5, '#122921');
  bg.addColorStop(1, '#1F1A10');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glowA = ctx.createRadialGradient(140, 140, 20, 140, 140, 620);
  glowA.addColorStop(0, 'rgba(34, 117, 84, 0.42)');
  glowA.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glowA;
  ctx.fillRect(0, 0, W, H);

  const glowB = ctx.createRadialGradient(W - 120, H - 220, 20, W - 120, H - 220, 580);
  glowB.addColorStop(0, 'rgba(212, 138, 23, 0.30)');
  glowB.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glowB;
  ctx.fillRect(0, 0, W, H);

  canvasRoundRect(ctx, 36, 36, W - 72, H - 72, 44);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Cabecera
  canvasDrawBrandHex(ctx, 102, 112, 28);
  ctx.font = '800 24px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = '#FCD34D';
  ctx.fillText('LUDOTECA · RESUMEN', 148, 120);

  ctx.font = '800 62px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(canvasTruncateText(ctx, title, W - 140), 74, 214);

  ctx.font = '600 26px "Manrope", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.fillText(canvasTruncateText(ctx, subtitle, W - 140), 74, 258);

  // Métricas
  const totalPlays = matches.length;
  const totalMins = matches.reduce((s, m) => s + (Number(m.duration) || 0), 0);
  const totalHours = (totalMins / 60).toFixed(1);
  const uniqueGames = new Set(matches.map((m) => m.gameId)).size;
  const rankData = computeGamerRank(matches);

  const kpis = [
    { label: 'PARTIDAS', val: String(totalPlays), accent: '#34D399' },
    { label: 'HORAS EN MESA', val: `${totalHours}h`, accent: '#60A5FA' },
    { label: 'JUEGOS', val: String(uniqueGames), accent: '#FBBF24' },
    { label: 'RANGO', val: `Nv. ${rankData.level}`, accent: '#C084FC' },
  ];

  const cardW = (W - 148 - 36) / 4;
  kpis.forEach((k, i) => {
    const x = 74 + i * (cardW + 12);
    const y = 304;
    canvasRoundRect(ctx, x, y, cardW, 146, 26);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.11)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = '800 18px "Manrope", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    ctx.fillText(k.label, x + 22, y + 44);

    ctx.font = '800 46px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = k.accent;
    ctx.fillText(k.val, x + 22, y + 112);
  });

  // Top 5 juegos más jugados
  const gCounts = {};
  matches.forEach((m) => { gCounts[m.gameId] = (gCounts[m.gameId] || 0) + 1; });
  const topGames = Object.entries(gCounts)
    .map(([gid, c]) => ({ game: getGameById(gid), count: c }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  const maxGamePlays = Math.max(1, ...topGames.map((x) => x.count));

  let curY = 498;
  ctx.font = '800 24px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.fillText('TOP JUEGOS EN MESA', 74, curY);
  curY += 24;

  canvasRoundRect(ctx, 74, curY, W - 148, 392, 30);
  ctx.fillStyle = 'rgba(255,255,255,0.055)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  topGames.forEach((item, idx) => {
    const ry = curY + 46 + idx * 70;
    ctx.font = '800 22px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillText(`#${idx + 1}`, 106, ry);

    ctx.font = '700 26px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(canvasTruncateText(ctx, item.game.name, 490), 158, ry);

    ctx.textAlign = 'right';
    ctx.font = '800 24px "Manrope", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText(`${item.count} ${item.count === 1 ? 'partida' : 'partidas'}`, W - 108, ry);
    ctx.textAlign = 'left';

    // Barra
    const barX = 158, barY = ry + 14, barW = W - 266;
    canvasRoundRect(ctx, barX, barY, barW, 12, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.fill();
    const fillW = Math.max(24, Math.round((item.count / maxGamePlays) * barW));
    canvasRoundRect(ctx, barX, barY, fillW, 12, 6);
    ctx.fillStyle = item.game.color || '#227554';
    ctx.fill();
  });

  // Podio de jugadores (usa Rating 0.0-10.0 en partidas competitivas; si solo hay coop, usa coop)
  const pMap = {};
  const hasCompInRecap = matches.some((m) => getMatchScoringType(m) !== 'coop');
  const recapRatings = hasCompInRecap ? computeRatingSystem(matches, { includeTimeline: false, includeByMatch: false, maxHistory: 0 }) : null;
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
    .map((pl) => ({ ...pl, ratingInfo: recapRatings?.byKey?.[normName(pl.name)] || null }))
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

  curY += 446;
  ctx.font = '800 24px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.fillText(hasCompInRecap ? 'PODIO DE JUGADORES · NOTA 0–10' : 'PODIO DE JUGADORES', 74, curY);
  curY += 24;

  const pCardW = (W - 148 - 28) / 3;
  topPlayers.forEach((pl, idx) => {
    const px = 74 + idx * (pCardW + 14);
    const prof = getPlayerProfile(pl.name);
    const rate = pl.plays > 0 ? Math.round((pl.wins / pl.plays) * 100) : 0;

    canvasRoundRect(ctx, px, curY, pCardW, 204, 28);
    ctx.fillStyle = idx === 0 ? 'rgba(245, 158, 11, 0.16)' : 'rgba(255,255,255,0.06)';
    ctx.fill();
    ctx.strokeStyle = idx === 0 ? 'rgba(251, 191, 36, 0.45)' : 'rgba(255,255,255,0.10)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(px + 54, curY + 56, 26, 0, Math.PI * 2);
    ctx.fillStyle = prof.color;
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.font = '800 22px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(prof.initials, px + 54, curY + 64);
    ctx.textAlign = 'left';

    ctx.font = '800 22px "Manrope", sans-serif';
    ctx.fillStyle = idx === 0 ? '#FBBF24' : 'rgba(255,255,255,0.55)';
    ctx.fillText(`#${idx + 1}`, px + 92, curY + 64);

    if (pl.ratingInfo) {
      canvasRoundRect(ctx, px + pCardW - 92, curY + 34, 72, 42, 14);
      ctx.fillStyle = idx === 0 ? 'rgba(251, 191, 36, 0.24)' : 'rgba(255, 255, 255, 0.10)';
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.font = '800 24px "Space Grotesk", "Manrope", sans-serif';
      ctx.fillStyle = idx === 0 ? '#FDE68A' : '#6EE7B7';
      ctx.fillText(pl.ratingInfo.note, px + pCardW - 56, curY + 63);
      ctx.textAlign = 'left';
    }

    ctx.font = '800 28px "Space Grotesk", "Manrope", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(canvasTruncateText(ctx, pl.name, pCardW - 44), px + 24, curY + 122);

    ctx.font = '700 22px "Manrope", sans-serif';
    ctx.fillStyle = '#6EE7B7';
    ctx.fillText(`${pl.wins}V / ${pl.plays}P · ${rate}%`, px + 24, curY + 166);
  });

  // Pie de marca
  const footY = H - 72;
  ctx.font = '600 22px "Manrope", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillText(`Generado el ${formatDisplayDate(todayISO())}`, 74, footY);
  ctx.textAlign = 'right';
  ctx.font = '800 22px "Space Grotesk", "Manrope", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.fillText('Ludoteca · Diario de Partidas', W - 74, footY);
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
      <div class="rounded-2xl overflow-hidden border border-black/10 dark:border-white/15 shadow-elevated bg-[#0A1410]">
        <img src="${previewUrl}" alt="Tarjeta de partida" class="w-full h-auto block" />
      </div>
      <p class="text-[11px] text-center text-inkMuted dark:text-white/55">Lista en alta resolución (1080px) para compartir por WhatsApp o redes.</p>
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
        <div class="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E2DACE] dark:border-white/12">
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
          <div class="rounded-2xl overflow-hidden border border-black/10 dark:border-white/15 shadow-elevated bg-[#0A1410]">
            <img src="${previewUrl}" alt="Resumen PNG" class="w-full h-auto block" />
          </div>
        ` : `
          <div class="p-8 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-dashed border-[#DFD8CB] dark:border-white/15 text-center text-xs text-inkMuted">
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

