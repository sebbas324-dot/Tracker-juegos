// Ludoteca v6.1 — Módulo Lazy: 9 Calculadoras Visuales (Sticky Dock Compacto, Fichas 3D, Río Interactivo, Vagones a Escala y Marte en 3 Bloques)

// =========================================================================
// UTILIDADES VISUALES Y STICKY DOCK INTELIGENTE
// =========================================================================
function tapHaptic(ms = 6) {
  try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {}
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
    btn.className = act.className || 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-white dark:bg-surfaceDarkAlt border border-[#E2DACE] dark:border-white/15 text-ink dark:text-white';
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
    if (e.target.closest && e.target.closest('.wiz-step-strip, .scroll-strip-cards, .no-swipe')) return;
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
    const dockEl = existingShell.querySelector('.calc-dock-fixed');
    const paneEl = existingShell.querySelector('.calc-scroll-pane');
    const prevScrollTop = resetScroll ? 0 : (paneEl ? paneEl.scrollTop : 0);
    const prevStrip = dockEl ? dockEl.querySelector('.scroll-strip-cards, .wiz-step-strip') : null;
    const prevLeft = prevStrip ? prevStrip.scrollLeft : 0;

    if (subtitle !== undefined) {
      const subEl = document.getElementById('modal-subtitle');
      if (subEl) {
        subEl.textContent = subtitle || '';
        subEl.classList.toggle('hidden', !subtitle);
      }
    }
    if (dockEl) dockEl.innerHTML = dockHtml;
    if (paneEl) {
      paneEl.innerHTML = paneHtml;
      paneEl.scrollTop = prevScrollTop;
    }
    const newStrip = dockEl ? dockEl.querySelector('.scroll-strip-cards, .wiz-step-strip') : null;
    if (newStrip && prevLeft > 0) newStrip.scrollLeft = prevLeft;
    if (newStrip && newStrip.classList.contains('wiz-step-strip')) {
      const actChip = newStrip.querySelector('.wiz-step-pill.is-active');
      if (actChip) {
        const sR = newStrip.getBoundingClientRect();
        const cR = actChip.getBoundingClientRect();
        if (cR.left < sR.left + 4) newStrip.scrollBy({ left: cR.left - sR.left - 8, behavior: 'smooth' });
        else if (cR.right > sR.right - 4) newStrip.scrollBy({ left: cR.right - sR.right + 8, behavior: 'smooth' });
      }
    }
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
    actions,
  });
  attachCalcSwipe(onSwipeStep);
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
            : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-[#E2DACE] dark:border-white/12'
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
            : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-[#E2DACE] dark:border-white/12'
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
        <div class="scroll-strip-cards is-tight no-scrollbar">${playerStrip}</div>
      </div>

      ${maxTotal >= 200 ? `<div class="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-800 dark:text-amber-200 text-xs font-bold text-center">¡Alguien llegó a 200+ pts! Termina la ronda y pasa los totales al registro.</div>` : ''}

      <div class="p-3.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 space-y-3">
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
      {
        label: 'Reiniciar',
        keepOpen: true,
        onClick: () => { flip7State = null; openFlip7Scorer(); },
      },
      {
        label: 'Pasar totales al registro',
        className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
        onClick: () => {
          draft.calcSnapshot = { kind: 'flip7', state: JSON.parse(JSON.stringify(flip7State)) };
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
    <div class="flex items-center justify-between gap-2 py-2.5 border-b border-[#EFEAE0] dark:border-white/8 last:border-0">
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

        <div class="scroll-strip-cards is-tight no-scrollbar">
          ${sushiState.players.map((p, i) => `
            <button type="button" data-sg="player" data-idx="${i}"
              class="btn-tap calc-p-card shrink-0 min-w-[96px] p-2 rounded-xl border text-left ${
                i === sushiState.activeIdx
                  ? 'bg-pine dark:bg-[#E11D48] text-white border-transparent'
                  : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-[#E2DACE] dark:border-white/12'
              }">
              <div class="calc-p-head flex items-center gap-1.5 min-w-0">
                ${renderPlayerAvatarHtml(p.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
                <div class="text-[11px] font-bold truncate">${esc(p.name)}</div>
              </div>
              <div class="calc-p-score font-display text-base font-extrabold tabular-nums mt-0.5">${calc[i].total} <span class="calc-p-unit text-[10px] font-medium opacity-75">pts</span></div>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="px-3.5 py-2 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10">
        ${rowStepper('Tempura (cartas)', 'Cada pareja = 5 pts', 'tempura', rd.tempura)}
        ${rowStepper('Sashimi (cartas)', 'Cada trío = 10 pts', 'sashimi', rd.sashimi)}
        ${rowStepper('Gyozas', '1 / 3 / 6 / 10 / 15 pts', 'gyoza', rd.gyoza)}
        ${rowStepper('Iconos de Maki', '1.º +6 pts · 2.º +3 pts (auto)', 'maki', rd.maki)}
        <div class="pt-2.5 pb-1.5 text-[11px] font-bold text-inkMuted dark:text-white/55">Nigiris (normal y sobre Wasabi ×3)</div>
        <div class="grid grid-cols-3 gap-1.5 pb-2.5 border-b border-[#EFEAE0] dark:border-white/8">
          ${[
            { k: 'n1', l: 'Tortilla', pts: '1', v: rd.n1, dot: '#FACC15', w: false },
            { k: 'n2', l: 'Salmón', pts: '2', v: rd.n2, dot: '#FB7185', w: false },
            { k: 'n3', l: 'Calamar', pts: '3', v: rd.n3, dot: '#CBD5E1', w: false },
            { k: 'w1', l: 'Tortilla+W', pts: '3', v: rd.w1, dot: '#FACC15', w: true },
            { k: 'w2', l: 'Salmón+W', pts: '6', v: rd.w2, dot: '#FB7185', w: true },
            { k: 'w3', l: 'Calamar+W', pts: '9', v: rd.w3, dot: '#CBD5E1', w: true },
          ].map((x) => `
            <div class="p-2 rounded-xl ${x.w ? 'bg-emeraldBrand/8 border-emeraldBrand/25' : 'bg-canvas/80 dark:bg-surfaceDark border-[#E7E0D4] dark:border-white/10'} border text-center">
              <div class="flex items-center justify-center gap-1">
                <span class="w-2 h-2 rounded-full shrink-0" style="background:${x.dot};"></span>
                <span class="text-[10px] font-bold text-ink dark:text-white truncate">${x.l}</span>
              </div>
              <div class="text-[9.5px] font-extrabold ${x.w ? 'text-emeraldBrand dark:text-emerald-300' : 'text-inkMuted dark:text-white/50'} mt-0.5">+${x.pts} pts</div>
              <div class="mt-1.5 flex items-center justify-center gap-1.5">
                <button type="button" data-sg="step" data-key="${x.k}" data-delta="-1" class="btn-tap w-6 h-6 rounded-md bg-white dark:bg-surfaceDarkAlt border border-[#DFD8CB] dark:border-white/12 text-xs font-bold">−</button>
                <span class="text-xs font-extrabold tabular-nums w-4">${x.v}</span>
                <button type="button" data-sg="step" data-key="${x.k}" data-delta="1" class="btn-tap w-6 h-6 rounded-md bg-white dark:bg-surfaceDarkAlt border border-[#DFD8CB] dark:border-white/12 text-xs font-bold">+</button>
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
      {
        label: 'Reiniciar',
        keepOpen: true,
        onClick: () => { sushiState = null; openSushiGoScorer(); },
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
    }
  };
}

// -------------------------------------------------------------------------
// MARCADOR EN VIVO: SKULL KING v8.8 (MAZO 1–13 · 3 PASOS: APUESTAS · BAZAS · TABLA)
// -------------------------------------------------------------------------
function makeEmptySkRound() {
  return { bid: 0, won: 0, skPirates: 0, mermaidSk: 0, extraBonus: 0, bonus: 0, active: false };
}

function normalizeSkRound(rd) {
  const base = makeEmptySkRound();
  if (!rd || typeof rd !== 'object') return base;
  base.bid = Math.max(0, Number(rd.bid) || 0);
  base.won = Math.max(0, Number(rd.won) || 0);
  base.active = Boolean(rd.active);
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

function openSkullKingScorer() {
  if (!skullKingState) hydrateCalculatorFromDraft('skullking');
  const names = draft.players.map((p, i) => p.name.trim() || `Jugador ${i + 1}`);
  if (!skullKingState || !Array.isArray(skullKingState.players) || skullKingState.players.length !== names.length) {
    skullKingState = {
      roundIdx: 0,
      phase: 'bids', // 'bids' | 'tricks' | 'standings'
      roundsMenuOpen: false,
      openBonusIdx: -1,
      players: names.map((name) => ({
        name,
        rounds: Array.from({ length: 10 }, makeEmptySkRound),
      })),
    };
  } else {
    if (!['bids', 'tricks', 'standings'].includes(skullKingState.phase)) skullKingState.phase = 'bids';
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
    return won === 0 ? (10 * roundNumber + bonus) : (-10 * roundNumber);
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

function applySkullKingToDraft() {
  draft.calcSnapshot = { kind: 'skullking', state: JSON.parse(JSON.stringify(skullKingState)) };
  const fin = calcSkullKingTotals(9);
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
  const allTotals = calcSkullKingTotals(9);
  const bidsSum = skullKingState.players.reduce((s, p) => s + (Number(p.rounds[rIdx].bid) || 0), 0);
  const tricksSum = skullKingState.players.reduce((s, p) => s + (Number(p.rounds[rIdx].won) || 0), 0);
  const tricksMatch = tricksSum === rNum;
  const tricksOver = tricksSum > rNum;

  const roundJumpHtml = skullKingState.roundsMenuOpen ? `
    <div class="sk-round-grid anim-in">
      ${Array.from({ length: 10 }, (_, idx) => {
        const done = skullKingState.players.some((p) => p.rounds[idx].active);
        const cur = idx === rIdx;
        return `
          <button type="button" data-sk="round" data-val="${idx}"
            class="btn-tap sk-round-chip font-mono-num ${cur ? 'is-current' : (done ? 'is-done' : '')}">
            R${idx + 1}
          </button>
        `;
      }).join('')}
    </div>
  ` : '';

  const phaseTabsHtml = `
    <div class="sk-phase-bar" role="tablist">
      ${[
        { id: 'bids', label: '1. Apuestas' },
        { id: 'tricks', label: '2. Bazas' },
        { id: 'standings', label: '3. Tabla' },
      ].map((t) => `
        <button type="button" data-sk="phase" data-val="${t.id}" role="tab" aria-selected="${phase === t.id ? 'true' : 'false'}"
          class="btn-tap sk-phase-btn ${phase === t.id ? 'is-active' : ''}">
          ${t.label}
        </button>
      `).join('')}
    </div>
  `;

  const headerStatPill = phase === 'bids'
    ? `<span class="sk-stat-pill font-mono-num">Ap: ${bidsSum}/${rNum}</span>`
    : `<span class="sk-stat-pill font-mono-num ${tricksMatch ? 'is-ok' : (tricksOver ? 'is-warn' : '')}">Bazas ${tricksSum}/${rNum}</span>`;

  const dockHtml = `
    <div class="calc-sticky-dock space-y-2">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-1 min-w-0">
          <button type="button" data-sk="step-round" data-delta="-1" ${rIdx === 0 ? 'disabled' : ''}
            class="btn-tap sk-nav-ico disabled:opacity-35" aria-label="Ronda anterior">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <button type="button" data-sk="toggle-rounds-menu"
            class="btn-tap sk-round-trigger">
            <span class="font-display text-xs font-bold text-ink dark:text-white">Ronda ${rNum}</span>
            <span class="font-mono-num text-[10.5px] text-inkMuted dark:text-white/55">· ${rNum} ${rNum === 1 ? 'carta' : 'cartas'}</span>
            <svg class="w-3 h-3 text-inkMuted dark:text-white/50 transition-transform" style="transform:rotate(${skullKingState.roundsMenuOpen ? '180deg' : '0deg'});" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          <button type="button" data-sk="step-round" data-delta="1" ${rIdx === 9 ? 'disabled' : ''}
            class="btn-tap sk-nav-ico disabled:opacity-35" aria-label="Siguiente ronda">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
          </button>
        </div>

        <div class="flex items-center gap-1.5 shrink-0">
          ${headerStatPill}
          <button type="button" data-sk="reset-all" class="btn-tap sk-nav-ico" title="Reiniciar partida de Skull King" aria-label="Reiniciar">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
          </button>
        </div>
      </div>

      ${roundJumpHtml}
      ${phaseTabsHtml}
    </div>
  `;

  let mainContentHtml = '';

  if (phase === 'bids') {
    mainContentHtml = `
      <div class="wiz-sheet anim-in">
        <div class="wiz-sheet-head">
          <span class="font-mono-num text-[10px] font-semibold uppercase tracking-[0.1em] text-inkMuted dark:text-white/50">Apuestas · Ronda ${rNum}</span>
          <span class="font-mono-num text-[10px] text-inkMuted dark:text-white/50">0 a ${rNum}</span>
        </div>
        <div class="wiz-ledger">
          ${skullKingState.players.map((p, pIdx) => {
            const rd = p.rounds[rIdx];
            const prevTot = prevTotals[pIdx];
            return `
              <div class="wiz-row">
                <div class="flex items-center gap-2.5 min-w-0 flex-1">
                  ${renderPlayerAvatarHtml(p.name, 'w-7 h-7 text-[9.5px]')}
                  <div class="min-w-0">
                    <div class="text-[13px] font-bold text-ink dark:text-white truncate leading-tight">${esc(p.name)}</div>
                    <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/50 mt-0.5">${prevTot} pts</div>
                  </div>
                </div>
                <div class="wiz-stepper shrink-0">
                  <button type="button" data-sk="bid" data-idx="${pIdx}" data-delta="-1" class="btn-tap wiz-step-btn" aria-label="Restar apuesta">−</button>
                  <span class="wiz-step-val tabular-nums ${rd.bid > 0 ? 'text-ink dark:text-white' : 'text-inkMuted dark:text-white/65'}">${rd.bid}</span>
                  <button type="button" data-sk="bid" data-idx="${pIdx}" data-delta="1" class="btn-tap wiz-step-btn" aria-label="Sumar apuesta">+</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  } else if (phase === 'tricks') {
    mainContentHtml = `
      <div class="wiz-sheet anim-in">
        <div class="wiz-sheet-head">
          <span class="font-mono-num text-[10px] font-semibold uppercase tracking-[0.1em] text-inkMuted dark:text-white/50">Bazas ganadas · Ronda ${rNum}</span>
          <span class="font-mono-num text-[10px] ${tricksMatch ? 'text-emeraldBrand dark:text-emerald-400 font-bold' : (tricksOver ? 'text-coralBrand font-bold' : 'text-inkMuted dark:text-white/50')}">
            ${tricksMatch ? 'Cuadran ✓' : (tricksOver ? `Sobran ${tricksSum - rNum}` : `Faltan ${rNum - tricksSum}`)}
          </span>
        </div>
        <div class="wiz-ledger">
          ${skullKingState.players.map((p, pIdx) => {
            const rd = p.rounds[rIdx];
            const bonusVal = getSkullKingEntryBonus(rd);
            const rPts = calcSkullKingRoundPoints(rNum, rd);
            const exact = rd.active && rd.bid === rd.won;
            const missed = rd.active && rd.bid !== rd.won;
            const bonusOpen = skullKingState.openBonusIdx === pIdx && exact;
            const deltaCls = !rd.active ? 'is-flat' : (rPts > 0 ? 'is-pos' : (rPts < 0 ? 'is-neg' : 'is-flat'));
            const deltaTxt = !rd.active ? '—' : (rPts > 0 ? `+${rPts}` : `${rPts}`);

            return `
              <div class="wiz-row-block ${exact ? 'is-ok-row' : (missed ? 'is-miss-row' : '')}">
                <div class="wiz-row is-compact">
                  <div class="flex items-center gap-2 min-w-0 flex-1">
                    ${renderPlayerAvatarHtml(p.name, 'w-7 h-7 text-[9.5px]')}
                    <div class="min-w-0">
                      <div class="text-[13px] font-bold text-ink dark:text-white truncate leading-tight">${esc(p.name)}</div>
                      <div class="flex items-center gap-1.5 mt-0.5">
                        <span class="font-mono-num text-[10px] font-semibold text-inkMuted dark:text-white/55">Ap. ${rd.bid}</span>
                        <span class="rating-delta-chip ${deltaCls}">${deltaTxt}</span>
                      </div>
                    </div>
                  </div>

                  <div class="flex items-center gap-1.5 shrink-0">
                    ${exact ? `
                      <button type="button" data-sk="toggle-bonus" data-idx="${pIdx}"
                        class="btn-tap sk-bonus-trigger font-mono-num ${bonusVal > 0 ? 'has-bonus' : ''} ${bonusOpen ? 'is-open' : ''}"
                        title="Añadir bonus de captura">
                        ${bonusVal > 0 ? `+${bonusVal}` : '+ Bonus'}
                      </button>
                    ` : ''}
                    <div class="wiz-stepper is-sm">
                      <button type="button" data-sk="won" data-idx="${pIdx}" data-delta="-1" class="btn-tap wiz-step-btn" aria-label="Restar baza">−</button>
                      <span class="wiz-step-val tabular-nums">${rd.won}</span>
                      <button type="button" data-sk="won" data-idx="${pIdx}" data-delta="1" class="btn-tap wiz-step-btn" aria-label="Sumar baza">+</button>
                    </div>
                  </div>
                </div>

                ${bonusOpen ? `
                  <div class="sk-bonus-drawer anim-in">
                    <div class="sk-bonus-item">
                      <div class="min-w-0">
                        <div class="text-[11.5px] font-bold text-ink dark:text-white leading-tight">Skull King captura Pirata</div>
                        <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/50">+30 pts por pirata</div>
                      </div>
                      <div class="wiz-stepper is-sm shrink-0">
                        <button type="button" data-sk="sk-pirate" data-idx="${pIdx}" data-delta="-1" class="btn-tap wiz-step-btn">−</button>
                        <span class="wiz-step-val tabular-nums">${rd.skPirates}</span>
                        <button type="button" data-sk="sk-pirate" data-idx="${pIdx}" data-delta="1" class="btn-tap wiz-step-btn">+</button>
                      </div>
                    </div>

                    <div class="sk-bonus-item">
                      <div class="min-w-0">
                        <div class="text-[11.5px] font-bold text-ink dark:text-white leading-tight">Sirena captura al Skull King</div>
                        <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/50">+50 pts</div>
                      </div>
                      <button type="button" data-sk="sk-mermaid" data-idx="${pIdx}"
                        class="btn-tap sk-toggle-chip font-mono-num ${rd.mermaidSk ? 'is-on' : ''}">
                        ${rd.mermaidSk ? '✓ +50' : '+50'}
                      </button>
                    </div>

                    <div class="sk-bonus-item">
                      <div class="min-w-0">
                        <div class="text-[11.5px] font-bold text-ink dark:text-white leading-tight">Otro bonus</div>
                        <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/50">Ajuste libre (±10)</div>
                      </div>
                      <div class="wiz-stepper is-sm shrink-0">
                        <button type="button" data-sk="sk-extra" data-idx="${pIdx}" data-delta="-10" class="btn-tap wiz-step-btn">−</button>
                        <span class="wiz-step-val font-mono-num text-[11px]">${rd.extraBonus}</span>
                        <button type="button" data-sk="sk-extra" data-idx="${pIdx}" data-delta="10" class="btn-tap wiz-step-btn">+</button>
                      </div>
                    </div>
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  } else {
    // Paso 3: Tabla de clasificación tras Ronda N (estética acta deportiva de Historial)
    const ranked = skullKingState.players.map((p, idx) => {
      const rd = p.rounds[rIdx];
      const rPts = calcSkullKingRoundPoints(rNum, rd);
      const bVal = getSkullKingEntryBonus(rd);
      return {
        idx,
        name: p.name,
        total: cumTotals[idx],
        roundPts: rPts,
        active: rd.active,
        bid: rd.bid,
        won: rd.won,
        bonus: bVal,
      };
    }).sort((a, b) => (b.total - a.total) || (b.roundPts - a.roundPts) || a.name.localeCompare(b.name, 'es'));

    let lastRank = 1;
    ranked.forEach((row, i) => {
      if (i > 0 && row.total === ranked[i - 1].total) row.rank = lastRank;
      else { row.rank = i + 1; lastRank = i + 1; }
    });
    const topVal = ranked.length > 0 ? ranked[0].total : 0;
    const anyScored = ranked.some((r) => r.active || r.total !== 0);

    mainContentHtml = `
      <div class="wiz-sheet anim-in">
        <div class="wiz-sheet-head">
          <span class="font-mono-num text-[10px] font-semibold uppercase tracking-[0.1em] text-inkMuted dark:text-white/50">Clasificación tras Ronda ${rNum}</span>
          <span class="font-mono-num text-[10px] text-inkMuted dark:text-white/50">Ronda · Total</span>
        </div>
        <div class="wiz-ledger">
          ${ranked.map((row) => {
            const isLeader = anyScored && row.total === topVal;
            const dCls = !row.active ? 'is-flat' : (row.roundPts > 0 ? 'is-pos' : (row.roundPts < 0 ? 'is-neg' : 'is-flat'));
            const dTxt = !row.active ? '—' : (row.roundPts > 0 ? `+${row.roundPts}` : `${row.roundPts}`);
            return `
              <div class="hist-score-row wiz-standings-row ${isLeader ? 'is-winner' : ''}">
                <div class="flex items-center gap-2 min-w-0 flex-1">
                  <span class="hist-rank-slot">
                    ${isLeader
                      ? `<span class="star-glyph text-[12px] text-amber-500 leading-none">★</span>`
                      : `<span class="font-mono-num text-[10px] font-semibold text-inkMuted/65 dark:text-white/40">#${row.rank}</span>`}
                  </span>
                  <span class="w-2 h-2 rounded-full shrink-0" style="background:${getPlayerColor(row.name)};"></span>
                  <div class="min-w-0 flex-1">
                    <div class="hist-player-name ${isLeader ? 'is-winner' : ''}">${esc(row.name)}</div>
                    <div class="font-mono-num text-[9.5px] text-inkMuted dark:text-white/50 mt-0.5 truncate">
                      ${row.active ? `Ap. ${row.bid} · ${row.won}b${row.bonus > 0 ? ` · +${row.bonus} bon.` : ''}` : 'Sin puntuar en R' + rNum}
                    </div>
                  </div>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <span class="rating-delta-chip is-col ${dCls}">${dTxt}</span>
                  <span class="wiz-standings-total tabular-nums ${isLeader ? 'is-winner' : ''}">${row.total}</span>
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
        label: 'Guardar ya',
        className: 'btn-tap px-3.5 py-2.5 rounded-xl text-xs font-bold bg-white dark:bg-surfaceDarkAlt border border-[#E2DACE] dark:border-white/15 text-inkMuted dark:text-white/75',
        onClick: () => applySkullKingToDraft(),
      },
      {
        label: 'Anotar bazas →',
        className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-pine dark:bg-emeraldBrand text-white',
        keepOpen: true,
        onClick: () => {
          skullKingState.players.forEach((p) => { p.rounds[rIdx].active = true; });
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
        className: 'btn-tap px-3.5 py-2.5 rounded-xl text-xs font-bold bg-white dark:bg-surfaceDarkAlt border border-[#E2DACE] dark:border-white/15 text-ink dark:text-white',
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
          skullKingState.players.forEach((p) => { p.rounds[rIdx].active = true; });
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
        label: 'Finalizar',
        className: 'btn-tap px-3.5 py-2.5 rounded-xl text-xs font-bold bg-white dark:bg-surfaceDarkAlt border border-[#E2DACE] dark:border-white/15 text-inkMuted dark:text-white/75',
        onClick: () => applySkullKingToDraft(),
      },
      {
        label: `Ir a Ronda ${rNum + 1} →`,
        className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-pine dark:bg-emeraldBrand text-white',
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
        className: 'btn-tap px-3.5 py-2.5 rounded-xl text-xs font-bold bg-white dark:bg-surfaceDarkAlt border border-[#E2DACE] dark:border-white/15 text-ink dark:text-white',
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

  const bodyHtml = `
    <div class="space-y-3">
      ${dockHtml}
      ${mainContentHtml}
    </div>
  `;

  openCalcModal({
    kind: 'skullking',
    resetScroll: restoreY === 0,
    syncActions: true,
    title: 'Skull King — Marcador',
    subtitle: `Mazo 1–13 · Ronda ${rNum}/10 · ${phase === 'bids' ? 'Apuestas' : phase === 'tricks' ? 'Bazas y Bonus' : 'Clasificación'}`,
    bodyHtml,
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
        skullKingState.phase = 'bids';
        renderSkullKingModal(0);
      }
    } else if (act === 'phase') {
      const nextP = el.dataset.val || 'bids';
      if (nextP !== 'bids') {
        skullKingState.players.forEach((p) => { p.rounds[rIdx].active = true; });
      }
      skullKingState.phase = nextP;
      skullKingState.openBonusIdx = -1;
      renderSkullKingModal(0);
    } else if (act === 'bid') {
      const pIdx = Number(el.dataset.idx);
      const delta = Number(el.dataset.delta);
      const rd = skullKingState.players[pIdx].rounds[rIdx];
      rd.bid = Math.max(0, Math.min(rNum, (Number(rd.bid) || 0) + delta));
      renderSkullKingModal();
    } else if (act === 'won') {
      const pIdx = Number(el.dataset.idx);
      const delta = Number(el.dataset.delta);
      const rd = skullKingState.players[pIdx].rounds[rIdx];
      rd.active = true;
      rd.won = Math.max(0, Math.min(rNum, (Number(rd.won) || 0) + delta));
      if (rd.bid !== rd.won && skullKingState.openBonusIdx === pIdx) {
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
            : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-[#E2DACE] dark:border-white/12'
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
      <div class="flex items-center justify-between gap-2 py-2 border-b border-[#EFEAE0] dark:border-white/8 last:border-0">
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
        <div class="scroll-strip-cards is-tight no-scrollbar">${playerStrip}</div>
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

  openCalcModal({
    kind: 'faraway',
    resetScroll: restoreY === 0,
    title: 'Faraway — Recuento Inverso',
    subtitle: 'Ve revelando de derecha (8) a izquierda (1) y suma los Santuarios',
    bodyHtml,
    actions: [
      {
        label: 'Reiniciar',
        keepOpen: true,
        onClick: () => { farawayState = null; openFarawayScorer(); },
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
    }
  };

  bodyEl.querySelectorAll('[data-fw-input]').forEach((inp) => {
    inp.addEventListener('input', (e) => {
      const kind = e.target.dataset.fwInput;
      const val = Math.max(0, Number(e.target.value) || 0);
      const p = farawayState.players[farawayState.activeIdx];
      if (kind === 'card') p.cards[Number(e.target.dataset.slot)] = val;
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
            : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-[#E2DACE] dark:border-white/12'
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
      <div class="calc-sticky-dock">
        <div class="scroll-strip-cards is-tight no-scrollbar">${playerStrip}</div>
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
      {
        label: 'Reiniciar',
        keepOpen: true,
        onClick: () => { odinState = null; openOdinScorer(); },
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
    tapHaptic(6);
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
            : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-[#E2DACE] dark:border-white/12'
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
    <div class="flex items-center justify-between gap-2.5 py-2 border-b border-[#EFEAE0] dark:border-white/8 last:border-0">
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
    <div class="p-3.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 space-y-2.5">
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
    <div class="px-3.5 py-2.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10">
      <div class="flex items-center justify-between pb-1.5 mb-0.5 border-b border-[#EFEAE0] dark:border-white/8">
        <span class="text-xs font-extrabold text-ink dark:text-white">Agua · Islas (Cara B)</span>
        <span class="px-2 py-0.5 rounded-lg bg-[#D9911E]/15 text-amber-800 dark:text-amber-300 text-xs font-extrabold tabular-nums">${cur.water} pts</span>
      </div>
      ${tokenStepperRow(hmIslandSvg(), 'Islas separadas por agua', '5 pts por isla', 'islands', pl.islands, cur.water)}
    </div>
  `;

  const animalChips = [2, 3, 4, 5, 6, 7, 8, 10, 12, 15];

  const bodyHtml = `
    <div class="space-y-3">
      <div class="calc-sticky-dock space-y-2">
        <div class="calc-dock-extra flex flex-wrap items-center gap-1.5">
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

        <div class="scroll-strip-cards is-tight no-scrollbar">${playerStrip}</div>
      </div>

      <!-- Árboles con pilas 3D -->
      <div class="px-3.5 py-2.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10">
        <div class="flex items-center justify-between pb-1.5 mb-0.5 border-b border-[#EFEAE0] dark:border-white/8">
          <span class="text-xs font-extrabold text-ink dark:text-white">Árboles</span>
          <span class="px-2 py-0.5 rounded-lg bg-[#2E7D4F]/14 text-[#2E7D4F] dark:text-emerald-300 text-xs font-extrabold tabular-nums">${cur.trees} pts</span>
        </div>
        ${tokenStepperRow(hmTokenStackSvg(['green']), '1 ficha verde', '1 pt c/u', 't1', pl.t1, pl.t1 * 1)}
        ${tokenStepperRow(hmTokenStackSvg(['brown', 'green']), 'Marrón + verde', '3 pts c/u', 't2', pl.t2, pl.t2 * 3)}
        ${tokenStepperRow(hmTokenStackSvg(['brown', 'brown', 'green']), '2 marrones + verde', '7 pts c/u', 't3', pl.t3, pl.t3 * 7)}
      </div>

      <!-- Montañas con torres grises 3D -->
      <div class="px-3.5 py-2.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10">
        <div class="flex items-center justify-between pb-1.5 mb-0.5 border-b border-[#EFEAE0] dark:border-white/8">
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
      <div class="px-3.5 py-2.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10">
        <div class="flex items-center justify-between pb-1.5 mb-0.5 border-b border-[#EFEAE0] dark:border-white/8">
          <span class="text-xs font-extrabold text-ink dark:text-white">Campos y Edificios</span>
          <span class="px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-extrabold tabular-nums">${cur.fields + cur.buildings} pts</span>
        </div>
        ${tokenStepperRow(hmFieldSvg(), 'Campos (2+ amarillas)', '5 pts por grupo', 'fields', pl.fields, cur.fields)}
        ${tokenStepperRow(hmBuildingSvg(), 'Edificios (3+ colores)', '5 pts c/u', 'buildings', pl.buildings, cur.buildings)}
      </div>

      <!-- Agua -->
      ${waterSectionHtml}

      <!-- Animales -->
      <div class="p-3.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2.5 min-w-0">
            ${hmCubeSvg()}
            <div class="min-w-0">
              <div class="text-xs font-extrabold text-ink dark:text-white">Cartas de Animales</div>
              <div class="text-[10px] text-inkMuted dark:text-white/55">Toca los puntos de cada carta</div>
            </div>
          </div>
          <span class="px-2.5 py-0.5 rounded-lg bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-extrabold tabular-nums shrink-0">${cur.animals} pts</span>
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
            <span class="w-8 text-center text-xs font-extrabold tabular-nums">${cur.spirit}</span>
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
        <div class="text-[11px] text-white/80 tabular-nums">
          Paisajes <strong class="text-white">${cur.landscapes}</strong> + Animales <strong class="text-white">${cur.animals}</strong>${spiritOn ? ` + Espíritu <strong class="text-white">${cur.spirit}</strong>` : ''}
        </div>
        <div class="font-display text-lg font-extrabold text-amber-300 tabular-nums shrink-0">${cur.total} pts</div>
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
      {
        label: 'Reiniciar',
        keepOpen: true,
        onClick: () => { harmoniesState = null; openHarmoniesScorer(); },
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
// MARCADOR EN VIVO: WYRMSPAN v8.8 (ASISTENTE MULTIPASO + OBJETIVOS R1–R4)
// -------------------------------------------------------------------------
const WYRMSPAN_OBJ_TABLE = [
  [4, 1, 0], // Ronda 1
  [5, 2, 1], // Ronda 2
  [6, 3, 2], // Ronda 3
  [7, 4, 3], // Ronda 4
];

const WYRMSPAN_STEPS = [
  { id: 'guild',      label: 'Gremio',    title: 'Gremio de Dragones',    sub: 'Losetas y puntos del Gremio' },
  { id: 'dragons',    label: 'Dragones',  title: 'Dragones y Habilidades', sub: 'PV impresos y poderes de final de partida' },
  { id: 'objectives', label: 'Objetivos', title: 'Objetivos Públicos',     sub: 'Asigna 1.º, 2.º y 3.º por ronda (empates automáticos)' },
  { id: 'caves',      label: 'Cuevas',    title: 'Recursos en Cuevas',     sub: 'Huevos, almacenados y cartas solapadas (1 pt c/u)' },
  { id: 'coins',      label: 'Monedas',   title: 'Monedas y Sobrantes',    sub: '1 pt por moneda · cada 4 recursos = 1 pt' },
  { id: 'summary',    label: 'Resumen',   title: 'Resumen Final',          sub: 'Clasificación y desempate oficial' },
];

function computeWyrmspanObjectivePointsForAll(players) {
  const n = players.length;
  const totals = new Array(n).fill(0);
  const perRound = [new Array(n).fill(0), new Array(n).fill(0), new Array(n).fill(0), new Array(n).fill(0)];

  for (let r = 0; r < 4; r++) {
    const ptsTable = WYRMSPAN_OBJ_TABLE[r];
    for (let rank = 1; rank <= 3; rank++) {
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
      objRoundIdx: 0,
      tiebreakOpen: false,
      players: names.map((name) => normalizeWyrmspanPlayer({}, name)),
    };
  } else {
    wyrmspanState.stepIdx = Math.max(0, Math.min(WYRMSPAN_STEPS.length - 1, Number(wyrmspanState.stepIdx) || 0));
    wyrmspanState.objRoundIdx = Math.max(0, Math.min(3, Number(wyrmspanState.objRoundIdx) || 0));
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
  const stepIdx = Math.max(0, Math.min(WYRMSPAN_STEPS.length - 1, Number(wyrmspanState.stepIdx) || 0));
  wyrmspanState.stepIdx = stepIdx;
  const stepMeta = WYRMSPAN_STEPS[stepIdx];
  const players = wyrmspanState.players;
  const { calcs, objPerRound } = calcWyrmspanAll(players);

  const stepDone = [
    players.some((p) => p.guild > 0),
    players.some((p) => p.dragons > 0 || p.endAbilities > 0),
    players.some((p) => p.objRanks.some((r) => r > 0) || p.legacyObjectives > 0),
    players.some((p) => p.eggs > 0 || p.cached > 0 || p.tucked > 0),
    players.some((p) => p.coins > 0 || p.remResources > 0),
    false,
  ];

  const dockHtml = `
    <div class="calc-sticky-dock">
      <div class="flex items-center gap-1.5">
        <div class="wiz-step-strip no-scrollbar flex-1">
          ${WYRMSPAN_STEPS.map((st, idx) => `
            <button type="button" data-wy="step-tab" data-idx="${idx}"
              class="btn-tap wiz-step-pill ${idx === stepIdx ? 'is-active' : ''}" style="--wiz-col:#831843;">
              <span class="wiz-step-dot ${stepDone[idx] ? 'is-done' : ''}"></span>
              <span>${esc(st.label)}</span>
            </button>
          `).join('')}
        </div>
        <button type="button" data-wy="reset-all" class="btn-tap sk-nav-ico shrink-0" title="Reiniciar Wyrmspan" aria-label="Reiniciar">
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
        </button>
      </div>
    </div>
  `;

  let contentHtml = '';

  if (stepIdx === 0) {
    // Paso 1: Gremio de Dragones
    contentHtml = `
      <div class="wiz-sheet anim-in">
        <div class="wiz-sheet-head">
          <div class="flex items-center gap-2">
            ${wyrmIconSvg('guild')}
            <div>
              <div class="font-display text-xs font-bold text-ink dark:text-white leading-tight">${stepMeta.title}</div>
              <div class="text-[10.5px] text-inkMuted dark:text-white/55">${stepMeta.sub}</div>
            </div>
          </div>
        </div>
        <div class="wiz-ledger">
          ${players.map((p, i) => `
            <div class="wiz-row">
              <div class="flex items-center gap-2.5 min-w-0 flex-1">
                ${renderPlayerAvatarHtml(p.name, 'w-7 h-7 text-[9.5px]')}
                <div class="min-w-0">
                  <div class="text-[13px] font-bold text-ink dark:text-white truncate leading-tight">${esc(p.name)}</div>
                  <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/50 mt-0.5" data-wy-run="${i}">Total ${calcs[i].total} pts</div>
                </div>
              </div>
              <div class="wiz-num-group shrink-0">
                <button type="button" data-wy="bump" data-idx="${i}" data-key="guild" data-delta="-1" class="btn-tap wiz-step-btn">−</button>
                <input type="number" inputmode="numeric" data-wy-in="guild" data-idx="${i}" value="${p.guild || ''}" placeholder="0"
                  class="wiz-num-input tabular-nums" />
                <button type="button" data-wy="bump" data-idx="${i}" data-key="guild" data-delta="1" class="btn-tap wiz-step-btn">+</button>
                <button type="button" data-wy="bump" data-idx="${i}" data-key="guild" data-delta="5" class="btn-tap wiz-quick-btn" style="--wiz-col:#831843;">+5</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else if (stepIdx === 1) {
    // Paso 2: Dragones (PV impresos) + Habilidades de Fin
    contentHtml = `
      <div class="wiz-sheet anim-in">
        <div class="wiz-sheet-head">
          <div class="flex items-center gap-2">
            ${wyrmIconSvg('dragons')}
            <div>
              <div class="font-display text-xs font-bold text-ink dark:text-white leading-tight">${stepMeta.title}</div>
              <div class="text-[10.5px] text-inkMuted dark:text-white/55">${stepMeta.sub}</div>
            </div>
          </div>
        </div>
        <div class="wiz-ledger">
          ${players.map((p, i) => `
            <div class="wiz-row-block p-3 space-y-2">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2 min-w-0">
                  ${renderPlayerAvatarHtml(p.name, 'w-6 h-6 text-[9px]')}
                  <span class="text-[13px] font-bold text-ink dark:text-white truncate">${esc(p.name)}</span>
                </div>
                <span class="font-mono-num text-[10.5px] font-bold text-inkMuted dark:text-white/55" data-wy-run="${i}">Total ${calcs[i].total} pts</span>
              </div>
              <div class="grid grid-cols-2 gap-2">
                <div class="wiz-sub-box">
                  <span class="wiz-sub-lbl">Dragones PV</span>
                  <div class="wiz-num-group is-tight mt-1">
                    <button type="button" data-wy="bump" data-idx="${i}" data-key="dragons" data-delta="-1" class="btn-tap wiz-step-btn">−</button>
                    <input type="number" inputmode="numeric" data-wy-in="dragons" data-idx="${i}" value="${p.dragons || ''}" placeholder="0" class="wiz-num-input is-sm tabular-nums" />
                    <button type="button" data-wy="bump" data-idx="${i}" data-key="dragons" data-delta="1" class="btn-tap wiz-step-btn">+</button>
                    <button type="button" data-wy="bump" data-idx="${i}" data-key="dragons" data-delta="5" class="btn-tap wiz-quick-btn" style="--wiz-col:#831843;">+5</button>
                  </div>
                </div>
                <div class="wiz-sub-box">
                  <span class="wiz-sub-lbl">Fin partida</span>
                  <div class="wiz-num-group is-tight mt-1">
                    <button type="button" data-wy="bump" data-idx="${i}" data-key="endAbilities" data-delta="-1" class="btn-tap wiz-step-btn">−</button>
                    <input type="number" inputmode="numeric" data-wy-in="endAbilities" data-idx="${i}" value="${p.endAbilities || ''}" placeholder="0" class="wiz-num-input is-sm tabular-nums" />
                    <button type="button" data-wy="bump" data-idx="${i}" data-key="endAbilities" data-delta="1" class="btn-tap wiz-step-btn">+</button>
                    <button type="button" data-wy="bump" data-idx="${i}" data-key="endAbilities" data-delta="5" class="btn-tap wiz-quick-btn" style="--wiz-col:#7C3AED;">+5</button>
                  </div>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else if (stepIdx === 2) {
    // Paso 3: Objetivos Públicos R1–R4 con 1.º / 2.º / 3.º y empates automáticos
    const oR = wyrmspanState.objRoundIdx;
    const ptsTable = WYRMSPAN_OBJ_TABLE[oR];
    contentHtml = `
      <div class="wiz-sheet anim-in">
        <div class="wiz-sheet-head flex-col items-stretch gap-2.5">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              ${wyrmIconSvg('objectives')}
              <div class="min-w-0">
                <div class="font-display text-xs font-bold text-ink dark:text-white leading-tight">${stepMeta.title}</div>
                <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/55">R${oR + 1}: 1.º=${ptsTable[0]} · 2.º=${ptsTable[1]} · 3.º=${ptsTable[2]}</div>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-4 gap-1.5">
            ${[0, 1, 2, 3].map((r) => {
              const hasAny = players.some((p) => p.objRanks[r] > 0);
              return `
                <button type="button" data-wy="obj-round" data-val="${r}"
                  class="btn-tap wiz-subtab font-mono-num ${oR === r ? 'is-active' : (hasAny ? 'is-filled' : '')}" style="--wiz-col:#831843;">
                  R${r + 1}${hasAny && oR !== r ? ' ·' : ''}
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <div class="wiz-ledger">
          ${players.map((p, i) => {
            const curRank = p.objRanks[oR] || 0;
            const roundPts = objPerRound[oR][i] || 0;
            return `
              <div class="wiz-row">
                <div class="flex items-center gap-2 min-w-0 flex-1">
                  ${renderPlayerAvatarHtml(p.name, 'w-7 h-7 text-[9.5px]')}
                  <div class="min-w-0">
                    <div class="text-[13px] font-bold text-ink dark:text-white truncate leading-tight">${esc(p.name)}</div>
                    <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/55 mt-0.5">
                      Obj. total: <strong class="text-ink dark:text-white">${calcs[i].objectives}</strong>${roundPts > 0 ? ` <span class="text-emeraldBrand dark:text-emerald-400">(+${roundPts} R${oR + 1})</span>` : ''}
                    </div>
                  </div>
                </div>
                <div class="wiz-rank-group shrink-0">
                  ${[1, 2, 3, 0].map((rk) => {
                    const lbl = rk === 0 ? '—' : `${rk}.º`;
                    const isOn = curRank === rk;
                    return `
                      <button type="button" data-wy="set-obj-rank" data-idx="${i}" data-rank="${rk}"
                        class="btn-tap wiz-rank-btn ${isOn ? (rk === 1 ? 'is-1' : rk === 2 ? 'is-2' : rk === 3 ? 'is-3' : 'is-0') : ''}">
                        ${lbl}
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  } else if (stepIdx === 3) {
    // Paso 4: Cuevas (Huevos · Almacenados · Solapadas — 1 pt c/u)
    contentHtml = `
      <div class="wiz-sheet anim-in">
        <div class="wiz-sheet-head">
          <div class="flex items-center gap-2">
            ${wyrmIconSvg('eggs')}
            <div>
              <div class="font-display text-xs font-bold text-ink dark:text-white leading-tight">${stepMeta.title}</div>
              <div class="text-[10.5px] text-inkMuted dark:text-white/55">${stepMeta.sub}</div>
            </div>
          </div>
        </div>
        <div class="wiz-ledger">
          ${players.map((p, i) => `
            <div class="wiz-row-block p-3 space-y-2">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2 min-w-0">
                  ${renderPlayerAvatarHtml(p.name, 'w-6 h-6 text-[9px]')}
                  <span class="text-[13px] font-bold text-ink dark:text-white truncate">${esc(p.name)}</span>
                </div>
                <span class="font-mono-num text-[10.5px] font-bold text-inkMuted dark:text-white/55" data-wy-run="${i}">Total ${calcs[i].total} pts</span>
              </div>
              <div class="grid grid-cols-3 gap-1.5">
                ${[
                  { k: 'eggs', l: 'Huevos', v: p.eggs },
                  { k: 'cached', l: 'Almac.', v: p.cached },
                  { k: 'tucked', l: 'Solap.', v: p.tucked },
                ].map((c) => `
                  <div class="wiz-sub-box text-center">
                    <span class="wiz-sub-lbl">${c.l}</span>
                    <div class="wiz-stepper is-xs mt-1 mx-auto">
                      <button type="button" data-wy="bump" data-idx="${i}" data-key="${c.k}" data-delta="-1" class="btn-tap wiz-step-btn">−</button>
                      <span class="wiz-step-val tabular-nums">${c.v}</span>
                      <button type="button" data-wy="bump" data-idx="${i}" data-key="${c.k}" data-delta="1" class="btn-tap wiz-step-btn">+</button>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else if (stepIdx === 4) {
    // Paso 5: Monedas (1 pt) + Recursos sobrantes (÷4)
    contentHtml = `
      <div class="wiz-sheet anim-in">
        <div class="wiz-sheet-head">
          <div class="flex items-center gap-2">
            ${wyrmIconSvg('coins')}
            <div>
              <div class="font-display text-xs font-bold text-ink dark:text-white leading-tight">${stepMeta.title}</div>
              <div class="text-[10.5px] text-inkMuted dark:text-white/55">${stepMeta.sub}</div>
            </div>
          </div>
        </div>
        <div class="wiz-ledger">
          ${players.map((p, i) => `
            <div class="wiz-row-block p-3 space-y-2">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2 min-w-0">
                  ${renderPlayerAvatarHtml(p.name, 'w-6 h-6 text-[9px]')}
                  <span class="text-[13px] font-bold text-ink dark:text-white truncate">${esc(p.name)}</span>
                </div>
                <span class="font-mono-num text-[10.5px] font-bold text-inkMuted dark:text-white/55" data-wy-run="${i}">Total ${calcs[i].total} pts</span>
              </div>
              <div class="grid grid-cols-2 gap-2">
                <div class="wiz-sub-box">
                  <span class="wiz-sub-lbl">Monedas (1 pt)</span>
                  <div class="wiz-stepper is-sm mt-1">
                    <button type="button" data-wy="bump" data-idx="${i}" data-key="coins" data-delta="-1" class="btn-tap wiz-step-btn">−</button>
                    <span class="wiz-step-val tabular-nums">${p.coins}</span>
                    <button type="button" data-wy="bump" data-idx="${i}" data-key="coins" data-delta="1" class="btn-tap wiz-step-btn">+</button>
                  </div>
                </div>
                <div class="wiz-sub-box">
                  <div class="flex items-center justify-between gap-1">
                    <span class="wiz-sub-lbl">Recursos</span>
                    <span class="font-mono-num text-[9.5px] font-bold text-emeraldBrand dark:text-emerald-400">+${calcs[i].remResPts} pt</span>
                  </div>
                  <div class="wiz-stepper is-sm mt-1">
                    <button type="button" data-wy="bump" data-idx="${i}" data-key="remResources" data-delta="-1" class="btn-tap wiz-step-btn">−</button>
                    <span class="wiz-step-val tabular-nums">${p.remResources}</span>
                    <button type="button" data-wy="bump" data-idx="${i}" data-key="remResources" data-delta="1" class="btn-tap wiz-step-btn">+</button>
                  </div>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else {
    // Paso 6: Resumen Final + Desempate inteligente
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
        <div class="wiz-sheet">
          <div class="wiz-sheet-head">
            <span class="font-mono-num text-[10px] font-semibold uppercase tracking-[0.1em] text-inkMuted dark:text-white/50">Clasificación Final · Wyrmspan</span>
            <span class="font-mono-num text-[10px] text-inkMuted dark:text-white/50">Total</span>
          </div>
          <div class="wiz-ledger">
            ${ranked.map((row, pos) => {
              const isWin = hasTopTie
                ? (row.calc.total === maxScore && row.tk === bestTk)
                : (row.calc.total === maxScore && maxScore > 0);
              const c = row.calc;
              const cues = c.eggs + c.cached + c.tucked;
              return `
                <div class="hist-score-row wiz-standings-row ${isWin ? 'is-winner' : ''}">
                  <div class="flex items-center gap-2 min-w-0 flex-1">
                    <span class="hist-rank-slot">
                      ${isWin
                        ? `<span class="star-glyph text-[12px] text-amber-500 leading-none">★</span>`
                        : `<span class="font-mono-num text-[10px] font-semibold text-inkMuted/65 dark:text-white/40">#${pos + 1}</span>`}
                    </span>
                    <span class="w-2 h-2 rounded-full shrink-0" style="background:${getPlayerColor(row.name)};"></span>
                    <div class="min-w-0 flex-1">
                      <div class="hist-player-name ${isWin ? 'is-winner' : ''}">${esc(row.name)}</div>
                      <div class="font-mono-num text-[9.5px] text-inkMuted dark:text-white/50 mt-0.5 truncate">
                        Gr:${c.guild} · Dr:${c.dragons + c.endAbilities} · Obj:${c.objectives} · Cue:${cues} · Mon:${c.coins + c.remResPts}
                      </div>
                    </div>
                  </div>
                  <span class="wiz-standings-total tabular-nums ${isWin ? 'is-winner' : ''}">${c.total}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Desempate inteligente: visible si hay empate, discreto si no -->
        ${showTieBlock ? `
          <div class="wiz-sheet ${hasTopTie ? 'is-tie-alert' : ''}">
            <div class="wiz-sheet-head">
              <div>
                <div class="font-display text-xs font-bold text-ink dark:text-white">${hasTopTie ? 'Empate detectado · Desempate oficial' : 'Cartas en mano (3.er desempate)'}</div>
                <div class="text-[10px] text-inkMuted dark:text-white/55">Monedas &gt; Recursos sobrantes &gt; Cartas en mano</div>
              </div>
            </div>
            <div class="wiz-ledger">
              ${players.map((p, i) => `
                <div class="wiz-row is-compact">
                  <div class="min-w-0 flex-1">
                    <div class="text-xs font-bold text-ink dark:text-white truncate">${esc(p.name)}</div>
                    <div class="font-mono-num text-[9.5px] text-inkMuted dark:text-white/50">${p.coins} mon · ${p.remResources} rec</div>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <span class="font-mono-num text-[9.5px] text-inkMuted dark:text-white/50">Cartas</span>
                    <div class="wiz-stepper is-xs">
                      <button type="button" data-wy="bump" data-idx="${i}" data-key="remCards" data-delta="-1" class="btn-tap wiz-step-btn">−</button>
                      <span class="wiz-step-val tabular-nums">${p.remCards}</span>
                      <button type="button" data-wy="bump" data-idx="${i}" data-key="remCards" data-delta="1" class="btn-tap wiz-step-btn">+</button>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : `
          <button type="button" data-wy="toggle-tiebreak"
            class="btn-tap w-full py-2 px-3 rounded-xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.07] dark:border-white/10 text-[11px] font-bold text-inkMuted dark:text-white/60">
            + Anotar cartas en mano (desempate opcional)
          </button>
        `}
      </div>
    `;
  }

  const isLast = stepIdx === WYRMSPAN_STEPS.length - 1;
  const actions = [
    {
      label: stepIdx === 0 ? 'Cerrar' : '← Anterior',
      keepOpen: stepIdx > 0,
      onClick: () => {
        if (stepIdx > 0) {
          wyrmspanState.stepIdx = stepIdx - 1;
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
          label: `Siguiente: ${WYRMSPAN_STEPS[stepIdx + 1].label} →`,
          className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-pine dark:bg-emeraldBrand text-white',
          keepOpen: true,
          onClick: () => {
            wyrmspanState.stepIdx = stepIdx + 1;
            tapHaptic(6);
            renderWyrmspanModal(0);
          },
        },
  ];

  openCalcModal({
    kind: 'wyrmspan',
    resetScroll: restoreY === 0,
    syncActions: true,
    title: 'Wyrmspan — Puntuación',
    subtitle: `Paso ${stepIdx + 1}/${WYRMSPAN_STEPS.length} · ${stepMeta.title}`,
    bodyHtml: `<div class="space-y-3">${dockHtml}${contentHtml}</div>`,
    actions,
    onSwipeStep: (delta) => {
      const next = Math.max(0, Math.min(WYRMSPAN_STEPS.length - 1, wyrmspanState.stepIdx + delta));
      if (next !== wyrmspanState.stepIdx) {
        wyrmspanState.stepIdx = next;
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
      renderWyrmspanModal(0);
    } else if (act === 'bump') {
      const i = Number(el.dataset.idx);
      const k = el.dataset.key;
      const d = Number(el.dataset.delta);
      wyrmspanState.players[i][k] = Math.max(0, (Number(wyrmspanState.players[i][k]) || 0) + d);
      renderWyrmspanModal();
    } else if (act === 'obj-round') {
      wyrmspanState.objRoundIdx = Number(el.dataset.val) || 0;
      renderWyrmspanModal();
    } else if (act === 'set-obj-rank') {
      const i = Number(el.dataset.idx);
      const rk = Number(el.dataset.rank) || 0;
      const oR = wyrmspanState.objRoundIdx;
      wyrmspanState.players[i].objRanks[oR] = wyrmspanState.players[i].objRanks[oR] === rk ? 0 : rk;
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
      const runEl = bodyEl.querySelector(`[data-wy-run="${i}"]`);
      if (runEl) runEl.textContent = `Total ${upd[i].total} pts`;
    });
  });
}

// -------------------------------------------------------------------------
// MARCADOR EN VIVO: TERRAFORMING MARS v8.8 (ASISTENTE MULTIPASO COMPARTIDO)
// -------------------------------------------------------------------------
const TFM_STEPS = [
  { id: 'tr',         label: 'VT',          title: 'Valor de Terraformación', sub: 'Posición final en el borde del tablero' },
  { id: 'milestones', label: 'Hitos',       title: 'Hitos Reclamados',        sub: 'Máximo 3 hitos en mesa · +5 pts cada uno' },
  { id: 'awards',     label: 'Recompensas', title: 'Recompensas Financiadas', sub: 'Máximo 3 recompensas · 1.º (+5) · 2.º (+2)' },
  { id: 'board',      label: 'Tablero',     title: 'Tablero de Marte',        sub: 'Vegetaciones propias y bosques junto a tus ciudades' },
  { id: 'cards',      label: 'Cartas',      title: 'Cartas Jugadas',          sub: 'Suma de iconos PV (admite valores negativos)' },
  { id: 'summary',    label: 'Resumen',     title: 'Resumen Final',           sub: 'Clasificación y desempate por M€' },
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
      // Regla oficial TFM: en 2 jugadores no puntúa el 2.º; en 3+ jugadores si empatan 2+ por el 1.º tampoco hay 2.º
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
      awardTabIdx: 0,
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
    tfmState.stepIdx = Math.max(0, Math.min(TFM_STEPS.length - 1, Number(tfmState.stepIdx) || 0));
    tfmState.awardTabIdx = Math.max(0, Math.min(2, Number(tfmState.awardTabIdx) || 0));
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
  const stepIdx = Math.max(0, Math.min(TFM_STEPS.length - 1, Number(tfmState.stepIdx) || 0));
  tfmState.stepIdx = stepIdx;
  const stepMeta = TFM_STEPS[stepIdx];
  const players = tfmState.players;
  const isTwoPlayers = players.length <= 2;
  const { calcs, perAward } = calcTfmAll(tfmState);

  const stepDone = [
    players.some((p) => p.tr !== 20),
    tfmState.milestoneOwners.some((o) => o >= 0),
    tfmState.awards.some((arr) => arr.some((r) => r > 0)),
    players.some((p) => p.greeneries > 0 || p.cities > 0),
    players.some((p) => p.cards !== 0),
    false,
  ];

  const dockHtml = `
    <div class="calc-sticky-dock">
      <div class="flex items-center gap-1.5">
        <div class="wiz-step-strip no-scrollbar flex-1">
          ${TFM_STEPS.map((st, idx) => `
            <button type="button" data-tm="step-tab" data-idx="${idx}"
              class="btn-tap wiz-step-pill ${idx === stepIdx ? 'is-active' : ''}" style="--wiz-col:#B4451F;">
              <span class="wiz-step-dot ${stepDone[idx] ? 'is-done' : ''}"></span>
              <span>${esc(st.label)}</span>
            </button>
          `).join('')}
        </div>
        <button type="button" data-tm="reset-all" class="btn-tap sk-nav-ico shrink-0" title="Reiniciar Terraforming Mars" aria-label="Reiniciar">
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
        </button>
      </div>
    </div>
  `;

  let contentHtml = '';

  if (stepIdx === 0) {
    // Paso 1: Valor de Terraformación (VT)
    contentHtml = `
      <div class="wiz-sheet anim-in">
        <div class="wiz-sheet-head">
          <div class="flex items-center gap-2">
            <span class="calc-icon-badge shrink-0">${tfmIconSvg('tr', 'w-4 h-4')}</span>
            <div>
              <div class="font-display text-xs font-bold text-ink dark:text-white leading-tight">${stepMeta.title}</div>
              <div class="text-[10.5px] text-inkMuted dark:text-white/55">${stepMeta.sub}</div>
            </div>
          </div>
        </div>
        <div class="wiz-ledger">
          ${players.map((p, i) => {
            const corp = draft.players[i]?.tag ? ` · ${draft.players[i].tag}` : '';
            return `
              <div class="wiz-row-block p-3 space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2 min-w-0">
                    ${renderPlayerAvatarHtml(p.name, 'w-6 h-6 text-[9px]')}
                    <span class="text-[13px] font-bold text-ink dark:text-white truncate">${esc(p.name)}<span class="text-[11px] font-semibold text-inkMuted dark:text-white/50">${esc(corp)}</span></span>
                  </div>
                  <span class="font-mono-num text-[10.5px] font-bold text-inkMuted dark:text-white/55" data-tm-run="${i}">Total ${calcs[i].total} pts</span>
                </div>
                <div class="flex items-center gap-1.5">
                  <button type="button" data-tm="bump" data-idx="${i}" data-key="tr" data-delta="-5" class="btn-tap wiz-quick-btn is-neg">−5</button>
                  <button type="button" data-tm="bump" data-idx="${i}" data-key="tr" data-delta="-1" class="btn-tap wiz-step-btn">−</button>
                  <input type="number" inputmode="numeric" data-tm-in="tr" data-idx="${i}" value="${p.tr}" placeholder="20"
                    class="wiz-num-input flex-1 tabular-nums" />
                  <button type="button" data-tm="bump" data-idx="${i}" data-key="tr" data-delta="1" class="btn-tap wiz-step-btn">+</button>
                  <button type="button" data-tm="bump" data-idx="${i}" data-key="tr" data-delta="5" class="btn-tap wiz-quick-btn" style="--wiz-col:#B4451F;">+5</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  } else if (stepIdx === 1) {
    // Paso 2: Hitos compartidos (3 ranuras)
    contentHtml = `
      <div class="wiz-sheet anim-in">
        <div class="wiz-sheet-head">
          <div class="flex items-center gap-2">
            <span class="calc-icon-badge shrink-0">${tfmIconSvg('milestones', 'w-4 h-4')}</span>
            <div>
              <div class="font-display text-xs font-bold text-ink dark:text-white leading-tight">${stepMeta.title}</div>
              <div class="text-[10.5px] text-inkMuted dark:text-white/55">${stepMeta.sub}</div>
            </div>
          </div>
        </div>
        <div class="wiz-ledger">
          ${[0, 1, 2].map((slotIdx) => {
            const owner = tfmState.milestoneOwners[slotIdx];
            return `
              <div class="wiz-row-block p-3 space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-mono-num text-[10.5px] font-bold uppercase tracking-wider text-inkMuted dark:text-white/55">Hito ${slotIdx + 1}</span>
                  <span class="font-mono-num text-[10px] font-bold ${owner >= 0 ? 'text-emeraldBrand dark:text-emerald-400' : 'text-inkMuted/60 dark:text-white/35'}">
                    ${owner >= 0 ? `${esc(players[owner].name)} · +5 pts` : 'Sin reclamar'}
                  </span>
                </div>
                <div class="flex flex-wrap gap-1.5">
                  ${players.map((p, pIdx) => {
                    const isSel = owner === pIdx;
                    const pCol = getPlayerColor(p.name);
                    return `
                      <button type="button" data-tm="set-milestone" data-slot="${slotIdx}" data-owner="${pIdx}"
                        class="btn-tap wiz-owner-chip ${isSel ? 'is-selected' : ''}"
                        style="${isSel ? `--own-col:${pCol};` : ''}">
                        ${renderPlayerAvatarHtml(p.name, 'w-5 h-5 text-[8.5px] ring-1 ring-white/25')}
                        <span>${esc(p.name)}</span>
                      </button>
                    `;
                  }).join('')}
                  <button type="button" data-tm="set-milestone" data-slot="${slotIdx}" data-owner="-1"
                    class="btn-tap wiz-owner-chip is-none ${owner === -1 ? 'is-selected' : ''}">
                    Nadie
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  } else if (stepIdx === 2) {
    // Paso 3: Recompensas (Rec. 1–3 con regla oficial de 2 jugadores y empates)
    const aTab = tfmState.awardTabIdx;
    const ranks = tfmState.awards[aTab] || [];
    const firstCount = ranks.filter((r) => r === 1).length;
    const secondBlocked = isTwoPlayers || firstCount >= 2;

    contentHtml = `
      <div class="wiz-sheet anim-in">
        <div class="wiz-sheet-head flex-col items-stretch gap-2.5">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span class="calc-icon-badge shrink-0">${tfmIconSvg('awards', 'w-4 h-4')}</span>
              <div class="min-w-0">
                <div class="font-display text-xs font-bold text-ink dark:text-white leading-tight">${stepMeta.title}</div>
                <div class="text-[10px] text-inkMuted dark:text-white/55">
                  ${isTwoPlayers ? 'En 2 jugadores solo puntúa el 1.º (+5 pts)' : (firstCount >= 2 ? 'Empate en 1.º (+5 c/u) · sin 2.º puesto' : '1.º (+5 pts) · 2.º (+2 pts)')}
                </div>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-1.5">
            ${[0, 1, 2].map((aIdx) => {
              const hasAny = (tfmState.awards[aIdx] || []).some((r) => r > 0);
              return `
                <button type="button" data-tm="award-tab" data-val="${aIdx}"
                  class="btn-tap wiz-subtab font-mono-num ${aTab === aIdx ? 'is-active' : (hasAny ? 'is-filled' : '')}" style="--wiz-col:#B4451F;">
                  Rec. ${aIdx + 1}${hasAny && aTab !== aIdx ? ' ·' : ''}
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <div class="wiz-ledger">
          ${players.map((p, i) => {
            const curRank = ranks[i] || 0;
            const awardPtsNow = perAward[aTab][i] || 0;
            return `
              <div class="wiz-row">
                <div class="flex items-center gap-2 min-w-0 flex-1">
                  ${renderPlayerAvatarHtml(p.name, 'w-7 h-7 text-[9.5px]')}
                  <div class="min-w-0">
                    <div class="text-[13px] font-bold text-ink dark:text-white truncate leading-tight">${esc(p.name)}</div>
                    <div class="font-mono-num text-[10px] text-inkMuted dark:text-white/55 mt-0.5">
                      Rec. total: <strong class="text-ink dark:text-white">${calcs[i].awardsPts}</strong>${awardPtsNow > 0 ? ` <span class="text-emeraldBrand dark:text-emerald-400">(+${awardPtsNow})</span>` : ''}
                    </div>
                  </div>
                </div>
                <div class="wiz-rank-group shrink-0">
                  <button type="button" data-tm="set-award" data-idx="${i}" data-rank="1"
                    class="btn-tap wiz-rank-btn ${curRank === 1 ? 'is-1' : ''}">1.º</button>
                  ${!isTwoPlayers ? `
                    <button type="button" data-tm="set-award" data-idx="${i}" data-rank="2" ${secondBlocked && curRank !== 2 ? 'disabled' : ''}
                      class="btn-tap wiz-rank-btn disabled:opacity-35 ${curRank === 2 && !secondBlocked ? 'is-2' : ''}">2.º</button>
                  ` : ''}
                  <button type="button" data-tm="set-award" data-idx="${i}" data-rank="0"
                    class="btn-tap wiz-rank-btn ${curRank === 0 ? 'is-0' : ''}">—</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  } else if (stepIdx === 3) {
    // Paso 4: Tablero de Marte (Vegetaciones y Ciudades lado a lado)
    contentHtml = `
      <div class="wiz-sheet anim-in">
        <div class="wiz-sheet-head">
          <div class="flex items-center gap-2">
            <span class="calc-icon-badge shrink-0">${tfmIconSvg('greeneries', 'w-4 h-4')}</span>
            <div>
              <div class="font-display text-xs font-bold text-ink dark:text-white leading-tight">${stepMeta.title}</div>
              <div class="text-[10.5px] text-inkMuted dark:text-white/55">${stepMeta.sub}</div>
            </div>
          </div>
        </div>
        <div class="wiz-ledger">
          ${players.map((p, i) => `
            <div class="wiz-row-block p-3 space-y-2">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2 min-w-0">
                  ${renderPlayerAvatarHtml(p.name, 'w-6 h-6 text-[9px]')}
                  <span class="text-[13px] font-bold text-ink dark:text-white truncate">${esc(p.name)}</span>
                </div>
                <span class="font-mono-num text-[10.5px] font-bold text-inkMuted dark:text-white/55" data-tm-run="${i}">Total ${calcs[i].total} pts</span>
              </div>
              <div class="grid grid-cols-2 gap-2">
                <div class="wiz-sub-box">
                  <div class="flex items-center gap-1.5">
                    ${tfmIconSvg('greeneries', 'w-3.5 h-3.5 shrink-0')}
                    <span class="wiz-sub-lbl">Vegetación</span>
                  </div>
                  <div class="wiz-num-group is-tight mt-1.5">
                    <button type="button" data-tm="bump" data-idx="${i}" data-key="greeneries" data-delta="-1" class="btn-tap wiz-step-btn">−</button>
                    <input type="number" inputmode="numeric" data-tm-in="greeneries" data-idx="${i}" value="${p.greeneries || ''}" placeholder="0" class="wiz-num-input is-sm tabular-nums" />
                    <button type="button" data-tm="bump" data-idx="${i}" data-key="greeneries" data-delta="1" class="btn-tap wiz-step-btn">+</button>
                  </div>
                </div>
                <div class="wiz-sub-box">
                  <div class="flex items-center gap-1.5">
                    ${tfmIconSvg('cities', 'w-3.5 h-3.5 shrink-0')}
                    <span class="wiz-sub-lbl">Ciudades</span>
                  </div>
                  <div class="wiz-num-group is-tight mt-1.5">
                    <button type="button" data-tm="bump" data-idx="${i}" data-key="cities" data-delta="-1" class="btn-tap wiz-step-btn">−</button>
                    <input type="number" inputmode="numeric" data-tm-in="cities" data-idx="${i}" value="${p.cities || ''}" placeholder="0" class="wiz-num-input is-sm tabular-nums" />
                    <button type="button" data-tm="bump" data-idx="${i}" data-key="cities" data-delta="1" class="btn-tap wiz-step-btn">+</button>
                  </div>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else if (stepIdx === 4) {
    // Paso 5: Cartas jugadas (admite negativos)
    contentHtml = `
      <div class="wiz-sheet anim-in">
        <div class="wiz-sheet-head">
          <div class="flex items-center gap-2">
            <span class="calc-icon-badge shrink-0">${tfmIconSvg('cards', 'w-4 h-4')}</span>
            <div>
              <div class="font-display text-xs font-bold text-ink dark:text-white leading-tight">${stepMeta.title}</div>
              <div class="text-[10.5px] text-inkMuted dark:text-white/55">${stepMeta.sub}</div>
            </div>
          </div>
        </div>
        <div class="wiz-ledger">
          ${players.map((p, i) => `
            <div class="wiz-row-block p-3 space-y-2">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2 min-w-0">
                  ${renderPlayerAvatarHtml(p.name, 'w-6 h-6 text-[9px]')}
                  <span class="text-[13px] font-bold text-ink dark:text-white truncate">${esc(p.name)}</span>
                </div>
                <span class="font-mono-num text-[10.5px] font-bold text-inkMuted dark:text-white/55" data-tm-run="${i}">Total ${calcs[i].total} pts</span>
              </div>
              <div class="flex items-center gap-1.5">
                <button type="button" data-tm="bump" data-idx="${i}" data-key="cards" data-delta="-5" class="btn-tap wiz-quick-btn is-neg">−5</button>
                <button type="button" data-tm="bump" data-idx="${i}" data-key="cards" data-delta="-1" class="btn-tap wiz-step-btn">−</button>
                <input type="number" inputmode="text" data-tm-in="cards" data-idx="${i}" value="${p.cards}" placeholder="0"
                  class="wiz-num-input flex-1 tabular-nums" />
                <button type="button" data-tm="bump" data-idx="${i}" data-key="cards" data-delta="1" class="btn-tap wiz-step-btn">+</button>
                <button type="button" data-tm="bump" data-idx="${i}" data-key="cards" data-delta="5" class="btn-tap wiz-quick-btn" style="--wiz-col:#2563EB;">+5</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else {
    // Paso 6: Resumen Final + M€ desempate inteligente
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
        <div class="wiz-sheet">
          <div class="wiz-sheet-head">
            <span class="font-mono-num text-[10px] font-semibold uppercase tracking-[0.1em] text-inkMuted dark:text-white/50">Clasificación Final · Marte</span>
            <span class="font-mono-num text-[10px] text-inkMuted dark:text-white/50">Total</span>
          </div>
          <div class="wiz-ledger">
            ${ranked.map((row, pos) => {
              const isWin = hasTopTie
                ? (row.calc.total === maxScore && row.calc.mc === maxMcTop)
                : (row.calc.total === maxScore && maxScore > 0);
              const c = row.calc;
              return `
                <div class="hist-score-row wiz-standings-row ${isWin ? 'is-winner' : ''}">
                  <div class="flex items-center gap-2 min-w-0 flex-1">
                    <span class="hist-rank-slot">
                      ${isWin
                        ? `<span class="star-glyph text-[12px] text-amber-500 leading-none">★</span>`
                        : `<span class="font-mono-num text-[10px] font-semibold text-inkMuted/65 dark:text-white/40">#${pos + 1}</span>`}
                    </span>
                    <span class="w-2 h-2 rounded-full shrink-0" style="background:${getPlayerColor(row.name)};"></span>
                    <div class="min-w-0 flex-1">
                      <div class="hist-player-name ${isWin ? 'is-winner' : ''}">${esc(row.name)}</div>
                      <div class="font-mono-num text-[9.5px] text-inkMuted dark:text-white/50 mt-0.5 truncate">
                        VT:${c.tr} · H/R:${c.milestonesPts + c.awardsPts} · Tab:${c.boardPts} · Car:${c.cards}
                      </div>
                    </div>
                  </div>
                  <span class="wiz-standings-total tabular-nums ${isWin ? 'is-winner' : ''}">${c.total}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        ${showTieBlock ? `
          <div class="wiz-sheet ${hasTopTie ? 'is-tie-alert' : ''}">
            <div class="wiz-sheet-head">
              <div class="flex items-center gap-2">
                ${tfmIconSvg('mc', 'w-4 h-4 shrink-0')}
                <div>
                  <div class="font-display text-xs font-bold text-ink dark:text-white">${hasTopTie ? 'Empate detectado · M€ sobrantes' : 'M€ sobrantes (desempate)'}</div>
                  <div class="text-[10px] text-inkMuted dark:text-white/55">No suma puntos · desempata quien tenga más M€</div>
                </div>
              </div>
            </div>
            <div class="wiz-ledger">
              ${players.map((p, i) => `
                <div class="wiz-row is-compact">
                  <span class="text-xs font-bold text-ink dark:text-white truncate flex-1">${esc(p.name)}</span>
                  <div class="wiz-num-group is-tight shrink-0">
                    <button type="button" data-tm="bump" data-idx="${i}" data-key="mc" data-delta="-5" class="btn-tap wiz-step-btn">−5</button>
                    <input type="number" inputmode="numeric" data-tm-in="mc" data-idx="${i}" value="${p.mc || ''}" placeholder="0" class="wiz-num-input is-sm tabular-nums" />
                    <button type="button" data-tm="bump" data-idx="${i}" data-key="mc" data-delta="5" class="btn-tap wiz-step-btn">+5</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : `
          <button type="button" data-tm="toggle-tiebreak"
            class="btn-tap w-full py-2 px-3 rounded-xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.07] dark:border-white/10 text-[11px] font-bold text-inkMuted dark:text-white/60">
            + Anotar M€ sobrantes (desempate opcional)
          </button>
        `}
      </div>
    `;
  }

  const isLast = stepIdx === TFM_STEPS.length - 1;
  const actions = [
    {
      label: stepIdx === 0 ? 'Cerrar' : '← Anterior',
      keepOpen: stepIdx > 0,
      onClick: () => {
        if (stepIdx > 0) {
          tfmState.stepIdx = stepIdx - 1;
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
          label: `Siguiente: ${TFM_STEPS[stepIdx + 1].label} →`,
          className: 'btn-tap flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-pine dark:bg-emeraldBrand text-white',
          keepOpen: true,
          onClick: () => {
            tfmState.stepIdx = stepIdx + 1;
            tapHaptic(6);
            renderTfmModal(0);
          },
        },
  ];

  openCalcModal({
    kind: 'tfm',
    resetScroll: restoreY === 0,
    syncActions: true,
    title: 'Terraforming Mars — Puntuación',
    subtitle: `Paso ${stepIdx + 1}/${TFM_STEPS.length} · ${stepMeta.title}`,
    bodyHtml: `<div class="space-y-3">${dockHtml}${contentHtml}</div>`,
    actions,
    onSwipeStep: (delta) => {
      const next = Math.max(0, Math.min(TFM_STEPS.length - 1, tfmState.stepIdx + delta));
      if (next !== tfmState.stepIdx) {
        tfmState.stepIdx = next;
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
    } else if (act === 'award-tab') {
      tfmState.awardTabIdx = Number(el.dataset.val) || 0;
      renderTfmModal();
    } else if (act === 'set-award') {
      const i = Number(el.dataset.idx);
      const rk = Number(el.dataset.rank) || 0;
      const aTab = tfmState.awardTabIdx;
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
      }
      const { calcs: upd } = calcTfmAll(tfmState);
      const runEl = bodyEl.querySelector(`[data-tm-run="${i}"]`);
      if (runEl) runEl.textContent = `Total ${upd[i].total} pts`;
    });
  });
}

// -------------------------------------------------------------------------
// MARCADOR EN VIVO: TICKET TO RIDE: EUROPA (TRENES REALES 1..8 A ESCALA + STICKY DOCK)
// -------------------------------------------------------------------------
function openTtrScorer() {
  if (!ttrState) hydrateCalculatorFromDraft('ttr');
  const names = draft.players.map((p, i) => p.name.trim() || `Jugador ${i + 1}`);
  const makePlayer = (name) => ({
    name, r1: 0, r2: 0, r3: 0, r4: 0, r6: 0, r8: 0,
    stationsLeft: 3, tickets: [], longestRoute: false,
  });
  if (!ttrState || ttrState.players.length !== names.length) {
    ttrState = { activeIdx: 0, ticketMode: 'ok', players: names.map(makePlayer) };
  } else {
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

function renderTtrModal(restoreY = null) {
  const pl = ttrState.players[ttrState.activeIdx];
  const allCalcs = ttrState.players.map(calcTtrPlayer);
  const cur = allCalcs[ttrState.activeIdx];
  const trainsPct = Math.min(100, Math.round((cur.trainsUsed / 45) * 100));

  const playerStrip = ttrState.players.map((p, i) => {
    const active = i === ttrState.activeIdx;
    return `
      <button type="button" data-tr="player" data-idx="${i}"
        class="btn-tap calc-p-card shrink-0 min-w-[104px] p-2.5 rounded-2xl border text-left transition-all ${
          active
            ? 'bg-[#D97706] text-white border-[#D97706] shadow-sm'
            : 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white border-[#E2DACE] dark:border-white/12'
        }">
        <div class="calc-p-head flex items-center gap-1.5 min-w-0">
          ${renderPlayerAvatarHtml(p.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
          <div class="text-[11px] font-bold truncate">${esc(p.name)}</div>
        </div>
        <div class="calc-p-score font-display text-lg font-extrabold tabular-nums mt-0.5">${allCalcs[i].total} <span class="calc-p-unit text-[10px] font-medium opacity-75">pts</span></div>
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
      <div class="calc-sticky-dock">
        <div class="scroll-strip-cards is-tight no-scrollbar">${playerStrip}</div>
      </div>

      <!-- Recorridos con trenes reales de 1, 2, 3, 4, 6 y 8 vagones exactos -->
      <div class="p-3.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-[#E7E0D4] dark:border-white/10 space-y-2.5">
        <div class="flex items-center justify-between gap-2 pb-1">
          <div class="min-w-0 flex-1">
            <div class="text-xs font-extrabold text-ink dark:text-white">Recorridos completados</div>
            <div class="flex items-center gap-2 mt-1">
              <div class="flex-1 h-1.5 rounded-full bg-black/8 dark:bg-white/10 overflow-hidden">
                <div class="h-full rounded-full ${cur.trainsUsed > 45 ? 'bg-coralBrand' : 'bg-[#D97706]'}" style="width:${trainsPct}%;"></div>
              </div>
              <span class="text-[10px] font-bold ${cur.trainsUsed > 45 ? 'text-coralBrand' : 'text-inkMuted dark:text-white/55'} tabular-nums shrink-0">${cur.trainsUsed}/45 vag.</span>
            </div>
          </div>
          <span class="px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-extrabold tabular-nums shrink-0">${cur.routesPts} pts</span>
        </div>

        <div class="space-y-1.5">
          ${routeDefs.map((r) => {
            const qty = pl[r.k] || 0;
            const rowPts = qty * r.pts;
            return `
              <div class="px-2.5 py-2 rounded-xl bg-canvas/75 dark:bg-surfaceDark border ${qty > 0 ? 'border-amber-500/35' : 'border-black/[0.06] dark:border-white/10'} flex items-center justify-between gap-2">
                <div class="min-w-0 flex-1 space-y-1">
                  <div class="flex items-center overflow-hidden">${ttrTrainTrackSvg(r.len)}</div>
                  <div class="flex items-center gap-1.5 text-[10.5px] tabular-nums">
                    <span class="font-extrabold text-ink dark:text-white">${r.len} ${r.len === 1 ? 'vagón' : 'vagones'}</span>
                    <span class="text-inkMuted dark:text-white/55">· ${r.pts} ${r.pts === 1 ? 'pt' : 'pts'}</span>
                    ${rowPts > 0 ? `<span class="px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-800 dark:text-amber-300 font-extrabold text-[9.5px]">+${rowPts}</span>` : ''}
                  </div>
                </div>
                <div class="calc-stepper is-compact shrink-0">
                  <button type="button" data-tr="step" data-key="${r.k}" data-delta="-1" class="btn-tap calc-step-btn">−</button>
                  <span class="calc-step-val">${qty}</span>
                  <button type="button" data-tr="step" data-key="${r.k}" data-delta="1" class="btn-tap calc-step-btn">+</button>
                </div>
              </div>
            `;
          }).join('')}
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

  openCalcModal({
    kind: 'ttr',
    resetScroll: restoreY === 0,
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
    tapHaptic(6);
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
