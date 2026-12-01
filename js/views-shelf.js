// Ludoteca v5.3 — Módulo Ludoteca, Reglas, Valoraciones y Gestión de Juegos
// =========================================================================
// 13. TAB 4: LUDOTECA (ESTANTERÍA VISUAL + AÑADIR JUEGOS)
// =========================================================================
function buildShelfDynamicHtml() {
  const shelfProfiles = getShelfProfileCandidates();
  const isHome = isShelfHomeMode();
  const activeProfile = getActiveShelfProfile();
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

  return list.length > 0 ? list.map(({ g, playCount, lastMatch, highScore, hasFourMermaids, ratingLabel, ratingTitle, favorite, raters, ratingSpread }) => `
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
}

function updateShelfGridOnly() {
  const grid = document.getElementById('shelf-cards-grid');
  if (grid) grid.innerHTML = buildShelfDynamicHtml();
  else renderShelfTab();
}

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
        const pCol = getPlayerColor(prof.name);
        const pColDark = getPlayerColorOnDark(prof.name);
        const favBadge = prof.favCount > 0
          ? `<span class="inline-flex items-center gap-0.5 text-[10px] font-extrabold tabular-nums text-amber-700 dark:text-amber-300" title="${prof.favCount} ${prof.favCount === 1 ? 'juego favorito' : 'juegos favoritos'}"><span class="text-goldBrand dark:text-amber-300">★</span>${prof.favCount}</span>`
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
        ${sortOpts.map((o) => {
          const isAct = uiState.shelfSort === o.val;
          if (o.val === 'favorites') {
            return `
              <button type="button" data-action="set-shelf-sort" data-val="favorites"
                class="btn-tap shrink-0 h-8 log-fav-filter ${isAct ? 'is-active' : ''}">
                <span class="log-fav-star">★</span>
                <span>Favoritos${favTotal ? ` (${favTotal})` : ''}</span>
              </button>
            `;
          }
          return `
            <button type="button" data-action="set-shelf-sort" data-val="${o.val}"
              class="btn-tap shrink-0 h-8 px-3 rounded-full text-xs font-bold inline-flex items-center justify-center ${isAct ? 'bg-pine dark:bg-emeraldBrand text-white border border-transparent shadow-xs' : 'pill-chip text-inkMuted dark:text-white/75'}">
              ${o.label}
            </button>
          `;
        }).join('')}
        <button type="button" data-action="open-add-game"
          class="btn-tap btn-add-circle shrink-0 w-8 h-8 rounded-full text-white inline-flex items-center justify-center"
          title="Añadir nuevo juego" aria-label="Añadir nuevo juego">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
        </button>
      </div>
    </div>

    <div id="shelf-cards-grid" class="grid grid-cols-1 sm:grid-cols-2 gap-3 stagger-list">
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
      updateShelfGridOnly();
    });
  }
}

// -------------------------------------------------------------------------
// FICHA DE REGLAS, SETUP Y VALORACIÓN PERSONAL (1–5 ESTRELLAS) POR JUEGO
// -------------------------------------------------------------------------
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
  if (h.includes('puntu') || h.includes('punto') || h.includes('victoria') || h.includes('objetivo')) {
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
    svg: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>`,
  };
}

function formatRulesBodyRichHtml(text) {
  let safe = esc(text);
  // Convierte pasos numerados 1) 2) 3) en micro-insignias circulares limpias
  safe = safe.replace(/(^|\s)(\d)\)\s*/g, '$1<span class="rules-step-badge">$2</span>');
  return safe;
}

