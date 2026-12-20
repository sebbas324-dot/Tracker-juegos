// Ludoteca v1.5 — Utilidades de Mesa Flagship (Cronómetro Suizo, Ruleta Editorial Morphing, Dedos Multitouch y Dados 3D)
const FREE_SCORE_STORAGE_KEY = 'ludoteca_free_score_v1';

const tableToolsV6State = {
  view: 'hub', // 'hub' | 'picker' | 'starter' | 'dice' | 'score'
  starterMode: 'single', // 'single' | 'order' | 'teams' | 'fingers'
  fingerSubMode: 'single', // 'single' | 'order' | 'teams'
  starterTeams: [[], []],
  starterAnimating: false,
  dialAngle: 0,
  pickerRolling: false,
  pickerMorphedWinnerId: '',
  pickerReelItems: [],
  pickerStopIdx: 22,
  diceLast: null, // { kind, label, value, rawA, rawB, isCrit, isFumble, detail, ts }
  diceHistory: [],
  diceRolling: false,
  cubeRotA: { x: -14, y: 20 },
  cubeRotB: { x: 14, y: -22 },
  coinRotX: 0,
  freeScores: null, // [{ name, score }]
  lastScorePulse: null, // { idx, delta, ts }
  animTimers: [],
  animRafs: [],
  fingerPadCleanup: null,
  pickExternalOverride: null, // null = heredar de velada | true | false
  pickExternalVeladaId: '',
};

function ttPlayerInitials(name) {
  if (typeof getPlayerProfile === 'function') {
    const prof = getPlayerProfile(name);
    if (prof && prof.initials) return prof.initials;
  }
  if (typeof computeDefaultInitials === 'function') {
    return computeDefaultInitials(name);
  }
  const parts = String(name || 'J').trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return String(parts[0] || 'J').slice(0, 2).toUpperCase();
}

function isPickerExternalEnabled() {
  const velId = (typeof activeVelada !== 'undefined' && activeVelada && activeVelada.id) ? String(activeVelada.id) : '';
  if (velId !== tableToolsV6State.pickExternalVeladaId) {
    tableToolsV6State.pickExternalVeladaId = velId;
    tableToolsV6State.pickExternalOverride = null;
  }
  if (tableToolsV6State.pickExternalOverride !== null) {
    return Boolean(tableToolsV6State.pickExternalOverride);
  }
  return Boolean(tableToolsState.pickIncludeExternal || (typeof isFriendGamesIncludedNow === 'function' && isFriendGamesIncludedNow()));
}

function clearTableToolsTimers() {
  if (typeof tableToolsV6State.fingerPadCleanup === 'function') {
    try { tableToolsV6State.fingerPadCleanup(); } catch (e) {}
    tableToolsV6State.fingerPadCleanup = null;
  }
  if (Array.isArray(tableToolsV6State.animTimers)) {
    tableToolsV6State.animTimers.forEach((id) => clearTimeout(id));
  }
  if (Array.isArray(tableToolsV6State.animRafs)) {
    tableToolsV6State.animRafs.forEach((id) => cancelAnimationFrame(id));
  }
  tableToolsV6State.animTimers = [];
  tableToolsV6State.animRafs = [];
  tableToolsV6State.pickerRolling = false;
  tableToolsV6State.starterAnimating = false;
  tableToolsV6State.diceRolling = false;
}

function scheduleTtTimer(fn, ms) {
  const id = setTimeout(() => {
    tableToolsV6State.animTimers = tableToolsV6State.animTimers.filter((x) => x !== id);
    const bd = document.getElementById('modal-backdrop');
    if (!bd || bd.classList.contains('hidden')) {
      clearTableToolsTimers();
      return;
    }
    fn();
  }, ms);
  tableToolsV6State.animTimers.push(id);
  return id;
}

function scheduleTtRaf(fn) {
  const id = requestAnimationFrame((ts) => {
    tableToolsV6State.animRafs = tableToolsV6State.animRafs.filter((x) => x !== id);
    const bd = document.getElementById('modal-backdrop');
    if (!bd || bd.classList.contains('hidden')) {
      clearTableToolsTimers();
      return;
    }
    fn(ts);
  });
  tableToolsV6State.animRafs.push(id);
  return id;
}

function ttHaptic(pattern = 6) {
  try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) {}
}

function loadFreeScores() {
  if (Array.isArray(tableToolsV6State.freeScores) && tableToolsV6State.freeScores.length > 0) {
    return tableToolsV6State.freeScores;
  }
  try {
    const raw = localStorage.getItem(FREE_SCORE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        tableToolsV6State.freeScores = parsed.map((p) => ({
          name: String(p.name || 'Jugador'),
          score: Number(p.score) || 0,
        }));
        return tableToolsV6State.freeScores;
      }
    }
  } catch (e) {}
  const pool = getActiveTablePlayerPool();
  const initial = (pool.length > 0 ? pool.slice(0, 4) : ['Jugador 1', 'Jugador 2']).map((name) => ({
    name,
    score: 0,
  }));
  tableToolsV6State.freeScores = initial;
  return initial;
}

function saveFreeScores() {
  try {
    localStorage.setItem(FREE_SCORE_STORAGE_KEY, JSON.stringify(tableToolsV6State.freeScores || []));
  } catch (e) {}
}

function getPickerCandidates() {
  const activeShelfProf = getActiveShelfProfile();
  const activePickTags = Array.isArray(tableToolsState.pickTags)
    ? tableToolsState.pickTags.filter((id) => typeof getGameTagMeta === 'function' && Boolean(getGameTagMeta(id)))
    : [];

  const lastPlayedMap = {};
  matchHistory.forEach((m) => {
    const d = String(m.date || '').slice(0, 10);
    if (!lastPlayedMap[m.gameId] || d > lastPlayedMap[m.gameId]) {
      lastPlayedMap[m.gameId] = d;
    }
  });

  const includeExt = isPickerExternalEnabled();
  const poolGames = includeExt ? games : (typeof getOwnedGames === 'function' ? getOwnedGames() : games);
  const baseWithoutTags = poolGames.filter((g) => {
    if (tableToolsState.pickPlayers > 0) {
      const minP = Number(g.minPlayers) || 1;
      const maxP = Number(g.maxPlayers) || 8;
      if (tableToolsState.pickPlayers === 6) {
        if (maxP < 6) return false;
      } else if (tableToolsState.pickPlayers < minP || tableToolsState.pickPlayers > maxP) {
        return false;
      }
    }
    if (tableToolsState.pickMaxTime > 0) {
      const dur = Number(g.defaultDuration) || 30;
      if (tableToolsState.pickMaxTime === 61) {
        if (dur < 60) return false;
      } else if (dur > tableToolsState.pickMaxTime) {
        return false;
      }
    }
    if (!gameSupportsModeType(g, tableToolsState.pickType || 'all')) return false;
    if (tableToolsState.pickOnlyFavs && !isGameFavoriteFor(g, activeShelfProf.key)) return false;
    return true;
  });

  let list = activePickTags.length > 0
    ? baseWithoutTags.filter((g) => {
        const gt = typeof getGameTags === 'function' ? getGameTags(g) : [];
        return activePickTags.every((tid) => gt.includes(tid));
      })
    : [...baseWithoutTags];

  if (tableToolsState.pickDustyFirst) {
    list = [...list].sort((a, b) => {
      const dA = lastPlayedMap[a.id] || '';
      const dB = lastPlayedMap[b.id] || '';
      if (!dA && dB) return -1;
      if (dA && !dB) return 1;
      return dA.localeCompare(dB);
    });
  }

  return { list, baseWithoutTags, activePickTags, lastPlayedMap, activeShelfProf };
}

function getGameLastPlayedBadge(gameId, lastPlayedMap) {
  const iso = lastPlayedMap && lastPlayedMap[gameId];
  if (!iso) return 'Sin estrenar';
  const days = typeof getDaysSinceLastPlay === 'function' ? getDaysSinceLastPlay(gameId) : null;
  if (days === null || isNaN(days)) return 'Sin estrenar';
  if (days <= 0) return 'Hoy';
  if (days === 1) return 'Ayer';
  if (days < 30) return `Hace ${days}d`;
  const months = Math.floor(days / 30);
  return months === 1 ? 'Hace 1 mes' : `Hace ${months} meses`;
}

// =========================================================================
// 1. MOTOR FÍSICO 3D POR rAF PARA DADOS (d6, 2d6, MONEDA Y POLIÉDRICOS d4-d100)
// =========================================================================
const CUBE_FACE_TARGETS = {
  1: [0, 0],
  6: [0, 180],
  2: [0, -90],
  5: [0, 90],
  3: [-90, 0],
  4: [90, 0],
};

// Curva de bote parabólico real (salto principal + 2 botes decrecientes) en [0, 1]
function computeParabolicBounce(t) {
  if (t < 0.54) {
    const u = t / 0.54;
    return Math.sin(u * Math.PI); // 0 -> 1 -> 0
  }
  if (t < 0.80) {
    const u = (t - 0.54) / 0.26;
    return Math.sin(u * Math.PI) * 0.34;
  }
  const u = (t - 0.80) / 0.20;
  return Math.sin(u * Math.PI) * 0.11;
}

