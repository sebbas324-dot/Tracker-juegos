// Ludoteca v5.0 — Módulo Lazy: 9 Marcadores en Vivo (se carga bajo demanda)
function hydrateCalculatorFromDraft(kind) {
  if (!kind) return false;
  const snap = draft.calcSnapshot;
  const clone = (obj) => JSON.parse(JSON.stringify(obj));

  // 1) Precarga exacta 1:1 desde calcSnapshot (todos los 9 marcadores)
  if (snap && snap.kind === kind && snap.state) {
    const st = clone(snap.state);
    if (kind === 'flip7') { flip7State = st; return true; }
    if (kind === 'sushigo') { sushiState = st; return true; }
    if (kind === 'skullking') { skullKingState = st; return true; }
    if (kind === 'faraway') { farawayState = st; return true; }
    if (kind === 'odin') { odinState = st; return true; }
    if (kind === 'harmonies') { harmoniesState = st; return true; }
    if (kind === 'wyrmspan') { wyrmspanState = st; return true; }
    if (kind === 'tfm') { tfmState = st; return true; }
    if (kind === 'ttr') { ttrState = st; return true; }
  }

  // 2) Reconstrucción de respaldo desde desglose legado (partidas previas sin calcSnapshot)
  const bd = (kind === 'harmonies' && Array.isArray(draft.harmoniesBreakdown) && draft.harmoniesBreakdown.length > 0)
    ? draft.harmoniesBreakdown
    : (Array.isArray(draft.scoreBreakdown) && draft.scoreBreakdown.length > 0 ? draft.scoreBreakdown : null);
  if (!bd) return false;

  const findItem = (b, label) => {
    const it = Array.isArray(b.items) ? b.items.find((x) => x.l === label) : null;
    return it ? (Number(it.v) || 0) : 0;
  };

  if (kind === 'wyrmspan' && bd[0]?.kind === 'wyrmspan') {
    wyrmspanState = {
      activeIdx: 0,
      players: bd.map((b, i) => {
        const tieM = String(b.tieNote || '').match(/(\d+)\s*mon.*?(\d+)\s*rec.*?(\d+)\s*cartas/i);
        return {
          name: draft.players[i]?.name?.trim() || b.jugador || `Jugador ${i + 1}`,
          guild: findItem(b, 'Gremio'),
          dragons: findItem(b, 'Dragones'),
          endAbilities: findItem(b, 'Fin partida'),
          objectives: findItem(b, 'Objetivos'),
          eggs: findItem(b, 'Huevos'),
          cached: findItem(b, 'Almacenados'),
          tucked: findItem(b, 'Solapadas'),
          coins: tieM ? Number(tieM[1]) : findItem(b, 'Monedas'),
          remResources: tieM ? Number(tieM[2]) : findItem(b, 'Rec. (÷4)') * 4,
          remCards: tieM ? Number(tieM[3]) : 0,
        };
      }),
    };
    return true;
  }

  if (kind === 'tfm' && bd[0]?.kind === 'tfm') {
    tfmState = {
      activeIdx: 0,
      players: bd.map((b, i) => {
        const awPts = findItem(b, 'Recompensas');
        const aw1 = Math.floor(awPts / 5);
        const aw2 = Math.floor((awPts % 5) / 2);
        const mcM = String(b.tieNote || '').match(/(\d+)/);
        return {
          name: draft.players[i]?.name?.trim() || b.jugador || `Jugador ${i + 1}`,
          tr: findItem(b, 'VT'),
          milestones: Math.min(3, Math.round(findItem(b, 'Hitos') / 5)),
          awards1st: aw1,
          awards2nd: aw2,
          greeneries: findItem(b, 'Vegetación'),
          cities: findItem(b, 'Ciudades'),
          cards: findItem(b, 'Cartas'),
          mc: mcM ? Number(mcM[1]) : 0,
        };
      }),
    };
    return true;
  }

  if (kind === 'harmonies' && bd[0] && bd[0].arboles !== undefined) {
    const side = draft.harmoniesSide || 'A';
    harmoniesState = {
      side,
      spiritEnabled: Boolean(draft.harmoniesSpirit),
      activeIdx: 0,
      players: bd.map((b, i) => ({
        name: draft.players[i]?.name?.trim() || b.jugador || `Jugador ${i + 1}`,
        t1: Number(b.arboles) || 0, t2: 0, t3: 0,
        m1: Number(b.montanas) || 0, m2: 0, m3: 0,
        fields: Math.round((Number(b.campos) || 0) / 5),
        buildings: Math.round((Number(b.edificios) || 0) / 5),
        riverLen: side === 'A' ? ([0, 2, 3, 4, 5, 6].find((l) => calcHarmoniesRiverPts(l) === (Number(b.agua) || 0)) || 0) : 0,
        islands: side === 'B' ? Math.round((Number(b.agua) || 0) / 5) : 0,
        animalCards: [],
        animalAdj: Number(b.animales) || 0,
        spirit: Number(b.espiritu) || 0,
        cubes: Number(b.cubos) || 0,
      })),
    };
    return true;
  }

  return false;
}


// =========================================================================
// 10. MARCADORES EN VIVO INTEGRADOS (FLIP 7 & SUSHI GO!)
// =========================================================================
function openFlip7Scorer() {
  if (!flip7State) hydrateCalculatorFromDraft('flip7');
  const names = draft.players.map((p, i) => p.name.trim() || `Jugador ${i + 1}`);
  if (!flip7State || flip7State.players.length !== names.length) {
    flip7State = {
      activeIdx: 0,
      players: names.map((name) => ({ name, rounds: [] })),
      // Mano en curso del jugador activo
      selectedNums: [],
      hasX2: false,
      selectedMods: [],
    };
  } else {
    flip7State.players.forEach((p, i) => { p.name = names[i]; });
  }
  renderFlip7Modal();
}

function calcFlip7Hand() {
  const numSum = flip7State.selectedNums.reduce((a, b) => a + b, 0);
  const afterX2 = flip7State.hasX2 ? numSum * 2 : numSum;
  const modSum = flip7State.selectedMods.reduce((a, b) => a + b, 0);
  const flip7Bonus = flip7State.selectedNums.length >= 7 ? 15 : 0;
  return { numSum, afterX2, modSum, flip7Bonus, total: afterX2 + modSum + flip7Bonus };
}

function renderFlip7Modal() {
  const pl = flip7State.players[flip7State.activeIdx];
  const hand = calcFlip7Hand();
  const totals = flip7State.players.map((p) => p.rounds.reduce((a, b) => a + b, 0));
  const maxTotal = Math.max(0, ...totals);

  const playerStrip = flip7State.players.map((p, i) => {
    const tot = totals[i];
    const pct = Math.min(100, Math.round((tot / 200) * 100));
    const active = i === flip7State.activeIdx;
    return `
      <button type="button" data-f7="select-player" data-idx="${i}"
        class="btn-tap shrink-0 min-w-[104px] p-2.5 rounded-2xl border text-left transition-all ${
          active
            ? 'bg-[#7C3AED] text-white border-[#7C3AED] shadow-sm'
            : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-[#E2DACE] dark:border-white/12'
        }">
        <div class="flex items-center gap-1.5 min-w-0">
          ${renderPlayerAvatarHtml(p.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
          <div class="text-xs font-bold truncate">${esc(p.name)}</div>
        </div>
        <div class="mt-1 flex items-baseline justify-between">
          <span class="font-display text-lg font-extrabold tabular-nums">${tot}</span>
          <span class="text-[10px] opacity-75">R${p.rounds.length}</span>
        </div>
        <div class="mt-1.5 h-1.5 rounded-full overflow-hidden ${active ? 'bg-white/25' : 'bg-black/8 dark:bg-white/10'}">
          <div class="h-full rounded-full ${tot >= 200 ? 'bg-amber-300' : (active ? 'bg-white' : 'bg-[#7C3AED]')}" style="width:${pct}%"></div>
        </div>
      </button>
    `;
  }).join('');

  const numBtns = Array.from({ length: 13 }, (_, n) => {
    const sel = flip7State.selectedNums.includes(n);
    return `
      <button type="button" data-f7="toggle-num" data-val="${n}"
        class="btn-tap h-10 rounded-xl font-display font-extrabold text-sm tabular-nums border ${
          sel
            ? 'bg-[#7C3AED] text-white border-[#7C3AED] shadow-xs'
            : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-[#E2DACE] dark:border-white/12'
        }">${n}</button>
    `;
  }).join('');

  const modValues = [2, 4, 6, 8, 10];
  const modBtns = modValues.map((m) => {
    const sel = flip7State.selectedMods.includes(m);
    return `
      <button type="button" data-f7="toggle-mod" data-val="${m}"
        class="btn-tap h-9 rounded-xl font-extrabold text-xs tabular-nums border ${
          sel
            ? 'bg-amber-500 text-white border-amber-500'
            : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-[#E2DACE] dark:border-white/12'
        }">+${m}</button>
    `;
  }).join('');

  const bodyHtml = `
    <div class="space-y-4">
      ${maxTotal >= 200 ? `<div class="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-800 dark:text-amber-200 text-xs font-bold text-center">¡Alguien llegó a 200+ pts! Termina la ronda y pasa los totales al registro.</div>` : ''}

      <div class="scroll-strip-cards is-tight no-scrollbar">
        ${playerStrip}
      </div>

      <div class="p-3.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div class="text-xs font-extrabold text-ink dark:text-white">Ronda para ${esc(pl.name)}</div>
            <div class="text-[11px] text-inkMuted dark:text-white/55">
              ${flip7State.selectedNums.length}/7 números distintos ${hand.flip7Bonus ? '· <strong class="text-emeraldBrand">¡FLIP 7 (+15)!</strong>' : ''}
            </div>
          </div>
          <div class="px-3 py-1 rounded-xl bg-[#7C3AED]/12 text-[#7C3AED] dark:text-violet-300 font-display font-extrabold text-lg tabular-nums">
            +${hand.total}
          </div>
        </div>

        <div class="grid grid-cols-5 sm:grid-cols-7 gap-1.5">
          ${numBtns}
        </div>

        <div class="grid grid-cols-6 gap-1.5 pt-1">
          <button type="button" data-f7="toggle-x2"
            class="btn-tap h-9 rounded-xl font-extrabold text-xs border ${
              flip7State.hasX2
                ? 'bg-emeraldBrand text-white border-emeraldBrand'
                : 'bg-white dark:bg-surfaceDark text-emeraldBrand dark:text-emerald-300 border-emeraldBrand/35'
            }">×2</button>
          ${modBtns}
        </div>

        <div class="text-[11px] text-inkMuted dark:text-white/55 text-center tabular-nums">
          Números: ${hand.numSum}${flip7State.hasX2 ? ` ×2 = ${hand.afterX2}` : ''}${hand.modSum ? ` + Mod: ${hand.modSum}` : ''}${hand.flip7Bonus ? ` + Flip 7: 15` : ''}
        </div>

        <div class="grid grid-cols-2 gap-2 pt-1">
          <button type="button" data-f7="commit-bust" class="btn-tap py-2.5 rounded-xl bg-coralBrand/12 text-coralBrand font-bold text-xs border border-coralBrand/25">
            Repetida / Bust (0 pts)
          </button>
          <button type="button" data-f7="commit-hand" class="btn-tap py-2.5 rounded-xl bg-[#7C3AED] text-white font-bold text-xs shadow-xs">
            Sumar +${hand.total} pts
          </button>
        </div>
      </div>

      ${pl.rounds.length > 0 ? `
        <div class="flex items-center justify-between gap-2 px-1 text-xs text-inkMuted dark:text-white/60">
          <span class="truncate">Rondas de ${esc(pl.name)}: <strong class="text-ink dark:text-white">${pl.rounds.join(' · ')}</strong></span>
          <button type="button" data-f7="undo-round" class="btn-tap text-coralBrand font-bold shrink-0">Deshacer</button>
        </div>
      ` : ''}
    </div>
  `;

  openModal({
    title: 'Flip 7 — Marcador en vivo',
    subtitle: 'Aplica ×2 solo a números, luego modificadores y +15',
    bodyHtml,
    actions: [
      {
        label: 'Reiniciar',
        keepOpen: true,
        onClick: () => {
          flip7State = null;
          openFlip7Scorer();
        },
      },
      {
        label: 'Pasar totales al registro',
        className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
        onClick: () => {
          draft.calcSnapshot = { kind: 'flip7', state: JSON.parse(JSON.stringify(flip7State)) };
          flip7State.players.forEach((p, idx) => {
            if (draft.players[idx]) {
              draft.players[idx].score = String(p.rounds.reduce((a, b) => a + b, 0));
            }
          });
          draft.manualWinnerOverride = false;
          syncAutoWinners();
          saveDraftLocal();
          renderLogTab();
          showToast('Totales de Flip 7 pasados al registro', 'success');
        },
      },
    ],
  });

  document.getElementById('modal-body').onclick = (e) => {
    const el = e.target.closest('[data-f7]');
    if (!el) return;
    const act = el.dataset.f7;
    if (act === 'select-player') {
      flip7State.activeIdx = Number(el.dataset.idx);
      flip7State.selectedNums = [];
      flip7State.hasX2 = false;
      flip7State.selectedMods = [];
      renderFlip7Modal();
    } else if (act === 'toggle-num') {
      const v = Number(el.dataset.val);
      const i = flip7State.selectedNums.indexOf(v);
      if (i >= 0) flip7State.selectedNums.splice(i, 1);
      else flip7State.selectedNums.push(v);
      renderFlip7Modal();
    } else if (act === 'toggle-mod') {
      const v = Number(el.dataset.val);
      const i = flip7State.selectedMods.indexOf(v);
      if (i >= 0) flip7State.selectedMods.splice(i, 1);
      else flip7State.selectedMods.push(v);
      renderFlip7Modal();
    } else if (act === 'toggle-x2') {
      flip7State.hasX2 = !flip7State.hasX2;
      renderFlip7Modal();
    } else if (act === 'commit-hand' || act === 'commit-bust') {
      const pts = act === 'commit-bust' ? 0 : calcFlip7Hand().total;
      flip7State.players[flip7State.activeIdx].rounds.push(pts);
      flip7State.selectedNums = [];
      flip7State.hasX2 = false;
      flip7State.selectedMods = [];
      flip7State.activeIdx = (flip7State.activeIdx + 1) % flip7State.players.length;
      renderFlip7Modal();
    } else if (act === 'undo-round') {
      flip7State.players[flip7State.activeIdx].rounds.pop();
      renderFlip7Modal();
    }
  };
}

