// Ludoteca v9.3 — Módulo Lazy: 12 Calculadoras «Instrumento de Mesa» (Carcasa Oscura Unificada + Castle Combo 3×3)

// =========================================================================
// UTILIDADES VISUALES, TEMA POR JUEGO Y CARCASA OSCURA UNIFICADA (v9.0)
// =========================================================================
const CALC_THEME_META = {
  wyrmspan:  { color: '#831843', color2: '#BE185D', icon: 'dragon'  },
  tfm:       { color: '#B4451F', color2: '#EA580C', icon: 'planet'  },
  skullking: { color: '#334155', color2: '#D97706', icon: 'skull'   },
  harmonies: { color: '#1F6E43', color2: '#10B981', icon: 'hex'     },
  ttr:       { color: '#C27803', color2: '#F59E0B', icon: 'train'   },
  flip7:     { color: '#7C3AED', color2: '#A855F7', icon: 'flip7'   },
  sushigo:   { color: '#E11D48', color2: '#FB7185', icon: 'sushi'   },
  faraway:   { color: '#2563EB', color2: '#5EA2F5', icon: 'compass' },
  odin:      { color: '#4338CA', color2: '#6366F1', icon: 'helmet'  },
  propolis:  { color: '#D97706', color2: '#92400E', icon: 'bee'     },
  ssp:       { color: '#035388', color2: '#083354', icon: 'origami' },
  flamecraft:  { color: '#E05A2B', color2: '#8C2318', icon: 'flame'   },
  castlecombo: { color: '#1D4ED8', color2: '#B45309', icon: 'castle'  },
};

function tapHaptic(ms = 6) {
  try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {}
}

function applyCalcModalTheme(kind) {
  const card = document.getElementById('modal-card');
  if (!card) return;
  const meta = CALC_THEME_META[kind] || { color: '#227554', color2: '#10B981', icon: 'dice' };
  card.classList.add('is-calc-mode');
  card.dataset.calcKind = kind || '';
  card.style.setProperty('--calc-accent', meta.color);
  card.style.setProperty('--calc-accent-2', meta.color2);

  // Inyecta emblema con el icono del juego junto al título del modal (oculto automáticamente fuera de calculadoras)
  const titleEl = document.getElementById('modal-title');
  const titleWrap = titleEl?.parentElement;
  const headerBar = titleWrap?.parentElement;
  if (headerBar && titleWrap && typeof gameIconSvg === 'function') {
    let badge = document.getElementById('modal-calc-badge');
    if (!badge) {
      badge = document.createElement('span');
      badge.id = 'modal-calc-badge';
      badge.className = 'calc-hdr-badge';
      badge.setAttribute('aria-hidden', 'true');
      headerBar.insertBefore(badge, titleWrap);
    }
    if (badge.dataset.iconKey !== meta.icon || badge.dataset.colorKey !== meta.color) {
      badge.dataset.iconKey = meta.icon;
      badge.dataset.colorKey = meta.color;
      badge.style.background = `${meta.color}18`;
      badge.style.color = meta.color;
      badge.style.boxShadow = `inset 0 0 0 1px ${meta.color}2E`;
      badge.innerHTML = gameIconSvg(meta.icon, 'w-4 h-4');
    }
  }
}

function renderModalActionsBar(actions = []) {
  const actionsEl = document.getElementById('modal-actions');
  if (!actionsEl) return;
  actionsEl.innerHTML = '';
  if (!Array.isArray(actions) || actions.length === 0) {
    actionsEl.classList.add('hidden');
    return;
  }
  actionsEl.classList.remove('hidden');
  actions.forEach((act) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = act.label;
    if (act.disabled) btn.disabled = true;
    if (act.style) btn.setAttribute('style', act.style);
    btn.className = act.className || 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/15 text-ink dark:text-white';
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      if (!act.keepOpen) closeModal();
      if (typeof act.onClick === 'function') act.onClick();
    });
    actionsEl.appendChild(btn);
  });
}

function attachCalcSwipe(onStepDelta) {
  const paneEl = document.querySelector('#modal-body .calc-scroll-pane');
  if (!paneEl) return;
  paneEl._wizSwipeCb = typeof onStepDelta === 'function' ? onStepDelta : null;
  if (paneEl.dataset.wizSwipeBound === '1') return;
  paneEl.dataset.wizSwipeBound = '1';

  let sx = 0, sy = 0, dx = 0, axis = '', active = false;
  paneEl.addEventListener('touchstart', (e) => {
    if (!paneEl._wizSwipeCb || !e.touches || e.touches.length !== 1) return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    if (e.target.closest && e.target.closest('.wiz-tabs-bar, .wiz-seg-bar, .scroll-strip-cards, .no-swipe')) return;
    sx = e.touches[0].clientX;
    sy = e.touches[0].clientY;
    dx = 0; axis = ''; active = true;
  }, { passive: true });

  paneEl.addEventListener('touchmove', (e) => {
    if (!active || !e.touches || e.touches.length !== 1) return;
    const mx = e.touches[0].clientX - sx;
    const my = e.touches[0].clientY - sy;
    if (!axis) {
      if (Math.abs(mx) < 14 && Math.abs(my) < 14) return;
      if (Math.abs(mx) > Math.abs(my) * 1.45) axis = 'x';
      else { axis = 'y'; active = false; return; }
    }
    if (axis === 'x') {
      if (e.cancelable) e.preventDefault();
      dx = mx;
    }
  }, { passive: false });

  const end = () => {
    if (!active) return;
    active = false;
    if (axis === 'x' && Math.abs(dx) >= 54 && typeof paneEl._wizSwipeCb === 'function') {
      paneEl._wizSwipeCb(dx < 0 ? 1 : -1);
    }
  };
  paneEl.addEventListener('touchend', end, { passive: true });
  paneEl.addEventListener('touchcancel', end, { passive: true });
}

function openCalcModal({ kind, title, subtitle, bodyHtml, actions, resetScroll = false, syncActions = false, onSwipeStep = null }) {
  const tmp = document.createElement('div');
  tmp.innerHTML = bodyHtml;
  const root = tmp.firstElementChild || tmp;
  const dockNode = root.querySelector('.calc-sticky-dock');
  let dockHtml = '';

  if (dockNode) {
    const extras = Array.from(dockNode.querySelectorAll('.calc-dock-extra'));
    extras.forEach((ex) => {
      ex.classList.remove('calc-dock-extra');
      dockNode.parentNode.insertBefore(ex, dockNode);
    });
    dockHtml = dockNode.innerHTML;
    dockNode.remove();
  }
  const paneHtml = tmp.innerHTML;

  const backdrop = document.getElementById('modal-backdrop');
  const mb = document.getElementById('modal-body');
  const existingShell = (backdrop && !backdrop.classList.contains('hidden') && mb)
    ? mb.querySelector(`.calc-shell[data-calc-kind="${kind}"]`)
    : null;

  if (existingShell) {
    applyCalcModalTheme(kind);
    const dockEl = existingShell.querySelector('.calc-dock-fixed');
    const paneEl = existingShell.querySelector('.calc-scroll-pane');
    const prevScrollTop = resetScroll ? 0 : (paneEl ? paneEl.scrollTop : 0);
    const prevStrip = dockEl ? dockEl.querySelector('.scroll-strip-cards, .wiz-live-scroll') : null;
    const prevLeft = prevStrip ? prevStrip.scrollLeft : 0;

    if (subtitle !== undefined) {
      const subEl = document.getElementById('modal-subtitle');
      if (subEl) {
        subEl.textContent = subtitle || '';
        subEl.classList.toggle('hidden', !subtitle);
      }
    }
    if (dockEl && dockEl.innerHTML !== dockHtml) dockEl.innerHTML = dockHtml;
    if (paneEl) {
      paneEl.innerHTML = paneHtml;
      if (!resetScroll) {
        paneEl.querySelectorAll('.anim-in:not(.sk-bonus-tray):not(.sk-rgrid)').forEach((node) => {
          node.classList.remove('anim-in');
        });
      }
      paneEl.scrollTop = prevScrollTop;
    }
    const newStrip = dockEl ? dockEl.querySelector('.scroll-strip-cards, .wiz-live-scroll') : null;
    if (newStrip && prevLeft > 0) newStrip.scrollLeft = prevLeft;
    if (syncActions && Array.isArray(actions)) {
      renderModalActionsBar(actions);
    }
    attachCalcSwipe(onSwipeStep);
    return;
  }

  const shellHtml = `
    <div class="calc-shell" data-calc-kind="${esc(kind)}">
      ${dockHtml ? `<div class="calc-dock-fixed">${dockHtml}</div>` : ''}
      <div class="calc-scroll-pane">${paneHtml}</div>
    </div>
  `;

  openModal({
    title,
    subtitle,
    bodyHtml: shellHtml,
    actions: [],
  });
  applyCalcModalTheme(kind);
  renderModalActionsBar(actions);
  attachCalcSwipe(onSwipeStep);
}

function renderWizLiveBoardHtml(players, totals, resetAttr) {
  const maxVal = totals.length > 0 ? Math.max(...totals) : 0;
  const minVal = totals.length > 0 ? Math.min(...totals) : 0;
  const hasSpread = totals.length > 1 ? maxVal > minVal : maxVal > 0;
  const leaderCount = totals.filter((t) => t === maxVal).length;
  const showLeader = hasSpread && leaderCount === 1;
  return `
    <div class="wiz-live-row">
      <div class="wiz-live-scroll no-scrollbar flex-1">
        ${players.map((p, i) => {
          const tot = totals[i] || 0;
          const isLead = showLeader && tot === maxVal;
          return `
            <span class="wiz-live-chip ${isLead ? 'is-leader' : ''}" data-wiz-live-chip="${i}">
              <span class="w-2 h-2 rounded-full shrink-0" style="background:${getPlayerColor(p.name)};"></span>
              <span class="wiz-live-name">${esc(p.name)}</span>
              <strong class="font-mono-num wiz-live-val" data-wiz-live-val="${i}">${tot}</strong>
            </span>
          `;
        }).join('')}
      </div>
      <button type="button" ${resetAttr} class="btn-tap wiz-dark-ico shrink-0" title="Reiniciar marcador" aria-label="Reiniciar marcador">
        <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
      </button>
    </div>
  `;
}

function syncWizLiveBoardDom(totals) {
  const dockEl = document.querySelector('#modal-body .calc-dock-fixed');
  if (!dockEl) return;
  const maxVal = totals.length > 0 ? Math.max(...totals) : 0;
  const minVal = totals.length > 0 ? Math.min(...totals) : 0;
  const hasSpread = totals.length > 1 ? maxVal > minVal : maxVal > 0;
  const leaderCount = totals.filter((t) => t === maxVal).length;
  const showLeader = hasSpread && leaderCount === 1;
  totals.forEach((tot, i) => {
    const valEl = dockEl.querySelector(`[data-wiz-live-val="${i}"]`);
    if (valEl) valEl.textContent = String(tot);
    const chipEl = dockEl.querySelector(`[data-wiz-live-chip="${i}"]`);
    if (chipEl) chipEl.classList.toggle('is-leader', showLeader && tot === maxVal);
  });
}

// Micro-barra segmentada por categoría para la clasificación final (Marte / Wyrmspan)
function renderWizBreakdownBarHtml(segments, maxTotalRef) {
  const safeMax = Math.max(1, Number(maxTotalRef) || 1);
  const posSegs = (segments || []).filter((s) => (Number(s.val) || 0) > 0);
  if (posSegs.length === 0) return '';
  return `
    <div class="wiz-seg-breakdown-track mt-1.5" aria-hidden="true">
      ${posSegs.map((s) => {
        const pct = Math.max(2, Math.round((Number(s.val) / safeMax) * 1000) / 10);
        return `<span class="wiz-seg-breakdown-part" style="width:${pct}%; background:${s.color};" title="${esc(s.label)}: ${s.val}"></span>`;
      }).join('')}
    </div>
  `;
}

// =========================================================================
// ICONOGRAFÍA VISUAL DE COMPONENTES DE MESA (SVG A MEDIDA)
// =========================================================================

// 1) HARMONIES — Pilas de fichas 3D sin cortes, Campos lado a lado, Edificio con base multicolor y Río Interactivo
const HM_DISC_PALETTE = {
  green:  { top: '#34A853', side: '#1D6B34', rim: '#86EFAC' },
  brown:  { top: '#9A6338', side: '#5E381A', rim: '#D6A47C' },
  grey:   { top: '#94A3B8', side: '#475569', rim: '#E2E8F0' },
  yellow: { top: '#FACC15', side: '#B47804', rim: '#FEF08A' },
  red:    { top: '#EF4444', side: '#991B1B', rim: '#FCA5A5' },
  blue:   { top: '#38BDF8', side: '#0369A1', rim: '#BAE6FD' },
};

function hmTokenStackSvg(layers = ['green']) {
  const count = layers.length;
  const cx = 24;
  const rx = 13.5;
  const ry = 4.8;
  const h = 5.8;
  const stepY = 7.6;
  const baseY = count === 1 ? 24 : (count === 2 ? 28 : 32);

  const discs = layers.map((colKey, idx) => {
    const c = HM_DISC_PALETTE[colKey] || HM_DISC_PALETTE.green;
    const cy = baseY - idx * stepY;
    return `
      <g>
        <path d="M${cx - rx},${cy} v${h} a${rx},${ry} 0 0,0 ${rx * 2},0 v-${h} Z" fill="${c.side}"/>
        <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c.top}" stroke="${c.rim}" stroke-width="0.9"/>
        <ellipse cx="${cx - 3.6}" cy="${cy - 1.1}" rx="4.4" ry="1.15" fill="#FFFFFF" opacity="0.28"/>
      </g>
    `;
  }).join('');

  return `<svg class="w-11 h-11 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
    <ellipse cx="${cx}" cy="${baseY + h + 2.2}" rx="${rx + 1.5}" ry="4.5" fill="rgba(15,23,42,0.13)"/>
    ${discs}
  </svg>`;
}

// Campos: 2 fichas amarillas colocadas LADO A LADO sobre el tablero (nunca apiladas)
function hmFieldSvg() {
  const c = HM_DISC_PALETTE.yellow;
  const disc = (cx, cy) => `
    <g>
      <ellipse cx="${cx}" cy="${cy + 6.4}" rx="9.2" ry="3.4" fill="rgba(15,23,42,0.12)"/>
      <path d="M${cx - 8.6},${cy} v5.2 a8.6,3.3 0 0,0 17.2,0 v-5.2 Z" fill="${c.side}"/>
      <ellipse cx="${cx}" cy="${cy}" rx="8.6" ry="3.3" fill="${c.top}" stroke="${c.rim}" stroke-width="0.85"/>
      <ellipse cx="${cx - 2.3}" cy="${cy - 0.8}" rx="2.8" ry="0.8" fill="#FFFFFF" opacity="0.34"/>
    </g>
  `;
  return `<svg class="w-11 h-11 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
    ${disc(14, 24)}
    ${disc(34, 24)}
  </svg>`;
}

// Edificios: 1 ficha base multicolor (verde, amarillo, marrón, rojo, gris) + 1 ficha roja encima
function hmBuildingSvg() {
  const top = HM_DISC_PALETTE.red;
  const uid = 'hmb_' + Math.floor(Math.random() * 1e6);
  const cx = 24;
  const rx = 13.5;
  const ry = 4.8;
  const h = 5.8;
  const baseY = 29;
  const topY = 21.2;

  // 5 franjas verticales recortadas al cilindro y elipse inferior para mostrar los 5 colores
  const bands = [
    { x: 9,    w: 6.0, top: '#34A853', side: '#1D6B34' }, // verde
    { x: 15.0, w: 5.8, top: '#FACC15', side: '#B47804' }, // amarillo
    { x: 20.8, w: 6.2, top: '#9A6338', side: '#5E381A' }, // marrón
    { x: 27.0, w: 5.8, top: '#EF4444', side: '#991B1B' }, // rojo
    { x: 32.8, w: 6.2, top: '#94A3B8', side: '#475569' }, // gris
  ];

  return `<svg class="w-11 h-11 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
    <defs>
      <clipPath id="${uid}_side">
        <path d="M${cx - rx},${baseY} v${h} a${rx},${ry} 0 0,0 ${rx * 2},0 v-${h} Z"/>
      </clipPath>
      <clipPath id="${uid}_top">
        <ellipse cx="${cx}" cy="${baseY}" rx="${rx}" ry="${ry}"/>
      </clipPath>
    </defs>
    <ellipse cx="${cx}" cy="${baseY + h + 2.2}" rx="${rx + 1.5}" ry="4.5" fill="rgba(15,23,42,0.14)"/>
    <!-- Base multicolor (lado + cara superior) -->
    <g clip-path="url(#${uid}_side)">
      ${bands.map((b) => `<rect x="${b.x}" y="${baseY - 1}" width="${b.w}" height="${h + ry + 3}" fill="${b.side}"/>`).join('')}
    </g>
    <g clip-path="url(#${uid}_top)">
      ${bands.map((b) => `<rect x="${b.x}" y="${baseY - ry - 1}" width="${b.w}" height="${ry * 2 + 2}" fill="${b.top}"/>`).join('')}
    </g>
    <ellipse cx="${cx}" cy="${baseY}" rx="${rx}" ry="${ry}" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="0.7"/>
    <!-- Ficha roja superior -->
    <path d="M${cx - rx},${topY} v${h} a${rx},${ry} 0 0,0 ${rx * 2},0 v-${h} Z" fill="${top.side}"/>
    <ellipse cx="${cx}" cy="${topY}" rx="${rx}" ry="${ry}" fill="${top.top}" stroke="${top.rim}" stroke-width="0.9"/>
    <ellipse cx="${cx - 3.6}" cy="${topY - 1.1}" rx="4.4" ry="1.15" fill="#FFFFFF" opacity="0.28"/>
    <!-- 3 puntos superiores recordando 3+ colores alrededor -->
    <circle cx="14.5" cy="9.5" r="2.6" fill="#34A853"/>
    <circle cx="24" cy="7.5" r="2.6" fill="#38BDF8"/>
    <circle cx="33.5" cy="9.5" r="2.6" fill="#FACC15"/>
  </svg>`;
}

// Río interactivo vivo: dibuja exactamente N fichas azules serpenteando lado a lado (nunca apiladas)
function hmInteractiveRiverSvg(len) {
  const n = Math.max(0, Number(len) || 0);
  const c = HM_DISC_PALETTE.blue;
  if (n === 0) {
    return `
      <div class="hm-river-stage is-empty">
        <svg class="w-full h-11" viewBox="0 0 280 44" aria-hidden="true">
          <path d="M22,26 Q78,10 140,24 T258,20" fill="none" stroke="#38BDF8" stroke-width="2" stroke-dasharray="5 5" opacity="0.45" stroke-linecap="round"/>
          <circle cx="140" cy="24" r="4" fill="#38BDF8" opacity="0.35"/>
        </svg>
        <span class="text-[10.5px] font-bold text-inkMuted dark:text-white/50">Selecciona la longitud de tu río más largo</span>
      </div>
    `;
  }

  const drawCount = Math.min(n, 9);
  const extra = n > 9 ? n - 9 : 0;
  const rx = drawCount >= 8 ? 11.2 : (drawCount >= 6 ? 12.6 : 14);
  const ry = rx * 0.40;
  const h = 4.6;
  const spacing = rx * 2.15;
  const totalW = (drawCount - 1) * spacing + rx * 2 + (extra > 0 ? 32 : 0);
  const vbW = Math.max(220, totalW + 24);
  const startX = (vbW - totalW) / 2 + rx;

  const pts = Array.from({ length: drawCount }, (_, i) => {
    const x = startX + i * spacing;
    const wave = drawCount <= 2 ? 0 : Math.sin(i * 1.18) * 6.2;
    const y = 23 + wave;
    return { x, y };
  });

  const pathD = pts.length > 1
    ? `M${pts[0].x.toFixed(1)},${(pts[0].y + 2).toFixed(1)} ` + pts.slice(1).map((p) => `L${p.x.toFixed(1)},${(p.y + 2).toFixed(1)}`).join(' ')
    : '';

  const discsHtml = pts.map((p) => `
    <g>
      <ellipse cx="${p.x.toFixed(1)}" cy="${(p.y + h + 2).toFixed(1)}" rx="${(rx * 1.02).toFixed(1)}" ry="${(ry * 1.02).toFixed(1)}" fill="rgba(2,132,199,0.18)"/>
      <path d="M${(p.x - rx).toFixed(1)},${p.y.toFixed(1)} v${h} a${rx.toFixed(1)},${ry.toFixed(1)} 0 0,0 ${(rx * 2).toFixed(1)},0 v-${h} Z" fill="${c.side}"/>
      <ellipse cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${c.top}" stroke="${c.rim}" stroke-width="0.9"/>
      <ellipse cx="${(p.x - rx * 0.28).toFixed(1)}" cy="${(p.y - ry * 0.25).toFixed(1)}" rx="${(rx * 0.34).toFixed(1)}" ry="${(ry * 0.24).toFixed(1)}" fill="#FFFFFF" opacity="0.34"/>
    </g>
  `).join('');

  const extraTag = extra > 0
    ? `<text x="${(pts[pts.length - 1].x + rx + 8).toFixed(1)}" y="27" font-size="11.5" font-weight="800" fill="#0284C7" font-family="Manrope, sans-serif">+${extra}</text>`
    : '';

  return `
    <div class="hm-river-stage">
      <svg class="w-full h-12" viewBox="0 0 ${vbW.toFixed(0)} 48" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        ${pathD ? `<path d="${pathD}" fill="none" stroke="#38BDF8" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="0.22"/>` : ''}
        ${discsHtml}
        ${extraTag}
      </svg>
    </div>
  `;
}

function hmIslandSvg() {
  return `<svg class="w-11 h-11 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
    <ellipse cx="24" cy="27" rx="18" ry="9.5" fill="#0284C7" opacity="0.18"/>
    <ellipse cx="24" cy="25.5" rx="15.5" ry="7.8" fill="#38BDF8" stroke="#0284C7" stroke-width="1.2"/>
    <ellipse cx="24" cy="24.2" rx="9" ry="4.6" fill="#EAB308"/>
    <ellipse cx="24" cy="22.4" rx="5.8" ry="3.1" fill="#2E7D4F"/>
  </svg>`;
}

function hmCubeSvg() {
  return `<svg class="w-10 h-10 shrink-0" viewBox="0 0 40 40" aria-hidden="true">
    <ellipse cx="20" cy="33" rx="11" ry="3.5" fill="rgba(15,23,42,0.13)"/>
    <polygon points="20,7 31,13 20,19 9,13" fill="#FDBA74"/>
    <polygon points="9,13 20,19 20,31 9,25" fill="#EA580C"/>
    <polygon points="31,13 20,19 20,31 31,25" fill="#C2410C"/>
  </svg>`;
}

function hmSpiritSvg() {
  return `<svg class="w-10 h-10 shrink-0" viewBox="0 0 40 40" aria-hidden="true">
    <circle cx="20" cy="20" r="14" fill="#6D5A99" opacity="0.16"/>
    <polygon points="20,7 23.6,16.4 33,20 23.6,23.6 20,33 16.4,23.6 7,20 16.4,16.4" fill="#7C3AED" stroke="#DDD6FE" stroke-width="1.1" stroke-linejoin="round"/>
    <circle cx="20" cy="20" r="3" fill="#FEF3C7"/>
  </svg>`;
}

// 2) WYRMSPAN — Iconos temáticos de fantasía
function wyrmIconSvg(kind) {
  const map = {
    guild: `<path d="M12 3 4.5 6.2v5.4c0 4.6 3.1 7.8 7.5 9.2 4.4-1.4 7.5-4.6 7.5-9.2V6.2L12 3Z" fill="#9B2C4E" fill-opacity="0.18" stroke="#9B2C4E" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 7.5v9M8.5 11.5h7" stroke="#9B2C4E" stroke-width="1.8" stroke-linecap="round"/>`,
    dragons: `<path d="M5 18c1.4-5.2 4.8-9.5 11.4-11.5-.7 2.8-1.2 4.6 2.1 5.4-2.5 1.7-4.3 3.5-4.4 7-3-.6-5.8-.5-9.1-.9Z" fill="#9B2C4E" fill-opacity="0.20" stroke="#9B2C4E" stroke-width="1.8" stroke-linejoin="round"/><circle cx="14.2" cy="9.8" r="1" fill="#9B2C4E"/>`,
    endAbilities: `<path d="M7 4h10M7 20h10M8.5 4v3.2c0 1.8 3.5 3.6 3.5 4.8s-3.5 3-3.5 4.8V20M15.5 4v3.2c0 1.8-3.5 3.6-3.5 4.8s3.5 3 3.5 4.8V20" fill="none" stroke="#7C3AED" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
    objectives: `<circle cx="12" cy="9" r="5" fill="#D97706" fill-opacity="0.18" stroke="#D97706" stroke-width="1.8"/><path d="M9.5 13.5 8 21l4-2.2L16 21l-1.5-7.5" fill="none" stroke="#D97706" stroke-width="1.8" stroke-linejoin="round"/>`,
    eggs: `<path d="M12 3.5c-3.8 0-6.5 5.4-6.5 9.8 0 3.8 2.8 6.7 6.5 6.7s6.5-2.9 6.5-6.7c0-4.4-2.7-9.8-6.5-9.8Z" fill="#F59E0B" fill-opacity="0.22" stroke="#D97706" stroke-width="1.8"/><circle cx="10.2" cy="11.5" r="1.1" fill="#D97706"/><circle cx="14.2" cy="14.5" r="0.9" fill="#D97706"/>`,
    cached: `<polygon points="12,3.5 19.5,9.5 16.5,19.5 7.5,19.5 4.5,9.5" fill="#0D9488" fill-opacity="0.20" stroke="#0D9488" stroke-width="1.8" stroke-linejoin="round"/>`,
    tucked: `<rect x="4.5" y="5" width="11" height="14" rx="2" fill="#2563EB" fill-opacity="0.16" stroke="#2563EB" stroke-width="1.8"/><path d="M15.5 7.5h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9.5" fill="none" stroke="#2563EB" stroke-width="1.7" stroke-linecap="round"/>`,
    coins: `<circle cx="12" cy="12" r="8" fill="#FACC15" fill-opacity="0.28" stroke="#B45309" stroke-width="1.8"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="#B45309" stroke-width="1.3" stroke-dasharray="2 1.5"/>`,
    remResources: `<circle cx="9" cy="9" r="3.5" fill="#227554" fill-opacity="0.22" stroke="#227554" stroke-width="1.7"/><circle cx="15.5" cy="10.5" r="3.2" fill="#D97706" fill-opacity="0.22" stroke="#D97706" stroke-width="1.7"/><circle cx="11.5" cy="15.8" r="3.2" fill="#9B2C4E" fill-opacity="0.22" stroke="#9B2C4E" stroke-width="1.7"/>`,
    remCards: `<rect x="6" y="4" width="12" height="16" rx="2.2" fill="#64748B" fill-opacity="0.14" stroke="#64748B" stroke-width="1.8"/><path d="M9.5 9.5h5M9.5 13.5h3.5" stroke="#64748B" stroke-width="1.6" stroke-linecap="round"/>`,
  };
  return `<span class="calc-icon-badge shrink-0"><svg class="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">${map[kind] || map.coins}</svg></span>`;
}

// 3) TERRAFORMING MARS — Losetas hexagonales y recursos
function tfmIconSvg(kind, sizeCls = 'w-4 h-4') {
  const map = {
    tr: `<circle cx="12" cy="12" r="8" fill="#C84B31" fill-opacity="0.18" stroke="#C84B31" stroke-width="1.8"/><path d="M7.5 14.5 11 11l2.5 2.5L17 9" fill="none" stroke="#C84B31" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
    milestones: `<polygon points="12,3 14.8,8.8 21,9.7 16.5,14 17.6,20.2 12,17.2 6.4,20.2 7.5,14 3,9.7 9.2,8.8" fill="#F59E0B" fill-opacity="0.24" stroke="#B45309" stroke-width="1.7" stroke-linejoin="round"/>`,
    awards: `<circle cx="12" cy="9" r="5" fill="#D97706" fill-opacity="0.22" stroke="#B45309" stroke-width="1.8"/><path d="M9 14v6l3-2 3 2v-6" fill="none" stroke="#B45309" stroke-width="1.8" stroke-linejoin="round"/>`,
    greeneries: `<polygon points="12,2.4 20.4,7.2 20.4,16.8 12,21.6 3.6,16.8 3.6,7.2" fill="#22C55E" fill-opacity="0.24" stroke="#15803D" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 7.8v8.4M9 12.2 12 9.2l3 3" fill="none" stroke="#15803D" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
    cities: `<polygon points="12,2.4 20.4,7.2 20.4,16.8 12,21.6 3.6,16.8 3.6,7.2" fill="#94A3B8" fill-opacity="0.26" stroke="#475569" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.5 15.8v-4.2h3v4.2M12.5 15.8v-6.4h3v6.4" fill="none" stroke="#334155" stroke-width="1.65" stroke-linejoin="round"/>`,
    cards: `<rect x="5" y="3.5" width="14" height="17" rx="2.5" fill="#2563EB" fill-opacity="0.14" stroke="#2563EB" stroke-width="1.8"/><circle cx="12" cy="12" r="3.4" fill="#F59E0B" fill-opacity="0.30" stroke="#B45309" stroke-width="1.4"/>`,
    mc: `<rect x="4" y="4" width="16" height="16" rx="3.5" fill="#FACC15" fill-opacity="0.32" stroke="#B45309" stroke-width="1.8"/><text x="12" y="15.2" text-anchor="middle" font-size="9.5" font-weight="800" fill="#92400E" font-family="Inter,sans-serif">M€</text>`,
  };
  return `<svg class="${sizeCls}" viewBox="0 0 24 24" aria-hidden="true">${map[kind] || map.tr}</svg>`;
}

// 4) TICKET TO RIDE — Tren real a escala con los N vagones exactos (1, 2, 3, 4, 6 u 8) sobre vía
function ttrTrainTrackSvg(len) {
  const carW = 16;
  const gap = 3;
  const step = carW + gap;
  const totalW = len * carW + (len - 1) * gap;
  const vbW = totalW + 8;

  const sleepers = Array.from({ length: Math.max(4, len * 2) }, (_, i) => {
    const sx = 4 + (i / Math.max(1, len * 2 - 1)) * totalW;
    return `<line x1="${sx.toFixed(1)}" y1="16" x2="${sx.toFixed(1)}" y2="18.6" stroke="rgba(120,53,15,0.28)" stroke-width="1.2" stroke-linecap="round"/>`;
  }).join('');

  const couplers = Array.from({ length: Math.max(0, len - 1) }, (_, i) => {
    const x1 = 4 + (i + 1) * carW + i * gap;
    return `<line x1="${x1}" y1="11.5" x2="${x1 + gap}" y2="11.5" stroke="#78350F" stroke-width="1.6"/>`;
  }).join('');

  const cars = Array.from({ length: len }, (_, i) => {
    const x = 4 + i * step;
    const isLoco = i === 0 && len >= 2;
    return `
      <g>
        <rect x="${x}" y="4.5" width="${carW}" height="9.2" rx="2.2" fill="${isLoco ? '#B45309' : '#D97706'}" stroke="#78350F" stroke-width="0.85"/>
        <rect x="${x + 1.5}" y="5.4" width="${carW - 3}" height="1.4" rx="0.7" fill="#FEF3C7" opacity="0.48"/>
        <rect x="${x + 2.6}" y="7.8" width="3.8" height="2.8" rx="0.6" fill="#FFFBEB" opacity="0.82"/>
        <rect x="${x + 9.4}" y="7.8" width="3.8" height="2.8" rx="0.6" fill="#FFFBEB" opacity="0.82"/>
        <circle cx="${x + 3.8}" cy="14.4" r="1.4" fill="#451A03"/>
        <circle cx="${x + carW - 3.8}" cy="14.4" r="1.4" fill="#451A03"/>
      </g>
    `;
  }).join('');

  return `<svg class="h-5 w-auto max-w-full shrink-0" viewBox="0 0 ${vbW} 20" aria-hidden="true">
    <line x1="2" y1="16.4" x2="${vbW - 2}" y2="16.4" stroke="rgba(120,53,15,0.34)" stroke-width="1.2" stroke-linecap="round"/>
    ${sleepers}
    ${couplers}
    ${cars}
  </svg>`;
}

// 5) SUSHI GO! — Mini iconos de sushi
function sushiIconSvg(kind) {
  const map = {
    tempura: `<path d="M5 16c2.5-6.5 7.5-9.5 14-8.5-1.5 5-5.5 8.5-14 8.5Z" fill="#F59E0B" fill-opacity="0.35" stroke="#B45309" stroke-width="1.7" stroke-linejoin="round"/>`,
    sashimi: `<rect x="4" y="8" width="16" height="8" rx="4" fill="#FB7185" fill-opacity="0.35" stroke="#E11D48" stroke-width="1.7"/><path d="M8.5 8.5 10.5 15.5M13.5 8.5 15.5 15.5" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round"/>`,
    gyoza: `<path d="M4.5 15.5a7.5 7.5 0 0 1 15 0H4.5Z" fill="#FDE68A" stroke="#B45309" stroke-width="1.7" stroke-linejoin="round"/><path d="M8 12.5c1.2-.8 2.4-.8 4 0s2.8.8 4 0" fill="none" stroke="#B45309" stroke-width="1.3"/>`,
    maki: `<circle cx="12" cy="12" r="7.2" fill="#1E293B"/><circle cx="12" cy="12" r="5" fill="#FFFFFF"/><circle cx="12" cy="12" r="2.2" fill="#F43F5E"/>`,
    puddings: `<path d="M5.5 18.5 7.5 9.5h9l2 9h-13Z" fill="#FDE68A" stroke="#B45309" stroke-width="1.6" stroke-linejoin="round"/><path d="M7.5 9.5c1.5-2.2 7.5-2.2 9 0v2.2c-1.5.9-3-.7-4.5 0s-3 .9-4.5 0V9.5Z" fill="#92400E"/>`,
  };
  return `<span class="calc-icon-badge shrink-0"><svg class="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">${map[kind] || map.maki}</svg></span>`;
}


function hydrateCalculatorFromDraft(kind) {
  if (!kind) return false;
  const snap = draft.calcSnapshot;
  const clone = (obj) => JSON.parse(JSON.stringify(obj));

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
    if (kind === 'propolis') { propolisState = st; return true; }
    if (kind === 'ssp') { sspState = st; return true; }
    if (kind === 'flamecraft') { flamecraftState = st; return true; }
    if (kind === 'castlecombo') { castleComboState = st; return true; }
  }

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

  if (kind === 'flamecraft' && bd[0]?.kind === 'flamecraft') {
    flamecraftState = {
      activeIdx: 0,
      tabIdx: 0,
      tiebreakOpen: false,
      players: bd.map((b, i) => {
        const tieM = String(b.tieNote || '').match(/(\d+)\s*drag.*?(\d+)\s*bien/i);
        const moonVal = findItem(b, 'Dragones Luna');
        return {
          name: draft.players[i]?.name?.trim() || b.jugador || `Jugador ${i + 1}`,
          rep: findItem(b, 'Reputación'),
          coins: findItem(b, 'Monedas'),
          moonCards: moonVal > 0 ? [moonVal] : [],
          handDragons: tieM ? Number(tieM[1]) : 0,
          remGoods: tieM ? Number(tieM[2]) : 0,
        };
      }),
    };
    return true;
  }

  if (kind === 'castlecombo' && bd[0]?.kind === 'castlecombo') {
    castleComboState = {
      activeIdx: 0,
      tabIdx: 0,
      activeSlot: 0,
      slotOverwrite: true,
      tiebreakOpen: false,
      players: bd.map((b, i) => {
        const gM = String(b.tieNote || '').match(/oro\s*:\s*(\d+)/i) || String(b.tieNote || '').match(/(\d+)\s*oro/i);
        const cardsAll = findItem(b, 'Cartas (3×3)') || (findItem(b, 'Fila sup.') + findItem(b, 'Fila media') + findItem(b, 'Fila inf.'));
        return {
          name: draft.players[i]?.name?.trim() || b.jugador || `Jugador ${i + 1}`,
          grid: [cardsAll > 0 ? cardsAll : null, null, null, null, null, null, null, null, null],
          faceDown: [false, false, false, false, false, false, false, false, false],
          keys: findItem(b, 'Llaves'),
          gold: gM ? Number(gM[1]) : 0,
        };
      }),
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
      selectedNums: [],
      hasX2: false,
      selectedMods: [],
    };
  } else {
    flip7State.players.forEach((p, i) => { p.name = names[i]; });
  }
  renderFlip7Modal(0);
}

function calcFlip7Hand() {
  const numSum = flip7State.selectedNums.reduce((a, b) => a + b, 0);
  const afterX2 = flip7State.hasX2 ? numSum * 2 : numSum;
  const modSum = flip7State.selectedMods.reduce((a, b) => a + b, 0);
  const flip7Bonus = flip7State.selectedNums.length >= 7 ? 15 : 0;
  return { numSum, afterX2, modSum, flip7Bonus, total: afterX2 + modSum + flip7Bonus };
}

function renderFlip7Modal(restoreY = null) {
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
        class="btn-tap calc-p-card shrink-0 min-w-[104px] p-2.5 rounded-2xl border text-left transition-all ${
          active
            ? 'bg-[#7C3AED] text-white border-[#7C3AED] shadow-sm'
            : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-black/[0.08] dark:border-white/12'
        }">
        <div class="calc-p-head flex items-center gap-1.5 min-w-0">
          ${renderPlayerAvatarHtml(p.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
          <div class="text-xs font-bold truncate">${esc(p.name)}</div>
        </div>
        <div class="calc-p-score mt-1 flex items-baseline justify-between gap-1.5">
          <span class="font-display text-lg font-extrabold tabular-nums">${tot}</span>
          <span class="calc-p-meta text-[10px] opacity-75">R${p.rounds.length}</span>
        </div>
        <div class="calc-p-bar mt-1.5 h-1.5 rounded-full overflow-hidden ${active ? 'bg-white/25' : 'bg-black/8 dark:bg-white/10'}">
          <div class="h-full rounded-full ${tot >= 200 ? 'bg-amber-300' : (active ? 'bg-white' : 'bg-[#7C3AED]')}" style="width:${pct}%"></div>
        </div>
      </button>
    `;
  }).join('');

  const numBtns = Array.from({ length: 13 }, (_, n) => {
    const sel = flip7State.selectedNums.includes(n);
    return `
      <button type="button" data-f7="toggle-num" data-val="${n}"
        class="btn-tap calc-card-btn ${sel ? 'is-selected' : ''}">
        <span class="calc-card-corner">${n}</span>
        <span class="font-display text-sm font-extrabold tabular-nums">${n}</span>
      </button>
    `;
  }).join('');

  const modValues = [2, 4, 6, 8, 10];
  const modBtns = modValues.map((m) => {
    const sel = flip7State.selectedMods.includes(m);
    return `
      <button type="button" data-f7="toggle-mod" data-val="${m}"
        class="btn-tap h-9 rounded-xl font-extrabold text-xs tabular-nums border ${
          sel
            ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
            : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-black/[0.08] dark:border-white/12'
        }">+${m}</button>
    `;
  }).join('');

  const sevenSlots = Array.from({ length: 7 }, (_, idx) => {
    const filled = idx < flip7State.selectedNums.length;
    return `<span class="calc-f7-slot ${filled ? 'is-filled' : ''}"></span>`;
  }).join('');

  const bodyHtml = `
    <div class="space-y-3.5">
      <div class="calc-sticky-dock">
        <div class="wiz-live-row">
          <div class="scroll-strip-cards is-tight no-scrollbar flex-1">${playerStrip}</div>
          <button type="button" data-f7="reset-all" class="btn-tap wiz-dark-ico shrink-0" title="Reiniciar Flip 7" aria-label="Reiniciar">${''}<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg></button>
        </div>
      </div>

      ${maxTotal >= 200 ? `<div class="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-800 dark:text-amber-200 text-xs font-bold text-center">¡Alguien llegó a 200+ pts! Termina la ronda y pasa los totales al registro.</div>` : ''}

      <div class="p-3.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div class="text-xs font-extrabold text-ink dark:text-white">Mano de ${esc(pl.name)}</div>
            <div class="flex items-center gap-1.5 mt-1">
              <div class="flex items-center gap-1">${sevenSlots}</div>
              <span class="text-[10.5px] font-bold text-inkMuted dark:text-white/55 tabular-nums">${flip7State.selectedNums.length}/7${hand.flip7Bonus ? ' · ¡FLIP 7!' : ''}</span>
            </div>
          </div>
          <div class="px-3 py-1 rounded-xl bg-[#7C3AED]/12 text-[#7C3AED] dark:text-violet-300 font-display font-extrabold text-lg tabular-nums">
            +${hand.total}
          </div>
        </div>

        <div class="grid grid-cols-5 sm:grid-cols-7 gap-1.5">${numBtns}</div>

        <div class="grid grid-cols-6 gap-1.5 pt-1">
          <button type="button" data-f7="toggle-x2"
            class="btn-tap h-9 rounded-xl font-extrabold text-xs border ${
              flip7State.hasX2
                ? 'bg-emeraldBrand text-white border-emeraldBrand shadow-xs'
                : 'bg-white dark:bg-surfaceDark text-emeraldBrand dark:text-emerald-300 border-emeraldBrand/35'
            }">×2</button>
          ${modBtns}
        </div>

        <div class="text-[11px] text-inkMuted dark:text-white/55 text-center tabular-nums">
          Números: ${hand.numSum}${flip7State.hasX2 ? ` ×2 = ${hand.afterX2}` : ''}${hand.modSum ? ` + Mod: ${hand.modSum}` : ''}${hand.flip7Bonus ? ` + Flip 7: 15` : ''}
        </div>

        <div class="grid grid-cols-2 gap-2 pt-1">
          <button type="button" data-f7="commit-bust" class="btn-tap py-2.5 rounded-xl bg-coralBrand/12 text-coralBrand font-bold text-xs border border-coralBrand/25">
            Repetida / Bust (0)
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

  openCalcModal({
    kind: 'flip7',
    resetScroll: restoreY === 0,
    title: 'Flip 7 — Marcador en vivo',
    subtitle: 'Aplica ×2 solo a números, luego modificadores y +15',
    bodyHtml,
    actions: [
      { label: 'Cerrar' },
      {
        label: 'Pasar totales al registro',
        className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
        onClick: () => {
          draft.calcSnapshot = { kind: 'flip7', state: JSON.parse(JSON.stringify(flip7State)) };
          draft.scoreBreakdown = flip7State.players.map((p) => {
            const tot = p.rounds.reduce((a, b) => a + (Number(b) || 0), 0);
            const busts = p.rounds.filter((v) => Number(v) === 0).length;
            return {
              kind: 'flip7',
              jugador: p.name,
              total: tot,
              items: p.rounds.length > 0
                ? p.rounds.map((v, rI) => ({ l: `R${rI + 1}`, v: Number(v) || 0 }))
                : [{ l: 'Rondas', v: tot }],
              tieNote: busts > 0 ? `${busts} ${busts === 1 ? 'bust' : 'busts'}` : 'Sin busts',
            };
          });
          flip7State.players.forEach((p, idx) => {
            if (draft.players[idx]) draft.players[idx].score = String(p.rounds.reduce((a, b) => a + b, 0));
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
    tapHaptic(6);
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
    } else if (act === 'reset-all') {
      flip7State = null;
      openFlip7Scorer();
    }
  };
}

function openSushiGoScorer() {
  if (!sushiState) hydrateCalculatorFromDraft('sushigo');
  const names = draft.players.map((p, i) => p.name.trim() || `Jugador ${i + 1}`);
  const emptyRound = () => ({ tempura: 0, sashimi: 0, gyoza: 0, maki: 0, n1: 0, n2: 0, n3: 0, w1: 0, w2: 0, w3: 0 });
  if (!sushiState || sushiState.players.length !== names.length) {
    sushiState = {
      roundIdx: 0,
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
  renderSushiModal(0);
}

function calcSushiTotals() {
  const gyozaTable = [0, 1, 3, 6, 10, 15];
  const nPlayers = sushiState.players.length;
  const perPlayer = sushiState.players.map(() => ({ rounds: [0, 0, 0], puddingPts: 0, total: 0 }));

  for (let r = 0; r < 3; r++) {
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

function renderSushiModal(restoreY = null) {
  const calc = calcSushiTotals();
  const pl = sushiState.players[sushiState.activeIdx];
  const rd = pl.rounds[sushiState.roundIdx];

  const rowStepper = (label, sub, key, val, isPudding = false) => `
    <div class="flex items-center justify-between gap-2 py-2.5 border-b border-black/[0.06] dark:border-white/8 last:border-0">
      <div class="flex items-center gap-2.5 min-w-0">
        ${sushiIconSvg(key)}
        <div class="min-w-0">
          <div class="text-xs font-bold text-ink dark:text-white leading-tight">${label}</div>
          <div class="text-[10px] text-inkMuted dark:text-white/55">${sub}</div>
        </div>
      </div>
      <div class="calc-stepper shrink-0">
        <button type="button" data-sg="${isPudding ? 'pud' : 'step'}" data-key="${key}" data-delta="-1" class="btn-tap calc-step-btn">−</button>
        <span class="calc-step-val">${val}</span>
        <button type="button" data-sg="${isPudding ? 'pud' : 'step'}" data-key="${key}" data-delta="1" class="btn-tap calc-step-btn">+</button>
      </div>
    </div>
  `;

  const bodyHtml = `
    <div class="space-y-3.5">
      <div class="calc-sticky-dock space-y-2">
        <div class="calc-dock-extra grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-black/5 dark:bg-white/8">
          ${[0, 1, 2].map((r) => `
            <button type="button" data-sg="round" data-val="${r}"
              class="btn-tap py-1.5 rounded-xl text-xs font-extrabold ${
                sushiState.roundIdx === r
                  ? 'bg-[#E11D48] text-white shadow-xs'
                  : 'text-inkMuted dark:text-white/70'
              }">Ronda ${r + 1}</button>
          `).join('')}
        </div>

        <div class="wiz-live-row">
          <div class="scroll-strip-cards is-tight no-scrollbar flex-1">
          ${sushiState.players.map((p, i) => `
            <button type="button" data-sg="player" data-idx="${i}"
              class="btn-tap calc-p-card shrink-0 min-w-[96px] p-2 rounded-xl border text-left ${
                i === sushiState.activeIdx
                  ? 'bg-pine dark:bg-[#E11D48] text-white border-transparent'
                  : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-black/[0.08] dark:border-white/12'
              }">
              <div class="calc-p-head flex items-center gap-1.5 min-w-0">
                ${renderPlayerAvatarHtml(p.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
                <div class="text-[11px] font-bold truncate">${esc(p.name)}</div>
              </div>
              <div class="calc-p-score font-display text-base font-extrabold tabular-nums mt-0.5">${calc[i].total} <span class="calc-p-unit text-[10px] font-medium opacity-75">pts</span></div>
            </button>
          `).join('')}
          </div>
          <button type="button" data-sg="reset-all" class="btn-tap wiz-dark-ico shrink-0" title="Reiniciar Sushi Go!" aria-label="Reiniciar"><svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg></button>
        </div>
      </div>

      <div class="px-3.5 py-2 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10">
        ${rowStepper('Tempura (cartas)', 'Cada pareja = 5 pts', 'tempura', rd.tempura)}
        ${rowStepper('Sashimi (cartas)', 'Cada trío = 10 pts', 'sashimi', rd.sashimi)}
        ${rowStepper('Gyozas', '1 / 3 / 6 / 10 / 15 pts', 'gyoza', rd.gyoza)}
        ${rowStepper('Iconos de Maki', '1.º +6 pts · 2.º +3 pts (auto)', 'maki', rd.maki)}
        <div class="pt-2.5 pb-1.5 text-[11px] font-bold text-inkMuted dark:text-white/55">Nigiris (normal y sobre Wasabi ×3)</div>
        <div class="grid grid-cols-3 gap-1.5 pb-2.5 border-b border-black/[0.06] dark:border-white/8">
          ${[
            { k: 'n1', l: 'Tortilla', pts: '1', v: rd.n1, dot: '#FACC15', w: false },
            { k: 'n2', l: 'Salmón', pts: '2', v: rd.n2, dot: '#FB7185', w: false },
            { k: 'n3', l: 'Calamar', pts: '3', v: rd.n3, dot: '#CBD5E1', w: false },
            { k: 'w1', l: 'Tortilla+W', pts: '3', v: rd.w1, dot: '#FACC15', w: true },
            { k: 'w2', l: 'Salmón+W', pts: '6', v: rd.w2, dot: '#FB7185', w: true },
            { k: 'w3', l: 'Calamar+W', pts: '9', v: rd.w3, dot: '#CBD5E1', w: true },
          ].map((x) => `
            <div class="p-2 rounded-xl ${x.w ? 'bg-emeraldBrand/8 border-emeraldBrand/25' : 'bg-canvas/80 dark:bg-surfaceDark border-black/[0.08] dark:border-white/10'} border text-center">
              <div class="flex items-center justify-center gap-1">
                <span class="w-2 h-2 rounded-full shrink-0" style="background:${x.dot};"></span>
                <span class="text-[10px] font-bold text-ink dark:text-white truncate">${x.l}</span>
              </div>
              <div class="text-[9.5px] font-extrabold ${x.w ? 'text-emeraldBrand dark:text-emerald-300' : 'text-inkMuted dark:text-white/50'} mt-0.5">+${x.pts} pts</div>
              <div class="mt-1.5 flex items-center justify-center gap-1.5">
                <button type="button" data-sg="step" data-key="${x.k}" data-delta="-1" class="btn-tap w-6 h-6 rounded-md bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/12 text-xs font-bold">−</button>
                <span class="text-xs font-extrabold tabular-nums w-4">${x.v}</span>
                <button type="button" data-sg="step" data-key="${x.k}" data-delta="1" class="btn-tap w-6 h-6 rounded-md bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/12 text-xs font-bold">+</button>
              </div>
            </div>
          `).join('')}
        </div>
        ${rowStepper('Pudines totales', `Bonus actual: ${calc[sushiState.activeIdx].puddingPts >= 0 ? '+' : ''}${calc[sushiState.activeIdx].puddingPts} pts`, 'puddings', pl.puddings, true)}
      </div>
    </div>
  `;

  openCalcModal({
    kind: 'sushigo',
    resetScroll: restoreY === 0,
    title: 'Sushi Go! — 3 Rondas',
    subtitle: 'Makis y pudines se calculan automáticamente entre jugadores',
    bodyHtml,
    actions: [
      { label: 'Cerrar' },
      {
        label: 'Pasar totales al registro',
        className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
        onClick: () => {
          draft.calcSnapshot = { kind: 'sushigo', state: JSON.parse(JSON.stringify(sushiState)) };
          const totals = calcSushiTotals();
          draft.scoreBreakdown = sushiState.players.map((p, idx) => ({
            kind: 'sushigo',
            jugador: p.name,
            total: totals[idx].total,
            items: [
              { l: 'Ronda 1', v: totals[idx].rounds[0] },
              { l: 'Ronda 2', v: totals[idx].rounds[1] },
              { l: 'Ronda 3', v: totals[idx].rounds[2] },
              { l: 'Pudines', v: totals[idx].puddingPts },
            ],
            tieNote: `Pudines: ${p.puddings || 0}`,
          }));
          totals.forEach((t, idx) => {
            if (draft.players[idx]) draft.players[idx].score = String(t.total);
          });
          const maxScore = Math.max(...totals.map((t) => t.total));
          const tied = totals.map((t, idx) => (t.total === maxScore ? idx : -1)).filter((i) => i >= 0);
          if (tied.length > 1) {
            const maxPud = Math.max(...tied.map((i) => sushiState.players[i].puddings || 0));
            const minPud = Math.min(...tied.map((i) => sushiState.players[i].puddings || 0));
            if (maxPud > minPud) {
              draft.manualWinnerOverride = true;
              draft.players.forEach((p, idx) => {
                p.winner = tied.includes(idx) && (sushiState.players[idx].puddings || 0) === maxPud;
              });
              showToast('Totales de Sushi Go! pasados (desempate por pudines)', 'success');
            } else {
              draft.manualWinnerOverride = false;
              syncAutoWinners();
              showToast('Totales y desglose de Sushi Go! pasados', 'success');
            }
          } else {
            draft.manualWinnerOverride = false;
            syncAutoWinners();
            showToast('Totales y desglose de Sushi Go! pasados', 'success');
          }
          saveDraftLocal();
          renderLogTab();
        },
      },
    ],
  });

  document.getElementById('modal-body').onclick = (e) => {
    const el = e.target.closest('[data-sg]');
    if (!el) return;
    tapHaptic(6);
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
    } else if (act === 'reset-all') {
      sushiState = null;
      openSushiGoScorer();
    }
  };
}

// -------------------------------------------------------------------------
// MARCADOR EN VIVO: SKULL KING v1.0 (OPCIÓN 1: BOTÓN 0 + ✓ ACERTÓ + CÁPSULA DE RONDA + BONUS SVG)
// -------------------------------------------------------------------------
function makeEmptySkRound() {
  return { bid: 0, bidSet: false, won: 0, skPirates: 0, mermaidSk: 0, extraBonus: 0, bonus: 0, active: false };
}

function normalizeSkRound(rd) {
  const base = makeEmptySkRound();
  if (!rd || typeof rd !== 'object') return base;
  base.bid = Math.max(0, Number(rd.bid) || 0);
  base.won = Math.max(0, Number(rd.won) || 0);
  base.active = Boolean(rd.active);
  base.bidSet = rd.bidSet !== undefined ? Boolean(rd.bidSet) : (base.active || base.bid > 0);
  base.skPirates = Math.max(0, Number(rd.skPirates) || 0);
  base.mermaidSk = rd.mermaidSk ? 1 : 0;
  if (rd.extraBonus !== undefined) {
    base.extraBonus = Number(rd.extraBonus) || 0;
    base.bonus = base.skPirates * 30 + base.mermaidSk * 50 + base.extraBonus;
  } else {
    const legBonus = Math.max(0, Number(rd.bonus) || 0);
    base.extraBonus = legBonus;
    base.bonus = legBonus;
  }
  return base;
}

function getSkullKingEntryBonus(entry) {
  if (!entry) return 0;
  return Math.max(0, (Number(entry.skPirates) || 0) * 30 + (entry.mermaidSk ? 50 : 0) + (Number(entry.extraBonus) || 0));
}

function skBonusIconSvg(kind) {
  const map = {
    pirate: `<circle cx="12" cy="10.5" r="5.5" fill="#D97706" fill-opacity="0.18" stroke="#B45309" stroke-width="1.8"/><circle cx="10" cy="10.2" r="1" fill="#B45309"/><rect x="12.6" y="9.2" width="2.4" height="2" rx="0.5" fill="#B45309"/><path d="M9.5 16v2.5M12 16v2.5M14.5 16v2.5" stroke="#B45309" stroke-width="1.6" stroke-linecap="round"/>`,
    mermaid: `<path d="M4 15.5c2.2-1.8 4.4-1.8 6.6 0s4.4 1.8 6.6 0c1-.8 1.9-1.2 2.8-1.3" fill="none" stroke="#0284C7" stroke-width="1.8" stroke-linecap="round"/><polygon points="12,3.5 13.8,7.6 18.2,8.1 14.8,11 15.8,15.3 12,13 8.2,15.3 9.2,11 5.8,8.1 10.2,7.6" fill="#38BDF8" fill-opacity="0.24" stroke="#0284C7" stroke-width="1.6" stroke-linejoin="round"/>`,
    extra: `<rect x="4.5" y="4" width="15" height="16" rx="2.8" fill="#334155" fill-opacity="0.14" stroke="#334155" stroke-width="1.7"/><text x="12" y="14.8" text-anchor="middle" font-size="8.5" font-weight="800" fill="#334155" font-family="IBM Plex Mono, monospace">14</text>`,
  };
  return `<span class="sk-bonus-ico shrink-0"><svg class="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">${map[kind] || map.extra}</svg></span>`;
}

function openSkullKingScorer() {
  if (!skullKingState) hydrateCalculatorFromDraft('skullking');
  const names = draft.players.map((p, i) => p.name.trim() || `Jugador ${i + 1}`);
  if (!skullKingState || !Array.isArray(skullKingState.players) || skullKingState.players.length !== names.length) {
    skullKingState = {
      roundIdx: 0,
      phase: 'bids',
      roundsMenuOpen: false,
      openBonusIdx: -1,
      tricksTouchedRounds: {},
      players: names.map((name) => ({
        name,
        rounds: Array.from({ length: 10 }, makeEmptySkRound),
      })),
    };
  } else {
    if (!['bids', 'tricks', 'standings'].includes(skullKingState.phase)) skullKingState.phase = 'bids';
    if (!skullKingState.tricksTouchedRounds || typeof skullKingState.tricksTouchedRounds !== 'object') {
      skullKingState.tricksTouchedRounds = {};
    }
    skullKingState.roundsMenuOpen = false;
    skullKingState.openBonusIdx = -1;
    skullKingState.players.forEach((p, i) => {
      p.name = names[i];
      if (!Array.isArray(p.rounds) || p.rounds.length !== 10) {
        p.rounds = Array.from({ length: 10 }, makeEmptySkRound);
      } else {
        p.rounds = p.rounds.map(normalizeSkRound);
      }
    });
  }
  renderSkullKingModal(0);
}

function calcSkullKingRoundPoints(roundNumber, entry) {
  if (!entry || !entry.active) return 0;
  const bid = Number(entry.bid) || 0;
  const won = Number(entry.won) || 0;
  const bonus = getSkullKingEntryBonus(entry);
  if (bid === 0) {
    return won === 0 ? (10 * roundNumber) : (-10 * roundNumber);
  }
  return bid === won ? (20 * bid + bonus) : (-10 * Math.abs(bid - won));
}

function calcSkullKingTotals(upToRoundIdx = 9) {
  const maxR = Math.min(9, Math.max(0, Number(upToRoundIdx)));
  return skullKingState.players.map((p) => {
    let sum = 0;
    for (let i = 0; i <= maxR; i++) {
      sum += calcSkullKingRoundPoints(i + 1, p.rounds[i]);
    }
    return sum;
  });
}

function computeDenseRanks(values) {
  const sorted = [...values].sort((a, b) => b - a);
  return values.map((v) => sorted.indexOf(v) + 1);
}

function applySkullKingToDraft() {
  draft.calcSnapshot = { kind: 'skullking', state: JSON.parse(JSON.stringify(skullKingState)) };
  const fin = calcSkullKingTotals(9);
  const playedIdxs = [];
  for (let rI = 0; rI < 10; rI++) {
    if (skullKingState.players.some((pl) => pl.rounds?.[rI]?.active)) playedIdxs.push(rI);
  }
  draft.scoreBreakdown = skullKingState.players.map((p, idx) => {
    let exacts = 0;
    let played = 0;
    const items = playedIdxs.map((rI) => {
      const rd = p.rounds?.[rI];
      const pts = calcSkullKingRoundPoints(rI + 1, rd);
      if (rd?.active) {
        played += 1;
        if ((Number(rd.bid) || 0) === (Number(rd.won) || 0)) exacts += 1;
      }
      return { l: `R${rI + 1}`, v: pts };
    });
    return {
      kind: 'skullking',
      jugador: p.name,
      total: fin[idx] || 0,
      items: items.length > 0 ? items : [{ l: 'Rondas', v: fin[idx] || 0 }],
      tieNote: played > 0 ? `${exacts}/${played} exactas` : '',
    };
  });
  fin.forEach((tot, idx) => {
    if (draft.players[idx]) draft.players[idx].score = String(tot);
  });
  draft.manualWinnerOverride = false;
  syncAutoWinners();
  saveDraftLocal();
  renderLogTab();
  showToast('Totales de Skull King pasados al registro', 'success');
}

function renderSkullKingModal(restoreY = null) {
  const rIdx = Math.max(0, Math.min(9, Number(skullKingState.roundIdx) || 0));
  skullKingState.roundIdx = rIdx;
  const rNum = rIdx + 1;
  const phase = skullKingState.phase || 'bids';
  const prevTotals = rIdx > 0 ? calcSkullKingTotals(rIdx - 1) : skullKingState.players.map(() => 0);
  const cumTotals = calcSkullKingTotals(rIdx);
  const bidsSum = skullKingState.players.reduce((s, p) => s + (p.rounds[rIdx].bidSet ? (Number(p.rounds[rIdx].bid) || 0) : 0), 0);
  const confirmedBidsCount = skullKingState.players.filter((p) => p.rounds[rIdx].bidSet).length;
  const allBidsConfirmed = confirmedBidsCount === skullKingState.players.length;
  const tricksSum = skullKingState.players.reduce((s, p) => s + (Number(p.rounds[rIdx].won) || 0), 0);
  const tricksMatch = tricksSum === rNum;
  const tricksOver = tricksSum > rNum;

  const roundJumpHtml = skullKingState.roundsMenuOpen ? `
    <div class="sk-rgrid anim-in">
      ${Array.from({ length: 10 }, (_, idx) => {
        const done = skullKingState.players.some((p) => p.rounds[idx].active);
        const cur = idx === rIdx;
        return `
          <button type="button" data-sk="round" data-val="${idx}"
            class="btn-tap sk-rchip font-mono-num ${cur ? 'is-current' : (done ? 'is-done' : '')}">
            R${idx + 1}
          </button>
        `;
      }).join('')}
    </div>
  ` : '';

  let statusPillHtml = '';
  if (phase === 'bids') {
    const bidCls = allBidsConfirmed ? 'is-ok' : '';
    statusPillHtml = `<span class="sk-stat-tag font-mono-num ${bidCls}" title="${confirmedBidsCount} de ${skullKingState.players.length} apuestas confirmadas">Ap ${bidsSum}/${rNum}${allBidsConfirmed ? ' ✓' : ''}</span>`;
  } else if (phase === 'tricks') {
    const cls = tricksMatch ? 'is-ok' : (tricksOver ? 'is-warn' : '');
    const txt = tricksMatch ? `Bazas ${tricksSum}/${rNum} ✓` : (tricksOver ? `+${tricksSum - rNum} extra` : `Bazas ${tricksSum}/${rNum}`);
    statusPillHtml = `<span class="sk-stat-tag font-mono-num ${cls}">${txt}</span>`;
  } else {
    statusPillHtml = `<span class="sk-stat-tag font-mono-num is-gold">R${rNum} / 10</span>`;
  }

  const roundProgressPct = Math.round(((rIdx + 1) / 10) * 100);

  const dockHtml = `
    <div class="calc-sticky-dock">
      <div class="flex items-center justify-between gap-2">
        <!-- Cápsula única unificada de ronda (< Ronda 1 · 1c ▾ >) -->
        <div class="sk-round-capsule">
          <button type="button" data-sk="step-round" data-delta="-1" ${rIdx === 0 ? 'disabled' : ''}
            class="btn-tap sk-cap-arrow disabled:opacity-30" aria-label="Ronda anterior">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <button type="button" data-sk="toggle-rounds-menu" class="btn-tap sk-cap-mid">
            <span class="font-display text-xs font-extrabold text-ink dark:text-white">Ronda ${rNum}</span>
            <span class="font-mono-num text-[10px] font-semibold text-inkMuted dark:text-white/55">· ${rNum}c</span>
            <svg class="w-3 h-3 text-inkMuted dark:text-white/50 transition-transform" style="transform:rotate(${skullKingState.roundsMenuOpen ? '180deg' : '0deg'});" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          <button type="button" data-sk="step-round" data-delta="1" ${rIdx === 9 ? 'disabled' : ''}
            class="btn-tap sk-cap-arrow disabled:opacity-30" aria-label="Siguiente ronda">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
          </button>
        </div>

        <div class="flex items-center gap-1.5 shrink-0">
          ${statusPillHtml}
          <button type="button" data-sk="reset-all" class="btn-tap wiz-ico-btn" title="Reiniciar Skull King" aria-label="Reiniciar">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
          </button>
        </div>
      </div>

      ${roundJumpHtml}

      <div class="sk-round-rail" aria-hidden="true">
        <span style="width:${roundProgressPct}%;"></span>
      </div>

      <div class="wiz-tabs-bar is-3 sk-phase-tabs" role="tablist">
        ${[
          { id: 'bids', label: '1 · Apuestas' },
          { id: 'tricks', label: '2 · Bazas' },
          { id: 'standings', label: '3 · Tabla' },
        ].map((t) => `
          <button type="button" data-sk="phase" data-val="${t.id}" role="tab" aria-selected="${phase === t.id ? 'true' : 'false'}"
            class="btn-tap wiz-tab-btn is-sk-${t.id} ${phase === t.id ? 'is-active' : ''}">
            <span>${t.label}</span>
          </button>
        `).join('')}
      </div>

      <div class="sk-phase-banner is-${phase}">
        <span class="sk-phase-dot" aria-hidden="true"></span>
        <span class="sk-phase-title">
          ${phase === 'bids'
            ? `Paso 1 · Apuestas (Ronda ${rNum})`
            : (phase === 'tricks'
                ? `Paso 2 · Bazas ganadas (Ronda ${rNum})`
                : `Clasificación tras Ronda ${rNum}`)}
        </span>
        <span class="sk-phase-hint font-mono-num">
          ${phase === 'bids'
            ? `${confirmedBidsCount}/${skullKingState.players.length} conf.`
            : (phase === 'tricks'
                ? (tricksMatch ? 'Cuadra ✓' : `${tricksSum}/${rNum} bazas`)
                : `R${rNum}/10`)}
        </span>
      </div>
    </div>
  `;

  let mainContentHtml = '';

  if (phase === 'bids') {
    mainContentHtml = `
      <div class="space-y-2.5 anim-in">
        ${skullKingState.players.map((p, pIdx) => {
          const rd = p.rounds[rIdx];
          const prevTot = prevTotals[pIdx];
          const isZeroBid = rd.bidSet && rd.bid === 0;
          const potentialPts = rd.bidSet
            ? (rd.bid === 0 ? `+${10 * rNum} / −${10 * rNum}` : `+${20 * rd.bid} si acierta`)
            : 'Sin apostar';
          return `
            <div class="wiz-card ${rd.bidSet ? 'is-sk-confirmed' : ''}" style="--p-col:${getPlayerColor(p.name)};">
              <div class="wiz-card-row">
                <div class="flex items-center gap-2.5 min-w-0 flex-1">
                  ${renderPlayerAvatarHtml(p.name, 'w-9 h-9 text-[11px]')}
                  <div class="min-w-0">
                    <div class="font-display text-[14.5px] font-bold text-ink dark:text-white truncate leading-tight">${esc(p.name)}</div>
                    <div class="font-mono-num text-[10.5px] text-inkMuted dark:text-white/50 mt-0.5 truncate">
                      ${prevTot} pts · <span class="${rd.bidSet ? 'text-ink dark:text-white/80 font-semibold' : ''}">${potentialPts}</span>
                    </div>
                  </div>
                </div>
                <div class="sk-ctrl-col shrink-0">
                  <span class="sk-ctrl-lbl is-bids font-mono-num">APUESTA</span>
                  <div class="flex items-center gap-1.5">
                    <button type="button" data-sk="bid-zero" data-idx="${pIdx}"
                      class="btn-tap sk-zero-btn font-mono-num ${isZeroBid ? 'is-active' : ''}"
                      title="Apostar 0 bazas (+${10 * rNum} pts si acierta)">
                      ${isZeroBid ? '0 ✓' : '0'}
                    </button>
                    <div class="wiz-stepper-v9 is-compact sk-stepper-bids">
                      <button type="button" data-sk="bid" data-idx="${pIdx}" data-delta="-1" class="btn-tap wiz-v9-btn" aria-label="Restar apuesta">−</button>
                      <span class="wiz-v9-val tabular-nums ${rd.bidSet ? 'is-set' : ''}">${rd.bidSet ? rd.bid : '—'}</span>
                      <button type="button" data-sk="bid" data-idx="${pIdx}" data-delta="1" class="btn-tap wiz-v9-btn" aria-label="Sumar apuesta">+</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  } else if (phase === 'tricks') {
    const roundTricksEntered = tricksSum > 0 || Boolean(skullKingState.tricksTouchedRounds?.[rIdx]);
    mainContentHtml = `
      <div class="space-y-2.5 anim-in">
        ${skullKingState.players.map((p, pIdx) => {
          const rd = p.rounds[rIdx];
          const bonusVal = getSkullKingEntryBonus(rd);
          const rPts = calcSkullKingRoundPoints(rNum, rd);
          const showLiveOutcome = rd.active && roundTricksEntered;
          const exact = showLiveOutcome && rd.bid === rd.won;
          const canHaveBonus = exact && rd.won > 0;
          const missed = showLiveOutcome && rd.bid !== rd.won;
          const bonusOpen = skullKingState.openBonusIdx === pIdx && canHaveBonus;
          const railCol = exact ? '#10B981' : (missed ? '#E11D48' : getPlayerColor(p.name));
          const deltaCls = !showLiveOutcome ? 'is-flat' : (rPts > 0 ? 'is-pos' : (rPts < 0 ? 'is-neg' : 'is-flat'));
          const deltaTxt = !showLiveOutcome ? '—' : (rPts > 0 ? `+${rPts}` : `${rPts}`);

          return `
            <div class="wiz-card ${exact ? 'is-sk-hit' : (missed ? 'is-sk-miss' : '')}" style="--p-col:${railCol};">
              <div class="wiz-card-row">
                <div class="flex items-center gap-2.5 min-w-0 flex-1">
                  ${renderPlayerAvatarHtml(p.name, 'w-9 h-9 text-[11px]')}
                  <div class="min-w-0">
                    <div class="font-display text-[14.5px] font-bold text-ink dark:text-white truncate leading-tight">${esc(p.name)}</div>
                    <div class="flex items-center gap-1.5 mt-1">
                      <span class="font-mono-num text-[10.5px] font-semibold text-inkMuted dark:text-white/55">Ap. ${rd.bid}</span>
                      <span class="rating-delta-chip ${deltaCls}">${deltaTxt}</span>
                    </div>
                  </div>
                </div>

                <div class="sk-ctrl-col shrink-0">
                  <span class="sk-ctrl-lbl is-tricks font-mono-num">BAZAS</span>
                  <div class="flex items-center gap-1.5">
                    ${canHaveBonus ? `
                      <button type="button" data-sk="toggle-bonus" data-idx="${pIdx}"
                        class="btn-tap sk-bonus-btn font-mono-num ${bonusVal > 0 ? 'has-bonus' : ''} ${bonusOpen ? 'is-open' : ''}"
                        title="Añadir bonus de captura">
                        ${bonusVal > 0 ? `+${bonusVal}` : '+ Bon'}
                      </button>
                    ` : (!exact ? `
                      <button type="button" data-sk="match-bid" data-idx="${pIdx}"
                        class="btn-tap sk-hit-btn"
                        title="Igualar a su apuesta (${rd.bid}) en 1 toque" aria-label="Igualar apuesta (${rd.bid})">
                        <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                      </button>
                    ` : '')}
                    <div class="wiz-stepper-v9 is-compact sk-stepper-tricks">
                      <button type="button" data-sk="won" data-idx="${pIdx}" data-delta="-1" class="btn-tap wiz-v9-btn" aria-label="Restar baza">−</button>
                      <span class="wiz-v9-val tabular-nums is-set">${rd.won}</span>
                      <button type="button" data-sk="won" data-idx="${pIdx}" data-delta="1" class="btn-tap wiz-v9-btn" aria-label="Sumar baza">+</button>
                    </div>
                  </div>
                </div>
              </div>

              ${bonusOpen ? `
                <div class="sk-bonus-tray anim-in">
                  <div class="sk-bonus-line">
                    <div class="flex items-center gap-2.5 min-w-0">
                      ${skBonusIconSvg('pirate')}
                      <div class="min-w-0">
                        <div class="text-xs font-bold text-ink dark:text-white leading-tight">Skull King captura Pirata</div>
                        <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/50">+30 pts por pirata</div>
                      </div>
                    </div>
                    <div class="wiz-stepper-v9 is-compact shrink-0">
                      <button type="button" data-sk="sk-pirate" data-idx="${pIdx}" data-delta="-1" class="btn-tap wiz-v9-btn">−</button>
                      <span class="wiz-v9-val tabular-nums ${rd.skPirates > 0 ? 'is-set' : ''}">${rd.skPirates}</span>
                      <button type="button" data-sk="sk-pirate" data-idx="${pIdx}" data-delta="1" class="btn-tap wiz-v9-btn">+</button>
                    </div>
                  </div>

                  <div class="sk-bonus-line">
                    <div class="flex items-center gap-2.5 min-w-0">
                      ${skBonusIconSvg('mermaid')}
                      <div class="min-w-0">
                        <div class="text-xs font-bold text-ink dark:text-white leading-tight">Sirena captura al Skull King</div>
                        <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/50">+50 pts</div>
                      </div>
                    </div>
                    <button type="button" data-sk="sk-mermaid" data-idx="${pIdx}"
                      class="btn-tap sk-toggle-chip font-mono-num ${rd.mermaidSk ? 'is-on' : ''}">
                      ${rd.mermaidSk ? '✓ +50' : '+50'}
                    </button>
                  </div>

                  <div class="sk-bonus-line">
                    <div class="flex items-center gap-2.5 min-w-0">
                      ${skBonusIconSvg('extra')}
                      <div class="min-w-0">
                        <div class="text-xs font-bold text-ink dark:text-white leading-tight">Cartas 14 / Otro bonus</div>
                        <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/50">Color +10 · Negro +20</div>
                      </div>
                    </div>
                    <div class="wiz-stepper-v9 is-compact shrink-0">
                      <button type="button" data-sk="sk-extra" data-idx="${pIdx}" data-delta="-10" class="btn-tap wiz-v9-btn">−</button>
                      <span class="wiz-v9-val font-mono-num text-xs ${rd.extraBonus > 0 ? 'is-set' : ''}">${rd.extraBonus}</span>
                      <button type="button" data-sk="sk-extra" data-idx="${pIdx}" data-delta="10" class="btn-tap wiz-v9-btn">+</button>
                    </div>
                  </div>
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;
  } else {
    const prevRanks = rIdx > 0 ? computeDenseRanks(prevTotals) : null;
    const curRanks = computeDenseRanks(cumTotals);
    const prevHasAny = rIdx > 0 && skullKingState.players.some((p) => p.rounds[rIdx - 1].active);

    const ranked = skullKingState.players.map((p, idx) => {
      const rd = p.rounds[rIdx];
      const rPts = calcSkullKingRoundPoints(rNum, rd);
      const bVal = getSkullKingEntryBonus(rd);
      const rankNow = curRanks[idx];
      const rankDiff = (prevRanks && prevHasAny) ? (prevRanks[idx] - rankNow) : 0;
      return {
        idx,
        name: p.name,
        total: cumTotals[idx],
        roundPts: rPts,
        active: rd.active,
        bid: rd.bid,
        won: rd.won,
        bonus: bVal,
        rank: rankNow,
        rankDiff,
      };
    }).sort((a, b) => (b.total - a.total) || (b.roundPts - a.roundPts) || a.name.localeCompare(b.name, 'es'));

    const topVal = ranked.length > 0 ? ranked[0].total : 0;
    const leaderCount = ranked.filter((r) => r.total === topVal).length;
    const anyScored = ranked.some((r) => r.active || r.total !== 0);
    const maxPosBar = Math.max(10, ...ranked.map((r) => Math.max(0, r.total)));

    mainContentHtml = `
      <div class="wiz-board-card anim-in">
        <div class="wiz-board-head">
          <span class="font-mono-num text-[10px] font-bold uppercase tracking-[0.11em] text-inkMuted dark:text-white/55">Clasificación · Ronda ${rNum}</span>
          <span class="font-mono-num text-[10px] font-semibold text-inkMuted dark:text-white/45">Ronda · Total</span>
        </div>
        <div class="wiz-board-list">
          ${ranked.map((row) => {
            const isLeader = anyScored && row.total === topVal && (leaderCount === 1 || topVal > 0);
            const dCls = !row.active ? 'is-flat' : (row.roundPts > 0 ? 'is-pos' : (row.roundPts < 0 ? 'is-neg' : 'is-flat'));
            const dTxt = !row.active ? '—' : (row.roundPts > 0 ? `+${row.roundPts}` : `${row.roundPts}`);
            const moveHtml = row.rankDiff > 0
              ? `<span class="wiz-move-tag is-up font-mono-num" title="Subió ${row.rankDiff}">▲${row.rankDiff}</span>`
              : row.rankDiff < 0
                ? `<span class="wiz-move-tag is-down font-mono-num" title="Bajó ${Math.abs(row.rankDiff)}">▼${Math.abs(row.rankDiff)}</span>`
                : '';
            const barPct = row.total > 0 ? Math.max(6, Math.round((row.total / maxPosBar) * 100)) : 0;
            return `
              <div class="wiz-board-row ${isLeader ? 'is-leader' : ''}">
                <div class="flex items-center gap-2.5 min-w-0 flex-1">
                  <span class="wiz-board-rank">
                    ${isLeader
                      ? `<span class="star-glyph text-[14px] text-amber-500 leading-none">★</span>`
                      : `<span class="font-mono-num text-[11px] font-bold text-inkMuted/70 dark:text-white/45">#${row.rank}</span>`}
                  </span>
                  <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${getPlayerColor(row.name)};"></span>
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center gap-1.5 min-w-0">
                      <span class="font-display text-[14.5px] ${isLeader ? 'font-extrabold text-ink dark:text-white' : 'font-bold text-ink/85 dark:text-white/85'} truncate leading-tight">${esc(row.name)}</span>
                      ${moveHtml}
                    </div>
                    <div class="font-mono-num text-[10.5px] text-inkMuted dark:text-white/50 mt-0.5 truncate">
                      ${row.active ? `Ap. ${row.bid} · ${row.won}b${row.bonus > 0 ? ` · +${row.bonus} bon.` : ''}` : 'Sin puntuar'}
                    </div>
                    ${barPct > 0 ? `
                      <div class="wiz-seg-breakdown-track mt-1.5" aria-hidden="true">
                        <span class="wiz-seg-breakdown-part" style="width:${barPct}%; background:${getPlayerColor(row.name)};"></span>
                      </div>
                    ` : ''}
                  </div>
                </div>
                <div class="flex items-center gap-2.5 shrink-0">
                  <span class="rating-delta-chip is-col ${dCls}">${dTxt}</span>
                  <span class="wiz-board-total tabular-nums ${isLeader ? 'is-leader' : ''}">${row.total}</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  let actions = [];
  if (phase === 'bids') {
    actions = [
      {
        label: 'Guardar',
        className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/14 text-inkMuted dark:text-white/75',
        onClick: () => applySkullKingToDraft(),
      },
      {
        label: 'Anotar bazas →',
        className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white',
        style: 'background:#334155;',
        keepOpen: true,
        onClick: () => {
          skullKingState.players.forEach((p) => {
            p.rounds[rIdx].bidSet = true;
            p.rounds[rIdx].active = true;
          });
          skullKingState.phase = 'tricks';
          skullKingState.openBonusIdx = -1;
          tapHaptic(7);
          renderSkullKingModal(0);
        },
      },
    ];
  } else if (phase === 'tricks') {
    actions = [
      {
        label: '← Apuestas',
        className: 'btn-tap px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/14 text-ink dark:text-white',
        keepOpen: true,
        onClick: () => {
          skullKingState.phase = 'bids';
          skullKingState.openBonusIdx = -1;
          renderSkullKingModal(0);
        },
      },
      {
        label: 'Ver clasificación →',
        className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
        keepOpen: true,
        onClick: () => {
          skullKingState.players.forEach((p) => {
            p.rounds[rIdx].bidSet = true;
            p.rounds[rIdx].active = true;
          });
          skullKingState.tricksTouchedRounds[rIdx] = true;
          skullKingState.phase = 'standings';
          skullKingState.openBonusIdx = -1;
          tapHaptic(8);
          renderSkullKingModal(0);
        },
      },
    ];
  } else if (rIdx < 9) {
    actions = [
      {
        label: '← Bazas',
        className: 'btn-tap px-3 py-2.5 rounded-xl text-xs font-bold bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/14 text-ink dark:text-white',
        keepOpen: true,
        onClick: () => {
          skullKingState.phase = 'tricks';
          skullKingState.openBonusIdx = -1;
          renderSkullKingModal(0);
        },
      },
      {
        label: 'Finalizar',
        className: 'btn-tap px-3 py-2.5 rounded-xl text-xs font-bold bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/14 text-inkMuted dark:text-white/75',
        onClick: () => applySkullKingToDraft(),
      },
      {
        label: `Ronda ${rNum + 1} →`,
        className: 'btn-tap flex-1 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white',
        style: 'background:#334155;',
        keepOpen: true,
        onClick: () => {
          skullKingState.roundIdx = rIdx + 1;
          skullKingState.phase = 'bids';
          skullKingState.openBonusIdx = -1;
          skullKingState.roundsMenuOpen = false;
          tapHaptic(8);
          renderSkullKingModal(0);
        },
      },
    ];
  } else {
    actions = [
      {
        label: '← Bazas',
        className: 'btn-tap px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/14 text-ink dark:text-white',
        keepOpen: true,
        onClick: () => {
          skullKingState.phase = 'tricks';
          renderSkullKingModal(0);
        },
      },
      {
        label: 'Pasar totales al registro',
        className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
        onClick: () => applySkullKingToDraft(),
      },
    ];
  }

  openCalcModal({
    kind: 'skullking',
    resetScroll: restoreY === 0,
    syncActions: true,
    title: 'Skull King',
    subtitle: 'Mazo 1–13 · 10 rondas',
    bodyHtml: `<div class="sk-stage is-phase-${phase}">${dockHtml}${mainContentHtml}</div>`,
    actions,
  });

  document.getElementById('modal-body').onclick = (e) => {
    const el = e.target.closest('[data-sk]');
    if (!el) return;
    tapHaptic(6);
    const act = el.dataset.sk;
    if (act === 'toggle-rounds-menu') {
      skullKingState.roundsMenuOpen = !skullKingState.roundsMenuOpen;
      renderSkullKingModal();
    } else if (act === 'round') {
      skullKingState.roundIdx = Number(el.dataset.val) || 0;
      skullKingState.roundsMenuOpen = false;
      skullKingState.openBonusIdx = -1;
      const anyDone = skullKingState.players.some((p) => p.rounds[skullKingState.roundIdx].active);
      skullKingState.phase = anyDone ? 'tricks' : 'bids';
      renderSkullKingModal(0);
    } else if (act === 'step-round') {
      const nextR = Math.max(0, Math.min(9, rIdx + (Number(el.dataset.delta) || 0)));
      if (nextR !== rIdx) {
        skullKingState.roundIdx = nextR;
        skullKingState.roundsMenuOpen = false;
        skullKingState.openBonusIdx = -1;
        const targetPlayed = skullKingState.players.some((p) => p.rounds[nextR].active && (Number(p.rounds[nextR].won) || 0) > 0)
          || Boolean(skullKingState.tricksTouchedRounds?.[nextR]);
        skullKingState.phase = targetPlayed ? 'tricks' : 'bids';
        renderSkullKingModal(0);
      }
    } else if (act === 'phase') {
      const nextP = el.dataset.val || 'bids';
      if (nextP !== 'bids') {
        skullKingState.players.forEach((p) => {
          p.rounds[rIdx].bidSet = true;
          p.rounds[rIdx].active = true;
        });
      }
      skullKingState.phase = nextP;
      skullKingState.openBonusIdx = -1;
      renderSkullKingModal(0);
    } else if (act === 'bid-zero') {
      const pIdx = Number(el.dataset.idx);
      const rd = skullKingState.players[pIdx].rounds[rIdx];
      rd.bid = 0;
      rd.bidSet = true;
      renderSkullKingModal();
    } else if (act === 'bid') {
      const pIdx = Number(el.dataset.idx);
      const delta = Number(el.dataset.delta);
      const rd = skullKingState.players[pIdx].rounds[rIdx];
      if (!rd.bidSet && delta > 0) {
        rd.bid = Math.min(rNum, delta);
      } else {
        rd.bid = Math.max(0, Math.min(rNum, (Number(rd.bid) || 0) + delta));
      }
      rd.bidSet = true;
      renderSkullKingModal();
    } else if (act === 'match-bid') {
      const pIdx = Number(el.dataset.idx);
      const rd = skullKingState.players[pIdx].rounds[rIdx];
      rd.bidSet = true;
      rd.active = true;
      rd.won = Math.max(0, Math.min(rNum, Number(rd.bid) || 0));
      skullKingState.tricksTouchedRounds[rIdx] = true;
      renderSkullKingModal();
    } else if (act === 'won') {
      const pIdx = Number(el.dataset.idx);
      const delta = Number(el.dataset.delta);
      const rd = skullKingState.players[pIdx].rounds[rIdx];
      rd.active = true;
      rd.won = Math.max(0, Math.min(rNum, (Number(rd.won) || 0) + delta));
      skullKingState.tricksTouchedRounds[rIdx] = true;
      if (rd.won === 0) {
        rd.skPirates = 0;
        rd.mermaidSk = 0;
        rd.extraBonus = 0;
        rd.bonus = 0;
      }
      if ((rd.bid !== rd.won || rd.won === 0) && skullKingState.openBonusIdx === pIdx) {
        skullKingState.openBonusIdx = -1;
      }
      renderSkullKingModal();
    } else if (act === 'toggle-bonus') {
      const pIdx = Number(el.dataset.idx);
      skullKingState.openBonusIdx = skullKingState.openBonusIdx === pIdx ? -1 : pIdx;
      renderSkullKingModal();
    } else if (act === 'sk-pirate') {
      const pIdx = Number(el.dataset.idx);
      const rd = skullKingState.players[pIdx].rounds[rIdx];
      rd.skPirates = Math.max(0, Math.min(6, (Number(rd.skPirates) || 0) + (Number(el.dataset.delta) || 0)));
      rd.bonus = getSkullKingEntryBonus(rd);
      renderSkullKingModal();
    } else if (act === 'sk-mermaid') {
      const pIdx = Number(el.dataset.idx);
      const rd = skullKingState.players[pIdx].rounds[rIdx];
      rd.mermaidSk = rd.mermaidSk ? 0 : 1;
      rd.bonus = getSkullKingEntryBonus(rd);
      renderSkullKingModal();
    } else if (act === 'sk-extra') {
      const pIdx = Number(el.dataset.idx);
      const rd = skullKingState.players[pIdx].rounds[rIdx];
      rd.extraBonus = Math.max(0, (Number(rd.extraBonus) || 0) + (Number(el.dataset.delta) || 0));
      rd.bonus = getSkullKingEntryBonus(rd);
      renderSkullKingModal();
    } else if (act === 'reset-all') {
      skullKingState = null;
      openSkullKingScorer();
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
        cards: [0, 0, 0, 0, 0, 0, 0, 0],
        sanctuaries: 0,
        lowestRegion: '',
      })),
    };
  } else {
    farawayState.players.forEach((p, i) => { p.name = names[i]; });
  }
  renderFarawayModal(0);
}

function calcFarawayPlayer(p) {
  const regions = p.cards.reduce((a, b) => a + (Number(b) || 0), 0);
  const sanct = Number(p.sanctuaries) || 0;
  return { regions, sanct, total: regions + sanct };
}

function renderFarawayModal(restoreY = null) {
  const pl = farawayState.players[farawayState.activeIdx];
  const sums = farawayState.players.map(calcFarawayPlayer);
  const curSum = sums[farawayState.activeIdx];

  const playerStrip = farawayState.players.map((p, i) => {
    const active = i === farawayState.activeIdx;
    return `
      <button type="button" data-fw="player" data-idx="${i}"
        class="btn-tap calc-p-card shrink-0 min-w-[98px] p-2.5 rounded-2xl border text-left transition-all ${
          active
            ? 'bg-[#0284C7] text-white border-[#0284C7] shadow-sm'
            : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-black/[0.08] dark:border-white/12'
        }">
        <div class="calc-p-head flex items-center gap-1.5 min-w-0">
          ${renderPlayerAvatarHtml(p.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
          <div class="text-[11px] font-bold truncate">${esc(p.name)}</div>
        </div>
        <div class="calc-p-score font-display text-lg font-extrabold tabular-nums mt-0.5">${sums[i].total} <span class="calc-p-unit text-[10px] font-medium opacity-75">pts</span></div>
      </button>
    `;
  }).join('');

  const cardSlotsHtml = pl.cards.map((val, idx) => {
    const cardNum = 8 - idx;
    return `
      <div class="flex items-center justify-between gap-2 py-2 border-b border-black/[0.06] dark:border-white/8 last:border-0">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="w-8 h-9 rounded-xl bg-[#0284C7]/12 border border-[#0284C7]/25 text-[#0284C7] dark:text-sky-300 font-display font-extrabold text-xs flex flex-col items-center justify-center shrink-0 tabular-nums leading-none">
            <span class="text-[8px] opacity-65">REG</span>
            <span>${cardNum}</span>
          </span>
          <div class="min-w-0">
            <div class="text-xs font-bold text-ink dark:text-white">Carta ${cardNum}</div>
            <div class="text-[10px] text-inkMuted dark:text-white/50">${idx === 0 ? '1.ª en revelar (derecha)' : idx === 7 ? 'Última (izquierda)' : `Paso ${idx + 1} de 8`}</div>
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
      <div class="calc-sticky-dock">
        <div class="wiz-live-row">
          <div class="scroll-strip-cards is-tight no-scrollbar flex-1">${playerStrip}</div>
          <button type="button" data-fw="reset-all" class="btn-tap wiz-dark-ico shrink-0" title="Reiniciar Faraway" aria-label="Reiniciar"><svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg></button>
        </div>
      </div>

      <div class="px-3.5 py-2.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10">
        <div class="flex items-center justify-between pb-2 mb-1 border-b border-black/[0.06] dark:border-white/10">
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

      <div class="px-3.5 py-2.5 rounded-2xl bg-canvas/80 dark:bg-surfaceDarkAlt/70 border border-black/[0.06] dark:border-white/10 flex items-center justify-between gap-2">
        <div>
          <div class="text-[11px] font-bold text-ink dark:text-white">Carta de región más baja (desempate)</div>
          <div class="text-[10px] text-inkMuted dark:text-white/50">Opcional · en caso de empate gana el número menor (1–68)</div>
        </div>
        <input type="number" inputmode="numeric" min="1" max="68" data-fw-input="lowest" value="${pl.lowestRegion || ''}" placeholder="—"
          class="w-12 h-8 text-center input-pro rounded-lg text-xs font-extrabold tabular-nums text-ink dark:text-white outline-none shrink-0" />
      </div>
    </div>
  `;

  openCalcModal({
    kind: 'faraway',
    resetScroll: restoreY === 0,
    title: 'Faraway — Recuento Inverso',
    subtitle: 'Ve revelando de derecha (8) a izquierda (1) y suma los Santuarios',
    bodyHtml,
    actions: [
      { label: 'Cerrar' },
      {
        label: 'Pasar totales al registro',
        className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
        onClick: () => {
          draft.calcSnapshot = { kind: 'faraway', state: JSON.parse(JSON.stringify(farawayState)) };
          const calcs = farawayState.players.map(calcFarawayPlayer);
          draft.scoreBreakdown = farawayState.players.map((p, idx) => ({
            kind: 'faraway',
            jugador: p.name,
            total: calcs[idx].total,
            items: [
              { l: 'Regiones', v: calcs[idx].regions },
              { l: 'Santuarios', v: calcs[idx].sanct },
            ],
            tieNote: Number(p.lowestRegion) > 0 ? `Carta más baja: #${Number(p.lowestRegion)}` : '',
          }));
          calcs.forEach((c, idx) => {
            if (draft.players[idx]) draft.players[idx].score = String(c.total);
          });
          const maxScore = Math.max(...calcs.map((c) => c.total));
          const tied = calcs.map((c, idx) => (c.total === maxScore ? idx : -1)).filter((i) => i >= 0);
          if (tied.length > 1) {
            const lowVals = tied.map((i) => Number(farawayState.players[i].lowestRegion) || 999);
            const bestLow = Math.min(...lowVals);
            const maxLow = Math.max(...lowVals);
            if (bestLow < 999 && bestLow < maxLow) {
              draft.manualWinnerOverride = true;
              draft.players.forEach((p, idx) => {
                p.winner = tied.includes(idx) && (Number(farawayState.players[idx].lowestRegion) || 999) === bestLow;
              });
              showToast('Totales de Faraway pasados (desempate por carta más baja)', 'success');
            } else {
              draft.manualWinnerOverride = false;
              syncAutoWinners();
              showToast('Totales y desglose de Faraway pasados', 'success');
            }
          } else {
            draft.manualWinnerOverride = false;
            syncAutoWinners();
            showToast('Totales y desglose de Faraway pasados', 'success');
          }
          saveDraftLocal();
          renderLogTab();
        },
      },
    ],
  });

  const bodyEl = document.getElementById('modal-body');
  bodyEl.onclick = (e) => {
    const el = e.target.closest('[data-fw]');
    if (!el) return;
    tapHaptic(6);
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
    } else if (act === 'reset-all') {
      farawayState = null;
      openFarawayScorer();
    }
  };

  bodyEl.querySelectorAll('[data-fw-input]').forEach((inp) => {
    inp.addEventListener('input', (e) => {
      const kind = e.target.dataset.fwInput;
      const val = Math.max(0, Number(e.target.value) || 0);
      const p = farawayState.players[farawayState.activeIdx];
      if (kind === 'card') p.cards[Number(e.target.dataset.slot)] = val;
      else if (kind === 'lowest') p.lowestRegion = e.target.value === '' ? '' : Math.max(1, Math.min(68, val));
      else p.sanctuaries = val;
      const updated = calcFarawayPlayer(p);
      const subEl = document.getElementById('fw-subtotal-badge');
      if (subEl) subEl.textContent = `Regiones: ${updated.regions} pts`;
      const activeBtn = bodyEl.querySelector(`[data-fw="player"][data-idx="${farawayState.activeIdx}"] .calc-p-score`);
      if (activeBtn) activeBtn.innerHTML = `${updated.total} <span class="calc-p-unit text-[10px] font-medium opacity-75">pts</span>`;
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
  renderOdinModal(0);
}

function renderOdinModal(restoreY = null) {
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
      <div class="calc-p-card shrink-0 min-w-[104px] p-2.5 rounded-2xl border ${
        isLeader
          ? 'bg-gradient-to-br from-[#4F46E5] to-[#312E81] text-white border-transparent shadow-sm'
          : hitLimit
            ? 'bg-coralBrand/10 border-coralBrand/40 text-ink dark:text-white'
            : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-black/[0.08] dark:border-white/12'
      }">
        <div class="calc-p-head flex items-center justify-between gap-1">
          <span class="flex items-center gap-1.5 min-w-0">
            ${renderPlayerAvatarHtml(p.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
            <span class="text-xs font-bold truncate">${esc(p.name)}</span>
          </span>
          ${isLeader ? `<span class="text-amber-300 text-xs shrink-0">★</span>` : ''}
        </div>
        <div class="calc-p-score mt-1 flex items-baseline justify-between gap-1">
          <span class="font-display text-lg font-extrabold tabular-nums">${tot}</span>
          <span class="calc-p-meta text-[10px] opacity-75">/ 15</span>
        </div>
        <div class="calc-p-bar mt-1.5 h-1.5 rounded-full overflow-hidden ${isLeader ? 'bg-white/25' : 'bg-black/8 dark:bg-white/10'}">
          <div class="h-full rounded-full ${hitLimit ? 'bg-coralBrand' : (isLeader ? 'bg-emerald-300' : 'bg-[#4F46E5]')}" style="width:${pct}%"></div>
        </div>
      </div>
    `;
  }).join('');

  const roundInputRows = odinState.players.map((p, i) => `
    <div class="p-2.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 space-y-2">
      <div class="flex items-center justify-between gap-2">
        <span class="flex items-center gap-1.5 min-w-0">
          ${renderPlayerAvatarHtml(p.name, 'w-5 h-5 text-[9px]')}
          <span class="text-xs font-extrabold text-ink dark:text-white truncate">${esc(p.name)}</span>
        </span>
        <div class="flex items-center gap-1.5 shrink-0">
          <span class="text-xs font-extrabold tabular-nums ${p.pending === 0 ? 'text-emeraldBrand dark:text-emerald-400' : 'text-[#4F46E5] dark:text-indigo-300'}">
            ${p.pending === 0 ? '0 (Ganó)' : `+${p.pending} ${p.pending === 1 ? 'carta' : 'cartas'}`}
          </span>
          <button type="button" data-od="step-pending" data-idx="${i}" data-delta="-1"
            class="btn-tap w-6 h-6 rounded-md bg-canvas dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 text-xs font-extrabold" aria-label="Restar 1 carta">−</button>
          <button type="button" data-od="step-pending" data-idx="${i}" data-delta="1"
            class="btn-tap w-6 h-6 rounded-md bg-canvas dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 text-xs font-extrabold" aria-label="Sumar 1 carta">+</button>
        </div>
      </div>
      <div class="grid grid-cols-5 gap-1">
        ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `
          <button type="button" data-od="set-pending" data-idx="${i}" data-val="${n}"
            class="btn-tap h-8 rounded-lg font-mono-num text-xs font-extrabold tabular-nums border ${
              p.pending === n
                ? (n === 0 ? 'bg-emeraldBrand text-white border-emeraldBrand' : 'bg-[#4F46E5] text-white border-[#4F46E5]')
                : 'bg-canvas dark:bg-surfaceDark text-ink dark:text-white/80 border-black/[0.07] dark:border-white/10'
            }">${n}</button>
        `).join('')}
      </div>
    </div>
  `).join('');

  const bodyHtml = `
    <div class="space-y-3.5">
      <div class="calc-sticky-dock">
        <div class="wiz-live-row">
          <div class="scroll-strip-cards is-tight no-scrollbar flex-1">${playerStrip}</div>
          <button type="button" data-od="reset-all" class="btn-tap wiz-dark-ico shrink-0" title="Reiniciar Odín" aria-label="Reiniciar"><svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg></button>
        </div>
      </div>

      ${gameEnded ? `<div class="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-800 dark:text-amber-200 text-xs font-bold text-center">¡Alguien llegó a 15+ pts! Partida terminada · gana quien tenga MENOS puntos.</div>` : ''}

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

  openCalcModal({
    kind: 'odin',
    resetScroll: restoreY === 0,
    title: 'Odín — Marcador de Rondas',
    subtitle: '1 punto por cada carta en mano · termina al llegar a 15 (gana el menor)',
    bodyHtml,
    actions: [
      { label: 'Cerrar' },
      {
        label: 'Pasar totales al registro',
        className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
        onClick: () => {
          draft.calcSnapshot = { kind: 'odin', state: JSON.parse(JSON.stringify(odinState)) };
          draft.scoreBreakdown = odinState.players.map((p) => {
            const tot = p.rounds.reduce((a, b) => a + (Number(b) || 0), 0);
            const zeros = p.rounds.filter((v) => Number(v) === 0).length;
            return {
              kind: 'odin',
              jugador: p.name,
              total: tot,
              items: p.rounds.length > 0
                ? p.rounds.map((v, rI) => ({ l: `R${rI + 1}`, v: Number(v) || 0 }))
                : [{ l: 'Rondas', v: tot }],
              tieNote: zeros > 0 ? `${zeros}× mano vacía` : '',
            };
          });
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
    tapHaptic(6);
    const act = el.dataset.od;
    if (act === 'set-pending') {
      odinState.players[Number(el.dataset.idx)].pending = Number(el.dataset.val);
      renderOdinModal();
    } else if (act === 'step-pending' || act === 'inc-pending') {
      const p = odinState.players[Number(el.dataset.idx)];
      const delta = act === 'inc-pending' ? 1 : (Number(el.dataset.delta) || 0);
      p.pending = Math.max(0, Math.min(15, (p.pending || 0) + delta));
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
    } else if (act === 'reset-all') {
      odinState = null;
      openOdinScorer();
    }
  };
}

// -------------------------------------------------------------------------
// MARCADOR EN VIVO: HARMONIES (PILAS 3D, CAMPOS LADO A LADO, EDIFICIO MULTICOLOR Y RÍO INTERACTIVO)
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
  renderHarmoniesModal(0);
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

function renderHarmoniesModal(restoreY = null) {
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
        class="btn-tap calc-p-card shrink-0 min-w-[108px] p-2.5 rounded-2xl border text-left transition-all ${
          active
            ? 'bg-[#2E7D4F] text-white border-[#2E7D4F] shadow-sm'
            : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-black/[0.08] dark:border-white/12'
        }">
        <div class="calc-p-head flex items-center gap-1.5 min-w-0">
          ${renderPlayerAvatarHtml(p.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
          <div class="text-[11px] font-bold truncate">${esc(p.name)}</div>
        </div>
        <div class="calc-p-score font-display text-lg font-extrabold tabular-nums leading-tight mt-0.5">${c.total} <span class="calc-p-unit text-[10px] font-medium opacity-75">pts</span></div>
        <div class="calc-p-meta text-[9.5px] font-semibold mt-0.5 tabular-nums ${active ? 'text-white/80' : 'text-inkMuted dark:text-white/50'}">P:${c.landscapes} · A:${c.animals}${spiritOn ? ` · E:${c.spirit}` : ''}</div>
      </button>
    `;
  }).join('');

  const tokenStepperRow = (tokenSvg, label, unitPts, key, val, rowPts) => `
    <div class="flex items-center justify-between gap-2.5 py-2 border-b border-black/[0.06] dark:border-white/8 last:border-0">
      <div class="flex items-center gap-2.5 min-w-0">
        ${tokenSvg}
        <div class="min-w-0">
          <div class="text-xs font-extrabold text-ink dark:text-white leading-tight">${label}</div>
          <div class="flex items-center gap-1.5 mt-0.5 text-[10.5px] tabular-nums">
            <span class="text-inkMuted dark:text-white/55">${unitPts}</span>
            ${rowPts > 0 ? `<span class="px-1.5 py-0.5 rounded-md bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 font-extrabold text-[10px]">+${rowPts} pts</span>` : ''}
          </div>
        </div>
      </div>
      <div class="calc-stepper shrink-0">
        <button type="button" data-hm="step" data-key="${key}" data-delta="-1" class="btn-tap calc-step-btn">−</button>
        <span class="calc-step-val">${val}</span>
        <button type="button" data-hm="step" data-key="${key}" data-delta="1" class="btn-tap calc-step-btn">+</button>
      </div>
    </div>
  `;

  const waterSectionHtml = side === 'A' ? `
    <div class="p-3.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 space-y-2.5">
      <div class="flex items-center justify-between gap-2">
        <div class="min-w-0">
          <div class="text-xs font-extrabold text-ink dark:text-white">Agua · Río más largo</div>
          <div class="text-[10px] text-inkMuted dark:text-white/55">2→2 · 3→5 · 4→8 · 5→11 · 6→15 · 7+→+4</div>
        </div>
        <span class="px-2 py-0.5 rounded-lg bg-[#2B7A9B]/14 text-[#2B7A9B] dark:text-sky-300 text-xs font-extrabold tabular-nums shrink-0">${cur.water} pts</span>
      </div>

      <!-- Río interactivo que dibuja las N fichas azules exactas -->
      ${hmInteractiveRiverSvg(pl.riverLen)}

      <div class="flex items-center justify-between gap-2">
        <div class="grid grid-cols-7 gap-1 flex-1">
          ${[0, 2, 3, 4, 5, 6, 7].map((len) => `
            <button type="button" data-hm="set-river" data-val="${len}"
              class="btn-tap h-8 rounded-lg text-[11px] font-extrabold tabular-nums border ${
                pl.riverLen === len
                  ? 'bg-[#2B7A9B] text-white border-[#2B7A9B] shadow-xs'
                  : 'bg-canvas dark:bg-surfaceDark text-ink dark:text-white/80 border-black/[0.07] dark:border-white/10'
              }">${len}</button>
          `).join('')}
        </div>
        <div class="calc-stepper is-compact shrink-0">
          <button type="button" data-hm="step" data-key="riverLen" data-delta="-1" class="btn-tap calc-step-btn">−</button>
          <span class="calc-step-val">${pl.riverLen}</span>
          <button type="button" data-hm="step" data-key="riverLen" data-delta="1" class="btn-tap calc-step-btn">+</button>
        </div>
      </div>
    </div>
  ` : `
    <div class="px-3.5 py-2.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10">
      <div class="flex items-center justify-between pb-1.5 mb-0.5 border-b border-black/[0.06] dark:border-white/8">
        <span class="text-xs font-extrabold text-ink dark:text-white">Agua · Islas (Cara B)</span>
        <span class="px-2 py-0.5 rounded-lg bg-[#D9911E]/15 text-amber-800 dark:text-amber-300 text-xs font-extrabold tabular-nums">${cur.water} pts</span>
      </div>
      ${tokenStepperRow(hmIslandSvg(), 'Islas separadas por agua', '5 pts por isla', 'islands', pl.islands, cur.water)}
    </div>
  `;

  const animalChips = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20];

  const bodyHtml = `
    <div class="space-y-3">
      <div class="calc-sticky-dock space-y-2">
        <div class="calc-dock-extra flex flex-wrap items-center gap-1.5">
          <button type="button" data-hm="side" data-val="A"
            class="btn-tap flex-1 py-1.5 px-2.5 rounded-xl text-xs font-bold border ${side === 'A' ? 'bg-[#2B7A9B] text-white border-[#2B7A9B]' : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white/80 border-black/[0.08] dark:border-white/12'}">
            Cara A · Río
          </button>
          <button type="button" data-hm="side" data-val="B"
            class="btn-tap flex-1 py-1.5 px-2.5 rounded-xl text-xs font-bold border ${side === 'B' ? 'bg-[#D9911E] text-white border-[#D9911E]' : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white/80 border-black/[0.08] dark:border-white/12'}">
            Cara B · Islas
          </button>
          <button type="button" data-hm="toggle-spirit"
            class="btn-tap py-1.5 px-3 rounded-xl text-xs font-bold border ${spiritOn ? 'bg-[#6D5A99] text-white border-[#6D5A99]' : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white/80 border-black/[0.08] dark:border-white/12'}">
            ${spiritOn ? '✓ Espíritu' : '+ Espíritu'}
          </button>
        </div>

        <div class="wiz-live-row">
          <div class="scroll-strip-cards is-tight no-scrollbar flex-1">${playerStrip}</div>
          <button type="button" data-hm="reset-all" class="btn-tap wiz-dark-ico shrink-0" title="Reiniciar Harmonies" aria-label="Reiniciar"><svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg></button>
        </div>
      </div>

      <!-- Árboles con pilas 3D -->
      <div class="px-3.5 py-2.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10">
        <div class="flex items-center justify-between pb-1.5 mb-0.5 border-b border-black/[0.06] dark:border-white/8">
          <span class="text-xs font-extrabold text-ink dark:text-white">Árboles</span>
          <span class="px-2 py-0.5 rounded-lg bg-[#2E7D4F]/14 text-[#2E7D4F] dark:text-emerald-300 text-xs font-extrabold tabular-nums">${cur.trees} pts</span>
        </div>
        ${tokenStepperRow(hmTokenStackSvg(['green']), '1 ficha verde', '1 pt c/u', 't1', pl.t1, pl.t1 * 1)}
        ${tokenStepperRow(hmTokenStackSvg(['brown', 'green']), 'Marrón + verde', '3 pts c/u', 't2', pl.t2, pl.t2 * 3)}
        ${tokenStepperRow(hmTokenStackSvg(['brown', 'brown', 'green']), '2 marrones + verde', '7 pts c/u', 't3', pl.t3, pl.t3 * 7)}
      </div>

      <!-- Montañas con torres grises 3D -->
      <div class="px-3.5 py-2.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10">
        <div class="flex items-center justify-between pb-1.5 mb-0.5 border-b border-black/[0.06] dark:border-white/8">
          <div>
            <span class="text-xs font-extrabold text-ink dark:text-white">Montañas</span>
            <span class="text-[10px] text-inkMuted dark:text-white/50 ml-1">(adyacentes a otra)</span>
          </div>
          <span class="px-2 py-0.5 rounded-lg bg-slate-500/15 text-slate-700 dark:text-slate-200 text-xs font-extrabold tabular-nums">${cur.mountains} pts</span>
        </div>
        ${tokenStepperRow(hmTokenStackSvg(['grey']), 'Altura 1 (1 gris)', '1 pt c/u', 'm1', pl.m1, pl.m1 * 1)}
        ${tokenStepperRow(hmTokenStackSvg(['grey', 'grey']), 'Altura 2 (2 grises)', '3 pts c/u', 'm2', pl.m2, pl.m2 * 3)}
        ${tokenStepperRow(hmTokenStackSvg(['grey', 'grey', 'grey']), 'Altura 3 (3 grises)', '7 pts c/u', 'm3', pl.m3, pl.m3 * 7)}
      </div>

      <!-- Campos y Edificios -->
      <div class="px-3.5 py-2.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10">
        <div class="flex items-center justify-between pb-1.5 mb-0.5 border-b border-black/[0.06] dark:border-white/8">
          <span class="text-xs font-extrabold text-ink dark:text-white">Campos y Edificios</span>
          <span class="px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-extrabold tabular-nums">${cur.fields + cur.buildings} pts</span>
        </div>
        ${tokenStepperRow(hmFieldSvg(), 'Campos (2+ amarillas)', '5 pts por grupo', 'fields', pl.fields, cur.fields)}
        ${tokenStepperRow(hmBuildingSvg(), 'Edificios (3+ colores)', '5 pts c/u', 'buildings', pl.buildings, cur.buildings)}
      </div>

      <!-- Agua -->
      ${waterSectionHtml}

      <!-- Animales -->
      <div class="p-3.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2.5 min-w-0">
            ${hmCubeSvg()}
            <div class="min-w-0">
              <div class="text-xs font-extrabold text-ink dark:text-white">Cartas de Animales</div>
              <div class="text-[10px] text-inkMuted dark:text-white/55">Toca los puntos exactos de cada carta (2–20)</div>
            </div>
          </div>
          <span class="px-2.5 py-0.5 rounded-lg bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-extrabold tabular-nums shrink-0">${cur.animals} pts</span>
        </div>

        <div class="grid grid-cols-6 gap-1.5">
          ${animalChips.map((pts) => `
            <button type="button" data-hm="add-animal" data-val="${pts}"
              class="btn-tap h-8 rounded-lg bg-canvas dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 font-mono-num text-xs font-extrabold tabular-nums text-ink dark:text-white hover:border-emeraldBrand">
              +${pts}
            </button>
          `).join('')}
        </div>

        <div class="flex items-center gap-1.5 pt-0.5">
          <input id="hm-custom-animal" type="number" inputmode="numeric" min="1" max="99" placeholder="Otro valor..."
            class="flex-1 min-w-0 h-8 input-pro rounded-lg px-2.5 font-mono-num text-xs font-bold text-ink dark:text-white outline-none" />
          <button type="button" data-hm="add-animal-custom"
            class="btn-tap px-3 h-8 rounded-lg bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/25 text-xs font-extrabold shrink-0">
            + Añadir
          </button>
        </div>

        <div class="flex items-center justify-between gap-2 pt-0.5 text-[11px]">
          <div class="min-w-0 text-inkMuted dark:text-white/60 truncate">
            ${pl.animalCards.length > 0 || pl.animalAdj
              ? `Cartas: <strong class="font-mono-num text-ink dark:text-white tabular-nums">${[...pl.animalCards, ...(pl.animalAdj ? [`${pl.animalAdj > 0 ? '+' : ''}${pl.animalAdj}`] : [])].join(' + ')}</strong>`
              : 'Sin cartas sumadas aún'}
          </div>
          ${pl.animalCards.length > 0 || pl.animalAdj ? `
            <button type="button" data-hm="undo-animal" class="btn-tap px-2 h-7 rounded-lg text-coralBrand font-bold text-xs shrink-0">Deshacer</button>
          ` : ''}
        </div>
      </div>

      ${spiritOn ? `
        <div class="p-3.5 rounded-2xl bg-violet-50/80 dark:bg-violet-500/10 border border-violet-300/50 dark:border-violet-400/25 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2.5 min-w-0">
            ${hmSpiritSvg()}
            <div class="min-w-0">
              <div class="text-xs font-extrabold text-ink dark:text-white">Espíritu de la Naturaleza</div>
              <div class="text-[10.5px] text-inkMuted dark:text-white/55">Puntos de tu carta de Espíritu</div>
            </div>
          </div>
          <div class="inline-flex items-center gap-1 shrink-0">
            <button type="button" data-hm="step" data-key="spirit" data-delta="-1" class="btn-tap w-7 h-8 rounded-lg bg-white dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 font-bold text-sm">−</button>
            <input type="number" inputmode="numeric" min="0" max="99" data-hm-input="spirit" value="${cur.spirit || ''}" placeholder="0"
              class="w-11 h-8 text-center bg-white dark:bg-surfaceDark border border-black/[0.1] dark:border-white/15 rounded-lg font-mono-num text-xs font-extrabold tabular-nums text-ink dark:text-white outline-none" />
            <button type="button" data-hm="step" data-key="spirit" data-delta="1" class="btn-tap w-7 h-8 rounded-lg bg-white dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 font-bold text-sm">+</button>
            <button type="button" data-hm="step" data-key="spirit" data-delta="5" class="btn-tap px-1.5 h-8 rounded-lg bg-[#6D5A99]/18 text-[#6D5A99] dark:text-violet-300 text-[10.5px] font-extrabold">+5</button>
          </div>
        </div>
      ` : ''}

      <div class="px-3.5 py-2.5 rounded-2xl bg-canvas/80 dark:bg-surfaceDarkAlt/70 border border-black/[0.06] dark:border-white/10 flex items-center justify-between gap-2">
        <div>
          <div class="text-[11px] font-bold text-ink dark:text-white">Cubos de animal (opcional · desempate)</div>
          <div class="text-[10px] text-inkMuted dark:text-white/50">Solo importa si dos jugadores empatan en puntos</div>
        </div>
        <div class="calc-stepper is-compact shrink-0">
          <button type="button" data-hm="step" data-key="cubes" data-delta="-1" class="btn-tap calc-step-btn">−</button>
          <span class="calc-step-val">${cur.cubes}</span>
          <button type="button" data-hm="step" data-key="cubes" data-delta="1" class="btn-tap calc-step-btn">+</button>
        </div>
      </div>

      <div class="p-3 rounded-2xl bg-pine text-white flex items-center justify-between gap-2">
        <div id="hm-total-formula" class="text-[11px] text-white/80 tabular-nums">
          Paisajes <strong class="text-white">${cur.landscapes}</strong> + Animales <strong class="text-white">${cur.animals}</strong>${spiritOn ? ` + Espíritu <strong class="text-white">${cur.spirit}</strong>` : ''}
        </div>
        <div id="hm-total-val" class="font-display text-lg font-extrabold text-amber-300 tabular-nums shrink-0">${cur.total} pts</div>
      </div>
    </div>
  `;

  openCalcModal({
    kind: 'harmonies',
    resetScroll: restoreY === 0,
    title: 'Harmonies — Calculadora',
    subtitle: 'Desglose visual con fichas sincronizado con Google Sheets',
    bodyHtml,
    actions: [
      { label: 'Cerrar' },
      {
        label: 'Pasar totales al registro',
        className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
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
    tapHaptic(6);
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
    } else if (act === 'add-animal-custom') {
      const inp = document.getElementById('hm-custom-animal');
      const v = Math.max(0, Math.min(99, Number(inp?.value) || 0));
      if (v > 0) {
        p.animalCards.push(v);
        renderHarmoniesModal();
      } else if (inp) {
        inp.focus();
      }
    } else if (act === 'undo-animal') {
      if (p.animalCards.length > 0) p.animalCards.pop();
      else p.animalAdj = 0;
      renderHarmoniesModal();
    } else if (act === 'reset-all') {
      harmoniesState = null;
      openHarmoniesScorer();
    }
  };

  const hmBody = document.getElementById('modal-body');
  const hmCustomInp = document.getElementById('hm-custom-animal');
  if (hmCustomInp) {
    hmCustomInp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const v = Math.max(0, Math.min(99, Number(hmCustomInp.value) || 0));
        if (v > 0) {
          harmoniesState.players[harmoniesState.activeIdx].animalCards.push(v);
          tapHaptic(6);
          renderHarmoniesModal();
        }
      }
    });
  }
  const hmSpiritInp = hmBody?.querySelector('[data-hm-input="spirit"]');
  if (hmSpiritInp) {
    hmSpiritInp.addEventListener('input', (e) => {
      const p = harmoniesState.players[harmoniesState.activeIdx];
      p.spirit = Math.max(0, Math.min(99, Number(e.target.value) || 0));
      const upd = calcHarmoniesPlayer(p, harmoniesState.side, harmoniesState.spiritEnabled);
      const activeBtn = hmBody.querySelector(`[data-hm="player"][data-idx="${harmoniesState.activeIdx}"]`);
      if (activeBtn) {
        const scEl = activeBtn.querySelector('.calc-p-score');
        if (scEl) scEl.innerHTML = `${upd.total} <span class="calc-p-unit text-[10px] font-medium opacity-75">pts</span>`;
        const metaEl = activeBtn.querySelector('.calc-p-meta');
        if (metaEl) metaEl.textContent = `P:${upd.landscapes} · A:${upd.animals}${harmoniesState.spiritEnabled ? ` · E:${upd.spirit}` : ''}`;
      }
      const fEl = document.getElementById('hm-total-formula');
      if (fEl) fEl.innerHTML = `Paisajes <strong class="text-white">${upd.landscapes}</strong> + Animales <strong class="text-white">${upd.animals}</strong>${harmoniesState.spiritEnabled ? ` + Espíritu <strong class="text-white">${upd.spirit}</strong>` : ''}`;
      const vEl = document.getElementById('hm-total-val');
      if (vEl) vEl.textContent = `${upd.total} pts`;
    });
  }
}

// -------------------------------------------------------------------------
// MARCADOR EN VIVO: WYRMSPAN v9.1 (CLARO Y AIREADO · 1 FILA POR JUGADOR + SUB-PESTAÑAS)
// -------------------------------------------------------------------------
const WYRMSPAN_OBJ_TABLE = [
  [4, 1, 0], // Ronda 1
  [5, 2, 1], // Ronda 2
  [6, 3, 2], // Ronda 3
  [7, 4, 3], // Ronda 4
];

const WYRMSPAN_GROUPS = [
  {
    id: 'dragons',
    label: 'Dragones',
    subs: [
      { id: 'guild',        label: 'Gremio',   hint: 'Losetas y puntos del Gremio de Dragones', key: 'guild',        quick5: true,  dot: '#E11D48' },
      { id: 'dragons',      label: 'Dragones', hint: 'Puntos impresos en los dragones jugados', key: 'dragons',      quick5: true,  dot: '#9D174D' },
      { id: 'endAbilities', label: 'Fin',      hint: 'Habilidades de final de partida',         key: 'endAbilities', quick5: true,  dot: '#7C3AED' },
    ],
  },
  {
    id: 'objectives',
    label: 'Objetivos',
    subs: [
      { id: 'r0', label: 'R1', round: 0 },
      { id: 'r1', label: 'R2', round: 1 },
      { id: 'r2', label: 'R3', round: 2 },
      { id: 'r3', label: 'R4', round: 3 },
    ],
  },
  {
    id: 'caves',
    label: 'Cuevas',
    subs: [
      { id: 'eggs',   label: 'Huevos', hint: '1 pt por cada huevo en tus cuevas',          key: 'eggs',   quick5: false, dot: '#D97706' },
      { id: 'cached', label: 'Almac.', hint: '1 pt por recurso almacenado sobre dragones', key: 'cached', quick5: false, dot: '#0D9488' },
      { id: 'tucked', label: 'Solap.', hint: '1 pt por carta solapada debajo de dragones', key: 'tucked', quick5: false, dot: '#2563EB' },
    ],
  },
  {
    id: 'coins',
    label: 'Monedas',
    subs: [
      { id: 'coins',        label: 'Monedas',  hint: '1 pt por cada moneda sobrante',           key: 'coins',        quick5: false, dot: '#D97706' },
      { id: 'remResources', label: 'Recursos', hint: 'Cada 4 recursos sobrantes suman 1 pt',    key: 'remResources', quick5: false, dot: '#10B981', div4: true },
    ],
  },
  {
    id: 'summary',
    label: 'Final',
    subs: [{ id: 'final', label: 'Resumen' }],
  },
];

function getWyrmspanBlockedObjRanks(players, roundIdx) {
  let c1 = 0, c2 = 0;
  players.forEach((p) => {
    const rk = Array.isArray(p.objRanks) ? (Number(p.objRanks[roundIdx]) || 0) : 0;
    if (rk === 1) c1++;
    else if (rk === 2) c2++;
  });
  return {
    c1,
    c2,
    block2: c1 >= 2,
    block3: c1 >= 3 || c2 >= 2,
  };
}

function computeWyrmspanObjectivePointsForAll(players) {
  const n = players.length;
  const totals = new Array(n).fill(0);
  const perRound = [new Array(n).fill(0), new Array(n).fill(0), new Array(n).fill(0), new Array(n).fill(0)];

  for (let r = 0; r < 4; r++) {
    const ptsTable = WYRMSPAN_OBJ_TABLE[r];
    const blk = getWyrmspanBlockedObjRanks(players, r);
    for (let rank = 1; rank <= 3; rank++) {
      if ((rank === 2 && blk.block2) || (rank === 3 && blk.block3)) continue;
      const tiedIdxs = [];
      for (let i = 0; i < n; i++) {
        const pr = Array.isArray(players[i].objRanks) ? players[i].objRanks[r] : 0;
        if (pr === rank) tiedIdxs.push(i);
      }
      if (tiedIdxs.length === 0) continue;
      const startSlot = rank - 1;
      let sumPts = 0;
      for (let k = 0; k < tiedIdxs.length; k++) {
        sumPts += ptsTable[startSlot + k] ?? 0;
      }
      const each = Math.floor(sumPts / tiedIdxs.length);
      tiedIdxs.forEach((i) => {
        perRound[r][i] = each;
        totals[i] += each;
      });
    }
  }
  return { totals, perRound };
}

function normalizeWyrmspanPlayer(p, fallbackName) {
  const hasRanks = Array.isArray(p?.objRanks) && p.objRanks.length === 4;
  return {
    name: fallbackName || p?.name || 'Jugador',
    guild: Math.max(0, Number(p?.guild) || 0),
    dragons: Math.max(0, Number(p?.dragons) || 0),
    endAbilities: Math.max(0, Number(p?.endAbilities) || 0),
    objRanks: hasRanks ? p.objRanks.map((v) => Math.max(0, Math.min(3, Number(v) || 0))) : [0, 0, 0, 0],
    legacyObjectives: !hasRanks ? Math.max(0, Number(p?.objectives) || 0) : Math.max(0, Number(p?.legacyObjectives) || 0),
    eggs: Math.max(0, Number(p?.eggs) || 0),
    cached: Math.max(0, Number(p?.cached) || 0),
    tucked: Math.max(0, Number(p?.tucked) || 0),
    coins: Math.max(0, Number(p?.coins) || 0),
    remResources: Math.max(0, Number(p?.remResources) || 0),
    remCards: Math.max(0, Number(p?.remCards) || 0),
  };
}

function openWyrmspanScorer() {
  if (!wyrmspanState) hydrateCalculatorFromDraft('wyrmspan');
  const names = draft.players.map((p, i) => p.name.trim() || `Jugador ${i + 1}`);
  if (!wyrmspanState || !Array.isArray(wyrmspanState.players) || wyrmspanState.players.length !== names.length) {
    wyrmspanState = {
      stepIdx: 0,
      subIdx: 0,
      tiebreakOpen: false,
      players: names.map((name) => normalizeWyrmspanPlayer({}, name)),
    };
  } else {
    wyrmspanState.stepIdx = Math.max(0, Math.min(WYRMSPAN_GROUPS.length - 1, Number(wyrmspanState.stepIdx) || 0));
    const maxSub = WYRMSPAN_GROUPS[wyrmspanState.stepIdx].subs.length - 1;
    wyrmspanState.subIdx = Math.max(0, Math.min(maxSub, Number(wyrmspanState.subIdx) || 0));
    wyrmspanState.players = wyrmspanState.players.map((p, i) => normalizeWyrmspanPlayer(p, names[i]));
  }
  renderWyrmspanModal(0);
}

function calcWyrmspanAll(players) {
  const objCalc = computeWyrmspanObjectivePointsForAll(players);
  const anyObjRankSet = players.some((p) => Array.isArray(p.objRanks) && p.objRanks.some((r) => r > 0));
  return {
    objPerRound: objCalc.perRound,
    calcs: players.map((p, i) => {
      const guild = Math.max(0, Number(p.guild) || 0);
      const dragons = Math.max(0, Number(p.dragons) || 0);
      const endAbilities = Math.max(0, Number(p.endAbilities) || 0);
      const objectives = anyObjRankSet ? objCalc.totals[i] : Math.max(0, Number(p.legacyObjectives) || 0);
      const eggs = Math.max(0, Number(p.eggs) || 0);
      const cached = Math.max(0, Number(p.cached) || 0);
      const tucked = Math.max(0, Number(p.tucked) || 0);
      const coins = Math.max(0, Number(p.coins) || 0);
      const remResources = Math.max(0, Number(p.remResources) || 0);
      const remResPts = Math.floor(remResources / 4);
      const remCards = Math.max(0, Number(p.remCards) || 0);
      const total = guild + dragons + endAbilities + objectives + eggs + cached + tucked + coins + remResPts;
      return { guild, dragons, endAbilities, objectives, eggs, cached, tucked, coins, remResources, remResPts, remCards, total };
    }),
  };
}

function advanceLinearWizard(state, groups, delta) {
  let g = state.stepIdx;
  let s = state.subIdx;
  if (delta > 0) {
    if (s + 1 < groups[g].subs.length) { s++; }
    else if (g + 1 < groups.length) { g++; s = 0; }
    else return false;
  } else {
    if (s - 1 >= 0) { s--; }
    else if (g - 1 >= 0) { g--; s = groups[g].subs.length - 1; }
    else return false;
  }
  state.stepIdx = g;
  state.subIdx = s;
  return true;
}

function getNextLinearLabel(stepIdx, subIdx, groups) {
  const curGroup = groups[stepIdx];
  if (subIdx + 1 < curGroup.subs.length) return curGroup.subs[subIdx + 1].label;
  if (stepIdx + 1 < groups.length) return groups[stepIdx + 1].label;
  return '';
}

function applyWyrmspanToDraft() {
  draft.calcSnapshot = { kind: 'wyrmspan', state: JSON.parse(JSON.stringify(wyrmspanState)) };
  const { calcs } = calcWyrmspanAll(wyrmspanState.players);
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
}

function renderWyrmspanModal(restoreY = null) {
  const stepIdx = Math.max(0, Math.min(WYRMSPAN_GROUPS.length - 1, Number(wyrmspanState.stepIdx) || 0));
  wyrmspanState.stepIdx = stepIdx;
  const group = WYRMSPAN_GROUPS[stepIdx];
  const subIdx = Math.max(0, Math.min(group.subs.length - 1, Number(wyrmspanState.subIdx) || 0));
  wyrmspanState.subIdx = subIdx;
  const sub = group.subs[subIdx];

  const players = wyrmspanState.players;
  const { calcs, objPerRound } = calcWyrmspanAll(players);
  const liveTotals = calcs.map((c) => c.total);

  const stepDone = [
    players.some((p) => p.guild > 0 || p.dragons > 0 || p.endAbilities > 0),
    players.some((p) => p.objRanks.some((r) => r > 0) || p.legacyObjectives > 0),
    players.some((p) => p.eggs > 0 || p.cached > 0 || p.tucked > 0),
    players.some((p) => p.coins > 0 || p.remResources > 0),
    false,
  ];

  const isSubFilled = (gIdx, sIdx) => {
    const s = WYRMSPAN_GROUPS[gIdx].subs[sIdx];
    if (gIdx === 1) return players.some((p) => p.objRanks[s.round] > 0);
    if (s.key) return players.some((p) => (Number(p[s.key]) || 0) > 0);
    return false;
  };

  const dockHtml = `
    <div class="calc-sticky-dock space-y-2.5">
      ${renderWizLiveBoardHtml(players, liveTotals, 'data-wy="reset-all"')}
      <div class="wiz-tabs-bar is-5" role="tablist">
        ${WYRMSPAN_GROUPS.map((gr, idx) => `
          <button type="button" data-wy="step-tab" data-idx="${idx}" role="tab" aria-selected="${idx === stepIdx ? 'true' : 'false'}"
            class="btn-tap wiz-tab-btn ${idx === stepIdx ? 'is-active' : ''} ${stepDone[idx] ? 'is-done' : ''}">
            <span>${esc(gr.label)}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;

  let contentHtml = '';

  if (stepIdx === 1) {
    // Objetivos Públicos R1–R4 (sub-barra limpia + 1 tarjeta amplia por jugador)
    const oR = sub.round;
    const ptsTable = WYRMSPAN_OBJ_TABLE[oR];
    const blk = getWyrmspanBlockedObjRanks(players, oR);
    const hasTieThisRound = [1, 2, 3].some((rk) => players.filter((p) => p.objRanks[oR] === rk).length > 1);

    contentHtml = `
      <div class="space-y-3.5 anim-in">
        <div class="wiz-seg-card">
          <div class="wiz-seg-bar is-4">
            ${group.subs.map((s, sIdx) => `
              <button type="button" data-wy="sub-tab" data-val="${sIdx}"
                class="btn-tap wiz-seg-btn font-mono-num ${subIdx === sIdx ? 'is-active' : ''} ${isSubFilled(1, sIdx) ? 'is-filled' : ''}" style="--seg-col:#831843;">
                <span>${s.label}</span>
              </button>
            `).join('')}
          </div>
          <div class="wiz-seg-meta font-mono-num">
            <span>Ronda ${oR + 1} · <strong>1.º</strong> ${ptsTable[0]} · <strong>2.º</strong> ${ptsTable[1]} · <strong>3.º</strong> ${ptsTable[2]}</span>
            ${hasTieThisRound ? `<span class="wiz-tie-badge">Empate ÷</span>` : `<span class="opacity-65">Toca para marcar</span>`}
          </div>
        </div>

        <div class="space-y-3">
          ${players.map((p, i) => {
            const curRank = p.objRanks[oR] || 0;
            const roundPts = objPerRound[oR][i] || 0;
            return `
              <div class="wiz-card" style="--p-col:${getPlayerColor(p.name)};">
                <div class="wiz-card-row">
                  <div class="flex items-center gap-3 min-w-0 flex-1">
                    ${renderPlayerAvatarHtml(p.name, 'w-9 h-9 text-[11px]')}
                    <div class="min-w-0">
                      <div class="font-display text-[15px] font-bold text-ink dark:text-white truncate leading-tight">${esc(p.name)}</div>
                      <div class="font-mono-num text-[11px] text-inkMuted dark:text-white/55 mt-0.5">
                        Obj. <strong class="text-ink dark:text-white">${calcs[i].objectives}</strong>${roundPts > 0 ? ` <span class="text-emeraldBrand dark:text-emerald-400">(+${roundPts})</span>` : ''}
                      </div>
                    </div>
                  </div>
                  <div class="wiz-medal-group shrink-0">
                    ${[1, 2, 3].map((rk) => {
                      const isBlocked = (rk === 2 && blk.block2 && curRank !== 2) || (rk === 3 && blk.block3 && curRank !== 3);
                      return `
                        <button type="button" data-wy="set-obj-rank" data-idx="${i}" data-rank="${rk}" ${isBlocked ? 'disabled' : ''}
                          class="btn-tap wiz-medal-btn font-mono-num disabled:opacity-30 ${curRank === rk ? ('is-' + rk) : ''}"
                          aria-pressed="${curRank === rk ? 'true' : 'false'}">
                          ${rk}.º
                        </button>
                      `;
                    }).join('')}
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  } else if (stepIdx < 4) {
    // Dragones (Gremio | Dragones | Fin), Cuevas (Huevos | Almac. | Solap.), Monedas (Monedas | Recursos)
    // SIEMPRE 1 sola tarjeta amplia y cómoda por jugador
    const colsCls = group.subs.length === 2 ? 'is-2' : 'is-3';
    contentHtml = `
      <div class="space-y-3.5 anim-in">
        <div class="wiz-seg-card">
          <div class="wiz-seg-bar ${colsCls}">
            ${group.subs.map((s, sIdx) => `
              <button type="button" data-wy="sub-tab" data-val="${sIdx}"
                class="btn-tap wiz-seg-btn ${subIdx === sIdx ? 'is-active' : ''} ${isSubFilled(stepIdx, sIdx) ? 'is-filled' : ''}" style="--seg-col:#831843;">
                <span>${esc(s.label)}</span>
              </button>
            `).join('')}
          </div>
          <div class="wiz-seg-meta">
            <span class="flex items-center gap-1.5 min-w-0 truncate">
              <span class="w-2 h-2 rounded-full shrink-0" style="background:${sub.dot};"></span>
              <span class="truncate">${esc(sub.hint)}</span>
            </span>
          </div>
        </div>

        <div class="space-y-3">
          ${players.map((p, i) => `
            <div class="wiz-card" style="--p-col:${getPlayerColor(p.name)};">
              <div class="wiz-card-row">
                <div class="flex items-center gap-3 min-w-0 flex-1">
                  ${renderPlayerAvatarHtml(p.name, 'w-9 h-9 text-[11px]')}
                  <div class="min-w-0">
                    <div class="font-display text-[15px] font-bold text-ink dark:text-white truncate leading-tight">${esc(p.name)}</div>
                    ${sub.div4
                      ? `<div class="mt-1"><span class="font-mono-num px-1.5 py-0.5 rounded bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 text-[10.5px] font-bold" data-wy-respts="${i}">+${calcs[i].remResPts} pts (÷4)</span></div>`
                      : `<div class="font-mono-num text-[11px] text-inkMuted dark:text-white/50 mt-0.5" data-wy-run="${i}">Total ${calcs[i].total} pts</div>`}
                  </div>
                </div>
                ${sub.quick5 ? `
                  <div class="wiz-num-v9 shrink-0">
                    <button type="button" data-wy="bump" data-idx="${i}" data-key="${sub.key}" data-delta="-1" class="btn-tap wiz-v9-btn">−</button>
                    <input type="number" inputmode="numeric" data-wy-in="${sub.key}" data-idx="${i}" value="${p[sub.key] || ''}" placeholder="0"
                      class="wiz-v9-input tabular-nums" />
                    <button type="button" data-wy="bump" data-idx="${i}" data-key="${sub.key}" data-delta="1" class="btn-tap wiz-v9-btn">+</button>
                    <button type="button" data-wy="bump" data-idx="${i}" data-key="${sub.key}" data-delta="5" class="btn-tap wiz-v9-quick" style="--q-col:${sub.dot};">+5</button>
                  </div>
                ` : `
                  <div class="wiz-stepper-v9 shrink-0">
                    <button type="button" data-wy="bump" data-idx="${i}" data-key="${sub.key}" data-delta="-1" class="btn-tap wiz-v9-btn">−</button>
                    <input type="number" inputmode="numeric" data-wy-in="${sub.key}" data-idx="${i}" value="${p[sub.key] || ''}" placeholder="0"
                      class="wiz-v9-input is-inline tabular-nums" />
                    <button type="button" data-wy="bump" data-idx="${i}" data-key="${sub.key}" data-delta="1" class="btn-tap wiz-v9-btn">+</button>
                  </div>
                `}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else {
    // Paso Final: Clasificación editorial clara + Desempate oficial
    const maxScore = Math.max(...calcs.map((c) => c.total));
    const tiedTop = calcs.map((c, i) => (c.total === maxScore ? i : -1)).filter((i) => i >= 0);
    const hasTopTie = tiedTop.length > 1 && maxScore > 0;
    const tieKey = (i) => calcs[i].coins * 10000 + calcs[i].remResources * 100 + calcs[i].remCards;

    const ranked = players.map((p, i) => ({
      idx: i,
      name: p.name,
      calc: calcs[i],
      tk: tieKey(i),
    })).sort((a, b) => (b.calc.total - a.calc.total) || (b.tk - a.tk));

    const bestTk = hasTopTie ? Math.max(...tiedTop.map(tieKey)) : 0;
    const showTieBlock = hasTopTie || Boolean(wyrmspanState.tiebreakOpen);

    contentHtml = `
      <div class="space-y-3 anim-in">
        <div class="wiz-board-card">
          <div class="wiz-board-head">
            <span class="font-mono-num text-[10px] font-bold uppercase tracking-[0.11em] text-inkMuted dark:text-white/55">Clasificación Final · Wyrmspan</span>
            <span class="font-mono-num text-[10px] font-semibold text-inkMuted dark:text-white/45">Puntos</span>
          </div>
          <div class="wiz-board-list">
            ${ranked.map((row, pos) => {
              const isWin = hasTopTie
                ? (row.calc.total === maxScore && row.tk === bestTk)
                : (row.calc.total === maxScore && maxScore > 0);
              const c = row.calc;
              const cues = c.eggs + c.cached + c.tucked;
              return `
                <div class="wiz-board-row ${isWin ? 'is-leader' : ''}">
                  <div class="flex items-center gap-2.5 min-w-0 flex-1">
                    <span class="wiz-board-rank">
                      ${isWin
                        ? `<span class="star-glyph text-[14px] text-amber-500 leading-none">★</span>`
                        : `<span class="font-mono-num text-[11px] font-bold text-inkMuted/70 dark:text-white/45">#${pos + 1}</span>`}
                    </span>
                    <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${getPlayerColor(row.name)};"></span>
                    <div class="min-w-0 flex-1">
                      <div class="font-display text-[14.5px] ${isWin ? 'font-extrabold text-ink dark:text-white' : 'font-bold text-ink/85 dark:text-white/85'} truncate leading-tight">${esc(row.name)}</div>
                      <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/50 mt-0.5 truncate">
                        Gr:${c.guild} · Dr:${c.dragons + c.endAbilities} · Obj:${c.objectives} · Cue:${cues} · Mon:${c.coins + c.remResPts}
                      </div>
                      ${renderWizBreakdownBarHtml([
                        { label: 'Gremio y Dragones', val: c.guild + c.dragons + c.endAbilities, color: '#9D174D' },
                        { label: 'Objetivos', val: c.objectives, color: '#D97706' },
                        { label: 'Cuevas', val: cues, color: '#0D9488' },
                        { label: 'Monedas', val: c.coins + c.remResPts, color: '#EAB308' },
                      ], Math.max(1, maxScore))}
                    </div>
                  </div>
                  <span class="wiz-board-total tabular-nums ${isWin ? 'is-leader' : ''}">${c.total}</span>
                </div>
              `;
            }).join('')}
          </div>
          <div class="wiz-board-legend font-mono-num">
            <span><i style="background:#9D174D;"></i>Dragones</span>
            <span><i style="background:#D97706;"></i>Obj.</span>
            <span><i style="background:#0D9488;"></i>Cuevas</span>
            <span><i style="background:#EAB308;"></i>Monedas</span>
          </div>
        </div>

        ${showTieBlock ? `
          <div class="wiz-card ${hasTopTie ? 'is-tie-card' : ''}" style="--p-col:#D97706;">
            <div class="wiz-card-head">
              <div>
                <div class="font-display text-xs font-bold text-ink dark:text-white">${hasTopTie ? 'Empate en cabeza · Desempate oficial' : 'Cartas en mano (desempate)'}</div>
                <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/50">Monedas &gt; Recursos &gt; Cartas en mano</div>
              </div>
            </div>
            <div class="wiz-card-list">
              ${players.map((p, i) => `
                <div class="wiz-card-subrow">
                  <div class="min-w-0 flex-1">
                    <div class="text-xs font-bold text-ink dark:text-white truncate">${esc(p.name)}</div>
                    <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/50">${p.coins} mon · ${p.remResources} rec</div>
                  </div>
                  <div class="wiz-stepper-v9 is-compact shrink-0">
                    <button type="button" data-wy="bump" data-idx="${i}" data-key="remCards" data-delta="-1" class="btn-tap wiz-v9-btn">−</button>
                    <span class="wiz-v9-val tabular-nums ${p.remCards > 0 ? 'is-set' : ''}">${p.remCards}</span>
                    <button type="button" data-wy="bump" data-idx="${i}" data-key="remCards" data-delta="1" class="btn-tap wiz-v9-btn">+</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : `
          <button type="button" data-wy="toggle-tiebreak"
            class="btn-tap w-full py-2.5 px-3 rounded-xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 text-[11px] font-bold text-inkMuted dark:text-white/60">
            + Anotar cartas en mano (desempate opcional)
          </button>
        `}
      </div>
    `;
  }

  const isFirst = stepIdx === 0 && subIdx === 0;
  const isLast = stepIdx === WYRMSPAN_GROUPS.length - 1;
  const nextLabel = getNextLinearLabel(stepIdx, subIdx, WYRMSPAN_GROUPS);
  const actions = [
    {
      label: isFirst ? 'Cerrar' : '← Anterior',
      keepOpen: !isFirst,
      onClick: () => {
        if (!isFirst && advanceLinearWizard(wyrmspanState, WYRMSPAN_GROUPS, -1)) {
          tapHaptic(5);
          renderWyrmspanModal(0);
        }
      },
    },
    isLast
      ? {
          label: 'Pasar totales al registro',
          className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
          onClick: () => applyWyrmspanToDraft(),
        }
      : {
          label: `Siguiente: ${nextLabel} →`,
          className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white',
          style: 'background:#831843;',
          keepOpen: true,
          onClick: () => {
            if (advanceLinearWizard(wyrmspanState, WYRMSPAN_GROUPS, 1)) {
              tapHaptic(6);
              renderWyrmspanModal(0);
            }
          },
        },
  ];

  openCalcModal({
    kind: 'wyrmspan',
    resetScroll: restoreY === 0,
    syncActions: true,
    title: 'Wyrmspan',
    subtitle: stepIdx === 4 ? 'Resumen final y desempate' : `${group.label} · ${sub.label}`,
    bodyHtml: `<div>${dockHtml}${contentHtml}</div>`,
    actions,
    onSwipeStep: (delta) => {
      if (advanceLinearWizard(wyrmspanState, WYRMSPAN_GROUPS, delta)) {
        tapHaptic(6);
        renderWyrmspanModal(0);
      }
    },
  });

  const bodyEl = document.getElementById('modal-body');
  bodyEl.onclick = (e) => {
    const el = e.target.closest('[data-wy]');
    if (!el) return;
    tapHaptic(6);
    const act = el.dataset.wy;
    if (act === 'step-tab') {
      wyrmspanState.stepIdx = Number(el.dataset.idx) || 0;
      wyrmspanState.subIdx = 0;
      renderWyrmspanModal(0);
    } else if (act === 'sub-tab') {
      wyrmspanState.subIdx = Number(el.dataset.val) || 0;
      renderWyrmspanModal(0);
    } else if (act === 'bump') {
      const i = Number(el.dataset.idx);
      const k = el.dataset.key;
      const d = Number(el.dataset.delta);
      wyrmspanState.players[i][k] = Math.max(0, (Number(wyrmspanState.players[i][k]) || 0) + d);
      renderWyrmspanModal();
    } else if (act === 'set-obj-rank') {
      const i = Number(el.dataset.idx);
      const rk = Number(el.dataset.rank) || 0;
      const oR = WYRMSPAN_GROUPS[1].subs[wyrmspanState.subIdx].round;
      wyrmspanState.players[i].objRanks[oR] = wyrmspanState.players[i].objRanks[oR] === rk ? 0 : rk;
      const nextBlk = getWyrmspanBlockedObjRanks(wyrmspanState.players, oR);
      wyrmspanState.players.forEach((plObj) => {
        if (nextBlk.block2 && plObj.objRanks[oR] === 2) plObj.objRanks[oR] = 0;
        if (nextBlk.block3 && plObj.objRanks[oR] === 3) plObj.objRanks[oR] = 0;
      });
      renderWyrmspanModal();
    } else if (act === 'toggle-tiebreak') {
      wyrmspanState.tiebreakOpen = !wyrmspanState.tiebreakOpen;
      renderWyrmspanModal();
    } else if (act === 'reset-all') {
      wyrmspanState = null;
      openWyrmspanScorer();
    }
  };

  bodyEl.querySelectorAll('[data-wy-in]').forEach((inp) => {
    inp.addEventListener('input', (e) => {
      const i = Number(e.target.dataset.idx);
      const k = e.target.dataset.wyIn;
      wyrmspanState.players[i][k] = Math.max(0, Number(e.target.value) || 0);
      const { calcs: upd } = calcWyrmspanAll(wyrmspanState.players);
      syncWizLiveBoardDom(upd.map((c) => c.total));
      const runEl = bodyEl.querySelector(`[data-wy-run="${i}"]`);
      if (runEl) runEl.textContent = `Total ${upd[i].total} pts`;
      const resEl = bodyEl.querySelector(`[data-wy-respts="${i}"]`);
      if (resEl) resEl.textContent = `+${upd[i].remResPts} pts (÷4)`;
    });
  });
}

// -------------------------------------------------------------------------
// MARCADOR EN VIVO: TERRAFORMING MARS v9.1 (CLARO Y AIREADO · 1 FILA POR JUGADOR)
// -------------------------------------------------------------------------
const TFM_GROUPS = [
  { id: 'tr',         label: 'VT',      subs: [{ id: 'tr', label: 'VT', hint: 'Posición final en el borde del tablero' }] },
  { id: 'milestones', label: 'Hitos',   subs: [{ id: 'ms', label: 'Hitos', hint: 'Hasta 3 hitos reclamados en la partida (+5 pts c/u)' }] },
  {
    id: 'awards',
    label: 'Premios',
    subs: [
      { id: 'a0', label: 'Rec. 1', aIdx: 0 },
      { id: 'a1', label: 'Rec. 2', aIdx: 1 },
      { id: 'a2', label: 'Rec. 3', aIdx: 2 },
    ],
  },
  {
    id: 'mars',
    label: 'Marte',
    subs: [
      { id: 'greeneries', label: 'Vegetación', hint: '1 pt por cada loseta de vegetación propia',          key: 'greeneries', dot: '#16A34A', allowNeg: false },
      { id: 'cities',     label: 'Ciudades',   hint: '1 pt por cada vegetación adyacente a tus ciudades',  key: 'cities',     dot: '#64748B', allowNeg: false },
      { id: 'cards',      label: 'Cartas PV',  hint: 'Suma de PV en cartas jugadas (admite negativos)',    key: 'cards',      dot: '#2563EB', allowNeg: true },
    ],
  },
  { id: 'summary', label: 'Final', subs: [{ id: 'final', label: 'Resumen' }] },
];

function computeTfmSharedPoints(state) {
  const n = state.players.length;
  const isTwoPlayers = n <= 2;
  const milestonePts = new Array(n).fill(0);
  const awardsPts = new Array(n).fill(0);
  const perAward = [new Array(n).fill(0), new Array(n).fill(0), new Array(n).fill(0)];

  if (Array.isArray(state.milestoneOwners)) {
    state.milestoneOwners.forEach((ownerIdx) => {
      if (ownerIdx >= 0 && ownerIdx < n) milestonePts[ownerIdx] += 5;
    });
  }

  if (Array.isArray(state.awards)) {
    for (let a = 0; a < 3; a++) {
      const ranks = Array.isArray(state.awards[a]) ? state.awards[a] : [];
      const firsts = [];
      const seconds = [];
      for (let i = 0; i < n; i++) {
        if (ranks[i] === 1) firsts.push(i);
        else if (ranks[i] === 2) seconds.push(i);
      }
      firsts.forEach((i) => {
        perAward[a][i] = 5;
        awardsPts[i] += 5;
      });
      if (!isTwoPlayers && firsts.length === 1) {
        seconds.forEach((i) => {
          perAward[a][i] = 2;
          awardsPts[i] += 2;
        });
      }
    }
  }

  return { milestonePts, awardsPts, perAward };
}

function calcTfmAll(state) {
  const shared = computeTfmSharedPoints(state);
  const hasSharedM = Array.isArray(state.milestoneOwners) && state.milestoneOwners.some((o) => o >= 0);
  const hasSharedA = Array.isArray(state.awards) && state.awards.some((arr) => Array.isArray(arr) && arr.some((r) => r > 0));

  return {
    perAward: shared.perAward,
    calcs: state.players.map((p, i) => {
      const tr = Math.max(0, Number(p.tr) || 0);
      const milestonesPts = hasSharedM ? shared.milestonePts[i] : Math.max(0, Number(p.legacyMilestones) || 0) * 5;
      const awardsPts = hasSharedA
        ? shared.awardsPts[i]
        : (Math.max(0, Number(p.legacyAwards1st) || 0) * 5 + Math.max(0, Number(p.legacyAwards2nd) || 0) * 2);
      const greeneries = Math.max(0, Number(p.greeneries) || 0);
      const cities = Math.max(0, Number(p.cities) || 0);
      const boardPts = greeneries + cities;
      const cards = Number(p.cards) || 0;
      const mc = Math.max(0, Number(p.mc) || 0);
      const total = tr + milestonesPts + awardsPts + boardPts + cards;
      return { tr, milestonesPts, awardsPts, greeneries, cities, boardPts, cards, mc, total };
    }),
  };
}

function openTfmScorer() {
  if (!tfmState) hydrateCalculatorFromDraft('tfm');
  const names = draft.players.map((p, i) => p.name.trim() || `Jugador ${i + 1}`);
  const gObj = getGameById('terraforming_mars');
  const defaultTr = isDraftSoloMode(gObj) ? 14 : 20;

  if (!tfmState || !Array.isArray(tfmState.players) || tfmState.players.length !== names.length) {
    tfmState = {
      stepIdx: 0,
      subIdx: 0,
      tiebreakOpen: false,
      milestoneOwners: [-1, -1, -1],
      awards: [
        new Array(names.length).fill(0),
        new Array(names.length).fill(0),
        new Array(names.length).fill(0),
      ],
      players: names.map((name) => ({
        name,
        tr: defaultTr,
        greeneries: 0,
        cities: 0,
        cards: 0,
        mc: 0,
        legacyMilestones: 0,
        legacyAwards1st: 0,
        legacyAwards2nd: 0,
      })),
    };
  } else {
    tfmState.stepIdx = Math.max(0, Math.min(TFM_GROUPS.length - 1, Number(tfmState.stepIdx) || 0));
    const maxSub = TFM_GROUPS[tfmState.stepIdx].subs.length - 1;
    tfmState.subIdx = Math.max(0, Math.min(maxSub, Number(tfmState.subIdx) || 0));
    if (!Array.isArray(tfmState.milestoneOwners) || tfmState.milestoneOwners.length !== 3) {
      tfmState.milestoneOwners = [-1, -1, -1];
      let slot = 0;
      tfmState.players.forEach((p, idx) => {
        const cnt = Math.max(0, Number(p.milestones) || 0);
        for (let k = 0; k < cnt && slot < 3; k++) tfmState.milestoneOwners[slot++] = idx;
      });
    }
    if (!Array.isArray(tfmState.awards) || tfmState.awards.length !== 3) {
      tfmState.awards = [
        new Array(names.length).fill(0),
        new Array(names.length).fill(0),
        new Array(names.length).fill(0),
      ];
    } else {
      tfmState.awards = tfmState.awards.map((arr) =>
        Array.from({ length: names.length }, (_, i) => (Array.isArray(arr) ? (Number(arr[i]) || 0) : 0))
      );
    }
    tfmState.players.forEach((p, i) => {
      p.name = names[i];
      if (p.milestones !== undefined && p.legacyMilestones === undefined) p.legacyMilestones = Number(p.milestones) || 0;
      if (p.awards1st !== undefined && p.legacyAwards1st === undefined) p.legacyAwards1st = Number(p.awards1st) || 0;
      if (p.awards2nd !== undefined && p.legacyAwards2nd === undefined) p.legacyAwards2nd = Number(p.awards2nd) || 0;
    });
  }
  renderTfmModal(0);
}

function applyTfmToDraft() {
  draft.calcSnapshot = { kind: 'tfm', state: JSON.parse(JSON.stringify(tfmState)) };
  const { calcs } = calcTfmAll(tfmState);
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
}

function renderTfmModal(restoreY = null) {
  const stepIdx = Math.max(0, Math.min(TFM_GROUPS.length - 1, Number(tfmState.stepIdx) || 0));
  tfmState.stepIdx = stepIdx;
  const group = TFM_GROUPS[stepIdx];
  const subIdx = Math.max(0, Math.min(group.subs.length - 1, Number(tfmState.subIdx) || 0));
  tfmState.subIdx = subIdx;
  const sub = group.subs[subIdx];

  const players = tfmState.players;
  const isTwoPlayers = players.length <= 2;
  const { calcs, perAward } = calcTfmAll(tfmState);
  const liveTotals = calcs.map((c) => c.total);

  const tfmDefaultTr = isDraftSoloMode(getGameById('terraforming_mars')) ? 14 : 20;
  const stepDone = [
    players.some((p) => p.tr !== tfmDefaultTr),
    tfmState.milestoneOwners.some((o) => o >= 0),
    tfmState.awards.some((arr) => arr.some((r) => r > 0)),
    players.some((p) => p.greeneries > 0 || p.cities > 0 || p.cards !== 0),
    false,
  ];

  const dockHtml = `
    <div class="calc-sticky-dock space-y-2.5">
      ${renderWizLiveBoardHtml(players, liveTotals, 'data-tm="reset-all"')}
      <div class="wiz-tabs-bar is-5" role="tablist">
        ${TFM_GROUPS.map((gr, idx) => `
          <button type="button" data-tm="step-tab" data-idx="${idx}" role="tab" aria-selected="${idx === stepIdx ? 'true' : 'false'}"
            class="btn-tap wiz-tab-btn ${idx === stepIdx ? 'is-active' : ''} ${stepDone[idx] ? 'is-done' : ''}">
            <span>${esc(gr.label)}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;

  let contentHtml = '';

  if (stepIdx === 0) {
    // Paso 1: VT (1 tarjeta amplia por jugador)
    contentHtml = `
      <div class="space-y-3 anim-in">
        ${players.map((p, i) => {
          const corp = draft.players[i]?.tag || '';
          return `
            <div class="wiz-card" style="--p-col:${getPlayerColor(p.name)};">
              <div class="wiz-card-head">
                <div class="flex items-center gap-2.5 min-w-0">
                  ${renderPlayerAvatarHtml(p.name, 'w-7 h-7 text-[10px]')}
                  <span class="font-display text-[14.5px] font-bold text-ink dark:text-white truncate">${esc(p.name)}</span>
                  ${corp ? `<span class="font-mono-num px-1.5 py-0.5 rounded bg-black/[0.05] dark:bg-white/10 text-[10px] font-semibold text-inkMuted dark:text-white/60 truncate">${esc(corp)}</span>` : ''}
                </div>
                <span class="font-mono-num text-[11px] font-semibold text-inkMuted dark:text-white/50" data-tm-run="${i}">Total ${calcs[i].total}</span>
              </div>
              <div class="p-3.5 pt-3">
                <div class="flex items-center gap-2">
                  <button type="button" data-tm="bump" data-idx="${i}" data-key="tr" data-delta="-5" class="btn-tap wiz-v9-quick is-neg">−5</button>
                  <button type="button" data-tm="bump" data-idx="${i}" data-key="tr" data-delta="-1" class="btn-tap wiz-v9-btn is-lg">−</button>
                  <input type="number" inputmode="numeric" data-tm-in="tr" data-idx="${i}" value="${p.tr}" placeholder="20"
                    class="wiz-v9-input is-hero flex-1 tabular-nums" />
                  <button type="button" data-tm="bump" data-idx="${i}" data-key="tr" data-delta="1" class="btn-tap wiz-v9-btn is-lg">+</button>
                  <button type="button" data-tm="bump" data-idx="${i}" data-key="tr" data-delta="5" class="btn-tap wiz-v9-quick" style="--q-col:#B4451F;">+5</button>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  } else if (stepIdx === 1) {
    // Paso 2: Hitos (3 tarjetas amplias)
    contentHtml = `
      <div class="space-y-3 anim-in">
        ${[0, 1, 2].map((slotIdx) => {
          const owner = tfmState.milestoneOwners[slotIdx];
          const railCol = owner >= 0 ? getPlayerColor(players[owner].name) : '#CBD5E1';
          return `
            <div class="wiz-card" style="--p-col:${railCol};">
              <div class="wiz-card-head">
                <span class="font-mono-num text-[11px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/55">Hito ${slotIdx + 1}</span>
                <span class="font-mono-num text-[11px] font-bold ${owner >= 0 ? 'text-emeraldBrand dark:text-emerald-400' : 'text-inkMuted/65 dark:text-white/35'}">
                  ${owner >= 0 ? `${esc(players[owner].name)} · +5 pts` : 'Disponible · +5 pts'}
                </span>
              </div>
              <div class="p-3.5 pt-3 flex flex-wrap gap-2">
                ${players.map((p, pIdx) => {
                  const isSel = owner === pIdx;
                  const pCol = getPlayerColor(p.name);
                  return `
                    <button type="button" data-tm="set-milestone" data-slot="${slotIdx}" data-owner="${pIdx}"
                      class="btn-tap wiz-owner-chip ${isSel ? 'is-selected' : ''}"
                      style="${isSel ? `--own-col:${pCol};` : ''}">
                      ${renderPlayerAvatarHtml(p.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
                      <span>${esc(p.name)}</span>
                      ${isSel ? `<span class="text-[10px] opacity-85">✓</span>` : ''}
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  } else if (stepIdx === 2) {
    // Paso 3: Premios / Recompensas (Rec. 1 | Rec. 2 | Rec. 3 + 1 tarjeta amplia por jugador)
    const aTab = sub.aIdx;
    const ranks = tfmState.awards[aTab] || [];
    const firstCount = ranks.filter((r) => r === 1).length;
    const secondBlocked = isTwoPlayers || firstCount >= 2;
    const ruleText = isTwoPlayers
      ? '2 jugadores · solo puntúa 1.º (+5 pts)'
      : (firstCount >= 2 ? 'Empate en 1.º (+5 c/u) · sin 2.º' : '1.º (+5 pts) · 2.º (+2 pts)');

    contentHtml = `
      <div class="space-y-3.5 anim-in">
        <div class="wiz-seg-card">
          <div class="wiz-seg-bar is-3">
            ${group.subs.map((s, sIdx) => {
              const hasAny = (tfmState.awards[s.aIdx] || []).some((r) => r > 0);
              return `
                <button type="button" data-tm="sub-tab" data-val="${sIdx}"
                  class="btn-tap wiz-seg-btn font-mono-num ${subIdx === sIdx ? 'is-active' : ''} ${hasAny ? 'is-filled' : ''}" style="--seg-col:#B4451F;">
                  <span>${s.label}</span>
                </button>
              `;
            }).join('')}
          </div>
          <div class="wiz-seg-meta font-mono-num">
            <span>${ruleText}</span>
            <span class="opacity-65">Toca para marcar</span>
          </div>
        </div>

        <div class="space-y-3">
          ${players.map((p, i) => {
            const curRank = ranks[i] || 0;
            const awardPtsNow = perAward[aTab][i] || 0;
            return `
              <div class="wiz-card" style="--p-col:${getPlayerColor(p.name)};">
                <div class="wiz-card-row">
                  <div class="flex items-center gap-3 min-w-0 flex-1">
                    ${renderPlayerAvatarHtml(p.name, 'w-9 h-9 text-[11px]')}
                    <div class="min-w-0">
                      <div class="font-display text-[15px] font-bold text-ink dark:text-white truncate leading-tight">${esc(p.name)}</div>
                      <div class="font-mono-num text-[11px] text-inkMuted dark:text-white/55 mt-0.5">
                        Total <strong class="text-ink dark:text-white">${calcs[i].awardsPts}</strong>${awardPtsNow > 0 ? ` <span class="text-emeraldBrand dark:text-emerald-400">(+${awardPtsNow})</span>` : ''}
                      </div>
                    </div>
                  </div>
                  <div class="wiz-medal-group shrink-0">
                    <button type="button" data-tm="set-award" data-idx="${i}" data-rank="1"
                      class="btn-tap wiz-medal-btn is-wide font-mono-num ${curRank === 1 ? 'is-1' : ''}"
                      aria-pressed="${curRank === 1 ? 'true' : 'false'}">1.º <span class="opacity-70">+5</span></button>
                    ${!isTwoPlayers ? `
                      <button type="button" data-tm="set-award" data-idx="${i}" data-rank="2" ${secondBlocked && curRank !== 2 ? 'disabled' : ''}
                        class="btn-tap wiz-medal-btn is-wide font-mono-num disabled:opacity-30 ${curRank === 2 && !secondBlocked ? 'is-2' : ''}"
                        aria-pressed="${curRank === 2 && !secondBlocked ? 'true' : 'false'}">2.º <span class="opacity-70">+2</span></button>
                    ` : ''}
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  } else if (stepIdx === 3) {
    // Paso 4: Marte (Vegetación | Ciudades | Cartas PV — 1 sola categoría visible a la vez!)
    contentHtml = `
      <div class="space-y-3.5 anim-in">
        <div class="wiz-seg-card">
          <div class="wiz-seg-bar is-3">
            ${group.subs.map((s, sIdx) => {
              const hasAny = players.some((p) => (Number(p[s.key]) || 0) !== 0);
              return `
                <button type="button" data-tm="sub-tab" data-val="${sIdx}"
                  class="btn-tap wiz-seg-btn gap-1 ${subIdx === sIdx ? 'is-active' : ''} ${hasAny ? 'is-filled' : ''}" style="--seg-col:#B4451F;">
                  ${tfmIconSvg(s.key, 'w-3.5 h-3.5 shrink-0')}
                  <span>${esc(s.label)}</span>
                </button>
              `;
            }).join('')}
          </div>
          <div class="wiz-seg-meta">
            <span class="flex items-center gap-1.5 min-w-0 truncate">
              <span class="w-2 h-2 rounded-full shrink-0" style="background:${sub.dot};"></span>
              <span class="truncate">${esc(sub.hint)}</span>
            </span>
          </div>
        </div>

        <div class="space-y-3">
          ${players.map((p, i) => sub.allowNeg ? `
            <div class="wiz-card" style="--p-col:${getPlayerColor(p.name)};">
              <div class="wiz-card-head">
                <div class="flex items-center gap-2.5 min-w-0">
                  ${renderPlayerAvatarHtml(p.name, 'w-7 h-7 text-[10px]')}
                  <span class="font-display text-[14.5px] font-bold text-ink dark:text-white truncate">${esc(p.name)}</span>
                </div>
                <span class="font-mono-num text-[11px] font-semibold text-inkMuted dark:text-white/50" data-tm-run="${i}">Total ${calcs[i].total}</span>
              </div>
              <div class="p-3.5 pt-3">
                <div class="flex items-center gap-2">
                  <button type="button" data-tm="bump" data-idx="${i}" data-key="${sub.key}" data-delta="-5" class="btn-tap wiz-v9-quick is-neg">−5</button>
                  <button type="button" data-tm="bump" data-idx="${i}" data-key="${sub.key}" data-delta="-1" class="btn-tap wiz-v9-btn is-lg">−</button>
                  <input type="number" inputmode="text" data-tm-in="${sub.key}" data-idx="${i}" value="${p[sub.key]}" placeholder="0"
                    class="wiz-v9-input is-hero flex-1 tabular-nums ${p[sub.key] < 0 ? 'is-neg-val' : ''}" />
                  <button type="button" data-tm="bump" data-idx="${i}" data-key="${sub.key}" data-delta="1" class="btn-tap wiz-v9-btn is-lg">+</button>
                  <button type="button" data-tm="bump" data-idx="${i}" data-key="${sub.key}" data-delta="5" class="btn-tap wiz-v9-quick" style="--q-col:${sub.dot};">+5</button>
                </div>
              </div>
            </div>
          ` : `
            <div class="wiz-card" style="--p-col:${getPlayerColor(p.name)};">
              <div class="wiz-card-row">
                <div class="flex items-center gap-3 min-w-0 flex-1">
                  ${renderPlayerAvatarHtml(p.name, 'w-9 h-9 text-[11px]')}
                  <div class="min-w-0">
                    <div class="font-display text-[15px] font-bold text-ink dark:text-white truncate leading-tight">${esc(p.name)}</div>
                    <div class="font-mono-num text-[11px] text-inkMuted dark:text-white/50 mt-0.5" data-tm-run="${i}">Total ${calcs[i].total} pts</div>
                  </div>
                </div>
                <div class="wiz-stepper-v9 shrink-0">
                  <button type="button" data-tm="bump" data-idx="${i}" data-key="${sub.key}" data-delta="-1" class="btn-tap wiz-v9-btn">−</button>
                  <input type="number" inputmode="numeric" data-tm-in="${sub.key}" data-idx="${i}" value="${p[sub.key] || ''}" placeholder="0"
                    class="wiz-v9-input is-inline tabular-nums" />
                  <button type="button" data-tm="bump" data-idx="${i}" data-key="${sub.key}" data-delta="1" class="btn-tap wiz-v9-btn">+</button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else {
    // Paso 5: Final — Clasificación editorial clara + Desempate por M€
    const maxScore = Math.max(...calcs.map((c) => c.total));
    const tiedTop = calcs.map((c, i) => (c.total === maxScore ? i : -1)).filter((i) => i >= 0);
    const hasTopTie = tiedTop.length > 1 && maxScore > 0;
    const maxMcTop = hasTopTie ? Math.max(...tiedTop.map((i) => calcs[i].mc)) : 0;
    const showTieBlock = hasTopTie || Boolean(tfmState.tiebreakOpen);

    const ranked = players.map((p, i) => ({
      idx: i,
      name: p.name,
      calc: calcs[i],
    })).sort((a, b) => (b.calc.total - a.calc.total) || (b.calc.mc - a.calc.mc));

    contentHtml = `
      <div class="space-y-3 anim-in">
        <div class="wiz-board-card">
          <div class="wiz-board-head">
            <span class="font-mono-num text-[10px] font-bold uppercase tracking-[0.11em] text-inkMuted dark:text-white/55">Clasificación Final · Marte</span>
            <span class="font-mono-num text-[10px] font-semibold text-inkMuted dark:text-white/45">Puntos</span>
          </div>
          <div class="wiz-board-list">
            ${ranked.map((row, pos) => {
              const isWin = hasTopTie
                ? (row.calc.total === maxScore && row.calc.mc === maxMcTop)
                : (row.calc.total === maxScore && maxScore > 0);
              const c = row.calc;
              return `
                <div class="wiz-board-row ${isWin ? 'is-leader' : ''}">
                  <div class="flex items-center gap-2.5 min-w-0 flex-1">
                    <span class="wiz-board-rank">
                      ${isWin
                        ? `<span class="star-glyph text-[14px] text-amber-500 leading-none">★</span>`
                        : `<span class="font-mono-num text-[11px] font-bold text-inkMuted/70 dark:text-white/45">#${pos + 1}</span>`}
                    </span>
                    <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${getPlayerColor(row.name)};"></span>
                    <div class="min-w-0 flex-1">
                      <div class="font-display text-[14.5px] ${isWin ? 'font-extrabold text-ink dark:text-white' : 'font-bold text-ink/85 dark:text-white/85'} truncate leading-tight">${esc(row.name)}</div>
                      <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/50 mt-0.5 truncate">
                        VT:${c.tr} · H/R:${c.milestonesPts + c.awardsPts} · Tab:${c.boardPts} · Car:${c.cards}
                      </div>
                      ${renderWizBreakdownBarHtml([
                        { label: 'VT', val: c.tr, color: '#B4451F' },
                        { label: 'Hitos y Premios', val: c.milestonesPts + c.awardsPts, color: '#D97706' },
                        { label: 'Tablero', val: c.boardPts, color: '#16A34A' },
                        { label: 'Cartas', val: Math.max(0, c.cards), color: '#2563EB' },
                      ], Math.max(1, maxScore))}
                    </div>
                  </div>
                  <span class="wiz-board-total tabular-nums ${isWin ? 'is-leader' : ''}">${c.total}</span>
                </div>
              `;
            }).join('')}
          </div>
          <div class="wiz-board-legend font-mono-num">
            <span><i style="background:#B4451F;"></i>VT</span>
            <span><i style="background:#D97706;"></i>Hitos/Prem.</span>
            <span><i style="background:#16A34A;"></i>Tablero</span>
            <span><i style="background:#2563EB;"></i>Cartas</span>
          </div>
        </div>

        ${showTieBlock ? `
          <div class="wiz-card ${hasTopTie ? 'is-tie-card' : ''}" style="--p-col:#D97706;">
            <div class="wiz-card-head">
              <div>
                <div class="font-display text-xs font-bold text-ink dark:text-white">${hasTopTie ? 'Empate en cabeza · M€ sobrantes' : 'M€ sobrantes (desempate)'}</div>
                <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/50">No suma puntos · desempata quien tenga más M€</div>
              </div>
            </div>
            <div class="wiz-card-list">
              ${players.map((p, i) => `
                <div class="wiz-card-subrow">
                  <span class="text-xs font-bold text-ink dark:text-white truncate flex-1">${esc(p.name)}</span>
                  <div class="wiz-num-v9 shrink-0">
                    <button type="button" data-tm="bump" data-idx="${i}" data-key="mc" data-delta="-5" class="btn-tap wiz-v9-btn">−5</button>
                    <input type="number" inputmode="numeric" data-tm-in="mc" data-idx="${i}" value="${p.mc || ''}" placeholder="0" class="wiz-v9-input tabular-nums" />
                    <button type="button" data-tm="bump" data-idx="${i}" data-key="mc" data-delta="5" class="btn-tap wiz-v9-btn">+5</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : `
          <button type="button" data-tm="toggle-tiebreak"
            class="btn-tap w-full py-2.5 px-3 rounded-xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 text-[11px] font-bold text-inkMuted dark:text-white/60">
            + Anotar M€ sobrantes (desempate opcional)
          </button>
        `}
      </div>
    `;
  }

  const isFirst = stepIdx === 0 && subIdx === 0;
  const isLast = stepIdx === TFM_GROUPS.length - 1;
  const nextLabel = getNextLinearLabel(stepIdx, subIdx, TFM_GROUPS);
  const actions = [
    {
      label: isFirst ? 'Cerrar' : '← Anterior',
      keepOpen: !isFirst,
      onClick: () => {
        if (!isFirst && advanceLinearWizard(tfmState, TFM_GROUPS, -1)) {
          tapHaptic(5);
          renderTfmModal(0);
        }
      },
    },
    isLast
      ? {
          label: 'Pasar totales al registro',
          className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
          onClick: () => applyTfmToDraft(),
        }
      : {
          label: `Siguiente: ${nextLabel} →`,
          className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white',
          style: 'background:#B4451F;',
          keepOpen: true,
          onClick: () => {
            if (advanceLinearWizard(tfmState, TFM_GROUPS, 1)) {
              tapHaptic(6);
              renderTfmModal(0);
            }
          },
        },
  ];

  openCalcModal({
    kind: 'tfm',
    resetScroll: restoreY === 0,
    syncActions: true,
    title: 'Terraforming Mars',
    subtitle: stepIdx === 4 ? 'Resumen final y desempate' : (group.subs.length > 1 ? `${group.label} · ${sub.label}` : sub.hint),
    bodyHtml: `<div>${dockHtml}${contentHtml}</div>`,
    actions,
    onSwipeStep: (delta) => {
      if (advanceLinearWizard(tfmState, TFM_GROUPS, delta)) {
        tapHaptic(6);
        renderTfmModal(0);
      }
    },
  });

  const bodyEl = document.getElementById('modal-body');
  bodyEl.onclick = (e) => {
    const el = e.target.closest('[data-tm]');
    if (!el) return;
    tapHaptic(6);
    const act = el.dataset.tm;
    if (act === 'step-tab') {
      tfmState.stepIdx = Number(el.dataset.idx) || 0;
      tfmState.subIdx = 0;
      renderTfmModal(0);
    } else if (act === 'sub-tab') {
      tfmState.subIdx = Number(el.dataset.val) || 0;
      renderTfmModal(0);
    } else if (act === 'bump') {
      const i = Number(el.dataset.idx);
      const k = el.dataset.key;
      const d = Number(el.dataset.delta);
      const next = (Number(tfmState.players[i][k]) || 0) + d;
      tfmState.players[i][k] = k === 'cards' ? next : Math.max(0, next);
      renderTfmModal();
    } else if (act === 'set-milestone') {
      const slot = Number(el.dataset.slot);
      const owner = Number(el.dataset.owner);
      tfmState.milestoneOwners[slot] = tfmState.milestoneOwners[slot] === owner ? -1 : owner;
      renderTfmModal();
    } else if (act === 'set-award') {
      const i = Number(el.dataset.idx);
      const rk = Number(el.dataset.rank) || 0;
      const aTab = TFM_GROUPS[2].subs[tfmState.subIdx].aIdx;
      tfmState.awards[aTab][i] = tfmState.awards[aTab][i] === rk ? 0 : rk;
      renderTfmModal();
    } else if (act === 'toggle-tiebreak') {
      tfmState.tiebreakOpen = !tfmState.tiebreakOpen;
      renderTfmModal();
    } else if (act === 'reset-all') {
      tfmState = null;
      openTfmScorer();
    }
  };

  bodyEl.querySelectorAll('[data-tm-in]').forEach((inp) => {
    inp.addEventListener('input', (e) => {
      const i = Number(e.target.dataset.idx);
      const k = e.target.dataset.tmIn;
      const num = Number(e.target.value);
      if (!isNaN(num)) {
        tfmState.players[i][k] = k === 'cards' ? num : Math.max(0, num);
        if (k === 'cards') e.target.classList.toggle('is-neg-val', num < 0);
      }
      const { calcs: upd } = calcTfmAll(tfmState);
      syncWizLiveBoardDom(upd.map((c) => c.total));
      const runEl = bodyEl.querySelector(`[data-tm-run="${i}"]`);
      if (runEl) runEl.textContent = `Total ${upd[i].total}${stepIdx === 0 || (stepIdx === 3 && sub.allowNeg) ? '' : ' pts'}`;
    });
  });
}

// -------------------------------------------------------------------------
// MARCADOR EN VIVO: TICKET TO RIDE: EUROPA v1.3 (3 PESTAÑAS · 2×2 + ANCHO COMPLETO + FINAL SEGMENTADO)
// -------------------------------------------------------------------------
const TTR_TABS = [
  { id: 'routes',  label: 'Recorridos' },
  { id: 'extras',  label: 'Extras' },
  { id: 'summary', label: 'Final' },
];

function openTtrScorer() {
  if (!ttrState) hydrateCalculatorFromDraft('ttr');
  const names = draft.players.map((p, i) => p.name.trim() || `Jugador ${i + 1}`);
  const makePlayer = (name) => ({
    name, r1: 0, r2: 0, r3: 0, r4: 0, r6: 0, r8: 0,
    stationsLeft: 3, tickets: [], longestRoute: false,
  });
  if (!ttrState || !Array.isArray(ttrState.players) || ttrState.players.length !== names.length) {
    ttrState = { activeIdx: 0, tabIdx: 0, ticketMode: 'ok', players: names.map(makePlayer) };
  } else {
    ttrState.tabIdx = Math.max(0, Math.min(2, Number(ttrState.tabIdx) || 0));
    ttrState.activeIdx = Math.max(0, Math.min(names.length - 1, Number(ttrState.activeIdx) || 0));
    ttrState.players.forEach((p, i) => { p.name = names[i]; });
  }
  renderTtrModal(0);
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

function applyTtrToDraft() {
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
    tieNote: `Billetes compl.: ${calcs[idx].ticketsCompleted} · Estaciones: ${p.stationsLeft}${p.longestRoute ? ' · Expreso' : ''}`,
  }));

  calcs.forEach((c, idx) => {
    if (draft.players[idx]) draft.players[idx].score = String(c.total);
  });

  const maxScore = Math.max(...calcs.map((c) => c.total));
  const tied = calcs.map((c, idx) => (c.total === maxScore ? idx : -1)).filter((i) => i >= 0);
  if (tied.length > 1) {
    const tk = (i) => calcs[i].ticketsCompleted * 1000 + (ttrState.players[i].stationsLeft || 0) * 10 + (ttrState.players[i].longestRoute ? 1 : 0);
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
}

function renderTtrModal(restoreY = null) {
  const tabIdx = Math.max(0, Math.min(2, Number(ttrState.tabIdx) || 0));
  ttrState.tabIdx = tabIdx;
  const pl = ttrState.players[ttrState.activeIdx];
  const allCalcs = ttrState.players.map(calcTtrPlayer);
  const cur = allCalcs[ttrState.activeIdx];
  const trainsPct = Math.min(100, Math.round((cur.trainsUsed / 45) * 100));

  const totals = allCalcs.map((c) => c.total);
  const maxVal = totals.length > 0 ? Math.max(...totals) : 0;
  const minVal = totals.length > 0 ? Math.min(...totals) : 0;
  const soleLeader = totals.length > 1 && maxVal > minVal && totals.filter((v) => v === maxVal).length === 1;

  // Selector compacto de jugadores + botón de reinicio arriba
  const dockPlayersHtml = `
    <div class="wiz-live-row">
      <div class="wiz-live-scroll no-scrollbar flex-1">
        ${ttrState.players.map((p, i) => {
          const isSel = tabIdx < 2 && i === ttrState.activeIdx;
          const isLead = soleLeader && allCalcs[i].total === maxVal;
          return `
            <button type="button" data-tr="player" data-idx="${i}"
              class="btn-tap wiz-live-chip ttr-p-chip ${isSel ? 'is-selected' : (isLead ? 'is-leader' : '')}">
              <span class="w-2 h-2 rounded-full shrink-0" style="background:${isSel ? '#FFFFFF' : getPlayerColor(p.name)};"></span>
              <span class="wiz-live-name">${esc(p.name)}</span>
              <strong class="font-mono-num wiz-live-val">${allCalcs[i].total}</strong>
            </button>
          `;
        }).join('')}
      </div>
      <button type="button" data-tr="reset-all" class="btn-tap wiz-dark-ico shrink-0" title="Reiniciar Ticket to Ride" aria-label="Reiniciar">
        <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
      </button>
    </div>
  `;

  const tabDone = [
    ttrState.players.some((p) => (p.r1 + p.r2 + p.r3 + p.r4 + p.r6 + p.r8) > 0),
    ttrState.players.some((p) => p.tickets.length > 0 || p.longestRoute || p.stationsLeft !== 3),
    false,
  ];

  const dockHtml = `
    <div class="calc-sticky-dock">
      ${dockPlayersHtml}
      <div class="wiz-tabs-bar is-3" role="tablist">
        ${TTR_TABS.map((t, idx) => `
          <button type="button" data-tr="tab" data-idx="${idx}" role="tab" aria-selected="${idx === tabIdx ? 'true' : 'false'}"
            class="btn-tap wiz-tab-btn ${idx === tabIdx ? 'is-active' : ''} ${tabDone[idx] ? 'is-done' : ''}">
            <span>${t.label}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;

  let contentHtml = '';

  if (tabIdx === 0) {
    // Pestaña 1: Recorridos — 1–4 vagones en cuadrícula 2×2 + 6–8 vagones a ancho completo
    const shortRoutes = [
      { k: 'r1', len: 1, pts: 1 },
      { k: 'r2', len: 2, pts: 2 },
      { k: 'r3', len: 3, pts: 4 },
      { k: 'r4', len: 4, pts: 7 },
    ];
    const longRoutes = [
      { k: 'r6', len: 6, pts: 15 },
      { k: 'r8', len: 8, pts: 21 },
    ];

    contentHtml = `
      <div class="space-y-3 anim-in">
        <!-- Cabecera de vagones usados del jugador activo -->
        <div class="wiz-card" style="--p-col:${getPlayerColor(pl.name)};">
          <div class="p-3 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0">
                ${renderPlayerAvatarHtml(pl.name, 'w-6 h-6 text-[9px] shrink-0')}
                <span class="font-display text-xs font-extrabold text-ink dark:text-white truncate">${esc(pl.name)} · Recorridos</span>
              </div>
              <span class="font-mono-num px-2 py-0.5 rounded-lg bg-amber-500/14 text-amber-800 dark:text-amber-300 text-xs font-extrabold tabular-nums shrink-0">${cur.routesPts} pts</span>
            </div>
            <div class="flex items-center gap-2">
              <div class="flex-1 h-1.5 rounded-full bg-black/[0.07] dark:bg-white/10 overflow-hidden">
                <div class="h-full rounded-full transition-all duration-300 ${cur.trainsUsed > 45 ? 'bg-coralBrand' : 'bg-[#C27803]'}" style="width:${trainsPct}%;"></div>
              </div>
              <span class="font-mono-num text-[10px] font-bold ${cur.trainsUsed > 45 ? 'text-coralBrand' : 'text-inkMuted dark:text-white/55'} tabular-nums shrink-0">${cur.trainsUsed}/45 vag.</span>
            </div>
          </div>
        </div>

        <!-- Cuadrícula 2×2 para recorridos cortos (1, 2, 3 y 4 vagones) -->
        <div class="grid grid-cols-2 gap-2">
          ${shortRoutes.map((r) => {
            const qty = pl[r.k] || 0;
            const rowPts = qty * r.pts;
            return `
              <div class="ttr-route-card ${qty > 0 ? 'is-active' : ''}">
                <div class="flex items-center justify-between gap-1">
                  <span class="font-display text-xs font-extrabold text-ink dark:text-white">${r.len} ${r.len === 1 ? 'vagón' : 'vag.'}</span>
                  <span class="font-mono-num text-[10px] font-bold ${rowPts > 0 ? 'text-amber-700 dark:text-amber-300' : 'text-inkMuted dark:text-white/50'}">
                    ${rowPts > 0 ? `+${rowPts}` : `${r.pts}p`}
                  </span>
                </div>
                <div class="py-1 flex items-center overflow-hidden">${ttrTrainTrackSvg(r.len)}</div>
                <div class="wiz-stepper-v9 is-compact w-full justify-between">
                  <button type="button" data-tr="step" data-key="${r.k}" data-delta="-1" class="btn-tap wiz-v9-btn" aria-label="Restar">−</button>
                  <span class="wiz-v9-val tabular-nums ${qty > 0 ? 'is-set' : ''}">${qty}</span>
                  <button type="button" data-tr="step" data-key="${r.k}" data-delta="1" class="btn-tap wiz-v9-btn" aria-label="Sumar">+</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <!-- Ancho completo para recorridos largos (6 y 8 vagones) -->
        <div class="space-y-2">
          ${longRoutes.map((r) => {
            const qty = pl[r.k] || 0;
            const rowPts = qty * r.pts;
            return `
              <div class="ttr-route-card is-wide ${qty > 0 ? 'is-active' : ''}">
                <div class="min-w-0 flex-1 space-y-1">
                  <div class="flex items-center overflow-hidden">${ttrTrainTrackSvg(r.len)}</div>
                  <div class="flex items-center gap-1.5 text-[10.5px] tabular-nums">
                    <span class="font-display font-extrabold text-ink dark:text-white">${r.len} vagones</span>
                    <span class="font-mono-num text-inkMuted dark:text-white/55">· ${r.pts} pts</span>
                    ${rowPts > 0 ? `<span class="font-mono-num px-1.5 py-0.5 rounded bg-amber-500/14 text-amber-800 dark:text-amber-300 font-extrabold text-[9.5px]">+${rowPts}</span>` : ''}
                  </div>
                </div>
                <div class="wiz-stepper-v9 is-compact shrink-0">
                  <button type="button" data-tr="step" data-key="${r.k}" data-delta="-1" class="btn-tap wiz-v9-btn" aria-label="Restar">−</button>
                  <span class="wiz-v9-val tabular-nums ${qty > 0 ? 'is-set' : ''}">${qty}</span>
                  <button type="button" data-tr="step" data-key="${r.k}" data-delta="1" class="btn-tap wiz-v9-btn" aria-label="Sumar">+</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  } else if (tabIdx === 1) {
    // Pestaña 2: Extras (Estaciones, Expreso Europeo y Billetes de destino)
    const ticketPresets = [5, 6, 7, 8, 9, 10, 11, 12, 13, 20, 21];

    contentHtml = `
      <div class="space-y-3 anim-in">
        <!-- Estaciones y Expreso Europeo -->
        <div class="wiz-card" style="--p-col:${getPlayerColor(pl.name)};">
          <div class="p-3.5 space-y-3">
            <div class="flex items-center justify-between gap-2">
              <div>
                <div class="font-display text-xs font-extrabold text-ink dark:text-white">Estaciones sin usar · ${esc(pl.name)}</div>
                <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/55 mt-0.5">4 pts c/u · ahora: +${cur.stationsPts} pts</div>
              </div>
              <div class="grid grid-cols-4 gap-1 shrink-0">
                ${[0, 1, 2, 3].map((n) => `
                  <button type="button" data-tr="set-stations" data-val="${n}"
                    class="btn-tap w-8 h-8 rounded-lg font-mono-num text-xs font-extrabold border ${pl.stationsLeft === n ? 'bg-[#C27803] text-white border-[#C27803]' : 'bg-canvas dark:bg-surfaceDark text-ink dark:text-white/80 border-black/[0.08] dark:border-white/10'}">${n}</button>
                `).join('')}
              </div>
            </div>

            <button type="button" data-tr="toggle-longest"
              class="btn-tap w-full py-2.5 px-3 rounded-xl text-xs font-extrabold border flex items-center justify-between ${pl.longestRoute ? 'bg-emeraldBrand text-white border-emeraldBrand' : 'bg-canvas dark:bg-surfaceDark text-ink dark:text-white/80 border-black/[0.08] dark:border-white/10'}">
              <span>Expreso Europeo (ruta más larga)</span>
              <span class="font-mono-num">${pl.longestRoute ? '✓ +10' : '+10 pts'}</span>
            </button>
          </div>
        </div>

        <!-- Billetes de destino -->
        <div class="wiz-card" style="--p-col:#C27803;">
          <div class="p-3.5 space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <div class="font-display text-xs font-extrabold text-ink dark:text-white">Billetes de destino</div>
              <span class="font-mono-num px-2 py-0.5 rounded-lg text-xs font-extrabold tabular-nums ${cur.ticketsPts >= 0 ? 'bg-emeraldBrand/14 text-emeraldBrand dark:text-emerald-300' : 'bg-coralBrand/14 text-coralBrand'}">${cur.ticketsPts >= 0 ? '+' : ''}${cur.ticketsPts} pts</span>
            </div>

            <div class="grid grid-cols-2 gap-1.5">
              <button type="button" data-tr="ticket-mode" data-val="ok"
                class="btn-tap py-1.5 rounded-xl text-xs font-extrabold border ${ttrState.ticketMode === 'ok' ? 'bg-emeraldBrand text-white border-emeraldBrand' : 'bg-canvas dark:bg-surfaceDark text-inkMuted border-black/[0.08] dark:border-white/10'}">
                ✓ Completado (+)
              </button>
              <button type="button" data-tr="ticket-mode" data-val="fail"
                class="btn-tap py-1.5 rounded-xl text-xs font-extrabold border ${ttrState.ticketMode === 'fail' ? 'bg-coralBrand text-white border-coralBrand' : 'bg-canvas dark:bg-surfaceDark text-inkMuted border-black/[0.08] dark:border-white/10'}">
                ✕ No completado (−)
              </button>
            </div>

            <div class="flex flex-wrap gap-1.5">
              ${ticketPresets.map((v) => `
                <button type="button" data-tr="add-ticket" data-val="${v}"
                  class="btn-tap px-2.5 h-8 rounded-lg font-mono-num text-xs font-extrabold tabular-nums border ${ttrState.ticketMode === 'ok' ? 'bg-emeraldBrand/10 text-emeraldBrand dark:text-emerald-300 border-emeraldBrand/25' : 'bg-coralBrand/10 text-coralBrand border-coralBrand/25'}">
                  ${ttrState.ticketMode === 'ok' ? '+' : '−'}${v}
                </button>
              `).join('')}
            </div>

            <div class="flex items-center gap-1.5 pt-0.5">
              <input id="ttr-custom-ticket" type="number" inputmode="numeric" min="1" max="50" placeholder="Otro billete (ej. 14–19)..."
                class="flex-1 min-w-0 h-8 input-pro rounded-lg px-2.5 font-mono-num text-xs font-bold text-ink dark:text-white outline-none" />
              <button type="button" data-tr="add-ticket-custom"
                class="btn-tap px-3 h-8 rounded-lg text-xs font-extrabold border shrink-0 ${ttrState.ticketMode === 'ok' ? 'bg-emeraldBrand/14 text-emeraldBrand dark:text-emerald-300 border-emeraldBrand/25' : 'bg-coralBrand/14 text-coralBrand border-coralBrand/25'}">
                ${ttrState.ticketMode === 'ok' ? '+ Sumar' : '− Restar'}
              </button>
            </div>

            <div class="flex items-center justify-between gap-2 pt-1 text-[11px]">
              <div class="min-w-0 truncate text-inkMuted dark:text-white/60">
                ${pl.tickets.length > 0
                  ? `Billetes: <strong class="font-mono-num text-ink dark:text-white tabular-nums">${pl.tickets.map((t) => `${t.ok ? '+' : '−'}${t.val}`).join(' · ')}</strong>`
                  : 'Toca el valor de cada billete para sumarlo o restarlo'}
              </div>
              ${pl.tickets.length > 0 ? `<button type="button" data-tr="undo-ticket" class="btn-tap text-coralBrand font-bold shrink-0">Deshacer</button>` : ''}
            </div>
          </div>
        </div>
      </div>
    `;
  } else {
    // Pestaña 3: Final — Clasificación editorial + barra segmentada por categoría
    const maxScore = Math.max(1, ...allCalcs.map((c) => c.total));
    const tk = (i) => allCalcs[i].ticketsCompleted * 1000 + (ttrState.players[i].stationsLeft || 0) * 10 + (ttrState.players[i].longestRoute ? 1 : 0);
    const ranked = ttrState.players.map((p, i) => ({
      idx: i,
      name: p.name,
      calc: allCalcs[i],
      stationsLeft: p.stationsLeft,
      tie: tk(i),
    })).sort((a, b) => (b.calc.total - a.calc.total) || (b.tie - a.tie));

    const topTotal = ranked[0]?.calc.total || 0;
    const topTie = ranked[0]?.tie || 0;

    contentHtml = `
      <div class="space-y-3 anim-in">
        <div class="wiz-board-card">
          <div class="wiz-board-head">
            <span class="font-mono-num text-[10px] font-bold uppercase tracking-[0.11em] text-inkMuted dark:text-white/55">Clasificación Final · Europa</span>
            <span class="font-mono-num text-[10px] font-semibold text-inkMuted dark:text-white/45">Puntos</span>
          </div>
          <div class="wiz-board-list">
            ${ranked.map((row, pos) => {
              const c = row.calc;
              const isWin = c.total === topTotal && row.tie === topTie && topTotal > 0;
              return `
                <div class="wiz-board-row ${isWin ? 'is-leader' : ''}">
                  <div class="flex items-center gap-2.5 min-w-0 flex-1">
                    <span class="wiz-board-rank">
                      ${isWin
                        ? `<span class="star-glyph text-[14px] text-amber-500 leading-none">★</span>`
                        : `<span class="font-mono-num text-[11px] font-bold text-inkMuted/70 dark:text-white/45">#${pos + 1}</span>`}
                    </span>
                    <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${getPlayerColor(row.name)};"></span>
                    <div class="min-w-0 flex-1">
                      <div class="font-display text-[14.5px] ${isWin ? 'font-extrabold text-ink dark:text-white' : 'font-bold text-ink/85 dark:text-white/85'} truncate leading-tight">${esc(row.name)}</div>
                      <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/50 mt-0.5 truncate">
                        Rec:${c.routesPts} · Est:${c.stationsPts} · Bil:${c.ticketsPts >= 0 ? `+${c.ticketsPts}` : c.ticketsPts}${c.longestPts ? ' · Exp:+10' : ''}
                      </div>
                      ${renderWizBreakdownBarHtml([
                        { label: 'Recorridos', val: c.routesPts, color: '#C27803' },
                        { label: 'Estaciones', val: c.stationsPts, color: '#0891B2' },
                        { label: 'Billetes', val: Math.max(0, c.ticketsPts), color: '#10B981' },
                        { label: 'Expreso', val: c.longestPts, color: '#7C3AED' },
                      ], maxScore)}
                    </div>
                  </div>
                  <span class="wiz-board-total tabular-nums ${isWin ? 'is-leader' : ''}">${c.total}</span>
                </div>
              `;
            }).join('')}
          </div>
          <div class="wiz-board-legend font-mono-num">
            <span><i style="background:#C27803;"></i>Recorridos</span>
            <span><i style="background:#0891B2;"></i>Estaciones</span>
            <span><i style="background:#10B981;"></i>Billetes</span>
            <span><i style="background:#7C3AED;"></i>Expreso</span>
          </div>
        </div>
      </div>
    `;
  }

  const actions = [
    {
      label: tabIdx === 0 ? 'Cerrar' : `← ${TTR_TABS[tabIdx - 1].label}`,
      keepOpen: tabIdx > 0,
      onClick: () => {
        if (tabIdx > 0) {
          ttrState.tabIdx = tabIdx - 1;
          tapHaptic(5);
          renderTtrModal(0);
        }
      },
    },
    tabIdx < 2
      ? {
          label: `Siguiente: ${TTR_TABS[tabIdx + 1].label} →`,
          className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white',
          style: 'background:#C27803;',
          keepOpen: true,
          onClick: () => {
            ttrState.tabIdx = tabIdx + 1;
            tapHaptic(6);
            renderTtrModal(0);
          },
        }
      : {
          label: 'Pasar totales al registro',
          className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
          onClick: () => applyTtrToDraft(),
        },
  ];

  openCalcModal({
    kind: 'ttr',
    resetScroll: restoreY === 0,
    syncActions: true,
    title: 'Ticket to Ride: Europa',
    subtitle: tabIdx === 2 ? 'Resumen final y desempate' : `${TTR_TABS[tabIdx].label} · ${pl.name}`,
    bodyHtml: `<div>${dockHtml}${contentHtml}</div>`,
    actions,
    onSwipeStep: (delta) => {
      const nextT = Math.max(0, Math.min(2, tabIdx + delta));
      if (nextT !== tabIdx) {
        ttrState.tabIdx = nextT;
        tapHaptic(6);
        renderTtrModal(0);
      }
    },
  });

  document.getElementById('modal-body').onclick = (e) => {
    const el = e.target.closest('[data-tr]');
    if (!el) return;
    tapHaptic(6);
    const act = el.dataset.tr;
    const p = ttrState.players[ttrState.activeIdx];
    if (act === 'tab') {
      ttrState.tabIdx = Number(el.dataset.idx) || 0;
      renderTtrModal(0);
    } else if (act === 'player') {
      ttrState.activeIdx = Number(el.dataset.idx) || 0;
      if (ttrState.tabIdx === 2) ttrState.tabIdx = 0;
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
    } else if (act === 'add-ticket-custom') {
      const inp = document.getElementById('ttr-custom-ticket');
      const v = Math.max(0, Math.min(50, Number(inp?.value) || 0));
      if (v > 0) {
        p.tickets.push({ val: v, ok: ttrState.ticketMode === 'ok' });
        renderTtrModal();
      } else if (inp) {
        inp.focus();
      }
    } else if (act === 'undo-ticket') {
      p.tickets.pop();
      renderTtrModal();
    } else if (act === 'reset-all') {
      ttrState = null;
      openTtrScorer();
    }
  };

  const ttrCustomInp = document.getElementById('ttr-custom-ticket');
  if (ttrCustomInp) {
    ttrCustomInp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const v = Math.max(0, Math.min(50, Number(ttrCustomInp.value) || 0));
        if (v > 0) {
          ttrState.players[ttrState.activeIdx].tickets.push({ val: v, ok: ttrState.ticketMode === 'ok' });
          tapHaptic(6);
          renderTtrModal();
        }
      }
    });
  }
}

// -------------------------------------------------------------------------
// MARCADOR EN VIVO: PROPOLIS v1.0 (4 PESTAÑAS · RECURSOS, GREMIOS, CARTAS Y DESEMPATE OFICIAL)
// -------------------------------------------------------------------------

const PROPOLIS_TABS = [
  { id: 'board',   label: 'Tablero' },
  { id: 'guilds',  label: 'Gremios' },
  { id: 'cards',   label: 'Cartas' },
  { id: 'summary', label: 'Final' },
];

const PROPOLIS_RESOURCES = [
  { key: 'yellow', label: 'Amarillo', short: 'Ama', color: '#CA8A04', bg: '#FEF08A', stroke: '#A16207' },
  { key: 'orange', label: 'Naranja',  short: 'Nar', color: '#EA580C', bg: '#FED7AA', stroke: '#C2410C' },
  { key: 'blue',   label: 'Azul',     short: 'Azu', color: '#0284C7', bg: '#BAE6FD', stroke: '#0369A1' },
  { key: 'pink',   label: 'Rosa',     short: 'Ros', color: '#DB2777', bg: '#FBCFE8', stroke: '#BE185D' },
  { key: 'purple', label: 'Morado',   short: 'Mor', color: '#7C3AED', bg: '#DDD6FE', stroke: '#6D28D9' },
  { key: 'wild',   label: 'Comodín',  short: 'Com', color: '#D97706', bg: '#FDE68A', stroke: '#92400E', isWild: true },
];

const PROPOLIS_COLOR_RES = PROPOLIS_RESOURCES.filter((r) => !r.isWild);

const PROPOLIS_GUILDS = [
  { key: 'a',    letter: 'A', label: 'Gremio A', color: '#D97706', bg: 'rgba(217,119,6,0.14)' },
  { key: 'b',    letter: 'B', label: 'Gremio B', color: '#2563EB', bg: 'rgba(37,99,235,0.14)' },
  { key: 'c',    letter: 'C', label: 'Gremio C', color: '#059669', bg: 'rgba(5,150,105,0.14)' },
  { key: 'd',    letter: 'D', label: 'Gremio D', color: '#7C3AED', bg: 'rgba(124,58,237,0.14)' },
  { key: 'wild', letter: '★', label: 'Comodín (Palacio)', color: '#B45309', bg: 'rgba(245,158,11,0.18)', isWild: true },
];

const PROPOLIS_GUILD_SINGLES = [
  { key: 'a', label: 'A', letters: ['a'], ptsEach: 1, color: '#D97706' },
  { key: 'b', label: 'B', letters: ['b'], ptsEach: 1, color: '#2563EB' },
  { key: 'c', label: 'C', letters: ['c'], ptsEach: 1, color: '#059669' },
  { key: 'd', label: 'D', letters: ['d'], ptsEach: 1, color: '#7C3AED' },
];

const PROPOLIS_GUILD_PAIRS = [
  { key: 'ab', label: 'A/B', letters: ['a', 'b'], ptsEach: 2 },
  { key: 'ac', label: 'A/C', letters: ['a', 'c'], ptsEach: 2 },
  { key: 'ad', label: 'A/D', letters: ['a', 'd'], ptsEach: 2 },
  { key: 'bc', label: 'B/C', letters: ['b', 'c'], ptsEach: 2 },
  { key: 'bd', label: 'B/D', letters: ['b', 'd'], ptsEach: 2 },
  { key: 'cd', label: 'C/D', letters: ['c', 'd'], ptsEach: 2 },
];

function propolisResHexSvg(key, sizeCls = 'w-5 h-5') {
  const r = PROPOLIS_RESOURCES.find((x) => x.key === key) || PROPOLIS_RESOURCES[0];
  if (key === 'wild') {
    const uid = 'prw_' + Math.floor(Math.random() * 1e6);
    return `<svg class="${sizeCls} shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id="${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FACC15"/>
          <stop offset="35%" stop-color="#FB7185"/>
          <stop offset="70%" stop-color="#38BDF8"/>
          <stop offset="100%" stop-color="#A855F7"/>
        </linearGradient>
      </defs>
      <polygon points="12,2 20.5,7 20.5,17 12,22 3.5,17 3.5,7" fill="url(#${uid})" stroke="#92400E" stroke-width="1.3" stroke-linejoin="round"/>
      <polygon points="12,6.5 16.5,12 12,17.5 7.5,12" fill="#FFFFFF" fill-opacity="0.82"/>
    </svg>`;
  }
  const innerGlyph = {
    yellow: `<circle cx="12" cy="12" r="3.2" fill="#FFFFFF" opacity="0.92"/><circle cx="12" cy="12" r="1.4" fill="${r.stroke}"/>`,
    orange: `<circle cx="9.6" cy="10.8" r="2.1" fill="#FFFFFF" opacity="0.9"/><circle cx="14.4" cy="10.8" r="2.1" fill="#FFFFFF" opacity="0.9"/><circle cx="12" cy="14.6" r="2.1" fill="#FFFFFF" opacity="0.9"/>`,
    blue:   `<path d="M12 7.2c-2.2 2.8-3.4 4.5-3.4 6.2a3.4 3.4 0 0 0 6.8 0c0-1.7-1.2-3.4-3.4-6.2Z" fill="#FFFFFF" opacity="0.92"/>`,
    pink:   `<circle cx="12" cy="9.2" r="1.7" fill="#FFFFFF" opacity="0.9"/><circle cx="14.6" cy="11.4" r="1.7" fill="#FFFFFF" opacity="0.9"/><circle cx="13.6" cy="14.5" r="1.7" fill="#FFFFFF" opacity="0.9"/><circle cx="10.4" cy="14.5" r="1.7" fill="#FFFFFF" opacity="0.9"/><circle cx="9.4" cy="11.4" r="1.7" fill="#FFFFFF" opacity="0.9"/>`,
    purple: `<path d="M12 7.2v9.6M9.6 9.8l2.4 2 2.4-2M9.6 13.4l2.4 2 2.4-2" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
  };
  return `<svg class="${sizeCls} shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <polygon points="12,2 20.5,7 20.5,17 12,22 3.5,17 3.5,7" fill="${r.color}" stroke="${r.stroke}" stroke-width="1.2" stroke-linejoin="round"/>
    ${innerGlyph[key] || ''}
  </svg>`;
}

function propolisBannerBadgeHtml(gMeta, size = 'md') {
  const boxCls = size === 'sm' ? 'w-6 h-6 text-[11px] rounded-md' : 'w-7 h-7 text-xs rounded-lg';
  if (gMeta.isWild) {
    return `<span class="${boxCls} inline-flex items-center justify-center font-display font-extrabold text-amber-300 shrink-0" style="background:linear-gradient(135deg,#132620,#0A1210); border:1px solid rgba(251,191,36,0.5);">★</span>`;
  }
  return `<span class="${boxCls} inline-flex items-center justify-center font-display font-extrabold text-white shrink-0" style="background:${gMeta.color};">${gMeta.letter}</span>`;
}

// Micro-insignia verde fiel a las cartas de puntuación del manual de Propolis (① / ⬡⬡ y ①/A, ②/AB, ④/ABCD)
function propolisGreenResBadgeHtml(resKey) {
  return `
    <span class="inline-flex items-center gap-1 px-1.5 py-1 rounded-lg shrink-0"
      style="background:#15803D; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.22);" aria-hidden="true">
      <span class="w-4 h-4 rounded-full bg-white font-mono-num text-[10px] font-extrabold inline-flex items-center justify-center leading-none" style="color:#15803D;">1</span>
      <span class="text-white/80 font-mono-num text-[10px] font-bold leading-none">/</span>
      <span class="inline-flex items-center" style="margin-left:-1px;">
        ${propolisResHexSvg(resKey, 'w-3.5 h-3.5')}
        <span style="margin-left:-3px;">${propolisResHexSvg(resKey, 'w-3.5 h-3.5')}</span>
      </span>
    </span>
  `;
}

function propolisGreenGuildBadgeHtml(ptsEach, lettersText) {
  return `
    <span class="inline-flex items-center gap-1 px-1.5 py-1 rounded-lg shrink-0"
      style="background:#15803D; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.22);" aria-hidden="true">
      <span class="w-4 h-4 rounded-full bg-white font-mono-num text-[10px] font-extrabold inline-flex items-center justify-center leading-none" style="color:#15803D;">${ptsEach}</span>
      <span class="text-white/80 font-mono-num text-[10px] font-bold leading-none">/</span>
      <span class="px-1 py-0.5 rounded bg-white font-mono-num text-[9.5px] font-extrabold leading-none" style="color:#14532D; letter-spacing:-0.02em;">${esc(lettersText)}</span>
    </span>
  `;
}

function makeEmptyPropolisPlayer(name) {
  return {
    name,
    unused: { yellow: 0, orange: 0, blue: 0, pink: 0, purple: 0, wild: 0 },
    perm:   { yellow: 0, orange: 0, blue: 0, pink: 0, purple: 0, wild: 0 },
    guilds: { a: 0, b: 0, c: 0, d: 0, wild: 0 },
    fixedCards: [],
    fixedAdj: 0,
    resCards: { yellow: 0, orange: 0, blue: 0, pink: 0, purple: 0 },
    guildCards: { a: 0, b: 0, c: 0, d: 0, ab: 0, ac: 0, ad: 0, bc: 0, bd: 0, cd: 0, abcd: 0 },
  };
}

function normalizePropolisPlayer(raw, fallbackName) {
  const base = makeEmptyPropolisPlayer(fallbackName || raw?.name || 'Jugador');
  if (!raw || typeof raw !== 'object') return base;
  PROPOLIS_RESOURCES.forEach((r) => {
    base.unused[r.key] = Math.max(0, Number(raw.unused?.[r.key]) || 0);
    base.perm[r.key] = Math.max(0, Number(raw.perm?.[r.key]) || 0);
  });
  PROPOLIS_GUILDS.forEach((g) => {
    base.guilds[g.key] = Math.max(0, Number(raw.guilds?.[g.key]) || 0);
  });
  base.fixedCards = Array.isArray(raw.fixedCards) ? raw.fixedCards.map((v) => Math.max(0, Number(v) || 0)).filter((v) => v > 0) : [];
  base.fixedAdj = Number(raw.fixedAdj) || 0;
  PROPOLIS_COLOR_RES.forEach((r) => {
    base.resCards[r.key] = Math.max(0, Number(raw.resCards?.[r.key]) || 0);
  });
  Object.keys(base.guildCards).forEach((k) => {
    base.guildCards[k] = Math.max(0, Number(raw.guildCards?.[k]) || 0);
  });
  return base;
}

// Máximo número de sets completos dados los contadores de letras y los comodines de Palacio
function calcPropolisMaxGuildSets(counts, wilds) {
  const w = Math.max(0, Number(wilds) || 0);
  let k = 0;
  while (k < 50) {
    const next = k + 1;
    let need = 0;
    for (let i = 0; i < counts.length; i++) {
      const c = Math.max(0, Number(counts[i]) || 0);
      if (c < next) need += (next - c);
    }
    if (need <= w) k = next;
    else break;
  }
  return k;
}

function calcPropolisPlayer(p) {
  const u = p.unused || {};
  const perm = p.perm || {};
  const g = p.guilds || {};

  const unusedTotal = PROPOLIS_RESOURCES.reduce((s, r) => s + (Number(u[r.key]) || 0), 0);
  const unusedWild = Number(u.wild) || 0;
  const unusedPts = Math.floor(unusedTotal / 5);

  const wildTotalRes = (Number(perm.wild) || 0) + unusedWild;

  const fixedSum = (p.fixedCards || []).reduce((a, b) => a + (Number(b) || 0), 0);
  const fixedPts = Math.max(0, fixedSum + (Number(p.fixedAdj) || 0));

  // Cartas de recursos: cada carta cuenta (perm color + sobr color + comodines totales) / 2 redondeado abajo
  const resUnit = {};
  const resPool = {};
  let resPts = 0;
  PROPOLIS_COLOR_RES.forEach((r) => {
    const pool = (Number(perm[r.key]) || 0) + (Number(u[r.key]) || 0) + wildTotalRes;
    const perCard = Math.floor(pool / 2);
    const qty = Number(p.resCards?.[r.key]) || 0;
    resPool[r.key] = pool;
    resUnit[r.key] = perCard;
    resPts += qty * perCard;
  });

  // Cartas de gremio: cada carta puntúa de forma independiente aprovechando comodines de Palacio
  const gWild = Number(g.wild) || 0;
  const guildSets = {};
  const guildUnitPts = {};
  let guildPts = 0;

  PROPOLIS_GUILD_SINGLES.forEach((s) => {
    const sets = (Number(g[s.letters[0]]) || 0) + gWild;
    guildSets[s.key] = sets;
    guildUnitPts[s.key] = sets * s.ptsEach;
    guildPts += (Number(p.guildCards?.[s.key]) || 0) * guildUnitPts[s.key];
  });

  PROPOLIS_GUILD_PAIRS.forEach((pr) => {
    const sets = calcPropolisMaxGuildSets([g[pr.letters[0]], g[pr.letters[1]]], gWild);
    guildSets[pr.key] = sets;
    guildUnitPts[pr.key] = sets * pr.ptsEach;
    guildPts += (Number(p.guildCards?.[pr.key]) || 0) * guildUnitPts[pr.key];
  });

  const quadSets = calcPropolisMaxGuildSets([g.a, g.b, g.c, g.d], gWild);
  guildSets.abcd = quadSets;
  guildUnitPts.abcd = quadSets * 4;
  guildPts += (Number(p.guildCards?.abcd) || 0) * guildUnitPts.abcd;

  const structuresPts = fixedPts + resPts + guildPts;
  const total = structuresPts + unusedPts;
  // Desempate oficial: 1.º más recursos sobrantes totales, 2.º más comodines sobrantes
  const tieKey = unusedTotal * 1000 + unusedWild;

  return {
    unusedTotal,
    unusedWild,
    unusedPts,
    wildTotalRes,
    fixedPts,
    resPool,
    resUnit,
    resPts,
    guildSets,
    guildUnitPts,
    guildPts,
    structuresPts,
    total,
    tieKey,
  };
}

function openPropolisScorer() {
  if (!propolisState) hydrateCalculatorFromDraft('propolis');
  const names = draft.players.map((p, i) => p.name.trim() || `Jugador ${i + 1}`);
  if (!propolisState || !Array.isArray(propolisState.players) || propolisState.players.length !== names.length) {
    propolisState = {
      activeIdx: 0,
      tabIdx: 0,
      players: names.map((name) => makeEmptyPropolisPlayer(name)),
    };
  } else {
    propolisState.tabIdx = Math.max(0, Math.min(PROPOLIS_TABS.length - 1, Number(propolisState.tabIdx) || 0));
    propolisState.activeIdx = Math.max(0, Math.min(names.length - 1, Number(propolisState.activeIdx) || 0));
    propolisState.players = propolisState.players.map((p, i) => normalizePropolisPlayer(p, names[i]));
  }
  renderPropolisModal(0);
}

function applyPropolisToDraft() {
  draft.calcSnapshot = { kind: 'propolis', state: JSON.parse(JSON.stringify(propolisState)) };
  const calcs = propolisState.players.map(calcPropolisPlayer);
  draft.scoreBreakdown = propolisState.players.map((p, idx) => {
    const c = calcs[idx];
    return {
      kind: 'propolis',
      jugador: p.name,
      total: c.total,
      items: [
        { l: 'Fijos', v: c.fixedPts },
        { l: 'Recursos', v: c.resPts },
        { l: 'Gremios', v: c.guildPts },
        { l: 'Sobrantes', v: c.unusedPts },
      ],
      tieNote: `Desempate: ${c.unusedTotal} sobr. · ${c.unusedWild} com.`,
    };
  });

  calcs.forEach((c, idx) => {
    if (draft.players[idx]) draft.players[idx].score = String(c.total);
  });

  const maxScore = Math.max(...calcs.map((c) => c.total));
  const tied = calcs.map((c, idx) => (c.total === maxScore ? idx : -1)).filter((i) => i >= 0);
  if (tied.length > 1) {
    const bestTk = Math.max(...tied.map((i) => calcs[i].tieKey));
    const minTk = Math.min(...tied.map((i) => calcs[i].tieKey));
    if (bestTk > minTk) {
      draft.manualWinnerOverride = true;
      draft.players.forEach((p, idx) => {
        p.winner = tied.includes(idx) && calcs[idx].tieKey === bestTk;
      });
      showToast('Totales de Propolis pasados (desempate por sobrantes)', 'success');
    } else {
      draft.manualWinnerOverride = false;
      syncAutoWinners();
      showToast('Totales y desglose de Propolis pasados', 'success');
    }
  } else {
    draft.manualWinnerOverride = false;
    syncAutoWinners();
    showToast('Totales y desglose de Propolis pasados', 'success');
  }

  saveDraftLocal();
  renderLogTab();
}

function renderPropolisModal(restoreY = null) {
  const tabIdx = Math.max(0, Math.min(PROPOLIS_TABS.length - 1, Number(propolisState.tabIdx) || 0));
  propolisState.tabIdx = tabIdx;
  const players = propolisState.players;
  const pl = players[propolisState.activeIdx];
  const allCalcs = players.map(calcPropolisPlayer);
  const cur = allCalcs[propolisState.activeIdx];

  const totals = allCalcs.map((c) => c.total);
  const maxVal = totals.length > 0 ? Math.max(...totals) : 0;
  const minVal = totals.length > 0 ? Math.min(...totals) : 0;
  const soleLeader = totals.length > 1 && maxVal > minVal && totals.filter((v) => v === maxVal).length === 1;

  const dockPlayersHtml = `
    <div class="wiz-live-row">
      <div class="wiz-live-scroll no-scrollbar flex-1">
        ${players.map((p, i) => {
          const isSel = tabIdx < 3 && i === propolisState.activeIdx;
          const isLead = soleLeader && allCalcs[i].total === maxVal;
          return `
            <button type="button" data-pr="player" data-idx="${i}"
              class="btn-tap wiz-live-chip ttr-p-chip ${isSel ? 'is-selected' : (isLead ? 'is-leader' : '')}">
              <span class="w-2 h-2 rounded-full shrink-0" style="background:${isSel ? '#FFFFFF' : getPlayerColor(p.name)};"></span>
              <span class="wiz-live-name">${esc(p.name)}</span>
              <strong class="font-mono-num wiz-live-val">${allCalcs[i].total}</strong>
            </button>
          `;
        }).join('')}
      </div>
      <button type="button" data-pr="reset-all" class="btn-tap wiz-dark-ico shrink-0" title="Reiniciar Propolis" aria-label="Reiniciar">
        <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
      </button>
    </div>
  `;

  const tabDone = [
    players.some((p) => PROPOLIS_RESOURCES.some((r) => (p.unused[r.key] || 0) > 0 || (p.perm[r.key] || 0) > 0)),
    players.some((p) => PROPOLIS_GUILDS.some((g) => (p.guilds[g.key] || 0) > 0)),
    players.some((p) => p.fixedCards.length > 0 || p.fixedAdj !== 0 || Object.values(p.resCards).some((v) => v > 0) || Object.values(p.guildCards).some((v) => v > 0)),
    false,
  ];

  const dockHtml = `
    <div class="calc-sticky-dock">
      ${dockPlayersHtml}
      <div class="wiz-tabs-bar" style="grid-template-columns: repeat(4, minmax(0, 1fr));" role="tablist">
        ${PROPOLIS_TABS.map((t, idx) => `
          <button type="button" data-pr="tab" data-idx="${idx}" role="tab" aria-selected="${idx === tabIdx ? 'true' : 'false'}"
            class="btn-tap wiz-tab-btn ${idx === tabIdx ? 'is-active' : ''} ${tabDone[idx] ? 'is-done' : ''}">
            <span>${t.label}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;

  let contentHtml = '';

  if (tabIdx === 0) {
    // Pestaña 1: Tablero — Recursos sobrantes (÷5 + desempate) y Recursos permanentes en cartas
    contentHtml = `
      <div class="space-y-3 anim-in">
        <!-- Bloque 1: Recursos sobrantes en las 6 pistas del tablero -->
        <div class="wiz-card" style="--p-col:${getPlayerColor(pl.name)};">
          <div class="wiz-card-head">
            <div class="min-w-0">
              <div class="font-display text-xs font-extrabold text-ink dark:text-white truncate">Sobrantes en tablero · ${esc(pl.name)}</div>
              <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/55 mt-0.5">6 pistas · cada 5 suman 1 pt · desempate oficial</div>
            </div>
            <span class="font-mono-num px-2 py-0.5 rounded-lg bg-amber-500/14 text-amber-800 dark:text-amber-300 text-[11px] font-extrabold tabular-nums shrink-0">
              ${cur.unusedTotal} → +${cur.unusedPts}p
            </span>
          </div>
          <div class="p-3 pt-2.5 grid grid-cols-2 gap-2">
            ${PROPOLIS_RESOURCES.map((r) => {
              const val = pl.unused[r.key] || 0;
              return `
                <div class="ttr-route-card ${val > 0 ? 'is-active' : ''}" style="${val > 0 ? `border-color:${r.color}55;` : ''}">
                  <div class="flex items-center justify-between gap-1.5">
                    <span class="flex items-center gap-1.5 min-w-0">
                      ${propolisResHexSvg(r.key, 'w-5 h-5')}
                      <span class="font-display text-xs font-extrabold text-ink dark:text-white truncate">${r.label}</span>
                    </span>
                    ${r.isWild ? `<span class="font-mono-num text-[9px] font-bold text-amber-700 dark:text-amber-300 shrink-0">2.º des.</span>` : ''}
                  </div>
                  <div class="wiz-stepper-v9 is-compact w-full justify-between mt-1">
                    <button type="button" data-pr="res" data-group="unused" data-key="${r.key}" data-delta="-1" class="btn-tap wiz-v9-btn" aria-label="Restar ${r.label}">−</button>
                    <span class="wiz-v9-val tabular-nums ${val > 0 ? 'is-set' : ''}">${val}</span>
                    <button type="button" data-pr="res" data-group="unused" data-key="${r.key}" data-delta="1" class="btn-tap wiz-v9-btn" aria-label="Sumar ${r.label}">+</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Bloque 2: Recursos permanentes impresos en las cartas de estructura -->
        <div class="wiz-card" style="--p-col:#D97706;">
          <div class="wiz-card-head">
            <div class="min-w-0">
              <div class="font-display text-xs font-extrabold text-ink dark:text-white truncate">Recursos permanentes (cartas)</div>
              <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/55 mt-0.5">Solo los colores que puntúes + comodines perm.</div>
            </div>
            ${cur.wildTotalRes > 0 ? `<span class="font-mono-num px-2 py-0.5 rounded-lg bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 text-[10px] font-extrabold shrink-0">Com: ${cur.wildTotalRes}</span>` : ''}
          </div>
          <div class="p-3 pt-2.5 grid grid-cols-2 gap-2">
            ${PROPOLIS_RESOURCES.map((r) => {
              const val = pl.perm[r.key] || 0;
              const effTot = r.isWild ? cur.wildTotalRes : (cur.resPool[r.key] || 0);
              return `
                <div class="ttr-route-card ${val > 0 ? 'is-active' : ''}" style="${val > 0 ? `border-color:${r.color}55;` : ''}">
                  <div class="flex items-center justify-between gap-1">
                    <span class="flex items-center gap-1.5 min-w-0">
                      ${propolisResHexSvg(r.key, 'w-5 h-5')}
                      <span class="font-display text-xs font-extrabold text-ink dark:text-white truncate">${r.label}</span>
                    </span>
                    ${!r.isWild && effTot > 0 ? `<span class="font-mono-num text-[9.5px] font-bold text-inkMuted dark:text-white/55 shrink-0">Σ${effTot}</span>` : ''}
                  </div>
                  <div class="wiz-stepper-v9 is-compact w-full justify-between mt-1">
                    <button type="button" data-pr="res" data-group="perm" data-key="${r.key}" data-delta="-1" class="btn-tap wiz-v9-btn" aria-label="Restar perm ${r.label}">−</button>
                    <span class="wiz-v9-val tabular-nums ${val > 0 ? 'is-set' : ''}">${val}</span>
                    <button type="button" data-pr="res" data-group="perm" data-key="${r.key}" data-delta="1" class="btn-tap wiz-v9-btn" aria-label="Sumar perm ${r.label}">+</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  } else if (tabIdx === 1) {
    // Pestaña 2: Gremios — Contadores A, B, C, D + Comodín Palacio + Vista previa de sets
    const totalBanners = PROPOLIS_GUILDS.reduce((s, g) => s + (pl.guilds[g.key] || 0), 0);

    contentHtml = `
      <div class="space-y-3 anim-in">
        <div class="wiz-card" style="--p-col:${getPlayerColor(pl.name)};">
          <div class="wiz-card-head">
            <div class="min-w-0">
              <div class="font-display text-xs font-extrabold text-ink dark:text-white truncate">Estandartes de gremio · ${esc(pl.name)}</div>
              <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/55 mt-0.5">Cuenta los símbolos A, B, C, D y el comodín del Palacio</div>
            </div>
            <span class="font-mono-num px-2 py-0.5 rounded-lg bg-amber-500/14 text-amber-800 dark:text-amber-300 text-[11px] font-extrabold tabular-nums shrink-0">${totalBanners} est.</span>
          </div>
          <div class="wiz-card-list">
            ${PROPOLIS_GUILDS.map((gm) => {
              const val = pl.guilds[gm.key] || 0;
              const effSingle = gm.isWild ? null : (val + (pl.guilds.wild || 0));
              return `
                <div class="wiz-card-subrow">
                  <div class="flex items-center gap-2.5 min-w-0 flex-1">
                    ${propolisBannerBadgeHtml(gm)}
                    <div class="min-w-0">
                      <div class="text-xs font-extrabold text-ink dark:text-white leading-tight truncate">${gm.label}</div>
                      <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/55 mt-0.5">
                        ${gm.isWild
                          ? 'Cuenta como cualquier letra en cada carta'
                          : `1/${gm.letter} vale <strong class="text-ink dark:text-white">+${effSingle}p</strong>${pl.guilds.wild > 0 ? ` (incl. ★)` : ''}`}
                      </div>
                    </div>
                  </div>
                  <div class="wiz-stepper-v9 is-compact shrink-0">
                    <button type="button" data-pr="guild" data-key="${gm.key}" data-delta="-1" class="btn-tap wiz-v9-btn" aria-label="Restar ${gm.label}">−</button>
                    <span class="wiz-v9-val tabular-nums ${val > 0 ? 'is-set' : ''}">${val}</span>
                    <button type="button" data-pr="guild" data-key="${gm.key}" data-delta="1" class="btn-tap wiz-v9-btn" aria-label="Sumar ${gm.label}">+</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Vista previa en vivo de sets óptimos con comodín -->
        <div class="wiz-card" style="--p-col:#D97706;">
          <div class="wiz-card-head">
            <span class="font-mono-num text-[10px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/55">Valor actual por cada carta de set</span>
            <span class="font-mono-num text-[10px] font-semibold text-inkMuted dark:text-white/45">Auto ★</span>
          </div>
          <div class="p-3 pt-2.5 space-y-2">
            <div class="grid grid-cols-3 gap-1.5">
              ${PROPOLIS_GUILD_PAIRS.map((pr) => {
                const sets = cur.guildSets[pr.key] || 0;
                const pts = cur.guildUnitPts[pr.key] || 0;
                return `
                  <div class="p-2 rounded-xl border text-center ${pts > 0 ? 'bg-amber-500/10 border-amber-500/25' : 'bg-canvas dark:bg-surfaceDark border-black/[0.06] dark:border-white/8'}">
                    <div class="font-mono-num text-[10.5px] font-extrabold text-ink dark:text-white">${pr.label}</div>
                    <div class="font-mono-num text-[10px] mt-0.5 ${pts > 0 ? 'text-amber-800 dark:text-amber-300 font-bold' : 'text-inkMuted dark:text-white/45'}">${sets}s · +${pts}p</div>
                  </div>
                `;
              }).join('')}
            </div>
            <div class="px-3 py-2 rounded-xl border flex items-center justify-between ${cur.guildUnitPts.abcd > 0 ? 'bg-emeraldBrand/10 border-emeraldBrand/25' : 'bg-canvas dark:bg-surfaceDark border-black/[0.06] dark:border-white/8'}">
              <span class="font-mono-num text-[11px] font-extrabold text-ink dark:text-white">Set completo A/B/C/D</span>
              <span class="font-mono-num text-[11px] font-extrabold ${cur.guildUnitPts.abcd > 0 ? 'text-emeraldBrand dark:text-emerald-300' : 'text-inkMuted dark:text-white/45'}">${cur.guildSets.abcd} ${cur.guildSets.abcd === 1 ? 'set' : 'sets'} · +${cur.guildUnitPts.abcd}p</span>
            </div>
          </div>
        </div>
      </div>
    `;
  } else if (tabIdx === 2) {
    // Pestaña 3: Cartas verdes de puntuación (Fijos + Estructuras de recursos + Estructuras de gremio)
    const fixedPresets = [1, 2, 3, 4, 5, 6, 7, 8];

    contentHtml = `
      <div class="space-y-3 anim-in">
        <!-- A) Puntos fijos impresos en cartas y Palacio -->
        <div class="wiz-card" style="--p-col:${getPlayerColor(pl.name)};">
          <div class="p-3.5 space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0">
                <div class="font-display text-xs font-extrabold text-ink dark:text-white truncate">Puntos fijos impresos · ${esc(pl.name)}</div>
                <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/55 mt-0.5">Toca cada carta con número verde fijo (incl. Palacio)</div>
              </div>
              <span class="font-mono-num px-2 py-0.5 rounded-lg bg-emeraldBrand/14 text-emeraldBrand dark:text-emerald-300 text-xs font-extrabold tabular-nums shrink-0">+${cur.fixedPts} pts</span>
            </div>

            <div class="grid grid-cols-4 gap-1.5">
              ${fixedPresets.map((v) => `
                <button type="button" data-pr="add-fixed" data-val="${v}"
                  class="btn-tap h-8 rounded-lg bg-canvas dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 font-mono-num text-xs font-extrabold tabular-nums text-ink dark:text-white">
                  +${v}
                </button>
              `).join('')}
            </div>

            <div class="flex items-center gap-1.5">
              <input id="pr-custom-fixed" type="number" inputmode="numeric" min="1" max="50" placeholder="Otro valor..."
                class="flex-1 min-w-0 h-8 input-pro rounded-lg px-2.5 font-mono-num text-xs font-bold text-ink dark:text-white outline-none" />
              <button type="button" data-pr="add-fixed-custom"
                class="btn-tap px-3 h-8 rounded-lg bg-emeraldBrand/14 text-emeraldBrand dark:text-emerald-300 border border-emeraldBrand/25 text-xs font-extrabold shrink-0">
                + Añadir
              </button>
            </div>

            <div class="flex items-center justify-between gap-2 pt-0.5 text-[11px]">
              <div class="min-w-0 truncate text-inkMuted dark:text-white/60">
                ${pl.fixedCards.length > 0 || pl.fixedAdj
                  ? `Cartas: <strong class="font-mono-num text-ink dark:text-white tabular-nums">${[...pl.fixedCards, ...(pl.fixedAdj ? [`${pl.fixedAdj > 0 ? '+' : ''}${pl.fixedAdj}`] : [])].join(' + ')}</strong>`
                  : 'Sin cartas fijas sumadas aún'}
              </div>
              ${pl.fixedCards.length > 0 || pl.fixedAdj ? `
                <button type="button" data-pr="undo-fixed" class="btn-tap px-2 h-7 rounded-lg text-coralBrand font-bold text-xs shrink-0">Deshacer</button>
              ` : ''}
            </div>
          </div>
        </div>

        <!-- B) Estructuras que puntúan recursos (icono verde ① / ⬡⬡) -->
        <div class="wiz-card" style="--p-col:#D97706;">
          <div class="wiz-card-head">
            <div class="min-w-0">
              <div class="font-display text-xs font-extrabold text-ink dark:text-white">Estructuras que puntúan recursos</div>
              <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/55 mt-0.5">Suma las cartas con este icono verde en tu colmena</div>
            </div>
            <span class="font-mono-num px-2 py-0.5 rounded-lg bg-amber-500/14 text-amber-800 dark:text-amber-300 text-xs font-extrabold tabular-nums shrink-0">+${cur.resPts} pts</span>
          </div>
          <div class="wiz-card-list">
            ${PROPOLIS_COLOR_RES.map((r) => {
              const qty = pl.resCards[r.key] || 0;
              const pool = cur.resPool[r.key] || 0;
              const unit = cur.resUnit[r.key] || 0;
              const subPts = qty * unit;
              return `
                <div class="wiz-card-subrow">
                  <div class="flex items-center gap-2.5 min-w-0 flex-1">
                    ${propolisGreenResBadgeHtml(r.key)}
                    <div class="min-w-0">
                      <div class="flex items-center gap-1.5 min-w-0">
                        <span class="text-xs font-extrabold text-ink dark:text-white truncate">${r.label}</span>
                        ${qty > 0 ? `<span class="font-mono-num px-1.5 py-0.5 rounded bg-emeraldBrand/14 text-emeraldBrand dark:text-emerald-300 text-[10px] font-extrabold shrink-0">+${subPts}p</span>` : ''}
                      </div>
                      <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/55 mt-0.5 truncate">
                        Tienes ${pool} · vale <strong class="text-ink dark:text-white">+${unit} ${unit === 1 ? 'pt' : 'pts'}</strong> c/u
                      </div>
                    </div>
                  </div>
                  <div class="wiz-stepper-v9 is-compact shrink-0">
                    <button type="button" data-pr="res-card" data-key="${r.key}" data-delta="-1" class="btn-tap wiz-v9-btn" aria-label="Quitar estructura ${r.label}">−</button>
                    <span class="wiz-v9-val tabular-nums ${qty > 0 ? 'is-set' : ''}">${qty}</span>
                    <button type="button" data-pr="res-card" data-key="${r.key}" data-delta="1" class="btn-tap wiz-v9-btn" aria-label="Añadir estructura ${r.label}">+</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- C) Estructuras que puntúan gremios (①/A, ②/AB, ④/ABCD) -->
        <div class="wiz-card" style="--p-col:#059669;">
          <div class="wiz-card-head">
            <div class="min-w-0">
              <div class="font-display text-xs font-extrabold text-ink dark:text-white">Estructuras que puntúan gremios</div>
              <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/55 mt-0.5">Suma las cartas verdes de gremio que hayas construido</div>
            </div>
            <span class="font-mono-num px-2 py-0.5 rounded-lg bg-emeraldBrand/14 text-emeraldBrand dark:text-emerald-300 text-xs font-extrabold tabular-nums shrink-0">+${cur.guildPts} pts</span>
          </div>

          <div class="p-3 pt-2.5 space-y-3">
            <!-- Individuales 1/A..D -->
            <div>
              <div class="font-mono-num text-[9.5px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/45 mb-1.5">1 pt por estandarte</div>
              <div class="grid grid-cols-2 gap-1.5">
                ${PROPOLIS_GUILD_SINGLES.map((s) => {
                  const qty = pl.guildCards[s.key] || 0;
                  const unit = cur.guildUnitPts[s.key] || 0;
                  const subPts = qty * unit;
                  return `
                    <div class="ttr-route-card ${qty > 0 ? 'is-active' : ''}">
                      <div class="flex items-center justify-between gap-1">
                        ${propolisGreenGuildBadgeHtml(1, s.label)}
                        <span class="font-mono-num text-[10px] font-extrabold shrink-0 ${qty > 0 ? 'text-emeraldBrand dark:text-emerald-300' : 'text-inkMuted dark:text-white/55'}">
                          ${qty > 0 ? `+${subPts} pts` : `+${unit}p c/u`}
                        </span>
                      </div>
                      <div class="wiz-stepper-v9 is-compact w-full justify-between mt-1.5">
                        <button type="button" data-pr="guild-card" data-key="${s.key}" data-delta="-1" class="btn-tap wiz-v9-btn">−</button>
                        <span class="wiz-v9-val tabular-nums ${qty > 0 ? 'is-set' : ''}">${qty}</span>
                        <button type="button" data-pr="guild-card" data-key="${s.key}" data-delta="1" class="btn-tap wiz-v9-btn">+</button>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- Parejas 2/AB..CD -->
            <div>
              <div class="font-mono-num text-[9.5px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/45 mb-1.5">2 pts por cada pareja</div>
              <div class="grid grid-cols-2 gap-1.5">
                ${PROPOLIS_GUILD_PAIRS.map((pr) => {
                  const qty = pl.guildCards[pr.key] || 0;
                  const unit = cur.guildUnitPts[pr.key] || 0;
                  const sets = cur.guildSets[pr.key] || 0;
                  const subPts = qty * unit;
                  return `
                    <div class="ttr-route-card ${qty > 0 ? 'is-active' : ''}">
                      <div class="flex items-center justify-between gap-1">
                        ${propolisGreenGuildBadgeHtml(2, pr.label.replace('/', ''))}
                        <span class="font-mono-num text-[10px] font-extrabold shrink-0 ${qty > 0 ? 'text-emeraldBrand dark:text-emerald-300' : 'text-inkMuted dark:text-white/55'}">
                          ${qty > 0 ? `+${subPts} pts` : `+${unit}p c/u`}
                        </span>
                      </div>
                      <div class="font-mono-num text-[9.5px] text-inkMuted dark:text-white/45 mt-1">${sets} ${sets === 1 ? 'set' : 'sets'} disponibles</div>
                      <div class="wiz-stepper-v9 is-compact w-full justify-between mt-1">
                        <button type="button" data-pr="guild-card" data-key="${pr.key}" data-delta="-1" class="btn-tap wiz-v9-btn">−</button>
                        <span class="wiz-v9-val tabular-nums ${qty > 0 ? 'is-set' : ''}">${qty}</span>
                        <button type="button" data-pr="guild-card" data-key="${pr.key}" data-delta="1" class="btn-tap wiz-v9-btn">+</button>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- Set completo 4/ABCD -->
            <div>
              <div class="font-mono-num text-[9.5px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/45 mb-1.5">4 pts por set completo</div>
              ${(() => {
                const qty = pl.guildCards.abcd || 0;
                const unit = cur.guildUnitPts.abcd || 0;
                const sets = cur.guildSets.abcd || 0;
                const subPts = qty * unit;
                return `
                  <div class="ttr-route-card is-wide ${qty > 0 ? 'is-active' : ''}">
                    <div class="flex items-center gap-2.5 min-w-0 flex-1">
                      ${propolisGreenGuildBadgeHtml(4, 'ABCD')}
                      <div class="min-w-0">
                        <div class="font-mono-num text-[10.5px] font-extrabold ${qty > 0 ? 'text-emeraldBrand dark:text-emerald-300' : 'text-ink dark:text-white'}">
                          ${qty > 0 ? `+${subPts} pts` : `+${unit} pts c/u`}
                        </div>
                        <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/55 mt-0.5">
                          ${sets} ${sets === 1 ? 'set completo' : 'sets completos'}
                        </div>
                      </div>
                    </div>
                    <div class="wiz-stepper-v9 is-compact shrink-0">
                      <button type="button" data-pr="guild-card" data-key="abcd" data-delta="-1" class="btn-tap wiz-v9-btn">−</button>
                      <span class="wiz-v9-val tabular-nums ${qty > 0 ? 'is-set' : ''}">${qty}</span>
                      <button type="button" data-pr="guild-card" data-key="abcd" data-delta="1" class="btn-tap wiz-v9-btn">+</button>
                    </div>
                  </div>
                `;
              })()}
            </div>
          </div>
        </div>
      </div>
    `;
  } else {
    // Pestaña 4: Final — Clasificación editorial con desglose y desempate automático
    const maxScore = Math.max(1, ...allCalcs.map((c) => c.total));
    const ranked = players.map((p, i) => ({
      idx: i,
      name: p.name,
      calc: allCalcs[i],
    })).sort((a, b) => (b.calc.total - a.calc.total) || (b.calc.tieKey - a.calc.tieKey) || a.name.localeCompare(b.name, 'es'));

    const topTotal = ranked[0]?.calc.total || 0;
    const topTie = ranked[0]?.calc.tieKey || 0;
    const tiedTop = ranked.filter((r) => r.calc.total === topTotal && topTotal > 0);
    const hasTieBreakApplied = tiedTop.length > 1 && tiedTop.some((r) => r.calc.tieKey < topTie);

    contentHtml = `
      <div class="space-y-3 anim-in">
        <div class="wiz-board-card">
          <div class="wiz-board-head">
            <span class="font-mono-num text-[10px] font-bold uppercase tracking-[0.11em] text-inkMuted dark:text-white/55">Clasificación Final · Propolis</span>
            <span class="font-mono-num text-[10px] font-semibold text-inkMuted dark:text-white/45">Puntos</span>
          </div>
          <div class="wiz-board-list">
            ${ranked.map((row, pos) => {
              const c = row.calc;
              const isWin = c.total === topTotal && c.tieKey === topTie && topTotal > 0;
              return `
                <div class="wiz-board-row ${isWin ? 'is-leader' : ''}">
                  <div class="flex items-center gap-2.5 min-w-0 flex-1">
                    <span class="wiz-board-rank">
                      ${isWin
                        ? `<span class="star-glyph text-[14px] text-amber-500 leading-none">★</span>`
                        : `<span class="font-mono-num text-[11px] font-bold text-inkMuted/70 dark:text-white/45">#${pos + 1}</span>`}
                    </span>
                    <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${getPlayerColor(row.name)};"></span>
                    <div class="min-w-0 flex-1">
                      <div class="font-display text-[14.5px] ${isWin ? 'font-extrabold text-ink dark:text-white' : 'font-bold text-ink/85 dark:text-white/85'} truncate leading-tight">${esc(row.name)}</div>
                      <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/50 mt-0.5 truncate">
                        Fij:${c.fixedPts} · Rec:${c.resPts} · Gre:${c.guildPts} · Sob:${c.unusedPts} <span class="opacity-70">(${c.unusedTotal}s·${c.unusedWild}★)</span>
                      </div>
                      ${renderWizBreakdownBarHtml([
                        { label: 'Fijos', val: c.fixedPts, color: '#D97706' },
                        { label: 'Recursos', val: c.resPts, color: '#0284C7' },
                        { label: 'Gremios', val: c.guildPts, color: '#059669' },
                        { label: 'Sobrantes', val: c.unusedPts, color: '#7C3AED' },
                      ], maxScore)}
                    </div>
                  </div>
                  <span class="wiz-board-total tabular-nums ${isWin ? 'is-leader' : ''}">${c.total}</span>
                </div>
              `;
            }).join('')}
          </div>
          <div class="wiz-board-legend font-mono-num">
            <span><i style="background:#D97706;"></i>Fijos</span>
            <span><i style="background:#0284C7;"></i>Recursos</span>
            <span><i style="background:#059669;"></i>Gremios</span>
            <span><i style="background:#7C3AED;"></i>Sobrantes</span>
          </div>
        </div>

        <div class="px-3.5 py-2.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 text-[11px] text-inkMuted dark:text-white/60 leading-relaxed">
          <strong class="text-ink dark:text-white">${hasTieBreakApplied ? 'Desempate oficial aplicado:' : 'Desempate automático:'}</strong>
          1.º más recursos sobrantes totales, 2.º más comodines sobrantes.
        </div>
      </div>
    `;
  }

  const actions = [
    {
      label: tabIdx === 0 ? 'Cerrar' : `← ${PROPOLIS_TABS[tabIdx - 1].label}`,
      keepOpen: tabIdx > 0,
      onClick: () => {
        if (tabIdx > 0) {
          propolisState.tabIdx = tabIdx - 1;
          tapHaptic(5);
          renderPropolisModal(0);
        }
      },
    },
    tabIdx < PROPOLIS_TABS.length - 1
      ? {
          label: `Siguiente: ${PROPOLIS_TABS[tabIdx + 1].label} →`,
          className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white',
          style: 'background:#D97706;',
          keepOpen: true,
          onClick: () => {
            propolisState.tabIdx = tabIdx + 1;
            tapHaptic(6);
            renderPropolisModal(0);
          },
        }
      : {
          label: 'Pasar totales al registro',
          className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
          onClick: () => applyPropolisToDraft(),
        },
  ];

  openCalcModal({
    kind: 'propolis',
    resetScroll: restoreY === 0,
    syncActions: true,
    title: 'Propolis',
    subtitle: tabIdx === 3 ? 'Resumen final y desempate oficial' : `${PROPOLIS_TABS[tabIdx].label} · ${pl.name}`,
    bodyHtml: `<div>${dockHtml}${contentHtml}</div>`,
    actions,
    onSwipeStep: (delta) => {
      const nextT = Math.max(0, Math.min(PROPOLIS_TABS.length - 1, tabIdx + delta));
      if (nextT !== tabIdx) {
        propolisState.tabIdx = nextT;
        tapHaptic(6);
        renderPropolisModal(0);
      }
    },
  });

  document.getElementById('modal-body').onclick = (e) => {
    const el = e.target.closest('[data-pr]');
    if (!el) return;
    tapHaptic(6);
    const act = el.dataset.pr;
    const p = propolisState.players[propolisState.activeIdx];
    if (act === 'tab') {
      propolisState.tabIdx = Number(el.dataset.idx) || 0;
      renderPropolisModal(0);
    } else if (act === 'player') {
      propolisState.activeIdx = Number(el.dataset.idx) || 0;
      if (propolisState.tabIdx === 3) propolisState.tabIdx = 0;
      renderPropolisModal();
    } else if (act === 'res') {
      const grp = el.dataset.group === 'perm' ? 'perm' : 'unused';
      const k = el.dataset.key;
      const d = Number(el.dataset.delta) || 0;
      p[grp][k] = Math.max(0, Math.min(99, (Number(p[grp][k]) || 0) + d));
      renderPropolisModal();
    } else if (act === 'guild') {
      const k = el.dataset.key;
      const d = Number(el.dataset.delta) || 0;
      p.guilds[k] = Math.max(0, Math.min(40, (Number(p.guilds[k]) || 0) + d));
      renderPropolisModal();
    } else if (act === 'add-fixed') {
      const v = Number(el.dataset.val) || 0;
      if (v > 0) p.fixedCards.push(v);
      renderPropolisModal();
    } else if (act === 'add-fixed-custom') {
      const inp = document.getElementById('pr-custom-fixed');
      const v = Math.max(0, Math.min(50, Number(inp?.value) || 0));
      if (v > 0) {
        p.fixedCards.push(v);
        renderPropolisModal();
      } else if (inp) {
        inp.focus();
      }
    } else if (act === 'undo-fixed') {
      if (p.fixedCards.length > 0) p.fixedCards.pop();
      else p.fixedAdj = 0;
      renderPropolisModal();
    } else if (act === 'res-card') {
      const k = el.dataset.key;
      const d = Number(el.dataset.delta) || 0;
      p.resCards[k] = Math.max(0, Math.min(12, (Number(p.resCards[k]) || 0) + d));
      renderPropolisModal();
    } else if (act === 'guild-card') {
      const k = el.dataset.key;
      const d = Number(el.dataset.delta) || 0;
      p.guildCards[k] = Math.max(0, Math.min(12, (Number(p.guildCards[k]) || 0) + d));
      renderPropolisModal();
    } else if (act === 'reset-all') {
      propolisState = null;
      openPropolisScorer();
    }
  };

  const prCustomFixed = document.getElementById('pr-custom-fixed');
  if (prCustomFixed) {
    prCustomFixed.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const v = Math.max(0, Math.min(50, Number(prCustomFixed.value) || 0));
        if (v > 0) {
          propolisState.players[propolisState.activeIdx].fixedCards.push(v);
          tapHaptic(6);
          renderPropolisModal();
        }
      }
    });
  }
}

// -------------------------------------------------------------------------
// MARCADOR EN VIVO: SEA SALT & PAPER v3.1 (SIN PARPADEO · DOM EN SITIO · FLUJO RONDA → TABLA ESTILO SKULL KING)
// -------------------------------------------------------------------------
function getSspDefaultTarget(playerCount) {
  if (playerCount <= 2) return 40;
  if (playerCount === 3) return 35;
  return 30;
}

function makeEmptySspPlayer(name) {
  return {
    name,
    rounds: [],
    pendingPts: 0,
    pendingColor: 0,
  };
}

function normalizeSspPlayer(raw, fallbackName) {
  const base = makeEmptySspPlayer(fallbackName || raw?.name || 'Jugador');
  if (!raw || typeof raw !== 'object') return base;
  base.rounds = Array.isArray(raw.rounds) ? raw.rounds.map((v) => Math.max(0, Number(v) || 0)) : [];
  base.pendingPts = Math.max(0, Number(raw.pendingPts ?? raw.manualPts) || 0);
  base.pendingColor = Math.max(0, Number(raw.pendingColor ?? raw.hand?.c1) || 0);
  return base;
}

function calcSspPendingRoundPreview(state) {
  const players = state.players || [];
  const mode = state.roundMode === 'last_chance' ? 'last_chance' : 'stop';
  const callerIdx = Math.max(0, Math.min(players.length - 1, Number(state.callerIdx) || 0));
  const rawPts = players.map((p) => Math.max(0, Number(p.pendingPts) || 0));
  const colors = players.map((p) => Math.max(0, Number(p.pendingColor) || 0));

  if (mode === 'stop') {
    return {
      callerWon: null,
      rawPts,
      colors,
      banked: rawPts,
      verdicts: rawPts.map((v) => ({
        text: `+${v} pts`,
        tone: v > 0 ? 'pos' : 'muted',
      })),
    };
  }

  const callerPts = rawPts[callerIdx] || 0;
  const callerWon = players.every((_, i) => i === callerIdx || callerPts >= (rawPts[i] || 0));

  const banked = players.map((_, i) => {
    if (callerWon) return i === callerIdx ? (rawPts[i] + colors[i]) : colors[i];
    return i === callerIdx ? colors[i] : rawPts[i];
  });

  const verdicts = players.map((_, i) => {
    if (callerWon) {
      if (i === callerIdx) {
        return { text: `✓ Gana · +${banked[i]} (${rawPts[i]}+${colors[i]})`, tone: 'pos' };
      }
      return { text: `Solo color · +${colors[i]}`, tone: 'muted' };
    }
    if (i === callerIdx) {
      return { text: `✕ Falló · color +${colors[i]}`, tone: 'neg' };
    }
    return { text: `Mano · +${rawPts[i]}`, tone: rawPts[i] > 0 ? 'pos' : 'muted' };
  });

  return { callerWon, rawPts, colors, banked, verdicts };
}

function openSspScorer() {
  if (!sspState) hydrateCalculatorFromDraft('ssp');
  const names = draft.players.map((p, i) => p.name.trim() || `Jugador ${i + 1}`);
  if (!sspState || !Array.isArray(sspState.players) || sspState.players.length !== names.length) {
    sspState = {
      tabIdx: 0,
      target: getSspDefaultTarget(names.length),
      roundMode: 'stop', // 'stop' | 'last_chance' | 'mermaids'
      callerIdx: 0,
      mermaidsWinnerIdx: -1,
      editingRoundIdx: -1,
      roundLog: [],
      players: names.map((name) => makeEmptySspPlayer(name)),
    };
  } else {
    sspState.tabIdx = Math.max(0, Math.min(1, Number(sspState.tabIdx) || 0));
    sspState.callerIdx = Math.max(0, Math.min(names.length - 1, Number(sspState.callerIdx) || 0));
    sspState.target = [30, 35, 40].includes(Number(sspState.target)) ? Number(sspState.target) : getSspDefaultTarget(names.length);
    if (!['stop', 'last_chance', 'mermaids'].includes(sspState.roundMode)) sspState.roundMode = 'stop';
    sspState.mermaidsWinnerIdx = sspState.mermaidsWinnerIdx !== undefined ? Number(sspState.mermaidsWinnerIdx) : -1;
    sspState.editingRoundIdx = sspState.editingRoundIdx !== undefined ? Number(sspState.editingRoundIdx) : -1;
    if (!Array.isArray(sspState.roundLog)) sspState.roundLog = [];
    sspState.players = sspState.players.map((p, i) => normalizeSspPlayer(p, names[i]));
    const rLen = sspState.players[0]?.rounds.length || 0;
    if (sspState.editingRoundIdx >= rLen) sspState.editingRoundIdx = -1;
  }
  renderSspModal(0);
}

function commitSspPendingRound() {
  const prev = calcSspPendingRoundPreview(sspState);
  const logObj = {
    mode: sspState.roundMode === 'last_chance' ? 'last_chance' : 'stop',
    callerIdx: sspState.callerIdx,
    callerWon: prev.callerWon,
    rawPts: [...prev.rawPts],
    colors: [...prev.colors],
    banked: [...prev.banked],
  };
  if (!Array.isArray(sspState.roundLog)) sspState.roundLog = [];

  const roundsPlayed = sspState.players[0]?.rounds.length || 0;
  if (sspState.editingRoundIdx >= 0 && sspState.editingRoundIdx < roundsPlayed) {
    const eIdx = sspState.editingRoundIdx;
    sspState.roundLog[eIdx] = logObj;
    sspState.players.forEach((plObj, i) => {
      plObj.rounds[eIdx] = prev.banked[i] || 0;
      plObj.pendingPts = 0;
      plObj.pendingColor = 0;
    });
    sspState.editingRoundIdx = -1;
  } else {
    sspState.roundLog.push(logObj);
    sspState.players.forEach((plObj, i) => {
      plObj.rounds.push(prev.banked[i] || 0);
      plObj.pendingPts = 0;
      plObj.pendingColor = 0;
    });
  }
  sspState.roundMode = 'stop';
  sspState.tabIdx = 1;
}

function syncSspRoundDom(bodyEl, { skipInputIdx = -1 } = {}) {
  if (!bodyEl || !sspState) return;
  const isLastChance = sspState.roundMode === 'last_chance';
  const upd = calcSspPendingRoundPreview(sspState);

  sspState.players.forEach((p, j) => {
    const isCaller = isLastChance && sspState.callerIdx === j;
    const vd = upd.verdicts[j];

    if (j !== skipInputIdx) {
      const inpEl = bodyEl.querySelector(`[data-ssp-in="pts"][data-idx="${j}"]`);
      if (inpEl) inpEl.value = p.pendingPts ? String(p.pendingPts) : '';
    }

    const colEl = bodyEl.querySelector(`[data-ssp-color-val="${j}"]`);
    if (colEl) {
      colEl.textContent = String(p.pendingColor || 0);
      colEl.classList.toggle('is-set', (Number(p.pendingColor) || 0) > 0);
    }

    const cardEl = bodyEl.querySelector(`[data-ssp-card="${j}"]`);
    if (cardEl) {
      const rail = isLastChance && isCaller
        ? (upd.callerWon ? '#10B981' : '#E11D48')
        : getPlayerColor(p.name);
      cardEl.style.setProperty('--p-col', rail);
    }

    const callBtn = bodyEl.querySelector(`[data-ssp="set-caller"][data-idx="${j}"]`);
    if (callBtn) {
      callBtn.textContent = isCaller ? 'Cantó ✓' : 'Cantó';
      callBtn.className = `btn-tap px-2 py-0.5 rounded-md font-mono-num text-[9.5px] font-extrabold border shrink-0 ${
        isCaller
          ? 'bg-amber-600 text-white border-transparent'
          : 'bg-canvas dark:bg-surfaceDark text-inkMuted dark:text-white/60 border-black/[0.08] dark:border-white/12'
      }`;
    }

    const vEl = bodyEl.querySelector(`[data-ssp-verdict="${j}"]`);
    if (vEl && vd) {
      vEl.textContent = vd.text;
      vEl.className = `font-mono-num text-[10.5px] font-bold mt-0.5 truncate ${
        vd.tone === 'pos'
          ? 'text-emeraldBrand dark:text-emerald-300'
          : (vd.tone === 'neg' ? 'text-coralBrand' : 'text-inkMuted dark:text-white/55')
      }`;
    }
  });
}

function applySspToDraft() {
  const mIdx = Number(sspState.mermaidsWinnerIdx);
  const hasMermaidsWin = mIdx >= 0 && mIdx < sspState.players.length;
  const roundsPlayed = sspState.players[0]?.rounds.length || 0;
  const hasPendingPoints = sspState.roundMode !== 'mermaids' && sspState.players.some((p) => (Number(p.pendingPts) || 0) > 0);

  if (roundsPlayed === 0 && hasPendingPoints && !hasMermaidsWin && sspState.editingRoundIdx < 0) {
    commitSspPendingRound();
  }

  draft.calcSnapshot = { kind: 'ssp', state: JSON.parse(JSON.stringify(sspState)) };
  const totals = sspState.players.map((p) => p.rounds.reduce((a, b) => a + b, 0));

  draft.scoreBreakdown = sspState.players.map((p, idx) => ({
    kind: 'ssp',
    jugador: p.name,
    total: totals[idx],
    items: p.rounds.length > 0
      ? p.rounds.map((v, rI) => ({ l: `R${rI + 1}`, v }))
      : [{ l: 'Rondas', v: totals[idx] }],
    tieNote: hasMermaidsWin && idx === mIdx ? 'Victoria directa · 4 Sirenas' : '',
  }));

  totals.forEach((tot, idx) => {
    if (draft.players[idx]) draft.players[idx].score = String(tot);
  });

  if (hasMermaidsWin) {
    draft.winMode = '4 Sirenas';
    draft.manualWinnerOverride = true;
    draft.players.forEach((p, idx) => { p.winner = idx === mIdx; });
    showToast(`¡4 Sirenas! Victoria de ${sspState.players[mIdx].name} pasada al registro`, 'success');
  } else {
    const tgtLabel = `${sspState.target} puntos`;
    const g = getGameById('oceanos_de_papel');
    if (Array.isArray(g.winModes) && g.winModes.includes(tgtLabel)) {
      draft.winMode = tgtLabel;
    }
    draft.manualWinnerOverride = false;
    syncAutoWinners();
    showToast('Totales y rondas de Sea Salt & Paper pasados', 'success');
  }

  saveDraftLocal();
  renderLogTab();
}

function renderSspModal(restoreY = null) {
  const tabIdx = Math.max(0, Math.min(1, Number(sspState.tabIdx) || 0));
  sspState.tabIdx = tabIdx;
  const players = sspState.players;
  const totals = players.map((p) => p.rounds.reduce((a, b) => a + b, 0));
  const maxTotal = Math.max(0, ...totals);
  const minTotal = totals.length > 0 ? Math.min(...totals) : 0;
  const roundsPlayed = players[0]?.rounds.length || 0;
  const target = sspState.target || getSspDefaultTarget(players.length);
  const mIdx = Number(sspState.mermaidsWinnerIdx);
  const hasMermaidsWin = mIdx >= 0 && mIdx < players.length;
  const reachedTarget = maxTotal >= target;
  const isEditing = sspState.editingRoundIdx >= 0 && sspState.editingRoundIdx < roundsPlayed;
  const displayRoundNum = isEditing ? (sspState.editingRoundIdx + 1) : (roundsPlayed + 1);
  const soleLeader = roundsPlayed > 0 && totals.length > 1 && maxTotal > minTotal && totals.filter((v) => v === maxTotal).length === 1;
  const mode = sspState.roundMode || 'stop';

  // Tira superior de progreso: todos los jugadores siempre visibles hacia la meta (30 / 35 / 40)
  const playerStrip = players.map((p, i) => {
    const tot = totals[i];
    const pct = Math.min(100, Math.round((tot / target) * 100));
    const isMermaidHero = hasMermaidsWin && i === mIdx;
    const isLead = isMermaidHero || (!hasMermaidsWin && soleLeader && tot === maxTotal);
    return `
      <div class="calc-p-card shrink-0 min-w-[104px] p-2.5 rounded-2xl border ${
        isLead
          ? 'text-white border-transparent shadow-sm'
          : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-black/[0.08] dark:border-white/12'
      }" style="${isLead ? 'background:linear-gradient(135deg,#035388,#083354);' : ''}">
        <div class="calc-p-head flex items-center justify-between gap-1 min-w-0">
          <span class="flex items-center gap-1.5 min-w-0">
            ${renderPlayerAvatarHtml(p.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
            <span class="text-[11px] font-bold truncate">${esc(p.name)}</span>
          </span>
          ${isMermaidHero
            ? `<span class="text-amber-300 text-[10.5px] font-extrabold shrink-0">4★</span>`
            : (isLead ? `<span class="text-amber-300 text-xs shrink-0">★</span>` : '')}
        </div>
        <div class="calc-p-score mt-1 flex items-baseline justify-between gap-1">
          <span class="font-display text-lg font-extrabold tabular-nums">${tot}</span>
          <span class="calc-p-meta font-mono-num text-[10px] opacity-75">/ ${target}</span>
        </div>
        <div class="calc-p-bar mt-1.5 h-1.5 rounded-full overflow-hidden ${isLead ? 'bg-white/25' : 'bg-black/8 dark:bg-white/10'}">
          <div class="h-full rounded-full ${tot >= target || isMermaidHero ? 'bg-amber-300' : (isLead ? 'bg-white' : 'bg-[#0284C7]')}" style="width:${isMermaidHero ? 100 : pct}%"></div>
        </div>
      </div>
    `;
  }).join('');

  const dockHtml = `
    <div class="calc-sticky-dock space-y-2">
      <div class="wiz-live-row">
        <div class="scroll-strip-cards is-tight no-scrollbar flex-1">${playerStrip}</div>
        <button type="button" data-ssp="reset-all" class="btn-tap wiz-dark-ico shrink-0" title="Reiniciar Sea Salt & Paper" aria-label="Reiniciar">
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
        </button>
      </div>
      <div class="wiz-tabs-bar" style="grid-template-columns: repeat(2, minmax(0, 1fr));" role="tablist">
        <button type="button" data-ssp="tab" data-idx="0" role="tab" aria-selected="${tabIdx === 0 ? 'true' : 'false'}"
          class="btn-tap wiz-tab-btn ${tabIdx === 0 ? 'is-active' : ''}">
          <span>${isEditing ? `Editando R${displayRoundNum}` : `Ronda ${displayRoundNum}`}</span>
        </button>
        <button type="button" data-ssp="tab" data-idx="1" role="tab" aria-selected="${tabIdx === 1 ? 'true' : 'false'}"
          class="btn-tap wiz-tab-btn ${tabIdx === 1 ? 'is-active' : ''} ${roundsPlayed > 0 || hasMermaidsWin ? 'is-done' : ''}">
          <span>Tabla${roundsPlayed > 0 ? ` (${roundsPlayed})` : ''}</span>
        </button>
      </div>
    </div>
  `;

  let contentHtml = '';

  if (tabIdx === 0) {
    const isLastChance = mode === 'last_chance';
    const isMermaidsMode = mode === 'mermaids';
    const preview = calcSspPendingRoundPreview(sspState);

    contentHtml = `
      <div class="space-y-2.5 anim-in">
        ${isEditing ? `
          <div class="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-between gap-2">
            <span class="text-xs font-extrabold text-amber-800 dark:text-amber-200">Editando Ronda ${displayRoundNum}</span>
            <button type="button" data-ssp="cancel-edit" class="btn-tap text-[11px] font-bold text-coralBrand shrink-0">Cancelar</button>
          </div>
        ` : (hasMermaidsWin && !isMermaidsMode ? `
          <div class="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-between gap-2">
            <span class="text-xs font-extrabold text-amber-800 dark:text-amber-200">★ ¡4 Sirenas! Victoria de ${esc(players[mIdx].name)}</span>
            <button type="button" data-ssp="clear-mermaids" class="btn-tap text-[11px] font-bold text-coralBrand shrink-0">Quitar</button>
          </div>
        ` : '')}

        <!-- Control de cierre y meta (1 bloque compacto arriba) -->
        <div class="wiz-card" style="--p-col:#035388;">
          <div class="p-3 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="font-mono-num text-[10.5px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/55">
                Cierre · Ronda ${displayRoundNum}
              </span>
              <div class="inline-flex items-center gap-1">
                <span class="font-mono-num text-[10px] text-inkMuted dark:text-white/45 pr-0.5">Meta</span>
                ${[30, 35, 40].map((tv) => `
                  <button type="button" data-ssp="set-target" data-val="${tv}"
                    class="btn-tap px-2 h-6 rounded-md font-mono-num text-[10.5px] font-extrabold border ${target === tv ? 'text-white border-transparent' : 'bg-canvas dark:bg-surfaceDark text-inkMuted dark:text-white/65 border-black/[0.08] dark:border-white/10'}"
                    style="${target === tv ? 'background:#035388;' : ''}">${tv}</button>
                `).join('')}
              </div>
            </div>

            <div class="grid grid-cols-3 gap-1.5">
              <button type="button" data-ssp="set-mode" data-val="stop"
                class="btn-tap py-2 px-1.5 rounded-xl text-[11.5px] font-extrabold border ${mode === 'stop' ? 'text-white border-transparent shadow-xs' : 'bg-canvas dark:bg-surfaceDark text-inkMuted dark:text-white/70 border-black/[0.08] dark:border-white/10'}"
                style="${mode === 'stop' ? 'background:#035388;' : ''}">
                STOP
              </button>
              <button type="button" data-ssp="set-mode" data-val="last_chance"
                class="btn-tap py-2 px-1.5 rounded-xl text-[11.5px] font-extrabold border ${isLastChance ? 'bg-amber-600 text-white border-transparent shadow-xs' : 'bg-canvas dark:bg-surfaceDark text-inkMuted dark:text-white/70 border-black/[0.08] dark:border-white/10'}">
                Últ. op.
              </button>
              <button type="button" data-ssp="set-mode" data-val="mermaids" ${isEditing ? 'disabled' : ''}
                class="btn-tap py-2 px-1.5 rounded-xl text-[11.5px] font-extrabold border disabled:opacity-30 ${isMermaidsMode ? 'bg-amber-500 text-white border-transparent shadow-xs' : 'bg-canvas dark:bg-surfaceDark text-inkMuted dark:text-white/70 border-black/[0.08] dark:border-white/10'}">
                4 Sirenas ★
              </button>
            </div>
          </div>
        </div>

        ${isMermaidsMode ? `
          <!-- Modo 4 Sirenas: 1 toque para elegir al ganador instantáneo -->
          <div class="wiz-card" style="--p-col:#D97706;">
            <div class="p-3.5 space-y-2.5">
              <div>
                <div class="font-display text-xs font-extrabold text-ink dark:text-white">¿Quién ha reunido las 4 Sirenas?</div>
                <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/55 mt-0.5">Victoria inmediata · pulsa el botón inferior para pasarla al registro</div>
              </div>
              <div class="space-y-2">
                ${players.map((p, i) => {
                  const isSel = mIdx === i;
                  return `
                    <button type="button" data-ssp="set-mermaids" data-idx="${i}"
                      class="btn-tap w-full p-3 rounded-xl border flex items-center justify-between gap-2 transition-all ${
                        isSel
                          ? 'bg-amber-500 text-white border-transparent shadow-xs'
                          : 'bg-canvas dark:bg-surfaceDark text-ink dark:text-white border-black/[0.08] dark:border-white/10'
                      }">
                      <span class="flex items-center gap-2.5 min-w-0">
                        ${renderPlayerAvatarHtml(p.name, 'w-7 h-7 text-[10px] ring-1 ring-white/25')}
                        <span class="font-display text-sm font-extrabold truncate">${esc(p.name)}</span>
                      </span>
                      <span class="font-mono-num text-xs font-extrabold shrink-0">${isSel ? '★ Ganador' : 'Elegir →'}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          </div>
        ` : `
          <!-- 1 fila compacta por jugador (todos visibles a la vez · actualización directa sin parpadeo) -->
          <div class="space-y-2">
            ${players.map((p, i) => {
              const isCaller = isLastChance && sspState.callerIdx === i;
              const verdict = preview.verdicts[i];
              const verdictCls = verdict.tone === 'pos'
                ? 'text-emeraldBrand dark:text-emerald-300'
                : (verdict.tone === 'neg' ? 'text-coralBrand' : 'text-inkMuted dark:text-white/55');
              const cardRail = isLastChance && isCaller
                ? (preview.callerWon ? '#10B981' : '#E11D48')
                : getPlayerColor(p.name);

              return `
                <div class="wiz-card" data-ssp-card="${i}" style="--p-col:${cardRail};">
                  <div class="p-3 space-y-2">
                    <div class="flex items-center justify-between gap-2">
                      <div class="flex items-center gap-2.5 min-w-0 flex-1">
                        ${renderPlayerAvatarHtml(p.name, 'w-8 h-8 text-[10px] shrink-0')}
                        <div class="min-w-0 flex-1">
                          <div class="flex items-center gap-1.5 min-w-0">
                            <span class="font-display text-sm font-extrabold text-ink dark:text-white truncate">${esc(p.name)}</span>
                            ${isLastChance ? `
                              <button type="button" data-ssp="set-caller" data-idx="${i}"
                                class="btn-tap px-2 py-0.5 rounded-md font-mono-num text-[9.5px] font-extrabold border shrink-0 ${
                                  isCaller
                                    ? 'bg-amber-600 text-white border-transparent'
                                    : 'bg-canvas dark:bg-surfaceDark text-inkMuted dark:text-white/60 border-black/[0.08] dark:border-white/12'
                                }">
                                ${isCaller ? 'Cantó ✓' : 'Cantó'}
                              </button>
                            ` : ''}
                          </div>
                          <div data-ssp-verdict="${i}" class="font-mono-num text-[10.5px] font-bold mt-0.5 truncate ${verdictCls}">
                            ${verdict.text}
                          </div>
                        </div>
                      </div>

                      <div class="wiz-num-v9 shrink-0">
                        <button type="button" data-ssp="bump-pts" data-idx="${i}" data-delta="-1" class="btn-tap wiz-v9-btn" aria-label="Restar 1">−</button>
                        <input type="number" inputmode="numeric" min="0" max="99" data-ssp-in="pts" data-idx="${i}" value="${p.pendingPts || ''}" placeholder="0"
                          class="wiz-v9-input tabular-nums" aria-label="Puntos de ${esc(p.name)}" />
                        <button type="button" data-ssp="bump-pts" data-idx="${i}" data-delta="1" class="btn-tap wiz-v9-btn" aria-label="Sumar 1">+</button>
                        <button type="button" data-ssp="bump-pts" data-idx="${i}" data-delta="5" class="btn-tap wiz-v9-quick" style="--q-col:#035388;">+5</button>
                      </div>
                    </div>

                    ${isLastChance ? `
                      <div class="flex items-center justify-between gap-2 pt-1.5 border-t border-black/[0.06] dark:border-white/8">
                        <span class="font-mono-num text-[10px] font-bold text-inkMuted dark:text-white/55">Bonus color (cartas del color mayor)</span>
                        <div class="wiz-stepper-v9 is-compact shrink-0">
                          <button type="button" data-ssp="bump-color" data-idx="${i}" data-delta="-1" class="btn-tap wiz-v9-btn" aria-label="Restar color">−</button>
                          <span data-ssp-color-val="${i}" class="wiz-v9-val tabular-nums ${p.pendingColor > 0 ? 'is-set' : ''}">${p.pendingColor}</span>
                          <button type="button" data-ssp="bump-color" data-idx="${i}" data-delta="1" class="btn-tap wiz-v9-btn" aria-label="Sumar color">+</button>
                        </div>
                      </div>
                    ` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>
    `;
  } else {
    // Pestaña 2: Tabla (Clasificación con delta de última ronda estilo Skull King + Historial editable)
    const maxScore = Math.max(1, target, ...totals);
    const lastRoundIdx = roundsPlayed - 1;
    const ranked = players.map((p, i) => ({
      idx: i,
      name: p.name,
      total: totals[i],
      lastDelta: lastRoundIdx >= 0 ? (Number(p.rounds[lastRoundIdx]) || 0) : null,
      rounds: p.rounds,
      isMermaidWin: hasMermaidsWin && i === mIdx,
    })).sort((a, b) => (b.isMermaidWin ? 1 : 0) - (a.isMermaidWin ? 1 : 0) || (b.total - a.total) || a.name.localeCompare(b.name, 'es'));

    const topTotal = ranked[0]?.total || 0;

    contentHtml = `
      <div class="space-y-3 anim-in">
        ${hasMermaidsWin ? `
          <div class="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-between gap-2">
            <span class="text-xs font-extrabold text-amber-800 dark:text-amber-200">★ ¡4 Sirenas! Victoria instantánea de ${esc(players[mIdx].name)}</span>
            <button type="button" data-ssp="clear-mermaids" class="btn-tap text-[11px] font-bold text-coralBrand shrink-0">Quitar</button>
          </div>
        ` : (reachedTarget ? `
          <div class="p-2.5 rounded-xl bg-emeraldBrand/12 border border-emeraldBrand/25 text-emeraldBrand dark:text-emerald-300 text-xs font-bold text-center">
            ¡Meta de ${target} pts alcanzada! Listo para pasar los totales al registro.
          </div>
        ` : '')}

        <div class="wiz-board-card">
          <div class="wiz-board-head">
            <span class="font-mono-num text-[10px] font-bold uppercase tracking-[0.11em] text-inkMuted dark:text-white/55">Clasificación · Meta ${target} pts</span>
            <span class="font-mono-num text-[10px] font-semibold text-inkMuted dark:text-white/45">${roundsPlayed > 0 ? `R${roundsPlayed} · Total` : 'Total'}</span>
          </div>
          <div class="wiz-board-list">
            ${ranked.map((row, pos) => {
              const isWin = hasMermaidsWin ? row.isMermaidWin : (row.total === topTotal && topTotal > 0);
              const pct = Math.min(100, Math.round((row.total / maxScore) * 100));
              const dCls = row.lastDelta === null ? 'is-flat' : (row.lastDelta > 0 ? 'is-pos' : 'is-flat');
              const dTxt = row.lastDelta === null ? '—' : `+${row.lastDelta}`;
              return `
                <div class="wiz-board-row ${isWin ? 'is-leader' : ''}">
                  <div class="flex items-center gap-2.5 min-w-0 flex-1">
                    <span class="wiz-board-rank">
                      ${isWin
                        ? `<span class="star-glyph text-[14px] text-amber-500 leading-none">★</span>`
                        : `<span class="font-mono-num text-[11px] font-bold text-inkMuted/70 dark:text-white/45">#${pos + 1}</span>`}
                    </span>
                    <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${getPlayerColor(row.name)};"></span>
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center gap-1.5 min-w-0">
                        <span class="font-display text-[14.5px] ${isWin ? 'font-extrabold text-ink dark:text-white' : 'font-bold text-ink/85 dark:text-white/85'} truncate leading-tight">${esc(row.name)}</span>
                        ${row.isMermaidWin ? `<span class="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 font-mono-num text-[9.5px] font-extrabold shrink-0">4 Sirenas</span>` : ''}
                      </div>
                      <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/50 mt-0.5 truncate">
                        ${row.rounds.length > 0 ? row.rounds.map((v, rI) => `R${rI + 1}:${v}`).join(' · ') : 'Sin rondas registradas'}
                      </div>
                      ${pct > 0 ? `
                        <div class="wiz-seg-breakdown-track mt-1.5" aria-hidden="true">
                          <span class="wiz-seg-breakdown-part" style="width:${pct}%; background:${getPlayerColor(row.name)};"></span>
                        </div>
                      ` : ''}
                    </div>
                  </div>
                  <div class="flex items-center gap-2.5 shrink-0">
                    ${roundsPlayed > 0 ? `<span class="rating-delta-chip is-col ${dCls}">${dTxt}</span>` : ''}
                    <span class="wiz-board-total tabular-nums ${isWin ? 'is-leader' : ''}">${row.total}</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        ${roundsPlayed > 0 ? `
          <div class="wiz-card" style="--p-col:#035388;">
            <div class="wiz-card-head">
              <div>
                <div class="font-display text-xs font-extrabold text-ink dark:text-white">Historial de rondas</div>
                <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/50">Toca una ronda para corregirla</div>
              </div>
              <button type="button" data-ssp="undo-round" class="btn-tap text-[11px] font-bold text-coralBrand shrink-0">Deshacer última</button>
            </div>
            <div class="wiz-card-list">
              ${Array.from({ length: roundsPlayed }, (_, rI) => {
                const logEntry = sspState.roundLog?.[rI];
                const isLc = logEntry?.mode === 'last_chance';
                const modeTag = isLc ? (logEntry.callerWon ? 'Últ. op. ✓' : 'Últ. op. ✕') : 'STOP';
                const tagCls = isLc
                  ? (logEntry.callerWon ? 'bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300' : 'bg-coralBrand/12 text-coralBrand')
                  : 'bg-canvas dark:bg-surfaceDark text-inkMuted dark:text-white/55';
                return `
                  <button type="button" data-ssp="edit-round" data-ridx="${rI}"
                    class="btn-tap wiz-card-subrow w-full text-left">
                    <div class="flex items-center gap-1.5 shrink-0">
                      <span class="font-mono-num text-xs font-extrabold text-ink dark:text-white">R${rI + 1}</span>
                      <span class="font-mono-num text-[9.5px] font-bold px-1.5 py-0.5 rounded ${tagCls}">${modeTag}</span>
                    </div>
                    <div class="font-mono-num text-[11px] text-inkMuted dark:text-white/70 truncate text-right flex-1">
                      ${players.map((p) => `${esc(p.name.slice(0, 6))} <strong class="text-ink dark:text-white">+${p.rounds[rI] ?? 0}</strong>`).join(' · ')}
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  // Barra inferior contextual estilo Skull King (guía el flujo Ronda → Tabla → Ronda siguiente / Registro)
  let actions = [];
  if (tabIdx === 0) {
    if (isEditing) {
      actions = [
        {
          label: 'Cancelar',
          keepOpen: true,
          onClick: () => {
            sspState.editingRoundIdx = -1;
            sspState.roundMode = 'stop';
            sspState.players.forEach((plObj) => { plObj.pendingPts = 0; plObj.pendingColor = 0; });
            sspState.tabIdx = 1;
            renderSspModal(0);
          },
        },
        {
          label: `Guardar R${displayRoundNum} →`,
          className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
          keepOpen: true,
          onClick: () => {
            commitSspPendingRound();
            tapHaptic(8);
            renderSspModal(0);
          },
        },
      ];
    } else if (mode === 'mermaids') {
      actions = [
        {
          label: '← Volver',
          keepOpen: true,
          onClick: () => {
            sspState.roundMode = 'stop';
            renderSspModal();
          },
        },
        {
          label: hasMermaidsWin ? 'Pasar victoria al registro' : 'Elige ganador arriba',
          disabled: !hasMermaidsWin,
          className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white disabled:opacity-30',
          onClick: () => applySspToDraft(),
        },
      ];
    } else {
      actions = [
        roundsPlayed > 0
          ? {
              label: 'Guardar',
              className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/14 text-inkMuted dark:text-white/75',
              onClick: () => applySspToDraft(),
            }
          : { label: 'Cerrar' },
        {
          label: 'Anotar y ver tabla →',
          className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white',
          style: 'background:#035388;',
          keepOpen: true,
          onClick: () => {
            commitSspPendingRound();
            tapHaptic(8);
            renderSspModal(0);
          },
        },
      ];
    }
  } else {
    if (reachedTarget || hasMermaidsWin) {
      actions = [
        {
          label: `+ R${roundsPlayed + 1}`,
          keepOpen: true,
          onClick: () => {
            sspState.tabIdx = 0;
            sspState.roundMode = 'stop';
            tapHaptic(6);
            renderSspModal(0);
          },
        },
        {
          label: 'Pasar totales al registro',
          className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
          onClick: () => applySspToDraft(),
        },
      ];
    } else {
      actions = [
        roundsPlayed > 0
          ? {
              label: 'Finalizar',
              className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/14 text-inkMuted dark:text-white/75',
              onClick: () => applySspToDraft(),
            }
          : { label: 'Cerrar' },
        {
          label: `Ronda ${roundsPlayed + 1} →`,
          className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white',
          style: 'background:#035388;',
          keepOpen: true,
          onClick: () => {
            sspState.tabIdx = 0;
            sspState.roundMode = 'stop';
            tapHaptic(7);
            renderSspModal(0);
          },
        },
      ];
    }
  }

  openCalcModal({
    kind: 'ssp',
    resetScroll: restoreY === 0,
    syncActions: true,
    title: 'Sea Salt & Paper',
    subtitle: tabIdx === 0 ? `Ronda ${displayRoundNum} · Meta ${target} pts` : `Tabla · ${roundsPlayed} ${roundsPlayed === 1 ? 'ronda' : 'rondas'}`,
    bodyHtml: `<div>${dockHtml}${contentHtml}</div>`,
    actions,
    onSwipeStep: (delta) => {
      const nextT = Math.max(0, Math.min(1, tabIdx + delta));
      if (nextT !== tabIdx) {
        sspState.tabIdx = nextT;
        tapHaptic(6);
        renderSspModal(0);
      }
    },
  });

  const bodyEl = document.getElementById('modal-body');
  bodyEl.onclick = (e) => {
    const el = e.target.closest('[data-ssp]');
    if (!el) return;
    tapHaptic(6);
    const act = el.dataset.ssp;

    if (act === 'tab') {
      const nextT = Number(el.dataset.idx) || 0;
      if (nextT !== sspState.tabIdx) {
        sspState.tabIdx = nextT;
        renderSspModal(0);
      }
    } else if (act === 'bump-pts') {
      const i = Number(el.dataset.idx);
      const d = Number(el.dataset.delta) || 0;
      sspState.players[i].pendingPts = Math.max(0, Math.min(99, (Number(sspState.players[i].pendingPts) || 0) + d));
      syncSspRoundDom(bodyEl);
    } else if (act === 'bump-color') {
      const i = Number(el.dataset.idx);
      const d = Number(el.dataset.delta) || 0;
      sspState.players[i].pendingColor = Math.max(0, Math.min(20, (Number(sspState.players[i].pendingColor) || 0) + d));
      syncSspRoundDom(bodyEl);
    } else if (act === 'set-caller') {
      sspState.callerIdx = Number(el.dataset.idx) || 0;
      syncSspRoundDom(bodyEl);
    } else if (act === 'set-target') {
      sspState.target = Number(el.dataset.val) || 40;
      renderSspModal();
    } else if (act === 'set-mode') {
      const val = el.dataset.val;
      sspState.roundMode = (val === 'last_chance' || val === 'mermaids') ? val : 'stop';
      renderSspModal();
    } else if (act === 'set-mermaids') {
      const i = Number(el.dataset.idx);
      sspState.mermaidsWinnerIdx = sspState.mermaidsWinnerIdx === i ? -1 : i;
      renderSspModal();
    } else if (act === 'clear-mermaids') {
      sspState.mermaidsWinnerIdx = -1;
      if (sspState.roundMode === 'mermaids') sspState.roundMode = 'stop';
      renderSspModal();
    } else if (act === 'edit-round') {
      const rI = Number(el.dataset.ridx);
      if (rI >= 0 && rI < (sspState.players[0]?.rounds.length || 0)) {
        const logEntry = sspState.roundLog?.[rI];
        sspState.editingRoundIdx = rI;
        sspState.roundMode = logEntry?.mode === 'last_chance' ? 'last_chance' : 'stop';
        sspState.callerIdx = Math.max(0, Math.min(sspState.players.length - 1, Number(logEntry?.callerIdx) || 0));
        sspState.players.forEach((plObj, i) => {
          plObj.pendingPts = logEntry && Array.isArray(logEntry.rawPts)
            ? (Number(logEntry.rawPts[i]) || 0)
            : (Number(plObj.rounds[rI]) || 0);
          plObj.pendingColor = logEntry && Array.isArray(logEntry.colors)
            ? (Number(logEntry.colors[i]) || 0)
            : 0;
        });
        sspState.tabIdx = 0;
        renderSspModal(0);
      }
    } else if (act === 'cancel-edit') {
      sspState.editingRoundIdx = -1;
      sspState.roundMode = 'stop';
      sspState.players.forEach((plObj) => {
        plObj.pendingPts = 0;
        plObj.pendingColor = 0;
      });
      sspState.tabIdx = 1;
      renderSspModal(0);
    } else if (act === 'undo-round') {
      sspState.players.forEach((plObj) => { plObj.rounds.pop(); });
      if (Array.isArray(sspState.roundLog)) sspState.roundLog.pop();
      if (sspState.editingRoundIdx >= (sspState.players[0]?.rounds.length || 0)) {
        sspState.editingRoundIdx = -1;
      }
      renderSspModal();
    } else if (act === 'reset-all') {
      sspState = null;
      openSspScorer();
    }
  };

  bodyEl.querySelectorAll('[data-ssp-in="pts"]').forEach((inp) => {
    inp.addEventListener('input', (e) => {
      const i = Number(e.target.dataset.idx);
      sspState.players[i].pendingPts = Math.max(0, Math.min(99, Number(e.target.value) || 0));
      syncSspRoundDom(bodyEl, { skipInputIdx: i });
    });
  });
}

// -------------------------------------------------------------------------
// MARCADOR EN VIVO: FLAMECRAFT v1.0 (REPUTACIÓN + MONEDAS + DRAGONES LUNA + DESEMPATE OFICIAL)
// -------------------------------------------------------------------------
const FLAMECRAFT_TABS = [
  { id: 'score',   label: 'Puntuación' },
  { id: 'summary', label: 'Final' },
];

function makeEmptyFlamecraftPlayer(name) {
  return {
    name,
    rep: 0,
    coins: 0,
    moonCards: [],
    handDragons: 0,
    remGoods: 0,
  };
}

function normalizeFlamecraftPlayer(raw, fallbackName) {
  const base = makeEmptyFlamecraftPlayer(fallbackName || raw?.name || 'Jugador');
  if (!raw || typeof raw !== 'object') return base;
  base.rep = Math.max(0, Number(raw.rep) || 0);
  base.coins = Math.max(0, Number(raw.coins) || 0);
  base.moonCards = Array.isArray(raw.moonCards) ? raw.moonCards.map((v) => Math.max(0, Number(v) || 0)).filter((v) => v > 0) : [];
  base.handDragons = Math.max(0, Number(raw.handDragons) || 0);
  base.remGoods = Math.max(0, Number(raw.remGoods) || 0);
  return base;
}

function calcFlamecraftPlayer(p) {
  const rep = Math.max(0, Number(p.rep) || 0);
  const coins = Math.max(0, Number(p.coins) || 0);
  const moonPts = (p.moonCards || []).reduce((a, b) => a + (Number(b) || 0), 0);
  const handDragons = Math.max(0, Number(p.handDragons) || 0);
  const remGoods = Math.max(0, Number(p.remGoods) || 0);
  const total = rep + coins + moonPts;
  // Desempate oficial: 1.º Dragones Artesanos en mano, 2.º bienes sobrantes
  const tieKey = handDragons * 1000 + remGoods;
  return { rep, coins, moonPts, handDragons, remGoods, total, tieKey };
}

function openFlamecraftScorer() {
  if (!flamecraftState) hydrateCalculatorFromDraft('flamecraft');
  const names = draft.players.map((p, i) => p.name.trim() || `Jugador ${i + 1}`);
  if (!flamecraftState || !Array.isArray(flamecraftState.players) || flamecraftState.players.length !== names.length) {
    flamecraftState = {
      activeIdx: 0,
      tabIdx: 0,
      tiebreakOpen: false,
      players: names.map((name) => makeEmptyFlamecraftPlayer(name)),
    };
  } else {
    flamecraftState.tabIdx = Math.max(0, Math.min(1, Number(flamecraftState.tabIdx) || 0));
    flamecraftState.activeIdx = Math.max(0, Math.min(names.length - 1, Number(flamecraftState.activeIdx) || 0));
    flamecraftState.players = flamecraftState.players.map((p, i) => normalizeFlamecraftPlayer(p, names[i]));
  }
  renderFlamecraftModal(0);
}

function applyFlamecraftToDraft() {
  draft.calcSnapshot = { kind: 'flamecraft', state: JSON.parse(JSON.stringify(flamecraftState)) };
  const calcs = flamecraftState.players.map(calcFlamecraftPlayer);
  draft.scoreBreakdown = flamecraftState.players.map((p, idx) => {
    const c = calcs[idx];
    return {
      kind: 'flamecraft',
      jugador: p.name,
      total: c.total,
      items: [
        { l: 'Reputación', v: c.rep },
        { l: 'Monedas', v: c.coins },
        { l: 'Dragones Luna', v: c.moonPts },
      ],
      tieNote: (c.handDragons > 0 || c.remGoods > 0)
        ? `Desempate: ${c.handDragons} drag. mano · ${c.remGoods} bienes`
        : '',
    };
  });

  calcs.forEach((c, idx) => {
    if (draft.players[idx]) draft.players[idx].score = String(c.total);
  });

  const maxScore = Math.max(...calcs.map((c) => c.total));
  const tied = calcs.map((c, idx) => (c.total === maxScore ? idx : -1)).filter((i) => i >= 0);
  if (tied.length > 1) {
    const bestTk = Math.max(...tied.map((i) => calcs[i].tieKey));
    const minTk = Math.min(...tied.map((i) => calcs[i].tieKey));
    if (bestTk > minTk) {
      draft.manualWinnerOverride = true;
      draft.players.forEach((p, idx) => {
        p.winner = tied.includes(idx) && calcs[idx].tieKey === bestTk;
      });
      showToast('Totales de Flamecraft pasados (desempate aplicado)', 'success');
    } else {
      draft.manualWinnerOverride = false;
      syncAutoWinners();
      showToast('Totales y desglose de Flamecraft pasados', 'success');
    }
  } else {
    draft.manualWinnerOverride = false;
    syncAutoWinners();
    showToast('Totales y desglose de Flamecraft pasados', 'success');
  }

  saveDraftLocal();
  renderLogTab();
}

function renderFlamecraftModal(restoreY = null) {
  const tabIdx = Math.max(0, Math.min(1, Number(flamecraftState.tabIdx) || 0));
  flamecraftState.tabIdx = tabIdx;
  const players = flamecraftState.players;
  const pl = players[flamecraftState.activeIdx];
  const allCalcs = players.map(calcFlamecraftPlayer);
  const cur = allCalcs[flamecraftState.activeIdx];
  const totals = allCalcs.map((c) => c.total);
  const maxVal = totals.length > 0 ? Math.max(...totals) : 0;
  const minVal = totals.length > 0 ? Math.min(...totals) : 0;
  const soleLeader = totals.length > 1 && maxVal > minVal && totals.filter((v) => v === maxVal).length === 1;

  const dockPlayersHtml = `
    <div class="wiz-live-row">
      <div class="wiz-live-scroll no-scrollbar flex-1">
        ${players.map((p, i) => {
          const isSel = tabIdx === 0 && i === flamecraftState.activeIdx;
          const isLead = soleLeader && allCalcs[i].total === maxVal;
          return `
            <button type="button" data-fl="player" data-idx="${i}" data-wiz-live-chip="${i}"
              class="btn-tap wiz-live-chip ttr-p-chip ${isSel ? 'is-selected' : (isLead ? 'is-leader' : '')}">
              <span class="w-2 h-2 rounded-full shrink-0" style="background:${isSel ? '#FFFFFF' : getPlayerColor(p.name)};"></span>
              <span class="wiz-live-name">${esc(p.name)}</span>
              <strong class="font-mono-num wiz-live-val" data-wiz-live-val="${i}">${allCalcs[i].total}</strong>
            </button>
          `;
        }).join('')}
      </div>
      <button type="button" data-fl="reset-all" class="btn-tap wiz-dark-ico shrink-0" title="Reiniciar Flamecraft" aria-label="Reiniciar">
        <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
      </button>
    </div>
  `;

  const dockHtml = `
    <div class="calc-sticky-dock">
      ${dockPlayersHtml}
      <div class="wiz-tabs-bar" style="grid-template-columns: repeat(2, minmax(0, 1fr));" role="tablist">
        ${FLAMECRAFT_TABS.map((t, idx) => `
          <button type="button" data-fl="tab" data-idx="${idx}" role="tab" aria-selected="${idx === tabIdx ? 'true' : 'false'}"
            class="btn-tap wiz-tab-btn ${idx === tabIdx ? 'is-active' : ''}">
            <span>${t.label}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;

  let contentHtml = '';
  if (tabIdx === 0) {
    const moonPresets = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12];
    contentHtml = `
      <div class="space-y-3 anim-in">
        <!-- Reputación en tablero -->
        <div class="wiz-card" style="--p-col:${getPlayerColor(pl.name)};">
          <div class="wiz-card-head">
            <div class="flex items-center gap-2 min-w-0">
              ${renderPlayerAvatarHtml(pl.name, 'w-7 h-7 text-[10px]')}
              <div class="min-w-0">
                <div class="font-display text-xs font-extrabold text-ink dark:text-white truncate">Reputación en tablero · ${esc(pl.name)}</div>
                <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/55">Posición final en el track de Reputación</div>
              </div>
            </div>
            <span class="font-mono-num text-xs font-extrabold text-[#E05A2B] dark:text-orange-300 shrink-0" data-fl-tot="${flamecraftState.activeIdx}">${cur.total} pts</span>
          </div>
          <div class="p-3.5 pt-3">
            <div class="flex items-center gap-2">
              <button type="button" data-fl="bump" data-key="rep" data-delta="-5" class="btn-tap wiz-v9-quick is-neg">−5</button>
              <button type="button" data-fl="bump" data-key="rep" data-delta="-1" class="btn-tap wiz-v9-btn is-lg">−</button>
              <input type="number" inputmode="numeric" data-fl-in="rep" value="${pl.rep || ''}" placeholder="0"
                class="wiz-v9-input is-hero flex-1 tabular-nums" />
              <button type="button" data-fl="bump" data-key="rep" data-delta="1" class="btn-tap wiz-v9-btn is-lg">+</button>
              <button type="button" data-fl="bump" data-key="rep" data-delta="5" class="btn-tap wiz-v9-quick" style="--q-col:#E05A2B;">+5</button>
            </div>
          </div>
        </div>

        <!-- Monedas sobrantes (1 pt c/u) -->
        <div class="wiz-card" style="--p-col:#D97706;">
          <div class="wiz-card-row">
            <div class="min-w-0 flex-1">
              <div class="font-display text-xs font-extrabold text-ink dark:text-white">Monedas sobrantes</div>
              <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/55 mt-0.5">1 pt de Reputación por moneda</div>
            </div>
            <div class="wiz-stepper-v9 shrink-0">
              <button type="button" data-fl="bump" data-key="coins" data-delta="-1" class="btn-tap wiz-v9-btn">−</button>
              <input type="number" inputmode="numeric" data-fl-in="coins" value="${pl.coins || ''}" placeholder="0"
                class="wiz-v9-input is-inline tabular-nums" />
              <button type="button" data-fl="bump" data-key="coins" data-delta="1" class="btn-tap wiz-v9-btn">+</button>
            </div>
          </div>
        </div>

        <!-- Dragones Selectos de Luna -->
        <div class="wiz-card" style="--p-col:#7C3AED;">
          <div class="p-3.5 space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0">
                <div class="font-display text-xs font-extrabold text-ink dark:text-white">Dragones Selectos (Luna)</div>
                <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/55 mt-0.5">Toca los puntos de cada carta de Luna cumplida</div>
              </div>
              <span class="font-mono-num px-2 py-0.5 rounded-lg bg-violet-500/14 text-violet-700 dark:text-violet-300 text-xs font-extrabold tabular-nums shrink-0">+${cur.moonPts} pts</span>
            </div>

            <div class="grid grid-cols-5 gap-1.5">
              ${moonPresets.map((v) => `
                <button type="button" data-fl="add-moon" data-val="${v}"
                  class="btn-tap h-8 rounded-lg bg-canvas dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 font-mono-num text-xs font-extrabold tabular-nums text-ink dark:text-white">
                  +${v}
                </button>
              `).join('')}
            </div>

            <div class="flex items-center gap-1.5">
              <input id="fl-custom-moon" type="number" inputmode="numeric" min="1" max="50" placeholder="Otro valor..."
                class="flex-1 min-w-0 h-8 input-pro rounded-lg px-2.5 font-mono-num text-xs font-bold text-ink dark:text-white outline-none" />
              <button type="button" data-fl="add-moon-custom"
                class="btn-tap px-3 h-8 rounded-lg bg-violet-500/14 text-violet-700 dark:text-violet-300 border border-violet-500/25 text-xs font-extrabold shrink-0">
                + Añadir
              </button>
            </div>

            <div class="flex items-center justify-between gap-2 pt-0.5 text-[11px]">
              <div class="min-w-0 truncate text-inkMuted dark:text-white/60">
                ${pl.moonCards.length > 0
                  ? `Cartas: <strong class="font-mono-num text-ink dark:text-white tabular-nums">${pl.moonCards.join(' + ')}</strong>`
                  : 'Sin cartas de Luna sumadas aún'}
              </div>
              ${pl.moonCards.length > 0 ? `<button type="button" data-fl="undo-moon" class="btn-tap px-2 h-7 rounded-lg text-coralBrand font-bold text-xs shrink-0">Deshacer</button>` : ''}
            </div>
          </div>
        </div>
      </div>
    `;
  } else {
    const maxScore = Math.max(1, ...allCalcs.map((c) => c.total));
    const ranked = players.map((p, i) => ({
      idx: i,
      name: p.name,
      calc: allCalcs[i],
    })).sort((a, b) => (b.calc.total - a.calc.total) || (b.calc.tieKey - a.calc.tieKey) || a.name.localeCompare(b.name, 'es'));

    const topTotal = ranked[0]?.calc.total || 0;
    const topTie = ranked[0]?.calc.tieKey || 0;
    const hasTopTie = ranked.filter((r) => r.calc.total === topTotal && topTotal > 0).length > 1;
    const showTieBlock = hasTopTie || Boolean(flamecraftState.tiebreakOpen);

    contentHtml = `
      <div class="space-y-3 anim-in">
        <div class="wiz-board-card">
          <div class="wiz-board-head">
            <span class="font-mono-num text-[10px] font-bold uppercase tracking-[0.11em] text-inkMuted dark:text-white/55">Clasificación Final · Flamecraft</span>
            <span class="font-mono-num text-[10px] font-semibold text-inkMuted dark:text-white/45">Puntos</span>
          </div>
          <div class="wiz-board-list">
            ${ranked.map((row, pos) => {
              const c = row.calc;
              const isWin = c.total === topTotal && c.tieKey === topTie && topTotal > 0;
              return `
                <div class="wiz-board-row ${isWin ? 'is-leader' : ''}">
                  <div class="flex items-center gap-2.5 min-w-0 flex-1">
                    <span class="wiz-board-rank">
                      ${isWin
                        ? `<span class="star-glyph text-[14px] text-amber-500 leading-none">★</span>`
                        : `<span class="font-mono-num text-[11px] font-bold text-inkMuted/70 dark:text-white/45">#${pos + 1}</span>`}
                    </span>
                    <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${getPlayerColor(row.name)};"></span>
                    <div class="min-w-0 flex-1">
                      <div class="font-display text-[14.5px] ${isWin ? 'font-extrabold text-ink dark:text-white' : 'font-bold text-ink/85 dark:text-white/85'} truncate leading-tight">${esc(row.name)}</div>
                      <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/50 mt-0.5 truncate">
                        Rep:${c.rep} · Mon:${c.coins} · Luna:${c.moonPts}
                      </div>
                      ${renderWizBreakdownBarHtml([
                        { label: 'Reputación', val: c.rep, color: '#E05A2B' },
                        { label: 'Monedas', val: c.coins, color: '#D97706' },
                        { label: 'Dragones Luna', val: c.moonPts, color: '#7C3AED' },
                      ], maxScore)}
                    </div>
                  </div>
                  <span class="wiz-board-total tabular-nums ${isWin ? 'is-leader' : ''}">${c.total}</span>
                </div>
              `;
            }).join('')}
          </div>
          <div class="wiz-board-legend font-mono-num">
            <span><i style="background:#E05A2B;"></i>Reputación</span>
            <span><i style="background:#D97706;"></i>Monedas</span>
            <span><i style="background:#7C3AED;"></i>Dragones Luna</span>
          </div>
        </div>

        ${showTieBlock ? `
          <div class="wiz-card ${hasTopTie ? 'is-tie-card' : ''}" style="--p-col:#E05A2B;">
            <div class="wiz-card-head">
              <div>
                <div class="font-display text-xs font-bold text-ink dark:text-white">${hasTopTie ? 'Empate en cabeza · Desempate oficial' : 'Desempate oficial'}</div>
                <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/50">1.º Dragones Artesanos en mano · 2.º Bienes sobrantes</div>
              </div>
            </div>
            <div class="wiz-card-list">
              ${players.map((p, i) => `
                <div class="wiz-card-subrow">
                  <span class="text-xs font-bold text-ink dark:text-white truncate flex-1">${esc(p.name)}</span>
                  <div class="flex items-center gap-2 shrink-0">
                    <div class="flex items-center gap-1">
                      <span class="font-mono-num text-[9.5px] text-inkMuted">Drag.</span>
                      <div class="wiz-stepper-v9 is-compact">
                        <button type="button" data-fl="bump-p" data-idx="${i}" data-key="handDragons" data-delta="-1" class="btn-tap wiz-v9-btn">−</button>
                        <span class="wiz-v9-val tabular-nums ${p.handDragons > 0 ? 'is-set' : ''}">${p.handDragons}</span>
                        <button type="button" data-fl="bump-p" data-idx="${i}" data-key="handDragons" data-delta="1" class="btn-tap wiz-v9-btn">+</button>
                      </div>
                    </div>
                    <div class="flex items-center gap-1">
                      <span class="font-mono-num text-[9.5px] text-inkMuted">Bien.</span>
                      <div class="wiz-stepper-v9 is-compact">
                        <button type="button" data-fl="bump-p" data-idx="${i}" data-key="remGoods" data-delta="-1" class="btn-tap wiz-v9-btn">−</button>
                        <span class="wiz-v9-val tabular-nums ${p.remGoods > 0 ? 'is-set' : ''}">${p.remGoods}</span>
                        <button type="button" data-fl="bump-p" data-idx="${i}" data-key="remGoods" data-delta="1" class="btn-tap wiz-v9-btn">+</button>
                      </div>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : `
          <button type="button" data-fl="toggle-tiebreak"
            class="btn-tap w-full py-2.5 px-3 rounded-xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 text-[11px] font-bold text-inkMuted dark:text-white/60">
            + Anotar dragones en mano / bienes (desempate opcional)
          </button>
        `}
      </div>
    `;
  }

  const actions = [
    {
      label: tabIdx === 0 ? 'Cerrar' : '← Puntuación',
      keepOpen: tabIdx > 0,
      onClick: () => {
        if (tabIdx > 0) {
          flamecraftState.tabIdx = 0;
          tapHaptic(5);
          renderFlamecraftModal(0);
        }
      },
    },
    tabIdx === 0
      ? {
          label: 'Ver clasificación →',
          className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white',
          style: 'background:#E05A2B;',
          keepOpen: true,
          onClick: () => {
            flamecraftState.tabIdx = 1;
            tapHaptic(6);
            renderFlamecraftModal(0);
          },
        }
      : {
          label: 'Pasar totales al registro',
          className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
          onClick: () => applyFlamecraftToDraft(),
        },
  ];

  openCalcModal({
    kind: 'flamecraft',
    resetScroll: restoreY === 0,
    syncActions: true,
    title: 'Flamecraft',
    subtitle: tabIdx === 1 ? 'Resumen final y desempate oficial' : `Puntuación · ${pl.name}`,
    bodyHtml: `<div>${dockHtml}${contentHtml}</div>`,
    actions,
    onSwipeStep: (delta) => {
      const nextT = Math.max(0, Math.min(1, tabIdx + delta));
      if (nextT !== tabIdx) {
        flamecraftState.tabIdx = nextT;
        tapHaptic(6);
        renderFlamecraftModal(0);
      }
    },
  });

  const bodyEl = document.getElementById('modal-body');
  bodyEl.onclick = (e) => {
    const el = e.target.closest('[data-fl]');
    if (!el) return;
    tapHaptic(6);
    const act = el.dataset.fl;
    const p = flamecraftState.players[flamecraftState.activeIdx];
    if (act === 'tab') {
      flamecraftState.tabIdx = Number(el.dataset.idx) || 0;
      renderFlamecraftModal(0);
    } else if (act === 'player') {
      flamecraftState.activeIdx = Number(el.dataset.idx) || 0;
      if (flamecraftState.tabIdx === 1) flamecraftState.tabIdx = 0;
      renderFlamecraftModal();
    } else if (act === 'bump') {
      const k = el.dataset.key;
      const d = Number(el.dataset.delta) || 0;
      p[k] = Math.max(0, (Number(p[k]) || 0) + d);
      renderFlamecraftModal();
    } else if (act === 'bump-p') {
      const i = Number(el.dataset.idx);
      const k = el.dataset.key;
      const d = Number(el.dataset.delta) || 0;
      flamecraftState.players[i][k] = Math.max(0, (Number(flamecraftState.players[i][k]) || 0) + d);
      renderFlamecraftModal();
    } else if (act === 'add-moon') {
      const v = Number(el.dataset.val) || 0;
      if (v > 0) p.moonCards.push(v);
      renderFlamecraftModal();
    } else if (act === 'add-moon-custom') {
      const inp = document.getElementById('fl-custom-moon');
      const v = Math.max(0, Math.min(50, Number(inp?.value) || 0));
      if (v > 0) {
        p.moonCards.push(v);
        renderFlamecraftModal();
      } else if (inp) {
        inp.focus();
      }
    } else if (act === 'undo-moon') {
      p.moonCards.pop();
      renderFlamecraftModal();
    } else if (act === 'toggle-tiebreak') {
      flamecraftState.tiebreakOpen = !flamecraftState.tiebreakOpen;
      renderFlamecraftModal();
    } else if (act === 'reset-all') {
      flamecraftState = null;
      openFlamecraftScorer();
    }
  };

  bodyEl.querySelectorAll('[data-fl-in]').forEach((inp) => {
    inp.addEventListener('input', (e) => {
      const k = e.target.dataset.flIn;
      const p = flamecraftState.players[flamecraftState.activeIdx];
      p[k] = Math.max(0, Number(e.target.value) || 0);
      const upd = flamecraftState.players.map(calcFlamecraftPlayer);
      syncWizLiveBoardDom(upd.map((c) => c.total));
      const totEl = bodyEl.querySelector(`[data-fl-tot="${flamecraftState.activeIdx}"]`);
      if (totEl) totEl.textContent = `${upd[flamecraftState.activeIdx].total} pts`;
    });
  });

  const flCustomMoon = document.getElementById('fl-custom-moon');
  if (flCustomMoon) {
    flCustomMoon.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const v = Math.max(0, Math.min(50, Number(flCustomMoon.value) || 0));
        if (v > 0) {
          flamecraftState.players[flamecraftState.activeIdx].moonCards.push(v);
          tapHaptic(6);
          renderFlamecraftModal();
        }
      }
    });
  }
}


// -------------------------------------------------------------------------
// MARCADOR EN VIVO: CASTLE COMBO v7.0 (CARTAS LIMPIAS · NUMPAD 3×4 · BOTÓN INTELIGENTE · MARGEN EN 3×3)
// -------------------------------------------------------------------------
const CASTLE_COMBO_TABS = [
  { id: 'grid',    label: 'Mesa 3×3' },
  { id: 'summary', label: 'Final' },
];

function ccIconSvg(kind, cls = 'w-4 h-4') {
  const map = {
    key: `<circle cx="8" cy="15" r="3.8" fill="#F59E0B" fill-opacity="0.22" stroke="#B45309" stroke-width="1.9"/><path d="M11 12.2 19.2 4M16.4 6.8l2.5 2.5M14.1 9.1l2.1 2.1" fill="none" stroke="#B45309" stroke-width="1.9" stroke-linecap="round"/>`,
    gold: `<circle cx="12" cy="12" r="8.2" fill="#FACC15" fill-opacity="0.28" stroke="#B45309" stroke-width="1.85"/><circle cx="12" cy="12" r="4.6" fill="none" stroke="#B45309" stroke-width="1.3" stroke-dasharray="2 1.8"/><path d="M12 9.2v5.6" stroke="#B45309" stroke-width="1.6" stroke-linecap="round"/>`,
    facedown: `<rect x="4.5" y="3.5" width="15" height="17" rx="2.5" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.75" stroke-dasharray="3 2"/><path d="M9 9l6 6M15 9l-6 6" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/>`,
  };
  return `<svg class="${cls} shrink-0" viewBox="0 0 24 24" aria-hidden="true">${map[kind] || map.key}</svg>`;
}

function makeEmptyCastleComboPlayer(name) {
  return {
    name,
    grid: [null, null, null, null, null, null, null, null, null],
    faceDown: [false, false, false, false, false, false, false, false, false],
    keys: 0,
    gold: 0,
  };
}

function normalizeCastleComboPlayer(raw, fallbackName) {
  const base = makeEmptyCastleComboPlayer(fallbackName || raw?.name || 'Jugador');
  if (!raw || typeof raw !== 'object') return base;
  if (Array.isArray(raw.grid)) {
    base.grid = Array.from({ length: 9 }, (_, idx) => {
      const v = raw.grid[idx];
      if (v === null || v === undefined || v === '') return null;
      const n = Number(v);
      return isNaN(n) ? null : Math.max(0, Math.min(99, n));
    });
  }
  if (Array.isArray(raw.faceDown)) {
    base.faceDown = Array.from({ length: 9 }, (_, idx) => Boolean(raw.faceDown[idx]));
  }
  base.keys = Math.max(0, Math.min(40, Number(raw.keys) || 0));
  base.gold = Math.max(0, Math.min(99, Number(raw.gold) || 0));
  return base;
}

function calcCastleComboPlayer(p) {
  const g = Array.isArray(p.grid) ? p.grid : [];
  const fd = Array.isArray(p.faceDown) ? p.faceDown : [];
  let cardsPts = 0;
  let filledCount = 0;
  let faceDownCount = 0;
  let maxCard = 0;
  let maxCardIdx = -1;

  for (let i = 0; i < 9; i++) {
    if (fd[i]) {
      filledCount++;
      faceDownCount++;
    } else if (g[i] !== null && g[i] !== undefined) {
      const val = Math.max(0, Number(g[i]) || 0);
      cardsPts += val;
      filledCount++;
      if (val > maxCard) {
        maxCard = val;
        maxCardIdx = i;
      }
    }
  }
  const keys = Math.max(0, Number(p.keys) || 0);
  const gold = Math.max(0, Number(p.gold) || 0);
  const total = cardsPts + keys;
  return { cardsPts, keys, gold, filledCount, faceDownCount, maxCard, maxCardIdx, total };
}

function openCastleComboScorer() {
  if (!castleComboState) hydrateCalculatorFromDraft('castlecombo');
  const names = draft.players.map((p, i) => p.name.trim() || `Jugador ${i + 1}`);
  if (!castleComboState || !Array.isArray(castleComboState.players) || castleComboState.players.length !== names.length) {
    castleComboState = {
      activeIdx: 0,
      tabIdx: 0,
      activeSlot: 0,
      slotOverwrite: true,
      tiebreakOpen: false,
      lastActionSig: '',
      players: names.map((name) => makeEmptyCastleComboPlayer(name)),
    };
  } else {
    castleComboState.tabIdx = Math.max(0, Math.min(1, Number(castleComboState.tabIdx) || 0));
    castleComboState.activeIdx = Math.max(0, Math.min(names.length - 1, Number(castleComboState.activeIdx) || 0));
    castleComboState.activeSlot = Math.max(0, Math.min(8, Number(castleComboState.activeSlot) || 0));
    castleComboState.slotOverwrite = true;
    castleComboState.lastActionSig = '';
    castleComboState.players = castleComboState.players.map((p, i) => normalizeCastleComboPlayer(p, names[i]));
  }
  renderCastleComboModal(0);
}

function applyCastleComboToDraft() {
  draft.calcSnapshot = { kind: 'castlecombo', state: JSON.parse(JSON.stringify(castleComboState)) };
  const calcs = castleComboState.players.map(calcCastleComboPlayer);
  draft.scoreBreakdown = castleComboState.players.map((p, idx) => {
    const c = calcs[idx];
    const notes = [];
    if (c.maxCard > 0) notes.push(`Máx: ${c.maxCard}`);
    if (c.faceDownCount > 0) notes.push(`${c.faceDownCount} ${c.faceDownCount === 1 ? 'dorso' : 'dorsos'}`);
    if (c.gold > 0) notes.push(`Oro: ${c.gold}`);
    return {
      kind: 'castlecombo',
      jugador: p.name,
      total: c.total,
      items: [
        { l: 'Cartas (3×3)', v: c.cardsPts },
        { l: 'Llaves', v: c.keys },
      ],
      tieNote: notes.join(' · '),
    };
  });

  calcs.forEach((c, idx) => {
    if (draft.players[idx]) draft.players[idx].score = String(c.total);
  });

  const maxScore = Math.max(...calcs.map((c) => c.total));
  const tied = calcs.map((c, idx) => (c.total === maxScore ? idx : -1)).filter((i) => i >= 0);
  if (tied.length > 1) {
    const bestGold = Math.max(...tied.map((i) => calcs[i].gold));
    const minGold = Math.min(...tied.map((i) => calcs[i].gold));
    if (bestGold > minGold) {
      draft.manualWinnerOverride = true;
      draft.players.forEach((p, idx) => {
        p.winner = tied.includes(idx) && calcs[idx].gold === bestGold;
      });
      showToast('Totales de Castle Combo pasados (desempate por oro)', 'success');
    } else {
      draft.manualWinnerOverride = false;
      syncAutoWinners();
      showToast('Totales y mesa 3×3 de Castle Combo pasados', 'success');
    }
  } else {
    draft.manualWinnerOverride = false;
    syncAutoWinners();
    showToast('Totales y mesa 3×3 de Castle Combo pasados', 'success');
  }

  saveDraftLocal();
  renderLogTab();
}

function findNextUnfinishedCastleComboPlayerIdx() {
  const players = castleComboState.players;
  const n = players.length;
  const curIdx = castleComboState.activeIdx;
  for (let step = 1; step < n; step++) {
    const cand = (curIdx + step) % n;
    if (calcCastleComboPlayer(players[cand]).filledCount < 9) return cand;
  }
  return -1;
}

function buildCastleComboActions() {
  const tabIdx = castleComboState.tabIdx;
  if (tabIdx === 1) {
    return {
      sig: 'final',
      actions: [
        {
          label: '← Mesa 3×3',
          keepOpen: true,
          onClick: () => {
            castleComboState.tabIdx = 0;
            tapHaptic(5);
            renderCastleComboModal(0);
          },
        },
        {
          label: 'Pasar totales al registro',
          className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
          onClick: () => applyCastleComboToDraft(),
        },
      ],
    };
  }

  const players = castleComboState.players;
  const curPl = players[castleComboState.activeIdx];
  const curCalc = calcCastleComboPlayer(curPl);
  const allDone = players.every((p) => calcCastleComboPlayer(p).filledCount >= 9);
  const nextUnfinished = findNextUnfinishedCastleComboPlayerIdx();

  let primaryBtn;
  let sig = '';

  if (allDone) {
    sig = 'all-done';
    primaryBtn = {
      label: 'Ver clasificación →',
      className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white',
      style: 'background:#1D4ED8;',
      keepOpen: true,
      onClick: () => {
        castleComboState.tabIdx = 1;
        tapHaptic(6);
        renderCastleComboModal(0);
      },
    };
  } else if (curCalc.filledCount >= 9 && nextUnfinished >= 0) {
    const nextName = players[nextUnfinished].name;
    sig = `next-p-ready-${nextUnfinished}-${nextName}`;
    primaryBtn = {
      label: `Siguiente: ${nextName} →`,
      className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white',
      style: 'background:#047857;',
      keepOpen: true,
      onClick: () => {
        castleComboState.activeIdx = nextUnfinished;
        const np = castleComboState.players[nextUnfinished];
        const firstEmpty = np.grid.findIndex((v, idx) => !np.faceDown?.[idx] && (v === null || v === undefined));
        castleComboState.activeSlot = firstEmpty >= 0 ? firstEmpty : 0;
        castleComboState.slotOverwrite = true;
        tapHaptic(6);
        renderCastleComboModal(0);
      },
    };
  } else if (nextUnfinished >= 0) {
    const nextName = players[nextUnfinished].name;
    sig = `next-p-pending-${nextUnfinished}-${nextName}`;
    primaryBtn = {
      label: `Siguiente: ${nextName} →`,
      className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white',
      style: 'background:#1D4ED8;',
      keepOpen: true,
      onClick: () => {
        castleComboState.activeIdx = nextUnfinished;
        const np = castleComboState.players[nextUnfinished];
        const firstEmpty = np.grid.findIndex((v, idx) => !np.faceDown?.[idx] && (v === null || v === undefined));
        castleComboState.activeSlot = firstEmpty >= 0 ? firstEmpty : 0;
        castleComboState.slotOverwrite = true;
        tapHaptic(6);
        renderCastleComboModal(0);
      },
    };
  } else {
    // Último jugador incompleto: el botón principal guía a la siguiente casilla libre hasta completar 9/9
    sig = `next-card-${curCalc.filledCount}`;
    primaryBtn = {
      label: `Siguiente carta (${curCalc.filledCount}/9) →`,
      className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white',
      style: 'background:#1D4ED8;',
      keepOpen: true,
      onClick: () => {
        const bodyEl = document.getElementById('modal-body');
        const p = castleComboState.players[castleComboState.activeIdx];
        const sIdx = castleComboState.activeSlot;
        if (sIdx < 8) {
          castleComboState.activeSlot = sIdx + 1;
        } else {
          const firstEmpty = p.grid.findIndex((v, idx) => !p.faceDown?.[idx] && (v === null || v === undefined));
          castleComboState.activeSlot = firstEmpty >= 0 ? firstEmpty : 0;
        }
        castleComboState.slotOverwrite = true;
        tapHaptic(6);
        syncCastleComboGridDom(bodyEl);
      },
    };
  }

  return {
    sig,
    actions: [
      { label: 'Cerrar' },
      primaryBtn,
    ],
  };
}

function getCastleComboTileSpec(val, isFaceDown, isAct, isMvp, slotIdx) {
  const baseStyle = 'position:relative; height:45px; padding:4px; display:flex; align-items:center; justify-content:center; border-radius:10px; overflow:hidden; transition:all .14s ease;';
  const isEmpty = !isFaceDown && (val === null || val === undefined);

  // Casilla seleccionada: azul real sólido con texto blanco
  if (isAct) {
    const cls = 'btn-tap text-white border border-transparent';
    const style = baseStyle + 'background:linear-gradient(145deg,#1D4ED8,#1E3A8A); box-shadow:0 3px 10px rgba(29,78,216,0.34), inset 0 1px 0 rgba(255,255,255,0.22);';
    let html = '';
    if (isFaceDown) {
      html = `<span class="inline-flex items-center justify-center gap-1" style="color:#FDE68A;">${ccIconSvg('facedown', 'w-3.5 h-3.5')}<span class="font-mono-num text-[10px] font-extrabold">Dorso</span></span>`;
    } else if (isEmpty) {
      html = `<span class="font-mono-num text-[11px] font-bold" style="color:rgba(255,255,255,0.86);">Carta ${slotIdx + 1}</span>`;
    } else {
      html = `
        ${isMvp ? `<span class="star-glyph text-amber-300 leading-none" style="position:absolute; top:3px; right:5px; font-size:10px;">★</span>` : ''}
        <span class="font-display text-lg font-extrabold tabular-nums leading-none text-white">${val}</span>
      `;
    }
    return { cls, style, html };
  }

  // Carta boca abajo (Dorso)
  if (isFaceDown) {
    const cls = 'btn-tap border';
    const style = baseStyle + 'background:linear-gradient(180deg,rgba(180,83,9,0.13),rgba(180,83,9,0.07)); border:1.25px dashed rgba(180,83,9,0.42);';
    const html = `
      <span class="inline-flex items-center justify-center gap-1" style="color:#B45309;">
        ${ccIconSvg('facedown', 'w-3.5 h-3.5')}
        <span class="font-mono-num text-[10px] font-extrabold">Dorso</span>
      </span>
    `;
    return { cls, style, html };
  }

  // Casilla vacía: ranura empotrada numerada (1–9)
  if (isEmpty) {
    const cls = 'btn-tap text-inkMuted dark:text-white/45 border';
    const style = baseStyle + 'background:rgba(15,23,42,0.03); border:1.25px dashed rgba(29,78,216,0.22);';
    const html = `<span class="font-mono-num text-xs font-bold leading-none" style="opacity:0.42;">${slotIdx + 1}</span>`;
    return { cls, style, html };
  }

  // Mejor carta de la mesa (MVP): baño dorado limpio + estrella redondeada oficial (sin barra superior rara)
  if (isMvp) {
    const cls = 'btn-tap border';
    const style = baseStyle + 'background:linear-gradient(180deg,#FFFBEB,#FEF3C7); border:1.5px solid #D97706; box-shadow:0 2px 0 rgba(180,83,9,0.24), 0 3px 6px rgba(180,83,9,0.09);';
    const html = `
      <span class="star-glyph text-amber-500 leading-none" style="position:absolute; top:4px; right:5px; font-size:10px;">★</span>
      <span class="font-display text-lg font-extrabold tabular-nums leading-none" style="color:#92400E;">${val}</span>
    `;
    return { cls, style, html };
  }

  // Carta puntuada normal: limpia y con relieve táctil inferior (sin barras de color arriba!)
  const cls = 'btn-tap bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border border-black/[0.08] dark:border-white/12';
  const style = baseStyle + 'box-shadow:0 2px 0 rgba(15,23,42,0.10), 0 3px 6px rgba(15,23,42,0.05);';
  const html = `<span class="font-display text-lg font-extrabold tabular-nums leading-none">${val}</span>`;
  return { cls, style, html };
}

function syncCastleComboGridDom(bodyEl) {
  if (!bodyEl || !castleComboState) return;
  const players = castleComboState.players;
  const pIdx = castleComboState.activeIdx;
  const pl = players[pIdx];
  const sIdx = castleComboState.activeSlot;
  const allCalcs = players.map(calcCastleComboPlayer);
  const cur = allCalcs[pIdx];

  syncWizLiveBoardDom(allCalcs.map((c) => c.total));

  const cardsBadge = bodyEl.querySelector('[data-cc-cards]');
  if (cardsBadge) cardsBadge.textContent = `${cur.cardsPts} pts`;
  const progBadge = bodyEl.querySelector('[data-cc-prog]');
  if (progBadge) {
    progBadge.textContent = cur.filledCount >= 9 ? '✓ 9/9' : `${cur.filledCount}/9`;
    progBadge.style.background = cur.filledCount >= 9 ? 'rgba(5,150,105,0.14)' : 'rgba(29,78,216,0.10)';
    progBadge.style.color = cur.filledCount >= 9 ? '#047857' : '#1D4ED8';
  }

  const keysValEl = bodyEl.querySelector('[data-cc-keys-val]');
  if (keysValEl) {
    keysValEl.textContent = String(pl.keys);
    keysValEl.classList.toggle('is-set', pl.keys > 0);
  }
  const keysSubEl = bodyEl.querySelector('[data-cc-keys-sub]');
  if (keysSubEl) keysSubEl.textContent = pl.keys > 0 ? `+${pl.keys} pts` : '+1 pt c/u';

  for (let i = 0; i < 9; i++) {
    const btn = bodyEl.querySelector(`[data-cc="select-slot"][data-slot="${i}"]`);
    if (!btn) continue;
    const isFd = Boolean(pl.faceDown?.[i]);
    const isMvp = !isFd && cur.maxCard > 0 && cur.maxCardIdx === i;
    const spec = getCastleComboTileSpec(pl.grid[i], isFd, i === sIdx, isMvp, i);
    btn.className = spec.cls;
    btn.setAttribute('style', spec.style);
    btn.innerHTML = spec.html;
  }

  // Sincroniza el botón inferior en vivo cuando cambia el progreso (ej. al completar 9/9 -> Siguiente jugador / Ver clasificación!)
  const built = buildCastleComboActions();
  if (built.sig !== castleComboState.lastActionSig) {
    castleComboState.lastActionSig = built.sig;
    renderModalActionsBar(built.actions);
  }
}

function renderCastleComboCourtComparisonCardHtml(p, calc, isWinner, rankNum, diffFromTop = 0) {
  const g = Array.isArray(p.grid) ? p.grid : [];
  const fd = Array.isArray(p.faceDown) ? p.faceDown : [];
  return `
    <div class="rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 overflow-hidden"
      style="padding:9px; box-shadow:0 2px 8px rgba(15,23,42,0.05);${isWinner ? ' border-color:rgba(217,119,6,0.50);' : ''}">
      <div class="flex items-center justify-between gap-1.5 pb-2">
        <div class="flex items-center gap-1.5 min-w-0">
          <span class="w-2 h-2 rounded-full shrink-0" style="background:${getPlayerColor(p.name)};"></span>
          <span class="font-display text-xs font-extrabold text-ink dark:text-white truncate">${esc(p.name)}</span>
          ${isWinner
            ? `<span class="star-glyph text-amber-500 leading-none shrink-0" style="font-size:12px;">★</span>`
            : `<span class="font-mono-num text-[9.5px] font-bold text-inkMuted dark:text-white/45 shrink-0">#${rankNum}</span>`}
        </div>
        <div class="inline-flex items-baseline gap-1 shrink-0">
          ${!isWinner && diffFromTop > 0
            ? `<span class="font-mono-num text-[10px] font-bold text-inkMuted dark:text-white/45 tabular-nums">(−${diffFromTop})</span>`
            : ''}
          <span class="font-mono-num text-xs font-extrabold tabular-nums ${isWinner ? '' : 'text-ink dark:text-white'}"
            style="${isWinner ? 'color:#B45309;' : ''}">${calc.total}</span>
        </div>
      </div>

      <div class="rounded-xl border" style="background:linear-gradient(180deg,rgba(29,78,216,0.055),rgba(180,83,9,0.055)); border-color:rgba(29,78,216,0.13); display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:4px; padding:5px;">
        ${Array.from({ length: 9 }, (_, i) => {
          const isFd = Boolean(fd[i]);
          const v = g[i];
          const isEmpty = !isFd && (v === null || v === undefined);
          const isMvp = !isFd && calc.maxCard > 0 && calc.maxCardIdx === i;
          if (isFd) {
            return `<span class="font-mono-num" style="height:26px; border-radius:6px; border:1px dashed rgba(180,83,9,0.40); background:rgba(180,83,9,0.10); color:#B45309; font-size:10px; font-weight:800; display:flex; align-items:center; justify-content:center;">×</span>`;
          }
          if (isEmpty) {
            return `<span class="font-mono-num text-inkMuted dark:text-white/45" style="height:26px; border-radius:6px; border:1px dashed rgba(29,78,216,0.16); background:rgba(15,23,42,0.02); opacity:0.55; font-size:10px; font-weight:700; display:flex; align-items:center; justify-content:center;">·</span>`;
          }
          if (isMvp) {
            return `<span class="font-mono-num tabular-nums" style="height:26px; border-radius:6px; background:linear-gradient(180deg,#FFFBEB,#FEF3C7); border:1.25px solid #D97706; box-shadow:0 1px 0 rgba(180,83,9,0.22); color:#92400E; font-size:11.5px; font-weight:800; display:flex; align-items:center; justify-content:center;">${v}</span>`;
          }
          return `<span class="font-mono-num tabular-nums bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border border-black/[0.08] dark:border-white/10" style="height:26px; border-radius:6px; box-shadow:0 1px 0 rgba(15,23,42,0.08); font-size:11.5px; font-weight:800; display:flex; align-items:center; justify-content:center;">${v}</span>`;
        }).join('')}
      </div>

      <div class="flex items-center justify-between gap-1 pt-2 font-mono-num text-[10px] text-inkMuted dark:text-white/60">
        <span>Cartas <strong class="text-ink dark:text-white">${calc.cardsPts}</strong></span>
        <span class="inline-flex items-center gap-1" style="${calc.keys > 0 ? 'color:#B45309; font-weight:800;' : ''}">
          ${calc.keys > 0 ? `Llaves +${calc.keys}` : (calc.maxCard > 0 ? `Máx ${calc.maxCard}` : 'Llaves 0')}
        </span>
      </div>
    </div>
  `;
}

function renderCastleComboModal(restoreY = null) {
  const tabIdx = Math.max(0, Math.min(1, Number(castleComboState.tabIdx) || 0));
  castleComboState.tabIdx = tabIdx;
  const players = castleComboState.players;
  const pl = players[castleComboState.activeIdx];
  const slotIdx = Math.max(0, Math.min(8, Number(castleComboState.activeSlot) || 0));
  castleComboState.activeSlot = slotIdx;

  const allCalcs = players.map(calcCastleComboPlayer);
  const cur = allCalcs[castleComboState.activeIdx];
  const totals = allCalcs.map((c) => c.total);
  const maxVal = totals.length > 0 ? Math.max(...totals) : 0;
  const minVal = totals.length > 0 ? Math.min(...totals) : 0;
  const soleLeader = totals.length > 1 && maxVal > minVal && totals.filter((v) => v === maxVal).length === 1;

  const dockPlayersHtml = `
    <div class="wiz-live-row">
      <div class="wiz-live-scroll no-scrollbar flex-1">
        ${players.map((p, i) => {
          const isSel = tabIdx === 0 && i === castleComboState.activeIdx;
          const isLead = soleLeader && allCalcs[i].total === maxVal;
          return `
            <button type="button" data-cc="player" data-idx="${i}" data-wiz-live-chip="${i}"
              class="btn-tap wiz-live-chip ttr-p-chip ${isSel ? 'is-selected' : (isLead ? 'is-leader' : '')}">
              <span class="w-2 h-2 rounded-full shrink-0" style="background:${isSel ? '#FFFFFF' : getPlayerColor(p.name)};"></span>
              <span class="wiz-live-name">${esc(p.name)}</span>
              <strong class="font-mono-num wiz-live-val" data-wiz-live-val="${i}">${allCalcs[i].total}</strong>
            </button>
          `;
        }).join('')}
      </div>
      <button type="button" data-cc="reset-all" class="btn-tap wiz-dark-ico shrink-0" title="Reiniciar Castle Combo" aria-label="Reiniciar">
        <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
      </button>
    </div>
  `;

  const dockHtml = `
    <div class="calc-sticky-dock">
      ${dockPlayersHtml}
      <div class="wiz-tabs-bar" style="grid-template-columns: repeat(2, minmax(0, 1fr));" role="tablist">
        ${CASTLE_COMBO_TABS.map((t, idx) => `
          <button type="button" data-cc="tab" data-idx="${idx}" role="tab" aria-selected="${idx === tabIdx ? 'true' : 'false'}"
            class="btn-tap wiz-tab-btn ${idx === tabIdx ? 'is-active' : ''}">
            <span>${t.label}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;

  let contentHtml = '';
  if (tabIdx === 0) {
    const numKeyCls = 'btn-tap rounded-xl border bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-black/[0.08] dark:border-white/12 font-display text-base font-extrabold tabular-nums';
    const keyStyle = 'height:38px; box-shadow:0 2px 0 rgba(15,23,42,0.08);';

    contentHtml = `
      <div class="space-y-2.5 anim-in">
        <!-- 1) MESA 3×3 TÁCTIL LIMPIA + LLAVES INTEGRADAS -->
        <div class="wiz-card" style="--p-col:${getPlayerColor(pl.name)};">
          <div style="padding:9px 11px;">
            <div class="flex items-center justify-between gap-2 pb-2">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="font-display text-xs font-extrabold text-ink dark:text-white truncate">Mesa 3×3</span>
                <span class="font-mono-num px-1.5 py-0.5 rounded-md text-[10px] font-extrabold shrink-0" data-cc-prog
                  style="background:${cur.filledCount >= 9 ? 'rgba(5,150,105,0.14)' : 'rgba(29,78,216,0.10)'}; color:${cur.filledCount >= 9 ? '#047857' : '#1D4ED8'};">
                  ${cur.filledCount >= 9 ? '✓ 9/9' : `${cur.filledCount}/9`}
                </span>
              </div>
              <span class="font-mono-num px-2 py-0.5 rounded-lg text-[11px] font-extrabold shrink-0" data-cc-cards
                style="background:rgba(29,78,216,0.10); color:#1D4ED8;">${cur.cardsPts} pts</span>
            </div>

            <div class="rounded-xl border" style="background:linear-gradient(160deg,rgba(29,78,216,0.055) 0%,rgba(180,83,9,0.055) 100%); border-color:rgba(29,78,216,0.14); padding:6px;">
              <div class="grid grid-cols-3" style="gap:6px;">
                ${pl.grid.map((v, sIdx) => {
                  const isFd = Boolean(pl.faceDown?.[sIdx]);
                  const isMvp = !isFd && cur.maxCard > 0 && cur.maxCardIdx === sIdx;
                  const spec = getCastleComboTileSpec(v, isFd, sIdx === slotIdx, isMvp, sIdx);
                  return `
                    <button type="button" data-cc="select-slot" data-slot="${sIdx}" class="${spec.cls}" style="${spec.style}">
                      ${spec.html}
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- Llaves sobrantes (+1 pt c/u) -->
            <div class="flex items-center justify-between gap-2" style="margin-top:8px; padding-top:7px; border-top:1px solid rgba(15,23,42,0.07);">
              <div class="flex items-center gap-2 min-w-0">
                ${ccIconSvg('key', 'w-4 h-4')}
                <span class="font-display text-xs font-extrabold text-ink dark:text-white truncate">Llaves sobrantes</span>
                <span class="font-mono-num text-[10px] font-bold shrink-0" style="color:#B45309;" data-cc-keys-sub>
                  ${pl.keys > 0 ? `+${pl.keys} pts` : '+1 pt c/u'}
                </span>
              </div>
              <div class="wiz-stepper-v9 is-compact shrink-0">
                <button type="button" data-cc="bump-keys" data-delta="-1" class="btn-tap wiz-v9-btn" aria-label="Restar llave">−</button>
                <span class="wiz-v9-val tabular-nums ${pl.keys > 0 ? 'is-set' : ''}" data-cc-keys-val>${pl.keys}</span>
                <button type="button" data-cc="bump-keys" data-delta="1" class="btn-tap wiz-v9-btn" aria-label="Sumar llave">+</button>
              </div>
            </div>
          </div>
        </div>

        <!-- 2) TECLADO SIMÉTRICO DE 3 COLUMNAS (SIN BORRAR · DORSO / 0 / SIG. EN LA ÚLTIMA FILA!) -->
        <div class="rounded-2xl bg-canvas dark:bg-surfaceDark border border-black/[0.07] dark:border-white/10" style="padding:7px;">
          <div class="grid grid-cols-3" style="gap:6px;">
            <button type="button" data-cc="digit" data-val="1" class="${numKeyCls}" style="${keyStyle}">1</button>
            <button type="button" data-cc="digit" data-val="2" class="${numKeyCls}" style="${keyStyle}">2</button>
            <button type="button" data-cc="digit" data-val="3" class="${numKeyCls}" style="${keyStyle}">3</button>

            <button type="button" data-cc="digit" data-val="4" class="${numKeyCls}" style="${keyStyle}">4</button>
            <button type="button" data-cc="digit" data-val="5" class="${numKeyCls}" style="${keyStyle}">5</button>
            <button type="button" data-cc="digit" data-val="6" class="${numKeyCls}" style="${keyStyle}">6</button>

            <button type="button" data-cc="digit" data-val="7" class="${numKeyCls}" style="${keyStyle}">7</button>
            <button type="button" data-cc="digit" data-val="8" class="${numKeyCls}" style="${keyStyle}">8</button>
            <button type="button" data-cc="digit" data-val="9" class="${numKeyCls}" style="${keyStyle}">9</button>

            <button type="button" data-cc="toggle-facedown" title="Marcar carta boca abajo (0 pts) y avanzar"
              class="btn-tap rounded-xl border font-mono-num text-[11px] font-extrabold inline-flex items-center justify-center gap-1"
              style="${keyStyle} background:rgba(180,83,9,0.10); border-color:rgba(180,83,9,0.28); color:#B45309;">
              ${ccIconSvg('facedown', 'w-3.5 h-3.5')}
              <span>Dorso</span>
            </button>
            <button type="button" data-cc="digit" data-val="0" class="${numKeyCls}" style="${keyStyle}">0</button>
            <button type="button" data-cc="next-slot" title="Ir a la siguiente carta"
              class="btn-tap rounded-xl text-white font-display text-xs font-extrabold"
              style="height:38px; background:#1E293B; box-shadow:0 2px 0 rgba(15,23,42,0.28);">
              Sig. →
            </button>
          </div>
        </div>
      </div>
    `;
  } else {
    const ranked = players.map((p, i) => ({
      idx: i,
      name: p.name,
      playerObj: p,
      calc: allCalcs[i],
    })).sort((a, b) => (b.calc.total - a.calc.total) || (b.calc.gold - a.calc.gold) || a.name.localeCompare(b.name, 'es'));

    const topTotal = ranked[0]?.calc.total || 0;
    const topGold = ranked[0]?.calc.gold || 0;
    const hasTopTie = ranked.filter((r) => r.calc.total === topTotal && topTotal > 0).length > 1;
    const showTieBlock = hasTopTie || Boolean(castleComboState.tiebreakOpen);
    const compareCols = ranked.length === 3 ? 3 : 2;

    contentHtml = `
      <div class="space-y-3 anim-in">
        <!-- 1) Clasificación limpia (sin margen flotando a la izquierda de los puntos!) -->
        <div class="wiz-board-card">
          <div class="wiz-board-head">
            <span class="font-mono-num text-[10px] font-bold uppercase tracking-[0.11em] text-inkMuted dark:text-white/55">Clasificación · Castle Combo</span>
            <span class="font-mono-num text-[10px] font-semibold text-inkMuted dark:text-white/45">Puntos</span>
          </div>
          <div class="wiz-board-list">
            ${ranked.map((row, pos) => {
              const c = row.calc;
              const isWin = c.total === topTotal && c.gold === topGold && topTotal > 0;
              const statParts = [`Cartas ${c.cardsPts}`];
              if (c.keys > 0) statParts.push(`Llaves +${c.keys}`);
              if (c.faceDownCount > 0) statParts.push(`${c.faceDownCount} ${c.faceDownCount === 1 ? 'dorso' : 'dorsos'}`);
              if (c.gold > 0) statParts.push(`Oro ${c.gold}`);
              return `
                <div class="wiz-board-row ${isWin ? 'is-leader' : ''}">
                  <div class="flex items-center gap-2.5 min-w-0 flex-1">
                    <span class="wiz-board-rank">
                      ${isWin
                        ? `<span class="star-glyph text-[14px] text-amber-500 leading-none">★</span>`
                        : `<span class="font-mono-num text-[11px] font-bold text-inkMuted/70 dark:text-white/45">#${pos + 1}</span>`}
                    </span>
                    <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${getPlayerColor(row.name)};"></span>
                    <div class="min-w-0 flex-1">
                      <div class="font-display text-[14.5px] ${isWin ? 'font-extrabold text-ink dark:text-white' : 'font-bold text-ink/85 dark:text-white/85'} truncate leading-tight">${esc(row.name)}</div>
                      <div class="font-mono-num text-[10.5px] text-inkMuted dark:text-white/55 mt-0.5">${statParts.join(' · ')}</div>
                    </div>
                  </div>
                  <span class="wiz-board-total tabular-nums shrink-0 ${isWin ? 'is-leader' : ''}">${c.total}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- 2) Comparativa visual de Mesas 3×3 (margen en paréntesis justo a la izquierda de la puntuación!) -->
        <div class="space-y-2">
          <div class="flex items-center justify-between px-1">
            <span class="font-mono-num text-[10px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/55">Comparativa de Mesas 3×3</span>
            <span class="inline-flex items-center gap-2 font-mono-num text-[10px] text-inkMuted dark:text-white/50">
              <span class="inline-flex items-center gap-1"><i style="display:inline-block; width:7px; height:7px; border-radius:2px; background:#F59E0B;"></i>Mejor carta</span>
              <span>× Dorso</span>
            </span>
          </div>
          <div style="display:grid; grid-template-columns:repeat(${compareCols},minmax(0,1fr)); gap:8px;">
            ${ranked.map((row, pos) => {
              const isWin = row.calc.total === topTotal && row.calc.gold === topGold && topTotal > 0;
              const diff = Math.max(0, topTotal - row.calc.total);
              return renderCastleComboCourtComparisonCardHtml(row.playerObj, row.calc, isWin, pos + 1, diff);
            }).join('')}
          </div>
        </div>

        <!-- 3) Desempate oficial por Oro sobrante -->
        ${showTieBlock ? `
          <div class="wiz-card ${hasTopTie ? 'is-tie-card' : ''}" style="--p-col:#B45309;">
            <div class="wiz-card-head">
              <div class="flex items-center gap-2 min-w-0">
                ${ccIconSvg('gold', 'w-4 h-4')}
                <div class="min-w-0">
                  <div class="font-display text-xs font-bold text-ink dark:text-white">${hasTopTie ? 'Empate en cabeza · Oro sobrante' : 'Oro sobrante (desempate oficial)'}</div>
                  <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/50">No suma puntos · gana quien conserve más monedas</div>
                </div>
              </div>
            </div>
            <div class="wiz-card-list">
              ${players.map((p, i) => `
                <div class="wiz-card-subrow">
                  <span class="text-xs font-bold text-ink dark:text-white truncate flex-1">${esc(p.name)}</span>
                  <div class="wiz-stepper-v9 is-compact shrink-0">
                    <button type="button" data-cc="bump-gold" data-idx="${i}" data-delta="-1" class="btn-tap wiz-v9-btn">−</button>
                    <span class="wiz-v9-val tabular-nums ${p.gold > 0 ? 'is-set' : ''}">${p.gold}</span>
                    <button type="button" data-cc="bump-gold" data-idx="${i}" data-delta="1" class="btn-tap wiz-v9-btn">+</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : `
          <button type="button" data-cc="toggle-tiebreak"
            class="btn-tap w-full py-2.5 px-3 rounded-xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 text-[11px] font-bold text-inkMuted dark:text-white/60 inline-flex items-center justify-center gap-1.5">
            ${ccIconSvg('gold', 'w-3.5 h-3.5')}
            <span>Anotar oro sobrante (desempate opcional)</span>
          </button>
        `}
      </div>
    `;
  }

  const builtActions = buildCastleComboActions();
  castleComboState.lastActionSig = builtActions.sig;

  openCalcModal({
    kind: 'castlecombo',
    resetScroll: restoreY === 0,
    syncActions: true,
    title: 'Castle Combo',
    subtitle: tabIdx === 1 ? 'Comparativa de mesas y desempate' : `Mesa 3×3 · ${pl.name}`,
    bodyHtml: `<div>${dockHtml}${contentHtml}</div>`,
    actions: builtActions.actions,
    onSwipeStep: (delta) => {
      const nextT = Math.max(0, Math.min(1, tabIdx + delta));
      if (nextT !== tabIdx) {
        castleComboState.tabIdx = nextT;
        tapHaptic(6);
        renderCastleComboModal(0);
      }
    },
  });

  const bodyEl = document.getElementById('modal-body');
  bodyEl.onclick = (e) => {
    const el = e.target.closest('[data-cc]');
    if (!el) return;
    tapHaptic(6);
    const act = el.dataset.cc;
    const p = castleComboState.players[castleComboState.activeIdx];
    const sIdx = castleComboState.activeSlot;
    if (!Array.isArray(p.faceDown) || p.faceDown.length !== 9) {
      p.faceDown = [false, false, false, false, false, false, false, false, false];
    }

    if (act === 'tab') {
      castleComboState.tabIdx = Number(el.dataset.idx) || 0;
      renderCastleComboModal(0);
    } else if (act === 'player') {
      castleComboState.activeIdx = Number(el.dataset.idx) || 0;
      const nextPl = castleComboState.players[castleComboState.activeIdx];
      const firstEmpty = nextPl.grid.findIndex((v, idx) => !nextPl.faceDown?.[idx] && (v === null || v === undefined));
      castleComboState.activeSlot = firstEmpty >= 0 ? firstEmpty : 0;
      castleComboState.slotOverwrite = true;
      if (castleComboState.tabIdx === 1) castleComboState.tabIdx = 0;
      renderCastleComboModal(0);
    } else if (act === 'select-slot') {
      castleComboState.activeSlot = Math.max(0, Math.min(8, Number(el.dataset.slot) || 0));
      castleComboState.slotOverwrite = true;
      syncCastleComboGridDom(bodyEl);
    } else if (act === 'digit') {
      const d = Math.max(0, Math.min(9, Number(el.dataset.val) || 0));
      p.faceDown[sIdx] = false;
      const curV = p.grid[sIdx];
      if (castleComboState.slotOverwrite || curV === null || curV === undefined) {
        p.grid[sIdx] = d;
        castleComboState.slotOverwrite = false;
      } else {
        const combined = Number(curV) * 10 + d;
        p.grid[sIdx] = (curV === 0 || combined > 99) ? d : combined;
      }
      syncCastleComboGridDom(bodyEl);
    } else if (act === 'toggle-facedown') {
      const nextFd = !p.faceDown[sIdx];
      p.faceDown[sIdx] = nextFd;
      p.grid[sIdx] = nextFd ? 0 : null;
      if (nextFd && sIdx < 8) {
        castleComboState.activeSlot = sIdx + 1;
      }
      castleComboState.slotOverwrite = true;
      syncCastleComboGridDom(bodyEl);
    } else if (act === 'next-slot') {
      if (sIdx < 8) {
        castleComboState.activeSlot = sIdx + 1;
        castleComboState.slotOverwrite = true;
        syncCastleComboGridDom(bodyEl);
      } else {
        const firstEmpty = p.grid.findIndex((v, idx) => !p.faceDown?.[idx] && (v === null || v === undefined));
        if (firstEmpty >= 0) {
          castleComboState.activeSlot = firstEmpty;
          castleComboState.slotOverwrite = true;
          syncCastleComboGridDom(bodyEl);
        } else {
          const nextUnf = findNextUnfinishedCastleComboPlayerIdx();
          if (nextUnf >= 0) {
            castleComboState.activeIdx = nextUnf;
            const np = castleComboState.players[nextUnf];
            const fe = np.grid.findIndex((v, idx) => !np.faceDown?.[idx] && (v === null || v === undefined));
            castleComboState.activeSlot = fe >= 0 ? fe : 0;
            castleComboState.slotOverwrite = true;
            renderCastleComboModal(0);
          } else {
            castleComboState.tabIdx = 1;
            renderCastleComboModal(0);
          }
        }
      }
    } else if (act === 'bump-keys') {
      const d = Number(el.dataset.delta) || 0;
      p.keys = Math.max(0, Math.min(40, (Number(p.keys) || 0) + d));
      syncCastleComboGridDom(bodyEl);
    } else if (act === 'bump-gold') {
      const i = Number(el.dataset.idx);
      const d = Number(el.dataset.delta) || 0;
      castleComboState.players[i].gold = Math.max(0, Math.min(99, (Number(castleComboState.players[i].gold) || 0) + d));
      renderCastleComboModal();
    } else if (act === 'toggle-tiebreak') {
      castleComboState.tiebreakOpen = !castleComboState.tiebreakOpen;
      renderCastleComboModal();
    } else if (act === 'reset-all') {
      castleComboState = null;
      openCastleComboScorer();
    }
  };
}