function renderDieFacePipsSvg(val) {
  const n = Math.max(1, Math.min(6, Number(val) || 1));
  const coords = {
    1: [[32, 32]],
    2: [[19, 19], [45, 45]],
    3: [[19, 19], [32, 32], [45, 45]],
    4: [[19, 19], [45, 19], [19, 45], [45, 45]],
    5: [[19, 19], [45, 19], [32, 32], [19, 45], [45, 45]],
    6: [[19, 17], [45, 17], [19, 32], [45, 32], [19, 47], [45, 47]],
  };
  const fillCol = n === 6 ? '#D97706' : (n === 1 ? '#DC2626' : '#0F172A');
  const r = n === 1 ? 6.8 : 4.9;
  return `
    <svg class="w-full h-full block" viewBox="0 0 64 64" aria-hidden="true">
      ${(coords[n] || coords[1]).map(([cx, cy]) =>
        `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fillCol}"/>`
      ).join('')}
    </svg>
  `;
}

function renderCube3dHtml(id, rotObj, isCompact = false) {
  const rx = rotObj ? rotObj.x : -14;
  const ry = rotObj ? rotObj.y : 20;
  return `
    <div class="tt-cube-wrap ${isCompact ? 'is-sm' : ''}">
      <div class="tt-cube-jump" id="${id}-jump">
        <div class="tt-cube-scene ${isCompact ? 'is-sm' : ''}">
          <div class="tt-cube3d ${isCompact ? 'is-sm' : ''}" id="${id}" style="transform: rotateX(${rx}deg) rotateY(${ry}deg);">
            <div class="tt-cface f-1">${renderDieFacePipsSvg(1)}</div>
            <div class="tt-cface f-6">${renderDieFacePipsSvg(6)}</div>
            <div class="tt-cface f-2">${renderDieFacePipsSvg(2)}</div>
            <div class="tt-cface f-5">${renderDieFacePipsSvg(5)}</div>
            <div class="tt-cface f-3">${renderDieFacePipsSvg(3)}</div>
            <div class="tt-cface f-4">${renderDieFacePipsSvg(4)}</div>
          </div>
        </div>
      </div>
      <div class="tt-floor-shadow ${isCompact ? 'is-sm' : ''}" id="${id}-shadow"></div>
    </div>
  `;
}

function renderCoin3dHtml(rotX = 0) {
  return `
    <div class="tt-coin-wrap">
      <div class="tt-coin-jump" id="tt-coin-jump">
        <div class="tt-coin-scene">
          <div class="tt-coin3d" id="tt-coin3d" style="transform: rotateX(${rotX}deg);">
            <div class="tt-coin-face is-front">
              <svg class="w-full h-full block" viewBox="0 0 80 80" aria-hidden="true">
                <defs>
                  <linearGradient id="ttCGold" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#FEF9C3"/>
                    <stop offset="45%" stop-color="#F59E0B"/>
                    <stop offset="100%" stop-color="#92400E"/>
                  </linearGradient>
                </defs>
                <circle cx="40" cy="40" r="37" fill="url(#ttCGold)" stroke="rgba(255,255,255,0.62)" stroke-width="2"/>
                <circle cx="40" cy="40" r="30" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="1.3" stroke-dasharray="3.5 2.5"/>
                <polygon points="40,21 45.2,33 58,34.4 48.2,43 51,55.6 40,49 29,55.6 31.8,43 22,34.4 34.8,33" fill="#FFFBEB"/>
              </svg>
            </div>
            <div class="tt-coin-face is-back">
              <svg class="w-full h-full block" viewBox="0 0 80 80" aria-hidden="true">
                <defs>
                  <linearGradient id="ttCSilver" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#F8FAFC"/>
                    <stop offset="50%" stop-color="#94A3B8"/>
                    <stop offset="100%" stop-color="#334155"/>
                  </linearGradient>
                </defs>
                <circle cx="40" cy="40" r="37" fill="url(#ttCSilver)" stroke="rgba(255,255,255,0.55)" stroke-width="2"/>
                <circle cx="40" cy="40" r="30" fill="none" stroke="rgba(255,255,255,0.34)" stroke-width="1.3" stroke-dasharray="3.5 2.5"/>
                <path d="M29 29 51 51M51 29 29 51" stroke="#F8FAFC" stroke-width="5.2" stroke-linecap="round"/>
              </svg>
            </div>
          </div>
        </div>
      </div>
      <div class="tt-floor-shadow" id="tt-coin-shadow"></div>
    </div>
  `;
}

function renderPoly3dHtml(kind, valText) {
  const palette = {
    d4:   { stroke: '#34D399', fill: 'rgba(52,211,153,0.22)', poly: '40,7 73,66 7,66', extra: '<line x1="40" y1="7" x2="40" y2="66" stroke="rgba(52,211,153,0.34)" stroke-width="1.2"/>' },
    d8:   { stroke: '#38BDF8', fill: 'rgba(56,189,248,0.22)', poly: '40,6 71,40 40,74 9,40', extra: '<polygon points="40,6 58,40 40,74 22,40" fill="none" stroke="rgba(56,189,248,0.34)" stroke-width="1.1"/>' },
    d10:  { stroke: '#A78BFA', fill: 'rgba(167,139,250,0.22)', poly: '40,6 70,34 40,74 10,34', extra: '<polyline points="10,34 40,48 70,34" fill="none" stroke="rgba(167,139,250,0.36)" stroke-width="1.3"/>' },
    d12:  { stroke: '#FBBF24', fill: 'rgba(251,191,36,0.22)', poly: '40,6 72,29 60,67 20,67 8,29', extra: '<polygon points="40,18 59,32 52,55 28,55 21,32" fill="none" stroke="rgba(251,191,36,0.34)" stroke-width="1.2"/>' },
    d20:  { stroke: '#FB923C', fill: 'rgba(251,146,60,0.22)', poly: '40,6 70,22 70,58 40,74 10,58 10,22', extra: '<polygon points="40,14 63,56 17,56" fill="none" stroke="rgba(251,146,60,0.36)" stroke-width="1.25"/>' },
    d100: { stroke: '#F472B6', fill: 'rgba(244,114,182,0.18)', poly: '', extra: '<circle cx="40" cy="40" r="32" fill="rgba(244,114,182,0.18)" stroke="#F472B6" stroke-width="2.5" stroke-dasharray="7 3.5"/><circle cx="40" cy="40" r="24" fill="none" stroke="rgba(244,114,182,0.32)" stroke-width="1.2"/>' },
  };
  const cfg = palette[kind] || palette.d20;
  const yText = kind === 'd4' ? 54 : 48;
  const fSize = String(valText).length >= 3 ? 20 : 25;
  return `
    <div class="tt-poly-wrap">
      <div class="tt-poly-rotor" id="tt-poly-rotor">
        <svg class="tt-poly-svg" viewBox="0 0 80 80" aria-hidden="true">
          ${cfg.poly ? `<polygon points="${cfg.poly}" fill="${cfg.fill}" stroke="${cfg.stroke}" stroke-width="2.5" stroke-linejoin="round"/>` : ''}
          ${cfg.extra}
          <text id="tt-poly-val" x="40" y="${yText}" text-anchor="middle" fill="#FFFFFF" font-size="${fSize}" font-weight="800" font-family="Space Grotesk, sans-serif">${esc(valText)}</text>
        </svg>
      </div>
      <div class="tt-floor-shadow" id="tt-poly-shadow"></div>
    </div>
  `;
}

function generateDiceResult(kind) {
  let value = '';
  let detail = '';
  let label = '';
  let rawA = 0;
  let rawB = 0;
  let isCrit = false;
  let isFumble = false;

  if (kind === 'coin') {
    const isHeads = Math.random() < 0.5;
    value = isHeads ? 'Cara' : 'Cruz';
    label = 'Moneda';
    detail = isHeads ? 'Lado dorado' : 'Lado plateado';
  } else if (kind === '2d6') {
    rawA = 1 + Math.floor(Math.random() * 6);
    rawB = 1 + Math.floor(Math.random() * 6);
    const sum = rawA + rawB;
    value = String(sum);
    label = '2d6';
    isCrit = sum === 12;
    isFumble = sum === 2;
    detail = rawA === rawB ? `${rawA} + ${rawB} · ¡Dobles!` : `${rawA} + ${rawB}`;
  } else {
    const sides = Number(String(kind).replace(/^d/i, '')) || 6;
    rawA = 1 + Math.floor(Math.random() * sides);
    value = String(rawA);
    label = `d${sides}`;
    isCrit = rawA === sides;
    isFumble = rawA === 1;
    detail = isCrit ? '¡Crítico máximo!' : (isFumble ? 'Mínimo' : `1–${sides}`);
  }
  return { kind, label, value, rawA, rawB, isCrit, isFumble, detail, ts: Date.now() };
}

function computeNextCubeAngles(cur, faceVal, extraSpinsX = 2, extraSpinsY = 2) {
  const [tx, ty] = CUBE_FACE_TARGETS[faceVal] || [0, 0];
  const baseX = Math.floor(cur.x / 360) * 360;
  const baseY = Math.floor(cur.y / 360) * 360;
  let nx = baseX + extraSpinsX * 360 + tx;
  let ny = baseY + extraSpinsY * 360 + ty;
  if (nx <= cur.x + 180) nx += 360;
  if (ny <= cur.y + 180) ny += 360;
  return { x: nx, y: ny };
}

function renderDiceReadoutInnerHtml(entry) {
  if (!entry) return `<span class="font-mono-num text-[10.5px] text-white/55">Elige un dado o moneda debajo</span>`;
  if (entry.kind === 'coin') {
    return `
      <div class="font-display text-xl font-extrabold text-white leading-none">${esc(entry.value)}</div>
      <div class="font-mono-num text-[10px] font-semibold text-white/62 mt-1">${esc(entry.detail)} · toca para relanzar</div>
    `;
  }
  return `
    <div class="flex items-baseline justify-center gap-2">
      <span class="font-display text-2xl font-extrabold tabular-nums leading-none ${entry.isCrit ? 'text-amber-300' : (entry.isFumble ? 'text-rose-400' : 'text-white')}">${esc(entry.value)}</span>
      <span class="font-mono-num text-[10.5px] font-bold text-white/65">${esc(entry.label)} · ${esc(entry.detail)}</span>
    </div>
    <div class="font-mono-num text-[9.5px] text-white/42 mt-1">Toca el escenario para relanzar</div>
  `;
}

function runAnimatedDiceRoll(kind) {
  clearTableToolsTimers();
  const finalEntry = generateDiceResult(kind);
  tableToolsV6State.view = 'dice';
  tableToolsV6State.diceRolling = true;
  tableToolsV6State.diceLast = finalEntry;
  tableToolsV6State.diceHistory = [finalEntry, ...tableToolsV6State.diceHistory].slice(0, 8);
  refreshTableToolsModalBody();
  ttHaptic(9);

  const stageEl = document.getElementById('tt-dice-stage');
  if (!stageEl) {
    tableToolsV6State.diceRolling = false;
    return;
  }

  const finishStage = () => {
    tableToolsV6State.diceRolling = false;
    const st = document.getElementById('tt-dice-stage');
    const rd = document.getElementById('tt-dice-readout');
    if (rd) {
      rd.classList.remove('is-rolling');
      rd.innerHTML = renderDiceReadoutInnerHtml(finalEntry);
    }
    if (st) {
      st.classList.remove('is-crit', 'is-fumble');
      if (finalEntry.isCrit) st.classList.add('is-crit');
      else if (finalEntry.isFumble) st.classList.add('is-fumble');
    }
    ttHaptic(finalEntry.isCrit ? [14, 42, 22] : 11);
  };

  // Física 100% rAF para Cubos 3D (d6 y 2d6): cero bloqueos en iOS Safari
  if (kind === 'd6' || kind === '2d6') {
    const startA = { ...tableToolsV6State.cubeRotA };
    const endA = computeNextCubeAngles(startA, finalEntry.rawA, 2, 2);
    const startB = { ...tableToolsV6State.cubeRotB };
    const endB = kind === '2d6' ? computeNextCubeAngles(startB, finalEntry.rawB, 2, 3) : startB;

    const startTs = performance.now();
    const durA = 720;
    const durB = 820;
    const maxDur = kind === '2d6' ? durB : durA;
    let bounced1 = false;

    const tickCubes = (now) => {
      const elapsed = now - startTs;
      const tA = Math.min(1, elapsed / durA);
      const eA = 1 - Math.pow(1 - tA, 3.2);
      const curAx = startA.x + (endA.x - startA.x) * eA;
      const curAy = startA.y + (endA.y - startA.y) * eA;
      const bA = computeParabolicBounce(tA);

      const cA = document.getElementById('tt-cube-a');
      const jA = document.getElementById('tt-cube-a-jump');
      const sA = document.getElementById('tt-cube-a-shadow');
      if (cA) cA.style.transform = `rotateX(${curAx.toFixed(1)}deg) rotateY(${curAy.toFixed(1)}deg)`;
      if (jA) jA.style.transform = `translate3d(0, ${(-bA * 22).toFixed(1)}px, 0) scale(${(1 + bA * 0.08).toFixed(3)})`;
      if (sA) {
        sA.style.transform = `scale(${(1 - bA * 0.42).toFixed(3)})`;
        sA.style.opacity = String((0.54 - bA * 0.34).toFixed(2));
      }

      if (kind === '2d6') {
        const tB = Math.min(1, elapsed / durB);
        const eB = 1 - Math.pow(1 - tB, 3.2);
        const curBx = startB.x + (endB.x - startB.x) * eB;
        const curBy = startB.y + (endB.y - startB.y) * eB;
        const bB = computeParabolicBounce(tB);

        const cB = document.getElementById('tt-cube-b');
        const jB = document.getElementById('tt-cube-b-jump');
        const sB = document.getElementById('tt-cube-b-shadow');
        if (cB) cB.style.transform = `rotateX(${curBx.toFixed(1)}deg) rotateY(${curBy.toFixed(1)}deg)`;
        if (jB) jB.style.transform = `translate3d(0, ${(-bB * 22).toFixed(1)}px, 0) scale(${(1 + bB * 0.08).toFixed(3)})`;
        if (sB) {
          sB.style.transform = `scale(${(1 - bB * 0.42).toFixed(3)})`;
          sB.style.opacity = String((0.54 - bB * 0.34).toFixed(2));
        }
      }

      if (!bounced1 && tA >= 0.54) {
        bounced1 = true;
        ttHaptic(5);
      }

      if (elapsed < maxDur) {
        scheduleTtRaf(tickCubes);
      } else {
        tableToolsV6State.cubeRotA = { x: endA.x % 360, y: endA.y % 360 };
        tableToolsV6State.cubeRotB = { x: endB.x % 360, y: endB.y % 360 };
        finishStage();
      }
    };
    scheduleTtRaf(tickCubes);
    return;
  }

  // Física 100% rAF para Moneda 3D metálica (siempre cae perfectamente plana y vertical)
  if (kind === 'coin') {
    const startX = tableToolsV6State.coinRotX || 0;
    const base = Math.floor(startX / 360) * 360;
    const targetMod = finalEntry.value === 'Cara' ? 0 : 180;
    let endX = base + 1440 + targetMod;
    if (endX <= startX + 720) endX += 360;

    const startTs = performance.now();
    const dur = 780;
    let bounced = false;

    const tickCoin = (now) => {
      const t = Math.min(1, (now - startTs) / dur);
      const eased = 1 - Math.pow(1 - t, 3.1);
      const curX = startX + (endX - startX) * eased;
      const wobbleZ = Math.sin(t * Math.PI * 3) * (1 - t) * 14;
      const bounce = computeParabolicBounce(t);

      const coinEl = document.getElementById('tt-coin3d');
      const jEl = document.getElementById('tt-coin-jump');
      const sEl = document.getElementById('tt-coin-shadow');
      if (coinEl) coinEl.style.transform = `rotateX(${curX.toFixed(1)}deg) rotateZ(${wobbleZ.toFixed(1)}deg)`;
      if (jEl) jEl.style.transform = `translate3d(0, ${(-bounce * 24).toFixed(1)}px, 0) scale(${(1 + bounce * 0.12).toFixed(3)})`;
      if (sEl) {
        sEl.style.transform = `scale(${(1 - bounce * 0.45).toFixed(3)})`;
        sEl.style.opacity = String((0.55 - bounce * 0.35).toFixed(2));
      }

      if (!bounced && t >= 0.54) {
        bounced = true;
        ttHaptic(5);
      }

      if (t < 1) {
        scheduleTtRaf(tickCoin);
      } else {
        tableToolsV6State.coinRotX = targetMod;
        if (coinEl) coinEl.style.transform = `rotateX(${targetMod}deg)`;
        if (jEl) jEl.style.transform = '';
        if (sEl) { sEl.style.transform = ''; sEl.style.opacity = ''; }
        finishStage();
      }
    };
    scheduleTtRaf(tickCoin);
    return;
  }

  // Poliédricos (d4, d8, d10, d12, d20, d100): giro suave rAF con bote y cambio de número sincronizado
  const sides = Number(String(kind).replace(/^d/i, '')) || 20;
  const startTs = performance.now();
  const dur = 680;
  let lastSwapStep = -1;

  const tickPoly = (now) => {
    const t = Math.min(1, (now - startTs) / dur);
    const eased = 1 - Math.pow(1 - t, 3.3);
    const rotZ = eased * 720;
    const rotY = Math.sin(t * Math.PI * 3) * (1 - t) * 26;
    const bounce = computeParabolicBounce(t);

    const rotor = document.getElementById('tt-poly-rotor');
    const sh = document.getElementById('tt-poly-shadow');
    const txtEl = document.getElementById('tt-poly-val');

    if (rotor) {
      rotor.style.transform = `translate3d(0, ${(-bounce * 18).toFixed(1)}px, 0) rotate(${rotZ.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg) scale(${(1 + bounce * 0.10).toFixed(3)})`;
    }
    if (sh) {
      sh.style.transform = `scale(${(1 - bounce * 0.38).toFixed(3)})`;
      sh.style.opacity = String((0.54 - bounce * 0.30).toFixed(2));
    }

    const swapBucket = Math.floor(eased * 10);
    if (txtEl && swapBucket !== lastSwapStep) {
      lastSwapStep = swapBucket;
      if (t < 0.90) {
        txtEl.textContent = String(1 + Math.floor(Math.random() * sides));
        if (swapBucket >= 5) ttHaptic(4);
      } else {
        txtEl.textContent = String(finalEntry.value);
      }
    }

    if (t < 1) {
      scheduleTtRaf(tickPoly);
    } else {
      if (rotor) rotor.style.transform = '';
      if (sh) { sh.style.transform = ''; sh.style.opacity = ''; }
      if (txtEl) txtEl.textContent = String(finalEntry.value);
      finishStage();
    }
  };
  scheduleTtRaf(tickPoly);
}

// =========================================================================
// 2. RULETA DE JUEGOS CON MORPHING EDITORIAL PULIDO (v1.5)
// =========================================================================
function renderMorphWinnerRevealInnerHtml(g, lastPlayedMap) {
  if (!g) return '';
  const pTags = typeof getGameTags === 'function' ? getGameTags(g).slice(0, 3) : [];
  return `
    <div class="tt-morph-reveal-inner">
      <div class="text-center space-y-1.5">
        <div class="tt-morph-seq font-mono-num text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-amber-200" style="transition-delay:40ms;">
          Elegido para la mesa
        </div>
        <div class="tt-morph-seq font-display text-xl font-extrabold text-white leading-tight" style="transition-delay:95ms;">
          ${esc(g.name)}
        </div>
        <div class="tt-morph-seq font-mono-num text-[10.5px] text-white/82 tabular-nums" style="transition-delay:145ms;">
          ${g.minPlayers || 1}${g.maxPlayers && g.maxPlayers !== (g.minPlayers || 1) ? `–${g.maxPlayers}` : ''}p · ${g.defaultDuration || 30}m · ${esc(getGameLastPlayedBadge(g.id, lastPlayedMap))}
        </div>
        ${pTags.length > 0 ? `
          <div class="tt-morph-seq flex flex-wrap justify-center gap-1 pt-0.5" style="transition-delay:185ms;">
            ${pTags.map((tid) => renderGameTagPillHtml(tid, { compact: true, onDark: true })).join('')}
          </div>
        ` : ''}
      </div>
      <div class="tt-morph-seq mt-4" style="transition-delay:225ms;">
        <button type="button" data-tt-action="use-picked-game" data-game-id="${esc(g.id)}"
          class="btn-tap w-full py-2.5 px-4 rounded-xl bg-white text-pine font-display text-xs sm:text-sm font-extrabold text-center shadow-sm">
          Registrar partida →
        </button>
      </div>
    </div>
  `;
}

function runAnimatedGameRoulette() {
  const { list, lastPlayedMap } = getPickerCandidates();
  if (list.length === 0) return;

  clearTableToolsTimers();
  const pool = list.length > 1
    ? list.filter((g) => g.id !== tableToolsState.pickedGameId)
    : list;
  const winner = pool[Math.floor(Math.random() * pool.length)] || list[0];

  if (list.length === 1) {
    tableToolsState.pickedGameId = winner.id;
    tableToolsV6State.pickerMorphedWinnerId = winner.id;
    tableToolsV6State.view = 'picker';
    ttHaptic(12);
    refreshTableToolsModalBody();
    return;
  }

  const stopIdx = 22;
  const totalSlots = 28;
  const reel = [];
  for (let i = 0; i < totalSlots; i++) {
    if (i === stopIdx) {
      reel.push(winner);
    } else {
      let cand = list[Math.floor(Math.random() * list.length)];
      if (list.length >= 3 && (i === stopIdx - 1 || i === stopIdx + 1) && cand.id === winner.id) {
        cand = list.find((x) => x.id !== winner.id) || cand;
      } else if (i > 0 && list.length >= 2 && cand.id === reel[i - 1].id) {
        cand = list[(list.indexOf(cand) + 1) % list.length];
      }
      reel.push(cand);
    }
  }

  tableToolsV6State.view = 'picker';
  tableToolsV6State.pickerRolling = true;
  tableToolsV6State.pickerMorphedWinnerId = winner.id;
  tableToolsV6State.pickerReelItems = reel;
  tableToolsV6State.pickerStopIdx = stopIdx;
  refreshTableToolsModalBody();
  ttHaptic(10);

  scheduleTtRaf(() => {
    const stage = document.getElementById('tt-picker-stage');
    const vp = document.getElementById('tt-reel-window');
    const track = document.getElementById('tt-reel-track');
    const frame = document.getElementById('tt-reel-focus-frame');
    if (!stage || !vp || !track) {
      tableToolsV6State.pickerRolling = false;
      tableToolsState.pickedGameId = winner.id;
      refreshTableToolsModalBody();
      return;
    }

    stage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    const cardW = 112;
    const gap = 10;
    const stride = cardW + gap;
    const vpWidth = vp.clientWidth || 300;
    const vpCenter = vpWidth / 2;
    const targetCenter = stopIdx * stride + cardW / 2;
    const shiftX = Math.max(0, targetCenter - vpCenter);

    const cards = Array.from(track.querySelectorAll('.tt-reel-card'));
    const startTs = performance.now();
    const dur = 1650;
    let lastClosestIdx = -1;

    const updateDepthFrame = (now) => {
      const t = Math.min(1, (now - startTs) / dur);
      const eased = 1 - Math.pow(1 - t, 3.9);
      const curShift = shiftX * eased;
      track.style.transform = `translate3d(-${curShift.toFixed(2)}px, 0, 0)`;

      const centerPosInTrack = curShift + vpCenter;
      const closestIdx = Math.round((centerPosInTrack - cardW / 2) / stride);

      cards.forEach((cEl, idx) => {
        const dist = Math.abs((idx * stride + cardW / 2) - centerPosInTrack);
        if (dist > vpWidth) return;
        const norm = Math.min(1, dist / (vpWidth * 0.56));
        const sc = 1.05 - norm * 0.16;
        const op = 1 - norm * 0.62;
        cEl.style.transform = `scale(${sc.toFixed(3)})`;
        cEl.style.opacity = op.toFixed(3);
      });

      if (closestIdx !== lastClosestIdx && closestIdx >= 0 && closestIdx < totalSlots) {
        lastClosestIdx = closestIdx;
        if (frame) {
          frame.classList.remove('is-tick');
          void frame.offsetWidth;
          frame.classList.add('is-tick');
        }
        if (t > 0.14) ttHaptic(4);
      }

      if (t < 1) {
        scheduleTtRaf(updateDepthFrame);
      } else {
        tableToolsV6State.pickerRolling = false;
        tableToolsState.pickedGameId = winner.id;

        cards.forEach((cEl, idx) => {
          if (idx === stopIdx) {
            cEl.style.transform = 'scale(1)';
            cEl.style.opacity = '1';
            cEl.classList.add('is-morphed-win');
          } else {
            const dir = idx < stopIdx ? -30 : 30;
            cEl.style.transition = 'opacity 300ms ease, transform 360ms cubic-bezier(0.22, 1, 0.36, 1)';
            cEl.style.transform = `translateX(${dir}px) scale(0.82)`;
            cEl.style.opacity = '0';
          }
        });

        const rev = document.getElementById('tt-morph-reveal');
        if (rev) rev.innerHTML = renderMorphWinnerRevealInnerHtml(winner, lastPlayedMap);

        stage.classList.add('is-morphed');
        ttHaptic([12, 40, 20]);

        const mainBtn = document.querySelector('[data-tt-main-roll]');
        if (mainBtn) {
          mainBtn.disabled = false;
          mainBtn.classList.remove('btn-primary-pro', 'text-white');
          mainBtn.classList.add('tt-reroll-secondary');
          mainBtn.textContent = `Girar otra vez (${list.length} ${list.length === 1 ? 'juego' : 'juegos'})`;
        }
      }
    };

    scheduleTtRaf(updateDepthFrame);
  });
}

// =========================================================================
// 3. CRONÓMETRO SUIZO — DIAL ORBITAL DE PRECISIÓN + DEDOS EN MESA (v1.5)
// =========================================================================
function buildAnnularArcPath(cx, cy, rIn, rOut, startDeg, endDeg) {
  const a1 = (startDeg * Math.PI) / 180;
  const a2 = (endDeg * Math.PI) / 180;
  const x1o = cx + rOut * Math.cos(a1);
  const y1o = cy + rOut * Math.sin(a1);
  const x2o = cx + rOut * Math.cos(a2);
  const y2o = cy + rOut * Math.sin(a2);
  const x2i = cx + rIn * Math.cos(a2);
  const y2i = cy + rIn * Math.sin(a2);
  const x1i = cx + rIn * Math.cos(a1);
  const y1i = cy + rIn * Math.sin(a1);
  const large = (endDeg - startDeg) > 180 ? 1 : 0;
  return `M ${x1o.toFixed(2)},${y1o.toFixed(2)} A ${rOut},${rOut} 0 ${large},1 ${x2o.toFixed(2)},${y2o.toFixed(2)} L ${x2i.toFixed(2)},${y2i.toFixed(2)} A ${rIn},${rIn} 0 ${large},0 ${x1i.toFixed(2)},${y1i.toFixed(2)} Z`;
}

function buildSimpleArcPath(cx, cy, r, startDeg, endDeg) {
  const a1 = (startDeg * Math.PI) / 180;
  const a2 = (endDeg * Math.PI) / 180;
  const x1 = cx + r * Math.cos(a1);
  const y1 = cy + r * Math.sin(a1);
  const x2 = cx + r * Math.cos(a2);
  const y2 = cy + r * Math.sin(a2);
  const large = (endDeg - startDeg) > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)},${y1.toFixed(2)} A ${r},${r} 0 ${large},1 ${x2.toFixed(2)},${y2.toFixed(2)}`;
}

