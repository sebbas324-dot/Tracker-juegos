// =========================================================================
// LUDOTECA v5.3 — CARGADOR MODULAR Y LAZY-LOAD (ZERO CAMBIOS EN index.html)
// =========================================================================
(function () {
  const CORE_MODULES = [
    './js/core.js',
    './js/sync.js',
    './js/rating.js',
    './js/views-log.js',
    './js/views-history.js',
    './js/views-shelf.js',
    './js/views-main.js',
  ];

  const LAZY_MODULES = {
    'views-stats': './js/views-stats.js',
    'table-tools': './js/table-tools.js',
    scorers: './js/scorers.js',
    share: './js/share.js',
  };

  const loadedLazy = {};
  const inflightLazy = {};

  function loadScriptTag(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = false;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error(`No se pudo cargar ${src}`));
      document.head.appendChild(s);
    });
  }

  window.ensureLazyModule = function ensureLazyModule(key) {
    const src = LAZY_MODULES[key];
    if (!src) return Promise.reject(new Error(`Módulo desconocido: ${key}`));
    if (loadedLazy[key]) return Promise.resolve();
    if (inflightLazy[key]) return inflightLazy[key];

    inflightLazy[key] = loadScriptTag(src)
      .then(() => {
        loadedLazy[key] = true;
        delete inflightLazy[key];
      })
      .catch((err) => {
        delete inflightLazy[key];
        throw err;
      });
    return inflightLazy[key];
  };

  let failed = false;
  let remaining = CORE_MODULES.length;

  CORE_MODULES.forEach((src) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = false;
    s.onload = () => {
      remaining -= 1;
      if (remaining === 0 && !failed && typeof window.bootLudotecaApp === 'function') {
        window.bootLudotecaApp();
      }
    };
    s.onerror = () => {
      if (failed) return;
      failed = true;
      const root = document.getElementById('view-log');
      if (root) {
        root.innerHTML = `
          <div class="card-pro rounded-[26px] p-6 text-center space-y-2 anim-in">
            <div class="font-display text-base font-extrabold text-coralBrand">Falta la carpeta js/</div>
            <p class="text-xs text-inkMuted dark:text-white/60 leading-relaxed">
              No se encontró <code class="font-mono">${src}</code>. Asegúrate de subir la carpeta <code class="font-mono">js/</code> completa junto a <code class="font-mono">app.js</code> en GitHub.
            </p>
          </div>
        `;
      }
    };
    document.head.appendChild(s);
  });
})();