function openSushiGoScorer() {
  if (!sushiState) hydrateCalculatorFromDraft('sushigo');
  const names = draft.players.map((p, i) => p.name.trim() || `Jugador ${i + 1}`);
  const emptyRound = () => ({ tempura: 0, sashimi: 0, gyoza: 0, maki: 0, n1: 0, n2: 0, n3: 0, w1: 0, w2: 0, w3: 0 });
  if (!sushiState || sushiState.players.length !== names.length) {
    sushiState = {
      roundIdx: 0, // 0, 1, 2
      activeIdx: 0,
      players: names.map((name) => ({
        name,
        puddings: 0,
        rounds: [emptyRound(), emptyRound(), emptyRound()],
      })),
    };
  } else {
    sushiState.players.forEach((p, i) => { p.name = names[i]; });
  }
  renderSushiModal();
}

function calcSushiTotals() {
  const gyozaTable = [0, 1, 3, 6, 10, 15];
  const nPlayers = sushiState.players.length;
  const perPlayer = sushiState.players.map(() => ({ rounds: [0, 0, 0], puddingPts: 0, total: 0 }));

  for (let r = 0; r < 3; r++) {
    // Puntos individuales de la ronda r
    const makis = sushiState.players.map((p) => p.rounds[r].maki);
    sushiState.players.forEach((p, idx) => {
      const d = p.rounds[r];
      const pts =
        Math.floor(d.tempura / 2) * 5 +
        Math.floor(d.sashimi / 3) * 10 +
        gyozaTable[Math.min(5, d.gyoza)] +
        d.n1 * 1 + d.n2 * 2 + d.n3 * 3 +
        d.w1 * 3 + d.w2 * 6 + d.w3 * 9;
      perPlayer[idx].rounds[r] = pts;
    });

    // Mayorías de Maki (6 al 1.º, 3 al 2.º; empates dividen redondeando hacia abajo)
    const maxMaki = Math.max(...makis);
    if (maxMaki > 0) {
      const firsts = makis.map((v, i) => (v === maxMaki ? i : -1)).filter((i) => i >= 0);
      const firstPts = Math.floor(6 / firsts.length);
      firsts.forEach((i) => { perPlayer[i].rounds[r] += firstPts; });

      if (firsts.length === 1) {
        const rem = makis.filter((v) => v < maxMaki);
        const secondMaki = rem.length ? Math.max(...rem) : 0;
        if (secondMaki > 0) {
          const seconds = makis.map((v, i) => (v === secondMaki ? i : -1)).filter((i) => i >= 0);
          const secondPts = Math.floor(3 / seconds.length);
          seconds.forEach((i) => { perPlayer[i].rounds[r] += secondPts; });
        }
      }
    }
  }

  // Pudines al final (con 2 jugadores no hay penalización de -6)
  const puds = sushiState.players.map((p) => p.puddings);
  const maxP = Math.max(...puds);
  const minP = Math.min(...puds);
  if (maxP > 0 && !(maxP === minP)) {
    const winners = puds.map((v, i) => (v === maxP ? i : -1)).filter((i) => i >= 0);
    const wPts = Math.floor(6 / winners.length);
    winners.forEach((i) => { perPlayer[i].puddingPts += wPts; });

    if (nPlayers >= 3) {
      const losers = puds.map((v, i) => (v === minP ? i : -1)).filter((i) => i >= 0);
      const lPts = -Math.floor(6 / losers.length);
      losers.forEach((i) => { perPlayer[i].puddingPts += lPts; });
    }
  }

  perPlayer.forEach((pp) => {
    pp.total = pp.rounds[0] + pp.rounds[1] + pp.rounds[2] + pp.puddingPts;
  });
  return perPlayer;
}

