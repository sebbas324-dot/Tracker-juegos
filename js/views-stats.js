// Ludoteca v5.0 — Módulo Lazy: Pestaña Stats, Ranking, Insignias y Gráficas
const PLAYER_CHART_PALETTE = [
  '#2B7A58', '#D9911E', '#2563EB', '#D04E36', '#7C3AED',
  '#0D9488', '#E11D48', '#0284C7', '#CA8A04', '#475569'
];


function computeFrequentVsRivalries(allPlayers) {
  const pairs = {};
  (getStatsBaseMatches() || []).forEach((m) => {
    const isCoop = getMatchScoringType(m) === 'coop';
    const raw = (m.players || [])
      .map((p) => ({ name: String(p.name || '').trim(), key: normName(p.name) }))
      .filter((p) => p.key);
    const unique = [];
    const seen = new Set();
    raw.forEach((p) => { if (!seen.has(p.key)) { seen.add(p.key); unique.push(p); } });
    for (let i = 0; i < unique.length; i++) {
      for (let j = i + 1; j < unique.length; j++) {
        const a = unique[i].key < unique[j].key ? unique[i] : unique[j];
        const b = unique[i].key < unique[j].key ? unique[j] : unique[i];
        const pid = `${a.key}||${b.key}`;
        if (!pairs[pid]) {
          pairs[pid] = {
            keyA: a.key, nameA: a.name,
            keyB: b.key, nameB: b.name,
            shared: 0, compDuels: 0, winsA: 0, winsB: 0, ties: 0,
          };
        }
        const bk = pairs[pid];
        bk.shared += 1;
        if (!isCoop) {
          const res = evaluateHeadToHeadMatch(m, a.key, b.key);
          if (res && res.kind === 'duel' && (res.outcome === 'A' || res.outcome === 'B' || res.outcome === 'tie')) {
            bk.compDuels += 1;
            if (res.outcome === 'A') bk.winsA += 1;
            else if (res.outcome === 'B') bk.winsB += 1;
            else bk.ties += 1;
          }
        }
      }
    }
  });
  return Object.values(pairs).sort((a, b) => (b.shared - a.shared) || (b.compDuels - a.compDuels));
}

function getSharedPairStats(keyA, keyB) {
  const kA = normName(keyA);
  const kB = normName(keyB);
  if (!kA || !kB || kA === kB) return { shared: 0, compDuels: 0, winsA: 0, winsB: 0, ties: 0 };
  let shared = 0, compDuels = 0, winsA = 0, winsB = 0, ties = 0;
  (getStatsBaseMatches() || []).forEach((m) => {
    const keys = new Set((m.players || []).map((p) => normName(p.name)));
    if (!keys.has(kA) || !keys.has(kB)) return;
    shared += 1;
    if (getMatchScoringType(m) !== 'coop') {
      const res = evaluateHeadToHeadMatch(m, kA, kB);
      if (res && res.kind === 'duel' && (res.outcome === 'A' || res.outcome === 'B' || res.outcome === 'tie')) {
        compDuels += 1;
        if (res.outcome === 'A') winsA += 1;
        else if (res.outcome === 'B') winsB += 1;
        else ties += 1;
      }
    }
  });
  return { shared, compDuels, winsA, winsB, ties };
}

function openStatsPlayerFilterModal() {
  const allPlayers = getStatsPlayersWithCounts();
  if (allPlayers.length < 2) {
    showToast('Necesitas al menos 2 jugadores registrados para comparar Cara a Cara', 'neutral');
    return;
  }

  const rivalries = computeFrequentVsRivalries(allPlayers);
  const topRivalry = rivalries[0] || null;

  let tempA = uiState.statsPlayerMode === 'vs' && uiState.statsPlayerA
    ? uiState.statsPlayerA
    : (uiState.statsPlayerMode === 'single' && uiState.statsPlayerA
        ? uiState.statsPlayerA
        : (topRivalry?.nameA || allPlayers[0].name));
  let tempB = uiState.statsPlayerMode === 'vs' && uiState.statsPlayerB
    ? uiState.statsPlayerB
    : (topRivalry && normName(topRivalry.nameA) === normName(tempA)
        ? topRivalry.nameB
        : (topRivalry && normName(topRivalry.nameB) === normName(tempA)
            ? topRivalry.nameA
            : (allPlayers.find((p) => p.key !== normName(tempA))?.name || allPlayers[1].name)));

  if (normName(tempA) === normName(tempB)) {
    const alt = allPlayers.find((p) => p.key !== normName(tempA));
    if (alt) tempB = alt.name;
  }

  let activeSlot = 'B'; // Slot activo al tocar jugadores en la parrilla

  const applyVsSelection = (nameA, nameB) => {
    uiState.statsPlayerMode = 'vs';
    uiState.statsPlayerA = nameA;
    uiState.statsPlayerB = nameB;
    uiState.vsHeroSlide = 0;
    uiState.vsHeroDir = '';
    uiState.vsWaveFocusId = '';
    uiState.vsRadarAxis = '';
    uiState.trophyHallSlide = 0;
    uiState.trophyHallDir = '';
    uiState.badgesVsFilter = 'all';
    uiState.vsMedalGroupKey = '';
    uiState.statsDonutSelectedIdx = -1;
    uiState.statsDonutExpanded = false;
    uiState.ptsCardGameIdx = 0;
    uiState.ptsCardDir = '';
    uiState.ptsFocusPlayerKey = '';
    uiState.ptsSelectedMatchIdx = -1;
    uiState.ptsAnchorMatchIdx = -1;
    uiState.singleEvoFocusPlayerKey = '';
    uiState.singleEvoSelectedMatchIdx = -1;
    uiState.singleEvoAnchorMatchIdx = -1;
    uiState.heatmapDetailExpanded = false;
    closeModal();
    try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) {}
    renderStatsTab();
  };

  const renderModalContent = () => {
    const pairStats = getSharedPairStats(tempA, tempB);
    const colA = getPlayerColor(tempA);
    const colB = getPlayerColor(tempB);
    const litA = getPlayerColorOnDark(tempA);
    const litB = getPlayerColorOnDark(tempB);
    const anchorKey = activeSlot === 'A' ? normName(tempB) : normName(tempA);

    // Precalcula partidas compartidas con el jugador anclado del slot contrario
    const sharedWithAnchor = {};
    allPlayers.forEach((p) => {
      if (p.key === anchorKey) return;
      sharedWithAnchor[p.key] = getSharedPairStats(anchorKey, p.key).shared;
    });

    const arenaBg = `radial-gradient(ellipse 62% 72% at 14% 28%, ${colA}44 0%, transparent 66%), radial-gradient(ellipse 62% 72% at 86% 28%, ${colB}44 0%, transparent 66%), linear-gradient(156deg, #070A0D 0%, #0E1916 52%, #0B0F14 100%)`;

    const quickRivalriesHtml = rivalries.length > 0 ? `
      <div class="space-y-2">
        <div class="flex items-center justify-between px-0.5">
          <span class="text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Duelos frecuentes · 1 toque</span>
          <span class="text-[10px] font-semibold text-inkMuted dark:text-white/45">${rivalries.length} ${rivalries.length === 1 ? 'pareja' : 'parejas'}</span>
        </div>
        <div class="space-y-1.5">
          ${rivalries.slice(0, 3).map((rv) => {
            const isCurrentActive = uiState.statsPlayerMode === 'vs'
              && ((normName(uiState.statsPlayerA) === rv.keyA && normName(uiState.statsPlayerB) === rv.keyB)
                || (normName(uiState.statsPlayerA) === rv.keyB && normName(uiState.statsPlayerB) === rv.keyA));
            return `
              <button type="button" data-pf="quick-rivalry" data-a="${esc(rv.nameA)}" data-b="${esc(rv.nameB)}"
                class="vs-rivalry-card btn-tap ${isCurrentActive ? 'is-active' : ''}">
                <span class="flex items-center gap-2 min-w-0">
                  <span class="avatar-stack">
                    ${renderPlayerAvatarHtml(rv.nameA, 'w-7 h-7 text-[9.5px] ring-2 ring-white dark:ring-[#1A2622]')}
                    ${renderPlayerAvatarHtml(rv.nameB, 'w-7 h-7 text-[9.5px] ring-2 ring-white dark:ring-[#1A2622]')}
                  </span>
                  <span class="min-w-0 text-left">
                    <span class="block text-xs font-extrabold text-ink dark:text-white truncate">${esc(rv.nameA)} <span class="text-goldBrand mx-0.5">vs</span> ${esc(rv.nameB)}</span>
                    <span class="block text-[10px] font-semibold text-inkMuted dark:text-white/55 tabular-nums">${rv.shared} ${rv.shared === 1 ? 'partida juntos' : 'partidas juntos'}</span>
                  </span>
                </span>
                <span class="flex items-center gap-1.5 shrink-0">
                  ${rv.compDuels > 0 ? `<span class="px-2 py-0.5 rounded-lg bg-black/[0.06] dark:bg-white/10 text-[11px] font-extrabold text-ink dark:text-white tabular-nums">${rv.winsA}–${rv.winsB}</span>` : ''}
                  <span class="text-xs font-extrabold text-emeraldBrand dark:text-emerald-400">→</span>
                </span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    ` : '';

    const bodyHtml = `
      <div class="space-y-4">
        ${quickRivalriesHtml}

        <!-- Arena visual de emparejamiento -->
        <div class="vs-arena-picker cover-sheen rounded-[22px] p-3.5 text-white" style="background:${arenaBg};">
          <div class="text-center text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-amber-200/90 mb-2.5 relative z-10">
            Montar duelo personalizado
          </div>

          <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2 relative z-10">
            <button type="button" data-pf="focus-slot" data-slot="A"
              class="vs-arena-slot btn-tap ${activeSlot === 'A' ? 'is-selected' : ''}" style="--slot-col:${litA};">
              ${renderPlayerAvatarHtml(tempA, 'w-10 h-10 text-xs ring-2 ring-white/30')}
              <span class="text-xs font-extrabold text-white truncate max-w-full mt-1.5">${esc(tempA)}</span>
              <span class="text-[9.5px] font-bold uppercase tracking-wider mt-0.5" style="color:${litA};">${activeSlot === 'A' ? 'Eligiendo…' : 'Jugador 1'}</span>
            </button>

            <button type="button" data-pf="swap" title="Intercambiar lados" aria-label="Intercambiar jugadores"
              class="btn-tap w-9 h-9 rounded-full bg-white/12 hover:bg-white/22 border border-white/18 flex items-center justify-center text-white font-extrabold text-sm shadow-sm">
              ⇄
            </button>

            <button type="button" data-pf="focus-slot" data-slot="B"
              class="vs-arena-slot btn-tap ${activeSlot === 'B' ? 'is-selected' : ''}" style="--slot-col:${litB};">
              ${renderPlayerAvatarHtml(tempB, 'w-10 h-10 text-xs ring-2 ring-white/30')}
              <span class="text-xs font-extrabold text-white truncate max-w-full mt-1.5">${esc(tempB)}</span>
              <span class="text-[9.5px] font-bold uppercase tracking-wider mt-0.5" style="color:${litB};">${activeSlot === 'B' ? 'Eligiendo…' : 'Jugador 2'}</span>
            </button>
          </div>

          <!-- Lectura en vivo del historial entre ambos -->
          <div class="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-center gap-2 text-[11px] font-bold tabular-nums relative z-10">
            ${pairStats.shared > 0 ? `
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <span class="text-white/90">${pairStats.shared} ${pairStats.shared === 1 ? 'partida juntos' : 'partidas juntos'}</span>
              ${pairStats.compDuels > 0 ? `<span class="px-2 py-0.5 rounded-md bg-white/12 text-amber-200 font-extrabold">${pairStats.winsA} – ${pairStats.winsB}</span>` : ''}
            ` : `
              <span class="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
              <span class="text-amber-200/85">Aún no han jugado juntos</span>
            `}
          </div>
        </div>

        <!-- Parrilla inteligente con contador de partidas compartidas -->
        <div class="space-y-2">
          <div class="flex items-center justify-between px-0.5">
            <span class="text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">
              Elige ${activeSlot === 'A' ? 'Jugador 1' : 'Jugador 2'}
            </span>
            <span class="text-[10px] font-semibold text-inkMuted dark:text-white/50">
              vs ${esc(activeSlot === 'A' ? tempB : tempA)}
            </span>
          </div>
          <div class="grid grid-cols-2 gap-2">
            ${allPlayers.map((p) => {
              const isCurrent = normName(activeSlot === 'A' ? tempA : tempB) === p.key;
              const isOpposite = p.key === anchorKey;
              const sharedN = sharedWithAnchor[p.key] ?? 0;
              return `
                <button type="button" data-pf="assign-slot" data-name="${esc(p.name)}"
                  class="btn-tap p-2.5 rounded-2xl border text-left flex items-center gap-2.5 transition-all ${
                    isCurrent
                      ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent shadow-sm'
                      : isOpposite
                        ? 'bg-canvas/70 dark:bg-surfaceDark text-ink dark:text-white/85 border-dashed border-black/15 dark:border-white/20'
                        : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-black/[0.08] dark:border-white/12'
                  } ${!isCurrent && !isOpposite && sharedN === 0 ? 'opacity-70' : ''}">
                  ${renderPlayerAvatarHtml(p.name, 'w-8 h-8 text-[10.5px] ring-1 ring-white/25')}
                  <div class="min-w-0 flex-1">
                    <div class="text-xs font-extrabold truncate">${esc(p.name)}</div>
                    <div class="text-[10px] mt-0.5 tabular-nums truncate ${isCurrent ? 'text-white/80' : 'text-inkMuted dark:text-white/55'}">
                      ${isOpposite ? 'Intercambiar ⇄' : (sharedN > 0 ? `${sharedN} ${sharedN === 1 ? 'vez juntos' : 'veces juntos'}` : '0 juntos')}
                    </div>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    const actions = [];
    if (uiState.statsPlayerMode === 'vs') {
      actions.push({
        label: 'Salir de VS',
        onClick: () => {
          uiState.statsPlayerMode = 'all';
          uiState.statsPlayerA = '';
          uiState.statsPlayerB = '';
          uiState.vsHeroSlide = 0;
          uiState.vsWaveFocusId = '';
          uiState.statsDonutSelectedIdx = -1;
          renderStatsTab();
        },
      });
    } else {
      actions.push({ label: 'Cancelar' });
    }
    actions.push({
      label: pairStats.shared > 0 ? `Ver Cara a Cara (${pairStats.shared}p)` : 'Ver Cara a Cara',
      className: 'btn-tap px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
      keepOpen: true,
      onClick: () => {
        if (normName(tempA) === normName(tempB)) {
          showToast('Elige dos jugadores distintos', 'danger');
          return;
        }
        applyVsSelection(tempA, tempB);
      },
    });

    openModal({
      title: 'Cara a Cara (VS)',
      subtitle: 'Elige una rivalidad frecuente o empareja dos jugadores',
      bodyHtml,
      actions,
    });

    const bodyEl = document.getElementById('modal-body');
    bodyEl.onclick = (e) => {
      const el = e.target.closest('[data-pf]');
      if (!el) return;
      const act = el.dataset.pf;
      if (act === 'quick-rivalry') {
        applyVsSelection(el.dataset.a, el.dataset.b);
      } else if (act === 'focus-slot') {
        activeSlot = el.dataset.slot === 'A' ? 'A' : 'B';
        renderModalContent();
      } else if (act === 'swap') {
        const tmp = tempA;
        tempA = tempB;
        tempB = tmp;
        try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
        renderModalContent();
      } else if (act === 'assign-slot') {
        const picked = el.dataset.name;
        if (activeSlot === 'A') {
          if (normName(picked) === normName(tempB)) tempB = tempA;
          tempA = picked;
          activeSlot = 'B';
        } else {
          if (normName(picked) === normName(tempA)) tempA = tempB;
          tempB = picked;
        }
        try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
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
  const sameYear = y === new Date().getFullYear();
  const raw = dt.toLocaleDateString('es-ES', sameYear
    ? { weekday: 'long', day: 'numeric', month: 'short' }
    : { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function buildSelectedDayDetailHtml(iso, subset) {
  if (!iso) {
    return `
      <div class="cal-detail-empty">
        <span class="text-xs font-medium text-inkMuted dark:text-white/55">Toca cualquier día con color para ver sus partidas</span>
      </div>
    `;
  }
  const dayMatches = (subset || []).filter((m) => String(m.date || '').slice(0, 10) === iso);
  const dateLabel = formatFullWeekdayDate(iso);
  const todayStr = todayISO();
  const isTodayIso = iso === todayStr;
  const canQuickLog = iso <= todayStr;
  const todayBadge = isTodayIso
    ? `<span class="px-1.5 py-0.5 rounded-md bg-emeraldBrand/15 text-emeraldBrand dark:text-emerald-300 text-[9px] font-extrabold uppercase tracking-wider shrink-0">Hoy</span>`
    : '';

  if (dayMatches.length === 0) {
    return `
      <div class="cal-detail-empty flex items-center justify-between gap-2.5">
        <div class="min-w-0">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="font-display text-xs font-extrabold text-ink dark:text-white truncate">${esc(dateLabel)}</span>
            ${todayBadge}
          </div>
          <div class="text-[11px] font-medium text-inkMuted dark:text-white/50 mt-0.5">Sin partidas registradas</div>
        </div>
        ${canQuickLog ? `
          <button type="button" data-action="quick-log-date" data-iso="${esc(iso)}"
            class="btn-tap shrink-0 px-3 py-1.5 rounded-xl bg-emeraldBrand/12 hover:bg-emeraldBrand/18 text-emeraldBrand dark:text-emerald-300 text-[11px] font-extrabold">
            + Registrar
          </button>
        ` : ''}
      </div>
    `;
  }

  const totalMins = dayMatches.reduce((s, m) => s + (Number(m.duration) || 0), 0);
  const durLabel = formatSessionDuration(totalMins);
  const isMarathon = dayMatches.length >= 4;
  const isExpanded = Boolean(uiState.heatmapDetailExpanded);
  const maxShown = 4;
  const visibleMatches = isExpanded ? dayMatches : dayMatches.slice(0, maxShown);
  const hiddenCount = Math.max(0, dayMatches.length - visibleMatches.length);

  return `
    <div class="cal-detail-box space-y-2.5 anim-in">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-1.5 min-w-0">
          <span class="font-display text-xs sm:text-sm font-extrabold text-ink dark:text-white truncate">${esc(dateLabel)}</span>
          ${todayBadge}
          ${isMarathon ? `<span class="cal-marathon-pill shrink-0">${flameIconSvg('w-2.5 h-2.5')}<span>Maratón</span></span>` : ''}
        </div>
        <span class="px-2 py-0.5 rounded-lg text-[10.5px] font-extrabold tabular-nums shrink-0 ${
          isMarathon
            ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
            : 'bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300'
        }">
          ${dayMatches.length}p${durLabel ? ` · ${durLabel}` : ''}
        </span>
      </div>

      <div class="space-y-1.5">
        ${visibleMatches.map((m) => {
          const g = getGameById(m.gameId);
          const isCoop = getMatchScoringType(m) === 'coop';
          const winners = (m.players || []).filter((p) => p.winner && p.name);
          const isMermaids = isFourMermaidsMatch(m);

          let outcomeHtml = '';
          if (isCoop) {
            const ok = Boolean(m.meta?.coopWon);
            outcomeHtml = `<span class="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold shrink-0 ${
              ok ? 'bg-emeraldBrand/14 text-emeraldBrand dark:text-emerald-300' : 'bg-coralBrand/14 text-coralBrand'
            }">${ok ? '✓ Coop' : '✕ Coop'}</span>`;
          } else if (winners.length === 1) {
            outcomeHtml = `
              <span class="inline-flex items-center gap-1.5 min-w-0">
                ${renderPlayerAvatarHtml(winners[0].name, 'w-5 h-5 text-[8.5px] ring-1 ring-white/25')}
                <span class="text-[11px] font-extrabold text-ink dark:text-white/90 truncate max-w-[78px]">${esc(winners[0].name)}</span>
              </span>
            `;
          } else if (winners.length > 1) {
            outcomeHtml = `
              <span class="inline-flex items-center gap-1 shrink-0">
                <span class="avatar-stack is-badge">
                  ${winners.slice(0, 2).map((w) => renderPlayerAvatarHtml(w.name, 'w-5 h-5 text-[8px] ring-1 ring-white dark:ring-[#111A17]')).join('')}
                </span>
                <span class="text-[10px] font-bold text-inkMuted dark:text-white/60">Empate</span>
              </span>
            `;
          } else if (m.winnerLabel) {
            outcomeHtml = `<span class="text-[11px] font-bold text-ink dark:text-white/85 truncate max-w-[92px]">${esc(m.winnerLabel)}</span>`;
          }

          const scorePill = isMermaids
            ? `<span class="px-1.5 py-0.5 rounded-md bg-blue-500/15 text-blue-800 dark:text-blue-300 text-[10px] font-extrabold shrink-0">4 Sirenas</span>`
            : (m.topScore !== null && m.topScore !== undefined
                ? `<span class="px-1.5 py-0.5 rounded-md bg-amber-500/14 text-amber-800 dark:text-amber-300 text-[10px] font-extrabold tabular-nums shrink-0">${m.topScore} pts</span>`
                : '');

          return `
            <div class="cal-match-row">
              <div class="flex items-center gap-2.5 min-w-0 flex-1">
                <span class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                  style="background:${g.color}1C; color:${g.color}; box-shadow: inset 0 0 0 1px ${g.color}2A;">
                  ${gameIconSvg(g.icon, 'w-4 h-4')}
                </span>
                <div class="min-w-0">
                  <div class="font-display text-xs font-extrabold text-ink dark:text-white truncate leading-tight">${esc(getCompactGameNameById(m.gameId, m.gameName))}</div>
                  <div class="text-[10px] font-semibold text-inkMuted dark:text-white/50 tabular-nums mt-0.5 truncate">
                    ${(m.players || []).length} jug.${m.duration ? ` · ${m.duration} min` : ''}${m.meta?.veladaName ? ` · ${esc(m.meta.veladaName)}` : ''}
                  </div>
                </div>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                ${outcomeHtml}
                ${scorePill}
              </div>
            </div>
          `;
        }).join('')}
      </div>

      ${dayMatches.length > maxShown ? `
        <button type="button" data-action="toggle-heatmap-detail-expand"
          class="btn-tap w-full py-1.5 px-3 rounded-xl bg-white dark:bg-surfaceDark border border-black/[0.06] dark:border-white/10 text-[11px] font-extrabold text-inkMuted dark:text-white/75 hover:text-ink dark:hover:text-white tabular-nums">
          ${isExpanded ? 'Mostrar menos' : `Ver ${hiddenCount} ${hiddenCount === 1 ? 'partida más' : 'partidas más'} (${dayMatches.length} en total)`}
        </button>
      ` : ''}
    </div>
  `;
}

function buildMonthlyCalendarGrid(subset, monthKey) {
  const byDay = {};
  (subset || []).forEach((m) => {
    const iso = String(m.date || '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return;
    if (!byDay[iso]) byDay[iso] = [];
    byDay[iso].push(m);
  });

  const now = new Date();
  const curMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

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
  let monthMins = 0;
  let latestActiveIso = '';
  const todayStr = todayISO();

  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${yearNum}-${pad2(monthNum)}-${pad2(d)}`;
    const list = byDay[iso] || [];
    const count = list.length;
    const gameColors = [];
    if (count > 0) {
      monthPlays += count;
      monthActiveDays += 1;
      latestActiveIso = iso;
      list.forEach((m) => {
        monthMins += Number(m.duration) || 0;
        const c = getGameById(m.gameId).color;
        if (c && gameColors.length < 3) gameColors.push(c);
      });
    }
    const dow = (startOffset + d - 1) % 7; // 5=Sáb, 6=Dom
    cells.push({
      empty: false,
      day: d,
      iso,
      count,
      gameColors,
      isWeekend: dow >= 5,
      isToday: iso === todayStr,
      isFuture: iso > todayStr,
    });
  }

  return {
    activeMonth, monthTitle, prevKey, nextKey, canGoNext: activeMonth < curMonthKey,
    cells, monthPlays, monthActiveDays, monthMins, latestActiveIso, byDay,
  };
}

let latestHeatmapNavCtx = null;

function buildHeatmapCardInnerHtml(subset) {
  const hm = computeActivityHeatmap(subset, '12m');
  const todayStr = todayISO();
  const todayMonthKey = todayStr.slice(0, 7);
  const mc = buildMonthlyCalendarGrid(subset, uiState.heatmapMonthKey);
  uiState.heatmapMonthKey = mc.activeMonth;
  latestHeatmapNavCtx = { prevKey: mc.prevKey, nextKey: mc.nextKey, canGoNext: mc.canGoNext, activeMonth: mc.activeMonth };

  // Selección inteligente: si el usuario tocó un día de este mes, lo conserva;
  // si no, abre hoy (si jugó hoy) o directamente el último día con partidas del mes
  const selBelongsToMonth = uiState.heatmapSelectedDate && uiState.heatmapSelectedDate.startsWith(mc.activeMonth);
  const todayHasPlays = Boolean((mc.byDay[todayStr] || []).length > 0);
  const selDate = selBelongsToMonth
    ? uiState.heatmapSelectedDate
    : (mc.activeMonth === todayMonthKey
        ? (todayHasPlays ? todayStr : (mc.latestActiveIso || todayStr))
        : (mc.latestActiveIso || ''));

  const showBackToToday = mc.activeMonth !== todayMonthKey;
  const gridAnimCls = uiState.heatmapMonthDir === 'right'
    ? 'tab-slide-right'
    : uiState.heatmapMonthDir === 'left'
      ? 'tab-slide-left'
      : '';
  uiState.heatmapMonthDir = '';

  const monthHrsStr = mc.monthMins >= 60
    ? `${(mc.monthMins / 60).toFixed(1)}h`
    : (mc.monthMins > 0 ? `${mc.monthMins}m` : '');

  const getCellClasses = (c, isSelected) => {
    const out = ['cal-day-cell', 'btn-tap'];
    if (c.count === 0) {
      out.push('is-empty');
      if (c.isToday) out.push('is-today');
      if (c.isFuture) out.push('is-future');
      else if (c.isWeekend) out.push('is-weekend');
    } else {
      out.push('is-active');
      if (c.count === 1) out.push('is-lvl-1');
      else if (c.count === 2) out.push('is-lvl-2');
      else if (c.count === 3) out.push('is-lvl-3');
      else out.push('is-lvl-4');
      if (c.isToday) out.push('is-today-active');
    }
    if (isSelected) out.push('is-selected');
    return out.join(' ');
  };

  return `
    <!-- Cabecera editorial con píldora de racha -->
    <div class="flex items-center justify-between gap-2">
      <div class="min-w-0">
        <h3 class="font-display text-sm font-extrabold text-ink dark:text-white leading-tight">Calendario de Actividad</h3>
        <p class="text-[11px] text-inkMuted dark:text-white/55 tabular-nums mt-0.5">
          ${hm.totalInRange} ${hm.totalInRange === 1 ? 'partida' : 'partidas'} · ${hm.activeDays} ${hm.activeDays === 1 ? 'día activo' : 'días activos'}
        </p>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        ${hm.maxWeekStreak >= 2 ? `
          <span class="streak-pill ${hm.maxWeekStreak >= 4 ? 'is-hot' : ''}" title="Mejor racha semanal jugando">
            ${flameIconSvg('w-3 h-3')}
            <span>${hm.maxWeekStreak} sem.</span>
          </span>
        ` : ''}
        ${showBackToToday ? `
          <button type="button" data-action="reset-heatmap-today"
            class="btn-tap px-2.5 py-1 rounded-full bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 text-[10.5px] font-extrabold">
            Hoy
          </button>
        ` : ''}
      </div>
    </div>

    <!-- Selector mensual en cápsula limpia -->
    <div class="cal-month-dock">
      <button type="button" data-action="step-heatmap-month" data-val="${mc.prevKey}"
        class="cal-nav-btn btn-tap" aria-label="Mes anterior">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
      </button>
      <div class="text-center min-w-0 flex-1">
        <div class="font-display text-[13.5px] font-extrabold text-ink dark:text-white leading-tight truncate">${esc(mc.monthTitle)}</div>
        <div class="text-[10.5px] font-semibold text-inkMuted dark:text-white/55 tabular-nums mt-0.5">
          ${mc.monthPlays > 0
            ? `${mc.monthPlays} ${mc.monthPlays === 1 ? 'partida' : 'partidas'} · ${mc.monthActiveDays} ${mc.monthActiveDays === 1 ? 'día' : 'días'}${monthHrsStr ? ` · ${monthHrsStr}` : ''}`
            : 'Sin partidas este mes'}
        </div>
      </div>
      <button type="button" data-action="step-heatmap-month" data-val="${mc.nextKey}" ${!mc.canGoNext ? 'disabled' : ''}
        class="cal-nav-btn btn-tap disabled:opacity-35" aria-label="Mes siguiente">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
      </button>
    </div>

    <!-- Cuadrícula deslizable sin bordes en días vacíos -->
    <div data-heatmap-swipe class="space-y-1.5 select-none">
      <div class="grid grid-cols-7 gap-1.5 text-center text-[10px] font-extrabold uppercase tracking-wider">
        <span class="text-inkMuted/70 dark:text-white/40">L</span>
        <span class="text-inkMuted/70 dark:text-white/40">M</span>
        <span class="text-inkMuted/70 dark:text-white/40">X</span>
        <span class="text-inkMuted/70 dark:text-white/40">J</span>
        <span class="text-inkMuted/70 dark:text-white/40">V</span>
        <span class="text-amber-700/75 dark:text-amber-300/65">S</span>
        <span class="text-amber-700/75 dark:text-amber-300/65">D</span>
      </div>

      <div class="grid grid-cols-7 gap-1.5 ${gridAnimCls}">
        ${mc.cells.map((c) => {
          if (c.empty) return '<div class="h-11"></div>';
          const isSel = c.iso === selDate;
          let footHtml = '';
          if (c.count >= 4) {
            footHtml = `<span class="cal-day-mult">×${c.count}</span>`;
          } else if (c.count > 0) {
            footHtml = `
              <span class="cal-day-dots">
                ${c.gameColors.map((col) => `<span class="cal-day-dot" style="background:${col};"></span>`).join('')}
              </span>
            `;
          } else if (c.isToday) {
            footHtml = `<span class="cal-today-dot"></span>`;
          }
          return `
            <button type="button" data-action="select-heatmap-day" data-iso="${c.iso}"
              class="${getCellClasses(c, isSel)}" aria-label="${c.day} (${c.count} partidas)">
              <span class="cal-day-num">${c.day}</span>
              ${footHtml}
            </button>
          `;
        }).join('')}
      </div>
    </div>

    <!-- Detalle enriquecido del día seleccionado -->
    <div id="stats-heatmap-detail">
      ${buildSelectedDayDetailHtml(selDate, subset)}
    </div>

    <!-- Pie minimalista con leyenda de intensidad -->
    <div class="flex items-center justify-between gap-2 pt-0.5 text-[10px] text-inkMuted/80 dark:text-white/45">
      <span>Desliza para cambiar mes</span>
      <div class="flex items-center gap-1">
        <span>1</span>
        <span class="cal-legend-gem is-lvl-1"></span>
        <span class="cal-legend-gem is-lvl-2"></span>
        <span class="cal-legend-gem is-lvl-3"></span>
        <span class="cal-legend-gem is-lvl-4"></span>
        <span>4+</span>
      </div>
    </div>
  `;
}

function attachHeatmapSwipe() {
  const card = document.getElementById('stats-heatmap-card');
  const stage = card?.querySelector('[data-heatmap-swipe]');
  if (!stage || !latestHeatmapNavCtx) return;

  let startX = 0, startY = 0, dx = 0, axis = '', active = false;
  stage.addEventListener('touchstart', (e) => {
    if (!e.touches || e.touches.length !== 1) return;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    dx = 0; axis = ''; active = true;
  }, { passive: true });

  stage.addEventListener('touchmove', (e) => {
    if (!active || !e.touches || e.touches.length !== 1) return;
    const mx = e.touches[0].clientX - startX;
    const my = e.touches[0].clientY - startY;
    if (!axis) {
      if (Math.abs(mx) < 12 && Math.abs(my) < 12) return;
      if (Math.abs(mx) > Math.abs(my) * 1.2) axis = 'x';
      else { axis = 'y'; active = false; return; }
    }
    if (axis === 'x') {
      if (e.cancelable) e.preventDefault();
      dx = mx;
    }
  }, { passive: false });

  const endSwipe = () => {
    if (!active) return;
    active = false;
    if (axis === 'x' && Math.abs(dx) >= 48 && latestHeatmapNavCtx) {
      if (dx > 0) {
        // Deslizar a la derecha -> mes anterior
        uiState.heatmapMonthDir = 'left';
        uiState.heatmapMonthKey = latestHeatmapNavCtx.prevKey;
        uiState.heatmapSelectedDate = '';
        uiState.heatmapDetailExpanded = false;
        try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
        updateStatsHeatmapPartial();
      } else if (dx < 0 && latestHeatmapNavCtx.canGoNext) {
        // Deslizar a la izquierda -> mes siguiente
        uiState.heatmapMonthDir = 'right';
        uiState.heatmapMonthKey = latestHeatmapNavCtx.nextKey;
        uiState.heatmapSelectedDate = '';
        uiState.heatmapDetailExpanded = false;
        try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
        updateStatsHeatmapPartial();
      }
    }
  };
  stage.addEventListener('touchend', endSwipe, { passive: true });
  stage.addEventListener('touchcancel', endSwipe, { passive: true });
}

function updateStatsHeatmapPartial() {
  const card = document.getElementById('stats-heatmap-card');
  if (!card) { renderStatsTab(); return; }
  card.innerHTML = buildHeatmapCardInnerHtml(getCurrentStatsSubset());
  attachHeatmapSwipe();
}

function updateStatsHeatmapDetailOnly() {
  const detailEl = document.getElementById('stats-heatmap-detail');
  if (!detailEl) { updateStatsHeatmapPartial(); return; }
  const subset = getCurrentStatsSubset();
  const mc = buildMonthlyCalendarGrid(subset, uiState.heatmapMonthKey);
  const todayStr = todayISO();
  const todayMonthKey = todayStr.slice(0, 7);
  const selBelongs = uiState.heatmapSelectedDate && uiState.heatmapSelectedDate.startsWith(mc.activeMonth);
  const todayHasPlays = Boolean((mc.byDay[todayStr] || []).length > 0);
  const selDate = selBelongs
    ? uiState.heatmapSelectedDate
    : (mc.activeMonth === todayMonthKey ? (todayHasPlays ? todayStr : (mc.latestActiveIso || todayStr)) : (mc.latestActiveIso || ''));
  detailEl.innerHTML = buildSelectedDayDetailHtml(selDate, subset);
}

function selectHeatmapDayPartial(iso) {
  uiState.heatmapSelectedDate = iso || '';
  uiState.heatmapDetailExpanded = false;
  uiState.heatmapMonthDir = '';
  try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
  updateStatsHeatmapPartial();
}

function buildShelfDustInnerHtml() {
  const dustyData = computeShelfDustRanking();
  if (dustyData.played.length === 0 && dustyData.unplayed.length === 0) return '';
  const showDustyTab = uiState.dustyTab === 'unplayed' && dustyData.unplayed.length > 0 ? 'unplayed' : 'dusty';
  const fullRows = showDustyTab === 'unplayed' ? dustyData.unplayed : dustyData.played;
  const isExpanded = Boolean(uiState.dustyExpanded);
  const dustyRows = isExpanded ? fullRows : fullRows.slice(0, 6);
  const shelfProfiles = showDustyTab === 'unplayed' ? getShelfProfileCandidates() : [];

  return `
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h3 class="font-display text-sm font-extrabold text-ink dark:text-white">Polvo en la estantería</h3>
        <p class="text-[11px] text-inkMuted dark:text-white/55">
          ${showDustyTab === 'unplayed' ? 'Ordenados por nota media del grupo' : 'Juegos que llevan más tiempo esperando salir a mesa'}
        </p>
      </div>
      <div class="seg-control bg-canvas dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/12" data-seg-id="dusty-tab">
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

    <div class="space-y-2 stagger-list">
      ${dustyRows.map((item) => {
        const avgInfo = getGameAverageRating(item.game);
        const avgLabel = avgInfo.count > 0 ? formatAverageRating(avgInfo.avg) : '';
        const gFavAny = isGameFavoriteByAny(item.game);
        const raterDetails = showDustyTab === 'unplayed' && avgInfo.count > 0
          ? shelfProfiles
              .map((sp) => ({ name: sp.name, val: getGameRatingFor(item.game, sp.key) }))
              .filter((r) => r.val > 0)
              .map((r) => `${r.name} ★${formatStarRating(r.val)}`)
              .join(' · ')
          : '';
        const pillTone = item.days === null
          ? (avgInfo.avg >= 4.0 || gFavAny ? 'is-warm' : 'is-mild')
          : item.days === 0
            ? 'is-fresh'
            : item.days < 14
              ? 'is-mild'
              : item.days < 45
                ? 'is-warm'
                : 'is-hot';
        const tempLabelHtml = item.days === null
          ? (avgLabel ? `<span class="star-glyph">★</span> ${esc(avgLabel)}${avgInfo.count > 1 ? ` (${avgInfo.count})` : ''}` : 'Sin estrenar')
          : esc(`${formatDustyLabel(item.days)}${item.days >= 45 ? ' · Olvidado' : item.days >= 14 ? ' · Pide mesa' : ''}`);
        const maxDaysRef = Math.max(30, dustyData.played[0]?.days || 30);
        const dustPct = item.days === null ? 0 : Math.max(6, Math.min(100, Math.round((item.days / maxDaysRef) * 100)));
        const barCol = pillTone === 'is-hot' ? '#D04E36' : pillTone === 'is-warm' ? '#D97706' : pillTone === 'is-fresh' ? '#227554' : '#64748B';

        return `
        <div class="dust-row-v7">
          <div class="flex items-center justify-between gap-2.5">
            <div class="flex items-center gap-2.5 min-w-0 flex-1">
              <span class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style="background:${item.game.color}18; color:${item.game.color}; box-shadow: inset 0 0 0 1px ${item.game.color}26;">
                ${gameIconSvg(item.game.icon, 'w-4 h-4')}
              </span>
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-1.5 min-w-0">
                  <span class="text-xs font-extrabold text-ink dark:text-white truncate">${esc(getCompactGameName(item.game))}</span>
                  ${gFavAny ? `<span class="star-glyph text-[10px] text-goldBrand shrink-0">★</span>` : ''}
                </div>
                <div class="mt-0.5 flex items-center gap-1.5 flex-wrap tabular-nums">
                  <span class="dust-pill ${pillTone}" ${raterDetails ? `title="Media del grupo: ${esc(raterDetails)}"` : ''}>${tempLabelHtml}</span>
                  ${item.days !== null ? `<span class="text-[10px] font-semibold text-inkMuted dark:text-white/50">${item.plays}p</span>` : ''}
                </div>
              </div>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              ${item.days === null ? `
                <button type="button" data-action="open-game-sheet" data-game-id="${esc(item.game.id)}"
                  class="btn-tap w-8 h-8 rounded-xl bg-white dark:bg-surfaceDark border border-black/[0.07] dark:border-white/10 text-inkMuted dark:text-white/70 inline-flex items-center justify-center"
                  title="Ver reglas rápidas" aria-label="Reglas">
                  <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>
                </button>
              ` : ''}
              <button type="button" data-action="quick-log-game" data-game-id="${esc(item.game.id)}"
                class="btn-tap px-2.5 h-8 rounded-xl bg-emeraldBrand/12 hover:bg-emeraldBrand/18 text-[11px] font-extrabold text-emeraldBrand dark:text-emerald-300">
                Sacar →
              </button>
            </div>
          </div>
          ${item.days !== null ? `
            <div class="dust-age-track mt-2">
              <div class="h-full rounded-full transition-all duration-500" style="width:${dustPct}%; background:${barCol};"></div>
            </div>
          ` : ''}
        </div>
      `;
      }).join('')}
    </div>

    ${fullRows.length > 6 ? `
      <div class="pt-1 text-center">
        <button type="button" data-action="toggle-dusty-expand"
          class="btn-tap px-3.5 py-1.5 rounded-xl bg-canvas dark:bg-surfaceDarkAlt border border-black/[0.06] dark:border-white/10 text-[11px] font-extrabold text-inkMuted dark:text-white/75 hover:text-ink dark:hover:text-white tabular-nums">
          ${isExpanded ? 'Ver menos' : `Ver todos (${fullRows.length})`}
        </button>
      </div>
    ` : ''}
  `;
}

function updateStatsDustyPartial() {
  const card = document.getElementById('stats-dusty-card');
  if (!card) { renderStatsTab(); return; }
  card.innerHTML = buildShelfDustInnerHtml();
  requestAnimationFrame(syncSegmentedControls);
}

function getStatsHeroDeck(gameFilterId = 'all') {
  const baseMatches = getStatsBaseMatches();
  const poolMatches = gameFilterId && gameFilterId !== 'all'
    ? baseMatches.filter((m) => m.gameId === gameFilterId)
    : baseMatches;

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



function stepRankingHeroSlide(delta) {
  const cur = Number(uiState.rankingHeroSlide) === 1 ? 1 : 0;
  const next = (cur + (Number(delta) || 1) + 2) % 2;
  uiState.rankingHeroSlide = next;
  uiState.rankingHeroDir = (Number(delta) || 1) > 0 ? 'right' : 'left';
  try { if (navigator.vibrate) navigator.vibrate(7); } catch (e) {}
  renderStatsTab();
}

function jumpRankingHeroSlide(targetIdx) {
  const next = Number(targetIdx) === 1 ? 1 : 0;
  const cur = Number(uiState.rankingHeroSlide) === 1 ? 1 : 0;
  if (next === cur) return;
  uiState.rankingHeroDir = next > cur ? 'right' : 'left';
  uiState.rankingHeroSlide = next;
  try { if (navigator.vibrate) navigator.vibrate(7); } catch (e) {}
  renderStatsTab();
}

function renderRankingPagerBarHtml(activeIdx = 0, masteryAccent = '#FBBF24') {
  const isMastery = Number(activeIdx) === 1;
  return `
    <div class="hero-pager-bar relative z-10">
      <div class="hero-pager-side is-left">
        ${isMastery ? `
          <button type="button" data-action="step-ranking-hero" data-delta="-1" class="hero-pager-btn btn-tap">
            <span>‹</span>
            <span>Nota Elo</span>
          </button>
        ` : `<span class="text-[10px] font-bold text-white/40 tabular-nums pl-1">1 / 2</span>`}
      </div>
      <div class="hero-pager-dots" role="tablist" aria-label="Cambiar vista de Ranking">
        <button type="button" data-action="jump-ranking-hero" data-idx="0" aria-label="Nota Elo (0-10)"
          class="hero-pager-dot ${!isMastery ? 'is-active' : ''}"
          style="${!isMastery ? '--dot-col:#34D399;' : ''}"></button>
        <button type="button" data-action="jump-ranking-hero" data-idx="1" aria-label="Maestría por Letras (C-SS)"
          class="hero-pager-dot ${isMastery ? 'is-active' : ''}"
          style="${isMastery ? `--dot-col:${masteryAccent};` : ''}"></button>
      </div>
      <div class="hero-pager-side is-right">
        ${!isMastery ? `
          <button type="button" data-action="step-ranking-hero" data-delta="1" class="hero-pager-btn btn-tap">
            <span>Maestría</span>
            <span>›</span>
          </button>
        ` : `<span class="text-[10px] font-bold text-white/40 tabular-nums pr-1">2 / 2</span>`}
      </div>
    </div>
  `;
}

function attachRankingHeroSwipe(rootEl) {
  if (!rootEl) return;
  const card = rootEl.querySelector('[data-ranking-hero-swipe]');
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
      stepRankingHeroSlide(dir);
      return;
    }
    card.style.transform = '';
    card.style.opacity = '';
  };

  card.addEventListener('touchend', endSwipe, { passive: true });
  card.addEventListener('touchcancel', endSwipe, { passive: true });
}

