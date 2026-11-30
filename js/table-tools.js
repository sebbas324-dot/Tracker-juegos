// Ludoteca v5.3 — Módulo Lazy: Utilidades de Mesa (Decisor, Sorteo, Rondas y Turno)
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
                  <div class="text-xs font-extrabold text-ink dark:text-white truncate">${isGameFavoriteFor(c) ? '★ ' : ''}${esc(getCompactGameName(c))}</div>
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
      pushCurrentModalToStack(() => openTableToolsModal('picker'));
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