function renderChronoCenterInnerHtml({ state = 'idle', playerName = '', count = 2 }) {
  if (state === 'winner' && playerName) {
    const pCol = getPlayerColor(playerName);
    return `
      <div class="tt-chrono-center-body is-winner">
        <span class="text-amber-300 leading-none mb-1">${gameIconSvg('crown', 'w-4 h-4')}</span>
        <div class="tt-chrono-win-avatar" style="background:${pCol};">
          ${esc(ttPlayerInitials(playerName))}
        </div>
        <div class="tt-chrono-name">
          ${esc(playerName)}
        </div>
        <div class="tt-chrono-sub is-gold font-mono-num">
          Empieza
        </div>
      </div>
    `;
  }
  if (state === 'spinning' && playerName) {
    const pCol = getPlayerColor(playerName);
    return `
      <div class="tt-chrono-center-body is-spinning">
        <span class="w-2.5 h-2.5 rounded-full mb-1.5" style="background:${pCol}; box-shadow: 0 0 12px ${pCol};"></span>
        <div class="tt-chrono-name is-spin">
          ${esc(playerName)}
        </div>
        <div class="tt-chrono-sub font-mono-num">
          Girando…
        </div>
      </div>
    `;
  }
  return `
    <div class="tt-chrono-center-body">
      <span class="text-white/40 mb-1">${gameIconSvg('crown', 'w-4 h-4')}</span>
      <div class="font-display text-sm font-extrabold text-white leading-tight">${count} en mesa</div>
      <div class="tt-chrono-sub is-gold font-mono-num">
        Toca para girar
      </div>
    </div>
  `;
}

