// Ludoteca v1.1 — Módulo Utilidades de Mesa (Estética Técnico Suizo + Filtro por Mecánicas)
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

  // Base sin filtro de etiquetas para calcular cuántos juegos encajan con cada mecánica
  const baseWithoutTags = games.filter((g) => {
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
    detail = n === sides ? '¡Crítico máximo!' : (n === 1 ? 'Mínimo' : `Rango 1–${sides}`);
  }
  const entry = { kind, label, value, detail, ts: Date.now() };
  tableToolsV6State.diceLast = entry;
  tableToolsV6State.diceHistory = [entry, ...tableToolsV6State.diceHistory].slice(0, 8);
  try { if (navigator.vibrate) navigator.vibrate(10); } catch (e) {}
  return entry;
}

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
                : `Filtra por jugadores, tiempo y mecánicas entre ${compatGames.length} juegos`}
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
            <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.2" fill="currentColor"/></svg>
            <span>Sorpresa rápida</span>
          </button>
          <span class="text-[11px] font-bold text-white/80 inline-flex items-center gap-1">
            Filtros y tipos
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
          </span>
        </div>
      </div>

      <!-- 2. Mitad Izquierda: ¿Quién empieza? / Orden / Equipos -->
      <button type="button" data-tt-nav="starter" class="btn-tap bento-card bento-tile tt-swiss-tile text-left">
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
            <span class="font-mono-num px-2 py-0.5 rounded-md bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 text-[9.5px] font-extrabold truncate max-w-[74px]">${esc(tableToolsState.starterWinner)}</span>
          ` : ''}
        </div>
      </button>

      <!-- 3. Mitad Derecha: Dados y Moneda -->
      <div class="bento-card bento-tile tt-swiss-tile text-left" data-tt-nav="dice" role="button" tabindex="0">
        <div class="flex items-center justify-between gap-2">
          <span class="bento-icon-box is-amber">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>
          </span>
          ${lastDice ? `
            <span class="font-mono-num px-2 py-0.5 rounded-md bg-amber-500/14 text-amber-800 dark:text-amber-300 text-[10px] font-extrabold tabular-nums">${esc(lastDice.label)}: ${esc(lastDice.value)}</span>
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
      <button type="button" data-tt-nav="score" class="btn-tap bento-card bento-span-2 bento-tile tt-swiss-tile text-left">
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
  const pickedG = (tableToolsState.pickedGameId && list.some((x) => x.id === tableToolsState.pickedGameId))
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

  // Cuenta cuántos juegos del subconjunto actual cumplen cada mecánica (para orientar el filtro)
  const tagCatalog = typeof GAME_TAG_CATALOG !== 'undefined' ? GAME_TAG_CATALOG : [];
  const tagCounts = {};
  tagCatalog.forEach((t) => { tagCounts[t.id] = 0; });
  baseWithoutTags.forEach((g) => {
    const gt = typeof getGameTags === 'function' ? getGameTags(g) : [];
    gt.forEach((tid) => {
      if (tagCounts[tid] !== undefined) tagCounts[tid] += 1;
    });
  });

  return `
    <div class="space-y-3.5 anim-in">
      ${renderSubBackBar('¿A qué jugar?', `${list.length} disp.`)}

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

        <!-- Nuevo: Filtro por Tipo / Mecánica -->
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
        </div>
      </div>

      ${pickedG ? `
        <div class="cover-sheen rounded-[20px] p-4 text-white shadow-elevated anim-in"
          style="background: linear-gradient(130deg, ${pickedG.color}, ${pickedG.color2 || pickedG.color});">
          <div class="cover-watermark">${gameIconSvg(pickedG.icon, 'w-20 h-20')}</div>
          <div class="relative z-10 flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-11 h-11 rounded-2xl bg-white/20 border border-white/25 flex items-center justify-center shrink-0">
                ${gameIconSvg(pickedG.icon, 'w-6 h-6')}
              </div>
              <div class="min-w-0">
                <div class="font-mono-num text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-amber-200">Elegido para la mesa</div>
                <div class="font-display text-base font-extrabold leading-tight truncate mt-0.5">${esc(pickedG.name)}</div>
                <div class="font-mono-num text-[10.5px] text-white/80 mt-0.5 tabular-nums">${pickedG.minPlayers || 1}${pickedG.maxPlayers && pickedG.maxPlayers !== (pickedG.minPlayers || 1) ? `–${pickedG.maxPlayers}` : ''}p · ${pickedG.defaultDuration || 30}m · ${esc(getGameLastPlayedBadge(pickedG.id, lastPlayedMap))}</div>
              </div>
            </div>
          </div>
          ${(() => {
            const pTags = typeof getGameTags === 'function' ? getGameTags(pickedG).slice(0, 3) : [];
            if (pTags.length === 0) return '';
            return `
              <div class="relative z-10 flex flex-wrap gap-1 mt-2.5">
                ${pTags.map((tid) => renderGameTagPillHtml(tid, { compact: true, onDark: true })).join('')}
              </div>
            `;
          })()}
          <div class="relative z-10 flex items-center gap-2 mt-3">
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
        class="btn-tap btn-primary-pro w-full py-3 px-4 rounded-xl text-white font-display text-sm font-extrabold disabled:opacity-40">
        ${list.length > 0 ? `Sortear entre ${list.length} ${list.length === 1 ? 'juego' : 'juegos'}` : 'Ningún juego cumple los filtros'}
      </button>

      ${list.length > 0 ? `
        <div class="space-y-1.5">
          <div class="px-0.5 font-mono-num text-[10px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/50">
            Compatibles (${list.length})
          </div>
          <div class="space-y-1.5 max-h-[250px] overflow-y-auto pr-0.5">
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

  return `
    <div class="space-y-3.5 anim-in">
      ${renderSubBackBar('¿Quién empieza?', `${selected.length} jug.`)}

      <div class="grid grid-cols-3 gap-1 p-1 rounded-xl bg-black/[0.045] dark:bg-white/[0.06] border border-black/[0.06] dark:border-white/10">
        ${[
          { id: 'single', l: 'Inicial' },
          { id: 'order', l: 'Orden mesa' },
          { id: 'teams', l: '2 Equipos' },
        ].map((m) => `
          <button type="button" data-tt-action="set-starter-mode" data-val="${m.id}"
            class="btn-tap py-1.5 rounded-lg text-xs font-extrabold ${mode === m.id ? 'bg-white dark:bg-[#1B2B25] text-ink dark:text-white shadow-2xs' : 'text-inkMuted dark:text-white/60'}">
            ${m.l}
          </button>
        `).join('')}
      </div>

      <div class="tt-panel-card space-y-2.5">
        <div class="font-mono-num text-[9.5px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/50">Toca para incluir o quitar</div>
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

      ${mode === 'single' && tableToolsState.starterWinner ? `
        <div class="stats-hero-dark rounded-[20px] p-4 text-center text-white anim-in">
          <div class="font-mono-num text-[9.5px] font-bold uppercase tracking-[0.14em] text-amber-300">Empieza la partida</div>
          <div class="mt-2.5 flex items-center justify-center gap-2.5">
            ${renderPlayerAvatarHtml(tableToolsState.starterWinner, 'w-10 h-10 text-sm ring-2 ring-amber-300/60')}
            <span class="font-display text-2xl font-extrabold">${esc(tableToolsState.starterWinner)}</span>
          </div>
        </div>
      ` : ''}

      ${mode === 'order' && tableToolsState.starterOrder.length > 0 ? `
        <div class="tt-panel-card space-y-2 anim-in">
          <div class="font-mono-num text-[9.5px] font-bold uppercase tracking-wider text-emeraldBrand dark:text-emerald-300">Orden de turnos</div>
          <div class="space-y-1.5">
            ${tableToolsState.starterOrder.map((nm, i) => `
              <div class="flex items-center gap-2.5 p-2 rounded-xl bg-canvas/75 dark:bg-surfaceDark">
                <span class="font-mono-num w-6 h-6 rounded-lg flex items-center justify-center text-xs font-extrabold ${i === 0 ? 'bg-amber-400 text-[#142620]' : 'bg-black/[0.06] dark:bg-white/10 text-inkMuted dark:text-white/70'}">${i + 1}</span>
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
            <div class="tt-panel-card space-y-2" style="border-top: 2.5px solid ${tIdx === 0 ? '#10B981' : '#F59E0B'};">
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

      <button type="button" data-tt-action="roll-starter" ${selected.length < 2 ? 'disabled' : ''}
        class="btn-tap btn-primary-pro w-full py-3 px-4 rounded-xl text-white font-display text-sm font-extrabold disabled:opacity-40">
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

      <div class="stats-hero-dark rounded-[20px] p-5 text-center text-white relative overflow-hidden">
        ${last ? `
          <div class="font-mono-num text-[10px] font-bold uppercase tracking-[0.14em] text-amber-300">${esc(last.label)}</div>
          <div class="font-display text-5xl font-extrabold tabular-nums mt-1.5 leading-none">${esc(last.value)}</div>
          <div class="font-mono-num text-[11px] font-semibold text-white/70 mt-2">${esc(last.detail)}</div>
        ` : `
          <div class="text-xs font-bold text-white/75 py-4">Toca cualquier dado o moneda para lanzar</div>
        `}
      </div>

      <div class="grid grid-cols-3 gap-2">
        ${diceOpts.map((d) => `
          <button type="button" data-tt-action="roll-dice" data-kind="${d.id}"
            class="btn-tap p-3 rounded-xl bg-white dark:bg-surfaceDarkAlt border ${last && last.kind === d.id ? 'border-emeraldBrand/50 ring-1 ring-emeraldBrand/20' : 'border-black/[0.07] dark:border-white/10'} text-center">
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

  return `
    <div class="space-y-3.5 anim-in">
      ${renderSubBackBar('Marcador libre', `${scores.length} jug.`)}

      <div class="space-y-2.5">
        ${scores.map((p, idx) => {
          const isLeader = hasSoleLeader && p.score === maxVal;
          const col = getPlayerColor(p.name);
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
}

function openTableToolsModal(initialTab = null) {
  if (initialTab === 'picker' || initialTab === 'starter' || initialTab === 'dice' || initialTab === 'score') {
    tableToolsV6State.view = initialTab;
  } else {
    tableToolsV6State.view = 'hub';
  }

  openModal({
    title: 'Utilidades de Mesa',
    subtitle: 'Decisor por mecánicas, jugador inicial, dados y marcador libre',
    bodyHtml: renderTableToolsBodyHtml(),
    actions: [{ label: 'Cerrar' }],
  });

  const bodyEl = document.getElementById('modal-body');
  if (!bodyEl) return;

  bodyEl.onclick = (e) => {
    const actEl = e.target.closest('[data-tt-action]');
    if (actEl) {
      e.stopPropagation();
      const act = actEl.dataset.ttAction;
      if (act === 'quick-roll-game' || act === 'roll-game') {
        const { list } = getPickerCandidates();
        if (list.length === 0) return;
        const pool = list.length > 1
          ? list.filter((g) => g.id !== tableToolsState.pickedGameId)
          : list;
        const pick = pool[Math.floor(Math.random() * pool.length)] || list[0];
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

    // 2) Filtro de mecánicas del decisor
    if (e.target.closest('[data-tt-clear-tags]')) {
      tableToolsState.pickTags = [];
      try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
      refreshTableToolsModalBody();
      return;
    }
    const tagEl = e.target.closest('[data-tt-tag]');
    if (tagEl) {
      const tid = tagEl.dataset.ttTag;
      if (!Array.isArray(tableToolsState.pickTags)) tableToolsState.pickTags = [];
      const i = tableToolsState.pickTags.indexOf(tid);
      if (i >= 0) tableToolsState.pickTags.splice(i, 1);
      else tableToolsState.pickTags.push(tid);
      try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
      refreshTableToolsModalBody();
      return;
    }

    // 3) Otros filtros del decisor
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

    // 4) Navegación Bento
    const navEl = e.target.closest('[data-tt-nav]');
    if (navEl) {
      tableToolsV6State.view = navEl.dataset.ttNav || 'hub';
      refreshTableToolsModalBody();
      return;
    }
  };
}

window.openTableToolsModal = openTableToolsModal;
