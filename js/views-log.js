// Ludoteca v8.2 — Fase 2: Registrar Estructural (Tira Compacta, Hoja Marcador y Barra de Telemetría)
// =========================================================================
// 9. TAB 1: REGISTRAR PARTIDA (FLUJO ULTRARRÁPIDO SIN SCROLL)
// =========================================================================
function syncAutoWinners() {
  const g = getGameById(draft.gameId);
  const effScoring = getEffectiveScoringType(g);
  if (effScoring === 'winner_only') {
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

function getLogOrderedGames(mode = 'recent', searchQuery = '') {
  const { playCountsByGame, lastPlayedStamp } = getLogGameActivityMaps();
  const activeShelfProf = getActiveShelfProfile();
  const q = String(searchQuery || '').trim().toLowerCase();

  let list = games.filter((g) => {
    if (q) {
      return g.name.toLowerCase().includes(q)
        || getCompactGameName(g).toLowerCase().includes(q)
        || (g.tagline || '').toLowerCase().includes(q);
    }
    if (mode === 'favorites') return isGameFavoriteFor(g, activeShelfProf.key);
    if (mode === 'calc') return Boolean(g.quickCalc);
    return true;
  });

  if (!q && (mode === 'recent' || mode === 'favorites')) {
    list = [...list].sort((a, b) => {
      const sA = lastPlayedStamp[a.id] || '';
      const sB = lastPlayedStamp[b.id] || '';
      if (sA && sB) return sB.localeCompare(sA);
      if (sA) return -1;
      if (sB) return 1;
      return (playCountsByGame[b.id] || 0) - (playCountsByGame[a.id] || 0);
    });
  } else if (mode === 'all' && !q) {
    list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'es'));
  }

  return { list, playCountsByGame, lastPlayedStamp, activeShelfProf };
}

