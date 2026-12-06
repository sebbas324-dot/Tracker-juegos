// Ludoteca v5.0 — Módulo Rating, Analítica, Insignias y Duelos (con Memoización)
// =========================================================================
// 10B. SISTEMA DE RATING Y RANKING (0.0 – 10.0 / 0 – 1000 PTS)
// =========================================================================
const GAME_WEIGHT_LEVELS = {
  light:  { key: 'light',  label: 'Ligero',     mult: 0.75, hint: '×0.75' },
  medium: { key: 'medium', label: 'Medio',      mult: 1.00, hint: '×1.0'  },
  heavy:  { key: 'heavy',  label: 'Estrategia', mult: 1.35, hint: '×1.35' },
};

const DEFAULT_GAME_WEIGHTS = {
  // Ligero (×0.75)
  virus: 'light',
  exploding_kittens: 'light',
  odin: 'light',
  trio: 'light',
  flip_7: 'light',
  sushi_go: 'light',
  got_five: 'light',
  monopoly_deal: 'light',
  sleeping_queens: 'light',
  // Medio (×1.0)
  harmonies: 'medium',
  splendor_duel: 'medium',
  jaipur: 'medium',
  oceanos_de_papel: 'medium',
  faraway: 'medium',
  skull_king: 'medium',
  azul_duel: 'medium',
  ttr_europa: 'medium',
  lotr_duel: 'medium',
  splendor_marvel: 'medium',
  unstable_unicorns: 'medium',
  last_bullet: 'medium',
  lotr_battle: 'medium',
  // Estrategia (×1.35)
  wyrmspan: 'heavy',
  terraforming_mars: 'heavy',
};

function getGameWeightKey(g) {
  if (!g) return 'medium';
  if (g.weight && GAME_WEIGHT_LEVELS[g.weight]) return g.weight;
  if (g.id && DEFAULT_GAME_WEIGHTS[g.id]) return DEFAULT_GAME_WEIGHTS[g.id];
  return 'medium';
}

function getGameWeightInfo(g) {
  return GAME_WEIGHT_LEVELS[getGameWeightKey(g)] || GAME_WEIGHT_LEVELS.medium;
}

function flameIconSvg(cls = 'w-3 h-3') {
  return `<svg class="${cls} shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.2 22c-4.5 0-7.7-3.2-7.7-7.6 0-2.7 1.2-5.1 3-7 .3-.3.8-.1.8.3 0 1 .4 1.9 1.1 2.5.4-3 2.1-5.8 4.8-8.3.3-.3.9-.1.9.4 0 2.1 1 3.9 2.3 5.5 1.4 1.8 2.4 3.9 2.4 6.6 0 4.4-3.2 7.6-7.6 7.6Z"/></svg>`;
}

function renderStreakPillHtml(streak, { onDark = false } = {}) {
  const n = Number(streak) || 0;
  if (n < 2) return '';
  const hotCls = onDark ? 'is-on-dark' : (n >= 4 ? 'is-hot' : '');
  return `<span class="streak-pill ${hotCls}" title="Racha activa: ${n} victorias seguidas">${flameIconSvg('w-3 h-3')}<span>${n}</span></span>`;
}

function renderAvatarStreakBadgeHtml(streak, { surface = 'light', compact = false } = {}) {
  const n = Number(streak) || 0;
  if (n < 2) return '';
  const cls = [
    'streak-avatar-badge',
    surface === 'dark' ? 'is-on-dark' : '',
    compact ? 'is-compact' : '',
    n >= 4 ? 'is-hot' : '',
  ].filter(Boolean).join(' ');
  const icoCls = compact ? 'w-2.5 h-2.5' : 'w-2.5 h-2.5';
  return `<span class="${cls}" title="Racha activa: ${n} victorias seguidas">${flameIconSvg(icoCls)}<span>${n}</span></span>`;
}

function renderPodiumStreakBroochHtml(streak, rank = 1) {
  const n = Number(streak) || 0;
  if (n < 2) return '';
  const rankCls = rank === 1 ? 'is-first' : (rank === 2 ? 'is-second' : 'is-third');
  const hotCls = n >= 4 ? 'is-hot' : '';
  return `<span class="podium-streak-brooch ${rankCls} ${hotCls}" title="Racha activa: ${n} victorias seguidas">${flameIconSvg('podium-brooch-flame')}<span>${n}</span></span>`;
}

function formatRatingNote(points) {
  const clamped = Math.max(0, Math.min(1000, Number(points) || 0));
  return (clamped / 100).toFixed(1);
}

function getRatingNoteDeltaInfo(currentPoints, deltaPoints) {
  const curPts = Number(currentPoints) || 0;
  const prevPts = curPts - (Number(deltaPoints) || 0);
  const curNoteNum = Number(formatRatingNote(curPts));
  const prevNoteNum = Number(formatRatingNote(prevPts));
  const diff = Number((curNoteNum - prevNoteNum).toFixed(1));
  const cls = diff > 0 ? 'is-pos' : diff < 0 ? 'is-neg' : 'is-flat';
  const txt = diff > 0 ? `+${diff.toFixed(1)}` : diff < 0 ? `${diff.toFixed(1)}` : '=';
  return { diff, cls, txt };
}

function formatRatingDelta(delta, hitCap = false) {
  const d = Math.round(Number(delta) || 0);
  if (hitCap && d === 0) return '+0 · Tope';
  if (d > 0) return `+${d}`;
  if (d < 0) return `${d}`;
  return '0';
}

function getRatingTierInfo(points) {
  const p = Number(points) || 0;
  if (p >= 900) return { label: 'Leyenda',      cls: 'tier-legend',     color: '#FBBF24' };
  if (p >= 750) return { label: 'Gran Maestro', cls: 'tier-gm',         color: '#A78BFA' };
  if (p >= 630) return { label: 'Maestro',      cls: 'tier-master',     color: '#60A5FA' };
  if (p >= 550) return { label: 'Estratega',    cls: 'tier-strategist', color: '#34D399' };
  if (p >= 500) return { label: 'Competidor',   cls: 'tier-competitor', color: '#2DD4BF' };
  if (p >= 450) return { label: 'Aspirante',    cls: 'tier-challenger', color: '#F59E0B' };
  return              { label: 'En remontada',  cls: 'tier-climb',      color: '#FB7185' };
}

function getRankTransitionInfo(rankBefore, rankAfter) {
  const prev = Number(rankBefore) || 0;
  const next = Number(rankAfter) || 0;
  if (!prev || !next || prev === next) return null;
  const promoted = next < prev;
  return { prev, next, promoted, becameLeader: promoted && next === 1 };
}

function renderRankChangeBadgeHtml(rankBefore, rankAfter) {
  const tr = getRankTransitionInfo(rankBefore, rankAfter);
  if (!tr) return '';
  const arrow = tr.promoted ? '▲' : '▼';
  const toneCls = tr.becameLeader ? 'is-leader' : (tr.promoted ? 'is-up' : 'is-down');
  const titleTxt = tr.becameLeader
    ? `Sube al liderato: #${tr.prev} → #1`
    : (tr.promoted
      ? `Sube de puesto: #${tr.prev} → #${tr.next}`
      : `Baja de puesto: #${tr.prev} → #${tr.next}`);
  return `<span class="rank-change-pill ${toneCls}" title="${esc(titleTxt)}"><span class="rank-change-arrow" aria-hidden="true">${arrow}</span><span>#${tr.next}</span></span>`;
}

function computeRatingSystem(matches, options = {}) {
  const optKey = `${options.maxHistory !== undefined ? Math.max(0, Number(options.maxHistory) || 0) : 15}|${options.includeTimeline !== false ? 1 : 0}|${options.includeByMatch !== false ? 1 : 0}`;
  const memoKey = `rating:${dataVersion}:${getMatchesMemoKey(matches)}:${optKey}`;
  return memoizedCompute(memoKey, () => _computeRatingSystemCore(matches, options));
}

function _computeRatingSystemCore(matches, options = {}) {
  const START_PTS = 500;
  const K_BASE = 32;
  const SCALE = 400;
  const MIN_PTS = 0;
  const MAX_PTS = 1000;
  const MAX_HISTORY = options.maxHistory !== undefined ? Math.max(0, Number(options.maxHistory) || 0) : 15;
  const includeTimeline = options.includeTimeline !== false;
  const includeByMatch = options.includeByMatch !== false;
  const initialPointsByKey = options.initialPointsByKey || null;
  const prevSeasonEndByKey = options.prevSeasonEndByKey || null;
  const seasonMeta = options.seasonMeta || null;

  const MIN_CALIBRATED = 3;
  const sortByRating = (a, b) =>
    (b.points - a.points) || (b.wins - a.wins) || (b.ratedPlays - a.ratedPlays) || a.name.localeCompare(b.name, 'es');

  const chrono = [...(matches || [])].sort((a, b) => matchChronoKey(a).localeCompare(matchChronoKey(b)));
  const stateByKey = {};
  const byMatch = {};
  const timeline = [];
  let ratedMatchCount = 0;

  const computeRankSnapshot = () => {
    const active = Object.values(stateByKey).filter((x) => x.ratedPlays > 0).sort(sortByRating);
    const hasCal = active.some((x) => x.ratedPlays >= MIN_CALIBRATED);
    const ranked = hasCal ? active.filter((x) => x.ratedPlays >= MIN_CALIBRATED) : active;
    const map = {};
    ranked.forEach((p, idx) => { map[p.key] = idx + 1; });
    return map;
  };

  const ensurePlayer = (name) => {
    const clean = String(name || '').trim() || 'Jugador';
    const key = normName(clean);
    if (!stateByKey[key]) {
      const hasSeed = Boolean(initialPointsByKey && initialPointsByKey[key] !== undefined && !isNaN(initialPointsByKey[key]));
      const seedPts = hasSeed
        ? Math.max(MIN_PTS, Math.min(MAX_PTS, Math.round(Number(initialPointsByKey[key]))))
        : START_PTS;
      const prevEnd = (prevSeasonEndByKey && prevSeasonEndByKey[key] !== undefined && !isNaN(prevSeasonEndByKey[key]))
        ? Math.round(Number(prevSeasonEndByKey[key]))
        : null;
      stateByKey[key] = {
        key,
        name: clean,
        startPoints: seedPts,
        prevSeasonEndPoints: prevEnd,
        hadSoftReset: Boolean(hasSeed && prevEnd !== null),
        points: seedPts,
        peakPoints: seedPts,
        minPoints: seedPts,
        ratedPlays: 0,
        wins: 0,
        currentStreak: 0,
        bestStreak: 0,
        wasLeader: false,
        lastDelta: 0,
        lastHitCap: false,
        recentForm: [],
        byGame: {},
        byWeight: {
          light:  { key: 'light',  label: 'Ligero',     hint: '×0.75', plays: 0, wins: 0, netDelta: 0 },
          medium: { key: 'medium', label: 'Medio',      hint: '×1.0',  plays: 0, wins: 0, netDelta: 0 },
          heavy:  { key: 'heavy',  label: 'Estrategia', hint: '×1.35', plays: 0, wins: 0, netDelta: 0 },
        },
        byOpponent: {},
        bestGain: null,
        worstDrop: null,
        history: [],
      };
    } else {
      stateByKey[key].name = clean;
    }
    return stateByKey[key];
  };

  chrono.forEach((m) => {
    const scoringType = getMatchScoringType(m);
    if (scoringType === 'coop') return;

    // Deduplica jugadores por clave dentro de la partida y exige 2+ rivales
    const rawPlayers = Array.isArray(m.players) ? m.players : [];
    const seen = new Set();
    const participants = [];
    rawPlayers.forEach((p) => {
      const clean = String(p.name || '').trim();
      const k = normName(clean);
      if (!k || seen.has(k)) return;
      seen.add(k);
      participants.push({
        key: k,
        name: clean,
        score: (p.score !== null && p.score !== undefined && p.score !== '' && !isNaN(p.score)) ? Number(p.score) : null,
        rank: Number(p.rank) || 99,
        winner: Boolean(p.winner),
      });
    });
    if (participants.length < 2) return;

    const g = getGameById(m.gameId);
    const weightInfo = getGameWeightInfo(g);
    const N = participants.length;
    const isPoints = scoringType === 'points';
    const isLowestWins = Boolean(g.lowestWins);
    const isFourMermaids = isFourMermaidsMatch(m);
    const isSpecialNonPointsWin = isFourMermaids;
    const specialWinLabel = isFourMermaids ? '4 Sirenas' : '';

    participants.forEach((p) => ensurePlayer(p.name));

    const beforeMap = {};
    const rawDeltaMap = {};
    const marginSamples = {};
    participants.forEach((p) => {
      beforeMap[p.key] = stateByKey[p.key].points;
      rawDeltaMap[p.key] = 0;
      marginSamples[p.key] = [];
    });

    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) {
        const pi = participants[i];
        const pj = participants[j];
        let sI = null;
        let marginMult = 1.0;

        // Si uno ganó explícitamente (incluye 4 Sirenas, 10 coronas, desempates manuales), su victoria manda siempre
        if (pi.winner !== pj.winner) {
          sI = pi.winner ? 1 : 0;
          if (isPoints && !isSpecialNonPointsWin && pi.score !== null && pj.score !== null && pi.score !== pj.score) {
            const scoreAgrees = isLowestWins
              ? (pi.winner ? pi.score < pj.score : pj.score < pi.score)
              : (pi.winner ? pi.score > pj.score : pj.score > pi.score);
            if (scoreAgrees) {
              const diff = Math.abs(pi.score - pj.score);
              const ref = Math.max(Math.abs(pi.score), Math.abs(pj.score), 10);
              const relDiff = Math.min(1, diff / ref);
              marginMult = 0.75 + 0.50 * Math.min(1, relDiff / 0.40);
              marginSamples[pi.key].push(marginMult);
              marginSamples[pj.key].push(marginMult);
            }
          }
        } else if (isPoints && !isSpecialNonPointsWin && pi.score !== null && pj.score !== null && pi.score !== pj.score) {
          const iWins = isLowestWins ? (pi.score < pj.score) : (pi.score > pj.score);
          sI = iWins ? 1 : 0;
          const diff = Math.abs(pi.score - pj.score);
          const ref = Math.max(Math.abs(pi.score), Math.abs(pj.score), 10);
          const relDiff = Math.min(1, diff / ref);
          marginMult = 0.75 + 0.50 * Math.min(1, relDiff / 0.40);
          marginSamples[pi.key].push(marginMult);
          marginSamples[pj.key].push(marginMult);
        } else if (pi.rank !== pj.rank) {
          sI = pi.rank < pj.rank ? 1 : 0;
        } else if (!pi.winner && !pj.winner && (scoringType === 'winner_only' || isSpecialNonPointsWin)) {
          // En victorias especiales o solo-ganador con 3+ jugadores, los no-ganadores no se quitan puntos entre sí
          continue;
        } else {
          sI = 0.5;
        }

        const rI = beforeMap[pi.key];
        const rJ = beforeMap[pj.key];
        const eI = 1 / (1 + Math.pow(10, (rJ - rI) / SCALE));
        const pairDelta = (K_BASE / (N - 1)) * weightInfo.mult * marginMult * (sI - eI);
        rawDeltaMap[pi.key] += pairDelta;
        rawDeltaMap[pj.key] -= pairDelta;

        // Balance exacto por rival (funciona tanto en 1v1 como en mesas de 3+)
        const stI = stateByKey[pi.key];
        const stJ = stateByKey[pj.key];
        if (!stI.byOpponent[pj.key]) stI.byOpponent[pj.key] = { key: pj.key, name: pj.name, plays: 0, wins: 0, losses: 0, draws: 0, rawDelta: 0 };
        if (!stJ.byOpponent[pi.key]) stJ.byOpponent[pi.key] = { key: pi.key, name: pi.name, plays: 0, wins: 0, losses: 0, draws: 0, rawDelta: 0 };
        const oppI = stI.byOpponent[pj.key];
        const oppJ = stJ.byOpponent[pi.key];
        oppI.name = pj.name;
        oppJ.name = pi.name;
        oppI.plays += 1;
        oppJ.plays += 1;
        const intPairDelta = Math.sign(pairDelta) * Math.round(Math.abs(pairDelta));
        oppI.rawDelta += intPairDelta;
        oppJ.rawDelta -= intPairDelta;
        if (sI === 1) { oppI.wins += 1; oppJ.losses += 1; }
        else if (sI === 0) { oppI.losses += 1; oppJ.wins += 1; }
        else { oppI.draws += 1; oppJ.draws += 1; }
      }
    }

    ratedMatchCount += 1;
    byMatch[m.id] = {};
    const stepRatings = {};
    const stepDeltas = {};
    const rankBeforeMap = computeRankSnapshot();
    const createdEntries = [];

    participants.forEach((p) => {
      const st = stateByKey[p.key];
      const before = beforeMap[p.key];
      const rawDelta = rawDeltaMap[p.key];
      const roundedDelta = Math.round(rawDelta);
      const after = Math.max(MIN_PTS, Math.min(MAX_PTS, before + roundedDelta));
      const appliedDelta = after - before;
      const hitCap = (rawDelta > 0.4 && after === MAX_PTS && appliedDelta === 0)
        || (rawDelta < -0.4 && after === MIN_PTS && appliedDelta === 0);

      st.points = after;
      if (after > st.peakPoints) st.peakPoints = after;
      if (after < st.minPoints) st.minPoints = after;
      st.ratedPlays += 1;
      if (p.winner) {
        st.wins += 1;
        st.currentStreak += 1;
        if (st.currentStreak > st.bestStreak) st.bestStreak = st.currentStreak;
      } else {
        st.currentStreak = 0;
      }
      st.lastDelta = appliedDelta;
      st.lastHitCap = hitCap;

      const avgMargin = marginSamples[p.key].length > 0
        ? marginSamples[p.key].reduce((a, b) => a + b, 0) / marginSamples[p.key].length
        : 1.0;
      let marginTag = '';
      if (specialWinLabel) {
        marginTag = specialWinLabel;
      } else if (marginSamples[p.key].length > 0) {
        if (avgMargin <= 0.84) marginTag = 'Por la mínima';
        else if (avgMargin >= 1.15) marginTag = 'Margen amplio';
      }
      if (!marginTag && N >= 3) marginTag = `Mesa de ${N}`;

      const oppNames = participants.filter((o) => o.key !== p.key).map((o) => o.name);
      const oppSummary = oppNames.length === 1 ? `vs ${oppNames[0]}` : `Mesa de ${N} (${oppNames.slice(0, 2).join(', ')}${oppNames.length > 2 ? '…' : ''})`;

      const gNameResolved = m.gameName || g.name;
      // Forma reciente O(1) (últimas 5)
      st.recentForm.push({ won: p.winner });
      if (st.recentForm.length > 5) st.recentForm.shift();

      // Agregados vitalicios O(1) por juego, por peso y extremos
      if (!st.byGame[m.gameId]) {
        st.byGame[m.gameId] = { gameId: m.gameId, gameName: gNameResolved, plays: 0, wins: 0, netDelta: 0 };
      }
      const gStat = st.byGame[m.gameId];
      gStat.gameName = gNameResolved;
      gStat.plays += 1;
      if (p.winner) gStat.wins += 1;
      gStat.netDelta += appliedDelta;

      const wStat = st.byWeight[weightInfo.key] || st.byWeight.medium;
      wStat.plays += 1;
      if (p.winner) wStat.wins += 1;
      wStat.netDelta += appliedDelta;

      if (appliedDelta > 0 && (!st.bestGain || appliedDelta > st.bestGain.delta)) {
        st.bestGain = { delta: appliedDelta, gameId: m.gameId, gameName: gNameResolved, date: m.date, createdAtMs: m.createdAtMs };
      }
      if (appliedDelta < 0 && (!st.worstDrop || appliedDelta < st.worstDrop.delta)) {
        st.worstDrop = { delta: appliedDelta, gameId: m.gameId, gameName: gNameResolved, date: m.date, createdAtMs: m.createdAtMs };
      }

      if (MAX_HISTORY > 0 || includeByMatch) {
        const entry = {
          matchId: m.id,
          date: m.date,
          createdAtMs: m.createdAtMs,
          gameId: m.gameId,
          gameName: gNameResolved,
          weightKey: weightInfo.key,
          weightLabel: weightInfo.label,
          before,
          after,
          delta: appliedDelta,
          hitCap,
          won: p.winner,
          rank: p.rank,
          playerScore: p.score,
          oppSummary,
          marginTag,
          numPlayers: N,
          rankBefore: rankBeforeMap[p.key] ?? null,
          rankAfter: null,
        };
        createdEntries.push({ key: p.key, entry });
        if (MAX_HISTORY > 0) {
          st.history.push(entry);
          if (st.history.length > MAX_HISTORY) st.history.shift();
        }
        if (includeByMatch) byMatch[m.id][p.key] = entry;
      }
      stepDeltas[p.key] = appliedDelta;
    });

    if (createdEntries.length > 0) {
      const rankAfterMap = computeRankSnapshot();
      createdEntries.forEach(({ key, entry }) => {
        entry.rankAfter = rankAfterMap[key] ?? null;
      });
    }

    // Marca al líder tras cada partida (solo entre jugadores calibrados >= 3P cuando los hay)
    if (ratedMatchCount >= 2) {
      const allNow = Object.values(stateByKey);
      const calNow = allNow.filter((x) => x.ratedPlays >= 3);
      const leaderPool = calNow.length > 0 ? calNow : allNow;
      const maxNow = Math.max(...leaderPool.map((x) => x.points));
      if (maxNow > START_PTS) {
        leaderPool.forEach((x) => {
          if (x.points === maxNow) x.wasLeader = true;
        });
      }
    }

    // Snapshot de evolución para la gráfica (solo cuando se necesita)
    if (includeTimeline) {
      Object.values(stateByKey).forEach((st) => {
        stepRatings[st.key] = Number((st.points / 100).toFixed(2));
      });
      timeline.push({
        step: ratedMatchCount,
        matchId: m.id,
        date: formatDisplayDate(m.date, m.createdAtMs),
        gameName: m.gameName || g.name,
        ratings: stepRatings,
        deltas: stepDeltas,
      });
    }
  });

  const allSorted = Object.values(stateByKey).sort(sortByRating);
  const hasCalibrated = allSorted.some((p) => p.ratedPlays >= MIN_CALIBRATED);
  const calibratedPlayers = hasCalibrated ? allSorted.filter((p) => p.ratedPlays >= MIN_CALIBRATED) : allSorted;
  const calibratingPlayers = hasCalibrated ? allSorted.filter((p) => p.ratedPlays < MIN_CALIBRATED) : [];

  calibratedPlayers.forEach((p, idx) => {
    p.rank = idx + 1;
    p.isCalibrating = false;
    p.note = formatRatingNote(p.points);
    p.peakNote = formatRatingNote(p.peakPoints);
    p.provisional = p.ratedPlays < 5;
    p.isFormerLeader = Boolean(p.wasLeader && p.rank > 1);
    p.winRate = p.ratedPlays > 0 ? Math.round((p.wins / p.ratedPlays) * 100) : 0;
  });

  calibratingPlayers.forEach((p) => {
    p.rank = null;
    p.isCalibrating = true;
    p.note = formatRatingNote(p.points);
    p.peakNote = formatRatingNote(p.peakPoints);
    p.provisional = true;
    p.isFormerLeader = false;
    p.winRate = p.ratedPlays > 0 ? Math.round((p.wins / p.ratedPlays) * 100) : 0;
  });

  const players = [...calibratedPlayers, ...calibratingPlayers];
  players.forEach((p) => {
    p.startNote = formatRatingNote(p.startPoints);
    p.seasonDelta = p.points - p.startPoints;
    Object.values(p.byOpponent || {}).forEach((opp) => {
      opp.netDelta = Math.round(opp.rawDelta || 0);
    });
  });
  return {
    players,
    calibratedPlayers,
    calibratingPlayers,
    hasCalibrated,
    minCalibratedPlays: MIN_CALIBRATED,
    byKey: stateByKey,
    byMatch,
    timeline,
    ratedMatchCount,
    isSeasonal: Boolean(seasonMeta),
    seasonMeta,
  };
}

// =========================================================================
// MOTOR DE TEMPORADAS TRIMESTRALES CON SOFT RESET (50 %) Y PALMARÉS (v5.2)
// =========================================================================
const SEASON_QUARTER_META = {
  1: { q: 1, tag: 'T1', range: 'Ene – Mar', startMD: '01-01', endMD: '03-31' },
  2: { q: 2, tag: 'T2', range: 'Abr – Jun', startMD: '04-01', endMD: '06-30' },
  3: { q: 3, tag: 'T3', range: 'Jul – Sep', startMD: '07-01', endMD: '09-30' },
  4: { q: 4, tag: 'T4', range: 'Oct – Dic', startMD: '10-01', endMD: '12-31' },
};

function getSeasonIdFromISO(isoStr, fallbackMs = null) {
  const norm = normalizeDateToISO(isoStr, fallbackMs);
  const m = norm.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return '2026-Q4';
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const q = Math.min(4, Math.max(1, Math.ceil(mo / 3)));
  return `${y}-Q${q}`;
}

function parseSeasonId(seasonId) {
  const m = String(seasonId || '').match(/^(\d{4})-Q([1-4])$/);
  const y = m ? Number(m[1]) : new Date().getFullYear();
  const q = m ? Number(m[2]) : Math.ceil((new Date().getMonth() + 1) / 3);
  const qm = SEASON_QUARTER_META[q] || SEASON_QUARTER_META[1];
  const shortYear = String(y).slice(-2);
  return {
    id: `${y}-Q${q}`,
    year: y,
    quarter: q,
    label: `${qm.tag} ${y}`,
    shortLabel: `${qm.tag} '${shortYear}`,
    rangeLabel: `${qm.range} ${y}`,
    shortRange: qm.range,
    startIso: `${y}-${qm.startMD}`,
    endIso: `${y}-${qm.endMD}`,
  };
}

function getCurrentSeasonInfo() {
  return parseSeasonId(getSeasonIdFromISO(todayISO()));
}

function getNextSeasonInfo(seasonId) {
  const cur = parseSeasonId(seasonId);
  const nextQ = cur.quarter === 4 ? 1 : cur.quarter + 1;
  const nextY = cur.quarter === 4 ? cur.year + 1 : cur.year;
  return parseSeasonId(`${nextY}-Q${nextQ}`);
}

function getSeasonDaysRemaining(seasonId) {
  const info = parseSeasonId(seasonId);
  const today = todayISO();
  if (today > info.endIso) return 0;
  const pToday = today.split('-').map(Number);
  const pEnd = info.endIso.split('-').map(Number);
  const dToday = new Date(pToday[0], pToday[1] - 1, pToday[2]).getTime();
  const dEnd = new Date(pEnd[0], pEnd[1] - 1, pEnd[2]).getTime();
  return Math.max(1, Math.round((dEnd - dToday) / 86400000) + 1);
}

function computeSoftResetPoints(prevPoints) {
  const base = 500;
  const prev = Number(prevPoints);
  if (isNaN(prev)) return base;
  return Math.max(0, Math.min(1000, Math.round(base + 0.5 * (prev - base))));
}

function computeSeasonsEngine(matches) {
  const today = todayISO();
  const memoKey = `seasons:${dataVersion}:${getMatchesMemoKey(matches)}:${today}`;
  return memoizedCompute(memoKey, () => _computeSeasonsEngineCore(matches));
}

function _computeSeasonsEngineCore(matches) {
  const curInfo = getCurrentSeasonInfo();
  const currentSeasonId = curInfo.id;

  const bySeasonMatches = {};
  (matches || []).forEach((m) => {
    const sId = getSeasonIdFromISO(m.date, m.createdAtMs);
    if (!bySeasonMatches[sId]) bySeasonMatches[sId] = [];
    bySeasonMatches[sId].push(m);
  });

  // Garantiza que la temporada actual exista siempre si hay al menos una partida en el historial
  if ((matches || []).length > 0 && !bySeasonMatches[currentSeasonId]) {
    bySeasonMatches[currentSeasonId] = [];
  }

  const seasonIdsAsc = Object.keys(bySeasonMatches).sort();
  const carryEndByKey = {};
  const knownNamesByKey = {};
  const seasonsAsc = [];
  const byId = {};

  seasonIdsAsc.forEach((sId, sIdx) => {
    const meta = parseSeasonId(sId);
    const seasonMatches = bySeasonMatches[sId] || [];
    const isClosed = sId < currentSeasonId;
    const isCurrent = sId === currentSeasonId;
    const daysRemaining = isCurrent ? getSeasonDaysRemaining(sId) : 0;

    // Semillas tras Soft Reset al 50 % hacia 5.0 (500 pts) desde la temporada anterior
    const seedPointsByKey = {};
    const prevEndSnapshot = {};
    if (sIdx > 0) {
      Object.keys(carryEndByKey).forEach((k) => {
        prevEndSnapshot[k] = carryEndByKey[k];
        seedPointsByKey[k] = computeSoftResetPoints(carryEndByKey[k]);
      });
    }

    const seasonMetaObj = {
      ...meta,
      isClosed,
      isCurrent,
      daysRemaining,
      hasPriorSeason: sIdx > 0 && Object.keys(prevEndSnapshot).length > 0,
      nextSeason: getNextSeasonInfo(sId),
    };

    const rating = _computeRatingSystemCore(seasonMatches, {
      maxHistory: 15,
      includeTimeline: true,
      includeByMatch: false,
      initialPointsByKey: sIdx > 0 ? seedPointsByKey : null,
      prevSeasonEndByKey: sIdx > 0 ? prevEndSnapshot : null,
      seasonMeta: seasonMetaObj,
    });

    // Actualiza nombres y ratings arrastrados para el siguiente trimestre
    rating.players.forEach((p) => {
      knownNamesByKey[p.key] = p.name;
    });

    const nextCarry = {};
    Object.keys(carryEndByKey).forEach((k) => {
      if (rating.byKey[k]) {
        nextCarry[k] = rating.byKey[k].points;
      } else if (seedPointsByKey[k] !== undefined) {
        // Quien descansa un trimestre entero conserva su valor suavizado
        nextCarry[k] = seedPointsByKey[k];
      }
    });
    rating.players.forEach((p) => {
      nextCarry[p.key] = p.points;
    });
    Object.keys(nextCarry).forEach((k) => {
      carryEndByKey[k] = nextCarry[k];
    });

    // Parrilla de salida proyectada (para temporadas recién abiertas con 0 partidas aún)
    const seedRoster = Object.keys(seedPointsByKey)
      .map((k) => ({
        key: k,
        name: knownNamesByKey[k] || playerProfiles[k]?.name || k,
        prevPoints: prevEndSnapshot[k],
        prevNote: formatRatingNote(prevEndSnapshot[k]),
        startPoints: seedPointsByKey[k],
        startNote: formatRatingNote(seedPointsByKey[k]),
      }))
      .sort((a, b) => (b.startPoints - a.startPoints) || a.name.localeCompare(b.name, 'es'));

    // Previsión de Soft Reset hacia la próxima temporada
    const previewSource = rating.players.length > 0
      ? rating.players.map((p) => ({ key: p.key, name: p.name, points: p.points }))
      : seedRoster.map((r) => ({ key: r.key, name: r.name, points: r.startPoints }));

    const nextSeasonPreview = previewSource.map((p) => {
      const nextPts = computeSoftResetPoints(p.points);
      return {
        key: p.key,
        name: p.name,
        currentPoints: p.points,
        currentNote: formatRatingNote(p.points),
        nextStartPoints: nextPts,
        nextStartNote: formatRatingNote(nextPts),
        deltaOnReset: nextPts - p.points,
      };
    });

    const podium = (rating.calibratedPlayers.length > 0 ? rating.calibratedPlayers : rating.players).slice(0, 3);
    const champion = rating.ratedMatchCount > 0 ? (podium[0] || null) : null;
    const topClimber = [...rating.players]
      .filter((p) => p.seasonDelta > 0)
      .sort((a, b) => (b.seasonDelta - a.seasonDelta) || (b.points - a.points))[0] || null;
    const uniqueGamesCount = new Set(seasonMatches.map((m) => m.gameId)).size;

    const seasonObj = {
      ...seasonMetaObj,
      rating,
      seedRoster,
      nextSeasonPreview,
      podium,
      champion,
      topClimber,
      totalMatches: seasonMatches.length,
      ratedMatchCount: rating.ratedMatchCount,
      uniqueGamesCount,
    };

    seasonsAsc.push(seasonObj);
    byId[sId] = seasonObj;
  });

  const seasonsDesc = [...seasonsAsc].reverse();
  const closedSeasons = seasonsDesc.filter((s) => s.isClosed && s.ratedMatchCount > 0);

  // Palmarés global (títulos y podios en temporadas finalizadas) + trayectoria por jugador
  const hofMap = {};
  const byPlayerKey = {};

  const ensureHof = (key, name) => {
    if (!hofMap[key]) {
      hofMap[key] = {
        key,
        name,
        titles: 0,
        runnerUps: 0,
        thirds: 0,
        podiums: 0,
        seasonsPlayed: 0,
        bestSeasonPoints: 0,
        bestSeasonNote: '5.0',
        bestSeasonLabel: '',
        titleSeasons: [],
      };
    } else {
      hofMap[key].name = name;
    }
    return hofMap[key];
  };

  seasonsAsc.forEach((s) => {
    if (s.ratedMatchCount === 0) return;
    s.rating.players.forEach((p) => {
      if (!byPlayerKey[p.key]) {
        byPlayerKey[p.key] = { titles: 0, podiums: 0, finishes: [] };
      }
      const isChamp = Boolean(s.isClosed && s.champion && s.champion.key === p.key);
      byPlayerKey[p.key].finishes.push({
        seasonId: s.id,
        label: s.label,
        shortLabel: s.shortLabel,
        rank: p.rank,
        note: p.note,
        points: p.points,
        seasonDelta: p.seasonDelta,
        ratedPlays: p.ratedPlays,
        isClosed: s.isClosed,
        isCurrent: s.isCurrent,
        isChampion: isChamp,
      });

      if (s.isClosed) {
        const hof = ensureHof(p.key, p.name);
        hof.seasonsPlayed += 1;
        if (p.points > hof.bestSeasonPoints) {
          hof.bestSeasonPoints = p.points;
          hof.bestSeasonNote = p.note;
          hof.bestSeasonLabel = s.shortLabel;
        }
        if (isChamp) {
          hof.titles += 1;
          hof.podiums += 1;
          hof.titleSeasons.push(s.shortLabel);
          byPlayerKey[p.key].titles += 1;
          byPlayerKey[p.key].podiums += 1;
        } else if (s.podium[1] && s.podium[1].key === p.key) {
          hof.runnerUps += 1;
          hof.podiums += 1;
          byPlayerKey[p.key].podiums += 1;
        } else if (s.podium[2] && s.podium[2].key === p.key) {
          hof.thirds += 1;
          hof.podiums += 1;
          byPlayerKey[p.key].podiums += 1;
        }
      }
    });
  });

  Object.values(byPlayerKey).forEach((entry) => {
    entry.finishes.reverse();
  });

  const leaderboard = Object.values(hofMap).sort((a, b) =>
    (b.titles - a.titles)
    || (b.runnerUps - a.runnerUps)
    || (b.thirds - a.thirds)
    || (b.bestSeasonPoints - a.bestSeasonPoints)
    || a.name.localeCompare(b.name, 'es')
  );

  return {
    currentSeasonId,
    seasonsAsc,
    seasonsDesc,
    byId,
    closedSeasons,
    palmares: {
      leaderboard,
      closedSeasons,
      byPlayerKey,
    },
  };
}


// =========================================================================
// 10C. SISTEMA DE MAESTRÍA POR LETRAS (C · B · B+ · A · A+ · S · SS) — v10.2 Arte Esculpido
// 4 Pilares (DOM, VER/EFI, SOL, MOM) + Títulos Evolutivos + Curva 0-100 + Candados
// =========================================================================
const MASTERY_GRADES = [
  {
    id: 'C', order: 0, min: 0, max: 41,
    title: 'Iniciado',
    cls: 'mg-c',
    color: '#94A3B8', colorLight: '#CBD5E1', colorDark: '#475569',
    glow: 'rgba(148, 163, 184, 0.34)',
    rail: 'linear-gradient(90deg, #475569, #94A3B8)',
    aura: 'rgba(148, 163, 184, 0.16)',
  },
  {
    id: 'B', order: 1, min: 42, max: 53,
    title: 'Competidor',
    cls: 'mg-b',
    color: '#3B82F6', colorLight: '#93C5FD', colorDark: '#1D4ED8',
    glow: 'rgba(59, 130, 246, 0.44)',
    rail: 'linear-gradient(90deg, #1D4ED8, #3B82F6, #60A5FA)',
    aura: 'rgba(59, 130, 246, 0.20)',
  },
  {
    id: 'B+', order: 2, min: 54, max: 63,
    title: 'Táctico',
    cls: 'mg-bp',
    color: '#06B6D4', colorLight: '#67E8F9', colorDark: '#0E7490',
    glow: 'rgba(34, 211, 238, 0.46)',
    rail: 'linear-gradient(90deg, #0E7490, #06B6D4, #67E8F9)',
    aura: 'rgba(34, 211, 238, 0.20)',
  },
  {
    id: 'A', order: 3, min: 64, max: 73,
    title: 'Estratega',
    cls: 'mg-a',
    color: '#10B981', colorLight: '#6EE7B7', colorDark: '#047857',
    glow: 'rgba(16, 185, 129, 0.48)',
    rail: 'linear-gradient(90deg, #047857, #10B981, #6EE7B7)',
    aura: 'rgba(16, 185, 129, 0.22)',
  },
  {
    id: 'A+', order: 4, min: 74, max: 81,
    title: 'Gran Estratega',
    cls: 'mg-ap',
    color: '#A855F7', colorLight: '#E9D5FF', colorDark: '#6D28D9',
    glow: 'rgba(168, 85, 247, 0.54)',
    rail: 'linear-gradient(90deg, #6D28D9, #9333EA, #D946EF)',
    aura: 'rgba(168, 85, 247, 0.24)',
  },
  {
    id: 'S', order: 5, min: 82, max: 90,
    title: 'Maestro',
    cls: 'mg-s',
    color: '#F59E0B', colorLight: '#FDE68A', colorDark: '#B45309',
    glow: 'rgba(245, 158, 11, 0.58)',
    rail: 'linear-gradient(90deg, #B45309, #F59E0B, #FDE047)',
    aura: 'rgba(251, 191, 36, 0.26)',
  },
  {
    id: 'SS', order: 6, min: 91, max: 100,
    title: 'Leyenda',
    cls: 'mg-ss',
    color: '#F43F5E', colorLight: '#FDA4AF', colorDark: '#BE123C',
    glow: 'rgba(244, 63, 94, 0.68)',
    rail: 'linear-gradient(90deg, #881337 0%, #E11D48 46%, #FB7185 76%, #F59E0B 100%)',
    aura: 'rgba(225, 29, 72, 0.30)',
  },
];

// Títulos evolutivos únicos por Rango × Pilar dominante (sin títulos duplicados)
const MASTERY_EVOLVED_TITLES = {
  'C':  { balanced: 'Iniciado',       dom: 'Retador',      ver: 'Curioso',     efi: 'Aprendiz',       sol: 'Constante',      mom: 'Chispa' },
  'B':  { balanced: 'Competidor',     dom: 'Contendiente', ver: 'Explorador',  efi: 'Preciso',        sol: 'Firme',          mom: 'Impulso' },
  'B+': { balanced: 'Táctico',        dom: 'Asertivo',     ver: 'Polivalente', efi: 'Afinado',        sol: 'Metódico',       mom: 'En Racha' },
  'A':  { balanced: 'Estratega',      dom: 'Dominador',    ver: 'Camaleón',    efi: 'Especialista',   sol: 'Imperturbable',  mom: 'Imparable' },
  'A+': { balanced: 'Gran Estratega', dom: 'Conquistador', ver: 'Polímata',    efi: 'Cirujano',       sol: 'Muro de Hierro', mom: 'Fénix' },
  'S':  { balanced: 'Maestro',        dom: 'Soberano',     ver: 'Virtuoso',    efi: 'Virtuoso',       sol: 'Bastión',        mom: 'Tormenta' },
  'SS': { balanced: 'Leyenda',        dom: 'Emperador',    ver: 'Omnisciente', efi: 'Perfeccionista', sol: 'Inquebrantable', mom: 'Supernova' },
};

function resolveMasteryEvolvedTitle(gradeId, pillars, isSingleGame = false) {
  const row = MASTERY_EVOLVED_TITLES[gradeId] || MASTERY_EVOLVED_TITLES['B'];
  if (!pillars) return { title: row.balanced, branch: 'balanced', isBalanced: true };
  const entries = [
    { key: 'dom', score: Number(pillars.dom?.score) || 0 },
    { key: isSingleGame ? 'efi' : 'ver', score: Number(pillars.ver?.score) || 0 },
    { key: 'sol', score: Number(pillars.sol?.score) || 0 },
    { key: 'mom', score: Number(pillars.mom?.score) || 0 },
  ];
  const maxS = Math.max(...entries.map((e) => e.score));
  const minS = Math.min(...entries.map((e) => e.score));
  if (maxS - minS <= 8) {
    return { title: row.balanced, branch: 'balanced', isBalanced: true };
  }
  entries.sort((a, b) => b.score - a.score);
  const top = entries[0];
  return { title: row[top.key] || row.balanced, branch: top.key, isBalanced: false };
}

function getMasteryGradeMeta(gradeId) {
  return MASTERY_GRADES.find((g) => g.id === gradeId) || MASTERY_GRADES[0];
}

function getMasteryGradeForScore(score) {
  const s = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
  for (let i = MASTERY_GRADES.length - 1; i >= 0; i--) {
    if (s >= MASTERY_GRADES[i].min) return MASTERY_GRADES[i];
  }
  return MASTERY_GRADES[0];
}

let _masterySvgSeq = 1;

// Emblemas SVG esculpidos en 3 capas: bisel facetado luz/sombra + núcleo hundido + letra centrada + broche '+' engastado
function renderMasteryCrestSvg(gradeId = 'B', uidHint = '', sizeCls = 'w-12 h-12') {
  const meta = getMasteryGradeMeta(gradeId);
  const uid = `mc2_${meta.id.replace('+', 'p')}_${String(uidHint || (_masterySvgSeq++)).replace(/[^a-zA-Z0-9_]/g, '')}`;
  const isPlus = meta.id.endsWith('+');
  const isSS = meta.id === 'SS';
  const isS = meta.id === 'S';
  const baseLetter = isSS ? 'SS' : meta.id[0];

  let defsSvg = '';
  let bodySvg = '';
  let broochSvg = '';
  let letterY = 41.5;
  let letterSize = 26;
  let txtGradTop = '#FFFFFF';
  let txtGradBot = '#E2E8F0';
  let txtShadow = 'rgba(2, 6, 23, 0.65)';
  let txtStroke = 'rgba(255, 255, 255, 0.25)';

  if (meta.id === 'C') {
    // HIERRO / GRAFITO — Placa octogonal de acero cepillado con bisel real y 4 micro-remaches
    txtGradTop = '#F8FAFC'; txtGradBot = '#CBD5E1';
    defsSvg = `
      <linearGradient id="${uid}_rim" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#CBD5E1"/><stop offset="48%" stop-color="#64748B"/><stop offset="100%" stop-color="#1E293B"/>
      </linearGradient>
      <linearGradient id="${uid}_core" x1="14" y1="12" x2="50" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#334155"/><stop offset="55%" stop-color="#1E293B"/><stop offset="100%" stop-color="#0F172A"/>
      </linearGradient>
    `;
    bodySvg = `
      <polygon points="20,5.5 44,5.5 58.5,20 58.5,44 44,58.5 20,58.5 5.5,44 5.5,20" fill="url(#${uid}_rim)" stroke="#94A3B8" stroke-opacity="0.65" stroke-width="1.2" stroke-linejoin="round"/>
      <!-- Facetas de bisel superior iluminado / inferior en sombra -->
      <polygon points="20,5.5 44,5.5 41,11.5 23,11.5" fill="#F1F5F9" fill-opacity="0.34"/>
      <polygon points="5.5,20 20,5.5 23,11.5 11.5,23" fill="#E2E8F0" fill-opacity="0.24"/>
      <polygon points="58.5,44 44,58.5 41,52.5 52.5,41" fill="#020617" fill-opacity="0.45"/>
      <polygon points="20,58.5 44,58.5 41,52.5 23,52.5" fill="#020617" fill-opacity="0.52"/>
      <!-- Núcleo hundido -->
      <polygon points="23,11.5 41,11.5 52.5,23 52.5,41 41,52.5 23,52.5 11.5,41 11.5,23" fill="url(#${uid}_core)" stroke="#94A3B8" stroke-opacity="0.35" stroke-width="1"/>
      <path d="M12,24 L24,12 L40,12 L12,40 Z" fill="#FFFFFF" fill-opacity="0.07"/>
      <!-- 4 micro-remaches industriales -->
      <circle cx="15.5" cy="15.5" r="1.5" fill="#CBD5E1" stroke="#1E293B" stroke-width="0.6"/>
      <circle cx="48.5" cy="15.5" r="1.5" fill="#94A3B8" stroke="#1E293B" stroke-width="0.6"/>
      <circle cx="15.5" cy="48.5" r="1.5" fill="#94A3B8" stroke="#1E293B" stroke-width="0.6"/>
      <circle cx="48.5" cy="48.5" r="1.5" fill="#64748B" stroke="#0F172A" stroke-width="0.6"/>
    `;
  } else if (meta.id === 'B') {
    // ZAFIRO — Escudo heráldico templado con marco plateado en relieve y 4 cuadrantes facetados
    txtGradTop = '#FFFFFF'; txtGradBot = '#DBEAFE'; letterY = 40.5;
    defsSvg = `
      <linearGradient id="${uid}_rim" x1="10" y1="5" x2="54" y2="59" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#E2E8F0"/><stop offset="45%" stop-color="#60A5FA"/><stop offset="100%" stop-color="#1E3A8A"/>
      </linearGradient>
      <linearGradient id="${uid}_core" x1="14" y1="10" x2="50" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#2563EB"/><stop offset="55%" stop-color="#1D4ED8"/><stop offset="100%" stop-color="#172554"/>
      </linearGradient>
    `;
    bodySvg = `
      <path d="M32,4 L55,12.5 L55,31.5 C55,46 43.5,55.5 32,60.5 C20.5,55.5 9,46 9,31.5 L9,12.5 Z" fill="url(#${uid}_rim)" stroke="#BFDBFE" stroke-opacity="0.72" stroke-width="1.2" stroke-linejoin="round"/>
      <!-- Núcleo zafiro dividido en 4 facetas de cristal -->
      <path d="M32,9 L50,15.8 L50,31.2 C50,42.5 40.8,50.5 32,54.8 C23.2,50.5 14,42.5 14,31.2 L14,15.8 Z" fill="url(#${uid}_core)" stroke="#93C5FD" stroke-opacity="0.45" stroke-width="1"/>
      <path d="M32,9 L14,15.8 L14,31.2 L32,31.2 Z" fill="#60A5FA" fill-opacity="0.30"/>
      <path d="M32,9 L50,15.8 L50,31.2 L32,31.2 Z" fill="#3B82F6" fill-opacity="0.14"/>
      <path d="M32,31.2 L50,31.2 C50,42.5 40.8,50.5 32,54.8 Z" fill="#0B1638" fill-opacity="0.44"/>
      <path d="M14,17 L32,10 L44,14.5 L14,35 Z" fill="#FFFFFF" fill-opacity="0.15"/>
      <path d="M32,9 L32,54.8" stroke="#93C5FD" stroke-opacity="0.22" stroke-width="0.9"/>
    `;
  } else if (meta.id === 'B+') {
    // AGUAMARINA — Prisma hexagonal de 6 facetas talladas + B 100% centrada + broche '+' engastado
    txtGradTop = '#FFFFFF'; txtGradBot = '#CFFAFE'; letterY = 41;
    defsSvg = `
      <linearGradient id="${uid}_rim" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#CFFAFE"/><stop offset="48%" stop-color="#06B6D4"/><stop offset="100%" stop-color="#0E445A"/>
      </linearGradient>
      <linearGradient id="${uid}_core" x1="16" y1="14" x2="48" y2="50" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#0E7490"/><stop offset="52%" stop-color="#155E75"/><stop offset="100%" stop-color="#082F49"/>
      </linearGradient>
    `;
    bodySvg = `
      <polygon points="32,3.5 56.5,17.5 56.5,46.5 32,60.5 7.5,46.5 7.5,17.5" fill="url(#${uid}_rim)" stroke="#A5F3FC" stroke-opacity="0.78" stroke-width="1.2" stroke-linejoin="round"/>
      <!-- 6 facetas trapezoidales de cristal -->
      <polygon points="32,3.5 7.5,17.5 15.5,22 32,12.5" fill="#ECFEFF" fill-opacity="0.46"/>
      <polygon points="32,3.5 56.5,17.5 48.5,22 32,12.5" fill="#67E8F9" fill-opacity="0.28"/>
      <polygon points="7.5,17.5 7.5,46.5 15.5,42 15.5,22" fill="#22D3EE" fill-opacity="0.18"/>
      <polygon points="56.5,17.5 56.5,46.5 48.5,42 48.5,22" fill="#083344" fill-opacity="0.34"/>
      <polygon points="7.5,46.5 32,60.5 32,51.5 15.5,42" fill="#083344" fill-opacity="0.46"/>
      <polygon points="56.5,46.5 32,60.5 32,51.5 48.5,42" fill="#042130" fill-opacity="0.62"/>
      <!-- Mesa hexagonal interior hundida -->
      <polygon points="32,12.5 48.5,22 48.5,42 32,51.5 15.5,42 15.5,22" fill="url(#${uid}_core)" stroke="#A5F3FC" stroke-opacity="0.52" stroke-width="1.15" stroke-linejoin="round"/>
      <path d="M16,23 L32,13.5 L45,21 L16,38 Z" fill="#FFFFFF" fill-opacity="0.12"/>
      <circle cx="32" cy="7.8" r="1.4" fill="#ECFEFF"/>
      <circle cx="32" cy="56.2" r="1.4" fill="#67E8F9" fill-opacity="0.75"/>
    `;
    broochSvg = `
      <g transform="translate(50.5, 13.5)">
        <polygon points="0,-9.2 9.2,0 0,9.2 -9.2,0" fill="#06202C" stroke="#67E8F9" stroke-width="1.6" stroke-linejoin="round"/>
        <polygon points="0,-6.2 6.2,0 0,6.2 -6.2,0" fill="#0891B2" fill-opacity="0.42"/>
        <path d="M-3.6,0 L3.6,0 M0,-3.6 L0,3.6" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round"/>
      </g>
    `;
  } else if (meta.id === 'A') {
    // ESMERALDA REAL — Corte esmeralda octogonal con facetas trapezoidales en marco champán-esmeralda
    txtGradTop = '#FFFFFF'; txtGradBot = '#D1FAE5'; letterY = 41.5;
    defsSvg = `
      <linearGradient id="${uid}_rim" x1="8" y1="5" x2="56" y2="59" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#D1FAE5"/><stop offset="35%" stop-color="#34D399"/><stop offset="72%" stop-color="#059669"/><stop offset="100%" stop-color="#064E3B"/>
      </linearGradient>
      <linearGradient id="${uid}_core" x1="16" y1="14" x2="48" y2="50" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#059669"/><stop offset="52%" stop-color="#047857"/><stop offset="100%" stop-color="#022C22"/>
      </linearGradient>
    `;
    bodySvg = `
      <!-- Punta de engaste superior -->
      <polygon points="32,1.5 36.2,6.5 27.8,6.5" fill="#FDE68A" fill-opacity="0.85"/>
      <polygon points="32,4.5 51.5,12.5 58.5,32 51.5,51.5 32,59.5 12.5,51.5 5.5,32 12.5,12.5" fill="url(#${uid}_rim)" stroke="#A7F3D0" stroke-opacity="0.80" stroke-width="1.25" stroke-linejoin="round"/>
      <!-- 8 facetas trapezoidales de corte esmeralda -->
      <polygon points="32,4.5 12.5,12.5 18.5,18.5 32,13" fill="#ECFDF5" fill-opacity="0.48"/>
      <polygon points="32,4.5 51.5,12.5 45.5,18.5 32,13" fill="#6EE7B7" fill-opacity="0.30"/>
      <polygon points="12.5,12.5 5.5,32 14,32 18.5,18.5" fill="#A7F3D0" fill-opacity="0.30"/>
      <polygon points="51.5,12.5 58.5,32 50,32 45.5,18.5" fill="#064E3B" fill-opacity="0.28"/>
      <polygon points="5.5,32 12.5,51.5 18.5,45.5 14,32" fill="#065F46" fill-opacity="0.32"/>
      <polygon points="58.5,32 51.5,51.5 45.5,45.5 50,32" fill="#022C22" fill-opacity="0.54"/>
      <polygon points="12.5,51.5 32,59.5 32,51 18.5,45.5" fill="#022C22" fill-opacity="0.50"/>
      <polygon points="51.5,51.5 32,59.5 32,51 45.5,45.5" fill="#011B15" fill-opacity="0.65"/>
      <!-- Mesa central esmeralda hundida -->
      <polygon points="32,13 45.5,18.5 50,32 45.5,45.5 32,51 18.5,45.5 14,32 18.5,18.5" fill="url(#${uid}_core)" stroke="#FDE68A" stroke-opacity="0.45" stroke-width="1.05" stroke-linejoin="round"/>
      <path d="M16,26 L30,14 L44,19 L17,40 Z" fill="#FFFFFF" fill-opacity="0.14"/>
      <polygon points="32,7 34,9.8 32,11.8 30,9.8" fill="#ECFDF5" fill-opacity="0.90"/>
    `;
  } else if (meta.id === 'A+') {
    // AMATISTA IMPERIAL — Gema hexagonal con aletas metálicas esculpidas + A 100% centrada + broche '+' engastado
    txtGradTop = '#FFFFFF'; txtGradBot = '#F3E8FF'; letterY = 41.5;
    defsSvg = `
      <linearGradient id="${uid}_rim" x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#F5D0FE"/><stop offset="44%" stop-color="#A855F7"/><stop offset="100%" stop-color="#3B0764"/>
      </linearGradient>
      <linearGradient id="${uid}_core" x1="16" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#7E22CE"/><stop offset="52%" stop-color="#581C87"/><stop offset="100%" stop-color="#240542"/>
      </linearGradient>
      <linearGradient id="${uid}_wing" x1="0" y1="18" x2="0" y2="46" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#F5D0FE"/><stop offset="50%" stop-color="#A855F7"/><stop offset="100%" stop-color="#4C1D95"/>
      </linearGradient>
    `;
    bodySvg = `
      <!-- Aletas metálicas esculpidas -->
      <polygon points="2.5,26 11,18.5 11,45.5 2.5,38 5.5,32" fill="url(#${uid}_wing)" stroke="#F5D0FE" stroke-opacity="0.65" stroke-width="0.9" stroke-linejoin="round"/>
      <polygon points="61.5,26 53,18.5 53,45.5 61.5,38 58.5,32" fill="url(#${uid}_wing)" stroke="#F5D0FE" stroke-opacity="0.65" stroke-width="0.9" stroke-linejoin="round"/>
      <!-- Marco hexagonal amatista -->
      <polygon points="32,3.5 53.5,15.5 53.5,48.5 32,60.5 10.5,48.5 10.5,15.5" fill="url(#${uid}_rim)" stroke="#F5D0FE" stroke-opacity="0.82" stroke-width="1.25" stroke-linejoin="round"/>
      <!-- 6 facetas violeta-magenta -->
      <polygon points="32,3.5 10.5,15.5 17.5,19.8 32,12" fill="#FAF5FF" fill-opacity="0.48"/>
      <polygon points="32,3.5 53.5,15.5 46.5,19.8 32,12" fill="#E879F9" fill-opacity="0.30"/>
      <polygon points="10.5,15.5 10.5,48.5 17.5,44.2 17.5,19.8" fill="#C084FC" fill-opacity="0.20"/>
      <polygon points="53.5,15.5 53.5,48.5 46.5,44.2 46.5,19.8" fill="#2E1065" fill-opacity="0.38"/>
      <polygon points="10.5,48.5 32,60.5 32,52 17.5,44.2" fill="#2E1065" fill-opacity="0.48"/>
      <polygon points="53.5,48.5 32,60.5 32,52 46.5,44.2" fill="#1A063B" fill-opacity="0.66"/>
      <!-- Núcleo amatista profundo -->
      <polygon points="32,12 46.5,19.8 46.5,44.2 32,52 17.5,44.2 17.5,19.8" fill="url(#${uid}_core)" stroke="#F5D0FE" stroke-opacity="0.52" stroke-width="1.1" stroke-linejoin="round"/>
      <path d="M18,22 L32,13 L45,20 L18,39 Z" fill="#FFFFFF" fill-opacity="0.14"/>
      <polygon points="32,5.5 34.2,9 32,11.5 29.8,9" fill="#FFFFFF" fill-opacity="0.92"/>
      <polygon points="32,53 33.8,56 32,58.5 30.2,56" fill="#F5D0FE" fill-opacity="0.88"/>
    `;
    broochSvg = `
      <g transform="translate(51, 13.5)">
        <polygon points="0,-9.2 9.2,0 0,9.2 -9.2,0" fill="#1D0838" stroke="#F5D0FE" stroke-width="1.6" stroke-linejoin="round"/>
        <polygon points="0,-6.2 6.2,0 0,6.2 -6.2,0" fill="#A855F7" fill-opacity="0.48"/>
        <path d="M-3.6,0 L3.6,0 M0,-3.6 L0,3.6" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round"/>
      </g>
    `;
  } else if (meta.id === 'S') {
    // ORO SOBERANO — Medallón ceremonial con corona esculpida, laureles laterales y núcleo ámbar-oro facetado
    txtGradTop = '#FFFDF5'; txtGradBot = '#FDE68A'; txtShadow = 'rgba(69, 26, 3, 0.78)'; letterY = 43.5; letterSize = 27.5;
    defsSvg = `
      <radialGradient id="${uid}_halo" cx="50%" cy="52%" r="50%">
        <stop offset="0%" stop-color="#F59E0B" stop-opacity="0.38"/><stop offset="70%" stop-color="#D97706" stop-opacity="0.10"/><stop offset="100%" stop-color="#000000" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${uid}_rim" x1="8" y1="6" x2="56" y2="59" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FEF9C3"/><stop offset="40%" stop-color="#F59E0B"/><stop offset="78%" stop-color="#B45309"/><stop offset="100%" stop-color="#78350F"/>
      </linearGradient>
      <linearGradient id="${uid}_core" x1="16" y1="14" x2="48" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#B45309"/><stop offset="48%" stop-color="#78350F"/><stop offset="100%" stop-color="#3B1503"/>
      </linearGradient>
    `;
    bodySvg = `
      <circle cx="32" cy="34" r="29" fill="url(#${uid}_halo)"/>
      <!-- Laureles / aletas ceremoniales doradas -->
      <path d="M3,27 L10,21 L9,34 L4.5,43 L8.5,41 L4.5,33 Z M61,27 L54,21 L55,34 L59.5,43 L55.5,41 L59.5,33 Z" fill="url(#${uid}_rim)" stroke="#FEF08A" stroke-opacity="0.6" stroke-width="0.7" stroke-linejoin="round"/>
      <!-- Corona esculpida integrada arriba -->
      <path d="M21.5,11.5 L24,4 L29,8.2 L32,2.5 L35,8.2 L40,4 L42.5,11.5 Z" fill="url(#${uid}_rim)" stroke="#FFFBEB" stroke-opacity="0.82" stroke-width="1" stroke-linejoin="round"/>
      <!-- Medallón de oro pulido -->
      <polygon points="32,9.5 54,18.5 56.5,36 47,53.5 32,60.5 17,53.5 7.5,36 10,18.5" fill="url(#${uid}_rim)" stroke="#FEF08A" stroke-opacity="0.85" stroke-width="1.35" stroke-linejoin="round"/>
      <!-- Bisel dorado facetado -->
      <polygon points="32,9.5 10,18.5 15.8,22.8 32,16.2" fill="#FFFBEB" fill-opacity="0.52"/>
      <polygon points="32,9.5 54,18.5 48.2,22.8 32,16.2" fill="#FDE047" fill-opacity="0.30"/>
      <polygon points="56.5,36 47,53.5 42.5,48.5 49.8,35.5" fill="#451A03" fill-opacity="0.45"/>
      <polygon points="47,53.5 32,60.5 32,53.5 42.5,48.5" fill="#2E0F02" fill-opacity="0.58"/>
      <!-- Núcleo hundido ámbar-obsidiana para alto contraste de la S -->
      <polygon points="32,16.2 48.2,22.8 49.8,35.5 42.5,48.5 32,53.5 21.5,48.5 14.2,35.5 15.8,22.8" fill="url(#${uid}_core)" stroke="#FEF08A" stroke-opacity="0.65" stroke-width="1.15" stroke-linejoin="round"/>
      <path d="M16,24 L32,17 L46,23 L16,41 Z" fill="#FEF08A" fill-opacity="0.16"/>
      <circle cx="32" cy="12.8" r="1.5" fill="#FFFBEB"/>
    `;
  } else {
    // SS — RUBÍ IMPERIAL & ORO REAL (Carmesí tallado sobre escudo de oro con alas radiantes)
    txtGradTop = '#FFFFFF'; txtGradBot = '#FFE4E6'; txtShadow = 'rgba(45, 3, 17, 0.85)'; txtStroke = 'rgba(253, 224, 71, 0.55)';
    letterY = 39.5; letterSize = 22.5;
    defsSvg = `
      <radialGradient id="${uid}_halo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#F43F5E" stop-opacity="0.48"/><stop offset="55%" stop-color="#F59E0B" stop-opacity="0.18"/><stop offset="100%" stop-color="#000000" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${uid}_gold" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FFFBEB"/><stop offset="32%" stop-color="#FDE047"/><stop offset="68%" stop-color="#D97706"/><stop offset="100%" stop-color="#78350F"/>
      </linearGradient>
      <linearGradient id="${uid}_ruby" x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FF2A5F"/><stop offset="48%" stop-color="#BE123C"/><stop offset="100%" stop-color="#450A18"/>
      </linearGradient>
      <linearGradient id="${uid}_core" x1="18" y1="16" x2="46" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#BE123C"/><stop offset="52%" stop-color="#881337"/><stop offset="100%" stop-color="#2D0311"/>
      </linearGradient>
    `;
    bodySvg = `
      <circle cx="32" cy="32" r="31" fill="url(#${uid}_halo)"/>
      <!-- Corona y alas radiantes de oro imperial -->
      <polygon points="32,1 37.5,9.5 49,6.5 49,17.5 61.5,21.5 55.5,32 61.5,42.5 49,46.5 49,57.5 37.5,54.5 32,63 26.5,54.5 15,57.5 15,46.5 2.5,42.5 8.5,32 2.5,21.5 15,17.5 15,6.5 26.5,9.5" fill="url(#${uid}_gold)" stroke="#FFFBEB" stroke-opacity="0.72" stroke-width="0.9" stroke-linejoin="round"/>
      <!-- Rubí imperial exterior -->
      <polygon points="32,7.5 51.5,16.5 55.5,32 51.5,47.5 32,56.5 12.5,47.5 8.5,32 12.5,16.5" fill="url(#${uid}_ruby)" stroke="url(#${uid}_gold)" stroke-width="2.1" stroke-linejoin="round"/>
      <!-- Facetas talladas de rubí brillante -->
      <polygon points="32,7.5 12.5,16.5 18.5,20.8 32,14.5" fill="#FF8FA3" fill-opacity="0.56"/>
      <polygon points="32,7.5 51.5,16.5 45.5,20.8 32,14.5" fill="#FB7185" fill-opacity="0.34"/>
      <polygon points="12.5,16.5 8.5,32 15.5,32 18.5,20.8" fill="#FF4D79" fill-opacity="0.32"/>
      <polygon points="51.5,16.5 55.5,32 48.5,32 45.5,20.8" fill="#4C0519" fill-opacity="0.34"/>
      <polygon points="8.5,32 12.5,47.5 18.5,43.2 15.5,32" fill="#4C0519" fill-opacity="0.40"/>
      <polygon points="55.5,32 51.5,47.5 45.5,43.2 48.5,32" fill="#2D0311" fill-opacity="0.58"/>
      <polygon points="51.5,47.5 32,56.5 32,49.5 45.5,43.2" fill="#1F020C" fill-opacity="0.65"/>
      <!-- Mesa central de rubí profundo con filo de oro -->
      <polygon points="32,14.5 45.5,20.8 48.5,32 45.5,43.2 32,49.5 18.5,43.2 15.5,32 18.5,20.8" fill="url(#${uid}_core)" stroke="#FDE68A" stroke-opacity="0.72" stroke-width="1.15" stroke-linejoin="round"/>
      <path d="M16,25 L31,15.2 L45,21.5 L16,39 Z" fill="#FFFFFF" fill-opacity="0.18"/>
      <!-- 4 micro-gemas cardinales de oro y marfil -->
      <polygon points="32,3.5 34.2,7.5 32,10.2 29.8,7.5" fill="#FFFBEB"/>
      <polygon points="32,53.8 33.8,56.8 32,60.2 30.2,56.8" fill="#FDE047"/>
      <circle cx="8.5" cy="32" r="1.8" fill="#FEF08A" stroke="#78350F" stroke-width="0.6"/>
      <circle cx="55.5" cy="32" r="1.8" fill="#FEF08A" stroke="#78350F" stroke-width="0.6"/>
    `;
  }

  const letterSvg = `
    <text x="32" y="${letterY}" text-anchor="middle" font-family="Space Grotesk, Manrope, sans-serif" font-size="${letterSize}" font-weight="800" ${isSS ? 'letter-spacing="-1.6"' : ''} fill="${txtShadow}" transform="translate(0, 1.5)">${baseLetter}</text>
    <text x="32" y="${letterY}" text-anchor="middle" font-family="Space Grotesk, Manrope, sans-serif" font-size="${letterSize}" font-weight="800" ${isSS ? 'letter-spacing="-1.6"' : ''} fill="url(#${uid}_txt)" stroke="${txtStroke}" stroke-width="${isSS ? '0.55' : '0.35'}">${baseLetter}</text>
  `;

  return `
    <svg class="${sizeCls} mastery-crest-svg ${meta.cls} shrink-0" viewBox="0 0 64 64" fill="none" role="img" aria-label="Rango ${esc(meta.id)} · ${esc(meta.title)}">
      <defs>
        ${defsSvg}
        <linearGradient id="${uid}_txt" x1="32" y1="16" x2="32" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${txtGradTop}"/>
          <stop offset="100%" stop-color="${txtGradBot}"/>
        </linearGradient>
      </defs>
      ${bodySvg}
      ${letterSvg}
      ${broochSvg}
    </svg>
  `;
}

function renderMasteryLetterPillHtml(gradeId, extraCls = '') {
  const meta = getMasteryGradeMeta(gradeId);
  return `<span class="mastery-letter-pill ${meta.cls} ${extraCls}">${esc(meta.id)}</span>`;
}

function computeMasterySystem(matches, options = {}) {
  const gId = options.gameId || 'all';
  const isSeasonal = Boolean(options.isSeasonal);
  const isVsDuel = Boolean(options.isVsDuel);
  const incTl = Boolean(options.includeTimeline);
  const memoKey = `mastery2:${dataVersion}:${gId}:${isSeasonal ? 1 : 0}:${isVsDuel ? 1 : 0}:${incTl ? 1 : 0}:${getMatchesMemoKey(matches)}`;
  return memoizedCompute(memoKey, () => _computeMasterySystemCore(matches, { gameId: gId, isSeasonal, isVsDuel, includeTimeline: incTl }));
}

function _computeMasterySystemCore(matches, { gameId = 'all', isSeasonal = false, isVsDuel = false, includeTimeline = false } = {}) {
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const isSingleGame = Boolean(gameId && gameId !== 'all');
  const kBayes = (isSeasonal || isSingleGame) ? 1.5 : 2.2;
  const kPillar = (isSeasonal || isSingleGame) ? 1.2 : 1.6;
  const provisionalThreshold = (isSeasonal || isSingleGame) ? 3 : 5;

  const chrono = [...(matches || [])]
    .filter((m) => getMatchScoringType(m) !== 'coop')
    .sort((a, b) => matchChronoKey(a).localeCompare(matchChronoKey(b)));

  const validMatches = [];
  const scopeGamesSet = new Set();
  chrono.forEach((m) => {
    const rawPlayers = Array.isArray(m.players) ? m.players : [];
    const seen = new Set();
    const participants = [];
    rawPlayers.forEach((p) => {
      const clean = String(p.name || '').trim();
      const k = normName(clean);
      if (!k || seen.has(k)) return;
      seen.add(k);
      participants.push({
        key: k,
        name: clean,
        score: (p.score !== null && p.score !== undefined && p.score !== '' && !isNaN(p.score)) ? Number(p.score) : null,
        rank: Number(p.rank) || 99,
        winner: Boolean(p.winner),
      });
    });
    if (participants.length < 2) return;
    scopeGamesSet.add(m.gameId);
    validMatches.push({ match: m, participants });
  });

  if (validMatches.length === 0) {
    return {
      players: [],
      byKey: {},
      timeline: [],
      matchCount: 0,
      isSingleGame,
      isSeasonal,
      isVsDuel,
      scopeUniqueGames: 0,
    };
  }

  const gameScoreStats = {};
  const baselinePool = (typeof getStatsBaseMatches === 'function' ? getStatsBaseMatches() : matchHistory) || [];
  baselinePool.forEach((m) => {
    if (getMatchScoringType(m) !== 'points') return;
    if (!gameScoreStats[m.gameId]) {
      gameScoreStats[m.gameId] = { scores: [], lowestWins: Boolean(getGameById(m.gameId).lowestWins) };
    }
    (m.players || []).forEach((p) => {
      if (p.score !== null && p.score !== undefined && p.score !== '' && !isNaN(p.score)) {
        gameScoreStats[m.gameId].scores.push(Number(p.score));
      }
    });
  });
  Object.values(gameScoreStats).forEach((gs) => {
    const arr = gs.scores;
    if (arr.length === 0) { gs.mean = 0; gs.std = 0; gs.best = 0; gs.worst = 0; return; }
    const mean = arr.reduce((s, v) => s + v, 0) / arr.length;
    const variance = arr.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / arr.length;
    gs.mean = mean;
    gs.std = Math.sqrt(variance);
    gs.best = gs.lowestWins ? Math.min(...arr) : Math.max(...arr);
    gs.worst = gs.lowestWins ? Math.max(...arr) : Math.min(...arr);
  });

  const pMap = {};
  const ensureP = (key, name) => {
    if (!pMap[key]) {
      pMap[key] = {
        key, name,
        plays: 0, wins: 0, ties: 0,
        domSamples: [], beatRates: [], marginRelSamples: [], zScoreSamples: [],
        gamePlayCounts: {}, gameWinCounts: {}, winModesWon: new Set(),
        stratMediumPlays: 0, stratMediumWins: 0, heavyPlays: 0, heavyWins: 0,
        multiPlays: 0, nonLastCount: 0, clutchPlays: 0, clutchWins: 0,
        lossAboveAvgCount: 0, lossScoredCount: 0,
        curLossStreak: 0, maxLossStreak: 0,
        postLossPlays: 0, postLossScoreSum: 0, prevWasLoss: false,
        timelineOutcomes: [], singleGameScores: [], singleGameBest: null,
      };
    } else {
      pMap[key].name = name;
    }
    return pMap[key];
  };

  const scopeUniqueGames = scopeGamesSet.size;
  const singleGameObj = isSingleGame ? getGameById(gameId) : null;
  const singleGs = isSingleGame ? (gameScoreStats[gameId] || null) : null;

  const smoothPillar = (rawVal, n) =>
    Math.round(clamp((n / (n + kPillar)) * rawVal + (kPillar / (n + kPillar)) * 50, 5, 100));

  const evaluatePlayerSnapshot = (st, uniqGamesRef) => {
    const n = st.plays;
    const winRatePct = n > 0 ? Math.round((st.wins / n) * 100) : 0;

    // 1) Dominio (35%)
    const domMeanRaw = st.domSamples.reduce((s, v) => s + v, 0) / Math.max(1, st.domSamples.length);
    const domScore = smoothPillar(domMeanRaw, n);
    const avgRelPct = st.marginRelSamples.length > 0
      ? Math.round((st.marginRelSamples.reduce((s, v) => s + v, 0) / st.marginRelSamples.length) * 100)
      : null;
    const domDetail = avgRelPct !== null
      ? `${winRatePct}% vic. · ${avgRelPct >= 0 ? `+${avgRelPct}` : avgRelPct}% margen`
      : `${Math.round(st.wins)}V/${n}P (${winRatePct}%)`;

    // 2) Versatilidad o Eficiencia (25%)
    const gamesPlayedCnt = Object.keys(st.gamePlayCounts).length;
    const gamesWonCnt = Object.keys(st.gameWinCounts).length;
    let verRaw = 50;
    const verCode = isSingleGame ? 'EFI' : 'VER';
    const verLabel = isSingleGame ? 'Eficiencia' : 'Versatilidad';
    let verDetail = '';

    if (isSingleGame) {
      if (singleGameObj && singleGameObj.scoringType === 'points' && st.singleGameScores.length > 0) {
        const myAvg = st.singleGameScores.reduce((s, v) => s + v, 0) / st.singleGameScores.length;
        const zAvg = st.zScoreSamples.length > 0
          ? (st.zScoreSamples.reduce((s, v) => s + v, 0) / st.zScoreSamples.length)
          : 0;
        let recordProx = 0.5;
        if (singleGs && singleGs.best !== singleGs.worst) {
          const span = Math.abs(singleGs.best - singleGs.worst);
          const distFromWorst = singleGs.lowestWins
            ? (singleGs.worst - st.singleGameBest)
            : (st.singleGameBest - singleGs.worst);
          recordProx = clamp(distFromWorst / Math.max(1, span), 0, 1);
        }
        verRaw = clamp(54 + zAvg * 20 + recordProx * 18, 12, 102);
        verDetail = `Med. ${myAvg.toFixed(1)} · Máx ${st.singleGameBest}`;
      } else {
        const modeDen = Math.max(2, Array.isArray(singleGameObj?.winModes) ? singleGameObj.winModes.length : 2);
        const modeBonus = clamp(st.winModesWon.size / modeDen, 0, 1);
        verRaw = clamp(24 + (st.wins / Math.max(1, n)) * 62 + modeBonus * 16, 15, 102);
        verDetail = st.winModesWon.size > 0
          ? `${st.winModesWon.size} ${st.winModesWon.size === 1 ? 'vía' : 'vías'} de victoria`
          : `${winRatePct}% eficacia`;
      }
    } else {
      const targetDiv = Math.max(2, Math.min(5, uniqGamesRef));
      const winDiversity = clamp(gamesWonCnt / targetDiv, 0, 1);
      let entropyScore = 0;
      if (gamesPlayedCnt > 1) {
        let H = 0;
        Object.values(st.gamePlayCounts).forEach((c) => {
          const prob = c / n;
          if (prob > 0) H -= prob * Math.log(prob);
        });
        entropyScore = clamp(H / Math.log(Math.min(6, Math.max(2, uniqGamesRef))), 0, 1);
      }
      const stratWr = st.stratMediumPlays > 0 ? (st.stratMediumWins / st.stratMediumPlays) : (st.wins / Math.max(1, n));
      const heavyLift = st.heavyWins > 0 ? 0.15 : 0;
      const weightBonus = clamp(stratWr + heavyLift, 0, 1.05);
      verRaw = clamp(22 + winDiversity * 42 + entropyScore * 18 + weightBonus * 20, 14, 103);
      verDetail = `${gamesWonCnt} ${gamesWonCnt === 1 ? 'juego ganado' : 'juegos ganados'} · ${gamesPlayedCnt} jug.`;
    }
    const verScore = smoothPillar(verRaw, n);

    // 3) Solidez (20%)
    const solParts = [];
    const solWeights = [];
    const solDetailParts = [];
    if (st.multiPlays > 0) {
      const nonLastRate = st.nonLastCount / st.multiPlays;
      solParts.push(25 + nonLastRate * 75);
      solWeights.push(0.35);
      solDetailParts.push(`${Math.round(nonLastRate * 100)}% no-últ.`);
    }
    if (st.clutchPlays > 0) {
      const clutchRate = st.clutchWins / st.clutchPlays;
      solParts.push(22 + clutchRate * 78);
      solWeights.push(0.32);
      solDetailParts.push(`${Math.round(clutchRate * 100)}% clutch`);
    }
    if (st.lossScoredCount > 0) {
      const goodLossRate = st.lossAboveAvgCount / st.lossScoredCount;
      solParts.push(32 + goodLossRate * 66);
      solWeights.push(0.25);
    }
    if (st.zScoreSamples.length >= 2) {
      const zMean = st.zScoreSamples.reduce((s, v) => s + v, 0) / st.zScoreSamples.length;
      const zVar = st.zScoreSamples.reduce((s, v) => s + Math.pow(v - zMean, 2), 0) / st.zScoreSamples.length;
      const zStd = Math.sqrt(zVar);
      solParts.push(clamp(68 + zMean * 18 - zStd * 14, 18, 98));
      solWeights.push(0.30);
    }
    const collapsePenalty = Math.max(0, st.maxLossStreak - 1) * 11;
    const avgBeat = st.beatRates.reduce((s, v) => s + v, 0) / Math.max(1, st.beatRates.length);
    solParts.push(clamp(32 + avgBeat * 68 - collapsePenalty, 15, 100));
    solWeights.push(0.35);

    const wSum = solWeights.reduce((a, b) => a + b, 0) || 1;
    const solRaw = solParts.reduce((acc, v, i) => acc + v * solWeights[i], 0) / wSum;
    const solScore = smoothPillar(solRaw, n);
    const solDetail = solDetailParts.length > 0
      ? solDetailParts.slice(0, 2).join(' · ')
      : (st.maxLossStreak <= 1 ? 'Sin rachas negativas' : `Máx. ${st.maxLossStreak} derrotas seg.`);

    // 4) Momento (20%)
    const recent10 = st.timelineOutcomes.slice(-10);
    let momNum = 0;
    let momDen = 0;
    const LAMBDA = 0.85;
    for (let idx = 0; idx < recent10.length; idx++) {
      const age = recent10.length - 1 - idx;
      const w = Math.pow(LAMBDA, age);
      momNum += recent10[idx].beat * w;
      momDen += w;
    }
    const recentForm = momDen > 0 ? (momNum / momDen) : 0.5;
    const resilience = st.postLossPlays > 0 ? (st.postLossScoreSum / st.postLossPlays) : (st.wins > 0 ? 0.72 : 0.50);
    const momRaw = clamp(12 + recentForm * 74 + resilience * 18, 10, 104);
    const momScore = smoothPillar(momRaw, n);
    const last5 = recent10.slice(-5);
    const last5Wins = last5.filter((x) => x.won).length;
    const momDetail = st.postLossPlays > 0
      ? `${last5Wins}/${last5.length} últ. · ${Math.round(resilience * 100)}% rebote`
      : `${last5Wins}/${last5.length} últimas`;

    const rawIndex = 0.35 * domMeanRaw + 0.25 * verRaw + 0.20 * solRaw + 0.20 * momRaw;
    const finalIndex = Math.round(clamp((n / (n + kBayes)) * rawIndex + (kBayes / (n + kBayes)) * 50, 0, 100));

    const pillars = {
      dom: { code: 'DOM', label: 'Dominio',  weight: 0.35, weightTxt: '35%', score: domScore, grade: getMasteryGradeForScore(domScore), detail: domDetail },
      ver: { code: verCode, label: verLabel, weight: 0.25, weightTxt: '25%', score: verScore, grade: getMasteryGradeForScore(verScore), detail: verDetail },
      sol: { code: 'SOL', label: 'Solidez',  weight: 0.20, weightTxt: '20%', score: solScore, grade: getMasteryGradeForScore(solScore), detail: solDetail },
      mom: { code: 'MOM', label: 'Momento',  weight: 0.20, weightTxt: '20%', score: momScore, grade: getMasteryGradeForScore(momScore), detail: momDetail },
    };
    const minPillarScore = Math.min(domScore, verScore, solScore, momScore);

    const reqAPlays  = (isSeasonal || isSingleGame) ? 3 : 5;
    const reqApPlays = (isSeasonal || isSingleGame) ? 4 : 6;
    const reqSPlays  = (isSeasonal || isSingleGame) ? 5 : 8;
    const reqSsPlays = (isSeasonal || isSingleGame) ? 7 : 12;
    const reqApGames = isSingleGame ? 1 : Math.min(2, Math.max(1, uniqGamesRef));
    const reqSGames  = isSingleGame ? 1 : Math.min(3, Math.max(1, uniqGamesRef));

    const getLocksForGrade = (gId) => {
      const locks = [];
      if (gId === 'A') {
        locks.push({ ok: n >= reqAPlays, label: `Mín. ${reqAPlays} partidas (${n}/${reqAPlays})`, short: `${n}/${reqAPlays}p` });
      } else if (gId === 'A+') {
        locks.push({ ok: n >= reqApPlays, label: `Mín. ${reqApPlays} partidas (${n}/${reqApPlays})`, short: `${n}/${reqApPlays}p` });
        if (isSingleGame || uniqGamesRef <= 1) {
          locks.push({ ok: domScore >= 54, label: `Dominio ≥ B+ (${pillars.dom.grade.id})`, short: 'DOM ≥ B+' });
        } else {
          locks.push({ ok: gamesWonCnt >= reqApGames, label: `${reqApGames}+ juegos ganados (${gamesWonCnt}/${reqApGames})`, short: `${gamesWonCnt}/${reqApGames} juegos` });
        }
      } else if (gId === 'S') {
        locks.push({ ok: n >= reqSPlays, label: `Mín. ${reqSPlays} partidas (${n}/${reqSPlays})`, short: `${n}/${reqSPlays}p` });
        if (!isSingleGame && uniqGamesRef >= 2) {
          locks.push({ ok: gamesWonCnt >= reqSGames, label: `${reqSGames}+ juegos ganados (${gamesWonCnt}/${reqSGames})`, short: `${gamesWonCnt}/${reqSGames} juegos` });
        }
        locks.push({ ok: minPillarScore >= 42, label: `Ningún pilar < B (mín. ${getMasteryGradeForScore(minPillarScore).id})`, short: 'Pilares ≥ B' });
      } else if (gId === 'SS') {
        locks.push({ ok: n >= reqSsPlays, label: `Mín. ${reqSsPlays} partidas (${n}/${reqSsPlays})`, short: `${n}/${reqSsPlays}p` });
        locks.push({ ok: minPillarScore >= 64, label: `Ningún pilar < A (mín. ${getMasteryGradeForScore(minPillarScore).id})`, short: 'Pilares ≥ A' });
        if (!isSingleGame && st.stratMediumPlays > 0) {
          const stratRate = Math.round((st.stratMediumWins / st.stratMediumPlays) * 100);
          locks.push({ ok: stratRate >= 50, label: `Balance ≥50% Estrategia/Medio (${stratRate}%)`, short: `Est/Med ${stratRate}%` });
        }
        locks.push({ ok: momScore >= 54, label: `Momento en positivo ≥ B+ (${pillars.mom.grade.id})`, short: 'MOM ≥ B+' });
      }
      return locks;
    };

    const scoreGrade = getMasteryGradeForScore(finalIndex);
    let unlockedGrade = MASTERY_GRADES[0];
    let blockedBy = null;
    for (let i = 0; i < MASTERY_GRADES.length; i++) {
      const gMeta = MASTERY_GRADES[i];
      if (finalIndex < gMeta.min) break;
      const gLocks = getLocksForGrade(gMeta.id);
      const failed = gLocks.filter((l) => !l.ok);
      if (failed.length === 0) {
        unlockedGrade = gMeta;
      } else {
        blockedBy = { targetGrade: gMeta, failedLocks: failed, allLocks: gLocks };
        break;
      }
    }

    const nextGrade = MASTERY_GRADES[unlockedGrade.order + 1] || null;
    const nextLocks = nextGrade ? getLocksForGrade(nextGrade.id) : [];
    const ptsToNext = nextGrade ? Math.max(0, nextGrade.min - finalIndex) : 0;

    let progressPct = 100;
    if (nextGrade) {
      if (blockedBy && blockedBy.targetGrade.id === nextGrade.id) {
        progressPct = 100;
      } else {
        const span = Math.max(1, nextGrade.min - unlockedGrade.min);
        progressPct = Math.max(4, Math.min(99, Math.round(((finalIndex - unlockedGrade.min) / span) * 100)));
      }
    }

    const evolved = resolveMasteryEvolvedTitle(unlockedGrade.id, pillars, isSingleGame);

    let diagnosis = '';
    if (!nextGrade) {
      diagnosis = 'Élite máxima desbloqueada · dominio total en mesa';
    } else if (blockedBy) {
      diagnosis = `Candado ${blockedBy.targetGrade.id}: ${blockedBy.failedLocks[0].label}`;
    } else if (ptsToNext > 0) {
      const missingLock = nextLocks.find((l) => !l.ok);
      diagnosis = missingLock
        ? `A ${ptsToNext} ${ptsToNext === 1 ? 'pt' : 'pts'} de ${nextGrade.id} · falta ${missingLock.short}`
        : `A ${ptsToNext} ${ptsToNext === 1 ? 'pt' : 'pts'} de alcanzar ${nextGrade.id}`;
    } else {
      diagnosis = `En puerta de ${nextGrade.id}`;
    }

    // Palanca rápida de ascenso (bajo demanda al tocar el progreso)
    let bestLever = '';
    if (!nextGrade) {
      bestLever = 'Has alcanzado el techo SS · mantén Momento (MOM) y Estrategia arriba para conservar la corona.';
    } else if (blockedBy) {
      bestLever = `Ya tienes los puntos para ${blockedBy.targetGrade.id}: desbloquea «${blockedBy.failedLocks[0].label}» para ascender al instante.`;
    } else {
      const pList = [pillars.dom, pillars.ver, pillars.sol, pillars.mom];
      const rankedLevers = pList
        .map((p) => {
          const nextPilG = MASTERY_GRADES[p.grade.order + 1] || null;
          const headroom = Math.max(0, 100 - p.score);
          const impact = p.weight * headroom;
          const jumpToNextPil = nextPilG ? Math.max(1, nextPilG.min - p.score) : 8;
          const estGlobalGain = Math.max(1, Math.round(p.weight * jumpToNextPil * (n / (n + kBayes))));
          return { p, nextPilG, impact, estGlobalGain };
        })
        .sort((a, b) => b.impact - a.impact);
      const topL = rankedLevers[0];
      if (topL && topL.nextPilG) {
        bestLever = `Palanca más rápida: subir ${topL.p.label} (${topL.p.weightTxt}) de ${topL.p.grade.id} a ${topL.nextPilG.id} te aporta ~+${topL.estGlobalGain} ${topL.estGlobalGain === 1 ? 'pt' : 'pts'} hacia ${nextGrade.id}.`;
      } else if (topL) {
        bestLever = `Empuja ${topL.p.label} (${topL.p.weightTxt}) con victorias sólidas para cruzar la barrera de ${nextGrade.id}.`;
      }
    }

    return {
      key: st.key,
      name: st.name,
      plays: n,
      wins: Math.round(st.wins),
      winRate: winRatePct,
      provisional: n < provisionalThreshold,
      index: finalIndex,
      rawIndex: Math.round(rawIndex),
      grade: unlockedGrade,
      scoreGrade,
      evolvedTitle: evolved.title,
      dominantBranch: evolved.branch,
      isBalancedStyle: evolved.isBalanced,
      isLocked: Boolean(blockedBy),
      blockedBy,
      nextGrade,
      nextLocks,
      ptsToNext,
      progressPct,
      diagnosis,
      bestLever,
      pillars,
      pillarList: [pillars.dom, pillars.ver, pillars.sol, pillars.mom],
      gamesWonCnt,
      gamesPlayedCnt,
    };
  };

  const timeline = [];
  const prevIndexByKey = {};
  const seenGamesSoFar = new Set();

  validMatches.forEach(({ match: m, participants }, stepIdx) => {
    const g = getGameById(m.gameId);
    const scoringType = getMatchScoringType(m);
    const isPoints = scoringType === 'points';
    const isLowestWins = Boolean(g.lowestWins);
    const isSpecialWin = isFourMermaidsMatch(m);
    const wKey = getGameWeightKey(g);
    const N = participants.length;
    const gs = gameScoreStats[m.gameId] || null;
    const winTypeTxt = String(m.meta?.winType || '').trim();
    seenGamesSoFar.add(m.gameId);

    const numericScores = participants
      .filter((p) => p.score !== null)
      .map((p) => p.score)
      .sort((a, b) => (isLowestWins ? a - b : b - a));
    let isTightMatch = false;
    if (isPoints && !isSpecialWin && numericScores.length >= 2) {
      const top1 = numericScores[0];
      const top2 = numericScores[1];
      const relGap = Math.abs(top1 - top2) / Math.max(Math.abs(top1), Math.abs(top2), 10);
      if (relGap <= 0.12) isTightMatch = true;
    }

    const matchResults = {};
    participants.forEach((pi) => {
      let beaten = 0;
      let comps = 0;
      let relMarginAcc = 0;
      let relMarginCnt = 0;

      participants.forEach((pj) => {
        if (pi.key === pj.key) return;
        let sI = null;
        if (pi.winner !== pj.winner) {
          sI = pi.winner ? 1 : 0;
        } else if (isPoints && !isSpecialWin && pi.score !== null && pj.score !== null && pi.score !== pj.score) {
          sI = (isLowestWins ? pi.score < pj.score : pi.score > pj.score) ? 1 : 0;
        } else if (pi.rank !== pj.rank) {
          sI = pi.rank < pj.rank ? 1 : 0;
        } else if (!pi.winner && !pj.winner && (scoringType === 'winner_only' || isSpecialWin)) {
          return;
        } else {
          sI = 0.5;
        }
        beaten += sI;
        comps += 1;

        if (isPoints && !isSpecialWin && pi.score !== null && pj.score !== null) {
          const signedDiff = isLowestWins ? (pj.score - pi.score) : (pi.score - pj.score);
          const denom = Math.max(Math.abs(pi.score), Math.abs(pj.score), 10);
          relMarginAcc += clamp(signedDiff / denom, -0.5, 0.5);
          relMarginCnt += 1;
        }
      });

      const beatRate = comps > 0 ? (beaten / comps) : (pi.winner ? 1 : 0);
      matchResults[pi.key] = {
        beatRate,
        avgRelMargin: relMarginCnt > 0 ? (relMarginAcc / relMarginCnt) : 0,
        hasMargin: relMarginCnt > 0,
      };
    });

    const maxRankInMatch = Math.max(...participants.map((p) => p.rank));
    const winnersCount = participants.filter((p) => p.winner).length;

    participants.forEach((p) => {
      const st = ensureP(p.key, p.name);
      const res = matchResults[p.key];
      const isWin = p.winner && winnersCount === 1;
      const isTieWin = p.winner && winnersCount > 1;
      const isLoss = !p.winner;

      st.plays += 1;
      if (isWin) st.wins += 1;
      else if (isTieWin) { st.ties += 1; st.wins += 0.5; }

      st.gamePlayCounts[m.gameId] = (st.gamePlayCounts[m.gameId] || 0) + 1;
      if (p.winner) {
        st.gameWinCounts[m.gameId] = (st.gameWinCounts[m.gameId] || 0) + 1;
        if (winTypeTxt) st.winModesWon.add(winTypeTxt.toLowerCase());
      }

      if (wKey === 'heavy' || wKey === 'medium') {
        st.stratMediumPlays += 1;
        if (isWin) st.stratMediumWins += 1;
        else if (isTieWin) st.stratMediumWins += 0.5;
      }
      if (wKey === 'heavy') {
        st.heavyPlays += 1;
        if (isWin) st.heavyWins += 1;
        else if (isTieWin) st.heavyWins += 0.5;
      }

      let tableLift = 0;
      if (N >= 3 && p.winner) tableLift = Math.min(0.14, 0.05 * (N - 2));
      const adjBeat = clamp(res.beatRate + tableLift, 0, 1.06);

      let marginLift = 0;
      if (isPoints && !isSpecialWin && p.score !== null) {
        let zVal = 0;
        if (gs && gs.std > 0.5) {
          const rawZ = (p.score - gs.mean) / gs.std;
          zVal = clamp(isLowestWins ? -rawZ : rawZ, -2, 2);
          st.zScoreSamples.push(zVal);
        }
        const relM = res.hasMargin ? res.avgRelMargin : 0;
        if (res.hasMargin) st.marginRelSamples.push(relM);
        marginLift = clamp(zVal * 4.5 + relM * 16, -10, 14);

        if (isSingleGame) {
          st.singleGameScores.push(p.score);
          if (st.singleGameBest === null || (isLowestWins ? p.score < st.singleGameBest : p.score > st.singleGameBest)) {
            st.singleGameBest = p.score;
          }
        }
      }

      const domMatch = clamp(50 + (adjBeat - 0.5) * 96 + marginLift, 8, 104);
      st.domSamples.push(domMatch);
      st.beatRates.push(res.beatRate);

      if (N >= 3) {
        st.multiPlays += 1;
        const isLast = p.rank === maxRankInMatch && !p.winner;
        if (!isLast) st.nonLastCount += 1;
      }
      if (isTightMatch) {
        st.clutchPlays += 1;
        if (isWin) st.clutchWins += 1;
        else if (isTieWin) st.clutchWins += 0.5;
      }
      if (isLoss && isPoints && !isSpecialWin && p.score !== null && gs && gs.scores.length >= 2) {
        st.lossScoredCount += 1;
        const aboveAvg = isLowestWins ? (p.score <= gs.mean) : (p.score >= gs.mean);
        if (aboveAvg) st.lossAboveAvgCount += 1;
      }

      if (st.prevWasLoss) {
        st.postLossPlays += 1;
        st.postLossScoreSum += res.beatRate;
      }
      if (isLoss) {
        st.curLossStreak += 1;
        if (st.curLossStreak > st.maxLossStreak) st.maxLossStreak = st.curLossStreak;
        st.prevWasLoss = true;
      } else {
        st.curLossStreak = 0;
        st.prevWasLoss = false;
      }
      st.timelineOutcomes.push({ beat: res.beatRate, won: Boolean(p.winner) });
    });

    if (includeTimeline) {
      const stepScores = {};
      const stepGrades = {};
      const stepDeltas = {};
      const participantKeys = new Set(participants.map((p) => p.key));
      Object.values(pMap).forEach((st) => {
        const snap = evaluatePlayerSnapshot(st, scopeUniqueGames);
        stepScores[st.key] = snap.index;
        stepGrades[st.key] = snap.grade.id;
        if (participantKeys.has(st.key)) {
          const prevV = prevIndexByKey[st.key] !== undefined ? prevIndexByKey[st.key] : 50;
          stepDeltas[st.key] = snap.index - prevV;
        }
        prevIndexByKey[st.key] = snap.index;
      });
      timeline.push({
        step: stepIdx + 1,
        matchId: m.id,
        date: formatDisplayDate(m.date, m.createdAtMs),
        gameName: m.gameName || g.name,
        scores: stepScores,
        grades: stepGrades,
        deltas: stepDeltas,
      });
    }
  });

  const players = Object.values(pMap).map((st) => evaluatePlayerSnapshot(st, scopeUniqueGames));

  players.sort((a, b) =>
    (b.grade.order - a.grade.order)
    || (b.index - a.index)
    || (b.plays - a.plays)
    || a.name.localeCompare(b.name, 'es')
  );

  const byKey = {};
  players.forEach((p, idx) => {
    p.rank = idx + 1;
    byKey[p.key] = p;
  });

  return {
    players,
    byKey,
    timeline,
    matchCount: validMatches.length,
    isSingleGame,
    isSeasonal,
    isVsDuel,
    scopeUniqueGames,
  };
}

// Sellos de Maestría por juego para un jugador (tira horizontal compacta en Licencia/Radiografía)
function computePlayerPerGameMasteryBadges(playerKey, scopeMatches) {
  const cleanKey = normName(playerKey);
  if (!cleanKey || !Array.isArray(scopeMatches) || scopeMatches.length === 0) return [];
  const memoKey = `pgMastery:${dataVersion}:${cleanKey}:${getMatchesMemoKey(scopeMatches)}`;
  return memoizedCompute(memoKey, () => {
    const byGame = {};
    scopeMatches.forEach((m) => {
      if (getMatchScoringType(m) === 'coop') return;
      if (!(m.players || []).some((p) => normName(p.name) === cleanKey)) return;
      if (!byGame[m.gameId]) byGame[m.gameId] = [];
      byGame[m.gameId].push(m);
    });
    const out = [];
    Object.entries(byGame).forEach(([gid, list]) => {
      const mSys = _computeMasterySystemCore(list, { gameId: gid, isSeasonal: false, includeTimeline: false });
      const pm = mSys.byKey[cleanKey];
      if (!pm) return;
      const gObj = getGameById(gid);
      out.push({
        gameId: gid,
        game: gObj,
        code: getGameShortCode(gObj),
        plays: pm.plays,
        wins: pm.wins,
        index: pm.index,
        grade: pm.grade,
        evolvedTitle: pm.evolvedTitle,
      });
    });
    return out.sort((a, b) =>
      (b.grade.order - a.grade.order)
      || (b.index - a.index)
      || (b.plays - a.plays)
      || a.game.name.localeCompare(b.game.name, 'es')
    );
  });
}

function renderMasteryIndividualLicenseHtml(pm, { surface = 'dark', uidSeed = 'lic', subtitle = '', showHeaderBadge = true, perGameSeals = [], inModal = false } = {}) {
  if (!pm) return '';
  const g = pm.grade;
  const isDarkSurface = surface === 'dark';
  const pCol = getPlayerColor(pm.name);
  const pLit = getPlayerColorOnDark(pm.name);

  const sealsStripHtml = Array.isArray(perGameSeals) && perGameSeals.length >= 2 ? `
    <div class="mt-3 pt-2.5 border-t ${isDarkSurface ? 'border-white/10' : 'border-black/[0.07] dark:border-white/10'} space-y-1.5 relative z-10">
      <div class="flex items-center justify-between gap-2">
        <span class="font-mono-num text-[9.5px] font-bold uppercase tracking-wider ${isDarkSurface ? 'text-white/50' : 'text-inkMuted dark:text-white/50'}">Sellos por juego</span>
        <span class="font-mono-num text-[9.5px] font-semibold ${isDarkSurface ? 'text-white/40' : 'text-inkMuted/70 dark:text-white/40'}">${perGameSeals.length} juegos</span>
      </div>
      <div class="mastery-seals-strip no-scrollbar">
        ${perGameSeals.slice(0, 8).map((s) => `
          <button type="button" ${inModal ? `data-prd="filter-game" data-game-id="${esc(s.gameId)}"` : `data-action="filter-stats-game" data-val="${esc(s.gameId)}"`}
            class="mastery-game-seal btn-tap ${isDarkSurface ? 'is-dark' : ''}"
            title="${esc(`${s.game.name}: Rango ${s.grade.id} (${s.index}/100 · ${s.wins}V/${s.plays}P)`)}">
            <span class="w-4 h-4 rounded flex items-center justify-center text-white shrink-0" style="background:${s.game.color};">
              ${gameIconSvg(s.game.icon, 'w-2.5 h-2.5')}
            </span>
            <span class="font-mono-num text-[10px] font-extrabold ${isDarkSurface ? 'text-white/90' : 'text-ink dark:text-white/90'}">${esc(s.code)}</span>
            ${renderMasteryLetterPillHtml(s.grade.id, 'is-xs')}
          </button>
        `).join('')}
      </div>
    </div>
  ` : '';

  const nextSectionHtml = pm.nextGrade ? `
    <div data-mastery-lever-wrap class="mt-3 pt-2.5 border-t ${isDarkSurface ? 'border-white/10' : 'border-black/[0.07] dark:border-white/10'} space-y-2 relative z-10">
      <button type="button" data-action="toggle-mastery-lever" aria-expanded="false"
        class="btn-tap w-full text-left space-y-1.5 group">
        <div class="flex items-center justify-between gap-2 text-[10.5px]">
          <span class="font-bold ${isDarkSurface ? 'text-white/85' : 'text-ink dark:text-white/85'} truncate flex items-center gap-1">
            <span>${pm.isLocked
              ? `🔒 Candado hacia ${esc(pm.nextGrade.id)}`
              : `Camino a ${esc(pm.nextGrade.id)}`}</span>
            <span class="text-[9.5px] font-semibold ${isDarkSurface ? 'text-white/45' : 'text-inkMuted dark:text-white/45'}">· consejo</span>
            <svg data-lever-chev class="w-3 h-3 ${isDarkSurface ? 'text-white/45' : 'text-inkMuted dark:text-white/45'} transition-transform shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m6 9 6 6 6-6"/></svg>
          </span>
          <span class="font-mono-num font-extrabold shrink-0" style="color:${pm.nextGrade.color};">
            ${pm.ptsToNext > 0 ? `${pm.index}/${pm.nextGrade.min}` : `${pm.index} pts ✓`}
          </span>
        </div>
        <div class="mastery-prog-track ${isDarkSurface ? 'is-dark' : ''}">
          <div class="mastery-prog-fill ${g.id === 'SS' ? 'is-ss-bar' : ''}" style="width:${pm.progressPct}%; background:${g.rail};"></div>
        </div>
      </button>

      ${pm.bestLever ? `
        <div data-mastery-lever-panel class="hidden mastery-lever-tip ${isDarkSurface ? 'is-dark' : ''} anim-in">
          <span class="shrink-0">⚡</span>
          <span>${esc(pm.bestLever)}</span>
        </div>
      ` : ''}

      ${pm.nextLocks.length > 0 ? `
        <div class="flex flex-wrap items-center gap-1.5 pt-0.5">
          ${pm.nextLocks.map((lk) => `
            <span class="mastery-lock-pill ${lk.ok ? 'is-ok' : 'is-pending'} ${isDarkSurface ? 'is-on-dark' : ''}">
              <span>${lk.ok ? '✓' : '○'}</span>
              <span>${esc(lk.label)}</span>
            </span>
          `).join('')}
        </div>
      ` : ''}
    </div>
  ` : `
    <div class="mt-3 pt-2.5 border-t ${isDarkSurface ? 'border-white/10' : 'border-black/[0.07] dark:border-white/10'} flex items-center justify-between gap-2 text-[11px] relative z-10">
      <span class="font-extrabold ${isDarkSurface ? 'text-rose-200' : 'text-rose-700 dark:text-rose-300'}">✦ Maestría Suprema Desbloqueada</span>
      <span class="font-mono-num font-bold ${isDarkSurface ? 'text-white/65' : 'text-inkMuted dark:text-white/55'}">${pm.index}/100</span>
    </div>
  `;

  return `
    <div class="mastery-license-box ${g.cls} ${isDarkSurface ? 'is-dark-surface' : 'is-card-surface'}"
      style="--mg-col:${g.color}; --mg-aura:${g.aura}; --mg-rail:${g.rail}; --pl-col:${isDarkSurface ? pLit : pCol};">
      <div class="mastery-top-rail" style="background:${g.rail};" aria-hidden="true"></div>

      <div class="flex items-center justify-between gap-3 relative z-10">
        <div class="flex items-center gap-3 min-w-0">
          <div class="mastery-crest-stage ${g.cls}">
            ${renderMasteryCrestSvg(g.id, `${uidSeed}_${pm.key}`, 'w-16 h-16')}
          </div>
          <div class="min-w-0">
            ${showHeaderBadge ? `
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="font-mono-num text-[9.5px] font-extrabold uppercase tracking-[0.12em]" style="color:${isDarkSurface ? g.colorLight : g.colorDark};">
                  Rango ${esc(g.id)} · ${esc(pm.evolvedTitle)}
                </span>
                ${pm.provisional ? `<span class="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-bold ${isDarkSurface ? 'text-white/75' : 'text-inkMuted dark:text-white/70'}">Provisional</span>` : ''}
              </div>
            ` : ''}
            <div class="flex items-center gap-2 mt-1 min-w-0">
              ${renderPlayerAvatarHtml(pm.name, 'w-6 h-6 text-[9.5px] ring-1 ring-white/25')}
              <span class="font-display text-base font-extrabold ${isDarkSurface ? 'text-white' : 'text-ink dark:text-white'} truncate">${esc(pm.name)}</span>
              ${pm.rank ? `<span class="font-mono-num text-[10px] font-bold ${isDarkSurface ? 'text-white/55' : 'text-inkMuted dark:text-white/50'} shrink-0">#${pm.rank}</span>` : ''}
            </div>
            <div class="text-[11px] ${isDarkSurface ? 'text-white/65' : 'text-inkMuted dark:text-white/55'} mt-0.5 truncate tabular-nums">
              ${subtitle ? esc(subtitle) : `${pm.wins}V/${pm.plays}P · ${pm.winRate}% éxito`}
            </div>
          </div>
        </div>

        <div class="mastery-index-plaque ${isDarkSurface ? 'is-dark' : ''}" style="--mg-col:${g.color};">
          <div class="font-display text-2xl font-extrabold tabular-nums leading-none" style="color:${isDarkSurface ? g.colorLight : g.colorDark};">${pm.index}</div>
          <div class="font-mono-num text-[9px] font-bold uppercase tracking-wider ${isDarkSurface ? 'text-white/55' : 'text-inkMuted dark:text-white/50'} mt-1">/ 100</div>
        </div>
      </div>

      <!-- 4 Pilares de Maestría (2x2) -->
      <div class="mt-3.5 grid grid-cols-2 gap-2 relative z-10">
        ${pm.pillarList.map((pil) => `
          <div class="mastery-pillar-tile ${isDarkSurface ? 'is-dark' : ''}" style="--pil-col:${pil.grade.color};">
            <div class="flex items-center justify-between gap-1.5">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="font-mono-num text-[9.5px] font-extrabold uppercase tracking-wider ${isDarkSurface ? 'text-white/75' : 'text-ink dark:text-white/80'}">${esc(pil.code)}</span>
                <span class="text-[10px] font-semibold ${isDarkSurface ? 'text-white/45' : 'text-inkMuted dark:text-white/45'} truncate">${esc(pil.label)}</span>
              </div>
              ${renderMasteryLetterPillHtml(pil.grade.id)}
            </div>
            <div class="mt-1.5 flex items-center gap-2">
              <div class="mastery-pillar-track flex-1 ${isDarkSurface ? 'is-dark' : ''}">
                <div class="mastery-prog-fill ${pil.grade.id === 'SS' ? 'is-ss-bar' : ''}" style="width:${Math.max(6, pil.score)}%; background:${pil.grade.rail};"></div>
              </div>
              <span class="font-mono-num text-[10.5px] font-extrabold tabular-nums ${isDarkSurface ? 'text-white/90' : 'text-ink dark:text-white/90'} shrink-0">${pil.score}</span>
            </div>
            <div class="mt-1 text-[10px] ${isDarkSurface ? 'text-white/55' : 'text-inkMuted dark:text-white/55'} truncate tabular-nums">${esc(pil.detail)}</div>
          </div>
        `).join('')}
      </div>

      ${sealsStripHtml}
      ${nextSectionHtml}
    </div>
  `;
}

// =========================================================================
// CURVA INTERACTIVA SVG DE EVOLUCIÓN DE MAESTRÍA (0–100 CON CORTES DE LETRA)
// =========================================================================
let _latestMasteryChartCtx = null;

function renderMasteryEvolutionSvgHtml(masteryData, highlightedKeys = null, opts = {}) {
  const minSteps = opts && opts.allowSingleStep ? 1 : 2;
  if (!masteryData || !Array.isArray(masteryData.timeline) || masteryData.timeline.length < minSteps) return '';
  const isDark = document.documentElement.classList.contains('dark');
  const totalSteps = masteryData.timeline.length;

  const basePool = (opts && opts.onlyHighlighted && highlightedKeys && highlightedKeys.size > 0)
    ? masteryData.players.filter((p) => highlightedKeys.has(p.key))
    : [...masteryData.players];
  const chartPlayers = [...basePool].sort((a, b) => {
    const aIn = highlightedKeys && highlightedKeys.has(a.key) ? 1 : 0;
    const bIn = highlightedKeys && highlightedKeys.has(b.key) ? 1 : 0;
    return (bIn - aIn) || (b.grade.order - a.grade.order) || (b.index - a.index);
  }).slice(0, 6);
  if (chartPlayers.length === 0) return '';

  const focusKey = uiState.masteryChartFocusKey && chartPlayers.some((p) => p.key === uiState.masteryChartFocusKey)
    ? uiState.masteryChartFocusKey
    : '';
  const hasFocus = Boolean(focusKey);
  const selIdx = (uiState.masteryChartSelectedIdx >= 0 && uiState.masteryChartSelectedIdx <= totalSteps)
    ? uiState.masteryChartSelectedIdx
    : totalSteps;

  const W = 340;
  const H = 184;
  const xLeft = 26;
  const xRight = W - 26;
  const yTop = 18;
  const yBottom = 152;
  const plotH = yBottom - yTop;
  const colXs = Array.from({ length: totalSteps + 1 }, (_, i) =>
    xLeft + (i / Math.max(1, totalSteps)) * (xRight - xLeft)
  );

  const allVals = [50];
  const series = chartPlayers.map((pl) => {
    const firstStepIdx = masteryData.timeline.findIndex((step) => step.scores[pl.key] !== undefined);
    const vals = new Array(totalSteps + 1).fill(null);
    const grades = new Array(totalSteps + 1).fill(null);
    let lastVal = 50;
    let lastG = 'B';
    if (firstStepIdx >= 0) {
      vals[firstStepIdx] = 50;
      grades[firstStepIdx] = 'B';
      for (let i = firstStepIdx; i < totalSteps; i++) {
        const step = masteryData.timeline[i];
        if (step.scores[pl.key] !== undefined) {
          lastVal = step.scores[pl.key];
          lastG = step.grades[pl.key] || getMasteryGradeForScore(lastVal).id;
          allVals.push(lastVal);
        }
        vals[i + 1] = lastVal;
        grades[i + 1] = lastG;
      }
    }
    const rawColor = getPlayerColor(pl.name);
    const plotColor = isDark ? getPlayerColorOnDark(pl.name) : rawColor;
    return { pl, key: pl.key, name: pl.name, rawColor, plotColor, vals, grades };
  });

  const minVal = Math.max(0, Math.floor((Math.min(...allVals) - 8) / 5) * 5);
  const maxVal = Math.min(100, Math.ceil((Math.max(...allVals) + 8) / 5) * 5);
  const valSpan = Math.max(20, maxVal - minVal);
  const valToY = (v) => yBottom - ((v - minVal) / valSpan) * plotH;

  series.forEach((s) => {
    s.pts = [];
    s.vals.forEach((v, idx) => {
      if (v !== null) s.pts.push({ idx, x: colXs[idx], y: valToY(v), val: v });
    });
    s.pathD = buildRatingSvgSpline(s.pts);
  });

  const isStartStep = selIdx === 0;
  const stepObj = !isStartStep ? masteryData.timeline[selIdx - 1] : null;
  const hudTitle = isStartStep
    ? 'Base inicial · 50 / 100'
    : `${getCompactGameName(stepObj?.gameName || 'Partida')} · ${stepObj?.date || ''}`;

  const hudEntries = series
    .filter((s) => !hasFocus || s.key === focusKey)
    .map((s) => {
      const v = s.vals[selIdx];
      const gId = s.grades[selIdx];
      const d = !isStartStep ? stepObj?.deltas?.[s.key] : undefined;
      return { ...s, val: v, gradeId: gId, delta: d };
    })
    .filter((x) => x.val !== null)
    .sort((a, b) => b.val - a.val);

  const hudHtml = `
    <div class="pts-hero-head">
      <div class="flex items-center justify-between gap-2 text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55 tabular-nums">
        <span class="truncate">${esc(hudTitle)}</span>
        <span class="shrink-0">${isStartStep ? 'Inicio' : `#${selIdx} / ${totalSteps}`}</span>
      </div>
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-1.5">
        ${hudEntries.slice(0, 4).map((it) => {
          const dCls = it.delta > 0 ? 'is-pos' : it.delta < 0 ? 'is-neg' : 'is-flat';
          const dTxt = it.delta !== undefined ? (it.delta > 0 ? `+${it.delta}` : `${it.delta}`) : '';
          return `
            <div class="inline-flex items-center gap-1.5 min-w-0">
              <span class="pts-duel-dot" style="background:${it.plotColor};"></span>
              <span class="text-xs font-extrabold truncate" style="color:${it.plotColor};">${esc(it.name)}</span>
              ${it.gradeId ? renderMasteryLetterPillHtml(it.gradeId, 'is-xs') : ''}
              <span class="font-display text-sm font-extrabold text-ink dark:text-white tabular-nums">${it.val}</span>
              ${dTxt ? `<span class="rating-delta-chip ${dCls}">${dTxt}</span>` : ''}
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  // Líneas de corte horizontales de cada letra visible dentro del rango Y
  const cutoffs = MASTERY_GRADES.filter((mg) => mg.min > 0 && mg.min >= minVal + 1 && mg.min <= maxVal - 1);
  const cutoffLinesHtml = cutoffs.map((mg) => {
    const cy = valToY(mg.min);
    const strokeCol = isDark ? mg.color : mg.colorDark;
    return `
      <g class="pointer-events-none">
        <line x1="${xLeft}" y1="${cy.toFixed(1)}" x2="${xRight}" y2="${cy.toFixed(1)}"
          stroke="${strokeCol}" stroke-opacity="${isDark ? '0.28' : '0.24'}" stroke-width="1" stroke-dasharray="3 3" />
        <text x="${xRight + 4}" y="${(cy + 3).toFixed(1)}" text-anchor="start"
          fill="${isDark ? mg.colorLight : mg.colorDark}" font-size="8.5" font-weight="800" font-family="Space Grotesk, sans-serif">${esc(mg.id)}</text>
        <text x="${xLeft - 5}" y="${(cy + 3).toFixed(1)}" text-anchor="end"
          fill="${isDark ? 'rgba(255,255,255,0.38)' : 'rgba(109,104,95,0.65)'}" font-size="8.5" font-weight="700" font-family="IBM Plex Mono, monospace">${mg.min}</text>
      </g>
    `;
  }).join('');

  const cursorX = colXs[selIdx];
  const cursorHtml = `
    <line x1="${cursorX.toFixed(1)}" y1="${yTop - 4}" x2="${cursorX.toFixed(1)}" y2="${yBottom + 4}"
      stroke="${isDark ? 'rgba(255,255,255,0.28)' : 'rgba(20,36,30,0.22)'}" stroke-width="1" stroke-dasharray="2.5 2.5" class="pointer-events-none" />
  `;

  const leaderKey = chartPlayers[0]?.key || '';
  const uidBase = `mevo_${totalSteps}`;
  const defsHtml = series.map((s, idx) => {
    const isPrimary = (!hasFocus && s.key === leaderKey) || (hasFocus && s.key === focusKey);
    if (!isPrimary) return '';
    return `
      <linearGradient id="${uidBase}_g${idx}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${s.plotColor}" stop-opacity="${isDark ? '0.22' : '0.13'}" />
        <stop offset="100%" stop-color="${s.plotColor}" stop-opacity="0" />
      </linearGradient>
    `;
  }).join('');

  const orderedSeries = [...series].sort((a, b) => {
    const af = hasFocus && a.key === focusKey ? 2 : (a.key === leaderKey ? 1 : 0);
    const bf = hasFocus && b.key === focusKey ? 2 : (b.key === leaderKey ? 1 : 0);
    return af - bf;
  });

  const curvesHtml = orderedSeries.map((s) => {
    const sIdx = series.indexOf(s);
    const isDimByFilter = highlightedKeys && highlightedKeys.size > 0 && !highlightedKeys.has(s.key);
    const isFoc = hasFocus && s.key === focusKey;
    const isDim = (hasFocus && !isFoc) || (!hasFocus && isDimByFilter);
    const isPrimary = (!hasFocus && s.key === leaderKey) || isFoc;
    const areaD = (isPrimary && s.pts.length >= 2)
      ? `${s.pathD} L${s.pts[s.pts.length - 1].x.toFixed(2)},${yBottom.toFixed(2)} L${s.pts[0].x.toFixed(2)},${yBottom.toFixed(2)} Z`
      : '';
    const selPt = s.pts.find((p) => p.idx === selIdx);
    const lastPt = s.pts[s.pts.length - 1];

    return `
      <g style="opacity:${isDim ? 0.16 : 1}; transition: opacity 0.2s ease;">
        ${areaD ? `<path d="${areaD}" fill="url(#${uidBase}_g${sIdx})" />` : ''}
        ${s.pts.length >= 2 ? `
          <path d="${s.pathD}" fill="none" stroke="${s.plotColor}" stroke-width="${isPrimary ? 5.5 : 4}" stroke-opacity="${isDark ? 0.14 : 0.08}" stroke-linecap="round" stroke-linejoin="round" />
          <path d="${s.pathD}" fill="none" stroke="${s.plotColor}" stroke-width="${isPrimary ? 2.8 : 2.1}" stroke-linecap="round" stroke-linejoin="round" />
        ` : ''}
        ${selPt ? `
          <circle cx="${selPt.x.toFixed(2)}" cy="${selPt.y.toFixed(2)}" r="7.5" fill="${s.plotColor}" fill-opacity="${isDark ? '0.24' : '0.16'}" />
          <circle cx="${selPt.x.toFixed(2)}" cy="${selPt.y.toFixed(2)}" r="4.2" fill="var(--pts-node-bg, #FFFFFF)" stroke="${s.plotColor}" stroke-width="2.3" />
          <circle cx="${selPt.x.toFixed(2)}" cy="${selPt.y.toFixed(2)}" r="1.6" fill="${s.plotColor}" />
        ` : (lastPt ? `<circle cx="${lastPt.x.toFixed(2)}" cy="${lastPt.y.toFixed(2)}" r="3.2" fill="${s.plotColor}" />` : '')}
      </g>
    `;
  }).join('');

  const midIdx = Math.floor(totalSteps / 2);
  const xLabelsHtml = `
    <g class="pointer-events-none" font-size="9" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${isDark ? 'rgba(255,255,255,0.45)' : 'rgba(109,104,95,0.75)'}">
      <text x="${xLeft}" y="${H - 6}" text-anchor="start">Inicio</text>
      ${totalSteps >= 4 ? `<text x="${colXs[midIdx].toFixed(1)}" y="${H - 6}" text-anchor="middle">#${midIdx}</text>` : ''}
      <text x="${xRight}" y="${H - 6}" text-anchor="end">#${totalSteps}</text>
    </g>
  `;

  const pillsHtml = chartPlayers.length > 1 ? `
    <div class="pts-clean-pills">
      ${chartPlayers.map((pl) => {
        const rawC = getPlayerColor(pl.name);
        const litC = getPlayerColorOnDark(pl.name);
        const accent = isDark ? litC : rawC;
        const isFoc = hasFocus && focusKey === pl.key;
        const isDim = hasFocus && !isFoc;
        return `
          <button type="button" data-mevo-player="${esc(pl.key)}"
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
    <div class="space-y-2.5">
      ${hudHtml}
      <div class="pts-open-canvas">
        <svg class="pts-scrub-svg w-full h-auto block overflow-visible" viewBox="0 0 ${W} ${H}"
          data-mevo-scrubber="1" data-col-xs="${colXs.map((v) => v.toFixed(1)).join(',')}" data-sel-idx="${selIdx}" data-vb-w="${W}"
          role="img" aria-label="Evolución del Índice de Maestría">
          ${defsHtml ? `<defs>${defsHtml}</defs>` : ''}
          ${cutoffLinesHtml}
          ${cursorHtml}
          ${curvesHtml}
          ${xLabelsHtml}
        </svg>
      </div>
      ${pillsHtml}
    </div>
  `;
}

function mountMasteryChart(masteryData, highlightedKeys = null, opts = {}) {
  const slot = document.getElementById('mastery-evo-svg-slot');
  const minSteps = opts && opts.allowSingleStep ? 1 : 2;
  if (!slot || !masteryData || !Array.isArray(masteryData.timeline) || masteryData.timeline.length < minSteps) return;
  _latestMasteryChartCtx = { masteryData, highlightedKeys, opts };
  slot.innerHTML = renderMasteryEvolutionSvgHtml(masteryData, highlightedKeys, opts);

  if (slot.dataset.mevoBound === '1') return;
  slot.dataset.mevoBound = '1';

  slot.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mevo-player]');
    if (!btn || !_latestMasteryChartCtx) return;
    const k = btn.dataset.mevoPlayer || '';
    uiState.masteryChartFocusKey = uiState.masteryChartFocusKey === k ? '' : k;
    try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
    slot.innerHTML = renderMasteryEvolutionSvgHtml(_latestMasteryChartCtx.masteryData, _latestMasteryChartCtx.highlightedKeys, _latestMasteryChartCtx.opts);
  });

  let scrubbing = false;
  let activePointerId = null;
  let cachedRect = null;
  let cachedCols = [];
  let cachedVbW = 340;
  let lastIdx = -1;

  const findCol = (clientX) => {
    if (!cachedRect || cachedRect.width <= 0 || cachedCols.length === 0) return -1;
    const svgX = ((clientX - cachedRect.left) / cachedRect.width) * cachedVbW;
    let best = 0, bestD = Infinity;
    for (let i = 0; i < cachedCols.length; i++) {
      const d = Math.abs(svgX - cachedCols[i]);
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  };

  const applyIdx = (idx) => {
    if (idx < 0 || idx === lastIdx || !_latestMasteryChartCtx) return;
    lastIdx = idx;
    uiState.masteryChartSelectedIdx = idx;
    try { if (navigator.vibrate) navigator.vibrate(4); } catch (err) {}
    slot.innerHTML = renderMasteryEvolutionSvgHtml(_latestMasteryChartCtx.masteryData, _latestMasteryChartCtx.highlightedKeys, _latestMasteryChartCtx.opts);
  };

  const onMove = (e) => {
    if (!scrubbing || e.pointerId !== activePointerId) return;
    applyIdx(findCol(e.clientX));
  };
  const onEnd = (e) => {
    if (!scrubbing || (e.pointerId !== undefined && e.pointerId !== activePointerId)) return;
    scrubbing = false;
    activePointerId = null;
    cachedRect = null;
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onEnd);
    window.removeEventListener('pointercancel', onEnd);
  };

  slot.addEventListener('pointerdown', (e) => {
    const svg = e.target.closest ? e.target.closest('[data-mevo-scrubber]') : null;
    if (!svg) return;
    const cols = String(svg.dataset.colXs || '').split(',').map(Number).filter((v) => !isNaN(v));
    if (cols.length < 2) return;
    cachedCols = cols;
    cachedVbW = Number(svg.dataset.vbW) || 340;
    cachedRect = svg.getBoundingClientRect();
    lastIdx = Number(svg.dataset.selIdx);
    scrubbing = true;
    activePointerId = e.pointerId;
    applyIdx(findCol(e.clientX));
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onEnd, { passive: true });
    window.addEventListener('pointercancel', onEnd, { passive: true });
  });
}

function openRatingInfoModal(initialTab = 'elo') {
  let activeTab = initialTab === 'mastery' ? 'mastery' : 'elo';

  const renderInfoBody = () => {
    const tabsHtml = `
      <div class="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/[0.05] dark:bg-white/[0.06] mb-3.5">
        <button type="button" data-ri-tab="elo"
          class="btn-tap py-2 px-2.5 rounded-lg text-xs font-extrabold transition-all ${activeTab === 'elo' ? 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white shadow-xs' : 'text-inkMuted dark:text-white/60'}">
          Nota Elo (0–10)
        </button>
        <button type="button" data-ri-tab="mastery"
          class="btn-tap py-2 px-2.5 rounded-lg text-xs font-extrabold transition-all ${activeTab === 'mastery' ? 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white shadow-xs' : 'text-inkMuted dark:text-white/60'}">
          Maestría (C – SS)
        </button>
      </div>
    `;

    if (activeTab === 'mastery') {
      const bodyHtml = `
        <div class="space-y-3 text-xs text-ink dark:text-white/85 leading-relaxed">
          ${tabsHtml}
          <div class="p-3.5 rounded-2xl bg-[#0C100F] text-white border border-white/10 space-y-2.5">
            <div class="font-display text-sm font-extrabold text-white">Índice de Maestría Integral (0 – 100)</div>
            <p class="text-[11px] text-white/70 leading-relaxed">
              Complementa al Elo midiendo <strong class="text-white">cómo dominas la mesa</strong> en 4 pilares independientes. Tu título evoluciona según tu pilar fuerte, se suaviza con factor bayesiano y exige <strong class="text-amber-300">candados de ascenso</strong> hasta el rubí imperial <strong class="text-rose-300">SS</strong>.
            </p>
            <div class="grid grid-cols-7 gap-1 pt-1">
              ${MASTERY_GRADES.map((mg) => `
                <div class="flex flex-col items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.08]">
                  ${renderMasteryCrestSvg(mg.id, `info_${mg.id}`, 'w-9 h-9')}
                  <span class="font-mono-num text-[8.5px] font-bold text-white/65">${mg.min}+</span>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="space-y-2">
            <div class="p-3 rounded-2xl bg-canvas/85 dark:bg-surfaceDarkAlt border border-black/[0.06] dark:border-white/10">
              <div class="font-extrabold text-ink dark:text-white">DOM · Dominio (35 %)</div>
              <p class="text-[11px] text-inkMuted dark:text-white/60 mt-0.5">Victorias ponderadas por tamaño de mesa (ganar en mesas de 3–5 suma extra sobre el azar) más margen normalizado frente a la media del juego.</p>
            </div>
            <div class="p-3 rounded-2xl bg-canvas/85 dark:bg-surfaceDarkAlt border border-black/[0.06] dark:border-white/10">
              <div class="font-extrabold text-ink dark:text-white">VER · Versatilidad / EFI · Eficiencia (25 %)</div>
              <p class="text-[11px] text-inkMuted dark:text-white/60 mt-0.5">En global mide diversidad de juegos ganados y rendimiento en Estrategia/Medio. Al filtrar <strong>1 solo juego</strong> muta a <strong>Eficiencia</strong> (cercanía al récord o variedad de victorias).</p>
            </div>
            <div class="p-3 rounded-2xl bg-canvas/85 dark:bg-surfaceDarkAlt border border-black/[0.06] dark:border-white/10">
              <div class="font-extrabold text-ink dark:text-white">SOL · Solidez (20 %)</div>
              <p class="text-[11px] text-inkMuted dark:text-white/60 mt-0.5">Evalúa tu suelo competitivo: evitar últimos puestos en mesas 3+, victorias <em>clutch</em> (diferencia ≤ 12 %), consistencia y puntuar sobre la media incluso en derrotas.</p>
            </div>
            <div class="p-3 rounded-2xl bg-canvas/85 dark:bg-surfaceDarkAlt border border-black/[0.06] dark:border-white/10">
              <div class="font-extrabold text-ink dark:text-white">MOM · Momento (20 %)</div>
              <p class="text-[11px] text-inkMuted dark:text-white/60 mt-0.5">Forma viva sobre tus últimas 10 partidas con decaimiento exponencial (λ = 0.85) más resiliencia tras una derrota.</p>
            </div>
            <div class="p-3 rounded-2xl bg-amber-50/75 dark:bg-amber-500/10 border border-amber-400/35">
              <div class="font-extrabold text-amber-950 dark:text-amber-200">Candados de Ascenso (A · A+ · S · SS)</div>
              <p class="text-[11px] text-amber-900/80 dark:text-amber-200/75 mt-0.5">
                <strong>A</strong> exige mín. 5P · <strong>A+</strong> mín. 6P y 2+ juegos ganados · <strong>S</strong> mín. 8P, 3+ juegos ganados y ningún pilar &lt; B · <strong>SS</strong> mín. 12P, ningún pilar &lt; A, balance ≥ 50 % en Estrategia/Medio y Momento positivo. En Temporadas o 1 juego los mínimos se adaptan proporcionalmente.
              </p>
            </div>
          </div>
        </div>
      `;

      openModal({
        title: 'Cómo funciona el Ranking',
        subtitle: 'Índice de Maestría (C – SS) · 4 pilares y candados',
        bodyHtml,
        actions: [{ label: 'Entendido', className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-pine dark:bg-emeraldBrand text-white' }],
      });
    } else {
      const bodyHtml = `
        <div class="space-y-3 text-xs text-ink dark:text-white/85 leading-relaxed">
          ${tabsHtml}
          <div class="p-3.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 space-y-1.5">
            <div class="font-display text-sm font-extrabold text-ink dark:text-white">Escala unificada: 0.0 a 10.0</div>
            <p class="text-inkMuted dark:text-white/65">
              Todos arrancan en <strong class="text-ink dark:text-white">5.0 (500 pts)</strong>. Cada <strong>100 puntos</strong> equivalen exactamente a <strong>1.0</strong> de nota, con límites estrictos en <strong>0.0</strong> y <strong>10.0</strong>.
            </p>
          </div>

          <div class="space-y-2">
            <div class="p-3 rounded-2xl bg-canvas/85 dark:bg-surfaceDarkAlt border border-black/[0.06] dark:border-white/10">
              <div class="font-extrabold text-ink dark:text-white">1. Nivel del rival (Elo)</div>
              <p class="text-[11px] text-inkMuted dark:text-white/60 mt-0.5">Ganar a quien va por encima da un salto mayor; perder contra el líder resta menos. Es suma cero y sin ayudas artificiales.</p>
            </div>
            <div class="p-3 rounded-2xl bg-canvas/85 dark:bg-surfaceDarkAlt border border-black/[0.06] dark:border-white/10">
              <div class="font-extrabold text-ink dark:text-white">2. Peso del juego (editable en Ludoteca)</div>
              <p class="text-[11px] text-inkMuted dark:text-white/60 mt-0.5"><strong>Ligero (×0.75)</strong> · <strong>Medio (×1.0)</strong> · <strong>Estrategia (×1.35)</strong>. Ganar un euro pesado premia más que un filler rápido.</p>
            </div>
            <div class="p-3 rounded-2xl bg-canvas/85 dark:bg-surfaceDarkAlt border border-black/[0.06] dark:border-white/10">
              <div class="font-extrabold text-ink dark:text-white">3. Margen de puntuación (×0.75 a ×1.25)</div>
              <p class="text-[11px] text-inkMuted dark:text-white/60 mt-0.5">Perder por 1 punto amortigua la caída; ganar holgado premia más (también al anotar coronas u objetivos numéricos). En 4 Sirenas o juegos sin puntos, el margen es neutro (×1.0).</p>
            </div>
            <div class="p-3 rounded-2xl bg-canvas/85 dark:bg-surfaceDarkAlt border border-black/[0.06] dark:border-white/10">
              <div class="font-extrabold text-ink dark:text-white">4. Mesas de 3+ jugadores y exclusiones</div>
              <p class="text-[11px] text-inkMuted dark:text-white/60 mt-0.5">Se evalúa contra cada rival de la mesa (quedar 2.º de 5 suma puntos). Solitario y cooperativos no alteran el ranking, la llama de racha es puramente visual, y hace falta un mínimo de 3 partidas para entrar en la clasificación principal.</p>
            </div>
            <div class="p-3 rounded-2xl bg-amber-50/75 dark:bg-amber-500/10 border border-amber-400/35">
              <div class="font-extrabold text-amber-950 dark:text-amber-200">5. Temporadas trimestrales y Soft Reset (50 %)</div>
              <p class="text-[11px] text-amber-900/80 dark:text-amber-200/75 mt-0.5">El ranking <strong>Histórico</strong> nunca se reinicia. En las temporadas trimestrales (T1–T4), al abrir un nuevo trimestre cada jugador conserva el <strong>50 % de su distancia respecto a 5.0</strong> (ej. cerrar en <strong>6.2</strong> arranca en <strong>5.6</strong>; cerrar en <strong>4.4</strong> arranca en <strong>4.7</strong>), coronando un campeón cada trimestre en el <strong>Palmarés</strong>.</p>
            </div>
          </div>
        </div>
      `;

      openModal({
        title: 'Cómo funciona el Ranking',
        subtitle: 'Sistema justo por partida · recalculado en vivo',
        bodyHtml,
        actions: [{ label: 'Entendido', className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-pine dark:bg-emeraldBrand text-white' }],
      });
    }

    const mb = document.getElementById('modal-body');
    if (mb) {
      mb.onclick = (e) => {
        const b = e.target.closest('[data-ri-tab]');
        if (!b) return;
        const next = b.dataset.riTab === 'mastery' ? 'mastery' : 'elo';
        if (next === activeTab) return;
        activeTab = next;
        renderInfoBody();
      };
    }
  };

  renderInfoBody();
}

function openPlayerRatingDetailModal(playerKey, filterGameId = 'all', filterSeasonId = 'all') {
  const basePool = uiState.activeTab === 'stats' ? getStatsBaseMatches() : matchHistory;
  const sourceMatches = filterGameId && filterGameId !== 'all'
    ? basePool.filter((m) => m.gameId === filterGameId)
    : basePool;
  const seasonsEng = computeSeasonsEngine(sourceMatches);
  const activeSeasonObj = filterSeasonId && filterSeasonId !== 'all' ? (seasonsEng.byId[filterSeasonId] || null) : null;
  const ratingData = activeSeasonObj
    ? activeSeasonObj.rating
    : computeRatingSystem(sourceMatches, { includeTimeline: false, includeByMatch: false, maxHistory: 15 });
  const st = ratingData.byKey[normName(playerKey)];
  if (!st) return;

  const gameScopeObj = filterGameId && filterGameId !== 'all' ? getGameById(filterGameId) : null;
  const playerSeasonRec = seasonsEng.palmares.byPlayerKey[st.key] || null;
  const masteryPool = activeSeasonObj
    ? sourceMatches.filter((m) => getSeasonIdFromISO(m.date, m.createdAtMs) === activeSeasonObj.id)
    : sourceMatches;
  const masteryDataForModal = computeMasterySystem(masteryPool, {
    gameId: filterGameId || 'all',
    isSeasonal: Boolean(activeSeasonObj),
  });
  const playerMastery = masteryDataForModal.byKey[st.key] || null;
  const playerGameSeals = (!gameScopeObj && playerMastery)
    ? computePlayerPerGameMasteryBadges(st.key, masteryPool)
    : [];
  const masteryLicenseModalHtml = playerMastery
    ? renderMasteryIndividualLicenseHtml(playerMastery, {
        surface: 'modal',
        uidSeed: `rad_${st.key}`,
        subtitle: activeSeasonObj
          ? `Licencia ${activeSeasonObj.label}${gameScopeObj ? ` · ${getCompactGameName(gameScopeObj)}` : ''}`
          : (gameScopeObj ? `Maestría en ${getCompactGameName(gameScopeObj)}` : 'Licencia de Maestría · 4 pilares'),
        perGameSeals: playerGameSeals,
        inModal: true,
      })
    : '';
  const tierInfo = getRatingTierInfo(st.points);
  const pctBar = Math.max(2, Math.min(100, Math.round(st.points / 10)));
  const peakPctBar = Math.max(2, Math.min(100, Math.round(st.peakPoints / 10)));
  const allRecent = [...st.history].reverse(); // máximo 15 en memoria
  let visibleCount = 5;

  // 1) Rendimiento por peso (solo en vista global)
  const weightList = !gameScopeObj
    ? [st.byWeight.light, st.byWeight.medium, st.byWeight.heavy]
    : [];
  const hasWeightData = weightList.some((w) => w && w.plays > 0);
  const weightSectionHtml = hasWeightData ? `
    <div class="space-y-1.5">
      <div class="flex items-center justify-between px-0.5">
        <span class="text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Rendimiento por peso</span>
        <span class="text-[10px] font-semibold text-inkMuted dark:text-white/45">Balance neto</span>
      </div>
      <div class="grid grid-cols-3 gap-2">
        ${weightList.map((w) => {
          const stateCls = w.plays === 0 ? '' : (w.netDelta > 0 ? 'is-pos' : w.netDelta < 0 ? 'is-neg' : '');
          const deltaTxt = w.plays === 0 ? '—' : (w.netDelta > 0 ? `+${w.netDelta}` : `${w.netDelta}`);
          const deltaCol = w.plays === 0
            ? 'text-inkMuted/50 dark:text-white/30'
            : (w.netDelta > 0 ? 'text-emeraldBrand dark:text-emerald-400' : w.netDelta < 0 ? 'text-coralBrand' : 'text-ink dark:text-white');
          const wr = w.plays > 0 ? Math.round((w.wins / w.plays) * 100) : 0;
          return `
            <div class="weight-stat-card ${stateCls}">
              <div class="text-[9.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55 truncate">${esc(w.label)}</div>
              <div class="font-display text-base font-extrabold tabular-nums leading-tight mt-1 ${deltaCol}">${deltaTxt}</div>
              <div class="text-[9.5px] font-semibold text-inkMuted dark:text-white/50 tabular-nums mt-0.5 truncate">
                ${w.plays > 0 ? `${w.wins}V/${w.plays}P · ${wr}%` : w.hint}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  ` : '';

  // 2) Balance por juego: dónde sumas y dónde pierdes (solo global con 2+ juegos)
  const gamesArr = !gameScopeObj ? Object.values(st.byGame || {}) : [];
  let gameImpactHtml = '';
  if (gamesArr.length >= 2) {
    const posGames = gamesArr.filter((x) => x.netDelta > 0).sort((a, b) => b.netDelta - a.netDelta);
    const negGames = gamesArr.filter((x) => x.netDelta < 0).sort((a, b) => a.netDelta - b.netDelta);
    let highlighted = [];
    if (posGames.length > 0 && negGames.length > 0) {
      highlighted = [...posGames.slice(0, 2), ...negGames.slice(0, 2)];
    } else {
      highlighted = [...gamesArr].sort((a, b) => Math.abs(b.netDelta) - Math.abs(a.netDelta)).slice(0, 3);
    }
    const maxAbs = Math.max(1, ...highlighted.map((x) => Math.abs(x.netDelta)));

    gameImpactHtml = `
      <div class="space-y-1.5">
        <div class="flex items-center justify-between px-0.5">
          <span class="text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Dónde sumas y pierdes</span>
          <span class="text-[10px] font-semibold text-inkMuted dark:text-white/45 tabular-nums">${gamesArr.length} juegos</span>
        </div>
        <div class="rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 px-3.5 py-2 space-y-2.5">
          ${highlighted.map((gs) => {
            const gObj = getGameById(gs.gameId);
            const pct = Math.max(8, Math.round((Math.abs(gs.netDelta) / maxAbs) * 100));
            const isPos = gs.netDelta > 0;
            const isNeg = gs.netDelta < 0;
            const dCls = isPos ? 'is-pos' : isNeg ? 'is-neg' : 'is-flat';
            const dTxt = isPos ? `+${gs.netDelta}` : `${gs.netDelta}`;
            const barBg = isPos ? '#227554' : isNeg ? '#D04E36' : '#64748B';
            return `
              <div class="space-y-1">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="w-6 h-6 rounded-lg flex items-center justify-center shrink-0" style="background:${gObj.color}18; color:${gObj.color};">
                      ${gameIconSvg(gObj.icon, 'w-3.5 h-3.5')}
                    </span>
                    <span class="text-xs font-extrabold text-ink dark:text-white truncate">${esc(getCompactGameNameById(gs.gameId, gs.gameName))}</span>
                    <span class="text-[10px] font-semibold text-inkMuted dark:text-white/50 tabular-nums shrink-0">${gs.wins}V/${gs.plays}P</span>
                  </div>
                  <span class="rating-delta-chip ${dCls}">${dTxt} pts</span>
                </div>
                <div class="elo-mini-track">
                  <div class="h-full rounded-full" style="width:${pct}%; background:${barBg};"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  // 3) Rivalidades en Rating (exacto desde duelos por pareja) + Extremos
  const oppArr = Object.values(st.byOpponent || {}).filter((o) => o.plays > 0);
  let rivalryHtml = '';
  if (oppArr.length > 0) {
    const bestOpp = [...oppArr].filter((o) => o.netDelta > 0).sort((a, b) => (b.netDelta - a.netDelta) || (b.plays - a.plays))[0] || null;
    const worstOpp = [...oppArr].filter((o) => o.netDelta < 0).sort((a, b) => (a.netDelta - b.netDelta) || (b.plays - a.plays))[0] || null;

    let cards = [];
    if (bestOpp && worstOpp) {
      cards = [
        { role: 'Rival rentable', opp: bestOpp, tone: 'is-pos' },
        { role: 'Bestia negra', opp: worstOpp, tone: 'is-neg' },
      ];
    } else {
      const topOpps = [...oppArr].sort((a, b) => (Math.abs(b.netDelta) - Math.abs(a.netDelta)) || (b.plays - a.plays)).slice(0, 2);
      cards = topOpps.map((o) => ({
        role: oppArr.length === 1 ? 'Duelo principal' : 'Rival frecuente',
        opp: o,
        tone: o.netDelta > 0 ? 'is-pos' : o.netDelta < 0 ? 'is-neg' : '',
      }));
    }

    rivalryHtml = `
      <div class="space-y-1.5">
        <div class="px-0.5 text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Rivalidades en Rating</div>
        <div class="grid ${cards.length > 1 ? 'grid-cols-2' : 'grid-cols-1'} gap-2">
          ${cards.map(({ role, opp, tone }) => {
            const dCls = opp.netDelta > 0 ? 'is-pos' : opp.netDelta < 0 ? 'is-neg' : 'is-flat';
            const dTxt = opp.netDelta > 0 ? `+${opp.netDelta}` : `${opp.netDelta}`;
            return `
              <div class="rivalry-mini-card ${tone}">
                <div class="flex items-center justify-between gap-1 mb-1.5">
                  <span class="text-[9.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55 truncate">${esc(role)}</span>
                  <span class="rating-delta-chip ${dCls}">${dTxt}</span>
                </div>
                <div class="flex items-center gap-2 min-w-0">
                  ${renderPlayerAvatarHtml(opp.name, 'w-7 h-7 text-[10px]')}
                  <div class="min-w-0">
                    <div class="text-xs font-extrabold text-ink dark:text-white truncate">${esc(opp.name)}</div>
                    <div class="text-[10px] font-semibold text-inkMuted dark:text-white/55 tabular-nums">${opp.wins}V–${opp.losses}D${opp.draws > 0 ? `–${opp.draws}E` : ''}</div>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  // 4) Hitos extremos: mayor subida / mayor caída en una partida
  const extremesHtml = (st.bestGain || st.worstDrop) && st.ratedPlays >= 2 ? `
    <div class="grid ${st.bestGain && st.worstDrop ? 'grid-cols-2' : 'grid-cols-1'} gap-2">
      ${st.bestGain ? `
        <div class="rivalry-mini-card is-pos flex items-center justify-between gap-2">
          <div class="min-w-0">
            <div class="text-[9.5px] font-extrabold uppercase tracking-wider text-emeraldBrand dark:text-emerald-400">Mayor subida</div>
            <div class="text-[11px] font-bold text-ink dark:text-white truncate mt-0.5">${esc(getCompactGameNameById(st.bestGain.gameId, st.bestGain.gameName))}</div>
          </div>
          <span class="rating-delta-chip is-pos shrink-0">+${st.bestGain.delta}</span>
        </div>
      ` : ''}
      ${st.worstDrop ? `
        <div class="rivalry-mini-card is-neg flex items-center justify-between gap-2">
          <div class="min-w-0">
            <div class="text-[9.5px] font-extrabold uppercase tracking-wider text-coralBrand">Mayor caída</div>
            <div class="text-[11px] font-bold text-ink dark:text-white truncate mt-0.5">${esc(getCompactGameNameById(st.worstDrop.gameId, st.worstDrop.gameName))}</div>
          </div>
          <span class="rating-delta-chip is-neg shrink-0">${st.worstDrop.delta}</span>
        </div>
      ` : ''}
    </div>
  ` : '';

  const renderModalContent = () => {
    const slice = allRecent.slice(0, visibleCount);
    const moreInBuffer = Math.max(0, allRecent.length - slice.length);
    const hasOlderInHistory = st.ratedPlays > slice.length;

    const bodyHtml = `
      <div class="space-y-4">
        <!-- Cabecera de ficha: Instrumento de Precisión (v8.6) -->
        <div class="rad-hero rounded-[18px] p-4 text-white" style="--rad-col:${getPlayerColor(st.name)}; --rad-lit:${getPlayerColorOnDark(st.name)};">
          <div class="rad-top-rail" aria-hidden="true"></div>
          <div class="flex items-center justify-between gap-3 relative z-10">
            <div class="flex items-center gap-3 min-w-0">
              <span class="relative inline-flex shrink-0">
                ${renderPlayerAvatarHtml(st.name, 'w-11 h-11 text-sm ring-2 ring-white/25')}
                ${st.rank === 1 ? `<span class="vs-leader-crown is-left" title="#1 Líder">${gameIconSvg('crown', 'w-2.5 h-2.5')}</span>` : ''}
              </span>
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="font-display text-base font-extrabold truncate">${esc(st.name)}</span>
                  <span class="font-mono-num px-1.5 py-0.5 rounded-md bg-white/10 border border-white/15 text-[10px] font-bold">${st.rank ? `#${st.rank}` : `${st.ratedPlays}/3P`}</span>
                  <span class="tier-pill is-on-dark" style="color:${tierInfo.color};">${esc(tierInfo.label)}</span>
                  ${st.isFormerLeader ? `<span class="px-1.5 py-0.5 rounded-md bg-amber-400/20 border border-amber-300/35 text-[9.5px] font-extrabold text-amber-200">Exlíder</span>` : ''}
                  ${st.provisional ? `<span class="px-1.5 py-0.5 rounded-md bg-white/10 text-[9.5px] font-bold text-white/70">Prov.</span>` : ''}
                </div>
                <div class="flex items-center gap-2 mt-1 text-[11px] text-white/70 tabular-nums">
                  <span class="font-mono-num">${st.wins}V/${st.ratedPlays}P · ${st.winRate}%</span>
                  ${renderStreakPillHtml(st.currentStreak, { onDark: true })}
                </div>
              </div>
            </div>
            <div class="rad-score-plaque shrink-0">
              <div class="font-display text-[22px] font-extrabold text-amber-300 tabular-nums leading-none">${st.note}</div>
              <div class="font-mono-num text-[9.5px] font-semibold text-amber-100/70 mt-1 leading-none">${st.points} pts</div>
            </div>
          </div>

          <!-- Regla de precisión 0.0 – 10.0 con marcas de escala y etiqueta de pico -->
          <div class="mt-4 pt-3 border-t border-white/[0.08] relative z-10">
            <div class="flex items-center justify-between gap-2 mb-2 text-[9.5px]">
              <span class="font-mono-num font-semibold uppercase tracking-wider text-white/45">Escala 0–10</span>
              ${st.peakPoints > st.points + 3
                ? `<span class="rad-peak-chip font-mono-num"><span class="star-glyph">★</span> Máx ${st.peakNote}</span>`
                : `<span class="font-mono-num font-semibold text-emerald-300/90">En su máximo (${st.peakNote})</span>`}
            </div>
            <div class="rad-scale-track">
              <span class="rad-tick" style="left:25%;" aria-hidden="true"></span>
              <span class="rad-tick is-mid" style="left:50%;" aria-hidden="true"></span>
              <span class="rad-tick" style="left:75%;" aria-hidden="true"></span>
              ${st.peakPoints > st.points + 3 ? `<span class="rating-peak-trail" style="left:${pctBar}%; width:${Math.max(1, peakPctBar - pctBar)}%;"></span>` : ''}
              <div class="rad-scale-fill" style="width:${pctBar}%;">
                <span class="rad-scale-tip" aria-hidden="true"></span>
              </div>
              ${st.peakPoints > st.points + 3 ? `<span class="rating-peak-dot" style="left:${peakPctBar}%;" title="Pico histórico: ${st.peakNote}"></span>` : ''}
            </div>
            <div class="rad-scale-labels font-mono-num">
              <span>0.0</span>
              <span>2.5</span>
              <span class="text-white/75 font-bold">5.0</span>
              <span>7.5</span>
              <span>10.0</span>
            </div>
          </div>
        </div>

        ${activeSeasonObj ? `
          <div class="p-3 rounded-2xl bg-amber-50/80 dark:bg-amber-500/10 border border-amber-400/35 flex items-center justify-between gap-2.5 text-xs">
            <div class="min-w-0">
              <div class="text-[10px] font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                ${esc(activeSeasonObj.label)} · ${activeSeasonObj.isClosed ? 'Finalizada' : 'En curso'}
              </div>
              <div class="text-[11px] font-semibold text-ink dark:text-white/85 mt-0.5 tabular-nums">
                Inicio: <strong>${st.startNote}</strong>${st.hadSoftReset && st.prevSeasonEndPoints !== null ? ` <span class="text-inkMuted dark:text-white/55">(reset 50% de ${formatRatingNote(st.prevSeasonEndPoints)})</span>` : ''}
              </div>
            </div>
            <span class="rating-delta-chip is-lg ${st.seasonDelta > 0 ? 'is-pos' : st.seasonDelta < 0 ? 'is-neg' : 'is-flat'} shrink-0">
              ${st.seasonDelta > 0 ? `+${st.seasonDelta}` : `${st.seasonDelta}`} pts
            </span>
          </div>
        ` : (playerSeasonRec && playerSeasonRec.finishes.length > 0 ? `
          <div class="space-y-1.5">
            <div class="flex items-center justify-between px-0.5">
              <span class="text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Trayectoria por temporadas</span>
              ${playerSeasonRec.titles > 0 ? `<span class="palmares-trophy-pill">🏆 ${playerSeasonRec.titles} ${playerSeasonRec.titles === 1 ? 'título' : 'títulos'}</span>` : ''}
            </div>
            <div class="scroll-strip no-scrollbar">
              ${playerSeasonRec.finishes.map((fn) => `
                <button type="button" data-prd="open-season" data-season-id="${esc(fn.seasonId)}"
                  class="btn-tap shrink-0 px-2.5 py-1.5 rounded-xl border text-[11px] font-bold inline-flex items-center gap-1.5 tabular-nums ${
                    fn.isChampion
                      ? 'bg-amber-500/15 border-amber-400/45 text-amber-900 dark:text-amber-200'
                      : 'bg-white dark:bg-surfaceDarkAlt border-black/[0.08] dark:border-white/10 text-ink dark:text-white/85'
                  }">
                  <span>${fn.isChampion ? '🏆' : (fn.isCurrent ? '●' : '·')} ${esc(fn.shortLabel)}</span>
                  <span class="font-extrabold ${fn.isChampion ? 'text-amber-700 dark:text-amber-300' : 'text-emeraldBrand dark:text-emerald-400'}">${fn.note}</span>
                  ${fn.rank ? `<span class="text-[10px] opacity-70">#${fn.rank}</span>` : ''}
                </button>
              `).join('')}
            </div>
          </div>
        ` : '')}

        <!-- Licencia de Maestría (C–SS) -->
        ${masteryLicenseModalHtml}

        <!-- 3 hitos del jugador -->
        <div class="grid grid-cols-3 gap-2">
          <div class="p-2.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 text-center">
            <div class="text-[9.5px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/50">Pico máx.</div>
            <div class="font-display text-base font-extrabold text-goldBrand dark:text-amber-300 tabular-nums mt-0.5">${st.peakNote}</div>
          </div>
          <div class="p-2.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 text-center">
            <div class="text-[9.5px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/50">Mejor racha</div>
            <div class="font-display text-base font-extrabold text-ink dark:text-white tabular-nums mt-0.5">${st.bestStreak} seg.</div>
          </div>
          <div class="p-2.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 text-center">
            <div class="text-[9.5px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/50">Últ. cambio</div>
            <div class="font-display text-base font-extrabold tabular-nums mt-0.5 ${st.lastDelta > 0 ? 'text-emeraldBrand dark:text-emerald-400' : st.lastDelta < 0 ? 'text-coralBrand' : 'text-inkMuted'}">${formatRatingDelta(st.lastDelta, st.lastHitCap)}</div>
          </div>
        </div>

        <!-- Analítica compacta del Rating -->
        ${weightSectionHtml}
        ${gameImpactHtml}
        ${rivalryHtml}
        ${extremesHtml}

        <!-- Actividad reciente (5 por defecto, tope 15 en memoria) -->
        <div class="space-y-2">
          <div class="flex items-center justify-between px-0.5">
            <span class="text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Actividad reciente</span>
            <span class="text-[10.5px] font-semibold text-inkMuted dark:text-white/50 tabular-nums">
              ${slice.length < st.ratedPlays ? `Últimas ${slice.length} de ${st.ratedPlays}` : `${st.ratedPlays} ${st.ratedPlays === 1 ? 'partida' : 'partidas'}`}
            </span>
          </div>
          <div class="rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 px-3.5 py-1.5 hairline-list">
            ${slice.map((h) => {
              const gObj = getGameById(h.gameId);
              const deltaCls = h.delta > 0 ? 'is-pos' : h.delta < 0 ? 'is-neg' : 'is-flat';
              const rankBadgeHtml = renderRankChangeBadgeHtml(h.rankBefore, h.rankAfter);
              const tags = [h.weightLabel];
              if (h.marginTag && !String(h.oppSummary || '').startsWith(h.marginTag)) tags.push(h.marginTag);
              return `
                <div class="hairline-row flex items-center justify-between gap-2.5">
                  <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style="background:${gObj.color}18; color:${gObj.color};">
                      ${gameIconSvg(gObj.icon, 'w-4 h-4')}
                    </span>
                    <div class="min-w-0">
                      <div class="flex items-center gap-1.5 min-w-0">
                        <span class="text-xs font-extrabold text-ink dark:text-white truncate">${esc(getCompactGameNameById(h.gameId, h.gameName))}</span>
                        ${h.playerScore !== null ? `<span class="text-[10.5px] font-bold text-inkMuted dark:text-white/60 tabular-nums shrink-0">${h.playerScore} pts</span>` : ''}
                      </div>
                      <div class="text-[10.5px] text-inkMuted dark:text-white/55 truncate mt-0.5">
                        ${esc(formatDisplayDate(h.date, h.createdAtMs))} · ${esc(tags.join(' · '))} · ${esc(h.oppSummary)}
                      </div>
                    </div>
                  </div>
                  <div class="flex flex-col items-end shrink-0">
                    <span class="rating-delta-chip ${deltaCls}">${esc(formatRatingDelta(h.delta, h.hitCap))}</span>
                    <div class="text-[10px] font-bold text-inkMuted dark:text-white/50 tabular-nums mt-0.5 whitespace-nowrap">${formatRatingNote(h.before)} → <strong class="text-ink dark:text-white">${formatRatingNote(h.after)}</strong></div>
                    ${rankBadgeHtml}
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          ${(moreInBuffer > 0 || hasOlderInHistory) ? `
            <div class="flex items-center gap-2 pt-0.5">
              ${moreInBuffer > 0 ? `
                <button type="button" data-prd="show-more"
                  class="btn-tap flex-1 py-2 px-3 rounded-xl bg-white dark:bg-surfaceDarkAlt border border-[#E2DACE] dark:border-white/12 text-xs font-bold text-ink dark:text-white tabular-nums">
                  Ver ${Math.min(5, moreInBuffer)} más (${moreInBuffer} ${moreInBuffer === 1 ? 'reciente' : 'recientes'})
                </button>
              ` : ''}
              ${hasOlderInHistory ? `
                <button type="button" data-prd="open-history"
                  class="btn-tap ${moreInBuffer > 0 ? 'shrink-0' : 'flex-1'} py-2 px-3 rounded-xl bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 text-xs font-extrabold">
                  ${moreInBuffer > 0 ? 'Historial →' : `Ver las ${st.ratedPlays} en Historial →`}
                </button>
              ` : ''}
            </div>
          ` : ''}
        </div>
      </div>
    `;

    const subParts = [];
    if (activeSeasonObj) subParts.push(`${activeSeasonObj.label} (${activeSeasonObj.rangeLabel})`);
    if (gameScopeObj) subParts.push(gameScopeObj.name);
    openModal({
      title: `Radiografía · ${st.name}`,
      subtitle: subParts.length > 0 ? subParts.join(' · ') : 'Análisis histórico de nivel y actividad reciente (0.0 – 10.0)',
      bodyHtml,
      actions: [{ label: 'Cerrar' }],
    });

    const bodyEl = document.getElementById('modal-body');
    bodyEl.onclick = (e) => {
      const btn = e.target.closest('[data-prd]');
      if (!btn) return;
      const act = btn.dataset.prd;
      if (act === 'show-more') {
        visibleCount = Math.min(allRecent.length, visibleCount + 5);
        renderModalContent();
      } else if (act === 'open-season') {
        const targetSid = btn.dataset.seasonId || 'all';
        openPlayerRatingDetailModal(st.key, filterGameId, targetSid);
      } else if (act === 'filter-game') {
        const targetGid = btn.dataset.gameId || 'all';
        closeModal();
        uiState.statsFilterGame = targetGid;
        uiState.masteryChartSelectedIdx = -1;
        uiState.ratingChartSelectedIdx = -1;
        if (uiState.activeTab !== 'stats') switchTab('stats', { resetScroll: true });
        else ensureStatsAndRun('renderStatsTab');
      } else if (act === 'open-history') {
        closeModal();
        uiState.historyProfileKey = st.key;
        uiState.historyFilterGame = filterGameId || 'all';
        uiState.historySearch = '';
        uiState.historyLimit = 30;
        uiState.expandedHistoryLedgerId = null;
        switchTab('history', { resetScroll: true });
      }
    };
  };

  renderModalContent();
}

function openSeasonsPalmaresModal(filterGameId = 'all') {
  const basePool = uiState.activeTab === 'stats' ? getStatsBaseMatches() : matchHistory;
  const sourceMatches = filterGameId && filterGameId !== 'all'
    ? basePool.filter((m) => m.gameId === filterGameId)
    : basePool;
  const gameScopeObj = filterGameId && filterGameId !== 'all' ? getGameById(filterGameId) : null;
  const eng = computeSeasonsEngine(sourceMatches);
  const curSeason = eng.byId[eng.currentSeasonId] || null;
  const { leaderboard, closedSeasons } = eng.palmares;

  const currentLeader = curSeason?.champion || null;
  const nextSeasonObj = curSeason ? curSeason.nextSeason : getNextSeasonInfo(eng.currentSeasonId);

  const heroHtml = `
    <div class="trophy-hall-hero cover-sheen rounded-[22px] p-4 text-white">
      <div class="flex items-start justify-between gap-2.5 relative z-10">
        <div class="min-w-0 flex-1">
          <div class="palmares-badge-row">
            <span class="palmares-eyebrow-pill">Palmarés trimestral</span>
            ${gameScopeObj ? `
              <span class="palmares-game-pill">
                <span class="w-1.5 h-1.5 rounded-full shrink-0" style="background:${gameScopeObj.color};"></span>
                <span class="truncate">${esc(getCompactGameName(gameScopeObj))}</span>
              </span>
            ` : ''}
          </div>
          <div class="font-display text-base font-extrabold leading-snug mt-2">
            ${closedSeasons.length > 0
              ? `${closedSeasons.length} ${closedSeasons.length === 1 ? 'temporada completada' : 'temporadas completadas'}`
              : `Primera temporada en curso (${esc(curSeason?.label || getCurrentSeasonInfo().label)})`}
          </div>
          <div class="text-[11px] text-white/70 mt-0.5 tabular-nums">
            ${curSeason
              ? `${esc(curSeason.label)} (${esc(curSeason.rangeLabel)}) · Quedan ${curSeason.daysRemaining} ${curSeason.daysRemaining === 1 ? 'día' : 'días'}`
              : 'Soft Reset del 50 % hacia 5.0 cada trimestre'}
          </div>
        </div>
        ${currentLeader ? `
          <div class="hero-stat-plaque is-gold">
            <div class="text-[8.5px] font-extrabold uppercase tracking-wider text-amber-200/90">Líder ${esc(curSeason.shortLabel)}</div>
            <div class="font-display text-sm font-extrabold text-white truncate max-w-[92px] mt-0.5">${esc(currentLeader.name)}</div>
            <div class="text-[11px] font-extrabold text-amber-300 tabular-nums leading-none mt-0.5">${currentLeader.note}</div>
          </div>
        ` : ''}
      </div>
    </div>
  `;

  const hofTableHtml = leaderboard.length > 0 ? `
    <div class="space-y-2">
      <div class="flex items-center justify-between px-0.5">
        <span class="text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Cuadro de Honor</span>
        <span class="text-[10px] font-semibold text-inkMuted dark:text-white/50">🥇 Títulos · 🥈 · 🥉</span>
      </div>
      <div class="rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 p-2.5 space-y-1.5">
        ${leaderboard.map((row, idx) => `
          <button type="button" data-pal="open-player" data-key="${esc(row.key)}"
            class="btn-tap w-full p-2.5 rounded-xl flex items-center justify-between gap-2.5 text-left ${
              idx === 0 && row.titles > 0
                ? 'bg-gradient-to-r from-amber-50/90 to-white dark:from-amber-500/15 dark:to-surfaceDarkAlt border border-amber-400/35'
                : 'bg-canvas/70 dark:bg-surfaceDark border border-black/[0.05] dark:border-white/[0.08]'
            }">
            <div class="flex items-center gap-2.5 min-w-0">
              <span class="w-6 h-6 rounded-lg flex items-center justify-center font-display text-[11px] font-extrabold shrink-0 ${
                idx === 0 ? 'bg-amber-400 text-[#142620]' : 'bg-black/[0.06] dark:bg-white/10 text-inkMuted dark:text-white/70'
              }">#${idx + 1}</span>
              ${renderPlayerAvatarHtml(row.name, 'w-8 h-8 text-[10.5px]')}
              <div class="min-w-0">
                <div class="text-xs sm:text-sm font-extrabold text-ink dark:text-white truncate">${esc(row.name)}</div>
                <div class="text-[10px] text-inkMuted dark:text-white/55 truncate tabular-nums">
                  ${row.titleSeasons.length > 0
                    ? `Campeón: ${esc(row.titleSeasons.join(', '))}`
                    : `${row.seasonsPlayed} ${row.seasonsPlayed === 1 ? 'temp.' : 'temps.'} · Máx ${row.bestSeasonNote} (${esc(row.bestSeasonLabel)})`}
                </div>
              </div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0 tabular-nums">
              <span class="px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-extrabold">🏆 ${row.titles}</span>
              <span class="text-[10.5px] font-bold text-inkMuted dark:text-white/60">${row.runnerUps}🥈 ${row.thirds}🥉</span>
            </div>
          </button>
        `).join('')}
      </div>
    </div>
  ` : '';

  const archiveHtml = closedSeasons.length > 0 ? `
    <div class="space-y-2">
      <div class="flex items-center justify-between px-0.5">
        <span class="text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Historial de Temporadas</span>
        <span class="text-[10px] font-semibold text-inkMuted dark:text-white/50">Toca para abrir clasificación</span>
      </div>
      <div class="space-y-2">
        ${closedSeasons.map((s) => `
          <button type="button" data-pal="jump-season" data-season-id="${esc(s.id)}"
            class="btn-tap w-full text-left p-3.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 hover:border-amber-500/45 space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0">
                <div class="flex items-center gap-1.5">
                  <span class="font-display text-sm font-extrabold text-ink dark:text-white">${esc(s.label)}</span>
                  <span class="text-[10.5px] font-semibold text-inkMuted dark:text-white/55">${esc(s.rangeLabel)}</span>
                </div>
                <div class="text-[10.5px] text-inkMuted dark:text-white/55 tabular-nums mt-0.5">
                  ${s.ratedMatchCount} ${s.ratedMatchCount === 1 ? 'partida valorada' : 'partidas valoradas'} · ${s.uniqueGamesCount} ${s.uniqueGamesCount === 1 ? 'juego' : 'juegos'}
                </div>
              </div>
              <span class="text-xs font-extrabold text-emeraldBrand dark:text-emerald-400 shrink-0">Ver →</span>
            </div>

            ${s.podium.length > 0 ? `
              <div class="flex flex-wrap gap-1.5">
                ${s.podium.map((pl, pIdx) => `
                  <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs border tabular-nums ${
                    pIdx === 0
                      ? 'bg-gradient-to-r from-amber-50 to-amber-50/40 dark:from-amber-500/15 dark:to-amber-500/5 border-amber-400/45 font-extrabold text-ink dark:text-white'
                      : 'bg-canvas/75 dark:bg-surfaceDark border-black/[0.06] dark:border-white/[0.08] font-semibold text-ink dark:text-white/85'
                  }">
                    <span>${pIdx === 0 ? '🏆' : pIdx === 1 ? '🥈' : '🥉'}</span>
                    ${renderPlayerAvatarHtml(pl.name, 'w-4 h-4 text-[8px]')}
                    <span>${esc(pl.name)}</span>
                    <strong class="${pIdx === 0 ? 'text-goldBrand dark:text-amber-300' : 'text-inkMuted dark:text-white/70'}">${pl.note}</strong>
                  </span>
                `).join('')}
              </div>
            ` : ''}

            ${s.topClimber ? `
              <div class="text-[10.5px] text-inkMuted dark:text-white/60 flex items-center justify-between pt-1 border-t border-black/[0.05] dark:border-white/[0.06] tabular-nums">
                <span>Mayor progresión: <strong class="text-emeraldBrand dark:text-emerald-400">${esc(s.topClimber.name)} (+${s.topClimber.seasonDelta} pts)</strong></span>
                <span>Reset → ${esc(s.nextSeason.shortLabel)}</span>
              </div>
            ` : ''}
          </button>
        `).join('')}
      </div>
    </div>
  ` : `
    <div class="p-4 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-dashed border-[#DFD8CB] dark:border-white/15 text-center space-y-1.5">
      <div class="text-xs font-extrabold text-ink dark:text-white">Aún no ha cerrado ningún trimestre anterior</div>
      <p class="text-[11px] text-inkMuted dark:text-white/60 leading-relaxed">
        Al finalizar <strong>${esc(curSeason?.label || getCurrentSeasonInfo().label)}</strong> el <strong>${esc(formatDisplayDate(curSeason?.endIso || getCurrentSeasonInfo().endIso))}</strong>, el #1 quedará coronado aquí automáticamente y arrancará <strong>${esc(nextSeasonObj.label)}</strong> con Soft Reset al 50 %.
      </p>
    </div>
  `;

  const previewHtml = curSeason && curSeason.nextSeasonPreview.length > 0 ? `
    <div class="space-y-2">
      <div class="flex items-center justify-between px-0.5">
        <span class="text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Proyección Soft Reset → ${esc(nextSeasonObj.label)}</span>
        <span class="text-[10px] font-semibold text-inkMuted dark:text-white/50">50 % hacia 5.0</span>
      </div>
      <div class="rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 p-3 space-y-2">
        <p class="text-[11px] text-inkMuted dark:text-white/60 leading-relaxed">
          Si <strong>${esc(curSeason.label)}</strong> cerrase hoy, así arrancaría cada jugador el próximo trimestre:
        </p>
        <div class="space-y-1.5">
          ${curSeason.nextSeasonPreview.slice(0, 8).map((item) => `
            <div class="reset-preview-row">
              <div class="flex items-center gap-2 min-w-0">
                ${renderPlayerAvatarHtml(item.name, 'w-6 h-6 text-[9px]')}
                <span class="text-xs font-bold text-ink dark:text-white truncate">${esc(item.name)}</span>
              </div>
              <div class="flex items-center gap-1.5 shrink-0 tabular-nums text-xs">
                <span class="font-bold text-inkMuted dark:text-white/60">${item.currentNote}</span>
                <span class="text-[10px] text-inkMuted/60">→</span>
                <span class="font-extrabold text-emeraldBrand dark:text-emerald-300">${item.nextStartNote}</span>
                <span class="text-[10px] font-bold text-inkMuted/70 dark:text-white/45">(${item.deltaOnReset > 0 ? `+${item.deltaOnReset}` : item.deltaOnReset})</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  ` : '';

  const bodyHtml = `
    <div class="space-y-4">
      ${heroHtml}
      ${hofTableHtml}
      ${archiveHtml}
      ${previewHtml}
    </div>
  `;

  openModal({
    title: 'Palmarés de Temporadas',
    subtitle: 'Campeones trimestrales y evolución con Soft Reset (50 %)',
    bodyHtml,
    actions: [
      ...(curSeason ? [{
        label: `Ir a ${curSeason.label}`,
        className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
        onClick: () => {
          uiState.rankingSeasonId = curSeason.id;
          ensureStatsAndRun('renderStatsTab');
        },
      }] : []),
      { label: 'Cerrar' },
    ],
  });

  const bodyEl = document.getElementById('modal-body');
  bodyEl.onclick = (e) => {
    const btn = e.target.closest('[data-pal]');
    if (!btn) return;
    const act = btn.dataset.pal;
    if (act === 'jump-season') {
      uiState.rankingSeasonId = btn.dataset.seasonId || 'all';
      closeModal();
      ensureStatsAndRun('renderStatsTab');
    } else if (act === 'open-player') {
      pushCurrentModalToStack(() => openSeasonsPalmaresModal(filterGameId));
      openPlayerRatingDetailModal(btn.dataset.key || '', filterGameId, 'all');
    }
  };
}

let _latestRatingChartCtx = null;

function buildRatingSvgSpline(pts) {
  if (!Array.isArray(pts) || pts.length === 0) return '';
  const f = (n) => Number(n).toFixed(2);
  if (pts.length === 1) return `M${f(pts[0].x)},${f(pts[0].y)}`;
  if (pts.length === 2) {
    const dx = (pts[1].x - pts[0].x) / 2;
    return `M${f(pts[0].x)},${f(pts[0].y)} C${f(pts[0].x + dx)},${f(pts[0].y)} ${f(pts[1].x - dx)},${f(pts[1].y)} ${f(pts[1].x)},${f(pts[1].y)}`;
  }
  const n = pts.length;
  const d = [];
  const m = new Array(n).fill(0);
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
    if (Math.abs(d[i]) < 1e-6) { m[i] = 0; m[i + 1] = 0; }
    else {
      const a = m[i] / d[i];
      const b = m[i + 1] / d[i];
      const h = Math.hypot(a, b);
      if (h > 3) { m[i] = (3 / h) * a * d[i]; m[i + 1] = (3 / h) * b * d[i]; }
    }
  }
  let path = `M${f(pts[0].x)},${f(pts[0].y)}`;
  for (let i = 0; i < n - 1; i++) {
    const dx = (pts[i + 1].x - pts[i].x) / 3;
    path += ` C${f(pts[i].x + dx)},${f(pts[i].y + m[i] * dx)} ${f(pts[i + 1].x - dx)},${f(pts[i + 1].y - m[i + 1] * dx)} ${f(pts[i + 1].x)},${f(pts[i + 1].y)}`;
  }
  return path;
}

function renderRatingEvolutionSvgHtml(ratingData, highlightedKeys = null, opts = {}) {
  const minSteps = opts && opts.allowSingleStep ? 1 : 2;
  if (!ratingData || !Array.isArray(ratingData.timeline) || ratingData.timeline.length < minSteps) return '';
  const isDark = document.documentElement.classList.contains('dark');
  const totalSteps = ratingData.timeline.length;

  const basePool = (opts && opts.onlyHighlighted && highlightedKeys && highlightedKeys.size > 0)
    ? ratingData.players.filter((p) => highlightedKeys.has(p.key))
    : (ratingData.hasCalibrated
        ? ratingData.players.filter((p) => !p.isCalibrating || (highlightedKeys && highlightedKeys.has(p.key)))
        : [...ratingData.players]);
  const chartPlayers = [...basePool].sort((a, b) => {
    const aIn = highlightedKeys && highlightedKeys.has(a.key) ? 1 : 0;
    const bIn = highlightedKeys && highlightedKeys.has(b.key) ? 1 : 0;
    const rA = a.rank ?? (900 - a.points / 100);
    const rB = b.rank ?? (900 - b.points / 100);
    return (bIn - aIn) || (rA - rB);
  }).slice(0, 6);
  if (chartPlayers.length === 0) return '';

  const focusKey = uiState.ratingChartFocusKey && chartPlayers.some((p) => p.key === uiState.ratingChartFocusKey)
    ? uiState.ratingChartFocusKey
    : '';
  const hasFocus = Boolean(focusKey);
  const selIdx = (uiState.ratingChartSelectedIdx >= 0 && uiState.ratingChartSelectedIdx <= totalSteps)
    ? uiState.ratingChartSelectedIdx
    : totalSteps;

  const W = 340;
  const H = 178;
  const xLeft = 28;
  const xRight = W - 12;
  const yTop = 18;
  const yBottom = 148;
  const plotH = yBottom - yTop;
  const colXs = Array.from({ length: totalSteps + 1 }, (_, i) =>
    xLeft + (i / Math.max(1, totalSteps)) * (xRight - xLeft)
  );

  const allVals = [5.0];
  const series = chartPlayers.map((pl) => {
    const firstStepIdx = ratingData.timeline.findIndex((step) => step.ratings[pl.key] !== undefined);
    const vals = new Array(totalSteps + 1).fill(null);
    const seedNote = Number(((pl.startPoints ?? 500) / 100).toFixed(2));
    let lastVal = seedNote;
    if (firstStepIdx >= 0) {
      vals[firstStepIdx] = seedNote;
      allVals.push(seedNote);
      for (let i = firstStepIdx; i < totalSteps; i++) {
        const step = ratingData.timeline[i];
        if (step.ratings[pl.key] !== undefined) {
          lastVal = step.ratings[pl.key];
          allVals.push(lastVal);
        }
        vals[i + 1] = lastVal;
      }
    }
    const rawColor = getPlayerColor(pl.name);
    const plotColor = isDark ? getPlayerColorOnDark(pl.name) : rawColor;
    return { pl, key: pl.key, name: pl.name, rawColor, plotColor, vals, firstStepIdx };
  });

  const minVal = Math.max(0, Math.floor((Math.min(...allVals) - 0.3) * 2) / 2);
  const maxVal = Math.min(10, Math.ceil((Math.max(...allVals) + 0.3) * 2) / 2);
  const valSpan = Math.max(0.5, maxVal - minVal);
  const valToY = (v) => yBottom - ((v - minVal) / valSpan) * plotH;

  // Construye puntos y splines
  series.forEach((s) => {
    s.pts = [];
    s.vals.forEach((v, idx) => {
      if (v !== null) s.pts.push({ idx, x: colXs[idx], y: valToY(v), val: v });
    });
    s.pathD = buildRatingSvgSpline(s.pts);
  });

  // HUD superior de la partida seleccionada
  const isStartStep = selIdx === 0;
  const stepObj = !isStartStep ? ratingData.timeline[selIdx - 1] : null;
  const hudTitle = isStartStep
    ? (ratingData.isSeasonal && ratingData.seasonMeta?.hasPriorSeason
        ? `Inicio ${ratingData.seasonMeta.label} · Soft Reset 50%`
        : 'Inicio · Base 5.0 (500 pts)')
    : `${getCompactGameName(stepObj?.gameName || 'Partida')} · ${stepObj?.date || ''}`;

  const hudEntries = series
    .filter((s) => !hasFocus || s.key === focusKey)
    .map((s) => {
      const v = s.vals[selIdx];
      const d = !isStartStep ? stepObj?.deltas?.[s.key] : undefined;
      return { ...s, val: v, delta: d };
    })
    .filter((x) => x.val !== null)
    .sort((a, b) => b.val - a.val);

  const hudHtml = `
    <div class="pts-hero-head">
      <div class="flex items-center justify-between gap-2 text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55 tabular-nums">
        <span class="truncate">${esc(hudTitle)}</span>
        <span class="shrink-0">${isStartStep ? 'Inicio' : `#${selIdx} / ${totalSteps}`}</span>
      </div>
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-1.5">
        ${hudEntries.slice(0, 4).map((it) => {
          const dCls = it.delta > 0 ? 'is-pos' : it.delta < 0 ? 'is-neg' : 'is-flat';
          const dTxt = it.delta !== undefined ? (it.delta > 0 ? `+${it.delta}` : `${it.delta}`) : '';
          return `
            <div class="inline-flex items-center gap-1.5 min-w-0">
              <span class="pts-duel-dot" style="background:${it.plotColor};"></span>
              <span class="text-xs font-extrabold truncate" style="color:${it.plotColor};">${esc(it.name)}</span>
              <span class="font-display text-sm font-extrabold text-ink dark:text-white tabular-nums">${Number(it.val).toFixed(1)}</span>
              ${dTxt ? `<span class="rating-delta-chip ${dCls}">${dTxt}</span>` : ''}
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  // Eje Y limpio (3-4 marcas) + línea punteada en 5.0
  const yTicks = [minVal, Number(((minVal + maxVal) / 2).toFixed(1)), maxVal];
  const yGridHtml = yTicks.map((tv) => {
    const ty = valToY(tv);
    return `
      <g class="pointer-events-none">
        <line x1="${xLeft}" y1="${ty.toFixed(1)}" x2="${xRight}" y2="${ty.toFixed(1)}" stroke="${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(20,36,30,0.06)'}" stroke-width="1" />
        <text x="${xLeft - 5}" y="${(ty + 3).toFixed(1)}" text-anchor="end" fill="${isDark ? 'rgba(255,255,255,0.45)' : 'rgba(109,104,95,0.75)'}" font-size="9" font-weight="700" font-family="IBM Plex Mono, monospace">${tv.toFixed(1)}</text>
      </g>
    `;
  }).join('');

  const yFive = valToY(5.0);
  const baseLineHtml = (5.0 >= minVal && 5.0 <= maxVal) ? `
    <g class="pointer-events-none">
      <line x1="${xLeft}" y1="${yFive.toFixed(1)}" x2="${xRight}" y2="${yFive.toFixed(1)}"
        stroke="${isDark ? 'rgba(251,191,36,0.42)' : 'rgba(180,83,9,0.34)'}" stroke-width="1.2" stroke-dasharray="3.5 3.5" />
      <text x="${xRight - 2}" y="${Math.max(12, yFive - 4).toFixed(1)}" text-anchor="end"
        fill="${isDark ? '#FCD34D' : '#92400E'}" font-size="8.5" font-weight="800" font-family="Manrope, sans-serif">BASE 5.0</text>
    </g>
  ` : '';

  const cursorX = colXs[selIdx];
  const cursorHtml = `
    <line x1="${cursorX.toFixed(1)}" y1="${yTop - 4}" x2="${cursorX.toFixed(1)}" y2="${yBottom + 4}"
      stroke="${isDark ? 'rgba(255,255,255,0.28)' : 'rgba(20,36,30,0.22)'}" stroke-width="1" stroke-dasharray="2.5 2.5" class="pointer-events-none" />
  `;

  const leaderKey = chartPlayers[0]?.key || '';
  const uidBase = `revo_${totalSteps}`;
  const defsHtml = series.map((s, idx) => {
    const isPrimary = (!hasFocus && s.key === leaderKey) || (hasFocus && s.key === focusKey);
    if (!isPrimary) return '';
    return `
      <linearGradient id="${uidBase}_g${idx}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${s.plotColor}" stop-opacity="${isDark ? '0.24' : '0.14'}" />
        <stop offset="100%" stop-color="${s.plotColor}" stop-opacity="0" />
      </linearGradient>
    `;
  }).join('');

  const orderedSeries = [...series].sort((a, b) => {
    const af = hasFocus && a.key === focusKey ? 2 : (a.key === leaderKey ? 1 : 0);
    const bf = hasFocus && b.key === focusKey ? 2 : (b.key === leaderKey ? 1 : 0);
    return af - bf;
  });

  const curvesHtml = orderedSeries.map((s) => {
    const sIdx = series.indexOf(s);
    const isDimByFilter = highlightedKeys && highlightedKeys.size > 0 && !highlightedKeys.has(s.key);
    const isFoc = hasFocus && s.key === focusKey;
    const isDim = (hasFocus && !isFoc) || (!hasFocus && isDimByFilter);
    const isPrimary = (!hasFocus && s.key === leaderKey) || isFoc;
    const areaD = (isPrimary && s.pts.length >= 2)
      ? `${s.pathD} L${s.pts[s.pts.length - 1].x.toFixed(2)},${yBottom.toFixed(2)} L${s.pts[0].x.toFixed(2)},${yBottom.toFixed(2)} Z`
      : '';
    const selPt = s.pts.find((p) => p.idx === selIdx);
    const lastPt = s.pts[s.pts.length - 1];

    return `
      <g style="opacity:${isDim ? 0.16 : 1}; transition: opacity 0.2s ease;">
        ${areaD ? `<path d="${areaD}" fill="url(#${uidBase}_g${sIdx})" />` : ''}
        ${s.pts.length >= 2 ? `
          <path d="${s.pathD}" fill="none" stroke="${s.plotColor}" stroke-width="${isPrimary ? 5.5 : 4}" stroke-opacity="${isDark ? 0.14 : 0.08}" stroke-linecap="round" stroke-linejoin="round" />
          <path d="${s.pathD}" fill="none" stroke="${s.plotColor}" stroke-width="${isPrimary ? 2.8 : 2.1}" stroke-linecap="round" stroke-linejoin="round" />
        ` : ''}
        ${selPt ? `
          <circle cx="${selPt.x.toFixed(2)}" cy="${selPt.y.toFixed(2)}" r="7.5" fill="${s.plotColor}" fill-opacity="${isDark ? '0.24' : '0.16'}" />
          <circle cx="${selPt.x.toFixed(2)}" cy="${selPt.y.toFixed(2)}" r="4.2" fill="var(--pts-node-bg, #FFFFFF)" stroke="${s.plotColor}" stroke-width="2.3" />
          <circle cx="${selPt.x.toFixed(2)}" cy="${selPt.y.toFixed(2)}" r="1.6" fill="${s.plotColor}" />
        ` : (lastPt ? `<circle cx="${lastPt.x.toFixed(2)}" cy="${lastPt.y.toFixed(2)}" r="3.2" fill="${s.plotColor}" />` : '')}
      </g>
    `;
  }).join('');

  // Eje X inferior minimalista (Inicio · mitad · Actual)
  const midIdx = Math.floor(totalSteps / 2);
  const xLabelsHtml = `
    <g class="pointer-events-none" font-size="9" font-weight="700" font-family="IBM Plex Mono, monospace" fill="${isDark ? 'rgba(255,255,255,0.45)' : 'rgba(109,104,95,0.75)'}">
      <text x="${xLeft}" y="${H - 6}" text-anchor="start">Inicio</text>
      ${totalSteps >= 4 ? `<text x="${colXs[midIdx].toFixed(1)}" y="${H - 6}" text-anchor="middle">#${midIdx}</text>` : ''}
      <text x="${xRight}" y="${H - 6}" text-anchor="end">#${totalSteps}</text>
    </g>
  `;

  const pillsHtml = chartPlayers.length > 1 ? `
    <div class="pts-clean-pills">
      ${chartPlayers.map((pl) => {
        const rawC = getPlayerColor(pl.name);
        const litC = getPlayerColorOnDark(pl.name);
        const accent = isDark ? litC : rawC;
        const isFoc = hasFocus && focusKey === pl.key;
        const isDim = hasFocus && !isFoc;
        return `
          <button type="button" data-revo-player="${esc(pl.key)}"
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
    <div class="space-y-2.5">
      ${hudHtml}
      <div class="pts-open-canvas">
        <svg class="pts-scrub-svg w-full h-auto block overflow-visible" viewBox="0 0 ${W} ${H}"
          data-revo-scrubber="1" data-col-xs="${colXs.map((v) => v.toFixed(1)).join(',')}" data-sel-idx="${selIdx}" data-vb-w="${W}"
          role="img" aria-label="Evolución del Rating">
          ${defsHtml ? `<defs>${defsHtml}</defs>` : ''}
          ${yGridHtml}
          ${baseLineHtml}
          ${cursorHtml}
          ${curvesHtml}
          ${xLabelsHtml}
        </svg>
      </div>
      ${pillsHtml}
    </div>
  `;
}

function mountRankingChart(ratingData, highlightedKeys = null, opts = {}) {
  const slot = document.getElementById('rating-evo-svg-slot');
  const minSteps = opts && opts.allowSingleStep ? 1 : 2;
  if (!slot || !ratingData || !Array.isArray(ratingData.timeline) || ratingData.timeline.length < minSteps) return;
  _latestRatingChartCtx = { ratingData, highlightedKeys, opts };
  slot.innerHTML = renderRatingEvolutionSvgHtml(ratingData, highlightedKeys, opts);

  if (slot.dataset.revoBound === '1') return;
  slot.dataset.revoBound = '1';

  slot.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-revo-player]');
    if (!btn || !_latestRatingChartCtx) return;
    const k = btn.dataset.revoPlayer || '';
    uiState.ratingChartFocusKey = uiState.ratingChartFocusKey === k ? '' : k;
    try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
    slot.innerHTML = renderRatingEvolutionSvgHtml(_latestRatingChartCtx.ratingData, _latestRatingChartCtx.highlightedKeys, _latestRatingChartCtx.opts);
  });

  let scrubbing = false;
  let activePointerId = null;
  let cachedRect = null;
  let cachedCols = [];
  let cachedVbW = 340;
  let lastIdx = -1;

  const findCol = (clientX) => {
    if (!cachedRect || cachedRect.width <= 0 || cachedCols.length === 0) return -1;
    const svgX = ((clientX - cachedRect.left) / cachedRect.width) * cachedVbW;
    let best = 0, bestD = Infinity;
    for (let i = 0; i < cachedCols.length; i++) {
      const d = Math.abs(svgX - cachedCols[i]);
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  };

  const applyIdx = (idx) => {
    if (idx < 0 || idx === lastIdx || !_latestRatingChartCtx) return;
    lastIdx = idx;
    uiState.ratingChartSelectedIdx = idx;
    try { if (navigator.vibrate) navigator.vibrate(4); } catch (err) {}
    slot.innerHTML = renderRatingEvolutionSvgHtml(_latestRatingChartCtx.ratingData, _latestRatingChartCtx.highlightedKeys, _latestRatingChartCtx.opts);
  };

  const onMove = (e) => {
    if (!scrubbing || e.pointerId !== activePointerId) return;
    applyIdx(findCol(e.clientX));
  };
  const onEnd = (e) => {
    if (!scrubbing || (e.pointerId !== undefined && e.pointerId !== activePointerId)) return;
    scrubbing = false;
    activePointerId = null;
    cachedRect = null;
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onEnd);
    window.removeEventListener('pointercancel', onEnd);
  };

  slot.addEventListener('pointerdown', (e) => {
    const svg = e.target.closest ? e.target.closest('[data-revo-scrubber]') : null;
    if (!svg) return;
    const cols = String(svg.dataset.colXs || '').split(',').map(Number).filter((v) => !isNaN(v));
    if (cols.length < 2) return;
    cachedCols = cols;
    cachedVbW = Number(svg.dataset.vbW) || 340;
    cachedRect = svg.getBoundingClientRect();
    lastIdx = Number(svg.dataset.selIdx);
    scrubbing = true;
    activePointerId = e.pointerId;
    applyIdx(findCol(e.clientX));
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onEnd, { passive: true });
    window.addEventListener('pointercancel', onEnd, { passive: true });
  });
}

// =========================================================================
// 11B. ANALÍTICA AVANZADA (ÍNDICE H, HEATMAP ANUAL, POLVO) Y TARJETAS PNG
// =========================================================================

// =========================================================================
// SISTEMA DE RANGO DE MESA / NIVEL DE JUGÓN (8 RANGOS CLAROS — v5.3)
// =========================================================================
const GAMER_RANK_TIERS = [
  { level: 1, minPlays: 0,   title: 'Novato de Mesa',      tagline: 'Primeras tiradas y estreno de caja',     accent: '#64748B', accent2: '#475569', pillBg: 'rgba(100,116,139,0.14)', pillText: '#475569', icon: 'dice' },
  { level: 2, minPlays: 5,   title: 'Aprendiz de Tablero', tagline: 'Ya dominas las reglas básicas',          accent: '#0D9488', accent2: '#0F766E', pillBg: 'rgba(13,148,136,0.14)',  pillText: '#0F766E', icon: 'meeple' },
  { level: 3, minPlays: 12,  title: 'Explorador',          tagline: 'Abriendo cajas con ritmo constante',     accent: '#227554', accent2: '#14533A', pillBg: 'rgba(34,117,84,0.14)',   pillText: '#1B6346', icon: 'compass' },
  { level: 4, minPlays: 25,  title: 'Jugón Habitual',      tagline: 'La mesa ya es plan fijo de la semana',   accent: '#2563EB', accent2: '#1D4ED8', pillBg: 'rgba(37,99,235,0.14)',   pillText: '#1D4ED8', icon: 'cards' },
  { level: 5, minPlays: 45,  title: 'Estratega de Mesa',   tagline: 'Lees jugadas con varios turnos vista',   accent: '#7C3AED', accent2: '#5B21B6', pillBg: 'rgba(124,58,237,0.14)',  pillText: '#6D28D9', icon: 'hex' },
  { level: 6, minPlays: 75,  title: 'Veterano del Dado',   tagline: 'Curtido en duelos, combos y remontadas', accent: '#D97706', accent2: '#B45309', pillBg: 'rgba(217,119,6,0.16)',   pillText: '#B45309', icon: 'sword' },
  { level: 7, minPlays: 120, title: 'Maestro de Ludoteca', tagline: 'Referente absoluto en cualquier caja',   accent: '#E11D48', accent2: '#9F1239', pillBg: 'rgba(225,29,72,0.15)',   pillText: '#BE123C', icon: 'gem' },
  { level: 8, minPlays: 180, title: 'Leyenda de Mesa',     tagline: 'Salón de la fama de tu ludoteca',        accent: '#F59E0B', accent2: '#B45309', pillBg: 'rgba(245,158,11,0.20)',  pillText: '#92400E', icon: 'crown' },
];

function computeGamerRank(matches) {
  return memoizedCompute(`gamerRank:${dataVersion}:${games.length}:${getMatchesMemoKey(matches)}`, () => _computeGamerRankCore(matches));
}

function _computeGamerRankCore(matches) {
  const list = Array.isArray(matches) ? matches : [];
  const totalPlays = list.length;
  const totalMins = list.reduce((s, m) => s + (Number(m.duration) || 0), 0);
  const totalHours = Number((totalMins / 60).toFixed(1));

  const countsByGame = {};
  list.forEach((m) => {
    countsByGame[m.gameId] = (countsByGame[m.gameId] || 0) + 1;
  });
  const uniquePlayed = Object.keys(countsByGame).length;
  const totalCollection = Math.max(uniquePlayed, games.length || 0);
  const collectionPct = totalCollection > 0 ? Math.min(100, Math.round((uniquePlayed / totalCollection) * 100)) : 0;
  const masteredGames = Object.values(countsByGame).filter((c) => c >= 3).length;

  let currentIdx = 0;
  for (let i = 0; i < GAMER_RANK_TIERS.length; i++) {
    if (totalPlays >= GAMER_RANK_TIERS[i].minPlays) currentIdx = i;
    else break;
  }

  const current = GAMER_RANK_TIERS[currentIdx];
  const next = GAMER_RANK_TIERS[currentIdx + 1] || null;
  const isMaxRank = !next;
  const remainingPlays = next ? Math.max(0, next.minPlays - totalPlays) : 0;
  const span = next ? Math.max(1, next.minPlays - current.minPlays) : 1;
  const progressInTier = next ? Math.max(0, totalPlays - current.minPlays) : 1;
  const progressPct = isMaxRank ? 100 : Math.min(100, Math.max(4, Math.round((progressInTier / span) * 100)));

  return {
    level: current.level,
    title: current.title,
    tagline: current.tagline,
    tier: current,
    nextTier: next,
    isMaxRank,
    totalPlays,
    totalHours,
    uniquePlayed,
    totalCollection,
    collectionPct,
    masteredGames,
    remainingPlays,
    progressPct,
    tiers: GAMER_RANK_TIERS,
  };
}

function openGamerRanksModal(matches = matchHistory, scopeLabel = 'Toda la ludoteca') {
  const rank = computeGamerRank(matches);
  const t = rank.tier;

  const bodyHtml = `
    <div class="space-y-4">
      <div class="ranking-arena-hero cover-sheen rounded-[22px] p-4 text-white border border-white/10">
        <div class="flex items-center justify-between gap-3 relative z-10">
          <div class="flex items-center gap-3 min-w-0">
            <span class="gamer-rank-emblem is-lg" style="background: linear-gradient(135deg, ${t.accent}, ${t.accent2});">
              ${gameIconSvg(t.icon, 'w-6 h-6 text-white')}
            </span>
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="px-2 py-0.5 rounded-md bg-white/15 border border-white/20 text-[10px] font-extrabold uppercase tracking-wider text-amber-200">Nv. ${rank.level}</span>
                <span class="text-[10.5px] font-semibold text-white/65 truncate">${esc(scopeLabel)}</span>
              </div>
              <div class="font-display text-lg font-extrabold leading-tight truncate mt-0.5">${esc(rank.title)}</div>
              <div class="text-[11px] text-white/70 truncate mt-0.5">${esc(rank.tagline)}</div>
            </div>
          </div>
          <div class="hero-stat-plaque is-gold shrink-0">
            <div class="font-display text-xl font-extrabold text-amber-300 tabular-nums leading-none">${rank.totalPlays}</div>
            <div class="text-[9px] font-bold uppercase tracking-wider text-amber-100/80 mt-1">Partidas</div>
          </div>
        </div>

        <div class="mt-3.5 relative z-10 space-y-1.5">
          <div class="flex items-center justify-between text-[11px] font-bold">
            <span class="text-white/80">${rank.isMaxRank ? '¡Rango máximo alcanzado!' : `Próximo: ${esc(rank.nextTier.title)}`}</span>
            <span class="text-amber-300 tabular-nums">${rank.isMaxRank ? '100%' : `${rank.totalPlays} / ${rank.nextTier.minPlays}`}</span>
          </div>
          <div class="gamer-rank-track is-on-dark">
            <div class="gamer-rank-fill" style="width:${rank.progressPct}%; background: linear-gradient(90deg, ${t.accent}, #FBBF24);"></div>
          </div>
        </div>
      </div>

      <div class="space-y-2">
        <div class="px-0.5 text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">
          Escalera de Rangos (${rank.tiers.length} niveles)
        </div>
        <div class="space-y-2">
          ${rank.tiers.map((tier) => {
            const unlocked = rank.totalPlays >= tier.minPlays;
            const isCurrent = tier.level === rank.level;
            const missing = Math.max(0, tier.minPlays - rank.totalPlays);
            return `
              <div class="gamer-tier-row ${isCurrent ? 'is-current' : (unlocked ? 'is-unlocked' : 'is-locked')}">
                <div class="flex items-center gap-2.5 min-w-0">
                  <span class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white"
                    style="background:${unlocked ? `linear-gradient(135deg, ${tier.accent}, ${tier.accent2})` : 'rgba(148,163,184,0.22)'}; color:${unlocked ? '#FFFFFF' : 'rgba(100,116,139,0.75)'};">
                    ${gameIconSvg(tier.icon, 'w-4 h-4')}
                  </span>
                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5">
                      <span class="text-xs sm:text-sm font-extrabold text-ink dark:text-white truncate">${esc(tier.title)}</span>
                      <span class="text-[10px] font-extrabold text-inkMuted dark:text-white/50 tabular-nums shrink-0">Nv. ${tier.level}</span>
                    </div>
                    <div class="text-[10.5px] text-inkMuted dark:text-white/55 truncate mt-0.5">${esc(tier.tagline)}</div>
                  </div>
                </div>
                <div class="shrink-0 text-right tabular-nums">
                  ${isCurrent
                    ? `<span class="px-2 py-0.5 rounded-lg bg-emeraldBrand text-white text-[10px] font-extrabold">Actual</span>`
                    : unlocked
                      ? `<span class="px-2 py-0.5 rounded-lg bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 text-[10px] font-extrabold">✓ ${tier.minPlays}+p</span>`
                      : `<span class="px-2 py-0.5 rounded-lg bg-black/[0.05] dark:bg-white/10 text-inkMuted dark:text-white/55 text-[10px] font-bold">Faltan ${missing}</span>`}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;

  openModal({
    title: 'Rangos de Mesa',
    subtitle: 'Progresión por partidas jugadas en tu ludoteca',
    bodyHtml,
    actions: [{ label: 'Cerrar', className: 'btn-tap px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-pine dark:bg-emeraldBrand text-white' }],
  });
}

function computeHIndex(matches) {
  return memoizedCompute(`hindex:${dataVersion}:${getMatchesMemoKey(matches)}`, () => _computeHIndexCore(matches));
}

function _computeHIndexCore(matches) {
  const countsMap = {};
  (matches || []).forEach((m) => {
    countsMap[m.gameId] = (countsMap[m.gameId] || 0) + 1;
  });
  const list = Object.entries(countsMap)
    .map(([gid, count]) => ({ game: getGameById(gid), count }))
    .sort((a, b) => b.count - a.count);

  let h = 0;
  for (let i = 0; i < list.length; i++) {
    if (list[i].count >= i + 1) h = i + 1;
    else break;
  }

  const nextH = h + 1;
  const ladderSlots = [];
  let playsNeeded = 0;
  for (let i = 0; i < nextH; i++) {
    const item = list[i] || null;
    const count = item ? item.count : 0;
    const missing = Math.max(0, nextH - count);
    playsNeeded += missing;
    ladderSlots.push({
      slotNum: i + 1,
      game: item ? item.game : null,
      count,
      target: nextH,
      ready: count >= nextH,
      missing,
    });
  }
  const gamesAtNextH = ladderSlots.filter((s) => s.ready).length;
  const contributors = list.slice(0, h);

  let levelLabel = 'Primer paso';
  if (h >= 10) levelLabel = 'Leyenda de mesa';
  else if (h >= 8) levelLabel = 'Veterano';
  else if (h >= 5) levelLabel = 'Estratega';
  else if (h >= 3) levelLabel = 'Jugón habitual';
  else if (h >= 1) levelLabel = 'Explorador';

  return { h, nextH, playsNeeded, gamesAtNextH, contributors, ladderSlots, levelLabel, totalUnique: list.length };
}

function computeActivityHeatmap(matches, scope = '12m') {
  return memoizedCompute(`heatmap:${dataVersion}:${todayISO()}:${scope}:${getMatchesMemoKey(matches)}`, () => _computeActivityHeatmapCore(matches, scope));
}

function _computeActivityHeatmapCore(matches, scope = '12m') {
  const byDay = {};
  const yearsSet = new Set();
  (matches || []).forEach((m) => {
    const iso = String(m.date || '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return;
    yearsSet.add(iso.slice(0, 4));
    if (!byDay[iso]) byDay[iso] = [];
    byDay[iso].push(m);
  });

  const currentYear = String(new Date().getFullYear());
  yearsSet.add(currentYear);
  const availableYears = Array.from(yearsSet).sort((a, b) => b.localeCompare(a));

  // Construye rango de fechas (lunes a domingo)
  const pad2 = (n) => String(n).padStart(2, '0');
  const toIso = (dt) => `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
  const mondayOffset = (dt) => (dt.getDay() + 6) % 7; // 0=Lun .. 6=Dom

  let startDate, endDate;
  if (scope === '12m' || !/^\d{4}$/.test(scope)) {
    const now = new Date();
    endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    startDate = new Date(endDate.getTime());
    startDate.setDate(startDate.getDate() - 364);
    startDate.setDate(startDate.getDate() - mondayOffset(startDate));
  } else {
    const y = Number(scope);
    startDate = new Date(y, 0, 1);
    startDate.setDate(startDate.getDate() - mondayOffset(startDate));
    endDate = new Date(y, 11, 31);
  }

  const weeks = [];
  const monthMarkers = [];
  let cur = new Date(startDate.getTime());
  let lastMonth = -1;
  let activeDays = 0;
  let totalInRange = 0;
  let bestDay = null;
  let curWeekStreak = 0;
  let maxWeekStreak = 0;

  while (cur <= endDate) {
    const weekCols = [];
    const weekIdx = weeks.length;
    let weekHasPlay = false;

    for (let dow = 0; dow < 7; dow++) {
      const iso = toIso(cur);
      const inTarget = (scope === '12m')
        ? (cur <= endDate)
        : (String(cur.getFullYear()) === String(scope));

      if (dow === 0 && inTarget && cur.getMonth() !== lastMonth) {
        lastMonth = cur.getMonth();
        const mLabel = cur.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '');
        monthMarkers.push({ weekIdx, label: mLabel.charAt(0).toUpperCase() + mLabel.slice(1) });
      }

      const dayMatches = inTarget ? (byDay[iso] || []) : [];
      const count = dayMatches.length;
      if (count > 0) {
        activeDays++;
        totalInRange += count;
        weekHasPlay = true;
        if (!bestDay || count > bestDay.count) {
          bestDay = { iso, count, games: [...new Set(dayMatches.map((x) => x.gameName))] };
        }
      }
      weekCols.push({ iso, count, inTarget, matches: dayMatches });
      cur.setDate(cur.getDate() + 1);
    }

    if (weekHasPlay) {
      curWeekStreak++;
      if (curWeekStreak > maxWeekStreak) maxWeekStreak = curWeekStreak;
    } else {
      curWeekStreak = 0;
    }
    weeks.push(weekCols);
  }

  return { weeks, monthMarkers, availableYears, byDay, activeDays, totalInRange, bestDay, maxWeekStreak };
}

function computeShelfDustRanking() {
  return memoizedCompute(`dust:${dataVersion}:${todayISO()}`, () => _computeShelfDustRankingCore());
}

function _computeShelfDustRankingCore() {
  const played = [];
  const unplayed = [];
  games.forEach((g) => {
    const gMatches = matchHistory.filter((m) => m.gameId === g.id);
    const avgInfo = getGameAverageRating(g);
    if (gMatches.length === 0) {
      unplayed.push({ game: g, plays: 0, days: null, lastDate: null, avgRating: avgInfo.avg, avgCount: avgInfo.count });
    } else {
      const days = getDaysSinceLastPlay(g.id);
      const lastDate = getLatestPlayDateISO(g.id) || gMatches[0].date;
      played.push({ game: g, plays: gMatches.length, days: days ?? 0, lastDate, avgRating: avgInfo.avg, avgCount: avgInfo.count });
    }
  });
  played.sort((a, b) => (b.days - a.days) || (a.plays - b.plays));
  unplayed.sort((a, b) => (b.avgRating - a.avgRating) || (b.avgCount - a.avgCount) || a.game.name.localeCompare(b.game.name, 'es'));
  return { played, unplayed };
}

// -------------------------------------------------------------------------
// GENERADOR DE TARJETAS PNG COMPARTIBLES (CANVAS 2D HD)
// -------------------------------------------------------------------------

function evaluateHeadToHeadMatch(match, keyA, keyB) {
  const g = getGameById(match.gameId);
  const players = match.players || [];
  const pA = players.find((p) => normName(p.name) === keyA);
  const pB = players.find((p) => normName(p.name) === keyB);
  if (!pA || !pB) return null;
  if (getMatchScoringType(match) === 'coop') {
    return { kind: 'coop', won: Boolean(match.meta?.coopWon), pA, pB };
  }

  // 1) Si ambos tienen puntuación numérica, desempata con exactitud respetando lowestWins
  const hasScoreA = pA.score !== null && pA.score !== undefined && !isNaN(pA.score);
  const hasScoreB = pB.score !== null && pB.score !== undefined && !isNaN(pB.score);
  if (hasScoreA && hasScoreB && Number(pA.score) !== Number(pB.score)) {
    const aWins = g.lowestWins ? Number(pA.score) < Number(pB.score) : Number(pA.score) > Number(pB.score);
    return { kind: 'duel', outcome: aWins ? 'A' : 'B', pA, pB };
  }

  // 2) Compara posición / rank si es distinto
  const rA = Number(pA.rank) || 99;
  const rB = Number(pB.rank) || 99;
  if (rA !== rB) {
    return { kind: 'duel', outcome: rA < rB ? 'A' : 'B', pA, pB };
  }

  // 3) Flag de ganador
  if (Boolean(pA.winner) !== Boolean(pB.winner)) {
    return { kind: 'duel', outcome: pA.winner ? 'A' : 'B', pA, pB };
  }

  // En juegos de solo ganador con 3+ jugadores, si ganó un tercero ninguno venció al otro (no es empate entre A y B)
  if (!pA.winner && !pB.winner && getMatchScoringType(match) === 'winner_only') {
    return { kind: 'duel', outcome: 'none', pA, pB };
  }

  return { kind: 'duel', outcome: 'tie', pA, pB };
}

function resolveStatsPlayerContext() {
  const baseMatches = getStatsBaseMatches();
  const allPlayers = getStatsPlayersWithCounts();
  const validKeys = new Set(allPlayers.map((p) => p.key));

  if (uiState.statsPlayerMode === 'single') {
    if (!validKeys.has(normName(uiState.statsPlayerA))) {
      if (allPlayers.length > 0) uiState.statsPlayerA = allPlayers[0].name;
      else uiState.statsPlayerMode = 'all';
    }
  } else if (uiState.statsPlayerMode === 'vs') {
    if (allPlayers.length < 2) {
      uiState.statsPlayerMode = 'all';
    } else {
      if (!validKeys.has(normName(uiState.statsPlayerA))) uiState.statsPlayerA = allPlayers[0].name;
      if (!validKeys.has(normName(uiState.statsPlayerB)) || normName(uiState.statsPlayerB) === normName(uiState.statsPlayerA)) {
        const alt = allPlayers.find((p) => p.key !== normName(uiState.statsPlayerA));
        uiState.statsPlayerB = alt ? alt.name : '';
      }
    }
  }

  const mode = uiState.statsPlayerMode;
  const vsScope = 'together';
  const playerA = uiState.statsPlayerA;
  const playerB = uiState.statsPlayerB;
  const keyA = normName(playerA);
  const keyB = normName(playerB);

  let allowedKeys = null;
  let scopedMatches = baseMatches;

  if (mode === 'single' && keyA) {
    allowedKeys = new Set([keyA]);
    scopedMatches = baseMatches.filter((m) => (m.players || []).some((p) => normName(p.name) === keyA));
  } else if (mode === 'vs' && keyA && keyB) {
    allowedKeys = new Set([keyA, keyB]);
    scopedMatches = baseMatches.filter((m) => {
      const keys = new Set((m.players || []).map((p) => normName(p.name)));
      return keys.has(keyA) && keys.has(keyB);
    });
  }

  return { allPlayers, mode, vsScope, playerA, playerB, keyA, keyB, allowedKeys, scopedMatches };
}


function badgeMedalSvg(tier = 'gold', symbol = 'trophy', uid = '0', sizeCls = 'w-12 h-12') {
  const tiers = {
    gold: {
      c1: '#FEF08A', c2: '#F59E0B', c3: '#B45309',
      ring: '#FFFBEB', ribbon1: '#B91C1C', ribbon2: '#7F1D1D', icon: '#78350F',
    },
    platinum: {
      c1: '#F8FAFC', c2: '#CBD5E1', c3: '#64748B',
      ring: '#FFFFFF', ribbon1: '#1D4ED8', ribbon2: '#1E3A8A', icon: '#334155',
    },
    emerald: {
      c1: '#A7F3D0', c2: '#10B981', c3: '#065F46',
      ring: '#ECFDF5', ribbon1: '#142620', ribbon2: '#0B1813', icon: '#064E3B',
    },
    ruby: {
      c1: '#FECDD3', c2: '#E11D48', c3: '#881337',
      ring: '#FFF1F2', ribbon1: '#D97706', ribbon2: '#92400E', icon: '#FFF1F2',
    },
    sapphire: {
      c1: '#BFDBFE', c2: '#2563EB', c3: '#1E3A8A',
      ring: '#EFF6FF', ribbon1: '#0F172A', ribbon2: '#020617', icon: '#EFF6FF',
    },
    amethyst: {
      c1: '#E9D5FF', c2: '#7C3AED', c3: '#4C1D95',
      ring: '#F5F3FF', ribbon1: '#D97706', ribbon2: '#92400E', icon: '#F5F3FF',
    },
  };
  const t = tiers[tier] || tiers.gold;

  const glyphs = {
    crown: `<path d="M16 33.5 18 24.5 22.2 28 26 21.5 29.8 28 34 24.5 36 33.5H16Z" fill="${t.icon}"/><rect x="17" y="35" width="18" height="2.4" rx="1.2" fill="${t.icon}"/>`,
    trophy: `<path d="M19 22h14v5.5a7 7 0 0 1-14 0V22Z" fill="${t.icon}"/><path d="M19 23.5h-2.8a2.5 2.5 0 0 0 0 5H19M33 23.5h2.8a2.5 2.5 0 0 1 0 5H33" stroke="${t.icon}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M26 34.5v3.5M21.5 38h9" stroke="${t.icon}" stroke-width="2.3" stroke-linecap="round"/>`,
    star: `<polygon points="26,20.5 28.9,26.3 35.3,27.2 30.6,31.7 31.7,38 26,35 20.3,38 21.4,31.7 16.7,27.2 23.1,26.3" fill="${t.icon}"/>`,
    flame: `<path d="M26.5 20c1.2 3.2 5.2 5.2 5.2 10.2a6.2 6.2 0 1 1-12.4 0c0-2.6 1.2-4.8 2.8-6.4.2 1.6 1 2.6 2 2.9-.5-2.6.8-5.1 2.4-6.7Z" fill="${t.icon}"/>`,
    target: `<circle cx="26" cy="29.5" r="7.2" fill="none" stroke="${t.icon}" stroke-width="2.1"/><circle cx="26" cy="29.5" r="3.9" fill="none" stroke="${t.icon}" stroke-width="2"/><circle cx="26" cy="29.5" r="1.6" fill="${t.icon}"/>`,
    gem: `<polygon points="20.5,23 31.5,23 35,28 26,37.5 17,28" fill="${t.icon}"/>`,
    dice: `<rect x="19" y="22.5" width="14" height="14" rx="3" fill="${t.icon}"/><circle cx="23" cy="26.5" r="1.2" fill="${t.ring}"/><circle cx="29" cy="26.5" r="1.2" fill="${t.ring}"/><circle cx="26" cy="29.5" r="1.2" fill="${t.ring}"/><circle cx="23" cy="32.5" r="1.2" fill="${t.ring}"/><circle cx="29" cy="32.5" r="1.2" fill="${t.ring}"/>`,
    compass: `<circle cx="26" cy="29.5" r="7.5" fill="none" stroke="${t.icon}" stroke-width="2.1"/><polygon points="26,24 28.4,29.5 26,35 23.6,29.5" fill="${t.icon}"/>`,
    team: `<circle cx="22.5" cy="26.5" r="2.6" fill="${t.icon}"/><circle cx="29.5" cy="26.5" r="2.6" fill="${t.icon}"/><path d="M17.5 35.5c0-2.7 2.2-4.5 5-4.5s5 1.8 5 4.5M24.5 35.5c0-2.7 2.2-4.5 5-4.5s5 1.8 5 4.5" stroke="${t.icon}" stroke-width="2.2" stroke-linecap="round" fill="none"/>`,
  };

  return `
    <svg class="${sizeCls} shrink-0 drop-shadow-sm" viewBox="0 0 52 52" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="mgrad_${uid}" x1="10" y1="12" x2="42" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${t.c1}"/>
          <stop offset="52%" stop-color="${t.c2}"/>
          <stop offset="100%" stop-color="${t.c3}"/>
        </linearGradient>
      </defs>
      <polygon points="15,4 24,4 27,18 19,18" fill="${t.ribbon1}"/>
      <polygon points="37,4 28,4 25,18 33,18" fill="${t.ribbon2}"/>
      <circle cx="26" cy="30" r="18" fill="url(#mgrad_${uid})" stroke="${t.ring}" stroke-width="2"/>
      <circle cx="26" cy="30" r="14.2" fill="none" stroke="${t.ring}" stroke-opacity="0.55" stroke-width="1.2" stroke-dasharray="2.5 2"/>
      <path d="M14.5 23.5A13.5 13.5 0 0 1 33 17.8" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="2.2" stroke-linecap="round"/>
      ${glyphs[symbol] || glyphs.trophy}
    </svg>
  `;
}

function formatHolderNames(names) {
  if (!names || names.length === 0) return '—';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} y ${names[1]}`;
  return `${names.slice(0, 2).join(', ')} +${names.length - 2}`;
}

function computeAllBadges(sourceMatches = matchHistory, playerCtx = null) {
  const ctxKey = playerCtx ? `${playerCtx.mode || 'all'}|${playerCtx.keyA || ''}|${playerCtx.keyB || ''}` : 'none';
  return memoizedCompute(`badges:${dataVersion}:${getMatchesMemoKey(sourceMatches)}:${ctxKey}`, () => _computeAllBadgesCore(sourceMatches, playerCtx));
}

function _computeAllBadgesCore(sourceMatches = matchHistory, playerCtx = null) {
  const globalBadges = [];
  const gameSections = [];
  const allowedKeys = playerCtx?.allowedKeys || null;
  const isDirectDuel = playerCtx?.mode === 'vs' && playerCtx?.vsScope === 'together';

  if (!sourceMatches || sourceMatches.length === 0) {
    return { globalBadges, gameSections, medalTable: [], totalBadgesCount: 0 };
  }

  const isAllowed = (name) => !allowedKeys || allowedKeys.has(normName(name));

  // Helper para determinar si p ganó la partida competitiva (o ganó el duelo directo A vs B en modo 'together')
  const didPlayerWinInContext = (m, p) => {
    if (getMatchScoringType(m) === 'coop') return false;
    if (isDirectDuel) {
      const h2h = evaluateHeadToHeadMatch(m, playerCtx.keyA, playerCtx.keyB);
      if (h2h && h2h.kind === 'duel') {
        const pk = normName(p.name);
        return (h2h.outcome === 'A' && pk === playerCtx.keyA) || (h2h.outcome === 'B' && pk === playerCtx.keyB);
      }
      return false;
    }
    return Boolean(p.winner);
  };

  // 1) Estadísticas globales por jugador
  const gPlayers = {};
  const chronologicalAll = [...sourceMatches].sort((a, b) => matchChronoKey(a).localeCompare(matchChronoKey(b)));

  let bestSingleScore = null;

  chronologicalAll.forEach((m) => {
    const isCoopMatch = getMatchScoringType(m) === 'coop';
    (m.players || []).forEach((p) => {
      const name = (p.name || '').trim();
      if (!name || !isAllowed(name)) return;
      if (!gPlayers[name]) {
        gPlayers[name] = {
          name,
          plays: 0,
          compPlays: 0,
          wins: 0,
          totalPoints: 0,
          scoredPlays: 0,
          gamesPlayed: new Set(),
          gamesWon: new Set(),
          curStreak: 0,
          maxStreak: 0,
        };
      }
      const st = gPlayers[name];
      st.plays += 1;
      st.gamesPlayed.add(m.gameId);

      if (!isCoopMatch) {
        st.compPlays += 1;
        const wonHere = didPlayerWinInContext(m, p);
        if (wonHere) {
          st.wins += 1;
          st.gamesWon.add(m.gameId);
          st.curStreak += 1;
          if (st.curStreak > st.maxStreak) st.maxStreak = st.curStreak;
        } else {
          st.curStreak = 0;
        }
      }

      const matchGameObj = getGameById(m.gameId);
      if (p.score !== null && p.score !== undefined && !isNaN(p.score) && !matchGameObj.lowestWins) {
        const sc = Number(p.score);
        st.totalPoints += sc;
        st.scoredPlays += 1;

        if (!bestSingleScore || sc > bestSingleScore.score) {
          bestSingleScore = {
            score: sc,
            holders: [name],
            detail: `${getCompactGameNameById(m.gameId, m.gameName)} · ${formatDisplayDate(m.date, m.createdAtMs)}`,
          };
        } else if (sc === bestSingleScore.score && !bestSingleScore.holders.includes(name)) {
          bestSingleScore.holders.push(name);
        }
      }
    });
  });

  const playerStatsList = Object.values(gPlayers);

  const topHolders = (list, getter, minVal = 1) => {
    let best = -Infinity;
    list.forEach((x) => {
      const v = getter(x);
      if (v > best) best = v;
    });
    if (best < minVal) return null;
    return {
      value: best,
      holders: list.filter((x) => getter(x) === best).map((x) => x.name),
    };
  };

  // GLOBAL 1: Más victorias (o duelos ganados en Cara a Cara)
  const mostWins = topHolders(playerStatsList, (p) => p.wins, 1);
  if (mostWins) {
    globalBadges.push({
      id: 'g_most_wins',
      title: isDirectDuel ? 'Rey del Duelo' : 'Rey de la Mesa',
      subtitle: isDirectDuel ? 'Más enfrentamientos ganados' : 'Más partidas ganadas',
      tier: 'gold',
      symbol: 'crown',
      holders: mostWins.holders,
      metric: `${mostWins.value} ${mostWins.value === 1 ? 'victoria' : 'victorias'}`,
      detail: isDirectDuel ? 'Dominio directo entre ambos' : 'Líder histórico en este filtro',
    });
  }

  // GLOBAL 2: Puntuación más alta en una sola partida
  if (bestSingleScore) {
    globalBadges.push({
      id: 'g_high_score',
      title: 'Puntuación Legendaria',
      subtitle: 'Récord en una sola partida',
      tier: 'gold',
      symbol: 'trophy',
      holders: bestSingleScore.holders,
      metric: `${bestSingleScore.score} pts`,
      detail: bestSingleScore.detail,
    });
  }

  // GLOBAL 3: Más puntos acumulados en total
  const mostTotalPts = topHolders(playerStatsList.filter((p) => p.scoredPlays > 0), (p) => p.totalPoints, 1);
  if (mostTotalPts) {
    globalBadges.push({
      id: 'g_total_pts',
      title: 'Acumulador Supremo',
      subtitle: 'Más puntos totales conseguidos',
      tier: 'platinum',
      symbol: 'gem',
      holders: mostTotalPts.holders,
      metric: `${mostTotalPts.value.toLocaleString('es-ES')} pts`,
      detail: 'Suma de todas las partidas con puntos',
    });
  }

  // GLOBAL 4: Mejor porcentaje de victorias (solo partidas competitivas)
  const compPool = playerStatsList.filter((p) => p.compPlays > 0);
  const eligibleWinRate = compPool.filter((p) => p.compPlays >= 2);
  const winRatePool = eligibleWinRate.length > 0 ? eligibleWinRate : compPool;
  const bestWinRate = topHolders(winRatePool, (p) => Math.round((p.wins / p.compPlays) * 100), 1);
  if (bestWinRate) {
    globalBadges.push({
      id: 'g_win_rate',
      title: 'Estratega Implacable',
      subtitle: isDirectDuel ? 'Mayor % en el duelo' : 'Mayor porcentaje de victorias',
      tier: 'emerald',
      symbol: 'target',
      holders: bestWinRate.holders,
      metric: `${bestWinRate.value}% éxito`,
      detail: eligibleWinRate.length > 0 ? 'Con mínimo 2 partidas' : 'Mejor efectividad actual',
    });
  }

  // GLOBAL 5: Mayor racha de victorias seguidas
  const bestStreak = topHolders(playerStatsList, (p) => p.maxStreak, 2);
  if (bestStreak) {
    globalBadges.push({
      id: 'g_streak',
      title: 'Racha Imparable',
      subtitle: 'Victorias consecutivas',
      tier: 'ruby',
      symbol: 'flame',
      holders: bestStreak.holders,
      metric: `${bestStreak.value} seguidas`,
      detail: 'Racha récord cronológica',
    });
  }

  // GLOBAL 6: Más partidas jugadas (se omite en duelo 'together' porque ambos jugaron las mismas)
  if (!isDirectDuel) {
    const mostPlayed = topHolders(playerStatsList, (p) => p.plays, 1);
    if (mostPlayed) {
      globalBadges.push({
        id: 'g_most_plays',
        title: 'Alma de la Ludoteca',
        subtitle: 'Más partidas jugadas',
        tier: 'sapphire',
        symbol: 'dice',
        holders: mostPlayed.holders,
        metric: `${mostPlayed.value} ${mostPlayed.value === 1 ? 'partida' : 'partidas'}`,
        detail: 'Siempre listo para abrir caja',
      });
    }
  }

  // GLOBAL 7: Más juegos distintos ganados
  const mostVariety = topHolders(playerStatsList, (p) => p.gamesWon.size, 2);
  if (mostVariety) {
    globalBadges.push({
      id: 'g_variety',
      title: 'Conquistador Versátil',
      subtitle: 'Más juegos distintos ganados',
      tier: 'amethyst',
      symbol: 'compass',
      holders: mostVariety.holders,
      metric: `${mostVariety.value} juegos`,
      detail: 'Domina distintos tableros',
    });
  }

  // 2) Insignias POR JUEGO
  const byGameMap = {};
  sourceMatches.forEach((m) => {
    if (!byGameMap[m.gameId]) byGameMap[m.gameId] = [];
    byGameMap[m.gameId].push(m);
  });

  const sortedGameIds = Object.keys(byGameMap).sort((a, b) => byGameMap[b].length - byGameMap[a].length);

  sortedGameIds.forEach((gid) => {
    const g = getGameById(gid);
    const matches = byGameMap[gid];
    const badges = [];

    const coopMatches = matches.filter((m) => getMatchScoringType(m) === 'coop');
    const compMatches = matches.filter((m) => getMatchScoringType(m) !== 'coop');

    if (coopMatches.length > 0) {
      let maxLevel = 0;
      let coopWins = 0;
      let maxLevelHolders = [];
      const allCoopNames = new Set();
      coopMatches.forEach((m) => {
        const lvl = Number(m.meta?.level) || 0;
        const won = Boolean(m.meta?.coopWon);
        if (won) coopWins++;
        (m.players || []).forEach((p) => {
          const nm = (p.name || '').trim();
          if (nm && isAllowed(nm)) allCoopNames.add(nm);
        });
        if (lvl > maxLevel) {
          maxLevel = lvl;
          maxLevelHolders = (m.players || []).map((p) => (p.name || '').trim()).filter((n) => n && isAllowed(n));
        }
      });
      const hasLevels = g.extraType === 'themind' || maxLevel > 0;
      const coopRate = coopMatches.length > 0 ? Math.round((coopWins / coopMatches.length) * 100) : 0;
      const teamHolders = maxLevelHolders.length ? maxLevelHolders : (allCoopNames.size ? Array.from(allCoopNames) : ['Equipo']);
      badges.push({
        id: `${gid}_coop`,
        title: hasLevels ? 'Mente Colectiva' : `Superviviente Coop · ${getCompactGameName(g)}`,
        subtitle: hasLevels ? 'Nivel máximo alcanzado en equipo' : 'Balance en cooperativo y solitario',
        tier: 'emerald',
        symbol: hasLevels ? 'team' : 'target',
        holders: teamHolders,
        metric: hasLevels ? `Nivel ${maxLevel}` : `${coopRate}% éxito`,
        detail: `${coopWins} ${coopWins === 1 ? 'victoria' : 'victorias'} en ${coopMatches.length} ${coopMatches.length === 1 ? 'intento' : 'intentos'}`,
        isTeamBadge: true,
      });
    }

    if (compMatches.length > 0) {
      const gp = {};
      let gameRecord = null;
      const crownWinsByPlayer = {};
      let bestSpiritScore = null;

      compMatches.forEach((m) => {
        (m.players || []).forEach((p) => {
          const name = (p.name || '').trim();
          if (!name || !isAllowed(name)) return;
          if (!gp[name]) gp[name] = { name, plays: 0, wins: 0, scores: [] };
          gp[name].plays += 1;
          if (didPlayerWinInContext(m, p)) {
            gp[name].wins += 1;
            if (g.extraType === 'splendor' && m.meta?.winType === '10 coronas') {
              crownWinsByPlayer[name] = (crownWinsByPlayer[name] || 0) + 1;
            }
          }
          if (p.score !== null && p.score !== undefined && !isNaN(p.score)) {
            const sc = Number(p.score);
            gp[name].scores.push(sc);
            if (!gameRecord || (g.lowestWins ? sc < gameRecord.score : sc > gameRecord.score)) {
              gameRecord = { score: sc, holders: [name], date: formatDisplayDate(m.date, m.createdAtMs) };
            } else if (sc === gameRecord.score && !gameRecord.holders.includes(name)) {
              gameRecord.holders.push(name);
            }

            if (g.extraType === 'harmonies' && m.meta?.spirit) {
              if (!bestSpiritScore || sc > bestSpiritScore.score) {
                bestSpiritScore = { score: sc, holders: [name] };
              } else if (sc === bestSpiritScore.score && !bestSpiritScore.holders.includes(name)) {
                bestSpiritScore.holders.push(name);
              }
            }
          }
        });
      });

      const gpList = Object.values(gp);

      const gMostWins = topHolders(gpList, (x) => x.wins, 1);
      if (gMostWins) {
        badges.push({
          id: `${gid}_wins`,
          title: g.scoringType === 'winner_only' ? (g.extraType === 'last_bullet' ? 'Pistolero PvP' : 'Último Superviviente') : `Campeón de ${getCompactGameName(g)}`,
          subtitle: isDirectDuel ? 'Más duelos ganados' : (g.extraType === 'last_bullet' ? 'Más partidas PvP ganadas' : 'Más partidas ganadas'),
          tier: 'gold',
          symbol: 'crown',
          holders: gMostWins.holders,
          metric: `${gMostWins.value} ${gMostWins.value === 1 ? 'victoria' : 'victorias'}`,
          detail: `De ${compMatches.length} ${compMatches.length === 1 ? 'partida registrada' : 'partidas registradas'}`,
        });
      }

      if (g.scoringType === 'points' && gameRecord) {
        badges.push({
          id: `${gid}_record`,
          title: `Récord de ${getCompactGameName(g)}`,
          subtitle: g.lowestWins ? 'Menor puntuación en una partida' : 'Más puntos en una partida',
          tier: 'gold',
          symbol: 'trophy',
          holders: gameRecord.holders,
          metric: `${gameRecord.score} pts`,
          detail: `Logrado el ${gameRecord.date}`,
        });
      }

      const scoredPlayers = gpList.filter((x) => x.scores.length >= 2);
      if (g.scoringType === 'points' && scoredPlayers.length > 0) {
        const avgVal = (x) => Number((x.scores.reduce((a, b) => a + b, 0) / x.scores.length).toFixed(1));
        let bestAvg = null;
        if (g.lowestWins) {
          const minAvg = Math.min(...scoredPlayers.map(avgVal));
          bestAvg = { value: minAvg, holders: scoredPlayers.filter((x) => avgVal(x) === minAvg).map((x) => x.name) };
        } else {
          bestAvg = topHolders(scoredPlayers, avgVal, 1);
        }
        if (bestAvg) {
          badges.push({
            id: `${gid}_avg`,
            title: 'Regularidad de Oro',
            subtitle: 'Mejor media de puntos',
            tier: 'platinum',
            symbol: 'star',
            holders: bestAvg.holders,
            metric: `${bestAvg.value} pts/p`,
            detail: 'Mínimo 2 partidas puntuadas',
          });
        }
      }

      if (g.extraType === 'splendor') {
        const crownList = Object.entries(crownWinsByPlayer).map(([name, c]) => ({ name, c }));
        const topCrown = topHolders(crownList, (x) => x.c, 1);
        if (topCrown) {
          badges.push({
            id: `${gid}_crowns`,
            title: 'Señor de las Coronas',
            subtitle: 'Más victorias por 10 coronas',
            tier: 'sapphire',
            symbol: 'gem',
            holders: topCrown.holders,
            metric: `${topCrown.value} ${topCrown.value === 1 ? 'vez' : 'veces'}`,
            detail: 'Especialista en coronas',
          });
        }
      }

      if (g.extraType === 'harmonies' && bestSpiritScore) {
        badges.push({
          id: `${gid}_spirit`,
          title: 'Guardián del Espíritu',
          subtitle: 'Récord con Espíritu activo',
          tier: 'amethyst',
          symbol: 'star',
          holders: bestSpiritScore.holders,
          metric: `${bestSpiritScore.score} pts`,
          detail: 'Máxima puntuación con carta de Espíritu',
        });
      }

      if (g.scoringType === 'winner_only' && !isDirectDuel) {
        const gMostPlays = topHolders(gpList, (x) => x.plays, 2);
        if (gMostPlays) {
          badges.push({
            id: `${gid}_vet`,
            title: `Veterano de ${getCompactGameName(g)}`,
            subtitle: 'Más partidas jugadas',
            tier: 'sapphire',
            symbol: 'dice',
            holders: gMostPlays.holders,
            metric: `${gMostPlays.value} partidas`,
            detail: 'Asiduo a la mesa',
          });
        }
      }
    }

    if (badges.length > 0) {
      gameSections.push({ game: g, playCount: matches.length, badges });
    }
  });

  // 3) Medallero consolidado por jugador
  const BADGE_SHOWCASE_META = {
    'gold:crown':       { label: 'Campeón',     order: 1 },
    'gold:trophy':      { label: 'Récord',      order: 2 },
    'platinum:star':    { label: 'Regularidad', order: 3 },
    'platinum:gem':     { label: 'Acumulador',  order: 4 },
    'emerald:target':   { label: 'Estratega',   order: 5 },
    'ruby:flame':       { label: 'Racha',       order: 6 },
    'sapphire:dice':    { label: 'Veterano',    order: 7 },
    'sapphire:gem':     { label: 'Coronas',     order: 8 },
    'amethyst:compass': { label: 'Versátil',    order: 9 },
    'amethyst:star':    { label: 'Espíritu',    order: 10 },
    'emerald:team':     { label: 'Equipo',      order: 11 },
  };
  const makeMedalRow = (nm) => ({ name: nm, total: 0, gold: 0, other: 0, globalCount: 0, gameCount: 0, byGame: {}, byType: {}, showcase: [] });

  const medalCounts = {};
  if (playerCtx?.mode === 'vs') {
    medalCounts[playerCtx.playerA] = makeMedalRow(playerCtx.playerA);
    medalCounts[playerCtx.playerB] = makeMedalRow(playerCtx.playerB);
  }
  const countBadgeList = (list, sourceGame = null) => {
    list.forEach((b) => {
      if (b.isTeamBadge) return;
      const typeKey = `${b.tier || 'gold'}:${b.symbol || 'trophy'}`;
      const meta = BADGE_SHOWCASE_META[typeKey] || { label: 'Insignia', order: 99 };
      (b.holders || []).forEach((name) => {
        if (!medalCounts[name]) medalCounts[name] = makeMedalRow(name);
        const row = medalCounts[name];
        row.total += 1;
        if (b.tier === 'gold') row.gold += 1;
        else row.other += 1;
        if (sourceGame) {
          row.gameCount += 1;
          if (!row.byGame[sourceGame.id]) {
            row.byGame[sourceGame.id] = { gameId: sourceGame.id, gameName: sourceGame.name, count: 0, gold: 0 };
          }
          row.byGame[sourceGame.id].count += 1;
          if (b.tier === 'gold') row.byGame[sourceGame.id].gold += 1;
        } else {
          row.globalCount += 1;
        }
        if (!row.byType[typeKey]) {
          row.byType[typeKey] = {
            key: typeKey,
            tier: b.tier || 'gold',
            symbol: b.symbol || 'trophy',
            label: meta.label,
            order: meta.order,
            count: 0,
            titles: [],
          };
        }
        row.byType[typeKey].count += 1;
        if (b.title) row.byType[typeKey].titles.push(b.title);
      });
    });
  };
  countBadgeList(globalBadges, null);
  gameSections.forEach((sec) => countBadgeList(sec.badges, sec.game));

  const medalTable = Object.values(medalCounts)
    .map((row) => {
      row.showcase = Object.values(row.byType).sort((a, b) => (b.count - a.count) || (a.order - b.order));
      return row;
    })
    .sort((a, b) => (b.total - a.total) || (b.gold - a.gold));
  const totalBadgesCount = globalBadges.length + gameSections.reduce((acc, s) => acc + s.badges.length, 0);

  return { globalBadges, gameSections, medalTable, totalBadgesCount };
}

function renderBadgeCardHtml(badge, uid) {
  const tierClass = {
    gold: 'tp-gold',
    platinum: 'tp-platinum',
    emerald: 'tp-emerald',
    ruby: 'tp-ruby',
    sapphire: 'tp-sapphire',
    amethyst: 'tp-amethyst',
  }[badge.tier] || 'tp-gold';

  const pillTone = {
    gold: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-400/25',
    platinum: 'bg-slate-500/15 text-slate-700 dark:text-slate-200 border border-slate-400/25',
    emerald: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-400/25',
    ruby: 'bg-rose-500/15 text-rose-800 dark:text-rose-300 border border-rose-400/25',
    sapphire: 'bg-blue-500/15 text-blue-800 dark:text-blue-300 border border-blue-400/25',
    amethyst: 'bg-violet-500/15 text-violet-800 dark:text-violet-300 border border-violet-400/25',
  }[badge.tier] || 'bg-black/8 text-ink';

  const holdersArr = Array.isArray(badge.holders) ? badge.holders.filter(Boolean) : [];
  const holderNamesText = formatHolderNames(badge.holders);
  const holdersAvatarsHtml = holdersArr.length > 0
    ? `<button type="button" data-action="toast-vs-duel" data-msg="${esc(`${badge.title}: ${holderNamesText}`)}"
        class="btn-tap inline-flex items-center shrink-0" title="${esc(holderNamesText)}" aria-label="${esc(holderNamesText)}">
        <span class="avatar-stack is-badge">
          ${holdersArr.slice(0, 5).map((nm) => renderPlayerAvatarHtml(nm, 'w-6 h-6 text-[9.5px] ring-1 ring-white dark:ring-[#111A17]')).join('')}
        </span>
      </button>`
    : `<span class="text-[11px] font-extrabold text-ink dark:text-white shrink-0">${esc(holderNamesText)}</span>`;

  return `
    <article class="trophy-plaque ${tierClass} flex items-center gap-3 anim-in">
      <div class="trophy-medal-stage">
        ${badgeMedalSvg(badge.tier, badge.symbol, uid)}
      </div>
      <div class="flex-1 min-w-0">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <h4 class="font-display text-[13.5px] font-extrabold text-ink dark:text-white leading-tight line-clamp-2">${esc(badge.title)}</h4>
            <p class="text-[11px] font-medium text-inkMuted dark:text-white/55 truncate mt-0.5">${esc(badge.subtitle)}</p>
          </div>
          <span class="shrink-0 px-2 py-0.5 rounded-md font-mono-num text-[10px] font-bold ${pillTone}">${esc(badge.metric)}</span>
        </div>
        <div class="mt-2.5 pt-2 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-2.5">
          ${holdersAvatarsHtml}
          <span class="text-[10.5px] font-semibold text-inkMuted dark:text-white/50 truncate text-right min-w-0 flex-1">${esc(badge.detail)}</span>
        </div>
      </div>
    </article>
  `;
}

function computeVsDuelSummary(subset, pCtx) {
  let winsA = 0, winsB = 0, ties = 0, sharedPlays = 0, sharedCompPlays = 0, coopShared = 0, coopSharedWins = 0;
  let totalWinsA = 0, totalWinsB = 0, playsA = 0, playsB = 0, allPlaysA = 0, allPlaysB = 0;
  const scoresA = [], scoresB = [];
  const sharedGamesCount = {};
  const duelEvents = [];

  subset.forEach((m) => {
    const isCoop = getMatchScoringType(m) === 'coop';
    const pA = (m.players || []).find((p) => normName(p.name) === pCtx.keyA);
    const pB = (m.players || []).find((p) => normName(p.name) === pCtx.keyB);

    if (pA) {
      allPlaysA++;
      if (!isCoop) {
        playsA++;
        if (pA.winner) totalWinsA++;
      }
      if (pA.score !== null && pA.score !== undefined && !isNaN(pA.score)) scoresA.push(Number(pA.score));
    }
    if (pB) {
      allPlaysB++;
      if (!isCoop) {
        playsB++;
        if (pB.winner) totalWinsB++;
      }
      if (pB.score !== null && pB.score !== undefined && !isNaN(pB.score)) scoresB.push(Number(pB.score));
    }

    if (pA && pB) {
      sharedPlays++;
      if (isCoop) {
        coopShared++;
        if (m.meta?.coopWon) coopSharedWins++;
      } else {
        sharedCompPlays++;
        const gShort = getCompactGameNameById(m.gameId, m.gameName);
        sharedGamesCount[gShort] = (sharedGamesCount[gShort] || 0) + 1;
        const res = evaluateHeadToHeadMatch(m, pCtx.keyA, pCtx.keyB);
        if (res?.outcome === 'A' || res?.outcome === 'B' || res?.outcome === 'tie') {
          if (res.outcome === 'A') winsA++;
          else if (res.outcome === 'B') winsB++;
          else ties++;
          duelEvents.push({
            chrono: matchChronoKey(m),
            outcome: res.outcome,
            gameName: m.gameName || 'Partida',
            date: formatDisplayDate(m.date, m.createdAtMs),
          });
        }
      }
    }
  });

  duelEvents.sort((a, b) => a.chrono.localeCompare(b.chrono));
  const recentDuels = duelEvents.slice(-5);
  let activeStreak = null;
  if (duelEvents.length > 0) {
    const lastOut = duelEvents[duelEvents.length - 1].outcome;
    if (lastOut === 'A' || lastOut === 'B') {
      let streakCount = 0;
      for (let i = duelEvents.length - 1; i >= 0; i--) {
        if (duelEvents[i].outcome === lastOut) streakCount++;
        else break;
      }
      if (streakCount >= 2) {
        activeStreak = {
          who: lastOut,
          name: lastOut === 'A' ? pCtx.playerA : pCtx.playerB,
          count: streakCount,
        };
      }
    }
  }

  const avgA = scoresA.length > 0 ? (scoresA.reduce((a, b) => a + b, 0) / scoresA.length).toFixed(1) : null;
  const avgB = scoresB.length > 0 ? (scoresB.reduce((a, b) => a + b, 0) / scoresB.length).toFixed(1) : null;
  const topSharedGame = Object.entries(sharedGamesCount).sort((a, b) => b[1] - a[1])[0]?.[0] || '';

  return {
    winsA, winsB, ties, sharedPlays, sharedCompPlays, coopShared, coopSharedWins,
    totalWinsA, totalWinsB, playsA, playsB, allPlaysA, allPlaysB,
    winRateA: playsA > 0 ? Math.round((totalWinsA / playsA) * 100) : 0,
    winRateB: playsB > 0 ? Math.round((totalWinsB / playsB) * 100) : 0,
    avgA, avgB, topSharedGame,
    recentDuels, activeStreak,
  };
}


// =========================================================================
// ONDA NEÓN INTERACTIVA EN CARA A CARA (v5.4.1 — TUBO CONTINUO + DEGRADADO)
// =========================================================================
const VS_WAVE_BEZIER_SEGS = [
  [[10, 42], [28, 72], [48, 72], [70, 44]],
  [[70, 44], [92, 16], [118, 16], [142, 44]],
  [[142, 44], [166, 72], [194, 72], [218, 44]],
  [[218, 44], [242, 16], [268, 16], [290, 44]],
  [[290, 44], [312, 72], [332, 72], [350, 42]],
];

const VS_WAVE_FULL_CUBIC_D = 'M10,42 C28,72 48,72 70,44 C92,16 118,16 142,44 C166,72 194,72 218,44 C242,16 268,16 290,44 C312,72 332,72 350,42';

let _vsWaveCurveCache = null;
function getVsWaveCurveTable() {
  if (_vsWaveCurveCache) return _vsWaveCurveCache;
  const pts = [];
  const cum = [0];
  const stepsPerSeg = 48;
  VS_WAVE_BEZIER_SEGS.forEach(([p0, p1, p2, p3], sIdx) => {
    for (let k = 0; k <= stepsPerSeg; k++) {
      if (sIdx > 0 && k === 0) continue;
      const t = k / stepsPerSeg;
      const u = 1 - t;
      const x = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0];
      const y = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1];
      if (pts.length > 0) {
        const prev = pts[pts.length - 1];
        cum.push(cum[cum.length - 1] + Math.hypot(x - prev.x, y - prev.y));
      }
      pts.push({ x, y });
    }
  });
  const totalLen = cum[cum.length - 1] || 1;
  _vsWaveCurveCache = { pts, cum, totalLen };
  return _vsWaveCurveCache;
}

function sampleVsWavePointAt(pct) {
  const { pts, cum, totalLen } = getVsWaveCurveTable();
  const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
  const target = (clamped / 100) * totalLen;
  for (let i = 1; i < cum.length; i++) {
    if (cum[i] >= target) {
      const span = Math.max(1e-6, cum[i] - cum[i - 1]);
      const f = (target - cum[i - 1]) / span;
      return {
        x: Number((pts[i - 1].x + f * (pts[i].x - pts[i - 1].x)).toFixed(2)),
        y: Number((pts[i - 1].y + f * (pts[i].y - pts[i - 1].y)).toFixed(2)),
      };
    }
  }
  const last = pts[pts.length - 1];
  return { x: Number(last.x.toFixed(2)), y: Number(last.y.toFixed(2)) };
}

function buildVsWaveSubpath(startPct, endPct) {
  const s = Math.max(0, Math.min(100, Number(startPct) || 0));
  const e = Math.max(s, Math.min(100, Number(endPct) || 0));
  if (e - s < 0.08) return '';
  const { pts, cum, totalLen } = getVsWaveCurveTable();
  const dStart = (s / 100) * totalLen;
  const dEnd = (e / 100) * totalLen;
  const out = [sampleVsWavePointAt(s)];
  for (let i = 1; i < pts.length - 1; i++) {
    if (cum[i] > dStart && cum[i] < dEnd) {
      out.push({ x: Number(pts[i].x.toFixed(2)), y: Number(pts[i].y.toFixed(2)) });
    }
  }
  out.push(sampleVsWavePointAt(e));
  return out.map((pt, idx) => `${idx === 0 ? 'M' : 'L'}${pt.x},${pt.y}`).join(' ');
}

function hexToHslTuple(hex) {
  const clean = String(hex || '#227554').trim().replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(clean)) return { h: 155, s: 65, l: 45 };
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  return { h, s: s * 100, l: l * 100 };
}

function hslToHexColor(h, s, l) {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const lit = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2 * lit - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lit - c / 2;
  let r1 = 0, g1 = 0, b1 = 0;
  if (hue < 60) { r1 = c; g1 = x; }
  else if (hue < 120) { r1 = x; g1 = c; }
  else if (hue < 180) { g1 = c; b1 = x; }
  else if (hue < 240) { g1 = x; b1 = c; }
  else if (hue < 300) { r1 = x; b1 = c; }
  else { r1 = c; b1 = x; }
  const toHex = (v) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
  return `#${toHex(r1)}${toHex(g1)}${toHex(b1)}`;
}

function hslToRgbTuple(h, s, l) {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const lit = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2 * lit - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lit - c / 2;
  let r1 = 0, g1 = 0, b1 = 0;
  if (hue < 60) { r1 = c; g1 = x; }
  else if (hue < 120) { r1 = x; g1 = c; }
  else if (hue < 180) { g1 = c; b1 = x; }
  else if (hue < 240) { g1 = x; b1 = c; }
  else if (hue < 300) { r1 = x; b1 = c; }
  else { r1 = c; b1 = x; }
  return [
    Math.round((r1 + m) * 255),
    Math.round((g1 + m) * 255),
    Math.round((b1 + m) * 255),
  ];
}

// Iguala la luminancia percibida (Rec. 709) de ambos halos para que ningún matiz domine por defecto al 50%
function computeEqualizedGlowRgb(hue, sat = 88, targetY = 0.28) {
  let lo = 22;
  let hi = 68;
  for (let i = 0; i < 14; i++) {
    const mid = (lo + hi) / 2;
    const [r, g, b] = hslToRgbTuple(hue, sat, mid);
    const y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    if (y < targetY) lo = mid;
    else hi = mid;
  }
  return hslToRgbTuple(hue, sat, (lo + hi) / 2);
}

// Paleta estrictamente progresiva: del tono más profundo/prominente (#1 en el borde)
// aclarándose suavemente hacia tonos más luminosos en los tramos menores (hacia el centro)
function buildVsNeonPalettes(baseHexA, baseHexB, countA, countB) {
  const hslA = hexToHslTuple(baseHexA);
  const hslB = hexToHslTuple(baseHexB);
  const isNeutralA = hslA.s < 28;
  const isNeutralB = hslB.s < 28;
  let hA = hslA.h;
  let hB = hslB.h;

  // Solo separa matices si AMBOS colores son cromáticos y demasiado cercanos entre sí
  let diff = ((hB - hA + 540) % 360) - 180;
  if (!isNeutralA && !isNeutralB && Math.abs(diff) < 34) {
    const pushDir = diff >= 0 ? 1 : -1;
    hA = (hA - pushDir * 18 + 360) % 360;
    hB = (hB + pushDir * 18 + 360) % 360;
    diff = ((hB - hA + 540) % 360) - 180;
  }

  const awayA = diff >= 0 ? -1 : 1;
  const awayB = -awayA;

  const sideSat = (hsl, isNeutral) => isNeutral
    ? Math.max(8, Math.min(20, hsl.s))
    : Math.max(58, Math.min(84, hsl.s + 6));

  const sA = sideSat(hslA, isNeutralA);
  const sB = sideSat(hslB, isNeutralB);

  const buildMonotonicSide = (baseH, baseS, isNeutral, awayDir, count) => {
    const n = Math.max(1, count);
    if (isNeutral) {
      // Gris pizarra / plata luminosa real sobre fondo oscuro (nunca se fuerza a azul neón)
      const lMin = n === 1 ? 68 : n === 2 ? 60 : 54;
      const lMax = n === 1 ? 68 : n === 2 ? 78 : 82;
      const out = [];
      for (let i = 0; i < n; i++) {
        const ratio = n === 1 ? 0 : i / (n - 1);
        const l = lMin + ratio * (lMax - lMin);
        const textL = Math.min(92, l + 12);
        out.push({
          color: hslToHexColor(baseH, baseS, l),
          textColor: hslToHexColor(baseH, Math.max(6, baseS - 2), textL),
        });
      }
      return out;
    }

    const lMin = n === 1 ? 58 : n === 2 ? 52 : n === 3 ? 50 : 48;
    const lMax = n === 1 ? 58 : n === 2 ? 68 : n === 3 ? 72 : 76;
    const hSpan = n === 1 ? 0 : n === 2 ? 7 : n === 3 ? 10 : 12;
    const out = [];
    for (let i = 0; i < n; i++) {
      const ratio = n === 1 ? 0 : i / (n - 1);
      const h = baseH + awayDir * (ratio * hSpan);
      const s = Math.max(48, baseS - ratio * 5);
      const l = lMin + ratio * (lMax - lMin);
      const textL = Math.max(70, Math.min(86, l + 14));
      out.push({
        color: hslToHexColor(h, s, l),
        textColor: hslToHexColor(h, Math.min(88, s + 3), textL),
      });
    }
    return out;
  };

  const mainL_A = isNeutralA ? 74 : 64;
  const mainL_B = isNeutralB ? 74 : 64;
  const glowL_A = isNeutralA ? 62 : 52;
  const glowL_B = isNeutralB ? 62 : 52;

  return {
    left: buildMonotonicSide(hA, sA, isNeutralA, awayA, countA),
    right: buildMonotonicSide(hB, sB, isNeutralB, awayB, countB),
    mainA: hslToHexColor(hA, sA, mainL_A),
    mainB: hslToHexColor(hB, sB, mainL_B),
    glowA: hslToHexColor(hA, sA, glowL_A),
    glowB: hslToHexColor(hB, sB, glowL_B),
    glowRgbA: computeEqualizedGlowRgb(hA, sA, 0.28),
    glowRgbB: computeEqualizedGlowRgb(hB, sB, 0.28),
  };
}

// Calcula el intercambio exacto de puntos Elo entre A y B en cada partida compartida (misma fórmula que computeRatingSystem)
function computePairwiseEloBetweenPlayers(targetMatchIdsSet, keyA, keyB, sourceMatches = null) {
  const START_PTS = 500;
  const K_BASE = 32;
  const SCALE = 400;
  const MIN_PTS = 0;
  const MAX_PTS = 1000;
  const baseList = Array.isArray(sourceMatches) ? sourceMatches : (matchHistory || []);
  const chrono = [...baseList].sort((a, b) => matchChronoKey(a).localeCompare(matchChronoKey(b)));
  const ptsByKey = {};
  const byGame = {};

  chrono.forEach((m) => {
    const scoringType = getMatchScoringType(m);
    if (scoringType === 'coop') return;
    const rawPlayers = Array.isArray(m.players) ? m.players : [];
    const seen = new Set();
    const participants = [];
    rawPlayers.forEach((p) => {
      const clean = String(p.name || '').trim();
      const k = normName(clean);
      if (!k || seen.has(k)) return;
      seen.add(k);
      participants.push({
        key: k,
        name: clean,
        score: (p.score !== null && p.score !== undefined && p.score !== '' && !isNaN(p.score)) ? Number(p.score) : null,
        rank: Number(p.rank) || 99,
        winner: Boolean(p.winner),
      });
    });
    if (participants.length < 2) return;

    const g = getGameById(m.gameId);
    const weightInfo = getGameWeightInfo(g);
    const N = participants.length;
    const isPoints = scoringType === 'points';
    const isLowestWins = Boolean(g.lowestWins);
    const isSpecial = isFourMermaidsMatch(m);

    const beforeMap = {};
    const deltaMap = {};
    participants.forEach((p) => {
      if (ptsByKey[p.key] === undefined) ptsByKey[p.key] = START_PTS;
      beforeMap[p.key] = ptsByKey[p.key];
      deltaMap[p.key] = 0;
    });

    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) {
        const pi = participants[i];
        const pj = participants[j];
        let sI = null;
        let marginMult = 1.0;

        if (pi.winner !== pj.winner) {
          sI = pi.winner ? 1 : 0;
          if (isPoints && !isSpecial && pi.score !== null && pj.score !== null && pi.score !== pj.score) {
            const agrees = isLowestWins
              ? (pi.winner ? pi.score < pj.score : pj.score < pi.score)
              : (pi.winner ? pi.score > pj.score : pj.score > pi.score);
            if (agrees) {
              const relDiff = Math.min(1, Math.abs(pi.score - pj.score) / Math.max(Math.abs(pi.score), Math.abs(pj.score), 10));
              marginMult = 0.75 + 0.50 * Math.min(1, relDiff / 0.40);
            }
          }
        } else if (isPoints && !isSpecial && pi.score !== null && pj.score !== null && pi.score !== pj.score) {
          sI = (isLowestWins ? pi.score < pj.score : pi.score > pj.score) ? 1 : 0;
          const relDiff = Math.min(1, Math.abs(pi.score - pj.score) / Math.max(Math.abs(pi.score), Math.abs(pj.score), 10));
          marginMult = 0.75 + 0.50 * Math.min(1, relDiff / 0.40);
        } else if (pi.rank !== pj.rank) {
          sI = pi.rank < pj.rank ? 1 : 0;
        } else if (!pi.winner && !pj.winner && (scoringType === 'winner_only' || isSpecial)) {
          continue;
        } else {
          sI = 0.5;
        }

        const rI = beforeMap[pi.key];
        const rJ = beforeMap[pj.key];
        const eI = 1 / (1 + Math.pow(10, (rJ - rI) / SCALE));
        const pairDelta = (K_BASE / (N - 1)) * weightInfo.mult * marginMult * (sI - eI);
        deltaMap[pi.key] += pairDelta;
        deltaMap[pj.key] -= pairDelta;

        if (targetMatchIdsSet.has(m.id)) {
          const isPairAB = (pi.key === keyA && pj.key === keyB) || (pi.key === keyB && pj.key === keyA);
          if (isPairAB) {
            const intPairDelta = Math.sign(pairDelta) * Math.round(Math.abs(pairDelta));
            const deltaForA = pi.key === keyA ? intPairDelta : -intPairDelta;
            if (!byGame[m.gameId]) {
              byGame[m.gameId] = {
                gameId: m.gameId,
                gameName: m.gameName || g.name,
                weightLabel: weightInfo.label,
                weightHint: weightInfo.hint,
                gainA: 0,
                gainB: 0,
                netA: 0,
                duels: 0,
              };
            }
            const bucket = byGame[m.gameId];
            bucket.duels += 1;
            bucket.netA += deltaForA;
            if (deltaForA > 0) bucket.gainA += deltaForA;
            else if (deltaForA < 0) bucket.gainB += Math.abs(deltaForA);
          }
        }
      }
    }

    participants.forEach((p) => {
      ptsByKey[p.key] = Math.max(MIN_PTS, Math.min(MAX_PTS, beforeMap[p.key] + Math.round(deltaMap[p.key])));
    });
  });

  return byGame;
}

function capVsWaveSideItems(items, maxVisible = 5) {
  const clean = (items || []).filter((it) => it.value > 0).sort((a, b) => (b.value - a.value) || a.label.localeCompare(b.label, 'es'));
  if (clean.length <= maxVisible) return clean;
  const top = clean.slice(0, maxVisible - 1);
  const rest = clean.slice(maxVisible - 1);
  const restVal = rest.reduce((s, x) => s + x.value, 0);
  const restNames = rest.slice(0, 3).map((x) => x.label).join(', ');
  const restBadge = rest[0]?.badgePrefix ? `${rest[0].badgePrefix}${Math.round(restVal)}` : String(Math.round(restVal));
  top.push({
    key: `other_${rest.length}`,
    label: `Otros (${rest.length})`,
    value: restVal,
    badge: restBadge,
    focusTitle: `Otros ${rest.length} bloques`,
    focusStat: `${restNames}${rest.length > 3 ? '…' : ''}`,
    isOther: true,
  });
  return top;
}

function computeVsWaveModel(subset, pCtx, gameObj, requestedMetric = 'wins') {
  const keyA = pCtx.keyA;
  const keyB = pCtx.keyB;
  const nameA = pCtx.playerA;
  const nameB = pCtx.playerB;

  const sharedComp = [];
  (subset || []).forEach((m) => {
    if (getMatchScoringType(m) === 'coop') return;
    const h2h = evaluateHeadToHeadMatch(m, keyA, keyB);
    if (!h2h || h2h.kind !== 'duel') return;
    if (h2h.outcome === 'A' || h2h.outcome === 'B' || h2h.outcome === 'tie') {
      sharedComp.push({ match: m, h2h });
    }
  });

  if (sharedComp.length === 0) return null;

  const decidedComp = sharedComp.filter((x) => x.h2h.outcome === 'A' || x.h2h.outcome === 'B');
  const buildResult = ({ metricId, metricsList, leftItemsRaw, rightItemsRaw, unitShort, majorityMode = 'wins', caption = '' }) => {
    const leftCapped = capVsWaveSideItems(leftItemsRaw, 5);
    const rightCapped = capVsWaveSideItems(rightItemsRaw, 5);
    const leftTotal = leftCapped.reduce((s, x) => s + x.value, 0);
    const rightTotal = rightCapped.reduce((s, x) => s + x.value, 0);
    const grandTotal = leftTotal + rightTotal;
    if (grandTotal <= 0) return null;

    const leftPct = Math.round((leftTotal / grandTotal) * 100);
    const rightPct = 100 - leftPct;
    const exactLeftPct = (leftTotal / grandTotal) * 100;

    const profA = getPlayerProfile(nameA);
    const profB = getPlayerProfile(nameB);
    const pal = buildVsNeonPalettes(profA.color, profB.color, leftCapped.length, rightCapped.length);
    const hasBoth = leftCapped.length > 0 && rightCapped.length > 0;

    // Sin huecos ni cortes: tramos 100% continuos desde el borde hasta la frontera exacta
    const buildContinuousSegments = (list, side, startOffset, availSpan, paletteArr) => {
      const sideSum = list.reduce((s, x) => s + x.value, 0) || 1;
      let cursor = startOffset;
      return list.map((it, idx) => {
        const span = (it.value / sideSum) * availSpan;
        const segStart = cursor;
        const segEnd = idx === list.length - 1 ? Math.min(100, startOffset + availSpan) : Math.min(100, cursor + span);
        cursor = segEnd;
        const pctOfAll = Math.round((it.value / grandTotal) * 100);
        const shade = paletteArr[idx % paletteArr.length];
        return {
          id: `${side}_${it.key}`,
          side,
          key: it.key,
          label: it.label,
          value: it.value,
          badge: it.badge || String(Math.round(it.value)),
          focusTitle: it.focusTitle || it.label,
          focusStat: it.focusStat || `${it.badge || Math.round(it.value)} (${pctOfAll}%)`,
          pctOfAll,
          color: shade.color,
          textColor: shade.textColor,
          startPct: segStart,
          endPct: segEnd,
        };
      });
    };

    const leftSegments = leftCapped.length > 0
      ? buildContinuousSegments(leftCapped, 'A', 0, exactLeftPct, pal.left)
      : [];

    // B entra en espejo: su bloque #1 (tono más profundo) en el extremo derecho,
    // aclarándose suavemente hacia el centro donde choca con A
    const rightOrderedForWave = [...rightCapped].reverse();
    const rightPalForWave = rightCapped.map((_, i) => pal.right[i % pal.right.length]).reverse();
    const rightWaveSegs = rightOrderedForWave.length > 0
      ? buildContinuousSegments(rightOrderedForWave, 'B', exactLeftPct, Math.max(0, 100 - exactLeftPct), rightPalForWave)
      : [];
    const rightSegments = [...rightWaveSegs].reverse();

    const majorityVal = majorityMode === 'wins'
      ? `${Math.floor(grandTotal / 2) + 1}V`
      : '50%';

    return {
      metricId,
      metricsList,
      leftTotal: Math.round(leftTotal),
      rightTotal: Math.round(rightTotal),
      grandTotal: Math.round(grandTotal),
      leftPct,
      rightPct,
      exactLeftPct,
      unitShort,
      majorityVal,
      caption,
      mainColorA: pal.mainA,
      mainColorB: pal.mainB,
      glowColorA: pal.glowA,
      glowColorB: pal.glowB,
      glowRgbA: pal.glowRgbA,
      glowRgbB: pal.glowRgbB,
      leftSegments,
      rightSegments,
      allWaveSegments: [...leftSegments, ...rightWaveSegs],
      hasBoth,
    };
  };

  // ==================== 1. VISTA GLOBAL (TODA LA LUDOTECA): VICTORIAS · ELO · PESO ====================
  if (!gameObj) {
    const globalMetrics = [
      { id: 'wins', label: 'Victorias' },
      { id: 'elo', label: 'Elo' },
      { id: 'weight', label: 'Peso' },
    ];
    const activeId = globalMetrics.some((m) => m.id === requestedMetric) ? requestedMetric : 'wins';

    if (activeId === 'elo') {
      const idSet = new Set(sharedComp.map((x) => x.match.id));
      const duelOnlyShared = sharedComp.map(({ match }) => ({
        ...match,
        players: (match.players || []).filter((p) => {
          const pk = normName(p.name);
          return pk === keyA || pk === keyB;
        }),
      })).filter((m) => m.players.length >= 2);
      const eloByGame = computePairwiseEloBetweenPlayers(idSet, keyA, keyB, duelOnlyShared);
      const leftRaw = [];
      const rightRaw = [];
      let totalNetA = 0;
      Object.values(eloByGame).forEach((eg) => {
        const gA = Math.round(eg.gainA);
        const gB = Math.round(eg.gainB);
        const net = Math.round(eg.netA);
        totalNetA += net;
        const shortName = getCompactGameNameById(eg.gameId, eg.gameName);
        if (net > 0) {
          const histPart = gB > 0 ? ` (+${gA} / -${gB})` : ` (${eg.duels} ${eg.duels === 1 ? 'duelo' : 'duelos'})`;
          leftRaw.push({
            key: eg.gameId,
            label: shortName,
            value: net,
            badge: `+${net}`,
            badgePrefix: '+',
            focusTitle: `${shortName} (${eg.weightLabel})`,
            focusStat: `${nameA} +${net} neto${histPart}`,
          });
        } else if (net < 0) {
          const absNet = Math.abs(net);
          const histPart = gA > 0 ? ` (+${gB} / -${gA})` : ` (${eg.duels} ${eg.duels === 1 ? 'duelo' : 'duelos'})`;
          rightRaw.push({
            key: eg.gameId,
            label: shortName,
            value: absNet,
            badge: `+${absNet}`,
            badgePrefix: '+',
            focusTitle: `${shortName} (${eg.weightLabel})`,
            focusStat: `${nameB} +${absNet} neto${histPart}`,
          });
        }
      });
      const captionNet = totalNetA > 0
        ? `Balance neto: ${nameA} +${totalNetA} · toca para aislar`
        : totalNetA < 0
          ? `Balance neto: ${nameB} +${Math.abs(totalNetA)} · toca para aislar`
          : 'Balance neto: Empate · toca para aislar';
      const builtElo = buildResult({
        metricId: 'elo',
        metricsList: globalMetrics,
        leftItemsRaw: leftRaw,
        rightItemsRaw: rightRaw,
        unitShort: 'pts',
        majorityMode: 'pct',
        caption: captionNet,
      });
      if (builtElo) return builtElo;
    }

    if (activeId === 'weight') {
      const tiers = {
        heavy:  { key: 'heavy',  label: 'Estrategia', hint: '×1.35', wA: 0, wB: 0 },
        medium: { key: 'medium', label: 'Medio',      hint: '×1.0',  wA: 0, wB: 0 },
        light:  { key: 'light',  label: 'Ligero',     hint: '×0.75', wA: 0, wB: 0 },
      };
      decidedComp.forEach(({ match, h2h }) => {
        const wk = getGameWeightKey(getGameById(match.gameId));
        const t = tiers[wk] || tiers.medium;
        if (h2h.outcome === 'A') t.wA += 1;
        else if (h2h.outcome === 'B') t.wB += 1;
      });
      const leftRaw = [];
      const rightRaw = [];
      Object.values(tiers).forEach((t) => {
        const tot = t.wA + t.wB;
        if (t.wA > 0) {
          leftRaw.push({
            key: t.key,
            label: t.label,
            value: t.wA,
            badge: String(t.wA),
            focusTitle: `${t.label} (${t.hint})`,
            focusStat: `${nameA} ${t.wA}–${t.wB} ${nameB} (${Math.round((t.wA / Math.max(1, tot)) * 100)}%)`,
          });
        }
        if (t.wB > 0) {
          rightRaw.push({
            key: t.key,
            label: t.label,
            value: t.wB,
            badge: String(t.wB),
            focusTitle: `${t.label} (${t.hint})`,
            focusStat: `${nameB} ${t.wB}–${t.wA} ${nameA} (${Math.round((t.wB / Math.max(1, tot)) * 100)}%)`,
          });
        }
      });
      const builtWeight = buildResult({
        metricId: 'weight',
        metricsList: globalMetrics,
        leftItemsRaw: leftRaw,
        rightItemsRaw: rightRaw,
        unitShort: 'V',
        majorityMode: 'wins',
        caption: 'Dominio por peso · toca para aislar',
      });
      if (builtWeight) return builtWeight;
    }

    // Default global: Victorias por juego
    const byGame = {};
    decidedComp.forEach(({ match, h2h }) => {
      const g = getGameById(match.gameId);
      if (!byGame[match.gameId]) {
        byGame[match.gameId] = { game: g, wA: 0, wB: 0, scoresA: [], scoresB: [] };
      }
      const b = byGame[match.gameId];
      if (h2h.outcome === 'A') b.wA += 1;
      else if (h2h.outcome === 'B') b.wB += 1;
      if (h2h.pA?.score !== null && h2h.pA?.score !== undefined && !isNaN(h2h.pA.score)) b.scoresA.push(Number(h2h.pA.score));
      if (h2h.pB?.score !== null && h2h.pB?.score !== undefined && !isNaN(h2h.pB.score)) b.scoresB.push(Number(h2h.pB.score));
    });
    const leftRaw = [];
    const rightRaw = [];
    Object.values(byGame).forEach((b) => {
      const shortName = getCompactGameName(b.game);
      const avgPart = b.scoresA.length > 0 && b.scoresB.length > 0
        ? ` · Med. ${(b.scoresA.reduce((s, v) => s + v, 0) / b.scoresA.length).toFixed(0)} vs ${(b.scoresB.reduce((s, v) => s + v, 0) / b.scoresB.length).toFixed(0)}`
        : '';
      if (b.wA > 0) {
        leftRaw.push({
          key: b.game.id,
          label: shortName,
          value: b.wA,
          badge: String(b.wA),
          focusTitle: shortName,
          focusStat: `${nameA} ${b.wA}–${b.wB} ${nameB}${avgPart}`,
        });
      }
      if (b.wB > 0) {
        rightRaw.push({
          key: b.game.id,
          label: shortName,
          value: b.wB,
          badge: String(b.wB),
          focusTitle: shortName,
          focusStat: `${nameB} ${b.wB}–${b.wA} ${nameA}${avgPart}`,
        });
      }
    });
    return buildResult({
      metricId: 'wins',
      metricsList: globalMetrics,
      leftItemsRaw: leftRaw,
      rightItemsRaw: rightRaw,
      unitShort: 'V',
      majorityMode: 'wins',
      caption: 'Victorias por juego · toca para aislar',
    });
  }

  // ==================== 2. VISTA 1 SOLO JUEGO: MÉTRICAS AUTOADAPTABLES CON DATOS REALES ====================
  const candidateBuilders = [];

  // A) Cómo gana / Variante
  const variantBuckets = {};
  let variantDecidedCount = 0;
  decidedComp.forEach(({ match, h2h }) => {
    let vLabel = String(match.meta?.winType || '').trim();
    if (!vLabel && gameObj.extraType === 'harmonies' && match.meta?.boardSide) {
      vLabel = match.meta.boardSide === 'B' ? 'Cara B · Islas' : 'Cara A · Río';
    } else if (!vLabel && gameObj.extraType === 'tfm' && match.meta?.map) {
      vLabel = String(match.meta.map);
    }
    if (!vLabel) return;
    variantDecidedCount += 1;
    const vk = vLabel.toLowerCase();
    if (!variantBuckets[vk]) variantBuckets[vk] = { key: vk, label: vLabel, wA: 0, wB: 0 };
    if (h2h.outcome === 'A') variantBuckets[vk].wA += 1;
    else if (h2h.outcome === 'B') variantBuckets[vk].wB += 1;
  });
  if (variantDecidedCount > 0) {
    candidateBuilders.push({
      id: 'winModes',
      label: gameObj.extraType === 'harmonies' ? 'Tablero' : gameObj.extraType === 'tfm' ? 'Mapa' : 'Cómo gana',
      build: (metricsList) => {
        const leftRaw = [];
        const rightRaw = [];
        Object.values(variantBuckets).forEach((vb) => {
          if (vb.wA > 0) leftRaw.push({ key: vb.key, label: vb.label, value: vb.wA, badge: String(vb.wA), focusTitle: vb.label, focusStat: `${nameA} ${vb.wA}–${vb.wB} ${nameB}` });
          if (vb.wB > 0) rightRaw.push({ key: vb.key, label: vb.label, value: vb.wB, badge: String(vb.wB), focusTitle: vb.label, focusStat: `${nameB} ${vb.wB}–${vb.wA} ${nameA}` });
        });
        return buildResult({ metricId: 'winModes', metricsList, leftItemsRaw: leftRaw, rightItemsRaw: rightRaw, unitShort: 'V', majorityMode: 'wins', caption: 'Condición de victoria · toca para aislar' });
      },
    });
  }

  // B) Margen de victoria
  const scoredDecided = decidedComp.filter(({ h2h }) =>
    h2h.pA?.score !== null && h2h.pA?.score !== undefined && !isNaN(h2h.pA.score)
    && h2h.pB?.score !== null && h2h.pB?.score !== undefined && !isNaN(h2h.pB.score)
    && Number(h2h.pA.score) !== Number(h2h.pB.score)
  );
  if (gameObj.scoringType === 'points' && scoredDecided.length > 0) {
    candidateBuilders.push({
      id: 'margin',
      label: 'Margen',
      build: (metricsList) => {
        const mBuckets = {
          wide:  { key: 'wide',  label: 'Holgada',       wA: 0, wB: 0, diffsA: [], diffsB: [] },
          clear: { key: 'clear', label: 'Clara',         wA: 0, wB: 0, diffsA: [], diffsB: [] },
          tight: { key: 'tight', label: 'Por la mínima', wA: 0, wB: 0, diffsA: [], diffsB: [] },
        };
        scoredDecided.forEach(({ h2h }) => {
          const sA = Number(h2h.pA.score);
          const sB = Number(h2h.pB.score);
          const diff = Math.abs(sA - sB);
          const rel = diff / Math.max(Math.abs(sA), Math.abs(sB), 10);
          const bk = rel >= 0.25 ? mBuckets.wide : rel >= 0.10 ? mBuckets.clear : mBuckets.tight;
          if (h2h.outcome === 'A') { bk.wA += 1; bk.diffsA.push(diff); }
          else if (h2h.outcome === 'B') { bk.wB += 1; bk.diffsB.push(diff); }
        });
        const leftRaw = [];
        const rightRaw = [];
        Object.values(mBuckets).forEach((bk) => {
          if (bk.wA > 0) {
            const avgD = Math.round(bk.diffsA.reduce((s, v) => s + v, 0) / bk.diffsA.length);
            leftRaw.push({ key: bk.key, label: bk.label, value: bk.wA, badge: String(bk.wA), focusTitle: bk.label, focusStat: `${nameA}: ${bk.wA}V (media +${avgD} pts)` });
          }
          if (bk.wB > 0) {
            const avgD = Math.round(bk.diffsB.reduce((s, v) => s + v, 0) / bk.diffsB.length);
            rightRaw.push({ key: bk.key, label: bk.label, value: bk.wB, badge: String(bk.wB), focusTitle: bk.label, focusStat: `${nameB}: ${bk.wB}V (media +${avgD} pts)` });
          }
        });
        return buildResult({ metricId: 'margin', metricsList, leftItemsRaw: leftRaw, rightItemsRaw: rightRaw, unitShort: 'V', majorityMode: 'wins', caption: 'Margen de victoria · toca para aislar' });
      },
    });
  }

  // C) Puntos recientes
  const scoredMatches = sharedComp.filter(({ h2h }) =>
    h2h.pA?.score !== null && h2h.pA?.score !== undefined && !isNaN(h2h.pA.score)
    && h2h.pB?.score !== null && h2h.pB?.score !== undefined && !isNaN(h2h.pB.score)
    && (Number(h2h.pA.score) > 0 || Number(h2h.pB.score) > 0)
  );
  if (gameObj.scoringType === 'points' && !gameObj.lowestWins && scoredMatches.length > 0) {
    candidateBuilders.push({
      id: 'points',
      label: 'Puntos',
      build: (metricsList) => {
        const recent = [...scoredMatches]
          .sort((a, b) => matchChronoKey(b.match).localeCompare(matchChronoKey(a.match)))
          .slice(0, 5);
        const leftRaw = [];
        const rightRaw = [];
        recent.forEach(({ match, h2h }, idx) => {
          const sA = Math.max(0, Number(h2h.pA.score) || 0);
          const sB = Math.max(0, Number(h2h.pB.score) || 0);
          const dLbl = formatDisplayDate(match.date, match.createdAtMs).replace(/\s+\d{4}$/, '');
          const mKey = `m${idx}_${match.id.slice(-4)}`;
          if (sA > 0) leftRaw.push({ key: mKey, label: dLbl, value: sA, badge: String(sA), focusTitle: dLbl, focusStat: `${nameA} ${sA} vs ${sB} ${nameB} pts` });
          if (sB > 0) rightRaw.push({ key: mKey, label: dLbl, value: sB, badge: String(sB), focusTitle: dLbl, focusStat: `${nameB} ${sB} vs ${sA} ${nameA} pts` });
        });
        return buildResult({ metricId: 'points', metricsList, leftItemsRaw: leftRaw, rightItemsRaw: rightRaw, unitShort: 'pts', majorityMode: 'pct', caption: `Últimas ${recent.length} partidas · toca para aislar` });
      },
    });
  }

  // D) Categorías (SOLO si existen partidas con breakdown de marcador en vivo)
  const breakdownMatches = sharedComp.filter(({ match }) => Array.isArray(match.meta?.breakdown) && match.meta.breakdown.length > 0);
  if (breakdownMatches.length > 0) {
    const catMap = {};
    breakdownMatches.forEach(({ match }) => {
      const bList = match.meta.breakdown;
      const bA = bList.find((x) => normName(x.jugador) === keyA);
      const bB = bList.find((x) => normName(x.jugador) === keyB);
      const extractCells = (b) => {
        if (!b) return [];
        if (Array.isArray(b.items) && b.items.length > 0) return b.items;
        return [
          { l: 'Árboles', v: b.arboles ?? 0 }, { l: 'Montañas', v: b.montanas ?? 0 },
          { l: 'Campos', v: b.campos ?? 0 },   { l: 'Edificios', v: b.edificios ?? 0 },
          { l: 'Agua', v: b.agua ?? 0 },       { l: 'Animales', v: b.animales ?? 0 },
          ...(b.espiritu ? [{ l: 'Espíritu', v: b.espiritu }] : []),
        ];
      };
      extractCells(bA).forEach((c) => {
        const v = Math.max(0, Number(c.v) || 0);
        if (!v) return;
        const ck = String(c.l).toLowerCase();
        if (!catMap[ck]) catMap[ck] = { key: ck, label: c.l, vA: 0, vB: 0 };
        catMap[ck].vA += v;
      });
      extractCells(bB).forEach((c) => {
        const v = Math.max(0, Number(c.v) || 0);
        if (!v) return;
        const ck = String(c.l).toLowerCase();
        if (!catMap[ck]) catMap[ck] = { key: ck, label: c.l, vA: 0, vB: 0 };
        catMap[ck].vB += v;
      });
    });
    if (Object.keys(catMap).length > 0) {
      candidateBuilders.push({
        id: 'categories',
        label: 'Categorías',
        build: (metricsList) => {
          const leftRaw = [];
          const rightRaw = [];
          Object.values(catMap).forEach((c) => {
            if (c.vA > 0) leftRaw.push({ key: c.key, label: c.label, value: c.vA, badge: String(c.vA), focusTitle: c.label, focusStat: `${nameA} ${c.vA} vs ${c.vB} ${nameB} pts` });
            if (c.vB > 0) rightRaw.push({ key: c.key, label: c.label, value: c.vB, badge: String(c.vB), focusTitle: c.label, focusStat: `${nameB} ${c.vB} vs ${c.vA} ${nameA} pts` });
          });
          return buildResult({ metricId: 'categories', metricsList, leftItemsRaw: leftRaw, rightItemsRaw: rightRaw, unitShort: 'pts', majorityMode: 'pct', caption: 'Puntos por categoría · toca para aislar' });
        },
      });
    }
  }

  // E) Por mesa (1v1 vs 3+)
  const has1v1 = decidedComp.some(({ match }) => (match.players || []).length === 2);
  const hasGroup = decidedComp.some(({ match }) => (match.players || []).length >= 3);
  if (has1v1 && hasGroup) {
    candidateBuilders.push({
      id: 'tableSize',
      label: 'Mesa',
      build: (metricsList) => {
        const tb = {
          duo:   { key: 'duo',   label: 'Duelo 1v1', wA: 0, wB: 0 },
          group: { key: 'group', label: 'Mesa 3+',   wA: 0, wB: 0 },
        };
        decidedComp.forEach(({ match, h2h }) => {
          const b = (match.players || []).length === 2 ? tb.duo : tb.group;
          if (h2h.outcome === 'A') b.wA += 1;
          else if (h2h.outcome === 'B') b.wB += 1;
        });
        const leftRaw = [];
        const rightRaw = [];
        Object.values(tb).forEach((b) => {
          if (b.wA > 0) leftRaw.push({ key: b.key, label: b.label, value: b.wA, badge: String(b.wA), focusTitle: b.label, focusStat: `${nameA} ${b.wA}–${b.wB} ${nameB}` });
          if (b.wB > 0) rightRaw.push({ key: b.key, label: b.label, value: b.wB, badge: String(b.wB), focusTitle: b.label, focusStat: `${nameB} ${b.wB}–${b.wA} ${nameA}` });
        });
        return buildResult({ metricId: 'tableSize', metricsList, leftItemsRaw: leftRaw, rightItemsRaw: rightRaw, unitShort: 'V', majorityMode: 'wins', caption: '1v1 frente a mesas de 3+ · toca para aislar' });
      },
    });
  }

  // F) Por mes
  if (decidedComp.length > 0) {
    candidateBuilders.push({
      id: 'months',
      label: 'Meses',
      build: (metricsList) => {
        const mMap = {};
        decidedComp.forEach(({ match, h2h }) => {
          const iso = normalizeDateToISO(match.date, match.createdAtMs);
          const mk = iso.slice(0, 7);
          const parts = mk.split('-');
          const mIdx = Math.max(0, Math.min(11, Number(parts[1]) - 1));
          const lbl = `${MONTHS_SHORT_ES[mIdx].charAt(0).toUpperCase() + MONTHS_SHORT_ES[mIdx].slice(1)} '${String(parts[0]).slice(-2)}`;
          if (!mMap[mk]) mMap[mk] = { key: mk, label: lbl, wA: 0, wB: 0 };
          if (h2h.outcome === 'A') mMap[mk].wA += 1;
          else if (h2h.outcome === 'B') mMap[mk].wB += 1;
        });
        const leftRaw = [];
        const rightRaw = [];
        Object.values(mMap).forEach((mb) => {
          if (mb.wA > 0) leftRaw.push({ key: mb.key, label: mb.label, value: mb.wA, badge: String(mb.wA), focusTitle: mb.label, focusStat: `${nameA} ${mb.wA}–${mb.wB} ${nameB}` });
          if (mb.wB > 0) rightRaw.push({ key: mb.key, label: mb.label, value: mb.wB, badge: String(mb.wB), focusTitle: mb.label, focusStat: `${nameB} ${mb.wB}–${mb.wA} ${nameA}` });
        });
        return buildResult({ metricId: 'months', metricsList, leftItemsRaw: leftRaw, rightItemsRaw: rightRaw, unitShort: 'V', majorityMode: 'wins', caption: 'Victorias por mes · toca para aislar' });
      },
    });
  }

  const finalCandidates = candidateBuilders.slice(0, 3);
  if (finalCandidates.length === 0) return null;
  const metricsList = finalCandidates.map((c) => ({ id: c.id, label: c.label }));
  const chosen = finalCandidates.find((c) => c.id === requestedMetric) || finalCandidates[0];
  return chosen.build(metricsList);
}

function renderVsPagerBarHtml(activeSlideIdx, rawColA, rawColB, deckLen = 3) {
  const total = Math.max(2, Number(deckLen) || 2);
  const idx = Math.max(0, Math.min(total - 1, Number(activeSlideIdx) || 0));
  const slideNames = total >= 3 ? ['Marcador', 'Pulso', 'Radar'] : ['Marcador', 'Pulso'];
  const dotColors = total >= 3 ? [rawColA, rawColB, '#34D399'] : [rawColA, rawColB];

  const leftHtml = idx > 0
    ? `<button type="button" data-action="step-vs-hero" data-delta="-1" class="hero-pager-btn btn-tap"><span>‹</span><span>${slideNames[idx - 1]}</span></button>`
    : `<span class="text-[10px] font-bold text-white/40 tabular-nums pl-1">1 / ${total}</span>`;

  const rightHtml = idx < total - 1
    ? `<button type="button" data-action="step-vs-hero" data-delta="1" class="hero-pager-btn btn-tap"><span>${slideNames[idx + 1]}</span><span>›</span></button>`
    : `<span class="text-[10px] font-bold text-white/40 tabular-nums pr-1">${total} / ${total}</span>`;

  return `
    <div class="hero-pager-bar relative z-10">
      <div class="hero-pager-side is-left">${leftHtml}</div>
      <div class="hero-pager-dots" role="tablist" aria-label="Cambiar vista del Cara a Cara">
        ${slideNames.map((lbl, i) => `
          <button type="button" data-action="jump-vs-hero" data-idx="${i}" aria-label="${esc(lbl)}"
            class="hero-pager-dot ${idx === i ? 'is-active' : ''}"
            style="${idx === i ? `--dot-col:${dotColors[i]};` : ''}"></button>
        `).join('')}
      </div>
      <div class="hero-pager-side is-right">${rightHtml}</div>
    </div>
  `;
}

// =========================================================================
// DIAGRAMA RADAR COMPARATIVO (SLIDE 3 DEL CARA A CARA EN STATS VS)
// =========================================================================
function computeVsRadarModel(subset, pCtx, gameObj) {
  const keyA = pCtx.keyA;
  const keyB = pCtx.keyB;
  const nameA = pCtx.playerA;
  const nameB = pCtx.playerB;

  const sharedComp = [];
  (subset || []).forEach((m) => {
    if (getMatchScoringType(m) === 'coop') return;
    const h2h = evaluateHeadToHeadMatch(m, keyA, keyB);
    if (!h2h || h2h.kind !== 'duel') return;
    if (h2h.outcome === 'A' || h2h.outcome === 'B' || h2h.outcome === 'tie') {
      sharedComp.push({ match: m, h2h, chrono: matchChronoKey(m) });
    }
  });
  if (sharedComp.length === 0) return null;
  sharedComp.sort((a, b) => a.chrono.localeCompare(b.chrono));

  const profA = getPlayerProfile(nameA);
  const profB = getPlayerProfile(nameB);
  const pal = buildVsNeonPalettes(profA.color, profB.color, 1, 1);

  let winsA = 0, winsB = 0, ties = 0;
  let curA = 0, curB = 0, bestA = 0, bestB = 0;
  let stratNumA = 0, stratNumB = 0, stratDen = 0;
  const byGame = {};
  const scoresA = [], scoresB = [];
  let tightA = 0, tightB = 0, wideA = 0, wideB = 0;

  sharedComp.forEach(({ match, h2h }) => {
    const g = getGameById(match.gameId);
    const wKey = getGameWeightKey(g);
    const wMult = wKey === 'heavy' ? 1.35 : (wKey === 'medium' ? 1.0 : 0);

    if (h2h.outcome === 'A') {
      winsA++; curA++; curB = 0; if (curA > bestA) bestA = curA;
    } else if (h2h.outcome === 'B') {
      winsB++; curB++; curA = 0; if (curB > bestB) bestB = curB;
    } else {
      ties++; curA = 0; curB = 0;
    }

    if (wMult > 0 && (h2h.outcome === 'A' || h2h.outcome === 'B')) {
      stratDen += wMult;
      if (h2h.outcome === 'A') stratNumA += wMult;
      else stratNumB += wMult;
    }

    if (!byGame[match.gameId]) byGame[match.gameId] = { wA: 0, wB: 0, ties: 0 };
    if (h2h.outcome === 'A') byGame[match.gameId].wA++;
    else if (h2h.outcome === 'B') byGame[match.gameId].wB++;
    else byGame[match.gameId].ties++;

    const sA = h2h.pA?.score;
    const sB = h2h.pB?.score;
    if (sA !== null && sA !== undefined && sA !== '' && !isNaN(sA)) scoresA.push(Number(sA));
    if (sB !== null && sB !== undefined && sB !== '' && !isNaN(sB)) scoresB.push(Number(sB));
    if (sA !== null && sA !== undefined && !isNaN(sA) && sB !== null && sB !== undefined && !isNaN(sB) && Number(sA) !== Number(sB)) {
      const rel = Math.abs(Number(sA) - Number(sB)) / Math.max(Math.abs(Number(sA)), Math.abs(Number(sB)), 10);
      if (rel >= 0.20) {
        if (h2h.outcome === 'A') wideA++;
        else if (h2h.outcome === 'B') wideB++;
      } else {
        if (h2h.outcome === 'A') tightA++;
        else if (h2h.outcome === 'B') tightB++;
      }
    }
  });

  // 1) Victoria (Top)
  const totalDec = winsA + winsB;
  const vicA = totalDec > 0 ? Math.round((winsA / totalDec) * 100) : 50;
  const vicB = totalDec > 0 ? (100 - vicA) : 50;

  // 3) Momento (Bottom): 60% últimos 5 cruces + 40% mejor racha relativa
  const last5 = sharedComp.slice(-5);
  let fA = 0, fB = 0;
  last5.forEach(({ h2h }) => {
    if (h2h.outcome === 'A') fA += 1;
    else if (h2h.outcome === 'B') fB += 1;
    else { fA += 0.5; fB += 0.5; }
  });
  const formPctA = last5.length > 0 ? (fA / last5.length) * 100 : 50;
  const formPctB = last5.length > 0 ? (fB / last5.length) * 100 : 50;
  const maxBest = Math.max(1, bestA, bestB);
  const momA = Math.round(formPctA * 0.60 + (bestA / maxBest) * 100 * 0.40);
  const momB = Math.round(formPctB * 0.60 + (bestB / maxBest) * 100 * 0.40);
  const last5WinsA = last5.filter((x) => x.h2h.outcome === 'A').length;
  const last5WinsB = last5.filter((x) => x.h2h.outcome === 'B').length;

  const axes = [];

  // Top: Victoria
  axes.push({
    id: 'victory',
    label: 'Victoria',
    scoreA: vicA,
    scoreB: vicB,
    shortA: `${vicA}%`,
    shortB: `${vicB}%`,
    statA: `${vicA}% (${winsA}V)`,
    statB: `${vicB}% (${winsB}V)`,
  });

  if (!gameObj) {
    // Right: Estrategia (juegos Medios + Pesados, con fallback a peso general si solo hay ligeros)
    const hasStrat = stratDen > 0;
    const stA = hasStrat ? Math.round((stratNumA / stratDen) * 100) : vicA;
    const stB = hasStrat ? (100 - stA) : vicB;
    axes.push({
      id: 'strategy',
      label: 'Estrategia',
      scoreA: stA,
      scoreB: stB,
      shortA: `${stA}%`,
      shortB: `${stB}%`,
      statA: hasStrat ? `${stA}% peso` : `${stA}%`,
      statB: hasStrat ? `${stB}% peso` : `${stB}%`,
    });

    // Bottom: Momento
    axes.push({
      id: 'momentum',
      label: 'Momento',
      scoreA: momA,
      scoreB: momB,
      shortA: `${momA}`,
      shortB: `${momB}`,
      statA: `${last5WinsA}/${last5.length} rec. · R${bestA}`,
      statB: `${last5WinsB}/${last5.length} rec. · R${bestB}`,
    });

    // Left: Versatilidad (juegos distintos donde domina el cara a cara)
    const gameList = Object.values(byGame);
    const nGames = Math.max(1, gameList.length);
    let domA = 0, domB = 0, leadPtsA = 0, leadPtsB = 0;
    gameList.forEach((gb) => {
      if (gb.wA > gb.wB) { domA++; leadPtsA += 1; }
      else if (gb.wB > gb.wA) { domB++; leadPtsB += 1; }
      else { leadPtsA += 0.5; leadPtsB += 0.5; }
    });
    const verA = Math.round((leadPtsA / nGames) * 100);
    const verB = Math.round((leadPtsB / nGames) * 100);
    axes.push({
      id: 'versatility',
      label: 'Versatilidad',
      scoreA: verA,
      scoreB: verB,
      shortA: `${domA}`,
      shortB: `${domB}`,
      statA: `${domA}/${gameList.length} juegos`,
      statB: `${domB}/${gameList.length} juegos`,
    });
  } else {
    // Vista de 1 solo juego: Right = Puntuación (o Elo)
    if (gameObj.scoringType === 'points' && scoresA.length > 0 && scoresB.length > 0) {
      const avgA = scoresA.reduce((s, v) => s + v, 0) / scoresA.length;
      const avgB = scoresB.reduce((s, v) => s + v, 0) / scoresB.length;
      const maxAvg = Math.max(1, Math.abs(avgA), Math.abs(avgB));
      let scA, scB;
      if (gameObj.lowestWins) {
        const minAvg = Math.max(1, Math.min(avgA, avgB));
        scA = avgA > 0 ? Math.round((minAvg / avgA) * 100) : 100;
        scB = avgB > 0 ? Math.round((minAvg / avgB) * 100) : 100;
      } else {
        scA = Math.max(0, Math.round((avgA / maxAvg) * 100));
        scB = Math.max(0, Math.round((avgB / maxAvg) * 100));
      }
      axes.push({
        id: 'scoring',
        label: 'Puntuación',
        scoreA: scA,
        scoreB: scB,
        shortA: `${Math.round(avgA)}`,
        shortB: `${Math.round(avgB)}`,
        statA: `Med. ${avgA.toFixed(1)}`,
        statB: `Med. ${avgB.toFixed(1)}`,
      });
    } else {
      const idSet = new Set(sharedComp.map((x) => x.match.id));
      const duelOnly = sharedComp.map(({ match }) => ({
        ...match,
        players: (match.players || []).filter((p) => { const pk = normName(p.name); return pk === keyA || pk === keyB; }),
      })).filter((m) => m.players.length >= 2);
      const eMap = computePairwiseEloBetweenPlayers(idSet, keyA, keyB, duelOnly);
      const gE = eMap[gameObj.id] || { gainA: 0, gainB: 0 };
      const sumE = gE.gainA + gE.gainB;
      const ePctA = sumE > 0 ? Math.round((gE.gainA / sumE) * 100) : 50;
      const ePctB = sumE > 0 ? (100 - ePctA) : 50;
      axes.push({
        id: 'elo',
        label: 'Elo',
        scoreA: ePctA,
        scoreB: ePctB,
        shortA: `+${Math.round(gE.gainA)}`,
        shortB: `+${Math.round(gE.gainB)}`,
        statA: `+${Math.round(gE.gainA)} pts`,
        statB: `+${Math.round(gE.gainB)} pts`,
      });
    }

    // Bottom: Momento
    axes.push({
      id: 'momentum',
      label: 'Momento',
      scoreA: momA,
      scoreB: momB,
      shortA: `${momA}`,
      shortB: `${momB}`,
      statA: `${last5WinsA}/${last5.length} rec. · R${bestA}`,
      statB: `${last5WinsB}/${last5.length} rec. · R${bestB}`,
    });

    // Left: Insignias en este juego (con fallback a Dominio si no hay insignias)
    const bData = computeAllBadges(subset, pCtx);
    const sec = (bData.gameSections || []).find((s) => s.game.id === gameObj.id);
    let mA = 0, mB = 0;
    if (sec) {
      (sec.badges || []).forEach((b) => {
        if (b.isTeamBadge) return;
        (b.holders || []).forEach((nm) => {
          if (normName(nm) === keyA) mA++;
          else if (normName(nm) === keyB) mB++;
        });
      });
    }
    if (mA + mB > 0) {
      const mTot = mA + mB;
      axes.push({
        id: 'badges',
        label: 'Insignias',
        scoreA: Math.round((mA / mTot) * 100),
        scoreB: Math.round((mB / mTot) * 100),
        shortA: `${mA}`,
        shortB: `${mB}`,
        statA: `${mA} med.`,
        statB: `${mB} med.`,
      });
    } else {
      const wSum = wideA + wideB + tightA + tightB;
      const mPctA = wSum > 0 ? Math.round(((wideA * 1.2 + tightA) / Math.max(1, (wideA + wideB) * 1.2 + tightA + tightB)) * 100) : vicA;
      const mPctB = wSum > 0 ? (100 - mPctA) : vicB;
      axes.push({
        id: 'margin',
        label: 'Dominio',
        scoreA: mPctA,
        scoreB: mPctB,
        shortA: `${mPctA}%`,
        shortB: `${mPctB}%`,
        statA: `${wideA} holg.`,
        statB: `${wideB} holg.`,
      });
    }
  }

  let axesWonA = 0;
  let axesWonB = 0;
  axes.forEach((ax) => {
    if (ax.scoreA > ax.scoreB) axesWonA++;
    else if (ax.scoreB > ax.scoreA) axesWonB++;
  });
  const avgA = Math.round(axes.reduce((s, a) => s + a.scoreA, 0) / Math.max(1, axes.length));
  const avgB = Math.round(axes.reduce((s, a) => s + a.scoreB, 0) / Math.max(1, axes.length));
  const totalAvg = Math.max(1, avgA + avgB);
  const railLeftPct = Math.max(12, Math.min(88, (avgA / totalAvg) * 100));

  return {
    axes, // [0: Top, 1: Right, 2: Bottom, 3: Left]
    colA: pal.mainA,
    colB: pal.mainB,
    glowA: pal.glowA,
    glowB: pal.glowB,
    rawA: profA.color,
    rawB: profB.color,
    avgA,
    avgB,
    axesWonA,
    axesWonB,
    railLeftPct,
    totalDuels: sharedComp.length,
  };
}

function renderVsRadarSlideHtml(radar, pCtx, gameObj, animCls) {
  const activeAxisId = String(uiState.vsRadarAxis || '');
  const activeAxis = activeAxisId ? radar.axes.find((a) => a.id === activeAxisId) : null;

  // Geometría proporcional de precisión (SVG 326x172, rombo centrado R=72)
  const cx = 163;
  const cy = 86;
  const R = 72;
  const dirs = [
    [0, -1], // 0: Top
    [1, 0],  // 1: Right
    [0, 1],  // 2: Bottom
    [-1, 0], // 3: Left
  ];

  // Escala visual suave con suelo mínimo (14%) para silueta equilibrada
  const toRadius = (pct) => {
    const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
    const eff = clamped === 0 ? 11 : (17 + (clamped / 100) * 83);
    return (eff / 100) * R;
  };

  const makeRingPoints = (frac) =>
    dirs.map(([dx, dy]) => `${(cx + dx * R * frac).toFixed(1)},${(cy + dy * R * frac).toFixed(1)}`).join(' ');

  const ptsA = radar.axes.map((ax, i) => {
    const r = toRadius(ax.scoreA);
    return { x: cx + dirs[i][0] * r, y: cy + dirs[i][1] * r, ax };
  });
  const ptsB = radar.axes.map((ax, i) => {
    const r = toRadius(ax.scoreB);
    return { x: cx + dirs[i][0] * r, y: cy + dirs[i][1] * r, ax };
  });

  const polyA = ptsA.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const polyB = ptsB.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const activeIdx = activeAxis ? radar.axes.indexOf(activeAxis) : -1;

  const uid = `vsrad_${radar.avgA}_${radar.avgB}_${radar.totalDuels}`;
  const leftRailPct = radar.railLeftPct;
  const rightRailPct = 100 - leftRailPct;
  const leaderDotColor = radar.avgB > radar.avgA ? radar.colB : radar.colA;
  const pillPosClasses = ['is-top', 'is-right', 'is-bottom', 'is-left'];

  return `
    <div data-vs-hero-swipe data-deck-len="3"
      class="vs-duel-hero vs-pulse-hero stats-hero-swipe rounded-[18px] p-4 sm:p-5 text-white ${animCls}">

      <!-- Barra superior de dominio proporcional (coherente con Pulso del Duelo) -->
      <div class="vs-pulse-top-rail" aria-hidden="true">
        <span style="width:${leftRailPct.toFixed(1)}%; background:${radar.colA};"></span>
        <span style="width:${rightRailPct.toFixed(1)}%; background:${radar.colB};"></span>
      </div>

      <!-- Cabecera técnica + marcador de ejes -->
      <div class="flex items-center justify-between gap-2 mb-2.5 relative z-10">
        ${gameObj ? `
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-5 h-5 rounded-md flex items-center justify-center shrink-0 text-white" style="background:${gameObj.color};">
              ${gameIconSvg(gameObj.icon, 'w-3 h-3')}
            </span>
            <span class="font-display text-xs font-extrabold text-white truncate">${esc(getCompactGameName(gameObj))}</span>
          </div>
        ` : `
          <span class="inline-flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/55 font-mono-num shrink-0">
            <span class="w-1.5 h-1.5 rounded-full shrink-0" style="background:${leaderDotColor};"></span>
            <span>PERFIL DEL DUELO</span>
          </span>
        `}
        <span class="vs-radar-axes-badge font-mono-num shrink-0">
          <span style="color:${radar.colA};">${radar.axesWonA}</span>
          <span class="text-white/35">–</span>
          <span style="color:${radar.colB};">${radar.axesWonB}</span>
          <span class="text-white/45 ml-0.5">ejes</span>
        </span>
      </div>

      <!-- Tira enfrentada de jugadores con índice global de perfil -->
      <div class="flex items-center justify-between gap-2 pb-2.5 border-b border-white/[0.08] relative z-10">
        <div class="flex items-center gap-2 min-w-0">
          ${renderPlayerAvatarHtml(pCtx.playerA, 'w-6 h-6 text-[9px] ring-1 ring-white/25')}
          <div class="min-w-0 leading-tight">
            <div class="text-xs font-extrabold text-white truncate">${esc(pCtx.playerA)}</div>
            <div class="font-mono-num text-[9.5px] font-bold" style="color:${radar.colA};">Índice ${radar.avgA}</div>
          </div>
        </div>
        <div class="flex items-center justify-end gap-2 min-w-0 text-right">
          <div class="min-w-0 leading-tight">
            <div class="text-xs font-extrabold text-white truncate">${esc(pCtx.playerB)}</div>
            <div class="font-mono-num text-[9.5px] font-bold" style="color:${radar.colB};">Índice ${radar.avgB}</div>
          </div>
          ${renderPlayerAvatarHtml(pCtx.playerB, 'w-6 h-6 text-[9px] ring-1 ring-white/25')}
        </div>
      </div>

      <!-- Escenario Radar con dial radial y 4 etiquetas de telemetría -->
      <div class="vs-radar-stage relative z-10">
        <svg class="vs-radar-svg" viewBox="0 0 326 172" role="img" aria-label="Diagrama radar comparativo del duelo">
          <defs>
            <radialGradient id="${uid}_dial" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stop-color="rgba(255,255,255,0.065)" />
              <stop offset="100%" stop-color="rgba(255,255,255,0.008)" />
            </radialGradient>
            <linearGradient id="${uid}_fillA" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="${radar.colA}" stop-opacity="0.34" />
              <stop offset="100%" stop-color="${radar.glowA}" stop-opacity="0.09" />
            </linearGradient>
            <linearGradient id="${uid}_fillB" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${radar.colB}" stop-opacity="0.34" />
              <stop offset="100%" stop-color="${radar.glowB}" stop-opacity="0.09" />
            </linearGradient>
          </defs>

          <!-- Placa sutil de dial interior -->
          <polygon points="${makeRingPoints(1)}" fill="url(#${uid}_dial)" stroke="rgba(255,255,255,0.19)" stroke-width="1" />

          <!-- Anillos concéntricos -->
          <polygon points="${makeRingPoints(0.75)}" fill="none" stroke="rgba(255,255,255,0.065)" stroke-width="1" />
          <polygon points="${makeRingPoints(0.50)}" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="1" stroke-dasharray="2.5 2.5" />
          <polygon points="${makeRingPoints(0.25)}" fill="none" stroke="rgba(255,255,255,0.065)" stroke-width="1" />

          <!-- Ejes cardinales + marcas en las 4 puntas -->
          <line x1="${cx}" y1="${cy - R}" x2="${cx}" y2="${cy + R}" stroke="rgba(255,255,255,0.095)" stroke-width="1" />
          <line x1="${cx - R}" y1="${cy}" x2="${cx + R}" y2="${cy}" stroke="rgba(255,255,255,0.095)" stroke-width="1" />
          ${dirs.map(([dx, dy]) => `
            <circle cx="${(cx + dx * R).toFixed(1)}" cy="${(cy + dy * R).toFixed(1)}" r="1.7" fill="rgba(255,255,255,0.30)" />
          `).join('')}
          <circle cx="${cx}" cy="${cy}" r="1.8" fill="rgba(255,255,255,0.22)" />

          <!-- Marca sutil de escala 50% -->
          <text x="${(cx + R * 0.27).toFixed(1)}" y="${(cy - R * 0.26).toFixed(1)}" fill="rgba(255,255,255,0.28)" font-size="7.5" font-weight="700" font-family="IBM Plex Mono, monospace">50</text>

          ${activeIdx >= 0 ? `
            <line x1="${cx}" y1="${cy}" x2="${(cx + dirs[activeIdx][0] * R).toFixed(1)}" y2="${(cy + dirs[activeIdx][1] * R).toFixed(1)}"
              stroke="rgba(255,255,255,0.44)" stroke-width="1.5" stroke-dasharray="3 2.5" />
          ` : ''}

          <!-- Polígono Jugador A (halo sutil + trazo principal afilado) -->
          <polygon points="${polyA}" fill="url(#${uid}_fillA)" stroke="${radar.colA}" stroke-width="5.5" stroke-opacity="0.16" stroke-linejoin="round" />
          <polygon points="${polyA}" fill="none" stroke="${radar.colA}" stroke-width="2.1" stroke-opacity="0.96" stroke-linejoin="round" />

          <!-- Polígono Jugador B (halo sutil + trazo principal afilado) -->
          <polygon points="${polyB}" fill="url(#${uid}_fillB)" stroke="${radar.colB}" stroke-width="5.5" stroke-opacity="0.16" stroke-linejoin="round" />
          <polygon points="${polyB}" fill="none" stroke="${radar.colB}" stroke-width="2.1" stroke-opacity="0.96" stroke-linejoin="round" />

          <!-- Vértices de precisión con doble anillo -->
          ${ptsA.map((pt, i) => {
            const isAct = activeIdx === i;
            return `
              ${isAct ? `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="7.5" fill="${radar.colA}" fill-opacity="0.24" />` : ''}
              <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${isAct ? 3.8 : 2.9}"
                fill="#0B0E0E" stroke="${radar.colA}" stroke-width="${isAct ? 2.1 : 1.7}" />
            `;
          }).join('')}
          ${ptsB.map((pt, i) => {
            const isAct = activeIdx === i;
            return `
              ${isAct ? `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="7.5" fill="${radar.colB}" fill-opacity="0.24" />` : ''}
              <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${isAct ? 3.8 : 2.9}"
                fill="#0B0E0E" stroke="${radar.colB}" stroke-width="${isAct ? 2.1 : 1.7}" />
            `;
          }).join('')}
        </svg>

        ${radar.axes.map((ax, i) => {
          const leadCol = ax.scoreA > ax.scoreB
            ? radar.colA
            : ax.scoreB > ax.scoreA
              ? radar.colB
              : 'rgba(255,255,255,0.45)';
          const isAct = activeAxisId === ax.id;
          return `
            <button type="button" data-action="select-vs-radar-axis" data-axis-id="${esc(ax.id)}"
              class="vs-radar-pill btn-tap ${pillPosClasses[i]} ${isAct ? 'is-active' : ''}"
              style="--ax-col:${leadCol};">
              <span class="vs-radar-pill-head">
                <span class="vs-radar-pill-dot" style="background:${leadCol};"></span>
                <span>${esc(ax.label)}</span>
              </span>
              <span class="vs-radar-pill-vals font-mono-num">
                <span style="color:${radar.colA};">${esc(ax.shortA)}</span>
                <span class="text-white/35">·</span>
                <span style="color:${radar.colB};">${esc(ax.shortB)}</span>
              </span>
            </button>
          `;
        }).join('')}
      </div>

      <!-- Lectura detallada al aislar un eje -->
      ${activeAxis ? (() => {
        const winCol = activeAxis.scoreA > activeAxis.scoreB
          ? radar.colA
          : activeAxis.scoreB > activeAxis.scoreA
            ? radar.colB
            : 'rgba(255,255,255,0.45)';
        return `
          <button type="button" data-action="select-vs-radar-axis" data-axis-id="${esc(activeAxis.id)}"
            class="vs-radar-readout btn-tap relative z-10 mt-2.5" style="--ax-col:${winCol};">
            <span class="flex items-center gap-2 min-w-0">
              <span class="w-1 h-5 rounded-full shrink-0" style="background:${winCol};"></span>
              <span class="font-mono-num text-[9.5px] font-bold uppercase tracking-wider text-white/65 shrink-0">${esc(activeAxis.label)}</span>
            </span>
            <span class="flex items-center gap-2 min-w-0 font-mono-num text-[10.5px] font-extrabold tabular-nums">
              <span class="truncate" style="color:${radar.colA};">${esc(activeAxis.statA)}</span>
              <span class="text-white/35">·</span>
              <span class="truncate" style="color:${radar.colB};">${esc(activeAxis.statB)}</span>
            </span>
          </button>
        `;
      })() : `
        <div class="text-center font-mono-num text-[9.5px] font-medium text-white/40 mt-2 relative z-10">
          Toca un eje para ampliar el desglose
        </div>
      `}

      ${renderVsPagerBarHtml(2, radar.colA, radar.colB, 3)}
    </div>
  `;
}

// Construye un linearGradient continuo (de x=10 a x=350) alineado píxel a píxel con cada tramo de la onda
function buildVsWaveGradientStopsHtml(wave) {
  const segs = wave.allWaveSegments || [];
  if (segs.length === 0) {
    return `<stop offset="0%" stop-color="${wave.mainColorA}"/><stop offset="100%" stop-color="${wave.mainColorB}"/>`;
  }
  const toGradPct = (curvePct) => {
    const pt = sampleVsWavePointAt(curvePct);
    return Math.max(0, Math.min(100, ((pt.x - 10) / 340) * 100));
  };

  const stops = [];
  segs.forEach((seg, idx) => {
    const sX = toGradPct(seg.startPct);
    const eX = toGradPct(seg.endPct);
    const spanX = Math.max(0.2, eX - sX);
    const prev = idx > 0 ? segs[idx - 1] : null;
    const next = idx < segs.length - 1 ? segs[idx + 1] : null;

    const padIn = prev ? Math.min(spanX * 0.28, prev.side === seg.side ? 1.8 : 0.45) : 0;
    const padOut = next ? Math.min(spanX * 0.28, next.side === seg.side ? 1.8 : 0.45) : 0;

    stops.push({ offset: Number((sX + padIn).toFixed(2)), color: seg.color });
    stops.push({ offset: Number((eX - padOut).toFixed(2)), color: seg.color });
  });

  stops.sort((a, b) => a.offset - b.offset);
  if (stops[0].offset > 0) stops.unshift({ offset: 0, color: stops[0].color });
  if (stops[stops.length - 1].offset < 100) stops.push({ offset: 100, color: stops[stops.length - 1].color });

  return stops.map((st) => `<stop offset="${st.offset}%" stop-color="${st.color}"/>`).join('');
}

function renderVsNeonWaveSlideHtml(wave, pCtx, gameObj, animCls) {
  const focusId = String(uiState.vsWaveFocusId || '');
  const skipWaveAnim = Boolean(uiState.vsWaveSkipAnim);
  uiState.vsWaveSkipAnim = false;

  const allSegs = [...wave.leftSegments, ...wave.rightSegments];
  const focusedSeg = focusId ? allSegs.find((s) => s.id === focusId) : null;
  const hasFocus = Boolean(focusedSeg);

  const gradUid = `vswg_${(wave.metricId || 'w')}_${wave.leftTotal}_${wave.rightTotal}`;
  const gradStopsHtml = buildVsWaveGradientStopsHtml(wave);
  const midPt = sampleVsWavePointAt(50);
  const frontierPt = wave.hasBoth ? sampleVsWavePointAt(wave.exactLeftPct) : null;
  const focusedPathD = hasFocus ? buildVsWaveSubpath(focusedSeg.startPct, focusedSeg.endPct) : '';

  const rawLeftPct = Number.isFinite(Number(wave.exactLeftPct)) ? Number(wave.exactLeftPct) : 50;
  const leftRailPct = Math.max(0, Math.min(100, rawLeftPct));
  const rightRailPct = 100 - leftRailPct;
  const leaderDotColor = rightRailPct > leftRailPct ? wave.mainColorB : wave.mainColorA;

  const renderColumnRows = (segs, oppSegs, sideName, isRightSide = false) => {
    if (!segs || segs.length === 0) {
      return `<div class="py-3 px-2 text-center text-[10.5px] text-white/35 italic">Sin registros de ${esc(sideName)}</div>`;
    }
    return `
      <div class="vs-pulse-list">
        ${segs.map((seg, idx) => {
          const isThisFocused = hasFocus && seg.id === focusedSeg.id;
          const isDimmed = hasFocus && !isThisFocused;
          const oppVal = (oppSegs && oppSegs[idx]) ? (Number(oppSegs[idx].value) || 0) : 0;
          const isRowWin = (Number(seg.value) || 0) > oppVal;
          return `
            <button type="button" data-action="select-vs-wave-seg" data-seg-id="${esc(seg.id)}"
              class="vs-pulse-row ${isRightSide ? 'is-right' : ''} ${isRowWin ? 'is-row-win' : ''} btn-tap ${isThisFocused ? 'is-focused' : ''} ${isDimmed ? 'is-dimmed' : ''}"
              style="--seg-col:${seg.color}; --seg-txt:${seg.textColor};"
              title="${esc(`${seg.focusTitle} · ${seg.focusStat}`)}">
              <span class="flex items-center gap-2 min-w-0 ${isRightSide ? 'flex-row-reverse text-right' : ''}">
                <span class="vs-pulse-bar" style="background:${seg.color};"></span>
                <span class="vs-pulse-label truncate leading-tight">${esc(seg.label)}</span>
              </span>
              <span class="vs-pulse-badge font-mono-num">${esc(seg.badge)}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;
  };

  const leftValDisp = wave.metricId === 'elo'
    ? (wave.leftTotal > 0 ? `+${wave.leftTotal}` : '0')
    : `${wave.leftTotal}${wave.unitShort === 'V' ? 'V' : ` ${wave.unitShort}`}`;
  const rightValDisp = wave.metricId === 'elo'
    ? (wave.rightTotal > 0 ? `+${wave.rightTotal}` : '0')
    : `${wave.rightTotal}${wave.unitShort === 'V' ? 'V' : ` ${wave.unitShort}`}`;

  const metricBarHtml = wave.metricsList.length > 1 ? `
    <div class="vs-wave-metric-bar ${gameObj ? 'is-full' : 'shrink-0'}">
      ${wave.metricsList.map((m) => `
        <button type="button" data-action="set-vs-wave-metric" data-val="${esc(m.id)}"
          class="vs-wave-metric-btn btn-tap ${wave.metricId === m.id ? 'is-active' : ''}">
          ${esc(m.label)}
        </button>
      `).join('')}
    </div>
  ` : (wave.metricsList[0] ? `
    <span class="px-2 py-0.5 rounded-md bg-white/[0.06] border border-white/10 text-[10px] font-bold text-white/70 shrink-0">
      ${esc(wave.metricsList[0].label)}
    </span>
  ` : '');

  const hasMultiMetrics = wave.metricsList.length > 1;
  const headerHtml = gameObj ? `
    <div class="${hasMultiMetrics ? 'space-y-2' : ''} mb-3.5 relative z-10">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0">
          <span class="w-5 h-5 rounded-md flex items-center justify-center shrink-0 text-white" style="background:${gameObj.color};">
            ${gameIconSvg(gameObj.icon, 'w-3 h-3')}
          </span>
          <span class="font-display text-xs font-extrabold text-white truncate">${esc(getCompactGameName(gameObj))}</span>
        </div>
        <span class="inline-flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/55 font-mono-num shrink-0">
          <span class="w-1.5 h-1.5 rounded-full shrink-0" style="background:${leaderDotColor};"></span>
          <span>PULSO</span>
        </span>
      </div>
      ${hasMultiMetrics ? metricBarHtml : ''}
    </div>
  ` : `
    <div class="flex items-center justify-between gap-2 mb-3.5 relative z-10">
      <span class="inline-flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/55 font-mono-num shrink-0">
        <span class="w-1.5 h-1.5 rounded-full shrink-0" style="background:${leaderDotColor};"></span>
        <span>PULSO DEL DUELO</span>
      </span>
      ${metricBarHtml}
    </div>
  `;

  return `
    <div data-vs-hero-swipe data-deck-len="3"
      class="vs-duel-hero vs-pulse-hero stats-hero-swipe rounded-[18px] p-4 sm:p-5 text-white ${skipWaveAnim ? '' : animCls}">

      <!-- Barra superior de dominio proporcional (2px nítidos, cero niebla) -->
      <div class="vs-pulse-top-rail" aria-hidden="true">
        <span style="width:${leftRailPct.toFixed(1)}%; background:${wave.mainColorA};"></span>
        <span style="width:${rightRailPct.toFixed(1)}%; background:${wave.mainColorB};"></span>
      </div>

      ${headerHtml}

      <!-- Telemetría enfrentada nítida sin blur -->
      <div class="flex items-end justify-between gap-3 relative z-10 px-0.5">
        <div class="min-w-0">
          <div class="flex items-baseline gap-1.5">
            <span class="vs-pulse-pct text-2xl sm:text-3xl font-extrabold leading-none" style="color:${wave.mainColorA};">
              ${wave.leftPct}<span class="text-sm font-bold opacity-75">%</span>
            </span>
            <span class="font-mono-num text-[11px] font-bold text-white/55">${esc(leftValDisp)}</span>
          </div>
          <div class="flex items-center gap-1.5 mt-1.5 min-w-0">
            ${renderPlayerAvatarHtml(pCtx.playerA, 'w-5 h-5 text-[8.5px] ring-1 ring-white/20')}
            <span class="text-xs font-bold text-white/88 truncate">${esc(pCtx.playerA)}</span>
          </div>
        </div>

        <div class="min-w-0 text-right">
          <div class="flex items-baseline justify-end gap-1.5">
            <span class="font-mono-num text-[11px] font-bold text-white/55">${esc(rightValDisp)}</span>
            <span class="vs-pulse-pct text-2xl sm:text-3xl font-extrabold leading-none" style="color:${wave.mainColorB};">
              ${wave.rightPct}<span class="text-sm font-bold opacity-75">%</span>
            </span>
          </div>
          <div class="flex items-center justify-end gap-1.5 mt-1.5 min-w-0">
            <span class="text-xs font-bold text-white/88 truncate">${esc(pCtx.playerB)}</span>
            ${renderPlayerAvatarHtml(pCtx.playerB, 'w-5 h-5 text-[8.5px] ring-1 ring-white/20')}
          </div>
        </div>
      </div>

      <!-- Escenario SVG vectorial afilado -->
      <div class="vs-wave-stage relative z-10 mt-2">
        <svg class="w-full h-auto block overflow-visible ${skipWaveAnim ? '' : 'vs-wave-svg'}" viewBox="0 0 360 98" role="img" aria-label="Gráfica Pulso del Duelo">
          <defs>
            <linearGradient id="${gradUid}" x1="10" y1="0" x2="350" y2="0" gradientUnits="userSpaceOnUse">
              ${gradStopsHtml}
            </linearGradient>
          </defs>

          <!-- Curva vectorial nítida (un halo sutil + trazo principal preciso) -->
          <g class="vs-wave-tube-base" style="opacity:${hasFocus ? 0.18 : 1};">
            <path d="${VS_WAVE_FULL_CUBIC_D}" fill="none" stroke="url(#${gradUid})" stroke-width="8.5" stroke-opacity="0.16" stroke-linecap="round" stroke-linejoin="round" />
            <path d="${VS_WAVE_FULL_CUBIC_D}" fill="none" stroke="url(#${gradUid})" stroke-width="3.4" stroke-opacity="0.98" stroke-linecap="round" stroke-linejoin="round" />
          </g>

          <!-- Tramo aislado al tocar -->
          ${hasFocus && focusedPathD ? `
            <g class="vs-wave-focus-glow pointer-events-none">
              <path d="${focusedPathD}" fill="none" stroke="${focusedSeg.color}" stroke-width="10" stroke-opacity="0.22" stroke-linecap="round" stroke-linejoin="round" />
              <path d="${focusedPathD}" fill="none" stroke="${focusedSeg.color}" stroke-width="4.2" stroke-opacity="1" stroke-linecap="round" stroke-linejoin="round" />
            </g>
          ` : ''}

          <!-- Eje vertical de mayoría (50% / N victorias) -->
          <g class="pointer-events-none">
            <line x1="${midPt.x}" y1="8" x2="${midPt.x}" y2="76" stroke="rgba(255,255,255,0.28)" stroke-width="1" stroke-dasharray="2.5 2.5" />
            <text x="${midPt.x}" y="90" text-anchor="middle" fill="rgba(255,255,255,0.58)" font-size="9.5" font-weight="700" font-family="IBM Plex Mono, monospace">${esc(wave.majorityVal)}</text>
          </g>

          <!-- Nodo preciso en la frontera de dominio -->
          ${frontierPt ? `
            <g class="pointer-events-none" style="opacity:${hasFocus ? 0.4 : 1};">
              <circle cx="${frontierPt.x}" cy="${frontierPt.y}" r="5.5" fill="#0B0E0E" stroke="#FFFFFF" stroke-width="1.8" />
              <circle cx="${frontierPt.x}" cy="${frontierPt.y}" r="2" fill="#FFFFFF" />
            </g>
          ` : ''}

          <!-- Áreas táctiles invisibles sobre la curva -->
          ${wave.allWaveSegments.map((seg) => {
            const hitD = buildVsWaveSubpath(seg.startPct, seg.endPct);
            return hitD
              ? `<path d="${hitD}" fill="none" stroke="transparent" stroke-width="22" stroke-linecap="round" style="cursor:pointer;" data-action="select-vs-wave-seg" data-seg-id="${esc(seg.id)}" />`
              : '';
          }).join('')}
        </svg>
      </div>

      <!-- Lectura interactiva al aislar -->
      ${focusedSeg ? `
        <button type="button" data-action="select-vs-wave-seg" data-seg-id="${esc(focusedSeg.id)}"
          class="vs-wave-focus-bar btn-tap relative z-10 mt-1 mb-2.5" style="--seg-col:${focusedSeg.color};">
          <span class="flex items-center gap-2 min-w-0 flex-1">
            <span class="w-1 h-6 rounded-full shrink-0" style="background:${focusedSeg.color};"></span>
            <span class="min-w-0 flex-1 leading-snug">
              <span class="block text-[11px] font-bold text-white">${esc(focusedSeg.focusTitle)}</span>
              <span class="block text-[10.5px] font-semibold font-mono-num mt-0.5" style="color:${focusedSeg.textColor};">${esc(focusedSeg.focusStat)}</span>
            </span>
          </span>
          <span class="w-5 h-5 rounded-md bg-white/10 inline-flex items-center justify-center text-[10px] font-bold text-white/65 shrink-0">✕</span>
        </button>
      ` : `
        <div class="text-center text-[10px] font-medium text-white/42 mt-0.5 mb-2.5 relative z-10 leading-snug">
          ${esc(wave.caption)}
        </div>
      `}

      <!-- Tabla comparativa en espejo con iluminación por fila ganadora -->
      <div class="vs-wave-cols grid grid-cols-2 pt-2.5 border-t border-white/[0.08] relative z-10">
        <div class="min-w-0 pr-2">
          ${renderColumnRows(wave.leftSegments, wave.rightSegments, pCtx.playerA, false)}
        </div>
        <div class="min-w-0 pl-2 border-l border-white/[0.08]">
          ${renderColumnRows(wave.rightSegments, wave.leftSegments, pCtx.playerB, true)}
        </div>
      </div>

      ${renderVsPagerBarHtml(1, wave.mainColorA, wave.mainColorB, 3)}
    </div>
  `;
}

function renderVsDuelCardHtml(vs, pCtx, gameObj, subset = null) {
  const profA = getPlayerProfile(pCtx.playerA);
  const profB = getPlayerProfile(pCtx.playerB);
  const rawColA = profA.color;
  const rawColB = profB.color;
  const colorAOnDark = getPlayerColorOnDark(pCtx.playerA);
  const colorBOnDark = getPlayerColorOnDark(pCtx.playerB);
  const onlyCoop = vs.sharedCompPlays === 0 && vs.coopShared > 0;
  const scoreLeft = vs.winsA;
  const scoreRight = vs.winsB;
  const denom = scoreLeft + scoreRight;
  const pctA = onlyCoop ? Math.round((vs.coopSharedWins / Math.max(1, vs.coopShared)) * 100) : (denom > 0 ? Math.round((scoreLeft / denom) * 100) : 50);
  const pctB = 100 - pctA;

  const leaderSide = onlyCoop ? null : (scoreLeft > scoreRight ? 'A' : scoreRight > scoreLeft ? 'B' : null);

  const subLeft = onlyCoop ? `${vs.coopShared} coop` : `${pctA}%`;
  const subRight = onlyCoop
    ? `${vs.coopSharedWins} ${vs.coopSharedWins === 1 ? 'superada' : 'superadas'}`
    : `${pctB}%`;

  const extraMetaParts = [];
  if (vs.ties > 0) extraMetaParts.push(`${vs.ties} ${vs.ties === 1 ? 'empate' : 'empates'}`);
  if (vs.coopShared > 0) extraMetaParts.push(`+${vs.coopShared} coop`);

  const hasGameAverages = !onlyCoop && Boolean(gameObj) && (vs.avgA !== null || vs.avgB !== null);
  const globalFooterParts = [];
  if (vs.topSharedGame && !gameObj) globalFooterParts.push(`Top juntos: ${esc(vs.topSharedGame)}`);
  else if (!gameObj) globalFooterParts.push('Cara a cara en mesa');
  globalFooterParts.push(...extraMetaParts);

  const barFooterHtml = onlyCoop
    ? `<div class="mt-1.5 text-center text-[10.5px] font-medium text-white/65 leading-tight truncate">Partidas cooperativas · no cuentan como duelo</div>`
    : hasGameAverages
      ? `
        <div class="mt-2 flex items-center justify-between gap-2 text-[10.5px] leading-tight">
          <span class="font-bold tabular-nums shrink-0" style="color:${colorAOnDark};">Med. ${vs.avgA !== null ? vs.avgA : '—'}</span>
          <span class="text-white/55 font-medium text-center truncate">${extraMetaParts.length > 0 ? extraMetaParts.join(' · ') : 'Media de puntos'}</span>
          <span class="font-bold tabular-nums shrink-0" style="color:${colorBOnDark};">Med. ${vs.avgB !== null ? vs.avgB : '—'}</span>
        </div>
      `
      : (globalFooterParts.length > 0
          ? `<div class="mt-1.5 text-center text-[10.5px] font-medium text-white/65 leading-tight truncate">${globalFooterParts.join(' · ')}</div>`
          : '');

  const heroBg = '#0B0F0E';

  const animCls = uiState.vsHeroDir === 'right'
    ? 'hero-slide-right'
    : uiState.vsHeroDir === 'left'
      ? 'hero-slide-left'
      : 'anim-in';
  uiState.vsHeroDir = '';

  const waveModel = !onlyCoop && Array.isArray(subset)
    ? computeVsWaveModel(subset, pCtx, gameObj, uiState.vsWaveMetric)
    : null;
  const radarModel = !onlyCoop && Array.isArray(subset)
    ? computeVsRadarModel(subset, pCtx, gameObj)
    : null;
  const hasWaveSlide = Boolean(waveModel);
  const hasRadarSlide = Boolean(radarModel);
  const deckLen = hasWaveSlide ? (hasRadarSlide ? 3 : 2) : 1;

  if (hasWaveSlide && Number(uiState.vsHeroSlide) === 1) {
    return renderVsNeonWaveSlideHtml(waveModel, pCtx, gameObj, animCls);
  }
  if (hasRadarSlide && Number(uiState.vsHeroSlide) === 2) {
    return renderVsRadarSlideHtml(radarModel, pCtx, gameObj, animCls);
  }
  if (Number(uiState.vsHeroSlide) >= deckLen) {
    uiState.vsHeroSlide = 0;
  }

  const centerSubLabel = onlyCoop
    ? 'Equipo'
    : `${vs.sharedCompPlays} ${vs.sharedCompPlays === 1 ? 'duelo' : 'duelos'}`;

  return `
    <div ${deckLen > 1 ? `data-vs-hero-swipe data-deck-len="${deckLen}"` : ''} class="vs-duel-hero ${deckLen > 1 ? 'stats-hero-swipe' : ''} cover-sheen rounded-[26px] p-4 sm:p-5 text-white ${animCls}" style="background: ${heroBg};">
      <!-- Cabecera limpia -->
      <div class="flex items-center justify-between gap-2 mb-4 relative z-10">
        <div class="flex items-center gap-2 min-w-0">
          <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-400/18 border border-amber-300/35 text-[10px] font-extrabold uppercase tracking-widest text-amber-200 shrink-0">
            ${gameIconSvg(onlyCoop ? 'mind' : 'sword', 'w-3 h-3 text-amber-300 shrink-0')}
            <span>${onlyCoop ? 'En Equipo' : 'Cara a Cara'}</span>
          </span>
          ${gameObj ? `<span class="text-[11px] font-bold text-white/80 truncate">${esc(getCompactGameName(gameObj))}</span>` : ''}
        </div>
        <span class="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10.5px] font-bold text-white/80 tabular-nums shrink-0">
          ${vs.sharedPlays} ${vs.sharedPlays === 1 ? 'partida' : 'partidas'}
        </span>
      </div>

      <!-- Enfrentamiento principal -->
      <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2.5 relative z-10">
        <!-- Jugador A -->
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="vs-avatar-wrap" style="--vs-glow:${rawColA};">
            ${renderPlayerAvatarHtml(pCtx.playerA, 'w-9 h-9 text-xs ring-2 ring-white/25 relative z-10')}
            ${leaderSide === 'A' ? `<span class="vs-leader-crown is-left" title="Líder del cara a cara">${gameIconSvg('crown', 'w-2.5 h-2.5')}</span>` : ''}
          </span>
          <div class="min-w-0">
            <div class="font-display text-sm sm:text-base font-extrabold text-white truncate leading-tight">${esc(pCtx.playerA)}</div>
            <div class="text-[10.5px] font-bold mt-0.5 truncate tabular-nums" style="color:${colorAOnDark};">${subLeft}</div>
          </div>
        </div>

        <!-- Marcador central (tocable para abrir la Radiografía del Duelo) -->
        <button type="button" data-action="open-vs-duel-detail" class="vs-score-plaque btn-tap" title="Ver radiografía completa del duelo">
          <div class="font-display text-2xl sm:text-3xl font-extrabold tabular-nums tracking-tight leading-none flex items-center justify-center gap-2">
            ${onlyCoop ? `
              <span class="text-emerald-300">${vs.coopSharedWins}</span>
              <span class="text-white/35 text-base">/</span>
              <span class="text-white">${vs.coopShared}</span>
            ` : `
              <span style="color:${colorAOnDark}; text-shadow: 0 0 14px ${rawColA}66;">${scoreLeft}</span>
              <span class="text-white/35 text-base font-bold">–</span>
              <span style="color:${colorBOnDark}; text-shadow: 0 0 14px ${rawColB}66;">${scoreRight}</span>
            `}
          </div>
          <div class="text-[9px] font-extrabold uppercase tracking-[0.12em] text-white/55 mt-1 tabular-nums">${centerSubLabel}</div>
        </button>

        <!-- Jugador B -->
        <div class="flex items-center justify-end gap-2.5 min-w-0 text-right">
          <div class="min-w-0">
            <div class="font-display text-sm sm:text-base font-extrabold text-white truncate leading-tight">${esc(pCtx.playerB)}</div>
            <div class="text-[10.5px] font-bold mt-0.5 truncate tabular-nums" style="color:${colorBOnDark};">${subRight}</div>
          </div>
          <span class="vs-avatar-wrap" style="--vs-glow:${rawColB};">
            ${renderPlayerAvatarHtml(pCtx.playerB, 'w-9 h-9 text-xs ring-2 ring-white/25 relative z-10')}
            ${leaderSide === 'B' ? `<span class="vs-leader-crown" title="Líder del cara a cara">${gameIconSvg('crown', 'w-2.5 h-2.5')}</span>` : ''}
          </span>
        </div>
      </div>

      <!-- Barra de dominio con destello de choque -->
      <div class="mt-4 relative z-10">
        <div class="vs-dom-track">
          ${onlyCoop ? `
            <div class="vs-dom-seg bg-emerald-400" style="width:${pctA}%;"></div>
          ` : `
            ${pctA > 0 ? `<div class="vs-dom-seg" style="width:${pctA}%; background: linear-gradient(90deg, ${rawColA}, ${colorAOnDark});"></div>` : ''}
            ${pctB > 0 ? `<div class="vs-dom-seg" style="width:${pctB}%; background: linear-gradient(90deg, ${colorBOnDark}, ${rawColB});"></div>` : ''}
          `}
        </div>
        ${barFooterHtml}
      </div>

      <!-- Dock inferior: Últimos 5 con fichas de iniciales + Racha de fuego -->
      ${!onlyCoop && Array.isArray(vs.recentDuels) && vs.recentDuels.length > 0 ? (() => {
        const latestDuel = vs.recentDuels[vs.recentDuels.length - 1];
        const latestLabel = latestDuel.outcome === 'A'
          ? pCtx.playerA
          : latestDuel.outcome === 'B'
            ? pCtx.playerB
            : 'Empate';
        const latestDotCol = latestDuel.outcome === 'A'
          ? rawColA
          : latestDuel.outcome === 'B'
            ? rawColB
            : 'rgba(255,255,255,0.45)';
        const latestTextCol = latestDuel.outcome === 'A'
          ? colorAOnDark
          : latestDuel.outcome === 'B'
            ? colorBOnDark
            : 'rgba(255,255,255,0.8)';

        return `
          <div class="mt-3 vs-momentum-dock relative z-10">
            <div class="flex items-center gap-2 min-w-0">
              <span class="text-[9px] font-extrabold uppercase tracking-[0.12em] text-white/50 shrink-0">Últ. ${vs.recentDuels.length}</span>
              <div class="flex items-center gap-1.5">
                ${vs.recentDuels.map((d, i) => {
                  const isLast = i === vs.recentDuels.length - 1;
                  const isA = d.outcome === 'A';
                  const isB = d.outcome === 'B';
                  const chipRaw = isA ? rawColA : isB ? rawColB : '#64748B';
                  const chipBright = isA ? colorAOnDark : isB ? colorBOnDark : 'rgba(255,255,255,0.75)';
                  const chipTxt = isA ? profA.initials : isB ? profB.initials : '=';
                  const whoTxt = isA ? `Ganó ${pCtx.playerA}` : isB ? `Ganó ${pCtx.playerB}` : 'Empate';
                  const toastMsg = `${d.gameName} (${d.date}) · ${whoTxt}`;
                  const styleStr = isLast
                    ? `background:${chipRaw}; border:1px solid rgba(255,255,255,0.35); --chip-glow:${chipRaw};`
                    : `background:${chipRaw}2E; border:1px solid ${chipRaw}78; color:${chipBright};`;
                  return `
                    <button type="button" data-action="toast-vs-duel" data-msg="${esc(toastMsg)}"
                      class="vs-duel-chip ${isLast ? 'is-latest' : ''}"
                      style="${styleStr}"
                      title="${esc(toastMsg)}" aria-label="${esc(toastMsg)}">
                      ${esc(chipTxt)}
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            ${vs.activeStreak ? `
              <span class="vs-streak-badge ${vs.activeStreak.count >= 3 ? 'is-hot' : ''}" title="Racha activa en duelos cara a cara">
                <span class="truncate max-w-[88px]">${esc(vs.activeStreak.name)}</span>
                <span class="vs-streak-fire-group">${flameIconSvg('w-3.5 h-3.5 vs-flame-icon')}<span class="text-amber-300 font-extrabold">×${vs.activeStreak.count}</span></span>
              </span>
            ` : `
              <span class="vs-last-badge">
                <span class="w-1.5 h-1.5 rounded-full shrink-0" style="background:${latestDotCol};"></span>
                <span class="truncate">Últ: <strong style="color:${latestTextCol};">${esc(latestLabel)}</strong></span>
              </span>
            `}
          </div>
        `;
      })() : ''}

      ${deckLen > 1 ? renderVsPagerBarHtml(0, colorAOnDark, colorBOnDark, deckLen) : ''}
    </div>
  `;
}

