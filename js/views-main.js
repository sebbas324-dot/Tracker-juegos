// Ludoteca v5.3 — Módulo Principal: Navegación, Eventos, Puentes Lazy y Arranque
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
    draft.veladaName = String(m.meta.veladaName || 'Torneo');
    draft.veladaConfig = m.meta.veladaConfig ? JSON.parse(JSON.stringify(m.meta.veladaConfig)) : null;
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
  if (m.meta?.livesLeft !== undefined && m.meta?.livesLeft !== null) draft.coopLivesLeft = Number(m.meta.livesLeft);
  if (m.meta?.shurikensLeft !== undefined && m.meta?.shurikensLeft !== null) draft.coopShurikensLeft = Number(m.meta.shurikensLeft);
  if (m.meta?.blindMode) draft.mindBlindMode = true;
  if (m.meta?.chapter) {
    draft.takeTimeChapter = Number(m.meta.chapter) || 1;
    draft.takeTimeClock = Number(m.meta.clock) || 1;
    draft.takeTimeFromChapter = Number(m.meta.fromChapter || m.meta.chapter) || 1;
    draft.takeTimeFromClock = Number(m.meta.fromClock || m.meta.clock) || 1;
    if (m.meta.clockLogs && typeof m.meta.clockLogs === 'object') {
      draft.takeTimeClockFails = JSON.parse(JSON.stringify(m.meta.clockLogs));
    } else if (m.meta.attempts && Number(m.meta.attempts) > 1 && draft.takeTimeFromChapter === draft.takeTimeChapter && draft.takeTimeFromClock === draft.takeTimeClock) {
      const idx = (draft.takeTimeChapter - 1) * 4 + (draft.takeTimeClock - 1);
      draft.takeTimeClockFails = { [idx]: Math.max(1, Number(m.meta.attempts) - 1) };
    } else {
      draft.takeTimeClockFails = {};
    }
  }
  if (m.meta?.attempts) draft.coopAttempts = Number(m.meta.attempts);
  if (m.meta?.missionFrom) draft.crewMissionFrom = Number(m.meta.missionFrom) || 1;
  if (m.meta?.missionTo) draft.crewMissionTo = Number(m.meta.missionTo) || draft.crewMissionFrom;
  if (m.meta?.fails) draft.crewFails = Number(m.meta.fails) || 0;
  if (m.meta?.distress) draft.crewDistress = true;
  if (Array.isArray(m.meta?.curedColors) && m.meta.curedColors.length > 0) {
    const rawCols = [...m.meta.curedColors];
    draft.pandemicCuredColors = draft.coopWon ? rawCols : rawCols.slice(0, 3);
    draft.pandemicCures = draft.pandemicCuredColors.length;
  } else if (m.meta?.cures !== undefined && m.meta?.cures !== null) {
    const maxC = draft.coopWon ? 4 : 3;
    const cnt = Math.max(0, Math.min(maxC, Number(m.meta.cures) || 0));
    draft.pandemicCures = cnt;
    draft.pandemicCuredColors = ['blue', 'yellow', 'black', 'red'].slice(0, cnt);
  }
  if (Array.isArray(m.meta?.eradicatedColors) && m.meta.eradicatedColors.length > 0) {
    const rawErads = [...new Set(m.meta.eradicatedColors)];
    draft.pandemicEradicatedColors = draft.coopWon
      ? rawErads
      : rawErads.filter((c) => draft.pandemicCuredColors.includes(c));
  } else {
    draft.pandemicEradicatedColors = [];
  }
  if (m.meta?.outbreaks !== undefined && m.meta?.outbreaks !== null) draft.pandemicOutbreaks = Number(m.meta.outbreaks);
  if (m.meta?.airport) draft.skyAirport = String(m.meta.airport);
  const validSkyIncs = typeof SKY_TEAM_INCIDENTS !== 'undefined' ? SKY_TEAM_INCIDENTS : ['Inclinación', 'Colisión', 'Tren', 'Flaps', 'Frenos', 'Pista'];
  const cleanSkyList = (arr) => [...new Set((arr || []).map((s) => String(s || '').trim()).filter((s) => validSkyIncs.includes(s)))];
  if (Array.isArray(m.meta?.incidents)) draft.skyIncidents = cleanSkyList(m.meta.incidents);
  else if (g.extraType === 'sky_team' && m.meta?.lossReason) {
    draft.skyIncidents = cleanSkyList(String(m.meta.lossReason).split(','));
  }
  if (g.extraType === 'sky_team' && Array.isArray(m.players)) {
    const pIdx = m.players.findIndex((p) => normName(p.tag) === 'piloto');
    draft.skyPilotIdx = pIdx === 1 ? 1 : 0;
  }
  if ((g.extraType === 'lotr_duel' || g.id === 'lotr_duel') && Array.isArray(m.players)) {
    const fIdx = m.players.findIndex((p) => normName(p.tag) === 'comunidad');
    const sIdx = m.players.findIndex((p) => normName(p.tag) === 'sauron');
    draft.lotrFellowshipIdx = fIdx === 1 ? 1 : (fIdx === 0 ? 0 : (sIdx === 0 ? 1 : 0));
  }
  if (g.extraType !== 'sky_team' && m.meta?.lossReason) draft.coopLossReason = String(m.meta.lossReason);

  if (m.meta?.winType) {
    let wtNorm = String(m.meta.winType);
    if (g.id === 'lotr_duel') {
      if (wtNorm === '6 Pueblos') wtNorm = '6 Razas';
      if (wtNorm === 'Mayoría de Regiones') wtNorm = 'Dominio';
    }
    if (Array.isArray(g.winModes) && g.winModes.includes(wtNorm)) {
      draft.winMode = wtNorm;
    } else if (g.allowCustomWinMode) {
      draft.winMode = '__custom__';
      draft.customWinMode = wtNorm;
    }
  }
  if (Array.isArray(m.meta?.claimFactions) && m.meta.claimFactions.length > 0) {
    draft.claimFactions = [...new Set(m.meta.claimFactions)];
  }
  if (m.meta?.splendorGemColor) {
    draft.splendorGemColor = String(m.meta.splendorGemColor);
  }
  if (m.meta?.uuBreakdown && Array.isArray(m.meta.uuBreakdown.players)) {
    draft.uuUnicorns = {};
    draft.uuLetters = {};
    const mPls = Array.isArray(m.players) ? m.players : [];
    mPls.forEach((p, idx) => {
      const hit = m.meta.uuBreakdown.players.find((x) => normName(x.name) === normName(p.name));
      if (hit) {
        if (hit.unicorns !== null && hit.unicorns !== undefined && hit.unicorns !== '') draft.uuUnicorns[idx] = String(hit.unicorns);
        if (hit.letters !== null && hit.letters !== undefined && hit.letters !== '') draft.uuLetters[idx] = String(hit.letters);
      }
    });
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

  updateHeaderSubtitle(tabName);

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

  // Gesto nativo de cierre arrastrando hacia abajo EXCLUSIVO de la cabecera/tirador (v8.8: cero cierres accidentales al hacer scroll)
  (() => {
    const backdrop = document.getElementById('modal-backdrop');
    const card = document.getElementById('modal-card');
    const modalBody = document.getElementById('modal-body');
    const modalActions = document.getElementById('modal-actions');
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
      // Jamás interceptar toques dentro del cuerpo desplazable ni de la barra de botones
      if (modalBody.contains(e.target)) return;
      if (modalActions && modalActions.contains(e.target)) return;
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'button') return;
      if (e.target.closest && e.target.closest('button, [data-star-scrubber]')) return;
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
        if (dy < 10 || dx > dy) {
          if (dy < -8 || dx > 14) eligible = false;
          return;
        }
        dragging = true;
        card.classList.remove('is-snapping');
        card.classList.add('is-dragging');
      }
      if (dy > 0) {
        if (e.cancelable) e.preventDefault();
        currentDy = dy;
        card.style.transform = `translate3d(0, ${dy}px, 0)`;
        const fade = Math.max(0.12, 0.55 * (1 - Math.min(1, dy / 340)));
        backdrop.style.backgroundColor = `rgba(0, 0, 0, ${fade.toFixed(3)})`;
      }
    }, { passive: false });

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
        selectDraftGame(el.dataset.gameId, { cancelEdit: false });
        renderLogTab();
        requestAnimationFrame(() => {
          const strip = document.getElementById('log-game-carousel');
          const activePill = strip?.querySelector('[data-active-game-pill="true"]');
          if (strip && activePill) {
            const sRect = strip.getBoundingClientRect();
            const pRect = activePill.getBoundingClientRect();
            if (pRect.left < sRect.left + 4) {
              strip.scrollBy({ left: pRect.left - sRect.left - 8, behavior: 'smooth' });
            } else if (pRect.right > sRect.right - 4) {
              strip.scrollBy({ left: pRect.right - sRect.right + 8, behavior: 'smooth' });
            }
          }
        });
        break;
      }
      case 'quick-log-game': {
        selectDraftGame(el.dataset.gameId, { cancelEdit: true });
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
        if (g?.extraType === 'sky_team' && draft.skyAirport && draft.skyAirport !== 'Otro aeropuerto') {
          const validAirs = (typeof SKY_TEAM_AIRPORTS !== 'undefined' && SKY_TEAM_AIRPORTS[val]) ? SKY_TEAM_AIRPORTS[val] : [];
          if (!validAirs.includes(draft.skyAirport)) draft.skyAirport = '';
        }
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
        if (!/color/i.test(String(val || ''))) draft.splendorGemColor = '';
        saveDraftLocal();
        renderLogTab();
        if (val === '__custom__') {
          const inp = document.getElementById('draft-custom-win-mode');
          if (inp) inp.focus();
        }
        break;
      }
      case 'toggle-claim-faction': {
        const fid = String(el.dataset.val || '').trim();
        if (fid) {
          if (!Array.isArray(draft.claimFactions)) draft.claimFactions = [];
          const i = draft.claimFactions.indexOf(fid);
          if (i >= 0) draft.claimFactions.splice(i, 1);
          else draft.claimFactions.push(fid);
          // Sincroniza automáticamente el contador de facciones ganadas
          const n = draft.claimFactions.length;
          if (n === 5) draft.winMode = '5 facciones';
          else if (n === 4) draft.winMode = '4 facciones';
          else if (n === 3) draft.winMode = '3 facciones';
          else if (n === 2) draft.winMode = 'Desempate';
          try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
          saveDraftLocal();
          renderLogTab();
        }
        break;
      }
      case 'set-splendor-gem': {
        const gid = String(el.dataset.val || '').trim();
        draft.splendorGemColor = draft.splendorGemColor === gid ? '' : gid;
        try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
        saveDraftLocal();
        renderLogTab();
        break;
      }
      case 'open-quick-calc': {
        openScorerByKind(el.dataset.calc);
        break;
      }
      case 'open-quick-calc-for': {
        selectDraftGame(el.dataset.gameId, { cancelEdit: true });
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
          if (draft.coopWon && getGameById(draft.gameId)?.extraType === 'themind' && typeof getTheMindTargetLevel === 'function') {
            draft.coopLevel = getTheMindTargetLevel(draft.players.length);
          }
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
      case 'apply-last-table': {
        if (typeof getLastTablePlayersForGame === 'function') {
          const lt = getLastTablePlayersForGame(draft.gameId);
          if (lt.names.length > 0) {
            draft.players = lt.names.map((name) => ({ name, score: '', winner: false, tag: '' }));
            draft.manualWinnerOverride = false;
            saveDraftLocal();
            renderLogTab();
            try { if (navigator.vibrate) navigator.vibrate(8); } catch (err) {}
            const firstScore = document.querySelector('[data-player-score="0"]');
            if (firstScore) setTimeout(() => firstScore.focus(), 40);
          }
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
        const g = getGameById(draft.gameId);
        const effScoring = getEffectiveScoringType(g);
        draft.manualWinnerOverride = true;
        if (effScoring === 'winner_only' && !g.allowMultiWinner) {
          const willBeWinner = !draft.players[idx].winner;
          draft.players.forEach((p, i) => {
            p.winner = willBeWinner && i === idx;
          });
        } else {
          draft.players[idx].winner = !draft.players[idx].winner;
        }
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
        const fld = el.dataset.field;
        const nextBool = el.dataset.val === 'true';
        draft[fld] = nextBool;
        if (fld === 'coopWon') {
          const gNow = getGameById(draft.gameId);
          if (nextBool) {
            draft.coopLossReason = '';
            if (gNow?.extraType === 'themind' && typeof getTheMindTargetLevel === 'function') {
              draft.coopLevel = getTheMindTargetLevel(draft.players?.length || 2);
            }
          } else if (gNow?.extraType === 'pandemic') {
            if (Array.isArray(draft.pandemicCuredColors) && draft.pandemicCuredColors.length >= 4) {
              draft.pandemicCuredColors = [];
              draft.pandemicCures = 0;
              draft.pandemicEradicatedColors = [];
            } else {
              const curC = Array.isArray(draft.pandemicCuredColors) ? [...draft.pandemicCuredColors] : [];
              const curE = Array.isArray(draft.pandemicEradicatedColors) ? [...draft.pandemicEradicatedColors] : [];
              curE.forEach((c) => {
                if (!curC.includes(c) && curC.length < 3) curC.push(c);
              });
              draft.pandemicCuredColors = curC.slice(0, 3);
              draft.pandemicCures = draft.pandemicCuredColors.length;
              draft.pandemicEradicatedColors = curE.filter((c) => draft.pandemicCuredColors.includes(c));
            }
          }
        }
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
      case 'step-taketime-from': {
        const d = Number(el.dataset.delta) || 0;
        const curF = takeTimeToLinearIdx(draft.takeTimeFromChapter || draft.takeTimeChapter || 1, draft.takeTimeFromClock || draft.takeTimeClock || 1);
        const curT = Math.max(curF, takeTimeToLinearIdx(draft.takeTimeChapter || 1, draft.takeTimeClock || 1));
        const nextF = Math.max(0, Math.min(39, curF + d));
        const fTT = linearIdxToTakeTime(nextF);
        draft.takeTimeFromChapter = fTT.chapter;
        draft.takeTimeFromClock = fTT.clock;
        if (curT < nextF) {
          draft.takeTimeChapter = fTT.chapter;
          draft.takeTimeClock = fTT.clock;
        }
        saveDraftLocal();
        renderLogTab();
        break;
      }
      case 'step-taketime-to': {
        const d = Number(el.dataset.delta) || 0;
        const curF = takeTimeToLinearIdx(draft.takeTimeFromChapter || draft.takeTimeChapter || 1, draft.takeTimeFromClock || draft.takeTimeClock || 1);
        const curT = Math.max(curF, takeTimeToLinearIdx(draft.takeTimeChapter || 1, draft.takeTimeClock || 1));
        const nextT = Math.max(0, Math.min(39, curT + d));
        const tTT = linearIdxToTakeTime(nextT);
        draft.takeTimeChapter = tTT.chapter;
        draft.takeTimeClock = tTT.clock;
        if (curF > nextT) {
          draft.takeTimeFromChapter = tTT.chapter;
          draft.takeTimeFromClock = tTT.clock;
        }
        saveDraftLocal();
        renderLogTab();
        break;
      }
      case 'cycle-taketime-clock-fail': {
        const cIdx = Number(el.dataset.idx);
        if (!Number.isNaN(cIdx) && cIdx >= 0 && cIdx <= 39) {
          if (!draft.takeTimeClockFails || typeof draft.takeTimeClockFails !== 'object') {
            draft.takeTimeClockFails = {};
          }
          const endIdx = takeTimeToLinearIdx(draft.takeTimeChapter || 1, draft.takeTimeClock || 1);
          const isStuckLast = !draft.coopWon && cIdx === endIdx;
          const cur = isStuckLast
            ? Math.max(1, Number(draft.takeTimeClockFails[cIdx]) || 1)
            : Math.max(0, Number(draft.takeTimeClockFails[cIdx]) || 0);
          const next = isStuckLast
            ? (cur >= 4 ? 1 : cur + 1)
            : (cur >= 4 ? 0 : cur + 1);
          if (next === 0) delete draft.takeTimeClockFails[cIdx];
          else draft.takeTimeClockFails[cIdx] = next;
          try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
          saveDraftLocal();
          renderLogTab();
        }
        break;
      }
      case 'toggle-taketime-fails-drawer': {
        uiState.ttFailsExpanded = !uiState.ttFailsExpanded;
        try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
        renderLogTab();
        break;
      }
      case 'step-taketime-single-fail': {
        const d = Number(el.dataset.delta) || 0;
        const idx = Number(el.dataset.idx);
        if (!Number.isNaN(idx) && idx >= 0 && idx <= 39) {
          if (!draft.takeTimeClockFails || typeof draft.takeTimeClockFails !== 'object') {
            draft.takeTimeClockFails = {};
          }
          const minF = !draft.coopWon ? 1 : 0;
          const cur = Math.max(minF, Number(draft.takeTimeClockFails[idx]) || 0);
          const next = Math.max(minF, Math.min(20, cur + d));
          if (next === 0) delete draft.takeTimeClockFails[idx];
          else draft.takeTimeClockFails[idx] = next;
          try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
          saveDraftLocal();
          renderLogTab();
        }
        break;
      }
      case 'open-taketime-atlas': {
        if (typeof openTakeTimeAtlasModal === 'function') {
          openTakeTimeAtlasModal({ focusClock: Number(el.dataset.clockIdx) });
        }
        break;
      }
      case 'swap-sky-roles': {
        draft.skyPilotIdx = Number(draft.skyPilotIdx) === 1 ? 0 : 1;
        try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
        saveDraftLocal();
        renderLogTab();
        break;
      }
      case 'swap-lotr-roles': {
        draft.lotrFellowshipIdx = Number(draft.lotrFellowshipIdx) === 1 ? 0 : 1;
        try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
        saveDraftLocal();
        renderLogTab();
        break;
      }
      case 'set-flamecraft-token': {
        const idx = Number(el.dataset.idx);
        const val = String(el.dataset.val || '').trim();
        if (!Number.isNaN(idx) && draft.players[idx] && val) {
          const prev = String(draft.players[idx].tag || '').trim();
          if (normName(prev) === normName(val)) {
            draft.players[idx].tag = '';
          } else {
            const holderIdx = draft.players.findIndex((p, j) => j !== idx && normName(p.tag) === normName(val));
            if (holderIdx >= 0) draft.players[holderIdx].tag = prev;
            draft.players[idx].tag = val;
          }
          try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
          saveDraftLocal();
          renderLogTab();
        }
        break;
      }
      case 'toggle-sky-incident': {
        const inc = String(el.dataset.val || '').trim();
        if (inc) {
          const validSky = typeof SKY_TEAM_INCIDENTS !== 'undefined' ? SKY_TEAM_INCIDENTS : ['Inclinación', 'Colisión', 'Tren', 'Flaps', 'Frenos', 'Pista'];
          draft.skyIncidents = (Array.isArray(draft.skyIncidents) ? draft.skyIncidents : []).filter((s) => validSky.includes(s));
          const i = draft.skyIncidents.indexOf(inc);
          if (i >= 0) draft.skyIncidents.splice(i, 1);
          else if (validSky.includes(inc)) draft.skyIncidents.push(inc);
          saveDraftLocal();
          renderLogTab();
        }
        break;
      }
      case 'toggle-pandemic-cure': {
        const cid = String(el.dataset.val || '').trim();
        if (cid) {
          if (!Array.isArray(draft.pandemicCuredColors)) draft.pandemicCuredColors = [];
          if (!Array.isArray(draft.pandemicEradicatedColors)) draft.pandemicEradicatedColors = [];
          if (draft.coopWon) {
            const ei = draft.pandemicEradicatedColors.indexOf(cid);
            if (ei >= 0) draft.pandemicEradicatedColors.splice(ei, 1);
            else draft.pandemicEradicatedColors.push(cid);
          } else {
            const ci = draft.pandemicCuredColors.indexOf(cid);
            const ei = draft.pandemicEradicatedColors.indexOf(cid);
            if (ci < 0) {
              if (draft.pandemicCuredColors.length >= 3) {
                showToast('Con 4 curas es victoria · cambia a Superado', 'neutral');
                break;
              }
              draft.pandemicCuredColors.push(cid);
            } else if (ei < 0) {
              draft.pandemicEradicatedColors.push(cid);
            } else {
              draft.pandemicEradicatedColors.splice(ei, 1);
              draft.pandemicCuredColors.splice(ci, 1);
            }
            draft.pandemicCures = draft.pandemicCuredColors.length;
          }
          try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
          saveDraftLocal();
          renderLogTab();
        }
        break;
      }
      case 'step-crew-from': {
        const d = Number(el.dataset.delta) || 0;
        const nextF = Math.max(1, Math.min(50, (Number(draft.crewMissionFrom) || 1) + d));
        draft.crewMissionFrom = nextF;
        if ((Number(draft.crewMissionTo) || 1) < nextF) draft.crewMissionTo = nextF;
        saveDraftLocal();
        renderLogTab();
        break;
      }
      case 'step-crew-to': {
        const d = Number(el.dataset.delta) || 0;
        const nextT = Math.max(1, Math.min(50, (Number(draft.crewMissionTo) || 1) + d));
        draft.crewMissionTo = nextT;
        if ((Number(draft.crewMissionFrom) || 1) > nextT) draft.crewMissionFrom = nextT;
        saveDraftLocal();
        renderLogTab();
        break;
      }
      case 'step-crew-fails': {
        const d = Number(el.dataset.delta) || 0;
        draft.crewFails = Math.max(0, Math.min(30, (Number(draft.crewFails) || 0) + d));
        saveDraftLocal();
        renderLogTab();
        break;
      }
      case 'toggle-coop-opt': {
        const fld = el.dataset.field;
        const isNum = el.dataset.num === '1';
        const val = isNum ? Number(el.dataset.val) : String(el.dataset.val || '');
        if (draft[fld] === val) draft[fld] = isNum ? null : '';
        else draft[fld] = val;
        saveDraftLocal();
        renderLogTab();
        break;
      }
      case 'step-coop-opt': {
        const fld = el.dataset.field;
        const d = Number(el.dataset.delta) || 0;
        const maxV = Number(el.dataset.max) || 5;
        const startV = el.dataset.start !== undefined ? Number(el.dataset.start) : 1;
        const cur = draft[fld];
        if (cur === null || cur === undefined || cur === '') {
          draft[fld] = d > 0 ? startV : null;
        } else {
          const next = Number(cur) + d;
          draft[fld] = next < 0 ? null : Math.min(maxV, next);
        }
        saveDraftLocal();
        renderLogTab();
        break;
      }
      case 'toggle-pandemic-roles': {
        uiState.pandemicRolesOpen = !uiState.pandemicRolesOpen;
        renderLogTab();
        break;
      }
      case 'set-duration': {
        draft.duration = Number(el.dataset.val);
        uiState.logDurOpen = false;
        saveDraftLocal();
        renderLogTab();
        break;
      }
      case 'toggle-log-dur': {
        uiState.logDurOpen = !uiState.logDurOpen;
        if (uiState.logDurOpen) uiState.timerOpen = false;
        renderLogTab();
        break;
      }
      case 'toggle-log-notes': {
        uiState.logNotesOpen = !uiState.logNotesOpen;
        renderLogTab();
        if (uiState.logNotesOpen) {
          const nInp = document.getElementById('draft-notes');
          if (nInp) setTimeout(() => nInp.focus(), 30);
        }
        break;
      }
      case 'open-log-game-picker': {
        if (typeof openLogGamePickerModal === 'function') openLogGamePickerModal();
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
        if (typeof toggleLedgerMatchInPlace === 'function') {
          toggleLedgerMatchInPlace(mid);
        } else {
          uiState.expandedHistoryLedgerId = uiState.expandedHistoryLedgerId === mid ? null : mid;
          updateHistoryDynamicRegion();
        }
        break;
      }
      case 'toggle-history-match': {
        const mid = el.dataset.id;
        if (typeof toggleHistoryMatchInPlace === 'function') {
          toggleHistoryMatchInPlace(mid);
        } else {
          uiState.expandedMatchId = uiState.expandedMatchId === mid ? null : mid;
          updateHistoryDynamicRegion();
        }
        break;
      }
      case 'open-game-filter-picker': {
        openGameFilterPickerModal(el.dataset.scope || 'stats');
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
          if (typeof toggleDaySessionCollapseInPlace === 'function') {
            toggleDaySessionCollapseInPlace(dtIso);
          } else {
            if (!uiState.collapsedSessionDates) uiState.collapsedSessionDates = {};
            uiState.collapsedSessionDates[dtIso] = !uiState.collapsedSessionDates[dtIso];
            updateHistoryDynamicRegion();
          }
        }
        break;
      }
      case 'toggle-velada-collapse': {
        const vId = el.dataset.veladaId || '';
        if (vId) {
          if (typeof toggleVeladaCollapseInPlace === 'function') {
            toggleVeladaCollapseInPlace(vId);
          } else {
            if (!uiState.collapsedVeladaIds) uiState.collapsedVeladaIds = {};
            uiState.collapsedVeladaIds[vId] = !uiState.collapsedVeladaIds[vId];
            updateHistoryDynamicRegion();
          }
        }
        break;
      }
      case 'open-session-summary': {
        if (typeof openSessionSummaryModal === 'function') {
          openSessionSummaryModal({
            kind: el.dataset.kind === 'velada' ? 'velada' : 'day',
            veladaId: el.dataset.veladaId || '',
            dateIso: el.dataset.date || '',
            name: el.dataset.name || '',
          });
        }
        break;
      }
      case 'share-day-log-png': {
        ensureShareAndRun('openShareDayLogPngModal', {
          kind: el.dataset.kind === 'velada' ? 'velada' : 'day',
          veladaId: el.dataset.veladaId || '',
          dateIso: el.dataset.date || '',
          name: el.dataset.name || '',
        });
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
      case 'open-tournament-live': {
        if (typeof openTournamentLiveModal === 'function') openTournamentLiveModal();
        break;
      }
      case 'open-tournament-podium': {
        const vid = el.dataset.veladaId || '';
        if (vid && typeof openTournamentPodiumModal === 'function') {
          openTournamentPodiumModal(vid, { isFreshFinish: false });
        }
        break;
      }
      case 'launch-tournament-next': {
        const gid = el.dataset.gameId || '';
        if (gid && typeof selectDraftGame === 'function') {
          selectDraftGame(gid, { cancelEdit: true });
          if (activeVelada && Array.isArray(activeVelada.players) && activeVelada.players.length > 0) {
            draft.players = activeVelada.players.map((n) => ({ name: n, score: '', winner: false, tag: '' }));
            saveDraftLocal();
          }
          switchTab('log', { resetScroll: true });
          showToast(`Cargado: ${getGameById(gid).name}`, 'success');
        }
        break;
      }
      case 'share-tournament-png': {
        const vid = el.dataset.veladaId || '';
        if (vid) ensureShareAndRun('openShareTournamentPngModal', vid);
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
        uiState.vsWaveFocusId = '';
        uiState.vsRadarAxis = '';
        uiState.trophyHallSlide = 0;
        uiState.badgesVsFilter = 'all';
        uiState.vsMedalGroupKey = '';
        uiState.ratingChartSelectedIdx = -1;
        uiState.masteryChartSelectedIdx = -1;
        uiState.ptsCardGameIdx = 0;
        uiState.ptsCardDir = '';
        uiState.ptsFocusPlayerKey = '';
        uiState.ptsSelectedMatchIdx = -1;
        uiState.ptsAnchorMatchIdx = -1;
        uiState.singleEvoFocusPlayerKey = '';
        uiState.singleEvoSelectedMatchIdx = -1;
        uiState.singleEvoAnchorMatchIdx = -1;
        uiState.heatmapDetailExpanded = false;
        ensureStatsAndRun('renderStatsTab');
        break;
      }
      case 'set-stats-donut-mode': {
        const val = el.dataset.val;
        const nextMode = (val === 'hours' || val === 'weight' || val === 'tags') ? val : 'plays';
        if (uiState.statsDonutMode === nextMode) break;
        uiState.statsDonutMode = nextMode;
        uiState.statsDonutSelectedIdx = -1;
        uiState.statsDonutExpanded = false;
        try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
        ensureStatsAndRun('updateStatsDonutPartial');
        break;
      }
      case 'toggle-donut-expand': {
        uiState.statsDonutExpanded = !uiState.statsDonutExpanded;
        ensureStatsAndRun('updateStatsDonutPartial');
        break;
      }
      case 'set-stats-quick-player': {
        const pickedName = (el.dataset.name || '').trim();
        if (!pickedName) {
          if (uiState.statsPlayerMode === 'all') break;
          uiState.statsPlayerMode = 'all';
          uiState.statsPlayerA = '';
          uiState.statsPlayerB = '';
        } else {
          if (uiState.statsPlayerMode === 'single' && normName(uiState.statsPlayerA) === normName(pickedName)) {
            uiState.statsPlayerMode = 'all';
            uiState.statsPlayerA = '';
            uiState.statsPlayerB = '';
          } else {
            uiState.statsPlayerMode = 'single';
            uiState.statsPlayerA = pickedName;
            uiState.statsPlayerB = '';
          }
        }
        uiState.vsHeroSlide = 0;
        uiState.vsWaveFocusId = '';
        uiState.vsRadarAxis = '';
        uiState.statsDonutSelectedIdx = -1;
        uiState.statsDonutExpanded = false;
        uiState.trophyHallSlide = 0;
        uiState.badgesVsFilter = 'all';
        uiState.vsMedalGroupKey = '';
        uiState.ptsCardGameIdx = 0;
        uiState.ptsCardDir = '';
        uiState.ptsFocusPlayerKey = '';
        uiState.ptsSelectedMatchIdx = -1;
        uiState.ptsAnchorMatchIdx = -1;
        uiState.singleEvoFocusPlayerKey = '';
        uiState.singleEvoSelectedMatchIdx = -1;
        uiState.singleEvoAnchorMatchIdx = -1;
        uiState.heatmapDetailExpanded = false;
        try { if (navigator.vibrate) navigator.vibrate(7); } catch (err) {}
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
      case 'step-vs-hero': {
        ensureStatsAndRun('stepVsHeroSlide', Number(el.dataset.delta) || 1);
        break;
      }
      case 'jump-vs-hero': {
        ensureStatsAndRun('jumpVsHeroSlide', Number(el.dataset.idx) || 0);
        break;
      }
      case 'set-vs-wave-metric': {
        ensureStatsAndRun('setVsWaveMetric', el.dataset.val || 'wins');
        break;
      }
      case 'select-vs-wave-seg': {
        ensureStatsAndRun('toggleVsWaveFocus', el.dataset.segId || '');
        break;
      }
      case 'select-vs-radar-axis': {
        ensureStatsAndRun('toggleVsRadarAxis', el.dataset.axisId || '');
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
      case 'open-vs-duel-detail': {
        ensureStatsAndRun('openVsDuelDetailModal');
        break;
      }
      case 'toggle-vs-medal-group': {
        ensureStatsAndRun('toggleVsMedalGroup', el.dataset.groupKey || '');
        break;
      }
      case 'set-badges-vs-filter': {
        uiState.badgesVsFilter = el.dataset.val || 'all';
        uiState.vsMedalGroupKey = '';
        ensureStatsAndRun('renderStatsTab');
        break;
      }
      case 'set-badges-view-mode': {
        const nextMode = el.dataset.val === 'milestones' ? 'milestones' : 'titles';
        if (uiState.badgesViewMode !== nextMode) {
          uiState.badgesViewMode = nextMode;
          ensureStatsAndRun('renderStatsTab');
        }
        break;
      }
      case 'open-vitrina-type': {
        ensureStatsAndRun('openVitrinaTypeDetailModal', el.dataset.player || '', el.dataset.typeKey || '');
        break;
      }
      case 'open-feat-match': {
        const mid = el.dataset.id;
        if (!mid) break;
        const mObj = (matchHistory || []).find((x) => x.id === mid);
        if (mObj && typeof hasMatchBreakdown === 'function' && hasMatchBreakdown(mObj)) {
          openHarmoniesBreakdownModal(mid);
        } else if (typeof openMatchRecapModalById === 'function') {
          openMatchRecapModalById(mid);
        }
        break;
      }
      case 'step-ranking-hero': {
        ensureStatsAndRun('stepRankingHeroSlide', Number(el.dataset.delta) || 1);
        break;
      }
      case 'jump-ranking-hero': {
        ensureStatsAndRun('jumpRankingHeroSlide', Number(el.dataset.idx) || 0);
        break;
      }
      case 'open-rating-info': {
        const defaultInfoTab = (uiState.activeTab === 'stats' && uiState.statsSubTab === 'ranking' && Number(uiState.rankingHeroSlide) === 1)
          ? 'mastery'
          : 'elo';
        openRatingInfoModal(el.dataset.tab || defaultInfoTab);
        break;
      }
      case 'set-ranking-season': {
        uiState.rankingSeasonId = el.dataset.val || 'all';
        uiState.ratingChartSelectedIdx = -1;
        uiState.masteryChartSelectedIdx = -1;
        ensureStatsAndRun('renderStatsTab');
        break;
      }
      case 'toggle-mastery-lever': {
        const box = el.closest('[data-mastery-lever-wrap]');
        const panel = box ? box.querySelector('[data-mastery-lever-panel]') : null;
        if (panel) {
          const willOpen = panel.classList.contains('hidden');
          panel.classList.toggle('hidden', !willOpen);
          el.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
          const chev = el.querySelector('[data-lever-chev]');
          if (chev) chev.style.transform = `rotate(${willOpen ? '180deg' : '0deg'})`;
          try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
        }
        break;
      }
      case 'open-seasons-palmares': {
        openSeasonsPalmaresModal(uiState.statsFilterGame);
        break;
      }
      case 'open-stats-scope-settings': {
        openSyncSettingsModal({ focusSection: 'stats-scope' });
        break;
      }
      case 'reset-stats-scope': {
        resetStatsScopeToAll();
        uiState.ratingChartSelectedIdx = -1;
        uiState.masteryChartSelectedIdx = -1;
        updateHeaderSubtitle(uiState.activeTab);
        if (uiState.activeTab === 'stats') ensureStatsAndRun('renderStatsTab');
        else if (uiState.activeTab === 'shelf') renderShelfTab();
        showToast('Mostrando todos los perfiles', 'neutral');
        break;
      }
      case 'toggle-reset-preview': {
        uiState.rankingResetPreviewOpen = !uiState.rankingResetPreviewOpen;
        const panel = document.getElementById('ranking-reset-preview-panel');
        const chev = document.getElementById('ranking-reset-preview-chevron');
        if (panel) {
          panel.classList.toggle('hidden', !uiState.rankingResetPreviewOpen);
          el.setAttribute('aria-expanded', uiState.rankingResetPreviewOpen ? 'true' : 'false');
          if (chev) chev.style.transform = `rotate(${uiState.rankingResetPreviewOpen ? '180deg' : '0deg'})`;
          try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
        } else {
          ensureStatsAndRun('renderStatsTab');
        }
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
        uiState.vsHeroSlide = 0;
        uiState.vsHeroDir = '';
        uiState.vsWaveFocusId = '';
        uiState.vsRadarAxis = '';
        uiState.statsDonutSelectedIdx = -1;
        uiState.statsDonutExpanded = false;
        uiState.trophyHallSlide = 0;
        uiState.badgesVsFilter = 'all';
        uiState.vsMedalGroupKey = '';
        uiState.trophyHallDir = '';
        uiState.ptsCardGameIdx = 0;
        uiState.ptsCardDir = '';
        uiState.ptsFocusPlayerKey = '';
        uiState.ptsSelectedMatchIdx = -1;
        uiState.ptsAnchorMatchIdx = -1;
        uiState.singleEvoFocusPlayerKey = '';
        uiState.singleEvoSelectedMatchIdx = -1;
        uiState.singleEvoAnchorMatchIdx = -1;
        uiState.heatmapDetailExpanded = false;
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
      case 'open-shelf-sort-picker': {
        if (typeof openShelfSortPickerModal === 'function') openShelfSortPickerModal();
        break;
      }
      case 'open-shelf-tag-picker': {
        if (typeof openShelfTagPickerModal === 'function') openShelfTagPickerModal();
        break;
      }
      case 'open-game-highscores': {
        if (typeof openGameHighscoresModal === 'function') openGameHighscoresModal(el.dataset.gameId || el.dataset.id);
        break;
      }
      case 'toggle-shelf-tag': {
        const tId = el.dataset.tag;
        if (tId) {
          if (!Array.isArray(uiState.shelfTags)) uiState.shelfTags = [];
          const idx = uiState.shelfTags.indexOf(tId);
          if (idx >= 0) uiState.shelfTags.splice(idx, 1);
          else uiState.shelfTags.push(tId);
          try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
          renderShelfTab();
        }
        break;
      }
      case 'clear-shelf-tags': {
        uiState.shelfTags = [];
        try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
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
        if (uiState.timerOpen) uiState.logDurOpen = false;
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
        openGameSheetModal(el.dataset.gameId || el.dataset.id, { initialTab: el.dataset.sheetTab || 'rules' });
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
        ensureTableToolsAndRun('openTableToolsModal', null);
        break;
      }
      case 'open-table-tools-tab': {
        ensureTableToolsAndRun('openTableToolsModal', el.dataset.tab || 'picker');
        break;
      }
      case 'share-match-png': {
        ensureShareAndRun('openShareMatchPngModal', el.dataset.id);
        break;
      }
      case 'open-match-recap': {
        if (typeof openMatchRecapModalById === 'function') openMatchRecapModalById(el.dataset.id);
        break;
      }
      case 'toggle-shelf-external': {
        uiState.shelfShowExternal = !uiState.shelfShowExternal;
        renderShelfTab();
        break;
      }
      case 'promote-external-game': {
        const gid = el.dataset.id;
        const gObj = games.find((x) => x.id === gid);
        if (gObj && typeof promoteExternalGameToOwned === 'function' && promoteExternalGameToOwned(gid)) {
          showToast(`"${gObj.name}" pasó a tu ludoteca propia`, 'success');
          renderShelfTab();
        }
        break;
      }
      case 'open-recap-png': {
        ensureShareAndRun('openRecapPngModal');
        break;
      }
      case 'step-heatmap-month': {
        const targetMonth = el.dataset.val || '';
        if (!targetMonth) break;
        const prevMonth = uiState.heatmapMonthKey || todayISO().slice(0, 7);
        uiState.heatmapMonthDir = targetMonth > prevMonth ? 'right' : 'left';
        uiState.heatmapMonthKey = targetMonth;
        uiState.heatmapSelectedDate = '';
        uiState.heatmapDetailExpanded = false;
        try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
        ensureStatsAndRun('updateStatsHeatmapPartial');
        break;
      }
      case 'reset-heatmap-today': {
        const today = todayISO();
        const curM = today.slice(0, 7);
        const prevMonth = uiState.heatmapMonthKey || curM;
        uiState.heatmapMonthDir = curM > prevMonth ? 'right' : (curM < prevMonth ? 'left' : '');
        uiState.heatmapMonthKey = curM;
        uiState.heatmapSelectedDate = today;
        uiState.heatmapDetailExpanded = false;
        try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
        ensureStatsAndRun('updateStatsHeatmapPartial');
        break;
      }
      case 'toggle-heatmap-detail-expand': {
        uiState.heatmapDetailExpanded = !uiState.heatmapDetailExpanded;
        ensureStatsAndRun('updateStatsHeatmapDetailOnly');
        break;
      }
      case 'quick-log-date': {
        const iso = String(el.dataset.iso || '').slice(0, 10);
        if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
          draft.editingMatchId = null;
          draft.editingCreatedAtMs = null;
          draft.editingOriginalSource = null;
          draft.date = iso;
          draft.dateSetOn = todayISO();
          draft.manualDateOverride = true;
          saveDraftLocal();
          switchTab('log', { resetScroll: true });
          showToast(`Fecha fijada: ${formatDisplayDate(iso)}`, 'neutral');
        }
        break;
      }
      case 'set-recent-points-mode': {
        const nextM = el.dataset.val === 'top' ? 'top' : 'recent';
        if (uiState.statsRecentPointsMode === nextM) break;
        uiState.statsRecentPointsMode = nextM;
        uiState.ptsCardGameIdx = 0;
        uiState.ptsCardDir = '';
        uiState.ptsFocusPlayerKey = '';
        uiState.ptsSelectedMatchIdx = -1;
        ensureStatsAndRun('updateStatsPointsCardPartial');
        break;
      }
      case 'select-pts-game': {
        ensureStatsAndRun('selectPointsCardGame', Number(el.dataset.idx) || 0);
        break;
      }
      case 'step-pts-game': {
        ensureStatsAndRun('stepPointsCardGame', Number(el.dataset.delta) || 1);
        break;
      }
      case 'toggle-pts-player': {
        ensureStatsAndRun('togglePointsFocusPlayer', el.dataset.key || '', el.dataset.scope || 'unified');
        break;
      }
      case 'clear-pts-range': {
        ensureStatsAndRun('clearPointsRange', el.dataset.scope || 'unified');
        break;
      }
      case 'select-pts-match': {
        ensureStatsAndRun('selectPointsMatchCol', Number(el.dataset.idx), el.dataset.scope || 'unified');
        break;
      }
      case 'select-heatmap-day': {
        ensureStatsAndRun('selectHeatmapDayPartial', el.dataset.iso || '');
        break;
      }
      case 'set-dusty-tab': {
        uiState.dustyTab = el.dataset.val === 'unplayed' ? 'unplayed' : 'dusty';
        uiState.dustyExpanded = false;
        ensureStatsAndRun('updateStatsDustyPartial');
        break;
      }
      case 'toggle-dusty-expand': {
        uiState.dustyExpanded = !uiState.dustyExpanded;
        ensureStatsAndRun('updateStatsDustyPartial');
        break;
      }
      case 'set-monthly-scope': {
        uiState.monthlyScope = el.dataset.val === '12m' ? '12m' : '6m';
        uiState.monthlySelectedKey = '';
        ensureStatsAndRun('updateStatsMonthlyPartial');
        break;
      }
      case 'select-monthly-bar': {
        const mk = el.dataset.key || '';
        uiState.monthlySelectedKey = uiState.monthlySelectedKey === mk ? '' : mk;
        try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
        ensureStatsAndRun('updateStatsMonthlyPartial');
        break;
      }
      case 'open-gamer-ranks': {
        const pCtxNow = resolveStatsPlayerContext();
        const subNow = uiState.statsFilterGame === 'all'
          ? pCtxNow.scopedMatches
          : pCtxNow.scopedMatches.filter((m) => m.gameId === uiState.statsFilterGame);
        const lbl = pCtxNow.mode === 'single'
          ? pCtxNow.playerA
          : (pCtxNow.mode === 'vs' ? `${pCtxNow.playerA} & ${pCtxNow.playerB}` : 'Toda la ludoteca');
        openGamerRanksModal(subNow, lbl);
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
          if (m.meta?.chapter && typeof takeTimeToLinearIdx === 'function') {
            const endIdx = takeTimeToLinearIdx(m.meta.chapter, m.meta.clock || 1);
            const nextIdx = m.meta?.coopWon ? Math.min(39, endIdx + 1) : endIdx;
            const nTT = linearIdxToTakeTime(nextIdx);
            draft.takeTimeFromChapter = nTT.chapter;
            draft.takeTimeFromClock = nTT.clock;
            draft.takeTimeChapter = nTT.chapter;
            draft.takeTimeClock = nTT.clock;
            draft.takeTimeClockFails = {};
          }
          if (g.extraType === 'sky_team') {
            const pIdx = (m.players || []).findIndex((p) => normName(p.tag) === 'piloto');
            draft.skyPilotIdx = pIdx === 1 ? 1 : 0;
            if (m.meta?.airport) draft.skyAirport = String(m.meta.airport);
          }
          if (g.extraType === 'lotr_duel' || g.id === 'lotr_duel') {
            const fIdx = (m.players || []).findIndex((p) => normName(p.tag) === 'comunidad');
            draft.lotrFellowshipIdx = fIdx === 1 ? 1 : 0;
          }
          if (m.meta?.missionTo || m.meta?.missionFrom) {
            const lastTo = Math.max(1, Math.min(50, Number(m.meta.missionTo || m.meta.missionFrom) || 1));
            const nextM = m.meta?.coopWon ? Math.min(50, lastTo + 1) : lastTo;
            draft.crewMissionFrom = nextM;
            draft.crewMissionTo = nextM;
            draft.crewFails = 0;
          }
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

function ensureTableToolsAndRun(fnName, ...args) {
  if (typeof window[fnName] === 'function') {
    window[fnName](...args);
    return;
  }
  showToast('Cargando utilidades de mesa...', 'neutral');
  window.ensureLazyModule('table-tools')
    .then(() => {
      if (typeof window[fnName] === 'function') window[fnName](...args);
    })
    .catch(() => showToast('No se pudieron cargar las utilidades de mesa', 'danger'));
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
    else if (calcKind === 'propolis') openPropolisScorer();
    else if (calcKind === 'ssp') openSspScorer();
    else if (calcKind === 'flamecraft') openFlamecraftScorer();
    else if (calcKind === 'castlecombo') openCastleComboScorer();
  };
  if (typeof window.openHarmoniesScorer === 'function') {
    dispatch();
    return;
  }
  const loadToastTimer = setTimeout(() => showToast('Cargando marcador...', 'neutral'), 260);
  window.ensureLazyModule('scorers')
    .then(() => {
      clearTimeout(loadToastTimer);
      dispatch();
    })
    .catch(() => {
      clearTimeout(loadToastTimer);
      showToast('No se pudo cargar el marcador', 'danger');
    });
}

function ensureShareAndRun(fnName, ...args) {
  if (typeof window[fnName] === 'function') {
    window[fnName](...args);
    return;
  }
  const shareToastTimer = setTimeout(() => showToast('Preparando tarjeta PNG...', 'neutral'), 260);
  window.ensureLazyModule('share')
    .then(() => {
      clearTimeout(shareToastTimer);
      if (typeof window[fnName] === 'function') window[fnName](...args);
    })
    .catch(() => {
      clearTimeout(shareToastTimer);
      showToast('No se pudo cargar el generador de tarjetas', 'danger');
    });
}


// =========================================================================
// 15C. CONTROLES UNIFICADOS v6.0 — FILTRO COMPACTO DE JUEGOS Y LIMPIEZA DE HISTORIAL
// =========================================================================
function renderGameFilterChipHtml(scope = 'stats', activeGameId = 'all', totalGames = 0) {
  const isAll = !activeGameId || activeGameId === 'all';
  const clearAction = scope === 'history' ? 'filter-history-game' : 'filter-stats-game';
  if (isAll) {
    return `
      <button type="button" data-action="open-game-filter-picker" data-scope="${esc(scope)}"
        class="game-filter-pill btn-tap shrink-0"
        title="Filtrar por juego (${totalGames} ${totalGames === 1 ? 'juego' : 'juegos'})"
        aria-label="Filtrar por juego">
        ${gameIconSvg('dice', 'w-3.5 h-3.5 opacity-75 shrink-0')}
        <span>Juegos</span>
        <svg class="w-3 h-3 opacity-60 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
      </button>
    `;
  }
  const typeInfo = scope === 'history' ? getHistoryGameTypeFilterInfo(activeGameId) : null;
  const g = typeInfo ? null : getGameById(activeGameId);
  const chipCol = typeInfo ? typeInfo.color : g.color;
  const chipLabel = typeInfo ? typeInfo.label : getCompactGameName(g);
  return `
    <div class="game-filter-active-wrap shrink-0" style="--gf-col:${chipCol};">
      <button type="button" data-action="open-game-filter-picker" data-scope="${esc(scope)}"
        class="game-filter-active-btn btn-tap" title="${typeInfo ? `Cambiar filtro (${esc(typeInfo.fullLabel)})` : 'Cambiar juego filtrado'}">
        <span class="w-2 h-2 rounded-full shrink-0" style="background:${chipCol};"></span>
        <span class="truncate max-w-[92px]">${esc(chipLabel)}</span>
        <svg class="w-2.5 h-2.5 opacity-70 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
      </button>
      <button type="button" data-action="${esc(clearAction)}" data-val="all"
        class="game-filter-clear-btn btn-tap" title="Quitar filtro de juego" aria-label="Quitar filtro de juego">
        <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
      </button>
    </div>
  `;
}

function openGameFilterPickerModal(scope = 'stats') {
  const isHist = scope === 'history';
  let scopedMatches = matchHistory || [];
  let scopeLabel = 'Toda la ludoteca';

  if (isHist) {
    const profKey = normName(uiState.historyProfileKey);
    if (profKey && profKey !== SHELF_HOME_KEY) {
      scopedMatches = scopedMatches.filter((m) => (m.players || []).some((p) => normName(p.name) === profKey));
      scopeLabel = `Partidas de ${getPlayerProfile(profKey).name}`;
    }
  } else if (typeof resolveStatsPlayerContext === 'function') {
    const pCtx = resolveStatsPlayerContext();
    scopedMatches = pCtx.scopedMatches || scopedMatches;
    if (pCtx.mode === 'single' && pCtx.playerA) scopeLabel = `Partidas de ${pCtx.playerA}`;
    else if (pCtx.mode === 'vs') scopeLabel = `${pCtx.playerA} vs ${pCtx.playerB}`;
  }

  const byGame = {};
  scopedMatches.forEach((m) => {
    const gid = m.gameId;
    if (!gid) return;
    if (!byGame[gid]) {
      byGame[gid] = { game: getGameById(gid), count: 0, latestKey: '', latestDate: '', latestMs: 0 };
    }
    const b = byGame[gid];
    b.count += 1;
    const ck = matchChronoKey(m);
    if (!b.latestKey || ck > b.latestKey) {
      b.latestKey = ck;
      b.latestDate = m.date;
      b.latestMs = m.createdAtMs;
    }
  });

  const gameRows = Object.values(byGame).sort((a, b) => (b.count - a.count) || b.latestKey.localeCompare(a.latestKey));
  const currentVal = isHist ? (uiState.historyFilterGame || 'all') : (uiState.statsFilterGame || 'all');
  let searchQuery = '';

  const applySelection = (val) => {
    try { if (navigator.vibrate) navigator.vibrate(6); } catch (e) {}
    closeModal();
    if (isHist) {
      uiState.historyFilterGame = val || 'all';
      uiState.historyLimit = 30;
      if (typeof updateHistoryDynamicRegion === 'function') updateHistoryDynamicRegion();
      else if (typeof renderHistoryTab === 'function') renderHistoryTab();
    } else {
      uiState.statsFilterGame = val || 'all';
      uiState.trophyHallSlide = 0;
      uiState.badgesVsFilter = 'all';
      uiState.vsMedalGroupKey = '';
      uiState.vsWaveFocusId = '';
      uiState.vsRadarAxis = '';
      uiState.ratingChartSelectedIdx = -1;
      uiState.masteryChartSelectedIdx = -1;
      uiState.ptsCardGameIdx = 0;
      uiState.ptsCardDir = '';
      uiState.ptsFocusPlayerKey = '';
      uiState.ptsSelectedMatchIdx = -1;
      uiState.ptsAnchorMatchIdx = -1;
      uiState.singleEvoFocusPlayerKey = '';
      uiState.singleEvoSelectedMatchIdx = -1;
      uiState.singleEvoAnchorMatchIdx = -1;
      uiState.heatmapDetailExpanded = false;
      ensureStatsAndRun('renderStatsTab');
    }
  };

  const renderRowsHtml = () => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? gameRows.filter((r) => String(r.game.name || '').toLowerCase().includes(q) || getCompactGameName(r.game).toLowerCase().includes(q))
      : gameRows;

    const allRowHtml = !q ? `
      <button type="button" data-gfp-val="all"
        class="gfp-row btn-tap ${currentVal === 'all' ? 'is-selected' : ''}" style="--gf-col:#227554;">
        <span class="flex items-center gap-2.5 min-w-0 flex-1">
          <span class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300">
            ${gameIconSvg('dice', 'w-4 h-4')}
          </span>
          <span class="min-w-0 text-left">
            <span class="block font-display text-xs sm:text-sm font-extrabold text-ink dark:text-white truncate">Toda la ludoteca</span>
            <span class="block text-[10.5px] text-inkMuted dark:text-white/55 tabular-nums">${scopedMatches.length} ${scopedMatches.length === 1 ? 'partida' : 'partidas'} · ${gameRows.length} ${gameRows.length === 1 ? 'juego' : 'juegos'}</span>
          </span>
        </span>
        ${currentVal === 'all' ? `<span class="gfp-check">✓</span>` : ''}
      </button>
    ` : '';

    const typeFilterRowHtml = (isHist && !q) ? (() => {
      const countsByType = { points: 0, winner_only: 0, coop: 0 };
      scopedMatches.forEach((m) => {
        const st = getMatchScoringType(m);
        if (countsByType[st] !== undefined) countsByType[st] += 1;
      });
      const typeOrder = ['__type:points', '__type:winner_only', '__type:coop'];
      return `
        <div class="gfp-type-grid" role="group" aria-label="Filtrar por tipo de juego">
          ${typeOrder.map((tVal) => {
            const info = HISTORY_GAME_TYPE_FILTERS[tVal];
            const cnt = countsByType[info.key] || 0;
            const isSel = currentVal === tVal;
            return `
              <button type="button" data-gfp-val="${tVal}"
                class="gfp-type-btn btn-tap ${isSel ? 'is-selected' : ''} ${cnt === 0 && !isSel ? 'is-empty' : ''}"
                style="--gf-col:${info.color};" title="${esc(info.fullLabel)} (${cnt}p)">
                <span class="gfp-type-ico" style="background:${info.color}1A; color:${info.color};">
                  ${gameIconSvg(info.icon, 'w-3.5 h-3.5')}
                </span>
                <span class="gfp-type-lbl">${esc(info.label)}</span>
                <span class="gfp-type-cnt font-mono-num">${cnt}p</span>
              </button>
            `;
          }).join('')}
        </div>
      `;
    })() : '';

    const itemsHtml = filtered.length > 0 ? filtered.map((r) => {
      const isAct = currentVal === r.game.id;
      const lastLbl = r.latestDate ? formatDisplayDate(r.latestDate, r.latestMs) : '';
      return `
        <button type="button" data-gfp-val="${esc(r.game.id)}"
          class="gfp-row btn-tap ${isAct ? 'is-selected' : ''}" style="--gf-col:${r.game.color};">
          <span class="flex items-center gap-2.5 min-w-0 flex-1">
            <span class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style="background:${r.game.color}1A; color:${r.game.color}; box-shadow: inset 0 0 0 1px ${r.game.color}28;">
              ${gameIconSvg(r.game.icon, 'w-4 h-4')}
            </span>
            <span class="min-w-0 text-left">
              <span class="block font-display text-xs sm:text-sm font-extrabold text-ink dark:text-white truncate">${esc(r.game.name)}</span>
              <span class="block text-[10.5px] text-inkMuted dark:text-white/55 tabular-nums truncate">${r.count} ${r.count === 1 ? 'partida' : 'partidas'}${lastLbl ? ` · Últ. ${esc(lastLbl)}` : ''}</span>
            </span>
          </span>
          <span class="flex items-center gap-1.5 shrink-0">
            <span class="px-2 py-0.5 rounded-lg text-[10.5px] font-extrabold tabular-nums"
              style="background:${r.game.color}18; color:${r.game.color};">${r.count}p</span>
            ${isAct ? `<span class="gfp-check" style="background:${r.game.color};">✓</span>` : ''}
          </span>
        </button>
      `;
    }).join('') : `<div class="py-6 text-center text-xs text-inkMuted dark:text-white/55">No hay juegos que coincidan con "${esc(searchQuery)}"</div>`;

    return allRowHtml + typeFilterRowHtml + itemsHtml;
  };

  const bodyHtml = `
    <div class="space-y-2.5">
      ${gameRows.length > 5 ? `
        <div class="relative">
          <svg class="w-4 h-4 text-inkMuted dark:text-white/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input id="gfp-search-input" type="search" placeholder="Buscar juego..." autocomplete="off"
            class="w-full h-10 input-pro rounded-xl pl-9 pr-3 text-xs font-semibold text-ink dark:text-white outline-none" />
        </div>
      ` : ''}
      <div id="gfp-list" class="space-y-1.5">
        ${renderRowsHtml()}
      </div>
    </div>
  `;

  openModal({
    title: 'Filtrar por juego',
    subtitle: scopeLabel,
    bodyHtml,
    actions: [{ label: 'Cerrar' }],
  });

  const bodyEl = document.getElementById('modal-body');
  const inp = document.getElementById('gfp-search-input');
  if (inp) {
    inp.addEventListener('input', (ev) => {
      searchQuery = ev.target.value || '';
      const listEl = document.getElementById('gfp-list');
      if (listEl) listEl.innerHTML = renderRowsHtml();
    });
  }
  if (bodyEl) {
    bodyEl.onclick = (e) => {
      const btn = e.target.closest('[data-gfp-val]');
      if (!btn) return;
      applySelection(btn.dataset.gfpVal || 'all');
    };
  }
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
