// Ludoteca v6.0 — Módulo Registrar Partida (Dock de Cristal, Calculadora Integrada, Última Mesa y Avatares Rápidos)
// =========================================================================
// 9. TAB 1: REGISTRAR PARTIDA (FLUJO ULTRARRÁPIDO + DETALLES POR JUEGO)
// =========================================================================
function syncAutoWinners() {
  const g = getGameById(draft.gameId);
  if (getEffectiveScoringType(g) !== 'points' || draft.manualWinnerOverride) return;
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

function renderPlayModeButtonsHtml(game) {
  if (!Array.isArray(game.playModes) || game.playModes.length === 0) return '';
  const activeMode = getEffectivePlayMode(game);
  return `
    <div class="space-y-1.5">
      <div class="text-[11px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/55">Modo de partida</div>
      <div class="grid gap-1.5" style="grid-template-columns: repeat(${Math.min(3, game.playModes.length)}, minmax(0, 1fr));">
        ${game.playModes.map((pm) => {
          const active = activeMode === pm;
          return `
            <button type="button" data-action="set-play-mode" data-val="${esc(pm)}"
              class="btn-tap py-2 px-2.5 rounded-xl text-xs font-bold border text-center truncate ${
                active
                  ? 'text-white border-transparent shadow-xs'
                  : 'bg-white dark:bg-surfaceDark text-ink dark:text-white/80 border-[#DFD8CB] dark:border-white/15'
              }"
              style="${active ? `background:${game.color};` : ''}">
              ${esc(pm)}
            </button>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function renderWinModeBlockHtml(game) {
  if (!Array.isArray(game.winModes) || game.winModes.length === 0) return '';
  const activeWm = getEffectiveWinMode(game);
  const isCustom = activeWm === '__custom__';
  const heading = game.winModeLabel || 'Forma de victoria';

  return `
    <div class="log-extras-box space-y-2.5">
      <div class="text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">${esc(heading)}</div>
      <div class="flex flex-wrap gap-1.5">
        ${game.winModes.map((opt) => {
          const active = activeWm === opt;
          return `
            <button type="button" data-action="set-win-mode" data-val="${esc(opt)}"
              class="btn-tap px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                active
                  ? 'text-white border-transparent shadow-sm'
                  : 'bg-white dark:bg-surfaceDark text-ink dark:text-white/80 border-black/[0.08] dark:border-white/14'
              }"
              style="${active ? `background:linear-gradient(135deg, ${game.color}, ${game.color2 || game.color});` : ''}">
              ${esc(opt)}
            </button>
          `;
        }).join('')}
        ${game.allowCustomWinMode ? `
          <button type="button" data-action="set-win-mode" data-val="__custom__"
            class="btn-tap px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
              isCustom
                ? 'text-white border-transparent shadow-xs'
                : 'bg-white dark:bg-surfaceDark text-inkMuted dark:text-white/65 border-dashed border-[#CFC7B8] dark:border-white/20'
            }"
            style="${isCustom ? `background:${game.color};` : ''}">
            + Otra
          </button>
        ` : ''}
      </div>
      ${isCustom ? `
        <input id="draft-custom-win-mode" type="text" maxlength="36" value="${esc(draft.customWinMode || '')}"
          placeholder="Ej. 50 puntos, 6 órganos, 4 sets..."
          class="w-full h-9 bg-white dark:bg-surfaceDark border border-emeraldBrand/50 rounded-xl px-3 text-xs font-semibold text-ink dark:text-white outline-none" />
      ` : ''}
    </div>
  `;
}