function renderSushiModal() {
  const calc = calcSushiTotals();
  const pl = sushiState.players[sushiState.activeIdx];
  const rd = pl.rounds[sushiState.roundIdx];

  const rowStepper = (label, sub, key, val, isPudding = false) => `
    <div class="flex items-center justify-between gap-2 py-2 border-b border-[#EFEAE0] dark:border-white/8 last:border-0">
      <div class="min-w-0">
        <div class="text-xs font-bold text-ink dark:text-white">${label}</div>
        <div class="text-[10px] text-inkMuted dark:text-white/55">${sub}</div>
      </div>
      <div class="inline-flex items-center gap-1.5 bg-canvas dark:bg-surfaceDark rounded-xl p-0.5 border border-[#E2DACE] dark:border-white/12">
        <button type="button" data-sg="${isPudding ? 'pud' : 'step'}" data-key="${key}" data-delta="-1" class="btn-tap w-8 h-8 rounded-lg font-bold text-base">−</button>
        <span class="w-6 text-center text-xs font-extrabold tabular-nums">${val}</span>
        <button type="button" data-sg="${isPudding ? 'pud' : 'step'}" data-key="${key}" data-delta="1" class="btn-tap w-8 h-8 rounded-lg font-bold text-base">+</button>
      </div>
    </div>
  `;

  const bodyHtml = `
    <div class="space-y-3.5">
      <!-- Selector de ronda -->
      <div class="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-black/5 dark:bg-white/8">
        ${[0, 1, 2].map((r) => `
          <button type="button" data-sg="round" data-val="${r}"
            class="btn-tap py-2 rounded-xl text-xs font-extrabold ${
              sushiState.roundIdx === r
                ? 'bg-[#E11D48] text-white shadow-xs'
                : 'text-inkMuted dark:text-white/70'
            }">Ronda ${r + 1}</button>
        `).join('')}
      </div>

      <!-- Jugadores -->
      <div class="scroll-strip-cards is-tight no-scrollbar">
        ${sushiState.players.map((p, i) => `
          <button type="button" data-sg="player" data-idx="${i}"
            class="btn-tap shrink-0 min-w-[96px] p-2 rounded-xl border text-left ${
              i === sushiState.activeIdx
                ? 'bg-pine dark:bg-[#E11D48] text-white border-transparent'
                : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-[#E2DACE] dark:border-white/12'
            }">
            <div class="flex items-center gap-1.5 min-w-0">
              ${renderPlayerAvatarHtml(p.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
              <div class="text-[11px] font-bold truncate">${esc(p.name)}</div>
            </div>
            <div class="font-display text-base font-extrabold tabular-nums mt-0.5">${calc[i].total} <span class="text-[10px] font-medium opacity-75">pts</span></div>
          </button>
        `).join('')}
      </div>

      <!-- Cartas de la ronda -->
      <div class="px-3.5 py-2 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10">
        ${rowStepper('Tempura (cartas)', 'Cada pareja = 5 pts', 'tempura', rd.tempura)}
        ${rowStepper('Sashimi (cartas)', 'Cada trío = 10 pts', 'sashimi', rd.sashimi)}
        ${rowStepper('Gyozas', '1 / 3 / 6 / 10 / 15 pts', 'gyoza', rd.gyoza)}
        ${rowStepper('Iconos de Maki', '1.º +6 pts · 2.º +3 pts (auto)', 'maki', rd.maki)}
        <div class="pt-2 pb-1 text-[11px] font-bold text-inkMuted dark:text-white/55">Nigiris (normal y sobre Wasabi ×3)</div>
        <div class="grid grid-cols-3 gap-1.5 pb-2.5 border-b border-[#EFEAE0] dark:border-white/8">
          ${[
            { k: 'n1', l: 'Tortilla (1)', v: rd.n1 },
            { k: 'n2', l: 'Salmón (2)', v: rd.n2 },
            { k: 'n3', l: 'Calamar (3)', v: rd.n3 },
            { k: 'w1', l: 'Tortilla+W (3)', v: rd.w1 },
            { k: 'w2', l: 'Salmón+W (6)', v: rd.w2 },
            { k: 'w3', l: 'Calamar+W (9)', v: rd.w3 },
          ].map((x) => `
            <div class="p-1.5 rounded-xl bg-canvas/80 dark:bg-surfaceDark border border-[#E7E0D4] dark:border-white/10 text-center">
              <div class="text-[10px] font-bold text-inkMuted dark:text-white/60 truncate">${x.l}</div>
              <div class="mt-1 flex items-center justify-center gap-1.5">
                <button type="button" data-sg="step" data-key="${x.k}" data-delta="-1" class="btn-tap w-6 h-6 rounded-md bg-white dark:bg-surfaceDarkAlt border border-[#DFD8CB] dark:border-white/12 text-xs font-bold">−</button>
                <span class="text-xs font-extrabold tabular-nums w-4">${x.v}</span>
                <button type="button" data-sg="step" data-key="${x.k}" data-delta="1" class="btn-tap w-6 h-6 rounded-md bg-white dark:bg-surfaceDarkAlt border border-[#DFD8CB] dark:border-white/12 text-xs font-bold">+</button>
              </div>
            </div>
          `).join('')}
        </div>
        ${rowStepper('Pudines totales (toda la partida)', `Bonus actual: ${calc[sushiState.activeIdx].puddingPts >= 0 ? '+' : ''}${calc[sushiState.activeIdx].puddingPts} pts`, 'puddings', pl.puddings, true)}
      </div>
    </div>
  `;

  openModal({
    title: 'Sushi Go! — 3 Rondas',
    subtitle: 'Makis y pudines se calculan automáticamente entre jugadores',
    bodyHtml,
    actions: [
      {
        label: 'Reiniciar',
        keepOpen: true,
        onClick: () => {
          sushiState = null;
          openSushiGoScorer();
        },
      },
      {
        label: 'Pasar totales al registro',
        className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
        onClick: () => {
          draft.calcSnapshot = { kind: 'sushigo', state: JSON.parse(JSON.stringify(sushiState)) };
          const totals = calcSushiTotals();
          totals.forEach((t, idx) => {
            if (draft.players[idx]) draft.players[idx].score = String(t.total);
          });
          draft.manualWinnerOverride = false;
          syncAutoWinners();
          saveDraftLocal();
          renderLogTab();
          showToast('Totales de Sushi Go! pasados al registro', 'success');
        },
      },
    ],
  });

  document.getElementById('modal-body').onclick = (e) => {
    const el = e.target.closest('[data-sg]');
    if (!el) return;
    const act = el.dataset.sg;
    if (act === 'round') {
      sushiState.roundIdx = Number(el.dataset.val);
      renderSushiModal();
    } else if (act === 'player') {
      sushiState.activeIdx = Number(el.dataset.idx);
      renderSushiModal();
    } else if (act === 'step') {
      const k = el.dataset.key;
      const d = Number(el.dataset.delta);
      const rdObj = sushiState.players[sushiState.activeIdx].rounds[sushiState.roundIdx];
      rdObj[k] = Math.max(0, (rdObj[k] || 0) + d);
      renderSushiModal();
    } else if (act === 'pud') {
      const d = Number(el.dataset.delta);
      sushiState.players[sushiState.activeIdx].puddings = Math.max(0, sushiState.players[sushiState.activeIdx].puddings + d);
      renderSushiModal();
    }
  };
}

// -------------------------------------------------------------------------
// MARCADOR EN VIVO: SKULL KING (10 RONDAS, APUESTAS, BAZAS Y BONOS)
// -------------------------------------------------------------------------
function openSkullKingScorer() {
  if (!skullKingState) hydrateCalculatorFromDraft('skullking');
  const names = draft.players.map((p, i) => p.name.trim() || `Jugador ${i + 1}`);
  const makeEmptyRounds = () => Array.from({ length: 10 }, () => ({ bid: 0, won: 0, bonus: 0, active: false }));
  if (!skullKingState || skullKingState.players.length !== names.length) {
    skullKingState = {
      roundIdx: 0, // 0..9 => Ronda 1..10
      players: names.map((name) => ({ name, rounds: makeEmptyRounds() })),
    };
  } else {
    skullKingState.players.forEach((p, i) => { p.name = names[i]; });
  }
  renderSkullKingModal();
}

function calcSkullKingRoundPoints(roundNumber, entry) {
  if (!entry || !entry.active) return 0;
  const bid = Number(entry.bid) || 0;
  const won = Number(entry.won) || 0;
  const bonus = Number(entry.bonus) || 0;
  if (bid === 0) {
    return won === 0 ? (10 * roundNumber + bonus) : (-10 * roundNumber);
  }
  return bid === won ? (20 * bid + bonus) : (-10 * Math.abs(bid - won));
}

function calcSkullKingTotals() {
  return skullKingState.players.map((p) =>
    p.rounds.reduce((sum, entry, idx) => sum + calcSkullKingRoundPoints(idx + 1, entry), 0)
  );
}

function renderSkullKingModal() {
  const rIdx = skullKingState.roundIdx;
  const rNum = rIdx + 1;
  const totals = calcSkullKingTotals();
  const tricksSum = skullKingState.players.reduce((s, p) => s + (p.rounds[rIdx].active ? p.rounds[rIdx].won : 0), 0);
  const anyActiveInRound = skullKingState.players.some((p) => p.rounds[rIdx].active);

  const roundPills = Array.from({ length: 10 }, (_, idx) => {
    const done = skullKingState.players.some((p) => p.rounds[idx].active);
    const current = idx === rIdx;
    return `
      <button type="button" data-sk="round" data-val="${idx}"
        class="btn-tap h-8 rounded-xl text-[11px] font-extrabold tabular-nums border relative ${
          current
            ? 'bg-[#1E293B] text-white border-[#1E293B] shadow-xs'
            : done
              ? 'bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 border-emeraldBrand/30'
              : 'bg-white dark:bg-surfaceDarkAlt text-inkMuted dark:text-white/60 border-[#E2DACE] dark:border-white/12'
        }">R${idx + 1}</button>
    `;
  }).join('');

  const playerCards = skullKingState.players.map((p, pIdx) => {
    const rd = p.rounds[rIdx];
    const rPts = calcSkullKingRoundPoints(rNum, rd);
    const exact = rd.active && rd.bid === rd.won;
    const missed = rd.active && rd.bid !== rd.won;

    return `
      <div class="p-3 rounded-2xl bg-white dark:bg-surfaceDarkAlt border transition-all ${
        exact
          ? 'border-emeraldBrand/45'
          : missed
            ? 'border-coralBrand/35'
            : 'border-[#E7E0D4] dark:border-white/10'
      }">
        <div class="flex items-center justify-between gap-2 mb-2.5">
          <div class="flex items-center gap-2 min-w-0">
            ${renderPlayerAvatarHtml(p.name, 'w-7 h-7 text-[10px]')}
            <div class="min-w-0">
              <div class="text-xs font-extrabold text-ink dark:text-white truncate">${esc(p.name)}</div>
              <div class="text-[10.5px] font-semibold text-inkMuted dark:text-white/55 tabular-nums">Acumulado: <strong class="text-ink dark:text-white">${totals[pIdx]} pts</strong></div>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-xl text-xs font-extrabold tabular-nums ${
            !rd.active
              ? 'bg-black/[0.05] dark:bg-white/10 text-inkMuted dark:text-white/50'
              : rPts >= 0
                ? 'bg-emeraldBrand/14 text-emeraldBrand dark:text-emerald-300'
                : 'bg-coralBrand/14 text-coralBrand'
          }">
            ${!rd.active ? 'Sin punt.' : `${rPts >= 0 ? '+' : ''}${rPts} pts`}
          </span>
        </div>

        <div class="grid grid-cols-2 gap-2">
          <div class="p-2 rounded-xl bg-canvas/80 dark:bg-surfaceDark border border-black/[0.06] dark:border-white/10 flex items-center justify-between">
            <span class="text-[11px] font-bold text-inkMuted dark:text-white/60">Apuesta</span>
            <div class="inline-flex items-center gap-1">
              <button type="button" data-sk="bid" data-idx="${pIdx}" data-delta="-1" class="btn-tap w-7 h-7 rounded-lg bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/12 font-bold text-sm">−</button>
              <span class="w-5 text-center text-xs font-extrabold tabular-nums">${rd.bid}</span>
              <button type="button" data-sk="bid" data-idx="${pIdx}" data-delta="1" class="btn-tap w-7 h-7 rounded-lg bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/12 font-bold text-sm">+</button>
            </div>
          </div>

          <div class="p-2 rounded-xl bg-canvas/80 dark:bg-surfaceDark border border-black/[0.06] dark:border-white/10 flex items-center justify-between">
            <span class="text-[11px] font-bold text-inkMuted dark:text-white/60">Bazas</span>
            <div class="inline-flex items-center gap-1">
              <button type="button" data-sk="won" data-idx="${pIdx}" data-delta="-1" class="btn-tap w-7 h-7 rounded-lg bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/12 font-bold text-sm">−</button>
              <span class="w-5 text-center text-xs font-extrabold tabular-nums">${rd.won}</span>
              <button type="button" data-sk="won" data-idx="${pIdx}" data-delta="1" class="btn-tap w-7 h-7 rounded-lg bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/12 font-bold text-sm">+</button>
            </div>
          </div>
        </div>

        <div class="mt-2 flex items-center justify-between gap-1.5 flex-wrap">
          <div class="flex items-center gap-1 flex-wrap">
            <span class="text-[10px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/50">Bonus${rd.bonus ? ` (+${rd.bonus})` : ''}:</span>
            ${[10, 20, 30, 40].map((b) => `
              <button type="button" data-sk="bonus" data-idx="${pIdx}" data-delta="${b}" ${missed ? 'disabled' : ''}
                class="btn-tap px-1.5 py-0.5 rounded-lg text-[10.5px] font-bold border border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300 disabled:opacity-35">+${b}</button>
            `).join('')}
            ${rd.bonus > 0 ? `<button type="button" data-sk="bonus-clear" data-idx="${pIdx}" class="btn-tap px-1.5 py-0.5 rounded-lg text-[10px] font-bold text-coralBrand">✕</button>` : ''}
          </div>
          ${!rd.active ? `
            <button type="button" data-sk="zero-ok" data-idx="${pIdx}" class="btn-tap px-2 py-0.5 rounded-lg bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 text-[10.5px] font-bold">
              0/0 ✓ (+${10 * rNum})
            </button>
          ` : ''}
        </div>
      </div>
    `;
  }).join('');

  const bodyHtml = `
    <div class="space-y-3.5">
      <div class="grid grid-cols-5 gap-1.5">
        ${roundPills}
      </div>

      <div class="flex items-center justify-between px-3 py-2 rounded-xl bg-canvas dark:bg-surfaceDarkAlt border border-black/[0.06] dark:border-white/10 text-xs">
        <span class="font-bold text-ink dark:text-white">Ronda ${rNum} · ${rNum} ${rNum === 1 ? 'carta' : 'cartas'}</span>
        <span class="font-extrabold tabular-nums ${anyActiveInRound && tricksSum === rNum ? 'text-emeraldBrand dark:text-emerald-400' : 'text-inkMuted dark:text-white/60'}">
          Bazas: ${tricksSum}/${rNum}
        </span>
      </div>

      <div class="space-y-2.5">
        ${playerCards}
      </div>

      ${rIdx < 9 ? `
        <button type="button" data-sk="next-round" class="btn-tap w-full py-2.5 rounded-xl bg-[#1E293B] text-white text-xs font-extrabold">
          Pasar a Ronda ${rNum + 1} →
        </button>
      ` : ''}
    </div>
  `;

  openModal({
    title: 'Skull King — 10 Rondas',
    subtitle: 'Acertar = +20/baza (+bonus) · Cero = ±10×ronda · Fallo = −10/dif.',
    bodyHtml,
    actions: [
      {
        label: 'Reiniciar',
        keepOpen: true,
        onClick: () => {
          skullKingState = null;
          openSkullKingScorer();
        },
      },
      {
        label: 'Pasar totales al registro',
        className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
        onClick: () => {
          draft.calcSnapshot = { kind: 'skullking', state: JSON.parse(JSON.stringify(skullKingState)) };
          const fin = calcSkullKingTotals();
          fin.forEach((tot, idx) => {
            if (draft.players[idx]) draft.players[idx].score = String(tot);
          });
          draft.manualWinnerOverride = false;
          syncAutoWinners();
          saveDraftLocal();
          renderLogTab();
          showToast('Totales de Skull King pasados al registro', 'success');
        },
      },
    ],
  });

  document.getElementById('modal-body').onclick = (e) => {
    const el = e.target.closest('[data-sk]');
    if (!el) return;
    const act = el.dataset.sk;
    if (act === 'round') {
      skullKingState.roundIdx = Number(el.dataset.val);
      renderSkullKingModal();
    } else if (act === 'next-round') {
      skullKingState.roundIdx = Math.min(9, skullKingState.roundIdx + 1);
      renderSkullKingModal();
    } else if (act === 'bid' || act === 'won') {
      const pIdx = Number(el.dataset.idx);
      const delta = Number(el.dataset.delta);
      const rd = skullKingState.players[pIdx].rounds[skullKingState.roundIdx];
      rd.active = true;
      rd[act] = Math.max(0, Math.min(skullKingState.roundIdx + 1, rd[act] + delta));
      renderSkullKingModal();
    } else if (act === 'zero-ok') {
      const pIdx = Number(el.dataset.idx);
      const rd = skullKingState.players[pIdx].rounds[skullKingState.roundIdx];
      rd.active = true;
      rd.bid = 0;
      rd.won = 0;
      renderSkullKingModal();
    } else if (act === 'bonus') {
      const pIdx = Number(el.dataset.idx);
      const delta = Number(el.dataset.delta);
      const rd = skullKingState.players[pIdx].rounds[skullKingState.roundIdx];
      rd.active = true;
      rd.bonus = Math.max(0, rd.bonus + delta);
      renderSkullKingModal();
    } else if (act === 'bonus-clear') {
      const pIdx = Number(el.dataset.idx);
      skullKingState.players[pIdx].rounds[skullKingState.roundIdx].bonus = 0;
      renderSkullKingModal();
    }
  };
}

// -------------------------------------------------------------------------
// MARCADOR EN VIVO: FARAWAY (8 REGIONES EN ORDEN INVERSO 8 → 1 + SANTUARIOS)
// -------------------------------------------------------------------------
function openFarawayScorer() {
  if (!farawayState) hydrateCalculatorFromDraft('faraway');
  const names = draft.players.map((p, i) => p.name.trim() || `Jugador ${i + 1}`);
  if (!farawayState || farawayState.players.length !== names.length) {
    farawayState = {
      activeIdx: 0,
      players: names.map((name) => ({
        name,
        // Índices 0..7 corresponden a Carta 8 down to Carta 1 en orden de puntuación
        cards: [0, 0, 0, 0, 0, 0, 0, 0],
        sanctuaries: 0,
      })),
    };
  } else {
    farawayState.players.forEach((p, i) => { p.name = names[i]; });
  }
  renderFarawayModal();
}

function calcFarawayPlayer(p) {
  const regions = p.cards.reduce((a, b) => a + (Number(b) || 0), 0);
  const sanct = Number(p.sanctuaries) || 0;
  return { regions, sanct, total: regions + sanct };
}

function renderFarawayModal() {
  const pl = farawayState.players[farawayState.activeIdx];
  const sums = farawayState.players.map(calcFarawayPlayer);
  const curSum = sums[farawayState.activeIdx];

  const playerStrip = farawayState.players.map((p, i) => {
    const active = i === farawayState.activeIdx;
    return `
      <button type="button" data-fw="player" data-idx="${i}"
        class="btn-tap shrink-0 min-w-[98px] p-2.5 rounded-2xl border text-left transition-all ${
          active
            ? 'bg-[#0284C7] text-white border-[#0284C7] shadow-sm'
            : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-[#E2DACE] dark:border-white/12'
        }">
        <div class="flex items-center gap-1.5 min-w-0">
          ${renderPlayerAvatarHtml(p.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
          <div class="text-[11px] font-bold truncate">${esc(p.name)}</div>
        </div>
        <div class="font-display text-lg font-extrabold tabular-nums mt-0.5">${sums[i].total} <span class="text-[10px] font-medium opacity-75">pts</span></div>
      </button>
    `;
  }).join('');

  const cardSlotsHtml = pl.cards.map((val, idx) => {
    const cardNum = 8 - idx; // 8, 7, 6, 5, 4, 3, 2, 1
    return `
      <div class="flex items-center justify-between gap-2 py-2 border-b border-[#EFEAE0] dark:border-white/8 last:border-0">
        <div class="flex items-center gap-2 min-w-0">
          <span class="w-7 h-7 rounded-lg bg-[#0284C7]/12 text-[#0284C7] dark:text-sky-300 font-display font-extrabold text-xs flex items-center justify-center shrink-0 tabular-nums">#${cardNum}</span>
          <div class="min-w-0">
            <div class="text-xs font-bold text-ink dark:text-white">Región ${cardNum}</div>
            <div class="text-[10px] text-inkMuted dark:text-white/50">${idx === 0 ? 'Se revela 1.ª (derecha)' : idx === 7 ? 'Se revela última (izquierda)' : `Paso ${idx + 1} de 8`}</div>
          </div>
        </div>
        <div class="inline-flex items-center gap-1">
          <button type="button" data-fw="card-step" data-slot="${idx}" data-delta="-1" class="btn-tap w-7 h-8 rounded-lg bg-canvas dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 font-bold text-sm">−</button>
          <input type="number" inputmode="numeric" data-fw-input="card" data-slot="${idx}" value="${val || ''}" placeholder="0"
            class="w-12 h-8 text-center input-pro rounded-lg text-xs font-extrabold tabular-nums text-ink dark:text-white outline-none" />
          <button type="button" data-fw="card-step" data-slot="${idx}" data-delta="1" class="btn-tap w-7 h-8 rounded-lg bg-canvas dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 font-bold text-sm">+</button>
          <button type="button" data-fw="card-step" data-slot="${idx}" data-delta="5" class="btn-tap px-1.5 h-8 rounded-lg bg-[#0284C7]/12 text-[#0284C7] dark:text-sky-300 text-[10.5px] font-extrabold">+5</button>
        </div>
      </div>
    `;
  }).join('');

  const bodyHtml = `
    <div class="space-y-3.5">
      <div class="scroll-strip-cards is-tight no-scrollbar">
        ${playerStrip}
      </div>

      <div class="px-3.5 py-2.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10">
        <div class="flex items-center justify-between pb-2 mb-1 border-b border-[#EFEAE0] dark:border-white/10">
          <span class="text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Orden inverso (8 → 1)</span>
          <span id="fw-subtotal-badge" class="text-xs font-extrabold text-[#0284C7] dark:text-sky-300 tabular-nums">Regiones: ${curSum.regions} pts</span>
        </div>
        ${cardSlotsHtml}
      </div>

      <div class="p-3.5 rounded-2xl bg-amber-50/80 dark:bg-amber-500/10 border border-amber-300/50 dark:border-amber-400/25 flex items-center justify-between gap-2">
        <div>
          <div class="text-xs font-extrabold text-ink dark:text-white">Santuarios</div>
          <div class="text-[10.5px] text-inkMuted dark:text-white/55">Suma total de cartas de Santuario</div>
        </div>
        <div class="inline-flex items-center gap-1">
          <button type="button" data-fw="sanct-step" data-delta="-1" class="btn-tap w-7 h-8 rounded-lg bg-white dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 font-bold text-sm">−</button>
          <input type="number" inputmode="numeric" data-fw-input="sanct" value="${pl.sanctuaries || ''}" placeholder="0"
            class="w-12 h-8 text-center bg-white dark:bg-surfaceDark border border-black/[0.1] dark:border-white/15 rounded-lg text-xs font-extrabold tabular-nums text-ink dark:text-white outline-none" />
          <button type="button" data-fw="sanct-step" data-delta="1" class="btn-tap w-7 h-8 rounded-lg bg-white dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 font-bold text-sm">+</button>
          <button type="button" data-fw="sanct-step" data-delta="5" class="btn-tap px-1.5 h-8 rounded-lg bg-amber-500/20 text-amber-800 dark:text-amber-300 text-[10.5px] font-extrabold">+5</button>
        </div>
      </div>
    </div>
  `;

  openModal({
    title: 'Faraway — Recuento Inverso',
    subtitle: 'Ve revelando de derecha (8) a izquierda (1) y suma los Santuarios',
    bodyHtml,
    actions: [
      {
        label: 'Reiniciar',
        keepOpen: true,
        onClick: () => {
          farawayState = null;
          openFarawayScorer();
        },
      },
      {
        label: 'Pasar totales al registro',
        className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
        onClick: () => {
          draft.calcSnapshot = { kind: 'faraway', state: JSON.parse(JSON.stringify(farawayState)) };
          farawayState.players.forEach((p, idx) => {
            if (draft.players[idx]) draft.players[idx].score = String(calcFarawayPlayer(p).total);
          });
          draft.manualWinnerOverride = false;
          syncAutoWinners();
          saveDraftLocal();
          renderLogTab();
          showToast('Totales de Faraway pasados al registro', 'success');
        },
      },
    ],
  });

  const bodyEl = document.getElementById('modal-body');
  bodyEl.onclick = (e) => {
    const el = e.target.closest('[data-fw]');
    if (!el) return;
    const act = el.dataset.fw;
    if (act === 'player') {
      farawayState.activeIdx = Number(el.dataset.idx);
      renderFarawayModal();
    } else if (act === 'card-step') {
      const slot = Number(el.dataset.slot);
      const delta = Number(el.dataset.delta);
      const cur = farawayState.players[farawayState.activeIdx].cards[slot] || 0;
      farawayState.players[farawayState.activeIdx].cards[slot] = Math.max(0, cur + delta);
      renderFarawayModal();
    } else if (act === 'sanct-step') {
      const delta = Number(el.dataset.delta);
      const cur = farawayState.players[farawayState.activeIdx].sanctuaries || 0;
      farawayState.players[farawayState.activeIdx].sanctuaries = Math.max(0, cur + delta);
      renderFarawayModal();
    }
  };

  bodyEl.querySelectorAll('[data-fw-input]').forEach((inp) => {
    inp.addEventListener('input', (e) => {
      const kind = e.target.dataset.fwInput;
      const val = Math.max(0, Number(e.target.value) || 0);
      const p = farawayState.players[farawayState.activeIdx];
      if (kind === 'card') {
        p.cards[Number(e.target.dataset.slot)] = val;
      } else {
        p.sanctuaries = val;
      }
      const updated = calcFarawayPlayer(p);
      const subEl = document.getElementById('fw-subtotal-badge');
      if (subEl) subEl.textContent = `Regiones: ${updated.regions} pts`;
      const activeBtn = bodyEl.querySelector(`[data-fw="player"][data-idx="${farawayState.activeIdx}"] .font-display`);
      if (activeBtn) activeBtn.innerHTML = `${updated.total} <span class="text-[10px] font-medium opacity-75">pts</span>`;
    });
  });
}

// -------------------------------------------------------------------------
// MARCADOR EN VIVO: ODÍN (RONDAS HASTA 15 PTS · GANA EL MENOR PUNTAJE)
// -------------------------------------------------------------------------
function openOdinScorer() {
  if (!odinState) hydrateCalculatorFromDraft('odin');
  const names = draft.players.map((p, i) => p.name.trim() || `Jugador ${i + 1}`);
  if (!odinState || odinState.players.length !== names.length) {
    odinState = {
      players: names.map((name) => ({ name, rounds: [], pending: 0 })),
    };
  } else {
    odinState.players.forEach((p, i) => { p.name = names[i]; });
  }
  renderOdinModal();
}

function renderOdinModal() {
  const totals = odinState.players.map((p) => p.rounds.reduce((a, b) => a + b, 0));
  const maxTot = Math.max(0, ...totals);
  const minTot = totals.length > 0 ? Math.min(...totals) : 0;
  const roundsPlayed = odinState.players[0]?.rounds.length || 0;
  const gameEnded = maxTot >= 15;

  const playerStrip = odinState.players.map((p, i) => {
    const tot = totals[i];
    const pct = Math.min(100, Math.round((tot / 15) * 100));
    const isLeader = roundsPlayed > 0 && tot === minTot;
    const hitLimit = tot >= 15;
    return `
      <div class="shrink-0 min-w-[104px] p-2.5 rounded-2xl border ${
        isLeader
          ? 'bg-gradient-to-br from-[#4F46E5] to-[#312E81] text-white border-transparent shadow-sm'
          : hitLimit
            ? 'bg-coralBrand/10 border-coralBrand/40 text-ink dark:text-white'
            : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-[#E2DACE] dark:border-white/12'
      }">
        <div class="flex items-center justify-between gap-1">
          <span class="flex items-center gap-1.5 min-w-0">
            ${renderPlayerAvatarHtml(p.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
            <span class="text-xs font-bold truncate">${esc(p.name)}</span>
          </span>
          ${isLeader ? `<span class="text-amber-300 text-xs shrink-0">★</span>` : ''}
        </div>
        <div class="mt-1 flex items-baseline justify-between">
          <span class="font-display text-lg font-extrabold tabular-nums">${tot}</span>
          <span class="text-[10px] opacity-75">/ 15</span>
        </div>
        <div class="mt-1.5 h-1.5 rounded-full overflow-hidden ${isLeader ? 'bg-white/25' : 'bg-black/8 dark:bg-white/10'}">
          <div class="h-full rounded-full ${hitLimit ? 'bg-coralBrand' : (isLeader ? 'bg-emerald-300' : 'bg-[#4F46E5]')}" style="width:${pct}%"></div>
        </div>
      </div>
    `;
  }).join('');

  const roundInputRows = odinState.players.map((p, i) => `
    <div class="p-2.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 space-y-2">
      <div class="flex items-center justify-between gap-2">
        <span class="flex items-center gap-1.5 min-w-0">
          ${renderPlayerAvatarHtml(p.name, 'w-5 h-5 text-[9px]')}
          <span class="text-xs font-extrabold text-ink dark:text-white truncate">${esc(p.name)}</span>
        </span>
        <span class="text-xs font-extrabold tabular-nums ${p.pending === 0 ? 'text-emeraldBrand dark:text-emerald-400' : 'text-[#4F46E5] dark:text-indigo-300'}">
          ${p.pending === 0 ? '0 (Ganó ronda)' : `+${p.pending} ${p.pending === 1 ? 'carta' : 'cartas'}`}
        </span>
      </div>
      <div class="grid grid-cols-7 gap-1">
        ${[0, 1, 2, 3, 4, 5].map((n) => `
          <button type="button" data-od="set-pending" data-idx="${i}" data-val="${n}"
            class="btn-tap h-8 rounded-lg text-xs font-extrabold tabular-nums border ${
              p.pending === n
                ? (n === 0 ? 'bg-emeraldBrand text-white border-emeraldBrand' : 'bg-[#4F46E5] text-white border-[#4F46E5]')
                : 'bg-canvas dark:bg-surfaceDark text-ink dark:text-white/80 border-black/[0.07] dark:border-white/10'
            }">${n}</button>
        `).join('')}
        <button type="button" data-od="inc-pending" data-idx="${i}"
          class="btn-tap h-8 rounded-lg text-xs font-extrabold border bg-canvas dark:bg-surfaceDark text-ink dark:text-white border-black/[0.07] dark:border-white/10">+1</button>
      </div>
    </div>
  `).join('');

  const bodyHtml = `
    <div class="space-y-3.5">
      ${gameEnded ? `<div class="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-800 dark:text-amber-200 text-xs font-bold text-center">¡Alguien llegó a 15+ pts! Partida terminada · gana quien tenga MENOS puntos.</div>` : ''}

      <div class="scroll-strip-cards is-tight no-scrollbar">
        ${playerStrip}
      </div>

      <div class="space-y-2">
        <div class="flex items-center justify-between px-0.5">
          <span class="text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Cartas restantes — Ronda ${roundsPlayed + 1}</span>
          ${roundsPlayed > 0 ? `<button type="button" data-od="undo" class="btn-tap text-xs font-bold text-coralBrand">Deshacer R${roundsPlayed}</button>` : ''}
        </div>
        ${roundInputRows}
      </div>

      <button type="button" data-od="commit-round" class="btn-tap w-full py-2.5 rounded-xl bg-[#4F46E5] text-white text-xs font-extrabold shadow-xs">
        Registrar Ronda ${roundsPlayed + 1}
      </button>
    </div>
  `;

  openModal({
    title: 'Odín — Marcador de Rondas',
    subtitle: '1 punto por cada carta en mano · termina al llegar a 15 (gana el menor)',
    bodyHtml,
    actions: [
      {
        label: 'Reiniciar',
        keepOpen: true,
        onClick: () => {
          odinState = null;
          openOdinScorer();
        },
      },
      {
        label: 'Pasar totales al registro',
        className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
        onClick: () => {
          draft.calcSnapshot = { kind: 'odin', state: JSON.parse(JSON.stringify(odinState)) };
          odinState.players.forEach((p, idx) => {
            if (draft.players[idx]) draft.players[idx].score = String(p.rounds.reduce((a, b) => a + b, 0));
          });
          draft.manualWinnerOverride = false;
          syncAutoWinners();
          saveDraftLocal();
          renderLogTab();
          showToast('Totales de Odín pasados al registro (gana el menor)', 'success');
        },
      },
    ],
  });

  document.getElementById('modal-body').onclick = (e) => {
    const el = e.target.closest('[data-od]');
    if (!el) return;
    const act = el.dataset.od;
    if (act === 'set-pending') {
      odinState.players[Number(el.dataset.idx)].pending = Number(el.dataset.val);
      renderOdinModal();
    } else if (act === 'inc-pending') {
      const p = odinState.players[Number(el.dataset.idx)];
      p.pending = Math.min(15, (p.pending || 0) + 1);
      renderOdinModal();
    } else if (act === 'commit-round') {
      odinState.players.forEach((p) => {
        p.rounds.push(Number(p.pending) || 0);
        p.pending = 0;
      });
      renderOdinModal();
    } else if (act === 'undo') {
      odinState.players.forEach((p) => { p.rounds.pop(); });
      renderOdinModal();
    }
  };
}