function openLogGamePickerModal() {
  let pickerMode = 'recent'; // 'recent' | 'favorites' | 'calc' | 'all'
  let searchQuery = '';
  const activeShelfProf = getActiveShelfProfile();
  const favCount = games.filter((g) => isGameFavoriteFor(g, activeShelfProf.key)).length;
  const calcCount = games.filter((g) => Boolean(g.quickCalc)).length;

  const selectAndClose = (gameId) => {
    const g = getGameById(gameId);
    if (draft.gameId !== g.id) {
      resetAllCalculators();
      draft.calcSnapshot = null;
      draft.scoreBreakdown = null;
      draft.harmoniesBreakdown = null;
    }
    draft.gameId = g.id;
    draft.duration = g.defaultDuration || 30;
    draft.winMode = '';
    draft.customWinMode = '';
    draft.playMode = '';
    draft.manualWinnerOverride = false;
    uiState.logGameSearch = '';
    uiState.logSearchOpen = false;
    saveDraftLocal();
    closeModal();
    try { if (navigator.vibrate) navigator.vibrate(7); } catch (e) {}
    renderLogTab();
    setTimeout(() => {
      const activePill = document.querySelector('[data-active-game-pill="true"]');
      if (activePill) activePill.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }, 45);
  };

  const renderListHtml = () => {
    const { list, playCountsByGame } = getLogOrderedGames(pickerMode, searchQuery);
    if (list.length === 0) {
      return `<div class="py-7 text-center text-xs text-inkMuted dark:text-white/55">No hay juegos que coincidan${searchQuery ? ` con "${esc(searchQuery)}"` : ''}.</div>`;
    }
    return list.map((g) => {
      const isSel = g.id === draft.gameId;
      const isFav = isGameFavoriteFor(g, activeShelfProf.key);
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
  };

  const renderModal = () => {
    const modeChips = [
      { id: 'recent', label: 'Recientes' },
      ...(favCount > 0 ? [{ id: 'favorites', label: `★ ${favCount}` }] : []),
      ...(calcCount > 0 ? [{ id: 'calc', label: `Marcador (${calcCount})` }] : []),
      { id: 'all', label: `A–Z (${games.length})` },
    ];

    const bodyHtml = `
      <div class="space-y-3">
        <div class="relative">
          <svg class="w-4 h-4 text-inkMuted dark:text-white/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input id="lgp-search-input" type="search" value="${esc(searchQuery)}" placeholder="Buscar entre tus ${games.length} juegos..." autocomplete="off"
            class="w-full h-10 input-pro rounded-xl pl-9 pr-3 text-xs font-semibold text-ink dark:text-white outline-none" />
        </div>
        <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          ${modeChips.map((c) => `
            <button type="button" data-lgp-mode="${c.id}"
              class="btn-tap shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                pickerMode === c.id
                  ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent'
                  : 'pill-chip text-inkMuted dark:text-white/75'
              }">
              ${c.label}
            </button>
          `).join('')}
        </div>
        <div id="lgp-list" class="space-y-1.5">
          ${renderListHtml()}
        </div>
      </div>
    `;

    openModal({
      title: 'Elegir juego',
      subtitle: `${games.length} juegos en tu ludoteca`,
      bodyHtml,
      actions: [
        {
          label: '+ Nuevo juego',
          className: 'btn-tap px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand/14 text-emeraldBrand dark:text-emerald-300 border border-emeraldBrand/25',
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
        const gameBtn = e.target.closest('[data-lgp-game]');
        if (gameBtn) {
          selectAndClose(gameBtn.dataset.lgpGame);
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
  return `
    <div class="log-extra-row">
      <span class="log-extra-label">${esc(game.playModeLabel || 'Modo')}</span>
      <div class="log-extra-controls">
        <div class="log-extra-pills">
          ${game.playModes.map((pm) => {
            const active = activeMode === pm;
            const optCol = (game.extraType === 'sky_team' && skyColors[pm]) ? skyColors[pm] : game.color;
            return `
              <button type="button" data-action="set-play-mode" data-val="${esc(pm)}"
                class="btn-tap log-opt-pill ${active ? 'is-active' : ''}"
                style="${active ? `--opt-col:${optCol};` : ''}">
                ${esc(pm)}
              </button>
            `;
          }).join('')}
        </div>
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

  return `
    <div class="log-extra-row">
      <span class="log-extra-label">${esc(heading)}</span>
      <div class="log-extra-controls">
        <div class="log-extra-pills">
          ${game.winModes.map((opt) => {
            const active = activeWm === opt;
            return `
              <button type="button" data-action="set-win-mode" data-val="${esc(opt)}"
                class="btn-tap log-opt-pill ${active ? 'is-active' : ''}"
                style="${active ? `--opt-col:${game.color};` : ''}">
                ${esc(opt)}
              </button>
            `;
          }).join('')}
          ${game.allowCustomWinMode ? `
            <button type="button" data-action="set-win-mode" data-val="__custom__"
              class="btn-tap log-opt-pill is-dashed ${isCustom ? 'is-active' : ''}"
              style="${isCustom ? `--opt-col:${game.color};` : ''}">
              + Otra
            </button>
          ` : ''}
        </div>
      </div>
      ${isCustom ? `
        <div class="pt-1">
          <input id="draft-custom-win-mode" type="text" maxlength="36" value="${esc(draft.customWinMode || '')}"
            placeholder="Ej. 50 puntos, 6 órganos, 4 sets..."
            class="w-full h-8 input-pro rounded-lg px-2.5 text-xs font-semibold text-ink dark:text-white outline-none" />
        </div>
      ` : ''}
    </div>
  `;
}

function renderGameExtrasHtml(game) {
  const rows = [];

  if (game.extraType === 'harmonies') {
    const pmHtml = renderPlayModeInlineHtml(game);
    if (pmHtml) rows.push(pmHtml);
    rows.push(`
      <div class="log-extra-row">
        <span class="log-extra-label">Tablero</span>
        <div class="log-extra-controls">
          <div class="log-extra-pills">
            <button type="button" data-action="set-draft-field" data-field="harmoniesSide" data-val="A"
              class="btn-tap log-opt-pill ${draft.harmoniesSide === 'A' ? 'is-active' : ''}" style="--opt-col:#2B7A9B;">
              Cara A · Río
            </button>
            <button type="button" data-action="set-draft-field" data-field="harmoniesSide" data-val="B"
              class="btn-tap log-opt-pill ${draft.harmoniesSide === 'B' ? 'is-active' : ''}" style="--opt-col:#D9911E;">
              Cara B · Islas
            </button>
            <button type="button" data-action="toggle-draft-bool" data-field="harmoniesSpirit"
              class="btn-tap log-opt-pill ${draft.harmoniesSpirit ? 'is-active' : ''}" style="--opt-col:#6D5A99;">
              ${draft.harmoniesSpirit ? '✓ Espíritu' : '+ Espíritu'}
            </button>
          </div>
        </div>
      </div>
    `);
  } else if (game.extraType === 'tfm') {
    const pmHtml = renderPlayModeInlineHtml(game);
    if (pmHtml) rows.push(pmHtml);
    const maps = ['Tharsis', 'Hellas', 'Elysium'];
    rows.push(`
      <div class="log-extra-row">
        <span class="log-extra-label">Mapa y generación</span>
        <div class="log-extra-controls">
          <div class="log-extra-pills">
            ${maps.map((m) => `
              <button type="button" data-action="set-draft-field" data-field="tfmMap" data-val="${m}"
                class="btn-tap log-opt-pill ${draft.tfmMap === m ? 'is-active' : ''}" style="--opt-col:#C84B31;">
                ${m}
              </button>
            `).join('')}
          </div>
          <div class="inline-flex items-center gap-1 bg-canvas dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 rounded-lg p-0.5 shrink-0">
            <button type="button" data-action="step-tfm-gen" data-delta="-1" class="btn-tap w-6 h-6 rounded-md font-bold text-xs">−</button>
            <span class="font-mono-num px-1.5 text-[11px] font-bold">G${draft.tfmGenerations}</span>
            <button type="button" data-action="step-tfm-gen" data-delta="1" class="btn-tap w-6 h-6 rounded-md font-bold text-xs">+</button>
          </div>
        </div>
      </div>
    `);
  } else if (game.extraType === 'themind' || getEffectiveScoringType(game) === 'coop') {
    const pmHtml = renderPlayModeInlineHtml(game);
    if (pmHtml) rows.push(pmHtml);
    const showLevels = game.extraType === 'themind';
    rows.push(`
      <div class="log-extra-row">
        <span class="log-extra-label">${showLevels ? 'Resultado y nivel' : 'Resultado'}</span>
        <div class="log-extra-controls">
          <div class="log-extra-pills">
            <button type="button" data-action="set-draft-bool" data-field="coopWon" data-val="true"
              class="btn-tap log-opt-pill ${draft.coopWon ? 'is-active' : ''}" style="--opt-col:#227554;">
              ✓ Superado
            </button>
            <button type="button" data-action="set-draft-bool" data-field="coopWon" data-val="false"
              class="btn-tap log-opt-pill ${!draft.coopWon ? 'is-active' : ''}" style="--opt-col:#D04E36;">
              ✕ Derrota
            </button>
          </div>
          ${showLevels ? `
            <div class="inline-flex items-center gap-1 bg-canvas dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 rounded-lg p-0.5 shrink-0">
              <button type="button" data-action="step-coop-level" data-delta="-1" class="btn-tap w-6 h-6 rounded-md font-bold text-xs">−</button>
              <span class="font-mono-num px-1.5 text-[11px] font-bold">Nv.${draft.coopLevel}</span>
              <button type="button" data-action="step-coop-level" data-delta="1" class="btn-tap w-6 h-6 rounded-md font-bold text-xs">+</button>
            </div>
          ` : ''}
        </div>
      </div>
    `);
  } else if (Array.isArray(game.playModes) && game.playModes.length > 0) {
    const pmHtml = renderPlayModeInlineHtml(game);
    if (pmHtml) rows.push(pmHtml);
  }

  const winHtml = renderWinModeInlineHtml(game);
  if (winHtml) rows.push(winHtml);

  if (rows.length === 0) return '';
  return `<div class="log-extras-strip">${rows.join('')}</div>`;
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
  const container = document.getElementById('view-log');
  const prevCarouselEl = document.getElementById('log-game-carousel');
  const prevCarouselScrollLeft = prevCarouselEl ? prevCarouselEl.scrollLeft : 0;
  const game = getGameById(draft.gameId);
  syncAutoWinners();

  const activeShelfProf = getActiveShelfProfile();
  const favCount = games.filter((g) => isGameFavoriteFor(g, activeShelfProf.key)).length;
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

  const playerRowsHtml = draft.players.map((pl, idx) => {
    const hasFilledName = Boolean((pl.name || '').trim());
    const plAccentCol = hasFilledName ? getPlayerColor(pl.name) : '';
    const isWinRow = Boolean(pl.winner && !isCoop);
    return `
      <div class="log-ledger-row ${isWinRow ? 'is-winner' : ''} ${hasFilledName ? 'has-player' : ''}"
        data-ledger-row="${idx}" style="${hasFilledName ? `--pl-accent:${plAccentCol};` : ''}">
        <div class="flex items-center gap-2">
          ${!isCoop ? `
            <button type="button" data-action="toggle-player-winner" data-idx="${idx}"
              title="Marcar como ganador"
              class="btn-tap log-win-toggle ${isWinRow ? 'is-winner' : ''}">
              ${gameIconSvg('crown', 'w-3.5 h-3.5')}
            </button>
          ` : `
            <span class="log-coop-idx font-mono-num">${idx + 1}</span>
          `}

          <input type="text" data-player-name="${idx}" value="${esc(pl.name)}" maxlength="24"
            placeholder="Jugador ${idx + 1}"
            class="log-name-input flex-1 min-w-0" />

          ${isPoints ? `
            <input type="number" inputmode="decimal" data-player-score="${idx}" value="${esc(pl.score)}"
              placeholder="0"
              class="log-score-input tabular-nums" aria-label="Puntos de Jugador ${idx + 1}" />
          ` : ''}

          ${draft.players.length > 1 ? `
            <button type="button" data-action="remove-draft-player" data-idx="${idx}"
              class="btn-tap w-7 h-8 rounded-lg flex items-center justify-center text-inkMuted/55 hover:text-coralBrand shrink-0" aria-label="Quitar jugador">
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          ` : ''}
        </div>

        ${showTfmCorp ? `
          <div class="mt-2 pl-10 space-y-1.5">
            <div class="flex items-center gap-1.5">
              <span class="font-mono-num text-[10px] font-semibold uppercase text-inkMuted dark:text-white/45 shrink-0">Corp</span>
              <button type="button" data-action="toggle-corp-picker" data-idx="${idx}"
                class="btn-tap flex-1 min-w-0 h-7 input-pro rounded-lg px-2 text-[11.5px] font-semibold flex items-center justify-between gap-1.5 ${pl.tag ? 'text-ink dark:text-white' : 'text-inkMuted dark:text-white/50'}">
                <span class="truncate">${pl.tag ? esc(pl.tag) : 'Elegir corporación'}</span>
                <svg class="w-3 h-3 shrink-0 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${uiState.openCorpPickerIdx === idx ? 'm18 15-6-6-6 6' : 'm6 9 6 6 6-6'}"/></svg>
              </button>
              ${pl.tag ? `
                <button type="button" data-action="pick-player-tag" data-idx="${idx}" data-val=""
                  class="btn-tap px-1.5 h-7 rounded-lg text-[10px] font-bold text-inkMuted hover:text-coralBrand">✕</button>
              ` : ''}
            </div>
            ${uiState.openCorpPickerIdx === idx ? `
              <div class="flex flex-wrap gap-1 pt-0.5">
                ${TFM_CORPS.map((c) => `
                  <button type="button" data-action="pick-player-tag" data-idx="${idx}" data-val="${esc(c)}"
                    class="btn-tap px-2 py-1 rounded-lg text-[10.5px] font-bold border ${
                      pl.tag === c
                        ? 'bg-[#C84B31] text-white border-[#C84B31]'
                        : 'bg-white dark:bg-surfaceDark text-ink dark:text-white/80 border-black/[0.08] dark:border-white/12'
                    }">${esc(c)}</button>
                `).join('')}
              </div>
            ` : ''}
          </div>
        ` : ''}
      </div>
    `;
  }).join('');

  const durationOpts = [15, 30, 45, 60, 90, 120];
  const elapsedMs = getTimerElapsedMs();
  const isTimerActive = matchTimer.running || elapsedMs > 0;
  const showTimerDrawer = Boolean(uiState.timerOpen || matchTimer.running);
  const showDurDrawer = Boolean(uiState.logDurOpen && !showTimerDrawer);
  const hasNotesText = Boolean((draft.notes || '').trim());
  const showNotesDrawer = Boolean(uiState.logNotesOpen || hasNotesText);
  const isToday = draft.date === todayISO();
  const isFavActiveGame = isGameFavoriteFor(game, activeShelfProf.key);

  const veladaBannerHtml = !draft.editingMatchId && activeVelada ? (() => {
    const vMatches = matchHistory.filter((m) => m.meta?.veladaId === activeVelada.id);
    const vMins = vMatches.reduce((s, m) => s + (Number(m.duration) || 0), 0);
    const vDur = formatSessionDuration(vMins);
    return `
      <div class="velada-live-banner">
        <div class="flex items-center justify-between gap-2 relative z-10">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-2 h-2 rounded-full bg-amber-300 animate-pulse shrink-0"></span>
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="font-mono-num text-[9.5px] font-bold uppercase tracking-wider text-amber-300 shrink-0">Velada</span>
                <span class="font-display text-xs font-bold text-white truncate">${esc(activeVelada.name)}</span>
              </div>
              <div class="text-[10.5px] text-white/65 truncate tabular-nums">
                ${vMatches.length > 0 ? `${vMatches.length}p${vDur ? ` · ${vDur}` : ''}` : 'Auto-agrupando partidas'}
              </div>
            </div>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" data-action="edit-velada" data-velada-id="${esc(activeVelada.id)}"
              class="btn-tap px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/18 border border-white/15 text-[10.5px] font-bold text-white">
              Editar
            </button>
            <button type="button" data-action="finish-velada"
              class="btn-tap px-2.5 py-1 rounded-lg bg-amber-400 text-[#142620] text-[10.5px] font-extrabold">
              Finalizar
            </button>
          </div>
        </div>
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

  const railSig = `${effectiveStripMode}|${favCount}|${games.length}|${Boolean(activeVelada)}|${Boolean(draft.editingMatchId)}|${visibleGames.map((g) => g.id).join(',')}`;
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
            <span class="font-mono-num text-[10px] opacity-65">${games.length}</span>
            <svg class="w-3 h-3 opacity-60 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </button>
        </div>

        <div class="log-quick-dock shrink-0">
          ${!activeVelada && !draft.editingMatchId ? `
            <button type="button" data-action="start-velada" class="btn-tap log-dock-btn" title="Iniciar Velada">
              <svg class="w-3.5 h-3.5 text-emeraldBrand dark:text-emerald-300 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
              <span>Velada</span>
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
            <div class="font-display text-[15px] font-bold text-ink dark:text-white leading-snug line-clamp-2">${esc(game.name)}</div>
            <div class="text-[11px] text-inkMuted dark:text-white/55 leading-tight truncate mt-0.5">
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
      <div class="log-sheet-section">
        <div class="flex items-center justify-between gap-2 mb-2">
          <span class="font-mono-num text-[10px] font-semibold uppercase tracking-[0.11em] text-inkMuted dark:text-white/50 whitespace-nowrap truncate">
            Marcador · ${draft.players.length}P${effScoring === 'winner_only' ? ' · 👑' : ''}
          </span>
          <div class="flex items-center gap-1.5">
            <button type="button" data-action="open-player-profiles"
              class="btn-tap text-[11px] font-bold text-inkMuted dark:text-white/60 hover:text-ink dark:hover:text-white px-1.5 py-0.5 rounded-md">
              Perfiles
            </button>
            <button type="button" data-action="add-draft-player"
              class="btn-tap px-2 py-0.5 rounded-lg bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 text-[11px] font-extrabold">
              + Jugador
            </button>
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
      const val = Math.max(1, Math.min(600, Number(e.target.value) || 0));
      if (val > 0) {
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
  } else if (game.extraType === 'themind') {
    parts.push(`${draft.coopWon ? 'Superado' : 'Derrota'} · Nivel ${draft.coopLevel}`);
    meta.coopWon = draft.coopWon;
    meta.level = draft.coopLevel;
  } else if (getEffectiveScoringType(game) === 'coop') {
    if (playMode) parts.push(playMode);
    else parts.push(draft.coopWon ? 'Superado' : 'Derrota');
    meta.coopWon = draft.coopWon;
  } else if (playMode) {
    parts.push(playMode);
  }

  if (winType) {
    meta.winType = winType;
    const prefix = (game.winModeLabel || '').toLowerCase().includes('objetivo') ? 'Objetivo' : 'Victoria';
    parts.push(`${prefix}: ${winType}`);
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
      meta.veladaName = draft.veladaName || 'Velada';
    }
  } else if (activeVelada && activeVelada.id) {
    meta.veladaId = activeVelada.id;
    meta.veladaName = activeVelada.name;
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
      tag: (p.tag || '').trim(),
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
    const firstWinnerIdx = cleanedPlayers.findIndex((p) => p.winner);
    if (firstWinnerIdx < 0) {
      showToast('Toca la corona del jugador ganador', 'neutral');
      return;
    }
    cleanedPlayers.forEach((p, idx) => {
      p.winner = idx === firstWinnerIdx;
      p.rank = idx === firstWinnerIdx ? 1 : 2;
    });
    cleanedPlayers.sort((a, b) => (b.winner ? 1 : 0) - (a.winner ? 1 : 0));
  } else {
    // Cooperativo o Solitario supervivencia
    cleanedPlayers.forEach((p) => {
      p.winner = draft.coopWon;
      p.rank = draft.coopWon ? 1 : 2;
    });
  }

  const { label: extraLabel, meta } = buildMatchExtra(game);
  const winners = cleanedPlayers.filter((p) => p.winner);
  let winnerLabel = '';
  if (effScoring === 'coop') {
    if (game.extraType === 'themind') {
      winnerLabel = draft.coopWon ? `¡Victoria! (Nv. ${draft.coopLevel})` : `Derrota en Nv. ${draft.coopLevel}`;
    } else {
      const pm = getEffectivePlayMode(game);
      winnerLabel = draft.coopWon
        ? (pm ? `¡Superado! (${pm})` : '¡Superado!')
        : (pm ? `Derrota (${pm})` : 'Derrota');
    }
  } else if (cleanedPlayers.length === 1) {
    winnerLabel = `${cleanedPlayers[0].name} (Solitario)`;
  } else if (winners.length > 1) {
    winnerLabel = `Empate: ${winners.map((w) => w.name).join(' y ')}`;
  } else if (winners.length === 1) {
    winnerLabel = winners[0].name;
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

  // Captura estado previo para el resumen de cierre (récords, Rango de Mesa e insignias)
  const prevMatchCountBeforeSave = matchHistory.length;
  const prevRankBeforeSave = !isEditing ? computeGamerRank(matchHistory).level : null;
  const prevBadgesSnap = !isEditing && prevMatchCountBeforeSave >= 2
    ? captureBadgesSnapshot(computeAllBadges(matchHistory, null), game.id)
    : null;
  const prevMasterySnap = !isEditing && effScoring !== 'coop' && typeof computeMasterySystem === 'function'
    ? (() => {
        const snap = {};
        const preM = computeMasterySystem(matchHistory, { includeTimeline: false });
        Object.values(preM.byKey || {}).forEach((pm) => {
          snap[pm.key] = {
            gradeId: pm.grade.id,
            gradeOrder: pm.grade.order,
            index: pm.index,
            evolvedTitle: pm.evolvedTitle,
            plays: pm.plays,
          };
        });
        return snap;
      })()
    : null;
  let prevGameBestScore = null;
  if (!isEditing && effScoring === 'points' && topScore !== null) {
    matchHistory.forEach((hm) => {
      if (hm.gameId !== game.id) return;
      (hm.players || []).forEach((hp) => {
        if (hp.score !== null && hp.score !== undefined && !isNaN(hp.score)) {
          const v = Number(hp.score);
          if (prevGameBestScore === null || (game.lowestWins ? v < prevGameBestScore : v > prevGameBestScore)) {
            prevGameBestScore = v;
          }
        }
      });
    });
  }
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
      draft = createEmptyDraft(keepGameId);
      draft.players = keepNames.map((n) => ({ name: n, score: '', winner: false, tag: '' }));
      saveDraftLocal();
      renderSyncBadge();
      updateNavBadge();
      if (isEditing) {
        switchTab('history', { resetScroll: true });
      } else {
        renderLogTab();
        const recapData = buildPostMatchRecapData(record, {
          game,
          prevMatchCountBeforeSave,
          prevRankBeforeSave,
          prevGameBestScore,
          prevBadgesSnap,
          prevMasterySnap,
        });
        setTimeout(() => openPostMatchRecapModal(record, recapData), 180);
      }
    } else {
      renderLogTab();
    }
  }
}



// =========================================================================
// 9B. TARJETA DE CIERRE TRAS GUARDAR PARTIDA (v5.1)
// =========================================================================
function captureBadgesSnapshot(badgesData, targetGameId) {
  const map = {};
  if (!badgesData) return map;
  const addList = (list) => {
    (list || []).forEach((b) => {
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
  addList(badgesData.globalBadges);
  const gSec = (badgesData.gameSections || []).find((s) => s.game?.id === targetGameId);
  if (gSec) addList(gSec.badges);
  return map;
}

function buildPostMatchRecapData(record, { game, prevMatchCountBeforeSave, prevRankBeforeSave, prevGameBestScore, prevBadgesSnap, prevMasterySnap = null }) {
  const postRatings = computeRatingSystem(matchHistory, { includeTimeline: false, maxHistory: 0 });
  const matchEloMap = postRatings.byMatch[record.id] || {};
  const eloRows = (record.players || []).map((pl) => {
    const key = normName(pl.name);
    const rInfo = matchEloMap[key] || null;
    const st = postRatings.byKey[key] || null;
    const rankTr = rInfo ? getRankTransitionInfo(rInfo.rankBefore, rInfo.rankAfter) : null;
    return {
      name: pl.name,
      key,
      score: pl.score,
      winner: Boolean(pl.winner),
      rank: pl.rank,
      tag: pl.tag || '',
      rInfo,
      rankTr,
      currentStreak: st ? st.currentStreak : 0,
    };
  });

  const milestones = [];
  let hasMajorCelebration = false;

  // 1) Cambios de liderato y subidas de puesto
  const newLeaders = eloRows.filter((r) => r.rankTr && r.rankTr.becameLeader);
  const climbers = eloRows.filter((r) => r.rankTr && r.rankTr.promoted && !r.rankTr.becameLeader);
  if (newLeaders.length > 0) {
    newLeaders.forEach((r) => {
      milestones.push({
        tone: 'gold',
        icon: 'crown',
        title: `${r.name} toma el liderato (#1)`,
        detail: `Sube del puesto #${r.rankTr.prev} al #1 del Ranking global`,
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

  // 2) Récord histórico del juego (o 4 Sirenas en Sea Salt & Paper)
  if (isFourMermaidsMatch(record)) {
    milestones.push({
      tone: 'gold',
      icon: 'star',
      title: 'Victoria especial · 4 Sirenas',
      detail: `${record.winnerLabel} logra la jugada legendaria`,
    });
    hasMajorCelebration = true;
  } else if (record.scoringType === 'points' && prevGameBestScore !== null && record.topScore !== null) {
    const beatRecord = game.lowestWins
      ? record.topScore < prevGameBestScore
      : record.topScore > prevGameBestScore;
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

  // 3) Insignias arrebatadas o recién conquistadas en la Sala de Trofeos
  if (prevBadgesSnap && prevMatchCountBeforeSave >= 2) {
    const postBadgesSnap = captureBadgesSnapshot(computeAllBadges(matchHistory, null), game.id);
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
      } else if (prevHolders.length > 0) {
        badgeDiffs.push({
          prio: 2,
          tone: 'violet',
          icon: 'medal',
          title: `Insignia igualada: ${nb.title}`,
          detail: `${gainedTxt} comparte el título (${nb.metric})`,
          major: false,
        });
      } else {
        badgeDiffs.push({
          prio: 3,
          tone: 'violet',
          icon: 'medal',
          title: `Nueva insignia: ${nb.title}`,
          detail: `Conquistada por ${gainedTxt} (${nb.metric})`,
          major: false,
        });
      }
    });

    badgeDiffs.sort((a, b) => a.prio - b.prio);
    badgeDiffs.slice(0, 3).forEach((bd) => {
      milestones.push({ tone: bd.tone, icon: bd.icon, title: bd.title, detail: bd.detail });
      if (bd.major) hasMajorCelebration = true;
    });
  }

  // 4) Racha activa destacada del ganador (>= 3 seguidas)
  const hotWinner = eloRows.find((r) => r.winner && r.currentStreak >= 3);
  if (hotWinner) {
    milestones.push({
      tone: 'ruby',
      icon: 'flame',
      title: `En racha: ${hotWinner.name} lleva ${hotWinner.currentStreak} seguidas`,
      detail: 'Victorias consecutivas en partidas valoradas',
    });
  }

  // 5) Subida de Rango de Mesa
  const postRank = prevRankBeforeSave !== null ? computeGamerRank(matchHistory) : null;
  if (postRank && postRank.level > prevRankBeforeSave) {
    milestones.push({
      tone: 'emerald',
      icon: 'rank',
      title: `¡Nuevo rango desbloqueado! Nv. ${postRank.level} · ${postRank.title}`,
      detail: `${postRank.totalPlays} partidas acumuladas · ${postRank.tagline}`,
    });
    hasMajorCelebration = true;
  }

  // Detección de ascenso de letra (C–SS) y evolución de título en Maestría
  const masteryPromotions = [];
  if (prevMasterySnap && record.scoringType !== 'coop' && typeof computeMasterySystem === 'function') {
    const postM = computeMasterySystem(matchHistory, { includeTimeline: false });
    (record.players || []).forEach((pl) => {
      const k = normName(pl.name);
      const prev = prevMasterySnap[k];
      const post = postM.byKey[k];
      if (!prev || !post || prev.plays < 1) return;
      if (post.grade.order > prev.gradeOrder) {
        masteryPromotions.push({
          name: pl.name,
          key: k,
          prevGradeId: prev.gradeId,
          newGrade: post.grade,
          evolvedTitle: post.evolvedTitle,
          prevIndex: prev.index,
          newIndex: post.index,
        });
        hasMajorCelebration = true;
      } else if (post.grade.order === prev.gradeOrder && prev.plays >= 3 && post.evolvedTitle !== prev.evolvedTitle) {
        milestones.push({
          tone: 'violet',
          icon: 'star',
          title: `Estilo evolucionado · ${pl.name}`,
          detail: `Ahora es ${post.evolvedTitle} (${post.grade.id} · ${post.index}/100)`,
        });
      }
    });
  }

  return {
    game,
    eloRows,
    hasElo: eloRows.some((r) => Boolean(r.rInfo)),
    masteryPromotions,
    milestones,
    hasMajorCelebration,
  };
}

function animatePostMatchRecapNumbers() {
  const bodyEl = document.getElementById('modal-body');
  if (!bodyEl) return;

  // 1) Contador fluido de notas Elo (antes -> después en 440ms)
  const eloNodes = Array.from(bodyEl.querySelectorAll('[data-recap-elo-anim]'));
  const idxNodes = Array.from(bodyEl.querySelectorAll('[data-recap-idx-anim]'));
  if (eloNodes.length === 0 && idxNodes.length === 0) return;

  const startTs = performance.now();
  const dur = 480;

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

function openPostMatchRecapModal(record, recap) {
  const g = recap.game || getGameById(record.gameId);
  const isCoop = record.scoringType === 'coop';
  const hasPromos = Array.isArray(recap.masteryPromotions) && recap.masteryPromotions.length > 0;

  const milestoneIconHtml = (kind, tone) => {
    const toneStyle = {
      gold: 'background:rgba(245,158,11,0.18); color:#B45309;',
      emerald: 'background:rgba(34,117,84,0.16); color:#1B6346;',
      violet: 'background:rgba(124,58,237,0.15); color:#6D28D9;',
      ruby: 'background:rgba(225,29,72,0.15); color:#BE123C;',
    }[tone] || 'background:rgba(245,158,11,0.18); color:#B45309;';

    const svgMap = {
      crown: gameIconSvg('crown', 'w-4 h-4'),
      flame: flameIconSvg('w-4 h-4'),
      up: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>`,
      star: `<span class="star-glyph text-[15px] leading-none">★</span>`,
      medal: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`,
      rank: `<span class="font-display text-[11px] font-extrabold">NV</span>`,
    };
    return `<span class="recap-ms-icon" style="${toneStyle}">${svgMap[kind] || svgMap.star}</span>`;
  };

  const eloSectionHtml = recap.hasElo ? `
    <div class="space-y-2">
      <div class="flex items-center justify-between px-0.5">
        <span class="font-mono-num text-[10px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Impacto en el Ranking</span>
        <span class="font-mono-num text-[10px] font-semibold text-inkMuted dark:text-white/45">Escala 0.0 – 10.0</span>
      </div>
      <div class="space-y-1.5">
        ${recap.eloRows.map((row, idx) => {
          const r = row.rInfo;
          const dCls = r ? (r.delta > 0 ? 'is-pos' : r.delta < 0 ? 'is-neg' : 'is-flat') : 'is-flat';
          const dTxt = r ? formatRatingDelta(r.delta, r.hitCap) : '—';
          const rankBadge = r ? renderRankChangeBadgeHtml(r.rankBefore, r.rankAfter) : '';
          return `
            <div class="recap-elo-row recap-stagger-in ${row.winner ? 'is-winner' : ''}" style="animation-delay:${70 + idx * 55}ms;">
              <div class="flex items-center gap-2.5 min-w-0">
                ${renderPlayerAvatarHtml(row.name, 'w-8 h-8 text-[10.5px]')}
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5 min-w-0">
                    ${row.winner ? `<span class="text-goldBrand shrink-0">${gameIconSvg('crown', 'w-3.5 h-3.5')}</span>` : ''}
                    <span class="text-xs sm:text-sm font-extrabold text-ink dark:text-white truncate">${esc(row.name)}</span>
                    ${row.score !== null && row.score !== undefined ? `<span class="font-mono-num text-[11px] font-extrabold text-emeraldBrand dark:text-emerald-400 tabular-nums shrink-0">${row.score} pts</span>` : ''}
                  </div>
                  ${r ? `
                    <div class="font-mono-num text-[10.5px] font-semibold text-inkMuted dark:text-white/55 tabular-nums mt-0.5">
                      ${formatRatingNote(r.before)} → <strong class="text-ink dark:text-white" data-recap-elo-anim="1" data-from-pts="${r.before}" data-to-pts="${r.after}">${formatRatingNote(r.before)}</strong>
                      ${r.rankAfter ? ` · #${r.rankAfter}` : ''}
                    </div>
                  ` : ''}
                </div>
              </div>
              <div class="flex flex-col items-end shrink-0">
                <span class="rating-delta-chip is-lg recap-delta-pop ${dCls}">${esc(dTxt)}</span>
                ${rankBadge}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  ` : (record.players.length > 0 ? `
    <div class="flex flex-wrap gap-1.5 justify-center">
      ${record.players.map((pl) => `
        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold bg-canvas dark:bg-surfaceDarkAlt border border-black/[0.07] dark:border-white/10 text-ink dark:text-white">
          ${renderPlayerAvatarHtml(pl.name, 'w-5 h-5 text-[8.5px]')}
          <span>${esc(pl.name)}</span>
          ${pl.score !== null && pl.score !== undefined ? `<strong class="font-mono-num text-emeraldBrand dark:text-emerald-400 tabular-nums">${pl.score}</strong>` : ''}
        </span>
      `).join('')}
    </div>
  ` : '');

  const milestonesHtml = recap.milestones.length > 0 ? `
    <div class="space-y-2">
      <div class="px-0.5 font-mono-num text-[10px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">
        Hitos de esta partida
      </div>
      <div class="space-y-1.5">
        ${recap.milestones.map((ms, idx) => `
          <div class="recap-milestone-row recap-stagger-in is-${ms.tone}" style="animation-delay:${160 + idx * 65}ms;">
            ${milestoneIconHtml(ms.icon, ms.tone)}
            <div class="min-w-0 flex-1">
              <div class="text-xs font-extrabold text-ink dark:text-white leading-snug">${esc(ms.title)}</div>
              <div class="text-[10.5px] font-medium text-inkMuted dark:text-white/60 leading-snug mt-0.5">${esc(ms.detail)}</div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  ` : '';

  const masteryPromosHtml = hasPromos ? `
    <div class="space-y-2.5">
      ${recap.masteryPromotions.map((mp, idx) => `
        <div class="recap-mastery-promo is-cinematic ${mp.newGrade.cls}"
          style="--mg-col:${mp.newGrade.color}; --mg-aura:${mp.newGrade.aura}; animation-delay:${idx * 90}ms;">
          <div class="mastery-top-rail" style="background:${mp.newGrade.rail};" aria-hidden="true"></div>
          <div class="recap-promo-sheen" aria-hidden="true"></div>
          <div class="flex items-center justify-between gap-2.5 relative z-10">
            <div class="min-w-0">
              <div class="inline-flex items-center gap-1.5 font-mono-num text-[9.5px] font-extrabold uppercase tracking-[0.14em]" style="color:${mp.newGrade.colorLight};">
                <span class="star-glyph text-[10.5px]">★</span>
                <span>Ascenso de Maestría</span>
              </div>
              <div class="font-display text-sm sm:text-base font-extrabold text-white truncate mt-0.5">
                ${esc(mp.name)} sube a Rango ${esc(mp.newGrade.id)}
              </div>
              <div class="text-[11px] font-semibold text-white/78 truncate mt-0.5 tabular-nums">
                <strong style="color:${mp.newGrade.colorLight};">${esc(mp.evolvedTitle)}</strong> · <span class="font-mono-num" data-recap-idx-anim="1" data-from-idx="${mp.prevIndex}" data-to-idx="${mp.newIndex}">${mp.prevIndex}</span><span class="opacity-65">/100</span>
              </div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <div class="recap-crest-old">
                ${renderMasteryCrestSvg(mp.prevGradeId, `rpPrev_${mp.key}`, 'w-9 h-9 opacity-65')}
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

  const bodyHtml = `
    <div class="space-y-4">
      <!-- Portada con color del juego + ganador -->
      <div class="recap-hero recap-hero-enter cover-sheen" style="background: linear-gradient(132deg, ${g.color}, ${g.color2 || g.color});">
        <div class="cover-watermark">${gameIconSvg(g.icon, 'w-24 h-24')}</div>
        <div class="flex items-center justify-between gap-2.5 relative z-10">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-11 h-11 rounded-2xl bg-white/18 border border-white/25 flex items-center justify-center shrink-0">
              ${gameIconSvg(g.icon, 'w-6 h-6')}
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <div class="font-display text-base font-extrabold leading-tight truncate">${esc(record.gameName)}</div>
                ${record.meta?.veladaName ? `<span class="px-2 py-0.5 rounded-full bg-black/28 border border-amber-300/35 text-[9.5px] font-extrabold text-amber-200 truncate max-w-[160px]">🌙 ${esc(record.meta.veladaName)}</span>` : ''}
              </div>
              <div class="font-mono-num text-[10.5px] text-white/80 mt-0.5 truncate tabular-nums">
                ${esc(formatDisplayDate(record.date, record.createdAtMs))}${record.duration ? ` · ${record.duration}m` : ''}${record.extraLabel ? ` · ${esc(record.extraLabel)}` : ''}
              </div>
            </div>
          </div>
        </div>

        <div class="recap-winner-box relative z-10">
          <div class="min-w-0">
            <div class="font-mono-num text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-amber-300">
              ${isCoop ? 'Resultado del equipo' : 'Campeón en mesa'}
            </div>
            <div class="font-display text-base sm:text-lg font-extrabold text-white truncate mt-0.5">
              ${esc(record.winnerLabel || '—')}
            </div>
          </div>
          ${record.topScore !== null && record.topScore !== undefined ? `
            <div class="px-2.5 py-1 rounded-xl bg-amber-400/20 border border-amber-300/35 font-display text-lg font-extrabold text-amber-200 tabular-nums shrink-0">
              ${record.topScore} <span class="text-[10px] font-bold opacity-85">pts</span>
            </div>
          ` : ''}
        </div>
      </div>

      ${masteryPromosHtml}
      ${eloSectionHtml}
      ${milestonesHtml}
    </div>
  `;

  openModal({
    title: 'Partida registrada',
    subtitle: syncState.connected ? 'Sincronizada con Google Sheets ✓' : 'Guardada en este dispositivo ✓',
    bodyHtml,
    actions: [
      {
        label: 'Compartir PNG',
        className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/15 text-ink dark:text-white',
        keepOpen: true,
        onClick: () => {
          pushCurrentModalToStack(() => openPostMatchRecapModal(record, recap));
          ensureShareAndRun('openShareMatchPngModal', record.id);
        },
      },
      {
        label: 'Listo',
        className: 'btn-tap px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
      },
    ],
  });

  requestAnimationFrame(() => animatePostMatchRecapNumbers());

  if (hasPromos) {
    try { if (navigator.vibrate) navigator.vibrate([14, 55, 24]); } catch (e) {}
    setTimeout(() => launchCelebrationSparkles(), 140);
  } else if (recap.hasMajorCelebration) {
    try { if (navigator.vibrate) navigator.vibrate(14); } catch (e) {}
    setTimeout(() => launchCelebrationSparkles(), 140);
  }
}

function openHarmoniesBreakdownModal(matchId) {
  const m = matchHistory.find((x) => x.id === matchId);
  const breakdown = m?.meta?.breakdown;
  if (!Array.isArray(breakdown) || breakdown.length === 0) return;
  const g = getGameById(m.gameId);

  const bodyHtml = `
    <div class="space-y-3">
      ${breakdown.map((b) => {
        const hasGenericItems = Array.isArray(b.items) && b.items.length > 0;
        const cells = hasGenericItems
          ? b.items
          : [
              { l: 'Árboles', v: b.arboles ?? 0 },
              { l: 'Montañas', v: b.montanas ?? 0 },
              { l: 'Campos', v: b.campos ?? 0 },
              { l: 'Edificios', v: b.edificios ?? 0 },
              { l: 'Agua', v: b.agua ?? 0 },
              { l: 'Animales', v: b.animales ?? 0 },
            ];
        return `
          <div class="p-3.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="flex items-center gap-2 min-w-0">
                ${renderPlayerAvatarHtml(b.jugador, 'w-6 h-6 text-[10px]')}
                <span class="font-display text-sm font-extrabold text-ink dark:text-white truncate">${esc(b.jugador)}</span>
              </span>
              <span class="px-2.5 py-0.5 rounded-lg text-xs font-extrabold tabular-nums" style="background:${g.color}1C; color:${g.color};">${b.total} pts</span>
            </div>
            <div class="grid grid-cols-3 gap-1.5 text-[11px] tabular-nums">
              ${cells.map((it) => `<div class="px-2 py-1 rounded-lg bg-canvas dark:bg-surfaceDark">${esc(it.l)}: <strong>${it.v}</strong></div>`).join('')}
            </div>
            ${b.tieNote ? `<div class="text-[11px] text-inkMuted dark:text-white/60 pt-0.5">${esc(b.tieNote)}</div>` : ''}
            ${!hasGenericItems && (b.espiritu || b.cubos) ? `
              <div class="text-[11px] text-inkMuted dark:text-white/60 flex items-center gap-3 pt-0.5 tabular-nums">
                ${b.espiritu ? `<span>Espíritu: <strong class="text-ink dark:text-white">${b.espiritu}</strong></span>` : ''}
                ${b.cubos ? `<span>Cubos: <strong class="text-ink dark:text-white">${b.cubos}</strong></span>` : ''}
              </div>
            ` : ''}
          </div>
        `;
      }).join('')}
    </div>
  `;

  openModal({
    title: `Desglose · ${m.gameName}`,
    subtitle: `${formatDisplayDate(m.date, m.createdAtMs)}${m.extraLabel ? ` · ${m.extraLabel}` : ''}`,
    bodyHtml,
    actions: [{ label: 'Cerrar' }],
  });
}