function renderGameExtrasHtml(game) {
  const blocks = [];

  // 1) Bloque específico de Harmonies (Cara A/B, Espíritu y Modo Solitario/Multijugador)
  if (game.extraType === 'harmonies') {
    blocks.push(`
      <div class="p-3.5 rounded-2xl bg-canvas/80 dark:bg-surfaceDarkAlt border border-[#EAE3D7] dark:border-white/10 space-y-3">
        ${renderPlayModeButtonsHtml(game)}
        <div class="space-y-2">
          <div class="text-[11px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/55">Tablero y expansión</div>
          <div class="flex flex-wrap items-center gap-1.5">
            <button type="button" data-action="set-draft-field" data-field="harmoniesSide" data-val="A"
              class="btn-tap px-3 py-1.5 rounded-xl text-xs font-bold border ${draft.harmoniesSide === 'A' ? 'bg-[#2B7A9B] text-white border-[#2B7A9B]' : 'bg-white dark:bg-surfaceDark text-ink dark:text-white/80 border-[#DFD8CB] dark:border-white/15'}">
              Cara A · Río
            </button>
            <button type="button" data-action="set-draft-field" data-field="harmoniesSide" data-val="B"
              class="btn-tap px-3 py-1.5 rounded-xl text-xs font-bold border ${draft.harmoniesSide === 'B' ? 'bg-[#D9911E] text-white border-[#D9911E]' : 'bg-white dark:bg-surfaceDark text-ink dark:text-white/80 border-[#DFD8CB] dark:border-white/15'}">
              Cara B · Islas
            </button>
            <button type="button" data-action="toggle-draft-bool" data-field="harmoniesSpirit"
              class="btn-tap px-3 py-1.5 rounded-xl text-xs font-bold border ${draft.harmoniesSpirit ? 'bg-[#6D5A99] text-white border-[#6D5A99]' : 'bg-white dark:bg-surfaceDark text-ink dark:text-white/80 border-[#DFD8CB] dark:border-white/15'}">
              ${draft.harmoniesSpirit ? '✓ Con Espíritu' : '+ Espíritu'}
            </button>
          </div>
        </div>
      </div>
    `);
  } else if (game.extraType === 'tfm') {
    const maps = ['Tharsis', 'Hellas', 'Elysium'];
    blocks.push(`
      <div class="p-3.5 rounded-2xl bg-canvas/80 dark:bg-surfaceDarkAlt border border-[#EAE3D7] dark:border-white/10 space-y-3">
        ${renderPlayModeButtonsHtml(game)}
        <div class="flex items-center justify-between gap-2 pt-0.5">
          <span class="text-[11px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/55">Mapa y Generaciones</span>
          <div class="inline-flex items-center gap-1.5 bg-white dark:bg-surfaceDark border border-[#DFD8CB] dark:border-white/15 rounded-xl p-0.5">
            <button type="button" data-action="step-tfm-gen" data-delta="-1" class="btn-tap w-7 h-7 rounded-lg font-bold text-sm">−</button>
            <span class="px-2 text-xs font-extrabold tabular-nums">Gen ${draft.tfmGenerations}</span>
            <button type="button" data-action="step-tfm-gen" data-delta="1" class="btn-tap w-7 h-7 rounded-lg font-bold text-sm">+</button>
          </div>
        </div>
        <div class="grid grid-cols-3 gap-1.5">
          ${maps.map((m) => `
            <button type="button" data-action="set-draft-field" data-field="tfmMap" data-val="${m}"
              class="btn-tap py-1.5 px-2 rounded-xl text-xs font-bold border ${draft.tfmMap === m ? 'bg-[#C84B31] text-white border-[#C84B31]' : 'bg-white dark:bg-surfaceDark text-ink dark:text-white/80 border-[#DFD8CB] dark:border-white/15'}">
              ${m}
            </button>
          `).join('')}
        </div>
      </div>
    `);
  } else if (game.extraType === 'themind' || getEffectiveScoringType(game) === 'coop') {
    const showLevels = game.extraType === 'themind';
    blocks.push(`
      <div class="p-3.5 rounded-2xl bg-canvas/80 dark:bg-surfaceDarkAlt border border-[#EAE3D7] dark:border-white/10 space-y-3">
        ${renderPlayModeButtonsHtml(game)}
        <div class="space-y-2">
          <div class="text-[11px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/55">Resultado</div>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" data-action="set-draft-bool" data-field="coopWon" data-val="true"
              class="btn-tap py-2.5 rounded-xl text-xs font-extrabold border ${draft.coopWon ? 'bg-emeraldBrand text-white border-emeraldBrand shadow-xs' : 'bg-white dark:bg-surfaceDark text-ink dark:text-white/75 border-[#DFD8CB] dark:border-white/15'}">
              ✓ ¡Superado!
            </button>
            <button type="button" data-action="set-draft-bool" data-field="coopWon" data-val="false"
              class="btn-tap py-2.5 rounded-xl text-xs font-extrabold border ${!draft.coopWon ? 'bg-coralBrand text-white border-coralBrand shadow-xs' : 'bg-white dark:bg-surfaceDark text-ink dark:text-white/75 border-[#DFD8CB] dark:border-white/15'}">
              ✕ Derrota
            </button>
          </div>
        </div>
        ${showLevels ? `
          <div class="flex items-center justify-between gap-2 pt-1">
            <span class="text-xs font-bold text-ink dark:text-white/85">Nivel alcanzado</span>
            <div class="inline-flex items-center gap-1.5 bg-white dark:bg-surfaceDark border border-[#DFD8CB] dark:border-white/15 rounded-xl p-0.5">
              <button type="button" data-action="step-coop-level" data-delta="-1" class="btn-tap w-9 h-9 rounded-lg font-bold text-base">−</button>
              <span class="w-10 text-center text-sm font-extrabold tabular-nums">Nv. ${draft.coopLevel}</span>
              <button type="button" data-action="step-coop-level" data-delta="1" class="btn-tap w-9 h-9 rounded-lg font-bold text-base">+</button>
            </div>
          </div>
        ` : ''}
      </div>
    `);
  } else if (Array.isArray(game.playModes) && game.playModes.length > 0) {
    blocks.push(`
      <div class="p-3.5 rounded-2xl bg-canvas/80 dark:bg-surfaceDarkAlt border border-[#EAE3D7] dark:border-white/10">
        ${renderPlayModeButtonsHtml(game)}
      </div>
    `);
  }

  // 2) Bloque unificado de Formas de Victoria / Objetivo (Sea Salt & Paper, Virus!, Monopoly Deal, Jaipur, Splendor Duel/Marvel, LOTR, Trío, Sleeping Queens, etc.)
  const winBlock = renderWinModeBlockHtml(game);
  if (winBlock) blocks.push(winBlock);

  return blocks.join('');
}

function getLastTablePlayersForGame(gameId) {
  const byGame = matchHistory.find((m) => m.gameId === gameId && Array.isArray(m.players) && m.players.length > 0);
  const src = byGame || matchHistory.find((m) => Array.isArray(m.players) && m.players.length > 0);
  if (!src) return { names: [], fromSameGame: false };
  const names = [...new Set(src.players.map((p) => String(p.name || '').trim()).filter(Boolean))];
  return { names, fromSameGame: Boolean(byGame) };
}