// -------------------------------------------------------------------------
// MARCADOR EN VIVO: HARMONIES (ÁRBOLES, MONTAÑAS, CAMPOS, EDIFICIOS, AGUA, ANIMALES Y ESPÍRITU)
// -------------------------------------------------------------------------
function openHarmoniesScorer() {
  if (!harmoniesState) hydrateCalculatorFromDraft('harmonies');
  const names = draft.players.map((p, i) => p.name.trim() || `Jugador ${i + 1}`);
  const makeEmptyPlayer = (name) => ({
    name,
    t1: 0, t2: 0, t3: 0,
    m1: 0, m2: 0, m3: 0,
    fields: 0,
    buildings: 0,
    riverLen: 0,
    islands: 0,
    animalCards: [],
    animalAdj: 0,
    spirit: 0,
    cubes: 0,
  });

  if (!harmoniesState || harmoniesState.players.length !== names.length) {
    harmoniesState = {
      side: draft.harmoniesSide || 'A',
      spiritEnabled: Boolean(draft.harmoniesSpirit),
      activeIdx: 0,
      players: names.map(makeEmptyPlayer),
    };
  } else {
    harmoniesState.side = draft.harmoniesSide || harmoniesState.side || 'A';
    harmoniesState.spiritEnabled = Boolean(draft.harmoniesSpirit);
    harmoniesState.players.forEach((p, i) => { p.name = names[i]; });
  }
  renderHarmoniesModal();
}

function calcHarmoniesRiverPts(len) {
  const n = Math.max(0, Number(len) || 0);
  if (n <= 1) return 0;
  const table = [0, 0, 2, 5, 8, 11, 15];
  if (n <= 6) return table[n];
  return 15 + (n - 6) * 4;
}

function calcHarmoniesPlayer(p, side, spiritEnabled) {
  const trees = (p.t1 || 0) * 1 + (p.t2 || 0) * 3 + (p.t3 || 0) * 7;
  const mountains = (p.m1 || 0) * 1 + (p.m2 || 0) * 3 + (p.m3 || 0) * 7;
  const fields = (p.fields || 0) * 5;
  const buildings = (p.buildings || 0) * 5;
  const water = side === 'B' ? (p.islands || 0) * 5 : calcHarmoniesRiverPts(p.riverLen || 0);
  const landscapes = trees + mountains + fields + buildings + water;
  const animalsCardsSum = (p.animalCards || []).reduce((a, b) => a + b, 0);
  const animals = Math.max(0, animalsCardsSum + (Number(p.animalAdj) || 0));
  const spirit = spiritEnabled ? Math.max(0, Number(p.spirit) || 0) : 0;
  const total = landscapes + animals + spirit;
  return {
    trees, mountains, fields, buildings, water, landscapes, animals, spirit, total,
    cubes: Math.max(0, Number(p.cubes) || 0),
  };
}