let latestVsHeroCtx = null;

function updateVsHeroPartial() {
  const slot = document.getElementById('vs-duel-hero-slot');
  if (!slot || !latestVsHeroCtx) return;
  const { vsSummary, pCtx, gameObj, subset } = latestVsHeroCtx;
  slot.innerHTML = renderVsDuelCardHtml(vsSummary, pCtx, gameObj, subset);
  attachVsHeroSwipe(slot);
}

function getActiveVsDeckLen() {
  const slot = document.getElementById('vs-duel-hero-slot');
  const card = slot ? slot.querySelector('[data-vs-hero-swipe]') : null;
  const n = card ? Number(card.dataset.deckLen) : 0;
  return n >= 2 ? n : 3;
}

function stepVsHeroSlide(delta) {
  if (!latestVsHeroCtx) return;
  const deckLen = getActiveVsDeckLen();
  const cur = Math.max(0, Math.min(deckLen - 1, Number(uiState.vsHeroSlide) || 0));
  uiState.vsHeroSlide = (cur + delta + deckLen) % deckLen;
  uiState.vsHeroDir = delta > 0 ? 'right' : 'left';
  uiState.vsWaveFocusId = '';
  uiState.vsRadarAxis = '';
  try { if (navigator.vibrate) navigator.vibrate(7); } catch (e) {}
  updateVsHeroPartial();
}

function jumpVsHeroSlide(targetIdx) {
  if (!latestVsHeroCtx) return;
  const deckLen = getActiveVsDeckLen();
  const next = Math.max(0, Math.min(deckLen - 1, Number(targetIdx) || 0));
  const cur = Math.max(0, Math.min(deckLen - 1, Number(uiState.vsHeroSlide) || 0));
  if (next === cur) return;
  uiState.vsHeroDir = next > cur ? 'right' : 'left';
  uiState.vsHeroSlide = next;
  uiState.vsWaveFocusId = '';
  uiState.vsRadarAxis = '';
  try { if (navigator.vibrate) navigator.vibrate(7); } catch (e) {}
  updateVsHeroPartial();
}

function toggleVsRadarAxis(axisId) {
  if (!latestVsHeroCtx) return;
  const clean = String(axisId || '');
  uiState.vsRadarAxis = uiState.vsRadarAxis === clean ? '' : clean;
  uiState.vsHeroDir = '';
  try { if (navigator.vibrate) navigator.vibrate(5); } catch (e) {}
  updateVsHeroPartial();
}

function setVsWaveMetric(metricId) {
  if (!latestVsHeroCtx) return;
  const next = String(metricId || 'wins');
  if (uiState.vsWaveMetric === next && !uiState.vsWaveFocusId) return;
  uiState.vsWaveMetric = next;
  uiState.vsWaveFocusId = '';
  uiState.vsHeroDir = '';
  try { if (navigator.vibrate) navigator.vibrate(6); } catch (e) {}
  updateVsHeroPartial();
}

function toggleVsWaveFocus(segId) {
  if (!latestVsHeroCtx) return;
  const clean = String(segId || '');
  uiState.vsWaveFocusId = uiState.vsWaveFocusId === clean ? '' : clean;
  uiState.vsHeroDir = '';
  uiState.vsWaveSkipAnim = true;
  try { if (navigator.vibrate) navigator.vibrate(5); } catch (e) {}
  updateVsHeroPartial();
}

function attachVsHeroSwipe(rootEl) {
  if (!rootEl) return;
  const card = rootEl.querySelector('[data-vs-hero-swipe]');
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
      stepVsHeroSlide(dir);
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
    return `<div class="py-5 text-center text-xs text-white/55 relative z-10">Aún no tiene gemas en este estuche.</div>`;
  }
  const colsCls = items.length <= 2 ? 'grid-cols-2' : (items.length === 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3 sm:grid-cols-4');
  return `
    <div class="grid ${colsCls} gap-2 relative z-10">
      ${items.map((it, idx) => {
        const tierCls = `vt-${it.tier || 'gold'}`;
        return `
          <button type="button" data-action="open-vitrina-type" data-player="${esc(row.name)}" data-type-key="${esc(it.key)}"
            class="vitrina-tile-v3 ${tierCls} btn-tap" title="Ver detalle de ${esc(it.label)}">
            <span class="vitrina-cnt-v3 font-mono-num">×${it.count}</span>
            <span class="vitrina-seal-stage">
              ${badgeMedalSvg(it.tier, it.symbol, `${uidPrefix}_${idx}`, 'w-11 h-11', { cut: it.cut || '', mineral: it.mineral || it.tier, mountLevel: it.isRelic ? 'relic' : 0 })}
            </span>
            <span class="vitrina-lbl-v3">${esc(it.label)}</span>
          </button>
        `;
      }).join('')}
    </div>
  `;
}

function openVitrinaTypeDetailModal(playerName, typeKey) {
  if (!latestTrophyHallCtx || !latestTrophyHallCtx.badgesData) return;
  const mRows = latestTrophyHallCtx.badgesData.medalTable || [];
  const row = mRows.find((r) => normName(r.name) === normName(playerName));
  const item = row?.showcase?.find((it) => it.key === typeKey);
  if (!row || !item) return;

  const entries = Array.isArray(item.entries) && item.entries.length > 0
    ? item.entries
    : (item.titles || []).map((t) => ({ title: t, subtitle: '', metric: '', detail: '', gameName: '', gameIcon: 'crown', gameColor: '#D97706' }));

  const tm = getBadgeTierMeta(item.tier);
  const pCol = getPlayerColor(row.name);

  const bodyHtml = `
    <div class="space-y-3">
      <div class="vtr-modal-hero" style="--p-col:${pCol}; --t-col:${tm.col};">
        <div class="flex items-center gap-3 relative z-10">
          ${badgeMedalSvg(item.tier, item.symbol, `vtmod_${Date.now().toString(36)}`, 'w-14 h-14', { cut: item.cut || '', mineral: item.mineral || item.tier, mountLevel: item.isRelic ? 'relic' : 0 })}
          <div class="min-w-0 flex-1">
            <div class="font-mono-num text-[9.5px] font-bold uppercase tracking-[0.11em] text-white/55">${item.isRelic ? 'Reliquia' : 'Gema'} · Talla ${esc(item.cutLabel || item.cut || 'Brillante')}</div>
            <div class="font-display text-lg font-extrabold text-white leading-tight truncate">${esc(item.label)}</div>
            <div class="flex items-center gap-1.5 mt-1">
              ${renderPlayerAvatarHtml(row.name, 'w-4 h-4 text-[8px] ring-1 ring-white/25')}
              <span class="text-xs font-bold text-white/80 truncate">${esc(row.name)}</span>
              <span class="font-mono-num text-[10.5px] font-extrabold px-1.5 py-0.5 rounded-md bg-white/12 text-white">×${item.count}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="trophy-sheet-card">
        ${entries.map((en, idx) => {
          const subTxt = en.mineralName
            ? `${en.mineralName} · ${en.subtitle || en.detail || en.gameName}`
            : (en.subtitle || en.detail || en.gameName);
          return `
            <div class="vtr-detail-row">
              ${badgeMedalSvg(item.tier, item.symbol, `vtrow_${Date.now().toString(36)}_${idx}`, 'w-9 h-9', { gemPalette: en.gemPalette || null, cut: en.cut || '', mineral: item.mineral || item.tier, mountLevel: (en.isRelic || item.isRelic) ? 'relic' : 0 })}
              <div class="min-w-0 flex-1">
                <div class="font-display text-[12.5px] font-extrabold text-ink dark:text-white truncate leading-tight">${esc(en.title)}</div>
                <div class="text-[10.5px] text-inkMuted dark:text-white/54 truncate mt-0.5">${esc(subTxt)}</div>
              </div>
              ${en.metric ? `<span class="trophy-metric-pill ${tm.pill} font-mono-num shrink-0">${esc(en.metric)}</span>` : ''}
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  openModal({
    title: `${item.label} · ${row.name}`,
    subtitle: `${item.count} ${item.count === 1 ? 'título conseguido' : 'títulos conseguidos'} en este filtro`,
    bodyHtml,
    actions: [{ label: 'Cerrar' }],
  });
}

let latestRelicsById = {};
let latestMilestonesById = {};

function openRelicDetailModal(relicId) {
  const b = latestRelicsById[relicId];
  if (!b) return;
  const isUnclaimed = Boolean(b.unclaimed);
  const tm = getBadgeTierMeta(isUnclaimed ? 'platinum' : b.tier);
  const cutLabel = (typeof GEM_CUT_LABELS !== 'undefined' && GEM_CUT_LABELS[b.cut]) ? GEM_CUT_LABELS[b.cut] : 'Radial';
  const mineralName = (typeof MINERAL_GEM_PALETTES !== 'undefined' && MINERAL_GEM_PALETTES[b.mineral]?.name)
    ? MINERAL_GEM_PALETTES[b.mineral].name
    : '';
  const holdersArr = Array.isArray(b.holders) ? b.holders.filter(Boolean) : [];
  const ev = b.evidence || {};

  let evidenceHtml = '';
  if (isUnclaimed || ev.kind === 'empty') {
    evidenceHtml = `
      <div class="p-4 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] border border-dashed border-black/[0.10] dark:border-white/12 text-xs text-inkMuted dark:text-white/60 leading-relaxed">
        ${esc(ev.summary || 'Esta reliquia aún no tiene dueño en este filtro.')}
      </div>
    `;
  } else if (ev.kind === 'games' && Array.isArray(ev.items) && ev.items.length > 0) {
    evidenceHtml = `
      <div class="space-y-2">
        ${ev.summary ? `<p class="text-[11.5px] font-medium text-inkMuted dark:text-white/65 px-0.5 leading-snug">${esc(ev.summary)}</p>` : ''}
        <div class="trophy-sheet-card">
          ${ev.items.map((it) => `
            <div class="vtr-detail-row">
              <span class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                style="background:${it.gameColor}18; color:${it.gameColor}; box-shadow: inset 0 0 0 1px ${it.gameColor}2C;">
                ${gameIconSvg(it.gameIcon || 'dice', 'w-4 h-4')}
              </span>
              <div class="min-w-0 flex-1">
                <div class="font-display text-[12.5px] font-extrabold text-ink dark:text-white truncate leading-tight">${esc(it.gameName)}</div>
                ${it.sub ? `<div class="text-[10.5px] text-inkMuted dark:text-white/54 truncate mt-0.5">${esc(it.sub)}</div>` : ''}
              </div>
              ${it.metric ? `<span class="trophy-metric-pill ${tm.pill} font-mono-num shrink-0">${esc(it.metric)}</span>` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else if (ev.kind === 'chain' && Array.isArray(ev.items) && ev.items.length > 0) {
    evidenceHtml = `
      <div class="space-y-2">
        ${ev.summary ? `<p class="text-[11.5px] font-medium text-inkMuted dark:text-white/65 px-0.5 leading-snug">${esc(ev.summary)}</p>` : ''}
        <div class="trophy-sheet-card">
          ${ev.items.map((it, idx) => `
            <div class="vtr-detail-row">
              <span class="font-mono-num text-[10px] font-extrabold text-inkMuted/65 dark:text-white/40 w-4 text-center shrink-0">${idx + 1}</span>
              <span class="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                style="background:${it.gameColor}18; color:${it.gameColor}; box-shadow: inset 0 0 0 1px ${it.gameColor}2C;">
                ${gameIconSvg(it.gameIcon || 'dice', 'w-3.5 h-3.5')}
              </span>
              <div class="min-w-0 flex-1">
                <div class="font-display text-[12px] font-extrabold text-ink dark:text-white truncate leading-tight">${esc(it.gameName)}</div>
                <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/50 truncate mt-0.5">${esc(it.date)}</div>
              </div>
              <span class="font-mono-num text-[10px] font-extrabold text-emeraldBrand dark:text-emerald-300 shrink-0">✓</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else if (ev.kind === 'match') {
    evidenceHtml = `
      <div class="space-y-2">
        ${ev.summary ? `<p class="text-[11.5px] font-medium text-inkMuted dark:text-white/65 px-0.5 leading-snug">${esc(ev.summary)}</p>` : ''}
        <div class="trophy-sheet-card">
          <div class="vtr-detail-row">
            <span class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style="background:${ev.gameColor}18; color:${ev.gameColor}; box-shadow: inset 0 0 0 1px ${ev.gameColor}2C;">
              ${gameIconSvg(ev.gameIcon || 'dice', 'w-4 h-4')}
            </span>
            <div class="min-w-0 flex-1">
              <div class="font-display text-[12.5px] font-extrabold text-ink dark:text-white truncate leading-tight">${esc(ev.gameName)}</div>
              <div class="font-mono-num text-[10.5px] text-inkMuted dark:text-white/54 truncate mt-0.5">${esc(ev.date)}</div>
            </div>
            ${ev.highlight ? `<span class="trophy-metric-pill ${tm.pill} font-mono-num shrink-0">${esc(ev.highlight)}</span>` : ''}
          </div>
        </div>
      </div>
    `;
  } else if (ev.summary) {
    evidenceHtml = `<p class="text-xs text-inkMuted dark:text-white/65 leading-relaxed">${esc(ev.summary)}</p>`;
  }

  // Contendiente discreto ("Al acecho") — secundario, sin robar protagonismo al dueño
  const ch = b.challenger;
  const challengerHtml = (!isUnclaimed && ch) ? `
    <div class="relic-challenger-box">
      <div class="font-mono-num text-[9px] font-extrabold uppercase tracking-[0.11em] text-inkMuted/75 dark:text-white/42 mb-1.5">Al acecho</div>
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0">
          ${renderPlayerAvatarHtml(ch.name, 'w-6 h-6 text-[9px] opacity-90 shrink-0')}
          <div class="min-w-0">
            <div class="text-xs font-extrabold text-ink/85 dark:text-white/85 truncate leading-tight">${esc(ch.name)}</div>
            ${ch.sub ? `<div class="text-[10px] text-inkMuted dark:text-white/48 truncate">${esc(ch.sub)}</div>` : ''}
          </div>
        </div>
        <div class="text-right shrink-0">
          <div class="font-mono-num text-[11px] font-extrabold text-ink/80 dark:text-white/80 tabular-nums">${esc(ch.metric)}</div>
          ${ch.gap ? `<div class="font-mono-num text-[9.5px] font-semibold text-inkMuted dark:text-white/45">${esc(ch.gap)}</div>` : ''}
        </div>
      </div>
    </div>
  ` : '';

  const bodyHtml = `
    <div class="space-y-3">
      <div class="vtr-modal-hero" style="--t-col:${isUnclaimed ? '#64748B' : tm.col};">
        <div class="flex items-center gap-3 relative z-10">
          ${badgeMedalSvg(isUnclaimed ? 'locked' : b.tier, b.symbol, `relmod_${Date.now().toString(36)}`, 'w-14 h-14', {
            cut: b.cut || '',
            mineral: isUnclaimed ? 'locked' : (b.mineral || b.tier),
            mountLevel: isUnclaimed ? 'relic-locked' : 'relic',
          })}
          <div class="min-w-0 flex-1">
            <div class="font-mono-num text-[9.5px] font-bold uppercase tracking-[0.11em] text-white/55">${esc(b.relicFull || 'Reliquia')} · ${esc(cutLabel)}</div>
            <div class="font-display text-lg font-extrabold text-white leading-tight truncate">${esc(b.title)}</div>
            <div class="flex items-center gap-1.5 mt-1 flex-wrap">
              ${isUnclaimed
                ? `<span class="font-mono-num text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/10 text-white/60">Sin dueño todavía</span>`
                : `${holdersArr.slice(0, 3).map((nm) => renderPlayerAvatarHtml(nm, 'w-4 h-4 text-[8px] ring-1 ring-white/25')).join('')}
                   <span class="text-xs font-bold text-white/85 truncate">${esc(formatHolderNames(holdersArr))}</span>
                   ${b.metric ? `<span class="font-mono-num text-[10.5px] font-extrabold px-1.5 py-0.5 rounded-md bg-white/14 text-white">${esc(b.metric)}</span>` : ''}`}
            </div>
          </div>
        </div>
      </div>

      ${evidenceHtml}
      ${challengerHtml}
    </div>
  `;

  const actions = [];
  if (!isUnclaimed && ev.matchId && typeof openHarmoniesBreakdownModal === 'function') {
    const targetMatch = (matchHistory || []).find((x) => x.id === ev.matchId);
    const hasBd = targetMatch && typeof getMatchBreakdownKind === 'function' && getMatchBreakdownKind(targetMatch);
    if (hasBd) {
      actions.push({
        label: 'Ver desglose',
        className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
        onClick: () => openHarmoniesBreakdownModal(ev.matchId),
      });
    }
  }
  actions.push({ label: 'Cerrar' });

  openModal({
    title: b.relicFull || b.title,
    subtitle: mineralName ? `${mineralName} · Talla ${cutLabel}` : `Talla ${cutLabel}`,
    bodyHtml,
    actions,
  });
}

function openMilestoneDetailModal(msId) {
  const m = latestMilestonesById[msId];
  if (!m) return;
  const ROMANS = ['', 'I', 'II', 'III', 'IV', 'V'];
  const MOUNT_NAMES = ['', 'Piedra pura', 'Aro Bronce', 'Aro Plata', 'Bisel Oro', 'Aro Prismático'];
  const cutLabel = (typeof GEM_CUT_LABELS !== 'undefined' && GEM_CUT_LABELS[m.cut]) ? GEM_CUT_LABELS[m.cut] : 'Gema';
  const barCol = m.accentCol || getBadgeTierMeta(m.mineral || m.tier).col;

  const bodyHtml = `
    <div class="space-y-3">
      <div class="vtr-modal-hero" style="--t-col:${barCol};">
        <div class="flex items-center gap-3 relative z-10">
          ${badgeMedalSvg(m.unlocked ? (m.mineral || m.tier) : 'locked', m.symbol, `msmod_${Date.now().toString(36)}`, 'w-14 h-14', {
            cut: m.cut,
            mineral: m.mineral,
            mountLevel: m.mountLevel || m.level,
          })}
          <div class="min-w-0 flex-1">
            <div class="font-mono-num text-[9.5px] font-bold uppercase tracking-[0.11em] text-white/55">${esc(m.mineralName || 'Hito')} · Talla ${esc(cutLabel)}</div>
            <div class="font-display text-lg font-extrabold text-white leading-tight truncate">${esc(m.title)}</div>
            <div class="font-mono-num text-[11px] font-bold text-white/75 mt-0.5">${esc(m.progressLabel)}</div>
          </div>
        </div>
      </div>

      <div class="trophy-sheet-card">
        ${(m.steps || []).map((stepVal, idx) => {
          const lvl = idx + 1;
          const reached = m.value >= stepVal;
          const isCurrentNext = !reached && lvl === m.level + 1;
          return `
            <div class="vtr-detail-row ${reached ? '' : 'opacity-65'}">
              <span class="font-mono-num text-[11px] font-extrabold w-8 shrink-0 ${reached ? 'text-emeraldBrand dark:text-emerald-300' : 'text-inkMuted dark:text-white/45'}">
                Niv. ${ROMANS[lvl] || lvl}
              </span>
              <div class="min-w-0 flex-1">
                <div class="text-xs font-extrabold text-ink dark:text-white truncate">${stepVal} ${esc(m.unit)}</div>
                <div class="text-[10px] text-inkMuted dark:text-white/50 truncate">${esc(MOUNT_NAMES[Math.min(5, lvl)] || '')}</div>
              </div>
              <span class="font-mono-num text-[10.5px] font-extrabold shrink-0 ${
                reached
                  ? 'px-2 py-0.5 rounded-md bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300'
                  : (isCurrentNext ? 'px-2 py-0.5 rounded-md bg-black/[0.06] dark:bg-white/10 text-ink dark:text-white' : 'text-inkMuted/50 dark:text-white/35')
              }">${reached ? '✓' : (isCurrentNext ? `Faltan ${stepVal - m.value}` : '—')}</span>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  openModal({
    title: m.title,
    subtitle: m.desc,
    bodyHtml,
    actions: [{ label: 'Cerrar' }],
  });
}

if (typeof document !== 'undefined' && !window.__ludotecaRelicClickBound) {
  window.__ludotecaRelicClickBound = true;
  document.addEventListener('click', (e) => {
    const relEl = e.target.closest('[data-relic-id]');
    if (relEl) {
      e.preventDefault();
      openRelicDetailModal(relEl.dataset.relicId);
      return;
    }
    const msEl = e.target.closest('[data-milestone-id]');
    if (msEl) {
      e.preventDefault();
      openMilestoneDetailModal(msEl.dataset.milestoneId);
    }
  });
}

function rebuildBadgesMedalTable(globalBadges, gameSections, pCtx) {
  const BADGE_SHOWCASE_META = (typeof GEM_SHOWCASE_META !== 'undefined') ? GEM_SHOWCASE_META : {
    'gold:crown':     { label: 'Dominio',     cut: 'Octogonal', order: 1 },
    'gold:trophy':    { label: 'Récord',      cut: 'Brillante', order: 2 },
    'platinum:star':  { label: 'Regularidad', cut: 'Cojín',     order: 3 },
    'emerald:target': { label: 'Estratega',   cut: 'Esmeralda', order: 4 },
    'ruby:flame':     { label: 'Racha',       cut: 'Lágrima',   order: 5 },
    'amethyst:bolt':  { label: 'Remontada',   cut: 'Marquesa',  order: 6 },
    'sapphire:gem':   { label: 'Coronas',     cut: 'Escudo',    order: 7 },
    'amethyst:star':  { label: 'Espíritu',    cut: 'Cojín',     order: 8 },
    'emerald:team':   { label: 'Equipo',      cut: 'Esmeralda', order: 9 },
  };
  const makeRow = (nm) => ({
    name: nm, total: 0, gold: 0, relics: 0, other: 0,
    globalCount: 0, gameCount: 0, byGame: {}, byType: {}, showcase: [],
  });
  const counts = {};
  if (pCtx?.mode === 'vs') {
    counts[pCtx.playerA] = makeRow(pCtx.playerA);
    counts[pCtx.playerB] = makeRow(pCtx.playerB);
  }
  const addBadge = (b, gameObj = null) => {
    if (!b || b.isTeamBadge || b.unclaimed) return;
    const typeKey = `${b.tier || 'gold'}:${b.symbol || 'trophy'}`;
    const meta = BADGE_SHOWCASE_META[typeKey] || { label: 'Gema', cut: 'Brillante', order: 99 };
    (b.holders || []).forEach((name) => {
      if (!counts[name]) counts[name] = makeRow(name);
      const r = counts[name];
      r.total += 1;
      if (b.isRelic) r.relics += 1;
      if (gameObj) {
        r.gameCount += 1;
        if (!r.byGame[gameObj.id]) r.byGame[gameObj.id] = { gameId: gameObj.id, gameName: gameObj.name, count: 0, gold: 0 };
        r.byGame[gameObj.id].count += 1;
        if (b.tier === 'gold') r.byGame[gameObj.id].gold += 1;
      } else {
        r.globalCount += 1;
      }
      if (b.tier === 'gold') r.gold += 1;
      else r.other += 1;
      if (!r.byType[typeKey]) {
        r.byType[typeKey] = {
          key: typeKey, tier: b.tier || 'gold', symbol: b.symbol || 'trophy',
          cut: b.cut || '', mineral: b.mineral || '', isRelic: Boolean(b.isRelic || meta.isRelic),
          label: meta.label, cutLabel: meta.cut || 'Brillante', order: meta.order, count: 0, titles: [], entries: [],
        };
      }
      r.byType[typeKey].count += 1;
      if (b.title) r.byType[typeKey].titles.push(b.title);
      r.byType[typeKey].entries.push({
        title: b.title || '',
        subtitle: b.subtitle || '',
        metric: b.metric || '',
        detail: b.detail || '',
        gameId: gameObj?.id || '',
        gameName: gameObj ? getCompactGameName(gameObj) : 'Reliquia',
        gameIcon: gameObj?.icon || 'crown',
        gameColor: gameObj?.color || '#D97706',
        gemPalette: b.gemPalette || null,
        mineralName: b.mineralName || '',
        cut: b.cut || '',
        isRelic: Boolean(b.isRelic),
      });
    });
  };

  (globalBadges || []).forEach((b) => addBadge(b, null));
  (gameSections || []).forEach((sec) => {
    (sec.badges || []).forEach((b) => addBadge(b, sec.game));
  });

  const medalTable = Object.values(counts)
    .map((r) => {
      r.showcase = Object.values(r.byType).sort((a, b) => ((b.isRelic ? 1 : 0) - (a.isRelic ? 1 : 0)) || (b.count - a.count) || (a.order - b.order));
      return r;
    })
    .sort((a, b) => (b.total - a.total) || (b.relics - a.relics) || (b.gold - a.gold));

  const totalBadgesCount = (globalBadges || []).filter((b) => !b.unclaimed).length
    + (gameSections || []).reduce((acc, s) => acc + (s.badges || []).length, 0);

  return { globalBadges: globalBadges || [], gameSections: gameSections || [], medalTable, totalBadgesCount };
}

function buildScopedBadgesForGame(badgesData, gameObj, pCtx) {
  if (!gameObj) return badgesData;
  const matchedSecs = (badgesData?.gameSections || []).filter((s) => s.game.id === gameObj.id);
  return rebuildBadgesMedalTable([], matchedSecs, pCtx);
}

function buildFilteredTrophyBadges(badgesData, pCtx, gameObj = null, filterMode = 'all') {
  const base = gameObj ? buildScopedBadgesForGame(badgesData, gameObj, pCtx) : badgesData;
  if (filterMode !== 'gold') return base;
  const goldGlobal = (base?.globalBadges || []).filter((b) => !b.unclaimed && b.tier === 'gold');
  const goldSections = (base?.gameSections || [])
    .map((sec) => ({ ...sec, badges: (sec.badges || []).filter((b) => b.tier === 'gold') }))
    .filter((sec) => sec.badges.length > 0);
  return rebuildBadgesMedalTable(goldGlobal, goldSections, pCtx);
}

function renderDuelFortressValueHtml(fortressGame, count) {
  if (!fortressGame) return '<span>—</span>';
  const g = typeof fortressGame === 'object' ? fortressGame : getGameById(fortressGame);
  const code = getGameShortCode(g);
  return `
    <span class="duel-fortress-game" title="${esc(g.name)}">
      <span class="duel-fortress-ico" style="background:${g.color};">
        ${gameIconSvg(g.icon, 'w-2.5 h-2.5')}
      </span>
      <span class="tracking-wide">${esc(code)}</span>
      <span class="duel-fortress-cnt">(${count})</span>
    </span>
  `;
}

function groupDuelMedalGameRows(gameRows, focusSide = 'all') {
  const bucketMap = new Map();
  (gameRows || []).forEach((gr) => {
    const key = `${gr.cA}-${gr.cB}`;
    if (!bucketMap.has(key)) {
      bucketMap.set(key, { key, cA: gr.cA, cB: gr.cB, total: gr.cA + gr.cB, items: [] });
    }
    bucketMap.get(key).items.push(gr);
  });

  const groups = Array.from(bucketMap.values()).map((grp) => {
    grp.items.sort((a, b) => ((b.playCount || 0) - (a.playCount || 0)) || a.game.name.localeCompare(b.game.name, 'es'));
    return grp;
  });

  if (focusSide === 'A' || focusSide === 'B') {
    const rankTier = (g) => {
      const own = focusSide === 'A' ? g.cA : g.cB;
      const opp = focusSide === 'A' ? g.cB : g.cA;
      if (own > opp) return 2;
      if (own === opp) return 1;
      return 0;
    };
    groups.sort((a, b) => {
      const tDiff = rankTier(b) - rankTier(a);
      if (tDiff !== 0) return tDiff;
      const ownA = focusSide === 'A' ? a.cA : a.cB;
      const ownB = focusSide === 'A' ? b.cA : b.cB;
      if (ownB !== ownA) return ownB - ownA;
      const oppA = focusSide === 'A' ? a.cB : a.cA;
      const oppB = focusSide === 'A' ? b.cB : b.cA;
      if (oppA !== oppB) return oppA - oppB;
      return b.items.length - a.items.length;
    });
  } else {
    groups.sort((a, b) =>
      (b.total - a.total)
      || (Math.abs(b.cA - b.cB) - Math.abs(a.cA - a.cB))
      || (b.cA - a.cA)
      || (b.items.length - a.items.length)
    );
  }
  return groups;
}

function getTrophyHallDeck(badgesData, pCtx, gameObj = null) {
  const mRows = badgesData?.medalTable || [];
  if (mRows.length <= 1) return [];
  const isVs = pCtx?.mode === 'vs';
  if (isVs) {
    const rowA = mRows.find((r) => normName(r.name) === pCtx.keyA) || mRows[0];
    const rowB = mRows.find((r) => normName(r.name) === pCtx.keyB) || mRows[1];
    const sortedPair = [rowA, rowB].filter(Boolean).sort((a, b) => (b.total - a.total) || (b.gold - a.gold));
    return [
      { kind: 'reparto',   label: gameObj ? 'En este juego' : 'Por juego', shortLabel: gameObj ? 'Insignias' : 'Por juego', color: '#34D399' },
      { kind: 'medallero', label: 'Duelo',                                 shortLabel: 'Gemas',                          color: '#FBBF24' },
      ...sortedPair.map((row, idx) => ({
        kind: 'vitrina',
        row,
        rank: idx + 1,
        label: row.name,
        shortLabel: row.name,
        color: getPlayerColorOnDark(row.name),
      })),
    ];
  }
  const showcasePlayers = mRows.slice(0, 8);
  return [
    { kind: 'medallero', label: 'Joyero', shortLabel: 'Joyero', color: '#FBBF24' },
    ...showcasePlayers.map((row, idx) => ({
      kind: 'vitrina',
      row,
      rank: idx + 1,
      label: row.name,
      shortLabel: row.name,
      color: getPlayerColorOnDark(row.name),
    })),
  ];
}