function renderOrbitalDialSvgHtml(players, curAngle = 0, winnerName = '', isSpinning = false) {
  const n = players.length;
  const cx = 140;
  const cy = 140;
  const rIn = 84;
  const rOut = 107;
  const rMid = (rIn + rOut) / 2;
  const span = 360 / Math.max(1, n);
  const gapDeg = n <= 2 ? 6.5 : (n <= 4 ? 5.2 : 3.8);
  const winIdx = (!isSpinning && winnerName) ? players.indexOf(winnerName) : -1;

  // 60 marcas radiales de cronómetro en el bisel exterior
  const ticksHtml = Array.from({ length: 60 }, (_, idx) => {
    const deg = idx * 6 - 90;
    const rad = (deg * Math.PI) / 180;
    const isMajor = idx % 5 === 0;
    const tIn = isMajor ? 123 : 126.5;
    const tOut = 131;
    const x1 = cx + tIn * Math.cos(rad);
    const y1 = cy + tIn * Math.sin(rad);
    const x2 = cx + tOut * Math.cos(rad);
    const y2 = cy + tOut * Math.sin(rad);
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${isMajor ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.11)'}" stroke-width="${isMajor ? '1.3' : '0.95'}" stroke-linecap="round"/>`;
  }).join('');

  // Sectores huecos del anillo de precisión
  const segmentsHtml = players.map((nm, i) => {
    const a1 = i * span + gapDeg / 2 - 90;
    const a2 = (i + 1) * span - gapDeg / 2 - 90;
    const midDeg = (a1 + a2) / 2;
    const midRad = (midDeg * Math.PI) / 180;
    const pCol = getPlayerColor(nm);
    const initials = ttPlayerInitials(nm);
    const bx = cx + rMid * Math.cos(midRad);
    const by = cy + rMid * Math.sin(midRad);
    const isWin = winIdx === i;
    const isDim = winIdx >= 0 && !isWin;
    const arcD = buildAnnularArcPath(cx, cy, rIn, rOut, a1, a2);
    const rimD = buildSimpleArcPath(cx, cy, rOut - 0.8, a1 + 1, a2 - 1);

    return `
      <g class="tt-chrono-seg ${isWin ? 'is-winner' : ''} ${isDim ? 'is-dim' : ''}" data-wedge-idx="${i}" style="--seg-col:${pCol};">
        <path d="${arcD}" fill="${pCol}" fill-opacity="0.90"/>
        <path d="${arcD}" fill="url(#ttChronoBevel)" pointer-events="none"/>
        <path d="${rimD}" fill="none" stroke="rgba(255,255,255,0.34)" stroke-width="1.15" stroke-linecap="round" pointer-events="none"/>
        <circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${n <= 6 ? 9.5 : 8}" fill="rgba(9,13,13,0.58)" stroke="rgba(255,255,255,0.45)" stroke-width="1.1"/>
        <text x="${bx.toFixed(1)}" y="${(by + 3.1).toFixed(1)}" text-anchor="middle" fill="#FFFFFF" font-size="${n <= 6 ? 8.2 : 7.2}" font-weight="800" font-family="Space Grotesk, sans-serif">${esc(initials)}</text>
      </g>
    `;
  }).join('');

  // Estela luminosa de 34° detrás del puntero exterior (solo visible al girar)
  const cometD = buildSimpleArcPath(cx, cy, 116.5, -124, -92);
  const centerState = isSpinning ? 'spinning' : (winIdx >= 0 ? 'winner' : 'idle');

  return `
    <div class="tt-chrono-wrap" data-tt-action="roll-starter" role="button" tabindex="0" aria-label="Girar dial cronómetro">
      <svg class="tt-chrono-svg" viewBox="0 0 280 280" role="img" aria-label="Dial cronómetro de jugadores">
        <defs>
          <radialGradient id="ttChronoBevel" cx="35%" cy="22%" r="80%">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.24"/>
            <stop offset="55%" stop-color="#FFFFFF" stop-opacity="0"/>
            <stop offset="100%" stop-color="#000000" stop-opacity="0.30"/>
          </radialGradient>
          <linearGradient id="ttCometGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#FBBF24" stop-opacity="0"/>
            <stop offset="100%" stop-color="#FDE68A" stop-opacity="0.92"/>
          </linearGradient>
        </defs>

        <!-- Escala exterior de 60 marcas -->
        <g aria-hidden="true">${ticksHtml}</g>

        <!-- Carril hueco de fondo + biseles finos -->
        <circle cx="${cx}" cy="${cy}" r="${rMid}" fill="none" stroke="rgba(255,255,255,0.045)" stroke-width="${rOut - rIn + 4}"/>
        <circle cx="${cx}" cy="${cy}" r="${rIn - 7}" fill="#0A0F0E" stroke="rgba(255,255,255,0.09)" stroke-width="1"/>
        <circle cx="${cx}" cy="${cy}" r="${rIn - 12}" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1" stroke-dasharray="2 4"/>

        <!-- Segmentos del anillo -->
        ${segmentsHtml}

        <!-- Puntero orbital en el bisel exterior (NUNCA pisa nombres ni avatares) -->
        <g id="tt-dial-needle" class="tt-chrono-pointer ${isSpinning ? 'is-spinning' : ''}" style="transform: rotate(${curAngle.toFixed(2)}deg);">
          <path class="tt-chrono-comet" d="${cometD}" fill="none" stroke="url(#ttCometGrad)" stroke-width="3.2" stroke-linecap="round"/>
          <polygon points="140,30 146.5,18 133.5,18" fill="#FBBF24" stroke="#FFFBEB" stroke-width="1.2" stroke-linejoin="round"/>
          <circle cx="140" cy="18" r="2.2" fill="#FFFBEB"/>
        </g>
      </svg>

      <!-- Pantalla central de veredicto (HTML nítido centrado dentro del anillo) -->
      <div id="tt-chrono-center" class="tt-chrono-center">
        ${renderChronoCenterInnerHtml({ state: centerState, playerName: winIdx >= 0 ? winnerName : '', count: n })}
      </div>
    </div>
  `;
}

function runAnimatedOrbitalDial(selected) {
  const n = selected.length;
  if (n < 2) return;
  clearTableToolsTimers();

  const span = 360 / n;
  const winIdx = Math.floor(Math.random() * n);
  const winName = selected[winIdx];
  const innerOffset = span * (0.18 + Math.random() * 0.64);
  const winAngleMod = winIdx * span + innerOffset;

  const cur = tableToolsV6State.dialAngle || 0;
  const baseFull = Math.floor(cur / 360) * 360;
  let target = baseFull + 360 * 5 + winAngleMod;
  if (target < cur + 360 * 4) target += 360;

  tableToolsV6State.starterAnimating = true;
  refreshTableToolsModalBody();
  ttHaptic(10);

  const startTs = performance.now();
  const dur = 2100;
  let lastSector = -1;

  const stepDial = (now) => {
    const t = Math.min(1, (now - startTs) / dur);
    const eased = 1 - Math.pow(1 - t, 4.15);
    const curAng = cur + (target - cur) * eased;
    tableToolsV6State.dialAngle = curAng;

    const needle = document.getElementById('tt-dial-needle');
    if (needle) needle.style.transform = `rotate(${curAng.toFixed(2)}deg)`;

    const normAng = ((curAng % 360) + 360) % 360;
    const curSec = Math.min(n - 1, Math.floor(normAng / span));

    if (curSec !== lastSector) {
      lastSector = curSec;
      document.querySelectorAll('#tt-dial-stage .tt-chrono-seg').forEach((wEl) => {
        const idx = Number(wEl.dataset.wedgeIdx);
        wEl.classList.toggle('is-pointed', idx === curSec);
        wEl.classList.remove('is-winner', 'is-dim');
      });
      const centerEl = document.getElementById('tt-chrono-center');
      if (centerEl && selected[curSec]) {
        centerEl.innerHTML = renderChronoCenterInnerHtml({ state: 'spinning', playerName: selected[curSec], count: n });
      }
      if (t > 0.08) ttHaptic(4);
    }

    if (t < 1) {
      scheduleTtRaf(stepDial);
    } else {
      tableToolsV6State.starterAnimating = false;
      tableToolsState.starterWinner = winName;
      if (needle) needle.classList.remove('is-spinning');

      document.querySelectorAll('#tt-dial-stage .tt-chrono-seg').forEach((wEl) => {
        const idx = Number(wEl.dataset.wedgeIdx);
        wEl.classList.remove('is-pointed');
        wEl.classList.toggle('is-winner', idx === winIdx);
        wEl.classList.toggle('is-dim', idx !== winIdx);
      });

      const centerEl = document.getElementById('tt-chrono-center');
      if (centerEl) {
        centerEl.innerHTML = renderChronoCenterInnerHtml({ state: 'winner', playerName: winName, count: n });
      }

      const stage = document.getElementById('tt-dial-stage');
      if (stage) {
        stage.style.setProperty('--dial-win-col', getPlayerColor(winName));
        stage.classList.add('has-winner');
      }

      const btn = document.getElementById('tt-starter-roll-btn');
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Girar de nuevo';
      }
      ttHaptic([14, 42, 24]);
    }
  };

  scheduleTtRaf(stepDial);
}

const FINGER_RING_COLORS = ['#38BDF8', '#F472B6', '#34D399', '#FBBF24', '#A78BFA', '#FB923C', '#2DD4BF', '#F87171'];

