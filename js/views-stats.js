// Ludoteca v5.0 — Módulo Lazy: Pestaña Stats, Ranking, Insignias y Gráficas
const PLAYER_CHART_PALETTE = [
  '#2B7A58', '#D9911E', '#2563EB', '#D04E36', '#7C3AED',
  '#0D9488', '#E11D48', '#0284C7', '#CA8A04', '#475569'
];


function openStatsPlayerFilterModal() {
  const allPlayers = getAllPlayersWithCounts();
  if (allPlayers.length === 0) {
    showToast('Registra al menos una partida para filtrar jugadores', 'neutral');
    return;
  }

  let tempMode = uiState.statsPlayerMode || 'all';
  let tempA = uiState.statsPlayerA || allPlayers[0]?.name || '';
  let tempB = uiState.statsPlayerB || allPlayers[1]?.name || '';
  let activeVsSlot = null; // null | 'A' | 'B'

  if (tempMode === 'vs' && allPlayers.length < 2) tempMode = 'single';
  if (normName(tempA) === normName(tempB) && allPlayers.length >= 2) {
    const alt = allPlayers.find((p) => p.key !== normName(tempA));
    if (alt) tempB = alt.name;
  }

  const renderModalContent = () => {
    const canCompare = allPlayers.length >= 2;
    const statsA = allPlayers.find((p) => p.key === normName(tempA));
    const statsB = allPlayers.find((p) => p.key === normName(tempB));
    let pickerBody = '';

    if (tempMode === 'all') {
      pickerBody = `
        <div class="p-4 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 text-center space-y-1.5">
          <div class="text-xs font-extrabold text-ink dark:text-white">Vista General de toda la ludoteca</div>
          <p class="text-[11px] text-inkMuted dark:text-white/60 leading-relaxed">
            Muestra gráficas, estadísticas globales e insignias entre los <strong>${allPlayers.length}</strong> ${allPlayers.length === 1 ? 'jugador registrado' : 'jugadores registrados'}.
          </p>
        </div>
      `;
    } else if (tempMode === 'single') {
      pickerBody = `
        <div class="space-y-2.5">
          <div class="text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Elige un jugador</div>
          <div class="grid grid-cols-2 gap-2">
            ${allPlayers.map((p) => {
              const sel = normName(tempA) === p.key;
              return `
                <button type="button" data-pf="pick-a" data-name="${esc(p.name)}"
                  class="btn-tap p-3 rounded-2xl border text-left transition-all flex items-center gap-2.5 ${
                    sel
                      ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent shadow-sm'
                      : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-[#E2DACE] dark:border-white/12'
                  }">
                  ${renderPlayerAvatarHtml(p.name, 'w-8 h-8 text-[11px] ring-1 ring-white/25')}
                  <div class="min-w-0">
                    <div class="text-xs font-extrabold truncate">${esc(p.name)}</div>
                    <div class="text-[10.5px] mt-0.5 tabular-nums ${sel ? 'text-white/80' : 'text-inkMuted dark:text-white/55'}">${p.wins}V / ${p.plays}P</div>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;
    } else {
      pickerBody = `
        <div class="space-y-3.5">
          <!-- Selectores táctiles propios Jugador 1 vs Jugador 2 -->
          <div class="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
            <div class="min-w-0">
              <div class="text-[10.5px] font-extrabold uppercase tracking-wider text-emeraldBrand dark:text-emerald-400 mb-1.5">Jugador 1</div>
              <button type="button" data-pf="open-slot" data-slot="A"
                class="picker-slot btn-tap ${activeVsSlot === 'A' ? 'is-open' : ''}">
                <span class="flex items-center gap-2 min-w-0">
                  ${renderPlayerAvatarHtml(tempA, 'w-7 h-7 text-[10px] ring-1 ring-white/25')}
                  <span class="min-w-0">
                    <span class="block text-xs font-extrabold text-ink dark:text-white truncate">${esc(tempA)}</span>
                    <span class="block text-[10px] text-inkMuted dark:text-white/55 tabular-nums">${statsA ? `${statsA.plays}P` : ''}</span>
                  </span>
                </span>
                <svg class="w-3.5 h-3.5 text-inkMuted shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${activeVsSlot === 'A' ? 'm18 15-6-6-6 6' : 'm6 9 6 6 6-6'}"/></svg>
              </button>
            </div>

            <button type="button" data-pf="swap" title="Intercambiar" aria-label="Intercambiar jugadores"
              class="btn-tap h-11 w-9 rounded-xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/12 flex items-center justify-center text-inkMuted dark:text-white/75 font-bold text-xs">
              ⇄
            </button>

            <div class="min-w-0">
              <div class="text-[10.5px] font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1.5">Jugador 2</div>
              <button type="button" data-pf="open-slot" data-slot="B"
                class="picker-slot btn-tap ${activeVsSlot === 'B' ? 'is-open-amber' : ''}">
                <span class="flex items-center gap-2 min-w-0">
                  ${renderPlayerAvatarHtml(tempB, 'w-7 h-7 text-[10px] ring-1 ring-white/25')}
                  <span class="min-w-0">
                    <span class="block text-xs font-extrabold text-ink dark:text-white truncate">${esc(tempB)}</span>
                    <span class="block text-[10px] text-inkMuted dark:text-white/55 tabular-nums">${statsB ? `${statsB.plays}P` : ''}</span>
                  </span>
                </span>
                <svg class="w-3.5 h-3.5 text-inkMuted shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${activeVsSlot === 'B' ? 'm18 15-6-6-6 6' : 'm6 9 6 6 6-6'}"/></svg>
              </button>
            </div>
          </div>

          ${activeVsSlot ? `
            <div class="p-3 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 space-y-2 anim-in">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[10.5px] font-extrabold uppercase tracking-wider ${activeVsSlot === 'A' ? 'text-emeraldBrand dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}">
                  Elige ${activeVsSlot === 'A' ? 'Jugador 1' : 'Jugador 2'}
                </span>
                <button type="button" data-pf="close-slot" class="btn-tap text-[11px] font-bold text-inkMuted">Listo</button>
              </div>
              <div class="grid grid-cols-2 gap-1.5">
                ${allPlayers.map((p) => {
                  const isCurrent = normName(activeVsSlot === 'A' ? tempA : tempB) === p.key;
                  const isOther = normName(activeVsSlot === 'A' ? tempB : tempA) === p.key;
                  return `
                    <button type="button" data-pf="assign-slot" data-name="${esc(p.name)}"
                      class="btn-tap p-2 rounded-xl border text-left flex items-center gap-2 transition-all ${
                        isCurrent
                          ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent shadow-xs'
                          : 'bg-canvas/70 dark:bg-surfaceDark text-ink dark:text-white border-black/[0.06] dark:border-white/10'
                      }">
                      ${renderPlayerAvatarHtml(p.name, 'w-6 h-6 text-[9.5px] ring-1 ring-white/25')}
                      <span class="min-w-0 flex-1">
                        <span class="block text-xs font-extrabold truncate">${esc(p.name)}</span>
                        <span class="block text-[9.5px] ${isCurrent ? 'text-white/75' : 'text-inkMuted dark:text-white/50'} tabular-nums">${isOther ? 'Intercambiar ⇄' : `${p.plays}P`}</span>
                      </span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          ` : ''}

          <div class="px-3.5 py-2.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 text-[11px] text-inkMuted dark:text-white/60 leading-relaxed">
            Modo <strong class="text-ink dark:text-white">Cara a Cara</strong>: cuenta únicamente las partidas en las que ambos coincidisteis en la misma mesa.
          </div>
        </div>
      `;
    }

    const bodyHtml = `
      <div class="space-y-4">
        <div class="seg-control seg-grid grid-cols-3 bg-white dark:bg-surfaceDarkAlt border border-[#E2DACE] dark:border-white/12" data-seg-id="pf-mode">
          <span class="seg-thumb ${tempMode === 'vs' ? 'seg-thumb-vs' : 'seg-thumb-pine'}"></span>
          <button type="button" data-pf="mode" data-val="all" data-seg-active="${tempMode === 'all' ? 'true' : 'false'}"
            class="seg-btn btn-tap py-2 rounded-xl text-xs font-extrabold ${tempMode === 'all' ? 'text-white' : 'text-inkMuted dark:text-white/65'}">
            Todos
          </button>
          <button type="button" data-pf="mode" data-val="single" data-seg-active="${tempMode === 'single' ? 'true' : 'false'}"
            class="seg-btn btn-tap py-2 rounded-xl text-xs font-extrabold ${tempMode === 'single' ? 'text-white' : 'text-inkMuted dark:text-white/65'}">
            1 Jugador
          </button>
          <button type="button" data-pf="mode" data-val="vs" ${!canCompare ? 'disabled' : ''} data-seg-active="${tempMode === 'vs' ? 'true' : 'false'}"
            class="seg-btn btn-tap py-2 rounded-xl text-xs font-extrabold disabled:opacity-40 ${tempMode === 'vs' ? 'text-white' : 'text-inkMuted dark:text-white/65'}">
            Comparar VS
          </button>
        </div>
        ${pickerBody}
      </div>
    `;

    openModal({
      title: 'Filtrar y Comparar Jugadores',
      subtitle: 'Aplica a Gráficas, Estadísticas e Insignias',
      bodyHtml,
      actions: [
        { label: 'Cancelar' },
        {
          label: 'Aplicar',
          className: 'btn-tap px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
          keepOpen: true,
          onClick: () => {
            if (tempMode === 'vs' && normName(tempA) === normName(tempB)) {
              showToast('Elige dos personas distintas para comparar', 'danger');
              return;
            }
            uiState.statsPlayerMode = tempMode;
            uiState.statsPlayerA = tempA;
            uiState.statsPlayerB = tempB;
            closeModal();
            renderStatsTab();
          },
        },
      ],
    });

    const bodyEl = document.getElementById('modal-body');
    bodyEl.onclick = (e) => {
      const el = e.target.closest('[data-pf]');
      if (!el) return;
      const act = el.dataset.pf;
      if (act === 'mode') {
        tempMode = el.dataset.val;
        activeVsSlot = null;
        if (tempMode === 'vs' && normName(tempA) === normName(tempB) && allPlayers.length >= 2) {
          const alt = allPlayers.find((p) => p.key !== normName(tempA));
          if (alt) tempB = alt.name;
        }
        renderModalContent();
      } else if (act === 'pick-a') {
        tempA = el.dataset.name;
        renderModalContent();
      } else if (act === 'open-slot') {
        const s = el.dataset.slot;
        activeVsSlot = activeVsSlot === s ? null : s;
        renderModalContent();
      } else if (act === 'close-slot') {
        activeVsSlot = null;
        renderModalContent();
      } else if (act === 'assign-slot') {
        const picked = el.dataset.name;
        if (activeVsSlot === 'A') {
          if (normName(picked) === normName(tempB)) {
            tempB = tempA;
          }
          tempA = picked;
        } else if (activeVsSlot === 'B') {
          if (normName(picked) === normName(tempA)) {
            tempA = tempB;
          }
          tempB = picked;
        }
        activeVsSlot = null;
        renderModalContent();

      } else if (act === 'swap') {
        const tmp = tempA;
        tempA = tempB;
        tempB = tmp;
        renderModalContent();
      }
    };
  };

  renderModalContent();
}


function getCurrentStatsSubset() {
  const pCtx = resolveStatsPlayerContext();
  return uiState.statsFilterGame === 'all'
    ? pCtx.scopedMatches
    : pCtx.scopedMatches.filter((m) => m.gameId === uiState.statsFilterGame);
}

function formatFullWeekdayDate(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || '';
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const raw = dt.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function buildSelectedDayDetailHtml(iso, subset) {
  if (!iso) {
    return `
      <div class="p-3.5 rounded-2xl bg-canvas/80 dark:bg-surfaceDarkAlt border border-black/[0.05] dark:border-white/[0.07] text-xs text-inkMuted dark:text-white/60 text-center">
        Toca cualquier día con color para ver todas las partidas jugadas.
      </div>
    `;
  }
  const dayMatches = (subset || []).filter((m) => String(m.date || '').slice(0, 10) === iso);
  const dateLabel = formatFullWeekdayDate(iso);
  const isTodayIso = iso === todayISO();
  const todayBadge = isTodayIso ? `<span class="px-1.5 py-0.5 rounded-md bg-emeraldBrand/14 text-emeraldBrand dark:text-emerald-300 text-[9.5px] font-extrabold uppercase tracking-wider">Hoy</span>` : '';

  if (dayMatches.length === 0) {
    return `
      <div class="p-3.5 rounded-2xl bg-canvas/80 dark:bg-surfaceDarkAlt border border-black/[0.05] dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-2">
        <span class="inline-flex items-center gap-1.5 text-xs font-extrabold text-ink dark:text-white">${esc(dateLabel)} ${todayBadge}</span>
        <span class="text-[11px] font-medium text-inkMuted dark:text-white/55">Sin partidas registradas</span>
      </div>
    `;
  }

  const totalMins = dayMatches.reduce((s, m) => s + (Number(m.duration) || 0), 0);
  const durLabel = totalMins >= 60
    ? `${Math.floor(totalMins / 60)}h ${totalMins % 60 > 0 ? `${totalMins % 60}m` : ''}`.trim()
    : (totalMins > 0 ? `${totalMins} min` : '');

  return `
    <div class="p-3.5 rounded-2xl bg-canvas/85 dark:bg-surfaceDarkAlt border border-black/[0.06] dark:border-white/[0.08] space-y-2.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="inline-flex items-center gap-1.5 text-xs font-extrabold text-ink dark:text-white">${esc(dateLabel)} ${todayBadge}</span>
        <span class="px-2 py-0.5 rounded-lg bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 text-[11px] font-extrabold tabular-nums">
          ${dayMatches.length} ${dayMatches.length === 1 ? 'partida' : 'partidas'}${durLabel ? ` · ${durLabel}` : ''}
        </span>
      </div>

      <div class="hairline-list">
        ${dayMatches.map((m) => {
          const g = getGameById(m.gameId);
          return `
            <div class="hairline-row flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0">
                <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${g.color};"></span>
                <span class="text-xs font-extrabold text-ink dark:text-white leading-tight">${esc(m.gameName)}</span>
              </div>
              <div class="flex items-center gap-1.5 text-[11px] text-inkMuted dark:text-white/65 tabular-nums">
                ${m.winnerLabel ? `<span class="font-bold text-ink dark:text-white/85">★ ${esc(m.winnerLabel)}</span>` : ''}
                ${m.topScore !== null && m.topScore !== undefined ? `<span class="px-1.5 py-0.5 rounded-md bg-amber-500/14 text-amber-800 dark:text-amber-300 text-[10px] font-extrabold">${m.topScore} pts</span>` : ''}
                ${m.duration ? `<span class="text-[10.5px] opacity-75">${m.duration}m</span>` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function buildMonthlyCalendarGrid(subset, monthKey) {
  const byDay = {};
  const availableMonthsSet = new Set();
  (subset || []).forEach((m) => {
    const iso = String(m.date || '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return;
    if (!byDay[iso]) byDay[iso] = [];
    byDay[iso].push(m);
    availableMonthsSet.add(iso.slice(0, 7));
  });

  const now = new Date();
  const curMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const sortedMonths = Array.from(availableMonthsSet).sort((a, b) => b.localeCompare(a));

  let activeMonth = monthKey;
  if (!/^\d{4}-\d{2}$/.test(activeMonth)) {
    activeMonth = curMonthKey;
  }

  const [yearNum, monthNum] = activeMonth.split('-').map(Number);
  const firstDay = new Date(yearNum, monthNum - 1, 1);
  const daysInMonth = new Date(yearNum, monthNum, 0).getDate();
  const startOffset = (firstDay.getDay() + 6) % 7; // 0 = Lunes

  const prevDt = new Date(yearNum, monthNum - 2, 1);
  const nextDt = new Date(yearNum, monthNum, 1);
  const pad2 = (n) => String(n).padStart(2, '0');
  const prevKey = `${prevDt.getFullYear()}-${pad2(prevDt.getMonth() + 1)}`;
  const nextKey = `${nextDt.getFullYear()}-${pad2(nextDt.getMonth() + 1)}`;

  const monthTitleRaw = firstDay.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  const monthTitle = monthTitleRaw.charAt(0).toUpperCase() + monthTitleRaw.slice(1);

  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push({ empty: true });

  let monthPlays = 0;
  let monthActiveDays = 0;
  let latestActiveIso = '';
  const todayStr = todayISO();

  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${yearNum}-${pad2(monthNum)}-${pad2(d)}`;
    const list = byDay[iso] || [];
    const count = list.length;
    if (count > 0) {
      monthPlays += count;
      monthActiveDays += 1;
      latestActiveIso = iso;
    }
    cells.push({ empty: false, day: d, iso, count, isToday: iso === todayStr });
  }

  return {
    activeMonth, monthTitle, prevKey, nextKey, canGoNext: activeMonth < curMonthKey,
    cells, monthPlays, monthActiveDays, latestActiveIso, byDay,
  };
}

function buildHeatmapCardInnerHtml(subset) {
  const hm = computeActivityHeatmap(subset, '12m');
  const todayStr = todayISO();
  const todayMonthKey = todayStr.slice(0, 7);
  const mc = buildMonthlyCalendarGrid(subset, uiState.heatmapMonthKey);
  uiState.heatmapMonthKey = mc.activeMonth;

  // Si estamos en el mes actual y no hay selección manual en este mes, marca hoy por defecto
  const selBelongsToMonth = uiState.heatmapSelectedDate && uiState.heatmapSelectedDate.startsWith(mc.activeMonth);
  const selDate = selBelongsToMonth
    ? uiState.heatmapSelectedDate
    : (mc.activeMonth === todayMonthKey ? todayStr : mc.latestActiveIso);
  const showBackToToday = mc.activeMonth !== todayMonthKey || selDate !== todayStr;

  const dayBtnClass = (count, isSelected, isToday) => {
    const ring = isSelected
      ? ' ring-2 ring-goldBrand ring-offset-1 ring-offset-white dark:ring-offset-surfaceDark'
      : '';
    const todayBorder = isToday && !isSelected ? ' border-2 border-emeraldBrand font-extrabold text-emeraldBrand dark:text-emerald-300' : '';
    if (count === 0) {
      if (isToday && !isSelected) return 'bg-emeraldBrand/10 dark:bg-emeraldBrand/25 border-2 border-emeraldBrand text-emeraldBrand dark:text-emerald-300 font-extrabold';
      return 'bg-canvas/70 dark:bg-surfaceDarkAlt/70 text-inkMuted dark:text-white/55 border border-black/[0.05] dark:border-white/[0.06]' + ring;
    }
    if (count === 1) return 'bg-emeraldBrand/15 dark:bg-emerald-500/35 text-emeraldBrand dark:text-emerald-200 border border-emeraldBrand/30 font-extrabold' + todayBorder + ring;
    if (count === 2) return 'bg-emeraldBrand/65 dark:bg-emerald-500/60 text-white border border-transparent font-extrabold' + todayBorder + ring;
    if (count === 3) return 'bg-emeraldBrand dark:bg-emerald-400 text-white dark:text-pine border border-transparent font-extrabold' + todayBorder + ring;
    return 'bg-goldBrand dark:bg-amber-400 text-white dark:text-pine border border-transparent font-extrabold' + todayBorder + ring;
  };

  return `
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h3 class="font-display text-sm font-extrabold text-ink dark:text-white">Calendario de Actividad</h3>
        <p class="text-[11px] text-inkMuted dark:text-white/55 tabular-nums">
          ${hm.totalInRange} ${hm.totalInRange === 1 ? 'partida' : 'partidas'} en ${hm.activeDays} ${hm.activeDays === 1 ? 'día activo' : 'días activos'}${hm.maxWeekStreak >= 2 ? ` · Racha: ${hm.maxWeekStreak} sem.` : ''}
        </p>
      </div>
      ${showBackToToday ? `
        <button type="button" data-action="reset-heatmap-today"
          class="btn-tap px-2.5 py-1 rounded-xl bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 text-[11px] font-extrabold">
          Volver a hoy
        </button>
      ` : ''}
    </div>

    <!-- Navegación mensual limpia -->
    <div class="flex items-center justify-between gap-2 px-1">
      <button type="button" data-action="step-heatmap-month" data-val="${mc.prevKey}"
        class="btn-tap w-8 h-8 rounded-xl bg-canvas dark:bg-surfaceDarkAlt border border-black/[0.07] dark:border-white/12 flex items-center justify-center text-ink dark:text-white" aria-label="Mes anterior">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
      </button>
      <div class="text-center min-w-0">
        <div class="font-display text-sm font-extrabold text-ink dark:text-white">${esc(mc.monthTitle)}</div>
        <div class="text-[10.5px] font-semibold text-inkMuted dark:text-white/55 tabular-nums">
          ${mc.monthPlays > 0 ? `${mc.monthPlays} ${mc.monthPlays === 1 ? 'partida' : 'partidas'} · ${mc.monthActiveDays} ${mc.monthActiveDays === 1 ? 'día' : 'días'}` : 'Sin partidas este mes'}
        </div>
      </div>
      <button type="button" data-action="step-heatmap-month" data-val="${mc.nextKey}" ${!mc.canGoNext ? 'disabled' : ''}
        class="btn-tap w-8 h-8 rounded-xl bg-canvas dark:bg-surfaceDarkAlt border border-black/[0.07] dark:border-white/12 flex items-center justify-center text-ink dark:text-white disabled:opacity-35" aria-label="Mes siguiente">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
      </button>
    </div>

    <!-- Cabecera días de la semana -->
    <div class="grid grid-cols-7 gap-1.5 text-center text-[10px] font-extrabold uppercase tracking-wider text-inkMuted/80 dark:text-white/45 select-none">
      <span>L</span><span>M</span><span>X</span><span>J</span><span>V</span><span>S</span><span>D</span>
    </div>

    <!-- Cuadrícula mensual espaciosa -->
    <div class="grid grid-cols-7 gap-1.5">
      ${mc.cells.map((c) => {
        if (c.empty) return '<div class="h-10"></div>';
        return `
          <button type="button" data-action="select-heatmap-day" data-iso="${c.iso}"
            class="btn-tap h-10 rounded-xl flex flex-col items-center justify-center tabular-nums leading-none ${dayBtnClass(c.count, c.iso === selDate, c.isToday)}">
            <span class="text-xs font-bold">${c.day}</span>
            ${c.count > 0 ? `<span class="text-[9px] font-extrabold opacity-85 mt-0.5">${c.count === 1 ? '•' : `×${c.count}`}</span>` : ''}
          </button>
        `;
      }).join('')}
    </div>

    <!-- Detalle completo del día seleccionado (sin recortes) -->
    <div id="stats-heatmap-detail">
      ${buildSelectedDayDetailHtml(selDate, subset)}
    </div>

    <!-- Leyenda compacta -->
    <div class="flex items-center justify-end gap-1.5 text-[10px] text-inkMuted dark:text-white/50">
      <span>Actividad:</span>
      <span class="w-2.5 h-2.5 rounded-[2px] bg-black/[0.06] dark:bg-white/[0.08]"></span>
      <span class="w-2.5 h-2.5 rounded-[2px] bg-emeraldBrand/35"></span>
      <span class="w-2.5 h-2.5 rounded-[2px] bg-emeraldBrand/65"></span>
      <span class="w-2.5 h-2.5 rounded-[2px] bg-emeraldBrand"></span>
      <span class="w-2.5 h-2.5 rounded-[2px] bg-goldBrand"></span>
      <span>Más</span>
    </div>
  `;
}

function updateStatsHeatmapPartial() {
  const card = document.getElementById('stats-heatmap-card');
  if (!card) { renderStatsTab(); return; }
  card.innerHTML = buildHeatmapCardInnerHtml(getCurrentStatsSubset());
}

function selectHeatmapDayPartial(iso) {
  uiState.heatmapSelectedDate = iso || '';
  updateStatsHeatmapPartial();
}

function buildShelfDustInnerHtml() {
  const dustyData = computeShelfDustRanking();
  if (dustyData.played.length === 0 && dustyData.unplayed.length === 0) return '';
  const showDustyTab = uiState.dustyTab === 'unplayed' && dustyData.unplayed.length > 0 ? 'unplayed' : 'dusty';
  const dustyRows = (showDustyTab === 'unplayed' ? dustyData.unplayed : dustyData.played).slice(0, 6);

  return `
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h3 class="font-display text-sm font-extrabold text-ink dark:text-white">Polvo en la estantería</h3>
        <p class="text-[11px] text-inkMuted dark:text-white/55">Juegos que llevan más tiempo esperando salir a mesa</p>
      </div>
      <div class="seg-control bg-canvas dark:bg-surfaceDarkAlt border border-[#E2DACE] dark:border-white/12" data-seg-id="dusty-tab">
        <span class="seg-thumb ${showDustyTab === 'unplayed' ? 'seg-thumb-amber' : 'seg-thumb-pine'}"></span>
        <button type="button" data-action="set-dusty-tab" data-val="dusty" data-seg-active="${showDustyTab === 'dusty' ? 'true' : 'false'}"
          class="seg-btn btn-tap px-2.5 py-1 rounded-lg text-[11px] font-bold ${showDustyTab === 'dusty' ? 'text-white' : 'text-inkMuted dark:text-white/65'}">
          Más días
        </button>
        <button type="button" data-action="set-dusty-tab" data-val="unplayed" ${dustyData.unplayed.length === 0 ? 'disabled' : ''} data-seg-active="${showDustyTab === 'unplayed' ? 'true' : 'false'}"
          class="seg-btn btn-tap px-2.5 py-1 rounded-lg text-[11px] font-bold disabled:opacity-40 ${showDustyTab === 'unplayed' ? 'text-white' : 'text-inkMuted dark:text-white/65'}">
          Sin estrenar (${dustyData.unplayed.length})
        </button>
      </div>
    </div>

    <div class="hairline-list stagger-list">
      ${dustyRows.map((item) => {
        const gRating = getGameRatingFor(item.game);
        const gFav = isGameFavoriteFor(item.game);
        const pillTone = item.days === null
          ? (gFav ? 'is-warm' : 'is-mild')
          : item.days === 0
            ? 'is-fresh'
            : item.days < 7
              ? 'is-mild'
              : item.days < 30
                ? 'is-warm'
                : 'is-hot';
        const pillText = item.days === null
          ? (gRating ? `★ ${formatStarRating(gRating)} · Estrenar` : 'Sin estrenar')
          : formatDustyLabel(item.days);
        return `
        <div class="hairline-row flex items-center justify-between gap-2.5">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style="background:${item.game.color}18; color:${item.game.color}; box-shadow: inset 0 0 0 1px ${item.game.color}24;">
              ${gameIconSvg(item.game.icon, 'w-4 h-4')}
            </span>
            <div class="min-w-0">
              <div class="text-xs font-extrabold text-ink dark:text-white truncate">${esc(item.game.name)}</div>
              <div class="mt-0.5 flex items-center gap-1.5 flex-wrap tabular-nums">
                <span class="dust-pill ${pillTone}">${esc(pillText)}</span>
                ${item.days !== null ? `<span class="text-[10.5px] font-semibold text-inkMuted dark:text-white/50">${item.plays} ${item.plays === 1 ? 'partida' : 'partidas'}</span>` : ''}
              </div>
            </div>
          </div>
          <button type="button" data-action="quick-log-game" data-game-id="${esc(item.game.id)}"
            class="btn-tap shrink-0 px-2.5 py-1.5 rounded-xl bg-canvas dark:bg-surfaceDarkAlt text-[11px] font-extrabold text-emeraldBrand dark:text-emerald-400">
            Sacar →
          </button>
        </div>
      `;
      }).join('')}
    </div>
  `;
}

function updateStatsDustyPartial() {
  const card = document.getElementById('stats-dusty-card');
  if (!card) { renderStatsTab(); return; }
  card.innerHTML = buildShelfDustInnerHtml();
  requestAnimationFrame(syncSegmentedControls);
}

function getStatsHeroDeck(gameFilterId = 'all') {
  const poolMatches = gameFilterId && gameFilterId !== 'all'
    ? matchHistory.filter((m) => m.gameId === gameFilterId)
    : matchHistory;

  const counts = new Map();
  poolMatches.forEach((m) => {
    const isCoop = getMatchScoringType(m) === 'coop';
    (m.players || []).forEach((p) => {
      const nm = String(p.name || '').trim();
      const k = normName(nm);
      if (!k) return;
      if (!counts.has(k)) counts.set(k, { key: k, name: nm, plays: 0, wins: 0 });
      const st = counts.get(k);
      st.name = nm;
      st.plays += 1;
      if (!isCoop && p.winner) st.wins += 1;
    });
  });

  const sortedPlayers = Array.from(counts.values())
    .sort((a, b) => (b.plays - a.plays) || (b.wins - a.wins) || a.name.localeCompare(b.name, 'es'))
    .slice(0, 8);

  const slides = [{ mode: 'all', key: 'all', name: '', label: 'Todos', color: '#34D399' }];
  sortedPlayers.forEach((p) => {
    slides.push({
      mode: 'single',
      key: p.key,
      name: p.name,
      label: p.name,
      color: getPlayerColorOnDark(p.name),
    });
  });
  return slides;
}

function getStatsHeroActiveIndex(deck, pCtx) {
  if (!Array.isArray(deck) || deck.length === 0) return 0;
  if (pCtx.mode === 'single' && pCtx.keyA) {
    const idx = deck.findIndex((s) => s.mode === 'single' && s.key === pCtx.keyA);
    return idx >= 0 ? idx : 0;
  }
  return 0;
}

function stepStatsHeroDeck(delta) {
  const deck = getStatsHeroDeck(uiState.statsFilterGame);
  if (deck.length <= 1) return;
  const pCtx = resolveStatsPlayerContext();
  const curIdx = getStatsHeroActiveIndex(deck, pCtx);
  const nextIdx = (curIdx + delta + deck.length) % deck.length;
  const target = deck[nextIdx];
  if (!target) return;

  uiState.statsHeroDir = delta > 0 ? 'right' : 'left';
  if (target.mode === 'all') {
    uiState.statsPlayerMode = 'all';
    uiState.statsPlayerA = '';
    uiState.statsPlayerB = '';
  } else {
    uiState.statsPlayerMode = 'single';
    uiState.statsPlayerA = target.name;
    uiState.statsPlayerB = '';
  }
  try { if (navigator.vibrate) navigator.vibrate(7); } catch (e) {}
  renderStatsTab();
}

function jumpStatsHeroDeck(targetIdx) {
  const deck = getStatsHeroDeck(uiState.statsFilterGame);
  if (deck.length <= 1) return;
  const idx = Math.max(0, Math.min(deck.length - 1, Number(targetIdx) || 0));
  const pCtx = resolveStatsPlayerContext();
  const curIdx = getStatsHeroActiveIndex(deck, pCtx);
  if (idx === curIdx && pCtx.mode !== 'vs') return;
  const target = deck[idx];
  if (!target) return;

  uiState.statsHeroDir = idx > curIdx ? 'right' : 'left';
  if (target.mode === 'all') {
    uiState.statsPlayerMode = 'all';
    uiState.statsPlayerA = '';
    uiState.statsPlayerB = '';
  } else {
    uiState.statsPlayerMode = 'single';
    uiState.statsPlayerA = target.name;
    uiState.statsPlayerB = '';
  }
  try { if (navigator.vibrate) navigator.vibrate(7); } catch (e) {}
  renderStatsTab();
}

function attachStatsHeroSwipe(rootEl) {
  if (!rootEl) return;
  const card = rootEl.querySelector('[data-stats-hero-swipe]');
  if (!card) return;
  const deckLen = Number(card.dataset.deckLen) || 0;
  if (deckLen <= 1) return;

  let startX = 0;
  let startY = 0;
  let dx = 0;
  let axis = ''; // 'x' | 'y' | ''
  let active = false;

  card.addEventListener('touchstart', (e) => {
    if (!e.touches || e.touches.length !== 1) return;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    dx = 0;
    axis = '';
    active = true;
  }, { passive: true });

  card.addEventListener('touchmove', (e) => {
    if (!active || !e.touches || e.touches.length !== 1) return;
    const cx = e.touches[0].clientX;
    const cy = e.touches[0].clientY;
    const mx = cx - startX;
    const my = cy - startY;

    if (!axis) {
      if (Math.abs(mx) < 10 && Math.abs(my) < 10) return;
      if (Math.abs(mx) > Math.abs(my) * 1.15) {
        axis = 'x';
        card.classList.add('is-dragging');
      } else {
        axis = 'y';
        active = false;
        return;
      }
    }

    if (axis === 'x') {
      if (e.cancelable) e.preventDefault();
      dx = mx;
      const damp = Math.max(-90, Math.min(90, dx * 0.42));
      const fade = Math.max(0.72, 1 - Math.abs(dx) / 360);
      card.style.transform = `translate3d(${damp}px, 0, 0)`;
      card.style.opacity = String(fade);
    }
  }, { passive: false });

  const endSwipe = () => {
    if (!active) return;
    active = false;
    card.classList.remove('is-dragging');
    if (axis === 'x' && Math.abs(dx) >= 44) {
      const dir = dx < 0 ? 1 : -1;
      card.style.transform = '';
      card.style.opacity = '';
      stepStatsHeroDeck(dir);
      return;
    }
    card.style.transform = '';
    card.style.opacity = '';
  };

  card.addEventListener('touchend', endSwipe, { passive: true });
  card.addEventListener('touchcancel', endSwipe, { passive: true });
}

let latestTrophyHallCtx = null;

function buildVitrinaGridHtml(row, uidPrefix) {
  const items = Array.isArray(row?.showcase) ? row.showcase : [];
  if (items.length === 0) {
    return `<div class="py-5 text-center text-xs text-white/60 relative z-10">Aún no tiene insignias en esta vitrina.</div>`;
  }
  return `
    <div class="grid grid-cols-3 sm:grid-cols-4 gap-2 relative z-10">
      ${items.map((it, idx) => {
        const tierCls = `vt-${it.tier || 'gold'}`;
        const sampleTitles = it.titles.slice(0, 4).join(', ');
        const extraMore = it.titles.length > 4 ? ` (+${it.titles.length - 4} más)` : '';
        const toastMsg = `${row.name} · ${it.label} (×${it.count}): ${sampleTitles}${extraMore}`;
        return `
          <button type="button" data-action="toast-vs-duel" data-msg="${esc(toastMsg)}"
            class="vitrina-tile ${tierCls} btn-tap" title="${esc(toastMsg)}">
            <span class="vitrina-count-pill">×${it.count}</span>
            ${badgeMedalSvg(it.tier, it.symbol, `${uidPrefix}_${idx}`, 'w-11 h-11')}
            <span class="vitrina-label">${esc(it.label)}</span>
          </button>
        `;
      }).join('')}
    </div>
  `;
}

function buildTrophyHallCardHtml(badgesData, pCtx, uidSeed = 'th') {
  const mRows = badgesData?.medalTable || [];
  if (mRows.length === 0) return '';

  const medalTitle = pCtx.mode === 'vs'
    ? `Duelo de Medallas · ${pCtx.playerA} vs ${pCtx.playerB}`
    : pCtx.mode === 'single'
      ? `Vitrina Personal · ${pCtx.playerA}`
      : 'Medallero General';
  const medalSubLabel = pCtx.mode === 'vs' ? 'Duelo Cara a Cara' : 'Sala de Trofeos';

  const animCls = uiState.trophyHallDir === 'right'
    ? 'hero-slide-right'
    : uiState.trophyHallDir === 'left'
      ? 'hero-slide-left'
      : 'anim-in';
  uiState.trophyHallDir = '';

  // Caso 1 solo jugador (ej. filtro de 1 jugador): muestra directamente su Vitrina Personal con ×N
  if (mRows.length === 1) {
    const solo = mRows[0];
    const pCol = getPlayerColor(solo.name);
    const soloBg = `radial-gradient(ellipse 68% 60% at 14% 12%, ${pCol}44 0%, transparent 66%), radial-gradient(ellipse 56% 52% at 90% 8%, rgba(251, 191, 36, 0.22) 0%, transparent 62%), linear-gradient(155deg, #081511 0%, #10251D 52%, #241908 100%)`;
    return `
      <div class="trophy-hall-hero cover-sheen rounded-[26px] p-4 sm:p-5 text-white ${animCls}" style="background:${soloBg};">
        <div class="flex items-center justify-between gap-2.5 mb-3.5 relative z-10">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="vs-avatar-wrap" style="--vs-glow:${pCol};">
              ${renderPlayerAvatarHtml(solo.name, 'w-10 h-10 text-xs ring-2 ring-amber-300/65 relative z-10')}
              <span class="vs-leader-crown is-left">${gameIconSvg('crown', 'w-2.5 h-2.5')}</span>
            </span>
            <div class="min-w-0">
              <div class="inline-flex items-center gap-1 text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-amber-300/90">
                <span>Vitrina de Trofeos</span>
              </div>
              <h3 class="font-display text-base font-extrabold leading-tight truncate">${esc(solo.name)}</h3>
              <div class="text-[10.5px] font-semibold text-white/70 tabular-nums">${solo.total} ${solo.total === 1 ? 'medalla' : 'medallas'} · ${solo.gold} oro</div>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-white/12 border border-white/18 text-[10.5px] font-extrabold tabular-nums shrink-0">
            ${solo.showcase.length} ${solo.showcase.length === 1 ? 'tipo' : 'tipos'}
          </span>
        </div>

        ${buildVitrinaGridHtml(solo, `${uidSeed}_solo`)}

        <div class="mt-3 pt-2 border-t border-white/10 text-[10px] text-white/55 text-center relative z-10">
          Toca cualquier insignia para ver en qué juegos la has conseguido
        </div>
      </div>
    `;
  }

  // Múltiples jugadores: Deck deslizable [Medallero General, Vitrina Jugador #1, Vitrina Jugador #2, ...]
  const showcasePlayers = mRows.slice(0, 8);
  const deck = [
    { kind: 'medallero', label: 'Medallero', shortLabel: 'Medallero', color: '#FBBF24' },
    ...showcasePlayers.map((row, idx) => ({
      kind: 'vitrina',
      row,
      rank: idx + 1,
      label: row.name,
      shortLabel: row.name,
      color: getPlayerColorOnDark(row.name),
    })),
  ];

  const activeIdx = Math.max(0, Math.min(deck.length - 1, Number(uiState.trophyHallSlide) || 0));
  uiState.trophyHallSlide = activeIdx;
  const activeSlide = deck[activeIdx];
  const prevSlide = deck[(activeIdx - 1 + deck.length) % deck.length];
  const nextSlide = deck[(activeIdx + 1) % deck.length];
  const rightBtnLabel = activeIdx === 0 ? 'Vitrina' : nextSlide.shortLabel;

  const pagerHtml = `
    <div class="hero-pager-bar relative z-10">
      <button type="button" data-action="step-trophy-slide" data-delta="-1" class="hero-pager-btn btn-tap">
        <span>‹</span>
        <span class="max-w-[78px] truncate">${esc(prevSlide.shortLabel)}</span>
      </button>
      <div class="hero-pager-dots" role="tablist" aria-label="Cambiar vista de Sala de Trofeos">
        ${deck.map((s, idx) => `
          <button type="button" data-action="jump-trophy-slide" data-idx="${idx}" aria-label="${esc(s.label)}"
            class="hero-pager-dot ${idx === activeIdx ? 'is-active' : ''}"
            style="${idx === activeIdx ? `--dot-col:${s.color};` : ''}"></button>
        `).join('')}
      </div>
      <button type="button" data-action="step-trophy-slide" data-delta="1" class="hero-pager-btn btn-tap">
        <span class="max-w-[78px] truncate">${esc(rightBtnLabel)}</span>
        <span>›</span>
      </button>
    </div>
  `;

  // Slide 0: Medallero General (podio + barra de reparto)
  if (activeSlide.kind === 'medallero') {
    const totalAssigned = mRows.reduce((s, r) => s + (r.total || 0), 0) || 1;
    const totalGolds = mRows.reduce((s, r) => s + (r.gold || 0), 0);

    const ordered = mRows.length >= 3
      ? [
          { row: mRows[1], pos: 2, slideIdx: 2, cls: 'is-second', avCls: 'w-9 h-9 text-xs ring-2 ring-slate-300/60' },
          { row: mRows[0], pos: 1, slideIdx: 1, cls: 'is-first',  avCls: 'w-11 h-11 text-sm ring-2 ring-amber-300/75' },
          { row: mRows[2], pos: 3, slideIdx: 3, cls: 'is-third',  avCls: 'w-9 h-9 text-xs ring-2 ring-amber-600/60' },
        ]
      : [
          { row: mRows[0], pos: 1, slideIdx: 1, cls: 'is-first',  avCls: 'w-11 h-11 text-sm ring-2 ring-amber-300/75' },
          { row: mRows[1], pos: 2, slideIdx: 2, cls: 'is-second', avCls: 'w-9 h-9 text-xs ring-2 ring-slate-300/60' },
        ];

    const podiumHtml = `
      <div class="ranking-podium-grid ${mRows.length === 2 ? 'is-duo' : ''} relative z-10">
        ${ordered.map(({ row, pos, slideIdx, cls, avCls }) => {
          const pCol = getPlayerColor(row.name);
          const pDark = getPlayerColorOnDark(row.name);
          const pct = Math.round((row.total / totalAssigned) * 100);
          return `
            <button type="button" data-action="jump-trophy-slide" data-idx="${slideIdx}"
              class="podium-slot ${cls} btn-tap" title="Ver vitrina de ${esc(row.name)}">
              <div class="mb-1.5 flex items-center justify-center">
                ${pos === 1
                  ? `<span class="podium-crown-halo" title="Líder del Medallero">${gameIconSvg('crown', 'w-3 h-3')}</span>`
                  : `<span class="podium-medal is-${pos}">#${pos}</span>`}
              </div>
              <span class="podium-avatar-glow" style="--glow-col:${pCol};">
                ${renderPlayerAvatarHtml(row.name, `${avCls} relative z-10`)}
              </span>
              <div class="mt-1.5 font-display text-xs font-extrabold text-white truncate max-w-full">${esc(row.name)}</div>
              <div class="mt-1 flex items-baseline justify-center gap-1">
                <span class="font-display ${pos === 1 ? 'text-2xl text-amber-300' : 'text-xl text-white'} font-extrabold tabular-nums leading-none">${row.total}</span>
                <span class="text-[9.5px] font-bold text-white/55">med.</span>
              </div>
              <div class="mt-1.5 inline-flex items-center justify-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-extrabold tabular-nums whitespace-nowrap ${pos === 1 ? 'bg-amber-400/22 text-amber-200 border border-amber-300/35' : 'bg-white/10 text-white/80'}">
                <span style="color:${pos === 1 ? '#FDE047' : pDark};">★ ${row.gold} oro</span>
              </div>
              <div class="mt-1 text-[9.5px] font-bold text-white/50 tabular-nums whitespace-nowrap">${pct}% del reparto</div>
            </button>
          `;
        }).join('')}
      </div>
    `;

    const barSegsHtml = mRows.slice(0, 6).map((row) => {
      const wPct = Math.max(4, Math.round((row.total / totalAssigned) * 100));
      return `<div class="vs-dom-seg" style="width:${wPct}%; background: linear-gradient(90deg, ${getPlayerColor(row.name)}, ${getPlayerColorOnDark(row.name)});" title="${esc(row.name)}: ${row.total} medallas"></div>`;
    }).join('');

    const restRowsHtml = mRows.length > 3 ? `
      <div class="mt-3 pt-2.5 border-t border-white/10 space-y-1.5 relative z-10">
        ${mRows.slice(3, 6).map((row, idx) => `
          <button type="button" data-action="jump-trophy-slide" data-idx="${idx + 4}"
            class="btn-tap w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white/[0.06] border border-white/10 text-left">
            <div class="flex items-center gap-2 min-w-0">
              <span class="text-[10.5px] font-extrabold text-white/55 tabular-nums w-5">#${idx + 4}</span>
              ${renderPlayerAvatarHtml(row.name, 'w-6 h-6 text-[9px]')}
              <span class="text-xs font-bold text-white truncate">${esc(row.name)}</span>
            </div>
            <div class="flex items-center gap-1.5 text-[10.5px] font-extrabold tabular-nums shrink-0">
              ${row.gold > 0 ? `<span class="text-amber-300">${row.gold} Oro</span>` : ''}
              <span class="px-1.5 py-0.5 rounded-md bg-white/12 text-white">${row.total} tot.</span>
            </div>
          </button>
        `).join('')}
      </div>
    ` : '';

    return `
      <div data-trophy-hall-swipe data-deck-len="${deck.length}"
        class="trophy-hall-hero stats-hero-swipe cover-sheen rounded-[26px] p-4 sm:p-5 text-white ${animCls}">
        <div class="flex items-center justify-between gap-2 mb-3.5 relative z-10">
          <div class="min-w-0">
            <div class="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-amber-300/90">
              ${gameIconSvg('crown', 'w-3 h-3 text-amber-300 shrink-0')}
              <span>${esc(medalSubLabel)}</span>
            </div>
            <h3 class="font-display text-base sm:text-lg font-extrabold leading-tight mt-0.5 truncate">${esc(medalTitle)}</h3>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-white/12 border border-white/18 text-[11px] font-extrabold tabular-nums shrink-0">
            ${badgesData.totalBadgesCount} ${badgesData.totalBadgesCount === 1 ? 'insignia' : 'insignias'}
          </span>
        </div>

        ${podiumHtml}

        <div class="mt-3.5 relative z-10">
          <div class="vs-dom-track">${barSegsHtml}</div>
          <div class="mt-1.5 flex items-center justify-between gap-2 text-[10.5px] text-white/70 tabular-nums">
            <span class="truncate">${totalAssigned > badgesData.totalBadgesCount ? `${totalAssigned} otorgadas (incl. empates)` : `${totalAssigned} medallas repartidas`}</span>
            <span class="font-bold text-amber-200 shrink-0">${totalGolds} de Oro</span>
          </div>
        </div>

        ${restRowsHtml}
        ${pagerHtml}
      </div>
    `;
  }

  // Slides 1..N: Vitrina de cada jugador con logo de cada insignia y ×N
  const row = activeSlide.row;
  const pos = activeSlide.rank;
  const pCol = getPlayerColor(row.name);
  const vitrinaBg = `radial-gradient(ellipse 68% 60% at 14% 14%, ${pCol}44 0%, transparent 66%), radial-gradient(ellipse 56% 52% at 90% 8%, rgba(251, 191, 36, 0.20) 0%, transparent 62%), linear-gradient(155deg, #081511 0%, #10251D 52%, #241908 100%)`;

  return `
    <div data-trophy-hall-swipe data-deck-len="${deck.length}"
      class="trophy-hall-hero stats-hero-swipe cover-sheen rounded-[26px] p-4 sm:p-5 text-white ${animCls}"
      style="background:${vitrinaBg};">
      <div class="flex items-center justify-between gap-2.5 mb-3.5 relative z-10">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="vs-avatar-wrap" style="--vs-glow:${pCol};">
            ${renderPlayerAvatarHtml(row.name, 'w-10 h-10 text-xs ring-2 ring-white/25 relative z-10')}
            ${pos === 1 ? `<span class="vs-leader-crown is-left" title="#1 en Medallero">${gameIconSvg('crown', 'w-2.5 h-2.5')}</span>` : ''}
          </span>
          <div class="min-w-0">
            <div class="inline-flex items-center gap-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-amber-300/90">
              <span>Vitrina de Trofeos</span>
              <span class="px-1.5 py-0.5 rounded-md bg-white/12 text-white/85 text-[9px] tabular-nums leading-none">#${pos}</span>
            </div>
            <h3 class="font-display text-base sm:text-lg font-extrabold leading-tight truncate mt-0.5">${esc(row.name)}</h3>
            <div class="text-[10.5px] font-semibold text-white/70 tabular-nums">${row.total} ${row.total === 1 ? 'medalla' : 'medallas'} · ${row.gold} oro</div>
          </div>
        </div>
        <span class="px-2.5 py-1 rounded-full bg-white/12 border border-white/18 text-[10.5px] font-extrabold tabular-nums shrink-0 whitespace-nowrap">
          ${row.showcase.length} ${row.showcase.length === 1 ? 'tipo' : 'tipos'}
        </span>
      </div>

      ${buildVitrinaGridHtml(row, `${uidSeed}_p${pos}`)}

      <div class="mt-2.5 text-[10px] text-white/50 text-center relative z-10">
        Toca una insignia para ver en qué juegos la consiguió
      </div>

      ${pagerHtml}
    </div>
  `;
}

function updateTrophyHallPartial() {
  const slot = document.getElementById('trophy-hall-slot');
  if (!slot || !latestTrophyHallCtx) return;
  const uidSeed = `th_${Date.now().toString(36)}`;
  slot.innerHTML = buildTrophyHallCardHtml(latestTrophyHallCtx.badgesData, latestTrophyHallCtx.pCtx, uidSeed);
  attachTrophyHallSwipe(slot);
}

function stepTrophyHallSlide(delta) {
  if (!latestTrophyHallCtx) return;
  const totalPlayers = Math.min(8, (latestTrophyHallCtx.badgesData?.medalTable || []).length);
  if (totalPlayers < 2) return;
  const deckLen = totalPlayers + 1;
  const cur = Math.max(0, Math.min(deckLen - 1, Number(uiState.trophyHallSlide) || 0));
  uiState.trophyHallSlide = (cur + delta + deckLen) % deckLen;
  uiState.trophyHallDir = delta > 0 ? 'right' : 'left';
  try { if (navigator.vibrate) navigator.vibrate(7); } catch (e) {}
  updateTrophyHallPartial();
}

function jumpTrophyHallSlide(targetIdx) {
  if (!latestTrophyHallCtx) return;
  const totalPlayers = Math.min(8, (latestTrophyHallCtx.badgesData?.medalTable || []).length);
  if (totalPlayers < 2) return;
  const deckLen = totalPlayers + 1;
  const idx = Math.max(0, Math.min(deckLen - 1, Number(targetIdx) || 0));
  const cur = Math.max(0, Math.min(deckLen - 1, Number(uiState.trophyHallSlide) || 0));
  if (idx === cur) return;
  uiState.trophyHallDir = idx > cur ? 'right' : 'left';
  uiState.trophyHallSlide = idx;
  try { if (navigator.vibrate) navigator.vibrate(7); } catch (e) {}
  updateTrophyHallPartial();
}

function attachTrophyHallSwipe(rootEl) {
  if (!rootEl) return;
  const card = rootEl.querySelector('[data-trophy-hall-swipe]');
  if (!card) return;
  const deckLen = Number(card.dataset.deckLen) || 0;
  if (deckLen <= 1) return;

  let startX = 0;
  let startY = 0;
  let dx = 0;
  let axis = '';
  let active = false;

  card.addEventListener('touchstart', (e) => {
    if (!e.touches || e.touches.length !== 1) return;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    dx = 0;
    axis = '';
    active = true;
  }, { passive: true });

  card.addEventListener('touchmove', (e) => {
    if (!active || !e.touches || e.touches.length !== 1) return;
    const mx = e.touches[0].clientX - startX;
    const my = e.touches[0].clientY - startY;

    if (!axis) {
      if (Math.abs(mx) < 10 && Math.abs(my) < 10) return;
      if (Math.abs(mx) > Math.abs(my) * 1.15) {
        axis = 'x';
        card.classList.add('is-dragging');
      } else {
        axis = 'y';
        active = false;
        return;
      }
    }

    if (axis === 'x') {
      if (e.cancelable) e.preventDefault();
      dx = mx;
      const damp = Math.max(-90, Math.min(90, dx * 0.42));
      const fade = Math.max(0.72, 1 - Math.abs(dx) / 360);
      card.style.transform = `translate3d(${damp}px, 0, 0)`;
      card.style.opacity = String(fade);
    }
  }, { passive: false });

  const endSwipe = () => {
    if (!active) return;
    active = false;
    card.classList.remove('is-dragging');
    if (axis === 'x' && Math.abs(dx) >= 44) {
      const dir = dx < 0 ? 1 : -1;
      card.style.transform = '';
      card.style.opacity = '';
      stepTrophyHallSlide(dir);
      return;
    }
    card.style.transform = '';
    card.style.opacity = '';
  };

  card.addEventListener('touchend', endSwipe, { passive: true });
  card.addEventListener('touchcancel', endSwipe, { passive: true });
}

function renderStatsTab() {
  const container = document.getElementById('view-stats');
  destroyActiveCharts();

  if (matchHistory.length === 0) {
    container.innerHTML = `
      <div class="bg-white dark:bg-surfaceDark rounded-[26px] border border-dashed border-[#D8CFC0] dark:border-white/15 p-10 text-center anim-in">
        <div class="w-14 h-14 mx-auto rounded-2xl bg-emeraldBrand/12 text-emeraldBrand flex items-center justify-center mb-3">
          <svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><rect x="7" y="10" width="3" height="7" rx="1"/><rect x="13" y="6" width="3" height="11" rx="1"/><rect x="19" y="13" width="2" height="4" rx="1"/></svg>
        </div>
        <h3 class="font-display text-lg font-extrabold text-ink dark:text-white">Tus gráficas e insignias aparecerán aquí</h3>
        <p class="text-xs text-inkMuted dark:text-white/60 mt-1.5 max-w-xs mx-auto leading-relaxed">
          En cuanto registres tus primeras partidas se desbloquearán gráficas interactivas, el ranking y las medallas de oro globales y por juego.
        </p>
        <button type="button" data-nav="log" class="btn-tap mt-5 px-5 py-2.5 rounded-xl bg-pine dark:bg-emeraldBrand text-white text-xs font-bold">Registrar partida</button>
      </div>
    `;
    return;
  }

  const pCtx = resolveStatsPlayerContext();
  const playedGameIds = [...new Set(pCtx.scopedMatches.map((m) => m.gameId))];
  if (uiState.statsFilterGame !== 'all' && !playedGameIds.includes(uiState.statsFilterGame)) {
    uiState.statsFilterGame = 'all';
  }

  const subset = uiState.statsFilterGame === 'all'
    ? pCtx.scopedMatches
    : pCtx.scopedMatches.filter((m) => m.gameId === uiState.statsFilterGame);

  const badgesData = computeAllBadges(pCtx.scopedMatches, pCtx);
  const selectedGameObj = uiState.statsFilterGame !== 'all' ? getGameById(uiState.statsFilterGame) : null;

  // Barra de filtro de jugadores / VS (con Perfiles y PNG siempre accesibles en todos los modos)
  const sharedProfileAndPngBtns = `
    <button type="button" data-action="open-player-profiles"
      class="btn-tap shrink-0 h-10 px-2.5 sm:px-3 rounded-2xl card-pro hover:border-emeraldBrand/45 text-xs font-extrabold text-ink dark:text-white inline-flex items-center gap-1.5"
      title="Gestionar perfiles, colores y duplicados" aria-label="Perfiles de jugadores">
      <span class="w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-emeraldBrand to-goldBrand shrink-0"></span>
      <span class="hidden sm:inline">Perfiles</span>
    </button>
    <button type="button" data-action="open-recap-png"
      class="btn-tap shrink-0 h-10 px-3 rounded-2xl bg-pine dark:bg-emeraldBrand text-white text-xs font-extrabold inline-flex items-center gap-1 shadow-xs"
      title="Exportar Resumen del mes o año en PNG">
      <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>
      <span>PNG</span>
    </button>
  `;

  const playerFilterPillHtml = (() => {
    if (pCtx.mode === 'vs') {
      return `
        <div class="flex items-center gap-1.5">
          <button type="button" data-action="open-stats-player-filter"
            class="btn-tap flex-1 min-w-0 h-10 px-3 rounded-2xl text-white text-xs font-extrabold flex items-center justify-between gap-1.5 shadow-soft"
            style="background: linear-gradient(125deg, #132821, #227554 55%, #B45309);">
            <span class="flex items-center gap-1.5 min-w-0">
              <svg class="w-4 h-4 shrink-0 text-amber-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              <span class="truncate">${esc(pCtx.playerA)} <span class="text-amber-300 mx-0.5">VS</span> ${esc(pCtx.playerB)}</span>
            </span>
            <span class="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-lg bg-white/18 hidden sm:inline">Cambiar</span>
          </button>
          <button type="button" data-action="clear-stats-player-filter" title="Volver a todos" aria-label="Quitar filtro de jugadores"
            class="btn-tap w-10 h-10 rounded-2xl card-pro flex items-center justify-center text-inkMuted hover:text-coralBrand shrink-0">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
          ${sharedProfileAndPngBtns}
        </div>
      `;
    }
    if (pCtx.mode === 'single') {
      return `
        <div class="flex items-center gap-1.5">
          <button type="button" data-action="open-stats-player-filter"
            class="btn-tap flex-1 min-w-0 h-10 px-3 rounded-2xl bg-pine dark:bg-emeraldBrand text-white text-xs font-extrabold flex items-center justify-between gap-1.5 shadow-soft">
            <span class="flex items-center gap-1.5 min-w-0">
              ${renderPlayerAvatarHtml(pCtx.playerA, 'w-5 h-5 text-[9px] ring-1 ring-white/30')}
              <span class="truncate">${esc(pCtx.playerA)}</span>
            </span>
            <span class="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-lg bg-white/18 hidden sm:inline">Cambiar</span>
          </button>
          <button type="button" data-action="clear-stats-player-filter" title="Volver a todos" aria-label="Quitar filtro de jugador"
            class="btn-tap w-10 h-10 rounded-2xl card-pro flex items-center justify-center text-inkMuted hover:text-coralBrand shrink-0">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
          ${sharedProfileAndPngBtns}
        </div>
      `;
    }
    return `
      <div class="flex items-center gap-1.5">
        <button type="button" data-action="open-stats-player-filter"
          class="btn-tap flex-1 min-w-0 h-10 px-3.5 rounded-2xl card-pro hover:border-emeraldBrand/45 text-xs font-bold text-ink dark:text-white flex items-center justify-between gap-2">
          <span class="flex items-center gap-2 min-w-0">
            <span class="w-6 h-6 rounded-lg bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-400 flex items-center justify-center shrink-0">
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </span>
            <span class="truncate sm:hidden">Todos</span><span class="truncate hidden sm:inline">Todos los jugadores</span>
          </span>
          <span class="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-canvas dark:bg-surfaceDarkAlt border border-black/[0.06] dark:border-white/10 text-[11px] font-extrabold text-emeraldBrand dark:text-emerald-400">
            <span>Filtrar / VS</span>
            <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m6 9 6 6 6-6"/></svg>
          </span>
        </button>
        <button type="button" data-action="open-player-profiles"
          class="btn-tap shrink-0 h-10 px-3 rounded-2xl card-pro hover:border-emeraldBrand/45 text-xs font-extrabold text-ink dark:text-white inline-flex items-center gap-1.5"
          title="Gestionar perfiles, colores y duplicados">
          <span class="w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-emeraldBrand to-goldBrand"></span>
          <span>Perfiles</span>
        </button>
        <button type="button" data-action="open-recap-png"
          class="btn-tap shrink-0 h-10 px-3 rounded-2xl bg-pine dark:bg-emeraldBrand text-white text-xs font-extrabold inline-flex items-center gap-1 shadow-xs"
          title="Exportar Resumen del mes o año en PNG">
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>
          <span>PNG</span>
        </button>
      </div>
    `;
  })();

  // Rating global o por juego seleccionado (siempre con todos los rivales de esas partidas para Elo exacto)
  const ratingScopeMatches = uiState.statsFilterGame === 'all'
    ? matchHistory
    : matchHistory.filter((m) => m.gameId === uiState.statsFilterGame);
  const ratingData = computeRatingSystem(ratingScopeMatches);

  const subTabAnimCls = uiState.statsSubTabDir === 'right'
    ? 'tab-slide-right'
    : uiState.statsSubTabDir === 'left'
      ? 'tab-slide-left'
      : '';
  uiState.statsSubTabDir = '';

  const heroAnimCls = uiState.statsHeroDir === 'right'
    ? 'hero-slide-right'
    : uiState.statsHeroDir === 'left'
      ? 'hero-slide-left'
      : 'anim-in';
  uiState.statsHeroDir = '';

  const subTabThumbCls = uiState.statsSubTab === 'ranking'
    ? 'seg-thumb-ranking'
    : uiState.statsSubTab === 'badges'
      ? 'seg-thumb-badges'
      : 'seg-thumb-pine';

  // Barra superior compartida: Sub-pestañas deslizantes (Stats | Ranking | Insignias) + Filtro Jugador/VS + Filtro Juego
  const topControlsHtml = `
    <div class="seg-control seg-grid seg-stats-bar grid-cols-3 gap-1 card-pro" data-seg-id="stats-subtabs">
      <span class="seg-thumb ${subTabThumbCls}"></span>
      <button type="button" data-action="set-stats-subtab" data-val="overview" data-seg-active="${uiState.statsSubTab === 'overview' ? 'true' : 'false'}"
        class="seg-btn btn-tap py-2.5 px-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 ${
          uiState.statsSubTab === 'overview'
            ? 'text-white'
            : 'text-inkMuted dark:text-white/65 hover:text-ink dark:hover:text-white'
        }">
        <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 3v18h18"/><rect x="7" y="10" width="3" height="7" rx="1"/><rect x="13" y="6" width="3" height="11" rx="1"/><rect x="19" y="13" width="2" height="4" rx="1"/></svg>
        <span>Stats</span>
      </button>

      <button type="button" data-action="set-stats-subtab" data-val="ranking" data-seg-active="${uiState.statsSubTab === 'ranking' ? 'true' : 'false'}"
        class="seg-btn btn-tap py-2.5 px-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 ${
          uiState.statsSubTab === 'ranking'
            ? 'text-white'
            : 'text-inkMuted dark:text-white/65 hover:text-ink dark:hover:text-white'
        }">
        ${gameIconSvg('crown', 'w-3.5 h-3.5 shrink-0')}
        <span>Ranking</span>
      </button>

      <button type="button" data-action="set-stats-subtab" data-val="badges" data-seg-active="${uiState.statsSubTab === 'badges' ? 'true' : 'false'}"
        class="seg-btn btn-tap py-2.5 px-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1 ${
          uiState.statsSubTab === 'badges'
            ? 'text-white'
            : 'text-inkMuted dark:text-white/65 hover:text-ink dark:hover:text-white'
        }">
        <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>
        <span>Insignias</span>
        <span class="px-1.5 py-0.5 rounded-md text-[9.5px] font-extrabold tabular-nums ${
          uiState.statsSubTab === 'badges' ? 'bg-white/25 text-white' : 'bg-goldBrand/18 text-amber-800 dark:text-amber-300'
        }">${badgesData.totalBadgesCount}</span>
      </button>
    </div>

    ${playerFilterPillHtml}

    ${playedGameIds.length > 0 ? `
      <div class="scroll-strip no-scrollbar">
        <button type="button" data-action="filter-stats-game" data-val="all"
          class="btn-tap shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border ${uiState.statsFilterGame === 'all' ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent shadow-xs' : 'pill-chip text-ink dark:text-white/80'}">
          Toda la ludoteca
        </button>
        ${playedGameIds.map((gid) => {
          const g = getGameById(gid);
          const active = uiState.statsFilterGame === gid;
          return `
            <button type="button" data-action="filter-stats-game" data-val="${esc(gid)}"
              class="btn-tap shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1.5 ${active ? 'text-white border-transparent shadow-xs' : 'pill-chip text-ink dark:text-white/80'}"
              style="${active ? `background:${g.color};` : ''}">
              <span class="w-2 h-2 rounded-full" style="background:${active ? '#fff' : g.color}"></span>
              <span>${esc(g.name)}</span>
            </button>
          `;
        }).join('')}
      </div>
    ` : ''}
  `;

  // Estado vacío si A y B no han jugado juntos todavía
  if (subset.length === 0) {
    container.innerHTML = `
      ${topControlsHtml}
      <div class="card-pro rounded-[26px] border-dashed p-9 text-center anim-in space-y-3">
        <div class="w-12 h-12 mx-auto rounded-2xl bg-amber-500/12 text-amber-600 dark:text-amber-300 flex items-center justify-center">
          ${gameIconSvg('trio', 'w-6 h-6')}
        </div>
        <div>
          <h3 class="font-display text-base font-extrabold text-ink dark:text-white">Sin partidas juntos todavía</h3>
          <p class="text-xs text-inkMuted dark:text-white/60 mt-1 max-w-xs mx-auto leading-relaxed">
            ${pCtx.mode === 'vs'
              ? `${esc(pCtx.playerA)} y ${esc(pCtx.playerB)} aún no han coincidido en la misma mesa${selectedGameObj ? ` en ${esc(selectedGameObj.name)}` : ''}.`
              : 'No hay partidas que coincidan con este filtro.'}
          </p>
        </div>
        <div class="flex flex-wrap items-center justify-center gap-2 pt-1">
          ${pCtx.mode === 'vs' ? `
            <button type="button" data-action="open-stats-player-filter"
              class="btn-tap btn-primary-pro px-4 py-2 rounded-xl text-white text-xs font-bold">
              Cambiar jugadores
            </button>
          ` : ''}
          <button type="button" data-action="clear-stats-player-filter"
            class="btn-tap card-pro px-4 py-2 rounded-xl text-xs font-bold text-ink dark:text-white">
            Volver a todos
          </button>
        </div>
      </div>
    `;
    return;
  }

  const vsSummary = pCtx.mode === 'vs' ? computeVsDuelSummary(subset, pCtx) : null;
  const vsDuelCardHtml = vsSummary ? renderVsDuelCardHtml(vsSummary, pCtx, selectedGameObj) : '';

  // ==================== SUB-VISTA: RANKING 0.0 – 10.0 (HISTÓRICO + TEMPORADAS) ====================
  if (uiState.statsSubTab === 'ranking') {
    const seasonsEngine = computeSeasonsEngine(ratingScopeMatches);
    let activeSeasonId = uiState.rankingSeasonId || 'all';
    if (activeSeasonId !== 'all' && !seasonsEngine.byId[activeSeasonId]) {
      activeSeasonId = 'all';
      uiState.rankingSeasonId = 'all';
    }
    const activeSeasonObj = activeSeasonId !== 'all' ? seasonsEngine.byId[activeSeasonId] : null;
    const viewRating = activeSeasonObj ? activeSeasonObj.rating : ratingData;
    const isSeasonalView = Boolean(activeSeasonObj);
    const closedCount = seasonsEngine.closedSeasons.length;

    const podiumPool = viewRating.calibratedPlayers.slice(0, 3);
    const leader = podiumPool[0] || viewRating.players[0] || null;
    const runnerUp = podiumPool[1] || null;
    const highlightKeys = pCtx.allowedKeys || null;
    const scopeLabel = selectedGameObj ? `En ${selectedGameObj.name}` : 'Toda la ludoteca';

    // Tira de selector de Temporadas (Histórico | T4 2026 | T3 2026 ... + Palmarés)
    const seasonBarHtml = seasonsEngine.seasonsDesc.length > 0 ? `
      <div class="flex items-center gap-2">
        <div class="scroll-strip no-scrollbar flex-1 min-w-0">
          <button type="button" data-action="set-ranking-season" data-val="all"
            class="season-pill btn-tap shrink-0 ${!isSeasonalView ? 'is-active' : ''}">
            <span>Histórico</span>
          </button>
          ${seasonsEngine.seasonsDesc.map((s) => {
            const isSel = activeSeasonId === s.id;
            return `
              <button type="button" data-action="set-ranking-season" data-val="${esc(s.id)}"
                class="season-pill btn-tap shrink-0 ${isSel ? 'is-active' : ''} ${s.isCurrent ? 'is-live' : ''}">
                ${s.isCurrent
                  ? `<span class="w-1.5 h-1.5 rounded-full ${isSel ? 'bg-amber-300' : 'bg-emeraldBrand'} shrink-0"></span>`
                  : (s.champion ? `<span class="text-[10px] leading-none">🏆</span>` : '')}
                <span>${esc(s.label)}</span>
              </button>
            `;
          }).join('')}
        </div>
        <button type="button" data-action="open-seasons-palmares"
          class="palmares-btn btn-tap shrink-0" title="Abrir Palmarés de Temporadas">
          <span>🏆</span>
          <span>Palmarés</span>
          ${closedCount > 0 ? `<span class="px-1.5 py-0.5 rounded-md bg-black/20 text-[9.5px] font-extrabold tabular-nums leading-none">${closedCount}</span>` : ''}
        </button>
      </div>
    ` : '';

    // Pulso narrativo (adaptado a Histórico o a la Temporada activa/cerrada)
    const gapPts = leader && runnerUp ? Math.max(0, leader.points - runnerUp.points) : null;
    const hotRiser = isSeasonalView
      ? activeSeasonObj.topClimber
      : ([...viewRating.players]
          .filter((p) => p.lastDelta > 0)
          .sort((a, b) => (b.lastDelta - a.lastDelta) || (b.points - a.points))[0] || null);
    const peakHolder = [...viewRating.players]
      .sort((a, b) => (b.peakPoints - a.peakPoints) || (b.points - a.points))[0] || null;

    const pulseItems = [];
    if (gapPts !== null) {
      pulseItems.push({
        label: gapPts <= 30 ? 'Duelo al rojo' : 'Ventaja #1',
        value: gapPts === 0 ? 'Empatados' : `${gapPts} pts`,
        accent: gapPts <= 30 ? 'text-amber-300' : 'text-emerald-300',
      });
    }
    if (hotRiser) {
      pulseItems.push({
        label: isSeasonalView ? 'Mayor subida' : 'En alza',
        value: `${hotRiser.name} +${isSeasonalView ? hotRiser.seasonDelta : hotRiser.lastDelta}`,
        accent: 'text-emerald-300',
      });
    }
    if (isSeasonalView && activeSeasonObj.isCurrent) {
      pulseItems.push({
        label: 'Cierre temp.',
        value: `${activeSeasonObj.daysRemaining} ${activeSeasonObj.daysRemaining === 1 ? 'día' : 'días'}`,
        accent: 'text-amber-200',
      });
    } else if (peakHolder) {
      pulseItems.push({
        label: isSeasonalView ? 'Pico temp.' : 'Pico récord',
        value: `${peakHolder.peakNote} · ${peakHolder.name}`,
        accent: 'text-amber-200',
      });
    }

    const renderPodiumSlot = (pl) => {
      const isFirst = pl.rank === 1;
      const isFocused = highlightKeys && highlightKeys.has(pl.key);
      const slotCls = isFirst ? 'is-first' : (pl.rank === 2 ? 'is-second' : 'is-third');
      const ringCls = isFirst
        ? 'ring-2 ring-amber-400/60'
        : pl.rank === 2
          ? 'ring-2 ring-slate-300/60'
          : 'ring-2 ring-amber-600/60';
      const tier = getRatingTierInfo(pl.points);
      const shownDelta = isSeasonalView ? pl.seasonDelta : pl.lastDelta;
      const dCls = shownDelta > 0 ? 'is-pos' : shownDelta < 0 ? 'is-neg' : 'is-flat';
      const dTxt = !isSeasonalView && pl.lastHitCap && pl.lastDelta === 0
        ? '+0'
        : (shownDelta > 0 ? `+${shownDelta}` : `${shownDelta}`);
      return `
        <button type="button" data-action="open-player-rating-detail" data-key="${esc(pl.key)}" data-season-id="${esc(activeSeasonId)}"
          class="podium-slot btn-tap ${slotCls} ${isFocused ? 'is-vs-focus' : ''}">
          <div class="flex items-center justify-center gap-1 mb-1">
            ${isFirst
              ? `<span class="podium-crown-halo">${gameIconSvg('crown', 'w-3 h-3')}</span>`
              : `<span class="podium-medal is-${pl.rank}">#${pl.rank}</span>`}
            ${pl.currentStreak >= 2 && !(isSeasonalView && activeSeasonObj.isClosed) ? renderStreakPillHtml(pl.currentStreak, { onDark: true }) : ''}
          </div>
          <span class="podium-avatar-glow" style="--glow-col:${getPlayerColor(pl.name)};">
            ${renderPlayerAvatarHtml(pl.name, `${isFirst ? 'w-11 h-11 text-xs' : 'w-9 h-9 text-[11px]'} ${ringCls} relative z-10`)}
          </span>
          <div class="font-display text-xs sm:text-sm font-extrabold text-white truncate max-w-full mt-1.5 leading-tight">${esc(pl.name)}</div>
          <div class="text-[9.5px] font-bold leading-none mt-0.5" style="color:${tier.color};">${esc(tier.label)}</div>
          <div class="flex items-center justify-center gap-1 mt-1.5">
            <span class="font-display ${isFirst ? 'text-2xl' : 'text-xl'} font-extrabold ${isFirst ? 'text-amber-300' : 'text-white'} tabular-nums leading-none">${pl.note}</span>
            <span class="podium-delta ${dCls}" title="${isSeasonalView ? 'Balance de temporada' : 'Última partida'}">${dTxt}</span>
          </div>
          <div class="text-[9.5px] font-semibold text-white/55 tabular-nums mt-1">${pl.wins}V/${pl.ratedPlays}P · ${pl.winRate}%</div>
        </button>
      `;
    };

    const orderedPodium = podiumPool.length === 3
      ? [podiumPool[1], podiumPool[0], podiumPool[2]]
      : podiumPool;

    const heroBadgeText = isSeasonalView
      ? (activeSeasonObj.isClosed ? `${activeSeasonObj.label} · Finalizada` : `${activeSeasonObj.label} · En curso`)
      : 'Liga · Histórico';
    const heroScopeSubtitle = isSeasonalView
      ? `${activeSeasonObj.rangeLabel}${selectedGameObj ? ` · ${selectedGameObj.name}` : ''}`
      : scopeLabel;

    const closedChampStrip = isSeasonalView && activeSeasonObj.isClosed && activeSeasonObj.champion ? `
      <div class="season-champ-banner mb-3 relative z-10">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="text-base leading-none shrink-0">🏆</span>
          <div class="min-w-0">
            <div class="text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-amber-200">Campeón de ${esc(activeSeasonObj.label)}</div>
            <div class="font-display text-sm font-extrabold text-white truncate">${esc(activeSeasonObj.champion.name)} · ${activeSeasonObj.champion.note} (${activeSeasonObj.champion.points} pts)</div>
          </div>
        </div>
        <span class="px-2 py-0.5 rounded-lg bg-black/25 border border-amber-300/30 text-[10px] font-extrabold text-amber-200 shrink-0 tabular-nums">
          ${activeSeasonObj.ratedMatchCount}P
        </span>
      </div>
    ` : '';

    const heroRankingHtml = leader ? `
      <div class="ranking-arena-hero cover-sheen rounded-[26px] p-4 sm:p-5 text-white anim-in border border-white/10">
        <div class="flex items-center justify-between gap-2 mb-3.5 relative z-10">
          <div class="flex items-center gap-2 min-w-0">
            <span class="px-2 py-0.5 rounded-lg bg-amber-400/20 border border-amber-300/35 text-[10px] font-extrabold uppercase tracking-widest text-amber-200 shrink-0">
              ${esc(heroBadgeText)}
            </span>
            <span class="text-[11px] font-bold text-white/75 truncate">${esc(heroScopeSubtitle)}</span>
          </div>
          <button type="button" data-action="open-rating-info"
            class="btn-tap px-2.5 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[10.5px] font-bold text-white/85 shrink-0">
            ? Cómo funciona
          </button>
        </div>

        ${closedChampStrip}

        ${podiumPool.length >= 2 ? `
          <div class="ranking-podium-grid ${podiumPool.length === 2 ? 'is-duo' : ''} relative z-10">
            ${orderedPodium.map(renderPodiumSlot).join('')}
          </div>
        ` : `
          <button type="button" data-action="open-player-rating-detail" data-key="${esc(leader.key)}" data-season-id="${esc(activeSeasonId)}"
            class="btn-tap w-full flex items-center justify-between gap-3 text-left relative z-10">
            <div class="flex items-center gap-3 min-w-0">
              <span class="podium-avatar-glow" style="--glow-col:${getPlayerColor(leader.name)};">
                ${renderPlayerAvatarHtml(leader.name, 'w-12 h-12 text-sm ring-2 ring-amber-400/60 relative z-10')}
              </span>
              <div class="min-w-0">
                <div class="text-[10px] font-bold uppercase tracking-wider text-amber-200 flex items-center gap-1.5">
                  <span>${isSeasonalView && activeSeasonObj.isClosed ? 'Campeón de temporada' : '#1 Líder actual'}</span>
                  ${renderStreakPillHtml(leader.currentStreak, { onDark: true })}
                </div>
                <div class="font-display text-lg font-extrabold leading-tight truncate mt-0.5">${esc(leader.name)}</div>
                <div class="text-[11px] text-white/70 mt-0.5 truncate tabular-nums">
                  ${leader.wins}V / ${leader.ratedPlays}P · Pico ${leader.peakNote}
                </div>
              </div>
            </div>
            <div class="px-3.5 py-2 rounded-2xl bg-black/30 border border-amber-300/30 text-center shrink-0">
              <div class="font-display text-2xl font-extrabold text-amber-300 tabular-nums leading-none">${leader.note}</div>
              <div class="text-[9.5px] font-bold text-white/60 tabular-nums mt-0.5">${leader.points} pts</div>
            </div>
          </button>
        `}

        ${pulseItems.length >= 2 ? `
          <div class="mt-3.5 league-pulse-grid ${pulseItems.length === 2 ? 'is-duo' : ''} relative z-10">
            ${pulseItems.map((it) => `
              <div class="league-pulse-item">
                <div class="text-[9px] font-bold uppercase tracking-wider text-white/50 truncate">${esc(it.label)}</div>
                <div class="text-[11px] font-extrabold ${it.accent} truncate tabular-nums mt-0.5">${esc(it.value)}</div>
              </div>
            `).join('')}
          </div>
        ` : `
          <div class="mt-3.5 pt-2.5 border-t border-white/10 flex items-center justify-between gap-2 text-[11px] text-white/70 relative z-10 tabular-nums">
            <span>${viewRating.ratedMatchCount} ${viewRating.ratedMatchCount === 1 ? 'partida valorada' : 'partidas valoradas'}</span>
            <span>${isSeasonalView && activeSeasonObj.hasPriorSeason ? 'Soft Reset 50 % activo' : 'Base neutra: 5.0 (500 pts)'}</span>
          </div>
        `}
      </div>
    ` : '';

    const renderRankingRow = (pl) => {
      const isHighlighted = highlightKeys && highlightKeys.has(pl.key);
      const tier = getRatingTierInfo(pl.points);
      const deltaCls = pl.lastDelta > 0 ? 'is-pos' : pl.lastDelta < 0 ? 'is-neg' : 'is-flat';
      const deltaTxt = pl.lastHitCap && pl.lastDelta === 0
        ? '+0 · Tope'
        : (pl.lastDelta > 0 ? `+${pl.lastDelta}` : `${pl.lastDelta}`);
      const noteColorCls = pl.rank === 1
        ? 'text-goldBrand dark:text-amber-400'
        : pl.points >= 550
          ? 'text-emeraldBrand dark:text-emerald-400'
          : pl.points < 450
            ? 'text-coralBrand'
            : 'text-ink dark:text-white';
      const pctScale = Math.max(2, Math.min(100, Math.round(pl.points / 10)));
      const peakPctScale = Math.max(2, Math.min(100, Math.round(pl.peakPoints / 10)));
      const showPeakMark = pl.peakPoints > pl.points + 3;
      const recentForm = (pl.recentForm && pl.recentForm.length > 0) ? pl.recentForm : (pl.history || []).slice(-5);
      const playerCol = getPlayerColor(pl.name);
      const playerTitles = !isSeasonalView ? (seasonsEngine.palmares.byPlayerKey[pl.key]?.titles || 0) : 0;

      const primaryBadgeHtml = pl.isCalibrating
        ? `<span class="px-1.5 py-0.5 rounded-md bg-black/[0.06] dark:bg-white/10 text-[9.5px] font-bold text-inkMuted dark:text-white/55 tabular-nums shrink-0">${pl.ratedPlays}/3P</span>`
        : (pl.currentStreak >= 2 && !(isSeasonalView && activeSeasonObj.isClosed)
            ? renderStreakPillHtml(pl.currentStreak)
            : `<span class="tier-pill ${tier.cls}">${esc(tier.label)}</span>`);

      const sublineTxt = isSeasonalView
        ? `${pl.wins}V/${pl.ratedPlays}P · Inicio ${pl.startNote} (${pl.seasonDelta > 0 ? `+${pl.seasonDelta}` : pl.seasonDelta} temp.)`
        : `${pl.wins}V/${pl.ratedPlays}P · ${pl.winRate}% · Máx ${pl.peakNote}`;

      return `
        <button type="button" data-action="open-player-rating-detail" data-key="${esc(pl.key)}" data-season-id="${esc(activeSeasonId)}"
          class="ranking-row-card btn-tap ${isHighlighted ? 'is-highlighted' : ''}"
          style="${isHighlighted ? `--row-accent:${playerCol};` : ''}">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span class="w-7 h-7 rounded-xl flex items-center justify-center font-display font-extrabold text-xs shrink-0 ${
                pl.rank === 1
                  ? 'bg-gradient-to-br from-amber-300 to-amber-500 text-[#142620] shadow-xs'
                  : pl.rank === 2
                    ? 'bg-gradient-to-br from-slate-200 to-slate-400 text-slate-900'
                    : pl.rank === 3
                      ? 'bg-gradient-to-br from-amber-600 to-amber-800 text-amber-50'
                      : 'bg-black/[0.06] dark:bg-white/10 text-inkMuted dark:text-white/65'
              }">${pl.rank ? `#${pl.rank}` : '—'}</span>
              ${renderPlayerAvatarHtml(pl.name, 'w-8 h-8 text-[11px]')}
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 min-w-0">
                  <span class="text-sm font-extrabold text-ink dark:text-white truncate">${esc(pl.name)}</span>
                  ${playerTitles > 0 ? `<span class="palmares-trophy-pill" title="${playerTitles} ${playerTitles === 1 ? 'título de temporada' : 'títulos de temporada'}">🏆${playerTitles > 1 ? `×${playerTitles}` : ''}</span>` : ''}
                  ${primaryBadgeHtml}
                </div>
                <div class="text-[10.5px] text-inkMuted dark:text-white/55 truncate tabular-nums mt-0.5">
                  ${esc(sublineTxt)}
                </div>
              </div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <div class="text-right">
                <div class="flex items-center justify-end gap-1.5">
                  <span class="font-display text-xl font-extrabold tabular-nums leading-none ${noteColorCls}">${pl.note}</span>
                  <span class="rating-delta-chip is-col ${deltaCls}">${deltaTxt}</span>
                </div>
                <div class="text-[10px] font-semibold text-inkMuted dark:text-white/50 tabular-nums mt-0.5 leading-tight">
                  ${pl.points} pts
                </div>
              </div>
              <svg class="w-3.5 h-3.5 text-inkMuted/50 dark:text-white/30 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
            </div>
          </div>
          <div class="mt-2.5 flex items-center gap-2.5">
            <div class="flex-1 rating-row-track">
              ${showPeakMark ? `<span class="rating-peak-trail" style="left:${pctScale}%; width:${Math.max(1, peakPctScale - pctScale)}%;"></span>` : ''}
              <div class="h-full rounded-full transition-all duration-500 relative z-[1]" style="width:${pctScale}%; background: linear-gradient(90deg, ${playerCol}B8, ${playerCol});"></div>
              <span class="rating-mid-mark" title="Base neutra: 5.0"></span>
              ${showPeakMark ? `<span class="rating-peak-dot" style="left:${peakPctScale}%;" title="Máximo: ${pl.peakNote}"></span>` : ''}
            </div>
            ${recentForm.length > 0 ? `
              <div class="form-dots-pill" title="Forma reciente (últimas ${recentForm.length})">
                ${recentForm.map((h) => `<span class="form-dot ${h.won ? 'is-win' : 'is-loss'}"></span>`).join('')}
              </div>
            ` : ''}
          </div>
        </button>
      `;
    };

    // Estado cuando la temporada actual acaba de arrancar (0 partidas aún) pero hay parrilla Soft Reset
    const emptyActiveSeasonRosterHtml = isSeasonalView && viewRating.players.length === 0 && activeSeasonObj.seedRoster.length > 0 ? `
      <div class="card-pro rounded-[24px] p-4 sm:p-5 anim-in space-y-3">
        <div class="flex items-center justify-between gap-2">
          <div>
            <h3 class="font-display text-sm font-extrabold text-ink dark:text-white">${esc(activeSeasonObj.label)} lista para arrancar</h3>
            <p class="text-[11px] text-inkMuted dark:text-white/55">Parrilla de salida tras Soft Reset al 50 % · aún sin partidas este trimestre</p>
          </div>
          <span class="px-2 py-0.5 rounded-lg bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 text-[10px] font-extrabold shrink-0">Nueva temp.</span>
        </div>
        <div class="space-y-1.5">
          ${activeSeasonObj.seedRoster.map((r, i) => `
            <div class="reset-preview-row">
              <div class="flex items-center gap-2 min-w-0">
                <span class="text-[10.5px] font-extrabold text-inkMuted dark:text-white/45 w-5 text-center tabular-nums">#${i + 1}</span>
                ${renderPlayerAvatarHtml(r.name, 'w-7 h-7 text-[9.5px]')}
                <span class="text-xs font-extrabold text-ink dark:text-white truncate">${esc(r.name)}</span>
              </div>
              <div class="flex items-center gap-1.5 shrink-0 tabular-nums text-xs">
                <span class="text-[10.5px] text-inkMuted dark:text-white/50">Cierre ${r.prevNote}</span>
                <span class="text-[10px] text-inkMuted/60">→</span>
                <span class="font-extrabold text-emeraldBrand dark:text-emerald-300">${r.startNote}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    ` : '';

    const rankingRowsHtml = viewRating.players.length > 0 ? `
      <div class="card-pro rounded-[24px] p-4 sm:p-5 anim-in">
        <div class="flex items-center justify-between gap-2 mb-3">
          <div>
            <h3 class="font-display text-sm font-extrabold text-ink dark:text-white">
              ${isSeasonalView ? `Clasificación · ${esc(activeSeasonObj.label)}` : 'Clasificación por Nota'}
            </h3>
            <p class="text-[11px] text-inkMuted dark:text-white/55">
              ${isSeasonalView && activeSeasonObj.hasPriorSeason
                ? 'Arranque con Soft Reset 50 % · toca un jugador para ver su ficha'
                : 'Toca un jugador para ver su historial de puntos'}
            </p>
          </div>
          <span class="text-[11px] font-bold text-inkMuted dark:text-white/55 tabular-nums">${viewRating.calibratedPlayers.length} jug.</span>
        </div>

        <div class="space-y-2">
          ${viewRating.calibratedPlayers.map(renderRankingRow).join('')}
        </div>

        ${viewRating.calibratingPlayers.length > 0 ? `
          <div class="mt-4 pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
            <div class="flex items-center justify-between gap-2 mb-2">
              <span class="text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/50">En calibración (menos de 3 partidas${isSeasonalView ? ' esta temp.' : ''})</span>
              <span class="text-[10px] font-semibold text-inkMuted/70 dark:text-white/40 tabular-nums">${viewRating.calibratingPlayers.length}</span>
            </div>
            <div class="space-y-2">
              ${viewRating.calibratingPlayers.map(renderRankingRow).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    ` : (emptyActiveSeasonRosterHtml || `
      <div class="card-pro rounded-[26px] border-dashed p-9 text-center anim-in space-y-2">
        <div class="w-12 h-12 mx-auto rounded-2xl bg-amber-500/12 text-amber-600 dark:text-amber-300 flex items-center justify-center">
          ${gameIconSvg('crown', 'w-6 h-6')}
        </div>
        <h3 class="font-display text-base font-extrabold text-ink dark:text-white">
          ${isSeasonalView ? `Sin partidas competitivas en ${esc(activeSeasonObj.label)}` : 'Sin partidas competitivas todavía'}
        </h3>
        <p class="text-xs text-inkMuted dark:text-white/60 max-w-xs mx-auto leading-relaxed">
          ${isSeasonalView
            ? `Registra una partida competitiva este trimestre para inaugurar ${esc(activeSeasonObj.label)} o vuelve al ranking Histórico.`
            : 'Registra partidas competitivas de 2 o más jugadores para activar el ranking de 0.0 a 10.0. Las partidas en solitario y cooperativas no alteran la nota.'}
        </p>
        ${isSeasonalView ? `
          <button type="button" data-action="set-ranking-season" data-val="all"
            class="btn-tap mt-2 px-4 py-2 rounded-xl bg-pine dark:bg-emeraldBrand text-white text-xs font-bold">
            Ver ranking Histórico
          </button>
        ` : ''}
      </div>
    `);

    // Bloque compacto de Previsión de Soft Reset (en Temporada Activa) o acceso a Palmarés (en Histórico)
    const seasonExtraCardHtml = isSeasonalView && activeSeasonObj.isCurrent && activeSeasonObj.nextSeasonPreview.length > 0
      ? `
        <div class="card-pro rounded-[22px] p-3.5 sm:p-4 anim-in">
          <button type="button" data-action="toggle-reset-preview"
            class="btn-tap w-full flex items-center justify-between gap-2 text-left">
            <div class="min-w-0">
              <div class="text-xs font-extrabold text-ink dark:text-white flex items-center gap-1.5">
                <span>Proyección de Soft Reset → ${esc(activeSeasonObj.nextSeason.label)}</span>
              </div>
              <div class="text-[10.5px] text-inkMuted dark:text-white/55 mt-0.5 tabular-nums">
                Cierra el ${esc(formatDisplayDate(activeSeasonObj.endIso))} (en ${activeSeasonObj.daysRemaining} ${activeSeasonObj.daysRemaining === 1 ? 'día' : 'días'}) · 50 % hacia 5.0
              </div>
            </div>
            <svg class="w-4 h-4 text-inkMuted dark:text-white/55 shrink-0 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" style="transform: rotate(${uiState.rankingResetPreviewOpen ? '180deg' : '0deg'});">
              <path d="m6 9 6 6 6-6"/>
            </svg>
          </button>
          ${uiState.rankingResetPreviewOpen ? `
            <div class="mt-3 pt-3 border-t border-black/[0.06] dark:border-white/[0.08] space-y-1.5 anim-in">
              ${activeSeasonObj.nextSeasonPreview.slice(0, 8).map((item) => `
                <div class="reset-preview-row">
                  <div class="flex items-center gap-2 min-w-0">
                    ${renderPlayerAvatarHtml(item.name, 'w-6 h-6 text-[9px]')}
                    <span class="text-xs font-bold text-ink dark:text-white truncate">${esc(item.name)}</span>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0 tabular-nums text-xs">
                    <span class="font-semibold text-inkMuted dark:text-white/55">${item.currentNote}</span>
                    <span class="text-[10px] text-inkMuted/60">→</span>
                    <span class="font-extrabold text-emeraldBrand dark:text-emerald-300">${item.nextStartNote}</span>
                    <span class="text-[10px] font-bold text-inkMuted/70 dark:text-white/45">(${item.deltaOnReset > 0 ? `+${item.deltaOnReset}` : item.deltaOnReset})</span>
                  </div>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
      `
      : (!isSeasonalView && seasonsEngine.closedSeasons.length > 0 ? `
        <button type="button" data-action="open-seasons-palmares"
          class="btn-tap card-pro rounded-[22px] p-3.5 sm:p-4 w-full text-left flex items-center justify-between gap-3 hover:border-amber-500/45 anim-in">
          <div class="flex items-center gap-3 min-w-0">
            <span class="w-10 h-10 rounded-2xl bg-amber-500/14 border border-amber-500/25 flex items-center justify-center text-base shrink-0">🏆</span>
            <div class="min-w-0">
              <div class="font-display text-xs sm:text-sm font-extrabold text-ink dark:text-white truncate">Palmarés de Temporadas</div>
              <div class="text-[11px] text-inkMuted dark:text-white/60 truncate mt-0.5">
                Último campeón: <strong class="text-goldBrand dark:text-amber-300">${esc(seasonsEngine.closedSeasons[0].champion?.name || '—')}</strong> (${esc(seasonsEngine.closedSeasons[0].label)})
              </div>
            </div>
          </div>
          <span class="text-xs font-extrabold text-emeraldBrand dark:text-emerald-400 shrink-0">Ver →</span>
        </button>
      ` : '');

    const evolutionCardHtml = viewRating.timeline.length >= 2 ? `
      <div class="card-pro rounded-[24px] p-5 anim-in">
        <div class="flex items-center justify-between gap-2 mb-3">
          <div>
            <h3 class="font-display text-sm font-extrabold text-ink dark:text-white">
              ${isSeasonalView ? `Evolución · ${esc(activeSeasonObj.label)}` : 'Evolución del Rating'}
            </h3>
            <p class="text-[11px] text-inkMuted dark:text-white/55">
              ${isSeasonalView && activeSeasonObj.hasPriorSeason
                ? 'Trayectoria desde el Soft Reset 50 % (línea punteada en 5.0)'
                : 'Trayectoria en escala 0.0 – 10.0 (línea punteada en 5.0)'}
            </p>
          </div>
        </div>
        <div class="h-[230px] relative">
          <canvas id="chart-rating-evolution"></canvas>
        </div>
      </div>
    ` : '';

    container.innerHTML = `
      ${topControlsHtml}
      <div class="space-y-4 ${subTabAnimCls}">
        ${seasonBarHtml}
        ${heroRankingHtml}
        ${rankingRowsHtml}
        ${seasonExtraCardHtml}
        ${evolutionCardHtml}
      </div>
    `;
    requestAnimationFrame(syncSegmentedControls);
    mountRankingChart(viewRating, highlightKeys);
    return;
  }

  // ==================== SUB-VISTA: INSIGNIAS Y MEDALLERO ====================
  if (uiState.statsSubTab === 'badges') {
    let uidCounter = 1;
    const nextUid = () => `b${uidCounter++}`;

    latestTrophyHallCtx = { badgesData, pCtx };
    const medalTableHtml = uiState.statsFilterGame === 'all' && badgesData.medalTable.length > 0
      ? `<div id="trophy-hall-slot">${buildTrophyHallCardHtml(badgesData, pCtx, `th_${Date.now().toString(36)}`)}</div>`
      : '';

    const globalBlockHtml = uiState.statsFilterGame === 'all' && badgesData.globalBadges.length > 0 ? `
      <div class="space-y-2.5">
        <div class="flex items-center gap-2.5 px-0.5">
          <span class="w-6 h-6 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 text-[#142620] flex items-center justify-center shrink-0 shadow-xs">
            ${gameIconSvg('crown', 'w-3.5 h-3.5')}
          </span>
          <h3 class="font-display text-xs font-extrabold uppercase tracking-[0.12em] text-ink dark:text-white shrink-0">${pCtx.mode === 'vs' ? 'Global del Duelo' : 'Global'}</h3>
          <span class="trophy-section-line"></span>
          <span class="px-2 py-0.5 rounded-full bg-amber-500/12 text-amber-800 dark:text-amber-300 text-[10.5px] font-extrabold tabular-nums shrink-0">${badgesData.globalBadges.length}</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 stagger-list">
          ${badgesData.globalBadges.map((b) => renderBadgeCardHtml(b, nextUid())).join('')}
        </div>
      </div>
    ` : '';

    const visibleGameSections = uiState.statsFilterGame === 'all'
      ? badgesData.gameSections
      : badgesData.gameSections.filter((s) => s.game.id === uiState.statsFilterGame);

    const gamesBlocksHtml = visibleGameSections.map((sec) => `
      <div class="space-y-2.5 pt-1">
        <div class="flex items-center gap-2.5 px-0.5">
          <div class="w-7 h-7 rounded-xl text-white flex items-center justify-center shrink-0 shadow-xs"
            style="background: linear-gradient(135deg, ${sec.game.color}, ${sec.game.color2 || sec.game.color});">
            ${gameIconSvg(sec.game.icon, 'w-4 h-4')}
          </div>
          <h3 class="font-display text-xs font-extrabold uppercase tracking-[0.1em] text-ink dark:text-white truncate">${esc(sec.game.name)}</h3>
          <span class="trophy-section-line"></span>
          <span class="px-2 py-0.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-[10.5px] font-bold text-inkMuted dark:text-white/60 shrink-0 tabular-nums">${sec.playCount}p</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 stagger-list">
          ${sec.badges.map((b) => renderBadgeCardHtml(b, nextUid())).join('')}
        </div>
      </div>
    `).join('');

    container.innerHTML = `
      ${topControlsHtml}
      <div class="space-y-5 ${subTabAnimCls}">
        ${vsDuelCardHtml}
        ${medalTableHtml}
        ${globalBlockHtml}
        ${gamesBlocksHtml}
      </div>
    `;
    requestAnimationFrame(syncSegmentedControls);
    attachTrophyHallSwipe(container);
    return;
  }

  // ==================== SUB-VISTA: GRÁFICAS Y STATS ====================
  const totalPlays = subset.length;
  const totalMins = subset.reduce((a, m) => a + (Number(m.duration) || 0), 0);
  const totalHours = (totalMins / 60).toFixed(1);
  const isLowestWinsFilter = uiState.statsFilterGame !== 'all' && Boolean(getGameById(uiState.statsFilterGame).lowestWins);
  const isDirectDuel = pCtx.mode === 'vs' && pCtx.vsScope === 'together';

  // Agregado por jugador (excluye cooperativas de victorias/duelos competitivos salvo filtro de juego puramente coop)
  const isPureCoopFilter = Boolean(selectedGameObj && selectedGameObj.scoringType === 'coop');
  const playerMap = {};
  subset.forEach((m) => {
    const isCoopMatch = getMatchScoringType(m) === 'coop';
    (m.players || []).forEach((p) => {
      const name = (p.name || '').trim();
      if (!name) return;
      if (pCtx.allowedKeys && !pCtx.allowedKeys.has(normName(name))) return;
      if (!playerMap[name]) {
        playerMap[name] = {
          name, plays: 0, compPlays: 0, compWins: 0, coopPlays: 0, coopWins: 0,
          scores: [], bestScore: isLowestWinsFilter ? Infinity : -Infinity,
          specialRecord: '', fourMermaidsCount: 0,
          byGame: {}, winsByGame: {},
        };
      }
      const st = playerMap[name];
      st.plays += 1;

      if (isCoopMatch) {
        st.coopPlays += 1;
        if (m.meta?.coopWon) st.coopWins += 1;
      } else {
        st.compPlays += 1;
        let wonMatch = Boolean(p.winner);
        if (isDirectDuel) {
          const h2h = evaluateHeadToHeadMatch(m, pCtx.keyA, pCtx.keyB);
          if (h2h && h2h.kind === 'duel') {
            const pk = normName(name);
            wonMatch = (h2h.outcome === 'A' && pk === pCtx.keyA) || (h2h.outcome === 'B' && pk === pCtx.keyB);
          } else {
            wonMatch = false;
          }
        }
        if (wonMatch) {
          st.compWins += 1;
          st.winsByGame[m.gameName] = (st.winsByGame[m.gameName] || 0) + 1;
        }
      }

      if (isFourMermaidsMatch(m) && Boolean(p.winner)) {
        st.fourMermaidsCount += 1;
        st.specialRecord = '4 Sirenas';
      }
      if (p.score !== null && p.score !== undefined && !isNaN(p.score)) {
        const sc = Number(p.score);
        st.scores.push(sc);
        const mg = getGameById(m.gameId);
        if (!(uiState.statsFilterGame === 'all' && mg.lowestWins)) {
          if (isLowestWinsFilter ? sc < st.bestScore : sc > st.bestScore) st.bestScore = sc;
        }
      }
      st.byGame[m.gameName] = (st.byGame[m.gameName] || 0) + 1;
    });
  });

  const leaderboard = Object.values(playerMap).map((st) => {
    const useCoopOnly = isPureCoopFilter || (st.compPlays === 0 && st.coopPlays > 0);
    const effectivePlays = useCoopOnly ? st.coopPlays : st.compPlays;
    const wins = useCoopOnly ? st.coopWins : st.compWins;
    const winRate = effectivePlays > 0 ? Math.round((wins / effectivePlays) * 100) : 0;
    const avg = st.scores.length > 0 ? (st.scores.reduce((a, b) => a + b, 0) / st.scores.length).toFixed(1) : null;
    const favGame = Object.entries(st.byGame).sort((a, b) => b[1] - a[1])[0]?.[0] || '';
    const topWonEntry = Object.entries(st.winsByGame).sort((a, b) => b[1] - a[1])[0] || null;
    const topWonGame = topWonEntry ? topWonEntry[0] : '';
    const topWonCount = topWonEntry ? topWonEntry[1] : 0;
    const rInfo = !useCoopOnly ? (ratingData.byKey[normName(st.name)] || null) : null;
    return { ...st, effectivePlays, wins, winRate, avg, favGame, topWonGame, topWonCount, coopOnly: useCoopOnly, ratingInfo: rInfo };
  }).sort((a, b) => {
    if (!isDirectDuel && !isPureCoopFilter) {
      const aCal = a.ratingInfo && !a.ratingInfo.isCalibrating ? 2 : (a.ratingInfo ? 1 : 0);
      const bCal = b.ratingInfo && !b.ratingInfo.isCalibrating ? 2 : (b.ratingInfo ? 1 : 0);
      if (aCal !== bCal) return bCal - aCal;
      if (a.ratingInfo && b.ratingInfo && a.ratingInfo.points !== b.ratingInfo.points) {
        return b.ratingInfo.points - a.ratingInfo.points;
      }
    }
    return (b.wins - a.wins) || (b.winRate - a.winRate) || (b.effectivePlays - a.effectivePlays);
  });

  // Récord de puntuación del filtro (en Sea Salt & Paper, 4 Sirenas cuenta como récord máximo)
  let recordEntry = null;
  const mermaidWinners = [];
  subset.forEach((m) => {
    const mg = getGameById(m.gameId);
    if (uiState.statsFilterGame === 'all' && mg.lowestWins) return;
    const isMermaidWinMatch = uiState.statsFilterGame === 'oceanos_de_papel' && isFourMermaidsMatch(m);
    (m.players || []).forEach((p) => {
      if (pCtx.allowedKeys && !pCtx.allowedKeys.has(normName(p.name))) return;
      if (isMermaidWinMatch && p.winner && p.name) {
        mermaidWinners.push(p.name);
      }
      if (p.score !== null && p.score !== undefined && !isNaN(p.score)) {
        const sc = Number(p.score);
        if (!recordEntry || (isLowestWinsFilter ? sc < recordEntry.score : sc > recordEntry.score)) {
          recordEntry = { score: sc, player: p.name, game: m.gameName, date: m.date, createdAtMs: m.createdAtMs, isSpecial: false };
        }
      }
    });
  });
  if (uiState.statsFilterGame === 'oceanos_de_papel' && mermaidWinners.length > 0) {
    const uniqueMermaids = [...new Set(mermaidWinners)];
    const prevNumeric = recordEntry;
    recordEntry = {
      isSpecial: true,
      display: '4 Sirenas',
      score: prevNumeric ? prevNumeric.score : null,
      player: uniqueMermaids.join(' · '),
      game: selectedGameObj ? selectedGameObj.name : 'Sea Salt & Paper',
      subNote: prevNumeric ? `Máx. pts: ${prevNumeric.score} (${prevNumeric.player})` : 'Victoria especial',
    };
  }

  // Donut de juegos (solo vista global)
  let sortedGamesData = [];
  if (uiState.statsFilterGame === 'all') {
    const gameAgg = {};
    subset.forEach((m) => {
      if (!gameAgg[m.gameId]) gameAgg[m.gameId] = { count: 0, mins: 0 };
      gameAgg[m.gameId].count += 1;
      gameAgg[m.gameId].mins += Number(m.duration) || 0;
    });
    sortedGamesData = Object.entries(gameAgg)
      .map(([gid, info]) => ({
        game: getGameById(gid),
        count: info.count,
        hours: Number((info.mins / 60).toFixed(1)),
        pct: Math.round((info.count / totalPlays) * 100),
      }))
      .sort((a, b) => (uiState.statsDonutMode === 'hours' ? b.hours - a.hours : b.count - a.count));
  }

  // Evolución de puntuaciones (cuando hay un juego con puntos seleccionado)
  const chronologicalScored = selectedGameObj && selectedGameObj.scoringType === 'points'
    ? [...subset]
        .filter((m) => (m.players || []).some((p) => (!pCtx.allowedKeys || pCtx.allowedKeys.has(normName(p.name))) && p.score !== null && p.score !== undefined && !isNaN(p.score)))
        .sort((a, b) => `${a.date || ''}|${String(a.createdAtMs || 0).padStart(15, '0')}`.localeCompare(`${b.date || ''}|${String(b.createdAtMs || 0).padStart(15, '0')}`))
        .slice(-12)
    : [];
  const showScoreLineChart = chronologicalScored.length >= 2;

  // Vista global: últimos 3 juegos puntuables (o los 3 más jugados) con sus últimas 3 partidas
  let recentPointsGamesData = [];
  let recentPointsLegendPlayers = [];
  if (uiState.statsFilterGame === 'all') {
    const scoredByGame = {};
    subset.forEach((m) => {
      if (getMatchScoringType(m) !== 'points') return;
      const hasScore = (m.players || []).some((p) =>
        (!pCtx.allowedKeys || pCtx.allowedKeys.has(normName(p.name))) &&
        p.score !== null && p.score !== undefined && !isNaN(p.score)
      );
      if (!hasScore) return;
      if (!scoredByGame[m.gameId]) scoredByGame[m.gameId] = [];
      scoredByGame[m.gameId].push(m);
    });

    const sortKeyAsc = (m) => `${String(m.date || '').slice(0, 10)}|${String(Number(m.createdAtMs) || 0).padStart(15, '0')}`;
    const gameBuckets = Object.entries(scoredByGame).map(([gid, list]) => {
      const sortedAsc = [...list].sort((a, b) => sortKeyAsc(a).localeCompare(sortKeyAsc(b)));
      const latestMatch = sortedAsc[sortedAsc.length - 1];
      return {
        game: getGameById(gid),
        totalPlays: list.length,
        latestKey: sortKeyAsc(latestMatch),
        lastThree: sortedAsc.slice(-3),
      };
    });

    if (uiState.statsRecentPointsMode === 'top') {
      gameBuckets.sort((a, b) => (b.totalPlays - a.totalPlays) || b.latestKey.localeCompare(a.latestKey));
    } else {
      gameBuckets.sort((a, b) => b.latestKey.localeCompare(a.latestKey));
    }

    recentPointsGamesData = gameBuckets.slice(0, 3);

    if (pCtx.mode === 'vs') {
      recentPointsLegendPlayers = [pCtx.playerA, pCtx.playerB];
    } else {
      const seenP = new Map();
      recentPointsGamesData.forEach((gb) => {
        gb.lastThree.forEach((m) => {
          (m.players || []).forEach((p) => {
            const nm = String(p.name || '').trim();
            if (!nm) return;
            if (pCtx.allowedKeys && !pCtx.allowedKeys.has(normName(nm))) return;
            if (p.score === null || p.score === undefined || isNaN(p.score)) return;
            const k = normName(nm);
            if (!seenP.has(k)) seenP.set(k, nm);
          });
        });
      });
      recentPointsLegendPlayers = Array.from(seenP.values()).slice(0, 6);
    }
  }

  // Ritmo mensual (últimos 6 meses — limpio sin horas)
  const now = new Date();
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
    const label = dt.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '');
    months.push({ key, label, count: 0 });
  }
  subset.forEach((m) => {
    const k = String(m.date || '').slice(0, 7);
    const found = months.find((x) => x.key === k);
    if (found) found.count++;
  });
  const maxMonth = Math.max(1, ...months.map((x) => x.count));

  // Gráfica extra por juego (TFM corporaciones / Formas de victoria / Coop)
  let extraChartConfig = null;
  if (selectedGameObj && selectedGameObj.extraType === 'tfm') {
    const corps = {};
    subset.forEach((m) => {
      (m.players || []).forEach((p) => {
        if (!p.tag) return;
        if (pCtx.allowedKeys && !pCtx.allowedKeys.has(normName(p.name))) return;
        if (!corps[p.tag]) corps[p.tag] = { plays: 0, wins: 0 };
        corps[p.tag].plays++;
        if (p.winner) corps[p.tag].wins++;
      });
    });
    const corpList = Object.entries(corps)
      .sort((a, b) => b[1].wins - a[1].wins || b[1].plays - a[1].plays)
      .slice(0, 8);
    if (corpList.length > 0) {
      extraChartConfig = {
        type: 'tfm',
        title: 'Rendimiento por Corporación',
        labels: corpList.map(([name]) => name),
        wins: corpList.map(([, c]) => c.wins),
        losses: corpList.map(([, c]) => Math.max(0, c.plays - c.wins)),
      };
    }
  } else if (selectedGameObj) {
    const winCounts = {};
    if (Array.isArray(selectedGameObj.winModes)) {
      selectedGameObj.winModes.forEach((w) => { winCounts[w] = 0; });
    }
    let hasAnyWinType = false;
    subset.forEach((m) => {
      const wt = String(m.meta?.winType || '').trim();
      if (wt) {
        winCounts[wt] = (winCounts[wt] || 0) + 1;
        hasAnyWinType = true;
      }
    });
    if (hasAnyWinType) {
      const entries = Object.entries(winCounts).filter(([, v]) => v > 0);
      const palette = [selectedGameObj.color || '#2563EB', '#D9911E', '#7C3AED', '#227554', '#E11D48', '#0284C7', '#475569'];
      extraChartConfig = {
        type: 'win_modes',
        title: `Cómo se gana en ${selectedGameObj.name}`,
        labels: entries.map(([k]) => k),
        values: entries.map(([, v]) => v),
        colors: entries.map((_, idx) => palette[idx % palette.length]),
      };
    } else if (selectedGameObj.extraType === 'last_bullet') {
      const modeCounts = {};
      subset.forEach((m) => {
        const pm = String(m.meta?.playMode || (getMatchScoringType(m) === 'coop' ? 'Cooperativo' : 'PvP')).trim();
        modeCounts[pm] = (modeCounts[pm] || 0) + 1;
      });
      const entries = Object.entries(modeCounts).filter(([, v]) => v > 0);
      if (entries.length > 0) {
        const colorMap = { 'PvP': '#991B1B', 'Cooperativo': '#227554', 'Solitario': '#D9911E' };
        extraChartConfig = {
          type: 'win_modes',
          title: `Modos jugados en ${selectedGameObj.name}`,
          labels: entries.map(([k]) => k),
          values: entries.map(([, v]) => v),
          colors: entries.map(([k]) => colorMap[k] || '#475569'),
        };
      }
    } else if (selectedGameObj.scoringType === 'coop') {
      let wins = 0, losses = 0;
      subset.forEach((m) => {
        if (m.meta?.coopWon) wins++;
        else losses++;
      });
      if (wins + losses > 0) {
        extraChartConfig = {
          type: 'win_modes',
          title: `Resultado en ${selectedGameObj.name}`,
          labels: ['Superado', 'Derrota'],
          values: [wins, losses],
          colors: ['#227554', '#D04E36'],
        };
      }
    }
  }

  // Vista previa compacta de insignias
  const previewBadges = uiState.statsFilterGame === 'all'
    ? badgesData.globalBadges.slice(0, 2)
    : (badgesData.gameSections.find((s) => s.game.id === uiState.statsFilterGame)?.badges || []).slice(0, 2);

  const badgesTeaserHtml = previewBadges.length > 0 ? `
    <div class="space-y-2.5 anim-in">
      <div class="flex items-center justify-between px-0.5">
        <h3 class="font-display text-sm font-extrabold text-ink dark:text-white">${pCtx.mode === 'vs' ? 'Insignias del duelo' : 'Insignias destacadas'}</h3>
        <button type="button" data-action="set-stats-subtab" data-val="badges"
          class="btn-tap text-xs font-bold text-amber-700 dark:text-amber-300 hover:underline">
          Ver todas (${badgesData.totalBadgesCount}) →
        </button>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        ${previewBadges.map((b, i) => renderBadgeCardHtml(b, `prev${i}`)).join('')}
      </div>
    </div>
  ` : '';

  const donutCardHtml = uiState.statsFilterGame === 'all' ? `
    <div class="card-pro rounded-[24px] p-5 anim-in">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 class="font-display text-sm font-extrabold text-ink dark:text-white">
            ${pCtx.mode === 'vs' ? (isDirectDuel ? 'Juegos jugados juntos' : 'Distribución comparada') : pCtx.mode === 'single' ? `Juegos de ${esc(pCtx.playerA)}` : 'Distribución de tu ludoteca'}
          </h3>
          <p class="text-[11px] text-inkMuted dark:text-white/55">Toca cualquier segmento para ver el detalle</p>
        </div>
        <div class="seg-control bg-canvas dark:bg-surfaceDarkAlt border border-[#E2DACE] dark:border-white/12" data-seg-id="donut-mode">
          <span class="seg-thumb seg-thumb-pine"></span>
          <button type="button" data-action="set-stats-donut-mode" data-val="plays" data-seg-active="${uiState.statsDonutMode === 'plays' ? 'true' : 'false'}"
            class="seg-btn btn-tap px-2.5 py-1 rounded-lg text-[11px] font-bold ${uiState.statsDonutMode === 'plays' ? 'text-white' : 'text-inkMuted dark:text-white/65'}">
            Partidas
          </button>
          <button type="button" data-action="set-stats-donut-mode" data-val="hours" data-seg-active="${uiState.statsDonutMode === 'hours' ? 'true' : 'false'}"
            class="seg-btn btn-tap px-2.5 py-1 rounded-lg text-[11px] font-bold ${uiState.statsDonutMode === 'hours' ? 'text-white' : 'text-inkMuted dark:text-white/65'}">
            Horas
          </button>
        </div>
      </div>

      <div class="flex flex-col sm:flex-row items-center gap-5">
        <div class="relative w-[196px] h-[196px] shrink-0">
          <canvas id="chart-games-donut"></canvas>
          <div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6">
            <span id="donut-center-val" class="font-display text-2xl font-extrabold text-ink dark:text-white tabular-nums leading-none">
              ${uiState.statsDonutMode === 'hours' ? `${totalHours}h` : totalPlays}
            </span>
            <span id="donut-center-lbl" class="text-[10px] font-extrabold text-ink dark:text-white/90 mt-1 leading-tight line-clamp-2 w-full">
              ${uiState.statsDonutMode === 'hours' ? 'en mesa' : 'partidas'}
            </span>
            <span id="donut-center-sub" class="text-[9.5px] font-semibold text-inkMuted dark:text-white/55 mt-0.5 tabular-nums truncate w-full">
              ${playedGameIds.length} ${playedGameIds.length === 1 ? 'juego' : 'juegos'}
            </span>
          </div>
        </div>

        <div id="donut-legend-list" class="flex-1 w-full space-y-1">
          ${(() => {
            const totalDonutHours = sortedGamesData.reduce((acc, x) => acc + (x.hours || 0), 0) || 1;
            return sortedGamesData.slice(0, 6).map((item, idx) => {
              const sharePct = uiState.statsDonutMode === 'hours'
                ? Math.max(4, Math.round(((item.hours || 0) / totalDonutHours) * 100))
                : Math.max(4, item.pct);
              return `
                <button type="button" data-donut-idx="${idx}" class="donut-legend-row btn-tap">
                  <div class="flex items-center justify-between gap-2 text-xs">
                    <div class="flex items-center gap-2 min-w-0">
                      <span class="w-2.5 h-2.5 rounded-full shrink-0 shadow-2xs" style="background:${item.game.color}"></span>
                      <span class="font-bold text-ink dark:text-white truncate">${esc(item.game.name)}</span>
                    </div>
                    <span class="text-inkMuted dark:text-white/60 font-semibold tabular-nums shrink-0">
                      ${uiState.statsDonutMode === 'hours' ? `${item.hours} h` : `${item.count} (${item.pct}%)`}
                    </span>
                  </div>
                  <div class="donut-bar-track">
                    <div class="donut-bar-fill" style="width:${sharePct}%; background:${item.game.color};"></div>
                  </div>
                </button>
              `;
            }).join('');
          })()}
        </div>
      </div>
    </div>
  ` : '';

  const scoreLineCardHtml = showScoreLineChart ? `
    <div class="card-pro rounded-[24px] p-5 anim-in">
      <div class="flex items-center justify-between gap-2 mb-3">
        <div>
          <h3 class="font-display text-sm font-extrabold text-ink dark:text-white">Evolución de puntuaciones</h3>
          <p class="text-[11px] text-inkMuted dark:text-white/55">Últimas ${chronologicalScored.length} partidas de ${esc(selectedGameObj.name)}</p>
        </div>
        <span class="px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider text-white" style="background:${selectedGameObj.color};">Tendencia</span>
      </div>
      <div class="relative w-full h-[230px]">
        <canvas id="chart-score-evolution"></canvas>
      </div>
    </div>
  ` : '';

  const playersBarCardHtml = leaderboard.length > 0 && pCtx.mode !== 'single' ? `
    <div class="card-pro rounded-[24px] p-5 anim-in">
      <div class="flex items-center justify-between gap-2 mb-3">
        <div>
          <h3 class="font-display text-sm font-extrabold text-ink dark:text-white">
            ${isDirectDuel ? 'Duelos ganados vs Partidas juntos' : 'Victorias vs Partidas por Jugador'}
          </h3>
          <p class="text-[11px] text-inkMuted dark:text-white/55">Comparativa visual del rendimiento en mesa</p>
        </div>
      </div>
      <div class="relative w-full" style="height:${Math.max(145, Math.min(340, leaderboard.slice(0, 8).length * 42 + 48))}px;">
        <canvas id="chart-players-bar"></canvas>
      </div>
    </div>
  ` : '';

  const extraChartCardHtml = extraChartConfig ? `
    <div class="card-pro rounded-[24px] p-5 anim-in">
      <h3 class="font-display text-sm font-extrabold text-ink dark:text-white mb-3">${esc(extraChartConfig.title)}</h3>
      <div class="relative w-full h-[210px]">
        <canvas id="chart-game-extra"></canvas>
      </div>
    </div>
  ` : '';

  // Índice H didáctico (solo cuando vemos toda la ludoteca)
  const hIndexData = uiState.statsFilterGame === 'all' ? computeHIndex(subset) : null;
  const hIndexCardHtml = (() => {
    if (!hIndexData) return '';
    const { h, nextH, playsNeeded, gamesAtNextH, ladderSlots, levelLabel } = hIndexData;
    const totalTargetPlays = nextH * nextH;
    const currentProgressPlays = ladderSlots.reduce((sum, s) => sum + Math.min(s.count, nextH), 0);
    const progressPct = Math.min(100, Math.round((currentProgressPlays / Math.max(1, totalTargetPlays)) * 100));

    // Si la escalera es muy larga (>6), resumimos los completados y mostramos los pendientes clave
    const readySlots = ladderSlots.filter((s) => s.ready);
    const pendingSlots = ladderSlots.filter((s) => !s.ready);
    const compactReadySummary = ladderSlots.length > 6 && readySlots.length > 2;
    const visibleSlots = compactReadySummary ? pendingSlots.slice(0, 5) : ladderSlots;

    return `
      <div class="card-pro rounded-[24px] p-5 anim-in space-y-3.5">
        <!-- Cabecera + Nivel -->
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <div class="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-inkMuted dark:text-white/55">Equilibrio de Ludoteca · Índice H</div>
            <div class="mt-1 flex items-center gap-2.5 flex-wrap">
              <span class="font-display text-3xl font-extrabold text-ink dark:text-white tabular-nums leading-none">H = ${h}</span>
              <span class="px-2.5 py-1 rounded-xl bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 text-[11px] font-extrabold">
                ${esc(levelLabel)}
              </span>
            </div>
          </div>
          <span class="shrink-0 px-2.5 py-1 rounded-xl bg-violet-500/12 border border-violet-500/20 text-violet-700 dark:text-violet-300 text-[11px] font-extrabold tabular-nums">
            Meta H = ${nextH}
          </span>
        </div>

        <!-- Explicación clara en 1 frase -->
        <p class="text-xs leading-relaxed text-inkMuted dark:text-white/70">
          ${h > 0
            ? `Significa que tienes <strong class="text-ink dark:text-white">${h} ${h === 1 ? 'juego distinto' : 'juegos distintos'}</strong> a los que has jugado al menos <strong class="text-ink dark:text-white">${h} ${h === 1 ? 'vez' : 'veces'}</strong> cada uno. Premia jugar variado y repetir tus juegos.`
            : `Mide tu equilibrio entre <strong class="text-ink dark:text-white">variedad y constancia</strong>: registra tu primera partida para subir a <strong class="text-ink dark:text-white">H = 1</strong>.`}
        </p>

        <!-- Escalera visual hacia el siguiente nivel -->
        <div class="p-3.5 rounded-2xl bg-canvas/80 dark:bg-surfaceDarkAlt border border-black/[0.05] dark:border-white/[0.07] space-y-3">
          <div class="space-y-1.5">
            <div class="flex items-center justify-between gap-2 text-[11px]">
              <span class="font-bold text-ink dark:text-white">
                Para subir a H = ${nextH}: <span class="font-medium text-inkMuted dark:text-white/65">${nextH} juegos × ${nextH} partidas</span>
              </span>
              <span class="shrink-0 font-extrabold text-violet-700 dark:text-violet-300 tabular-nums">
                ${playsNeeded === 1 ? 'Falta 1 partida' : `Faltan ${playsNeeded} partidas`}
              </span>
            </div>
            <div class="h-1.5 w-full rounded-full bg-black/[0.07] dark:bg-white/10 overflow-hidden">
              <div class="h-full rounded-full bg-gradient-to-r from-emeraldBrand to-violet-500 transition-all duration-500"
                style="width:${progressPct}%"></div>
            </div>
          </div>

          ${compactReadySummary ? `
            <div class="px-2.5 py-2 rounded-xl bg-emeraldBrand/10 border border-emeraldBrand/20 text-[11px] font-bold text-emeraldBrand dark:text-emerald-300 flex items-center justify-between gap-2">
              <span>✓ ${readySlots.length} de ${nextH} juegos ya tienen ≥${nextH} partidas</span>
              <span class="tabular-nums opacity-85">Listos</span>
            </div>
          ` : ''}

          <div class="space-y-2">
            ${visibleSlots.map((slot) => {
              const slotPct = Math.min(100, Math.round((slot.count / Math.max(1, slot.target)) * 100));
              const dotColor = slot.game ? slot.game.color : '#94A3B8';
              return `
                <div class="p-2.5 rounded-xl bg-white dark:bg-surfaceDark border border-black/[0.05] dark:border-white/[0.07] space-y-1.5">
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2 min-w-0">
                      <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${dotColor};"></span>
                      <span class="text-xs font-bold ${slot.game ? 'text-ink dark:text-white' : 'text-inkMuted dark:text-white/55 italic'} truncate">
                        ${slot.game ? esc(slot.game.name) : `Juego #${slot.slotNum} (elige cualquiera de tu estantería)`}
                      </span>
                    </div>
                    ${slot.ready ? `
                      <span class="shrink-0 px-2 py-0.5 rounded-lg bg-emeraldBrand/14 text-emeraldBrand dark:text-emerald-300 text-[10.5px] font-extrabold tabular-nums">
                        ✓ ${slot.count} partidas
                      </span>
                    ` : `
                      <span class="shrink-0 px-2 py-0.5 rounded-lg bg-amber-500/14 text-amber-800 dark:text-amber-300 text-[10.5px] font-extrabold tabular-nums">
                        ${slot.count}/${slot.target} · ${slot.missing === 1 ? 'Falta 1' : `Faltan ${slot.missing}`}
                      </span>
                    `}
                  </div>
                  <div class="h-1 w-full rounded-full bg-black/[0.06] dark:bg-white/10 overflow-hidden">
                    <div class="h-full rounded-full transition-all duration-500"
                      style="width:${slotPct}%; background:${slot.ready ? '#227554' : dotColor};"></div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <p class="text-[10.5px] leading-relaxed text-inkMuted dark:text-white/55">
            ${gamesAtNextH > 0
              ? `Solo cuentan las partidas que sumes en los juegos pendientes; jugar más a los que ya tienen <strong class="text-emeraldBrand dark:text-emerald-300">✓</strong> no sube el índice.`
              : `Juega a los juegos de arriba hasta llegar a ${nextH} partidas en cada uno para subir de nivel.`}
          </p>
        </div>
      </div>
    `;
  })();

  // Calendario Heatmap anual (actualización parcial sin reconstruir gráficas)
  const heatmapCardHtml = `
    <div id="stats-heatmap-card" class="card-pro rounded-[24px] p-5 anim-in space-y-3.5">
      ${buildHeatmapCardInnerHtml(subset)}
    </div>
  `;

  // Ranking de "Polvo en la estantería" (actualización parcial sin reconstruir gráficas)
  const dustyInnerHtml = uiState.statsFilterGame === 'all' ? buildShelfDustInnerHtml() : '';
  const shelfDustCardHtml = dustyInnerHtml ? `
    <div id="stats-dusty-card" class="card-pro rounded-[24px] p-5 anim-in space-y-3.5">
      ${dustyInnerHtml}
    </div>
  ` : '';

  const recentPointsCardHtml = uiState.statsFilterGame === 'all' && recentPointsGamesData.length > 0 ? `
    <div class="card-pro rounded-[24px] p-5 anim-in space-y-3.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 class="font-display text-sm font-extrabold text-ink dark:text-white">Últimas 3 partidas · Juegos de puntos</h3>
          <p class="text-[11px] text-inkMuted dark:text-white/55">
            ${uiState.statsRecentPointsMode === 'top' ? 'Comparativa de puntos en tus 3 juegos puntuables más jugados' : 'Evolución de puntos en los últimos 3 juegos puntuables jugados'}
          </p>
        </div>
        <div class="seg-control bg-canvas dark:bg-surfaceDarkAlt border border-[#E2DACE] dark:border-white/12" data-seg-id="recent-pts">
          <span class="seg-thumb seg-thumb-pine"></span>
          <button type="button" data-action="set-recent-points-mode" data-val="recent" data-seg-active="${uiState.statsRecentPointsMode !== 'top' ? 'true' : 'false'}"
            class="seg-btn btn-tap px-2.5 py-1 rounded-lg text-[10.5px] font-bold ${uiState.statsRecentPointsMode !== 'top' ? 'text-white' : 'text-inkMuted dark:text-white/65'}">
            Recientes
          </button>
          <button type="button" data-action="set-recent-points-mode" data-val="top" data-seg-active="${uiState.statsRecentPointsMode === 'top' ? 'true' : 'false'}"
            class="seg-btn btn-tap px-2.5 py-1 rounded-lg text-[10.5px] font-bold ${uiState.statsRecentPointsMode === 'top' ? 'text-white' : 'text-inkMuted dark:text-white/65'}">
            Más jugados
          </button>
        </div>
      </div>

      ${recentPointsLegendPlayers.length > 0 ? `
        <div class="flex flex-wrap items-center gap-2 pb-1 border-b border-black/[0.05] dark:border-white/[0.07]">
          ${recentPointsLegendPlayers.map((pName) => `
            <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-canvas dark:bg-surfaceDarkAlt text-[11px] font-bold text-ink dark:text-white/85">
              <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${getPlayerColor(pName)};"></span>
              <span>${esc(pName)}</span>
            </span>
          `).join('')}
        </div>
      ` : ''}

      <div class="space-y-3">
        ${recentPointsGamesData.map((gb, idx) => {
          const latest = gb.lastThree[gb.lastThree.length - 1];
          return `
            <div class="p-3.5 rounded-2xl bg-canvas/75 dark:bg-surfaceDarkAlt border border-black/[0.05] dark:border-white/[0.07] space-y-2.5">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="w-6 h-6 rounded-lg flex items-center justify-center shrink-0" style="background:${gb.game.color}1C; color:${gb.game.color};">
                    ${gameIconSvg(gb.game.icon, 'w-3.5 h-3.5')}
                  </span>
                  <div class="min-w-0">
                    <div class="text-xs font-extrabold text-ink dark:text-white truncate">${esc(gb.game.name)}${gb.game.lowestWins ? ' <span class="text-[10px] font-semibold text-inkMuted">(menor gana)</span>' : ''}</div>
                    <div class="text-[10px] font-semibold text-inkMuted dark:text-white/55 tabular-nums">
                      ${gb.lastThree.length === 1 ? 'Última partida' : `Últimas ${gb.lastThree.length} partidas`} · Últ. ganador: <strong class="text-ink dark:text-white/85">${esc(latest.winnerLabel || '—')}</strong>
                    </div>
                  </div>
                </div>
                <button type="button" data-action="filter-stats-game" data-val="${esc(gb.game.id)}"
                  class="btn-tap shrink-0 px-2 py-1 rounded-lg bg-white dark:bg-surfaceDark border border-black/[0.06] dark:border-white/10 text-[10px] font-bold text-inkMuted dark:text-white/70 hover:text-emeraldBrand">
                  Ver todo →
                </button>
              </div>
              <div class="relative w-full" style="height:135px;">
                <canvas id="chart-recent-pts-${idx}"></canvas>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  ` : '';

  const monthlyCardHtml = `
    <div class="card-pro rounded-[24px] p-5 anim-in">
      <h3 class="font-display text-sm font-extrabold text-ink dark:text-white mb-4">Ritmo mensual (últimos 6 meses)</h3>
      <div class="grid grid-cols-6 gap-2 items-end h-28 pt-2">
        ${months.map((mo) => {
          const hPct = mo.count > 0 ? Math.max(14, Math.round((mo.count / maxMonth) * 100)) : 6;
          return `
            <div class="flex flex-col items-center gap-1.5 h-full justify-end">
              <span class="text-[10px] font-extrabold tabular-nums ${mo.count > 0 ? 'text-ink dark:text-white' : 'text-inkMuted/50'}">${mo.count}</span>
              <div class="w-full max-w-[34px] rounded-t-xl transition-all ${mo.count > 0 ? 'bg-gradient-to-t from-pine to-emeraldBrand dark:from-emeraldBrand dark:to-emerald-400' : 'bg-black/6 dark:bg-white/10'}" style="height:${hPct}%"></div>
              <span class="text-[10px] font-bold uppercase text-inkMuted dark:text-white/55">${mo.label}</span>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  // Tercer KPI adaptativo según modo (Todos / 1 Jugador / VS), siempre simétrico con Récord
  const recordSecondLine = !recordEntry
    ? ''
    : (uiState.statsFilterGame === 'all'
      ? recordEntry.game
      : (recordEntry.subNote || (recordEntry.date ? formatDisplayDate(recordEntry.date, recordEntry.createdAtMs) : '')));
  const showSecondKpiLine = Boolean(recordSecondLine);
  const thirdKpiHtml = pCtx.mode === 'single' && leaderboard[0] ? (() => {
    const st0 = leaderboard[0];
    const line1 = st0.coopOnly
      ? `${st0.wins} de ${st0.effectivePlays} coop`
      : `${st0.wins} de ${st0.effectivePlays}${st0.coopPlays > 0 ? ` (+${st0.coopPlays} coop)` : ' partidas'}`;
    const line2 = uiState.statsFilterGame !== 'all'
      ? (st0.avg !== null ? `Media: ${st0.avg} pts` : (Number.isFinite(st0.bestScore) ? `${isLowestWinsFilter ? 'Mín' : 'Máx'}. pts: ${st0.bestScore}` : ''))
      : (st0.topWonGame ? `Fuerte: ${st0.topWonGame}` : (st0.favGame ? `Más jugado: ${st0.favGame}` : ''));
    return `
      <div class="card-pro kpi-card-violet p-3.5 sm:p-4 rounded-[22px] relative overflow-hidden">
        <div class="flex items-center justify-between gap-1">
          <span class="text-[10.5px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/55">Victorias</span>
          <span class="w-7 h-7 rounded-xl bg-violet-500/12 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
            ${gameIconSvg('meeple', 'w-3.5 h-3.5')}
          </span>
        </div>
        <div class="font-display text-2xl font-extrabold text-violet-600 dark:text-violet-400 tabular-nums mt-1.5 leading-none">${st0.winRate}%</div>
        <div class="text-[11px] text-inkMuted dark:text-white/55 font-medium mt-1 truncate tabular-nums">${esc(line1)}</div>
        ${showSecondKpiLine && line2 ? `<div class="text-[10.5px] font-bold text-ink dark:text-white/80 truncate mt-0.5 tabular-nums">${esc(line2)}</div>` : ''}
      </div>
    `;
  })() : pCtx.mode === 'vs' && vsSummary ? (() => {
    const line1 = vsSummary.sharedCompPlays > 0
      ? `Duelo: ${vsSummary.winsA}–${vsSummary.winsB}`
      : (vsSummary.coopShared > 0 ? `Equipo: ${vsSummary.coopSharedWins}/${vsSummary.coopShared}` : 'Sin duelos');
    const line2 = vsSummary.coopShared > 0 && vsSummary.sharedCompPlays > 0
      ? `${vsSummary.sharedCompPlays} duelos · +${vsSummary.coopShared} coop`
      : (vsSummary.ties > 0
        ? `${vsSummary.ties} ${vsSummary.ties === 1 ? 'empate' : 'empates'}`
        : (uiState.statsFilterGame === 'all' && vsSummary.topSharedGame ? `Top: ${vsSummary.topSharedGame}` : `${vsSummary.sharedCompPlays} ${vsSummary.sharedCompPlays === 1 ? 'duelo' : 'duelos'}`));
    return `
      <div class="card-pro kpi-card-violet p-3.5 sm:p-4 rounded-[22px] relative overflow-hidden">
        <div class="flex items-center justify-between gap-1">
          <span class="text-[10.5px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/55">Juntos</span>
          <span class="w-7 h-7 rounded-xl bg-violet-500/12 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
            ${gameIconSvg('meeple', 'w-3.5 h-3.5')}
          </span>
        </div>
        <div class="font-display text-2xl font-extrabold text-violet-600 dark:text-violet-400 tabular-nums mt-1.5 leading-none">${vsSummary.sharedPlays}</div>
        <div class="text-[11px] text-inkMuted dark:text-white/55 font-medium mt-1 truncate tabular-nums">${esc(line1)}</div>
        ${showSecondKpiLine && line2 ? `<div class="text-[10.5px] font-bold text-ink dark:text-white/80 truncate mt-0.5 tabular-nums">${esc(line2)}</div>` : ''}
      </div>
    `;
  })() : (() => {
    const leader = leaderboard[0];
    const line2 = leader
      ? (Number.isFinite(leader.bestScore)
        ? `${isLowestWinsFilter ? 'Mín' : 'Máx'}. pts: ${leader.bestScore}`
        : `${leader.wins}V · ${leader.winRate}% éxito`)
      : '';
    return `
      <div class="card-pro kpi-card-violet p-3.5 sm:p-4 rounded-[22px] relative overflow-hidden">
        <div class="flex items-center justify-between gap-1">
          <span class="text-[10.5px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/55">Jugadores</span>
          <span class="w-7 h-7 rounded-xl bg-violet-500/12 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
            ${gameIconSvg('meeple', 'w-3.5 h-3.5')}
          </span>
        </div>
        <div class="font-display text-2xl font-extrabold text-violet-600 dark:text-violet-400 tabular-nums mt-1.5 leading-none">${leaderboard.length}</div>
        <div class="text-[11px] text-inkMuted dark:text-white/55 font-medium mt-1 truncate">${leader ? `Líder: ${esc(leader.name)}` : '—'}</div>
        ${showSecondKpiLine && line2 ? `<div class="text-[10.5px] font-bold text-ink dark:text-white/80 truncate mt-0.5 tabular-nums">${esc(line2)}</div>` : ''}
      </div>
    `;
  })();

  // Carrusel deslizable de Fichas Hero (General -> Sebas -> Raquel -> ...) al nivel premium de Cara a Cara (v4.0)
  const heroDeck = getStatsHeroDeck(uiState.statsFilterGame);
  const heroActiveIdx = getStatsHeroActiveIndex(heroDeck, pCtx);
  const renderHeroPagerHtml = () => {
    if (heroDeck.length <= 1) return '';
    const prevSlide = heroDeck[(heroActiveIdx - 1 + heroDeck.length) % heroDeck.length];
    const nextSlide = heroDeck[(heroActiveIdx + 1) % heroDeck.length];
    return `
      <div class="hero-pager-bar relative z-10">
        <button type="button" data-action="step-stats-hero" data-delta="-1" class="hero-pager-btn btn-tap">
          <span>‹</span>
          <span class="max-w-[78px] truncate">${esc(prevSlide.label)}</span>
        </button>
        <div class="hero-pager-dots" role="tablist" aria-label="Cambiar ficha en mesa">
          ${heroDeck.map((s, idx) => `
            <button type="button" data-action="jump-stats-hero" data-idx="${idx}" aria-label="${esc(s.label)}"
              class="hero-pager-dot ${idx === heroActiveIdx ? 'is-active' : ''}"
              style="${idx === heroActiveIdx ? `--dot-col:${s.color};` : ''}"></button>
          `).join('')}
        </div>
        <button type="button" data-action="step-stats-hero" data-delta="1" class="hero-pager-btn btn-tap">
          <span class="max-w-[78px] truncate">${esc(nextSlide.label)}</span>
          <span>›</span>
        </button>
      </div>
    `;
  };

  const statsHeroCardHtml = pCtx.mode === 'vs' ? '' : pCtx.mode === 'single' && leaderboard[0] ? (() => {
    const st0 = leaderboard[0];
    const prof0 = getPlayerProfile(st0.name);
    const rawCol = prof0.color;
    const colOnDark = getPlayerColorOnDark(st0.name);
    const rSt = ratingData.byKey[normName(st0.name)] || null;
    const tierInfo = rSt ? getRatingTierInfo(rSt.points) : null;
    const isRank1 = Boolean(rSt && rSt.rank === 1);
    const topGameText = selectedGameObj
      ? (st0.avg !== null ? `Media: ${st0.avg} pts` : (Number.isFinite(st0.bestScore) ? `${isLowestWinsFilter ? 'Mín' : 'Máx'}. pts: ${st0.bestScore}` : `${totalHours}h en mesa`))
      : (st0.topWonGame ? `Fuerte: ${st0.topWonGame}` : (st0.favGame ? `Más jugado: ${st0.favGame}` : 'En evolución'));
    const rightMetaText = recordEntry
      ? `Récord: ${recordEntry.isSpecial ? recordEntry.display : `${recordEntry.score} pts`}`
      : `${totalHours}h en mesa`;

    // Últimas 5 partidas del jugador (orden cronológico ascendente para leer de izq. a der.)
    const recentPlayerMatches = [...subset]
      .sort((a, b) => matchChronoKey(a).localeCompare(matchChronoKey(b)))
      .slice(-5);

    const recentChipsHtml = recentPlayerMatches.map((m, idx) => {
      const isLatest = idx === recentPlayerMatches.length - 1;
      const isCoopM = getMatchScoringType(m) === 'coop';
      const me = (m.players || []).find((p) => normName(p.name) === normName(st0.name));
      const won = isCoopM ? Boolean(m.meta?.coopWon) : Boolean(me?.winner);
      const chipBg = won
        ? (isLatest ? rawCol : `${rawCol}40`)
        : (isLatest ? 'rgba(208, 78, 54, 0.72)' : 'rgba(244, 63, 94, 0.22)');
      const chipBorder = won
        ? (isLatest ? colOnDark : `${colOnDark}80`)
        : (isLatest ? '#FDA4AF' : 'rgba(253, 164, 175, 0.45)');
      const chipTextCol = isLatest ? '#FFFFFF' : (won ? colOnDark : '#FDA4AF');
      const scorePart = me && me.score !== null && me.score !== undefined ? ` (${me.score} pts)` : '';
      const tipMsg = `${formatDisplayDate(m.date, m.createdAtMs)} · ${m.gameName}: ${won ? 'Victoria' : 'Derrota'}${scorePart}`;
      return `
        <button type="button" data-action="toast-vs-duel" data-msg="${esc(tipMsg)}"
          class="hero-win-chip ${isLatest ? 'is-latest' : ''}"
          style="background:${chipBg}; border:1.5px solid ${chipBorder}; color:${chipTextCol}; --chip-glow:${won ? rawCol : '#E11D48'};"
          title="${esc(tipMsg)}">${won ? 'V' : 'D'}</button>
      `;
    }).join('');

    const curStreak = rSt ? rSt.currentStreak : 0;
    const bestStreak = rSt ? rSt.bestStreak : 0;
    const rightDockHtml = curStreak >= 2
      ? `<span class="vs-streak-badge ${curStreak >= 4 ? 'is-hot' : ''}">${flameIconSvg('w-3 h-3 vs-flame-icon')}<span>Racha ×${curStreak}</span></span>`
      : (bestStreak >= 2
          ? `<span class="vs-last-badge"><span>Mejor racha: <strong class="text-white">×${bestStreak}</strong></span></span>`
          : `<span class="vs-last-badge"><span class="w-1.5 h-1.5 rounded-full shrink-0" style="background:${colOnDark};"></span><span class="tabular-nums">${st0.winRate}% éxito</span></span>`);

    const singleHeroBg = `radial-gradient(ellipse 68% 64% at 14% 18%, ${rawCol}42 0%, transparent 66%), radial-gradient(ellipse 56% 52% at 92% 88%, rgba(251, 191, 36, 0.16) 0%, transparent 64%), linear-gradient(152deg, #081410 0%, #0F231C 52%, #131B18 100%)`;

    return `
      <div data-stats-hero-swipe data-deck-len="${heroDeck.length}"
        class="vs-duel-hero stats-hero-swipe cover-sheen rounded-[26px] p-4 sm:p-5 text-white ${heroAnimCls}"
        style="background:${singleHeroBg};">
        <!-- Cabecera -->
        <div class="flex items-center justify-between gap-2 mb-3.5 relative z-10">
          <div class="flex items-center gap-2 min-w-0">
            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-400/18 border border-amber-300/35 text-[10px] font-extrabold uppercase tracking-widest text-amber-200 shrink-0">
              <span>Perfil en mesa</span>
            </span>
            ${selectedGameObj ? `<span class="text-[11px] font-bold text-white/80 truncate">${esc(selectedGameObj.name)}</span>` : ''}
          </div>
          ${hIndexData ? `
            <span class="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10.5px] font-extrabold text-emerald-200 tabular-nums shrink-0">
              H = ${hIndexData.h} · ${esc(hIndexData.levelLabel)}
            </span>
          ` : `
            <span class="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10.5px] font-bold text-white/80 tabular-nums shrink-0">
              ${totalPlays} ${totalPlays === 1 ? 'partida' : 'partidas'}
            </span>
          `}
        </div>

        <!-- Identidad + Placa de Rating/Éxito -->
        <div class="flex items-center justify-between gap-3 relative z-10">
          <div class="flex items-center gap-3 min-w-0">
            <span class="vs-avatar-wrap" style="--vs-glow:${rawCol};">
              ${renderPlayerAvatarHtml(st0.name, 'w-11 h-11 text-sm ring-2 ring-white/25 relative z-10')}
              ${isRank1 ? `<span class="vs-leader-crown is-left" title="#1 en el Ranking">${gameIconSvg('crown', 'w-2.5 h-2.5')}</span>` : ''}
            </span>
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 min-w-0 flex-wrap">
                <div class="font-display text-lg font-extrabold leading-tight truncate">${esc(st0.name)}</div>
                ${tierInfo ? `<span class="tier-pill is-on-dark" style="color:${tierInfo.color};">${esc(tierInfo.label)}</span>` : ''}
              </div>
              <div class="text-[11px] text-white/75 mt-0.5 truncate tabular-nums">
                <strong style="color:${colOnDark};">${st0.wins}V</strong> / ${st0.effectivePlays}P · ${st0.winRate}% éxito${!st0.coopOnly && st0.coopPlays > 0 ? ` · +${st0.coopPlays} coop` : ''}
              </div>
            </div>
          </div>

          ${rSt ? (() => {
            const dCls = rSt.lastDelta > 0 ? 'is-pos' : rSt.lastDelta < 0 ? 'is-neg' : 'is-flat';
            const dTxt = formatRatingDelta(rSt.lastDelta, rSt.lastHitCap);
            return `
              <button type="button" data-action="open-player-rating-detail" data-key="${esc(rSt.key)}"
                class="hero-stat-plaque is-gold btn-tap" title="Ver radiografía del rating (${rSt.points} pts)">
                <div class="flex items-center justify-center gap-1">
                  <span class="font-display text-xl font-extrabold text-amber-300 tabular-nums leading-none">${rSt.note}</span>
                  <span class="podium-delta ${dCls}">${dTxt}</span>
                </div>
                <div class="text-[9px] font-bold uppercase tracking-wider text-amber-100/80 mt-1 tabular-nums">${rSt.rank ? `Nota #${rSt.rank}` : `${rSt.ratedPlays}/3P`}</div>
              </button>
            `;
          })() : `
            <div class="hero-stat-plaque">
              <div class="font-display text-xl font-extrabold tabular-nums leading-none" style="color:${colOnDark};">${st0.winRate}%</div>
              <div class="text-[9px] font-bold uppercase tracking-wider text-white/55 mt-1">Éxito</div>
            </div>
          `}
        </div>

        <!-- Barra de efectividad del jugador -->
        <div class="mt-3.5 relative z-10">
          <div class="vs-dom-track">
            <div class="vs-dom-seg" style="width:${Math.max(4, st0.winRate)}%; background: linear-gradient(90deg, ${rawCol}, ${colOnDark});"></div>
          </div>
          <div class="mt-1.5 flex items-center justify-between gap-2 text-[10.5px] leading-tight">
            <span class="text-white/75 font-medium truncate">${esc(topGameText)}</span>
            <span class="font-bold text-amber-200 tabular-nums shrink-0">${esc(rightMetaText)}</span>
          </div>
        </div>

        <!-- Dock de forma reciente -->
        ${recentPlayerMatches.length > 0 ? `
          <div class="mt-3 vs-momentum-dock relative z-10">
            <div class="flex items-center gap-2 min-w-0">
              <span class="text-[9.5px] font-extrabold uppercase tracking-wider text-white/45 shrink-0">Últ. ${recentPlayerMatches.length}</span>
              <div class="flex items-center gap-1.5">${recentChipsHtml}</div>
            </div>
            ${rightDockHtml}
          </div>
        ` : ''}

        ${renderHeroPagerHtml()}
      </div>
    `;
  })() : (() => {
    const leader = leaderboard[0] || null;
    const leaderProf = leader ? getPlayerProfile(leader.name) : null;
    const leaderRawCol = leaderProf ? leaderProf.color : '#227554';
    const leaderColDark = leader ? getPlayerColorOnDark(leader.name) : '#34D399';
    const leaderTier = leader && leader.ratingInfo ? getRatingTierInfo(leader.ratingInfo.points) : null;
    const topPlayed = sortedGamesData[0] || null;
    const gameTintCol = selectedGameObj ? selectedGameObj.color : '#227554';

    // Barra multicolor de reparto de victorias en mesa
    const winHolders = leaderboard.filter((p) => p.wins > 0);
    const totalWinsPool = winHolders.reduce((acc, p) => acc + p.wins, 0);
    const winBarSegmentsHtml = totalWinsPool > 0
      ? winHolders.slice(0, 5).map((p) => {
          const wPct = Math.max(4, Math.round((p.wins / totalWinsPool) * 100));
          const cRaw = getPlayerColor(p.name);
          const cLit = getPlayerColorOnDark(p.name);
          return `<div class="vs-dom-seg" style="width:${wPct}%; background: linear-gradient(90deg, ${cRaw}, ${cLit});" title="${esc(p.name)}: ${p.wins}V"></div>`;
        }).join('')
      : `<div class="vs-dom-seg" style="width:100%; background: linear-gradient(90deg, #227554, #34D399); opacity:0.55;"></div>`;

    const leaderOwnRecord = (() => {
      if (!selectedGameObj || !leader) return '';
      if (selectedGameObj.id === 'oceanos_de_papel' && leader.specialRecord) return `Su récord: ${leader.specialRecord}`;
      if (Number.isFinite(leader.bestScore)) return `Su récord: ${leader.bestScore} pts`;
      return '';
    })();
    const leftFooterText = selectedGameObj
      ? (subset[0] ? `Última: ${esc(formatDisplayDate(subset[0].date, subset[0].createdAtMs))}` : `${leaderboard.length} ${leaderboard.length === 1 ? 'jugador' : 'jugadores'}`)
      : (topPlayed ? `Top: <strong class="text-white">${esc(topPlayed.game.name)}</strong> (${topPlayed.count})` : `${playedGameIds.length} ${playedGameIds.length === 1 ? 'juego jugado' : 'juegos jugados'}`);
    const rightFooterText = selectedGameObj
      ? (leaderOwnRecord || `${totalHours}h en mesa`)
      : (recordEntry ? (recordEntry.isSpecial ? `Récord: ${recordEntry.display}` : `Récord: ${recordEntry.score} pts`) : `${totalHours}h en mesa`);

    // Dock de últimas 5 partidas globales / del juego
    const recentTableMatches = [...subset]
      .sort((a, b) => matchChronoKey(a).localeCompare(matchChronoKey(b)))
      .slice(-5);

    const recentTableChipsHtml = recentTableMatches.map((m, idx) => {
      const isLatest = idx === recentTableMatches.length - 1;
      const isCoopM = getMatchScoringType(m) === 'coop';
      const winners = (m.players || []).filter((p) => p.winner);
      let label = '=';
      let rawC = '#64748B';
      let darkC = '#CBD5E1';
      let tipWho = m.winnerLabel || 'Empate';

      if (isCoopM) {
        const ok = Boolean(m.meta?.coopWon);
        label = ok ? '✓' : '✕';
        rawC = ok ? '#227554' : '#D04E36';
        darkC = ok ? '#34D399' : '#FDA4AF';
      } else if (winners.length === 1) {
        const wp = getPlayerProfile(winners[0].name);
        label = wp.initials;
        rawC = wp.color;
        darkC = getPlayerColorOnDark(winners[0].name);
        tipWho = winners[0].name;
      }
      const chipBg = isLatest ? rawC : `${rawC}38`;
      const chipBorder = isLatest ? darkC : `${darkC}78`;
      const chipTextCol = isLatest ? '#FFFFFF' : darkC;
      const tipMsg = `${formatDisplayDate(m.date, m.createdAtMs)} · ${m.gameName}: ${tipWho}`;
      return `
        <button type="button" data-action="toast-vs-duel" data-msg="${esc(tipMsg)}"
          class="vs-duel-chip ${isLatest ? 'is-latest' : ''}"
          style="background:${chipBg}; border:1.5px solid ${chipBorder}; color:${chipTextCol}; --chip-glow:${rawC};"
          title="${esc(tipMsg)}">${esc(label)}</button>
      `;
    }).join('');

    // Racha activa más larga o último ganador para el lado derecho del dock
    const latestMatch = recentTableMatches[recentTableMatches.length - 1] || null;
    const latestWinners = latestMatch ? (latestMatch.players || []).filter((p) => p.winner) : [];
    const latestWinnerName = latestMatch && getMatchScoringType(latestMatch) !== 'coop' && latestWinners.length === 1
      ? latestWinners[0].name : '';
    const leaderStreak = leader && leader.ratingInfo ? leader.ratingInfo.currentStreak : 0;
    const tableRightDockHtml = leaderStreak >= 2
      ? `<span class="vs-streak-badge ${leaderStreak >= 4 ? 'is-hot' : ''}">${flameIconSvg('w-3 h-3 vs-flame-icon')}<span>${esc(leader.name)} ×${leaderStreak}</span></span>`
      : (latestWinnerName
          ? `<span class="vs-last-badge"><span class="w-1.5 h-1.5 rounded-full shrink-0" style="background:${getPlayerColorOnDark(latestWinnerName)};"></span><span>Últ: <strong style="color:${getPlayerColorOnDark(latestWinnerName)};">${esc(latestWinnerName)}</strong></span></span>`
          : `<span class="vs-last-badge"><span class="tabular-nums">${totalPlays} ${totalPlays === 1 ? 'partida' : 'partidas'}</span></span>`);

    const generalHeroBg = `radial-gradient(ellipse 62% 60% at 12% 18%, ${gameTintCol}36 0%, transparent 66%), radial-gradient(ellipse 56% 54% at 90% 84%, rgba(251, 191, 36, 0.18) 0%, transparent 64%), linear-gradient(152deg, #081511 0%, #10261E 54%, #1A170E 100%)`;

    return `
      <div data-stats-hero-swipe data-deck-len="${heroDeck.length}"
        class="vs-duel-hero stats-hero-swipe cover-sheen rounded-[26px] p-4 sm:p-5 text-white ${heroAnimCls}"
        style="background:${generalHeroBg};">
        <!-- Cabecera -->
        <div class="flex items-center justify-between gap-2 mb-3.5 relative z-10">
          <div class="flex items-center gap-2 min-w-0">
            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-400/18 border border-amber-300/35 text-[10px] font-extrabold uppercase tracking-widest text-amber-200 shrink-0">
              ${selectedGameObj ? gameIconSvg(selectedGameObj.icon, 'w-3 h-3 text-amber-300 shrink-0') : gameIconSvg('crown', 'w-3 h-3 text-amber-300 shrink-0')}
              <span>${selectedGameObj ? 'Ficha en mesa' : 'Resumen General'}</span>
            </span>
            ${selectedGameObj ? `<span class="text-[11px] font-bold text-white/85 truncate">${esc(selectedGameObj.name)}</span>` : ''}
          </div>
          ${hIndexData ? `
            <span class="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10.5px] font-extrabold text-emerald-200 tabular-nums shrink-0">
              H = ${hIndexData.h} · ${esc(hIndexData.levelLabel)}
            </span>
          ` : `
            <span class="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10.5px] font-bold text-white/85 tabular-nums shrink-0">
              ${totalPlays} ${totalPlays === 1 ? 'partida' : 'partidas'}
            </span>
          `}
        </div>

        <!-- Líder + Placa -->
        <div class="flex items-center justify-between gap-3 relative z-10">
          <div class="flex items-center gap-3 min-w-0">
            ${leader ? `
              <span class="vs-avatar-wrap" style="--vs-glow:${leaderRawCol};">
                ${renderPlayerAvatarHtml(leader.name, 'w-11 h-11 text-sm ring-2 ring-white/25 relative z-10')}
                <span class="vs-leader-crown is-left" title="Líder en mesa">${gameIconSvg('crown', 'w-2.5 h-2.5')}</span>
              </span>
            ` : `
              <span class="w-11 h-11 rounded-full bg-white/15 flex items-center justify-center shrink-0">${gameIconSvg('crown', 'w-5 h-5')}</span>
            `}
            <div class="min-w-0">
              <div class="text-[9.5px] font-extrabold uppercase tracking-wider text-amber-200/90">Líder en mesa</div>
              <div class="flex items-center gap-1.5 min-w-0 mt-0.5">
                <div class="font-display text-lg font-extrabold leading-tight truncate">${leader ? esc(leader.name) : '—'}</div>
                ${leaderTier ? `<span class="tier-pill is-on-dark" style="color:${leaderTier.color};">${esc(leaderTier.label)}</span>` : ''}
              </div>
              <div class="text-[11px] text-white/75 mt-0.5 truncate tabular-nums">
                ${leader
                  ? (leader.ratingInfo
                      ? `Nota <strong style="color:${leaderColDark};">${leader.ratingInfo.note}</strong> · ${leader.wins}V / ${leader.effectivePlays}P`
                      : `${leader.wins}V / ${leader.effectivePlays}P · ${leader.winRate}% éxito`)
                  : 'Sin datos todavía'}
              </div>
            </div>
          </div>

          <div class="hero-stat-plaque is-gold">
            <div class="font-display text-xl font-extrabold text-amber-300 tabular-nums leading-none">${totalHours}<span class="text-xs font-bold text-white/65 ml-0.5">h</span></div>
            <div class="text-[9px] font-bold uppercase tracking-wider text-white/60 mt-1">En mesa</div>
          </div>
        </div>

        <!-- Barra de reparto de victorias -->
        <div class="mt-3.5 relative z-10">
          <div class="vs-dom-track">
            ${winBarSegmentsHtml}
          </div>
          <div class="mt-1.5 flex items-center justify-between gap-2 text-[10.5px] leading-tight">
            <span class="text-white/75 font-medium truncate">${leftFooterText}</span>
            ${rightFooterText ? `<span class="shrink-0 tabular-nums font-bold text-amber-200">${esc(rightFooterText)}</span>` : ''}
          </div>
        </div>

        <!-- Dock de últimas partidas -->
        ${recentTableMatches.length > 0 ? `
          <div class="mt-3 vs-momentum-dock relative z-10">
            <div class="flex items-center gap-2 min-w-0">
              <span class="text-[9.5px] font-extrabold uppercase tracking-wider text-white/45 shrink-0">Últ. ${recentTableMatches.length}</span>
              <div class="flex items-center gap-1.5">${recentTableChipsHtml}</div>
            </div>
            ${tableRightDockHtml}
          </div>
        ` : ''}

        ${renderHeroPagerHtml()}
      </div>
    `;
  })();

  container.innerHTML = `
    ${topControlsHtml}
    <div class="space-y-4 ${subTabAnimCls}">
    <!-- Tarjeta protagonista oscura (VS o Resumen editorial deslizable) -->
    ${vsDuelCardHtml}
    ${statsHeroCardHtml}

    <!-- 4 KPI Cards con jerarquía sutil -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 stagger-list">
      <div class="card-pro kpi-card-emerald p-3.5 sm:p-4 rounded-[22px] relative overflow-hidden">
        <div class="flex items-center justify-between gap-1">
          <span class="text-[10.5px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/55">Partidas</span>
          <span class="w-7 h-7 rounded-xl bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-400 flex items-center justify-center shrink-0">
            ${gameIconSvg('dice', 'w-3.5 h-3.5')}
          </span>
        </div>
        <div class="font-display text-2xl font-extrabold text-emeraldBrand dark:text-emerald-400 tabular-nums mt-1.5 leading-none">${totalPlays}</div>
        <div class="text-[11px] text-inkMuted dark:text-white/55 font-medium mt-1 truncate">${selectedGameObj ? `Media ${Math.round(totalMins / Math.max(1, totalPlays))} min` : `${playedGameIds.length} ${playedGameIds.length === 1 ? 'juego' : 'juegos'}`}</div>
      </div>

      <div class="card-pro kpi-card-blue p-3.5 sm:p-4 rounded-[22px] relative overflow-hidden">
        <div class="flex items-center justify-between gap-1">
          <span class="text-[10.5px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/55">En mesa</span>
          <span class="w-7 h-7 rounded-xl bg-blue-500/12 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>
          </span>
        </div>
        <div class="font-display text-2xl font-extrabold text-blue-600 dark:text-blue-400 tabular-nums mt-1.5 leading-none">${totalHours}<span class="text-sm font-bold ml-0.5 opacity-75">h</span></div>
        <div class="text-[11px] text-inkMuted dark:text-white/55 font-medium mt-1">${totalMins} min totales</div>
      </div>

      ${thirdKpiHtml}

      <div class="card-pro kpi-card-gold p-3.5 sm:p-4 rounded-[22px] relative overflow-hidden">
        <div class="flex items-center justify-between gap-1">
          <span class="text-[10.5px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/55">Récord</span>
          <span class="w-7 h-7 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            ${gameIconSvg('crown', 'w-3.5 h-3.5')}
          </span>
        </div>
        <div class="font-display ${recordEntry?.isSpecial ? 'text-xl' : 'text-2xl'} font-extrabold text-goldBrand dark:text-amber-400 tabular-nums mt-1.5 leading-none truncate" style="min-height:1.5rem; display:flex; align-items:flex-end;">${recordEntry ? (recordEntry.isSpecial ? esc(recordEntry.display) : recordEntry.score) : '—'}</div>
        <div class="text-[11px] text-inkMuted dark:text-white/55 font-medium mt-1 truncate">${recordEntry ? esc(recordEntry.player) : 'Sin puntos'}</div>
        ${recordSecondLine ? `<div class="text-[10.5px] font-bold text-ink dark:text-white/80 truncate mt-0.5 tabular-nums">${esc(recordSecondLine)}</div>` : ''}
      </div>
    </div>

    <!-- Vitrina destacada de insignias -->
    ${badgesTeaserHtml}

    <!-- Sección de Gráficas Interactivas y Analítica de Jugón -->
    <div class="space-y-4 stagger-list">
      ${donutCardHtml}
      ${hIndexCardHtml}
      ${heatmapCardHtml}
      ${scoreLineCardHtml}
      ${recentPointsCardHtml}
      ${playersBarCardHtml}
      ${extraChartCardHtml}
      ${monthlyCardHtml}
      ${shelfDustCardHtml}
    </div>

    <!-- Ranking Detallado de Jugadores -->
    <div class="card-pro rounded-[24px] p-5 anim-in">
      <div class="flex items-center justify-between mb-3">
        <h3 class="font-display text-sm font-extrabold text-ink dark:text-white">
          ${pCtx.mode === 'vs' ? 'Comparativa Detallada' : pCtx.mode === 'single' ? `Resumen de ${esc(pCtx.playerA)}` : 'Clasificación Detallada'}
        </h3>
        <span class="text-[11px] font-semibold text-inkMuted dark:text-white/55">${isDirectDuel ? 'Duelos y % éxito' : (isPureCoopFilter ? 'Victorias y % éxito' : 'Nota y % éxito')}</span>
      </div>
      <div class="hairline-list">
        ${leaderboard.map((st, idx) => `
          <div class="hairline-row">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2.5 min-w-0">
                <span class="w-7 h-7 rounded-xl flex items-center justify-center font-display font-extrabold text-xs shrink-0 ${
                  idx === 0
                    ? 'bg-gradient-to-br from-amber-300 to-amber-500 text-[#142620] shadow-xs'
                    : idx === 1
                      ? 'bg-gradient-to-br from-slate-200 to-slate-400 text-slate-900'
                      : idx === 2
                        ? 'bg-gradient-to-br from-amber-600 to-amber-800 text-amber-50'
                        : 'bg-black/[0.06] dark:bg-white/10 text-inkMuted dark:text-white/65'
                }">#${idx + 1}</span>
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5 min-w-0">
                    ${renderPlayerAvatarHtml(st.name, 'w-5 h-5 text-[9px]')}
                    <span class="text-sm font-extrabold text-ink dark:text-white truncate">${esc(st.name)}</span>
                    ${st.ratingInfo && !isDirectDuel ? `<span class="px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[10px] font-extrabold tabular-nums shrink-0">${st.ratingInfo.note}</span>` : ''}
                  </div>
                  <div class="text-[11px] text-inkMuted dark:text-white/55 truncate">
                    ${st.wins}V / ${st.effectivePlays}P${!st.coopOnly && st.coopPlays > 0 ? ` (+${st.coopPlays} coop)` : ''}${st.avg !== null && uiState.statsFilterGame !== 'all' ? ` · Media ${st.avg}` : (st.favGame ? ` · Top: ${esc(st.favGame)}` : '')}
                  </div>
                </div>
              </div>
              <div class="text-right shrink-0">
                <div class="font-display text-base font-extrabold text-emeraldBrand dark:text-emerald-400 tabular-nums">${st.winRate}%</div>
                ${uiState.statsFilterGame !== 'all' ? (
                  selectedGameObj?.id === 'oceanos_de_papel' && st.specialRecord
                    ? `<div class="text-[10px] font-bold text-goldBrand">★ ${esc(st.specialRecord)}${Number.isFinite(st.bestScore) ? ` · ${st.bestScore}` : ''}</div>`
                    : (Number.isFinite(st.bestScore) ? `<div class="text-[10px] text-inkMuted dark:text-white/55">${isLowestWinsFilter ? 'Mín' : 'Máx'} ${st.bestScore}</div>` : '')
                ) : ''}
              </div>
            </div>
            <div class="mt-2 h-1.5 w-full rounded-full bg-black/8 dark:bg-white/10 overflow-hidden">
              <div class="h-full rounded-full transition-all duration-500" style="width:${st.winRate}%; background:${getPlayerColor(st.name)};"></div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
    </div>
  `;

  // Cerrar wrapper direccional de overview
  requestAnimationFrame(syncSegmentedControls);
  attachStatsHeroSwipe(container);

  // Montar instancias de Chart.js
  mountStatsCharts({
    sortedGamesData,
    chronologicalScored,
    recentPointsGamesData,
    recentPointsLegendPlayers,
    leaderboard,
    extraChartConfig,
    allowedKeys: pCtx.allowedKeys,
    vsNames: pCtx.mode === 'vs' ? [pCtx.playerA, pCtx.playerB] : null,
  });

}

function mountStatsCharts({ sortedGamesData, chronologicalScored, recentPointsGamesData = [], recentPointsLegendPlayers = [], leaderboard, extraChartConfig, allowedKeys = null, vsNames = null }) {
  if (typeof Chart === 'undefined') return;

  const isDark = document.documentElement.classList.contains('dark');
  const textColor = isDark ? 'rgba(242, 239, 233, 0.78)' : '#6A655C';
  const gridColor = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(20, 38, 32, 0.07)';
  const surfaceBg = isDark ? '#131C19' : '#FFFFFF';
  const tooltipBg = isDark ? '#0D1311' : '#142620';

  const commonTooltip = {
    backgroundColor: tooltipBg,
    titleColor: '#FFFFFF',
    bodyColor: '#F6F3EC',
    borderColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    padding: 10,
    cornerRadius: 12,
    titleFont: { family: 'Plus Jakarta Sans, sans-serif', weight: '700', size: 12 },
    bodyFont: { family: 'Inter, sans-serif', size: 12 },
  };

  // 1. Donut de juegos (anillo 100% circular sin tooltip superpuesto; detalle integrado en el centro)
  const donutCanvas = document.getElementById('chart-games-donut');
  if (donutCanvas && sortedGamesData.length > 0) {
    const isHours = uiState.statsDonutMode === 'hours';
    const donutValues = sortedGamesData.map((d) => (isHours ? d.hours : d.count));
    const activeSlices = donutValues.filter((v) => v > 0).length;
    const baseColors = sortedGamesData.map((d) => d.game.color);
    const centerValEl = document.getElementById('donut-center-val');
    const centerLblEl = document.getElementById('donut-center-lbl');
    const centerSubEl = document.getElementById('donut-center-sub');
    const defaultCenterVal = centerValEl ? centerValEl.textContent.trim() : '';
    const defaultCenterLbl = centerLblEl ? centerLblEl.textContent.trim() : '';
    const defaultCenterSub = centerSubEl ? centerSubEl.textContent.trim() : '';
    let selectedDonutIdx = -1;

    const applyDonutSelection = (idx, chartRef) => {
      selectedDonutIdx = (idx === selectedDonutIdx || idx < 0 || idx >= sortedGamesData.length) ? -1 : idx;
      document.querySelectorAll('#donut-legend-list [data-donut-idx]').forEach((row) => {
        row.classList.toggle('is-highlighted', Number(row.dataset.donutIdx) === selectedDonutIdx);
      });
      if (centerValEl && centerLblEl) {
        if (selectedDonutIdx >= 0) {
          const it = sortedGamesData[selectedDonutIdx];
          centerValEl.textContent = isHours ? `${it.hours}h` : `${it.pct}%`;
          centerLblEl.textContent = it.game.name;
          if (centerSubEl) {
            centerSubEl.textContent = isHours
              ? `${it.count} ${it.count === 1 ? 'partida' : 'partidas'} · ${it.pct}%`
              : `${it.count} ${it.count === 1 ? 'partida' : 'partidas'}`;
          }
        } else {
          centerValEl.textContent = defaultCenterVal;
          centerLblEl.textContent = defaultCenterLbl;
          if (centerSubEl) centerSubEl.textContent = defaultCenterSub;
        }
      }
      if (chartRef) {
        const ds = chartRef.data.datasets[0];
        ds.backgroundColor = selectedDonutIdx >= 0
          ? baseColors.map((col, i) => (i === selectedDonutIdx ? col : `${col}42`))
          : [...baseColors];
        ds.offset = selectedDonutIdx >= 0 && activeSlices > 1
          ? baseColors.map((_, i) => (i === selectedDonutIdx ? 5 : 0))
          : 0;
        chartRef.setActiveElements(selectedDonutIdx >= 0 ? [{ datasetIndex: 0, index: selectedDonutIdx }] : []);
        chartRef.update('none');
      }
    };

    const ch = new Chart(donutCanvas, {
      type: 'doughnut',
      data: {
        labels: sortedGamesData.map((d) => d.game.name),
        datasets: [{
          data: donutValues,
          backgroundColor: [...baseColors],
          borderColor: 'transparent',
          borderWidth: 0,
          hoverBorderWidth: 0,
          spacing: 0,
          offset: 0,
          hoverOffset: 0,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        aspectRatio: 1,
        layout: { padding: 8 },
        cutout: '70%',
        onClick: (evt, elems) => {
          if (elems && elems.length > 0) {
            applyDonutSelection(elems[0].index, ch);
          } else {
            applyDonutSelection(-1, ch);
          }
        },
        plugins: {
          legend: { display: false },
          tooltip: { enabled: false },
        },
      },
    });
    activeChartInstances.push(ch);

    const legendList = document.getElementById('donut-legend-list');
    if (legendList) {
      legendList.onclick = (ev) => {
        const btn = ev.target.closest('[data-donut-idx]');
        if (!btn) return;
        applyDonutSelection(Number(btn.dataset.donutIdx), ch);
      };
    }
  }

  // 2. Línea de evolución de puntuaciones (solo jugadores del filtro si aplica)
  const evoCanvas = document.getElementById('chart-score-evolution');
  if (evoCanvas && chronologicalScored.length >= 2) {
    const labels = chronologicalScored.map((m, idx) => {
      const shortDate = m.date && m.date.length >= 10 ? `${m.date.slice(8, 10)}/${m.date.slice(5, 7)}` : `#${idx + 1}`;
      return shortDate;
    });

    let playerNames;
    if (vsNames && vsNames.length === 2) {
      playerNames = vsNames;
    } else {
      playerNames = [...new Set(
        chronologicalScored.flatMap((m) =>
          (m.players || [])
            .map((p) => (p.name || '').trim())
            .filter((n) => n && (!allowedKeys || allowedKeys.has(normName(n))))
        )
      )].slice(0, 6);
    }

    const datasets = playerNames.map((pName) => {
      const col = getPlayerColor(pName);
      const pKey = normName(pName);
      return {
        label: pName,
        data: chronologicalScored.map((m) => {
          const found = (m.players || []).find((p) => normName(p.name) === pKey);
          return found && found.score !== null && found.score !== undefined && !isNaN(found.score)
            ? Number(found.score)
            : null;
        }),
        borderColor: col,
        backgroundColor: col + '22',
        borderWidth: 2.6,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: surfaceBg,
        pointBorderColor: col,
        pointBorderWidth: 2.2,
        tension: 0.32,
        spanGaps: true,
      };
    });

    const ch = new Chart(evoCanvas, {
      type: 'line',
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: textColor,
              usePointStyle: true,
              boxWidth: 8,
              padding: 14,
              font: { family: 'Inter, sans-serif', size: 11, weight: '600' },
            },
          },
          tooltip: {
            ...commonTooltip,
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y} pts`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: textColor, font: { size: 11, weight: '600' } },
          },
          y: {
            beginAtZero: false,
            grid: { color: gridColor },
            ticks: { color: textColor, font: { size: 11 } },
          },
        },
      },
    });
    activeChartInstances.push(ch);
  }

  // 2B. Mini gráficas de evolución (últimas 3 partidas de los últimos 3 juegos de puntos en vista global)
  if (Array.isArray(recentPointsGamesData) && recentPointsGamesData.length > 0) {
    recentPointsGamesData.forEach((gb, gIdx) => {
      const canvasEl = document.getElementById(`chart-recent-pts-${gIdx}`);
      if (!canvasEl) return;

      const matches = gb.lastThree || [];
      const labels = matches.map((m, idx) =>
        m.date && m.date.length >= 10 ? `${m.date.slice(8, 10)}/${m.date.slice(5, 7)}` : `#${idx + 1}`
      );

      // Jugadores que realmente puntuaron en estas partidas de este juego
      const gamePlayers = recentPointsLegendPlayers.filter((pName) => {
        const pk = normName(pName);
        return matches.some((m) =>
          (m.players || []).some((p) => normName(p.name) === pk && p.score !== null && p.score !== undefined && !isNaN(p.score))
        );
      });
      if (gamePlayers.length === 0) return;

      const isSingleMatch = matches.length === 1;

      if (isSingleMatch) {
        const m = matches[0];
        const scores = gamePlayers.map((pName) => {
          const found = (m.players || []).find((p) => normName(p.name) === normName(pName));
          return found && found.score !== null && found.score !== undefined && !isNaN(found.score) ? Number(found.score) : 0;
        });
        const ch = new Chart(canvasEl, {
          type: 'bar',
          data: {
            labels: gamePlayers,
            datasets: [{
              label: labels[0],
              data: scores,
              backgroundColor: gamePlayers.map((n) => getPlayerColor(n)),
              borderRadius: 8,
              maxBarThickness: 36,
            }],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                ...commonTooltip,
                callbacks: {
                  title: (items) => `${gb.game.name} · ${labels[0]}`,
                  label: (ctx) => ` ${ctx.label}: ${ctx.parsed.y} pts`,
                },
              },
            },
            scales: {
              x: {
                grid: { display: false },
                ticks: { color: textColor, font: { size: 10.5, weight: '700' } },
              },
              y: {
                beginAtZero: true,
                grid: { color: gridColor },
                ticks: { color: textColor, font: { size: 10 }, maxTicksLimit: 4 },
              },
            },
          },
        });
        activeChartInstances.push(ch);
      } else {
        const datasets = gamePlayers.map((pName) => {
          const col = getPlayerColor(pName);
          const pk = normName(pName);
          return {
            label: pName,
            data: matches.map((m) => {
              const found = (m.players || []).find((p) => normName(p.name) === pk);
              return found && found.score !== null && found.score !== undefined && !isNaN(found.score)
                ? Number(found.score)
                : null;
            }),
            borderColor: col,
            backgroundColor: col + '22',
            borderWidth: 2.5,
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBackgroundColor: surfaceBg,
            pointBorderColor: col,
            pointBorderWidth: 2.2,
            tension: 0.28,
            spanGaps: true,
          };
        });

        const ch = new Chart(canvasEl, {
          type: 'line',
          data: { labels, datasets },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
              legend: { display: false },
              tooltip: {
                ...commonTooltip,
                callbacks: {
                  title: (items) => `${gb.game.name} · ${items[0]?.label || ''}`,
                  label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y} pts`,
                },
              },
            },
            scales: {
              x: {
                grid: { display: false },
                ticks: { color: textColor, font: { size: 10.5, weight: '600' } },
              },
              y: {
                beginAtZero: false,
                grid: { color: gridColor },
                ticks: { color: textColor, font: { size: 10 }, maxTicksLimit: 4 },
              },
            },
          },
        });
        activeChartInstances.push(ch);
      }
    });
  }

  // 3. Barras horizontales apiladas: Victorias vs Otras partidas por jugador
  const plCanvas = document.getElementById('chart-players-bar');
  if (plCanvas && leaderboard.length > 0) {
    const topPl = leaderboard.slice(0, 8);
    const ch = new Chart(plCanvas, {
      type: 'bar',
      data: {
        labels: topPl.map((p) => p.name),
        datasets: [
          {
            label: 'Victorias',
            data: topPl.map((p) => p.wins),
            backgroundColor: topPl.map((p) => getPlayerColor(p.name)),
            borderRadius: 6,
            barThickness: 18,
          },
          {
            label: 'Otras partidas',
            data: topPl.map((p) => Math.max(0, (p.effectivePlays ?? p.plays) - p.wins)),
            backgroundColor: isDark ? 'rgba(255,255,255,0.16)' : '#E5DEC9',
            borderRadius: 6,
            barThickness: 18,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: textColor,
              usePointStyle: true,
              boxWidth: 8,
              padding: 12,
              font: { family: 'Inter, sans-serif', size: 11, weight: '600' },
            },
          },
          tooltip: {
            ...commonTooltip,
            callbacks: {
              afterBody: (items) => {
                const idx = items[0]?.dataIndex;
                if (idx === undefined) return '';
                const st = topPl[idx];
                return `Tasa de victoria: ${st.winRate}% (${st.wins}/${st.effectivePlays ?? st.plays})`;
              },
            },
          },
        },
        scales: {
          x: {
            stacked: true,
            beginAtZero: true,
            grid: { color: gridColor },
            ticks: { color: textColor, precision: 0, font: { size: 11 } },
          },
          y: {
            stacked: true,
            grid: { display: false },
            ticks: { color: textColor, font: { size: 12, weight: '700' } },
          },
        },
      },
    });
    activeChartInstances.push(ch);
  }

  // 4. Gráfica extra por juego (Splendor Duel / LOTR Duel / Terraforming Mars)
  const extraCanvas = document.getElementById('chart-game-extra');
  if (extraCanvas && extraChartConfig) {
    if (extraChartConfig.type === 'win_modes' || extraChartConfig.type === 'splendor' || extraChartConfig.type === 'lotr_duel') {
      const activeExtraSlices = extraChartConfig.values.filter((v) => v > 0).length;
      const ch = new Chart(extraCanvas, {
        type: 'doughnut',
        data: {
          labels: extraChartConfig.labels,
          datasets: [{
            data: extraChartConfig.values,
            backgroundColor: extraChartConfig.colors,
            borderColor: 'transparent',
            borderWidth: 0,
            hoverBorderWidth: 0,
            spacing: 0,
            hoverOffset: activeExtraSlices > 1 ? 4 : 0,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '58%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: { color: textColor, usePointStyle: true, padding: 14, font: { size: 11, weight: '600' } },
            },
            tooltip: commonTooltip,
          },
        },
      });
      activeChartInstances.push(ch);
    } else if (extraChartConfig.type === 'tfm') {
      const ch = new Chart(extraCanvas, {
        type: 'bar',
        data: {
          labels: extraChartConfig.labels,
          datasets: [
            { label: 'Victorias', data: extraChartConfig.wins, backgroundColor: '#C84B31', borderRadius: 6, barThickness: 16 },
            { label: 'Otras', data: extraChartConfig.losses, backgroundColor: isDark ? 'rgba(255,255,255,0.16)' : '#E5DEC9', borderRadius: 6, barThickness: 16 },
          ],
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'bottom', labels: { color: textColor, usePointStyle: true, font: { size: 11, weight: '600' } } },
            tooltip: commonTooltip,
          },
          scales: {
            x: { stacked: true, beginAtZero: true, grid: { color: gridColor }, ticks: { color: textColor, precision: 0 } },
            y: { stacked: true, grid: { display: false }, ticks: { color: textColor, font: { size: 11, weight: '700' } } },
          },
        },
      });
      activeChartInstances.push(ch);
    }
  }
}

