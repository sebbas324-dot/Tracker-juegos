// Ludoteca v5.0 — Módulo Principal de Vistas (Registrar, Historial, Ludoteca, Navegación y Arranque)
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

  const gamePills = visibleGames.length > 0 ? visibleGames.map((g) => {
    const active = g.id === game.id;
    const pCount = playCountsByGame[g.id] || 0;
    return `
      <button type="button" data-action="select-game" data-game-id="${esc(g.id)}" ${active ? 'data-active-game-pill="true"' : ''}
        class="btn-tap shrink-0 w-[110px] p-2.5 rounded-[20px] text-left transition-all flex flex-col justify-between gap-2.5 relative overflow-hidden ${
          active
            ? 'text-white cover-sheen carousel-pill-active'
            : 'carousel-pill text-ink dark:text-white hover:border-black/15 dark:hover:border-white/20'
        }"
        style="${active
          ? `background: linear-gradient(145deg, ${g.color}, ${g.color2 || g.color}); --pill-accent: ${g.color};`
          : `background-image: radial-gradient(circle at 12% 10%, ${g.color}12 0%, transparent 62%);`}"
      >
        ${active
          ? `<div class="cover-watermark">${gameIconSvg(g.icon, 'w-14 h-14')}</div>`
          : `<span class="carousel-pill-accent" style="background:${g.color};"></span>`}
        <div class="flex items-center justify-between gap-1 relative z-10">
          <div class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${active ? 'bg-white/20 border border-white/20 text-white' : ''}"
            style="${!active ? `background:${g.color}16; color:${g.color}; box-shadow: inset 0 0 0 1px ${g.color}24;` : ''}">
            ${gameIconSvg(g.icon, 'w-4 h-4')}
          </div>
          <div class="flex items-center gap-1 shrink-0">
            ${g.quickCalc ? `
              <span class="w-5 h-5 rounded-md inline-flex items-center justify-center ${active ? 'bg-white/20 text-white' : 'bg-emeraldBrand/10 text-emeraldBrand dark:text-emerald-300'}" title="Incluye marcador en vivo" aria-label="Marcador en vivo">
                <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="4" y="2.5" width="16" height="19" rx="2.5"/><line x1="8" y1="7" x2="16" y2="7"/><circle cx="8.5" cy="12" r="0.8" fill="currentColor"/><circle cx="12" cy="12" r="0.8" fill="currentColor"/><circle cx="15.5" cy="12" r="0.8" fill="currentColor"/><circle cx="8.5" cy="16.5" r="0.8" fill="currentColor"/><circle cx="12" cy="16.5" r="0.8" fill="currentColor"/><circle cx="15.5" cy="16.5" r="0.8" fill="currentColor"/>
                </svg>
              </span>
            ` : ''}
            ${isGameFavoriteFor(g, activeShelfProf.key) ? `<span class="text-[11px] leading-none ${active ? 'text-amber-300' : 'text-goldBrand'}" title="Favorito (${esc(activeShelfProf.name)})">★</span>` : ''}
            ${pCount > 0 ? `
              <span class="text-[10px] font-extrabold tabular-nums px-1.5 py-0.5 rounded-md ${active ? 'bg-black/22 text-white' : 'bg-black/[0.045] dark:bg-white/[0.08] text-inkMuted dark:text-white/55'}">${pCount}</span>
            ` : ''}
          </div>
        </div>
        <div class="relative z-10 min-h-[2.4em] flex items-end">
          <div class="font-display text-[11.5px] font-extrabold leading-tight line-clamp-2">${esc(g.name)}</div>
        </div>
      </button>
    `;
  }).join('') : `
    <div class="w-full py-4 text-center text-xs text-inkMuted dark:text-white/55">
      ${uiState.logGameMode === 'favorites' && !logSearchTerm ? 'Toca la estrella de cualquier juego para fijarlo en favoritos' : `No hay juegos que coincidan con "${esc(uiState.logGameSearch)}"`}
    </div>
  `;

  const quickCalcBanner = game.quickCalc ? `
    <button type="button" data-action="open-quick-calc" data-calc="${game.quickCalc}"
      class="btn-tap cover-sheen w-full p-3.5 rounded-[22px] text-white flex items-center justify-between gap-3 shadow-elevated"
      style="background: linear-gradient(130deg, ${game.color}, ${game.color2 || game.color});"
    >
      <div class="flex items-center gap-3 min-w-0 text-left relative z-10">
        <div class="w-10 h-10 rounded-2xl bg-white/20 border border-white/20 flex items-center justify-center shrink-0">
          ${gameIconSvg(game.icon, 'w-5 h-5')}
        </div>
        <div class="min-w-0">
          <div class="flex items-center gap-1.5">
            <span class="font-display text-sm font-extrabold leading-tight">Marcador de ${esc(game.name)}</span>
            <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-white/20 text-[9px] font-extrabold uppercase tracking-wider">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse"></span>Vivo
            </span>
          </div>
          <div class="text-[11px] text-white/80 mt-0.5 truncate">${({ harmonies: 'Árboles, Montañas, Campos, Edificios, Agua, Animales y Espíritu', wyrmspan: 'Gremio, dragones, huevos, recursos, objetivos y monedas', tfm: 'VT, hitos, recompensas, vegetaciones, ciudades y cartas', ttr: 'Recorridos, estaciones, billetes y Expreso Europeo (+10)', flip7: 'Cartas, ×2, modificadores y +15 por ronda', sushigo: '3 rondas, wasabi, makis y pudines automáticos', skullking: '10 rondas: apuestas, bazas y bonificaciones', faraway: 'Puntuación inversa (Carta 8 → 1) y Santuarios', odin: 'Rondas hasta 15 pts · gana el menor puntaje' })[game.quickCalc] || 'Calculadora rápida de puntuación'}</div>
        </div>
      </div>
      <div class="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center shrink-0 relative z-10">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
      </div>
    </button>
  ` : '';

  // Chips de jugadores frecuentes no añadidos todavía
  const currentNamesLower = draft.players.map((p) => p.name.trim().toLowerCase());
  const availableChips = frequentPlayers.filter((n) => !currentNamesLower.includes(n.toLowerCase()));
  const quickPlayerChipsHtml = availableChips.length > 0 ? `
    <div class="scroll-strip no-scrollbar">
      <span class="text-[10.5px] font-bold uppercase tracking-wider text-inkMuted/80 dark:text-white/45 shrink-0">Rápido:</span>
      ${availableChips.map((name) => `
        <button type="button" data-action="quick-fill-player" data-name="${esc(name)}"
          class="btn-tap log-quick-chip shrink-0" style="--chip-col:${getPlayerColor(name)};">
          ${renderPlayerAvatarHtml(name, 'w-5 h-5 text-[8.5px] ring-1 ring-white/25')}
          <span>${esc(name)}</span>
          <span class="text-[10px] font-extrabold text-inkMuted/70 dark:text-white/45">+</span>
        </button>
      `).join('')}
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
      <div class="scroll-strip no-scrollbar">
        <button type="button" data-action="set-log-game-mode" data-val="recent"
          class="btn-tap shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold border ${uiState.logGameMode === 'recent' ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent shadow-2xs' : 'pill-chip text-inkMuted dark:text-white/70'}">
          Recientes
        </button>
        ${favCount > 0 ? `
          <button type="button" data-action="set-log-game-mode" data-val="favorites"
            class="btn-tap shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold border ${uiState.logGameMode === 'favorites' ? 'bg-goldBrand text-white border-transparent shadow-2xs' : 'pill-chip text-inkMuted dark:text-white/70'}">
            ★ Favoritos (${favCount})
          </button>
        ` : ''}
        <button type="button" data-action="set-log-game-mode" data-val="all"
          class="btn-tap shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold border ${uiState.logGameMode === 'all' ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent shadow-2xs' : 'pill-chip text-inkMuted dark:text-white/70'}">
          Todos
        </button>
        <div class="flex items-center gap-1.5 ml-auto shrink-0">
          ${!activeVelada && !draft.editingMatchId ? `
            <button type="button" data-action="start-velada"
              class="btn-tap shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold border border-pine/20 dark:border-emerald-400/30 bg-pine/8 dark:bg-emeraldBrand/18 text-pine dark:text-emerald-300 inline-flex items-center gap-1">
              <svg class="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
              <span>Velada</span>
            </button>
          ` : ''}
          <button type="button" data-action="open-table-tools-tab" data-tab="picker"
            class="btn-tap shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold border border-amber-500/35 bg-amber-500/12 text-amber-800 dark:text-amber-300 inline-flex items-center gap-1">
            <span>¿A qué jugar?</span>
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

    ${quickCalcBanner}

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
                class="btn-tap px-2.5 py-1 rounded-xl bg-emeraldBrand/12 hover:bg-emeraldBrand/18 text-emeraldBrand dark:text-emerald-300 text-xs font-bold">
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
      renderLogTab();
      const el = document.getElementById('log-game-search-input');
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    });
  }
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

  // Captura estado previo para el resumen de cierre (récords, Índice H e insignias)
  const prevMatchCountBeforeSave = matchHistory.length;
  const prevHBeforeSave = !isEditing ? computeHIndex(matchHistory).h : null;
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
      if (isEditing && originalSource === 'sheets') {
        await fetchSheetsJson(syncState.apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'delete', pin: syncState.pin || '', partidaId: originalId }),
        });
      }
      const data = await fetchSheetsJson(syncState.apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'save', pin: syncState.pin || '', match: record }),
      });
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
          prevHBeforeSave,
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

function buildPostMatchRecapData(record, { game, prevMatchCountBeforeSave, prevHBeforeSave, prevGameBestScore, prevBadgesSnap }) {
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

  // 5) Subida de Índice H
  const postH = prevHBeforeSave !== null ? computeHIndex(matchHistory) : null;
  if (postH && postH.h > prevHBeforeSave) {
    milestones.push({
      tone: 'emerald',
      icon: 'hindex',
      title: `¡Subes de Índice H! Ahora H = ${postH.h}`,
      detail: `Nivel desbloqueado: ${postH.levelLabel}`,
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
      hindex: `<span class="font-display text-xs font-extrabold">H</span>`,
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
        onClick: () => ensureShareAndRun('openShareMatchPngModal', record.id),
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


// =========================================================================
// 11. TAB 2: HISTORIAL CON FILTROS Y TARJETAS EXPANDIBLES
// =========================================================================
function getHistoryProfileCandidates(globalRatings) {
  const map = new Map();
  getAllPlayersWithCounts().forEach((p) => {
    const key = normName(p.name);
    if (!key || map.has(key)) return;
    const rSt = globalRatings?.byKey?.[key] || null;
    map.set(key, {
      key,
      name: p.name,
      plays: p.count,
      note: rSt ? rSt.note : '',
      points: rSt ? rSt.points : null,
      rank: rSt ? rSt.rank : null,
    });
  });
  return Array.from(map.values());
}

function buildHistoryTimelineGroups(list) {
  const groups = [];
  const veladaMap = new Map();

  (list || []).forEach((m) => {
    const vId = m.meta?.veladaId ? String(m.meta.veladaId) : '';
    if (vId) {
      if (!veladaMap.has(vId)) {
        const grp = {
          kind: 'velada',
          id: vId,
          name: String(m.meta?.veladaName || 'Velada'),
          matches: [],
        };
        veladaMap.set(vId, grp);
        groups.push(grp);
      }
      veladaMap.get(vId).matches.push(m);
      return;
    }

    const iso = normalizeDateToISO(m.date, m.createdAtMs);
    const prev = groups[groups.length - 1];
    if (prev && prev.kind === 'day' && prev.dateIso === iso) {
      prev.matches.push(m);
    } else {
      groups.push({ kind: 'day', dateIso: iso, matches: [m] });
    }
  });
  return groups;
}

function formatVeladaDateSpan(matches) {
  const dates = [...new Set((matches || []).map((m) => normalizeDateToISO(m.date, m.createdAtMs)))].sort();
  if (dates.length === 0) return '';
  if (dates.length === 1) return formatSessionDateLabel(dates[0], { shortWeekday: true });
  return `${formatSessionDateLabel(dates[0], { shortWeekday: true })} – ${formatSessionDateLabel(dates[dates.length - 1], { shortWeekday: true })}`;
}

function computeSessionMvp(sessionMatches) {
  const winsByKey = {};
  let compMatches = 0;
  let coopMatches = 0;
  let coopWins = 0;

  sessionMatches.forEach((m) => {
    if (getMatchScoringType(m) === 'coop') {
      coopMatches += 1;
      if (m.meta?.coopWon) coopWins += 1;
      return;
    }
    if ((m.players || []).length < 2) return;
    compMatches += 1;
    (m.players || []).forEach((p) => {
      if (!p.winner) return;
      const nm = String(p.name || '').trim();
      const k = normName(nm);
      if (!k) return;
      if (!winsByKey[k]) winsByKey[k] = { key: k, name: nm, wins: 0 };
      winsByKey[k].wins += 1;
    });
  });

  const ranked = Object.values(winsByKey).sort((a, b) => b.wins - a.wins);
  if (ranked.length > 0) {
    const topWins = ranked[0].wins;
    const leaders = ranked.filter((x) => x.wins === topWins);
    if (leaders.length === 1) {
      return { kind: 'mvp', name: leaders[0].name, wins: topWins };
    }
    return { kind: 'tie', names: leaders.map((x) => x.name), wins: topWins };
  }
  if (coopMatches > 0 && compMatches === 0) {
    return { kind: 'coop', wins: coopWins, total: coopMatches };
  }
  return null;
}

function syncUpdatedVeladaMatchesToSheets(changedMatches) {
  if (!Array.isArray(changedMatches) || changedMatches.length === 0) return;
  const hasSheetsUrl = Boolean(syncState.apiUrl || getSavedSheetsUrl());
  if (hasSheetsUrl) {
    changedMatches.forEach((m) => {
      if (m.source === 'sheets' && !m.pendingReplaceId) {
        m.pendingReplaceId = m.id;
      }
      m.pendingSync = true;
    });
  }
  saveHistoryLocal();
  renderSyncBadge();
  if (syncState.connected && syncState.apiUrl) {
    syncFromSheets({ silent: true });
  }
}

function openStartVeladaModal() {
  const presets = ['Noche de juegos', 'Tarde de mesa', 'Con amigos', 'Fin de semana', 'Maratón'];
  const defaultName = `Velada · ${formatSessionDateLabel(todayISO(), { shortWeekday: true })}`;

  const bodyHtml = `
    <div class="space-y-3.5">
      <div>
        <label for="start-velada-name" class="block text-xs font-bold text-ink dark:text-white mb-1.5">Nombre de la velada</label>
        <input id="start-velada-name" type="text" maxlength="44" value="" placeholder="${esc(defaultName)}"
          class="w-full h-11 input-pro rounded-xl px-3.5 text-sm font-semibold text-ink dark:text-white outline-none" />
      </div>

      <div class="space-y-1.5">
        <div class="text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Sugerencias rápidas</div>
        <div class="flex flex-wrap gap-1.5">
          ${presets.map((p) => `
            <button type="button" data-sv-preset="${esc(p)}"
              class="btn-tap px-2.5 py-1.5 rounded-xl bg-white dark:bg-surfaceDarkAlt border border-[#E2DACE] dark:border-white/12 text-xs font-bold text-ink dark:text-white/85 hover:border-emeraldBrand">
              ${esc(p)}
            </button>
          `).join('')}
        </div>
      </div>

      <p class="text-[11px] text-inkMuted dark:text-white/60 leading-relaxed">
        Todas las partidas que guardes a partir de ahora se agruparán automáticamente en esta velada (incluso si pasáis de medianoche) hasta que pulses <strong>Finalizar</strong>.
      </p>
    </div>
  `;

  openModal({
    title: 'Iniciar Velada',
    subtitle: 'Agrupa automáticamente las partidas de esta sesión',
    bodyHtml,
    actions: [
      { label: 'Cancelar' },
      {
        label: 'Iniciar velada',
        className: 'btn-tap px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
        onClick: () => {
          const inp = document.getElementById('start-velada-name');
          const cleanName = (inp?.value || '').trim() || defaultName;
          activeVelada = {
            id: 'vel_' + Date.now().toString(36),
            name: cleanName,
            startedAtMs: Date.now(),
          };
          saveActiveVeladaLocal();
          renderLogTab();
          showToast(`Velada iniciada: ${cleanName}`, 'success');
        },
      },
    ],
  });

  const bodyEl = document.getElementById('modal-body');
  const inp = document.getElementById('start-velada-name');
  if (inp) setTimeout(() => inp.focus(), 40);
  bodyEl.onclick = (e) => {
    const btn = e.target.closest('[data-sv-preset]');
    if (!btn) return;
    if (inp) {
      inp.value = btn.dataset.svPreset || '';
      inp.focus();
    }
  };
}

function finishActiveVelada() {
  if (!activeVelada) return;
  const finished = activeVelada;
  const count = matchHistory.filter((m) => m.meta?.veladaId === finished.id).length;
  activeVelada = null;
  saveActiveVeladaLocal();
  renderActiveTab();
  showToast(
    count > 0
      ? `Velada "${finished.name}" cerrada (${count} ${count === 1 ? 'partida' : 'partidas'})`
      : `Velada "${finished.name}" finalizada`,
    'success'
  );
}

function openVeladaEditorModal(existingVeladaId = null) {
  const isEdit = Boolean(existingVeladaId);
  const isEditingActive = Boolean(isEdit && activeVelada && activeVelada.id === existingVeladaId);

  const initialMatches = isEdit
    ? matchHistory.filter((m) => m.meta?.veladaId === existingVeladaId)
    : [];
  let veladaName = isEdit
    ? (isEditingActive ? activeVelada.name : (initialMatches[0]?.meta?.veladaName || 'Velada'))
    : '';
  const selectedIds = new Set(initialMatches.map((m) => m.id));
  let searchFilter = '';

  const presets = ['Noche de juegos', 'Tarde de mesa', 'Con amigos', 'Fin de semana'];

  // Días recientes con 2+ partidas sin velada (para seleccionar toda una noche en 1 toque)
  const dayBucketsMap = new Map();
  matchHistory.forEach((m) => {
    if (m.meta?.veladaId && m.meta.veladaId !== existingVeladaId) return;
    const iso = normalizeDateToISO(m.date, m.createdAtMs);
    if (!dayBucketsMap.has(iso)) dayBucketsMap.set(iso, []);
    dayBucketsMap.get(iso).push(m);
  });
  const quickDayPicks = Array.from(dayBucketsMap.entries())
    .filter(([, list]) => list.length >= 2)
    .slice(0, 5);

  const buildChecklistHtml = () => {
    const q = searchFilter.trim().toLowerCase();
    const candidates = matchHistory.filter((m) => {
      if (!q) return true;
      const blob = `${m.gameName} ${formatDisplayDate(m.date, m.createdAtMs)} ${(m.players || []).map((p) => p.name).join(' ')} ${m.meta?.veladaName || ''}`.toLowerCase();
      return blob.includes(q);
    });

    const ordered = [
      ...candidates.filter((m) => selectedIds.has(m.id)),
      ...candidates.filter((m) => !selectedIds.has(m.id)),
    ].slice(0, 45);

    if (ordered.length === 0) {
      return `<div class="p-5 text-center text-xs text-inkMuted dark:text-white/55">No hay partidas que coincidan.</div>`;
    }

    return ordered.map((m) => {
      const g = getGameById(m.gameId);
      const checked = selectedIds.has(m.id);
      const otherVelada = m.meta?.veladaId && m.meta.veladaId !== existingVeladaId ? (m.meta.veladaName || 'Otra velada') : '';
      const pNames = (m.players || []).map((p) => p.name).join(', ');
      return `
        <button type="button" data-ve="toggle-match" data-id="${esc(m.id)}"
          class="velada-pick-row btn-tap ${checked ? 'is-checked' : ''}">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="velada-check-box">
              ${checked ? `<svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>` : ''}
            </span>
            <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${g.color};"></span>
            <div class="min-w-0">
              <div class="text-xs font-extrabold text-ink dark:text-white truncate">${esc(m.gameName)}</div>
              <div class="text-[10px] text-inkMuted dark:text-white/55 truncate tabular-nums">
                ${esc(formatDisplayDate(m.date, m.createdAtMs))}${pNames ? ` · ${esc(pNames)}` : ''}
              </div>
            </div>
          </div>
          <div class="flex flex-col items-end shrink-0 gap-0.5">
            ${m.winnerLabel ? `<span class="text-[10px] font-bold text-ink dark:text-white/80 max-w-[92px] truncate">★ ${esc(m.winnerLabel)}</span>` : ''}
            ${otherVelada ? `<span class="text-[9px] font-bold text-amber-700 dark:text-amber-300 max-w-[92px] truncate">En: ${esc(otherVelada)}</span>` : ''}
          </div>
        </button>
      `;
    }).join('');
  };

  const renderModal = () => {
    const bodyHtml = `
      <div class="space-y-3.5">
        <div>
          <label for="ve-name-input" class="block text-xs font-bold text-ink dark:text-white mb-1.5">Nombre de la velada</label>
          <input id="ve-name-input" type="text" maxlength="44" value="${esc(veladaName)}" placeholder="Ej. Noche en casa, Cumple de..."
            class="w-full h-10 input-pro rounded-xl px-3 text-xs sm:text-sm font-semibold text-ink dark:text-white outline-none" />
        </div>

        ${!isEdit ? `
          <div class="flex flex-wrap gap-1.5">
            ${presets.map((p) => `
              <button type="button" data-ve="preset" data-val="${esc(p)}"
                class="btn-tap px-2.5 py-1 rounded-xl bg-white dark:bg-surfaceDarkAlt border border-[#E2DACE] dark:border-white/12 text-[11px] font-bold text-ink dark:text-white/80 hover:border-emeraldBrand">
                ${esc(p)}
              </button>
            `).join('')}
          </div>
        ` : ''}

        ${quickDayPicks.length > 0 ? `
          <div class="space-y-1.5">
            <div class="text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Añadir un día completo en 1 toque</div>
            <div class="scroll-strip no-scrollbar">
              ${quickDayPicks.map(([iso, list]) => {
                const allPicked = list.every((m) => selectedIds.has(m.id));
                return `
                  <button type="button" data-ve="pick-day" data-iso="${esc(iso)}"
                    class="btn-tap shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                      allPicked
                        ? 'bg-emeraldBrand text-white border-transparent'
                        : 'pill-chip text-ink dark:text-white/80'
                    }">
                    ${allPicked ? '✓ ' : '+ '}${esc(formatSessionDateLabel(iso, { shortWeekday: true }))} (${list.length})
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}

        <div class="space-y-2">
          <div class="flex items-center justify-between gap-2 px-0.5">
            <span class="text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Partidas incluidas</span>
            <span id="ve-count-pill" class="px-2 py-0.5 rounded-lg bg-emeraldBrand/14 text-emeraldBrand dark:text-emerald-300 text-[10.5px] font-extrabold tabular-nums">
              ${selectedIds.size} ${selectedIds.size === 1 ? 'seleccionada' : 'seleccionadas'}
            </span>
          </div>

          ${matchHistory.length > 8 ? `
            <input id="ve-search-input" type="search" value="${esc(searchFilter)}" placeholder="Buscar partida por juego, fecha o jugador..."
              class="w-full h-9 input-pro rounded-xl px-3 text-xs text-ink dark:text-white outline-none" />
          ` : ''}

          <div id="velada-match-list" class="space-y-1.5 max-h-[250px] overflow-y-auto pr-0.5">
            ${buildChecklistHtml()}
          </div>
        </div>
      </div>
    `;

    const actions = [];
    if (isEdit) {
      actions.push({
        label: 'Disolver',
        className: 'btn-tap px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-coralBrand/12 text-coralBrand border border-coralBrand/25',
        onClick: () => {
          const changed = [];
          matchHistory.forEach((m) => {
            if (m.meta?.veladaId === existingVeladaId) {
              delete m.meta.veladaId;
              delete m.meta.veladaName;
              changed.push(m);
            }
          });
          if (activeVelada && activeVelada.id === existingVeladaId) {
            activeVelada = null;
            saveActiveVeladaLocal();
          }
          syncUpdatedVeladaMatchesToSheets(changed);
          renderActiveTab();
          showToast('Velada disuelta (las partidas se conservan)', 'neutral');
        },
      });
    } else {
      actions.push({ label: 'Cancelar' });
    }

    actions.push({
      label: isEdit ? 'Guardar velada' : 'Crear velada',
      className: 'btn-tap px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
      keepOpen: true,
      onClick: () => {
        const nameInp = document.getElementById('ve-name-input');
        const finalName = (nameInp?.value ?? veladaName).trim() || 'Noche de juegos';
        if (!isEditingActive && selectedIds.size === 0) {
          showToast('Selecciona al menos una partida para la velada', 'neutral');
          return;
        }
        const targetId = isEdit ? existingVeladaId : ('vel_' + Date.now().toString(36));
        const changed = [];

        matchHistory.forEach((m) => {
          const wasInThis = m.meta?.veladaId === targetId;
          const shouldBeIn = selectedIds.has(m.id);
          if (shouldBeIn) {
            if (!m.meta || typeof m.meta !== 'object') m.meta = {};
            if (m.meta.veladaId !== targetId || m.meta.veladaName !== finalName) {
              m.meta.veladaId = targetId;
              m.meta.veladaName = finalName;
              changed.push(m);
            }
          } else if (wasInThis) {
            delete m.meta.veladaId;
            delete m.meta.veladaName;
            changed.push(m);
          }
        });

        if (isEditingActive) {
          activeVelada.name = finalName;
          saveActiveVeladaLocal();
        }

        syncUpdatedVeladaMatchesToSheets(changed);
        closeModal();
        renderActiveTab();
        showToast(
          isEdit ? `Velada "${finalName}" actualizada` : `Velada "${finalName}" creada (${selectedIds.size}p)`,
          'success'
        );
      },
    });

    openModal({
      title: isEdit ? 'Editar Velada' : 'Nueva Velada',
      subtitle: 'Agrupa partidas bajo un mismo evento (incluso tras medianoche)',
      bodyHtml,
      actions,
    });

    const bodyEl = document.getElementById('modal-body');
    const nameInp = document.getElementById('ve-name-input');
    const searchInp = document.getElementById('ve-search-input');

    if (nameInp) {
      nameInp.addEventListener('input', (e) => { veladaName = e.target.value; });
    }
    if (searchInp) {
      searchInp.addEventListener('input', (e) => {
        searchFilter = e.target.value;
        const listEl = document.getElementById('velada-match-list');
        if (listEl) listEl.innerHTML = buildChecklistHtml();
      });
    }

    bodyEl.onclick = (e) => {
      const btn = e.target.closest('[data-ve]');
      if (!btn) return;
      const act = btn.dataset.ve;
      if (act === 'preset') {
        veladaName = btn.dataset.val || '';
        if (nameInp) nameInp.value = veladaName;
      } else if (act === 'pick-day') {
        const iso = btn.dataset.iso || '';
        const list = dayBucketsMap.get(iso) || [];
        const allPicked = list.every((m) => selectedIds.has(m.id));
        list.forEach((m) => {
          if (allPicked) selectedIds.delete(m.id);
          else selectedIds.add(m.id);
        });
        if (!veladaName.trim()) {
          veladaName = `Velada · ${formatSessionDateLabel(iso, { shortWeekday: true })}`;
        }
        renderModal();
      } else if (act === 'toggle-match') {
        const mid = btn.dataset.id;
        if (selectedIds.has(mid)) selectedIds.delete(mid);
        else selectedIds.add(mid);
        const listEl = document.getElementById('velada-match-list');
        if (listEl) listEl.innerHTML = buildChecklistHtml();
        const cntEl = document.getElementById('ve-count-pill');
        if (cntEl) cntEl.textContent = `${selectedIds.size} ${selectedIds.size === 1 ? 'seleccionada' : 'seleccionadas'}`;
      }
    };
  };

  renderModal();
}

function renderHistoryMatchCardHtml(m, globalRatings, { nestedInGroup = false, hideDate = false, showVeladaBadge = false } = {}) {
  const g = getGameById(m.gameId);
  const outerCls = nestedInGroup
    ? 'session-match-item overflow-hidden'
    : 'card-pro rounded-[22px] overflow-hidden anim-in';

  return `
    <article class="${outerCls}">
      <div class="flex">
        <div class="w-1.5 shrink-0" style="background: linear-gradient(180deg, ${g.color}, ${g.color2 || g.color});"></div>
        <div class="flex-1 p-3.5 sm:p-4 min-w-0">
          <!-- Cabecera a ancho completo -->
          <div class="flex items-start gap-3 min-w-0">
            <div class="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border" style="background:${g.color}14; border-color:${g.color}28; color:${g.color};">
              ${gameIconSvg(g.icon, 'w-5 h-5')}
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-start justify-between gap-2">
                <h3 class="font-display text-[15px] font-extrabold text-ink dark:text-white leading-tight">${esc(m.gameName)}</h3>
                <div class="flex items-center gap-1 shrink-0">
                  ${m.topScore !== null ? `<span class="px-2 py-0.5 rounded-lg bg-amber-500/14 border border-amber-500/20 text-amber-800 dark:text-amber-300 text-[11px] font-extrabold tabular-nums">${m.topScore} pts</span>` : ''}
                  ${m.pendingSync ? `<span class="px-1.5 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-[9.5px] font-extrabold uppercase tracking-wider">Pendiente</span>` : ''}
                </div>
              </div>
              <div class="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-inkMuted dark:text-white/60">
                ${!hideDate
                  ? `<span class="font-semibold tabular-nums" style="white-space:nowrap;">${esc(formatDisplayDate(m.date, m.createdAtMs))}${m.duration ? ` · ${m.duration} min` : ''}</span>`
                  : (m.duration ? `<span class="font-semibold tabular-nums" style="white-space:nowrap;">${m.duration} min</span>` : '')}
                ${showVeladaBadge && m.meta?.veladaId ? `
                  <button type="button" data-action="edit-velada" data-velada-id="${esc(m.meta.veladaId)}" class="velada-tag-pill btn-tap">
                    <span>🌙 ${esc(m.meta.veladaName || 'Velada')}</span>
                  </button>
                ` : ''}
                ${m.extraLabel ? `<span class="px-2 py-0.5 rounded-lg bg-black/[0.045] dark:bg-white/[0.08] text-[10.5px] font-semibold text-inkMuted dark:text-white/70">${esc(m.extraLabel)}</span>` : ''}
              </div>
            </div>
          </div>

          <!-- Jugadores -->
          <div class="mt-3 pt-2.5 border-t border-black/[0.05] dark:border-white/[0.06] flex flex-wrap gap-1.5">
            ${(m.players || []).map((pl) => {
              const rInfo = globalRatings.byMatch[m.id]?.[normName(pl.name)] || null;
              const dCls = rInfo ? (rInfo.delta > 0 ? 'is-pos' : rInfo.delta < 0 ? 'is-neg' : 'is-flat') : '';
              const dTxt = rInfo ? (rInfo.hitCap && rInfo.delta === 0 ? '+0' : (rInfo.delta > 0 ? `+${rInfo.delta}` : `${rInfo.delta}`)) : '';
              const dTitle = rInfo ? `Rating: ${formatRatingNote(rInfo.before)} → ${formatRatingNote(rInfo.after)} (${formatRatingDelta(rInfo.delta, rInfo.hitCap)} pts)` : '';
              return `
              <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs border ${
                pl.winner
                  ? 'bg-gradient-to-r from-amber-50 to-amber-50/40 dark:from-amber-500/15 dark:to-amber-500/5 border-amber-400/40 text-ink dark:text-white font-bold'
                  : 'bg-canvas/75 dark:bg-surfaceDarkAlt border-black/[0.06] dark:border-white/[0.08] text-ink dark:text-white/85 font-medium'
              }">
                ${pl.winner
                  ? `<svg class="w-3.5 h-3.5 text-goldBrand shrink-0" viewBox="0 0 24 24" fill="currentColor"><path d="M3 17 5 7l5 4 2-6 2 6 5-4 2 10H3Z"/></svg>`
                  : `<span class="text-[10px] font-bold text-inkMuted/70 dark:text-white/40">#${pl.rank || ''}</span>`}
                <span class="w-2 h-2 rounded-full shrink-0" style="background:${getPlayerColor(pl.name)};"></span>
                <span>${esc(pl.name)}</span>
                ${pl.score !== null && pl.score !== undefined ? `<strong class="tabular-nums text-emeraldBrand dark:text-emerald-400">${pl.score}</strong>` : ''}
                ${rInfo ? `<span class="rating-delta-chip ${dCls}" title="${esc(dTitle)}">${dTxt}</span>` : ''}
                ${pl.tag ? `<span class="text-[10px] px-1.5 py-0.5 rounded-md bg-black/[0.05] dark:bg-white/10 text-inkMuted dark:text-white/60">${esc(pl.tag)}</span>` : ''}
              </span>
            `;
            }).join('')}
          </div>

          ${Array.isArray(m.meta?.breakdown) && m.meta.breakdown.length > 0 ? `
            <div class="mt-2.5">
              <button type="button" data-action="view-harmonies-breakdown" data-id="${esc(m.id)}"
                class="btn-tap inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold" style="background:${g.color}18; color:${g.color};">
                Ver desglose por categorías →
              </button>
            </div>
          ` : ''}
          ${m.notes ? `<p class="mt-2.5 text-xs text-inkMuted dark:text-white/60 italic bg-canvas/60 dark:bg-surfaceDarkAlt/60 rounded-xl px-3 py-2 border-l-2 border-emeraldBrand/45">${esc(m.notes)}</p>` : ''}

          <!-- Barra de acciones inferior ligera sin cajas -->
          <div class="mt-2.5 pt-2 border-t border-black/[0.05] dark:border-white/[0.06] grid grid-cols-4 gap-1">
            <button type="button" data-action="share-match-png" data-id="${esc(m.id)}"
              class="btn-tap history-action-btn is-blue" title="Exportar tarjeta PNG" aria-label="Compartir PNG">
              <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/>
              </svg>
              <span>PNG</span>
            </button>
            <button type="button" data-action="edit-match" data-id="${esc(m.id)}"
              class="btn-tap history-action-btn is-amber" title="Editar partida" aria-label="Editar partida">
              <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>
              </svg>
              <span>Editar</span>
            </button>
            <button type="button" data-action="rematch-match" data-id="${esc(m.id)}"
              class="btn-tap history-action-btn is-emerald" title="Revancha (cargar juego y jugadores)" aria-label="Revancha">
              <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>
              </svg>
              <span>Repetir</span>
            </button>
            <button type="button" data-action="delete-match" data-id="${esc(m.id)}"
              class="btn-tap history-action-btn is-danger" title="Eliminar partida" aria-label="Eliminar">
              <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
              </svg>
              <span>Borrar</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  `;
}

function buildHistoryDynamicHtml() {
  const globalRatings = computeRatingSystem(matchHistory, { includeTimeline: false, maxHistory: 0 });
  const rawProfKey = normName(uiState.historyProfileKey);
  const isAllMode = !rawProfKey || rawProfKey === SHELF_HOME_KEY;
  const activePlayerKey = isAllMode ? null : rawProfKey;
  const isGroupedMode = uiState.historyGroupMode !== 'flat';

  const playerBaseMatches = activePlayerKey
    ? matchHistory.filter((m) => (m.players || []).some((p) => normName(p.name) === activePlayerKey))
    : matchHistory;

  const usedGameIds = [...new Set(playerBaseMatches.map((m) => m.gameId))];
  if (uiState.historyFilterGame !== 'all' && !usedGameIds.includes(uiState.historyFilterGame)) {
    uiState.historyFilterGame = 'all';
  }

  const filtered = playerBaseMatches.filter((m) => {
    if (uiState.historyFilterGame !== 'all' && m.gameId !== uiState.historyFilterGame) return false;
    if (uiState.historySearch.trim()) {
      const q = uiState.historySearch.trim().toLowerCase();
      const blob = `${m.gameName} ${m.winnerLabel} ${m.extraLabel} ${m.notes} ${m.meta?.veladaName || ''} ${(m.players || []).map((p) => `${p.name} ${p.tag}`).join(' ')}`.toLowerCase();
      if (!blob.includes(q)) return false;
    }
    return true;
  });

  const limit = Math.max(30, Number(uiState.historyLimit) || 30);
  const visibleSlice = filtered.slice(0, limit);
  const remaining = Math.max(0, filtered.length - visibleSlice.length);

  const allGroups = buildHistoryTimelineGroups(filtered);
  const veladasCount = allGroups.filter((g) => g.kind === 'velada').length;
  const multiDayCount = allGroups.filter((g) => g.kind === 'day' && g.matches.length >= 2).length;
  const hasAnyGroups = veladasCount > 0 || multiDayCount > 0;
  const visibleGroups = buildHistoryTimelineGroups(visibleSlice);

  const filterChips = usedGameIds.length > 0 ? `
    <div class="scroll-strip no-scrollbar">
      <button type="button" data-action="filter-history-game" data-val="all"
        class="btn-tap shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border ${uiState.historyFilterGame === 'all' ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent shadow-xs' : 'pill-chip text-ink dark:text-white/80'}">
        Todos (${playerBaseMatches.length})
      </button>
      ${usedGameIds.map((gid) => {
        const g = getGameById(gid);
        const active = uiState.historyFilterGame === gid;
        return `
          <button type="button" data-action="filter-history-game" data-val="${esc(gid)}"
            class="btn-tap shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1.5 ${active ? 'text-white border-transparent shadow-xs' : 'pill-chip text-ink dark:text-white/80'}"
            style="${active ? `background:${g.color};` : ''}">
            <span class="w-2 h-2 rounded-full" style="background:${active ? '#fff' : g.color}"></span>
            <span>${esc(g.name)}</span>
          </button>
        `;
      }).join('')}
    </div>
  ` : '';

  const toolbarHtml = matchHistory.length > 0 ? `
    <div class="flex items-center justify-between gap-2 px-0.5">
      <button type="button" data-action="create-velada"
        class="btn-tap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-pine dark:bg-emeraldBrand text-white text-[11px] font-extrabold shadow-xs shrink-0">
        <svg class="w-3 h-3 text-amber-300 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
        <span>+ Velada</span>
        ${veladasCount > 0 ? `<span class="px-1.5 py-0.5 rounded-md bg-white/18 text-[9.5px] tabular-nums leading-none">${veladasCount}</span>` : ''}
      </button>

      ${hasAnyGroups ? `
        <div class="seg-control bg-white dark:bg-surfaceDarkAlt border border-[#E2DACE] dark:border-white/12 shrink-0" data-seg-id="history-group-mode">
          <span class="seg-thumb seg-thumb-pine"></span>
          <button type="button" data-action="set-history-group-mode" data-val="sessions" data-seg-active="${isGroupedMode ? 'true' : 'false'}"
            class="seg-btn btn-tap px-2.5 py-1 rounded-lg text-[10.5px] font-extrabold ${isGroupedMode ? 'text-white' : 'text-inkMuted dark:text-white/65'}">
            Días
          </button>
          <button type="button" data-action="set-history-group-mode" data-val="flat" data-seg-active="${!isGroupedMode ? 'true' : 'false'}"
            class="seg-btn btn-tap px-2.5 py-1 rounded-lg text-[10.5px] font-extrabold ${!isGroupedMode ? 'text-white' : 'text-inkMuted dark:text-white/65'}">
            Lista
          </button>
        </div>
      ` : ''}
    </div>
  ` : '';

  // ==================== VISTA INDIVIDUAL: REGISTRO DE GANANCIA / PÉRDIDA DEL JUGADOR ====================
  if (activePlayerKey) {
    const rSt = globalRatings.byKey[activePlayerKey] || null;
    const samplePlayer = playerBaseMatches
      .flatMap((m) => m.players || [])
      .find((p) => normName(p.name) === activePlayerKey);
    const displayName = rSt?.name || samplePlayer?.name || playerProfiles[activePlayerKey]?.name || activePlayerKey;
    const tierInfo = rSt ? getRatingTierInfo(rSt.points) : null;

    let viewWins = 0;
    let viewNetDelta = 0;
    let viewRatedCount = 0;
    filtered.forEach((m) => {
      const me = (m.players || []).find((p) => normName(p.name) === activePlayerKey);
      if (me?.winner) viewWins += 1;
      const rInfo = globalRatings.byMatch[m.id]?.[activePlayerKey];
      if (rInfo) {
        viewNetDelta += rInfo.delta;
        viewRatedCount += 1;
      }
    });
    const viewWr = filtered.length > 0 ? Math.round((viewWins / filtered.length) * 100) : 0;
    const netLabel = viewRatedCount > 0
      ? `${viewNetDelta > 0 ? '+' : ''}${viewNetDelta} pts`
      : 'Sin rating';
    const netColor = viewRatedCount === 0
      ? 'text-white/65'
      : (viewNetDelta > 0 ? 'text-emerald-300' : viewNetDelta < 0 ? 'text-rose-300' : 'text-white/80');
    const gameScopeObj = uiState.historyFilterGame !== 'all' ? getGameById(uiState.historyFilterGame) : null;

    const playerHeroHtml = `
      <div class="ranking-arena-hero cover-sheen rounded-[24px] p-4 text-white border border-white/10 anim-in">
        <div class="flex items-center justify-between gap-3 relative z-10">
          <div class="flex items-center gap-3 min-w-0">
            <span class="podium-avatar-glow" style="--glow-col:${getPlayerColor(displayName)};">
              ${renderPlayerAvatarHtml(displayName, 'w-11 h-11 text-sm ring-2 ring-white/25 relative z-10')}
            </span>
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="font-display text-base font-extrabold truncate">${esc(displayName)}</span>
                ${rSt?.rank ? `<span class="px-1.5 py-0.5 rounded-lg bg-white/12 border border-white/15 text-[10px] font-extrabold tabular-nums">#${rSt.rank}</span>` : ''}
                ${tierInfo ? `<span class="tier-pill is-on-dark" style="color:${tierInfo.color};">${esc(tierInfo.label)}</span>` : ''}
                ${rSt && rSt.currentStreak >= 2 ? renderStreakPillHtml(rSt.currentStreak, { onDark: true }) : ''}
              </div>
              <div class="text-[11px] text-white/70 truncate mt-0.5">
                ${gameScopeObj ? `Registro en ${esc(gameScopeObj.name)}` : 'Historial de ganancias y pérdidas por partida'}
              </div>
            </div>
          </div>
          ${rSt ? `
            <button type="button" data-action="open-player-rating-detail" data-key="${esc(activePlayerKey)}"
              class="btn-tap px-3 py-1.5 rounded-2xl bg-black/30 hover:bg-black/40 border border-white/15 text-center shrink-0" title="Abrir Radiografía completa">
              <div class="font-display text-xl font-extrabold text-amber-300 tabular-nums leading-none">${rSt.note}</div>
              <div class="text-[9.5px] font-bold text-white/60 tabular-nums mt-0.5">${rSt.points} pts</div>
            </button>
          ` : ''}
        </div>

        <div class="mt-3 league-pulse-grid relative z-10">
          <div class="league-pulse-item">
            <div class="text-[9px] font-bold uppercase tracking-wider text-white/50 truncate">Partidas</div>
            <div class="text-xs font-extrabold text-white tabular-nums mt-0.5">${filtered.length} ${filtered.length === 1 ? 'jugada' : 'jugadas'}</div>
          </div>
          <div class="league-pulse-item">
            <div class="text-[9px] font-bold uppercase tracking-wider text-white/50 truncate">Victorias</div>
            <div class="text-xs font-extrabold text-amber-200 tabular-nums mt-0.5">${viewWins}V · ${viewWr}%</div>
          </div>
          <div class="league-pulse-item">
            <div class="text-[9px] font-bold uppercase tracking-wider text-white/50 truncate">Balance Elo</div>
            <div class="text-xs font-extrabold ${netColor} tabular-nums mt-0.5">${netLabel}</div>
          </div>
        </div>
      </div>
    `;

    const renderLedgerRowHtml = (m) => {
      const g = getGameById(m.gameId);
      const me = (m.players || []).find((p) => normName(p.name) === activePlayerKey);
      const rInfo = globalRatings.byMatch[m.id]?.[activePlayerKey] || null;
      const isExp = uiState.expandedHistoryLedgerId === m.id;
      const dCls = rInfo ? (rInfo.delta > 0 ? 'is-pos' : rInfo.delta < 0 ? 'is-neg' : 'is-flat') : 'is-flat';
      const dTxt = rInfo ? formatRatingDelta(rInfo.delta, rInfo.hitCap) : (getMatchScoringType(m) === 'coop' ? 'Coop' : 'Solo');
      const oppNames = (m.players || []).filter((p) => normName(p.name) !== activePlayerKey).map((p) => p.name);
      const oppTxt = oppNames.length === 0
        ? 'Solitario'
        : (oppNames.length === 1 ? `vs ${oppNames[0]}` : `Mesa de ${oppNames.length + 1}`);
      const rankTr = rInfo ? getRankTransitionInfo(rInfo.rankBefore, rInfo.rankAfter) : null;
      const rankBadgeHtml = rInfo ? renderRankChangeBadgeHtml(rInfo.rankBefore, rInfo.rankAfter) : '';
      const subParts = [formatDisplayDate(m.date, m.createdAtMs)];
      if (rInfo?.weightLabel) subParts.push(rInfo.weightLabel);
      if (rInfo?.marginTag && rInfo.marginTag !== oppTxt) subParts.push(rInfo.marginTag);
      else if (!rInfo?.marginTag && m.extraLabel) subParts.push(m.extraLabel);
      subParts.push(oppTxt);

      return `
        <div class="hairline-row">
          <button type="button" data-action="toggle-ledger-match" data-id="${esc(m.id)}" class="ledger-row-btn">
            <div class="flex items-center justify-between gap-2.5">
              <div class="flex items-center gap-2.5 min-w-0">
                <span class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border" style="background:${g.color}15; border-color:${g.color}28; color:${g.color};">
                  ${gameIconSvg(g.icon, 'w-4 h-4')}
                </span>
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5 min-w-0">
                    ${me?.winner ? `<svg class="w-3.5 h-3.5 text-goldBrand shrink-0" viewBox="0 0 24 24" fill="currentColor"><path d="M3 17 5 7l5 4 2-6 2 6 5-4 2 10H3Z"/></svg>` : ''}
                    <span class="text-xs sm:text-sm font-extrabold text-ink dark:text-white truncate">${esc(m.gameName)}</span>
                    ${me?.score !== null && me?.score !== undefined ? `<span class="text-[11px] font-extrabold text-emeraldBrand dark:text-emerald-400 tabular-nums shrink-0">${me.score} pts</span>` : ''}
                    ${m.pendingSync ? `<span class="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[9px] font-extrabold uppercase shrink-0">Pend.</span>` : ''}
                  </div>
                  <div class="text-[10.5px] text-inkMuted dark:text-white/55 truncate mt-0.5">
                    ${esc(subParts.join(' · '))}
                  </div>
                </div>
              </div>
              <div class="flex flex-col items-end shrink-0">
                <span class="rating-delta-chip is-lg ${dCls}">${esc(dTxt)}</span>
                <div class="text-[10px] font-bold text-inkMuted dark:text-white/50 tabular-nums mt-0.5 whitespace-nowrap">
                  ${rInfo ? `${formatRatingNote(rInfo.before)} → <strong class="text-ink dark:text-white">${formatRatingNote(rInfo.after)}</strong>` : 'Sin rating'}
                </div>
                ${rankBadgeHtml}
              </div>
            </div>
          </button>

          ${isExp ? `
            <div class="ledger-row-expand space-y-2.5 anim-in">
              ${rankTr ? `
                <div class="rank-change-banner ${rankTr.becameLeader ? 'is-leader' : (rankTr.promoted ? 'is-up' : 'is-down')}">
                  <span class="truncate">${rankTr.becameLeader ? '▲ Sube al liderato' : (rankTr.promoted ? '▲ Sube de puesto' : '▼ Baja de puesto')}</span>
                  <span class="shrink-0 font-extrabold tabular-nums whitespace-nowrap">#${rankTr.prev} → #${rankTr.next}</span>
                </div>
              ` : ''}
              <div class="flex flex-wrap gap-1.5">
                ${(m.players || []).map((pl) => {
                  const plR = globalRatings.byMatch[m.id]?.[normName(pl.name)] || null;
                  const plCls = plR ? (plR.delta > 0 ? 'is-pos' : plR.delta < 0 ? 'is-neg' : 'is-flat') : '';
                  const plTxt = plR ? (plR.delta > 0 ? `+${plR.delta}` : `${plR.delta}`) : '';
                  return `
                    <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[11px] border ${
                      pl.winner
                        ? 'bg-amber-50/80 dark:bg-amber-500/12 border-amber-400/40 text-ink dark:text-white font-bold'
                        : 'bg-canvas/75 dark:bg-surfaceDarkAlt border-black/[0.06] dark:border-white/[0.08] text-ink dark:text-white/80 font-medium'
                    }">
                      <span class="w-2 h-2 rounded-full shrink-0" style="background:${getPlayerColor(pl.name)};"></span>
                      <span>${esc(pl.name)}</span>
                      ${pl.score !== null && pl.score !== undefined ? `<strong class="tabular-nums text-emeraldBrand dark:text-emerald-400">${pl.score}</strong>` : ''}
                      ${plR ? `<span class="rating-delta-chip ${plCls}">${plTxt}</span>` : ''}
                    </span>
                  `;
                }).join('')}
              </div>
              ${Array.isArray(m.meta?.breakdown) && m.meta.breakdown.length > 0 ? `
                <button type="button" data-action="view-harmonies-breakdown" data-id="${esc(m.id)}"
                  class="btn-tap inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold" style="background:${g.color}18; color:${g.color};">
                  Ver desglose por categorías →
                </button>
              ` : ''}
              ${m.notes ? `<p class="text-[11px] text-inkMuted dark:text-white/60 italic bg-canvas/60 dark:bg-surfaceDarkAlt/60 rounded-xl px-2.5 py-1.5 border-l-2 border-emeraldBrand/45">${esc(m.notes)}</p>` : ''}
              <div class="grid grid-cols-4 gap-1 pt-0.5">
                <button type="button" data-action="share-match-png" data-id="${esc(m.id)}" class="btn-tap history-action-btn is-blue">
                  <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>
                  <span>PNG</span>
                </button>
                <button type="button" data-action="edit-match" data-id="${esc(m.id)}" class="btn-tap history-action-btn is-amber">
                  <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
                  <span>Editar</span>
                </button>
                <button type="button" data-action="rematch-match" data-id="${esc(m.id)}" class="btn-tap history-action-btn is-emerald">
                  <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
                  <span>Repetir</span>
                </button>
                <button type="button" data-action="delete-match" data-id="${esc(m.id)}" class="btn-tap history-action-btn is-danger">
                  <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                  <span>Borrar</span>
                </button>
              </div>
            </div>
          ` : ''}
        </div>
      `;
    };

    const calcPlayerGroupSummary = (matches) => {
      let sWins = 0, sLosses = 0, sNet = 0, sRated = 0;
      matches.forEach((m) => {
        const me = (m.players || []).find((p) => normName(p.name) === activePlayerKey);
        if (me?.winner) sWins += 1;
        else sLosses += 1;
        const ri = globalRatings.byMatch[m.id]?.[activePlayerKey];
        if (ri) { sNet += ri.delta; sRated += 1; }
      });
      const sCls = sRated === 0 ? 'is-flat' : (sNet > 0 ? 'is-pos' : sNet < 0 ? 'is-neg' : 'is-flat');
      const sTxt = sRated > 0 ? `${sNet > 0 ? '+' : ''}${sNet} pts` : `${matches.length}p`;
      return { sWins, sLosses, sNet, sRated, sCls, sTxt };
    };

    const ledgerContentHtml = isGroupedMode
      ? visibleGroups.map((grp) => {
          if (grp.kind === 'velada') {
            const sm = calcPlayerGroupSummary(grp.matches);
            return `
              <div class="ledger-velada-sep">
                <div class="flex items-center gap-1.5 min-w-0 text-[10.5px]">
                  <span class="px-1.5 py-0.5 rounded-md bg-amber-400/20 border border-amber-300/35 text-amber-200 text-[9px] font-extrabold uppercase tracking-wider shrink-0">Velada</span>
                  <span class="font-extrabold text-white truncate">${esc(grp.name)}</span>
                  <span class="font-semibold text-white/65 tabular-nums shrink-0">· ${sm.sWins}V–${sm.sLosses}D</span>
                </div>
                <span class="podium-delta ${sm.sCls} shrink-0">${esc(sm.sTxt)}</span>
              </div>
              ${grp.matches.map(renderLedgerRowHtml).join('')}
            `;
          }
          if (grp.matches.length < 2) {
            return renderLedgerRowHtml(grp.matches[0]);
          }
          const sm = calcPlayerGroupSummary(grp.matches);
          return `
            <div class="ledger-session-sep">
              <div class="flex items-center gap-1.5 min-w-0 text-[10.5px]">
                <span class="font-extrabold text-ink dark:text-white truncate">${esc(formatSessionDateLabel(grp.dateIso, { shortWeekday: true }))}</span>
                <span class="font-semibold text-inkMuted dark:text-white/55 tabular-nums shrink-0">· ${grp.matches.length}p · ${sm.sWins}V–${sm.sLosses}D</span>
              </div>
              <span class="rating-delta-chip ${sm.sCls} shrink-0">${esc(sm.sTxt)}</span>
            </div>
            ${grp.matches.map(renderLedgerRowHtml).join('')}
          `;
        }).join('')
      : visibleSlice.map(renderLedgerRowHtml).join('');

    const ledgerRowsHtml = visibleSlice.length > 0 ? `
      <div class="card-pro rounded-[24px] px-3.5 py-2 anim-in">
        <div class="flex items-center justify-between gap-2 pb-2 mb-0.5 border-b border-black/[0.05] dark:border-white/[0.06] px-0.5">
          <span class="text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Registro de partidas</span>
          <span class="text-[10.5px] font-semibold text-inkMuted dark:text-white/50">Toca una fila para acciones</span>
        </div>
        <div class="hairline-list">
          ${ledgerContentHtml}
        </div>
      </div>
    ` : `
      <div class="card-pro rounded-[24px] border-dashed p-8 text-center anim-in">
        <p class="text-xs font-semibold text-inkMuted dark:text-white/60">
          Ninguna partida de ${esc(displayName)} coincide con este filtro.
        </p>
      </div>
    `;

    const loadMoreHtml = remaining > 0 ? `
      <div class="pt-1 text-center">
        <button type="button" data-action="load-more-history"
          class="btn-tap w-full sm:w-auto px-5 py-2.5 rounded-2xl card-pro hover:border-emeraldBrand/45 text-xs font-extrabold text-ink dark:text-white tabular-nums">
          Cargar más partidas (${remaining} ${remaining === 1 ? 'restante' : 'restantes'})
        </button>
      </div>
    ` : '';

    return `
      ${playerHeroHtml}
      ${filterChips}
      ${toolbarHtml}
      ${ledgerRowsHtml}
      ${loadMoreHtml}
    `;
  }

  // ==================== VISTA INICIO (TODOS): VELADAS MANUALES + DÍAS DISCRETOS ====================
  const renderManualVeladaCardHtml = (grp) => {
    const isCollapsed = Boolean(uiState.collapsedVeladaIds?.[grp.id]);
    const isLive = Boolean(activeVelada && activeVelada.id === grp.id);
    const totalMins = grp.matches.reduce((sum, m) => sum + (Number(m.duration) || 0), 0);
    const durText = formatSessionDuration(totalMins);
    const dateSpan = formatVeladaDateSpan(grp.matches);
    const uniquePlayers = new Set();
    grp.matches.forEach((m) => (m.players || []).forEach((p) => { const k = normName(p.name); if (k) uniquePlayers.add(k); }));
    const mvp = computeSessionMvp(grp.matches);

    let mvpHtml = '';
    if (mvp?.kind === 'mvp') {
      mvpHtml = `
        <span class="session-mvp-pill" title="MVP de la velada: ${esc(mvp.name)} (${mvp.wins}V)">
          ${renderPlayerAvatarHtml(mvp.name, 'w-5 h-5 text-[8.5px] ring-1 ring-amber-300/60')}
          <span class="truncate">${esc(mvp.name)}</span>
          <span class="text-amber-300 tabular-nums shrink-0">${mvp.wins}V</span>
        </span>
      `;
    } else if (mvp?.kind === 'tie') {
      mvpHtml = `
        <span class="session-mvp-pill is-neutral" title="Empate en victorias (${mvp.names.join(', ')})">
          <span class="truncate">Empate · ${mvp.wins}V</span>
        </span>
      `;
    } else if (mvp?.kind === 'coop') {
      mvpHtml = `
        <span class="session-mvp-pill is-neutral">
          <span>Equipo · ${mvp.wins}/${mvp.total}</span>
        </span>
      `;
    }

    const collapsedGamesPreview = isCollapsed ? `
      <div class="mt-2 pt-2 border-t border-white/10 flex flex-wrap items-center gap-1.5">
        ${grp.matches.slice(0, 6).map((m) => {
          const g = getGameById(m.gameId);
          return `
            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/10 text-[10px] font-bold text-white/85">
              <span class="w-1.5 h-1.5 rounded-full shrink-0" style="background:${g.color};"></span>
              <span class="truncate max-w-[130px]">${esc(getCompactGameName(g))}</span>
            </span>
          `;
        }).join('')}
        ${grp.matches.length > 6 ? `<span class="text-[10px] font-bold text-white/60">+${grp.matches.length - 6}</span>` : ''}
      </div>
    ` : '';

    return `
      <section class="session-group-card anim-in">
        <div class="velada-hdr-wrap">
          <button type="button" data-action="toggle-velada-collapse" data-velada-id="${esc(grp.id)}" class="velada-hdr-main btn-tap">
            <div class="flex items-center gap-1.5 min-w-0">
              <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-400/20 border border-amber-300/35 text-[9px] font-extrabold uppercase tracking-[0.12em] text-amber-200 shrink-0">
                ${isLive ? `<span class="w-1.5 h-1.5 rounded-full bg-amber-300 animate-pulse"></span>` : ''}
                <span>Velada</span>
              </span>
              <span class="font-display text-sm font-extrabold text-white truncate">${esc(grp.name)}</span>
            </div>
            <div class="text-[11px] font-semibold text-white/70 tabular-nums mt-1 truncate">
              ${esc(dateSpan)} · ${grp.matches.length} ${grp.matches.length === 1 ? 'partida' : 'partidas'}${durText ? ` · ${durText}` : ''}${uniquePlayers.size >= 3 ? ` · ${uniquePlayers.size} jug.` : ''}
            </div>
            ${collapsedGamesPreview}
          </button>

          <div class="velada-hdr-actions">
            ${mvpHtml}
            <button type="button" data-action="edit-velada" data-velada-id="${esc(grp.id)}"
              class="btn-tap w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white/85 shrink-0"
              title="Editar velada" aria-label="Editar velada">
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
            </button>
            <button type="button" data-action="toggle-velada-collapse" data-velada-id="${esc(grp.id)}"
              class="btn-tap w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white/80 shrink-0"
              aria-label="Desplegar o plegar velada">
              <svg class="w-3.5 h-3.5 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="transform: rotate(${isCollapsed ? '0deg' : '180deg'});">
                <path d="m6 9 6 6 6-6"/>
              </svg>
            </button>
          </div>
        </div>

        ${!isCollapsed ? `
          <div class="session-body space-y-2">
            ${grp.matches.map((m) => renderHistoryMatchCardHtml(m, globalRatings, { nestedInGroup: true, hideDate: false, showVeladaBadge: false })).join('')}
          </div>
        ` : ''}
      </section>
    `;
  };

  const renderDaySessionCardHtml = (grp) => {
    const isCollapsed = Boolean(uiState.collapsedSessionDates?.[grp.dateIso]);
    const totalMins = grp.matches.reduce((sum, m) => sum + (Number(m.duration) || 0), 0);
    const durText = formatSessionDuration(totalMins);

    return `
      <section class="day-session-card anim-in">
        <button type="button" data-action="toggle-session-collapse" data-date="${esc(grp.dateIso)}"
          class="day-session-hdr btn-tap ${isCollapsed ? 'is-collapsed' : ''}">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-2 h-2 rounded-full bg-emeraldBrand shrink-0"></span>
            <span class="font-display text-xs font-extrabold text-ink dark:text-white truncate">
              ${esc(formatSessionDateLabel(grp.dateIso))}
            </span>
            <span class="text-[11px] font-semibold text-inkMuted dark:text-white/55 tabular-nums shrink-0">
              · ${grp.matches.length} partidas${durText ? ` · ${durText}` : ''}
            </span>
          </div>
          <svg class="w-3.5 h-3.5 text-inkMuted dark:text-white/50 shrink-0 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" style="transform: rotate(${isCollapsed ? '0deg' : '180deg'});">
            <path d="m6 9 6 6 6-6"/>
          </svg>
        </button>

        ${!isCollapsed ? `
          <div class="day-session-body space-y-2">
            ${grp.matches.map((m) => renderHistoryMatchCardHtml(m, globalRatings, { nestedInGroup: true, hideDate: true, showVeladaBadge: false })).join('')}
          </div>
        ` : ''}
      </section>
    `;
  };

  const cardsHtml = visibleSlice.length > 0
    ? (isGroupedMode
        ? visibleGroups.map((grp) => {
            if (grp.kind === 'velada') return renderManualVeladaCardHtml(grp);
            if (grp.matches.length >= 2) return renderDaySessionCardHtml(grp);
            return renderHistoryMatchCardHtml(grp.matches[0], globalRatings, { nestedInGroup: false, hideDate: false, showVeladaBadge: false });
          }).join('')
        : visibleSlice.map((m) => renderHistoryMatchCardHtml(m, globalRatings, { nestedInGroup: false, hideDate: false, showVeladaBadge: true })).join(''))
    : `
      <div class="card-pro rounded-[26px] border-dashed p-9 text-center anim-in">
        <div class="w-12 h-12 mx-auto rounded-2xl bg-canvas dark:bg-surfaceDarkAlt flex items-center justify-center text-inkMuted dark:text-white/50 mb-3">
          ${gameIconSvg('dice', 'w-6 h-6')}
        </div>
        <h3 class="font-display text-base font-extrabold text-ink dark:text-white">${matchHistory.length === 0 ? 'Aún no hay partidas registradas' : 'Ninguna partida coincide con el filtro'}</h3>
        <p class="text-xs text-inkMuted dark:text-white/60 mt-1 max-w-xs mx-auto leading-relaxed">
          ${matchHistory.length === 0 ? 'Registra tu primera partida en menos de 10 segundos y empezarán a aparecer aquí tus estadísticas e insignias.' : 'Prueba a cambiar el juego seleccionado o limpia el buscador.'}
        </p>
        ${matchHistory.length === 0 ? `<button type="button" data-nav="log" class="btn-tap btn-primary-pro mt-4 px-4 py-2.5 rounded-xl text-white text-xs font-bold">Registrar primera partida</button>` : ''}
      </div>
    `;

  const loadMoreHtml = remaining > 0 ? `
    <div class="pt-1 text-center">
      <button type="button" data-action="load-more-history"
        class="btn-tap w-full sm:w-auto px-5 py-2.5 rounded-2xl card-pro hover:border-emeraldBrand/45 text-xs font-extrabold text-ink dark:text-white tabular-nums">
        Cargar más partidas (${remaining} ${remaining === 1 ? 'restante' : 'restantes'})
      </button>
    </div>
  ` : '';

  return `
    ${filterChips}
    ${toolbarHtml}
    <div class="space-y-3 stagger-list">${cardsHtml}</div>
    ${loadMoreHtml}
  `;
}

function updateHistoryDynamicRegion() {
  const region = document.getElementById('history-dynamic-region');
  if (region) {
    region.innerHTML = buildHistoryDynamicHtml();
    requestAnimationFrame(syncSegmentedControls);
  } else {
    renderHistoryTab();
  }
}

function renderHistoryTab() {
  const container = document.getElementById('view-history');

  const pendingCount = getPendingSyncCount();
  const hasSheetsUrl = Boolean(syncState.apiUrl || getSavedSheetsUrl());
  const syncBar = pendingCount > 0 && hasSheetsUrl
    ? `
      <div class="px-3.5 py-2.5 rounded-2xl bg-amber-500/14 border border-amber-500/35 flex items-center justify-between gap-2 text-xs text-amber-900 dark:text-amber-200 font-semibold">
        <span class="flex items-center gap-2 min-w-0">
          <span class="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0"></span>
          <span class="truncate">${pendingCount} ${pendingCount === 1 ? 'cambio pendiente' : 'cambios pendientes'} de subir a Sheets</span>
        </span>
        <button type="button" data-action="refresh-sheets" ${syncState.isLoading ? 'disabled' : ''}
          class="btn-tap shrink-0 px-2.5 py-1 rounded-xl bg-amber-600 text-white font-bold text-[11px] flex items-center gap-1 shadow-2xs">
          <svg class="w-3.5 h-3.5 ${syncState.isLoading ? 'spin-fast' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>
          <span>${syncState.isLoading ? 'Subiendo' : 'Subir ahora'}</span>
        </button>
      </div>
    `
    : syncState.connected
      ? `
        <div class="px-3.5 py-2.5 rounded-2xl bg-emeraldBrand/10 border border-emeraldBrand/20 flex items-center justify-between gap-2 text-xs text-emeraldBrand dark:text-emerald-300 font-semibold">
          <span class="flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-emeraldBrand shadow-[0_0_6px_rgba(34,117,84,0.7)]"></span>
            <span>Sincronizado con Sheets · ${matchHistory.length} ${matchHistory.length === 1 ? 'partida' : 'partidas'}</span>
          </span>
          <button type="button" data-action="refresh-sheets" ${syncState.isLoading ? 'disabled' : ''}
            class="btn-tap px-2.5 py-1 rounded-xl bg-white dark:bg-surfaceDark border border-emeraldBrand/25 font-bold text-[11px] flex items-center gap-1 shadow-2xs">
            <svg class="w-3.5 h-3.5 ${syncState.isLoading ? 'spin-fast' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>
            <span>${syncState.isLoading ? 'Cargando' : 'Recargar'}</span>
          </button>
        </div>
      `
      : '';

  const historyRatings = matchHistory.length > 0
    ? computeRatingSystem(matchHistory, { includeTimeline: false, includeByMatch: false, maxHistory: 0 })
    : null;
  const histProfiles = matchHistory.length > 0 ? getHistoryProfileCandidates(historyRatings) : [];
  const activeHistKey = normName(uiState.historyProfileKey);
  if (activeHistKey && activeHistKey !== SHELF_HOME_KEY && !histProfiles.some((p) => p.key === activeHistKey)) {
    uiState.historyProfileKey = SHELF_HOME_KEY;
  }
  const isHistHome = !normName(uiState.historyProfileKey) || normName(uiState.historyProfileKey) === SHELF_HOME_KEY;

  const profileStripHtml = histProfiles.length > 0 ? `
    <div class="scroll-strip no-scrollbar">
      <button type="button" data-action="set-history-profile" data-key="${SHELF_HOME_KEY}"
        class="profile-chip is-icon-only btn-tap shrink-0 ${isHistHome ? 'is-active' : ''}"
        title="Historial general (todas las partidas)" aria-label="Historial general">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5"/>
        </svg>
      </button>
      ${histProfiles.map((prof) => {
        const isAct = !isHistHome && prof.key === normName(uiState.historyProfileKey);
        return `
          <button type="button" data-action="set-history-profile" data-key="${esc(prof.key)}"
            class="profile-chip btn-tap shrink-0 ${isAct ? 'is-active' : ''}">
            ${renderPlayerAvatarHtml(prof.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
            <span>${esc(prof.name)}</span>
            ${prof.note ? `<span class="text-[10px] font-extrabold tabular-nums ${isAct ? 'text-amber-300' : 'text-goldBrand'}">${prof.note}</span>` : ''}
          </button>
        `;
      }).join('')}
    </div>
  ` : '';

  container.innerHTML = `
    ${syncBar}
    ${profileStripHtml}
    ${matchHistory.length > 0 ? `
      <div class="relative">
        <svg class="w-4 h-4 text-inkMuted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        <input id="history-search-input" type="search" value="${esc(uiState.historySearch)}" placeholder="${isHistHome ? 'Buscar por jugador, juego, velada, nota...' : 'Filtrar partidas por juego, rival, velada...'}"
          class="w-full h-11 pl-10 pr-4 card-pro focus:border-emeraldBrand rounded-2xl text-xs sm:text-sm text-ink dark:text-white outline-none" />
      </div>
    ` : ''}
    <div id="history-dynamic-region" class="space-y-4">
      ${buildHistoryDynamicHtml()}
    </div>
  `;

  requestAnimationFrame(syncSegmentedControls);

  const searchEl = document.getElementById('history-search-input');
  if (searchEl) {
    searchEl.addEventListener('input', (e) => {
      uiState.historySearch = e.target.value;
      uiState.historyLimit = 30;
      updateHistoryDynamicRegion();
    });
  }
}


// =========================================================================
// 13. TAB 4: LUDOTECA (ESTANTERÍA VISUAL + AÑADIR JUEGOS)
// =========================================================================
function renderShelfTab() {
  const container = document.getElementById('view-shelf');
  const shelfProfiles = getShelfProfileCandidates();
  const isHome = isShelfHomeMode();
  const activeProfile = getActiveShelfProfile();

  // Precalcula métricas por juego (Home = resumen general con nota promedio; Perfil = filtrado por persona)
  const enriched = games.map((g, origIdx) => {
    const gMatches = isHome
      ? matchHistory.filter((m) => m.gameId === g.id)
      : matchHistory.filter((m) =>
          m.gameId === g.id
          && (m.players || []).some((p) => normName(p.name) === activeProfile.key)
        );
    const playCount = gMatches.length;
    const lastMatch = gMatches[0] || null;
    let highScore = null;
    let hasFourMermaids = false;
    gMatches.forEach((m) => {
      if (g.id === 'oceanos_de_papel' && isFourMermaidsMatch(m)) {
        if (isHome) {
          if ((m.players || []).some((p) => p.winner)) hasFourMermaids = true;
        } else {
          const me = (m.players || []).find((p) => normName(p.name) === activeProfile.key);
          if (me && me.winner) hasFourMermaids = true;
        }
      }
      if (isHome) {
        if (m.topScore !== null && m.topScore !== undefined && !isNaN(m.topScore)) {
          const sc = Number(m.topScore);
          if (highScore === null || (g.lowestWins ? sc < highScore : sc > highScore)) {
            highScore = sc;
          }
        }
      } else {
        const me = (m.players || []).find((p) => normName(p.name) === activeProfile.key);
        if (me && me.score !== null && me.score !== undefined && !isNaN(me.score)) {
          const sc = Number(me.score);
          if (highScore === null || (g.lowestWins ? sc < highScore : sc > highScore)) {
            highScore = sc;
          }
        }
      }
    });
    const raters = shelfProfiles
      .map((sp) => ({ key: sp.key, name: sp.name, color: sp.color, rating: getGameRatingFor(g, sp.key) }))
      .filter((r) => r.rating > 0);
    const ratingSpread = raters.length >= 2
      ? Number((Math.max(...raters.map((r) => r.rating)) - Math.min(...raters.map((r) => r.rating))).toFixed(1))
      : null;

    const avgInfo = isHome ? getGameAverageRating(g) : null;
    const rating = isHome ? avgInfo.avg : getGameRatingFor(g, activeProfile.key);
    const ratingLabel = isHome
      ? (avgInfo.count > 0 ? formatAverageRating(avgInfo.avg) : '')
      : (rating ? formatStarRating(rating) : '');
    const ratingTitle = isHome && raters.length > 0
      ? raters.map((r) => `${r.name} ★${formatStarRating(r.rating)}`).join(' · ')
      : '';
    const ratingCount = isHome ? avgInfo.count : (rating > 0 ? 1 : 0);
    const favorite = isHome ? isGameFavoriteByAny(g) : isGameFavoriteFor(g, activeProfile.key);
    return { g, origIdx, playCount, lastMatch, highScore, hasFourMermaids, rating, ratingCount, ratingLabel, ratingTitle, favorite, raters, ratingSpread };
  });

  const sharedRatedCount = enriched.filter((x) => x.ratingSpread !== null).length;
  if (uiState.shelfSort === 'disagreement' && (!isHome || sharedRatedCount === 0)) {
    uiState.shelfSort = 'default';
  }

  const q = (uiState.shelfSearch || '').trim().toLowerCase();
  let list = enriched.filter(({ g, favorite, ratingSpread }) => {
    if (uiState.shelfSort === 'calc' && !g.quickCalc) return false;
    if (uiState.shelfSort === 'favorites' && !favorite) return false;
    if (uiState.shelfSort === 'disagreement' && ratingSpread === null) return false;
    if (!q) return true;
    return g.name.toLowerCase().includes(q)
      || (g.tagline || '').toLowerCase().includes(q)
      || (g.rulesNotes || '').toLowerCase().includes(q);
  });

  if (uiState.shelfSort === 'most_played') {
    list.sort((a, b) => (b.playCount - a.playCount) || a.g.name.localeCompare(b.g.name));
  } else if (uiState.shelfSort === 'az') {
    list.sort((a, b) => a.g.name.localeCompare(b.g.name, 'es'));
  } else if (uiState.shelfSort === 'rating') {
    list.sort((a, b) => (b.rating - a.rating) || (b.playCount - a.playCount));
  } else if (uiState.shelfSort === 'favorites') {
    list.sort((a, b) => (b.rating - a.rating) || (b.playCount - a.playCount));
  } else if (uiState.shelfSort === 'disagreement') {
    list.sort((a, b) => ((b.ratingSpread ?? -1) - (a.ratingSpread ?? -1)) || (b.rating - a.rating) || a.g.name.localeCompare(b.g.name, 'es'));
  }

  const cards = list.length > 0 ? list.map(({ g, playCount, lastMatch, highScore, hasFourMermaids, ratingLabel, ratingTitle, favorite, raters, ratingSpread }) => `
      <article class="card-pro rounded-[24px] overflow-hidden flex flex-col anim-in">
        <div class="cover-sheen p-4 text-white" style="background: linear-gradient(135deg, ${g.color}, ${g.color2 || g.color});">
          <div class="cover-watermark">${gameIconSvg(g.icon, 'w-24 h-24')}</div>
          <div class="flex items-start justify-between gap-2 relative z-10">
            <div class="w-11 h-11 rounded-2xl bg-white/18 border border-white/25 flex items-center justify-center shrink-0 shadow-sm backdrop-blur-xs">
              ${gameIconSvg(g.icon, 'w-6 h-6')}
            </div>
            <div class="flex items-center gap-1">
              <button type="button" data-action="open-quick-rate" data-game-id="${esc(g.id)}"
                class="btn-tap px-2 py-1 rounded-full text-[10.5px] font-extrabold tabular-nums transition-all ${
                  ratingLabel
                    ? 'bg-amber-400/24 hover:bg-amber-400/35 border border-amber-300/40 text-amber-100'
                    : 'bg-white/14 hover:bg-white/25 border border-white/20 text-white/85'
                }"
                title="${ratingLabel ? (ratingTitle || 'Toca para cambiar valoración') : 'Toca para puntuar este juego'}">
                ${ratingLabel ? `★ ${ratingLabel}` : '☆ Puntuar'}
              </button>
              <span class="px-2.5 py-1 rounded-full bg-black/24 border border-white/15 text-[11px] font-extrabold tabular-nums">
                ${playCount} p.
              </span>
              <button type="button" data-action="${isHome ? 'open-game-sheet' : 'toggle-favorite-game'}" data-game-id="${esc(g.id)}"
                class="btn-tap w-7 h-7 rounded-full bg-black/24 hover:bg-black/40 border border-white/15 flex items-center justify-center ${favorite ? 'text-amber-300' : 'text-white/75'}"
                title="${isHome ? 'Ver o editar favoritos y valoraciones por perfil' : (favorite ? `Quitar de favoritos (${esc(activeProfile.name)})` : `Marcar favorito (${esc(activeProfile.name)})`)}" aria-label="Favorito ${esc(g.name)}">
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="${favorite ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              </button>
              <button type="button" data-action="open-edit-game" data-game-id="${esc(g.id)}"
                class="btn-tap w-7 h-7 rounded-full bg-black/24 hover:bg-black/40 border border-white/15 text-white flex items-center justify-center"
                title="Editar juego" aria-label="Editar ${esc(g.name)}">
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>
                </svg>
              </button>
              <button type="button" data-action="confirm-delete-game" data-game-id="${esc(g.id)}"
                class="btn-tap w-7 h-7 rounded-full bg-black/24 hover:bg-coralBrand border border-white/15 text-white flex items-center justify-center transition-colors"
                title="Eliminar juego" aria-label="Eliminar ${esc(g.name)}">
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                </svg>
              </button>
            </div>
          </div>
          <h3 class="font-display text-base font-extrabold mt-3.5 leading-tight relative z-10">${esc(g.name)}</h3>
          <p class="text-[11px] text-white/82 mt-0.5 relative z-10 truncate">${esc(g.tagline || '')} · ${g.minPlayers || 1}${g.maxPlayers && g.maxPlayers !== (g.minPlayers || 1) ? `–${g.maxPlayers}` : ''} jug · ${g.defaultDuration || 30} min</p>
        </div>

        <div class="p-3.5 flex-1 flex flex-col justify-between gap-3">
          ${lastMatch ? `
            <div class="shelf-stat-strip">
              <div class="min-w-0">
                <div class="text-[10px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/45">Última</div>
                <div class="text-xs font-extrabold text-ink dark:text-white truncate mt-0.5">${esc(formatDisplayDate(lastMatch.date, lastMatch.createdAtMs))}</div>
              </div>
              <div class="min-w-0">
                <div class="text-[10px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/45">${hasFourMermaids || highScore !== null ? 'Récord' : 'Últ. ganador'}</div>
                <div class="text-xs font-extrabold ${hasFourMermaids || highScore !== null ? 'text-goldBrand tabular-nums' : 'text-ink dark:text-white'} truncate mt-0.5">${hasFourMermaids ? '4 Sirenas' : (highScore !== null ? `${highScore} pts` : esc(lastMatch.winnerLabel))}</div>
              </div>
            </div>
          ` : `
            <div class="py-2 text-xs text-inkMuted dark:text-white/50 italic">
              ${isHome ? 'Sin partidas registradas todavía' : `Sin partidas de ${esc(activeProfile.name)} todavía`}
            </div>
          `}

          ${isHome && uiState.shelfSort === 'disagreement' && raters.length >= 2 ? `
            <div class="disagree-strip">
              <div class="flex flex-wrap items-center gap-2 min-w-0 text-[11px] font-semibold text-ink dark:text-white/85 tabular-nums">
                ${raters.map((r) => `
                  <span class="inline-flex items-center gap-1">
                    <span class="w-2 h-2 rounded-full shrink-0" style="background:${r.color};"></span>
                    <span>${esc(r.name)}</span>
                    <strong class="text-goldBrand dark:text-amber-300">★${formatStarRating(r.rating)}</strong>
                  </span>
                `).join('')}
              </div>
              <span class="px-2 py-0.5 rounded-lg text-[10px] font-extrabold tabular-nums shrink-0 ${
                ratingSpread === 0
                  ? 'bg-emeraldBrand/14 text-emeraldBrand dark:text-emerald-300'
                  : ratingSpread >= 1.5
                    ? 'bg-coralBrand/14 text-coralBrand'
                    : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
              }">
                ${ratingSpread === 0 ? 'Acuerdo' : `Δ ${ratingSpread.toFixed(1)}`}
              </span>
            </div>
          ` : ''}

          <div class="flex items-center gap-1.5">
            <button type="button" data-action="quick-log-game" data-game-id="${esc(g.id)}"
              class="btn-tap flex-1 py-2 px-3 rounded-xl bg-canvas dark:bg-surfaceDarkAlt hover:bg-pine hover:text-white dark:hover:bg-emeraldBrand text-ink dark:text-white text-xs font-bold border border-black/[0.07] dark:border-white/10 transition-colors">
              + Registrar
            </button>
            <button type="button" data-action="open-game-sheet" data-game-id="${esc(g.id)}"
              class="btn-tap py-2 px-2.5 rounded-xl bg-canvas dark:bg-surfaceDarkAlt hover:border-emeraldBrand text-ink dark:text-white text-xs font-bold border border-black/[0.07] dark:border-white/10 inline-flex items-center gap-1"
              title="Chuleta de reglas y valoración">
              <svg class="w-3.5 h-3.5 text-emeraldBrand dark:text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>
              <span>Reglas</span>
            </button>
            ${g.quickCalc ? `
              <button type="button" data-action="open-quick-calc-for" data-game-id="${esc(g.id)}" data-calc="${g.quickCalc}"
                class="btn-tap py-2 px-2.5 rounded-xl text-xs font-bold text-white shadow-xs" style="background: linear-gradient(135deg, ${g.color}, ${g.color2 || g.color});" title="Abrir marcador en vivo">
                Marcador
              </button>
            ` : ''}
          </div>
        </div>
      </article>
    `).join('') : `
      <div class="col-span-full card-pro rounded-[24px] border-dashed p-8 text-center">
        <p class="text-xs font-semibold text-inkMuted dark:text-white/60">
          ${uiState.shelfSort === 'favorites' && !q ? (isHome ? 'Nadie ha marcado favoritos ★ todavía' : `${esc(activeProfile.name)} aún no ha marcado favoritos ★`) : `No hay juegos que coincidan con "${esc(uiState.shelfSearch)}"`}
        </p>
      </div>
    `;

  const deletedDefaultsCount = DEFAULT_GAMES.filter((d) => deletedGameIds.includes(d.id) && !games.some((g) => g.id === d.id)).length;
  const favTotal = games.filter((g) => (isHome ? isGameFavoriteByAny(g) : isGameFavoriteFor(g, activeProfile.key))).length;
  const sortOpts = [
    { val: 'default', label: 'Colección' },
    { val: 'favorites', label: `★ Favoritos${favTotal ? ` (${favTotal})` : ''}` },
    { val: 'rating', label: 'Mejor nota' },
    ...(isHome && sharedRatedCount > 0 ? [{ val: 'disagreement', label: 'Discrepancia' }] : []),
    { val: 'most_played', label: 'Más jugados' },
    { val: 'az', label: 'A–Z' },
    { val: 'calc', label: 'Con marcador' },
  ];

  const top3Rated = enriched
    .filter((x) => x.rating > 0)
    .sort((a, b) =>
      (b.rating - a.rating)
      || (isHome ? (b.ratingCount - a.ratingCount) : 0)
      || ((b.favorite ? 1 : 0) - (a.favorite ? 1 : 0))
      || (b.playCount - a.playCount)
      || a.g.name.localeCompare(b.g.name, 'es')
    )
    .slice(0, 3);

  const ratedTotal = enriched.filter((x) => x.rating > 0).length;
  const playedTotal = enriched.filter((x) => x.playCount > 0).length;

  const miniTop3Html = top3Rated.length > 0 ? `
    <div class="shelf-top3-card flex-1 min-w-0" style="max-width: 236px;">
      <button type="button" data-action="open-ratings-overview" data-scope="${isHome ? 'all' : esc(activeProfile.key)}"
        class="relative z-10 w-full flex items-center justify-between gap-2 px-1 pb-1 mb-1 border-b border-white/10 text-left hover:opacity-90"
        title="Ver recuento completo de valoraciones">
        <span class="inline-flex items-center gap-1 text-[8.5px] font-extrabold uppercase tracking-[0.14em] text-amber-200 leading-none">
          ${gameIconSvg('crown', 'w-2.5 h-2.5 text-amber-300 shrink-0')}
          <span>Podio</span>
        </span>
        <span class="inline-flex items-center gap-0.5 text-[8.5px] font-bold uppercase tracking-wider text-amber-200/80 truncate leading-none">
          <span>${isHome ? 'Ver todo' : esc(activeProfile.name)}</span>
          <span>›</span>
        </span>
      </button>
      <div class="flex flex-col" style="gap: 2.5px;">
        ${top3Rated.map((item, idx) => `
          <button type="button" data-action="open-game-sheet" data-game-id="${esc(item.g.id)}"
            class="shelf-top3-row btn-tap ${idx === 0 ? 'is-first' : ''}"
            title="${esc(item.g.name)} · ★ ${item.ratingLabel}">
            <span class="flex items-center gap-1 min-w-0">
              <span class="shelf-top3-rank is-${idx + 1}">${idx + 1}</span>
              <span class="shelf-top3-icon" style="background: linear-gradient(145deg, ${item.g.color}, ${item.g.color2 || item.g.color});">
                ${gameIconSvg(item.g.icon, 'w-2.5 h-2.5')}
              </span>
              <span class="text-[10.5px] ${idx === 0 ? 'font-extrabold text-white' : 'font-semibold text-white/85'} truncate leading-tight">${esc(getCompactGameName(item.g))}</span>
            </span>
            <span class="shelf-top3-score ${idx === 0 ? 'is-first' : ''}">★${item.ratingLabel}</span>
          </button>
        `).join('')}
      </div>
    </div>
  ` : `
    <div class="shelf-top3-card px-3 py-2 text-right shrink-0">
      <div class="relative z-10 inline-flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-[0.14em] text-amber-200 leading-none">
        ${gameIconSvg('crown', 'w-2.5 h-2.5 text-amber-300 shrink-0')}
        <span>Podio</span>
      </div>
      <div class="relative z-10 text-[10.5px] font-medium text-white/60 mt-1 leading-tight">Sin notas aún</div>
    </div>
  `;

  container.innerHTML = `
    <!-- Selector de vista de Ludoteca (Inicio promedio general + perfiles individuales) -->
    <div class="scroll-strip no-scrollbar">
      <button type="button" data-action="set-shelf-profile" data-key="${SHELF_HOME_KEY}"
        class="profile-chip is-icon-only btn-tap shrink-0 ${isHome ? 'is-active' : ''}"
        title="Vista general (promedio de todos)" aria-label="Inicio general de Ludoteca">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5"/>
        </svg>
      </button>
      ${shelfProfiles.map((prof) => {
        const isAct = !isHome && prof.key === activeProfile.key;
        const favBadge = prof.favCount > 0
          ? `<span class="inline-flex items-center gap-0.5 text-[10px] font-extrabold tabular-nums ${isAct ? 'text-amber-300' : 'text-inkMuted dark:text-white/60'}" title="${prof.favCount} ${prof.favCount === 1 ? 'juego favorito' : 'juegos favoritos'}"><span class="${isAct ? 'text-amber-300' : 'text-goldBrand'}">★</span>${prof.favCount}</span>`
          : '';
        return `
          <button type="button" data-action="set-shelf-profile" data-key="${esc(prof.key)}"
            class="profile-chip btn-tap shrink-0 ${isAct ? 'is-active' : ''}">
            ${renderPlayerAvatarHtml(prof.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
            <span>${esc(prof.name)}</span>
            ${favBadge}
          </button>
        `;
      }).join('')}
      <button type="button" data-action="open-player-profiles"
        class="pill-chip btn-tap shrink-0 w-8 h-8 rounded-full inline-flex items-center justify-center text-inkMuted dark:text-white/70 hover:text-emeraldBrand"
        title="Añadir o editar perfiles" aria-label="Gestionar perfiles">
        <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
      </button>
    </div>

    <!-- Resumen de Ludoteca + Mini Podio Top 3 -->
    <div class="flex items-center justify-between gap-3 px-0.5">
      <div class="min-w-0">
        <h2 class="font-display text-base font-extrabold text-ink dark:text-white leading-tight truncate">Tu Ludoteca (${games.length})</h2>
        <p class="text-xs text-inkMuted dark:text-white/55 mt-0.5 truncate">${isHome ? 'Promedio general' : `Perfil de <strong class="text-ink dark:text-white">${esc(activeProfile.name)}</strong>`}</p>
        <p class="text-[10.5px] font-semibold text-emeraldBrand dark:text-emerald-400 mt-1 tabular-nums leading-tight truncate">${ratedTotal} ${ratedTotal === 1 ? 'valorado' : 'valorados'} · ${playedTotal} ${playedTotal === 1 ? 'jugado' : 'jugados'}</p>
      </div>
      ${miniTop3Html}
    </div>

    <div class="space-y-2.5">
      <div class="relative">
        <svg class="w-4 h-4 text-inkMuted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        <input id="shelf-search-input" type="search" value="${esc(uiState.shelfSearch)}" placeholder="Buscar por título o regla..."
          class="w-full h-10 pl-10 pr-4 card-pro focus:border-emeraldBrand rounded-2xl text-xs sm:text-sm text-ink dark:text-white outline-none" />
      </div>

      <div class="scroll-strip no-scrollbar">
        ${sortOpts.map((o) => `
          <button type="button" data-action="set-shelf-sort" data-val="${o.val}"
            class="btn-tap shrink-0 h-8 px-3 rounded-full text-xs font-bold inline-flex items-center justify-center ${uiState.shelfSort === o.val ? 'bg-pine dark:bg-emeraldBrand text-white border border-transparent shadow-xs' : 'pill-chip text-inkMuted dark:text-white/75'}">
            ${o.label}
          </button>
        `).join('')}
        <button type="button" data-action="open-add-game"
          class="btn-tap btn-add-circle shrink-0 w-8 h-8 rounded-full text-white inline-flex items-center justify-center"
          title="Añadir nuevo juego" aria-label="Añadir nuevo juego">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 stagger-list">
      ${cards}
    </div>

    ${deletedDefaultsCount > 0 ? `
      <div class="pt-2 text-center">
        <button type="button" data-action="restore-default-games"
          class="btn-tap card-pro inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-inkMuted dark:text-white/65 hover:text-ink dark:hover:text-white">
          Restaurar ${deletedDefaultsCount} ${deletedDefaultsCount === 1 ? 'juego inicial oculto' : 'juegos iniciales ocultos'}
        </button>
      </div>
    ` : ''}
  `;

  const shelfSearchEl = document.getElementById('shelf-search-input');
  if (shelfSearchEl) {
    shelfSearchEl.addEventListener('input', (e) => {
      uiState.shelfSearch = e.target.value;
      renderShelfTab();
      const el = document.getElementById('shelf-search-input');
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    });
  }
}

// -------------------------------------------------------------------------
// FICHA DE REGLAS, SETUP Y VALORACIÓN PERSONAL (1–5 ESTRELLAS) POR JUEGO
// -------------------------------------------------------------------------
function formatRulesNotesHtml(notesText) {
  const lines = String(notesText || '').split('\n').map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) {
    return `<p class="text-xs text-inkMuted dark:text-white/55 italic">Todavía no hay reglas apuntadas para este juego. Pulsa «Editar» para añadir setup, puntuación o reglas de casa.</p>`;
  }
  return `
    <div class="space-y-2">
      ${lines.map((raw) => {
        const clean = raw.replace(/^[•\-*]\s*/, '');
        const colonIdx = clean.indexOf(':');
        const hasHeading = colonIdx > 0 && colonIdx <= 24;
        const head = hasHeading ? clean.slice(0, colonIdx).trim() : '';
        const body = hasHeading ? clean.slice(colonIdx + 1).trim() : clean;
        return `
          <div class="flex items-start gap-2 text-xs leading-relaxed text-ink dark:text-white/85">
            <span class="w-1.5 h-1.5 rounded-full bg-emeraldBrand mt-2 shrink-0"></span>
            <div class="min-w-0 flex-1">
              ${hasHeading ? `<strong class="font-extrabold text-ink dark:text-white">${esc(head)}:</strong> ` : ''}${esc(body)}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function openGameSheetModal(gameId) {
  const initialGame = games.find((x) => x.id === gameId);
  if (!initialGame) return;

  const openedInHome = isShelfHomeMode();
  const candidates = getShelfProfileCandidates();
  let activeKey = getActiveShelfProfile().key;
  const draftRatings = {};
  const draftFavs = {};
  candidates.forEach((c) => {
    draftRatings[c.key] = getGameRatingFor(initialGame, c.key);
    draftFavs[c.key] = isGameFavoriteFor(initialGame, c.key);
  });

  let tempNotes = initialGame.rulesNotes !== undefined ? String(initialGame.rulesNotes) : (DEFAULT_RULES_NOTES[initialGame.id] || '');
  let editingRules = !tempNotes.trim();

  const renderSheet = () => {
    const g = games.find((x) => x.id === gameId) || initialGame;
    const curProf = candidates.find((c) => c.key === activeKey) || candidates[0];
    const gMatches = matchHistory.filter((m) =>
      m.gameId === g.id
      && (m.players || []).some((p) => normName(p.name) === curProf.key)
    );
    let daysSince = null;
    if (gMatches.length > 0) {
      let latestIso = '';
      gMatches.forEach((m) => {
        const iso = normalizeDateToISO(m.date, m.createdAtMs);
        if (iso && (!latestIso || iso > latestIso)) latestIso = iso;
      });
      const parts = latestIso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (parts) {
        const matchMidnight = new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3])).getTime();
        const now = new Date();
        const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        daysSince = Math.max(0, Math.round((todayMidnight - matchMidnight) / 86400000));
      } else {
        daysSince = 0;
      }
    }
    const tempRating = draftRatings[curProf.key] || 0;
    const tempFav = Boolean(draftFavs[curProf.key]);
    const otherRatings = candidates
      .filter((c) => c.key !== curProf.key && (draftRatings[c.key] > 0 || draftFavs[c.key]))
      .map((c) => ({ ...c, rating: draftRatings[c.key] || 0, favorite: Boolean(draftFavs[c.key]) }));

    const bodyHtml = `
      <div class="space-y-4">
        <!-- Portada compacta -->
        <div class="cover-sheen p-4 rounded-2xl text-white relative" style="background: linear-gradient(135deg, ${g.color}, ${g.color2 || g.color});">
          <div class="cover-watermark">${gameIconSvg(g.icon, 'w-20 h-20')}</div>
          <div class="flex items-center justify-between gap-2 relative z-10">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-10 h-10 rounded-xl bg-white/18 border border-white/25 flex items-center justify-center shrink-0">
                ${gameIconSvg(g.icon, 'w-5 h-5')}
              </div>
              <div class="min-w-0">
                <div class="font-display text-base font-extrabold leading-tight truncate">${esc(g.name)}</div>
                <div class="text-[11px] text-white/85 mt-0.5">${g.minPlayers || 1}${g.maxPlayers && g.maxPlayers !== (g.minPlayers || 1) ? `–${g.maxPlayers}` : ''} jug · ${g.defaultDuration || 30} min · ${gMatches.length} ${gMatches.length === 1 ? 'partida' : 'partidas'}</div>
              </div>
            </div>
            <button type="button" data-gs="toggle-fav"
              class="btn-tap px-2.5 py-1.5 rounded-xl bg-black/22 border border-white/18 text-xs font-extrabold inline-flex items-center gap-1 shrink-0 ${tempFav ? 'text-amber-300' : 'text-white/80'}">
              <span>${tempFav ? '★' : '☆'}</span>
              <span>${tempFav ? 'Favorito' : 'Fav'}</span>
            </button>
          </div>
          <div class="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-white/80 relative z-10">
            <span>${formatDustyLabel(daysSince)}</span>
            ${g.scoringType !== 'coop' ? (() => {
              const wInfo = getGameWeightInfo(g);
              return `<span class="px-2 py-0.5 rounded-lg bg-black/22 border border-white/15 text-[10px] font-extrabold text-white/90 tabular-nums">Peso: ${esc(wInfo.label)} (${wInfo.hint})</span>`;
            })() : `<span class="px-2 py-0.5 rounded-lg bg-black/22 border border-white/15 text-[10px] font-extrabold text-white/80">Cooperativo</span>`}
          </div>
        </div>

        <!-- Chuleta de setup y reglas -->
        <div class="space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Reglas rápidas, setup y desempates</span>
            <div class="flex items-center gap-2 shrink-0">
              ${DEFAULT_RULES_NOTES[g.id] && tempNotes.trim() !== DEFAULT_RULES_NOTES[g.id].trim() ? `
                <button type="button" data-gs="reset-rules" class="btn-tap text-[11px] font-bold text-amber-700 dark:text-amber-300">Restaurar base</button>
              ` : ''}
              <button type="button" data-gs="toggle-edit-rules"
                class="btn-tap px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                  editingRules
                    ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent'
                    : 'bg-white dark:bg-surfaceDarkAlt text-emeraldBrand dark:text-emerald-400 border-[#E2DACE] dark:border-white/12'
                }">
                ${editingRules ? 'Vista lectura' : 'Editar'}
              </button>
            </div>
          </div>
          ${editingRules ? `
            <textarea id="gs-rules-textarea" rows="9" maxlength="2400" placeholder="Apunta setup, turnos, puntuación, fin de partida y desempates..."
              class="w-full input-pro rounded-2xl p-3 text-xs leading-relaxed text-ink dark:text-white outline-none resize-none">${esc(tempNotes)}</textarea>
          ` : `
            <div class="p-3.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10">
              ${formatRulesNotesHtml(tempNotes)}
            </div>
          `}
        </div>

        <!-- Valoración táctil por perfil (desliza o toca media estrella) -->
        <div class="space-y-2.5">
          ${candidates.length > 1 ? `
            <div class="scroll-strip no-scrollbar">
              ${candidates.map((c) => {
                const isSel = c.key === curProf.key;
                const cRat = draftRatings[c.key] || 0;
                return `
                  <button type="button" data-gs="switch-profile" data-key="${esc(c.key)}"
                    class="profile-chip btn-tap shrink-0 ${isSel ? 'is-active' : ''}">
                    ${renderPlayerAvatarHtml(c.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
                    <span>${esc(c.name)}</span>
                    ${cRat > 0 ? `<span class="text-[10px] font-extrabold tabular-nums ${isSel ? 'text-amber-300' : 'text-goldBrand'}">★${formatStarRating(cRat)}</span>` : ''}
                  </button>
                `;
              }).join('')}
            </div>
          ` : ''}

          ${(() => {
            const ratedVals = Object.values(draftRatings).filter((v) => v > 0);
            const liveAvg = ratedVals.length > 1 ? formatAverageRating(ratedVals.reduce((a, b) => a + b, 0) / ratedVals.length) : '';
            return renderStarScrubberHtml({
              uid: `gs_${g.id}_${curProf.key}`,
              rating: tempRating,
              profileName: curProf.name,
              avgText: liveAvg,
              clearAttr: 'data-gs="set-rating" data-val="0"',
            });
          })()}

          ${otherRatings.length > 0 ? `
            <div class="flex flex-wrap items-center justify-center gap-2 text-[11px] text-inkMuted dark:text-white/60">
              ${otherRatings.map((o) => `
                <button type="button" data-gs="switch-profile" data-key="${esc(o.key)}"
                  class="btn-tap inline-flex items-center gap-1 font-semibold tabular-nums px-2 py-0.5 rounded-full bg-white dark:bg-surfaceDarkAlt border border-black/[0.06] dark:border-white/10">
                  <span class="w-2 h-2 rounded-full" style="background:${o.color};"></span>
                  <span>${esc(o.name)}</span>
                  ${o.rating > 0 ? `<strong class="text-goldBrand">★ ${formatStarRating(o.rating)}</strong>` : '<strong class="text-goldBrand">★ Fav</strong>'}
                </button>
              `).join('')}
            </div>
          ` : ''}
        </div>
      </div>
    `;

    openModal({
      title: 'Ficha y Reglas Rápidas',
      subtitle: 'Guía completa de mesa · editable y guardada en tu ludoteca',
      bodyHtml,
      actions: [
        { label: 'Cerrar' },
        {
          label: 'Guardar ficha',
          className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
          onClick: () => {
            const liveGame = games.find((x) => x.id === gameId) || g;
            const ta = document.getElementById('gs-rules-textarea');
            if (ta) tempNotes = ta.value;
            candidates.forEach((c) => {
              setGameRatingFor(liveGame, draftRatings[c.key] || 0, c.key);
              setGameFavoriteFor(liveGame, Boolean(draftFavs[c.key]), c.key);
            });
            const nextNotes = tempNotes.trim();
            if (nextNotes !== String(liveGame.rulesNotes || '').trim()) {
              liveGame.rulesNotes = nextNotes;
              liveGame.rulesUpdatedAt = Date.now();
            }
            if (openedInHome) {
              uiState.lastPersonProfileKey = activeKey;
              try { localStorage.setItem(KEYS.SHELF_PROFILE, activeKey); } catch (e) {}
            } else {
              setActiveShelfProfile(activeKey);
            }
            saveGamesLocal();
            renderActiveTab();
            showToast(`Ficha de ${liveGame.name} guardada`, 'success');
          },
        },
      ],
    });

    const bodyEl = document.getElementById('modal-body');
    const taEl = document.getElementById('gs-rules-textarea');
    if (taEl) {
      taEl.addEventListener('input', (e) => { tempNotes = e.target.value; });
    }
    bindStarScrubber(bodyEl, {
      onCommit: (val) => {
        const ta = document.getElementById('gs-rules-textarea');
        if (ta) tempNotes = ta.value;
        draftRatings[activeKey] = val;
        renderSheet();
      },
    });
    bodyEl.onclick = (e) => {
      const el = e.target.closest('[data-gs]');
      if (!el) return;
      const act = el.dataset.gs;
      if (act === 'switch-profile') {
        const ta = document.getElementById('gs-rules-textarea');
        if (ta) tempNotes = ta.value;
        activeKey = el.dataset.key || activeKey;
        renderSheet();
      } else if (act === 'toggle-fav') {
        draftFavs[activeKey] = !draftFavs[activeKey];
        renderSheet();
      } else if (act === 'set-rating') {
        const ta = document.getElementById('gs-rules-textarea');
        if (ta) tempNotes = ta.value;
        draftRatings[activeKey] = Number(el.dataset.val) || 0;
        renderSheet();
      } else if (act === 'toggle-edit-rules') {
        const ta = document.getElementById('gs-rules-textarea');
        if (ta) tempNotes = ta.value;
        editingRules = !editingRules;
        renderSheet();
      } else if (act === 'reset-rules') {
        tempNotes = DEFAULT_RULES_NOTES[g.id] || '';
        renderSheet();
      }
    };
  };

  renderSheet();
}

// -------------------------------------------------------------------------
// VALORACIÓN RÁPIDA EN 1 TOQUE (ESTRELLAS TÁCTILES + AUTO-GUARDADO)
// -------------------------------------------------------------------------
function getRatingTierVisualKey(val) {
  const n = Number(val) || 0;
  if (n >= 4.95) return 'rt-50';
  if (n >= 4.45) return 'rt-45';
  if (n >= 3.95) return 'rt-40';
  if (n >= 3.45) return 'rt-35';
  if (n >= 2.95) return 'rt-30';
  if (n >= 2.45) return 'rt-25';
  return 'rt-low';
}

function getRatingBucketStep(val) {
  const n = Number(val) || 0;
  if (n <= 0) return 0;
  const rounded = Math.round(n * 2) / 2;
  return Math.min(5, Math.max(1, rounded));
}

function openRatingsOverviewModal(initialScope = 'all') {
  const candidates = getShelfProfileCandidates();
  let scopeKey = initialScope && initialScope !== 'all'
    ? (candidates.some((c) => c.key === normName(initialScope)) ? normName(initialScope) : 'all')
    : 'all';

  const renderOverview = () => {
    const isMedia = scopeKey === 'all';
    const activeProf = !isMedia ? (candidates.find((c) => c.key === scopeKey) || null) : null;

    // Prepara juegos valorados y sin valorar según el filtro
    const items = games.map((g) => {
      const raters = candidates
        .map((c) => ({ ...c, rating: getGameRatingFor(g, c.key), fav: isGameFavoriteFor(g, c.key) }))
        .filter((r) => r.rating > 0)
        .sort((a, b) => b.rating - a.rating);
      const avgInfo = getGameAverageRating(g);
      const score = isMedia ? avgInfo.avg : getGameRatingFor(g, scopeKey);
      const fav = isMedia ? isGameFavoriteByAny(g) : isGameFavoriteFor(g, scopeKey);
      const plays = matchHistory.filter((m) => m.gameId === g.id).length;
      return { g, raters, score, avgCount: avgInfo.count, fav, plays };
    });

    const rated = items
      .filter((x) => x.score > 0)
      .sort((a, b) =>
        (b.score - a.score)
        || (b.avgCount - a.avgCount)
        || ((b.fav ? 1 : 0) - (a.fav ? 1 : 0))
        || (b.plays - a.plays)
        || a.g.name.localeCompare(b.g.name, 'es')
      );
    const unrated = items
      .filter((x) => x.score <= 0)
      .sort((a, b) => (b.plays - a.plays) || a.g.name.localeCompare(b.g.name, 'es'));

    // Agrupa por etiqueta de veredicto (5.0 Obra maestra -> 4.5 Imprescindible -> ... -> 1.0 No es para mí)
    const tierSteps = [5.0, 4.5, 4.0, 3.5, 3.0, 2.5, 2.0, 1.5, 1.0];
    const groups = tierSteps.map((step) => ({
      step,
      label: getStarVerdictLabel(step),
      tierKey: getRatingTierVisualKey(step),
      games: rated.filter((x) => getRatingBucketStep(x.score) === step),
    })).filter((grp) => grp.games.length > 0);

    const masterpiecesCount = rated.filter((x) => x.score >= 4.95).length;
    const highTierCount = rated.filter((x) => x.score >= 3.95).length;
    const midTierCount = rated.filter((x) => x.score >= 2.95 && x.score < 3.95).length;
    const lowTierCount = rated.filter((x) => x.score < 2.95).length;
    const fourTo45Count = Math.max(0, highTierCount - masterpiecesCount);
    const ratedPct = games.length > 0 ? Math.round((rated.length / games.length) * 100) : 0;
    const topItem = rated[0] || null;
    const topTies = topItem ? rated.filter((x) => Math.abs(x.score - topItem.score) < 0.05).length - 1 : 0;

    const groupsHtml = groups.length > 0 ? groups.map((grp) => `
      <div class="space-y-2">
        <div class="flex items-center gap-2 px-0.5">
          <span class="rating-group-pill ${grp.tierKey}">
            <span>${grp.step === 5 ? '★' : '•'}</span>
            <span>${esc(grp.label)}</span>
          </span>
          <span class="trophy-section-line"></span>
          <span class="text-[10.5px] font-bold text-inkMuted dark:text-white/50 tabular-nums shrink-0">${grp.games.length}</span>
        </div>

        <div class="space-y-2">
          ${grp.games.map((it) => {
            const visualKey = getRatingTierVisualKey(it.score);
            const isFive = visualKey === 'rt-50';
            const scoreStr = isMedia ? formatAverageRating(it.score) : formatStarRating(it.score);
            const barsToShow = isMedia
              ? it.raters
              : (activeProf ? [{ ...activeProf, rating: it.score, fav: it.fav }] : []);

            return `
              <button type="button" data-ro="rate-game" data-game-id="${esc(it.g.id)}"
                class="rating-tier-card ${visualKey}">
                <div class="flex items-center justify-between gap-2.5 relative z-10">
                  <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-9 h-9 rounded-xl text-white flex items-center justify-center shrink-0 shadow-xs"
                      style="background: linear-gradient(135deg, ${it.g.color}, ${it.g.color2 || it.g.color});">
                      ${gameIconSvg(it.g.icon, 'w-4 h-4')}
                    </span>
                    <div class="min-w-0">
                      <div class="flex items-center gap-1.5 min-w-0">
                        <span class="font-display text-sm font-extrabold text-ink dark:text-white truncate">${esc(it.g.name)}</span>
                        ${it.fav ? `<span class="text-xs text-amber-600 dark:text-amber-300 shrink-0" title="Favorito">★</span>` : ''}
                      </div>
                      <div class="text-[10.5px] font-semibold ${isFive ? 'text-amber-900/75 dark:text-amber-200/80' : 'text-inkMuted dark:text-white/55'} truncate mt-0.5 tabular-nums">
                        ${isMedia
                          ? `${it.avgCount} ${it.avgCount === 1 ? 'valoración' : 'valoraciones'}${it.plays > 0 ? ` · ${it.plays}p` : ''}`
                          : `${esc(it.g.tagline || 'Valoración personal')}${it.plays > 0 ? ` · ${it.plays}p` : ''}`}
                      </div>
                    </div>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <span class="rating-score-badge ${visualKey}">
                      <span>★</span>
                      <span>${scoreStr}</span>
                    </span>
                    <svg class="w-3.5 h-3.5 ${isFive ? 'text-amber-800/60 dark:text-amber-200/60' : 'text-inkMuted/50 dark:text-white/35'} shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                  </div>
                </div>

                ${barsToShow.length > 0 ? `
                  <div class="mt-2.5 pt-2 border-t ${isFive ? 'border-amber-700/15 dark:border-amber-200/15' : 'border-black/[0.06] dark:border-white/[0.08]'} space-y-1.5 relative z-10">
                    ${barsToShow.map((r) => {
                      const pct = Math.round((r.rating / 5) * 100);
                      return `
                        <div class="flex items-center gap-2">
                          ${renderPlayerAvatarHtml(r.name, 'w-5 h-5 text-[8.5px]')}
                          <div class="flex-1 min-w-0">
                            <div class="flex items-center justify-between gap-2 text-[11px] leading-tight">
                              <span class="font-bold text-ink dark:text-white truncate">${esc(r.name)}${r.fav ? ' <span class="text-goldBrand">★</span>' : ''}</span>
                              <span class="font-extrabold ${isFive ? 'text-amber-900 dark:text-amber-200' : 'text-goldBrand dark:text-amber-300'} tabular-nums shrink-0">${formatStarRating(r.rating)}</span>
                            </div>
                            <div class="elo-mini-track mt-1">
                              <div class="h-full rounded-full" style="width:${pct}%; background:${r.color};"></div>
                            </div>
                          </div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                ` : ''}
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `).join('') : `
      <div class="p-6 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-dashed border-[#DFD8CB] dark:border-white/15 text-center space-y-1">
        <div class="text-xs font-extrabold text-ink dark:text-white">Sin juegos valorados aún</div>
        <p class="text-[11px] text-inkMuted dark:text-white/55">Toca cualquier juego de abajo para estrenar el recuento.</p>
      </div>
    `;

    const unratedHtml = unrated.length > 0 ? `
      <div class="space-y-2 pt-1">
        <div class="flex items-center gap-2 px-0.5">
          <span class="text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/50">Sin valorar (${unrated.length})</span>
          <span class="trophy-section-line"></span>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${unrated.map((u) => `
            <button type="button" data-ro="rate-game" data-game-id="${esc(u.g.id)}"
              class="btn-tap inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.07] dark:border-white/10 text-xs font-bold text-ink dark:text-white/85 hover:border-amber-500/45">
              <span class="w-2 h-2 rounded-full shrink-0" style="background:${u.g.color};"></span>
              <span>${esc(u.g.name)}</span>
              <span class="text-[10px] text-inkMuted dark:text-white/45">☆</span>
            </button>
          `).join('')}
        </div>
      </div>
    ` : '';

    const bodyHtml = `
      <div class="space-y-4">
        <!-- Resumen superior -->
        <div class="trophy-hall-hero cover-sheen rounded-[22px] p-4 text-white">
          <div class="flex items-center justify-between gap-3 relative z-10">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-amber-300/90 truncate">
                  ${isMedia ? 'Catálogo valorado' : `Notas de ${esc(activeProf?.name || '')}`}
                </span>
                <span class="px-1.5 py-0.5 rounded-md bg-white/12 text-[9px] font-extrabold text-emerald-200 tabular-nums shrink-0">${ratedPct}%</span>
              </div>
              <div class="font-display text-base font-extrabold leading-tight mt-1 tabular-nums">
                ${rated.length} de ${games.length} juegos valorados
              </div>
              ${topItem ? `
                <div class="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-200 mt-1.5 max-w-full">
                  ${gameIconSvg('crown', 'w-3 h-3 text-amber-300 shrink-0')}
                  <span class="truncate">#1 ${esc(topItem.g.name)}${topTies > 0 ? ` y +${topTies}` : ''}</span>
                  <span class="tabular-nums text-amber-300 font-extrabold shrink-0">(${isMedia ? formatAverageRating(topItem.score) : formatStarRating(topItem.score)})</span>
                </div>
              ` : ''}
            </div>
            <div class="hero-stat-plaque is-gold">
              <div class="font-display text-xl font-extrabold text-amber-300 tabular-nums leading-none">${highTierCount}</div>
              <div class="text-[9px] font-bold uppercase tracking-wider text-amber-100/80 mt-1 whitespace-nowrap">Top 4+ ★</div>
            </div>
          </div>

          ${rated.length > 0 ? `
            <div class="mt-3 pt-2.5 border-t border-white/10 space-y-1.5 relative z-10">
              <div class="rating-dist-track">
                ${masterpiecesCount > 0 ? `<div class="rating-dist-seg" style="width:${(masterpiecesCount / rated.length) * 100}%; background: linear-gradient(90deg, #F59E0B, #FDE047);" title="5.0 Obra maestra: ${masterpiecesCount}"></div>` : ''}
                ${fourTo45Count > 0 ? `<div class="rating-dist-seg" style="width:${(fourTo45Count / rated.length) * 100}%; background: #FBBF24;" title="4.0–4.5: ${fourTo45Count}"></div>` : ''}
                ${midTierCount > 0 ? `<div class="rating-dist-seg" style="width:${(midTierCount / rated.length) * 100}%; background: rgba(254, 240, 138, 0.52);" title="3.0–3.5: ${midTierCount}"></div>` : ''}
                ${lowTierCount > 0 ? `<div class="rating-dist-seg" style="width:${(lowTierCount / rated.length) * 100}%; background: rgba(255, 255, 255, 0.22);" title="Menos de 3.0: ${lowTierCount}"></div>` : ''}
              </div>
              <div class="flex items-center justify-between gap-2 text-[9.5px] font-bold text-white/65 tabular-nums flex-wrap">
                <span class="inline-flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-amber-300"></span>5.0: <strong class="text-amber-200">${masterpiecesCount}</strong></span>
                <span class="inline-flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-amber-400"></span>4+: <strong class="text-white">${fourTo45Count}</strong></span>
                <span class="inline-flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-amber-200/70"></span>3+: <strong class="text-white/90">${midTierCount}</strong></span>
                <span class="inline-flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-white/30"></span>&lt;3: <strong class="text-white/80">${lowTierCount}</strong></span>
              </div>
            </div>
          ` : ''}
        </div>

        <!-- Filtro Media / Perfiles -->
        ${candidates.length > 1 ? `
          <div class="scroll-strip no-scrollbar">
            <button type="button" data-ro="scope" data-key="all"
              class="profile-chip btn-tap shrink-0 ${isMedia ? 'is-active' : ''}">
              <span class="w-5 h-5 rounded-full bg-amber-400/20 text-amber-500 inline-flex items-center justify-center text-[10px] font-extrabold">★</span>
              <span>Media</span>
            </button>
            ${candidates.map((c) => {
              const isSel = !isMedia && c.key === scopeKey;
              return `
                <button type="button" data-ro="scope" data-key="${esc(c.key)}"
                  class="profile-chip btn-tap shrink-0 ${isSel ? 'is-active' : ''}">
                  ${renderPlayerAvatarHtml(c.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
                  <span>${esc(c.name)}</span>
                  ${c.ratedCount > 0 ? `<span class="text-[10px] font-extrabold tabular-nums ${isSel ? 'text-amber-300' : 'text-inkMuted dark:text-white/55'}">${c.ratedCount}</span>` : ''}
                </button>
              `;
            }).join('')}
          </div>
        ` : ''}

        <!-- Bloques ordenados por veredicto y nota -->
        <div class="space-y-4">
          ${groupsHtml}
        </div>

        ${unratedHtml}
      </div>
    `;

    openModal({
      title: 'Recuento de Valoraciones',
      subtitle: 'Ordenado por nota y veredicto · toca un juego para puntuar',
      bodyHtml,
      actions: [
        {
          label: 'Cerrar',
          className: 'btn-tap px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-pine dark:bg-emeraldBrand text-white',
        },
      ],
    });

    const bodyEl = document.getElementById('modal-body');
    bodyEl.onclick = (e) => {
      const el = e.target.closest('[data-ro]');
      if (!el) return;
      const act = el.dataset.ro;
      if (act === 'scope') {
        scopeKey = el.dataset.key || 'all';
        renderOverview();
      } else if (act === 'rate-game') {
        openQuickRateModal(el.dataset.gameId, { overviewScope: scopeKey });
      }
    };
  };

  renderOverview();
}

function openQuickRateModal(gameId, opts = {}) {
  const initialGame = games.find((x) => x.id === gameId);
  if (!initialGame) return;

  const candidates = getShelfProfileCandidates();
  let activeKey = opts.overviewScope && opts.overviewScope !== 'all'
    ? opts.overviewScope
    : getActiveShelfProfile().key;

  const renderQuickRate = () => {
    const g = games.find((x) => x.id === gameId) || initialGame;
    const curProf = candidates.find((c) => c.key === activeKey) || candidates[0];
    const curRating = getGameRatingFor(g, curProf.key);
    const curFav = isGameFavoriteFor(g, curProf.key);

    const allRated = candidates
      .map((c) => ({ ...c, rating: getGameRatingFor(g, c.key), fav: isGameFavoriteFor(g, c.key) }))
      .filter((c) => c.rating > 0);
    const avgStr = allRated.length > 1
      ? formatAverageRating(allRated.reduce((s, x) => s + x.rating, 0) / allRated.length)
      : '';

    const bodyHtml = `
      <div class="space-y-4">
        <!-- Portada compacta + Favorito -->
        <div class="cover-sheen p-3.5 rounded-2xl text-white relative" style="background: linear-gradient(135deg, ${g.color}, ${g.color2 || g.color});">
          <div class="cover-watermark">${gameIconSvg(g.icon, 'w-16 h-16')}</div>
          <div class="flex items-center justify-between gap-2 relative z-10">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-10 h-10 rounded-xl bg-white/18 border border-white/25 flex items-center justify-center shrink-0">
                ${gameIconSvg(g.icon, 'w-5 h-5')}
              </div>
              <div class="min-w-0">
                <div class="font-display text-base font-extrabold leading-tight truncate">${esc(g.name)}</div>
                <div class="text-[11px] text-white/80 truncate mt-0.5">${esc(g.tagline || 'Valoración personal')}</div>
              </div>
            </div>
            <button type="button" data-qr="toggle-fav"
              class="btn-tap px-2.5 py-1.5 rounded-xl bg-black/22 border border-white/18 text-xs font-extrabold inline-flex items-center gap-1 shrink-0 ${curFav ? 'text-amber-300' : 'text-white/80'}">
              <span>${curFav ? '★' : '☆'}</span>
              <span>${curFav ? 'Favorito' : 'Fav'}</span>
            </button>
          </div>
        </div>

        <!-- Selector de perfil -->
        ${candidates.length > 1 ? `
          <div class="scroll-strip no-scrollbar">
            ${candidates.map((c) => {
              const isSel = c.key === curProf.key;
              const cRat = getGameRatingFor(g, c.key);
              return `
                <button type="button" data-qr="switch-profile" data-key="${esc(c.key)}"
                  class="profile-chip btn-tap shrink-0 ${isSel ? 'is-active' : ''}">
                  ${renderPlayerAvatarHtml(c.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
                  <span>${esc(c.name)}</span>
                  ${cRat > 0 ? `<span class="text-[10px] font-extrabold tabular-nums ${isSel ? 'text-amber-300' : 'text-goldBrand'}">★${formatStarRating(cRat)}</span>` : ''}
                </button>
              `;
            }).join('')}
          </div>
        ` : ''}

        <!-- Estrellas interactivas táctiles (auto-guardado instantáneo) -->
        ${renderStarScrubberHtml({
          uid: `qr_${g.id}_${curProf.key}`,
          rating: curRating,
          profileName: curProf.name,
          avgText: avgStr,
          clearAttr: 'data-qr="clear-rating"',
        })}

        <!-- Comparativa del grupo -->
        ${allRated.length > 0 ? `
          <div class="rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 p-3 space-y-2">
            <div class="flex items-center justify-between text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">
              <span>Notas del grupo</span>
              ${avgStr ? `<span class="text-goldBrand dark:text-amber-300 tabular-nums">Media ★ ${avgStr}</span>` : ''}
            </div>
            <div class="space-y-1.5">
              ${allRated.map((item) => {
                const pct = Math.round((item.rating / 5) * 100);
                return `
                  <button type="button" data-qr="switch-profile" data-key="${esc(item.key)}"
                    class="btn-tap w-full flex items-center gap-2.5 text-left">
                    ${renderPlayerAvatarHtml(item.name, 'w-6 h-6 text-[9px]')}
                    <div class="flex-1 min-w-0">
                      <div class="flex items-center justify-between gap-2 text-xs">
                        <span class="font-bold text-ink dark:text-white truncate">${esc(item.name)}${item.fav ? ' <span class="text-goldBrand">★</span>' : ''}</span>
                        <span class="font-extrabold text-goldBrand dark:text-amber-300 tabular-nums shrink-0">${formatStarRating(item.rating)}</span>
                      </div>
                      <div class="elo-mini-track mt-1">
                        <div class="h-full rounded-full" style="width:${pct}%; background:${item.color};"></div>
                      </div>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;

    openModal({
      title: 'Valorar juego',
      subtitle: 'Se guarda automáticamente al tocar o deslizar',
      bodyHtml,
      actions: [
        {
          label: 'Recuento ★',
          className: 'btn-tap px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-amber-500/14 border border-amber-500/30 text-amber-800 dark:text-amber-200',
          keepOpen: true,
          onClick: () => openRatingsOverviewModal(opts.overviewScope || 'all'),
        },
        {
          label: 'Ver reglas',
          keepOpen: true,
          onClick: () => openGameSheetModal(gameId),
        },
        {
          label: 'Listo',
          className: 'btn-tap px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
        },
      ],
    });

    const bodyEl = document.getElementById('modal-body');
    const persistRating = (val) => {
      const liveGame = games.find((x) => x.id === gameId);
      if (!liveGame) return;
      const changed = setGameRatingFor(liveGame, val, activeKey);
      if (changed) {
        saveGamesLocal();
        renderActiveTab();
      }
      renderQuickRate();
    };

    bindStarScrubber(bodyEl, {
      onCommit: (val) => persistRating(val),
    });

    bodyEl.onclick = (e) => {
      const el = e.target.closest('[data-qr]');
      if (!el) return;
      const act = el.dataset.qr;
      if (act === 'switch-profile') {
        activeKey = el.dataset.key || activeKey;
        renderQuickRate();
      } else if (act === 'toggle-fav') {
        const liveGame = games.find((x) => x.id === gameId);
        if (!liveGame) return;
        const next = !isGameFavoriteFor(liveGame, activeKey);
        setGameFavoriteFor(liveGame, next, activeKey);
        saveGamesLocal();
        renderActiveTab();
        renderQuickRate();
      } else if (act === 'clear-rating') {
        persistRating(0);
      }
    };
  };

  renderQuickRate();
}

// -------------------------------------------------------------------------
// CENTRO DE UTILIDADES DE MESA: ¿A QUÉ JUGAR?, ¿QUIÉN EMPIEZA?, RONDAS Y TURNO
// -------------------------------------------------------------------------
function ensureTurnTimerLoop() {
  if (tableToolsState.turnRunning && !turnTimerIntervalId) {
    turnTimerIntervalId = setInterval(() => {
      if (!tableToolsState.turnRunning) return;
      if (tableToolsState.turnRemainingSec > 0) {
        tableToolsState.turnRemainingSec -= 1;
        updateTurnTimerDom();
        if (tableToolsState.turnRemainingSec === 0) {
          tableToolsState.turnRunning = false;
          clearInterval(turnTimerIntervalId);
          turnTimerIntervalId = null;
          playTurnDoneAlert();
          if (document.getElementById('tt-turn-display')) renderTableToolsModal();
          else showToast('¡Tiempo de turno agotado!', 'danger');
        }
      }
    }, 1000);
  } else if (!tableToolsState.turnRunning && turnTimerIntervalId) {
    clearInterval(turnTimerIntervalId);
    turnTimerIntervalId = null;
  }
}

function updateTurnTimerDom() {
  const disp = document.getElementById('tt-turn-display');
  const bar = document.getElementById('tt-turn-bar');
  const sec = Math.max(0, tableToolsState.turnRemainingSec);
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  const txt = `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  if (disp) {
    disp.textContent = txt;
    disp.className = `font-display text-5xl font-extrabold tabular-nums tracking-tight ${
      sec === 0 ? 'text-coralBrand animate-pulse' : sec <= 10 ? 'text-coralBrand' : sec <= 20 ? 'text-goldBrand' : 'text-ink dark:text-white'
    }`;
  }
  if (bar) {
    const pct = Math.max(0, Math.min(100, Math.round((sec / Math.max(1, tableToolsState.turnPresetSec)) * 100)));
    bar.style.width = `${pct}%`;
    bar.className = `h-full rounded-full transition-all duration-500 ${
      sec <= 10 ? 'bg-coralBrand' : sec <= 20 ? 'bg-goldBrand' : 'bg-emeraldBrand'
    }`;
  }
}

function getPickerCandidates() {
  const pCount = tableToolsState.pickPlayers;
  const maxTime = tableToolsState.pickMaxTime;
  const pType = tableToolsState.pickType;

  let list = games.filter((g) => {
    if (tableToolsState.pickOnlyFavs && !isGameFavoriteFor(g)) return false;
    if (pCount > 0) {
      const minP = Number(g.minPlayers) || 1;
      const maxP = Number(g.maxPlayers) || 8;
      if (pCount === 6) {
        if (maxP < 6) return false;
      } else if (pCount < minP || pCount > maxP) {
        return false;
      }
    }
    if (maxTime > 0) {
      const dur = Number(g.defaultDuration) || 30;
      if (maxTime === 90) {
        if (dur < 60) return false;
      } else if (dur > maxTime) {
        return false;
      }
    }
    if (!gameSupportsModeType(g, pType)) return false;
    return true;
  });

  if (tableToolsState.pickDustyFirst) {
    list = [...list].sort((a, b) => {
      const dA = getDaysSinceLastPlay(a.id);
      const dB = getDaysSinceLastPlay(b.id);
      const scoreA = dA === null ? 99999 : dA;
      const scoreB = dB === null ? 99999 : dB;
      return scoreB - scoreA;
    });
  }
  return list;
}

function openTableToolsModal(initialTab = null) {
  if (initialTab) tableToolsState.activeTab = initialTab;
  // Inicializa jugadores seleccionados para el sorteo si está vacío
  const pool = getActiveTablePlayerPool();
  if (tableToolsState.starterSelected.length === 0 && pool.length > 0) {
    tableToolsState.starterSelected = [...pool];
  }
  renderTableToolsModal();
}

function renderTableToolsModal() {
  const tab = tableToolsState.activeTab;
  const tabsDef = [
    { id: 'picker', label: '¿A qué jugar?' },
    { id: 'starter', label: '¿Quién empieza?' },
    { id: 'round', label: 'Rondas' },
    { id: 'turn', label: 'Turno' },
  ];

  let contentHtml = '';

  if (tab === 'picker') {
    const candidates = getPickerCandidates();
    const picked = tableToolsState.pickedGameId ? candidates.find((c) => c.id === tableToolsState.pickedGameId) : null;
    const playerOpts = [
      { v: 0, l: 'Cualq.' }, { v: 1, l: '1' }, { v: 2, l: '2' }, { v: 3, l: '3' }, { v: 4, l: '4' }, { v: 5, l: '5' }, { v: 6, l: '6+' },
    ];
    const timeOpts = [
      { v: 0, l: 'Cualq.' }, { v: 15, l: '≤15m' }, { v: 30, l: '≤30m' }, { v: 45, l: '≤45m' }, { v: 60, l: '≤60m' }, { v: 90, l: '60m+' },
    ];
    const typeOpts = [
      { v: 'all', l: 'Todos' }, { v: 'competitive', l: 'Competitivo' }, { v: 'coop', l: 'Coop' }, { v: 'solo', l: 'Solitario' },
    ];

    contentHtml = `
      <div class="space-y-3.5">
        <!-- Filtros compactos -->
        <div class="p-3.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 space-y-3">
          <div>
            <div class="text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55 mb-1.5">Jugadores</div>
            <div class="grid grid-cols-7 gap-1">
              ${playerOpts.map((o) => `
                <button type="button" data-tt="pick-players" data-val="${o.v}"
                  class="btn-tap h-8 rounded-lg text-[11px] font-extrabold border ${tableToolsState.pickPlayers === o.v ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent' : 'bg-canvas dark:bg-surfaceDark text-ink dark:text-white/80 border-black/[0.06] dark:border-white/10'}">${o.l}</button>
              `).join('')}
            </div>
          </div>

          <div>
            <div class="text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55 mb-1.5">Tiempo disponible</div>
            <div class="grid grid-cols-6 gap-1">
              ${timeOpts.map((o) => `
                <button type="button" data-tt="pick-time" data-val="${o.v}"
                  class="btn-tap h-8 rounded-lg text-[11px] font-extrabold border ${tableToolsState.pickMaxTime === o.v ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent' : 'bg-canvas dark:bg-surfaceDark text-ink dark:text-white/80 border-black/[0.06] dark:border-white/10'}">${o.l}</button>
              `).join('')}
            </div>
          </div>

          <div class="grid grid-cols-4 gap-1">
            ${typeOpts.map((o) => `
              <button type="button" data-tt="pick-type" data-val="${o.v}"
                class="btn-tap h-8 rounded-lg text-[11px] font-bold border ${tableToolsState.pickType === o.v ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent' : 'bg-canvas dark:bg-surfaceDark text-ink dark:text-white/80 border-black/[0.06] dark:border-white/10'}">${o.l}</button>
            `).join('')}
          </div>

          <div class="flex flex-wrap gap-1.5 pt-0.5">
            <button type="button" data-tt="pick-toggle-fav"
              class="btn-tap px-2.5 py-1 rounded-xl text-[11px] font-bold border ${tableToolsState.pickOnlyFavs ? 'bg-goldBrand text-white border-transparent' : 'bg-canvas dark:bg-surfaceDark text-inkMuted dark:text-white/70 border-black/[0.07] dark:border-white/10'}">
              ★ Solo favoritos
            </button>
            <button type="button" data-tt="pick-toggle-dusty"
              class="btn-tap px-2.5 py-1 rounded-xl text-[11px] font-bold border ${tableToolsState.pickDustyFirst ? 'bg-emeraldBrand text-white border-transparent' : 'bg-canvas dark:bg-surfaceDark text-inkMuted dark:text-white/70 border-black/[0.07] dark:border-white/10'}">
              Priorizar sin jugar hace tiempo
            </button>
          </div>
        </div>

        <!-- Botón de sorteo inteligente -->
        <button type="button" data-tt="roll-game" ${candidates.length === 0 || tableToolsState.isRollingGame ? 'disabled' : ''}
          class="btn-tap btn-primary-pro w-full py-3 px-4 rounded-2xl text-white font-display font-extrabold text-sm flex items-center justify-center gap-2 disabled:opacity-50">
          <span>${tableToolsState.isRollingGame ? 'Eligiendo juego...' : `Sortear entre ${candidates.length} ${candidates.length === 1 ? 'juego' : 'juegos'}`}</span>
        </button>

        <!-- Resultado del sorteo -->
        ${picked ? `
          <div class="cover-sheen p-4 rounded-2xl text-white shadow-elevated anim-in relative" style="background: linear-gradient(135deg, ${picked.color}, ${picked.color2 || picked.color});">
            <div class="cover-watermark">${gameIconSvg(picked.icon, 'w-20 h-20')}</div>
            <div class="text-[10px] font-extrabold uppercase tracking-[0.14em] text-amber-200 relative z-10">${tableToolsState.isRollingGame ? 'Sorteando...' : 'Elegido para la mesa'}</div>
            <div class="mt-2 flex items-center gap-3 relative z-10">
              <div class="w-11 h-11 rounded-2xl bg-white/20 border border-white/25 flex items-center justify-center shrink-0">
                ${gameIconSvg(picked.icon, 'w-6 h-6')}
              </div>
              <div class="min-w-0">
                <div class="font-display text-lg font-extrabold leading-tight truncate">${esc(picked.name)}</div>
                <div class="text-[11px] text-white/85 mt-0.5">${picked.minPlayers || 1}–${picked.maxPlayers || 4} jug · ${picked.defaultDuration || 30} min · ${formatDustyLabel(getDaysSinceLastPlay(picked.id))}</div>
              </div>
            </div>
            ${!tableToolsState.isRollingGame ? `
              <div class="mt-3 flex items-center gap-2 relative z-10">
                <button type="button" data-tt="launch-picked" data-game-id="${esc(picked.id)}"
                  class="btn-tap flex-1 py-2 px-3 rounded-xl bg-white text-pine text-xs font-extrabold shadow-xs">
                  Elegir y abrir en Registrar
                </button>
                <button type="button" data-tt="rules-picked" data-game-id="${esc(picked.id)}"
                  class="btn-tap py-2 px-3 rounded-xl bg-black/24 border border-white/20 text-white text-xs font-bold">
                  Reglas
                </button>
              </div>
            ` : ''}
          </div>
        ` : ''}

        <!-- Lista compacta de candidatos -->
        <div class="space-y-1.5">
          <div class="text-[11px] font-bold text-inkMuted dark:text-white/55 px-0.5">
            ${candidates.length > 0 ? `Opciones compatibles (${candidates.length})` : 'Ningún juego cumple todos esos filtros'}
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-44 overflow-y-auto pr-0.5">
            ${candidates.map((c) => `
              <button type="button" data-tt="launch-picked" data-game-id="${esc(c.id)}"
                class="btn-tap p-2 rounded-xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.06] dark:border-white/10 flex items-center gap-2.5 text-left hover:border-emeraldBrand">
                <span class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style="background:${c.color}18; color:${c.color};">
                  ${gameIconSvg(c.icon, 'w-4 h-4')}
                </span>
                <div class="min-w-0 flex-1">
                  <div class="text-xs font-extrabold text-ink dark:text-white truncate">${isGameFavoriteFor(c) ? '★ ' : ''}${esc(c.name)}</div>
                  <div class="text-[10px] text-inkMuted dark:text-white/55 truncate">${c.defaultDuration || 30} min · ${formatDustyLabel(getDaysSinceLastPlay(c.id))}</div>
                </div>
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  } else if (tab === 'starter') {
    const pool = getActiveTablePlayerPool();
    const activeList = tableToolsState.starterSelected.filter((n) => pool.includes(n));

    contentHtml = `
      <div class="space-y-4">
        <div class="p-3.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Participantes (${activeList.length})</span>
            <span class="text-[10.5px] text-inkMuted dark:text-white/50">Toca para incluir o quitar</span>
          </div>

          ${pool.length > 0 ? `
            <div class="flex flex-wrap gap-1.5">
              ${pool.map((name) => {
                const on = activeList.includes(name);
                return `
                  <button type="button" data-tt="toggle-starter-player" data-name="${esc(name)}"
                    class="btn-tap px-3 py-1.5 rounded-xl text-xs font-bold border ${on ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent shadow-2xs' : 'bg-canvas dark:bg-surfaceDark text-inkMuted dark:text-white/60 border-black/[0.07] dark:border-white/10'}">
                    ${on ? '✓ ' : ''}${esc(name)}
                  </button>
                `;
              }).join('')}
            </div>
          ` : `<p class="text-xs text-inkMuted dark:text-white/55">Añade nombres abajo para sortear quién empieza.</p>`}

          <div class="flex items-center gap-1.5 pt-1">
            <input id="tt-starter-add-input" type="text" maxlength="24" placeholder="Añadir jugador rápido..."
              class="flex-1 h-9 input-pro rounded-xl px-3 text-xs font-semibold text-ink dark:text-white outline-none" />
            <button type="button" data-tt="add-starter-player" class="btn-tap h-9 px-3 rounded-xl bg-emeraldBrand/15 text-emeraldBrand dark:text-emerald-300 text-xs font-extrabold">+ Añadir</button>
          </div>
        </div>

        <button type="button" data-tt="roll-starter" ${activeList.length < 2 || tableToolsState.isRollingStarter ? 'disabled' : ''}
          class="btn-tap btn-primary-pro w-full py-3.5 px-4 rounded-2xl text-white font-display font-extrabold text-sm disabled:opacity-50">
          ${tableToolsState.isRollingStarter ? 'Sorteando jugador inicial...' : 'Sortear quién empieza'}
        </button>

        ${tableToolsState.starterWinner ? `
          <div class="cover-sheen p-5 rounded-2xl text-white text-center shadow-elevated anim-in" style="background: linear-gradient(135deg, #10251E 0%, #227554 62%, #B45309 100%);">
            <div class="text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-amber-300 relative z-10">${tableToolsState.isRollingStarter ? 'Girando...' : 'Jugador inicial'}</div>
            <div class="font-display text-2xl font-extrabold mt-1 relative z-10">${esc(tableToolsState.starterWinner)}</div>
            ${!tableToolsState.isRollingStarter && tableToolsState.starterOrder.length > 1 ? `
              <div class="mt-2.5 text-[11px] text-white/85 relative z-10">
                Orden de mesa: <strong class="text-white">${tableToolsState.starterOrder.map(esc).join(' → ')}</strong>
              </div>
            ` : ''}
          </div>
        ` : ''}
      </div>
    `;
  } else if (tab === 'round') {
    const activePlayers = draft.players.map((p) => p.name.trim()).filter(Boolean);
    const curPlayer = activePlayers.length > 0 ? activePlayers[tableToolsState.turnIdx % activePlayers.length] : '';

    contentHtml = `
      <div class="space-y-4">
        <div class="p-6 rounded-[24px] bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 text-center space-y-4">
          <div>
            <div class="text-[11px] font-extrabold uppercase tracking-[0.16em] text-inkMuted dark:text-white/55">Ronda actual</div>
            <div class="font-display text-6xl font-extrabold tabular-nums text-ink dark:text-white mt-1 leading-none">${tableToolsState.roundNum}</div>
          </div>

          <div class="flex items-center justify-center gap-3">
            <button type="button" data-tt="round-step" data-delta="-1"
              class="btn-tap w-14 h-12 rounded-2xl bg-canvas dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 font-display text-2xl font-extrabold text-ink dark:text-white">−</button>
            <button type="button" data-tt="round-step" data-delta="1"
              class="btn-tap w-24 h-12 rounded-2xl btn-primary-pro font-display text-xl font-extrabold text-white">+ 1</button>
          </div>

          ${curPlayer ? `
            <div class="pt-3 border-t border-black/[0.06] dark:border-white/10 space-y-2.5">
              <div class="text-[11px] font-bold text-inkMuted dark:text-white/55">Turno actual en mesa</div>
              <div class="font-display text-lg font-extrabold text-emeraldBrand dark:text-emerald-400">${esc(curPlayer)}</div>
              <button type="button" data-tt="next-turn"
                class="btn-tap w-full py-2.5 px-4 rounded-xl bg-pine dark:bg-emeraldBrand text-white text-xs font-extrabold">
                Siguiente turno →
              </button>
            </div>
          ` : `
            <p class="text-[11px] text-inkMuted dark:text-white/50 pt-2">Si escribes jugadores en Registrar, aquí también podrás ir pasando el turno de cada uno.</p>
          `}
        </div>

        <button type="button" data-tt="round-reset"
          class="btn-tap w-full py-2.5 rounded-xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/12 text-xs font-bold text-inkMuted hover:text-coralBrand">
          Reiniciar a Ronda 1
        </button>
      </div>
    `;
  } else {
    // Temporizador de turno
    const presets = [
      { s: 30, l: '30s' }, { s: 45, l: '45s' }, { s: 60, l: '1m' }, { s: 90, l: '1:30' }, { s: 120, l: '2m' }, { s: 180, l: '3m' },
    ];
    const sec = Math.max(0, tableToolsState.turnRemainingSec);
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    const pct = Math.max(0, Math.min(100, Math.round((sec / Math.max(1, tableToolsState.turnPresetSec)) * 100)));

    contentHtml = `
      <div class="space-y-4">
        <div class="p-6 rounded-[24px] bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 text-center space-y-4">
          <div class="flex items-center justify-between text-[11px]">
            <span class="font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Temporizador de turno</span>
            <button type="button" data-tt="turn-sound"
              class="btn-tap px-2.5 py-1 rounded-lg font-bold border ${tableToolsState.turnSound ? 'bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 border-emeraldBrand/25' : 'bg-canvas dark:bg-surfaceDark text-inkMuted border-black/[0.08] dark:border-white/10'}">
              ${tableToolsState.turnSound ? 'Aviso: Sí' : 'Aviso: Silencio'}
            </button>
          </div>

          <div id="tt-turn-display" class="font-display text-5xl font-extrabold tabular-nums tracking-tight ${sec <= 10 ? 'text-coralBrand' : sec <= 20 ? 'text-goldBrand' : 'text-ink dark:text-white'}">
            ${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}
          </div>

          <div class="h-2.5 w-full rounded-full bg-black/[0.07] dark:bg-white/10 overflow-hidden">
            <div id="tt-turn-bar" class="h-full rounded-full transition-all duration-500 ${sec <= 10 ? 'bg-coralBrand' : sec <= 20 ? 'bg-goldBrand' : 'bg-emeraldBrand'}" style="width:${pct}%"></div>
          </div>

          <div class="grid grid-cols-6 gap-1 pt-1">
            ${presets.map((p) => `
              <button type="button" data-tt="turn-preset" data-val="${p.s}"
                class="btn-tap h-8 rounded-lg text-[11px] font-extrabold tabular-nums border ${tableToolsState.turnPresetSec === p.s ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent' : 'bg-canvas dark:bg-surfaceDark text-ink dark:text-white/80 border-black/[0.06] dark:border-white/10'}">${p.l}</button>
            `).join('')}
          </div>

          <div class="grid grid-cols-2 gap-2 pt-1">
            <button type="button" data-tt="turn-toggle"
              class="btn-tap py-3 rounded-xl font-extrabold text-xs text-white ${tableToolsState.turnRunning ? 'bg-amber-500' : 'bg-emeraldBrand'}">
              ${tableToolsState.turnRunning ? 'Pausar' : (sec === 0 ? 'Reiniciar e iniciar' : 'Iniciar')}
            </button>
            <button type="button" data-tt="turn-next"
              class="btn-tap py-3 rounded-xl bg-pine dark:bg-white text-white dark:text-pine font-extrabold text-xs">
              Siguiente turno ↻
            </button>
          </div>
        </div>
      </div>
    `;
  }

  const bodyHtml = `
    <div class="space-y-4">
      <div class="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E2DACE] dark:border-white/12">
        ${tabsDef.map((t) => `
          <button type="button" data-tt="tab" data-val="${t.id}"
            class="btn-tap py-2 px-1 rounded-xl text-[11px] font-extrabold truncate ${tab === t.id ? 'bg-pine dark:bg-emeraldBrand text-white shadow-xs' : 'text-inkMuted dark:text-white/65'}">
            ${t.label}
          </button>
        `).join('')}
      </div>
      ${contentHtml}
    </div>
  `;

  openModal({
    title: 'Utilidades de Mesa',
    subtitle: 'Decisor de juegos, jugador inicial, rondas y tiempo de turno',
    bodyHtml,
    actions: [{ label: 'Cerrar' }],
  });

  const bodyEl = document.getElementById('modal-body');
  bodyEl.onclick = (e) => {
    const el = e.target.closest('[data-tt]');
    if (!el) return;
    const act = el.dataset.tt;

    if (act === 'tab') {
      tableToolsState.activeTab = el.dataset.val;
      renderTableToolsModal();
    } else if (act === 'pick-players') {
      tableToolsState.pickPlayers = Number(el.dataset.val) || 0;
      tableToolsState.pickedGameId = null;
      renderTableToolsModal();
    } else if (act === 'pick-time') {
      tableToolsState.pickMaxTime = Number(el.dataset.val) || 0;
      tableToolsState.pickedGameId = null;
      renderTableToolsModal();
    } else if (act === 'pick-type') {
      tableToolsState.pickType = el.dataset.val || 'all';
      tableToolsState.pickedGameId = null;
      renderTableToolsModal();
    } else if (act === 'pick-toggle-fav') {
      tableToolsState.pickOnlyFavs = !tableToolsState.pickOnlyFavs;
      tableToolsState.pickedGameId = null;
      renderTableToolsModal();
    } else if (act === 'pick-toggle-dusty') {
      tableToolsState.pickDustyFirst = !tableToolsState.pickDustyFirst;
      renderTableToolsModal();
    } else if (act === 'roll-game') {
      const candidates = getPickerCandidates();
      if (candidates.length === 0) return;
      if (candidates.length === 1) {
        tableToolsState.pickedGameId = candidates[0].id;
        renderTableToolsModal();
        return;
      }
      tableToolsState.isRollingGame = true;
      let steps = 0;
      const totalSteps = 8;
      const iv = setInterval(() => {
        steps++;
        // Si "priorizar sin jugar" está activo, en el paso final da más peso a la primera mitad de la lista
        const poolForFinal = tableToolsState.pickDustyFirst && steps >= totalSteps
          ? candidates.slice(0, Math.max(1, Math.ceil(candidates.length * 0.55)))
          : candidates;
        const pick = poolForFinal[Math.floor(Math.random() * poolForFinal.length)];
        tableToolsState.pickedGameId = pick.id;
        if (steps >= totalSteps) {
          clearInterval(iv);
          tableToolsState.isRollingGame = false;
        }
        if (tableToolsState.activeTab === 'picker') renderTableToolsModal();
      }, 75);
    } else if (act === 'launch-picked') {
      const g = getGameById(el.dataset.gameId);
      draft.gameId = g.id;
      draft.duration = g.defaultDuration || 30;
      draft.winMode = '';
      draft.customWinMode = '';
      draft.playMode = '';
      draft.manualWinnerOverride = false;
      saveDraftLocal();
      closeModal();
      switchTab('log');
      setTimeout(() => {
        const activePill = document.querySelector('[data-active-game-pill="true"]');
        if (activePill) activePill.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }, 60);
      showToast(`Listo para jugar: ${g.name}`, 'success');
    } else if (act === 'rules-picked') {
      openGameSheetModal(el.dataset.gameId);
    } else if (act === 'toggle-starter-player') {
      const nm = el.dataset.name;
      const idx = tableToolsState.starterSelected.indexOf(nm);
      if (idx >= 0) tableToolsState.starterSelected.splice(idx, 1);
      else tableToolsState.starterSelected.push(nm);
      renderTableToolsModal();
    } else if (act === 'add-starter-player') {
      const inp = document.getElementById('tt-starter-add-input');
      const val = (inp?.value || '').trim();
      if (!val) return;
      if (!tableToolsState.starterCustomPlayers.includes(val)) tableToolsState.starterCustomPlayers.push(val);
      if (!tableToolsState.starterSelected.includes(val)) tableToolsState.starterSelected.push(val);
      renderTableToolsModal();
    } else if (act === 'roll-starter') {
      const pool = getActiveTablePlayerPool();
      const list = tableToolsState.starterSelected.filter((n) => pool.includes(n));
      if (list.length < 2) return;
      tableToolsState.isRollingStarter = true;
      let steps = 0;
      const iv = setInterval(() => {
        steps++;
        const idx = Math.floor(Math.random() * list.length);
        tableToolsState.starterWinner = list[idx];
        if (steps >= 9) {
          clearInterval(iv);
          tableToolsState.isRollingStarter = false;
          const rotated = [...list.slice(idx), ...list.slice(0, idx)];
          tableToolsState.starterOrder = rotated;
        }
        if (tableToolsState.activeTab === 'starter') renderTableToolsModal();
      }, 70);
    } else if (act === 'round-step') {
      tableToolsState.roundNum = Math.max(1, tableToolsState.roundNum + Number(el.dataset.delta));
      saveTableToolsLocal();
      renderTableToolsModal();
    } else if (act === 'next-turn') {
      const activePlayers = draft.players.map((p) => p.name.trim()).filter(Boolean);
      if (activePlayers.length > 0) {
        tableToolsState.turnIdx += 1;
        if (tableToolsState.turnIdx >= activePlayers.length) {
          tableToolsState.turnIdx = 0;
          tableToolsState.roundNum += 1;
        }
        saveTableToolsLocal();
        renderTableToolsModal();
      }
    } else if (act === 'round-reset') {
      tableToolsState.roundNum = 1;
      tableToolsState.turnIdx = 0;
      saveTableToolsLocal();
      renderTableToolsModal();
    } else if (act === 'turn-preset') {
      const secVal = Number(el.dataset.val) || 60;
      tableToolsState.turnPresetSec = secVal;
      tableToolsState.turnRemainingSec = secVal;
      tableToolsState.turnRunning = false;
      ensureTurnTimerLoop();
      saveTableToolsLocal();
      renderTableToolsModal();
    } else if (act === 'turn-toggle') {
      if (tableToolsState.turnRemainingSec <= 0) {
        tableToolsState.turnRemainingSec = tableToolsState.turnPresetSec;
      }
      tableToolsState.turnRunning = !tableToolsState.turnRunning;
      ensureTurnTimerLoop();
      renderTableToolsModal();
    } else if (act === 'turn-next') {
      tableToolsState.turnRemainingSec = tableToolsState.turnPresetSec;
      tableToolsState.turnRunning = true;
      ensureTurnTimerLoop();
      renderTableToolsModal();
    } else if (act === 'turn-sound') {
      tableToolsState.turnSound = !tableToolsState.turnSound;
      saveTableToolsLocal();
      renderTableToolsModal();
    }
  };

  const addStarterInp = document.getElementById('tt-starter-add-input');
  if (addStarterInp) {
    addStarterInp.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        const val = addStarterInp.value.trim();
        if (!val) return;
        if (!tableToolsState.starterCustomPlayers.includes(val)) tableToolsState.starterCustomPlayers.push(val);
        if (!tableToolsState.starterSelected.includes(val)) tableToolsState.starterSelected.push(val);
        renderTableToolsModal();
      }
    });
  }
}

function openGameModal(existingGame = null) {
  const isEdit = Boolean(existingGame);
  let chosenColor = isEdit
    ? (PALETTE_CHOICES.find((p) => p.color === existingGame.color) || { color: existingGame.color, color2: existingGame.color2 || existingGame.color, label: 'Actual' })
    : PALETTE_CHOICES[0];
  let chosenIcon = isEdit ? (existingGame.icon || 'dice') : 'dice';

  let currentName = isEdit ? existingGame.name : '';
  let currentTagline = isEdit ? (existingGame.tagline || '') : '';
  let currentMode = isEdit ? (existingGame.scoringType || 'points') : 'points';
  let currentWeight = isEdit ? getGameWeightKey(existingGame) : 'medium';
  let currentDur = isEdit ? String(existingGame.defaultDuration || 30) : '30';
  let currentMinP = isEdit ? String(existingGame.minPlayers || 1) : '2';
  let currentMaxP = isEdit ? String(existingGame.maxPlayers || 4) : '4';
  let currentWinModesStr = isEdit && Array.isArray(existingGame.winModes) ? existingGame.winModes.join(', ') : '';
  let currentRulesNotes = isEdit ? (existingGame.rulesNotes ?? DEFAULT_RULES_NOTES[existingGame.id] ?? '') : '';
  let currentHasSolo = isEdit && Array.isArray(existingGame.playModes) && existingGame.playModes.some((pm) => pm.toLowerCase().includes('solitario') || pm.toLowerCase().includes('automa'));

  const syncFieldsFromDom = () => {
    const n = document.getElementById('new-game-name');
    const t = document.getElementById('new-game-tagline');
    const d = document.getElementById('new-game-dur');
    const minEl = document.getElementById('new-game-minp');
    const maxEl = document.getElementById('new-game-maxp');
    const w = document.getElementById('new-game-winmodes');
    const r = document.getElementById('new-game-rules');
    const s = document.getElementById('new-game-solo');
    if (n) currentName = n.value;
    if (t) currentTagline = t.value;
    if (d) currentDur = d.value;
    if (minEl) currentMinP = minEl.value;
    if (maxEl) currentMaxP = maxEl.value;
    if (w) currentWinModesStr = w.value;
    if (r) currentRulesNotes = r.value;
    if (s) currentHasSolo = s.checked;
  };

  const renderForm = () => {
    const bodyHtml = `
      <div class="space-y-4">
        <div>
          <label for="new-game-name" class="block text-xs font-bold mb-1.5">Nombre del juego</label>
          <input id="new-game-name" type="text" maxlength="40" value="${esc(currentName)}" placeholder="Ej. Cascadia, Azul, Catan..."
            class="w-full bg-white dark:bg-surfaceDarkAlt border border-[#DFD8CB] dark:border-white/15 focus:border-emeraldBrand rounded-xl px-3 py-2.5 text-sm font-semibold outline-none" />
        </div>

        <div>
          <label for="new-game-tagline" class="block text-xs font-bold mb-1.5">Subtítulo corto (opcional)</label>
          <input id="new-game-tagline" type="text" maxlength="40" value="${esc(currentTagline)}" placeholder="Ej. Losetas y fauna"
            class="w-full bg-white dark:bg-surfaceDarkAlt border border-[#DFD8CB] dark:border-white/15 focus:border-emeraldBrand rounded-xl px-3 py-2 text-xs outline-none" />
        </div>

        <div class="space-y-2.5">
          <div>
            <div class="block text-xs font-bold mb-1.5">Tipo de puntuación</div>
            <div class="seg-control seg-grid grid-cols-3 bg-white dark:bg-surfaceDarkAlt border border-[#DFD8CB] dark:border-white/15" data-seg-id="new-game-mode">
              <span class="seg-thumb seg-thumb-pine"></span>
              <button type="button" data-pick-mode="points" data-seg-active="${currentMode === 'points' ? 'true' : 'false'}"
                class="seg-btn btn-tap py-2 rounded-lg text-xs font-extrabold ${currentMode === 'points' ? 'text-white' : 'text-inkMuted dark:text-white/65'}">
                Por puntos
              </button>
              <button type="button" data-pick-mode="winner_only" data-seg-active="${currentMode === 'winner_only' ? 'true' : 'false'}"
                class="seg-btn btn-tap py-2 rounded-lg text-xs font-extrabold ${currentMode === 'winner_only' ? 'text-white' : 'text-inkMuted dark:text-white/65'}">
                Solo ganador
              </button>
              <button type="button" data-pick-mode="coop" data-seg-active="${currentMode === 'coop' ? 'true' : 'false'}"
                class="seg-btn btn-tap py-2 rounded-lg text-xs font-extrabold ${currentMode === 'coop' ? 'text-white' : 'text-inkMuted dark:text-white/65'}">
                Cooperativo
              </button>
            </div>
          </div>
          <div>
            <div class="block text-xs font-bold mb-1.5">Peso para el Ranking (0–10)</div>
            <div class="seg-control seg-grid grid-cols-3 bg-white dark:bg-surfaceDarkAlt border border-[#DFD8CB] dark:border-white/15" data-seg-id="new-game-weight">
              <span class="seg-thumb seg-thumb-amber"></span>
              <button type="button" data-pick-weight="light" data-seg-active="${currentWeight === 'light' ? 'true' : 'false'}"
                class="seg-btn btn-tap py-2 rounded-lg text-[11px] font-extrabold ${currentWeight === 'light' ? 'text-white' : 'text-inkMuted dark:text-white/65'}">
                Ligero · ×0.75
              </button>
              <button type="button" data-pick-weight="medium" data-seg-active="${currentWeight === 'medium' ? 'true' : 'false'}"
                class="seg-btn btn-tap py-2 rounded-lg text-[11px] font-extrabold ${currentWeight === 'medium' ? 'text-white' : 'text-inkMuted dark:text-white/65'}">
                Medio · ×1.0
              </button>
              <button type="button" data-pick-weight="heavy" data-seg-active="${currentWeight === 'heavy' ? 'true' : 'false'}"
                class="seg-btn btn-tap py-2 rounded-lg text-[11px] font-extrabold ${currentWeight === 'heavy' ? 'text-white' : 'text-inkMuted dark:text-white/65'}">
                Estrategia · ×1.35
              </button>
            </div>
          </div>
          <div>
            <label for="new-game-dur" class="block text-xs font-bold mb-1.5">Duración media (min)</label>
            <input id="new-game-dur" type="number" min="5" max="360" value="${esc(currentDur)}"
              class="w-full h-10 bg-white dark:bg-surfaceDarkAlt border border-[#DFD8CB] dark:border-white/15 rounded-xl px-3 text-xs font-bold outline-none" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          <div>
            <label for="new-game-minp" class="block text-xs font-bold mb-1.5">Mín. jugadores</label>
            <input id="new-game-minp" type="number" min="1" max="12" value="${esc(currentMinP)}"
              class="w-full h-10 bg-white dark:bg-surfaceDarkAlt border border-[#DFD8CB] dark:border-white/15 rounded-xl px-3 text-xs font-bold outline-none" />
          </div>
          <div>
            <label for="new-game-maxp" class="block text-xs font-bold mb-1.5">Máx. jugadores</label>
            <input id="new-game-maxp" type="number" min="1" max="20" value="${esc(currentMaxP)}"
              class="w-full h-10 bg-white dark:bg-surfaceDarkAlt border border-[#DFD8CB] dark:border-white/15 rounded-xl px-3 text-xs font-bold outline-none" />
          </div>
        </div>

        <div>
          <label for="new-game-winmodes" class="block text-xs font-bold mb-1.5">Formas de ganar / objetivos (opcional)</label>
          <input id="new-game-winmodes" type="text" maxlength="120" value="${esc(currentWinModesStr)}" placeholder="Separadas por coma · Ej. 40 puntos, 30 puntos, 4 Sirenas"
            class="w-full bg-white dark:bg-surfaceDarkAlt border border-[#DFD8CB] dark:border-white/15 focus:border-emeraldBrand rounded-xl px-3 py-2 text-xs outline-none" />
        </div>

        <div>
          <label for="new-game-rules" class="block text-xs font-bold mb-1.5">Chuleta de setup / reglas (opcional)</label>
          <textarea id="new-game-rules" rows="3" maxlength="1200" placeholder="Cartas iniciales, desempates, recordatorios..."
            class="w-full bg-white dark:bg-surfaceDarkAlt border border-[#DFD8CB] dark:border-white/15 focus:border-emeraldBrand rounded-xl px-3 py-2 text-xs outline-none resize-none">${esc(currentRulesNotes)}</textarea>
        </div>

        <label class="flex items-center gap-2.5 p-2.5 rounded-xl bg-white dark:bg-surfaceDarkAlt border border-[#DFD8CB] dark:border-white/15 cursor-pointer select-none">
          <input id="new-game-solo" type="checkbox" ${currentHasSolo ? 'checked' : ''} class="w-4 h-4 accent-[#227554] rounded" />
          <span class="text-xs font-bold text-ink dark:text-white">Tiene modo Solitario</span>
        </label>

        <div>
          <div class="text-xs font-bold mb-1.5">Color de portada</div>
          <div class="flex flex-wrap gap-2">
            ${PALETTE_CHOICES.map((p, idx) => `
              <button type="button" data-pick-color="${idx}"
                class="btn-tap w-8 h-8 rounded-full border-2 ${chosenColor.color === p.color ? 'border-ink dark:border-white scale-110' : 'border-transparent'}"
                style="background:${p.color};" aria-label="${p.label}"></button>
            `).join('')}
          </div>
        </div>

        <div>
          <div class="text-xs font-bold mb-1.5">Icono</div>
          <div class="grid grid-cols-6 gap-1.5">
            ${ICON_CHOICES.map((ic) => `
              <button type="button" data-pick-icon="${ic}"
                class="btn-tap h-10 rounded-xl border flex items-center justify-center ${
                  chosenIcon === ic ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent' : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-[#DFD8CB] dark:border-white/12'
                }">
                ${gameIconSvg(ic, 'w-5 h-5')}
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    openModal({
      title: isEdit ? 'Editar juego' : 'Añadir juego a tu ludoteca',
      bodyHtml,
      actions: [
        { label: 'Cancelar' },
        {
          label: isEdit ? 'Guardar cambios' : 'Añadir juego',
          className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
          keepOpen: true,
          onClick: () => {
            syncFieldsFromDom();
            const name = currentName.trim();
            if (!name) {
              showToast('Escribe el nombre del juego', 'danger');
              return;
            }
            const tagline = currentTagline.trim() || 'Juego de mesa';
            const scoringType = currentMode || 'points';
            const defaultDuration = Math.max(5, Math.min(360, Number(currentDur) || 30));
            const minPlayers = Math.max(1, Math.min(12, Number(currentMinP) || 1));
            const maxPlayers = Math.max(minPlayers, Math.min(20, Number(currentMaxP) || minPlayers));
            const rulesNotes = (currentRulesNotes || '').trim();
            const parsedWinModes = currentWinModesStr.split(',').map((s) => s.trim()).filter(Boolean);
            const parsedPlayModes = existingGame?.extraType === 'last_bullet'
              ? (currentHasSolo ? ['PvP', 'Cooperativo', 'Solitario'] : ['PvP', 'Cooperativo'])
              : (currentHasSolo
                ? (scoringType === 'coop' ? ['Cooperativo', 'Solitario'] : ['Multijugador', 'Solitario'])
                : undefined);

            if (isEdit) {
              const target = games.find((g) => g.id === existingGame.id);
              if (target) {
                target.name = name;
                target.tagline = tagline;
                target.color = chosenColor.color;
                target.color2 = chosenColor.color2;
                target.icon = chosenIcon;
                target.scoringType = scoringType;
                target.weight = currentWeight;
                target.defaultDuration = defaultDuration;
                target.minPlayers = minPlayers;
                target.maxPlayers = maxPlayers;
                if (rulesNotes !== String(target.rulesNotes || '').trim()) {
                  target.rulesNotes = rulesNotes;
                  target.rulesUpdatedAt = Date.now();
                }
                target.metaUpdatedAt = Date.now();
                if (parsedWinModes.length > 0) {
                  target.winModes = parsedWinModes;
                  target.allowCustomWinMode = true;
                } else {
                  delete target.winModes;
                  delete target.allowCustomWinMode;
                }
                if (parsedPlayModes) {
                  target.playModes = parsedPlayModes;
                } else {
                  delete target.playModes;
                }
              }
              if (draft.gameId === existingGame.id) {
                draft.duration = defaultDuration;
                saveDraftLocal();
              }
              saveGamesLocal();
              closeModal();
              renderActiveTab();
              showToast(`${name} actualizado`, 'success');
            } else {
              const slug = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_') + '_' + Date.now().toString(36).slice(-3);
              const newGame = {
                id: slug,
                name,
                tagline,
                color: chosenColor.color,
                color2: chosenColor.color2,
                icon: chosenIcon,
                scoringType,
                weight: currentWeight,
                minPlayers,
                maxPlayers,
                defaultDuration,
                rulesNotes,
                extraType: 'none',
                ...(parsedWinModes.length > 0 ? { winModeLabel: 'Forma de victoria', winModes: parsedWinModes, allowCustomWinMode: true } : {}),
                ...(parsedPlayModes ? { playModes: parsedPlayModes } : {}),
              };
              games.push(newGame);
              deletedGameIds = deletedGameIds.filter((id) => id !== newGame.id);
              saveGamesLocal();
              saveDeletedGamesLocal();
              draft.gameId = newGame.id;
              draft.duration = newGame.defaultDuration;
              saveDraftLocal();
              closeModal();
              document.getElementById('header-subtitle').textContent = `${games.length} juegos en colección`;
              renderActiveTab();
              showToast(`${name} añadido a tu ludoteca`, 'success');
            }
          },
        },
      ],
    });

    document.getElementById('modal-body').onclick = (e) => {
      const mBtn = e.target.closest('[data-pick-mode]');
      if (mBtn) {
        syncFieldsFromDom();
        currentMode = mBtn.dataset.pickMode || 'points';
        renderForm();
        return;
      }
      const wBtn = e.target.closest('[data-pick-weight]');
      if (wBtn) {
        syncFieldsFromDom();
        currentWeight = wBtn.dataset.pickWeight || 'medium';
        renderForm();
        return;
      }
      const cBtn = e.target.closest('[data-pick-color]');
      if (cBtn) {
        syncFieldsFromDom();
        chosenColor = PALETTE_CHOICES[Number(cBtn.dataset.pickColor)];
        renderForm();
        return;
      }
      const iBtn = e.target.closest('[data-pick-icon]');
      if (iBtn) {
        syncFieldsFromDom();
        chosenIcon = iBtn.dataset.pickIcon;
        renderForm();
      }
    };
  };

  renderForm();
}

function confirmDeleteGame(gameId) {
  if (games.length <= 1) {
    showToast('Debes mantener al menos un juego en tu ludoteca', 'neutral');
    return;
  }
  const game = getGameById(gameId);
  const count = matchHistory.filter((m) => m.gameId === gameId).length;
  const extraNote = count > 0
    ? `Tus <strong>${count} ${count === 1 ? 'partida ya registrada' : 'partidas ya registradas'}</strong> en el historial se conservarán intactas.`
    : 'No tienes partidas registradas con este juego.';

  openModal({
    title: `¿Eliminar "${game.name}"?`,
    bodyHtml: `<p class="text-xs sm:text-sm text-inkMuted dark:text-white/75 leading-relaxed">Se quitará de tu ludoteca y del selector de nuevas partidas. ${extraNote}</p>`,
    actions: [
      { label: 'Cancelar' },
      {
        label: 'Sí, eliminar juego',
        className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-coralBrand text-white',
        onClick: () => {
          games = games.filter((g) => g.id !== gameId);
          if (!deletedGameIds.includes(gameId)) {
            deletedGameIds.push(gameId);
          }
          saveGamesLocal();
          saveDeletedGamesLocal();

          if (draft.gameId === gameId && games.length > 0) {
            draft.gameId = games[0].id;
            draft.duration = games[0].defaultDuration || 30;
            saveDraftLocal();
          }

          document.getElementById('header-subtitle').textContent = `${games.length} juegos en colección`;
          renderActiveTab();
          showToast(`${game.name} eliminado de la ludoteca`, 'neutral');
        },
      },
    ],
  });
}

function restoreDefaultGames() {
  let restored = 0;
  DEFAULT_GAMES.forEach((def) => {
    if (!games.some((g) => g.id === def.id)) {
      games.push(JSON.parse(JSON.stringify(def)));
      restored++;
    }
  });
  deletedGameIds = [];
  saveGamesLocal();
  saveDeletedGamesLocal();
  document.getElementById('header-subtitle').textContent = `${games.length} juegos en colección`;
  renderActiveTab();
  showToast(restored > 0 ? `${restored} ${restored === 1 ? 'juego restaurado' : 'juegos restaurados'}` : 'Ludoteca al día', 'success');
}

// =========================================================================
// 14. ELIMINAR PARTIDA
// =========================================================================
function startEditingMatch(matchId) {
  const m = matchHistory.find((x) => x.id === matchId);
  if (!m) return;
  const g = getGameById(m.gameId);

  resetAllCalculators();
  draft = createEmptyDraft(g.id);
  draft.editingMatchId = m.id;
  draft.editingCreatedAtMs = Number(m.createdAtMs) || Date.now();
  draft.editingOriginalSource = m.source || 'local';
  draft.date = m.date || todayISO();
  draft.dateSetOn = todayISO();
  draft.manualDateOverride = true;
  draft.duration = Number(m.duration) || g.defaultDuration || 30;
  draft.notes = m.notes || '';

  if (m.meta?.veladaId) {
    draft.veladaId = String(m.meta.veladaId);
    draft.veladaName = String(m.meta.veladaName || 'Velada');
  }
  if (m.meta?.playMode) draft.playMode = m.meta.playMode;
  if (m.meta?.boardSide) draft.harmoniesSide = m.meta.boardSide;
  if (m.meta?.spirit !== undefined) draft.harmoniesSpirit = Boolean(m.meta.spirit);
  if (Array.isArray(m.meta?.breakdown)) {
    const clonedBd = JSON.parse(JSON.stringify(m.meta.breakdown));
    draft.scoreBreakdown = clonedBd;
    if (g.extraType === 'harmonies') draft.harmoniesBreakdown = clonedBd;
  }
  if (m.meta?.calcSnapshot && m.meta.calcSnapshot.kind && m.meta.calcSnapshot.state) {
    draft.calcSnapshot = JSON.parse(JSON.stringify(m.meta.calcSnapshot));
  }
  if (m.meta?.map) draft.tfmMap = m.meta.map;
  if (m.meta?.generations) draft.tfmGenerations = Number(m.meta.generations) || 10;
  if (m.meta?.coopWon !== undefined) draft.coopWon = Boolean(m.meta.coopWon);
  if (m.meta?.level) draft.coopLevel = Number(m.meta.level) || 8;

  if (m.meta?.winType) {
    if (Array.isArray(g.winModes) && g.winModes.includes(m.meta.winType)) {
      draft.winMode = m.meta.winType;
    } else if (g.allowCustomWinMode) {
      draft.winMode = '__custom__';
      draft.customWinMode = m.meta.winType;
    }
  }

  if (Array.isArray(m.players) && m.players.length > 0) {
    draft.players = m.players.map((p) => ({
      name: p.name || '',
      score: p.score !== null && p.score !== undefined ? String(p.score) : '',
      winner: Boolean(p.winner),
      tag: p.tag || '',
    }));
  }

  // La calculadora se hidrata automáticamente al abrirla desde draft.calcSnapshot / breakdown
  if (g.quickCalc && typeof window.hydrateCalculatorFromDraft === 'function') {
    window.hydrateCalculatorFromDraft(g.quickCalc);
  }

  // Preserva el ganador exacto guardado (por si fue desempate manual o por cubos)
  draft.manualWinnerOverride = true;
  uiState.logGameSearch = '';
  uiState.logSearchOpen = false;
  saveDraftLocal();
  switchTab('log', { resetScroll: true });
  setTimeout(() => {
    const activePill = document.querySelector('[data-active-game-pill="true"]');
    if (activePill) activePill.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, 60);
  showToast(`Editando ${g.name}`, 'neutral');
}

function cancelEditingMatch() {
  const keepGame = draft.gameId;
  resetAllCalculators();
  draft = createEmptyDraft(keepGame);
  saveDraftLocal();
  renderLogTab();
  showToast('Edición cancelada', 'neutral');
}

function confirmDeleteMatch(matchId) {
  const targetMatch = matchHistory.find((m) => m.id === matchId);
  openModal({
    title: '¿Eliminar esta partida?',
    bodyHtml: '<p class="text-xs sm:text-sm text-inkMuted dark:text-white/70">Se borrará del historial permanentemente (y de Google Sheets ahora o en cuanto vuelvas a tener conexión).</p>',
    actions: [
      { label: 'Cancelar' },
      {
        label: 'Sí, eliminar',
        className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-coralBrand text-white',
        onClick: async () => {
          const needsRemoteDelete = targetMatch && (targetMatch.source === 'sheets' || Boolean(targetMatch.pendingReplaceId));
          const remoteIdToDelete = targetMatch?.pendingReplaceId || matchId;
          const hasSheetsUrl = Boolean(syncState.apiUrl || getSavedSheetsUrl());

          // Si estábamos editando esta misma partida, cancela la edición
          if (draft.editingMatchId === matchId) {
            draft = createEmptyDraft(draft.gameId);
            saveDraftLocal();
          }

          try {
            if (needsRemoteDelete && syncState.connected && syncState.apiUrl) {
              showToast('Eliminando de Sheets...', 'neutral');
              await fetchSheetsJson(syncState.apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify({ action: 'delete', pin: syncState.pin || '', partidaId: remoteIdToDelete }),
              });
            } else if (needsRemoteDelete && hasSheetsUrl) {
              if (!pendingDeletes.includes(remoteIdToDelete)) {
                pendingDeletes.push(remoteIdToDelete);
                savePendingDeletesLocal();
              }
            }
            matchHistory = matchHistory.filter((m) => m.id !== matchId);
            saveHistoryLocal();
            rebuildFrequentPlayersFromHistory();
            renderSyncBadge();
            updateNavBadge();
            renderActiveTab();
            showToast(
              needsRemoteDelete && !syncState.connected && hasSheetsUrl
                ? 'Eliminada localmente · se borrará de Sheets al reconectar'
                : 'Partida eliminada',
              'neutral'
            );
          } catch (err) {
            console.error(err);
            if (needsRemoteDelete && !pendingDeletes.includes(remoteIdToDelete)) {
              pendingDeletes.push(remoteIdToDelete);
              savePendingDeletesLocal();
            }
            matchHistory = matchHistory.filter((m) => m.id !== matchId);
            saveHistoryLocal();
            rebuildFrequentPlayersFromHistory();
            activateLocalMode('Sin conexión. Borrado añadido a la cola offline.');
            showToast('Eliminada localmente · pendiente en Sheets', 'neutral');
          }
        },
      },
    ],
  });
}

// =========================================================================
// 15. NAVEGACIÓN Y ENLACE DE EVENTOS
// =========================================================================
const tabScrollTops = { log: 0, history: 0, stats: 0, shelf: 0 };
let hasInitializedTabs = false;

function switchTab(tabName, { resetScroll = false } = {}) {
  const scroller = document.getElementById('main-scroll');

  // Tocar la pestaña ya activa sube suavemente al principio (comportamiento iOS nativo)
  if (hasInitializedTabs && tabName === uiState.activeTab && !resetScroll) {
    if (scroller) scroller.scrollTo({ top: 0, behavior: 'smooth' });
    tabScrollTops[tabName] = 0;
    return;
  }

  // Guarda la posición actual antes de cambiar de pestaña
  if (hasInitializedTabs && scroller) {
    tabScrollTops[uiState.activeTab] = scroller.scrollTop;
  }

  const sections = ['log', 'history', 'stats', 'shelf'];
  const prevIdx = sections.indexOf(uiState.activeTab);
  const nextIdx = sections.indexOf(tabName);
  const animClass = !hasInitializedTabs || prevIdx === nextIdx
    ? 'view-fade'
    : (nextIdx > prevIdx ? 'tab-slide-right' : 'tab-slide-left');

  uiState.activeTab = tabName;
  hasInitializedTabs = true;

  sections.forEach((s) => {
    const secEl = document.getElementById(`view-${s}`);
    const isTarget = s === tabName;
    secEl.classList.toggle('hidden', !isTarget);
    if (isTarget) {
      secEl.classList.remove('view-fade', 'tab-slide-right', 'tab-slide-left');
      void secEl.offsetWidth;
      secEl.classList.add(animClass);
    }
  });

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    const active = btn.dataset.nav === tabName;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-current', active ? 'page' : 'false');
  });

  const subMap = {
    log: 'Registrar nueva partida',
    history: `${matchHistory.length} ${matchHistory.length === 1 ? 'partida registrada' : 'partidas registradas'}`,
    stats: 'Estadísticas y récords',
    shelf: `${games.length} juegos en colección`,
  };
  document.getElementById('header-subtitle').textContent = subMap[tabName] || 'Diario de Partidas';

  if (tabName === 'log') syncDraftDateToToday();
  if (tabName === 'shelf') {
    uiState.shelfProfileKey = SHELF_HOME_KEY;
  }
  if (tabName === 'stats') {
    const today = todayISO();
    uiState.heatmapSelectedDate = today;
    uiState.heatmapMonthKey = today.slice(0, 7);
  }
  if (tabName !== 'stats') destroyActiveCharts();
  renderActiveTab();

  if (scroller) {
    const targetY = resetScroll ? 0 : (tabScrollTops[tabName] || 0);
    if (resetScroll) tabScrollTops[tabName] = 0;
    requestAnimationFrame(() => { scroller.scrollTop = targetY; });
  }

  if (tabName === 'shelf' || tabName === 'history' || tabName === 'stats') {
    triggerBackgroundSync(20000);
  }
}

function renderActiveTab() {
  if (uiState.activeTab === 'log') renderLogTab();
  else if (uiState.activeTab === 'history') renderHistoryTab();
  else if (uiState.activeTab === 'stats') ensureStatsAndRun('renderStatsTab');
  else if (uiState.activeTab === 'shelf') renderShelfTab();
}

function bindGlobalEvents() {
  document.getElementById('btn-theme-toggle').addEventListener('click', () => {
    const isDark = document.documentElement.classList.contains('dark');
    applyTheme(isDark ? 'light' : 'dark');
  });

  document.getElementById('btn-sync-settings').addEventListener('click', openSyncSettingsModal);
  document.getElementById('modal-close-x').addEventListener('click', closeModal);
  document.getElementById('modal-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'modal-backdrop') closeModal();
  });

  // Gesto nativo de cierre arrastrando hacia abajo (swipe-to-dismiss) en modales móvil
  (() => {
    const backdrop = document.getElementById('modal-backdrop');
    const card = document.getElementById('modal-card');
    const modalBody = document.getElementById('modal-body');
    if (!backdrop || !card || !modalBody) return;

    let startY = 0;
    let startX = 0;
    let startTime = 0;
    let currentDy = 0;
    let dragging = false;
    let eligible = false;

    card.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      if (backdrop.classList.contains('hidden')) return;
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      if (e.target.closest && e.target.closest('[data-star-scrubber]')) return;
      const inBody = modalBody.contains(e.target);
      if (inBody && modalBody.scrollTop > 2) return;
      startY = e.touches[0].clientY;
      startX = e.touches[0].clientX;
      startTime = Date.now();
      currentDy = 0;
      dragging = false;
      eligible = true;
    }, { passive: true });

    card.addEventListener('touchmove', (e) => {
      if (!eligible || e.touches.length !== 1) return;
      const dy = e.touches[0].clientY - startY;
      const dx = Math.abs(e.touches[0].clientX - startX);
      if (!dragging) {
        if (dy < 8 || dx > dy) {
          if (dy < -8 || dx > 14) eligible = false;
          return;
        }
        if (modalBody.contains(e.target) && modalBody.scrollTop > 2) {
          eligible = false;
          return;
        }
        dragging = true;
        card.classList.remove('is-snapping');
        card.classList.add('is-dragging');
      }
      if (dy > 0) {
        currentDy = dy;
        card.style.transform = `translate3d(0, ${dy}px, 0)`;
        const fade = Math.max(0.12, 0.55 * (1 - Math.min(1, dy / 340)));
        backdrop.style.backgroundColor = `rgba(0, 0, 0, ${fade.toFixed(3)})`;
      }
    }, { passive: true });

    const finishDrag = () => {
      if (!dragging) {
        eligible = false;
        return;
      }
      const dt = Math.max(1, Date.now() - startTime);
      const velocity = currentDy / dt;
      dragging = false;
      eligible = false;
      card.classList.remove('is-dragging');
      card.classList.add('is-snapping');

      if (currentDy > 95 || (currentDy > 42 && velocity > 0.45)) {
        card.style.transform = `translate3d(0, 100%, 0)`;
        backdrop.style.backgroundColor = 'rgba(0, 0, 0, 0)';
        setTimeout(() => closeModal(), 200);
      } else {
        card.style.transform = 'translate3d(0, 0, 0)';
        backdrop.style.backgroundColor = '';
        setTimeout(() => {
          card.classList.remove('is-snapping');
          card.style.transform = '';
        }, 280);
      }
    };
    card.addEventListener('touchend', finishDrag, { passive: true });
    card.addEventListener('touchcancel', finishDrag, { passive: true });
  })();

  // Gesto nativo Pull-to-Refresh en #main-scroll para sincronizar con Sheets
  (() => {
    const scroller = document.getElementById('main-scroll');
    const appBg = document.getElementById('app-bg');
    if (!scroller || !appBg) return;

    const pill = document.createElement('div');
    pill.id = 'ptr-pill';
    pill.className = 'ptr-pill';
    pill.setAttribute('aria-hidden', 'true');
    pill.innerHTML = `
      <svg id="ptr-icon" class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>
      </svg>
      <span id="ptr-text">Desliza para sincronizar</span>
    `;
    appBg.appendChild(pill);

    const iconEl = pill.querySelector('#ptr-icon');
    const textEl = pill.querySelector('#ptr-text');
    const THRESHOLD = 56;
    let startY = 0;
    let startX = 0;
    let pulling = false;
    let eligible = false;
    let pullDist = 0;
    let readyTriggered = false;
    let refreshing = false;

    const resetPill = () => {
      pill.classList.remove('is-dragging', 'is-ready', 'is-refreshing');
      pill.style.opacity = '';
      pill.style.transform = '';
      if (iconEl) {
        iconEl.classList.remove('spin-fast');
        iconEl.style.transform = '';
      }
      pulling = false;
      eligible = false;
      pullDist = 0;
      readyTriggered = false;
    };

    scroller.addEventListener('touchstart', (e) => {
      if (refreshing || e.touches.length !== 1) return;
      const backdrop = document.getElementById('modal-backdrop');
      if (backdrop && !backdrop.classList.contains('hidden')) return;
      if (scroller.scrollTop > 1) return;
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.target.closest('.scroll-strip, .scroll-strip-cards, .overflow-x-auto')) return;
      startY = e.touches[0].clientY;
      startX = e.touches[0].clientX;
      eligible = true;
      pulling = false;
      pullDist = 0;
      readyTriggered = false;
    }, { passive: true });

    scroller.addEventListener('touchmove', (e) => {
      if (!eligible || refreshing || e.touches.length !== 1) return;
      if (scroller.scrollTop > 1) { eligible = false; return; }
      const dy = e.touches[0].clientY - startY;
      const dx = Math.abs(e.touches[0].clientX - startX);
      if (!pulling) {
        if (dy < 10) {
          if (dy < -8 || dx > 16) eligible = false;
          return;
        }
        if (dx > dy * 0.72) { eligible = false; return; }
        pulling = true;
        pill.classList.add('is-dragging');
      }
      pullDist = Math.min(84, Math.max(0, dy * 0.46));
      const ratio = Math.min(1, pullDist / THRESHOLD);
      pill.style.opacity = String(Math.min(1, ratio * 1.15).toFixed(3));
      pill.style.transform = `translate3d(-50%, ${Math.round(-18 + pullDist * 0.44)}px, 0) scale(${(0.92 + ratio * 0.08).toFixed(3)})`;
      if (iconEl) iconEl.style.transform = `rotate(${Math.round(ratio * 220)}deg)`;

      const isReady = pullDist >= THRESHOLD;
      pill.classList.toggle('is-ready', isReady);
      if (textEl) {
        textEl.textContent = isReady
          ? (getSavedSheetsUrl() ? 'Suelta para sincronizar' : 'Suelta para refrescar')
          : (getSavedSheetsUrl() ? 'Desliza para sincronizar' : 'Desliza para refrescar');
      }
      if (isReady && !readyTriggered) {
        readyTriggered = true;
        try { if (navigator.vibrate) navigator.vibrate(12); } catch (err) {}
      } else if (!isReady) {
        readyTriggered = false;
      }
    }, { passive: true });

    const finishPull = async () => {
      if (!pulling) { eligible = false; return; }
      const shouldRefresh = pullDist >= THRESHOLD;
      if (!shouldRefresh) {
        resetPill();
        return;
      }

      refreshing = true;
      pulling = false;
      eligible = false;
      pill.classList.remove('is-dragging', 'is-ready');
      pill.classList.add('is-refreshing');
      pill.style.opacity = '';
      pill.style.transform = '';
      if (iconEl) {
        iconEl.style.transform = '';
        iconEl.classList.add('spin-fast');
      }
      if (textEl) textEl.textContent = getSavedSheetsUrl() ? 'Sincronizando…' : 'Actualizando…';

      try {
        if (getSavedSheetsUrl()) {
          await Promise.allSettled([
            syncFromSheets({ silent: false }),
            checkSwUpdateThrottled(true),
          ]);
        } else {
          renderActiveTab();
          showToast('Vista actualizada (modo local)', 'neutral');
          await new Promise((r) => setTimeout(r, 380));
        }
      } finally {
        refreshing = false;
        resetPill();
      }
    };

    scroller.addEventListener('touchend', finishPull, { passive: true });
    scroller.addEventListener('touchcancel', () => { if (!refreshing) resetPill(); }, { passive: true });
  })();

  let segResizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(segResizeTimer);
    segResizeTimer = setTimeout(() => requestAnimationFrame(syncSegmentedControls), 140);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const backdrop = document.getElementById('modal-backdrop');
      if (backdrop && !backdrop.classList.contains('hidden')) {
        closeModal();
      }
    }
  });

  // Al volver a la app: actualiza fecha, sincroniza datos de Sheets y busca nueva versión en GitHub
  const handleAppResume = () => {
    if (syncDraftDateToToday() && uiState.activeTab === 'log') {
      renderLogTab();
    }
    ensureTimerTick();
    triggerBackgroundSync(15000);
    checkSwUpdateThrottled(false);
  };
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') handleAppResume();
  });
  window.addEventListener('pageshow', handleAppResume);
  window.addEventListener('focus', () => {
    if (syncDraftDateToToday() && uiState.activeTab === 'log') {
      renderLogTab();
    }
    ensureTimerTick();
    triggerBackgroundSync(20000);
  });
  window.addEventListener('online', () => {
    if (getSavedSheetsUrl()) {
      syncFromSheets({ silent: getPendingSyncCount() === 0 && !syncState.catalogDirty });
    }
    checkSwUpdateThrottled(false);
  });

  document.body.addEventListener('click', (e) => {
    const navBtn = e.target.closest('[data-nav]');
    if (navBtn) {
      switchTab(navBtn.dataset.nav);
      return;
    }

    const el = e.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;

    switch (action) {
      case 'select-game': {
        const g = getGameById(el.dataset.gameId);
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
        renderLogTab();
        setTimeout(() => {
          const activePill = document.querySelector('[data-active-game-pill="true"]');
          if (activePill) activePill.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }, 30);
        break;
      }
      case 'quick-log-game': {
        const g = getGameById(el.dataset.gameId);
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
        switchTab('log', { resetScroll: true });
        setTimeout(() => {
          const activePill = document.querySelector('[data-active-game-pill="true"]');
          if (activePill) activePill.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }, 60);
        break;
      }
      case 'set-play-mode': {
        const val = el.dataset.val;
        draft.playMode = val;
        const g = getGameById(draft.gameId);
        const soloNow = isDraftSoloMode(g);
        if (soloNow && draft.players.length > 1) {
          // Elimina filas secundarias totalmente vacías al pasar a Solitario
          const filled = draft.players.filter((p) => p.name.trim() || (p.score !== '' && p.score !== null) || p.winner || (p.tag || '').trim());
          draft.players = filled.length > 0 ? filled : [draft.players[0]];
        } else if (!soloNow && draft.players.length === 1) {
          draft.players.push({ name: '', score: '', winner: false, tag: '' });
        }
        saveDraftLocal();
        renderLogTab();
        break;
      }
      case 'set-win-mode': {
        const val = el.dataset.val;
        draft.winMode = val;
        saveDraftLocal();
        renderLogTab();
        if (val === '__custom__') {
          const inp = document.getElementById('draft-custom-win-mode');
          if (inp) inp.focus();
        }
        break;
      }
      case 'open-quick-calc': {
        openScorerByKind(el.dataset.calc);
        break;
      }
      case 'open-quick-calc-for': {
        const g = getGameById(el.dataset.gameId);
        draft.gameId = g.id;
        draft.duration = g.defaultDuration || 20;
        saveDraftLocal();
        switchTab('log', { resetScroll: true });
        openScorerByKind(el.dataset.calc);
        break;
      }
      case 'open-player-profiles': {
        openPlayerProfilesModal();
        break;
      }
      case 'view-harmonies-breakdown': {
        openHarmoniesBreakdownModal(el.dataset.id);
        break;
      }
      case 'add-draft-player': {
        if (draft.players.length < 10) {
          draft.players.push({ name: '', score: '', winner: false, tag: '' });
          saveDraftLocal();
          renderLogTab();
        }
        break;
      }
      case 'remove-draft-player': {
        const idx = Number(el.dataset.idx);
        if (draft.players.length > 1) {
          draft.players.splice(idx, 1);
          syncAutoWinners();
          saveDraftLocal();
          renderLogTab();
        }
        break;
      }
      case 'quick-fill-player': {
        const name = el.dataset.name;
        const emptyIdx = draft.players.findIndex((p) => !p.name.trim());
        if (emptyIdx >= 0) {
          draft.players[emptyIdx].name = name;
        } else if (draft.players.length < 10) {
          draft.players.push({ name, score: '', winner: false, tag: '' });
        }
        saveDraftLocal();
        renderLogTab();
        break;
      }
      case 'toggle-player-winner': {
        const idx = Number(el.dataset.idx);
        draft.manualWinnerOverride = true;
        draft.players[idx].winner = !draft.players[idx].winner;
        saveDraftLocal();
        renderLogTab();
        break;
      }
      case 'set-draft-field': {
        draft[el.dataset.field] = el.dataset.val;
        saveDraftLocal();
        renderLogTab();
        break;
      }
      case 'toggle-draft-bool': {
        draft[el.dataset.field] = !draft[el.dataset.field];
        saveDraftLocal();
        renderLogTab();
        break;
      }
      case 'set-draft-bool': {
        draft[el.dataset.field] = el.dataset.val === 'true';
        saveDraftLocal();
        renderLogTab();
        break;
      }
      case 'step-tfm-gen': {
        draft.tfmGenerations = Math.max(1, Math.min(30, (draft.tfmGenerations || 10) + Number(el.dataset.delta)));
        saveDraftLocal();
        renderLogTab();
        break;
      }
      case 'step-coop-level': {
        draft.coopLevel = Math.max(1, Math.min(12, (draft.coopLevel || 8) + Number(el.dataset.delta)));
        saveDraftLocal();
        renderLogTab();
        break;
      }
      case 'set-duration': {
        draft.duration = Number(el.dataset.val);
        saveDraftLocal();
        renderLogTab();
        break;
      }
      case 'reset-draft-date': {
        syncDraftDateToToday({ force: true });
        renderLogTab();
        break;
      }
      case 'clear-draft': {
        const keepGame = draft.gameId;
        resetAllCalculators();
        draft = createEmptyDraft(keepGame);
        saveDraftLocal();
        renderLogTab();
        showToast('Formulario limpiado', 'neutral');
        break;
      }
      case 'save-match': {
        saveDraftMatch();
        break;
      }
      case 'delete-match': {
        confirmDeleteMatch(el.dataset.id);
        break;
      }
      case 'refresh-sheets': {
        syncFromSheets({ silent: false });
        break;
      }
      case 'set-history-profile': {
        uiState.historyProfileKey = normName(el.dataset.key) || SHELF_HOME_KEY;
        uiState.historyFilterGame = 'all';
        uiState.historyLimit = 30;
        uiState.expandedHistoryLedgerId = null;
        renderHistoryTab();
        break;
      }
      case 'toggle-ledger-match': {
        const mid = el.dataset.id;
        uiState.expandedHistoryLedgerId = uiState.expandedHistoryLedgerId === mid ? null : mid;
        updateHistoryDynamicRegion();
        break;
      }
      case 'filter-history-game': {
        uiState.historyFilterGame = el.dataset.val;
        uiState.historyLimit = 30;
        updateHistoryDynamicRegion();
        break;
      }
      case 'set-history-group-mode': {
        uiState.historyGroupMode = el.dataset.val === 'flat' ? 'flat' : 'sessions';
        updateHistoryDynamicRegion();
        break;
      }
      case 'toggle-session-collapse': {
        const dtIso = el.dataset.date || '';
        if (dtIso) {
          if (!uiState.collapsedSessionDates) uiState.collapsedSessionDates = {};
          uiState.collapsedSessionDates[dtIso] = !uiState.collapsedSessionDates[dtIso];
          updateHistoryDynamicRegion();
        }
        break;
      }
      case 'toggle-velada-collapse': {
        const vId = el.dataset.veladaId || '';
        if (vId) {
          if (!uiState.collapsedVeladaIds) uiState.collapsedVeladaIds = {};
          uiState.collapsedVeladaIds[vId] = !uiState.collapsedVeladaIds[vId];
          updateHistoryDynamicRegion();
        }
        break;
      }
      case 'start-velada': {
        openStartVeladaModal();
        break;
      }
      case 'finish-velada': {
        finishActiveVelada();
        break;
      }
      case 'create-velada': {
        openVeladaEditorModal(null);
        break;
      }
      case 'edit-velada': {
        openVeladaEditorModal(el.dataset.veladaId || null);
        break;
      }
      case 'load-more-history': {
        uiState.historyLimit = (Number(uiState.historyLimit) || 30) + 30;
        updateHistoryDynamicRegion();
        break;
      }
      case 'filter-stats-game': {
        uiState.statsFilterGame = el.dataset.val;
        ensureStatsAndRun('renderStatsTab');
        break;
      }
      case 'set-stats-donut-mode': {
        uiState.statsDonutMode = el.dataset.val === 'hours' ? 'hours' : 'plays';
        ensureStatsAndRun('renderStatsTab');
        break;
      }
      case 'set-stats-subtab': {
        const val = el.dataset.val;
        const nextSub = (val === 'badges' || val === 'ranking') ? val : 'overview';
        if (nextSub === uiState.statsSubTab) break;
        const order = ['overview', 'ranking', 'badges'];
        uiState.statsSubTabDir = order.indexOf(nextSub) > order.indexOf(uiState.statsSubTab) ? 'right' : 'left';
        uiState.statsSubTab = nextSub;
        ensureStatsAndRun('renderStatsTab');
        const scroller = document.getElementById('main-scroll');
        if (scroller) scroller.scrollTo({ top: 0, behavior: 'smooth' });
        break;
      }
      case 'step-stats-hero': {
        ensureStatsAndRun('stepStatsHeroDeck', Number(el.dataset.delta) || 1);
        break;
      }
      case 'jump-stats-hero': {
        ensureStatsAndRun('jumpStatsHeroDeck', Number(el.dataset.idx) || 0);
        break;
      }
      case 'step-trophy-slide': {
        ensureStatsAndRun('stepTrophyHallSlide', Number(el.dataset.delta) || 1);
        break;
      }
      case 'jump-trophy-slide': {
        ensureStatsAndRun('jumpTrophyHallSlide', Number(el.dataset.idx) || 0);
        break;
      }
      case 'open-rating-info': {
        openRatingInfoModal();
        break;
      }
      case 'set-ranking-season': {
        uiState.rankingSeasonId = el.dataset.val || 'all';
        ensureStatsAndRun('renderStatsTab');
        break;
      }
      case 'open-seasons-palmares': {
        openSeasonsPalmaresModal(uiState.statsFilterGame);
        break;
      }
      case 'toggle-reset-preview': {
        uiState.rankingResetPreviewOpen = !uiState.rankingResetPreviewOpen;
        ensureStatsAndRun('renderStatsTab');
        break;
      }
      case 'open-player-rating-detail': {
        const sId = el.dataset.seasonId || (uiState.activeTab === 'stats' && uiState.statsSubTab === 'ranking' ? (uiState.rankingSeasonId || 'all') : 'all');
        const gId = uiState.activeTab === 'stats' ? uiState.statsFilterGame : 'all';
        openPlayerRatingDetailModal(el.dataset.key || '', gId, sId);
        break;
      }
      case 'toast-vs-duel': {
        if (el.dataset.msg) showToast(el.dataset.msg, 'neutral');
        break;
      }
      case 'open-stats-player-filter': {
        ensureStatsAndRun('openStatsPlayerFilterModal');
        break;
      }
      case 'clear-stats-player-filter': {
        uiState.statsPlayerMode = 'all';
        uiState.statsPlayerA = '';
        uiState.statsPlayerB = '';
        uiState.trophyHallSlide = 0;
        uiState.trophyHallDir = '';
        ensureStatsAndRun('renderStatsTab');
        break;
      }
      case 'open-add-game': {
        openGameModal(null);
        break;
      }
      case 'open-edit-game': {
        const g = games.find((x) => x.id === el.dataset.gameId);
        if (g) openGameModal(g);
        break;
      }
      case 'confirm-delete-game': {
        confirmDeleteGame(el.dataset.gameId);
        break;
      }
      case 'restore-default-games': {
        restoreDefaultGames();
        break;
      }
      case 'toggle-log-search': {
        uiState.logSearchOpen = !uiState.logSearchOpen;
        if (!uiState.logSearchOpen) uiState.logGameSearch = '';
        renderLogTab();
        if (uiState.logSearchOpen) {
          const inp = document.getElementById('log-game-search-input');
          if (inp) inp.focus();
        }
        break;
      }
      case 'set-shelf-sort': {
        uiState.shelfSort = el.dataset.val || 'default';
        renderShelfTab();
        break;
      }
      case 'set-shelf-profile': {
        setActiveShelfProfile(el.dataset.key || SHELF_HOME_KEY);
        renderShelfTab();
        break;
      }
      case 'toggle-corp-picker': {
        const idx = Number(el.dataset.idx);
        uiState.openCorpPickerIdx = uiState.openCorpPickerIdx === idx ? -1 : idx;
        renderLogTab();
        break;
      }
      case 'pick-player-tag': {
        const idx = Number(el.dataset.idx);
        if (draft.players[idx]) {
          draft.players[idx].tag = el.dataset.val || '';
          saveDraftLocal();
        }
        uiState.openCorpPickerIdx = -1;
        renderLogTab();
        break;
      }
      case 'edit-match': {
        startEditingMatch(el.dataset.id);
        break;
      }
      case 'cancel-edit-match': {
        cancelEditingMatch();
        break;
      }
      case 'toggle-timer-panel': {
        uiState.timerOpen = !uiState.timerOpen;
        renderLogTab();
        break;
      }
      case 'focus-timer': {
        uiState.timerOpen = true;
        switchTab('log', { resetScroll: true });
        break;
      }
      case 'timer-toggle': {
        toggleMatchTimer();
        break;
      }
      case 'timer-reset': {
        resetMatchTimer();
        break;
      }
      case 'timer-apply': {
        applyMatchTimerToDuration();
        break;
      }
      case 'set-log-game-mode': {
        uiState.logGameMode = el.dataset.val || 'recent';
        renderLogTab();
        break;
      }
      case 'toggle-favorite-game': {
        toggleFavoriteGame(el.dataset.gameId);
        break;
      }
      case 'open-game-sheet': {
        openGameSheetModal(el.dataset.gameId);
        break;
      }
      case 'open-quick-rate': {
        openQuickRateModal(el.dataset.gameId);
        break;
      }
      case 'open-ratings-overview': {
        openRatingsOverviewModal(el.dataset.scope || 'all');
        break;
      }
      case 'open-patch-notes': {
        openPatchNotesModal();
        break;
      }
      case 'open-table-tools': {
        openTableToolsModal(null);
        break;
      }
      case 'open-table-tools-tab': {
        openTableToolsModal(el.dataset.tab || 'picker');
        break;
      }
      case 'share-match-png': {
        ensureShareAndRun('openShareMatchPngModal', el.dataset.id);
        break;
      }
      case 'open-recap-png': {
        ensureShareAndRun('openRecapPngModal');
        break;
      }
      case 'step-heatmap-month': {
        const targetMonth = el.dataset.val || '';
        uiState.heatmapMonthKey = targetMonth;
        uiState.heatmapSelectedDate = targetMonth === todayISO().slice(0, 7) ? todayISO() : '';
        ensureStatsAndRun('updateStatsHeatmapPartial');
        break;
      }
      case 'reset-heatmap-today': {
        const today = todayISO();
        uiState.heatmapMonthKey = today.slice(0, 7);
        uiState.heatmapSelectedDate = today;
        ensureStatsAndRun('updateStatsHeatmapPartial');
        break;
      }
      case 'set-recent-points-mode': {
        uiState.statsRecentPointsMode = el.dataset.val === 'top' ? 'top' : 'recent';
        ensureStatsAndRun('renderStatsTab');
        break;
      }
      case 'select-heatmap-day': {
        ensureStatsAndRun('selectHeatmapDayPartial', el.dataset.iso || '');
        break;
      }
      case 'set-dusty-tab': {
        uiState.dustyTab = el.dataset.val === 'unplayed' ? 'unplayed' : 'dusty';
        ensureStatsAndRun('updateStatsDustyPartial');
        break;
      }
      case 'rematch-match': {
        const m = matchHistory.find((x) => x.id === el.dataset.id);
        if (m) {
          const g = getGameById(m.gameId);
          resetAllCalculators();
          draft = createEmptyDraft(g.id);
          draft.duration = m.duration || g.defaultDuration || 30;
          if (Array.isArray(m.players) && m.players.length > 0) {
            draft.players = m.players.map((p) => ({ name: p.name || '', score: '', winner: false, tag: '' }));
          }
          if (m.meta?.playMode) draft.playMode = m.meta.playMode;
          if (m.meta?.boardSide) draft.harmoniesSide = m.meta.boardSide;
          if (m.meta?.spirit !== undefined) draft.harmoniesSpirit = Boolean(m.meta.spirit);
          saveDraftLocal();
          switchTab('log', { resetScroll: true });
          showToast(`Revancha lista: ${g.name}`, 'success');
        }
        break;
      }
    }
  });
}

// =========================================================================
// 15B. PUENTES DE CARGA DIFERIDA (SCORERS, SHARE PNG Y STATS)
// =========================================================================
function ensureStatsAndRun(fnName, ...args) {
  if (typeof window[fnName] === 'function') {
    window[fnName](...args);
    return;
  }
  const container = document.getElementById('view-stats');
  if (fnName === 'renderStatsTab' && container && !container.innerHTML.trim()) {
    container.innerHTML = `
      <div class="card-pro rounded-[26px] p-10 text-center space-y-2.5 anim-in">
        <div class="w-10 h-10 mx-auto rounded-2xl bg-emeraldBrand/12 text-emeraldBrand flex items-center justify-center">
          <svg class="w-5 h-5 spin-fast" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10" stroke-opacity="0.22"/><path d="M12 2a10 10 0 0 1 10 10"/></svg>
        </div>
        <div class="text-xs font-bold text-inkMuted dark:text-white/60">Cargando estadísticas...</div>
      </div>
    `;
  }
  window.ensureLazyModule('views-stats')
    .then(() => {
      if (typeof window[fnName] === 'function') {
        if (fnName === 'renderStatsTab' && uiState.activeTab !== 'stats') return;
        window[fnName](...args);
      }
    })
    .catch(() => showToast('No se pudo cargar el módulo de estadísticas', 'danger'));
}

function openScorerByKind(calcKind) {
  const dispatch = () => {
    if (calcKind === 'harmonies') openHarmoniesScorer();
    else if (calcKind === 'wyrmspan') openWyrmspanScorer();
    else if (calcKind === 'tfm') openTfmScorer();
    else if (calcKind === 'ttr') openTtrScorer();
    else if (calcKind === 'flip7') openFlip7Scorer();
    else if (calcKind === 'sushigo') openSushiGoScorer();
    else if (calcKind === 'skullking') openSkullKingScorer();
    else if (calcKind === 'faraway') openFarawayScorer();
    else if (calcKind === 'odin') openOdinScorer();
  };
  if (typeof window.openHarmoniesScorer === 'function') {
    dispatch();
    return;
  }
  showToast('Cargando marcador...', 'neutral');
  window.ensureLazyModule('scorers')
    .then(dispatch)
    .catch(() => showToast('No se pudo cargar el marcador', 'danger'));
}

function ensureShareAndRun(fnName, ...args) {
  if (typeof window[fnName] === 'function') {
    window[fnName](...args);
    return;
  }
  showToast('Preparando tarjeta PNG...', 'neutral');
  window.ensureLazyModule('share')
    .then(() => {
      if (typeof window[fnName] === 'function') window[fnName](...args);
    })
    .catch(() => showToast('No se pudo cargar el generador de tarjetas', 'danger'));
}

// =========================================================================
// 16. ARRANQUE
// =========================================================================
window.bootLudotecaApp = function bootLudotecaApp() {
  const start = () => {
    syncIosStandaloneViewport();
    window.addEventListener('resize', syncIosStandaloneViewport, { passive: true });
    window.addEventListener('orientationchange', () => setTimeout(syncIosStandaloneViewport, 120), { passive: true });
    window.addEventListener('pageshow', syncIosStandaloneViewport, { passive: true });
    initTheme();
    renderAppVersionBadge();
    setupPwaAssets();
    registerOfflineServiceWorker();
    loadLocalData();
    bindGlobalEvents();
    renderSyncBadge();
    updateNavBadge();
    ensureTimerTick();
    switchTab('log');

    const initialUrl = getSavedSheetsUrl();
    if (initialUrl) {
      syncState.apiUrl = initialUrl;
      syncState.pin = getSavedPin();
      syncFromSheets({ silent: true });
    }

    // Precarga en segundo plano del módulo Stats cuando el dispositivo esté libre
    const preloadStats = () => {
      if (typeof window.ensureLazyModule === 'function') {
        window.ensureLazyModule('views-stats').catch(() => {});
      }
    };
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(preloadStats, { timeout: 1800 });
    } else {
      setTimeout(preloadStats, 900);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
};