function bindFingerPadEvents() {
  const pad = document.getElementById('tt-touch-pad');
  if (!pad || pad.dataset.bound === '1') return;
  pad.dataset.bound = '1';

  const layer = document.getElementById('tt-touch-rings');
  const statusEl = document.getElementById('tt-touch-status');
  const progCircle = document.getElementById('tt-touch-countdown-ring');
  const activeFingers = new Map();
  let countdownRaf = null;
  let countdownStart = 0;
  let locked = false;
  let colorCursor = 0;
  const HOLD_MS = 1750;
  const CIRC = 2 * Math.PI * 30;

  const stopCountdown = () => {
    if (countdownRaf) {
      cancelAnimationFrame(countdownRaf);
      tableToolsV6State.animRafs = tableToolsV6State.animRafs.filter((x) => x !== countdownRaf);
      countdownRaf = null;
    }
    if (progCircle) progCircle.style.strokeDashoffset = String(CIRC);
  };
  tableToolsV6State.fingerPadCleanup = stopCountdown;

  const resetPad = () => {
    stopCountdown();
    locked = false;
    activeFingers.forEach((f) => f.el?.remove());
    activeFingers.clear();
    if (statusEl) statusEl.textContent = 'Apoyad 2 o más dedos a la vez en el lienzo';
    pad.classList.remove('is-locked');
  };

  const lockSelection = () => {
    stopCountdown();
    const list = Array.from(activeFingers.values());
    if (list.length < 2) return;
    locked = true;
    pad.classList.add('is-locked');
    const subMode = tableToolsV6State.fingerSubMode || 'single';
    const shuffled = [...list].sort(() => Math.random() - 0.5);

    if (subMode === 'single') {
      const winner = shuffled[0];
      list.forEach((f) => {
        if (f.id === winner.id) {
          f.el.classList.add('is-winner');
          const tag = f.el.querySelector('.tt-fring-badge');
          if (tag) tag.textContent = '★';
        } else {
          f.el.classList.add('is-loser');
        }
      });
      if (statusEl) statusEl.textContent = '¡Jugador inicial elegido! Soltad para repetir';
    } else if (subMode === 'order') {
      shuffled.forEach((f, idx) => {
        f.el.classList.add(idx === 0 ? 'is-winner' : 'is-ordered');
        const tag = f.el.querySelector('.tt-fring-badge');
        if (tag) tag.textContent = `#${idx + 1}`;
      });
      if (statusEl) statusEl.textContent = 'Orden asignado (#1 empieza) · Soltad para repetir';
    } else {
      const half = Math.ceil(shuffled.length / 2);
      shuffled.forEach((f, idx) => {
        const isA = idx < half;
        f.el.style.setProperty('--fc', isA ? '#10B981' : '#F59E0B');
        f.el.classList.add('is-ordered');
        const tag = f.el.querySelector('.tt-fring-badge');
        if (tag) tag.textContent = isA ? 'A' : 'B';
      });
      if (statusEl) statusEl.textContent = 'Equipos A (verde) y B (oro) · Soltad para repetir';
    }
    ttHaptic([16, 45, 28]);
  };

  const startCountdownIfReady = () => {
    stopCountdown();
    if (locked) return;
    const count = activeFingers.size;
    if (count === 0) {
      if (statusEl) statusEl.textContent = 'Apoyad 2 o más dedos a la vez en el lienzo';
      return;
    }
    if (count === 1) {
      if (statusEl) statusEl.textContent = '1 dedo detectado · Falta al menos 1 más…';
      return;
    }
    if (statusEl) statusEl.textContent = `${count} dedos · Mantened quieto…`;
    countdownStart = performance.now();
    let lastPulseBucket = 0;

    const tick = (now) => {
      tableToolsV6State.animRafs = tableToolsV6State.animRafs.filter((x) => x !== countdownRaf);
      const bd = document.getElementById('modal-backdrop');
      if (!pad.isConnected || !bd || bd.classList.contains('hidden')) {
        countdownRaf = null;
        return;
      }
      const elapsed = now - countdownStart;
      const frac = Math.min(1, elapsed / HOLD_MS);
      if (progCircle) {
        progCircle.style.strokeDashoffset = String((CIRC * (1 - frac)).toFixed(2));
      }
      const bucket = Math.floor(elapsed / 550);
      if (bucket > lastPulseBucket && frac < 1) {
        lastPulseBucket = bucket;
        ttHaptic(5);
      }
      if (frac >= 1) {
        countdownRaf = null;
        lockSelection();
      } else {
        countdownRaf = requestAnimationFrame(tick);
        tableToolsV6State.animRafs.push(countdownRaf);
      }
    };
    countdownRaf = requestAnimationFrame(tick);
    tableToolsV6State.animRafs.push(countdownRaf);
  };

  const getRelPos = (touch) => {
    const rect = pad.getBoundingClientRect();
    return {
      x: Math.max(24, Math.min(rect.width - 24, touch.clientX - rect.left)),
      y: Math.max(24, Math.min(rect.height - 24, touch.clientY - rect.top)),
    };
  };

  const createRingEl = (x, y, color) => {
    const el = document.createElement('div');
    el.className = 'tt-fring';
    el.style.setProperty('--fc', color);
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    el.innerHTML = `<span class="tt-fring-pulse"></span><span class="tt-fring-core"><span class="tt-fring-badge"></span></span>`;
    layer.appendChild(el);
    return el;
  };

  pad.addEventListener('touchstart', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (locked) return;
    Array.from(e.changedTouches).forEach((t) => {
      if (activeFingers.has(t.identifier)) return;
      const { x, y } = getRelPos(t);
      const col = FINGER_RING_COLORS[(colorCursor++) % FINGER_RING_COLORS.length];
      const el = createRingEl(x, y, col);
      activeFingers.set(t.identifier, { id: t.identifier, x, y, color: col, el });
    });
    ttHaptic(6);
    startCountdownIfReady();
  }, { passive: false });

  pad.addEventListener('touchmove', (e) => {
    e.preventDefault();
    e.stopPropagation();
    Array.from(e.changedTouches).forEach((t) => {
      const f = activeFingers.get(t.identifier);
      if (!f) return;
      const { x, y } = getRelPos(t);
      f.x = x; f.y = y;
      f.el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });
  }, { passive: false });

  const handleTouchEnd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    Array.from(e.changedTouches).forEach((t) => {
      const f = activeFingers.get(t.identifier);
      if (!f) return;
      if (!locked) {
        f.el?.remove();
        activeFingers.delete(t.identifier);
      } else {
        f.lifted = true;
      }
    });
    if (locked) {
      const allLifted = Array.from(activeFingers.values()).every((f) => f.lifted) || e.touches.length === 0;
      if (allLifted) {
        scheduleTtTimer(() => resetPad(), 1100);
      }
    } else {
      startCountdownIfReady();
    }
  };

  pad.addEventListener('touchend', handleTouchEnd, { passive: false });
  pad.addEventListener('touchcancel', handleTouchEnd, { passive: false });
}

function runAnimatedStarterRoll() {
  if (tableToolsV6State.starterAnimating) return;
  const pool = getActiveTablePlayerPool();
  const sel = tableToolsState.starterSelected.filter((n) => pool.includes(n));
  if (sel.length < 2) return;

  const mode = tableToolsV6State.starterMode || 'single';
  if (mode === 'single') {
    runAnimatedOrbitalDial(sel);
    return;
  }

  clearTableToolsTimers();
  const shuffled = [...sel].sort(() => Math.random() - 0.5);
  if (mode === 'order') {
    tableToolsState.starterOrder = shuffled;
  } else {
    const half = Math.ceil(shuffled.length / 2);
    tableToolsV6State.starterTeams = [shuffled.slice(0, half), shuffled.slice(half)];
  }
  ttHaptic(14);
  refreshTableToolsModalBody();
}

