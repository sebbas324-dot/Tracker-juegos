// Ludoteca v6.1 — Módulo Utilidades de Mesa (Bento Grid: ¿A qué jugar?, ¿Quién empieza?, Dados y Moneda, Marcador Libre)
const FREE_SCORE_STORAGE_KEY = 'ludoteca_free_score_v1';

const tableToolsV6State = {
  view: 'hub', // 'hub' | 'picker' | 'starter' | 'dice' | 'score'
  starterMode: 'single', // 'single' | 'order' | 'teams'
  starterTeams: [[], []],
  diceLast: null, // { kind, label, value, detail, ts }
  diceHistory: [],
  diceRolling: false,
  freeScores: null, // [{ name, score }]
};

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
  const lastPlayedMap = {};
  matchHistory.forEach((m) => {
    const d = String(m.date || '').slice(0, 10);
    if (!lastPlayedMap[m.gameId] || d > lastPlayedMap[m.gameId]) {
      lastPlayedMap[m.gameId] = d;
    }
  });

  let list = games.filter((g) => {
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

  if (tableToolsState.pickDustyFirst) {
    list = [...list].sort((a, b) => {
      const dA = lastPlayedMap[a.id] || '';
      const dB = lastPlayedMap[b.id] || '';
      if (!dA && dB) return -1;
      if (dA && !dB) return 1;
      return dA.localeCompare(dB);
    });
  }

  return { list, lastPlayedMap, activeShelfProf };
}

function getGameLastPlayedBadge(gameId, lastPlayedMap) {
  const iso = lastPlayedMap && lastPlayedMap[gameId];
  if (!iso) return 'Sin estrenar';
  const days = typeof getDaysSinceLastPlay === 'function' ? getDaysSinceLastPlay(gameId) : null;
  if (days === null || isNaN(days)) return 'Sin estrenar';
  if (days <= 0) return 'Hoy';
  if (days === 1) return 'Ayer';
  if (days < 30) return `Hace ${days} días`;
  const months = Math.floor(days / 30);
  return months === 1 ? 'Hace 1 mes' : `Hace ${months} meses`;
}

function rollDiceKind(kind) {
  let value = '';
  let detail = '';
  let label = '';
  if (kind === 'coin') {
    const isHeads = Math.random() < 0.5;
    value = isHeads ? 'Cara' : 'Cruz';
    label = 'Moneda';
    detail = isHeads ? 'Lado dorado' : 'Lado reverso';
  } else if (kind === '2d6') {
    const a = 1 + Math.floor(Math.random() * 6);
    const b = 1 + Math.floor(Math.random() * 6);
    value = String(a + b);
    label = '2d6';
    detail = `${a} + ${b}`;
  } else {
    const sides = Number(String(kind).replace(/^d/i, '')) || 6;
    const n = 1 + Math.floor(Math.random() * sides);
    value = String(n);
    label = `d${sides}`;
    detail = n === sides ? '¡Máximo!' : (n === 1 ? 'Mínimo' : `1–${sides}`);
  }
  const entry = { kind, label, value, detail, ts: Date.now() };
  tableToolsV6State.diceLast = entry;
  tableToolsV6State.diceHistory = [entry, ...tableToolsV6State.diceHistory].slice(0, 8);
  try { if (navigator.vibrate) navigator.vibrate(10); } catch (e) {}
  return entry;
}

function renderBentoHubHtml() {
  const { list: compatGames } = getPickerCandidates();
  const pickedG = tableToolsState.pickedGameId ? games.find((x) => x.id === tableToolsState.pickedGameId) : null;
  const pool = getActiveTablePlayerPool();
  const scores = loadFreeScores();
  const sortedScores = [...scores].sort((a, b) => b.score - a.score);
  const lastDice = tableToolsV6State.diceLast;

  return `
    <div class="bento-grid anim-in">
      <!-- 1. Hero Full-Width: ¿A qué jugar? -->
      <div class="bento-card bento-span-2 bento-hero-picker cover-sheen" data-tt-nav="picker" role="button" tabindex="0">
        <div class="cover-watermark">${gameIconSvg('dice', 'w-20 h-20')}</div>
        <div class="flex items-start justify-between gap-3 relative z-10">
          <div class="min-w-0">
            <span class="bento-eyebrow is-gold">Decisor inteligente</span>
            <h4 class="font-display text-lg font-extrabold text-white leading-tight mt-1">¿A qué jugar?</h4>
            <p class="text-[11px] text-white/75 mt-0.5 leading-snug">
              ${pickedG
                ? `Último sorteo: <strong class="text-amber-200">${esc(pickedG.name)}</strong>`
                : `Filtra por jugadores, tiempo y favoritos entre ${compatGames.length} juegos`}
            </p>
          </div>
          <span class="bento-count-badge shrink-0">${compatGames.length}</span>
        </div>
        <div class="flex items-center justify-between gap-2 mt-3.5 relative z-10">
          <button type="button" data-tt-action="quick-roll-game"
            class="btn-tap bento-hero-cta">
            <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.2" fill="currentColor"/></svg>
            <span>Sorpresa rápida</span>
          </button>
          <span class="text-[11px] font-bold text-white/80 inline-flex items-center gap-1">
            Filtros
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
          </span>
        </div>
      </div>

      <!-- 2. Mitad Izquierda: ¿Quién empieza? / Orden / Equipos -->
      <button type="button" data-tt-nav="starter" class="btn-tap bento-card bento-tile text-left">
        <div class="flex items-center justify-between gap-2">
          <span class="bento-icon-box is-emerald">
            ${gameIconSvg('crown', 'w-4 h-4')}
          </span>
          <svg class="w-3.5 h-3.5 text-inkMuted/60 dark:text-white/40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
        </div>
        <div class="mt-3">
          <div class="font-display text-sm font-extrabold text-ink dark:text-white leading-tight">¿Quién empieza?</div>
          <div class="text-[10.5px] text-inkMuted dark:text-white/55 mt-0.5 leading-snug">Inicial, orden o 2 equipos</div>
        </div>
        <div class="mt-3 flex items-center justify-between gap-1.5">
          <div class="avatar-stack">
            ${pool.slice(0, 4).map((n) => renderPlayerAvatarHtml(n, 'w-6 h-6 text-[8.5px] ring-1 ring-white dark:ring-[#131C19]')).join('')}
          </div>
          ${tableToolsState.starterWinner ? `
            <span class="px-2 py-0.5 rounded-full bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 text-[9.5px] font-extrabold truncate max-w-[74px]">${esc(tableToolsState.starterWinner)}</span>
          ` : ''}
        </div>
      </button>

      <!-- 3. Mitad Derecha: Dados y Moneda -->
      <div class="bento-card bento-tile text-left" data-tt-nav="dice" role="button" tabindex="0">
        <div class="flex items-center justify-between gap-2">
          <span class="bento-icon-box is-amber">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>
          </span>
          ${lastDice ? `
            <span class="px-2 py-0.5 rounded-full bg-amber-500/14 text-amber-800 dark:text-amber-300 text-[10px] font-extrabold tabular-nums">${esc(lastDice.label)}: ${esc(lastDice.value)}</span>
          ` : `<svg class="w-3.5 h-3.5 text-inkMuted/60 dark:text-white/40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`}
        </div>
        <div class="mt-3">
          <div class="font-display text-sm font-extrabold text-ink dark:text-white leading-tight">Dados y Moneda</div>
          <div class="text-[10.5px] text-inkMuted dark:text-white/55 mt-0.5 leading-snug">Tirada rápida al instante</div>
        </div>
        <div class="mt-3 flex items-center gap-1.5">
          <button type="button" data-tt-action="quick-dice" data-kind="coin"
            class="btn-tap bento-mini-pill">🪙 Moneda</button>
          <button type="button" data-tt-action="quick-dice" data-kind="d6"
            class="btn-tap bento-mini-pill">🎲 d6</button>
        </div>
      </div>

      <!-- 4. Full-Width Inferior: Marcador Libre -->
      <button type="button" data-tt-nav="score" class="btn-tap bento-card bento-span-2 bento-tile text-left">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="bento-icon-box is-violet shrink-0">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>
            </span>
            <div class="min-w-0">
              <div class="font-display text-sm font-extrabold text-ink dark:text-white leading-tight">Marcador libre</div>
              <div class="text-[10.5px] text-inkMuted dark:text-white/55 truncate mt-0.5">Contador universal para cualquier juego · pasa directo al registro</div>
            </div>
          </div>
          <svg class="w-4 h-4 text-inkMuted/60 dark:text-white/40 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
        </div>
        <div class="mt-3 flex flex-wrap items-center gap-1.5">
          ${sortedScores.slice(0, 4).map((p, idx) => `
            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-canvas dark:bg-surfaceDark border border-black/[0.06] dark:border-white/10 text-[11px] font-bold text-ink dark:text-white">
              ${renderPlayerAvatarHtml(p.name, 'w-4 h-4 text-[7.5px]')}
              <span class="truncate max-w-[68px]">${esc(p.name)}</span>
              <strong class="tabular-nums ${idx === 0 && p.score > 0 ? 'text-emeraldBrand dark:text-emerald-300' : 'text-inkMuted dark:text-white/65'}">${p.score}</strong>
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
        class="btn-tap inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-canvas dark:bg-surfaceDarkAlt border border-black/[0.07] dark:border-white/10 text-[11px] font-extrabold text-inkMuted dark:text-white/75 hover:text-ink dark:hover:text-white">
        <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        <span>Utilidades</span>
      </button>
      <div class="flex items-center gap-1.5">
        <span class="font-display text-xs font-extrabold text-ink dark:text-white">${esc(title)}</span>
        ${badge ? `<span class="px-2 py-0.5 rounded-full bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 text-[10px] font-extrabold tabular-nums">${esc(badge)}</span>` : ''}
      </div>
    </div>
  `;
}

function renderPickerSubViewHtml() {
  const { list, lastPlayedMap, activeShelfProf } = getPickerCandidates();
  const pickedG = tableToolsState.pickedGameId ? games.find((x) => x.id === tableToolsState.pickedGameId) : null;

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

  return `
    <div class="space-y-3.5 anim-in">
      ${renderSubBackBar('¿A qué jugar?', `${list.length}`)}

      <div class="p-3.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.06] dark:border-white/10 space-y-3">
        <div class="space-y-1.5">
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/50">Jugadores</div>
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
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/50">Tiempo disponible</div>
          <div class="flex flex-wrap gap-1.5">
            ${timeOpts.map((o) => `
              <button type="button" data-tt-filter="pickMaxTime" data-val="${o.v}"
                class="btn-tap tt-chip ${tableToolsState.pickMaxTime === o.v ? 'is-active' : ''}">
                ${o.l}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="flex flex-wrap gap-1.5 pt-0.5">
          ${typeOpts.map((o) => `
            <button type="button" data-tt-filter="pickType" data-val="${o.v}"
              class="btn-tap tt-chip ${tableToolsState.pickType === o.v ? 'is-active' : ''}">
              ${o.l}
            </button>
          `).join('')}
        </div>

        <div class="flex flex-wrap gap-1.5 pt-1 border-t border-black/[0.05] dark:border-white/[0.07]">
          <button type="button" data-tt-toggle="pickOnlyFavs"
            class="btn-tap tt-chip ${tableToolsState.pickOnlyFavs ? 'is-gold' : ''}">
            ★ Solo favoritos
          </button>
          <button type="button" data-tt-toggle="pickDustyFirst"
            class="btn-tap tt-chip ${tableToolsState.pickDustyFirst ? 'is-active' : ''}">
            Priorizar sin jugar hace tiempo
          </button>
        </div>
      </div>

      ${pickedG ? `
        <div class="cover-sheen rounded-[22px] p-4 text-white shadow-elevated anim-in"
          style="background: linear-gradient(130deg, ${pickedG.color}, ${pickedG.color2 || pickedG.color});">
          <div class="cover-watermark">${gameIconSvg(pickedG.icon, 'w-20 h-20')}</div>
          <div class="relative z-10 flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-11 h-11 rounded-2xl bg-white/20 border border-white/25 flex items-center justify-center shrink-0">
                ${gameIconSvg(pickedG.icon, 'w-6 h-6')}
              </div>
              <div class="min-w-0">
                <div class="text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-amber-200">Elegido para la mesa</div>
                <div class="font-display text-base font-extrabold leading-tight truncate mt-0.5">${esc(pickedG.name)}</div>
                <div class="text-[11px] text-white/80 mt-0.5 tabular-nums">${pickedG.defaultDuration || 30} min · ${esc(getGameLastPlayedBadge(pickedG.id, lastPlayedMap))}</div>
              </div>
            </div>
          </div>
          <div class="relative z-10 flex items-center gap-2 mt-3.5">
            <button type="button" data-tt-action="use-picked-game" data-game-id="${esc(pickedG.id)}"
              class="btn-tap flex-1 py-2 px-3 rounded-xl bg-white text-pine text-xs font-extrabold text-center shadow-xs">
              Registrar partida →
            </button>
            <button type="button" data-tt-action="roll-game"
              class="btn-tap py-2 px-3 rounded-xl bg-white/18 border border-white/25 text-white text-xs font-bold">
              Otro
            </button>
          </div>
        </div>
      ` : ''}

      <button type="button" data-tt-action="roll-game" ${list.length === 0 ? 'disabled' : ''}
        class="btn-tap btn-primary-pro w-full py-3 px-4 rounded-2xl text-white font-display text-sm font-extrabold disabled:opacity-40">
        ${list.length > 0 ? `Sortear entre ${list.length} ${list.length === 1 ? 'juego' : 'juegos'}` : 'Ningún juego cumple los filtros'}
      </button>

      ${list.length > 0 ? `
        <div class="space-y-1.5">
          <div class="px-0.5 text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/50">
            Opciones compatibles (${list.length})
          </div>
          <div class="space-y-1.5 max-h-[250px] overflow-y-auto pr-0.5">
            ${list.map((g) => `
              <button type="button" data-tt-action="use-picked-game" data-game-id="${esc(g.id)}"
                class="btn-tap w-full p-2.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.06] dark:border-white/10 flex items-center justify-between gap-2.5 text-left">
                <span class="flex items-center gap-2.5 min-w-0">
                  <span class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style="background:${g.color}18; color:${g.color};">
                    ${gameIconSvg(g.icon, 'w-4 h-4')}
                  </span>
                  <span class="min-w-0">
                    <span class="block text-xs font-extrabold text-ink dark:text-white truncate">
                      ${isGameFavoriteFor(g, activeShelfProf.key) ? '<span class="text-goldBrand">★</span> ' : ''}${esc(g.name)}
                    </span>
                    <span class="block text-[10.5px] text-inkMuted dark:text-white/55 tabular-nums">${g.defaultDuration || 30} min · ${esc(getGameLastPlayedBadge(g.id, lastPlayedMap))}</span>
                  </span>
                </span>
                <svg class="w-3.5 h-3.5 text-inkMuted/60 dark:text-white/40 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><path d="m9 18 6-6-6-6"/></svg>
              </button>
            `).join('')}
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

  return `
    <div class="space-y-3.5 anim-in">
      ${renderSubBackBar('¿Quién empieza?', `${selected.length} jug.`)}

      <!-- Selector de modo: Inicial | Orden | 2 Equipos -->
      <div class="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-canvas dark:bg-surfaceDarkAlt border border-black/[0.06] dark:border-white/10">
        ${[
          { id: 'single', l: 'Inicial' },
          { id: 'order', l: 'Orden mesa' },
          { id: 'teams', l: '2 Equipos' },
        ].map((m) => `
          <button type="button" data-tt-action="set-starter-mode" data-val="${m.id}"
            class="btn-tap py-1.5 rounded-xl text-xs font-extrabold ${mode === m.id ? 'bg-white dark:bg-[#1B2B25] text-ink dark:text-white shadow-xs' : 'text-inkMuted dark:text-white/60'}">
            ${m.l}
          </button>
        `).join('')}
      </div>

      <!-- Selección de jugadores con avatares -->
      <div class="p-3.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.06] dark:border-white/10 space-y-2.5">
        <div class="text-[10px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/50">Toca para incluir o quitar</div>
        <div class="flex flex-wrap gap-1.5">
          ${pool.map((name) => {
            const on = selected.includes(name);
            const col = getPlayerColor(name);
            return `
              <button type="button" data-tt-action="toggle-starter-player" data-name="${esc(name)}"
                class="btn-tap inline-flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full text-xs font-bold border transition-all ${on ? 'text-ink dark:text-white' : 'opacity-45 bg-canvas dark:bg-surfaceDark border-transparent text-inkMuted'}"
                style="${on ? `background:${col}18; border-color:${col}55;` : ''}">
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

      <!-- Resultado -->
      ${mode === 'single' && tableToolsState.starterWinner ? `
        <div class="stats-hero-dark rounded-[22px] p-4 text-center text-white anim-in">
          <div class="text-[10px] font-extrabold uppercase tracking-[0.14em] text-amber-300">Empieza la partida</div>
          <div class="mt-2.5 flex items-center justify-center gap-2.5">
            ${renderPlayerAvatarHtml(tableToolsState.starterWinner, 'w-10 h-10 text-sm ring-2 ring-amber-300/60')}
            <span class="font-display text-2xl font-extrabold">${esc(tableToolsState.starterWinner)}</span>
          </div>
        </div>
      ` : ''}

      ${mode === 'order' && tableToolsState.starterOrder.length > 0 ? `
        <div class="p-3.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-emeraldBrand/25 space-y-2 anim-in">
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-emeraldBrand dark:text-emerald-300">Orden de turnos</div>
          <div class="space-y-1.5">
            ${tableToolsState.starterOrder.map((nm, i) => `
              <div class="flex items-center gap-2.5 p-2 rounded-xl bg-canvas/75 dark:bg-surfaceDark">
                <span class="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-extrabold ${i === 0 ? 'bg-amber-400 text-[#142620]' : 'bg-black/[0.06] dark:bg-white/10 text-inkMuted dark:text-white/70'}">${i + 1}</span>
                ${renderPlayerAvatarHtml(nm, 'w-7 h-7 text-[10px]')}
                <span class="text-xs font-extrabold text-ink dark:text-white">${esc(nm)}</span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      ${mode === 'teams' && tableToolsV6State.starterTeams[0].length > 0 ? `
        <div class="grid grid-cols-2 gap-2 anim-in">
          ${[0, 1].map((tIdx) => `
            <div class="p-3 rounded-2xl bg-white dark:bg-surfaceDarkAlt border ${tIdx === 0 ? 'border-emeraldBrand/30' : 'border-amber-500/35'} space-y-2">
              <div class="text-[10px] font-extrabold uppercase tracking-wider ${tIdx === 0 ? 'text-emeraldBrand dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'}">Equipo ${tIdx === 0 ? 'A' : 'B'}</div>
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

      <button type="button" data-tt-action="roll-starter" ${selected.length < 2 ? 'disabled' : ''}
        class="btn-tap btn-primary-pro w-full py-3 px-4 rounded-2xl text-white font-display text-sm font-extrabold disabled:opacity-40">
        ${mode === 'single' ? 'Sortear jugador inicial' : (mode === 'order' ? 'Sortear orden completo' : 'Formar 2 equipos al azar')}
      </button>
    </div>
  `;
}

function renderDiceSubViewHtml() {
  const last = tableToolsV6State.diceLast;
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

  return `
    <div class="space-y-3.5 anim-in">
      ${renderSubBackBar('Dados y Moneda')}

      <!-- Escenario de resultado -->
      <div class="stats-hero-dark rounded-[24px] p-5 text-center text-white relative overflow-hidden">
        ${last ? `
          <div class="text-[10px] font-extrabold uppercase tracking-[0.14em] text-amber-300">${esc(last.label)}</div>
          <div class="font-display text-5xl font-extrabold tabular-nums mt-1.5 leading-none">${esc(last.value)}</div>
          <div class="text-xs font-semibold text-white/75 mt-2">${esc(last.detail)}</div>
        ` : `
          <div class="text-xs font-bold text-white/75 py-4">Toca cualquier dado o moneda para lanzar</div>
        `}
      </div>

      <!-- Botonera de dados -->
      <div class="grid grid-cols-3 gap-2">
        ${diceOpts.map((d) => `
          <button type="button" data-tt-action="roll-dice" data-kind="${d.id}"
            class="btn-tap p-3 rounded-2xl bg-white dark:bg-surfaceDarkAlt border ${last && last.kind === d.id ? 'border-emeraldBrand/45 ring-1 ring-emeraldBrand/20' : 'border-black/[0.06] dark:border-white/10'} text-center">
            <div class="font-display text-sm font-extrabold text-ink dark:text-white">${d.label}</div>
            <div class="text-[10px] font-semibold text-inkMuted dark:text-white/50 mt-0.5">${d.sub}</div>
          </button>
        `).join('')}
      </div>

      ${tableToolsV6State.diceHistory.length > 1 ? `
        <div class="space-y-1.5">
          <div class="px-0.5 text-[10px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/50">Últimas tiradas</div>
          <div class="flex flex-wrap gap-1.5">
            ${tableToolsV6State.diceHistory.slice(1).map((h) => `
              <span class="px-2.5 py-1 rounded-full bg-white dark:bg-surfaceDarkAlt border border-black/[0.06] dark:border-white/10 text-[11px] font-bold text-inkMuted dark:text-white/70 tabular-nums">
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
  const hasLeader = maxVal > 0;

  return `
    <div class="space-y-3.5 anim-in">
      ${renderSubBackBar('Marcador libre', `${scores.length} jug.`)}

      <div class="space-y-2">
        ${scores.map((p, idx) => {
          const isLeader = hasLeader && p.score === maxVal;
          const col = getPlayerColor(p.name);
          return `
            <div class="p-3 rounded-2xl bg-white dark:bg-surfaceDarkAlt border ${isLeader ? 'border-amber-500/45' : 'border-black/[0.06] dark:border-white/10'} space-y-2.5">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2 min-w-0">
                  ${renderPlayerAvatarHtml(p.name, 'w-8 h-8 text-[10px]')}
                  <div class="min-w-0">
                    <div class="flex items-center gap-1">
                      ${isLeader ? `<span class="text-goldBrand text-xs">👑</span>` : ''}
                      <span class="font-display text-sm font-extrabold text-ink dark:text-white truncate">${esc(p.name)}</span>
                    </div>
                  </div>
                </div>
                <div class="flex items-center gap-2 shrink-0">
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
                    class="btn-tap h-9 rounded-xl text-xs font-extrabold tabular-nums border ${d > 0 ? 'bg-emeraldBrand/10 border-emeraldBrand/20 text-emeraldBrand dark:text-emerald-300' : 'bg-canvas dark:bg-surfaceDark border-black/[0.06] dark:border-white/10 text-inkMuted dark:text-white/70'}">
                    ${d > 0 ? `+${d}` : d}
                  </button>
                `).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- Añadir jugador al marcador -->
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
}

function openTableToolsModal(initialTab = null) {
  if (initialTab === 'picker' || initialTab === 'starter' || initialTab === 'dice' || initialTab === 'score') {
    tableToolsV6State.view = initialTab;
  } else {
    tableToolsV6State.view = 'hub';
  }

  openModal({
    title: 'Utilidades de Mesa',
    subtitle: 'Decisor, jugador inicial, dados y marcador libre',
    bodyHtml: renderTableToolsBodyHtml(),
    actions: [{ label: 'Cerrar' }],
  });

  const bodyEl = document.getElementById('modal-body');
  if (!bodyEl) return;

  bodyEl.onclick = (e) => {
    // 1) Acciones directas con prioridad sobre navegación de tarjeta Bento
    const actEl = e.target.closest('[data-tt-action]');
    if (actEl) {
      e.stopPropagation();
      const act = actEl.dataset.ttAction;
      if (act === 'quick-roll-game' || act === 'roll-game') {
        const { list } = getPickerCandidates();
        if (list.length === 0) return;
        const pick = list[Math.floor(Math.random() * list.length)];
        tableToolsState.pickedGameId = pick.id;
        tableToolsV6State.view = 'picker';
        try { if (navigator.vibrate) navigator.vibrate(12); } catch (err) {}
        refreshTableToolsModalBody();
        return;
      }
      if (act === 'use-picked-game') {
        const gid = actEl.dataset.gameId;
        if (gid) {
          const g = getGameById(gid);
          draft.gameId = g.id;
          draft.duration = g.defaultDuration || 30;
          saveDraftLocal();
          closeModal();
          switchTab('log', { resetScroll: true });
          showToast(`Listo para registrar ${g.name}`, 'success');
        }
        return;
      }
      if (act === 'quick-dice' || act === 'roll-dice') {
        rollDiceKind(actEl.dataset.kind || 'd6');
        refreshTableToolsModalBody();
        return;
      }
      if (act === 'set-starter-mode') {
        tableToolsV6State.starterMode = actEl.dataset.val || 'single';
        refreshTableToolsModalBody();
        return;
      }
      if (act === 'toggle-starter-player') {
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
        const pool = getActiveTablePlayerPool();
        const sel = tableToolsState.starterSelected.filter((n) => pool.includes(n));
        if (sel.length < 2) return;
        const shuffled = [...sel].sort(() => Math.random() - 0.5);
        const mode = tableToolsV6State.starterMode || 'single';
        if (mode === 'single') {
          tableToolsState.starterWinner = shuffled[0];
        } else if (mode === 'order') {
          tableToolsState.starterOrder = shuffled;
        } else {
          const half = Math.ceil(shuffled.length / 2);
          tableToolsV6State.starterTeams = [shuffled.slice(0, half), shuffled.slice(half)];
        }
        try { if (navigator.vibrate) navigator.vibrate(14); } catch (err) {}
        refreshTableToolsModalBody();
        return;
      }
      if (act === 'score-step') {
        const scores = loadFreeScores();
        const idx = Number(actEl.dataset.idx);
        const delta = Number(actEl.dataset.delta) || 0;
        if (scores[idx]) {
          scores[idx].score += delta;
          saveFreeScores();
          try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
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
        saveFreeScores();
        refreshTableToolsModalBody();
        return;
      }
      if (act === 'score-apply-draft') {
        const scores = loadFreeScores();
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

    // 2) Filtros del decisor
    const filtEl = e.target.closest('[data-tt-filter]');
    if (filtEl) {
      const key = filtEl.dataset.ttFilter;
      const val = filtEl.dataset.val;
      tableToolsState[key] = (key === 'pickPlayers' || key === 'pickMaxTime') ? Number(val) : val;
      refreshTableToolsModalBody();
      return;
    }
    const togEl = e.target.closest('[data-tt-toggle]');
    if (togEl) {
      const key = togEl.dataset.ttToggle;
      tableToolsState[key] = !tableToolsState[key];
      refreshTableToolsModalBody();
      return;
    }

    // 3) Navegación Bento
    const navEl = e.target.closest('[data-tt-nav]');
    if (navEl) {
      tableToolsV6State.view = navEl.dataset.ttNav || 'hub';
      refreshTableToolsModalBody();
      return;
    }
  };
}

window.openTableToolsModal = openTableToolsModal;