function renderHarmoniesModal() {
  const side = harmoniesState.side;
  const spiritOn = harmoniesState.spiritEnabled;
  const pl = harmoniesState.players[harmoniesState.activeIdx];
  const allCalcs = harmoniesState.players.map((p) => calcHarmoniesPlayer(p, side, spiritOn));
  const cur = allCalcs[harmoniesState.activeIdx];

  const playerStrip = harmoniesState.players.map((p, i) => {
    const c = allCalcs[i];
    const active = i === harmoniesState.activeIdx;
    return `
      <button type="button" data-hm="player" data-idx="${i}"
        class="btn-tap shrink-0 min-w-[104px] p-2.5 rounded-2xl border text-left transition-all ${
          active
            ? 'bg-[#2E7D4F] text-white border-[#2E7D4F] shadow-sm'
            : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-[#E2DACE] dark:border-white/12'
        }">
        <div class="flex items-center gap-1.5 min-w-0">
          ${renderPlayerAvatarHtml(p.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
          <div class="text-[11px] font-bold truncate">${esc(p.name)}</div>
        </div>
        <div class="font-display text-lg font-extrabold tabular-nums leading-tight mt-0.5">${c.total} <span class="text-[10px] font-medium opacity-75">pts</span></div>
        <div class="text-[9.5px] font-semibold mt-0.5 tabular-nums ${active ? 'text-white/80' : 'text-inkMuted dark:text-white/50'}">P:${c.landscapes} · A:${c.animals}${spiritOn ? ` · E:${c.spirit}` : ''}</div>
      </button>
    `;
  }).join('');

  const stepperRow = (label, sub, key, val, ptsText, dotColor) => `
    <div class="flex items-center justify-between gap-2 py-2 border-b border-[#EFEAE0] dark:border-white/8 last:border-0">
      <div class="flex items-center gap-2 min-w-0">
        <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${dotColor};"></span>
        <div class="min-w-0">
          <div class="text-xs font-bold text-ink dark:text-white leading-tight">${label}</div>
          <div class="text-[10px] text-inkMuted dark:text-white/55">${sub}${ptsText ? ` · <strong class="text-ink dark:text-white/85">${ptsText}</strong>` : ''}</div>
        </div>
      </div>
      <div class="inline-flex items-center gap-1.5 bg-canvas dark:bg-surfaceDark rounded-xl p-0.5 border border-black/[0.08] dark:border-white/12 shrink-0">
        <button type="button" data-hm="step" data-key="${key}" data-delta="-1" class="btn-tap w-8 h-8 rounded-lg font-bold text-base">−</button>
        <span class="w-6 text-center text-xs font-extrabold tabular-nums">${val}</span>
        <button type="button" data-hm="step" data-key="${key}" data-delta="1" class="btn-tap w-8 h-8 rounded-lg font-bold text-base">+</button>
      </div>
    </div>
  `;

  const waterSectionHtml = side === 'A' ? `
    <div class="p-3 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 space-y-2.5">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="w-3 h-3 rounded-full bg-[#2B7A9B]"></span>
          <div>
            <div class="text-xs font-extrabold text-ink dark:text-white">Agua · Río más largo (Cara A)</div>
            <div class="text-[10px] text-inkMuted dark:text-white/55">2→2 · 3→5 · 4→8 · 5→11 · 6→15 · 7+→+4 c/u</div>
          </div>
        </div>
        <span class="px-2 py-0.5 rounded-lg bg-[#2B7A9B]/14 text-[#2B7A9B] dark:text-sky-300 text-xs font-extrabold tabular-nums">${cur.water} pts</span>
      </div>

      <div class="flex items-center justify-between gap-2">
        <div class="grid grid-cols-7 gap-1 flex-1">
          ${[0, 2, 3, 4, 5, 6, 7].map((len) => `
            <button type="button" data-hm="set-river" data-val="${len}"
              class="btn-tap h-8 rounded-lg text-[11px] font-extrabold tabular-nums border ${
                pl.riverLen === len
                  ? 'bg-[#2B7A9B] text-white border-[#2B7A9B]'
                  : 'bg-canvas dark:bg-surfaceDark text-ink dark:text-white/80 border-black/[0.07] dark:border-white/10'
              }">${len}</button>
          `).join('')}
        </div>
        <div class="inline-flex items-center gap-1 shrink-0">
          <button type="button" data-hm="step" data-key="riverLen" data-delta="-1" class="btn-tap w-7 h-8 rounded-lg bg-canvas dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 font-bold text-sm">−</button>
          <span class="w-5 text-center text-xs font-extrabold tabular-nums">${pl.riverLen}</span>
          <button type="button" data-hm="step" data-key="riverLen" data-delta="1" class="btn-tap w-7 h-8 rounded-lg bg-canvas dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 font-bold text-sm">+</button>
        </div>
      </div>
    </div>
  ` : `
    <div class="px-3.5 py-2 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10">
      <div class="flex items-center justify-between pb-1.5 mb-1 border-b border-[#EFEAE0] dark:border-white/8">
        <span class="text-xs font-extrabold text-ink dark:text-white">Agua · Islas (Cara B)</span>
        <span class="px-2 py-0.5 rounded-lg bg-[#D9911E]/15 text-amber-800 dark:text-amber-300 text-xs font-extrabold tabular-nums">${cur.water} pts</span>
      </div>
      ${stepperRow('Islas separadas por agua', '5 pts por cada isla', 'islands', pl.islands, `${cur.water} pts`, '#2B7A9B')}
    </div>
  `;

  const animalChips = [2, 3, 4, 5, 6, 7, 8, 10, 12, 15];

  const bodyHtml = `
    <div class="space-y-3">
      <!-- Configuración Cara A/B + Espíritu -->
      <div class="flex flex-wrap items-center gap-1.5">
        <button type="button" data-hm="side" data-val="A"
          class="btn-tap flex-1 py-1.5 px-2.5 rounded-xl text-xs font-bold border ${side === 'A' ? 'bg-[#2B7A9B] text-white border-[#2B7A9B]' : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white/80 border-[#E2DACE] dark:border-white/12'}">
          Cara A · Río
        </button>
        <button type="button" data-hm="side" data-val="B"
          class="btn-tap flex-1 py-1.5 px-2.5 rounded-xl text-xs font-bold border ${side === 'B' ? 'bg-[#D9911E] text-white border-[#D9911E]' : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white/80 border-[#E2DACE] dark:border-white/12'}">
          Cara B · Islas
        </button>
        <button type="button" data-hm="toggle-spirit"
          class="btn-tap py-1.5 px-3 rounded-xl text-xs font-bold border ${spiritOn ? 'bg-[#6D5A99] text-white border-[#6D5A99]' : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white/80 border-[#E2DACE] dark:border-white/12'}">
          ${spiritOn ? '✓ Espíritu' : '+ Espíritu'}
        </button>
      </div>

      <!-- Selector de jugadores -->
      <div class="scroll-strip-cards is-tight no-scrollbar">
        ${playerStrip}
      </div>

      <!-- Árboles -->
      <div class="px-3.5 py-2 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10">
        <div class="flex items-center justify-between pb-1.5 mb-0.5 border-b border-[#EFEAE0] dark:border-white/8">
          <span class="text-xs font-extrabold text-ink dark:text-white">Árboles</span>
          <span class="px-2 py-0.5 rounded-lg bg-[#2E7D4F]/14 text-[#2E7D4F] dark:text-emerald-300 text-xs font-extrabold tabular-nums">${cur.trees} pts</span>
        </div>
        ${stepperRow('1 ficha (verde)', '1 pt c/u', 't1', pl.t1, `${pl.t1 * 1} pts`, '#2E7D4F')}
        ${stepperRow('2 fichas (marrón + verde)', '3 pts c/u', 't2', pl.t2, `${pl.t2 * 3} pts`, '#2E7D4F')}
        ${stepperRow('3 fichas (2 marrones + verde)', '7 pts c/u', 't3', pl.t3, `${pl.t3 * 7} pts`, '#2E7D4F')}
      </div>

      <!-- Montañas -->
      <div class="px-3.5 py-2 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10">
        <div class="flex items-center justify-between pb-1.5 mb-0.5 border-b border-[#EFEAE0] dark:border-white/8">
          <div>
            <span class="text-xs font-extrabold text-ink dark:text-white">Montañas</span>
            <span class="text-[10px] text-inkMuted dark:text-white/50 ml-1">(solo adyacentes a otra)</span>
          </div>
          <span class="px-2 py-0.5 rounded-lg bg-slate-500/15 text-slate-700 dark:text-slate-200 text-xs font-extrabold tabular-nums">${cur.mountains} pts</span>
        </div>
        ${stepperRow('Altura 1 (1 gris)', '1 pt c/u', 'm1', pl.m1, `${pl.m1 * 1} pts`, '#64748B')}
        ${stepperRow('Altura 2 (2 grises)', '3 pts c/u', 'm2', pl.m2, `${pl.m2 * 3} pts`, '#64748B')}
        ${stepperRow('Altura 3 (3 grises)', '7 pts c/u', 'm3', pl.m3, `${pl.m3 * 7} pts`, '#64748B')}
      </div>

      <!-- Campos y Edificios -->
      <div class="px-3.5 py-2 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10">
        <div class="flex items-center justify-between pb-1.5 mb-0.5 border-b border-[#EFEAE0] dark:border-white/8">
          <span class="text-xs font-extrabold text-ink dark:text-white">Campos y Edificios</span>
          <span class="px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-extrabold tabular-nums">${cur.fields + cur.buildings} pts</span>
        </div>
        ${stepperRow('Campos (2+ amarillas juntas)', '5 pts por grupo', 'fields', pl.fields, `${cur.fields} pts`, '#EAB308')}
        ${stepperRow('Edificios (rodeados de 3+ colores)', '5 pts c/u', 'buildings', pl.buildings, `${cur.buildings} pts`, '#DC2626')}
      </div>

      <!-- Agua -->
      ${waterSectionHtml}

      <!-- Animales -->
      <div class="p-3.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div class="text-xs font-extrabold text-ink dark:text-white">Cartas de Animales</div>
            <div class="text-[10px] text-inkMuted dark:text-white/55">Toca los puntos de cada carta para ir sumándolos</div>
          </div>
          <span class="px-2.5 py-0.5 rounded-lg bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-extrabold tabular-nums">${cur.animals} pts</span>
        </div>

        <div class="grid grid-cols-5 gap-1.5">
          ${animalChips.map((pts) => `
            <button type="button" data-hm="add-animal" data-val="${pts}"
              class="btn-tap h-8 rounded-lg bg-canvas dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 text-xs font-extrabold tabular-nums text-ink dark:text-white hover:border-emeraldBrand">
              +${pts}
            </button>
          `).join('')}
        </div>

        <div class="flex items-center justify-between gap-2 pt-1 text-[11px]">
          <div class="min-w-0 text-inkMuted dark:text-white/60 truncate">
            ${pl.animalCards.length > 0
              ? `Cartas: <strong class="text-ink dark:text-white tabular-nums">${pl.animalCards.join(' + ')}</strong>`
              : 'Sin cartas sumadas aún'}
          </div>
          <div class="inline-flex items-center gap-1 shrink-0">
            <button type="button" data-hm="animal-adj" data-delta="-1" class="btn-tap px-2 h-7 rounded-lg bg-canvas dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 font-bold text-xs">−1</button>
            <button type="button" data-hm="animal-adj" data-delta="1" class="btn-tap px-2 h-7 rounded-lg bg-canvas dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 font-bold text-xs">+1</button>
            ${pl.animalCards.length > 0 ? `<button type="button" data-hm="undo-animal" class="btn-tap px-2 h-7 rounded-lg text-coralBrand font-bold text-xs">Deshacer</button>` : ''}
          </div>
        </div>
      </div>

      ${spiritOn ? `
        <!-- Espíritu de la Naturaleza -->
        <div class="p-3.5 rounded-2xl bg-violet-50/80 dark:bg-violet-500/10 border border-violet-300/50 dark:border-violet-400/25 flex items-center justify-between gap-2">
          <div>
            <div class="text-xs font-extrabold text-ink dark:text-white">Espíritu de la Naturaleza</div>
            <div class="text-[10.5px] text-inkMuted dark:text-white/55">Puntos de tu carta de Espíritu</div>
          </div>
          <div class="inline-flex items-center gap-1">
            <button type="button" data-hm="step" data-key="spirit" data-delta="-1" class="btn-tap w-7 h-8 rounded-lg bg-white dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 font-bold text-sm">−</button>
            <span class="w-8 text-center text-xs font-extrabold tabular-nums">${cur.spirit}</span>
            <button type="button" data-hm="step" data-key="spirit" data-delta="1" class="btn-tap w-7 h-8 rounded-lg bg-white dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 font-bold text-sm">+</button>
            <button type="button" data-hm="step" data-key="spirit" data-delta="5" class="btn-tap px-1.5 h-8 rounded-lg bg-[#6D5A99]/18 text-[#6D5A99] dark:text-violet-300 text-[10.5px] font-extrabold">+5</button>
          </div>
        </div>
      ` : ''}

      <!-- Desempate: Cubos de animal -->
      <div class="px-3.5 py-2 rounded-2xl bg-canvas/80 dark:bg-surfaceDarkAlt/70 border border-black/[0.06] dark:border-white/10 flex items-center justify-between gap-2">
        <div>
          <div class="text-[11px] font-bold text-ink dark:text-white">Cubos de animal (opcional · desempate)</div>
          <div class="text-[10px] text-inkMuted dark:text-white/50">Solo importa si dos jugadores empatan en puntos</div>
        </div>
        <div class="inline-flex items-center gap-1 shrink-0">
          <button type="button" data-hm="step" data-key="cubes" data-delta="-1" class="btn-tap w-7 h-7 rounded-lg bg-white dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 font-bold text-sm">−</button>
          <span class="w-6 text-center text-xs font-extrabold tabular-nums">${cur.cubes}</span>
          <button type="button" data-hm="step" data-key="cubes" data-delta="1" class="btn-tap w-7 h-7 rounded-lg bg-white dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 font-bold text-sm">+</button>
        </div>
      </div>

      <!-- Resumen en vivo del jugador activo -->
      <div class="p-3 rounded-2xl bg-pine text-white flex items-center justify-between gap-2">
        <div class="text-[11px] text-white/80 tabular-nums">
          Paisajes <strong class="text-white">${cur.landscapes}</strong> + Animales <strong class="text-white">${cur.animals}</strong>${spiritOn ? ` + Espíritu <strong class="text-white">${cur.spirit}</strong>` : ''}
        </div>
        <div class="font-display text-lg font-extrabold text-amber-300 tabular-nums shrink-0">${cur.total} pts</div>
      </div>
    </div>
  `;

  openModal({
    title: 'Harmonies — Calculadora',
    subtitle: 'Desglose completo sincronizado con el registro y Google Sheets',
    bodyHtml,
    actions: [
      {
        label: 'Reiniciar',
        keepOpen: true,
        onClick: () => {
          harmoniesState = null;
          openHarmoniesScorer();
        },
      },
      {
        label: 'Pasar totales al registro',
        className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
        onClick: () => {
          draft.calcSnapshot = { kind: 'harmonies', state: JSON.parse(JSON.stringify(harmoniesState)) };
          const finalCalcs = harmoniesState.players.map((p) => calcHarmoniesPlayer(p, harmoniesState.side, harmoniesState.spiritEnabled));
          draft.harmoniesSide = harmoniesState.side;
          draft.harmoniesSpirit = harmoniesState.spiritEnabled;
          draft.harmoniesBreakdown = harmoniesState.players.map((p, idx) => ({
            jugador: p.name,
            arboles: finalCalcs[idx].trees,
            montanas: finalCalcs[idx].mountains,
            campos: finalCalcs[idx].fields,
            edificios: finalCalcs[idx].buildings,
            agua: finalCalcs[idx].water,
            paisajes: finalCalcs[idx].landscapes,
            animales: finalCalcs[idx].animals,
            espiritu: finalCalcs[idx].spirit,
            cubos: finalCalcs[idx].cubes,
            total: finalCalcs[idx].total,
          }));

          finalCalcs.forEach((c, idx) => {
            if (draft.players[idx]) draft.players[idx].score = String(c.total);
          });

          // Comprueba si hubo empate en puntos y desempate por cubos de animal
          const maxScore = Math.max(...finalCalcs.map((c) => c.total));
          const tiedIdxs = finalCalcs.map((c, idx) => (c.total === maxScore ? idx : -1)).filter((i) => i >= 0);
          const maxCubes = tiedIdxs.length > 1 ? Math.max(...tiedIdxs.map((i) => finalCalcs[i].cubes)) : 0;
          const minCubes = tiedIdxs.length > 1 ? Math.min(...tiedIdxs.map((i) => finalCalcs[i].cubes)) : 0;

          if (tiedIdxs.length > 1 && maxCubes > minCubes) {
            draft.manualWinnerOverride = true;
            draft.players.forEach((p, idx) => {
              p.winner = tiedIdxs.includes(idx) && finalCalcs[idx].cubes === maxCubes;
            });
            showToast('Totales pasados (desempate aplicado por cubos)', 'success');
          } else {
            draft.manualWinnerOverride = false;
            syncAutoWinners();
            showToast('Totales y desglose de Harmonies pasados al registro', 'success');
          }

          saveDraftLocal();
          renderLogTab();
        },
      },
    ],
  });

  document.getElementById('modal-body').onclick = (e) => {
    const el = e.target.closest('[data-hm]');
    if (!el) return;
    const act = el.dataset.hm;
    const p = harmoniesState.players[harmoniesState.activeIdx];
    if (act === 'player') {
      harmoniesState.activeIdx = Number(el.dataset.idx);
      renderHarmoniesModal();
    } else if (act === 'side') {
      harmoniesState.side = el.dataset.val === 'B' ? 'B' : 'A';
      renderHarmoniesModal();
    } else if (act === 'toggle-spirit') {
      harmoniesState.spiritEnabled = !harmoniesState.spiritEnabled;
      renderHarmoniesModal();
    } else if (act === 'step') {
      const k = el.dataset.key;
      const d = Number(el.dataset.delta);
      p[k] = Math.max(0, (Number(p[k]) || 0) + d);
      renderHarmoniesModal();
    } else if (act === 'set-river') {
      p.riverLen = Math.max(0, Number(el.dataset.val) || 0);
      renderHarmoniesModal();
    } else if (act === 'add-animal') {
      p.animalCards.push(Number(el.dataset.val) || 0);
      renderHarmoniesModal();
    } else if (act === 'undo-animal') {
      p.animalCards.pop();
      renderHarmoniesModal();
    } else if (act === 'animal-adj') {
      const d = Number(el.dataset.delta);
      const cardsSum = p.animalCards.reduce((a, b) => a + b, 0);
      if (cardsSum + (p.animalAdj || 0) + d >= 0) {
        p.animalAdj = (p.animalAdj || 0) + d;
      }
      renderHarmoniesModal();
    }
  };
}

