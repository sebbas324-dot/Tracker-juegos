// Ludoteca v8.2 — Fase 2: Registrar Estructural (Tira Compacta, Hoja Marcador y Barra de Telemetría)
// =========================================================================
// 9. TAB 1: REGISTRAR PARTIDA (FLUJO ULTRARRÁPIDO SIN SCROLL)
// =========================================================================
function syncAutoWinners() {
  const g = getGameById(draft.gameId);
  const effScoring = getEffectiveScoringType(g);
  if (effScoring === 'winner_only' && !g.allowMultiWinner) {
    let foundFirst = false;
    draft.players.forEach((p) => {
      if (p.winner) {
        if (foundFirst) p.winner = false;
        else foundFirst = true;
      }
    });
    return;
  }
  if (effScoring !== 'points' || draft.manualWinnerOverride) return;
  const numeric = draft.players.map((p) => (p.score === '' || p.score === null ? null : Number(p.score)));
  const valid = numeric.filter((n) => n !== null && !isNaN(n));
  if (valid.length === 0) {
    draft.players.forEach((p) => { p.winner = false; });
    return;
  }
  const bestVal = g.lowestWins ? Math.min(...valid) : Math.max(...valid);
  draft.players.forEach((p, idx) => {
    p.winner = numeric[idx] !== null && numeric[idx] === bestVal;
  });
}

function getLogGameActivityMaps() {
  const playCountsByGame = {};
  const lastPlayedStamp = {};
  matchHistory.forEach((m) => {
    playCountsByGame[m.gameId] = (playCountsByGame[m.gameId] || 0) + 1;
    const stamp = `${String(m.date || '').slice(0, 10)}|${String(Number(m.createdAtMs) || 0).padStart(15, '0')}`;
    if (!lastPlayedStamp[m.gameId] || stamp > lastPlayedStamp[m.gameId]) {
      lastPlayedStamp[m.gameId] = stamp;
    }
  });
  return { playCountsByGame, lastPlayedStamp };
}

function getLogOrderedGames(mode = 'recent', searchQuery = '', opts = {}) {
  const { playCountsByGame, lastPlayedStamp } = getLogGameActivityMaps();
  const activeShelfProf = getActiveShelfProfile();
  const q = String(searchQuery || '').trim().toLowerCase();
  const includeExternal = opts.includeExternal !== undefined
    ? Boolean(opts.includeExternal)
    : (typeof isFriendGamesIncludedNow === 'function' && isFriendGamesIncludedNow());

  let list = games.filter((g) => {
    const isExt = typeof isExternalGame === 'function' && isExternalGame(g);
    if (q) {
      const ownerBlob = String(g.ownerName || '').toLowerCase();
      return g.name.toLowerCase().includes(q)
        || getCompactGameName(g).toLowerCase().includes(q)
        || (g.tagline || '').toLowerCase().includes(q)
        || (isExt && ownerBlob.includes(q));
    }
    if (mode === 'external') return isExt;
    if (isExt && !includeExternal && mode !== 'all_with_ext') return false;
    if (mode === 'favorites') return isGameFavoriteFor(g, activeShelfProf.key);
    if (mode === 'calc') return Boolean(g.quickCalc);
    return true;
  });

  if (!q && (mode === 'recent' || mode === 'favorites' || mode === 'external')) {
    list = [...list].sort((a, b) => {
      const sA = lastPlayedStamp[a.id] || '';
      const sB = lastPlayedStamp[b.id] || '';
      if (sA && sB) return sB.localeCompare(sA);
      if (sA) return -1;
      if (sB) return 1;
      return (playCountsByGame[b.id] || 0) - (playCountsByGame[a.id] || 0) || a.name.localeCompare(b.name, 'es');
    });
  } else if ((mode === 'all' || mode === 'all_with_ext') && !q) {
    list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'es'));
  }

  return { list, playCountsByGame, lastPlayedStamp, activeShelfProf };
}


const COOP_EXPEDIENTE_EXTRA_TYPES = new Set(['the_crew', 'take_time', 'themind', 'pandemic', 'sky_team']);
const LMOD_SVG_PILOT = `<svg width="11" height="11" class="lmod-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>`;
const LMOD_SVG_PILOT_MD = `<svg width="13" height="13" class="lmod-ico-md" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>`;
const LMOD_SVG_COPILOT = `<svg width="11" height="11" class="lmod-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="16.4 7.6 14 14 7.6 16.4 10 10 16.4 7.6" fill="currentColor" stroke="none"/></svg>`;
const LMOD_SVG_FELLOWSHIP = `<svg width="11" height="11" class="lmod-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/></svg>`;
const LMOD_SVG_SAURON = `<svg width="11" height="11" class="lmod-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12Z"/><ellipse cx="12" cy="12" rx="1.6" ry="4.4" fill="currentColor" stroke="none"/></svg>`;
const LMOD_SVG_SWAP = `<svg width="11" height="11" class="lmod-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/></svg>`;
const LMOD_SVG_INCIDENT = `<svg width="13" height="13" class="lmod-ico-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`;
const LMOD_SVG_ERAD = `<svg width="11" height="11" class="lmod-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M5.64 5.64 18.36 18.36"/></svg>`;
const LMOD_SVG_STAR = `<svg width="10" height="10" class="lmod-star-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.35l2.96 5.98 6.6.96-4.78 4.65 1.13 6.57L12 17.4l-5.91 3.11 1.13-6.57-4.78-4.65 6.6-.96L12 2.35z"/></svg>`;
const LMOD_SVG_CHECK = `<svg width="11" height="11" class="lmod-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`;
const LMOD_SVG_CROSS = `<svg width="11" height="11" class="lmod-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>`;
const LMOD_SVG_RADIO = `<svg width="11" height="11" class="lmod-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/></svg>`;
const LMOD_SVG_SHIELD_OK = `<svg width="11" height="11" class="lmod-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`;
const LMOD_SVG_BOT = `<svg width="11" height="11" class="lmod-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><line x1="8" y1="16" x2="8.01" y2="16"/><line x1="16" y1="16" x2="16.01" y2="16"/></svg>`;
const LMOD_SVG_HEART = `<svg width="11" height="11" class="lmod-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;
const LMOD_SVG_SHURIKEN = `<svg width="11" height="11" class="lmod-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6L12 2z"/></svg>`;
const LMOD_SVG_BLIND = `<svg width="11" height="11" class="lmod-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/></svg>`;
const LMOD_SVG_ORBIT = `<svg width="13" height="13" class="lmod-ico-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 18.5C5 13 12.5 16 12.5 11.5C12.5 7 18.5 9.5 18.5 5.5" stroke-dasharray="2.4 2.4"/><circle cx="5" cy="18.5" r="2.2" fill="currentColor" stroke="none"/><circle cx="12.5" cy="11.5" r="2.1" fill="currentColor" stroke="none"/><path d="M18.5 2.2l.95 2.35 2.35.95-2.35.95-.95 2.35-.95-2.35-2.35-.95 2.35-.95.95-2.35Z" fill="currentColor" stroke="none"/></svg>`;
// Siluetas ilustradas de personajes CDC (busto humano + equipamiento distintivo por rol)
function renderPandemicRoleSvg(roleName, size = 36, extraCls = '') {
  const meta = typeof getPandemicRoleMeta === 'function' ? getPandemicRoleMeta(roleName) : null;
  const id = meta ? meta.id : 'generic';
  const clsAttr = extraCls ? ` class="${extraCls}"` : '';
  const wh = `width="${size}" height="${size}"${clsAttr}`;

  if (id === 'medic') {
    // MÉDICO: busto con bata médica, estetoscopio al cuello y cruz clínica destacada
    return `<svg ${wh} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M24 21c0-5.2 3.6-9.2 8-9.2s8 4 8 9.2c0 4.6-3.2 8.8-8 8.8s-8-4.2-8-8.8Z" fill="currentColor"/>
      <path d="M23 18.5c1.5-4.5 5.2-7.2 9.8-7.2 4.1 0 6.8 2.2 7.7 5.5-2.6-1.4-6.2-1.8-9.8-1.2-3 .5-5.6 1.5-7.7 2.9Z" fill="currentColor" opacity="0.55"/>
      <path d="M11 58c1.2-12.5 8.8-21 21-21s19.8 8.5 21 21H11Z" fill="currentColor"/>
      <path d="M25.5 37.5 32 47l6.5-9.5" stroke="#0B1622" stroke-width="2.4" stroke-linejoin="round" opacity="0.55"/>
      <path d="M23.5 36.2c-1 7.2 2.2 12.2 8.5 12.2s9.5-5 8.5-12.2" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.92"/>
      <circle cx="42" cy="46.5" r="3.4" fill="#FFFFFF" opacity="0.95"/>
      <circle cx="42" cy="46.5" r="1.4" fill="currentColor"/>
      <path d="M20.5 46v7M17 49.5h7" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`;
  }
  if (id === 'scientist') {
    // CIENTÍFICA: busto femenino con moño alto, gafas de laboratorio en la frente y matraz Erlenmeyer
    return `<svg ${wh} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="9.5" r="5" fill="currentColor"/>
      <path d="M24 21.5c0-4.8 3.5-8.5 8-8.5s8 3.7 8 8.5c0 4.5-3.2 8.3-8 8.3s-8-3.8-8-8.3Z" fill="currentColor"/>
      <rect x="23.5" y="16.2" width="7.2" height="4.4" rx="2" fill="#FFFFFF" opacity="0.9"/>
      <rect x="33.3" y="16.2" width="7.2" height="4.4" rx="2" fill="#FFFFFF" opacity="0.9"/>
      <path d="M30.7 18.4h2.6" stroke="#FFFFFF" stroke-width="1.6"/>
      <path d="M12 58c1.4-12 8.6-20.5 20-20.5 8.5 0 14.8 4.6 18 12.2l-3.8 8.3H12Z" fill="currentColor"/>
      <path d="M25 38l7 11 7-11" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round" opacity="0.72"/>
      <path d="M47 35h7M49 35v5.5l-4.5 9.8a2.2 2.2 0 0 0 2 3.2h8a2.2 2.2 0 0 0 2-3.2L52 40.5V35" fill="#FFFFFF" fill-opacity="0.22" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M46.5 48.5h8" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="50.5" cy="31.5" r="1.4" fill="#FFFFFF" opacity="0.85"/>
    </svg>`;
  }
  if (id === 'researcher') {
    // INVESTIGADORA: busto con media melena, gafas redondas académicas y dossier/carpeta de datos
    return `<svg ${wh} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M21 26c0-9 4.2-14.5 11-14.5S43 17 43 26c0 3.2-.8 5.6-2.2 6.8H23.2C21.8 31.6 21 29.2 21 26Z" fill="currentColor"/>
      <circle cx="28" cy="22" r="3.4" fill="#0B1622" fill-opacity="0.35" stroke="#FFFFFF" stroke-width="1.8"/>
      <circle cx="36" cy="22" r="3.4" fill="#0B1622" fill-opacity="0.35" stroke="#FFFFFF" stroke-width="1.8"/>
      <path d="M31.4 22h1.2" stroke="#FFFFFF" stroke-width="1.6"/>
      <path d="M11 58c1.4-11.8 8.4-20 20.2-20 7.2 0 12.8 3.2 16.3 8.8V58H11Z" fill="currentColor"/>
      <rect x="40" y="38" width="15" height="19" rx="2.6" fill="#FFFFFF" fill-opacity="0.22" stroke="#FFFFFF" stroke-width="2"/>
      <path d="M43.5 43.5h8M43.5 48h8M43.5 52.5h5" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round"/>
    </svg>`;
  }
  if (id === 'dispatcher') {
    // COORDINADOR: busto con casco de comunicaciones + micrófono y vector de puente aéreo
    return `<svg ${wh} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M23.5 21.5c0-5 3.8-9 8.5-9s8.5 4 8.5 9c0 4.6-3.3 8.6-8.5 8.6s-8.5-4-8.5-8.6Z" fill="currentColor"/>
      <path d="M21.5 21c0-6.2 4.7-11 10.5-11s10.5 4.8 10.5 11" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
      <rect x="19" y="18.5" width="3.8" height="7" rx="1.8" fill="#FFFFFF"/>
      <rect x="41.2" y="18.5" width="3.8" height="7" rx="1.8" fill="#FFFFFF"/>
      <path d="M42.5 24.8c0 3.2-2.6 4.7-7.2 4.7" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="34.5" cy="29.5" r="1.5" fill="#FFFFFF"/>
      <path d="M11 58c1.2-12.5 8.8-20.8 21-20.8s19.8 8.3 21 20.8H11Z" fill="currentColor"/>
      <path d="M16 42h6M42 42h6" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/>
      <path d="M32 42.5l6.5 4.2v1.6L33.2 47v3.4l1.8 1.2v1.2L32 52l-3 .8v-1.2l1.8-1.2V47l-5.3 1.3v-1.6l6.5-4.2Z" fill="#FFFFFF" opacity="0.95"/>
    </svg>`;
  }
  if (id === 'ops') {
    // ESP. OPERACIONES: busto con casco de obra/ingeniería + linterna frontal y chaleco táctico
    return `<svg ${wh} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M21 19.5c0-6.2 4.9-10.5 11-10.5s11 4.3 11 10.5H21Z" fill="#FFFFFF" opacity="0.95"/>
      <path d="M18.5 19.5h27" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round"/>
      <rect x="29.5" y="12.5" width="5" height="4" rx="1.2" fill="currentColor"/>
      <path d="M24 21.5c0 4.8 3.2 8.8 8 8.8s8-4 8-8.8H24Z" fill="currentColor"/>
      <path d="M11 58c1.2-12.5 8.8-20.8 21-20.8s19.8 8.3 21 20.8H11Z" fill="currentColor"/>
      <path d="M21 38.8V58M43 38.8V58" stroke="#FFFFFF" stroke-width="2.4" opacity="0.72"/>
      <path d="M26 53v-7l6-4.5 6 4.5v7h-12Z" fill="#FFFFFF" fill-opacity="0.22" stroke="#FFFFFF" stroke-width="1.9" stroke-linejoin="round"/>
      <path d="M32 45.5v4.6M29.7 47.8h4.6" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round"/>
    </svg>`;
  }
  if (id === 'quarantine') {
    // ESP. CUARENTENA: busto con capucha hazmat sellada, visor panorámico y respirador doble
    return `<svg ${wh} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M20.5 23c0-7.5 5-12.5 11.5-12.5S43.5 15.5 43.5 23c0 5.5-2.6 9.2-5 11H25.5c-2.4-1.8-5-5.5-5-11Z" fill="currentColor"/>
      <rect x="24" y="16.5" width="16" height="7.5" rx="3.5" fill="#FFFFFF" opacity="0.92"/>
      <circle cx="27.2" cy="28" r="2.6" fill="#FFFFFF" opacity="0.9"/>
      <circle cx="36.8" cy="28" r="2.6" fill="#FFFFFF" opacity="0.9"/>
      <rect x="29.8" y="26.4" width="4.4" height="3.6" rx="1.4" fill="#FFFFFF" opacity="0.75"/>
      <path d="M11 58c1.2-12.2 8.8-20.5 21-20.5s19.8 8.3 21 20.5H11Z" fill="currentColor"/>
      <polygon points="32,41 39.5,45.2 39.5,53.2 32,57.2 24.5,53.2 24.5,45.2" fill="#FFFFFF" fill-opacity="0.18" stroke="#FFFFFF" stroke-width="1.9" stroke-linejoin="round"/>
      <circle cx="32" cy="49.2" r="2.2" fill="#FFFFFF"/>
    </svg>`;
  }
  if (id === 'planner') {
    // PLANIFICADOR: busto de analista con auricular táctico y tableta de contingencia iluminada
    return `<svg ${wh} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M24 21.2c0-5 3.5-8.8 8-8.8s8 3.8 8 8.8c0 4.6-3.2 8.6-8 8.6s-8-4-8-8.6Z" fill="currentColor"/>
      <path d="M39.5 19.5h2.8v5.5h-2.8" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
      <path d="M11 58c1.2-12 8.5-20.2 20-20.2 7.2 0 12.8 3.2 16.3 8.8V58H11Z" fill="currentColor"/>
      <path d="M24.5 38.5 31 46l6.5-7.5" stroke="#FFFFFF" stroke-width="1.9" stroke-linejoin="round" opacity="0.7"/>
      <rect x="39.5" y="39" width="16" height="18" rx="2.8" fill="#FFFFFF" fill-opacity="0.22" stroke="#FFFFFF" stroke-width="2"/>
      <path d="M43.5 47.5l2.6 2.6 5.4-5.4" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }
  // Genérico CDC
  return `<svg ${wh} viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <circle cx="32" cy="21" r="8.5" fill="currentColor"/>
    <path d="M12 58c1.4-12.5 8.8-20.8 20-20.8s18.6 8.3 20 20.8H12Z" fill="currentColor"/>
    <circle cx="32" cy="48" r="5" stroke="#FFFFFF" stroke-width="2" opacity="0.85"/>
  </svg>`;
}

// Escenario de siluetas de la unidad CDC para la cabecera (Expediente + Bitácora)
function renderPandemicCdcHeroBgSvg(roleNames = [], tier = 'win', { isBitacora = false } = {}) {
  const uniqueRoles = [];
  const seen = new Set();
  (Array.isArray(roleNames) ? roleNames : []).forEach((r) => {
    const meta = typeof getPandemicRoleMeta === 'function' ? getPandemicRoleMeta(r) : null;
    if (meta && !seen.has(meta.id)) {
      seen.add(meta.id);
      uniqueRoles.push({ name: r, meta });
    }
  });

  const radarCol = tier === 'collapse'
    ? 'rgba(251,113,133,0.16)'
    : (tier === 'near' ? 'rgba(251,146,60,0.16)' : (tier === 'omega' ? 'rgba(253,224,71,0.18)' : 'rgba(56,189,248,0.15)'));

  const squadHtml = uniqueRoles.length > 0
    ? `
      <div class="pand-squad-stage ${isBitacora ? 'is-bitacora' : ''}" aria-hidden="true">
        ${uniqueRoles.slice(0, 4).map((ur, idx) => `
          <span class="pand-squad-fig" style="--r-col:${ur.meta.glow || ur.meta.col}; z-index:${10 - idx};">
            ${renderPandemicRoleSvg(ur.name, uniqueRoles.length >= 3 ? 58 : 66)}
          </span>
        `).join('')}
      </div>
    `
    : '';

  return `
    <div class="pand-cdc-bg" aria-hidden="true">
      <svg class="w-full h-full" viewBox="0 0 360 190" preserveAspectRatio="xMaxYMid slice" fill="none">
        <circle cx="298" cy="76" r="74" stroke="${radarCol}" stroke-width="1" stroke-dasharray="3 5"/>
        <circle cx="298" cy="76" r="46" stroke="${radarCol}" stroke-width="1"/>
        <path d="M224 76h148M298 2v148" stroke="${radarCol}" stroke-width="0.8"/>
      </svg>
      ${squadHtml}
    </div>
  `;
}

// Coordenadas geográficas de alta precisión (380 × 186) calibradas para que las 36 ciudades y 7 especialistas encajen sin solapes
const PAND_WORLD_PATHS = {
  namerica: 'M13.5,21.2 Q13.5,17.3 26.2,15.9 Q39.0,14.6 55.2,16.6 Q71.5,18.6 80.8,21.9 Q90.1,25.2 99.4,28.5 Q108.7,31.8 112.8,38.4 Q116.8,44.9 109.8,48.2 Q102.9,51.5 98.8,52.8 Q94.8,54.1 93.0,58.0 Q91.3,62.0 88.9,68.0 Q86.6,73.9 84.3,71.9 Q82.0,69.9 75.6,69.9 Q69.2,69.9 68.1,74.5 Q66.9,79.1 72.7,79.8 Q78.5,80.5 80.2,84.5 Q82.0,88.4 84.9,91.7 Q87.8,95.0 84.9,95.7 Q82.0,96.3 76.2,92.3 Q70.4,88.4 64.0,85.8 Q57.6,83.1 55.3,79.2 Q53.0,75.2 47.2,70.0 Q41.4,64.7 37.9,60.8 Q34.4,56.8 33.8,50.2 Q33.2,43.6 26.9,37.0 Q20.5,30.4 17.0,27.8 Q13.5,25.2 13.5,21.2 Z',
  greenland: 'M114.5,16.6 Q111.0,12.0 127.2,10.7 Q143.5,9.4 149.9,12.0 Q156.3,14.6 146.4,19.2 Q136.6,23.9 131.9,25.9 Q127.3,27.8 122.7,24.5 Q118.0,21.2 114.5,16.6 Z',
  samerica: 'M88.3,95.6 Q90.1,91.0 98.8,91.7 Q107.5,92.3 113.3,96.2 Q119.2,100.2 129.1,106.8 Q138.9,113.4 136.6,120.7 Q134.3,127.9 131.9,133.2 Q129.6,138.4 123.8,145.7 Q118.0,152.9 111.6,158.8 Q105.2,164.7 102.3,168.6 Q99.4,172.6 96.0,171.9 Q92.5,171.3 92.5,162.8 Q92.5,154.2 89.5,141.1 Q86.6,127.9 84.9,120.7 Q83.2,113.4 84.9,106.8 Q86.6,100.2 88.3,95.6 Z',
  europe: 'M172.0,58.8 Q166.8,59.4 166.8,54.8 Q166.8,50.2 171.4,49.5 Q176.1,48.9 174.3,46.2 Q172.6,43.6 176.6,41.0 Q180.7,38.3 184.2,36.3 Q187.7,34.4 186.6,31.8 Q185.4,29.1 188.3,25.1 Q191.2,21.2 197.6,17.9 Q203.9,14.6 210.9,15.2 Q217.9,15.9 222.6,19.2 Q227.2,22.5 228.3,28.4 Q229.5,34.4 226.6,40.3 Q223.7,46.2 218.4,47.5 Q213.2,48.9 210.9,51.5 Q208.6,54.1 206.8,56.1 Q205.1,58.1 202.2,56.8 Q199.3,55.5 196.4,52.2 Q193.5,48.9 190.0,49.5 Q186.5,50.2 181.8,54.2 Q177.2,58.1 172.0,58.8 Z',
  uk: 'M170.9,31.8 Q171.4,29.1 174.3,30.5 Q177.2,31.8 178.9,35.7 Q180.7,39.6 176.1,40.3 Q171.4,41.0 170.9,37.7 Q170.3,34.4 170.9,31.8 Z',
  africa: 'M165.7,64.7 Q170.3,58.1 180.2,57.5 Q190.0,56.8 193.5,60.1 Q197.0,63.4 206.8,64.0 Q216.7,64.7 219.6,71.2 Q222.5,77.8 226.6,84.4 Q230.6,91.0 234.7,91.7 Q238.8,92.3 234.7,98.9 Q230.6,105.5 228.3,113.4 Q226.0,121.3 221.9,131.2 Q217.9,141.0 209.8,146.9 Q201.6,152.9 198.1,148.9 Q194.6,145.0 192.9,136.4 Q191.2,127.9 190.6,120.7 Q190.0,113.4 188.8,107.5 Q187.7,101.5 178.4,100.8 Q169.1,100.2 163.3,94.3 Q157.5,88.4 159.2,79.8 Q161.0,71.2 165.7,64.7 Z',
  madagascar: 'M232.4,125.9 Q235.3,123.9 236.4,127.2 Q237.6,130.5 234.7,135.1 Q231.8,139.7 230.1,138.4 Q228.3,137.1 228.9,132.5 Q229.5,127.9 232.4,125.9 Z',
  mideast_india: 'M213.8,55.5 Q209.7,51.5 218.4,50.9 Q227.2,50.2 233.6,48.2 Q239.9,46.2 249.2,48.9 Q258.5,51.5 263.1,55.5 Q267.8,59.4 275.4,64.7 Q282.9,69.9 284.0,74.5 Q285.2,79.1 279.4,83.0 Q273.6,87.0 270.7,92.3 Q267.8,97.6 264.3,90.3 Q260.8,83.1 257.9,79.2 Q255.0,75.2 249.2,73.9 Q243.4,72.6 245.8,75.8 Q248.1,79.1 238.8,85.0 Q229.5,91.0 223.7,79.8 Q217.9,68.6 217.9,64.0 Q217.9,59.4 213.8,55.5 Z',
  asia_east: 'M228.9,27.1 Q229.5,19.9 253.9,17.2 Q278.3,14.6 307.3,15.2 Q336.3,15.9 350.2,19.9 Q364.2,23.9 359.5,29.8 Q354.9,35.7 347.9,41.0 Q341.0,46.2 334.6,50.9 Q328.2,55.5 328.2,58.8 Q328.2,62.0 323.5,59.4 Q318.9,56.8 320.0,62.0 Q321.2,67.3 317.1,73.2 Q313.1,79.1 307.9,80.4 Q302.6,81.8 302.1,88.4 Q301.5,95.0 297.4,92.3 Q293.4,89.7 294.5,95.0 Q295.7,100.2 292.8,93.6 Q289.9,87.0 287.0,83.0 Q284.1,79.1 282.4,74.5 Q280.6,69.9 273.6,64.7 Q266.6,59.4 262.0,54.8 Q257.4,50.2 248.1,47.5 Q238.8,44.9 233.6,39.6 Q228.3,34.4 228.9,27.1 Z',
  japan: 'M344.5,50.8 Q346.8,48.9 345.1,54.1 Q343.3,59.4 336.4,62.7 Q329.4,66.0 332.3,62.7 Q335.2,59.4 338.6,56.1 Q342.1,52.8 344.5,50.8 Z',
  indonesia: 'M293.4,100.2 Q288.7,100.2 294.5,108.1 Q300.3,116.0 308.5,117.3 Q316.6,118.7 323.6,117.3 Q330.5,116.0 328.2,112.0 Q325.9,108.1 319.5,106.2 Q313.1,104.2 305.6,102.2 Q298.0,100.2 293.4,100.2 Z',
  philippines: 'M317.8,84.4 Q318.9,81.8 320.6,84.4 Q322.4,87.0 323.5,91.7 Q324.7,96.3 322.4,95.7 Q320.1,95.0 318.4,91.0 Q316.6,87.0 317.8,84.4 Z',
  australia: 'M325.3,123.9 Q329.4,121.3 336.9,121.9 Q344.5,122.6 348.6,127.8 Q352.6,133.1 355.5,138.4 Q358.4,143.7 356.0,150.2 Q353.7,156.8 347.4,157.5 Q341.0,158.2 336.9,154.2 Q332.8,150.2 322.4,151.6 Q311.9,152.9 310.8,144.4 Q309.6,135.8 315.4,131.2 Q321.2,126.5 325.3,123.9 Z',
  nz: 'M365.4,156.2 Q366.5,152.9 367.6,156.9 Q368.8,160.8 365.9,163.4 Q363.0,166.0 363.6,162.8 Q364.2,159.5 365.4,156.2 Z',
};

const PAND_STRAIN_REGIONS = [
  {
    id: 'blue', label: 'Azul', region: 'América · Europa', col: '#3B82F6', soft: '#93C5FD',
    badgePos: [134, 42],
    cities: [[37.9,57.0],[75.0,50.8],[80.4,62.3],[91.9,53.1],[176.6,37.0],[173.7,53.6],[181.6,42.5],[190.6,38.3],[214.4,27.1]],
    links: [[0,1],[1,2],[1,3],[2,3],[3,4],[3,5],[4,5],[4,6],[5,6],[6,7],[7,8]],
  },
  {
    id: 'yellow', label: 'Amarilla', region: 'Latam · África', col: '#F59E0B', soft: '#FDE68A',
    badgePos: [158, 122],
    cities: [[63.4,79.8],[84.9,71.9],[92.5,99.6],[90.7,121.9],[124.4,136.4],[110.5,151.6],[182.5,96.9],[197.0,112.7],[209.7,140.4]],
    links: [[0,1],[0,2],[0,3],[1,2],[2,3],[2,4],[3,4],[4,5],[4,6],[6,7],[7,8]],
  },
  {
    id: 'black', label: 'Negra', region: 'Oriente · India', col: '#94A3B8', soft: '#E2E8F0',
    badgePos: [230, 46],
    cities: [[181.9,61.4],[214.4,68.0],[213.2,53.5],[221.9,33.3],[231.8,74.5],[256.8,73.2],[268.4,68.0],[263.7,81.1],[280.0,76.5]],
    links: [[0,1],[0,2],[1,2],[2,3],[1,4],[4,5],[5,6],[5,7],[6,7],[6,8]],
  },
  {
    id: 'red', label: 'Roja', region: 'Asia · Oceanía', col: '#EF4444', soft: '#FCA5A5',
    badgePos: [326, 118],
    cities: [[313.1,53.5],[325.9,57.0],[339.8,59.4],[318.3,65.7],[295.7,87.7],[310.2,76.8],[319.5,87.7],[302.6,114.0],[352.0,150.2]],
    links: [[0,1],[0,3],[1,2],[1,3],[2,3],[3,5],[4,5],[4,7],[5,6],[6,8],[7,8]],
  },
];

// Hubs de despliegue únicos para los 7 roles (separación mínima garantizada >42px entre roles y >36px a sellos)
const PAND_ROLE_HUBS = {
  scientist:  { x: 80.4,  y: 62.3,  city: 'Atlanta' },
  dispatcher: { x: 37.9,  y: 57.0,  city: 'S. Francisco' },
  planner:    { x: 124.4, y: 136.4, city: 'São Paulo' },
  researcher: { x: 181.6, y: 42.5,  city: 'París' },
  medic:      { x: 197.0, y: 112.7, city: 'Kinshasa' },
  quarantine: { x: 268.4, y: 68.0,  city: 'Delhi' },
  ops:        { x: 339.8, y: 59.4,  city: 'Tokio' },
};

function renderPandemicAbilityMiniSvg(roleId, size = 11) {
  const wh = `width="${size}" height="${size}" class="shrink-0"`;
  if (roleId === 'medic') {
    return `<svg ${wh} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`;
  }
  if (roleId === 'scientist') {
    return `<svg ${wh} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6M10 3v5.5L5.2 17.5A2 2 0 0 0 7 20.5h10a2 2 0 0 0 1.8-3L14 8.5V3"/></svg>`;
  }
  if (roleId === 'researcher') {
    return `<svg ${wh} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="12" height="16" rx="2"/><path d="M16 10h4v10H10"/></svg>`;
  }
  if (roleId === 'ops') {
    return `<svg ${wh} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10l8-6 8 6v10H4Z"/><path d="M12 11v5M9.5 13.5h5"/></svg>`;
  }
  if (roleId === 'quarantine') {
    return `<svg ${wh} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2.5 20 7.2 20 16.8 12 21.5 4 16.8 4 7.2"/></svg>`;
  }
  if (roleId === 'dispatcher') {
    return `<svg ${wh} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5Z"/></svg>`;
  }
  if (roleId === 'planner') {
    return `<svg ${wh} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3.5" width="16" height="17" rx="2.5"/><path d="m8.5 12.5 2.4 2.4 4.8-5"/></svg>`;
  }
  return `<svg ${wh} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="8"/></svg>`;
}

function buildPandemicRoleImpactNote(dp, { won, curesCount, eradCount, outbreaks, deployed }) {
  const id = dp.meta.id;
  const partners = deployed.filter((o) => o.meta.id !== id).map((o) => o.name);
  const partnerTxt = partners.length > 0 ? partners.join(' y ') : 'Atlanta HQ';
  if (id === 'medic') {
    if (eradCount > 0) return `Triaje móvil y erradicación al paso · ${eradCount} ${eradCount === 1 ? 'cepa despejada' : 'cepas despejadas'}${outbreaks !== null ? ` (${outbreaks} ${outbreaks === 1 ? 'brote' : 'brotes'})` : ''}`;
    return won
      ? `Intervención sanitaria directa · contención en focos críticos${outbreaks !== null ? ` (${outbreaks}/8 brotes)` : ''}`
      : 'Respuesta de emergencia en focos activos para frenar brotes';
  }
  if (id === 'scientist') {
    const cNum = won ? 4 : (curesCount !== null && curesCount !== undefined ? curesCount : 0);
    return `Síntesis acelerada (4 cartas) · ${cNum}/4 ${cNum === 1 ? 'vacuna creada' : 'vacunas creadas'} desde Atlanta`;
  }
  if (id === 'researcher') {
    return `Transferencia libre de muestras y cartas hacia ${partnerTxt}`;
  }
  if (id === 'ops') {
    return 'Red logística CDC · bases de investigación desplegadas en 4 continentes';
  }
  if (id === 'quarantine') {
    return won && outbreaks !== null
      ? `Escudo hexagonal anti-brotes · crisis contenida en ${outbreaks}/8 brotes`
      : 'Escudos hexagonales bloqueando focos y brotes en cadena';
  }
  if (id === 'dispatcher') {
    return `Puente aéreo global · despliegue inmediato de ${partnerTxt} entre continentes`;
  }
  if (id === 'planner') {
    return 'Protocolo de contingencia · cartas de evento recicladas en momentos clave';
  }
  return dp.meta.trait || 'Especialista CDC desplegado';
}

function renderPandemicWorldMapSvg({ won = false, curedSet = new Set(), eradSet = new Set(), deployedPlayers = [], outbreaks = null, lossReason = '', tier = 'win', curesCount = null, synergy = null } = {}) {
  const uid = `pm_${Math.random().toString(36).slice(2, 7)}`;

  const deployed = [];
  const seenRoleIds = new Set();
  (Array.isArray(deployedPlayers) ? deployedPlayers : []).forEach((pl) => {
    const tag = String(pl?.tag || '').trim();
    const meta = tag && typeof getPandemicRoleMeta === 'function' ? getPandemicRoleMeta(tag) : null;
    if (meta && !seenRoleIds.has(meta.id) && PAND_ROLE_HUBS[meta.id]) {
      seenRoleIds.add(meta.id);
      const shortNm = String(pl?.name || meta.short).trim().split(/\s+/)[0].slice(0, 8).toUpperCase();
      deployed.push({
        name: pl?.name || meta.short,
        shortNm,
        roleTag: tag,
        meta,
        hub: PAND_ROLE_HUBS[meta.id],
      });
    }
  });

  const isNearAnyHub = (px, py, excludeId = '', minDist = 22) => deployed.some((d) => {
    if (d.meta.id === excludeId) return false;
    return Math.hypot(d.hub.x - px, d.hub.y - py) < minDist;
  });
  const isNearAnyBadge = (px, py, minDist = 24) => PAND_STRAIN_REGIONS.some((s) =>
    Math.hypot(s.badgePos[0] - px, s.badgePos[1] - py) < minDist
  );

  const landFill = tier === 'omega'
    ? 'rgba(52,211,153,0.18)'
    : (tier === 'collapse'
        ? 'rgba(244,63,94,0.16)'
        : (tier === 'near' ? 'rgba(251,146,60,0.15)' : 'rgba(148,163,184,0.18)'));
  const landStroke = tier === 'omega'
    ? 'rgba(110,231,183,0.42)'
    : (tier === 'collapse'
        ? 'rgba(251,113,133,0.34)'
        : (tier === 'near' ? 'rgba(253,186,116,0.32)' : 'rgba(148,163,184,0.34)'));

  const continentsSvg = Object.values(PAND_WORLD_PATHS).map((d) =>
    `<path d="${d}" fill="${landFill}" stroke="${landStroke}" stroke-width="0.8" stroke-linejoin="round"/>`
  ).join('');

  const bridgeRoutes = `
    <path d="M37.9 57.0 Q18 52 4 56 M376 58 Q358 56 339.8 59.4" fill="none" stroke="rgba(148,163,184,0.18)" stroke-width="0.85" stroke-dasharray="2.5 3"/>
    <path d="M80.4 62.3 L84.9 71.9 M173.7 53.6 L181.9 61.4 M181.6 42.5 L181.9 61.4 M190.6 38.3 L213.2 53.5 M214.4 27.1 L221.9 33.3 M214.4 68.0 L197.0 112.7 M280.0 76.5 L295.7 87.7 M280.0 76.5 L310.2 76.8"
      fill="none" stroke="rgba(148,163,184,0.14)" stroke-width="0.8"/>
  `;

  // Redes por cepa (limpias y nítidas)
  const strainsSvg = PAND_STRAIN_REGIONS.map((st) => {
    const isErad = eradSet.has(st.id);
    const isCured = won || curedSet.has(st.id);
    const isActive = !isCured && !isErad;

    const lineCol = isErad ? 'rgba(52,211,153,0.52)' : (isCured ? `${st.soft}52` : `${st.col}B2`);
    const glowCol = isErad ? '#10B981' : st.col;

    const linksHtml = st.links.map(([a, b]) => {
      const pa = st.cities[a];
      const pb = st.cities[b];
      return `<line x1="${pa[0]}" y1="${pa[1]}" x2="${pb[0]}" y2="${pb[1]}" stroke="${lineCol}" stroke-width="${isActive ? 1.25 : 0.9}" ${isActive ? 'stroke-dasharray="3 2"' : ''}/>`;
    }).join('');

    const citiesHtml = st.cities.map(([x, y], idx) => {
      const isAtlanta = st.id === 'blue' && idx === 2;
      if (isActive) {
        const pulse = (idx === 1 || idx === 4 || idx === 7)
          ? `<circle cx="${x}" cy="${y}" r="9.5" fill="none" stroke="${st.col}" stroke-width="1.25" opacity="0.74" class="pand-map-pulse"/>`
          : '';
        return `${pulse}<circle cx="${x}" cy="${y}" r="${isAtlanta ? 2.9 : 2.3}" fill="${st.col}" stroke="#FFFFFF" stroke-width="0.85"/>`;
      }
      if (isErad) {
        return `<circle cx="${x}" cy="${y}" r="${isAtlanta ? 2.7 : 2.0}" fill="#6EE7B7" stroke="#064E3B" stroke-width="0.65"/>`;
      }
      return `<circle cx="${x}" cy="${y}" r="${isAtlanta ? 2.7 : 2.1}" fill="${st.soft}" stroke="${st.col}" stroke-width="0.75"/>`;
    }).join('');

    const [bx, by] = st.badgePos;
    const badgeHtml = isErad
      ? `<g transform="translate(${bx},${by})">
          <circle r="9.2" fill="#064E3B" stroke="#34D399" stroke-width="1.45"/>
          <circle r="4.2" fill="none" stroke="#A7F3D0" stroke-width="1.55"/>
          <line x1="-3.0" y1="-3.0" x2="3.0" y2="3.0" stroke="#A7F3D0" stroke-width="1.55"/>
        </g>`
      : (isCured
          ? `<g transform="translate(${bx},${by})">
              <circle r="8.2" fill="rgba(7,15,28,0.88)" stroke="${st.soft}" stroke-width="1.35"/>
              <polyline points="-3.2,0.2 -0.9,2.6 3.6,-2.3" fill="none" stroke="${st.soft}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
            </g>`
          : `<g transform="translate(${bx},${by})">
              <circle r="12.5" fill="none" stroke="${st.col}" stroke-width="1.2" opacity="0.62" class="pand-map-pulse"/>
              <circle r="9.0" fill="rgba(127,29,29,0.95)" stroke="#FDA4AF" stroke-width="1.35"/>
              <line x1="0" y1="-3.8" x2="0" y2="0.8" stroke="#FFE4E6" stroke-width="1.9" stroke-linecap="round"/>
              <circle cx="0" cy="3.6" r="1.15" fill="#FFE4E6"/>
            </g>`);

    return `
      <g class="pand-map-zone" data-pand-zone="${st.id}">
        <circle cx="${bx}" cy="${by}" r="${isActive ? 32 : 22}" fill="${glowCol}" fill-opacity="${isActive ? '0.16' : (isErad ? '0.10' : '0.06')}"/>
        ${linksHtml}
        ${citiesHtml}
        ${badgeHtml}
      </g>
    `;
  }).join('');

  // Marcadores de habilidad estilizados y proporcionados (sin invadir continentes ni chocar con sellos)
  const drawResearchStationBuilding = (sx, sy) => `
    <g transform="translate(${sx},${sy})">
      <circle r="7.5" fill="rgba(132,204,22,0.16)"/>
      <path d="M-5.2,4.4 V-0.8 L0,-5.0 L5.2,-0.8 V4.4 Z" fill="#1A2E05" stroke="#BEF264" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M0,-2.0 V2.6 M-2.3,0.3 H2.3" stroke="#ECFCCB" stroke-width="1.35" stroke-linecap="round"/>
    </g>
  `;

  const drawMedicCrossBeacon = (mx, my) => `
    <g transform="translate(${mx},${my})">
      <circle r="7.8" fill="rgba(234,88,12,0.16)"/>
      <path d="M0,-5.6 L4.8,-3.5 V0.5 C4.8,3.4 2.7,5.4 0,6.4 C-2.7,5.4 -4.8,3.4 -4.8,0.5 V-3.5 Z" fill="#7C2D12" stroke="#FDBA74" stroke-width="1.15" stroke-linejoin="round"/>
      <path d="M0,-2.2 V2.6 M-2.4,0.2 H2.4" stroke="#FFF7ED" stroke-width="1.45" stroke-linecap="round"/>
    </g>
  `;

  const drawCureFlaskBadge = (fx, fy, col = '#7DD3FC') => `
    <g transform="translate(${fx},${fy})">
      <circle r="7.6" fill="rgba(14,165,233,0.18)"/>
      <circle r="6.0" fill="#082F49" stroke="${col}" stroke-width="1.15"/>
      <path d="M-1.7,-3.2 H1.7 M-1.1,-3.2 V-0.9 L-3.2,2.8 C-3.5,3.3 -3.1,3.8 -2.5,3.8 H2.5 C3.1,3.8 3.5,3.3 3.2,2.8 L1.1,-0.9 V-3.2" fill="rgba(56,189,248,0.28)" stroke="#E0F2FE" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-2.1,1.8 H2.1" stroke="#34D399" stroke-width="1.3" stroke-linecap="round"/>
    </g>
  `;

  const drawSamplePacket = (px, py) => `
    <g transform="translate(${px},${py})">
      <circle r="7.2" fill="rgba(251,191,36,0.16)"/>
      <rect x="-4.4" y="-5.2" width="8.8" height="10.4" rx="1.8" fill="#451A03" stroke="#FDE68A" stroke-width="1.1"/>
      <path d="M-2.2,-2.0 H2.2 M-2.2,0.4 H2.2 M-2.2,2.6 H0.9" stroke="#FEF3C7" stroke-width="1.05" stroke-linecap="round"/>
    </g>
  `;

  const drawQuarantineHex = (qx, qy) => `
    <g transform="translate(${qx},${qy})">
      <polygon points="0,-11 9.6,-5.5 9.6,5.5 0,11 -9.6,5.5 -9.6,-5.5" fill="rgba(34,197,94,0.12)" stroke="#4ADE80" stroke-width="1.2" stroke-dasharray="3 2"/>
      <polygon points="0,-6.8 5.9,-3.4 5.9,3.4 0,6.8 -5.9,3.4 -5.9,-3.4" fill="rgba(5,46,22,0.85)" stroke="#86EFAC" stroke-width="1"/>
      <path d="M-2,0.1 L-0.6,1.6 L2.3,-1.6" fill="none" stroke="#DCFCE7" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  `;

  const drawFlightPlane = (ax, ay, deg = -18) => `
    <g transform="translate(${ax},${ay}) rotate(${deg})">
      <circle r="6.4" fill="rgba(217,70,239,0.22)"/>
      <path d="M5.4,0 L-3.8,-3.7 L-2.0,0 L-3.8,3.7 Z" fill="#F5D0FE" stroke="#86198F" stroke-width="0.6" stroke-linejoin="round"/>
    </g>
  `;

  const drawEventCardMarker = (ex, ey) => `
    <g transform="translate(${ex},${ey})">
      <circle r="7.4" fill="rgba(56,189,248,0.18)"/>
      <rect x="-4.5" y="-5.4" width="9.0" height="10.8" rx="1.8" fill="#082F49" stroke="#7DD3FC" stroke-width="1.1"/>
      <path d="M0.7,-2.8 L-2.1,0.5 H0.2 L-0.7,3.1 L2.1,-0.3 H-0.2 Z" fill="#E0F2FE"/>
    </g>
  `;

  // Helper de arco dual-intensity: sutil en vista general (sin enredar el mapa) y luminoso al enfocar el rol
  const drawRoleArc = (dPath, color, { isExtraOnly = false } = {}) => `
    <g class="${isExtraOnly ? 'pand-role-extra-arc' : 'pand-role-arc'}">
      <path class="pand-role-arc-glow" d="${dPath}" fill="none" stroke="${color}" stroke-width="3.2" stroke-linecap="round"/>
      <path class="pand-role-arc-line" d="${dPath}" fill="none" stroke="${color}" stroke-width="1.2" stroke-dasharray="3.5 3.5" stroke-linecap="round"/>
    </g>
  `;

  const clipDefs = [];
  const roleLayersSvg = deployed.map((dp, idx) => {
    const rid = dp.meta.id;
    const col = dp.meta.col;
    const glow = dp.meta.glow || col;
    const { x, y } = dp.hub;
    const clipId = `${uid}_c_${idx}`;
    clipDefs.push(`<clipPath id="${clipId}"><circle cx="${x}" cy="${y}" r="8.2"/></clipPath>`);

    let routesSvg = '';
    let nodesSvg = '';

    if (rid === 'medic') {
      // MÉDICO: 2 balizas limpias en vista general (+1 extra al tocar) sin cruzar el Atlántico en diagonal
      const candidates = [
        [214.4, 68.0],  // El Cairo
        [295.7, 87.7],  // Bangkok
        [92.5, 99.6],   // Bogotá (solo en foco si ya hay 2, o 2ª si falta una)
      ];
      const beacons = [];
      for (const pt of candidates) {
        if (!isNearAnyHub(pt[0], pt[1], 'medic', 22) && !isNearAnyBadge(pt[0], pt[1], 20)) beacons.push(pt);
      }
      nodesSvg += `
        <circle cx="${x}" cy="${y}" r="18" fill="${col}" fill-opacity="0.10" stroke="${glow}" stroke-width="1.05" stroke-dasharray="3.5 2.5" opacity="0.72"/>
        <circle cx="${x}" cy="${y}" r="14" fill="none" stroke="${glow}" stroke-width="1.0" opacity="0.58" class="pand-map-pulse"/>
      `;
      beacons.slice(0, 3).forEach(([bx, by], bIdx) => {
        const isExtra = bIdx >= 2;
        const cx = ((x + bx) / 2).toFixed(1);
        const cy = (Math.min(y, by) - 10).toFixed(1);
        routesSvg += drawRoleArc(`M${x} ${y} Q${cx} ${cy} ${bx} ${by}`, glow, { isExtraOnly: isExtra });
        nodesSvg += `<g class="${isExtra ? 'pand-role-extra-arc' : 'pand-role-marker'}">${drawMedicCrossBeacon(bx, by)}</g>`;
      });
    } else if (rid === 'scientist') {
      // CIENTÍFICA: Matraz en Atlanta + 2 rayos limpios hacia cepas curadas cercanas en vista general (¡y los 4 al tocar Científica!)
      const curedTargets = PAND_STRAIN_REGIONS
        .filter((s) => won || curedSet.has(s.id))
        .sort((a, b) => Math.hypot(a.badgePos[0] - x, a.badgePos[1] - y) - Math.hypot(b.badgePos[0] - x, b.badgePos[1] - y));
      curedTargets.forEach((s, sIdx) => {
        const [tx, ty] = s.badgePos;
        const isE = eradSet.has(s.id);
        const bCol = isE ? '#34D399' : '#7DD3FC';
        const isExtra = sIdx >= 2; // Vista general: solo 2 rayos cercanos limpios; Foco: TODOS los rayos!
        const mx = ((x + tx) / 2).toFixed(1);
        const my = (s.id === 'blue' ? Math.min(y, ty) - 10 : Math.max(y, ty) + 10).toFixed(1);
        routesSvg += drawRoleArc(`M${x} ${y} Q${mx} ${my} ${tx} ${ty}`, bCol, { isExtraOnly: isExtra });
      });
      const flaskX = isNearAnyHub(56, 44, 'scientist', 18) ? 98 : 56;
      const flaskY = isNearAnyHub(56, 44, 'scientist', 18) ? 82 : 44;
      nodesSvg += `
        <circle cx="${x}" cy="${y}" r="16" fill="rgba(56,189,248,0.09)" stroke="#7DD3FC" stroke-width="1.05" stroke-dasharray="3 2.5" opacity="0.72"/>
        <g class="pand-role-marker">${drawCureFlaskBadge(flaskX, flaskY, '#7DD3FC')}</g>
      `;
    } else if (rid === 'researcher') {
      // INVESTIGADORA: Arco dorado limpio curvando por el Atlántico sur-central (lejos del sello Azul ⊘!) con su dossier
      const targets = deployed.filter((o) => o.meta.id !== 'researcher').map((o) => [o.hub.x, o.hub.y]);
      if (targets.length === 0) targets.push([80.4, 62.3]);
      targets.slice(0, 2).forEach(([tx, ty], tIdx) => {
        const isExtra = tIdx >= 1;
        const mx = ((x + tx) / 2).toFixed(1);
        // Si conecta hacia Atlanta (izquierda), arquea por debajo (y+28) para no rozar jamás el sello Azul (134, 42)!
        const my = (tx < x ? (Math.max(y, ty) + 22) : (Math.min(y, ty) - 16)).toFixed(1);
        const qx = (0.25 * x + 0.5 * Number(mx) + 0.25 * tx).toFixed(1);
        const qy = (0.25 * y + 0.5 * Number(my) + 0.25 * ty).toFixed(1);
        routesSvg += drawRoleArc(`M${x} ${y} Q${mx} ${my} ${tx} ${ty}`, '#FBBF24', { isExtraOnly: isExtra });
        nodesSvg += `<g class="${isExtra ? 'pand-role-extra-arc' : 'pand-role-marker'}">${drawSamplePacket(qx, qy)}</g>`;
      });
      nodesSvg += `<circle cx="${x}" cy="${y}" r="15" fill="rgba(245,158,11,0.09)" stroke="#FBBF24" stroke-width="1.05" stroke-dasharray="3 2.5" opacity="0.72"/>`;
    } else if (rid === 'ops') {
      // ESP. OPERACIONES: 2 estaciones estratégicas en vista general (Atlanta + El Cairo -> Tokio) + 3ª en Sudamérica al enfocar
      const primaryCands = [[80.4, 62.3], [214.4, 68.0], [63.4, 48.0], [173.7, 53.6]];
      const stations = [];
      for (const pt of primaryCands) {
        if (stations.length >= 2) break;
        if (!isNearAnyHub(pt[0], pt[1], 'ops', 22) && !isNearAnyBadge(pt[0], pt[1], 18)) stations.push(pt);
      }
      stations.sort((a, b) => a[0] - b[0]);
      const chain = [...stations, [x, y]];
      for (let k = 0; k < chain.length - 1; k++) {
        const a = chain[k], b = chain[k + 1];
        const cx = ((a[0] + b[0]) / 2).toFixed(1);
        const cy = (Math.min(a[1], b[1]) - 10).toFixed(1);
        routesSvg += drawRoleArc(`M${a[0]} ${a[1]} Q${cx} ${cy} ${b[0]} ${b[1]}`, '#BEF264');
      }
      stations.forEach(([sx, sy]) => {
        nodesSvg += `<g class="pand-role-marker">${drawResearchStationBuilding(sx, sy)}</g>`;
      });
      // Estación extra en Sudamérica solo visible al enfocar Operaciones
      if (!isNearAnyHub(110.5, 151.6, 'ops', 20) && stations.length > 0) {
        const anchor = stations[0];
        routesSvg += drawRoleArc(`M${anchor[0]} ${anchor[1]} Q${((anchor[0] + 110.5) / 2 - 8).toFixed(1)} ${((anchor[1] + 151.6) / 2).toFixed(1)} 110.5 151.6`, '#BEF264', { isExtraOnly: true });
        nodesSvg += `<g class="pand-role-extra-arc">${drawResearchStationBuilding(110.5, 151.6)}</g>`;
      }
    } else if (rid === 'quarantine') {
      // ESP. CUARENTENA: Escudo en su hub + 2 escudos en cruces clave (y 3º al enfocar)
      const qCands = [[214.4, 68.0], [310.2, 76.8], [92.5, 99.6], [173.7, 53.6]];
      const shields = [];
      for (const pt of qCands) {
        if (!isNearAnyHub(pt[0], pt[1], 'quarantine', 22) && !isNearAnyBadge(pt[0], pt[1], 20)) shields.push(pt);
      }
      nodesSvg += `<polygon points="${x},${y - 17} ${x + 14.8},${y - 8.5} ${x + 14.8},${y + 8.5} ${x},${y + 17} ${x - 14.8},${y + 8.5} ${x - 14.8},${y - 8.5}" fill="rgba(34,197,94,0.11)" stroke="#4ADE80" stroke-width="1.2" stroke-dasharray="3.5 2.5" opacity="0.78"/>`;
      shields.slice(0, 3).forEach(([qx, qy], qIdx) => {
        const isExtra = qIdx >= 2;
        routesSvg += drawRoleArc(`M${x} ${y} L${qx} ${qy}`, '#4ADE80', { isExtraOnly: isExtra });
        nodesSvg += `<g class="${isExtra ? 'pand-role-extra-arc' : 'pand-role-marker'}">${drawQuarantineHex(qx, qy)}</g>`;
      });
    } else if (rid === 'dispatcher') {
      // COORDINADOR: 2 puentes aéreos limpios con avión (+3º al enfocar)
      const dests = deployed.filter((o) => o.meta.id !== 'dispatcher').map((o) => [o.hub.x, o.hub.y]);
      if (dests.length < 2) dests.push([181.6, 42.5], [339.8, 59.4]);
      dests.slice(0, 3).forEach(([tx, ty], dIdx) => {
        const isExtra = dIdx >= 2;
        const mx = ((x + tx) / 2).toFixed(1);
        const my = (Math.min(y, ty) - 22).toFixed(1);
        const qx = (0.25 * x + 0.5 * Number(mx) + 0.25 * tx).toFixed(1);
        const qy = (0.25 * y + 0.5 * Number(my) + 0.25 * ty).toFixed(1);
        const deg = Math.round(Math.atan2(ty - y, tx - x) * 180 / Math.PI);
        routesSvg += drawRoleArc(`M${x} ${y} Q${mx} ${my} ${tx} ${ty}`, '#F0ABFC', { isExtraOnly: isExtra });
        nodesSvg += `<g class="${isExtra ? 'pand-role-extra-arc' : 'pand-role-marker'}">${drawFlightPlane(qx, qy, deg)}</g>`;
      });
    } else if (rid === 'planner') {
      // PLANIFICADOR: Arco limpio a Atlanta + 1 carta de evento (2ª al enfocar)
      const evPts = [[63.4, 79.8], [209.7, 140.4]].filter((pt) => !isNearAnyHub(pt[0], pt[1], 'planner', 20));
      routesSvg += drawRoleArc(`M${x} ${y} Q94 104 80.4 62.3`, '#38BDF8');
      nodesSvg += `<circle cx="${x}" cy="${y}" r="16" fill="rgba(56,189,248,0.09)" stroke="#38BDF8" stroke-width="1.05" stroke-dasharray="3 2.5" opacity="0.72"/>`;
      evPts.forEach(([ex, ey], eIdx) => {
        const isExtra = eIdx >= 1;
        routesSvg += drawRoleArc(`M${x} ${y} L${ex} ${ey}`, '#7DD3FC', { isExtraOnly: isExtra });
        nodesSvg += `<g class="${isExtra ? 'pand-role-extra-arc' : 'pand-role-marker'}">${drawEventCardMarker(ex, ey)}</g>`;
      });
    }

    const rawBust = renderPandemicRoleSvg(dp.roleTag, 15);
    const bustInner = rawBust.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    const pillW = Math.max(27, dp.shortNm.length * 4.1 + 8);
    const lblY = y > 130 ? (y - 15.5) : (y + 13.5);

    return `
      <g class="pand-map-role-layer" data-pand-role-layer="${rid}">
        ${routesSvg}
        ${nodesSvg}
        <g class="pand-map-pawn" data-pand-role-pin="${rid}" style="cursor:pointer;">
          <circle cx="${x}" cy="${y}" r="11" fill="${glow}" fill-opacity="0.20"/>
          <circle cx="${x}" cy="${y}" r="8.6" fill="${col}" stroke="#FFFFFF" stroke-width="1.35"/>
          <g clip-path="url(#${clipId})" color="rgba(9,16,28,0.82)">
            <svg x="${(x - 7.3).toFixed(1)}" y="${(y - 7.0).toFixed(1)}" width="14.6" height="14.6" viewBox="0 0 64 64">${bustInner}</svg>
          </g>
          <rect x="${(x - pillW / 2).toFixed(1)}" y="${(lblY - 4.4).toFixed(1)}" width="${pillW.toFixed(1)}" height="8.8" rx="3" fill="rgba(5,11,22,0.92)" stroke="${glow}" stroke-width="0.75"/>
          <text x="${x}" y="${(lblY + 2.0).toFixed(1)}" text-anchor="middle" fill="#F8FAFC" font-size="5.6" font-weight="800" font-family="IBM Plex Mono, monospace">${esc(dp.shortNm)}</text>
        </g>
      </g>
    `;
  }).join('');

  const omegaHaloSvg = tier === 'omega'
    ? `<ellipse cx="190" cy="92" rx="176" ry="74" fill="none" stroke="rgba(253,224,71,0.24)" stroke-width="1.15" stroke-dasharray="5 6"/>`
    : '';

  const hudStampTxt = won
    ? (tier === 'omega'
        ? 'OMEGA · 0 CEPAS ACTIVAS'
        : (tier === 'surgical'
            ? 'OPERACIÓN QUIRÚRGICA'
            : (tier === 'clutch' ? `RESCATE · ${outbreaks}/8 BROTES` : 'RED ESTABILIZADA')))
    : (/8\s*brote/i.test(lossReason)
        ? 'COLAPSO · 8/8 BROTES'
        : (/cubo/i.test(lossReason)
            ? 'SATURACIÓN DE CUBOS'
            : (/mazo/i.test(lossReason) ? 'TIEMPO AGOTADO' : 'EMERGENCIA GLOBAL')));
  const hudStampCol = won
    ? (tier === 'omega' ? '#FDE68A' : (tier === 'clutch' ? '#FCD34D' : '#6EE7B7'))
    : '#FDA4AF';
  const hudStampBg = won
    ? (tier === 'omega' ? 'rgba(120,53,15,0.68)' : (tier === 'clutch' ? 'rgba(146,64,14,0.64)' : 'rgba(6,78,59,0.68)'))
    : 'rgba(136,19,55,0.74)';

  const defaultReadout = synergy
    ? `${synergy.name} · Toca un rol o cepa para aislar su red`
    : (deployed.length > 0 ? 'Toca un especialista o cepa para aislar su red' : 'Toca una cepa para aislar su red continental');

  const colsCount = deployed.length === 1 ? 1 : (deployed.length === 3 ? 3 : 2);

  return `
    <div class="pand-map-box is-tier-${tier}" data-default-readout="${esc(defaultReadout)}">
      <svg class="w-full block" viewBox="0 0 380 186" fill="none" aria-label="Mapa epidemiológico global CDC">
        <defs>${clipDefs.join('')}</defs>
        <line x1="0" y1="46" x2="380" y2="46" stroke="rgba(148,163,184,0.06)" stroke-width="0.7"/>
        <line x1="0" y1="93" x2="380" y2="93" stroke="rgba(148,163,184,0.10)" stroke-width="0.7" stroke-dasharray="2 4"/>
        <line x1="0" y1="140" x2="380" y2="140" stroke="rgba(148,163,184,0.06)" stroke-width="0.7"/>
        <line x1="95" y1="0" x2="95" y2="186" stroke="rgba(148,163,184,0.06)" stroke-width="0.7"/>
        <line x1="190" y1="0" x2="190" y2="186" stroke="rgba(148,163,184,0.09)" stroke-width="0.7"/>
        <line x1="285" y1="0" x2="285" y2="186" stroke="rgba(148,163,184,0.06)" stroke-width="0.7"/>
        ${omegaHaloSvg}
        ${continentsSvg}
        ${bridgeRoutes}
        ${strainsSvg}
        <circle cx="80.4" cy="62.3" r="4.5" fill="none" stroke="rgba(255,255,255,0.68)" stroke-width="0.9"/>
        ${roleLayersSvg}
        <g transform="translate(8,7)">
          <rect x="0" y="0" width="76" height="14" rx="4" fill="rgba(5,11,22,0.82)" stroke="rgba(148,163,184,0.28)" stroke-width="0.75"/>
          <circle cx="8" cy="7" r="2.3" fill="${won ? '#34D399' : '#FB7185'}"/>
          <text x="14.5" y="9.6" fill="#E2E8F0" font-size="6.8" font-weight="800" font-family="IBM Plex Mono, monospace">CDC · ATLANTA</text>
        </g>
        <g transform="translate(242,165)">
          <rect x="0" y="0" width="130" height="14" rx="4" fill="${hudStampBg}" stroke="${hudStampCol}" stroke-opacity="0.52" stroke-width="0.75"/>
          <text x="65" y="9.6" text-anchor="middle" fill="${hudStampCol}" font-size="6.7" font-weight="800" font-family="IBM Plex Mono, monospace">${esc(hudStampTxt)}</text>
        </g>
      </svg>
      ${deployed.length > 0 ? `
        <div class="pand-map-footer">
          <div class="pand-map-legend" style="--p-cols:${colsCount};">
            ${deployed.map((dp) => {
              const note = buildPandemicRoleImpactNote(dp, { won, curesCount, eradCount: eradSet.size, outbreaks, deployed });
              return `
                <button type="button" data-pand-role="${dp.meta.id}" data-pand-note="${esc(`${dp.name} (${dp.meta.short}) · ${note}`)}" class="pand-layer-chip" style="--r-glow:${dp.meta.glow || dp.meta.col};">
                  <span class="pand-layer-ico" style="color:${dp.meta.glow || dp.meta.col};">${renderPandemicAbilityMiniSvg(dp.meta.id, 13)}</span>
                  <span class="pand-layer-txt">
                    <span class="pand-layer-role">${esc(dp.meta.short)}</span>
                    <span class="pand-layer-sub font-mono-num">${esc(dp.meta.layer)}</span>
                  </span>
                </button>
              `;
            }).join('')}
          </div>
          <div class="pand-map-readout" data-pand-readout="1">${esc(defaultReadout)}</div>
        </div>
      ` : ''}
    </div>
  `;
}

// =========================================================================
// SKY TEAM — SILUETAS DE TRIPULACIÓN, CABINA EFIS (PFD) Y RADAR DE RUTAS
// =========================================================================
function renderSkyTeamRoleSvg(roleTag = 'Piloto', size = 40, extraCls = '') {
  const isCopilot = normName(roleTag) === 'copiloto';
  const clsAttr = extraCls ? ` class="${extraCls}"` : '';
  const wh = `width="${size}" height="${size}"${clsAttr}`;

  if (!isCopilot) {
    // PILOTO: busto de comandante con gorra de visera, insignia alada, gafas aviador y 4 galones
    return `<svg ${wh} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M18 17.5 32 10l14 7.5-2.6 5H20.6l-2.6-5Z" fill="#FFFFFF" opacity="0.96"/>
      <path d="M20.5 22.2h23" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M27.5 16h9l-1.5 2.4h-6L27.5 16Z" fill="currentColor" opacity="0.85"/>
      <path d="M24 24.5c0 4.6 3.2 8.4 8 8.4s8-3.8 8-8.4H24Z" fill="currentColor"/>
      <rect x="24.5" y="24" width="6.5" height="3.8" rx="1.6" fill="#FFFFFF" opacity="0.88"/>
      <rect x="33" y="24" width="6.5" height="3.8" rx="1.6" fill="#FFFFFF" opacity="0.88"/>
      <path d="M31 25.5h2" stroke="#FFFFFF" stroke-width="1.4"/>
      <path d="M11 58c1.2-12.4 8.8-20.5 21-20.5s19.8 8.1 21 20.5H11Z" fill="currentColor"/>
      <path d="M26 38.2 32 48l6-9.8" stroke="#FFFFFF" stroke-width="2.1" stroke-linejoin="round" opacity="0.85"/>
      <path d="M32 45.5V58" stroke="#FFFFFF" stroke-width="2.2" opacity="0.72"/>
      <path d="M15 44h6.5M14.5 47h7M14 50h7.5M13.6 53h7.9" stroke="#FDE68A" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M42.5 44H49M42.5 47h7M42.5 50H50M42.5 53h7.9" stroke="#FDE68A" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`;
  }

  // COPILOTO: busto de primer oficial con auriculares de cabina, micrófono articulado y 3 galones
  return `<svg ${wh} viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <path d="M23.5 22c0-5 3.8-8.8 8.5-8.8s8.5 3.8 8.5 8.8c0 4.6-3.3 8.5-8.5 8.5s-8.5-3.9-8.5-8.5Z" fill="currentColor"/>
    <path d="M21 21.5c0-6.4 4.8-11.2 11-11.2s11 4.8 11 11.2" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
    <rect x="18.6" y="18.8" width="4" height="7.6" rx="1.9" fill="#FFFFFF"/>
    <rect x="41.4" y="18.8" width="4" height="7.6" rx="1.9" fill="#FFFFFF"/>
    <path d="M42.5 25.8c0 3.2-2.6 4.6-7.4 4.6" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="34.4" cy="30.4" r="1.5" fill="#FFFFFF"/>
    <path d="M11 58c1.2-12.4 8.8-20.5 21-20.5s19.8 8.1 21 20.5H11Z" fill="currentColor"/>
    <path d="M26 38.2 32 47.5l6-9.3" stroke="#FFFFFF" stroke-width="2.1" stroke-linejoin="round" opacity="0.82"/>
    <path d="M15 45.5h6.5M14.5 48.8h7M14 52.1h7.5" stroke="#FDE68A" stroke-width="1.7" stroke-linecap="round"/>
    <path d="M42.5 45.5H49M42.5 48.8h7M42.5 52.1H50" stroke="#FDE68A" stroke-width="1.7" stroke-linecap="round"/>
  </svg>`;
}

function renderSkyTeamSystemSvg(sysName = '', size = 13) {
  const k = normName(sysName);
  const wh = `width="${size}" height="${size}" class="shrink-0"`;
  if (k === normName('Inclinación')) {
    return `<svg ${wh} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M5 12h4l2 2 2-2h6"/></svg>`;
  }
  if (k === normName('Colisión')) {
    return `<svg ${wh} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke-dasharray="3 2"/><circle cx="12" cy="12" r="4"/><path d="M12 12 18.5 5.5"/></svg>`;
  }
  if (k === normName('Tren')) {
    return `<svg ${wh} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v9M7 13h10"/><circle cx="8" cy="17.5" r="2.6"/><circle cx="16" cy="17.5" r="2.6"/></svg>`;
  }
  if (k === normName('Flaps')) {
    return `<svg ${wh} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10h11l7 5.5H13L3 10Z" fill="currentColor" fill-opacity="0.16"/><path d="M14 10v6"/></svg>`;
  }
  if (k === normName('Frenos')) {
    return `<svg ${wh} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="2"/><path d="M4 7.5a10 10 0 0 0 0 9M20 7.5a10 10 0 0 1 0 9"/></svg>`;
  }
  // Pista
  return `<svg ${wh} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 20 9.5 4h5L18 20"/><path d="M12 7v2.5M12 12.5v2.5M12 18v2"/></svg>`;
}

function renderSkyTeamHeroBgSvg(won = true, { isBitacora = false } = {}) {
  const col = won ? 'rgba(56,189,248,0.16)' : 'rgba(251,113,133,0.18)';
  return `
    <div class="sky-cockpit-bg" aria-hidden="true">
      <svg class="w-full h-full" viewBox="0 0 360 190" preserveAspectRatio="xMaxYMid slice" fill="none">
        <circle cx="304" cy="74" r="72" stroke="${col}" stroke-width="1" stroke-dasharray="3 5"/>
        <circle cx="304" cy="74" r="44" stroke="${col}" stroke-width="1"/>
        <path d="M232 74h144M304 2v144" stroke="${col}" stroke-width="0.8"/>
        <path d="M22 146 L112 146" stroke="${col}" stroke-width="1" stroke-dasharray="4 4"/>
      </svg>
      <div class="pand-squad-stage ${isBitacora ? 'is-bitacora' : ''}">
        <span class="pand-squad-fig" style="--r-col:#7DD3FC; z-index:10;">${renderSkyTeamRoleSvg('Piloto', 64)}</span>
        <span class="pand-squad-fig" style="--r-col:#FCD34D; z-index:9;">${renderSkyTeamRoleSvg('Copiloto', 64)}</span>
      </div>
    </div>
  `;
}

// Instrumento EFIS Glass-Cockpit v6 — Sinópticos Airbus ECAM + TCAS ND Pro + Consola Completa por Puesto
function renderSkyTeamCockpitSvg({ won = true, track = 'Verde', airportMeta = null, incidents = [], focusSys = '', focusColor = '', crewName = '' } = {}) {
  const incArr = Array.isArray(incidents) ? incidents : [];
  const incSet = new Set(incArr.map((s) => normName(s)));
  const failAxis = !won && incSet.has(normName('Inclinación'));
  const failTcas = !won && incSet.has(normName('Colisión'));
  const failGear = !won && incSet.has(normName('Tren'));
  const failFlaps = !won && incSet.has(normName('Flaps'));
  const failBrakes = !won && incSet.has(normName('Frenos'));
  const failRunway = !won && incSet.has(normName('Pista'));
  const abortedInAir = !won && (failTcas || failAxis || failFlaps) && !failGear && !failBrakes && !failRunway;
  const activeFocus = String(focusSys || '').trim();
  const isCrewOverview = activeFocus === 'crew_piloto' || activeFocus === 'crew_copiloto';

  const tMeta = (typeof SKY_TEAM_TRACK_META !== 'undefined' && SKY_TEAM_TRACK_META[track]) || { id: track, col: '#16A34A', glow: '#34D399' };
  const uid = `sky_${Math.random().toString(36).slice(2, 7)}`;
  const hasRealIata = Boolean(airportMeta && !airportMeta.isGeneric && airportMeta.iata);
  const terrain = airportMeta?.terrain || 'city';
  const rwyCode = hasRealIata ? airportMeta.rwy : `PISTA ${track.toUpperCase()}`;
  const topBarLeft = hasRealIata
    ? `ILS · ${airportMeta.iata} · ${airportMeta.rwy}`
    : `ILS · PISTA ${track.toUpperCase()}`;

  const primaryMode = won
    ? 'win'
    : (failTcas ? 'tcas'
      : (failAxis ? 'axis'
        : (failGear ? 'gear'
          : (failFlaps ? 'flaps'
            : (failBrakes ? 'brakes'
              : (failRunway ? 'runway' : 'generic'))))));
  const viewMode = activeFocus || primaryMode;

  const activeAccent = focusColor || (
    (viewMode === 'tcas' && failTcas) || (viewMode === 'axis' && failAxis) || (viewMode === 'gear' && failGear) ||
    (viewMode === 'flaps' && failFlaps) || (viewMode === 'brakes' && failBrakes) || (viewMode === 'runway' && failRunway)
      ? '#FB7185'
      : (activeFocus === 'crew_piloto'
          ? '#38BDF8'
          : (activeFocus === 'crew_copiloto' ? '#FBBF24' : (activeFocus ? '#38BDF8' : (won ? '#34D399' : '#FB7185'))))
  );

  // ===== PFD IZQUIERDO (100% HONESTO · Coordenadas nativas x=[10..160], y=[8..152]) =====
  const bankDeg = failAxis ? -30 : 0;
  const pitchShiftY = failFlaps ? 10 : 0;
  const spdVal = failBrakes ? '176' : (failRunway ? '166' : (failFlaps ? '094' : (won ? '134' : '142')));
  const spdCol = (failBrakes || failRunway || failFlaps) ? '#FDA4AF' : '#6EE7B7';
  const altVal = (won || failGear || failBrakes)
    ? '0000'
    : (failTcas ? '3000' : (failRunway ? '1800' : (failAxis ? '1200' : (failFlaps ? '0900' : '1500'))));
  const altCol = (failRunway || failFlaps) ? '#FCD34D' : '#6EE7B7';

  const hdgBase = Math.round(((airportMeta?.hdg || 240) % 360) / 10);
  const hdgPrev = String((hdgBase + 34) % 36).padStart(2, '0');
  const hdgCur = String(hdgBase % 36).padStart(2, '0');
  const hdgNext = String((hdgBase + 2) % 36).padStart(2, '0');

  const pfdBadgeTxt = failAxis ? 'BANK -30°' : (failFlaps ? 'STALL · 094' : 'LEVEL · 0°');
  const pfdBadgeCol = (failAxis || failFlaps) ? '#FDA4AF' : '#6EE7B7';

  const pfdFocusFrame = (() => {
    if (!activeFocus || isCrewOverview) return '';
    if (activeFocus === 'axis') {
      return `<rect x="37" y="14" width="94" height="96" rx="9" fill="none" stroke="${activeAccent}" stroke-width="1.35" stroke-dasharray="4 3"/>`;
    }
    if (activeFocus === 'tcas') {
      return `<rect x="38" y="14" width="92" height="50" rx="8" fill="none" stroke="${activeAccent}" stroke-width="1.35" stroke-dasharray="4 3"/>`;
    }
    if (activeFocus === 'gear') {
      return `<rect x="59" y="12" width="52" height="16" rx="4.5" fill="none" stroke="${activeAccent}" stroke-width="1.3" stroke-dasharray="3 2.5"/>`;
    }
    if (activeFocus === 'flaps' || activeFocus === 'brakes') {
      return `<rect x="11.5" y="10" width="23" height="122" rx="4" fill="none" stroke="${activeAccent}" stroke-width="1.35" stroke-dasharray="3 2.5"/>`;
    }
    if (activeFocus === 'runway') {
      return `<rect x="132" y="10" width="26.5" height="122" rx="4" fill="none" stroke="${activeAccent}" stroke-width="1.35" stroke-dasharray="3 2.5"/>`;
    }
    return '';
  })();

  // Avión intruso en el cielo del PFD si hubo Colisión
  const pfdOtherPlaneSvg = failTcas
    ? `<g transform="translate(106,42)">
        <circle r="11.5" fill="rgba(225,29,72,0.22)" stroke="#FB7185" stroke-width="1.1" class="pand-map-pulse"/>
        <path d="M-10,1 L-3,-0.5 L3,-0.5 L10,1 L10,2.5 L3,1.8 L-3,1.8 L-10,2.5 Z" fill="#FFE4E6"/>
        <path d="M-3.8,-2.4 L3.8,-2.4 L3,-1.2 L-3,-1.2 Z" fill="#FDA4AF"/>
        <path d="M-0.8,-5.8 L0.8,-5.8 L1.5,-0.5 L-1.5,-0.5 Z" fill="#FB7185"/>
        <circle cx="0" cy="0.7" r="2.0" fill="#FFFFFF" stroke="#E11D48" stroke-width="0.85"/>
      </g>`
    : '';

  // Indicador superior del PFD (en vista de Puesto muestra placa del asiento; si no, indicador GEAR cuando aplica)
  const topPfdChip = isCrewOverview
    ? (() => {
        const isPil = activeFocus === 'crew_piloto';
        const cCol = isPil ? '#38BDF8' : '#FBBF24';
        const cBg = isPil ? 'rgba(2,132,199,0.34)' : 'rgba(217,119,6,0.34)';
        const lbl = crewName ? `${String(crewName).trim().split(/\s+/)[0].slice(0, 7).toUpperCase()} · ${isPil ? 'PIL' : 'COP'}` : (isPil ? 'PILOTO' : 'COPILOTO');
        return `<g transform="translate(46,13)"><rect x="0" y="0" width="78" height="13" rx="3.5" fill="${cBg}" stroke="${cCol}" stroke-width="0.85"/><text x="39" y="8.8" text-anchor="middle" fill="#FFFFFF" font-size="5.8" font-weight="800" font-family="IBM Plex Mono, monospace">${esc(lbl)}</text></g>`;
      })()
    : (failGear
        ? `<g transform="translate(61,13.5)"><rect x="0" y="0" width="48" height="12.5" rx="3" fill="rgba(136,19,55,0.92)" stroke="#FB7185" stroke-width="0.75"/><text x="24" y="8.6" text-anchor="middle" fill="#FFE4E6" font-size="5.8" font-weight="800" font-family="IBM Plex Mono, monospace">GEAR ✕✕✕</text></g>`
        : ((won || activeFocus === 'gear')
            ? `<g transform="translate(61,13.5)"><rect x="0" y="0" width="48" height="12.5" rx="3" fill="${abortedInAir ? 'rgba(15,23,42,0.86)' : 'rgba(6,78,59,0.88)'}" stroke="${abortedInAir ? '#38BDF8' : '#34D399'}" stroke-width="0.75"/><text x="24" y="8.6" text-anchor="middle" fill="${abortedInAir ? '#BAE6FD' : '#A7F3D0'}" font-size="5.8" font-weight="800" font-family="IBM Plex Mono, monospace">${abortedInAir ? 'GEAR STBY' : 'GEAR ▼▼▼'}</text></g>`
            : ''));

  // ===== SILUETA CENITAL AIRBUS A350 DE PRECISIÓN =====
  const drawEcamJetPlanform = (cx, cy, scale = 1, { strokeCol = 'rgba(203,213,225,0.52)', fillCol = 'rgba(148,163,184,0.12)', engineCol = '' } = {}) => `
    <g transform="translate(${cx},${cy}) scale(${scale})">
      <path d="M-5.5,-13 L-44,10 L-46,15.5 L-41,16.5 L-5.5,7 Z" fill="${fillCol}" stroke="${strokeCol}" stroke-width="1" stroke-linejoin="round"/>
      <path d="M5.5,-13 L44,10 L46,15.5 L41,16.5 L5.5,7 Z" fill="${fillCol}" stroke="${strokeCol}" stroke-width="1" stroke-linejoin="round"/>
      <path d="M-3.6,29 L-18,39 L-18,43 L-3.2,37 Z" fill="${fillCol}" stroke="${strokeCol}" stroke-width="0.9" stroke-linejoin="round"/>
      <path d="M3.6,29 L18,39 L18,43 L3.2,37 Z" fill="${fillCol}" stroke="${strokeCol}" stroke-width="0.9" stroke-linejoin="round"/>
      <rect x="-21" y="-6.5" width="6" height="12.5" rx="2.8" fill="${engineCol ? 'rgba(15,23,42,0.92)' : 'rgba(15,23,42,0.85)'}" stroke="${engineCol || strokeCol}" stroke-width="${engineCol ? '1.15' : '0.85'}"/>
      <rect x="15" y="-6.5" width="6" height="12.5" rx="2.8" fill="${engineCol ? 'rgba(15,23,42,0.92)' : 'rgba(15,23,42,0.85)'}" stroke="${engineCol || strokeCol}" stroke-width="${engineCol ? '1.15' : '0.85'}"/>
      <path d="M0,-44 C4.6,-40 5.8,-30 5.8,-18 L5.8,24 C5.8,33 3.2,40 0,44 C-3.2,40 -5.8,33 -5.8,24 L-5.8,-18 C-5.8,-30 -4.6,-40 0,-44 Z" fill="rgba(15,23,42,0.86)" stroke="${strokeCol}" stroke-width="1.1"/>
      <path d="M-3.5,-34.5 Q0,-37 3.5,-34.5 L2.8,-32 Q0,-33.6 -2.8,-32 Z" fill="#38BDF8" opacity="0.68"/>
      <line x1="0" y1="26" x2="0" y2="42" stroke="${strokeCol}" stroke-width="1.3" stroke-linecap="round"/>
    </g>
  `;

  const renderTerrainSilhouette = () => {
    if (terrain === 'mountain') {
      return `
        <path d="M168 122 L188 82 L208 102 L236 60 L264 100 L292 74 L320 98 L348 68 L370 106 L370 152 L168 152 Z" fill="rgba(56,189,248,0.06)"/>
        <path d="M188 82 L194 90 L186 88 Z M236 60 L244 72 L230 70 Z M292 74 L298 82 L288 80 Z M348 68 L354 78 L343 76 Z" fill="rgba(224,242,254,0.16)"/>
        <path d="M168 122 L188 82 L208 102 L236 60 L264 100 L292 74 L320 98 L348 68 L370 106" fill="none" stroke="rgba(148,163,184,0.20)" stroke-width="0.9"/>
      `;
    }
    if (terrain === 'coastal') {
      return `
        <path d="M168 124 Q202 118 236 124 T304 124 T370 124 L370 152 L168 152 Z" fill="rgba(14,165,233,0.09)"/>
        <path d="M176 130 Q198 127 220 130 M240 135 Q264 132 288 135" fill="none" stroke="rgba(125,211,252,0.18)" stroke-width="0.85"/>
      `;
    }
    return `
      <g fill="rgba(148,163,184,0.09)">
        <rect x="178" y="96" width="9" height="24" rx="1"/>
        <rect x="190" y="86" width="11" height="34" rx="1"/>
        <rect x="204" y="102" width="8" height="18" rx="1"/>
        <path d="M219 120 V94 H216 L218 86 H228 L230 94 H227 V120 Z"/>
        <circle cx="223" cy="84" r="1.4" fill="#34D399" opacity="0.8"/>
      </g>
    `;
  };

  // ===== MFD DERECHO (x=[168..370], y=[8..152]) =====
  let mfdTitle = '';
  let mfdBadgeTxt = '';
  let mfdBadgeCol = '#6EE7B7';
  let mfdBadgeBg = 'rgba(6,78,59,0.78)';
  let mfdBodySvg = '';

  const setBadge = (mode, txt) => {
    mfdBadgeTxt = txt;
    if (mode === 'fail') { mfdBadgeCol = '#FDA4AF'; mfdBadgeBg = 'rgba(136,19,55,0.84)'; }
    else if (mode === 'standby') { mfdBadgeCol = '#BAE6FD'; mfdBadgeBg = 'rgba(14,116,144,0.45)'; }
    else if (mode === 'gold') { mfdBadgeCol = '#FDE68A'; mfdBadgeBg = 'rgba(120,53,15,0.78)'; }
    else if (mode === 'pilot') { mfdBadgeCol = '#BAE6FD'; mfdBadgeBg = 'rgba(2,132,199,0.36)'; }
    else if (mode === 'copilot') { mfdBadgeCol = '#FDE68A'; mfdBadgeBg = 'rgba(217,119,6,0.36)'; }
    else { mfdBadgeCol = '#6EE7B7'; mfdBadgeBg = 'rgba(6,78,59,0.78)'; }
  };

  if (isCrewOverview) {
    // ===== CONSOLA RESUMEN DE PUESTO (PILOTO O COPILOTO) — TODAS SUS TAREAS A LA VEZ =====
    const isPil = viewMode === 'crew_piloto';
    const seatCol = isPil ? '#38BDF8' : '#FBBF24';
    const seatFill = isPil ? 'rgba(56,189,248,0.22)' : 'rgba(251,191,36,0.22)';
    const mkSt = (failed, isGround) => (failed ? 'fail' : (won ? 'ok' : (abortedInAir && isGround ? 'standby' : 'ok')));
    const colFor = (st) => (st === 'fail' ? '#FB7185' : (st === 'standby' ? '#7DD3FC' : '#34D399'));
    const txtFor = (st) => (st === 'fail' ? 'FALLO' : (st === 'standby' ? 'STBY' : 'OK'));

    const tasks = isPil
      ? [
          { lbl: 'EJE',    st: mkSt(failAxis, false) },
          { lbl: 'TREN',   st: mkSt(failGear, true) },
          { lbl: 'FRENOS', st: mkSt(failBrakes, true) },
          { lbl: 'PISTA',  st: mkSt(failRunway, true) },
        ]
      : [
          { lbl: 'EJE',    st: mkSt(failAxis, false) },
          { lbl: 'RADIO',  st: mkSt(failTcas, false) },
          { lbl: 'FLAPS',  st: mkSt(failFlaps, false) },
          { lbl: 'PISTA',  st: mkSt(failRunway, true) },
        ];

    const failCnt = tasks.filter((t) => t.st === 'fail').length;
    mfdTitle = isPil ? 'PUESTO · PILOTO' : 'PUESTO · COPILOTO';
    setBadge(failCnt > 0 ? 'fail' : (isPil ? 'pilot' : 'copilot'), failCnt > 0 ? `${4 - failCnt}/4 · ${failCnt} FALLO` : '4/4 SIN FALLO');

    const axisSt = tasks[0].st;
    const engSt = tasks[3].st;
    const axisCol = axisSt === 'fail' ? '#FB7185' : seatCol;
    const engCol = engSt === 'fail' ? '#FB7185' : seatCol;

    let zonesOverlaySvg = `
      <!-- Eje / Alabeo en ambas puntas de ala -->
      <path d="M184,90 A52 52 0 0 0 186,104 M280,90 A52 52 0 0 1 278,104" fill="none" stroke="${axisCol}" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="190" cy="96" r="2.8" fill="${axisCol}" ${axisSt === 'fail' ? 'class="pand-map-pulse"' : ''}/>
      <circle cx="274" cy="96" r="2.8" fill="${axisCol}" ${axisSt === 'fail' ? 'class="pand-map-pulse"' : ''}/>
      <!-- Estela de empuje motores (Pista / Velocidad) -->
      <line x1="215" y1="88" x2="215" y2="96" stroke="${engCol}" stroke-width="1.3" stroke-dasharray="2 2"/>
      <line x1="249" y1="88" x2="249" y2="96" stroke="${engCol}" stroke-width="1.3" stroke-dasharray="2 2"/>
    `;

    if (isPil) {
      const gCol = tasks[1].st === 'fail' ? '#FB7185' : seatCol;
      const bCol = tasks[2].st === 'fail' ? '#FB7185' : seatCol;
      zonesOverlaySvg += `
        <!-- 3 Bahías de Tren (Piloto) -->
        <rect x="228" y="51" width="8" height="8" rx="2" fill="rgba(15,23,42,0.9)" stroke="${gCol}" stroke-width="1.2"/>
        <circle cx="232" cy="55" r="1.8" fill="${gCol}"/>
        <!-- Frenos + Tren principal en ambas alas -->
        <circle cx="215" cy="86" r="6.2" fill="${tasks[2].st === 'fail' || tasks[1].st === 'fail' ? 'rgba(244,63,94,0.28)' : seatFill}" stroke="${bCol}" stroke-width="1.25" ${tasks[2].st === 'fail' || tasks[1].st === 'fail' ? 'class="pand-map-pulse"' : ''}/>
        <circle cx="249" cy="86" r="6.2" fill="${tasks[2].st === 'fail' || tasks[1].st === 'fail' ? 'rgba(244,63,94,0.28)' : seatFill}" stroke="${bCol}" stroke-width="1.25" ${tasks[2].st === 'fail' || tasks[1].st === 'fail' ? 'class="pand-map-pulse"' : ''}/>
        <circle cx="215" cy="86" r="2.2" fill="${gCol}"/>
        <circle cx="249" cy="86" r="2.2" fill="${gCol}"/>
      `;
    } else {
      const rCol = tasks[1].st === 'fail' ? '#FB7185' : seatCol;
      const fCol = tasks[2].st === 'fail' ? '#FB7185' : seatCol;
      const fFill = tasks[2].st === 'fail' ? 'rgba(244,63,94,0.34)' : seatFill;
      zonesOverlaySvg += `
        <!-- Ondas de Radio / TCAS desde el morro (Copiloto) -->
        <path d="M222,43 A14 14 0 0 1 242,43" fill="none" stroke="${rCol}" stroke-width="1.25" stroke-linecap="round"/>
        <path d="M217,37 A21 21 0 0 1 247,37" fill="none" stroke="${rCol}" stroke-width="1.1" stroke-dasharray="3 2.5" stroke-linecap="round"/>
        ${tasks[1].st === 'fail' ? `<circle cx="232" cy="36" r="8" fill="rgba(244,63,94,0.20)" stroke="#FB7185" stroke-width="1.1" class="pand-map-pulse"/>` : ''}
        <!-- 4 Paneles de Flaps en el borde de salida (Copiloto) -->
        <path d="M226,89 L211,94 L213,98.5 L227,93.5 Z" fill="${fFill}" stroke="${fCol}" stroke-width="1.15"/>
        <path d="M209,94.5 L194,98.5 L195,102.5 L210,98.5 Z" fill="${fFill}" stroke="${fCol}" stroke-width="1.15"/>
        <path d="M238,89 L253,94 L251,98.5 L237,93.5 Z" fill="${fFill}" stroke="${fCol}" stroke-width="1.15"/>
        <path d="M255,94.5 L270,98.5 L269,102.5 L254,98.5 Z" fill="${fFill}" stroke="${fCol}" stroke-width="1.15"/>
      `;
    }

    const footTxt = failCnt > 0
      ? `RESUMEN ${isPil ? 'PILOTO' : 'COPILOTO'} · INCIDENCIA DETECTADA`
      : `RESUMEN ${isPil ? 'PILOTO' : 'COPILOTO'} · TODOS SUS SISTEMAS OK`;

    mfdBodySvg = `
      ${drawEcamJetPlanform(232, 84, 0.94, { strokeCol: isPil ? 'rgba(125,211,252,0.62)' : 'rgba(253,224,71,0.62)', fillCol: isPil ? 'rgba(14,165,233,0.10)' : 'rgba(245,158,11,0.10)', engineCol: engCol })}
      ${zonesOverlaySvg}
      <!-- Columna derecha: las 4 tareas del asiento en vivo -->
      <g transform="translate(292,39)">
        <text x="0" y="0" fill="rgba(148,163,184,0.74)" font-size="5.5" font-weight="800" font-family="IBM Plex Mono, monospace">SISTEMAS (4)</text>
        ${tasks.map((tk, idx) => {
          const ry = 8 + idx * 21;
          const tc = colFor(tk.st);
          const isF = tk.st === 'fail';
          return `
            <rect x="0" y="${ry}" width="68" height="17" rx="4" fill="${isF ? 'rgba(136,19,55,0.52)' : 'rgba(15,23,42,0.82)'}" stroke="${tc}" stroke-opacity="${isF ? '0.82' : '0.45'}" stroke-width="0.95"/>
            <circle cx="8.5" cy="${ry + 8.5}" r="2.6" fill="${tc}"/>
            <text x="15" y="${ry + 10.8}" fill="#F8FAFC" font-size="5.6" font-weight="800" font-family="IBM Plex Mono, monospace">${tk.lbl}</text>
            <text x="63" y="${ry + 10.8}" text-anchor="end" fill="${tc}" font-size="5.4" font-weight="800" font-family="IBM Plex Mono, monospace">${txtFor(tk.st)}</text>
          `;
        }).join('')}
      </g>
      <text x="269" y="144" text-anchor="middle" fill="${failCnt > 0 ? '#FDA4AF' : seatCol}" font-size="5.5" font-weight="800" font-family="IBM Plex Mono, monospace">${footTxt}</text>
    `;
  } else if (viewMode === 'win') {
    mfdTitle = 'ILS · 6000→0 FT';
    setBadge(track === 'Negro' ? 'gold' : 'ok', track === 'Negro' ? 'ACE · R7' : 'TOUCHDOWN · R7');
    mfdBodySvg = `
      ${renderTerrainSilhouette()}
      <line x1="184" y1="38" x2="254" y2="118" stroke="rgba(148,163,184,0.22)" stroke-width="1" stroke-dasharray="2.5 3.5"/>
      <path d="M184 38 Q222 72 254 118 L348 118" fill="none" stroke="rgba(16,185,129,0.28)" stroke-width="6" stroke-linecap="round"/>
      <path d="M184 38 Q222 72 254 118 L348 118" fill="none" stroke="#34D399" stroke-width="1.8" stroke-dasharray="4 3" class="pand-air-arc"/>
      ${[[184,38],[196,50],[209,64],[222,78],[234,93],[244,106],[254,118]].map(([rx, ry], idx) =>
        `<circle cx="${rx}" cy="${ry}" r="${idx === 6 ? 3.5 : 2.0}" fill="${idx === 6 ? '#34D399' : '#A7F3D0'}" stroke="#064E3B" stroke-width="0.75"/>`
      ).join('')}
      <rect x="246" y="118" width="114" height="9" rx="2.5" fill="#1E293B" stroke="rgba(226,232,240,0.48)" stroke-width="1"/>
      <line x1="256" y1="122.5" x2="350" y2="122.5" stroke="#F8FAFC" stroke-width="1.1" stroke-dasharray="5 4" opacity="0.86"/>
      <circle cx="250" cy="122.5" r="2.2" fill="#34D399"/>
      <circle cx="356" cy="122.5" r="2.2" fill="#FB7185"/>
      <g transform="translate(314,109)">
        <path d="M-15,-1.2 L-20,-9.5 L-15,-9.5 L-10,-1.2 Z" fill="#38BDF8"/>
        <path d="M-16,-1.4 L10,-1.4 Q17,-1.4 20,2 Q17,4.2 10,4.2 L-13,4.2 Q-17,3.8 -16,-1.4 Z" fill="#F8FAFC"/>
        <path d="M12.5,-0.5 L16.6,0.9 L13,1.3 Z" fill="#0C4A6E"/>
        <path d="M-4,1.5 L5,1.5 L1.5,5.2 L-6,4.6 Z" fill="#0EA5E9"/>
        <line x1="-2.5" y1="4.2" x2="-2.5" y2="8.2" stroke="#6EE7B7" stroke-width="1.35" stroke-linecap="round"/>
        <line x1="9.5" y1="4.2" x2="9.5" y2="8.2" stroke="#6EE7B7" stroke-width="1.35" stroke-linecap="round"/>
        <circle cx="-2.5" cy="8.6" r="1.4" fill="#34D399"/>
        <circle cx="9.5" cy="8.6" r="1.4" fill="#34D399"/>
        <line x1="-20" y1="1.2" x2="-31" y2="1.2" stroke="#34D399" stroke-width="1.4" stroke-dasharray="3 2"/>
      </g>
      <text x="178" y="143" fill="rgba(148,163,184,0.70)" font-size="5.8" font-weight="800" font-family="IBM Plex Mono, monospace">SENDA</text>
      ${['#F8FAFC', '#F8FAFC', '#FB7185', '#FB7185'].map((pc, pi) => `<circle cx="${207 + pi * 7}" cy="141" r="2.3" fill="${pc}"/>`).join('')}
      <text x="360" y="143" text-anchor="end" fill="#A7F3D0" font-size="5.8" font-weight="800" font-family="IBM Plex Mono, monospace">${esc(hasRealIata ? airportMeta.rwy : 'R1→R7 OK')}</text>
    `;
  } else if (viewMode === 'tcas') {
    // ===== AIRBUS NAVIGATION DISPLAY (ND) TCAS PRO + COLUMNA TELEMETRÍA TCAS II =====
    const bad = failTcas;
    const tCol = bad ? '#FB7185' : '#34D399';
    const arcCol = bad ? 'rgba(251,113,133,0.34)' : 'rgba(56,189,248,0.30)';
    mfdTitle = 'ECAM · TCAS';
    setBadge(bad ? 'fail' : 'ok', bad ? 'RA! · COLISIÓN' : 'CORREDOR LIBRE');

    // Centro del radar ND a la izquierda (x=232, y=108) con arco de brújula arriba!
    const rCx = 232, rCy = 104;
    const compassTicks = [-50, -35, -20, -5, 10, 25, 40, 55].map((deg) => {
      const rad = ((deg - 90) * Math.PI) / 180;
      const x1 = (rCx + Math.cos(rad) * 52).toFixed(1);
      const y1 = (rCy + Math.sin(rad) * 52).toFixed(1);
      const x2 = (rCx + Math.cos(rad) * 56).toFixed(1);
      const y2 = (rCy + Math.sin(rad) * 56).toFixed(1);
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${arcCol}" stroke-width="1"/>`;
    }).join('');

    mfdBodySvg = `
      <!-- Arco de brújula Airbus ND + anillos de alcance 5NM / 10NM -->
      <path d="M180,96 A54 54 0 0 1 284,96" fill="none" stroke="${arcCol}" stroke-width="1.15"/>
      <path d="M196,99 A36 36 0 0 1 268,99" fill="none" stroke="rgba(148,163,184,0.22)" stroke-width="0.9" stroke-dasharray="3 3"/>
      <path d="M214,102 A18 18 0 0 1 250,102" fill="none" stroke="rgba(148,163,184,0.20)" stroke-width="0.85" stroke-dasharray="2.5 2.5"/>
      ${compassTicks}
      <!-- Eje de aproximación ILS centrado -->
      <line x1="${rCx}" y1="44" x2="${rCx}" y2="124" stroke="${bad ? 'rgba(244,63,94,0.24)' : 'rgba(52,211,153,0.26)'}" stroke-width="1" stroke-dasharray="3 3"/>
      <text x="180" y="54" fill="rgba(148,163,184,0.62)" font-size="5.2" font-weight="800" font-family="IBM Plex Mono, monospace">10NM</text>
      <text x="195" y="74" fill="rgba(148,163,184,0.52)" font-size="5.0" font-weight="700" font-family="IBM Plex Mono, monospace">5NM</text>

      ${bad ? `
        <!-- Zona roja de conflicto TCAS RA -->
        <circle cx="${rCx}" cy="76" r="18" fill="rgba(225,29,72,0.12)" stroke="rgba(251,113,133,0.45)" stroke-width="1" stroke-dasharray="3 2"/>
        <circle cx="${rCx}" cy="76" r="11" fill="rgba(244,63,94,0.18)" stroke="#FB7185" stroke-width="1.2" class="pand-map-pulse"/>
        <!-- Vector de nuestro vuelo subiendo desde (232,110) hacia (232,76) -->
        <line x1="${rCx}" y1="110" x2="${rCx}" y2="79" stroke="#38BDF8" stroke-width="1.5" stroke-dasharray="3.5 2.5" class="pand-air-arc"/>
        <!-- Vector del tráfico intruso cruzando desde (274,56) hacia (232,76) -->
        <line x1="274" y1="56" x2="236" y2="75" stroke="#FB7185" stroke-width="1.5" stroke-dasharray="3.5 2.5" class="pand-air-arc"/>
        <!-- Símbolo oficial TCAS RA (cuadrado rojo sólido) + corchetes de impacto en (232,76) -->
        <g transform="translate(${rCx},76)">
          <path d="M-8,-4 V-8 H-4 M4,-8 H8 V-4 M8,4 V8 H4 M-4,8 H-8 V4" fill="none" stroke="#FFE4E6" stroke-width="1.15" stroke-linecap="round"/>
          <rect x="-4.2" y="-4.2" width="8.4" height="8.4" rx="1.2" fill="#E11D48" stroke="#FFFFFF" stroke-width="0.9"/>
        </g>
        <!-- Avión intruso (rojo) entrando por derecha con etiqueta de altitud 00 -->
        <g transform="translate(268,59) rotate(-116) scale(0.24)">
          <path d="M0,-44 C5,-38 6,-26 6,-14 L44,10 L44,16 L6,7 L6,26 L18,38 L18,43 L4,37 L0,44 L-4,37 L-18,43 L-18,38 L-6,26 L-6,7 L-44,16 L-44,10 L-6,-14 C-6,-26 -5,-38 0,-44 Z" fill="#FECDD3" stroke="#E11D48" stroke-width="3"/>
        </g>
        <text x="266" y="47" text-anchor="middle" fill="#FDA4AF" font-size="5.2" font-weight="800" font-family="IBM Plex Mono, monospace">TFC 00</text>
        <!-- Nuestro avión (azul/blanco) en la base del ND -->
        <g transform="translate(${rCx},112) scale(0.26)">
          <path d="M0,-44 C5,-38 6,-26 6,-14 L44,10 L44,16 L6,7 L6,26 L18,38 L18,43 L4,37 L0,44 L-4,37 L-18,43 L-18,38 L-6,26 L-6,7 L-44,16 L-44,10 L-6,-14 C-6,-26 -5,-38 0,-44 Z" fill="#E0F2FE" stroke="#0EA5E9" stroke-width="2.8"/>
        </g>
        <text x="200" y="116" fill="#7DD3FC" font-size="5.2" font-weight="800" font-family="IBM Plex Mono, monospace">OWN</text>
      ` : `
        <!-- Haz de barrido limpio verde -->
        <path d="M${rCx},${rCy} L212,56 A54 54 0 0 1 258,58 Z" fill="rgba(52,211,153,0.14)"/>
        <!-- Nuestro avión en la base del ND -->
        <g transform="translate(${rCx},108) scale(0.26)">
          <path d="M0,-44 C5,-38 6,-26 6,-14 L44,10 L44,16 L6,7 L6,26 L18,38 L18,43 L4,37 L0,44 L-4,37 L-18,43 L-18,38 L-6,26 L-6,7 L-44,16 L-44,10 L-6,-14 C-6,-26 -5,-38 0,-44 Z" fill="#E0F2FE" stroke="#34D399" stroke-width="2.8"/>
        </g>
        <!-- Dos tráficos lejanos despejados por radio (rombos huecos TCAS) -->
        <g transform="translate(196,74)">
          <polygon points="0,-4 4,0 0,4 -4,0" fill="none" stroke="#34D399" stroke-width="1.2"/>
          <text x="6" y="2" fill="#A7F3D0" font-size="5.0" font-weight="800" font-family="IBM Plex Mono, monospace">+12</text>
        </g>
        <g transform="translate(268,68)">
          <polygon points="0,-4 4,0 0,4 -4,0" fill="none" stroke="#34D399" stroke-width="1.2"/>
          <text x="-18" y="2" fill="#A7F3D0" font-size="5.0" font-weight="800" font-family="IBM Plex Mono, monospace">-15</text>
        </g>
      `}

      <!-- Columna derecha TCAS II (exacta a BLOQUEOS / PALANCA / AUTOBRAKE) -->
      <g transform="translate(294,44)">
        <text x="0" y="0" fill="rgba(148,163,184,0.74)" font-size="5.5" font-weight="800" font-family="IBM Plex Mono, monospace">TCAS II</text>
        ${[
          ['DIST',  bad ? '0.0NM' : '>5NM', 10],
          ['ALT Δ', bad ? '000FT' : 'CLR',  32],
          ['AVISO', bad ? 'RA!'   : 'OK',   54],
        ].map(([k, v, ry]) => `
          <rect x="0" y="${ry}" width="66" height="17" rx="4" fill="${bad ? 'rgba(136,19,55,0.46)' : 'rgba(15,23,42,0.82)'}" stroke="${tCol}" stroke-opacity="${bad ? '0.72' : '0.45'}" stroke-width="0.95"/>
          <circle cx="8" cy="${ry + 8.5}" r="2.5" fill="${tCol}"/>
          <text x="14" y="${ry + 10.7}" fill="#E2E8F0" font-size="5.5" font-weight="800" font-family="IBM Plex Mono, monospace">${k}</text>
          <text x="61" y="${ry + 10.7}" text-anchor="end" fill="${tCol}" font-size="5.5" font-weight="800" font-family="IBM Plex Mono, monospace">${v}</text>
        `).join('')}
      </g>
      <text x="269" y="144" text-anchor="middle" fill="${tCol}" font-size="5.6" font-weight="800" font-family="IBM Plex Mono, monospace">${bad ? 'ALERTA TCAS RA · TRÁFICO EN SENDA' : 'CORREDOR DESPEJADO · RADIO OK'}</text>
    `;
  } else if (viewMode === 'axis') {
    const bad = failAxis;
    const roll = bad ? -30 : 0;
    mfdTitle = 'EJE · ALABEO';
    setBadge(bad ? 'fail' : 'ok', bad ? 'EJE PERDIDO · -30°' : 'NIVELADO · 0.0°');
    mfdBodySvg = `
      <line x1="176" y1="96" x2="362" y2="96" stroke="rgba(148,163,184,0.22)" stroke-width="0.85"/>
      <polygon points="256,96 282,96 322,134 216,134" fill="rgba(30,41,59,0.72)" stroke="rgba(148,163,184,0.32)" stroke-width="0.9"/>
      <line x1="269" y1="98" x2="269" y2="132" stroke="#F8FAFC" stroke-width="1.1" stroke-dasharray="3.5 3.5" opacity="0.65"/>
      <path d="M217 82 A52 52 0 0 1 321 82" fill="none" stroke="${bad ? 'rgba(251,113,133,0.52)' : 'rgba(52,211,153,0.44)'}" stroke-width="1.25" stroke-dasharray="3 3"/>
      <line x1="269" y1="30" x2="269" y2="36" stroke="#FFFFFF" stroke-width="1.3"/>
      <text x="208" y="81" fill="rgba(148,163,184,0.65)" font-size="5.4" font-weight="800" font-family="IBM Plex Mono, monospace">-30°</text>
      <text x="323" y="81" fill="rgba(148,163,184,0.65)" font-size="5.4" font-weight="800" font-family="IBM Plex Mono, monospace">+30°</text>
      <g transform="translate(269,82) rotate(${roll})">
        <path d="M-48,0.5 L-7,-2.2 L7,-2.2 L48,0.5 L48,3.6 L7,2.6 L-7,2.6 L-48,3.6 Z" fill="#F8FAFC"/>
        <path d="M-48,0.5 L-50,-4.2 L-47,-4.2 L-45.5,0.5 Z M48,0.5 L50,-4.2 L47,-4.2 L45.5,0.5 Z" fill="${bad ? '#FB7185' : '#38BDF8'}"/>
        <path d="M-17,-5.2 L17,-5.2 L14,-2.8 L-14,-2.8 Z" fill="#CBD5E1"/>
        <path d="M-2.2,-18 L2.2,-18 L3.6,-2 L-3.6,-2 Z" fill="${bad ? '#E11D48' : '#0EA5E9'}"/>
        <circle cx="0" cy="0" r="6.5" fill="#FFFFFF" stroke="#0F172A" stroke-width="1"/>
        <circle cx="-18" cy="5.4" r="3.6" fill="#475569" stroke="#E2E8F0" stroke-width="0.9"/>
        <circle cx="18" cy="5.4" r="3.6" fill="#475569" stroke="#E2E8F0" stroke-width="0.9"/>
        ${bad ? `<circle cx="-48" cy="2" r="8.5" fill="rgba(244,63,94,0.22)" stroke="#FB7185" stroke-width="1.2" class="pand-map-pulse"/>`
              : `<circle cx="-48" cy="2" r="2.8" fill="#34D399"/><circle cx="48" cy="2" r="2.8" fill="#34D399"/>`}
      </g>
      <text x="269" y="144" text-anchor="middle" fill="${bad ? '#FDA4AF' : '#A7F3D0'}" font-size="5.8" font-weight="800" font-family="IBM Plex Mono, monospace">${bad ? 'ÁNGULO CRÍTICO · VUELCO EN FINAL' : 'ALAS HORIZONTALES · EJE EN 0°'}</text>
    `;
  } else if (viewMode === 'gear') {
    const st = failGear ? 'fail' : (abortedInAir ? 'standby' : 'ok');
    mfdTitle = 'ECAM · TREN';
    setBadge(st, st === 'fail' ? 'SIN DESPLEGAR' : (st === 'standby' ? 'EN SECUENCIA' : '3 VERDES · OK'));
    const podCol = st === 'fail' ? '#FB7185' : (st === 'standby' ? '#38BDF8' : '#34D399');
    const podBg = st === 'fail' ? 'rgba(136,19,55,0.88)' : (st === 'standby' ? 'rgba(14,116,144,0.45)' : 'rgba(6,78,59,0.88)');
    const podTxt = st === 'fail' ? '✕' : (st === 'standby' ? '○' : '▼');
    const footTxt = st === 'fail'
      ? 'TREN RETRAÍDO · SIN BLOQUEO'
      : (st === 'standby' ? 'SIN INCIDENCIA · VUELO ABORTADO EN AIRE' : '3 PATAS DESPLEGADAS Y BLOQUEADAS');
    mfdBodySvg = `
      ${drawEcamJetPlanform(234, 83, 0.96)}
      <g transform="translate(234,55)">
        ${st === 'fail' ? `<circle r="8" fill="rgba(244,63,94,0.22)" stroke="#FB7185" stroke-width="1" class="pand-map-pulse"/>` : ''}
        <rect x="-5" y="-5" width="10" height="10" rx="2.5" fill="${podBg}" stroke="${podCol}" stroke-width="1.2"/>
        <text x="0" y="2.6" text-anchor="middle" fill="#FFFFFF" font-size="6.4" font-weight="800" font-family="IBM Plex Mono, monospace">${podTxt}</text>
      </g>
      <g transform="translate(216,86)">
        ${st === 'fail' ? `<circle r="8" fill="rgba(244,63,94,0.22)" stroke="#FB7185" stroke-width="1" class="pand-map-pulse"/>` : ''}
        <rect x="-5.5" y="-5" width="11" height="10" rx="2.5" fill="${podBg}" stroke="${podCol}" stroke-width="1.2"/>
        <text x="0" y="2.6" text-anchor="middle" fill="#FFFFFF" font-size="6.4" font-weight="800" font-family="IBM Plex Mono, monospace">${podTxt}</text>
      </g>
      <g transform="translate(252,86)">
        ${st === 'fail' ? `<circle r="8" fill="rgba(244,63,94,0.22)" stroke="#FB7185" stroke-width="1" class="pand-map-pulse"/>` : ''}
        <rect x="-5.5" y="-5" width="11" height="10" rx="2.5" fill="${podBg}" stroke="${podCol}" stroke-width="1.2"/>
        <text x="0" y="2.6" text-anchor="middle" fill="#FFFFFF" font-size="6.4" font-weight="800" font-family="IBM Plex Mono, monospace">${podTxt}</text>
      </g>
      <g transform="translate(292,46)">
        <text x="0" y="0" fill="rgba(148,163,184,0.72)" font-size="5.6" font-weight="800" font-family="IBM Plex Mono, monospace">BLOQUEOS</text>
        ${[['MORRO', 12], ['ALA IZQ', 34], ['ALA DER', 56]].map(([lbl, ry]) => `
          <rect x="0" y="${ry}" width="66" height="16" rx="4" fill="rgba(15,23,42,0.78)" stroke="${podCol}" stroke-opacity="0.45" stroke-width="0.9"/>
          <circle cx="9" cy="${ry + 8}" r="2.8" fill="${podCol}"/>
          <text x="16" y="${ry + 10.3}" fill="#E2E8F0" font-size="5.8" font-weight="800" font-family="IBM Plex Mono, monospace">${lbl}</text>
          <text x="61" y="${ry + 10.3}" text-anchor="end" fill="${podCol}" font-size="5.8" font-weight="800" font-family="IBM Plex Mono, monospace">${st === 'fail' ? 'UP' : (st === 'standby' ? 'STBY' : 'LOCK')}</text>
        `).join('')}
      </g>
      <text x="269" y="144" text-anchor="middle" fill="${podCol}" font-size="5.6" font-weight="800" font-family="IBM Plex Mono, monospace">${footTxt}</text>
    `;
  } else if (viewMode === 'flaps') {
    const st = failFlaps ? 'fail' : (!won ? 'standby' : 'ok');
    mfdTitle = 'ECAM · FLAPS';
    setBadge(st, st === 'fail' ? 'FLAPS · STALL' : (st === 'standby' ? 'EN SECUENCIA' : 'FLAPS · FULL'));
    const fCol = st === 'fail' ? '#FB7185' : (st === 'standby' ? '#38BDF8' : '#34D399');
    const fFill = st === 'fail' ? 'rgba(244,63,94,0.34)' : (st === 'standby' ? 'rgba(56,189,248,0.26)' : 'rgba(16,185,129,0.36)');
    const activeSteps = st === 'fail' ? 1 : (st === 'standby' ? 2 : 4);
    const footTxt = st === 'fail'
      ? 'CONFIGURACIÓN INCOMPLETA · PÉRDIDA (STALL)'
      : (st === 'standby' ? 'SIN INCIDENCIA · CONFIGURACIÓN NOMINAL' : '4/4 FLAPS EXTENDIDOS · SUSTENTACIÓN OK');
    mfdBodySvg = `
      ${drawEcamJetPlanform(234, 83, 0.96)}
      <path d="M228,89 L212,94 L214,99 L229,94 Z" fill="${fFill}" stroke="${fCol}" stroke-width="1.25"/>
      <path d="M210,95 L194,99 L195,103 L211,99 Z" fill="${fFill}" stroke="${fCol}" stroke-width="1.25"/>
      <path d="M240,89 L256,94 L254,99 L239,94 Z" fill="${fFill}" stroke="${fCol}" stroke-width="1.25"/>
      <path d="M258,95 L274,99 L273,103 L257,99 Z" fill="${fFill}" stroke="${fCol}" stroke-width="1.25"/>
      ${st === 'fail' ? `<circle cx="212" cy="96" r="10" fill="none" stroke="#FB7185" stroke-width="1.15" class="pand-map-pulse"/><circle cx="256" cy="96" r="10" fill="none" stroke="#FB7185" stroke-width="1.15" class="pand-map-pulse"/>` : ''}
      <g transform="translate(296,46)">
        <text x="0" y="0" fill="rgba(148,163,184,0.72)" font-size="5.6" font-weight="800" font-family="IBM Plex Mono, monospace">PALANCA</text>
        ${[['FLAP 1', 10, 1], ['FLAP 2', 28, 2], ['FLAP 3', 46, 3], ['FULL', 64, 4]].map(([lbl, ry, idx]) => {
          const on = idx <= activeSteps;
          const c = !on ? 'rgba(148,163,184,0.22)' : fCol;
          return `
            <rect x="0" y="${ry}" width="62" height="14" rx="3.5" fill="${on ? 'rgba(15,23,42,0.84)' : 'rgba(15,23,42,0.42)'}" stroke="${c}" stroke-width="0.9"/>
            <rect x="4" y="${ry + 3.5}" width="8" height="7" rx="1.5" fill="${on ? c : 'rgba(148,163,184,0.18)'}"/>
            <text x="17" y="${ry + 9.4}" fill="${on ? '#F8FAFC' : 'rgba(148,163,184,0.52)'}" font-size="5.8" font-weight="800" font-family="IBM Plex Mono, monospace">${lbl}</text>
          `;
        }).join('')}
      </g>
      <text x="269" y="144" text-anchor="middle" fill="${fCol}" font-size="5.5" font-weight="800" font-family="IBM Plex Mono, monospace">${footTxt}</text>
    `;
  } else if (viewMode === 'brakes') {
    const st = failBrakes ? 'fail' : (abortedInAir ? 'standby' : 'ok');
    mfdTitle = 'ECAM · FRENOS';
    setBadge(st, st === 'fail' ? 'FRENOS · FALLO' : (st === 'standby' ? 'EN ESPERA · 0%' : 'APLICADOS · OK'));
    const bCol = st === 'fail' ? '#FB7185' : (st === 'standby' ? '#38BDF8' : '#34D399');
    const litStages = st === 'fail' ? 1 : (st === 'standby' ? 0 : 3);
    const footTxt = st === 'fail'
      ? 'POTENCIA INSUFICIENTE · SALIDA DE PISTA'
      : (st === 'standby' ? 'NO APLICADOS · VUELO INTERRUMPIDO EN AIRE' : 'FRENADO COMPLETO · DETENCIÓN SEGURA');
    mfdBodySvg = `
      ${drawEcamJetPlanform(232, 83, 0.96)}
      <g transform="translate(215,87)">
        <circle r="7.5" fill="${st === 'fail' ? 'rgba(244,63,94,0.28)' : (st === 'standby' ? 'rgba(56,189,248,0.16)' : 'rgba(16,185,129,0.24)')}" stroke="${bCol}" stroke-width="1.35" ${st === 'fail' ? 'class="pand-map-pulse"' : ''}/>
        <circle r="3" fill="${bCol}"/>
      </g>
      <g transform="translate(249,87)">
        <circle r="7.5" fill="${st === 'fail' ? 'rgba(244,63,94,0.28)' : (st === 'standby' ? 'rgba(56,189,248,0.16)' : 'rgba(16,185,129,0.24)')}" stroke="${bCol}" stroke-width="1.35" ${st === 'fail' ? 'class="pand-map-pulse"' : ''}/>
        <circle r="3" fill="${bCol}"/>
      </g>
      <g transform="translate(292,46)">
        <text x="0" y="0" fill="rgba(148,163,184,0.72)" font-size="5.6" font-weight="800" font-family="IBM Plex Mono, monospace">AUTOBRAKE</text>
        ${[['FASE 2', 12, 1], ['FASE 4', 34, 2], ['FASE 6', 56, 3]].map(([lbl, ry, idx]) => {
          const on = idx <= litStages;
          const c = !on ? 'rgba(148,163,184,0.22)' : bCol;
          return `
            <rect x="0" y="${ry}" width="66" height="16" rx="4" fill="${on ? 'rgba(15,23,42,0.86)' : 'rgba(15,23,42,0.44)'}" stroke="${c}" stroke-width="0.95"/>
            <text x="8" y="${ry + 10.3}" fill="${on ? '#F8FAFC' : 'rgba(148,163,184,0.52)'}" font-size="5.8" font-weight="800" font-family="IBM Plex Mono, monospace">${lbl}</text>
            <text x="60" y="${ry + 10.3}" text-anchor="end" fill="${on ? c : 'rgba(148,163,184,0.42)'}" font-size="5.6" font-weight="800" font-family="IBM Plex Mono, monospace">${st === 'standby' ? 'ARM' : (on ? 'ON' : 'OFF')}</text>
          `;
        }).join('')}
      </g>
      <text x="269" y="144" text-anchor="middle" fill="${bCol}" font-size="5.5" font-weight="800" font-family="IBM Plex Mono, monospace">${footTxt}</text>
    `;
  } else if (viewMode === 'runway') {
    const st = failRunway ? 'fail' : (abortedInAir ? 'standby' : 'ok');
    mfdTitle = 'VISTA · PISTA';
    setBadge(st, st === 'fail' ? 'PISTA REBASADA' : (st === 'standby' ? 'NO ALCANZADA' : `EN EJE · ${rwyCode}`));
    const sendaCols = st === 'fail'
      ? ['#F8FAFC', '#F8FAFC', '#F8FAFC', '#F8FAFC']
      : (st === 'standby' ? ['#475569', '#475569', '#475569', '#475569'] : ['#F8FAFC', '#F8FAFC', '#FB7185', '#FB7185']);
    const footTxt = st === 'fail' ? 'SOBREVUELO · +1800 FT' : (st === 'standby' ? 'SIN CONTACTO EN PISTA' : 'TOMA EN ZONA');
    mfdBodySvg = `
      <rect x="182" y="64" width="154" height="44" rx="5" fill="#1E293B" stroke="${st === 'fail' ? '#FB7185' : 'rgba(226,232,240,0.45)'}" stroke-width="1.2"/>
      ${[70, 76, 82, 90, 96, 102].map((py) => `<line x1="188" y1="${py}" x2="200" y2="${py}" stroke="#F8FAFC" stroke-width="2" opacity="0.82"/>`).join('')}
      <text x="212" y="90" fill="rgba(248,250,252,0.55)" font-size="9" font-weight="800" font-family="IBM Plex Mono, monospace">${esc(String(hdgCur).padStart(2, '0'))}</text>
      <line x1="230" y1="86" x2="328" y2="86" stroke="#F8FAFC" stroke-width="1.35" stroke-dasharray="7 6" opacity="0.78"/>
      ${[190, 218, 246, 274, 302, 330].map((lx) =>
        `<circle cx="${lx}" cy="61" r="1.5" fill="#FDE68A" opacity="0.8"/><circle cx="${lx}" cy="111" r="1.5" fill="#FDE68A" opacity="0.8"/>`
      ).join('')}
      <rect x="236" y="69" width="44" height="34" rx="3" fill="${st === 'ok' ? 'rgba(16,185,129,0.16)' : 'rgba(148,163,184,0.06)'}" stroke="${st === 'ok' ? 'rgba(52,211,153,0.52)' : 'rgba(148,163,184,0.28)'}" stroke-width="1" stroke-dasharray="3 2"/>
      ${st !== 'standby' ? `
        <g transform="translate(${st === 'fail' ? 350 : 258},86) rotate(90) scale(0.32)">
          ${st === 'fail' ? `<circle r="48" fill="rgba(244,63,94,0.22)" stroke="#FB7185" stroke-width="3.5" class="pand-map-pulse"/>` : ''}
          <path d="M0,-44 C5,-38 6,-26 6,-14 L44,10 L44,16 L6,7 L6,26 L18,38 L18,43 L4,37 L0,44 L-4,37 L-18,43 L-18,38 L-6,26 L-6,7 L-44,16 L-44,10 L-6,-14 C-6,-26 -5,-38 0,-44 Z" fill="${st === 'fail' ? '#FFE4E6' : '#F8FAFC'}" stroke="${st === 'fail' ? '#E11D48' : '#0EA5E9'}" stroke-width="2.5"/>
        </g>
      ` : `
        <text x="258" y="88" text-anchor="middle" fill="rgba(186,230,253,0.72)" font-size="6.4" font-weight="800" font-family="IBM Plex Mono, monospace">PISTA LIBRE</text>
      `}
      <text x="182" y="143" fill="rgba(148,163,184,0.70)" font-size="5.8" font-weight="800" font-family="IBM Plex Mono, monospace">SENDA</text>
      ${sendaCols.map((pc, pi) => `<circle cx="${210 + pi * 7}" cy="141" r="2.3" fill="${pc}"/>`).join('')}
      <text x="360" y="143" text-anchor="end" fill="${st === 'fail' ? '#FDA4AF' : (st === 'standby' ? '#BAE6FD' : '#A7F3D0')}" font-size="5.8" font-weight="800" font-family="IBM Plex Mono, monospace">${footTxt}</text>
    `;
  } else {
    mfdTitle = 'APROXIMACIÓN';
    setBadge('fail', 'GO-AROUND');
    mfdBodySvg = `
      ${renderTerrainSilhouette()}
      <path d="M184 42 Q228 90 264 102 Q298 106 346 56" fill="none" stroke="rgba(245,158,11,0.24)" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M184 42 Q228 90 264 102 Q298 106 346 56" fill="none" stroke="#FBBF24" stroke-width="1.8" stroke-dasharray="4 3" class="pand-air-arc"/>
      <rect x="246" y="118" width="114" height="9" rx="2.5" fill="#1E293B" stroke="rgba(226,232,240,0.45)" stroke-width="1"/>
      <text x="269" y="144" text-anchor="middle" fill="#FCD34D" font-size="5.8" font-weight="800" font-family="IBM Plex Mono, monospace">APROXIMACIÓN ABORTADA</text>
    `;
  }

  const topBarRight = activeFocus
    ? `DIAGNÓSTICO`
    : (won
        ? `GS ${spdVal} KT · ALT 0 FT`
        : (incArr.length >= 2
            ? `${incArr.length} ALERTAS ECAM`
            : (failTcas ? 'TCAS · TRAFFIC'
              : (failAxis ? 'BANK ANGLE'
                : (failGear ? 'GEAR NOT DOWN'
                  : (failFlaps ? 'STALL WARNING'
                    : (failBrakes ? 'BRAKES FAIL'
                      : (failRunway ? 'MISSED APPROACH' : 'MASTER CAUTION'))))))));

  const defaultReadout = won
    ? `${hasRealIata ? `${airportMeta.rwy} · ` : ''}Toca un sistema o puesto para inspeccionar su diagrama`
    : `${incArr.length > 0 ? `Fallo en ${incArr.join(' + ')} · Toca un sistema o puesto para inspeccionar` : 'Toca un sistema o puesto para inspeccionar'}`;

  return `
    <div class="sky-pfd-box ${won ? 'is-win' : 'is-loss'}" data-default-readout="${esc(defaultReadout)}">
      <div class="sky-efis-topbar">
        <span class="flex items-center gap-1.5 min-w-0 font-mono-num text-[9.5px] font-extrabold text-white/90 truncate">
          <span class="w-2 h-2 rounded-full shrink-0" style="background:${tMeta.glow || tMeta.col};"></span>
          <span class="truncate">${esc(topBarLeft)}</span>
        </span>
        ${activeFocus ? `
          <button type="button" data-sky-reset="1" class="btn-tap sky-efis-reset-btn font-mono-num">↺ Vista general</button>
        ` : `
          <span class="font-mono-num text-[9px] font-extrabold shrink-0 ${won ? 'text-emerald-300' : 'text-coralBrand'}">${esc(topBarRight)}</span>
        `}
      </div>
      <svg class="w-full block" viewBox="0 0 380 160" fill="none" aria-label="Cabina Glass-Cockpit EFIS Sky Team">
        <defs>
          <clipPath id="${uid}_att"><rect x="10" y="8" width="150" height="144" rx="14"/></clipPath>
          <clipPath id="${uid}_rht"><rect x="168" y="8" width="202" height="144" rx="14"/></clipPath>
          <linearGradient id="${uid}_sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#075985"/>
            <stop offset="100%" stop-color="#0EA5E9" stop-opacity="0.82"/>
          </linearGradient>
          <linearGradient id="${uid}_gnd" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#92400E"/>
            <stop offset="100%" stop-color="#3B1A08"/>
          </linearGradient>
        </defs>

        <!-- ===== PANEL IZQUIERDO: PRIMARY FLIGHT DISPLAY (PFD) ===== -->
        <g clip-path="url(#${uid}_att)">
          <g transform="translate(85,${74 + pitchShiftY}) rotate(${bankDeg})">
            <rect x="-135" y="-135" width="270" height="135" fill="url(#${uid}_sky)" opacity="0.82"/>
            <rect x="-135" y="0" width="270" height="135" fill="url(#${uid}_gnd)" opacity="0.80"/>
            <line x1="-125" y1="0" x2="125" y2="0" stroke="#FFFFFF" stroke-width="1.5" opacity="0.92"/>
            <line x1="-20" y1="-20" x2="20" y2="-20" stroke="#FFFFFF" stroke-width="1.05" opacity="0.8"/>
            <line x1="-10" y1="-10" x2="10" y2="-10" stroke="#FFFFFF" stroke-width="0.9" opacity="0.58"/>
            <line x1="-10" y1="10" x2="10" y2="10" stroke="#FFFFFF" stroke-width="0.9" opacity="0.58"/>
            <line x1="-20" y1="20" x2="20" y2="20" stroke="#FFFFFF" stroke-width="1.05" opacity="0.8"/>
          </g>
          <path d="M51 42 A42 42 0 0 1 119 42" fill="none" stroke="${failAxis ? 'rgba(251,113,133,0.75)' : 'rgba(255,255,255,0.48)'}" stroke-width="1"/>
          <line x1="85" y1="26" x2="85" y2="30.5" stroke="#FFFFFF" stroke-width="1.3"/>
          <g transform="translate(85,74) rotate(${bankDeg})">
            <polygon points="0,-43 -3,-37.5 3,-37.5" fill="${failAxis ? '#FB7185' : '#34D399'}"/>
          </g>
          <line x1="85" y1="54" x2="85" y2="94" stroke="#34D399" stroke-width="1" stroke-dasharray="2 2" opacity="${failAxis ? '0.25' : '0.68'}"/>
          <path d="M55 74 H72 L76 79 M115 74 H98 L94 79" fill="none" stroke="#FDE047" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="82.5" y="71.5" width="5" height="5" rx="1" fill="#FDE047"/>

          ${pfdOtherPlaneSvg}
          ${topPfdChip}

          <rect x="10" y="8" width="25" height="126" fill="rgba(4,10,20,0.68)"/>
          <line x1="35" y1="8" x2="35" y2="134" stroke="rgba(255,255,255,0.22)" stroke-width="0.8"/>
          ${[26, 42, 58, 74, 90, 106, 122].map((ty) => `<line x1="30" y1="${ty}" x2="35" y2="${ty}" stroke="rgba(255,255,255,0.42)" stroke-width="0.85"/>`).join('')}
          <rect x="11.5" y="67" width="22.5" height="14" rx="2.5" fill="#040A14" stroke="${spdCol}" stroke-width="1"/>
          <text x="22.8" y="76.5" text-anchor="middle" fill="${spdCol}" font-size="6.7" font-weight="800" font-family="IBM Plex Mono, monospace">${spdVal}</text>

          <rect x="131" y="8" width="29" height="126" fill="rgba(4,10,20,0.68)"/>
          <line x1="131" y1="8" x2="131" y2="134" stroke="rgba(255,255,255,0.22)" stroke-width="0.8"/>
          ${[26, 42, 58, 74, 90, 106, 122].map((ty) => `<line x1="131" y1="${ty}" x2="136" y2="${ty}" stroke="rgba(255,255,255,0.42)" stroke-width="0.85"/>`).join('')}
          <rect x="132" y="67" width="26.5" height="14" rx="2.5" fill="#040A14" stroke="${altCol}" stroke-width="1"/>
          <text x="145.2" y="76.5" text-anchor="middle" fill="${altCol}" font-size="6.3" font-weight="800" font-family="IBM Plex Mono, monospace">${altVal}</text>

          <rect x="44" y="114" width="82" height="13.5" rx="3.5" fill="rgba(5,11,22,0.88)"/>
          <text x="85" y="123.2" text-anchor="middle" fill="${pfdBadgeCol}" font-size="6.4" font-weight="800" font-family="IBM Plex Mono, monospace">${pfdBadgeTxt}</text>

          <rect x="10" y="134" width="150" height="18" fill="rgba(4,10,20,0.94)"/>
          <line x1="10" y1="134" x2="160" y2="134" stroke="rgba(148,163,184,0.26)" stroke-width="0.8"/>
          <text x="48" y="145.6" text-anchor="middle" fill="rgba(148,163,184,0.68)" font-size="6.3" font-weight="700" font-family="IBM Plex Mono, monospace">${hdgPrev}</text>
          <text x="122" y="145.6" text-anchor="middle" fill="rgba(148,163,184,0.68)" font-size="6.3" font-weight="700" font-family="IBM Plex Mono, monospace">${hdgNext}</text>
          <rect x="70" y="136.5" width="30" height="12.5" rx="2.5" fill="rgba(14,165,233,0.22)" stroke="#38BDF8" stroke-width="0.8"/>
          <text x="85" y="145.3" text-anchor="middle" fill="#E0F2FE" font-size="6.7" font-weight="800" font-family="IBM Plex Mono, monospace">${hdgCur}0°</text>

          ${pfdFocusFrame}
        </g>
        <rect x="10" y="8" width="150" height="144" rx="14" fill="none" stroke="${isCrewOverview ? activeAccent : (failAxis ? 'rgba(251,113,133,0.80)' : 'rgba(148,163,184,0.28)')}" stroke-width="${isCrewOverview ? '1.35' : '1.2'}"/>

        <!-- ===== PANEL DERECHO: MFD SINÓPTICO AIRBUS ECAM ===== -->
        <g clip-path="url(#${uid}_rht)">
          <rect x="168" y="8" width="202" height="144" fill="rgba(5,12,24,0.86)"/>
          <line x1="176" y1="42" x2="362" y2="42" stroke="rgba(148,163,184,0.06)" stroke-width="0.75"/>
          <line x1="176" y1="78" x2="362" y2="78" stroke="rgba(148,163,184,0.06)" stroke-width="0.75"/>
          <line x1="176" y1="114" x2="362" y2="114" stroke="rgba(148,163,184,0.06)" stroke-width="0.75"/>
          <text x="178" y="23.5" fill="rgba(148,163,184,0.78)" font-size="6.2" font-weight="800" font-family="IBM Plex Mono, monospace">${esc(mfdTitle)}</text>
          <rect x="248" y="13.5" width="114" height="14" rx="4" fill="${mfdBadgeBg}" stroke="${mfdBadgeCol}" stroke-opacity="0.54" stroke-width="0.75"/>
          <text x="305" y="22.8" text-anchor="middle" fill="${mfdBadgeCol}" font-size="6.2" font-weight="800" font-family="IBM Plex Mono, monospace">${esc(mfdBadgeTxt)}</text>
          ${mfdBodySvg}
        </g>
        <rect x="168" y="8" width="202" height="144" rx="14" fill="none" stroke="${activeFocus ? activeAccent : (!won ? 'rgba(251,113,133,0.36)' : 'rgba(148,163,184,0.28)')}" stroke-width="${activeFocus ? '1.5' : '1.15'}"/>
      </svg>
      <div class="sky-pfd-readout" data-sky-readout="1">${esc(defaultReadout)}</div>
    </div>
  `;
}

// Mapa Mundial ATC Interactivo de los 11 aeropuertos oficiales de Sky Team (para Bitácora)
function renderSkyTeamRoutesMapSvg(conqueredIataSet = new Set(), attemptedIataSet = new Set(), airportStatsByIata = {}) {
  const airports = typeof SKY_TEAM_AIRPORT_META !== 'undefined' ? SKY_TEAM_AIRPORT_META : [];
  const hub = airports.find((a) => a.iata === 'YUL') || { x: 92.8, y: 46.9 };
  const trackCols = typeof SKY_TEAM_TRACK_META !== 'undefined' ? SKY_TEAM_TRACK_META : {};

  const continentsSvg = Object.values(PAND_WORLD_PATHS).map((d) =>
    `<path d="${d}" fill="rgba(56,189,248,0.13)" stroke="rgba(125,211,252,0.28)" stroke-width="0.75" stroke-linejoin="round"/>`
  ).join('');

  const routesSvg = airports.filter((a) => a.iata !== 'YUL').map((ap) => {
    const done = conqueredIataSet.has(ap.iata);
    const tried = !done && attemptedIataSet.has(ap.iata);
    const tCol = trackCols[ap.diff]?.glow || '#38BDF8';
    const mx = ((hub.x + ap.x) / 2).toFixed(1);
    const my = (Math.min(hub.y, ap.y) - 18).toFixed(1);
    const d = `M${hub.x} ${hub.y} Q${mx} ${my} ${ap.x} ${ap.y}`;
    return `
      <g class="sky-route-item" data-sky-route="${ap.iata}">
        <path class="sky-route-glow" d="${d}" fill="none" stroke="${done ? '#34D399' : tCol}" stroke-width="3.2" stroke-linecap="round"/>
        <path class="sky-route-line" d="${d}" fill="none" stroke="${done ? '#34D399' : (tried ? tCol : 'rgba(148,163,184,0.28)')}"
          stroke-width="${done ? 1.55 : 0.95}" stroke-dasharray="${done ? '4 2.5' : '2.5 3.5'}" opacity="${done ? '0.92' : '0.68'}"/>
      </g>
    `;
  }).join('');

  const pinsSvg = airports.map((ap) => {
    const done = conqueredIataSet.has(ap.iata);
    const tCol = trackCols[ap.diff]?.col || '#0284C7';
    const tGlow = trackCols[ap.diff]?.glow || '#38BDF8';
    const lblY = (ap.y + (ap.ly || -9.5)).toFixed(1);
    const st = airportStatsByIata[ap.iata] || { wins: 0, plays: 0 };
    const statusTxt = done
      ? `Conquistado${st.plays > 0 ? ` (${st.wins}/${st.plays})` : ''}`
      : (st.plays > 0 ? `Intentado (${st.wins}/${st.plays})` : 'Pendiente');
    const note = `${ap.city} (${ap.iata}) · ${ap.rwy} · ${ap.feat} · ${statusTxt}`;
    return `
      <g class="sky-ap-pin" data-sky-ap="${ap.iata}" data-sky-ap-note="${esc(note)}" data-sky-ap-name="${esc(ap.name)}" data-sky-ap-diff="${esc(ap.diff)}" style="cursor:pointer;">
        ${done ? `<circle cx="${ap.x}" cy="${ap.y}" r="8.5" fill="rgba(16,185,129,0.26)" stroke="#34D399" stroke-width="0.95"/>` : ''}
        <circle cx="${ap.x}" cy="${ap.y}" r="${done ? 4.3 : 3.3}" fill="${done ? '#10B981' : tCol}" stroke="#FFFFFF" stroke-width="${done ? 1.25 : 0.9}"/>
        <text x="${ap.x}" y="${lblY}" text-anchor="middle" fill="${done ? '#A7F3D0' : tGlow}" font-size="6.1" font-weight="800" font-family="IBM Plex Mono, monospace">${ap.iata}</text>
      </g>
    `;
  }).join('');

  const doneCnt = airports.filter((a) => conqueredIataSet.has(a.iata)).length;
  const defaultStrip = 'Toca cualquier aeropuerto del radar o la lista para ver su pista y volar';

  return `
    <div class="sky-radar-map" data-sky-default-strip="${esc(defaultStrip)}">
      <svg class="w-full block" viewBox="0 0 380 176" fill="none" aria-label="Mapa mundial de aeropuertos Sky Team">
        <line x1="0" y1="44" x2="380" y2="44" stroke="rgba(56,189,248,0.06)" stroke-width="0.7"/>
        <line x1="0" y1="88" x2="380" y2="88" stroke="rgba(56,189,248,0.10)" stroke-width="0.7" stroke-dasharray="2 4"/>
        <line x1="0" y1="132" x2="380" y2="132" stroke="rgba(56,189,248,0.06)" stroke-width="0.7"/>
        <line x1="95" y1="0" x2="95" y2="176" stroke="rgba(56,189,248,0.06)" stroke-width="0.7"/>
        <line x1="190" y1="0" x2="190" y2="176" stroke="rgba(56,189,248,0.09)" stroke-width="0.7"/>
        <line x1="285" y1="0" x2="285" y2="176" stroke="rgba(56,189,248,0.06)" stroke-width="0.7"/>
        ${continentsSvg}
        ${routesSvg}
        ${pinsSvg}
        <g transform="translate(8,7)">
          <rect x="0" y="0" width="96" height="14" rx="4" fill="rgba(5,11,22,0.84)" stroke="rgba(125,211,252,0.30)" stroke-width="0.75"/>
          <circle cx="8" cy="7" r="2.3" fill="${doneCnt > 0 ? '#34D399' : '#38BDF8'}"/>
          <text x="14.5" y="9.6" fill="#E0F2FE" font-size="6.6" font-weight="800" font-family="IBM Plex Mono, monospace">ATC · ${doneCnt}/${airports.length} PISTAS</text>
        </g>
      </svg>
      <div class="sky-atc-strip">
        <span class="sky-atc-strip-txt" data-sky-strip-txt="1">${esc(defaultStrip)}</span>
        <button type="button" data-sky-fly="" data-sky-fly-diff="" class="btn-tap sky-atc-fly-btn hidden" data-sky-fly-btn="1">Volar →</button>
      </div>
    </div>
  `;
}

// Siluetas ilustradas de tripulación orbital — The Crew (Comandante, Astronauta, Navegante, Jarvis IA)
function renderTheCrewRoleSvg(roleKey = 'commander', size = 40, extraCls = '') {
  const rk = String(roleKey || 'commander').toLowerCase();
  const clsAttr = extraCls ? ` class="${extraCls}"` : '';
  const wh = `width="${size}" height="${size}"${clsAttr}`;

  if (rk === 'jarvis') {
    // JARVIS IA: androide copiloto orbital con visor holográfico cian, antenas gemelas y núcleo en pecho
    return `<svg ${wh} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <line x1="25" y1="11" x2="23" y2="5.5" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
      <circle cx="22.5" cy="4.8" r="1.8" fill="#7DD3FC"/>
      <line x1="39" y1="11" x2="41" y2="5.5" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
      <circle cx="41.5" cy="4.8" r="1.8" fill="#7DD3FC"/>
      <rect x="20" y="10.5" width="24" height="20.5" rx="8.5" fill="currentColor"/>
      <rect x="23.5" y="16.5" width="17" height="7.5" rx="3.7" fill="#FFFFFF" opacity="0.95"/>
      <circle cx="28.2" cy="20.2" r="2.1" fill="#0284C7"/>
      <circle cx="35.8" cy="20.2" r="2.1" fill="#0284C7"/>
      <path d="M12.5 58c1.4-12 8.4-20 19.5-20s18.1 8 19.5 20H12.5Z" fill="currentColor"/>
      <path d="M22 38.5h20" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.82"/>
      <circle cx="32" cy="47.5" r="5" fill="#FFFFFF" fill-opacity="0.22" stroke="#FFFFFF" stroke-width="2"/>
      <circle cx="32" cy="47.5" r="2.1" fill="#7DD3FC"/>
      <path d="M18 48h4.5M41.5 48H46" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" opacity="0.72"/>
    </svg>`;
  }

  if (rk === 'astronaut') {
    // ASTRONAUTA / ESPECIALISTA DE VUELO: casco EVA redondeado, visor panorámico cian, focos laterales y módulo vital
    return `<svg ${wh} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="17.5" y="17" width="3.2" height="7.5" rx="1.6" fill="#FFFFFF" opacity="0.88"/>
      <rect x="43.3" y="17" width="3.2" height="7.5" rx="1.6" fill="#FFFFFF" opacity="0.88"/>
      <circle cx="32" cy="21" r="12" fill="currentColor"/>
      <rect x="23.2" y="14.6" width="17.6" height="11.6" rx="5.6" fill="#FFFFFF" opacity="0.94"/>
      <path d="M26.5 18.2c1.8-1.3 4.8-1.6 7.5-0.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity="0.38"/>
      <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="currentColor"/>
      <path d="M21 37.5c3.2 2.2 18.8 2.2 22 0" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.88"/>
      <rect x="24" y="43.5" width="16" height="10" rx="2.4" fill="#FFFFFF" fill-opacity="0.20" stroke="#FFFFFF" stroke-width="1.8"/>
      <circle cx="28" cy="48.5" r="1.5" fill="#6EE7B7"/>
      <circle cx="32" cy="48.5" r="1.5" fill="#FDE68A"/>
      <circle cx="36" cy="48.5" r="1.5" fill="#7DD3FC"/>
      <path d="M16 44.5l3.5 13.5M48 44.5L44.5 58" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" opacity="0.52"/>
    </svg>`;
  }

  if (rk === 'navigator') {
    // NAVEGANTE (3.er–5.º tripulante): casco táctico con visor angular, arnés orbital y brújula estelar
    return `<svg ${wh} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="21" r="12" fill="currentColor"/>
      <path d="M23.5 16.5c0-1.5 1.2-2.5 2.8-2.5h11.4c1.6 0 2.8 1 2.8 2.5v4.8c0 3.2-3.4 5.5-8.5 5.5s-8.5-2.3-8.5-5.5v-4.8Z" fill="#FFFFFF" opacity="0.94"/>
      <circle cx="35.5" cy="18.2" r="2.1" stroke="currentColor" stroke-width="1.3" opacity="0.45"/>
      <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="currentColor"/>
      <path d="M21.5 38l10.5 11.5L42.5 38" stroke="#FFFFFF" stroke-width="2.1" stroke-linejoin="round" opacity="0.82"/>
      <path d="M32 49.5V58" stroke="#FFFFFF" stroke-width="2" opacity="0.7"/>
      <circle cx="20" cy="49" r="3" fill="#FFFFFF" fill-opacity="0.24" stroke="#FFFFFF" stroke-width="1.6"/>
      <circle cx="44" cy="49" r="3" fill="#FFFFFF" fill-opacity="0.24" stroke="#FFFFFF" stroke-width="1.6"/>
    </svg>`;
  }

  // COMANDANTE (por defecto / 1.er jugador): casco EVA con antena lateral, visor dorado panorámico y estrella de comandante
  return `<svg ${wh} viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <line x1="44.5" y1="18" x2="46.5" y2="7.5" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round"/>
    <circle cx="46.8" cy="6.6" r="1.9" fill="#FDE68A"/>
    <circle cx="32" cy="21" r="12.2" fill="currentColor"/>
    <rect x="22.8" y="14.2" width="18.4" height="12.2" rx="6" fill="#FDE68A" opacity="0.95"/>
    <path d="M26 17.8c2-1.4 5.2-1.7 8.2-0.8" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round" opacity="0.85"/>
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="currentColor"/>
    <path d="M20.5 37.2c3.5 2.4 19.5 2.4 23 0" stroke="#FDE68A" stroke-width="2.4" stroke-linecap="round" opacity="0.95"/>
    <rect x="24.5" y="43.5" width="15" height="10.5" rx="2.6" fill="#FFFFFF" fill-opacity="0.20" stroke="#FFFFFF" stroke-width="1.8"/>
    <path d="M32 45.6l1.1 2.2 2.4.35-1.75 1.7.42 2.4L32 51.1l-2.17 1.15.42-2.4-1.75-1.7 2.4-.35L32 45.6Z" fill="#FDE68A"/>
    <path d="M15.5 46h5M14.8 49.5h5.7" stroke="#FFFFFF" stroke-width="1.7" stroke-linecap="round" opacity="0.8"/>
    <path d="M43.5 46h5M43.5 49.5h5.7" stroke="#FFFFFF" stroke-width="1.7" stroke-linecap="round" opacity="0.8"/>
  </svg>`;
}

function getTheCrewMemberRoleKey(idx = 0, isJarvis = false) {
  if (isJarvis) return 'jarvis';
  if (idx === 0) return 'commander';
  if (idx === 1) return 'astronaut';
  return 'navigator';
}

// Carta Estelar del Sistema Solar (960×430) — Sol, Tierra+Luna, Marte+Asteroides, Júpiter, Saturno anillado, Urano, Neptuno y Planeta IX (M50)
function renderTheCrewSolarSystemSvg({ mFrom = 1, mTo = 1, won = true, fails = 0, distress = false } = {}) {
  const lo = Math.max(1, Math.min(50, Number(mFrom) || 1));
  const hi = Math.max(lo, Math.min(50, Number(mTo) || lo));
  const uid = `crw_${Math.random().toString(36).slice(2, 7)}`;
  const clearedHi = won ? hi : Math.max(0, hi - 1);
  const nextM = won ? (hi < 50 ? hi + 1 : 0) : hi;
  const activeSector = typeof getTheCrewMissionSector === 'function'
    ? getTheCrewMissionSector(hi)
    : { id: 1, roman: 'I', name: 'Órbita Terrestre', col: '#38BDF8' };
  const pctTotal = Math.round(((won ? hi : Math.max(0, hi - 1)) / 50) * 100);

  // Curva de transferencia orbital calibrada para dejar >30px libres alrededor de todos los planetas
  const pts = [];
  for (let n = 1; n <= 50; n++) {
    const t = (n - 1) / 49;
    const x = 74 + t * 812;
    const y = 226 - Math.sin(t * Math.PI * 2.55) * 68 + Math.cos(t * Math.PI * 1.2) * 14;
    pts.push([Number(x.toFixed(1)), Number(y.toFixed(1))]);
  }

  const buildPathD = (fromIdx, toIdx) => {
    if (toIdx <= fromIdx) return '';
    let d = `M ${pts[fromIdx][0]} ${pts[fromIdx][1]}`;
    for (let i = fromIdx; i < toIdx; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const mx = ((a[0] + b[0]) / 2).toFixed(1);
      const my = ((a[1] + b[1]) / 2).toFixed(1);
      d += ` Q ${a[0]} ${a[1]}, ${mx} ${my}`;
    }
    d += ` L ${pts[toIdx][0]} ${pts[toIdx][1]}`;
    return d;
  };

  // Estrellas deterministas + destellos de 4 puntas
  const stars = [];
  let seed = 881923;
  for (let i = 0; i < 138; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const sx = (16 + ((seed >>> 16) % 928)).toFixed(1);
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const sy = (14 + ((seed >>> 16) % 402)).toFixed(1);
    const r = i % 19 === 0 ? 1.85 : (i % 5 === 0 ? 1.25 : 0.75);
    const op = i % 7 === 0 ? 0.85 : (i % 3 === 0 ? 0.50 : 0.26);
    const col = i % 13 === 0 ? '#7DD3FC' : (i % 17 === 0 ? '#E9D5FF' : (i % 23 === 0 ? '#FEF08A' : '#FFFFFF'));
    stars.push(`<circle cx="${sx}" cy="${sy}" r="${r}" fill="${col}" fill-opacity="${op}"/>`);
    if (i % 27 === 0) {
      stars.push(`<path d="M${sx} ${(Number(sy) - 5.5).toFixed(1)} L${sx} ${(Number(sy) + 5.5).toFixed(1)} M${(Number(sx) - 5.5).toFixed(1)} ${sy} L${(Number(sx) + 5.5).toFixed(1)} ${sy}" stroke="${col}" stroke-opacity="0.52" stroke-width="0.8"/>`);
    }
  }

  // Cinturón de asteroides rocosos entre Sector I y Sector II
  const asteroids = [
    [244, 68, 3.2], [254, 92, 2.5], [248, 122, 3.8], [262, 148, 2.2],
    [266, 224, 3.6], [256, 256, 2.8], [268, 286, 4.1], [254, 322, 2.6],
    [264, 352, 3.2], [242, 376, 2.2], [278, 108, 2.4], [274, 338, 2.3],
  ].map(([ax, ay, ar], idx) => {
    const r2 = (ar * 0.72).toFixed(1);
    const ptsPoly = `${(ax - ar).toFixed(1)},${(ay - 1).toFixed(1)} ${(ax - 1).toFixed(1)},${(ay - ar).toFixed(1)} ${(ax + ar).toFixed(1)},${(ay - r2).toFixed(1)} ${(ax + r2).toFixed(1)},${(ay + ar).toFixed(1)} ${(ax - r2).toFixed(1)},${(ay + r2).toFixed(1)}`;
    return `<polygon points="${ptsPoly}" fill="${idx % 2 === 0 ? 'rgba(148,163,184,0.44)' : 'rgba(203,213,225,0.34)'}" stroke="rgba(226,232,240,0.22)" stroke-width="0.6"/>`;
  }).join('');

  // Separadores y títulos de los 5 sectores
  const secMeta = [
    { id: 1, label: 'S·I  ÓRBITA TERRESTRE', x: 74,  w: 164 },
    { id: 2, label: 'S·II  ASTEROIDES',      x: 238, w: 164 },
    { id: 3, label: 'S·III  GIGANTES',       x: 402, w: 164 },
    { id: 4, label: 'S·IV  ESPACIO PROF.',   x: 566, w: 164 },
    { id: 5, label: 'S·V  NOVENO PLANETA',   x: 730, w: 186 },
  ];
  const sectorsSvg = secMeta.map((s, idx) => {
    const isAct = s.id === activeSector.id;
    const divLine = idx > 0
      ? `<line x1="${s.x}" y1="44" x2="${s.x}" y2="388" stroke="rgba(148,163,184,0.12)" stroke-width="1" stroke-dasharray="4 6"/>`
      : '';
    return `${divLine}<text x="${s.x + s.w / 2}" y="58" text-anchor="middle" fill="${isAct ? '#7DD3FC' : 'rgba(148,163,184,0.52)'}" font-size="9.5" font-weight="800" font-family="IBM Plex Mono, monospace" letter-spacing="0.8">${s.label}</text>`;
  }).join('');

  // Rutas: base completa + previo completado + tramo brillante de la sesión
  const fullPathD = buildPathD(0, 49);
  const priorPathD = lo > 1 ? buildPathD(0, lo - 1) : '';
  const sessionPathD = hi > lo ? buildPathD(lo - 1, hi - 1) : '';
  const nextHopD = won && hi < 50 ? buildPathD(hi - 1, hi) : '';

  // Nodos de las 50 misiones
  const nodesSvg = [];
  for (let n = 1; n <= 50; n++) {
    const [nx, ny] = pts[n - 1];
    const inSess = n >= lo && n <= hi;
    const isClearedPrior = n < lo;
    const isFailNode = !won && n === hi;
    const isNextNode = won && hi < 50 && n === hi + 1;
    const tCnt = typeof getTheCrewMissionTaskCount === 'function' ? getTheCrewMissionTaskCount(n) : 1;
    const isChal = tCnt === 0;

    if (inSess) {
      const ringHtml = isChal
        ? `<ellipse cx="${nx}" cy="${ny}" rx="12.5" ry="4.4" transform="rotate(-22 ${nx} ${ny})" fill="none" stroke="rgba(233,213,255,0.92)" stroke-width="1.45"/>`
        : '';
      const fill = isFailNode ? '#F43F5E' : (isChal ? '#A855F7' : '#10B981');
      const halo = isFailNode ? 'rgba(244,63,94,0.34)' : (isChal ? 'rgba(168,85,247,0.34)' : 'rgba(16,185,129,0.32)');
      nodesSvg.push(`
        <g>
          <circle cx="${nx}" cy="${ny}" r="11.5" fill="${halo}"/>
          ${ringHtml}
          <circle cx="${nx}" cy="${ny}" r="${isFailNode ? 7.2 : 6.4}" fill="${fill}" stroke="#FFFFFF" stroke-width="1.6"/>
        </g>
      `);
    } else if (isNextNode) {
      nodesSvg.push(`
        <g>
          <circle cx="${nx}" cy="${ny}" r="16" fill="rgba(56,189,248,0.16)" stroke="#38BDF8" stroke-width="1.3" stroke-dasharray="3 3"/>
          <circle cx="${nx}" cy="${ny}" r="9.5" fill="rgba(56,189,248,0.28)"/>
          <circle cx="${nx}" cy="${ny}" r="5.6" fill="#38BDF8" stroke="#E0F2FE" stroke-width="1.5"/>
        </g>
      `);
    } else if (n === 50) {
      nodesSvg.push(`<circle cx="${nx}" cy="${ny}" r="5.5" fill="#FDE047" stroke="#FFFFFF" stroke-width="1.4"/>`);
    } else {
      const r = isChal ? 4.2 : 3.0;
      const fill = isClearedPrior
        ? (isChal ? 'rgba(192,132,252,0.82)' : 'rgba(56,189,248,0.80)')
        : (isChal ? 'rgba(192,132,252,0.44)' : 'rgba(148,163,184,0.40)');
      nodesSvg.push(`<circle cx="${nx}" cy="${ny}" r="${r}" fill="${fill}"/>`);
    }
  }

  // Nave espacial vectorizada en la frontera de la sesión (volando en dirección al siguiente nodo!)
  const leadPt = pts[hi - 1];
  const aimPt = hi < 50 ? pts[hi] : pts[49];
  const shipDeg = hi < 50 ? Math.round((Math.atan2(aimPt[1] - leadPt[1], aimPt[0] - leadPt[0]) * 180) / Math.PI) : 0;
  const shipX = leadPt[0];
  const shipY = leadPt[1] - 26;
  const spacecraftSvg = `
    <g transform="translate(${shipX.toFixed(1)},${shipY.toFixed(1)}) rotate(${shipDeg})">
      <!-- Estela propulsora -->
      <path d="M-12,0 L-26,-3.8 L-22,0 L-26,3.8 Z" fill="url(#${uid}_plume)"/>
      <!-- Aletas -->
      <path d="M-9,-3.5 L-13,-9.5 L-4,-4 Z M-9,3.5 L-13,9.5 L-4,4 Z" fill="${won ? '#38BDF8' : '#FB7185'}"/>
      <!-- Fuselaje cohete -->
      <path d="M-10,-4.2 L5,-4.2 Q13,-4.2 16,0 Q13,4.2 5,4.2 L-10,4.2 Q-12,0 -10,-4.2 Z" fill="#F8FAFC" stroke="#0F172A" stroke-width="0.8"/>
      <!-- Ventanilla cabina -->
      <circle cx="4.5" cy="0" r="2.4" fill="#0EA5E9" stroke="#E0F2FE" stroke-width="0.7"/>
      <!-- Franja dorada -->
      <rect x="-5" y="-4" width="2.4" height="8" fill="#FBBF24"/>
    </g>
  `;

  // Etiquetas limpias sin colisiones para M_from, M_to y Siguiente Objetivo
  const startPt = pts[lo - 1];
  const endPt = pts[hi - 1];
  const calloutsSvg = [];
  // M_from (siempre abajo-izquierda del inicio)
  calloutsSvg.push(`
    <g transform="translate(${startPt[0]},${startPt[1] + 24})">
      <rect x="-18" y="-9.5" width="36" height="17" rx="5" fill="rgba(5,12,26,0.90)" stroke="rgba(52,211,153,0.65)" stroke-width="1"/>
      <text x="0" y="2.5" text-anchor="middle" fill="#A7F3D0" font-size="9.5" font-weight="800" font-family="IBM Plex Mono, monospace">M${lo}</text>
    </g>
  `);
  // M_to (si es distinto de M_from, abajo con margen)
  if (hi !== lo) {
    calloutsSvg.push(`
      <g transform="translate(${endPt[0] - 8},${endPt[1] + 26})">
        <rect x="-19" y="-9.5" width="38" height="17" rx="5" fill="${won ? 'rgba(6,78,59,0.92)' : 'rgba(136,19,55,0.92)'}" stroke="${won ? '#34D399' : '#FB7185'}" stroke-width="1.1"/>
        <text x="0" y="2.5" text-anchor="middle" fill="#FFFFFF" font-size="9.5" font-weight="800" font-family="IBM Plex Mono, monospace">M${hi}</text>
      </g>
    `);
  }
  // Siguiente objetivo (arriba-derecha con línea guía)
  if (won && hi < 50) {
    const np = pts[hi];
    const lx = Math.min(860, np[0] + 46);
    const ly = Math.max(82, np[1] - 32);
    calloutsSvg.push(`
      <line x1="${(np[0] + 8).toFixed(1)}" y1="${(np[1] - 9).toFixed(1)}" x2="${(lx - 34).toFixed(1)}" y2="${(ly + 6).toFixed(1)}" stroke="rgba(125,211,252,0.65)" stroke-width="1.2"/>
      <g transform="translate(${lx},${ly})">
        <rect x="-38" y="-10" width="76" height="19" rx="6" fill="rgba(12,74,110,0.92)" stroke="#38BDF8" stroke-width="1.1"/>
        <text x="0" y="2.8" text-anchor="middle" fill="#E0F2FE" font-size="9.5" font-weight="800" font-family="IBM Plex Mono, monospace">SIG · M${hi + 1}</text>
      </g>
    `);
  }

  const stampTxt = won
    ? (fails === 0 ? `VUELO LIMPIO · ${pctTotal}% CAMPAÑA` : `TRAMO SUPERADO · ${pctTotal}% CAMPAÑA`)
    : `DETENIDOS EN M${hi} · REINTENTO`;
  const stampCol = won ? '#6EE7B7' : '#FDA4AF';
  const stampBg = won ? 'rgba(6,78,59,0.78)' : 'rgba(136,19,55,0.82)';

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 430" width="960" height="430" fill="none">
      <defs>
        <linearGradient id="${uid}_bg" x1="0" y1="0" x2="960" y2="430" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#030713"/>
          <stop offset="38%" stop-color="#08142C"/>
          <stop offset="72%" stop-color="#0D1128"/>
          <stop offset="100%" stop-color="#04151C"/>
        </linearGradient>
        <radialGradient id="${uid}_sun" cx="0" cy="0.5" r="0.9">
          <stop offset="0%" stop-color="#FEF08A" stop-opacity="0.95"/>
          <stop offset="32%" stop-color="#F59E0B" stop-opacity="0.55"/>
          <stop offset="68%" stop-color="#EA580C" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="#030713" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="${uid}_neb1" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.20"/>
          <stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="${uid}_neb2" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stop-color="#A855F7" stop-opacity="0.20"/>
          <stop offset="100%" stop-color="#A855F7" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="${uid}_neb3" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stop-color="#10B981" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#10B981" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="${uid}_earth" cx="32%" cy="28%" r="72%">
          <stop offset="0%" stop-color="#7DD3FC"/>
          <stop offset="48%" stop-color="#0284C7"/>
          <stop offset="100%" stop-color="#0C2447"/>
        </radialGradient>
        <radialGradient id="${uid}_mars" cx="32%" cy="28%" r="72%">
          <stop offset="0%" stop-color="#FDBA74"/>
          <stop offset="48%" stop-color="#EA580C"/>
          <stop offset="100%" stop-color="#431407"/>
        </radialGradient>
        <radialGradient id="${uid}_jup" cx="32%" cy="28%" r="72%">
          <stop offset="0%" stop-color="#FDE68A"/>
          <stop offset="48%" stop-color="#D97706"/>
          <stop offset="100%" stop-color="#451A03"/>
        </radialGradient>
        <radialGradient id="${uid}_sat" cx="32%" cy="28%" r="72%">
          <stop offset="0%" stop-color="#F3E8FF"/>
          <stop offset="48%" stop-color="#9333EA"/>
          <stop offset="100%" stop-color="#2E1065"/>
        </radialGradient>
        <radialGradient id="${uid}_ura" cx="32%" cy="28%" r="72%">
          <stop offset="0%" stop-color="#BAE6FD"/>
          <stop offset="55%" stop-color="#06B6D4"/>
          <stop offset="100%" stop-color="#083344"/>
        </radialGradient>
        <radialGradient id="${uid}_nep" cx="32%" cy="28%" r="72%">
          <stop offset="0%" stop-color="#93C5FD"/>
          <stop offset="52%" stop-color="#2563EB"/>
          <stop offset="100%" stop-color="#172554"/>
        </radialGradient>
        <radialGradient id="${uid}_p9" cx="32%" cy="28%" r="72%">
          <stop offset="0%" stop-color="#FEF08A"/>
          <stop offset="38%" stop-color="#10B981"/>
          <stop offset="78%" stop-color="#0F766E"/>
          <stop offset="100%" stop-color="#042F2E"/>
        </radialGradient>
        <linearGradient id="${uid}_plume" x1="1" y1="0.5" x2="0" y2="0.5">
          <stop offset="0%" stop-color="#FEF08A"/>
          <stop offset="45%" stop-color="#38BDF8" stop-opacity="0.85"/>
          <stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="${uid}_comet" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#E0F2FE" stop-opacity="0.95"/>
          <stop offset="45%" stop-color="#38BDF8" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>
        </linearGradient>
        <clipPath id="${uid}_earth_clip"><circle cx="138" cy="282" r="40"/></clipPath>
        <clipPath id="${uid}_jup_clip"><circle cx="478" cy="126" r="38"/></clipPath>
      </defs>

      <!-- Fondo cósmico profundo + Nebulosas + Polvo Vía Láctea -->
      <rect width="960" height="430" fill="url(#${uid}_bg)"/>
      <ellipse cx="180" cy="210" rx="230" ry="150" fill="url(#${uid}_neb1)"/>
      <ellipse cx="530" cy="175" rx="260" ry="170" fill="url(#${uid}_neb2)"/>
      <ellipse cx="860" cy="175" rx="210" ry="150" fill="url(#${uid}_neb3)"/>

      <!-- Corona Solar en el borde izquierdo -->
      <circle cx="-18" cy="215" r="145" fill="url(#${uid}_sun)"/>
      <circle cx="-46" cy="215" r="64" fill="#FEF08A" fill-opacity="0.92"/>

      <!-- Órbitas heliocéntricas concéntricas de fondo -->
      ${[170, 320, 495, 625, 750, 895].map((rr) =>
        `<circle cx="-46" cy="215" r="${rr}" fill="none" stroke="rgba(148,163,184,0.085)" stroke-width="1"/>`
      ).join('')}

      <!-- Campo de 138 estrellas + Cometa cruzando el espacio profundo -->
      ${stars.join('')}
      <g>
        <line x1="654" y1="78" x2="726" y2="112" stroke="url(#${uid}_comet)" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="654" cy="78" r="2.6" fill="#FFFFFF"/>
      </g>

      <!-- Divisiones y nombres de los 5 sectores -->
      ${sectorsSvg}

      <!-- Cinturón de Asteroides -->
      ${asteroids}

      <!-- ===== PLANETA 1: TIERRA Y LUNA (Sector I) ===== -->
      <g>
        <circle cx="138" cy="282" r="46" fill="rgba(56,189,248,0.14)"/>
        <circle cx="138" cy="282" r="40" fill="url(#${uid}_earth)"/>
        <g clip-path="url(#${uid}_earth_clip)">
          <path d="M112 260 Q128 250 140 264 Q146 276 134 286 Q120 292 110 278 Z" fill="rgba(52,211,153,0.48)"/>
          <path d="M148 274 Q166 266 174 282 Q170 302 152 308 Q140 296 148 274 Z" fill="rgba(52,211,153,0.42)"/>
          <path d="M106 274 Q138 268 168 276" stroke="rgba(255,255,255,0.34)" stroke-width="3" stroke-linecap="round"/>
          <path d="M118 296 Q146 292 168 298" stroke="rgba(255,255,255,0.24)" stroke-width="2.4" stroke-linecap="round"/>
        </g>
        <circle cx="138" cy="282" r="40" stroke="rgba(186,230,253,0.42)" stroke-width="1.2"/>
        <!-- Luna en órbita -->
        <circle cx="194" cy="246" r="10.5" fill="#CBD5E1" stroke="rgba(255,255,255,0.45)" stroke-width="0.9"/>
        <circle cx="191" cy="243" r="2.2" fill="rgba(100,116,139,0.42)"/>
        <circle cx="197" cy="249" r="1.6" fill="rgba(100,116,139,0.35)"/>
        <text x="138" y="340" text-anchor="middle" fill="rgba(186,230,253,0.72)" font-size="8.5" font-weight="800" font-family="IBM Plex Mono, monospace" letter-spacing="1.2">TIERRA</text>
      </g>

      <!-- ===== PLANETA 2: MARTE (Sector II) ===== -->
      <g>
        <circle cx="306" cy="294" r="34" fill="rgba(249,115,22,0.14)"/>
        <circle cx="306" cy="294" r="28" fill="url(#${uid}_mars)" stroke="rgba(253,186,116,0.38)" stroke-width="1"/>
        <path d="M294 270 Q306 266 318 270 Q306 275 294 270 Z" fill="rgba(255,255,255,0.42)"/>
        <circle cx="298" cy="292" r="4.5" fill="rgba(124,45,18,0.30)"/>
        <circle cx="315" cy="302" r="3" fill="rgba(124,45,18,0.28)"/>
        <text x="306" y="338" text-anchor="middle" fill="rgba(253,186,116,0.72)" font-size="8.5" font-weight="800" font-family="IBM Plex Mono, monospace" letter-spacing="1.2">MARTE</text>
      </g>

      <!-- ===== PLANETA 3: JÚPITER (Sector III) ===== -->
      <g>
        <circle cx="478" cy="126" r="44" fill="rgba(245,158,11,0.12)"/>
        <circle cx="478" cy="126" r="38" fill="url(#${uid}_jup)"/>
        <g clip-path="url(#${uid}_jup_clip)">
          <rect x="436" y="106" width="84" height="7" fill="rgba(254,243,199,0.28)"/>
          <rect x="436" y="121" width="84" height="8" fill="rgba(146,64,14,0.34)"/>
          <rect x="436" y="136" width="84" height="6" fill="rgba(254,243,199,0.22)"/>
          <ellipse cx="492" cy="134" rx="9" ry="5.5" fill="rgba(220,38,38,0.52)"/>
        </g>
        <circle cx="478" cy="126" r="38" stroke="rgba(253,230,138,0.34)" stroke-width="1"/>
        <text x="478" y="179" text-anchor="middle" fill="rgba(253,230,138,0.70)" font-size="8.5" font-weight="800" font-family="IBM Plex Mono, monospace" letter-spacing="1.2">JÚPITER</text>
      </g>

      <!-- ===== PLANETA 4: SATURNO ANILLADO (Sector III–IV) ===== -->
      <g>
        <!-- Anillo trasero -->
        <ellipse cx="594" cy="152" rx="64" ry="15" transform="rotate(-19 594 152)" fill="none" stroke="rgba(216,180,254,0.52)" stroke-width="5"/>
        <circle cx="594" cy="152" r="31" fill="url(#${uid}_sat)" stroke="rgba(233,213,255,0.42)" stroke-width="1"/>
        <!-- Arco delantero del anillo sobre el planeta -->
        <path d="M534 172 A64 15 -19 0 0 654 132" fill="none" stroke="rgba(233,213,255,0.82)" stroke-width="4.2" stroke-linecap="round"/>
        <path d="M542 169 A54 12 -19 0 0 646 135" fill="none" stroke="rgba(125,211,252,0.48)" stroke-width="1.6" stroke-linecap="round"/>
        <text x="594" y="200" text-anchor="middle" fill="rgba(233,213,255,0.72)" font-size="8.5" font-weight="800" font-family="IBM Plex Mono, monospace" letter-spacing="1.2">SATURNO</text>
      </g>

      <!-- ===== PLANETA 5: URANO + NEPTUNO (Sector IV) ===== -->
      <g>
        <circle cx="718" cy="286" r="24" fill="url(#${uid}_ura)" stroke="rgba(186,230,253,0.40)" stroke-width="1"/>
        <ellipse cx="718" cy="286" rx="8" ry="37" transform="rotate(14 718 286)" fill="none" stroke="rgba(186,230,253,0.42)" stroke-width="1.4"/>
        <text x="718" y="334" text-anchor="middle" fill="rgba(186,230,253,0.68)" font-size="8" font-weight="800" font-family="IBM Plex Mono, monospace" letter-spacing="1">URANO</text>

        <circle cx="798" cy="272" r="22" fill="url(#${uid}_nep)" stroke="rgba(147,197,253,0.42)" stroke-width="1"/>
        <text x="798" y="310" text-anchor="middle" fill="rgba(147,197,253,0.68)" font-size="8" font-weight="800" font-family="IBM Plex Mono, monospace" letter-spacing="1">NEPTUNO</text>
      </g>

      <!-- ===== DESTINO FINAL: NOVENO PLANETA (M50 en 886, 147.5) ===== -->
      <g>
        <circle cx="886" cy="147.5" r="50" fill="rgba(16,185,129,0.12)" stroke="rgba(52,211,153,0.34)" stroke-width="1.1" stroke-dasharray="4 5"/>
        <circle cx="886" cy="147.5" r="36" fill="none" stroke="rgba(253,224,71,0.48)" stroke-width="1.2"/>
        <path d="M886 88 V100 M886 195 V207 M826 147.5 H838 M934 147.5 H946" stroke="rgba(253,224,71,0.65)" stroke-width="1.4" stroke-linecap="round"/>
        <ellipse cx="886" cy="147.5" rx="44" ry="12" transform="rotate(-24 886 147.5)" fill="none" stroke="rgba(253,224,71,0.62)" stroke-width="1.8"/>
        <circle cx="886" cy="147.5" r="24" fill="url(#${uid}_p9)" stroke="rgba(254,240,138,0.82)" stroke-width="1.4"/>
        <text x="886" y="220" text-anchor="middle" fill="#FEF08A" font-size="9" font-weight="800" font-family="IBM Plex Mono, monospace" letter-spacing="1">PLANETA IX · M50</text>
      </g>

      <!-- ===== TRAYECTORIA ORBITAL DE 50 MISIONES ===== -->
      <path d="${fullPathD}" fill="none" stroke="rgba(148,163,184,0.28)" stroke-width="2.2" stroke-dasharray="5 7" stroke-linecap="round"/>
      ${priorPathD ? `<path d="${priorPathD}" fill="none" stroke="rgba(56,189,248,0.52)" stroke-width="2.8" stroke-linecap="round"/>` : ''}
      ${sessionPathD ? `
        <path d="${sessionPathD}" fill="none" stroke="${won ? 'rgba(16,185,129,0.32)' : 'rgba(244,63,94,0.32)'}" stroke-width="12" stroke-linecap="round"/>
        <path d="${sessionPathD}" fill="none" stroke="${won ? '#34D399' : '#FB7185'}" stroke-width="3.6" stroke-linecap="round"/>
      ` : ''}
      ${nextHopD ? `<path d="${nextHopD}" fill="none" stroke="#38BDF8" stroke-width="2.6" stroke-dasharray="5 5" stroke-linecap="round"/>` : ''}

      ${nodesSvg.join('')}
      ${spacecraftSvg}
      ${calloutsSvg.join('')}

      <!-- ===== HUD TELEMETRÍA SUPERIOR E INFERIOR ===== -->
      <g transform="translate(18,16)">
        <rect x="0" y="0" width="246" height="24" rx="7" fill="rgba(4,10,22,0.84)" stroke="rgba(125,211,252,0.32)" stroke-width="1"/>
        <circle cx="13" cy="12" r="3.6" fill="${won ? '#34D399' : '#FB7185'}"/>
        <text x="24" y="15.5" fill="#E0F2FE" font-size="9.5" font-weight="800" font-family="IBM Plex Mono, monospace">ORBITAL NAV · SECTOR ${activeSector.roman} · ${esc(activeSector.name.toUpperCase())}</text>
      </g>

      <g transform="translate(18,392)">
        <rect x="0" y="0" width="328" height="24" rx="7" fill="rgba(4,10,22,0.84)" stroke="rgba(148,163,184,0.24)" stroke-width="1"/>
        <circle cx="14" cy="12" r="3.8" fill="#10B981"/>
        <text x="23" y="15.5" fill="#CBD5E1" font-size="9.2" font-weight="700" font-family="IBM Plex Mono, monospace">TAREAS</text>
        <circle cx="88" cy="12" r="3.8" fill="#A855F7"/>
        <text x="97" y="15.5" fill="#CBD5E1" font-size="9.2" font-weight="700" font-family="IBM Plex Mono, monospace">RETOS</text>
        <circle cx="152" cy="12" r="3.8" fill="#38BDF8"/>
        <text x="161" y="15.5" fill="#BAE6FD" font-size="9.2" font-weight="800" font-family="IBM Plex Mono, monospace">${nextM ? `OBJETIVO: M${nextM}` : 'CAMPAÑA 50/50'}</text>
      </g>

      <g transform="translate(676,392)">
        <rect x="0" y="0" width="266" height="24" rx="7" fill="${stampBg}" stroke="${stampCol}" stroke-opacity="0.52" stroke-width="1"/>
        <text x="133" y="15.5" text-anchor="middle" fill="${stampCol}" font-size="9.5" font-weight="800" font-family="IBM Plex Mono, monospace">${esc(stampTxt)}</text>
      </g>
    </svg>
  `;
}

function renderTheCrewSpaceBgSvg({ players = [], isJarvis = false, isBitacora = false } = {}) {
  const figs = [];
  const pArr = Array.isArray(players) ? players : [];
  if (pArr.length > 0) {
    pArr.slice(0, isJarvis ? 2 : 3).forEach((p, idx) => {
      const pName = typeof p === 'string' ? p : (p?.name || '');
      const col = pName && typeof getPlayerColorOnDark === 'function'
        ? getPlayerColorOnDark(pName)
        : (idx === 0 ? '#7DD3FC' : '#C4B5FD');
      figs.push({ role: getTheCrewMemberRoleKey(idx, false), col });
    });
    if (isJarvis) figs.push({ role: 'jarvis', col: '#38BDF8' });
  } else {
    figs.push({ role: 'commander', col: '#7DD3FC' });
    figs.push({ role: 'astronaut', col: '#C4B5FD' });
    if (isJarvis) figs.push({ role: 'jarvis', col: '#34D399' });
  }

  const figSz = figs.length >= 3 ? 58 : 64;
  const squadHtml = `
    <div class="pand-squad-stage ${isBitacora ? 'is-bitacora' : ''}" aria-hidden="true">
      ${figs.map((fg, idx) => `
        <span class="pand-squad-fig" style="--r-col:${fg.col}; z-index:${10 - idx};">
          ${renderTheCrewRoleSvg(fg.role, figSz)}
        </span>
      `).join('')}
    </div>
  `;

  return `<div class="crew-space-bg" aria-hidden="true"><svg class="w-full h-full" viewBox="0 0 360 190" preserveAspectRatio="xMaxYMid slice" fill="none"><circle cx="318" cy="48" r="58" stroke="rgba(147,197,253,0.12)" stroke-width="1" stroke-dasharray="3 4"/><circle cx="318" cy="48" r="28" fill="rgba(56,189,248,0.09)" stroke="rgba(125,211,252,0.20)" stroke-width="1"/><ellipse cx="318" cy="48" rx="46" ry="12" transform="rotate(-18 318 48)" stroke="rgba(192,132,252,0.26)" stroke-width="1.2"/><circle cx="44" cy="24" r="1.2" fill="rgba(255,255,255,0.48)"/><circle cx="138" cy="17" r="1" fill="rgba(255,255,255,0.36)"/><circle cx="208" cy="34" r="1.4" fill="rgba(147,197,253,0.58)"/><circle cx="262" cy="16" r="1" fill="rgba(255,255,255,0.42)"/><circle cx="88" cy="156" r="1.1" fill="rgba(192,132,252,0.42)"/><circle cx="342" cy="116" r="1.3" fill="rgba(192,132,252,0.52)"/></svg>${squadHtml}</div>`;
}


// =========================================================================
// TAKE TIME — RELOJERÍA ASTRONÓMICA SOL Y LUNA (ESFERA BREGUET 3D · 10 SOBRES LACRADOS)
//             · Identidad 100 % propia: cero roles inventados, cero numerales duplicados,
//               segmentos Sol/Luna sin cortes, manecillas esculpidas y brillo de cristal.
// =========================================================================

// Mini-reloj de 4 cuartos (R1–R4) con bisel de latón para cada uno de los 10 Sobres
function renderTakeTimeQuarterClockSvg(clocks4 = [], roman = 'I', { size = 44, nextClockIdx = -1, highlightIdx = -1 } = {}) {
  const cx = 24, cy = 24, rOut = 20.2, rIn = 10.6;
  const arcs = [
    [-87, -3],
    [3,   87],
    [93,  177],
    [183, 267],
  ];
  const allCleared = clocks4.length === 4 && clocks4.every((c) => c && c.cleared);
  const anyStuck = clocks4.some((c) => c && c.stuck);

  const quartersSvg = arcs.map(([d0, d1], qIdx) => {
    const c = clocks4[qIdx] || {};
    const a0 = (d0 * Math.PI) / 180;
    const a1 = (d1 * Math.PI) / 180;
    const x0o = (cx + Math.cos(a0) * rOut).toFixed(1), y0o = (cy + Math.sin(a0) * rOut).toFixed(1);
    const x1o = (cx + Math.cos(a1) * rOut).toFixed(1), y1o = (cy + Math.sin(a1) * rOut).toFixed(1);
    const x1i = (cx + Math.cos(a1) * rIn).toFixed(1),  y1i = (cy + Math.sin(a1) * rIn).toFixed(1);
    const x0i = (cx + Math.cos(a0) * rIn).toFixed(1),  y0i = (cy + Math.sin(a0) * rIn).toFixed(1);

    const isNext = !c.cleared && c.idx === nextClockIdx;
    const isFoc = c.idx === highlightIdx;
    let fill = 'rgba(148,163,184,0.14)';
    let stroke = 'rgba(148,163,184,0.26)';
    let dash = '';
    if (c.cleared) {
      if (c.fails > 0) { fill = '#D97706'; stroke = '#FDE68A'; }
      else { fill = '#10B981'; stroke = '#A7F3D0'; }
    } else if (c.stuck) {
      fill = '#E11D48'; stroke = '#FDA4AF';
    } else if (isNext) {
      fill = 'rgba(212,154,42,0.24)'; stroke = '#D49A2A'; dash = 'stroke-dasharray="2.4 2"';
    }
    return `<path d="M${x0o},${y0o} A${rOut},${rOut} 0 0,1 ${x1o},${y1o} L${x1i},${y1i} A${rIn},${rIn} 0 0,0 ${x0i},${y0i} Z"
      fill="${fill}" fill-opacity="${c.cleared || c.stuck ? '0.88' : '1'}" stroke="${isFoc ? '#F59E0B' : stroke}" stroke-width="${isFoc ? 1.5 : 0.85}" ${dash}/>`;
  }).join('');

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" class="shrink-0" aria-hidden="true">
      <circle cx="${cx}" cy="${cy}" r="22.5" stroke="${allCleared ? '#D49A2A' : (anyStuck ? 'rgba(225,29,72,0.45)' : 'rgba(148,163,184,0.26)')}" stroke-width="${allCleared ? 1.45 : 1.05}"/>
      ${quartersSvg}
      <circle cx="${cx}" cy="${cy}" r="${rIn - 0.4}" fill="${allCleared ? '#15172C' : '#1E2436'}" stroke="${allCleared ? '#F5D076' : 'rgba(212,154,42,0.42)'}" stroke-width="1.1"/>
      <text x="${cx}" y="${cy + 3.3}" text-anchor="middle" fill="${allCleared ? '#FEF08A' : '#F1F5F9'}" font-size="${roman.length >= 3 ? '7.5' : '9'}" font-weight="800" font-family="IBM Plex Mono, monospace">${esc(roman)}</text>
    </svg>
  `;
}

// Fondo horológico sutil de meridianos y reloj para la Bitácora del Equipo
function renderTakeTimeBitacoraBgSvg() {
  const cx = 312, cy = 88;
  const ticks = Array.from({ length: 40 }, (_, i) => {
    const a = ((i * 9 - 90) * Math.PI) / 180;
    const isMajor = i % 4 === 0;
    const x1 = (cx + Math.cos(a) * (isMajor ? 58 : 63)).toFixed(1);
    const y1 = (cy + Math.sin(a) * (isMajor ? 58 : 63)).toFixed(1);
    const x2 = (cx + Math.cos(a) * 69).toFixed(1);
    const y2 = (cy + Math.sin(a) * 69).toFixed(1);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="rgba(245,208,118,${isMajor ? '0.34' : '0.14'})" stroke-width="${isMajor ? 1.5 : 0.85}" stroke-linecap="round"/>`;
  }).join('');

  return `
    <div class="tt-obs-bg" aria-hidden="true">
      <svg class="w-full h-full" viewBox="0 0 360 190" preserveAspectRatio="xMaxYMid slice" fill="none">
        <circle cx="${cx}" cy="${cy}" r="78" stroke="rgba(245,208,118,0.16)" stroke-width="1" stroke-dasharray="3 5"/>
        <circle cx="${cx}" cy="${cy}" r="52" stroke="rgba(165,180,252,0.16)" stroke-width="1"/>
        ${ticks}
        <circle cx="${cx}" cy="${cy - 30}" r="7.5" fill="#F5D076" fill-opacity="0.18" stroke="#F5D076" stroke-opacity="0.38" stroke-width="1"/>
        <path d="M${cx + 4} ${cy + 22} A8.5 8.5 0 1 1 ${cx - 4} ${cy + 34} A6.5 6.5 0 1 0 ${cx + 4} ${cy + 22} Z" fill="#C7D2FE" fill-opacity="0.26"/>
        <line x1="${cx}" y1="${cy}" x2="${cx + 18}" y2="${cy - 22}" stroke="#F5D076" stroke-opacity="0.48" stroke-width="2" stroke-linecap="round"/>
        <line x1="${cx}" y1="${cy}" x2="${cx - 26}" y2="${cy + 14}" stroke="#C7D2FE" stroke-opacity="0.36" stroke-width="1.3" stroke-linecap="round"/>
        <circle cx="${cx}" cy="${cy}" r="3" fill="#F5D076" fill-opacity="0.62"/>
      </svg>
    </div>
  `;
}

// =========================================================================
// RELOJ DE BOLSILLO ASTRONÓMICO SOL Y LUNA (SVG DE ALTA RELOJERÍA)
// · Bisel exterior moleteado con capítulos 1–10 y 40 gemas clicables (arco de sesión iluminado!)
// · 6 segmentos rotados 30°: Sol en las 12 en punto y Luna en las 6 en punto SIN líneas atravesándolos!
// · Manecillas Breguet esculpidas (aguja solar calada + aguja lunar con contrapeso) + brillo de cristal
// =========================================================================
function renderTakeTimePocketWatchSvg({ metrics, camp = null, won = true, focusIdx = -1 } = {}) {
  const uid = `ttw_${Math.random().toString(36).slice(2, 7)}`;
  const sm = metrics || getTakeTimeSessionMetrics({}, won);
  const actClock = (focusIdx >= sm.fIdx && focusIdx <= sm.tIdx)
    ? sm.clocks.find((c) => c.idx === focusIdx)
    : sm.clocks[sm.clocks.length - 1];
  const actCh = actClock ? actClock.chapter : sm.toTT.chapter;
  const actCl = actClock ? actClock.clock : sm.toTT.clock;
  const actStuck = Boolean(actClock && actClock.isStuck);
  const actFails = actClock ? actClock.fails : 0;
  const dialAccent = actStuck ? '#FB7185' : (actFails > 0 ? '#FBBF24' : '#34D399');

  const cx = 130, cy = 140;
  const sessionMap = new Map(sm.clocks.map((c) => [c.idx, c]));
  const nextIdx = won ? (sm.tIdx < 39 ? sm.tIdx + 1 : -1) : sm.tIdx;

  // 1) Arco luminoso continuo en el bisel marcando exactamente el tramo jugado en esta sesión
  const degOfClock = (idx) => {
    const ch = Math.floor(idx / 4);
    const r = idx % 4;
    return -90 + ch * 36 + 5.4 + r * 8.4;
  };
  const arcStartDeg = degOfClock(sm.fIdx) - 3.5;
  const arcEndDeg = degOfClock(sm.tIdx) + 3.5;
  const arcR = 102;
  const a0r = (arcStartDeg * Math.PI) / 180;
  const a1r = (arcEndDeg * Math.PI) / 180;
  const largeArc = (arcEndDeg - arcStartDeg) > 180 ? 1 : 0;
  const sessArcD = `M ${(cx + Math.cos(a0r) * arcR).toFixed(1)},${(cy + Math.sin(a0r) * arcR).toFixed(1)} A ${arcR},${arcR} 0 ${largeArc},1 ${(cx + Math.cos(a1r) * arcR).toFixed(1)},${(cy + Math.sin(a1r) * arcR).toFixed(1)}`;

  // 2) Moleteado fino (60 marcas de minuto en el canto exterior del bisel de latón)
  const knurlTicks = Array.from({ length: 60 }, (_, i) => {
    const a = ((i * 6 - 90) * Math.PI) / 180;
    const isMaj = i % 5 === 0;
    const x1 = (cx + Math.cos(a) * (isMaj ? 111.5 : 113.5)).toFixed(1);
    const y1 = (cy + Math.sin(a) * (isMaj ? 111.5 : 113.5)).toFixed(1);
    const x2 = (cx + Math.cos(a) * 116.5).toFixed(1);
    const y2 = (cy + Math.sin(a) * 116.5).toFixed(1);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${isMaj ? 'rgba(69,39,4,0.52)' : 'rgba(69,39,4,0.26)'}" stroke-width="${isMaj ? 1.15 : 0.7}"/>`;
  }).join('');

  // 3) Anillo de 10 capítulos (arábigos 1..10, cero confusión con romanos!) + 40 gemas clicables
  const bezelItems = [];
  const R_GEM = 102;
  const R_CH_NUM = 88.5;

  for (let ch = 0; ch < 10; ch++) {
    const sepRad = ((-90 + ch * 36) * Math.PI) / 180;
    bezelItems.push(`<line x1="${(cx + Math.cos(sepRad) * 94).toFixed(1)}" y1="${(cy + Math.sin(sepRad) * 94).toFixed(1)}" x2="${(cx + Math.cos(sepRad) * 109).toFixed(1)}" y2="${(cy + Math.sin(sepRad) * 109).toFixed(1)}" stroke="rgba(245,208,118,0.34)" stroke-width="1"/>`);

    const midRad = ((-90 + (ch + 0.5) * 36) * Math.PI) / 180;
    const hasInSess = sm.clocks.some((c) => c.chapter === ch + 1);
    const isActCh = actCh === ch + 1;
    bezelItems.push(`<text x="${(cx + Math.cos(midRad) * R_CH_NUM).toFixed(1)}" y="${(cy + Math.sin(midRad) * R_CH_NUM + 2.7).toFixed(1)}" text-anchor="middle" fill="${isActCh ? '#FEF08A' : (hasInSess ? '#F5D076' : 'rgba(203,213,225,0.40)')}" font-size="${isActCh ? '8.4' : '7.4'}" font-weight="800" font-family="IBM Plex Mono, monospace">${ch + 1}</text>`);

    for (let r = 0; r < 4; r++) {
      const idx = ch * 4 + r;
      const rad = (degOfClock(idx) * Math.PI) / 180;
      const gx = (cx + Math.cos(rad) * R_GEM).toFixed(1);
      const gy = (cy + Math.sin(rad) * R_GEM).toFixed(1);
      const sc = sessionMap.get(idx);
      const hist = camp && camp.byClock ? camp.byClock[idx] : null;
      const isFocused = actClock && actClock.idx === idx;
      const isNext = nextIdx === idx && !sc;

      let fill = 'rgba(255,255,255,0.10)';
      let stroke = 'rgba(245,208,118,0.22)';
      let gr = 2.5;
      if (sc) {
        gr = isFocused ? 4.3 : 3.4;
        if (sc.isStuck) { fill = '#F43F5E'; stroke = '#FFE4E6'; }
        else if (sc.fails > 0) { fill = '#F59E0B'; stroke = '#FEF3C7'; }
        else { fill = '#10B981'; stroke = '#D1FAE5'; }
      } else if (isNext) {
        gr = 3.2; fill = '#38BDF8'; stroke = '#E0F2FE';
      } else if (hist && hist.cleared) {
        gr = 2.8; fill = 'rgba(125,211,252,0.58)'; stroke = 'rgba(224,242,254,0.72)';
      }

      if (sc) {
        const capTxt = sc.isStuck
          ? `Capítulo ${sc.chapter} · Reloj ${sc.clock} — Bloqueo${sm.lossReason ? ` (${sm.lossReason})` : ''}`
          : (sc.fails > 0
              ? `Capítulo ${sc.chapter} · Reloj ${sc.clock} — Superado tras ${sc.fails} ${sc.fails === 1 ? 'fallo' : 'fallos'}`
              : `Capítulo ${sc.chapter} · Reloj ${sc.clock} — Superado al 1.º intento`);
        bezelItems.push(`
          <g data-tt-clock-focus="${idx}" data-tt-caption="${esc(capTxt)}" style="cursor:pointer;">
            <circle cx="${gx}" cy="${gy}" r="8.2" fill="transparent"/>
            ${isFocused ? `<circle cx="${gx}" cy="${gy}" r="7.5" fill="none" stroke="${dialAccent}" stroke-width="1.35" opacity="0.90" class="pand-map-pulse"/>` : ''}
            <circle cx="${gx}" cy="${gy}" r="${gr}" fill="${fill}" stroke="${stroke}" stroke-width="1.15"/>
          </g>
        `);
      } else {
        bezelItems.push(`<circle cx="${gx}" cy="${gy}" r="${gr}" fill="${fill}" stroke="${stroke}" stroke-width="${isNext ? 1.1 : 0.7}"/>`);
      }
    }
  }

  // 4) 6 SEGMENTOS ROTADOS 30°: los 6 romanos I–VI siempre visibles en el anillo exterior (r=68.5 / 63),
  //    con el Sol (12h) y la Luna (6h) centrados en el interior (r=44.5) sin tapar ningún número!
  const segRoms = ['I', 'II', 'III', 'IV', 'V', 'VI'];
  const rSegO = 79, rSegI = 28;
  const segsSvg = segRoms.map((rom, i) => {
    const a0 = ((i * 60 - 120) * Math.PI) / 180;
    const a1 = (((i + 1) * 60 - 120) * Math.PI) / 180;
    const am = (((i + 0.5) * 60 - 120) * Math.PI) / 180;
    const x0o = (cx + Math.cos(a0) * rSegO).toFixed(1), y0o = (cy + Math.sin(a0) * rSegO).toFixed(1);
    const x1o = (cx + Math.cos(a1) * rSegO).toFixed(1), y1o = (cy + Math.sin(a1) * rSegO).toFixed(1);
    const x1i = (cx + Math.cos(a1) * rSegI).toFixed(1), y1i = (cy + Math.sin(a1) * rSegI).toFixed(1);
    const x0i = (cx + Math.cos(a0) * rSegI).toFixed(1), y0i = (cy + Math.sin(a0) * rSegI).toFixed(1);

    const isSolarHalf = (i === 0 || i === 1 || i === 5);
    const isTopOrBot = (i === 0 || i === 3);
    const isFailSeg = actStuck && i === 3;

    const fill = isFailSeg
      ? 'rgba(244,63,94,0.28)'
      : (isSolarHalf ? `url(#${uid}_sunseg)` : `url(#${uid}_moonseg)`);
    const stroke = isFailSeg
      ? 'rgba(251,113,133,0.72)'
      : (isSolarHalf ? 'rgba(245,208,118,0.34)' : 'rgba(165,180,252,0.26)');

    const rLbl = isTopOrBot ? 68.5 : 63;
    const lx = (cx + Math.cos(am) * rLbl).toFixed(1);
    const ly = (cy + Math.sin(am) * rLbl + 2.8).toFixed(1);
    const lblHtml = `<text x="${lx}" y="${ly}" text-anchor="middle" fill="${isSolarHalf ? 'rgba(254,240,138,0.80)' : 'rgba(199,210,254,0.74)'}" font-size="7.8" font-weight="700" font-family="Georgia, serif">${rom}</text>`;

    return `
      <path d="M${x0o},${y0o} A${rSegO},${rSegO} 0 0,1 ${x1o},${y1o} L${x1i},${y1i} A${rSegI},${rSegI} 0 0,0 ${x0i},${y0i} Z"
        fill="${fill}" stroke="${stroke}" stroke-width="0.9"/>
      ${lblHtml}
    `;
  }).join('');

  // Guilloché sutil (rayos solares arriba + estrellas finas abajo)
  const guillocheRays = Array.from({ length: 18 }, (_, k) => {
    const a = ((-175 + k * 10) * Math.PI) / 180;
    return `<line x1="${(cx + Math.cos(a) * 32).toFixed(1)}" y1="${(cy + Math.sin(a) * 32).toFixed(1)}" x2="${(cx + Math.cos(a) * 76).toFixed(1)}" y2="${(cy + Math.sin(a) * 76).toFixed(1)}" stroke="rgba(254,240,138,0.08)" stroke-width="0.8"/>`;
  }).join('');

  // 5) Manecillas Breguet esculpidas (rotadas con SVG transform para trazado limpio)
  const hRot = (actCh - 0.5) * 36;           // 0° = 12 en punto
  const mRot = degOfClock(actClock ? actClock.idx : sm.tIdx) + 90; // 0° = 12 en punto

  return `
    <svg viewBox="0 0 260 262" fill="none" class="w-full max-w-[186px] mx-auto block" aria-label="Reloj astronómico de Take Time">
      <defs>
        <linearGradient id="${uid}_brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFF4B8"/>
          <stop offset="30%" stop-color="#DFAA3B"/>
          <stop offset="72%" stop-color="#9A6816"/>
          <stop offset="100%" stop-color="#5E3A08"/>
        </linearGradient>
        <radialGradient id="${uid}_face" cx="50%" cy="34%" r="68%">
          <stop offset="0%" stop-color="#262044"/>
          <stop offset="60%" stop-color="#111329"/>
          <stop offset="100%" stop-color="#070914"/>
        </radialGradient>
        <radialGradient id="${uid}_sunseg" cx="50%" cy="15%" r="85%">
          <stop offset="0%" stop-color="#FBBF24" stop-opacity="0.26"/>
          <stop offset="65%" stop-color="#B45309" stop-opacity="0.09"/>
          <stop offset="100%" stop-color="#111329" stop-opacity="0.04"/>
        </radialGradient>
        <radialGradient id="${uid}_moonseg" cx="50%" cy="88%" r="85%">
          <stop offset="0%" stop-color="#818CF8" stop-opacity="0.22"/>
          <stop offset="65%" stop-color="#312E81" stop-opacity="0.10"/>
          <stop offset="100%" stop-color="#070914" stop-opacity="0.06"/>
        </radialGradient>
        <linearGradient id="${uid}_glass" x1="0.15" y1="0.05" x2="0.75" y2="0.85">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.18"/>
          <stop offset="34%" stop-color="#FFFFFF" stop-opacity="0.03"/>
          <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
        </linearGradient>
      </defs>

      <!-- Corona de reloj de bolsillo esculpida -->
      <path d="M117 17 A13 12 0 1 1 143 17" stroke="url(#${uid}_brass)" stroke-width="3.2" stroke-linecap="round"/>
      <rect x="121" y="15" width="18" height="8.5" rx="3" fill="url(#${uid}_brass)" stroke="#5E3A08" stroke-width="0.6"/>
      <rect x="126" y="22.5" width="8" height="6.5" fill="#8C5B14"/>

      <!-- Caja exterior de latón moleteado -->
      <circle cx="${cx}" cy="${cy}" r="117.5" fill="url(#${uid}_brass)"/>
      ${knurlTicks}
      <circle cx="${cx}" cy="${cy}" r="110.5" fill="url(#${uid}_face)" stroke="rgba(255,244,184,0.52)" stroke-width="1.1"/>
      <circle cx="${cx}" cy="${cy}" r="94" fill="none" stroke="rgba(245,208,118,0.22)" stroke-width="0.9"/>
      <circle cx="${cx}" cy="${cy}" r="81.5" fill="none" stroke="rgba(245,208,118,0.42)" stroke-width="1.2"/>

      <!-- Arco luminoso de la sesión + 10 capítulos (1–10) + 40 gemas clicables -->
      <path d="${sessArcD}" fill="none" stroke="${won ? 'rgba(16,185,129,0.28)' : 'rgba(244,63,94,0.30)'}" stroke-width="9" stroke-linecap="round"/>
      ${bezelItems.join('')}

      <!-- Esfera Sol & Luna (6 segmentos con Sol en 12h y Luna en 6h, sin líneas atravesándolos) -->
      ${segsSvg}
      ${guillocheRays}

      <!-- Sol esculpido bajo el numeral I (r=44.5 -> espacio limpio entre cabujón y numeral I) -->
      <g>
        <circle cx="${cx}" cy="${cy - 44.5}" r="9" fill="rgba(251,191,36,0.16)"/>
        <circle cx="${cx}" cy="${cy - 44.5}" r="4.3" fill="#FDE047" stroke="#FEF9C3" stroke-width="0.7"/>
        ${Array.from({ length: 12 }, (_, k) => {
          const a = (k * 30 * Math.PI) / 180;
          const r2 = k % 2 === 0 ? 8.3 : 6.9;
          return `<line x1="${(cx + Math.cos(a) * 5.6).toFixed(1)}" y1="${(cy - 44.5 + Math.sin(a) * 5.6).toFixed(1)}" x2="${(cx + Math.cos(a) * r2).toFixed(1)}" y2="${(cy - 44.5 + Math.sin(a) * r2).toFixed(1)}" stroke="#FDE68A" stroke-width="${k % 2 === 0 ? 1.0 : 0.7}" stroke-linecap="round"/>`;
        }).join('')}
      </g>

      <!-- Luna creciente sobre el numeral IV (r=44.5 -> espacio limpio entre cabujón y numeral IV) -->
      <g>
        <circle cx="${cx}" cy="${cy + 44.5}" r="8.8" fill="rgba(165,180,252,0.12)"/>
        <path d="M${cx + 2.8} ${cy + 38.6} A5.9 5.9 0 1 0 ${cx + 2.8} ${cy + 50.4} A4.5 4.5 0 1 1 ${cx + 2.8} ${cy + 38.6} Z" fill="#E0E7FF"/>
        <circle cx="${cx - 10}" cy="${cy + 42}" r="0.95" fill="#C7D2FE"/>
        <circle cx="${cx + 10}" cy="${cy + 46.5}" r="0.9" fill="#FDE68A" opacity="0.8"/>
      </g>

      <!-- Manecilla horaria Breguet (dorada con aro solar calado) -->
      <g transform="translate(${cx},${cy}) rotate(${hRot.toFixed(1)})">
        <path d="M-2.2 12 L-1.6 -32 L0 -46 L1.6 -32 L2.2 12 Z" fill="url(#${uid}_brass)" stroke="#FFF4B8" stroke-width="0.45"/>
        <circle cx="0" cy="-34" r="4.2" fill="#0B0D1C" stroke="#FEF08A" stroke-width="1.5"/>
      </g>

      <!-- Manecilla minutera celestial (con contrapeso) -->
      <g transform="translate(${cx},${cy}) rotate(${mRot.toFixed(1)})">
        <path d="M-1.4 18 L-1.1 -62 L0 -80 L1.1 -62 L1.4 18 Z" fill="${dialAccent}" opacity="0.96"/>
        <circle cx="0" cy="18" r="3.2" fill="${dialAccent}"/>
      </g>

      <!-- Cabujón central esmaltado con tipografía proporcionada y aire holgado -->
      <circle cx="${cx}" cy="${cy}" r="26.5" fill="#0B0E1D" stroke="url(#${uid}_brass)" stroke-width="2.0"/>
      <circle cx="${cx}" cy="${cy}" r="23.2" fill="none" stroke="rgba(245,208,118,0.28)" stroke-width="0.8"/>
      <text x="${cx}" y="${cy - 2.5}" text-anchor="middle" fill="#FEF3C7" font-size="${actCh >= 10 ? '8.4' : '9.4'}" font-weight="700" font-family="Georgia, serif">Cap. ${actCh}</text>
      <text x="${cx}" y="${cy + 8.5}" text-anchor="middle" fill="${dialAccent}" font-size="6.8" font-weight="800" letter-spacing="0.4" font-family="IBM Plex Mono, monospace">RELOJ ${actCl}</text>

      <!-- Reflejo de cristal abombado en arco superior izquierdo -->
      <path d="M40 94 A98 98 0 0 1 196 66 Q128 84 40 94 Z" fill="url(#${uid}_glass)" pointer-events="none"/>
    </svg>
  `;
}

// =========================================================================
// SOBRES HOROLÓGICOS LACRADOS (VECTORIALES, SIN SOLAPES) — USADO EN 10 SOBRES Y BITÁCORA
// =========================================================================
function renderTakeTimeEnvelopeTileHtml(ch, clocks4 = [], { isSelected = false, nextClockIdx = -1, highlightIdx = -1, dataAttrs = '' } = {}) {
  const doneCnt = clocks4.filter((c) => c && c.cleared).length;
  const hasStuck = clocks4.some((c) => c && c.stuck);
  const isSealed = doneCnt === 4;
  const hasNext = !isSealed && clocks4.some((c) => c && !c.cleared && c.idx === nextClockIdx);

  const stateCls = isSealed
    ? 'is-sealed'
    : (hasStuck ? 'is-stuck-env' : (hasNext ? 'is-next-env' : 'is-unopened'));

  const isDarkCard = isSealed || hasNext || hasStuck;
  const flapFill = isSealed
    ? 'rgba(245,208,118,0.12)'
    : (hasNext
        ? 'rgba(245,208,118,0.14)'
        : (hasStuck ? 'rgba(251,113,133,0.14)' : 'rgba(158,104,20,0.08)'));
  const flapLine = isSealed
    ? 'rgba(245,208,118,0.44)'
    : (hasNext
        ? 'rgba(245,208,118,0.52)'
        : (hasStuck ? 'rgba(251,113,133,0.46)' : 'rgba(158,104,20,0.26)'));
  const sealFill = isSealed
    ? '#D49A2A'
    : (hasNext ? '#D97706' : (hasStuck ? '#E11D48' : 'rgba(158,104,20,0.34)'));
  const sealRing = isSealed
    ? '#FEF08A'
    : (hasNext ? '#FDE68A' : (hasStuck ? '#FDA4AF' : 'rgba(158,104,20,0.48)'));

  const stBadge = isSealed
    ? `<span class="tt-env-st is-done font-mono-num">✓ 4/4</span>`
    : (hasStuck
        ? `<span class="tt-env-st is-stuck font-mono-num">✕ ${doneCnt}/4</span>`
        : (hasNext
            ? `<span class="tt-env-st is-next font-mono-num">◎ ${doneCnt}/4</span>`
            : `<span class="tt-env-st font-mono-num">${doneCnt}/4</span>`));

  return `
    <button type="button" ${dataAttrs}
      class="btn-tap tt-env-tile ${stateCls} ${isSelected ? 'is-selected' : ''}">
      <svg class="tt-env-flap-svg" viewBox="0 0 180 20" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,0 L180,0 L90,15.5 Z" fill="${flapFill}"/>
        <path d="M0,0.5 L90,15.5 L180,0.5" fill="none" stroke="${flapLine}" stroke-width="1.15"/>
        <circle cx="90" cy="14" r="4.2" fill="${sealFill}" stroke="${sealRing}" stroke-width="1.05"/>
        <circle cx="90" cy="14" r="1.4" fill="${isDarkCard ? '#FFFBEB' : 'rgba(255,255,255,0.75)'}"/>
      </svg>
      <div class="tt-env-body">
        ${renderTakeTimeQuarterClockSvg(clocks4, ch.roman, { size: 39, nextClockIdx, highlightIdx })}
        <div class="min-w-0 flex-1 text-left">
          <div class="font-display text-xs font-extrabold leading-tight truncate ${isDarkCard ? 'text-white' : 'text-ink dark:text-white'}">Capítulo ${ch.num}</div>
          <div class="mt-1 flex items-center gap-1">${stBadge}</div>
        </div>
      </div>
    </button>
  `;
}

// =========================================================================
// MODAL DE LOS 10 SOBRES LACRADOS (CUADRÍCULA 2×5 + CONSOLA HOROLÓGICA OSCURA)
// =========================================================================
window.openTakeTimeAtlasModal = function openTakeTimeAtlasModal({ focusClock = null, matchesPool = null, scopeLabel = '' } = {}) {
  ensureCoopUiStyles();
  const camp = typeof computeTakeTimeCampaignState === 'function' ? computeTakeTimeCampaignState(matchesPool) : null;
  if (!camp) return;

  let selectedIdx = (focusClock !== null && focusClock !== undefined && !isNaN(Number(focusClock)) && Number(focusClock) >= 0 && Number(focusClock) <= 39)
    ? Number(focusClock)
    : camp.nextIdx;

  const renderEnvelopesModal = () => {
    const selSlot = camp.byClock[selectedIdx] || camp.byClock[0];
    const selChapter = selSlot.chapter;
    const chClocks4 = camp.byClock.slice((selChapter - 1) * 4, selChapter * 4);
    const nextCh = camp.nextClock.chapter;
    const nextCl = camp.nextClock.clock;

    const envelopesHtml = TAKE_TIME_CHAPTERS.map((ch, chIdx) => {
      const clocks4 = camp.byClock.slice(chIdx * 4, chIdx * 4 + 4);
      const isSelectedCh = ch.num === selChapter;
      return renderTakeTimeEnvelopeTileHtml(ch, clocks4, {
        isSelected: isSelectedCh,
        nextClockIdx: camp.nextIdx,
        highlightIdx: isSelectedCh ? selectedIdx : -1,
        dataAttrs: `data-tta-ch="${ch.num}"`,
      });
    }).join('');

    const selStatusTxt = selSlot.cleared
      ? (selSlot.fails === 0 ? '✓ Al 1.º intento' : `↻ Superado (${selSlot.fails}f)`)
      : (selSlot.stuck ? `✕ Bloqueo${selSlot.lossReason ? ` · ${selSlot.lossReason}` : ''}` : (selSlot.idx === camp.nextIdx ? '◎ Próximo' : 'Sin abrir'));
    const selStatusTone = selSlot.cleared ? (selSlot.fails === 0 ? 'is-clean' : 'is-retry') : (selSlot.stuck ? 'is-stuck' : 'is-pending');

    const bodyHtml = `
      <div class="space-y-3">
        <!-- Cabecera nocturna de campaña -->
        <div class="tt-envelopes-hud">
          <div class="flex items-center gap-2.5 min-w-0 flex-wrap">
            <span class="tt-hud-metric"><strong class="text-amber-300">${camp.pct}%</strong> <span>${camp.clearedCount}/40</span></span>
            <span class="tt-hud-metric"><strong class="text-emerald-300">${camp.chaptersCompleted}/10</strong> <span>sobres</span></span>
          </div>
          <button type="button" data-tta-jump-next="1" class="btn-tap tt-hud-next font-mono-num">
            ◎ Cap. ${nextCh} (R${nextCl})
          </button>
        </div>

        <!-- 10 Sobres lacrados en cuadrícula 2×5 (pliegue vectorial limpio encima del contenido) -->
        <div class="grid grid-cols-2 gap-2">
          ${envelopesHtml}
        </div>

        <!-- Consola oscura de inspección del Sobre elegido -->
        <div class="tt-inspector-dark space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              ${renderTakeTimeQuarterClockSvg(chClocks4, getTakeTimeChapterMeta(selChapter).roman, { size: 32, nextClockIdx: camp.nextIdx, highlightIdx: selectedIdx })}
              <div class="min-w-0">
                <div class="font-display text-sm font-extrabold text-white leading-tight truncate">Capítulo ${selChapter} · Reloj ${selSlot.clock}</div>
                <div class="font-mono-num text-[9.5px] font-semibold" style="color:rgba(245,208,118,0.82);">Sobre ${getTakeTimeChapterMeta(selChapter).roman} de X</div>
              </div>
            </div>
            <span class="tt-insp-badge-dark font-mono-num ${selStatusTone}">${esc(selStatusTxt)}</span>
          </div>

          <div class="grid grid-cols-4 gap-1.5">
            ${chClocks4.map((c) => {
              const isSel = c.idx === selectedIdx;
              const isNext = !c.cleared && c.idx === camp.nextIdx;
              const stCls = c.cleared ? (c.fails === 0 ? 'is-clean' : 'is-retry') : (c.stuck ? 'is-stuck' : (isNext ? 'is-next' : 'is-idle'));
              const stLbl = c.cleared ? (c.fails === 0 ? '✓ 1.º' : `↻ ${c.fails}f`) : (c.stuck ? '✕ fallo' : (isNext ? '◎ Próx' : '—'));
              return `
                <button type="button" data-tta-pick="${c.idx}"
                  class="btn-tap tt-insp-clock-dark font-mono-num ${stCls} ${isSel ? 'is-focused' : ''}">
                  <span class="text-[11px] font-extrabold leading-tight">R${c.clock}</span>
                  <span class="text-[9px] font-bold leading-tight opacity-90">${stLbl}</span>
                </button>
              `;
            }).join('')}
          </div>

          ${selSlot.lastDate ? `
            <div class="flex items-center justify-between gap-2 pt-2 border-t border-white/10 text-[10.5px]" style="color:rgba(226,232,240,0.78);">
              <span class="truncate">${esc(formatDisplayDate(selSlot.lastDate, selSlot.lastCreatedAtMs))}${selSlot.players.length ? ` · ${esc(selSlot.players.join(', '))}` : ''}</span>
              ${selSlot.lastMatchId ? `<button type="button" data-tta-open-match="${esc(selSlot.lastMatchId)}" class="btn-tap font-bold text-amber-300 shrink-0">Expediente →</button>` : ''}
            </div>
          ` : ''}
        </div>
      </div>
    `;

    openModal({
      title: '10 Sobres · Take Time',
      subtitle: scopeLabel ? `40 relojes en silencio · ${scopeLabel}` : '40 relojes en silencio · 4 cuartos por sobre',
      bodyHtml,
      actions: [
        {
          label: `Registrar Cap. ${selSlot.chapter} (R${selSlot.clock})`,
          className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
          onClick: () => {
            selectDraftGame('take_time', { cancelEdit: true });
            draft.takeTimeFromChapter = selSlot.chapter;
            draft.takeTimeFromClock = selSlot.clock;
            draft.takeTimeChapter = selSlot.chapter;
            draft.takeTimeClock = selSlot.clock;
            draft.takeTimeClockFails = {};
            draft.coopWon = true;
            saveDraftLocal();
            switchTab('log', { resetScroll: true });
            showToast(`Listo para registrar Cap. ${selSlot.chapter} (R${selSlot.clock})`, 'success');
          },
        },
        { label: 'Cerrar' },
      ],
    });

    const bEl = document.getElementById('modal-body');
    if (bEl) {
      bEl.onclick = (e) => {
        const chBtn = e.target.closest('[data-tta-ch]');
        if (chBtn) {
          const chNum = Math.max(1, Math.min(10, Number(chBtn.dataset.ttaCh) || 1));
          const chSlice = camp.byClock.slice((chNum - 1) * 4, chNum * 4);
          const firstUn = chSlice.find((c) => !c.cleared);
          selectedIdx = firstUn ? firstUn.idx : chSlice[3].idx;
          rbdHaptic(5);
          renderEnvelopesModal();
          return;
        }
        const pick = e.target.closest('[data-tta-pick]');
        if (pick) {
          selectedIdx = Math.max(0, Math.min(39, Number(pick.dataset.ttaPick) || 0));
          rbdHaptic(5);
          renderEnvelopesModal();
          return;
        }
        const jumpNext = e.target.closest('[data-tta-jump-next]');
        if (jumpNext) {
          selectedIdx = camp.nextIdx;
          rbdHaptic(6);
          renderEnvelopesModal();
          return;
        }
        const openM = e.target.closest('[data-tta-open-match]');
        if (openM) {
          const mid = openM.dataset.ttaOpenMatch;
          rbdHaptic(6);
          pushCurrentModalToStack(() => openTakeTimeAtlasModal({ focusClock: selectedIdx, matchesPool, scopeLabel }));
          openHarmoniesBreakdownModal(mid);
        }
      };
    }
  };

  renderEnvelopesModal();
};

function ensureLogModularUiStyles() {
  if (typeof document === 'undefined' || document.getElementById('ludo-log-modular-css')) return;
  const st = document.createElement('style');
  st.id = 'ludo-log-modular-css';
  st.textContent = `
    /* Sistema Modular Unificado — Registrar v3.1 (Simetría total en todos los juegos) */
    .log-sheet-section.is-players-sheet{padding-left:0 !important;padding-right:0 !important;padding-bottom:0 !important}
    .log-sheet-section.is-players-sheet .log-players-hdr{padding-left:15px;padding-right:15px}
    .log-sheet-section.is-players-sheet .log-quick-strip{padding-left:15px;padding-right:15px}
    .log-sheet-section.is-players-sheet .log-ledger{border-top:1px solid rgba(15,23,28,0.068) !important}
    html.dark .log-sheet-section.is-players-sheet .log-ledger{border-top-color:rgba(255,255,255,0.075) !important}
    .log-sheet-section.is-players-sheet .log-ledger-row{position:relative;padding-left:22px;padding-right:15px;border-top:none !important;border-bottom:none !important}
    .log-sheet-section.is-players-sheet .log-ledger-row::before{left:15px}
    .log-sheet-section.is-players-sheet .log-ledger-row + .log-ledger-row::after{content:'';position:absolute;top:0;left:15px;right:15px;height:1px;background:rgba(15,23,28,0.068);pointer-events:none}
    html.dark .log-sheet-section.is-players-sheet .log-ledger-row + .log-ledger-row::after{background:rgba(255,255,255,0.075)}
    .lmod-panel{padding:11px 14px 12px;border-top:none;border-bottom:1px solid rgba(15,23,28,0.065);display:flex;flex-direction:column;gap:10px}
    html.dark .lmod-panel{border-bottom-color:rgba(255,255,255,0.075)}
    .lmod-block{display:flex;flex-direction:column;gap:5px;min-width:0}
    .lmod-lbl{font-size:9.5px;font-weight:800;text-transform:uppercase;letter-spacing:0.11em;color:#64748B;display:flex;align-items:center;justify-content:space-between;gap:6px;line-height:1.15}
    html.dark .lmod-lbl{color:rgba(255,255,255,0.50)}
    .lmod-row-2{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:end}
    .lmod-row-eq{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;align-items:end}

    /* Barra segmentada unificada */
    .lmod-seg{display:grid;grid-template-columns:repeat(var(--seg-n,2),minmax(0,1fr));gap:2px;padding:3px;border-radius:12px;background:#F1F5F4;border:1px solid rgba(15,23,28,0.07)}
    html.dark .lmod-seg{background:rgba(255,255,255,0.045);border-color:rgba(255,255,255,0.085)}
    .lmod-seg-btn{height:30px;padding:0 6px;border-radius:9px;font-size:11.5px;font-weight:700;color:#475569;display:inline-flex;align-items:center;justify-content:center;gap:5px;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:background-color 0.16s ease,color 0.16s ease,box-shadow 0.16s ease,transform 0.12s ease}
    .lmod-seg-btn:active{transform:scale(0.97)}
    html.dark .lmod-seg-btn{color:rgba(255,255,255,0.68)}
    .lmod-seg-btn.is-active{background:var(--seg-col,#227554);color:#FFFFFF;font-weight:800;box-shadow:0 2px 6px color-mix(in srgb,var(--seg-col,#227554) 30%,transparent)}
    .lmod-seg.is-result{padding:3px;border-radius:13px}
    .lmod-seg.is-result .lmod-seg-btn{height:35px;border-radius:10px;font-size:12.5px;font-weight:800}

    /* Stepper de precisión alineado a la altura del segmentado (36px total) */
    .lmod-stepper{height:36px;padding:3px;border-radius:12px;display:inline-flex;align-items:center;gap:2px;background:#F1F5F4;border:1px solid rgba(15,23,28,0.07);flex-shrink:0;align-self:flex-start;width:fit-content}
    .lmod-stepper.w-full{width:100%;align-self:stretch}
    html.dark .lmod-stepper{background:rgba(255,255,255,0.045);border-color:rgba(255,255,255,0.085)}
    .lmod-step-btn{width:28px;height:28px;border-radius:8px;background:#FFFFFF;color:#0F172A;font-size:13px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 1px 2px rgba(15,23,28,0.07);flex-shrink:0}
    html.dark .lmod-step-btn{background:rgba(255,255,255,0.09);color:#FFFFFF;box-shadow:none}
    .lmod-step-val{min-width:34px;padding:0 4px;text-align:center;font-size:11.5px;font-weight:800;color:#0F172A;white-space:nowrap}
    html.dark .lmod-step-val{color:#FFFFFF}

    /* Selector desplegable ancho completo (Aeropuertos Sky Team) */
    .lmod-select-wrap{position:relative;display:flex;align-items:center}
    .lmod-select-ico{position:absolute;left:11px;pointer-events:none;color:#0284C7;display:inline-flex;align-items:center}
    html.dark .lmod-select-ico{color:#38BDF8}
    .lmod-select{width:100%;height:36px;padding:0 32px 0 32px;border-radius:12px;background:#FFFFFF;border:1px solid rgba(15,23,28,0.10);font-size:12px;font-weight:700;color:#0F172A;appearance:none;-webkit-appearance:none;outline:none;transition:border-color 0.16s ease}
    .lmod-select:focus{border-color:#0284C7}
    html.dark .lmod-select{background:#182420;border-color:rgba(255,255,255,0.12);color:#FFFFFF}
    .lmod-select-chev{position:absolute;right:10px;pointer-events:none;color:#64748B}
    html.dark .lmod-select-chev{color:rgba(255,255,255,0.50)}

    /* Chips táctiles modulares (Espíritu, A ciegas, Socorro, WinModes) */
    .lmod-chip{height:36px;padding:0 11px;border-radius:12px;font-size:11.5px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;gap:5px;white-space:nowrap;background:#F1F5F4;border:1px solid rgba(15,23,28,0.08);color:#475569;transition:all 0.15s ease}
    html.dark .lmod-chip{background:rgba(255,255,255,0.045);border-color:rgba(255,255,255,0.09);color:rgba(255,255,255,0.72)}
    .lmod-chip.is-active{background:var(--chip-col,#227554);border-color:transparent;color:#FFFFFF;font-weight:800;box-shadow:0 2px 6px color-mix(in srgb,var(--chip-col,#227554) 28%,transparent)}
    .lmod-chip.is-sm{height:30px;padding:0 10px;border-radius:10px;font-size:11px}

    /* Cuadrícula de viales Pandemic (4 colores) y testigos cabina Sky Team (6 sistemas) */
    .lmod-vial-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
    .lmod-vial-btn{height:34px;padding:0 6px;border-radius:11px;display:inline-flex;align-items:center;justify-content:center;gap:5px;font-size:11px;font-weight:800;background:#F6F8FA;border:1px solid rgba(15,23,28,0.08);color:#475569;transition:all 0.15s ease}
    html.dark .lmod-vial-btn{background:rgba(255,255,255,0.045);border-color:rgba(255,255,255,0.09);color:rgba(255,255,255,0.70)}
    .lmod-vial-btn.is-on{background:color-mix(in srgb,var(--v-col) 15%,#FFFFFF);border-color:var(--v-col);color:var(--v-col)}
    html.dark .lmod-vial-btn.is-on{background:color-mix(in srgb,var(--v-col) 24%,#15201D);border-color:color-mix(in srgb,var(--v-col) 75%,#FFFFFF);color:#FFFFFF}
    .lmod-vial-dot{width:10px;height:10px;border-radius:999px;background:var(--v-col);flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;color:#FFFFFF;font-size:8px}
    .lmod-vial-btn.is-on .lmod-vial-dot{width:14px;height:14px;font-size:9px}

    .lmod-incident-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
    .lmod-inc-btn{height:32px;padding:0 6px;border-radius:10px;font-size:11px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;gap:4px;background:#F6F8FA;border:1px solid rgba(15,23,28,0.08);color:#475569;transition:all 0.14s ease}
    html.dark .lmod-inc-btn{background:rgba(255,255,255,0.045);border-color:rgba(255,255,255,0.09);color:rgba(255,255,255,0.72)}
    .lmod-inc-btn.is-on{background:rgba(225,29,72,0.12);border-color:rgba(225,29,72,0.45);color:#BE123C;font-weight:800}
    html.dark .lmod-inc-btn.is-on{background:rgba(244,63,94,0.22);border-color:rgba(251,113,133,0.48);color:#FDA4AF}

    /* Píldoras de Rol / Piloto / Copiloto / Corporación integradas en las filas */
    .lmod-ico{width:11px;height:11px;flex-shrink:0;display:block}
    .lmod-ico-md{width:13px;height:13px;flex-shrink:0;display:block}
    .lmod-star-svg{width:10px;height:10px;max-width:none !important;display:inline-block;vertical-align:-1px;flex-shrink:0}
    .rbd-lead-star{position:absolute !important;left:calc(100% + 1.5px) !important;top:50% !important;transform:translateY(-50%) !important;margin:0 !important;padding:0 !important;width:auto !important;height:auto !important;min-width:0 !important;font-size:8.5px !important;line-height:1 !important;display:inline-flex !important;align-items:center !important;justify-content:center !important;color:#D97706 !important;background:none !important;-webkit-text-fill-color:initial !important;overflow:visible !important;pointer-events:none}
    html.dark .rbd-lead-star{color:#FBBF24 !important}
    .rbd-lead-star.is-violet{color:#7E22CE !important}
    html.dark .rbd-lead-star.is-violet{color:#C084FC !important}
    .lmod-txt-rose{color:#E11D48}
    html.dark .lmod-txt-rose{color:#FDA4AF}
    .lmod-txt-teal{color:#0F766E}
    html.dark .lmod-txt-teal{color:#5EEAD4}
    .lmod-role-pill{height:25px;padding:0 8px;border-radius:8px;font-size:10px;font-weight:800;letter-spacing:0.03em;display:inline-flex;align-items:center;gap:4.5px;white-space:nowrap;flex-shrink:0;max-width:132px;transition:all 0.14s ease}
    .lmod-role-pill.is-pilot{background:rgba(2,132,199,0.12);border:1px solid rgba(2,132,199,0.32);color:#0369A1}
    html.dark .lmod-role-pill.is-pilot{background:rgba(56,189,248,0.18);border-color:rgba(56,189,248,0.38);color:#7DD3FC}
    .lmod-role-pill.is-copilot{background:rgba(217,119,6,0.13);border:1px solid rgba(217,119,6,0.34);color:#B45309}
    html.dark .lmod-role-pill.is-copilot{background:rgba(251,191,36,0.18);border-color:rgba(251,191,36,0.38);color:#FCD34D}
    .lmod-role-pill.is-fellowship{background:rgba(5,150,105,0.12);border:1px solid rgba(5,150,105,0.34);color:#047857}
    html.dark .lmod-role-pill.is-fellowship{background:rgba(16,185,129,0.20);border-color:rgba(52,211,153,0.40);color:#6EE7B7}
    .lmod-role-pill.is-sauron{background:rgba(185,28,28,0.12);border:1px solid rgba(220,38,38,0.34);color:#B91C1C}
    html.dark .lmod-role-pill.is-sauron{background:rgba(220,38,38,0.22);border-color:rgba(248,113,113,0.42);color:#FCA5A5}
    .lmod-role-wrap.is-flm-wrap{max-width:96px;flex-shrink:0}
    .lmod-role-pill.is-flm{height:28px;padding:0 7px;gap:4px;font-size:10.5px;border-radius:9px}
    .lmod-role-pill.is-flm .lmod-role-dot{width:8px;height:8px}
    .lmod-role-pill.is-pand{background:rgba(3,105,161,0.11);border:1px solid rgba(3,105,161,0.30);color:#0369A1}
    html.dark .lmod-role-pill.is-pand{background:rgba(56,189,248,0.16);border-color:rgba(56,189,248,0.34);color:#7DD3FC}
    .lmod-role-pill.is-tfm{height:24px;padding:0 8px;border-radius:8px;font-size:10.5px;background:rgba(200,75,49,0.11);border:1px solid rgba(200,75,49,0.30);color:#B83B22;max-width:190px}
    html.dark .lmod-role-pill.is-tfm{background:rgba(248,113,113,0.16);border-color:rgba(248,113,113,0.34);color:#FCA5A5}
    .lmod-role-pill.is-empty{background:transparent;border:1px dashed rgba(15,23,28,0.18);color:#64748B;font-weight:700}
    html.dark .lmod-role-pill.is-empty{border-color:rgba(255,255,255,0.18);color:rgba(255,255,255,0.52)}
    .lmod-swap-btn{height:22px;padding:0 7.5px;border-radius:7px;font-size:10px;font-weight:800;display:inline-flex;align-items:center;gap:4px;background:rgba(2,132,199,0.10);color:#0369A1;border:1px solid rgba(2,132,199,0.22)}
    html.dark .lmod-swap-btn{background:rgba(56,189,248,0.14);color:#7DD3FC;border-color:rgba(56,189,248,0.28)}
    .lmod-role-wrap{position:relative;display:inline-flex;align-items:center;flex-shrink:0;max-width:146px}
    .lmod-role-wrap.is-tfm-wrap{max-width:215px}
    .lmod-role-wrap .lmod-role-pill{max-width:100%}
    .lmod-tag-select{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font-size:16px;-webkit-appearance:none;appearance:none}
    .lmod-role-pill.is-tinted{background:color-mix(in srgb,var(--tag-col,#0369A1) 13%,#FFFFFF);border:1px solid color-mix(in srgb,var(--tag-col,#0369A1) 36%,transparent);color:var(--tag-col,#0369A1)}
    html.dark .lmod-role-pill.is-tinted{background:color-mix(in srgb,var(--tag-col,#38BDF8) 22%,#15201D);border:1px solid color-mix(in srgb,var(--tag-col,#38BDF8) 46%,transparent);color:color-mix(in srgb,var(--tag-col,#38BDF8) 52%,#FFFFFF)}
    .lmod-role-dot{width:7px;height:7px;border-radius:999px;background:var(--tag-col,#0369A1);flex-shrink:0}
    .lmod-vial-btn.is-locked{opacity:0.35}
    .lmod-vial-btn.is-eradicated{background:var(--v-col);border-color:var(--v-col);color:#FFFFFF;box-shadow:0 2px 7px color-mix(in srgb,var(--v-col) 38%,transparent)}
    html.dark .lmod-vial-btn.is-eradicated{background:var(--v-col);border-color:color-mix(in srgb,var(--v-col) 70%,#FFFFFF);color:#FFFFFF}
    .lmod-vial-btn.is-eradicated .lmod-vial-dot{width:15px;height:15px;background:transparent;color:#FFFFFF}
    .log-ledger-row.is-tfm-row .log-name-input{height:28px}

    /* Tira de tramo (The Crew M1->M9 / Take Time C1·R1->C1·R4) */
    .lmod-range-line{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
    .lmod-range-arrow{font-size:11px;font-weight:800;color:#94A3B8;flex-shrink:0}
    .lmod-span-badge{padding:3px 8px;border-radius:8px;font-size:10px;font-weight:800;white-space:nowrap;background:rgba(30,58,138,0.10);color:#1E3A8A}
    html.dark .lmod-span-badge{background:rgba(96,165,250,0.16);color:#93C5FD}
    .lmod-crew-meta{display:flex;align-items:center;flex-wrap:wrap;gap:5px;padding-top:2px;font-size:10.5px;font-weight:700;color:#475569}
    html.dark .lmod-crew-meta{color:rgba(255,255,255,0.62)}
    .lmod-crew-pill{display:inline-flex;align-items:center;gap:3px;padding:2px 7px;border-radius:7px;font-size:10px;font-weight:800;line-height:1.25}
    .lmod-crew-pill.is-task{background:rgba(30,58,138,0.09);color:#1E3A8A}
    html.dark .lmod-crew-pill.is-task{background:rgba(96,165,250,0.15);color:#93C5FD}
    .lmod-crew-pill.is-chal{background:rgba(126,34,206,0.09);color:#7E22CE}
    html.dark .lmod-crew-pill.is-chal{background:rgba(192,132,252,0.15);color:#D8B4FE}

    /* Barra de telemetría sin recortes de fecha */
    .log-telemetry-bar{gap:5px !important}
    .log-tele-pill{padding:0 9px !important;gap:4px !important}
    .log-tele-pill.is-date{flex:0 0 auto !important;min-width:max-content !important}
    .log-tele-mini{flex-shrink:0 !important;padding:0 8px !important}

    /* Take Time — Controles nativos en Registrar (neutros y compactos, a juego con The Crew) */
    .tt-ch-group-row{display:flex;align-items:center;gap:6px}
    .tt-ch-tag{min-width:40px;font-size:10px;font-weight:700;color:#64748B;text-align:left;flex-shrink:0}
    html.dark .tt-ch-tag{color:rgba(255,255,255,0.50)}
    .tt-reg-pill{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:5px 4px;border-radius:10px;border:1px solid rgba(15,23,28,0.08);background:#FFFFFF;color:#475569;transition:all 0.14s ease}
    html.dark .tt-reg-pill{background:rgba(255,255,255,0.045);border-color:rgba(255,255,255,0.09);color:rgba(255,255,255,0.72)}
    .tt-reg-pill.is-clean{background:#F8F9F8;border-color:rgba(15,23,28,0.08);color:#475569}
    html.dark .tt-reg-pill.is-clean{background:rgba(255,255,255,0.04);border-color:rgba(255,255,255,0.08);color:rgba(255,255,255,0.72)}
    .tt-reg-pill.is-retry{background:rgba(245,158,11,0.12);border-color:rgba(217,119,6,0.36);color:#B45309}
    html.dark .tt-reg-pill.is-retry{background:rgba(251,191,36,0.16);border-color:rgba(251,191,36,0.40);color:#FCD34D}
    .tt-reg-pill.is-stuck{background:rgba(225,29,72,0.11);border-color:rgba(225,29,72,0.38);color:#BE123C}
    html.dark .tt-reg-pill.is-stuck{background:rgba(244,63,94,0.20);border-color:rgba(251,113,133,0.42);color:#FDA4AF}
    .tt-reg-code{font-size:10.5px;font-weight:800;line-height:1.1}
    .tt-reg-st{font-size:8.5px;font-weight:700;opacity:0.78;line-height:1.1}
    .tt-fails-drawer{margin-top:6px;padding:8px;border-radius:12px;background:#F4F6F5;border:1px solid rgba(15,23,28,0.07)}
    html.dark .tt-fails-drawer{background:rgba(255,255,255,0.03);border-color:rgba(255,255,255,0.07)}

    /* Unstable Unicorns — Casillas inline integradas (números geométricos + tinte lila en let.) */
    .log-uu-inline{display:inline-flex;align-items:center;gap:5px;flex-shrink:0}
    .log-uu-cell{display:inline-flex;align-items:center;gap:3px;height:36px;padding:0 8px;border-radius:11px;background:#F6F7F8;border:1px solid rgba(15,23,28,0.085);transition:border-color 0.14s ease,background-color 0.14s ease,box-shadow 0.14s ease}
    .log-uu-cell:focus-within{background:#FFFFFF;border-color:rgba(34,117,84,0.50);box-shadow:0 0 0 2px rgba(34,117,84,0.10)}
    html.dark .log-uu-cell{background:rgba(255,255,255,0.055);border-color:rgba(255,255,255,0.10)}
    html.dark .log-uu-cell:focus-within{background:#1A2422;border-color:rgba(52,211,153,0.52);box-shadow:0 0 0 2px rgba(52,211,153,0.12)}
    .log-uu-cell.is-let{background:rgba(217,70,239,0.075);border-color:rgba(217,70,239,0.28)}
    .log-uu-cell.is-let:focus-within{background:#FFF9FF;border-color:#A21CAF;box-shadow:0 0 0 2px rgba(162,28,175,0.12)}
    html.dark .log-uu-cell.is-let{background:rgba(232,121,249,0.11);border-color:rgba(232,121,249,0.32)}
    html.dark .log-uu-cell.is-let:focus-within{background:rgba(232,121,249,0.16);border-color:#E879F9;box-shadow:0 0 0 2px rgba(232,121,249,0.14)}
    .log-uu-cell input{width:24px;background:transparent;text-align:center;font-family:var(--font-ui)!important;font-size:15px;font-weight:800;color:#12241E;outline:none}
    .log-uu-cell.is-let input{width:34px;color:#86198F}
    .log-uu-cell input::placeholder{color:rgba(100,116,139,0.50);font-weight:700}
    .log-uu-cell.is-let input::placeholder{color:rgba(162,28,175,0.45)}
    html.dark .log-uu-cell input{color:#FFFFFF}
    html.dark .log-uu-cell.is-let input{color:#F5D0FE}
    .log-uu-cell span{font-size:9.5px;font-weight:700;color:#64748B;user-select:none}
    .log-uu-cell.is-let span{color:#A21CAF;opacity:0.82}
    html.dark .log-uu-cell span{color:rgba(255,255,255,0.48)}
    html.dark .log-uu-cell.is-let span{color:#F0ABFC}
    .log-ledger-row.is-winner .log-uu-cell:not(.is-let){background:#FFFDF7;border-color:rgba(217,119,6,0.34)}
    .log-ledger-row.is-winner .log-uu-cell:not(.is-let) input{color:#92400E}
    html.dark .log-ledger-row.is-winner .log-uu-cell:not(.is-let){background:rgba(251,191,36,0.09);border-color:rgba(251,191,36,0.36)}
    html.dark .log-ledger-row.is-winner .log-uu-cell:not(.is-let) input{color:#FDE68A}
  `;
  document.head.appendChild(st);
}

function getTheMindTargetLevel(playerCount = 2) {
  const n = Math.max(2, Number(playerCount) || 2);
  if (n <= 2) return 12;
  if (n === 3) return 10;
  return 8;
}

function takeTimeToLinearIdx(ch = 1, cl = 1) {
  const c = Math.max(1, Math.min(10, Number(ch) || 1));
  const r = Math.max(1, Math.min(4, Number(cl) || 1));
  return (c - 1) * 4 + (r - 1);
}

function linearIdxToTakeTime(idx = 0) {
  const clamped = Math.max(0, Math.min(39, Number(idx) || 0));
  return { chapter: Math.floor(clamped / 4) + 1, clock: (clamped % 4) + 1 };
}

function getCoopNextSuggestion(gameId, playerCount = 2) {
  const list = (matchHistory || []).filter((m) => m.gameId === gameId);
  if (gameId === 'the_crew') {
    const latest = list.find((m) => m.meta && (m.meta.missionTo || m.meta.missionFrom));
    if (!latest) return { missionFrom: 1, missionTo: 1 };
    const lastTo = Math.max(1, Math.min(50, Number(latest.meta.missionTo || latest.meta.missionFrom) || 1));
    const won = latest.meta.coopWon !== undefined ? Boolean(latest.meta.coopWon) : (latest.players || []).some((p) => p.winner);
    const nextM = won ? Math.min(50, lastTo + 1) : lastTo;
    return { missionFrom: nextM, missionTo: nextM };
  }
  if (gameId === 'take_time') {
    const latest = list.find((m) => m.meta && m.meta.chapter);
    if (!latest) return { chapter: 1, clock: 1 };
    const endIdx = takeTimeToLinearIdx(latest.meta.chapter, latest.meta.clock || 1);
    const won = latest.meta.coopWon !== undefined ? Boolean(latest.meta.coopWon) : (latest.players || []).some((p) => p.winner);
    const nextIdx = won ? Math.min(39, endIdx + 1) : endIdx;
    return linearIdxToTakeTime(nextIdx);
  }
  if (gameId === 'the_mind') {
    return { level: getTheMindTargetLevel(playerCount) };
  }
  return {};
}

function applyCoopSmartDefaultsToDraft(g) {
  if (!g) return;
  draft.coopWon = true;
  draft.coopLossReason = '';
  draft.coopAttempts = null;
  draft.coopLivesLeft = null;
  draft.coopShurikensLeft = null;
  draft.mindBlindMode = false;
  draft.pandemicCures = null;
  draft.pandemicCuredColors = [];
  draft.pandemicEradicatedColors = [];
  draft.pandemicOutbreaks = null;
  draft.crewFails = 0;
  draft.crewDistress = false;
  draft.skyAirport = '';
  draft.skyPilotIdx = 0;
  draft.lotrFellowshipIdx = 0;
  draft.skyIncidents = [];
  uiState.pandemicRolesOpen = false;
  uiState.openCorpPickerIdx = -1;

  if (g.extraType === 'the_crew') {
    const sug = getCoopNextSuggestion(g.id);
    draft.crewMissionFrom = sug.missionFrom || 1;
    draft.crewMissionTo = sug.missionTo || draft.crewMissionFrom;
  } else if (g.extraType === 'take_time') {
    const sug = getCoopNextSuggestion(g.id);
    draft.takeTimeFromChapter = sug.chapter || 1;
    draft.takeTimeFromClock = sug.clock || 1;
    draft.takeTimeChapter = sug.chapter || 1;
    draft.takeTimeClock = sug.clock || 1;
    draft.takeTimeClockFails = {};
  } else if (g.extraType === 'themind') {
    draft.coopLevel = getTheMindTargetLevel(draft.players?.length || 2);
  }
}

function selectDraftGame(gameId, { cancelEdit = false } = {}) {
  const g = getGameById(gameId);
  if (!g) return null;

  if (cancelEdit && draft.editingMatchId) {
    const keepPlayers = Array.isArray(draft.players) && draft.players.length > 0
      ? draft.players.map((p) => ({ name: p.name || '', score: '', winner: false, tag: '' }))
      : null;
    resetAllCalculators();
    draft = createEmptyDraft(g.id);
    if (keepPlayers) draft.players = keepPlayers;
  } else {
    if (draft.gameId !== g.id) {
      resetAllCalculators();
      draft.calcSnapshot = null;
      draft.scoreBreakdown = null;
      draft.harmoniesBreakdown = null;
      if (Array.isArray(draft.players)) {
        draft.players.forEach((p) => {
          p.tag = '';
          p.score = '';
          p.winner = false;
        });
      }
    }
    draft.gameId = g.id;
    draft.duration = g.defaultDuration || 30;
    draft.winMode = '';
    draft.customWinMode = '';
    draft.playMode = '';
    draft.manualWinnerOverride = false;
  }

  if (!draft.editingMatchId) {
    applyCoopSmartDefaultsToDraft(g);
  }
  uiState.logGameSearch = '';
  uiState.logSearchOpen = false;
  saveDraftLocal();
  return g;
}

function selectLogGameAndClose(gameId) {
  selectDraftGame(gameId, { cancelEdit: false });
  closeModal();
  try { if (navigator.vibrate) navigator.vibrate(7); } catch (e) {}
  renderLogTab();
  setTimeout(() => {
    const activePill = document.querySelector('[data-active-game-pill="true"]');
    if (activePill) activePill.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, 45);
}

function openQuickAddExternalGameModal(prefillName = '', onCreated = null) {
  let extName = String(prefillName || '').trim();
  let ownerName = '';
  let scoringType = 'points';
  let weightPreset = 'medium';

  const extPalette = [
    ['#0284C7', '#0369A1'],
    ['#7C3AED', '#5B21B6'],
    ['#0D9488', '#115E59'],
    ['#D97706', '#B45309'],
    ['#E11D48', '#9F1239'],
    ['#2563EB', '#1D4ED8'],
    ['#059669', '#047857'],
  ];

  const weightPresets = [
    { id: 'light',  label: 'Ligero',     sub: '×0.75 · ~20m', dur: 20 },
    { id: 'medium', label: 'Medio',      sub: '×1.0 · ~45m',  dur: 45 },
    { id: 'heavy',  label: 'Estrategia', sub: '×1.35 · ~75m', dur: 75 },
  ];

  const ownerSuggestions = (typeof frequentPlayers !== 'undefined' ? frequentPlayers : [])
    .filter((n) => {
      const k = normName(n);
      if (!k) return false;
      if (typeof isProfileHidden === 'function' && isProfileHidden(k)) return false;
      if (typeof isProfileDeleted === 'function' && isProfileDeleted(k)) return false;
      return true;
    })
    .slice(0, 6);

  const renderQuickModal = () => {
    const bodyHtml = `
      <div class="space-y-3.5">
        <div>
          <label for="ext-game-name" class="block text-xs font-bold text-ink dark:text-white mb-1.5">Nombre del juego</label>
          <input id="ext-game-name" type="text" maxlength="44" value="${esc(extName)}" placeholder="Ej. Catan, Heat, Azul..."
            class="w-full h-10 input-pro rounded-xl px-3.5 text-sm font-semibold text-ink dark:text-white outline-none" />
        </div>

        <div>
          <label for="ext-game-owner" class="block text-xs font-bold text-ink dark:text-white mb-1.5">
            ¿De quién es? <span class="font-medium text-inkMuted dark:text-white/50">(opcional)</span>
          </label>
          <input id="ext-game-owner" type="text" maxlength="24" value="${esc(ownerName)}" placeholder="Ej. Tommy, Paula..."
            class="w-full h-10 input-pro rounded-xl px-3.5 text-xs sm:text-sm font-semibold text-ink dark:text-white outline-none" />
          ${ownerSuggestions.length > 0 ? `
            <div class="flex flex-wrap gap-1.5 mt-2">
              ${ownerSuggestions.map((nm) => `
                <button type="button" data-qext="owner" data-val="${esc(nm)}"
                  class="btn-tap inline-flex items-center gap-1 pl-1 pr-2.5 py-0.5 rounded-full text-[11px] font-bold border ${normName(ownerName) === normName(nm) ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent' : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white/80 border-black/[0.08] dark:border-white/12'}">
                  ${renderPlayerAvatarHtml(nm, 'w-4 h-4 text-[8px]')}
                  <span>${esc(nm)}</span>
                </button>
              `).join('')}
            </div>
          ` : ''}
        </div>

        <div class="space-y-1.5">
          <div class="text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Cómo se puntúa</div>
          <div class="grid grid-cols-3 gap-1.5">
            ${[
              { id: 'points',      l: 'Puntos' },
              { id: 'winner_only', l: 'Ganador' },
              { id: 'coop',        l: 'Coop' },
            ].map((opt) => `
              <button type="button" data-qext="scoring" data-val="${opt.id}"
                class="btn-tap py-2 px-2 rounded-xl text-xs font-extrabold border ${scoringType === opt.id ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent' : 'bg-white dark:bg-surfaceDarkAlt text-inkMuted dark:text-white/75 border-black/[0.08] dark:border-white/12'}">
                ${opt.l}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="space-y-1.5">
          <div class="text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Peso (para Elo y Maestría)</div>
          <div class="grid grid-cols-3 gap-1.5">
            ${weightPresets.map((w) => `
              <button type="button" data-qext="weight" data-val="${w.id}"
                class="btn-tap py-2 px-2 rounded-xl text-center border ${weightPreset === w.id ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent' : 'bg-white dark:bg-surfaceDarkAlt text-inkMuted dark:text-white/75 border-black/[0.08] dark:border-white/12'}">
                <div class="text-xs font-extrabold leading-tight">${w.label}</div>
                <div class="font-mono-num text-[9.5px] opacity-75 mt-0.5">${w.sub}</div>
              </button>
            `).join('')}
          </div>
        </div>

        <p class="text-[11px] text-inkMuted dark:text-white/55 leading-relaxed">
          No entra en tu estantería propia ni en <em>Sin estrenar</em>, pero sí cuenta en Elo, Maestría, Historial y Salón de Marcas.
        </p>
      </div>
    `;

    openModal({
      title: 'Juego de amigo',
      subtitle: 'Alta rápida externa · reutilizable en futuras noches',
      bodyHtml,
      actions: [
        { label: 'Cancelar' },
        {
          label: 'Añadir y elegir',
          className: 'btn-tap px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
          keepOpen: true,
          onClick: () => {
            const nameEl = document.getElementById('ext-game-name');
            const ownerEl = document.getElementById('ext-game-owner');
            const finalName = (nameEl?.value ?? extName).trim();
            const finalOwner = (ownerEl?.value ?? ownerName).trim();
            if (!finalName) {
              showToast('Escribe el nombre del juego', 'neutral');
              if (nameEl) nameEl.focus();
              return;
            }
            const dup = games.find((g) => normName(g.name) === normName(finalName));
            if (dup) {
              showToast(`"${dup.name}" ya existía · seleccionado`, 'neutral');
              if (typeof onCreated === 'function') onCreated(dup.id);
              else selectLogGameAndClose(dup.id);
              return;
            }

            const wp = weightPresets.find((w) => w.id === weightPreset) || weightPresets[1];
            const pair = extPalette[hashStringIndex(finalName.toLowerCase(), extPalette.length)];
            const slug = finalName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 22) || 'ext';
            const newId = `ext_${slug}_${Date.now().toString(36).slice(-4)}`;
            const newGame = {
              id: newId,
              name: finalName,
              tagline: finalOwner ? `Juego de ${finalOwner}` : 'Juego de amigo',
              color: pair[0],
              color2: pair[1],
              icon: scoringType === 'coop' ? 'shield' : 'dice',
              scoringType,
              extraType: 'none',
              defaultDuration: wp.dur,
              minPlayers: 2,
              maxPlayers: 6,
              weight: wp.id,
              external: true,
              ownerName: finalOwner,
              metaUpdatedAt: Date.now(),
            };

            games.push(newGame);
            saveGamesLocal(true);
            if (syncState.connected && syncState.apiUrl) {
              syncFromSheets({ silent: true });
            }
            showToast(`"${finalName}" añadido como juego de amigo`, 'success');
            if (typeof onCreated === 'function') onCreated(newGame.id);
            else selectLogGameAndClose(newGame.id);
          },
        },
      ],
    });

    const bodyEl = document.getElementById('modal-body');
    const nInp = document.getElementById('ext-game-name');
    const oInp = document.getElementById('ext-game-owner');
    if (nInp) {
      nInp.addEventListener('input', (e) => { extName = e.target.value; });
      if (!extName) setTimeout(() => nInp.focus(), 40);
    }
    if (oInp) {
      oInp.addEventListener('input', (e) => { ownerName = e.target.value; });
    }
    if (bodyEl) {
      bodyEl.onclick = (e) => {
        const btn = e.target.closest('[data-qext]');
        if (!btn) return;
        const act = btn.dataset.qext;
        const val = btn.dataset.val || '';
        if (nInp) extName = nInp.value;
        if (oInp) ownerName = oInp.value;
        if (act === 'owner') {
          ownerName = normName(ownerName) === normName(val) ? '' : val;
          renderQuickModal();
        } else if (act === 'scoring') {
          scoringType = val;
          renderQuickModal();
        } else if (act === 'weight') {
          weightPreset = val;
          renderQuickModal();
        }
      };
    }
  };

  renderQuickModal();
}

function openLogGamePickerModal() {
  const ownedGames = typeof getOwnedGames === 'function' ? getOwnedGames() : games;
  const extGames = typeof getExternalGames === 'function' ? getExternalGames() : [];
  let pickerMode = 'recent';
  let searchQuery = '';
  const activeShelfProf = getActiveShelfProfile();
  const favCount = ownedGames.filter((g) => isGameFavoriteFor(g, activeShelfProf.key)).length;
  const calcCount = ownedGames.filter((g) => Boolean(g.quickCalc)).length;

  const renderListHtml = () => {
    const { list, playCountsByGame } = getLogOrderedGames(pickerMode, searchQuery, {
      includeExternal: pickerMode === 'external' || isFriendGamesIncludedNow(),
    });
    const cleanQ = searchQuery.trim();
    const exactExists = cleanQ
      ? games.some((g) => normName(g.name) === normName(cleanQ))
      : false;

    const rowsHtml = list.map((g) => {
      const isSel = g.id === draft.gameId;
      const isFav = isGameFavoriteFor(g, activeShelfProf.key);
      const isExt = isExternalGame(g);
      const plays = playCountsByGame[g.id] || 0;
      return `
        <button type="button" data-lgp-game="${esc(g.id)}"
          class="gfp-row btn-tap ${isSel ? 'is-selected' : ''}" style="--gf-col:${g.color};">
          <span class="flex items-center gap-2.5 min-w-0 flex-1">
            <span class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style="background:${g.color}1A; color:${g.color}; box-shadow: inset 0 0 0 1px ${g.color}28;">
              ${gameIconSvg(g.icon, 'w-4 h-4')}
            </span>
            <span class="min-w-0 text-left">
              <span class="flex items-center gap-1.5 min-w-0">
                <span class="font-display text-xs sm:text-sm font-extrabold text-ink dark:text-white truncate">${esc(g.name)}</span>
                ${isFav ? `<span class="star-glyph text-[11px] text-amber-500 shrink-0">★</span>` : ''}
                ${isExt ? `<span class="ext-game-pill shrink-0">${esc(formatExternalOwnerLabel(g))}</span>` : ''}
              </span>
              <span class="block text-[10.5px] text-inkMuted dark:text-white/55 truncate mt-0.5 tabular-nums">
                ${g.minPlayers || 1}${g.maxPlayers && g.maxPlayers !== (g.minPlayers || 1) ? `–${g.maxPlayers}` : ''} jug · ${g.defaultDuration || 30}m${g.quickCalc ? ' · Marcador' : ''}
              </span>
            </span>
          </span>
          <span class="flex items-center gap-1.5 shrink-0">
            ${plays > 0 ? `<span class="font-mono-num px-2 py-0.5 rounded-md text-[10px] font-semibold" style="background:${g.color}16; color:${g.color};">${plays}p</span>` : ''}
            ${isSel ? `<span class="gfp-check" style="background:${g.color};">✓</span>` : ''}
          </span>
        </button>
      `;
    }).join('');

    const quickExtCtaHtml = (!exactExists && (cleanQ || pickerMode === 'external' || list.length === 0)) ? `
      <button type="button" data-lgp-add-ext="${esc(cleanQ)}"
        class="btn-tap ext-picker-cta w-full">
        <span class="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
        </span>
        <span class="min-w-0 flex-1 text-left">
          <span class="block font-display text-xs font-extrabold text-ink dark:text-white truncate">
            ${cleanQ ? `Registrar «${esc(cleanQ)}» (juego de amigo)` : 'Añadir juego de un amigo'}
          </span>
          <span class="block text-[10.5px] text-inkMuted dark:text-white/55 truncate">
            No entra en tu ludoteca · sí cuenta en Elo e Historial
          </span>
        </span>
      </button>
    ` : '';

    if (list.length === 0) {
      return `
        <div class="space-y-2.5 py-2">
          <div class="py-3 text-center text-xs text-inkMuted dark:text-white/55">
            No está en tu ludoteca${cleanQ ? ` ("${esc(cleanQ)}")` : ''}.
          </div>
          ${quickExtCtaHtml}
        </div>
      `;
    }

    return `${rowsHtml}${quickExtCtaHtml ? `<div class="pt-1.5">${quickExtCtaHtml}</div>` : ''}`;
  };

  const renderModal = () => {
    const modeChips = [
      { id: 'recent', label: 'Recientes' },
      ...(favCount > 0 ? [{ id: 'favorites', label: `★ ${favCount}` }] : []),
      ...(calcCount > 0 ? [{ id: 'calc', label: `Marcador (${calcCount})` }] : []),
      { id: 'all', label: `A–Z (${ownedGames.length})` },
      ...(extGames.length > 0 ? [{ id: 'external', label: `De amigos (${extGames.length})` }] : []),
    ];

    const bodyHtml = `
      <div class="space-y-3">
        <div class="relative">
          <svg class="w-4 h-4 text-inkMuted dark:text-white/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input id="lgp-search-input" type="search" value="${esc(searchQuery)}" placeholder="Buscar juego propio o de amigo..." autocomplete="off"
            class="w-full h-10 input-pro rounded-xl pl-9 pr-3 text-xs font-semibold text-ink dark:text-white outline-none" />
        </div>
        <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          ${modeChips.map((c) => `
            <button type="button" data-lgp-mode="${c.id}"
              class="btn-tap shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                pickerMode === c.id
                  ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent'
                  : 'bg-white dark:bg-surfaceDarkAlt text-inkMuted dark:text-white/70 border-black/[0.08] dark:border-white/10'
              }">${esc(c.label)}</button>
          `).join('')}
        </div>
        <div id="lgp-list" class="space-y-1.5 max-h-[340px] overflow-y-auto pr-0.5">
          ${renderListHtml()}
        </div>
      </div>
    `;

    openModal({
      title: 'Elegir juego',
      subtitle: extGames.length > 0
        ? `${ownedGames.length} en tu ludoteca · ${extGames.length} de amigos`
        : `${ownedGames.length} juegos en tu ludoteca`,
      bodyHtml,
      actions: [
        {
          label: '+ De amigo',
          className: 'btn-tap px-3 py-2.5 rounded-xl text-xs font-bold bg-amber-500/12 text-amber-800 dark:text-amber-300 border border-amber-500/25',
          keepOpen: true,
          onClick: () => {
            pushCurrentModalToStack(() => openLogGamePickerModal());
            openQuickAddExternalGameModal(searchQuery);
          },
        },
        {
          label: '+ Propio',
          className: 'btn-tap px-3 py-2.5 rounded-xl text-xs font-bold bg-emeraldBrand/14 text-emeraldBrand dark:text-emerald-300 border border-emeraldBrand/25',
          keepOpen: true,
          onClick: () => {
            pushCurrentModalToStack(() => openLogGamePickerModal());
            openGameModal(null);
          },
        },
        { label: 'Cerrar' },
      ],
    });

    const bodyEl = document.getElementById('modal-body');
    const inp = document.getElementById('lgp-search-input');
    if (inp) {
      inp.addEventListener('input', (ev) => {
        searchQuery = ev.target.value || '';
        const listEl = document.getElementById('lgp-list');
        if (listEl) listEl.innerHTML = renderListHtml();
      });
    }
    if (bodyEl) {
      bodyEl.onclick = (e) => {
        const modeBtn = e.target.closest('[data-lgp-mode]');
        if (modeBtn) {
          pickerMode = modeBtn.dataset.lgpMode || 'recent';
          renderModal();
          return;
        }
        const extBtn = e.target.closest('[data-lgp-add-ext]');
        if (extBtn) {
          pushCurrentModalToStack(() => openLogGamePickerModal());
          openQuickAddExternalGameModal(extBtn.dataset.lgpAddExt || searchQuery);
          return;
        }
        const gameBtn = e.target.closest('[data-lgp-game]');
        if (gameBtn) {
          selectLogGameAndClose(gameBtn.dataset.lgpGame);
        }
      };
    }
  };

  renderModal();
}

function renderPlayModeInlineHtml(game) {
  if (!Array.isArray(game.playModes) || game.playModes.length === 0) return '';
  const activeMode = getEffectivePlayMode(game);
  const skyColors = { Verde: '#16A34A', Amarillo: '#D97706', Rojo: '#DC2626', Negro: '#334155' };
  const useSeg = game.playModes.length >= 2 && game.playModes.length <= 4;
  if (useSeg) {
    return `
      <div class="lmod-block">
        <span class="lmod-lbl">${esc(game.playModeLabel || 'Modo')}</span>
        <div class="lmod-seg" style="--seg-n:${game.playModes.length};">
          ${game.playModes.map((pm) => {
            const active = activeMode === pm;
            const optCol = (game.extraType === 'sky_team' && skyColors[pm]) ? skyColors[pm] : game.color;
            return `
              <button type="button" data-action="set-play-mode" data-val="${esc(pm)}"
                class="btn-tap lmod-seg-btn ${active ? 'is-active' : ''}"
                style="${active ? `--seg-col:${optCol};` : ''}">
                ${esc(pm)}
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }
  return `
    <div class="lmod-block">
      <span class="lmod-lbl">${esc(game.playModeLabel || 'Modo')}</span>
      <div class="flex flex-wrap gap-1.5">
        ${game.playModes.map((pm) => {
          const active = activeMode === pm;
          return `
            <button type="button" data-action="set-play-mode" data-val="${esc(pm)}"
              class="btn-tap lmod-chip is-sm ${active ? 'is-active' : ''}"
              style="${active ? `--chip-col:${game.color};` : ''}">
              ${esc(pm)}
            </button>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function renderWinModeInlineHtml(game) {
  if (!Array.isArray(game.winModes) || game.winModes.length === 0) return '';
  const activeWm = getEffectiveWinMode(game);
  const isCustom = activeWm === '__custom__';
  const rawHeading = (game.winModeLabel || 'Victoria')
    .replace(/^Condición de\s+/i, '')
    .replace(/^Forma de\s+/i, '')
    .replace(/^Objetivo\s*\/\s*Victoria$/i, 'Objetivo')
    .replace(/^Objetivo de puntos$/i, 'Objetivo')
    .replace(/^Cómo se ganó$/i, 'Victoria');
  const heading = rawHeading.trim() || 'Victoria';
  const canUseSeg = game.winModes.length >= 2 && game.winModes.length <= 3 && !game.allowCustomWinMode && game.winModes.every((o) => String(o).length <= 16);

  // Extras temáticos opcionales en Registrar: Facciones ganadas en Claim & Color de gema en Splendor Duel
  const claimFactionsHtml = game.id === 'claim' && typeof CLAIM_FACTION_OPTIONS !== 'undefined' ? (() => {
    const selFacs = Array.isArray(draft.claimFactions) ? draft.claimFactions : [];
    return `
      <div class="lmod-block pt-1.5">
        <div class="flex items-center justify-between gap-2">
          <span class="lmod-lbl">Razas ganadas <span class="opacity-60 font-normal normal-case">(opcional)</span></span>
          ${selFacs.length > 0 ? `<span class="text-[10.5px] font-extrabold font-mono-num text-emeraldBrand dark:text-emerald-300">${selFacs.length}/5 marcadas</span>` : ''}
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${CLAIM_FACTION_OPTIONS.map((fac) => {
            const on = selFacs.includes(fac.id);
            return `
              <button type="button" data-action="toggle-claim-faction" data-val="${esc(fac.id)}"
                class="btn-tap lmod-chip is-sm ${on ? 'is-active' : ''}"
                style="${on ? `--chip-col:${fac.col};` : ''}">
                <span class="w-2 h-2 rounded-full shrink-0" style="background:${on ? '#FFFFFF' : fac.col};"></span>
                <span>${esc(fac.label)}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  })() : '';

  const splendorGemHtml = (game.id === 'splendor_duel' || game.extraType === 'splendor') && /color/i.test(String(activeWm || '')) && typeof SPLENDOR_DUEL_GEM_COLORS !== 'undefined' ? `
    <div class="lmod-block pt-1.5">
      <span class="lmod-lbl">Gema de la obra maestra <span class="opacity-60 font-normal normal-case">(opcional)</span></span>
      <div class="flex flex-wrap gap-1.5">
        ${SPLENDOR_DUEL_GEM_COLORS.map((gm) => {
          const on = draft.splendorGemColor === gm.id;
          return `
            <button type="button" data-action="set-splendor-gem" data-val="${esc(gm.id)}"
              class="btn-tap lmod-chip is-sm ${on ? 'is-active' : ''}"
              style="${on ? `--chip-col:${gm.col};` : ''}">
              <span class="w-2 h-2 rounded-full shrink-0" style="background:${on ? '#FFFFFF' : gm.col};"></span>
              <span>${esc(gm.label)}</span>
            </button>
          `;
        }).join('')}
      </div>
    </div>
  ` : '';

  if (canUseSeg) {
    return `
      <div class="lmod-block">
        <span class="lmod-lbl">${esc(heading)}</span>
        <div class="lmod-seg" style="--seg-n:${game.winModes.length};">
          ${game.winModes.map((opt) => {
            const active = activeWm === opt;
            return `
              <button type="button" data-action="set-win-mode" data-val="${esc(opt)}"
                class="btn-tap lmod-seg-btn ${active ? 'is-active' : ''}"
                style="${active ? `--seg-col:${game.color};` : ''}">
                ${esc(opt)}
              </button>
            `;
          }).join('')}
        </div>
      </div>
      ${splendorGemHtml}
      ${claimFactionsHtml}
    `;
  }

  return `
    <div class="lmod-block">
      <span class="lmod-lbl">${esc(heading)}</span>
      <div class="flex flex-wrap gap-1.5">
        ${game.winModes.map((opt) => {
          const active = activeWm === opt;
          return `
            <button type="button" data-action="set-win-mode" data-val="${esc(opt)}"
              class="btn-tap lmod-chip is-sm ${active ? 'is-active' : ''}"
              style="${active ? `--chip-col:${game.color};` : ''}">
              ${esc(opt)}
            </button>
          `;
        }).join('')}
        ${game.allowCustomWinMode ? `
          <button type="button" data-action="set-win-mode" data-val="__custom__"
            class="btn-tap lmod-chip is-sm ${isCustom ? 'is-active' : ''}"
            style="${isCustom ? `--chip-col:${game.color};` : 'border-style:dashed;'}">
            + Otra
          </button>
        ` : ''}
      </div>
      ${isCustom ? `
        <div class="pt-1">
          <input id="draft-custom-win-mode" type="text" maxlength="36" value="${esc(draft.customWinMode || '')}"
            placeholder="Ej. 50 puntos, 6 órganos, 4 sets..."
            class="w-full h-9 input-pro rounded-xl px-3 text-xs font-semibold text-ink dark:text-white outline-none" />
        </div>
      ` : ''}
    </div>
    ${splendorGemHtml}
    ${claimFactionsHtml}
  `;
}

function renderCoopResultToggleHtml({ winLabel = '✓ Superado', lossLabel = '✕ Derrota' } = {}) {
  return `
    <div class="lmod-block">
      <span class="lmod-lbl">Resultado</span>
      <div class="lmod-seg is-result" style="--seg-n:2;">
        <button type="button" data-action="set-draft-bool" data-field="coopWon" data-val="true"
          class="btn-tap lmod-seg-btn ${draft.coopWon ? 'is-active' : ''}" style="--seg-col:#1D7A56;">
          ${winLabel}
        </button>
        <button type="button" data-action="set-draft-bool" data-field="coopWon" data-val="false"
          class="btn-tap lmod-seg-btn ${!draft.coopWon ? 'is-active' : ''}" style="--seg-col:#D04E36;">
          ${lossLabel}
        </button>
      </div>
    </div>
  `;
}

function renderGameExtrasHtml(game) {
  const blocks = [];

  if (game.extraType === 'harmonies') {
    const pmHtml = renderPlayModeInlineHtml(game);
    if (pmHtml) blocks.push(pmHtml);
    blocks.push(`
      <div class="lmod-row-2">
        <div class="lmod-block">
          <span class="lmod-lbl">Tablero</span>
          <div class="lmod-seg" style="--seg-n:2;">
            <button type="button" data-action="set-draft-field" data-field="harmoniesSide" data-val="A"
              class="btn-tap lmod-seg-btn ${draft.harmoniesSide === 'A' ? 'is-active' : ''}" style="--seg-col:#2B7A9B;">
              Cara A · Río
            </button>
            <button type="button" data-action="set-draft-field" data-field="harmoniesSide" data-val="B"
              class="btn-tap lmod-seg-btn ${draft.harmoniesSide === 'B' ? 'is-active' : ''}" style="--seg-col:#D9911E;">
              Cara B · Islas
            </button>
          </div>
        </div>
        <button type="button" data-action="toggle-draft-bool" data-field="harmoniesSpirit"
          class="btn-tap lmod-chip ${draft.harmoniesSpirit ? 'is-active' : ''}" style="--chip-col:#6D5A99;">
          ${draft.harmoniesSpirit ? '✓ Espíritu' : '+ Espíritu'}
        </button>
      </div>
    `);
  } else if (game.extraType === 'tfm') {
    const pmHtml = renderPlayModeInlineHtml(game);
    if (pmHtml) blocks.push(pmHtml);
    const maps = ['Tharsis', 'Hellas', 'Elysium'];
    blocks.push(`
      <div class="lmod-row-2">
        <div class="lmod-block">
          <span class="lmod-lbl">Mapa</span>
          <div class="lmod-seg" style="--seg-n:3;">
            ${maps.map((m) => `
              <button type="button" data-action="set-draft-field" data-field="tfmMap" data-val="${m}"
                class="btn-tap lmod-seg-btn ${draft.tfmMap === m ? 'is-active' : ''}" style="--seg-col:#C84B31;">
                ${m}
              </button>
            `).join('')}
          </div>
        </div>
        <div class="lmod-block">
          <span class="lmod-lbl">Gen.</span>
          <div class="lmod-stepper">
            <button type="button" data-action="step-tfm-gen" data-delta="-1" class="btn-tap lmod-step-btn">−</button>
            <span class="lmod-step-val font-mono-num">G${draft.tfmGenerations}</span>
            <button type="button" data-action="step-tfm-gen" data-delta="1" class="btn-tap lmod-step-btn">+</button>
          </div>
        </div>
      </div>
    `);
  } else if (game.extraType === 'sky_team') {
    const skyColors = { Verde: '#16A34A', Amarillo: '#D97706', Rojo: '#DC2626', Negro: '#334155' };
    const activeDiff = getEffectivePlayMode(game) || 'Verde';
    const airportsCatalog = (typeof SKY_TEAM_AIRPORTS !== 'undefined' && SKY_TEAM_AIRPORTS[activeDiff]) ? SKY_TEAM_AIRPORTS[activeDiff] : [];
    const selectedAir = String(draft.skyAirport || '');
    const incList = typeof SKY_TEAM_INCIDENTS !== 'undefined' ? SKY_TEAM_INCIDENTS : ['Inclinación', 'Colisión', 'Tren', 'Flaps', 'Frenos', 'Pista'];
    const incidents = (Array.isArray(draft.skyIncidents) ? draft.skyIncidents : []).filter((s) => incList.includes(s));

    blocks.push(`
      <div class="lmod-block">
        <span class="lmod-lbl">Dificultad de pista</span>
        <div class="lmod-seg" style="--seg-n:4;">
          ${['Verde', 'Amarillo', 'Rojo', 'Negro'].map((lvl) => `
            <button type="button" data-action="set-play-mode" data-val="${lvl}"
              class="btn-tap lmod-seg-btn ${activeDiff === lvl ? 'is-active' : ''}"
              style="${activeDiff === lvl ? `--seg-col:${skyColors[lvl]};` : ''}">
              ${lvl}
            </button>
          `).join('')}
        </div>
      </div>
    `);

    blocks.push(`
      <div class="lmod-block">
        <span class="lmod-lbl"><span>Aeropuerto</span><span class="opacity-65 font-semibold normal-case tracking-normal">Opcional</span></span>
        <div class="lmod-select-wrap">
          <span class="lmod-select-ico" aria-hidden="true">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>
          </span>
          <select id="draft-sky-airport" class="lmod-select" aria-label="Aeropuerto">
            <option value="" ${!selectedAir ? 'selected' : ''}>Sin especificar (${esc(activeDiff)})</option>
            ${airportsCatalog.map((ap) => `<option value="${esc(ap)}" ${selectedAir === ap ? 'selected' : ''}>${esc(ap)}</option>`).join('')}
            <option value="Otro aeropuerto" ${selectedAir === 'Otro aeropuerto' ? 'selected' : ''}>Otro / Expansión</option>
          </select>
          <span class="lmod-select-chev" aria-hidden="true">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </span>
        </div>
      </div>
    `);

    blocks.push(renderCoopResultToggleHtml({ winLabel: `${LMOD_SVG_PILOT_MD}<span>Aterrizaje</span>`, lossLabel: `${LMOD_SVG_INCIDENT}<span>Incidente</span>` }));

    if (!draft.coopWon) {
      blocks.push(`
        <div class="lmod-block">
          <span class="lmod-lbl"><span>Sistemas fallidos</span><span class="opacity-65 font-semibold normal-case tracking-normal">${incidents.length > 0 ? `${incidents.length} marcados` : 'Puedes marcar varios'}</span></span>
          <div class="lmod-incident-grid">
            ${incList.map((inc) => {
              const isOn = incidents.includes(inc);
              return `
                <button type="button" data-action="toggle-sky-incident" data-val="${esc(inc)}"
                  class="btn-tap lmod-inc-btn ${isOn ? 'is-on' : ''}">
                  <span>${isOn ? '✕' : '·'}</span>
                  <span>${esc(inc)}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `);
    }
  } else if (game.extraType === 'pandemic') {
    const activeDiff = getEffectivePlayMode(game) || '4 Epidemias';
    const outbreaksVal = draft.pandemicOutbreaks !== null && draft.pandemicOutbreaks !== undefined && draft.pandemicOutbreaks !== '' ? Math.min(7, Math.max(0, Number(draft.pandemicOutbreaks))) : null;
    const curedCols = (Array.isArray(draft.pandemicCuredColors) ? draft.pandemicCuredColors : []).slice(0, 3);
    const rawEradCols = Array.isArray(draft.pandemicEradicatedColors) ? draft.pandemicEradicatedColors : [];
    const eradCols = draft.coopWon ? rawEradCols : rawEradCols.filter((c) => curedCols.includes(c));
    const reason = String(draft.coopLossReason || '');
    const diseases = typeof PANDEMIC_DISEASES !== 'undefined' ? PANDEMIC_DISEASES : [
      { id: 'blue', label: 'Azul', col: '#2563EB' },
      { id: 'yellow', label: 'Amarilla', col: '#D97706' },
      { id: 'black', label: 'Negra', col: '#334155' },
      { id: 'red', label: 'Roja', col: '#DC2626' },
    ];

    blocks.push(`
      <div class="${draft.coopWon ? 'lmod-row-2' : 'lmod-block'}">
        <div class="lmod-block">
          <span class="lmod-lbl">Epidemias</span>
          <div class="lmod-seg" style="--seg-n:3;">
            ${[
              { val: '4 Epidemias', short: '4' },
              { val: '5 Epidemias', short: '5' },
              { val: '6 Epidemias', short: '6' },
            ].map((ep) => `
              <button type="button" data-action="set-play-mode" data-val="${ep.val}"
                class="btn-tap lmod-seg-btn font-mono-num ${activeDiff === ep.val ? 'is-active' : ''}" style="--seg-col:#0369A1;">
                ${ep.short}
              </button>
            `).join('')}
          </div>
        </div>
        ${draft.coopWon ? `
          <div class="lmod-block">
            <span class="lmod-lbl">Brotes (0–7)</span>
            <div class="lmod-stepper">
              <button type="button" data-action="step-coop-opt" data-field="pandemicOutbreaks" data-delta="-1" data-start="0" data-max="7" class="btn-tap lmod-step-btn">−</button>
              <span class="lmod-step-val font-mono-num">${outbreaksVal !== null ? outbreaksVal : '—'}</span>
              <button type="button" data-action="step-coop-opt" data-field="pandemicOutbreaks" data-delta="1" data-start="0" data-max="7" class="btn-tap lmod-step-btn">+</button>
            </div>
          </div>
        ` : ''}
      </div>
    `);

    blocks.push(renderCoopResultToggleHtml());

    const reachedMaxDefeatCures = !draft.coopWon && curedCols.length >= 3;
    const vialsRightMeta = draft.coopWon
      ? (eradCols.length > 0 ? `4/4 · ${eradCols.length} errad.` : '4/4 · toca para erradicar')
      : `${curedCols.length}/4${eradCols.length > 0 ? ` · ${eradCols.length} errad.` : ''} · máx. 3`;

    blocks.push(`
      <div class="lmod-block">
        <span class="lmod-lbl">
          <span>${draft.coopWon ? 'Curas y erradicadas' : 'Curas y erradicadas'}</span>
          <span class="font-mono-num">${vialsRightMeta}</span>
        </span>
        <div class="lmod-vial-grid">
          ${diseases.map((d) => {
            const isErad = eradCols.includes(d.id);
            const isCured = draft.coopWon || curedCols.includes(d.id);
            const isLocked = !draft.coopWon && !isCured && reachedMaxDefeatCures;
            const stCls = isErad ? 'is-eradicated' : (isCured ? 'is-on' : (isLocked ? 'is-locked' : ''));
            const dotGlyph = isErad ? LMOD_SVG_ERAD : (isCured ? '✓' : '');
            const titleTxt = isErad ? `${d.label}: Erradicada` : (isCured ? `${d.label}: Curada` : `${d.label}: Sin cura`);
            return `
              <button type="button" data-action="toggle-pandemic-cure" data-val="${d.id}"
                class="btn-tap lmod-vial-btn ${stCls}" style="--v-col:${d.col};" title="${esc(titleTxt)}">
                <span class="lmod-vial-dot">${dotGlyph}</span>
                <span class="truncate">${d.label}</span>
              </button>
            `;
          }).join('')}
        </div>
        ${!draft.coopWon ? `<div class="text-[9.5px] font-semibold text-inkMuted/75 dark:text-white/40 px-0.5">1 toque: ✓ curada · 2 toques: ⊘ erradicada</div>` : ''}
      </div>
    `);

    if (!draft.coopWon) {
      blocks.push(`
        <div class="lmod-block">
          <span class="lmod-lbl">Causa de caída <span class="opacity-65 font-semibold normal-case tracking-normal">Opcional</span></span>
          <div class="lmod-seg" style="--seg-n:3;">
            ${['8 Brotes', 'Sin cubos', 'Sin mazo'].map((rs) => `
              <button type="button" data-action="toggle-coop-opt" data-field="coopLossReason" data-val="${esc(rs)}"
                class="btn-tap lmod-seg-btn ${reason === rs ? 'is-active' : ''}" style="--seg-col:#D04E36;">
                ${esc(rs)}
              </button>
            `).join('')}
          </div>
        </div>
      `);
    }
  } else if (game.extraType === 'the_crew') {
    const mFrom = Math.max(1, Math.min(50, Number(draft.crewMissionFrom) || 1));
    const mTo = Math.max(mFrom, Math.min(50, Number(draft.crewMissionTo) || mFrom));
    const fails = Math.max(0, Number(draft.crewFails) || 0);
    const spanCount = mTo - mFrom + 1;
    const isJarvis = (draft.players || []).length === 2;
    const crewStats = typeof getTheCrewRangeStats === 'function'
      ? getTheCrewRangeStats(mFrom, mTo, Boolean(draft.coopWon))
      : { clearedMissions: draft.coopWon ? spanCount : Math.max(0, spanCount - 1), tasks: 0, challenges: 0, rangeTasks: 0, rangeChallenges: 0 };
    const showTasks = draft.coopWon ? crewStats.tasks : (crewStats.clearedMissions > 0 ? crewStats.tasks : crewStats.rangeTasks);
    const showChals = draft.coopWon ? crewStats.challenges : (crewStats.clearedMissions > 0 ? crewStats.challenges : crewStats.rangeChallenges);
    const crewMetaPrefix = !draft.coopWon
      ? (crewStats.clearedMissions > 0 ? `Superadas (M${mFrom}–M${mTo - 1}):` : `M${mTo} (sin superar):`)
      : '';

    blocks.push(`
      <div class="lmod-block">
        <span class="lmod-lbl">
          <span>Misiones (1–50)${isJarvis ? ' · Modo Jarvis (2p)' : ''}</span>
          ${spanCount > 1 ? `<span class="lmod-span-badge font-mono-num">${spanCount} misiones</span>` : ''}
        </span>
        <div class="lmod-range-line">
          <div class="lmod-stepper">
            <button type="button" data-action="step-crew-from" data-delta="-1" class="btn-tap lmod-step-btn">−</button>
            <span class="lmod-step-val font-mono-num">M${mFrom}</span>
            <button type="button" data-action="step-crew-from" data-delta="1" class="btn-tap lmod-step-btn">+</button>
          </div>
          <span class="lmod-range-arrow font-mono-num">→</span>
          <div class="lmod-stepper">
            <button type="button" data-action="step-crew-to" data-delta="-1" class="btn-tap lmod-step-btn">−</button>
            <span class="lmod-step-val font-mono-num">M${mTo}</span>
            <button type="button" data-action="step-crew-to" data-delta="1" class="btn-tap lmod-step-btn">+</button>
          </div>
        </div>
        ${(showTasks > 0 || showChals > 0) ? `
          <div class="lmod-crew-meta">
            ${crewMetaPrefix ? `<span class="opacity-75">${crewMetaPrefix}</span>` : ''}
            ${showTasks > 0 ? `<span class="lmod-crew-pill is-task font-mono-num">${showTasks} ${showTasks === 1 ? 'tarea' : 'tareas'}</span>` : ''}
            ${showChals > 0 ? `<span class="lmod-crew-pill is-chal font-mono-num">${showChals} ${showChals === 1 ? 'reto especial' : 'retos especiales'}</span>` : ''}
          </div>
        ` : ''}
      </div>
    `);

    blocks.push(renderCoopResultToggleHtml());

    blocks.push(`
      <div class="lmod-row-2">
        <div class="lmod-block">
          <span class="lmod-lbl">Fallos en sesión</span>
          <div class="lmod-stepper">
            <button type="button" data-action="step-crew-fails" data-delta="-1" class="btn-tap lmod-step-btn">−</button>
            <span class="lmod-step-val font-mono-num" style="min-width:62px;">${fails > 0 ? `${fails} ${fails === 1 ? 'fallo' : 'fallos'}` : '0 fallos'}</span>
            <button type="button" data-action="step-crew-fails" data-delta="1" class="btn-tap lmod-step-btn">+</button>
          </div>
        </div>
        <button type="button" data-action="toggle-draft-bool" data-field="crewDistress"
          class="btn-tap lmod-chip ${draft.crewDistress ? 'is-active' : ''}" style="--chip-col:#1E3A8A;">
          ${draft.crewDistress ? '✓ Señal socorro' : '+ Señal socorro'}
        </button>
      </div>
    `);
  } else if (game.extraType === 'take_time') {
    const fIdx = takeTimeToLinearIdx(draft.takeTimeFromChapter || draft.takeTimeChapter || 1, draft.takeTimeFromClock || draft.takeTimeClock || 1);
    const tIdx = Math.max(fIdx, takeTimeToLinearIdx(draft.takeTimeChapter || 1, draft.takeTimeClock || 1));
    const fromTT = linearIdxToTakeTime(fIdx);
    const toTT = linearIdxToTakeTime(tIdx);
    const spanClocks = tIdx - fIdx + 1;
    const failsMap = (draft.takeTimeClockFails && typeof draft.takeTimeClockFails === 'object') ? draft.takeTimeClockFails : {};
    const reason = String(draft.coopLossReason || '');

    const buildClockOptGroups = (selectedIdx) => Array.from({ length: 10 }, (_, k) => {
      const chNum = k + 1;
      const rom = (typeof TAKE_TIME_CHAPTERS !== 'undefined' && TAKE_TIME_CHAPTERS[k]?.roman) || String(chNum);
      return `
        <optgroup label="Capítulo ${chNum} (Sobre ${rom})">
          ${[1, 2, 3, 4].map((r) => {
            const idx = k * 4 + (r - 1);
            return `<option value="${idx}" ${idx === selectedIdx ? 'selected' : ''}>Capítulo ${chNum} · Reloj ${r}</option>`;
          }).join('')}
        </optgroup>
      `;
    }).join('');

    let totalSessionFails = 0;
    let retriedClockCount = 0;
    const byChapter = new Map();
    for (let i = fIdx; i <= tIdx; i++) {
      const isStuckLast = !draft.coopWon && i === tIdx;
      const rawF = Math.max(0, Number(failsMap[i]) || 0);
      const effF = isStuckLast ? Math.max(1, rawF) : rawF;
      totalSessionFails += effF;
      if (effF > 0) retriedClockCount += 1;
      if (i < fIdx + 16) {
        const tt = linearIdxToTakeTime(i);
        if (!byChapter.has(tt.chapter)) byChapter.set(tt.chapter, []);
        byChapter.get(tt.chapter).push({ idx: i, chapter: tt.chapter, clock: tt.clock, effF, isStuckLast });
      }
    }

    blocks.push(`
      <div class="lmod-block">
        <span class="lmod-lbl">
          <span>Tramo de campaña</span>
          ${spanClocks > 1 ? `<span class="lmod-span-badge font-mono-num">${spanClocks} relojes</span>` : `<span class="opacity-65 font-semibold normal-case tracking-normal">Cap. 1–10</span>`}
        </span>
        <div class="lmod-range-line">
          <div class="lmod-stepper">
            <button type="button" data-action="step-taketime-from" data-delta="-1" class="btn-tap lmod-step-btn" aria-label="Reloj inicial anterior">−</button>
            <span class="relative inline-flex items-center justify-center lmod-step-val font-mono-num" style="min-width:62px;">
              <span>Cap.${fromTT.chapter} R${fromTT.clock}</span>
              <svg class="w-2.5 h-2.5 ml-0.5 opacity-50 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="m6 9 6 6 6-6"/></svg>
              <select data-taketime-select="from" class="lmod-tag-select" aria-label="Elegir reloj inicial">${buildClockOptGroups(fIdx)}</select>
            </span>
            <button type="button" data-action="step-taketime-from" data-delta="1" class="btn-tap lmod-step-btn" aria-label="Reloj inicial siguiente">+</button>
          </div>
          <span class="lmod-range-arrow font-mono-num">→</span>
          <div class="lmod-stepper">
            <button type="button" data-action="step-taketime-to" data-delta="-1" class="btn-tap lmod-step-btn" aria-label="Reloj final anterior">−</button>
            <span class="relative inline-flex items-center justify-center lmod-step-val font-mono-num" style="min-width:62px;">
              <span>Cap.${toTT.chapter} R${toTT.clock}</span>
              <svg class="w-2.5 h-2.5 ml-0.5 opacity-50 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="m6 9 6 6 6-6"/></svg>
              <select data-taketime-select="to" class="lmod-tag-select" aria-label="Elegir reloj final">${buildClockOptGroups(tIdx)}</select>
            </span>
            <button type="button" data-action="step-taketime-to" data-delta="1" class="btn-tap lmod-step-btn" aria-label="Reloj final siguiente">+</button>
          </div>
        </div>
      </div>
    `);

    const winTxt = spanClocks > 1 ? '✓ Tramo superado' : '✓ Superado';
    const lossTxt = spanClocks === 1
      ? '✕ Atascados'
      : (fromTT.chapter === toTT.chapter ? `✕ Parados · R${toTT.clock}` : `✕ Parados · ${toTT.chapter}.${toTT.clock}`);
    blocks.push(renderCoopResultToggleHtml({ winLabel: winTxt, lossLabel: lossTxt }));

    if (spanClocks === 1) {
      const fSingle = totalSessionFails;
      blocks.push(`
        <div class="lmod-row-2">
          <div class="lmod-block">
            <span class="lmod-lbl">Fallos en este reloj</span>
            <div class="lmod-stepper">
              <button type="button" data-action="step-taketime-single-fail" data-idx="${tIdx}" data-delta="-1" class="btn-tap lmod-step-btn">−</button>
              <span class="lmod-step-val font-mono-num" style="min-width:64px;">${fSingle > 0 ? `${fSingle} ${fSingle === 1 ? 'fallo' : 'fallos'}` : '0 fallos'}</span>
              <button type="button" data-action="step-taketime-single-fail" data-idx="${tIdx}" data-delta="1" class="btn-tap lmod-step-btn">+</button>
            </div>
          </div>
          <button type="button" data-action="open-taketime-atlas" data-clock-idx="${tIdx}"
            class="btn-tap lmod-chip" style="min-height:38px;">
            ${gameIconSvg('clock', 'w-3.5 h-3.5 shrink-0 opacity-75')}
            <span>10 Sobres →</span>
          </button>
        </div>
      `);
    } else {
      const isDrawerOpen = Boolean(uiState.ttFailsExpanded);
      const failsBtnLbl = totalSessionFails > 0
        ? `${totalSessionFails} ${totalSessionFails === 1 ? 'fallo' : 'fallos'} (${retriedClockCount} rel.)`
        : 'Anotar fallos (0)';
      const groupedRowsHtml = isDrawerOpen ? Array.from(byChapter.entries()).map(([chNum, items]) => `
        <div class="tt-ch-group-row">
          <span class="tt-ch-tag font-mono-num">Cap. ${chNum}</span>
          <div class="grid grid-cols-4 gap-1.5 flex-1">
            ${items.map((it) => {
              const stCls = it.isStuckLast ? 'is-stuck' : (it.effF > 0 ? 'is-retry' : 'is-clean');
              const subTxt = it.isStuckLast
                ? `✕ ${it.effF >= 4 ? '4+' : it.effF}f`
                : (it.effF > 0 ? `↻ ${it.effF >= 4 ? '4+' : it.effF}f` : '1.º');
              return `
                <button type="button" data-action="cycle-taketime-clock-fail" data-idx="${it.idx}"
                  class="btn-tap tt-reg-pill font-mono-num ${stCls}"
                  title="Toca para anotar fallos en Cap. ${chNum}, Reloj ${it.clock}">
                  <span class="tt-reg-code">R${it.clock}</span>
                  <span class="tt-reg-st">${subTxt}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `).join('') : '';

      blocks.push(`
        <div class="lmod-block">
          <div class="lmod-row-2">
            <button type="button" data-action="toggle-taketime-fails-drawer"
              class="btn-tap lmod-chip ${totalSessionFails > 0 ? 'is-active' : ''}"
              style="${totalSessionFails > 0 ? `--chip-col:${!draft.coopWon ? '#D04E36' : '#B45309'};` : ''}">
              <span class="truncate">${failsBtnLbl}</span>
              <svg class="w-3 h-3 opacity-70 shrink-0 transition-transform" style="transform:rotate(${isDrawerOpen ? '180deg' : '0deg'});" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="m6 9 6 6 6-6"/></svg>
            </button>
            <button type="button" data-action="open-taketime-atlas" data-clock-idx="${tIdx}"
              class="btn-tap lmod-chip">
              ${gameIconSvg('clock', 'w-3.5 h-3.5 shrink-0 opacity-75')}
              <span>10 Sobres →</span>
            </button>
          </div>
          ${isDrawerOpen ? `
            <div class="tt-fails-drawer space-y-1.5 anim-in">
              <div class="font-mono-num text-[9.5px] font-bold text-inkMuted dark:text-white/50 flex items-center justify-between">
                <span>Toca un reloj para sumar fallos</span>
                <span>${totalSessionFails > 0 ? `${totalSessionFails} total` : 'Limpio'}</span>
              </div>
              ${groupedRowsHtml}
              ${spanClocks > 16 ? `<div class="text-[10px] text-inkMuted dark:text-white/50 font-mono-num pt-0.5">Mostrando los primeros 16 relojes del tramo</div>` : ''}
            </div>
          ` : ''}
        </div>
      `);
    }

    if (!draft.coopWon) {
      blocks.push(`
        <div class="lmod-block">
          <span class="lmod-lbl">Motivo del bloqueo en Cap. ${toTT.chapter} (R${toTT.clock}) <span class="opacity-65 font-semibold normal-case tracking-normal">Opcional</span></span>
          <div class="lmod-seg" style="--seg-n:4;">
            ${['Orden', 'Tope 24', 'Sol/Luna', 'Regla'].map((rs) => `
              <button type="button" data-action="toggle-coop-opt" data-field="coopLossReason" data-val="${esc(rs)}"
                class="btn-tap lmod-seg-btn ${reason === rs ? 'is-active' : ''}" style="--seg-col:#D04E36;">
                ${esc(rs)}
              </button>
            `).join('')}
          </div>
        </div>
      `);
    }
  } else if (game.extraType === 'themind') {
    const targetLvl = getTheMindTargetLevel(draft.players?.length || 2);
    const lives = draft.coopLivesLeft !== null && draft.coopLivesLeft !== undefined && draft.coopLivesLeft !== '' ? Number(draft.coopLivesLeft) : null;
    const shur = draft.coopShurikensLeft !== null && draft.coopShurikensLeft !== undefined && draft.coopShurikensLeft !== '' ? Number(draft.coopShurikensLeft) : null;

    blocks.push(`
      <div class="lmod-row-2">
        <div class="lmod-block">
          <span class="lmod-lbl">Nivel alcanzado</span>
          <div class="lmod-stepper">
            <button type="button" data-action="step-coop-level" data-delta="-1" class="btn-tap lmod-step-btn">−</button>
            <span class="lmod-step-val font-mono-num" style="min-width:62px;">Nv.${draft.coopLevel}/${targetLvl}</span>
            <button type="button" data-action="step-coop-level" data-delta="1" class="btn-tap lmod-step-btn">+</button>
          </div>
        </div>
        <button type="button" data-action="toggle-draft-bool" data-field="mindBlindMode"
          class="btn-tap lmod-chip ${draft.mindBlindMode ? 'is-active' : ''}" style="--chip-col:#0F766E;">
          ${draft.mindBlindMode ? '✓ A ciegas' : '+ A ciegas'}
        </button>
      </div>
    `);

    blocks.push(renderCoopResultToggleHtml());

    blocks.push(`
      <div class="${draft.coopWon ? 'lmod-row-eq' : 'lmod-block'}">
        ${draft.coopWon ? `
          <div class="lmod-block">
            <span class="lmod-lbl">Vidas sobrantes</span>
            <div class="lmod-stepper w-full justify-between">
              <button type="button" data-action="step-coop-opt" data-field="coopLivesLeft" data-delta="-1" data-max="5" class="btn-tap lmod-step-btn">−</button>
              <span class="lmod-step-val font-mono-num ${lives !== null ? 'lmod-txt-rose' : ''}">♥ ${lives !== null ? lives : '—'}</span>
              <button type="button" data-action="step-coop-opt" data-field="coopLivesLeft" data-delta="1" data-max="5" class="btn-tap lmod-step-btn">+</button>
            </div>
          </div>
        ` : ''}
        <div class="lmod-block">
          <span class="lmod-lbl">Shurikens sobrantes</span>
          <div class="lmod-stepper ${draft.coopWon ? 'w-full justify-between' : ''}">
            <button type="button" data-action="step-coop-opt" data-field="coopShurikensLeft" data-delta="-1" data-max="3" class="btn-tap lmod-step-btn">−</button>
            <span class="lmod-step-val font-mono-num ${shur !== null ? 'lmod-txt-teal' : ''}">✦ ${shur !== null ? shur : '—'}</span>
            <button type="button" data-action="step-coop-opt" data-field="coopShurikensLeft" data-delta="1" data-max="3" class="btn-tap lmod-step-btn">+</button>
          </div>
        </div>
      </div>
    `);
  } else if (getEffectiveScoringType(game) === 'coop') {
    const pmHtml = renderPlayModeInlineHtml(game);
    if (pmHtml) blocks.push(pmHtml);
    blocks.push(renderCoopResultToggleHtml());
  } else if (Array.isArray(game.playModes) && game.playModes.length > 0) {
    const pmHtml = renderPlayModeInlineHtml(game);
    if (pmHtml) blocks.push(pmHtml);
  }

  const winHtml = renderWinModeInlineHtml(game);
  if (winHtml) blocks.push(winHtml);

  if (blocks.length === 0) return '';
  return `<div class="lmod-panel">${blocks.join('')}</div>`;
}

function getLastTablePlayersForGame(gameId) {
  const byGame = matchHistory.find((m) => m.gameId === gameId && Array.isArray(m.players) && m.players.length > 0);
  const src = byGame || matchHistory.find((m) => Array.isArray(m.players) && m.players.length > 0);
  if (!src) return { names: [], fromSameGame: false };
  const names = [...new Set(src.players.map((p) => String(p.name || '').trim()).filter(Boolean))];
  return { names, fromSameGame: Boolean(byGame) };
}

function buildCompactGamePillsHtml(visibleGames, activeGame, playCountsByGame, activeShelfProf) {
  if (visibleGames.length === 0) {
    return `<div class="py-1.5 text-xs text-inkMuted dark:text-white/55">No hay juegos en esta vista.</div>`;
  }
  return visibleGames.map((g) => {
    const active = g.id === activeGame.id;
    const isFav = isGameFavoriteFor(g, activeShelfProf.key);
    const pCount = playCountsByGame[g.id] || 0;
    return `
      <button type="button" data-action="select-game" data-game-id="${esc(g.id)}" ${active ? 'data-active-game-pill="true"' : ''}
        class="btn-tap log-game-pill shrink-0 ${active ? 'is-active' : ''}"
        style="${active ? `background:${g.color}; border-color:${g.color};` : `--pill-col:${g.color};`}">
        <span class="log-game-pill-ico" style="${active ? 'background:rgba(255,255,255,0.20); color:#FFFFFF;' : `background:${g.color}16; color:${g.color};`}">
          ${gameIconSvg(g.icon, 'w-3.5 h-3.5')}
        </span>
        <span class="log-game-pill-name">${esc(getCompactGameName(g))}</span>
        ${isFav ? `<span class="star-glyph text-[10px] leading-none ${active ? 'text-amber-200' : 'text-amber-500'}" aria-hidden="true">★</span>` : ''}
        ${pCount > 0 ? `<span class="log-game-pill-cnt font-mono-num">${pCount}</span>` : ''}
      </button>
    `;
  }).join('');
}

function formatCompactTelemetryDate(iso) {
  if (!iso || iso === todayISO()) return 'Hoy';
  const norm = normalizeDateToISO(iso);
  const m = norm.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) {
    const d = Number(m[3]);
    const mo = Number(m[2]) - 1;
    if (mo >= 0 && mo < 12) return `${d} ${MONTHS_SHORT_ES[mo]}`;
  }
  return formatDisplayDate(iso);
}

function renderLogTab() {
  ensureLogModularUiStyles();
  const container = document.getElementById('view-log');
  const prevCarouselEl = document.getElementById('log-game-carousel');
  const prevCarouselScrollLeft = prevCarouselEl ? prevCarouselEl.scrollLeft : 0;
  const game = getGameById(draft.gameId);
  syncAutoWinners();

  const activeShelfProf = getActiveShelfProfile();
  const includeExtNow = typeof isFriendGamesIncludedNow === 'function' && isFriendGamesIncludedNow();
  const logPoolGames = includeExtNow ? games : (typeof getOwnedGames === 'function' ? getOwnedGames() : games);
  const favCount = logPoolGames.filter((g) => isGameFavoriteFor(g, activeShelfProf.key)).length;
  if (uiState.logGameMode === 'favorites' && favCount === 0) {
    uiState.logGameMode = 'recent';
  }
  const effectiveStripMode = uiState.logGameMode === 'favorites' ? 'favorites' : 'recent';
  const { list: stripList, playCountsByGame } = getLogOrderedGames(effectiveStripMode, '');

  // Asegura que el juego activo siempre sea visible en la tira (incluso si se eligió desde Todos)
  let visibleGames = stripList;
  if (!visibleGames.some((g) => g.id === game.id)) {
    visibleGames = [game, ...visibleGames];
  }

  const gamePillsHtml = buildCompactGamePillsHtml(visibleGames, game, playCountsByGame, activeShelfProf);

  // Última mesa inteligente + Avatares rápidos compactos
  const currentNamesLower = draft.players.map((p) => p.name.trim().toLowerCase()).filter(Boolean);
  const lastTable = getLastTablePlayersForGame(game.id);
  const showLastTableBtn = lastTable.names.length > 0 && (
    lastTable.names.length !== currentNamesLower.length
    || lastTable.names.some((n) => !currentNamesLower.includes(n.toLowerCase()))
  );
  const availableChips = frequentPlayers.filter((n) => {
    const k = normName(n);
    if (!k || currentNamesLower.includes(k)) return false;
    if (typeof isProfileHidden === 'function' && isProfileHidden(k)) return false;
    if (typeof isProfileDeleted === 'function' && isProfileDeleted(k)) return false;
    return true;
  });
  const quickPlayerStripHtml = (showLastTableBtn || availableChips.length > 0) ? `
    <div class="log-quick-strip no-scrollbar">
      ${showLastTableBtn ? `
        <button type="button" data-action="apply-last-table"
          class="btn-tap log-last-table-btn shrink-0"
          title="${lastTable.fromSameGame ? `Cargar última mesa de ${esc(game.name)}: ${esc(lastTable.names.join(', '))}` : `Cargar última mesa jugada: ${esc(lastTable.names.join(', '))}`}">
          <svg class="w-3 h-3 text-amber-500 dark:text-amber-300 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z"/></svg>
          <span>Última mesa</span>
          <span class="log-last-table-avatars">
            ${lastTable.names.slice(0, 3).map((nm) => renderPlayerAvatarHtml(nm, 'w-4 h-4 text-[7.5px] ring-1 ring-white dark:ring-[#182420]')).join('')}
            ${lastTable.names.length > 3 ? `<span class="text-[9px] font-extrabold text-inkMuted dark:text-white/60 ml-0.5">+${lastTable.names.length - 3}</span>` : ''}
          </span>
        </button>
      ` : ''}
      ${availableChips.length > 0 ? `
        <div class="log-quick-avatars">
          ${availableChips.map((name) => `
            <button type="button" data-action="quick-fill-player" data-name="${esc(name)}"
              class="btn-tap log-avatar-quick-btn shrink-0" style="--chip-col:${getPlayerColor(name)};"
              title="Añadir a ${esc(name)}" aria-label="Añadir a ${esc(name)}">
              ${renderPlayerAvatarHtml(name, 'w-6 h-6 text-[9px]')}
              <span class="log-avatar-plus" aria-hidden="true">+</span>
            </button>
          `).join('')}
        </div>
      ` : ''}
    </div>
  ` : '';

  const effScoring = getEffectiveScoringType(game);
  const isPoints = effScoring === 'points';
  const isCoop = effScoring === 'coop';
  const showTfmCorp = game.extraType === 'tfm';
  const showPandemicRole = game.extraType === 'pandemic';
  const isSkyTeam = game.extraType === 'sky_team';
  const pilotIdx = Number(draft.skyPilotIdx) === 1 ? 1 : 0;
  const isLotrDuel = game.extraType === 'lotr_duel' || game.id === 'lotr_duel';
  const fellowshipIdx = Number(draft.lotrFellowshipIdx) === 1 ? 1 : 0;
  const isFlamecraft = game.id === 'flamecraft';
  const flmTokensCatalog = typeof FLAMECRAFT_DRAGON_TOKENS !== 'undefined' ? FLAMECRAFT_DRAGON_TOKENS : [];
  const pandRolesCatalog = typeof PANDEMIC_ROLES !== 'undefined' ? PANDEMIC_ROLES : [];
  const tfmCorpsCatalog = typeof TFM_CORPS !== 'undefined' ? TFM_CORPS : [];

  const playerRowsHtml = draft.players.map((pl, idx) => {
    const hasFilledName = Boolean((pl.name || '').trim());
    const plAccentCol = hasFilledName ? getPlayerColor(pl.name) : '';
    const isWinRow = Boolean(pl.winner && !isCoop);
    const isPilotSeat = isSkyTeam && idx === pilotIdx;
    const isFellowshipSeat = isLotrDuel && idx === fellowshipIdx;

    const otherTags = new Set(
      draft.players
        .map((o, j) => (j !== idx ? String(o.tag || '').trim() : ''))
        .filter(Boolean)
    );
    const validPandRole = showPandemicRole && pandRolesCatalog.includes(pl.tag) ? pl.tag : '';
    const pandRoleCol = validPandRole && typeof getPlayerTagColor === 'function' ? getPlayerTagColor(validPandRole, 'pandemic') : '';
    const validTfmCorp = showTfmCorp && tfmCorpsCatalog.includes(pl.tag) ? pl.tag : '';
    const tfmCorpCol = validTfmCorp && typeof getPlayerTagColor === 'function' ? getPlayerTagColor(validTfmCorp, 'tfm') : '';
    const uuActiveWm = game.id === 'unstable_unicorns' ? getEffectiveWinMode(game) : '';
    const showUuDeck = game.id === 'unstable_unicorns' && /mazo/i.test(String(uuActiveWm || ''));
    const showUuLetters = game.id === 'unstable_unicorns' && /letra/i.test(String(uuActiveWm || ''));
    const uuUVal = (draft.uuUnicorns && draft.uuUnicorns[idx] !== undefined && draft.uuUnicorns[idx] !== null) ? String(draft.uuUnicorns[idx]) : '';
    const uuLVal = (draft.uuLetters && draft.uuLetters[idx] !== undefined && draft.uuLetters[idx] !== null) ? String(draft.uuLetters[idx]) : '';

    return `
      <div class="log-ledger-row ${isWinRow ? 'is-winner' : ''} ${hasFilledName ? 'has-player' : ''} ${showTfmCorp ? 'is-tfm-row' : ''}"
        data-ledger-row="${idx}" style="${hasFilledName ? `--pl-accent:${plAccentCol};` : ''}">
        <div class="flex items-center gap-1.5">
          ${!isCoop ? `
            <button type="button" data-action="toggle-player-winner" data-idx="${idx}"
              title="${game.allowMultiWinner ? 'Marcar ganadores del bando (puedes elegir varios)' : 'Marcar como ganador'}"
              class="btn-tap log-win-toggle ${isWinRow ? 'is-winner' : ''}">
              <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path class="log-crown-body" d="M11.56 3.55a.5.5 0 0 1 .88 0l2.86 5.42a1 1 0 0 0 1.52.29l4.18-3.48a.5.5 0 0 1 .8.52l-2.74 9.96a1 1 0 0 1-.96.74H5.9a1 1 0 0 1-.96-.74L2.2 6.3a.5.5 0 0 1 .8-.52l4.18 3.48a1 1 0 0 0 1.52-.29Z"/>
                <path d="M5.2 20.5h13.6"/>
              </svg>
            </button>
          ` : `
            <span class="log-coop-idx font-mono-num">${idx + 1}</span>
          `}

          <input type="text" data-player-name="${idx}" value="${esc(pl.name)}" maxlength="24"
            placeholder="Jugador ${idx + 1}"
            class="log-name-input flex-1 min-w-0" />

          ${isFlamecraft && flmTokensCatalog.length ? (() => {
            const activeTok = flmTokensCatalog.find((t) => normName(t.id) === normName(pl.tag));
            return `
              <div class="lmod-role-wrap is-flm-wrap">
                <span class="lmod-role-pill is-flm ${activeTok ? 'is-tinted' : 'is-empty'}" style="${activeTok ? `--tag-col:${activeTok.col};` : ''}">
                  <span class="lmod-role-dot" style="${activeTok ? `background:${activeTok.col};` : 'background:currentColor;opacity:.35;'}" aria-hidden="true"></span>
                  <span class="truncate">${activeTok ? esc(activeTok.dragonName) : 'Ficha'}</span>
                  <svg class="w-2.5 h-2.5 shrink-0 opacity-60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
                </span>
                <select data-player-tag-select="${idx}" class="lmod-tag-select" aria-label="Color de ficha de ${esc(pl.name || `Jugador ${idx + 1}`)}">
                  <option value="" ${!activeTok ? 'selected' : ''}>Sin ficha</option>
                  ${flmTokensCatalog.map((tk) => {
                    const taken = otherTags.has(tk.id);
                    return `<option value="${esc(tk.id)}" ${activeTok && activeTok.id === tk.id ? 'selected' : ''} ${taken ? 'disabled' : ''}>${esc(tk.id)} · ${esc(tk.dragonName)}${taken ? ' (en uso)' : ''}</option>`;
                  }).join('')}
                </select>
              </div>
            `;
          })() : ''}

          ${isPoints ? `
            <input type="number" inputmode="decimal" data-player-score="${idx}" value="${esc(pl.score)}"
              placeholder="0"
              class="log-score-input tabular-nums" aria-label="Puntos de Jugador ${idx + 1}" />
          ` : ''}

          ${(showUuDeck || showUuLetters) ? `
            <div class="log-uu-inline">
              <label class="log-uu-cell" title="Unicornios en el establo">
                <input type="number" inputmode="numeric" min="0" max="20" data-uu-unicorns="${idx}" value="${esc(uuUVal)}" placeholder="—" class="tabular-nums" aria-label="Unicornios de Jugador ${idx + 1}" />
                <span class="font-mono-num">u.</span>
              </label>
              ${showUuLetters ? `
                <label class="log-uu-cell is-let" title="Total de letras de los nombres de sus unicornios">
                  <input type="number" inputmode="numeric" min="0" max="999" data-uu-letters="${idx}" value="${esc(uuLVal)}" placeholder="—" class="tabular-nums" aria-label="Letras de Jugador ${idx + 1}" />
                  <span class="font-mono-num">let.</span>
                </label>
              ` : ''}
            </div>
          ` : ''}

          ${isSkyTeam && idx < 2 ? `
            <button type="button" data-action="swap-sky-roles"
              class="btn-tap lmod-role-pill ${isPilotSeat ? 'is-pilot' : 'is-copilot'}"
              title="Toca para intercambiar Piloto y Copiloto">
              ${isPilotSeat ? LMOD_SVG_PILOT : LMOD_SVG_COPILOT}
              <span>${isPilotSeat ? 'PILOTO' : 'COPILOTO'}</span>
            </button>
          ` : ''}

          ${isLotrDuel && idx < 2 ? `
            <button type="button" data-action="swap-lotr-roles"
              class="btn-tap lmod-role-pill ${isFellowshipSeat ? 'is-fellowship' : 'is-sauron'}"
              title="Toca para intercambiar Comunidad y Sauron">
              ${isFellowshipSeat ? LMOD_SVG_FELLOWSHIP : LMOD_SVG_SAURON}
              <span>${isFellowshipSeat ? 'COMUNIDAD' : 'SAURON'}</span>
            </button>
          ` : ''}

          ${showPandemicRole ? `
            <div class="lmod-role-wrap">
              <span class="lmod-role-pill ${validPandRole ? 'is-tinted' : 'is-empty'}" style="${pandRoleCol ? `--tag-col:${pandRoleCol};` : ''}">
                ${validPandRole ? `<span class="lmod-role-dot" aria-hidden="true"></span>` : ''}
                <span class="truncate">${validPandRole ? esc(validPandRole) : '+ Rol'}</span>
                <svg class="w-2.5 h-2.5 shrink-0 opacity-65" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
              </span>
              <select data-player-tag-select="${idx}" class="lmod-tag-select" aria-label="Rol de ${esc(pl.name || `Jugador ${idx + 1}`)}">
                <option value="" ${!validPandRole ? 'selected' : ''}>Sin rol</option>
                ${pandRolesCatalog.map((role) => {
                  const taken = otherTags.has(role);
                  return `<option value="${esc(role)}" ${validPandRole === role ? 'selected' : ''} ${taken ? 'disabled' : ''}>${esc(role)}${taken ? ' (en uso)' : ''}</option>`;
                }).join('')}
              </select>
            </div>
          ` : ''}

          ${draft.players.length > 1 ? `
            <button type="button" data-action="remove-draft-player" data-idx="${idx}"
              class="btn-tap w-7 h-8 rounded-lg flex items-center justify-center text-inkMuted/55 hover:text-coralBrand shrink-0" aria-label="Quitar jugador">
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          ` : ''}
        </div>

        ${showTfmCorp ? `
          <div class="mt-0.5 pl-10">
            <div class="lmod-role-wrap is-tfm-wrap">
              <span class="lmod-role-pill is-tfm ${validTfmCorp ? 'is-tinted' : 'is-empty'}" style="${tfmCorpCol ? `--tag-col:${tfmCorpCol};` : ''}">
                ${validTfmCorp ? `<span class="lmod-role-dot" aria-hidden="true"></span>` : ''}
                <span class="truncate">${validTfmCorp ? esc(validTfmCorp) : '+ Corporación'}</span>
                <svg class="w-2.5 h-2.5 shrink-0 opacity-65" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
              </span>
              <select data-player-tag-select="${idx}" class="lmod-tag-select" aria-label="Corporación de ${esc(pl.name || `Jugador ${idx + 1}`)}">
                <option value="" ${!validTfmCorp ? 'selected' : ''}>Sin corporación</option>
                ${tfmCorpsCatalog.map((c) => {
                  const repeatable = c === 'Principiante' || c === 'Otra';
                  const taken = !repeatable && otherTags.has(c);
                  return `<option value="${esc(c)}" ${validTfmCorp === c ? 'selected' : ''} ${taken ? 'disabled' : ''}>${esc(c)}${taken ? ' (en uso)' : ''}</option>`;
                }).join('')}
              </select>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }).join('');

  const durationOpts = [15, 30, 45, 60, 90, 120];
  const elapsedMs = getTimerElapsedMs();
  const isTimerActive = matchTimer.running || elapsedMs >= 1000;
  const showTimerDrawer = Boolean(uiState.timerOpen || matchTimer.running);
  const showDurDrawer = Boolean(uiState.logDurOpen && !showTimerDrawer);
  const hasNotesText = Boolean((draft.notes || '').trim());
  const showNotesDrawer = Boolean(uiState.logNotesOpen || hasNotesText);
  const isToday = draft.date === todayISO();
  const isFavActiveGame = isGameFavoriteFor(game, activeShelfProf.key);

  const veladaBannerHtml = !draft.editingMatchId && activeVelada ? (() => {
    if (typeof ensureTournamentUiStyles === 'function') ensureTournamentUiStyles();
    const tState = typeof computeTournamentState === 'function' ? computeTournamentState(activeVelada.id) : null;
    const cfg = tState ? tState.config : activeVelada;
    const modeMeta = (typeof TOURNAMENT_MODE_META !== 'undefined' && TOURNAMENT_MODE_META[cfg.mode]) || { short: 'Copa' };
    const isUrgent = Boolean(tState && (tState.isDecider || tState.isMatchPoint));
    const pillText = tState
      ? (cfg.mode === 'grand_prix' && cfg.lineup.length > 0
          ? `GP · R${Math.min(cfg.lineup.length, tState.totalPlays + 1)}/${cfg.lineup.length}`
          : (cfg.mode === 'series'
              ? (tState.isDecider ? 'Decisiva' : (tState.isMatchPoint ? 'Match Pt' : `Serie Bo${cfg.targetWins === 3 ? 5 : 3}`))
              : (cfg.targetRounds > 0 ? `Copa · R${Math.min(cfg.targetRounds, tState.totalPlays + 1)}/${cfg.targetRounds}` : 'Copa en vivo')))
      : modeMeta.short;
    const progressPct = (() => {
      if (!tState) return 0;
      if (cfg.mode === 'grand_prix' && cfg.lineup.length > 0) return Math.min(100, Math.round((tState.totalPlays / cfg.lineup.length) * 100));
      if (cfg.mode === 'cup' && cfg.targetRounds > 0) return Math.min(100, Math.round((tState.totalPlays / cfg.targetRounds) * 100));
      if (cfg.mode === 'series' && cfg.targetWins > 0) {
        const topW = tState.standings[0]?.wins || 0;
        return Math.min(100, Math.round((topW / cfg.targetWins) * 100));
      }
      return 0;
    })();
    const showProgBar = (cfg.mode === 'grand_prix' && cfg.lineup.length > 0) || (cfg.mode === 'cup' && cfg.targetRounds > 0) || (cfg.mode === 'series' && cfg.targetWins > 0);

    const standingsStripHtml = tState && tState.standings.length > 0 && tState.compPlays > 0 ? `
      <div class="trn-live-strip no-scrollbar" data-action="open-tournament-live" role="button" tabindex="0">
        ${tState.standings.slice(0, 5).map((s, idx) => `
          <span class="trn-live-chip ${idx === 0 && !tState.isTie ? 'is-lead' : ''}">
            <span class="font-mono-num text-[9.5px] opacity-80">${idx === 0 ? '★' : `#${idx + 1}`}</span>
            <span class="w-2 h-2 rounded-full shrink-0" style="background:${getPlayerColorOnDark(s.name)};"></span>
            <span class="truncate max-w-[74px]">${esc(s.name)}</span>
            <strong class="font-mono-num">${esc(s.ptsFormatted)}</strong>
          </span>
        `).join('')}
      </div>
    ` : '';

    const showNextGamePrompt = Boolean(
      tState && tState.nextGameId && !tState.isComplete && draft.gameId !== tState.nextGameId
    );
    const nextGameObj = showNextGamePrompt ? getGameById(tState.nextGameId) : null;

    return `
      <div class="trn-live-card">
        <div class="flex items-center justify-between gap-2 relative z-10">
          <button type="button" data-action="open-tournament-live" class="btn-tap flex items-center gap-2 min-w-0 flex-1 text-left">
            <span class="w-2 h-2 rounded-full bg-amber-300 animate-pulse shrink-0"></span>
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="trn-mode-pill font-mono-num ${isUrgent ? 'is-alert' : ''}">${esc(pillText)}</span>
                <span class="font-display text-xs font-extrabold text-white truncate">${esc(cfg.name)}</span>
              </div>
              <div class="text-[10.5px] truncate tabular-nums mt-0.5" style="color:rgba(255,255,255,0.68);">
                ${tState && tState.totalPlays > 0 ? `${tState.totalPlays}p · ${tState.durLabel}` : (cfg.players?.length ? `Mesa fija: ${cfg.players.join(', ')}` : 'Toca para ver la tabla')}${cfg.includeExternal ? ' · +Amigos' : ''}
              </div>
            </div>
          </button>
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" data-action="open-tournament-live"
              class="btn-tap px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/18 border border-white/15 text-[10.5px] font-bold text-white">
              Tabla
            </button>
            <button type="button" data-action="finish-velada"
              class="btn-tap px-2.5 py-1 rounded-lg bg-amber-400 text-[#142620] text-[10.5px] font-extrabold">
              Podio
            </button>
          </div>
        </div>
        ${showProgBar ? `<div class="trn-live-prog-track"><div class="trn-live-prog-fill" style="width:${Math.max(6, progressPct)}%;"></div></div>` : ''}
        ${standingsStripHtml}
        ${nextGameObj ? `
          <div class="trn-next-bar">
            <span class="text-[10.5px] font-bold text-emerald-200 truncate">
              Siguiente en cartel: <strong class="text-white">${esc(nextGameObj.name)}</strong>
            </span>
            <button type="button" data-action="launch-tournament-next" data-game-id="${esc(nextGameObj.id)}"
              class="btn-tap px-2.5 py-1 rounded-lg bg-emeraldBrand text-white text-[10px] font-extrabold shrink-0">
              Cargar →
            </button>
          </div>
        ` : ''}
      </div>
    `;
  })() : '';

  const editingBannerHtml = draft.editingMatchId ? `
    <div class="px-3.5 py-2.5 rounded-2xl bg-amber-500/12 border border-amber-500/35 flex items-center justify-between gap-2">
      <div class="flex items-center gap-2 min-w-0">
        <span class="w-2 h-2 rounded-full bg-amber-500 shrink-0"></span>
        <div class="min-w-0">
          <div class="text-xs font-extrabold text-amber-950 dark:text-amber-100 truncate">Editando partida · ${esc(formatDisplayDate(draft.date))}</div>
          ${draft.veladaName ? `<div class="text-[10.5px] text-amber-800/80 dark:text-amber-200/75 truncate">Velada: ${esc(draft.veladaName)}</div>` : ''}
        </div>
      </div>
      <button type="button" data-action="cancel-edit-match"
        class="btn-tap shrink-0 px-2.5 py-1 rounded-lg bg-white dark:bg-surfaceDark border border-amber-500/30 text-[11px] font-bold text-amber-900 dark:text-amber-200">
        Cancelar
      </button>
    </div>
  ` : '';

  const railSig = `${effectiveStripMode}|${favCount}|${logPoolGames.length}|${Boolean(activeVelada)}|${includeExtNow ? 1 : 0}|${Boolean(draft.editingMatchId)}|${visibleGames.map((g) => `${g.id}:${playCountsByGame[g.id] || 0}`).join(',')}`;
  const existingRailWrap = document.getElementById('log-rail-slot');
  const existingBodySlot = document.getElementById('log-dynamic-body-slot');
  const canPatchInPlace = Boolean(existingRailWrap && existingBodySlot && existingRailWrap.dataset.railSig === railSig);

  const railHtml = `
    <div id="log-rail-slot" data-rail-sig="${esc(railSig)}" class="space-y-2">
      <div class="log-rail-head">
        <div class="flex items-center gap-1.5 min-w-0">
          <button type="button" data-action="set-log-game-mode" data-val="recent"
            class="btn-tap log-mode-chip ${effectiveStripMode === 'recent' ? 'is-active' : ''}">
            Recientes
          </button>
          ${favCount > 0 ? `
            <button type="button" data-action="set-log-game-mode" data-val="favorites"
              class="btn-tap log-mode-chip is-fav ${effectiveStripMode === 'favorites' ? 'is-active' : ''}">
              <span class="star-glyph text-[10.5px] leading-none">★</span>
              <span class="font-mono-num">${favCount}</span>
            </button>
          ` : ''}
          <button type="button" data-action="open-log-game-picker"
            class="btn-tap log-mode-chip is-picker" title="Ver todos los juegos y buscar">
            <span>Todos</span>
            <span class="font-mono-num text-[10px] opacity-65">${logPoolGames.length}</span>
            <svg class="w-3 h-3 opacity-60 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </button>
        </div>

        <div class="log-quick-dock shrink-0">
          ${!activeVelada && !draft.editingMatchId ? `
            <button type="button" data-action="start-velada" class="btn-tap log-dock-btn" title="Iniciar Modo Torneo / Copa en vivo">
              <svg class="w-3.5 h-3.5 text-amber-600 dark:text-amber-300 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
              <span>Torneo</span>
            </button>
            <span class="log-dock-sep" aria-hidden="true"></span>
          ` : ''}
          <button type="button" data-action="open-table-tools-tab" data-tab="picker" class="btn-tap log-dock-btn" title="¿A qué jugar?">
            <svg class="w-3.5 h-3.5 text-amber-600 dark:text-amber-300 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.2" fill="currentColor"/></svg>
            <span>Elegir</span>
          </button>
        </div>
      </div>

      <div id="log-game-carousel" class="log-pill-strip no-scrollbar">
        ${gamePillsHtml}
      </div>
    </div>
  `;

  const bodySheetHtml = `
    ${veladaBannerHtml}
    ${editingBannerHtml}

    <!-- Zona 2: Hoja Marcador Unificada -->
    <div class="card-pro log-sheet overflow-hidden ${draft.editingMatchId ? 'ring-2 ring-amber-400/60' : ''}">
      <div class="log-sheet-rail" style="background: linear-gradient(90deg, ${game.color}, ${game.color2 || game.color});"></div>

      <!-- Cabecera limpia de la Hoja (iconos compactos, cero textos cortados) -->
      <div class="log-sheet-hdr">
        <div class="flex items-center gap-2.5 min-w-0 flex-1">
          <span class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style="background:${game.color}18; color:${game.color}; box-shadow: inset 0 0 0 1px ${game.color}2A;">
            ${gameIconSvg(game.icon, 'w-5 h-5')}
          </span>
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1.5 min-w-0">
              <div class="font-display text-[15px] font-bold text-ink dark:text-white leading-snug line-clamp-2">${esc(game.name)}</div>
              ${isExternalGame(game) ? `<span class="ext-game-pill shrink-0">${esc(formatExternalOwnerLabel(game))}</span>` : ''}
            </div>
            <div class="text-[11px] text-inkMuted dark:text-white/55 leading-snug line-clamp-2 mt-0.5">
              ${esc(game.tagline || 'Registro rápido')}
            </div>
          </div>
        </div>

        <div class="flex items-center gap-1 shrink-0">
          ${game.quickCalc ? `
            <button type="button" data-action="open-quick-calc" data-calc="${esc(game.quickCalc)}"
              class="btn-tap log-hdr-ico is-calc relative" style="--calc-col:${game.color};"
              title="Abrir calculadora de ${esc(game.name)}" aria-label="Calculadora de ${esc(game.name)}">
              <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2.5" width="16" height="19" rx="2.5"/><line x1="8" y1="7" x2="16" y2="7"/><circle cx="8.5" cy="12" r="0.9" fill="currentColor"/><circle cx="12" cy="12" r="0.9" fill="currentColor"/><circle cx="15.5" cy="12" r="0.9" fill="currentColor"/><circle cx="8.5" cy="16.5" r="0.9" fill="currentColor"/><circle cx="12" cy="16.5" r="0.9" fill="currentColor"/><circle cx="15.5" cy="16.5" r="0.9" fill="currentColor"/></svg>
              <span class="log-calc-dot" aria-hidden="true"></span>
            </button>
          ` : ''}
          <button type="button" data-action="toggle-favorite-game" data-game-id="${esc(game.id)}"
            class="btn-tap log-hdr-ico ${isFavActiveGame ? 'is-fav' : ''}"
            title="${isFavActiveGame ? `Quitar de favoritos (${esc(activeShelfProf.name)})` : `Añadir a favoritos (${esc(activeShelfProf.name)})`}" aria-label="Favorito">
            <span class="star-glyph text-[14px] leading-none">${isFavActiveGame ? '★' : '☆'}</span>
          </button>
          <button type="button" data-action="open-game-sheet" data-game-id="${esc(game.id)}"
            class="btn-tap log-hdr-ico" title="Reglas rápidas y ficha" aria-label="Reglas de ${esc(game.name)}">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>
          </button>
          <button type="button" data-action="clear-draft"
            class="btn-tap log-hdr-ico" title="Limpiar formulario" aria-label="Limpiar formulario">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
          </button>
        </div>
      </div>

      <!-- Bloque de Jugadores y Marcador -->
      <div class="log-sheet-section is-players-sheet">
        <div class="log-players-hdr flex items-center justify-between gap-2 mb-2">
          <span class="inline-flex items-center gap-1.5 font-mono-num text-[10px] font-semibold uppercase tracking-[0.11em] text-inkMuted dark:text-white/50 whitespace-nowrap truncate">
            <span>${isCoop ? 'Equipo' : 'Marcador'} · ${draft.players.length}P</span>${effScoring === 'winner_only' ? `<span style="opacity:0.48;">·</span><svg class="w-3.5 h-3.5 text-amber-500 dark:text-amber-400 shrink-0" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.56 3.55a.5.5 0 0 1 .88 0l2.86 5.42a1 1 0 0 0 1.52.29l4.18-3.48a.5.5 0 0 1 .8.52l-2.74 9.96a1 1 0 0 1-.96.74H5.9a1 1 0 0 1-.96-.74L2.2 6.3a.5.5 0 0 1 .8-.52l4.18 3.48a1 1 0 0 0 1.52-.29Z"/><path d="M5.2 20.5h13.6" fill="none" stroke-width="1.9"/></svg>${game.allowMultiWinner ? `<span>Bandos</span>` : ''}` : ''}
          </span>
          <div class="flex items-center gap-1.5">
            ${isSkyTeam && draft.players.length >= 2 ? `
              <button type="button" data-action="swap-sky-roles" class="btn-tap lmod-swap-btn" title="Intercambiar Piloto y Copiloto">
                ${LMOD_SVG_SWAP}
                <span>Puestos</span>
              </button>
            ` : ''}
            ${isLotrDuel && draft.players.length >= 2 ? `
              <button type="button" data-action="swap-lotr-roles" class="btn-tap lmod-swap-btn" title="Intercambiar Comunidad y Sauron">
                ${LMOD_SVG_SWAP}
                <span>Bandos</span>
              </button>
            ` : ''}
            <button type="button" data-action="open-player-profiles"
              class="btn-tap text-[11px] font-bold text-inkMuted dark:text-white/60 hover:text-ink dark:hover:text-white px-1.5 py-0.5 rounded-md">
              Perfiles
            </button>
            ${!((isSkyTeam || isLotrDuel) && draft.players.length >= 2) ? `
              <button type="button" data-action="add-draft-player"
                class="btn-tap px-2 py-0.5 rounded-lg bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 text-[11px] font-extrabold">
                + Jugador
              </button>
            ` : ''}
          </div>
        </div>

        ${quickPlayerStripHtml}

        <div class="log-ledger ${quickPlayerStripHtml ? 'mt-2' : ''}">
          ${playerRowsHtml}
        </div>
      </div>

      <!-- Controles específicos del juego (solo si aplica) -->
      ${renderGameExtrasHtml(game)}

      <!-- Barra de Telemetría en 1 fila (Fecha · Duración · Crono · Nota) -->
      <div class="log-telemetry-wrap">
        <div class="log-telemetry-bar">
          <!-- Fecha -->
          <div class="log-tele-pill is-date ${!isToday ? 'is-accent' : ''}" title="Cambiar fecha de la partida">
            <svg class="w-3.5 h-3.5 shrink-0 opacity-75 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2.5"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
            <span class="font-mono-num truncate pointer-events-none">${esc(formatCompactTelemetryDate(draft.date))}</span>
            <input id="draft-date" type="date" value="${esc(draft.date)}" aria-label="Fecha de la partida"
              class="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-base" />
          </div>

          ${!isToday ? `
            <button type="button" data-action="reset-draft-date" class="btn-tap log-tele-mini" title="Volver a hoy" aria-label="Volver a hoy">
              Hoy
            </button>
          ` : ''}

          <!-- Duración -->
          <button type="button" data-action="toggle-log-dur"
            class="btn-tap log-tele-pill ${showDurDrawer ? 'is-open' : ''}" title="Ajustar duración">
            <svg class="w-3.5 h-3.5 shrink-0 opacity-75" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>
            <span id="log-pill-dur-text" class="font-mono-num">${esc(draft.duration)}m</span>
          </button>

          <!-- Crono -->
          <button type="button" data-action="toggle-timer-panel"
            class="btn-tap log-tele-pill ${matchTimer.running ? 'is-live' : (showTimerDrawer || elapsedMs > 0 ? 'is-open' : '')}" title="Cronómetro de partida">
            ${matchTimer.running
              ? `<span class="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse shrink-0"></span>`
              : `<svg class="w-3.5 h-3.5 shrink-0 opacity-75" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M9 2h6"/></svg>`}
            <span id="log-pill-timer-text" class="font-mono-num">${isTimerActive ? formatTimerClock(elapsedMs) : 'Crono'}</span>
          </button>

          <!-- Nota -->
          <button type="button" data-action="toggle-log-notes"
            class="btn-tap log-tele-pill ${showNotesDrawer ? 'is-open' : ''} ${hasNotesText ? 'is-accent' : ''}" title="Añadir nota rápida">
            <svg class="w-3.5 h-3.5 shrink-0 opacity-75" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>
            <span>${hasNotesText ? 'Nota ✓' : 'Nota'}</span>
          </button>
        </div>

        <!-- Drawer expandible: Duración -->
        ${showDurDrawer ? `
          <div class="log-telemetry-drawer">
            <div class="flex items-center gap-1.5">
              <div class="grid grid-cols-6 gap-1 flex-1">
                ${durationOpts.map((min) => `
                  <button type="button" data-action="set-duration" data-val="${min}"
                    class="btn-tap h-8 rounded-lg font-mono-num text-[11px] font-semibold ${
                      Number(draft.duration) === min
                        ? 'bg-pine dark:bg-emeraldBrand text-white'
                        : 'bg-white dark:bg-surfaceDark border border-black/[0.08] dark:border-white/10 text-inkMuted dark:text-white/70'
                    }">${min}</button>
                `).join('')}
              </div>
              <div class="inline-flex items-center gap-1 px-2 h-8 rounded-lg bg-white dark:bg-surfaceDark border border-black/[0.10] dark:border-white/12 shrink-0 focus-within:border-emeraldBrand">
                <input id="draft-duration-input" type="number" inputmode="numeric" min="1" max="600" value="${esc(draft.duration)}" aria-label="Duración en minutos"
                  class="w-9 bg-transparent text-right font-mono-num text-xs font-bold text-ink dark:text-white outline-none" />
                <span class="font-mono-num text-[10px] text-inkMuted dark:text-white/50">m</span>
              </div>
            </div>
          </div>
        ` : ''}

        <!-- Drawer expandible: Cronómetro -->
        ${showTimerDrawer ? `
          <div class="log-telemetry-drawer">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0">
                <span class="w-2 h-2 rounded-full shrink-0 ${matchTimer.running ? 'bg-emeraldBrand animate-pulse' : 'bg-inkMuted/40'}"></span>
                <div id="live-timer-display" class="font-mono-num text-lg font-bold text-ink dark:text-white leading-none">${formatTimerClock(elapsedMs)}</div>
              </div>
              <div class="flex items-center gap-1.5 flex-wrap">
                <button type="button" data-action="timer-toggle"
                  class="btn-tap px-3 py-1.5 rounded-lg text-xs font-extrabold ${matchTimer.running ? 'bg-amber-500 text-white' : 'bg-emeraldBrand text-white'}">
                  ${matchTimer.running ? 'Pausar' : (elapsedMs > 0 ? 'Reanudar' : 'Iniciar')}
                </button>
                ${elapsedMs >= 5000 ? `
                  <button id="btn-apply-timer" type="button" data-action="timer-apply"
                    class="btn-tap px-2.5 py-1.5 rounded-lg bg-pine dark:bg-white text-white dark:text-pine text-xs font-extrabold tabular-nums">
                    Aplicar (${Math.max(1, Math.round(elapsedMs / 60000))}m)
                  </button>
                ` : ''}
                ${isTimerActive ? `
                  <button type="button" data-action="timer-reset"
                    class="btn-tap px-2 py-1.5 rounded-lg bg-white dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 text-xs font-bold text-inkMuted hover:text-coralBrand">
                    Reset
                  </button>
                ` : ''}
              </div>
            </div>
          </div>
        ` : ''}

        <!-- Drawer expandible: Nota rápida -->
        ${showNotesDrawer ? `
          <div class="log-telemetry-drawer">
            <input id="draft-notes" type="text" maxlength="140" value="${esc(draft.notes)}"
              placeholder="Nota rápida: remontada, expansión, anécdota..."
              class="w-full h-9 input-pro rounded-xl px-3 text-xs font-medium text-ink dark:text-white outline-none" />
          </div>
        ` : ''}
      </div>

      <!-- Pie con CTA Principal -->
      <div class="log-sheet-foot">
        <button type="button" data-action="save-match" ${syncState.isSaving ? 'disabled' : ''}
          class="btn-tap btn-primary-pro w-full py-3 px-5 rounded-xl text-white font-display font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-70">
          ${syncState.isSaving
            ? `<svg class="w-4 h-4 spin-fast" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10" stroke-opacity="0.25"/><path d="M12 2a10 10 0 0 1 10 10"/></svg><span>Guardando partida...</span>`
            : `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg><span>${draft.editingMatchId ? (syncState.connected ? 'Guardar cambios en Sheets' : 'Guardar cambios (local)') : (syncState.connected ? 'Guardar partida en Sheets' : 'Guardar partida (local)')}</span>`}
        </button>
      </div>
    </div>
  `;

  if (canPatchInPlace) {
    const carousel = document.getElementById('log-game-carousel');
    if (carousel) {
      carousel.querySelectorAll('[data-action="select-game"]').forEach((btn) => {
        const gid = btn.dataset.gameId;
        const gItem = getGameById(gid);
        const isAct = gid === game.id;
        btn.classList.toggle('is-active', isAct);
        if (isAct) {
          btn.setAttribute('data-active-game-pill', 'true');
          btn.style.background = gItem.color;
          btn.style.borderColor = gItem.color;
          btn.style.removeProperty('--pill-col');
        } else {
          btn.removeAttribute('data-active-game-pill');
          btn.style.background = '';
          btn.style.borderColor = '';
          btn.style.setProperty('--pill-col', gItem.color);
        }
        const ico = btn.querySelector('.log-game-pill-ico');
        if (ico) {
          ico.style.background = isAct ? 'rgba(255,255,255,0.20)' : `${gItem.color}16`;
          ico.style.color = isAct ? '#FFFFFF' : gItem.color;
        }
        const star = btn.querySelector('.star-glyph');
        if (star) {
          star.classList.toggle('text-amber-200', isAct);
          star.classList.toggle('text-amber-500', !isAct);
        }
      });
    }
    existingBodySlot.innerHTML = bodySheetHtml;
  } else {
    container.innerHTML = `
      ${railHtml}
      <div id="log-dynamic-body-slot" class="space-y-3">
        ${bodySheetHtml}
      </div>
    `;
    const newCarouselEl = document.getElementById('log-game-carousel');
    if (newCarouselEl && prevCarouselScrollLeft > 0) {
      newCarouselEl.scrollLeft = prevCarouselScrollLeft;
    }
  }

  bindLogInputs();
}

function bindLogInputs() {
  document.querySelectorAll('[data-player-name]').forEach((inp) => {
    inp.addEventListener('input', (e) => {
      const idx = Number(e.target.dataset.playerName);
      const val = e.target.value;
      draft.players[idx].name = val;
      saveDraftLocal();
      const rowEl = document.querySelector(`[data-ledger-row="${idx}"]`);
      if (rowEl) {
        const filled = Boolean(val.trim());
        rowEl.classList.toggle('has-player', filled);
        if (filled) rowEl.style.setProperty('--pl-accent', getPlayerColor(val));
        else rowEl.style.removeProperty('--pl-accent');
      }
    });
  });

  document.querySelectorAll('[data-player-score]').forEach((inp) => {
    inp.addEventListener('input', (e) => {
      const idx = Number(e.target.dataset.playerScore);
      draft.players[idx].score = e.target.value;
      draft.manualWinnerOverride = false;
      syncAutoWinners();
      saveDraftLocal();
      // Actualiza coronas y resaltado de fila sin perder el foco
      draft.players.forEach((p, i) => {
        const btn = document.querySelector(`[data-action="toggle-player-winner"][data-idx="${i}"]`);
        if (btn) btn.classList.toggle('is-winner', Boolean(p.winner));
        const rowEl = document.querySelector(`[data-ledger-row="${i}"]`);
        if (rowEl) rowEl.classList.toggle('is-winner', Boolean(p.winner));
      });
    });
  });

  const dateEl = document.getElementById('draft-date');
  if (dateEl) {
    dateEl.addEventListener('click', () => {
      try {
        if (typeof dateEl.showPicker === 'function') dateEl.showPicker();
      } catch (e) {}
    });
    dateEl.addEventListener('change', (e) => {
      const today = todayISO();
      const picked = e.target.value || today;
      draft.date = picked;
      draft.dateSetOn = today;
      draft.manualDateOverride = picked !== today;
      saveDraftLocal();
      renderLogTab();
    });
  }

  const notesEl = document.getElementById('draft-notes');
  if (notesEl) {
    notesEl.addEventListener('input', (e) => {
      draft.notes = e.target.value;
      saveDraftLocal();
    });
  }

  const durEl = document.getElementById('draft-duration-input');
  if (durEl) {
    durEl.addEventListener('input', (e) => {
      const raw = String(e.target.value || '').trim();
      if (!raw) return;
      const parsed = Number(raw);
      if (!Number.isFinite(parsed) || parsed < 1) return;
      const val = Math.min(600, Math.round(parsed));
      draft.duration = val;
      saveDraftLocal();
      const pillDur = document.getElementById('log-pill-dur-text');
      if (pillDur) pillDur.textContent = `${val}m`;
      document.querySelectorAll('[data-action="set-duration"]').forEach((b) => {
        const isMatch = Number(b.dataset.val) === val;
        b.className = `btn-tap h-8 rounded-lg font-mono-num text-[11px] font-semibold ${
          isMatch
            ? 'bg-pine dark:bg-emeraldBrand text-white'
            : 'bg-white dark:bg-surfaceDark border border-black/[0.08] dark:border-white/10 text-inkMuted dark:text-white/70'
        }`;
      });
    });
    durEl.addEventListener('blur', (e) => {
      const parsed = Number(e.target.value);
      if (!Number.isFinite(parsed) || parsed < 1) {
        e.target.value = String(draft.duration || 30);
      }
    });
  }
  ensureTimerTick();

  const customWinEl = document.getElementById('draft-custom-win-mode');
  if (customWinEl) {
    customWinEl.addEventListener('input', (e) => {
      draft.customWinMode = e.target.value;
      saveDraftLocal();
    });
  }

  const skyAirEl = document.getElementById('draft-sky-airport');
  if (skyAirEl) {
    skyAirEl.addEventListener('change', (e) => {
      draft.skyAirport = e.target.value || '';
      saveDraftLocal();
    });
  }

  document.querySelectorAll('[data-taketime-select]').forEach((sel) => {
    sel.addEventListener('change', (e) => {
      const which = e.target.dataset.taketimeSelect;
      const pickedIdx = Math.max(0, Math.min(39, Number(e.target.value) || 0));
      const curF = takeTimeToLinearIdx(draft.takeTimeFromChapter || draft.takeTimeChapter || 1, draft.takeTimeFromClock || draft.takeTimeClock || 1);
      const curT = Math.max(curF, takeTimeToLinearIdx(draft.takeTimeChapter || 1, draft.takeTimeClock || 1));
      const pTT = linearIdxToTakeTime(pickedIdx);
      if (which === 'from') {
        draft.takeTimeFromChapter = pTT.chapter;
        draft.takeTimeFromClock = pTT.clock;
        if (curT < pickedIdx) {
          draft.takeTimeChapter = pTT.chapter;
          draft.takeTimeClock = pTT.clock;
        }
      } else {
        draft.takeTimeChapter = pTT.chapter;
        draft.takeTimeClock = pTT.clock;
        if (curF > pickedIdx) {
          draft.takeTimeFromChapter = pTT.chapter;
          draft.takeTimeFromClock = pTT.clock;
        }
      }
      try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
      saveDraftLocal();
      renderLogTab();
    });
  });

  const syncUuAutoWinner = () => {
    if (draft.gameId !== 'unstable_unicorns') return;
    const activeWm = getEffectiveWinMode(getGameById('unstable_unicorns'));
    const isLet = /letra/i.test(String(activeWm || ''));
    const srcMap = isLet ? (draft.uuLetters || {}) : (draft.uuUnicorns || {});
    const vals = (draft.players || []).map((_, i) => {
      const v = srcMap[i];
      return (v !== undefined && v !== null && String(v).trim() !== '' && !isNaN(Number(v))) ? Number(v) : null;
    });
    const valid = vals.filter((v) => v !== null);
    if (valid.length < 2 || draft.manualWinnerOverride) return;
    const maxV = Math.max(...valid);
    const topIdxs = vals.map((v, i) => (v === maxV ? i : -1)).filter((i) => i >= 0);
    if (topIdxs.length === 1) {
      draft.players.forEach((p, i) => { p.winner = i === topIdxs[0]; });
      draft.players.forEach((p, i) => {
        const btn = document.querySelector(`[data-action="toggle-player-winner"][data-idx="${i}"]`);
        if (btn) btn.classList.toggle('is-winner', Boolean(p.winner));
        const rowEl = document.querySelector(`[data-ledger-row="${i}"]`);
        if (rowEl) rowEl.classList.toggle('is-winner', Boolean(p.winner));
      });
    }
  };

  document.querySelectorAll('[data-uu-unicorns]').forEach((inp) => {
    inp.addEventListener('input', (e) => {
      const idx = Number(e.target.dataset.uuUnicorns);
      if (!draft.uuUnicorns || typeof draft.uuUnicorns !== 'object') draft.uuUnicorns = {};
      const val = String(e.target.value || '').trim();
      if (val === '') delete draft.uuUnicorns[idx];
      else draft.uuUnicorns[idx] = val;
      syncUuAutoWinner();
      saveDraftLocal();
    });
  });

  document.querySelectorAll('[data-uu-letters]').forEach((inp) => {
    inp.addEventListener('input', (e) => {
      const idx = Number(e.target.dataset.uuLetters);
      if (!draft.uuLetters || typeof draft.uuLetters !== 'object') draft.uuLetters = {};
      const val = String(e.target.value || '').trim();
      if (val === '') delete draft.uuLetters[idx];
      else draft.uuLetters[idx] = val;
      syncUuAutoWinner();
      saveDraftLocal();
    });
  });

  document.querySelectorAll('[data-player-tag-select]').forEach((sel) => {
    sel.addEventListener('change', (e) => {
      const idx = Number(e.target.dataset.playerTagSelect);
      if (draft.players[idx]) {
        draft.players[idx].tag = e.target.value || '';
        try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
        saveDraftLocal();
        renderLogTab();
      }
    });
  });
}

function updateLogCarouselOnly() {
  renderLogTab();
}

function buildMatchExtra(game) {
  const parts = [];
  const meta = {};
  const playMode = getEffectivePlayMode(game);
  const winType = getResolvedWinModeText(game);

  if (playMode) {
    meta.playMode = playMode;
    if (isDraftSoloMode(game)) meta.solo = true;
  }

  if (game.extraType === 'harmonies') {
    if (playMode && isDraftSoloMode(game)) parts.push('Solitario');
    parts.push(`Cara ${draft.harmoniesSide} (${draft.harmoniesSide === 'A' ? 'Río' : 'Islas'})`);
    if (draft.harmoniesSpirit) parts.push('Espíritu');
    meta.boardSide = draft.harmoniesSide;
    meta.spirit = draft.harmoniesSpirit;
    if (Array.isArray(draft.harmoniesBreakdown) && draft.harmoniesBreakdown.length > 0) {
      meta.breakdown = draft.harmoniesBreakdown;
    }
  } else if (game.extraType === 'tfm') {
    if (playMode && isDraftSoloMode(game)) parts.push('Solitario');
    parts.push(`${draft.tfmMap} · Gen ${draft.tfmGenerations}`);
    meta.map = draft.tfmMap;
    meta.generations = draft.tfmGenerations;
  } else if (game.extraType === 'the_crew') {
    const mFrom = Math.max(1, Math.min(50, Number(draft.crewMissionFrom) || 1));
    const mTo = Math.max(mFrom, Math.min(50, Number(draft.crewMissionTo) || mFrom));
    const fails = Math.max(0, Number(draft.crewFails) || 0);
    const rangeTxt = mFrom === mTo ? `Misión ${mTo}` : `Misiones ${mFrom}–${mTo}`;
    parts.push(`${draft.coopWon ? 'Superado' : 'Derrota'} · ${rangeTxt}`);
    if (fails > 0) parts.push(`${fails} ${fails === 1 ? 'fallo' : 'fallos'}`);
    if (draft.crewDistress) parts.push('Socorro');
    const crewStats = typeof getTheCrewRangeStats === 'function'
      ? getTheCrewRangeStats(mFrom, mTo, Boolean(draft.coopWon))
      : null;
    meta.coopWon = draft.coopWon;
    meta.missionFrom = mFrom;
    meta.missionTo = mTo;
    if (crewStats) {
      if (crewStats.tasks > 0) meta.tasksCompleted = crewStats.tasks;
      if (crewStats.challenges > 0) meta.challengesCompleted = crewStats.challenges;
    }
    if (fails > 0) meta.fails = fails;
    if (draft.crewDistress) meta.distress = true;
  } else if (game.extraType === 'take_time') {
    const fIdx = takeTimeToLinearIdx(draft.takeTimeFromChapter || draft.takeTimeChapter || 1, draft.takeTimeFromClock || draft.takeTimeClock || 1);
    const tIdx = Math.max(fIdx, takeTimeToLinearIdx(draft.takeTimeChapter || 1, draft.takeTimeClock || 1));
    const fromTT = linearIdxToTakeTime(fIdx);
    const toTT = linearIdxToTakeTime(tIdx);
    parts.push(typeof formatTakeTimeRangeLabel === 'function'
      ? formatTakeTimeRangeLabel(fromTT.chapter, fromTT.clock, toTT.chapter, toTT.clock, { style: 'short' })
      : `Cap. ${fromTT.chapter}.${fromTT.clock}–${toTT.chapter}.${toTT.clock}`);
    meta.coopWon = draft.coopWon;
    meta.fromChapter = fromTT.chapter;
    meta.fromClock = fromTT.clock;
    meta.chapter = toTT.chapter;
    meta.clock = toTT.clock;

    const rawLogs = (draft.takeTimeClockFails && typeof draft.takeTimeClockFails === 'object') ? draft.takeTimeClockFails : {};
    const cleanLogs = {};
    let totalFails = 0;
    for (let i = fIdx; i <= tIdx; i++) {
      const f = Math.max(0, Math.min(20, Number(rawLogs[i]) || 0));
      if (f > 0) {
        cleanLogs[i] = f;
        totalFails += f;
      }
    }
    if (!draft.coopWon && !cleanLogs[tIdx]) {
      cleanLogs[tIdx] = 1;
      totalFails += 1;
    }
    if (Object.keys(cleanLogs).length > 0) meta.clockLogs = cleanLogs;
    if (totalFails > 0) {
      meta.fails = totalFails;
      parts.push(`${totalFails} ${totalFails === 1 ? 'fallo' : 'fallos'}`);
    }
    if (!draft.coopWon && draft.coopLossReason) {
      meta.lossReason = String(draft.coopLossReason).trim();
      parts.push(meta.lossReason);
    }
  } else if (game.extraType === 'pandemic') {
    if (playMode) parts.push(playMode);
    meta.coopWon = draft.coopWon;
    const validIds = ['blue', 'yellow', 'black', 'red'];
    const rawErads = Array.isArray(draft.pandemicEradicatedColors)
      ? [...new Set(draft.pandemicEradicatedColors)].filter((c) => validIds.includes(c))
      : [];
    if (draft.coopWon) {
      meta.cures = 4;
      meta.curedColors = [...validIds];
      if (rawErads.length > 0) {
        meta.eradicatedColors = rawErads;
        parts.push(`${rawErads.length} errad.`);
      }
      if (draft.pandemicOutbreaks !== null && draft.pandemicOutbreaks !== undefined && draft.pandemicOutbreaks !== '') {
        meta.outbreaks = Math.max(0, Math.min(7, Number(draft.pandemicOutbreaks) || 0));
        parts.push(`${meta.outbreaks} ${meta.outbreaks === 1 ? 'brote' : 'brotes'}`);
      }
    } else {
      const cols = (Array.isArray(draft.pandemicCuredColors) ? [...new Set(draft.pandemicCuredColors)].filter((c) => validIds.includes(c)) : []).slice(0, 3);
      const erads = rawErads.filter((c) => cols.includes(c));
      if (cols.length > 0) {
        meta.curedColors = cols;
        meta.cures = cols.length;
        parts.push(`${cols.length}/4 curas`);
      } else if (draft.pandemicCures !== null && draft.pandemicCures !== undefined && draft.pandemicCures !== '') {
        meta.cures = Math.max(0, Math.min(3, Number(draft.pandemicCures) || 0));
        parts.push(`${meta.cures}/4 curas`);
      }
      if (erads.length > 0) {
        meta.eradicatedColors = erads;
        parts.push(`${erads.length} errad.`);
      }
      if (draft.coopLossReason) {
        meta.lossReason = String(draft.coopLossReason).trim();
        parts.push(meta.lossReason);
      }
    }
  } else if (game.extraType === 'themind') {
    const targetLvl = getTheMindTargetLevel(draft.players?.length || 2);
    const lvl = Math.max(1, Math.min(12, Number(draft.coopLevel) || 1));
    parts.push(`Nivel ${lvl}/${targetLvl}`);
    if (draft.mindBlindMode) parts.push('A ciegas');
    meta.coopWon = draft.coopWon;
    meta.level = lvl;
    meta.targetLevel = targetLvl;
    if (draft.mindBlindMode) meta.blindMode = true;
    if (draft.coopWon && draft.coopLivesLeft !== null && draft.coopLivesLeft !== undefined && draft.coopLivesLeft !== '') {
      meta.livesLeft = Math.max(0, Math.min(5, Number(draft.coopLivesLeft) || 0));
      parts.push(`${meta.livesLeft}♥`);
    }
    if (draft.coopShurikensLeft !== null && draft.coopShurikensLeft !== undefined && draft.coopShurikensLeft !== '') {
      meta.shurikensLeft = Math.max(0, Math.min(3, Number(draft.coopShurikensLeft) || 0));
      parts.push(`${meta.shurikensLeft}✦`);
    }
  } else if (game.extraType === 'sky_team') {
    if (playMode) parts.push(playMode);
    const air = String(draft.skyAirport || '').trim();
    if (air) {
      meta.airport = air;
      parts.push(air.replace(/\s*·\s*[^()]+(?=\s*\()/, ''));
    }
    meta.coopWon = draft.coopWon;
    if (!draft.coopWon) {
      const validSky = typeof SKY_TEAM_INCIDENTS !== 'undefined' ? SKY_TEAM_INCIDENTS : ['Inclinación', 'Colisión', 'Tren', 'Flaps', 'Frenos', 'Pista'];
      const incs = (Array.isArray(draft.skyIncidents) ? draft.skyIncidents : []).filter((s) => validSky.includes(s));
      if (incs.length > 0) {
        meta.incidents = incs;
        meta.lossReason = incs.join(', ');
        parts.push(incs.slice(0, 2).join(', ') + (incs.length > 2 ? ` +${incs.length - 2}` : ''));
      }
    }
  } else if (getEffectiveScoringType(game) === 'coop') {
    if (playMode) parts.push(playMode);
    else parts.push(draft.coopWon ? 'Superado' : 'Derrota');
    meta.coopWon = draft.coopWon;
  } else if (playMode) {
    parts.push(playMode);
  }

  let uuCustomLabel = '';
  if (game.id === 'unstable_unicorns' && (/mazo|letra/i.test(String(winType || '')))) {
    const isLet = /letra/i.test(String(winType || ''));
    const uMap = (draft.uuUnicorns && typeof draft.uuUnicorns === 'object') ? draft.uuUnicorns : {};
    const lMap = (draft.uuLetters && typeof draft.uuLetters === 'object') ? draft.uuLetters : {};
    const uuEntries = (draft.players || []).map((pl, idx) => {
      const uRaw = uMap[idx];
      const lRaw = lMap[idx];
      const unicorns = (uRaw !== undefined && uRaw !== null && String(uRaw).trim() !== '' && !isNaN(Number(uRaw))) ? Math.max(0, Math.round(Number(uRaw))) : null;
      const letters = (isLet && lRaw !== undefined && lRaw !== null && String(lRaw).trim() !== '' && !isNaN(Number(lRaw))) ? Math.max(0, Math.round(Number(lRaw))) : null;
      return { name: (pl.name || '').trim() || `Jugador ${idx + 1}`, unicorns, letters, winner: Boolean(pl.winner) };
    });
    const hasAnyU = uuEntries.some((x) => x.unicorns !== null);
    const hasAnyL = uuEntries.some((x) => x.letters !== null);
    if (hasAnyU || hasAnyL) {
      meta.uuBreakdown = { mode: isLet ? 'letters' : 'deck', players: uuEntries };
      const ordered = [...uuEntries].sort((a, b) => (b.winner ? 1 : 0) - (a.winner ? 1 : 0));
      const uNums = ordered.map((x) => x.unicorns).filter((v) => v !== null);
      const lNums = ordered.map((x) => x.letters).filter((v) => v !== null);
      if (isLet && lNums.length >= 2) uuCustomLabel = `${lNums.join('–')} letras`;
      else if (isLet && lNums.length === 1) uuCustomLabel = `${lNums[0]} letras`;
      else if (!isLet && uNums.length >= 2) uuCustomLabel = `Fin de mazo · ${uNums.join('–')} unic.`;
      else if (!isLet && uNums.length === 1) uuCustomLabel = `Fin de mazo · ${uNums[0]} unic.`;
    }
  }

  if (winType) {
    meta.winType = winType;
    if (uuCustomLabel) {
      parts.push(uuCustomLabel);
    } else {
      const prefix = (game.winModeLabel || '').toLowerCase().includes('objetivo') ? 'Objetivo' : 'Victoria';
      parts.push(`${prefix}: ${winType}`);
    }
  }

  if (game.id === 'claim' && Array.isArray(draft.claimFactions) && draft.claimFactions.length > 0) {
    const validF = typeof CLAIM_FACTION_OPTIONS !== 'undefined'
      ? CLAIM_FACTION_OPTIONS.map((f) => f.id)
      : ['goblins', 'knights', 'undead', 'dwarves', 'doppelganger'];
    const cleanFacs = [...new Set(draft.claimFactions)].filter((id) => validF.includes(id));
    if (cleanFacs.length > 0) meta.claimFactions = cleanFacs;
  }

  if ((game.id === 'splendor_duel' || game.extraType === 'splendor') && draft.splendorGemColor && /color/i.test(String(winType || ''))) {
    meta.splendorGemColor = String(draft.splendorGemColor);
  }

  if (!meta.breakdown && Array.isArray(draft.scoreBreakdown) && draft.scoreBreakdown.length > 0) {
    meta.breakdown = draft.scoreBreakdown;
  }
  if (draft.calcSnapshot && draft.calcSnapshot.kind && draft.calcSnapshot.state) {
    meta.calcSnapshot = draft.calcSnapshot;
  }

  if (draft.editingMatchId) {
    if (draft.veladaId) {
      meta.veladaId = draft.veladaId;
      meta.veladaName = draft.veladaName || 'Torneo';
      if (draft.veladaConfig) meta.veladaConfig = draft.veladaConfig;
    }
  } else if (activeVelada && activeVelada.id) {
    meta.veladaId = activeVelada.id;
    meta.veladaName = activeVelada.name;
    const compactCfg = typeof getCompactTournamentConfigForMatch === 'function'
      ? getCompactTournamentConfigForMatch(activeVelada)
      : null;
    if (compactCfg) meta.veladaConfig = compactCfg;
  }

  return { label: parts.join(' · '), meta };
}

async function saveDraftMatch() {
  if (syncState.isSaving) return;
  const game = getGameById(draft.gameId);

  // Limpia jugadores (en modo solitario omite filas secundarias totalmente vacías)
  let sourcePlayers = draft.players;
  if (isDraftSoloMode(game) && sourcePlayers.length > 1) {
    const nonEmpty = sourcePlayers.filter((p) => p.name.trim() || (p.score !== '' && p.score !== null) || p.winner || (p.tag || '').trim());
    sourcePlayers = nonEmpty.length > 0 ? nonEmpty : [sourcePlayers[0]];
  }
  const effScoring = getEffectiveScoringType(game);
  const cleanedPlayers = sourcePlayers
    .map((p, i) => ({
      name: p.name.trim() || `Jugador ${i + 1}`,
      score: effScoring === 'points' && p.score !== '' && p.score !== null ? Number(p.score) : null,
      winner: Boolean(p.winner),
      tag: (() => {
        const t = (p.tag || '').trim();
        if (!t) return '';
        if (game.extraType === 'pandemic' && typeof PANDEMIC_ROLES !== 'undefined' && !PANDEMIC_ROLES.includes(t)) return '';
        if (game.extraType === 'tfm' && typeof TFM_CORPS !== 'undefined' && !TFM_CORPS.includes(t)) return '';
        if (game.id === 'flamecraft' && typeof FLAMECRAFT_DRAGON_TOKENS !== 'undefined' && !FLAMECRAFT_DRAGON_TOKENS.some((tk) => tk.id === t)) return '';
        return t;
      })(),
    }));

  if (cleanedPlayers.length === 0) {
    showToast('Añade al menos un jugador', 'danger');
    return;
  }

  if (effScoring === 'points') {
    const hasAnyScore = cleanedPlayers.some((p) => p.score !== null && !isNaN(p.score));
    if (!hasAnyScore && !cleanedPlayers.some((p) => p.winner)) {
      showToast('Introduce al menos una puntuación o marca un ganador', 'neutral');
      return;
    }
    // Ordenar por puntuación y asignar rank (ascendente si gana el menor puntaje, ej. Odín)
    cleanedPlayers.sort((a, b) => {
      if (a.winner !== b.winner && draft.manualWinnerOverride) return a.winner ? -1 : 1;
      if (game.lowestWins) {
        const sa = a.score ?? Infinity;
        const sb = b.score ?? Infinity;
        return sa - sb;
      }
      const sa = a.score ?? -Infinity;
      const sb = b.score ?? -Infinity;
      return sb - sa;
    });
    cleanedPlayers.forEach((p, idx) => {
      if (idx === 0) {
        p.rank = 1;
        if (!draft.manualWinnerOverride) p.winner = true;
      } else {
        const prev = cleanedPlayers[idx - 1];
        const tied = p.score !== null && p.score === prev.score && p.winner === prev.winner;
        p.rank = tied ? prev.rank : idx + 1;
      }
    });
  } else if (effScoring === 'winner_only') {
    if (game.allowMultiWinner) {
      const markedWinners = cleanedPlayers.filter((p) => p.winner);
      if (markedWinners.length === 0) {
        showToast('Toca la corona de los jugadores del bando ganador', 'neutral');
        return;
      }
      if (cleanedPlayers.length >= 2 && markedWinners.length === cleanedPlayers.length) {
        showToast('Deja sin corona a los jugadores del bando perdedor', 'neutral');
        return;
      }
      const winModeText = getResolvedWinModeText(game);
      const twoFactions = Array.isArray(game.winModes) && game.winModes.length === 2 ? game.winModes : null;
      const matchedWinFaction = twoFactions && winModeText
        ? twoFactions.find((f) => normName(f) === normName(winModeText))
        : '';
      const otherFaction = matchedWinFaction
        ? (twoFactions.find((f) => normName(f) !== normName(matchedWinFaction)) || '')
        : '';

      cleanedPlayers.forEach((p) => {
        p.rank = p.winner ? 1 : 2;
        if (!p.tag && matchedWinFaction) {
          p.tag = p.winner ? matchedWinFaction : otherFaction;
        }
      });
      cleanedPlayers.sort((a, b) => (b.winner ? 1 : 0) - (a.winner ? 1 : 0));
    } else {
      const firstWinnerIdx = cleanedPlayers.findIndex((p) => p.winner);
      if (firstWinnerIdx < 0) {
        showToast('Toca la corona del jugador ganador', 'neutral');
        return;
      }
      const fIdxLotr = Number(draft.lotrFellowshipIdx) === 1 ? 1 : 0;
      const isLotrSave = game.extraType === 'lotr_duel' || game.id === 'lotr_duel';
      const uuWmSave = game.id === 'unstable_unicorns' ? getResolvedWinModeText(game) : '';
      const isUuDeckOrLet = game.id === 'unstable_unicorns' && /mazo|letra/i.test(String(uuWmSave || ''));
      const isUuLetSave = game.id === 'unstable_unicorns' && /letra/i.test(String(uuWmSave || ''));
      cleanedPlayers.forEach((p, idx) => {
        p.winner = idx === firstWinnerIdx;
        p.rank = idx === firstWinnerIdx ? 1 : 2;
        if (isLotrSave && idx < 2) {
          p.tag = idx === fIdxLotr ? 'Comunidad' : 'Sauron';
        } else if (isUuDeckOrLet) {
          const uRaw = draft.uuUnicorns?.[idx];
          const lRaw = draft.uuLetters?.[idx];
          const tParts = [];
          if (uRaw !== undefined && uRaw !== null && String(uRaw).trim() !== '' && !isNaN(Number(uRaw))) {
            tParts.push(`${Math.max(0, Math.round(Number(uRaw)))} unic.`);
          }
          if (isUuLetSave && lRaw !== undefined && lRaw !== null && String(lRaw).trim() !== '' && !isNaN(Number(lRaw))) {
            tParts.push(`${Math.max(0, Math.round(Number(lRaw)))} letras`);
          }
          if (tParts.length > 0) p.tag = tParts.join(' · ');
        }
      });
      cleanedPlayers.sort((a, b) => (b.winner ? 1 : 0) - (a.winner ? 1 : 0));
    }
  } else {
    // Cooperativo o Solitario supervivencia
    const pIdxSky = Number(draft.skyPilotIdx) === 1 ? 1 : 0;
    cleanedPlayers.forEach((p, i) => {
      p.winner = draft.coopWon;
      p.rank = draft.coopWon ? 1 : 2;
      if (game.extraType === 'sky_team' && i < 2) {
        p.tag = i === pIdxSky ? 'Piloto' : 'Copiloto';
      }
    });
  }

  const { label: extraLabel, meta } = buildMatchExtra(game);
  const winners = cleanedPlayers.filter((p) => p.winner);
  let winnerLabel = '';
  if (effScoring === 'coop') {
    if (game.extraType === 'the_crew') {
      const mFrom = Math.max(1, Math.min(50, Number(draft.crewMissionFrom) || 1));
      const mTo = Math.max(mFrom, Math.min(50, Number(draft.crewMissionTo) || mFrom));
      const tag = mFrom === mTo ? `M${mTo}` : `M${mFrom}–M${mTo}`;
      winnerLabel = draft.coopWon ? `¡Superado! (${tag})` : `Derrota (M${mTo})`;
    } else if (game.extraType === 'take_time') {
      const fIdx = takeTimeToLinearIdx(draft.takeTimeFromChapter || draft.takeTimeChapter || 1, draft.takeTimeFromClock || draft.takeTimeClock || 1);
      const tIdx = Math.max(fIdx, takeTimeToLinearIdx(draft.takeTimeChapter || 1, draft.takeTimeClock || 1));
      const fTT = linearIdxToTakeTime(fIdx);
      const tTT = linearIdxToTakeTime(tIdx);
      const tag = typeof formatTakeTimeRangeLabel === 'function'
        ? formatTakeTimeRangeLabel(fTT.chapter, fTT.clock, tTT.chapter, tTT.clock, { style: 'short' })
        : `Cap. ${fTT.chapter}.${fTT.clock}–${tTT.chapter}.${tTT.clock}`;
      winnerLabel = draft.coopWon ? `¡Superado! (${tag})` : `Atascados en Cap. ${tTT.chapter} (R${tTT.clock})`;
    } else if (game.extraType === 'themind') {
      winnerLabel = draft.coopWon ? `¡Victoria! (Nv. ${draft.coopLevel})` : `Derrota en Nv. ${draft.coopLevel}`;
    } else if (game.extraType === 'sky_team') {
      const airShort = draft.skyAirport ? String(draft.skyAirport).replace(/\s*\([^)]*\)/, '').split('·')[0].trim() : '';
      const pm = airShort || getEffectivePlayMode(game);
      winnerLabel = draft.coopWon
        ? (pm ? `¡Aterrizaje! (${pm})` : '¡Aterrizaje!')
        : (pm ? `Incidente (${pm})` : 'Incidente');
    } else {
      const pm = getEffectivePlayMode(game);
      winnerLabel = draft.coopWon
        ? (pm ? `¡Superado! (${pm})` : '¡Superado!')
        : (pm ? `Derrota (${pm})` : 'Derrota');
    }
  } else if (cleanedPlayers.length === 1) {
    winnerLabel = `${cleanedPlayers[0].name} (Solitario)`;
  } else if (winners.length > 1) {
    if (effScoring === 'winner_only' && game.allowMultiWinner) {
      const fName = meta?.winType ? String(meta.winType).trim() : '';
      const wNames = winners.map((w) => w.name).join(', ');
      winnerLabel = fName ? `${fName} · ${wNames}` : wNames;
    } else {
      winnerLabel = `Empate: ${winners.map((w) => w.name).join(' y ')}`;
    }
  } else if (winners.length === 1) {
    if (effScoring === 'winner_only' && game.allowMultiWinner && meta?.winType) {
      winnerLabel = `${String(meta.winType).trim()} · ${winners[0].name}`;
    } else {
      winnerLabel = winners[0].name;
    }
  } else {
    winnerLabel = cleanedPlayers[0].name;
  }

  const validScores = cleanedPlayers.map((p) => p.score).filter((s) => s !== null && !isNaN(s));
  const topScore = validScores.length > 0
    ? (game.lowestWins ? Math.min(...validScores) : Math.max(...validScores))
    : null;
  const isEditing = Boolean(draft.editingMatchId);
  const originalId = draft.editingMatchId || null;
  const originalSource = draft.editingOriginalSource || 'local';
  const createdAtMs = isEditing && draft.editingCreatedAtMs ? Number(draft.editingCreatedAtMs) : Date.now();

  // El resumen de cierre v1.6 reconstruye antes/después respetando el filtro activo de Sincronizar
  const hasSheetsConfigured = Boolean(syncState.apiUrl || getSavedSheetsUrl());

  const record = {
    id: isEditing ? originalId : ('lud_' + createdAtMs),
    source: syncState.connected ? 'sheets' : 'local',
    date: draft.date || todayISO(),
    createdAtMs,
    gameId: game.id,
    gameName: game.name,
    scoringType: effScoring,
    duration: Number(draft.duration) || 0,
    extraLabel,
    winnerLabel,
    topScore,
    notes: (draft.notes || '').trim(),
    meta,
    players: cleanedPlayers,
  };

  const upsertLocalRecord = (rec, replaceId = null) => {
    if (replaceId) {
      const idx = matchHistory.findIndex((m) => m.id === replaceId);
      if (idx >= 0) matchHistory[idx] = rec;
      else matchHistory.unshift(rec);
    } else {
      matchHistory.unshift(rec);
    }
    matchHistory.sort((a, b) => matchChronoKey(b).localeCompare(matchChronoKey(a)));
    saveHistoryLocal();
    rebuildFrequentPlayersFromHistory();
  };

  syncState.isSaving = true;
  renderLogTab();

  let savedOk = false;
  try {
    if (syncState.connected && syncState.apiUrl) {
      let data;
      if (isEditing && originalSource === 'sheets' && (Number(syncState.serverVersion) || 0) >= 2.2) {
        data = await fetchSheetsJson(syncState.apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'upsert', pin: syncState.pin || '', replaceId: originalId, match: record }),
        });
      } else {
        if (isEditing && originalSource === 'sheets') {
          await fetchSheetsJson(syncState.apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ action: 'delete', pin: syncState.pin || '', partidaId: originalId }),
          });
        }
        data = await fetchSheetsJson(syncState.apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'save', pin: syncState.pin || '', match: record }),
        });
      }
      record.id = String(data.partidaId || record.id);
      record.source = 'sheets';
      delete record.pendingSync;
      delete record.pendingReplaceId;
      upsertLocalRecord(record, isEditing ? originalId : null);
      showToast(isEditing ? 'Cambios guardados en Google Sheets' : 'Partida guardada en Google Sheets', 'success');
    } else {
      if (hasSheetsConfigured) {
        record.pendingSync = true;
        if (isEditing && originalSource === 'sheets') record.pendingReplaceId = originalId;
      }
      upsertLocalRecord(record, isEditing ? originalId : null);
      showToast(
        hasSheetsConfigured
          ? (isEditing ? 'Cambios guardados en cola offline' : 'Guardada en cola offline (se subirá al conectar)')
          : (isEditing ? 'Cambios guardados en este dispositivo' : 'Partida guardada en este dispositivo'),
        'success'
      );
    }
    savedOk = true;
  } catch (err) {
    console.error('Error guardando partida:', err);
    record.source = 'local';
    record.pendingSync = true;
    if (isEditing && originalSource === 'sheets') record.pendingReplaceId = originalId;
    upsertLocalRecord(record, isEditing ? originalId : null);
    activateLocalMode('Sin conexión con Sheets. Guardado en cola offline.');
    showToast('Sin conexión · guardada en cola offline', 'danger');
    savedOk = true;
  } finally {
    syncState.isSaving = false;
    if (savedOk) {
      // Reinicia borrador manteniendo juego y nombres de jugadores
      const keepNames = draft.players.map((p) => p.name);
      const keepGameId = draft.gameId;
      resetAllCalculators();
      if (!isEditing && (matchTimer.running || getTimerElapsedMs() > 0)) {
        matchTimer = { running: false, startedAtMs: null, elapsedMs: 0, gameId: '' };
        uiState.timerOpen = false;
        if (typeof saveTimerLocal === 'function') saveTimerLocal();
        if (typeof ensureTimerTick === 'function') ensureTimerTick();
      }
      let nextGameToLoad = keepGameId;
      let nextPlayersList = keepNames;
      let autoFinishTournamentId = '';
      if (!isEditing && activeVelada && activeVelada.id && typeof computeTournamentState === 'function') {
        const liveT = computeTournamentState(activeVelada.id);
        if (liveT) {
          if (Array.isArray(activeVelada.players) && activeVelada.players.length > 0) {
            nextPlayersList = [...activeVelada.players];
          }
          if (liveT.isComplete && (liveT.config.mode === 'grand_prix' || liveT.config.mode === 'series' || (liveT.config.mode === 'cup' && liveT.config.targetRounds > 0))) {
            autoFinishTournamentId = activeVelada.id;
            activeVelada = null;
            saveActiveVeladaLocal();
          } else if (liveT.nextGameId) {
            nextGameToLoad = liveT.nextGameId;
          }
        }
      }

      draft = createEmptyDraft(nextGameToLoad);
      draft.players = nextPlayersList.map((n) => ({ name: n, score: '', winner: false, tag: '' }));
      applyCoopSmartDefaultsToDraft(getGameById(nextGameToLoad));
      saveDraftLocal();
      renderSyncBadge();
      updateNavBadge();
      if (isEditing) {
        switchTab('history', { resetScroll: true });
      } else {
        renderLogTab();
        if (autoFinishTournamentId && typeof openTournamentPodiumModal === 'function') {
          setTimeout(() => openTournamentPodiumModal(autoFinishTournamentId, { isFreshFinish: true }), 180);
        } else {
          if (nextGameToLoad !== keepGameId) {
            showToast(`Siguiente ronda: ${getGameById(nextGameToLoad).name}`, 'neutral');
          }
          setTimeout(() => openPostMatchRecapModal(record, null, { isFreshSave: true }), 160);
        }
      }
    } else {
      renderLogTab();
    }
  }
}



// =========================================================================
// 9B. TARJETA DE CIERRE POST-PARTIDA v1.6 (TÉCNICO SUIZO · SYNC-SCOPE · ELO + MAESTRÍA)
// =========================================================================
function captureBadgesSnapshot(badgesData, targetGameId) {
  const map = {};
  if (!badgesData) return map;
  const addList = (list) => {
    if (!Array.isArray(list)) return;
    list.forEach((b) => {
      if (!b || !b.id) return;
      map[b.id] = {
        id: b.id,
        title: b.title || '',
        tier: b.tier || 'gold',
        symbol: b.symbol || 'trophy',
        metric: b.metric || '',
        isTeamBadge: Boolean(b.isTeamBadge),
        holders: Array.isArray(b.holders) ? [...b.holders] : [],
      };
    });
  };
  if (Array.isArray(badgesData)) {
    addList(badgesData);
  } else {
    addList(badgesData.globalBadges);
    const gSec = (badgesData.gameSections || []).find((s) => s && s.game && s.game.id === targetGameId);
    if (gSec) addList(gSec.badges);
  }
  return map;
}

function doesRecordFitStatsScope(record, scopeRes) {
  if (!record || !scopeRes || !scopeRes.active) return false;
  const pKeys = [...new Set((record.players || []).map((p) => normName(p.name)).filter(Boolean))];
  if (pKeys.length === 0) return false;
  if (!pKeys.every((k) => scopeRes.enabledKeysSet.has(k))) return false;
  if (scopeRes.mode === 'exact') {
    return scopeRes.enabledKeysSet.size > 0 && pKeys.length === scopeRes.enabledKeysSet.size;
  }
  if (scopeRes.mode === 'group3') {
    return pKeys.length >= 3;
  }
  return true;
}

function buildPostMatchRecapData(record, opts = {}) {
  const game = opts.game || getGameById(record.gameId);
  const scopeRes = typeof getStatsScopeResolution === 'function'
    ? getStatsScopeResolution()
    : { active: false, label: '', filteredMatches: matchHistory };
  const recordFitsScope = doesRecordFitStatsScope(record, scopeRes);
  const hasSyncScopeOption = Boolean(scopeRes.active && recordFitsScope);
  const useSyncScope = opts.useSyncScope !== undefined
    ? Boolean(opts.useSyncScope && hasSyncScopeOption)
    : hasSyncScopeOption;

  const rawPool = useSyncScope ? (scopeRes.filteredMatches || []) : (matchHistory || []);
  const chronoPool = [...rawPool];
  if (!chronoPool.some((m) => m && m.id === record.id)) {
    chronoPool.push(record);
  }
  chronoPool.sort((a, b) => matchChronoKey(a).localeCompare(matchChronoKey(b)) || String(a.id || '').localeCompare(String(b.id || '')));

  const recIdx = chronoPool.findIndex((m) => m && m.id === record.id);
  const matchesBefore = recIdx > 0 ? chronoPool.slice(0, recIdx) : [];
  const matchesUpTo = recIdx >= 0 ? chronoPool.slice(0, recIdx + 1) : [record];
  const scoringType = getMatchScoringType(record);
  const isCoop = scoringType === 'coop';

  // 1) Elo (antes / después dentro del scope activo)
  const postRatings = !isCoop && typeof computeRatingSystem === 'function'
    ? computeRatingSystem(matchesUpTo, { includeTimeline: false, includeByMatch: true, maxHistory: 0 })
    : { byMatch: {}, byKey: {} };
  const matchEloMap = postRatings.byMatch?.[record.id] || {};

  // 2) Maestría Global (antes / después dentro del mismo scope!)
  const hasMastery = !isCoop && typeof computeMasterySystem === 'function';
  const preM = hasMastery && matchesBefore.length > 0
    ? computeMasterySystem(matchesBefore, { includeTimeline: false })
    : { byKey: {} };
  const postM = hasMastery
    ? computeMasterySystem(matchesUpTo, { includeTimeline: false })
    : { byKey: {} };

  // 3) Maestría específica de ESTE juego (sellos por juego antes / después)
  const gameMatchesBefore = matchesBefore.filter((m) => m.gameId === game.id);
  const gameMatchesUpTo = matchesUpTo.filter((m) => m.gameId === game.id);
  const preGameM = hasMastery && gameMatchesBefore.length > 0
    ? computeMasterySystem(gameMatchesBefore, { gameId: game.id, includeTimeline: false })
    : { byKey: {} };
  const postGameM = hasMastery && gameMatchesUpTo.length > 0
    ? computeMasterySystem(gameMatchesUpTo, { gameId: game.id, includeTimeline: false })
    : { byKey: {} };

  const masteryPromotions = [];
  const milestones = [];
  let hasMajorCelebration = false;

  const eloRows = (record.players || []).map((pl) => {
    const key = normName(pl.name);
    const rInfo = matchEloMap[key] || null;
    const st = postRatings.byKey?.[key] || null;
    const rankTr = rInfo ? getRankTransitionInfo(rInfo.rankBefore, rInfo.rankAfter) : null;

    const mPrev = preM.byKey?.[key] || null;
    const mPost = postM.byKey?.[key] || null;
    let mChange = 'same'; // 'up' | 'down' | 'new' | 'same'
    if (mPost) {
      if (!mPrev || mPrev.plays < 1) {
        mChange = 'new';
      } else if (mPost.grade.order > mPrev.grade.order) {
        mChange = 'up';
      } else if (mPost.grade.order < mPrev.grade.order) {
        mChange = 'down';
      }
    }

    const masteryInfo = mPost ? {
      prevGrade: mPrev ? mPrev.grade : null,
      grade: mPost.grade,
      prevIndex: mPrev ? mPrev.index : mPost.index,
      index: mPost.index,
      indexDelta: mPrev ? (mPost.index - mPrev.index) : 0,
      prevProgressPct: mPrev ? (mPrev.grade.id === mPost.grade.id ? mPrev.progressPct : (mChange === 'up' ? 0 : 100)) : 0,
      progressPct: mPost.progressPct,
      nextGrade: mPost.nextGrade,
      ptsToNext: mPost.ptsToNext,
      evolvedTitle: mPost.evolvedTitle,
      prevTitle: mPrev ? mPrev.evolvedTitle : mPost.evolvedTitle,
      change: mChange,
      playsBefore: mPrev ? mPrev.plays : 0,
    } : null;

    if (masteryInfo && masteryInfo.change === 'up' && masteryInfo.playsBefore >= 1) {
      masteryPromotions.push({
        name: pl.name,
        key,
        prevGradeId: masteryInfo.prevGrade.id,
        prevGrade: masteryInfo.prevGrade,
        newGrade: masteryInfo.grade,
        evolvedTitle: masteryInfo.evolvedTitle,
        prevIndex: masteryInfo.prevIndex,
        newIndex: masteryInfo.index,
      });
      hasMajorCelebration = true;
    } else if (masteryInfo && masteryInfo.change === 'same' && masteryInfo.playsBefore >= 3 && masteryInfo.evolvedTitle !== masteryInfo.prevTitle) {
      milestones.push({
        tone: 'violet',
        icon: 'star',
        title: `Estilo evolucionado · ${pl.name}`,
        detail: `Ahora es ${masteryInfo.evolvedTitle} (${masteryInfo.grade.id} · ${masteryInfo.index}/100)`,
      });
    }

    // Ascenso de sello individual en ESTE juego concreto
    const gPrev = preGameM.byKey?.[key] || null;
    const gPost = postGameM.byKey?.[key] || null;
    if (gPrev && gPost && gPrev.plays >= 1 && gPost.grade.order > gPrev.grade.order) {
      milestones.push({
        tone: 'violet',
        icon: 'seal',
        title: `Sello ${gPost.grade.id} en ${game.name} · ${pl.name}`,
        detail: `Sube de ${gPrev.grade.id} a ${gPost.grade.id} (${gPost.index}/100 en este juego)`,
        sealGrade: gPost.grade,
      });
      hasMajorCelebration = true;
    }

    return {
      name: pl.name,
      key,
      score: pl.score,
      winner: Boolean(pl.winner),
      rank: pl.rank,
      tag: pl.tag || '',
      rInfo,
      rankTr,
      masteryInfo,
      currentStreak: st ? st.currentStreak : 0,
    };
  });

  // 4) Cambios de liderato y subidas de puesto
  const newLeaders = eloRows.filter((r) => r.rankTr && r.rankTr.becameLeader);
  const climbers = eloRows.filter((r) => r.rankTr && r.rankTr.promoted && !r.rankTr.becameLeader);
  if (newLeaders.length > 0) {
    newLeaders.forEach((r) => {
      milestones.push({
        tone: 'gold',
        icon: 'crown',
        title: `${r.name} toma el liderato (#1)`,
        detail: `Sube del puesto #${r.rankTr.prev} al #1${useSyncScope ? ` en ${scopeRes.label}` : ' del Ranking global'}`,
      });
    });
    hasMajorCelebration = true;
  } else if (climbers.length > 0) {
    climbers.slice(0, 2).forEach((r) => {
      milestones.push({
        tone: 'emerald',
        icon: 'up',
        title: `${r.name} sube al puesto #${r.rankTr.next}`,
        detail: `Adelanta posición desde el #${r.rankTr.prev}`,
      });
    });
  }

  // 5) Récord histórico del juego (o 4 Sirenas en Sea Salt & Paper)
  let prevGameBestScore = null;
  if (scoringType === 'points' && record.topScore !== null && record.topScore !== undefined && record.topScore !== '') {
    gameMatchesBefore.forEach((hm) => {
      (hm.players || []).forEach((hp) => {
        if (hp.score !== null && hp.score !== undefined && hp.score !== '' && !isNaN(hp.score)) {
          const v = Number(hp.score);
          if (prevGameBestScore === null || (game.lowestWins ? v < prevGameBestScore : v > prevGameBestScore)) {
            prevGameBestScore = v;
          }
        }
      });
    });
  }
  if (isFourMermaidsMatch(record)) {
    milestones.push({
      tone: 'gold',
      icon: 'star',
      title: 'Victoria especial · 4 Sirenas',
      detail: `${record.winnerLabel} logra la jugada legendaria`,
    });
    hasMajorCelebration = true;
  } else if (scoringType === 'points' && prevGameBestScore !== null && record.topScore !== null && record.topScore !== undefined && record.topScore !== '') {
    const beatRecord = game.lowestWins
      ? Number(record.topScore) < prevGameBestScore
      : Number(record.topScore) > prevGameBestScore;
    if (beatRecord) {
      milestones.push({
        tone: 'gold',
        icon: 'star',
        title: `Nuevo récord en ${game.name}: ${record.topScore} pts`,
        detail: `Mejora la marca anterior (${prevGameBestScore} pts)`,
      });
      hasMajorCelebration = true;
    }
  }

  // 6) Insignias arrebatadas o recién conquistadas en la Sala de Trofeos
  if (matchesBefore.length >= 2 && typeof computeAllBadges === 'function') {
    try {
    const prevBadgesSnap = captureBadgesSnapshot(computeAllBadges(matchesBefore, null), game.id);
    const postBadgesSnap = captureBadgesSnapshot(computeAllBadges(matchesUpTo, null), game.id);
    const badgeDiffs = [];

    Object.values(postBadgesSnap).forEach((nb) => {
      if (nb.isTeamBadge) return;
      const prev = prevBadgesSnap[nb.id] || null;
      const prevHolders = prev ? prev.holders : [];
      const prevKeys = new Set(prevHolders.map((n) => normName(n)));
      const newKeys = new Set(nb.holders.map((n) => normName(n)));

      const gained = nb.holders.filter((n) => !prevKeys.has(normName(n)));
      const lost = prevHolders.filter((n) => !newKeys.has(normName(n)));
      if (gained.length === 0) return;

      const gainedTxt = formatHolderNames(gained);
      if (lost.length > 0) {
        badgeDiffs.push({
          prio: 1,
          tone: 'gold',
          icon: 'medal',
          title: `Insignia arrebatada: ${nb.title}`,
          detail: `${gainedTxt} se la quita a ${formatHolderNames(lost)} (${nb.metric})`,
          major: true,
        });
      } else if (prevHolders.length === 0) {
        badgeDiffs.push({
          prio: 2,
          tone: 'violet',
          icon: 'medal',
          title: `Nueva insignia: ${nb.title}`,
          detail: `${gainedTxt} estrena el título (${nb.metric})`,
          major: false,
        });
      }
    });

    badgeDiffs.sort((a, b) => a.prio - b.prio).slice(0, 2).forEach((bd) => {
      milestones.push({ tone: bd.tone, icon: bd.icon, title: bd.title, detail: bd.detail });
      if (bd.major) hasMajorCelebration = true;
    });
    } catch (badgeErr) {
      console.error('Error calculando diff de insignias en resumen:', badgeErr);
    }
  }

  // 7) Racha activa del ganador (3+ seguidas)
  const hotWinner = eloRows.find((r) => r.winner && r.currentStreak >= 3);
  if (hotWinner) {
    milestones.push({
      tone: 'ruby',
      icon: 'flame',
      title: `En racha: ${hotWinner.name} lleva ${hotWinner.currentStreak} seguidas`,
      detail: useSyncScope ? `Victorias consecutivas en ${scopeRes.label}` : 'Victorias consecutivas en partidas valoradas',
    });
  }

  // 8) Subida de Rango de Mesa
  if (typeof computeGamerRank === 'function') {
    const preRank = computeGamerRank(matchesBefore);
    const postRank = computeGamerRank(matchesUpTo);
    if (postRank && preRank && postRank.level > preRank.level) {
      milestones.push({
        tone: 'emerald',
        icon: 'rank',
        title: `¡Nuevo rango de mesa! Nv. ${postRank.level} · ${postRank.title}`,
        detail: `${postRank.totalPlays} partidas acumuladas · ${postRank.tagline}`,
      });
      hasMajorCelebration = true;
    }
  }

  return {
    game,
    eloRows,
    hasElo: eloRows.some((r) => Boolean(r.rInfo)),
    hasMastery: eloRows.some((r) => Boolean(r.masteryInfo)),
    masteryPromotions,
    milestones,
    hasMajorCelebration,
    hasSyncScopeOption,
    useSyncScope,
    scopeLabel: scopeRes.label || 'Grupo activo',
  };
}

function animatePostMatchRecapNumbers() {
  const bodyEl = document.getElementById('modal-body');
  if (!bodyEl) return;

  const eloNodes = Array.from(bodyEl.querySelectorAll('[data-recap-elo-anim]'));
  const idxNodes = Array.from(bodyEl.querySelectorAll('[data-recap-idx-anim]'));
  const progBars = Array.from(bodyEl.querySelectorAll('[data-recap-bar-target]'));

  requestAnimationFrame(() => {
    progBars.forEach((bar) => {
      const target = bar.dataset.recapBarTarget;
      if (target !== undefined) bar.style.width = `${target}%`;
    });
  });

  if (eloNodes.length === 0 && idxNodes.length === 0) {
    bodyEl.querySelectorAll('.recap-delta-pop').forEach((el) => el.classList.add('is-revealed'));
    return;
  }

  const startTs = performance.now();
  const dur = 460;

  const step = (now) => {
    const t = Math.min(1, (now - startTs) / dur);
    const eased = 1 - Math.pow(1 - t, 3);

    eloNodes.forEach((node) => {
      const fromPts = Number(node.dataset.fromPts);
      const toPts = Number(node.dataset.toPts);
      if (isNaN(fromPts) || isNaN(toPts)) return;
      const curPts = fromPts + (toPts - fromPts) * eased;
      node.textContent = formatRatingNote(curPts);
    });

    idxNodes.forEach((node) => {
      const fromI = Number(node.dataset.fromIdx);
      const toI = Number(node.dataset.toIdx);
      if (isNaN(fromI) || isNaN(toI)) return;
      const curI = Math.round(fromI + (toI - fromI) * eased);
      node.textContent = String(curI);
    });

    if (t < 1) {
      requestAnimationFrame(step);
    } else {
      bodyEl.querySelectorAll('.recap-delta-pop').forEach((el) => el.classList.add('is-revealed'));
    }
  };
  requestAnimationFrame(step);
}

function openPostMatchRecapModal(record, initialRecap = null, opts = {}) {
  if (!record) return;
  const isFreshSave = Boolean(opts.isFreshSave);
  let activeUseSync = opts.useSyncScope !== undefined ? Boolean(opts.useSyncScope) : undefined;
  let celebratedOnce = false;

  const crownFilledSvg = (cls = 'w-3.5 h-3.5') =>
    `<svg class="${cls} shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 18h18v2H3v-2Zm0-2L5 7l4.8 4.2L12 5l2.2 6.2L19 7l2 9H3Z"/></svg>`;

  const renderRecap = () => {
    const recap = (initialRecap && activeUseSync === undefined)
      ? initialRecap
      : buildPostMatchRecapData(record, { useSyncScope: activeUseSync });
    activeUseSync = recap.useSyncScope;

    const g = recap.game || getGameById(record.gameId);
    const isCoop = getMatchScoringType(record) === 'coop';
    const hasPromos = Array.isArray(recap.masteryPromotions) && recap.masteryPromotions.length > 0;
    const winners = (record.players || []).filter((p) => p.winner);
    const hasScore = record.topScore !== null && record.topScore !== undefined && record.topScore !== '';
    const winCondText = !hasScore && record.meta?.winType ? String(record.meta.winType) : '';

    const milestoneIconHtml = (ms) => {
      const toneMap = {
        gold:    { bg: 'rgba(245, 158, 11, 0.14)', col: '#B45309' },
        emerald: { bg: 'rgba(16, 185, 129, 0.14)', col: '#047857' },
        violet:  { bg: 'rgba(124, 58, 237, 0.14)', col: '#6D28D9' },
        ruby:    { bg: 'rgba(225, 29, 72, 0.14)',  col: '#BE123C' },
      };
      const t = toneMap[ms.tone] || toneMap.gold;
      const svgMap = {
        crown: crownFilledSvg('w-4 h-4'),
        flame: flameIconSvg('w-4 h-4'),
        up: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>`,
        star: `<span class="star-glyph text-sm leading-none">★</span>`,
        medal: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`,
        seal: ms.sealGrade
          ? `<span class="font-display text-xs font-extrabold" style="color:${ms.sealGrade.color};">${esc(ms.sealGrade.id)}</span>`
          : gameIconSvg(g.icon, 'w-4 h-4'),
        rank: `<span class="font-display text-[11px] font-extrabold">NV</span>`,
      };
      return `<span class="recap-ms-v16-ico" style="background:${t.bg}; color:${t.col};">${svgMap[ms.icon] || svgMap.star}</span>`;
    };

    const scopeBarHtml = recap.hasSyncScopeOption ? `
      <div class="ghs-scope-bar">
        <button type="button" data-rc-scope="sync"
          class="btn-tap ghs-scope-btn ${recap.useSyncScope ? 'is-active' : ''}">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>
          <span class="truncate">${esc(recap.scopeLabel)}</span>
        </button>
        <button type="button" data-rc-scope="all"
          class="btn-tap ghs-scope-btn ${!recap.useSyncScope ? 'is-active' : ''}">
          <span>Global</span>
        </button>
      </div>
    ` : '';

    const masteryPromosHtml = hasPromos ? `
      <div class="space-y-2.5">
        ${recap.masteryPromotions.map((mp, idx) => `
          <div class="recap-promo-v16 ${mp.newGrade.cls}"
            style="--mg-col:${mp.newGrade.color}; --mg-aura:${mp.newGrade.aura}; animation-delay:${idx * 90}ms;">
            <div class="mastery-top-rail" style="background:${mp.newGrade.rail};" aria-hidden="true"></div>
            <div class="recap-promo-sheen" aria-hidden="true"></div>
            <div class="flex items-center justify-between gap-2.5 relative z-10">
              <div class="min-w-0">
                <div class="recap-promo-eyebrow" style="color:${mp.newGrade.colorLight};">
                  <span class="star-glyph text-[11px]">★</span>
                  <span>Ascenso de Maestría</span>
                </div>
                <div class="recap-promo-title truncate">
                  ${esc(mp.name)} sube a Rango ${esc(mp.newGrade.id)}
                </div>
                <div class="text-[11px] font-semibold text-white/80 truncate mt-0.5 tabular-nums">
                  <strong style="color:${mp.newGrade.colorLight};">${esc(mp.evolvedTitle)}</strong> · <span class="font-mono-num" data-recap-idx-anim="1" data-from-idx="${mp.prevIndex}" data-to-idx="${mp.newIndex}">${mp.prevIndex}</span><span class="font-mono-num opacity-65">/100</span>
                </div>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <div class="recap-crest-old">
                  ${renderMasteryCrestSvg(mp.prevGradeId, `rpPrev_${mp.key}`, 'w-9 h-9 opacity-60')}
                </div>
                <span class="text-white/55 font-extrabold text-xs">→</span>
                <div class="mastery-crest-stage recap-crest-pop ${mp.newGrade.cls}">
                  ${renderMasteryCrestSvg(mp.newGrade.id, `rpNew_${mp.key}`, 'w-14 h-14')}
                </div>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    ` : '';

    const playersImpactHtml = (recap.hasElo || recap.hasMastery) ? `
      <div class="space-y-2">
        <div class="flex items-center justify-between px-0.5">
          <span class="text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Impacto en mesa</span>
          <span class="text-[10.5px] font-semibold text-inkMuted dark:text-white/45">Elo · Maestría C–SS</span>
        </div>
        <div class="space-y-2">
          ${recap.eloRows.map((row, idx) => {
            const r = row.rInfo;
            const m = row.masteryInfo;
            const pCol = getPlayerColor(row.name);
            const dCls = r ? (r.delta > 0 ? 'is-pos' : r.delta < 0 ? 'is-neg' : 'is-flat') : 'is-flat';
            const dTxt = r ? formatRatingDelta(r.delta, r.hitCap) : '';
            const rankBadge = r ? renderRankChangeBadgeHtml(r.rankBefore, r.rankAfter) : '';
            const gradeShiftHtml = m && m.change === 'up' && m.prevGrade
              ? `<span class="recap-mshift is-up font-mono-num">▲ ${esc(m.prevGrade.id)}→${esc(m.grade.id)}</span>`
              : (m && m.change === 'down' && m.prevGrade
                  ? `<span class="recap-mshift is-down font-mono-num">▼ ${esc(m.prevGrade.id)}→${esc(m.grade.id)}</span>`
                  : '');

            return `
              <div class="recap-player-card-v16 recap-stagger-in ${row.winner ? 'is-winner' : ''}"
                style="--row-col:${pCol}; animation-delay:${70 + idx * 55}ms;">
                <div class="flex items-center justify-between gap-2.5">
                  <div class="flex items-center gap-2.5 min-w-0 flex-1">
                    ${renderPlayerAvatarHtml(row.name, 'w-9 h-9 text-[10.5px] shrink-0')}
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center gap-1.5 min-w-0">
                        ${row.winner ? `<span class="text-goldBrand shrink-0">${crownFilledSvg('w-3.5 h-3.5')}</span>` : ''}
                        <span class="font-display text-sm font-extrabold text-ink dark:text-white truncate">${esc(row.name)}</span>
                        ${row.score !== null && row.score !== undefined && row.score !== '' ? `<span class="font-mono-num text-[11px] font-extrabold text-emeraldBrand dark:text-emerald-400 tabular-nums shrink-0">${row.score} pts</span>` : ''}
                      </div>
                      ${r ? `
                        <div class="flex items-center gap-1.5 text-[11px] font-semibold text-inkMuted dark:text-white/55 mt-0.5 flex-wrap">
                          <span class="font-mono-num tabular-nums">${formatRatingNote(r.before)}</span>
                          <span class="text-inkMuted/60 dark:text-white/35">→</span>
                          <strong class="font-mono-num text-ink dark:text-white tabular-nums" data-recap-elo-anim="1" data-from-pts="${r.before}" data-to-pts="${r.after}">${formatRatingNote(r.before)}</strong>
                          ${r.rankAfter ? `<span class="font-mono-num text-[10px] text-inkMuted/75 dark:text-white/45">· #${r.rankAfter}</span>` : ''}
                        </div>
                      ` : ''}
                    </div>
                  </div>
                  ${r ? `
                    <div class="flex flex-col items-end gap-0.5 shrink-0">
                      <span class="rating-delta-chip is-lg recap-delta-pop ${dCls}">${esc(dTxt)}</span>
                      ${rankBadge}
                    </div>
                  ` : ''}
                </div>

                ${m ? `
                  <div class="recap-mastery-strip">
                    <div class="flex items-center justify-between gap-2">
                      <div class="flex items-center gap-1.5 min-w-0">
                        ${renderMasteryLetterPillHtml(m.grade.id, 'is-xs')}
                        <span class="recap-m-title truncate">${esc(m.evolvedTitle)}</span>
                        ${gradeShiftHtml}
                      </div>
                      <div class="font-mono-num text-[10.5px] font-bold tabular-nums shrink-0 flex items-center gap-1">
                        <span class="text-ink dark:text-white" data-recap-idx-anim="1" data-from-idx="${m.prevIndex}" data-to-idx="${m.index}">${m.prevIndex}</span><span class="text-inkMuted/70 dark:text-white/40">/100</span>
                        ${m.indexDelta !== 0 ? `<span class="text-[9.5px] font-extrabold ${m.indexDelta > 0 ? 'text-emeraldBrand dark:text-emerald-400' : 'text-coralBrand'}">${m.indexDelta > 0 ? `+${m.indexDelta}` : m.indexDelta}</span>` : ''}
                      </div>
                    </div>
                    <div class="recap-mastery-bar-track">
                      <div class="recap-mastery-bar-fill" style="width:${m.prevProgressPct}%; background:${m.grade.rail};" data-recap-bar-target="${Math.max(5, m.progressPct)}"></div>
                    </div>
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    ` : (record.players.length > 0 ? `
      <div class="flex flex-wrap gap-1.5 justify-center">
        ${record.players.map((pl) => `
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 text-ink dark:text-white">
            ${renderPlayerAvatarHtml(pl.name, 'w-5 h-5 text-[8.5px]')}
            <span>${esc(pl.name)}</span>
            ${pl.score !== null && pl.score !== undefined && pl.score !== '' ? `<strong class="font-mono-num text-emeraldBrand dark:text-emerald-400 tabular-nums">${pl.score}</strong>` : ''}
          </span>
        `).join('')}
      </div>
    ` : '');

    const milestonesHtml = recap.milestones.length > 0 ? `
      <div class="space-y-2">
        <div class="px-0.5 text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">
          Hitos de esta partida
        </div>
        <div class="space-y-2">
          ${recap.milestones.map((ms, idx) => `
            <div class="recap-ms-v16 recap-stagger-in is-${ms.tone}" style="animation-delay:${155 + idx * 60}ms;">
              ${milestoneIconHtml(ms)}
              <div class="min-w-0 flex-1">
                <div class="font-display text-xs font-extrabold text-ink dark:text-white leading-snug">${esc(ms.title)}</div>
                <div class="text-[11px] font-medium text-inkMuted dark:text-white/60 leading-snug mt-0.5">${esc(ms.detail)}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    ` : '';

    const metaParts = [
      formatDisplayDate(record.date, record.createdAtMs),
      record.duration ? `${record.duration} min` : '',
      (typeof normalizeTakeTimeLegacyExtraText === 'function' ? normalizeTakeTimeLegacyExtraText(record.extraLabel, record) : (record.extraLabel || '')),
    ].filter(Boolean);

    const bodyHtml = `
      <div class="space-y-3.5">
        <div class="recap-hero-v16 recap-hero-enter cover-sheen" style="--g-c1:${g.color}; --g-c2:${g.color2 || g.color};">
          <div class="ghs-hero-rail" style="background: linear-gradient(90deg, ${g.color}, ${g.color2 || g.color});"></div>
          <div class="cover-watermark">${gameIconSvg(g.icon, 'w-24 h-24')}</div>

          <div class="flex items-center justify-between gap-2.5 relative z-10">
            <div class="flex items-center gap-3 min-w-0">
              <div class="recap-hero-ico shrink-0" style="--g-c1:${g.color};">
                ${gameIconSvg(g.icon, 'w-6 h-6')}
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <div class="recap-hero-title truncate">${esc(record.gameName)}</div>
                  ${record.meta?.veladaName ? `<span class="recap-velada-chip truncate">${esc(record.meta.veladaName)}</span>` : ''}
                </div>
                <div class="text-[11px] font-medium text-white/70 mt-0.5 truncate">
                  ${esc(metaParts.join(' · '))}
                </div>
              </div>
            </div>
          </div>

          <div class="recap-hero-winner relative z-10">
            <div class="flex items-center gap-2.5 min-w-0">
              ${!isCoop && winners.length > 0 ? `
                <div class="recap-win-avatars shrink-0">
                  ${winners.slice(0, 2).map((w) => renderPlayerAvatarHtml(w.name, 'w-9 h-9 text-[10.5px] ring-2 ring-amber-300/60')).join('')}
                </div>
              ` : `
                <div class="w-9 h-9 rounded-full bg-emeraldBrand/25 border border-emerald-400/40 flex items-center justify-center text-emerald-300 shrink-0">
                  ${crownFilledSvg('w-4 h-4')}
                </div>
              `}
              <div class="min-w-0">
                <div class="recap-winner-eyebrow">
                  ${!isCoop ? crownFilledSvg('w-3 h-3') : ''}
                  <span>${isCoop ? 'Resultado del equipo' : 'Campeón en mesa'}</span>
                </div>
                <div class="font-display text-base font-extrabold text-white truncate leading-tight mt-0.5">
                  ${esc(record.winnerLabel || '—')}
                </div>
              </div>
            </div>

            ${hasScore ? `
              <div class="recap-hero-score shrink-0">
                <span class="font-display text-lg font-extrabold text-amber-200 tabular-nums leading-none">${record.topScore}</span>
                <span class="font-mono-num text-[9.5px] font-bold text-amber-200/75 ml-0.5">pts</span>
              </div>
            ` : (winCondText ? `
              <span class="recap-wincond-chip shrink-0 truncate">
                ${esc(winCondText)}
              </span>
            ` : '')}
          </div>
        </div>

        ${scopeBarHtml}
        ${masteryPromosHtml}
        ${playersImpactHtml}
        ${milestonesHtml}
      </div>
    `;

    openModal({
      title: isFreshSave ? 'Partida registrada' : 'Resumen de partida',
      subtitle: isFreshSave
        ? (syncState.connected ? 'Sincronizada con Google Sheets ✓' : 'Guardada en este dispositivo ✓')
        : `${record.gameName} · ${formatDisplayDate(record.date, record.createdAtMs)}`,
      bodyHtml,
      actions: [
        ...(hasMatchBreakdown(record) ? [{
          label: getMatchBreakdownKind(record) === 'coop' ? 'Expediente' : 'Desglose',
          html: `<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 10h18M9 10v10"/></svg><span>${getMatchBreakdownKind(record) === 'coop' ? 'Expediente' : 'Desglose'}</span>`,
          ariaLabel: getMatchBreakdownButtonLabel(record).replace(/\s*→$/, ''),
          className: 'btn-tap inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/15 text-ink dark:text-white',
          keepOpen: true,
          onClick: () => {
            rbdHaptic(6);
            pushCurrentModalToStack(() => openPostMatchRecapModal(record, null, { isFreshSave, useSyncScope: activeUseSync }));
            openHarmoniesBreakdownModal(record.id);
          },
        }] : []),
        {
          label: 'Compartir PNG',
          className: 'btn-tap px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/15 text-ink dark:text-white',
          keepOpen: true,
          onClick: () => {
            pushCurrentModalToStack(() => openPostMatchRecapModal(record, null, { isFreshSave, useSyncScope: activeUseSync }));
            ensureShareAndRun('openShareMatchPngModal', record.id);
          },
        },
        {
          label: 'Listo',
          className: 'btn-tap px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-pine dark:bg-emeraldBrand text-white',
        },
      ],
    });

    const bodyEl = document.getElementById('modal-body');
    if (bodyEl) {
      bodyEl.onclick = (e) => {
        const scBtn = e.target.closest('[data-rc-scope]');
        if (!scBtn) return;
        const nextSync = scBtn.dataset.rcScope === 'sync';
        if (nextSync !== activeUseSync) {
          activeUseSync = nextSync;
          try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
          renderRecap();
        }
      };
    }

    requestAnimationFrame(() => animatePostMatchRecapNumbers());

    if (!celebratedOnce && isFreshSave) {
      celebratedOnce = true;
      if (hasPromos) {
        try { if (navigator.vibrate) navigator.vibrate([14, 55, 24]); } catch (e) {}
        setTimeout(() => launchCelebrationSparkles(), 140);
      } else if (recap.hasMajorCelebration) {
        try { if (navigator.vibrate) navigator.vibrate(14); } catch (e) {}
        setTimeout(() => launchCelebrationSparkles(), 140);
      }
    }
  };

  renderRecap();
}

function openMatchRecapModalById(matchId) {
  const m = (matchHistory || []).find((x) => x.id === matchId);
  if (!m) return;
  openPostMatchRecapModal(m, null, { isFreshSave: false });
}

const ROUND_BREAKDOWN_KINDS = new Set(['ssp', 'skullking', 'flip7', 'odin', 'sushigo']);
const ROUND_BREAKDOWN_GAME_MAP = {
  oceanos_de_papel: 'ssp',
  skull_king: 'skullking',
  flip_7: 'flip7',
  odin: 'odin',
  sushi_go: 'sushigo',
};

function rbdHaptic(ms = 6) {
  try {
    if (typeof tapHaptic === 'function') tapHaptic(ms);
    else if (navigator.vibrate) navigator.vibrate(ms);
  } catch (e) {}
}

function getMatchBreakdownKind(m) {
  if (!m || !m.meta) return null;
  const snapKind = m.meta.calcSnapshot?.kind;
  const snapState = m.meta.calcSnapshot?.state;
  if (ROUND_BREAKDOWN_KINDS.has(snapKind) && snapState && Array.isArray(snapState.players) && snapState.players.length > 0) {
    if (snapKind === 'skullking') {
      const hasAny = snapState.players.some((p) => Array.isArray(p.rounds) && p.rounds.some((rd) => rd?.active));
      if (hasAny) return 'rounds';
    } else if (snapKind === 'ssp') {
      const hasRounds = snapState.players.some((p) => Array.isArray(p.rounds) && p.rounds.length > 0);
      const hasMermaids = Number.isInteger(Number(snapState.mermaidsWinnerIdx)) && Number(snapState.mermaidsWinnerIdx) >= 0;
      if (hasRounds || hasMermaids) return 'rounds';
    } else if (snapKind === 'sushigo') {
      return 'rounds';
    } else {
      const hasRounds = snapState.players.some((p) => Array.isArray(p.rounds) && p.rounds.length > 0);
      if (hasRounds) return 'rounds';
    }
  }
  const bd = m.meta.breakdown;
  if (Array.isArray(bd) && bd.length > 0) {
    const bdKind = bd[0]?.kind || ROUND_BREAKDOWN_GAME_MAP[m.gameId] || null;
    if (ROUND_BREAKDOWN_KINDS.has(bdKind)) return 'rounds';
    return 'categories';
  }
  if (getMatchScoringType(m) === 'coop') {
    const g = getGameById(m.gameId);
    if (COOP_EXPEDIENTE_EXTRA_TYPES.has(g?.extraType) || m.meta.missionTo || m.meta.chapter || m.meta.level || m.meta.cures !== undefined || m.meta.outbreaks !== undefined || m.meta.lossReason || m.meta.playMode) {
      return 'coop';
    }
  }
  return null;
}

function hasMatchBreakdown(m) {
  return Boolean(getMatchBreakdownKind(m));
}

function getMatchBreakdownButtonLabel(m) {
  const k = getMatchBreakdownKind(m);
  if (k === 'rounds') return 'Ver desglose por rondas →';
  if (k === 'coop') return 'Ver expediente de misión →';
  return 'Ver desglose por categorías →';
}

function fmtSignedRoundPts(v, { showPlus = true } = {}) {
  const n = Number(v) || 0;
  if (n > 0) return showPlus ? `+${n}` : String(n);
  if (n < 0) return `−${Math.abs(n)}`;
  return '0';
}

function calcSkullKingSnapshotRound(rNum, rd) {
  if (!rd || !rd.active) return null;
  const bid = Math.max(0, Number(rd.bid) || 0);
  const won = Math.max(0, Number(rd.won) || 0);
  const bonus = (rd.extraBonus !== undefined || rd.skPirates || rd.mermaidSk)
    ? Math.max(0, (Number(rd.skPirates) || 0) * 30 + (rd.mermaidSk ? 50 : 0) + (Number(rd.extraBonus) || 0))
    : Math.max(0, Number(rd.bonus) || 0);
  const exact = bid === won;
  const pts = bid === 0
    ? (won === 0 ? 10 * rNum : -10 * rNum)
    : (exact ? (20 * bid + bonus) : (-10 * Math.abs(bid - won)));
  return { bid, won, bonus: exact && won > 0 ? bonus : 0, exact, pts };
}

function calcSushiSnapshotTotals(st) {
  const gyozaTable = [0, 1, 3, 6, 10, 15];
  const players = Array.isArray(st?.players) ? st.players : [];
  const nPlayers = players.length;
  const res = players.map(() => ({ rounds: [0, 0, 0], makiPts: [0, 0, 0], puddingPts: 0, total: 0 }));
  for (let r = 0; r < 3; r++) {
    const makis = players.map((p) => Number(p.rounds?.[r]?.maki) || 0);
    players.forEach((p, idx) => {
      const d = p.rounds?.[r] || {};
      const pts =
        Math.floor((Number(d.tempura) || 0) / 2) * 5 +
        Math.floor((Number(d.sashimi) || 0) / 3) * 10 +
        gyozaTable[Math.min(5, Math.max(0, Number(d.gyoza) || 0))] +
        (Number(d.n1) || 0) * 1 + (Number(d.n2) || 0) * 2 + (Number(d.n3) || 0) * 3 +
        (Number(d.w1) || 0) * 3 + (Number(d.w2) || 0) * 6 + (Number(d.w3) || 0) * 9;
      res[idx].rounds[r] = pts;
    });
    const maxMaki = Math.max(0, ...makis);
    if (maxMaki > 0) {
      const firsts = makis.map((v, i) => (v === maxMaki ? i : -1)).filter((i) => i >= 0);
      const firstPts = Math.floor(6 / firsts.length);
      firsts.forEach((i) => { res[i].rounds[r] += firstPts; res[i].makiPts[r] += firstPts; });
      if (firsts.length === 1) {
        const rem = makis.filter((v) => v < maxMaki);
        const secondMaki = rem.length ? Math.max(...rem) : 0;
        if (secondMaki > 0) {
          const seconds = makis.map((v, i) => (v === secondMaki ? i : -1)).filter((i) => i >= 0);
          const secondPts = Math.floor(3 / seconds.length);
          seconds.forEach((i) => { res[i].rounds[r] += secondPts; res[i].makiPts[r] += secondPts; });
        }
      }
    }
  }
  const puds = players.map((p) => Number(p.puddings) || 0);
  const maxP = Math.max(0, ...puds);
  const minP = puds.length ? Math.min(...puds) : 0;
  if (maxP > 0 && maxP !== minP) {
    const winners = puds.map((v, i) => (v === maxP ? i : -1)).filter((i) => i >= 0);
    const wPts = Math.floor(6 / winners.length);
    winners.forEach((i) => { res[i].puddingPts += wPts; });
    if (nPlayers >= 3) {
      const losers = puds.map((v, i) => (v === minP ? i : -1)).filter((i) => i >= 0);
      const lPts = -Math.floor(6 / losers.length);
      losers.forEach((i) => { res[i].puddingPts += lPts; });
    }
  }
  res.forEach((pp) => { pp.total = pp.rounds[0] + pp.rounds[1] + pp.rounds[2] + pp.puddingPts; });
  return res;
}

function detectRoundMatchStory(kind, players, rows, lowerWins, banner) {
  const comebackMin = { ssp: 10, skullking: 50, flip7: 40, odin: 4, sushigo: 8 }[kind] ?? 12;
  const minorComebackMin = { ssp: 16, skullking: 90, flip7: 60, odin: 6, sushigo: 12 }[kind] ?? 20;
  const clutchMarginMax = { ssp: 2, skullking: 10, flip7: 10, odin: 1, sushigo: 2 }[kind] ?? 3;
  const lastRoundComebackMin = { ssp: 6, skullking: 30, flip7: 25, odin: 3, sushigo: 5 }[kind] ?? 8;

  if (banner) {
    return {
      type: 'special',
      tone: 'gold',
      icon: '★',
      title: banner.title || 'Victoria directa',
      detail: banner.detail || banner.text,
      turningRoundIdx: -1,
      heroPlayerIdx: 0,
      minorComebacks: [],
    };
  }
  if (!Array.isArray(players) || players.length < 2 || !Array.isArray(rows) || rows.length < 2) return null;
  const winner = players[0];
  if (!winner || !winner.isWinner) return null;
  const winnersCount = players.filter((p) => p.isWinner).length;
  if (winnersCount !== 1) return null;

  const R = rows.length;
  const N = players.length;
  const minMinorRoundIdx = R >= 4 ? 2 : 1;
  const deficits = [];
  const ranks = [];
  let maxDeficit = 0;
  let maxDeficitRoundIdx = -1;
  let maxDeficitRank = 1;
  let ledEveryRound = true;
  let leadChanges = 0;
  let prevLeadIdx = -1;

  // Rastreo de remontadas fuertes sin victoria (umbral exigente para evitar ruido en rondas medias)
  const rivalTrack = players.map(() => ({ maxDef: 0, holeIdx: -1, prevDef: 0, best: null }));

  for (let r = 0; r < R; r++) {
    const cums = rows[r].cells.map((c) => Number(c.cum) || 0);
    const wCum = cums[0];
    const others = cums.slice(1);
    const bestOther = lowerWins ? Math.min(...others) : Math.max(...others);
    const deficit = lowerWins ? (wCum - bestOther) : (bestOther - wCum);
    const rank = others.filter((v) => (lowerWins ? v < wCum : v > wCum)).length + 1;

    deficits.push(deficit);
    ranks.push(rank);

    if (r < R - 1 && (deficit > maxDeficit || (deficit === maxDeficit && deficit > 0 && (rank > maxDeficitRank || r > maxDeficitRoundIdx)))) {
      maxDeficit = deficit;
      maxDeficitRoundIdx = r;
      maxDeficitRank = rank;
    }
    if (deficit > 0) ledEveryRound = false;

    const bestAll = lowerWins ? Math.min(...cums) : Math.max(...cums);
    const leaders = cums.map((v, i) => (v === bestAll ? i : -1)).filter((i) => i >= 0);
    if (leaders.length === 1) {
      if (prevLeadIdx >= 0 && leaders[0] !== prevLeadIdx) leadChanges += 1;
      prevLeadIdx = leaders[0];
    }

    for (let pIdx = 1; pIdx < N; pIdx++) {
      const tr = rivalTrack[pIdx];
      const myCum = cums[pIdx];
      const myDef = lowerWins ? (myCum - bestAll) : (bestAll - myCum);
      const isSoloLead = leaders.length === 1 && leaders[0] === pIdx;

      if (isSoloLead) {
        const isExplosiveOvertake = tr.prevDef >= comebackMin || tr.maxDef >= minorComebackMin;
        if (r >= minMinorRoundIdx && tr.prevDef > 0 && isExplosiveOvertake) {
          const cand = {
            roundIdx: r,
            playerIdx: pIdx,
            deficit: tr.maxDef,
            holeRoundIdx: tr.holeIdx,
            delta: rows[r].cells[pIdx]?.delta ?? null,
            label: rows[r].label,
            playerName: players[pIdx].name,
          };
          if (!tr.best || cand.deficit > tr.best.deficit || (cand.deficit === tr.best.deficit && cand.roundIdx > tr.best.roundIdx)) {
            tr.best = cand;
          }
        }
        tr.maxDef = 0;
        tr.holeIdx = -1;
      } else if (myDef === 0) {
        tr.maxDef = 0;
        tr.holeIdx = -1;
      } else if (myDef > tr.maxDef) {
        tr.maxDef = myDef;
        tr.holeIdx = r;
      }
      tr.prevDef = myDef;
    }
  }

  // Conservamos como máximo la remontada sin victoria más potente para no sobrecargar la tabla
  const allMinors = rivalTrack
    .slice(1)
    .map((tr) => tr.best)
    .filter(Boolean)
    .sort((a, b) => (b.deficit - a.deficit) || (b.roundIdx - a.roundIdx));
  const minorComebacks = allMinors.length > 0 ? [allMinors[0]] : [];

  const finalMargin = Math.abs((players[0].total || 0) - (players[1].total || 0));
  const wasTrailingBeforeLast = R >= 2 && deficits[R - 2] > 0;
  const lastLabel = rows[R - 1].label;

  let turningRoundIdx = -1;
  if (wasTrailingBeforeLast) {
    turningRoundIdx = R - 1;
  } else if (maxDeficit > 0 && maxDeficitRoundIdx >= 0) {
    let overtakeIdx = -1;
    for (let r = maxDeficitRoundIdx + 1; r < R; r++) {
      if (deficits[r] <= 0 && deficits[r - 1] > 0) overtakeIdx = r;
    }
    if (overtakeIdx >= 0) {
      turningRoundIdx = overtakeIdx;
    } else {
      let bestSwing = -Infinity;
      for (let r = maxDeficitRoundIdx + 1; r < R; r++) {
        const sw = deficits[r - 1] - deficits[r];
        if (sw > bestSwing) { bestSwing = sw; turningRoundIdx = r; }
      }
    }
  }

  const buildCounterDetail = (prevMc, winRoundIdx) => {
    const winLbl = rows[winRoundIdx]?.label || lastLabel;
    return `${prevMc.playerName} ${prevMc.label} → ${winner.name} ${winLbl}`;
  };

  if (maxDeficit >= comebackMin || (wasTrailingBeforeLast && maxDeficit >= lastRoundComebackMin)) {
    const priorMinors = minorComebacks.filter((mc) => mc.roundIdx < turningRoundIdx);
    if (priorMinors.length > 0 && turningRoundIdx >= 0) {
      const prevMc = priorMinors[priorMinors.length - 1];
      return {
        type: 'comeback',
        tone: 'violet',
        icon: '⚡',
        title: 'Contra-remontada',
        detail: buildCounterDetail(prevMc, turningRoundIdx),
        turningRoundIdx,
        heroPlayerIdx: 0,
        minorComebacks,
      };
    }

    const holeLabel = rows[maxDeficitRoundIdx]?.label || 'R1';
    const gapTxt = lowerWins ? `${maxDeficit} pts atrás` : `−${maxDeficit} pts`;
    let detail = '';
    if (wasTrailingBeforeLast && maxDeficitRank >= 3 && maxDeficitRoundIdx === R - 2) {
      detail = `de ${maxDeficitRank}.º (${gapTxt}) en ${lastLabel}`;
    } else if (wasTrailingBeforeLast && maxDeficitRoundIdx === R - 2) {
      detail = `de ${gapTxt} en ${lastLabel}`;
    } else if (wasTrailingBeforeLast) {
      detail = `de ${gapTxt} en ${holeLabel} · volcada en ${lastLabel}`;
    } else if (maxDeficitRank >= 3) {
      detail = `de ${maxDeficitRank}.º (${gapTxt}) en ${holeLabel}`;
    } else {
      detail = `de ${gapTxt} en ${holeLabel}`;
    }
    return {
      type: 'comeback',
      tone: 'violet',
      icon: '⚡',
      title: 'Remontada épica',
      detail,
      turningRoundIdx,
      heroPlayerIdx: 0,
      minorComebacks,
    };
  }

  if (wasTrailingBeforeLast || (finalMargin > 0 && finalMargin <= clutchMarginMax && leadChanges >= 1)) {
    const clutchTurnIdx = wasTrailingBeforeLast ? R - 1 : -1;
    const priorMinors = clutchTurnIdx >= 0 ? minorComebacks.filter((mc) => mc.roundIdx < clutchTurnIdx) : [];
    if (priorMinors.length > 0) {
      const prevMc = priorMinors[priorMinors.length - 1];
      return {
        type: 'clutch',
        tone: 'violet',
        icon: '⚡',
        title: 'Contra-remontada',
        detail: buildCounterDetail(prevMc, clutchTurnIdx),
        turningRoundIdx: clutchTurnIdx,
        heroPlayerIdx: 0,
        minorComebacks,
      };
    }
    const detail = wasTrailingBeforeLast
      ? `adelanta en ${lastLabel} por ${finalMargin} ${finalMargin === 1 ? 'pt' : 'pts'}`
      : `decidida por ${finalMargin} ${finalMargin === 1 ? 'pt' : 'pts'}`;
    return {
      type: 'clutch',
      tone: 'violet',
      icon: '⚡',
      title: 'En el último suspiro',
      detail,
      turningRoundIdx: clutchTurnIdx,
      heroPlayerIdx: 0,
      minorComebacks,
    };
  }

  if (ledEveryRound && R >= 3 && finalMargin > 0) {
    return {
      type: 'wire',
      tone: 'emerald',
      icon: '✦',
      title: 'De principio a fin',
      detail: `líder desde ${rows[0].label}`,
      turningRoundIdx: -1,
      heroPlayerIdx: -1,
      minorComebacks: [],
    };
  }

  return null;
}

function buildMiniEvolutionSvgHtml(players, rows, lowerWins, turningRoundIdx = -1, targetLine = null) {
  if (!Array.isArray(players) || players.length === 0 || !Array.isArray(rows) || rows.length < 2) return '';
  const R = rows.length;
  const W = 320;
  const H = 68;
  const padL = 10;
  const padR = 12;
  const padT = 10;
  const padB = 18;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const series = players.map((p, pIdx) => {
    const vals = [0];
    for (let r = 0; r < R; r++) vals.push(Number(rows[r].cells[pIdx]?.cum) || 0);
    return {
      p,
      pIdx,
      vals,
      color: typeof getPlayerColorOnDark === 'function' ? getPlayerColorOnDark(p.name) : p.color,
      isWinner: Boolean(p.isWinner),
    };
  });

  const allVals = [0];
  series.forEach((s) => s.vals.forEach((v) => allVals.push(v)));
  if (targetLine && targetLine > 0 && Math.max(...allVals) >= targetLine * 0.7) {
    allVals.push(targetLine);
  }
  let minV = Math.min(...allVals);
  let maxV = Math.max(...allVals);
  if (minV === maxV) { minV -= 5; maxV += 5; }
  const span = maxV - minV;
  const lo = minV - span * 0.08;
  const hi = maxV + span * 0.1;

  const xAt = (step) => padL + (step / R) * plotW;
  const yAt = (v) => padT + (1 - (v - lo) / (hi - lo)) * plotH;

  const buildSmoothPath = (pts) => {
    if (pts.length === 0) return '';
    if (pts.length === 1) return `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    if (pts.length === 2) return `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)} L${pts[1][0].toFixed(1)},${pts[1][1].toFixed(1)}`;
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
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < n - 1; i++) {
      const c1x = pts[i][0] + dx[i] / 3;
      const c1y = pts[i][1] + (t[i] * dx[i]) / 3;
      const c2x = pts[i + 1][0] - dx[i] / 3;
      const c2y = pts[i + 1][1] - (t[i + 1] * dx[i]) / 3;
      d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${pts[i + 1][0].toFixed(1)},${pts[i + 1][1].toFixed(1)}`;
    }
    return d;
  };

  const drawOrder = [...series].sort((a, b) => (a.isWinner ? 1 : 0) - (b.isWinner ? 1 : 0));
  const showZeroLine = minV < 0;
  const zeroY = yAt(0);
  const showTargetLine = targetLine && targetLine > 0 && targetLine >= lo && targetLine <= hi;
  const targetY = showTargetLine ? yAt(targetLine) : 0;

  const turnStep = turningRoundIdx >= 0 && turningRoundIdx < R ? turningRoundIdx + 1 : -1;
  const turnX = turnStep > 0 ? xAt(turnStep) : 0;
  const turnWinY = turnStep > 0 && series[0] ? yAt(series[0].vals[turnStep]) : 0;
  const showTurnTickLabel = turnStep > 0 && turnStep < R && turnX > padL + 28 && turnX < W - padR - 28;

  return `
    <div class="rbd-spark-wrap">
      <svg class="rbd-spark-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
        ${showZeroLine ? `<line x1="${padL}" y1="${zeroY.toFixed(1)}" x2="${W - padR}" y2="${zeroY.toFixed(1)}" stroke="rgba(255,255,255,0.16)" stroke-width="1" stroke-dasharray="3 3"/>` : ''}
        ${showTargetLine ? `<line x1="${padL}" y1="${targetY.toFixed(1)}" x2="${W - padR}" y2="${targetY.toFixed(1)}" stroke="rgba(251,191,36,0.22)" stroke-width="1" stroke-dasharray="2.5 3.5"/>` : ''}
        ${turnStep > 0 ? `<line x1="${turnX.toFixed(1)}" y1="${padT - 2}" x2="${turnX.toFixed(1)}" y2="${H - padB + 2}" stroke="rgba(192,132,252,0.52)" stroke-width="1.15" stroke-dasharray="2.5 2.5"/>` : ''}
        ${drawOrder.map((s) => {
          const pts = s.vals.map((v, step) => [xAt(step), yAt(v)]);
          const pathD = buildSmoothPath(pts);
          const last = pts[pts.length - 1];
          return `
            ${s.isWinner ? `<path d="${pathD}" fill="none" stroke="${s.color}" stroke-opacity="0.22" stroke-width="5" stroke-linecap="round"/>` : ''}
            <path d="${pathD}" fill="none" stroke="${s.color}" stroke-opacity="${s.isWinner ? '0.98' : '0.68'}" stroke-width="${s.isWinner ? '2.15' : '1.45'}" stroke-linecap="round"/>
            <circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="${s.isWinner ? '3' : '2.1'}" fill="${s.color}" stroke="#0D1412" stroke-width="1"/>
          `;
        }).join('')}
        ${turnStep > 0 ? `
          <circle cx="${turnX.toFixed(1)}" cy="${turnWinY.toFixed(1)}" r="5.6" fill="rgba(192,132,252,0.28)"/>
          <circle cx="${turnX.toFixed(1)}" cy="${turnWinY.toFixed(1)}" r="2.7" fill="#C084FC" stroke="#0D1412" stroke-width="1"/>
        ` : ''}
        <text x="${padL}" y="${H - 4}" class="rbd-spark-lbl" text-anchor="start">0</text>
        <text x="${xAt(1).toFixed(1)}" y="${H - 4}" class="rbd-spark-lbl" text-anchor="middle">${esc(rows[0].label)}</text>
        ${showTurnTickLabel ? `<text x="${turnX.toFixed(1)}" y="${H - 4}" class="rbd-spark-lbl is-turn" text-anchor="middle">${esc(rows[turningRoundIdx].label)}</text>` : ''}
        <text x="${(W - padR).toFixed(1)}" y="${H - 4}" class="rbd-spark-lbl ${turnStep === R ? 'is-turn' : ''}" text-anchor="end">${esc(rows[R - 1].label)}</text>
      </svg>
    </div>
  `;
}

function extractRoundBreakdownModel(m) {
  if (!m || !m.meta) return null;
  const g = getGameById(m.gameId);
  const snap = m.meta.calcSnapshot;
  const snapKind = snap?.kind;
  const st = snap?.state;
  const bd = Array.isArray(m.meta.breakdown) ? m.meta.breakdown : null;
  const kind = ROUND_BREAKDOWN_KINDS.has(snapKind) && st && Array.isArray(st.players) && st.players.length > 0
    ? snapKind
    : (bd && ROUND_BREAKDOWN_KINDS.has(bd[0]?.kind || ROUND_BREAKDOWN_GAME_MAP[m.gameId])
        ? (bd[0]?.kind || ROUND_BREAKDOWN_GAME_MAP[m.gameId])
        : null);
  if (!kind) return null;

  const lowerWins = kind === 'odin';
  const matchPlayers = Array.isArray(m.players) ? m.players : [];
  const resolveIsWinner = (name, idx, fallbackWin) => {
    const k = normName(name);
    const found = matchPlayers.find((p) => normName(p.name) === k);
    if (found && typeof found.winner === 'boolean') return found.winner;
    if (matchPlayers[idx] && typeof matchPlayers[idx].winner === 'boolean') return matchPlayers[idx].winner;
    return Boolean(fallbackWin);
  };

  let rawPlayers = [];
  let rawRows = [];
  let banner = null;
  let legend = '';
  let roundCountLabel = '';
  let targetLine = null;

  const useSnapshot = snapKind === kind && st && Array.isArray(st.players) && st.players.length > 0;

  if (kind === 'ssp' && useSnapshot) {
    const pls = st.players;
    const roundLog = Array.isArray(st.roundLog) ? st.roundLog : [];
    const mIdx = Number(st.mermaidsWinnerIdx);
    const hasMermaids = Number.isInteger(mIdx) && mIdx >= 0 && mIdx < pls.length;
    const roundsCount = Math.max(roundLog.length, ...pls.map((p) => (Array.isArray(p.rounds) ? p.rounds.length : 0)), 0);
    const totals = pls.map((p) => (Array.isArray(p.rounds) ? p.rounds.reduce((a, b) => a + (Number(b) || 0), 0) : 0));
    const maxTot = Math.max(0, ...totals);
    targetLine = Number(st.target) || null;

    if (hasMermaids) {
      banner = { title: 'Victoria directa', detail: `4 Sirenas · ${pls[mIdx].name}` };
    }

    rawPlayers = pls.map((p, idx) => {
      let lcCalls = 0;
      let lcWins = 0;
      roundLog.forEach((lg) => {
        if (lg?.mode === 'last_chance' && Number(lg.callerIdx) === idx) {
          lcCalls += 1;
          if (lg.callerWon) lcWins += 1;
        }
      });
      const bestRd = (Array.isArray(p.rounds) && p.rounds.length > 0) ? Math.max(...p.rounds.map((v) => Number(v) || 0)) : 0;
      const subStat = (hasMermaids && idx === mIdx)
        ? '4 Sirenas'
        : (lcCalls > 0 ? `${lcWins}/${lcCalls} LC` : (roundsCount > 0 ? `Máx. +${bestRd}` : '0 rondas'));
      return {
        origIdx: idx,
        name: p.name || `Jugador ${idx + 1}`,
        color: getPlayerColor(p.name || `Jugador ${idx + 1}`),
        total: totals[idx],
        isWinner: resolveIsWinner(p.name, idx, hasMermaids ? idx === mIdx : (totals[idx] === maxTot && maxTot > 0)),
        subStat,
      };
    });

    const cum = pls.map(() => 0);
    for (let r = 0; r < roundsCount; r++) {
      const lg = roundLog[r] || null;
      const isLc = lg?.mode === 'last_chance';
      const callerIdx = isLc ? Number(lg.callerIdx) : -1;
      const callerWon = isLc ? Boolean(lg.callerWon) : null;
      const bankedArr = pls.map((p, i) => Number(lg?.banked?.[i] ?? p.rounds?.[r] ?? 0));
      const maxBanked = Math.max(0, ...bankedArr);
      const callerRaw = isLc && Array.isArray(lg.rawPts) ? Number(lg.rawPts[callerIdx] ?? 0) : null;

      const cells = pls.map((_, i) => {
        const delta = bankedArr[i];
        cum[i] += delta;
        const raw = isLc && Array.isArray(lg.rawPts) ? Number(lg.rawPts[i] ?? 0) : null;
        const isCaller = isLc && i === callerIdx;

        let subText = isLc && raw !== null ? `(${raw})` : '';
        let badge = '';
        let tone = 'neutral';

        if (isLc) {
          if (callerWon) {
            if (isCaller) {
              badge = 'caller-win';
              tone = 'pos-soft';
            } else {
              tone = 'muted';
            }
          } else {
            if (isCaller) {
              badge = 'caller-loss';
              tone = 'neg-soft';
            } else {
              tone = (raw !== null && callerRaw !== null && raw > callerRaw) ? 'pos-txt' : 'neutral';
            }
          }
        } else {
          if (delta === 0) tone = 'muted';
          else if (delta === maxBanked && maxBanked > 0) tone = 'lead-txt';
        }

        return {
          delta,
          cum: cum[i],
          deltaText: fmtSignedRoundPts(delta),
          subText,
          subBonus: '',
          badge,
          tone,
          isRoundLeader: delta === maxBanked && maxBanked > 0,
          isCumLeader: false,
        };
      });

      const maxCumR = Math.max(...cum);
      cells.forEach((c) => { c.isCumLeader = c.cum === maxCumR && maxCumR > 0; });

      rawRows.push({
        label: `R${r + 1}`,
        tag: isLc ? 'LC' : 'STOP',
        tagTone: isLc ? (callerWon ? 'emerald' : 'coral') : 'neutral',
        isSummaryRow: false,
        cells,
      });
    }

    roundCountLabel = `${roundsCount} ${roundsCount === 1 ? 'ronda' : 'rondas'}${st.target ? ` · Meta ${st.target}` : ''}`;
    legend = 'En LC: (n) = mano sin bonus · ✓/✕ = cantó';
  } else if (kind === 'skullking' && useSnapshot) {
    const pls = st.players;
    const playedIdxs = [];
    for (let r = 0; r < 10; r++) {
      if (pls.some((p) => p.rounds?.[r]?.active)) playedIdxs.push(r);
    }
    if (playedIdxs.length === 0) return null;

    const exactCounts = pls.map(() => 0);
    const playedCounts = pls.map(() => 0);
    const cum = pls.map(() => 0);

    playedIdxs.forEach((r) => {
      const rNum = r + 1;
      const evaluated = pls.map((p) => calcSkullKingSnapshotRound(rNum, p.rounds?.[r]));
      const activePts = evaluated.filter((x) => x !== null).map((x) => x.pts);
      const maxPtsR = activePts.length ? Math.max(...activePts) : 0;

      const cells = pls.map((_, i) => {
        const ev = evaluated[i];
        if (!ev) {
          return {
            delta: null,
            cum: cum[i],
            deltaText: '—',
            subText: '',
            subBonus: '',
            badge: '',
            tone: 'muted',
            isRoundLeader: false,
            isCumLeader: false,
          };
        }
        playedCounts[i] += 1;
        if (ev.exact) exactCounts[i] += 1;
        cum[i] += ev.pts;
        return {
          delta: ev.pts,
          cum: cum[i],
          deltaText: fmtSignedRoundPts(ev.pts),
          subText: `${ev.won}/${ev.bid}`,
          subBonus: ev.bonus > 0 ? `+${ev.bonus}` : '',
          badge: '',
          tone: ev.exact ? (ev.bonus > 0 ? 'pos-soft' : 'pos-txt') : 'neg-txt',
          isRoundLeader: ev.pts === maxPtsR && ev.pts > 0,
          isCumLeader: false,
        };
      });

      const maxCumR = Math.max(...cum);
      cells.forEach((c) => { c.isCumLeader = c.cum === maxCumR; });

      rawRows.push({
        label: `R${rNum}`,
        tag: '',
        tagTone: 'neutral',
        isSummaryRow: false,
        cells,
      });
    });

    const maxTot = Math.max(...cum);
    rawPlayers = pls.map((p, idx) => ({
      origIdx: idx,
      name: p.name || `Jugador ${idx + 1}`,
      color: getPlayerColor(p.name || `Jugador ${idx + 1}`),
      total: cum[idx],
      isWinner: resolveIsWinner(p.name, idx, cum[idx] === maxTot),
      subStat: `${exactCounts[idx]}/${playedCounts[idx]} exactas`,
    }));

    roundCountLabel = `${playedIdxs.length} ${playedIdxs.length === 1 ? 'ronda' : 'rondas'} · Gana el mayor`;
    legend = 'Subtexto = bazas/apuesta · bonus en ámbar';
  } else if (kind === 'flip7' && useSnapshot) {
    const pls = st.players;
    const roundsCount = Math.max(0, ...pls.map((p) => (Array.isArray(p.rounds) ? p.rounds.length : 0)));
    if (roundsCount === 0) return null;
    targetLine = 200;

    const cum = pls.map(() => 0);
    for (let r = 0; r < roundsCount; r++) {
      const vals = pls.map((p) => (Array.isArray(p.rounds) && r < p.rounds.length ? (Number(p.rounds[r]) || 0) : null));
      const numVals = vals.filter((v) => v !== null);
      const maxR = numVals.length ? Math.max(...numVals) : 0;

      const cells = pls.map((_, i) => {
        const v = vals[i];
        if (v === null) {
          return { delta: null, cum: cum[i], deltaText: '—', subText: '', subBonus: '', badge: '', tone: 'muted', isRoundLeader: false, isCumLeader: false };
        }
        cum[i] += v;
        const isBust = v === 0;
        return {
          delta: v,
          cum: cum[i],
          deltaText: isBust ? '0' : `+${v}`,
          subText: isBust ? 'bust' : '',
          subBonus: '',
          badge: '',
          tone: isBust ? 'neg-txt' : (v === maxR && maxR > 0 ? 'lead-txt' : 'neutral'),
          isRoundLeader: v === maxR && maxR > 0,
          isCumLeader: false,
        };
      });

      const maxCumR = Math.max(...cum);
      cells.forEach((c) => { c.isCumLeader = c.cum === maxCumR && maxCumR > 0; });

      rawRows.push({
        label: `R${r + 1}`,
        tag: '',
        tagTone: 'neutral',
        isSummaryRow: false,
        cells,
      });
    }

    const maxTot = Math.max(...cum);
    rawPlayers = pls.map((p, idx) => {
      const busts = (Array.isArray(p.rounds) ? p.rounds : []).filter((v) => Number(v) === 0).length;
      return {
        origIdx: idx,
        name: p.name || `Jugador ${idx + 1}`,
        color: getPlayerColor(p.name || `Jugador ${idx + 1}`),
        total: cum[idx],
        isWinner: resolveIsWinner(p.name, idx, cum[idx] === maxTot && maxTot > 0),
        subStat: busts > 0 ? `${busts} ${busts === 1 ? 'bust' : 'busts'}` : 'Sin busts',
      };
    });

    roundCountLabel = `${roundsCount} ${roundsCount === 1 ? 'ronda' : 'rondas'} · Meta 200`;
    legend = '0 · bust = ronda perdida al repetir número';
  } else if (kind === 'odin' && useSnapshot) {
    const pls = st.players;
    const roundsCount = Math.max(0, ...pls.map((p) => (Array.isArray(p.rounds) ? p.rounds.length : 0)));
    if (roundsCount === 0) return null;
    targetLine = 15;

    const cum = pls.map(() => 0);
    for (let r = 0; r < roundsCount; r++) {
      const vals = pls.map((p) => (Array.isArray(p.rounds) && r < p.rounds.length ? (Number(p.rounds[r]) || 0) : null));
      const numVals = vals.filter((v) => v !== null);
      const maxPen = numVals.length ? Math.max(...numVals) : 0;

      const cells = pls.map((_, i) => {
        const v = vals[i];
        if (v === null) {
          return { delta: null, cum: cum[i], deltaText: '—', subText: '', subBonus: '', badge: '', tone: 'muted', isRoundLeader: false, isCumLeader: false };
        }
        cum[i] += v;
        const isZero = v === 0;
        return {
          delta: v,
          cum: cum[i],
          deltaText: isZero ? '0' : `+${v}`,
          subText: isZero ? 'vacía' : '',
          subBonus: '',
          badge: '',
          tone: isZero ? 'pos-txt' : (v === maxPen && maxPen >= 4 ? 'neg-txt' : 'neutral'),
          isRoundLeader: isZero,
          isCumLeader: false,
        };
      });

      const minCumR = Math.min(...cum);
      cells.forEach((c) => { c.isCumLeader = c.cum === minCumR; });

      rawRows.push({
        label: `R${r + 1}`,
        tag: '',
        tagTone: 'neutral',
        isSummaryRow: false,
        cells,
      });
    }

    const minTot = Math.min(...cum);
    rawPlayers = pls.map((p, idx) => {
      const zeros = (Array.isArray(p.rounds) ? p.rounds : []).filter((v) => Number(v) === 0).length;
      return {
        origIdx: idx,
        name: p.name || `Jugador ${idx + 1}`,
        color: getPlayerColor(p.name || `Jugador ${idx + 1}`),
        total: cum[idx],
        isWinner: resolveIsWinner(p.name, idx, cum[idx] === minTot),
        subStat: zeros > 0 ? `${zeros}× vacía` : `${roundsCount} rondas`,
      };
    });

    roundCountLabel = `${roundsCount} ${roundsCount === 1 ? 'ronda' : 'rondas'} · Gana el menor`;
    legend = 'Gana la puntuación más baja · 0 · vacía = sin cartas';
  } else if (kind === 'sushigo' && useSnapshot) {
    const pls = st.players;
    const calc = calcSushiSnapshotTotals(st);
    const cum = pls.map(() => 0);

    for (let r = 0; r < 3; r++) {
      const vals = calc.map((c) => c.rounds[r]);
      const maxR = Math.max(0, ...vals);
      const cells = pls.map((_, i) => {
        const v = vals[i];
        const mk = calc[i].makiPts[r];
        cum[i] += v;
        return {
          delta: v,
          cum: cum[i],
          deltaText: v > 0 ? `+${v}` : '0',
          subText: mk > 0 ? `+${mk} maki` : '',
          subBonus: '',
          badge: '',
          tone: v === maxR && maxR > 0 ? 'lead-txt' : (v === 0 ? 'muted' : 'neutral'),
          isRoundLeader: v === maxR && maxR > 0,
          isCumLeader: false,
        };
      });
      const maxCumR = Math.max(...cum);
      cells.forEach((c) => { c.isCumLeader = c.cum === maxCumR && maxCumR > 0; });

      rawRows.push({
        label: `R${r + 1}`,
        tag: '',
        tagTone: 'neutral',
        isSummaryRow: false,
        cells,
      });
    }

    const pudCells = pls.map((p, i) => {
      const pv = calc[i].puddingPts;
      const cnt = Number(p.puddings) || 0;
      cum[i] += pv;
      return {
        delta: pv,
        cum: cum[i],
        deltaText: fmtSignedRoundPts(pv),
        subText: `${cnt} pud.`,
        subBonus: '',
        badge: '',
        tone: pv > 0 ? 'pos-txt' : (pv < 0 ? 'neg-txt' : 'muted'),
        isRoundLeader: pv > 0,
        isCumLeader: false,
      };
    });
    const maxCumEnd = Math.max(...cum);
    pudCells.forEach((c) => { c.isCumLeader = c.cum === maxCumEnd && maxCumEnd > 0; });

    rawRows.push({
      label: 'Pud.',
      tag: '',
      tagTone: 'amber',
      isSummaryRow: true,
      cells: pudCells,
    });

    const maxTot = Math.max(...cum);
    rawPlayers = pls.map((p, idx) => ({
      origIdx: idx,
      name: p.name || `Jugador ${idx + 1}`,
      color: getPlayerColor(p.name || `Jugador ${idx + 1}`),
      total: cum[idx],
      isWinner: resolveIsWinner(p.name, idx, cum[idx] === maxTot && maxTot > 0),
      subStat: `${Number(p.puddings) || 0} pud.`,
    }));

    roundCountLabel = '3 rondas + Pudines';
    legend = 'Subtexto = pts de maki · fila Pud. = ajuste final';
  } else if (bd && bd.length > 0) {
    const maxItems = Math.max(0, ...bd.map((b) => (Array.isArray(b.items) ? b.items.length : 0)));
    if (maxItems === 0) return null;
    const totals = bd.map((b) => Number(b.total) || 0);
    const bestTot = lowerWins ? Math.min(...totals) : Math.max(...totals);

    rawPlayers = bd.map((b, idx) => ({
      origIdx: idx,
      name: b.jugador || `Jugador ${idx + 1}`,
      color: getPlayerColor(b.jugador || `Jugador ${idx + 1}`),
      total: totals[idx],
      isWinner: resolveIsWinner(b.jugador, idx, totals[idx] === bestTot),
      subStat: b.tieNote ? String(b.tieNote).slice(0, 18) : `${maxItems} rondas`,
    }));

    const cum = bd.map(() => 0);
    for (let r = 0; r < maxItems; r++) {
      const rowLabel = bd.find((b) => b.items?.[r]?.l)?.items[r].l || `R${r + 1}`;
      const isPud = /pud/i.test(rowLabel);
      const shortLabel = isPud ? 'Pud.' : rowLabel.replace(/^Ronda\s*/i, 'R');
      const vals = bd.map((b) => (b.items?.[r] !== undefined ? (Number(b.items[r].v) || 0) : null));
      const numVals = vals.filter((v) => v !== null);
      const bestR = numVals.length ? (lowerWins ? Math.min(...numVals) : Math.max(...numVals)) : 0;

      const cells = bd.map((_, i) => {
        const v = vals[i];
        if (v === null) {
          return { delta: null, cum: cum[i], deltaText: '—', subText: '', subBonus: '', badge: '', tone: 'muted', isRoundLeader: false, isCumLeader: false };
        }
        cum[i] += v;
        let tone = 'neutral';
        if (isPud) tone = v > 0 ? 'pos-txt' : (v < 0 ? 'neg-txt' : 'muted');
        else if (lowerWins) tone = v === 0 ? 'pos-txt' : 'neutral';
        else if (v < 0) tone = 'neg-txt';
        else if (v === 0) tone = 'muted';
        else if (v === bestR && bestR > 0) tone = 'lead-txt';

        return {
          delta: v,
          cum: cum[i],
          deltaText: fmtSignedRoundPts(v),
          subText: '',
          subBonus: '',
          badge: '',
          tone,
          isRoundLeader: lowerWins ? v === 0 : (v === bestR && bestR > 0),
          isCumLeader: false,
        };
      });

      const leadCum = lowerWins ? Math.min(...cum) : Math.max(...cum);
      cells.forEach((c) => { c.isCumLeader = c.cum === leadCum; });

      rawRows.push({
        label: shortLabel,
        tag: '',
        tagTone: 'neutral',
        isSummaryRow: isPud,
        cells,
      });
    }
    roundCountLabel = `${maxItems} ${maxItems === 1 ? 'ronda' : 'rondas'}`;
  } else {
    return null;
  }

  const sortedPlayers = [...rawPlayers].sort((a, b) => {
    if (a.isWinner !== b.isWinner) return a.isWinner ? -1 : 1;
    if (a.total !== b.total) return lowerWins ? (a.total - b.total) : (b.total - a.total);
    return a.origIdx - b.origIdx;
  });
  const orderMap = sortedPlayers.map((p) => p.origIdx);

  const alignedRows = rawRows.map((row) => ({
    ...row,
    cells: orderMap.map((origIdx) => row.cells[origIdx]),
  }));

  const story = detectRoundMatchStory(kind, sortedPlayers, alignedRows, lowerWins, banner);

  return {
    kind,
    gameColor: g.color || '#227554',
    gameColor2: g.color2 || g.color || '#10B981',
    lowerWins,
    story,
    legend,
    roundCountLabel,
    targetLine,
    players: sortedPlayers,
    rows: alignedRows,
  };
}

function extractCategoryBreakdownModel(m, g, breakdown) {
  if (!Array.isArray(breakdown) || breakdown.length === 0) return null;
  const matchPlayers = Array.isArray(m.players) ? m.players : [];
  const lowerWins = Boolean(g?.lowestWins);
  const rawTotals = breakdown.map((b) => Number(b.total) || 0);
  const bestTot = lowerWins ? Math.min(...rawTotals) : Math.max(...rawTotals);

  const normalized = breakdown.map((b, idx) => {
    const hasItems = Array.isArray(b.items) && b.items.length > 0;
    const cells = hasItems
      ? b.items.map((it) => ({ l: String(it.l || ''), v: Number(it.v) || 0 }))
      : [
          { l: 'Árboles', v: Number(b.arboles) || 0 },
          { l: 'Montañas', v: Number(b.montanas) || 0 },
          { l: 'Campos', v: Number(b.campos) || 0 },
          { l: 'Edificios', v: Number(b.edificios) || 0 },
          { l: 'Agua', v: Number(b.agua) || 0 },
          { l: 'Animales', v: Number(b.animales) || 0 },
          ...(b.espiritu ? [{ l: 'Espíritu', v: Number(b.espiritu) || 0 }] : []),
        ];
    const mp = matchPlayers.find((p) => normName(p.name) === normName(b.jugador)) || matchPlayers[idx];
    const isWinner = mp && typeof mp.winner === 'boolean' ? mp.winner : (Number(b.total) === bestTot);
    const subStat = b.tieNote
      ? String(b.tieNote).replace(/^Desempate:\s*/i, '').slice(0, 22)
      : (!hasItems && b.cubos ? `${b.cubos} cubos` : '');
    return {
      origIdx: idx,
      name: b.jugador || `Jugador ${idx + 1}`,
      color: getPlayerColor(b.jugador || `Jugador ${idx + 1}`),
      total: Number(b.total) || 0,
      isWinner,
      subStat,
      tieNote: b.tieNote || (!hasItems && b.cubos ? `Cubos: ${b.cubos}` : ''),
      cells,
    };
  });

  const players = [...normalized].sort((a, b) => {
    if (a.isWinner !== b.isWinner) return a.isWinner ? -1 : 1;
    if (a.total !== b.total) return lowerWins ? (a.total - b.total) : (b.total - a.total);
    return a.origIdx - b.origIdx;
  });

  const catLabels = [];
  players.forEach((p) => {
    p.cells.forEach((c) => {
      if (c.l && !catLabels.includes(c.l)) catLabels.push(c.l);
    });
  });

  const rows = catLabels.map((lbl) => {
    const vals = players.map((p) => {
      const found = p.cells.find((c) => c.l === lbl);
      return found ? found.v : 0;
    });
    const maxV = Math.max(...vals);
    const minV = Math.min(...vals);
    const hasSpread = players.length > 1 && maxV > minV;
    return {
      label: lbl,
      vals,
      maxV,
      hasSpread,
    };
  });

  const tieNotes = players.filter((p) => p.tieNote);

  return {
    gameColor: g?.color || '#227554',
    gameColor2: g?.color2 || g?.color || '#10B981',
    eyebrow: `${catLabels.length} ${catLabels.length === 1 ? 'categoría' : 'categorías'} · ${players.length} ${players.length === 1 ? 'jugador' : 'jugadores'}`,
    players,
    rows,
    tieNotes,
  };
}

function renderBreakdownDarkHeroHtml({ gameColor, gameColor2, eyebrow, toggleHtml = '', story = null, players = [], sparkSvgHtml = '' }) {
  const nPlayers = players.length;
  const isScroll = nPlayers >= 5;
  const cols = nPlayers === 4 ? 2 : Math.min(3, Math.max(1, nPlayers));
  const showStoryPill = Boolean(story && story.title);
  const isVioletHero = showStoryPill && story.tone === 'violet';
  return `
    <div class="rbd-hero ${isVioletHero ? 'is-violet-story' : ''}" style="--g-col:${esc(gameColor || '#227554')}; --g-col2:${esc(gameColor2 || gameColor || '#10B981')};">
      <div class="rbd-hero-rail" aria-hidden="true"></div>
      <div class="rbd-hero-bar">
        <span class="rbd-hero-eye font-mono-num truncate">${esc(eyebrow)}</span>
        ${toggleHtml}
      </div>
      ${showStoryPill ? `
        <div class="rbd-story-pill is-${esc(story.tone || 'gold')}">
          <span class="rbd-story-ico" aria-hidden="true">${
            story.icon === '⚡'
              ? `<svg class="w-3 h-3" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4.5 13.2h6.3L9.8 22l9.7-11.8h-6.4L13 2Z"/></svg>`
              : esc(story.icon)
          }</span>
          <span class="rbd-story-title">${esc(story.title)}</span>
          ${story.detail ? `<span class="rbd-story-sep" aria-hidden="true">·</span><span class="rbd-story-det truncate">${esc(story.detail)}</span>` : ''}
        </div>
      ` : ''}
      <div class="rbd-hero-scores ${isScroll ? 'is-scroll' : ''} ${nPlayers === 4 ? 'is-grid4' : ''}" style="--rbd-cols:${cols};">
        ${players.map((p) => {
          const litColor = typeof getPlayerColorOnDark === 'function' ? getPlayerColorOnDark(p.name) : p.color;
          return `
            <div class="rbd-hcell ${p.isWinner ? 'is-winner' : ''}" style="--p-col:${litColor};">
              <div class="rbd-hcell-top">
                <span class="rbd-hdot" style="background:${litColor};"></span>
                <span class="rbd-hname">${esc(p.name)}</span>
                ${p.isWinner ? `<span class="star-glyph text-[10px] text-amber-300 leading-none shrink-0" aria-label="Ganador">★</span>` : ''}
              </div>
              <div class="rbd-hscore tabular-nums">
                <span>${p.total}</span><span class="rbd-hunit">pts</span>
              </div>
              ${p.subStat ? `<div class="rbd-hstat font-mono-num truncate">${esc(p.subStat)}</div>` : ''}
            </div>
          `;
        }).join('')}
      </div>
      ${sparkSvgHtml}
    </div>
  `;
}

function renderRoundBreakdownModalBody(model, viewMode = 'round') {
  ensureLogModularUiStyles();
  const isCum = viewMode === 'cum';
  const nPlayers = model.players.length;
  const hasTags = model.rows.some((r) => Boolean(r.tag));
  const isCompact = model.rows.length >= 7;
  const isWideTable = nPlayers >= 5 || (nPlayers === 4 && hasTags);
  const turnIdx = model.story ? model.story.turningRoundIdx : -1;
  const turnHeroIdx = (model.story && typeof model.story.heroPlayerIdx === 'number') ? model.story.heroPlayerIdx : -1;

  const toggleHtml = model.rows.length > 0 ? `
    <div class="rbd-hero-seg" role="tablist" aria-label="Modo de puntuación">
      <button type="button" role="tab" aria-selected="${!isCum}" data-rbd-mode="round"
        class="btn-tap rbd-hero-seg-btn ${!isCum ? 'is-active' : ''}">Ronda</button>
      <button type="button" role="tab" aria-selected="${isCum}" data-rbd-mode="cum"
        class="btn-tap rbd-hero-seg-btn ${isCum ? 'is-active' : ''}">Acum.</button>
    </div>
  ` : '';

  const sparkSvgHtml = buildMiniEvolutionSvgHtml(
    model.players,
    model.rows,
    model.lowerWins,
    turnIdx,
    model.targetLine
  );

  const heroHtml = renderBreakdownDarkHeroHtml({
    gameColor: model.gameColor,
    gameColor2: model.gameColor2,
    eyebrow: model.roundCountLabel,
    toggleHtml,
    story: model.story,
    players: model.players,
    sparkSvgHtml,
  });

  const baseLegendText = isCum
    ? '★ líder acumulado · subtexto = puntos de ronda'
    : (model.legend || '');
  const hasComebackLegend = turnIdx >= 0;
  const formattedLegendBase = baseLegendText
    ? esc(baseLegendText).replace(/★/g, '<span class="star-glyph text-amber-500 leading-none">★</span>')
    : '';
  const legendHtml = (baseLegendText || hasComebackLegend)
    ? `<span class="rbd-leg-line">${formattedLegendBase}${baseLegendText && hasComebackLegend ? ' · ' : ''}${hasComebackLegend ? `<span class="rbd-leg-item"><span class="rbd-leg-dot" aria-hidden="true"></span>= remontada</span>` : ''}</span>`
    : '';

  return `
    <div class="rbd-wrap space-y-2.5">
      ${heroHtml}

      ${model.rows.length > 0 ? `
        <div class="rbd-table-card">
          <div class="rbd-table-scroll">
            <table class="rbd-table ${isWideTable ? 'is-wide' : ''} ${hasTags ? 'has-tags' : ''} ${isCompact ? 'is-compact' : ''}">
              <thead>
                <tr>
                  <th class="rbd-sticky rbd-th-round">Ronda</th>
                  ${model.players.map((p) => `
                    <th class="rbd-th-player ${p.isWinner ? 'is-winner' : ''}">
                      <span class="rbd-th-pl-inner">
                        <span class="rbd-dot" style="background:${p.color};"></span>
                        <span class="truncate">${esc(p.name)}</span>
                      </span>
                    </th>
                  `).join('')}
                </tr>
              </thead>
              <tbody>
                ${model.rows.map((row, rIdx) => {
                  const isTurning = turnIdx === rIdx;
                  return `
                    <tr class="${row.isSummaryRow ? 'is-summary-row' : ''} ${isTurning ? 'is-turning-row' : ''}">
                      <th scope="row" class="rbd-sticky rbd-rcol">
                        <div class="rbd-rcol-inner">
                          <span class="rbd-rnum font-mono-num">${esc(row.label)}</span>
                          ${row.tag ? `<span class="rbd-rtag is-${row.tagTone} font-mono-num">${esc(row.tag)}</span>` : ''}
                        </div>
                      </th>
                      ${row.cells.map((c, cIdx) => {
                        const isComebackCell = isTurning && cIdx === turnHeroIdx;
                        if (isCum) {
                          const mainVal = c.cum !== null ? String(c.cum) : '—';
                          const subDelta = c.delta !== null ? c.deltaText : '';
                          const subToneCls = (c.tone === 'pos-soft' || c.tone === 'pos-txt') ? 'is-pos'
                            : ((c.tone === 'neg-soft' || c.tone === 'neg-txt') ? 'is-neg' : '');
                          return `
                            <td class="rbd-cell ${isComebackCell ? 'is-comeback-cell' : (c.isCumLeader ? 'is-cum-lead' : '')}">
                              <div class="rbd-cell-inner">
                                <span class="rbd-val font-mono-num tabular-nums">
                                  <span class="rbd-val-core">${mainVal}${c.isCumLeader ? `<span class="rbd-lead-star star-glyph ${isComebackCell ? 'is-violet' : ''}" aria-hidden="true">★</span>` : ''}</span>
                                </span>
                                ${subDelta ? `<span class="rbd-sub font-mono-num tabular-nums ${subToneCls}">${esc(subDelta)}</span>` : ''}
                              </div>
                            </td>
                          `;
                        }
                        const badgeHtml = c.badge === 'caller-win'
                          ? `<span class="rbd-cbadge is-win" title="Cantó y ganó">✓</span>`
                          : (c.badge === 'caller-loss' ? `<span class="rbd-cbadge is-loss" title="Cantó y falló">✕</span>` : '');
                        const hasSub = Boolean(c.subText || c.subBonus);
                        return `
                          <td class="rbd-cell is-${c.tone} ${isComebackCell ? 'is-comeback-cell' : ''}">
                            <div class="rbd-cell-inner">
                              <span class="rbd-val font-mono-num tabular-nums">
                                <span class="rbd-val-core">${esc(c.deltaText)}${badgeHtml}</span>
                              </span>
                              ${hasSub ? `
                                <span class="rbd-sub font-mono-num tabular-nums">
                                  ${esc(c.subText)}${c.subBonus ? ` <span class="rbd-bon">${esc(c.subBonus)}</span>` : ''}
                                </span>
                              ` : ''}
                            </div>
                          </td>
                        `;
                      }).join('')}
                    </tr>
                  `;
                }).join('')}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" class="rbd-sticky rbd-tf-label font-mono-num">TOTAL</th>
                  ${model.players.map((p) => `
                    <td class="rbd-tf-val font-mono-num tabular-nums ${p.isWinner ? 'is-winner' : ''}">${p.total}</td>
                  `).join('')}
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      ` : `
        <div class="p-4 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 text-center text-xs text-inkMuted dark:text-white/60">
          Partida finalizada sin rondas puntuadas.
        </div>
      `}

      ${(legendHtml || isWideTable) ? `
        <div class="rbd-foot-meta font-mono-num">
          ${legendHtml}
          ${isWideTable ? `<span class="rbd-swipe-hint">← desliza la tabla →</span>` : ''}
        </div>
      ` : ''}
    </div>
  `;
}

function renderCategoryBreakdownModalBody(m, g, breakdown) {
  const catModel = extractCategoryBreakdownModel(m, g, breakdown);
  if (!catModel) return '';
  const { players, rows, tieNotes, eyebrow, gameColor, gameColor2 } = catModel;
  const nPlayers = players.length;
  const isWide = nPlayers >= 4;
  const isCompact = rows.length >= 7;

  const heroHtml = renderBreakdownDarkHeroHtml({
    gameColor,
    gameColor2,
    eyebrow,
    players,
  });

  return `
    <div class="rbd-wrap space-y-2.5">
      ${heroHtml}

      <div class="rbd-table-card">
        <div class="rbd-table-scroll">
          <table class="rbd-table is-cat-table ${isWide ? 'is-wide' : ''} ${isCompact ? 'is-compact' : ''}">
            <thead>
              <tr>
                <th class="rbd-sticky rbd-th-round rbd-th-cat">Categoría</th>
                ${players.map((p) => `
                  <th class="rbd-th-player ${p.isWinner ? 'is-winner' : ''}">
                    <span class="rbd-th-pl-inner">
                      <span class="rbd-dot" style="background:${p.color};"></span>
                      <span class="truncate">${esc(p.name)}</span>
                    </span>
                  </th>
                `).join('')}
              </tr>
            </thead>
            <tbody>
              ${rows.map((row) => `
                <tr>
                  <th scope="row" class="rbd-sticky rbd-rcol rbd-cat-lbl">${esc(row.label)}</th>
                  ${row.vals.map((v) => {
                    const isBest = row.hasSpread && v === row.maxV && row.maxV > 0;
                    const toneCls = v < 0 ? 'is-neg-txt' : (isBest ? 'is-pos-txt' : (v === 0 ? 'is-muted' : 'is-neutral'));
                    return `
                      <td class="rbd-cell ${toneCls}">
                        <div class="rbd-cell-inner">
                          <span class="rbd-val font-mono-num tabular-nums">${v < 0 ? `−${Math.abs(v)}` : v}</span>
                        </div>
                      </td>
                    `;
                  }).join('')}
                </tr>
              `).join('')}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" class="rbd-sticky rbd-tf-label font-mono-num">TOTAL</th>
                ${players.map((p) => `
                  <td class="rbd-tf-val font-mono-num tabular-nums ${p.isWinner ? 'is-winner' : ''}">${p.total}</td>
                `).join('')}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      ${tieNotes.length > 0 ? `
        <div class="rbd-cat-notes font-mono-num">
          ${tieNotes.map((p) => `<span><strong>${esc(p.name)}:</strong> ${esc(p.tieNote)}</span>`).join(' · ')}
        </div>
      ` : ''}
    </div>
  `;
}


function ensureCoopUiStyles() {
  if (typeof document === 'undefined' || document.getElementById('ludo-coop-ui-css')) return;
  const st = document.createElement('style');
  st.id = 'ludo-coop-ui-css';
  st.textContent = `
    /* Expediente individual de partida cooperativa + Bitácora del Equipo */
    .cbd-hero{position:relative;overflow:hidden;border-radius:20px;padding:15px 16px;background:linear-gradient(145deg,#12211D 0%,#0E1916 58%,color-mix(in srgb,var(--g-col,#227554) 30%,#0D1714) 100%);border:1px solid rgba(255,255,255,0.10);color:#FFFFFF}
    .cbd-status-pill{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;font-size:10px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;flex-shrink:0}
    .cbd-status-pill.is-win{background:rgba(16,185,129,0.22);border:1px solid rgba(52,211,153,0.40);color:#6EE7B7}
    .cbd-status-pill.is-loss{background:rgba(244,63,94,0.20);border:1px solid rgba(251,113,133,0.38);color:#FDA4AF}
    .cbd-card{border-radius:16px;padding:12px 13px;background:#FFFFFF;border:1px solid rgba(15,23,28,0.075)}
    html.dark .cbd-card{background:#182420;border-color:rgba(255,255,255,0.08)}
    .cbd-sec-lbl{font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:0.11em;color:#64748B;margin-bottom:8px;display:flex;align-items:center;justify-content:space-between;gap:8px}
    html.dark .cbd-sec-lbl{color:rgba(255,255,255,0.52)}

    /* The Crew: cuadrícula de 50 misiones y tira de sesión */
    .crew-grid-50{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:4px}
    .crew-cell{height:24px;border-radius:7px;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:800;background:rgba(15,23,28,0.045);color:#64748B;border:1px solid rgba(15,23,28,0.055)}
    html.dark .crew-cell{background:rgba(255,255,255,0.045);color:rgba(255,255,255,0.42);border-color:rgba(255,255,255,0.06)}
    .crew-cell.is-done{background:rgba(16,185,129,0.16);color:#047857;border-color:rgba(16,185,129,0.34)}
    html.dark .crew-cell.is-done{background:rgba(16,185,129,0.24);color:#6EE7B7;border-color:rgba(52,211,153,0.38)}
    .crew-cell.is-stuck{background:rgba(244,63,94,0.14);color:#BE123C;border-color:rgba(244,63,94,0.34)}
    html.dark .crew-cell.is-stuck{background:rgba(244,63,94,0.22);color:#FDA4AF;border-color:rgba(251,113,133,0.36)}
    .crew-cell{transition:transform 0.12s ease,border-color 0.14s ease}
    button.crew-cell{cursor:pointer}
    button.crew-cell:active{transform:scale(0.92)}
    .crew-cell.is-done-chal{background:rgba(139,92,246,0.16);color:#6D28D9;border-color:rgba(139,92,246,0.38)}
    html.dark .crew-cell.is-done-chal{background:rgba(167,139,250,0.24);color:#DDD6FE;border-color:rgba(192,132,252,0.44)}
    .crew-cell.is-pending-chal{background:rgba(139,92,246,0.055);color:#7C3AED;border-color:rgba(139,92,246,0.18)}
    html.dark .crew-cell.is-pending-chal{background:rgba(167,139,250,0.075);color:rgba(216,180,254,0.68);border-color:rgba(192,132,252,0.18)}
    .crew-cell.is-next{background:rgba(37,99,235,0.12);color:#1D4ED8;border:1.5px dashed rgba(37,99,235,0.55)}
    html.dark .crew-cell.is-next{background:rgba(96,165,250,0.16);color:#93C5FD;border:1.5px dashed rgba(147,197,253,0.55)}
    .crew-cell.is-next-chal{background:rgba(139,92,246,0.14);color:#6D28D9;border:1.5px dashed rgba(139,92,246,0.62)}
    html.dark .crew-cell.is-next-chal{background:rgba(167,139,250,0.20);color:#DDD6FE;border:1.5px dashed rgba(192,132,252,0.65)}

    /* Take Time: matriz 10 capítulos × 4 relojes */
    .tt-chap-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
    .tt-chap-row{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 8px;border-radius:11px;background:#F6F8FA;border:1px solid rgba(15,23,28,0.06)}
    html.dark .tt-chap-row{background:rgba(255,255,255,0.035);border-color:rgba(255,255,255,0.07)}
    .tt-chap-row.is-complete{background:rgba(16,185,129,0.08);border-color:rgba(16,185,129,0.24)}
    html.dark .tt-chap-row.is-complete{background:rgba(16,185,129,0.12);border-color:rgba(52,211,153,0.26)}
    .tt-clock-dot{width:20px;height:20px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;font-size:9.5px;font-weight:800;background:rgba(15,23,28,0.06);color:#64748B}
    html.dark .tt-clock-dot{background:rgba(255,255,255,0.07);color:rgba(255,255,255,0.45)}
    .tt-clock-dot.is-done{background:#10B981;color:#FFFFFF}
    .tt-clock-dot.is-stuck{background:#E11D48;color:#FFFFFF}
    .tt-clock-dot.is-next{background:rgba(37,99,235,0.14);color:#1D4ED8;box-shadow:inset 0 0 0 1.4px rgba(37,99,235,0.55)}
    html.dark .tt-clock-dot.is-next{background:rgba(96,165,250,0.18);color:#93C5FD;box-shadow:inset 0 0 0 1.4px rgba(147,197,253,0.55)}

    /* Pandemic: 4 viales de cura */
    .pand-vials{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
    .pand-vial{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px;border-radius:12px;border:1px solid rgba(15,23,28,0.07);background:#F6F8FA;opacity:0.46}
    html.dark .pand-vial{background:rgba(255,255,255,0.035);border-color:rgba(255,255,255,0.07)}
    .pand-vial.is-cured{opacity:1;background:color-mix(in srgb,var(--v-col) 12%,#FFFFFF);border-color:color-mix(in srgb,var(--v-col) 36%,transparent)}
    html.dark .pand-vial.is-cured{background:color-mix(in srgb,var(--v-col) 18%,#16211E);border-color:color-mix(in srgb,var(--v-col) 45%,transparent)}
    .pand-vial-dot{width:22px;height:22px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;color:#FFFFFF;font-size:11px;font-weight:900}
    .pand-vial.is-eradicated{opacity:1;background:var(--v-col);border-color:var(--v-col);box-shadow:0 3px 10px color-mix(in srgb,var(--v-col) 32%,transparent)}
    .pand-vial.is-eradicated .pand-vial-dot{background:rgba(255,255,255,0.24) !important;color:#FFFFFF}
    .pand-vial.is-eradicated .pand-vial-name,.pand-vial.is-eradicated .pand-vial-st{color:#FFFFFF !important}

    /* Barras de progreso cooperativas */
    .cbd-prog-track{height:7px;border-radius:999px;overflow:hidden;background:rgba(15,23,28,0.08)}
    html.dark .cbd-prog-track{background:rgba(255,255,255,0.09)}
    .cbd-prog-fill{height:100%;border-radius:999px;transition:width 0.35s ease}
    .cbd-pill-pilot{display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:7px;font-size:9.5px;font-weight:800;background:rgba(2,132,199,0.13);border:1px solid rgba(2,132,199,0.30);color:#0369A1}
    html.dark .cbd-pill-pilot{background:rgba(56,189,248,0.18);border-color:rgba(56,189,248,0.38);color:#7DD3FC}
    .cbd-pill-copilot{display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:7px;font-size:9.5px;font-weight:800;background:rgba(217,119,6,0.14);border:1px solid rgba(217,119,6,0.32);color:#B45309}
    html.dark .cbd-pill-copilot{background:rgba(251,191,36,0.18);border-color:rgba(251,191,36,0.38);color:#FCD34D}
    .cbd-pill-jarvis{display:inline-flex;align-items:center;padding:2px 7px;border-radius:7px;font-size:10px;font-weight:800;background:rgba(37,99,235,0.12);border:1px solid rgba(37,99,235,0.26);color:#1D4ED8}
    html.dark .cbd-pill-jarvis{background:rgba(96,165,250,0.18);border-color:rgba(96,165,250,0.34);color:#93C5FD}
    .cbd-pill-teal{display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:9px;font-size:11px;font-weight:800;background:rgba(15,118,110,0.12);border:1px solid rgba(15,118,110,0.26);color:#0F766E}
    html.dark .cbd-pill-teal{background:rgba(45,212,191,0.16);border-color:rgba(45,212,191,0.32);color:#5EEAD4}
    .cbd-pill-rose{display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:9px;font-size:11px;font-weight:800;background:rgba(225,29,72,0.11);border:1px solid rgba(225,29,72,0.26);color:#BE123C}
    html.dark .cbd-pill-rose{background:rgba(251,113,133,0.16);border-color:rgba(251,113,133,0.34);color:#FDA4AF}
    .cbd-txt-sky{color:#0369A1}
    html.dark .cbd-txt-sky{color:#7DD3FC}
    .cbd-pill-crew-task{display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:7px;font-size:10px;font-weight:800;background:rgba(30,58,138,0.11);border:1px solid rgba(30,58,138,0.24);color:#1E3A8A}
    html.dark .cbd-pill-crew-task{background:rgba(96,165,250,0.16);border-color:rgba(96,165,250,0.32);color:#93C5FD}
    .cbd-pill-crew-chal{display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:7px;font-size:10px;font-weight:800;background:rgba(126,34,206,0.10);border:1px solid rgba(126,34,206,0.24);color:#7E22CE}
    html.dark .cbd-pill-crew-chal{background:rgba(192,132,252,0.16);border-color:rgba(192,132,252,0.32);color:#D8B4FE}

    /* The Crew: Cabecera espacial unificada (Expediente + Bitácora) */
    .cbd-hero.is-crew-space,.ghs-hero.is-crew-space{background:radial-gradient(circle at 86% 18%,rgba(56,189,248,0.22) 0%,transparent 46%),radial-gradient(circle at 14% 88%,rgba(129,140,248,0.18) 0%,transparent 52%),linear-gradient(148deg,#070D19 0%,#0E1B36 56%,#162447 100%) !important;border:1px solid rgba(148,163,184,0.22) !important;box-shadow:0 10px 26px rgba(7,13,25,0.26)}
    .cbd-hero.is-crew-space .ghs-kpi-cell,.ghs-hero.is-crew-space .ghs-kpi-cell{background:rgba(255,255,255,0.065);border-color:rgba(148,163,184,0.16)}
    .crew-hero-ico{background:rgba(56,189,248,0.13);border:1px solid rgba(125,211,252,0.32);color:#BAE6FD}
    .crew-hero-eye{color:rgba(186,230,253,0.86)}
    .crew-hero-sub{color:rgba(224,242,254,0.74)}
    .crew-space-bg{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:0}
    .crew-hero-kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding-top:4px}
    .crew-kpi-box{border-radius:13px;padding:8px 9px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.10);backdrop-filter:blur(4px);min-width:0}
    .crew-kpi-lbl{font-size:9px;font-weight:800;letter-spacing:0.11em;text-transform:uppercase;color:rgba(148,163,184,0.88);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .crew-kpi-val{font-size:17px;font-weight:800;line-height:1.15;margin-top:3px;color:#FFFFFF;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .crew-kpi-sub{font-size:9.5px;font-weight:600;color:rgba(203,213,225,0.72);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

    /* Trayectoria orbital 1 -> 50 */
    .crew-orbit-track{position:relative;height:8px;border-radius:999px;background:rgba(15,23,42,0.075);overflow:hidden}
    html.dark .crew-orbit-track{background:rgba(255,255,255,0.08)}
    .crew-orbit-seg{position:absolute;top:0;bottom:0;border-radius:999px;background:linear-gradient(90deg,#2563EB 0%,#06B6D4 55%,#10B981 100%);box-shadow:0 0 8px rgba(16,185,129,0.35)}
    .crew-orbit-seg.is-loss{background:linear-gradient(90deg,#2563EB 0%,#F43F5E 100%);box-shadow:0 0 8px rgba(244,63,94,0.32)}

    /* Rejilla de nodos de misión (5 columnas simétricas con carga T / RETO) */
    .crew-log-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
    .crew-node{border-radius:11px;padding:6px 4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border:1px solid rgba(15,23,42,0.08);background:#F8FAFC}
    html.dark .crew-node{background:rgba(255,255,255,0.04);border-color:rgba(255,255,255,0.08)}
    .crew-node.is-task-done{background:linear-gradient(180deg,rgba(16,185,129,0.11) 0%,rgba(37,99,235,0.07) 100%);border-color:rgba(16,185,129,0.32)}
    html.dark .crew-node.is-task-done{background:linear-gradient(180deg,rgba(16,185,129,0.18) 0%,rgba(59,130,246,0.12) 100%);border-color:rgba(52,211,153,0.34)}
    .crew-node.is-chal-done{background:linear-gradient(180deg,rgba(139,92,246,0.13) 0%,rgba(37,99,235,0.07) 100%);border-color:rgba(139,92,246,0.34)}
    html.dark .crew-node.is-chal-done{background:linear-gradient(180deg,rgba(167,139,250,0.20) 0%,rgba(59,130,246,0.12) 100%);border-color:rgba(192,132,252,0.36)}
    .crew-node.is-stuck{background:rgba(244,63,94,0.11);border-color:rgba(244,63,94,0.34)}
    html.dark .crew-node.is-stuck{background:rgba(244,63,94,0.18);border-color:rgba(251,113,133,0.38)}
    .crew-node-num{font-size:11px;font-weight:800;line-height:1.1;color:#0F172A}
    html.dark .crew-node-num{color:#F8FAFC}
    .crew-node.is-stuck .crew-node-num{color:#BE123C}
    html.dark .crew-node.is-stuck .crew-node-num{color:#FDA4AF}
    .crew-node-sub{font-size:8.5px;font-weight:800;letter-spacing:0.04em;text-transform:uppercase;line-height:1.1;color:#047857}
    html.dark .crew-node-sub{color:#6EE7B7}
    .crew-node.is-chal-done .crew-node-sub{color:#7E22CE}
    html.dark .crew-node.is-chal-done .crew-node-sub{color:#D8B4FE}
    .crew-node.is-stuck .crew-node-sub{color:#E11D48}
    html.dark .crew-node.is-stuck .crew-node-sub{color:#FDA4AF}

    .crew-clean-badge{display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:8px;font-size:10px;font-weight:800;background:rgba(16,185,129,0.11);border:1px solid rgba(16,185,129,0.25);color:#047857}
    html.dark .crew-clean-badge{background:rgba(16,185,129,0.18);border-color:rgba(52,211,153,0.32);color:#6EE7B7}
    .crew-distress-badge{display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:8px;font-size:10px;font-weight:800;background:rgba(245,158,11,0.13);border:1px solid rgba(245,158,11,0.30);color:#B45309}
    html.dark .crew-distress-badge{background:rgba(251,191,36,0.18);border-color:rgba(251,191,36,0.34);color:#FCD34D}
    .crew-jarvis-chip{display:inline-flex;align-items:center;gap:5px;padding:4px 9px 4px 5px;border-radius:12px;background:rgba(37,99,235,0.08);border:1px dashed rgba(37,99,235,0.34);color:#1D4ED8;font-size:11.5px;font-weight:800}
    html.dark .crew-jarvis-chip{background:rgba(96,165,250,0.13);border-color:rgba(147,197,253,0.36);color:#93C5FD}
    .crew-jarvis-av{width:20px;height:20px;border-radius:999px;background:linear-gradient(135deg,#1E3A8A,#0284C7);color:#FFFFFF;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}

    /* Botón estratégico de lanzamiento al Mapa Orbital */
    .crew-map-btn{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;font-size:10px;font-weight:800;letter-spacing:0.04em;text-transform:uppercase;background:linear-gradient(135deg,#0F1E3C,#1D4ED8);color:#E0F2FE;border:1px solid rgba(125,211,252,0.34);box-shadow:0 3px 10px rgba(29,78,216,0.22);transition:transform 0.14s ease,box-shadow 0.14s ease}
    .crew-map-btn:active{transform:scale(0.95)}
    html.dark .crew-map-btn{background:linear-gradient(135deg,rgba(56,189,248,0.22),rgba(99,102,241,0.26));color:#BAE6FD;border-color:rgba(125,211,252,0.36);box-shadow:0 3px 12px rgba(56,189,248,0.16)}
    .crew-key-dot{width:8px;height:8px;border-radius:3px;display:inline-block;flex-shrink:0}

    /* Mapa Orbital de Progreso v3 — Nivel Legendario (Carta Estelar NASA × Slay the Spire) */
    @keyframes cmapRadarPulse{0%{transform:translate(-50%,-50%) scale(0.90);opacity:0.86}72%{transform:translate(-50%,-50%) scale(1.58);opacity:0}100%{transform:translate(-50%,-50%) scale(1.58);opacity:0}}
    @keyframes cmapRadarPulse2{0%{transform:translate(-50%,-50%) scale(0.90);opacity:0.65}72%{transform:translate(-50%,-50%) scale(1.88);opacity:0}100%{transform:translate(-50%,-50%) scale(1.88);opacity:0}}
    @keyframes cmapShipFloat{0%,100%{transform:translateY(0px) rotate(-14deg)}50%{transform:translateY(-4px) rotate(-9deg)}}
    @keyframes cmapDashFlow{to{stroke-dashoffset:-22}}
    @keyframes cmapEnergyPulse{to{stroke-dashoffset:-36}}
    @keyframes cmapTwinkle{0%,100%{opacity:0.22;transform:scale(0.85)}50%{opacity:0.95;transform:scale(1.25)}}
    @keyframes cmapComet{0%{transform:translate(0,0) rotate(-32deg);opacity:0}6%{opacity:0.85}24%{transform:translate(-260px,162px) rotate(-32deg);opacity:0}100%{transform:translate(-260px,162px) rotate(-32deg);opacity:0}}

    .cmap-shell{display:flex;flex-direction:column;gap:7px}
    .cmap-hud-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;border-radius:14px;background:radial-gradient(circle at 85% 50%,rgba(56,189,248,0.18),transparent 52%),linear-gradient(135deg,#070E1E,#0F1F40);border:1px solid rgba(148,163,184,0.22);color:#FFFFFF}
    .cmap-hud-stats{display:flex;align-items:center;gap:7px;min-width:0;flex-wrap:wrap}
    .cmap-hud-stat{display:inline-flex;align-items:baseline;gap:2.5px;font-size:10px;font-weight:700;color:rgba(203,213,225,0.78);white-space:nowrap}
    .cmap-hud-stat strong{font-family:"Space Grotesk","Manrope",sans-serif;font-size:13px;font-weight:800;color:#FFFFFF}
    .cmap-hud-stat.is-em strong{color:#6EE7B7}
    .cmap-hud-stat.is-sky strong{color:#7DD3FC}
    .cmap-hud-stat.is-vio strong{color:#D8B4FE}

    /* Barra radar de 5 sectores en rejilla exacta (cero recortes) */
    .cmap-sector-nav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}
    .cmap-sec-pill{position:relative;overflow:hidden;height:30px;padding:0 4px 3px;border-radius:10px;font-size:9.5px;font-weight:800;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;background:rgba(15,23,42,0.055);color:#475569;border:1px solid rgba(15,23,42,0.08);white-space:nowrap;transition:all 0.16s ease}
    html.dark .cmap-sec-pill{background:rgba(255,255,255,0.055);color:rgba(255,255,255,0.72);border-color:rgba(255,255,255,0.10)}
    .cmap-sec-pill.is-inview{background:rgba(14,165,233,0.13);color:#0369A1;border-color:rgba(14,165,233,0.45);box-shadow:0 2px 8px rgba(14,165,233,0.16)}
    html.dark .cmap-sec-pill.is-inview{background:rgba(56,189,248,0.18);color:#BAE6FD;border-color:rgba(125,211,252,0.48)}
    .cmap-sec-pill-row{display:inline-flex;align-items:center;gap:3px;line-height:1}
    .cmap-sec-dot{width:5.5px;height:5.5px;border-radius:999px;flex-shrink:0}
    .cmap-sec-mini-bar{position:absolute;left:4px;right:4px;bottom:2.5px;height:2.5px;border-radius:999px;background:rgba(148,163,184,0.22);overflow:hidden}
    .cmap-sec-mini-fill{height:100%;border-radius:999px;transition:width 0.3s ease}
    .cmap-focus-btn{height:24px;padding:0 9px;border-radius:8px;font-size:10px;font-weight:800;display:inline-flex;align-items:center;gap:4px;background:linear-gradient(135deg,#0EA5E9,#2563EB);color:#FFFFFF;border:1px solid rgba(186,230,253,0.48);box-shadow:0 2px 10px rgba(14,165,233,0.42);white-space:nowrap;flex-shrink:0}

    /* Lienzo estelar principal — altura calibrada para que el inspector entre 100% sin scroll externo */
    .cmap-viewport{position:relative;height:clamp(234px,37vh,304px);overflow-y:auto;overflow-x:hidden;border-radius:20px;background:linear-gradient(180deg,#030812 0%,#071429 19%,#10132C 40%,#19112E 60%,#151526 80%,#04191D 100%);border:1px solid rgba(148,163,184,0.26);box-shadow:inset 0 0 48px rgba(0,0,0,0.62),0 6px 20px rgba(3,8,18,0.24);-webkit-overflow-scrolling:touch;scroll-behavior:smooth}
    .cmap-canvas{position:relative;width:100%}
    .cmap-svg-layer{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}
    .cmap-scenery-layer{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1}
    .cmap-star{position:absolute;border-radius:999px;pointer-events:none}
    .cmap-star.is-twinkle{animation:cmapTwinkle 3.4s ease-in-out infinite}
    .cmap-comet{position:absolute;width:64px;height:1.5px;border-radius:999px;background:linear-gradient(90deg,#E0F2FE 0%,rgba(125,211,252,0.45) 38%,transparent 100%);pointer-events:none;opacity:0;animation:cmapComet 9s linear infinite}
    .cmap-biome-art{position:absolute;pointer-events:none;z-index:1;opacity:0.92}
    .cmap-coord-tick{position:absolute;font-size:8px;font-weight:700;letter-spacing:0.08em;color:rgba(148,163,184,0.24);pointer-events:none;z-index:1;user-select:none}
    .cmap-active-line{animation:cmapDashFlow 1.3s linear infinite}
    .cmap-energy-line{animation:cmapEnergyPulse 2.4s linear infinite}

    /* Compuertas de sector */
    .cmap-sector-gate{position:absolute;left:12px;right:12px;height:40px;transform:translateY(-50%);z-index:3;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 12px;border-radius:12px;background:rgba(6,12,24,0.82);border:1px solid rgba(255,255,255,0.12);backdrop-filter:blur(8px);box-shadow:0 4px 14px rgba(0,0,0,0.28)}
    .cmap-sector-left{display:flex;flex-direction:column;min-width:0;gap:1px}
    .cmap-sector-title{display:flex;align-items:center;gap:6px;min-width:0}
    .cmap-sector-name{font-size:10px;font-weight:800;letter-spacing:0.10em;text-transform:uppercase;color:#F8FAFC;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .cmap-sector-sub{font-size:9px;font-weight:600;color:rgba(148,163,184,0.82);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .cmap-sector-cnt{font-size:10px;font-weight:800;padding:2.5px 7.5px;border-radius:999px;background:rgba(255,255,255,0.09);color:#FFFFFF;flex-shrink:0}

    /* Planetas / nodos de misión */
    .cmap-node{position:absolute;transform:translate(-50%,-50%);z-index:5;width:42px;height:42px;border-radius:999px;display:flex;align-items:center;justify-content:center;cursor:pointer;border:1.8px solid rgba(148,163,184,0.34);background:radial-gradient(circle at 30% 26%,#29384E 0%,#121B2E 62%,#060B15 100%);color:rgba(226,232,240,0.74);box-shadow:0 4px 12px rgba(0,0,0,0.42),inset 0 2px 4px rgba(255,255,255,0.16),inset -3px -4px 8px rgba(0,0,0,0.48);transition:transform 0.14s ease,box-shadow 0.14s ease}
    .cmap-node:active{transform:translate(-50%,-50%) scale(0.92)}
    .cmap-node::after{content:'';position:absolute;inset:3px;border-radius:999px;background:linear-gradient(145deg,rgba(255,255,255,0.22) 0%,transparent 46%,rgba(0,0,0,0.18) 100%);pointer-events:none;z-index:1}
    .cmap-node-num{font-family:"Space Grotesk","Manrope",sans-serif;font-size:13px;font-weight:800;line-height:1;letter-spacing:-0.02em;position:relative;z-index:2;text-shadow:0 1px 4px rgba(0,0,0,0.52)}

    .cmap-node.is-done-task{background:radial-gradient(circle at 28% 24%,#6EE7B7 0%,#10B981 40%,#047857 76%,#022C22 100%);border-color:rgba(167,243,208,0.90);color:#FFFFFF;box-shadow:0 0 20px rgba(16,185,129,0.50),inset 0 2px 6px rgba(255,255,255,0.38)}
    .cmap-node.is-done-chal{background:radial-gradient(circle at 28% 24%,#E9D5FF 0%,#A855F7 42%,#6B21A8 76%,#2E1065 100%);border-color:rgba(243,232,255,0.92);color:#FFFFFF;box-shadow:0 0 22px rgba(168,85,247,0.58),inset 0 2px 6px rgba(255,255,255,0.38)}
    .cmap-node.is-pending-chal{background:radial-gradient(circle at 30% 26%,#3F2569 0%,#1D1236 66%,#0C0719 100%);border-color:rgba(192,132,252,0.50);color:#E9D5FF}
    .cmap-node.is-next{width:48px;height:48px;background:radial-gradient(circle at 28% 24%,#7DD3FC 0%,#0EA5E9 40%,#1D4ED8 76%,#172554 100%);border:2.2px solid #E0F2FE;color:#FFFFFF;box-shadow:0 0 28px rgba(56,189,248,0.82),inset 0 2px 7px rgba(255,255,255,0.46)}
    .cmap-node.is-next.is-chal-node{background:radial-gradient(circle at 28% 24%,#F5D0FE 0%,#C026D3 44%,#6D28D9 78%,#2E1065 100%);border-color:#FAE8FF;box-shadow:0 0 28px rgba(192,132,252,0.80)}
    .cmap-node.is-stuck{background:radial-gradient(circle at 28% 24%,#FDA4AF 0%,#E11D48 52%,#881337 100%);border-color:#FFE4E6;color:#FFFFFF;box-shadow:0 0 18px rgba(244,63,94,0.58)}
    .cmap-node.is-boss-50{width:56px;height:56px;background:radial-gradient(circle at 28% 24%,#FEF08A 0%,#F59E0B 36%,#0F766E 74%,#042F2E 100%);border:2.2px solid rgba(253,224,71,0.92);color:#FFFFFF;box-shadow:0 0 30px rgba(250,204,21,0.50)}
    .cmap-node.is-selected{box-shadow:0 0 0 3px #FFFFFF,0 0 26px rgba(56,189,248,0.90) !important;z-index:8}

    /* Corchetes HUD en finales de sector (M10, M20, M30, M40, M50) */
    .cmap-boss-brackets{position:absolute;inset:-6px;border-radius:14px;border:1.4px dashed rgba(125,211,252,0.34);pointer-events:none;z-index:0}
    .cmap-node.is-boss-50 .cmap-boss-brackets{inset:-8px;border-color:rgba(253,224,71,0.55)}

    .cmap-planet-ring{position:absolute;left:50%;top:50%;width:60px;height:18px;border-radius:999px;border:1.5px solid rgba(216,180,254,0.74);transform:translate(-50%,-50%) rotate(-20deg);pointer-events:none;z-index:1}
    .cmap-node.is-boss-50 .cmap-planet-ring{width:80px;height:24px;border-width:1.8px;border-color:rgba(253,224,71,0.85)}
    .cmap-node.is-pending-chal .cmap-planet-ring{border-color:rgba(192,132,252,0.38)}
    .cmap-radar-ring{position:absolute;left:50%;top:50%;width:52px;height:52px;border-radius:999px;border:2px solid rgba(56,189,248,0.85);pointer-events:none;animation:cmapRadarPulse 2.3s cubic-bezier(0.22,1,0.36,1) infinite;z-index:0}
    .cmap-radar-ring-2{position:absolute;left:50%;top:50%;width:52px;height:52px;border-radius:999px;border:1.4px solid rgba(125,211,252,0.55);pointer-events:none;animation:cmapRadarPulse2 2.3s cubic-bezier(0.22,1,0.36,1) 0.55s infinite;z-index:0}

    /* Nave flotando junto a la misión actual */
    .cmap-ship-badge{position:absolute;top:-15px;right:-15px;width:24px;height:24px;border-radius:999px;background:linear-gradient(135deg,#0EA5E9,#1D4ED8);border:1.8px solid #E0F2FE;color:#FFFFFF;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 14px rgba(14,165,233,0.72);animation:cmapShipFloat 2.6s ease-in-out infinite;z-index:4;pointer-events:none}

    /* Micro-badge limpio en nodos completados o fallidos */
    .cmap-mini-badge{position:absolute;right:-3px;bottom:-3px;width:17px;height:17px;border-radius:999px;display:flex;align-items:center;justify-content:center;background:#071224;border:1.5px solid #34D399;color:#6EE7B7;z-index:4;line-height:1}
    .cmap-node.is-done-chal .cmap-mini-badge{border-color:#E9D5FF;color:#F3E8FF;font-size:9px}
    .cmap-node.is-stuck .cmap-mini-badge{border-color:#FDA4AF;color:#FDA4AF}

    /* Etiquetas de telemetría flotantes con línea conectora y punto */
    .cmap-callout{position:absolute;transform:translateY(-50%);z-index:4;pointer-events:auto;cursor:pointer;padding:5px 9px;border-radius:11px;background:rgba(8,15,30,0.76);border:1px solid rgba(148,163,184,0.18);backdrop-filter:blur(6px);max-width:56%;transition:border-color 0.14s ease,background 0.14s ease,transform 0.12s ease}
    .cmap-callout:active{transform:translateY(-50%) scale(0.97)}
    .cmap-callout.is-right::before,.cmap-callout.is-left::before{content:'';position:absolute;top:50%;width:10px;height:1.5px;background:rgba(148,163,184,0.34);transform:translateY(-50%)}
    .cmap-callout.is-right::before{left:-10px}
    .cmap-callout.is-left::before{right:-10px}
    .cmap-callout.is-done-call{background:rgba(6,78,59,0.36);border-color:rgba(52,211,153,0.32)}
    .cmap-callout.is-done-call::before{background:rgba(52,211,153,0.52)}
    .cmap-callout.is-chal-done-call{background:rgba(88,28,135,0.42);border-color:rgba(192,132,252,0.40)}
    .cmap-callout.is-chal-done-call::before{background:rgba(192,132,252,0.56)}
    .cmap-callout.is-next-call{background:rgba(12,74,110,0.62);border-color:rgba(56,189,248,0.68);box-shadow:0 4px 16px rgba(14,165,233,0.24)}
    .cmap-callout.is-next-call::before{background:rgba(56,189,248,0.82)}
    .cmap-callout.is-active-call{background:rgba(30,58,138,0.68);border-color:rgba(186,230,253,0.80);box-shadow:0 4px 16px rgba(56,189,248,0.30)}
    .cmap-callout.is-right{text-align:left}
    .cmap-callout.is-left{text-align:right}
    .cmap-call-top{display:flex;align-items:center;gap:5px;font-size:10.5px;font-weight:800;color:#F8FAFC;line-height:1.15;white-space:nowrap}
    .cmap-callout.is-left .cmap-call-top{justify-content:flex-end}
    .cmap-call-tag{font-size:9px;font-weight:800;padding:1.5px 5.5px;border-radius:5px;background:rgba(56,189,248,0.18);color:#7DD3FC}
    .cmap-call-tag.is-chal{background:rgba(192,132,252,0.24);color:#E9D5FF}
    .cmap-call-tag.is-next{background:rgba(56,189,248,0.34);color:#FFFFFF}
    .cmap-call-tag.is-boss{background:rgba(250,204,21,0.24);color:#FEF08A}
    .cmap-call-mod{display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;border-radius:5px;background:rgba(245,158,11,0.22);color:#FCD34D;flex-shrink:0}
    .cmap-call-sub{font-size:9.5px;font-weight:600;color:rgba(203,213,225,0.78);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

    /* Panel inspector v3 (Command Deck compacto + cartas visuales + intensidad) */
    .cmap-inspector{border-radius:16px;padding:9px 12px;background:#FFFFFF;border:1px solid rgba(15,23,28,0.08);box-shadow:0 4px 16px rgba(15,23,28,0.05)}
    html.dark .cmap-inspector{background:#182420;border-color:rgba(255,255,255,0.09)}
    .cmap-mod-pill{display:inline-flex;align-items:center;gap:3.5px;padding:2px 6.5px;border-radius:7px;font-size:9.5px;font-weight:800;background:rgba(245,158,11,0.13);border:1px solid rgba(245,158,11,0.28);color:#B45309}
    html.dark .cmap-mod-pill{background:rgba(251,191,36,0.16);border-color:rgba(251,191,36,0.32);color:#FCD34D}
    .cmap-load-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 8px;border-radius:10px;background:rgba(15,23,42,0.035);border:1px solid rgba(15,23,42,0.055)}
    html.dark .cmap-load-row{background:rgba(255,255,255,0.04);border-color:rgba(255,255,255,0.065)}
    .cmap-card-pips{display:flex;align-items:center;gap:3px;flex-wrap:wrap}
    .cmap-mini-card{width:10px;height:13px;border-radius:2.5px;background:linear-gradient(180deg,#38BDF8,#2563EB);border:1px solid rgba(255,255,255,0.45);box-shadow:0 1px 2px rgba(37,99,235,0.25);display:inline-block}
    .cmap-mini-card.is-done{background:linear-gradient(180deg,#34D399,#059669)}
    .cmap-intensity{display:inline-flex;align-items:center;gap:2.5px;flex-shrink:0}
    .cmap-int-bar{width:4px;height:10px;border-radius:2px;background:rgba(148,163,184,0.24)}
    .cmap-int-bar.is-on-1{background:#10B981}
    .cmap-int-bar.is-on-2{background:#38BDF8}
    .cmap-int-bar.is-on-3{background:#F59E0B}
    .cmap-int-bar.is-on-4{background:#A855F7}
    .cmap-int-bar.is-on-5{background:#F43F5E}

    /* Pandemic v2: Centro de Control CDC (Siluetas de Personajes + Mapamundi Real + Cápsulas Lab) */
    @keyframes pandPulse{0%{transform:scale(0.85);opacity:0.85}100%{transform:scale(1.72);opacity:0}}
    @keyframes pandArcFlow{to{stroke-dashoffset:-14}}
    .pand-map-pulse{transform-box:fill-box;transform-origin:center;animation:pandPulse 2.2s ease-out infinite}
    .pand-air-arc{animation:pandArcFlow 1.8s linear infinite}

    .cbd-hero.is-pand-cdc,.ghs-hero.is-pand-cdc{background:radial-gradient(circle at 86% 22%,color-mix(in srgb,var(--pand-accent,#0EA5E9) 26%,transparent) 0%,transparent 52%),radial-gradient(circle at 12% 88%,rgba(16,185,129,0.18) 0%,transparent 52%),linear-gradient(148deg,#06111B 0%,#0A1E2E 56%,#0E2836 100%) !important;border:1px solid rgba(125,211,252,0.22) !important;box-shadow:0 10px 26px rgba(6,17,27,0.28)}
    .cbd-hero.is-pand-cdc.is-tier-omega{background:radial-gradient(circle at 84% 20%,rgba(251,191,36,0.24) 0%,transparent 50%),radial-gradient(circle at 16% 88%,rgba(16,185,129,0.24) 0%,transparent 52%),linear-gradient(148deg,#051613 0%,#092620 56%,#123128 100%) !important;border-color:rgba(253,224,71,0.32) !important}
    .cbd-hero.is-pand-cdc.is-tier-near{background:radial-gradient(circle at 86% 20%,rgba(251,146,60,0.24) 0%,transparent 50%),radial-gradient(circle at 14% 88%,rgba(225,29,72,0.22) 0%,transparent 52%),linear-gradient(148deg,#1D0D0F 0%,#2E1418 56%,#361A14 100%) !important;border-color:rgba(251,146,60,0.30) !important}
    .cbd-hero.is-pand-cdc.is-tier-collapse{background:radial-gradient(circle at 86% 20%,rgba(244,63,94,0.28) 0%,transparent 50%),radial-gradient(circle at 14% 88%,rgba(159,18,57,0.24) 0%,transparent 52%),linear-gradient(148deg,#1A070B 0%,#2D0B14 56%,#3B0F1A 100%) !important;border-color:rgba(251,113,133,0.30) !important}
    .cbd-hero.is-pand-cdc .ghs-kpi-cell,.ghs-hero.is-pand-cdc .ghs-kpi-cell{background:rgba(255,255,255,0.065);border-color:rgba(255,255,255,0.13);backdrop-filter:blur(4px)}

    /* Escenario de siluetas de la unidad en cabecera */
    .pand-cdc-bg{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:0}
    .pand-squad-stage{position:absolute;right:8px;top:36px;display:flex;align-items:flex-end;pointer-events:none;z-index:1;mask-image:linear-gradient(180deg,#000 56%,transparent 100%);-webkit-mask-image:linear-gradient(180deg,#000 56%,transparent 100%)}
    .pand-squad-stage.is-bitacora{top:34px;right:12px}
    .pand-squad-fig{display:inline-flex;align-items:flex-end;color:var(--r-col,#BAE6FD);opacity:0.34;margin-left:-14px;filter:drop-shadow(0 0 12px color-mix(in srgb,var(--r-col,#38BDF8) 55%,transparent))}
    .pand-squad-fig:first-child{margin-left:0}
    .pand-hero-ico{background:color-mix(in srgb,var(--pand-accent,#0EA5E9) 18%,rgba(255,255,255,0.08));border:1px solid color-mix(in srgb,var(--pand-accent,#38BDF8) 42%,rgba(255,255,255,0.18));color:#E0F2FE}
    .cbd-hero.is-pand-cdc.is-tier-omega .pand-hero-ico{background:rgba(251,191,36,0.16);border-color:rgba(253,224,71,0.38);color:#FDE68A}
    .cbd-hero.is-pand-cdc.is-tier-collapse .pand-hero-ico,.cbd-hero.is-pand-cdc.is-tier-near .pand-hero-ico{background:rgba(244,63,94,0.18);border-color:rgba(251,113,133,0.38);color:#FECDD3}
    .cbd-status-pill.is-omega{background:rgba(251,191,36,0.22);border:1px solid rgba(253,224,71,0.48);color:#FEF08A}

    /* Mapamundi real CDC + tira de capas de rol */
    .pand-map-box{border-radius:15px;overflow:hidden;background:radial-gradient(circle at 50% 42%,#0D2034 0%,#050C16 100%);border:1px solid rgba(148,163,184,0.22);box-shadow:inset 0 0 32px rgba(0,0,0,0.48)}
    .pand-map-box.is-tier-omega{background:radial-gradient(circle at 50% 42%,#09261F 0%,#04110E 100%);border-color:rgba(52,211,153,0.34)}
    .pand-map-box.is-tier-near,.pand-map-box.is-tier-collapse{background:radial-gradient(circle at 50% 42%,#240E16 0%,#0D0508 100%);border-color:rgba(244,63,94,0.30)}
    .pand-map-zone,.pand-map-role-layer{transition:opacity 0.20s ease}
    .pand-role-arc-glow{opacity:0;transition:opacity 0.20s ease}
    .pand-role-arc-line{opacity:0.48;transition:opacity 0.20s ease,stroke-width 0.20s ease}
    .pand-role-extra-arc{opacity:0.86;transition:opacity 0.20s ease}
    .pand-role-marker{opacity:0.90;transition:opacity 0.20s ease}

    .pand-map-box.has-focus .pand-map-zone,.pand-map-box.has-focus .pand-map-role-layer{opacity:0.16}
    .pand-map-box.has-focus .pand-map-zone.is-focused,.pand-map-box.has-focus .pand-map-role-layer.is-focused{opacity:1}
    .pand-map-role-layer.is-focused .pand-role-arc-glow{opacity:0.28}
    .pand-map-role-layer.is-focused .pand-role-arc-line{opacity:1;stroke-width:1.6;animation:pandArcFlow 1.5s linear infinite}
    .pand-map-role-layer.is-focused .pand-role-extra-arc{opacity:1}
    .pand-map-role-layer.is-focused .pand-role-marker{opacity:1}

    .pand-map-footer{background:rgba(4,10,19,0.86);border-top:1px solid rgba(255,255,255,0.08);padding:7px 8px;display:flex;flex-direction:column;gap:5px}
    .pand-map-legend{display:grid;grid-template-columns:repeat(var(--p-cols,2),minmax(0,1fr));gap:6px}
    .pand-layer-chip{display:flex;align-items:center;gap:7px;min-width:0;padding:5px 8px;border-radius:10px;text-align:left;background:rgba(255,255,255,0.055);border:1px solid rgba(255,255,255,0.09);cursor:pointer;transition:background 0.14s ease,border-color 0.14s ease,transform 0.12s ease}
    .pand-layer-chip:active{transform:scale(0.97)}
    .pand-layer-chip.is-selected{background:color-mix(in srgb,var(--r-glow,#38BDF8) 22%,rgba(15,23,42,0.78));border-color:var(--r-glow,#7DD3FC);box-shadow:0 0 12px color-mix(in srgb,var(--r-glow,#38BDF8) 32%,transparent)}
    .pand-layer-ico{width:22px;height:22px;border-radius:7px;background:rgba(255,255,255,0.07);display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}
    .pand-layer-chip.is-selected .pand-layer-ico{background:color-mix(in srgb,var(--r-glow,#38BDF8) 24%,rgba(255,255,255,0.08))}
    .pand-layer-txt{display:flex;flex-direction:column;min-width:0;line-height:1.15;gap:1px}
    .pand-layer-role{font-size:10.5px;font-weight:800;color:#F8FAFC;white-space:nowrap}
    .pand-layer-sub{font-size:8.5px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:rgba(203,213,225,0.68);white-space:nowrap}
    .pand-layer-chip.is-selected .pand-layer-sub{color:var(--r-glow,#BAE6FD)}
    .pand-map-readout{font-size:9.5px;font-weight:600;color:rgba(203,213,225,0.78);line-height:1.3;text-align:center;padding:1px 4px;transition:color 0.15s ease}
    .pand-map-readout.is-hl{color:#F8FAFC;font-weight:700}

    /* Cápsulas compactas de cepas (2×2 elegantes en Expediente y 4-col compactas en Bitácora) */
    .pand-cap-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
    .pand-cap{display:flex;align-items:center;gap:8px;padding:7px 9px;border-radius:12px;text-align:left;background:#F6F8FA;border:1px solid rgba(15,23,28,0.075);transition:transform 0.12s ease,border-color 0.15s ease,box-shadow 0.15s ease}
    button.pand-cap{cursor:pointer}
    button.pand-cap:active{transform:scale(0.97)}
    html.dark .pand-cap{background:rgba(255,255,255,0.038);border-color:rgba(255,255,255,0.08)}
    .pand-cap.is-cured{background:color-mix(in srgb,var(--v-col) 9%,#FFFFFF);border-color:color-mix(in srgb,var(--v-col) 30%,transparent)}
    html.dark .pand-cap.is-cured{background:color-mix(in srgb,var(--v-col) 15%,#16211E);border-color:color-mix(in srgb,var(--v-col) 38%,transparent)}
    .pand-cap.is-eradicated{background:linear-gradient(135deg,color-mix(in srgb,var(--v-col) 16%,#ECFDF5) 0%,color-mix(in srgb,var(--v-col) 8%,#FFFFFF) 100%);border-color:color-mix(in srgb,var(--v-col) 46%,transparent)}
    html.dark .pand-cap.is-eradicated{background:linear-gradient(135deg,color-mix(in srgb,var(--v-col) 28%,#06261E) 0%,color-mix(in srgb,var(--v-col) 14%,#141F1C) 100%);border-color:color-mix(in srgb,var(--v-col) 55%,transparent)}
    .pand-cap.is-active-strain{background:rgba(244,63,94,0.06);border-color:rgba(244,63,94,0.24)}
    html.dark .pand-cap.is-active-strain{background:rgba(244,63,94,0.11);border-color:rgba(251,113,133,0.30)}
    .pand-cap.is-selected{box-shadow:0 0 0 2px var(--v-col)}
    .pand-cap-ico{width:28px;height:28px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;color:#FFFFFF;background:var(--v-col);box-shadow:0 2px 6px color-mix(in srgb,var(--v-col) 32%,transparent)}
    .pand-cap.is-active-strain .pand-cap-ico{opacity:0.45}
    .pand-cap-st{font-size:8.5px;font-weight:800;letter-spacing:0.05em;text-transform:uppercase;padding:2px 5.5px;border-radius:6px;white-space:nowrap;flex-shrink:0}
    .pand-cap-st.is-erad{background:rgba(16,185,129,0.16);color:#047857}
    html.dark .pand-cap-st.is-erad{background:rgba(16,185,129,0.24);color:#6EE7B7}
    .pand-cap-st.is-cured{background:color-mix(in srgb,var(--v-col) 14%,transparent);color:var(--v-col)}
    html.dark .pand-cap-st.is-cured{background:color-mix(in srgb,var(--v-col) 24%,transparent);color:#E2E8F0}
    .pand-cap-st.is-act{background:rgba(225,29,72,0.13);color:#BE123C}
    html.dark .pand-cap-st.is-act{background:rgba(251,113,133,0.20);color:#FDA4AF}

    /* Tira compacta de erradicaciones en Bitácora (4 columnas bajas y limpias) */
    .pand-erad-strip{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
    .pand-erad-tile{display:flex;flex-direction:column;align-items:center;gap:3px;padding:7px 4px;border-radius:11px;background:#F6F8FA;border:1px solid rgba(15,23,28,0.07)}
    html.dark .pand-erad-tile{background:rgba(255,255,255,0.035);border-color:rgba(255,255,255,0.07)}
    .pand-erad-tile.has-cnt{background:color-mix(in srgb,var(--v-col) 11%,#FFFFFF);border-color:color-mix(in srgb,var(--v-col) 36%,transparent)}
    html.dark .pand-erad-tile.has-cnt{background:color-mix(in srgb,var(--v-col) 20%,#15201D);border-color:color-mix(in srgb,var(--v-col) 46%,transparent)}
    .pand-erad-dot{width:18px;height:18px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;background:var(--v-col);color:#FFFFFF}
    .pand-erad-tile:not(.has-cnt) .pand-erad-dot{opacity:0.35}

    /* Medidor de brotes 0 -> 8 con números */
    .pand-outbreak-meter{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px}
    .pand-ob-pip{height:18px;border-radius:7px;display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:800;color:#94A3B8;background:rgba(15,23,42,0.055);border:1px solid rgba(15,23,42,0.06)}
    html.dark .pand-ob-pip{background:rgba(255,255,255,0.05);border-color:rgba(255,255,255,0.07);color:rgba(255,255,255,0.34)}
    .pand-ob-pip.is-low{background:rgba(16,185,129,0.18);border-color:rgba(16,185,129,0.40);color:#047857}
    html.dark .pand-ob-pip.is-low{background:rgba(16,185,129,0.26);color:#6EE7B7}
    .pand-ob-pip.is-mid{background:rgba(245,158,11,0.20);border-color:rgba(245,158,11,0.42);color:#B45309}
    html.dark .pand-ob-pip.is-mid{background:rgba(245,158,11,0.26);color:#FCD34D}
    .pand-ob-pip.is-high{background:rgba(249,115,22,0.22);border-color:rgba(249,115,22,0.45);color:#C2410C}
    html.dark .pand-ob-pip.is-high{background:rgba(249,115,22,0.30);color:#FDBA74}
    .pand-ob-pip.is-crit{background:#E11D48;border-color:#FB7185;color:#FFFFFF;box-shadow:0 2px 8px rgba(225,29,72,0.42)}
    .pand-ob-pip.is-skull:not(.is-crit){border-style:dashed;border-color:rgba(225,29,72,0.28);color:rgba(225,29,72,0.55)}

    /* Tarjetas de Especialistas CDC (presencia real del personaje + rasgo) */
    .pand-dossier-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
    .pand-dossier-grid.is-single{grid-template-columns:1fr}
    .pand-dossier-card{display:flex;align-items:center;gap:8px;padding:7px 8px 7px 7px;border-radius:13px;text-align:left;background:linear-gradient(135deg,color-mix(in srgb,var(--r-col,#0369A1) 9%,#FFFFFF) 0%,#FFFFFF 100%);border:1px solid color-mix(in srgb,var(--r-col,#0369A1) 28%,transparent);min-width:0;transition:transform 0.12s ease,box-shadow 0.15s ease}
    button.pand-dossier-card{cursor:pointer}
    button.pand-dossier-card:active{transform:scale(0.97)}
    .pand-dossier-card.is-selected{box-shadow:0 0 0 2px var(--r-col,#0EA5E9)}
    .pand-dossier-card.is-span-full{grid-column:1 / -1}
    .pand-dossier-card.is-jarvis-card{border-style:dashed}
    html.dark .pand-dossier-card{background:linear-gradient(135deg,color-mix(in srgb,var(--r-col,#0369A1) 18%,#14201D) 0%,#16221F 100%);border-color:color-mix(in srgb,var(--r-col,#0369A1) 36%,transparent)}
    .pand-portrait{width:40px;height:40px;border-radius:11px;background:radial-gradient(circle at 50% 25%,color-mix(in srgb,var(--r-col,#0369A1) 88%,#FFFFFF) 0%,var(--r-col,#0369A1) 60%,color-mix(in srgb,var(--r-col,#0369A1) 62%,#000000) 100%);color:rgba(15,23,42,0.78);display:inline-flex;align-items:flex-end;justify-content:center;overflow:hidden;flex-shrink:0;box-shadow:0 3px 8px color-mix(in srgb,var(--r-col,#0369A1) 30%,transparent),inset 0 1px 2px rgba(255,255,255,0.35)}
    .pand-syn-pill{display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:999px;font-size:9.5px;font-weight:800;letter-spacing:0.04em;text-transform:uppercase;background:color-mix(in srgb,var(--syn-col,#0EA5E9) 14%,transparent);border:1px solid color-mix(in srgb,var(--syn-col,#0EA5E9) 34%,transparent);color:var(--syn-col,#0284C7);white-space:nowrap}
    html.dark .pand-syn-pill{color:#E0F2FE;background:color-mix(in srgb,var(--syn-col,#38BDF8) 22%,transparent)}

    /* Sky Team: Cabina EFIS + ECAM + Radar ATC */
    .cbd-hero.is-sky-cockpit,.ghs-hero.is-sky-cockpit{background:radial-gradient(circle at 86% 20%,rgba(14,165,233,0.24) 0%,transparent 50%),radial-gradient(circle at 14% 88%,rgba(37,99,235,0.20) 0%,transparent 52%),linear-gradient(148deg,#060F1E 0%,#0B1D36 56%,#102542 100%) !important;border:1px solid rgba(125,211,252,0.24) !important;box-shadow:0 10px 26px rgba(6,15,30,0.28)}
    .cbd-hero.is-sky-cockpit.is-tier-ace{background:radial-gradient(circle at 84% 20%,rgba(251,191,36,0.22) 0%,transparent 50%),radial-gradient(circle at 16% 88%,rgba(14,165,233,0.22) 0%,transparent 52%),linear-gradient(148deg,#070E1A 0%,#101E34 56%,#17263A 100%) !important;border-color:rgba(253,224,71,0.32) !important}
    .cbd-hero.is-sky-cockpit.is-tier-incident{background:radial-gradient(circle at 86% 20%,rgba(244,63,94,0.26) 0%,transparent 50%),radial-gradient(circle at 14% 88%,rgba(245,158,11,0.18) 0%,transparent 52%),linear-gradient(148deg,#190910 0%,#2B1019 56%,#35141D 100%) !important;border-color:rgba(251,113,133,0.30) !important}
    .cbd-hero.is-sky-cockpit .ghs-kpi-cell,.ghs-hero.is-sky-cockpit .ghs-kpi-cell{background:rgba(255,255,255,0.065);border-color:rgba(255,255,255,0.13);backdrop-filter:blur(4px)}
    .sky-cockpit-bg{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:0}
    .sky-iata-plaque{width:44px;height:44px;border-radius:13px;background:rgba(14,165,233,0.16);border:1px solid rgba(125,211,252,0.34);color:#E0F2FE;display:flex;flex-direction:column;align-items:center;justify-content:center;flex-shrink:0;line-height:1}
    .cbd-hero.is-sky-cockpit.is-tier-incident .sky-iata-plaque{background:rgba(244,63,94,0.18);border-color:rgba(251,113,133,0.38);color:#FFE4E6}
    .sky-pfd-box{border-radius:15px;overflow:hidden;background:linear-gradient(180deg,#050C18 0%,#091628 100%);border:1px solid rgba(148,163,184,0.24);box-shadow:inset 0 0 28px rgba(0,0,0,0.48)}
    .sky-pfd-box.is-loss{border-color:rgba(251,113,133,0.32)}
    .sky-efis-topbar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 11px;background:rgba(4,10,20,0.92);border-bottom:1px solid rgba(148,163,184,0.16)}
    .sky-efis-reset-btn{padding:2px 8px;border-radius:7px;font-size:9px;font-weight:800;background:rgba(14,165,233,0.22);border:1px solid rgba(125,211,252,0.45);color:#BAE6FD;white-space:nowrap;flex-shrink:0}
    .sky-pfd-readout{padding:6px 10px;background:rgba(4,10,20,0.88);border-top:1px solid rgba(255,255,255,0.08);font-size:9.5px;font-weight:600;color:rgba(203,213,225,0.82);text-align:center;line-height:1.3;transition:color 0.14s ease}
    .sky-pfd-readout.is-hl{color:#F8FAFC;font-weight:700}

    /* Panel ECAM 2×3 de los 6 sistemas de cabina */
    .sky-ecam-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
    .sky-ecam-btn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:7px 4px;border-radius:11px;border:1px solid rgba(15,23,42,0.08);background:#F6F8FA;color:#64748B;cursor:pointer;transition:transform 0.12s ease,border-color 0.14s ease,box-shadow 0.14s ease}
    .sky-ecam-btn:active{transform:scale(0.96)}
    html.dark .sky-ecam-btn{background:rgba(255,255,255,0.04);border-color:rgba(255,255,255,0.08);color:rgba(255,255,255,0.58)}
    .sky-ecam-btn.is-ok{background:rgba(16,185,129,0.10);border-color:rgba(16,185,129,0.30);color:#047857}
    html.dark .sky-ecam-btn.is-ok{background:rgba(16,185,129,0.16);border-color:rgba(52,211,153,0.34);color:#6EE7B7}
    .sky-ecam-btn.is-fail{background:rgba(244,63,94,0.13);border-color:rgba(244,63,94,0.42);color:#BE123C}
    html.dark .sky-ecam-btn.is-fail{background:rgba(244,63,94,0.20);border-color:rgba(251,113,133,0.46);color:#FDA4AF}
    .sky-ecam-btn.is-selected{box-shadow:0 0 0 2px var(--sel-col,#0EA5E9);border-color:var(--sel-col,#0EA5E9);background:color-mix(in srgb,var(--sel-col,#0EA5E9) 10%,#FFFFFF);transform:translateY(-1px)}
    html.dark .sky-ecam-btn.is-selected{background:color-mix(in srgb,var(--sel-col,#0EA5E9) 18%,#16221F)}
    .sky-ecam-btn.is-fail.is-selected{box-shadow:0 0 0 2px #F43F5E;border-color:#F43F5E;background:rgba(244,63,94,0.16)}
    html.dark .sky-ecam-btn.is-fail.is-selected{background:rgba(244,63,94,0.24)}
    .sky-ecam-lbl{font-size:10px;font-weight:800;line-height:1.1;white-space:nowrap}
    .sky-ecam-owner{font-size:8.5px;font-weight:700;opacity:0.72;text-transform:uppercase;letter-spacing:0.04em}

    .sky-pfd-zone{transition:opacity 0.18s ease,filter 0.18s ease}
    .sky-pfd-box.has-zone-focus .sky-pfd-zone{opacity:0.28}
    .sky-pfd-box.has-zone-focus .sky-pfd-zone.is-focused{opacity:1;filter:drop-shadow(0 0 6px rgba(56,189,248,0.75))}
    .sky-ecam-led{position:absolute;top:6px;right:6px;width:6px;height:6px;border-radius:999px;background:rgba(148,163,184,0.35)}
    .sky-ecam-btn{position:relative}
    .sky-ecam-btn.is-ok .sky-ecam-led{background:#10B981;box-shadow:0 0 6px rgba(16,185,129,0.65)}
    .sky-ecam-btn.is-nominal .sky-ecam-led{background:#10B981;opacity:0.78}
    .sky-ecam-btn.is-fail .sky-ecam-led{background:#F43F5E;box-shadow:0 0 7px rgba(244,63,94,0.85)}

    /* Mapa Mundial ATC Interactivo en Bitácora */
    .sky-radar-map{border-radius:14px;overflow:hidden;background:radial-gradient(circle at 50% 45%,#0B1F36 0%,#050C17 100%);border:1px solid rgba(56,189,248,0.24);box-shadow:inset 0 0 28px rgba(0,0,0,0.48)}
    .sky-route-glow{opacity:0;transition:opacity 0.18s ease}
    .sky-route-item,.sky-ap-pin{transition:opacity 0.18s ease}
    .sky-radar-map.has-ap-focus .sky-route-item,.sky-radar-map.has-ap-focus .sky-ap-pin{opacity:0.20}
    .sky-radar-map.has-ap-focus .sky-route-item.is-focused,.sky-radar-map.has-ap-focus .sky-ap-pin.is-focused{opacity:1}
    .sky-route-item.is-focused .sky-route-glow{opacity:0.32}
    .sky-route-item.is-focused .sky-route-line{stroke-width:1.8;opacity:1;animation:pandArcFlow 1.5s linear infinite}
    .sky-atc-strip{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 9px;background:rgba(4,10,20,0.88);border-top:1px solid rgba(255,255,255,0.08)}
    .sky-atc-strip-txt{font-size:9.5px;font-weight:600;color:rgba(203,213,225,0.82);line-height:1.3;min-width:0;flex:1}
    .sky-atc-strip-txt.is-hl{color:#F8FAFC;font-weight:700}
    .sky-atc-fly-btn{padding:3px 9px;border-radius:7px;font-size:9.5px;font-weight:800;background:linear-gradient(135deg,#0EA5E9,#2563EB);color:#FFFFFF;white-space:nowrap;flex-shrink:0}
    .sky-ap-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
    .sky-ap-chip{display:flex;align-items:center;justify-content:space-between;gap:5px;padding:5.5px 8px;border-radius:10px;text-align:left;background:#F6F8FA;border:1px solid rgba(15,23,42,0.07);font-size:10px;font-weight:700;color:#475569;cursor:pointer;transition:transform 0.12s ease,border-color 0.14s ease,box-shadow 0.14s ease}
    .sky-ap-chip:active{transform:scale(0.97)}
    html.dark .sky-ap-chip{background:rgba(255,255,255,0.038);border-color:rgba(255,255,255,0.075);color:rgba(255,255,255,0.68)}
    .sky-ap-chip.is-done{background:rgba(16,185,129,0.10);border-color:rgba(16,185,129,0.32);color:#047857}
    html.dark .sky-ap-chip.is-done{background:rgba(16,185,129,0.16);border-color:rgba(52,211,153,0.34);color:#6EE7B7}
    .sky-ap-chip.is-selected{box-shadow:0 0 0 1.8px #38BDF8;border-color:#38BDF8}
  
    /* Take Time — Estética de Alta Relojería Sol & Luna + 10 Sobres Lacrados */
    .tt-obs-bg{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:0}
    .ghs-hero.is-tt-bitacora{background:radial-gradient(circle at 86% 24%,rgba(245,208,118,0.18) 0%,transparent 48%),radial-gradient(circle at 12% 88%,rgba(99,102,241,0.18) 0%,transparent 52%),linear-gradient(148deg,#0B0D1C 0%,#14162D 58%,#1F1916 100%) !important;border:1px solid rgba(212,154,42,0.28) !important;box-shadow:0 10px 26px rgba(11,13,28,0.28)}
    .ghs-hero.is-tt-bitacora .ghs-kpi-cell{background:rgba(255,255,255,0.055);border-color:rgba(245,208,118,0.16)}
    .tt-hero-ico{background:rgba(245,208,118,0.13);border:1px solid rgba(245,208,118,0.34);color:#FEF08A}

    /* Expediente · Reloj de Bolsillo compacto (el reloj y los botones caben JUNTOS en pantalla!) */
    .tt-watch-card{position:relative;overflow:hidden;border-radius:20px;padding:12px 14px 11px;background:radial-gradient(circle at 50% 42%,rgba(212,154,42,0.16) 0%,rgba(99,102,241,0.10) 48%,transparent 72%),linear-gradient(168deg,#0B0D1C 0%,#14152B 56%,#19141C 100%);border:1px solid rgba(212,154,42,0.32);box-shadow:0 10px 26px rgba(11,13,28,0.30);color:#FFFFFF}
    .tt-watch-card.is-loss{background:radial-gradient(circle at 50% 42%,rgba(244,63,94,0.16) 0%,rgba(99,102,241,0.10) 48%,transparent 72%),linear-gradient(168deg,#140A12 0%,#22111D 58%,#16111B 100%);border-color:rgba(251,113,133,0.32)}
    .tt-watch-caption{text-align:center;font-size:10px;font-weight:700;color:#FDE68A;padding:3px 10px;border-radius:999px;background:rgba(255,255,255,0.06);border:1px solid rgba(245,208,118,0.22);display:inline-flex;align-items:center;gap:5px;max-width:100%}
    .tt-watch-card.is-loss .tt-watch-caption{color:#FDA4AF;border-color:rgba(251,113,133,0.26)}
    .tt-watch-rail{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin-top:8px;padding-top:8px;border-top:1px solid rgba(245,208,118,0.16)}
    .tt-watch-stat{text-align:center;padding:0 4px;min-width:0}
    .tt-watch-stat + .tt-watch-stat{border-left:1px solid rgba(245,208,118,0.14)}
    .tt-watch-stat-lbl{font-size:8.5px;font-weight:800;letter-spacing:0.10em;text-transform:uppercase;color:rgba(203,213,225,0.58)}
    .tt-watch-stat-val{font-size:13.5px;font-weight:800;color:#FFFFFF;line-height:1.15;margin-top:1px}
    .tt-watch-stat-sub{font-size:9px;font-weight:600;color:rgba(203,213,225,0.62);margin-top:1px}

    .tt-sobres-btn{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;font-size:10px;font-weight:800;letter-spacing:0.04em;text-transform:uppercase;background:linear-gradient(135deg,#181A33,#8A5A12);color:#FEF3C7;border:1px solid rgba(245,208,118,0.42);box-shadow:0 3px 10px rgba(138,90,18,0.20)}
    .tt-sobres-btn:active{transform:scale(0.95)}
    .tt-sess-node{border-radius:11px;padding:5px 4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.5px;border:1px solid rgba(15,23,42,0.08);background:#F8FAFC;cursor:pointer;transition:transform 0.12s ease,border-color 0.14s ease,box-shadow 0.14s ease}
    .tt-sess-node:active{transform:scale(0.95)}
    html.dark .tt-sess-node{background:rgba(255,255,255,0.04);border-color:rgba(255,255,255,0.08)}
    .tt-sess-node.is-clean{background:rgba(16,185,129,0.09);border-color:rgba(16,185,129,0.32)}
    html.dark .tt-sess-node.is-clean{background:rgba(16,185,129,0.16);border-color:rgba(52,211,153,0.36)}
    .tt-sess-node.is-retry{background:rgba(245,158,11,0.12);border-color:rgba(217,119,6,0.38)}
    html.dark .tt-sess-node.is-retry{background:rgba(251,191,36,0.18);border-color:rgba(251,191,36,0.44)}
    .tt-sess-node.is-stuck{background:rgba(225,29,72,0.11);border-color:rgba(225,29,72,0.38)}
    html.dark .tt-sess-node.is-stuck{background:rgba(244,63,94,0.20);border-color:rgba(251,113,133,0.44)}
    .tt-sess-node.is-focused{box-shadow:0 0 0 2px #D49A2A !important;border-color:#D49A2A !important}

    /* 10 Sobres lacrados con pliegue SVG dedicado encima del contenido (cero solapes + contraste real!) */
    .tt-envelopes-hud{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 11px;border-radius:14px;background:linear-gradient(135deg,#0B0D1C,#181933,#231B16);border:1px solid rgba(212,154,42,0.30);color:#FFFFFF}
    .tt-hud-metric{display:inline-flex;align-items:baseline;gap:3px;font-size:10px;font-weight:700;color:rgba(226,232,240,0.78)}
    .tt-hud-metric strong{font-family:"Space Grotesk","Manrope",sans-serif;font-size:13.5px;font-weight:800}
    .tt-hud-next{height:26px;padding:0 10px;border-radius:8px;font-size:10px;font-weight:800;background:linear-gradient(135deg,#D49A2A,#9A6815);color:#FFFBEB;border:1px solid rgba(254,240,138,0.45);flex-shrink:0}
    .tt-env-tile{position:relative;overflow:hidden;display:flex;flex-direction:column;border-radius:15px;padding:0;background:linear-gradient(180deg,#FFFDF7 0%,#F5EEE0 100%);border:1px solid rgba(158,104,20,0.22);box-shadow:0 2px 6px rgba(15,23,42,0.05);transition:transform 0.12s ease,border-color 0.15s ease,box-shadow 0.15s ease}
    .tt-env-tile:active{transform:scale(0.97)}
    html.dark .tt-env-tile{background:linear-gradient(180deg,#1A2224 0%,#141A1C 100%);border-color:rgba(245,208,118,0.16)}
    .tt-env-flap-svg{display:block;width:100%;height:17px;flex-shrink:0;pointer-events:none}
    .tt-env-body{display:flex;align-items:center;gap:8px;padding:3px 9px 9px 9px;width:100%;min-width:0}

    .tt-env-tile.is-sealed{background:linear-gradient(148deg,#0B211A 0%,#123127 58%,#1D281D 100%);border-color:rgba(212,154,42,0.52);box-shadow:0 4px 12px rgba(6,78,59,0.22)}
    .tt-env-tile.is-next-env{background:linear-gradient(148deg,#11142D 0%,#1B1B3C 56%,#271E16 100%);border-color:rgba(245,208,118,0.56);box-shadow:0 4px 12px rgba(17,20,45,0.24)}
    .tt-env-tile.is-stuck-env{background:linear-gradient(148deg,#220C15 0%,#30111D 60%,#1D121A 100%);border-color:rgba(251,113,133,0.48);box-shadow:0 4px 12px rgba(136,19,55,0.22)}
    .tt-env-tile.is-selected{border-color:#F5D076 !important;box-shadow:0 0 0 2.5px rgba(212,154,42,0.48),0 6px 14px rgba(15,23,42,0.16) !important}

    .tt-env-st{display:inline-flex;align-items:center;padding:1.5px 6px;border-radius:6px;font-size:9.5px;font-weight:800;background:rgba(15,23,28,0.06);color:#64748B}
    html.dark .tt-env-st{background:rgba(255,255,255,0.08);color:rgba(255,255,255,0.62)}
    .tt-env-st.is-done{background:rgba(16,185,129,0.24);color:#6EE7B7;border:1px solid rgba(52,211,153,0.34)}
    .tt-env-st.is-stuck{background:rgba(244,63,94,0.24);color:#FDA4AF;border:1px solid rgba(251,113,133,0.36)}
    .tt-env-st.is-next{background:rgba(245,158,11,0.24);color:#FEF08A;border:1px solid rgba(245,208,118,0.42)}
    .tt-inspector-dark{border-radius:16px;padding:11px 12px;background:linear-gradient(155deg,#0B0D1C 0%,#15172E 62%,#1D1816 100%);border:1px solid rgba(212,154,42,0.30);box-shadow:0 8px 20px rgba(11,13,28,0.24)}
    .tt-insp-badge-dark{padding:3px 8px;border-radius:8px;font-size:9.5px;font-weight:800;flex-shrink:0}
    .tt-insp-badge-dark.is-clean{background:rgba(16,185,129,0.20);color:#6EE7B7;border:1px solid rgba(52,211,153,0.34)}
    .tt-insp-badge-dark.is-retry{background:rgba(245,158,11,0.20);color:#FDE68A;border:1px solid rgba(251,191,36,0.36)}
    .tt-insp-badge-dark.is-stuck{background:rgba(225,29,72,0.22);color:#FDA4AF;border:1px solid rgba(251,113,133,0.38)}
    .tt-insp-badge-dark.is-pending{background:rgba(129,140,248,0.18);color:#C7D2FE;border:1px solid rgba(165,180,252,0.30)}
    .tt-insp-clock-dark{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:6px 4px;border-radius:10px;border:1px solid rgba(255,255,255,0.10);background:rgba(255,255,255,0.05);color:rgba(226,232,240,0.62)}
    .tt-insp-clock-dark.is-clean{background:rgba(16,185,129,0.16);border-color:rgba(52,211,153,0.38);color:#6EE7B7}
    .tt-insp-clock-dark.is-retry{background:rgba(245,158,11,0.18);border-color:rgba(251,191,36,0.42);color:#FDE68A}
    .tt-insp-clock-dark.is-stuck{background:rgba(225,29,72,0.20);border-color:rgba(251,113,133,0.42);color:#FDA4AF}
    .tt-insp-clock-dark.is-next{background:rgba(212,154,42,0.16);border:1.5px dashed rgba(245,208,118,0.58);color:#FEF08A}
    .tt-insp-clock-dark.is-focused{box-shadow:0 0 0 2px #F5D076 !important;border-color:#F5D076 !important}
`;
  document.head.appendChild(st);
}

function renderCoopBreakdownModalBody(m, g) {
  ensureLogModularUiStyles();
  ensureCoopUiStyles();
  const meta = m.meta || {};
  const won = meta.coopWon !== undefined ? Boolean(meta.coopWon) : (m.players || []).some((p) => p.winner);
  const players = Array.isArray(m.players) ? m.players : [];
  const dStr = formatDisplayDate(m.date, m.createdAtMs);

  let heroMain = won ? 'Misión superada' : 'Misión fallida';
  let heroSub = m.extraLabel || meta.playMode || 'Cooperativo';
  let detailCardHtml = '';

  let customHeroHtml = '';
  let crewIsJarvis = false;
  let pandUnitSynergy = null;
  if (g.extraType === 'the_crew') {
    const mFrom = Math.max(1, Math.min(50, Number(meta.missionFrom || meta.missionTo) || 1));
    const mTo = Math.max(mFrom, Math.min(50, Number(meta.missionTo || meta.missionFrom) || mFrom));
    const fails = Math.max(0, Number(meta.fails) || 0);
    const totalInSession = mTo - mFrom + 1;
    const crewStats = typeof getTheCrewRangeStats === 'function'
      ? getTheCrewRangeStats(mFrom, mTo, won)
      : { clearedMissions: won ? totalInSession : Math.max(0, totalInSession - 1), tasks: 0, challenges: 0 };
    const clearedInSession = crewStats.clearedMissions;
    const pctDelta = Math.round((clearedInSession / 50) * 100);
    crewIsJarvis = players.length === 2;
    heroMain = mFrom === mTo ? `Misión ${mTo}` : `Misiones ${mFrom} → ${mTo}`;
    heroSub = won ? 'Bitácora orbital · Noveno Planeta' : `Detenidos en Misión ${mTo}`;

    const segLeftPct = ((mFrom - 1) / 50) * 100;
    const segWidthPct = Math.max(3, (totalInSession / 50) * 100);
    const nextLabel = won && mTo < 50 ? `Próx. M${mTo + 1}` : (!won ? `Reintentar M${mTo}` : '50/50 Completa');

    customHeroHtml = `
      <div class="cbd-hero is-crew-space cover-sheen" style="--g-col:${g.color}; --g-col2:${g.color2 || g.color};">
        <div class="ghs-hero-rail" style="background:linear-gradient(90deg,#38BDF8,#6366F1,#34D399);"></div>
        ${renderTheCrewSpaceBgSvg({ players, isJarvis: crewIsJarvis })}
        <div class="relative z-10 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <span class="font-mono-num text-[10px] font-bold uppercase tracking-[0.12em] crew-hero-eye truncate">${esc(dStr)}${m.duration ? ` · ${m.duration}m` : ''}</span>
            <span class="cbd-status-pill font-mono-num ${won ? 'is-win' : 'is-loss'}">${won ? `${LMOD_SVG_CHECK}<span>Superado</span>` : `${LMOD_SVG_CROSS}<span>Derrota</span>`}</span>
          </div>
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-2xl crew-hero-ico flex items-center justify-center shrink-0 shadow-inner">
              ${gameIconSvg(g.icon, 'w-5 h-5')}
            </div>
            <div class="min-w-0">
              <div class="font-display text-lg font-extrabold text-white leading-tight truncate">${esc(heroMain)}</div>
              <div class="text-[11px] font-medium crew-hero-sub mt-0.5 truncate">${esc(heroSub)}</div>
            </div>
          </div>
          <div class="ghs-kpi-strip relative z-10">
            <div class="ghs-kpi-cell">
              <div class="ghs-kpi-lbl">Tramo</div>
              <div class="ghs-kpi-val text-emerald-300">+${pctDelta}%</div>
              <div class="ghs-kpi-sub truncate">${clearedInSession} ${clearedInSession === 1 ? 'misión' : 'misiones'}</div>
            </div>
            <div class="ghs-kpi-cell">
              <div class="ghs-kpi-lbl">Objetivos</div>
              <div class="ghs-kpi-val text-white">${crewStats.tasks > 0 ? `${crewStats.tasks}T` : (crewStats.challenges > 0 ? `${crewStats.challenges}R` : '0')}</div>
              <div class="ghs-kpi-sub truncate">${crewStats.tasks > 0 ? (crewStats.challenges > 0 ? `+${crewStats.challenges} ${crewStats.challenges === 1 ? 'reto' : 'retos'}` : (crewStats.tasks === 1 ? '1 tarea' : `${crewStats.tasks} tareas`)) : (crewStats.challenges > 0 ? 'retos esp.' : 'sin tareas')}</div>
            </div>
            <div class="ghs-kpi-cell">
              <div class="ghs-kpi-lbl">Vuelo</div>
              <div class="ghs-kpi-val ${fails === 0 ? 'text-amber-300' : 'text-white'}">${fails === 0 ? 'Limpio' : `${fails}F`}</div>
              <div class="ghs-kpi-sub truncate">${meta.distress ? 'Con socorro' : (fails === 0 ? '0 fallos' : `${fails} ${fails === 1 ? 'fallo' : 'fallos'}`)}</div>
            </div>
          </div>
        </div>
      </div>
    `;

    const nodes = [];
    const maxRender = 20;
    const stepCount = Math.min(totalInSession, maxRender);
    for (let i = 0; i < stepCount; i++) {
      const mNum = mFrom + i;
      const isFailCell = !won && mNum === mTo;
      const tCnt = typeof getTheCrewMissionTaskCount === 'function' ? getTheCrewMissionTaskCount(mNum) : 0;
      const nodeCls = isFailCell ? 'is-stuck' : (tCnt > 0 ? 'is-task-done' : 'is-chal-done');
      const nodeSub = isFailCell ? 'FALLO' : (tCnt > 0 ? `${tCnt}T` : 'RETO');
      const mTip = `Misión ${mNum} · ${tCnt > 0 ? `${tCnt} ${tCnt === 1 ? 'tarea' : 'tareas'}` : 'Reto especial'}`;
      nodes.push(`
        <button type="button" data-cbd-open-map="${mNum}" class="btn-tap crew-node ${nodeCls}" title="${esc(mTip)}">
          <span class="crew-node-num font-mono-num">M${mNum}</span>
          <span class="crew-node-sub font-mono-num">${nodeSub}</span>
        </button>
      `);
    }
    if (totalInSession > maxRender) {
      nodes.push(`
        <div class="crew-node is-task-done">
          <span class="crew-node-num font-mono-num">+${totalInSession - maxRender}</span>
          <span class="crew-node-sub font-mono-num">MÁS</span>
        </div>
      `);
    }

    detailCardHtml = `
      <div class="cbd-card space-y-2.5">
        <div class="cbd-sec-lbl font-mono-num" style="margin-bottom:0;">
          <span>Trayectoria orbital</span>
          <button type="button" data-cbd-open-map="${mTo}" class="btn-tap crew-map-btn">
            ${LMOD_SVG_ORBIT}
            <span>Mapa orbital</span>
          </button>
        </div>
        <div class="space-y-1">
          <div class="crew-orbit-track">
            <div class="crew-orbit-seg ${won ? '' : 'is-loss'}" style="left:${segLeftPct.toFixed(1)}%; width:${segWidthPct.toFixed(1)}%;"></div>
          </div>
          <div class="flex items-center justify-between font-mono-num text-[9.5px] font-bold text-inkMuted/70 dark:text-white/40">
            <span>M1</span>
            <span class="text-ink dark:text-white/75">${mFrom === mTo ? `Misión ${mTo}` : `M${mFrom} → M${mTo}`}</span>
            <span>M50</span>
          </div>
        </div>
        <div class="crew-log-grid">${nodes.join('')}</div>
        <div class="pt-1.5 border-t border-black/[0.06] dark:border-white/[0.07] flex items-center justify-between gap-2 flex-wrap">
          <div class="flex items-center gap-1.5 flex-wrap">
            ${fails === 0
              ? `<span class="crew-clean-badge font-mono-num">${LMOD_SVG_SHIELD_OK}<span>Vuelo limpio</span></span>`
              : `<span class="cbd-pill-rose font-mono-num" style="padding:3px 8px;font-size:10px;">${LMOD_SVG_CROSS}<span>${fails} ${fails === 1 ? 'fallo' : 'fallos'}</span></span>`}
            ${meta.distress ? `<span class="crew-distress-badge font-mono-num">${LMOD_SVG_RADIO}<span>Señal socorro</span></span>` : ''}
          </div>
          <span class="font-mono-num text-[10px] font-bold text-inkMuted dark:text-white/50">T = tareas · RETO = especial</span>
        </div>
      </div>
    `;
  } else if (g.extraType === 'take_time') {
    const sm = typeof getTakeTimeSessionMetrics === 'function' ? getTakeTimeSessionMetrics(meta, won) : null;
    const camp = typeof computeTakeTimeCampaignState === 'function' ? computeTakeTimeCampaignState() : null;
    const isPerfect = won && sm.totalFails === 0;

    heroMain = typeof formatTakeTimeRangeLabel === 'function'
      ? formatTakeTimeRangeLabel(sm.fromTT.chapter, sm.fromTT.clock, sm.toTT.chapter, sm.toTT.clock, { style: 'title' })
      : `Capítulo ${sm.toTT.chapter} · Reloj ${sm.toTT.clock}`;

    const statusBadgeTxt = isPerfect
      ? 'Sincronía perfecta'
      : (won ? 'Tramo superado' : `Atascados · Cap. ${sm.toTT.chapter} (R${sm.toTT.clock})`);

    const focusInit = sm.tIdx;
    const initClock = sm.clocks[sm.clocks.length - 1];
    const initCaption = initClock.isStuck
      ? `Capítulo ${initClock.chapter} · Reloj ${initClock.clock} — Bloqueo${sm.lossReason ? ` (${sm.lossReason})` : ''}`
      : (initClock.fails > 0
          ? `Capítulo ${initClock.chapter} · Reloj ${initClock.clock} — Superado tras ${initClock.fails} ${initClock.fails === 1 ? 'fallo' : 'fallos'}`
          : `Capítulo ${initClock.chapter} · Reloj ${initClock.clock} — Superado al 1.º intento`);

    const nextIdx = won ? (sm.tIdx < 39 ? sm.tIdx + 1 : -1) : sm.tIdx;
    const nextLbl = nextIdx >= 0 ? `Cap. ${Math.floor(nextIdx / 4) + 1}` : '40 / 40';
    const nextSub = nextIdx >= 0 ? `Reloj ${(nextIdx % 4) + 1}` : 'Completa';

    // Showcase propio de Take Time: Reloj de Bolsillo Sol y Luna como pieza central!
    customHeroHtml = `
      <div class="tt-watch-card ${won ? '' : 'is-loss'} cover-sheen">
        <div class="ghs-hero-rail" style="background:linear-gradient(90deg,#D49A2A,#FEF08A,#818CF8);"></div>
        <div class="relative z-10 space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <span class="font-mono-num text-[10px] font-bold uppercase tracking-[0.11em] truncate" style="color:rgba(254,240,138,0.78);">${esc(dStr)}${m.duration ? ` · ${m.duration}m` : ''}</span>
            <span class="cbd-status-pill font-mono-num ${isPerfect ? 'is-omega' : (won ? 'is-win' : 'is-loss')}">${won ? `${LMOD_SVG_CHECK}<span>${esc(statusBadgeTxt)}</span>` : `${LMOD_SVG_CROSS}<span>${esc(statusBadgeTxt)}</span>`}</span>
          </div>

          <div class="text-center">
            <div class="font-display text-lg font-extrabold text-white leading-tight">${esc(heroMain)}</div>
            <div class="font-mono-num text-[10px] font-semibold mt-0.5" style="color:rgba(254,243,199,0.72);">
              ${sm.clearedClocks} ${sm.clearedClocks === 1 ? 'reloj superado' : 'relojes superados'}${sm.totalFails > 0 ? ` · ${sm.totalFails} ${sm.totalFails === 1 ? 'fallo' : 'fallos'}` : ' · 0 fallos'}
            </div>
          </div>

          <div data-tt-watch-mount="1">
            ${renderTakeTimePocketWatchSvg({ metrics: sm, camp, won, focusIdx: focusInit })}
          </div>

          <div class="text-center">
            <span class="tt-watch-caption font-mono-num" data-tt-watch-caption="1">${esc(initCaption)}</span>
          </div>

          <div class="tt-watch-rail">
            <div class="tt-watch-stat">
              <div class="tt-watch-stat-lbl font-mono-num">Campaña</div>
              <div class="tt-watch-stat-val text-emerald-300 font-mono-num">${camp ? camp.clearedCount : sm.clearedClocks}/40</div>
              <div class="tt-watch-stat-sub font-mono-num">+${sm.pctDelta}% sesión</div>
            </div>
            <div class="tt-watch-stat">
              <div class="tt-watch-stat-lbl font-mono-num">Sincronía</div>
              <div class="tt-watch-stat-val ${sm.totalFails === 0 ? 'text-amber-300' : (won ? 'text-white' : 'text-coralBrand')} font-mono-num">${sm.totalFails === 0 ? '100%' : `${sm.cleanClocks}/${sm.totalClocks}`}</div>
              <div class="tt-watch-stat-sub font-mono-num">${sm.totalFails === 0 ? 'Al 1.º intento' : `${sm.totalFails} ${sm.totalFails === 1 ? 'fallo' : 'fallos'}`}</div>
            </div>
            <div class="tt-watch-stat">
              <div class="tt-watch-stat-lbl font-mono-num">${won ? 'Siguiente' : 'Reintento'}</div>
              <div class="tt-watch-stat-val text-amber-200 font-mono-num">${nextLbl}</div>
              <div class="tt-watch-stat-sub font-mono-num">${nextSub}</div>
            </div>
          </div>
        </div>
      </div>
    `;

    const groupedSess = new Map();
    sm.clocks.slice(0, 16).forEach((cl) => {
      if (!groupedSess.has(cl.chapter)) groupedSess.set(cl.chapter, []);
      groupedSess.get(cl.chapter).push(cl);
    });

    detailCardHtml = `
      <div class="cbd-card space-y-2.5">
        <div class="cbd-sec-lbl font-mono-num" style="margin-bottom:0;">
          <span>Relojes de esta sesión</span>
          <button type="button" data-cbd-open-tt-atlas="${sm.tIdx}" class="btn-tap tt-sobres-btn">
            ${gameIconSvg('clock', 'w-3 h-3')}
            <span>10 Sobres</span>
          </button>
        </div>

        <div class="space-y-1.5">
          ${Array.from(groupedSess.entries()).map(([chNum, items]) => `
            <div class="tt-ch-group-row">
              <span class="tt-ch-tag font-mono-num">Cap. ${chNum}</span>
              <div class="grid grid-cols-4 gap-1.5 flex-1">
                ${items.map((cl) => {
                  const stCls = cl.isStuck ? 'is-stuck' : (cl.fails > 0 ? 'is-retry' : 'is-clean');
                  const subTxt = cl.isStuck ? '✕ fallo' : (cl.fails > 0 ? `↻ ${cl.fails}f` : '✓ 1.º');
                  const isFoc = cl.idx === focusInit;
                  const capTxt = cl.isStuck
                    ? `Capítulo ${cl.chapter} · Reloj ${cl.clock} — Bloqueo${sm.lossReason ? ` (${sm.lossReason})` : ''}`
                    : (cl.fails > 0
                        ? `Capítulo ${cl.chapter} · Reloj ${cl.clock} — Superado tras ${cl.fails} ${cl.fails === 1 ? 'fallo' : 'fallos'}`
                        : `Capítulo ${cl.chapter} · Reloj ${cl.clock} — Superado al 1.º intento`);
                  return `
                    <button type="button" data-tt-clock-focus="${cl.idx}" data-tt-caption="${esc(capTxt)}"
                      class="tt-sess-node font-mono-num ${stCls} ${isFoc ? 'is-focused' : ''}">
                      <span class="text-[11px] font-extrabold text-ink dark:text-white leading-tight">R${cl.clock}</span>
                      <span class="text-[9px] font-bold leading-tight ${cl.isStuck ? 'text-coralBrand' : (cl.fails > 0 ? 'text-amber-700 dark:text-amber-300' : 'text-emeraldBrand dark:text-emerald-300')}">${subTxt}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          `).join('')}
        </div>

        <div class="pt-1 border-t border-black/[0.06] dark:border-white/[0.07] flex items-center justify-between gap-2 flex-wrap">
          <span class="font-mono-num text-[10px] font-bold text-inkMuted dark:text-white/55">
            ${sm.cleanClocks > 0 ? `${sm.cleanClocks} al 1.º` : ''}${sm.cleanClocks > 0 && sm.retriedClocks > 0 ? ' · ' : ''}${sm.retriedClocks > 0 ? `${sm.retriedClocks} con reintento` : ''}${!won ? `${(sm.cleanClocks + sm.retriedClocks) > 0 ? ' · ' : ''}Bloqueo en Cap. ${sm.toTT.chapter} (R${sm.toTT.clock})` : ''}
          </span>
          <span class="font-mono-num text-[10px] font-semibold text-inkMuted dark:text-white/45">Toca un reloj para mover las manecillas</span>
        </div>
      </div>
    `;
  } else if (g.extraType === 'pandemic') {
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
    const assignedRoles = players.map((p) => String(p.tag || '').trim()).filter(Boolean);
    const leadRoleMeta = assignedRoles.length > 0 && typeof getPandemicRoleMeta === 'function' ? getPandemicRoleMeta(assignedRoles[0]) : null;
    const pandAccentCol = leadRoleMeta ? (leadRoleMeta.glow || leadRoleMeta.col) : '#0EA5E9';

    const outcome = typeof getPandemicOutcomeProfile === 'function'
      ? getPandemicOutcomeProfile({ won, curesCount, eradCount, outbreaks, lossReason: reason })
      : { tier: won ? 'win' : 'collapse', code: won ? 'Cura Global' : 'Código Rojo', title: won ? 'Pandemia Contenida' : 'Colapso Global', sub: diff, rail: `linear-gradient(90deg,${g.color},${g.color2 || g.color})`, badgeCls: won ? 'is-win' : 'is-loss' };
    pandUnitSynergy = typeof getPandemicUnitSynergy === 'function' ? getPandemicUnitSynergy(assignedRoles) : null;

    const effectiveOb = !won && /8\s*brote/i.test(reason) ? 8 : outbreaks;
    const kpi3Lbl = won ? 'Brotes' : (reason ? 'Crisis' : 'Estado');
    const kpi3Val = won
      ? (outbreaks !== null ? `${outbreaks}/8` : 'OK')
      : (reason ? reason.replace(/^8 Brotes$/i, '8/8').replace(/^Sin cubos$/i, 'Cubos').replace(/^Sin mazo$/i, 'Mazo') : 'Caída');
    const kpi3Sub = won
      ? (outbreaks === null ? 'Sin registro' : (outbreaks === 0 ? 'Cero brotes' : (outbreaks <= 2 ? 'Bajo control' : (outbreaks >= 5 ? 'Al límite' : 'Estable'))))
      : (reason || 'Mundo perdido');

    const heroSubLine = pandUnitSynergy
      ? `${pandUnitSynergy.name} · ${outcome.sub}`
      : outcome.sub;

    customHeroHtml = `
      <div class="cbd-hero is-pand-cdc is-tier-${outcome.tier} cover-sheen" style="--g-col:${g.color}; --g-col2:${g.color2 || g.color}; --pand-accent:${pandAccentCol};">
        <div class="ghs-hero-rail" style="background:${outcome.rail};"></div>
        ${renderPandemicCdcHeroBgSvg(assignedRoles, outcome.tier)}
        <div class="relative z-10 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <span class="font-mono-num text-[10px] font-bold uppercase tracking-[0.12em] text-white/70 truncate">${esc(dStr)}${m.duration ? ` · ${m.duration}m` : ''}</span>
            <span class="cbd-status-pill font-mono-num ${outcome.badgeCls}">${won ? `${LMOD_SVG_CHECK}<span>${esc(outcome.code)}</span>` : `${LMOD_SVG_CROSS}<span>${esc(outcome.code)}</span>`}</span>
          </div>
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-2xl pand-hero-ico flex items-center justify-center shrink-0 overflow-hidden">
              ${assignedRoles.length === 1 ? renderPandemicRoleSvg(assignedRoles[0], 34) : gameIconSvg(g.icon, 'w-5 h-5')}
            </div>
            <div class="min-w-0 flex-1 pr-6">
              <div class="font-display text-lg font-extrabold text-white leading-tight truncate">${esc(outcome.title)}</div>
              <div class="text-[11px] font-medium text-white/78 mt-0.5 truncate">${esc(heroSubLine)}</div>
            </div>
          </div>
          <div class="ghs-kpi-strip relative z-10">
            <div class="ghs-kpi-cell">
              <div class="ghs-kpi-lbl">Curas</div>
              <div class="ghs-kpi-val ${won ? (eradCount >= 4 ? 'text-amber-300' : 'text-emerald-300') : 'text-white'}">${curesCount !== null ? `${curesCount}/4` : '—'}</div>
              <div class="ghs-kpi-sub truncate">${eradCount > 0 ? `${eradCount} errad.` : (won ? 'Contenidas' : 'Sin errad.')}</div>
            </div>
            <div class="ghs-kpi-cell">
              <div class="ghs-kpi-lbl">Epidemias</div>
              <div class="ghs-kpi-val text-white">${esc(diffShortNum)}</div>
              <div class="ghs-kpi-sub truncate">${esc(diffTierLbl)}</div>
            </div>
            <div class="ghs-kpi-cell">
              <div class="ghs-kpi-lbl">${esc(kpi3Lbl)}</div>
              <div class="ghs-kpi-val ${won ? 'text-amber-300' : 'text-coralBrand'}">${esc(kpi3Val)}</div>
              <div class="ghs-kpi-sub truncate">${esc(kpi3Sub)}</div>
            </div>
          </div>
        </div>
      </div>
    `;

    const worldMapHtml = renderPandemicWorldMapSvg({
      won,
      curedSet,
      eradSet,
      deployedPlayers: players,
      outbreaks,
      lossReason: reason,
      tier: outcome.tier,
      curesCount,
      synergy: pandUnitSynergy,
    });

    const outbreakMeterHtml = effectiveOb !== null ? `
      <div class="pt-2 border-t border-black/[0.06] dark:border-white/[0.07] space-y-1.5">
        <div class="flex items-center justify-between text-[10px] font-mono-num font-extrabold uppercase tracking-wider">
          <span class="text-inkMuted dark:text-white/55">${won ? 'Escala de brotes' : 'Escala de crisis'}</span>
          <span class="${effectiveOb >= 7 ? 'text-coralBrand' : (effectiveOb >= 4 ? 'text-amber-600 dark:text-amber-300' : 'text-emeraldBrand dark:text-emerald-300')}">${effectiveOb} / 8${effectiveOb === 8 ? ' · COLAPSO' : ''}</span>
        </div>
        <div class="pand-outbreak-meter" aria-label="${effectiveOb} de 8 brotes">
          ${Array.from({ length: 8 }, (_, idx) => {
            const step = idx + 1;
            const on = step <= effectiveOb;
            const cls = !on ? (step === 8 ? 'is-skull' : '') : (step >= 7 ? 'is-crit' : (step >= 5 ? 'is-high' : (step >= 3 ? 'is-mid' : 'is-low')));
            return `<span class="pand-ob-pip font-mono-num ${cls}">${step === 8 ? '8!' : step}</span>`;
          }).join('')}
        </div>
      </div>
    ` : (reason ? `
      <div class="pt-2 border-t border-black/[0.06] dark:border-white/[0.07] flex items-center justify-between text-[11px] font-bold">
        <span class="text-inkMuted dark:text-white/55">Causa de colapso</span>
        <span class="font-mono-num text-coralBrand">${esc(reason)}</span>
      </div>
    ` : '');

    detailCardHtml = `
      <div class="cbd-card space-y-2.5">
        <div class="cbd-sec-lbl font-mono-num" style="margin-bottom:0;">
          <span class="whitespace-nowrap">Mapa global CDC</span>
          <span class="whitespace-nowrap ${won ? 'text-emeraldBrand dark:text-emerald-300' : 'text-coralBrand'}">${curesCount !== null ? `${curesCount}/4` : '—'}${eradCount > 0 ? ` · ${eradCount} errad.` : ''}</span>
        </div>
        ${worldMapHtml}
        <div class="pand-cap-grid">
          ${diseases.map((v) => {
            const isErad = eradSet.has(v.id);
            const isCured = curesCount !== null && curedSet.has(v.id);
            const stCls = isErad ? 'is-eradicated' : (isCured ? 'is-cured' : 'is-active-strain');
            const stTagCls = isErad ? 'is-erad' : (isCured ? 'is-cured' : 'is-act');
            const stTxt = isErad ? 'Errad.' : (isCured ? 'Curada' : 'Activa');
            return `
              <button type="button" data-pand-focus="${v.id}" data-pand-note="${esc(`Cepa ${v.label} (${regionSubMap[v.id] || ''}) · ${isErad ? 'Erradicada por completo del planeta' : (isCured ? 'Cura sintetizada y cepa contenida' : 'Cepa activa sin cura')}`)}" class="pand-cap ${stCls}" style="--v-col:${v.col};">
                <span class="pand-cap-ico" aria-hidden="true">${isErad ? LMOD_SVG_ERAD : (isCured ? LMOD_SVG_CHECK : LMOD_SVG_CROSS)}</span>
                <span class="min-w-0 flex-1">
                  <span class="flex items-center justify-between gap-1">
                    <span class="text-xs font-extrabold text-ink dark:text-white leading-tight">${v.label}</span>
                    <span class="pand-cap-st font-mono-num ${stTagCls}">${stTxt}</span>
                  </span>
                  <span class="block text-[9.5px] font-semibold text-inkMuted dark:text-white/55 leading-tight mt-0.5 whitespace-nowrap">${regionSubMap[v.id] || ''}</span>
                </span>
              </button>
            `;
          }).join('')}
        </div>
        ${outbreakMeterHtml}
      </div>
    `;
  } else if (g.extraType === 'themind') {
    const lvl = Math.max(1, Math.min(12, Number(meta.level) || 1));
    const target = Number(meta.targetLevel) || getTheMindTargetLevel(players.length);
    const pct = Math.min(100, Math.round((lvl / target) * 100));
    const lives = meta.livesLeft !== undefined && meta.livesLeft !== null ? Number(meta.livesLeft) : null;
    const shur = meta.shurikensLeft !== undefined && meta.shurikensLeft !== null ? Number(meta.shurikensLeft) : null;
    heroMain = `Nivel ${lvl} / ${target}`;
    heroSub = `${pct}% del reto a ${players.length} jugadores${meta.blindMode ? ' · Modo A ciegas' : ''}`;

    detailCardHtml = `
      <div class="cbd-card space-y-2.5">
        <div class="cbd-sec-lbl font-mono-num">
          <span>Avance mental (${players.length}p · Meta Nv.${target})</span>
          <span class="${won ? 'text-emeraldBrand dark:text-emerald-300' : 'text-inkMuted dark:text-white/60'}">${pct}%</span>
        </div>
        <div class="cbd-prog-track">
          <div class="cbd-prog-fill" style="width:${pct}%; background:${won ? 'linear-gradient(90deg,#0F766E,#10B981)' : '#E11D48'};"></div>
        </div>
        ${(lives !== null || shur !== null || meta.blindMode) ? `
          <div class="pt-1 flex items-center gap-2 flex-wrap">
            ${meta.blindMode ? `<span class="cbd-pill-teal font-mono-num">${LMOD_SVG_BLIND}<span>A ciegas</span></span>` : ''}
            ${lives !== null ? `<span class="cbd-pill-rose font-mono-num">${LMOD_SVG_HEART}<span>${lives} ${lives === 1 ? 'vida' : 'vidas'}</span></span>` : ''}
            ${shur !== null ? `<span class="cbd-pill-teal font-mono-num">${LMOD_SVG_SHURIKEN}<span>${shur} ${shur === 1 ? 'shuriken' : 'shurikens'}</span></span>` : ''}
          </div>
        ` : ''}
      </div>
    `;
  } else if (g.extraType === 'sky_team') {
    const track = meta.playMode || 'Verde';
    const air = String(meta.airport || '').trim();
    const incidents = Array.isArray(meta.incidents) && meta.incidents.length > 0
      ? meta.incidents
      : (meta.lossReason ? String(meta.lossReason).split(',').map((s) => s.trim()).filter(Boolean) : []);
    const incSet = new Set(incidents.map((s) => normName(s)));
    const systems = typeof SKY_TEAM_INCIDENTS !== 'undefined' ? SKY_TEAM_INCIDENTS : ['Inclinación', 'Colisión', 'Tren', 'Flaps', 'Frenos', 'Pista'];
    const tMeta = (typeof SKY_TEAM_TRACK_META !== 'undefined' && SKY_TEAM_TRACK_META[track]) || { id: track, tier: 'Estándar', col: '#16A34A', glow: '#34D399' };
    const apMeta = typeof getSkyTeamAirportMeta === 'function' ? getSkyTeamAirportMeta(air, track) : { iata: track.slice(0, 3).toUpperCase(), city: air || `Pista ${track}`, rwy: 'ILS FINAL', feat: tMeta.tier, isGeneric: !air };
    const outcome = typeof getSkyTeamOutcomeProfile === 'function'
      ? getSkyTeamOutcomeProfile({ won, track, airportMeta: apMeta, incidents })
      : { tier: won ? 'clean' : 'incident', code: won ? 'Aterrizaje' : 'Incidente', title: won ? 'Aterrizaje Seguro' : 'Incidente', sub: apMeta.city, rail: `linear-gradient(90deg,${g.color},${g.color2 || g.color})`, badgeCls: won ? 'is-win' : 'is-loss' };

    const sysMetaMap = typeof SKY_TEAM_SYSTEM_META !== 'undefined' ? SKY_TEAM_SYSTEM_META : {};
    const okSystemsCnt = won ? systems.length : Math.max(0, systems.length - incidents.length);
    const firstIncMeta = incidents.length === 1 ? sysMetaMap[incidents[0]] : null;
    const kpi3Val = won ? 'R7' : (incidents.length === 1 ? incidents[0] : (incidents.length > 1 ? `${incidents.length} fallos` : 'Abort'));
    const kpi3Sub = won ? 'Toma final' : (firstIncMeta ? firstIncMeta.ownerLbl : (incidents.length > 1 ? 'Múltiple' : 'Incidente'));
    const hasRealIata = Boolean(apMeta && !apMeta.isGeneric && apMeta.iata);

    customHeroHtml = `
      <div class="cbd-hero is-sky-cockpit is-tier-${outcome.tier} cover-sheen" style="--g-col:${g.color}; --g-col2:${g.color2 || g.color};">
        <div class="ghs-hero-rail" style="background:${outcome.rail};"></div>
        ${renderSkyTeamHeroBgSvg(won)}
        <div class="relative z-10 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <span class="font-mono-num text-[10px] font-bold uppercase tracking-[0.12em] text-white/70 truncate">${esc(dStr)}${m.duration ? ` · ${m.duration}m` : ''}</span>
            <span class="cbd-status-pill font-mono-num ${outcome.badgeCls}">${won ? `${LMOD_SVG_PILOT}<span>${esc(outcome.code)}</span>` : `${LMOD_SVG_INCIDENT}<span>${esc(outcome.code)}</span>`}</span>
          </div>
          <div class="flex items-center gap-3">
            <div class="sky-iata-plaque">
              ${hasRealIata
                ? `<span class="font-display text-xs font-extrabold tracking-wide">${esc(apMeta.iata)}</span>`
                : gameIconSvg(g.icon, 'w-5 h-5')}
              <span class="w-4 h-1 rounded-full mt-1" style="background:${tMeta.glow || tMeta.col};"></span>
            </div>
            <div class="min-w-0 flex-1 pr-6">
              <div class="font-display text-lg font-extrabold text-white leading-tight truncate">${esc(outcome.title)}</div>
              <div class="text-[11px] font-medium text-white/78 mt-0.5 truncate">${esc(outcome.sub)}</div>
            </div>
          </div>
          <div class="ghs-kpi-strip relative z-10">
            <div class="ghs-kpi-cell">
              <div class="ghs-kpi-lbl">Pista</div>
              <div class="ghs-kpi-val" style="color:${tMeta.glow || '#FFFFFF'};">${esc(track)}</div>
              <div class="ghs-kpi-sub truncate">${esc(tMeta.tier)}</div>
            </div>
            <div class="ghs-kpi-cell">
              <div class="ghs-kpi-lbl">Sistemas</div>
              <div class="ghs-kpi-val ${won ? 'text-emerald-300' : 'text-white'}">${okSystemsCnt}/${systems.length}</div>
              <div class="ghs-kpi-sub truncate">${won ? 'Todos OK' : `${incidents.length} ${incidents.length === 1 ? 'fallo' : 'fallos'}`}</div>
            </div>
            <div class="ghs-kpi-cell">
              <div class="ghs-kpi-lbl">${won ? 'Toma' : 'Fallo'}</div>
              <div class="ghs-kpi-val ${won ? 'text-amber-300' : 'text-coralBrand'} truncate">${esc(kpi3Val)}</div>
              <div class="ghs-kpi-sub truncate">${esc(kpi3Sub)}</div>
            </div>
          </div>
        </div>
      </div>
    `;

    const cockpitSvgHtml = renderSkyTeamCockpitSvg({ won, track, airportMeta: apMeta, incidents });

    detailCardHtml = `
      <div class="cbd-card space-y-2.5">
        <div class="cbd-sec-lbl font-mono-num" style="margin-bottom:0;">
          <span class="whitespace-nowrap">Cabina EFIS · ${esc(hasRealIata ? apMeta.rwy : 'Aproximación')}</span>
          <span class="px-2 py-0.5 rounded-md text-white text-[9.5px] font-extrabold shrink-0" style="background:${tMeta.col};">${esc(track)}</span>
        </div>
        <div class="sky-pfd-mount" data-sky-mount="1">${cockpitSvgHtml}</div>
        <div class="sky-ecam-grid">
          ${systems.map((sys) => {
            const failed = !won && incSet.has(normName(sys));
            const sMeta = sysMetaMap[sys] || { id: normName(sys), owner: 'ambos', ownerLbl: 'Ambos', okNote: 'Sistema operativo', failNote: 'Fallo registrado' };
            const cls = won ? 'is-ok' : (failed ? 'is-fail' : 'is-nominal');
            const abortedAir = !won && (incSet.has(normName('Colisión')) || incSet.has(normName('Inclinación')) || incSet.has(normName('Flaps')))
              && !incSet.has(normName('Tren')) && !incSet.has(normName('Frenos')) && !incSet.has(normName('Pista'));
            const isGroundSys = sMeta.id === 'gear' || sMeta.id === 'brakes' || sMeta.id === 'runway';
            const standbyReason = incidents.length > 0 ? `vuelo interrumpido por ${incidents[0]}` : 'vuelo abortado en aire';
            const honestNote = failed
              ? sMeta.failNote
              : (won
                  ? sMeta.okNote
                  : (abortedAir && isGroundSys
                      ? (sMeta.id === 'brakes'
                          ? `Armados en espera · No aplicados (${standbyReason})`
                          : (sMeta.id === 'runway'
                              ? `Pista no alcanzada (${standbyReason})`
                              : `En secuencia sin fallo (${standbyReason})`))
                      : `Sin incidencia · Sistema nominal antes del fallo`));
            const noteTxt = `${sys} (${sMeta.ownerLbl}) · ${honestNote}`;
            const ownCol = failed ? '#F43F5E' : (sMeta.owner === 'piloto' ? '#0284C7' : (sMeta.owner === 'copiloto' ? '#D97706' : '#10B981'));
            return `
              <button type="button" data-sky-sys="${esc(sMeta.id)}" data-sky-owner="${esc(sMeta.owner)}" data-sky-note="${esc(noteTxt)}" class="sky-ecam-btn ${cls}" style="--sel-col:${ownCol};">
                <span class="sky-ecam-led" aria-hidden="true"></span>
                ${renderSkyTeamSystemSvg(sys, 14)}
                <span class="sky-ecam-lbl">${esc(sys)}</span>
                <span class="sky-ecam-owner font-mono-num">${failed ? 'FALLO' : (won ? 'OK' : `OK · ${sMeta.ownerLbl.slice(0, 3)}`)}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  const isPandGame = g.extraType === 'pandemic';
  const isSkyGame = g.extraType === 'sky_team';
  const isCrewGame = g.extraType === 'the_crew';
  const isTakeTimeGame = g.extraType === 'take_time';
  const pandHasAnyRole = isPandGame && players.some((p) => Boolean((p.tag || '').trim()));
  let playersHtml = isTakeTimeGame ? `
    <div class="cbd-card space-y-2">
      <div class="cbd-sec-lbl font-mono-num" style="margin-bottom:0;">
        <span>Equipo en silencio</span>
        <span>${players.length} ${players.length === 1 ? 'jugador' : 'jugadores'}</span>
      </div>
      <div class="flex flex-wrap gap-1.5">
        ${players.map((p) => `
          <span class="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-xl bg-canvas dark:bg-surfaceDark border border-black/[0.06] dark:border-white/[0.08] text-xs font-extrabold text-ink dark:text-white">
            ${renderPlayerAvatarHtml(p.name, 'w-6 h-6 text-[9px]')}
            <span>${esc(p.name)}</span>
          </span>
        `).join('')}
      </div>
      ${m.notes ? `<div class="pt-1.5 border-t border-black/[0.06] dark:border-white/[0.07] text-xs italic text-inkMuted dark:text-white/65">“${esc(m.notes)}”</div>` : ''}
    </div>
  ` : '';
  if (!playersHtml) playersHtml = isCrewGame ? (() => {
    const crewEntries = [
      ...players.map((p, idx) => {
        const roleKey = getTheCrewMemberRoleKey(idx, false);
        const roleLbl = ['Comandante', 'Especialista', 'Navegante', 'Ingeniero', 'Piloto'][idx] || 'Tripulación';
        const dutyTxt = idx === 0 ? 'Líder de misión' : 'Tripulación orbital';
        const pCol = typeof getPlayerColor === 'function' ? getPlayerColor(p.name) : '#0284C7';
        return { name: p.name, roleKey, roleLbl, dutyTxt, col: pCol, isJarvis: false };
      }),
      ...(crewIsJarvis ? [{ name: 'Jarvis', roleKey: 'jarvis', roleLbl: 'Copiloto IA', dutyTxt: 'Apoyo automático · 2p', col: '#0284C7', isJarvis: true }] : []),
    ];
    const hasOddTail = crewEntries.length > 1 && crewEntries.length % 2 === 1;
    return `
      <div class="cbd-card space-y-2.5">
        <div class="cbd-sec-lbl font-mono-num" style="margin-bottom:0;">
          <span>Tripulación de vuelo</span>
          <span>${crewIsJarvis ? '2 + Jarvis IA' : `${players.length} ${players.length === 1 ? 'astronauta' : 'astronautas'}`}</span>
        </div>
        <div class="pand-dossier-grid ${crewEntries.length === 1 ? 'is-single' : ''}">
          ${crewEntries.map((ce, idx) => {
            const spanFull = hasOddTail && idx === crewEntries.length - 1;
            return `
              <div class="pand-dossier-card ${ce.isJarvis ? 'is-jarvis-card' : ''} ${spanFull ? 'is-span-full' : ''}" style="--r-col:${ce.col};">
                <span class="pand-portrait" aria-hidden="true">${renderTheCrewRoleSvg(ce.roleKey, 38)}</span>
                <span class="min-w-0 flex-1">
                  <span class="block text-xs font-extrabold text-ink dark:text-white leading-tight truncate">${esc(ce.name)}</span>
                  <span class="block font-mono-num text-[9.5px] font-extrabold leading-tight mt-0.5" style="color:${ce.col};">${ce.roleLbl}</span>
                  <span class="block text-[9px] font-semibold text-inkMuted dark:text-white/60 leading-tight mt-0.5 truncate">${ce.dutyTxt}</span>
                </span>
              </div>
            `;
          }).join('')}
        </div>
        ${m.notes ? `<div class="pt-1.5 border-t border-black/[0.06] dark:border-white/[0.07] text-xs italic text-inkMuted dark:text-white/65">“${esc(m.notes)}”</div>` : ''}
      </div>
    `;
  })() : (isSkyGame ? `
    <div class="cbd-card space-y-2.5">
      <div class="cbd-sec-lbl font-mono-num" style="margin-bottom:0;">
        <span>Tripulación en cabina</span>
        <span>${players.length} ${players.length === 1 ? 'aviador' : 'aviadores'}</span>
      </div>
      <div class="pand-dossier-grid ${players.length === 1 ? 'is-single' : ''}">
        ${players.map((p, pIdx) => {
          const isCopilot = normName(p.tag) === 'copiloto' || (!p.tag && pIdx === 1);
          const seatKey = isCopilot ? 'copiloto' : 'piloto';
          const seatLbl = isCopilot ? 'Copiloto' : 'Piloto';
          const seatCol = isCopilot ? '#D97706' : '#0284C7';
          const seatDuty = isCopilot ? 'Eje · Flaps · Radio' : 'Eje · Tren · Frenos';
          const seatNote = `${p.name} (${seatLbl}) · Controla ${seatDuty}`;
          return `
            <button type="button" data-sky-crew="${seatKey}" data-sky-crew-name="${esc(p.name)}" data-sky-note="${esc(seatNote)}" class="pand-dossier-card" style="--r-col:${seatCol};">
              <span class="pand-portrait" aria-hidden="true">${renderSkyTeamRoleSvg(seatLbl, 38)}</span>
              <span class="min-w-0 flex-1">
                <span class="block text-xs font-extrabold text-ink dark:text-white leading-tight truncate">${esc(p.name)}</span>
                <span class="block font-mono-num text-[9.5px] font-extrabold leading-tight mt-0.5" style="color:${seatCol};">${seatLbl}</span>
                <span class="block text-[9px] font-semibold text-inkMuted dark:text-white/60 leading-tight mt-0.5">${seatDuty}</span>
              </span>
            </button>
          `;
        }).join('')}
      </div>
      ${m.notes ? `<div class="pt-1.5 border-t border-black/[0.06] dark:border-white/[0.07] text-xs italic text-inkMuted dark:text-white/65">“${esc(m.notes)}”</div>` : ''}
    </div>
  ` : (isPandGame && pandHasAnyRole ? `
    <div class="cbd-card space-y-2.5">
      <div class="cbd-sec-lbl font-mono-num" style="margin-bottom:0;">
        <span class="whitespace-nowrap">Unidad CDC</span>
        ${pandUnitSynergy
          ? `<span class="pand-syn-pill" style="--syn-col:${pandUnitSynergy.col};">${esc(pandUnitSynergy.name)}</span>`
          : `<span>${players.length} ${players.length === 1 ? 'especialista' : 'especialistas'}</span>`}
      </div>
      <div class="pand-dossier-grid ${players.length === 1 ? 'is-single' : ''}">
        ${players.map((p) => {
          const rMeta = p.tag && typeof getPandemicRoleMeta === 'function' ? getPandemicRoleMeta(p.tag) : null;
          const rCol = rMeta ? rMeta.col : (p.tag && typeof getPlayerTagColor === 'function' ? getPlayerTagColor(p.tag, 'pandemic') : '#0369A1');
          return `
            <button type="button" ${rMeta ? `data-pand-role="${rMeta.id}"` : ''} class="pand-dossier-card" style="--r-col:${rCol};">
              <span class="pand-portrait" aria-hidden="true">${p.tag ? renderPandemicRoleSvg(p.tag, 38) : renderPlayerAvatarHtml(p.name, 'w-10 h-10 text-xs')}</span>
              <span class="min-w-0 flex-1">
                <span class="block text-xs font-extrabold text-ink dark:text-white leading-tight truncate">${esc(p.name)}</span>
                <span class="block font-mono-num text-[9.5px] font-extrabold leading-tight mt-0.5" style="color:${rCol};">${esc(rMeta ? rMeta.short : (p.tag || 'Sin rol'))}</span>
                ${rMeta ? `<span class="block text-[9px] font-semibold text-inkMuted dark:text-white/60 leading-tight mt-0.5">${esc(rMeta.trait)}</span>` : ''}
              </span>
            </button>
          `;
        }).join('')}
      </div>
      ${m.notes ? `<div class="pt-1.5 border-t border-black/[0.06] dark:border-white/[0.07] text-xs italic text-inkMuted dark:text-white/65">“${esc(m.notes)}”</div>` : ''}
    </div>
  ` : `
    <div class="cbd-card space-y-2">
      <div class="cbd-sec-lbl font-mono-num">
        <span>${g.extraType === 'sky_team' ? 'Tripulación en cabina' : (g.extraType === 'the_crew' ? 'Tripulación de vuelo' : (g.extraType === 'take_time' ? 'Relojeros en silencio' : (isPandGame ? 'Unidad CDC' : 'Equipo en mesa')))}</span>
        <span>${g.extraType === 'the_crew' ? (crewIsJarvis ? '2 + Jarvis IA' : `${players.length} astronautas`) : (isPandGame ? `${players.length} ${players.length === 1 ? 'especialista' : 'especialistas'}` : `${players.length} ${players.length === 1 ? 'jugador' : 'jugadores'}`)}</span>
      </div>
      <div class="flex flex-wrap gap-1.5">
        ${players.map((p) => {
          const isPilot = normName(p.tag) === 'piloto';
          const isCopilot = normName(p.tag) === 'copiloto';
          const roleChip = p.tag
            ? (isPilot
                ? `<span class="cbd-pill-pilot font-mono-num">${LMOD_SVG_PILOT}<span>Piloto</span></span>`
                : (isCopilot
                    ? `<span class="cbd-pill-copilot font-mono-num">${LMOD_SVG_COPILOT}<span>Copiloto</span></span>`
                    : (() => {
                        const rCol = typeof getPlayerTagColor === 'function' ? getPlayerTagColor(p.tag, g.extraType) : '#0369A1';
                        return `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md font-mono-num text-[9.5px] font-extrabold" style="background:${rCol}1F; color:${rCol}; border:1px solid ${rCol}40;"><span class="w-1.5 h-1.5 rounded-full shrink-0" style="background:${rCol};"></span>${esc(p.tag)}</span>`;
                      })()))
            : '';
          return `
            <span class="inline-flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-xl bg-canvas dark:bg-surfaceDark border border-black/[0.06] dark:border-white/[0.08] text-xs font-bold text-ink dark:text-white">
              ${renderPlayerAvatarHtml(p.name, 'w-5 h-5 text-[8.5px]')}
              <span>${esc(p.name)}</span>
              ${roleChip}
            </span>
          `;
        }).join('')}
        ${crewIsJarvis ? `
          <span class="crew-jarvis-chip">
            <span class="crew-jarvis-av" aria-hidden="true">${LMOD_SVG_BOT}</span>
            <span>Jarvis</span>
            <span class="font-mono-num text-[9px] uppercase opacity-75">IA 2p</span>
          </span>
        ` : ''}
      </div>
      ${m.notes ? `<div class="pt-1.5 border-t border-black/[0.06] dark:border-white/[0.07] text-xs italic text-inkMuted dark:text-white/65">“${esc(m.notes)}”</div>` : ''}
    </div>
  `));

  const heroHtml = customHeroHtml || `
      <div class="cbd-hero cover-sheen" style="--g-col:${g.color}; --g-col2:${g.color2 || g.color};">
        <div class="ghs-hero-rail" style="background:linear-gradient(90deg,${g.color},${g.color2 || g.color});"></div>
        <div class="cover-watermark">${gameIconSvg(g.icon, 'w-24 h-24')}</div>
        <div class="relative z-10 space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <span class="font-mono-num text-[10px] font-bold uppercase tracking-[0.12em] text-white/65 truncate">${esc(dStr)}${m.duration ? ` · ${m.duration}m` : ''}</span>
            <span class="cbd-status-pill font-mono-num ${won ? 'is-win' : 'is-loss'}">${g.extraType === 'sky_team' ? (won ? `${LMOD_SVG_PILOT}<span>Aterrizaje</span>` : `${LMOD_SVG_INCIDENT}<span>Incidente</span>`) : (won ? `${LMOD_SVG_CHECK}<span>Superado</span>` : `${LMOD_SVG_CROSS}<span>Derrota</span>`)}</span>
          </div>
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-white/14 border border-white/20 flex items-center justify-center shrink-0 text-white">
              ${gameIconSvg(g.icon, 'w-5 h-5')}
            </div>
            <div class="min-w-0">
              <div class="font-display text-lg font-extrabold text-white leading-tight truncate">${esc(heroMain)}</div>
              <div class="text-[11.5px] font-medium text-white/78 mt-0.5 truncate">${esc(heroSub)}</div>
            </div>
          </div>
        </div>
      </div>
  `;

  return `
    <div class="space-y-3">
      ${heroHtml}
      ${detailCardHtml}
      ${playersHtml}
    </div>
  `;
}

const RBD_DOWNLOAD_BTN_HTML = `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;

function openHarmoniesBreakdownModal(matchId, initialViewMode = 'round') {
  const m = matchHistory.find((x) => x.id === matchId);
  if (!m) return;
  const g = getGameById(m.gameId);
  const kind = getMatchBreakdownKind(m);
  if (!kind) return;

  if (kind === 'coop') {
    openModal({
      title: `Expediente · ${m.gameName}`,
      subtitle: `${formatDisplayDate(m.date, m.createdAtMs)}${m.duration ? ` · ${m.duration} min` : ''}`,
      bodyHtml: renderCoopBreakdownModalBody(m, g),
      actions: [
        {
          label: 'Compartir PNG',
          html: RBD_DOWNLOAD_BTN_HTML,
          ariaLabel: 'Descargar tarjeta PNG de esta partida',
          title: 'Compartir tarjeta PNG',
          className: 'btn-tap rbd-dl-btn',
          keepOpen: true,
          onClick: () => {
            rbdHaptic(8);
            pushCurrentModalToStack(() => openHarmoniesBreakdownModal(matchId));
            ensureShareAndRun('openShareMatchPngModal', matchId);
          },
        },
        ...(typeof openGameHighscoresModal === 'function' ? [{
          label: 'Bitácora',
          className: 'btn-tap px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 border border-emeraldBrand/25',
          keepOpen: true,
          onClick: () => {
            rbdHaptic(6);
            pushCurrentModalToStack(() => openHarmoniesBreakdownModal(matchId));
            openGameHighscoresModal(m.gameId);
          },
        }] : []),
        { label: 'Cerrar' },
      ],
    });
    const bEl = document.getElementById('modal-body');
    if (bEl) {
      bEl.onclick = (e) => {
        const mapBtn = e.target.closest('[data-cbd-open-map]');
        if (mapBtn && typeof openTheCrewOrbitalMapModal === 'function') {
          const fm = Number(mapBtn.dataset.cbdOpenMap) || 0;
          rbdHaptic(6);
          pushCurrentModalToStack(() => openHarmoniesBreakdownModal(matchId));
          openTheCrewOrbitalMapModal({ gameId: m.gameId, focusMission: fm });
          return;
        }
        const ttAtlasBtn = e.target.closest('[data-cbd-open-tt-atlas]');
        if (ttAtlasBtn && typeof openTakeTimeAtlasModal === 'function') {
          const fc = Number(ttAtlasBtn.dataset.cbdOpenTtAtlas);
          rbdHaptic(6);
          pushCurrentModalToStack(() => openHarmoniesBreakdownModal(matchId));
          openTakeTimeAtlasModal({ focusClock: isNaN(fc) ? null : fc });
          return;
        }
        const ttFocusBtn = e.target.closest('[data-tt-clock-focus]');
        if (ttFocusBtn && typeof renderTakeTimePocketWatchSvg === 'function') {
          const fIdxFocus = Number(ttFocusBtn.dataset.ttClockFocus);
          const mount = bEl.querySelector('[data-tt-watch-mount]');
          const capEl = bEl.querySelector('[data-tt-watch-caption]');
          if (mount && !isNaN(fIdxFocus)) {
            bEl.querySelectorAll('[data-tt-clock-focus].is-focused').forEach((n) => n.classList.remove('is-focused'));
            ttFocusBtn.classList.add('is-focused');
            const mMeta = m.meta || {};
            const mWon = mMeta.coopWon !== undefined ? Boolean(mMeta.coopWon) : (m.players || []).some((p) => p.winner);
            const smNow = getTakeTimeSessionMetrics(mMeta, mWon);
            const campNow = typeof computeTakeTimeCampaignState === 'function' ? computeTakeTimeCampaignState() : null;
            mount.innerHTML = renderTakeTimePocketWatchSvg({ metrics: smNow, camp: campNow, won: mWon, focusIdx: fIdxFocus });
            if (capEl && ttFocusBtn.dataset.ttCaption) capEl.textContent = ttFocusBtn.dataset.ttCaption;
            rbdHaptic(5);
          }
          return;
        }
        const setPandReadout = (txt = '', hl = false) => {
          const mb = bEl.querySelector('.pand-map-box');
          const rd = mb ? mb.querySelector('[data-pand-readout]') : null;
          if (!rd) return;
          rd.textContent = txt || mb.dataset.defaultReadout || '';
          rd.classList.toggle('is-hl', Boolean(hl && txt));
        };
        const clearPandFocus = () => {
          bEl.querySelectorAll('[data-pand-focus].is-selected, [data-pand-role].is-selected').forEach((el) => el.classList.remove('is-selected'));
          const mb = bEl.querySelector('.pand-map-box');
          if (mb) {
            mb.classList.remove('has-focus');
            mb.querySelectorAll('.is-focused').forEach((z) => z.classList.remove('is-focused'));
          }
          setPandReadout('', false);
        };
        const strainBtn = e.target.closest('[data-pand-focus]');
        if (strainBtn) {
          const sid = strainBtn.dataset.pandFocus;
          const wasSel = strainBtn.classList.contains('is-selected');
          clearPandFocus();
          const mapBox = bEl.querySelector('.pand-map-box');
          if (!wasSel && mapBox) {
            strainBtn.classList.add('is-selected');
            mapBox.classList.add('has-focus');
            const zEl = mapBox.querySelector(`.pand-map-zone[data-pand-zone="${sid}"]`);
            if (zEl) zEl.classList.add('is-focused');
            setPandReadout(strainBtn.dataset.pandNote || '', true);
          }
          rbdHaptic(5);
          return;
        }
        const roleBtn = e.target.closest('[data-pand-role], [data-pand-role-pin]');
        if (roleBtn) {
          const rid = roleBtn.dataset.pandRole || roleBtn.dataset.pandRolePin;
          if (!rid) return;
          const matchingBtns = bEl.querySelectorAll(`[data-pand-role="${rid}"]`);
          const wasSel = Array.from(matchingBtns).some((el) => el.classList.contains('is-selected'));
          clearPandFocus();
          const mapBox = bEl.querySelector('.pand-map-box');
          if (!wasSel && mapBox) {
            matchingBtns.forEach((el) => el.classList.add('is-selected'));
            mapBox.classList.add('has-focus');
            const rLayer = mapBox.querySelector(`.pand-map-role-layer[data-pand-role-layer="${rid}"]`);
            if (rLayer) rLayer.classList.add('is-focused');
            const noteEl = mapBox.querySelector(`[data-pand-role="${rid}"][data-pand-note]`);
            if (noteEl) setPandReadout(noteEl.dataset.pandNote || '', true);
          }
          rbdHaptic(5);
          return;
        }
        const rerenderSkyEfis = (focusSysId = '', customReadout = '', focusCol = '', crewNm = '') => {
          const mount = bEl.querySelector('[data-sky-mount]');
          if (!mount || typeof renderSkyTeamCockpitSvg !== 'function') return;
          const mMeta = m.meta || {};
          const mWon = (m.players || []).some((p) => p.winner);
          const mTrack = mMeta.playMode || 'Verde';
          const mAir = String(mMeta.airport || '').trim();
          const mIncs = Array.isArray(mMeta.incidents) && mMeta.incidents.length > 0
            ? mMeta.incidents
            : (mMeta.lossReason ? String(mMeta.lossReason).split(',').map((s) => s.trim()).filter(Boolean) : []);
          const mAp = typeof getSkyTeamAirportMeta === 'function' ? getSkyTeamAirportMeta(mAir, mTrack) : null;
          mount.innerHTML = renderSkyTeamCockpitSvg({ won: mWon, track: mTrack, airportMeta: mAp, incidents: mIncs, focusSys: focusSysId, focusColor: focusCol, crewName: crewNm });
          if (customReadout) {
            const rd = mount.querySelector('[data-sky-readout]');
            if (rd) { rd.textContent = customReadout; rd.classList.add('is-hl'); }
          }
        };
        const resetSkySelection = () => {
          bEl.querySelectorAll('[data-sky-sys].is-selected, [data-sky-crew].is-selected').forEach((el) => {
            el.classList.remove('is-selected');
            if (el.dataset.origSelCol) el.style.setProperty('--sel-col', el.dataset.origSelCol);
          });
        };
        const skyResetBtn = e.target.closest('[data-sky-reset]');
        if (skyResetBtn) {
          resetSkySelection();
          rerenderSkyEfis('', '', '');
          rbdHaptic(5);
          return;
        }
        const skySysBtn = e.target.closest('[data-sky-sys]');
        if (skySysBtn) {
          const sysId = skySysBtn.dataset.skySys || '';
          const wasSel = skySysBtn.classList.contains('is-selected');
          resetSkySelection();
          if (wasSel) {
            rerenderSkyEfis('', '', '');
          } else {
            const ow = skySysBtn.dataset.skyOwner || '';
            const sysCol = skySysBtn.classList.contains('is-fail')
              ? '#F43F5E'
              : (ow === 'piloto' ? '#0284C7' : (ow === 'copiloto' ? '#D97706' : '#10B981'));
            skySysBtn.style.setProperty('--sel-col', sysCol);
            skySysBtn.classList.add('is-selected');
            rerenderSkyEfis(sysId, skySysBtn.dataset.skyNote || '', sysCol);
          }
          rbdHaptic(5);
          return;
        }
        const skyCrewBtn = e.target.closest('[data-sky-crew]');
        if (skyCrewBtn) {
          const seat = skyCrewBtn.dataset.skyCrew;
          const crewNm = skyCrewBtn.dataset.skyCrewName || '';
          const seatCol = seat === 'copiloto' ? '#D97706' : '#0284C7';
          const seatGlow = seat === 'copiloto' ? '#FBBF24' : '#38BDF8';
          const wasSel = skyCrewBtn.classList.contains('is-selected');
          resetSkySelection();
          if (wasSel) {
            rerenderSkyEfis('', '', '', '');
          } else {
            skyCrewBtn.classList.add('is-selected');
            bEl.querySelectorAll('[data-sky-sys]').forEach((sb) => {
              const ow = sb.dataset.skyOwner || '';
              if (ow === seat || ow === 'ambos') {
                if (!sb.dataset.origSelCol) sb.dataset.origSelCol = sb.style.getPropertyValue('--sel-col') || '';
                sb.style.setProperty('--sel-col', sb.classList.contains('is-fail') ? '#F43F5E' : seatCol);
                sb.classList.add('is-selected');
              }
            });
            rerenderSkyEfis(seat === 'copiloto' ? 'crew_copiloto' : 'crew_piloto', skyCrewBtn.dataset.skyNote || '', seatGlow, crewNm);
          }
          rbdHaptic(5);
        }
      };
    }
    return;
  }

  if (kind === 'rounds') {
    const model = extractRoundBreakdownModel(m);
    if (model) {
      let viewMode = initialViewMode === 'cum' ? 'cum' : 'round';
      openModal({
        title: `Desglose · ${m.gameName}`,
        subtitle: `${formatDisplayDate(m.date, m.createdAtMs)}${m.extraLabel ? ` · ${m.extraLabel}` : ''}`,
        bodyHtml: renderRoundBreakdownModalBody(model, viewMode),
        actions: [
          {
            label: 'Descargar PNG',
            html: RBD_DOWNLOAD_BTN_HTML,
            ariaLabel: 'Descargar imagen del desglose',
            title: 'Descargar / compartir PNG completo',
            className: 'btn-tap rbd-dl-btn',
            keepOpen: true,
            onClick: () => {
              rbdHaptic(8);
              const capturedMode = viewMode;
              pushCurrentModalToStack(() => openHarmoniesBreakdownModal(matchId, capturedMode));
              ensureShareAndRun('openShareBreakdownPngModal', matchId, capturedMode);
            },
          },
          { label: 'Cerrar' },
        ],
      });

      const bodyEl = document.getElementById('modal-body');
      if (bodyEl) {
        bodyEl.onclick = (e) => {
          const modeBtn = e.target.closest('[data-rbd-mode]');
          if (!modeBtn) return;
          const nextMode = modeBtn.dataset.rbdMode === 'cum' ? 'cum' : 'round';
          if (nextMode === viewMode) return;
          rbdHaptic(6);
          const prevY = bodyEl.scrollTop;
          const prevScrollX = bodyEl.querySelector('.rbd-table-scroll')?.scrollLeft || 0;
          const prevStripX = bodyEl.querySelector('.rbd-hero-scores')?.scrollLeft || 0;
          viewMode = nextMode;
          bodyEl.innerHTML = renderRoundBreakdownModalBody(model, viewMode);
          bodyEl.scrollTop = prevY;
          const scEl = bodyEl.querySelector('.rbd-table-scroll');
          if (scEl) scEl.scrollLeft = prevScrollX;
          const stEl = bodyEl.querySelector('.rbd-hero-scores');
          if (stEl) stEl.scrollLeft = prevStripX;
        };
      }
      return;
    }
  }

  const breakdown = m?.meta?.breakdown;
  if (!Array.isArray(breakdown) || breakdown.length === 0) return;

  openModal({
    title: `Desglose · ${m.gameName}`,
    subtitle: `${formatDisplayDate(m.date, m.createdAtMs)}${m.extraLabel ? ` · ${m.extraLabel}` : ''}`,
    bodyHtml: renderCategoryBreakdownModalBody(m, g, breakdown),
    actions: [
      {
        label: 'Descargar PNG',
        html: RBD_DOWNLOAD_BTN_HTML,
        ariaLabel: 'Descargar imagen del desglose',
        title: 'Descargar / compartir PNG completo',
        className: 'btn-tap rbd-dl-btn',
        keepOpen: true,
        onClick: () => {
          rbdHaptic(8);
          pushCurrentModalToStack(() => openHarmoniesBreakdownModal(matchId));
          ensureShareAndRun('openShareBreakdownPngModal', matchId, 'round');
        },
      },
      { label: 'Cerrar' },
    ],
  });
}