function buildTrophyHallCardHtml(badgesData, pCtx, uidSeed = 'th', gameObj = null, filterMode = 'all') {
  const mRows = badgesData?.medalTable || [];
  if (mRows.length === 0) return '';

  const isVs = pCtx?.mode === 'vs';
  const activeFilter = isVs ? (filterMode || 'all') : 'all';
  const isGoldFilter = activeFilter === 'gold';
  const isPlayerFilter = activeFilter === 'A' || activeFilter === 'B';
  const focusPlayerName = activeFilter === 'A' ? pCtx.playerA : (activeFilter === 'B' ? pCtx.playerB : '');
  const focusPlayerKey = activeFilter === 'A' ? pCtx.keyA : (activeFilter === 'B' ? pCtx.keyB : '');

  const medalTitle = isVs
    ? (isGoldFilter ? 'Duelo de Oros' : 'Duelo de Gemas')
    : pCtx.mode === 'single'
      ? `Vitrina Personal · ${pCtx.playerA}`
      : (gameObj ? `Estuche · ${getCompactGameName(gameObj)}` : 'Joyero General');
  const medalSubLabel = isVs
    ? (isGoldFilter ? 'Solo Oro · Cara a Cara' : (isPlayerFilter ? `Filtro · ${focusPlayerName}` : 'Duelo Cara a Cara'))
    : 'Estuche de Gemas';

  const animCls = uiState.trophyHallDir === 'right'
    ? 'hero-slide-right'
    : uiState.trophyHallDir === 'left'
      ? 'hero-slide-left'
      : 'anim-in';
  uiState.trophyHallDir = '';

  // Caso 1 solo jugador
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
                <span>${gameObj ? esc(getCompactGameName(gameObj)) : 'Estuche de Gemas'}</span>
              </div>
              <h3 class="font-display text-base font-extrabold leading-tight truncate">${esc(solo.name)}</h3>
              <div class="text-[10.5px] font-semibold text-white/70 tabular-nums">${solo.total} ${solo.total === 1 ? 'gema' : 'gemas'} · ${solo.gold} oro</div>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-white/12 border border-white/18 text-[10.5px] font-extrabold tabular-nums shrink-0">
            ${solo.showcase.length} ${solo.showcase.length === 1 ? 'corte' : 'cortes'}
          </span>
        </div>

        ${buildVitrinaGridHtml(solo, `${uidSeed}_solo`)}

        <div class="mt-3 pt-2 border-t border-white/10 text-[10px] text-white/55 text-center relative z-10">
          Toca cualquier gema para ver dónde la conseguiste
        </div>
      </div>
    `;
  }

  const deck = getTrophyHallDeck(badgesData, pCtx, gameObj);
  if (deck.length === 0) return '';

  const activeIdx = Math.max(0, Math.min(deck.length - 1, Number(uiState.trophyHallSlide) || 0));
  uiState.trophyHallSlide = activeIdx;
  const activeSlide = deck[activeIdx];
  const prevSlide = deck[(activeIdx - 1 + deck.length) % deck.length];
  const nextSlide = deck[(activeIdx + 1) % deck.length];

  const pagerHtml = `
    <div class="hero-pager-bar relative z-10">
      <div class="hero-pager-side is-left">
        <button type="button" data-action="step-trophy-slide" data-delta="-1" class="hero-pager-btn btn-tap">
          <span>‹</span>
          <span class="max-w-[78px] truncate">${esc(prevSlide.shortLabel)}</span>
        </button>
      </div>
      <div class="hero-pager-dots" role="tablist" aria-label="Cambiar vista de Sala de Trofeos">
        ${deck.map((s, idx) => `
          <button type="button" data-action="jump-trophy-slide" data-idx="${idx}" aria-label="${esc(s.label)}"
            class="hero-pager-dot ${idx === activeIdx ? 'is-active' : ''}"
            style="${idx === activeIdx ? `--dot-col:${s.color};` : ''}"></button>
        `).join('')}
      </div>
      <div class="hero-pager-side is-right">
        <button type="button" data-action="step-trophy-slide" data-delta="1" class="hero-pager-btn btn-tap">
          <span class="max-w-[78px] truncate">${esc(nextSlide.shortLabel)}</span>
          <span>›</span>
        </button>
      </div>
    </div>
  `;

  // ==================== SLIDE VS #1: REPARTO POR JUEGO (AGRUPADO + REACTIVO AL FILTRO) ====================
  if (activeSlide.kind === 'reparto' && isVs) {
    const colA = getPlayerColorOnDark(pCtx.playerA);
    const colB = getPlayerColorOnDark(pCtx.playerB);
    const rowA = mRows.find((r) => normName(r.name) === pCtx.keyA) || { name: pCtx.playerA, total: 0, gold: 0, byGame: {} };
    const rowB = mRows.find((r) => normName(r.name) === pCtx.keyB) || { name: pCtx.playerB, total: 0, gold: 0, byGame: {} };

    let bodyHtml = '';
    let visibleGameCount = 0;

    if (!gameObj) {
      let gameRows = (badgesData.gameSections || []).map((sec) => {
        let cA = 0, cB = 0;
        (sec.badges || []).forEach((b) => {
          if (b.isTeamBadge) return;
          (b.holders || []).forEach((nm) => {
            if (normName(nm) === pCtx.keyA) cA++;
            else if (normName(nm) === pCtx.keyB) cB++;
          });
        });
        return { game: sec.game, cA, cB, total: cA + cB, playCount: sec.playCount };
      }).filter((g) => g.total > 0);

      if (activeFilter === 'A') gameRows = gameRows.filter((g) => g.cA > 0);
      else if (activeFilter === 'B') gameRows = gameRows.filter((g) => g.cB > 0);

      visibleGameCount = gameRows.length;
      const groupedRows = groupDuelMedalGameRows(gameRows, isPlayerFilter ? activeFilter : 'all');

      const openGroup = groupedRows.find((grp) => grp.items.length >= 2 && grp.key === uiState.vsMedalGroupKey) || null;
      if (!openGroup && uiState.vsMedalGroupKey) uiState.vsMedalGroupKey = '';

      const domA = gameRows.filter((g) => g.cA > g.cB).length;
      const domB = gameRows.filter((g) => g.cB > g.cA).length;
      const tiedGames = gameRows.filter((g) => g.cA === g.cB).length;

      let footLeftHtml = `<span>Dominio: <strong style="color:${colA};">${domA}</strong> – <strong style="color:${colB};">${domB}</strong>${tiedGames > 0 ? ` · ${tiedGames} emp.` : ''}</span>`;
      if (isPlayerFilter) {
        const ownDom = activeFilter === 'A' ? domA : domB;
        const oppDom = activeFilter === 'A' ? domB : domA;
        const ownCol = activeFilter === 'A' ? colA : colB;
        const parts = [];
        if (ownDom > 0) parts.push(`<strong style="color:${ownCol};">${ownDom}</strong> dom.`);
        if (tiedGames > 0) parts.push(`${tiedGames} emp.`);
        if (oppDom > 0) parts.push(`${oppDom} detrás`);
        footLeftHtml = `<span>${esc(focusPlayerName)}: ${parts.join(' · ') || '0 juegos'}</span>`;
      }

      const drawerHtml = openGroup ? `
        <div class="vs-medal-group-drawer anim-in relative z-10">
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="font-mono-num text-[10px] font-bold uppercase tracking-wider text-white/65">
              Marcador <strong style="color:${colA};">${openGroup.cA}</strong>–<strong style="color:${colB};">${openGroup.cB}</strong> · ${openGroup.items.length} juegos
            </span>
            <button type="button" data-action="toggle-vs-medal-group" data-group-key=""
              class="btn-tap w-5 h-5 rounded-full bg-white/10 hover:bg-white/20 text-white/75 flex items-center justify-center text-[10px]"
              aria-label="Cerrar grupo">✕</button>
          </div>
          <div class="flex flex-wrap gap-1.5">
            ${openGroup.items.map((gr) => `
              <button type="button" data-action="filter-stats-game" data-val="${esc(gr.game.id)}"
                class="vs-medal-group-chip btn-tap" title="Filtrar insignias de ${esc(gr.game.name)}">
                <span class="w-4 h-4 rounded flex items-center justify-center text-white shrink-0" style="background:${gr.game.color};">
                  ${gameIconSvg(gr.game.icon, 'w-2.5 h-2.5')}
                </span>
                <span class="truncate">${esc(getCompactGameName(gr.game))}</span>
              </button>
            `).join('')}
          </div>
        </div>
      ` : '';

      bodyHtml = groupedRows.length > 0 ? `
        <div class="vs-medal-games-grid relative z-10">
          ${groupedRows.map((grp) => {
            const pA = Math.round((grp.cA / grp.total) * 100);
            const pB = 100 - pA;
            const winClsA = grp.cA > grp.cB ? 'font-extrabold' : 'opacity-60';
            const winClsB = grp.cB > grp.cA ? 'font-extrabold' : 'opacity-60';
            const count = grp.items.length;

            if (count === 1) {
              const gr = grp.items[0];
              return `
                <button type="button" data-action="filter-stats-game" data-val="${esc(gr.game.id)}"
                  class="vs-medal-game-cell btn-tap" title="Filtrar insignias de ${esc(gr.game.name)}">
                  <div class="flex items-center justify-between gap-1.5 mb-1.5">
                    <div class="flex items-center gap-1.5 min-w-0 flex-1">
                      <span class="w-4 h-4 rounded-md flex items-center justify-center shrink-0 text-white" style="background:${gr.game.color};">
                        ${gameIconSvg(gr.game.icon, 'w-2.5 h-2.5')}
                      </span>
                      <span class="text-[11px] font-bold text-white truncate">${esc(getCompactGameName(gr.game))}</span>
                    </div>
                    <div class="flex items-center gap-0.5 font-mono-num text-[10.5px] shrink-0 tabular-nums">
                      <span class="${winClsA}" style="color:${colA};">${grp.cA}</span>
                      <span class="vs-sep-dim">–</span>
                      <span class="${winClsB}" style="color:${colB};">${grp.cB}</span>
                    </div>
                  </div>
                  <div class="vs-mini-split-track">
                    ${grp.cA > 0 ? `<span style="width:${pA}%; background:${colA};"></span>` : ''}
                    ${grp.cB > 0 ? `<span style="width:${pB}%; background:${colB};"></span>` : ''}
                  </div>
                </button>
              `;
            }

            const isOpen = Boolean(openGroup && openGroup.key === grp.key);
            const tooltip = grp.items.map((x) => getCompactGameName(x.game)).join(' · ');
            const leftGroupHtml = count === 2
              ? `
                <div class="flex items-center gap-1.5 min-w-0 flex-1">
                  <div class="vs-medal-icons-row">
                    ${grp.items.map((gr) => `
                      <span class="w-4 h-4 rounded-md flex items-center justify-center shrink-0 text-white" style="background:${gr.game.color};">
                        ${gameIconSvg(gr.game.icon, 'w-2.5 h-2.5')}
                      </span>
                    `).join('')}
                  </div>
                  <span class="vs-medal-acronyms font-mono-num">${esc(getGameShortCode(grp.items[0].game))} · ${esc(getGameShortCode(grp.items[1].game))}</span>
                </div>
              `
              : `
                <div class="vs-medal-icons-row flex-1 min-w-0">
                  ${grp.items.slice(0, 5).map((gr) => `
                    <span class="w-4 h-4 rounded-md flex items-center justify-center shrink-0 text-white" style="background:${gr.game.color};">
                      ${gameIconSvg(gr.game.icon, 'w-2.5 h-2.5')}
                    </span>
                  `).join('')}
                  ${count > 5 ? `<span class="font-mono-num text-[9.5px] font-bold text-white/65 shrink-0">+${count - 5}</span>` : ''}
                </div>
              `;

            return `
              <button type="button" data-action="toggle-vs-medal-group" data-group-key="${esc(grp.key)}"
                class="vs-medal-game-cell btn-tap ${isOpen ? 'is-group-open' : ''}" title="${esc(tooltip)}">
                <div class="flex items-center justify-between gap-1.5 mb-1.5">
                  ${leftGroupHtml}
                  <div class="flex items-center gap-0.5 font-mono-num text-[10.5px] shrink-0 tabular-nums">
                    <span class="${winClsA}" style="color:${colA};">${grp.cA}</span>
                    <span class="vs-sep-dim">–</span>
                    <span class="${winClsB}" style="color:${colB};">${grp.cB}</span>
                  </div>
                </div>
                <div class="vs-mini-split-track">
                  ${grp.cA > 0 ? `<span style="width:${pA}%; background:${colA};"></span>` : ''}
                  ${grp.cB > 0 ? `<span style="width:${pB}%; background:${colB};"></span>` : ''}
                </div>
              </button>
            `;
          }).join('')}
        </div>
        ${drawerHtml}
        <div class="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between gap-2 text-[10px] font-mono-num text-white/65 relative z-10">
          ${footLeftHtml}
          <span class="text-white/40">${openGroup ? 'Elige un juego' : 'Toca un juego'}</span>
        </div>
      ` : `
        <div class="py-5 text-center text-xs text-white/55 relative z-10">
          ${isGoldFilter
            ? 'Aún no hay insignias de Oro por juego en este duelo.'
            : isPlayerFilter
              ? `${esc(focusPlayerName)} aún no tiene insignias por juego en este duelo.`
              : 'Aún no hay insignias específicas por juego en este duelo.'}
        </div>
      `;
    } else {
      const sec = (badgesData.gameSections || [])[0];
      let list = sec ? (sec.badges || []) : [];
      if (activeFilter === 'A') list = list.filter((b) => !b.isTeamBadge && (b.holders || []).some((nm) => normName(nm) === pCtx.keyA));
      else if (activeFilter === 'B') list = list.filter((b) => !b.isTeamBadge && (b.holders || []).some((nm) => normName(nm) === pCtx.keyB));

      bodyHtml = list.length > 0 ? `
        <div class="space-y-1.5 relative z-10">
          ${list.map((b) => {
            const hA = (b.holders || []).some((nm) => normName(nm) === pCtx.keyA);
            const hB = (b.holders || []).some((nm) => normName(nm) === pCtx.keyB);
            const whoHtml = hA && hB
              ? `<span class="px-1.5 py-0.5 rounded bg-white/10 text-[9.5px] font-bold text-white/80">Empate</span>`
              : hA
                ? `<span class="inline-flex items-center gap-1 text-[10.5px] font-bold" style="color:${colA};">${renderPlayerAvatarHtml(pCtx.playerA, 'w-4 h-4 text-[7.5px]')}<span>${esc(pCtx.playerA)}</span></span>`
                : hB
                  ? `<span class="inline-flex items-center gap-1 text-[10.5px] font-bold" style="color:${colB};">${renderPlayerAvatarHtml(pCtx.playerB, 'w-4 h-4 text-[7.5px]')}<span>${esc(pCtx.playerB)}</span></span>`
                  : `<span class="text-[10px] text-white/45">—</span>`;
            return `
              <div class="vs-medal-game-row">
                <div class="flex items-center justify-between gap-2">
                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5 min-w-0">
                      ${b.tier === 'gold' ? `<span class="star-glyph text-[10px] text-amber-400">★</span>` : `<span class="w-1.5 h-1.5 rounded-full bg-white/25 shrink-0"></span>`}
                      <span class="text-[11.5px] font-bold text-white truncate">${esc(b.title)}</span>
                    </div>
                    <div class="font-mono-num text-[9.5px] text-white/50 mt-0.5 truncate">${esc(b.valueLabel || b.subtitle || '')}</div>
                  </div>
                  <div class="shrink-0">${whoHtml}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="py-5 text-center text-xs text-white/55 relative z-10">
          Sin insignias en este filtro para ${esc(getCompactGameName(gameObj))}.
        </div>
      `;
    }

    const repartoEyebrow = gameObj
      ? `${getCompactGameName(gameObj)}${isGoldFilter ? ' · Oro' : (isPlayerFilter ? ` · ${focusPlayerName}` : '')}`
      : (isGoldFilter ? 'Insignias · Solo Oro' : (isPlayerFilter ? `Insignias · ${focusPlayerName}` : 'Insignias · Duelo'));

    const repartoTitle = gameObj
      ? (isGoldFilter ? 'Oros en Disputa' : 'Insignias en Disputa')
      : (isGoldFilter ? 'Reparto de Oros' : (isPlayerFilter ? `Juegos de ${focusPlayerName}` : 'Reparto por Juego'));

    const topCounterPillHtml = isPlayerFilter
      ? (() => {
          const ownRow = activeFilter === 'A' ? rowA : rowB;
          const ownCol = activeFilter === 'A' ? colA : colB;
          return `
            <span class="inline-flex items-center gap-1" style="color:${ownCol};">
              <span class="w-1.5 h-1.5 rounded-full" style="background:${ownCol};"></span>${ownRow.total}
            </span>
            ${!gameObj ? `<span class="vs-sep-dim">·</span><span class="text-white/65">${visibleGameCount}j</span>` : ''}
          `;
        })()
      : `
          <span class="inline-flex items-center gap-1" style="color:${colA};">
            <span class="w-1.5 h-1.5 rounded-full" style="background:${colA};"></span>${rowA.total}
          </span>
          <span class="vs-sep-dim">·</span>
          <span class="inline-flex items-center gap-1" style="color:${colB};">
            <span class="w-1.5 h-1.5 rounded-full" style="background:${colB};"></span>${rowB.total}
          </span>
        `;

    return `
      <div data-trophy-hall-swipe data-deck-len="${deck.length}"
        class="trophy-hall-hero stats-hero-swipe cover-sheen rounded-[26px] p-4 sm:p-5 text-white ${animCls}">
        <div class="flex items-center justify-between gap-2 mb-3 relative z-10">
          <div class="min-w-0">
            <div class="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] ${isGoldFilter ? 'text-amber-300/95' : 'text-emerald-300/90'}">
              ${gameObj
                ? `<span class="w-3.5 h-3.5 rounded flex items-center justify-center text-white" style="background:${gameObj.color};">${gameIconSvg(gameObj.icon, 'w-2.5 h-2.5')}</span>`
                : gameIconSvg('crown', 'w-3 h-3 text-amber-300 shrink-0')}
              <span>${esc(repartoEyebrow)}</span>
            </div>
            <h3 class="font-display text-base sm:text-lg font-extrabold leading-tight mt-0.5 truncate">
              ${esc(repartoTitle)}
            </h3>
          </div>
          <div class="flex items-center gap-2 shrink-0 px-2.5 py-1 rounded-full bg-white/[0.07] border border-white/12 font-mono-num text-[10.5px] font-bold">
            ${topCounterPillHtml}
          </div>
        </div>

        ${bodyHtml}
        ${pagerHtml}
      </div>
    `;
  }

  // ==================== SLIDE MEDALLERO (DUELO DE MEDALLAS EN VS / MEDALLERO GENERAL) ====================
  if (activeSlide.kind === 'medallero') {
    const totalAssigned = mRows.reduce((s, r) => s + (r.total || 0), 0) || 1;
    const allDistinctBadges = [
      ...(badgesData.globalBadges || []),
      ...(badgesData.gameSections || []).flatMap((s) => s.badges || []),
    ];
    const totalGolds = allDistinctBadges.filter((b) => b.tier === 'gold').length;
    const vitrinaOffset = isVs ? 2 : 1;

    const ordered = mRows.length >= 3
      ? [
          { row: mRows[1], pos: 2, slideIdx: vitrinaOffset + 1, cls: 'is-second', avCls: 'w-9 h-9 text-xs ring-2 ring-slate-300/60' },
          { row: mRows[0], pos: 1, slideIdx: vitrinaOffset + 0, cls: 'is-first',  avCls: 'w-11 h-11 text-sm ring-2 ring-amber-300/75' },
          { row: mRows[2], pos: 3, slideIdx: vitrinaOffset + 2, cls: 'is-third',  avCls: 'w-9 h-9 text-xs ring-2 ring-amber-600/60' },
        ]
      : [
          { row: mRows[0], pos: 1, slideIdx: vitrinaOffset + 0, cls: 'is-first',  avCls: 'w-11 h-11 text-sm ring-2 ring-amber-300/75' },
          { row: mRows[1], pos: 2, slideIdx: vitrinaOffset + 1, cls: 'is-second', avCls: 'w-9 h-9 text-xs ring-2 ring-slate-300/60' },
        ];

    const podiumHtml = `
      <div class="ranking-podium-grid ${mRows.length === 2 ? 'is-duo' : ''} relative z-10">
        ${ordered.map(({ row, pos, slideIdx, cls, avCls }) => {
          const pCol = getPlayerColor(row.name);
          const pDark = getPlayerColorOnDark(row.name);
          const pct = Math.round((row.total / totalAssigned) * 100);
          const otherCnt = Math.max(0, (row.total || 0) - (row.gold || 0));
          const isFocusedSlot = isPlayerFilter && normName(row.name) === focusPlayerKey;
          const subBreakdown = isVs && !gameObj
            ? `${row.globalCount || 0} glob. · ${row.gameCount || 0} jueg.`
            : `${pct}% del reparto`;
          return `
            <button type="button" data-action="jump-trophy-slide" data-idx="${slideIdx}"
              class="podium-slot ${cls} ${isFocusedSlot ? 'is-vs-focus' : ''} btn-tap" title="Ver vitrina de ${esc(row.name)}">
              <div class="mb-1.5 flex items-center justify-center">
                ${pos === 1
                  ? `<span class="podium-crown-halo" title="Líder del Joyero">${gameIconSvg('crown', 'w-3 h-3')}</span>`
                  : `<span class="podium-medal is-${pos}">#${pos}</span>`}
              </div>
              <span class="podium-avatar-glow" style="--glow-col:${pCol};">
                ${renderPlayerAvatarHtml(row.name, `${avCls} relative z-10`)}
              </span>
              <div class="mt-1.5 font-display text-xs font-extrabold text-white truncate max-w-full">${esc(row.name)}</div>
              <div class="mt-1 flex items-baseline justify-center gap-1">
                <span class="font-display ${pos === 1 ? 'text-2xl text-amber-300' : 'text-xl text-white'} font-extrabold tabular-nums leading-none">${row.total}</span>
                <span class="text-[9.5px] font-bold text-white/55">${isGoldFilter ? 'oro' : 'gem.'}</span>
              </div>
              <div class="mt-1.5 inline-flex items-center justify-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-extrabold tabular-nums whitespace-nowrap ${pos === 1 ? 'bg-amber-400/22 text-amber-200 border border-amber-300/35' : 'bg-white/10 text-white/80'}">
                <span style="color:${pos === 1 ? '#FDE047' : pDark};"><span class="star-glyph">★</span> ${row.gold} oro${!isGoldFilter && isVs && otherCnt > 0 ? ` · ${otherCnt} esp.` : ''}</span>
              </div>
              <div class="mt-1 text-[9.5px] font-bold text-white/50 tabular-nums whitespace-nowrap">${subBreakdown}</div>
            </button>
          `;
        }).join('')}
      </div>
    `;

    const barSegsHtml = mRows.slice(0, 6).map((row) => {
      const wPct = Math.max(4, Math.round((row.total / totalAssigned) * 100));
      return `<div class="vs-dom-seg" style="width:${wPct}%; background: linear-gradient(90deg, ${getPlayerColor(row.name)}, ${getPlayerColorOnDark(row.name)});" title="${esc(row.name)}: ${row.total} gemas"></div>`;
    }).join('');

    let vsMedalPulseHtml = '';
    if (isVs && mRows.length >= 2) {
      const topR = mRows[0];
      const secR = mRows[1];
      const diffMed = topR.total - secR.total;
      const diffGold = topR.gold - secR.gold;
      const advHtml = diffMed === 0
        ? `<span>Empate</span>`
        : isGoldFilter
          ? `<span class="inline-flex items-center gap-0.5">+${diffMed}<span class="star-glyph text-[9.5px]">★</span></span>`
          : `<span>+${diffMed}</span>${diffGold > 0 ? `<span class="text-white/50 font-semibold">·</span><span class="inline-flex items-center gap-0.5">+${diffGold}<span class="star-glyph text-[9.5px]">★</span></span>` : `<span class="text-white/60 font-semibold">gem.</span>`}`;

      let midLabel = 'Oros';
      let midHtml = `<span>${topR.gold} – ${secR.gold}</span>`;
      let fortLabel = 'Reparto';
      let fortHtml = `<span>${Math.round((topR.total / totalAssigned) * 100)}% – ${Math.round((secR.total / totalAssigned) * 100)}%</span>`;

      if (!gameObj) {
        const targetKey = isPlayerFilter ? focusPlayerKey : normName(topR.name);
        let dTop = 0, dSec = 0;
        let bestG = null;
        (badgesData.gameSections || []).forEach((sec) => {
          let cT = 0, cS = 0, cTarget = 0;
          (sec.badges || []).forEach((b) => {
            if (b.isTeamBadge) return;
            (b.holders || []).forEach((nm) => {
              const nk = normName(nm);
              if (nk === normName(topR.name)) cT++;
              else if (nk === normName(secR.name)) cS++;
              if (nk === targetKey) cTarget++;
            });
          });
          if (cT > cS) dTop++;
          else if (cS > cT) dSec++;
          if (cTarget > 0 && (!bestG || cTarget > bestG.cnt)) {
            bestG = { game: sec.game, cnt: cTarget };
          }
        });
        midLabel = 'Juegos dom.';
        midHtml = `<span>${dTop} – ${dSec}</span>`;
        fortLabel = 'Fortaleza';
        fortHtml = bestG ? renderDuelFortressValueHtml(bestG.game, bestG.cnt) : `<span>—</span>`;
      }

      vsMedalPulseHtml = `
        <div class="mt-3 league-pulse-grid relative z-10">
          <div class="league-pulse-item has-tone" style="--pulse-col:#FBBF24;">
            <div class="league-pulse-label">Ventaja</div>
            <div class="league-pulse-value text-amber-300">${advHtml}</div>
          </div>
          <div class="league-pulse-item has-tone" style="--pulse-col:#38BDF8;">
            <div class="league-pulse-label">${esc(midLabel)}</div>
            <div class="league-pulse-value" style="color:#7DD3FC;">${midHtml}</div>
          </div>
          <div class="league-pulse-item has-tone" style="--pulse-col:#34D399;">
            <div class="league-pulse-label">${esc(fortLabel)}</div>
            <div class="league-pulse-value text-emerald-300">${fortHtml}</div>
          </div>
        </div>
      `;
    }

    const restRowsHtml = !isVs && mRows.length > 3 ? `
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
            <div class="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-amber-300/90">
              ${gameIconSvg('crown', 'w-3 h-3 text-amber-300 shrink-0')}
              <span>${esc(medalSubLabel)}</span>
              ${gameObj ? `<span class="px-1.5 py-0.5 rounded bg-white/12 text-white/85 normal-case tracking-normal text-[9.5px] font-bold truncate">${esc(getCompactGameName(gameObj))}</span>` : ''}
            </div>
            <h3 class="font-display text-base sm:text-lg font-extrabold leading-tight mt-0.5 truncate">${esc(medalTitle)}</h3>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-white/12 border border-white/18 text-[11px] font-extrabold tabular-nums shrink-0">
            ${badgesData.totalBadgesCount} ${isGoldFilter ? (badgesData.totalBadgesCount === 1 ? 'oro' : 'oros') : (badgesData.totalBadgesCount === 1 ? 'gema' : 'gemas')}
          </span>
        </div>

        ${podiumHtml}

        <div class="mt-3.5 relative z-10">
          <div class="vs-dom-track">${barSegsHtml}</div>
          <div class="mt-1.5 flex items-center justify-between gap-2 text-[10.5px] text-white/70 tabular-nums">
            <span class="truncate">${totalAssigned > badgesData.totalBadgesCount ? `${totalAssigned} otorgadas (incl. empates)` : `${totalAssigned} ${isGoldFilter ? 'oros repartidos' : 'gemas repartidas'}`}</span>
            <span class="font-bold text-amber-200 shrink-0">${totalGolds} de Oro</span>
          </div>
        </div>

        ${vsMedalPulseHtml}
        ${restRowsHtml}
        ${pagerHtml}
      </div>
    `;
  }

  // ==================== SLIDES VITRINA PERSONAL DE CADA JUGADOR ====================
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
              <span>${isGoldFilter ? 'Estuche · Solo Oro' : 'Estuche de Gemas'}</span>
              <span class="px-1.5 py-0.5 rounded-md bg-white/12 text-white/85 text-[9px] tabular-nums leading-none">#${pos}</span>
            </div>
            <h3 class="font-display text-base sm:text-lg font-extrabold leading-tight truncate mt-0.5">${esc(row.name)}</h3>
            <div class="text-[10.5px] font-semibold text-white/70 tabular-nums">${row.total} ${isGoldFilter ? (row.total === 1 ? 'oro' : 'oros') : (row.total === 1 ? 'gema' : 'gemas')}${!isGoldFilter ? ` · ${row.gold} oro` : ''}</div>
          </div>
        </div>
        <span class="px-2.5 py-1 rounded-full bg-white/12 border border-white/18 text-[10.5px] font-extrabold tabular-nums shrink-0 whitespace-nowrap">
          ${row.showcase.length} ${row.showcase.length === 1 ? 'corte' : 'cortes'}
        </span>
      </div>

      ${buildVitrinaGridHtml(row, `${uidSeed}_p${pos}`)}

      <div class="mt-2.5 text-[10px] text-white/50 text-center relative z-10">
        Toca cualquier gema para ver dónde la conseguiste
      </div>

      ${pagerHtml}
    </div>
  `;
}

function updateTrophyHallPartial() {
  const slot = document.getElementById('trophy-hall-slot');
  if (!slot || !latestTrophyHallCtx) return;
  const uidSeed = `th_${Date.now().toString(36)}`;
  slot.innerHTML = buildTrophyHallCardHtml(
    latestTrophyHallCtx.badgesData,
    latestTrophyHallCtx.pCtx,
    uidSeed,
    latestTrophyHallCtx.gameObj || null,
    latestTrophyHallCtx.filterMode || 'all'
  );
  attachTrophyHallSwipe(slot);
}

function toggleVsMedalGroup(groupKey) {
  if (!latestTrophyHallCtx) return;
  const clean = String(groupKey || '');
  uiState.vsMedalGroupKey = uiState.vsMedalGroupKey === clean ? '' : clean;
  uiState.trophyHallDir = '';
  try { if (navigator.vibrate) navigator.vibrate(5); } catch (e) {}
  updateTrophyHallPartial();
}

function stepTrophyHallSlide(delta) {
  if (!latestTrophyHallCtx) return;
  const deck = getTrophyHallDeck(latestTrophyHallCtx.badgesData, latestTrophyHallCtx.pCtx, latestTrophyHallCtx.gameObj || null);
  const deckLen = deck.length;
  if (deckLen < 2) return;
  const cur = Math.max(0, Math.min(deckLen - 1, Number(uiState.trophyHallSlide) || 0));
  uiState.trophyHallSlide = (cur + delta + deckLen) % deckLen;
  uiState.trophyHallDir = delta > 0 ? 'right' : 'left';
  uiState.vsMedalGroupKey = '';
  try { if (navigator.vibrate) navigator.vibrate(7); } catch (e) {}
  updateTrophyHallPartial();
}

function jumpTrophyHallSlide(targetIdx) {
  if (!latestTrophyHallCtx) return;
  const deck = getTrophyHallDeck(latestTrophyHallCtx.badgesData, latestTrophyHallCtx.pCtx, latestTrophyHallCtx.gameObj || null);
  const deckLen = deck.length;
  if (deckLen < 2) return;
  const idx = Math.max(0, Math.min(deckLen - 1, Number(targetIdx) || 0));
  const cur = Math.max(0, Math.min(deckLen - 1, Number(uiState.trophyHallSlide) || 0));
  if (idx === cur) return;
  uiState.trophyHallDir = idx > cur ? 'right' : 'left';
  uiState.trophyHallSlide = idx;
  uiState.vsMedalGroupKey = '';
  try { if (navigator.vibrate) navigator.vibrate(7); } catch (e) {}
  updateTrophyHallPartial();
}

// =========================================================================
// RADIOGRAFÍA DEL DUELO (MODAL AMPLIADO AL TOCAR LA PLACA CENTRAL '7 - 9')
// =========================================================================
function openVsDuelDetailModal() {
  if (!latestVsHeroCtx) return;
  const { vsSummary, pCtx, gameObj, subset } = latestVsHeroCtx;
  const nameA = pCtx.playerA;
  const nameB = pCtx.playerB;
  const keyA = pCtx.keyA;
  const keyB = pCtx.keyB;
  const colA = getPlayerColor(nameA);
  const colB = getPlayerColor(nameB);
  const colADark = getPlayerColorOnDark(nameA);
  const colBDark = getPlayerColorOnDark(nameB);

  const sharedComp = [];
  (subset || []).forEach((m) => {
    if (getMatchScoringType(m) === 'coop') return;
    const h2h = evaluateHeadToHeadMatch(m, keyA, keyB);
    if (!h2h || h2h.kind !== 'duel') return;
    if (h2h.outcome === 'A' || h2h.outcome === 'B' || h2h.outcome === 'tie') {
      sharedComp.push({ match: m, h2h, chrono: matchChronoKey(m) });
    }
  });
  sharedComp.sort((a, b) => a.chrono.localeCompare(b.chrono));

  // Mejor racha histórica dentro de este duelo
  let bestStreakA = 0, bestStreakB = 0, curA = 0, curB = 0;
  let marginSum = 0, marginCnt = 0;
  const byGame = {};

  sharedComp.forEach(({ match, h2h }) => {
    if (h2h.outcome === 'A') { curA++; curB = 0; if (curA > bestStreakA) bestStreakA = curA; }
    else if (h2h.outcome === 'B') { curB++; curA = 0; if (curB > bestStreakB) bestStreakB = curB; }
    else { curA = 0; curB = 0; }

    const sA = h2h.pA?.score;
    const sB = h2h.pB?.score;
    if (sA !== null && sA !== undefined && sA !== '' && !isNaN(sA) && sB !== null && sB !== undefined && sB !== '' && !isNaN(sB)) {
      marginSum += Math.abs(Number(sA) - Number(sB));
      marginCnt++;
    }

    const g = getGameById(match.gameId);
    if (!byGame[match.gameId]) byGame[match.gameId] = { game: g, wA: 0, wB: 0, ties: 0, total: 0 };
    byGame[match.gameId].total++;
    if (h2h.outcome === 'A') byGame[match.gameId].wA++;
    else if (h2h.outcome === 'B') byGame[match.gameId].wB++;
    else byGame[match.gameId].ties++;
  });

  const bestStreakName = bestStreakA === 0 && bestStreakB === 0 ? '' : (bestStreakA >= bestStreakB ? nameA : nameB);
  const bestStreakVal = Math.max(bestStreakA, bestStreakB);
  const bestStreakHtml = bestStreakVal > 0
    ? `<span class="truncate text-white font-bold">${esc(bestStreakName)}</span><span class="shrink-0" style="color:#C4B5FD;">${bestStreakVal}V</span>`
    : `<span>—</span>`;

  let curStreakHtml = `<span>—</span>`;
  if (vsSummary.activeStreak) {
    curStreakHtml = `<span class="truncate text-white/85 font-bold">${esc(vsSummary.activeStreak.name)}</span><span class="shrink-0 text-amber-300">${vsSummary.activeStreak.count}V</span>`;
  } else if (sharedComp.length > 0) {
    const lo = sharedComp[sharedComp.length - 1].h2h.outcome;
    if (lo === 'A' || lo === 'B') {
      curStreakHtml = `<span class="truncate text-white/85 font-bold">${esc(lo === 'A' ? nameA : nameB)}</span><span class="shrink-0 text-amber-300">1V</span>`;
    } else {
      curStreakHtml = `<span class="text-white/70">Empate</span>`;
    }
  }

  const avgMarginTxt = marginCnt > 0 ? `${(marginSum / marginCnt).toFixed(1)} pts` : `${vsSummary.ties} emp.`;
  const avgMarginLbl = marginCnt > 0 ? 'Margen medio' : 'Empates';

  const last5 = sharedComp.slice(-5);
  const last5Html = last5.length > 0 ? `
    <div class="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-white/10">
      <span class="font-mono-num text-[9.5px] font-bold uppercase tracking-wider text-white/50">Últimos ${last5.length} cruces</span>
      <div class="flex items-center gap-1.5">
        ${last5.map(({ match, h2h }) => {
          const c = h2h.outcome === 'A' ? colADark : h2h.outcome === 'B' ? colBDark : 'rgba(255,255,255,0.38)';
          const lbl = h2h.outcome === 'A' ? nameA : h2h.outcome === 'B' ? nameB : 'Empate';
          return `<span class="w-3 h-3 rounded-full inline-block ring-1 ring-white/25" style="background:${c};" title="${esc(`${getCompactGameNameById(match.gameId, match.gameName)}: ${lbl}`)}"></span>`;
        }).join('')}
      </div>
    </div>
  ` : '';

  const territories = Object.values(byGame).sort((a, b) => (b.total - a.total) || (Math.abs(b.wA - b.wB) - Math.abs(a.wA - a.wB)));
  const territoriesHtml = !gameObj && territories.length > 0 ? `
    <div class="space-y-2">
      <div class="flex items-center justify-between px-0.5">
        <span class="font-mono-num text-[10px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/55">Territorios del duelo</span>
        <span class="font-mono-num text-[10px] font-semibold text-inkMuted dark:text-white/45">${territories.length} ${territories.length === 1 ? 'juego' : 'juegos'}</span>
      </div>
      <div class="vs-territory-grid">
        ${territories.map((t) => {
          const dec = Math.max(1, t.wA + t.wB);
          const pA = Math.round((t.wA / dec) * 100);
          const pB = 100 - pA;
          return `
            <button type="button" data-vs-modal-game="${esc(t.game.id)}"
              class="btn-tap vs-territory-cell" title="Filtrar duelo en ${esc(t.game.name)}">
              <div class="flex items-center justify-between gap-1.5 mb-1.5">
                <div class="flex items-center gap-1.5 min-w-0 flex-1">
                  <span class="w-4 h-4 rounded-md flex items-center justify-center text-white shrink-0" style="background:${t.game.color};">
                    ${gameIconSvg(t.game.icon, 'w-2.5 h-2.5')}
                  </span>
                  <span class="text-[11px] font-bold text-ink dark:text-white truncate">${esc(getCompactGameName(t.game))}</span>
                </div>
                <div class="flex items-center gap-0.5 font-mono-num text-[10.5px] font-extrabold shrink-0 tabular-nums">
                  <span style="color:${colA};">${t.wA}</span>
                  <span class="vs-sep-light">–</span>
                  <span style="color:${colB};">${t.wB}</span>
                </div>
              </div>
              <div class="vs-mini-split-track is-light">
                ${t.wA > 0 ? `<span style="width:${pA}%; background:${colA};"></span>` : ''}
                ${t.wB > 0 ? `<span style="width:${pB}%; background:${colB};"></span>` : ''}
              </div>
            </button>
          `;
        }).join('')}
      </div>
    </div>
  ` : '';

  const recentMatches = [...sharedComp].reverse().slice(0, 6);
  const recentHtml = recentMatches.length > 0 ? `
    <div class="space-y-2">
      <div class="flex items-center justify-between px-0.5">
        <span class="font-mono-num text-[10px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/55">Últimos enfrentamientos</span>
        <span class="font-mono-num text-[10px] font-semibold text-inkMuted dark:text-white/45">${recentMatches.length} recientes</span>
      </div>
      <div class="card-pro rounded-[18px] overflow-hidden vs-hairline-list">
        ${recentMatches.map(({ match, h2h }) => {
          const g = getGameById(match.gameId);
          const dTxt = formatDisplayDate(match.date, match.createdAtMs).replace(/\s+\d{4}$/, '');
          const sA = h2h.pA?.score;
          const sB = h2h.pB?.score;
          const hasSc = sA !== null && sA !== undefined && sA !== '' && !isNaN(sA) && sB !== null && sB !== undefined && sB !== '' && !isNaN(sB);
          const winName = h2h.outcome === 'A' ? nameA : h2h.outcome === 'B' ? nameB : 'Empate';
          const winCol = h2h.outcome === 'A' ? colA : h2h.outcome === 'B' ? colB : '#94A3B8';
          return `
            <div class="px-3.5 py-2.5 flex items-center justify-between gap-2.5">
              <div class="flex items-center gap-2 min-w-0 flex-1">
                <span class="w-2 h-2 rounded-full shrink-0" style="background:${winCol};"></span>
                <div class="min-w-0">
                  <div class="text-xs font-bold text-ink dark:text-white truncate">${esc(getCompactGameName(g))}</div>
                  <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/50 truncate">${esc(dTxt)} · ${esc(winName)}</div>
                </div>
              </div>
              <div class="font-mono-num text-xs font-extrabold tabular-nums shrink-0 flex items-center gap-1">
                ${hasSc
                  ? `<span style="color:${h2h.outcome === 'A' ? colA : ''};" class="${h2h.outcome === 'A' ? '' : 'text-inkMuted dark:text-white/55'}">${sA}</span><span class="vs-sep-light">–</span><span style="color:${h2h.outcome === 'B' ? colB : ''};" class="${h2h.outcome === 'B' ? '' : 'text-inkMuted dark:text-white/55'}">${sB}</span>`
                  : `<span class="px-2 py-0.5 rounded-md bg-black/[0.05] dark:bg-white/10 text-[10px] font-bold" style="color:${winCol};">${esc(winName)}</span>`}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  ` : '';

  const totalDec = Math.max(1, vsSummary.winsA + vsSummary.winsB);
  const pctA = Math.round((vsSummary.winsA / totalDec) * 100);
  const pctB = 100 - pctA;

  const bodyHtml = `
    <div class="space-y-4">
      <div class="rounded-[22px] p-4 text-white border border-white/10" style="background:#0C100F;">
        <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <div class="flex items-center gap-2 min-w-0">
            ${renderPlayerAvatarHtml(nameA, 'w-9 h-9 text-xs ring-2 ring-white/20')}
            <div class="min-w-0">
              <div class="font-display text-sm font-extrabold truncate">${esc(nameA)}</div>
              <div class="font-mono-num text-[10.5px] font-bold" style="color:${colADark};">${pctA}%</div>
            </div>
          </div>
          <div class="text-center px-2">
            <div class="font-display text-2xl font-extrabold tabular-nums leading-none flex items-center gap-1.5">
              <span style="color:${colADark};">${vsSummary.winsA}</span>
              <span class="text-white/35 text-sm">–</span>
              <span style="color:${colBDark};">${vsSummary.winsB}</span>
            </div>
            <div class="font-mono-num text-[9px] uppercase tracking-widest text-white/50 mt-1">${vsSummary.sharedCompPlays} ${vsSummary.sharedCompPlays === 1 ? 'duelo' : 'duelos'}</div>
          </div>
          <div class="flex items-center justify-end gap-2 min-w-0 text-right">
            <div class="min-w-0">
              <div class="font-display text-sm font-extrabold truncate">${esc(nameB)}</div>
              <div class="font-mono-num text-[10.5px] font-bold" style="color:${colBDark};">${pctB}%</div>
            </div>
            ${renderPlayerAvatarHtml(nameB, 'w-9 h-9 text-xs ring-2 ring-white/20')}
          </div>
        </div>

        <div class="mt-3.5 league-pulse-grid">
          <div class="league-pulse-item has-tone" style="--pulse-col:#FB923C;">
            <div class="league-pulse-label">Racha actual</div>
            <div class="league-pulse-value">${curStreakHtml}</div>
          </div>
          <div class="league-pulse-item has-tone" style="--pulse-col:#A78BFA;">
            <div class="league-pulse-label">Mejor racha</div>
            <div class="league-pulse-value">${bestStreakHtml}</div>
          </div>
          <div class="league-pulse-item has-tone" style="--pulse-col:#34D399;">
            <div class="league-pulse-label">${esc(avgMarginLbl)}</div>
            <div class="league-pulse-value text-emerald-300"><span>${esc(avgMarginTxt)}</span></div>
          </div>
        </div>

        ${last5Html}
      </div>

      ${territoriesHtml}
      ${recentHtml}
    </div>
  `;

  openModal({
    title: `Radiografía · ${nameA} vs ${nameB}`,
    subtitle: gameObj ? `Duelo directo en ${getCompactGameName(gameObj)}` : 'Momento, territorios y cruces recientes',
    bodyHtml,
    actions: [{ label: 'Cerrar' }],
  });

  const mb = document.getElementById('modal-body');
  if (mb) {
    mb.onclick = (e) => {
      const btn = e.target.closest('[data-vs-modal-game]');
      if (!btn) return;
      const gId = btn.dataset.vsModalGame;
      closeModal();
      uiState.statsFilterGame = gId || 'all';
      uiState.vsWaveFocusId = '';
      uiState.trophyHallSlide = 0;
      renderStatsTab();
    };
  }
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


// =========================================================================
// DIAL DE LUDOTECA — ANILLO SVG INTERACTIVO GIRATORIO (v5.5)
// =========================================================================
let latestDonutDialCtx = null;

function donutPolarToXY(cx, cy, r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function buildDonutRoundedArcPath(cx, cy, rIn, rOut, startDeg, endDeg, cornerR = 4.8) {
  const sweep = endDeg - startDeg;
  if (sweep >= 359.4) return null;
  if (sweep <= 0.4) return '';

  const thickness = rOut - rIn;
  const innerArcLen = ((sweep * Math.PI) / 180) * rIn;
  const cr = Math.min(cornerR, thickness * 0.46, innerArcLen * 0.42);
  const f = (n) => n.toFixed(2);

  if (cr < 0.85) {
    const p1 = donutPolarToXY(cx, cy, rOut, startDeg);
    const p2 = donutPolarToXY(cx, cy, rOut, endDeg);
    const p3 = donutPolarToXY(cx, cy, rIn, endDeg);
    const p4 = donutPolarToXY(cx, cy, rIn, startDeg);
    const la = sweep > 180 ? 1 : 0;
    return `M${f(p1.x)},${f(p1.y)} A${f(rOut)},${f(rOut)} 0 ${la} 1 ${f(p2.x)},${f(p2.y)} L${f(p3.x)},${f(p3.y)} A${f(rIn)},${f(rIn)} 0 ${la} 0 ${f(p4.x)},${f(p4.y)} Z`;
  }

  const daOut = (cr / rOut) * (180 / Math.PI);
  const daIn = (cr / rIn) * (180 / Math.PI);

  const oStart = donutPolarToXY(cx, cy, rOut, startDeg + daOut);
  const oEnd   = donutPolarToXY(cx, cy, rOut, endDeg - daOut);
  const rEndO  = donutPolarToXY(cx, cy, rOut - cr, endDeg);
  const rEndI  = donutPolarToXY(cx, cy, rIn + cr, endDeg);
  const iEnd   = donutPolarToXY(cx, cy, rIn, endDeg - daIn);
  const iStart = donutPolarToXY(cx, cy, rIn, startDeg + daIn);
  const rStI   = donutPolarToXY(cx, cy, rIn + cr, startDeg);
  const rStO   = donutPolarToXY(cx, cy, rOut - cr, startDeg);

  const cOE = donutPolarToXY(cx, cy, rOut, endDeg);
  const cIE = donutPolarToXY(cx, cy, rIn, endDeg);
  const cIS = donutPolarToXY(cx, cy, rIn, startDeg);
  const cOS = donutPolarToXY(cx, cy, rOut, startDeg);

  const laOut = (endDeg - startDeg - 2 * daOut) > 180 ? 1 : 0;
  const laIn  = (endDeg - startDeg - 2 * daIn) > 180 ? 1 : 0;

  return `M${f(oStart.x)},${f(oStart.y)} A${f(rOut)},${f(rOut)} 0 ${laOut} 1 ${f(oEnd.x)},${f(oEnd.y)} Q${f(cOE.x)},${f(cOE.y)} ${f(rEndO.x)},${f(rEndO.y)} L${f(rEndI.x)},${f(rEndI.y)} Q${f(cIE.x)},${f(cIE.y)} ${f(iEnd.x)},${f(iEnd.y)} A${f(rIn)},${f(rIn)} 0 ${laIn} 0 ${f(iStart.x)},${f(iStart.y)} Q${f(cIS.x)},${f(cIS.y)} ${f(rStI.x)},${f(rStI.y)} L${f(rStO.x)},${f(rStO.y)} Q${f(cOS.x)},${f(cOS.y)} ${f(oStart.x)},${f(oStart.y)} Z`;
}

function buildDonutStrokeArcPath(cx, cy, r, startDeg, endDeg) {
  const sweep = endDeg - startDeg;
  if (sweep <= 0.4) return '';
  if (sweep >= 359.2) {
    const pA = donutPolarToXY(cx, cy, r, 0);
    const pB = donutPolarToXY(cx, cy, r, 180);
    return `M${pA.x.toFixed(2)},${pA.y.toFixed(2)} A${r},${r} 0 1 1 ${pB.x.toFixed(2)},${pB.y.toFixed(2)} A${r},${r} 0 1 1 ${pA.x.toFixed(2)},${pA.y.toFixed(2)}`;
  }
  const p1 = donutPolarToXY(cx, cy, r, startDeg);
  const p2 = donutPolarToXY(cx, cy, r, endDeg);
  const la = sweep > 180 ? 1 : 0;
  return `M${p1.x.toFixed(2)},${p1.y.toFixed(2)} A${r},${r} 0 ${la} 1 ${p2.x.toFixed(2)},${p2.y.toFixed(2)}`;
}

function summarizeDonutDominance(matches, pCtx) {
  const isDirectDuel = pCtx?.mode === 'vs';
  const allowedKeys = pCtx?.allowedKeys || null;
  const winsByKey = {};
  let compTotal = 0;
  let coopTotal = 0;
  let coopWins = 0;

  (matches || []).forEach((m) => {
    if (getMatchScoringType(m) === 'coop') {
      coopTotal += 1;
      if (m.meta?.coopWon) coopWins += 1;
      return;
    }
    compTotal += 1;
    if (isDirectDuel) {
      const h2h = evaluateHeadToHeadMatch(m, pCtx.keyA, pCtx.keyB);
      if (h2h && h2h.kind === 'duel' && (h2h.outcome === 'A' || h2h.outcome === 'B')) {
        const winName = h2h.outcome === 'A' ? pCtx.playerA : pCtx.playerB;
        const wk = normName(winName);
        if (!winsByKey[wk]) winsByKey[wk] = { key: wk, name: winName, wins: 0, color: getPlayerColor(winName) };
        winsByKey[wk].wins += 1;
      }
      return;
    }
    (m.players || []).forEach((p) => {
      if (!p.winner) return;
      const nm = String(p.name || '').trim();
      const k = normName(nm);
      if (!k || (allowedKeys && !allowedKeys.has(k))) return;
      if (!winsByKey[k]) winsByKey[k] = { key: k, name: nm, wins: 0, color: getPlayerColor(nm) };
      winsByKey[k].wins += 1;
    });
  });

  const ranked = Object.values(winsByKey).sort((a, b) => (b.wins - a.wins) || a.name.localeCompare(b.name, 'es'));
  const totalWins = ranked.reduce((s, x) => s + x.wins, 0);

  if (totalWins > 0) {
    const shares = ranked.slice(0, 4).map((x) => ({
      name: x.name,
      wins: x.wins,
      color: x.color,
      pct: Math.round((x.wins / totalWins) * 100),
      label: `${x.wins}V`,
    }));
    const leader = ranked[0];
    const tiedTop = ranked.filter((x) => x.wins === leader.wins).length > 1;
    return {
      kind: 'comp',
      shares,
      leaderLabel: tiedTop ? `Empate (${leader.wins}V)` : `${leader.name} · ${leader.wins}V`,
    };
  }

  if (coopTotal > 0) {
    const losses = Math.max(0, coopTotal - coopWins);
    const shares = [];
    if (coopWins > 0) shares.push({ name: 'Superado', wins: coopWins, color: '#10B981', pct: Math.round((coopWins / coopTotal) * 100), label: `${coopWins}✓` });
    if (losses > 0) shares.push({ name: 'Derrota', wins: losses, color: '#D04E36', pct: Math.round((losses / coopTotal) * 100), label: `${losses}✕` });
    return {
      kind: 'coop',
      shares,
      leaderLabel: `Coop · ${Math.round((coopWins / coopTotal) * 100)}% éxito`,
    };
  }

  return { kind: 'none', shares: [], leaderLabel: '' };
}

function buildDonutRingModel(subset, mode, pCtx) {
  const cleanMode = (mode === 'hours' || mode === 'weight' || mode === 'tags') ? mode : 'plays';
  const totalPlays = subset.length;
  const totalMins = subset.reduce((s, m) => s + (Number(m.duration) || 0), 0);
  const totalHours = Number((totalMins / 60).toFixed(1));
  const uniqueGamesCount = new Set(subset.map((m) => m.gameId)).size;

  let rawItems = [];

  if (cleanMode === 'tags') {
    const tagBuckets = {};
    subset.forEach((m) => {
      const gObj = getGameById(m.gameId);
      const gTags = getGameTags(gObj);
      const primaryTags = gTags.length > 0 ? gTags : ['deduction'];
      const share = 1 / primaryTags.length;
      primaryTags.forEach((tid) => {
        const meta = getGameTagMeta(tid);
        if (!meta) return;
        if (!tagBuckets[tid]) {
          tagBuckets[tid] = {
            id: tid,
            label: meta.label,
            fullName: meta.label,
            color: meta.color,
            color2: meta.textLight || meta.color,
            icon: meta.icon || 'dice',
            matches: [],
            gameIds: new Set(),
            mins: 0,
          };
        }
        const bk = tagBuckets[tid];
        bk.matches.push(m);
        bk.gameIds.add(m.gameId);
        bk.mins += (Number(m.duration) || 0) * share;
      });
    });
    rawItems = Object.values(tagBuckets)
      .filter((t) => t.matches.length > 0)
      .sort((a, b) => (b.matches.length - a.matches.length) || a.label.localeCompare(b.label, 'es'))
      .map((t) => {
        const hrs = Number((t.mins / 60).toFixed(1));
        const dom = summarizeDonutDominance(t.matches, pCtx);
        return {
          id: t.id,
          isGame: false,
          label: t.label,
          fullName: t.fullName,
          color: t.color,
          color2: t.color2,
          icon: t.icon,
          count: t.matches.length,
          hours: hrs,
          value: t.matches.length,
          gamesCount: t.gameIds.size,
          dom,
        };
      });
  } else if (cleanMode === 'weight') {
    const tiers = {
      heavy:  { id: 'heavy',  label: 'Estrategia', fullName: 'Estrategia (×1.35)', color: '#B4451F', color2: '#7A2A10', icon: 'dragon', matches: [], gameIds: new Set(), mins: 0 },
      medium: { id: 'medium', label: 'Medio',      fullName: 'Medio (×1.0)',       color: '#2563EB', color2: '#1E3A8A', icon: 'hex',    matches: [], gameIds: new Set(), mins: 0 },
      light:  { id: 'light',  label: 'Ligero',     fullName: 'Ligero (×0.75)',     color: '#10B981', color2: '#047857', icon: 'dice',   matches: [], gameIds: new Set(), mins: 0 },
    };
    subset.forEach((m) => {
      const wk = getGameWeightKey(getGameById(m.gameId));
      const t = tiers[wk] || tiers.medium;
      t.matches.push(m);
      t.gameIds.add(m.gameId);
      t.mins += Number(m.duration) || 0;
    });
    rawItems = Object.values(tiers)
      .filter((t) => t.matches.length > 0)
      .sort((a, b) => b.matches.length - a.matches.length)
      .map((t) => {
        const hrs = Number((t.mins / 60).toFixed(1));
        const dom = summarizeDonutDominance(t.matches, pCtx);
        return {
          id: t.id,
          isGame: false,
          label: t.label,
          fullName: t.fullName,
          color: t.color,
          color2: t.color2,
          icon: t.icon,
          count: t.matches.length,
          hours: hrs,
          value: t.matches.length,
          gamesCount: t.gameIds.size,
          dom,
        };
      });
  } else {
    const byGame = {};
    subset.forEach((m) => {
      if (!byGame[m.gameId]) byGame[m.gameId] = { game: getGameById(m.gameId), matches: [], mins: 0 };
      byGame[m.gameId].matches.push(m);
      byGame[m.gameId].mins += Number(m.duration) || 0;
    });
    rawItems = Object.values(byGame).map((b) => {
      const hrs = Number((b.mins / 60).toFixed(1));
      const val = cleanMode === 'hours' ? (hrs > 0 ? hrs : 0.1) : b.matches.length;
      const dom = summarizeDonutDominance(b.matches, pCtx);
      return {
        id: b.game.id,
        isGame: true,
        game: b.game,
        label: getCompactGameName(b.game),
        fullName: b.game.name,
        color: b.game.color,
        color2: b.game.color2 || b.game.color,
        icon: b.game.icon,
        count: b.matches.length,
        hours: hrs,
        value: val,
        dom,
      };
    }).sort((a, b) => (cleanMode === 'hours' ? (b.hours - a.hours) || (b.count - a.count) : (b.count - a.count) || (b.hours - a.hours)));
  }

  const sumVal = rawItems.reduce((s, it) => s + (it.value || 0), 0) || 1;
  const gapDeg = rawItems.length > 1 ? (rawItems.length >= 12 ? 1.8 : 2.5) : 0;
  let cursor = 0;

  const items = rawItems.map((it, idx) => {
    const span = (it.value / sumVal) * 360;
    const rawStart = cursor;
    const rawEnd = idx === rawItems.length - 1 ? 360 : cursor + span;
    cursor = rawEnd;
    const pct = Math.max(1, Math.round((it.value / sumVal) * 100));
    const effGap = Math.min(gapDeg, Math.max(0, span - 3.2));
    const drawStart = rawStart + effGap / 2;
    const drawEnd = rawEnd - effGap / 2;
    const midDeg = (rawStart + rawEnd) / 2;
    const statShort = cleanMode === 'hours'
      ? `${it.hours}h`
      : `${it.count} (${pct}%)`;
    const centerVal = cleanMode === 'hours' ? `${it.hours}h` : `${pct}%`;
    const centerSub = (cleanMode === 'weight' || cleanMode === 'tags')
      ? `${it.count}p · ${it.gamesCount} ${it.gamesCount === 1 ? 'juego' : 'juegos'}`
      : (cleanMode === 'hours'
          ? `${it.count}p · ${pct}%`
          : `${it.count}p${it.hours > 0 ? ` · ${it.hours}h` : ''}`);

    return {
      ...it,
      idx,
      pct,
      rawStart,
      rawEnd,
      drawStart,
      drawEnd,
      midDeg,
      statShort,
      centerVal,
      centerSub,
    };
  });

  return {
    mode: cleanMode,
    totalPlays,
    totalHours,
    uniqueGamesCount,
    items,
    defaultVal: cleanMode === 'hours' ? `${totalHours}h` : String(totalPlays),
    defaultLbl: cleanMode === 'hours' ? 'en mesa' : (cleanMode === 'weight' ? 'por peso' : (cleanMode === 'tags' ? 'por tipo' : 'partidas')),
    defaultSub: cleanMode === 'weight'
      ? `${items.length} ${items.length === 1 ? 'nivel' : 'niveles'}`
      : (cleanMode === 'tags'
          ? `${items.length} ${items.length === 1 ? 'mecánica' : 'mecánicas'}`
          : `${uniqueGamesCount} ${uniqueGamesCount === 1 ? 'juego' : 'juegos'}`),
  };
}

function renderDonutInnerRingSvgHtml(item) {
  if (!item || !item.dom || !Array.isArray(item.dom.shares) || item.dom.shares.length === 0) return '';
  const shares = item.dom.shares;
  const totalW = shares.reduce((s, x) => s + x.wins, 0) || 1;
  const gap = shares.length > 1 ? 4.5 : 0;
  let cur = 0;
  return shares.map((sh) => {
    const span = (sh.wins / totalW) * 360;
    const sDeg = cur + gap / 2;
    const eDeg = cur + span - gap / 2;
    cur += span;
    const d = buildDonutStrokeArcPath(120, 120, 72.5, sDeg, eDeg);
    if (!d) return '';
    return `<path d="${d}" fill="none" stroke="${sh.color}" stroke-width="3.8" stroke-linecap="round" opacity="0.92" />`;
  }).join('');
}

function buildDonutCenterHudHtml(model, activeIdx) {
  const item = activeIdx >= 0 && activeIdx < model.items.length ? model.items[activeIdx] : null;
  if (!item) {
    return `
      <span class="font-display text-2xl font-extrabold text-ink dark:text-white tabular-nums leading-none">${esc(model.defaultVal)}</span>
      <span class="text-[10px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/60 mt-1">${esc(model.defaultLbl)}</span>
      <span class="text-[9.5px] font-semibold text-inkMuted/80 dark:text-white/45 mt-0.5 tabular-nums truncate max-w-full px-1">${esc(model.defaultSub)}</span>
      ${model.items.length > 1 ? `<span class="mt-1.5 px-2 py-0.5 rounded-full bg-black/[0.045] dark:bg-white/[0.07] text-[8.5px] font-bold text-inkMuted dark:text-white/50">Gira o toca</span>` : ''}
    `;
  }
  return `
    <span class="w-6 h-6 rounded-lg flex items-center justify-center text-white shadow-sm mb-1 shrink-0"
      style="background: linear-gradient(135deg, ${item.color}, ${item.color2}); box-shadow: 0 3px 10px -3px ${item.color}99;">
      ${gameIconSvg(item.icon, 'w-3 h-3')}
    </span>
    <span class="font-display text-xl font-extrabold tabular-nums leading-none" style="color:${item.color};">${esc(item.centerVal)}</span>
    <span class="text-[10px] font-extrabold text-ink dark:text-white mt-1 leading-tight truncate max-w-full px-1">${esc(item.label)}</span>
    <span class="text-[9px] font-semibold text-inkMuted dark:text-white/55 mt-0.5 tabular-nums truncate max-w-full px-1">${esc(item.centerSub)}</span>
  `;
}

function buildDonutFocusStripHtml(model, activeIdx) {
  const item = activeIdx >= 0 && activeIdx < model.items.length ? model.items[activeIdx] : null;
  if (!item) return '';
  const domShares = item.dom?.shares || [];
  const sharesHtml = domShares.length > 0 ? `
    <div class="flex flex-wrap items-center gap-1.5 mt-1.5">
      ${domShares.map((sh) => `
        <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-white/80 dark:bg-surfaceDark text-[10px] font-bold text-ink dark:text-white/90 border border-black/[0.06] dark:border-white/10 tabular-nums">
          <span class="w-2 h-2 rounded-full shrink-0" style="background:${sh.color};"></span>
          <span>${esc(sh.name)}</span>
          <strong style="color:${sh.color};">${esc(sh.label)}</strong>
        </span>
      `).join('')}
    </div>
  ` : '';

  return `
    <div class="donut-focus-strip anim-in" style="--df-col:${item.color};">
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${item.color};"></span>
            <span class="font-display text-xs font-extrabold text-ink dark:text-white truncate">${esc(item.fullName)}</span>
            <span class="text-[10.5px] font-extrabold tabular-nums shrink-0" style="color:${item.color};">${esc(item.statShort)}</span>
          </div>
          ${sharesHtml}
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          ${item.isGame ? `
            <button type="button" data-action="filter-stats-game" data-val="${esc(item.id)}"
              class="btn-tap px-2.5 py-1.5 rounded-xl text-white text-[10.5px] font-extrabold shadow-xs"
              style="background:${item.color};">
              Ver stats →
            </button>
          ` : ''}
          <button type="button" data-donut-reset="true"
            class="btn-tap w-7 h-7 rounded-xl bg-black/[0.06] dark:bg-white/10 text-inkMuted dark:text-white/70 text-[11px] font-extrabold flex items-center justify-center"
            title="Restablecer vista" aria-label="Restablecer">
            ✕
          </button>
        </div>
      </div>
    </div>
  `;
}

function buildDonutCardInnerHtml(subset, pCtx) {
  const model = buildDonutRingModel(subset, uiState.statsDonutMode, pCtx);
  const isDirectDuel = pCtx.mode === 'vs';
  const titleText = pCtx.mode === 'vs'
    ? (isDirectDuel ? 'Juegos jugados juntos' : 'Distribución comparada')
    : pCtx.mode === 'single'
      ? `Distribución de ${pCtx.playerA}`
      : 'Distribución de tu ludoteca';

  const selIdx = (uiState.statsDonutSelectedIdx >= 0 && uiState.statsDonutSelectedIdx < model.items.length)
    ? uiState.statsDonutSelectedIdx
    : -1;
  uiState.statsDonutSelectedIdx = selIdx;
  const activeItem = selIdx >= 0 ? model.items[selIdx] : null;
  const initialRot = activeItem ? -activeItem.midDeg : 0;

  const isExpanded = Boolean(uiState.statsDonutExpanded);
  const visibleLegend = isExpanded ? model.items : model.items.slice(0, 6);

  const slicesSvgHtml = model.items.length === 1
    ? `<circle cx="120" cy="120" r="91" fill="none" stroke="${model.items[0].color}" stroke-width="18" class="donut-arc is-active" data-donut-slice="0" style="cursor:pointer;" />`
    : model.items.map((it) => {
        const isAct = selIdx === it.idx;
        const isDim = selIdx >= 0 && !isAct;
        const dNormal = buildDonutRoundedArcPath(120, 120, 82, 100, it.drawStart, it.drawEnd, 4.8);
        const dActive = buildDonutRoundedArcPath(120, 120, 79.5, 103.5, it.drawStart, it.drawEnd, 5.4);
        return `
          <path data-donut-slice="${it.idx}" data-d-normal="${dNormal}" data-d-active="${dActive}"
            d="${isAct ? dActive : dNormal}"
            fill="${it.color}"
            class="donut-arc ${isAct ? 'is-active' : ''} ${isDim ? 'is-dimmed' : ''}"
            style="--arc-col:${it.color}; cursor:pointer;" />
        `;
      }).join('');

  return `
    <!-- Cabecera compacta con 3 lentes -->
    <div class="flex flex-wrap items-center justify-between gap-2 mb-3.5">
      <div class="min-w-0">
        <h3 class="font-display text-sm font-extrabold text-ink dark:text-white leading-tight">${esc(titleText)}</h3>
        <p class="text-[11px] text-inkMuted dark:text-white/55 mt-0.5">Arrastra el anillo o toca un juego para explorar</p>
      </div>
      <div class="seg-control bg-canvas dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/12 shrink-0" data-seg-id="donut-mode">
        <span class="seg-thumb seg-thumb-pine"></span>
        <button type="button" data-action="set-stats-donut-mode" data-val="plays" data-seg-active="${model.mode === 'plays' ? 'true' : 'false'}"
          class="seg-btn btn-tap px-2.5 py-1 rounded-lg text-[10.5px] font-extrabold ${model.mode === 'plays' ? 'text-white' : 'text-inkMuted dark:text-white/65'}">
          Partidas
        </button>
        <button type="button" data-action="set-stats-donut-mode" data-val="hours" data-seg-active="${model.mode === 'hours' ? 'true' : 'false'}"
          class="seg-btn btn-tap px-2.5 py-1 rounded-lg text-[10.5px] font-extrabold ${model.mode === 'hours' ? 'text-white' : 'text-inkMuted dark:text-white/65'}">
          Horas
        </button>
        <button type="button" data-action="set-stats-donut-mode" data-val="weight" data-seg-active="${model.mode === 'weight' ? 'true' : 'false'}"
          class="seg-btn btn-tap px-2.5 py-1 rounded-lg text-[10.5px] font-extrabold ${model.mode === 'weight' ? 'text-white' : 'text-inkMuted dark:text-white/65'}">
          Peso
        </button>
        <button type="button" data-action="set-stats-donut-mode" data-val="tags" data-seg-active="${model.mode === 'tags' ? 'true' : 'false'}"
          class="seg-btn btn-tap px-2.5 py-1 rounded-lg text-[10.5px] font-extrabold ${model.mode === 'tags' ? 'text-white' : 'text-inkMuted dark:text-white/65'}">
          Tipo
        </button>
      </div>
    </div>

    <div class="flex flex-col sm:flex-row items-center gap-4 sm:gap-5">
      <!-- Dial SVG Interactivo Giratorio -->
      <div class="donut-dial-stage shrink-0">
        <svg id="donut-dial-svg" class="donut-dial-svg w-full h-full block overflow-visible" viewBox="0 0 240 240" role="img" aria-label="Dial interactivo de distribución">
          <!-- Anillo base sutil -->
          <circle cx="120" cy="120" r="91" fill="none" stroke="currentColor" stroke-width="18" class="text-black/[0.04] dark:text-white/[0.05]" />

          <!-- Puntero magnético superior (12 en punto) -->
          <g id="donut-pointer" class="pointer-events-none" style="color:${activeItem ? activeItem.color : '#D48A17'};">
            <path d="M115,3.5 L125,3.5 L120,11 Z" fill="currentColor" />
            <circle cx="120" cy="2.6" r="1.9" fill="currentColor" opacity="0.5" />
          </g>

          <!-- Grupo giratorio de segmentos -->
          <g id="donut-rotator" class="donut-rotator" style="transform: rotate(${initialRot.toFixed(2)}deg);">
            ${slicesSvgHtml}
          </g>

          <!-- Sub-anillo interior de dominio por jugador (aparece al enfocar un juego/peso) -->
          <g id="donut-inner-ring" class="donut-inner-ring pointer-events-none ${activeItem ? 'is-visible' : ''}">
            <circle cx="120" cy="120" r="72.5" fill="none" stroke="currentColor" stroke-width="3.8" class="text-black/[0.05] dark:text-white/[0.07]" />
            <g id="donut-inner-arcs">${activeItem ? renderDonutInnerRingSvgHtml(activeItem) : ''}</g>
          </g>
        </svg>

        <!-- HUD Central Vivo (anclado por flexbox para no moverse al pulsar) -->
        <div class="donut-center-wrap">
          <button type="button" id="donut-center-hud" data-donut-reset="true"
            class="donut-center-hud btn-tap" style="width:124px;height:124px;" aria-label="Restablecer vista del anillo">
            ${buildDonutCenterHudHtml(model, selIdx)}
          </button>
        </div>
      </div>

      <!-- Columna derecha: Barra de foco + Leyenda con iconos -->
      <div class="flex-1 w-full min-w-0 space-y-2.5">
        <div id="donut-focus-slot">${buildDonutFocusStripHtml(model, selIdx)}</div>

        <div id="donut-legend-list" class="donut-legend-grid">
          ${visibleLegend.map((item) => {
            const isAct = selIdx === item.idx;
            const compactStat = model.mode === 'hours' ? `${item.hours}h` : `${item.count}·${item.pct}%`;
            return `
              <button type="button" data-donut-idx="${item.idx}"
                class="donut-legend-row is-compact btn-tap ${isAct ? 'is-highlighted' : ''}"
                style="--row-col:${item.color};">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="donut-legend-tile is-sm" style="background:${item.color}18; color:${item.color}; box-shadow: inset 0 0 0 1px ${item.color}26;">
                    ${gameIconSvg(item.icon, 'w-3 h-3')}
                  </span>
                  <div class="min-w-0 flex-1">
                    <div class="text-[11.5px] font-bold text-ink dark:text-white truncate leading-tight">${esc(item.label)}</div>
                    <div class="flex items-center gap-1.5 mt-1">
                      <div class="donut-bar-track is-inline flex-1">
                        <div class="donut-bar-fill" style="width:${Math.max(6, item.pct)}%; background:${item.color};"></div>
                      </div>
                      <span class="font-mono-num text-[9.5px] font-bold shrink-0 leading-none ${isAct ? '' : 'text-inkMuted dark:text-white/60'}"
                        style="${isAct ? `color:${item.color};` : ''}">
                        ${esc(compactStat)}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            `;
          }).join('')}
        </div>

        ${model.items.length > 6 ? `
          <div class="pt-0.5 text-center">
            <button type="button" data-action="toggle-donut-expand"
              class="btn-tap px-3 py-1 rounded-xl bg-canvas dark:bg-surfaceDarkAlt border border-black/[0.06] dark:border-white/10 text-[10.5px] font-extrabold text-inkMuted dark:text-white/75 tabular-nums">
              ${isExpanded ? 'Ver menos' : `Ver todos (${model.items.length})`}
            </button>
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

function attachDonutDialInteraction() {
  const card = document.getElementById('stats-donut-card');
  const svg = document.getElementById('donut-dial-svg');
  const rotator = document.getElementById('donut-rotator');
  if (!card || !svg || !rotator || !latestDonutDialCtx) return;

  const { subset, pCtx } = latestDonutDialCtx;
  const model = buildDonutRingModel(subset, uiState.statsDonutMode, pCtx);
  const items = model.items;
  if (items.length === 0) return;

  const centerHud = document.getElementById('donut-center-hud');
  const focusSlot = document.getElementById('donut-focus-slot');
  const innerRingG = document.getElementById('donut-inner-ring');
  const innerArcsG = document.getElementById('donut-inner-arcs');
  const pointerG = document.getElementById('donut-pointer');
  const sliceEls = Array.from(svg.querySelectorAll('[data-donut-slice]'));

  let selectedIdx = (uiState.statsDonutSelectedIdx >= 0 && uiState.statsDonutSelectedIdx < items.length)
    ? uiState.statsDonutSelectedIdx
    : -1;
  let currentRot = selectedIdx >= 0 ? -items[selectedIdx].midDeg : 0;

  const shortestTargetRot = (fromDeg, desiredModDeg) => {
    const curMod = ((fromDeg % 360) + 360) % 360;
    const targetMod = ((desiredModDeg % 360) + 360) % 360;
    let diff = targetMod - curMod;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    return fromDeg + diff;
  };

  const paintSelectionUi = (idx, { spinToTop = false, animateRot = true } = {}) => {
    selectedIdx = idx;
    uiState.statsDonutSelectedIdx = idx;
    const activeItem = idx >= 0 && idx < items.length ? items[idx] : null;

    if (spinToTop) {
      rotator.classList.toggle('is-dragging', !animateRot);
      currentRot = activeItem
        ? shortestTargetRot(currentRot, -activeItem.midDeg)
        : shortestTargetRot(currentRot, 0);
      rotator.style.transform = `rotate(${currentRot.toFixed(2)}deg)`;
    }

    sliceEls.forEach((el) => {
      const sIdx = Number(el.dataset.donutSlice);
      const isAct = idx === sIdx;
      const isDim = idx >= 0 && !isAct;
      el.classList.toggle('is-active', isAct);
      el.classList.toggle('is-dimmed', isDim);
      if (el.tagName.toLowerCase() === 'path' && el.dataset.dNormal && el.dataset.dActive) {
        el.setAttribute('d', isAct ? el.dataset.dActive : el.dataset.dNormal);
      }
    });

    card.querySelectorAll('#donut-legend-list [data-donut-idx]').forEach((row) => {
      const rIdx = Number(row.dataset.donutIdx);
      row.classList.toggle('is-highlighted', rIdx === idx);
    });

    if (pointerG) {
      pointerG.style.color = activeItem ? activeItem.color : '#D48A17';
    }
    if (innerRingG && innerArcsG) {
      innerRingG.classList.toggle('is-visible', Boolean(activeItem));
      innerArcsG.innerHTML = activeItem ? renderDonutInnerRingSvgHtml(activeItem) : '';
    }
    if (centerHud) {
      centerHud.innerHTML = buildDonutCenterHudHtml(model, idx);
    }
    if (focusSlot) {
      focusSlot.innerHTML = buildDonutFocusStripHtml(model, idx);
    }
  };

  const findSliceAtTop = (rotDeg) => {
    const topAngle = (((-rotDeg) % 360) + 360) % 360;
    for (let i = 0; i < items.length; i++) {
      if (topAngle >= items[i].rawStart && topAngle < items[i].rawEnd) return i;
    }
    return 0;
  };

  // Click en filas de leyenda y botones de reset
  card.onclick = (e) => {
    const resetBtn = e.target.closest('[data-donut-reset]');
    if (resetBtn) {
      if (selectedIdx !== -1) {
        try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
        paintSelectionUi(-1, { spinToTop: true, animateRot: true });
      }
      return;
    }
    const rowBtn = e.target.closest('[data-donut-idx]');
    if (rowBtn) {
      const rIdx = Number(rowBtn.dataset.donutIdx);
      const next = rIdx === selectedIdx ? -1 : rIdx;
      try { if (navigator.vibrate) navigator.vibrate(7); } catch (err) {}
      paintSelectionUi(next, { spinToTop: true, animateRot: true });
    }
  };

  // Física de Dial Giratorio con Pointer Events (móvil táctil + ratón)
  let dragging = false;
  let activePointerId = null;
  let startPtrAngle = 0;
  let startRotVal = 0;
  let startClientX = 0;
  let startClientY = 0;
  let hasMoved = false;
  let downSliceIdx = -1;

  const getPointerAngle = (clientX, clientY) => {
    const rect = svg.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  svg.addEventListener('pointerdown', (e) => {
    if (items.length <= 1) {
      const next = selectedIdx === 0 ? -1 : 0;
      paintSelectionUi(next, { spinToTop: false });
      return;
    }
    const hitSlice = e.target.closest('[data-donut-slice]');
    downSliceIdx = hitSlice ? Number(hitSlice.dataset.donutSlice) : -1;
    dragging = true;
    hasMoved = false;
    activePointerId = e.pointerId;
    startClientX = e.clientX;
    startClientY = e.clientY;
    startPtrAngle = getPointerAngle(e.clientX, e.clientY);
    startRotVal = currentRot;
    try { svg.setPointerCapture(e.pointerId); } catch (err) {}
  });

  svg.addEventListener('pointermove', (e) => {
    if (!dragging || e.pointerId !== activePointerId) return;
    const dist = Math.hypot(e.clientX - startClientX, e.clientY - startClientY);
    if (!hasMoved && dist < 6) return;

    if (!hasMoved) {
      hasMoved = true;
      rotator.classList.add('is-dragging');
    }

    let delta = getPointerAngle(e.clientX, e.clientY) - startPtrAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    currentRot = startRotVal + delta;
    rotator.style.transform = `rotate(${currentRot.toFixed(2)}deg)`;

    const underTop = findSliceAtTop(currentRot);
    if (underTop !== selectedIdx) {
      try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
      paintSelectionUi(underTop, { spinToTop: false });
    }
  });

  const finishSpin = (e) => {
    if (!dragging || e.pointerId !== activePointerId) return;
    dragging = false;
    try { svg.releasePointerCapture(e.pointerId); } catch (err) {}
    rotator.classList.remove('is-dragging');

    if (!hasMoved) {
      // Toque limpio sobre un segmento
      if (downSliceIdx >= 0) {
        const next = downSliceIdx === selectedIdx ? -1 : downSliceIdx;
        try { if (navigator.vibrate) navigator.vibrate(7); } catch (err) {}
        paintSelectionUi(next, { spinToTop: true, animateRot: true });
      }
      return;
    }

    // Imán suave hacia el centro del segmento activo en las 12 en punto
    const snappedIdx = findSliceAtTop(currentRot);
    paintSelectionUi(snappedIdx, { spinToTop: true, animateRot: true });
  };

  svg.addEventListener('pointerup', finishSpin);
  svg.addEventListener('pointercancel', finishSpin);
}

function updateStatsDonutPartial() {
  const card = document.getElementById('stats-donut-card');
  if (!card || !latestDonutDialCtx) { renderStatsTab(); return; }
  card.innerHTML = buildDonutCardInnerHtml(latestDonutDialCtx.subset, latestDonutDialCtx.pCtx);
  requestAnimationFrame(syncSegmentedControls);
  attachDonutDialInteraction();
}



// =========================================================================
// MOTOR SVG EDITORIAL DE EVOLUCIÓN DE PUNTOS (LIENZO ABIERTO + MARCADOR HERO — v5.8)
// =========================================================================
let latestPointsCardCtx = null;
let latestSingleEvoCtx = null;

function buildMonotoneSpline(pts) {
  const f = (n) => Number(n).toFixed(2);
  if (!Array.isArray(pts) || pts.length === 0) {
    return { pathD: '', evalY: () => 0 };
  }
  if (pts.length === 1) {
    return { pathD: `M${f(pts[0].x)},${f(pts[0].y)}`, evalY: () => pts[0].y };
  }

  const n = pts.length;
  const m = new Array(n).fill(0);
  if (n === 2) {
    const h = Math.max(1e-3, pts[1].x - pts[0].x);
    const dx = h / 2;
    const pathD = `M${f(pts[0].x)},${f(pts[0].y)} C${f(pts[0].x + dx)},${f(pts[0].y)} ${f(pts[1].x - dx)},${f(pts[1].y)} ${f(pts[1].x)},${f(pts[1].y)}`;
    const evalY = (x) => {
      const t = Math.max(0, Math.min(1, (x - pts[0].x) / h));
      const u = 1 - t;
      return u * u * u * pts[0].y + 3 * u * u * t * pts[0].y + 3 * u * t * t * pts[1].y + t * t * t * pts[1].y;
    };
    return { pathD, evalY };
  }

  const d = [];
  for (let i = 0; i < n - 1; i++) {
    const dx = Math.max(1e-3, pts[i + 1].x - pts[i].x);
    d.push((pts[i + 1].y - pts[i].y) / dx);
  }
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    m[i] = (d[i - 1] * d[i] <= 0) ? 0 : (d[i - 1] + d[i]) / 2;
  }
  for (let i = 0; i < n - 1; i++) {
    if (Math.abs(d[i]) < 1e-6) {
      m[i] = 0;
      m[i + 1] = 0;
    } else {
      const a = m[i] / d[i];
      const b = m[i + 1] / d[i];
      const h = Math.hypot(a, b);
      if (h > 3) {
        const tau = 3 / h;
        m[i] = tau * a * d[i];
        m[i + 1] = tau * b * d[i];
      }
    }
  }

  let pathD = `M${f(pts[0].x)},${f(pts[0].y)}`;
  for (let i = 0; i < n - 1; i++) {
    const dx = (pts[i + 1].x - pts[i].x) / 3;
    const cp1x = pts[i].x + dx;
    const cp1y = pts[i].y + m[i] * dx;
    const cp2x = pts[i + 1].x - dx;
    const cp2y = pts[i + 1].y - m[i + 1] * dx;
    pathD += ` C${f(cp1x)},${f(cp1y)} ${f(cp2x)},${f(cp2y)} ${f(pts[i + 1].x)},${f(pts[i + 1].y)}`;
  }

  const evalY = (x) => {
    if (x <= pts[0].x) return pts[0].y;
    if (x >= pts[n - 1].x) return pts[n - 1].y;
    let i = 0;
    while (i < n - 2 && x > pts[i + 1].x) i++;
    const h = Math.max(1e-3, pts[i + 1].x - pts[i].x);
    const t = Math.max(0, Math.min(1, (x - pts[i].x) / h));
    const t2 = t * t;
    const t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + t;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;
    return h00 * pts[i].y + h10 * h * m[i] + h01 * pts[i + 1].y + h11 * h * m[i + 1];
  };

  return { pathD, evalY };
}

function buildAdvantageRibbonSvgHtml(sA, sB, isLowestWins, isDark) {
  if (!sA || !sB || sA.pts.length < 2 || sB.pts.length < 2) return '';
  const xStart = Math.max(sA.pts[0].x, sB.pts[0].x);
  const xEnd = Math.min(sA.pts[sA.pts.length - 1].x, sB.pts[sB.pts.length - 1].x);
  if (xEnd - xStart < 2) return '';

  const steps = Math.max(60, Math.round((xEnd - xStart) / 4));
  const samples = [];
  for (let k = 0; k <= steps; k++) {
    const x = xStart + (k / steps) * (xEnd - xStart);
    const yA = sA.spline.evalY(x);
    const yB = sB.spline.evalY(x);
    const lead = isLowestWins ? (yA - yB) : (yB - yA);
    samples.push({ x, yA, yB, lead });
  }

  const runs = [];
  let curRun = null;

  const pushPointToRun = (leader, x, yA, yB) => {
    if (!curRun || curRun.leader !== leader) {
      curRun = { leader, pts: [] };
      runs.push(curRun);
    }
    curRun.pts.push({ x, yA, yB });
  };

  for (let k = 0; k < samples.length; k++) {
    const s = samples[k];
    const sign = Math.abs(s.lead) < 0.08 ? 0 : (s.lead > 0 ? 1 : -1);
    if (k > 0) {
      const prev = samples[k - 1];
      const prevSign = Math.abs(prev.lead) < 0.08 ? 0 : (prev.lead > 0 ? 1 : -1);
      if (prevSign !== 0 && sign !== 0 && prevSign !== sign) {
        const f = Math.abs(prev.lead) / (Math.abs(prev.lead) + Math.abs(s.lead));
        const cx = prev.x + f * (s.x - prev.x);
        const cy = prev.yA + f * (s.yA - prev.yA);
        if (curRun) curRun.pts.push({ x: cx, yA: cy, yB: cy });
        curRun = { leader: sign > 0 ? 'A' : 'B', pts: [{ x: cx, yA: cy, yB: cy }] };
        runs.push(curRun);
      }
    }
    if (sign !== 0) {
      pushPointToRun(sign > 0 ? 'A' : 'B', s.x, s.yA, s.yB);
    } else if (curRun) {
      curRun.pts.push({ x: s.x, yA: s.yA, yB: s.yB });
    }
  }

  const f2 = (n) => Number(n).toFixed(2);
  const fillOp = isDark ? '0.16' : '0.11';
  return runs.map((run) => {
    if (run.pts.length < 2) return '';
    const color = run.leader === 'A' ? sA.plotColor : sB.plotColor;
    const fwd = run.pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${f2(p.x)},${f2(p.yA)}`).join(' ');
    const bwd = [...run.pts].reverse().map((p) => `L${f2(p.x)},${f2(p.yB)}`).join(' ');
    return `<path d="${fwd} ${bwd} Z" fill="${color}" fill-opacity="${fillOp}" />`;
  }).join('');
}

function computeScoredGamesBuckets(subset, pCtx, mode = 'recent', maxMatchesPerGame = 5) {
  const scoredByGame = {};
  (subset || []).forEach((m) => {
    if (getMatchScoringType(m) !== 'points') return;
    const hasScore = (m.players || []).some((p) =>
      (!pCtx.allowedKeys || pCtx.allowedKeys.has(normName(p.name)))
      && p.score !== null && p.score !== undefined && !isNaN(p.score)
    );
    if (!hasScore) return;
    if (!scoredByGame[m.gameId]) scoredByGame[m.gameId] = [];
    scoredByGame[m.gameId].push(m);
  });

  const sortKeyAsc = (m) => `${String(m.date || '').slice(0, 10)}|${String(Number(m.createdAtMs) || 0).padStart(15, '0')}`;
  const buckets = Object.entries(scoredByGame).map(([gid, list]) => {
    const sortedAsc = [...list].sort((a, b) => sortKeyAsc(a).localeCompare(sortKeyAsc(b)));
    const latestMatch = sortedAsc[sortedAsc.length - 1];
    return {
      game: getGameById(gid),
      totalPlays: list.length,
      allMatchesAsc: sortedAsc,
      latestKey: sortKeyAsc(latestMatch),
      recentMatches: sortedAsc.slice(-maxMatchesPerGame),
    };
  });

  if (mode === 'top') {
    buckets.sort((a, b) => (b.totalPlays - a.totalPlays) || b.latestKey.localeCompare(a.latestKey));
  } else {
    buckets.sort((a, b) => b.latestKey.localeCompare(a.latestKey));
  }
  return buckets.slice(0, 3);
}

function formatShortAxisDate(m, idx) {
  const raw = String(m?.date || '').slice(0, 10);
  const parts = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (parts) {
    const d = Number(parts[3]);
    const mo = Number(parts[2]) - 1;
    if (mo >= 0 && mo < 12) return `${d} ${MONTHS_SHORT_ES[mo]}`;
  }
  return `#${idx + 1}`;
}

function buildEditorialScoreContentHtml({
  game,
  matches,
  allGameMatches,
  pCtx,
  scope = 'unified',
  focusPlayerKey = '',
  selectedMatchIdx = -1,
  anchorMatchIdx = -1,
  showVerTodo = true,
  animCls = '',
}) {
  if (!game || !Array.isArray(matches) || matches.length === 0) return '';

  const isDark = document.documentElement.classList.contains('dark');
  const isLowestWins = Boolean(game.lowestWins);
  const allowedKeys = pCtx?.allowedKeys || null;
  const gCol = game.color || '#227554';

  let playerList = [];
  if (pCtx?.mode === 'vs') {
    playerList = [pCtx.playerA, pCtx.playerB]
      .filter((nm) => matches.some((m) => (m.players || []).some((p) => normName(p.name) === normName(nm) && p.score !== null && p.score !== undefined && !isNaN(p.score))))
      .map((nm) => ({ name: nm, key: normName(nm) }));
  } else {
    const seen = new Map();
    matches.forEach((m) => {
      (m.players || []).forEach((p) => {
        const nm = String(p.name || '').trim();
        const k = normName(nm);
        if (!k || (allowedKeys && !allowedKeys.has(k))) return;
        if (p.score === null || p.score === undefined || isNaN(p.score)) return;
        if (!seen.has(k)) seen.set(k, { name: nm, key: k });
      });
    });
    playerList = Array.from(seen.values()).slice(0, 6);
  }
  if (playerList.length === 0) return '';

  let allTimeRecord = null;
  (allGameMatches || matches).forEach((m) => {
    (m.players || []).forEach((p) => {
      if (allowedKeys && !allowedKeys.has(normName(p.name))) return;
      if (p.score === null || p.score === undefined || isNaN(p.score)) return;
      const sc = Number(p.score);
      if (allTimeRecord === null || (isLowestWins ? sc < allTimeRecord : sc > allTimeRecord)) {
        allTimeRecord = sc;
      }
    });
  });

  const cleanFocusKey = focusPlayerKey && playerList.some((p) => p.key === focusPlayerKey) ? focusPlayerKey : '';
  const hasFocus = Boolean(cleanFocusKey);
  const selIdx = (selectedMatchIdx >= 0 && selectedMatchIdx < matches.length)
    ? selectedMatchIdx
    : (matches.length - 1);
  const hasRange = anchorMatchIdx >= 0 && anchorMatchIdx < matches.length && anchorMatchIdx !== selIdx;
  const rangeStartIdx = hasRange ? Math.min(anchorMatchIdx, selIdx) : -1;
  const rangeEndIdx = hasRange ? Math.max(anchorMatchIdx, selIdx) : -1;

  if (matches.length === 1) {
    const m = matches[0];
    const dLbl = formatDisplayDate(m.date, m.createdAtMs);
    const ranked = playerList
      .map((pl) => {
        const found = (m.players || []).find((p) => normName(p.name) === pl.key);
        const sc = found && found.score !== null && found.score !== undefined && !isNaN(found.score) ? Number(found.score) : null;
        return {
          ...pl,
          score: sc,
          winner: Boolean(found?.winner),
          plotColor: isDark ? getPlayerColorOnDark(pl.name) : getPlayerColor(pl.name),
          rawColor: getPlayerColor(pl.name),
        };
      })
      .filter((x) => x.score !== null)
      .sort((a, b) => isLowestWins ? (a.score - b.score) : (b.score - a.score));

    const maxBar = Math.max(1, ...ranked.map((x) => Math.abs(x.score)));
    return `
      <div class="space-y-3.5 ${animCls}">
        <div class="flex items-center justify-between gap-2 text-[11px] text-inkMuted dark:text-white/55 tabular-nums">
          <span>${esc(dLbl)}${allTimeRecord !== null ? ` · ★ ${isLowestWins ? 'Mín' : 'Récord'} ${allTimeRecord}` : ''}</span>
          ${showVerTodo ? `<button type="button" data-action="filter-stats-game" data-val="${esc(game.id)}" class="btn-tap font-extrabold hover:underline" style="color:${isDark ? '#34D399' : gCol};">Ver todo →</button>` : ''}
        </div>
        <div class="space-y-2.5">
          ${ranked.map((r) => {
            const pct = Math.max(12, Math.round((Math.abs(r.score) / maxBar) * 100));
            return `
              <div class="space-y-1">
                <div class="flex items-center justify-between gap-2 text-xs">
                  <div class="flex items-center gap-2 min-w-0">
                    ${renderPlayerAvatarHtml(r.name, 'w-5 h-5 text-[8.5px] ring-1 ring-white/25')}
                    <span class="font-extrabold text-ink dark:text-white truncate">${esc(r.name)}</span>
                    ${r.winner ? `<span class="text-goldBrand dark:text-amber-300 text-[11px]">★</span>` : ''}
                  </div>
                  <span class="font-display text-sm font-extrabold tabular-nums" style="color:${r.plotColor};">${r.score} pts</span>
                </div>
                <div class="h-2.5 w-full rounded-full bg-black/[0.06] dark:bg-white/10 overflow-hidden">
                  <div class="h-full rounded-full transition-all duration-500" style="width:${pct}%; background: linear-gradient(90deg, ${r.rawColor}, ${r.plotColor});"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  const W = 340;
  const H = 172;
  const xPad = matches.length <= 3 ? 28 : 20;
  const xLeft = xPad;
  const xRight = W - xPad;
  const yTop = 30;
  const yBottom = 136;
  const plotH = yBottom - yTop;
  const colXs = matches.map((_, idx) =>
    xLeft + (idx / (matches.length - 1)) * (xRight - xLeft)
  );

  const allScores = [];
  const series = playerList.map((pl) => {
    const pts = [];
    matches.forEach((m, mIdx) => {
      const found = (m.players || []).find((p) => normName(p.name) === pl.key);
      if (found && found.score !== null && found.score !== undefined && !isNaN(found.score)) {
        const val = Number(found.score);
        allScores.push(val);
        pts.push({ mIdx, x: colXs[mIdx], val, winner: Boolean(found.winner) });
      }
    });
    const rawColor = getPlayerColor(pl.name);
    return {
      ...pl,
      rawColor,
      plotColor: isDark ? getPlayerColorOnDark(pl.name) : rawColor,
      pts,
    };
  });

  const minRaw = allScores.length ? Math.min(...allScores) : 0;
  const maxRaw = allScores.length ? Math.max(...allScores) : 10;
  const span = maxRaw - minRaw;
  const pad = span > 0 ? Math.max(1, span * 0.18) : Math.max(2, Math.abs(maxRaw) * 0.18 || 2);
  const yMinVal = minRaw - pad;
  const yMaxVal = maxRaw + pad;
  const valToY = (v) => yBottom - ((v - yMinVal) / Math.max(1e-6, yMaxVal - yMinVal)) * plotH;

  series.forEach((s) => {
    s.pts.forEach((pt) => { pt.y = valToY(pt.val); });
    s.spline = buildMonotoneSpline(s.pts);
  });

  const selMatch = matches[selIdx];
  const selDateLbl = formatShortAxisDate(selMatch, selIdx).toUpperCase();

  let heroScoreHtml = '';
  const totalGamePlays = (allGameMatches || matches).length;
  const topRightActionHtml = showVerTodo
    ? `<button type="button" data-action="filter-stats-game" data-val="${esc(game.id)}" class="btn-tap text-[11px] font-extrabold normal-case tracking-normal hover:underline shrink-0" style="color:${isDark ? '#34D399' : gCol};">Ver todo →</button>`
    : `<span class="text-[10.5px] font-semibold text-inkMuted/75 dark:text-white/45 normal-case tracking-normal tabular-nums shrink-0">Últimas ${matches.length} de ${totalGamePlays}p</span>`;

  if (hasRange) {
    const dStartLbl = formatShortAxisDate(matches[rangeStartIdx], rangeStartIdx);
    const dEndLbl = formatShortAxisDate(matches[rangeEndIdx], rangeEndIdx);
    const rangeEntries = series
      .filter((s) => !hasFocus || s.key === cleanFocusKey)
      .map((s) => {
        const pStart = s.pts.find((p) => p.mIdx === rangeStartIdx);
        const pEnd = s.pts.find((p) => p.mIdx === rangeEndIdx);
        const diff = (pStart && pEnd) ? (pEnd.val - pStart.val) : null;
        return { ...s, diff, endVal: pEnd ? pEnd.val : null };
      });

    const isSymRange = !hasFocus && rangeEntries.length === 2;
    const renderRangeChip = (dVal) => {
      const isGood = dVal !== null && (isLowestWins ? dVal < 0 : dVal > 0);
      const dChipCls = dVal === null || dVal === 0 ? 'is-flat' : (isGood ? 'is-pos' : 'is-neg');
      const dTxt = dVal === null ? '—' : (dVal > 0 ? `+${dVal}` : `${dVal}`);
      return `<span class="rating-delta-chip is-lg ${dChipCls}">${dTxt}</span>`;
    };

    heroScoreHtml = `
      <div class="pts-hero-head">
        <div class="flex items-center justify-between gap-2 text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55 tabular-nums">
          <span>Tramo ${esc(dStartLbl)} → ${esc(dEndLbl)}</span>
          <button type="button" data-action="clear-pts-range" data-scope="${esc(scope)}"
            class="btn-tap px-2 py-0.5 rounded-md bg-black/[0.05] dark:bg-white/10 text-ink dark:text-white text-[10px] font-extrabold normal-case tracking-normal">
            Salir tramo ✕
          </button>
        </div>
        ${isSymRange ? `
          <div class="pts-duel-board mt-2">
            <div class="pts-duel-side is-left">
              <span class="pts-duel-dot" style="background:${rangeEntries[0].plotColor};"></span>
              <span class="pts-duel-name" style="color:${rangeEntries[0].plotColor};">${esc(rangeEntries[0].name)}</span>
              ${renderRangeChip(rangeEntries[0].diff)}
            </div>
            <span class="pts-duel-divider" aria-hidden="true"></span>
            <div class="pts-duel-side is-right">
              ${renderRangeChip(rangeEntries[1].diff)}
              <span class="pts-duel-name" style="color:${rangeEntries[1].plotColor};">${esc(rangeEntries[1].name)}</span>
              <span class="pts-duel-dot" style="background:${rangeEntries[1].plotColor};"></span>
            </div>
          </div>
        ` : `
          <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 mt-1.5">
            ${rangeEntries.map((r) => `
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="pts-duel-dot" style="background:${r.plotColor};"></span>
                <span class="font-display text-base sm:text-lg font-extrabold truncate" style="color:${r.plotColor};">${esc(r.name)}</span>
                ${renderRangeChip(r.diff)}
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;
  } else if (hasFocus) {
    const focSeries = series.find((s) => s.key === cleanFocusKey);
    const selPt = focSeries?.pts.find((p) => p.mIdx === selIdx);
    const vals = (focSeries?.pts || []).map((p) => p.val);
    const avgV = vals.length > 0 ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : '—';
    const bestV = vals.length > 0 ? (isLowestWins ? Math.min(...vals) : Math.max(...vals)) : '—';

    heroScoreHtml = `
      <div class="pts-hero-head">
        <div class="flex items-center justify-between gap-2 text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55 tabular-nums">
          <span>${esc(selDateLbl)} · ${esc(focSeries.name)}</span>
          <span class="normal-case tracking-normal font-bold tabular-nums">Media ${avgV} · ${isLowestWins ? 'Mín' : 'Máx'} ${bestV}</span>
        </div>
        <div class="flex items-baseline justify-between gap-2 mt-1.5">
          <div class="flex items-baseline gap-2 min-w-0">
            <span class="pts-duel-dot self-center" style="background:${focSeries.plotColor};"></span>
            <span class="font-display text-2xl font-extrabold tabular-nums leading-none" style="color:${focSeries.plotColor};">
              ${selPt ? selPt.val : '—'}
            </span>
            <span class="text-xs font-extrabold text-ink dark:text-white truncate">${esc(focSeries.name)}</span>
          </div>
          ${selPt?.winner ? `<span class="px-2 py-0.5 rounded-full bg-amber-500/14 text-amber-800 dark:text-amber-300 text-[10.5px] font-extrabold shrink-0">★ Ganador</span>` : ''}
        </div>
      </div>
    `;
  } else if (series.length === 2) {
    // Marcador estrictamente simétrico alrededor del eje central (v8.1):
    // ● Raquel  119  |  144 ★  Sebas ●   (margen +25 en la fila superior sin romper simetría)
    const leftS = series[0];
    const rightS = series[1];
    const leftPt = leftS.pts.find((p) => p.mIdx === selIdx) || null;
    const rightPt = rightS.pts.find((p) => p.mIdx === selIdx) || null;
    const lVal = leftPt ? leftPt.val : null;
    const rVal = rightPt ? rightPt.val : null;

    let leftWins = Boolean(leftPt?.winner);
    let rightWins = Boolean(rightPt?.winner);
    if (!leftWins && !rightWins && lVal !== null && rVal !== null && lVal !== rVal) {
      leftWins = isLowestWins ? (lVal < rVal) : (lVal > rVal);
      rightWins = !leftWins;
    }

    const margin = (lVal !== null && rVal !== null) ? Math.abs(lVal - rVal) : null;
    const marginBadgeHtml = margin === 0
      ? `<span class="pts-margin-tag">Empate</span>`
      : (margin !== null && margin > 0 ? `<span class="pts-margin-tag">+${margin}</span>` : '');

    // Micro-barra proporcional de 3px debajo del marcador
    let pulseBarHtml = '';
    if (lVal !== null && rVal !== null) {
      const aPos = Math.max(0, lVal);
      const bPos = Math.max(0, rVal);
      const tot = aPos + bPos;
      const rawLeftPct = tot > 0 ? (aPos / tot) * 100 : 50;
      const leftPct = Math.max(16, Math.min(84, Math.round(rawLeftPct)));
      const rightPct = 100 - leftPct;
      pulseBarHtml = `
        <div class="pts-duel-pulse" aria-hidden="true">
          <span class="pts-duel-pulse-seg" style="width:${leftPct}%; background:${leftS.plotColor}; opacity:${leftWins || !rightWins ? 0.92 : 0.40};"></span>
          <span class="pts-duel-pulse-seg" style="width:${rightPct}%; background:${rightS.plotColor}; opacity:${rightWins || !leftWins ? 0.92 : 0.40};"></span>
        </div>
      `;
    }

    heroScoreHtml = `
      <div class="pts-hero-head">
        <div class="flex items-center justify-between gap-2 text-[10.5px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/55 font-mono-num">
          <div class="flex items-center gap-2 min-w-0">
            <span class="truncate">${esc(selDateLbl)} · Partida #${selIdx + 1}</span>
            ${marginBadgeHtml}
          </div>
          ${topRightActionHtml}
        </div>
        <div class="pts-duel-board mt-2.5">
          <div class="pts-duel-side is-left">
            <span class="pts-duel-dot" style="background:${leftS.plotColor};"></span>
            <span class="pts-duel-name" style="color:${leftS.plotColor};">${esc(leftS.name)}</span>
            ${leftWins ? `<span class="pts-win-star" aria-label="Ganador">★</span>` : ''}
            <span class="pts-duel-score ${leftWins ? 'is-winner' : 'is-runner'}">${lVal !== null ? lVal : '—'}</span>
          </div>
          <span class="pts-duel-divider" aria-hidden="true"></span>
          <div class="pts-duel-side is-right">
            <span class="pts-duel-score ${rightWins ? 'is-winner' : 'is-runner'}">${rVal !== null ? rVal : '—'}</span>
            ${rightWins ? `<span class="pts-win-star" aria-label="Ganador">★</span>` : ''}
            <span class="pts-duel-name" style="color:${rightS.plotColor};">${esc(rightS.name)}</span>
            <span class="pts-duel-dot" style="background:${rightS.plotColor};"></span>
          </div>
        </div>
        ${pulseBarHtml}
      </div>
    `;
  } else {
    const selScores = series
      .map((s) => {
        const pt = s.pts.find((p) => p.mIdx === selIdx);
        return {
          key: s.key,
          name: s.name,
          plotColor: s.plotColor,
          score: pt ? pt.val : null,
          winner: Boolean(pt?.winner),
        };
      })
      .filter((x) => x.score !== null)
      .sort((a, b) => isLowestWins ? (a.score - b.score) : (b.score - a.score));

    const margin = selScores.length >= 2 ? Math.abs(selScores[0].score - selScores[1].score) : null;

    heroScoreHtml = `
      <div class="pts-hero-head">
        <div class="flex items-center justify-between gap-2 text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55 tabular-nums">
          <span>${esc(selDateLbl)} · Partida #${selIdx + 1}</span>
          <div class="flex items-center gap-2 shrink-0">
            ${margin !== null && margin > 0 ? `<span class="px-2 py-0.5 rounded-full bg-amber-500/14 text-amber-800 dark:text-amber-300 text-[10px] font-extrabold normal-case tracking-normal tabular-nums">+${margin}</span>` : ''}
            ${topRightActionHtml}
          </div>
        </div>
        <div class="flex flex-wrap items-baseline justify-between gap-x-3.5 gap-y-1.5 mt-1.5">
          ${selScores.map((it, idx) => {
            const isLead = it.winner || (idx === 0 && !selScores.some((x) => x.winner));
            return `
              <div class="flex items-baseline gap-1.5 min-w-0">
                <span class="pts-duel-dot self-center" style="background:${it.plotColor};"></span>
                <span class="font-display text-base sm:text-lg font-extrabold tabular-nums leading-none">
                  <span style="color:${it.plotColor};">${esc(it.name)}</span>
                  <span class="ml-1 ${isLead ? 'text-ink dark:text-white' : 'text-ink/70 dark:text-white/70'}">${it.score}</span>
                </span>
                ${it.winner ? `<span class="text-goldBrand dark:text-amber-300 text-[11px] leading-none">★</span>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  let rangeBandSvg = '';
  if (hasRange) {
    const rx = colXs[rangeStartIdx];
    const rw = Math.max(4, colXs[rangeEndIdx] - colXs[rangeStartIdx]);
    rangeBandSvg = `
      <rect x="${rx.toFixed(1)}" y="14" width="${rw.toFixed(1)}" height="${(yBottom - 14).toFixed(1)}" rx="10"
        fill="${gCol}" fill-opacity="${isDark ? '0.16' : '0.085'}" class="pointer-events-none" />
    `;
  }

  let recordLineSvg = '';
  if (allTimeRecord !== null && allTimeRecord >= yMinVal && allTimeRecord <= yMaxVal) {
    const ry = valToY(allTimeRecord);
    // Coloca la etiqueta en el lado libre para evitar cualquier colisión con los nodos de la curva
    const rightCrowded = series.some((s) => s.pts.some((pt) => pt.x >= W * 0.54 && Math.abs(pt.y - ry) < 22));
    const leftCrowded = series.some((s) => s.pts.some((pt) => pt.x <= W * 0.46 && Math.abs(pt.y - ry) < 22));
    const placeLeft = rightCrowded && !leftCrowded;
    const recText = `★ ${isLowestWins ? 'Mín' : 'Récord'} ${allTimeRecord}`;
    const pillW = Math.max(58, recText.length * 5.6 + 10);
    const recLabelY = (rightCrowded && leftCrowded) ? Math.max(13, ry - 13) : Math.max(13, ry - 7);
    const textX = placeLeft ? 10 : (W - 10);
    const anchor = placeLeft ? 'start' : 'end';
    const rectX = placeLeft ? 6 : (W - 6 - pillW);
    recordLineSvg = `
      <g class="pointer-events-none">
        <line x1="6" y1="${ry.toFixed(1)}" x2="${W - 6}" y2="${ry.toFixed(1)}"
          stroke="${isDark ? 'rgba(251,191,36,0.38)' : 'rgba(212,138,23,0.42)'}" stroke-width="1.1" stroke-dasharray="3.5 3.5" />
        <rect x="${rectX.toFixed(1)}" y="${(recLabelY - 10.5).toFixed(1)}" width="${pillW.toFixed(1)}" height="14" rx="4"
          fill="var(--pts-node-bg)" fill-opacity="0.88" />
        <text x="${textX.toFixed(1)}" y="${recLabelY.toFixed(1)}" text-anchor="${anchor}"
          fill="${isDark ? '#FCD34D' : '#92400E'}" font-size="9.5" font-weight="800"
          font-family="Manrope, -apple-system, sans-serif">
          ${recText}
        </text>
      </g>
    `;
  }

  const activeCx = colXs[selIdx];
  const cursorLineSvg = `
    <line x1="${activeCx.toFixed(1)}" y1="16" x2="${activeCx.toFixed(1)}" y2="${yBottom + 4}"
      stroke="${isDark ? 'rgba(255,255,255,0.28)' : 'rgba(20,36,30,0.22)'}" stroke-width="1" stroke-dasharray="2.5 2.5" class="pointer-events-none" />
  `;

  const useAdvantageRibbon = !hasFocus && series.length === 2 && series[0].pts.length >= 2 && series[1].pts.length >= 2;
  const ribbonSvg = useAdvantageRibbon
    ? buildAdvantageRibbonSvgHtml(series[0], series[1], isLowestWins, isDark)
    : '';

  const uidBase = `ep58_${scope}_${game.id.replace(/[^a-z0-9]/gi, '')}_${matches.length}`;
  const defsHtml = !useAdvantageRibbon ? series.map((s, idx) => {
    const isFoc = hasFocus && s.key === cleanFocusKey;
    const topOp = isFoc ? (isDark ? '0.24' : '0.15') : (hasFocus ? '0.02' : (isDark ? '0.12' : '0.08'));
    return `
      <linearGradient id="${uidBase}_g${idx}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${s.plotColor}" stop-opacity="${topOp}" />
        <stop offset="100%" stop-color="${s.plotColor}" stop-opacity="0" />
      </linearGradient>
    `;
  }).join('') : '';

  const orderedSeries = [...series].sort((a, b) => {
    const af = hasFocus && a.key === cleanFocusKey ? 1 : 0;
    const bf = hasFocus && b.key === cleanFocusKey ? 1 : 0;
    return af - bf;
  });

  const curvesSvg = orderedSeries.map((s) => {
    const sIdx = series.indexOf(s);
    const isFoc = hasFocus && s.key === cleanFocusKey;
    const isDim = hasFocus && !isFoc;
    const curveD = s.spline.pathD;
    const areaD = (!useAdvantageRibbon && s.pts.length >= 2)
      ? `${curveD} L${s.pts[s.pts.length - 1].x.toFixed(2)},${yBottom.toFixed(2)} L${s.pts[0].x.toFixed(2)},${yBottom.toFixed(2)} Z`
      : '';

    const nodesHtml = s.pts.map((pt) => {
      const isSelPt = pt.mIdx === selIdx;
      const isAnchorPt = hasRange && pt.mIdx === anchorMatchIdx;
      const isInRange = hasRange && pt.mIdx >= rangeStartIdx && pt.mIdx <= rangeEndIdx;
      if (isSelPt || isAnchorPt) {
        return `
          <g>
            <circle cx="${pt.x.toFixed(2)}" cy="${pt.y.toFixed(2)}" r="8.5" fill="${s.plotColor}" fill-opacity="${isDark ? '0.24' : '0.16'}" />
            <circle cx="${pt.x.toFixed(2)}" cy="${pt.y.toFixed(2)}" r="4.6" fill="var(--pts-node-bg)" stroke="${s.plotColor}" stroke-width="2.5" />
            <circle cx="${pt.x.toFixed(2)}" cy="${pt.y.toFixed(2)}" r="1.8" fill="${s.plotColor}" />
          </g>
        `;
      }
      return `
        <circle cx="${pt.x.toFixed(2)}" cy="${pt.y.toFixed(2)}" r="${isInRange ? '3.2' : '2.5'}"
          fill="${s.plotColor}" fill-opacity="${isInRange ? '0.95' : '0.55'}" />
      `;
    }).join('');

    return `
      <g style="opacity:${isDim ? 0.16 : 1}; transition: opacity 0.2s ease;">
        ${areaD ? `<path d="${areaD}" fill="url(#${uidBase}_g${sIdx})" />` : ''}
        ${s.pts.length >= 2 ? `
          <path d="${curveD}" fill="none" stroke="${s.plotColor}" stroke-width="${isFoc ? 7 : 5.5}" stroke-opacity="${isDark ? 0.16 : 0.08}" stroke-linecap="round" stroke-linejoin="round" />
          <path d="${curveD}" fill="none" stroke="${s.plotColor}" stroke-width="${isFoc ? 3.2 : 2.75}" stroke-linecap="round" stroke-linejoin="round" />
        ` : ''}
        ${nodesHtml}
      </g>
    `;
  }).join('');

  const dateAxisSvg = matches.map((m, mIdx) => {
    const cx = colXs[mIdx];
    const isSelCol = mIdx === selIdx;
    const isAnchorCol = hasRange && mIdx === anchorMatchIdx;
    const dTxt = formatShortAxisDate(m, mIdx);
    const pillW = Math.max(38, dTxt.length * 6.2 + 12);
    return `
      <g class="pointer-events-none">
        ${isSelCol ? `<rect x="${(cx - pillW / 2).toFixed(1)}" y="146" width="${pillW.toFixed(1)}" height="19" rx="9.5" fill="${isDark ? '#227554' : '#12241E'}" />` : ''}
        ${isAnchorCol ? `<rect x="${(cx - pillW / 2).toFixed(1)}" y="146" width="${pillW.toFixed(1)}" height="19" rx="9.5" fill="none" stroke="${gCol}" stroke-width="1.3" />` : ''}
        <text x="${cx.toFixed(1)}" y="159" text-anchor="middle"
          fill="${isSelCol ? '#FFFFFF' : (isAnchorCol ? gCol : 'var(--pts-date-muted)')}"
          font-size="9.2" font-weight="${(isSelCol || isAnchorCol) ? '700' : '500'}"
          font-family="IBM Plex Mono, monospace">
          ${esc(dTxt)}
        </text>
      </g>
    `;
  }).join('');

  const playerPillsHtml = playerList.length > 1 ? `
    <div class="pts-clean-pills">
      ${playerList.map((pl) => {
        const rawC = getPlayerColor(pl.name);
        const litC = getPlayerColorOnDark(pl.name);
        const accent = isDark ? litC : rawC;
        const isFoc = hasFocus && cleanFocusKey === pl.key;
        const isDim = hasFocus && !isFoc;
        return `
          <button type="button" data-action="toggle-pts-player" data-key="${esc(pl.key)}" data-scope="${esc(scope)}"
            class="pts-clean-pill btn-tap ${isFoc ? 'is-focused' : ''} ${isDim ? 'is-dimmed' : ''}"
            style="--pl-col:${accent};">
            ${renderPlayerAvatarHtml(pl.name, 'w-5 h-5 text-[8px] ring-1 ring-white/25')}
            <span class="font-bold text-ink dark:text-white/90">${esc(pl.name)}</span>
          </button>
        `;
      }).join('')}
    </div>
  ` : '';

  return `
    <div class="space-y-3 ${animCls}">
      ${heroScoreHtml}

      <div class="pts-open-canvas">
        <svg class="pts-scrub-svg w-full h-auto block overflow-visible" viewBox="0 0 ${W} ${H}"
          data-pts-scrubber="${esc(scope)}" data-col-xs="${colXs.map((v) => v.toFixed(1)).join(',')}" data-sel-idx="${selIdx}" data-vb-w="${W}"
          role="img" aria-label="Evolución de puntuaciones en ${esc(game.name)}">
          ${defsHtml ? `<defs>${defsHtml}</defs>` : ''}
          ${rangeBandSvg}
          ${cursorLineSvg}
          ${ribbonSvg}
          ${recordLineSvg}
          ${curvesSvg}
          ${dateAxisSvg}
        </svg>
      </div>

      ${playerPillsHtml}
    </div>
  `;
}

function buildUnifiedPointsCardInnerHtml(subset, pCtx, { skipAnim = false } = {}) {
  const buckets = computeScoredGamesBuckets(subset, pCtx, uiState.statsRecentPointsMode, 5);
  if (buckets.length === 0) return '';

  const activeIdx = Math.max(0, Math.min(buckets.length - 1, Number(uiState.ptsCardGameIdx) || 0));
  uiState.ptsCardGameIdx = activeIdx;
  const activeBucket = buckets[activeIdx];
  const g = activeBucket.game;

  const animCls = skipAnim
    ? ''
    : (uiState.ptsCardDir === 'right'
        ? 'tab-slide-right'
        : uiState.ptsCardDir === 'left'
          ? 'tab-slide-left'
          : '');
  uiState.ptsCardDir = '';

  const gameTabsHtml = buckets.length > 1 ? `
    <div class="pts-game-strip no-scrollbar">
      ${buckets.map((b, i) => {
        const isAct = i === activeIdx;
        return `
          <button type="button" data-action="select-pts-game" data-idx="${i}"
            class="pts-game-tab btn-tap shrink-0 ${isAct ? 'is-active' : ''}"
            style="${isAct ? `background: linear-gradient(135deg, ${b.game.color}, ${b.game.color2 || b.game.color}); box-shadow: 0 5px 14px -5px ${b.game.color}AA;` : ''}">
            <span class="w-5 h-5 rounded-md flex items-center justify-center shrink-0"
              style="${isAct ? 'background:rgba(255,255,255,0.22); color:#FFFFFF;' : `background:${b.game.color}1C; color:${b.game.color};`}">
              ${gameIconSvg(b.game.icon, 'w-3 h-3')}
            </span>
            <span class="whitespace-nowrap">${esc(getCompactGameName(b.game))}</span>
          </button>
        `;
      }).join('')}
    </div>
  ` : '';

  const stageHtml = buildEditorialScoreContentHtml({
    game: g,
    matches: activeBucket.recentMatches,
    allGameMatches: activeBucket.allMatchesAsc,
    pCtx,
    scope: 'unified',
    focusPlayerKey: uiState.ptsFocusPlayerKey,
    selectedMatchIdx: uiState.ptsSelectedMatchIdx,
    anchorMatchIdx: uiState.ptsAnchorMatchIdx,
    showVerTodo: true,
    animCls,
  });

  return `
    <div class="relative z-10 space-y-2.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="min-w-0">
          <h3 class="font-display text-sm font-extrabold text-ink dark:text-white leading-tight">Evolución de puntos</h3>
          <p class="text-[11px] text-inkMuted dark:text-white/55 mt-0.5">${esc(getCompactGameName(g))}</p>
        </div>
        <div class="seg-control bg-canvas dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/12 shrink-0" data-seg-id="recent-pts">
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

      ${gameTabsHtml}

      <div id="stats-points-stage-slot">
        ${stageHtml}
      </div>
    </div>
  `;
}

function attachPointsScrubberToCard(cardId, scope) {
  const card = document.getElementById(cardId);
  if (!card || card.dataset.scrubberBound === '1') return;
  card.dataset.scrubberBound = '1';

  let scrubbing = false;
  let rangeMode = false;
  let longPressTimer = null;
  let downIdx = -1;
  let activePointerId = null;
  let cachedRect = null;
  let cachedCols = [];
  let cachedVbW = 340;
  let lastIdx = -1;

  const findNearestCol = (clientX) => {
    if (!cachedRect || cachedRect.width <= 0 || cachedCols.length === 0) return -1;
    const svgX = ((clientX - cachedRect.left) / cachedRect.width) * cachedVbW;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < cachedCols.length; i++) {
      const dist = Math.abs(svgX - cachedCols[i]);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    return bestIdx;
  };

  const applyCol = (idx, forceUpdate = false) => {
    if (idx < 0 || (!forceUpdate && idx === lastIdx)) return;
    lastIdx = idx;
    try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
    if (scope === 'single') {
      uiState.singleEvoSelectedMatchIdx = idx;
      updateSingleEvoCardPartial({ skipAnim: true });
    } else {
      uiState.ptsSelectedMatchIdx = idx;
      uiState.ptsCardDir = '';
      updateStatsPointsStageOnly();
    }
  };

  const onWindowMove = (e) => {
    if (!scrubbing || e.pointerId !== activePointerId) return;
    const idx = findNearestCol(e.clientX);
    if (!rangeMode && idx !== downIdx && longPressTimer) {
      clearTimeout(longPressTimer);
      longPressTimer = null;
    }
    applyCol(idx);
  };

  const endScrub = (e) => {
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      longPressTimer = null;
    }
    if (!scrubbing || (e.pointerId !== undefined && e.pointerId !== activePointerId)) return;
    scrubbing = false;
    rangeMode = false;
    activePointerId = null;
    cachedRect = null;
    window.removeEventListener('pointermove', onWindowMove);
    window.removeEventListener('pointerup', endScrub);
    window.removeEventListener('pointercancel', endScrub);
  };

  card.addEventListener('pointerdown', (e) => {
    const svg = e.target.closest ? e.target.closest(`[data-pts-scrubber="${scope}"]`) : null;
    if (!svg) return;
    const cols = String(svg.dataset.colXs || '').split(',').map(Number).filter((v) => !isNaN(v));
    if (cols.length < 2) return;
    cachedCols = cols;
    cachedVbW = Number(svg.dataset.vbW) || 340;
    cachedRect = svg.getBoundingClientRect();
    lastIdx = Number(svg.dataset.selIdx);
    scrubbing = true;
    rangeMode = false;
    activePointerId = e.pointerId;

    const idx = findNearestCol(e.clientX);
    downIdx = idx;

    longPressTimer = setTimeout(() => {
      if (!scrubbing || idx < 0) return;
      rangeMode = true;
      if (scope === 'single') {
        uiState.singleEvoAnchorMatchIdx = idx;
        uiState.singleEvoSelectedMatchIdx = idx;
        updateSingleEvoCardPartial({ skipAnim: true });
      } else {
        uiState.ptsAnchorMatchIdx = idx;
        uiState.ptsSelectedMatchIdx = idx;
        updateStatsPointsStageOnly();
      }
      try { if (navigator.vibrate) navigator.vibrate(14); } catch (err) {}
    }, 360);

    if (scope === 'single' && uiState.singleEvoAnchorMatchIdx >= 0) {
      rangeMode = true;
    } else if (scope !== 'single' && uiState.ptsAnchorMatchIdx >= 0) {
      rangeMode = true;
    }

    applyCol(idx);

    window.addEventListener('pointermove', onWindowMove, { passive: true });
    window.addEventListener('pointerup', endScrub, { passive: true });
    window.addEventListener('pointercancel', endScrub, { passive: true });
  });
}

function attachPointsCardSwipe() {
  attachPointsScrubberToCard('stats-points-card', 'unified');
  attachPointsScrubberToCard('stats-single-evo-card', 'single');
}

function updateStatsPointsStageOnly() {
  const slot = document.getElementById('stats-points-stage-slot');
  if (!slot || !latestPointsCardCtx) { updateStatsPointsCardPartial(); return; }
  const buckets = computeScoredGamesBuckets(latestPointsCardCtx.subset, latestPointsCardCtx.pCtx, uiState.statsRecentPointsMode, 5);
  const activeIdx = Math.max(0, Math.min(buckets.length - 1, Number(uiState.ptsCardGameIdx) || 0));
  const activeBucket = buckets[activeIdx];
  if (!activeBucket) return;
  slot.innerHTML = buildEditorialScoreContentHtml({
    game: activeBucket.game,
    matches: activeBucket.recentMatches,
    allGameMatches: activeBucket.allMatchesAsc,
    pCtx: latestPointsCardCtx.pCtx,
    scope: 'unified',
    focusPlayerKey: uiState.ptsFocusPlayerKey,
    selectedMatchIdx: uiState.ptsSelectedMatchIdx,
    anchorMatchIdx: uiState.ptsAnchorMatchIdx,
    showVerTodo: true,
    animCls: '',
  });
}

function updateStatsPointsCardPartial({ skipAnim = false } = {}) {
  const card = document.getElementById('stats-points-card');
  if (!card || !latestPointsCardCtx) { renderStatsTab(); return; }
  card.innerHTML = buildUnifiedPointsCardInnerHtml(latestPointsCardCtx.subset, latestPointsCardCtx.pCtx, { skipAnim });
  requestAnimationFrame(syncSegmentedControls);
  attachPointsCardSwipe();
}

function updateSingleEvoCardPartial({ skipAnim = false } = {}) {
  const card = document.getElementById('stats-single-evo-card');
  if (!card || !latestSingleEvoCtx) { renderStatsTab(); return; }
  const { game, matches, allGameMatches, pCtx } = latestSingleEvoCtx;
  card.innerHTML = `
    <div class="relative z-10 space-y-2.5">
      <div class="flex items-center justify-between gap-2">
        <div>
          <h3 class="font-display text-sm font-extrabold text-ink dark:text-white leading-tight">Evolución de puntos</h3>
          <p class="text-[11px] text-inkMuted dark:text-white/55 mt-0.5">${esc(getCompactGameName(game))}</p>
        </div>
        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-white shrink-0" style="background:${game.color};">Tendencia</span>
      </div>
      ${buildEditorialScoreContentHtml({
        game,
        matches,
        allGameMatches,
        pCtx,
        scope: 'single',
        focusPlayerKey: uiState.singleEvoFocusPlayerKey,
        selectedMatchIdx: uiState.singleEvoSelectedMatchIdx,
        anchorMatchIdx: uiState.singleEvoAnchorMatchIdx,
        showVerTodo: false,
        animCls: skipAnim ? '' : '',
      })}
    </div>
  `;
  attachPointsCardSwipe();
}

function selectPointsCardGame(targetIdx) {
  if (!latestPointsCardCtx) return;
  const buckets = computeScoredGamesBuckets(latestPointsCardCtx.subset, latestPointsCardCtx.pCtx, uiState.statsRecentPointsMode, 5);
  if (buckets.length <= 1) return;
  const next = Math.max(0, Math.min(buckets.length - 1, Number(targetIdx) || 0));
  const cur = Number(uiState.ptsCardGameIdx) || 0;
  if (next === cur) return;
  uiState.ptsCardDir = next > cur ? 'right' : 'left';
  uiState.ptsCardGameIdx = next;
  uiState.ptsFocusPlayerKey = '';
  uiState.ptsSelectedMatchIdx = -1;
  uiState.ptsAnchorMatchIdx = -1;
  try { if (navigator.vibrate) navigator.vibrate(7); } catch (err) {}
  updateStatsPointsCardPartial();
}

function stepPointsCardGame(delta) {
  if (!latestPointsCardCtx) return;
  const buckets = computeScoredGamesBuckets(latestPointsCardCtx.subset, latestPointsCardCtx.pCtx, uiState.statsRecentPointsMode, 5);
  if (buckets.length <= 1) return;
  const cur = Number(uiState.ptsCardGameIdx) || 0;
  const next = (cur + delta + buckets.length) % buckets.length;
  uiState.ptsCardDir = delta > 0 ? 'right' : 'left';
  uiState.ptsCardGameIdx = next;
  uiState.ptsFocusPlayerKey = '';
  uiState.ptsSelectedMatchIdx = -1;
  uiState.ptsAnchorMatchIdx = -1;
  try { if (navigator.vibrate) navigator.vibrate(7); } catch (err) {}
  updateStatsPointsCardPartial();
}

function togglePointsFocusPlayer(playerKey, scope = 'unified') {
  const clean = String(playerKey || '');
  try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
  if (scope === 'single') {
    uiState.singleEvoFocusPlayerKey = uiState.singleEvoFocusPlayerKey === clean ? '' : clean;
    updateSingleEvoCardPartial({ skipAnim: true });
  } else {
    uiState.ptsFocusPlayerKey = uiState.ptsFocusPlayerKey === clean ? '' : clean;
    uiState.ptsCardDir = '';
    updateStatsPointsStageOnly();
  }
}

function clearPointsRange(scope = 'unified') {
  try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
  if (scope === 'single') {
    uiState.singleEvoAnchorMatchIdx = -1;
    updateSingleEvoCardPartial({ skipAnim: true });
  } else {
    uiState.ptsAnchorMatchIdx = -1;
    uiState.ptsCardDir = '';
    updateStatsPointsStageOnly();
  }
}

function selectPointsMatchCol(matchIdx, scope = 'unified') {
  const idx = Number(matchIdx);
  if (isNaN(idx) || idx < 0) return;
  try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
  if (scope === 'single') {
    uiState.singleEvoSelectedMatchIdx = idx;
    updateSingleEvoCardPartial({ skipAnim: true });
  } else {
    uiState.ptsSelectedMatchIdx = idx;
    uiState.ptsCardDir = '';
    updateStatsPointsStageOnly();
  }
}

function renderStatsTab() {
  const container = document.getElementById('view-stats');
  destroyActiveCharts();
  updateHeaderSubtitle('stats');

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

  const statsBaseMatches = getStatsBaseMatches();
  if (statsBaseMatches.length === 0) {
    const scopeInfo = getStatsScopeResolution();
    const modeDesc = scopeInfo.mode === 'exact'
      ? 'Todos juntos en la misma mesa'
      : scopeInfo.mode === 'group3'
        ? 'Solo mesas de 3 o más jugadores activos'
        : 'Partidas entre los perfiles habilitados';
    container.innerHTML = `
      <div class="card-pro rounded-[26px] p-8 text-center anim-in space-y-3">
        <div class="w-12 h-12 mx-auto rounded-2xl bg-amber-500/14 text-amber-600 dark:text-amber-300 flex items-center justify-center">
          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
        </div>
        <div>
          <h3 class="font-display text-base font-extrabold text-ink dark:text-white">Sin partidas con el filtro «${esc(scopeInfo.label)}»</h3>
          <p class="text-xs text-inkMuted dark:text-white/60 mt-1 max-w-xs mx-auto leading-relaxed">
            ${esc(modeDesc)}. Tus ${scopeInfo.totalMatches} partidas siguen intactas en el Historial.
          </p>
        </div>
        <div class="flex flex-wrap items-center justify-center gap-2 pt-1">
          <button type="button" data-action="open-stats-scope-settings" class="btn-tap px-4 py-2 rounded-xl bg-pine dark:bg-emeraldBrand text-white text-xs font-bold">
            Ajustar perfiles
          </button>
          <button type="button" data-action="reset-stats-scope" class="btn-tap px-4 py-2 rounded-xl bg-black/[0.05] dark:bg-white/10 text-ink dark:text-white text-xs font-bold">
            Ver todos
          </button>
        </div>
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

  // Tira rápida de jugadores en 1 toque + Botón VS limpio (sin solapes, sin Perfiles ni PNG)
  const playerFilterPillHtml = (() => {
    const isAllMode = pCtx.mode === 'all';
    const isVsMode = pCtx.mode === 'vs';
    const quickPlayers = pCtx.allPlayers.slice(0, 10);
    const canCompare = pCtx.allPlayers.length >= 2;

    const vsBtnHtml = isVsMode
      ? `
        <div class="inline-flex items-center gap-1.5 shrink-0">
          <button type="button" data-action="open-stats-player-filter"
            class="stats-vs-pill is-active btn-tap"
            title="Cambiar duelo Cara a Cara">
            <span class="avatar-stack is-badge">
              ${renderPlayerAvatarHtml(pCtx.playerA, 'w-5 h-5 text-[8px] ring-1 ring-white/50')}
              ${renderPlayerAvatarHtml(pCtx.playerB, 'w-5 h-5 text-[8px] ring-1 ring-white/50')}
            </span>
            <span class="text-[11px] font-extrabold text-amber-200 tracking-wide">VS</span>
          </button>
          <button type="button" data-action="clear-stats-player-filter" title="Salir de VS" aria-label="Quitar duelo VS"
            class="btn-tap w-8 h-8 rounded-full pill-chip flex items-center justify-center text-inkMuted hover:text-coralBrand shrink-0">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>
      `
      : (canCompare ? `
        <button type="button" data-action="open-stats-player-filter"
          class="stats-vs-pill btn-tap shrink-0"
          title="Comparar dos jugadores Cara a Cara (VS)">
          ${gameIconSvg('sword', 'w-3.5 h-3.5 text-amber-300 shrink-0')}
          <span>VS</span>
        </button>
      ` : '');

    const gameChipHtml = playedGameIds.length > 0 && typeof renderGameFilterChipHtml === 'function'
      ? renderGameFilterChipHtml('stats', uiState.statsFilterGame, playedGameIds.length)
      : '';

    return `
      <div class="stats-player-bar">
        <div class="stats-player-scroll no-scrollbar">
          <button type="button" data-action="set-stats-quick-player" data-name=""
            class="profile-chip is-icon-only btn-tap shrink-0 ${isAllMode ? 'is-active' : ''}"
            title="Todos los jugadores" aria-label="Todos los jugadores">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5"/>
            </svg>
          </button>
          ${quickPlayers.map((pl) => {
            const isAct = pCtx.mode === 'single' && pCtx.keyA === pl.key;
            const isInVs = isVsMode && (pCtx.keyA === pl.key || pCtx.keyB === pl.key);
            const pCol = getPlayerColor(pl.name);
            const pColDark = getPlayerColorOnDark(pl.name);
            return `
              <button type="button" data-action="set-stats-quick-player" data-name="${esc(pl.name)}"
                class="profile-chip is-tinted btn-tap shrink-0 ${isAct ? 'is-active' : ''} ${isInVs ? 'is-vs-member' : ''}"
                style="--chip-col:${pCol}; --chip-col-dark:${pColDark};">
                ${renderPlayerAvatarHtml(pl.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
                <span>${esc(pl.name)}</span>
              </button>
            `;
          }).join('')}
        </div>

        ${(gameChipHtml || vsBtnHtml) ? `<div class="stats-player-vs-dock">${gameChipHtml}${vsBtnHtml}</div>` : ''}
      </div>
    `;
  })();

  // Rating global o por juego seleccionado dentro del ámbito de perfiles activo en Stats
  const ratingScopeMatches = uiState.statsFilterGame === 'all'
    ? statsBaseMatches
    : statsBaseMatches.filter((m) => m.gameId === uiState.statsFilterGame);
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

  // Barra superior compartida: Riel rebajado ligero (Stats | Ranking | Insignias) + Tira de jugadores difuminada + Filtro de juegos sutil
  const topControlsHtml = `
    <div class="stats-controls-stack">
    <div class="seg-control seg-grid seg-stats-bar stats-seg-rail grid-cols-3 gap-1" data-seg-id="stats-subtabs">
      <span class="seg-thumb seg-thumb-elevated"></span>
      <button type="button" data-action="set-stats-subtab" data-val="overview" data-seg-active="${uiState.statsSubTab === 'overview' ? 'true' : 'false'}"
        class="seg-btn btn-tap py-2 px-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 ${
          uiState.statsSubTab === 'overview'
            ? 'text-pine dark:text-emerald-300'
            : 'text-inkMuted dark:text-white/55 hover:text-ink dark:hover:text-white'
        }">
        <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 3v18h18"/><rect x="7" y="10" width="3" height="7" rx="1"/><rect x="13" y="6" width="3" height="11" rx="1"/><rect x="19" y="13" width="2" height="4" rx="1"/></svg>
        <span>Stats</span>
      </button>

      <button type="button" data-action="set-stats-subtab" data-val="ranking" data-seg-active="${uiState.statsSubTab === 'ranking' ? 'true' : 'false'}"
        class="seg-btn btn-tap py-2 px-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 ${
          uiState.statsSubTab === 'ranking'
            ? 'text-emeraldBrand dark:text-emerald-300'
            : 'text-inkMuted dark:text-white/55 hover:text-ink dark:hover:text-white'
        }">
        ${gameIconSvg('crown', 'w-3.5 h-3.5 shrink-0')}
        <span>Ranking</span>
      </button>

      <button type="button" data-action="set-stats-subtab" data-val="badges" data-seg-active="${uiState.statsSubTab === 'badges' ? 'true' : 'false'}"
        class="seg-btn btn-tap py-2 px-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1 ${
          uiState.statsSubTab === 'badges'
            ? 'text-amber-700 dark:text-amber-300'
            : 'text-inkMuted dark:text-white/55 hover:text-ink dark:hover:text-white'
        }">
        <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.05" stroke-linejoin="round"><path d="M6.5 4h11L21 9.5 12 20.5 3 9.5 6.5 4Z"/><path d="M3 9.5h18M9.5 4 8.5 9.5 12 20.5M14.5 4l1 5.5-3.5 11" stroke-opacity="0.7" stroke-width="1.4"/></svg>
        <span>Insignias</span>
        <span class="stats-subtab-count tabular-nums ${uiState.statsSubTab === 'badges' ? 'is-active' : ''}">${badgesData.totalBadgesCount}</span>
      </button>
    </div>

    ${playerFilterPillHtml}
    </div>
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
  latestVsHeroCtx = vsSummary ? { vsSummary, pCtx, gameObj: selectedGameObj, subset } : null;
  const vsDuelCardHtml = vsSummary ? `<div id="vs-duel-hero-slot">${renderVsDuelCardHtml(vsSummary, pCtx, selectedGameObj, subset)}</div>` : '';

  // ==================== SUB-VISTA: RANKING 0.0 – 10.0 (HISTÓRICO + TEMPORADAS + MODO VS DEDICADO) ====================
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
    const isVsRanking = pCtx.mode === 'vs';
    const rankingSlideIdx = Number(uiState.rankingHeroSlide) === 1 ? 1 : 0;
    const rankingHeroAnimCls = uiState.rankingHeroDir === 'right'
      ? 'hero-slide-right'
      : uiState.rankingHeroDir === 'left'
        ? 'hero-slide-left'
        : 'anim-in';
    uiState.rankingHeroDir = '';
    const activeScopeMatchesForRanking = isSeasonalView
      ? ratingScopeMatches.filter((m) => getSeasonIdFromISO(m.date, m.createdAtMs) === activeSeasonObj.id)
      : ratingScopeMatches;

    const podiumPool = viewRating.calibratedPlayers.slice(0, 3);
    const leader = podiumPool[0] || viewRating.players[0] || null;
    const runnerUp = podiumPool[1] || null;
    const highlightKeys = pCtx.allowedKeys || null;
    const scopeLabel = selectedGameObj ? `En ${getCompactGameName(selectedGameObj)}` : 'Toda la ludoteca';

    // Tira de selector de Temporadas (Histórico | T4 2026 | T3 2026 ... + Palmarés)
    const seasonBarHtml = seasonsEngine.seasonsDesc.length > 0 ? `
      <div class="stats-player-bar stats-season-bar">
        <div class="stats-player-scroll no-scrollbar">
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
      const isCloseDuel = gapPts <= 30;
      const gapTip = gapPts === 0
        ? `${leader.name} y ${runnerUp.name} empatan en cabeza (${leader.points} pts)`
        : `${leader.name} aventaja a ${runnerUp.name} por ${gapPts} pts`;
      pulseItems.push({
        label: isCloseDuel ? 'Duelo al rojo' : 'Ventaja #1',
        name: '',
        metric: gapPts === 0 ? 'Empatados' : `${gapPts} pts`,
        accentCol: isCloseDuel ? '#FB923C' : '#38BDF8',
        actionAttr: `data-action="toast-vs-duel" data-msg="${esc(gapTip)}"`,
      });
    }
    if (hotRiser) {
      const riseVal = isSeasonalView ? hotRiser.seasonDelta : hotRiser.lastDelta;
      pulseItems.push({
        label: isSeasonalView ? 'Mayor subida' : 'En alza',
        name: hotRiser.name,
        metric: `+${riseVal}`,
        accentCol: '#34D399',
        actionAttr: `data-action="open-player-rating-detail" data-key="${esc(hotRiser.key)}" data-season-id="${esc(activeSeasonId)}"`,
      });
    }
    if (isSeasonalView && activeSeasonObj.isCurrent) {
      const daysLeft = activeSeasonObj.daysRemaining;
      pulseItems.push({
        label: 'Cierre temp.',
        name: '',
        metric: `${daysLeft} ${daysLeft === 1 ? 'día' : 'días'}`,
        accentCol: daysLeft <= 7 ? '#FB923C' : '#A78BFA',
        actionAttr: 'data-action="open-seasons-palmares"',
      });
    } else if (peakHolder) {
      pulseItems.push({
        label: isSeasonalView ? 'Pico temp.' : 'Pico récord',
        name: peakHolder.name,
        metric: peakHolder.peakNote,
        accentCol: '#FBBF24',
        actionAttr: `data-action="open-player-rating-detail" data-key="${esc(peakHolder.key)}" data-season-id="${esc(activeSeasonId)}"`,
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
      const noteDelta = getRatingNoteDeltaInfo(pl.points, shownDelta);
      const showStreak = pl.currentStreak >= 2 && !(isSeasonalView && activeSeasonObj.isClosed);
      const podiumDeltaTitle = isSeasonalView
        ? `Balance de temporada (${shownDelta > 0 ? `+${shownDelta}` : shownDelta} pts)`
        : `Variación de nota (${formatRatingDelta(pl.lastDelta, pl.lastHitCap)} pts)`;
      return `
        <button type="button" data-action="open-player-rating-detail" data-key="${esc(pl.key)}" data-season-id="${esc(activeSeasonId)}"
          class="podium-slot btn-tap ${slotCls} ${isFocused ? 'is-vs-focus' : ''} ${showStreak ? 'has-brooch' : ''}">
          <div class="flex items-center justify-center mb-1">
            ${isFirst
              ? `<span class="podium-crown-halo">${gameIconSvg('crown', 'w-3 h-3')}</span>`
              : `<span class="podium-medal is-${pl.rank}">#${pl.rank}</span>`}
          </div>
          <span class="podium-avatar-glow" style="--glow-col:${getPlayerColor(pl.name)};">
            ${renderPlayerAvatarHtml(pl.name, `${isFirst ? 'w-11 h-11 text-xs' : 'w-9 h-9 text-[11px]'} ${ringCls} relative z-10`)}
          </span>
          <div class="font-display text-xs sm:text-sm font-extrabold text-white truncate max-w-full mt-1.5 leading-tight">${esc(pl.name)}</div>
          <div class="text-[9.5px] font-bold leading-none mt-0.5" style="color:${tier.color};">${esc(tier.label)}</div>
          <div class="flex flex-col items-center justify-center mt-1.5">
            <span class="font-display ${isFirst ? 'text-2xl' : 'text-xl'} font-extrabold ${isFirst ? 'text-amber-300' : 'text-white'} tabular-nums leading-none">${pl.note}</span>
            <span class="podium-delta is-stacked ${noteDelta.cls} mt-1" title="${podiumDeltaTitle}">${noteDelta.txt}</span>
          </div>
          <div class="text-[9.5px] font-semibold text-white/55 tabular-nums mt-1.5">${pl.wins}V/${pl.ratedPlays}P · ${pl.winRate}%</div>
          ${showStreak ? renderPodiumStreakBroochHtml(pl.currentStreak, pl.rank) : ''}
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
      ? `${activeSeasonObj.rangeLabel}${selectedGameObj ? ` · ${getCompactGameName(selectedGameObj)}` : ''}`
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
      <div data-ranking-hero-swipe data-deck-len="2"
        class="ranking-arena-hero stats-hero-swipe cover-sheen rounded-[26px] p-4 sm:p-5 text-white ${rankingHeroAnimCls} border border-white/10">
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
          <div class="ranking-podium-grid ${podiumPool.length === 2 ? 'is-duo' : ''} ${orderedPodium.some((p) => p.currentStreak >= 2 && !(isSeasonalView && activeSeasonObj.isClosed)) ? 'has-streak-brooch' : ''} relative z-10">
            ${orderedPodium.map(renderPodiumSlot).join('')}
          </div>
        ` : `
          <button type="button" data-action="open-player-rating-detail" data-key="${esc(leader.key)}" data-season-id="${esc(activeSeasonId)}"
            class="btn-tap w-full flex items-center justify-between gap-3 text-left relative z-10">
            <div class="flex items-center gap-3 min-w-0">
              <span class="podium-avatar-glow" style="--glow-col:${getPlayerColor(leader.name)};">
                ${renderPlayerAvatarHtml(leader.name, 'w-12 h-12 text-sm ring-2 ring-amber-400/60 relative z-10')}
                ${!(isSeasonalView && activeSeasonObj.isClosed) ? renderAvatarStreakBadgeHtml(leader.currentStreak, { surface: 'dark' }) : ''}
              </span>
              <div class="min-w-0">
                <div class="text-[10px] font-bold uppercase tracking-wider text-amber-200 flex items-center gap-1.5">
                  <span>${isSeasonalView && activeSeasonObj.isClosed ? 'Campeón de temporada' : '#1 Líder actual'}</span>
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
              <button type="button" ${it.actionAttr} class="league-pulse-item has-tone is-interactive btn-tap text-left" style="--pulse-col:${it.accentCol};">
                <div class="league-pulse-label">${esc(it.label)}</div>
                <div class="league-pulse-value">
                  ${it.name ? `<span class="truncate text-white font-bold">${esc(it.name)}</span>` : ''}
                  <span class="shrink-0" style="color:${it.accentCol};">${esc(it.metric)}</span>
                </div>
              </button>
            `).join('')}
          </div>
        ` : `
          <div class="mt-3.5 pt-2.5 border-t border-white/10 flex items-center justify-between gap-2 text-[11px] text-white/70 relative z-10 tabular-nums">
            <span>${viewRating.ratedMatchCount} ${viewRating.ratedMatchCount === 1 ? 'partida valorada' : 'partidas valoradas'}</span>
            <span>${isSeasonalView && activeSeasonObj.hasPriorSeason ? 'Soft Reset 50 % activo' : 'Base neutra: 5.0 (500 pts)'}</span>
          </div>
        `}

        ${renderRankingPagerBarHtml(0, '#FBBF24')}
      </div>
    ` : '';

    const renderRankingRow = (pl, rowOpts = {}) => {
      const displayRank = rowOpts.forcedRank ?? pl.rank;
      const isHighlighted = highlightKeys && highlightKeys.has(pl.key);
      const tier = getRatingTierInfo(pl.points);
      const deltaCls = pl.lastDelta > 0 ? 'is-pos' : pl.lastDelta < 0 ? 'is-neg' : 'is-flat';
      const deltaTxt = pl.lastHitCap && pl.lastDelta === 0
        ? '+0 · Tope'
        : (pl.lastDelta > 0 ? `+${pl.lastDelta}` : `${pl.lastDelta}`);
      const noteColorCls = displayRank === 1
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
      const playerTitles = !isSeasonalView && !rowOpts.hideTitles ? (seasonsEngine.palmares.byPlayerKey[pl.key]?.titles || 0) : 0;

      const showRowStreak = pl.currentStreak >= 2 && !(isSeasonalView && activeSeasonObj.isClosed);
      const primaryBadgeHtml = (pl.isCalibrating && !rowOpts.showTierAlways)
        ? `<span class="px-1.5 py-0.5 rounded-md bg-black/[0.06] dark:bg-white/10 text-[9.5px] font-bold text-inkMuted dark:text-white/55 tabular-nums shrink-0">${pl.ratedPlays}/3P</span>`
        : `<span class="tier-pill ${tier.cls}">${esc(tier.label)}</span>`;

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
                displayRank === 1
                  ? 'bg-gradient-to-br from-amber-300 to-amber-500 text-[#142620] shadow-xs'
                  : displayRank === 2
                    ? 'bg-gradient-to-br from-slate-200 to-slate-400 text-slate-900'
                    : displayRank === 3
                      ? 'bg-gradient-to-br from-amber-600 to-amber-800 text-amber-50'
                      : 'bg-black/[0.06] dark:bg-white/10 text-inkMuted dark:text-white/65'
              }">${displayRank ? `#${displayRank}` : '—'}</span>
              <span class="avatar-badge-anchor shrink-0">
                ${renderPlayerAvatarHtml(pl.name, 'w-8 h-8 text-[11px]')}
                ${showRowStreak ? renderAvatarStreakBadgeHtml(pl.currentStreak, { surface: 'light', compact: true }) : ''}
              </span>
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
          ${viewRating.calibratedPlayers.map((pl) => renderRankingRow(pl)).join('')}
        </div>

        ${viewRating.calibratingPlayers.length > 0 ? `
          <div class="mt-4 pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
            <div class="flex items-center justify-between gap-2 mb-2">
              <span class="text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/50">En calibración (menos de 3 partidas${isSeasonalView ? ' esta temp.' : ''})</span>
              <span class="text-[10px] font-semibold text-inkMuted/70 dark:text-white/40 tabular-nums">${viewRating.calibratingPlayers.length}</span>
            </div>
            <div class="space-y-2">
              ${viewRating.calibratingPlayers.map((pl) => renderRankingRow(pl)).join('')}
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
    const buildResetPreviewCardHtml = (previewList) => `
      <div class="card-pro rounded-[22px] p-3.5 sm:p-4 anim-in">
        <button type="button" data-action="toggle-reset-preview" aria-expanded="${uiState.rankingResetPreviewOpen ? 'true' : 'false'}"
          class="btn-tap w-full flex items-center justify-between gap-2 text-left">
          <div class="min-w-0">
            <div class="text-xs font-extrabold text-ink dark:text-white flex items-center gap-1.5">
              <span>Proyección de Soft Reset → ${esc(activeSeasonObj.nextSeason.label)}</span>
            </div>
            <div class="text-[10.5px] text-inkMuted dark:text-white/55 mt-0.5 tabular-nums">
              Cierra el ${esc(formatDisplayDate(activeSeasonObj.endIso))} (en ${activeSeasonObj.daysRemaining} ${activeSeasonObj.daysRemaining === 1 ? 'día' : 'días'}) · 50 % hacia 5.0
            </div>
          </div>
          <svg id="ranking-reset-preview-chevron" class="w-4 h-4 text-inkMuted dark:text-white/55 shrink-0 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" style="transform: rotate(${uiState.rankingResetPreviewOpen ? '180deg' : '0deg'});">
            <path d="m6 9 6 6 6-6"/>
          </svg>
        </button>
        <div id="ranking-reset-preview-panel" class="${uiState.rankingResetPreviewOpen ? '' : 'hidden'} mt-3 pt-3 border-t border-black/[0.06] dark:border-white/[0.08] space-y-1.5 anim-in">
          ${previewList.map((item) => `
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
      </div>
    `;

    const seasonExtraCardHtml = isSeasonalView && activeSeasonObj.isCurrent && activeSeasonObj.nextSeasonPreview.length > 0
      ? buildResetPreviewCardHtml(activeSeasonObj.nextSeasonPreview.slice(0, 8))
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
      <div class="card-pro pts-editorial-card rounded-[24px] p-4 sm:p-5 anim-in space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <div>
            <h3 class="font-display text-sm font-extrabold text-ink dark:text-white leading-tight">
              ${isSeasonalView ? `Evolución · ${esc(activeSeasonObj.label)}` : 'Evolución del Rating'}
            </h3>
            <p class="text-[11px] text-inkMuted dark:text-white/55 mt-0.5">
              Desliza sobre la gráfica · toca un jugador para aislar
            </p>
          </div>
          <span class="px-2 py-0.5 rounded-lg bg-amber-500/12 text-amber-800 dark:text-amber-300 text-[10px] font-extrabold tabular-nums shrink-0">0–10</span>
        </div>
        <div id="rating-evo-svg-slot"></div>
      </div>
    ` : '';

    // Modo VS dedicado en Ranking: 100 % basado en enfrentamientos directos entre A y B
    if (isVsRanking) {
      const activeScopeMatches = isSeasonalView
        ? ratingScopeMatches.filter((m) => getSeasonIdFromISO(m.date, m.createdAtMs) === activeSeasonObj.id)
        : ratingScopeMatches;
      const sharedScopeMatches = activeScopeMatches.filter((m) => {
        if (getMatchScoringType(m) === 'coop') return false;
        const ks = new Set((m.players || []).map((p) => normName(p.name)));
        return ks.has(pCtx.keyA) && ks.has(pCtx.keyB);
      });
      const duelOnlyMatches = sharedScopeMatches.map((m) => ({
        ...m,
        players: (m.players || []).filter((p) => {
          const pk = normName(p.name);
          return pk === pCtx.keyA || pk === pCtx.keyB;
        }),
      })).filter((m) => m.players.length >= 2);

      const vsDuelRating = duelOnlyMatches.length > 0
        ? computeRatingSystem(duelOnlyMatches, { includeTimeline: true, includeByMatch: true })
        : null;

      const plA = vsDuelRating?.byKey?.[pCtx.keyA] || null;
      const plB = vsDuelRating?.byKey?.[pCtx.keyB] || null;

      if (!vsDuelRating || !plA || !plB) {
        container.innerHTML = `
          ${topControlsHtml}
          <div class="space-y-4 ${subTabAnimCls}">
            ${seasonBarHtml}
            <div class="card-pro rounded-[26px] p-8 text-center anim-in space-y-2">
              <div class="font-display text-sm font-extrabold text-ink dark:text-white">Sin duelos puntuables en este ámbito</div>
              <p class="text-xs text-inkMuted dark:text-white/55">
                ${esc(pCtx.playerA)} y ${esc(pCtx.playerB)} no tienen enfrentamientos competitivos directos${selectedGameObj ? ` en ${esc(getCompactGameName(selectedGameObj))}` : ''}${isSeasonalView ? ` durante ${esc(activeSeasonObj.label)}` : ''}.
              </p>
            </div>
          </div>
        `;
        requestAnimationFrame(syncSegmentedControls);
        return;
      }

      const pairOrdered = [plA, plB].sort((a, b) => (b.points - a.points) || (b.wins - a.wins));
      const duLead = pairOrdered[0];
      const duTrail = pairOrdered[1];
      const gapPairPts = Math.max(0, duLead.points - duTrail.points);
      const gapPairNote = (Number(duLead.note) - Number(duTrail.note)).toFixed(1);

      // Intercambio exacto de Elo calculado EXCLUSIVAMENTE sobre duelOnlyMatches (100 % coherente con las notas y con Pulso -> Elo)
      const sharedIdSet = new Set(duelOnlyMatches.map((m) => m.id));
      const pairEloByGame = computePairwiseEloBetweenPlayers(sharedIdSet, pCtx.keyA, pCtx.keyB, duelOnlyMatches);
      const netEloA = Math.round(Object.values(pairEloByGame).reduce((s, g) => s + (g.netA || 0), 0));

      // Último cruce puntuable entre ambos usando el delta exacto de vsDuelRating
      const lastShared = [...duelOnlyMatches].sort((a, b) => matchChronoKey(b).localeCompare(matchChronoKey(a)))[0] || null;
      let lastCrossName = '';
      let lastCrossMetric = 'Sin cruces';
      if (lastShared) {
        const h2hLast = evaluateHeadToHeadMatch(lastShared, pCtx.keyA, pCtx.keyB);
        const mDeltas = vsDuelRating.byMatch[lastShared.id] || {};
        if (h2hLast?.outcome === 'A') {
          const d = mDeltas[pCtx.keyA]?.delta;
          lastCrossName = pCtx.playerA;
          lastCrossMetric = d !== undefined ? (d >= 0 ? `+${d}` : `${d}`) : 'Ganó';
        } else if (h2hLast?.outcome === 'B') {
          const d = mDeltas[pCtx.keyB]?.delta;
          lastCrossName = pCtx.playerB;
          lastCrossMetric = d !== undefined ? (d >= 0 ? `+${d}` : `${d}`) : 'Ganó';
        } else {
          lastCrossMetric = 'Empate';
        }
      }

      const renderVsRankSlot = (pl, isDuelLeader) => {
        const tier = getRatingTierInfo(pl.points);
        const shownDelta = isSeasonalView ? pl.seasonDelta : pl.lastDelta;
        const noteDelta = getRatingNoteDeltaInfo(pl.points, shownDelta);
        const showStreak = pl.currentStreak >= 2 && !(isSeasonalView && activeSeasonObj.isClosed);
        const ringCls = isDuelLeader ? 'ring-2 ring-amber-400/65' : 'ring-2 ring-slate-300/45';
        const slotCls = isDuelLeader ? 'is-first' : 'is-second';
        return `
          <button type="button" data-action="open-player-rating-detail" data-key="${esc(pl.key)}" data-season-id="${esc(activeSeasonId)}"
            class="podium-slot btn-tap ${slotCls} ${showStreak ? 'has-brooch' : ''}">
            <div class="flex items-center justify-center mb-1">
              ${isDuelLeader
                ? `<span class="podium-crown-halo" title="Líder del cara a cara">${gameIconSvg('crown', 'w-3 h-3')}</span>`
                : `<span class="podium-medal is-2">#2</span>`}
            </div>
            <span class="podium-avatar-glow" style="--glow-col:${getPlayerColor(pl.name)};">
              ${renderPlayerAvatarHtml(pl.name, `w-11 h-11 text-xs ${ringCls} relative z-10`)}
            </span>
            <div class="font-display text-xs sm:text-sm font-extrabold text-white truncate max-w-full mt-1.5 leading-tight">${esc(pl.name)}</div>
            <div class="text-[9.5px] font-bold leading-none mt-0.5" style="color:${tier.color};">${esc(tier.label)}</div>
            <div class="flex flex-col items-center justify-center mt-1.5">
              <span class="font-display text-2xl font-extrabold ${isDuelLeader ? 'text-amber-300' : 'text-white'} tabular-nums leading-none">${pl.note}</span>
              <span class="podium-delta is-stacked ${noteDelta.cls} mt-1">${noteDelta.txt}</span>
            </div>
            <div class="text-[9.5px] font-semibold text-white/55 tabular-nums mt-1.5">${pl.wins}V/${pl.ratedPlays}P · ${pl.winRate}%</div>
            ${showStreak ? renderPodiumStreakBroochHtml(pl.currentStreak, isDuelLeader ? 1 : 2) : ''}
          </button>
        `;
      };

      const vsHeroBadge = isSeasonalView ? `${activeSeasonObj.label} · VS` : 'Duelo · Ranking';
      const eloDuelName = netEloA > 0 ? pCtx.playerA : (netEloA < 0 ? pCtx.playerB : '');
      const eloDuelVal = netEloA === 0 ? 'Equil.' : `+${Math.abs(netEloA)}`;

      const vsRankingHeroHtml = `
        <div data-ranking-hero-swipe data-deck-len="2"
          class="ranking-arena-hero stats-hero-swipe cover-sheen rounded-[26px] p-4 sm:p-5 text-white ${rankingHeroAnimCls} border border-white/10">
          <div class="flex items-center justify-between gap-2 mb-3.5 relative z-10">
            <div class="flex items-center gap-2 min-w-0">
              <span class="px-2 py-0.5 rounded-lg bg-amber-400/20 border border-amber-300/35 text-[10px] font-extrabold uppercase tracking-widest text-amber-200 shrink-0">
                ${esc(vsHeroBadge)}
              </span>
              <span class="text-[11px] font-bold text-white/75 truncate">${esc(heroScopeSubtitle)}</span>
            </div>
            <button type="button" data-action="open-rating-info"
              class="btn-tap px-2.5 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[10.5px] font-bold text-white/85 shrink-0">
              ? Cómo funciona
            </button>
          </div>

          <div class="ranking-podium-grid is-duo ${pairOrdered.some((p) => p.currentStreak >= 2 && !(isSeasonalView && activeSeasonObj.isClosed)) ? 'has-streak-brooch' : ''} relative z-10">
            ${renderVsRankSlot(plA, plA.points >= plB.points)}
            ${renderVsRankSlot(plB, plB.points > plA.points)}
          </div>

          <div class="mt-3.5 league-pulse-grid relative z-10">
            <div class="league-pulse-item has-tone" style="--pulse-col:${gapPairPts <= 30 ? '#FB923C' : '#FBBF24'};" title="${esc(`${duLead.name} supera a ${duTrail.name} por ${gapPairPts} pts (+${gapPairNote} de nota) en duelos directos`)}">
              <div class="league-pulse-label">Brecha</div>
              <div class="league-pulse-value">
                ${gapPairPts === 0
                  ? `<span class="text-white/85">Empatados</span>`
                  : `<span class="truncate text-white font-bold">${esc(duLead.name)}</span><span class="shrink-0" style="color:${gapPairPts <= 30 ? '#FB923C' : '#FBBF24'};">+${gapPairPts}</span>`}
              </div>
            </div>
            <div class="league-pulse-item has-tone" style="--pulse-col:${netEloA !== 0 ? '#34D399' : '#94A3B8'};" title="Balance neto de puntos Elo ganados en enfrentamientos directos">
              <div class="league-pulse-label">Elo en duelos</div>
              <div class="league-pulse-value">
                ${eloDuelName ? `<span class="truncate text-white font-bold">${esc(eloDuelName)}</span>` : ''}<span class="shrink-0" style="color:${netEloA !== 0 ? '#34D399' : '#CBD5E1'};">${eloDuelVal}</span>
              </div>
            </div>
            <div class="league-pulse-item has-tone" style="--pulse-col:${lastCrossName ? getPlayerColorOnDark(lastCrossName) : '#94A3B8'};" title="Último enfrentamiento directo">
              <div class="league-pulse-label">Último cruce</div>
              <div class="league-pulse-value">
                ${lastCrossName ? `<span class="truncate text-white font-bold">${esc(lastCrossName)}</span>` : ''}<span class="shrink-0" style="color:${lastCrossName ? getPlayerColorOnDark(lastCrossName) : '#CBD5E1'};">${esc(lastCrossMetric)}</span>
              </div>
            </div>
          </div>

          ${renderRankingPagerBarHtml(0, '#FBBF24')}
        </div>
      `;

      // Desglose de intercambio de Elo por juego (cuando se ven todos los juegos)
      const eloGamesList = Object.values(pairEloByGame)
        .filter((g) => Math.round(g.netA) !== 0)
        .sort((a, b) => Math.abs(b.netA) - Math.abs(a.netA));
      const colA = getPlayerColor(pCtx.playerA);
      const colB = getPlayerColor(pCtx.playerB);

      const vsEloBreakdownHtml = !selectedGameObj && eloGamesList.length > 0 ? `
        <div class="card-pro rounded-[24px] p-4 sm:p-5 anim-in space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h3 class="font-display text-sm font-extrabold text-ink dark:text-white leading-tight">Intercambio Elo por Juego</h3>
              <p class="text-[11px] text-inkMuted dark:text-white/55 mt-0.5">Balance neto en enfrentamientos directos</p>
            </div>
            <span class="font-mono-num text-[10.5px] font-bold text-inkMuted dark:text-white/50">${eloGamesList.length} juegos</span>
          </div>
          <div class="vs-hairline-list">
            ${eloGamesList.slice(0, 6).map((eg) => {
              const g = getGameById(eg.gameId);
              const net = Math.round(eg.netA);
              const winN = net > 0 ? pCtx.playerA : pCtx.playerB;
              const winC = net > 0 ? colA : colB;
              return `
                <button type="button" data-action="filter-stats-game" data-val="${esc(eg.gameId)}"
                  class="btn-tap vs-hairline-btn w-full py-2 px-1 flex items-center justify-between gap-2 text-left rounded-lg">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="w-5 h-5 rounded-md flex items-center justify-center text-white shrink-0" style="background:${g.color};">
                      ${gameIconSvg(g.icon, 'w-3 h-3')}
                    </span>
                    <span class="text-xs font-bold text-ink dark:text-white truncate">${esc(getCompactGameName(g))}</span>
                    <span class="font-mono-num text-[10px] text-inkMuted dark:text-white/45 shrink-0">${eg.duels}p</span>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0 font-mono-num text-xs font-extrabold">
                    <span class="text-[11px] font-bold truncate max-w-[78px]" style="color:${winC};">${esc(winN)}</span>
                    <span class="rating-delta-chip is-pos">+${Math.abs(net)}</span>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      ` : '';

      const vsRankingRowsHtml = `
        <div class="card-pro rounded-[26px] p-4 sm:p-5 space-y-3 anim-in">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h3 class="font-display text-sm sm:text-base font-extrabold text-ink dark:text-white">Cara a Cara por Nota</h3>
              <p class="text-[11px] text-inkMuted dark:text-white/55">Solo enfrentamientos directos (${duelOnlyMatches.length} ${duelOnlyMatches.length === 1 ? 'partida' : 'partidas'})</p>
            </div>
            <span class="text-[11px] font-bold text-inkMuted dark:text-white/55 tabular-nums">2 jug.</span>
          </div>
          <div class="space-y-2">
            ${pairOrdered.map((pl, idx) => renderRankingRow(pl, { forcedRank: idx + 1, showTierAlways: true, hideTitles: true })).join('')}
          </div>
        </div>
      `;

      if (uiState.ratingChartSelectedIdx > vsDuelRating.timeline.length) {
        uiState.ratingChartSelectedIdx = -1;
      }

      const vsEvolutionCardHtml = vsDuelRating.timeline.length >= 1 ? `
        <div class="card-pro pts-editorial-card rounded-[24px] p-4 sm:p-5 anim-in space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h3 class="font-display text-sm font-extrabold text-ink dark:text-white leading-tight">
                ${isSeasonalView ? `Evolución del Duelo · ${esc(activeSeasonObj.label)}` : 'Evolución del Duelo'}
              </h3>
              <p class="text-[11px] text-inkMuted dark:text-white/55 mt-0.5">
                Solo enfrentamientos directos (${duelOnlyMatches.length} ${duelOnlyMatches.length === 1 ? 'partida' : 'partidas'}) · toca un jugador
              </p>
            </div>
            <span class="px-2 py-0.5 rounded-lg bg-amber-500/12 text-amber-800 dark:text-amber-300 text-[10px] font-extrabold tabular-nums shrink-0">VS</span>
          </div>
          <div id="rating-evo-svg-slot"></div>
        </div>
      ` : '';

      const vsSeasonExtraHtml = isSeasonalView && activeSeasonObj.isCurrent
        ? (() => {
            const pairPreview = pairOrdered.map((pl) => {
              const nextPts = computeSoftResetPoints(pl.points);
              return {
                key: pl.key,
                name: pl.name,
                currentNote: pl.note,
                nextStartNote: formatRatingNote(nextPts),
                deltaOnReset: nextPts - pl.points,
              };
            });
            return buildResetPreviewCardHtml(pairPreview);
          })()
        : '';

      if (rankingSlideIdx === 1) {
        const vsMastery = computeMasterySystem(duelOnlyMatches, {
          gameId: uiState.statsFilterGame,
          isSeasonal: isSeasonalView,
          isVsDuel: true,
          includeTimeline: true,
        });
        const mA = vsMastery.byKey[pCtx.keyA] || null;
        const mB = vsMastery.byKey[pCtx.keyB] || null;
        if (mA && mB) {
          const colADark = getPlayerColorOnDark(pCtx.playerA);
          const colBDark = getPlayerColorOnDark(pCtx.playerB);
          const idxDiff = mA.index - mB.index;
          const leadGradeCol = mA.grade.order >= mB.grade.order ? mA.grade.color : mB.grade.color;
          const duelRail = `linear-gradient(90deg, ${mA.grade.color} 0%, ${mB.grade.color} 100%)`;

          const vsMasteryHeroHtml = `
            <div data-ranking-hero-swipe data-deck-len="2"
              class="ranking-arena-hero mastery-arena-hero stats-hero-swipe cover-sheen rounded-[26px] p-4 sm:p-5 text-white ${rankingHeroAnimCls} border border-white/10"
              style="--mg-aura:${mA.grade.aura}; --mg-aura2:${mB.grade.aura};">
              <div class="mastery-top-rail" style="background:${duelRail};" aria-hidden="true"></div>

              <div class="flex items-center justify-between gap-2 mb-3.5 relative z-10">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="px-2 py-0.5 rounded-lg bg-white/10 border border-white/15 text-[10px] font-extrabold uppercase tracking-widest text-amber-200 shrink-0">
                    ${esc(isSeasonalView ? `${activeSeasonObj.label} · Maestría VS` : 'Duelo · Maestría')}
                  </span>
                  <span class="text-[11px] font-bold text-white/70 truncate">${esc(heroScopeSubtitle)}</span>
                </div>
                <button type="button" data-action="open-rating-info" data-tab="mastery"
                  class="btn-tap px-2.5 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[10.5px] font-bold text-white/85 shrink-0">
                  ? C–SS
                </button>
              </div>

              <!-- Cara a Cara de Sellos de Maestría -->
              <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2 relative z-10">
                <button type="button" data-action="open-player-rating-detail" data-key="${esc(mA.key)}" data-season-id="${esc(activeSeasonId)}"
                  class="btn-tap flex flex-col items-center text-center p-2 rounded-2xl bg-white/[0.04] border border-white/10">
                  <div class="mastery-crest-stage is-sm ${mA.grade.cls}">
                    ${renderMasteryCrestSvg(mA.grade.id, `vsmA_${mA.key}`, 'w-16 h-16')}
                  </div>
                  <div class="font-display text-xs sm:text-sm font-extrabold text-white truncate max-w-full mt-1.5">${esc(mA.name)}</div>
                  <div class="text-[9.5px] font-extrabold uppercase tracking-wider mt-0.5 truncate max-w-full" style="color:${mA.grade.colorLight};">${esc(mA.evolvedTitle)}</div>
                  <div class="font-mono-num text-sm font-extrabold text-white mt-1 tabular-nums">${mA.index}<span class="text-[10px] text-white/45 font-semibold">/100</span></div>
                </button>

                <div class="flex flex-col items-center justify-center px-1.5 text-center">
                  <span class="font-mono-num text-[9px] font-bold uppercase tracking-widest text-white/45">Brecha</span>
                  <span class="font-display text-lg font-extrabold tabular-nums mt-0.5" style="color:${idxDiff > 0 ? colADark : idxDiff < 0 ? colBDark : '#CBD5E1'};">
                    ${idxDiff === 0 ? '=' : `+${Math.abs(idxDiff)}`}
                  </span>
                  <span class="font-mono-num text-[9px] font-semibold text-white/45 mt-0.5">${duelOnlyMatches.length}P</span>
                </div>

                <button type="button" data-action="open-player-rating-detail" data-key="${esc(mB.key)}" data-season-id="${esc(activeSeasonId)}"
                  class="btn-tap flex flex-col items-center text-center p-2 rounded-2xl bg-white/[0.04] border border-white/10">
                  <div class="mastery-crest-stage is-sm ${mB.grade.cls}">
                    ${renderMasteryCrestSvg(mB.grade.id, `vsmB_${mB.key}`, 'w-16 h-16')}
                  </div>
                  <div class="font-display text-xs sm:text-sm font-extrabold text-white truncate max-w-full mt-1.5">${esc(mB.name)}</div>
                  <div class="text-[9.5px] font-extrabold uppercase tracking-wider mt-0.5 truncate max-w-full" style="color:${mB.grade.colorLight};">${esc(mB.evolvedTitle)}</div>
                  <div class="font-mono-num text-sm font-extrabold text-white mt-1 tabular-nums">${mB.index}<span class="text-[10px] text-white/45 font-semibold">/100</span></div>
                </button>
              </div>

              <!-- Matriz Comparativa de los 4 Pilares -->
              <div class="mt-3.5 pt-3 border-t border-white/10 space-y-2 relative z-10">
                ${['dom', 'ver', 'sol', 'mom'].map((pk) => {
                  const pA = mA.pillars[pk];
                  const pB = mB.pillars[pk];
                  const tot = Math.max(1, pA.score + pB.score);
                  const wA = Math.round((pA.score / tot) * 100);
                  const wB = 100 - wA;
                  const aLeads = pA.score > pB.score;
                  const bLeads = pB.score > pA.score;
                  return `
                    <div class="space-y-1">
                      <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-[11px]">
                        <div class="flex items-center gap-1.5">
                          ${renderMasteryLetterPillHtml(pA.grade.id)}
                          <span class="font-mono-num font-extrabold tabular-nums ${aLeads ? '' : 'text-white/55'}" style="${aLeads ? `color:${colADark};` : ''}">${pA.score}</span>
                        </div>
                        <span class="font-mono-num text-[9.5px] font-extrabold uppercase tracking-wider text-white/65">${esc(pA.code)} · ${esc(pA.label)}</span>
                        <div class="flex items-center justify-end gap-1.5">
                          <span class="font-mono-num font-extrabold tabular-nums ${bLeads ? '' : 'text-white/55'}" style="${bLeads ? `color:${colBDark};` : ''}">${pB.score}</span>
                          ${renderMasteryLetterPillHtml(pB.grade.id)}
                        </div>
                      </div>
                      <div class="vs-mini-split-track">
                        <span style="width:${wA}%; background:${colADark}; opacity:${aLeads || !bLeads ? 0.95 : 0.38};"></span>
                        <span style="width:${wB}%; background:${colBDark}; opacity:${bLeads || !aLeads ? 0.95 : 0.38};"></span>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>

              ${renderRankingPagerBarHtml(1, leadGradeCol)}
            </div>
          `;

          const vsLicensesPairHtml = `
            <div class="space-y-3 anim-in">
              ${[mA, mB].sort((a, b) => (b.grade.order - a.grade.order) || (b.index - a.index)).map((pm) =>
                renderMasteryIndividualLicenseHtml(pm, {
                  surface: 'modal',
                  uidSeed: `vs_lic_${pm.key}`,
                  subtitle: `En duelos directos · ${pm.wins}V/${pm.plays}P (${pm.winRate}%)`,
                  perGameSeals: !selectedGameObj ? computePlayerPerGameMasteryBadges(pm.key, duelOnlyMatches) : [],
                })
              ).join('')}
            </div>
          `;

          if (uiState.masteryChartSelectedIdx > vsMastery.timeline.length) {
            uiState.masteryChartSelectedIdx = -1;
          }
          const vsMasteryEvoHtml = vsMastery.timeline.length >= 1 ? `
            <div class="card-pro pts-editorial-card rounded-[24px] p-4 sm:p-5 anim-in space-y-2.5">
              <div class="flex items-center justify-between gap-2">
                <div>
                  <h3 class="font-display text-sm font-extrabold text-ink dark:text-white leading-tight">
                    ${isSeasonalView ? `Curva de Maestría · ${esc(activeSeasonObj.label)}` : 'Evolución de Maestría'}
                  </h3>
                  <p class="text-[11px] text-inkMuted dark:text-white/55 mt-0.5">
                    Índice 0–100 con cortes de rango · desliza para explorar
                  </p>
                </div>
                <span class="px-2 py-0.5 rounded-lg bg-rose-500/12 text-rose-700 dark:text-rose-300 text-[10px] font-extrabold tabular-nums shrink-0">C–SS</span>
              </div>
              <div id="mastery-evo-svg-slot"></div>
            </div>
          ` : '';

          container.innerHTML = `
            ${topControlsHtml}
            <div class="space-y-4 ${subTabAnimCls}">
              ${seasonBarHtml}
              ${vsMasteryHeroHtml}
              ${vsLicensesPairHtml}
              ${vsMasteryEvoHtml}
            </div>
          `;
          requestAnimationFrame(syncSegmentedControls);
          attachRankingHeroSwipe(container);
          if (vsMastery.timeline.length >= 1) {
            mountMasteryChart(vsMastery, highlightKeys, { onlyHighlighted: true, allowSingleStep: true });
          }
          return;
        }
      }

      container.innerHTML = `
        ${topControlsHtml}
        <div class="space-y-4 ${subTabAnimCls}">
          ${seasonBarHtml}
          ${vsRankingHeroHtml}
          ${vsRankingRowsHtml}
          ${vsSeasonExtraHtml}
          ${vsEloBreakdownHtml}
          ${vsEvolutionCardHtml}
        </div>
      `;
      requestAnimationFrame(syncSegmentedControls);
      attachRankingHeroSwipe(container);
      if (vsDuelRating.timeline.length >= 1) {
        mountRankingChart(vsDuelRating, highlightKeys, { onlyHighlighted: true, allowSingleStep: true });
      }
      return;
    }

    if (rankingSlideIdx === 1) {
      const masteryData = computeMasterySystem(activeScopeMatchesForRanking, {
        gameId: uiState.statsFilterGame,
        isSeasonal: isSeasonalView,
        includeTimeline: true,
      });

      if (masteryData.players.length > 0) {
        const mLeader = masteryData.players[0];
        const isSingleMode = pCtx.mode === 'single' && Boolean(masteryData.byKey[pCtx.keyA]);
        const singlePm = isSingleMode ? masteryData.byKey[pCtx.keyA] : null;
        const heroAccentGrade = singlePm ? singlePm.grade : mLeader.grade;

        let masteryHeroHtml = '';
        if (singlePm) {
          const singleSeals = !selectedGameObj
            ? computePlayerPerGameMasteryBadges(singlePm.key, activeScopeMatchesForRanking)
            : [];
          masteryHeroHtml = `
            <div data-ranking-hero-swipe data-deck-len="2"
              class="ranking-arena-hero mastery-arena-hero stats-hero-swipe cover-sheen rounded-[26px] p-4 sm:p-5 text-white ${rankingHeroAnimCls} border border-white/10"
              style="--mg-aura:${singlePm.grade.aura}; --mg-aura2:${singlePm.grade.aura};">
              <div class="mastery-top-rail" style="background:${singlePm.grade.rail};" aria-hidden="true"></div>

              <div class="flex items-center justify-between gap-2 mb-3 relative z-10">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="px-2 py-0.5 rounded-lg bg-white/10 border border-white/15 text-[10px] font-extrabold uppercase tracking-widest text-amber-200 shrink-0">
                    ${esc(isSeasonalView ? `${activeSeasonObj.label} · Licencia` : 'Licencia de Maestría')}
                  </span>
                  <span class="text-[11px] font-bold text-white/70 truncate">${esc(heroScopeSubtitle)}</span>
                </div>
                <button type="button" data-action="open-rating-info" data-tab="mastery"
                  class="btn-tap px-2.5 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[10.5px] font-bold text-white/85 shrink-0">
                  ? C–SS
                </button>
              </div>

              ${renderMasteryIndividualLicenseHtml(singlePm, {
                surface: 'dark',
                uidSeed: `single_${singlePm.key}`,
                showHeaderBadge: true,
                perGameSeals: singleSeals,
              })}

              ${renderRankingPagerBarHtml(1, singlePm.grade.color)}
            </div>
          `;
        } else {
          const mPodium = masteryData.players.slice(0, 3);
          const mOrdered = mPodium.length === 3 ? [mPodium[1], mPodium[0], mPodium[2]] : mPodium;

          const renderMasteryPodiumSlot = (pm) => {
            const isFirst = pm.rank === 1;
            const slotCls = isFirst ? 'is-first' : (pm.rank === 2 ? 'is-second' : 'is-third');
            const isFocused = highlightKeys && highlightKeys.has(pm.key);
            return `
              <button type="button" data-action="open-player-rating-detail" data-key="${esc(pm.key)}" data-season-id="${esc(activeSeasonId)}"
                class="podium-slot mastery-podium-slot ${pm.grade.cls} btn-tap ${slotCls} ${isFocused ? 'is-vs-focus' : ''}"
                style="--mg-col:${pm.grade.color}; --mg-aura:${pm.grade.aura};">
                <div class="mastery-crest-stage is-podium ${pm.grade.cls}">
                  ${renderMasteryCrestSvg(pm.grade.id, `mpod_${pm.key}`, isFirst ? 'w-14 h-14' : 'w-12 h-12')}
                </div>
                <div class="font-display text-xs sm:text-sm font-extrabold text-white truncate max-w-full mt-1.5">${esc(pm.name)}</div>
                <div class="text-[9.5px] font-extrabold leading-none mt-0.5 truncate max-w-full" style="color:${pm.grade.colorLight};">${esc(pm.evolvedTitle)}</div>
                <div class="mt-1.5 flex items-baseline justify-center gap-0.5">
                  <span class="font-display ${isFirst ? 'text-xl' : 'text-lg'} font-extrabold text-white tabular-nums leading-none">${pm.index}</span>
                  <span class="font-mono-num text-[9px] text-white/50">/100</span>
                </div>
                <div class="mt-1.5 grid grid-cols-2 gap-1 w-full">
                  ${pm.pillarList.map((pil) => `
                    <span class="mastery-mini-chip">
                      <span class="text-white/55">${esc(pil.code)}</span>
                      <strong style="color:${pil.grade.colorLight};">${esc(pil.grade.id)}</strong>
                    </span>
                  `).join('')}
                </div>
              </button>
            `;
          };

          const bestDom = [...masteryData.players].sort((a, b) => b.pillars.dom.score - a.pillars.dom.score)[0];
          const bestMom = [...masteryData.players].sort((a, b) => b.pillars.mom.score - a.pillars.mom.score)[0];
          const closestAsc = [...masteryData.players]
            .filter((p) => p.nextGrade)
            .sort((a, b) => (a.isLocked ? 1 : 0) - (b.isLocked ? 1 : 0) || a.ptsToNext - b.ptsToNext)[0] || null;

          masteryHeroHtml = `
            <div data-ranking-hero-swipe data-deck-len="2"
              class="ranking-arena-hero mastery-arena-hero stats-hero-swipe cover-sheen rounded-[26px] p-4 sm:p-5 text-white ${rankingHeroAnimCls} border border-white/10"
              style="--mg-aura:${mLeader.grade.aura}; --mg-aura2:rgba(52, 211, 153, 0.14);">
              <div class="mastery-top-rail" style="background:${mLeader.grade.rail};" aria-hidden="true"></div>

              <div class="flex items-center justify-between gap-2 mb-3.5 relative z-10">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="px-2 py-0.5 rounded-lg bg-white/10 border border-white/15 text-[10px] font-extrabold uppercase tracking-widest text-amber-200 shrink-0">
                    ${esc(isSeasonalView ? `${activeSeasonObj.label} · Maestría` : 'Maestría · C–SS')}
                  </span>
                  <span class="text-[11px] font-bold text-white/75 truncate">${esc(heroScopeSubtitle)}</span>
                </div>
                <button type="button" data-action="open-rating-info" data-tab="mastery"
                  class="btn-tap px-2.5 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[10.5px] font-bold text-white/85 shrink-0">
                  ? C–SS
                </button>
              </div>

              ${mPodium.length >= 2 ? `
                <div class="ranking-podium-grid ${mPodium.length === 2 ? 'is-duo' : ''} relative z-10">
                  ${mOrdered.map(renderMasteryPodiumSlot).join('')}
                </div>
              ` : renderMasteryIndividualLicenseHtml(mLeader, { surface: 'dark', uidSeed: `mlead_${mLeader.key}` })}

              <div class="mt-3.5 league-pulse-grid relative z-10">
                ${bestDom ? `
                  <button type="button" data-action="open-player-rating-detail" data-key="${esc(bestDom.key)}" data-season-id="${esc(activeSeasonId)}"
                    class="league-pulse-item has-tone is-interactive btn-tap text-left" style="--pulse-col:${bestDom.pillars.dom.grade.color};">
                    <div class="league-pulse-label">Dominio #1</div>
                    <div class="league-pulse-value">
                      <span class="truncate text-white font-bold">${esc(bestDom.name)}</span>
                      <span class="shrink-0" style="color:${bestDom.pillars.dom.grade.colorLight};">${esc(bestDom.pillars.dom.grade.id)}</span>
                    </div>
                  </button>
                ` : ''}
                ${bestMom ? `
                  <button type="button" data-action="open-player-rating-detail" data-key="${esc(bestMom.key)}" data-season-id="${esc(activeSeasonId)}"
                    class="league-pulse-item has-tone is-interactive btn-tap text-left" style="--pulse-col:${bestMom.pillars.mom.grade.color};">
                    <div class="league-pulse-label">En forma</div>
                    <div class="league-pulse-value">
                      <span class="truncate text-white font-bold">${esc(bestMom.name)}</span>
                      <span class="shrink-0" style="color:${bestMom.pillars.mom.grade.colorLight};">${esc(bestMom.pillars.mom.grade.id)}</span>
                    </div>
                  </button>
                ` : ''}
                ${closestAsc ? `
                  <button type="button" data-action="open-player-rating-detail" data-key="${esc(closestAsc.key)}" data-season-id="${esc(activeSeasonId)}"
                    class="league-pulse-item has-tone is-interactive btn-tap text-left" style="--pulse-col:${closestAsc.nextGrade.color};"
                    title="${esc(`${closestAsc.name}: ${closestAsc.diagnosis}`)}">
                    <div class="league-pulse-label">Próx. ${esc(closestAsc.nextGrade.id)}</div>
                    <div class="league-pulse-value">
                      <span class="truncate text-white font-bold">${esc(closestAsc.name)}</span>
                      <span class="shrink-0" style="color:${closestAsc.nextGrade.colorLight};">${closestAsc.isLocked ? '🔒' : `-${closestAsc.ptsToNext}p`}</span>
                    </div>
                  </button>
                ` : ''}
              </div>

              ${renderRankingPagerBarHtml(1, heroAccentGrade.color)}
            </div>
          `;
        }

        const masteryListHtml = `
          <div class="card-pro rounded-[24px] p-4 sm:p-5 anim-in">
            <div class="flex items-center justify-between gap-2 mb-3">
              <div>
                <h3 class="font-display text-sm font-extrabold text-ink dark:text-white">
                  ${isSeasonalView ? `Licencias · ${esc(activeSeasonObj.label)}` : 'Licencias de Maestría'}
                </h3>
                <p class="text-[11px] text-inkMuted dark:text-white/55">
                  4 pilares + candados · toca un jugador para su radiografía
                </p>
              </div>
              <span class="text-[11px] font-bold text-inkMuted dark:text-white/55 tabular-nums">${masteryData.players.length} jug.</span>
            </div>

            <div class="space-y-2.5">
              ${masteryData.players.map((pm) => {
                const isHl = highlightKeys && highlightKeys.has(pm.key);
                const g = pm.grade;
                const pCol = getPlayerColor(pm.name);
                return `
                  <button type="button" data-action="open-player-rating-detail" data-key="${esc(pm.key)}" data-season-id="${esc(activeSeasonId)}"
                    class="mastery-row-card ${g.cls} btn-tap ${isHl ? 'is-highlighted' : ''}"
                    style="--mg-col:${g.color}; --mg-col-light:${g.colorLight}; --mg-col-dark:${g.colorDark}; --mg-aura:${g.aura}; --row-accent:${pCol};">
                    <div class="flex items-center justify-between gap-2.5">
                      <div class="flex items-center gap-2.5 min-w-0">
                        <div class="mastery-crest-stage is-row ${g.cls}">
                          ${renderMasteryCrestSvg(g.id, `mrow_${pm.key}`, 'w-11 h-11')}
                        </div>
                        <div class="min-w-0">
                          <div class="flex items-center gap-1.5 min-w-0">
                            <span class="text-sm font-extrabold text-ink dark:text-white truncate">${esc(pm.name)}</span>
                            <span class="mastery-evolved-lbl text-[10px] font-extrabold shrink-0">${esc(pm.evolvedTitle)}</span>
                            ${pm.provisional ? `<span class="px-1.5 py-0.5 rounded bg-black/[0.06] dark:bg-white/10 text-[9px] font-bold text-inkMuted dark:text-white/55 shrink-0">Prov.</span>` : ''}
                          </div>
                          <div class="mt-1 flex flex-wrap items-center gap-1">
                            ${pm.pillarList.map((pil) => `
                              <span class="mastery-row-pil">
                                <span class="text-inkMuted dark:text-white/50">${esc(pil.code)}</span>
                                ${renderMasteryLetterPillHtml(pil.grade.id, 'is-xs')}
                              </span>
                            `).join('')}
                          </div>
                        </div>
                      </div>

                      <div class="text-right shrink-0">
                        <div class="font-display text-xl font-extrabold tabular-nums leading-none text-ink dark:text-white">${pm.index}</div>
                        <div class="font-mono-num text-[9.5px] font-bold text-inkMuted dark:text-white/45 mt-0.5">/ 100</div>
                      </div>
                    </div>

                    <div class="mt-2.5 space-y-1.5">
                      <div class="mastery-prog-track">
                        <div class="mastery-prog-fill ${g.id === 'SS' ? 'is-ss-bar' : ''}" style="width:${pm.progressPct}%; background:${g.rail};"></div>
                      </div>
                      <div class="flex items-center justify-between gap-2 text-[10.5px]">
                        <span class="${pm.isLocked ? 'font-bold text-amber-700 dark:text-amber-300' : 'font-semibold text-inkMuted dark:text-white/60'} truncate">
                          ${pm.isLocked ? '🔒 ' : ''}${esc(pm.diagnosis)}
                        </span>
                        <span class="font-mono-num text-[10px] font-semibold text-inkMuted dark:text-white/45 shrink-0 tabular-nums">${pm.wins}V/${pm.plays}P</span>
                      </div>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        `;

        if (uiState.masteryChartSelectedIdx > masteryData.timeline.length) {
          uiState.masteryChartSelectedIdx = -1;
        }
        const masteryEvoCardHtml = masteryData.timeline.length >= 2 ? `
          <div class="card-pro pts-editorial-card rounded-[24px] p-4 sm:p-5 anim-in space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <div>
                <h3 class="font-display text-sm font-extrabold text-ink dark:text-white leading-tight">
                  ${isSeasonalView ? `Evolución Maestría · ${esc(activeSeasonObj.label)}` : 'Evolución de Maestría'}
                </h3>
                <p class="text-[11px] text-inkMuted dark:text-white/55 mt-0.5">
                  Desliza sobre la gráfica · líneas de corte por letra
                </p>
              </div>
              <span class="px-2 py-0.5 rounded-lg bg-rose-500/12 text-rose-700 dark:text-rose-300 text-[10px] font-extrabold tabular-nums shrink-0">0–100</span>
            </div>
            <div id="mastery-evo-svg-slot"></div>
          </div>
        ` : '';

        container.innerHTML = `
          ${topControlsHtml}
          <div class="space-y-4 ${subTabAnimCls}">
            ${seasonBarHtml}
            ${masteryHeroHtml}
            ${masteryListHtml}
            ${seasonExtraCardHtml}
            ${masteryEvoCardHtml}
          </div>
        `;
        requestAnimationFrame(syncSegmentedControls);
        attachRankingHeroSwipe(container);
        if (masteryData.timeline.length >= 2) {
          mountMasteryChart(masteryData, highlightKeys);
        }
        return;
      }
    }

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
    attachRankingHeroSwipe(container);
    mountRankingChart(viewRating, highlightKeys);
    return;
  }

  // ==================== SUB-VISTA: INSIGNIAS 3.0 (TÍTULOS EN JUEGO | HITOS PERMANENTES) ====================
  if (uiState.statsSubTab === 'badges') {
    let uidCounter = 1;
    const nextUid = () => `b3_${uidCounter++}`;

    const scopedBadges = selectedGameObj ? buildScopedBadgesForGame(badgesData, selectedGameObj, pCtx) : badgesData;
    const milestonesRes = computeCareerMilestones(pCtx.scopedMatches, pCtx);
    const activeViewMode = uiState.badgesViewMode === 'milestones' ? 'milestones' : 'titles';

    const milestonesUnlockedCount = milestonesRes.mode === 'vs'
      ? (milestonesRes.dataA.totalUnlocked + milestonesRes.dataB.totalUnlocked)
      : milestonesRes.data.totalUnlocked;
    const milestonesTotalCount = milestonesRes.mode === 'vs'
      ? (milestonesRes.dataA.totalItems * 2)
      : milestonesRes.data.totalItems;

    const modeSwitchHtml = `
      <div class="trophy-mode-switch" role="tablist" aria-label="Vista de Insignias">
        <button type="button" role="tab" aria-selected="${activeViewMode === 'titles'}" data-action="set-badges-view-mode" data-val="titles"
          class="btn-tap trophy-mode-btn ${activeViewMode === 'titles' ? 'is-active' : ''}">
          <span>Títulos en juego</span>
          <span class="trophy-mode-cnt font-mono-num">${scopedBadges.totalBadgesCount}</span>
        </button>
        <button type="button" role="tab" aria-selected="${activeViewMode === 'milestones'}" data-action="set-badges-view-mode" data-val="milestones"
          class="btn-tap trophy-mode-btn ${activeViewMode === 'milestones' ? 'is-active' : ''}">
          <span>Hitos y Hazañas</span>
          <span class="trophy-mode-cnt font-mono-num">${milestonesRes.mode === 'vs' ? `${milestonesRes.dataA.totalUnlocked}–${milestonesRes.dataB.totalUnlocked}` : `${milestonesUnlockedCount}/${milestonesTotalCount}`}</span>
        </button>
      </div>
    `;

    // ==================== MODO B: HITOS DE CARRERA Y HAZAÑAS ESPECIALES ====================
    if (activeViewMode === 'milestones') {
      const renderFeatRow = (f, uid) => {
        const tm = getBadgeTierMeta(f.tier);
        const canOpen = Boolean(f.unlocked && f.matchId);
        const tag = canOpen ? 'button' : 'div';
        const attrs = canOpen
          ? `type="button" data-action="open-feat-match" data-id="${esc(f.matchId)}" class="btn-tap feat-row-v3 is-unlocked is-clickable w-full text-left"`
          : `class="feat-row-v3 ${f.unlocked ? 'is-unlocked' : 'is-locked'}"`;
        return `
          <${tag} ${attrs}>
            ${badgeMedalSvg(f.unlocked ? f.tier : 'locked', f.symbol, uid, 'w-10 h-10', { cut: f.cut, mineral: f.mineral })}
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="font-display text-[12.5px] font-extrabold text-ink dark:text-white truncate leading-tight">${esc(f.title)}</span>
                ${f.unlocked && f.count > 1 ? `<span class="trophy-metric-pill ${tm.pill} font-mono-num shrink-0">×${f.count}</span>` : ''}
              </div>
              <div class="text-[10.5px] ${f.unlocked ? 'text-inkMuted dark:text-white/62 font-semibold' : 'text-inkMuted/75 dark:text-white/42'} truncate mt-0.5 leading-tight">
                ${f.unlocked ? esc(f.detail || f.requirement) : esc(f.requirement)}
              </div>
              ${f.unlocked && f.sub ? `<div class="font-mono-num text-[9.5px] text-inkMuted/75 dark:text-white/45 truncate mt-0.5">${esc(f.sub)}</div>` : ''}
            </div>
            <div class="shrink-0 flex items-center gap-1">
              ${f.unlocked
                ? (canOpen
                    ? `<span class="feat-open-chip font-mono-num">Ver →</span>`
                    : `<span class="feat-check-ico" aria-label="Desbloqueado">✓</span>`)
                : `<span class="feat-lock-chip font-mono-num">Bloq.</span>`}
            </div>
          </${tag}>
        `;
      };

      const renderProgressiveCard = (m, uid) => {
        latestMilestonesById[m.id] = m;
        const pillTm = getBadgeTierMeta(m.unlocked ? (m.pillTier || 'platinum') : 'platinum');
        const barCol = m.accentCol || getBadgeTierMeta(m.mineral || m.tier).col;
        return `
          <button type="button" data-milestone-id="${esc(m.id)}" class="ms-card-v3 btn-tap w-full text-left ${m.unlocked ? 'is-unlocked' : 'is-locked'}">
            <div class="flex items-center gap-3 min-w-0">
              ${badgeMedalSvg(m.unlocked ? (m.mineral || m.tier) : 'locked', m.symbol, uid, 'w-11 h-11', { cut: m.cut, mineral: m.mineral, mountLevel: m.mountLevel || m.level })}
              <div class="min-w-0 flex-1">
                <div class="flex items-center justify-between gap-1.5">
                  <span class="font-display text-[12.5px] font-extrabold text-ink dark:text-white truncate leading-tight">${esc(m.title)}</span>
                  ${m.unlocked
                    ? `<span class="trophy-metric-pill ${pillTm.pill} font-mono-num shrink-0">${m.isMax ? `★ ${m.roman}` : `Niv. ${m.roman}`}</span>`
                    : `<span class="feat-lock-chip font-mono-num shrink-0">0/${m.steps[0]}</span>`}
                </div>
                <div class="text-[10.5px] text-inkMuted dark:text-white/52 truncate mt-0.5">${esc(m.desc)}</div>
                <div class="mt-2 flex items-center gap-2">
                  <div class="ms-bar-track flex-1">
                    <div class="ms-bar-fill ${m.isMax ? 'is-max' : ''}" style="width:${m.pct}%; ${m.unlocked ? `--ms-col:${barCol};` : ''}"></div>
                  </div>
                  <span class="font-mono-num text-[9.5px] font-bold text-inkMuted dark:text-white/55 shrink-0 tabular-nums">${esc(m.progressLabel)}</span>
                </div>
              </div>
            </div>
          </button>
        `;
      };

      let milestonesBodyHtml = '';

      if (milestonesRes.mode === 'vs') {
        const dA = milestonesRes.dataA;
        const dB = milestonesRes.dataB;
        const colA = getPlayerColorOnDark(milestonesRes.playerA);
        const colB = getPlayerColorOnDark(milestonesRes.playerB);

        milestonesBodyHtml = `
          <div class="ms-hero-v3">
            <div class="rbd-hero-rail" aria-hidden="true"></div>
            <div class="font-mono-num text-[9.5px] font-bold uppercase tracking-[0.11em] text-white/55 mb-2.5">Carrera Permanente · Duelo</div>
            <div class="grid grid-cols-2 gap-2.5">
              ${[
                { nm: milestonesRes.playerA, d: dA, col: colA, win: dA.totalLevels > dB.totalLevels },
                { nm: milestonesRes.playerB, d: dB, col: colB, win: dB.totalLevels > dA.totalLevels },
              ].map((s) => `
                <div class="rbd-hcell ${s.win ? 'is-winner' : ''}">
                  <div class="rbd-hcell-top">
                    <span class="rbd-hdot" style="background:${s.col};"></span>
                    <span class="rbd-hname">${esc(s.nm)}</span>
                    ${s.win ? `<span class="star-glyph text-[10px] text-amber-300 leading-none shrink-0">★</span>` : ''}
                  </div>
                  <div class="rbd-hscore tabular-nums"><span>${s.d.totalUnlocked}</span><span class="rbd-hunit">/ ${s.d.totalItems}</span></div>
                  <div class="rbd-hstat font-mono-num">${s.d.totalLevels} niveles · ${s.d.unlockedFeats} hazañas</div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="space-y-2">
            <div class="trophy-sec-hdr px-0.5">
              <span class="font-display text-[11.5px] font-extrabold uppercase tracking-[0.1em] text-ink dark:text-white">Progreso de carrera</span>
              <span class="trophy-section-line"></span>
            </div>
            <div class="trophy-sheet-card">
              ${dA.progressive.map((mA, idx) => {
                const mB = dB.progressive[idx];
                const leadA = mA.value > mB.value;
                const leadB = mB.value > mA.value;
                return `
                  <div class="trophy-hl-row">
                    ${badgeMedalSvg((mA.level > 0 || mB.level > 0) ? (mA.mineral || mA.tier) : 'locked', mA.symbol, nextUid(), 'w-9 h-9', { cut: mA.cut, mineral: mA.mineral, mountLevel: Math.max(mA.mountLevel || mA.level, mB.mountLevel || mB.level) })}
                    <div class="min-w-0 flex-1">
                      <div class="font-display text-[12px] font-extrabold text-ink dark:text-white truncate">${esc(mA.title)}</div>
                      <div class="text-[10px] text-inkMuted dark:text-white/50 truncate">${esc(mA.desc)}</div>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0 font-mono-num text-[11px] font-extrabold tabular-nums">
                      <span class="px-2 py-0.5 rounded-md ${leadA ? 'bg-emeraldBrand/14 text-emeraldBrand dark:text-emerald-300' : 'bg-black/[0.05] dark:bg-white/[0.07] text-inkMuted dark:text-white/65'}">${mA.value}${mA.roman ? `·${mA.roman}` : ''}</span>
                      <span class="text-[9.5px] text-inkMuted/45">vs</span>
                      <span class="px-2 py-0.5 rounded-md ${leadB ? 'bg-emeraldBrand/14 text-emeraldBrand dark:text-emerald-300' : 'bg-black/[0.05] dark:bg-white/[0.07] text-inkMuted dark:text-white/65'}">${mB.value}${mB.roman ? `·${mB.roman}` : ''}</span>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="space-y-2">
            <div class="trophy-sec-hdr px-0.5">
              <span class="font-display text-[11.5px] font-extrabold uppercase tracking-[0.1em] text-ink dark:text-white">Hazañas especiales</span>
              <span class="trophy-section-line"></span>
            </div>
            <div class="trophy-sheet-card">
              ${dA.specialFeats.map((fA, idx) => {
                const fB = dB.specialFeats[idx];
                const anyOn = fA.unlocked || fB.unlocked;
                return `
                  <div class="trophy-hl-row ${anyOn ? '' : 'opacity-60'}">
                    ${badgeMedalSvg(anyOn ? fA.tier : 'locked', fA.symbol, nextUid(), 'w-9 h-9', { cut: fA.cut, mineral: fA.mineral })}
                    <div class="min-w-0 flex-1">
                      <div class="font-display text-[12px] font-extrabold text-ink dark:text-white truncate">${esc(fA.title)}</div>
                      <div class="text-[10px] text-inkMuted dark:text-white/50 truncate">${esc(fA.requirement)}</div>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0 font-mono-num text-[10.5px] font-extrabold">
                      <span class="px-2 py-0.5 rounded-md ${fA.unlocked ? 'bg-emeraldBrand/14 text-emeraldBrand dark:text-emerald-300' : 'bg-black/[0.04] dark:bg-white/[0.05] text-inkMuted/50'}">${fA.unlocked ? `✓${fA.count > 1 ? `×${fA.count}` : ''}` : '—'}</span>
                      <span class="px-2 py-0.5 rounded-md ${fB.unlocked ? 'bg-emeraldBrand/14 text-emeraldBrand dark:text-emerald-300' : 'bg-black/[0.04] dark:bg-white/[0.05] text-inkMuted/50'}">${fB.unlocked ? `✓${fB.count > 1 ? `×${fB.count}` : ''}` : '—'}</span>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      } else {
        const d = milestonesRes.data;
        const isSingle = milestonesRes.mode === 'single';
        const pCol = isSingle ? getPlayerColor(milestonesRes.subjectName) : '#10B981';
        const sortedFeats = [...d.specialFeats].sort((a, b) => (b.unlocked ? 1 : 0) - (a.unlocked ? 1 : 0));

        milestonesBodyHtml = `
          <div class="ms-hero-v3" style="--g-col:${pCol};">
            <div class="rbd-hero-rail" aria-hidden="true"></div>
            <div class="flex items-center justify-between gap-3 relative z-10">
              <div class="flex items-center gap-2.5 min-w-0">
                ${isSingle
                  ? renderPlayerAvatarHtml(milestonesRes.subjectName, 'w-10 h-10 text-xs ring-2 ring-white/20 shrink-0')
                  : `<span class="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-amber-300 shrink-0">${gameIconSvg('crown', 'w-5 h-5')}</span>`}
                <div class="min-w-0">
                  <div class="font-mono-num text-[9.5px] font-bold uppercase tracking-[0.11em] text-amber-300/90">
                    ${isSingle ? 'Carrera Permanente' : 'Hitos de la Ludoteca'}
                  </div>
                  <h3 class="font-display text-base font-extrabold text-white truncate leading-tight">${esc(milestonesRes.subjectName)}</h3>
                  <div class="font-mono-num text-[10.5px] text-white/62 mt-0.5 tabular-nums">
                    ${d.totalUnlocked}/${d.totalItems} logrados · ${d.unlockedFeats} ${d.unlockedFeats === 1 ? 'hazaña' : 'hazañas'}
                  </div>
                </div>
              </div>
              <div class="text-right shrink-0">
                <div class="font-display text-2xl font-extrabold text-amber-300 leading-none tabular-nums">${d.completionPct}%</div>
                <div class="font-mono-num text-[9.5px] font-bold text-white/50 mt-0.5">Niv. ${d.totalLevels}/${d.maxLevels}</div>
              </div>
            </div>
            <div class="mt-3.5 ms-hero-bar">
              <div class="ms-hero-bar-fill" style="width:${d.completionPct}%;"></div>
            </div>
          </div>

          <div class="space-y-2">
            <div class="trophy-sec-hdr px-0.5">
              <span class="font-display text-[11.5px] font-extrabold uppercase tracking-[0.1em] text-ink dark:text-white">Hitos de carrera</span>
              <span class="trophy-section-line"></span>
              <span class="font-mono-num text-[10.5px] font-bold text-inkMuted dark:text-white/55 shrink-0">${d.unlockedProg}/${d.progressive.length}</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 stagger-list">
              ${d.progressive.map((m) => renderProgressiveCard(m, nextUid())).join('')}
            </div>
          </div>

          <div class="space-y-2 pt-0.5">
            <div class="trophy-sec-hdr px-0.5">
              <span class="font-display text-[11.5px] font-extrabold uppercase tracking-[0.1em] text-ink dark:text-white">Hazañas especiales</span>
              <span class="trophy-section-line"></span>
              <span class="font-mono-num text-[10.5px] font-bold text-inkMuted dark:text-white/55 shrink-0">${d.unlockedFeats}/${d.specialFeats.length}</span>
            </div>
            <div class="trophy-sheet-card stagger-list">
              ${sortedFeats.map((f) => renderFeatRow(f, nextUid())).join('')}
            </div>
          </div>
        `;
      }

      container.innerHTML = `
        ${topControlsHtml}
        <div class="space-y-3.5 ${subTabAnimCls}">
          ${modeSwitchHtml}
          ${milestonesBodyHtml}
        </div>
      `;
      requestAnimationFrame(syncSegmentedControls);
      return;
    }

    // ==================== MODO A: TÍTULOS EN JUEGO (CORONAS ACTIVAS) ====================
    const isVsBadges = pCtx.mode === 'vs';
    const bFilter = isVsBadges ? (uiState.badgesVsFilter || 'all') : 'all';
    const matchesBadgeFilter = (b) => {
      if (!isVsBadges || bFilter === 'all') return true;
      if (bFilter === 'gold') return !b.unclaimed && b.tier === 'gold';
      if (bFilter === 'A') return !b.isTeamBadge && !b.unclaimed && (b.holders || []).some((nm) => normName(nm) === pCtx.keyA);
      if (bFilter === 'B') return !b.isTeamBadge && !b.unclaimed && (b.holders || []).some((nm) => normName(nm) === pCtx.keyB);
      return true;
    };

    const allBadgesInView = [
      ...(selectedGameObj ? [] : badgesData.globalBadges),
      ...(scopedBadges.gameSections || []).flatMap((s) => s.badges || []),
    ];
    const cntAll = allBadgesInView.filter((b) => !b.unclaimed).length;
    const cntA = isVsBadges ? allBadgesInView.filter((b) => !b.isTeamBadge && (b.holders || []).some((nm) => normName(nm) === pCtx.keyA)).length : 0;
    const cntB = isVsBadges ? allBadgesInView.filter((b) => !b.isTeamBadge && (b.holders || []).some((nm) => normName(nm) === pCtx.keyB)).length : 0;
    const cntGold = allBadgesInView.filter((b) => !b.unclaimed && b.tier === 'gold').length;

    const vsFilterBarHtml = isVsBadges && cntAll > 0 ? `
      <div class="vs-badges-filter-bar no-scrollbar flex items-center gap-1.5">
        ${[
          { id: 'all',  label: 'Todas',      cnt: cntAll,  dot: '' },
          { id: 'A',    label: pCtx.playerA, cnt: cntA,    dot: getPlayerColor(pCtx.playerA) },
          { id: 'B',    label: pCtx.playerB, cnt: cntB,    dot: getPlayerColor(pCtx.playerB) },
          { id: 'gold', label: 'Solo Oro',   cnt: cntGold, dot: '#F59E0B' },
        ].map((f) => `
          <button type="button" data-action="set-badges-vs-filter" data-val="${f.id}"
            class="season-pill btn-tap shrink-0 ${bFilter === f.id ? 'is-active' : ''}">
            ${f.dot ? `<span class="w-2 h-2 rounded-full shrink-0" style="background:${f.dot};"></span>` : ''}
            <span>${esc(f.label)}</span>
            <span class="font-mono-num text-[10px] opacity-75">${f.cnt}</span>
          </button>
        `).join('')}
      </div>
    ` : '';

    const trophyBadges = isVsBadges && bFilter === 'gold'
      ? buildFilteredTrophyBadges(scopedBadges, pCtx, selectedGameObj, 'gold')
      : scopedBadges;

    latestTrophyHallCtx = { badgesData: trophyBadges, pCtx, gameObj: selectedGameObj, filterMode: bFilter };
    const medalTableHtml = trophyBadges.medalTable.length > 0
      ? `<div id="trophy-hall-slot">${buildTrophyHallCardHtml(trophyBadges, pCtx, `th_${Date.now().toString(36)}`, selectedGameObj, bFilter)}</div>`
      : '';

    const allRelics = selectedGameObj ? [] : (badgesData.globalBadges || []);
    latestRelicsById = {};
    allRelics.forEach((r) => { if (r && r.id) latestRelicsById[r.id] = r; });
    const filteredGlobal = allRelics.filter(matchesBadgeFilter);
    const claimedRelicsCount = allRelics.filter((b) => !b.unclaimed).length;
    const showReliquaryTray = !selectedGameObj && allRelics.length > 0 && bFilter === 'all';

    const reliquaryTrayHtml = showReliquaryTray ? `
      <div class="reliquary-tray">
        <div class="reliquary-tray-rail" aria-hidden="true"></div>
        <div class="flex items-center justify-between gap-2 mb-3 relative z-10">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.75)] shrink-0"></span>
            <span class="font-mono-num text-[10px] font-extrabold uppercase tracking-[0.13em] text-amber-200/90 truncate">${isVsBadges ? 'Las 6 Reliquias · Duelo' : 'Las 6 Reliquias'}</span>
          </div>
          <span class="font-mono-num text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-white/10 text-white/80 tabular-nums shrink-0">${claimedRelicsCount}/${allRelics.length} activas</span>
        </div>
        <div class="reliquary-grid relative z-10">
          ${allRelics.map((b) => {
            const isOff = Boolean(b.unclaimed);
            const tm = getBadgeTierMeta(isOff ? 'platinum' : b.tier);
            const holdersArr = Array.isArray(b.holders) ? b.holders.filter(Boolean) : [];
            const tip = isOff
              ? `${b.relicFull || b.title} (${b.title}): Sin dueño todavía`
              : `${b.relicFull || b.title} (${b.title}): ${formatHolderNames(holdersArr)} · ${b.metric}`;
            const ownerBadgeHtml = isOff
              ? `<span class="reliquary-empty-dot" aria-hidden="true"></span>`
              : `<span class="avatar-stack is-relic">
                  ${holdersArr.slice(0, 2).map((nm) => renderPlayerAvatarHtml(nm, 'w-[18px] h-[18px] text-[8px] ring-1 ring-[#0D1412]')).join('')}
                </span>`;
            return `
              <button type="button" data-relic-id="${esc(b.id)}"
                class="reliquary-slot btn-tap ${isOff ? 'is-unclaimed' : ''}"
                style="--rq-col:${isOff ? '#64748B' : tm.col};"
                title="${esc(tip)}" aria-label="${esc(tip)}">
                <span class="reliquary-gem-stage">
                  ${badgeMedalSvg(isOff ? 'locked' : b.tier, b.symbol, nextUid(), 'w-9 h-9 sm:w-11 sm:h-11', {
                    cut: b.cut || '',
                    mineral: isOff ? 'locked' : (b.mineral || b.tier),
                    mountLevel: isOff ? 'relic-locked' : 'relic',
                  })}
                </span>
                <span class="reliquary-lbl">${esc(b.relicTag || b.title)}</span>
                <span class="reliquary-owner">${ownerBadgeHtml}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    ` : '';

    const globalBlockHtml = (showReliquaryTray || filteredGlobal.length > 0) ? `
      <div class="space-y-2">
        <div class="trophy-sec-hdr px-0.5">
          <span class="w-6 h-6 rounded-lg bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 text-[#121C18] flex items-center justify-center shrink-0">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><path d="M6.5 4h11L21 9.5 12 20.5 3 9.5 6.5 4Z"/><path d="M3 9.5h18M9.5 4 8.5 9.5 12 20.5M14.5 4l1 5.5-3.5 11" stroke-opacity="0.7" stroke-width="1.4"/></svg>
          </span>
          <h3 class="font-display text-[11.5px] font-extrabold uppercase tracking-[0.11em] text-ink dark:text-white shrink-0">${isVsBadges ? 'Las 6 Reliquias · Duelo' : 'Las 6 Reliquias'}</h3>
          <span class="trophy-section-line"></span>
          <span class="font-mono-num px-2 py-0.5 rounded-md bg-amber-500/12 text-amber-800 dark:text-amber-300 text-[10px] font-extrabold tabular-nums shrink-0">${bFilter === 'all' ? `${claimedRelicsCount}/${allRelics.length}` : filteredGlobal.length}</span>
        </div>
        ${reliquaryTrayHtml}
        ${filteredGlobal.length > 0 ? `
          <div class="trophy-sheet-card stagger-list">
            ${filteredGlobal.map((b) => renderBadgeHairlineRowHtml(b, nextUid())).join('')}
          </div>
        ` : ''}
      </div>
    ` : '';

    const visibleGameSections = (scopedBadges.gameSections || [])
      .map((sec) => ({ ...sec, badges: (sec.badges || []).filter(matchesBadgeFilter) }))
      .filter((sec) => sec.badges.length > 0);

    const renderGameSheetHtml = (sec) => `
      <div class="trophy-game-sheet anim-in">
        <div class="trophy-game-sheet-hdr" style="--g-col:${sec.game.color};">
          <div class="flex items-center gap-2 min-w-0 flex-1">
            <span class="w-6 h-6 rounded-lg flex items-center justify-center shrink-0"
              style="background:${sec.game.color}18; color:${sec.game.color}; box-shadow: inset 0 0 0 1px ${sec.game.color}28;">
              ${gameIconSvg(sec.game.icon, 'w-3.5 h-3.5')}
            </span>
            <h3 class="font-display text-xs font-extrabold text-ink dark:text-white truncate">${esc(getCompactGameName(sec.game))}</h3>
          </div>
          <span class="font-mono-num text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0 tabular-nums ${
            sec.playCount <= 1
              ? 'bg-black/[0.045] dark:bg-white/[0.06] text-inkMuted dark:text-white/48'
              : 'bg-emeraldBrand/10 text-emeraldBrand dark:text-emerald-300'
          }">${sec.playCount}p${sec.playCount === 1 ? ' · inicial' : ''}</span>
        </div>
        <div class="trophy-sheet-rows">
          ${sec.badges.map((b) => renderBadgeHairlineRowHtml(b, nextUid(), { compactGameTitle: true })).join('')}
        </div>
      </div>
    `;

    const establishedSections = visibleGameSections.filter((sec) => sec.playCount >= 2);
    const initialSections = visibleGameSections.filter((sec) => sec.playCount <= 1);
    const collapseInitial = !selectedGameObj && establishedSections.length > 0 && initialSections.length > 0;

    const gamesBlocksHtml = collapseInitial
      ? `${establishedSections.map(renderGameSheetHtml).join('')}
         <details class="trophy-initial-drawer">
           <summary class="trophy-initial-sum btn-tap">
             <div class="flex items-center gap-2 min-w-0 flex-1">
               <span class="trophy-init-dots" aria-hidden="true">
                 ${initialSections.slice(0, 4).map((sec) => `<span class="w-2.5 h-2.5 rounded-full ring-1 ring-white dark:ring-[#131A19]" style="background:${sec.gemPalette?.mid || sec.game.color};"></span>`).join('')}
               </span>
               <span class="font-display text-xs font-extrabold text-ink dark:text-white truncate">Primeras partidas (1p)</span>
               <span class="font-mono-num text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-black/[0.05] dark:bg-white/[0.08] text-inkMuted dark:text-white/60 shrink-0">${initialSections.length}</span>
             </div>
             <svg class="trophy-init-chev w-4 h-4 text-inkMuted dark:text-white/50 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
           </summary>
           <div class="trophy-initial-body space-y-2.5">
             ${initialSections.map(renderGameSheetHtml).join('')}
           </div>
         </details>`
      : visibleGameSections.map(renderGameSheetHtml).join('');

    const emptyFilteredHtml = filteredGlobal.length === 0 && visibleGameSections.length === 0 ? `
      <div class="card-pro rounded-[22px] p-6 text-center text-xs text-inkMuted dark:text-white/55">
        No hay títulos en este filtro todavía.
      </div>
    ` : '';

    container.innerHTML = `
      ${topControlsHtml}
      <div class="space-y-3.5 ${subTabAnimCls}">
        ${modeSwitchHtml}
        ${vsFilterBarHtml}
        ${medalTableHtml}
        ${globalBlockHtml}
        ${gamesBlocksHtml}
        ${emptyFilteredHtml}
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
          const gnShort = getCompactGameNameById(m.gameId, m.gameName);
          st.winsByGame[gnShort] = (st.winsByGame[gnShort] || 0) + 1;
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
      const gnShort2 = getCompactGameNameById(m.gameId, m.gameName);
      st.byGame[gnShort2] = (st.byGame[gnShort2] || 0) + 1;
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
          recordEntry = { score: sc, player: p.name, game: getCompactGameNameById(m.gameId, m.gameName), date: m.date, createdAtMs: m.createdAtMs, isSpecial: false };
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

  // Evolución de puntuaciones (cuando hay 1 juego puntuable seleccionado — SVG interactivo hasta 8 partidas)
  const allSingleScoredAsc = selectedGameObj && selectedGameObj.scoringType === 'points'
    ? [...subset]
        .filter((m) => (m.players || []).some((p) => (!pCtx.allowedKeys || pCtx.allowedKeys.has(normName(p.name))) && p.score !== null && p.score !== undefined && !isNaN(p.score)))
        .sort((a, b) => `${a.date || ''}|${String(a.createdAtMs || 0).padStart(15, '0')}`.localeCompare(`${b.date || ''}|${String(b.createdAtMs || 0).padStart(15, '0')}`))
    : [];
  const chronologicalScored = allSingleScoredAsc.slice(-8);
  const showScoreLineChart = chronologicalScored.length >= 2;

  // Vista global: Tarjeta unificada de Evolución de Puntos (3 juegos en pestañas + SVG interactivo)
  const unifiedPointsBuckets = uiState.statsFilterGame === 'all'
    ? computeScoredGamesBuckets(subset, pCtx, uiState.statsRecentPointsMode, 5)
    : [];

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

  latestDonutDialCtx = uiState.statsFilterGame === 'all' ? { subset, pCtx } : null;
  const donutCardHtml = uiState.statsFilterGame === 'all' ? `
    <div id="stats-donut-card" class="card-pro rounded-[24px] p-4 sm:p-5 anim-in">
      ${buildDonutCardInnerHtml(subset, pCtx)}
    </div>
  ` : '';

  latestSingleEvoCtx = showScoreLineChart
    ? { game: selectedGameObj, matches: chronologicalScored, allGameMatches: allSingleScoredAsc, pCtx }
    : null;
  const scoreLineCardHtml = showScoreLineChart ? `
    <div id="stats-single-evo-card" class="card-pro pts-editorial-card rounded-[24px] p-4 sm:p-5 anim-in relative overflow-hidden">
      <div class="relative z-10 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <div>
            <h3 class="font-display text-sm font-extrabold text-ink dark:text-white leading-tight">Evolución de puntos</h3>
            <p class="text-[11px] text-inkMuted dark:text-white/55 mt-0.5">${esc(getCompactGameName(selectedGameObj))}</p>
          </div>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-white shrink-0" style="background:${selectedGameObj.color};">Tendencia</span>
        </div>
        ${buildEditorialScoreContentHtml({
          game: selectedGameObj,
          matches: chronologicalScored,
          allGameMatches: allSingleScoredAsc,
          pCtx,
          scope: 'single',
          focusPlayerKey: uiState.singleEvoFocusPlayerKey,
          selectedMatchIdx: uiState.singleEvoSelectedMatchIdx,
          anchorMatchIdx: uiState.singleEvoAnchorMatchIdx,
          showVerTodo: false,
          animCls: '',
        })}
      </div>
    </div>
  ` : '';

  const extraChartCardHtml = extraChartConfig ? buildExtraStatsNativeHtml(extraChartConfig) : '';

  // Rango de Mesa / Nivel de Jugón (solo cuando vemos toda la ludoteca)
  const gamerRankData = uiState.statsFilterGame === 'all' ? computeGamerRank(subset) : null;
  const gamerRankCardHtml = (() => {
    if (!gamerRankData) return '';
    const r = gamerRankData;
    const t = r.tier;
    const progressMsg = r.isMaxRank
      ? 'Has alcanzado el rango máximo de la ludoteca'
      : (r.remainingPlays === 1
          ? `Falta 1 partida para ${r.nextTier.title}`
          : `Faltan ${r.remainingPlays} partidas para ${r.nextTier.title}`);

    return `
      <div class="card-pro gamer-rank-card rounded-[24px] p-4 sm:p-5 anim-in space-y-3.5" style="--gr-accent:${t.accent};">
        <div class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <span class="gamer-rank-emblem" style="background: linear-gradient(135deg, ${t.accent}, ${t.accent2});">
              ${gameIconSvg(t.icon, 'w-5 h-5 text-white')}
            </span>
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="text-[10px] font-extrabold uppercase tracking-[0.12em] text-inkMuted dark:text-white/50">Rango de Mesa</span>
                <span class="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold tabular-nums text-white" style="background:${t.accent};">Nv. ${r.level}</span>
              </div>
              <h3 class="font-display text-base sm:text-lg font-extrabold text-ink dark:text-white leading-tight truncate mt-0.5">${esc(r.title)}</h3>
              <p class="text-[11px] text-inkMuted dark:text-white/55 truncate mt-0.5">${esc(r.tagline)}</p>
            </div>
          </div>

          <button type="button" data-action="open-gamer-ranks"
            class="btn-tap shrink-0 px-2.5 py-1.5 rounded-xl bg-canvas dark:bg-surfaceDarkAlt border border-black/[0.07] dark:border-white/10 text-[11px] font-extrabold text-ink dark:text-white hover:border-emeraldBrand">
            Rangos ›
          </button>
        </div>

        <!-- Barra limpia de progreso al siguiente rango -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between gap-2 text-[11px]">
            <span class="font-bold text-ink dark:text-white/85 truncate">${esc(progressMsg)}</span>
            <span class="shrink-0 font-extrabold tabular-nums" style="color:${t.accent};">
              ${r.isMaxRank ? `${r.totalPlays} p.` : `${r.totalPlays} / ${r.nextTier.minPlays}`}
            </span>
          </div>
          <div class="gamer-rank-track">
            <div class="gamer-rank-fill" style="width:${r.progressPct}%; background: linear-gradient(90deg, ${t.accent}, ${t.accent2});"></div>
          </div>
        </div>

        <!-- Tira de telemetría hairline (3 columnas unificadas, cero cajas anidadas) -->
        <div class="gamer-rank-strip">
          <div class="gamer-rank-col">
            <span class="gamer-rank-lbl">Estrenados</span>
            <span class="gamer-rank-val tabular-nums">${r.uniquePlayed}/${r.totalCollection} <span class="font-mono-num text-[10px] font-semibold text-emeraldBrand dark:text-emerald-400">${r.collectionPct}%</span></span>
          </div>
          <div class="gamer-rank-col">
            <span class="gamer-rank-lbl">Tiempo</span>
            <span class="gamer-rank-val tabular-nums">${r.totalHours}h</span>
          </div>
          <div class="gamer-rank-col">
            <span class="gamer-rank-lbl">Dominados</span>
            <span class="gamer-rank-val tabular-nums">${r.masteredGames} <span class="font-mono-num text-[10px] font-medium text-inkMuted dark:text-white/45">3+p</span></span>
          </div>
        </div>
      </div>
    `;
  })();

  // Calendario de Actividad editorial (actualización parcial con swipe)
  const heatmapCardHtml = `
    <div id="stats-heatmap-card" class="card-pro rounded-[24px] p-4 sm:p-5 anim-in space-y-3">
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

  latestPointsCardCtx = (uiState.statsFilterGame === 'all' && unifiedPointsBuckets.length > 0)
    ? { subset, pCtx }
    : null;
  const recentPointsCardHtml = latestPointsCardCtx ? `
    <div id="stats-points-card" class="card-pro pts-editorial-card rounded-[24px] p-4 sm:p-5 anim-in relative overflow-hidden">
      ${buildUnifiedPointsCardInnerHtml(subset, pCtx)}
    </div>
  ` : '';

  const monthlyCardHtml = `
    <div id="stats-monthly-card" class="card-pro rounded-[24px] p-4 sm:p-5 anim-in space-y-3.5">
      ${buildMonthlyRhythmInnerHtml(subset)}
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
        <div class="hero-pager-side is-left">
          <button type="button" data-action="step-stats-hero" data-delta="-1" class="hero-pager-btn btn-tap">
            <span>‹</span>
            <span class="max-w-[78px] truncate">${esc(prevSlide.label)}</span>
          </button>
        </div>
        <div class="hero-pager-dots" role="tablist" aria-label="Cambiar ficha en mesa">
          ${heroDeck.map((s, idx) => `
            <button type="button" data-action="jump-stats-hero" data-idx="${idx}" aria-label="${esc(s.label)}"
              class="hero-pager-dot ${idx === heroActiveIdx ? 'is-active' : ''}"
              style="${idx === heroActiveIdx ? `--dot-col:${s.color};` : ''}"></button>
          `).join('')}
        </div>
        <div class="hero-pager-side is-right">
          <button type="button" data-action="step-stats-hero" data-delta="1" class="hero-pager-btn btn-tap">
            <span class="max-w-[78px] truncate">${esc(nextSlide.label)}</span>
            <span>›</span>
          </button>
        </div>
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
      ? `<span class="vs-streak-badge ${curStreak >= 4 ? 'is-hot' : ''}"><span>Racha</span><span class="vs-streak-fire-group">${flameIconSvg('w-3 h-3 vs-flame-icon')}<span class="text-amber-300 font-extrabold">×${curStreak}</span></span></span>`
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
            ${selectedGameObj ? `<span class="text-[11px] font-bold text-white/80 truncate">${esc(getCompactGameName(selectedGameObj))}</span>` : ''}
          </div>
          ${gamerRankData ? `
            <button type="button" data-action="open-gamer-ranks"
              class="btn-tap px-2.5 py-0.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-[10.5px] font-extrabold text-emerald-200 tabular-nums shrink-0">
              Nv. ${gamerRankData.level} · ${esc(gamerRankData.title)}
            </button>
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
            const { cls: dCls, txt: dTxt } = getRatingNoteDeltaInfo(rSt.points, rSt.lastDelta);
            return `
              <button type="button" data-action="open-player-rating-detail" data-key="${esc(rSt.key)}"
                class="hero-stat-plaque is-gold btn-tap" title="Ver radiografía del rating (${rSt.points} pts · último: ${formatRatingDelta(rSt.lastDelta, rSt.lastHitCap)} pts)">
                <div class="flex items-center justify-center gap-1.5">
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
      : (topPlayed ? `Top: <strong class="text-white">${esc(getCompactGameName(topPlayed.game))}</strong> (${topPlayed.count})` : `${playedGameIds.length} ${playedGameIds.length === 1 ? 'juego jugado' : 'juegos jugados'}`);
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
      ? `<span class="vs-streak-badge ${leaderStreak >= 4 ? 'is-hot' : ''}"><span class="truncate max-w-[88px]">${esc(leader.name)}</span><span class="vs-streak-fire-group">${flameIconSvg('w-3 h-3 vs-flame-icon')}<span class="text-amber-300 font-extrabold">×${leaderStreak}</span></span></span>`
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
            ${selectedGameObj ? `<span class="text-[11px] font-bold text-white/85 truncate">${esc(getCompactGameName(selectedGameObj))}</span>` : ''}
          </div>
          ${gamerRankData ? `
            <button type="button" data-action="open-gamer-ranks"
              class="btn-tap px-2.5 py-0.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-[10.5px] font-extrabold text-emerald-200 tabular-nums shrink-0">
              Nv. ${gamerRankData.level} · ${esc(gamerRankData.title)}
            </button>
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

    <!-- Sección de Gráficas Interactivas y Analítica -->
    <div class="space-y-4 stagger-list">
      ${gamerRankCardHtml}
      ${donutCardHtml}
      ${heatmapCardHtml}
      ${scoreLineCardHtml}
      ${recentPointsCardHtml}
      ${extraChartCardHtml}
      ${monthlyCardHtml}
      ${shelfDustCardHtml}
    </div>

    </div>
  `;

  // Cerrar wrapper direccional de overview
  requestAnimationFrame(syncSegmentedControls);
  attachVsHeroSwipe(container);
  attachStatsHeroSwipe(container);
  attachDonutDialInteraction();
  attachHeatmapSwipe();
  attachPointsCardSwipe();

  // Todas las gráficas son 100% SVG/CSS nativo (cero Chart.js)

}

function buildExtraStatsNativeHtml(cfg) {
  if (!cfg) return '';
  if (cfg.type === 'tfm') {
    const maxTot = Math.max(1, ...cfg.labels.map((_, i) => (cfg.wins[i] || 0) + (cfg.losses[i] || 0)));
    return `
      <div class="card-pro rounded-[24px] p-4 sm:p-5 anim-in space-y-3">
        <div class="flex items-center justify-between gap-2">
          <h3 class="font-display text-sm font-extrabold text-ink dark:text-white">${esc(cfg.title)}</h3>
          <span class="text-[10.5px] font-bold text-inkMuted dark:text-white/50">Victorias / Partidas</span>
        </div>
        <div class="space-y-2.5">
          ${cfg.labels.map((lbl, i) => {
            const w = cfg.wins[i] || 0;
            const l = cfg.losses[i] || 0;
            const tot = w + l;
            const totPct = Math.max(8, Math.round((tot / maxTot) * 100));
            const winShare = tot > 0 ? Math.round((w / tot) * 100) : 0;
            return `
              <div class="space-y-1">
                <div class="flex items-center justify-between gap-2 text-xs">
                  <span class="font-extrabold text-ink dark:text-white truncate">${esc(lbl)}</span>
                  <span class="text-[11px] font-extrabold tabular-nums shrink-0">
                    <span class="text-[#C84B31] dark:text-orange-300">${w}V</span>
                    <span class="text-inkMuted dark:text-white/50"> / ${tot}P (${winShare}%)</span>
                  </span>
                </div>
                <div class="h-2.5 w-full rounded-full bg-black/[0.06] dark:bg-white/10 overflow-hidden">
                  <div class="h-full rounded-full flex overflow-hidden" style="width:${totPct}%;">
                    <div class="h-full bg-[#C84B31]" style="width:${winShare}%;"></div>
                    <div class="h-full bg-black/15 dark:bg-white/20 flex-1"></div>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  const total = (cfg.values || []).reduce((a, b) => a + (Number(b) || 0), 0) || 1;
  return `
    <div class="card-pro rounded-[24px] p-4 sm:p-5 anim-in space-y-3">
      <div class="flex items-center justify-between gap-2">
        <h3 class="font-display text-sm font-extrabold text-ink dark:text-white">${esc(cfg.title)}</h3>
        <span class="text-[10.5px] font-bold text-inkMuted dark:text-white/50 tabular-nums">${total}p</span>
      </div>
      <div class="h-3 w-full rounded-full overflow-hidden flex gap-0.5 bg-black/[0.05] dark:bg-white/10">
        ${cfg.labels.map((lbl, i) => {
          const v = Number(cfg.values[i]) || 0;
          const pct = Math.max(4, Math.round((v / total) * 100));
          return `<div class="h-full" style="width:${pct}%; background:${cfg.colors[i] || '#227554'};" title="${esc(lbl)}: ${v}"></div>`;
        }).join('')}
      </div>
      <div class="space-y-2">
        ${cfg.labels.map((lbl, i) => {
          const v = Number(cfg.values[i]) || 0;
          const pct = Math.round((v / total) * 100);
          const col = cfg.colors[i] || '#227554';
          return `
            <div class="flex items-center justify-between gap-2 text-xs">
              <div class="flex items-center gap-2 min-w-0">
                <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${col};"></span>
                <span class="font-bold text-ink dark:text-white truncate">${esc(lbl)}</span>
              </div>
              <span class="font-extrabold tabular-nums shrink-0" style="color:${col};">${v} <span class="text-inkMuted dark:text-white/50 font-semibold">(${pct}%)</span></span>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function buildMonthlyRhythmInnerHtml(subset) {
  const is12m = uiState.monthlyScope === '12m';
  const countMonths = is12m ? 12 : 6;
  const now = new Date();
  const buckets = [];
  for (let i = countMonths - 1; i >= 0; i--) {
    const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
    const label = dt.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '');
    const fullLabel = dt.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
    buckets.push({
      key,
      label: is12m ? label.slice(0, 1).toUpperCase() : (label.charAt(0).toUpperCase() + label.slice(1)),
      fullLabel: fullLabel.charAt(0).toUpperCase() + fullLabel.slice(1),
      matches: [],
      mins: 0,
    });
  }
  (subset || []).forEach((m) => {
    const k = String(m.date || '').slice(0, 7);
    const found = buckets.find((x) => x.key === k);
    if (found) {
      found.matches.push(m);
      found.mins += Number(m.duration) || 0;
    }
  });
  const maxVal = Math.max(1, ...buckets.map((b) => b.matches.length));
  const totalRangePlays = buckets.reduce((s, b) => s + b.matches.length, 0);
  const selBucket = uiState.monthlySelectedKey
    ? buckets.find((b) => b.key === uiState.monthlySelectedKey) || null
    : null;

  let detailHtml = '';
  if (selBucket) {
    const gCounts = {};
    const pWins = {};
    selBucket.matches.forEach((m) => {
      gCounts[m.gameId] = (gCounts[m.gameId] || 0) + 1;
      if (getMatchScoringType(m) !== 'coop') {
        (m.players || []).forEach((p) => {
          if (p.winner && p.name) pWins[p.name] = (pWins[p.name] || 0) + 1;
        });
      }
    });
    const topGameId = Object.entries(gCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
    const topGame = topGameId ? getGameById(topGameId) : null;
    const topWinner = Object.entries(pWins).sort((a, b) => b[1] - a[1])[0];
    const hrs = (selBucket.mins / 60).toFixed(1);
    detailHtml = `
      <div class="monthly-detail-box anim-in">
        <div class="flex items-center justify-between gap-2">
          <span class="font-display text-xs font-extrabold text-ink dark:text-white">${esc(selBucket.fullLabel)}</span>
          <span class="px-2 py-0.5 rounded-lg bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 text-[10.5px] font-extrabold tabular-nums">
            ${selBucket.matches.length}p${selBucket.mins > 0 ? ` · ${hrs}h` : ''}
          </span>
        </div>
        ${selBucket.matches.length > 0 ? `
          <div class="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-inkMuted dark:text-white/65">
            ${topGame ? `<span class="inline-flex items-center gap-1 font-bold text-ink dark:text-white"><span class="w-2 h-2 rounded-full" style="background:${topGame.color};"></span>Top: ${esc(getCompactGameName(topGame))} (${gCounts[topGameId]})</span>` : ''}
            ${topWinner ? `<span>· Líder: <strong class="text-goldBrand dark:text-amber-300">${esc(topWinner[0])} (${topWinner[1]}V)</strong></span>` : ''}
          </div>
        ` : `<div class="mt-1 text-[11px] text-inkMuted dark:text-white/50">Sin partidas registradas este mes</div>`}
      </div>
    `;
  }

  return `
    <div class="flex items-center justify-between gap-2">
      <div>
        <h3 class="font-display text-sm font-extrabold text-ink dark:text-white leading-tight">Ritmo mensual</h3>
        <p class="text-[11px] text-inkMuted dark:text-white/55 mt-0.5 tabular-nums">${totalRangePlays} partidas · toca un mes para ver detalle</p>
      </div>
      <div class="seg-control bg-canvas dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/12 shrink-0" data-seg-id="monthly-scope">
        <span class="seg-thumb seg-thumb-pine"></span>
        <button type="button" data-action="set-monthly-scope" data-val="6m" data-seg-active="${!is12m ? 'true' : 'false'}"
          class="seg-btn btn-tap px-2.5 py-1 rounded-lg text-[10.5px] font-extrabold ${!is12m ? 'text-white' : 'text-inkMuted dark:text-white/65'}">6M</button>
        <button type="button" data-action="set-monthly-scope" data-val="12m" data-seg-active="${is12m ? 'true' : 'false'}"
          class="seg-btn btn-tap px-2.5 py-1 rounded-lg text-[10.5px] font-extrabold ${is12m ? 'text-white' : 'text-inkMuted dark:text-white/65'}">12M</button>
      </div>
    </div>

    <div class="grid ${is12m ? 'grid-cols-12 gap-1' : 'grid-cols-6 gap-2'} items-end h-32 pt-2">
      ${buckets.map((mo) => {
        const cnt = mo.matches.length;
        const hPct = cnt > 0 ? Math.max(14, Math.round((cnt / maxVal) * 100)) : 6;
        const isSel = uiState.monthlySelectedKey === mo.key;
        const isPeak = cnt > 0 && cnt === maxVal;
        const barStateCls = isSel
          ? 'is-selected'
          : (cnt > 0 ? (isPeak ? 'is-peak' : 'is-normal') : 'is-empty');
        return `
          <button type="button" data-action="select-monthly-bar" data-key="${esc(mo.key)}"
            class="btn-tap flex flex-col items-center gap-1.5 h-full justify-end group">
            <span class="text-[10.5px] font-extrabold tabular-nums ${isSel ? 'text-goldBrand dark:text-amber-300' : (cnt > 0 ? 'text-ink dark:text-white' : 'text-inkMuted/40')}">${cnt > 0 ? cnt : ''}</span>
            <div class="monthly-bar w-full ${is12m ? 'max-w-[18px]' : 'max-w-[34px]'} ${barStateCls}" style="height:${hPct}%"></div>
            <span class="font-mono-num text-[9.5px] font-semibold uppercase ${isSel ? 'text-amber-700 dark:text-amber-300' : 'text-inkMuted dark:text-white/55'}">${esc(mo.label)}</span>
          </button>
        `;
      }).join('')}
    </div>

    ${detailHtml}
  `;
}

function updateStatsMonthlyPartial() {
  const card = document.getElementById('stats-monthly-card');
  if (!card) { renderStatsTab(); return; }
  card.innerHTML = buildMonthlyRhythmInnerHtml(getCurrentStatsSubset());
  requestAnimationFrame(syncSegmentedControls);
}