// -------------------------------------------------------------------------
// MARCADOR EN VIVO: WYRMSPAN (GREMIO, DRAGONES, HUEVOS, RECURSOS, OBJETIVOS Y MONEDAS)
// -------------------------------------------------------------------------
function openWyrmspanScorer() {
  if (!wyrmspanState) hydrateCalculatorFromDraft('wyrmspan');
  const names = draft.players.map((p, i) => p.name.trim() || `Jugador ${i + 1}`);
  const makePlayer = (name) => ({
    name,
    guild: 0,
    dragons: 0,
    endAbilities: 0,
    objectives: 0,
    eggs: 0,
    cached: 0,
    tucked: 0,
    coins: 0,
    remResources: 0,
    remCards: 0,
  });
  if (!wyrmspanState || wyrmspanState.players.length !== names.length) {
    wyrmspanState = {
      activeIdx: 0,
      players: names.map(makePlayer),
    };
  } else {
    wyrmspanState.players.forEach((p, i) => { p.name = names[i]; });
  }
  renderWyrmspanModal();
}

function calcWyrmspanPlayer(p) {
  const guild = Math.max(0, Number(p.guild) || 0);
  const dragons = Math.max(0, Number(p.dragons) || 0);
  const endAbilities = Math.max(0, Number(p.endAbilities) || 0);
  const objectives = Math.max(0, Number(p.objectives) || 0);
  const eggs = Math.max(0, Number(p.eggs) || 0);
  const cached = Math.max(0, Number(p.cached) || 0);
  const tucked = Math.max(0, Number(p.tucked) || 0);
  const coins = Math.max(0, Number(p.coins) || 0);
  const remResources = Math.max(0, Number(p.remResources) || 0);
  const remResPts = Math.floor(remResources / 4);
  const remCards = Math.max(0, Number(p.remCards) || 0);
  const total = guild + dragons + endAbilities + objectives + eggs + cached + tucked + coins + remResPts;
  return { guild, dragons, endAbilities, objectives, eggs, cached, tucked, coins, remResources, remResPts, remCards, total };
}

function renderWyrmspanModal() {
  const pl = wyrmspanState.players[wyrmspanState.activeIdx];
  const allCalcs = wyrmspanState.players.map(calcWyrmspanPlayer);
  const cur = allCalcs[wyrmspanState.activeIdx];

  const playerStrip = wyrmspanState.players.map((p, i) => {
    const active = i === wyrmspanState.activeIdx;
    return `
      <button type="button" data-wy="player" data-idx="${i}"
        class="btn-tap shrink-0 min-w-[104px] p-2.5 rounded-2xl border text-left transition-all ${
          active
            ? 'bg-[#9B2C4E] text-white border-[#9B2C4E] shadow-sm'
            : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-[#E2DACE] dark:border-white/12'
        }">
        <div class="flex items-center gap-1.5 min-w-0">
          ${renderPlayerAvatarHtml(p.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
          <div class="text-[11px] font-bold truncate">${esc(p.name)}</div>
        </div>
        <div class="font-display text-lg font-extrabold tabular-nums mt-0.5">${allCalcs[i].total} <span class="text-[10px] font-medium opacity-75">pts</span></div>
      </button>
    `;
  }).join('');

  const numRow = (label, sub, key, val, quickStep = 5, accent = '#9B2C4E') => `
    <div class="flex items-center justify-between gap-2 py-2 border-b border-[#EFEAE0] dark:border-white/8 last:border-0">
      <div class="min-w-0">
        <div class="text-xs font-bold text-ink dark:text-white leading-tight">${label}</div>
        <div class="text-[10px] text-inkMuted dark:text-white/55">${sub}</div>
      </div>
      <div class="inline-flex items-center gap-1 shrink-0">
        <button type="button" data-wy="step" data-key="${key}" data-delta="-1" class="btn-tap w-7 h-8 rounded-lg bg-canvas dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 font-bold text-sm">−</button>
        <input type="number" inputmode="numeric" data-wy-input="${key}" value="${val || ''}" placeholder="0"
          class="w-12 h-8 text-center input-pro rounded-lg text-xs font-extrabold tabular-nums text-ink dark:text-white outline-none" />
        <button type="button" data-wy="step" data-key="${key}" data-delta="1" class="btn-tap w-7 h-8 rounded-lg bg-canvas dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 font-bold text-sm">+</button>
        ${quickStep ? `<button type="button" data-wy="step" data-key="${key}" data-delta="${quickStep}" class="btn-tap px-1.5 h-8 rounded-lg text-[10.5px] font-extrabold" style="background:${accent}18; color:${accent};">+${quickStep}</button>` : ''}
      </div>
    </div>
  `;

  const bodyHtml = `
    <div class="space-y-3">
      <div class="scroll-strip-cards is-tight no-scrollbar">${playerStrip}</div>

      <div class="px-3.5 py-2 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10">
        ${numRow('Gremio de Dragones', 'Losetas de bonificación del tablero de Gremio', 'guild', pl.guild, 5)}
        ${numRow('Dragones (pts impresos)', 'Suma del valor impreso en cada dragón jugado', 'dragons', pl.dragons, 5)}
        ${numRow('Habilidades de fin de partida', 'Puntos por efectos de final de partida', 'endAbilities', pl.endAbilities, 5)}
        ${numRow('Objetivos públicos', 'Suma de las 4 rondas', 'objectives', pl.objectives, 2)}
      </div>

      <div class="px-3.5 py-2 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10">
        ${numRow('Huevos', '1 pt por cada huevo en tus cuevas', 'eggs', pl.eggs, 5, '#D97706')}
        ${numRow('Recursos almacenados', '1 pt por recurso guardado sobre dragones', 'cached', pl.cached, 5, '#D97706')}
        ${numRow('Cartas solapadas', '1 pt por carta debajo de dragones', 'tucked', pl.tucked, 5, '#D97706')}
      </div>

      <div class="px-3.5 py-2 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10">
        ${numRow('Monedas restantes', '1 pt c/u · 1.er desempate oficial', 'coins', pl.coins, 0, '#B45309')}
        ${numRow('Recursos sobrantes (cant.)', `4 recursos = 1 pt · ahora: +${cur.remResPts} pts · 2.º desempate`, 'remResources', pl.remResources, 4, '#227554')}
        ${numRow('Cartas en mano (opcional)', '0 pts · 3.er desempate oficial', 'remCards', pl.remCards, 0, '#64748B')}
      </div>

      <div class="p-3 rounded-2xl bg-[#6B1A33] text-white flex items-center justify-between gap-2">
        <span class="text-xs font-semibold text-white/85">Total de ${esc(pl.name)}</span>
        <span id="wy-total-badge" class="font-display text-lg font-extrabold text-amber-300 tabular-nums">${cur.total} pts</span>
      </div>
    </div>
  `;

  openModal({
    title: 'Wyrmspan — Hoja de Puntuación',
    subtitle: 'Suma todas las categorías y aplica desempate automático',
    bodyHtml,
    actions: [
      {
        label: 'Reiniciar',
        keepOpen: true,
        onClick: () => { wyrmspanState = null; openWyrmspanScorer(); },
      },
      {
        label: 'Pasar totales al registro',
        className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
        onClick: () => {
          draft.calcSnapshot = { kind: 'wyrmspan', state: JSON.parse(JSON.stringify(wyrmspanState)) };
          const calcs = wyrmspanState.players.map(calcWyrmspanPlayer);
          draft.scoreBreakdown = wyrmspanState.players.map((p, idx) => ({
            kind: 'wyrmspan',
            jugador: p.name,
            total: calcs[idx].total,
            items: [
              { l: 'Gremio', v: calcs[idx].guild },
              { l: 'Dragones', v: calcs[idx].dragons },
              { l: 'Fin partida', v: calcs[idx].endAbilities },
              { l: 'Objetivos', v: calcs[idx].objectives },
              { l: 'Huevos', v: calcs[idx].eggs },
              { l: 'Almacenados', v: calcs[idx].cached },
              { l: 'Solapadas', v: calcs[idx].tucked },
              { l: 'Monedas', v: calcs[idx].coins },
              { l: 'Rec. (÷4)', v: calcs[idx].remResPts },
            ],
            tieNote: `Desempate: ${calcs[idx].coins} mon · ${calcs[idx].remResources} rec · ${calcs[idx].remCards} cartas`,
          }));

          calcs.forEach((c, idx) => {
            if (draft.players[idx]) draft.players[idx].score = String(c.total);
          });

          // Desempate oficial Wyrmspan: monedas > recursos sobrantes > cartas en mano
          const maxScore = Math.max(...calcs.map((c) => c.total));
          const tied = calcs.map((c, idx) => (c.total === maxScore ? idx : -1)).filter((i) => i >= 0);
          if (tied.length > 1) {
            const tieKey = (i) => calcs[i].coins * 10000 + calcs[i].remResources * 100 + calcs[i].remCards;
            const bestTk = Math.max(...tied.map(tieKey));
            const minTk = Math.min(...tied.map(tieKey));
            if (bestTk > minTk) {
              draft.manualWinnerOverride = true;
              draft.players.forEach((p, idx) => { p.winner = tied.includes(idx) && tieKey(idx) === bestTk; });
              showToast('Totales de Wyrmspan pasados (desempate aplicado)', 'success');
            } else {
              draft.manualWinnerOverride = false;
              syncAutoWinners();
              showToast('Totales y desglose de Wyrmspan pasados', 'success');
            }
          } else {
            draft.manualWinnerOverride = false;
            syncAutoWinners();
            showToast('Totales y desglose de Wyrmspan pasados', 'success');
          }

          saveDraftLocal();
          renderLogTab();
        },
      },
    ],
  });

  const bodyEl = document.getElementById('modal-body');
  bodyEl.onclick = (e) => {
    const el = e.target.closest('[data-wy]');
    if (!el) return;
    const act = el.dataset.wy;
    if (act === 'player') {
      wyrmspanState.activeIdx = Number(el.dataset.idx);
      renderWyrmspanModal();
    } else if (act === 'step') {
      const k = el.dataset.key;
      const d = Number(el.dataset.delta);
      const p = wyrmspanState.players[wyrmspanState.activeIdx];
      p[k] = Math.max(0, (Number(p[k]) || 0) + d);
      renderWyrmspanModal();
    }
  };

  bodyEl.querySelectorAll('[data-wy-input]').forEach((inp) => {
    inp.addEventListener('input', (e) => {
      const k = e.target.dataset.wyInput;
      const p = wyrmspanState.players[wyrmspanState.activeIdx];
      p[k] = Math.max(0, Number(e.target.value) || 0);
      const upd = calcWyrmspanPlayer(p);
      const totEl = document.getElementById('wy-total-badge');
      if (totEl) totEl.textContent = `${upd.total} pts`;
      const pillTot = bodyEl.querySelector(`[data-wy="player"][data-idx="${wyrmspanState.activeIdx}"] .font-display`);
      if (pillTot) pillTot.innerHTML = `${upd.total} <span class="text-[10px] font-medium opacity-75">pts</span>`;
    });
  });
}