function renderLogTab() {
  const container = document.getElementById('view-log');
  const game = getGameById(draft.gameId);
  syncAutoWinners();

  // Conteo rápido y recencia real por fecha/hora de última partida
  const playCountsByGame = {};
  const lastPlayedStamp = {};
  matchHistory.forEach((m) => {
    playCountsByGame[m.gameId] = (playCountsByGame[m.gameId] || 0) + 1;
    const stamp = `${String(m.date || '').slice(0, 10)}|${String(Number(m.createdAtMs) || 0).padStart(15, '0')}`;
    if (!lastPlayedStamp[m.gameId] || stamp > lastPlayedStamp[m.gameId]) {
      lastPlayedStamp[m.gameId] = stamp;
    }
  });

  const activeShelfProf = getActiveShelfProfile();
  const favCount = games.filter((g) => isGameFavoriteFor(g, activeShelfProf.key)).length;
  if (uiState.logGameMode === 'favorites' && favCount === 0) {
    uiState.logGameMode = 'recent';
  }

  const logSearchTerm = (uiState.logGameSearch || '').trim().toLowerCase();
  let visibleGames = games.filter((g) => {
    if (logSearchTerm) {
      return g.name.toLowerCase().includes(logSearchTerm) || (g.tagline || '').toLowerCase().includes(logSearchTerm);
    }
    if (uiState.logGameMode === 'favorites') return isGameFavoriteFor(g, activeShelfProf.key);
    return true;
  });

  if (!logSearchTerm && uiState.logGameMode === 'recent') {
    visibleGames = [...visibleGames].sort((a, b) => {
      const sA = lastPlayedStamp[a.id] || '';
      const sB = lastPlayedStamp[b.id] || '';
      if (sA && sB) return sB.localeCompare(sA);
      if (sA) return -1;
      if (sB) return 1;
      return 0;
    });
  }

  const buildCarouselPillsHtml = () => visibleGames.length > 0 ? visibleGames.map((g) => {
    const active = g.id === game.id;
    const isFav = isGameFavoriteFor(g, activeShelfProf.key);
    const pCount = playCountsByGame[g.id] || 0;
    return `
      <button type="button" data-action="select-game" data-game-id="${esc(g.id)}" ${active ? 'data-active-game-pill="true"' : ''}
        class="btn-tap shrink-0 w-[110px] p-2.5 rounded-[20px] text-left transition-all flex flex-col justify-between gap-2.5 relative overflow-hidden ${
          active
            ? 'text-white cover-sheen carousel-pill-active'
            : `carousel-pill ${isFav ? 'is-fav' : ''} text-ink dark:text-white hover:border-black/15 dark:hover:border-white/20`
        }"
        style="${active
          ? `background: linear-gradient(145deg, ${g.color}, ${g.color2 || g.color}); --pill-accent: ${g.color};`
          : (isFav
              ? `background-image: linear-gradient(155deg, rgba(251, 191, 36, 0.12) 0%, rgba(251, 191, 36, 0.02) 48%, transparent 100%), radial-gradient(circle at 12% 10%, ${g.color}14 0%, transparent 62%);`
              : `background-image: radial-gradient(circle at 12% 10%, ${g.color}12 0%, transparent 62%);`)}"
      >
        ${active
          ? `<div class="cover-watermark">${gameIconSvg(g.icon, 'w-14 h-14')}</div>`
          : `<span class="carousel-pill-accent" style="background:${g.color};"></span>`}
        <div class="flex items-center justify-between gap-1 relative z-10">
          <div class="relative w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${active ? 'bg-white/20 border border-white/20 text-white' : ''}"
            style="${!active ? `background:${g.color}16; color:${g.color}; box-shadow: inset 0 0 0 1px ${g.color}24;` : ''}">
            ${gameIconSvg(g.icon, 'w-4 h-4')}
            ${isFav ? `<span class="fav-icon-pin ${active ? 'is-on-active' : ''}" title="Favorito (${esc(activeShelfProf.name)})" aria-label="Favorito">★</span>` : ''}
          </div>
          <div class="flex items-center gap-1 shrink-0">
            ${g.quickCalc ? `
              <span class="w-5 h-5 rounded-md inline-flex items-center justify-center ${active ? 'bg-white/20 text-white' : 'bg-emeraldBrand/10 text-emeraldBrand dark:text-emerald-300'}" title="Incluye marcador en vivo" aria-label="Marcador en vivo">
                <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="4" y="2.5" width="16" height="19" rx="2.5"/><line x1="8" y1="7" x2="16" y2="7"/><circle cx="8.5" cy="12" r="0.8" fill="currentColor"/><circle cx="12" cy="12" r="0.8" fill="currentColor"/><circle cx="15.5" cy="12" r="0.8" fill="currentColor"/><circle cx="8.5" cy="16.5" r="0.8" fill="currentColor"/><circle cx="12" cy="16.5" r="0.8" fill="currentColor"/><circle cx="15.5" cy="16.5" r="0.8" fill="currentColor"/>
                </svg>
              </span>
            ` : ''}
            ${pCount > 0 ? `
              <span class="text-[10px] font-extrabold tabular-nums px-1.5 py-0.5 rounded-md ${active ? 'bg-black/22 text-white' : 'bg-black/[0.045] dark:bg-white/[0.08] text-inkMuted dark:text-white/55'}">${pCount}</span>
            ` : ''}
          </div>
        </div>
        <div class="relative z-10 min-h-[2.4em] flex items-end">
          <div class="font-display text-[11.5px] font-extrabold leading-tight line-clamp-2">${esc(getCompactGameName(g))}</div>
        </div>
      </button>
    `;
  }).join('') : `
    <div class="w-full py-4 text-center text-xs text-inkMuted dark:text-white/55">
      ${uiState.logGameMode === 'favorites' && !logSearchTerm ? 'Toca la estrella de cualquier juego para fijarlo en favoritos' : `No hay juegos que coincidan con "${esc(uiState.logGameSearch)}"`}
    </div>
  `;
  const gamePills = buildCarouselPillsHtml();

  // Última mesa inteligente + Avatares rápidos compactos (ahorra espacio y acelera el registro)
  const currentNamesLower = draft.players.map((p) => p.name.trim().toLowerCase()).filter(Boolean);
  const lastTable = getLastTablePlayersForGame(game.id);
  const showLastTableBtn = lastTable.names.length > 0 && (
    lastTable.names.length !== currentNamesLower.length
    || lastTable.names.some((n) => !currentNamesLower.includes(n.toLowerCase()))
  );
  const availableChips = frequentPlayers.filter((n) => !currentNamesLower.includes(n.toLowerCase()));
  const quickPlayerChipsHtml = (showLastTableBtn || availableChips.length > 0) ? `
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
              ${renderPlayerAvatarHtml(name, 'w-7 h-7 text-[10px]')}
              <span class="log-avatar-plus" aria-hidden="true">+</span>
            </button>
          `).join('')}
        </div>
      ` : ''}
    </div>
  ` : '';

  const playerRowsHtml = draft.players.map((pl, idx) => {
    const effScoring = getEffectiveScoringType(game);
    const isPoints = effScoring === 'points';
    const isCoop = effScoring === 'coop';
    const showTfmCorp = game.extraType === 'tfm';

    const hasFilledName = Boolean((pl.name || '').trim());
    const plAccentCol = hasFilledName ? getPlayerColor(pl.name) : '';
    return `
      <div class="log-player-row ${pl.winner && !isCoop ? 'is-winner' : ''} ${hasFilledName ? 'has-player' : ''}"
        style="${hasFilledName ? `--pl-accent:${plAccentCol};` : ''}">
        <div class="flex items-center gap-2">
          ${!isCoop ? `
            <button type="button" data-action="toggle-player-winner" data-idx="${idx}"
              title="Marcar como ganador"
              class="btn-tap w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border transition-all ${
                pl.winner
                  ? 'bg-gradient-to-br from-amber-400 to-amber-600 text-white border-transparent shadow-sm'
                  : 'bg-white dark:bg-surfaceDark text-inkMuted/50 dark:text-white/30 border-black/[0.07] dark:border-white/10 hover:text-goldBrand'
              }">
              ${gameIconSvg('crown', 'w-4 h-4')}
            </button>
          ` : `
            <div class="w-9 h-9 rounded-xl bg-white dark:bg-surfaceDark border border-black/[0.07] dark:border-white/10 flex items-center justify-center text-xs font-extrabold text-inkMuted dark:text-white/60 shrink-0">
              ${idx + 1}
            </div>
          `}

          <input type="text" data-player-name="${idx}" value="${esc(pl.name)}" maxlength="24"
            placeholder="Jugador ${idx + 1}"
            class="flex-1 min-w-0 h-10 input-pro rounded-xl px-3 text-sm font-semibold text-ink dark:text-white outline-none" />

          ${isPoints ? `
            <input type="number" inputmode="decimal" data-player-score="${idx}" value="${esc(pl.score)}"
              placeholder="Pts"
              class="w-[74px] h-10 text-center input-pro rounded-xl text-sm font-extrabold tabular-nums text-ink dark:text-white outline-none" />
          ` : ''}

          ${draft.players.length > 1 ? `
            <button type="button" data-action="remove-draft-player" data-idx="${idx}"
              class="btn-tap w-8 h-10 rounded-xl flex items-center justify-center text-inkMuted/70 hover:text-coralBrand shrink-0" aria-label="Quitar jugador">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          ` : ''}
        </div>

        ${showTfmCorp ? `
          <div class="mt-2 pl-12 space-y-2">
            <div class="flex items-center gap-2">
              <span class="text-[11px] font-bold text-inkMuted dark:text-white/50 shrink-0">Corp:</span>
              <button type="button" data-action="toggle-corp-picker" data-idx="${idx}"
                class="btn-tap flex-1 min-w-0 h-8 input-pro rounded-lg px-2.5 text-xs font-semibold flex items-center justify-between gap-2 ${pl.tag ? 'text-ink dark:text-white' : 'text-inkMuted dark:text-white/55'}">
                <span class="truncate">${pl.tag ? esc(pl.tag) : 'Elegir corporación (opcional)'}</span>
                <svg class="w-3.5 h-3.5 shrink-0 opacity-75" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${uiState.openCorpPickerIdx === idx ? 'm18 15-6-6-6 6' : 'm6 9 6 6 6-6'}"/></svg>
              </button>
              ${pl.tag ? `
                <button type="button" data-action="pick-player-tag" data-idx="${idx}" data-val=""
                  class="btn-tap px-2 h-8 rounded-lg text-[10.5px] font-bold text-inkMuted hover:text-coralBrand">✕</button>
              ` : ''}
            </div>
            ${uiState.openCorpPickerIdx === idx ? `
              <div class="flex flex-wrap gap-1.5 pt-0.5 anim-in">
                ${TFM_CORPS.map((c) => `
                  <button type="button" data-action="pick-player-tag" data-idx="${idx}" data-val="${esc(c)}"
                    class="btn-tap px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                      pl.tag === c
                        ? 'bg-[#C84B31] text-white border-[#C84B31] shadow-2xs'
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

  container.innerHTML = `
    <!-- Carrusel de Juegos -->
    <div class="space-y-2 anim-in">
      <div class="flex items-center justify-between gap-2 px-0.5">
        <div class="flex items-center gap-2">
          <h2 class="font-display text-[11px] font-extrabold uppercase tracking-[0.12em] text-inkMuted dark:text-white/55">Elige el juego</h2>
          <span class="px-1.5 py-0.5 rounded-md bg-black/[0.045] dark:bg-white/[0.08] text-[10px] font-extrabold text-inkMuted dark:text-white/60 tabular-nums">${games.length}</span>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" data-action="toggle-log-search"
            class="btn-tap inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${uiState.logSearchOpen || uiState.logGameSearch ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent' : 'card-pro text-inkMuted dark:text-white/70'}">
            <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <span>Buscar</span>
          </button>
          <button type="button" data-action="open-add-game" class="btn-tap text-xs font-bold text-emeraldBrand dark:text-emerald-400 hover:underline">
            + Nuevo
          </button>
        </div>
      </div>
      <div class="log-filter-bar">
        <div class="log-filter-scroll no-scrollbar">
          <button type="button" data-action="set-log-game-mode" data-val="recent"
            class="btn-tap shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold border ${uiState.logGameMode === 'recent' ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent shadow-2xs' : 'pill-chip text-inkMuted dark:text-white/70'}">
            Recientes
          </button>
          ${favCount > 0 ? `
            <button type="button" data-action="set-log-game-mode" data-val="favorites"
              class="btn-tap shrink-0 log-fav-filter ${uiState.logGameMode === 'favorites' ? 'is-active' : ''}">
              <span class="log-fav-star">★</span>
              <span class="tabular-nums">${favCount}</span>
            </button>
          ` : ''}
          <button type="button" data-action="set-log-game-mode" data-val="all"
            class="btn-tap shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold border ${uiState.logGameMode === 'all' ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent shadow-2xs' : 'pill-chip text-inkMuted dark:text-white/70'}">
            Todos
          </button>
        </div>

        <!-- Cápsula de cristal para Velada y ¿A qué jugar? -->
        <div class="log-glass-dock shrink-0">
          ${!activeVelada && !draft.editingMatchId ? `
            <button type="button" data-action="start-velada"
              class="btn-tap log-glass-dock-btn" title="Iniciar Velada" aria-label="Iniciar Velada">
              <svg class="w-3.5 h-3.5 text-emeraldBrand dark:text-emerald-300 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
              <span>Velada</span>
            </button>
            <span class="log-glass-dock-sep" aria-hidden="true"></span>
          ` : ''}
          <button type="button" data-action="open-table-tools-tab" data-tab="picker"
            class="btn-tap log-glass-dock-btn" title="¿A qué jugar? (selector aleatorio)" aria-label="¿A qué jugar?">
            <svg class="w-3.5 h-3.5 text-amber-600 dark:text-amber-300 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.2" fill="currentColor"/></svg>
            <span>Elegir</span>
          </button>
        </div>
      </div>
      ${uiState.logSearchOpen || uiState.logGameSearch ? `
        <div class="relative">
          <svg class="w-3.5 h-3.5 text-inkMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input id="log-game-search-input" type="search" value="${esc(uiState.logGameSearch)}" placeholder="Filtrar entre tus ${games.length} juegos..."
            class="w-full h-9 pl-9 pr-3 card-pro focus:border-emeraldBrand rounded-xl text-xs font-semibold text-ink dark:text-white outline-none" />
        </div>
      ` : ''}
      <div id="log-game-carousel" class="scroll-strip-cards no-scrollbar">
        ${gamePills}
      </div>
    </div>

    ${!draft.editingMatchId && activeVelada ? (() => {
      const vMatches = matchHistory.filter((m) => m.meta?.veladaId === activeVelada.id);
      const vMins = vMatches.reduce((s, m) => s + (Number(m.duration) || 0), 0);
      const vDur = formatSessionDuration(vMins);
      return `
        <div class="velada-live-banner anim-in">
          <div class="flex items-center justify-between gap-2.5 relative z-10">
            <div class="flex items-center gap-2.5 min-w-0">
              <span class="w-2.5 h-2.5 rounded-full bg-amber-300 animate-pulse shrink-0 shadow-[0_0_8px_rgba(252,211,77,0.85)]"></span>
              <div class="min-w-0">
                <div class="flex items-center gap-1.5">
                  <span class="text-[9.5px] font-extrabold uppercase tracking-[0.12em] text-amber-300 shrink-0">Velada activa</span>
                  <span class="text-xs font-extrabold text-white truncate">${esc(activeVelada.name)}</span>
                </div>
                <div class="text-[10.5px] text-white/75 truncate tabular-nums mt-0.5">
                  ${vMatches.length > 0
                    ? `${vMatches.length} ${vMatches.length === 1 ? 'partida' : 'partidas'}${vDur ? ` · ${vDur}` : ''} · las nuevas se vinculan solas`
                    : 'Cada partida que guardes se añadirá a esta velada'}
                </div>
              </div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button type="button" data-action="edit-velada" data-velada-id="${esc(activeVelada.id)}"
                class="btn-tap px-2.5 py-1.5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/18 text-[11px] font-bold text-white">
                Editar
              </button>
              <button type="button" data-action="finish-velada"
                class="btn-tap px-2.5 py-1.5 rounded-xl bg-amber-400 text-[#142620] text-[11px] font-extrabold shadow-xs">
                Finalizar
              </button>
            </div>
          </div>
        </div>
      `;
    })() : ''}


    ${draft.editingMatchId ? `
      <div class="p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/16 via-amber-400/12 to-amber-500/10 border border-amber-500/40 flex items-center justify-between gap-2.5 anim-in">
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
          </div>
          <div class="min-w-0">
            <div class="text-xs font-extrabold text-amber-950 dark:text-amber-100 truncate">Editando partida guardada</div>
            <div class="text-[11px] font-medium text-amber-800/85 dark:text-amber-200/75 truncate">${esc(formatDisplayDate(draft.date))}${draft.veladaName ? ` · Velada: ${esc(draft.veladaName)}` : ' · modifica cualquier campo y guarda'}</div>
          </div>
        </div>
        <button type="button" data-action="cancel-edit-match"
          class="btn-tap shrink-0 px-3 py-1.5 rounded-xl bg-white dark:bg-surfaceDark border border-amber-500/35 text-xs font-bold text-amber-900 dark:text-amber-200">
          Cancelar
        </button>
      </div>
    ` : ''}

    <!-- Tarjeta Principal de Registro -->
    <div class="card-pro rounded-[26px] overflow-hidden anim-in ${draft.editingMatchId ? 'ring-2 ring-amber-400/60' : ''}">
      <!-- Cabecera con textura, marca de agua y degradado del juego -->
      <div class="cover-sheen log-card-banner px-4 py-4 text-white flex items-center justify-between gap-2.5"
        style="background: linear-gradient(125deg, ${game.color}, ${game.color2 || game.color});">
        <div class="cover-watermark">${gameIconSvg(game.icon, 'w-20 h-20')}</div>
        <div class="flex items-center gap-3 min-w-0 relative z-10">
          <div class="w-11 h-11 rounded-2xl bg-white/18 border border-white/25 flex items-center justify-center shrink-0 shadow-sm backdrop-blur-xs">
            ${gameIconSvg(game.icon, 'w-6 h-6')}
          </div>
          <div class="min-w-0">
            <div class="font-display text-base font-extrabold leading-tight truncate">${esc(game.name)}</div>
            <div class="text-[11px] text-white/82 truncate mt-0.5">${esc(game.tagline || 'Registro rápido de partida')}</div>
          </div>
        </div>
        <div class="flex items-center gap-1.5 relative z-10 shrink-0">
          ${game.quickCalc ? `
            <button type="button" data-action="open-quick-calc" data-calc="${esc(game.quickCalc)}"
              class="btn-tap log-hdr-calc-btn"
              title="Abrir marcador en vivo de ${esc(game.name)}" aria-label="Calculadora de ${esc(game.name)}">
              <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="4" y="2.5" width="16" height="19" rx="2.5"/><line x1="8" y1="7" x2="16" y2="7"/><circle cx="8.5" cy="12" r="0.85" fill="currentColor"/><circle cx="12" cy="12" r="0.85" fill="currentColor"/><circle cx="15.5" cy="12" r="0.85" fill="currentColor"/><circle cx="8.5" cy="16.5" r="0.85" fill="currentColor"/><circle cx="12" cy="16.5" r="0.85" fill="currentColor"/><circle cx="15.5" cy="16.5" r="0.85" fill="currentColor"/>
              </svg>
              <span class="log-calc-live-dot" aria-hidden="true"></span>
            </button>
          ` : ''}
          <button type="button" data-action="toggle-favorite-game" data-game-id="${esc(game.id)}"
            class="btn-tap log-hdr-btn w-8 h-8 rounded-full flex items-center justify-center ${isGameFavoriteFor(game, activeShelfProf.key) ? 'text-amber-300' : 'text-white/80'}"
            title="${isGameFavoriteFor(game, activeShelfProf.key) ? `Quitar de favoritos (${esc(activeShelfProf.name)})` : `Añadir a favoritos (${esc(activeShelfProf.name)})`}" aria-label="Favorito">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="${isGameFavoriteFor(game, activeShelfProf.key) ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          </button>
          <button type="button" data-action="open-game-sheet" data-game-id="${esc(game.id)}"
            class="btn-tap log-hdr-btn w-8 h-8 rounded-full flex items-center justify-center text-white/90"
            title="Chuleta de reglas y valoración" aria-label="Reglas de ${esc(game.name)}">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>
          </button>
          <button type="button" data-action="clear-draft" class="btn-tap log-hdr-btn h-8 px-2.5 rounded-full text-[11px] font-bold">
            Limpiar
          </button>
        </div>
      </div>

      <div class="p-4 sm:p-5 space-y-4">
        <!-- Jugadores -->
        <div class="space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">
              Jugadores (${draft.players.length})${getEffectiveScoringType(game) === 'winner_only' ? ' · toca la corona' : ''}
            </span>
            <div class="flex items-center gap-1.5">
              <button type="button" data-action="open-player-profiles"
                class="btn-tap px-2.5 py-1 rounded-xl bg-canvas dark:bg-surfaceDarkAlt border border-black/[0.07] dark:border-white/10 text-inkMuted dark:text-white/70 hover:text-ink dark:hover:text-white text-[11px] font-bold">
                Perfiles
              </button>
              <button type="button" data-action="add-draft-player"
                class="btn-tap px-2.5 py-1 rounded-xl bg-canvas dark:bg-surfaceDarkAlt border border-black/[0.07] dark:border-white/10 text-emeraldBrand dark:text-emerald-300 hover:border-emeraldBrand/45 text-[11px] font-extrabold">
                + Jugador
              </button>
            </div>
          </div>

          ${quickPlayerChipsHtml}

          <div class="space-y-2">
            ${playerRowsHtml}
          </div>
        </div>

        <!-- Extras específicos del juego -->
        ${renderGameExtrasHtml(game)}

        <!-- Fecha y Duración -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 min-w-0">
          <div class="min-w-0">
            <div class="flex items-center justify-between mb-1.5">
              <label for="draft-date" class="text-[11px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/55">Fecha</label>
              ${draft.date !== todayISO() ? `
                <button type="button" data-action="reset-draft-date"
                  class="btn-tap text-[11px] font-extrabold text-emeraldBrand dark:text-emerald-400 hover:underline">
                  Volver a hoy
                </button>
              ` : `<span class="text-[10.5px] font-bold text-emeraldBrand dark:text-emerald-400">Hoy</span>`}
            </div>
            <div class="relative w-full min-w-0 h-10 input-pro rounded-xl px-3 flex items-center justify-between gap-2 overflow-hidden focus-within:border-emeraldBrand focus-within:ring-2 focus-within:ring-emeraldBrand/15">
              <span class="text-xs font-bold text-ink dark:text-white truncate tabular-nums">${esc(formatDisplayDate(draft.date))}</span>
              <svg class="w-4 h-4 text-inkMuted dark:text-white/55 shrink-0 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="3" y="4" width="18" height="18" rx="2.5"/><path d="M16 2v4M8 2v4M3 10h18"/>
              </svg>
              <input id="draft-date" type="date" value="${esc(draft.date)}" aria-label="Fecha de la partida"
                class="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-base" />
            </div>
          </div>

          <div class="min-w-0">
            <div class="flex items-center justify-between gap-2 mb-1.5">
              <label for="draft-duration-input" class="text-[11px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/55">Duración</label>
              <div class="flex items-center gap-1.5">
                <div class="inline-flex items-center gap-1 px-2 h-6 rounded-lg bg-canvas dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/12 focus-within:border-emeraldBrand">
                  <input id="draft-duration-input" type="number" inputmode="numeric" min="1" max="600" value="${esc(draft.duration)}" aria-label="Duración en minutos"
                    class="w-10 bg-transparent text-right text-[11px] font-extrabold tabular-nums text-emeraldBrand dark:text-emerald-400 outline-none" />
                  <span class="text-[10px] font-bold text-inkMuted dark:text-white/55">min</span>
                </div>
                <button type="button" data-action="toggle-timer-panel"
                  class="btn-tap inline-flex items-center gap-1 px-2 h-6 rounded-lg text-[10.5px] font-bold border ${
                    matchTimer.running
                      ? 'bg-emeraldBrand text-white border-transparent'
                      : uiState.timerOpen || getTimerElapsedMs() > 0
                        ? 'bg-pine dark:bg-emeraldBrand/25 text-white dark:text-emerald-300 border-transparent'
                        : 'bg-canvas dark:bg-surfaceDarkAlt text-inkMuted dark:text-white/70 border-black/[0.08] dark:border-white/12'
                  }" title="Cronómetro de partida">
                  <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M9 2h6"/></svg>
                  <span>${matchTimer.running ? 'En curso' : 'Crono'}</span>
                </button>
              </div>
            </div>
            <div class="grid grid-cols-6 gap-1 p-0.5 rounded-xl bg-canvas dark:bg-surfaceDarkAlt border border-black/[0.06] dark:border-white/[0.08]">
              ${durationOpts.map((min) => `
                <button type="button" data-action="set-duration" data-val="${min}"
                  class="btn-tap h-9 rounded-[10px] text-[11px] font-bold tabular-nums ${
                    Number(draft.duration) === min
                      ? 'bg-pine dark:bg-emeraldBrand text-white shadow-xs'
                      : 'text-inkMuted dark:text-white/65 hover:text-ink dark:hover:text-white'
                  }">
                  ${min}
                </button>
              `).join('')}
            </div>
          </div>
        </div>

        ${uiState.timerOpen || matchTimer.running || getTimerElapsedMs() > 0 ? `
          <div class="p-3 rounded-2xl bg-canvas/85 dark:bg-surfaceDarkAlt border border-emeraldBrand/25 flex flex-wrap items-center justify-between gap-2.5 anim-in">
            <div class="flex items-center gap-2.5 min-w-0">
              <span class="w-2.5 h-2.5 rounded-full shrink-0 ${matchTimer.running ? 'bg-emeraldBrand animate-pulse shadow-[0_0_8px_rgba(34,117,84,0.8)]' : 'bg-inkMuted/40'}"></span>
              <div>
                <div class="text-[10px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/50">Cronómetro de partida</div>
                <div id="live-timer-display" class="font-display text-xl font-extrabold tabular-nums text-ink dark:text-white leading-tight">${formatTimerClock(getTimerElapsedMs())}</div>
              </div>
            </div>
            <div class="flex items-center gap-1.5 flex-wrap">
              <button type="button" data-action="timer-toggle"
                class="btn-tap px-3 py-1.5 rounded-xl text-xs font-extrabold ${matchTimer.running ? 'bg-amber-500 text-white' : 'bg-emeraldBrand text-white'}">
                ${matchTimer.running ? 'Pausar' : (getTimerElapsedMs() > 0 ? 'Reanudar' : 'Iniciar')}
              </button>
              ${getTimerElapsedMs() >= 5000 ? `
                <button id="btn-apply-timer" type="button" data-action="timer-apply"
                  class="btn-tap px-3 py-1.5 rounded-xl bg-pine dark:bg-white text-white dark:text-pine text-xs font-extrabold tabular-nums">
                  Aplicar (${Math.max(1, Math.round(getTimerElapsedMs() / 60000))} min)
                </button>
              ` : ''}
              ${getTimerElapsedMs() > 0 || matchTimer.running ? `
                <button type="button" data-action="timer-reset"
                  class="btn-tap px-2.5 py-1.5 rounded-xl bg-white dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 text-xs font-bold text-inkMuted hover:text-coralBrand">
                  Reiniciar
                </button>
              ` : ''}
            </div>
          </div>
        ` : ''}

        <!-- Notas opcionales -->
        <div>
          <label for="draft-notes" class="block text-[11px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/55 mb-1.5">Nota rápida (opcional)</label>
          <input id="draft-notes" type="text" maxlength="140" value="${esc(draft.notes)}"
            placeholder="Ej. Remontada en el último turno, expansión usada..."
            class="w-full h-10 input-pro rounded-xl px-3 text-xs font-medium text-ink dark:text-white outline-none" />
        </div>

        <!-- Botón Guardar -->
        <button type="button" data-action="save-match" ${syncState.isSaving ? 'disabled' : ''}
          class="btn-tap btn-primary-pro w-full py-3.5 px-5 rounded-2xl text-white font-display font-extrabold text-sm flex items-center justify-center gap-2 disabled:opacity-70"
        >
          ${syncState.isSaving
            ? `<svg class="w-4 h-4 spin-fast" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10" stroke-opacity="0.25"/><path d="M12 2a10 10 0 0 1 10 10"/></svg><span>Guardando partida...</span>`
            : `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg><span>${draft.editingMatchId ? (syncState.connected ? 'Guardar cambios en Sheets' : 'Guardar cambios (local)') : (syncState.connected ? 'Guardar partida en Sheets' : 'Guardar partida (local)')}</span>`
          }
        </button>
      </div>
    </div>
  `;

  bindLogInputs();
}

function bindLogInputs() {
  document.querySelectorAll('[data-player-name]').forEach((inp) => {
    inp.addEventListener('input', (e) => {
      const idx = Number(e.target.dataset.playerName);
      draft.players[idx].name = e.target.value;
      saveDraftLocal();
    });
  });

  document.querySelectorAll('[data-player-score]').forEach((inp) => {
    inp.addEventListener('input', (e) => {
      const idx = Number(e.target.dataset.playerScore);
      draft.players[idx].score = e.target.value;
      draft.manualWinnerOverride = false;
      syncAutoWinners();
      saveDraftLocal();
      // Actualiza visualmente coronas sin perder foco del input
      draft.players.forEach((p, i) => {
        const btn = document.querySelector(`[data-action="toggle-player-winner"][data-idx="${i}"]`);
        if (btn) {
          btn.className = `btn-tap w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border transition-all ${
            p.winner
              ? 'bg-gradient-to-br from-amber-400 to-amber-600 text-white border-transparent shadow-sm'
              : 'bg-white dark:bg-surfaceDark text-inkMuted/50 dark:text-white/30 border-black/[0.07] dark:border-white/10 hover:text-goldBrand'
          }`;
        }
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
        document.querySelectorAll('[data-action="set-duration"]').forEach((b) => {
          const isMatch = Number(b.dataset.val) === val;
          b.className = `btn-tap h-9 rounded-[10px] text-[11px] font-bold tabular-nums ${
            isMatch
              ? 'bg-pine dark:bg-emeraldBrand text-white shadow-xs'
              : 'text-inkMuted dark:text-white/65 hover:text-ink dark:hover:text-white'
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

  const logSearchEl = document.getElementById('log-game-search-input');
  if (logSearchEl) {
    logSearchEl.addEventListener('input', (e) => {
      uiState.logGameSearch = e.target.value;
      updateLogCarouselOnly();
    });
  }
}

