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
  the_mind: 'light',
  claim: 'light',
  traitors_on_board: 'light',
  ext_uno_flip: 'light',
  ext_demo_crazy: 'light',
  ext_monopoly_cheaters: 'light',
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
  pandemic: 'medium',
  sky_team: 'medium',
  propolis: 'medium',
  the_crew: 'medium',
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
    const winModeInfo = (!isSpecialNonPointsWin && typeof getWinModeMarginInfo === 'function')
      ? getWinModeMarginInfo(m, g)
      : { mult: 1.0, tag: '', isTight: false, isTiebreak: false, copaLoserRel: 0.60, masteryDamp: 0 };

    participants.forEach((p) => ensurePlayer(p.name));

    const beforeMap = {};
    const rawDeltaMap = {};
    const marginSamples = {};
    const usedWinModeTag = {};
    participants.forEach((p) => {
      beforeMap[p.key] = stateByKey[p.key].points;
      rawDeltaMap[p.key] = 0;
      marginSamples[p.key] = [];
      usedWinModeTag[p.key] = '';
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
          let appliedNumericMargin = false;
          if (isPoints && !isSpecialNonPointsWin && pi.score !== null && pj.score !== null) {
            if (pi.score !== pj.score) {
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
                appliedNumericMargin = true;
              }
            } else {
              // Empate exacto de puntuación resuelto por desempate técnico
              marginMult = winModeInfo.isTiebreak ? winModeInfo.mult : 0.65;
              marginSamples[pi.key].push(marginMult);
              marginSamples[pj.key].push(marginMult);
              usedWinModeTag[pi.key] = winModeInfo.tag || 'Desempate';
              usedWinModeTag[pj.key] = winModeInfo.tag || 'Desempate';
              appliedNumericMargin = true;
            }
          }
          if (!appliedNumericMargin && !isSpecialNonPointsWin && winModeInfo.mult !== 1.0) {
            marginMult = winModeInfo.mult;
            marginSamples[pi.key].push(marginMult);
            marginSamples[pj.key].push(marginMult);
            if (winModeInfo.tag) {
              usedWinModeTag[pi.key] = winModeInfo.tag;
              usedWinModeTag[pj.key] = winModeInfo.tag;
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
        } else if (pi.winner === pj.winner && (scoringType === 'winner_only' || isSpecialNonPointsWin)) {
          // En victorias por bandos o solo-ganador, compañeros del mismo bando (ganadores o perdedores) no intercambian Elo entre sí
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
      } else if (usedWinModeTag[p.key]) {
        marginTag = usedWinModeTag[p.key];
      } else if (marginSamples[p.key].length > 0) {
        if (avgMargin <= 0.70) marginTag = 'Desempate';
        else if (avgMargin <= 0.84) marginTag = 'Por la mínima';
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
    const winModeInfoM = (!isSpecialWin && typeof getWinModeMarginInfo === 'function')
      ? getWinModeMarginInfo(m, g)
      : { mult: 1.0, tag: '', isTight: false, isTiebreak: false, masteryDamp: 0 };
    let isTightMatch = Boolean(winModeInfoM.isTight);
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
        } else if (pi.winner === pj.winner && (scoringType === 'winner_only' || isSpecialWin)) {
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
      } else if (!isSpecialWin && winModeInfoM.masteryDamp) {
        if (isWin) marginLift = -winModeInfoM.masteryDamp;
        else if (isLoss) marginLift = winModeInfoM.masteryDamp;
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
      style="--mg-col:${g.color}; --mg-col-light:${g.colorLight}; --mg-col-dark:${g.colorDark}; --mg-aura:${g.aura}; --mg-rail:${g.rail}; --pl-col:${isDarkSurface ? pLit : pCol};">
      <div class="mastery-top-rail" style="background:${g.rail};" aria-hidden="true"></div>

      <div class="flex items-center justify-between gap-3 relative z-10">
        <div class="flex items-center gap-3 min-w-0">
          <div class="mastery-crest-stage ${g.cls}">
            ${renderMasteryCrestSvg(g.id, `${uidSeed}_${pm.key}`, 'w-16 h-16')}
          </div>
          <div class="min-w-0">
            ${showHeaderBadge ? `
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="mastery-evolved-lbl ${isDarkSurface ? 'is-on-dark' : ''} font-mono-num text-[9.5px] font-extrabold uppercase tracking-[0.12em]">
                  Rango ${esc(g.id)} · ${esc(pm.evolvedTitle)}
                </span>
                ${pm.provisional ? `<span class="px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-bold ${isDarkSurface ? 'text-white/75' : 'text-inkMuted dark:text-white/70'}">Provisional</span>` : ''}
              </div>
            ` : ''}
            <div class="flex items-center gap-2 mt-1 min-w-0">
              <span class="font-display text-base font-extrabold ${isDarkSurface ? 'text-white' : 'text-ink dark:text-white'} truncate">${esc(pm.name)}</span>
              ${pm.rank ? `<span class="font-mono-num text-[10px] font-bold ${isDarkSurface ? 'text-white/55' : 'text-inkMuted dark:text-white/50'} shrink-0">#${pm.rank}</span>` : ''}
            </div>
            <div class="text-[11px] ${isDarkSurface ? 'text-white/65' : 'text-inkMuted dark:text-white/55'} mt-0.5 truncate tabular-nums">
              ${subtitle ? esc(subtitle) : `${pm.wins}V/${pm.plays}P · ${pm.winRate}% éxito`}
            </div>
          </div>
        </div>

        <div class="mastery-index-plaque ${isDarkSurface ? 'is-dark' : ''}" style="--mg-col:${g.color};">
          <div class="mastery-evolved-lbl ${isDarkSurface ? 'is-on-dark' : ''} font-display text-2xl font-extrabold tabular-nums leading-none">${pm.index}</div>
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
          <div class="p-3.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 space-y-1.5">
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
              <div class="font-extrabold text-ink dark:text-white">3. Margen y forma de victoria (×0.65 a ×1.25)</div>
              <p class="text-[11px] text-inkMuted dark:text-white/60 mt-0.5">Perder por 1 punto amortigua la caída (×0.75) y ganar holgado premia más (hasta ×1.25). En juegos sin puntos y empates exactos también influye cómo se decidió: <strong>Desempate técnico</strong> (×0.65, ej. por letras), <strong>final ajustado / fin de mazo</strong> (×0.85), estándar (×1.0) o <strong>victoria contundente</strong> (hasta ×1.15, ej. 5–0 en Claim).</p>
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
        <div class="rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 px-3.5 py-2 space-y-2.5">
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
          <div class="p-2.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 text-center">
            <div class="text-[9.5px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/50">Pico máx.</div>
            <div class="font-display text-base font-extrabold text-goldBrand dark:text-amber-300 tabular-nums mt-0.5">${st.peakNote}</div>
          </div>
          <div class="p-2.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 text-center">
            <div class="text-[9.5px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/50">Mejor racha</div>
            <div class="font-display text-base font-extrabold text-ink dark:text-white tabular-nums mt-0.5">${st.bestStreak} seg.</div>
          </div>
          <div class="p-2.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 text-center">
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
          <div class="rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 px-3.5 py-1.5 hairline-list">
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
                  class="btn-tap flex-1 py-2 px-3 rounded-xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/12 text-xs font-bold text-ink dark:text-white tabular-nums">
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
      <div class="rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 p-2.5 space-y-1.5">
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
            class="btn-tap w-full text-left p-3.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 hover:border-amber-500/45 space-y-2.5">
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
    <div class="p-4 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-dashed border-black/[0.09] dark:border-white/15 text-center space-y-1.5">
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
      <div class="rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 p-3 space-y-2">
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
  const ownedList = typeof getOwnedGames === 'function' ? getOwnedGames() : games;
  const ownedIds = new Set(ownedList.map((g) => g.id));
  const uniquePlayed = Object.keys(countsByGame).length;
  const uniqueOwnedPlayed = Object.keys(countsByGame).filter((gid) => ownedIds.has(gid)).length;
  const totalCollection = Math.max(uniqueOwnedPlayed, ownedList.length || 0);
  const collectionPct = totalCollection > 0 ? Math.min(100, Math.round((uniqueOwnedPlayed / totalCollection) * 100)) : 0;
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
    uniquePlayed: uniqueOwnedPlayed,
    uniqueAllPlayed: uniquePlayed,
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
  const ownedList = typeof getOwnedGames === 'function' ? getOwnedGames() : games;
  ownedList.forEach((g) => {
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


// =========================================================================
// MOTOR DE GEMAS TALLADAS 3.0 — 12 TALLAS, MINERALES BICOLOR Y ENGASTES
// =========================================================================
const MINERAL_GEM_PALETTES = {
  gold: {
    name: 'Oro Imperial',
    hi: '#FFF7CC', bright: '#FCD34D', mid: '#F59E0B', deep: '#B45309', dark: '#6B2F06',
    t1: '#FEF08A', t2: '#D97706', rim: '#FDE68A', glint: '#FFFFFF', isLocked: false,
  },
  platinum: {
    name: 'Platino',
    hi: '#FFFFFF', bright: '#E2E8F0', mid: '#94A3B8', deep: '#475569', dark: '#1E293B',
    t1: '#F8FAFC', t2: '#64748B', rim: '#F1F5F9', glint: '#FFFFFF', isLocked: false,
  },
  bronze: {
    name: 'Bronce',
    hi: '#FFEDD5', bright: '#FDBA74', mid: '#EA580C', deep: '#9A3412', dark: '#431407',
    t1: '#FED7AA', t2: '#C2410C', rim: '#FDBA74', glint: '#FFF7ED', isLocked: false,
  },
  emerald: {
    name: 'Esmeralda Real',
    hi: '#D1FAE5', bright: '#34D399', mid: '#059669', deep: '#065F46', dark: '#022C22',
    t1: '#A7F3D0', t2: '#047857', rim: '#6EE7B7', glint: '#ECFDF5', isLocked: false,
  },
  ruby: {
    name: 'Rubí Carmesí',
    hi: '#FFE4E6', bright: '#FB7185', mid: '#E11D48', deep: '#9F1239', dark: '#4C0519',
    t1: '#FECDD3', t2: '#BE123C', rim: '#FDA4AF', glint: '#FFF1F2', isLocked: false,
  },
  sapphire: {
    name: 'Zafiro Real',
    hi: '#DBEAFE', bright: '#60A5FA', mid: '#2563EB', deep: '#1D4ED8', dark: '#172554',
    t1: '#BFDBFE', t2: '#1E40AF', rim: '#93C5FD', glint: '#EFF6FF', isLocked: false,
  },
  amethyst: {
    name: 'Amatista',
    hi: '#F3E8FF', bright: '#C084FC', mid: '#9333EA', deep: '#6B21A8', dark: '#2E1065',
    t1: '#E9D5FF', t2: '#7E22CE', rim: '#DDD6FE', glint: '#FAF5FF', isLocked: false,
  },
  aqua: {
    name: 'Aguamarina',
    hi: '#ECFEFF', bright: '#67E8F9', mid: '#0EA5B7', deep: '#0E7490', dark: '#083344',
    t1: '#A5F3FC', t2: '#0284C7', rim: '#CCFBF1', glint: '#FFFFFF', isLocked: false,
  },
  aqua_gold: {
    name: 'Aguamarina Dorada',
    hi: '#FEFCE8', bright: '#5EEAD4', mid: '#0D9488', deep: '#0E7490', dark: '#083344',
    t1: '#99F6E4', t2: '#0369A1', rim: '#FDE68A', glint: '#FEF08A', isLocked: false,
  },
  jade: {
    name: 'Jade Marino',
    hi: '#CCFBF1', bright: '#2DD4BF', mid: '#0F766E', deep: '#115E59', dark: '#042F2E',
    t1: '#99F6E4', t2: '#0D9488', rim: '#6EE7B7', glint: '#F0FDFA', isLocked: false,
  },
  peridot: {
    name: 'Peridoto',
    hi: '#F7FEE7', bright: '#BEF264', mid: '#65A30D', deep: '#3F6212', dark: '#1A2E05',
    t1: '#D9F99D', t2: '#4D7C0F', rim: '#ECFCCB', glint: '#FFFFFF', isLocked: false,
  },
  coral: {
    name: 'Coral Imperial',
    hi: '#FFF1F2', bright: '#FDA4AF', mid: '#F43F5E', deep: '#C2410C', dark: '#7C2D12',
    t1: '#FED7AA', t2: '#E11D48', rim: '#FECDD3', glint: '#FFFBEB', isLocked: false,
  },
  tourmaline: {
    name: 'Turmalina Rosa',
    hi: '#FDF2F8', bright: '#F9A8D4', mid: '#DB2777', deep: '#9D174D', dark: '#500724',
    t1: '#FBCFE8', t2: '#BE185D', rim: '#FDE68A', glint: '#FFFFFF', isLocked: false,
  },
  citrine: {
    name: 'Citrino Solar',
    hi: '#FEFCE8', bright: '#FDE047', mid: '#EAB308', deep: '#A16207', dark: '#713F12',
    t1: '#FEF08A', t2: '#CA8A04', rim: '#FEF9C3', glint: '#FFFFFF', isLocked: false,
  },
  topaz: {
    name: 'Topacio Ámbar',
    hi: '#FFEDD5', bright: '#FBBF24', mid: '#D97706', deep: '#92400E', dark: '#451A03',
    t1: '#FDE68A', t2: '#B45309', rim: '#FED7AA', glint: '#FFFBEB', isLocked: false,
  },
  opal: {
    name: 'Ópalo Celeste',
    hi: '#F5F3FF', bright: '#93C5FD', mid: '#6366F1', deep: '#4338CA', dark: '#1E1B4B',
    t1: '#BFDBFE', t2: '#7C3AED', rim: '#DDD6FE', glint: '#FFFFFF', isLocked: false,
  },
  indigo: {
    name: 'Lapislázuli',
    hi: '#FEF3C7', bright: '#6366F1', mid: '#312E81', deep: '#1E1B4B', dark: '#0B0D21',
    t1: '#818CF8', t2: '#1E3A8A', rim: '#FCD34D', glint: '#FFFBEB', isLocked: false,
  },
  obsidian_gold: {
    name: 'Obsidiana Dorada',
    hi: '#FEF08A', bright: '#475569', mid: '#1E293B', deep: '#0F172A', dark: '#05080F',
    t1: '#334155', t2: '#0B1120', rim: '#FBBF24', glint: '#FFF7CC', isLocked: false,
  },
  locked: {
    name: 'Cuarzo Oscuro',
    hi: '#475569', bright: '#334155', mid: '#1E293B', deep: '#151D26', dark: '#0B1016',
    t1: '#334155', t2: '#1E293B', rim: '#64748B', glint: '#94A3B8', isLocked: true,
  },
};

// Minerales bicolor curados por juego (diferencian la familia azul y evitan tonos apagados)
const GAME_GEM_PALETTES = {
  // Familia azul / cian separada en 11 minerales distintos
  oceanos_de_papel: {
    name: 'Aguamarina',
    hi: '#E0F9FF', bright: '#5EEAD4', mid: '#0EA5B7', deep: '#0E7490', dark: '#083344',
    t1: '#99F6E4', t2: '#0284C7', rim: '#CCFBF1', glint: '#FFFFFF',
  },
  splendor_duel: {
    name: 'Zafiro Dorado',
    hi: '#EFF6FF', bright: '#60A5FA', mid: '#1D4ED8', deep: '#1E3A8A', dark: '#0F1D47',
    t1: '#93C5FD', t2: '#1E40AF', rim: '#FDE68A', glint: '#FEF08A',
  },
  pandemic: {
    name: 'Petróleo Bio',
    hi: '#CCFBF1', bright: '#2DD4BF', mid: '#0B7285', deep: '#0C4A6E', dark: '#06283D',
    t1: '#5EEAD4', t2: '#0369A1', rim: '#6EE7B7', glint: '#A7F3D0',
  },
  sky_team: {
    name: 'Topacio Celeste',
    hi: '#F0F9FF', bright: '#7DD3FC', mid: '#38BDF8', deep: '#0284C7', dark: '#0C4A6E',
    t1: '#BAE6FD', t2: '#0369A1', rim: '#E0F2FE', glint: '#FFFFFF',
  },
  azul_duel: {
    name: 'Cobalto Marfil',
    hi: '#FEFCE8', bright: '#60A5FA', mid: '#1E40AF', deep: '#172554', dark: '#0B1437',
    t1: '#93C5FD', t2: '#1E3A8A', rim: '#FEF3C7', glint: '#FFFBEB',
  },
  faraway: {
    name: 'Ópalo Celeste',
    hi: '#F5F3FF', bright: '#93C5FD', mid: '#6366F1', deep: '#4338CA', dark: '#1E1B4B',
    t1: '#BFDBFE', t2: '#7C3AED', rim: '#DDD6FE', glint: '#FFFFFF',
  },
  trio: {
    name: 'Turquesa Viva',
    hi: '#ECFEFF', bright: '#67E8F9', mid: '#06B6D4', deep: '#0E7490', dark: '#164E63',
    t1: '#A5F3FC', t2: '#0891B2', rim: '#CFFAFE', glint: '#FFFFFF',
  },
  the_mind: {
    name: 'Jade Mente',
    hi: '#CCFBF1', bright: '#2DD4BF', mid: '#0F766E', deep: '#115E59', dark: '#042F2E',
    t1: '#99F6E4', t2: '#0D9488', rim: '#6EE7B7', glint: '#F0FDFA',
  },
  claim: {
    name: 'Zafiro Púrpura',
    hi: '#EFF6FF', bright: '#60A5FA', mid: '#2563EB', deep: '#312E81', dark: '#1E1B4B',
    t1: '#93C5FD', t2: '#4338CA', rim: '#F5D0FE', glint: '#FFFFFF',
  },
  the_crew: {
    name: 'Lapislázuli Estelar',
    hi: '#FEF3C7', bright: '#4F46E5', mid: '#1E3A8A', deep: '#0F172A', dark: '#060B19',
    t1: '#6366F1', t2: '#172554', rim: '#FCD34D', glint: '#FFFBEB',
  },
  take_time: {
    name: 'Acero Bronce',
    hi: '#FEF3C7', bright: '#64748B', mid: '#1E3A5F', deep: '#0F1F38', dark: '#071120',
    t1: '#94A3B8', t2: '#1E293B', rim: '#FDBA74', glint: '#FFEDD5',
  },
  // Oscuros y tierras revalorizados con brillo metálico
  skull_king: {
    name: 'Obsidiana Pirata',
    hi: '#FEF08A', bright: '#475569', mid: '#1E293B', deep: '#0F172A', dark: '#05080F',
    t1: '#334155', t2: '#0B1120', rim: '#FBBF24', glint: '#FFF7CC',
  },
  last_bullet: {
    name: 'Cobre Ahumado',
    hi: '#FFEDD5', bright: '#FB923C', mid: '#9A3412', deep: '#5C240E', dark: '#2E1005',
    t1: '#FDBA74', t2: '#7C2D12', rim: '#FED7AA', glint: '#FFF7ED',
  },
  lotr_duel: {
    name: 'Oro Antiguo',
    hi: '#FEF9C3', bright: '#EAB308', mid: '#A16207', deep: '#713F12', dark: '#422006',
    t1: '#FDE047', t2: '#854D0E', rim: '#FDE68A', glint: '#FFFBEB',
  },
  lotr_battle: {
    name: 'Oliva Élfica',
    hi: '#ECFCCB', bright: '#A3E635', mid: '#4D7C0F', deep: '#365314', dark: '#1A2E05',
    t1: '#BEF264', t2: '#3F6212', rim: '#FEF08A', glint: '#F7FEE7',
  },
  // Rojos, rosas y magentas
  wyrmspan: {
    name: 'Granate Dragón',
    hi: '#FFE4E6', bright: '#F43F5E', mid: '#9D174D', deep: '#500724', dark: '#2B0314',
    t1: '#FB7185', t2: '#831843', rim: '#FDA4AF', glint: '#FFF1F2',
  },
  splendor_marvel: {
    name: 'Rubí Infinito',
    hi: '#FEE2E2', bright: '#F87171', mid: '#DC2626', deep: '#991B1B', dark: '#450A0A',
    t1: '#FCA5A5', t2: '#B91C1C', rim: '#FDE68A', glint: '#FEF08A',
  },
  traitors_on_board: {
    name: 'Carmesí Plata',
    hi: '#F1F5F9', bright: '#EF4444', mid: '#991B1B', deep: '#5B0B0B', dark: '#2A0404',
    t1: '#F87171', t2: '#7F1D1D', rim: '#CBD5E1', glint: '#FEE2E2',
  },
  sushi_go: {
    name: 'Coral Salmón',
    hi: '#FFF1F2', bright: '#FDA4AF', mid: '#FB7185', deep: '#E11D48', dark: '#881337',
    t1: '#FECDD3', t2: '#F43F5E', rim: '#FFE4E6', glint: '#FFFFFF',
  },
  got_five: {
    name: 'Turmalina Fucsia',
    hi: '#FCE7F3', bright: '#F472B6', mid: '#DB2777', deep: '#9D174D', dark: '#500724',
    t1: '#F9A8D4', t2: '#BE185D', rim: '#FBCFE8', glint: '#FDF2F8',
  },
  sleeping_queens: {
    name: 'Cuarzo Rosa',
    hi: '#FFF1F2', bright: '#F9A8D4', mid: '#F472B6', deep: '#BE185D', dark: '#831843',
    t1: '#FBCFE8', t2: '#EC4899', rim: '#FDE68A', glint: '#FFFFFF',
  },
  unstable_unicorns: {
    name: 'Fucsia Prisma',
    hi: '#FDF4FF', bright: '#F0ABFC', mid: '#D946EF', deep: '#86198F', dark: '#4A044E',
    t1: '#F5D0FE', t2: '#C026D3', rim: '#FAE8FF', glint: '#FFFFFF',
  },
  // Naranjas, ámbares y amarillos
  terraforming_mars: {
    name: 'Ámbar Marciano',
    hi: '#FFEDD5', bright: '#FB923C', mid: '#C2410C', deep: '#7C2D12', dark: '#431407',
    t1: '#FDBA74', t2: '#9A3412', rim: '#FED7AA', glint: '#FEF08A',
  },
  propolis: {
    name: 'Miel Dorada',
    hi: '#FEF3C7', bright: '#FBBF24', mid: '#D97706', deep: '#92400E', dark: '#451A03',
    t1: '#FDE68A', t2: '#B45309', rim: '#FEF08A', glint: '#FFFBEB',
  },
  ttr_europa: {
    name: 'Topacio Ocre',
    hi: '#FEF3C7', bright: '#F59E0B', mid: '#B45309', deep: '#78350F', dark: '#451A03',
    t1: '#FCD34D', t2: '#92400E', rim: '#FDE68A', glint: '#FEF9C3',
  },
  jaipur: {
    name: 'Citrino Solar',
    hi: '#FEFCE8', bright: '#FDE047', mid: '#EAB308', deep: '#A16207', dark: '#713F12',
    t1: '#FEF08A', t2: '#CA8A04', rim: '#FEF9C3', glint: '#FFFFFF',
  },
  exploding_kittens: {
    name: 'Fuego Naranja',
    hi: '#FFEDD5', bright: '#FDBA74', mid: '#F97316', deep: '#C2410C', dark: '#7C2D12',
    t1: '#FED7AA', t2: '#EA580C', rim: '#FEF08A', glint: '#FFFFFF',
  },
  flamecraft: {
    name: 'Ópalo de Fuego',
    hi: '#FFF7ED', bright: '#FB923C', mid: '#E05A2B', deep: '#9A2B18', dark: '#4A120A',
    t1: '#FDBA74', t2: '#C2410C', rim: '#FDE68A', glint: '#FFFBEB',
  },
  // Verdes y violetas
  harmonies: {
    name: 'Esmeralda Bosque',
    hi: '#D1FAE5', bright: '#34D399', mid: '#059669', deep: '#065F46', dark: '#022C22',
    t1: '#6EE7B7', t2: '#047857', rim: '#A7F3D0', glint: '#ECFDF5',
  },
  monopoly_deal: {
    name: 'Jade Menta',
    hi: '#ECFDF5', bright: '#6EE7B7', mid: '#10B981', deep: '#047857', dark: '#064E3B',
    t1: '#A7F3D0', t2: '#059669', rim: '#D1FAE5', glint: '#FFFFFF',
  },
  virus: {
    name: 'Peridoto',
    hi: '#F7FEE7', bright: '#BEF264', mid: '#65A30D', deep: '#3F6212', dark: '#1A2E05',
    t1: '#D9F99D', t2: '#4D7C0F', rim: '#ECFCCB', glint: '#FFFFFF',
  },
  odin: {
    name: 'Tanzanita',
    hi: '#EEF2FF', bright: '#818CF8', mid: '#4338CA', deep: '#312E81', dark: '#1E1B4B',
    t1: '#A5B4FC', t2: '#3730A3', rim: '#C7D2FE', glint: '#E0E7FF',
  },
  flip_7: {
    name: 'Amatista Viva',
    hi: '#F3E8FF', bright: '#C084FC', mid: '#9333EA', deep: '#6B21A8', dark: '#3B0764',
    t1: '#D8B4FE', t2: '#7E22CE', rim: '#E9D5FF', glint: '#FAF5FF',
  },
  // Juegos externos / extras
  ext_uno_flip: {
    name: 'Prisma Dual',
    hi: '#CFFAFE', bright: '#C084FC', mid: '#7E22CE', deep: '#0891B2', dark: '#164E63',
    t1: '#D8B4FE', t2: '#0E7490', rim: '#67E8F9', glint: '#F3E8FF',
  },
  ext_demo_crazy: {
    name: 'Mandarina',
    hi: '#FFEDD5', bright: '#FB923C', mid: '#EA580C', deep: '#9A3412', dark: '#431407',
    t1: '#FDBA74', t2: '#C2410C', rim: '#FED7AA', glint: '#FFFFFF',
  },
  ext_monopoly_cheaters: {
    name: 'Rubí Pizarra',
    hi: '#FEE2E2', bright: '#F87171', mid: '#B91C1C', deep: '#334155', dark: '#0F172A',
    t1: '#FCA5A5', t2: '#475569', rim: '#F1F5F9', glint: '#FEE2E2',
  },
};

function _hexToHslObj(hex) {
  const clean = String(hex || '#10B981').replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0; let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function _hslToHex(h, s, l) {
  const hh = ((h % 360) + 360) % 360;
  const ss = Math.max(0, Math.min(100, s)) / 100;
  const ll = Math.max(0, Math.min(100, l)) / 100;
  const a = ss * Math.min(ll, 1 - ll);
  const f = (n) => {
    const k = (n + hh / 30) % 12;
    const col = ll - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * col).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function deriveGemPaletteFromHex(hex1, hex2 = '') {
  const { h, s, l } = _hexToHslObj(hex1 || '#10B981');
  const hsl2 = hex2 ? _hexToHslObj(hex2) : { h: (h + 18) % 360, s, l: Math.max(18, l - 14) };
  const sat = Math.max(48, Math.min(88, s));
  const midL = Math.max(36, Math.min(54, l));
  return {
    name: 'Mineral propio',
    hi: _hslToHex(h, Math.min(95, sat + 10), 91),
    bright: _hslToHex(h, Math.min(92, sat + 6), Math.min(72, midL + 18)),
    mid: _hslToHex(h, sat, midL),
    deep: _hslToHex(hsl2.h, Math.min(90, sat + 4), Math.max(24, midL - 16)),
    dark: _hslToHex(hsl2.h, Math.min(85, sat), Math.max(12, midL - 30)),
    t1: _hslToHex(h, Math.min(92, sat + 8), Math.min(80, midL + 24)),
    t2: _hslToHex(hsl2.h, Math.min(90, sat + 4), Math.max(28, midL - 12)),
    rim: _hslToHex((h + 12) % 360, Math.min(90, sat), 84),
    glint: '#FFFFFF',
    isLocked: false,
  };
}

function resolveGameGemPalette(gameObj) {
  if (!gameObj) return MINERAL_GEM_PALETTES.gold;
  const curated = GAME_GEM_PALETTES[gameObj.id];
  if (curated) return { ...curated, isLocked: false };
  return deriveGemPaletteFromHex(gameObj.color, gameObj.color2);
}

const GEM_CUT_LABELS = {
  octa: 'Octogonal',
  brilliant: 'Brillante',
  emerald: 'Esmeralda',
  teardrop: 'Lágrima',
  marquise: 'Marquesa',
  cushion: 'Cojín',
  shield: 'Escudo',
  hex: 'Hexagonal',
  trillion: 'Trillón',
  star8: 'Estrella 8p',
  baguette: 'Baguette',
  pentagon: 'Prisma',
  sunburst: 'Rosa Solar',
  imperial: 'Imperial',
  prism_emerald: 'Esmeralda Estelar',
  flame_star: 'Llama Radial',
  nova_marquise: 'Estrella Marquesa',
};

function badgeMedalSvg(tier = 'gold', symbol = 'trophy', uid = '0', sizeCls = 'w-12 h-12', opts = {}) {
  const customPal = opts && opts.gemPalette ? opts.gemPalette : null;
  const mineralKey = opts && opts.mineral ? opts.mineral : tier;
  const p = (tier === 'locked')
    ? MINERAL_GEM_PALETTES.locked
    : (customPal || MINERAL_GEM_PALETTES[mineralKey] || MINERAL_GEM_PALETTES[tier] || MINERAL_GEM_PALETTES.gold);

  const cutBySymbol = {
    crown:    'octa',       // #1 Ranking / Campeón / Palmarés Dorado (Octogonal Asscher)
    trophy:   'brilliant',  // Récord / Legendaria / Conquistador (Diamante Brillante)
    target:   'emerald',    // Estratega / Balance Coop (Esmeralda Escalonada)
    team:     'emerald',    // Mente Colectiva (Esmeralda)
    flame:    'teardrop',   // Racha / Control Absoluto (Lágrima / Pera)
    bolt:     'marquise',   // Remontada (Marquesa Navette)
    star:     'cushion',    // Regularidad / Espíritu (Cojín)
    dice:     'pentagon',   // Habitual de Mesa (Prisma Pentagonal)
    compass:  'star8',      // Explorador de Colección (Estrella 8 puntas)
    spark:    'star8',      // Canto de las 4 Sirenas (Estrella 8 puntas)
    gem:      'shield',     // Señor de las Coronas (Escudo Heráldico)
    shield:   'shield',     // Sangre Fría (LC) (Escudo Heráldico)
    moon:     'hex',        // Espíritu de Velada (Hexagonal)
    trillion: 'trillion',   // En el Último Suspiro (Trillón)
    baguette: 'baguette',   // De Principio a Fin (Baguette)
    octa:          'octa',
    hex:           'hex',
    star8:         'star8',
    pentagon:      'pentagon',
    sunburst:      'sunburst',
    imperial:      'imperial',
    prism_emerald: 'prism_emerald',
    flame_star:    'flame_star',
    nova_marquise: 'nova_marquise',
  };
  const cut = (opts && opts.cut && GEM_CUT_LABELS[opts.cut]) ? opts.cut : (cutBySymbol[symbol] || 'brilliant');
  const rawMount = opts ? opts.mountLevel : 0;
  const isRelicMount = rawMount === 'relic' || rawMount === 'relic-locked';
  const mountLevel = isRelicMount
    ? (p.isLocked ? 'relic-locked' : 'relic')
    : ((typeof rawMount === 'number' && !p.isLocked) ? rawMount : 0);

  const gid = `gt_${uid}`;
  const sid = `gs_${uid}`;
  const edgeOpacity = p.isLocked ? '0.28' : '0.44';
  const rimOpacity = p.isLocked ? '0.45' : '0.90';

  const starGlint = (x, y, sz = 4.1) => p.isLocked ? '' : `
    <path d="M${x} ${y - sz} L${x + sz * 0.27} ${y - sz * 0.27} L${x + sz} ${y} L${x + sz * 0.27} ${y + sz * 0.27} L${x} ${y + sz} L${x - sz * 0.27} ${y + sz * 0.27} L${x - sz} ${y} L${x - sz * 0.27} ${y - sz * 0.27} Z"
      fill="${p.glint}" fill-opacity="0.93"/>
  `;

  let body = '';
  let outline = '';

  if (cut === 'octa') {
    outline = '19,7 37,7 49,19 49,37 37,49 19,49 7,37 7,19';
    body = `
      <polygon points="19,7 37,7 34,15 22,15" fill="${p.hi}"/>
      <polygon points="37,7 49,19 41,22 34,15" fill="${p.bright}"/>
      <polygon points="49,19 49,37 41,34 41,22" fill="${p.mid}"/>
      <polygon points="49,37 37,49 34,41 41,34" fill="${p.deep}"/>
      <polygon points="37,49 19,49 22,41 34,41" fill="${p.dark}"/>
      <polygon points="19,49 7,37 15,34 22,41" fill="${p.deep}"/>
      <polygon points="7,37 7,19 15,22 15,34" fill="${p.mid}"/>
      <polygon points="7,19 19,7 22,15 15,22" fill="${p.hi}"/>
      <polygon points="22,15 34,15 41,22 41,34 34,41 22,41 15,34 15,22" fill="url(#${gid})"/>
      <polygon points="22,15 34,15 37,18 18,37 15,34 15,22" fill="url(#${sid})"/>
      <polygon points="22,15 34,15 41,22 41,34 34,41 22,41 15,34 15,22" fill="none" stroke="${p.rim}" stroke-opacity="${edgeOpacity}" stroke-width="0.95"/>
      ${starGlint(21.5, 15.5)}
    `;
  } else if (cut === 'brilliant') {
    outline = '13,11 43,11 52,22 28,49 4,22';
    body = `
      <polygon points="13,11 19,22 4,22" fill="${p.hi}"/>
      <polygon points="13,11 43,11 37,22 19,22" fill="url(#${gid})"/>
      <polygon points="43,11 52,22 37,22" fill="${p.bright}"/>
      <polygon points="4,22 19,22 28,49" fill="${p.mid}"/>
      <polygon points="19,22 37,22 28,49" fill="${p.deep}"/>
      <polygon points="37,22 52,22 28,49" fill="${p.dark}"/>
      <polygon points="13,11 32,11 24,22 19,22" fill="url(#${sid})"/>
      <polyline points="4,22 52,22" stroke="${p.rim}" stroke-opacity="${edgeOpacity}" stroke-width="0.9"/>
      <polyline points="13,11 19,22 28,49 37,22 43,11" fill="none" stroke="${p.rim}" stroke-opacity="${edgeOpacity}" stroke-width="0.85"/>
      ${starGlint(15.5, 12.5)}
    `;
  } else if (cut === 'emerald') {
    outline = '18,6 38,6 45,13 45,43 38,50 18,50 11,43 11,13';
    body = `
      <polygon points="18,6 38,6 34.5,14 21.5,14" fill="${p.hi}"/>
      <polygon points="38,6 45,13 38,17.5 34.5,14" fill="${p.bright}"/>
      <polygon points="45,13 45,43 38,38.5 38,17.5" fill="${p.mid}"/>
      <polygon points="45,43 38,50 34.5,42 38,38.5" fill="${p.dark}"/>
      <polygon points="38,50 18,50 21.5,42 34.5,42" fill="${p.dark}"/>
      <polygon points="18,50 11,43 18,38.5 21.5,42" fill="${p.deep}"/>
      <polygon points="11,43 11,13 18,17.5 18,38.5" fill="${p.bright}"/>
      <polygon points="11,13 18,6 21.5,14 18,17.5" fill="${p.hi}"/>
      <polygon points="21.5,14 34.5,14 38,17.5 38,38.5 34.5,42 21.5,42 18,38.5 18,17.5" fill="url(#${gid})"/>
      <polygon points="21.5,14 34.5,14 36,15.5 18,35 18,17.5" fill="url(#${sid})"/>
      <polygon points="20,10.2 36,10.2 41.3,15.5 41.3,40.5 36,45.8 20,45.8 14.7,40.5 14.7,15.5" fill="none" stroke="${p.rim}" stroke-opacity="0.28" stroke-width="0.75"/>
      <polygon points="21.5,14 34.5,14 38,17.5 38,38.5 34.5,42 21.5,42 18,38.5 18,17.5" fill="none" stroke="${p.rim}" stroke-opacity="${edgeOpacity}" stroke-width="0.95"/>
      ${starGlint(20.5, 14.5)}
    `;
  } else if (cut === 'teardrop') {
    outline = '28,5 41,20 45,33 39,45 28,51 17,45 11,33 15,20';
    body = `
      <polygon points="28,5 41,20 35.5,25 28,15" fill="${p.bright}"/>
      <polygon points="41,20 45,33 36.5,34.5 35.5,25" fill="${p.mid}"/>
      <polygon points="45,33 39,45 28,41.5 36.5,34.5" fill="${p.deep}"/>
      <polygon points="39,45 28,51 28,41.5" fill="${p.dark}"/>
      <polygon points="28,51 17,45 28,41.5" fill="${p.deep}"/>
      <polygon points="17,45 11,33 19.5,34.5 28,41.5" fill="${p.mid}"/>
      <polygon points="11,33 15,20 20.5,25 19.5,34.5" fill="${p.bright}"/>
      <polygon points="15,20 28,5 28,15 20.5,25" fill="${p.hi}"/>
      <polygon points="28,15 35.5,25 36.5,34.5 28,41.5 19.5,34.5 20.5,25" fill="url(#${gid})"/>
      <polygon points="28,15 32.5,21 20,34 19.5,34.5 20.5,25" fill="url(#${sid})"/>
      <polygon points="28,15 35.5,25 36.5,34.5 28,41.5 19.5,34.5 20.5,25" fill="none" stroke="${p.rim}" stroke-opacity="${edgeOpacity}" stroke-width="0.9"/>
      ${starGlint(25.5, 16.5)}
    `;
  } else if (cut === 'marquise') {
    outline = '28,4 41,16 45,28 41,40 28,52 15,40 11,28 15,16';
    body = `
      <polygon points="28,4 41,16 28,14" fill="${p.bright}"/>
      <polygon points="41,16 45,28 36,28 28,14" fill="${p.mid}"/>
      <polygon points="45,28 41,40 36,28" fill="${p.deep}"/>
      <polygon points="41,40 28,52 28,42 36,28" fill="${p.dark}"/>
      <polygon points="28,52 15,40 28,42" fill="${p.deep}"/>
      <polygon points="15,40 11,28 20,28 28,42" fill="${p.mid}"/>
      <polygon points="11,28 15,16 20,28" fill="${p.bright}"/>
      <polygon points="15,16 28,4 28,14 20,28" fill="${p.hi}"/>
      <polygon points="28,14 36,28 28,42 20,28" fill="url(#${gid})"/>
      <polygon points="28,14 32,21 24,35 20,28" fill="url(#${sid})"/>
      <polygon points="28,14 36,28 28,42 20,28" fill="none" stroke="${p.rim}" stroke-opacity="${edgeOpacity}" stroke-width="0.95"/>
      ${starGlint(27.5, 14.5)}
    `;
  } else if (cut === 'cushion') {
    outline = '15,8 41,8 48,15 48,41 41,48 15,48 8,41 8,15';
    body = `
      <polygon points="15,8 41,8 28,14" fill="${p.hi}"/>
      <polygon points="41,8 48,15 42,28 28,14" fill="${p.bright}"/>
      <polygon points="48,15 48,41 42,28" fill="${p.mid}"/>
      <polygon points="48,41 41,48 28,42 42,28" fill="${p.deep}"/>
      <polygon points="41,48 15,48 28,42" fill="${p.dark}"/>
      <polygon points="15,48 8,41 14,28 28,42" fill="${p.deep}"/>
      <polygon points="8,41 8,15 14,28" fill="${p.mid}"/>
      <polygon points="8,15 15,8 28,14 14,28" fill="${p.hi}"/>
      <polygon points="28,14 42,28 28,42 14,28" fill="url(#${gid})"/>
      <polygon points="28,14 35,21 21,35 14,28" fill="url(#${sid})"/>
      <polygon points="28,14 42,28 28,42 14,28" fill="none" stroke="${p.rim}" stroke-opacity="${edgeOpacity}" stroke-width="0.95"/>
      ${starGlint(22.5, 19.5)}
    `;
  } else if (cut === 'shield') {
    outline = '9,11 28,5 47,11 44,33 28,51 12,33';
    body = `
      <polygon points="9,11 28,5 28,14 18,17" fill="${p.hi}"/>
      <polygon points="28,5 47,11 38,17 28,14" fill="${p.bright}"/>
      <polygon points="47,11 44,33 36,30 38,17" fill="${p.mid}"/>
      <polygon points="44,33 28,51 28,41 36,30" fill="${p.dark}"/>
      <polygon points="28,51 12,33 20,30 28,41" fill="${p.deep}"/>
      <polygon points="12,33 9,11 18,17 20,30" fill="${p.bright}"/>
      <polygon points="18,17 28,14 38,17 36,30 28,41 20,30" fill="url(#${gid})"/>
      <polygon points="18,17 28,14 33,15.5 20,30" fill="url(#${sid})"/>
      <polygon points="18,17 28,14 38,17 36,30 28,41 20,30" fill="none" stroke="${p.rim}" stroke-opacity="${edgeOpacity}" stroke-width="0.95"/>
      ${starGlint(19, 17)}
    `;
  } else if (cut === 'trillion') {
    // Talla Trillón (triángulo equilátero biselado con mesa interior)
    outline = '23,7 33,7 50,40 45,47 11,47 6,40';
    body = `
      <polygon points="23,7 33,7 30.5,17 25.5,17" fill="${p.hi}"/>
      <polygon points="33,7 50,40 40,36.5 30.5,17" fill="${p.bright}"/>
      <polygon points="50,40 45,47 38,39.5 40,36.5" fill="${p.mid}"/>
      <polygon points="45,47 11,47 18,39.5 38,39.5" fill="${p.dark}"/>
      <polygon points="11,47 6,40 16,36.5 18,39.5" fill="${p.deep}"/>
      <polygon points="6,40 23,7 25.5,17 16,36.5" fill="${p.bright}"/>
      <polygon points="25.5,17 30.5,17 40,36.5 38,39.5 18,39.5 16,36.5" fill="url(#${gid})"/>
      <polygon points="25.5,17 30.5,17 33,22 17,38 16,36.5" fill="url(#${sid})"/>
      <polygon points="25.5,17 30.5,17 40,36.5 38,39.5 18,39.5 16,36.5" fill="none" stroke="${p.rim}" stroke-opacity="${edgeOpacity}" stroke-width="0.95"/>
      ${starGlint(25, 16)}
    `;
  } else if (cut === 'star8') {
    // Talla Estrella 8 puntas (rosa de los vientos facetada, 16 triángulos al centro)
    const stPts = [
      [28,4.5],[32.67,16.73],[44.62,11.38],[39.27,23.33],
      [51.5,28],[39.27,32.67],[44.62,44.62],[32.67,39.27],
      [28,51.5],[23.33,39.27],[11.38,44.62],[16.73,32.67],
      [4.5,28],[16.73,23.33],[11.38,11.38],[23.33,16.73],
    ];
    outline = stPts.map((pt) => `${pt[0]},${pt[1]}`).join(' ');
    const stCols = [
      p.hi, p.mid, p.bright, p.mid, p.bright, p.deep, p.mid, p.dark,
      p.deep, p.dark, p.deep, p.mid, p.bright, p.mid, p.hi, p.bright,
    ];
    const facets = stPts.map((pt, i) => {
      const nxt = stPts[(i + 1) % 16];
      return `<polygon points="${pt[0]},${pt[1]} ${nxt[0]},${nxt[1]} 28,28" fill="${stCols[i]}"/>`;
    }).join('');
    body = `
      ${facets}
      <circle cx="28" cy="28" r="7.5" fill="url(#${sid})"/>
      <polygon points="28,15.5 36.8,19.2 40.5,28 36.8,36.8 28,40.5 19.2,36.8 15.5,28 19.2,19.2" fill="none" stroke="${p.rim}" stroke-opacity="0.30" stroke-width="0.7"/>
      ${starGlint(28, 22, 3.6)}
    `;
  } else if (cut === 'baguette') {
    // Talla Baguette (barra horizontal biselada de doble escalón)
    outline = '11,16 45,16 52,23 52,33 45,40 11,40 4,33 4,23';
    body = `
      <polygon points="11,16 45,16 41,22 15,22" fill="${p.hi}"/>
      <polygon points="45,16 52,23 44,25 41,22" fill="${p.bright}"/>
      <polygon points="52,23 52,33 44,31 44,25" fill="${p.mid}"/>
      <polygon points="52,33 45,40 41,34 44,31" fill="${p.dark}"/>
      <polygon points="45,40 11,40 15,34 41,34" fill="${p.dark}"/>
      <polygon points="11,40 4,33 12,31 15,34" fill="${p.deep}"/>
      <polygon points="4,33 4,23 12,25 12,31" fill="${p.bright}"/>
      <polygon points="4,23 11,16 15,22 12,25" fill="${p.hi}"/>
      <polygon points="15,22 41,22 44,25 44,31 41,34 15,34 12,31 12,25" fill="url(#${gid})"/>
      <polygon points="15,22 41,22 36,22 22,34 15,34 12,31 12,25" fill="url(#${sid})"/>
      <polygon points="15,22 41,22 44,25 44,31 41,34 15,34 12,31 12,25" fill="none" stroke="${p.rim}" stroke-opacity="${edgeOpacity}" stroke-width="0.95"/>
      ${starGlint(16.5, 22.5, 3.6)}
    `;
  } else if (cut === 'pentagon') {
    // Talla Prisma Pentagonal (5 caras equilibradas)
    outline = '28,6.2 49.68,21.95 41.4,47.45 14.6,47.45 6.32,21.95';
    body = `
      <polygon points="28,6.2 49.68,21.95 40.93,24.8 28,15.4" fill="${p.bright}"/>
      <polygon points="49.68,21.95 41.4,47.45 35.99,40 40.93,24.8" fill="${p.mid}"/>
      <polygon points="41.4,47.45 14.6,47.45 20.01,40 35.99,40" fill="${p.dark}"/>
      <polygon points="14.6,47.45 6.32,21.95 15.07,24.8 20.01,40" fill="${p.deep}"/>
      <polygon points="6.32,21.95 28,6.2 28,15.4 15.07,24.8" fill="${p.hi}"/>
      <polygon points="28,15.4 40.93,24.8 35.99,40 20.01,40 15.07,24.8" fill="url(#${gid})"/>
      <polygon points="28,15.4 36,21.2 20,40 15.07,24.8" fill="url(#${sid})"/>
      <polygon points="28,15.4 40.93,24.8 35.99,40 20.01,40 15.07,24.8" fill="none" stroke="${p.rim}" stroke-opacity="${edgeOpacity}" stroke-width="0.95"/>
      ${starGlint(25, 16.5)}
    `;
  } else if (cut === 'sunburst') {
    // Reliquia: Rosa Solar de 8 puntas reales (16 facetas radiales + corona octogonal central)
    const sbPts = [
      [28,5],[34.28,12.85],[44.26,11.74],[43.15,21.72],
      [51,28],[43.15,34.28],[44.26,44.26],[34.28,43.15],
      [28,51],[21.72,43.15],[11.74,44.26],[12.85,34.28],
      [5,28],[12.85,21.72],[11.74,11.74],[21.72,12.85],
    ];
    outline = sbPts.map((pt) => `${pt[0]},${pt[1]}`).join(' ');
    const sbCols = [
      p.hi, p.bright, p.hi, p.mid, p.bright, p.deep, p.mid, p.dark,
      p.deep, p.dark, p.deep, p.mid, p.bright, p.mid, p.hi, p.bright,
    ];
    const sbFacets = sbPts.map((pt, i) => {
      const nxt = sbPts[(i + 1) % 16];
      return `<polygon points="${pt[0]},${pt[1]} ${nxt[0]},${nxt[1]} 28,28" fill="${sbCols[i]}"/>`;
    }).join('');
    body = `
      ${sbFacets}
      <polygon points="24,18.5 32,18.5 37.5,24 37.5,32 32,37.5 24,37.5 18.5,32 18.5,24" fill="url(#${gid})"/>
      <polygon points="24,18.5 32,18.5 34.5,21 21,34.5 18.5,32 18.5,24" fill="url(#${sid})"/>
      <polygon points="24,18.5 32,18.5 37.5,24 37.5,32 32,37.5 24,37.5 18.5,32 18.5,24" fill="none" stroke="${p.rim}" stroke-opacity="${edgeOpacity}" stroke-width="0.9"/>
      ${starGlint(23.5, 19.5, 3.8)}
    `;
  } else if (cut === 'imperial') {
    // Reliquia: Diamante Imperial Multi-faceta (12 facetas en estrella + pabellón de 4 aristas)
    outline = '14,10 42,10 51,22 28,50 5,22';
    body = `
      <polygon points="5,22 14,10 17,22" fill="${p.hi}"/>
      <polygon points="14,10 20,15 17,22" fill="${p.bright}"/>
      <polygon points="14,10 42,10 36,15 20,15" fill="${p.hi}"/>
      <polygon points="20,15 28,22 17,22" fill="${p.t1}"/>
      <polygon points="20,15 36,15 28,22" fill="url(#${gid})"/>
      <polygon points="36,15 39,22 28,22" fill="${p.bright}"/>
      <polygon points="42,10 39,22 36,15" fill="${p.mid}"/>
      <polygon points="42,10 51,22 39,22" fill="${p.bright}"/>
      <polygon points="5,22 17,22 28,50" fill="${p.mid}"/>
      <polygon points="17,22 28,22 28,50" fill="${p.bright}"/>
      <polygon points="28,22 39,22 28,50" fill="${p.deep}"/>
      <polygon points="39,22 51,22 28,50" fill="${p.dark}"/>
      <polygon points="14,10 34,10 28,22 17,22" fill="url(#${sid})"/>
      <polyline points="5,22 51,22" stroke="${p.rim}" stroke-opacity="${edgeOpacity}" stroke-width="0.9"/>
      <polyline points="14,10 20,15 28,22 36,15 42,10" fill="none" stroke="${p.rim}" stroke-opacity="${edgeOpacity}" stroke-width="0.8"/>
      <polyline points="17,22 28,50 39,22" fill="none" stroke="${p.rim}" stroke-opacity="${edgeOpacity}" stroke-width="0.8"/>
      <line x1="28" y1="22" x2="28" y2="50" stroke="${p.rim}" stroke-opacity="0.34" stroke-width="0.75"/>
      ${starGlint(20, 14.5, 3.9)}
    `;
  } else if (cut === 'prism_emerald') {
    // Reliquia: Esmeralda Estelar (bisel escalonado + corazón radial de 8 facetas)
    outline = '18,6 38,6 45,13 45,43 38,50 18,50 11,43 11,13';
    body = `
      <polygon points="18,6 38,6 35,14 21,14" fill="${p.hi}"/>
      <polygon points="38,6 45,13 38,17.5 35,14" fill="${p.bright}"/>
      <polygon points="45,13 45,43 38,38.5 38,17.5" fill="${p.mid}"/>
      <polygon points="45,43 38,50 35,42 38,38.5" fill="${p.dark}"/>
      <polygon points="38,50 18,50 21,42 35,42" fill="${p.dark}"/>
      <polygon points="18,50 11,43 18,38.5 21,42" fill="${p.deep}"/>
      <polygon points="11,43 11,13 18,17.5 18,38.5" fill="${p.bright}"/>
      <polygon points="11,13 18,6 21,14 18,17.5" fill="${p.hi}"/>
      <polygon points="21,14 35,14 28,28" fill="${p.t1}"/>
      <polygon points="35,14 38,17.5 28,28" fill="${p.bright}"/>
      <polygon points="38,17.5 38,38.5 28,28" fill="${p.mid}"/>
      <polygon points="38,38.5 35,42 28,28" fill="${p.deep}"/>
      <polygon points="35,42 21,42 28,28" fill="${p.dark}"/>
      <polygon points="21,42 18,38.5 28,28" fill="${p.deep}"/>
      <polygon points="18,38.5 18,17.5 28,28" fill="${p.bright}"/>
      <polygon points="18,17.5 21,14 28,28" fill="${p.hi}"/>
      <polygon points="21,14 35,14 38,17.5 38,38.5 35,42 21,42 18,38.5 18,17.5" fill="url(#${sid})"/>
      <polygon points="21,14 35,14 38,17.5 38,38.5 35,42 21,42 18,38.5 18,17.5" fill="none" stroke="${p.rim}" stroke-opacity="${edgeOpacity}" stroke-width="0.95"/>
      <line x1="21" y1="14" x2="35" y2="42" stroke="${p.rim}" stroke-opacity="0.28" stroke-width="0.7"/>
      <line x1="35" y1="14" x2="21" y2="42" stroke="${p.rim}" stroke-opacity="0.28" stroke-width="0.7"/>
      ${starGlint(28, 22, 3.8)}
    `;
  } else if (cut === 'flame_star') {
    // Reliquia: Llama Radial (gota/pera facetada con núcleo estelar de 16 aristas)
    outline = '28,4.5 41.5,19.5 46,33 39.5,45.5 28,51.5 16.5,45.5 10,33 14.5,19.5';
    body = `
      <polygon points="28,4.5 41.5,19.5 35.5,24.5 28,15.5" fill="${p.bright}"/>
      <polygon points="41.5,19.5 46,33 37,33.5 35.5,24.5" fill="${p.mid}"/>
      <polygon points="46,33 39.5,45.5 33,40.5 37,33.5" fill="${p.deep}"/>
      <polygon points="39.5,45.5 28,51.5 28,43 33,40.5" fill="${p.dark}"/>
      <polygon points="28,51.5 16.5,45.5 23,40.5 28,43" fill="${p.deep}"/>
      <polygon points="16.5,45.5 10,33 19,33.5 23,40.5" fill="${p.mid}"/>
      <polygon points="10,33 14.5,19.5 20.5,24.5 19,33.5" fill="${p.bright}"/>
      <polygon points="14.5,19.5 28,4.5 28,15.5 20.5,24.5" fill="${p.hi}"/>
      <polygon points="28,15.5 35.5,24.5 28,31" fill="${p.t1}"/>
      <polygon points="35.5,24.5 37,33.5 28,31" fill="${p.bright}"/>
      <polygon points="37,33.5 33,40.5 28,31" fill="${p.mid}"/>
      <polygon points="33,40.5 28,43 28,31" fill="${p.deep}"/>
      <polygon points="28,43 23,40.5 28,31" fill="${p.dark}"/>
      <polygon points="23,40.5 19,33.5 28,31" fill="${p.mid}"/>
      <polygon points="19,33.5 20.5,24.5 28,31" fill="${p.bright}"/>
      <polygon points="20.5,24.5 28,15.5 28,31" fill="${p.hi}"/>
      <polygon points="28,15.5 35.5,24.5 37,33.5 33,40.5 28,43 23,40.5 19,33.5 20.5,24.5" fill="none" stroke="${p.rim}" stroke-opacity="${edgeOpacity}" stroke-width="0.9"/>
      ${starGlint(28, 26, 3.8)}
    `;
  } else if (cut === 'nova_marquise') {
    // Reliquia: Estrella Marquesa (estrella astral de 4 puntas afiladas con 8 facetas radiales)
    const nmPts = [[28,4],[35.5,19],[49,28],[35.5,37],[28,52],[20.5,37],[7,28],[20.5,19]];
    outline = nmPts.map((pt) => `${pt[0]},${pt[1]}`).join(' ');
    const nmCols = [p.hi, p.mid, p.bright, p.dark, p.deep, p.mid, p.bright, p.hi];
    const nmFacets = nmPts.map((pt, i) => {
      const nxt = nmPts[(i + 1) % 8];
      return `<polygon points="${pt[0]},${pt[1]} ${nxt[0]},${nxt[1]} 28,28" fill="${nmCols[i]}"/>`;
    }).join('');
    body = `
      ${nmFacets}
      <polygon points="28,14 33,23 41,28 33,33 28,42 23,33 15,28 23,23" fill="url(#${sid})"/>
      <line x1="28" y1="4" x2="28" y2="52" stroke="${p.rim}" stroke-opacity="${edgeOpacity}" stroke-width="0.85"/>
      <line x1="7" y1="28" x2="49" y2="28" stroke="${p.rim}" stroke-opacity="${edgeOpacity}" stroke-width="0.85"/>
      ${starGlint(28, 22, 3.8)}
    `;
  } else {
    // Talla Hexagonal Estrella (6 facetas radiales)
    outline = '28,5 47,16 47,40 28,51 9,40 9,16';
    body = `
      <polygon points="28,5 47,16 39,20.5 28,14" fill="${p.bright}"/>
      <polygon points="47,16 47,40 39,35.5 39,20.5" fill="${p.mid}"/>
      <polygon points="47,40 28,51 28,42 39,35.5" fill="${p.dark}"/>
      <polygon points="28,51 9,40 17,35.5 28,42" fill="${p.deep}"/>
      <polygon points="9,40 9,16 17,20.5 17,35.5" fill="${p.mid}"/>
      <polygon points="9,16 28,5 28,14 17,20.5" fill="${p.hi}"/>
      <polygon points="28,14 39,20.5 39,35.5 28,42 17,35.5 17,20.5" fill="url(#${gid})"/>
      <polygon points="28,14 34,17.5 17,35.5 17,20.5" fill="url(#${sid})"/>
      <polygon points="28,14 39,20.5 39,35.5 28,42 17,35.5 17,20.5" fill="none" stroke="${p.rim}" stroke-opacity="${edgeOpacity}" stroke-width="0.95"/>
      ${starGlint(23, 17)}
    `;
  }

  // Engaste metálico progresivo para Hitos de Carrera (I: pura, II: bronce, III: plata, IV: oro, V: prismática)
  let mountBack = '';
  let mountFront = '';
  let gemScale = 1;
  if (mountLevel === 'relic') {
    gemScale = 0.75;
    mountBack = `
      <circle cx="28" cy="28" r="23.6" fill="none" stroke="${p.mid}" stroke-opacity="0.78" stroke-width="1.75"/>
      <circle cx="28" cy="28" r="20.8" fill="none" stroke="${p.bright}" stroke-opacity="0.40" stroke-width="0.85"/>
    `;
    mountFront = `
      <rect x="26.1" y="2.5" width="3.8" height="3.8" rx="0.8" transform="rotate(45 28 4.4)" fill="${p.mid}" stroke="${p.deep}" stroke-width="0.65"/>
      <rect x="49.7" y="26.1" width="3.8" height="3.8" rx="0.8" transform="rotate(45 51.6 28)" fill="${p.mid}" stroke="${p.deep}" stroke-width="0.65"/>
      <rect x="26.1" y="49.7" width="3.8" height="3.8" rx="0.8" transform="rotate(45 28 51.6)" fill="${p.mid}" stroke="${p.deep}" stroke-width="0.65"/>
      <rect x="2.5" y="26.1" width="3.8" height="3.8" rx="0.8" transform="rotate(45 4.4 28)" fill="${p.mid}" stroke="${p.deep}" stroke-width="0.65"/>
    `;
  } else if (mountLevel === 'relic-locked') {
    gemScale = 0.75;
    mountBack = `
      <circle cx="28" cy="28" r="23.6" fill="none" stroke="#64748B" stroke-opacity="0.42" stroke-width="1.35" stroke-dasharray="2.5 2.5"/>
    `;
    mountFront = `
      <circle cx="28" cy="4.4" r="1.4" fill="#64748B" fill-opacity="0.55"/>
      <circle cx="51.6" cy="28" r="1.4" fill="#64748B" fill-opacity="0.55"/>
      <circle cx="28" cy="51.6" r="1.4" fill="#64748B" fill-opacity="0.55"/>
      <circle cx="4.4" cy="28" r="1.4" fill="#64748B" fill-opacity="0.55"/>
    `;
  } else if (mountLevel === 2) {
    gemScale = 0.77;
    mountBack = `<circle cx="28" cy="28" r="23.6" fill="none" stroke="#C2410C" stroke-opacity="0.76" stroke-width="1.65"/>`;
    mountFront = `
      <circle cx="28" cy="4.4" r="1.8" fill="#EA580C" stroke="#9A3412" stroke-width="0.55"/>
      <circle cx="51.6" cy="28" r="1.8" fill="#EA580C" stroke="#9A3412" stroke-width="0.55"/>
      <circle cx="28" cy="51.6" r="1.8" fill="#EA580C" stroke="#9A3412" stroke-width="0.55"/>
      <circle cx="4.4" cy="28" r="1.8" fill="#EA580C" stroke="#9A3412" stroke-width="0.55"/>
    `;
  } else if (mountLevel === 3) {
    gemScale = 0.76;
    mountBack = `
      <circle cx="28" cy="28" r="23.6" fill="none" stroke="#94A3B8" stroke-opacity="0.88" stroke-width="1.8"/>
      <circle cx="28" cy="28" r="20.9" fill="none" stroke="#64748B" stroke-opacity="0.34" stroke-width="0.85"/>
    `;
    mountFront = `
      <rect x="26.2" y="2.6" width="3.6" height="3.6" rx="0.7" transform="rotate(45 28 4.4)" fill="#94A3B8" stroke="#475569" stroke-width="0.65"/>
      <rect x="49.8" y="26.2" width="3.6" height="3.6" rx="0.7" transform="rotate(45 51.6 28)" fill="#94A3B8" stroke="#475569" stroke-width="0.65"/>
      <rect x="26.2" y="49.8" width="3.6" height="3.6" rx="0.7" transform="rotate(45 28 51.6)" fill="#94A3B8" stroke="#475569" stroke-width="0.65"/>
      <rect x="2.6" y="26.2" width="3.6" height="3.6" rx="0.7" transform="rotate(45 4.4 28)" fill="#94A3B8" stroke="#475569" stroke-width="0.65"/>
    `;
  } else if (mountLevel === 4) {
    gemScale = 0.75;
    mountBack = `
      <circle cx="28" cy="28" r="23.6" fill="none" stroke="#D97706" stroke-opacity="0.92" stroke-width="2.0"/>
      <circle cx="28" cy="28" r="20.8" fill="none" stroke="#F59E0B" stroke-opacity="0.45" stroke-width="0.9"/>
    `;
    mountFront = `
      <rect x="26.0" y="2.4" width="4.0" height="4.0" rx="0.7" transform="rotate(45 28 4.4)" fill="#F59E0B" stroke="#B45309" stroke-width="0.65"/>
      <rect x="49.6" y="26.0" width="4.0" height="4.0" rx="0.7" transform="rotate(45 51.6 28)" fill="#F59E0B" stroke="#B45309" stroke-width="0.65"/>
      <rect x="26.0" y="49.6" width="4.0" height="4.0" rx="0.7" transform="rotate(45 28 51.6)" fill="#F59E0B" stroke="#B45309" stroke-width="0.65"/>
      <rect x="2.4" y="26.0" width="4.0" height="4.0" rx="0.7" transform="rotate(45 4.4 28)" fill="#F59E0B" stroke="#B45309" stroke-width="0.65"/>
    `;
  } else if (mountLevel >= 5) {
    gemScale = 0.74;
    mountBack = `
      <circle cx="28" cy="28" r="23.8" fill="none" stroke="url(#mt_${uid})" stroke-width="2.2"/>
      <circle cx="28" cy="28" r="20.8" fill="none" stroke="#D97706" stroke-opacity="0.48" stroke-width="0.9"/>
    `;
    mountFront = `
      <rect x="26.0" y="2.2" width="4.0" height="4.0" rx="0.7" transform="rotate(45 28 4.2)" fill="#F59E0B" stroke="#92400E" stroke-width="0.65"/>
      <rect x="49.8" y="26.0" width="4.0" height="4.0" rx="0.7" transform="rotate(45 51.8 28)" fill="#10B981" stroke="#065F46" stroke-width="0.65"/>
      <rect x="26.0" y="49.8" width="4.0" height="4.0" rx="0.7" transform="rotate(45 28 51.8)" fill="#9333EA" stroke="#581C87" stroke-width="0.65"/>
      <rect x="2.2" y="26.0" width="4.0" height="4.0" rx="0.7" transform="rotate(45 4.2 28)" fill="#0EA5B7" stroke="#0E7490" stroke-width="0.65"/>
    `;
  }

  const gemTransform = gemScale < 1 ? ` transform="translate(28 28) scale(${gemScale}) translate(-28 -28)"` : '';

  return `
    <svg class="${sizeCls} shrink-0 gem-cut-svg" viewBox="0 0 56 56" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="${gid}" x1="12" y1="10" x2="44" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${p.t1}"/>
          <stop offset="52%" stop-color="${p.mid}"/>
          <stop offset="100%" stop-color="${p.t2}"/>
        </linearGradient>
        <linearGradient id="${sid}" x1="12" y1="10" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="${p.isLocked ? '0.08' : '0.46'}"/>
          <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
        </linearGradient>
        ${mountLevel >= 5 ? `
          <linearGradient id="mt_${uid}" x1="4" y1="4" x2="52" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#FEF08A"/>
            <stop offset="35%" stop-color="#34D399"/>
            <stop offset="68%" stop-color="#C084FC"/>
            <stop offset="100%" stop-color="#F59E0B"/>
          </linearGradient>
        ` : ''}
      </defs>
      ${mountBack}
      <g${gemTransform}>
        ${body}
        <polygon points="${outline}" fill="none" stroke="${p.rim}" stroke-opacity="${rimOpacity}" stroke-width="1.35" stroke-linejoin="round"/>
      </g>
      ${mountFront}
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

const GEM_SHOWCASE_META = {
  // Las 6 Reliquias (engastadas)
  'gold:sunburst':          { label: 'Trono',       cut: 'Rosa Solar',        isRelic: true, order: 1 },
  'aqua:imperial':          { label: 'Cénit',       cut: 'Imperial',          isRelic: true, order: 2 },
  'emerald:prism_emerald':  { label: 'Mente',       cut: 'Esmeralda Estelar', isRelic: true, order: 3 },
  'ruby:flame_star':        { label: 'Ímpetu',      cut: 'Llama Radial',      isRelic: true, order: 4 },
  'amethyst:nova_marquise': { label: 'Caos',        cut: 'Estrella Marquesa', isRelic: true, order: 5 },
  'opal:star8':             { label: 'Dominio',     cut: 'Estrella 8p',       isRelic: true, order: 6 },
  // Gemas por juego (sueltas, teñidas por mineral del juego)
  'gold:crown':             { label: 'Campeón',     cut: 'Octogonal',         order: 10 },
  'gold:trophy':            { label: 'Récord',      cut: 'Brillante',         order: 11 },
  'platinum:star':          { label: 'Regularidad', cut: 'Cojín',             order: 12 },
  'sapphire:gem':           { label: 'Coronas',     cut: 'Escudo',            order: 13 },
  'amethyst:star':          { label: 'Espíritu',    cut: 'Cojín',             order: 14 },
  'emerald:team':           { label: 'Equipo',      cut: 'Esmeralda',         order: 15 },
};

function _computeAllBadgesCore(sourceMatches = matchHistory, playerCtx = null) {
  const globalBadges = [];
  const gameSections = [];
  const allowedKeys = playerCtx?.allowedKeys || null;
  const isDirectDuel = playerCtx?.mode === 'vs' && playerCtx?.vsScope === 'together';

  if (!sourceMatches || sourceMatches.length === 0) {
    return { globalBadges, gameSections, medalTable: [], totalBadgesCount: 0 };
  }

  const isAllowed = (name) => !allowedKeys || allowedKeys.has(normName(name));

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

  // 1) Estadísticas globales por jugador + pruebas detalladas para el expediente de las 6 Reliquias
  const gPlayers = {};
  const chronologicalAll = [...sourceMatches].sort((a, b) => matchChronoKey(a).localeCompare(matchChronoKey(b)));

  const bestScoreByPlayer = {};
  const bestComebackByPlayer = {};

  chronologicalAll.forEach((m) => {
    const isCoopMatch = getMatchScoringType(m) === 'coop';
    const matchGameObj = getGameById(m.gameId);
    const shortGame = getCompactGameName(matchGameObj);
    const dispDate = formatDisplayDate(m.date, m.createdAtMs);
    const allNamesInMatch = (m.players || []).map((x) => (x.name || '').trim()).filter(Boolean);

    (m.players || []).forEach((p) => {
      const name = (p.name || '').trim();
      if (!name || !isAllowed(name)) return;
      if (!gPlayers[name]) {
        gPlayers[name] = {
          name,
          plays: 0,
          compPlays: 0,
          wins: 0,
          curStreak: 0,
          curChain: [],
          maxStreak: 0,
          bestChain: [],
          byGame: {},
        };
      }
      const st = gPlayers[name];
      st.plays += 1;

      if (!isCoopMatch) {
        st.compPlays += 1;
        if (!st.byGame[m.gameId]) {
          st.byGame[m.gameId] = {
            gameId: m.gameId,
            gameName: shortGame,
            gameIcon: matchGameObj.icon || 'dice',
            gameColor: matchGameObj.color || '#227554',
            plays: 0,
            wins: 0,
          };
        }
        st.byGame[m.gameId].plays += 1;

        if (didPlayerWinInContext(m, p)) {
          st.wins += 1;
          st.byGame[m.gameId].wins += 1;
          st.curStreak += 1;
          st.curChain.push({
            matchId: m.id,
            gameId: m.gameId,
            gameName: shortGame,
            gameIcon: matchGameObj.icon || 'dice',
            gameColor: matchGameObj.color || '#227554',
            date: dispDate,
          });
          if (st.curStreak >= st.maxStreak) {
            st.maxStreak = st.curStreak;
            st.bestChain = [...st.curChain];
          }
        } else {
          st.curStreak = 0;
          st.curChain = [];
        }
      }

      if (p.score !== null && p.score !== undefined && !isNaN(p.score) && !matchGameObj.lowestWins) {
        const sc = Number(p.score);
        const prevBest = bestScoreByPlayer[name];
        if (!prevBest || sc > prevBest.score) {
          bestScoreByPlayer[name] = {
            name,
            score: sc,
            matchId: m.id,
            gameId: m.gameId,
            gameName: shortGame,
            gameIcon: matchGameObj.icon || 'dice',
            gameColor: matchGameObj.color || '#227554',
            date: dispDate,
            subtitle: `${shortGame} · ${dispDate}`,
            opponents: allNamesInMatch.filter((nm) => normName(nm) !== normName(name)),
          };
        }
      }
    });

    // Mayor remontada épica detectada en desglose de rondas
    const snap = m.meta?.calcSnapshot;
    if (typeof extractRoundBreakdownModel === 'function' && snap?.kind && snap?.state && ROUND_BREAKDOWN_KINDS.has(snap.kind)) {
      const model = extractRoundBreakdownModel(m);
      const winPl = model?.players?.[0];
      if (model?.story?.type === 'comeback' && winPl?.isWinner && isAllowed(winPl.name)) {
        const baseMin = { ssp: 10, skullking: 50, flip7: 40, odin: 4, sushigo: 8 }[snap.kind] ?? 12;
        let maxGap = 0;
        const R = model.rows.length;
        for (let r = 0; r < R - 1; r++) {
          const cums = model.rows[r].cells.map((c) => Number(c.cum) || 0);
          if (cums.length < 2) continue;
          const wC = cums[0];
          const others = cums.slice(1);
          const bestO = model.lowerWins ? Math.min(...others) : Math.max(...others);
          const def = model.lowerWins ? (wC - bestO) : (bestO - wC);
          if (def > maxGap) maxGap = def;
        }
        if (maxGap > 0) {
          const normRatio = maxGap / Math.max(1, baseMin);
          const cand = {
            name: winPl.name,
            gap: maxGap,
            ratio: normRatio,
            lowerWins: Boolean(model.lowerWins),
            matchId: m.id,
            gameId: m.gameId,
            gameName: shortGame,
            gameIcon: matchGameObj.icon || 'dice',
            gameColor: matchGameObj.color || '#227554',
            date: dispDate,
            subtitle: `${shortGame} · ${dispDate}`,
            storyTitle: model.story.title || 'Remontada épica',
            storyDetail: model.story.detail || '',
          };
          const prevCb = bestComebackByPlayer[winPl.name];
          if (!prevCb || cand.ratio > prevCb.ratio || (Math.abs(cand.ratio - prevCb.ratio) < 0.001 && cand.gap >= prevCb.gap)) {
            bestComebackByPlayer[winPl.name] = cand;
          }
        }
      }
    }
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

  // 2) Gemas POR JUEGO (calculadas antes de la 6.ª Reliquia para conocer el Dominio por tableros)
  const byGameMap = {};
  sourceMatches.forEach((m) => {
    if (!byGameMap[m.gameId]) byGameMap[m.gameId] = [];
    byGameMap[m.gameId].push(m);
  });

  const sortedGameIds = Object.keys(byGameMap).sort((a, b) => byGameMap[b].length - byGameMap[a].length);
  const champGamesByPlayer = {};

  sortedGameIds.forEach((gid) => {
    const g = getGameById(gid);
    const shortG = getCompactGameName(g);
    const gameGemPal = resolveGameGemPalette(g);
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
        title: hasLevels ? 'Mente Colectiva' : `Superviviente · ${shortG}`,
        shortTitle: hasLevels ? 'Mente Colectiva' : 'Balance Coop',
        subtitle: hasLevels ? 'Nivel máximo en equipo' : `${coopWins} de ${coopMatches.length} superadas`,
        tier: 'emerald',
        symbol: hasLevels ? 'team' : 'target',
        holders: teamHolders,
        metric: hasLevels ? `Nivel ${maxLevel}` : `${coopRate}%`,
        detail: `${coopWins}/${coopMatches.length} superadas`,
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

      const champFullTitle = g.scoringType === 'winner_only'
        ? (g.extraType === 'last_bullet' ? 'Pistolero PvP' : `Campeón de ${shortG}`)
        : `Campeón de ${shortG}`;
      const champShortTitle = g.extraType === 'last_bullet' ? 'Pistolero PvP' : 'Campeón';

      let champHoldersHere = [];
      let champInfoHere = null;
      if (isDirectDuel) {
        const gMostWins = topHolders(gpList, (x) => x.wins, 1);
        if (gMostWins && (gMostWins.holders.length === 1 || gMostWins.value >= 2)) {
          champHoldersHere = gMostWins.holders;
          champInfoHere = {
            gameId: g.id,
            gameName: shortG,
            gameIcon: g.icon || 'dice',
            gameColor: g.color || '#227554',
            gemPalette: gameGemPal,
            metric: `${gMostWins.value}V`,
            detail: `${gMostWins.value}/${compMatches.length} duelos`,
          };
          badges.push({
            id: `${gid}_wins`,
            title: champFullTitle,
            shortTitle: champShortTitle,
            subtitle: `${gMostWins.value} de ${compMatches.length} ${compMatches.length === 1 ? 'duelo' : 'duelos'}`,
            tier: 'gold',
            symbol: 'crown',
            holders: gMostWins.holders,
            metric: `${gMostWins.value}V`,
            detail: `${gMostWins.value}/${compMatches.length} duelos`,
          });
        }
      } else {
        const eligibleChamp = gpList.filter((x) => x.plays >= 2 && x.wins >= 1);
        if (eligibleChamp.length > 0) {
          const scored = eligibleChamp.map((x) => ({
            ...x,
            rate: x.wins / x.plays,
            ratePct: Math.round((x.wins / x.plays) * 100),
          }));
          scored.sort((a, b) => (b.rate - a.rate) || (b.wins - a.wins));
          const best = scored[0];
          const topChamps = scored.filter((x) => Math.abs(x.rate - best.rate) < 0.0001 && x.wins === best.wins);
          if ((best.wins >= 2 || best.rate >= 0.5) && topChamps.length <= 2) {
            champHoldersHere = topChamps.map((x) => x.name);
            champInfoHere = {
              gameId: g.id,
              gameName: shortG,
              gameIcon: g.icon || 'dice',
              gameColor: g.color || '#227554',
              gemPalette: gameGemPal,
              metric: `${best.ratePct}%`,
              detail: `${best.wins}/${best.plays} partidas`,
            };
            badges.push({
              id: `${gid}_wins`,
              title: champFullTitle,
              shortTitle: champShortTitle,
              subtitle: topChamps.length === 1
                ? `${best.wins} de ${best.plays} partidas`
                : `Empate · ${best.wins}/${best.plays} partidas`,
              tier: 'gold',
              symbol: 'crown',
              holders: champHoldersHere,
              metric: `${best.ratePct}%`,
              detail: `${best.wins}/${best.plays} partidas`,
            });
          }
        }
      }

      if (champInfoHere) {
        champHoldersHere.forEach((nm) => {
          if (!champGamesByPlayer[nm]) champGamesByPlayer[nm] = [];
          champGamesByPlayer[nm].push(champInfoHere);
        });
      }

      if (g.scoringType === 'points' && gameRecord) {
        badges.push({
          id: `${gid}_record`,
          title: `Récord de ${shortG}`,
          shortTitle: 'Récord',
          subtitle: `Logrado el ${gameRecord.date}`,
          tier: 'gold',
          symbol: 'trophy',
          holders: gameRecord.holders,
          metric: `${gameRecord.score} pts`,
          detail: gameRecord.date,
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
            title: `Regularidad · ${shortG}`,
            shortTitle: 'Regularidad',
            subtitle: 'Mejor media (mín. 2p)',
            tier: 'platinum',
            symbol: 'star',
            holders: bestAvg.holders,
            metric: `${bestAvg.value} pts/p`,
            detail: 'Mín. 2 partidas',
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
            shortTitle: 'Señor de las Coronas',
            subtitle: 'Victorias por 10 coronas',
            tier: 'sapphire',
            symbol: 'gem',
            holders: topCrown.holders,
            metric: `${topCrown.value}×`,
            detail: '10 coronas',
          });
        }
      }

      if (g.extraType === 'harmonies' && bestSpiritScore) {
        badges.push({
          id: `${gid}_spirit`,
          title: 'Guardián del Espíritu',
          shortTitle: 'Guardián del Espíritu',
          subtitle: 'Récord con Espíritu',
          tier: 'amethyst',
          symbol: 'star',
          holders: bestSpiritScore.holders,
          metric: `${bestSpiritScore.score} pts`,
          detail: 'Con Espíritu',
        });
      }
    }

    if (badges.length > 0) {
      const cutBySym = { crown: 'octa', trophy: 'brilliant', star: 'cushion', target: 'emerald', team: 'emerald', gem: 'shield' };
      badges.forEach((b) => {
        b.gemPalette = gameGemPal;
        b.mineralName = gameGemPal.name || 'Mineral propio';
        if (!b.cut) b.cut = cutBySym[b.symbol] || 'brilliant';
      });
      gameSections.push({ game: g, playCount: matches.length, badges, gemPalette: gameGemPal });
    }
  });

  // Helper para sacar los mejores juegos de un jugador en su expediente
  const getTopGamesForPlayer = (playerName, mode = 'wins') => {
    const st = gPlayers[playerName];
    if (!st) return [];
    const list = Object.values(st.byGame).filter((x) => x.wins > 0);
    if (mode === 'rate') {
      return list
        .sort((a, b) => ((b.wins / b.plays) - (a.wins / a.plays)) || (b.wins - a.wins))
        .slice(0, 4)
        .map((x) => ({
          ...x,
          metric: `${Math.round((x.wins / x.plays) * 100)}%`,
          sub: `${x.wins}/${x.plays} partidas`,
        }));
    }
    return list
      .sort((a, b) => (b.wins - a.wins) || ((b.wins / b.plays) - (a.wins / a.plays)))
      .slice(0, 4)
      .map((x) => ({
        ...x,
        metric: `${x.wins}V`,
        sub: `${x.wins} de ${x.plays} partidas`,
      }));
  };

  // 3) LAS 6 RELIQUIAS (con expediente completo + contendiente «Al acecho»)
  // RELIQUIA 1 · GEMA DEL TRONO (Oro Imperial · Rosa Solar)
  if (isDirectDuel) {
    const sortedWins = [...playerStatsList].sort((a, b) => b.wins - a.wins);
    const mostWins = topHolders(playerStatsList, (p) => p.wins, 1);
    const runner = mostWins ? sortedWins.find((p) => !mostWins.holders.includes(p.name)) : null;
    const holderName = mostWins?.holders?.[0] || '';
    globalBadges.push({
      id: 'g_most_wins',
      isRelic: true,
      relicTag: 'Trono',
      relicFull: 'Gema del Trono',
      title: 'Rey del Duelo',
      subtitle: mostWins ? 'Más enfrentamientos ganados' : 'Líder en duelos directos',
      tier: 'gold',
      symbol: 'sunburst',
      cut: 'sunburst',
      mineral: 'gold',
      holders: mostWins ? mostWins.holders : [],
      metric: mostWins ? `${mostWins.value} ${mostWins.value === 1 ? 'victoria' : 'victorias'}` : '',
      detail: 'Dominio directo',
      unclaimed: !mostWins,
      evidence: mostWins ? {
        kind: 'games',
        summary: `${holderName} suma ${mostWins.value} victorias en ${gPlayers[holderName]?.compPlays || mostWins.value} duelos directos.`,
        items: getTopGamesForPlayer(holderName, 'wins'),
      } : { kind: 'empty', summary: 'Se otorga a quien gane más duelos directos en este filtro.' },
      challenger: runner ? {
        name: runner.name,
        metric: `${runner.wins}V`,
        gap: `a ${mostWins.value - runner.wins} de empatar`,
      } : null,
    });
  } else {
    const ratingSys = computeRatingSystem(sourceMatches, { includeTimeline: false, includeByMatch: false, maxHistory: 0 });
    const rawPool = (ratingSys.calibratedPlayers && ratingSys.calibratedPlayers.length > 0)
      ? ratingSys.calibratedPlayers
      : (ratingSys.players || []);
    const ratedPool = rawPool.filter((p) => isAllowed(p.name) && p.ratedPlays > 0);
    const hasTop = ratedPool.length > 0;
    const topP = hasTop ? ratedPool[0] : null;
    const topPts = hasTop ? topP.points : 0;
    const topRankHolders = hasTop ? ratedPool.filter((p) => p.points === topPts).map((p) => p.name) : [];
    const runnerP = hasTop ? ratedPool.find((p) => !topRankHolders.includes(p.name)) : null;
    const gapNote = runnerP ? Math.max(0.1, Number((Number(formatRatingNote(topPts)) - Number(formatRatingNote(runnerP.points))).toFixed(1))) : 0;
    globalBadges.push({
      id: 'g_elo_king',
      isRelic: true,
      relicTag: 'Trono',
      relicFull: 'Gema del Trono',
      title: '#1 del Ranking',
      subtitle: hasTop ? (ratingSys.hasCalibrated ? 'Nota más alta (mín. 3p)' : 'Mejor nota actual en mesa') : 'Nota Elo más alta en mesa',
      tier: 'gold',
      symbol: 'sunburst',
      cut: 'sunburst',
      mineral: 'gold',
      holders: topRankHolders,
      metric: hasTop ? `${formatRatingNote(topPts)} / 10` : '',
      detail: hasTop ? `${topPts} Elo` : '',
      unclaimed: !hasTop,
      evidence: hasTop ? {
        kind: 'games',
        summary: `${topP.name} lidera el ranking con ${topPts} Elo (${topP.wins}V de ${topP.ratedPlays}p puntuadas).`,
        items: getTopGamesForPlayer(topP.name, 'wins'),
      } : { kind: 'empty', summary: 'Se otorga al jugador con mejor nota Elo en partidas competitivas.' },
      challenger: runnerP ? {
        name: runnerP.name,
        metric: `${formatRatingNote(runnerP.points)} / 10`,
        gap: `a ${gapNote.toFixed(1)} pts (${topPts - runnerP.points} Elo)`,
      } : null,
    });
  }

  // RELIQUIA 2 · GEMA DEL CÉNIT (Aguamarina Cristalina · Diamante Imperial)
  const scoreRanked = Object.values(bestScoreByPlayer).sort((a, b) => b.score - a.score);
  const topScoreObj = scoreRanked[0] || null;
  const topScoreHolders = topScoreObj ? scoreRanked.filter((x) => x.score === topScoreObj.score).map((x) => x.name) : [];
  const runnerScore = topScoreObj ? scoreRanked.find((x) => !topScoreHolders.includes(x.name)) : null;
  globalBadges.push({
    id: 'g_high_score',
    isRelic: true,
    relicTag: 'Cénit',
    relicFull: 'Gema del Cénit',
    title: 'Puntuación Legendaria',
    subtitle: topScoreObj ? topScoreObj.subtitle : 'Récord en una sola partida',
    tier: 'aqua',
    symbol: 'imperial',
    cut: 'imperial',
    mineral: 'aqua',
    holders: topScoreHolders,
    metric: topScoreObj ? `${topScoreObj.score} pts` : '',
    detail: topScoreObj ? topScoreObj.subtitle : '',
    unclaimed: !topScoreObj,
    evidence: topScoreObj ? {
      kind: 'match',
      summary: `Máxima puntuación registrada en una sola partida${topScoreObj.opponents.length ? ` frente a ${formatHolderNames(topScoreObj.opponents)}` : ''}.`,
      matchId: topScoreObj.matchId,
      gameName: topScoreObj.gameName,
      gameIcon: topScoreObj.gameIcon,
      gameColor: topScoreObj.gameColor,
      date: topScoreObj.date,
      highlight: `${topScoreObj.score} pts`,
    } : { kind: 'empty', summary: 'Se otorga a la puntuación más alta lograda en una sola partida.' },
    challenger: runnerScore ? {
      name: runnerScore.name,
      metric: `${runnerScore.score} pts`,
      sub: runnerScore.subtitle,
      gap: `a ${topScoreObj.score - runnerScore.score} pts`,
    } : null,
  });

  // RELIQUIA 3 · GEMA DE LA MENTE (Esmeralda Real · Esmeralda Estelar)
  const compPool = playerStatsList.filter((p) => p.compPlays > 0);
  let minWrPlays = 1;
  let winRatePool = compPool;
  for (const thresh of [5, 3, 2]) {
    const elig = compPool.filter((p) => p.compPlays >= thresh);
    if (elig.length >= 2 || (elig.length === 1 && compPool.length === 1)) {
      winRatePool = elig;
      minWrPlays = thresh;
      break;
    }
  }
  const wrRanked = [...winRatePool]
    .map((p) => ({ ...p, wr: Math.round((p.wins / p.compPlays) * 100) }))
    .sort((a, b) => (b.wr - a.wr) || (b.wins - a.wins));
  const bestWinRate = topHolders(winRatePool, (p) => Math.round((p.wins / p.compPlays) * 100), 1);
  const topWrObj = bestWinRate ? wrRanked[0] : null;
  const runnerWr = bestWinRate ? wrRanked.find((p) => !bestWinRate.holders.includes(p.name)) : null;
  globalBadges.push({
    id: 'g_win_rate',
    isRelic: true,
    relicTag: 'Mente',
    relicFull: 'Gema de la Mente',
    title: isDirectDuel ? 'Estratega del Duelo' : 'Estratega Implacable',
    subtitle: isDirectDuel ? 'Mayor efectividad cara a cara' : (minWrPlays > 1 ? `Mejor % de victorias (mín. ${minWrPlays}p)` : 'Mejor % de victorias'),
    tier: 'emerald',
    symbol: 'prism_emerald',
    cut: 'prism_emerald',
    mineral: 'emerald',
    holders: bestWinRate ? bestWinRate.holders : [],
    metric: bestWinRate ? `${bestWinRate.value}%` : '',
    detail: minWrPlays > 1 ? `Mín. ${minWrPlays} partidas` : 'Efectividad',
    unclaimed: !bestWinRate,
    evidence: topWrObj ? {
      kind: 'games',
      summary: `${topWrObj.wins} victorias en ${topWrObj.compPlays} partidas competitivas (${topWrObj.wr}% de éxito).`,
      items: getTopGamesForPlayer(topWrObj.name, 'rate'),
    } : { kind: 'empty', summary: 'Se otorga al mayor porcentaje de victorias competitivas.' },
    challenger: runnerWr ? {
      name: runnerWr.name,
      metric: `${runnerWr.wr}%`,
      sub: `${runnerWr.wins}/${runnerWr.compPlays}p`,
      gap: `a ${bestWinRate.value - runnerWr.wr}%`,
    } : null,
  });

  // RELIQUIA 4 · GEMA DEL ÍMPETU (Rubí Carmesí · Llama Radial)
  const streakRanked = [...playerStatsList].filter((p) => p.maxStreak >= 1).sort((a, b) => b.maxStreak - a.maxStreak);
  const bestStreak = topHolders(playerStatsList, (p) => p.maxStreak, 2);
  const topStreakObj = bestStreak ? streakRanked[0] : null;
  const runnerStreak = bestStreak ? streakRanked.find((p) => !bestStreak.holders.includes(p.name)) : null;
  globalBadges.push({
    id: 'g_streak',
    isRelic: true,
    relicTag: 'Ímpetu',
    relicFull: 'Gema del Ímpetu',
    title: 'Racha Imparable',
    subtitle: bestStreak ? 'Victorias consecutivas' : '2+ victorias seguidas',
    tier: 'ruby',
    symbol: 'flame_star',
    cut: 'flame_star',
    mineral: 'ruby',
    holders: bestStreak ? bestStreak.holders : [],
    metric: bestStreak ? `${bestStreak.value} seguidas` : '',
    detail: 'Racha récord',
    unclaimed: !bestStreak,
    evidence: topStreakObj ? {
      kind: 'chain',
      summary: `Cadena de ${topStreakObj.maxStreak} victorias competitivas sin perder ni una mesa.`,
      items: (topStreakObj.bestChain || []).slice(-6),
    } : { kind: 'empty', summary: 'Encadena al menos 2 victorias competitivas seguidas para reclamarla.' },
    challenger: runnerStreak ? {
      name: runnerStreak.name,
      metric: `${runnerStreak.maxStreak} seg.`,
      gap: `a ${bestStreak.value - runnerStreak.maxStreak} de empatar`,
    } : null,
  });

  // RELIQUIA 5 · GEMA DEL CAOS (Amatista Cósmica · Estrella Marquesa)
  const cbRanked = Object.values(bestComebackByPlayer).sort((a, b) => (b.ratio - a.ratio) || (b.gap - a.gap));
  const bestComebackPeak = cbRanked[0] || null;
  const runnerCb = bestComebackPeak ? cbRanked.find((x) => x.name !== bestComebackPeak.name) : null;
  globalBadges.push({
    id: 'g_best_comeback',
    isRelic: true,
    relicTag: 'Caos',
    relicFull: 'Gema del Caos',
    title: 'Mayor Remontada',
    subtitle: bestComebackPeak ? bestComebackPeak.subtitle : 'Remontada épica en desglose',
    tier: 'amethyst',
    symbol: 'nova_marquise',
    cut: 'nova_marquise',
    mineral: 'amethyst',
    holders: bestComebackPeak ? [bestComebackPeak.name] : [],
    metric: bestComebackPeak ? (bestComebackPeak.lowerWins ? `${bestComebackPeak.gap} pts` : `−${bestComebackPeak.gap} pts`) : '',
    detail: bestComebackPeak ? bestComebackPeak.subtitle : '',
    unclaimed: !bestComebackPeak,
    evidence: bestComebackPeak ? {
      kind: 'match',
      summary: `${bestComebackPeak.storyTitle}${bestComebackPeak.storyDetail ? ` (${bestComebackPeak.storyDetail})` : ''}.`,
      matchId: bestComebackPeak.matchId,
      gameName: bestComebackPeak.gameName,
      gameIcon: bestComebackPeak.gameIcon,
      gameColor: bestComebackPeak.gameColor,
      date: bestComebackPeak.date,
      highlight: bestComebackPeak.lowerWins ? `${bestComebackPeak.gap} pts` : `−${bestComebackPeak.gap} pts`,
    } : { kind: 'empty', summary: 'Gana una partida con desglose de rondas (Skull King, Sea Salt & Paper, Flip 7, Odín o Sushi Go!) tras remontar un déficit fuerte.' },
    challenger: runnerCb ? {
      name: runnerCb.name,
      metric: runnerCb.lowerWins ? `${runnerCb.gap} pts` : `−${runnerCb.gap} pts`,
      sub: runnerCb.subtitle,
      gap: '2.ª mejor remontada',
    } : null,
  });

  // RELIQUIA 6 · GEMA DEL DOMINIO (Ópalo Estelar · Estrella 8 puntas — Campeón en más juegos distintos)
  const champCountList = Object.entries(champGamesByPlayer)
    .map(([name, games]) => ({ name, count: games.length, games }))
    .sort((a, b) => b.count - a.count);
  const topDomain = topHolders(champCountList, (x) => x.count, 2);
  const topDomObj = topDomain ? champCountList[0] : null;
  const runnerDom = topDomain ? champCountList.find((x) => !topDomain.holders.includes(x.name)) : null;
  globalBadges.push({
    id: 'g_domain',
    isRelic: true,
    relicTag: 'Dominio',
    relicFull: 'Gema del Dominio',
    title: 'Polímata',
    subtitle: topDomain
      ? `Campeón en ${topDomain.value} juegos distintos`
      : 'Campeón en 2+ juegos distintos',
    tier: 'opal',
    symbol: 'star8',
    cut: 'star8',
    mineral: 'opal',
    holders: topDomain ? topDomain.holders : [],
    metric: topDomain ? `${topDomain.value} juegos` : '',
    detail: 'Dominio multi-juego',
    unclaimed: !topDomain,
    evidence: topDomObj ? {
      kind: 'games',
      summary: `Ostenta actualmente el título de Campeón en ${topDomObj.count} tableros distintos.`,
      items: topDomObj.games.map((gm) => ({
        gameId: gm.gameId,
        gameName: gm.gameName,
        gameIcon: gm.gameIcon,
        gameColor: gm.gameColor,
        metric: gm.metric,
        sub: gm.detail,
      })),
    } : { kind: 'empty', summary: 'Consigue el título de Campeón en al menos 2 juegos distintos para reclamar esta reliquia.' },
    challenger: runnerDom ? {
      name: runnerDom.name,
      metric: `${runnerDom.count} ${runnerDom.count === 1 ? 'juego' : 'juegos'}`,
      gap: `a ${topDomain.value - runnerDom.count} de empatar`,
    } : null,
  });

  // 4) Joyero consolidado por jugador (solo gemas con dueño)
  const makeMedalRow = (nm) => ({ name: nm, total: 0, gold: 0, relics: 0, other: 0, globalCount: 0, gameCount: 0, byGame: {}, byType: {}, showcase: [] });

  const medalCounts = {};
  if (playerCtx?.mode === 'vs') {
    medalCounts[playerCtx.playerA] = makeMedalRow(playerCtx.playerA);
    medalCounts[playerCtx.playerB] = makeMedalRow(playerCtx.playerB);
  }
  const countBadgeList = (list, sourceGame = null) => {
    list.forEach((b) => {
      if (!b || b.isTeamBadge || b.unclaimed) return;
      const typeKey = `${b.tier || 'gold'}:${b.symbol || 'trophy'}`;
      const meta = GEM_SHOWCASE_META[typeKey] || { label: 'Gema', cut: 'Brillante', order: 99 };
      (b.holders || []).forEach((name) => {
        if (!medalCounts[name]) medalCounts[name] = makeMedalRow(name);
        const row = medalCounts[name];
        row.total += 1;
        if (b.isRelic) row.relics += 1;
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
            cut: b.cut || '',
            mineral: b.mineral || '',
            isRelic: Boolean(b.isRelic || meta.isRelic),
            label: meta.label,
            cutLabel: meta.cut || 'Brillante',
            order: meta.order,
            count: 0,
            titles: [],
            entries: [],
          };
        }
        row.byType[typeKey].count += 1;
        if (b.title) row.byType[typeKey].titles.push(b.title);
        row.byType[typeKey].entries.push({
          title: b.title || '',
          subtitle: b.subtitle || '',
          metric: b.metric || '',
          detail: b.detail || '',
          gameId: sourceGame?.id || '',
          gameName: sourceGame ? getCompactGameName(sourceGame) : 'Reliquia',
          gameIcon: sourceGame?.icon || 'crown',
          gameColor: sourceGame?.color || '#D97706',
          gemPalette: b.gemPalette || null,
          mineralName: b.mineralName || '',
          cut: b.cut || '',
          isRelic: Boolean(b.isRelic),
        });
      });
    });
  };
  countBadgeList(globalBadges, null);
  gameSections.forEach((sec) => countBadgeList(sec.badges, sec.game));

  const medalTable = Object.values(medalCounts)
    .map((row) => {
      row.showcase = Object.values(row.byType).sort((a, b) => ((b.isRelic ? 1 : 0) - (a.isRelic ? 1 : 0)) || (b.count - a.count) || (a.order - b.order));
      return row;
    })
    .sort((a, b) => (b.total - a.total) || (b.relics - a.relics) || (b.gold - a.gold));
  const claimedGlobalCount = globalBadges.filter((b) => !b.unclaimed).length;
  const totalBadgesCount = claimedGlobalCount + gameSections.reduce((acc, s) => acc + s.badges.length, 0);

  return { globalBadges, gameSections, medalTable, totalBadgesCount };
}

function getBadgeTierMeta(tier = 'gold') {
  const map = {
    gold:          { cls: 'tp-gold',     pill: 'is-gold',     col: '#D97706' },
    platinum:      { cls: 'tp-platinum', pill: 'is-platinum', col: '#64748B' },
    bronze:        { cls: 'tp-bronze',   pill: 'is-bronze',   col: '#C2410C' },
    emerald:       { cls: 'tp-emerald',  pill: 'is-emerald',  col: '#059669' },
    ruby:          { cls: 'tp-ruby',     pill: 'is-ruby',     col: '#E11D48' },
    sapphire:      { cls: 'tp-sapphire', pill: 'is-sapphire', col: '#2563EB' },
    amethyst:      { cls: 'tp-amethyst', pill: 'is-amethyst', col: '#7C3AED' },
    aqua:          { cls: 'tp-aqua',     pill: 'is-aqua',     col: '#0891B2' },
    aqua_gold:     { cls: 'tp-gold',     pill: 'is-gold',     col: '#0D9488' },
    jade:          { cls: 'tp-jade',     pill: 'is-jade',     col: '#0F766E' },
    peridot:       { cls: 'tp-peridot',  pill: 'is-peridot',  col: '#65A30D' },
    coral:         { cls: 'tp-coral',    pill: 'is-coral',    col: '#E11D48' },
    tourmaline:    { cls: 'tp-coral',    pill: 'is-coral',    col: '#DB2777' },
    citrine:       { cls: 'tp-gold',     pill: 'is-gold',     col: '#CA8A04' },
    topaz:         { cls: 'tp-topaz',    pill: 'is-topaz',    col: '#D97706' },
    opal:          { cls: 'tp-opal',     pill: 'is-opal',     col: '#6366F1' },
    indigo:        { cls: 'tp-indigo',   pill: 'is-indigo',   col: '#3730A3' },
    obsidian_gold: { cls: 'tp-obsidian', pill: 'is-obsidian', col: '#334155' },
  };
  return map[tier] || map.gold;
}

function renderBadgeCardHtml(badge, uid) {
  const tm = getBadgeTierMeta(badge.tier);
  const holdersArr = Array.isArray(badge.holders) ? badge.holders.filter(Boolean) : [];
  const holderNamesText = formatHolderNames(badge.holders);
  const holdersHtml = holdersArr.length > 0
    ? `<button type="button" data-action="toast-vs-duel" data-msg="${esc(`${badge.title}: ${holderNamesText}`)}"
        class="btn-tap inline-flex items-center gap-1.5 min-w-0 shrink-0" title="${esc(holderNamesText)}" aria-label="${esc(holderNamesText)}">
        <span class="avatar-stack is-badge">
          ${holdersArr.slice(0, 4).map((nm) => renderPlayerAvatarHtml(nm, 'w-5 h-5 text-[9px] ring-1 ring-white dark:ring-[#111A17]')).join('')}
        </span>
        ${holdersArr.length === 1 ? `<span class="text-[11px] font-extrabold text-ink dark:text-white truncate max-w-[92px]">${esc(holdersArr[0])}</span>` : ''}
      </button>`
    : `<span class="text-[11px] font-extrabold text-ink dark:text-white shrink-0">${esc(holderNamesText)}</span>`;

  return `
    <article class="trophy-plaque-v3 ${tm.cls} anim-in">
      <div class="flex items-center gap-3 min-w-0">
        ${badgeMedalSvg(badge.tier, badge.symbol, uid, 'w-11 h-11', { gemPalette: badge.gemPalette, cut: badge.cut })}
        <div class="flex-1 min-w-0">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <h4 class="font-display text-[13px] font-extrabold text-ink dark:text-white leading-tight truncate">${esc(badge.title)}</h4>
              <p class="text-[10.5px] font-medium text-inkMuted dark:text-white/55 truncate mt-0.5">${esc(badge.subtitle)}</p>
            </div>
            <span class="trophy-metric-pill ${tm.pill} font-mono-num shrink-0">${esc(badge.metric)}</span>
          </div>
          <div class="mt-2 pt-1.5 border-t border-black/[0.055] dark:border-white/[0.07] flex items-center justify-between gap-2">
            ${holdersHtml}
            <span class="text-[10px] font-medium text-inkMuted dark:text-white/48 truncate text-right min-w-0 flex-1">${esc(badge.detail)}</span>
          </div>
        </div>
      </div>
    </article>
  `;
}

function renderBadgeHairlineRowHtml(badge, uid, { compactGameTitle = false } = {}) {
  const isUnclaimed = Boolean(badge.unclaimed);
  const isRelic = Boolean(badge.isRelic);
  const tm = getBadgeTierMeta(isUnclaimed ? 'platinum' : badge.tier);
  const holdersArr = Array.isArray(badge.holders) ? badge.holders.filter(Boolean) : [];
  const holderNamesText = formatHolderNames(badge.holders);
  const displayTitle = (compactGameTitle && badge.shortTitle) ? badge.shortTitle : badge.title;
  const displaySub = badge.subtitle || badge.detail || '';

  const gemOpts = {
    gemPalette: isUnclaimed ? null : (badge.gemPalette || null),
    cut: badge.cut || '',
    mineral: isUnclaimed ? 'locked' : (badge.mineral || badge.tier),
    mountLevel: isRelic ? (isUnclaimed ? 'relic-locked' : 'relic') : 0,
  };
  const gemSvg = badgeMedalSvg(
    isUnclaimed ? 'locked' : badge.tier,
    badge.symbol,
    uid,
    isRelic ? 'w-10 h-10' : 'w-9 h-9',
    gemOpts
  );

  const holderEl = holdersArr.length > 0
    ? `<button type="button" data-action="toast-vs-duel" data-msg="${esc(`${badge.relicFull ? `${badge.relicFull} (${badge.title})` : badge.title}: ${holderNamesText}`)}"
        class="btn-tap inline-flex items-center gap-1.5 shrink-0" title="${esc(holderNamesText)}" aria-label="${esc(holderNamesText)}">
        <span class="avatar-stack is-badge">
          ${holdersArr.slice(0, 3).map((nm) => renderPlayerAvatarHtml(nm, 'w-5 h-5 text-[8.5px] ring-1 ring-white dark:ring-[#121817]')).join('')}
        </span>
        <span class="text-[11px] font-extrabold text-ink dark:text-white truncate max-w-[78px]">${esc(holdersArr.length === 1 ? holdersArr[0] : (badge.isTeamBadge ? 'Equipo' : `${holdersArr.length} emp.`))}</span>
      </button>`
    : `<span class="text-[11px] font-bold text-inkMuted dark:text-white/60 shrink-0">${esc(holderNamesText)}</span>`;

  const rightColHtml = isUnclaimed
    ? `<div class="shrink-0 flex items-center"><span class="feat-lock-chip font-mono-num">Sin dueño</span></div>`
    : `<div class="flex flex-col items-end gap-1 shrink-0">
        <span class="trophy-metric-pill ${tm.pill} font-mono-num">${esc(badge.metric)}</span>
        ${holderEl}
      </div>`;

  const eyebrowHtml = isRelic && badge.relicFull
    ? `<div class="relic-row-eye font-mono-num ${isUnclaimed ? 'is-unclaimed' : ''}" ${!isUnclaimed ? `style="color:${tm.col};"` : ''}>${esc(badge.relicFull)}</div>`
    : '';

  if (isRelic) {
    const holderMiniHtml = holdersArr.length > 0
      ? `<span class="inline-flex items-center gap-1.5 shrink-0">
          <span class="avatar-stack is-badge">
            ${holdersArr.slice(0, 3).map((nm) => renderPlayerAvatarHtml(nm, 'w-5 h-5 text-[8.5px] ring-1 ring-white dark:ring-[#121817]')).join('')}
          </span>
          <span class="text-[11px] font-extrabold text-ink dark:text-white truncate max-w-[78px]">${esc(holdersArr.length === 1 ? holdersArr[0] : `${holdersArr.length} emp.`)}</span>
        </span>`
      : '';
    const relicRightHtml = isUnclaimed
      ? `<div class="shrink-0 flex items-center"><span class="feat-lock-chip font-mono-num">Sin dueño</span></div>`
      : `<div class="flex flex-col items-end gap-1 shrink-0">
          <span class="trophy-metric-pill ${tm.pill} font-mono-num">${esc(badge.metric)}</span>
          ${holderMiniHtml}
        </div>`;
    return `
      <button type="button" data-relic-id="${esc(badge.id)}"
        class="trophy-hl-row is-relic-row is-clickable btn-tap w-full text-left ${isUnclaimed ? 'is-unclaimed' : ''}">
        ${gemSvg}
        <div class="min-w-0 flex-1">
          ${eyebrowHtml}
          <div class="font-display text-[12.5px] font-extrabold text-ink dark:text-white truncate leading-tight">${esc(displayTitle)}</div>
          ${displaySub ? `<div class="text-[10.5px] text-inkMuted dark:text-white/54 truncate mt-0.5 leading-tight">${esc(displaySub)}</div>` : ''}
        </div>
        ${relicRightHtml}
      </button>
    `;
  }

  return `
    <div class="trophy-hl-row ${isUnclaimed ? 'is-unclaimed' : ''}">
      ${gemSvg}
      <div class="min-w-0 flex-1">
        ${eyebrowHtml}
        <div class="font-display text-[12.5px] font-extrabold text-ink dark:text-white truncate leading-tight">${esc(displayTitle)}</div>
        ${displaySub ? `<div class="text-[10.5px] text-inkMuted dark:text-white/54 truncate mt-0.5 leading-tight">${esc(displaySub)}</div>` : ''}
      </div>
      ${rightColHtml}
    </div>
  `;
}

// =========================================================================
// HITOS DE CARRERA Y HAZAÑAS ESPECIALES (v3.0 — PERMANENTES, NO SE PIERDEN)
// =========================================================================
function computeCareerMilestones(sourceMatches = matchHistory, playerCtx = null) {
  const ctxKey = playerCtx
    ? `${playerCtx.mode || 'all'}|${playerCtx.keyA || ''}|${playerCtx.keyB || ''}|${playerCtx.vsScope || ''}`
    : 'none';
  return memoizedCompute(`milestones:${dataVersion}:${getMatchesMemoKey(sourceMatches)}:${ctxKey}`, () =>
    _computeCareerMilestonesCore(sourceMatches, playerCtx)
  );
}

function _computeCareerMilestonesCore(sourceMatches = matchHistory, playerCtx = null) {
  const matches = Array.isArray(sourceMatches) ? sourceMatches : [];
  const mode = playerCtx?.mode || 'all';
  const focusKey = mode === 'single' ? (playerCtx.keyA || '') : '';
  const focusName = mode === 'single' ? (playerCtx.playerA || '') : '';
  const isVs = mode === 'vs';
  const keyA = isVs ? (playerCtx.keyA || '') : '';
  const keyB = isVs ? (playerCtx.keyB || '') : '';

  const chrono = [...matches].sort((a, b) => matchChronoKey(a).localeCompare(matchChronoKey(b)));

  const evalSubject = (targetKey = '') => {
    const isGlobal = !targetKey;
    let plays = 0;
    let compWins = 0;
    let coopWins = 0;
    let curStreak = 0;
    let maxStreak = 0;
    const gamesPlayed = new Set();
    const gamesWon = new Set();
    const veladas = new Set();
    const veladaPerf = {};

    const feats = {
      comeback:     { count: 0, bestDetail: '', bestSub: '', matchId: '', bestScore: -1 },
      clutch:       { count: 0, bestDetail: '', bestSub: '', matchId: '' },
      lcColdBlood:  { count: 0, bestDetail: '', bestSub: '', matchId: '', bestCalls: 0 },
      fourMermaids: { count: 0, bestDetail: '', bestSub: '', matchId: '' },
      pirateExact:  { count: 0, bestDetail: '', bestSub: '', matchId: '', bestExacts: 0 },
      noBustOdin:   { count: 0, bestDetail: '', bestSub: '', matchId: '' },
      perfectNight: { count: 0, bestDetail: '', bestSub: '', matchId: '', bestWins: 0 },
      wireToWire:   { count: 0, bestDetail: '', bestSub: '', matchId: '' },
    };

    const playerStreaksGlobal = {};

    chrono.forEach((m) => {
      const players = Array.isArray(m.players) ? m.players : [];
      const me = isGlobal ? null : players.find((p) => normName(p.name) === targetKey);
      if (!isGlobal && !me) return;

      const isCoop = getMatchScoringType(m) === 'coop';
      const g = getGameById(m.gameId);
      const dateTxt = formatDisplayDate(m.date, m.createdAtMs);
      const gName = getCompactGameName(g);

      plays += 1;
      gamesPlayed.add(m.gameId);

      if (m.meta?.veladaId) {
        const vid = String(m.meta.veladaId);
        veladas.add(vid);
        if (!veladaPerf[vid]) {
          veladaPerf[vid] = { name: m.meta.veladaName || 'Velada', plays: 0, wins: 0, date: dateTxt, matchId: m.id };
        }
        veladaPerf[vid].plays += 1;
      }

      if (isCoop) {
        if (m.meta?.coopWon) {
          coopWins += 1;
          if (m.meta?.veladaId) veladaPerf[String(m.meta.veladaId)].wins += 1;
        }
      } else if (isGlobal) {
        if (players.some((p) => p.winner)) {
          compWins += 1;
          gamesWon.add(m.gameId);
        }
        players.forEach((p) => {
          const pk = normName(p.name);
          if (!pk) return;
          if (!playerStreaksGlobal[pk]) playerStreaksGlobal[pk] = { cur: 0, max: 0 };
          if (p.winner) {
            playerStreaksGlobal[pk].cur += 1;
            if (playerStreaksGlobal[pk].cur > playerStreaksGlobal[pk].max) {
              playerStreaksGlobal[pk].max = playerStreaksGlobal[pk].cur;
            }
          } else {
            playerStreaksGlobal[pk].cur = 0;
          }
        });
      } else {
        if (me.winner) {
          compWins += 1;
          gamesWon.add(m.gameId);
          curStreak += 1;
          if (curStreak > maxStreak) maxStreak = curStreak;
          if (m.meta?.veladaId) veladaPerf[String(m.meta.veladaId)].wins += 1;
        } else {
          curStreak = 0;
        }
      }

      const snap = m.meta?.calcSnapshot;
      const snapKind = snap?.kind;
      const st = snap?.state;

      if (typeof extractRoundBreakdownModel === 'function' && snapKind && st && ROUND_BREAKDOWN_KINDS.has(snapKind)) {
        const model = extractRoundBreakdownModel(m);
        if (model && model.players.length > 0) {
          const winPl = model.players[0];
          const winMatchesSubject = winPl?.isWinner && (isGlobal || normName(winPl.name) === targetKey);

          if (model.story?.type === 'comeback' && winMatchesSubject) {
            feats.comeback.count += 1;
            const gapM = String(model.story.detail || '').match(/(\d+)/);
            const gapScore = gapM ? Number(gapM[1]) : 1;
            if (gapScore >= feats.comeback.bestScore) {
              feats.comeback.bestScore = gapScore;
              feats.comeback.bestDetail = `${gName} · ${model.story.detail}`;
              feats.comeback.bestSub = isGlobal ? `${winPl.name} · ${dateTxt}` : dateTxt;
              feats.comeback.matchId = m.id;
            }
          }

          if (winMatchesSubject && model.players.length >= 2) {
            const margin = Math.abs((model.players[0].total || 0) - (model.players[1].total || 0));
            const tightMax = { ssp: 2, skullking: 10, flip7: 10, odin: 1, sushigo: 2 }[snapKind] ?? 2;
            const isClutch = model.story?.type === 'clutch' || (margin > 0 && margin <= tightMax);
            if (isClutch) {
              feats.clutch.count += 1;
              feats.clutch.bestDetail = model.story?.type === 'clutch'
                ? `${gName} · ${model.story.detail}`
                : `${gName} · por ${margin} ${margin === 1 ? 'pt' : 'pts'} (${model.players[0].total}–${model.players[1].total})`;
              feats.clutch.bestSub = isGlobal ? `${winPl.name} · ${dateTxt}` : dateTxt;
              feats.clutch.matchId = m.id;
            }
          }

          if (model.story?.type === 'wire' && winMatchesSubject) {
            feats.wireToWire.count += 1;
            feats.wireToWire.bestDetail = `${gName} · líder de R1 al final (${winPl.total} pts)`;
            feats.wireToWire.bestSub = isGlobal ? `${winPl.name} · ${dateTxt}` : dateTxt;
            feats.wireToWire.matchId = m.id;
          }

          if (snapKind === 'ssp' && Array.isArray(st.players)) {
            const mIdx = Number(st.mermaidsWinnerIdx);
            if (Number.isInteger(mIdx) && mIdx >= 0 && mIdx < st.players.length) {
              const merName = st.players[mIdx]?.name || '';
              if (isGlobal || normName(merName) === targetKey) {
                feats.fourMermaids.count += 1;
                feats.fourMermaids.bestDetail = `Sea Salt & Paper · Victoria directa`;
                feats.fourMermaids.bestSub = isGlobal ? `${merName} · ${dateTxt}` : dateTxt;
                feats.fourMermaids.matchId = m.id;
              }
            }
            const roundLog = Array.isArray(st.roundLog) ? st.roundLog : [];
            st.players.forEach((sp, sIdx) => {
              if (!isGlobal && normName(sp.name) !== targetKey) return;
              let calls = 0;
              let wins = 0;
              roundLog.forEach((lg) => {
                if (lg?.mode === 'last_chance' && Number(lg.callerIdx) === sIdx) {
                  calls += 1;
                  if (lg.callerWon) wins += 1;
                }
              });
              if (calls >= 2 && wins === calls) {
                feats.lcColdBlood.count += 1;
                if (calls >= feats.lcColdBlood.bestCalls) {
                  feats.lcColdBlood.bestCalls = calls;
                  feats.lcColdBlood.bestDetail = `${wins}/${calls} LC sin fallar`;
                  feats.lcColdBlood.bestSub = isGlobal ? `${sp.name} · ${dateTxt}` : dateTxt;
                  feats.lcColdBlood.matchId = m.id;
                }
              }
            });
          }

          if (snapKind === 'skullking' && Array.isArray(st.players)) {
            st.players.forEach((sp) => {
              if (!isGlobal && normName(sp.name) !== targetKey) return;
              let exacts = 0;
              let played = 0;
              let maxBon = 0;
              (sp.rounds || []).forEach((rd, rI) => {
                const ev = typeof calcSkullKingSnapshotRound === 'function' ? calcSkullKingSnapshotRound(rI + 1, rd) : null;
                if (!ev) return;
                played += 1;
                if (ev.exact) exacts += 1;
                if (ev.bonus > maxBon) maxBon = ev.bonus;
              });
              const wonHere = winPl?.isWinner && normName(winPl.name) === normName(sp.name);
              if (exacts >= 7 || (wonHere && maxBon >= 50)) {
                feats.pirateExact.count += 1;
                if (exacts >= feats.pirateExact.bestExacts) {
                  feats.pirateExact.bestExacts = exacts;
                  feats.pirateExact.bestDetail = exacts >= 7
                    ? `${exacts}/${played} apuestas exactas`
                    : `Victoria con captura +${maxBon} pts`;
                  feats.pirateExact.bestSub = isGlobal ? `${sp.name} · ${dateTxt}` : dateTxt;
                  feats.pirateExact.matchId = m.id;
                }
              }
            });
          }

          if (snapKind === 'flip7' && Array.isArray(st.players)) {
            st.players.forEach((sp) => {
              const rds = Array.isArray(sp.rounds) ? sp.rounds : [];
              const wonHere = winPl?.isWinner && normName(winPl.name) === normName(sp.name);
              if (wonHere && rds.length >= 3 && rds.every((v) => Number(v) > 0) && (isGlobal || normName(sp.name) === targetKey)) {
                feats.noBustOdin.count += 1;
                feats.noBustOdin.bestDetail = `Flip 7 · ${rds.length} rondas sin bust`;
                feats.noBustOdin.bestSub = isGlobal ? `${sp.name} · ${dateTxt}` : dateTxt;
                feats.noBustOdin.matchId = m.id;
              }
            });
          } else if (snapKind === 'odin' && Array.isArray(st.players)) {
            st.players.forEach((sp) => {
              const rds = Array.isArray(sp.rounds) ? sp.rounds : [];
              const zeros = rds.filter((v) => Number(v) === 0).length;
              if (zeros >= 3 && (isGlobal || normName(sp.name) === targetKey)) {
                feats.noBustOdin.count += 1;
                feats.noBustOdin.bestDetail = `Odín · ${zeros}× mano vacía`;
                feats.noBustOdin.bestSub = isGlobal ? `${sp.name} · ${dateTxt}` : dateTxt;
                feats.noBustOdin.matchId = m.id;
              }
            });
          }
        }
      }

      if (m.gameId === 'oceanos_de_papel' && /4\s*sirenas/i.test(String(m.extraLabel || m.meta?.winType || ''))) {
        const winP = players.find((p) => p.winner);
        if (winP && (isGlobal || normName(winP.name) === targetKey) && feats.fourMermaids.matchId !== m.id) {
          feats.fourMermaids.count += 1;
          feats.fourMermaids.bestDetail = `Sea Salt & Paper · Victoria directa`;
          feats.fourMermaids.bestSub = isGlobal ? `${winP.name} · ${dateTxt}` : dateTxt;
          feats.fourMermaids.matchId = m.id;
        }
      }
    });

    if (isGlobal) {
      maxStreak = Object.values(playerStreaksGlobal).reduce((mx, o) => Math.max(mx, o.max), 0);
    }

    if (!isGlobal) {
      Object.values(veladaPerf).forEach((vp) => {
        if (vp.wins >= 3 || (vp.plays >= 2 && vp.wins === vp.plays)) {
          feats.perfectNight.count += 1;
          if (vp.wins >= feats.perfectNight.bestWins) {
            feats.perfectNight.bestWins = vp.wins;
            feats.perfectNight.bestDetail = `${vp.name} · ${vp.wins}/${vp.plays} victorias`;
            feats.perfectNight.bestSub = vp.date;
            feats.perfectNight.matchId = vp.matchId;
          }
        }
      });
    } else {
      const byVeladaPlayer = {};
      chrono.forEach((m) => {
        if (!m.meta?.veladaId || getMatchScoringType(m) === 'coop') return;
        const vid = String(m.meta.veladaId);
        (m.players || []).forEach((p) => {
          const k = `${vid}|${normName(p.name)}`;
          if (!byVeladaPlayer[k]) {
            byVeladaPlayer[k] = {
              veladaName: m.meta.veladaName || 'Velada',
              playerName: p.name,
              plays: 0, wins: 0,
              date: formatDisplayDate(m.date, m.createdAtMs),
              matchId: m.id,
            };
          }
          byVeladaPlayer[k].plays += 1;
          if (p.winner) byVeladaPlayer[k].wins += 1;
        });
      });
      Object.values(byVeladaPlayer).forEach((vp) => {
        if (vp.wins >= 3 || (vp.plays >= 2 && vp.wins === vp.plays)) {
          feats.perfectNight.count += 1;
          if (vp.wins >= feats.perfectNight.bestWins) {
            feats.perfectNight.bestWins = vp.wins;
            feats.perfectNight.bestDetail = `${vp.veladaName} · ${vp.wins}/${vp.plays} victorias`;
            feats.perfectNight.bestSub = `${vp.playerName} · ${vp.date}`;
            feats.perfectNight.matchId = vp.matchId;
          }
        }
      });
    }

    const ROMANS = ['', 'I', 'II', 'III', 'IV', 'V'];
    const MOUNT_PILL_TIERS = ['locked', 'platinum', 'bronze', 'platinum', 'gold', 'amethyst'];

    const makeProgressive = ({ id, title, desc, symbol, cut, mineral, accentCol, value, unit, steps }) => {
      let level = 0;
      steps.forEach((s) => { if (value >= s) level += 1; });
      const isMax = level >= steps.length;
      const nextTarget = isMax ? steps[steps.length - 1] : steps[level];
      const prevFloor = level > 0 ? steps[level - 1] : 0;
      const pct = isMax
        ? 100
        : Math.max(0, Math.min(100, Math.round(((value - prevFloor) / Math.max(1, nextTarget - prevFloor)) * 100)));
      const totalPct = Math.max(0, Math.min(100, Math.round((value / Math.max(1, nextTarget)) * 100)));
      const gemPal = MINERAL_GEM_PALETTES[mineral] || MINERAL_GEM_PALETTES.gold;
      return {
        id,
        title,
        desc,
        symbol,
        cut,
        mineral,
        mineralName: gemPal.name || '',
        accentCol: accentCol || gemPal.mid,
        value,
        unit,
        steps,
        level,
        maxLevel: steps.length,
        roman: ROMANS[level] || '',
        tier: level > 0 ? mineral : 'locked',
        pillTier: MOUNT_PILL_TIERS[Math.min(5, level)] || 'amethyst',
        mountLevel: isMax ? 5 : level,
        unlocked: level > 0,
        isMax,
        nextTarget,
        pct: level === 0 ? totalPct : pct,
        progressLabel: isMax ? `${value} ${unit} · Máx.` : `${value} / ${nextTarget} ${unit}`,
      };
    };

    // 7 Hitos: 7 tallas distintas + 7 minerales fijos (el nivel se refleja en el engaste metálico I→V)
    const progressive = [
      makeProgressive({
        id: 'm_plays', title: 'Habitual de Mesa', desc: 'Partidas registradas en total',
        symbol: 'dice', cut: 'pentagon', mineral: 'aqua', accentCol: '#0EA5B7',
        value: plays, unit: 'partidas', steps: [10, 25, 50, 100, 200],
      }),
      makeProgressive({
        id: 'm_games', title: 'Explorador de Colección', desc: 'Juegos distintos puestos en mesa',
        symbol: 'compass', cut: 'star8', mineral: 'opal', accentCol: '#6366F1',
        value: gamesPlayed.size, unit: 'juegos', steps: [5, 10, 15, 25, 35],
      }),
      makeProgressive({
        id: 'm_wins', title: 'Palmarés Dorado', desc: 'Victorias competitivas acumuladas',
        symbol: 'crown', cut: 'octa', mineral: 'gold', accentCol: '#D97706',
        value: compWins, unit: 'victorias', steps: [5, 15, 30, 60, 100],
      }),
      makeProgressive({
        id: 'm_streak', title: 'Racha Imbatible', desc: 'Victorias competitivas seguidas',
        symbol: 'flame', cut: 'teardrop', mineral: 'ruby', accentCol: '#E11D48',
        value: maxStreak, unit: 'seguidas', steps: [3, 5, 8, 12],
      }),
      makeProgressive({
        id: 'm_veladas', title: 'Espíritu de Velada', desc: 'Veladas organizadas o jugadas',
        symbol: 'moon', cut: 'hex', mineral: 'indigo', accentCol: '#4338CA',
        value: veladas.size, unit: 'veladas', steps: [2, 5, 10, 20],
      }),
      makeProgressive({
        id: 'm_games_won', title: 'Conquistador', desc: 'Juegos distintos con al menos 1 victoria',
        symbol: 'trophy', cut: 'brilliant', mineral: 'topaz', accentCol: '#B45309',
        value: gamesWon.size, unit: 'juegos', steps: [3, 8, 15, 25],
      }),
      makeProgressive({
        id: 'm_coop', title: 'Mente Colectiva', desc: 'Partidas cooperativas superadas',
        symbol: 'team', cut: 'emerald', mineral: 'emerald', accentCol: '#059669',
        value: coopWins, unit: 'victorias', steps: [2, 5, 10, 20],
      }),
    ];

    // 8 Hazañas: 8 tallas únicas + 8 minerales únicos (sin repetir silueta ni color, incluso bloqueadas)
    const specialFeats = [
      {
        id: 'f_comeback',
        title: 'Rey de la Remontada',
        requirement: 'Gana una partida tras una remontada épica',
        tier: 'amethyst',
        symbol: 'bolt', cut: 'marquise', mineral: 'amethyst',
        unlocked: feats.comeback.count > 0,
        count: feats.comeback.count,
        detail: feats.comeback.bestDetail,
        sub: feats.comeback.bestSub,
        matchId: feats.comeback.matchId,
      },
      {
        id: 'f_clutch',
        title: 'En el Último Suspiro',
        requirement: 'Gana en la ronda final o por margen mínimo',
        tier: 'coral',
        symbol: 'trillion', cut: 'trillion', mineral: 'coral',
        unlocked: feats.clutch.count > 0,
        count: feats.clutch.count,
        detail: feats.clutch.bestDetail,
        sub: feats.clutch.bestSub,
        matchId: feats.clutch.matchId,
      },
      {
        id: 'f_lc',
        title: 'Sangre Fría (LC)',
        requirement: 'Acierta 2+ Last Chance sin fallar en Sea Salt & Paper',
        tier: 'jade',
        symbol: 'shield', cut: 'shield', mineral: 'jade',
        unlocked: feats.lcColdBlood.count > 0,
        count: feats.lcColdBlood.count,
        detail: feats.lcColdBlood.bestDetail,
        sub: feats.lcColdBlood.bestSub,
        matchId: feats.lcColdBlood.matchId,
      },
      {
        id: 'f_mermaids',
        title: 'Canto de las 4 Sirenas',
        requirement: 'Consigue victoria instantánea por 4 Sirenas',
        tier: 'gold',
        symbol: 'star8', cut: 'star8', mineral: 'aqua_gold',
        unlocked: feats.fourMermaids.count > 0,
        count: feats.fourMermaids.count,
        detail: feats.fourMermaids.bestDetail,
        sub: feats.fourMermaids.bestSub,
        matchId: feats.fourMermaids.matchId,
      },
      {
        id: 'f_pirate',
        title: 'Pirata Infalible',
        requirement: '7+ exactas en Skull King o gana con bonus +50',
        tier: 'obsidian_gold',
        symbol: 'hex', cut: 'hex', mineral: 'obsidian_gold',
        unlocked: feats.pirateExact.count > 0,
        count: feats.pirateExact.count,
        detail: feats.pirateExact.bestDetail,
        sub: feats.pirateExact.bestSub,
        matchId: feats.pirateExact.matchId,
      },
      {
        id: 'f_nobust',
        title: 'Control Absoluto',
        requirement: 'Gana Flip 7 sin ningún bust o 3× mano vacía en Odín',
        tier: 'ruby',
        symbol: 'flame', cut: 'teardrop', mineral: 'ruby',
        unlocked: feats.noBustOdin.count > 0,
        count: feats.noBustOdin.count,
        detail: feats.noBustOdin.bestDetail,
        sub: feats.noBustOdin.bestSub,
        matchId: feats.noBustOdin.matchId,
      },
      {
        id: 'f_night',
        title: 'Noche Perfecta',
        requirement: '3+ victorias o pleno 100 % en una velada',
        tier: 'indigo',
        symbol: 'octa', cut: 'octa', mineral: 'indigo',
        unlocked: feats.perfectNight.count > 0,
        count: feats.perfectNight.count,
        detail: feats.perfectNight.bestDetail,
        sub: feats.perfectNight.bestSub,
        matchId: feats.perfectNight.matchId,
      },
      {
        id: 'f_wire',
        title: 'De Principio a Fin',
        requirement: 'Lidera desde R1 hasta el final sin soltar el #1',
        tier: 'peridot',
        symbol: 'baguette', cut: 'baguette', mineral: 'peridot',
        unlocked: feats.wireToWire.count > 0,
        count: feats.wireToWire.count,
        detail: feats.wireToWire.bestDetail,
        sub: feats.wireToWire.bestSub,
        matchId: feats.wireToWire.matchId,
      },
    ];

    const unlockedProg = progressive.filter((m) => m.unlocked).length;
    const unlockedFeats = specialFeats.filter((f) => f.unlocked).length;
    const totalItems = progressive.length + specialFeats.length;
    const totalUnlocked = unlockedProg + unlockedFeats;
    const totalLevels = progressive.reduce((s, m) => s + m.level, 0) + unlockedFeats;
    const maxLevels = progressive.reduce((s, m) => s + m.maxLevel, 0) + specialFeats.length;

    return {
      progressive,
      specialFeats,
      unlockedProg,
      unlockedFeats,
      totalUnlocked,
      totalItems,
      totalLevels,
      maxLevels,
      completionPct: Math.round((totalUnlocked / Math.max(1, totalItems)) * 100),
    };
  };

  if (isVs && keyA && keyB) {
    return {
      mode: 'vs',
      playerA: playerCtx.playerA,
      playerB: playerCtx.playerB,
      dataA: evalSubject(keyA),
      dataB: evalSubject(keyB),
    };
  }

  return {
    mode: focusKey ? 'single' : 'all',
    subjectName: focusName || 'Ludoteca',
    data: evalSubject(focusKey),
  };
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
// UTILIDADES DE PALETA, ELO POR PAREJA Y PAGINADOR VS
// =========================================================================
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
    const winModeInfoP = (!isSpecial && typeof getWinModeMarginInfo === 'function')
      ? getWinModeMarginInfo(m, g)
      : { mult: 1.0, isTiebreak: false };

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
          let appliedNumeric = false;
          if (isPoints && !isSpecial && pi.score !== null && pj.score !== null) {
            if (pi.score !== pj.score) {
              const agrees = isLowestWins
                ? (pi.winner ? pi.score < pj.score : pj.score < pi.score)
                : (pi.winner ? pi.score > pj.score : pj.score > pi.score);
              if (agrees) {
                const relDiff = Math.min(1, Math.abs(pi.score - pj.score) / Math.max(Math.abs(pi.score), Math.abs(pj.score), 10));
                marginMult = 0.75 + 0.50 * Math.min(1, relDiff / 0.40);
                appliedNumeric = true;
              }
            } else {
              marginMult = winModeInfoP.isTiebreak ? winModeInfoP.mult : 0.65;
              appliedNumeric = true;
            }
          }
          if (!appliedNumeric && !isSpecial && winModeInfoP.mult !== 1.0) {
            marginMult = winModeInfoP.mult;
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

// GRÁFICA MARIPOSA (TUG-OF-WAR) EN CARA A CARA (v1.0 — COMPARACIÓN DIRECTA POR JUEGO)
// =========================================================================
function computeVsTugModel(subset, pCtx, gameObj, requestedMetric = 'wins') {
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
  const colA = getPlayerColorOnDark(nameA);
  const colB = getPlayerColorOnDark(nameB);
  const rawA = getPlayerColor(nameA);
  const rawB = getPlayerColor(nameB);

  const finalizeRows = ({ metricId, metricsList, rawRows, unitShort, majorityMode = 'wins', caption = '', overrideLeftTotal = null, overrideRightTotal = null }) => {
    const clean = (rawRows || [])
      .filter((r) => (r.valA || 0) > 0 || (r.valB || 0) > 0)
      .sort((a, b) =>
        ((b.valA + b.valB) - (a.valA + a.valB))
        || (Math.abs(b.valA - b.valB) - Math.abs(a.valA - a.valB))
        || (a.focusTitle || a.label).localeCompare((b.focusTitle || b.label), 'es')
      );
    if (clean.length === 0) return null;

    const maxVisible = 6;
    let rows = clean;
    if (clean.length > maxVisible) {
      const top = clean.slice(0, maxVisible - 1);
      const rest = clean.slice(maxVisible - 1);
      const sumA = rest.reduce((s, x) => s + (x.valA || 0), 0);
      const sumB = rest.reduce((s, x) => s + (x.valB || 0), 0);
      top.push({
        id: `other_${rest.length}`,
        label: `OTR · ${rest.length}`,
        isCode: true,
        icon: 'dice',
        iconColor: '#64748B',
        valA: sumA,
        valB: sumB,
        badgeA: sumA > 0 ? (rest[0]?.prefix ? `${rest[0].prefix}${Math.round(sumA)}` : String(Math.round(sumA))) : '0',
        badgeB: sumB > 0 ? (rest[0]?.prefix ? `${rest[0].prefix}${Math.round(sumB)}` : String(Math.round(sumB))) : '0',
        focusTitle: `Otros ${rest.length} juegos`,
        focusStat: `${nameA} ${Math.round(sumA)} – ${Math.round(sumB)} ${nameB}`,
        subItems: rest.map((x) => ({
          id: x.id,
          isGame: Boolean(x.isGame),
          code: x.label,
          fullName: x.focusTitle || x.label,
          icon: x.icon,
          iconColor: x.iconColor,
          badgeA: x.badgeA,
          badgeB: x.badgeB,
          aLeads: (x.valA || 0) > (x.valB || 0),
          bLeads: (x.valB || 0) > (x.valA || 0),
        })),
      });
      rows = top;
    }

    const leftTotal = overrideLeftTotal !== null ? overrideLeftTotal : rows.reduce((s, r) => s + (r.valA || 0), 0);
    const rightTotal = overrideRightTotal !== null ? overrideRightTotal : rows.reduce((s, r) => s + (r.valB || 0), 0);
    const grandTotal = leftTotal + rightTotal;
    if (grandTotal <= 0) return null;

    const leftPct = Math.round((leftTotal / grandTotal) * 100);
    const rightPct = 100 - leftPct;
    const exactLeftPct = (leftTotal / grandTotal) * 100;
    const maxSideVal = Math.max(1, ...rows.map((r) => Math.max(r.valA || 0, r.valB || 0)));

    const enrichedRows = rows.map((r) => {
      const vA = r.valA || 0;
      const vB = r.valB || 0;
      const pctBarA = vA > 0 ? Math.max(12, Math.round((vA / maxSideVal) * 100)) : 0;
      const pctBarB = vB > 0 ? Math.max(12, Math.round((vB / maxSideVal) * 100)) : 0;
      return {
        ...r,
        id: String(r.id),
        valA: vA,
        valB: vB,
        pctBarA,
        pctBarB,
        aLeads: vA > vB,
        bLeads: vB > vA,
      };
    });

    const majorityVal = majorityMode === 'wins'
      ? `${Math.floor(grandTotal / 2) + 1}V`
      : '50%';

    return {
      metricId,
      metricsList,
      rows: enrichedRows,
      leftTotal: Math.round(leftTotal),
      rightTotal: Math.round(rightTotal),
      grandTotal: Math.round(grandTotal),
      leftPct,
      rightPct,
      exactLeftPct,
      unitShort,
      majorityVal,
      caption,
      colA,
      colB,
      rawA,
      rawB,
    };
  };

  // ==================== 1. VISTA GLOBAL: VICTORIAS · ELO · PESO ====================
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
      let totalNetA = 0;
      const rawRows = Object.values(eloByGame).map((eg) => {
        const gObj = getGameById(eg.gameId);
        const net = Math.round(eg.netA);
        totalNetA += net;
        const shortName = getCompactGameName(gObj);
        const shortCode = getGameShortCode(gObj);
        const vA = net > 0 ? net : 0;
        const vB = net < 0 ? Math.abs(net) : 0;
        const leaderTxt = net > 0
          ? `${nameA} +${net} pts netos`
          : net < 0
            ? `${nameB} +${Math.abs(net)} pts netos`
            : 'Balance equilibrado (0 pts)';
        return {
          id: eg.gameId,
          isGame: true,
          label: shortCode,
          isCode: true,
          icon: gObj.icon,
          iconColor: gObj.color,
          valA: vA,
          valB: vB,
          prefix: '+',
          badgeA: vA > 0 ? `+${vA}` : '0',
          badgeB: vB > 0 ? `+${vB}` : '0',
          focusTitle: `${shortName} (${eg.weightLabel})`,
          focusStat: `${leaderTxt} · ${eg.duels} ${eg.duels === 1 ? 'duelo' : 'duelos'}`,
        };
      });

      const captionNet = totalNetA > 0
        ? `Saldo Elo neto: ${nameA} +${totalNetA} · toca una fila`
        : totalNetA < 0
          ? `Saldo Elo neto: ${nameB} +${Math.abs(totalNetA)} · toca una fila`
          : 'Saldo Elo neto equilibrado · toca una fila';

      const builtElo = finalizeRows({
        metricId: 'elo',
        metricsList: globalMetrics,
        rawRows,
        unitShort: 'pts',
        majorityMode: 'pct',
        caption: captionNet,
      });
      if (builtElo) return builtElo;
    }

    if (activeId === 'weight') {
      const tiers = [
        { key: 'heavy',  short: 'Est.', label: 'Estrategia', hint: '×1.35', icon: 'dragon', iconColor: '#B4451F', wA: 0, wB: 0 },
        { key: 'medium', short: 'Med.', label: 'Medio',      hint: '×1.0',  icon: 'hex',    iconColor: '#2563EB', wA: 0, wB: 0 },
        { key: 'light',  short: 'Lig.', label: 'Ligero',     hint: '×0.75', icon: 'dice',   iconColor: '#10B981', wA: 0, wB: 0 },
      ];
      const byTier = { heavy: tiers[0], medium: tiers[1], light: tiers[2] };
      decidedComp.forEach(({ match, h2h }) => {
        const wk = getGameWeightKey(getGameById(match.gameId));
        const t = byTier[wk] || byTier.medium;
        if (h2h.outcome === 'A') t.wA += 1;
        else if (h2h.outcome === 'B') t.wB += 1;
      });
      const rawRows = tiers.map((t) => {
        const tot = Math.max(1, t.wA + t.wB);
        return {
          id: t.key,
          label: t.short,
          isCode: true,
          icon: t.icon,
          iconColor: t.iconColor,
          valA: t.wA,
          valB: t.wB,
          badgeA: String(t.wA),
          badgeB: String(t.wB),
          focusTitle: `${t.label} (${t.hint})`,
          focusStat: `${nameA} ${t.wA}–${t.wB} ${nameB} (${Math.round((t.wA / tot) * 100)}% – ${Math.round((t.wB / tot) * 100)}%)`,
        };
      });
      const builtWeight = finalizeRows({
        metricId: 'weight',
        metricsList: globalMetrics,
        rawRows,
        unitShort: 'V',
        majorityMode: 'wins',
        caption: 'Cara a cara por complejidad · toca una fila',
      });
      if (builtWeight) return builtWeight;
    }

    // Default Global: Victorias por juego (acrónimo limpio en el centro + nombre completo al tocar)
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

    const rawRows = Object.values(byGame).map((b) => {
      const shortName = getCompactGameName(b.game);
      const shortCode = getGameShortCode(b.game);
      const avgPart = b.scoresA.length > 0 && b.scoresB.length > 0
        ? ` · Med. ${(b.scoresA.reduce((s, v) => s + v, 0) / b.scoresA.length).toFixed(0)} vs ${(b.scoresB.reduce((s, v) => s + v, 0) / b.scoresB.length).toFixed(0)}`
        : '';
      return {
        id: b.game.id,
        isGame: true,
        label: shortCode,
        isCode: true,
        icon: b.game.icon,
        iconColor: b.game.color,
        valA: b.wA,
        valB: b.wB,
        badgeA: String(b.wA),
        badgeB: String(b.wB),
        focusTitle: shortName,
        focusStat: `${nameA} ${b.wA}–${b.wB} ${nameB}${avgPart}`,
      };
    });

    return finalizeRows({
      metricId: 'wins',
      metricsList: globalMetrics,
      rawRows,
      unitShort: 'V',
      majorityMode: 'wins',
      caption: 'Duelo directo juego a juego · toca una fila',
    });
  }

  // ==================== 2. VISTA 1 SOLO JUEGO: MÉTRICAS AUTOADAPTABLES ====================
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
        const rawRows = Object.values(variantBuckets).map((vb) => ({
          id: vb.key,
          label: vb.label,
          icon: gameObj.icon,
          iconColor: gameObj.color,
          valA: vb.wA,
          valB: vb.wB,
          badgeA: String(vb.wA),
          badgeB: String(vb.wB),
          focusTitle: vb.label,
          focusStat: `${nameA} ${vb.wA}–${vb.wB} ${nameB}`,
        }));
        return finalizeRows({ metricId: 'winModes', metricsList, rawRows, unitShort: 'V', majorityMode: 'wins', caption: 'Condición de victoria · toca una fila' });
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
          wide:  { key: 'wide',  short: 'Holgada', label: 'Holgada',       icon: 'flame',  iconColor: '#D97706', wA: 0, wB: 0, diffsA: [], diffsB: [] },
          clear: { key: 'clear', short: 'Clara',   label: 'Clara',         icon: 'target', iconColor: '#2563EB', wA: 0, wB: 0, diffsA: [], diffsB: [] },
          tight: { key: 'tight', short: 'Mínima',  label: 'Por la mínima', icon: 'scales', iconColor: '#10B981', wA: 0, wB: 0, diffsA: [], diffsB: [] },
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
        const rawRows = Object.values(mBuckets).map((bk) => {
          const avgA = bk.diffsA.length ? ` (+${Math.round(bk.diffsA.reduce((s, v) => s + v, 0) / bk.diffsA.length)})` : '';
          const avgB = bk.diffsB.length ? ` (+${Math.round(bk.diffsB.reduce((s, v) => s + v, 0) / bk.diffsB.length)})` : '';
          return {
            id: bk.key,
            label: bk.short,
            icon: bk.icon,
            iconColor: bk.iconColor,
            valA: bk.wA,
            valB: bk.wB,
            badgeA: String(bk.wA),
            badgeB: String(bk.wB),
            focusTitle: bk.label,
            focusStat: `${nameA} ${bk.wA}${avgA} – ${bk.wB}${avgB} ${nameB}`,
          };
        });
        return finalizeRows({ metricId: 'margin', metricsList, rawRows, unitShort: 'V', majorityMode: 'wins', caption: 'Margen de victoria · toca una fila' });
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
        const rawRows = recent.map(({ match, h2h }, idx) => {
          const sA = Math.max(0, Number(h2h.pA.score) || 0);
          const sB = Math.max(0, Number(h2h.pB.score) || 0);
          const dLbl = formatDisplayDate(match.date, match.createdAtMs).replace(/\s+\d{4}$/, '');
          return {
            id: `m${idx}_${match.id.slice(-4)}`,
            label: dLbl,
            icon: gameObj.icon,
            iconColor: gameObj.color,
            valA: sA,
            valB: sB,
            badgeA: String(sA),
            badgeB: String(sB),
            focusTitle: dLbl,
            focusStat: `${nameA} ${sA} – ${sB} ${nameB} pts`,
          };
        });
        return finalizeRows({ metricId: 'points', metricsList, rawRows, unitShort: 'pts', majorityMode: 'pct', caption: `Últimas ${recent.length} partidas · toca una fila` });
      },
    });
  }

  // D) Categorías (si hay breakdown de marcador)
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
          const rawRows = Object.values(catMap).map((c) => ({
            id: c.key,
            label: c.label,
            icon: gameObj.icon,
            iconColor: gameObj.color,
            valA: c.vA,
            valB: c.vB,
            badgeA: String(c.vA),
            badgeB: String(c.vB),
            focusTitle: c.label,
            focusStat: `${nameA} ${c.vA} – ${c.vB} ${nameB} pts`,
          }));
          return finalizeRows({ metricId: 'categories', metricsList, rawRows, unitShort: 'pts', majorityMode: 'pct', caption: 'Puntos por categoría · toca una fila' });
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
          duo:   { key: 'duo',   short: '1v1', label: 'Duelo 1v1', icon: 'sword',  iconColor: '#D97706', wA: 0, wB: 0 },
          group: { key: 'group', short: '3+',  label: 'Mesa 3+',   icon: 'meeple', iconColor: '#2563EB', wA: 0, wB: 0 },
        };
        decidedComp.forEach(({ match, h2h }) => {
          const b = (match.players || []).length === 2 ? tb.duo : tb.group;
          if (h2h.outcome === 'A') b.wA += 1;
          else if (h2h.outcome === 'B') b.wB += 1;
        });
        const rawRows = Object.values(tb).map((b) => ({
          id: b.key,
          label: b.short,
          isCode: true,
          icon: b.icon,
          iconColor: b.iconColor,
          valA: b.wA,
          valB: b.wB,
          badgeA: String(b.wA),
          badgeB: String(b.wB),
          focusTitle: b.label,
          focusStat: `${nameA} ${b.wA}–${b.wB} ${nameB}`,
        }));
        return finalizeRows({ metricId: 'tableSize', metricsList, rawRows, unitShort: 'V', majorityMode: 'wins', caption: '1v1 frente a mesas de 3+ · toca una fila' });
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
        const rawRows = Object.values(mMap).map((mb) => ({
          id: mb.key,
          label: mb.label,
          icon: gameObj.icon,
          iconColor: gameObj.color,
          valA: mb.wA,
          valB: mb.wB,
          badgeA: String(mb.wA),
          badgeB: String(mb.wB),
          focusTitle: mb.label,
          focusStat: `${nameA} ${mb.wA}–${mb.wB} ${nameB}`,
        }));
        return finalizeRows({ metricId: 'months', metricsList, rawRows, unitShort: 'V', majorityMode: 'wins', caption: 'Victorias por mes · toca una fila' });
      },
    });
  }

  const finalCandidates = candidateBuilders.slice(0, 3);
  if (finalCandidates.length === 0) return null;
  const metricsList = finalCandidates.map((c) => ({ id: c.id, label: c.label }));
  const chosen = finalCandidates.find((c) => c.id === requestedMetric) || finalCandidates[0];
  return chosen.build(metricsList);
}

function renderVsTugSlideHtml(tug, pCtx, gameObj, animCls) {
  const focusId = String(uiState.vsWaveFocusId || '');
  const skipAnim = Boolean(uiState.vsWaveSkipAnim);
  uiState.vsWaveSkipAnim = false;

  const focusedRow = focusId ? tug.rows.find((r) => r.id === focusId) : null;
  const hasFocus = Boolean(focusedRow);

  const rawLeftPct = Number.isFinite(Number(tug.exactLeftPct)) ? Number(tug.exactLeftPct) : 50;
  const leftRailPct = Math.max(0, Math.min(100, rawLeftPct));
  const rightRailPct = 100 - leftRailPct;
  const leaderDotColor = rightRailPct > leftRailPct ? tug.colB : tug.colA;

  const leftValDisp = tug.metricId === 'elo'
    ? (tug.leftTotal > 0 ? `+${tug.leftTotal}` : '0')
    : `${tug.leftTotal}${tug.unitShort === 'V' ? 'V' : ` ${tug.unitShort}`}`;
  const rightValDisp = tug.metricId === 'elo'
    ? (tug.rightTotal > 0 ? `+${tug.rightTotal}` : '0')
    : `${tug.rightTotal}${tug.unitShort === 'V' ? 'V' : ` ${tug.unitShort}`}`;

  const metricBarHtml = tug.metricsList.length > 1 ? `
    <div class="vs-wave-metric-bar ${gameObj ? 'is-full' : 'shrink-0'}">
      ${tug.metricsList.map((m) => `
        <button type="button" data-action="set-vs-wave-metric" data-val="${esc(m.id)}"
          class="vs-wave-metric-btn btn-tap ${tug.metricId === m.id ? 'is-active' : ''}">
          ${esc(m.label)}
        </button>
      `).join('')}
    </div>
  ` : (tug.metricsList[0] ? `
    <span class="px-2 py-0.5 rounded-md bg-white/[0.06] border border-white/10 text-[10px] font-bold text-white/70 shrink-0">
      ${esc(tug.metricsList[0].label)}
    </span>
  ` : '');

  const hasMultiMetrics = tug.metricsList.length > 1;
  const headerHtml = gameObj ? `
    <div class="${hasMultiMetrics ? 'space-y-2' : ''} mb-3 relative z-10">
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
    <div class="flex items-center justify-between gap-2 mb-3 relative z-10">
      <span class="inline-flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/55 font-mono-num shrink-0">
        <span class="w-1.5 h-1.5 rounded-full shrink-0" style="background:${leaderDotColor};"></span>
        <span>PULSO DEL DUELO</span>
      </span>
      ${metricBarHtml}
    </div>
  `;

  let focusPanelHtml = '';
  if (focusedRow && Array.isArray(focusedRow.subItems) && focusedRow.subItems.length > 0) {
    const leadC = focusedRow.aLeads ? tug.colA : focusedRow.bLeads ? tug.colB : '#94A3B8';
    focusPanelHtml = `
      <div class="vs-tug-otros-box relative z-10 mt-2.5 space-y-2" style="--seg-col:${leadC};">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-5 h-5 rounded-md bg-white/10 flex items-center justify-center text-white shrink-0">
              ${gameIconSvg('dice', 'w-3 h-3')}
            </span>
            <div class="min-w-0">
              <span class="text-[11px] font-extrabold text-white">${esc(focusedRow.focusTitle)}</span>
              <span class="font-mono-num text-[10px] font-bold text-white/65 ml-1.5">${esc(focusedRow.focusStat)}</span>
            </div>
          </div>
          <button type="button" data-action="select-vs-wave-seg" data-seg-id="${esc(focusedRow.id)}"
            class="btn-tap w-5 h-5 rounded-md bg-white/10 hover:bg-white/20 inline-flex items-center justify-center text-[10px] font-bold text-white/75 shrink-0"
            aria-label="Cerrar desglose">✕</button>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${focusedRow.subItems.map((sub) => {
            const innerHtml = `
              <span class="w-3.5 h-3.5 rounded flex items-center justify-center text-white shrink-0" style="background:${sub.iconColor};">
                ${gameIconSvg(sub.icon, 'w-2.5 h-2.5')}
              </span>
              <span class="truncate max-w-[118px]">${esc(sub.fullName)}</span>
              <span class="font-mono-num font-extrabold shrink-0">
                <span style="color:${sub.aLeads ? tug.colA : 'rgba(255,255,255,0.65)'};">${esc(sub.badgeA)}</span><span class="text-white/35">–</span><span style="color:${sub.bLeads ? tug.colB : 'rgba(255,255,255,0.65)'};">${esc(sub.badgeB)}</span>
              </span>
            `;
            return sub.isGame
              ? `<button type="button" data-action="filter-stats-game" data-val="${esc(sub.id)}" class="vs-tug-subchip btn-tap" title="Filtrar ${esc(sub.fullName)}">${innerHtml}</button>`
              : `<span class="vs-tug-subchip">${innerHtml}</span>`;
          }).join('')}
        </div>
      </div>
    `;
  } else if (focusedRow) {
    focusPanelHtml = `
      <button type="button" data-action="select-vs-wave-seg" data-seg-id="${esc(focusedRow.id)}"
        class="vs-wave-focus-bar btn-tap relative z-10 mt-2.5" style="--seg-col:${focusedRow.aLeads ? tug.colA : focusedRow.bLeads ? tug.colB : '#94A3B8'};">
        <span class="flex items-center gap-2 min-w-0 flex-1">
          <span class="w-5 h-5 rounded-md flex items-center justify-center text-white shrink-0" style="background:${focusedRow.iconColor};">
            ${gameIconSvg(focusedRow.icon, 'w-3 h-3')}
          </span>
          <span class="min-w-0 flex-1 leading-snug">
            <span class="block text-[11px] font-bold text-white truncate">${esc(focusedRow.focusTitle)}</span>
            <span class="block text-[10.5px] font-semibold font-mono-num text-white/80 mt-0.5 truncate">${esc(focusedRow.focusStat)}</span>
          </span>
        </span>
        <span class="w-5 h-5 rounded-md bg-white/10 inline-flex items-center justify-center text-[10px] font-bold text-white/65 shrink-0">✕</span>
      </button>
    `;
  } else {
    focusPanelHtml = `
      <div class="text-center text-[10px] font-medium text-white/42 mt-2 relative z-10 leading-snug">
        ${esc(tug.caption)}
      </div>
    `;
  }

  return `
    <div data-vs-hero-swipe data-deck-len="3"
      class="vs-duel-hero vs-pulse-hero stats-hero-swipe rounded-[18px] p-4 sm:p-5 text-white ${skipAnim ? '' : animCls}">

      <div class="vs-pulse-top-rail" aria-hidden="true">
        <span style="width:${leftRailPct.toFixed(1)}%; background:${tug.colA};"></span>
        <span style="width:${rightRailPct.toFixed(1)}%; background:${tug.colB};"></span>
      </div>

      ${headerHtml}

      <!-- Cabecera enfrentada con barra horizontal de dominio -->
      <div class="relative z-10 space-y-2">
        <div class="flex items-end justify-between gap-3 px-0.5">
          <div class="min-w-0">
            <div class="flex items-baseline gap-1.5">
              <span class="vs-pulse-pct text-2xl sm:text-3xl font-extrabold leading-none" style="color:${tug.colA};">
                ${tug.leftPct}<span class="text-sm font-bold opacity-75">%</span>
              </span>
              <span class="font-mono-num text-[11px] font-bold text-white/55">${esc(leftValDisp)}</span>
            </div>
            <div class="flex items-center gap-1.5 mt-1 min-w-0">
              ${renderPlayerAvatarHtml(pCtx.playerA, 'w-4 h-4 text-[8px] ring-1 ring-white/20')}
              <span class="text-xs font-bold text-white/90 truncate">${esc(pCtx.playerA)}</span>
            </div>
          </div>

          <div class="flex flex-col items-center justify-end pb-0.5 shrink-0">
            <span class="font-mono-num text-[9px] font-bold uppercase tracking-wider text-white/40">Meta</span>
            <span class="font-mono-num text-[10.5px] font-extrabold text-white/75">${esc(tug.majorityVal)}</span>
          </div>

          <div class="min-w-0 text-right">
            <div class="flex items-baseline justify-end gap-1.5">
              <span class="font-mono-num text-[11px] font-bold text-white/55">${esc(rightValDisp)}</span>
              <span class="vs-pulse-pct text-2xl sm:text-3xl font-extrabold leading-none" style="color:${tug.colB};">
                ${tug.rightPct}<span class="text-sm font-bold opacity-75">%</span>
              </span>
            </div>
            <div class="flex items-center justify-end gap-1.5 mt-1 min-w-0">
              <span class="text-xs font-bold text-white/90 truncate">${esc(pCtx.playerB)}</span>
              ${renderPlayerAvatarHtml(pCtx.playerB, 'w-4 h-4 text-[8px] ring-1 ring-white/20')}
            </div>
          </div>
        </div>

        <!-- Barra proporcional continua con marca central del 50% -->
        <div class="vs-tug-master-track" aria-hidden="true">
          ${tug.leftPct > 0 ? `<span class="vs-tug-master-seg" style="width:${leftRailPct.toFixed(1)}%; background:linear-gradient(90deg, ${tug.rawA}, ${tug.colA});"></span>` : ''}
          ${tug.rightPct > 0 ? `<span class="vs-tug-master-seg" style="width:${rightRailPct.toFixed(1)}%; background:linear-gradient(90deg, ${tug.colB}, ${tug.rawB});"></span>` : ''}
          <span class="vs-tug-mid-tick"></span>
        </div>
      </div>

      ${focusPanelHtml}

      <!-- Gráfica Mariposa (Tug-of-War): acrónimos compactos centrados y barras amplias -->
      <div class="vs-tug-list mt-2.5 pt-2.5 border-t border-white/[0.08] relative z-10">
        ${tug.rows.map((row) => {
          const isFoc = hasFocus && row.id === focusedRow.id;
          const isDim = hasFocus && !isFoc;
          const leadCol = row.aLeads ? tug.colA : (row.bLeads ? tug.colB : 'rgba(255,255,255,0.28)');
          return `
            <button type="button" data-action="select-vs-wave-seg" data-seg-id="${esc(row.id)}"
              class="vs-tug-row btn-tap ${isFoc ? 'is-focused' : ''} ${isDim ? 'is-dimmed' : ''}"
              style="--row-lead:${leadCol};"
              title="${esc(`${row.focusTitle} · ${row.focusStat}`)}">
              <!-- Lado Izquierdo (Jugador A) -->
              <div class="vs-tug-half is-left">
                <span class="vs-tug-val font-mono-num ${row.aLeads ? 'is-lead' : ''}" style="${row.aLeads ? `color:${tug.colA};` : ''}">${esc(row.badgeA)}</span>
                <div class="vs-tug-bar-wrap is-left">
                  ${row.pctBarA > 0 ? `<span class="vs-tug-bar" style="width:${row.pctBarA}%; background:${tug.colA}; opacity:${row.aLeads || !row.bLeads ? 0.95 : 0.45};"></span>` : ''}
                </div>
              </div>

              <!-- Centro: Acrónimo / Etiqueta compacta -->
              <div class="vs-tug-center ${row.isCode ? 'is-code' : ''}">
                <span class="w-4 h-4 rounded flex items-center justify-center text-white shrink-0" style="background:${row.iconColor};">
                  ${gameIconSvg(row.icon, 'w-2.5 h-2.5')}
                </span>
                <span class="truncate">${esc(row.label)}</span>
              </div>

              <!-- Lado Derecho (Jugador B) -->
              <div class="vs-tug-half is-right">
                <div class="vs-tug-bar-wrap is-right">
                  ${row.pctBarB > 0 ? `<span class="vs-tug-bar" style="width:${row.pctBarB}%; background:${tug.colB}; opacity:${row.bLeads || !row.aLeads ? 0.95 : 0.45};"></span>` : ''}
                </div>
                <span class="vs-tug-val font-mono-num ${row.bLeads ? 'is-lead' : ''}" style="${row.bLeads ? `color:${tug.colB};` : ''}">${esc(row.badgeB)}</span>
              </div>
            </button>
          `;
        }).join('')}
      </div>

      ${renderVsPagerBarHtml(1, tug.colA, tug.colB, 3)}
    </div>
  `;
}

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

  const tugModel = !onlyCoop && Array.isArray(subset)
    ? computeVsTugModel(subset, pCtx, gameObj, uiState.vsWaveMetric)
    : null;
  const radarModel = !onlyCoop && Array.isArray(subset)
    ? computeVsRadarModel(subset, pCtx, gameObj)
    : null;
  const hasTugSlide = Boolean(tugModel);
  const hasRadarSlide = Boolean(radarModel);
  const deckLen = hasTugSlide ? (hasRadarSlide ? 3 : 2) : 1;

  if (hasTugSlide && Number(uiState.vsHeroSlide) === 1) {
    return renderVsTugSlideHtml(tugModel, pCtx, gameObj, animCls);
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