function formatRulesNotesHtml(notesText, gameColor = '#227554') {
  const lines = String(notesText || '').split('\n').map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) {
    return `<div class="p-4 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-dashed border-[#DFD8CB] dark:border-white/15 text-xs text-inkMuted dark:text-white/55 italic text-center">Todavía no hay reglas apuntadas para este juego. Pulsa «Editar» para añadir setup, puntuación o reglas de casa.</div>`;
  }

  let extractedTiebreak = '';
  const blocks = lines.map((raw) => {
    const clean = raw.replace(/^[•\-*]\s*/, '');
    const colonIdx = clean.indexOf(':');
    const hasHeading = colonIdx > 0 && colonIdx <= 26;
    const head = hasHeading ? clean.slice(0, colonIdx).trim() : '';
    let body = hasHeading ? clean.slice(colonIdx + 1).trim() : clean;

    // Extrae "Desempate: ..." al pie para destacarlo en franja aparte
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
              <p class="rules-row-body">${formatRulesBodyRichHtml(b.body)}</p>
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
            ${formatRulesNotesHtml(tempNotes, g.color)}
          `}
        </div>

        <!-- Valoración táctil por perfil (desliza o toca media estrella) -->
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
                    ${cRat > 0 ? `<span class="text-[10px] font-extrabold tabular-nums text-goldBrand dark:text-amber-300">★${formatStarRating(cRat)}</span>` : ''}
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

        <!-- Acciones de gestión del juego -->
        <div class="pt-2 border-t border-black/[0.06] dark:border-white/10 grid grid-cols-3 gap-1.5">
          <button type="button" data-gs="quick-log" class="btn-tap py-2 px-2 rounded-xl bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 text-[11px] font-extrabold">+ Registrar</button>
          <button type="button" data-gs="edit-game" class="btn-tap py-2 px-2 rounded-xl bg-canvas dark:bg-surfaceDarkAlt border border-black/[0.07] dark:border-white/10 text-ink dark:text-white/85 text-[11px] font-bold">Editar juego</button>
          <button type="button" data-gs="delete-game" class="btn-tap py-2 px-2 rounded-xl bg-coralBrand/10 text-coralBrand text-[11px] font-bold">Eliminar</button>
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
      } else if (act === 'quick-log') {
        closeModal();
        const lg = games.find((x) => x.id === gameId);
        if (lg) {
          draft.gameId = lg.id;
          draft.duration = lg.defaultDuration || 30;
          saveDraftLocal();
          switchTab('log', { resetScroll: true });
        }
      } else if (act === 'edit-game') {
        const lg = games.find((x) => x.id === gameId);
        if (lg) {
          pushCurrentModalToStack(() => openGameSheetModal(gameId));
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
              const pCol = getPlayerColor(c.name);
              const pColDark = getPlayerColorOnDark(c.name);
              return `
                <button type="button" data-qr="switch-profile" data-key="${esc(c.key)}"
                  class="profile-chip is-tinted btn-tap shrink-0 ${isSel ? 'is-active' : ''}"
                  style="--chip-col:${pCol}; --chip-col-dark:${pColDark};">
                  ${renderPlayerAvatarHtml(c.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
                  <span>${esc(c.name)}</span>
                  ${cRat > 0 ? `<span class="text-[10px] font-extrabold tabular-nums text-goldBrand dark:text-amber-300">★${formatStarRating(cRat)}</span>` : ''}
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
    const previewTitle = currentName.trim() || 'Nuevo juego';
    const previewSub = currentTagline.trim() || 'Juego de mesa';
    const previewPlayers = `${currentMinP || 1}${currentMaxP && currentMaxP !== currentMinP ? `–${currentMaxP}` : ''} jug · ${currentDur || 30} min`;
    const bodyHtml = `
      <div class="space-y-4">
        <!-- Estudio de Portada: Vista previa en vivo -->
        <div id="new-game-preview-card" class="cover-sheen p-4 rounded-2xl text-white relative shadow-sm"
          style="background: linear-gradient(135deg, ${chosenColor.color}, ${chosenColor.color2 || chosenColor.color});">
          <div class="cover-watermark">${gameIconSvg(chosenIcon, 'w-20 h-20')}</div>
          <div class="flex items-center gap-3 relative z-10">
            <div class="w-11 h-11 rounded-2xl bg-white/18 border border-white/25 flex items-center justify-center shrink-0">
              ${gameIconSvg(chosenIcon, 'w-6 h-6')}
            </div>
            <div class="min-w-0">
              <div id="ng-prev-name" class="font-display text-base font-extrabold leading-tight truncate">${esc(previewTitle)}</div>
              <div id="ng-prev-sub" class="text-[11px] text-white/82 truncate mt-0.5">${esc(previewSub)} · ${esc(previewPlayers)}</div>
            </div>
          </div>
        </div>

        <div>
          <label for="new-game-name" class="block text-xs font-bold mb-1.5">Nombre del juego</label>
          <input id="new-game-name" type="text" maxlength="40" value="${esc(currentName)}" placeholder="Ej. Cascadia, Azul, Catan..."
            class="w-full h-10 input-pro rounded-xl px-3 text-sm font-semibold text-ink dark:text-white outline-none" />
        </div>

        <div>
          <label for="new-game-tagline" class="block text-xs font-bold mb-1.5">Subtítulo corto (opcional)</label>
          <input id="new-game-tagline" type="text" maxlength="40" value="${esc(currentTagline)}" placeholder="Ej. Losetas y fauna"
            class="w-full h-9 input-pro rounded-xl px-3 text-xs text-ink dark:text-white outline-none" />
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