// =========================================================================
// 4. VISTAS BENTO HUB Y SUB-HERRAMIENTAS
// =========================================================================
function renderBentoHubHtml() {
  const { list: compatGames, activePickTags } = getPickerCandidates();
  const pickedG = tableToolsState.pickedGameId ? games.find((x) => x.id === tableToolsState.pickedGameId) : null;
  const pool = getActiveTablePlayerPool();
  const scores = loadFreeScores();
  const sortedScores = [...scores].sort((a, b) => b.score - a.score);
  const lastDice = tableToolsV6State.diceLast;

  const activeFiltersCount =
    (tableToolsState.pickPlayers > 0 ? 1 : 0)
    + (tableToolsState.pickMaxTime > 0 ? 1 : 0)
    + ((tableToolsState.pickType || 'all') !== 'all' ? 1 : 0)
    + (tableToolsState.pickOnlyFavs ? 1 : 0)
    + activePickTags.length;

  return `
    <div class="bento-grid anim-in">
      <!-- 1. Hero Full-Width: ¿A qué jugar? -->
      <div class="bento-card bento-span-2 bento-hero-picker tt-swiss-hero cover-sheen" data-tt-nav="picker" role="button" tabindex="0">
        <div class="cover-watermark">${gameIconSvg('dice', 'w-20 h-20')}</div>
        <div class="flex items-start justify-between gap-3 relative z-10">
          <div class="min-w-0">
            <span class="bento-eyebrow is-gold font-mono-num">Decisor · ${activeFiltersCount > 0 ? `${activeFiltersCount} filtros` : 'Ludoteca completa'}</span>
            <h4 class="font-display text-lg font-extrabold text-white leading-tight mt-1">¿A qué jugar?</h4>
            <p class="text-[11px] text-white/75 mt-0.5 leading-snug">
              ${pickedG
                ? `Último sorteo: <strong class="text-amber-200">${esc(pickedG.name)}</strong>`
                : `Ruleta por jugadores, tiempo y mecánicas (${compatGames.length} juegos)`}
            </p>
          </div>
          <span class="bento-count-badge font-mono-num shrink-0">${compatGames.length}</span>
        </div>
        ${activePickTags.length > 0 ? `
          <div class="flex flex-wrap gap-1 mt-2.5 relative z-10">
            ${activePickTags.slice(0, 3).map((tid) => renderGameTagPillHtml(tid, { compact: true, onDark: true })).join('')}
          </div>
        ` : ''}
        <div class="flex items-center justify-between gap-2 mt-3.5 relative z-10">
          <button type="button" data-tt-action="quick-roll-game"
            class="btn-tap bento-hero-cta">
            ${gameIconSvg('dice', 'w-3.5 h-3.5 shrink-0')}
            <span>Girar ruleta</span>
          </button>
          <span class="text-[11px] font-bold text-white/80 inline-flex items-center gap-1">
            Filtros y tipos
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
          </span>
        </div>
      </div>

      <!-- 2. Mitad Izquierda: ¿Quién empieza? -->
      <button type="button" data-tt-nav="starter" class="btn-tap bento-card bento-tile tt-swiss-tile text-left">
        <div class="flex items-center justify-between gap-2">
          <span class="bento-icon-box is-emerald">
            ${gameIconSvg('crown', 'w-4 h-4')}
          </span>
          <svg class="w-3.5 h-3.5 text-inkMuted/60 dark:text-white/40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
        </div>
        <div class="mt-3">
          <div class="font-display text-sm font-extrabold text-ink dark:text-white leading-tight">¿Quién empieza?</div>
          <div class="text-[10.5px] text-inkMuted dark:text-white/55 mt-0.5 leading-snug">Dial orbital o dedos en mesa</div>
        </div>
        <div class="mt-3 flex items-center justify-between gap-1.5">
          <div class="avatar-stack">
            ${pool.slice(0, 4).map((n) => renderPlayerAvatarHtml(n, 'w-6 h-6 text-[8.5px] ring-1 ring-white dark:ring-[#131C19]')).join('')}
          </div>
          ${tableToolsState.starterWinner ? `
            <span class="font-mono-num px-2 py-0.5 rounded-md bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 text-[9.5px] font-extrabold truncate max-w-[74px]">${esc(tableToolsState.starterWinner)}</span>
          ` : ''}
        </div>
      </button>

      <!-- 3. Mitad Derecha: Dados y Moneda 3D -->
      <div class="bento-card bento-tile tt-swiss-tile text-left" data-tt-nav="dice" role="button" tabindex="0">
        <div class="flex items-center justify-between gap-2">
          <span class="bento-icon-box is-amber">
            ${gameIconSvg('dice', 'w-4 h-4')}
          </span>
          ${lastDice ? `
            <span class="font-mono-num px-2 py-0.5 rounded-md bg-amber-500/14 text-amber-800 dark:text-amber-300 text-[10px] font-extrabold tabular-nums">${esc(lastDice.label)}: ${esc(lastDice.value)}</span>
          ` : `<svg class="w-3.5 h-3.5 text-inkMuted/60 dark:text-white/40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`}
        </div>
        <div class="mt-3">
          <div class="font-display text-sm font-extrabold text-ink dark:text-white leading-tight">Dados y Moneda</div>
          <div class="text-[10.5px] text-inkMuted dark:text-white/55 mt-0.5 leading-snug">Cubo 3D, moneda y d4–d100</div>
        </div>
        <div class="mt-3 flex items-center gap-1.5">
          <button type="button" data-tt-action="quick-dice" data-kind="coin"
            class="btn-tap bento-mini-pill inline-flex items-center gap-1">
            ${gameIconSvg('coin', 'w-3 h-3 text-amber-600 dark:text-amber-300 shrink-0')}
            <span>Moneda</span>
          </button>
          <button type="button" data-tt-action="quick-dice" data-kind="d6"
            class="btn-tap bento-mini-pill inline-flex items-center gap-1">
            ${gameIconSvg('dice', 'w-3 h-3 text-inkMuted dark:text-white/70 shrink-0')}
            <span>d6</span>
          </button>
        </div>
      </div>

      <!-- 4. Full-Width Inferior: Marcador Libre -->
      <button type="button" data-tt-nav="score" class="btn-tap bento-card bento-span-2 bento-tile tt-swiss-tile text-left">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="bento-icon-box is-violet shrink-0">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>
            </span>
            <div class="min-w-0">
              <div class="font-display text-sm font-extrabold text-ink dark:text-white leading-tight">Marcador libre</div>
              <div class="text-[10.5px] text-inkMuted dark:text-white/55 mt-0.5">Contador universal · pasa directo al registro</div>
            </div>
          </div>
          <svg class="w-4 h-4 text-inkMuted/60 dark:text-white/40 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
        </div>
        <div class="mt-3 flex flex-wrap items-center gap-1.5">
          ${sortedScores.slice(0, 4).map((p, idx) => `
            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-canvas dark:bg-surfaceDark border border-black/[0.06] dark:border-white/10 text-[11px] font-bold text-ink dark:text-white">
              <span class="w-2 h-2 rounded-full shrink-0" style="background:${getPlayerColor(p.name)};"></span>
              <span class="truncate max-w-[68px]">${esc(p.name)}</span>
              <strong class="font-mono-num tabular-nums ${idx === 0 && p.score > 0 ? 'text-emeraldBrand dark:text-emerald-300' : 'text-inkMuted dark:text-white/65'}">${p.score}</strong>
            </span>
          `).join('')}
        </div>
      </button>
    </div>
  `;
}

function renderSubBackBar(title, badge = '') {
  return `
    <div class="flex items-center justify-between gap-2 mb-3">
      <button type="button" data-tt-nav="hub"
        class="btn-tap inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 text-[11px] font-extrabold text-inkMuted dark:text-white/75 hover:text-ink dark:hover:text-white">
        <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        <span>Utilidades</span>
      </button>
      <div class="flex items-center gap-1.5">
        <span class="font-display text-xs font-extrabold text-ink dark:text-white">${esc(title)}</span>
        ${badge ? `<span class="font-mono-num px-2 py-0.5 rounded-md bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 text-[10px] font-extrabold tabular-nums">${esc(badge)}</span>` : ''}
      </div>
    </div>
  `;
}

function renderPickerSubViewHtml() {
  const { list, baseWithoutTags, activePickTags, lastPlayedMap, activeShelfProf } = getPickerCandidates();
  const activeTagSet = new Set(activePickTags);
  const isRolling = Boolean(tableToolsV6State.pickerRolling);
  const morphTargetG = tableToolsV6State.pickerMorphedWinnerId
    ? games.find((x) => x.id === tableToolsV6State.pickerMorphedWinnerId)
    : null;
  const pickedG = (!isRolling && tableToolsState.pickedGameId && list.some((x) => x.id === tableToolsState.pickedGameId))
    ? games.find((x) => x.id === tableToolsState.pickedGameId)
    : null;

  const playerOpts = [
    { v: 0, l: 'Cualq.' }, { v: 1, l: '1' }, { v: 2, l: '2' }, { v: 3, l: '3' },
    { v: 4, l: '4' }, { v: 5, l: '5' }, { v: 6, l: '6+' },
  ];
  const timeOpts = [
    { v: 0, l: 'Cualq.' }, { v: 15, l: '≤15m' }, { v: 30, l: '≤30m' },
    { v: 45, l: '≤45m' }, { v: 60, l: '≤60m' }, { v: 61, l: '60m+' },
  ];
  const typeOpts = [
    { v: 'all', l: 'Todos' }, { v: 'competitive', l: 'Competitivo' },
    { v: 'coop', l: 'Coop' }, { v: 'solo', l: 'Solitario' },
  ];

  const tagCatalog = typeof GAME_TAG_CATALOG !== 'undefined' ? GAME_TAG_CATALOG : [];
  const tagCounts = {};
  tagCatalog.forEach((t) => { tagCounts[t.id] = 0; });
  baseWithoutTags.forEach((g) => {
    const gt = typeof getGameTags === 'function' ? getGameTags(g) : [];
    gt.forEach((tid) => {
      if (tagCounts[tid] !== undefined) tagCounts[tid] += 1;
    });
  });

  const rerollIcoSvg = '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>';
  let stageHtml = '';
  if (isRolling && morphTargetG) {
    stageHtml = `
      <div id="tt-picker-stage" class="tt-morph-stage anim-in" style="--win-c1:${morphTargetG.color}; --win-c2:${morphTargetG.color2 || morphTargetG.color};">
        <div class="tt-morph-top-rail" aria-hidden="true"></div>
        <div class="tt-morph-bg-win" aria-hidden="true"></div>
        <div class="tt-morph-bloom" aria-hidden="true"></div>
        <div class="tt-morph-wm" aria-hidden="true">${gameIconSvg(morphTargetG.icon, 'tt-morph-wm-svg')}</div>
        <button type="button" data-tt-action="roll-game" class="btn-tap tt-morph-respin" title="Girar otro juego" aria-label="Girar otro juego">
          ${rerollIcoSvg}
        </button>
        <div id="tt-reel-top-lbl" class="tt-reel-header-lbl font-mono-num">
          Girando ruleta…
        </div>
        <div id="tt-reel-window" class="tt-reel-window relative z-10">
          <div id="tt-reel-focus-frame" class="tt-reel-focus-frame" aria-hidden="true">
            <span class="tt-reel-pip is-top"></span>
            <span class="tt-reel-pip is-bot"></span>
          </div>
          <div id="tt-reel-track" class="tt-reel-track">
            ${(tableToolsV6State.pickerReelItems || []).map((g, idx) => `
              <div class="tt-reel-card" data-reel-idx="${idx}" style="--g-c:${g.color};">
                <span class="tt-reel-ico" style="background:${g.color};">${gameIconSvg(g.icon, 'w-5 h-5')}</span>
                <span class="tt-reel-name">${esc(getCompactGameName(g))}</span>
                <span class="tt-reel-dur font-mono-num">${g.defaultDuration || 30}m</span>
              </div>
            `).join('')}
          </div>
        </div>
        <div id="tt-morph-reveal" class="tt-morph-reveal relative z-10"></div>
      </div>
    `;
  } else if (pickedG) {
    stageHtml = `
      <div id="tt-picker-stage" class="tt-morph-stage is-morphed anim-in" style="--win-c1:${pickedG.color}; --win-c2:${pickedG.color2 || pickedG.color};">
        <div class="tt-morph-top-rail" aria-hidden="true"></div>
        <div class="tt-morph-bg-win" aria-hidden="true"></div>
        <div class="tt-morph-bloom" aria-hidden="true"></div>
        <div class="tt-morph-wm" aria-hidden="true">${gameIconSvg(pickedG.icon, 'tt-morph-wm-svg')}</div>
        <button type="button" data-tt-action="roll-game" class="btn-tap tt-morph-respin" title="Girar otro juego" aria-label="Girar otro juego">
          ${rerollIcoSvg}
        </button>
        <div class="relative z-10 flex justify-center mb-2">
          <div class="tt-morph-win-emblem">
            ${gameIconSvg(pickedG.icon, 'w-6 h-6')}
          </div>
        </div>
        <div id="tt-morph-reveal" class="tt-morph-reveal relative z-10">
          ${renderMorphWinnerRevealInnerHtml(pickedG, lastPlayedMap)}
        </div>
      </div>
    `;
  }

  return `
    <div class="space-y-3.5 anim-in">
      ${renderSubBackBar('¿A qué jugar?', `${list.length} disp.`)}

      ${stageHtml}

      <button type="button" data-tt-action="roll-game" data-tt-main-roll="1" ${list.length === 0 || isRolling ? 'disabled' : ''}
        class="btn-tap w-full py-3 px-4 rounded-xl font-display text-sm font-extrabold disabled:opacity-45 ${pickedG && !isRolling ? 'tt-reroll-secondary' : 'btn-primary-pro text-white'}">
        ${isRolling
          ? 'Girando ruleta…'
          : (list.length > 0
              ? (pickedG ? `Girar otra vez (${list.length} ${list.length === 1 ? 'juego' : 'juegos'})` : `Girar ruleta (${list.length} ${list.length === 1 ? 'juego' : 'juegos'})`)
              : 'Ningún juego cumple los filtros')}
      </button>

      <div class="tt-panel-card space-y-3">
        <div class="space-y-1.5">
          <div class="font-mono-num text-[9.5px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/50">Jugadores</div>
          <div class="flex flex-wrap gap-1.5">
            ${playerOpts.map((o) => `
              <button type="button" data-tt-filter="pickPlayers" data-val="${o.v}"
                class="btn-tap tt-chip ${tableToolsState.pickPlayers === o.v ? 'is-active' : ''}">
                ${o.l}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="space-y-1.5">
          <div class="font-mono-num text-[9.5px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/50">Tiempo disponible</div>
          <div class="flex flex-wrap gap-1.5">
            ${timeOpts.map((o) => `
              <button type="button" data-tt-filter="pickMaxTime" data-val="${o.v}"
                class="btn-tap tt-chip ${tableToolsState.pickMaxTime === o.v ? 'is-active' : ''}">
                ${o.l}
              </button>
            `).join('')}
          </div>
        </div>

        ${tagCatalog.length > 0 ? `
          <div class="space-y-1.5 pt-2 border-t border-black/[0.06] dark:border-white/[0.08]">
            <div class="flex items-center justify-between gap-2">
              <span class="font-mono-num text-[9.5px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/50">Tipo / Mecánica</span>
              ${activePickTags.length > 0 ? `
                <button type="button" data-tt-clear-tags="1" class="btn-tap text-[10.5px] font-extrabold text-coralBrand">
                  Limpiar (${activePickTags.length})
                </button>
              ` : ''}
            </div>
            <div class="flex flex-wrap gap-1.5">
              ${tagCatalog.map((tag) => {
                const isSel = activeTagSet.has(tag.id);
                const cnt = tagCounts[tag.id] || 0;
                const styleStr = `--mt-col:${tag.color}; --mt-txt-l:${tag.textLight}; --mt-txt-d:${tag.textDark};`;
                return `
                  <button type="button" data-tt-tag="${esc(tag.id)}"
                    class="mech-tag btn-tap ${isSel ? 'is-active' : ''} ${cnt === 0 && !isSel ? 'opacity-40' : ''}"
                    style="${styleStr}">
                    <span>${esc(tag.label)}</span>
                    <span class="font-mono-num text-[9px] opacity-70 ml-0.5">${cnt}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}

        <div class="flex flex-wrap gap-1.5 pt-2 border-t border-black/[0.06] dark:border-white/[0.08]">
          ${typeOpts.map((o) => `
            <button type="button" data-tt-filter="pickType" data-val="${o.v}"
              class="btn-tap tt-chip ${tableToolsState.pickType === o.v ? 'is-active' : ''}">
              ${o.l}
            </button>
          `).join('')}
          <button type="button" data-tt-toggle="pickOnlyFavs"
            class="btn-tap tt-chip ${tableToolsState.pickOnlyFavs ? 'is-gold' : ''}">
            <span class="star-glyph">★</span> Favoritos
          </button>
          <button type="button" data-tt-toggle="pickDustyFirst"
            class="btn-tap tt-chip ${tableToolsState.pickDustyFirst ? 'is-active' : ''}">
            Sin jugar hace tiempo
          </button>
          ${typeof getExternalGames === 'function' && getExternalGames().length > 0 ? `
            <button type="button" data-tt-toggle="pickIncludeExternal"
              class="btn-tap tt-chip ${isPickerExternalEnabled() ? 'is-active' : ''}">
              + De amigos (${getExternalGames().length})
            </button>
          ` : ''}
        </div>
      </div>

      ${list.length > 0 ? `
        <div class="space-y-1.5">
          <div class="px-0.5 font-mono-num text-[10px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/50">
            Compatibles (${list.length})
          </div>
          <div class="space-y-1.5 tt-compat-scroll pr-0.5">
            ${list.map((g) => {
              const gTags = typeof getGameTags === 'function' ? getGameTags(g).slice(0, 3) : [];
              return `
                <button type="button" data-tt-action="use-picked-game" data-game-id="${esc(g.id)}"
                  class="btn-tap w-full p-2.5 rounded-xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.07] dark:border-white/10 flex items-center justify-between gap-2.5 text-left">
                  <span class="flex items-center gap-2.5 min-w-0 flex-1">
                    <span class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                      style="background:${g.color}18; color:${g.color}; box-shadow: inset 0 0 0 1px ${g.color}28;">
                      ${gameIconSvg(g.icon, 'w-4 h-4')}
                    </span>
                    <span class="min-w-0 flex-1">
                      <span class="block text-xs font-extrabold text-ink dark:text-white truncate">
                        ${isGameFavoriteFor(g, activeShelfProf.key) ? '<span class="star-glyph text-goldBrand">★</span> ' : ''}${esc(g.name)}
                      </span>
                      <span class="block font-mono-num text-[10px] text-inkMuted dark:text-white/55 tabular-nums mt-0.5">
                        ${g.defaultDuration || 30}m · ${esc(getGameLastPlayedBadge(g.id, lastPlayedMap))}
                      </span>
                      ${gTags.length > 0 ? `
                        <span class="flex flex-wrap gap-1 mt-1">
                          ${gTags.map((tid) => renderGameTagPillHtml(tid, { compact: true })).join('')}
                        </span>
                      ` : ''}
                    </span>
                  </span>
                  <svg class="w-3.5 h-3.5 text-inkMuted/60 dark:text-white/40 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><path d="m9 18 6-6-6-6"/></svg>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

function renderStarterSubViewHtml() {
  const pool = getActiveTablePlayerPool();
  if (tableToolsState.starterSelected.length === 0 && pool.length > 0) {
    tableToolsState.starterSelected = [...pool];
  }
  const selected = tableToolsState.starterSelected.filter((n) => pool.includes(n));
  const mode = tableToolsV6State.starterMode || 'single';
  const isAnim = Boolean(tableToolsV6State.starterAnimating);
  const fSub = tableToolsV6State.fingerSubMode || 'single';
  const circ = (2 * Math.PI * 30).toFixed(2);

  return `
    <div class="space-y-3.5 anim-in">
      ${renderSubBackBar('¿Quién empieza?', mode === 'fingers' ? 'Multitouch' : `${selected.length} jug.`)}

      <div class="tt-seg-bar grid grid-cols-4 gap-1 p-1 rounded-xl">
        ${[
          { id: 'single',  l: 'Dial' },
          { id: 'fingers', l: 'Dedos' },
          { id: 'order',   l: 'Orden' },
          { id: 'teams',   l: 'Equipos' },
        ].map((m) => `
          <button type="button" data-tt-action="set-starter-mode" data-val="${m.id}"
            class="btn-tap tt-seg-btn ${mode === m.id ? 'is-active' : ''}">
            ${m.l}
          </button>
        `).join('')}
      </div>

      ${mode === 'fingers' ? `
        <div class="space-y-2.5 anim-in">
          <div class="flex items-center justify-center gap-1.5">
            ${[
              { id: 'single', l: '1 ganador' },
              { id: 'order',  l: 'Orden' },
              { id: 'teams',  l: '2 Equipos' },
            ].map((sm) => `
              <button type="button" data-tt-action="set-finger-submode" data-val="${sm.id}"
                class="btn-tap tt-chip ${fSub === sm.id ? 'is-active' : ''}">
                ${sm.l}
              </button>
            `).join('')}
          </div>

          <div id="tt-touch-pad" class="tt-touch-pad">
            <div class="tt-touch-center-ring" aria-hidden="true">
              <svg class="w-16 h-16 -rotate-90" viewBox="0 0 72 72">
                <circle cx="36" cy="36" r="30" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="3"/>
                <circle id="tt-touch-countdown-ring" cx="36" cy="36" r="30" fill="none" stroke="#FBBF24" stroke-width="3.2"
                  stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${circ}"/>
              </svg>
            </div>
            <div id="tt-touch-rings" class="tt-touch-rings"></div>
            <div id="tt-touch-status" class="tt-touch-status font-mono-num">
              Apoyad 2 o más dedos a la vez en el lienzo
            </div>
          </div>
          <p class="text-[10.5px] text-center text-inkMuted dark:text-white/50">
            Pon el móvil en el centro de la mesa · cada jugador apoya un dedo hasta que se complete el aro dorado.
          </p>
        </div>
      ` : `
        ${mode === 'single' && selected.length >= 2 ? `
          <div id="tt-dial-stage" class="tt-chrono-stage stats-hero-dark rounded-[20px] text-white anim-in ${!isAnim && tableToolsState.starterWinner && selected.includes(tableToolsState.starterWinner) ? 'has-winner' : ''}"
            style="${!isAnim && tableToolsState.starterWinner && selected.includes(tableToolsState.starterWinner) ? `--dial-win-col:${getPlayerColor(tableToolsState.starterWinner)};` : ''}">
            ${renderOrbitalDialSvgHtml(selected, tableToolsV6State.dialAngle, tableToolsState.starterWinner, isAnim)}
          </div>
        ` : ''}

        ${mode === 'order' && tableToolsState.starterOrder.length > 0 ? `
          <div class="tt-panel-card space-y-2 anim-in">
            <div class="font-mono-num text-[9.5px] font-bold uppercase tracking-wider text-emeraldBrand dark:text-emerald-300">Orden de turnos</div>
            <div class="space-y-1.5">
              ${tableToolsState.starterOrder.map((nm, i) => `
                <div class="tt-stagger-row flex items-center gap-2.5 p-2 rounded-xl bg-canvas/75 dark:bg-surfaceDark" style="animation-delay:${i * 80}ms;">
                  <span class="tt-order-rank font-mono-num ${i === 0 ? 'is-first' : ''}">${i + 1}</span>
                  ${renderPlayerAvatarHtml(nm, 'w-7 h-7 text-[10px]')}
                  <span class="text-xs font-extrabold text-ink dark:text-white">${esc(nm)}</span>
                  ${i === 0 ? `<span class="ml-auto text-amber-500">${gameIconSvg('crown', 'w-3.5 h-3.5')}</span>` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        ${mode === 'teams' && tableToolsV6State.starterTeams[0].length > 0 ? `
          <div class="grid grid-cols-2 gap-2 anim-in">
            ${[0, 1].map((tIdx) => `
              <div class="tt-stagger-row tt-panel-card space-y-2" style="border-top: 2.5px solid ${tIdx === 0 ? '#10B981' : '#F59E0B'}; animation-delay:${tIdx * 110}ms;">
                <div class="font-mono-num text-[10px] font-extrabold uppercase tracking-wider ${tIdx === 0 ? 'text-emeraldBrand dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'}">Equipo ${tIdx === 0 ? 'A' : 'B'}</div>
                <div class="space-y-1.5">
                  ${tableToolsV6State.starterTeams[tIdx].map((nm) => `
                    <div class="flex items-center gap-1.5 text-xs font-bold text-ink dark:text-white">
                      ${renderPlayerAvatarHtml(nm, 'w-5 h-5 text-[8.5px]')}
                      <span class="truncate">${esc(nm)}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        <button id="tt-starter-roll-btn" type="button" data-tt-action="roll-starter" ${selected.length < 2 || isAnim ? 'disabled' : ''}
          class="btn-tap btn-primary-pro w-full py-3 px-4 rounded-xl text-white font-display text-sm font-extrabold disabled:opacity-45">
          ${isAnim
            ? 'Girando dial…'
            : (mode === 'single' ? 'Girar dial orbital' : (mode === 'order' ? 'Sortear orden completo' : 'Formar 2 equipos al azar'))}
        </button>

        <div class="tt-panel-card space-y-2.5">
          <div class="font-mono-num text-[9.5px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/50">Jugadores en mesa</div>
          <div class="flex flex-wrap gap-1.5">
            ${pool.map((name) => {
              const on = selected.includes(name);
              const col = getPlayerColor(name);
              return `
                <button type="button" data-tt-action="toggle-starter-player" data-name="${esc(name)}"
                  class="btn-tap inline-flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full text-xs font-bold border transition-all ${on ? 'text-ink dark:text-white' : 'opacity-45 bg-canvas dark:bg-surfaceDark border-transparent text-inkMuted'}"
                  style="${on ? `background:${col}16; border-color:${col}50;` : ''}">
                  ${renderPlayerAvatarHtml(name, 'w-6 h-6 text-[9px]')}
                  <span>${esc(name)}</span>
                </button>
              `;
            }).join('')}
          </div>
          <div class="flex items-center gap-1.5 pt-1">
            <input id="tt-starter-add-input" type="text" maxlength="20" placeholder="Añadir invitado..."
              class="flex-1 h-9 input-pro rounded-xl px-3 text-xs font-semibold text-ink dark:text-white outline-none" />
            <button type="button" data-tt-action="add-starter-guest"
              class="btn-tap h-9 px-3 rounded-xl bg-emeraldBrand/14 text-emeraldBrand dark:text-emerald-300 text-xs font-extrabold">
              + Añadir
            </button>
          </div>
        </div>
      `}
    </div>
  `;
}

function renderDiceSubViewHtml() {
  const last = tableToolsV6State.diceLast;
  const activeKind = last ? last.kind : 'd6';
  const diceOpts = [
    { id: 'coin', label: 'Moneda', sub: 'Cara / Cruz' },
    { id: 'd4', label: 'd4', sub: '1–4' },
    { id: 'd6', label: 'd6', sub: '1–6' },
    { id: '2d6', label: '2d6', sub: '2–12' },
    { id: 'd8', label: 'd8', sub: '1–8' },
    { id: 'd10', label: 'd10', sub: '1–10' },
    { id: 'd12', label: 'd12', sub: '1–12' },
    { id: 'd20', label: 'd20', sub: '1–20' },
    { id: 'd100', label: 'd100', sub: '1–100' },
  ];

  const critCls = !tableToolsV6State.diceRolling && last
    ? (last.isCrit ? 'is-crit' : (last.isFumble ? 'is-fumble' : ''))
    : '';

  let stage3dHtml = '';
  if (!last || activeKind === 'd6') {
    stage3dHtml = renderCube3dHtml('tt-cube-a', tableToolsV6State.cubeRotA, false);
  } else if (activeKind === '2d6') {
    stage3dHtml = `
      <div class="flex items-center justify-center gap-6">
        ${renderCube3dHtml('tt-cube-a', tableToolsV6State.cubeRotA, true)}
        ${renderCube3dHtml('tt-cube-b', tableToolsV6State.cubeRotB, true)}
      </div>
    `;
  } else if (activeKind === 'coin') {
    stage3dHtml = renderCoin3dHtml(tableToolsV6State.coinRotX);
  } else {
    stage3dHtml = renderPoly3dHtml(activeKind, last.value);
  }

  return `
    <div class="space-y-3.5 anim-in">
      ${renderSubBackBar('Dados y Moneda')}

      <div id="tt-dice-stage" data-tt-action="roll-dice" data-kind="${esc(activeKind)}" role="button" tabindex="0"
        class="tt-dice-stage stats-hero-dark rounded-[20px] text-center text-white relative overflow-hidden cursor-pointer ${critCls}">
        <div class="tt-dice-stage-inner relative z-10">
          <div class="tt-stage-3d-slot">
            ${stage3dHtml}
          </div>
          <div id="tt-dice-readout" class="tt-dice-readout mt-2.5 ${tableToolsV6State.diceRolling ? 'is-rolling' : ''}">
            ${renderDiceReadoutInnerHtml(last)}
          </div>
        </div>
      </div>

      <div class="grid grid-cols-3 gap-2">
        ${diceOpts.map((d) => `
          <button type="button" data-tt-action="roll-dice" data-kind="${d.id}"
            class="btn-tap p-3 rounded-xl bg-white dark:bg-surfaceDarkAlt border ${activeKind === d.id && last ? 'border-emeraldBrand/50 ring-1 ring-emeraldBrand/20' : 'border-black/[0.07] dark:border-white/10'} text-center">
            <div class="font-display text-sm font-extrabold text-ink dark:text-white">${d.label}</div>
            <div class="font-mono-num text-[10px] font-semibold text-inkMuted dark:text-white/50 mt-0.5">${d.sub}</div>
          </button>
        `).join('')}
      </div>

      ${tableToolsV6State.diceHistory.length > 1 ? `
        <div class="space-y-1.5">
          <div class="px-0.5 font-mono-num text-[9.5px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/50">Últimas tiradas</div>
          <div class="flex flex-wrap gap-1.5">
            ${tableToolsV6State.diceHistory.slice(1).map((h) => `
              <span class="font-mono-num px-2.5 py-1 rounded-lg bg-white dark:bg-surfaceDarkAlt border border-black/[0.07] dark:border-white/10 text-[10.5px] font-bold text-inkMuted dark:text-white/70 tabular-nums">
                ${esc(h.label)}: <strong class="text-ink dark:text-white">${esc(h.value)}</strong>
              </span>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

function renderScoreSubViewHtml() {
  const scores = loadFreeScores();
  const maxVal = scores.length > 0 ? Math.max(...scores.map((s) => s.score)) : 0;
  const minVal = scores.length > 0 ? Math.min(...scores.map((s) => s.score)) : 0;
  const leaderCount = scores.filter((s) => s.score === maxVal).length;
  const hasSoleLeader = scores.length > 1 ? (maxVal > minVal && leaderCount === 1) : maxVal > 0;
  const pulse = tableToolsV6State.lastScorePulse && (Date.now() - tableToolsV6State.lastScorePulse.ts < 800)
    ? tableToolsV6State.lastScorePulse
    : null;

  return `
    <div class="space-y-3.5 anim-in">
      ${renderSubBackBar('Marcador libre', `${scores.length} jug.`)}

      <div class="space-y-2.5">
        ${scores.map((p, idx) => {
          const isLeader = hasSoleLeader && p.score === maxVal;
          const col = getPlayerColor(p.name);
          const showPop = pulse && pulse.idx === idx;
          return `
            <div class="wiz-card" style="--p-col:${col};">
              <div class="p-3 space-y-2.5">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2 min-w-0">
                    ${renderPlayerAvatarHtml(p.name, 'w-8 h-8 text-[10px]')}
                    <div class="flex items-center gap-1.5 min-w-0">
                      ${isLeader ? `<span class="star-glyph text-amber-500 text-xs shrink-0">★</span>` : ''}
                      <span class="font-display text-sm font-extrabold text-ink dark:text-white truncate">${esc(p.name)}</span>
                    </div>
                  </div>
                  <div class="flex items-center gap-2 shrink-0 relative">
                    ${showPop ? `
                      <span class="tt-pop-delta font-mono-num ${pulse.delta > 0 ? 'is-pos' : 'is-neg'}">${pulse.delta > 0 ? `+${pulse.delta}` : pulse.delta}</span>
                    ` : ''}
                    <span class="font-display text-2xl font-extrabold tabular-nums" style="color:${col};">${p.score}</span>
                    ${scores.length > 1 ? `
                      <button type="button" data-tt-action="score-remove" data-idx="${idx}"
                        class="btn-tap w-7 h-7 rounded-lg flex items-center justify-center text-inkMuted/60 hover:text-coralBrand" aria-label="Quitar">✕</button>
                    ` : ''}
                  </div>
                </div>
                <div class="grid grid-cols-5 gap-1.5">
                  ${[-5, -1, 1, 5, 10].map((d) => `
                    <button type="button" data-tt-action="score-step" data-idx="${idx}" data-delta="${d}"
                      class="btn-tap h-9 rounded-lg font-mono-num text-xs font-extrabold tabular-nums border ${d > 0 ? 'bg-emeraldBrand/10 border-emeraldBrand/22 text-emeraldBrand dark:text-emerald-300' : 'bg-canvas dark:bg-surfaceDark border-black/[0.07] dark:border-white/10 text-inkMuted dark:text-white/70'}">
                      ${d > 0 ? `+${d}` : d}
                    </button>
                  `).join('')}
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="flex items-center gap-1.5">
        <input id="tt-score-add-input" type="text" maxlength="20" placeholder="Añadir jugador al marcador..."
          class="flex-1 h-9 input-pro rounded-xl px-3 text-xs font-semibold text-ink dark:text-white outline-none" />
        <button type="button" data-tt-action="score-add-player"
          class="btn-tap h-9 px-3 rounded-xl bg-emeraldBrand/14 text-emeraldBrand dark:text-emerald-300 text-xs font-extrabold">
          + Jugador
        </button>
      </div>

      <div class="grid grid-cols-2 gap-2 pt-1">
        <button type="button" data-tt-action="score-reset"
          class="btn-tap py-2.5 px-3 rounded-xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/12 text-xs font-bold text-inkMuted dark:text-white/75">
          Reiniciar a 0
        </button>
        <button type="button" data-tt-action="score-apply-draft"
          class="btn-tap btn-primary-pro py-2.5 px-3 rounded-xl text-white text-xs font-extrabold">
          Pasar al registro →
        </button>
      </div>
    </div>
  `;
}

function renderTableToolsBodyHtml() {
  const v = tableToolsV6State.view || 'hub';
  if (v === 'picker') return renderPickerSubViewHtml();
  if (v === 'starter') return renderStarterSubViewHtml();
  if (v === 'dice') return renderDiceSubViewHtml();
  if (v === 'score') return renderScoreSubViewHtml();
  return renderBentoHubHtml();
}

function refreshTableToolsModalBody() {
  const bodyEl = document.getElementById('modal-body');
  if (!bodyEl) return;
  bodyEl.innerHTML = renderTableToolsBodyHtml();
  if (tableToolsV6State.view === 'starter' && tableToolsV6State.starterMode === 'fingers') {
    bindFingerPadEvents();
  }
}

function openTableToolsModal(initialTab = null) {
  clearTableToolsTimers();
  if (initialTab === 'picker' || initialTab === 'starter' || initialTab === 'dice' || initialTab === 'score') {
    tableToolsV6State.view = initialTab;
  } else {
    tableToolsV6State.view = 'hub';
  }

  openModal({
    title: 'Utilidades de Mesa',
    subtitle: 'Ruleta, cronómetro inicial, dados 3D y marcador libre',
    bodyHtml: renderTableToolsBodyHtml(),
    actions: [{ label: 'Cerrar' }],
  });

  if (tableToolsV6State.view === 'starter' && tableToolsV6State.starterMode === 'fingers') {
    bindFingerPadEvents();
  }

  const bodyEl = document.getElementById('modal-body');
  if (!bodyEl) return;

  bodyEl.onclick = (e) => {
    const actEl = e.target.closest('[data-tt-action]');
    if (actEl) {
      e.stopPropagation();
      const act = actEl.dataset.ttAction;
      if (act === 'quick-roll-game' || act === 'roll-game') {
        runAnimatedGameRoulette();
        return;
      }
      if (act === 'use-picked-game') {
        clearTableToolsTimers();
        const gid = actEl.dataset.gameId;
        if (gid) {
          const g = typeof selectDraftGame === 'function'
            ? selectDraftGame(gid, { cancelEdit: true })
            : (() => {
                const gm = getGameById(gid);
                draft.gameId = gm.id;
                draft.duration = gm.defaultDuration || 30;
                saveDraftLocal();
                return gm;
              })();
          closeModal();
          switchTab('log', { resetScroll: true });
          if (g) showToast(`Listo para registrar ${g.name}`, 'success');
        }
        return;
      }
      if (act === 'quick-dice' || act === 'roll-dice') {
        runAnimatedDiceRoll(actEl.dataset.kind || 'd6');
        return;
      }
      if (act === 'set-starter-mode') {
        clearTableToolsTimers();
        tableToolsV6State.starterMode = actEl.dataset.val || 'single';
        refreshTableToolsModalBody();
        return;
      }
      if (act === 'set-finger-submode') {
        clearTableToolsTimers();
        tableToolsV6State.fingerSubMode = actEl.dataset.val || 'single';
        refreshTableToolsModalBody();
        return;
      }
      if (act === 'toggle-starter-player') {
        clearTableToolsTimers();
        const nm = actEl.dataset.name;
        const idx = tableToolsState.starterSelected.indexOf(nm);
        if (idx >= 0) tableToolsState.starterSelected.splice(idx, 1);
        else tableToolsState.starterSelected.push(nm);
        refreshTableToolsModalBody();
        return;
      }
      if (act === 'add-starter-guest') {
        const inp = document.getElementById('tt-starter-add-input');
        const val = (inp?.value || '').trim();
        if (val) {
          if (!tableToolsState.starterCustomPlayers.includes(val)) tableToolsState.starterCustomPlayers.push(val);
          if (!tableToolsState.starterSelected.includes(val)) tableToolsState.starterSelected.push(val);
          refreshTableToolsModalBody();
        }
        return;
      }
      if (act === 'roll-starter') {
        runAnimatedStarterRoll();
        return;
      }
      if (act === 'score-step') {
        const scores = loadFreeScores();
        const idx = Number(actEl.dataset.idx);
        const delta = Number(actEl.dataset.delta) || 0;
        if (scores[idx]) {
          scores[idx].score += delta;
          tableToolsV6State.lastScorePulse = { idx, delta, ts: Date.now() };
          saveFreeScores();
          ttHaptic(5);
          refreshTableToolsModalBody();
        }
        return;
      }
      if (act === 'score-remove') {
        const scores = loadFreeScores();
        const idx = Number(actEl.dataset.idx);
        if (scores.length > 1 && scores[idx]) {
          scores.splice(idx, 1);
          saveFreeScores();
          refreshTableToolsModalBody();
        }
        return;
      }
      if (act === 'score-add-player') {
        const inp = document.getElementById('tt-score-add-input');
        const val = (inp?.value || '').trim();
        if (val) {
          const scores = loadFreeScores();
          scores.push({ name: val, score: 0 });
          saveFreeScores();
          refreshTableToolsModalBody();
        }
        return;
      }
      if (act === 'score-reset') {
        const scores = loadFreeScores();
        scores.forEach((p) => { p.score = 0; });
        tableToolsV6State.lastScorePulse = null;
        saveFreeScores();
        refreshTableToolsModalBody();
        return;
      }
      if (act === 'score-apply-draft') {
        clearTableToolsTimers();
        const scores = loadFreeScores();
        if (draft.editingMatchId) {
          resetAllCalculators();
          draft = createEmptyDraft(draft.gameId);
        } else {
          draft.calcSnapshot = null;
          draft.scoreBreakdown = null;
          draft.harmoniesBreakdown = null;
        }
        draft.players = scores.map((p) => ({ name: p.name, score: String(p.score), winner: false, tag: '' }));
        draft.manualWinnerOverride = false;
        syncAutoWinners();
        saveDraftLocal();
        closeModal();
        switchTab('log', { resetScroll: true });
        showToast('Puntuaciones pasadas al registro', 'success');
        return;
      }
    }

    if (e.target.closest('[data-tt-clear-tags]')) {
      clearTableToolsTimers();
      tableToolsState.pickTags = [];
      ttHaptic(5);
      refreshTableToolsModalBody();
      return;
    }
    const tagEl = e.target.closest('[data-tt-tag]');
    if (tagEl) {
      clearTableToolsTimers();
      const tid = tagEl.dataset.ttTag;
      if (!Array.isArray(tableToolsState.pickTags)) tableToolsState.pickTags = [];
      const i = tableToolsState.pickTags.indexOf(tid);
      if (i >= 0) tableToolsState.pickTags.splice(i, 1);
      else tableToolsState.pickTags.push(tid);
      ttHaptic(5);
      refreshTableToolsModalBody();
      return;
    }

    const filtEl = e.target.closest('[data-tt-filter]');
    if (filtEl) {
      clearTableToolsTimers();
      const key = filtEl.dataset.ttFilter;
      const val = filtEl.dataset.val;
      tableToolsState[key] = (key === 'pickPlayers' || key === 'pickMaxTime') ? Number(val) : val;
      refreshTableToolsModalBody();
      return;
    }
    const togEl = e.target.closest('[data-tt-toggle]');
    if (togEl) {
      clearTableToolsTimers();
      const key = togEl.dataset.ttToggle;
      if (key === 'pickIncludeExternal') {
        const nextVal = !isPickerExternalEnabled();
        tableToolsV6State.pickExternalOverride = nextVal;
        tableToolsState.pickIncludeExternal = nextVal;
      } else {
        tableToolsState[key] = !tableToolsState[key];
      }
      refreshTableToolsModalBody();
      return;
    }

    const navEl = e.target.closest('[data-tt-nav]');
    if (navEl) {
      clearTableToolsTimers();
      tableToolsV6State.view = navEl.dataset.ttNav || 'hub';
      refreshTableToolsModalBody();
      return;
    }
  };
}

window.openTableToolsModal = openTableToolsModal;