// -------------------------------------------------------------------------
// MARCADOR EN VIVO: TERRAFORMING MARS (VT, HITOS, RECOMPENSAS, LOSETAS Y CARTAS)
// -------------------------------------------------------------------------
function openTfmScorer() {
  if (!tfmState) hydrateCalculatorFromDraft('tfm');
  const names = draft.players.map((p, i) => p.name.trim() || `Jugador ${i + 1}`);
  const makePlayer = (name) => ({
    name,
    tr: 20,
    milestones: 0, // 0..3 => 5 pts c/u
    awards1st: 0, // 5 pts c/u
    awards2nd: 0, // 2 pts c/u
    greeneries: 0, // 1 pt c/u
    cities: 0, // suma de vegetaciones adyacentes
    cards: 0, // puede ser negativo
    mc: 0, // desempate M€
  });
  if (!tfmState || tfmState.players.length !== names.length) {
    tfmState = {
      activeIdx: 0,
      players: names.map(makePlayer),
    };
  } else {
    tfmState.players.forEach((p, i) => { p.name = names[i]; });
  }
  renderTfmModal();
}

function calcTfmPlayer(p) {
  const tr = Math.max(0, Number(p.tr) || 0);
  const milestonesPts = Math.max(0, Number(p.milestones) || 0) * 5;
  const awardsPts = Math.max(0, Number(p.awards1st) || 0) * 5 + Math.max(0, Number(p.awards2nd) || 0) * 2;
  const greeneries = Math.max(0, Number(p.greeneries) || 0);
  const cities = Math.max(0, Number(p.cities) || 0);
  const cards = Number(p.cards) || 0;
  const mc = Math.max(0, Number(p.mc) || 0);
  const total = tr + milestonesPts + awardsPts + greeneries + cities + cards;
  return { tr, milestonesPts, awardsPts, greeneries, cities, cards, mc, total };
}

function renderTfmModal() {
  const pl = tfmState.players[tfmState.activeIdx];
  const allCalcs = tfmState.players.map(calcTfmPlayer);
  const cur = allCalcs[tfmState.activeIdx];

  const playerStrip = tfmState.players.map((p, i) => {
    const active = i === tfmState.activeIdx;
    const corpTag = draft.players[i]?.tag ? ` · ${draft.players[i].tag}` : '';
    return `
      <button type="button" data-tm="player" data-idx="${i}"
        class="btn-tap shrink-0 min-w-[108px] p-2.5 rounded-2xl border text-left transition-all ${
          active
            ? 'bg-[#C84B31] text-white border-[#C84B31] shadow-sm'
            : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-[#E2DACE] dark:border-white/12'
        }">
        <div class="flex items-center gap-1.5 min-w-0">
          ${renderPlayerAvatarHtml(p.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
          <div class="text-[11px] font-bold truncate">${esc(p.name)}${esc(corpTag)}</div>
        </div>
        <div class="font-display text-lg font-extrabold tabular-nums mt-0.5">${allCalcs[i].total} <span class="text-[10px] font-medium opacity-75">pts</span></div>
      </button>
    `;
  }).join('');

  const numRow = (label, sub, key, val, allowNeg = false, stepBig = 5) => `
    <div class="flex items-center justify-between gap-2 py-2 border-b border-[#EFEAE0] dark:border-white/8 last:border-0">
      <div class="min-w-0">
        <div class="text-xs font-bold text-ink dark:text-white leading-tight">${label}</div>
        <div class="text-[10px] text-inkMuted dark:text-white/55">${sub}</div>
      </div>
      <div class="inline-flex items-center gap-1 shrink-0">
        ${allowNeg ? `<button type="button" data-tm="step" data-key="${key}" data-delta="-5" class="btn-tap px-1.5 h-8 rounded-lg bg-coralBrand/12 text-coralBrand text-[10.5px] font-extrabold">−5</button>` : ''}
        <button type="button" data-tm="step" data-key="${key}" data-delta="-1" class="btn-tap w-7 h-8 rounded-lg bg-canvas dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 font-bold text-sm">−</button>
        <input type="number" inputmode="${allowNeg ? 'text' : 'numeric'}" data-tm-input="${key}" value="${val}" placeholder="0"
          class="w-12 h-8 text-center input-pro rounded-lg text-xs font-extrabold tabular-nums text-ink dark:text-white outline-none" />
        <button type="button" data-tm="step" data-key="${key}" data-delta="1" class="btn-tap w-7 h-8 rounded-lg bg-canvas dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 font-bold text-sm">+</button>
        ${stepBig ? `<button type="button" data-tm="step" data-key="${key}" data-delta="${stepBig}" class="btn-tap px-1.5 h-8 rounded-lg bg-[#C84B31]/14 text-[#C84B31] dark:text-orange-300 text-[10.5px] font-extrabold">+${stepBig}</button>` : ''}
      </div>
    </div>
  `;

  const bodyHtml = `
    <div class="space-y-3">
      <div class="scroll-strip-cards is-tight no-scrollbar">${playerStrip}</div>

      <div class="px-3.5 py-2 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10">
        ${numRow('Valor de Terraformación (VT)', 'Posición final en el marcador de VT', 'tr', pl.tr, false, 5)}

        <div class="flex items-center justify-between gap-2 py-2 border-b border-[#EFEAE0] dark:border-white/8">
          <div>
            <div class="text-xs font-bold text-ink dark:text-white">Hitos conseguidos</div>
            <div class="text-[10px] text-inkMuted dark:text-white/55">5 pts c/u · ahora: +${cur.milestonesPts} pts</div>
          </div>
          <div class="grid grid-cols-4 gap-1">
            ${[0, 1, 2, 3].map((n) => `
              <button type="button" data-tm="set" data-key="milestones" data-val="${n}"
                class="btn-tap w-8 h-8 rounded-lg text-xs font-extrabold border ${pl.milestones === n ? 'bg-[#C84B31] text-white border-[#C84B31]' : 'bg-canvas dark:bg-surfaceDark text-ink dark:text-white/80 border-black/[0.07] dark:border-white/10'}">${n}</button>
            `).join('')}
          </div>
        </div>

        <div class="py-2 border-b border-[#EFEAE0] dark:border-white/8 space-y-1.5">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-ink dark:text-white">Recompensas</span>
            <span class="text-xs font-extrabold text-[#C84B31] dark:text-orange-300 tabular-nums">+${cur.awardsPts} pts</span>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div class="p-2 rounded-xl bg-canvas/80 dark:bg-surfaceDark border border-black/[0.06] dark:border-white/10 flex items-center justify-between">
              <span class="text-[11px] font-bold text-inkMuted dark:text-white/65">1.º (+5)</span>
              <div class="inline-flex items-center gap-1">
                <button type="button" data-tm="step" data-key="awards1st" data-delta="-1" class="btn-tap w-6 h-6 rounded-md bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/12 text-xs font-bold">−</button>
                <span class="w-4 text-center text-xs font-extrabold tabular-nums">${pl.awards1st}</span>
                <button type="button" data-tm="step" data-key="awards1st" data-delta="1" class="btn-tap w-6 h-6 rounded-md bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/12 text-xs font-bold">+</button>
              </div>
            </div>
            <div class="p-2 rounded-xl bg-canvas/80 dark:bg-surfaceDark border border-black/[0.06] dark:border-white/10 flex items-center justify-between">
              <span class="text-[11px] font-bold text-inkMuted dark:text-white/65">2.º (+2)</span>
              <div class="inline-flex items-center gap-1">
                <button type="button" data-tm="step" data-key="awards2nd" data-delta="-1" class="btn-tap w-6 h-6 rounded-md bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/12 text-xs font-bold">−</button>
                <span class="w-4 text-center text-xs font-extrabold tabular-nums">${pl.awards2nd}</span>
                <button type="button" data-tm="step" data-key="awards2nd" data-delta="1" class="btn-tap w-6 h-6 rounded-md bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/12 text-xs font-bold">+</button>
              </div>
            </div>
          </div>
        </div>

        ${numRow('Losetas de Vegetación', '1 pt por cada loseta propia', 'greeneries', pl.greeneries, false, 3)}
        ${numRow('Puntos de Ciudades', '1 pt por cada vegetación adyacente a tus ciudades', 'cities', pl.cities, false, 3)}
        ${numRow('Cartas y Recursos sobre cartas', 'Admite puntos negativos (−)', 'cards', pl.cards, true, 5)}
        ${numRow('M€ sobrantes (desempate)', 'No da puntos · resuelve empates', 'mc', pl.mc, false, 10)}
      </div>

      <div class="p-3 rounded-2xl bg-[#8B2C18] text-white flex items-center justify-between gap-2">
        <span class="text-xs font-semibold text-white/85">Total Marte · ${esc(pl.name)}</span>
        <span id="tm-total-badge" class="font-display text-lg font-extrabold text-amber-300 tabular-nums">${cur.total} pts</span>
      </div>
    </div>
  `;

  openModal({
    title: 'Terraforming Mars — Puntuación',
    subtitle: 'VT, Hitos, Recompensas, Tablero, Cartas y desempate por M€',
    bodyHtml,
    actions: [
      {
        label: 'Reiniciar',
        keepOpen: true,
        onClick: () => { tfmState = null; openTfmScorer(); },
      },
      {
        label: 'Pasar totales al registro',
        className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
        onClick: () => {
          draft.calcSnapshot = { kind: 'tfm', state: JSON.parse(JSON.stringify(tfmState)) };
          const calcs = tfmState.players.map(calcTfmPlayer);
          draft.scoreBreakdown = tfmState.players.map((p, idx) => ({
            kind: 'tfm',
            jugador: p.name,
            total: calcs[idx].total,
            items: [
              { l: 'VT', v: calcs[idx].tr },
              { l: 'Hitos', v: calcs[idx].milestonesPts },
              { l: 'Recompensas', v: calcs[idx].awardsPts },
              { l: 'Vegetación', v: calcs[idx].greeneries },
              { l: 'Ciudades', v: calcs[idx].cities },
              { l: 'Cartas', v: calcs[idx].cards },
            ],
            tieNote: calcs[idx].mc > 0 ? `M€ sobrantes: ${calcs[idx].mc}` : '',
          }));

          calcs.forEach((c, idx) => {
            if (draft.players[idx]) draft.players[idx].score = String(c.total);
          });

          // Desempate oficial por M€
          const maxScore = Math.max(...calcs.map((c) => c.total));
          const tied = calcs.map((c, idx) => (c.total === maxScore ? idx : -1)).filter((i) => i >= 0);
          if (tied.length > 1) {
            const maxMc = Math.max(...tied.map((i) => calcs[i].mc));
            const minMc = Math.min(...tied.map((i) => calcs[i].mc));
            if (maxMc > minMc) {
              draft.manualWinnerOverride = true;
              draft.players.forEach((p, idx) => { p.winner = tied.includes(idx) && calcs[idx].mc === maxMc; });
              showToast('Totales de Marte pasados (desempate por M€)', 'success');
            } else {
              draft.manualWinnerOverride = false;
              syncAutoWinners();
              showToast('Totales y desglose de Marte pasados', 'success');
            }
          } else {
            draft.manualWinnerOverride = false;
            syncAutoWinners();
            showToast('Totales y desglose de Marte pasados', 'success');
          }

          saveDraftLocal();
          renderLogTab();
        },
      },
    ],
  });

  const bodyEl = document.getElementById('modal-body');
  bodyEl.onclick = (e) => {
    const el = e.target.closest('[data-tm]');
    if (!el) return;
    const act = el.dataset.tm;
    const p = tfmState.players[tfmState.activeIdx];
    if (act === 'player') {
      tfmState.activeIdx = Number(el.dataset.idx);
      renderTfmModal();
    } else if (act === 'set') {
      p[el.dataset.key] = Number(el.dataset.val) || 0;
      renderTfmModal();
    } else if (act === 'step') {
      const k = el.dataset.key;
      const d = Number(el.dataset.delta);
      const next = (Number(p[k]) || 0) + d;
      p[k] = k === 'cards' ? next : Math.max(0, next);
      renderTfmModal();
    }
  };

  bodyEl.querySelectorAll('[data-tm-input]').forEach((inp) => {
    inp.addEventListener('input', (e) => {
      const k = e.target.dataset.tmInput;
      const p = tfmState.players[tfmState.activeIdx];
      const num = Number(e.target.value);
      if (!isNaN(num)) p[k] = k === 'cards' ? num : Math.max(0, num);
      const upd = calcTfmPlayer(p);
      const totEl = document.getElementById('tm-total-badge');
      if (totEl) totEl.textContent = `${upd.total} pts`;
      const pillTot = bodyEl.querySelector(`[data-tm="player"][data-idx="${tfmState.activeIdx}"] .font-display`);
      if (pillTot) pillTot.innerHTML = `${upd.total} <span class="text-[10px] font-medium opacity-75">pts</span>`;
    });
  });
}

