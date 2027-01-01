// Ludoteca v6.0 — Módulo Historial Nativo (2 Filas Limpias, Chips con Color Propio y Juegos ▾)
// =========================================================================
// 11. TAB 2: HISTORIAL CON FILTROS Y TARJETAS EXPANDIBLES
// =========================================================================
let _historyRatingsCacheSig = '';
let _historyRatingsCacheVal = null;
let _historySearchDebounceTimer = null;

function computeHistoryRatingsSig(list) {
  const arr = Array.isArray(list) ? list : [];
  let parts = [String(arr.length)];
  for (let i = 0; i < arr.length; i++) {
    const m = arr[i];
    const pls = Array.isArray(m.players)
      ? m.players.map((p) => `${p.name || ''}:${p.score ?? ''}:${p.winner ? 1 : 0}`).join(',')
      : '';
    parts.push(`${m.id || ''}|${m.date || ''}|${m.createdAtMs || 0}|${m.gameId || ''}|${m.scoringType || ''}|${pls}`);
  }
  return parts.join(';');
}

function getHistoryRatingsCached() {
  const sig = computeHistoryRatingsSig(matchHistory);
  if (_historyRatingsCacheVal && _historyRatingsCacheSig === sig) {
    return _historyRatingsCacheVal;
  }
  _historyRatingsCacheSig = sig;
  _historyRatingsCacheVal = computeRatingSystem(matchHistory, { includeTimeline: false, maxHistory: 0 });
  return _historyRatingsCacheVal;
}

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
  if (typeof ensureTournamentUiStyles === 'function') ensureTournamentUiStyles();
  const ownedGames = typeof getOwnedGames === 'function' ? getOwnedGames() : games;
  const extGames = typeof getExternalGames === 'function' ? getExternalGames() : [];
  const allSelectableGames = [...ownedGames, ...extGames];
  const compGames = ownedGames.filter((g) => getEffectiveScoringType(g) !== 'coop');
  const poolForDraw = compGames.length >= 3 ? compGames : ownedGames;

  let mode = 'cup';
  let scoring = 'copa';
  let targetWins = 2;
  let cupTargetRounds = 0;
  let gpSize = 4;
  let seriesGameId = draft.gameId || (ownedGames[0]?.id || 'harmonies');
  let customName = '';
  let includeExternal = false;
  let guestInputOpen = false;
  let guestDraft = '';

  const initPlayers = (draft.players || []).map((p) => String(p.name || '').trim()).filter(Boolean);
  let lockedPlayers = initPlayers.length >= 2
    ? [...new Set(initPlayers)].slice(0, 6)
    : (frequentPlayers || []).filter((n) => {
        const k = normName(n);
        if (!k) return false;
        if (typeof isProfileHidden === 'function' && isProfileHidden(k)) return false;
        if (typeof isProfileDeleted === 'function' && isProfileDeleted(k)) return false;
        return true;
      }).slice(0, 2);

  const customAddedGuests = [];

  const drawRandomLineup = (count, nPlayers) => {
    const fitting = poolForDraw.filter((g) => {
      if (nPlayers < 2) return true;
      return (Number(g.minPlayers) || 1) <= nPlayers && (Number(g.maxPlayers) || 8) >= nPlayers;
    });
    const src = fitting.length >= count ? [...fitting] : [...poolForDraw];
    for (let i = src.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [src[i], src[j]] = [src[j], src[i]];
    }
    return src.slice(0, count).map((g) => g.id);
  };

  let lineup = drawRandomLineup(gpSize, lockedPlayers.length || 2);

  const getAvailPeople = () => [...new Set([
    ...lockedPlayers,
    ...customAddedGuests,
    ...(frequentPlayers || []).filter((n) => {
      const k = normName(n);
      if (!k) return false;
      if (typeof isProfileHidden === 'function' && isProfileHidden(k)) return false;
      if (typeof isProfileDeleted === 'function' && isProfileDeleted(k)) return false;
      return true;
    }),
  ])].slice(0, 12);

  const getCleanDateShort = () => {
    const lbl = formatSessionDateLabel(todayISO(), { shortWeekday: true });
    return lbl.replace(/^Hoy\s*·\s*/i, '').trim() || lbl;
  };

  const getSmartPlaceholder = () => {
    if (mode === 'grand_prix') return `Grand Prix · ${gpSize} juegos`;
    if (mode === 'series') return `Serie ${targetWins === 3 ? 'Bo5' : 'Bo3'} · ${getCompactGameNameById(seriesGameId)}`;
    return cupTargetRounds > 0 ? `Copa ${cupTargetRounds} rondas · ${getCleanDateShort()}` : `Copa · ${getCleanDateShort()}`;
  };

  const fmtIcons = {
    cup: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>`,
    grand_prix: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>`,
    series: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"/><line x1="5" y1="14" x2="9" y2="18"/><line x1="7" y1="17" x2="4" y2="20"/></svg>`,
  };

  const scoringHints = {
    copa: 'Pondera peso del juego (×0.75 / ×1.0 / ×1.35) y margen en marcador. Ideal para mezclar fillers y juegos largos.',
    f1: 'Reparte puntos fijos por posición en cada ronda (3 al 1.º, 2 al 2.º, 1 al 3.º; en 2p: 3 vs 1).',
    wins: 'Simple y directo: +1 punto por cada partida ganada sin importar el juego ni los puntos.',
  };

  const renderLauncher = () => {
    const availPeople = getAvailPeople();
    const modesArr = [
      { id: 'cup',        label: 'Copa Libre', sub: 'Rondas libres' },
      { id: 'grand_prix', label: 'Grand Prix', sub: '3–5 juegos' },
      { id: 'series',     label: 'Serie',      sub: 'Bo3 / Bo5' },
    ];

    const gpTotalMins = mode === 'grand_prix'
      ? lineup.slice(0, gpSize).reduce((sum, gid) => sum + (Number(getGameById(gid)?.defaultDuration) || 30), 0)
      : 0;
    const gpDurStr = formatSessionDuration(gpTotalMins);

    const formatBlockHtml = mode === 'cup' ? `
      <div class="space-y-1.5">
        <div class="text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Duración de la copa</div>
        <div class="grid grid-cols-3 gap-1.5">
          ${[
            { v: 0, l: 'Sin límite', sub: 'Cierre manual' },
            { v: 3, l: '3 rondas',   sub: 'Podio al 3.º' },
            { v: 5, l: '5 rondas',   sub: 'Podio al 5.º' },
          ].map((opt) => `
            <button type="button" data-st="cup-rounds" data-val="${opt.v}"
              class="btn-tap py-1.5 px-1.5 rounded-xl text-center border ${cupTargetRounds === opt.v ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent' : 'bg-white dark:bg-surfaceDarkAlt text-inkMuted dark:text-white/75 border-black/[0.08] dark:border-white/10'}">
              <div class="text-[11px] font-extrabold leading-tight">${opt.l}</div>
              <div class="text-[9px] opacity-70 mt-0.5">${opt.sub}</div>
            </button>
          `).join('')}
        </div>
      </div>
    ` : (mode === 'grand_prix' ? `
      <div class="space-y-2">
        <div class="flex items-center justify-between gap-2">
          <span class="text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Cartelera ${gpDurStr ? `· ~${gpDurStr}` : ''}</span>
          <div class="flex items-center gap-1.5">
            ${[3, 4, 5].map((cnt) => `
              <button type="button" data-st="gp-size" data-val="${cnt}"
                class="btn-tap px-2 py-0.5 rounded-lg font-mono-num text-[10.5px] font-extrabold border ${gpSize === cnt ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent' : 'bg-white dark:bg-surfaceDarkAlt text-inkMuted dark:text-white/65 border-black/[0.08] dark:border-white/10'}">${cnt}J</button>
            `).join('')}
            <button type="button" data-st="draw-gp"
              class="btn-tap px-2.5 py-0.5 rounded-lg bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 text-[10.5px] font-extrabold">
              🎲 Sortear
            </button>
          </div>
        </div>
        <div class="space-y-1.5">
          ${lineup.slice(0, gpSize).map((gid, idx) => {
            const g = getGameById(gid);
            return `
              <div class="trn-lineup-slot">
                <span class="font-mono-num w-5 text-[10.5px] font-extrabold text-amber-700 dark:text-amber-300 shrink-0">R${idx + 1}</span>
                <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${g.color};"></span>
                <select data-st-gp-slot="${idx}" class="flex-1 min-w-0 bg-transparent text-xs font-extrabold text-ink dark:text-white outline-none">
                  ${allSelectableGames.map((opt) => `<option value="${esc(opt.id)}" ${opt.id === gid ? 'selected' : ''}>${esc(opt.name)}</option>`).join('')}
                </select>
                <button type="button" data-st="reroll-slot" data-idx="${idx}"
                  class="btn-tap w-6 h-6 rounded-lg bg-black/[0.045] dark:bg-white/[0.08] flex items-center justify-center text-[11px] shrink-0" title="Cambiar este juego al azar">
                  🎲
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    ` : `
      <div class="space-y-2.5">
        <div class="grid grid-cols-2 gap-2">
          ${[
            { tw: 2, l: 'Mejor de 3 (Bo3)', sub: 'Gana el primero a 2V' },
            { tw: 3, l: 'Mejor de 5 (Bo5)', sub: 'Gana el primero a 3V' },
          ].map((opt) => `
            <button type="button" data-st="series-tw" data-val="${opt.tw}"
              class="btn-tap p-2.5 rounded-xl border text-left ${targetWins === opt.tw ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent' : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-black/[0.08] dark:border-white/10'}">
              <div class="font-display text-xs font-extrabold leading-tight">${opt.l}</div>
              <div class="text-[10px] opacity-75 mt-0.5">${opt.sub}</div>
            </button>
          `).join('')}
        </div>
        <div class="trn-lineup-slot">
          <span class="font-mono-num text-[10px] font-extrabold uppercase text-inkMuted dark:text-white/55 shrink-0">Juego</span>
          <select id="st-series-game" class="flex-1 min-w-0 bg-transparent text-xs font-extrabold text-ink dark:text-white outline-none">
            ${allSelectableGames.map((opt) => `<option value="${esc(opt.id)}" ${opt.id === seriesGameId ? 'selected' : ''}>${esc(opt.name)}</option>`).join('')}
          </select>
        </div>
      </div>
    `);

    const scoringHtml = mode !== 'series' ? `
      <div class="space-y-1.5">
        <div class="text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Sistema de puntuación</div>
        <div class="grid grid-cols-3 gap-1.5">
          ${['copa', 'f1', 'wins'].map((sid) => {
            const sm = TOURNAMENT_SCORING_META[sid];
            const act = scoring === sid;
            return `
              <button type="button" data-st="scoring" data-val="${sid}"
                class="btn-tap py-2 px-1.5 rounded-xl text-center border ${act ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent' : 'bg-white dark:bg-surfaceDarkAlt text-inkMuted dark:text-white/75 border-black/[0.08] dark:border-white/10'}">
                <div class="text-[11.5px] font-extrabold leading-tight">${esc(sm.short)}</div>
                <div class="text-[9px] opacity-70 truncate mt-0.5">${sid === 'copa' ? 'Peso+margen' : (sid === 'f1' ? 'Por puesto' : '+1 por V')}</div>
              </button>
            `;
          }).join('')}
        </div>
        <div class="trn-scoring-hint">${esc(scoringHints[scoring] || '')}</div>
      </div>
    ` : '';

    const bodyHtml = `
      <div class="space-y-3.5">
        <div class="trn-fmt-grid">
          ${modesArr.map((m) => `
            <button type="button" data-st="mode" data-val="${m.id}"
              class="btn-tap trn-fmt-btn ${mode === m.id ? 'is-active' : ''}">
              <span class="trn-fmt-ico" aria-hidden="true">${fmtIcons[m.id]}</span>
              <span class="font-display text-xs font-extrabold leading-tight">${m.label}</span>
              <span class="font-mono-num text-[9.5px] opacity-75">${m.sub}</span>
            </button>
          `).join('')}
        </div>

        <div>
          <label for="start-velada-name" class="block text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55 mb-1">Nombre del torneo</label>
          <input id="start-velada-name" type="text" maxlength="44" value="${esc(customName)}" placeholder="${esc(getSmartPlaceholder())}"
            class="w-full h-10 input-pro rounded-xl px-3 text-sm font-semibold text-ink dark:text-white outline-none" />
        </div>

        ${formatBlockHtml}

        <div class="space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Mesa fija</span>
            <span class="font-mono-num text-[10px] font-bold text-inkMuted dark:text-white/50">${lockedPlayers.length} ${lockedPlayers.length === 1 ? 'jugador' : 'jugadores'}</span>
          </div>
          <div class="flex flex-wrap gap-1.5">
            ${availPeople.map((nm) => {
              const isOn = lockedPlayers.some((x) => normName(x) === normName(nm));
              const pCol = getPlayerColor(nm);
              const pColDark = getPlayerColorOnDark(nm);
              return `
                <button type="button" data-st="toggle-player" data-val="${esc(nm)}"
                  class="profile-chip is-tinted btn-tap ${isOn ? 'is-active' : ''}"
                  style="--chip-col:${pCol}; --chip-col-dark:${pColDark};">
                  ${renderPlayerAvatarHtml(nm, 'w-5 h-5 text-[8.5px] ring-1 ring-white/25')}
                  <span>${esc(nm)}</span>
                </button>
              `;
            }).join('')}
            <button type="button" data-st="toggle-guest" class="btn-tap trn-guest-btn">
              ${guestInputOpen ? '✕' : '+ Invitado'}
            </button>
          </div>
          ${guestInputOpen ? `
            <div class="flex items-center gap-1.5 pt-0.5">
              <input id="st-guest-input" type="text" maxlength="20" value="${esc(guestDraft)}" placeholder="Nombre del jugador..."
                class="flex-1 h-9 input-pro rounded-xl px-3 text-xs font-semibold text-ink dark:text-white outline-none" />
              <button type="button" data-st="add-guest"
                class="btn-tap h-9 px-3 rounded-xl bg-emeraldBrand text-white text-xs font-extrabold shrink-0">
                Añadir
              </button>
            </div>
          ` : ''}
        </div>

        ${scoringHtml}

        <button type="button" data-st="toggle-ext" aria-pressed="${includeExternal ? 'true' : 'false'}"
          class="btn-tap velada-ext-switch w-full ${includeExternal ? 'is-on' : ''}">
          <span class="min-w-0 flex-1 text-left">
            <span class="block font-display text-xs font-extrabold text-ink dark:text-white">Incluir juegos de amigos</span>
            <span class="block text-[10px] text-inkMuted dark:text-white/55 mt-0.5">
              ${extGames.length > 0 ? `Activa los ${extGames.length} juegos externos durante el torneo` : 'Permite elegir juegos externos hasta finalizar'}
            </span>
          </span>
          <span class="velada-switch-track shrink-0"><span class="velada-switch-thumb"></span></span>
        </button>
      </div>
    `;

    openModal({
      title: 'Modo Torneo',
      subtitle: 'Marcador en vivo, podio final y tarjeta de campeonato',
      bodyHtml,
      actions: [
        { label: 'Cancelar' },
        {
          label: 'Iniciar Torneo →',
          className: 'btn-tap px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
          onClick: () => {
            const inp = document.getElementById('start-velada-name');
            const cleanName = (inp?.value ?? customName).trim() || getSmartPlaceholder();
            const finalLineup = mode === 'grand_prix'
              ? lineup.slice(0, gpSize)
              : (mode === 'series' ? [seriesGameId] : []);

            activeVelada = normalizeTournamentConfig({
              id: 'vel_' + Date.now().toString(36),
              name: cleanName,
              startedAtMs: Date.now(),
              mode,
              scoring: mode === 'series' ? 'wins' : scoring,
              players: [...lockedPlayers],
              lineup: finalLineup,
              targetWins: mode === 'series' ? targetWins : 0,
              targetRounds: mode === 'cup' ? cupTargetRounds : 0,
              includeExternal,
            });
            saveActiveVeladaLocal();

            const firstGid = finalLineup[0] || draft.gameId;
            if (firstGid && typeof selectDraftGame === 'function') {
              selectDraftGame(firstGid, { cancelEdit: true });
            }
            if (lockedPlayers.length > 0) {
              draft.players = lockedPlayers.map((n) => ({ name: n, score: '', winner: false, tag: '' }));
              saveDraftLocal();
            }
            switchTab('log', { resetScroll: true });
            showToast(`¡${cleanName} en marcha!`, 'success');
          },
        },
      ],
    });

    const bEl = document.getElementById('modal-body');
    const nameInp = document.getElementById('start-velada-name');
    if (nameInp) nameInp.addEventListener('input', (e) => { customName = e.target.value; });

    const guestInp = document.getElementById('st-guest-input');
    if (guestInp) {
      guestInp.addEventListener('input', (e) => { guestDraft = e.target.value; });
      guestInp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          bEl?.querySelector('[data-st="add-guest"]')?.click();
        }
      });
      setTimeout(() => guestInp.focus(), 30);
    }

    const serSel = document.getElementById('st-series-game');
    if (serSel) {
      serSel.addEventListener('change', (e) => {
        seriesGameId = e.target.value || seriesGameId;
        if (nameInp && !customName) nameInp.placeholder = getSmartPlaceholder();
      });
    }
    bEl?.querySelectorAll('[data-st-gp-slot]').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        const sIdx = Number(e.target.dataset.stGpSlot);
        if (!isNaN(sIdx)) {
          lineup[sIdx] = e.target.value;
          renderLauncher();
        }
      });
    });

    if (bEl) {
      bEl.onclick = (e) => {
        const btn = e.target.closest('[data-st]');
        if (!btn) return;
        const act = btn.dataset.st;
        if (nameInp) customName = nameInp.value;
        if (act === 'mode') {
          mode = btn.dataset.val || 'cup';
          if (mode === 'grand_prix' && lineup.length < gpSize) {
            lineup = drawRandomLineup(gpSize, lockedPlayers.length || 2);
          }
          renderLauncher();
        } else if (act === 'cup-rounds') {
          cupTargetRounds = Number(btn.dataset.val) || 0;
          renderLauncher();
        } else if (act === 'gp-size') {
          gpSize = Math.max(3, Math.min(5, Number(btn.dataset.val) || 4));
          while (lineup.length < gpSize) {
            const nextCand = poolForDraw.find((g) => !lineup.includes(g.id)) || poolForDraw[0];
            if (nextCand) lineup.push(nextCand.id);
            else break;
          }
          renderLauncher();
        } else if (act === 'draw-gp') {
          lineup = drawRandomLineup(gpSize, lockedPlayers.length || 2);
          try { if (navigator.vibrate) navigator.vibrate(7); } catch (err) {}
          renderLauncher();
        } else if (act === 'reroll-slot') {
          const sIdx = Number(btn.dataset.idx);
          if (!isNaN(sIdx)) {
            const used = new Set(lineup.slice(0, gpSize));
            const nP = lockedPlayers.length || 2;
            const cands = poolForDraw.filter((g) => !used.has(g.id) && (Number(g.minPlayers) || 1) <= nP && (Number(g.maxPlayers) || 8) >= nP);
            const fallback = poolForDraw.filter((g) => !used.has(g.id));
            const pickPool = cands.length > 0 ? cands : fallback;
            if (pickPool.length > 0) {
              lineup[sIdx] = pickPool[Math.floor(Math.random() * pickPool.length)].id;
              try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
              renderLauncher();
            }
          }
        } else if (act === 'series-tw') {
          targetWins = Number(btn.dataset.val) === 3 ? 3 : 2;
          renderLauncher();
        } else if (act === 'scoring') {
          scoring = btn.dataset.val || 'copa';
          renderLauncher();
        } else if (act === 'toggle-player') {
          const nm = btn.dataset.val || '';
          const i = lockedPlayers.findIndex((x) => normName(x) === normName(nm));
          if (i >= 0) lockedPlayers.splice(i, 1);
          else if (lockedPlayers.length < 8) lockedPlayers.push(nm);
          renderLauncher();
        } else if (act === 'toggle-guest') {
          guestInputOpen = !guestInputOpen;
          guestDraft = '';
          renderLauncher();
        } else if (act === 'add-guest') {
          const cleanG = (guestInp?.value ?? guestDraft).trim();
          if (cleanG) {
            if (!customAddedGuests.some((x) => normName(x) === normName(cleanG))) customAddedGuests.push(cleanG);
            if (!lockedPlayers.some((x) => normName(x) === normName(cleanG)) && lockedPlayers.length < 8) lockedPlayers.push(cleanG);
            guestDraft = '';
            guestInputOpen = false;
            try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
            renderLauncher();
          }
        } else if (act === 'toggle-ext') {
          includeExternal = !includeExternal;
          renderLauncher();
        }
      };
    }
  };

  renderLauncher();
}

function buildTournamentEvolutionSvgHtml(tState) {
  if (!tState || !Array.isArray(tState.standings) || tState.standings.length === 0 || tState.compPlays < 2) return '';
  const R = tState.roundLog.length;
  const W = 320, H = 82, padL = 14, padR = 14, padT = 12, padB = 20;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const series = tState.standings.slice(0, 6).map((s, idx) => ({
    s,
    isChamp: idx === 0 && !tState.isTie,
    col: typeof getPlayerColorOnDark === 'function' ? getPlayerColorOnDark(s.name) : getPlayerColor(s.name),
    vals: s.cumTimeline,
  }));
  const maxV = Math.max(1, ...series.flatMap((x) => x.vals));
  const xAt = (step) => padL + (step / Math.max(1, R)) * plotW;
  const yAt = (v) => padT + (1 - v / (maxV * 1.10)) * plotH;

  const drawOrder = [...series].reverse();
  return `
    <div class="trn-evo-wrap space-y-1.5">
      <div class="flex items-center justify-between gap-2 px-0.5">
        <span class="font-mono-num text-[9.5px] font-extrabold uppercase tracking-wider text-white/60">Evolución ronda a ronda</span>
        <span class="font-mono-num text-[9.5px] font-bold" style="color:rgba(252,211,77,0.84);">${esc((TOURNAMENT_SCORING_META[tState.config.scoring] || {}).short || 'Copa')}</span>
      </div>
      <svg class="w-full block" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
        <line x1="${padL}" y1="${(padT + plotH).toFixed(1)}" x2="${W - padR}" y2="${(padT + plotH).toFixed(1)}" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
        <line x1="${padL}" y1="${(padT + plotH / 2).toFixed(1)}" x2="${W - padR}" y2="${(padT + plotH / 2).toFixed(1)}" stroke="rgba(255,255,255,0.06)" stroke-width="1" stroke-dasharray="3 4"/>
        ${drawOrder.map((sr) => {
          const pts = sr.vals.map((v, step) => `${xAt(step).toFixed(1)},${yAt(v).toFixed(1)}`);
          const lastX = xAt(sr.vals.length - 1).toFixed(1);
          const lastY = yAt(sr.vals[sr.vals.length - 1]).toFixed(1);
          return `
            ${sr.isChamp ? `<polyline points="${pts.join(' ')}" fill="none" stroke="${sr.col}" stroke-opacity="0.26" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round"/>` : ''}
            <polyline points="${pts.join(' ')}" fill="none" stroke="${sr.col}" stroke-opacity="${sr.isChamp ? '1' : '0.72'}" stroke-width="${sr.isChamp ? '2.4' : '1.6'}" stroke-linejoin="round" stroke-linecap="round"/>
            <circle cx="${lastX}" cy="${lastY}" r="${sr.isChamp ? '3.4' : '2.3'}" fill="${sr.col}" stroke="#0E1815" stroke-width="1"/>
          `;
        }).join('')}
        ${Array.from({ length: R }, (_, idx) => {
          if (R > 6 && idx > 0 && idx < R - 1 && idx % 2 === 1) return '';
          return `<text x="${xAt(idx + 1).toFixed(1)}" y="${H - 4}" text-anchor="${idx === R - 1 ? 'end' : 'middle'}" fill="rgba(255,255,255,0.48)" font-size="8.5" font-weight="700" font-family="IBM Plex Mono, monospace">R${idx + 1}</text>`;
        }).join('')}
      </svg>
    </div>
  `;
}

function openTournamentLiveModal() {
  if (!activeVelada || typeof computeTournamentState !== 'function') return;
  if (typeof ensureTournamentUiStyles === 'function') ensureTournamentUiStyles();
  const tState = computeTournamentState(activeVelada.id);
  if (!tState) return;
  const cfg = tState.config;
  const modeMeta = TOURNAMENT_MODE_META[cfg.mode] || TOURNAMENT_MODE_META.cup;
  const scoreMeta = TOURNAMENT_SCORING_META[cfg.scoring] || TOURNAMENT_SCORING_META.copa;

  const lineupHtml = cfg.mode === 'grand_prix' && cfg.lineup.length > 0 ? `
    <div class="space-y-1.5">
      <div class="px-0.5 text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Cartelera Grand Prix</div>
      ${cfg.lineup.map((gid, idx) => {
        const g = getGameById(gid);
        const played = tState.roundLog[idx] || null;
        const isCurrent = !played && idx === tState.roundLog.length;
        return `
          <div class="trn-lineup-slot ${played ? 'is-done' : (isCurrent ? 'is-current' : '')}">
            <span class="font-mono-num w-6 text-[10.5px] font-extrabold ${played ? 'text-emeraldBrand dark:text-emerald-300' : (isCurrent ? 'text-amber-700 dark:text-amber-300' : 'text-inkMuted dark:text-white/45')}">R${idx + 1}</span>
            <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${g.color};"></span>
            <div class="min-w-0 flex-1">
              <div class="text-xs font-extrabold text-ink dark:text-white truncate">${esc(g.name)}</div>
              ${played ? `<div class="text-[10px] font-semibold text-inkMuted dark:text-white/55 truncate">★ ${esc(played.winnerLabel)}</div>` : ''}
            </div>
            ${played
              ? `<span class="font-mono-num text-[10px] font-extrabold text-emeraldBrand dark:text-emerald-300 shrink-0">✓</span>`
              : `<button type="button" data-tl="load-game" data-game-id="${esc(gid)}" class="btn-tap px-2.5 py-1 rounded-lg ${isCurrent ? 'bg-amber-500 text-[#142620]' : 'bg-black/[0.06] dark:bg-white/10 text-ink dark:text-white'} text-[10px] font-extrabold shrink-0">${isCurrent ? 'Jugar →' : 'Cargar'}</button>`}
          </div>
        `;
      }).join('')}
    </div>
  ` : '';

  const standingsHtml = tState.standings.length > 0 ? `
    <div class="space-y-1.5">
      <div class="flex items-center justify-between px-0.5">
        <span class="text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Clasificación en vivo</span>
        <span class="font-mono-num text-[10px] font-bold text-inkMuted dark:text-white/50">${esc(scoreMeta.label)}</span>
      </div>
      ${tState.standings.map((s, idx) => {
        const pCol = getPlayerColor(s.name);
        const deltaHtml = s.rankDelta > 0
          ? `<span class="trn-delta-up font-mono-num">▲${s.rankDelta}</span>`
          : (s.rankDelta < 0 ? `<span class="trn-delta-dn font-mono-num">▼${Math.abs(s.rankDelta)}</span>` : '');
        return `
          <div class="recap-player-card-v16 ${idx === 0 && tState.compPlays > 0 ? 'is-winner' : ''}" style="--row-col:${pCol};">
            <div class="flex items-center justify-between gap-2.5">
              <div class="flex items-center gap-2.5 min-w-0 flex-1">
                <span class="sess-rank-num font-mono-num ${idx === 0 && tState.compPlays > 0 ? 'is-top' : ''}">${idx === 0 && tState.compPlays > 0 ? '★' : `#${s.rank}`}</span>
                ${renderPlayerAvatarHtml(s.name, 'w-8 h-8 text-[10px] shrink-0')}
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-1.5">
                    <span class="font-display text-sm font-extrabold text-ink dark:text-white truncate">${esc(s.name)}</span>
                    ${deltaHtml}
                  </div>
                  <div class="font-mono-num text-[10px] font-semibold text-inkMuted dark:text-white/55">${s.wins}V/${s.plays}P · ${s.winRate}%</div>
                </div>
              </div>
              <span class="sess-copa-chip font-mono-num ${idx === 0 && tState.compPlays > 0 ? 'is-top' : ''}">
                ${esc(s.ptsFormatted)}<span class="text-[9px] opacity-75 ml-0.5">${cfg.scoring === 'wins' ? 'V' : 'pts'}</span>
              </span>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  ` : `<div class="p-4 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-dashed border-black/10 dark:border-white/12 text-center text-xs text-inkMuted dark:text-white/60">Guarda la primera partida para abrir el marcador del torneo.</div>`;

  const bodyHtml = `
    <div class="space-y-3.5">
      <div class="trn-live-card">
        <div class="flex items-center justify-between gap-2">
          <span class="trn-mode-pill font-mono-num">${esc(modeMeta.label)} · ${esc(tState.progressLabel)}</span>
          <span class="font-mono-num text-[10px] font-bold text-white/70">${tState.totalPlays}p · ${esc(tState.durLabel)}</span>
        </div>
        <div class="font-display text-lg font-extrabold text-white mt-1.5 truncate">${esc(cfg.name)}</div>
        ${cfg.mode === 'series' && tState.standings.length >= 2 ? `
          <div class="trn-h2h-stage">
            <div class="trn-h2h-side">
              ${renderPlayerAvatarHtml(tState.standings[0].name, 'w-9 h-9 text-[10px] ring-2 ring-amber-300/60')}
              <span class="text-xs font-extrabold text-white truncate" style="max-width:96px;">${esc(tState.standings[0].name)}</span>
            </div>
            <div class="text-center">
              <div class="font-mono-num font-extrabold text-amber-300 tabular-nums leading-none" style="font-size:24px;">${tState.standings[0].wins} — ${tState.standings[1].wins}</div>
              <div class="font-mono-num text-[9.5px] font-bold text-white/65 mt-1 uppercase">a ${cfg.targetWins} victorias</div>
            </div>
            <div class="trn-h2h-side">
              ${renderPlayerAvatarHtml(tState.standings[1].name, 'w-9 h-9 text-[10px] ring-1 ring-white/25')}
              <span class="text-xs font-extrabold text-white/90 truncate" style="max-width:96px;">${esc(tState.standings[1].name)}</span>
            </div>
          </div>
        ` : ''}
      </div>

      ${standingsHtml}
      ${lineupHtml}
      ${buildTournamentEvolutionSvgHtml(tState)}
    </div>
  `;

  openModal({
    title: 'Tabla en Directo',
    subtitle: `${cfg.name} · ${tState.progressLabel}`,
    bodyHtml,
    actions: [
      {
        label: 'Editar',
        keepOpen: true,
        onClick: () => {
          pushCurrentModalToStack(() => openTournamentLiveModal());
          openVeladaEditorModal(activeVelada.id);
        },
      },
      {
        label: 'Finalizar y Podio',
        className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-amber-400 text-[#142620]',
        onClick: () => finishActiveVelada(),
      },
      { label: 'Cerrar' },
    ],
  });

  const bEl = document.getElementById('modal-body');
  if (bEl) {
    bEl.onclick = (e) => {
      const btn = e.target.closest('[data-tl="load-game"]');
      if (!btn) return;
      const gid = btn.dataset.gameId;
      if (gid && typeof selectDraftGame === 'function') {
        closeModal();
        selectDraftGame(gid, { cancelEdit: true });
        if (activeVelada && Array.isArray(activeVelada.players) && activeVelada.players.length > 0) {
          draft.players = activeVelada.players.map((n) => ({ name: n, score: '', winner: false, tag: '' }));
          saveDraftLocal();
        }
        switchTab('log', { resetScroll: true });
        showToast(`Cargado: ${getGameById(gid).name}`, 'success');
      }
    };
  }
}

function renderTournamentArenaBgSvg() {
  return `
    <div class="trn-arena-bg" aria-hidden="true">
      <svg class="w-full h-full" viewBox="0 0 360 280" preserveAspectRatio="xMidYMin slice" fill="none">
        <g opacity="0.11" stroke="#FDE047" stroke-width="1">
          <line x1="180" y1="68" x2="26" y2="10"/>
          <line x1="180" y1="68" x2="88" y2="0"/>
          <line x1="180" y1="68" x2="272" y2="0"/>
          <line x1="180" y1="68" x2="334" y2="10"/>
          <line x1="180" y1="68" x2="10" y2="92"/>
          <line x1="180" y1="68" x2="350" y2="92"/>
        </g>
        <g opacity="0.13" transform="translate(180 78)">
          <circle cx="0" cy="0" r="58" stroke="#FDE047" stroke-width="1" stroke-dasharray="3 5"/>
          <path d="M-24 -26 H24 V-6 C24 10 13 22 0 25 C-13 22 -24 10 -24 -6 Z" fill="#FBBF24" fill-opacity="0.28" stroke="#FEF08A" stroke-width="1.4"/>
          <path d="M-24 -20 H-36 C-36 -4 -29 5 -18 8 M24 -20 H36 C36 -4 29 5 18 8" stroke="#FEF08A" stroke-width="1.4" stroke-linecap="round"/>
          <path d="M0 25 V40 M-18 42 H18" stroke="#FEF08A" stroke-width="2" stroke-linecap="round"/>
          <path d="M-44 26 C-56 8 -54 -16 -38 -32" stroke="#34D399" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M44 26 C56 8 54 -16 38 -32" stroke="#34D399" stroke-width="1.5" stroke-linecap="round"/>
        </g>
      </svg>
    </div>
  `;
}

function getTournamentAwardIconSvg(awardId) {
  if (awardId === 'unbeaten') {
    return `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 18h18v2H3v-2Zm0-2L5 7l4.8 4.2L12 5l2.2 6.2L19 7l2 9H3Z"/></svg>`;
  }
  if (awardId === 'comeback') {
    return `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2 4.5 13.2h6.3L9.8 22l9.7-11.8h-6.4L13 2Z"/></svg>`;
  }
  if (awardId === 'tight') {
    return `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.2 22c-4.5 0-7.7-3.2-7.7-7.6 0-2.7 1.2-5.1 3-7 .3-.3.8-.1.8.3 0 1 .4 1.9 1.1 2.5.4-3 2.1-5.8 4.8-8.3.3-.3.9-.1.9.4 0 2.1 1 3.9 2.3 5.5 1.4 1.8 2.4 3.9 2.4 6.6 0 4.4-3.2 7.6-7.6 7.6Z"/></svg>`;
  }
  return `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`;
}

function openTournamentPodiumModal(veladaId, { isFreshFinish = false } = {}) {
  if (!veladaId || typeof computeTournamentState !== 'function') return;
  if (typeof ensureTournamentUiStyles === 'function') ensureTournamentUiStyles();
  const tState = computeTournamentState(veladaId);
  if (!tState || tState.totalPlays === 0) {
    showToast('Este torneo no tiene partidas todavía', 'neutral');
    return;
  }

  const cfg = tState.config;
  const modeMeta = TOURNAMENT_MODE_META[cfg.mode] || TOURNAMENT_MODE_META.cup;
  const scoreMeta = TOURNAMENT_SCORING_META[cfg.scoring] || TOURNAMENT_SCORING_META.copa;
  const st = tState.standings;
  const isWinsScoring = cfg.scoring === 'wins';
  const crownSvg = `<svg class="w-4 h-4 text-amber-300" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 18h18v2H3v-2Zm0-2L5 7l4.8 4.2L12 5l2.2 6.2L19 7l2 9H3Z"/></svg>`;
  const trophyMiniSvg = `<svg class="w-3 h-3 text-amber-300 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>`;

  const champBannerTxt = tState.champion && !tState.isTie
    ? `Campeón · ${tState.champion.name}`
    : (tState.isTie ? 'Empate en la cumbre' : (tState.coopPlays > 0 ? 'Resultado del equipo' : modeMeta.label));

  let totalScoreSumA = 0, totalScoreSumB = 0, scoredRoundsCount = 0;
  if (st.length === 2) {
    tState.matches.forEach((m) => {
      if (getMatchScoringType(m) !== 'points') return;
      const pA = (m.players || []).find((p) => normName(p.name) === st[0].key);
      const pB = (m.players || []).find((p) => normName(p.name) === st[1].key);
      if (pA && pB && pA.score !== null && pA.score !== '' && !isNaN(pA.score) && pB.score !== null && pB.score !== '' && !isNaN(pB.score)) {
        totalScoreSumA += Number(pA.score);
        totalScoreSumB += Number(pB.score);
        scoredRoundsCount += 1;
      }
    });
  }

  let stageHtml = '';
  let railStatsHtml = '';

  if (st.length >= 3 && tState.compPlays > 0) {
    const p1 = st[0], p2 = st[1], p3 = st[2];
    const renderPed = (pl, pos) => {
      const mainVal = isWinsScoring ? `${pl.wins}` : pl.ptsFormatted;
      const mainUnit = isWinsScoring ? (pl.wins === 1 ? 'vic.' : 'vics.') : 'pts';
      const subLine = isWinsScoring ? `${pl.winRate}% éxito` : `${pl.wins}V/${pl.plays}P`;
      return `
        <div class="trn-pedestal-col">
          ${pos === 1 ? `<div class="mb-1">${crownSvg}</div>` : `<div class="h-5"></div>`}
          <span class="trn-ped-av-wrap ${pos === 1 ? 'is-champ' : ''}">
            ${renderPlayerAvatarHtml(pl.name, pos === 1 ? 'w-12 h-12 text-xs ring-2 ring-amber-300 shadow-md relative z-10' : 'w-9 h-9 text-[10px] ring-1 ring-white/30 relative z-10')}
          </span>
          <div class="trn-pedestal-box is-p${pos}">
            <span class="trn-ped-wm" aria-hidden="true">${pos}</span>
            <div class="font-mono-num text-[9.5px] font-extrabold ${pos === 1 ? 'text-amber-300' : 'text-white/65'} relative z-10">#${pos}</div>
            <div class="font-display text-xs font-extrabold text-white truncate max-w-full px-1 mt-0.5 relative z-10">${esc(pl.name)}</div>
            <div class="font-mono-num text-sm font-extrabold ${pos === 1 ? 'text-amber-200' : 'text-white/90'} tabular-nums leading-tight mt-0.5 relative z-10">${esc(mainVal)}<span class="text-[8.5px] opacity-75 ml-0.5">${mainUnit}</span></div>
            <div class="font-mono-num text-[9px] text-white/60 relative z-10 mt-0.5">${subLine}</div>
          </div>
        </div>
      `;
    };
    stageHtml = `
      <div class="trn-podium-stage">
        ${renderPed(p2, 2)}
        ${renderPed(p1, 1)}
        ${renderPed(p3, 3)}
      </div>
    `;
    const gap12 = Math.max(0, Number(p1.pts) - Number(p2.pts));
    const gapTxt = isWinsScoring ? `+${Math.round(gap12)}V` : `+${formatTournamentPoints(gap12, cfg.scoring)}`;
    railStatsHtml = `
      <div class="trn-arena-rail">
        <div class="trn-arena-stat">
          <div class="trn-arena-lbl font-mono-num">Ventaja #1</div>
          <div class="trn-arena-val text-amber-300 font-mono-num">${gap12 === 0 ? 'Empate' : gapTxt}</div>
          <div class="trn-arena-sub font-mono-num">sobre ${esc(p2.name)}</div>
        </div>
        <div class="trn-arena-stat">
          <div class="trn-arena-lbl font-mono-num">Rondas</div>
          <div class="trn-arena-val font-mono-num">${tState.totalPlays}</div>
          <div class="trn-arena-sub font-mono-num">${tState.uniqueGamesCount} ${tState.uniqueGamesCount === 1 ? 'juego' : 'juegos'}</div>
        </div>
        <div class="trn-arena-stat">
          <div class="trn-arena-lbl font-mono-num">En mesa</div>
          <div class="trn-arena-val text-emerald-300 font-mono-num">${esc(tState.durLabel)}</div>
          <div class="trn-arena-sub font-mono-num">${st.length} jugadores</div>
        </div>
      </div>
    `;
  } else if (st.length === 2 && tState.compPlays > 0) {
    const a = st[0], b = st[1];
    const colA = getPlayerColorOnDark(a.name);
    const colB = getPlayerColorOnDark(b.name);
    const totalW = Math.max(1, a.wins + b.wins);
    const pctA = Math.round((a.wins / totalW) * 100);
    const pctB = 100 - pctA;

    const subA = isWinsScoring ? `${a.winRate}% éxito` : `${a.ptsFormatted} pts`;
    const subB = isWinsScoring ? `${b.winRate}% éxito` : `${b.ptsFormatted} pts`;

    const pipsHtml = cfg.mode === 'series' && cfg.targetWins > 0 ? (() => {
      const totalSlots = cfg.targetWins * 2 - 1;
      return `
        <div class="trn-series-pips" aria-label="Progreso de la serie">
          ${Array.from({ length: totalSlots }, (_, idx) => {
            const rd = tState.roundLog[idx];
            if (!rd) return `<span class="trn-pip"></span>`;
            const wKey = rd.winners[0] ? normName(rd.winners[0]) : '';
            const pCol = wKey === a.key ? colA : (wKey === b.key ? colB : '#FBBF24');
            return `<span class="trn-pip is-filled" style="background:${pCol}; --pip-col:${pCol};"></span>`;
          }).join('')}
        </div>
      `;
    })() : '';

    stageHtml = `
      <div class="trn-final-stage" style="--col-a:${colA}; --col-b:${colB};">
        <div class="trn-h2h-stage">
          <div class="trn-h2h-side">
            ${!tState.isTie ? `<div class="mb-0.5">${crownSvg}</div>` : '<div class="h-4"></div>'}
            <span class="trn-ped-av-wrap ${!tState.isTie ? 'is-champ' : ''}" style="margin-bottom:2px;">
              ${renderPlayerAvatarHtml(a.name, 'w-14 h-14 text-sm ring-2 ring-amber-300 relative z-10 shadow-md')}
            </span>
            <div class="font-display text-sm font-extrabold text-white truncate" style="max-width:104px;">${esc(a.name)}</div>
            <div class="font-mono-num text-[10.5px] font-bold" style="color:${colA};">${esc(subA)}</div>
          </div>

          <div class="trn-score-plaque">
            <div class="font-mono-num text-[9px] font-extrabold uppercase tracking-wider" style="color:rgba(253,230,138,0.82);">${tState.isTie ? 'EMPATE' : (cfg.mode === 'series' ? `SERIE BO${cfg.targetWins === 3 ? 5 : 3}` : 'FINAL')}</div>
            <div class="trn-score-big font-display tabular-nums">
              <span style="color:${colA};">${a.wins}</span>
              <span class="text-white/35 text-base">–</span>
              <span style="color:${colB};">${b.wins}</span>
            </div>
            <div class="font-mono-num text-[9px] text-white/55 mt-1">${tState.compPlays} ${tState.compPlays === 1 ? 'ronda' : 'rondas'}</div>
          </div>

          <div class="trn-h2h-side">
            ${tState.isTie ? `<div class="mb-0.5">${crownSvg}</div>` : '<div class="h-4"></div>'}
            <span class="trn-ped-av-wrap" style="margin-bottom:2px;">
              ${renderPlayerAvatarHtml(b.name, 'w-12 h-12 text-xs ring-1 ring-white/30 relative z-10')}
            </span>
            <div class="font-display text-sm font-bold text-white/85 truncate" style="max-width:104px;">${esc(b.name)}</div>
            <div class="font-mono-num text-[10.5px] font-semibold text-white/65">${esc(subB)}</div>
          </div>
        </div>

        ${pipsHtml}

        <div class="trn-dom-bar" aria-hidden="true">
          ${pctA > 0 ? `<span class="trn-dom-seg" style="width:${pctA}%; background:${colA};"></span>` : ''}
          ${pctB > 0 ? `<span class="trn-dom-seg" style="width:${pctB}%; background:${colB};"></span>` : ''}
        </div>
      </div>
    `;

    railStatsHtml = `
      <div class="trn-arena-rail">
        <div class="trn-arena-stat">
          <div class="trn-arena-lbl font-mono-num">${scoredRoundsCount > 0 ? 'Puntos totales' : 'Dominio'}</div>
          <div class="trn-arena-val text-amber-300 font-mono-num">${scoredRoundsCount > 0 ? `${totalScoreSumA}–${totalScoreSumB}` : `${pctA}%`}</div>
          <div class="trn-arena-sub font-mono-num">${scoredRoundsCount > 0 ? `en ${scoredRoundsCount}p` : esc(a.name)}</div>
        </div>
        <div class="trn-arena-stat">
          <div class="trn-arena-lbl font-mono-num">Rondas</div>
          <div class="trn-arena-val font-mono-num">${tState.totalPlays}</div>
          <div class="trn-arena-sub font-mono-num">${tState.uniqueGamesCount === 1 ? esc(getCompactGameNameById(tState.matches[0]?.gameId)) : `${tState.uniqueGamesCount} juegos`}</div>
        </div>
        <div class="trn-arena-stat">
          <div class="trn-arena-lbl font-mono-num">En mesa</div>
          <div class="trn-arena-val text-emerald-300 font-mono-num">${esc(tState.durLabel)}</div>
          <div class="trn-arena-sub font-mono-num">${esc(tState.dateSpan)}</div>
        </div>
      </div>
    `;
  } else if (tState.coopPlays > 0) {
    stageHtml = `
      <div class="mt-3 p-3.5 rounded-2xl text-center" style="background:rgba(255,255,255,0.08); border:1px solid rgba(52,211,153,0.34);">
        <div class="font-display text-lg font-extrabold text-emerald-300">${tState.coopWins} de ${tState.coopPlays} misiones superadas</div>
      </div>
    `;
  }

  const extraRanksHtml = st.length > 3 ? `
    <div class="space-y-1.5">
      <div class="px-0.5 text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Resto de la clasificación</div>
      ${st.slice(3).map((pl) => `
        <div class="recap-player-card-v16" style="--row-col:${getPlayerColor(pl.name)};">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span class="sess-rank-num font-mono-num">#${pl.rank}</span>
              ${renderPlayerAvatarHtml(pl.name, 'w-7 h-7 text-[9.5px] shrink-0')}
              <span class="font-display text-xs font-extrabold text-ink dark:text-white truncate">${esc(pl.name)}</span>
            </div>
            <span class="font-mono-num text-xs font-extrabold text-ink dark:text-white">${isWinsScoring ? `${pl.wins}V` : `${esc(pl.ptsFormatted)} pts <span class="text-[10px] opacity-60">(${pl.wins}V)</span>`}</span>
          </div>
        </div>
      `).join('')}
    </div>
  ` : '';

  const evoHtml = tState.compPlays >= 3 ? buildTournamentEvolutionSvgHtml(tState) : '';

  const awardToneColors = { gold: '#F59E0B', violet: '#8B5CF6', ruby: '#E11D48', emerald: '#10B981' };
  const awardsHtml = tState.awards.length > 0 ? `
    <div class="space-y-1.5">
      <div class="px-0.5 text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Premios de la noche</div>
      ${tState.awards.map((aw) => `
        <div class="trn-award-card" style="--aw-col:${awardToneColors[aw.tone] || '#F59E0B'};">
          <span class="trn-award-ico is-${aw.tone}">
            ${getTournamentAwardIconSvg(aw.id)}
          </span>
          <div class="min-w-0 flex-1">
            <div class="font-display text-xs font-extrabold text-ink dark:text-white leading-tight">${esc(aw.title)} · <span class="text-emeraldBrand dark:text-emerald-300">${esc(aw.holder)}</span></div>
            <div class="text-[10.5px] font-medium text-inkMuted dark:text-white/60 leading-snug mt-0.5">${esc(aw.detail)}</div>
          </div>
        </div>
      `).join('')}
    </div>
  ` : '';

  const roundsHtml = `
    <div class="space-y-1.5">
      <div class="px-0.5 text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Crónica de rondas (${tState.roundLog.length})</div>
      ${tState.roundLog.map((rd) => {
        const mPls = Array.isArray(rd.match.players) ? rd.match.players : [];
        const scoredPls = !rd.isCoop && getMatchScoringType(rd.match) === 'points'
          ? mPls.filter((p) => p.score !== null && p.score !== undefined && p.score !== '' && !isNaN(p.score))
          : [];
        const scoreLine = scoredPls.length === 2
          ? `${scoredPls[0].score}–${scoredPls[1].score}`
          : (rd.topScore !== null && rd.topScore !== undefined && rd.topScore !== '' ? `${rd.topScore}p` : '');
        const winFirst = rd.winners[0] || '';
        const winCol = winFirst ? getPlayerColor(winFirst) : rd.game.color;
        return `
          <button type="button" data-tp-match="${esc(rd.match.id)}"
            class="btn-tap w-full text-left trn-round-card">
            <span class="trn-round-badge font-mono-num" style="background:${rd.game.color}1C; color:${rd.game.color};">R${rd.roundNum}</span>
            <div class="min-w-0 flex-1">
              <div class="text-xs font-extrabold text-ink dark:text-white truncate">${esc(rd.game.name)}</div>
              <div class="flex items-center gap-1.5 text-[10.5px] font-semibold text-inkMuted dark:text-white/60 mt-0.5 truncate">
                ${!rd.isCoop && winFirst ? `<span class="w-2 h-2 rounded-full shrink-0" style="background:${winCol};"></span>` : ''}
                <span class="truncate">${rd.isCoop ? (rd.coopWon ? '✓ Superado' : '✕ Derrota') : esc(rd.winnerLabel)}</span>
              </div>
            </div>
            ${scoreLine ? `<span class="font-mono-num text-xs font-extrabold text-ink dark:text-white px-2 py-0.5 rounded-lg bg-black/[0.045] dark:bg-white/[0.07] shrink-0">${esc(scoreLine)}</span>` : ''}
          </button>
        `;
      }).join('')}
    </div>
  `;

  const bodyHtml = `
    <div class="space-y-3.5">
      <div class="trn-ceremony-hero cover-sheen">
        <div class="ghs-hero-rail" style="background:linear-gradient(90deg,#F59E0B,#FEF08A,#10B981);"></div>
        ${renderTournamentArenaBgSvg()}
        <div class="relative z-10">
          <div class="flex items-center justify-between gap-2">
            <span class="trn-mode-pill font-mono-num">${esc(modeMeta.label)} · ${esc(scoreMeta.short)}</span>
            <span class="font-mono-num text-[10px] font-bold text-white/65">${esc(tState.dateSpan)}</span>
          </div>
          <div class="text-center mt-2.5 space-y-1.5">
            <div class="trn-champ-banner font-mono-num">
              ${trophyMiniSvg}
              <span>${esc(champBannerTxt)}</span>
            </div>
            <div class="font-display text-xl font-extrabold text-white leading-tight">${esc(cfg.name)}</div>
          </div>
          ${stageHtml}
          ${railStatsHtml}
        </div>
      </div>

      ${extraRanksHtml}
      ${evoHtml}
      ${awardsHtml}
      ${roundsHtml}
    </div>
  `;

  openModal({
    title: isFreshFinish ? '¡Torneo finalizado!' : 'Podio del Torneo',
    subtitle: `${cfg.name} · ${tState.totalPlays} ${tState.totalPlays === 1 ? 'ronda' : 'rondas'}`,
    bodyHtml,
    actions: [
      {
        label: 'PNG Podio',
        className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/15 text-ink dark:text-white',
        keepOpen: true,
        onClick: () => {
          pushCurrentModalToStack(() => openTournamentPodiumModal(veladaId, { isFreshFinish: false }));
          ensureShareAndRun('openShareTournamentPngModal', veladaId);
        },
      },
      {
        label: 'Listo',
        className: 'btn-tap px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-pine dark:bg-emeraldBrand text-white',
      },
    ],
  });

  if (isFreshFinish) {
    try { if (navigator.vibrate) navigator.vibrate([16, 60, 26]); } catch (err) {}
    if (typeof launchCelebrationSparkles === 'function') setTimeout(() => launchCelebrationSparkles(), 150);
  }

  const bEl = document.getElementById('modal-body');
  if (bEl) {
    bEl.onclick = (e) => {
      const mBtn = e.target.closest('[data-tp-match]');
      if (!mBtn) return;
      const mid = mBtn.dataset.tpMatch;
      if (mid && typeof openMatchRecapModalById === 'function') {
        pushCurrentModalToStack(() => openTournamentPodiumModal(veladaId, { isFreshFinish: false }));
        openMatchRecapModalById(mid);
      }
    };
  }
}

function finishActiveVelada() {
  if (!activeVelada) return;
  const finished = activeVelada;
  const count = matchHistory.filter((m) => m.meta?.veladaId === finished.id).length;
  activeVelada = null;
  saveActiveVeladaLocal();
  renderActiveTab();
  if (count > 0) {
    setTimeout(() => openTournamentPodiumModal(finished.id, { isFreshFinish: true }), 100);
  } else {
    showToast(`Torneo "${finished.name}" cerrado sin partidas`, 'neutral');
  }
}

function openVeladaEditorModal(existingVeladaId = null) {
  if (typeof ensureTournamentUiStyles === 'function') ensureTournamentUiStyles();
  const isEdit = Boolean(existingVeladaId);
  const isEditingActive = Boolean(isEdit && activeVelada && activeVelada.id === existingVeladaId);

  const initialMatches = isEdit
    ? matchHistory.filter((m) => m.meta?.veladaId === existingVeladaId)
    : [];
  const existingCfg = isEditingActive
    ? activeVelada
    : (initialMatches.find((m) => m.meta?.veladaConfig)?.meta?.veladaConfig || null);

  let veladaName = isEdit
    ? (isEditingActive ? activeVelada.name : (initialMatches[0]?.meta?.veladaName || 'Torneo'))
    : '';
  let scoring = (existingCfg?.scoring === 'f1' || existingCfg?.scoring === 'wins') ? existingCfg.scoring : 'copa';
  const selectedIds = new Set(initialMatches.map((m) => m.id));
  let searchFilter = '';

  const presets = ['Copa de la noche', 'Grand Prix', 'Con amigos', 'Fin de semana'];

  // Días recientes con 2+ partidas sin torneo (para agrupar un día en 1 toque)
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
      const otherVelada = m.meta?.veladaId && m.meta.veladaId !== existingVeladaId ? (m.meta.veladaName || 'Otro torneo') : '';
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
              <div class="text-xs font-extrabold text-ink dark:text-white truncate">${esc(getCompactGameNameById(m.gameId, m.gameName))}</div>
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
    const liveLauncherBannerHtml = (!isEdit && !activeVelada) ? `
      <button type="button" data-ve="launch-live"
        class="btn-tap trn-live-card w-full text-left flex items-center justify-between gap-2.5">
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-1.5">
            <span class="trn-mode-pill font-mono-num">En vivo</span>
            <span class="font-display text-xs font-extrabold text-white truncate">Iniciar Torneo en directo</span>
          </div>
          <div class="text-[10.5px] mt-0.5 truncate" style="color:rgba(255,255,255,0.72);">
            Copa Libre, Grand Prix (3–5 juegos) o Serie Bo3/Bo5
          </div>
        </div>
        <span class="px-2.5 py-1 rounded-lg bg-amber-400 text-[#142620] text-[10.5px] font-extrabold shrink-0">Abrir →</span>
      </button>
    ` : '';

    const bodyHtml = `
      <div class="space-y-3.5">
        ${liveLauncherBannerHtml}

        <div>
          <label for="ve-name-input" class="block text-xs font-bold text-ink dark:text-white mb-1.5">Nombre del torneo</label>
          <input id="ve-name-input" type="text" maxlength="44" value="${esc(veladaName)}" placeholder="Ej. Copa de Navidad, Grand Prix..."
            class="w-full h-10 input-pro rounded-xl px-3 text-xs sm:text-sm font-semibold text-ink dark:text-white outline-none" />
        </div>

        ${!isEdit ? `
          <div class="flex flex-wrap gap-1.5">
            ${presets.map((p) => `
              <button type="button" data-ve="preset" data-val="${esc(p)}"
                class="btn-tap px-2.5 py-1 rounded-xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/12 text-[11px] font-bold text-ink dark:text-white/80 hover:border-emeraldBrand">
                ${esc(p)}
              </button>
            `).join('')}
          </div>
        ` : ''}

        <div class="space-y-1.5">
          <div class="text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Sistema de puntuación</div>
          <div class="grid grid-cols-3 gap-1.5">
            ${[
              { id: 'copa', l: 'Puntos Copa', sub: 'Peso+margen' },
              { id: 'f1',   l: '3 / 2 / 1',   sub: 'Por puesto' },
              { id: 'wins', l: 'Victorias',   sub: '+1 por V' },
            ].map((s) => `
              <button type="button" data-ve="scoring" data-val="${s.id}"
                class="btn-tap py-1.5 px-1.5 rounded-xl text-center border ${scoring === s.id ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent' : 'bg-white dark:bg-surfaceDarkAlt text-inkMuted dark:text-white/75 border-black/[0.08] dark:border-white/10'}">
                <div class="text-[11px] font-extrabold leading-tight">${s.l}</div>
                <div class="text-[9px] opacity-70">${s.sub}</div>
              </button>
            `).join('')}
          </div>
        </div>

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

          <div id="velada-match-list" class="space-y-1.5 max-h-[220px] overflow-y-auto pr-0.5">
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
              delete m.meta.veladaConfig;
              changed.push(m);
            }
          });
          if (activeVelada && activeVelada.id === existingVeladaId) {
            activeVelada = null;
            saveActiveVeladaLocal();
          }
          syncUpdatedVeladaMatchesToSheets(changed);
          renderActiveTab();
          showToast('Torneo disuelto (las partidas se conservan)', 'neutral');
        },
      });
    } else {
      actions.push({ label: 'Cancelar' });
    }

    actions.push({
      label: isEdit ? 'Guardar torneo' : 'Crear torneo',
      className: 'btn-tap px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
      keepOpen: true,
      onClick: () => {
        const nameInp = document.getElementById('ve-name-input');
        const finalName = (nameInp?.value ?? veladaName).trim() || 'Copa de la noche';
        if (!isEditingActive && selectedIds.size === 0) {
          showToast('Selecciona al menos una partida o inicia un Torneo en vivo', 'neutral');
          return;
        }
        const targetId = isEdit ? existingVeladaId : ('vel_' + Date.now().toString(36));
        const finalCfg = {
          mode: existingCfg?.mode || 'cup',
          scoring,
          ...(Array.isArray(existingCfg?.lineup) && existingCfg.lineup.length > 0 ? { lineup: existingCfg.lineup } : {}),
          ...(existingCfg?.targetWins ? { targetWins: existingCfg.targetWins } : {}),
        };
        const changed = [];

        matchHistory.forEach((m) => {
          const wasInThis = m.meta?.veladaId === targetId;
          const shouldBeIn = selectedIds.has(m.id);
          if (shouldBeIn) {
            if (!m.meta || typeof m.meta !== 'object') m.meta = {};
            m.meta.veladaId = targetId;
            m.meta.veladaName = finalName;
            m.meta.veladaConfig = finalCfg;
            changed.push(m);
          } else if (wasInThis) {
            delete m.meta.veladaId;
            delete m.meta.veladaName;
            delete m.meta.veladaConfig;
            changed.push(m);
          }
        });

        if (isEditingActive) {
          activeVelada.name = finalName;
          activeVelada.scoring = scoring;
          saveActiveVeladaLocal();
        }

        syncUpdatedVeladaMatchesToSheets(changed);
        closeModal();
        renderActiveTab();
        if (!isEdit && selectedIds.size >= 1 && typeof openTournamentPodiumModal === 'function') {
          openTournamentPodiumModal(targetId, { isFreshFinish: true });
        } else {
          showToast(`Torneo "${finalName}" actualizado`, 'success');
        }
      },
    });

    openModal({
      title: isEdit ? 'Editar Torneo' : 'Torneo · Historial',
      subtitle: isEdit ? 'Ajusta nombre, puntuación o partidas incluidas' : 'Inicia uno en vivo o agrupa partidas ya jugadas',
      bodyHtml,
      actions,
    });

    const bodyEl = document.getElementById('modal-body');
    const nameInp = document.getElementById('ve-name-input');
    const searchInp = document.getElementById('ve-search-input');

    if (nameInp) nameInp.addEventListener('input', (e) => { veladaName = e.target.value; });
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
      if (nameInp) veladaName = nameInp.value;
      if (act === 'launch-live') {
        openStartVeladaModal();
      } else if (act === 'preset') {
        veladaName = btn.dataset.val || '';
        if (nameInp) nameInp.value = veladaName;
      } else if (act === 'scoring') {
        scoring = btn.dataset.val || 'copa';
        renderModal();
      } else if (act === 'pick-day') {
        const iso = btn.dataset.iso || '';
        const list = dayBucketsMap.get(iso) || [];
        const allPicked = list.every((m) => selectedIds.has(m.id));
        list.forEach((m) => {
          if (allPicked) selectedIds.delete(m.id);
          else selectedIds.add(m.id);
        });
        if (!veladaName.trim()) {
          veladaName = `Copa · ${formatSessionDateLabel(iso, { shortWeekday: true })}`;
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

function normalizeTakeTimeLegacyExtraText(rawText, matchObj = null) {
  const rawStr = String(rawText || '').trim();
  const g = matchObj ? getGameById(matchObj.gameId) : null;
  if (g && g.id === 'unstable_unicorns' && rawStr) {
    const mLet = rawStr.match(/(\d+(?:[–-]\d+)*\s*letras)/i);
    if (mLet) return mLet[1];
    const mDeck = rawStr.match(/Fin de mazo\s*·\s*(\d+(?:[–-]\d+)*\s*unic\.?)/i);
    if (mDeck) return `Fin de mazo · ${mDeck[1]}`;
  }
  const isTT = Boolean(g && g.extraType === 'take_time') || /C\d+\s*·\s*R\d+/i.test(rawStr);
  if (!isTT) return rawStr;
  if (matchObj && matchObj.meta && matchObj.meta.chapter && typeof formatTakeTimeRangeLabel === 'function') {
    const meta = matchObj.meta;
    const won = meta.coopWon !== undefined ? Boolean(meta.coopWon) : (matchObj.players || []).some((p) => p.winner);
    const sm = typeof getTakeTimeSessionMetrics === 'function' ? getTakeTimeSessionMetrics(meta, won) : null;
    if (sm) {
      const rangeLbl = formatTakeTimeRangeLabel(sm.fromTT.chapter, sm.fromTT.clock, sm.toTT.chapter, sm.toTT.clock, { style: 'short' });
      const parts = [rangeLbl];
      if (sm.totalFails > 0) parts.push(`${sm.totalFails} ${sm.totalFails === 1 ? 'fallo' : 'fallos'}`);
      if (!won && sm.lossReason) parts.push(sm.lossReason);
      return parts.join(' · ');
    }
  }
  return String(rawText || '').trim()
    .replace(/C(\d+)\s*·\s*R(\d+)\s*(?:→|–|-)\s*C(\d+)\s*·\s*R(\d+)/gi, (_, fc, fr, tc, tr) =>
      typeof formatTakeTimeRangeLabel === 'function'
        ? formatTakeTimeRangeLabel(fc, fr, tc, tr, { style: 'short' })
        : `Cap. ${fc}.${fr}–${tc}.${tr}`
    )
    .replace(/C(\d+)\s*·\s*R(\d+)/gi, 'Cap. $1 (R$2)');
}

function formatHistoryExtraHtml(extraLabel, { stripCoopOutcome = false, compact = false, matchObj = null } = {}) {
  const raw = normalizeTakeTimeLegacyExtraText(extraLabel, matchObj);
  if (!raw) return '';
  let parts = raw.split(/\s*·\s*/).filter(Boolean);
  if (stripCoopOutcome) {
    parts = parts.filter((part) => !/^(superado|derrota)$/i.test(part.trim()));
  }
  if (parts.length === 0) return '';
  if (compact) {
    parts = parts.map((p) => p.replace(/\bEpidemias\b/gi, 'Epid.'));
  }
  return parts.map((part, idx) => {
    const sep = idx > 0 ? `<span class="hist-meta-sep" aria-hidden="true">·</span>` : '';
    const mWin = part.match(/^(Victoria|Objetivo)\s*:\s*(.+)$/i);
    if (mWin) {
      return `${sep}<span class="hist-extra-meta">${esc(mWin[1])}: <strong class="hist-extra-strong">${esc(mWin[2])}</strong></span>`;
    }
    return `${sep}<span class="hist-extra-strong whitespace-nowrap">${esc(part)}</span>`;
  }).join('');
}

function renderHistoryMatchCardHtml(m, globalRatings, { nestedInGroup = false, hideDate = false, showVeladaBadge = false } = {}) {
  const g = getGameById(m.gameId);
  const isExpanded = uiState.expandedMatchId === m.id;
  const matchScoringType = getMatchScoringType(m);
  const isCoop = matchScoringType === 'coop';
  const isWinnerOnly = matchScoringType === 'winner_only';
  const players = Array.isArray(m.players) ? m.players : [];
  const hasBreakdown = hasMatchBreakdown(m);
  const outerCls = nestedInGroup
    ? `hist-match-nested ${isExpanded ? 'is-expanded' : ''}`
    : `card-pro hist-match-card ${isExpanded ? 'is-expanded' : ''}`;

  const normalizedExtraLabel = normalizeTakeTimeLegacyExtraText(m.extraLabel, m);
  const rawExtraParts = String(normalizedExtraLabel || '')
    .split(/\s*·\s*/)
    .map((s) => s.trim())
    .filter((s) => s && (!isCoop || !/^(superado|derrota)$/i.test(s)));
  const needsCompactMeta = !hideDate && (rawExtraParts.length >= 2 || rawExtraParts.join(' · ').length > 20);
  const dispDateStr = !hideDate
    ? (needsCompactMeta
        ? formatDisplayDate(m.date, m.createdAtMs).replace(new RegExp(`\\s+${new Date().getFullYear()}$`), '').trim()
        : formatDisplayDate(m.date, m.createdAtMs))
    : '';
  const dateMeta = !hideDate
    ? `${dispDateStr}${m.duration ? ` · ${m.duration}m` : ''}`
    : (m.duration ? `${m.duration}m` : '');
  const extraHtml = formatHistoryExtraHtml(normalizedExtraLabel, { stripCoopOutcome: isCoop, compact: needsCompactMeta, matchObj: m });

  // Cuerpo de resultados: Acta deportiva limpia (filas hairline alineadas, cero pastillas flotantes)
  let resultsHtml = '';
  if (isCoop) {
    const won = Boolean(m.meta?.coopWon);
    resultsHtml = `
      <div class="hist-coop-row">
        <span class="hist-coop-pill ${won ? 'is-win' : 'is-loss'} inline-flex items-center gap-1">
          ${won
            ? (typeof LMOD_SVG_CHECK !== 'undefined' ? LMOD_SVG_CHECK : `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`)
            : (typeof LMOD_SVG_CROSS !== 'undefined' ? LMOD_SVG_CROSS : `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>`)}
          <span>${won ? 'Superado' : 'Derrota'}</span>
        </span>
        <div class="hist-coop-players">
          ${players.map((pl) => `
            <span class="hist-coop-member">
              <span class="w-2 h-2 rounded-full shrink-0" style="background:${getPlayerColor(pl.name)};"></span>
              <span>${esc(pl.name)}</span>
            </span>
          `).join('')}
        </div>
      </div>
    `;
  } else {
    resultsHtml = `
      <div class="hist-score-sheet">
        ${players.map((pl) => {
          const rInfo = globalRatings.byMatch[m.id]?.[normName(pl.name)] || null;
          const dCls = rInfo ? (rInfo.delta > 0 ? 'is-pos' : rInfo.delta < 0 ? 'is-neg' : 'is-flat') : '';
          const dTxt = rInfo ? (rInfo.hitCap && rInfo.delta === 0 ? '+0' : (rInfo.delta > 0 ? `+${rInfo.delta}` : `${rInfo.delta}`)) : '';
          const dTitle = rInfo ? `Rating: ${formatRatingNote(rInfo.before)} → ${formatRatingNote(rInfo.after)} (${formatRatingDelta(rInfo.delta, rInfo.hitCap)} pts)` : '';
          const hasScore = pl.score !== null && pl.score !== undefined && !isNaN(pl.score);
          return `
            <div class="hist-score-row ${pl.winner ? 'is-winner' : ''}">
              <div class="flex items-center gap-2 min-w-0 flex-1">
                <span class="hist-rank-slot">
                  ${pl.winner
                    ? `<span class="star-glyph text-[12px] text-amber-500 leading-none" aria-label="Ganador">★</span>`
                    : `<span class="font-mono-num text-[10px] font-semibold text-inkMuted/65 dark:text-white/40">${isWinnerOnly ? '—' : `#${pl.rank || ''}`}</span>`}
                </span>
                <span class="w-2 h-2 rounded-full shrink-0" style="background:${getPlayerColor(pl.name)};"></span>
                <span class="hist-player-name ${pl.winner ? 'is-winner' : ''}">${esc(pl.name)}</span>
                ${pl.tag ? `<span class="hist-player-tag">${esc(pl.tag)}</span>` : ''}
              </div>
              <div class="flex items-center gap-2 shrink-0">
                ${hasScore ? `<span class="hist-player-score tabular-nums ${pl.winner ? 'is-winner' : ''}">${pl.score}</span>` : ''}
                ${rInfo ? `<span class="rating-delta-chip is-col ${dCls}" title="${esc(dTitle)}">${dTxt}</span>` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  return `
    <article class="${outerCls}" data-hist-card-id="${esc(m.id)}" style="--g-col:${g.color};">
      <div class="hist-match-rail" style="background:${g.color};"></div>
      <div class="hist-match-inner">
        <!-- Zona táctil principal: toca para desplegar acciones -->
        <div data-action="toggle-history-match" data-id="${esc(m.id)}" role="button" tabindex="0"
          class="hist-match-hit" aria-expanded="${isExpanded ? 'true' : 'false'}">
          <!-- Cabecera compacta -->
          <div class="flex items-center justify-between gap-2.5 min-w-0">
            <div class="flex items-center gap-2.5 min-w-0 flex-1">
              <span class="hist-game-ico shrink-0"
                style="background:${g.color}16; color:${g.color}; box-shadow: inset 0 0 0 1px ${g.color}26;">
                ${gameIconSvg(g.icon, 'w-4 h-4')}
              </span>
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-1.5 min-w-0">
                  <h3 class="font-display text-[14.5px] font-bold text-ink dark:text-white leading-tight truncate">${esc(m.gameName)}</h3>
                  ${m.pendingSync ? `<span class="font-mono-num px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[9px] font-bold uppercase shrink-0">Pend.</span>` : ''}
                </div>
                <div class="hist-meta-row" ${needsCompactMeta ? 'style="font-size:10.5px;column-gap:4px;"' : ''}>
                  ${dateMeta ? `<span class="font-mono-num font-medium whitespace-nowrap">${esc(dateMeta)}</span>` : ''}
                  ${showVeladaBadge && m.meta?.veladaId ? `
                    ${dateMeta ? `<span class="hist-meta-sep" aria-hidden="true">·</span>` : ''}
                    <button type="button" data-action="edit-velada" data-velada-id="${esc(m.meta.veladaId)}" class="velada-tag-pill btn-tap">
                      <span>🌙 ${esc(m.meta.veladaName || 'Velada')}</span>
                    </button>
                  ` : ''}
                  ${extraHtml ? `${(dateMeta || (showVeladaBadge && m.meta?.veladaId)) ? `<span class="hist-meta-sep" aria-hidden="true">·</span>` : ''}${extraHtml}` : ''}
                </div>
              </div>
            </div>
            <span class="hist-match-chev shrink-0 ${isExpanded ? 'is-open' : ''}" aria-hidden="true">
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
            </span>
          </div>

          <!-- Acta de puntuación -->
          ${resultsHtml}

          ${m.notes ? `<p class="hist-match-note">${esc(m.notes)}</p>` : ''}
        </div>

        <!-- Despliegue fluido por CSS Grid (0fr -> 1fr, cero recargas en iOS) -->
        <div class="hist-drawer-collapse ${isExpanded ? 'is-open' : ''}">
          <div class="hist-drawer-collapse-inner">
            ${hasBreakdown ? `
              <div class="pt-2">
                <button type="button" data-action="view-harmonies-breakdown" data-id="${esc(m.id)}"
                  class="btn-tap inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold" style="background:${g.color}16; color:${g.color};">
                  ${getMatchBreakdownButtonLabel(m)}
                </button>
              </div>
            ` : ''}

            <div class="hist-actions-drawer is-5">
              <button type="button" data-action="open-match-recap" data-id="${esc(m.id)}"
                class="btn-tap history-action-btn is-emerald" title="Ver resumen e impacto Elo/Maestría" aria-label="Resumen">
                <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>
                </svg>
                <span>Resumen</span>
              </button>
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
      </div>
    </article>
  `;
}

function buildHistoryDynamicHtml(precomputedRatings = null) {
  const globalRatings = precomputedRatings || getHistoryRatingsCached();
  const rawProfKey = normName(uiState.historyProfileKey);
  const isAllMode = !rawProfKey || rawProfKey === SHELF_HOME_KEY;
  const activePlayerKey = isAllMode ? null : rawProfKey;
  const isGroupedMode = uiState.historyGroupMode !== 'flat';

  const playerBaseMatches = activePlayerKey
    ? matchHistory.filter((m) => (m.players || []).some((p) => normName(p.name) === activePlayerKey))
    : matchHistory;

  const usedGameIds = [...new Set(playerBaseMatches.map((m) => m.gameId))];
  const activeTypeFilter = getHistoryGameTypeFilterInfo(uiState.historyFilterGame);
  if (uiState.historyFilterGame !== 'all' && !activeTypeFilter && !usedGameIds.includes(uiState.historyFilterGame)) {
    uiState.historyFilterGame = 'all';
  }

  const filtered = playerBaseMatches.filter((m) => {
    if (!matchesHistoryGameFilter(m, uiState.historyFilterGame)) return false;
    if (uiState.historySearch.trim()) {
      const q = uiState.historySearch.trim().toLowerCase();
      const blob = `${m.gameName} ${m.winnerLabel} ${m.extraLabel} ${m.notes} ${m.meta?.veladaName || ''} ${(m.players || []).map((p) => `${p.name} ${p.tag}`).join(' ')}`.toLowerCase();
      if (!blob.includes(q)) return false;
    }
    return true;
  });

  const limit = Math.max(30, Number(uiState.historyLimit) || 30);
  let visibleSlice = filtered.slice(0, limit);
  if (isGroupedMode && visibleSlice.length > 0 && visibleSlice.length < filtered.length) {
    const includedIds = new Set(visibleSlice.map((m) => m.id));
    const touchedVeladaIds = new Set();
    visibleSlice.forEach((m) => {
      if (m.meta?.veladaId) touchedVeladaIds.add(String(m.meta.veladaId));
    });
    const lastVisible = visibleSlice[visibleSlice.length - 1];
    const lastDayIso = !lastVisible?.meta?.veladaId
      ? normalizeDateToISO(lastVisible.date, lastVisible.createdAtMs)
      : '';

    let extraDayDone = !lastDayIso;
    for (let i = limit; i < filtered.length; i++) {
      const m = filtered[i];
      const vId = m.meta?.veladaId ? String(m.meta.veladaId) : '';
      if (vId && touchedVeladaIds.has(vId)) {
        if (!includedIds.has(m.id)) {
          includedIds.add(m.id);
          visibleSlice.push(m);
        }
        continue;
      }
      if (!extraDayDone) {
        if (!vId && normalizeDateToISO(m.date, m.createdAtMs) === lastDayIso) {
          if (!includedIds.has(m.id)) {
            includedIds.add(m.id);
            visibleSlice.push(m);
          }
        } else {
          extraDayDone = true;
        }
      }
    }
  }
  const remaining = Math.max(0, filtered.length - visibleSlice.length);

  const visibleGroups = buildHistoryTimelineGroups(visibleSlice);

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
    const gameScopeObj = (uiState.historyFilterGame !== 'all' && !activeTypeFilter) ? getGameById(uiState.historyFilterGame) : null;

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
                ${activeTypeFilter ? `Registro en ${esc(activeTypeFilter.fullLabel)}` : (gameScopeObj ? `Registro en ${esc(gameScopeObj.name)}` : 'Historial de ganancias y pérdidas por partida')}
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
      else if (!rInfo?.marginTag && m.extraLabel) subParts.push(normalizeTakeTimeLegacyExtraText(m.extraLabel, m));
      subParts.push(oppTxt);

      return `
        <div class="hairline-row ${isExp ? 'is-expanded' : ''}" data-ledger-row-id="${esc(m.id)}">
          <button type="button" data-action="toggle-ledger-match" data-id="${esc(m.id)}" class="ledger-row-btn" aria-expanded="${isExp ? 'true' : 'false'}">
            <div class="flex items-center justify-between gap-2.5">
              <div class="flex items-center gap-2.5 min-w-0">
                <span class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border" style="background:${g.color}15; border-color:${g.color}28; color:${g.color};">
                  ${gameIconSvg(g.icon, 'w-4 h-4')}
                </span>
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5 min-w-0">
                    ${me?.winner ? `<span class="star-glyph text-[12px] text-amber-500 shrink-0 leading-none">★</span>` : ''}
                    <span class="text-xs sm:text-sm font-extrabold text-ink dark:text-white truncate">${esc(getCompactGameNameById(m.gameId, m.gameName))}</span>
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

          <div class="hist-drawer-collapse ${isExp ? 'is-open' : ''}">
            <div class="hist-drawer-collapse-inner">
            <div class="ledger-row-expand space-y-2.5">
              ${rankTr ? `
                <div class="rank-change-banner ${rankTr.becameLeader ? 'is-leader' : (rankTr.promoted ? 'is-up' : 'is-down')}">
                  <span class="truncate">${rankTr.becameLeader ? '▲ Sube al liderato' : (rankTr.promoted ? '▲ Sube de puesto' : '▼ Baja de puesto')}</span>
                  <span class="shrink-0 font-extrabold tabular-nums whitespace-nowrap">#${rankTr.prev} → #${rankTr.next}</span>
                </div>
              ` : ''}
              <div class="hist-score-sheet is-compact">
                ${(m.players || []).map((pl) => {
                  const plR = globalRatings.byMatch[m.id]?.[normName(pl.name)] || null;
                  const plCls = plR ? (plR.delta > 0 ? 'is-pos' : plR.delta < 0 ? 'is-neg' : 'is-flat') : '';
                  const plTxt = plR ? (plR.delta > 0 ? `+${plR.delta}` : `${plR.delta}`) : '';
                  const hasSc = pl.score !== null && pl.score !== undefined && !isNaN(pl.score);
                  return `
                    <div class="hist-score-row ${pl.winner ? 'is-winner' : ''}">
                      <div class="flex items-center gap-2 min-w-0 flex-1">
                        <span class="hist-rank-slot">
                          ${pl.winner ? `<span class="star-glyph text-[11px] text-amber-500 leading-none">★</span>` : `<span class="font-mono-num text-[10px] text-inkMuted/60 dark:text-white/40">${getMatchScoringType(m) === 'winner_only' ? '—' : `#${pl.rank || ''}`}</span>`}
                        </span>
                        <span class="w-2 h-2 rounded-full shrink-0" style="background:${getPlayerColor(pl.name)};"></span>
                        <span class="hist-player-name ${pl.winner ? 'is-winner' : ''}">${esc(pl.name)}</span>
                      </div>
                      <div class="flex items-center gap-2 shrink-0">
                        ${hasSc ? `<span class="hist-player-score tabular-nums ${pl.winner ? 'is-winner' : ''}">${pl.score}</span>` : ''}
                        ${plR ? `<span class="rating-delta-chip is-col ${plCls}">${plTxt}</span>` : ''}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
              ${hasMatchBreakdown(m) ? `
                <button type="button" data-action="view-harmonies-breakdown" data-id="${esc(m.id)}"
                  class="btn-tap inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold" style="background:${g.color}18; color:${g.color};">
                  ${getMatchBreakdownButtonLabel(m)}
                </button>
              ` : ''}
              ${m.notes ? `<p class="text-[11px] text-inkMuted dark:text-white/60 italic bg-canvas/60 dark:bg-surfaceDarkAlt/60 rounded-xl px-2.5 py-1.5 border-l-2 border-emeraldBrand/45">${esc(m.notes)}</p>` : ''}
              <div class="hist-actions-drawer is-5 is-inline">
                <button type="button" data-action="open-match-recap" data-id="${esc(m.id)}" class="btn-tap history-action-btn is-emerald">
                  <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
                  <span>Resumen</span>
                </button>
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
            </div>
          </div>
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

    const collapsedGamesPreview = `
      <div class="velada-collapsed-preview ${isCollapsed ? '' : 'hidden'} mt-2.5 pt-2.5 border-t border-white/10 flex flex-wrap items-center gap-1.5">
        ${grp.matches.slice(0, 8).map((m) => {
          const g = getGameById(m.gameId);
          return `
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-white/10 text-[10.5px] font-bold text-white/85">
              <span class="w-1.5 h-1.5 rounded-full shrink-0" style="background:${g.color};"></span>
              <span class="truncate max-w-[140px]">${esc(getCompactGameName(g))}</span>
            </span>
          `;
        }).join('')}
        ${grp.matches.length > 8 ? `<span class="text-[10px] font-bold text-white/60">+${grp.matches.length - 8}</span>` : ''}
      </div>
    `;

    return `
      <section class="session-group-card ${isCollapsed ? 'is-collapsed' : ''}" data-velada-card-id="${esc(grp.id)}">
        <div class="velada-hdr-wrap is-v22">
          <!-- Fila 1: Identidad completa sin cortes + editar/plegar -->
          <div class="velada-hdr-top">
            <button type="button" data-action="toggle-velada-collapse" data-velada-id="${esc(grp.id)}"
              class="btn-tap flex items-center gap-2 min-w-0 flex-1 text-left">
              ${(() => {
                const vc = grp.matches.find((x) => x.meta?.veladaConfig)?.meta?.veladaConfig;
                const modeLbl = vc?.mode === 'grand_prix' ? 'Grand Prix' : (vc?.mode === 'series' ? `Serie Bo${vc.targetWins === 3 ? 5 : 3}` : 'Torneo');
                return `
                  <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-400/20 border border-amber-300/35 text-[9px] font-extrabold uppercase tracking-[0.11em] text-amber-200 shrink-0">
                    ${isLive ? `<span class="w-1.5 h-1.5 rounded-full bg-amber-300 animate-pulse"></span>` : ''}
                    <span>${modeLbl}</span>
                  </span>
                `;
              })()}
              <span class="font-display text-[14.5px] font-extrabold text-white truncate leading-tight">${esc(grp.name)}</span>
            </button>

            <div class="flex items-center gap-1.5 shrink-0">
              <button type="button" data-action="edit-velada" data-velada-id="${esc(grp.id)}"
                class="btn-tap w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white/85 shrink-0"
                title="Editar velada" aria-label="Editar velada">
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z"/></svg>
              </button>
              <button type="button" data-action="toggle-velada-collapse" data-velada-id="${esc(grp.id)}"
                class="btn-tap w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white/80 shrink-0"
                title="${isCollapsed ? 'Desplegar velada' : 'Plegar velada'}" aria-label="Desplegar o plegar velada">
                <svg class="w-3.5 h-3.5 hist-group-chev ${isCollapsed ? '' : 'is-open'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m6 9 6 6 6-6"/>
                </svg>
              </button>
            </div>
          </div>

          <!-- Fila 2: Fecha y ritmo a la izquierda · MVP, Resumen y compartir PNG a la derecha -->
          <div class="velada-hdr-sub">
            <button type="button" data-action="toggle-velada-collapse" data-velada-id="${esc(grp.id)}"
              class="btn-tap min-w-0 flex-1 text-left text-[11px] font-semibold text-white/70 tabular-nums truncate">
              ${esc(dateSpan)} · ${grp.matches.length}p${durText ? ` · ${durText}` : ''}${uniquePlayers.size >= 3 ? ` · ${uniquePlayers.size} jug.` : ''}
            </button>

            <div class="flex items-center gap-1.5 shrink-0">
              ${mvpHtml}
              ${grp.matches.length >= 1 ? `
                <button type="button" data-action="open-tournament-podium" data-velada-id="${esc(grp.id)}"
                  class="btn-tap velada-summary-btn shrink-0" title="Abrir Podio y premios del torneo">
                  Podio
                </button>
              ` : ''}
              <button type="button" data-action="share-tournament-png" data-velada-id="${esc(grp.id)}"
                class="btn-tap w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white/85 shrink-0"
                title="Tarjeta PNG del Torneo (Podio / Acta)" aria-label="PNG del Torneo">
                <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>
              </button>
            </div>
          </div>

          ${collapsedGamesPreview}
        </div>
        <div class="hist-group-collapse ${isCollapsed ? '' : 'is-open'}">
          <div class="hist-group-collapse-inner">
            <div class="hist-group-stack">
              ${grp.matches.map((m) => renderHistoryMatchCardHtml(m, globalRatings, { nestedInGroup: true, hideDate: false, showVeladaBadge: false })).join('')}
            </div>
          </div>
        </div>
      </section>
    `;
  };

  const renderDaySessionCardHtml = (grp) => {
    const isCollapsed = Boolean(uiState.collapsedSessionDates?.[grp.dateIso]);
    const totalMins = grp.matches.reduce((sum, m) => sum + (Number(m.duration) || 0), 0);
    const durText = formatSessionDuration(totalMins);

    return `
      <section class="day-session-card ${isCollapsed ? 'is-collapsed' : ''}" data-day-card-iso="${esc(grp.dateIso)}">
        <div class="day-session-hdr-bar ${isCollapsed ? 'is-collapsed' : ''}">
          <button type="button" data-action="toggle-session-collapse" data-date="${esc(grp.dateIso)}"
            class="day-session-hdr-hit btn-tap">
            <span class="w-2 h-2 rounded-full bg-emeraldBrand shrink-0"></span>
            <span class="font-display text-xs font-extrabold text-ink dark:text-white truncate">
              ${esc(formatSessionDateLabel(grp.dateIso))}
            </span>
            <span class="font-mono-num text-[10.5px] font-medium text-inkMuted dark:text-white/55 shrink-0">
              ${grp.matches.length}p${durText ? ` · ${durText}` : ''}
            </span>
          </button>
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" data-action="open-session-summary" data-kind="day" data-date="${esc(grp.dateIso)}"
              class="btn-tap hist-session-summary-btn" title="Resumen y top del día">
              Resumen
            </button>
            <button type="button" data-action="share-day-log-png" data-kind="day" data-date="${esc(grp.dateIso)}"
              class="btn-tap hist-day-share-btn" title="Recuento de partidas del día (PNG)" aria-label="Recuento PNG del día">
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>
            </button>
            <button type="button" data-action="toggle-session-collapse" data-date="${esc(grp.dateIso)}"
              class="btn-tap w-6 h-6 rounded-lg flex items-center justify-center text-inkMuted dark:text-white/50"
              aria-label="Desplegar o plegar día">
              <svg class="w-3.5 h-3.5 hist-group-chev ${isCollapsed ? '' : 'is-open'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                <path d="m6 9 6 6 6-6"/>
              </svg>
            </button>
          </div>
        </div>

        <div class="hist-group-collapse ${isCollapsed ? '' : 'is-open'}">
          <div class="hist-group-collapse-inner">
            <div class="hist-group-stack">
              ${grp.matches.map((m) => renderHistoryMatchCardHtml(m, globalRatings, { nestedInGroup: true, hideDate: true, showVeladaBadge: false })).join('')}
            </div>
          </div>
        </div>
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
    <div class="space-y-3 stagger-list">${cardsHtml}</div>
    ${loadMoreHtml}
  `;
}

function buildHistoryModeToggleSvg(isFlat) {
  return isFlat
    ? `<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`
    : `<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`;
}

function syncHistoryHeaderControls() {
  const rawProfKey = normName(uiState.historyProfileKey);
  const activePlayerKey = (!rawProfKey || rawProfKey === SHELF_HOME_KEY) ? null : rawProfKey;
  const playerBaseMatches = activePlayerKey
    ? matchHistory.filter((m) => (m.players || []).some((p) => normName(p.name) === activePlayerKey))
    : matchHistory;
  const usedGamesCount = new Set(playerBaseMatches.map((m) => m.gameId)).size;

  const gameDock = document.getElementById('history-game-filter-dock');
  if (gameDock) {
    if ((usedGamesCount > 0 || Boolean(getHistoryGameTypeFilterInfo(uiState.historyFilterGame))) && typeof renderGameFilterChipHtml === 'function') {
      gameDock.innerHTML = renderGameFilterChipHtml('history', uiState.historyFilterGame, usedGamesCount);
      gameDock.classList.remove('hidden');
    } else {
      gameDock.innerHTML = '';
      gameDock.classList.add('hidden');
    }
  }

  const modeBtn = document.getElementById('hist-group-mode-btn');
  if (modeBtn) {
    const isFlat = uiState.historyGroupMode === 'flat';
    modeBtn.dataset.val = isFlat ? 'sessions' : 'flat';
    modeBtn.title = isFlat ? 'Cambiar a vista agrupada por Días y Veladas' : 'Cambiar a vista de Lista continua';
    modeBtn.setAttribute('aria-label', isFlat ? 'Ver por Días' : 'Ver en Lista');
    modeBtn.innerHTML = buildHistoryModeToggleSvg(isFlat);
  }
}

function updateHistoryDynamicRegion() {
  const region = document.getElementById('history-dynamic-region');
  if (region) {
    region.innerHTML = buildHistoryDynamicHtml();
    syncHistoryHeaderControls();
    requestAnimationFrame(syncSegmentedControls);
  } else {
    renderHistoryTab();
  }
}

function renderHistoryTab() {
  const container = document.getElementById('view-history');

  // Diseño por excepción: el banner de Sheets solo aparece si hay cambios pendientes offline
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
    : '';

  const historyRatings = matchHistory.length > 0
    ? getHistoryRatingsCached()
    : null;
  const histProfiles = matchHistory.length > 0 ? getHistoryProfileCandidates(historyRatings) : [];
  const activeHistKey = normName(uiState.historyProfileKey);
  if (activeHistKey && activeHistKey !== SHELF_HOME_KEY && !histProfiles.some((p) => p.key === activeHistKey)) {
    uiState.historyProfileKey = SHELF_HOME_KEY;
  }
  const isHistHome = !normName(uiState.historyProfileKey) || normName(uiState.historyProfileKey) === SHELF_HOME_KEY;
  const scopedBaseMatches = isHistHome
    ? matchHistory
    : matchHistory.filter((m) => (m.players || []).some((p) => normName(p.name) === normName(uiState.historyProfileKey)));
  const usedGameIds = [...new Set(scopedBaseMatches.map((m) => m.gameId))];
  const histTypeFilter = getHistoryGameTypeFilterInfo(uiState.historyFilterGame);
  if (uiState.historyFilterGame !== 'all' && !histTypeFilter && !usedGameIds.includes(uiState.historyFilterGame)) {
    uiState.historyFilterGame = 'all';
  }

  const allGroups = buildHistoryTimelineGroups(scopedBaseMatches);
  const veladasCount = allGroups.filter((g) => g.kind === 'velada').length;
  const hasAnyGroups = veladasCount > 0 || allGroups.some((g) => g.kind === 'day' && g.matches.length >= 2);
  const isFlat = uiState.historyGroupMode === 'flat';

  // Fila 1: Barra única compacta [ Buscar... ] [ Velada ] [ Días/Lista ]
  const topToolbarHtml = matchHistory.length > 0 ? `
    <div class="hist-v6-toolbar">
      <div class="relative hist-v6-search-slot">
        <svg class="w-4 h-4 text-inkMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        <input id="history-search-input" type="search" value="${esc(uiState.historySearch)}" placeholder="${isHistHome ? 'Buscar partida, jugador, nota...' : 'Buscar por juego, rival, velada...'}"
          class="w-full pl-9 pr-3 card-pro focus:border-emeraldBrand text-ink dark:text-white outline-none" />
      </div>
      <button type="button" data-action="create-velada"
        class="hist-v6-velada-btn btn-tap shrink-0" title="Agrupar partidas en un Torneo">
        <svg class="w-3.5 h-3.5 text-amber-500 dark:text-amber-300 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
        <span>Torneo</span>
        ${veladasCount > 0 ? `<span class="px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[9.5px] font-extrabold tabular-nums leading-none">${veladasCount}</span>` : ''}
      </button>
      ${hasAnyGroups ? `
        <button type="button" id="hist-group-mode-btn" data-action="set-history-group-mode" data-val="${isFlat ? 'sessions' : 'flat'}"
          class="hist-v6-mode-btn btn-tap shrink-0"
          title="${isFlat ? 'Cambiar a vista agrupada por Días y Veladas' : 'Cambiar a vista de Lista continua'}"
          aria-label="${isFlat ? 'Ver por Días' : 'Ver en Lista'}">
          ${buildHistoryModeToggleSvg(isFlat)}
        </button>
      ` : ''}
    </div>
  ` : '';

  // Fila 2: Jugadores con color propio y difuminado + Chip compacto Juegos ▾ fijado a la derecha
  const gameChipHtml = (usedGameIds.length > 0 || Boolean(histTypeFilter)) && typeof renderGameFilterChipHtml === 'function'
    ? renderGameFilterChipHtml('history', uiState.historyFilterGame, usedGameIds.length)
    : '';

  const playerAndGameBarHtml = (histProfiles.length > 0 || gameChipHtml) ? `
    <div class="stats-player-bar">
      <div class="stats-player-scroll no-scrollbar">
        <button type="button" data-action="set-history-profile" data-key="${SHELF_HOME_KEY}"
          class="profile-chip is-icon-only btn-tap shrink-0 ${isHistHome ? 'is-active' : ''}"
          title="Historial general (todas las partidas)" aria-label="Historial general">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5"/>
          </svg>
        </button>
        ${histProfiles.map((prof) => {
          const isAct = !isHistHome && prof.key === normName(uiState.historyProfileKey);
          const pCol = getPlayerColor(prof.name);
          const pColDark = getPlayerColorOnDark(prof.name);
          return `
            <button type="button" data-action="set-history-profile" data-key="${esc(prof.key)}"
              class="profile-chip is-tinted btn-tap shrink-0 ${isAct ? 'is-active' : ''}"
              style="--chip-col:${pCol}; --chip-col-dark:${pColDark};">
              ${renderPlayerAvatarHtml(prof.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
              <span>${esc(prof.name)}</span>
              ${prof.note ? `<span class="text-[10px] font-extrabold tabular-nums text-amber-700 dark:text-amber-300">${prof.note}</span>` : ''}
            </button>
          `;
        }).join('')}
      </div>
      <div id="history-game-filter-dock" class="stats-player-vs-dock ${gameChipHtml ? '' : 'hidden'}">
        ${gameChipHtml}
      </div>
    </div>
  ` : '';

  container.innerHTML = `
    ${syncBar}
    ${topToolbarHtml}
    ${playerAndGameBarHtml}
    <div id="history-dynamic-region" class="space-y-4">
      ${buildHistoryDynamicHtml(historyRatings)}
    </div>
  `;

  requestAnimationFrame(syncSegmentedControls);

  const searchEl = document.getElementById('history-search-input');
  if (searchEl) {
    searchEl.addEventListener('input', (e) => {
      uiState.historySearch = e.target.value;
      uiState.historyLimit = 30;
      clearTimeout(_historySearchDebounceTimer);
      if (!e.target.value) {
        updateHistoryDynamicRegion();
      } else {
        _historySearchDebounceTimer = setTimeout(() => {
          updateHistoryDynamicRegion();
        }, 120);
      }
    });
  }
}
// =========================================================================
// 11B. DESPLIEGUE IN-PLACE A 60FPS (CERO PANTALLAZOS NI PÉRDIDA DE SCROLL)
// =========================================================================
function toggleHistoryMatchInPlace(matchId) {
  const prevId = uiState.expandedMatchId;
  const nextId = prevId === matchId ? null : matchId;
  uiState.expandedMatchId = nextId;
  try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}

  const region = document.getElementById('history-dynamic-region');
  if (!region) {
    updateHistoryDynamicRegion();
    return;
  }

  const syncCard = (id, open) => {
    if (!id) return;
    const cards = Array.from(region.querySelectorAll('[data-hist-card-id]')).filter((el) => el.dataset.histCardId === id);
    cards.forEach((card) => {
      card.classList.toggle('is-expanded', open);
      const hit = card.querySelector('.hist-match-hit');
      if (hit) hit.setAttribute('aria-expanded', open ? 'true' : 'false');
      const chev = card.querySelector('.hist-match-chev');
      if (chev) chev.classList.toggle('is-open', open);
      const drawer = card.querySelector('.hist-drawer-collapse');
      if (drawer) drawer.classList.toggle('is-open', open);
    });
  };

  if (prevId && prevId !== nextId) syncCard(prevId, false);
  if (nextId) syncCard(nextId, true);
}

function toggleLedgerMatchInPlace(matchId) {
  const prevId = uiState.expandedHistoryLedgerId;
  const nextId = prevId === matchId ? null : matchId;
  uiState.expandedHistoryLedgerId = nextId;
  try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}

  const region = document.getElementById('history-dynamic-region');
  if (!region) {
    updateHistoryDynamicRegion();
    return;
  }

  const syncRow = (id, open) => {
    if (!id) return;
    const rows = Array.from(region.querySelectorAll('[data-ledger-row-id]')).filter((el) => el.dataset.ledgerRowId === id);
    rows.forEach((row) => {
      row.classList.toggle('is-expanded', open);
      const btn = row.querySelector('.ledger-row-btn');
      if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      const drawer = row.querySelector('.hist-drawer-collapse');
      if (drawer) drawer.classList.toggle('is-open', open);
    });
  };

  if (prevId && prevId !== nextId) syncRow(prevId, false);
  if (nextId) syncRow(nextId, true);
}

function toggleDaySessionCollapseInPlace(dateIso) {
  if (!dateIso) return;
  if (!uiState.collapsedSessionDates) uiState.collapsedSessionDates = {};
  const isCollapsed = !uiState.collapsedSessionDates[dateIso];
  uiState.collapsedSessionDates[dateIso] = isCollapsed;
  try { if (navigator.vibrate) navigator.vibrate(4); } catch (err) {}

  const region = document.getElementById('history-dynamic-region');
  if (!region) {
    updateHistoryDynamicRegion();
    return;
  }
  const cards = Array.from(region.querySelectorAll('[data-day-card-iso]')).filter((el) => el.dataset.dayCardIso === dateIso);
  if (cards.length === 0) {
    updateHistoryDynamicRegion();
    return;
  }
  cards.forEach((card) => {
    card.classList.toggle('is-collapsed', isCollapsed);
    const bar = card.querySelector('.day-session-hdr-bar');
    if (bar) bar.classList.toggle('is-collapsed', isCollapsed);
    const chev = card.querySelector('.hist-group-chev');
    if (chev) chev.classList.toggle('is-open', !isCollapsed);
    const body = card.querySelector('.hist-group-collapse');
    if (body) body.classList.toggle('is-open', !isCollapsed);
  });
}

function toggleVeladaCollapseInPlace(veladaId) {
  if (!veladaId) return;
  if (!uiState.collapsedVeladaIds) uiState.collapsedVeladaIds = {};
  const isCollapsed = !uiState.collapsedVeladaIds[veladaId];
  uiState.collapsedVeladaIds[veladaId] = isCollapsed;
  try { if (navigator.vibrate) navigator.vibrate(4); } catch (err) {}

  const region = document.getElementById('history-dynamic-region');
  if (!region) {
    updateHistoryDynamicRegion();
    return;
  }
  const cards = Array.from(region.querySelectorAll('[data-velada-card-id]')).filter((el) => el.dataset.veladaCardId === veladaId);
  if (cards.length === 0) {
    updateHistoryDynamicRegion();
    return;
  }
  cards.forEach((card) => {
    card.classList.toggle('is-collapsed', isCollapsed);
    const chev = card.querySelector('.hist-group-chev');
    if (chev) chev.classList.toggle('is-open', !isCollapsed);
    const prev = card.querySelector('.velada-collapsed-preview');
    if (prev) prev.classList.toggle('hidden', !isCollapsed);
    const body = card.querySelector('.hist-group-collapse');
    if (body) body.classList.toggle('is-open', !isCollapsed);
  });
}

// =========================================================================
// 11C. RESUMEN DE SESIÓN (DÍA O VELADA) — MESAS SEPARADAS Y DESGLOSE COPA (v1.8)
// =========================================================================
function computeMatchCopaPoints(match) {
  const scoringType = getMatchScoringType(match);
  if (scoringType === 'coop') return null;

  const rawPlayers = Array.isArray(match.players) ? match.players : [];
  const seen = new Set();
  const participants = [];
  rawPlayers.forEach((p, idx) => {
    const clean = String(p.name || '').trim();
    const k = normName(clean);
    if (!k || seen.has(k)) return;
    seen.add(k);
    const hasScore = p.score !== null && p.score !== undefined && p.score !== '' && !isNaN(p.score);
    participants.push({
      key: k,
      name: clean,
      idx,
      winner: Boolean(p.winner),
      rank: Number(p.rank) || 0,
      hasScore,
      score: hasScore ? Number(p.score) : null,
    });
  });

  const N = participants.length;
  if (N < 2) return null;

  const g = getGameById(match.gameId);
  const wInfo = typeof getGameWeightInfo === 'function' ? getGameWeightInfo(g) : { mult: 1.0, label: 'Medio' };
  const weightMult = Number(wInfo?.mult) || 1.0;

  const allScored = scoringType === 'points' && participants.every((p) => p.hasScore);
  const rankBaseMap = {};
  const relBonusMap = {};
  const placeMap = {};

  if (allScored) {
    const lowestWins = Boolean(g.lowestWins);
    const sorted = [...participants].sort((a, b) =>
      lowestWins ? (a.score - b.score) : (b.score - a.score)
    );

    let i = 0;
    while (i < N) {
      let j = i;
      while (j + 1 < N && sorted[j + 1].score === sorted[i].score) j += 1;
      let sumBase = 0;
      for (let slot = i; slot <= j; slot++) {
        sumBase += 3.0 * ((N - 1 - slot) / (N - 1));
      }
      const avgBase = sumBase / (j - i + 1);
      for (let slot = i; slot <= j; slot++) {
        rankBaseMap[sorted[slot].key] = avgBase;
        placeMap[sorted[slot].key] = i + 1;
      }
      i = j + 1;
    }

    const scores = participants.map((p) => p.score);
    const minS = Math.min(...scores);
    const maxS = Math.max(...scores);

    participants.forEach((p) => {
      let rel = 1.0;
      if (lowestWins) {
        const shift = minS <= 0 ? (1 - minS) : 0;
        const adjMin = minS + shift;
        const adjP = p.score + shift;
        rel = adjP > 0 ? Math.max(0, Math.min(1, adjMin / adjP)) : 1.0;
      } else {
        const shift = minS < 0 ? -minS : 0;
        const adjMax = maxS + shift;
        const adjP = p.score + shift;
        rel = adjMax > 0 ? Math.max(0, Math.min(1, adjP / adjMax)) : 1.0;
      }
      relBonusMap[p.key] = rel;
    });
  } else {
    const wmInfo = typeof getWinModeMarginInfo === 'function' ? getWinModeMarginInfo(match, g) : null;
    const loserRel = (wmInfo && typeof wmInfo.copaLoserRel === 'number') ? wmInfo.copaLoserRel : 0.60;
    const winners = participants.filter((p) => p.winner);
    const losers = participants.filter((p) => !p.winner);
    const distinctLoserRanks = new Set(losers.map((p) => p.rank).filter((r) => r >= 2));
    const hasDistinctLoserRanks = distinctLoserRanks.size > 1;
    participants.forEach((p) => {
      if (p.winner) {
        rankBaseMap[p.key] = 3.0;
        relBonusMap[p.key] = 1.0;
        placeMap[p.key] = 1;
      } else if (hasDistinctLoserRanks && winners.length > 0 && p.rank >= 2) {
        const clampedR = Math.max(2, Math.min(N, p.rank));
        rankBaseMap[p.key] = 3.0 * ((N - clampedR) / (N - 1));
        relBonusMap[p.key] = loserRel;
        placeMap[p.key] = clampedR;
      } else {
        rankBaseMap[p.key] = 0.0;
        relBonusMap[p.key] = loserRel;
        placeMap[p.key] = 2;
      }
    });
  }

  const hasDistinctRanks = allScored || (new Set(participants.filter((p) => !p.winner).map((p) => p.rank).filter((r) => r >= 2)).size > 1);
  const perPlayer = {};
  participants.forEach((p) => {
    const base = rankBaseMap[p.key] ?? 0;
    const rel = relBonusMap[p.key] ?? 0.60;
    perPlayer[p.key] = {
      pts: weightMult * (base + rel),
      base,
      rel,
      place: placeMap[p.key] || (p.winner ? 1 : N),
      hasDistinctRanks,
      totalPlayers: N,
      score: p.score,
      winner: p.winner,
      isScored: allScored,
      weightMult,
      weightLabel: wInfo?.label || 'Medio',
    };
  });

  let closeFinish = null;
  if (allScored && N >= 2) {
    const lowestWins = Boolean(g.lowestWins);
    const sorted = [...participants].sort((a, b) =>
      lowestWins ? (a.score - b.score) : (b.score - a.score)
    );
    const best = sorted[0];
    const second = sorted[1];
    const gap = Math.abs(best.score - second.score);
    const refMax = Math.max(1, Math.abs(best.score));
    const gapRatio = gap / refMax;
    if (gap > 0 && gapRatio <= 0.12) {
      closeFinish = {
        game: g,
        winnerName: best.name,
        secondName: second.name,
        bestScore: best.score,
        secondScore: second.score,
        gap,
        gapRatio,
      };
    }
  }

  return { perPlayer, weightMult, allScored, closeFinish };
}

function formatSessionCopaPts(val) {
  const n = Number(val) || 0;
  return n.toFixed(1);
}

function getSessionMatchTableInfo(m) {
  const seen = new Map();
  (m.players || []).forEach((p) => {
    const clean = String(p.name || '').trim();
    const k = normName(clean);
    if (k && !seen.has(k)) seen.set(k, clean);
  });
  const keys = Array.from(seen.keys()).sort();
  if (keys.length === 0) return { key: 'solo', label: 'Mesa', names: [] };
  const names = keys.map((k) => seen.get(k));
  const label = names.length <= 3
    ? names.join(' · ')
    : `${names.slice(0, 2).join(', ')} +${names.length - 2}`;
  return { key: keys.join('|'), label, names };
}

function buildSessionSummaryData({ kind = 'day', veladaId = '', dateIso = '', name = '', tableKey = '' } = {}) {
  const isVelada = kind === 'velada' && Boolean(veladaId);
  const rawSessionMatches = (matchHistory || []).filter((m) => {
    if (isVelada) return String(m.meta?.veladaId || '') === String(veladaId);
    if (m.meta?.veladaId) return false;
    return normalizeDateToISO(m.date, m.createdAtMs) === dateIso;
  });

  if (rawSessionMatches.length === 0) return null;

  const rawChrono = [...rawSessionMatches].sort((a, b) => matchChronoKey(a).localeCompare(matchChronoKey(b)));

  // Detecta mesas distintas jugadas en la misma jornada (ej. tarde con pareja + noche con amigos)
  const tableMap = new Map();
  rawChrono.forEach((m) => {
    const info = getSessionMatchTableInfo(m);
    if (!tableMap.has(info.key)) {
      tableMap.set(info.key, { key: info.key, label: info.label, names: info.names, count: 0 });
    }
    tableMap.get(info.key).count += 1;
  });
  const tableGroups = Array.from(tableMap.values()).sort((a, b) => (b.count - a.count) || a.label.localeCompare(b.label, 'es'));

  const activeTableKey = tableKey && tableMap.has(tableKey) ? tableKey : '';
  const activeTableObj = activeTableKey ? tableMap.get(activeTableKey) : null;
  const chronoMatches = activeTableKey
    ? rawChrono.filter((m) => getSessionMatchTableInfo(m).key === activeTableKey)
    : rawChrono;

  const baseTitle = isVelada
    ? (name || rawChrono[0]?.meta?.veladaName || 'Velada')
    : formatSessionDateLabel(dateIso);
  const title = baseTitle;
  const subtitle = activeTableObj
    ? `Mesa: ${activeTableObj.label}`
    : (isVelada ? formatVeladaDateSpan(chronoMatches) : '');

  const totalPlays = chronoMatches.length;
  const totalMins = chronoMatches.reduce((s, m) => s + (Number(m.duration) || 0), 0);
  const durLabel = formatSessionDuration(totalMins) || '—';
  const uniqueGameIds = [...new Set(chronoMatches.map((m) => m.gameId))];

  const playerMap = {};
  let compPlays = 0;
  let coopPlays = 0;
  let coopWins = 0;
  let tightestMatch = null;
  let bestScoreHighlight = null;

  chronoMatches.forEach((m) => {
    const scoringType = getMatchScoringType(m);
    if (scoringType === 'coop') {
      coopPlays += 1;
      if (m.meta?.coopWon) coopWins += 1;
      return;
    }

    const copa = computeMatchCopaPoints(m);
    if (!copa) return;
    compPlays += 1;

    if (copa.closeFinish && (!tightestMatch || copa.closeFinish.gapRatio < tightestMatch.gapRatio)) {
      tightestMatch = copa.closeFinish;
    }

    const g = getGameById(m.gameId);
    (m.players || []).forEach((pl) => {
      const clean = String(pl.name || '').trim();
      const k = normName(clean);
      if (!k || !copa.perPlayer[k]) return;
      const entry = copa.perPlayer[k];
      if (!playerMap[k]) {
        playerMap[k] = {
          key: k,
          name: clean,
          plays: 0,
          wins: 0,
          sessionPts: 0,
          relSum: 0,
          relCount: 0,
          placeSum: 0,
          breakdown: [],
        };
      }
      playerMap[k].plays += 1;
      if (pl.winner) playerMap[k].wins += 1;
      playerMap[k].sessionPts += entry.pts;
      playerMap[k].placeSum += entry.place;
      if (entry.isScored) {
        playerMap[k].relSum += entry.rel;
        playerMap[k].relCount += 1;
      }
      playerMap[k].breakdown.push({
        matchId: m.id,
        gameName: g.name,
        gameColor: g.color,
        place: entry.place,
        hasDistinctRanks: entry.hasDistinctRanks,
        totalPlayers: entry.totalPlayers,
        winner: entry.winner,
        score: entry.score,
        isScored: entry.isScored,
        base: entry.base,
        rel: entry.rel,
        weightMult: entry.weightMult,
        weightLabel: entry.weightLabel,
        pts: entry.pts,
      });

      if (scoringType === 'points' && !g.lowestWins && pl.score !== null && pl.score !== undefined && pl.score !== '' && !isNaN(pl.score)) {
        const sc = Number(pl.score);
        if (!bestScoreHighlight || sc > bestScoreHighlight.score) {
          bestScoreHighlight = { playerName: clean, score: sc, game: g };
        }
      }
    });
  });

  const EPS = 0.005;
  const rankedPlayers = Object.values(playerMap).map((p) => ({
    ...p,
    winRate: p.plays > 0 ? Math.round((p.wins / p.plays) * 100) : 0,
    avgRelPct: p.relCount > 0 ? Math.round((p.relSum / p.relCount) * 100) : null,
    avgPlace: p.plays > 0 ? Number((p.placeSum / p.plays).toFixed(1)) : null,
  })).sort((a, b) => {
    if (Math.abs(b.sessionPts - a.sessionPts) > EPS) return b.sessionPts - a.sessionPts;
    if (b.wins !== a.wins) return b.wins - a.wins;
    if (b.winRate !== a.winRate) return b.winRate - a.winRate;
    return (b.plays - a.plays) || a.name.localeCompare(b.name, 'es');
  });

  let mvp = null;
  if (rankedPlayers.length > 0 && rankedPlayers[0].sessionPts > 0) {
    const top = rankedPlayers[0];
    const tied = rankedPlayers.filter((p) =>
      Math.abs(p.sessionPts - top.sessionPts) <= EPS && p.wins === top.wins
    );
    if (tied.length === 1) {
      let reason = '';
      const runnerUp = rankedPlayers[1] || null;
      if (runnerUp && runnerUp.wins === top.wins) {
        if (top.avgRelPct !== null && runnerUp.avgRelPct !== null && top.avgRelPct !== runnerUp.avgRelPct) {
          reason = `Desempate por margen en marcador (${top.avgRelPct}% vs ${runnerUp.avgRelPct}%)`;
        } else if (top.avgPlace !== null && runnerUp.avgPlace !== null && top.avgPlace < runnerUp.avgPlace) {
          reason = `Desempate por mejor puesto medio (#${top.avgPlace} vs #${runnerUp.avgPlace})`;
        } else {
          reason = 'Desempate por peso y rendimiento en mesa';
        }
      }
      mvp = { kind: 'mvp', player: top, reason };
    } else {
      mvp = { kind: 'tie', players: tied, wins: top.wins, sessionPts: top.sessionPts };
    }
  } else if (coopPlays > 0 && compPlays === 0) {
    mvp = { kind: 'coop', wins: coopWins, total: coopPlays };
  }

  const highlights = [];

  const byGame = {};
  chronoMatches.forEach((m) => {
    if (!byGame[m.gameId]) byGame[m.gameId] = { game: getGameById(m.gameId), plays: 0, mins: 0 };
    byGame[m.gameId].plays += 1;
    byGame[m.gameId].mins += (Number(m.duration) || 0);
  });
  const topGame = Object.values(byGame).sort((a, b) => (b.plays - a.plays) || (b.mins - a.mins))[0] || null;
  if (topGame) {
    highlights.push({
      tone: 'emerald',
      icon: 'game',
      gameIcon: topGame.game.icon,
      title: `Protagonista · ${topGame.game.name}`,
      detail: `${topGame.plays} ${topGame.plays === 1 ? 'partida' : 'partidas'}${topGame.mins > 0 ? ` · ${formatSessionDuration(topGame.mins)}` : ''}`,
    });
  }

  const firstSessionKey = matchChronoKey(chronoMatches[0]);
  let sessionRecordHit = null;
  chronoMatches.forEach((m) => {
    if (sessionRecordHit) return;
    if (getMatchScoringType(m) !== 'points' || m.topScore === null || m.topScore === undefined || m.topScore === '') return;
    const g = getGameById(m.gameId);
    const priorMatches = (matchHistory || []).filter((hm) => hm.gameId === m.gameId && hm.id !== m.id && matchChronoKey(hm) < firstSessionKey);
    if (priorMatches.length === 0) return;
    let prevBest = null;
    priorMatches.forEach((hm) => {
      (hm.players || []).forEach((hp) => {
        if (hp.score !== null && hp.score !== undefined && hp.score !== '' && !isNaN(hp.score)) {
          const v = Number(hp.score);
          if (prevBest === null || (g.lowestWins ? v < prevBest : v > prevBest)) prevBest = v;
        }
      });
    });
    if (prevBest !== null) {
      const beat = g.lowestWins ? Number(m.topScore) < prevBest : Number(m.topScore) > prevBest;
      if (beat) {
        sessionRecordHit = { game: g, score: m.topScore, prevBest, winner: m.winnerLabel };
      }
    }
  });

  if (sessionRecordHit) {
    highlights.push({
      tone: 'violet',
      icon: 'star',
      title: `Récord batido · ${sessionRecordHit.game.name}`,
      detail: `${sessionRecordHit.winner} firmó ${sessionRecordHit.score} pts (anterior: ${sessionRecordHit.prevBest})`,
    });
  } else if (bestScoreHighlight) {
    highlights.push({
      tone: 'gold',
      icon: 'star',
      title: `Mejor marca de la noche · ${bestScoreHighlight.playerName}`,
      detail: `${bestScoreHighlight.score} pts en ${bestScoreHighlight.game.name}`,
    });
  }

  const unbeaten = rankedPlayers.find((p) => p.plays >= 2 && p.wins === p.plays);
  if (unbeaten) {
    highlights.push({
      tone: 'gold',
      icon: 'crown',
      title: `Invicto · ${unbeaten.name}`,
      detail: `Pleno de victorias (${unbeaten.wins}V/${unbeaten.plays}P · 100%)`,
    });
  } else if (tightestMatch) {
    highlights.push({
      tone: 'ruby',
      icon: 'flame',
      title: `Final ajustado · ${tightestMatch.game.name}`,
      detail: `${tightestMatch.winnerName} (${tightestMatch.bestScore}) vs ${tightestMatch.secondName} (${tightestMatch.secondScore}) · diferencia de ${tightestMatch.gap}p`,
    });
  }

  return {
    kind: isVelada ? 'velada' : 'day',
    veladaId,
    dateIso,
    title,
    subtitle,
    tableGroups,
    activeTableKey,
    totalAllDayPlays: rawChrono.length,
    totalPlays,
    totalMins,
    durLabel,
    uniqueGamesCount: uniqueGameIds.length,
    compPlays,
    coopPlays,
    coopWins,
    mvp,
    rankedPlayers,
    highlights: highlights.slice(0, 3),
    matches: chronoMatches,
  };
}

function openSessionSummaryModal(opts = {}) {
  let activeTableKey = opts.tableKey || '';
  let expandedPlayerKey = '';
  let showCopaHelp = false;

  const crownFilledSvg = (cls = 'w-3.5 h-3.5') =>
    `<svg class="${cls} shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 18h18v2H3v-2Zm0-2L5 7l4.8 4.2L12 5l2.2 6.2L19 7l2 9H3Z"/></svg>`;

  const renderSessionModal = () => {
    const curOpts = { ...opts, tableKey: activeTableKey };
    const data = buildSessionSummaryData(curOpts);
    if (!data) {
      showToast('No hay partidas en esta sesión', 'neutral');
      return;
    }

    let mvpBlockHtml = '';
    if (data.mvp?.kind === 'mvp') {
      const mp = data.mvp.player;
      mvpBlockHtml = `
        <div class="recap-hero-winner sess-mvp-box relative z-10 flex-col !items-stretch gap-2">
          <div class="flex items-center justify-between gap-2.5">
            <div class="flex items-center gap-2.5 min-w-0">
              ${renderPlayerAvatarHtml(mp.name, 'w-9 h-9 text-[10.5px] ring-2 ring-amber-300/60 shrink-0')}
              <div class="min-w-0">
                <div class="recap-winner-eyebrow">
                  ${crownFilledSvg('w-3 h-3')}
                  <span>MVP de la ${data.kind === 'velada' ? 'velada' : 'jornada'}</span>
                </div>
                <div class="font-display text-base font-extrabold text-white truncate leading-tight mt-0.5">${esc(mp.name)}</div>
              </div>
            </div>
            <div class="text-right shrink-0">
              <div class="font-display text-base font-extrabold text-amber-200 tabular-nums leading-none">${formatSessionCopaPts(mp.sessionPts)} <span class="font-mono-num text-[10px] font-bold opacity-80">pts</span></div>
              <div class="font-mono-num text-[10px] font-semibold text-white/72 mt-0.5 tabular-nums">${mp.wins}V/${mp.plays}P · ${mp.winRate}%</div>
            </div>
          </div>
          ${data.mvp.reason ? `
            <div class="sess-mvp-reason font-mono-num">${esc(data.mvp.reason)}</div>
          ` : ''}
        </div>
      `;
    } else if (data.mvp?.kind === 'tie') {
      const namesTxt = data.mvp.players.map((p) => p.name).join(' · ');
      mvpBlockHtml = `
        <div class="recap-hero-winner sess-mvp-box relative z-10">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="recap-win-avatars shrink-0">
              ${data.mvp.players.slice(0, 3).map((p) => renderPlayerAvatarHtml(p.name, 'w-8 h-8 text-[9.5px] ring-2 ring-amber-300/60')).join('')}
            </div>
            <div class="min-w-0">
              <div class="recap-winner-eyebrow">
                ${crownFilledSvg('w-3 h-3')}
                <span>Empate en cabeza</span>
              </div>
              <div class="font-display text-sm font-extrabold text-white truncate leading-tight mt-0.5">${esc(namesTxt)}</div>
            </div>
          </div>
          <div class="text-right shrink-0">
            <div class="font-display text-base font-extrabold text-amber-200 tabular-nums leading-none">${formatSessionCopaPts(data.mvp.sessionPts)} <span class="font-mono-num text-[10px] font-bold opacity-80">pts</span></div>
            <div class="font-mono-num text-[10px] font-semibold text-white/70 mt-0.5">${data.mvp.wins}V</div>
          </div>
        </div>
      `;
    } else if (data.mvp?.kind === 'coop') {
      mvpBlockHtml = `
        <div class="recap-hero-winner sess-mvp-box relative z-10">
          <div class="min-w-0">
            <div class="recap-winner-eyebrow"><span>Sesión cooperativa</span></div>
            <div class="font-display text-base font-extrabold text-white mt-0.5">${data.mvp.wins} de ${data.mvp.total} superadas</div>
          </div>
        </div>
      `;
    }

    // Selector automático de mesas cuando hubo 2+ grupos distintos ese mismo día
    const tableSwitcherHtml = data.tableGroups.length >= 2 ? `
      <div class="space-y-1.5">
        <div class="flex items-center justify-between px-0.5">
          <span class="text-[10px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/50">Mesas detectadas este día</span>
          <span class="text-[10px] font-semibold text-inkMuted dark:text-white/45">Filtra por grupo</span>
        </div>
        <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button type="button" data-sess-table=""
            class="btn-tap sess-table-chip shrink-0 ${!data.activeTableKey ? 'is-active' : ''}">
            <span>Todo el día</span>
            <span class="font-mono-num opacity-70">${data.totalAllDayPlays}p</span>
          </button>
          ${data.tableGroups.map((tg) => `
            <button type="button" data-sess-table="${esc(tg.key)}"
              class="btn-tap sess-table-chip shrink-0 ${data.activeTableKey === tg.key ? 'is-active' : ''}">
              <span>${esc(tg.label)}</span>
              <span class="font-mono-num opacity-70">${tg.count}p</span>
            </button>
          `).join('')}
        </div>
      </div>
    ` : '';

    const maxPtsRef = Math.max(0.1, ...data.rankedPlayers.map((p) => p.sessionPts));

    const playersTopHtml = data.rankedPlayers.length > 0 ? `
      <div class="space-y-2">
        <div class="flex items-center justify-between gap-2 px-0.5">
          <span class="text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Top de la sesión</span>
          <button type="button" data-sess-help="1"
            class="btn-tap inline-flex items-center gap-1 text-[10px] font-bold text-inkMuted dark:text-white/55 hover:text-ink dark:hover:text-white">
            <span>Toca para desglose</span>
            <span class="sess-help-dot ${showCopaHelp ? 'is-active' : ''}">?</span>
          </button>
        </div>

        ${showCopaHelp ? `
          <div class="sess-copa-help anim-in">
            <strong>Puntos Copa</strong> = Peso del juego (<span class="font-mono-num">×0.75 / ×1.0 / ×1.35</span>) × [Puesto en mesa (<span class="font-mono-num">0–3</span>) + Rendimiento en marcador (<span class="font-mono-num">0–1</span> respecto al ganador)]. Toca un jugador para ver su detalle partida a partida.
          </div>
        ` : ''}

        <div class="space-y-1.5">
          ${data.rankedPlayers.map((pl, idx) => {
            const pCol = getPlayerColor(pl.name);
            const barPct = pl.sessionPts > 0 ? Math.max(8, Math.round((pl.sessionPts / maxPtsRef) * 100)) : 0;
            const isLeader = data.mvp?.kind === 'mvp'
              ? data.mvp.player.key === pl.key
              : (data.mvp?.kind === 'tie' && data.mvp.players.some((t) => t.key === pl.key));
            const isExp = expandedPlayerKey === pl.key;
            const metaBits = [`${pl.wins}V/${pl.plays}P`, `${pl.winRate}%`];
            if (pl.avgRelPct !== null) metaBits.push(`Margen ${pl.avgRelPct}%`);

            return `
              <div class="recap-player-card-v16 sess-player-row ${isLeader ? 'is-winner' : ''}" data-sess-pcard="${esc(pl.key)}" style="--row-col:${pCol};">
                <button type="button" data-sess-player="${esc(pl.key)}" class="w-full text-left flex items-center justify-between gap-2.5" aria-expanded="${isExp ? 'true' : 'false'}">
                  <div class="flex items-center gap-2.5 min-w-0 flex-1">
                    <span class="sess-rank-num font-mono-num ${isLeader ? 'is-top' : ''}">${isLeader ? '★' : `#${idx + 1}`}</span>
                    ${renderPlayerAvatarHtml(pl.name, 'w-8 h-8 text-[10px] shrink-0')}
                    <div class="min-w-0 flex-1">
                      <div class="font-display text-sm font-extrabold text-ink dark:text-white truncate leading-tight">${esc(pl.name)}</div>
                      <div class="font-mono-num text-[10px] font-semibold text-inkMuted dark:text-white/55 truncate mt-0.5 leading-tight">${esc(metaBits.join(' · '))}</div>
                      <div class="recap-mastery-bar-track mt-1.5">
                        <div class="recap-mastery-bar-fill" style="width:${barPct}%; background:${pCol};"></div>
                      </div>
                    </div>
                  </div>
                  <div class="flex items-center gap-1 shrink-0">
                    <span class="sess-copa-chip font-mono-num ${isLeader ? 'is-top' : ''}">
                      ${formatSessionCopaPts(pl.sessionPts)}<span class="text-[9px] opacity-75 ml-0.5">pts</span>
                    </span>
                    <svg class="w-3 h-3 text-inkMuted/55 dark:text-white/40 hist-group-chev ${isExp ? 'is-open' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                  </div>
                </button>

                <!-- Desglose táctil partida a partida -->
                <div class="hist-drawer-collapse ${isExp ? 'is-open' : ''}">
                  <div class="hist-drawer-collapse-inner">
                    <div class="sess-p-breakdown">
                      ${pl.breakdown.map((b) => {
                        const placeTxt = b.isScored
                          ? (b.winner ? '★ #1' : `#${b.place}/${b.totalPlayers}`)
                          : (b.winner ? '★ Victoria' : (b.hasDistinctRanks ? `#${b.place}/${b.totalPlayers}` : 'No ganador'));
                        const scTxt = b.isScored && b.score !== null ? ` (${b.score}p)` : '';
                        const formulaTxt = b.isScored
                          ? `${b.base.toFixed(1)} puesto + ${Math.round(b.rel * 100)}% marcador${b.weightMult !== 1 ? ` · ×${b.weightMult}` : ''}`
                          : (b.winner
                              ? `3.0 victoria + 1.0 base${b.weightMult !== 1 ? ` · ×${b.weightMult}` : ''}`
                              : (b.hasDistinctRanks
                                  ? `${b.base.toFixed(1)} puesto + ${b.rel.toFixed(1)} base${b.weightMult !== 1 ? ` · ×${b.weightMult}` : ''}`
                                  : `Participación (${b.rel.toFixed(1)} base${b.weightMult !== 1 ? ` · ×${b.weightMult}` : ''})`));
                        return `
                          <div class="sess-pb-row">
                            <div class="min-w-0 flex-1">
                              <div class="flex items-center gap-1.5 min-w-0">
                                <span class="w-1.5 h-1.5 rounded-full shrink-0" style="background:${b.gameColor};"></span>
                                <span class="text-[11px] font-bold text-ink dark:text-white truncate">${esc(b.gameName)}</span>
                                <span class="font-mono-num text-[10px] font-bold ${b.winner ? 'text-amber-700 dark:text-amber-300' : 'text-inkMuted dark:text-white/55'} shrink-0">${esc(placeTxt)}${esc(scTxt)}</span>
                              </div>
                              <div class="font-mono-num text-[9.5px] text-inkMuted/80 dark:text-white/45 mt-0.5 truncate">${esc(formulaTxt)}</div>
                            </div>
                            <span class="font-mono-num text-[11px] font-extrabold text-emeraldBrand dark:text-emerald-300 shrink-0">+${b.pts.toFixed(1)}</span>
                          </div>
                        `;
                      }).join('')}
                    </div>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
        ${data.coopPlays > 0 ? `
          <div class="px-3 py-2 rounded-xl bg-emeraldBrand/10 border border-emeraldBrand/22 text-[11px] font-bold text-emeraldBrand dark:text-emerald-300 flex items-center justify-between">
            <span>Cooperativo en esta sesión</span>
            <span class="font-mono-num">${data.coopWins}V / ${data.coopPlays}P</span>
          </div>
        ` : ''}
      </div>
    ` : '';

    const highlightsHtml = data.highlights.length > 0 ? `
      <div class="space-y-2">
        <div class="px-0.5 text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Destacados</div>
        <div class="space-y-1.5">
          ${data.highlights.map((hl) => {
            const ico = hl.icon === 'game'
              ? gameIconSvg(hl.gameIcon || 'dice', 'w-4 h-4')
              : (hl.icon === 'crown'
                  ? crownFilledSvg('w-4 h-4')
                  : (hl.icon === 'flame'
                      ? flameIconSvg('w-4 h-4')
                      : `<span class="star-glyph text-sm leading-none">★</span>`));
            const toneStyle = {
              emerald: 'background:rgba(16,185,129,0.14); color:#047857;',
              gold:    'background:rgba(245,158,11,0.14); color:#B45309;',
              violet:  'background:rgba(124,58,237,0.14); color:#6D28D9;',
              ruby:    'background:rgba(225,29,72,0.14); color:#BE123C;',
            }[hl.tone] || 'background:rgba(245,158,11,0.14); color:#B45309;';
            return `
              <div class="recap-ms-v16 is-${hl.tone}">
                <span class="recap-ms-v16-ico" style="${toneStyle}">${ico}</span>
                <div class="min-w-0 flex-1">
                  <div class="font-display text-xs font-extrabold text-ink dark:text-white leading-snug">${esc(hl.title)}</div>
                  <div class="text-[11px] font-medium text-inkMuted dark:text-white/60 leading-snug mt-0.5">${esc(hl.detail)}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    ` : '';

    const matchesListHtml = `
      <div class="space-y-2">
        <div class="flex items-center justify-between gap-2 px-0.5">
          <span class="text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Partidas de la sesión (${data.totalPlays})</span>
          ${data.totalAllDayPlays >= 2 ? `
            <button type="button" data-sess-reorder="1"
              class="btn-tap sess-reorder-pill"
              title="Reordenar el orden cronológico de las partidas">
              <svg class="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg>
              <span>Ordenar</span>
            </button>
          ` : `<span class="text-[10px] font-semibold text-inkMuted dark:text-white/45">Toca para abrir</span>`}
        </div>
        <div class="space-y-1.5">
          ${data.matches.map((m, idx) => {
            const g = getGameById(m.gameId);
            const isCoop = getMatchScoringType(m) === 'coop';
            const hasSc = m.topScore !== null && m.topScore !== undefined && m.topScore !== '';
            const hasBd = typeof hasMatchBreakdown === 'function' && hasMatchBreakdown(m);
            const bdLabel = hasBd && typeof getMatchBreakdownButtonLabel === 'function'
              ? getMatchBreakdownButtonLabel(m).replace(/\s*→$/, '')
              : 'Ver desglose';
            return `
              <div class="sess-match-row ${hasBd ? 'has-bd' : ''}">
                <button type="button" data-sess-match="${esc(m.id)}"
                  class="btn-tap sess-match-main text-left">
                  <span class="font-mono-num text-[10px] font-bold text-inkMuted/65 dark:text-white/40 w-4 shrink-0">${idx + 1}.</span>
                  <span class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                    style="background:${g.color}18; color:${g.color}; box-shadow: inset 0 0 0 1px ${g.color}28;">
                    ${gameIconSvg(g.icon, 'w-4 h-4')}
                  </span>
                  <span class="min-w-0 flex-1">
                    <span class="block font-display text-xs font-extrabold text-ink dark:text-white truncate">${esc(m.gameName)}</span>
                    <span class="block text-[10.5px] text-inkMuted dark:text-white/55 truncate">
                      ${isCoop ? (m.meta?.coopWon ? '✓ Superado' : '✕ Derrota') : `★ ${esc(m.winnerLabel || '—')}`}
                      ${m.duration ? ` · ${m.duration}m` : ''}
                    </span>
                  </span>
                  <span class="flex items-center gap-1.5 shrink-0">
                    ${hasSc ? `<span class="font-mono-num text-xs font-extrabold text-emeraldBrand dark:text-emerald-400 tabular-nums">${m.topScore}p</span>` : ''}
                    <svg class="w-3.5 h-3.5 text-inkMuted/50 dark:text-white/35" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><path d="m9 18 6-6-6-6"/></svg>
                  </span>
                </button>
                ${hasBd ? `
                  <button type="button" data-sess-breakdown="${esc(m.id)}"
                    class="btn-tap sess-bd-btn shrink-0" style="--g-col:${g.color};"
                    title="${esc(bdLabel)}" aria-label="${esc(bdLabel)}">
                    <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 10h18M9 10v10"/>
                    </svg>
                    <span>Desglose</span>
                  </button>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    const bodyHtml = `
      <div class="space-y-3.5">
        <div class="recap-hero-v16 sess-hero-compact recap-hero-enter cover-sheen" style="--g-c1:#10B981; --g-c2:#D97706;">
          <div class="ghs-hero-rail" style="background: linear-gradient(90deg, #10B981, #FBBF24);"></div>

          <div class="flex items-baseline justify-between gap-2 relative z-10">
            <div class="min-w-0">
              <div class="font-display text-lg font-extrabold text-white leading-tight truncate">${esc(data.title)}</div>
              ${data.subtitle ? `<div class="text-[11px] font-medium text-white/68 mt-0.5 truncate">${esc(data.subtitle)}</div>` : ''}
            </div>
            <div class="sess-kpi-inline font-mono-num shrink-0">
              <span><strong>${data.totalPlays}</strong>p</span>
              <span class="opacity-40">·</span>
              <span><strong>${esc(data.durLabel)}</strong></span>
              <span class="opacity-40">·</span>
              <span><strong>${data.uniqueGamesCount}</strong> ${data.uniqueGamesCount === 1 ? 'juego' : 'juegos'}</span>
            </div>
          </div>

          ${mvpBlockHtml}
        </div>

        ${tableSwitcherHtml}
        ${playersTopHtml}
        ${highlightsHtml}
        ${matchesListHtml}
      </div>
    `;

    openModal({
      title: data.kind === 'velada' ? 'Resumen de Velada' : 'Resumen del Día',
      subtitle: `${data.title}${data.subtitle && data.activeTableKey ? ` · ${data.subtitle}` : ''} · ${data.totalPlays} ${data.totalPlays === 1 ? 'partida' : 'partidas'}`,
      bodyHtml,
      actions: [
        ...(data.kind === 'day' && data.totalPlays >= 2 ? [{
          label: '🏆 Torneo',
          className: 'btn-tap px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-amber-500/14 border border-amber-500/30 text-amber-800 dark:text-amber-200',
          keepOpen: true,
          onClick: () => {
            const newId = 'vel_' + Date.now().toString(36);
            const tName = `Copa · ${data.title}`;
            const cfgObj = { mode: 'cup', scoring: 'copa' };
            const changed = [];
            data.matches.forEach((m) => {
              if (!m.meta || typeof m.meta !== 'object') m.meta = {};
              m.meta.veladaId = newId;
              m.meta.veladaName = tName;
              m.meta.veladaConfig = cfgObj;
              changed.push(m);
            });
            syncUpdatedVeladaMatchesToSheets(changed);
            renderActiveTab();
            openTournamentPodiumModal(newId, { isFreshFinish: true });
          },
        }] : []),
        {
          label: 'Compartir PNG',
          className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/15 text-ink dark:text-white',
          keepOpen: true,
          onClick: () => {
            pushCurrentModalToStack(() => openSessionSummaryModal(curOpts));
            ensureShareAndRun('openShareSessionPngModal', curOpts);
          },
        },
        {
          label: 'Cerrar',
          className: 'btn-tap px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-pine dark:bg-emeraldBrand text-white',
        },
      ],
    });

    const bodyEl = document.getElementById('modal-body');
    if (bodyEl) {
      bodyEl.onclick = (e) => {
        const tblBtn = e.target.closest('[data-sess-table]');
        if (tblBtn) {
          const nextKey = tblBtn.dataset.sessTable || '';
          if (nextKey !== activeTableKey) {
            activeTableKey = nextKey;
            expandedPlayerKey = '';
            try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
            renderSessionModal();
          }
          return;
        }
        const helpBtn = e.target.closest('[data-sess-help]');
        if (helpBtn) {
          showCopaHelp = !showCopaHelp;
          renderSessionModal();
          return;
        }
        const pBtn = e.target.closest('[data-sess-player]');
        if (pBtn) {
          const pk = pBtn.dataset.sessPlayer || '';
          const prevPk = expandedPlayerKey;
          expandedPlayerKey = prevPk === pk ? '' : pk;
          try { if (navigator.vibrate) navigator.vibrate(4); } catch (err) {}
          const syncPCard = (k, open) => {
            if (!k) return;
            const c = Array.from(bodyEl.querySelectorAll('[data-sess-pcard]')).find((el) => el.dataset.sessPcard === k);
            if (!c) return;
            const b = c.querySelector('[data-sess-player]');
            if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
            const ch = c.querySelector('.hist-group-chev');
            if (ch) ch.classList.toggle('is-open', open);
            const dr = c.querySelector('.hist-drawer-collapse');
            if (dr) dr.classList.toggle('is-open', open);
          };
          if (prevPk && prevPk !== expandedPlayerKey) syncPCard(prevPk, false);
          if (expandedPlayerKey) syncPCard(expandedPlayerKey, true);
          return;
        }
        const reBtn = e.target.closest('[data-sess-reorder]');
        if (reBtn) {
          pushCurrentModalToStack(() => openSessionSummaryModal(curOpts));
          openSessionReorderModal({
            kind: curOpts.kind,
            veladaId: curOpts.veladaId,
            dateIso: curOpts.dateIso,
            name: curOpts.name,
          });
          return;
        }
        const bdBtn = e.target.closest('[data-sess-breakdown]');
        if (bdBtn) {
          const mid = bdBtn.dataset.sessBreakdown;
          if (mid && typeof openHarmoniesBreakdownModal === 'function') {
            try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
            pushCurrentModalToStack(() => openSessionSummaryModal(curOpts));
            openHarmoniesBreakdownModal(mid);
          }
          return;
        }
        const mBtn = e.target.closest('[data-sess-match]');
        if (mBtn) {
          const mid = mBtn.dataset.sessMatch;
          if (mid && typeof openMatchRecapModalById === 'function') {
            pushCurrentModalToStack(() => openSessionSummaryModal(curOpts));
            openMatchRecapModalById(mid);
          }
        }
      };
    }
  };

  renderSessionModal();
}
// =========================================================================
// REORDENAR PARTIDAS DENTRO DE UN MISMO DÍA O VELADA (v2.3)
// =========================================================================
function applySessionMatchReorder(orderedIdsByDate) {
  if (!orderedIdsByDate || typeof orderedIdsByDate !== 'object') return [];
  const byId = new Map((matchHistory || []).map((m) => [m.id, m]));
  const changedMatches = [];

  Object.entries(orderedIdsByDate).forEach(([dateIso, idList]) => {
    if (!Array.isArray(idList) || idList.length < 2) return;
    const groupMatches = idList.map((id) => byId.get(id)).filter(Boolean);
    if (groupMatches.length < 2) return;

    // Conserva los timestamps reales existentes del día ordenados ascendentemente
    // y garantiza separación mínima estricta de 1 segundo para desempatar siempre.
    const rawTimes = groupMatches
      .map((m) => Number(m.createdAtMs) || 0)
      .sort((a, b) => a - b);

    const fallbackBase = /^\d{4}-\d{2}-\d{2}$/.test(dateIso)
      ? new Date(`${dateIso}T12:00:00`).getTime()
      : Date.now();

    const monotonicTimes = [];
    for (let i = 0; i < rawTimes.length; i++) {
      let t = rawTimes[i] > 0 ? rawTimes[i] : (fallbackBase + i * 60000);
      if (i > 0 && t <= monotonicTimes[i - 1]) {
        t = monotonicTimes[i - 1] + 1000;
      }
      monotonicTimes.push(t);
    }

    groupMatches.forEach((m, idx) => {
      const nextTs = monotonicTimes[idx];
      if (Number(m.createdAtMs) !== nextTs) {
        m.createdAtMs = nextTs;
        changedMatches.push(m);
      }
    });
  });

  if (changedMatches.length === 0) return [];

  matchHistory.sort((a, b) => matchChronoKey(b).localeCompare(matchChronoKey(a)));
  syncUpdatedVeladaMatchesToSheets(changedMatches);
  if (uiState.activeTab === 'history') {
    updateHistoryDynamicRegion();
  } else {
    renderActiveTab();
  }
  return changedMatches;
}

function openSessionReorderModal(opts = {}) {
  const isVelada = opts.kind === 'velada' && Boolean(opts.veladaId);
  const dateIso = String(opts.dateIso || '');
  const veladaId = String(opts.veladaId || '');

  const rawMatches = (matchHistory || []).filter((m) => {
    if (isVelada) return String(m.meta?.veladaId || '') === veladaId;
    if (m.meta?.veladaId) return false;
    return normalizeDateToISO(m.date, m.createdAtMs) === dateIso;
  });

  if (rawMatches.length < 2) {
    showToast('Hace falta al menos 2 partidas para reordenar', 'neutral');
    return;
  }

  // Agrupa por fecha (en días normales es 1 grupo; en veladas multi-día protege cada fecha)
  const dateBucketsMap = new Map();
  const sortedChrono = [...rawMatches].sort((a, b) => matchChronoKey(a).localeCompare(matchChronoKey(b)));
  sortedChrono.forEach((m) => {
    const iso = normalizeDateToISO(m.date, m.createdAtMs);
    if (!dateBucketsMap.has(iso)) dateBucketsMap.set(iso, []);
    dateBucketsMap.get(iso).push(m);
  });

  const sections = Array.from(dateBucketsMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([iso, list]) => ({
      dateIso: iso,
      label: formatSessionDateLabel(iso),
      initialIds: list.map((m) => m.id),
      ids: list.map((m) => m.id),
      canReorder: list.length >= 2,
    }));

  const byId = new Map(sortedChrono.map((m) => [m.id, m]));
  const modalTitle = isVelada
    ? (opts.name || sortedChrono[0]?.meta?.veladaName || 'Velada')
    : formatSessionDateLabel(dateIso);
  const isMultiDate = sections.length > 1;

  const hasOrderChanged = () => sections.some((sec) => sec.ids.some((id, idx) => id !== sec.initialIds[idx]));

  const renderReorderModal = () => {
    const changed = hasOrderChanged();

    const sectionsHtml = sections.map((sec, sIdx) => {
      const total = sec.ids.length;
      return `
        <div class="space-y-2" data-reorder-section="${sIdx}">
          <div class="flex items-center justify-between gap-2 px-0.5">
            <span class="text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">
              ${isMultiDate ? `${esc(sec.label)} · ` : ''}Orden cronológico (${total}p)
            </span>
            ${sec.canReorder ? `
              <button type="button" data-reorder-invert="${sIdx}"
                class="btn-tap inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-black/[0.045] dark:bg-white/[0.08] text-[10px] font-bold text-inkMuted dark:text-white/70 hover:text-ink dark:hover:text-white"
                title="Invertir el orden completo">
                <span>⇅</span>
                <span>Invertir</span>
              </button>
            ` : ''}
          </div>

          <div class="space-y-1.5" data-reorder-list="${sIdx}">
            ${sec.ids.map((id, idx) => {
              const m = byId.get(id);
              if (!m) return '';
              const g = getGameById(m.gameId);
              const isCoop = getMatchScoringType(m) === 'coop';
              const hasSc = m.topScore !== null && m.topScore !== undefined && m.topScore !== '';
              const summaryTxt = isCoop
                ? (m.meta?.coopWon ? '✓ Superado' : '✕ Derrota')
                : `★ ${m.winnerLabel || '—'}${hasSc ? ` · ${m.topScore}p` : ''}`;
              const posLabel = idx === 0 ? '1.ª' : `${idx + 1}.ª`;

              return `
                <div class="reorder-match-card ${idx === 0 ? 'is-first' : ''}" data-reorder-row="${esc(id)}" data-sec="${sIdx}" data-idx="${idx}" style="--g-col:${g.color};">
                  ${sec.canReorder ? `
                    <span class="reorder-grip" data-reorder-handle="1" title="Arrastra para mover" aria-hidden="true">
                      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>
                    </span>
                  ` : ''}

                  <span class="reorder-pos-pill font-mono-num ${idx === 0 ? 'is-first' : ''}">${posLabel}</span>

                  <span class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                    style="background:${g.color}18; color:${g.color}; box-shadow: inset 0 0 0 1px ${g.color}28;">
                    ${gameIconSvg(g.icon, 'w-4 h-4')}
                  </span>

                  <div class="min-w-0 flex-1">
                    <div class="font-display text-xs font-extrabold text-ink dark:text-white truncate leading-tight">${esc(m.gameName)}</div>
                    <div class="text-[10.5px] font-medium text-inkMuted dark:text-white/55 truncate mt-0.5 leading-tight">
                      ${esc(summaryTxt)}${m.duration ? ` · ${m.duration}m` : ''}
                    </div>
                  </div>

                  ${sec.canReorder ? `
                    <div class="flex items-center gap-1 shrink-0">
                      <button type="button" data-reorder-move="up" data-sec="${sIdx}" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''}
                        class="btn-tap reorder-step-btn disabled:opacity-30" title="Mover antes" aria-label="Mover antes">
                        <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>
                      </button>
                      <button type="button" data-reorder-move="down" data-sec="${sIdx}" data-idx="${idx}" ${idx === total - 1 ? 'disabled' : ''}
                        class="btn-tap reorder-step-btn disabled:opacity-30" title="Mover después" aria-label="Mover después">
                        <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                      </button>
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }).join('');

    const bodyHtml = `
      <div class="space-y-3.5">
        <div class="reorder-hint-box">
          <span class="font-bold text-ink dark:text-white">De 1.ª jugada a última.</span>
          En Historial saldrá arriba la más reciente; en Resumen, PNG, rachas y Elo se aplicará este orden.
        </div>
        ${sectionsHtml}
      </div>
    `;

    openModal({
      title: 'Ordenar partidas',
      subtitle: `${modalTitle} · Arrastra o usa ↑ ↓`,
      bodyHtml,
      actions: [
        {
          label: 'Cancelar',
          keepOpen: true,
          onClick: () => {
            if (modalNavStack.length > 0) popModalHistory();
            else closeModal();
          },
        },
        {
          label: changed ? 'Guardar orden' : 'Listo',
          className: `btn-tap px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold ${changed ? 'bg-emeraldBrand text-white' : 'bg-pine dark:bg-emeraldBrand text-white'}`,
          keepOpen: true,
          onClick: () => {
            if (!hasOrderChanged()) {
              if (modalNavStack.length > 0) popModalHistory();
              else closeModal();
              return;
            }
            const mapByDate = {};
            sections.forEach((sec) => {
              if (sec.canReorder) mapByDate[sec.dateIso] = [...sec.ids];
            });
            const updated = applySessionMatchReorder(mapByDate);
            if (updated.length > 0) {
              try { if (navigator.vibrate) navigator.vibrate(10); } catch (err) {}
              showToast('Orden de partidas actualizado', 'success');
            }
            if (modalNavStack.length > 0) popModalHistory();
            else closeModal();
          },
        },
      ],
    });

    const bodyEl = document.getElementById('modal-body');
    if (!bodyEl) return;

    // Botones rápidos ↑ / ↓ e Invertir
    bodyEl.onclick = (e) => {
      const invBtn = e.target.closest('[data-reorder-invert]');
      if (invBtn) {
        const sIdx = Number(invBtn.dataset.reorderInvert);
        const sec = sections[sIdx];
        if (sec && sec.canReorder) {
          sec.ids.reverse();
          try { if (navigator.vibrate) navigator.vibrate(7); } catch (err) {}
          renderReorderModal();
        }
        return;
      }

      const mvBtn = e.target.closest('[data-reorder-move]');
      if (!mvBtn) return;
      const sIdx = Number(mvBtn.dataset.sec);
      const idx = Number(mvBtn.dataset.idx);
      const dir = mvBtn.dataset.reorderMove === 'up' ? -1 : 1;
      const sec = sections[sIdx];
      if (!sec) return;
      const targetIdx = idx + dir;
      if (targetIdx < 0 || targetIdx >= sec.ids.length) return;
      const tmp = sec.ids[idx];
      sec.ids[idx] = sec.ids[targetIdx];
      sec.ids[targetIdx] = tmp;
      try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
      renderReorderModal();
    };

    // Arrastre táctil y de puntero fluido desde el grip de 6 puntos (sin interferir con scroll)
    bodyEl.querySelectorAll('[data-reorder-handle]').forEach((handle) => {
      handle.addEventListener('pointerdown', (e) => {
        const rowEl = handle.closest('[data-reorder-row]');
        const listEl = handle.closest('[data-reorder-list]');
        if (!rowEl || !listEl) return;
        const sIdx = Number(rowEl.dataset.sec);
        const sec = sections[sIdx];
        if (!sec || !sec.canReorder) return;

        e.preventDefault();
        const pointerId = e.pointerId;
        try { handle.setPointerCapture(pointerId); } catch (err) {}

        let currentIdx = Number(rowEl.dataset.idx);
        let anchorY = e.clientY;
        rowEl.classList.add('is-dragging-row');
        try { if (navigator.vibrate) navigator.vibrate(8); } catch (err) {}

        const onMove = (ev) => {
          if (ev.pointerId !== pointerId) return;
          const dy = ev.clientY - anchorY;
          rowEl.style.transform = `translate3d(0, ${dy.toFixed(1)}px, 0) scale(1.015)`;

          const siblings = Array.from(listEl.children);
          const dragRect = rowEl.getBoundingClientRect();
          const dragMid = dragRect.top + dragRect.height / 2;

          let swapTargetIdx = -1;
          for (let j = 0; j < siblings.length; j++) {
            if (j === currentIdx) continue;
            const rect = siblings[j].getBoundingClientRect();
            const mid = rect.top + rect.height / 2;
            if (j < currentIdx && dragMid < mid) {
              swapTargetIdx = j;
              break;
            }
            if (j > currentIdx && dragMid > mid) {
              swapTargetIdx = j;
            }
          }

          if (swapTargetIdx >= 0 && swapTargetIdx !== currentIdx) {
            const movedId = sec.ids.splice(currentIdx, 1)[0];
            sec.ids.splice(swapTargetIdx, 0, movedId);

            const prevTop = rowEl.getBoundingClientRect().top;
            // Mueve los nodos hermanos alrededor de rowEl sin reparentar el nodo arrastrado (evita pointercancel en iOS Safari)
            if (swapTargetIdx < currentIdx) {
              for (let k = currentIdx - 1; k >= swapTargetIdx; k--) {
                listEl.insertBefore(siblings[k], rowEl.nextSibling);
              }
            } else {
              for (let k = currentIdx + 1; k <= swapTargetIdx; k++) {
                listEl.insertBefore(siblings[k], rowEl);
              }
            }
            const nextTop = rowEl.getBoundingClientRect().top;
            anchorY += (nextTop - prevTop);
            rowEl.style.transform = `translate3d(0, ${(ev.clientY - anchorY).toFixed(1)}px, 0) scale(1.015)`;

            currentIdx = swapTargetIdx;
            Array.from(listEl.children).forEach((child, k) => {
              child.dataset.idx = String(k);
              const pill = child.querySelector('.reorder-pos-pill');
              if (pill) {
                pill.textContent = k === 0 ? '1.ª' : `${k + 1}.ª`;
                pill.classList.toggle('is-first', k === 0);
              }
              child.classList.toggle('is-first', k === 0);
            });
            try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
          }
        };

        const onEnd = (ev) => {
          if (ev.pointerId !== undefined && ev.pointerId !== pointerId) return;
          try { handle.releasePointerCapture(pointerId); } catch (err) {}
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onEnd);
          window.removeEventListener('pointercancel', onEnd);
          rowEl.classList.remove('is-dragging-row');
          rowEl.style.transform = '';
          renderReorderModal();
        };

        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('pointerup', onEnd, { passive: true });
        window.addEventListener('pointercancel', onEnd, { passive: true });
      });
    });
  };

  renderReorderModal();
}
