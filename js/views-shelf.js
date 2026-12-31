// Ludoteca v5.3 — Módulo Ludoteca, Reglas, Valoraciones y Gestión de Juegos
// =========================================================================
// 13. TAB 4: LUDOTECA (ESTANTERÍA VISUAL + AÑADIR JUEGOS)
// =========================================================================
function getEnrichedShelfGames() {
  const scopeRes = typeof getStatsScopeResolution === 'function'
    ? getStatsScopeResolution()
    : { active: false, label: '', enabledKeysSet: null, filteredMatches: matchHistory };
  const isScopeActive = Boolean(scopeRes && scopeRes.active);
  const allowedKeysSet = isScopeActive && scopeRes.enabledKeysSet && scopeRes.enabledKeysSet.size > 0
    ? scopeRes.enabledKeysSet
    : null;
  const shelfProfiles = typeof getScopedShelfProfileCandidates === 'function'
    ? getScopedShelfProfileCandidates()
    : getShelfProfileCandidates();

  // Si había un perfil seleccionado fuera del grupo activo, vuelve a vista general del grupo
  if (!isShelfHomeMode() && allowedKeysSet && !allowedKeysSet.has(normName(uiState.shelfProfileKey))) {
    uiState.shelfProfileKey = SHELF_HOME_KEY;
  }

  const isHome = isShelfHomeMode();
  const activeProfile = getActiveShelfProfile();
  const baseMatches = isScopeActive ? (scopeRes.filteredMatches || []) : (matchHistory || []);

  const ownedGames = typeof getOwnedGames === 'function' ? getOwnedGames() : games;
  const enriched = ownedGames.map((g, origIdx) => {
    const gMatches = isHome
      ? baseMatches.filter((m) => m.gameId === g.id)
      : baseMatches.filter((m) =>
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
          if (highScore === null || (g.lowestWins ? sc < highScore : sc > highScore)) highScore = sc;
        }
      } else {
        const me = (m.players || []).find((p) => normName(p.name) === activeProfile.key);
        if (me && me.score !== null && me.score !== undefined && !isNaN(me.score)) {
          const sc = Number(me.score);
          if (highScore === null || (g.lowestWins ? sc < highScore : sc > highScore)) highScore = sc;
        }
      }
    });
    const raters = shelfProfiles
      .map((sp) => ({ key: sp.key, name: sp.name, color: sp.color, rating: getGameRatingFor(g, sp.key) }))
      .filter((r) => r.rating > 0);
    const ratingSpread = raters.length >= 2
      ? Number((Math.max(...raters.map((r) => r.rating)) - Math.min(...raters.map((r) => r.rating))).toFixed(1))
      : null;

    const avgInfo = isHome
      ? (typeof getScopedGameAverageRating === 'function' ? getScopedGameAverageRating(g, allowedKeysSet) : getGameAverageRating(g))
      : null;
    const rating = isHome ? avgInfo.avg : getGameRatingFor(g, activeProfile.key);
    const ratingLabel = isHome
      ? (avgInfo.count > 0 ? formatAverageRating(avgInfo.avg) : '')
      : (rating ? formatStarRating(rating) : '');
    const ratingTitle = isHome && raters.length > 0
      ? raters.map((r) => `${r.name} ★${formatStarRating(r.rating)}`).join(' · ')
      : '';
    const ratingCount = isHome ? avgInfo.count : (rating > 0 ? 1 : 0);
    const favorite = isHome
      ? (typeof isGameFavoriteByKeys === 'function' ? isGameFavoriteByKeys(g, allowedKeysSet) : isGameFavoriteByAny(g))
      : isGameFavoriteFor(g, activeProfile.key);
    return { g, origIdx, playCount, lastMatch, highScore, hasFourMermaids, rating, ratingCount, ratingLabel, ratingTitle, favorite, raters, ratingSpread };
  });

  const sharedRatedCount = enriched.filter((x) => x.ratingSpread !== null).length;
  if (uiState.shelfSort === 'disagreement' && (!isHome || sharedRatedCount === 0)) {
    uiState.shelfSort = 'default';
  }

  const q = (uiState.shelfSearch || '').trim().toLowerCase();
  const activeTags = Array.isArray(uiState.shelfTags) ? uiState.shelfTags.filter((id) => Boolean(getGameTagMeta(id))) : [];
  const list = enriched.filter(({ g, favorite, ratingSpread }) => {
    if (uiState.shelfSort === 'calc' && !g.quickCalc) return false;
    if (uiState.shelfSort === 'favorites' && !favorite) return false;
    if (uiState.shelfSort === 'disagreement' && ratingSpread === null) return false;
    const gTags = getGameTags(g);
    if (activeTags.length > 0 && !activeTags.every((tid) => gTags.includes(tid))) return false;
    if (!q) return true;
    const tagText = gTags.map((tid) => (getGameTagMeta(tid)?.label || '').toLowerCase()).join(' ');
    return g.name.toLowerCase().includes(q)
      || (g.tagline || '').toLowerCase().includes(q)
      || (g.rulesNotes || '').toLowerCase().includes(q)
      || tagText.includes(q);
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

  return { shelfProfiles, isHome, activeProfile, enriched, list, sharedRatedCount, q, activeTags, scopeRes, isScopeActive, allowedKeysSet, baseMatches };
}

function renderShelfCardHtml(item, { isHome, activeProfile }) {
  const { g, playCount, lastMatch, highScore, hasFourMermaids, rating, ratingLabel, ratingTitle, favorite, raters, ratingSpread } = item;
  const playersSpan = `${g.minPlayers || 1}${g.maxPlayers && g.maxPlayers !== (g.minPlayers || 1) ? `–${g.maxPlayers}` : ''}p`;
  const durSpan = `${g.defaultDuration || 30}m`;
  const isPerfect50 = Number(rating) >= 4.95;

  return `
    <article class="card-pro shelf-card anim-in ${isPerfect50 ? 'is-hall-50' : ''}" data-shelf-card-id="${esc(g.id)}" style="--g-col:${g.color};">
      <div class="shelf-card-rail" style="background: ${isPerfect50 ? `linear-gradient(90deg, ${g.color} 0%, ${g.color} 40%, #F59E0B 78%, #FDE047 100%)` : `linear-gradient(90deg, ${g.color}, ${g.color2 || g.color})`};"></div>
      <div class="shelf-card-body">
        <!-- Cabecera editorial limpia (título + píldoras arriba, subtítulo y telemetría anclados debajo) -->
        <div class="space-y-2">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5 min-w-0 flex-1">
              <button type="button" data-action="open-game-highscores" data-game-id="${esc(g.id)}"
                class="shelf-game-ico is-interactive btn-tap shrink-0"
                style="background:${g.color}18; color:${g.color}; box-shadow: inset 0 0 0 1px ${g.color}30;"
                title="Salón de Marcas · histórico de ${esc(g.name)}"
                aria-label="Ver Salón de Marcas de ${esc(g.name)}">
                ${gameIconSvg(g.icon, 'w-5 h-5')}
              </button>
              <h3 class="font-display text-[15px] font-bold text-ink dark:text-white leading-tight line-clamp-2 min-w-0">${esc(g.name)}</h3>
            </div>

            <!-- Píldora de valoración + contador + favorito -->
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" data-action="open-quick-rate" data-game-id="${esc(g.id)}"
                class="btn-tap shelf-rate-pill ${isPerfect50 ? 'is-perfect' : (ratingLabel ? 'is-rated' : '')}"
                title="${ratingLabel ? (ratingTitle || 'Toca para cambiar valoración') : 'Toca para puntuar este juego'}">
                <span class="star-glyph text-[11px] leading-none">${ratingLabel ? '★' : '☆'}</span>
                <span class="tabular-nums">${ratingLabel ? ratingLabel : 'Nota'}</span>
              </button>
              <span class="shelf-play-pill font-mono-num" title="${playCount} ${playCount === 1 ? 'partida' : 'partidas'}">${playCount}p</span>
              <button type="button" data-action="${isHome ? 'open-game-sheet' : 'toggle-favorite-game'}" data-game-id="${esc(g.id)}" ${isHome ? 'data-sheet-tab="sheet"' : ''}
                class="btn-tap shelf-fav-btn ${favorite ? 'is-fav' : ''}"
                title="${isHome ? 'Ver o editar favoritos y valoraciones por perfil' : (favorite ? `Quitar de favoritos (${esc(activeProfile.name)})` : `Marcar favorito (${esc(activeProfile.name)})`)}"
                aria-label="Favorito ${esc(g.name)}">
                <span class="star-glyph text-[13.5px] leading-none">${favorite ? '★' : '☆'}</span>
              </button>
            </div>
          </div>

          <div class="shelf-sub-bar">
            <span class="shelf-sub-tag">${esc(g.tagline || 'Juego de mesa')}</span>
            <span class="shelf-sub-specs font-mono-num">${playersSpan} · ${durSpan}</span>
          </div>

          ${(() => {
            const gTags = getGameTags(g).slice(0, 3);
            if (gTags.length === 0) return '';
            const activeSet = new Set(Array.isArray(uiState.shelfTags) ? uiState.shelfTags : []);
            return `
              <div class="shelf-tags-row no-scrollbar">
                ${gTags.map((tid) => renderGameTagPillHtml(tid, { interactive: true, active: activeSet.has(tid), compact: true })).join('')}
              </div>
            `;
          })()}
        </div>

        <!-- Tira de telemetría hairline (Última · Récord/Ganador) -->
        ${lastMatch ? `
          <div class="shelf-tele-strip">
            <div class="shelf-tele-cell">
              <span class="shelf-tele-lbl">Última</span>
              <span class="shelf-tele-val">${esc(formatDisplayDate(lastMatch.date, lastMatch.createdAtMs))}</span>
            </div>
            <div class="shelf-tele-cell is-right">
              <span class="shelf-tele-lbl">${hasFourMermaids || highScore !== null ? 'Récord' : 'Últ. ganador'}</span>
              <span class="shelf-tele-val ${hasFourMermaids || highScore !== null ? 'is-record' : ''}">
                ${hasFourMermaids ? '4 Sirenas' : (highScore !== null ? `${highScore} pts` : esc(lastMatch.winnerLabel))}
              </span>
            </div>
          </div>
        ` : `
          <div class="shelf-empty-strip">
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
                  <strong class="text-goldBrand dark:text-amber-300"><span class="star-glyph">★</span>${formatStarRating(r.rating)}</strong>
                </span>
              `).join('')}
            </div>
            <span class="font-mono-num px-2 py-0.5 rounded-lg text-[10px] font-bold shrink-0 ${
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

        <!-- Pie de acciones técnicas -->
        <div class="shelf-card-actions">
          <button type="button" data-action="quick-log-game" data-game-id="${esc(g.id)}"
            class="btn-tap shelf-act-primary">
            + Registrar
          </button>
          <button type="button" data-action="open-game-sheet" data-game-id="${esc(g.id)}"
            class="btn-tap shelf-act-btn" title="Chuleta de reglas y valoración">
            <svg class="w-3.5 h-3.5 text-emeraldBrand dark:text-emerald-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>
            <span>Reglas</span>
          </button>
          ${g.quickCalc ? `
            <button type="button" data-action="open-quick-calc-for" data-game-id="${esc(g.id)}" data-calc="${g.quickCalc}"
              class="btn-tap shelf-act-calc" style="--calc-col:${g.color};" title="Abrir marcador en vivo" aria-label="Calculadora de ${esc(g.name)}">
              <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2.5" width="16" height="19" rx="2.5"/><line x1="8" y1="7" x2="16" y2="7"/><circle cx="8.5" cy="12" r="0.9" fill="currentColor"/><circle cx="12" cy="12" r="0.9" fill="currentColor"/><circle cx="15.5" cy="12" r="0.9" fill="currentColor"/><circle cx="8.5" cy="16.5" r="0.9" fill="currentColor"/><circle cx="12" cy="16.5" r="0.9" fill="currentColor"/><circle cx="15.5" cy="16.5" r="0.9" fill="currentColor"/></svg>
              <span>Calc</span>
            </button>
          ` : ''}
        </div>
      </div>
    </article>
  `;
}

function buildShelfDynamicHtml() {
  const { isHome, activeProfile, list, q, activeTags } = getEnrichedShelfGames();
  const hasTagFilter = activeTags.length > 0;
  return list.length > 0
    ? list.map((item) => renderShelfCardHtml(item, { isHome, activeProfile })).join('')
    : `
      <div class="col-span-full card-pro rounded-[24px] border-dashed p-8 text-center">
        <p class="text-xs font-semibold text-inkMuted dark:text-white/60">
          ${uiState.shelfSort === 'favorites' && !q && !hasTagFilter
            ? (isHome ? 'Nadie ha marcado favoritos ★ todavía' : `${esc(activeProfile.name)} aún no ha marcado favoritos ★`)
            : hasTagFilter && !q
              ? 'Ningún juego combina todas esas mecánicas'
              : `No hay juegos que coincidan con "${esc(uiState.shelfSearch)}"`}
        </p>
      </div>
    `;
}

function updateShelfGridOnly() {
  const grid = document.getElementById('shelf-cards-grid');
  const summaryEl = document.getElementById('shelf-summary-block');
  if (summaryEl) {
    const hasTagsNow = Array.isArray(uiState.shelfTags) && uiState.shelfTags.length > 0;
    summaryEl.classList.toggle('hidden', Boolean((uiState.shelfSearch || '').trim()) || hasTagsNow);
  }
  if (grid) grid.innerHTML = buildShelfDynamicHtml();
  else renderShelfTab();
}

function getShelfSortOptions({ isHome, favTotal, sharedRatedCount }) {
  return [
    { val: 'default', label: 'Colección', short: 'Orden', desc: 'Orden original de tu ludoteca' },
    { val: 'favorites', label: `Favoritos${favTotal ? ` (${favTotal})` : ''}`, short: '★ Favs', desc: 'Solo juegos marcados con estrella', isFav: true },
    { val: 'rating', label: 'Mejor nota', short: 'Nota', desc: 'De mayor a menor valoración' },
    ...(isHome && sharedRatedCount > 0 ? [{ val: 'disagreement', label: 'Discrepancia', short: 'Discrep.', desc: 'Mayor diferencia de opinión en el grupo' }] : []),
    { val: 'most_played', label: 'Más jugados', short: 'Jugados', desc: 'Ordenados por número de partidas' },
    { val: 'az', label: 'Alfabético (A–Z)', short: 'A–Z', desc: 'Orden alfabético por título' },
    { val: 'calc', label: 'Con marcador', short: 'Calc', desc: 'Juegos con calculadora visual integrada' },
  ];
}

function openShelfSortPickerModal() {
  const { isHome, activeProfile, sharedRatedCount, allowedKeysSet } = getEnrichedShelfGames();
  const ownedShelfGames = typeof getOwnedGames === 'function' ? getOwnedGames() : games;
  const extShelfGames = typeof getExternalGames === 'function' ? getExternalGames() : [];
  const favTotal = ownedShelfGames.filter((g) => (isHome ? (typeof isGameFavoriteByKeys === 'function' ? isGameFavoriteByKeys(g, allowedKeysSet) : isGameFavoriteByAny(g)) : isGameFavoriteFor(g, activeProfile.key))).length;
  const opts = getShelfSortOptions({ isHome, favTotal, sharedRatedCount });
  const current = uiState.shelfSort || 'default';

  const bodyHtml = `
    <div class="space-y-1.5">
      ${opts.map((o) => {
        const isSel = current === o.val;
        const accent = o.isFav ? '#D97706' : '#227554';
        return `
          <button type="button" data-ssp-val="${esc(o.val)}"
            class="gfp-row btn-tap ${isSel ? 'is-selected' : ''}" style="--gf-col:${accent};">
            <span class="min-w-0 text-left">
              <span class="flex items-center gap-1.5 font-display text-xs sm:text-sm font-bold text-ink dark:text-white">
                ${o.isFav ? `<span class="star-glyph text-amber-500">★</span>` : ''}
                <span>${esc(o.label)}</span>
              </span>
              <span class="block text-[10.5px] text-inkMuted dark:text-white/55 mt-0.5">${esc(o.desc)}</span>
            </span>
            ${isSel ? `<span class="gfp-check" style="background:${accent};">✓</span>` : ''}
          </button>
        `;
      }).join('')}
    </div>
  `;

  openModal({
    title: 'Ordenar y filtrar ludoteca',
    subtitle: isHome ? 'Vista general de la colección' : `Perfil de ${activeProfile.name}`,
    bodyHtml,
    actions: [{ label: 'Cerrar' }],
  });

  const bodyEl = document.getElementById('modal-body');
  if (bodyEl) {
    bodyEl.onclick = (e) => {
      const btn = e.target.closest('[data-ssp-val]');
      if (!btn) return;
      uiState.shelfSort = btn.dataset.sspVal || 'default';
      try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
      closeModal();
      renderShelfTab();
    };
  }
}


function openShelfTagPickerModal() {
  const renderTagPicker = () => {
    const ownedGames = typeof getOwnedGames === 'function' ? getOwnedGames() : games;
    const activeTags = Array.isArray(uiState.shelfTags) ? uiState.shelfTags : [];
    const activeSet = new Set(activeTags);
    const counts = {};
    GAME_TAG_CATALOG.forEach((t) => { counts[t.id] = 0; });
    ownedGames.forEach((g) => {
      getGameTags(g).forEach((tid) => {
        if (counts[tid] !== undefined) counts[tid] += 1;
      });
    });

    const matchCount = ownedGames.filter((g) => {
      if (activeTags.length === 0) return true;
      const gt = getGameTags(g);
      return activeTags.every((tid) => gt.includes(tid));
    }).length;

    const bodyHtml = `
      <div class="space-y-3">
        <div class="flex items-center justify-between gap-2 px-0.5">
          <span class="text-[11px] font-semibold text-inkMuted dark:text-white/60">
            ${activeTags.length > 0
              ? `${activeTags.length} ${activeTags.length === 1 ? 'tipo activo' : 'tipos activos'} · <strong class="text-ink dark:text-white">${matchCount}</strong> ${matchCount === 1 ? 'juego' : 'juegos'}`
              : 'Combina 1 o más mecánicas para filtrar'}
          </span>
          ${activeTags.length > 0 ? `
            <button type="button" data-stp-clear="1" class="btn-tap text-[11px] font-extrabold text-coralBrand">
              Limpiar
            </button>
          ` : ''}
        </div>

        <div class="grid grid-cols-2 gap-2">
          ${GAME_TAG_CATALOG.map((tag) => {
            const isSel = activeSet.has(tag.id);
            const cnt = counts[tag.id] || 0;
            return `
              <button type="button" data-stp-tag="${esc(tag.id)}"
                class="stp-tag-card btn-tap ${isSel ? 'is-active' : ''} ${cnt === 0 ? 'opacity-50' : ''}"
                style="--mt-col:${tag.color}; --mt-txt-l:${tag.textLight}; --mt-txt-d:${tag.textDark};">
                <span class="flex items-center gap-2 min-w-0">
                  <span class="stp-tag-ico shrink-0">
                    ${gameIconSvg(tag.icon, 'w-3.5 h-3.5')}
                  </span>
                  <span class="font-display text-xs font-bold truncate">${esc(tag.label)}</span>
                </span>
                <span class="font-mono-num text-[10px] font-extrabold opacity-75 shrink-0">${cnt}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;

    openModal({
      title: 'Filtrar por tipo de juego',
      subtitle: 'Mecánicas y estilo de mesa',
      bodyHtml,
      actions: [
        ...(activeTags.length > 0 ? [{
          label: 'Ver todos',
          keepOpen: false,
          onClick: () => {
            uiState.shelfTags = [];
            renderShelfTab();
          },
        }] : []),
        {
          label: `Ver ${matchCount} ${matchCount === 1 ? 'juego' : 'juegos'}`,
          className: 'btn-tap px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-pine dark:bg-emeraldBrand text-white',
        },
      ],
    });

    const bodyEl = document.getElementById('modal-body');
    if (bodyEl) {
      bodyEl.onclick = (e) => {
        if (e.target.closest('[data-stp-clear]')) {
          uiState.shelfTags = [];
          try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
          renderShelfTab();
          renderTagPicker();
          return;
        }
        const btn = e.target.closest('[data-stp-tag]');
        if (!btn) return;
        const tid = btn.dataset.stpTag;
        if (!Array.isArray(uiState.shelfTags)) uiState.shelfTags = [];
        const i = uiState.shelfTags.indexOf(tid);
        if (i >= 0) uiState.shelfTags.splice(i, 1);
        else uiState.shelfTags.push(tid);
        try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
        renderShelfTab();
        renderTagPicker();
      };
    }
  };

  renderTagPicker();
}


// =========================================================================
// 13B. SALÓN DE MARCAS POR JUEGO (RECOPILACIÓN HISTÓRICA FILTRADA POR SYNC) — v1.2
// =========================================================================
function extractMatchPlayerBreakdown(match, playerName) {
  const targetK = normName(playerName);
  if (typeof extractRoundBreakdownModel === 'function' && getMatchBreakdownKind(match) === 'rounds') {
    const model = extractRoundBreakdownModel(match);
    if (model && model.rows.length > 0) {
      const pIdx = model.players.findIndex((p) => normName(p.name) === targetK);
      if (pIdx >= 0) {
        const pl = model.players[pIdx];
        const cells = model.rows
          .map((row) => ({ l: row.label, v: row.cells[pIdx]?.deltaText ?? '—' }))
          .filter((c) => c.v !== '—');
        if (cells.length > 0) {
          return { cells, tieNote: pl.subStat || '', cubos: 0 };
        }
      }
    }
  }
  const bd = match?.meta?.breakdown;
  if (!Array.isArray(bd) || bd.length === 0) return null;
  const entry = bd.find((b) => normName(b.jugador) === targetK);
  if (!entry) return null;
  const hasItems = Array.isArray(entry.items) && entry.items.length > 0;
  const cells = hasItems
    ? entry.items
    : [
        { l: 'Árboles', v: entry.arboles ?? 0 },
        { l: 'Montañas', v: entry.montanas ?? 0 },
        { l: 'Campos', v: entry.campos ?? 0 },
        { l: 'Edificios', v: entry.edificios ?? 0 },
        { l: 'Agua', v: entry.agua ?? 0 },
        { l: 'Animales', v: entry.animales ?? 0 },
        ...(entry.espiritu ? [{ l: 'Espíritu', v: entry.espiritu }] : []),
      ];
  return { cells, tieNote: entry.tieNote || '', cubos: !hasItems && entry.cubos ? entry.cubos : 0 };
}

function getGameEntryContextChip(match, playerObj, game) {
  const parts = [];
  if (playerObj?.tag) parts.push(String(playerObj.tag));
  if (game.extraType === 'harmonies' && match.meta?.boardSide) {
    parts.push(match.meta.boardSide === 'B' ? 'Cara B' : 'Cara A');
  } else if (game.extraType === 'tfm' && match.meta?.map) {
    parts.push(String(match.meta.map));
  } else if (match.meta?.winType) {
    parts.push(String(match.meta.winType));
  } else if (match.extraLabel && !playerObj?.tag) {
    parts.push(String(match.extraLabel));
  }
  const nPl = Array.isArray(match.players) ? match.players.length : 0;
  if (nPl === 1) parts.push('Solitario');
  return parts.filter(Boolean).slice(0, 2).join(' · ');
}

function openGameHighscoresModal(gameId) {
  const g = getGameById(gameId);
  if (!g) return;

  const scopeRes = typeof getStatsScopeResolution === 'function' ? getStatsScopeResolution() : { active: false, label: '', filteredMatches: matchHistory };
  const hasSyncScope = Boolean(scopeRes && scopeRes.active);
  let useSyncScope = hasSyncScope;
  let activeView = 'all'; // 'all' | 'pb'
  let visibleLimit = 20;
  let expandedRowId = '';

  const activeShelfProf = !isShelfHomeMode() ? getActiveShelfProfile() : null;
  const highlightKey = activeShelfProf ? activeShelfProf.key : '';

  const renderHall = () => {
    const allGameMatches = (matchHistory || []).filter((m) => m.gameId === g.id);
    const scopedGameMatches = hasSyncScope
      ? (scopeRes.filteredMatches || []).filter((m) => m.gameId === g.id)
      : allGameMatches;
    const pool = useSyncScope ? scopedGameMatches : allGameMatches;
    const isCoop = g.scoringType === 'coop';
    const isWinnerOnly = g.scoringType === 'winner_only';
    const isLowest = Boolean(g.lowestWins);

    const scopeBarHtml = hasSyncScope ? `
      <div class="ghs-scope-bar">
        <button type="button" data-ghs="scope" data-val="scope"
          class="btn-tap ghs-scope-btn ${useSyncScope ? 'is-active' : ''}">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>
          <span class="truncate">${esc(scopeRes.label || 'Grupo activo')}</span>
          <span class="font-mono-num text-[10px] opacity-70">(${scopedGameMatches.length}p)</span>
        </button>
        <button type="button" data-ghs="scope" data-val="all"
          class="btn-tap ghs-scope-btn ${!useSyncScope ? 'is-active' : ''}">
          <span>Todos</span>
          <span class="font-mono-num text-[10px] opacity-70">(${allGameMatches.length}p)</span>
        </button>
      </div>
    ` : '';

    // Empty state
    if (pool.length === 0) {
      const emptyHtml = `
        <div class="space-y-4">
          <div class="ghs-hero cover-sheen" style="--g-c1:${g.color}; --g-c2:${g.color2 || g.color};">
            <div class="ghs-hero-rail" style="background: linear-gradient(90deg, ${g.color}, ${g.color2 || g.color});"></div>
            <div class="cover-watermark">${gameIconSvg(g.icon, 'w-24 h-24')}</div>
            <div class="relative z-10 flex items-center gap-3">
              <div class="w-11 h-11 rounded-2xl bg-white/14 border border-white/20 flex items-center justify-center shrink-0 text-white">
                ${gameIconSvg(g.icon, 'w-6 h-6')}
              </div>
              <div class="min-w-0">
                <div class="font-mono-num text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-amber-300">Salón de Marcas</div>
                <div class="font-display text-lg font-extrabold text-white leading-tight truncate">${esc(g.name)}</div>
              </div>
            </div>
          </div>
          ${scopeBarHtml}
          <div class="p-6 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-dashed border-black/10 dark:border-white/12 text-center space-y-2">
            <div class="font-display text-sm font-extrabold text-ink dark:text-white">
              ${useSyncScope && allGameMatches.length > 0
                ? `Sin partidas de ${esc(g.name)} en «${esc(scopeRes.label)}»`
                : `Todavía no hay partidas de ${esc(g.name)}`}
            </div>
            <p class="text-xs text-inkMuted dark:text-white/55">
              ${useSyncScope && allGameMatches.length > 0
                ? `Cambia a «Todos» arriba para ver las ${allGameMatches.length} partidas globales.`
                : 'Registra tu primera partida para inaugurar el Salón de Marcas.'}
            </p>
          </div>
        </div>
      `;
      openModal({
        title: `Salón de Marcas`,
        subtitle: g.name,
        bodyHtml: emptyHtml,
        actions: [
          {
            label: '+ Registrar partida',
            className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
            onClick: () => {
              if (typeof selectDraftGame === 'function') {
                selectDraftGame(g.id, { cancelEdit: true });
              } else {
                draft.gameId = g.id;
                draft.duration = g.defaultDuration || 30;
                saveDraftLocal();
              }
              switchTab('log', { resetScroll: true });
            },
          },
          { label: 'Cerrar' },
        ],
      });
      const bEl = document.getElementById('modal-body');
      if (bEl) {
        bEl.onclick = (e) => {
          const el = e.target.closest('[data-ghs="scope"]');
          if (!el) return;
          useSyncScope = el.dataset.val === 'scope';
          visibleLimit = 20;
          expandedRowId = '';
          renderHall();
        };
      }
      return;
    }

    // ==================== MODO 1: COOPERATIVO (BITÁCORA DEL EQUIPO) ====================
    if (isCoop) {
      if (typeof ensureCoopUiStyles === 'function') ensureCoopUiStyles();
      const chronoDesc = [...pool].sort((a, b) => matchChronoKey(b).localeCompare(matchChronoKey(a)));
      const wins = chronoDesc.filter((m) => (m.players || []).some((p) => p.winner)).length;
      const winRate = Math.round((wins / chronoDesc.length) * 100);

      let kpi1 = { lbl: 'Éxito', val: `${winRate}%`, sub: `${wins}V / ${chronoDesc.length - wins}D`, cls: 'text-emerald-300' };
      let kpi2 = { lbl: 'Victorias', val: `${wins}`, sub: `de ${chronoDesc.length}`, cls: 'text-white' };
      let kpi3 = { lbl: 'Reto superado', val: '—', sub: 'Cooperativo', cls: 'text-amber-300 text-xs' };
      let campaignVisualHtml = '';

      if (g.extraType === 'the_crew') {
        const missionState = new Array(51).fill(0); // 0=pending, 1=stuck, 2=cleared
        let bestRun = 0;
        let maxCleared = 0;
        let jarvisPlays = 0;
        chronoDesc.forEach((m) => {
          if ((m.players || []).length === 2) jarvisPlays += 1;
          const won = (m.players || []).some((p) => p.winner);
          const mFrom = Number(m.meta?.missionFrom || m.meta?.missionTo) || 0;
          const mTo = Number(m.meta?.missionTo || m.meta?.missionFrom) || 0;
          if (!mFrom || !mTo) return;
          const lo = Math.max(1, Math.min(50, mFrom));
          const hi = Math.max(lo, Math.min(50, mTo));
          const clearedHere = won ? (hi - lo + 1) : Math.max(0, hi - lo);
          if (clearedHere > bestRun) bestRun = clearedHere;
          for (let n = lo; n <= hi; n++) {
            const isCleared = won || n < hi;
            if (isCleared) {
              missionState[n] = 2;
              if (n > maxCleared) maxCleared = n;
            } else if (missionState[n] === 0) {
              missionState[n] = 1;
            }
          }
        });
        const clearedCount = missionState.filter((s) => s === 2).length;
        const pct = Math.round((clearedCount / 50) * 100);
        let clearedTasks = 0;
        let clearedChals = 0;
        for (let n = 1; n <= 50; n++) {
          if (missionState[n] === 2) {
            const t = typeof getTheCrewMissionTaskCount === 'function' ? getTheCrewMissionTaskCount(n) : 0;
            if (t > 0) clearedTasks += t;
            else clearedChals += 1;
          }
        }
        const totalCampTasks = typeof THE_CREW_TOTAL_TASKS === 'number' ? THE_CREW_TOTAL_TASKS : 198;
        const totalCampChals = typeof THE_CREW_TOTAL_CHALLENGES === 'number' ? THE_CREW_TOTAL_CHALLENGES : 12;

        let nextM = 0;
        for (let n = 1; n <= 50; n++) {
          if (missionState[n] !== 2) { nextM = n; break; }
        }
        kpi1 = { lbl: 'Campaña', val: `${pct}%`, sub: `${clearedCount} / 50 mis.`, cls: 'text-emerald-300' };
        kpi2 = { lbl: 'Éxito', val: `${winRate}%`, sub: `${wins}V / ${chronoDesc.length - wins}D`, cls: 'text-white' };
        kpi3 = { lbl: nextM ? 'Siguiente' : 'Estado', val: nextM ? `M${nextM}` : '50/50', sub: bestRun > 1 ? `Récord ${bestRun} seg.` : (maxCleared ? `Máx. M${maxCleared}` : 'Sin misiones'), cls: 'text-amber-300' };

        const orbitIconHtml = typeof LMOD_SVG_ORBIT !== 'undefined'
          ? LMOD_SVG_ORBIT
          : `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 18.5C5 13 12.5 16 12.5 11.5C12.5 7 18.5 9.5 18.5 5.5" stroke-dasharray="2.4 2.4"/><circle cx="5" cy="18.5" r="2.2" fill="currentColor" stroke="none"/><circle cx="12.5" cy="11.5" r="2.1" fill="currentColor" stroke="none"/><path d="M18.5 2.2l.95 2.35 2.35.95-2.35.95-.95 2.35-.95-2.35-2.35-.95 2.35-.95.95-2.35Z" fill="currentColor" stroke="none"/></svg>`;

        campaignVisualHtml = `
          <div class="cbd-card space-y-2.5">
            <div class="cbd-sec-lbl font-mono-num" style="margin-bottom:2px;">
              <span>Mapa de campaña · 50 misiones</span>
              <button type="button" data-ghs="open-crew-map" data-mission="${nextM || maxCleared || 1}" class="btn-tap crew-map-btn">
                ${orbitIconHtml}
                <span>Mapa orbital</span>
              </button>
            </div>
            <div class="cbd-prog-track">
              <div class="cbd-prog-fill" style="width:${pct}%; background:linear-gradient(90deg,#38BDF8,#6366F1,#10B981);"></div>
            </div>
            <div class="crew-grid-50">
              ${Array.from({ length: 50 }, (_, idx) => {
                const n = idx + 1;
                const st = missionState[n];
                const tCnt = typeof getTheCrewMissionTaskCount === 'function' ? getTheCrewMissionTaskCount(n) : 0;
                const isChal = tCnt === 0;
                const cls = st === 2
                  ? (isChal ? 'is-done-chal' : 'is-done')
                  : (st === 1
                      ? 'is-stuck'
                      : (n === nextM
                          ? (isChal ? 'is-next-chal' : 'is-next')
                          : (isChal ? 'is-pending-chal' : '')));
                const taskMeta = tCnt > 0 ? `${tCnt} ${tCnt === 1 ? 'tarea' : 'tareas'}` : 'Reto especial';
                return `<button type="button" data-ghs="open-crew-map" data-mission="${n}" class="crew-cell font-mono-num ${cls}" title="Misión ${n} · ${taskMeta}${st === 2 ? ' · Superada' : (st === 1 ? ' · Fallida' : (n === nextM ? ' · Siguiente' : ''))}">${n}</button>`;
              }).join('')}
            </div>
            <div class="pt-1.5 border-t border-black/[0.06] dark:border-white/[0.07] flex items-center justify-between gap-2 flex-wrap">
              <div class="flex items-center flex-wrap gap-1.5">
                <span class="cbd-pill-crew-task font-mono-num"><span class="crew-key-dot" style="background:#10B981;"></span>Tareas: ${clearedTasks}/${totalCampTasks}</span>
                <span class="cbd-pill-crew-chal font-mono-num"><span class="crew-key-dot" style="background:#8B5CF6;"></span>Retos: ${clearedChals}/${totalCampChals}</span>
              </div>
              <span class="font-mono-num text-[9.5px] font-bold text-inkMuted/75 dark:text-white/40">Toca cualquier misión</span>
            </div>
            ${jarvisPlays > 0 ? `
              <div class="pt-0.5 flex items-center justify-between text-[10.5px] font-semibold text-inkMuted dark:text-white/55">
                <span>Sesiones con Jarvis (2p): <strong class="font-mono-num text-ink dark:text-white">${jarvisPlays}</strong></span>
                <span>Tripulación 3–5p: <strong class="font-mono-num text-ink dark:text-white">${chronoDesc.length - jarvisPlays}</strong></span>
              </div>
            ` : ''}
          </div>
        `;
      } else if (g.extraType === 'take_time') {
        const camp = typeof computeTakeTimeCampaignState === 'function'
          ? computeTakeTimeCampaignState(chronoDesc)
          : null;
        const cleared = camp ? camp.clearedCount : 0;
        const pct = camp ? camp.pct : 0;
        const nextCh = camp ? camp.nextClock.chapter : 1;
        const nextCl = camp ? camp.nextClock.clock : 1;
        const allDone = cleared >= 40;

        kpi1 = { lbl: 'Relojes', val: `${pct}%`, sub: `${cleared} / 40`, cls: 'text-emerald-300' };
        kpi2 = { lbl: 'Éxito', val: `${winRate}%`, sub: `${wins}V / ${chronoDesc.length - wins}D`, cls: 'text-white' };
        kpi3 = { lbl: allDone ? 'Estado' : 'Siguiente', val: allDone ? '40/40' : `Cap. ${nextCh}`, sub: allDone ? '10 sobres' : `Reloj ${nextCl}`, cls: 'text-amber-300' };

        const envelopes2x5Html = (typeof TAKE_TIME_CHAPTERS !== 'undefined' ? TAKE_TIME_CHAPTERS : Array.from({ length: 10 }, (_, k) => ({ num: k + 1, roman: String(k + 1) }))).map((ch, chIdx) => {
          const clocks4 = camp ? camp.byClock.slice(chIdx * 4, chIdx * 4 + 4) : [];
          const doneCnt = clocks4.filter((c) => c.cleared).length;
          const hasStuck = clocks4.some((c) => c.stuck);
          const isSealed = doneCnt === 4;
          const hasNext = clocks4.some((c) => !c.cleared && c.idx === camp?.nextIdx);
          const focusCl = clocks4.find((c) => !c.cleared) || clocks4[3] || { idx: chIdx * 4 };
          const dialHtml = typeof renderTakeTimeQuarterClockSvg === 'function'
            ? renderTakeTimeQuarterClockSvg(clocks4, ch.roman, { size: 40, nextClockIdx: camp ? camp.nextIdx : 0 })
            : '';
          const stBadge = isSealed
            ? `<span class="tt-env-st is-done font-mono-num">✓ 4/4</span>`
            : (hasStuck
                ? `<span class="tt-env-st is-stuck font-mono-num">✕ ${doneCnt}/4</span>`
                : (hasNext
                    ? `<span class="tt-env-st is-next font-mono-num">${doneCnt}/4</span>`
                    : `<span class="tt-env-st font-mono-num">${doneCnt}/4</span>`));
          return `
            <button type="button" data-ghs="open-tt-atlas" data-clock-idx="${focusCl.idx}"
              class="btn-tap tt-env-tile ${isSealed ? 'is-sealed' : ''} ${hasNext && !isSealed ? 'is-next-env' : ''}">
              <span class="tt-env-flap" aria-hidden="true"></span>
              ${dialHtml}
              <div class="min-w-0 flex-1 text-left relative z-10">
                <div class="font-display text-xs font-extrabold text-ink dark:text-white leading-tight truncate">Capítulo ${ch.num}</div>
                <div class="mt-1 flex items-center gap-1">${stBadge}</div>
              </div>
            </button>
          `;
        }).join('');

        campaignVisualHtml = `
          <div class="cbd-card space-y-2.5">
            <div class="cbd-sec-lbl font-mono-num" style="margin-bottom:2px;">
              <span>10 Sobres · ${cleared}/40 (${pct}%)</span>
              <button type="button" data-ghs="open-tt-atlas" data-clock-idx="${camp ? camp.nextIdx : 0}" class="btn-tap tt-sobres-btn">
                ${gameIconSvg('clock', 'w-3 h-3')}
                <span>10 Sobres</span>
              </button>
            </div>
            <div class="cbd-prog-track">
              <div class="cbd-prog-fill" style="width:${pct}%; background:linear-gradient(90deg,#D49A2A,#10B981);"></div>
            </div>
            <div class="grid grid-cols-2 gap-2">
              ${envelopes2x5Html}
            </div>
          </div>
        `;
      } else if (g.extraType === 'themind') {
        const buckets = [
          { label: '2 jugadores', minP: 1, maxP: 2, goal: 12, maxLvl: 0, plays: 0, wins: 0 },
          { label: '3 jugadores', minP: 3, maxP: 3, goal: 10, maxLvl: 0, plays: 0, wins: 0 },
          { label: '4 jugadores', minP: 4, maxP: 9, goal: 8,  maxLvl: 0, plays: 0, wins: 0 },
        ];
        let absMaxLvl = 0;
        let blindWins = 0;
        chronoDesc.forEach((m) => {
          const nPl = (m.players || []).length || 2;
          const lvl = Number(m.meta?.level) || 0;
          const won = (m.players || []).some((p) => p.winner);
          if (lvl > absMaxLvl) absMaxLvl = lvl;
          if (won && m.meta?.blindMode) blindWins += 1;
          const b = buckets.find((x) => nPl >= x.minP && nPl <= x.maxP) || buckets[0];
          b.plays += 1;
          if (won) b.wins += 1;
          if (lvl > b.maxLvl) b.maxLvl = lvl;
        });
        const conquered = buckets.filter((b) => b.wins > 0 || b.maxLvl >= b.goal).length;
        kpi1 = { lbl: 'Éxito', val: `${winRate}%`, sub: `${wins}V / ${chronoDesc.length - wins}D`, cls: 'text-emerald-300' };
        kpi2 = { lbl: 'Máx. nivel', val: absMaxLvl ? `Nv.${absMaxLvl}` : '—', sub: blindWins > 0 ? `${blindWins} a ciegas` : 'Récord mesa', cls: 'text-white' };
        kpi3 = { lbl: 'Retos', val: `${conquered}/3`, sub: '2p · 3p · 4p', cls: 'text-amber-300' };

        campaignVisualHtml = `
          <div class="cbd-card space-y-2.5">
            <div class="cbd-sec-lbl font-mono-num">
              <span>Récord por tamaño de mesa</span>
              <span>Meta 12 · 10 · 8</span>
            </div>
            <div class="space-y-2.5">
              ${buckets.map((b) => {
                const pct = Math.min(100, Math.round((b.maxLvl / b.goal) * 100));
                const done = b.wins > 0 || b.maxLvl >= b.goal;
                return `
                  <div class="space-y-1">
                    <div class="flex items-center justify-between gap-2 text-xs">
                      <span class="font-bold text-ink dark:text-white flex items-center gap-1.5">
                        <span>${b.label}</span>
                        ${done ? `<span class="px-1.5 py-0.5 rounded-md bg-emeraldBrand/14 text-emeraldBrand dark:text-emerald-300 font-mono-num text-[9.5px] font-extrabold">✓ Superado</span>` : ''}
                      </span>
                      <span class="font-mono-num text-[11px] font-extrabold text-inkMuted dark:text-white/65">
                        ${b.plays > 0 ? `Nv.${b.maxLvl}/${b.goal} · ${b.plays}p` : 'Sin partidas'}
                      </span>
                    </div>
                    <div class="cbd-prog-track">
                      <div class="cbd-prog-fill" style="width:${b.plays > 0 ? Math.max(6, pct) : 0}%; background:${done ? '#10B981' : '#0F766E'};"></div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      } else if (g.extraType === 'pandemic' || g.extraType === 'sky_team') {
        const isSky = g.extraType === 'sky_team';
        const levels = !isSky
          ? [
              { id: '4 Epidemias', label: '4 Epidemias', sub: 'Iniciación', col: '#16A34A' },
              { id: '5 Epidemias', label: '5 Epidemias', sub: 'Estándar',   col: '#D97706' },
              { id: '6 Epidemias', label: '6 Epidemias', sub: 'Heroico',    col: '#DC2626' },
            ]
          : [
              { id: 'Verde',    label: 'Verde',    sub: 'Iniciación', col: '#16A34A' },
              { id: 'Amarillo', label: 'Amarillo', sub: 'Intermedio', col: '#D97706' },
              { id: 'Rojo',     label: 'Rojo',     sub: 'Difícil',    col: '#DC2626' },
              { id: 'Negro',    label: 'Negro',    sub: 'Experto',    col: '#334155' },
            ];
        const statsByLvl = levels.map((lv) => {
          const sub = chronoDesc.filter((m) => normName(m.meta?.playMode || '') === normName(lv.id));
          const w = sub.filter((m) => (m.players || []).some((p) => p.winner)).length;
          return { ...lv, plays: sub.length, wins: w, wr: sub.length ? Math.round((w / sub.length) * 100) : 0 };
        });

        const lossReasons = {};
        const roleStats = {};
        const skySeatStats = {};
        const eradByColor = {};
        const conqueredIatas = new Set();
        const attemptedIatas = new Set();
        const airportStatsByIata = {};

        chronoDesc.forEach((m) => {
          const won = (m.players || []).some((p) => p.winner);
          if (isSky && typeof getSkyTeamAirportMeta === 'function') {
            const apRes = getSkyTeamAirportMeta(m.meta?.airport || '', m.meta?.playMode || '');
            if (apRes && !apRes.isGeneric && apRes.iata) {
              attemptedIatas.add(apRes.iata);
              if (won) conqueredIatas.add(apRes.iata);
              if (!airportStatsByIata[apRes.iata]) airportStatsByIata[apRes.iata] = { plays: 0, wins: 0 };
              airportStatsByIata[apRes.iata].plays += 1;
              if (won) airportStatsByIata[apRes.iata].wins += 1;
            }
          }
          if (!isSky && Array.isArray(m.meta?.eradicatedColors)) {
            m.meta.eradicatedColors.forEach((cid) => {
              if (cid) eradByColor[cid] = (eradByColor[cid] || 0) + 1;
            });
          }
          if (!won) {
            const listIncs = isSky && Array.isArray(m.meta?.incidents) && m.meta.incidents.length > 0
              ? m.meta.incidents
              : (m.meta?.lossReason ? String(m.meta.lossReason).split(',').map((s) => s.trim()).filter(Boolean) : []);
            listIncs.forEach((rs) => { lossReasons[rs] = (lossReasons[rs] || 0) + 1; });
          }
          (m.players || []).forEach((p) => {
            const tag = String(p.tag || '').trim();
            if (!tag) return;
            if (!isSky) {
              if (!roleStats[tag]) roleStats[tag] = { name: tag, plays: 0, wins: 0 };
              roleStats[tag].plays += 1;
              if (won) roleStats[tag].wins += 1;
            } else {
              const nt = normName(tag);
              if (nt === 'piloto' || nt === 'copiloto') {
                const seatLbl = nt === 'piloto' ? 'Piloto' : 'Copiloto';
                const sk = `${normName(p.name)}_${nt}`;
                if (!skySeatStats[sk]) skySeatStats[sk] = { name: p.name, seat: seatLbl, plays: 0, wins: 0 };
                skySeatStats[sk].plays += 1;
                if (won) skySeatStats[sk].wins += 1;
              }
            }
          });
        });

        const topLoss = Object.entries(lossReasons).sort((a, b) => b[1] - a[1]);
        const conqueredCount = statsByLvl.filter((x) => x.wins > 0).length;
        const hardestConquered = [...statsByLvl].reverse().find((x) => x.wins > 0)?.label || '—';

        const allOfficialAirports = isSky && typeof SKY_TEAM_AIRPORT_META !== 'undefined'
          ? SKY_TEAM_AIRPORT_META.map((ap) => {
              const lv = levels.find((l) => l.id === ap.diff);
              const st = airportStatsByIata[ap.iata] || { plays: 0, wins: 0 };
              return { ...ap, col: lv?.col || '#0284C7', done: conqueredIatas.has(ap.iata), plays: st.plays, wins: st.wins };
            })
          : [];
        const airDoneCount = allOfficialAirports.filter((a) => a.done).length;

        kpi1 = { lbl: 'Éxito', val: `${winRate}%`, sub: `${wins}V / ${chronoDesc.length - wins}D`, cls: 'text-emerald-300' };
        kpi2 = isSky && airDoneCount > 0
          ? { lbl: 'Aeropuertos', val: `${airDoneCount}/${allOfficialAirports.length}`, sub: 'Conquistados', cls: 'text-white' }
          : { lbl: 'Conquistado', val: `${conqueredCount}/${levels.length}`, sub: isSky ? 'Niveles' : 'Dificultades', cls: 'text-white' };
        const hardestKpi = hardestConquered.replace(/\s+Epidemias$/i, ' Epid.');
        kpi3 = { lbl: 'Máx. reto', val: hardestKpi, sub: 'Superado', cls: 'text-amber-300 text-xs truncate' };

        const rolesList = Object.values(roleStats).sort((a, b) => b.plays - a.plays);
        const skyCrewList = Object.values(skySeatStats).sort((a, b) => (a.seat === 'Piloto' ? -1 : 1) - (b.seat === 'Piloto' ? -1 : 1) || b.plays - a.plays);

        campaignVisualHtml = `
          <div class="cbd-card space-y-2.5">
            <div class="cbd-sec-lbl font-mono-num">
              <span>${isSky ? 'Niveles de pista' : 'Escalera de dificultad'}</span>
              <span>${conqueredCount}/${levels.length} conquistados</span>
            </div>
            <div class="space-y-2">
              ${statsByLvl.map((lv) => `
                <div class="space-y-1">
                  <div class="flex items-center justify-between gap-2 text-xs">
                    <span class="font-bold text-ink dark:text-white flex items-center gap-1.5">
                      <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${lv.col};"></span>
                      <span>${esc(lv.label)}</span>
                      <span class="text-[10px] font-semibold text-inkMuted dark:text-white/45">${lv.sub}</span>
                      ${lv.wins > 0 ? `<span class="inline-flex items-center justify-center w-4 h-4 rounded-md bg-emeraldBrand/14 text-emeraldBrand dark:text-emerald-300">${typeof LMOD_SVG_CHECK !== 'undefined' ? LMOD_SVG_CHECK : '✓'}</span>` : ''}
                    </span>
                    <span class="font-mono-num text-[11px] font-extrabold text-inkMuted dark:text-white/65">
                      ${lv.plays > 0 ? `${lv.wins}/${lv.plays} (${lv.wr}%)` : '—'}
                    </span>
                  </div>
                  <div class="cbd-prog-track">
                    <div class="cbd-prog-fill" style="width:${lv.wr > 0 ? Math.max(6, lv.wr) : 0}%; background:${lv.col};"></div>
                  </div>
                </div>
              `).join('')}
            </div>

            ${isSky && allOfficialAirports.length > 0 ? `
              <div class="pt-2 border-t border-black/[0.06] dark:border-white/[0.07] space-y-2">
                <div class="cbd-sec-lbl font-mono-num" style="margin-bottom:0;">
                  <span>Mapa de rutas · Aeropuertos</span>
                  <span class="${airDoneCount > 0 ? 'text-emeraldBrand dark:text-emerald-300' : ''}">${airDoneCount}/${allOfficialAirports.length}</span>
                </div>
                ${typeof renderSkyTeamRoutesMapSvg === 'function' ? renderSkyTeamRoutesMapSvg(conqueredIatas, attemptedIatas, airportStatsByIata) : ''}
                <div class="sky-ap-grid">
                  ${allOfficialAirports.map((ap) => {
                    const statusTxt = ap.done
                      ? `Conquistado${ap.plays > 0 ? ` (${ap.wins}/${ap.plays})` : ''}`
                      : (ap.plays > 0 ? `Intentado (${ap.wins}/${ap.plays})` : 'Pendiente');
                    const note = `${ap.city} (${ap.iata}) · ${ap.rwy} · ${ap.feat} · ${statusTxt}`;
                    return `
                      <button type="button" data-sky-ap="${esc(ap.iata)}" data-sky-ap-note="${esc(note)}" data-sky-ap-name="${esc(ap.name)}" data-sky-ap-diff="${esc(ap.diff)}" class="sky-ap-chip ${ap.done ? 'is-done' : ''}">
                        <span class="flex items-center gap-1.5 min-w-0">
                          <span class="w-2 h-2 rounded-full shrink-0" style="background:${ap.col};"></span>
                          <span class="truncate">${esc(ap.city)}</span>
                        </span>
                        <span class="inline-flex items-center gap-1 font-mono-num text-[9.5px] font-extrabold shrink-0">
                          ${ap.done && typeof LMOD_SVG_CHECK !== 'undefined' ? LMOD_SVG_CHECK : ''}
                          <span>${esc(ap.iata)}</span>
                        </span>
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            ` : ''}

            ${isSky && skyCrewList.length > 0 ? `
              <div class="pt-2 border-t border-black/[0.06] dark:border-white/[0.07] space-y-2">
                <div class="cbd-sec-lbl font-mono-num" style="margin-bottom:0;">
                  <span>Tripulación en cabina</span>
                  <span>Piloto · Copiloto</span>
                </div>
                <div class="pand-dossier-grid ${skyCrewList.length === 1 ? 'is-single' : ''}">
                  ${skyCrewList.map((pl) => {
                    const isCop = pl.seat === 'Copiloto';
                    const pCol = isCop ? '#D97706' : '#0284C7';
                    const pWr = Math.round((pl.wins / Math.max(1, pl.plays)) * 100);
                    const pSvg = typeof renderSkyTeamRoleSvg === 'function' ? renderSkyTeamRoleSvg(pl.seat, 34) : '';
                    return `
                      <div class="pand-dossier-card" style="--r-col:${pCol}; padding:6px 8px 6px 6px;">
                        <span class="pand-portrait" style="width:36px;height:36px;border-radius:10px;" aria-hidden="true">${pSvg}</span>
                        <div class="min-w-0 flex-1">
                          <div class="text-[11px] font-extrabold text-ink dark:text-white leading-tight truncate">${esc(pl.name)}</div>
                          <div class="font-mono-num text-[9px] font-extrabold uppercase leading-tight mt-0.5" style="color:${pCol};">${pl.seat}</div>
                          <div class="font-mono-num text-[9.5px] font-bold text-inkMuted dark:text-white/60 leading-tight mt-0.5">${pl.wins}/${pl.plays} · ${pWr}%</div>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            ` : ''}

            ${!isSky ? (() => {
              const disMap = (typeof PANDEMIC_DISEASES !== 'undefined' ? PANDEMIC_DISEASES : [
                { id: 'blue', label: 'Azul', col: '#2563EB' },
                { id: 'yellow', label: 'Amarilla', col: '#D97706' },
                { id: 'black', label: 'Negra', col: '#334155' },
                { id: 'red', label: 'Roja', col: '#DC2626' },
              ]);
              const totalErads = disMap.reduce((s, d) => s + (eradByColor[d.id] || 0), 0);
              return `
                <div class="pt-2 border-t border-black/[0.06] dark:border-white/[0.07] space-y-2">
                  <div class="cbd-sec-lbl font-mono-num" style="margin-bottom:0;">
                    <span>Registro de erradicaciones</span>
                    <span class="${totalErads > 0 ? 'text-emeraldBrand dark:text-emerald-300' : 'text-inkMuted dark:text-white/50'}">${totalErads} total</span>
                  </div>
                  <div class="pand-erad-strip">
                    ${disMap.map((d) => {
                      const cnt = eradByColor[d.id] || 0;
                      const eradIco = typeof LMOD_SVG_ERAD !== 'undefined' ? LMOD_SVG_ERAD : `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><circle cx="12" cy="12" r="9"/><path d="M5.64 5.64 18.36 18.36"/></svg>`;
                      return `
                        <div class="pand-erad-tile ${cnt > 0 ? 'has-cnt' : ''}" style="--v-col:${d.col};">
                          <span class="pand-erad-dot" aria-hidden="true">${cnt > 0 ? eradIco : ''}</span>
                          <span class="text-[10px] font-extrabold text-ink dark:text-white leading-tight">${d.label}</span>
                          <span class="font-mono-num text-[10px] font-extrabold ${cnt > 0 ? 'text-emeraldBrand dark:text-emerald-300' : 'text-inkMuted/60 dark:text-white/35'}">${cnt > 0 ? `×${cnt}` : '0'}</span>
                        </div>
                      `;
                    }).join('')}
                  </div>
                </div>
              `;
            })() : ''}

            ${!isSky && rolesList.length > 0 ? `
              <div class="pt-2 border-t border-black/[0.06] dark:border-white/[0.07] space-y-2">
                <div class="cbd-sec-lbl font-mono-num" style="margin-bottom:0;">
                  <span>Especialistas CDC</span>
                  <span>${rolesList.length}/7 usados</span>
                </div>
                <div class="pand-dossier-grid ${rolesList.length === 1 ? 'is-single' : ''}">
                  ${rolesList.map((rl) => {
                    const rMeta = typeof getPandemicRoleMeta === 'function' ? getPandemicRoleMeta(rl.name) : null;
                    const rCol = rMeta ? rMeta.col : (typeof getPlayerTagColor === 'function' ? getPlayerTagColor(rl.name, 'pandemic') : '#0369A1');
                    const rSvg = typeof renderPandemicRoleSvg === 'function' ? renderPandemicRoleSvg(rl.name, 34) : '';
                    const rWr = Math.round((rl.wins / Math.max(1, rl.plays)) * 100);
                    return `
                      <div class="pand-dossier-card" style="--r-col:${rCol}; padding:6px 8px 6px 6px;">
                        <span class="pand-portrait" style="width:36px;height:36px;border-radius:10px;" aria-hidden="true">${rSvg}</span>
                        <div class="min-w-0 flex-1">
                          <div class="text-[11px] font-extrabold text-ink dark:text-white leading-tight truncate">${esc(rMeta ? rMeta.short : rl.name)}</div>
                          <div class="font-mono-num text-[10px] font-extrabold leading-tight mt-0.5" style="color:${rCol};">${rl.wins}/${rl.plays} · ${rWr}%</div>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            ` : ''}

            ${topLoss.length > 0 ? `
              <div class="pt-2 border-t border-black/[0.06] dark:border-white/[0.07] flex items-center flex-wrap gap-1.5">
                <span class="font-mono-num text-[9.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/45">${isSky ? 'Fallos cabina:' : 'Causas derrota:'}</span>
                ${topLoss.map(([rs, cnt]) => `<span class="px-2 py-0.5 rounded-lg bg-coralBrand/10 text-coralBrand font-mono-num text-[10px] font-bold">${esc(rs)} ×${cnt}</span>`).join('')}
              </div>
            ` : ''}
          </div>
        `;
      } else {
        const byMode = {};
        chronoDesc.forEach((m) => {
          const lbl = String(m.meta?.playMode || m.extraLabel || 'Estándar').trim() || 'Estándar';
          const won = (m.players || []).some((p) => p.winner);
          if (!byMode[lbl]) byMode[lbl] = { label: lbl, plays: 0, wins: 0 };
          byMode[lbl].plays += 1;
          if (won) byMode[lbl].wins += 1;
        });
        const modeRows = Object.values(byMode).sort((a, b) => b.plays - a.plays);
        kpi3.val = modeRows.find((r) => r.wins > 0)?.label || '—';
        if (modeRows.length > 0) {
          campaignVisualHtml = `
            <div class="flex flex-wrap gap-1.5">
              ${modeRows.map((mr) => `
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.07] dark:border-white/10 text-[11px] font-bold text-ink dark:text-white">
                  <span>${esc(mr.label)}</span>
                  <span class="font-mono-num text-[10px] ${mr.wins > 0 ? 'text-emeraldBrand dark:text-emerald-400' : 'text-inkMuted dark:text-white/50'}">${mr.wins}/${mr.plays}</span>
                </span>
              `).join('')}
            </div>
          `;
        }
      }

      const isCrewBitacora = g.extraType === 'the_crew';
      const isPandBitacora = g.extraType === 'pandemic';
      const isSkyBitacora = g.extraType === 'sky_team';
      const isTakeTimeBitacora = g.extraType === 'take_time';
      const pandTopRoles = isPandBitacora
        ? (() => {
            const cnt = {};
            chronoDesc.forEach((m) => (m.players || []).forEach((p) => {
              const t = String(p.tag || '').trim();
              if (t) cnt[t] = (cnt[t] || 0) + 1;
            }));
            return Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([r]) => r);
          })()
        : [];
      const themedHeroCls = isCrewBitacora ? 'is-crew-space' : (isPandBitacora ? 'is-pand-cdc' : (isSkyBitacora ? 'is-sky-cockpit' : (isTakeTimeBitacora ? 'is-tt-bitacora' : '')));
      const themedHeroRail = isCrewBitacora
        ? 'linear-gradient(90deg,#38BDF8,#6366F1,#34D399)'
        : (isPandBitacora
            ? 'linear-gradient(90deg,#0EA5E9,#10B981,#F59E0B)'
            : (isSkyBitacora ? 'linear-gradient(90deg,#38BDF8,#0284C7,#F59E0B)' : (isTakeTimeBitacora ? 'linear-gradient(90deg,#D49A2A,#FEF08A,#818CF8)' : `linear-gradient(90deg, ${g.color}, ${g.color2 || g.color})`)));
      const crewHeroPlayers = isCrewBitacora
        ? (() => {
            const cnt = {};
            chronoDesc.forEach((m) => (m.players || []).forEach((p) => {
              const nm = String(p.name || '').trim();
              if (nm) cnt[nm] = (cnt[nm] || 0) + 1;
            }));
            return Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([nm]) => ({ name: nm }));
          })()
        : [];
      const crewHeroHasJarvis = isCrewBitacora && chronoDesc.some((m) => (m.players || []).length === 2);
      const themedHeroBg = isCrewBitacora && typeof renderTheCrewSpaceBgSvg === 'function'
        ? renderTheCrewSpaceBgSvg({ players: crewHeroPlayers, isJarvis: crewHeroHasJarvis, isBitacora: true })
        : (isPandBitacora && typeof renderPandemicCdcHeroBgSvg === 'function'
            ? renderPandemicCdcHeroBgSvg(pandTopRoles, 'win', { isBitacora: true })
            : (isSkyBitacora && typeof renderSkyTeamHeroBgSvg === 'function'
                ? renderSkyTeamHeroBgSvg(true, { isBitacora: true })
                : (isTakeTimeBitacora && typeof renderTakeTimeBitacoraBgSvg === 'function'
                    ? renderTakeTimeBitacoraBgSvg()
                    : `<div class="cover-watermark">${gameIconSvg(g.icon, 'w-24 h-24')}</div>`)));
      const themedIcoCls = isCrewBitacora ? 'crew-hero-ico' : ((isPandBitacora || isSkyBitacora) ? 'pand-hero-ico' : (isTakeTimeBitacora ? 'tt-hero-ico' : 'bg-white/14 border border-white/20 text-white'));
      const themedEyeCls = (isCrewBitacora || isPandBitacora || isSkyBitacora) ? 'crew-hero-eye' : (isTakeTimeBitacora ? 'text-amber-300' : 'text-emerald-300');
      const themedEyeTxt = isCrewBitacora ? 'Bitácora Orbital' : (isPandBitacora ? 'Centro de Control CDC' : (isSkyBitacora ? 'Torre de Control' : (isTakeTimeBitacora ? 'Cuaderno Horológico' : 'Bitácora del Equipo')));

      const bodyHtml = `
        <div class="space-y-3.5">
          <div class="ghs-hero ${themedHeroCls} cover-sheen" style="--g-c1:${g.color}; --g-c2:${g.color2 || g.color};">
            <div class="ghs-hero-rail" style="background: ${themedHeroRail};"></div>
            ${themedHeroBg}
            <div class="relative z-10 flex items-start justify-between gap-3">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-11 h-11 rounded-2xl ${themedIcoCls} flex items-center justify-center shrink-0">
                  ${gameIconSvg(g.icon, 'w-6 h-6')}
                </div>
                <div class="min-w-0">
                  <div class="font-mono-num text-[9.5px] font-extrabold uppercase tracking-[0.14em] ${themedEyeCls}">${themedEyeTxt}</div>
                  <div class="font-display text-lg font-extrabold text-white leading-tight truncate">${esc(g.name)}</div>
                </div>
              </div>
              <span class="ghs-hero-badge font-mono-num self-start shrink-0">${chronoDesc.length}p</span>
            </div>

            <div class="ghs-kpi-strip relative z-10 mt-3.5">
              <div class="ghs-kpi-cell">
                <div class="ghs-kpi-lbl">${esc(kpi1.lbl)}</div>
                <div class="ghs-kpi-val ${kpi1.cls}">${esc(kpi1.val)}</div>
                <div class="ghs-kpi-sub">${esc(kpi1.sub)}</div>
              </div>
              <div class="ghs-kpi-cell">
                <div class="ghs-kpi-lbl">${esc(kpi2.lbl)}</div>
                <div class="ghs-kpi-val ${kpi2.cls}">${esc(kpi2.val)}</div>
                <div class="ghs-kpi-sub">${esc(kpi2.sub)}</div>
              </div>
              <div class="ghs-kpi-cell">
                <div class="ghs-kpi-lbl">${esc(kpi3.lbl)}</div>
                <div class="ghs-kpi-val ${kpi3.cls}">${esc(kpi3.val)}</div>
                <div class="ghs-kpi-sub truncate">${esc(kpi3.sub)}</div>
              </div>
            </div>
          </div>

          ${scopeBarHtml}
          ${campaignVisualHtml}

          <div class="space-y-2">
            <div class="px-0.5 font-mono-num text-[10px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/50">Historial de sesiones</div>
            ${chronoDesc.slice(0, visibleLimit).map((m) => {
              const won = (m.players || []).some((p) => p.winner);
              const dStr = formatDisplayDate(m.date, m.createdAtMs);
              const detailTxt = (typeof normalizeTakeTimeLegacyExtraText === 'function' && g.extraType === 'take_time') ? normalizeTakeTimeLegacyExtraText(m.extraLabel, m) : (m.extraLabel || m.meta?.playMode || '');
              const canOpenExp = typeof hasMatchBreakdown === 'function' && hasMatchBreakdown(m);
              return `
                <button type="button" data-ghs="${canOpenExp ? 'open-coop-bd' : 'open-recap'}" data-match-id="${esc(m.id)}"
                  class="ghs-row-card btn-tap w-full text-left" style="--row-col:${won ? '#10B981' : '#E11D48'};">
                  <div class="flex items-center justify-between gap-2.5">
                    <div class="flex items-center gap-2.5 min-w-0 flex-1">
                      <span class="px-2 py-1 rounded-lg font-mono-num text-[10px] font-extrabold uppercase shrink-0 ${won ? 'bg-emeraldBrand/14 text-emeraldBrand dark:text-emerald-300' : 'bg-coralBrand/12 text-coralBrand'}">
                        ${won ? 'Victoria' : 'Derrota'}
                      </span>
                      <div class="min-w-0 flex-1">
                        <div class="flex items-center justify-between gap-2">
                          <span class="text-xs font-extrabold text-ink dark:text-white truncate">
                            ${(m.players || []).map((p) => esc(p.name)).join(' · ')}
                          </span>
                          <span class="font-mono-num text-[9.5px] font-bold text-inkMuted/70 dark:text-white/45 shrink-0">${esc(dStr)}</span>
                        </div>
                        ${detailTxt ? `
                          <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/60 leading-snug mt-0.5">
                            ${esc(detailTxt)}
                          </div>
                        ` : ''}
                      </div>
                    </div>
                    <svg class="w-3.5 h-3.5 text-inkMuted/50 dark:text-white/35 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;

      openModal({
        title: 'Bitácora del Equipo',
        subtitle: useSyncScope && hasSyncScope ? `${g.name} · Filtro ${scopeRes.label}` : `${g.name} · Cooperativo`,
        bodyHtml,
        actions: [
          {
            label: '+ Registrar',
            className: 'btn-tap px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/15 text-emeraldBrand dark:text-emerald-300',
            onClick: () => {
              if (typeof selectDraftGame === 'function') selectDraftGame(g.id, { cancelEdit: true });
              switchTab('log', { resetScroll: true });
            },
          },
          {
            label: 'Cerrar',
            className: 'btn-tap px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-pine dark:bg-emeraldBrand text-white',
          },
        ],
      });
      const bEl = document.getElementById('modal-body');
      if (bEl) {
        bEl.onclick = (e) => {
          const flyBtn = e.target.closest('[data-sky-fly-btn]');
          if (flyBtn && flyBtn.dataset.skyFly) {
            const apName = flyBtn.dataset.skyFly;
            const apDiff = flyBtn.dataset.skyFlyDiff || 'Verde';
            closeModal();
            if (typeof selectDraftGame === 'function') selectDraftGame(g.id, { cancelEdit: true });
            if (typeof draft !== 'undefined') {
              draft.playMode = apDiff;
              draft.skyAirport = apName;
              if (typeof saveDraftLocal === 'function') saveDraftLocal();
            }
            switchTab('log', { resetScroll: true });
            return;
          }
          const apBtn = e.target.closest('[data-sky-ap]');
          if (apBtn) {
            const iata = apBtn.dataset.skyAp || '';
            const radar = bEl.querySelector('.sky-radar-map');
            const chipMatch = bEl.querySelectorAll(`.sky-ap-chip[data-sky-ap="${iata}"]`);
            const wasSel = Array.from(chipMatch).some((c) => c.classList.contains('is-selected'));
            bEl.querySelectorAll('.sky-ap-chip.is-selected').forEach((c) => c.classList.remove('is-selected'));
            if (radar) {
              radar.classList.remove('has-ap-focus');
              radar.querySelectorAll('.is-focused').forEach((z) => z.classList.remove('is-focused'));
              const txtEl = radar.querySelector('[data-sky-strip-txt]');
              const fBtn = radar.querySelector('[data-sky-fly-btn]');
              if (!wasSel && iata) {
                chipMatch.forEach((c) => c.classList.add('is-selected'));
                radar.classList.add('has-ap-focus');
                radar.querySelectorAll(`.sky-ap-pin[data-sky-ap="${iata}"], .sky-route-item[data-sky-route="${iata}"], .sky-ap-pin[data-sky-ap="YUL"]`).forEach((z) => z.classList.add('is-focused'));
                if (txtEl) { txtEl.textContent = apBtn.dataset.skyApNote || iata; txtEl.classList.add('is-hl'); }
                if (fBtn) { fBtn.dataset.skyFly = apBtn.dataset.skyApName || ''; fBtn.dataset.skyFlyDiff = apBtn.dataset.skyApDiff || 'Verde'; fBtn.classList.remove('hidden'); }
              } else {
                if (txtEl) { txtEl.textContent = radar.dataset.skyDefaultStrip || ''; txtEl.classList.remove('is-hl'); }
                if (fBtn) { fBtn.dataset.skyFly = ''; fBtn.classList.add('hidden'); }
              }
            }
            try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
            return;
          }
          const el = e.target.closest('[data-ghs]');
          if (!el) return;
          const act = el.dataset.ghs;
          if (act === 'scope') {
            useSyncScope = el.dataset.val === 'scope';
            renderHall();
          } else if (act === 'open-tt-atlas' && typeof openTakeTimeAtlasModal === 'function') {
            const fc = Number(el.dataset.clockIdx);
            pushCurrentModalToStack(() => openGameHighscoresModal(g.id));
            openTakeTimeAtlasModal({
              focusClock: isNaN(fc) ? null : fc,
              matchesPool: chronoDesc,
              scopeLabel: useSyncScope && hasSyncScope ? scopeRes.label : '',
            });
          } else if (act === 'open-crew-map') {
            const focusM = Number(el.dataset.mission) || 0;
            pushCurrentModalToStack(() => openGameHighscoresModal(g.id));
            openTheCrewOrbitalMapModal({
              gameId: g.id,
              focusMission: focusM,
              matchesPool: chronoDesc,
              scopeLabel: useSyncScope && hasSyncScope ? scopeRes.label : '',
            });
          } else if (act === 'open-coop-bd') {
            const mid = el.dataset.matchId;
            if (mid && typeof openHarmoniesBreakdownModal === 'function') {
              pushCurrentModalToStack(() => openGameHighscoresModal(g.id));
              openHarmoniesBreakdownModal(mid);
            }
          } else if (act === 'open-recap') {
            const mid = el.dataset.matchId;
            if (mid && typeof openMatchRecapModalById === 'function') {
              pushCurrentModalToStack(() => openGameHighscoresModal(g.id));
              openMatchRecapModalById(mid);
            }
          }
        };
      }
      return;
    }

    // ==================== MODO 2: SOLO GANADOR (SALÓN DE VICTORIAS) ====================
    if (isWinnerOnly) {
      const chronoAsc = [...pool].sort((a, b) => matchChronoKey(a).localeCompare(matchChronoKey(b)));
      const byPlayer = {};
      chronoAsc.forEach((m) => {
        (m.players || []).forEach((p) => {
          const k = normName(p.name);
          if (!byPlayer[k]) byPlayer[k] = { key: k, name: p.name, plays: 0, wins: 0, curStreak: 0, bestStreak: 0, lastWinDate: '' };
          const st = byPlayer[k];
          st.name = p.name;
          st.plays += 1;
          if (p.winner) {
            st.wins += 1;
            st.curStreak += 1;
            if (st.curStreak > st.bestStreak) st.bestStreak = st.curStreak;
            st.lastWinDate = formatDisplayDate(m.date, m.createdAtMs);
          } else {
            st.curStreak = 0;
          }
        });
      });
      const ranking = Object.values(byPlayer).sort((a, b) => (b.wins - a.wins) || ((b.wins / Math.max(1, b.plays)) - (a.wins / Math.max(1, a.plays))) || b.plays - a.plays);
      const maxWins = Math.max(1, ranking[0]?.wins || 1);
      const bestStreakHolder = [...ranking].sort((a, b) => b.bestStreak - a.bestStreak)[0] || null;
      const chronoDesc = [...chronoAsc].reverse();

      const bodyHtml = `
        <div class="space-y-3.5">
          <div class="ghs-hero cover-sheen" style="--g-c1:${g.color}; --g-c2:${g.color2 || g.color};">
            <div class="ghs-hero-rail" style="background: linear-gradient(90deg, ${g.color}, ${g.color2 || g.color});"></div>
            <div class="cover-watermark">${gameIconSvg(g.icon, 'w-24 h-24')}</div>
            <div class="relative z-10 flex items-center justify-between gap-3">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-11 h-11 rounded-2xl bg-white/14 border border-white/20 flex items-center justify-center shrink-0 text-white">
                  ${gameIconSvg(g.icon, 'w-6 h-6')}
                </div>
                <div class="min-w-0">
                  <div class="font-mono-num text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-amber-300">Salón de Victorias</div>
                  <div class="font-display text-lg font-extrabold text-white leading-tight truncate">${esc(g.name)}</div>
                </div>
              </div>
              <span class="ghs-hero-badge font-mono-num">${pool.length}p</span>
            </div>

            <div class="ghs-kpi-strip relative z-10 mt-3.5">
              <div class="ghs-kpi-cell">
                <div class="ghs-kpi-lbl">Líder</div>
                <div class="ghs-kpi-val text-amber-300 truncate">${esc(ranking[0]?.name || '—')}</div>
                <div class="ghs-kpi-sub">${ranking[0]?.wins || 0} ${(ranking[0]?.wins || 0) === 1 ? 'victoria' : 'victorias'}</div>
              </div>
              <div class="ghs-kpi-cell">
                <div class="ghs-kpi-lbl">Mejor racha</div>
                <div class="ghs-kpi-val text-white">×${bestStreakHolder?.bestStreak || 0}</div>
                <div class="ghs-kpi-sub truncate">${esc(bestStreakHolder?.name || '—')}</div>
              </div>
              <div class="ghs-kpi-cell">
                <div class="ghs-kpi-lbl">Partidas</div>
                <div class="ghs-kpi-val text-white">${pool.length}</div>
                <div class="ghs-kpi-sub">${ranking.length} jugadores</div>
              </div>
            </div>
          </div>

          ${scopeBarHtml}

          <!-- Ranking de Victorias -->
          <div class="space-y-2">
            <div class="px-0.5 font-mono-num text-[10px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/50">Palmarés por jugador</div>
            ${ranking.map((r, idx) => {
              const wr = Math.round((r.wins / Math.max(1, r.plays)) * 100);
              const pct = Math.max(6, Math.round((r.wins / maxWins) * 100));
              const pCol = getPlayerColor(r.name);
              const isHl = highlightKey && r.key === highlightKey;
              return `
                <div class="ghs-row-card ${idx < 3 ? `is-top-${idx + 1}` : ''} ${isHl ? 'is-mine' : ''}" style="--row-col:${pCol};">
                  <div class="flex items-center justify-between gap-2.5">
                    <div class="flex items-center gap-2.5 min-w-0 flex-1">
                      <span class="ghs-rank-badge ${idx < 3 ? `is-top-${idx + 1}` : ''}">${idx === 0 ? '<span class="star-glyph">★</span>' : idx + 1}</span>
                      ${renderPlayerAvatarHtml(r.name, 'w-8 h-8 text-[10px] shrink-0')}
                      <div class="min-w-0 flex-1">
                        <div class="font-display text-sm font-extrabold text-ink dark:text-white truncate">${esc(r.name)}</div>
                        <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/55 mt-0.5">
                          ${wr}% éxito · ${r.plays}p${r.bestStreak >= 2 ? ` · racha ×${r.bestStreak}` : ''}
                        </div>
                      </div>
                    </div>
                    <div class="text-right shrink-0">
                      <div class="font-display text-lg font-extrabold text-ink dark:text-white tabular-nums leading-none">${r.wins}</div>
                      <div class="font-mono-num text-[9.5px] font-bold text-inkMuted dark:text-white/45 mt-0.5">${r.wins === 1 ? 'vic.' : 'vics.'}</div>
                    </div>
                  </div>
                  <div class="ghs-bar-track mt-2">
                    <div class="ghs-bar-fill" style="width:${r.wins > 0 ? pct : 0}%; background:${pCol};"></div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <!-- Historial de Campeones -->
          <div class="space-y-1.5 pt-1">
            <div class="px-0.5 font-mono-num text-[10px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/50">Últimos campeones</div>
            <div class="space-y-1.5">
              ${chronoDesc.slice(0, visibleLimit).map((m) => {
                const winners = (m.players || []).filter((p) => p.winner);
                const wName = winners.length > 0 ? winners.map((w) => w.name).join(' & ') : (m.winnerLabel || '—');
                const mainW = winners[0]?.name || wName;
                const dStr = formatDisplayDate(m.date, m.createdAtMs);
                const cond = m.meta?.winType || m.extraLabel || '';
                return `
                  <button type="button" data-ghs="open-recap" data-match-id="${esc(m.id)}"
                    class="btn-tap w-full text-left px-3 py-2 rounded-xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2 min-w-0">
                      ${renderPlayerAvatarHtml(mainW, 'w-6 h-6 text-[8.5px] shrink-0')}
                      <div class="min-w-0">
                        <div class="text-xs font-extrabold text-ink dark:text-white truncate">${esc(wName)}</div>
                        <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/50 truncate">${esc(dStr)}${cond ? ` · ${esc(cond)}` : ''}</div>
                      </div>
                    </div>
                    <span class="inline-flex items-center gap-1 font-mono-num text-[10px] font-bold text-inkMuted dark:text-white/50 shrink-0">
                      <span>${(m.players || []).length}p</span>
                      <svg class="w-3 h-3 opacity-60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m9 18 6-6-6-6"/></svg>
                    </span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      `;

      openModal({
        title: 'Salón de Marcas',
        subtitle: `${g.name} · Solo ganador`,
        bodyHtml,
        actions: [
          {
            label: 'Ver en Stats',
            className: 'btn-tap px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/15 text-ink dark:text-white',
            onClick: () => {
              uiState.statsFilterGame = g.id;
              uiState.ratingChartSelectedIdx = -1;
              uiState.masteryChartSelectedIdx = -1;
              switchTab('stats', { resetScroll: true });
            },
          },
          {
            label: 'Cerrar',
            className: 'btn-tap px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-pine dark:bg-emeraldBrand text-white',
          },
        ],
      });
      const bEl = document.getElementById('modal-body');
      if (bEl) {
        bEl.onclick = (e) => {
          const el = e.target.closest('[data-ghs]');
          if (!el) return;
          const act = el.dataset.ghs;
          if (act === 'scope') {
            useSyncScope = el.dataset.val === 'scope';
            renderHall();
          } else if (act === 'open-recap') {
            const mid = el.dataset.matchId;
            if (mid && typeof openMatchRecapModalById === 'function') {
              pushCurrentModalToStack(() => openGameHighscoresModal(g.id));
              openMatchRecapModalById(mid);
            }
          }
        };
      }
      return;
    }

    // ==================== MODO 3: POR PUNTOS (SALÓN DE MARCAS HISTÓRICO) ====================
    const entries = [];
    const fourMermaidsWins = [];
    pool.forEach((m) => {
      const isMermaids = g.id === 'oceanos_de_papel' && isFourMermaidsMatch(m);
      (m.players || []).forEach((p, pIdx) => {
        if (isMermaids && p.winner && (p.score === null || p.score === undefined || p.score === '')) {
          fourMermaidsWins.push({
            id: `${m.id}_${pIdx}`,
            match: m,
            playerKey: normName(p.name),
            playerName: p.name,
            dateStr: formatDisplayDate(m.date, m.createdAtMs),
          });
          return;
        }
        if (p.score === null || p.score === undefined || p.score === '' || isNaN(p.score)) return;
        const sc = Number(p.score);
        entries.push({
          id: `${m.id}_${pIdx}`,
          match: m,
          playerKey: normName(p.name),
          playerName: p.name,
          score: sc,
          winner: Boolean(p.winner),
          dateStr: formatDisplayDate(m.date, m.createdAtMs),
          chrono: matchChronoKey(m),
          ctxChip: getGameEntryContextChip(m, p, g),
          breakdown: extractMatchPlayerBreakdown(m, p.name),
        });
      });
    });

    entries.sort((a, b) => {
      if (a.score !== b.score) return isLowest ? (a.score - b.score) : (b.score - a.score);
      if (a.winner !== b.winner) return a.winner ? -1 : 1;
      return b.chrono.localeCompare(a.chrono);
    });

    // Agrupa récords personales (PB) y estadísticas por jugador
    const pbMap = {};
    entries.forEach((en) => {
      if (!pbMap[en.playerKey]) {
        pbMap[en.playerKey] = {
          key: en.playerKey,
          name: en.playerName,
          best: en.score,
          bestId: en.id,
          bestDate: en.dateStr,
          bestCtx: en.ctxChip,
          worst: en.score,
          sum: 0,
          count: 0,
          wins: 0,
        };
      }
      const st = pbMap[en.playerKey];
      st.count += 1;
      st.sum += en.score;
      if (en.winner) st.wins += 1;
      if (isLowest ? en.score > st.worst : en.score < st.worst) st.worst = en.score;
    });
    const pbList = Object.values(pbMap)
      .map((st) => ({ ...st, avg: Number((st.sum / Math.max(1, st.count)).toFixed(1)) }))
      .sort((a, b) => (isLowest ? (a.best - b.best) : (b.best - a.best)) || (isLowest ? (a.avg - b.avg) : (b.avg - a.avg)));

    const bestEntry = entries[0] || null;
    const worstScore = entries.length > 0 ? entries[entries.length - 1].score : 0;
    const bestScore = bestEntry ? bestEntry.score : 0;
    const globalAvg = entries.length > 0
      ? (entries.reduce((s, e) => s + e.score, 0) / entries.length).toFixed(1)
      : '—';

    const calcBarPct = (val) => {
      if (entries.length === 0) return 0;
      if (isLowest) {
        const span = Math.max(1, worstScore - bestScore);
        return Math.max(14, Math.min(100, Math.round(100 - ((val - bestScore) / span) * 80)));
      }
      const floor = Math.min(0, worstScore);
      const span = Math.max(1, bestScore - floor);
      return Math.max(10, Math.min(100, Math.round(((val - floor) / span) * 100)));
    };

    let listHtml = '';
    if (entries.length === 0 && fourMermaidsWins.length === 0) {
      listHtml = `
        <div class="p-5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-dashed border-black/10 dark:border-white/12 text-center text-xs text-inkMuted dark:text-white/60">
          Las partidas registradas de ${esc(g.name)} aún no tienen puntuaciones numéricas.
        </div>
      `;
    } else if (activeView === 'all') {
      const visibleEntries = entries.slice(0, visibleLimit);
      const mermaidsBannerHtml = fourMermaidsWins.length > 0 ? `
        <div class="p-2.5 rounded-xl bg-sky-500/10 border border-sky-500/25 flex items-center justify-between gap-2 text-xs">
          <span class="font-bold text-sky-900 dark:text-sky-200">🧜‍♀️ Victorias por 4 Sirenas</span>
          <span class="font-mono-num text-[11px] font-extrabold text-sky-700 dark:text-sky-300">${fourMermaidsWins.map((x) => esc(x.playerName)).join(', ')}</span>
        </div>
      ` : '';

      listHtml = `
        ${mermaidsBannerHtml}
        <div class="space-y-2">
          ${visibleEntries.map((en, idx) => {
            const rank = idx + 1;
            const pCol = getPlayerColor(en.playerName);
            const isPb = pbMap[en.playerKey]?.bestId === en.id;
            const isHl = highlightKey && en.playerKey === highlightKey;
            const barPct = calcBarPct(en.score);
            const hasBd = Boolean(en.breakdown);
            const isExp = hasBd && expandedRowId === en.id;

            const rankEl = rank === 1
              ? `<span class="ghs-rank-badge is-top-1" title="Récord #1"><span class="star-glyph">★</span></span>`
              : `<span class="ghs-rank-badge ${rank <= 3 ? `is-top-${rank}` : ''}">${rank}</span>`;

            return `
              <div class="ghs-row-card ${rank <= 3 ? `is-top-${rank}` : ''} ${isHl ? 'is-mine' : ''} is-expandable"
                style="--row-col:${pCol};" data-ghs="${hasBd ? 'toggle-bd' : 'open-recap'}" data-row-id="${esc(en.id)}" data-match-id="${esc(en.match.id)}" role="button" tabindex="0">
                <div class="flex items-center justify-between gap-2.5">
                  <div class="flex items-center gap-2.5 min-w-0 flex-1">
                    ${rankEl}
                    ${renderPlayerAvatarHtml(en.playerName, 'w-8 h-8 text-[10px] shrink-0')}
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center gap-1.5 min-w-0">
                        <span class="font-display text-sm font-extrabold text-ink dark:text-white truncate">${esc(en.playerName)}</span>
                        ${en.winner ? `<span class="text-goldBrand shrink-0" title="Ganó esta partida">${gameIconSvg('crown', 'w-3 h-3')}</span>` : ''}
                        ${isPb && rank > 1 ? `<span class="ghs-pb-chip font-mono-num shrink-0">PB</span>` : ''}
                      </div>
                      <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/55 truncate mt-0.5">
                        ${esc(en.dateStr)}${en.ctxChip ? ` · ${esc(en.ctxChip)}` : ''}
                      </div>
                    </div>
                  </div>

                  <div class="flex items-center gap-1.5 shrink-0">
                    <div class="text-right">
                      <div class="font-display text-lg font-extrabold tabular-nums leading-none ${rank === 1 ? 'text-amber-700 dark:text-amber-300' : 'text-ink dark:text-white'}">${en.score}</div>
                      <div class="font-mono-num text-[9px] font-bold text-inkMuted dark:text-white/45 mt-0.5">pts</div>
                    </div>
                    ${hasBd ? `
                      <svg class="w-3.5 h-3.5 text-inkMuted/60 dark:text-white/40 transition-transform" style="transform:rotate(${isExp ? '180deg' : '0deg'});" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                    ` : `
                      <svg class="w-3.5 h-3.5 text-inkMuted/45 dark:text-white/30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                    `}
                  </div>
                </div>

                <div class="ghs-bar-track mt-2">
                  <div class="ghs-bar-fill" style="width:${barPct}%; background:${rank === 1 ? 'linear-gradient(90deg, #D97706, #FBBF24)' : pCol};"></div>
                </div>

                ${isExp && en.breakdown ? `
                  <div class="mt-2.5 pt-2 border-t border-black/[0.06] dark:border-white/[0.08] space-y-1.5 anim-in">
                    <div class="grid grid-cols-3 gap-1.5 text-[10.5px] font-mono-num tabular-nums">
                      ${en.breakdown.cells.map((c) => `
                        <div class="px-2 py-1 rounded-lg bg-canvas dark:bg-surfaceDark flex items-center justify-between gap-1">
                          <span class="text-inkMuted dark:text-white/55 truncate">${esc(c.l)}</span>
                          <strong class="text-ink dark:text-white">${c.v}</strong>
                        </div>
                      `).join('')}
                    </div>
                    ${en.breakdown.tieNote ? `<div class="text-[10px] text-inkMuted dark:text-white/55">${esc(en.breakdown.tieNote)}</div>` : ''}
                    <div class="pt-1 flex justify-end">
                      <button type="button" data-ghs="open-recap" data-match-id="${esc(en.match.id)}"
                        class="btn-tap px-2.5 py-1 rounded-lg bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 text-[10.5px] font-extrabold">
                        Ver resumen completo →
                      </button>
                    </div>
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>

        ${entries.length > visibleLimit ? `
          <button type="button" data-ghs="show-more"
            class="btn-tap w-full py-2.5 rounded-xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 text-xs font-extrabold text-inkMuted dark:text-white/75">
            Mostrar más marcas (${entries.length - visibleLimit} restantes)
          </button>
        ` : ''}
      `;
    } else {
      // Vista: Mejor por jugador (Récord personal PB + media + rango)
      listHtml = `
        <div class="space-y-2">
          ${pbList.map((st, idx) => {
            const rank = idx + 1;
            const pCol = getPlayerColor(st.name);
            const isHl = highlightKey && st.key === highlightKey;
            const pbPct = calcBarPct(st.best);
            const avgPct = calcBarPct(st.avg);
            return `
              <div class="ghs-row-card ${rank <= 3 ? `is-top-${rank}` : ''} ${isHl ? 'is-mine' : ''}" style="--row-col:${pCol};">
                <div class="flex items-center justify-between gap-2.5">
                  <div class="flex items-center gap-2.5 min-w-0 flex-1">
                    <span class="ghs-rank-badge ${rank <= 3 ? `is-top-${rank}` : ''}">${rank === 1 ? '<span class="star-glyph">★</span>' : rank}</span>
                    ${renderPlayerAvatarHtml(st.name, 'w-8 h-8 text-[10px] shrink-0')}
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center gap-1.5 min-w-0">
                        <span class="font-display text-sm font-extrabold text-ink dark:text-white truncate">${esc(st.name)}</span>
                        <span class="font-mono-num text-[10px] font-bold text-inkMuted dark:text-white/50 shrink-0">${st.wins}V/${st.count}P</span>
                      </div>
                      <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/55 truncate mt-0.5">
                        Med. <strong class="text-ink dark:text-white/90">${st.avg}</strong> · ${isLowest ? 'Máx' : 'Mín'} ${st.worst} · ${esc(String(st.bestDate || '').replace(/\s+20(\d{2})$/, " '$1"))}
                      </div>
                    </div>
                  </div>
                  <div class="text-right shrink-0">
                    <div class="font-display text-lg font-extrabold tabular-nums leading-none ${rank === 1 ? 'text-amber-700 dark:text-amber-300' : 'text-ink dark:text-white'}">${st.best}</div>
                    <div class="font-mono-num text-[9px] font-bold text-inkMuted dark:text-white/45 mt-0.5">PB</div>
                  </div>
                </div>
                <div class="ghs-bar-track is-range mt-2" title="Media ${st.avg} · Récord personal ${st.best}">
                  <div class="ghs-bar-fill opacity-35" style="width:${pbPct}%; background:${pCol};"></div>
                  <div class="ghs-bar-fill is-overlay" style="width:${Math.min(pbPct, avgPct)}%; background:${pCol};"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    const bodyHtml = `
      <div class="space-y-3.5">
        <div class="ghs-hero cover-sheen" style="--g-c1:${g.color}; --g-c2:${g.color2 || g.color};">
          <div class="ghs-hero-rail" style="background: linear-gradient(90deg, ${g.color}, ${g.color2 || g.color});"></div>
          <div class="cover-watermark">${gameIconSvg(g.icon, 'w-24 h-24')}</div>
          <div class="relative z-10 flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-11 h-11 rounded-2xl bg-white/14 border border-white/20 flex items-center justify-center shrink-0 text-white">
                ${gameIconSvg(g.icon, 'w-6 h-6')}
              </div>
              <div class="min-w-0">
                <div class="font-mono-num text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-amber-300">
                  Salón de Marcas${isLowest ? ' · Menor gana' : ''}
                </div>
                <div class="font-display text-lg font-extrabold text-white leading-tight truncate">${esc(g.name)}</div>
              </div>
            </div>
            <span class="ghs-hero-badge font-mono-num">${pool.length}p</span>
          </div>

          <div class="ghs-kpi-strip relative z-10 mt-3.5">
            <div class="ghs-kpi-cell">
              <div class="ghs-kpi-lbl">${isLowest ? 'Mínimo' : 'Récord'}</div>
              <div class="ghs-kpi-val text-amber-300">${bestEntry ? bestEntry.score : '—'}</div>
              <div class="ghs-kpi-sub truncate">${esc(bestEntry ? bestEntry.playerName : '—')}</div>
            </div>
            <div class="ghs-kpi-cell">
              <div class="ghs-kpi-lbl">Media</div>
              <div class="ghs-kpi-val text-white">${globalAvg}</div>
              <div class="ghs-kpi-sub">pts / jug.</div>
            </div>
            <div class="ghs-kpi-cell">
              <div class="ghs-kpi-lbl">Marcas</div>
              <div class="ghs-kpi-val text-white">${entries.length}</div>
              <div class="ghs-kpi-sub">${pbList.length} ${pbList.length === 1 ? 'jugador' : 'jugadores'}</div>
            </div>
          </div>
        </div>

        ${scopeBarHtml}

        ${entries.length > 0 ? `
          <div class="grid grid-cols-2 gap-1 p-1 rounded-xl bg-black/[0.045] dark:bg-white/[0.06] border border-black/[0.06] dark:border-white/10">
            <button type="button" data-ghs="view" data-val="all"
              class="btn-tap py-1.5 rounded-lg text-xs font-extrabold ${activeView === 'all' ? 'bg-white dark:bg-[#1B2B25] text-ink dark:text-white shadow-2xs' : 'text-inkMuted dark:text-white/60'}">
              Todas las marcas (${entries.length})
            </button>
            <button type="button" data-ghs="view" data-val="pb"
              class="btn-tap py-1.5 rounded-lg text-xs font-extrabold ${activeView === 'pb' ? 'bg-white dark:bg-[#1B2B25] text-ink dark:text-white shadow-2xs' : 'text-inkMuted dark:text-white/60'}">
              Mejor por jugador (${pbList.length})
            </button>
          </div>
        ` : ''}

        ${listHtml}
      </div>
    `;

    openModal({
      title: 'Salón de Marcas',
      subtitle: useSyncScope && hasSyncScope ? `${g.name} · Filtro ${scopeRes.label}` : `${g.name} · Histórico completo`,
      bodyHtml,
      actions: [
        {
          label: 'Ver en Stats',
          className: 'btn-tap px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/15 text-ink dark:text-white',
          onClick: () => {
            uiState.statsFilterGame = g.id;
            uiState.ratingChartSelectedIdx = -1;
            uiState.masteryChartSelectedIdx = -1;
            switchTab('stats', { resetScroll: true });
          },
        },
        {
          label: 'Cerrar',
          className: 'btn-tap px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-pine dark:bg-emeraldBrand text-white',
        },
      ],
    });

    const bodyEl = document.getElementById('modal-body');
    if (bodyEl) {
      bodyEl.onclick = (e) => {
        const el = e.target.closest('[data-ghs]');
        if (!el) return;
        const act = el.dataset.ghs;
        if (act === 'scope') {
          useSyncScope = el.dataset.val === 'scope';
          visibleLimit = 20;
          expandedRowId = '';
          try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
          renderHall();
        } else if (act === 'view') {
          activeView = el.dataset.val === 'pb' ? 'pb' : 'all';
          expandedRowId = '';
          try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
          renderHall();
        } else if (act === 'toggle-bd') {
          const rid = el.dataset.rowId || '';
          expandedRowId = expandedRowId === rid ? '' : rid;
          try { if (navigator.vibrate) navigator.vibrate(4); } catch (err) {}
          renderHall();
        } else if (act === 'open-recap') {
          const mid = el.dataset.matchId;
          if (mid && typeof openMatchRecapModalById === 'function') {
            pushCurrentModalToStack(() => openGameHighscoresModal(g.id));
            openMatchRecapModalById(mid);
          }
        } else if (act === 'show-more') {
          visibleLimit += 20;
          renderHall();
        }
      };
    }
  };

  renderHall();
}

function renderShelfTab() {
  const container = document.getElementById('view-shelf');
  const { shelfProfiles, isHome, activeProfile, enriched, list, sharedRatedCount, q, activeTags, scopeRes, isScopeActive, allowedKeysSet, baseMatches } = getEnrichedShelfGames();
  const activeShelfTags = activeTags;
  const hasTagFilter = activeShelfTags.length > 0;
  const firstTagMeta = hasTagFilter ? getGameTagMeta(activeShelfTags[0]) : null;
  const tagBtnLabel = !hasTagFilter
    ? 'Tipo'
    : (activeShelfTags.length === 1 ? firstTagMeta.label : `Tipo (${activeShelfTags.length})`);

  const cards = list.length > 0
    ? list.map((item) => renderShelfCardHtml(item, { isHome, activeProfile })).join('')
    : `
      <div class="col-span-full card-pro rounded-[24px] border-dashed p-8 text-center">
        <p class="text-xs font-semibold text-inkMuted dark:text-white/60">
          ${uiState.shelfSort === 'favorites' && !q && !hasTagFilter
            ? (isHome ? 'Nadie ha marcado favoritos ★ todavía' : `${esc(activeProfile.name)} aún no ha marcado favoritos ★`)
            : hasTagFilter && !q
              ? 'Ningún juego combina todas esas mecánicas'
              : `No hay juegos que coincidan con "${esc(uiState.shelfSearch)}"`}
        </p>
      </div>
    `;

  const deletedDefaultsCount = DEFAULT_GAMES.filter((d) => !isExternalGame(d) && deletedGameIds.includes(d.id) && !games.some((g) => g.id === d.id)).length;
  const ownedShelfGames = typeof getOwnedGames === 'function' ? getOwnedGames() : games;
  const extShelfGames = typeof getExternalGames === 'function' ? getExternalGames() : [];
  const favTotal = ownedShelfGames.filter((g) => (isHome ? (typeof isGameFavoriteByKeys === 'function' ? isGameFavoriteByKeys(g, allowedKeysSet) : isGameFavoriteByAny(g)) : isGameFavoriteFor(g, activeProfile.key))).length;
  const sortOpts = getShelfSortOptions({ isHome, favTotal, sharedRatedCount });
  const activeSortObj = sortOpts.find((o) => o.val === uiState.shelfSort) || sortOpts[0];
  const isCustomSort = activeSortObj.val !== 'default';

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
  const hofCount = enriched.filter((x) => x.rating >= 4.95).length;

  const unifiedPodioCardHtml = `
    <section id="shelf-summary-block" class="shelf-podio-hero anim-in ${(q || hasTagFilter) ? 'hidden' : ''}">
      <div class="shelf-podio-top">
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-2 min-w-0">
            <h2 class="font-display text-sm sm:text-[15px] font-bold text-white leading-tight truncate">Tu Ludoteca</h2>
            <span class="font-mono-num px-1.5 py-0.5 rounded-md bg-white/10 border border-white/12 text-[10px] font-bold text-white/85 shrink-0">${ownedShelfGames.length}</span>
          </div>
          <div class="font-mono-num text-[10px] text-white/55 mt-0.5 truncate">
            ${isHome ? (isScopeActive ? `Grupo · ${esc(scopeRes.label)}` : 'Promedio general') : `Perfil · ${esc(activeProfile.name)}`} · ${ratedTotal} val. · ${playedTotal} jug.
          </div>
        </div>
        <button type="button" data-action="open-ratings-overview" data-scope="${isHome ? 'all' : esc(activeProfile.key)}"
          class="btn-tap shelf-podio-all-btn shrink-0" title="${hofCount > 0 ? 'Abrir Hall of Fame 5.0 y Podio de valoraciones' : 'Ver recuento completo de valoraciones'}">
          ${gameIconSvg('crown', 'w-3 h-3 text-amber-300 shrink-0')}
          <span>Podio</span>
          <span class="opacity-70">›</span>
        </button>
      </div>

      ${top3Rated.length > 0 ? `
        <div class="shelf-podio-list">
          ${top3Rated.map((item, idx) => {
            const isTop50 = item.rating >= 4.95;
            return `
            <button type="button" data-action="open-game-sheet" data-game-id="${esc(item.g.id)}"
              class="shelf-top3-row is-wide btn-tap ${idx === 0 ? 'is-first' : ''}"
              title="${esc(item.g.name)} · ★ ${item.ratingLabel}">
              <span class="flex items-center gap-2 min-w-0 flex-1">
                <span class="shelf-top3-rank is-${idx + 1}">${idx + 1}</span>
                <span class="shelf-top3-icon is-md" style="background: linear-gradient(145deg, ${item.g.color}, ${item.g.color2 || item.g.color});">
                  ${gameIconSvg(item.g.icon, 'w-3 h-3')}
                </span>
                <span class="text-xs ${idx === 0 ? 'font-bold text-white' : 'font-semibold text-white/85'} truncate leading-tight">${esc(item.g.name)}</span>
                ${isTop50 ? `<span class="text-amber-300 shrink-0" title="Hall of Fame · 5.0">${gameIconSvg('crown', 'w-3 h-3')}</span>` : ''}
              </span>
              <span class="flex items-center gap-2 shrink-0">
                ${item.playCount > 0 ? `<span class="font-mono-num text-[10px] font-semibold text-white/45">${item.playCount}p</span>` : ''}
                <span class="shelf-top3-score ${isTop50 ? 'is-perfect' : (idx === 0 ? 'is-first' : '')}"><span class="star-glyph">★</span><span>${item.ratingLabel}</span></span>
              </span>
            </button>
          `;
          }).join('')}
        </div>
      ` : `
        <div class="pt-2.5 text-[11px] text-white/50 text-center">
          Puntúa tus juegos con ★ para activar el Podio de tu ludoteca
        </div>
      `}
    </section>
  `;

  container.innerHTML = `
    <!-- Bloque compacto superior (2 filas: Buscador + Orden ▾ + '+' / Perfiles) -->
    <div class="space-y-2">
      <!-- Fila 1: Buscador + Selector compacto Orden ▾ + Botón Añadir -->
      <div class="shelf-v8-toolbar">
        <div class="relative hist-v6-search-slot">
          <svg class="w-4 h-4 text-inkMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input id="shelf-search-input" type="search" value="${esc(uiState.shelfSearch)}" placeholder="Buscar título o regla..."
            class="w-full pl-9 pr-3 card-pro focus:border-emeraldBrand text-ink dark:text-white outline-none" />
        </div>
        <button type="button" data-action="open-shelf-tag-picker"
          class="shelf-sort-btn btn-tap shrink-0 ${hasTagFilter ? 'is-tag-active' : ''}"
          style="${hasTagFilter && firstTagMeta ? `--mt-col:${firstTagMeta.color}; --mt-txt-l:${firstTagMeta.textLight}; --mt-txt-d:${firstTagMeta.textDark};` : ''}"
          title="Filtrar por tipo / mecánica">
          <span class="truncate max-w-[74px]">${esc(tagBtnLabel)}</span>
          <svg class="w-3 h-3 opacity-65 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
        </button>
        <button type="button" data-action="open-shelf-sort-picker"
          class="shelf-sort-btn btn-tap shrink-0 ${isCustomSort ? (activeSortObj.isFav ? 'is-fav' : 'is-active') : ''}"
          title="Ordenar colección">
          <span class="truncate max-w-[66px]">${esc(activeSortObj.short)}</span>
          <svg class="w-3 h-3 opacity-65 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
        </button>
        <button type="button" data-action="open-add-game"
          class="shelf-add-btn btn-tap shrink-0"
          title="Añadir nuevo juego" aria-label="Añadir nuevo juego">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
        </button>
      </div>

      <!-- Fila 2: Perfiles de Ludoteca pegados (sin hueco excesivo) -->
      <div class="stats-player-bar">
        <div class="stats-player-scroll no-scrollbar">
          <button type="button" data-action="set-shelf-profile" data-key="${SHELF_HOME_KEY}"
            class="profile-chip is-icon-only btn-tap shrink-0 ${isHome ? 'is-active' : ''}"
            title="Vista general (promedio de todos)" aria-label="Inicio general de Ludoteca">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5"/>
            </svg>
          </button>
          ${shelfProfiles.map((prof) => {
            const isAct = !isHome && prof.key === activeProfile.key;
            const pCol = getPlayerColor(prof.name);
            const pColDark = getPlayerColorOnDark(prof.name);
            const favBadge = prof.favCount > 0
              ? `<span data-shelf-prof-fav="${esc(prof.key)}" class="inline-flex items-center gap-0.5 text-[10px] font-extrabold tabular-nums text-amber-700 dark:text-amber-300" title="${prof.favCount} ${prof.favCount === 1 ? 'juego favorito' : 'juegos favoritos'}"><span class="star-glyph text-goldBrand dark:text-amber-300">★</span>${prof.favCount}</span>`
              : '';
            return `
              <button type="button" data-action="set-shelf-profile" data-key="${esc(prof.key)}"
                class="profile-chip is-tinted btn-tap shrink-0 ${isAct ? 'is-active' : ''}"
                style="--chip-col:${pCol}; --chip-col-dark:${pColDark};">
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
      </div>
    </div>

    ${hasTagFilter ? `
      <div class="shelf-active-tags-bar anim-in">
        <div class="flex items-center gap-1.5 flex-wrap min-w-0 flex-1">
          ${activeShelfTags.map((tid) => renderGameTagPillHtml(tid, { interactive: true, active: true, compact: true })).join('')}
          <span class="font-mono-num text-[10px] font-bold text-inkMuted dark:text-white/55 ml-0.5">${list.length} ${list.length === 1 ? 'juego' : 'juegos'}</span>
        </div>
        <button type="button" data-action="clear-shelf-tags"
          class="btn-tap px-2 py-1 rounded-lg text-[10.5px] font-extrabold text-coralBrand shrink-0">
          Quitar ✕
        </button>
      </div>
    ` : ''}

    <!-- Tarjeta unificada Tu Ludoteca + Podio a ancho completo -->
    ${unifiedPodioCardHtml}

    <div id="shelf-cards-grid" class="grid grid-cols-1 sm:grid-cols-2 gap-3 stagger-list">
      ${cards}
    </div>

    ${extShelfGames.length > 0 ? (() => {
      const extOpen = Boolean(uiState.shelfShowExternal);
      const extCardsHtml = extOpen ? extShelfGames.map((eg) => {
        const gPlays = baseMatches.filter((m) => m.gameId === eg.id).length;
        return `
          <div class="shelf-ext-row">
            <button type="button" data-action="open-game-sheet" data-game-id="${esc(eg.id)}"
              class="btn-tap flex items-center gap-2.5 min-w-0 flex-1 text-left">
              <span class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style="background:${eg.color}18; color:${eg.color}; box-shadow: inset 0 0 0 1px ${eg.color}28;">
                ${gameIconSvg(eg.icon, 'w-4 h-4')}
              </span>
              <span class="min-w-0 flex-1">
                <span class="flex items-center gap-1.5 min-w-0">
                  <span class="font-display text-xs sm:text-sm font-extrabold text-ink dark:text-white truncate">${esc(eg.name)}</span>
                  <span class="ext-game-pill shrink-0">${esc(formatExternalOwnerLabel(eg))}</span>
                </span>
                <span class="block font-mono-num text-[10px] text-inkMuted dark:text-white/55 mt-0.5">
                  ${gPlays} ${gPlays === 1 ? 'partida' : 'partidas'} · ${eg.defaultDuration || 30}m
                </span>
              </span>
            </button>
            <div class="flex items-center gap-1.5 shrink-0">
              ${gPlays > 0 ? `
                <button type="button" data-action="open-game-highscores" data-game-id="${esc(eg.id)}"
                  class="btn-tap w-8 h-8 rounded-xl bg-canvas dark:bg-surfaceDark border border-black/[0.07] dark:border-white/10 flex items-center justify-center text-amber-600 dark:text-amber-300"
                  title="Salón de Marcas" aria-label="Salón de Marcas">
                  ${gameIconSvg('crown', 'w-3.5 h-3.5')}
                </button>
              ` : ''}
              <button type="button" data-action="promote-external-game" data-id="${esc(eg.id)}"
                class="btn-tap px-2.5 h-8 rounded-xl bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 border border-emeraldBrand/22 text-[10.5px] font-extrabold"
                title="Pasar a mi ludoteca propia">
                + Mío
              </button>
            </div>
          </div>
        `;
      }).join('') : '';

      return `
        <section class="shelf-ext-box mt-2">
          <button type="button" data-action="toggle-shelf-external"
            class="btn-tap shelf-ext-hdr" aria-expanded="${extOpen ? 'true' : 'false'}">
            <span class="flex items-center gap-2 min-w-0">
              <span class="w-2 h-2 rounded-full bg-amber-500 shrink-0"></span>
              <span class="font-display text-xs font-extrabold text-ink dark:text-white truncate">Jugados de amigos</span>
              <span class="font-mono-num text-[10.5px] font-bold text-inkMuted dark:text-white/55">${extShelfGames.length}</span>
            </span>
            <svg class="w-3.5 h-3.5 text-inkMuted dark:text-white/50 transition-transform" style="transform:rotate(${extOpen ? '180deg' : '0deg'});" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          ${extOpen ? `<div class="p-2.5 pt-1 space-y-2 anim-in">${extCardsHtml}</div>` : ''}
        </section>
      `;
    })() : ''}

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
      updateShelfGridOnly();
    });
  }
}

// -------------------------------------------------------------------------
// FICHA DE REGLAS, SETUP Y VALORACIÓN PERSONAL (1–5 ESTRELLAS) POR JUEGO
// -------------------------------------------------------------------------
let _rulesLibraryPromise = null;

function ensureRulesLibraryLoaded() {
  if (window.GAME_RULES_LIBRARY && typeof window.GAME_RULES_LIBRARY === 'object') {
    return Promise.resolve(window.GAME_RULES_LIBRARY);
  }
  if (_rulesLibraryPromise) return _rulesLibraryPromise;
  _rulesLibraryPromise = new Promise((resolve) => {
    const existing = document.querySelector('script[data-ludo-rules="1"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.GAME_RULES_LIBRARY || null), { once: true });
      existing.addEventListener('error', () => resolve(null), { once: true });
      return;
    }
    const loadScript = (url, fallbackUrl = '') => {
      const sc = document.createElement('script');
      sc.src = url;
      sc.async = true;
      sc.dataset.ludoRules = '1';
      sc.onload = () => resolve(window.GAME_RULES_LIBRARY || null);
      sc.onerror = () => {
        sc.remove();
        if (fallbackUrl) {
          loadScript(fallbackUrl, '');
        } else {
          _rulesLibraryPromise = null;
          resolve(null);
        }
      };
      document.head.appendChild(sc);
    };
    loadScript('./js/rules.js?v=304', './js/rules.js');
  });
  return _rulesLibraryPromise;
}

function isLegacyOrDefaultRulesText(gameId, text) {
  const clean = String(text || '').trim();
  if (!clean) return true;
  if (typeof DEFAULT_RULES_NOTES === 'object' && DEFAULT_RULES_NOTES[gameId] && clean === String(DEFAULT_RULES_NOTES[gameId]).trim()) {
    return true;
  }
  if (typeof LEGACY_RULES_NOTES_V1 === 'object' && LEGACY_RULES_NOTES_V1[gameId] && clean === String(LEGACY_RULES_NOTES_V1[gameId]).trim()) {
    return true;
  }
  if (gameId === 'skull_king' && typeof LEGACY_SKULL_KING_V2 === 'string' && clean === LEGACY_SKULL_KING_V2.trim()) {
    return true;
  }
  return false;
}

function rulesSectionMeta(head) {
  const h = String(head || '').toLowerCase();
  if (h.includes('setup') || h.includes('prepar')) {
    return {
      cls: 'is-setup',
      svg: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/></svg>`,
    };
  }
  if (h.includes('turno') || h.includes('ronda') || h.includes('accion') || h.includes('acción') || h.includes('fase')) {
    return {
      cls: 'is-turn',
      svg: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`,
    };
  }
  if (h.includes('puntu') || h.includes('punto') || h.includes('victoria') || h.includes('objetivo') || h.includes('jerarq') || h.includes('tabla')) {
    return {
      cls: 'is-score',
      svg: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    };
  }
  if (h.includes('fin') || h.includes('desempate') || h.includes('final')) {
    return {
      cls: 'is-end',
      svg: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>`,
    };
  }
  return {
    cls: 'is-note',
    svg: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  };
}

function formatRulesBodyRichHtml(text, { allowStepBadges = false } = {}) {
  let safe = esc(text);
  safe = safe.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-bold text-ink dark:text-white">$1</strong>');
  safe = safe.replace(/\*([^*]+)\*/g, '<em class="italic opacity-85">$1</em>');
  if (allowStepBadges) {
    // Normaliza pasos numerados 1) 2) 3) 4) a líneas propias (incluso si vienen seguidos tras ":" o ".")
    safe = safe.replace(/(:(?:<\/strong>)?|\.\s*)\s+(\d)\)\s+/g, '$1\n$2) ');
    const lines = safe.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length > 1 || /^\d\)\s+/.test(lines[0] || '')) {
      return lines.map((ln, idx) => {
        const m = ln.match(/^(\d)\)\s+([\s\S]+)$/);
        if (m) {
          return `<span class="flex items-start gap-1.5 ${idx > 0 ? 'mt-1.5' : ''}"><span class="rules-step-badge shrink-0 mt-0.5">${m[1]}</span><span class="min-w-0 flex-1">${m[2]}</span></span>`;
        }
        return `<span class="block ${idx > 0 ? 'mt-1.5' : ''}">${ln}</span>`;
      }).join('');
    }
  } else if (safe.includes('\n')) {
    const lines = safe.split('\n').map((l) => l.trim()).filter(Boolean);
    return lines.map((ln, idx) => `<span class="block ${idx > 0 ? 'mt-1.5' : ''}">${ln}</span>`).join('');
  }
  return safe;
}

function formatRulesNotesHtml(notesText, gameColor = '#227554') {
  const lines = String(notesText || '').split('\n').map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) {
    return `<div class="p-4 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-dashed border-black/[0.09] dark:border-white/15 text-xs text-inkMuted dark:text-white/55 italic text-center">Todavía no hay reglas apuntadas para este juego. Pulsa «Editar» para añadir setup, puntuación o reglas de casa.</div>`;
  }

  let extractedTiebreak = '';
  const blocks = lines.map((raw) => {
    const clean = raw.replace(/^[•\-*]\s*/, '');
    const colonIdx = clean.indexOf(':');
    const hasHeading = colonIdx > 0 && colonIdx <= 28;
    const head = hasHeading ? clean.slice(0, colonIdx).trim() : '';
    let body = hasHeading ? clean.slice(colonIdx + 1).trim() : clean;

    const tbMatch = body.match(/(?:^|\.\s+)Desempate:\s*(.+)$/i);
    if (tbMatch && !extractedTiebreak) {
      extractedTiebreak = tbMatch[1].trim();
      body = body.slice(0, tbMatch.index).trim();
      if (body && !body.endsWith('.')) body += '.';
    } else if (head.toLowerCase() === 'desempate' && !extractedTiebreak) {
      extractedTiebreak = body;
      return null;
    }

    const meta = rulesSectionMeta(head);
    return { head, body, meta };
  }).filter(Boolean);

  return `
    <div class="rules-sheet-card" style="--gs-col:${gameColor};">
      <div class="rules-sheet-list">
        ${blocks.map((b) => `
          <div class="rules-row">
            <span class="rules-badge-icon ${b.meta.cls}" aria-hidden="true">${b.meta.svg}</span>
            <div class="min-w-0 flex-1">
              ${b.head ? `<div class="rules-row-head ${b.meta.cls}">${esc(b.head)}</div>` : ''}
              <p class="rules-row-body">${formatRulesBodyRichHtml(b.body, { allowStepBadges: true })}</p>
            </div>
          </div>
        `).join('')}
      </div>
      ${extractedTiebreak ? `
        <div class="rules-tiebreak-box">
          <span class="rules-tiebreak-tag">Desempate</span>
          <span class="text-[11.5px] font-semibold text-ink dark:text-white/90 leading-snug">${formatRulesBodyRichHtml(extractedTiebreak)}</span>
        </div>
      ` : ''}
    </div>
  `;
}


const SLEEVE_PACK_STORAGE_KEY = 'ludoteca_sleeve_pack_size_v1';

const SLEEVE_ICON_SVG = `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M9 7h6"/></svg>`;

function ensureRulesCompactUiStyles() {
  if (typeof document === 'undefined' || document.getElementById('ludo-rules-compact-css')) return;
  const st = document.createElement('style');
  st.id = 'ludo-rules-compact-css';
  st.textContent = `
    /* Barra de saltos compacta en cuadrícula de iconos (sin cortes horizontales) */
    .rg-jump-grid{display:grid;grid-template-columns:repeat(var(--rg-cols,6),minmax(0,1fr));gap:5px}
    .rg-jump-tile{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:7px 2px 6px;border-radius:12px;min-width:0;background:#FFFFFF;border:1px solid rgba(15,23,28,0.08);box-shadow:0 1px 2px rgba(15,23,28,0.03);transition:transform 0.14s ease,border-color 0.16s ease,background-color 0.16s ease}
    .rg-jump-tile:active{transform:scale(0.95)}
    .rg-jump-tile.is-muted{opacity:0.78}
    html.dark .rg-jump-tile{background:rgba(255,255,255,0.042);border-color:rgba(255,255,255,0.085);box-shadow:none}
    .rg-jump-ico{position:relative;width:24px;height:24px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}
    .rg-jump-ico.is-setup{background:rgba(16,185,129,0.13);color:#047857}
    .rg-jump-ico.is-turn{background:rgba(37,99,235,0.12);color:#1D4ED8}
    .rg-jump-ico.is-score{background:rgba(245,158,11,0.14);color:#B45309}
    .rg-jump-ico.is-note{background:rgba(124,58,237,0.12);color:#6D28D9}
    .rg-jump-ico.is-end{background:rgba(225,29,72,0.11);color:#BE123C}
    .rg-jump-ico.is-sleeves,.rules-badge-icon.is-sleeves{background:rgba(13,148,136,0.13);color:#0F766E}
    .rg-jump-ico.is-nocards,.rules-badge-icon.is-nocards{background:rgba(100,116,139,0.12);color:#64748B}
    html.dark .rg-jump-ico.is-setup{background:rgba(16,185,129,0.18);color:#34D399}
    html.dark .rg-jump-ico.is-turn{background:rgba(59,130,246,0.18);color:#60A5FA}
    html.dark .rg-jump-ico.is-score{background:rgba(245,158,11,0.18);color:#FBBF24}
    html.dark .rg-jump-ico.is-note{background:rgba(168,85,247,0.18);color:#C084FC}
    html.dark .rg-jump-ico.is-end{background:rgba(244,63,94,0.18);color:#FB7185}
    html.dark .rg-jump-ico.is-sleeves,html.dark .rules-badge-icon.is-sleeves{background:rgba(45,212,191,0.18);color:#2DD4BF}
    html.dark .rg-jump-ico.is-nocards,html.dark .rules-badge-icon.is-nocards{background:rgba(148,163,184,0.14);color:#94A3B8}
    .rg-jump-badge{position:absolute;top:-4px;right:-5px;min-width:14px;height:14px;padding:0 3px;border-radius:999px;background:#7C3AED;color:#FFFFFF;font-size:8.5px;font-weight:800;line-height:14px;text-align:center;box-shadow:0 0 0 1.5px #FFFFFF}
    html.dark .rg-jump-badge{background:#9333EA;box-shadow:0 0 0 1.5px #121918}
    .rg-jump-check{position:absolute;top:-3px;right:-4px;width:13px;height:13px;border-radius:999px;background:#10B981;color:#FFFFFF;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 0 0 1.5px #FFFFFF}
    html.dark .rg-jump-check{box-shadow:0 0 0 1.5px #121918}
    .rg-jump-partial{position:absolute;top:-3px;right:-4px;width:10px;height:10px;border-radius:999px;background:#F59E0B;box-shadow:0 0 0 1.5px #FFFFFF}
    html.dark .rg-jump-partial{box-shadow:0 0 0 1.5px #121918}
    .rg-jump-nocards{position:absolute;top:-3px;right:-4px;width:13px;height:13px;border-radius:999px;background:#94A3B8;color:#FFFFFF;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 0 0 1.5px #FFFFFF}
    html.dark .rg-jump-nocards{background:#64748B;box-shadow:0 0 0 1.5px #121918}
    .rg-jump-lbl{font-size:9.5px;font-weight:700;line-height:1.08;max-width:100%;padding:0 2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#334155}
    html.dark .rg-jump-lbl{color:rgba(255,255,255,0.78)}

    /* Botón flotante Volver arriba (solo visible al bajar en Reglas) */
    .rg-scroll-top-btn{position:absolute;right:14px;bottom:96px;z-index:30;width:36px;height:36px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;background:rgba(20,38,32,0.88);color:#FFFFFF;border:1px solid rgba(255,255,255,0.16);box-shadow:0 6px 16px rgba(0,0,0,0.22);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);opacity:0;pointer-events:none;transform:translateY(8px) scale(0.92);transition:opacity 0.18s ease,transform 0.18s ease}
    .rg-scroll-top-btn.is-visible{opacity:1;pointer-events:auto;transform:translateY(0) scale(1)}
    .rg-scroll-top-btn:active{transform:scale(0.92)}
    html.dark .rg-scroll-top-btn{background:rgba(34,117,84,0.92);border-color:rgba(255,255,255,0.2)}

    /* Ficha técnica compacta de Enfundado */
    .slv-hdr{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
    .slv-hdr-left{display:flex;align-items:center;gap:7px;min-width:0;flex:1}
    .slv-status-pill{display:inline-flex;align-items:center;gap:3px;padding:2px 7px;border-radius:999px;font-size:10px;font-weight:800;line-height:1.2;white-space:nowrap;background:rgba(15,23,28,0.055);color:#64748B}
    html.dark .slv-status-pill{background:rgba(255,255,255,0.08);color:rgba(255,255,255,0.62)}
    .slv-status-pill.is-done{background:rgba(16,185,129,0.14);color:#047857}
    html.dark .slv-status-pill.is-done{background:rgba(16,185,129,0.20);color:#6EE7B7}
    .slv-status-pill.is-partial{background:rgba(245,158,11,0.15);color:#B45309}
    html.dark .slv-status-pill.is-partial{background:rgba(245,158,11,0.20);color:#FCD34D}
    .slv-pack-seg{display:inline-flex;align-items:center;gap:2px;padding:2px;border-radius:9px;background:rgba(15,23,28,0.055);flex-shrink:0}
    html.dark .slv-pack-seg{background:rgba(255,255,255,0.075)}
    .slv-pack-btn{padding:3px 7px;border-radius:7px;font-size:10px;font-weight:800;line-height:1.2;color:#64748B;transition:background-color 0.15s ease,color 0.15s ease}
    html.dark .slv-pack-btn{color:rgba(255,255,255,0.55)}
    .slv-pack-btn.is-active{background:#FFFFFF;color:#0F172A;box-shadow:0 1px 2px rgba(15,23,28,0.10)}
    html.dark .slv-pack-btn.is-active{background:#1F2B27;color:#FFFFFF;box-shadow:none}
    .slv-list{display:flex;flex-direction:column;gap:6px}
    .slv-row{width:100%;display:flex;align-items:center;gap:10px;padding:9px 11px;border-radius:12px;text-align:left;background:#F6F8FA;border:1px solid rgba(15,23,28,0.065);transition:background-color 0.16s ease,border-color 0.16s ease,transform 0.12s ease}
    .slv-row:active{transform:scale(0.99)}
    html.dark .slv-row{background:rgba(255,255,255,0.036);border-color:rgba(255,255,255,0.075)}
    .slv-row.is-done{background:rgba(16,185,129,0.075);border-color:rgba(16,185,129,0.26)}
    html.dark .slv-row.is-done{background:rgba(16,185,129,0.11);border-color:rgba(52,211,153,0.28)}
    .slv-check{width:20px;height:20px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;border:1.6px solid rgba(15,23,28,0.22);background:#FFFFFF;color:transparent;transition:all 0.16s ease}
    html.dark .slv-check{border-color:rgba(255,255,255,0.24);background:rgba(255,255,255,0.04)}
    .slv-row.is-done .slv-check{background:#10B981;border-color:#10B981;color:#FFFFFF}
    .slv-main{min-width:0;flex:1}
    .slv-size-line{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;line-height:1.2}
    .slv-size{font-size:12.5px;font-weight:800;color:#0F172A;white-space:nowrap}
    html.dark .slv-size{color:#FFFFFF}
    .slv-fmt{font-size:10.5px;font-weight:600;color:#64748B;white-space:nowrap}
    html.dark .slv-fmt{color:rgba(255,255,255,0.52)}
    .slv-note{font-size:10.5px;color:#64748B;margin-top:2px;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    html.dark .slv-note{color:rgba(255,255,255,0.52)}
    .slv-qty-col{flex-shrink:0;text-align:right;display:flex;flex-direction:column;align-items:flex-end;justify-content:center;padding-left:6px}
    .slv-qty-main{display:inline-flex;align-items:baseline;gap:2px;white-space:nowrap;line-height:1.05}
    .slv-qty-num{font-size:14.5px;font-weight:800;color:#0F172A}
    html.dark .slv-qty-num{color:#FFFFFF}
    .slv-row.is-done .slv-qty-num{color:#047857}
    html.dark .slv-row.is-done .slv-qty-num{color:#6EE7B7}
    .slv-qty-u{font-size:10px;font-weight:700;color:#64748B}
    html.dark .slv-qty-u{color:rgba(255,255,255,0.48)}
    .slv-packs{font-size:10px;font-weight:700;color:#64748B;white-space:nowrap;margin-top:2px;line-height:1.1}
    html.dark .slv-packs{color:rgba(255,255,255,0.52)}

    /* Expansiones dentro de Enfundado */
    .slv-exp-wrap{margin-top:9px;padding-top:9px;border-top:1px solid rgba(15,23,28,0.06)}
    html.dark .slv-exp-wrap{border-top-color:rgba(255,255,255,0.07)}
    .slv-exp-chips{display:flex;flex-wrap:wrap;gap:5px;align-items:center}
    .slv-exp-chip{display:inline-flex;align-items:center;gap:4px;padding:4px 8px;border-radius:999px;font-size:10.5px;font-weight:700;line-height:1.2;background:#F6F8FA;border:1px solid rgba(15,23,28,0.09);color:#475569;transition:all 0.14s ease}
    html.dark .slv-exp-chip{background:rgba(255,255,255,0.045);border-color:rgba(255,255,255,0.1);color:rgba(255,255,255,0.72)}
    .slv-exp-chip.is-on{background:rgba(13,148,136,0.12);border-color:rgba(13,148,136,0.34);color:#0F766E}
    html.dark .slv-exp-chip.is-on{background:rgba(45,212,191,0.16);border-color:rgba(45,212,191,0.35);color:#5EEAD4}
    .slv-exp-chip.is-add{border-style:dashed;color:#64748B;background:transparent}
    html.dark .slv-exp-chip.is-add{color:rgba(255,255,255,0.55)}
    .slv-exp-qty{font-size:9.5px;font-weight:800;opacity:0.75}
    .slv-custom-form{margin-top:8px;padding:9px;border-radius:11px;background:#F6F8FA;border:1px solid rgba(15,23,28,0.08)}
    html.dark .slv-custom-form{background:rgba(255,255,255,0.04);border-color:rgba(255,255,255,0.09)}
  `;
  document.head.appendChild(st);
}

function getPreferredSleevePackSize() {
  try {
    const v = Number(localStorage.getItem(SLEEVE_PACK_STORAGE_KEY));
    if (v === 50 || v === 100 || v === 110) return v;
  } catch (e) {}
  return 100;
}

function setPreferredSleevePackSize(sz) {
  const clean = (sz === 50 || sz === 110) ? sz : 100;
  try { localStorage.setItem(SLEEVE_PACK_STORAGE_KEY, String(clean)); } catch (e) {}
  return clean;
}

function getSleeveSizeKey(sleeveItem, idx = 0) {
  const raw = String(sleeveItem?.size || '').trim();
  return raw || `size_${idx}`;
}

function getEffectiveSleevesList(guide, gameObj) {
  const base = Array.isArray(guide?.sleeves) ? guide.sleeves : [];
  if (base.length === 0) return [];
  const merged = new Map();
  base.forEach((s, idx) => {
    const key = getSleeveSizeKey(s, idx);
    merged.set(key, {
      size: s.size,
      format: s.format || 'Estándar',
      qty: Number(s.qty) || 0,
      baseQty: Number(s.qty) || 0,
      expQty: 0,
      expNames: [],
      note: s.note || '',
    });
  });

  const activeOfficialIds = new Set(Array.isArray(gameObj?.sleeveExpansions) ? gameObj.sleeveExpansions : []);
  const officialList = Array.isArray(guide?.sleeveExpansions) ? guide.sleeveExpansions : [];
  officialList.forEach((exp) => {
    if (!exp || !activeOfficialIds.has(exp.id)) return;
    (exp.sleeves || []).forEach((es, eIdx) => {
      const key = getSleeveSizeKey(es, eIdx);
      const q = Number(es.qty) || 0;
      if (q <= 0) return;
      if (merged.has(key)) {
        const entry = merged.get(key);
        entry.qty += q;
        entry.expQty += q;
        entry.expNames.push(exp.name);
      } else {
        merged.set(key, {
          size: es.size,
          format: es.format || 'Estándar',
          qty: q,
          baseQty: 0,
          expQty: q,
          expNames: [exp.name],
          note: exp.name,
        });
      }
    });
  });

  const customList = Array.isArray(gameObj?.customSleeveExpansions) ? gameObj.customSleeveExpansions : [];
  customList.forEach((ce, cIdx) => {
    if (!ce || ce.enabled === false) return;
    const key = getSleeveSizeKey(ce, cIdx);
    const q = Number(ce.qty) || 0;
    if (q <= 0) return;
    if (merged.has(key)) {
      const entry = merged.get(key);
      entry.qty += q;
      entry.expQty += q;
      entry.expNames.push(ce.name || 'Extra');
    } else {
      merged.set(key, {
        size: ce.size,
        format: ce.format || 'Extra',
        qty: q,
        baseQty: 0,
        expQty: q,
        expNames: [ce.name || 'Extra'],
        note: ce.name || 'Expansión',
      });
    }
  });

  return Array.from(merged.values());
}

function isSleeveSizeChecked(gameObj, sleeveItem, idx = 0) {
  const key = getSleeveSizeKey(sleeveItem, idx);
  if (gameObj && gameObj.sleevedSizes && typeof gameObj.sleevedSizes === 'object' && key in gameObj.sleevedSizes) {
    return Boolean(gameObj.sleevedSizes[key]);
  }
  return Boolean(gameObj && gameObj.sleeved);
}

function getGameSleeveProgress(guide, gameObj) {
  const effective = getEffectiveSleevesList(guide, gameObj);
  if (effective.length === 0) {
    return { totalSizes: 0, doneSizes: 0, allDone: false, anyDone: false, noCards: Array.isArray(guide?.sleeves) && guide.sleeves.length === 0 };
  }
  let doneSizes = 0;
  effective.forEach((s, idx) => {
    if (isSleeveSizeChecked(gameObj, s, idx)) doneSizes += 1;
  });
  return {
    totalSizes: effective.length,
    doneSizes,
    allDone: doneSizes === effective.length,
    anyDone: doneSizes > 0,
    noCards: false,
  };
}

function renderSleevesSectionHtml(guide, gameObj, packSize = 100, { customExpOpen = false } = {}) {
  const rawSleeves = guide?.sleeves;
  if (!Array.isArray(rawSleeves)) return '';
  ensureRulesCompactUiStyles();
  const hasCards = rawSleeves.length > 0;

  if (!hasCards) {
    return `
      <section id="rg-sec-sleeves" class="rg-card">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <span class="rules-badge-icon is-nocards" aria-hidden="true">${SLEEVE_ICON_SVG}</span>
            <h4 class="rg-sec-title">Enfundado</h4>
          </div>
          <span class="slv-status-pill font-mono-num">— Sin cartas</span>
        </div>
      </section>
    `;
  }

  const effectiveSleeves = getEffectiveSleevesList(guide, gameObj);
  const totalCards = effectiveSleeves.reduce((s, x) => s + (Number(x.qty) || 0), 0);
  const prog = getGameSleeveProgress(guide, gameObj);
  const statusPillCls = prog.allDone ? 'is-done' : (prog.anyDone ? 'is-partial' : '');
  const statusPillTxt = prog.allDone
    ? '✓ Listo'
    : (prog.anyDone ? `${prog.doneSizes}/${prog.totalSizes}` : `${totalCards} c.`);

  const officialExps = Array.isArray(guide?.sleeveExpansions) ? guide.sleeveExpansions : [];
  const activeExpIds = new Set(Array.isArray(gameObj?.sleeveExpansions) ? gameObj.sleeveExpansions : []);
  const customExps = Array.isArray(gameObj?.customSleeveExpansions) ? gameObj.customSleeveExpansions : [];

  const knownSizes = rawSleeves.map((s) => ({ size: s.size, format: s.format || 'Estándar' }));
  const expChipsHtml = `
    <div class="slv-exp-wrap">
      <div class="slv-exp-chips">
        ${officialExps.map((exp) => {
          const isOn = activeExpIds.has(exp.id);
          const expTotal = (exp.sleeves || []).reduce((sum, x) => sum + (Number(x.qty) || 0), 0);
          return `
            <button type="button" data-gs="toggle-sleeve-exp" data-exp-id="${esc(exp.id)}"
              class="slv-exp-chip btn-tap ${isOn ? 'is-on' : ''}" aria-pressed="${isOn ? 'true' : 'false'}">
              <span>${isOn ? '✓' : '+'}</span>
              <span>${esc(exp.name)}</span>
              <span class="slv-exp-qty font-mono-num">+${expTotal}</span>
            </button>
          `;
        }).join('')}
        ${customExps.map((ce) => `
          <span class="slv-exp-chip is-on">
            <span>✓ ${esc(ce.name || 'Extra')}</span>
            <span class="slv-exp-qty font-mono-num">+${Number(ce.qty) || 0}</span>
            <button type="button" data-gs="remove-custom-exp" data-exp-id="${esc(ce.id)}"
              class="btn-tap ml-0.5 opacity-70 hover:opacity-100 leading-none" aria-label="Quitar ${esc(ce.name || 'expansión')}">✕</button>
          </span>
        `).join('')}
        <button type="button" data-gs="toggle-custom-exp-form"
          class="slv-exp-chip is-add btn-tap">
          <span>${customExpOpen ? '✕ Cerrar' : (officialExps.length > 0 || customExps.length > 0 ? '+ Otra' : '+ Expansión')}</span>
        </button>
      </div>

      ${customExpOpen ? `
        <div class="slv-custom-form space-y-2 anim-in">
          <div class="grid grid-cols-[1fr_76px] gap-1.5">
            <input id="slv-ce-name" type="text" maxlength="28" placeholder="Nombre (ej. Promo / Exp.)"
              class="h-8 input-pro rounded-lg px-2.5 text-[11.5px] font-semibold text-ink dark:text-white outline-none" />
            <input id="slv-ce-qty" type="number" inputmode="numeric" min="1" max="500" placeholder="Cartas"
              class="h-8 input-pro rounded-lg px-2 text-center font-mono-num text-[11.5px] font-bold text-ink dark:text-white outline-none" />
          </div>
          <div class="flex items-center gap-1.5">
            <select id="slv-ce-size" class="flex-1 min-w-0 h-8 input-pro rounded-lg px-2 text-[11px] font-semibold text-ink dark:text-white outline-none">
              ${knownSizes.map((ks) => `<option value="${esc(ks.size)}|${esc(ks.format)}">${esc(ks.size)} · ${esc(ks.format)}</option>`).join('')}
              <option value="63.5×88 mm|Estándar">63.5×88 mm · Estándar</option>
              <option value="56×87 mm|USA Estándar">56×87 mm · USA Estándar</option>
              <option value="44×68 mm|Mini Euro">44×68 mm · Mini Euro</option>
              <option value="70×120 mm|Tarot">70×120 mm · Tarot</option>
            </select>
            <button type="button" data-gs="add-custom-exp"
              class="btn-tap h-8 px-3 rounded-lg bg-emeraldBrand text-white text-[11px] font-extrabold shrink-0">
              Añadir
            </button>
          </div>
        </div>
      ` : ''}
    </div>
  `;

  return `
    <section id="rg-sec-sleeves" class="rg-card" style="--gs-col:${gameObj?.color || '#0D9488'};">
      <div class="slv-hdr">
        <div class="slv-hdr-left">
          <span class="rules-badge-icon is-sleeves" aria-hidden="true">${SLEEVE_ICON_SVG}</span>
          <h4 class="rg-sec-title truncate">Enfundado</h4>
          <span class="slv-status-pill font-mono-num ${statusPillCls}">${statusPillTxt}</span>
        </div>
        <div class="slv-pack-seg" role="group" aria-label="Cartas por paquete">
          ${[50, 100, 110].map((sz) => `
            <button type="button" data-gs="set-pack-size" data-val="${sz}"
              class="btn-tap slv-pack-btn font-mono-num ${packSize === sz ? 'is-active' : ''}">×${sz}</button>
          `).join('')}
        </div>
      </div>

      <div class="slv-list">
        ${effectiveSleeves.map((s, idx) => {
          const qty = Number(s.qty) || 0;
          const packs = Math.max(1, Math.ceil(qty / packSize));
          const sizeKey = getSleeveSizeKey(s, idx);
          const done = isSleeveSizeChecked(gameObj, s, idx);
          const noteLine = s.expQty > 0 && s.baseQty > 0
            ? `${s.note || 'Base'} · +${s.expQty} exp.`
            : s.note;
          return `
            <button type="button" data-gs="toggle-sleeve-size" data-size-key="${esc(sizeKey)}"
              class="slv-row btn-tap ${done ? 'is-done' : ''}" aria-pressed="${done ? 'true' : 'false'}">
              <span class="slv-check" aria-hidden="true">
                ${done ? `<svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>` : ''}
              </span>
              <div class="slv-main">
                <div class="slv-size-line">
                  <span class="slv-size font-mono-num">${esc(s.size)}</span>
                  <span class="slv-fmt">${esc(s.format || 'Estándar')}</span>
                </div>
                ${noteLine ? `<div class="slv-note">${esc(noteLine)}</div>` : ''}
              </div>
              <div class="slv-qty-col">
                <span class="slv-qty-main font-mono-num"><span class="slv-qty-num">${qty}</span><span class="slv-qty-u">c.</span></span>
                <span class="slv-packs font-mono-num">${packs} ${packs === 1 ? 'pack' : 'packs'}</span>
              </div>
            </button>
          `;
        }).join('')}
      </div>

      ${expChipsHtml}
    </section>
  `;
}

function renderStructuredRuleGuideHtml(guide, gameColor = '#227554', { gameObj = null, packSize = 100, customExpOpen = false } = {}) {
  if (!guide) return '';
  const setupMeta = rulesSectionMeta('setup');
  const turnMeta = rulesSectionMeta('turno');
  const scoreMeta = rulesSectionMeta('puntuacion');
  const faqMeta = rulesSectionMeta('dudas');
  const endMeta = rulesSectionMeta('fin');

  const scoreJumpLabel = guide.scoringTab || (
    /faccion/i.test(guide.scoringTitle || '') ? 'Facciones'
    : /jerarq/i.test(guide.scoringTitle || '') ? 'Jerarquía'
    : /accion/i.test(guide.scoringTitle || '') ? 'Acciones'
    : /victoria/i.test(guide.scoringTitle || '') ? 'Victoria'
    : /brote/i.test(guide.scoringTitle || '') ? 'Brotes'
    : /aterriz/i.test(guide.scoringTitle || '') ? 'Aterrizaje'
    : /misi/i.test(guide.scoringTitle || '') ? 'Misiones'
    : /carta/i.test(guide.scoringTitle || '') ? 'Cartas'
    : 'Puntos'
  );
  ensureRulesCompactUiStyles();
  const sleeveProg = getGameSleeveProgress(guide, gameObj);
  const jumpPills = [
    (guide.setup?.length || guide.setupTable) ? { id: 'rg-sec-setup', label: 'Setup', cls: setupMeta.cls, svg: setupMeta.svg } : null,
    guide.turn?.length ? { id: 'rg-sec-turn', label: 'Turno', cls: turnMeta.cls, svg: turnMeta.svg } : null,
    guide.scoring?.length ? { id: 'rg-sec-score', label: scoreJumpLabel, cls: scoreMeta.cls, svg: scoreMeta.svg } : null,
    guide.faq?.length ? { id: 'rg-sec-faq', label: 'Dudas', cls: faqMeta.cls, svg: faqMeta.svg, badge: guide.faq.length } : null,
    (guide.end || guide.tiebreak) ? { id: 'rg-sec-end', label: 'Fin', cls: endMeta.cls, svg: endMeta.svg } : null,
    Array.isArray(guide.sleeves) ? {
      id: 'rg-sec-sleeves',
      label: 'Fundas',
      cls: sleeveProg.noCards ? 'is-nocards' : 'is-sleeves',
      svg: SLEEVE_ICON_SVG,
      checked: sleeveProg.allDone,
      partial: !sleeveProg.allDone && sleeveProg.anyDone,
      noCards: sleeveProg.noCards,
      title: sleeveProg.noCards ? 'Sin cartas' : (sleeveProg.allDone ? 'Enfundado' : 'Fundas'),
    } : null,
  ].filter(Boolean);

  return `
    <div class="space-y-3">
      ${Array.isArray(guide.quick) && guide.quick.length > 0 ? `
        <div class="rg-quick-grid">
          ${guide.quick.slice(0, 4).map((q) => `
            <div class="rg-quick-cell">
              <span class="rg-quick-k font-mono-num">${esc(q.k)}</span>
              <span class="rg-quick-v">${esc(q.v)}</span>
            </div>
          `).join('')}
        </div>
      ` : ''}

      ${jumpPills.length > 1 ? `
        <div class="rg-jump-grid" style="--rg-cols:${jumpPills.length};" role="navigation" aria-label="Saltar a sección">
          ${jumpPills.map((p) => `
            <button type="button" data-rg-jump="${p.id}" class="btn-tap rg-jump-tile ${p.noCards ? 'is-muted' : ''}" title="${esc(p.title || p.label)}">
              <span class="rg-jump-ico ${p.cls}" aria-hidden="true">
                ${p.svg}
                ${p.badge ? `<span class="rg-jump-badge font-mono-num">${p.badge}</span>` : ''}
                ${p.checked ? `<span class="rg-jump-check"><svg class="w-2 h-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span>` : ''}
                ${p.partial ? `<span class="rg-jump-partial"></span>` : ''}
                ${p.noCards ? `<span class="rg-jump-nocards"><svg class="w-2 h-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"><line x1="6" y1="12" x2="18" y2="12"/></svg></span>` : ''}
              </span>
              <span class="rg-jump-lbl">${esc(p.label)}</span>
            </button>
          `).join('')}
        </div>
      ` : ''}

      ${(guide.setup?.length || guide.setupTable) ? `
        <section id="rg-sec-setup" class="rg-card" style="--gs-col:${gameColor};">
          <div class="rg-sec-hdr">
            <span class="rules-badge-icon ${setupMeta.cls}">${setupMeta.svg}</span>
            <h4 class="rg-sec-title">Preparación (Setup)</h4>
          </div>
          ${guide.setupTable && Array.isArray(guide.setupTable.rows) ? `
            <div class="rg-setup-table-wrap">
              <table class="rg-setup-table">
                <thead>
                  <tr>
                    ${(guide.setupTable.headers || []).map((h) => `<th>${esc(h)}</th>`).join('')}
                  </tr>
                </thead>
                <tbody>
                  ${guide.setupTable.rows.map((row) => `
                    <tr>
                      ${row.map((cell, ci) => `<td class="${ci === 0 ? 'is-key font-mono-num' : ''}">${esc(cell)}</td>`).join('')}
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : ''}
          ${guide.setup?.length ? `
            <ul class="rg-bullet-list">
              ${guide.setup.map((item) => `<li>${formatRulesBodyRichHtml(item)}</li>`).join('')}
            </ul>
          ` : ''}
        </section>
      ` : ''}

      ${guide.turn?.length ? `
        <section id="rg-sec-turn" class="rg-card" style="--gs-col:${gameColor};">
          <div class="rg-sec-hdr">
            <span class="rules-badge-icon ${turnMeta.cls}">${turnMeta.svg}</span>
            <h4 class="rg-sec-title">Cómo se juega</h4>
          </div>
          <ol class="rg-steps-list">
            ${guide.turn.map((step, i) => {
              const isObj = step && typeof step === 'object';
              const mainText = isObj ? step.text : step;
              const opts = isObj && Array.isArray(step.options) ? step.options : [];
              return `
                <li>
                  <span class="rg-step-num font-mono-num">${i + 1}</span>
                  <div class="rg-step-body">
                    <div>${formatRulesBodyRichHtml(mainText)}</div>
                    ${opts.length > 0 ? `
                      <div class="rg-subopts">
                        ${opts.map((opt) => {
                          const tag = String(opt.tag || '').trim();
                          const isBullet = !tag || tag === '•';
                          return `
                            <div class="rg-subopt-row">
                              ${isBullet
                                ? `<span class="rg-subopt-dot" aria-hidden="true"></span>`
                                : `<span class="rg-subopt-tag font-mono-num">${esc(tag)}</span>`}
                              <span class="rg-subopt-text">${formatRulesBodyRichHtml(opt.text || '', { allowStepBadges: true })}</span>
                            </div>
                          `;
                        }).join('')}
                      </div>
                    ` : ''}
                  </div>
                </li>
              `;
            }).join('')}
          </ol>
        </section>
      ` : ''}

      ${guide.scoring?.length ? `
        <section id="rg-sec-score" class="rg-card" style="--gs-col:${gameColor};">
          <div class="rg-sec-hdr">
            <span class="rules-badge-icon ${scoreMeta.cls}">${scoreMeta.svg}</span>
            <h4 class="rg-sec-title">${esc(guide.scoringTitle || 'Puntuación y Reglas Clave')}</h4>
          </div>
          <div class="rg-score-table">
            ${guide.scoring.map((row) => `
              <div class="rg-score-row">
                <div class="min-w-0 flex-1">
                  <div class="rg-score-k">${esc(row.k)}</div>
                  ${row.note ? `<div class="rg-score-note">${formatRulesBodyRichHtml(row.note)}</div>` : ''}
                </div>
                <span class="rg-score-v font-mono-num">${esc(row.v)}</span>
              </div>
            `).join('')}
          </div>
        </section>
      ` : ''}

      ${guide.faq?.length ? `
        <section id="rg-sec-faq" class="rg-card" style="--gs-col:${gameColor};">
          <div class="rg-sec-hdr">
            <span class="rules-badge-icon ${faqMeta.cls}">${faqMeta.svg}</span>
            <h4 class="rg-sec-title">Dudas frecuentes en mesa</h4>
          </div>
          <div class="rg-faq-list">
            ${guide.faq.map((f) => `
              <div class="rg-faq-item">
                <div class="rg-faq-q">
                  <span class="rg-faq-qmark font-mono-num">?</span>
                  <span>${esc(f.q)}</span>
                </div>
                <div class="rg-faq-a">${formatRulesBodyRichHtml(f.a)}</div>
              </div>
            `).join('')}
          </div>
        </section>
      ` : ''}

      ${(guide.end || guide.tiebreak) ? `
        <section id="rg-sec-end" class="rg-card is-end-card" style="--gs-col:${gameColor};">
          ${guide.end ? `
            <div class="rg-end-body">
              <div class="rg-sec-hdr mb-1.5">
                <span class="rules-badge-icon ${endMeta.cls}">${endMeta.svg}</span>
                <h4 class="rg-sec-title">Fin de partida</h4>
              </div>
              <p class="rules-row-body">${formatRulesBodyRichHtml(guide.end)}</p>
            </div>
          ` : ''}
          ${guide.tiebreak ? `
            <div class="rules-tiebreak-box">
              <span class="rules-tiebreak-tag">Desempate</span>
              <span class="text-[11.5px] font-semibold text-ink dark:text-white/90 leading-snug">${formatRulesBodyRichHtml(guide.tiebreak)}</span>
            </div>
          ` : ''}
        </section>
      ` : ''}

      ${Array.isArray(guide.sleeves) ? renderSleevesSectionHtml(guide, gameObj, packSize, { customExpOpen }) : ''}
    </div>
  `;
}

function openGameSheetModal(gameId, { initialTab = 'rules' } = {}) {
  const initialGame = games.find((x) => x.id === gameId);
  if (!initialGame) return;

  const openedInHome = isShelfHomeMode();
  const candidates = typeof getScopedShelfProfileCandidates === 'function'
    ? getScopedShelfProfileCandidates()
    : getShelfProfileCandidates();
  let activeKey = getActiveShelfProfile().key;
  const draftRatings = {};
  const draftFavs = {};
  candidates.forEach((c) => {
    draftRatings[c.key] = getGameRatingFor(initialGame, c.key);
    draftFavs[c.key] = isGameFavoriteFor(initialGame, c.key);
  });

  let activeTab = initialTab === 'sheet' ? 'sheet' : 'rules';
  let rulesLibReady = Boolean(window.GAME_RULES_LIBRARY && typeof window.GAME_RULES_LIBRARY === 'object');
  const getStructuredGuide = (gid) => (window.GAME_RULES_LIBRARY && window.GAME_RULES_LIBRARY[gid]) || null;

  const rawStoredNotes = initialGame.rulesNotes !== undefined ? String(initialGame.rulesNotes) : '';
  const hasCustomHouseText = !isLegacyOrDefaultRulesText(initialGame.id, rawStoredNotes);
  let tempHouseNotes = hasCustomHouseText ? rawStoredNotes : '';
  let tempCustomGameNotes = rawStoredNotes || (DEFAULT_RULES_NOTES[initialGame.id] || '');
  let editingNotes = false;
  let sleevePackSize = getPreferredSleevePackSize();
  let customExpOpen = false;

  if (!rulesLibReady) {
    ensureRulesLibraryLoaded().then((lib) => {
      rulesLibReady = true;
      const backdrop = document.getElementById('modal-backdrop');
      if (lib && backdrop && !backdrop.classList.contains('hidden')) {
        renderSheet();
      }
    });
  }

  const commitSheetChanges = (liveGame, { saveProfileData = true, saveNotes = true, toastMsg = '' } = {}) => {
    const ta = document.getElementById('gs-rules-textarea');
    const guide = getStructuredGuide(liveGame.id);
    if (ta) {
      if (guide) tempHouseNotes = ta.value;
      else tempCustomGameNotes = ta.value;
    }

    if (saveProfileData) {
      candidates.forEach((c) => {
        setGameRatingFor(liveGame, draftRatings[c.key] || 0, c.key);
        setGameFavoriteFor(liveGame, Boolean(draftFavs[c.key]), c.key);
      });
      if (openedInHome) {
        uiState.lastPersonProfileKey = activeKey;
        try { localStorage.setItem(KEYS.SHELF_PROFILE, activeKey); } catch (e) {}
      } else {
        setActiveShelfProfile(activeKey);
      }
    }

    if (saveNotes) {
      const nextNotes = (guide ? tempHouseNotes : tempCustomGameNotes).trim();
      const prevStored = String(liveGame.rulesNotes || '').trim();
      if (guide) {
        if (nextNotes) {
          if (nextNotes !== prevStored) {
            liveGame.rulesNotes = nextNotes;
            liveGame.rulesUpdatedAt = Date.now();
          }
        } else if (!isLegacyOrDefaultRulesText(liveGame.id, prevStored)) {
          liveGame.rulesNotes = DEFAULT_RULES_NOTES[liveGame.id] || '';
          liveGame.rulesUpdatedAt = Date.now();
        }
      } else if (nextNotes !== prevStored) {
        liveGame.rulesNotes = nextNotes;
        liveGame.rulesUpdatedAt = Date.now();
      }
    }

    saveGamesLocal();
    renderActiveTab();
    if (toastMsg) showToast(toastMsg, 'success');
  };

  const renderSheet = () => {
    const g = games.find((x) => x.id === gameId) || initialGame;
    const guide = getStructuredGuide(g.id);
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
        const nowD = new Date();
        const todayMidnight = new Date(nowD.getFullYear(), nowD.getMonth(), nowD.getDate()).getTime();
        daysSince = Math.max(0, Math.round((todayMidnight - matchMidnight) / 86400000));
      }
    }

    const tempRating = draftRatings[curProf.key] || 0;
    const tempFav = Boolean(draftFavs[curProf.key]);
    const otherRatings = candidates
      .filter((c) => c.key !== curProf.key && ((draftRatings[c.key] || 0) > 0 || draftFavs[c.key]))
      .map((c) => ({ name: c.name, key: c.key, rating: draftRatings[c.key] || 0, fav: Boolean(draftFavs[c.key]), color: getPlayerColor(c.name) }));

    const playersSpan = `${g.minPlayers || 1}${g.maxPlayers && g.maxPlayers !== (g.minPlayers || 1) ? `–${g.maxPlayers}` : ''} jug`;

    const tabsBarHtml = `
      <div class="rg-tabs-bar" role="tablist">
        <button type="button" data-gs="switch-tab" data-tab="rules" role="tab" aria-selected="${activeTab === 'rules' ? 'true' : 'false'}"
          class="btn-tap rg-tab-btn ${activeTab === 'rules' ? 'is-active' : ''}">
          <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>
          <span>Reglas de mesa</span>
        </button>
        <button type="button" data-gs="switch-tab" data-tab="sheet" role="tab" aria-selected="${activeTab === 'sheet' ? 'true' : 'false'}"
          class="btn-tap rg-tab-btn ${activeTab === 'sheet' ? 'is-active' : ''}">
          <span class="star-glyph text-xs leading-none">★</span>
          <span>Ficha y notas</span>
        </button>
      </div>
    `;

    let tabBodyHtml = '';

    if (activeTab === 'rules') {
      const houseNoteVal = tempHouseNotes.trim();
      const houseSectionHtml = guide ? (
        editingNotes ? `
          <div class="rg-house-box is-editing space-y-2 anim-in">
            <div class="flex items-center justify-between gap-2">
              <span class="font-mono-num text-[10px] font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">Reglas de casa / Tus apuntes</span>
              ${houseNoteVal ? `<button type="button" data-gs="clear-house-notes" class="btn-tap text-[10.5px] font-bold text-coralBrand">Borrar nota</button>` : ''}
            </div>
            <textarea id="gs-rules-textarea" rows="4" maxlength="1400" placeholder="Ej: Regla especial de casa o recordatorio rápido..."
              class="w-full input-pro rounded-xl p-2.5 text-xs leading-relaxed text-ink dark:text-white outline-none resize-none">${esc(tempHouseNotes)}</textarea>
            <div class="flex items-center justify-end gap-1.5">
              <button type="button" data-gs="toggle-edit-rules" class="btn-tap px-3 py-1.5 rounded-lg text-[11px] font-bold bg-black/[0.05] dark:bg-white/10 text-inkMuted dark:text-white/75">Cancelar</button>
              <button type="button" data-gs="save-notes-inline" class="btn-tap px-3.5 py-1.5 rounded-lg text-[11px] font-extrabold bg-emeraldBrand text-white">Guardar nota</button>
            </div>
          </div>
        ` : (houseNoteVal ? `
          <div class="rg-house-box anim-in">
            <div class="flex items-center justify-between gap-2 mb-1">
              <span class="font-mono-num text-[10px] font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">Reglas de casa</span>
              <button type="button" data-gs="toggle-edit-rules" class="btn-tap text-[10.5px] font-bold text-amber-800 dark:text-amber-200 hover:underline">Editar</button>
            </div>
            <p class="text-xs leading-relaxed text-ink dark:text-white/90 whitespace-pre-line">${formatRulesBodyRichHtml(houseNoteVal)}</p>
          </div>
        ` : '')
      ) : '';

      const customRulesHtml = !guide ? (
        editingNotes ? `
          <div class="space-y-2 anim-in">
            <textarea id="gs-rules-textarea" rows="9" maxlength="2400" placeholder="Usa etiquetas como:\nSetup: ...\nTurno: 1) ... 2) ...\nPuntuación: ...\nDesempate: ..."
              class="w-full input-pro rounded-2xl p-3 text-xs leading-relaxed text-ink dark:text-white outline-none resize-none">${esc(tempCustomGameNotes)}</textarea>
            <div class="flex items-center justify-end gap-1.5">
              <button type="button" data-gs="toggle-edit-rules" class="btn-tap px-3 py-1.5 rounded-lg text-[11px] font-bold bg-black/[0.05] dark:bg-white/10 text-inkMuted dark:text-white/75">Cancelar</button>
              <button type="button" data-gs="save-notes-inline" class="btn-tap px-3.5 py-1.5 rounded-lg text-[11px] font-extrabold bg-emeraldBrand text-white">Guardar reglas</button>
            </div>
          </div>
        ` : formatRulesNotesHtml(tempCustomGameNotes, g.color)
      ) : '';

      tabBodyHtml = `
        <div class="rg-hero-strip" style="--g-c1:${g.color}; --g-c2:${g.color2 || g.color};">
          <div class="flex items-center justify-between gap-2.5 relative z-10">
            <div class="flex items-center gap-2.5 min-w-0 flex-1">
              <span class="w-9 h-9 rounded-xl bg-white/18 border border-white/25 flex items-center justify-center shrink-0 text-white">
                ${gameIconSvg(g.icon, 'w-5 h-5')}
              </span>
              <div class="min-w-0 flex-1">
                <div class="font-display text-[14.5px] font-extrabold text-white leading-snug">${esc(g.name)}</div>
                <div class="text-[11px] font-medium text-white/85 mt-0.5 leading-snug">
                  ${guide?.edition ? esc(guide.edition) : esc(g.tagline || `${playersSpan} · ${g.defaultDuration || 30} min`)}
                </div>
              </div>
            </div>
            <button type="button" data-gs="toggle-edit-rules"
              class="btn-tap rg-house-btn shrink-0">
              ${editingNotes ? 'Cerrar' : (guide ? (houseNoteVal ? '✎ Casa' : '+ Casa') : 'Editar')}
            </button>
          </div>
        </div>

        ${houseSectionHtml}
        ${guide ? renderStructuredRuleGuideHtml(guide, g.color, { gameObj: g, packSize: sleevePackSize, customExpOpen }) : (!rulesLibReady ? `
          <div class="p-6 text-center text-xs text-inkMuted dark:text-white/55">Cargando guía completa…</div>
        ` : customRulesHtml)}
      `;
    } else {
      tabBodyHtml = `
        <div class="cover-sheen p-4 rounded-2xl text-white relative" style="background: linear-gradient(135deg, ${g.color}, ${g.color2 || g.color});">
          <div class="cover-watermark">${gameIconSvg(g.icon, 'w-20 h-20')}</div>
          ${isExternalGame(g) ? `
            <div class="relative z-10 mb-2.5 flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-black/28 border border-amber-300/35">
              <span class="text-[10.5px] font-bold text-amber-200 truncate">Juego externo · ${esc(formatExternalOwnerLabel(g))}</span>
              <button type="button" data-gs="promote-external"
                class="btn-tap px-2.5 py-1 rounded-lg bg-white text-pine text-[10px] font-extrabold shrink-0">
                Pasar a mi ludoteca
              </button>
            </div>
          ` : ''}
          <div class="flex items-center justify-between gap-2 relative z-10">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-10 h-10 rounded-xl bg-white/18 border border-white/25 flex items-center justify-center shrink-0">
                ${gameIconSvg(g.icon, 'w-5 h-5')}
              </div>
              <div class="min-w-0">
                <div class="font-display text-base font-extrabold leading-tight truncate">${esc(g.name)}</div>
                <div class="text-[11px] text-white/85 mt-0.5">${playersSpan} · ${g.defaultDuration || 30} min · ${gMatches.length} ${gMatches.length === 1 ? 'partida' : 'partidas'}</div>
              </div>
            </div>
            <button type="button" data-gs="toggle-fav"
              class="btn-tap px-2.5 py-1.5 rounded-xl bg-black/22 border border-white/18 text-xs font-extrabold inline-flex items-center gap-1 shrink-0 ${tempFav ? 'text-amber-300' : 'text-white/80'}">
              <span class="star-glyph">${tempFav ? '★' : '☆'}</span>
              <span>${tempFav ? 'Favorito' : 'Fav'}</span>
            </button>
          </div>
          <div class="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-white/80 relative z-10">
            <span>${formatDustyLabel(daysSince)}</span>
            ${(() => {
              const wInfo = getGameWeightInfo(g);
              const badgeTxt = g.scoringType === 'coop'
                ? `Coop · ${wInfo.label}`
                : `Peso: ${wInfo.label} (${wInfo.hint})`;
              return `<span class="px-2 py-0.5 rounded-lg bg-black/22 border border-white/15 text-[10px] font-extrabold text-white/90 tabular-nums">${esc(badgeTxt)}</span>`;
            })()}
          </div>
        </div>

        ${(() => {
          const gTags = getGameTags(g);
          if (gTags.length === 0) return '';
          return `
            <div class="flex flex-wrap items-center gap-1.5">
              ${gTags.map((tid) => renderGameTagPillHtml(tid, { interactive: false })).join('')}
            </div>
          `;
        })()}

        <div class="space-y-2.5">
          ${candidates.length > 1 ? `
            <div class="scroll-strip no-scrollbar">
              ${candidates.map((c) => {
                const isSel = c.key === curProf.key;
                const cRat = draftRatings[c.key] || 0;
                const pCol = getPlayerColor(c.name);
                const pColDark = getPlayerColorOnDark(c.name);
                return `
                  <button type="button" data-gs="switch-profile" data-key="${esc(c.key)}"
                    class="profile-chip is-tinted btn-tap shrink-0 ${isSel ? 'is-active' : ''}"
                    style="--chip-col:${pCol}; --chip-col-dark:${pColDark};">
                    ${renderPlayerAvatarHtml(c.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
                    <span>${esc(c.name)}</span>
                    ${cRat > 0 ? `<span class="text-[10px] font-extrabold tabular-nums text-goldBrand dark:text-amber-300"><span class="star-glyph">★</span>${formatStarRating(cRat)}</span>` : ''}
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
                  ${o.rating > 0 ? `<strong class="text-goldBrand"><span class="star-glyph">★</span> ${formatStarRating(o.rating)}</strong>` : '<strong class="text-goldBrand"><span class="star-glyph">★</span> Fav</strong>'}
                </button>
              `).join('')}
            </div>
          ` : ''}
        </div>

        <div class="pt-2 border-t border-black/[0.06] dark:border-white/10 grid grid-cols-3 gap-1.5">
          <button type="button" data-gs="quick-log" class="btn-tap py-2 px-2 rounded-xl bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 text-[11px] font-extrabold">+ Registrar</button>
          <button type="button" data-gs="edit-game" class="btn-tap py-2 px-2 rounded-xl bg-canvas dark:bg-surfaceDarkAlt border border-black/[0.07] dark:border-white/10 text-ink dark:text-white/85 text-[11px] font-bold">Editar juego</button>
          <button type="button" data-gs="delete-game" class="btn-tap py-2 px-2 rounded-xl bg-coralBrand/10 text-coralBrand text-[11px] font-bold">Eliminar</button>
        </div>
      `;
    }

    const bodyHtml = `
      <div class="space-y-3.5">
        ${tabsBarHtml}
        ${tabBodyHtml}
      </div>
    `;

    const modalActions = activeTab === 'rules'
      ? [
          {
            label: '+ Registrar',
            className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/15 text-emeraldBrand dark:text-emerald-300',
            onClick: () => {
              const lg = games.find((x) => x.id === gameId);
              if (lg) {
                if (typeof selectDraftGame === 'function') {
                  selectDraftGame(lg.id, { cancelEdit: true });
                } else {
                  draft.gameId = lg.id;
                  draft.duration = lg.defaultDuration || 30;
                  saveDraftLocal();
                }
                switchTab('log', { resetScroll: true });
              }
            },
          },
          {
            label: 'Cerrar',
            className: 'btn-tap px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-pine dark:bg-emeraldBrand text-white',
          },
        ]
      : [
          { label: 'Cerrar' },
          {
            label: 'Guardar ficha',
            className: 'btn-tap px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
            onClick: () => {
              const liveGame = games.find((x) => x.id === gameId) || g;
              commitSheetChanges(liveGame, { saveProfileData: true, saveNotes: true, toastMsg: `Ficha de ${liveGame.name} guardada` });
            },
          },
        ];

    openModal({
      title: activeTab === 'rules' ? g.name : `Ficha · ${g.name}`,
      subtitle: activeTab === 'rules'
        ? `${playersSpan} · ${g.defaultDuration || 30} min · Guía de mesa`
        : 'Valoraciones, favoritos y ajustes del juego',
      bodyHtml,
      actions: modalActions,
    });

    const bodyEl = document.getElementById('modal-body');
    const modalCardEl = document.getElementById('modal-card');
    const modalTitleEl = document.getElementById('modal-title');
    if (bodyEl && modalCardEl) {
      let topBtn = document.getElementById('rg-scroll-top-btn');
      if (!topBtn) {
        topBtn = document.createElement('button');
        topBtn.id = 'rg-scroll-top-btn';
        topBtn.type = 'button';
        topBtn.className = 'rg-scroll-top-btn btn-tap';
        topBtn.title = 'Volver arriba';
        topBtn.setAttribute('aria-label', 'Volver arriba');
        topBtn.innerHTML = `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>`;
        modalCardEl.appendChild(topBtn);
      }
      const scrollRulesToTop = () => {
        bodyEl.scrollTo({ top: 0, behavior: 'smooth' });
        try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
      };
      topBtn.onclick = scrollRulesToTop;
      const syncTopBtnVis = () => {
        const show = activeTab === 'rules' && bodyEl.scrollTop > 180;
        topBtn.classList.toggle('is-visible', show);
      };
      bodyEl.onscroll = syncTopBtnVis;
      syncTopBtnVis();
      if (modalTitleEl && activeTab === 'rules') {
        modalTitleEl.dataset.rgTopBound = '1';
        modalTitleEl.style.cursor = 'pointer';
        modalTitleEl.title = 'Toca para volver arriba';
        modalTitleEl.onclick = scrollRulesToTop;
      }
    }
    const taEl = document.getElementById('gs-rules-textarea');
    if (taEl) {
      taEl.addEventListener('input', (e) => {
        if (guide) tempHouseNotes = e.target.value;
        else tempCustomGameNotes = e.target.value;
      });
    }
    if (activeTab === 'sheet') {
      bindStarScrubber(bodyEl, {
        onCommit: (val) => {
          draftRatings[activeKey] = val;
          renderSheet();
        },
      });
    }
    bodyEl.onclick = (e) => {
      const jumpBtn = e.target.closest('[data-rg-jump]');
      if (jumpBtn) {
        const targetEl = document.getElementById(jumpBtn.dataset.rgJump);
        if (targetEl && bodyEl) {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          try { if (navigator.vibrate) navigator.vibrate(4); } catch (err) {}
        }
        return;
      }

      const el = e.target.closest('[data-gs]');
      if (!el) return;
      const act = el.dataset.gs;
      if (act === 'switch-tab') {
        const nextTab = el.dataset.tab === 'sheet' ? 'sheet' : 'rules';
        if (nextTab !== activeTab) {
          activeTab = nextTab;
          editingNotes = false;
          try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
          renderSheet();
        }
      } else if (act === 'switch-profile') {
        activeKey = el.dataset.key || activeKey;
        renderSheet();
      } else if (act === 'toggle-sleeve-size' || act === 'toggle-sleeved') {
        const liveGame = games.find((x) => x.id === gameId);
        if (liveGame) {
          const nowSlvTs = Date.now();
          const curGuide = getStructuredGuide(liveGame.id);
          const slList = getEffectiveSleevesList(curGuide, liveGame);
          if (act === 'toggle-sleeve-size' && slList.length > 0) {
            const targetKey = el.dataset.sizeKey || '';
            const nextMap = {};
            slList.forEach((s, idx) => {
              const sk = getSleeveSizeKey(s, idx);
              nextMap[sk] = isSleeveSizeChecked(liveGame, s, idx);
            });
            if (targetKey) nextMap[targetKey] = !nextMap[targetKey];
            liveGame.sleevedSizes = nextMap;
            liveGame.sleeved = slList.every((s, idx) => Boolean(nextMap[getSleeveSizeKey(s, idx)]));
            liveGame.sleevedUpdatedAt = nowSlvTs;
            liveGame.metaUpdatedAt = nowSlvTs;
            saveGamesLocal();
            try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
            if (liveGame.sleeved) {
              showToast(`${liveGame.name} enfundado al completo ✓`, 'success');
            } else if (targetKey && nextMap[targetKey]) {
              showToast(`${targetKey} marcado como enfundado`, 'neutral');
            } else if (targetKey) {
              showToast(`${targetKey} sin enfundar`, 'neutral');
            }
          } else {
            liveGame.sleeved = !liveGame.sleeved;
            if (slList.length > 0) {
              const nextMap = {};
              slList.forEach((s, idx) => { nextMap[getSleeveSizeKey(s, idx)] = liveGame.sleeved; });
              liveGame.sleevedSizes = nextMap;
            }
            liveGame.sleevedUpdatedAt = nowSlvTs;
            liveGame.metaUpdatedAt = nowSlvTs;
            saveGamesLocal();
            try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
            showToast(liveGame.sleeved ? `${liveGame.name} enfundado ✓` : `${liveGame.name} sin enfundar`, 'neutral');
          }
          renderSheet();
        }
      } else if (act === 'toggle-sleeve-exp') {
        const liveGame = games.find((x) => x.id === gameId);
        const expId = el.dataset.expId || '';
        if (liveGame && expId) {
          const curGuide = getStructuredGuide(liveGame.id);
          const prev = Array.isArray(liveGame.sleeveExpansions) ? [...liveGame.sleeveExpansions] : [];
          const i = prev.indexOf(expId);
          if (i >= 0) prev.splice(i, 1);
          else prev.push(expId);
          if (prev.length > 0) liveGame.sleeveExpansions = prev;
          else delete liveGame.sleeveExpansions;
          const slNow = getEffectiveSleevesList(curGuide, liveGame);
          if (slNow.length > 0 && liveGame.sleevedSizes) {
            liveGame.sleeved = slNow.every((s, idx) => isSleeveSizeChecked(liveGame, s, idx));
          }
          const nowSlvTs = Date.now();
          liveGame.sleevedUpdatedAt = nowSlvTs;
          liveGame.metaUpdatedAt = nowSlvTs;
          saveGamesLocal();
          try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
          renderSheet();
        }
      } else if (act === 'toggle-custom-exp-form') {
        customExpOpen = !customExpOpen;
        renderSheet();
        if (customExpOpen) {
          const inp = document.getElementById('slv-ce-name');
          if (inp) setTimeout(() => inp.focus(), 30);
        }
      } else if (act === 'add-custom-exp') {
        const liveGame = games.find((x) => x.id === gameId);
        const nameInp = document.getElementById('slv-ce-name');
        const qtyInp = document.getElementById('slv-ce-qty');
        const sizeSel = document.getElementById('slv-ce-size');
        const expName = (nameInp?.value || '').trim() || 'Expansión';
        const qtyVal = Math.max(0, Math.min(500, Math.round(Number(qtyInp?.value) || 0)));
        if (!qtyVal) {
          showToast('Indica cuántas cartas añade', 'neutral');
          if (qtyInp) qtyInp.focus();
          return;
        }
        const [szStr, fmtStr] = String(sizeSel?.value || '63.5×88 mm|Estándar').split('|');
        if (liveGame) {
          const curGuide = getStructuredGuide(liveGame.id);
          if (!Array.isArray(liveGame.customSleeveExpansions)) liveGame.customSleeveExpansions = [];
          liveGame.customSleeveExpansions.push({
            id: `ce_${Date.now().toString(36)}`,
            name: expName,
            size: szStr || '63.5×88 mm',
            format: fmtStr || 'Estándar',
            qty: qtyVal,
          });
          const slNow = getEffectiveSleevesList(curGuide, liveGame);
          if (slNow.length > 0 && liveGame.sleevedSizes) {
            liveGame.sleeved = slNow.every((s, idx) => isSleeveSizeChecked(liveGame, s, idx));
          }
          const nowSlvTs = Date.now();
          liveGame.sleevedUpdatedAt = nowSlvTs;
          liveGame.metaUpdatedAt = nowSlvTs;
          customExpOpen = false;
          saveGamesLocal();
          try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
          showToast(`+${qtyVal} cartas (${expName}) añadidas`, 'success');
          renderSheet();
        }
      } else if (act === 'remove-custom-exp') {
        const liveGame = games.find((x) => x.id === gameId);
        const expId = el.dataset.expId || '';
        if (liveGame && expId && Array.isArray(liveGame.customSleeveExpansions)) {
          const curGuide = getStructuredGuide(liveGame.id);
          liveGame.customSleeveExpansions = liveGame.customSleeveExpansions.filter((ce) => ce.id !== expId);
          if (liveGame.customSleeveExpansions.length === 0) delete liveGame.customSleeveExpansions;
          const slNow = getEffectiveSleevesList(curGuide, liveGame);
          if (slNow.length > 0 && liveGame.sleevedSizes) {
            liveGame.sleeved = slNow.every((s, idx) => isSleeveSizeChecked(liveGame, s, idx));
          }
          const nowSlvTs = Date.now();
          liveGame.sleevedUpdatedAt = nowSlvTs;
          liveGame.metaUpdatedAt = nowSlvTs;
          saveGamesLocal();
          try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
          renderSheet();
        }
      } else if (act === 'set-pack-size') {
        sleevePackSize = setPreferredSleevePackSize(Number(el.dataset.val) || 100);
        try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
        renderSheet();
      } else if (act === 'toggle-fav') {
        draftFavs[activeKey] = !draftFavs[activeKey];
        renderSheet();
      } else if (act === 'set-rating') {
        draftRatings[activeKey] = Number(el.dataset.val) || 0;
        renderSheet();
      } else if (act === 'toggle-edit-rules') {
        const ta = document.getElementById('gs-rules-textarea');
        if (ta) {
          if (guide) tempHouseNotes = ta.value;
          else tempCustomGameNotes = ta.value;
        }
        editingNotes = !editingNotes;
        renderSheet();
      } else if (act === 'clear-house-notes') {
        tempHouseNotes = '';
        const liveGame = games.find((x) => x.id === gameId) || g;
        editingNotes = false;
        commitSheetChanges(liveGame, { saveProfileData: false, saveNotes: true, toastMsg: 'Reglas de casa eliminadas' });
        renderSheet();
      } else if (act === 'save-notes-inline') {
        const liveGame = games.find((x) => x.id === gameId) || g;
        editingNotes = false;
        commitSheetChanges(liveGame, { saveProfileData: false, saveNotes: true, toastMsg: 'Notas guardadas' });
        renderSheet();
      } else if (act === 'quick-log') {
        closeModal();
        const lg = games.find((x) => x.id === gameId);
        if (lg) {
          if (typeof selectDraftGame === 'function') {
            selectDraftGame(lg.id, { cancelEdit: true });
          } else {
            draft.gameId = lg.id;
            draft.duration = lg.defaultDuration || 30;
            saveDraftLocal();
          }
          switchTab('log', { resetScroll: true });
        }
      } else if (act === 'promote-external') {
        if (promoteExternalGameToOwned(gameId)) {
          showToast(`"${g.name}" pasó a tu ludoteca propia`, 'success');
          renderActiveTab();
          renderSheet();
        }
      } else if (act === 'edit-game') {
        const lg = games.find((x) => x.id === gameId);
        if (lg) {
          pushCurrentModalToStack(() => openGameSheetModal(gameId, { initialTab: activeTab }));
          openGameModal(lg);
        }
      } else if (act === 'delete-game') {
        closeModal();
        confirmDeleteGame(gameId);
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
  const scopeRes = typeof getStatsScopeResolution === 'function'
    ? getStatsScopeResolution()
    : { active: false, label: '', enabledKeysSet: null, filteredMatches: matchHistory };
  const isScopeActive = Boolean(scopeRes && scopeRes.active);
  const allowedKeysSet = isScopeActive && scopeRes.enabledKeysSet && scopeRes.enabledKeysSet.size > 0
    ? scopeRes.enabledKeysSet
    : null;
  const baseMatches = isScopeActive ? (scopeRes.filteredMatches || []) : (matchHistory || []);

  const candidates = typeof getScopedShelfProfileCandidates === 'function'
    ? getScopedShelfProfileCandidates()
    : getShelfProfileCandidates();
  let scopeKey = initialScope && initialScope !== 'all'
    ? (candidates.some((c) => c.key === normName(initialScope)) ? normName(initialScope) : 'all')
    : 'all';

  const roundedStarHtml = (extraCls = '') =>
    `<span class="star-glyph ${extraCls}">★</span>`;

  const renderOverview = () => {
    const isMedia = scopeKey === 'all';
    const activeProf = !isMedia ? (candidates.find((c) => c.key === scopeKey) || null) : null;

    const ownedForRatings = typeof getOwnedGames === 'function' ? getOwnedGames() : games;
    const items = ownedForRatings.map((g) => {
      const raters = candidates
        .map((c) => ({ ...c, rating: getGameRatingFor(g, c.key), fav: isGameFavoriteFor(g, c.key) }))
        .filter((r) => r.rating > 0)
        .sort((a, b) => b.rating - a.rating);
      const avgInfo = typeof getScopedGameAverageRating === 'function'
        ? getScopedGameAverageRating(g, allowedKeysSet)
        : getGameAverageRating(g);
      const score = isMedia ? avgInfo.avg : getGameRatingFor(g, scopeKey);
      const fav = isMedia
        ? (typeof isGameFavoriteByKeys === 'function' ? isGameFavoriteByKeys(g, allowedKeysSet) : isGameFavoriteByAny(g))
        : isGameFavoriteFor(g, scopeKey);
      const plays = baseMatches.filter((m) => m.gameId === g.id).length;
      const isUnanimous = isMedia && candidates.length >= 2 && avgInfo.count >= candidates.length && score >= 4.95;
      return { g, raters, score, avgCount: avgInfo.count, fav, plays, isUnanimous };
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

    // Hall of Fame exclusivo para los 5.0 (se retiran de los bloques inferiores para no duplicar)
    const hallOfFameGames = rated.filter((x) => x.score >= 4.95);
    const nonHofRated = rated.filter((x) => x.score < 4.95);

    const tierSteps = [4.5, 4.0, 3.5, 3.0, 2.5, 2.0, 1.5, 1.0];
    const groups = tierSteps.map((step) => ({
      step,
      label: getStarVerdictLabel(step),
      tierKey: getRatingTierVisualKey(step),
      games: nonHofRated.filter((x) => getRatingBucketStep(x.score) === step),
    })).filter((grp) => grp.games.length > 0);

    const masterpiecesCount = hallOfFameGames.length;
    const highTierCount = rated.filter((x) => x.score >= 3.95).length;
    const midTierCount = rated.filter((x) => x.score >= 2.95 && x.score < 3.95).length;
    const lowTierCount = rated.filter((x) => x.score < 2.95).length;
    const fourTo45Count = Math.max(0, highTierCount - masterpiecesCount);
    const ratedPct = ownedForRatings.length > 0 ? Math.round((rated.length / ownedForRatings.length) * 100) : 0;
    const topItem = rated[0] || null;
    const topTies = topItem ? rated.filter((x) => Math.abs(x.score - topItem.score) < 0.05).length - 1 : 0;

    // Hall of Fame (5.0) — integrado en el mismo sistema visual con brillo foil en el color de cada juego
    const hallOfFameHtml = hallOfFameGames.length > 0 ? `
      <div class="space-y-2">
        <div class="flex items-center gap-2 px-0.5">
          <span class="rating-group-pill rt-50">
            ${gameIconSvg('crown', 'w-3 h-3 shrink-0')}
            <span>Hall of Fame</span>
          </span>
          <span class="trophy-section-line"></span>
          <span class="font-mono-num text-[10.5px] font-bold text-inkMuted dark:text-white/50 tabular-nums shrink-0">${hallOfFameGames.length}</span>
        </div>

        <div class="space-y-2.5">
          ${hallOfFameGames.map((it) => {
            const barsToShow = isMedia
              ? it.raters
              : (activeProf ? [{ ...activeProf, rating: it.score, fav: it.fav }] : []);
            const metaTxt = isMedia
              ? `${it.avgCount} ${it.avgCount === 1 ? 'valoración' : 'valoraciones'}${it.plays > 0 ? ` · ${it.plays}p` : ''}`
              : `${it.g.tagline || 'Obra maestra'}${it.plays > 0 ? ` · ${it.plays}p` : ''}`;
            return `
              <button type="button" data-ro="rate-game" data-game-id="${esc(it.g.id)}"
                class="rating-tier-card rt-50 is-hof-foil" style="--g-col:${it.g.color};">
                <div class="flex items-center justify-between gap-2.5 relative z-10">
                  <div class="flex items-center gap-2.5 min-w-0 flex-1">
                    <span class="hof-foil-ico w-9 h-9 rounded-xl text-white flex items-center justify-center shrink-0"
                      style="background: linear-gradient(135deg, ${it.g.color}, ${it.g.color2 || it.g.color});">
                      ${gameIconSvg(it.g.icon, 'w-4 h-4')}
                    </span>
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center gap-1.5 min-w-0 flex-wrap">
                        <span class="font-display text-sm font-extrabold text-ink dark:text-white truncate">${esc(it.g.name)}</span>
                        ${it.isUnanimous ? `<span class="hof-unanimous-tag font-mono-num">Unánime</span>` : ''}
                        ${!isMedia && it.fav ? `<span class="star-glyph text-xs text-amber-500 dark:text-amber-300 shrink-0" title="Favorito">★</span>` : ''}
                      </div>
                      <div class="text-[10.5px] font-semibold text-inkMuted dark:text-white/60 truncate mt-0.5 tabular-nums">${esc(metaTxt)}</div>
                    </div>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <span class="rating-score-badge rt-50">
                      ${roundedStarHtml()}
                      <span>5.0</span>
                    </span>
                    <svg class="w-3.5 h-3.5 text-inkMuted/50 dark:text-white/35 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                  </div>
                </div>

                ${barsToShow.length > 0 ? `
                  <div class="mt-2.5 pt-2 border-t border-black/[0.06] dark:border-white/[0.08] space-y-1.5 relative z-10">
                    ${barsToShow.map((r) => `
                      <div class="flex items-center gap-2">
                        ${renderPlayerAvatarHtml(r.name, 'w-5 h-5 text-[8.5px]')}
                        <div class="flex-1 min-w-0">
                          <div class="flex items-center justify-between gap-2 text-[11px] leading-tight">
                            <span class="font-bold text-ink dark:text-white truncate">${esc(r.name)}${r.fav ? ' <span class="star-glyph text-amber-500 dark:text-amber-300">★</span>' : ''}</span>
                            <span class="font-mono-num font-extrabold text-amber-700 dark:text-amber-300 tabular-nums shrink-0">${formatStarRating(r.rating)}</span>
                          </div>
                          <div class="rating-cmp-track mt-1">
                            <div class="h-full rounded-full transition-all duration-300" style="width:100%; background:${r.color};"></div>
                          </div>
                        </div>
                      </div>
                    `).join('')}
                  </div>
                ` : ''}
              </button>
            `;
          }).join('')}
        </div>
      </div>
    ` : '';

    const groupsHtml = groups.length > 0 ? groups.map((grp) => `
      <div class="space-y-2">
        <div class="flex items-center gap-2 px-0.5">
          <span class="rating-group-pill ${grp.tierKey}">
            <span class="w-1.5 h-1.5 rounded-full bg-current opacity-75"></span>
            <span>${esc(grp.label)}</span>
          </span>
          <span class="trophy-section-line"></span>
          <span class="font-mono-num text-[10.5px] font-bold text-inkMuted dark:text-white/50 tabular-nums shrink-0">${grp.games.length}</span>
        </div>

        <div class="space-y-2">
          ${grp.games.map((it) => {
            const visualKey = getRatingTierVisualKey(it.score);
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
                        ${!isMedia && it.fav ? `<span class="star-glyph text-xs text-amber-500 dark:text-amber-300 shrink-0" title="Favorito">★</span>` : ''}
                      </div>
                      <div class="text-[10.5px] font-semibold text-inkMuted dark:text-white/55 truncate mt-0.5 tabular-nums">
                        ${isMedia
                          ? `${it.avgCount} ${it.avgCount === 1 ? 'valoración' : 'valoraciones'}${it.plays > 0 ? ` · ${it.plays}p` : ''}`
                          : `${esc(it.g.tagline || 'Valoración personal')}${it.plays > 0 ? ` · ${it.plays}p` : ''}`}
                      </div>
                    </div>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <span class="rating-score-badge ${visualKey}">
                      ${roundedStarHtml()}
                      <span>${scoreStr}</span>
                    </span>
                    <svg class="w-3.5 h-3.5 text-inkMuted/50 dark:text-white/35 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                  </div>
                </div>

                ${barsToShow.length > 0 ? `
                  <div class="mt-2.5 pt-2 border-t border-black/[0.06] dark:border-white/[0.08] space-y-1.5 relative z-10">
                    ${barsToShow.map((r) => {
                      const pct = Math.round((r.rating / 5) * 100);
                      return `
                        <div class="flex items-center gap-2">
                          ${renderPlayerAvatarHtml(r.name, 'w-5 h-5 text-[8.5px]')}
                          <div class="flex-1 min-w-0">
                            <div class="flex items-center justify-between gap-2 text-[11px] leading-tight">
                              <span class="font-bold text-ink dark:text-white truncate">${esc(r.name)}${r.fav ? ' <span class="star-glyph text-amber-500 dark:text-amber-300">★</span>' : ''}</span>
                              <span class="font-mono-num font-extrabold text-ink dark:text-white/90 tabular-nums shrink-0">${formatStarRating(r.rating)}</span>
                            </div>
                            <div class="rating-cmp-track mt-1">
                              <div class="h-full rounded-full transition-all duration-300" style="width:${pct}%; background:${r.color};"></div>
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
    `).join('') : (hallOfFameGames.length === 0 ? `
      <div class="p-6 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-dashed border-black/[0.09] dark:border-white/15 text-center space-y-1">
        <div class="text-xs font-extrabold text-ink dark:text-white">Sin juegos valorados aún</div>
        <p class="text-[11px] text-inkMuted dark:text-white/55">Toca cualquier juego de abajo para estrenar el recuento.</p>
      </div>
    ` : '');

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

    const heroEyebrow = isMedia
      ? (isScopeActive ? `Grupo · ${esc(scopeRes.label)}` : 'Catálogo valorado')
      : `Notas de ${esc(activeProf?.name || '')}`;

    const bodyHtml = `
      <div class="space-y-4">
        <!-- Resumen superior -->
        <div class="trophy-hall-hero cover-sheen rounded-[22px] p-4 text-white">
          <div class="flex items-center justify-between gap-3 relative z-10">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-amber-300/90 truncate">
                  ${heroEyebrow}
                </span>
                <span class="px-1.5 py-0.5 rounded-md bg-white/12 text-[9px] font-extrabold text-emerald-200 tabular-nums shrink-0">${ratedPct}%</span>
              </div>
              <div class="font-display text-base font-extrabold leading-tight mt-1 tabular-nums">
                ${rated.length} de ${ownedForRatings.length} juegos valorados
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
              <div class="inline-flex items-center justify-center gap-1 text-[9px] font-bold uppercase tracking-wider text-amber-100/85 mt-1 whitespace-nowrap">
                <span>Top 4+</span>
                ${roundedStarHtml('text-amber-300 text-[10.5px]')}
              </div>
            </div>
          </div>

          ${rated.length > 0 ? `
            <div class="mt-3 pt-2.5 border-t border-white/10 space-y-1.5 relative z-10">
              <div class="rating-dist-track">
                ${masterpiecesCount > 0 ? `<div class="rating-dist-seg" style="width:${(masterpiecesCount / rated.length) * 100}%; background: linear-gradient(90deg, #D97706, #F59E0B);" title="5.0 Hall of Fame: ${masterpiecesCount}"></div>` : ''}
                ${fourTo45Count > 0 ? `<div class="rating-dist-seg" style="width:${(fourTo45Count / rated.length) * 100}%; background: #FBBF24;" title="4.0–4.5: ${fourTo45Count}"></div>` : ''}
                ${midTierCount > 0 ? `<div class="rating-dist-seg" style="width:${(midTierCount / rated.length) * 100}%; background: #FEF08A;" title="3.0–3.5: ${midTierCount}"></div>` : ''}
                ${lowTierCount > 0 ? `<div class="rating-dist-seg" style="width:${(lowTierCount / rated.length) * 100}%; background: rgba(255, 255, 255, 0.24);" title="Menos de 3.0: ${lowTierCount}"></div>` : ''}
              </div>
              <div class="flex items-center justify-between gap-2 text-[9.5px] font-bold text-white/65 tabular-nums flex-wrap">
                <span class="inline-flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>5.0: <strong class="text-amber-200">${masterpiecesCount}</strong></span>
                <span class="inline-flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-amber-300"></span>4+: <strong class="text-white">${fourTo45Count}</strong></span>
                <span class="inline-flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-amber-100"></span>3+: <strong class="text-white/90">${midTierCount}</strong></span>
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
              <span class="w-5 h-5 rounded-full bg-amber-400/20 text-amber-500 inline-flex items-center justify-center text-[10.5px]">${roundedStarHtml()}</span>
              <span>Media</span>
            </button>
            ${candidates.map((c) => {
              const isSel = !isMedia && c.key === scopeKey;
              const pCol = getPlayerColor(c.name);
              const pColDark = getPlayerColorOnDark(c.name);
              return `
                <button type="button" data-ro="scope" data-key="${esc(c.key)}"
                  class="profile-chip is-tinted btn-tap shrink-0 ${isSel ? 'is-active' : ''}"
                  style="--chip-col:${pCol}; --chip-col-dark:${pColDark};">
                  ${renderPlayerAvatarHtml(c.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
                  <span>${esc(c.name)}</span>
                  ${c.ratedCount > 0 ? `<span class="text-[10px] font-extrabold tabular-nums text-amber-700 dark:text-amber-300">${c.ratedCount}</span>` : ''}
                </button>
              `;
            }).join('')}
          </div>
        ` : ''}

        <!-- Hall of Fame · 5.0 -->
        ${hallOfFameHtml}

        <!-- Resto de categorías ordenadas por veredicto y nota -->
        ${groupsHtml ? `<div class="space-y-4">${groupsHtml}</div>` : ''}

        ${unratedHtml}
      </div>
    `;

    openModal({
      title: 'Recuento de Valoraciones',
      subtitle: isScopeActive
        ? `Grupo ${scopeRes.label} · toca un juego para puntuar`
        : 'Ordenado por nota y veredicto · toca un juego para puntuar',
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
        pushCurrentModalToStack(() => openRatingsOverviewModal(scopeKey));
        openQuickRateModal(el.dataset.gameId, { overviewScope: scopeKey });
      }
    };
  };

  renderOverview();
}

function openQuickRateModal(gameId, opts = {}) {
  const initialGame = games.find((x) => x.id === gameId);
  if (!initialGame) return;

  const candidates = typeof getScopedShelfProfileCandidates === 'function'
    ? getScopedShelfProfileCandidates()
    : getShelfProfileCandidates();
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
              <span class="star-glyph">${curFav ? '★' : '☆'}</span>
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
              const pCol = getPlayerColor(c.name);
              const pColDark = getPlayerColorOnDark(c.name);
              return `
                <button type="button" data-qr="switch-profile" data-key="${esc(c.key)}"
                  class="profile-chip is-tinted btn-tap shrink-0 ${isSel ? 'is-active' : ''}"
                  style="--chip-col:${pCol}; --chip-col-dark:${pColDark};">
                  ${renderPlayerAvatarHtml(c.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
                  <span>${esc(c.name)}</span>
                  ${cRat > 0 ? `<span class="text-[10px] font-extrabold tabular-nums text-goldBrand dark:text-amber-300"><span class="star-glyph">★</span>${formatStarRating(cRat)}</span>` : ''}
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
          <div class="rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 p-3 space-y-2">
            <div class="flex items-center justify-between text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">
              <span>Notas del grupo</span>
              ${avgStr ? `<span class="text-goldBrand dark:text-amber-300 tabular-nums">Media <span class="star-glyph">★</span> ${avgStr}</span>` : ''}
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
                        <span class="font-bold text-ink dark:text-white truncate">${esc(item.name)}${item.fav ? ' <span class="star-glyph text-goldBrand">★</span>' : ''}</span>
                        <span class="font-extrabold text-goldBrand dark:text-amber-300 tabular-nums shrink-0">${formatStarRating(item.rating)}</span>
                      </div>
                      <div class="rating-cmp-track mt-1">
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
          onClick: () => {
            pushCurrentModalToStack(() => openQuickRateModal(gameId, opts));
            openGameSheetModal(gameId);
          },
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


function openGameModal(existingGame = null) {
  const isEdit = Boolean(existingGame);
  const editingId = isEdit ? existingGame.id : null;

  // Mapa de colores e iconos ya ocupados por OTROS juegos de la ludoteca
  const getOccupiedMaps = () => {
    const colorOwner = new Map();
    const iconOwner = new Map();
    (games || []).forEach((g) => {
      if (!g || (editingId && g.id === editingId)) return;
      const cKey = String(g.color || '').trim().toLowerCase();
      if (cKey && !colorOwner.has(cKey)) colorOwner.set(cKey, g.name);
      const iKey = String(g.icon || '').trim();
      if (iKey && !iconOwner.has(iKey)) iconOwner.set(iKey, g.name);
    });
    return { colorOwner, iconOwner };
  };

  const pickFirstAvailable = () => {
    const { colorOwner, iconOwner } = getOccupiedMaps();
    const freeCol = PALETTE_CHOICES.find((p) => !colorOwner.has(p.color.toLowerCase())) || PALETTE_CHOICES[0];
    const freeIc = ICON_CHOICES.find((ic) => !iconOwner.has(ic)) || 'dice';
    return { freeCol, freeIc };
  };

  const initialFree = !isEdit ? pickFirstAvailable() : null;

  let chosenColor = isEdit
    ? (PALETTE_CHOICES.find((p) => p.color.toLowerCase() === String(existingGame.color || '').toLowerCase())
        || { color: existingGame.color, color2: existingGame.color2 || existingGame.color, label: 'Actual' })
    : initialFree.freeCol;
  let chosenIcon = isEdit ? (existingGame.icon || 'dice') : initialFree.freeIc;
  let iconCategory = 'all';
  let previewMode = 'shelf'; // 'shelf' | 'log'

  let currentName = isEdit ? existingGame.name : '';
  let currentTagline = isEdit ? (existingGame.tagline || '') : '';
  let currentShortCode = isEdit ? (existingGame.shortCode || '') : '';
  let currentMode = isEdit ? (existingGame.scoringType || 'points') : 'points';
  let currentLowestWins = isEdit ? Boolean(existingGame.lowestWins) : false;
  let currentWeight = isEdit ? getGameWeightKey(existingGame) : 'medium';
  let currentTags = isEdit ? getGameTags(existingGame) : [];
  let currentDur = isEdit ? String(existingGame.defaultDuration || 30) : '30';
  let currentMinP = isEdit ? String(existingGame.minPlayers || 1) : '2';
  let currentMaxP = isEdit ? String(existingGame.maxPlayers || 4) : '4';
  let currentWinModesStr = isEdit && Array.isArray(existingGame.winModes) ? existingGame.winModes.join(', ') : '';
  let currentRulesNotes = isEdit ? (existingGame.rulesNotes ?? DEFAULT_RULES_NOTES[existingGame.id] ?? '') : '';
  let currentHasSolo = isEdit && Array.isArray(existingGame.playModes) && existingGame.playModes.some((pm) => pm.toLowerCase().includes('solitario') || pm.toLowerCase().includes('automa'));

  const syncFieldsFromDom = () => {
    const n = document.getElementById('new-game-name');
    const t = document.getElementById('new-game-tagline');
    const sc = document.getElementById('new-game-shortcode');
    const d = document.getElementById('new-game-dur');
    const minEl = document.getElementById('new-game-minp');
    const maxEl = document.getElementById('new-game-maxp');
    const w = document.getElementById('new-game-winmodes');
    const r = document.getElementById('new-game-rules');
    const s = document.getElementById('new-game-solo');
    const lw = document.getElementById('new-game-lowest');
    if (n) currentName = n.value;
    if (t) currentTagline = t.value;
    if (sc) currentShortCode = sc.value.toUpperCase();
    if (d) currentDur = d.value;
    if (minEl) currentMinP = minEl.value;
    if (maxEl) currentMaxP = maxEl.value;
    if (w) currentWinModesStr = w.value;
    if (r) currentRulesNotes = r.value;
    if (s) currentHasSolo = s.checked;
    if (lw) currentLowestWins = lw.checked;
  };

  const updateLivePreviewInPlace = () => {
    const title = currentName.trim() || 'Nuevo juego';
    const sub = currentTagline.trim() || 'Juego de mesa';
    const minP = Math.max(1, Number(currentMinP) || 1);
    const maxP = Math.max(minP, Number(currentMaxP) || minP);
    const pSpan = `${minP}${maxP !== minP ? `–${maxP}` : ''}p`;
    const dSpan = `${Math.max(5, Number(currentDur) || 30)}m`;

    const shelfTitle = document.getElementById('ng-prev-shelf-title');
    const shelfSub = document.getElementById('ng-prev-shelf-sub');
    const shelfSpecs = document.getElementById('ng-prev-shelf-specs');
    const logTitle = document.getElementById('ng-prev-log-title');
    if (shelfTitle) shelfTitle.textContent = title;
    if (shelfSub) shelfSub.textContent = sub;
    if (shelfSpecs) shelfSpecs.textContent = `${pSpan} · ${dSpan}`;
    if (logTitle) logTitle.textContent = title;
  };

  const renderForm = () => {
    const { colorOwner, iconOwner } = getOccupiedMaps();
    const previewTitle = currentName.trim() || 'Nuevo juego';
    const previewSub = currentTagline.trim() || 'Juego de mesa';
    const minP = Math.max(1, Number(currentMinP) || 1);
    const maxP = Math.max(minP, Number(currentMaxP) || minP);
    const playersSpan = `${minP}${maxP !== minP ? `–${maxP}` : ''}p`;
    const durSpan = `${Math.max(5, Number(currentDur) || 30)}m`;
    const weightInfo = GAME_WEIGHT_LEVELS[currentWeight] || GAME_WEIGHT_LEVELS.medium;
    const autoCodePreview = getGameShortCode({
      id: editingId || 'preview_custom',
      name: previewTitle,
      shortCode: currentShortCode.trim(),
    });

    const filteredIcons = iconCategory === 'all'
      ? ICON_ITEMS_META
      : ICON_ITEMS_META.filter((it) => it.cat === iconCategory);
    const freeColorsCount = PALETTE_CHOICES.filter((p) => !colorOwner.has(p.color.toLowerCase())).length;
    const freeIconsCount = ICON_ITEMS_META.filter((it) => !iconOwner.has(it.id)).length;

    const stickyPreviewHtml = previewMode === 'shelf' ? `
      <div class="card-pro shelf-card" style="--g-col:${chosenColor.color};">
        <div class="shelf-card-rail" style="background: linear-gradient(90deg, ${chosenColor.color}, ${chosenColor.color2 || chosenColor.color});"></div>
        <div class="px-3.5 py-2.5 space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5 min-w-0 flex-1">
              <span class="shelf-game-ico shrink-0"
                style="background:${chosenColor.color}18; color:${chosenColor.color}; box-shadow: inset 0 0 0 1px ${chosenColor.color}2C;">
                ${gameIconSvg(chosenIcon, 'w-5 h-5')}
              </span>
              <div id="ng-prev-shelf-title" class="font-display text-[14.5px] font-bold text-ink dark:text-white leading-tight truncate">${esc(previewTitle)}</div>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <span class="font-mono-num px-1.5 py-0.5 rounded-md text-[9.5px] font-extrabold"
                style="background:${chosenColor.color}16; color:${chosenColor.color};">${esc(autoCodePreview)}</span>
              <span class="shelf-play-pill font-mono-num">${esc(weightInfo.label)}</span>
            </div>
          </div>
          <div class="shelf-sub-bar">
            <span id="ng-prev-shelf-sub" class="shelf-sub-tag">${esc(previewSub)}</span>
            <span id="ng-prev-shelf-specs" class="shelf-sub-specs font-mono-num">${playersSpan} · ${durSpan}</span>
          </div>
          ${currentTags.length > 0 ? `
            <div class="shelf-tags-row no-scrollbar pt-0.5">
              ${currentTags.slice(0, 3).map((tid) => renderGameTagPillHtml(tid, { compact: true })).join('')}
            </div>
          ` : ''}
        </div>
      </div>
    ` : `
      <div class="flex items-center justify-center py-2 px-3 rounded-2xl bg-canvas/80 dark:bg-surfaceDarkAlt/70 border border-black/[0.06] dark:border-white/10">
        <div class="log-game-pill is-active" style="background:${chosenColor.color}; border-color:${chosenColor.color};">
          <span class="log-game-pill-ico" style="background:rgba(255,255,255,0.22); color:#FFFFFF;">
            ${gameIconSvg(chosenIcon, 'w-3.5 h-3.5')}
          </span>
          <span id="ng-prev-log-title" class="log-game-pill-name">${esc(previewTitle)}</span>
          <span class="log-game-pill-cnt font-mono-num">0p</span>
        </div>
      </div>
    `;

    const bodyHtml = `
      <div class="calc-shell">
        <!-- Vista previa fija arriba (no desaparece al bajar a elegir color e icono) -->
        <div class="calc-dock-fixed space-y-2">
          <div class="flex items-center justify-between gap-2">
            <div class="inline-flex items-center gap-1 p-0.5 rounded-lg bg-black/[0.05] dark:bg-white/[0.07]">
              <button type="button" data-ng-prev-mode="shelf"
                class="btn-tap px-2 py-1 rounded-md text-[10px] font-extrabold ${previewMode === 'shelf' ? 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white shadow-2xs' : 'text-inkMuted dark:text-white/55'}">
                Tarjeta Ludoteca
              </button>
              <button type="button" data-ng-prev-mode="log"
                class="btn-tap px-2 py-1 rounded-md text-[10px] font-extrabold ${previewMode === 'log' ? 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white shadow-2xs' : 'text-inkMuted dark:text-white/55'}">
                Píldora Registrar
              </button>
            </div>
            <button type="button" data-ng-suggest="1"
              class="btn-tap inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 text-[10.5px] font-extrabold">
              <span>🎲</span>
              <span>Sugerir libre</span>
            </button>
          </div>
          ${stickyPreviewHtml}
        </div>

        <!-- Formulario desplazable -->
        <div class="calc-scroll-pane space-y-4">
          <div class="grid grid-cols-[1fr_86px] gap-2">
            <div>
              <label for="new-game-name" class="block text-xs font-bold mb-1.5">Nombre del juego</label>
              <input id="new-game-name" type="text" maxlength="40" value="${esc(currentName)}" placeholder="Ej. Cascadia, Catan..."
                class="w-full h-10 input-pro rounded-xl px-3 text-sm font-semibold text-ink dark:text-white outline-none" />
            </div>
            <div>
              <label for="new-game-shortcode" class="block text-xs font-bold mb-1.5">Acrónimo</label>
              <input id="new-game-shortcode" type="text" maxlength="4" value="${esc(currentShortCode)}" placeholder="${esc(autoCodePreview)}"
                class="w-full h-10 input-pro rounded-xl px-2 text-center font-mono-num text-xs font-extrabold uppercase text-ink dark:text-white outline-none" />
            </div>
          </div>

          <div>
            <label for="new-game-tagline" class="block text-xs font-bold mb-1.5">Subtítulo corto (opcional)</label>
            <input id="new-game-tagline" type="text" maxlength="40" value="${esc(currentTagline)}" placeholder="Ej. Losetas y fauna"
              class="w-full h-9 input-pro rounded-xl px-3 text-xs text-ink dark:text-white outline-none" />
          </div>

          <!-- Tipos / Mecánicas del juego (multi-selección) -->
          <div class="space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold">Tipo de juego / Mecánicas</span>
              <span class="font-mono-num text-[10px] font-bold text-inkMuted dark:text-white/50">${currentTags.length}/3 recom.</span>
            </div>
            <div class="flex flex-wrap gap-1.5">
              ${GAME_TAG_CATALOG.map((tag) => {
                const isSel = currentTags.includes(tag.id);
                return renderGameTagPillHtml(tag.id, {
                  interactive: true,
                  active: isSel,
                  dataAttr: `data-pick-tag="${esc(tag.id)}"`,
                });
              }).join('')}
            </div>
          </div>

          <!-- Paleta de 48 colores únicos (bloquea los ocupados) -->
          <div class="space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold">Color único <span class="font-normal text-inkMuted dark:text-white/55">(${esc(chosenColor.label)})</span></span>
              <span class="font-mono-num text-[10px] font-bold text-inkMuted dark:text-white/50">${freeColorsCount}/${PALETTE_CHOICES.length} libres</span>
            </div>
            <div class="grid grid-cols-8 gap-2">
              ${PALETTE_CHOICES.map((p, idx) => {
                const owner = colorOwner.get(p.color.toLowerCase());
                const isSelected = chosenColor.color.toLowerCase() === p.color.toLowerCase();
                return `
                  <button type="button" data-pick-color="${idx}"
                    class="ng-swatch btn-tap ${isSelected ? 'is-selected' : ''} ${owner ? 'is-taken' : ''}"
                    style="background:${p.color};"
                    title="${owner ? `${p.label} · Ocupado por ${owner}` : p.label}"
                    aria-label="${owner ? `${p.label} ocupado por ${owner}` : p.label}">
                    ${isSelected ? `<svg class="w-3.5 h-3.5 text-white drop-shadow-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>` : ''}
                    ${owner && !isSelected ? `<span class="ng-taken-dot" aria-hidden="true"></span>` : ''}
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Biblioteca de 77 iconos temáticos por categorías (bloquea los ocupados) -->
          <div class="space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold">Icono único</span>
              <span class="font-mono-num text-[10px] font-bold text-inkMuted dark:text-white/50">${freeIconsCount}/${ICON_ITEMS_META.length} libres</span>
            </div>

            <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              ${ICON_CATEGORIES.map((cat) => `
                <button type="button" data-ng-icon-cat="${cat.id}"
                  class="ng-cat-chip btn-tap shrink-0 ${iconCategory === cat.id ? 'is-active' : ''}">
                  ${esc(cat.label)}
                </button>
              `).join('')}
            </div>

            <div class="grid grid-cols-6 gap-1.5">
              ${filteredIcons.map((it) => {
                const ic = it.id;
                const owner = iconOwner.get(ic);
                const isSelected = chosenIcon === ic;
                return `
                  <button type="button" data-pick-icon="${ic}"
                    class="ng-icon-btn btn-tap ${isSelected ? 'is-selected' : ''} ${owner ? 'is-taken' : ''}"
                    style="${isSelected ? `background:${chosenColor.color}; border-color:${chosenColor.color};` : ''}"
                    title="${owner ? `Ocupado por ${owner}` : ic}">
                    ${gameIconSvg(ic, 'w-5 h-5')}
                    ${owner && !isSelected ? `<span class="ng-icon-lock" aria-hidden="true"></span>` : ''}
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <div class="space-y-2.5 pt-1 border-t border-black/[0.06] dark:border-white/10">
            <div>
              <div class="block text-xs font-bold mb-1.5">Tipo de puntuación</div>
              <div class="seg-control seg-grid grid-cols-3 bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/15" data-seg-id="new-game-mode">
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
              <div class="block text-xs font-bold mb-1.5">Complejidad / Peso</div>
              <div class="seg-control seg-grid grid-cols-3 bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/15" data-seg-id="new-game-weight">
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

            <div class="grid grid-cols-3 gap-2">
              <div>
                <label for="new-game-minp" class="block text-[11px] font-bold mb-1">Mín. jug.</label>
                <input id="new-game-minp" type="number" min="1" max="12" value="${esc(currentMinP)}"
                  class="w-full h-10 bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/15 rounded-xl px-2.5 text-center text-xs font-bold outline-none" />
              </div>
              <div>
                <label for="new-game-maxp" class="block text-[11px] font-bold mb-1">Máx. jug.</label>
                <input id="new-game-maxp" type="number" min="1" max="20" value="${esc(currentMaxP)}"
                  class="w-full h-10 bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/15 rounded-xl px-2.5 text-center text-xs font-bold outline-none" />
              </div>
              <div>
                <label for="new-game-dur" class="block text-[11px] font-bold mb-1">Duración (m)</label>
                <input id="new-game-dur" type="number" min="5" max="360" value="${esc(currentDur)}"
                  class="w-full h-10 bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/15 rounded-xl px-2.5 text-center text-xs font-bold outline-none" />
              </div>
            </div>
          </div>

          <div>
            <label for="new-game-winmodes" class="block text-xs font-bold mb-1.5">Formas de ganar / objetivos (opcional)</label>
            <input id="new-game-winmodes" type="text" maxlength="120" value="${esc(currentWinModesStr)}" placeholder="Separadas por coma · Ej. 40 puntos, 30 puntos, 4 Sirenas"
              class="w-full bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/15 focus:border-emeraldBrand rounded-xl px-3 py-2 text-xs outline-none" />
          </div>

          <div>
            <label for="new-game-rules" class="block text-xs font-bold mb-1.5">Chuleta de setup / reglas (opcional)</label>
            <textarea id="new-game-rules" rows="3" maxlength="1200" placeholder="Cartas iniciales, desempates, recordatorios..."
              class="w-full bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/15 focus:border-emeraldBrand rounded-xl px-3 py-2 text-xs outline-none resize-none">${esc(currentRulesNotes)}</textarea>
          </div>

          <div class="grid grid-cols-1 ${currentMode === 'points' ? 'sm:grid-cols-2' : ''} gap-2">
            <label class="flex items-center gap-2.5 p-2.5 rounded-xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/15 cursor-pointer select-none">
              <input id="new-game-solo" type="checkbox" ${currentHasSolo ? 'checked' : ''} class="w-4 h-4 accent-[#227554] rounded" />
              <span class="text-xs font-bold text-ink dark:text-white">Tiene modo Solitario</span>
            </label>
            ${currentMode === 'points' ? `
              <label class="flex items-center gap-2.5 p-2.5 rounded-xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/15 cursor-pointer select-none">
                <input id="new-game-lowest" type="checkbox" ${currentLowestWins ? 'checked' : ''} class="w-4 h-4 accent-[#227554] rounded" />
                <span class="text-xs font-bold text-ink dark:text-white">Menor puntuación gana</span>
              </label>
            ` : ''}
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
            const { colorOwner: cOwn, iconOwner: iOwn } = getOccupiedMaps();
            const colUsedBy = cOwn.get(chosenColor.color.toLowerCase());
            if (colUsedBy) {
              showToast(`Ese color ya pertenece a ${colUsedBy}`, 'danger');
              return;
            }
            const icUsedBy = iOwn.get(chosenIcon);
            if (icUsedBy) {
              showToast(`Ese icono ya pertenece a ${icUsedBy}`, 'danger');
              return;
            }

            const tagline = currentTagline.trim() || 'Juego de mesa';
            const cleanShort = currentShortCode.trim().toUpperCase().slice(0, 4);
            const scoringType = currentMode || 'points';
            const lowestWins = scoringType === 'points' ? Boolean(currentLowestWins) : false;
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
                if (cleanShort) target.shortCode = cleanShort;
                else delete target.shortCode;
                target.color = chosenColor.color;
                target.color2 = chosenColor.color2;
                target.icon = chosenIcon;
                target.scoringType = scoringType;
                if (lowestWins) target.lowestWins = true;
                else delete target.lowestWins;
                target.weight = currentWeight;
                target.tags = [...currentTags];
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
                ...(cleanShort ? { shortCode: cleanShort } : {}),
                color: chosenColor.color,
                color2: chosenColor.color2,
                icon: chosenIcon,
                scoringType,
                ...(lowestWins ? { lowestWins: true } : {}),
                weight: currentWeight,
                tags: [...currentTags],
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
              document.getElementById('header-subtitle').textContent = `${typeof getOwnedGames === 'function' ? getOwnedGames().length : games.length} juegos en colección`;
              renderActiveTab();
              showToast(`${name} añadido a tu ludoteca`, 'success');
            }
          },
        },
      ],
    });

    const card = document.getElementById('modal-card');
    if (card) {
      card.classList.add('is-calc-mode');
      card.style.setProperty('--calc-accent', chosenColor.color);
    }

    const bodyEl = document.getElementById('modal-body');
    ['new-game-name', 'new-game-tagline', 'new-game-shortcode', 'new-game-dur', 'new-game-minp', 'new-game-maxp'].forEach((id) => {
      const inp = document.getElementById(id);
      if (inp) {
        inp.addEventListener('input', () => {
          syncFieldsFromDom();
          updateLivePreviewInPlace();
        });
      }
    });

    bodyEl.onclick = (e) => {
      const prevBtn = e.target.closest('[data-ng-prev-mode]');
      if (prevBtn) {
        syncFieldsFromDom();
        previewMode = prevBtn.dataset.ngPrevMode === 'log' ? 'log' : 'shelf';
        renderForm();
        return;
      }
      const sugBtn = e.target.closest('[data-ng-suggest]');
      if (sugBtn) {
        syncFieldsFromDom();
        const { colorOwner: cOwn, iconOwner: iOwn } = getOccupiedMaps();
        const availCols = PALETTE_CHOICES.filter((p) => !cOwn.has(p.color.toLowerCase()));
        const availIcons = ICON_ITEMS_META.filter((it) => !iOwn.has(it.id));
        if (availCols.length > 0) {
          chosenColor = availCols[Math.floor(Math.random() * availCols.length)];
        }
        if (availIcons.length > 0) {
          chosenIcon = availIcons[Math.floor(Math.random() * availIcons.length)].id;
        }
        iconCategory = 'all';
        try { if (navigator.vibrate) navigator.vibrate(7); } catch (err) {}
        renderForm();
        return;
      }
      const catBtn = e.target.closest('[data-ng-icon-cat]');
      if (catBtn) {
        syncFieldsFromDom();
        iconCategory = catBtn.dataset.ngIconCat || 'all';
        renderForm();
        return;
      }
      const tagBtn = e.target.closest('[data-pick-tag]');
      if (tagBtn) {
        syncFieldsFromDom();
        const tid = tagBtn.dataset.pickTag;
        const idx = currentTags.indexOf(tid);
        if (idx >= 0) currentTags.splice(idx, 1);
        else currentTags.push(tid);
        try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
        renderForm();
        return;
      }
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
        const candidate = PALETTE_CHOICES[Number(cBtn.dataset.pickColor)];
        if (!candidate) return;
        const { colorOwner: cOwn } = getOccupiedMaps();
        const usedBy = cOwn.get(candidate.color.toLowerCase());
        if (usedBy) {
          showToast(`Color ocupado por ${usedBy}`, 'neutral');
          return;
        }
        syncFieldsFromDom();
        chosenColor = candidate;
        try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
        renderForm();
        return;
      }
      const iBtn = e.target.closest('[data-pick-icon]');
      if (iBtn) {
        const ic = iBtn.dataset.pickIcon;
        const { iconOwner: iOwn } = getOccupiedMaps();
        const usedBy = iOwn.get(ic);
        if (usedBy) {
          showToast(`Icono ocupado por ${usedBy}`, 'neutral');
          return;
        }
        syncFieldsFromDom();
        chosenIcon = ic;
        try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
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

          document.getElementById('header-subtitle').textContent = `${typeof getOwnedGames === 'function' ? getOwnedGames().length : games.length} juegos en colección`;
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
  document.getElementById('header-subtitle').textContent = `${typeof getOwnedGames === 'function' ? getOwnedGames().length : games.length} juegos en colección`;
  renderActiveTab();
  showToast(restored > 0 ? `${restored} ${restored === 1 ? 'juego restaurado' : 'juegos restaurados'}` : 'Ludoteca al día', 'success');
}


// =========================================================================
// MAPA ORBITAL INTERACTIVO v3 — THE CREW (NIVEL LEGENDARIO · CARTA ESTELAR)
// =========================================================================
function openTheCrewOrbitalMapModal({ gameId = 'the_crew', focusMission = 0, matchesPool = null, scopeLabel = '' } = {}) {
  if (typeof ensureLogModularUiStyles === 'function') ensureLogModularUiStyles();
  if (typeof ensureCoopUiStyles === 'function') ensureCoopUiStyles();

  const g = getGameById(gameId) || getGameById('the_crew');
  const pool = Array.isArray(matchesPool)
    ? matchesPool
    : (matchHistory || [])
        .filter((m) => m.gameId === g.id)
        .sort((a, b) => matchChronoKey(b).localeCompare(matchChronoKey(a)));

  const mState = new Array(51).fill(0); // 0=pendiente, 1=atascada, 2=superada
  const mLog = new Array(51).fill(null);

  const curYearStr = String(new Date().getFullYear());
  const formatMapShortDate = (dateIso, createdAtMs) => {
    const full = formatDisplayDate(dateIso, createdAtMs);
    return full.replace(new RegExp(`\\s+${curYearStr}$`), '').trim();
  };

  const chronoAsc = [...pool].sort((a, b) => matchChronoKey(a).localeCompare(matchChronoKey(b)));
  chronoAsc.forEach((m) => {
    const won = (m.players || []).some((p) => p.winner);
    const mFrom = Number(m.meta?.missionFrom || m.meta?.missionTo) || 0;
    const mTo = Number(m.meta?.missionTo || m.meta?.missionFrom) || 0;
    if (!mFrom || !mTo) return;
    const lo = Math.max(1, Math.min(50, mFrom));
    const hi = Math.max(lo, Math.min(50, mTo));
    const pNames = (m.players || []).map((p) => p.name).filter(Boolean);
    const recBase = {
      matchId: m.id,
      dateShort: formatMapShortDate(m.date, m.createdAtMs),
      dateFull: formatDisplayDate(m.date, m.createdAtMs),
      players: pNames,
      isJarvis: pNames.length === 2,
      fails: Number(m.meta?.fails) || 0,
      distress: Boolean(m.meta?.distress),
    };
    for (let n = lo; n <= hi; n++) {
      const isCleared = won || n < hi;
      if (isCleared) {
        mState[n] = 2;
        mLog[n] = { ...recBase, won: true };
      } else {
        if (mState[n] !== 2) mState[n] = 1;
        if (!mLog[n] || !mLog[n].won) mLog[n] = { ...recBase, won: false };
      }
    }
  });

  let clearedMissions = 0;
  let clearedTasks = 0;
  let clearedChals = 0;
  let nextM = 0;
  for (let n = 1; n <= 50; n++) {
    if (mState[n] === 2) {
      clearedMissions += 1;
      const t = typeof getTheCrewMissionTaskCount === 'function' ? getTheCrewMissionTaskCount(n) : 0;
      if (t > 0) clearedTasks += t;
      else clearedChals += 1;
    } else if (!nextM) {
      nextM = n;
    }
  }
  const pct = Math.round((clearedMissions / 50) * 100);
  const totalCampTasks = typeof THE_CREW_TOTAL_TASKS === 'number' ? THE_CREW_TOTAL_TASKS : 198;
  const totalCampChals = typeof THE_CREW_TOTAL_CHALLENGES === 'number' ? THE_CREW_TOTAL_CHALLENGES : 12;

  const sectors = typeof THE_CREW_SECTORS !== 'undefined' ? THE_CREW_SECTORS : [
    { id: 1, roman: 'I',   from: 1,  to: 10, name: 'Órbita Terrestre',       sub: 'Despegue y calibración orbital', col: '#38BDF8' },
    { id: 2, roman: 'II',  from: 11, to: 20, name: 'Cinturón de Asteroides', sub: 'Interferencias y zonas muertas', col: '#818CF8' },
    { id: 3, roman: 'III', from: 21, to: 30, name: 'Gigantes Gaseosos',      sub: 'Júpiter, Saturno y radiación',   col: '#C084FC' },
    { id: 4, roman: 'IV',  from: 31, to: 40, name: 'Espacio Profundo',       sub: 'Urano, Neptuno y tormentas',     col: '#FBBF24' },
    { id: 5, roman: 'V',   from: 41, to: 50, name: 'Noveno Planeta',         sub: 'Borde de Kuiper · Aproximación', col: '#34D399' },
  ];

  // Geometría armónica en S: amplio carril libre para las fichas sin colisión
  const xPattern = [21, 31, 69, 79, 69, 31];
  const nodePos = new Array(51);
  const sectorBannerY = {};
  let cursorY = 34;

  sectors.forEach((sec, sIdx) => {
    sectorBannerY[sec.id] = cursorY;
    cursorY += 56;
    for (let n = sec.from; n <= sec.to; n++) {
      let xPct = xPattern[(n - 1) % xPattern.length];
      if (n === 1) xPct = 22;
      if (n === 50) xPct = 50;
      nodePos[n] = { x: xPct, y: cursorY };
      cursorY += (n === sec.to && sIdx < sectors.length - 1) ? 62 : 70;
    }
  });
  const totalMapH = cursorY + 46;

  // Curvas Bezier suaves en coordenadas 360px
  const SVG_W = 360;
  const toSvgX = (xPct) => ((xPct / 100) * SVG_W).toFixed(1);
  const buildBezierSeg = (a, b) => {
    const ax = toSvgX(a.x);
    const bx = toSvgX(b.x);
    const midY = ((a.y + b.y) / 2).toFixed(1);
    return `M ${ax} ${a.y} C ${ax} ${midY}, ${bx} ${midY}, ${bx} ${b.y}`;
  };

  let clearedPaths = '';
  let activePath = '';
  let futurePaths = '';
  for (let n = 1; n < 50; n++) {
    const d = buildBezierSeg(nodePos[n], nodePos[n + 1]);
    if (mState[n] === 2 && mState[n + 1] === 2) {
      clearedPaths += d + ' ';
    } else if (mState[n] === 2 && n + 1 === nextM) {
      activePath += d + ' ';
    } else {
      futurePaths += d + ' ';
    }
  }

  // Campo de 130 estrellas 1:1 circulares + centelleo sutil + 2 cometas
  const starHtmlParts = [];
  let seed = 918273;
  for (let i = 0; i < 130; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const sx = (((seed >>> 16) % 940) / 10 + 3).toFixed(1);
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const sy = Math.round(((seed >>> 16) % 10000) / 10000 * (totalMapH - 36)) + 18;
    const sz = (i % 14 === 0) ? 2.7 : ((i % 4 === 0) ? 1.8 : 1.15);
    const op = (i % 7 === 0) ? 0.72 : ((i % 3 === 0) ? 0.44 : 0.24);
    const col = i % 11 === 0 ? '#7DD3FC' : (i % 15 === 0 ? '#D8B4FE' : (i % 19 === 0 ? '#FDE68A' : '#FFFFFF'));
    const twCls = i % 9 === 0 ? ' is-twinkle' : '';
    const twDel = i % 9 === 0 ? `animation-delay:${((i % 7) * 0.45).toFixed(2)}s;` : '';
    starHtmlParts.push(`<span class="cmap-star${twCls}" style="left:${sx}%;top:${sy}px;width:${sz}px;height:${sz}px;background:${col};opacity:${op};${twDel}"></span>`);
  }

  // Marcas de coordenadas astronómicas laterales tipo carta NASA
  const coordTicksHtml = [];
  for (let y = 120; y < totalMapH - 80; y += 220) {
    const deg = String(Math.round((y / totalMapH) * 360)).padStart(3, '0');
    coordTicksHtml.push(`<span class="cmap-coord-tick font-mono-num" style="left:6px;top:${y}px;">${deg}°</span>`);
    coordTicksHtml.push(`<span class="cmap-coord-tick font-mono-num" style="right:6px;top:${y + 110}px;">+${deg}</span>`);
  }

  const cometsHtml = `
    <span class="cmap-comet" style="right:6%;top:${sectorBannerY[1] + 220}px;animation-delay:1.5s;"></span>
    <span class="cmap-comet" style="right:10%;top:${sectorBannerY[3] + 190}px;animation-delay:5.8s;"></span>
  `;

  // Escenografía ilustrada de los 5 biomas del sistema solar (SVGs 1:1)
  const biomeArtHtml = `
    <!-- Sector I: Tierra con continentes y Luna -->
    <svg class="cmap-biome-art" style="right:-26px;top:${sectorBannerY[1] + 85}px;width:138px;height:138px;" viewBox="0 0 130 130" fill="none">
      <circle cx="72" cy="66" r="46" fill="rgba(56,189,248,0.11)" stroke="rgba(125,211,252,0.22)" stroke-width="1.2"/>
      <path d="M44 46c11-7 25-4 32 5 6 8 2 20-8 25-9 4-23 1-27-9-3-8-2-16 3-21Z" fill="rgba(52,211,153,0.14)"/>
      <path d="M84 42c6 3 12 10 10 18-2 6-8 10-13 6-4-3-4-12-1-18 1-3 2-5 4-6Z" fill="rgba(52,211,153,0.11)"/>
      <circle cx="24" cy="30" r="11" fill="rgba(226,232,240,0.12)" stroke="rgba(226,232,240,0.25)" stroke-width="1"/>
      <circle cx="21" cy="27" r="2.2" fill="rgba(148,163,184,0.22)"/>
      <circle cx="72" cy="66" r="58" stroke="rgba(125,211,252,0.11)" stroke-width="1" stroke-dasharray="3 5"/>
    </svg>
    <!-- Sector II: Marte + cinturón de asteroides -->
    <svg class="cmap-biome-art" style="left:-20px;top:${sectorBannerY[2] + 145}px;width:142px;height:142px;" viewBox="0 0 140 140" fill="none">
      <circle cx="50" cy="72" r="34" fill="rgba(249,115,22,0.11)" stroke="rgba(251,146,60,0.24)" stroke-width="1.2"/>
      <path d="M36 42c8-4 20-4 28 0-6 5-22 5-28 0Z" fill="rgba(255,255,255,0.16)"/>
      <polygon points="98,26 110,21 118,32 108,42 96,37" fill="rgba(148,163,184,0.18)" stroke="rgba(148,163,184,0.32)" stroke-width="1"/>
      <polygon points="108,80 118,75 124,84 115,92 105,88" fill="rgba(148,163,184,0.16)" stroke="rgba(148,163,184,0.28)" stroke-width="1"/>
      <polygon points="84,110 93,106 98,114 89,120" fill="rgba(148,163,184,0.16)"/>
    </svg>
    <!-- Sector III: Júpiter + Saturno anillado -->
    <svg class="cmap-biome-art" style="right:-28px;top:${sectorBannerY[3] + 140}px;width:158px;height:132px;" viewBox="0 0 158 132" fill="none">
      <circle cx="82" cy="66" r="33" fill="rgba(192,132,252,0.12)" stroke="rgba(216,180,254,0.24)" stroke-width="1.2"/>
      <path d="M52 56h60M50 68h64M54 78h56" stroke="rgba(243,232,255,0.12)" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="82" cy="66" rx="68" ry="16" transform="rotate(-19 82 66)" stroke="rgba(216,180,254,0.32)" stroke-width="1.8"/>
      <ellipse cx="82" cy="66" rx="54" ry="11.5" transform="rotate(-19 82 66)" stroke="rgba(125,211,252,0.20)" stroke-width="1"/>
    </svg>
    <!-- Sector IV: Urano inclinado + tormentas solares -->
    <svg class="cmap-biome-art" style="left:-24px;top:${sectorBannerY[4] + 150}px;width:144px;height:144px;" viewBox="0 0 144 144" fill="none">
      <circle cx="60" cy="72" r="34" fill="rgba(56,189,248,0.09)" stroke="rgba(253,224,71,0.20)" stroke-width="1.1"/>
      <ellipse cx="60" cy="72" rx="14" ry="52" transform="rotate(14 60 72)" stroke="rgba(125,211,252,0.24)" stroke-width="1.3"/>
      <circle cx="60" cy="72" r="58" stroke="rgba(251,191,36,0.12)" stroke-width="1" stroke-dasharray="4 6"/>
    </svg>
    <!-- Sector V: Retícula de captura del Noveno Planeta (M50) -->
    <svg class="cmap-biome-art" style="left:50%;top:${nodePos[50].y - 72}px;width:210px;height:160px;transform:translateX(-50%);" viewBox="0 0 210 160" fill="none">
      <circle cx="105" cy="72" r="66" stroke="rgba(52,211,153,0.16)" stroke-width="1.1" stroke-dasharray="3 5"/>
      <circle cx="105" cy="72" r="46" stroke="rgba(253,224,71,0.22)" stroke-width="1.1"/>
      <path d="M105 2v12M105 130v12M35 72h12M163 72h12" stroke="rgba(253,224,71,0.26)" stroke-width="1.2" stroke-linecap="round"/>
    </svg>
  `;

  // Iconos vectoriales nítidos
  const icoCheck = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`;
  const icoCross = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>`;
  const icoShip = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>`;
  const icoNoRadio = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/><line x1="2" y1="2" x2="22" y2="22"/></svg>`;
  const icoCmd = `<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 18h18v2H3v-2Zm0-2 2-9 4.8 4.2L12 5l2.2 6.2L19 7l2 9H3Z"/></svg>`;
  const icoOmega = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h5v-2a7 7 0 1 1 6 0v2h5"/></svg>`;

  const modMetaMap = {
    noradio:   { ico: icoNoRadio, lbl: 'Sin radio / Zona muerta' },
    commander: { ico: icoCmd,     lbl: 'Comandante asigna' },
    omega:     { ico: icoOmega,   lbl: 'Tarea final Ω' },
  };

  let selectedMission = Math.max(1, Math.min(50, Number(focusMission) || nextM || 1));

  const getMissionIntensity = (info) => {
    let lvl = info.sector.id; // 1..5 base
    if (info.tasks >= 8 || info.isBoss) lvl = 5;
    else if (info.tasks >= 6 || (info.mods && info.mods.length > 0 && info.num >= 18)) lvl = Math.max(lvl, 4);
    else if (info.isChallenge && info.num >= 26) lvl = Math.max(lvl, 4);
    return Math.max(1, Math.min(5, lvl));
  };

  const renderInspectorHtml = (mNum) => {
    const info = typeof getTheCrewMissionInfo === 'function'
      ? getTheCrewMissionInfo(mNum)
      : { num: mNum, tasks: 0, isChallenge: false, mods: [], tag: '', desc: '', sector: sectors[0] };
    const st = mState[mNum];
    const rec = mLog[mNum];
    const isNext = mNum === nextM;
    const intensity = getMissionIntensity(info);

    const stPill = st === 2
      ? `<span class="crew-clean-badge font-mono-num">${typeof LMOD_SVG_CHECK !== 'undefined' ? LMOD_SVG_CHECK : icoCheck}<span>Superada</span></span>`
      : (st === 1
          ? `<span class="cbd-pill-rose font-mono-num" style="padding:3px 8px;font-size:10px;">Atascada</span>`
          : (isNext
              ? `<span class="cbd-pill-pilot font-mono-num" style="padding:3px 8px;font-size:10px;">Actual</span>`
              : `<span class="px-2 py-0.5 rounded-lg bg-black/[0.05] dark:bg-white/[0.08] font-mono-num text-[10px] font-bold text-inkMuted dark:text-white/55">Pendiente</span>`));

    const loadPill = info.isChallenge
      ? `<span class="cbd-pill-crew-chal font-mono-num">Reto especial</span>`
      : `<span class="cbd-pill-crew-task font-mono-num">${info.tasks} ${info.tasks === 1 ? 'tarea' : 'tareas'}</span>`;

    const cardPipsHtml = info.isChallenge
      ? `<span class="inline-flex items-center gap-1.5 text-[10px] font-extrabold text-purple-700 dark:text-purple-300"><span class="star-glyph text-[11px] leading-none">★</span><span>Condición especial sin cartas</span></span>`
      : `<div class="cmap-card-pips" aria-label="${info.tasks} cartas de tarea">${Array.from({ length: info.tasks }, () => `<span class="cmap-mini-card ${st === 2 ? 'is-done' : ''}"></span>`).join('')}</div>`;

    const intensityBarsHtml = `
      <div class="flex items-center gap-1.5 shrink-0" title="Intensidad de misión ${intensity}/5">
        <span class="font-mono-num text-[9px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/45">Nv.${intensity}</span>
        <span class="cmap-intensity">
          ${[1, 2, 3, 4, 5].map((b) => `<span class="cmap-int-bar ${b <= intensity ? `is-on-${intensity}` : ''}"></span>`).join('')}
        </span>
      </div>
    `;

    const modPills = (info.mods || []).map((mk) => {
      const mm = modMetaMap[mk];
      return mm ? `<span class="cmap-mod-pill font-mono-num">${mm.ico}<span>${mm.lbl}</span></span>` : '';
    }).join('');

    const actionBtnHtml = rec && rec.matchId
      ? `<button type="button" data-cmap-act="open-exp" data-match-id="${esc(rec.matchId)}" class="btn-tap px-3 py-1.5 rounded-xl text-[11px] font-extrabold bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 border border-emeraldBrand/25 shrink-0">Expediente →</button>`
      : `<button type="button" data-cmap-act="log-from" data-mission="${mNum}" class="btn-tap px-3 py-1.5 rounded-xl text-[11px] font-extrabold bg-pine dark:bg-emeraldBrand text-white shrink-0">Jugar M${mNum}</button>`;

    const metaLeftHtml = rec
      ? `
        <div class="min-w-0 flex-1 space-y-0.5">
          <div class="text-[10.5px] font-bold text-ink dark:text-white leading-tight">${rec.won ? 'Superada' : 'Intentada'} · <span class="font-mono-num">${esc(rec.dateFull)}</span></div>
          <div class="text-[10px] font-semibold text-inkMuted dark:text-white/60 leading-tight">${esc(rec.players.join(' · '))}${rec.isJarvis ? ' · Jarvis IA' : ''}</div>
        </div>
      `
      : `
        <div class="min-w-0 flex-1">
          <div class="text-[10.5px] font-bold text-inkMuted dark:text-white/60 leading-tight">Sector ${info.sector.roman} · ${esc(info.sector.name)}</div>
        </div>
      `;

    return `
      <div class="space-y-1.5">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 min-w-0 flex-wrap">
            <span class="font-display text-sm font-extrabold text-ink dark:text-white">Misión ${mNum}</span>
            ${loadPill}
            ${info.tag ? `<span class="font-mono-num text-[10px] font-bold text-inkMuted dark:text-white/55">· ${esc(info.tag)}</span>` : ''}
          </div>
          <div class="shrink-0">${stPill}</div>
        </div>
        <div class="cmap-load-row">
          ${cardPipsHtml}
          ${intensityBarsHtml}
        </div>
        ${modPills ? `<div class="flex items-center gap-1.5 flex-wrap">${modPills}</div>` : ''}
        <p class="text-[11px] font-medium text-ink/85 dark:text-white/78 leading-snug">${esc(info.desc)}</p>
        <div class="pt-1.5 border-t border-black/[0.06] dark:border-white/[0.07] flex items-center justify-between gap-2.5">
          ${metaLeftHtml}
          ${actionBtnHtml}
        </div>
      </div>
    `;
  };

  const nodesHtml = [];
  for (let n = 1; n <= 50; n++) {
    const pos = nodePos[n];
    const info = typeof getTheCrewMissionInfo === 'function'
      ? getTheCrewMissionInfo(n)
      : { num: n, tasks: 0, isChallenge: false, mods: [], tag: '', desc: '', sector: sectors[0] };
    const st = mState[n];
    const rec = mLog[n];
    const isNext = n === nextM;
    const isSel = n === selectedMission;
    const isSectorFinale = n % 10 === 0;

    const nodeClasses = ['cmap-node'];
    if (st === 2) nodeClasses.push(info.isChallenge ? 'is-done-chal' : 'is-done-task');
    else if (st === 1) nodeClasses.push('is-stuck');
    else if (isNext) nodeClasses.push('is-next');
    else if (info.isChallenge) nodeClasses.push('is-pending-chal');
    if (info.isChallenge) nodeClasses.push('is-chal-node');
    if (n === 50) nodeClasses.push('is-boss-50');
    if (isSel) nodeClasses.push('is-selected');

    const badgeHtml = st === 2
      ? `<span class="cmap-mini-badge">${info.isChallenge ? '<span class="star-glyph leading-none">★</span>' : icoCheck}</span>`
      : (st === 1 ? `<span class="cmap-mini-badge">${icoCross}</span>` : '');

    const shipHtml = isNext
      ? `<span class="cmap-ship-badge" aria-hidden="true">${icoShip}</span>`
      : '';

    const placeRight = pos.x <= 50;
    const callStyle = n === 50
      ? `left:50%; top:${pos.y + 50}px; transform:translate(-50%,-50%); text-align:center; max-width:86%;`
      : (placeRight
          ? `left:calc(${pos.x}% + 33px); top:${pos.y}px;`
          : `right:calc(${100 - pos.x}% + 33px); top:${pos.y}px;`);

    const callCls = ['cmap-callout', n === 50 ? '' : (placeRight ? 'is-right' : 'is-left')];
    if (isSel) callCls.push('is-active-call');
    else if (isNext) callCls.push('is-next-call');
    else if (st === 2) callCls.push(info.isChallenge ? 'is-chal-done-call' : 'is-done-call');

    const tagTxt = isNext
      ? 'ACTUAL'
      : (n === 50 ? 'FINAL' : (info.isChallenge ? 'RETO' : `${info.tasks}T`));
    const tagCls = isNext ? 'is-next' : (n === 50 ? 'is-boss' : (info.isChallenge ? 'is-chal' : ''));

    const firstModKey = (info.mods || [])[0];
    const modBadgeHtml = firstModKey && modMetaMap[firstModKey]
      ? `<span class="cmap-call-mod" title="${esc(modMetaMap[firstModKey].lbl)}">${modMetaMap[firstModKey].ico}</span>`
      : '';

    const subTxt = rec && rec.won
      ? `${info.tag} · ${rec.dateShort}`
      : (info.tag || (info.isChallenge ? 'Reto especial' : `${info.tasks} tareas`));

    nodesHtml.push(`
      <button type="button" data-cmap-node="${n}" class="${nodeClasses.join(' ')}"
        style="left:${pos.x}%; top:${pos.y}px;" aria-label="Misión ${n}">
        ${isSectorFinale ? `<span class="cmap-boss-brackets" aria-hidden="true"></span>` : ''}
        ${isNext ? `<span class="cmap-radar-ring" aria-hidden="true"></span><span class="cmap-radar-ring-2" aria-hidden="true"></span>` : ''}
        ${(info.isChallenge || n === 50) ? `<span class="cmap-planet-ring" aria-hidden="true"></span>` : ''}
        <span class="cmap-node-num">${n}</span>
        ${shipHtml}
        ${badgeHtml}
      </button>
      <div data-cmap-node="${n}" class="${callCls.join(' ')}" style="${callStyle}">
        <div class="cmap-call-top">
          <span class="font-mono-num">M${n}</span>
          <span class="cmap-call-tag font-mono-num ${tagCls}">${tagTxt}</span>
          ${modBadgeHtml}
        </div>
        <div class="cmap-call-sub">${esc(subTxt)}</div>
      </div>
    `);
  }

  const sectorCounts = {};
  const sectorGatesHtml = sectors.map((sec) => {
    let secDone = 0;
    for (let n = sec.from; n <= sec.to; n++) {
      if (mState[n] === 2) secDone += 1;
    }
    sectorCounts[sec.id] = secDone;
    return `
      <div data-cmap-sec-anchor="${sec.id}" class="cmap-sector-gate" style="top:${sectorBannerY[sec.id]}px; border-left:3px solid ${sec.col};">
        <div class="cmap-sector-left">
          <div class="cmap-sector-title">
            <span class="font-mono-num text-[10px] font-extrabold shrink-0" style="color:${sec.col};">S${sec.roman}</span>
            <span class="cmap-sector-name">${esc(sec.name)}</span>
          </div>
          ${sec.sub ? `<span class="cmap-sector-sub">${esc(sec.sub)}</span>` : ''}
        </div>
        <span class="cmap-sector-cnt font-mono-num" style="${secDone === 10 ? 'background:rgba(16,185,129,0.28);color:#6EE7B7;' : ''}">${secDone}/10</span>
      </div>
    `;
  }).join('');

  const initSectorId = (typeof getTheCrewMissionSector === 'function' ? getTheCrewMissionSector(selectedMission).id : 1);

  const bodyHtml = `
    <div class="cmap-shell">
      <div class="cmap-hud-bar">
        <div class="cmap-hud-stats">
          <span class="cmap-hud-stat is-em"><strong>${pct}%</strong><span class="font-mono-num">${clearedMissions}/50</span></span>
          <span class="opacity-30">·</span>
          <span class="cmap-hud-stat is-sky"><strong>${clearedTasks}</strong><span class="font-mono-num">/${totalCampTasks}T</span></span>
          <span class="opacity-30">·</span>
          <span class="cmap-hud-stat is-vio"><strong>${clearedChals}</strong><span class="font-mono-num">/${totalCampChals}R</span></span>
        </div>
        ${nextM ? `<button type="button" data-cmap-jump-m="${nextM}" class="btn-tap cmap-focus-btn font-mono-num">${icoShip}<span>M${nextM}</span></button>` : ''}
      </div>

      <div class="cmap-sector-nav">
        ${sectors.map((sec) => {
          const done = sectorCounts[sec.id] || 0;
          const fillPct = Math.round((done / 10) * 100);
          const dotCol = done === 10 ? '#10B981' : (done > 0 ? sec.col : 'rgba(148,163,184,0.45)');
          return `
            <button type="button" data-cmap-jump-sec="${sec.id}" class="btn-tap cmap-sec-pill font-mono-num ${sec.id === initSectorId ? 'is-inview' : ''}">
              <span class="cmap-sec-pill-row">
                <span class="cmap-sec-dot" style="background:${dotCol};"></span>
                <span>${sec.roman}</span>
                <span class="opacity-65">${done}/10</span>
              </span>
              <span class="cmap-sec-mini-bar"><span class="cmap-sec-mini-fill" style="width:${fillPct}%;background:${done === 10 ? '#10B981' : sec.col};"></span></span>
            </button>
          `;
        }).join('')}
      </div>

      <div id="cmap-viewport" class="cmap-viewport">
        <div class="cmap-canvas" style="height:${totalMapH}px;">
          <div class="cmap-scenery-layer" aria-hidden="true">
            ${starHtmlParts.join('')}
            ${cometsHtml}
            ${coordTicksHtml.join('')}
            ${biomeArtHtml}
          </div>
          <svg class="cmap-svg-layer" viewBox="0 0 ${SVG_W} ${totalMapH}" preserveAspectRatio="none" aria-hidden="true">
            ${futurePaths ? `<path d="${futurePaths}" fill="none" stroke="rgba(148,163,184,0.22)" stroke-width="2" stroke-dasharray="5 7" stroke-linecap="round" vector-effect="non-scaling-stroke"/>` : ''}
            ${clearedPaths ? `<path d="${clearedPaths}" fill="none" stroke="rgba(16,185,129,0.28)" stroke-width="8" stroke-linecap="round" vector-effect="non-scaling-stroke"/>` : ''}
            ${clearedPaths ? `<path d="${clearedPaths}" fill="none" stroke="#34D399" stroke-width="2.6" stroke-linecap="round" vector-effect="non-scaling-stroke"/>` : ''}
            ${clearedPaths ? `<path class="cmap-energy-line" d="${clearedPaths}" fill="none" stroke="rgba(209,250,229,0.75)" stroke-width="1.6" stroke-dasharray="6 30" stroke-linecap="round" vector-effect="non-scaling-stroke"/>` : ''}
            ${activePath ? `<path d="${activePath}" fill="none" stroke="rgba(56,189,248,0.34)" stroke-width="7.5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>` : ''}
            ${activePath ? `<path class="cmap-active-line" d="${activePath}" fill="none" stroke="#7DD3FC" stroke-width="2.6" stroke-dasharray="6 5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>` : ''}
          </svg>
          ${sectorGatesHtml}
          ${nodesHtml.join('')}
        </div>
      </div>

      <div id="cmap-inspector" class="cmap-inspector">
        ${renderInspectorHtml(selectedMission)}
      </div>
    </div>
  `;

  openModal({
    title: 'Mapa Orbital · The Crew',
    subtitle: scopeLabel ? `Ruta al Noveno Planeta · ${scopeLabel}` : 'Ruta al Noveno Planeta · 50 misiones',
    bodyHtml,
    actions: [
      {
        label: nextM ? `Registrar M${nextM}` : '+ Registrar',
        className: 'btn-tap px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/15 text-emeraldBrand dark:text-emerald-300',
        onClick: () => {
          if (typeof selectDraftGame === 'function') selectDraftGame(g.id, { cancelEdit: true });
          if (nextM && typeof draft !== 'undefined') {
            draft.crewMissionFrom = nextM;
            draft.crewMissionTo = nextM;
            if (typeof saveDraftLocal === 'function') saveDraftLocal();
          }
          switchTab('log', { resetScroll: true });
        },
      },
      {
        label: 'Cerrar',
        className: 'btn-tap px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-pine dark:bg-emeraldBrand text-white',
      },
    ],
  });

  const vp = document.getElementById('cmap-viewport');
  const bEl = document.getElementById('modal-body');

  const updateActiveSectorTab = (sId) => {
    if (!bEl) return;
    bEl.querySelectorAll('[data-cmap-jump-sec]').forEach((btn) => {
      btn.classList.toggle('is-inview', Number(btn.dataset.cmapJumpSec) === sId);
    });
  };

  if (vp) {
    let spyRaf = 0;
    vp.addEventListener('scroll', () => {
      if (spyRaf) return;
      spyRaf = requestAnimationFrame(() => {
        spyRaf = 0;
        const refY = vp.scrollTop + vp.clientHeight * 0.35;
        let curSec = 1;
        sectors.forEach((sec) => {
          if (refY >= (sectorBannerY[sec.id] || 0) - 20) curSec = sec.id;
        });
        updateActiveSectorTab(curSec);
      });
    }, { passive: true });
  }

  const scrollToMission = (mNum, smooth = false) => {
    if (!vp || !nodePos[mNum]) return;
    const targetTop = Math.max(0, nodePos[mNum].y - vp.clientHeight * 0.48);
    vp.scrollTo({ top: targetTop, behavior: smooth ? 'smooth' : 'auto' });
    if (typeof getTheCrewMissionSector === 'function') {
      updateActiveSectorTab(getTheCrewMissionSector(mNum).id);
    }
  };
  setTimeout(() => scrollToMission(selectedMission, false), 35);

  if (bEl) {
    bEl.onclick = (e) => {
      const nodeEl = e.target.closest('[data-cmap-node]');
      if (nodeEl) {
        const mNum = Number(nodeEl.dataset.cmapNode) || 1;
        selectedMission = mNum;
        bEl.querySelectorAll('.cmap-node.is-selected').forEach((el) => el.classList.remove('is-selected'));
        bEl.querySelectorAll('.cmap-callout.is-active-call').forEach((el) => el.classList.remove('is-active-call'));
        const btn = bEl.querySelector(`button.cmap-node[data-cmap-node="${mNum}"]`);
        const call = bEl.querySelector(`div.cmap-callout[data-cmap-node="${mNum}"]`);
        if (btn) btn.classList.add('is-selected');
        if (call) call.classList.add('is-active-call');
        const insp = document.getElementById('cmap-inspector');
        if (insp) insp.innerHTML = renderInspectorHtml(mNum);
        try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
        return;
      }

      const jumpM = e.target.closest('[data-cmap-jump-m]');
      if (jumpM) {
        const mNum = Number(jumpM.dataset.cmapJumpM) || 1;
        selectedMission = mNum;
        bEl.querySelectorAll('.cmap-node.is-selected').forEach((el) => el.classList.remove('is-selected'));
        bEl.querySelectorAll('.cmap-callout.is-active-call').forEach((el) => el.classList.remove('is-active-call'));
        const btn = bEl.querySelector(`button.cmap-node[data-cmap-node="${mNum}"]`);
        const call = bEl.querySelector(`div.cmap-callout[data-cmap-node="${mNum}"]`);
        if (btn) btn.classList.add('is-selected');
        if (call) call.classList.add('is-active-call');
        const insp = document.getElementById('cmap-inspector');
        if (insp) insp.innerHTML = renderInspectorHtml(mNum);
        scrollToMission(mNum, true);
        return;
      }

      const jumpSec = e.target.closest('[data-cmap-jump-sec]');
      if (jumpSec && vp) {
        const sId = Number(jumpSec.dataset.cmapJumpSec) || 1;
        const y = sectorBannerY[sId];
        updateActiveSectorTab(sId);
        if (typeof y === 'number') {
          vp.scrollTo({ top: Math.max(0, y - 22), behavior: 'smooth' });
        }
        return;
      }

      const actEl = e.target.closest('[data-cmap-act]');
      if (actEl) {
        const act = actEl.dataset.cmapAct;
        if (act === 'open-exp') {
          const mid = actEl.dataset.matchId;
          if (mid && typeof openHarmoniesBreakdownModal === 'function') {
            pushCurrentModalToStack(() => openTheCrewOrbitalMapModal({ gameId: g.id, focusMission: selectedMission, matchesPool: pool, scopeLabel }));
            openHarmoniesBreakdownModal(mid);
          }
        } else if (act === 'log-from') {
          const fm = Math.max(1, Math.min(50, Number(actEl.dataset.mission) || 1));
          closeModal();
          if (typeof selectDraftGame === 'function') selectDraftGame(g.id, { cancelEdit: true });
          if (typeof draft !== 'undefined') {
            draft.crewMissionFrom = fm;
            draft.crewMissionTo = fm;
            if (typeof saveDraftLocal === 'function') saveDraftLocal();
          }
          switchTab('log', { resetScroll: true });
        }
      }
    };
  }
}