function updateLogCarouselOnly() {
  const carouselEl = document.getElementById('log-game-carousel');
  if (!carouselEl) { renderLogTab(); return; }
  const game = getGameById(draft.gameId);
  const playCountsByGame = {};
  const lastPlayedStamp = {};
  matchHistory.forEach((m) => {
    playCountsByGame[m.gameId] = (playCountsByGame[m.gameId] || 0) + 1;
    const stamp = `${String(m.date || '').slice(0, 10)}|${String(Number(m.createdAtMs) || 0).padStart(15, '0')}`;
    if (!lastPlayedStamp[m.gameId] || stamp > lastPlayedStamp[m.gameId]) {
      lastPlayedStamp[m.gameId] = stamp;
    }
  });
  const activeShelfProf = getActiveShelfProfile();
  const q = (uiState.logGameSearch || '').trim().toLowerCase();
  let visible = games.filter((g) => {
    if (q) return g.name.toLowerCase().includes(q) || (g.tagline || '').toLowerCase().includes(q);
    if (uiState.logGameMode === 'favorites') return isGameFavoriteFor(g, activeShelfProf.key);
    return true;
  });
  if (!q && uiState.logGameMode === 'recent') {
    visible = [...visible].sort((a, b) => {
      const sA = lastPlayedStamp[a.id] || '';
      const sB = lastPlayedStamp[b.id] || '';
      if (sA && sB) return sB.localeCompare(sA);
      if (sA) return -1;
      if (sB) return 1;
      return 0;
    });
  }
  carouselEl.innerHTML = visible.length > 0 ? visible.map((g) => {
    const active = g.id === game.id;
    const isFav = isGameFavoriteFor(g, activeShelfProf.key);
    const pCount = playCountsByGame[g.id] || 0;
    return `
      <button type="button" data-action="select-game" data-game-id="${esc(g.id)}" ${active ? 'data-active-game-pill="true"' : ''}
        class="btn-tap shrink-0 w-[110px] p-2.5 rounded-[20px] text-left transition-all flex flex-col justify-between gap-2.5 relative overflow-hidden ${
          active
            ? 'text-white cover-sheen carousel-pill-active'
            : `carousel-pill ${isFav ? 'is-fav' : ''} text-ink dark:text-white hover:border-black/15 dark:hover:border-white/20`
        }"
        style="${active
          ? `background: linear-gradient(145deg, ${g.color}, ${g.color2 || g.color}); --pill-accent: ${g.color};`
          : (isFav
              ? `background-image: linear-gradient(155deg, rgba(251, 191, 36, 0.12) 0%, rgba(251, 191, 36, 0.02) 48%, transparent 100%), radial-gradient(circle at 12% 10%, ${g.color}14 0%, transparent 62%);`
              : `background-image: radial-gradient(circle at 12% 10%, ${g.color}12 0%, transparent 62%);`)}"
      >
        ${active
          ? `<div class="cover-watermark">${gameIconSvg(g.icon, 'w-14 h-14')}</div>`
          : `<span class="carousel-pill-accent" style="background:${g.color};"></span>`}
        <div class="flex items-center justify-between gap-1 relative z-10">
          <div class="relative w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${active ? 'bg-white/20 border border-white/20 text-white' : ''}"
            style="${!active ? `background:${g.color}16; color:${g.color}; box-shadow: inset 0 0 0 1px ${g.color}24;` : ''}">
            ${gameIconSvg(g.icon, 'w-4 h-4')}
            ${isFav ? `<span class="fav-icon-pin ${active ? 'is-on-active' : ''}" title="Favorito (${esc(activeShelfProf.name)})" aria-label="Favorito">★</span>` : ''}
          </div>
          <div class="flex items-center gap-1 shrink-0">
            ${g.quickCalc ? `
              <span class="w-5 h-5 rounded-md inline-flex items-center justify-center ${active ? 'bg-white/20 text-white' : 'bg-emeraldBrand/10 text-emeraldBrand dark:text-emerald-300'}" title="Incluye marcador en vivo" aria-label="Marcador en vivo">
                <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="4" y="2.5" width="16" height="19" rx="2.5"/><line x1="8" y1="7" x2="16" y2="7"/><circle cx="8.5" cy="12" r="0.8" fill="currentColor"/><circle cx="12" cy="12" r="0.8" fill="currentColor"/><circle cx="15.5" cy="12" r="0.8" fill="currentColor"/><circle cx="8.5" cy="16.5" r="0.8" fill="currentColor"/><circle cx="12" cy="16.5" r="0.8" fill="currentColor"/><circle cx="15.5" cy="16.5" r="0.8" fill="currentColor"/>
                </svg>
              </span>
            ` : ''}
            ${pCount > 0 ? `
              <span class="text-[10px] font-extrabold tabular-nums px-1.5 py-0.5 rounded-md ${active ? 'bg-black/22 text-white' : 'bg-black/[0.045] dark:bg-white/[0.08] text-inkMuted dark:text-white/55'}">${pCount}</span>
            ` : ''}
          </div>
        </div>
        <div class="relative z-10 min-h-[2.4em] flex items-end">
          <div class="font-display text-[11.5px] font-extrabold leading-tight line-clamp-2">${esc(getCompactGameName(g))}</div>
        </div>
      </button>
    `;
  }).join('') : `
    <div class="w-full py-4 text-center text-xs text-inkMuted dark:text-white/55">
      No hay juegos que coincidan con "${esc(uiState.logGameSearch)}"
    </div>
  `;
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
    parts.push(draft.coopWon ? 'Superado' : 'Derrota');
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
    if (!cleanedPlayers.some((p) => p.winner)) {
      showToast('Toca la corona del jugador ganador', 'neutral');
      return;
    }
    cleanedPlayers.sort((a, b) => (b.winner ? 1 : 0) - (a.winner ? 1 : 0));
    cleanedPlayers.forEach((p) => { p.rank = p.winner ? 1 : 2; });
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

function buildPostMatchRecapData(record, { game, prevMatchCountBeforeSave, prevRankBeforeSave, prevGameBestScore, prevBadgesSnap }) {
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

  return {
    game,
    eloRows,
    hasElo: eloRows.some((r) => Boolean(r.rInfo)),
    milestones,
    hasMajorCelebration,
  };
}

function openPostMatchRecapModal(record, recap) {
  const g = recap.game || getGameById(record.gameId);
  const isCoop = record.scoringType === 'coop';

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
      star: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
      medal: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`,
      rank: `<span class="font-display text-[11px] font-extrabold">NV</span>`,
    };
    return `<span class="recap-ms-icon" style="${toneStyle}">${svgMap[kind] || svgMap.star}</span>`;
  };

  const eloSectionHtml = recap.hasElo ? `
    <div class="space-y-2">
      <div class="flex items-center justify-between px-0.5">
        <span class="text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Impacto en el Ranking</span>
        <span class="text-[10.5px] font-semibold text-inkMuted dark:text-white/45">Escala 0.0 – 10.0</span>
      </div>
      <div class="space-y-1.5">
        ${recap.eloRows.map((row) => {
          const r = row.rInfo;
          const dCls = r ? (r.delta > 0 ? 'is-pos' : r.delta < 0 ? 'is-neg' : 'is-flat') : 'is-flat';
          const dTxt = r ? formatRatingDelta(r.delta, r.hitCap) : '—';
          const rankBadge = r ? renderRankChangeBadgeHtml(r.rankBefore, r.rankAfter) : '';
          return `
            <div class="recap-elo-row ${row.winner ? 'is-winner' : ''}">
              <div class="flex items-center gap-2.5 min-w-0">
                ${renderPlayerAvatarHtml(row.name, 'w-8 h-8 text-[10.5px]')}
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5 min-w-0">
                    ${row.winner ? `<svg class="w-3.5 h-3.5 text-goldBrand shrink-0" viewBox="0 0 24 24" fill="currentColor"><path d="M3 17 5 7l5 4 2-6 2 6 5-4 2 10H3Z"/></svg>` : ''}
                    <span class="text-xs sm:text-sm font-extrabold text-ink dark:text-white truncate">${esc(row.name)}</span>
                    ${row.score !== null && row.score !== undefined ? `<span class="text-[11px] font-extrabold text-emeraldBrand dark:text-emerald-400 tabular-nums shrink-0">${row.score} pts</span>` : ''}
                  </div>
                  ${r ? `
                    <div class="text-[10.5px] font-semibold text-inkMuted dark:text-white/55 tabular-nums mt-0.5">
                      ${formatRatingNote(r.before)} → <strong class="text-ink dark:text-white">${formatRatingNote(r.after)}</strong>
                      ${r.rankAfter ? ` · #${r.rankAfter}` : ''}
                    </div>
                  ` : ''}
                </div>
              </div>
              <div class="flex flex-col items-end shrink-0">
                <span class="rating-delta-chip is-lg ${dCls}">${esc(dTxt)}</span>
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
          ${pl.score !== null && pl.score !== undefined ? `<strong class="text-emeraldBrand dark:text-emerald-400 tabular-nums">${pl.score}</strong>` : ''}
        </span>
      `).join('')}
    </div>
  ` : '');

  const milestonesHtml = recap.milestones.length > 0 ? `
    <div class="space-y-2">
      <div class="px-0.5 text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">
        Hitos de esta partida
      </div>
      <div class="space-y-1.5">
        ${recap.milestones.map((ms) => `
          <div class="recap-milestone-row is-${ms.tone}">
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

  const bodyHtml = `
    <div class="space-y-4">
      <!-- Portada con color del juego + ganador -->
      <div class="recap-hero cover-sheen" style="background: linear-gradient(132deg, ${g.color}, ${g.color2 || g.color});">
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
              <div class="text-[11px] text-white/80 mt-0.5 truncate tabular-nums">
                ${esc(formatDisplayDate(record.date, record.createdAtMs))}${record.duration ? ` · ${record.duration} min` : ''}${record.extraLabel ? ` · ${esc(record.extraLabel)}` : ''}
              </div>
            </div>
          </div>
        </div>

        <div class="recap-winner-box relative z-10">
          <div class="min-w-0">
            <div class="text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-amber-300">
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
        className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-surfaceDarkAlt border border-[#E2DACE] dark:border-white/15 text-ink dark:text-white',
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

  if (recap.hasMajorCelebration) {
    setTimeout(() => launchCelebrationSparkles(), 120);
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
          <div class="p-3.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 space-y-2">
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