// -------------------------------------------------------------------------
// MARCADOR EN VIVO: TICKET TO RIDE: EUROPA (RECORRIDOS, ESTACIONES, BILLETES Y EXPRESO)
// -------------------------------------------------------------------------
function openTtrScorer() {
  if (!ttrState) hydrateCalculatorFromDraft('ttr');
  const names = draft.players.map((p, i) => p.name.trim() || `Jugador ${i + 1}`);
  const makePlayer = (name) => ({
    name,
    r1: 0, r2: 0, r3: 0, r4: 0, r6: 0, r8: 0,
    stationsLeft: 3, // 4 pts c/u
    tickets: [], // { val: number, ok: boolean }
    longestRoute: false,
  });
  if (!ttrState || ttrState.players.length !== names.length) {
    ttrState = {
      activeIdx: 0,
      ticketMode: 'ok', // 'ok' (+) | 'fail' (-)
      players: names.map(makePlayer),
    };
  } else {
    ttrState.players.forEach((p, i) => { p.name = names[i]; });
  }
  renderTtrModal();
}

function calcTtrPlayer(p) {
  const routesPts = (p.r1 || 0) * 1 + (p.r2 || 0) * 2 + (p.r3 || 0) * 4 + (p.r4 || 0) * 7 + (p.r6 || 0) * 15 + (p.r8 || 0) * 21;
  const trainsUsed = (p.r1 || 0) * 1 + (p.r2 || 0) * 2 + (p.r3 || 0) * 3 + (p.r4 || 0) * 4 + (p.r6 || 0) * 6 + (p.r8 || 0) * 8;
  const stationsPts = Math.max(0, Math.min(3, Number(p.stationsLeft) ?? 3)) * 4;
  const ticketsPts = (p.tickets || []).reduce((s, t) => s + (t.ok ? t.val : -t.val), 0);
  const ticketsCompleted = (p.tickets || []).filter((t) => t.ok).length;
  const longestPts = p.longestRoute ? 10 : 0;
  const total = routesPts + stationsPts + ticketsPts + longestPts;
  return { routesPts, trainsUsed, stationsPts, ticketsPts, ticketsCompleted, longestPts, total };
}

function renderTtrModal() {
  const pl = ttrState.players[ttrState.activeIdx];
  const allCalcs = ttrState.players.map(calcTtrPlayer);
  const cur = allCalcs[ttrState.activeIdx];

  const playerStrip = ttrState.players.map((p, i) => {
    const active = i === ttrState.activeIdx;
    return `
      <button type="button" data-tr="player" data-idx="${i}"
        class="btn-tap shrink-0 min-w-[104px] p-2.5 rounded-2xl border text-left transition-all ${
          active
            ? 'bg-[#D97706] text-white border-[#D97706] shadow-sm'
            : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-[#E2DACE] dark:border-white/12'
        }">
        <div class="flex items-center gap-1.5 min-w-0">
          ${renderPlayerAvatarHtml(p.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
          <div class="text-[11px] font-bold truncate">${esc(p.name)}</div>
        </div>
        <div class="font-display text-lg font-extrabold tabular-nums mt-0.5">${allCalcs[i].total} <span class="text-[10px] font-medium opacity-75">pts</span></div>
      </button>
    `;
  }).join('');

  const routeDefs = [
    { k: 'r1', len: 1, pts: 1 },
    { k: 'r2', len: 2, pts: 2 },
    { k: 'r3', len: 3, pts: 4 },
    { k: 'r4', len: 4, pts: 7 },
    { k: 'r6', len: 6, pts: 15 },
    { k: 'r8', len: 8, pts: 21 },
  ];
  const ticketPresets = [5, 6, 7, 8, 9, 10, 11, 12, 13, 20, 21];

  const bodyHtml = `
    <div class="space-y-3">
      <div class="scroll-strip-cards is-tight no-scrollbar">${playerStrip}</div>

      <!-- Recorridos -->
      <div class="p-3.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div class="text-xs font-extrabold text-ink dark:text-white">Recorridos completados</div>
            <div class="text-[10px] font-semibold ${cur.trainsUsed > 45 ? 'text-coralBrand' : 'text-inkMuted dark:text-white/55'} tabular-nums">Vagones usados: ${cur.trainsUsed} / 45</div>
          </div>
          <span class="px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-extrabold tabular-nums">${cur.routesPts} pts</span>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          ${routeDefs.map((r) => `
            <div class="p-2 rounded-xl bg-canvas/80 dark:bg-surfaceDark border border-black/[0.06] dark:border-white/10 flex items-center justify-between gap-1">
              <div>
                <div class="text-xs font-extrabold text-ink dark:text-white">${r.len} vag.</div>
                <div class="text-[9.5px] text-inkMuted dark:text-white/55">${r.pts} pts</div>
              </div>
              <div class="inline-flex items-center gap-1">
                <button type="button" data-tr="step" data-key="${r.k}" data-delta="-1" class="btn-tap w-6 h-6 rounded-md bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/12 text-xs font-bold">−</button>
                <span class="w-4 text-center text-xs font-extrabold tabular-nums">${pl[r.k]}</span>
                <button type="button" data-tr="step" data-key="${r.k}" data-delta="1" class="btn-tap w-6 h-6 rounded-md bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/12 text-xs font-bold">+</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Estaciones y Expreso Europeo -->
      <div class="p-3.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div class="text-xs font-bold text-ink dark:text-white">Estaciones sin usar</div>
            <div class="text-[10px] text-inkMuted dark:text-white/55">4 pts c/u · ahora: +${cur.stationsPts} pts</div>
          </div>
          <div class="grid grid-cols-4 gap-1">
            ${[0, 1, 2, 3].map((n) => `
              <button type="button" data-tr="set-stations" data-val="${n}"
                class="btn-tap w-8 h-8 rounded-lg text-xs font-extrabold border ${pl.stationsLeft === n ? 'bg-[#D97706] text-white border-[#D97706]' : 'bg-canvas dark:bg-surfaceDark text-ink dark:text-white/80 border-black/[0.07] dark:border-white/10'}">${n}</button>
            `).join('')}
          </div>
        </div>

        <button type="button" data-tr="toggle-longest"
          class="btn-tap w-full py-2 px-3 rounded-xl text-xs font-extrabold border flex items-center justify-between ${pl.longestRoute ? 'bg-emeraldBrand text-white border-emeraldBrand' : 'bg-canvas dark:bg-surfaceDark text-ink dark:text-white/80 border-black/[0.07] dark:border-white/10'}">
          <span>Expreso Europeo (ruta continua más larga)</span>
          <span>${pl.longestRoute ? '✓ +10 pts' : '+10 pts'}</span>
        </button>
      </div>

      <!-- Billetes de destino -->
      <div class="p-3.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <div class="text-xs font-extrabold text-ink dark:text-white">Billetes de destino</div>
          <span class="px-2 py-0.5 rounded-lg text-xs font-extrabold tabular-nums ${cur.ticketsPts >= 0 ? 'bg-emeraldBrand/14 text-emeraldBrand dark:text-emerald-300' : 'bg-coralBrand/14 text-coralBrand'}">${cur.ticketsPts >= 0 ? '+' : ''}${cur.ticketsPts} pts</span>
        </div>

        <div class="grid grid-cols-2 gap-1.5">
          <button type="button" data-tr="ticket-mode" data-val="ok"
            class="btn-tap py-1.5 rounded-xl text-xs font-extrabold border ${ttrState.ticketMode === 'ok' ? 'bg-emeraldBrand text-white border-emeraldBrand' : 'bg-canvas dark:bg-surfaceDark text-inkMuted border-black/[0.07] dark:border-white/10'}">
            ✓ Completado (+)
          </button>
          <button type="button" data-tr="ticket-mode" data-val="fail"
            class="btn-tap py-1.5 rounded-xl text-xs font-extrabold border ${ttrState.ticketMode === 'fail' ? 'bg-coralBrand text-white border-coralBrand' : 'bg-canvas dark:bg-surfaceDark text-inkMuted border-black/[0.07] dark:border-white/10'}">
            ✕ No completado (−)
          </button>
        </div>

        <div class="flex flex-wrap gap-1.5">
          ${ticketPresets.map((v) => `
            <button type="button" data-tr="add-ticket" data-val="${v}"
              class="btn-tap px-2.5 h-8 rounded-lg text-xs font-extrabold tabular-nums border ${ttrState.ticketMode === 'ok' ? 'bg-emeraldBrand/10 text-emeraldBrand dark:text-emerald-300 border-emeraldBrand/25' : 'bg-coralBrand/10 text-coralBrand border-coralBrand/25'}">
              ${ttrState.ticketMode === 'ok' ? '+' : '−'}${v}
            </button>
          `).join('')}
        </div>

        <div class="flex items-center justify-between gap-2 pt-1 text-[11px]">
          <div class="min-w-0 truncate text-inkMuted dark:text-white/60">
            ${pl.tickets.length > 0
              ? `Billetes: <strong class="text-ink dark:text-white tabular-nums">${pl.tickets.map((t) => `${t.ok ? '+' : '−'}${t.val}`).join(' · ')}</strong>`
              : 'Toca el valor de cada billete para sumarlo o restarlo'}
          </div>
          ${pl.tickets.length > 0 ? `<button type="button" data-tr="undo-ticket" class="btn-tap text-coralBrand font-bold shrink-0">Deshacer</button>` : ''}
        </div>
      </div>

      <div class="p-3 rounded-2xl bg-[#9A4A06] text-white flex items-center justify-between gap-2">
        <span class="text-xs font-semibold text-white/85">Total Europa · ${esc(pl.name)}</span>
        <span class="font-display text-lg font-extrabold text-amber-200 tabular-nums">${cur.total} pts</span>
      </div>
    </div>
  `;

  openModal({
    title: 'Ticket to Ride: Europa',
    subtitle: 'Recorridos, estaciones, billetes y Expreso Europeo',
    bodyHtml,
    actions: [
      {
        label: 'Reiniciar',
        keepOpen: true,
        onClick: () => { ttrState = null; openTtrScorer(); },
      },
      {
        label: 'Pasar totales al registro',
        className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
        onClick: () => {
          draft.calcSnapshot = { kind: 'ttr', state: JSON.parse(JSON.stringify(ttrState)) };
          const calcs = ttrState.players.map(calcTtrPlayer);
          draft.scoreBreakdown = ttrState.players.map((p, idx) => ({
            kind: 'ttr',
            jugador: p.name,
            total: calcs[idx].total,
            items: [
              { l: 'Recorridos', v: calcs[idx].routesPts },
              { l: 'Estaciones', v: calcs[idx].stationsPts },
              { l: 'Billetes', v: calcs[idx].ticketsPts },
              { l: 'Expreso', v: calcs[idx].longestPts },
            ],
            tieNote: `Billetes compl.: ${calcs[idx].ticketsCompleted} · Estaciones: ${p.stationsLeft}`,
          }));

          calcs.forEach((c, idx) => {
            if (draft.players[idx]) draft.players[idx].score = String(c.total);
          });

          // Desempate oficial: más billetes completados > más estaciones sin usar
          const maxScore = Math.max(...calcs.map((c) => c.total));
          const tied = calcs.map((c, idx) => (c.total === maxScore ? idx : -1)).filter((i) => i >= 0);
          if (tied.length > 1) {
            const tk = (i) => calcs[i].ticketsCompleted * 100 + (ttrState.players[i].stationsLeft || 0);
            const bestTk = Math.max(...tied.map(tk));
            const minTk = Math.min(...tied.map(tk));
            if (bestTk > minTk) {
              draft.manualWinnerOverride = true;
              draft.players.forEach((p, idx) => { p.winner = tied.includes(idx) && tk(idx) === bestTk; });
              showToast('Totales de Europa pasados (desempate aplicado)', 'success');
            } else {
              draft.manualWinnerOverride = false;
              syncAutoWinners();
              showToast('Totales y desglose de Europa pasados', 'success');
            }
          } else {
            draft.manualWinnerOverride = false;
            syncAutoWinners();
            showToast('Totales y desglose de Europa pasados', 'success');
          }

          saveDraftLocal();
          renderLogTab();
        },
      },
    ],
  });

  document.getElementById('modal-body').onclick = (e) => {
    const el = e.target.closest('[data-tr]');
    if (!el) return;
    const act = el.dataset.tr;
    const p = ttrState.players[ttrState.activeIdx];
    if (act === 'player') {
      ttrState.activeIdx = Number(el.dataset.idx);
      renderTtrModal();
    } else if (act === 'step') {
      const k = el.dataset.key;
      const d = Number(el.dataset.delta);
      p[k] = Math.max(0, (Number(p[k]) || 0) + d);
      renderTtrModal();
    } else if (act === 'set-stations') {
      p.stationsLeft = Math.max(0, Math.min(3, Number(el.dataset.val) || 0));
      renderTtrModal();
    } else if (act === 'toggle-longest') {
      p.longestRoute = !p.longestRoute;
      renderTtrModal();
    } else if (act === 'ticket-mode') {
      ttrState.ticketMode = el.dataset.val === 'fail' ? 'fail' : 'ok';
      renderTtrModal();
    } else if (act === 'add-ticket') {
      p.tickets.push({ val: Number(el.dataset.val) || 0, ok: ttrState.ticketMode === 'ok' });
      renderTtrModal();
    } else if (act === 'undo-ticket') {
      p.tickets.pop();
      renderTtrModal();
    }
  };
}

