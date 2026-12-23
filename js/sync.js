// Ludoteca v5.0 — Módulo Sync (Google Sheets, Cola Offline, Service Worker y Notas de Versión)
// =========================================================================
// 8. CONEXIÓN A GOOGLE SHEETS (APPS SCRIPT CON PIN OPCIONAL)
// =========================================================================
function normalizeExecUrl(url) {
  if (typeof url !== 'string') return '';
  let t = url.trim();
  if (!t) return '';
  // Corrige enlaces multi-cuenta de Google (/macros/u/0/s/... -> /macros/s/...) que fallan por CORS en Safari/iOS
  t = t.replace(/\/macros\/u\/\d+\/s\//, '/macros/s/');
  // Quita query params sobrantes si el usuario pegó una URL de prueba
  const execIdx = t.indexOf('/exec');
  if (execIdx !== -1) {
    t = t.slice(0, execIdx + 5);
  }
  return t;
}

function isValidExecUrl(url) {
  const t = normalizeExecUrl(url);
  return t.startsWith('https://script.google.com/') && !t.includes('PEGA_AQUI') && t.endsWith('/exec');
}

function getSavedSheetsUrl() {
  try {
    const s = localStorage.getItem(KEYS.SHEETS_URL);
    if (isValidExecUrl(s)) return normalizeExecUrl(s);
  } catch (e) {}
  if (isValidExecUrl(GOOGLE_SHEETS_API_URL)) return normalizeExecUrl(GOOGLE_SHEETS_API_URL);
  return '';
}

function getSavedPin() {
  try { return (localStorage.getItem(KEYS.SHEETS_PIN) || '').trim(); } catch (e) { return ''; }
}

async function fetchSheetsJson(url, options = {}) {
  let res;
  try {
    res = await fetch(url, { redirect: 'follow', ...options });
  } catch (netErr) {
    const raw = String(netErr?.message || '');
    if (/load failed|failed to fetch|networkerror/i.test(raw)) {
      throw new Error('Google bloqueó la conexión (Load failed). En Apps Script ve a Gestionar implementaciones → Editar y asegúrate de tener "Ejecutar como: Yo" y "Quién tiene acceso: Cualquier usuario".');
    }
    throw netErr;
  }
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    throw new Error('Google no devolvió JSON (posible pantalla de inicio de sesión o error en Apps Script). Verifica que esté en "Cualquier usuario".');
  }
  if (!res.ok || data.ok === false) {
    throw new Error(data.error || `Error HTTP ${res.status}`);
  }
  return data;
}

function groupSheetRows(rows) {
  const map = new Map();
  rows.forEach((row) => {
    const id = String(row.partidaId || '').trim();
    if (!id) return;

    let meta = {};
    if (row.metaJson) {
      try { meta = JSON.parse(row.metaJson); } catch (e) {}
    }

    if (!map.has(id)) {
      map.set(id, {
        id,
        source: 'sheets',
        date: normalizeDateToISO(row.fecha, Number(row.createdAtMs) || null),
        createdAtMs: Number(row.createdAtMs) || Date.now(),
        gameId: String(row.juegoId || 'custom'),
        gameName: String(row.juego || 'Juego'),
        scoringType: String(row.modo || 'points'),
        duration: Number(row.duracionMin) || 0,
        extraLabel: String(row.detalleExtra || ''),
        winnerLabel: String(row.ganador || ''),
        topScore: row.mejorPuntuacion !== '' && row.mejorPuntuacion !== undefined ? Number(row.mejorPuntuacion) : null,
        notes: String(row.notas || ''),
        meta,
        players: [],
      });
    }

    const m = map.get(id);
    m.players.push({
      name: String(row.jugador || 'Jugador'),
      rank: Number(row.posicion) || (m.players.length + 1),
      score: row.puntos !== '' && row.puntos !== undefined && row.puntos !== null ? Number(row.puntos) : null,
      winner: Number(row.posicion) === 1,
      tag: String(row.datoJugador || ''),
    });
  });

  const list = Array.from(map.values());
  list.forEach((m) => {
    m.players.sort((a, b) => a.rank - b.rank);
    // Asegura que juegos personalizados existentes en Sheets aparezcan en la ludoteca (salvo si el usuario los borró)
    if (m.gameId && !games.some((g) => g.id === m.gameId) && !deletedGameIds.includes(m.gameId)) {
      games.push({
        id: m.gameId,
        name: m.gameName,
        color: '#475569',
        color2: '#1E293B',
        icon: 'dice',
        scoringType: m.scoringType || 'points',
        minPlayers: 1,
        maxPlayers: 6,
        defaultDuration: m.duration || 30,
        extraType: 'none',
        tagline: 'Añadido desde Sheets',
      });
      saveGamesLocal();
    }
  });

  list.sort((a, b) => matchChronoKey(b).localeCompare(matchChronoKey(a)));
  return list;
}

function activateLocalMode(reason = '') {
  syncState.mode = 'local';
  syncState.connected = false;
  syncState.isLoading = false;
  syncState.errorMessage = reason;
  renderSyncBadge();
  updateNavBadge();
  renderActiveTab();
}

async function flushOfflineQueue() {
  const url = syncState.apiUrl || getSavedSheetsUrl();
  const pin = syncState.pin || getSavedPin();
  if (!url) return { uploaded: 0, deleted: 0, remaining: getPendingSyncCount() };

  let deleted = 0;
  let uploaded = 0;

  // 1) Procesa borrados en cola (partidas eliminadas sin conexión)
  if (pendingDeletes.length > 0) {
    const stillPendingDeletes = [];
    for (let i = 0; i < pendingDeletes.length; i++) {
      const delId = pendingDeletes[i];
      try {
        await fetchSheetsJson(url, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'delete', pin: pin || '', partidaId: delId }),
        });
        deleted++;
      } catch (err) {
        stillPendingDeletes.push(...pendingDeletes.slice(i));
        pendingDeletes = stillPendingDeletes;
        savePendingDeletesLocal();
        throw err;
      }
    }
    pendingDeletes = [];
    savePendingDeletesLocal();
  }

  // 2) Sube partidas pendientes (nuevas o editadas offline) en orden cronológico
  const pendingMatches = matchHistory
    .filter((m) => m.pendingSync)
    .sort((a, b) => (a.createdAtMs || 0) - (b.createdAtMs || 0));

  const supportsBatchV22 = (Number(syncState.serverVersion) || 0) >= 2.2;

  if (supportsBatchV22 && pendingMatches.length >= 2) {
    try {
      const batchItems = pendingMatches.map((m) => {
        const cleanPayload = { ...m };
        const replaceId = m.pendingReplaceId || '';
        delete cleanPayload.pendingSync;
        delete cleanPayload.pendingReplaceId;
        cleanPayload.source = 'sheets';
        return { replaceId, match: cleanPayload };
      });
      const res = await fetchSheetsJson(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'batchUpdateMatches', pin: pin || '', items: batchItems }),
      });
      if (res && res.batchSaved) {
        const idMap = res.idMap || {};
        pendingMatches.forEach((m) => {
          m.id = String(idMap[m.id] || m.id);
          m.source = 'sheets';
          delete m.pendingSync;
          delete m.pendingReplaceId;
        });
        saveHistoryLocal();
        return { uploaded: pendingMatches.length, deleted, remaining: getPendingSyncCount() };
      }
    } catch (batchErr) {
      console.warn('Fallback subida individual:', batchErr);
    }
  }

  for (const m of pendingMatches) {
    const cleanPayload = { ...m };
    const replaceId = m.pendingReplaceId || '';
    delete cleanPayload.pendingSync;
    delete cleanPayload.pendingReplaceId;
    cleanPayload.source = 'sheets';

    if (supportsBatchV22 && replaceId) {
      const res = await fetchSheetsJson(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'upsert', pin: pin || '', replaceId, match: cleanPayload }),
      });
      m.id = String(res.partidaId || m.id);
    } else {
      if (replaceId) {
        await fetchSheetsJson(url, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'delete', pin: pin || '', partidaId: replaceId }),
        });
      }
      const res = await fetchSheetsJson(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'save', pin: pin || '', match: cleanPayload }),
      });
      m.id = String(res.partidaId || m.id);
    }

    m.source = 'sheets';
    delete m.pendingSync;
    delete m.pendingReplaceId;
    saveHistoryLocal();
    uploaded++;
  }

  return { uploaded, deleted, remaining: getPendingSyncCount() };
}

function mergeRemoteCatalog(remoteCat, { markDirtyIfLocalAhead = true } = {}) {
  if (!remoteCat || typeof remoteCat !== 'object') return false;
  syncState.catalogSupported = true;
  const remoteUpdatedAt = Number(remoteCat.updatedAtMs) || 0;
  const localById = new Map(games.map((g) => [g.id, g]));
  const remoteGames = Array.isArray(remoteCat.games) ? remoteCat.games : [];
  migrateGameRatingsToProfiles(remoteGames);

  const localIsDirty = Boolean(syncState.catalogDirty);
  let changed = false;
  let needsRePush = localIsDirty;

  // Fusiona juegos borrados (si local tiene borrados nuevos pendientes, se combinan)
  const remoteDeleted = Array.isArray(remoteCat.deletedGameIds) ? remoteCat.deletedGameIds.map(String) : [];
  if (remoteDeleted.length > 0 || !localIsDirty) {
    const mergedDeleted = localIsDirty
      ? [...new Set([...deletedGameIds, ...remoteDeleted])]
      : [...new Set(remoteDeleted)];
    if (JSON.stringify(mergedDeleted) !== JSON.stringify(deletedGameIds)) {
      deletedGameIds = mergedDeleted;
      saveDeletedGamesLocal(false);
      changed = true;
    }
  }

  if (remoteGames.length > 0) {
    const mergedMap = new Map();
    const deletedSet = new Set(deletedGameIds);

    remoteGames.forEach((rg) => {
      if (!rg || !rg.id || deletedSet.has(rg.id)) return;
      const loc = localById.get(rg.id);
      if (loc) {
        const res = mergeSingleGameRecords(loc, rg, localIsDirty);
        mergedMap.set(rg.id, res.game);
        if (res.localWonAny && markDirtyIfLocalAhead) needsRePush = true;
      } else {
        mergedMap.set(rg.id, rg);
      }
    });

    // Conserva juegos personalizados creados localmente en este móvil que aún no estén en Sheets
    if (localIsDirty) {
      games.forEach((loc) => {
        if (loc && loc.id && !mergedMap.has(loc.id) && !deletedSet.has(loc.id)) {
          mergedMap.set(loc.id, loc);
          needsRePush = true;
        }
      });
    }

    // Conserva juegos del catálogo base si no fueron explícitamente borrados
    DEFAULT_GAMES.forEach((def) => {
      if (!mergedMap.has(def.id) && !deletedSet.has(def.id)) {
        const loc = localById.get(def.id);
        const copy = loc ? JSON.parse(JSON.stringify(loc)) : JSON.parse(JSON.stringify(def));
        if (!copy.rulesNotes && DEFAULT_RULES_NOTES[def.id]) copy.rulesNotes = DEFAULT_RULES_NOTES[def.id];
        mergedMap.set(def.id, copy);
      }
    });

    games = Array.from(mergedMap.values());
    migrateGameRatingsToProfiles(games);
    const remotePaletteMigrated = migrateGamePaletteColors(games);
    const remoteDefaultsMigrated = typeof migrateBundledGameDefaults === 'function' ? migrateBundledGameDefaults(games) : false;
    if ((remotePaletteMigrated || remoteDefaultsMigrated) && markDirtyIfLocalAhead) needsRePush = true;
    saveGamesLocal(false);
    changed = true;
  }

  // Fusiona perfiles de jugadores por clave respetando el más reciente
  if (remoteCat.playerProfiles && typeof remoteCat.playerProfiles === 'object' && !Array.isArray(remoteCat.playerProfiles)) {
    const nextProfiles = { ...playerProfiles };
    Object.entries(remoteCat.playerProfiles).forEach(([rawK, rp]) => {
      const k = normName(rawK);
      if (!k || !rp) return;
      const lp = nextProfiles[k];
      const lTs = Number(lp?.updatedAtMs) || 0;
      const rTs = Number(rp?.updatedAtMs) || 0;
      if (!lp || rTs >= lTs) {
        nextProfiles[k] = { ...lp, ...rp };
      } else if (markDirtyIfLocalAhead) {
        needsRePush = true;
      }
    });
    playerProfiles = nextProfiles;
    savePlayerProfilesLocal(false);
    changed = true;
  }

  if (needsRePush && markDirtyIfLocalAhead) {
    syncState.catalogDirty = true;
    syncState.catalogUpdatedAtMs = Math.max(syncState.catalogUpdatedAtMs || 0, remoteUpdatedAt, Date.now());
    saveCatalogMetaLocal();
  } else if (remoteUpdatedAt > 0 && !syncState.catalogDirty) {
    syncState.catalogUpdatedAtMs = remoteUpdatedAt;
    syncState.catalogSyncedAtMs = Date.now();
    syncState.catalogDirty = false;
    saveCatalogMetaLocal();
  }
  return changed;
}

let catalogPushInFlight = false;
let catalogPushQueued = false;
async function pushCatalogToSheets({ silent = false, skipPreMerge = false } = {}) {
  const url = syncState.apiUrl || getSavedSheetsUrl();
  const pin = syncState.pin || getSavedPin();
  if (!url) return false;
  if (catalogPushInFlight) {
    catalogPushQueued = true;
    return false;
  }

  catalogPushInFlight = true;
  catalogPushQueued = false;
  const sentUpdatedAtMs = syncState.catalogUpdatedAtMs || Date.now();
  try {
    // Si el Apps Script aún es v2.0 (sin fusión atómica en servidor), descarga y fusiona por perfil antes de subir
    if (!skipPreMerge && syncState.serverVersion > 0 && syncState.serverVersion < 2.1) {
      try {
        const sep = url.includes('?') ? '&' : '?';
        const pinParam = pin ? `&pin=${encodeURIComponent(pin)}` : '';
        const latest = await fetchSheetsJson(`${url}${sep}t=${Date.now()}${pinParam}`);
        if (latest && latest.catalog) {
          mergeRemoteCatalog(latest.catalog, { markDirtyIfLocalAhead: false });
        }
      } catch (e) {}
    }

    const payload = {
      action: 'saveCatalog',
      pin: pin || '',
      catalog: {
        games,
        deletedGameIds,
        playerProfiles,
        updatedAtMs: sentUpdatedAtMs,
      },
    };
    const res = await fetchSheetsJson(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });
    if (res && res.catalogSaved) {
      syncState.catalogSupported = true;
      if (res.version) syncState.serverVersion = Number(res.version) || syncState.serverVersion;
      const editedWhileInFlight = (syncState.catalogUpdatedAtMs || 0) > sentUpdatedAtMs;
      if (!editedWhileInFlight) {
        syncState.catalogDirty = false;
        if (res.updatedAtMs) syncState.catalogUpdatedAtMs = Number(res.updatedAtMs);
      } else {
        syncState.catalogDirty = true;
        catalogPushQueued = true;
      }
      syncState.catalogSyncedAtMs = Date.now();
      // Si Apps Script v2.1 devolvió el catálogo ya fusionado atómicamente, fusionamos sin pisar ediciones hechas durante la subida
      if (res.catalog) {
        mergeRemoteCatalog(res.catalog, { markDirtyIfLocalAhead: editedWhileInFlight });
        const modalOpenNow = !document.getElementById('modal-backdrop')?.classList.contains('hidden');
        if (uiState.activeTab === 'shelf' && !modalOpenNow && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
          renderShelfTab();
        }
      }
      saveCatalogMetaLocal();
      if (!silent) showToast('Catálogo y perfiles sincronizados con Sheets', 'success');
      return true;
    } else {
      syncState.catalogSupported = false;
      if (!silent) showToast('Actualiza tu Apps Script a v2.1 para sincronizar el catálogo', 'neutral');
      return false;
    }
  } catch (err) {
    const msg = String(err?.message || '').toLowerCase();
    if (msg.includes('acción') || msg.includes('action') || msg.includes('no soportada') || msg.includes('desconocida')) {
      syncState.catalogSupported = false;
      if (!silent) showToast('Actualiza tu Apps Script a v2.1 para sincronizar el catálogo', 'neutral');
      return false;
    }
    if (!silent) showToast('No se pudo subir el catálogo a Sheets', 'danger');
    return false;
  } finally {
    catalogPushInFlight = false;
    if (catalogPushQueued || syncState.catalogDirty) {
      catalogPushQueued = false;
      clearTimeout(catalogPushTimerId);
      catalogPushTimerId = setTimeout(() => {
        pushCatalogToSheets({ silent: true });
      }, 350);
    }
  }
}

function getAppsScriptV2Template() {
  const currentPin = syncState.pin || getSavedPin() || '';
  return `// =========================================================================
// LUDOTECA — GOOGLE APPS SCRIPT v2.2 (UPSERT ATÓMICO, LOTES Y FUSIÓN MULTI-MÓVIL)
// =========================================================================
const SECRET_PIN = "${currentPin.replace(/"/g, '\\"')}";
const SHEET_MATCHES = "Partidas";
const SHEET_STATS   = "Estadísticas";
const SHEET_GAMES   = "Ludoteca_Juegos";
const SHEET_PLAYERS = "Ludoteca_Perfiles";

const MATCH_HEADERS = [
  "partidaId","fecha","createdAtMs","juegoId","juego","modo","duracionMin",
  "detalleExtra","ganador","mejorPuntuacion","posicion","jugador","puntos",
  "datoJugador","notas","metaJson"
];

const GAME_HEADERS = [
  "id","nombre","color","color2","icono","modoPuntuacion","minJugadores",
  "maxJugadores","duracionMin","favorito","valoracion","tagline","reglas","configJson"
];

const PLAYER_HEADERS = ["clave","nombre","color","iniciales"];

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function checkPin(pin) {
  if (!SECRET_PIN) return true;
  return String(pin || "").trim() === String(SECRET_PIN).trim();
}

function normalizeDisplayDate(raw) {
  var s = String(raw || "").trim();
  var iso = s.match(/^(\\d{4})-(\\d{1,2})-(\\d{1,2})/);
  if (iso) {
    return iso[1] + "-" + ("0" + iso[2]).slice(-2) + "-" + ("0" + iso[3]).slice(-2);
  }
  var es = s.match(/^(\\d{1,2})\\/(\\d{1,2})\\/(\\d{4})/);
  if (es) {
    return es[3] + "-" + ("0" + es[2]).slice(-2) + "-" + ("0" + es[1]).slice(-2);
  }
  var months = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
  var txt = s.toLowerCase().match(/^(\\d{1,2})\\s+([a-z]{3})\\.?\\s+(\\d{4})/);
  if (txt) {
    var mi = months.indexOf(txt[2]);
    if (mi >= 0) {
      return txt[3] + "-" + ("0" + (mi + 1)).slice(-2) + "-" + ("0" + txt[1]).slice(-2);
    }
  }
  return s.slice(0, 10);
}

function ensureSheet(ss, name, headers) {
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold");
    sh.setFrozenRows(1);
  } else if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold");
    sh.setFrozenRows(1);
  }
  return sh;
}

function readCatalog(ss) {
  const props = PropertiesService.getScriptProperties();
  const gamesSh = ss.getSheetByName(SHEET_GAMES);
  const playersSh = ss.getSheetByName(SHEET_PLAYERS);
  const gamesList = [];
  const profiles = {};

  if (gamesSh && gamesSh.getLastRow() > 1) {
    const gCols = Math.max(1, Math.min(gamesSh.getLastColumn() || GAME_HEADERS.length, GAME_HEADERS.length));
    const vals = gamesSh.getRange(2, 1, gamesSh.getLastRow() - 1, gCols).getValues();
    vals.forEach(function(r) {
      if (!r[0]) return;
      var obj = null;
      if (r[13]) { try { obj = JSON.parse(r[13]); } catch (e) {} }
      if (!obj || typeof obj !== "object") {
        obj = {
          id: String(r[0]), name: String(r[1]), color: String(r[2] || "#475569"),
          color2: String(r[3] || "#1E293B"), icon: String(r[4] || "dice"),
          scoringType: String(r[5] || "points"), minPlayers: Number(r[6]) || 1,
          maxPlayers: Number(r[7]) || 6, defaultDuration: Number(r[8]) || 30,
          favorite: r[9] === true || String(r[9]) === "Sí",
          rating: r[10] ? Number(String(r[10]).replace(',', '.')) : undefined,
          tagline: String(r[11] || ""), rulesNotes: String(r[12] || "")
        };
      }
      gamesList.push(obj);
    });
  }

  if (playersSh && playersSh.getLastRow() > 1) {
    const pCols = Math.max(1, Math.min(playersSh.getLastColumn() || PLAYER_HEADERS.length, PLAYER_HEADERS.length));
    const pVals = playersSh.getRange(2, 1, playersSh.getLastRow() - 1, pCols).getValues();
    pVals.forEach(function(r) {
      if (!r[0]) return;
      profiles[String(r[0]).toLowerCase()] = {
        name: String(r[1] || r[0]),
        color: String(r[2] || "#227554"),
        initials: String(r[3] || "")
      };
    });
  }

  var deletedIds = [];
  try { deletedIds = JSON.parse(props.getProperty("LUDOTECA_DELETED_GAMES") || "[]"); } catch (e) {}
  var updatedAtMs = Number(props.getProperty("LUDOTECA_CATALOG_UPDATED_MS") || "0");

  return { games: gamesList, deletedGameIds: deletedIds, playerProfiles: profiles, updatedAtMs: updatedAtMs };
}

function doGet(e) {
  try {
    const pin = (e && e.parameter && e.parameter.pin) || "";
    if (!checkPin(pin)) return jsonOut({ ok: false, error: "PIN incorrecto" });

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ensureSheet(ss, SHEET_MATCHES, MATCH_HEADERS);
    const lastRow = sh.getLastRow();
    const rows = [];

    if (lastRow > 1) {
      const colCount = Math.max(1, Math.min(sh.getLastColumn() || MATCH_HEADERS.length, MATCH_HEADERS.length));
      const vals = sh.getRange(2, 1, lastRow - 1, colCount).getValues();
      const dateTexts = sh.getRange(2, 2, lastRow - 1, 1).getDisplayValues();
      vals.forEach(function(r, rowIdx) {
        if (!r[0]) return;
        var obj = {};
        MATCH_HEADERS.forEach(function(h, idx) {
          if (h === "fecha") {
            obj[h] = normalizeDisplayDate(dateTexts[rowIdx][0]);
          } else {
            obj[h] = idx < r.length ? r[idx] : "";
          }
        });
        rows.push(obj);
      });
    }

    return jsonOut({ ok: true, version: 2.2, rows: rows, catalog: readCatalog(ss) });
  } catch (err) {
    return jsonOut({ ok: false, error: "Error leyendo Sheets: " + (err && err.message ? err.message : String(err)) });
  }
}

function doPost(e) {
  var body = {};
  try { body = JSON.parse(e.postData.contents); } catch (err) {
    return jsonOut({ ok: false, error: "JSON inválido" });
  }
  if (!checkPin(body.pin)) return jsonOut({ ok: false, error: "PIN incorrecto" });

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    return jsonOut({ ok: false, error: "Servidor ocupado. Reintenta en unos segundos." });
  }

  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const action = body.action || "save";

    if (action === "saveCatalog") {
      const cat = body.catalog || {};
      const gamesSh = ensureSheet(ss, SHEET_GAMES, GAME_HEADERS);
      const playersSh = ensureSheet(ss, SHEET_PLAYERS, PLAYER_HEADERS);
      const existing = readCatalog(ss);

      // Fusión segura en servidor por perfil (Sebas, Raquel, etc.) bajo LockService
      const existingById = {};
      (existing.games || []).forEach(function(eg) { if (eg && eg.id) existingById[eg.id] = eg; });

      const mergePerProfile = function(srvG, incG) {
        if (!srvG) return incG;
        var out = JSON.parse(JSON.stringify((Number(incG.metaUpdatedAt) || 0) >= (Number(srvG.metaUpdatedAt) || 0) ? incG : srvG));
        var sRTs = Number(srvG.rulesUpdatedAt) || 0;
        var iRTs = Number(incG.rulesUpdatedAt) || 0;
        if (sRTs > iRTs) { out.rulesNotes = srvG.rulesNotes; out.rulesUpdatedAt = sRTs; }
        else if (iRTs > sRTs) { out.rulesNotes = incG.rulesNotes; out.rulesUpdatedAt = iRTs; }

        var mRat = {}, mRatTs = {};
        var rKeys = {};
        [srvG.ratingsByPlayer, incG.ratingsByPlayer, srvG.ratingUpdatedAtByPlayer, incG.ratingUpdatedAtByPlayer].forEach(function(o) {
          if (o && typeof o === "object") Object.keys(o).forEach(function(k) { rKeys[String(k).toLowerCase()] = true; });
        });
        Object.keys(rKeys).forEach(function(k) {
          var sTs = Number(srvG.ratingUpdatedAtByPlayer && srvG.ratingUpdatedAtByPlayer[k]) || 0;
          var iTs = Number(incG.ratingUpdatedAtByPlayer && incG.ratingUpdatedAtByPlayer[k]) || 0;
          var sV = Number(srvG.ratingsByPlayer && srvG.ratingsByPlayer[k]) || 0;
          var iV = Number(incG.ratingsByPlayer && incG.ratingsByPlayer[k]) || 0;
          var wV = 0, wTs = 0;
          if (iTs > sTs) { wV = iV; wTs = iTs; }
          else if (sTs > iTs) { wV = sV; wTs = sTs; }
          else { wV = iV || sV; }
          if (wV > 0) mRat[k] = wV;
          if (wTs > 0) mRatTs[k] = wTs;
        });

        var mFav = {}, mFavTs = {};
        var fKeys = {};
        [srvG.favoritesByPlayer, incG.favoritesByPlayer, srvG.favoriteUpdatedAtByPlayer, incG.favoriteUpdatedAtByPlayer].forEach(function(o) {
          if (o && typeof o === "object") Object.keys(o).forEach(function(k) { fKeys[String(k).toLowerCase()] = true; });
        });
        Object.keys(fKeys).forEach(function(k) {
          var sTs = Number(srvG.favoriteUpdatedAtByPlayer && srvG.favoriteUpdatedAtByPlayer[k]) || 0;
          var iTs = Number(incG.favoriteUpdatedAtByPlayer && incG.favoriteUpdatedAtByPlayer[k]) || 0;
          var sF = Boolean(srvG.favoritesByPlayer && srvG.favoritesByPlayer[k]);
          var iF = Boolean(incG.favoritesByPlayer && incG.favoritesByPlayer[k]);
          var wF = false, wTs = 0;
          if (iTs > sTs) { wF = iF; wTs = iTs; }
          else if (sTs > iTs) { wF = sF; wTs = sTs; }
          else { wF = iF || sF; }
          if (wF) mFav[k] = true;
          if (wTs > 0) mFavTs[k] = wTs;
        });

        out.ratingsByPlayer = mRat;
        out.ratingUpdatedAtByPlayer = mRatTs;
        out.favoritesByPlayer = mFav;
        out.favoriteUpdatedAtByPlayer = mFavTs;
        if (mRat.sebas > 0) out.rating = mRat.sebas; else delete out.rating;
        out.favorite = Boolean(mFav.sebas);
        return out;
      };

      const deletedList = Array.isArray(cat.deletedGameIds) ? cat.deletedGameIds.map(String) : [];
      const deletedMap = {};
      deletedList.forEach(function(id) { deletedMap[id] = true; });

      const mergedGames = [];
      const seenIds = {};
      (Array.isArray(cat.games) ? cat.games : []).forEach(function(ig) {
        if (!ig || !ig.id || deletedMap[ig.id]) return;
        seenIds[ig.id] = true;
        mergedGames.push(mergePerProfile(existingById[ig.id], ig));
      });
      (existing.games || []).forEach(function(eg) {
        if (eg && eg.id && !seenIds[eg.id] && !deletedMap[eg.id]) {
          mergedGames.push(eg);
        }
      });

      if (gamesSh.getLastRow() > 1) {
        gamesSh.getRange(2, 1, gamesSh.getLastRow() - 1, GAME_HEADERS.length).clearContent();
      }
      if (mergedGames.length > 0) {
        const gRows = mergedGames.map(function(g) {
          return [
            g.id || "", g.name || "", g.color || "", g.color2 || "", g.icon || "dice",
            g.scoringType || "points", g.minPlayers || 1, g.maxPlayers || 6, g.defaultDuration || 30,
            g.favorite ? "Sí" : "", g.rating || "", g.tagline || "", g.rulesNotes || "",
            JSON.stringify(g)
          ];
        });
        gamesSh.getRange(2, 1, gRows.length, GAME_HEADERS.length).setValues(gRows);
      }

      const mergedProfiles = {};
      var srvP = existing.playerProfiles || {};
      var incP = cat.playerProfiles || {};
      Object.keys(srvP).forEach(function(k) { mergedProfiles[k.toLowerCase()] = srvP[k]; });
      Object.keys(incP).forEach(function(k) {
        var lk = k.toLowerCase();
        var prev = mergedProfiles[lk];
        var next = incP[k];
        if (!prev || (Number(next && next.updatedAtMs) || 0) >= (Number(prev && prev.updatedAtMs) || 0)) {
          mergedProfiles[lk] = next;
        }
      });

      if (playersSh.getLastRow() > 1) {
        playersSh.getRange(2, 1, playersSh.getLastRow() - 1, PLAYER_HEADERS.length).clearContent();
      }
      const pRows = Object.keys(mergedProfiles).map(function(k) {
        var p = mergedProfiles[k] || {};
        return [k, p.name || k, p.color || "#227554", p.initials || ""];
      });
      if (pRows.length > 0) {
        playersSh.getRange(2, 1, pRows.length, PLAYER_HEADERS.length).setValues(pRows);
      }

      const props = PropertiesService.getScriptProperties();
      const ts = Math.max(Number(existing.updatedAtMs) || 0, Number(cat.updatedAtMs) || 0, Date.now());
      props.setProperty("LUDOTECA_DELETED_GAMES", JSON.stringify(deletedList));
      props.setProperty("LUDOTECA_CATALOG_UPDATED_MS", String(ts));

      return jsonOut({
        ok: true,
        version: 2.2,
        catalogSaved: true,
        updatedAtMs: ts,
        catalog: { games: mergedGames, deletedGameIds: deletedList, playerProfiles: mergedProfiles, updatedAtMs: ts }
      });
    }

    const sh = ensureSheet(ss, SHEET_MATCHES, MATCH_HEADERS);

    const deleteMatchRowsByIds = function(idSet) {
      if (!idSet || Object.keys(idSet).length === 0 || sh.getLastRow() <= 1) return;
      const ids = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
      for (var i = ids.length - 1; i >= 0; i--) {
        if (idSet[String(ids[i][0]).trim()]) sh.deleteRow(i + 2);
      }
    };

    const buildRowsForMatch = function(m) {
      var partidaId = String((m && m.id) || ("lud_" + Date.now()));
      var players = Array.isArray(m && m.players) ? m.players : [];
      var metaStr = JSON.stringify((m && m.meta) || {});
      var rows = players.map(function(p, idx) {
        return [
          partidaId, (m && m.date) || "", Number(m && m.createdAtMs) || Date.now(), (m && m.gameId) || "custom",
          (m && m.gameName) || "Juego", (m && m.scoringType) || "points", Number(m && m.duration) || 0,
          (m && m.extraLabel) || "", (m && m.winnerLabel) || "", m && m.topScore !== null && m.topScore !== undefined ? m.topScore : "",
          Number(p.rank) || (idx + 1), p.name || "Jugador", p.score !== null && p.score !== undefined ? p.score : "",
          p.tag || "", (m && m.notes) || "", metaStr
        ];
      });
      return { partidaId: partidaId, rows: rows };
    };

    if (action === "delete") {
      const targetId = String(body.partidaId || "").trim();
      if (targetId) {
        var delMap = {};
        delMap[targetId] = true;
        deleteMatchRowsByIds(delMap);
        rebuildStatsSheet(ss, sh);
      }
      return jsonOut({ ok: true, version: 2.2, deletedId: targetId });
    }

    if (action === "batchUpdateMatches") {
      const items = Array.isArray(body.items) ? body.items : [];
      const delMap = {};
      const allNewRows = [];
      const idMap = {};
      items.forEach(function(it) {
        if (!it || !it.match) return;
        var built = buildRowsForMatch(it.match);
        var repId = String(it.replaceId || built.partidaId || "").trim();
        if (repId) delMap[repId] = true;
        if (built.partidaId) delMap[built.partidaId] = true;
        idMap[String(it.match.id || built.partidaId)] = built.partidaId;
        built.rows.forEach(function(r) { allNewRows.push(r); });
      });
      deleteMatchRowsByIds(delMap);
      if (allNewRows.length > 0) {
        const startRow = sh.getLastRow() + 1;
        sh.getRange(startRow, 2, allNewRows.length, 1).setNumberFormat("@");
        sh.getRange(startRow, 1, allNewRows.length, MATCH_HEADERS.length).setValues(allNewRows);
      }
      rebuildStatsSheet(ss, sh);
      return jsonOut({ ok: true, version: 2.2, batchSaved: true, count: items.length, idMap: idMap });
    }

    // action === "upsert" o "save" (si trae replaceId, reemplaza atómicamente en 1 petición)
    const m = body.match || {};
    const built = buildRowsForMatch(m);
    const replaceId = String(body.replaceId || (action === "upsert" ? built.partidaId : "")).trim();
    if (replaceId) {
      var upDel = {};
      upDel[replaceId] = true;
      upDel[built.partidaId] = true;
      deleteMatchRowsByIds(upDel);
    }
    if (built.rows.length > 0) {
      const startRow = sh.getLastRow() + 1;
      sh.getRange(startRow, 2, built.rows.length, 1).setNumberFormat("@");
      sh.getRange(startRow, 1, built.rows.length, MATCH_HEADERS.length).setValues(built.rows);
      rebuildStatsSheet(ss, sh);
    }
    return jsonOut({ ok: true, version: 2.2, partidaId: built.partidaId });
  } catch (err) {
    return jsonOut({ ok: false, error: "Error guardando en Sheets: " + (err && err.message ? err.message : String(err)) });
  } finally {
    lock.releaseLock();
  }
}

function rebuildStatsSheet(ss, matchSh) {
  const statsHeaders = ["Juego", "Partidas", "% Partidas", "Horas Jugadas", "Puntuación Récord", "Última Partida"];
  const stSh = ensureSheet(ss, SHEET_STATS, statsHeaders);
  if (stSh.getLastRow() > 1) stSh.getRange(2, 1, stSh.getLastRow() - 1, statsHeaders.length).clearContent();
  if (matchSh.getLastRow() <= 1) return;

  const colCount = Math.max(1, Math.min(matchSh.getLastColumn() || MATCH_HEADERS.length, MATCH_HEADERS.length));
  const vals = matchSh.getRange(2, 1, matchSh.getLastRow() - 1, colCount).getValues();
  const dateTexts = matchSh.getRange(2, 2, matchSh.getLastRow() - 1, 1).getDisplayValues();
  const seenMatches = {};
  const byGame = {};
  vals.forEach(function(r, rowIdx) {
    var mid = String(r[0]);
    if (!mid || seenMatches[mid]) return;
    seenMatches[mid] = true;
    var gName = String(r[4] || "Juego");
    var dur = Number(r[6]) || 0;
    var top = r[9] !== "" && r[9] !== null && r[9] !== undefined ? Number(r[9]) : null;
    var dt = normalizeDisplayDate(dateTexts[rowIdx][0]);
    if (!byGame[gName]) byGame[gName] = { plays: 0, mins: 0, best: null, last: "" };
    byGame[gName].plays++;
    byGame[gName].mins += dur;
    if (top !== null && !isNaN(top) && (byGame[gName].best === null || top > byGame[gName].best)) byGame[gName].best = top;
    if (dt > byGame[gName].last) byGame[gName].last = dt;
  });

  const totalMatches = Object.keys(seenMatches).length || 1;
  const rows = Object.keys(byGame).sort().map(function(name) {
    var d = byGame[name];
    return [
      name, d.plays, ((d.plays / totalMatches) * 100).toFixed(1) + "%",
      Number((d.mins / 60).toFixed(1)), d.best !== null ? d.best : "-", d.last
    ];
  });
  if (rows.length > 0) {
    stSh.getRange(2, 6, rows.length, 1).setNumberFormat("@");
    stSh.getRange(2, 1, rows.length, statsHeaders.length).setValues(rows);
  }
}
`;
}

function getServiceWorkerSource() {
  return `// Ludoteca — Service Worker Offline v2.12
const CACHE_NAME = 'ludoteca-static-v2-12';
const PRECACHE_URLS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './js/core.js',
  './js/sync.js',
  './js/rating.js',
  './js/views-log.js',
  './js/views-history.js',
  './js/views-shelf.js',
  './js/views-main.js',
  './js/views-stats.js',
  './js/table-tools.js',
  './js/scorers.js',
  './js/share.js',
  './js/rules.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600;700&family=Manrope:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.allSettled(
      PRECACHE_URLS.map((url) =>
        fetch(url, { mode: url.startsWith('http') ? 'no-cors' : 'same-origin', cache: 'no-cache' })
          .then((res) => cache.put(url, res))
          .catch(() => {})
      )
    );
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Nunca cachear las llamadas en vivo a Google Apps Script
  if (url.hostname.includes('script.google.com') || url.hostname.includes('script.googleusercontent.com')) {
    return;
  }

  const isSameOrigin = url.origin === self.location.origin;
  const isAppShellFile = isSameOrigin && (
    req.mode === 'navigate'
    || url.pathname.endsWith('/')
    || url.pathname.endsWith('.html')
    || url.pathname.endsWith('.js')
    || url.pathname.endsWith('.css')
    || url.pathname.endsWith('manifest.json')
  );

  // Archivos de la app (HTML, JS, CSS): Network-First para recibir cambios de GitHub al instante con respaldo offline
  if (isAppShellFile) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const fresh = await fetch(req, { cache: 'no-cache' });
        if (fresh && fresh.status === 200) {
          cache.put(req, fresh.clone());
        }
        return fresh;
      } catch (err) {
        const cached = await cache.match(req)
          || (req.mode === 'navigate' ? (await cache.match('./index.html') || await cache.match('./')) : null);
        return cached || new Response('Sin conexión y sin caché local todavía.', { status: 503 });
      }
    })());
    return;
  }

  // Librerías CDN, fuentes e iconos: Cache-First + actualización en segundo plano
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(req, { ignoreSearch: false });
    const fetchPromise = fetch(req).then((res) => {
      if (res && (res.status === 200 || res.type === 'opaque')) {
        cache.put(req, res.clone());
      }
      return res;
    }).catch(() => null);

    return cached || (await fetchPromise) || new Response('', { status: 504 });
  })());
});
`;
}

function showUpdateAvailableBanner() {
  syncState.updateAvailable = true;
  if (swUpdateBannerDismissed) return;
  if (document.getElementById('pwa-update-banner')) return;

  const banner = document.createElement('div');
  banner.id = 'pwa-update-banner';
  banner.className = 'fixed top-20 left-1/2 -translate-x-1/2 z-[60] w-full max-w-md px-3 anim-in';
  banner.innerHTML = `
    <div class="p-3 rounded-2xl toast-milestone flex items-center justify-between gap-2.5 shadow-elevated">
      <div class="flex items-center gap-2 min-w-0">
        <span class="w-2 h-2 rounded-full bg-amber-300 animate-pulse shrink-0"></span>
        <div class="min-w-0">
          <div class="text-xs font-extrabold text-white leading-tight">Nueva versión disponible</div>
          <div class="text-[10.5px] text-amber-100 truncate">Actualiza para aplicar los últimos cambios</div>
        </div>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <button type="button" id="btn-apply-pwa-update"
          class="btn-tap px-3 py-1.5 rounded-xl bg-amber-400 text-[#142620] text-xs font-extrabold shadow-xs">
          Actualizar
        </button>
        <button type="button" id="btn-dismiss-pwa-update"
          class="btn-tap w-7 h-7 rounded-xl bg-white/15 text-white text-xs font-bold flex items-center justify-center" aria-label="Cerrar aviso">
          ✕
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(banner);

  document.getElementById('btn-apply-pwa-update')?.addEventListener('click', () => {
    if (swRegistrationRef && swRegistrationRef.waiting) {
      swRegistrationRef.waiting.postMessage({ type: 'SKIP_WAITING' });
    }
    window.location.reload();
  });
  document.getElementById('btn-dismiss-pwa-update')?.addEventListener('click', () => {
    swUpdateBannerDismissed = true;
    banner.remove();
  });
}

function checkSwUpdateThrottled(force = false) {
  if (!swRegistrationRef || typeof swRegistrationRef.update !== 'function') return Promise.resolve(false);
  if (navigator.onLine === false) return Promise.resolve(false);
  const now = Date.now();
  if (!force && now - (syncState.lastSwCheckAt || 0) < 60000) return Promise.resolve(false);
  syncState.lastSwCheckAt = now;
  return swRegistrationRef.update()
    .then(() => {
      if (swRegistrationRef.waiting) {
        swUpdateBannerDismissed = false;
        showUpdateAvailableBanner();
        return true;
      }
      return Boolean(syncState.updateAvailable);
    })
    .catch(() => false);
}

function registerOfflineServiceWorker() {
  if (!('serviceWorker' in navigator)) {
    syncState.swStatus = 'unsupported';
    return;
  }
  if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
    syncState.swStatus = 'local_file';
    return;
  }

  const hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController) {
      swUpdateBannerDismissed = false;
      showUpdateAvailableBanner();
    }
  });

  navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' })
    .then((reg) => {
      swRegistrationRef = reg;
      syncState.swStatus = 'active';
      syncState.lastSwCheckAt = Date.now();

      if (reg.waiting && hadController) {
        showUpdateAvailableBanner();
      }
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            swUpdateBannerDismissed = false;
            showUpdateAvailableBanner();
          }
        });
      });

      if (reg.update) {
        try { reg.update(); } catch (e) {}
      }
    })
    .catch(() => {
      syncState.swStatus = 'error';
    });
}

function openAppsScriptV2Modal() {
  const code = getAppsScriptV2Template();
  const bodyHtml = `
    <div class="space-y-3">
      <div class="p-3 rounded-2xl bg-emeraldBrand/10 border border-emeraldBrand/25 text-xs text-ink dark:text-white/85 leading-relaxed">
        Pega este código en tu proyecto de <strong>Google Apps Script</strong> (reemplazando el anterior) y pulsa <strong>Implementar → Gestionar implementaciones → Editar (lápiz) → Nueva versión</strong>. Mantiene tu misma URL <code class="font-mono">/exec</code> y añade las pestañas <code class="font-mono">Ludoteca_Juegos</code> y <code class="font-mono">Ludoteca_Perfiles</code>.
      </div>
      <textarea id="as-v2-textarea" readonly rows="12"
        class="w-full bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/15 rounded-2xl p-3 text-[11px] font-mono text-ink dark:text-emerald-200 outline-none">${esc(code)}</textarea>
    </div>
  `;
  openModal({
    title: 'Google Apps Script v2.2',
    subtitle: 'Sincroniza partidas, catálogo de juegos, reglas y perfiles',
    bodyHtml,
    actions: [
      { label: 'Cerrar' },
      {
        label: 'Copiar código',
        className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
        keepOpen: true,
        onClick: async () => {
          try {
            await navigator.clipboard.writeText(code);
            showToast('Apps Script v2 copiado al portapapeles', 'success');
          } catch (e) {
            const ta = document.getElementById('as-v2-textarea');
            if (ta) { ta.select(); document.execCommand('copy'); }
            showToast('Código copiado', 'success');
          }
        },
      },
    ],
  });
}

async function syncFromSheets({ silent = false } = {}) {
  if (syncState.isLoading || (silent && syncState.isSaving)) return false;
  const url = syncState.apiUrl || getSavedSheetsUrl();
  const pin = syncState.pin || getSavedPin();
  if (!url) {
    activateLocalMode('Pega la URL /exec de tu Google Apps Script para sincronizar.');
    return false;
  }

  syncState.apiUrl = url;
  syncState.pin = pin;
  syncState.isLoading = true;
  if (!syncState.connected) {
    syncState.mode = 'connecting';
    renderSyncBadge();
  }
  const isTypingInHistory = uiState.activeTab === 'history' && ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName);
  if (uiState.activeTab === 'history' && !silent && !isTypingInHistory) renderHistoryTab();

  const computeStateFingerprint = () => {
    try {
      const mSig = matchHistory.map((m) => `${m.id}|${m.date}|${m.createdAtMs || 0}|${m.duration}|${m.topScore}|${m.winnerLabel}|${(m.players || []).length}|${m.pendingSync ? 1 : 0}`).join(';');
      const gSig = games.map((g) => `${g.id}|${g.name}|${g.external ? 1 : 0}|${g.ownerName || ''}|${JSON.stringify(g.ratingsByPlayer || {})}|${JSON.stringify(g.favoritesByPlayer || {})}|${g.rulesUpdatedAt || 0}|${g.metaUpdatedAt || 0}`).join(';');
      const pSig = JSON.stringify(playerProfiles || {});
      return `${mSig}##${gSig}##${pSig}`;
    } catch (e) {
      return String(Date.now());
    }
  };
  const beforeSyncFp = computeStateFingerprint();

  try {
    // Paso 1: Empuja primero la cola offline antes de descargar para no perder nunca cambios locales
    const flushStats = await flushOfflineQueue();

    // Paso 2: Descarga historial actualizado desde Sheets
    const sep = url.includes('?') ? '&' : '?';
    const pinParam = pin ? `&pin=${encodeURIComponent(pin)}` : '';
    const data = await fetchSheetsJson(`${url}${sep}t=${Date.now()}${pinParam}`);
    const rows = Array.isArray(data.rows) ? data.rows : (Array.isArray(data) ? data : []);

    if (data && data.version) {
      syncState.serverVersion = Number(data.version) || syncState.serverVersion;
    }

    if (data && data.catalog) {
      const remoteHadGames = Array.isArray(data.catalog.games) && data.catalog.games.length > 0;
      mergeRemoteCatalog(data.catalog);
      // Si es la primera vez con Apps Script v2 o el merge dejó cambios locales más recientes, sube ya fusionado
      if (!remoteHadGames || syncState.catalogDirty) {
        await pushCatalogToSheets({ silent: true, skipPreMerge: true });
      }
    } else if (data && !Array.isArray(data) && data.version === undefined) {
      syncState.catalogSupported = false;
    }

    const remoteMatches = groupSheetRows(rows).filter((rm) => !pendingDeletes.includes(rm.id));

    // Paso 3: Fusión segura (conserva cualquier partida aún pendiente en local sin duplicar)
    const remoteIds = new Set(remoteMatches.map((rm) => rm.id));
    const stillLocalPending = matchHistory.filter((lm) => lm.pendingSync && !remoteIds.has(lm.id));
    matchHistory = [...stillLocalPending, ...remoteMatches].sort((a, b) => matchChronoKey(b).localeCompare(matchChronoKey(a)));

    saveHistoryLocal();
    rebuildFrequentPlayersFromHistory();

    syncState.mode = 'sheets';
    syncState.connected = true;
    syncState.errorMessage = '';
    syncState.isLoading = false;
    syncState.lastSyncedAt = Date.now();

    renderSyncBadge();
    updateNavBadge();
    const afterSyncFp = computeStateFingerprint();
    const dataActuallyChanged = afterSyncFp !== beforeSyncFp;
    const isTypingNow = ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName);
    const modalOpenNow = !document.getElementById('modal-backdrop')?.classList.contains('hidden');
    if (dataActuallyChanged || !silent) {
      if (!(silent && (isTypingNow || modalOpenNow))) {
        renderActiveTab();
      }
    }

    if (flushStats.uploaded > 0 || flushStats.deleted > 0) {
      const parts = [];
      if (flushStats.uploaded > 0) parts.push(`${flushStats.uploaded} ${flushStats.uploaded === 1 ? 'subida' : 'subidas'}`);
      if (flushStats.deleted > 0) parts.push(`${flushStats.deleted} ${flushStats.deleted === 1 ? 'borrada' : 'borradas'}`);
      showToast(`Cola sincronizada (${parts.join(' · ')})`, 'success');
    } else if (!silent) {
      showToast('Sincronizado con Google Sheets', 'success');
    }
    return true;
  } catch (err) {
    console.warn('Error al sincronizar Sheets:', err);
    activateLocalMode(err.message || 'No se pudo conectar con Sheets.');
    if (!silent) showToast('Sin conexión · cambios protegidos en cola local', 'danger');
    return false;
  }
}


function triggerBackgroundSync(minIntervalMs = 20000) {
  if (!getSavedSheetsUrl()) return;
  if (navigator.onLine === false) return;
  if (syncState.isLoading || syncState.isSaving) return;
  const hasPending = getPendingSyncCount() > 0 || syncState.catalogDirty;
  const elapsed = Date.now() - (syncState.lastSyncedAt || 0);
  if (!hasPending && syncState.lastSyncedAt && elapsed < minIntervalMs) return;
  syncFromSheets({ silent: true });
}

const PATCH_NOTES_HISTORY = [
  {
    version: 'v2.12',
    date: 'Dic 2026',
    headline: 'Pulido editorial del desglose: alineación al píxel, simbología vectorial y PNG limpio',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Cero emojis de sistema en desglose y PNG', desc: 'Eliminado el rayo de la columna de rondas para mantener todos los LC alineados en vertical, retirado el borde interior de la celda morada de remontada, sustituida la leyenda por un punto morado plano y reemplazado el rayo de la portada por un icono vectorial monocromo.' },
    ],
  },
  {
    version: 'v2.11',
    date: 'Dic 2026',
    headline: 'Exportación PNG editorial del desglose completo, remontadas en violeta exclusivo y etiqueta LC',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Tarjeta PNG de Desglose Completo (1080px)', desc: 'Botón de descarga en todos los desgloses (rondas y categorías) con vista previa Claro/Oscuro y selector Ronda/Acum., generando una sola imagen íntegra con portada, curva de evolución y tabla completa sin cortes.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Remontada en violeta exclusivo y Sea Salt & Paper con LC', desc: 'La remontada épica ilumina únicamente la celda y ronda clave del protagonista en morado claro (sin solaparse con el líder en ámbar), la etiqueta de Sea Salt & Paper pasa a LC sin desbordes y la leyenda se adapta dinámicamente al modo Acumulado.' },
    ],
  },
  {
    version: 'v2.10',
    date: 'Dic 2026',
    headline: 'Desglose Editorial Tope de Gama: portada oscura, curva de evolución, remontadas épicas y tabla comparativa',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Portada oscura + curva SVG + detector de remontadas épicas', desc: 'Los desgloses de Sea Salt & Paper, Skull King, Flip 7, Odín y Sushi Go! estrenan portada oscura editorial con mini gráfica de evolución, sello automático de Remontada épica / En el último suspiro / De principio a fin y marca ⚡ en la ronda clave.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Sea Salt & Paper limpio (X), Skull King compacto y categorías comparativas', desc: 'En Sea Salt & Paper la mano base en Última Oportunidad aparece en paréntesis (10) con los números alineados al eje sin corrimientos; Skull King adopta densidad compacta limpia sin bloques pastel y los juegos de categorías (Harmonies, Wyrmspan, Marte…) estrenan tabla comparativa.' },
      { tag: 'Estabilidad', cls: 'is-fix', title: 'Conmutador Ronda | Acum. operativo al instante y desglose retroactivo', desc: 'Corregido el cambio a modo Acumulado sin depender del módulo de calculadoras y activado el desglose retroactivo para todas las partidas ya guardadas.' },
    ],
  },
  {
    version: 'v2.8',
    date: 'Dic 2026',
    headline: 'Guía editorial de Take Time (35 juegos), blindaje de sincronización y pulido integral',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Guía de mesa completa para Take Time', desc: 'Añadida ficha estructurada en Reglas con tabla de reparto, debate previo, condiciones de resolución horaria y dudas frecuentes.' },
      { tag: 'Estabilidad', cls: 'is-fix', title: 'Sincronización protegida y correcciones en todas las vistas', desc: 'Bloqueo contra subidas duplicadas en Sheets, sin robo de foco en Historial, migración automática al importar copias JSON, caché Elo y drag fluido en iOS, tarjeta 5.0 con color propio, Rango de Mesa coherente con juegos externos y cierre limpio de animaciones en Utilidades.' },
    ],
  },
  {
    version: 'v2.7',
    date: 'Dic 2026',
    headline: 'Emblemas vectoriales refinados para toda la colección (34 iconos únicos) y sub-opciones centradas',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: '23 iconos SVG rediseñados y 34 emblemas 100 % únicos', desc: 'Afinados en el mismo estilo duotono limpio: dragón heráldico en Wyrmspan, Marte con brote en Terraforming Mars, Guantelete del Infinito en Splendor Marvel, riesgo biológico en Pandemic, tambor de revólver en Last Bullet, horizonte de cabina en Sky Team, gato con mecha en Exploding Kittens, galeón pirata, casco vikingo, esposas, urna, atril de 5 fichas, portal, escudo partido y separación definitiva de Flip 7 y UNO Flip!.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Sub-opciones A/B/C/D centradas al píxel en Reglas', desc: 'Los recuadros de elecciones múltiples en Cómo se juega quedan centrados simétricamente (16 px a cada lado) manteniendo su jerarquía visual de subgrupo.' },
    ],
  },
  {
    version: 'v2.6',
    date: 'Dic 2026',
    headline: 'Hall of Fame 5.0 con brillo propio, Ludoteca sincronizada con tus perfiles y reglas A/B/C/D limpias',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Hall of Fame (5.0) con efecto foil por color y Podio simétrico', desc: 'Los juegos con 5.0 destacan en Hall of Fame y en la estantería con un resplandor suave y reflejo foil en el color de cada juego, sello Unánime y pastilla dorada; todas las notas del Podio lucen ahora cápsulas alineadas.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Ludoteca sincronizada con el grupo de perfiles de Sincronizar', desc: 'Al elegir un grupo o perfiles concretos en Sincronizar, Ludoteca y Recuento de Valoraciones muestran solo esos perfiles, sus medias, favoritos, partidas y récords, con la misma píldora en cabecera para volver a global en 1 toque.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Guías de mesa editoriales (sub-opciones A/B/C/D y saltos contextuales)', desc: 'Las elecciones múltiples en Cómo se juega ahora van separadas en sub-opciones A/B/C/D limpias en 17 juegos, sin emojis ni abreviaturas en las tarjetas rápidas y con saltos adaptados a cada juego.' },
    ],
  },
  {
    version: 'v2.5',
    date: 'Dic 2026',
    headline: 'Reglas verificadas contra manuales oficiales, tablas de reparto por jugadores y correcciones visuales',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Tablas de reparto por jugadores dentro de Setup', desc: '11 juegos escalables (Traidores a Bordo, Trío, Splendor Marvel, Sushi Go!, Pandemic, The Crew, Exploding Kittens, Propolis, Harmonies, Sleeping Queens, Sea Salt & Paper y The Mind) muestran ahora su tabla exacta por número de jugadores.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Reglas completas verificadas contra manuales oficiales', desc: 'Actualizados al detalle Traidores a Bordo (roles/planchas/cofre 3–8p y mano de 3), Got Five! (60 fichas 1–60 en 5 colores), Last Bullet (10 balas ocultas), Propolis (12 abejas y 10 estructuras), Azul Duel (4×4 + fábrica grande de 5), LOTR: Duel (3/2 monedas y unidades), LOTR: Battle (3 cartas y fila Mordor), Wyrmspan (6 monedas + 1 huevo) y Monopoly Cheaters ($1 500).' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Botón «+ Casa» visible y números limpios sin círculos accidentales', desc: 'Corregido el contraste del botón «+ Casa» en la portada de Reglas y eliminado el formateo erróneo que encerraba números antes de un paréntesis.' },
    ],
  },
  {
    version: 'v2.4',
    date: 'Dic 2026',
    headline: 'Guía de Mesa Flagship (Reglas | Ficha) con tablas, dudas frecuentes y los 34 juegos completos',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Modal separado en Reglas y Ficha para consultar sin ruido', desc: 'Al abrir Reglas ves directamente la guía limpia de mesa (tira de datos rápidos, saltos de sección, pasos numerados, tablas de puntuación/jerarquía y Dudas frecuentes) sin estrellas ni botón de Guardar estorbando.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Los 34 juegos completos en un módulo propio (js/rules.js)', desc: 'Incluye edición clásica de Skull King (mazo 1–13 de 66 cartas con reglas de Tigresa, empates en baza y triángulo completo), además de The Crew, Traitors on Board, juegos de amigos y notas de casa editables aparte.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Caché offline actualizada y carga instantánea bajo demanda', desc: 'Las guías detalladas viven en js/rules.js (carga diferida con respaldo offline en Service Worker) para no engordar el arranque de la app.' },
    ],
  },
  {
    version: 'v2.3',
    date: 'Dic 2026',
    headline: 'Reordenar partidas dentro de un mismo día, anillo por Tipo operativo y logo PNG perfeccionado',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Reordenar partidas de un día o velada (arrastre + ↑/↓)', desc: 'Desde Resumen del Día / Velada → ↕ Ordenar puedes reorganizar el orden real en que se jugaron las partidas (por arrastre táctil o flechas rápidas), actualizando Historial, Elo, rachas, PNG y Google Sheets en un solo paso.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Anillo de distribución por Tipo (mecánicas) y centro sin cortes', desc: 'Corregido el selector Tipo en Stats para explorar la distribución por mecánicas y ampliado el centro del dial para que ningún texto se recorte.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Emblema centrado exacto en todos los PNG', desc: 'El logo de Ludoteca queda matemáticamente centrado dentro del marco inferior en todas las tarjetas PNG (claro y oscuro) con líneas editoriales finas a ambos lados.' },
    ],
  },
  {
    version: 'v2.2',
    date: 'Dic 2026',
    headline: 'Cabecera de Veladas en 2 filas, Recuento PNG adaptativo en 2 columnas y pie minimalista con logo centrado',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Cabecera de Veladas limpia sin nombres cortados', desc: 'Reorganizada en 2 filas completas (título con editar/plegar arriba, fecha con MVP, Resumen y compartir abajo) y vista plegada de juegos a ancho completo.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Recuento del Día PNG adaptativo (1 o 2 columnas)', desc: 'De 1 a 4 partidas mantiene el formato detallado en 1 columna; a partir de 5 partidas pasa automáticamente a cuadrícula compacta de 2 columnas para que los días largos no se alarguen.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Pie minimalista en todos los PNG y nombres de archivo limpios', desc: 'Solo el emblema de Ludoteca centrado abajo sin texto lateral ni versión a la derecha, y tildes normalizadas al descargar la imagen.' },
    ],
  },
  {
    version: 'v2.1',
    date: 'Dic 2026',
    headline: 'Tarjetas PNG tope de gama (Claro/Oscuro), Notas de Partida S+–F y Recuento del Día en 1 toque',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Notas de Partida (S+ · S · A · B · C · D · F) y rediseño PNG', desc: 'Las tarjetas de partida ahora muestran tu rendimiento real en esa mesa (nota S+–F, barra proporcional, margen real en puntos, sello de veredicto y corona simétrica a la derecha del nombre), sin mezclar Elo ni Maestría global.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Recuento del Día / Velada en 1 toque desde Historial', desc: 'Nuevo mini-botón junto a Resumen en la cabecera de cada día y velada para generar un póster PNG con todas las partidas jugadas ese día, sus marcadores reales y el balance de victorias de la jornada.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Selector Claro / Oscuro en todos los PNG y CSS optimizado', desc: 'Cambia entre estilo claro editorial y oscuro obsidiana antes de descargar o compartir cualquier tarjeta PNG (Partida, Recuento del Día, Resumen de Sesión y Stats), junto con el styles.css purgado (-32%) y transiciones de modales más nítidas.' },
    ],
  },
  {
    version: 'v2.0',
    date: 'Dic 2026',
    headline: 'Fondo editorial con iconos de tu Ludoteca, barra inferior limpia, transiciones nativas entre modales y pulido técnico',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Fondo sutil estilo doodle con tus propios juegos', desc: 'Mosaico vectorial SVG de 320px hecho a medida con 12 símbolos de tu colección (meeple, dado, dragón, Skull King, hexágono, gema, avión, cohete, barco, cartas, corona y tren) en modo claro y oscuro, siempre fuera de las tarjetas y a 60/120 fps.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Barra inferior limpia (sin el contador acumulado)', desc: 'Eliminado el globo numérico del icono de Historial para que los 4 accesos queden limpios y simétricos; ahora aparece un puntito ámbar discreto únicamente cuando hay partidas pendientes en cola offline.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Transiciones fluidas entre modales apilados y favoritos sin salto', desc: 'Al navegar entre modales (Resumen del Día → Partida → PNG y al volver con ←) el contenido desliza suavemente, y marcar favoritos en Ludoteca actualiza la tarjeta al instante sin reconstruir la estantería.' },
    ],
  },
  {
    version: 'v1.9',
    date: 'Dic 2026',
    headline: 'Calculadora Skull King a prueba de despistes, cabecera compacta en Stats y pulido general',
    items: [
      { tag: 'Mejora', cls: 'is-fix', title: 'Skull King: fases diferenciadas, botón ← Bazas y flechas inteligentes', desc: 'Identidad propia por fase (Apuestas en índigo, Bazas en esmeralda y Tabla en ámbar) con micro-etiqueta sobre el stepper, sin falso verde antes de repartir bazas, botón ← Bazas en todas las rondas y flecha < inteligente.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Cabecera de Stats más compacta y sin cortar nombres', desc: 'Espaciado ajustado entre las sub-pestañas, los jugadores y las temporadas; el difuminado lateral ahora solo aparece cuando realmente hay scroll horizontal.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Contador de Ludoteca alineado (31), margen inferior en Registrar y apertura limpia', desc: 'La tarjeta Tu Ludoteca cuenta solo tus juegos propios, los formularios largos (como Terraforming Mars) tienen respiro extra sobre la barra inferior y el aviso Cargando marcador solo aparece si tarda en red.' },
    ],
  },
  {
    version: 'v1.8.1',
    date: 'Dic 2026',
    headline: 'Victorias por bandos en Traitors on Board, altura uniforme en el Top y ajuste justo de puntos en juegos sin marcador',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Selección múltiple de ganadores por bandos en Traitors on Board', desc: 'Marca varias coronas a la vez para el bando ganador (Piratas o Amotinados): etiqueta automáticamente cada bando, guarda todos los ganadores y evita que compañeros se quiten Elo o Maestría entre sí.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Puntuación justa en juegos sin marcador dentro de la Copa de la Noche', desc: 'Los jugadores no ganadores en juegos tipo Last Bullet o Virus! ya no reciben puntos de «2.º puesto» artificial; ganar una partida siempre pesa claramente por encima de acumular derrotas.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Tarjetas del Top de la sesión con altura uniforme', desc: 'Nombre fijo en la primera línea y resumen (victorias · porcentaje · margen) en la segunda para que todas las posiciones mantengan la misma altura y alineación.' },
    ],
  },
  {
    version: 'v1.8',
    date: 'Dic 2026',
    headline: 'Mesas separadas en el Resumen del Día, desglose táctil de Copa de la Noche y 5 juegos nuevos (propios + amigos)',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Separación automática de mesas dentro de un mismo día', desc: 'Si un mismo día juegas con tu pareja y luego con amigos, el Resumen del Día detecta cada mesa por separado (Todo el día | Sebas · Tommy | Raquel · Sebas) y recalcula MVP, Top y PNG para la mesa elegida.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Desglose táctil de los puntos Copa y razón de desempate', desc: 'Toca cualquier jugador en el Top de la sesión para ver exactamente cuánto sumó en cada partida (puesto + rendimiento en marcador × peso), con motivo visible en el MVP cuando empatan a victorias y botón de fórmula (?).' },
      { tag: 'Nuevo', cls: 'is-new', title: '5 nuevos juegos añadidos al catálogo', desc: 'Añadidos The Crew y Traitors on Board a tu ludoteca propia (31 juegos), y UNO Flip!, Demo Crazy y Monopoly Cheaters en Juegos de Amigos (Virus! se mantiene unificado en tu colección).' },
    ],
  },
  {
    version: 'v1.7.1',
    date: 'Dic 2026',
    headline: 'Copa de la Noche adimensional en Resumen de Sesión, arreglo de Registrar, Historial 60fps y Juegos de Amigos',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'MVP y Top de Sesión por «Copa de la Noche» (sin sesgo de Elo)', desc: 'Cada partida reparte puntos adimensionales según puesto en mesa, peso del juego (Ligero ×0.75 · Medio ×1.0 · Estrategia ×1.35) y rendimiento relativo en el marcador, con portada compacta y póster PNG actualizado.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Corrección de carga en Registrar y peso exacto en Juegos de Amigos', desc: 'Restauradas las utilidades de extras/última mesa en Registrar y alineado el campo de peso de los juegos externos con el motor de Elo y Maestría.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Historial fluido a 60 fps sin pantallazos + Juegos de Amigos', desc: 'Acordeones CSS directos en el DOM al abrir partidas/sesiones, botón Resumen en cada partida y juegos de amigos accesibles desde Todos ▾ o al iniciar una Velada.' },
    ],
  },
  {
    version: 'v1.6.1',
    date: 'Dic 2026',
    headline: 'Cierre Post-Partida Técnico Suizo (Elo + Maestría sincronizados con tu grupo), Resumen reabrible y Tarjetas PNG 1.6',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Cierre tras guardar partida alineado con tu filtro de Sincronizar', desc: 'Calcula Elo, puestos y Maestría (C–SS) respetando automáticamente tu grupo activo (ej. R+S), con selector rápido para alternar entre Grupo y Global dentro del propio resumen.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Maestría siempre visible, ascensos de sello por juego y descensos claros', desc: 'Cada jugador muestra su nota Elo animada, su rango de Maestría (letra + índice /100 + barra de progreso animada), placa cinematográfica de ascenso global (A → A+), subidas de sello en el juego y avisos claros de descenso.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Rediseño Técnico Suizo de Partida Registrada y Tarjetas PNG', desc: 'Portada oscura editorial hermana del Salón de Marcas, filas limpias con riel de color, hitos sobrios sin cajas pastel y renovación completa de Compartir PNG (partida y resumen con rangos C–SS).' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Resumen de partida reabrible desde el Salón de Marcas', desc: 'Toca cualquier marca en el Salón de Marcas para volver a ver el impacto exacto de Elo, Maestría e hitos que produjo esa partida.' },
    ],
  },
  {
    version: 'v1.5',
    date: 'Dic 2026',
    headline: 'Dial Cronómetro Suizo, Ruleta Editorial con Morphing Pulido y cierre de Utilidades Flagship',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Dial Orbital rediseñado como Cronómetro Suizo', desc: 'Anillo hueco segmentado con escala exterior de 60 marcas, puntero dorado orbitando por el bisel sin tapar nombres y pantalla central limpia con el veredicto del ganador.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Ruleta y tarjeta ganadora de ¿A qué jugar? mucho más limpias', desc: 'Eliminado el doble borde al girar, visor central con punteros separados, marca de agua editorial y halo luminoso en el emblema ganador (incluso en juegos oscuros como Skull King) y jerarquía de botones depurada.' },
    ],
  },
  {
    version: 'v1.4.1',
    date: 'Dic 2026',
    headline: 'Utilidades de Mesa 3D & Multitouch (Morphing, Dial Orbital, Dedos en Mesa y Dados 3D) + Cierre de Partida animado',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Ruleta con morphing continuo en ¿A qué jugar?', desc: 'Las tarjetas cobran profundidad al pasar bajo el puntero con kick mecánico y, al frenar, el propio contenedor se transforma en la tarjeta del juego elegido sin cortes.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Dial Orbital SVG + Modo «Dedos en mesa» (multitouch real)', desc: 'Ruleta circular con sectores en el color de cada jugador y giro con física de frenada, más un lienzo multitouch para poner los dedos sobre la pantalla y sortear inicial, orden o 2 equipos.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Cubos 3D reales, Moneda metálica 3D y Poliédricos cinéticos', desc: 'Dados d6 y 2d6 construidos en 3D real (6 caras con sombra dinámica y botes), moneda dorada/plateada de doble cara y poliédricos d4–d100 con toque directo para relanzar.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Tarjeta de cierre tras guardar partida mejorada', desc: 'Contador fluido en el salto de nota Elo, entrada escalonada de hitos y revelación épica con brillo metálico y pulso dorado cuando alguien asciende de letra en Maestría (C–SS).' },
    ],
  },
  {
    version: 'v1.3',
    date: 'Dic 2026',
    headline: 'Utilidades cinéticas (ruleta, foco y dados animados), Ticket to Ride en 3 pestañas y unificación total',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Utilidades de Mesa con animaciones físicas', desc: 'Ruleta horizontal con desaceleración en ¿A qué jugar?, foco en salto por avatares en ¿Quién empieza?, dados SVG y moneda 3D animados en Dados y Moneda y destellos de puntuación en Marcador libre.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Ticket to Ride: Europa rediseñado en 3 pestañas + tope seguro en iOS', desc: 'Recorridos (cuadrícula 2×2 para 1–4 vagones y ancho completo para 6–8 manteniendo los trenes SVG), Extras y Final con barra segmentada, más límite de altura respetando la barra superior de iOS en todos los modales.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Las 9 calculadoras unificadas, Salón de Marcas sin cortes y limpieza técnica', desc: 'Harmonies, Flip 7, Sushi Go!, Faraway y Odín adoptan el botón de reinicio compacto arriba y estética limpia; eliminados bordes crema residuales, texto recortado en Salón de Marcas y actualizado el caché offline.' },
    ],
  },
  {
    version: 'v1.2',
    date: 'Dic 2026',
    headline: 'Salón de Marcas histórico por juego y nueva paleta de 12 colores diferenciados en mecánicas',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Salón de Marcas al tocar el icono de cada juego en Ludoteca', desc: 'Ranking histórico completo de puntuaciones (Todas las marcas y Mejor por jugador con barra proporcional al récord, desglose desplegable de calculadora y adaptación automática a juegos de solo ganador y cooperativos).' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Sincronizado con tu grupo activo de Sincronizar', desc: 'El Salón de Marcas filtra automáticamente según los perfiles o el grupo que tengas seleccionado en Sincronizar, con botón rápido para alternar entre Grupo activo y Todos.' },
      { tag: 'Visual', cls: 'is-visual', title: '12 colores bien diferenciados para los tipos de juego', desc: 'Reasignados los tonos por todo el espectro cromático (rojo, naranja, oro, madera, lima, esmeralda, cian, azul real, índigo, amatista, fucsia y grafito acero) e iconos sólidos en el selector Tipo ▾ para identificarlos al instante.' },
    ],
  },
  {
    version: 'v1.1',
    date: 'Dic 2026',
    headline: 'Etiquetas por mecánica, Propolis & Claim, Calculadoras Premium y Utilidades renovadas',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Clasificación por mecánicas (12 tipos con color propio)', desc: 'Cada juego luce sus etiquetas en tinte suave editorial (Motor, Bazas, Draft, Set Collection, Push your luck, Colocación…) tocables para filtrar al instante, junto al nuevo selector Tipo ▾ en Ludoteca y el filtro por mecánicas en ¿A qué jugar?.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Propolis y Claim añadidos a la ludoteca + lente Tipo en el Dial', desc: 'Incorporadas las fichas completas, iconos, colores únicos y reglas rápidas de Propolis (1–4p) y Claim (duelo a 2 en 2 fases), además de la nueva lente Tipo en el Dial giratorio de Stats.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Calculadoras Premium y rediseño de Skull King', desc: 'Solucionado el solapamiento en el dock superior de todas las calculadoras, cabecera con icono de cada juego, barras segmentadas por categoría en Final (Marte y Wyrmspan) y nuevo Skull King con cápsula de ronda, botón 0, botón ✓ de acierto e iconos SVG en Bonus.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Utilidades de Mesa en estética Técnico Suizo', desc: 'Rediseño limpio del Bento Grid, filtro por mecánicas en el Decisor al azar y mejoras visuales en sorteo de inicio, dados y marcador libre.' },
    ],
  },
  {
    version: 'v1.0',
    date: 'Dic 2026',
    headline: 'Ludoteca 1.0 · Edición Definitiva: Maestría C–SS, Estudio de Juegos y Pulido Integral',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Sistema de Maestría por Letras (C · B · B+ · A · A+ · S · SS)', desc: 'Emblemas esculpidos en 3 capas con rubí imperial SS, 4 pilares independientes (DOM, VER/EFI, SOL, MOM), títulos evolutivos dinámicos, candados de ascenso, curva histórica 0–100 con líneas de corte y alertas de ascenso al guardar.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Estudio de Juegos ampliado (48 colores · 77 iconos únicos)', desc: 'Vista previa fija en vivo con cambio entre Tarjeta Ludoteca y Píldora Registrar, paleta de 48 tonos, 77 iconos temáticos por categorías, bloqueo de colores/iconos ya ocupados y sugerencia aleatoria libre.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Gráfica Mariposa (Tug-of-War) en Pulso del Duelo y Valoraciones limpias', desc: 'Sustituye la onda decorativa por barras enfrentadas juego a juego desde un eje central, limpia el ruido cromático en Recuento de Valoraciones y refina las tarjetas de Maestría.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Gestión de perfiles y corona exclusiva', desc: 'Ocultar perfiles poco habituales en Registrar y Ludoteca, eliminar perfiles sin partidas y bloqueo de corona única en juegos de solo ganador.' },
    ],
  },
  {
    version: 'v10',
    date: 'Dic 2026',
    headline: 'Edición X definitiva: hoja de Registrar simétrica, Pandemic, Sky Team y grupos en Stats',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Hoja de Registrar rediseñada con simetría exacta', desc: 'Divisiones limpias de borde a borde sin cortes en la barra gris inferior y etiquetas de opciones sobre las pastillas para aprovechar el 100 % del ancho en todos los juegos sin saltos de línea ni parpadeos.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Pandemic (tapabocas), Sky Team y filtro por tipo en Historial', desc: 'Añadidos al catálogo base con iconos dedicados, reglas rápidas verificadas y selector de Puntos, Corona y Cooperativo en Historial → Juegos.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Perfiles y grupos rápidos en Stats + emblema X', desc: 'Activa o desactiva perfiles en Stats desde Sincronizar con 3 modos (Entre activos, Todos juntos, Mesas 3+), grupos guardables y distintivo minimalista X en el header.' },
    ],
  },
  {
    version: 'v9.9',
    date: 'Dic 2026',
    headline: 'Ranking VS 100 % de duelos directos, Radar comparativo (Slide 3) y barra limpia',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Diagrama Radar (Slide 3) en Stats → Cara a Cara', desc: 'Nuevo gráfico de telaraña en rombo con 4 ejes interactivos (Victoria, Estrategia/Puntuación, Momento y Versatilidad/Insignias) en los colores reales de cada jugador después de Marcador y Pulso.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Ranking VS 100 % aislado a enfrentamientos directos', desc: 'Todas las tarjetas, notas, brechas, ELO EN DUELOS y Cara a Cara por Nota se calculan estrictamente con duelos directos, y Pulso → Elo muestra el saldo neto vivo por juego sin duplicar títulos.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Pandemic, Sky Team y filtro por tipo en Historial', desc: 'Añadidos Pandemic (4/5/6 Epidemias) y Sky Team (Verde/Amarillo/Rojo/Negro) con iconos y reglas rápidas, línea de historial cooperativa más limpia sin repetir resultado y selector de Puntos, Corona y Cooperativo en Historial → Juegos.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Perfiles y grupos rápidos en Stats (desde Sincronizar)', desc: 'Activa o desactiva perfiles en Stats, guarda grupos rápidos (Casa, Amigos…) y elige entre 3 modos (Entre activos, Todos juntos o Mesas 3+) con indicador discreto en el subtítulo superior.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Barra de dominio sin línea blanca en la intersección', desc: 'Eliminada la línea blanca divisoria para dejar una barra continua y limpia con unión directa entre colores.' },
    ],
  },
  {
    version: 'v9.8',
    date: 'Dic 2026',
    headline: 'Elo en duelos 100 % entero por partida y cuadrando exacto entre Pulso y Ranking VS',
    items: [
      { tag: 'Mejora', cls: 'is-fix', title: 'Cero descuadres por decimales en Elo cara a cara', desc: 'Cada cruce redondea de forma simétrica el intercambio de Elo a número entero por partida, garantizando que la suma de Pulso del Duelo → Elo, la caja ELO EN DUELOS, el Intercambio por Juego y Rivales en Radiografía coincidan siempre al punto exacto.' },
    ],
  },
  {
    version: 'v9.7',
    date: 'Dic 2026',
    headline: 'Etiquetas de pulso con color semántico real + corrección de Temporada en Ranking VS',
    items: [
      { tag: 'Mejora', cls: 'is-fix', title: 'Selector de temporada (T4 2026) operativo en Ranking VS', desc: 'Corregida la llamada interna de filtro por trimestre en Duelo · Ranking para alternar entre Histórico y la temporada activa sin bloqueos.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Tarjetas de pulso con tinte sutil y color real en todas las cifras', desc: 'Las 3 cajas inferiores de Ranking, Duelo · Ranking, Duelo de Medallas y Radiografía ganan tinte de cristal sutil, punto luminoso y color semántico en todos los indicadores (eliminando los valores blancos planos en Ventaja #1 y En Alza).' },
    ],
  },
  {
    version: 'v9.6',
    date: 'Dic 2026',
    headline: 'Gráfica VS solo de duelos directos, Territorios en 2 columnas, Palmarés limpio y Soft Reset instantáneo',
    items: [
      { tag: 'Mejora', cls: 'is-fix', title: 'Evolución del Duelo exclusiva de enfrentamientos directos', desc: 'En Ranking VS la gráfica calcula únicamente las partidas donde coincidieron ambos jugadores (sin mezclar partidas jugadas contra terceros), funcionando incluso con 1 cruce.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Territorios del duelo en 2 columnas y Palmarés sin deformación', desc: 'Los juegos de Territorios del duelo pasan a cuadrícula compacta de 2 columnas dentro de la Radiografía, y el encabezado de Palmarés por juego separa la etiqueta del trimestre y el chip del juego sin partirse.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Acordeón instantáneo para Proyección de Soft Reset', desc: 'Desplegar la previsión del próximo trimestre alterna directamente en pantalla sin reconstruir la pestaña ni perder el scroll, disponible también en modo VS.' },
    ],
  },
  {
    version: 'v9.5',
    date: 'Dic 2026',
    headline: 'Pulido visual del Modo VS: métricas compactas, Reparto en 2 columnas y Pulso limpio',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Cajas de métricas compactas y sin desbordes', desc: 'Estilizado completo de las 3 cajas inferiores en Radiografía del Duelo, Duelo · Ranking y Duelo de Medallas (etiquetas de 8.5px en mayúsculas y valores de 11px en una sola línea sin cortes).' },
      { tag: 'Visual', cls: 'is-visual', title: 'Reparto por Juego en 2 columnas + contadores cuadrando al 100 %', desc: 'El Slide 1 de Insignias VS pasa a cuadrícula de 2 columnas mostrando hasta 10 juegos a la vez, y los filtros rápidos coinciden exactamente con el medallero individual y los oros únicos.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Limpieza en Pulso del Duelo y Duelo · Ranking', desc: 'Eliminada la línea horizontal central del gráfico de Pulso, quitada la duplicación de #1/#2 bajo el nombre en Duelo · Ranking y añadidos separadores hairline limpios en los desgloses.' },
    ],
  },
  {
    version: 'v9.4',
    date: 'Dic 2026',
    headline: 'Modo VS dedicado en Ranking, Insignias y Radiografía del Duelo + colores reales en el Pulso',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Ranking en Modo VS (Duelo de Rating)', desc: 'Sustituye el podio general por un cara a cara dedicado con brecha exacta, saldo Elo en duelos compartidos, último cruce, balance por juego y gráfica de evolución aislada a sus 2 curvas.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Insignias en Modo VS y por juego (sin repetir Stats)', desc: 'Elimina el Pulso duplicado, añade deck de 4 slides (Reparto por juego → Duelo de Medallas → Vitrinas), funciona también al filtrar 1 juego e incluye filtros rápidos (Todas · Jugador A · Jugador B · Solo Oro).' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Radiografía del Duelo al tocar el marcador central', desc: 'Tocar la placa de victorias/duelos en Stats VS abre la vista ampliada con racha cara a cara, últimos 5 cruces, territorios juego por juego y enfrentamientos recientes.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Colores reales en el Pulso del Duelo y estrella nítida en Radiografía', desc: 'Los perfiles neutros (como gris pizarra) y cromáticos conservan su color real en la onda sin virar a azul/rosa neón, y la estrella de Máx en Radiografía usa el glifo limpio.' },
    ],
  },
  {
    version: 'v9.3',
    date: 'Dic 2026',
    headline: 'Podio simétrico: variación centrada bajo la nota y broche de racha integrado en el borde',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Notas del Podio centradas con variación debajo', desc: 'La píldora de variación (+0.1, -0.2, =) pasa debajo de cada nota sobre el mismo eje vertical para que las notas del Podio queden perfectamente centradas sin desplazarse.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Broche de racha integrado en el borde inferior del Podio', desc: 'La racha en el Podio se separa del avatar y se integra como un sello oscuro cortando el borde inferior a juego con cada puesto (#1 dorado, #2 plata, #3 bronce), manteniendo la micro-burbuja naranja en Clasificación por Nota.' },
    ],
  },
  {
    version: 'v9.2',
    date: 'Dic 2026',
    headline: 'Podio con variación de nota (+0.1 / =), burbuja de racha en avatar y nueva llama',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Variación de nota en el Podio y "=" gris unificado', desc: 'El Podio muestra ahora la variación de nota (+0.1, -0.2, =) sin repetir los puntos de la lista inferior, unificando también el "=" neutro gris en la placa de perfil/VS cuando no cambia la décima.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Burbuja de racha anclada al avatar + nueva silueta de llama', desc: 'La racha pasa a una micro-burbuja en la esquina superior derecha del avatar tanto en el Podio (centrando de nuevo la corona #1) como en Clasificación por Nota (recuperando la etiqueta de rango junto al nombre), con un icono de llama sólido y limpio.' },
    ],
  },
  {
    version: 'v9.1',
    date: 'Dic 2026',
    headline: 'Calculadoras luminosas y aireadas: tono claro limpio y 1 categoría por pantalla',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Tono claro puro en las 9 calculadoras (adiós al bloque negro)', desc: 'Cabecera y dock en blanco limpio con riel superior de 3px en el color del juego, pestañas luminosas y tabla final editorial coherente con Historial (con modo oscuro automático).' },
      { tag: 'Visual', cls: 'is-visual', title: 'Una sola fila espaciosa por jugador en Wyrmspan y Marte', desc: 'Eliminadas las tarjetas con 3 apartados apilados: cada grupo tiene sub-pestañas a ancho completo (Gremio | Dragones | Fin, Huevos | Almac. | Solap., Vegetación | Ciudades | Cartas) para mostrar siempre 1 fila cómoda y aireada por jugador.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Flujo lineal inteligente con Siguiente y deslizamiento', desc: 'Al pulsar Siguiente o deslizar, avanzas categoría a categoría con total fluidez, manteniendo arriba las 5 pestañas fijas para saltar directo donde quieras.' },
    ],
  },
  {
    version: 'v9.0',
    date: 'Dic 2026',
    headline: 'Calculadoras «Instrumento de Mesa»: carcasa oscura unificada y rediseño total de Wyrmspan, Marte y Skull King',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Carcasa Oscura Unificada para las 9 calculadoras', desc: 'Cabecera grafito obsidiana con riel superior de color por juego (adiós definitivo al dock beige y a los títulos duplicados), tarjetas por jugador con acento lateral de 3.5px y steppers ergonómicos.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Wyrmspan y Terraforming Mars en 5 pestañas fijas sin cortes', desc: 'Marcador en vivo integrado en cabecera, líneas hairline a ancho completo (sin sub-cajas apretadas), selectores R1–R4 y Rec. 1–3 a ancho completo, puestos 1.º/2.º/3.º sin columna negra de "—" y podio final oscuro.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Skull King 9.0 con consola oscura y Tabla con flechas ▲/▼', desc: 'Cabecera oscura limpia sin avisos duplicados, indicador lateral de acierto/fallo, cajón de bonus 1–13 integrado y clasificación final de ronda en bloque oscuro con cambios de posición.' },
    ],
  },
  {
    version: 'v8.8',
    date: 'Dic 2026',
    headline: 'Scroll fluido en modales + Calculadoras multipaso para Wyrmspan, Terraforming Mars y Skull King',
    items: [
      { tag: 'Mejora', cls: 'is-fix', title: 'Fix definitivo del scroll en todos los modales', desc: 'El arrastre hacia abajo para cerrar queda restringido a la cabecera superior, eliminando cierres accidentales al desplazarte dentro de calculadoras, reglas, radiografía o veladas.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Skull King en 3 pasos (Apuestas · Bazas · Tabla) para mazo 1–13', desc: 'Filas compactas donde caben hasta 8 jugadores, cajón + Bonus con motivos reales (+30 SK captura Pirata, +50 Sirena captura SK, ±10 otro) y tabla clasificatoria tras cada ronda con variación verde/roja.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Asistente por pasos para Wyrmspan y Terraforming Mars', desc: 'Recuento simultáneo para toda la mesa deslizando entre categorías: Objetivos públicos R1–R4 con 1.º/2.º/3.º y empates automáticos en Wyrmspan, e Hitos/Recompensas compartidas (con regla de 2 jugadores) en Terraforming Mars.' },
    ],
  },
  {
    version: 'v8.7',
    date: 'Dic 2026',
    headline: 'Ludoteca compacta (Opción A), Calendario sutil, Dial en 2 columnas e Historial sin #2 falsos',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Ludoteca compactada en 2 filas + Podio unificado', desc: 'Buscador, selector Orden ▾ y botón + en una sola barra arriba, perfiles pegados debajo y tarjeta oscura unificada de Tu Ludoteca + Podio a ancho completo.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Leyenda del Dial en 2 columnas', desc: 'Los juegos bajo el anillo se organizan ahora en una cuadrícula de 2 columnas con barra y telemetría compacta, reduciendo casi a la mitad la altura de la tarjeta.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Selección discreta en el Calendario de Actividad', desc: 'Eliminado el doble marco grueso verde+dorado al seleccionar el día actual: ahora muestra un borde fino y limpio sin salto de escala.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Historial sin posiciones falsas en juegos sin puntos', desc: 'En partidas de solo ganador (Virus!, Trío, Last Bullet PvP…) los no ganadores muestran un guion discreto "—" en lugar de repetir #2.' },
    ],
  },
  {
    version: 'v8.6',
    date: 'Dic 2026',
    headline: 'Radiografía de precisión, pulso semántico interactivo y nueva jerarquía en Ludoteca',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Radiografía del jugador rediseñada', desc: 'Riel superior de 3px con el color del jugador, placa dorada para la nota y regla de precisión 0.0–10.0 con marcas de escala, punta iluminada y etiqueta de pico máximo.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Pulso de Ranking semántico, simétrico e interactivo', desc: 'Orden unificado Nombre + Dato (Sebas +15 y Sebas 5.6), colores solo en hitos críticos (naranja en duelos ajustados, esmeralda en subidas fuertes, dorado en récord) y salto directo a la Radiografía al tocar.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Placa de Nota más compacta y cabecera 1-línea en Registrar', desc: 'Proporción recortada en la placa de nota del perfil y etiqueta MARCADOR · 2P · 👑 en una sola línea sin saltos.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Ludoteca reordenada: filtros y buscador arriba', desc: 'Sube los filtros y el buscador a la parte superior dejando el resumen y el Podio debajo, ocultándose automáticamente mientras buscas.' },
    ],
  },
  {
    version: 'v8.5',
    date: 'Dic 2026',
    headline: 'Pulido final: Pulso del Duelo iluminado por fila, Ludoteca limpia y placa de Nota',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Pulso del Duelo con recuadros numéricos e iluminación por fila', desc: 'Cada cifra va dentro de un cuadrado redondeado técnico y en cada fila horizontal se ilumina en su color la columna que supera a la rival.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Variación en nota (1 decimal) en la ficha de Perfil', desc: 'La placa principal junto a la nota muestra el cambio directo en escala 0.0–10.0 (+0.2 / -0.1) y una píldora ámbar con "-" si no cambió, manteniendo el detalle exacto en puntos Elo en Ranking e Historial.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Ludoteca sin cortes, Evolución de puntos limpia y aire en Registrar', desc: 'Subtítulo a ancho completo con jugadores y duración anclados a la derecha, eliminada la mancha superior derecha en Evolución de puntos y borde blanco inferior limpio bajo Guardar partida.' },
    ],
  },
  {
    version: 'v8.4',
    date: 'Dic 2026',
    headline: 'Fase 4 · Unificación estructural de Ludoteca y Stats + pulido fino en Historial',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Ludoteca en formato Hoja Técnica unificada', desc: 'Cada juego adopta el mismo lenguaje de precisión que Registrar e Historial: riel superior de color, icono redondeado limpio, tira hairline de Última/Récord, estrella unificada y botones de acción directos.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Stats unificado y adiós definitivo a superficies crema', desc: 'Rango de Mesa estrena tira de telemetría hairline en 3 columnas, las placas de Insignias pasan a métricas IBM Plex Mono y Calendario, Ranking y Polvo adoptan gris frío técnico.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Historial pulido: icono redondeado, aire y victoria en negrita', desc: 'Corregido el icono cuadrado (ahora redondeado), añadido espaciado limpio entre duración/modo y jugadores cooperativos, y destacada en negrita la forma de victoria.' },
    ],
  },
  {
    version: 'v8.3',
    date: 'Dic 2026',
    headline: 'Fase 3 · Historial estilo acta deportiva y ajustes finos en Registrar',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Historial en formato acta deportiva limpia', desc: 'Sustituidas las pastillas amarillas y grises por filas hairline alineadas con posición, estrella limpia, puntuación tabular y delta Elo en columna.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Acciones plegables al toque (PNG · Editar · Repetir · Borrar)', desc: 'Cada partida mantiene oculta la barra de acciones hasta que la tocas, reduciendo el ruido visual a la mitad y eliminando el efecto caja-dentro-de-caja en sesiones del día.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Registrar sin textos cortados y barra de juegos estable', desc: 'La calculadora pasa a botón solo icono para liberar espacio al título del juego y la barra superior ya no rebota ni da vueltas al tocar cualquier píldora.' },
    ],
  },
  {
    version: 'v8.2',
    date: 'Dic 2026',
    headline: 'Fase 2 · Rediseño estructural de Registrar y ajuste de Ritmo mensual',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Tira compacta de juegos + selector Todos ▾', desc: 'Sustituye el bloque superior gigante por una tira rápida de píldoras de 36px con acceso directo a Recientes, Favoritos, Velada, Elegir y un modal buscador con toda la colección.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Hoja Marcador sin cajas anidadas', desc: 'Cabecera limpia con acento de color del juego, filas hairline de jugadores con corona y puntuación tabular en línea, y controles específicos integrados sin ruido visual.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Barra de telemetría en 1 fila (Fecha · Duración · Crono · Nota)', desc: 'Condensa los metadatos de la partida en una sola línea interactiva con cajones desplegables bajo demanda para guardar casi sin scroll.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Barras nítidas en Ritmo mensual', desc: 'Corregido el degradado faltante en modo claro que desvanecía la barra máxima y la barra seleccionada.' },
    ],
  },
  {
    version: 'v8.1',
    date: 'Dic 2026',
    headline: 'Fase 1 · Técnico Suizo (Space Grotesk + Manrope + IBM Plex Mono) y pulido de precisión',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Sistema tipográfico real en toda la app (adiós a Inter)', desc: 'Space Grotesk gobierna el 100 % de títulos y controles, Manrope sustituye a Inter en toda la interfaz y cifras grandes tabulares, e IBM Plex Mono queda reservado a micro-telemetría (deltas, crono y fechas).' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Evolución de Puntos simétrica y sin colisiones', desc: 'Eliminada la píldora central (+25 >) que rompía la simetría: ahora ambos marcadores abrazan un eje central limpio, el margen pasa a la cabecera y la etiqueta de Récord esquiva automáticamente los nodos.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Estrella unificada y limpia en toda la app', desc: 'Corregido el glifo de estrella en notas (★ 5.0), ganadores y favoritos para que mantenga siempre la silueta llena y estética, sin herencia monoespaciada.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Lienzo gris frío técnico y contraste afinado', desc: 'Sustituido el fondo crema residual por un gris frío arquitectónico (#F1F3F5) en claro y carbón puro en oscuro.' },
    ],
  },
  {
    version: 'v8.0',
    date: 'Dic 2026',
    headline: 'Edición Técnica: diseño propio afilado, telemetría mono y remake de Pulso del Duelo',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Nueva identidad tipográfica (Space Grotesk + JetBrains Mono)', desc: 'Títulos más arquitectónicos y cifras de telemetría (Elo, deltas, marcadores, porcentajes y crono) en tipografía monoespaciada de precisión.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Remake de Onda Neón → Pulso del Duelo', desc: 'Eliminada la niebla radial y las dobles cajas: lienzo grafito limpio, barra superior proporcional de dominio, curva vectorial nítida y tabla comparativa hairline.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Geometría tensa y cero ruido visual', desc: 'Bordes nítidos de 1px, radios más firmes, portadas mate sin trama de puntitos, KPIs con barra superior de acento y superficies oscuras en grafito obsidiana.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Cabecera, barra inferior, botón VS y Trofeos refinados', desc: 'Indicador técnico en la navegación inferior, botón VS sobrio en grafito y placas de insignias limpias sin fondos pastel.' },
    ],
  },
  {
    version: 'v7.0',
    date: 'Dic 2026',
    headline: 'Salto definitivo: 100 % SVG nativo, Estudio de Portada y PNG con Elo',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Adiós a Chart.js: gráficas 100 % SVG nativo', desc: 'Evolución del Rating con scrub táctil y vibración háptica, Corporaciones de TFM y Modos de Victoria migrados a SVG/CSS propio.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Ritmo Mensual interactivo (6M / 12M)', desc: 'Alterna entre 6 y 12 meses y toca cualquier barra para ver partidas, horas en mesa, juego más jugado y líder del mes.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Polvo en la Estantería v7.0', desc: 'Barra visual de antigüedad, etiquetas de temperatura (Pide mesa, Olvidado) y acceso rápido a Reglas en juegos sin estrenar.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Ludoteca Editorial y Estudio de Portada', desc: 'Portadas despejadas (Editar/Eliminar pasan a la Ficha del Juego) y vista previa en vivo al crear o editar juegos.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Tarjetas PNG v7.0 con Elo, Velada y desglose', desc: 'Las tarjetas compartibles muestran ahora deltas de Elo (+pts / −pts), cabecera de Velada y desglose por categorías.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Centro de Control en Sincronización y Perfiles v7.0', desc: 'Cabecera Bento con estado en vivo y lista de perfiles enriquecida con nota Elo y racha activa.' },
    ],
  },
  {
    version: 'v6.2',
    date: 'Dic 2026',
    headline: 'Hoja Editorial de Reglas, Calculadoras en 2 Zonas sin saltos, Favoritos Dorados y PNG v6',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Hoja editorial de Reglas, Setup y Desempates', desc: 'Cada sección (Setup, Turno, Puntuación, Fin) se muestra ahora con icono y color propio, pasos numerados en círculos y una franja dorada dedicada al Desempate al pie.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Calculadoras en 2 zonas y cero saltos de scroll en toda la app', desc: 'La barra de jugadores queda fija fuera del scroll sin rebotes en iOS Safari, y los modales conservan automáticamente tu posición de scroll al pulsar botones, cambiar de perfil o valorar.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Favoritos dorados y chips unificados en Ludoteca y Registrar', desc: 'Pin dorado anclado al icono del juego, tinte cálido en favoritos, filtro ★ ámbar-oro y perfiles con su color propio también en Ludoteca, Reglas y Valoraciones.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Tarjetas PNG con el nuevo emblema Meeple', desc: 'Las tarjetas compartibles de partida y resumen sustituyen el antiguo hexágono por el nuevo isotipo Meeple Marfil-Oro.' },
    ],
  },
  {
    version: 'v6.1',
    date: 'Dic 2026',
    headline: 'Utilidades de Mesa en Bento Grid, Registrar renovado y cabecera vectorial nítida',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Utilidades de Mesa en Bento Grid', desc: 'Nuevo centro de control visual con 4 herramientas útiles en mesa: ¿A qué jugar? con sorpresa rápida, ¿Quién empieza? (inicial, orden completo o 2 equipos), Dados y Moneda (d4–d100 + Cara/Cruz) y Marcador libre con paso directo al registro.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Registrar más limpio y rápido', desc: 'Dock de cristal para Velada y Elegir, calculadora integrada en la cabecera del juego, botón inteligente ⚡ Última mesa y avatares rápidos compactos.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Calculadoras visuales con fichas 3D y cabecera fija', desc: 'Harmonies estrena pilas de fichas de madera en 3D (árboles, montañas, campos, edificios, ríos e islas); Ticket to Ride añade cadenas de vagones; Terraforming Mars, Wyrmspan, Sushi Go!, Flip 7 y Faraway incorporan iconos propios de mesa y barra fija de jugadores.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Cabecera vectorial Ludoteca 6.1', desc: 'Logotipo vectorial SVG trazado a medida con nitidez retina en iOS Safari y cápsula de cristal neutro.' },
    ],
  },
  {
    version: 'v6.0',
    date: 'Nov 2026',
    headline: 'Rebranding Meeple Marfil-Oro, controles unificados en 2 filas y chips con color propio',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Nuevo isotipo Meeple y cabecera 6.0', desc: 'Estrena el meeple clásico tallado en degradado suave marfil-oro tanto en la cabecera como en los iconos de la app, con el título Ludoteca limpio y un sello 6.0 discreto sin ruido visual.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Filtro compacto Juegos ▾ en Stats e Historial', desc: 'Sustituye la tira horizontal de juegos por un selector táctil rápido ordenado por partidas jugadas, dejando un máximo de 2 filas de control arriba para que el contenido arranque de inmediato.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Historial despejado y fichas con el color de cada jugador', desc: 'Desaparece el banner redundante de Sheets cuando todo está al día, Buscador + Velada + Días/Lista se funden en una sola barra compacta, y los chips activos adoptan un tinte suave del color de cada jugador en lugar de bloques negros.' },
    ],
  },
  {
    version: 'v5.9',
    date: 'Nov 2026',
    headline: 'Cabecera flagship con isla de cristal, filtros jerárquicos y marcador simétrico',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Cabecera flagship con isla de cristal y sincronización silenciosa', desc: 'Agrupa Utilidades, Tema y Sheets en una sola cápsula translúcida. Cuando Sheets está al día muestra una nube limpia con punto esmeralda y solo se expande si sincroniza, hay pendientes o estás en local. La versión se integra con discreción junto al subtítulo.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Navegación ligera y jerarquía clara en Stats', desc: 'Las sub-pestañas Stats | Ranking | Insignias pasan a un riel suave con píldora elevada, la tira de jugadores difumina suavemente su borde hacia el botón VS y los filtros de juegos bajan su peso visual para separar capas.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Marcador simétrico en espejo con lados fijos', desc: 'En duelos de 2 jugadores el marcador enfrenta ambas cifras alrededor del margen central (Sebas 144 ★ · ‹ +25 · 119 Raquel), mantiene fijo el lado de cada jugador al deslizar el dedo y añade una micro-barra proporcional de color.' },
    ],
  },
  {
    version: 'v5.8',
    date: 'Nov 2026',
    headline: 'Lienzo abierto sin ruido, Marcador Hero dinámico y Comparador de tramo',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Lienzo abierto sin caja interior ni cifras flotantes', desc: 'Elimina el recuadro interior gris y los números sueltos sobre los puntos para que las curvas satinadas, la Cinta de Ventaja y el nodo-joya activo respiren con limpieza editorial.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Marcador Hero en vivo y fichas limpias', desc: 'El resultado de la partida seleccionada se muestra en tipografía grande arriba y se actualiza al deslizar el dedo, mientras las píldoras inferiores permiten aislar cada curva sin repetir datos.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Comparador de progreso entre dos fechas', desc: 'Mantén pulsada una fecha sobre la gráfica para fijar el inicio y compara la evolución exacta (+pts / −pts) de cada jugador hasta otra fecha.' },
    ],
  },
  {
    version: 'v5.7',
    date: 'Nov 2026',
    headline: 'Gráfica editorial cerámica con Cinta de Ventaja y cursor táctil',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Integración editorial clara y oscura sin doble caja', desc: 'La evolución de puntos respira ahora directamente sobre la tarjeta cerámica (y obsidiana en modo oscuro) con un sutil tinte del juego activo, píldoras de ancho natural sin nombres cortados y cero colisiones con el récord.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Cinta de Ventaja entre rivales', desc: 'En duelos de 2 jugadores se sombrea suavemente el espacio exacto entre ambas curvas con el color de quien lidera en cada tramo, revelando brechas y remontadas al instante.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Cursor táctil magnético y marcador unificado', desc: 'Desliza el dedo sobre la gráfica para recorrer cada fecha con respuesta háptica y toca cualquier jugador en el marcador inferior para aislar su curva y ver su media y evolución.' },
    ],
  },
  {
    version: 'v5.6',
    date: 'Nov 2026',
    headline: 'Calendario editorial con gemas de actividad y Escenario SVG unificado de puntos',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Evolución de puntos unificada en escenario SVG oscuro', desc: 'Los 3 juegos puntuables se agrupan en una sola tarjeta con pestañas, gesto de deslizar, curvas suaves sin sobrepasos, relleno degradado, línea de récord histórico y cifras visibles directamente sobre cada punto sin solapamientos.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Interactividad real por fecha y por jugador', desc: 'Toca cualquier fecha en la gráfica para ver el marcador y margen exacto en el dock inferior, o toca cualquier avatar para aislar su línea con tendencia y media personal. También aplicado a la vista de un solo juego.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Calendario de Actividad sin cajas vacías y con swipe', desc: 'Los días vacíos se liberan de bordes para que los días jugados brillen como gemas con volumen, micro-puntos de color por juego y brillo dorado en maratones. Incluye horas del mes, deslizar para cambiar de mes y detalle con iconos y avatares plegable.' },
    ],
  },
  {
    version: 'v5.5.1',
    date: 'Nov 2026',
    headline: 'Ajustes de precisión en Onda Neón, barra de jugadores y Dial SVG',
    items: [
      { tag: 'Mejora', cls: 'is-fix', title: 'Fondo de Onda Neón exacto en 0 % / 100 %', desc: 'Corrige el fallo que devolvía el fondo al 50 % cuando un jugador llevaba 0 %: ahora en un 100 %–0 % el color del vencedor domina por completo el fondo sin rastro del rival.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Barra de jugadores limpia y sin solapes', desc: 'Se retiran los botones de Perfiles y PNG de la barra superior de Stats y se corrige el margen negativo para que las fichas nunca se monten debajo del botón VS.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Dial SVG anclado al centro y con más margen interior', desc: 'Dejar pulsado el centro del anillo ya no desplaza el texto (anclaje por flexbox independiente del escalado táctil) y se amplía la cavidad interior para que las etiquetas jamás toquen el aro.' },
    ],
  },
  {
    version: 'v5.5',
    date: 'Nov 2026',
    headline: 'Dial giratorio SVG, filtro rápido de jugadores en 1 toque, Arena VS y Onda Neón reactiva',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Dial de Ludoteca giratorio (SVG a medida)', desc: 'Sustituye la gráfica de anillo plana por un dial interactivo que puedes girar con el dedo con respuesta háptica, imán superior, 3 lentes (Partidas, Horas y Peso), sub-anillo interior de ganadores, centro vivo con icono y salto directo a stats del juego.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Filtro en 1 toque y nueva Arena Cara a Cara (VS)', desc: 'Cambia entre Todos o cualquier jugador directamente desde la barra de avatares sin abrir modales. El botón VS abre una mesa de emparejamiento con tus rivalidades frecuentes en 1 toque y contador real de partidas compartidas.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Onda Neón en espejo y fondo vivo reactivo', desc: 'Columnas simétricas enfrentadas hacia el eje central, fondo carbón neutro con halos perceptualmente equilibrados que ganan terreno según quién lidera el duelo, línea del 50 % por encima de la curva y eje central alineado al píxel.' },
    ],
  },
  {
    version: 'v5.4.1',
    date: 'Nov 2026',
    headline: 'Onda Neón continua con degradado real, nombres compactos y pulido visual total',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Tubo neón 100 % continuo (de oscuro a claro)', desc: 'Se eliminan los cortes entre segmentos en la Onda Neón: ahora fluye en una sola curva luminosa con degradado progresivo desde el bloque más prominente (tono profundo) hacia los menores (más claros), con la cifra del 50 %/mayoría centrada en su línea punteada.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Cero textos cortados y avatares nítidos en VS', desc: 'Cabecera adaptativa para juegos concretos, barra de foco a dos líneas con el dato completo y avatares del Cara a Cara ajustados al píxel.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Nombres compactos donde hace falta', desc: 'Los títulos largos (LOTR: Duel, LOTR: Battle, Ticket to Ride) se acortan automáticamente en carruseles, chips de filtro, Polvo en la estantería, Donut e Insignias, manteniendo el título completo en Ludoteca y tarjetas principales.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Ajuste global de marcas de agua y mini-avatares', desc: 'Se corrigen las últimas 7 utilidades CSS pendientes (marcas de agua en portadas, anillos de insignias y mini-avatares de Palmarés).' },
    ],
  },
  {
    version: 'v5.4',
    date: 'Nov 2026',
    headline: 'Onda Neón interactiva deslizable en Cara a Cara (VS)',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Onda del Duelo neón en Cara a Cara', desc: 'Desliza la ficha principal del Cara a Cara (VS) para ver el dominio de cada jugador en una onda luminosa con línea de mayoría central y columnas desglosadas debajo.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Métricas intercambiables (Victorias, Elo y Peso)', desc: 'En vista global alterna en 1 toque entre Victorias por juego, Impacto Elo entre ambos y Peso (Estrategia, Medio y Ligero); en 1 juego concreto las métricas se adaptan solas a tus datos reales (Cómo gana, Margen, Puntos, Meses o Mesa).' },
      { tag: 'Visual', cls: 'is-visual', title: 'Paleta neón derivada e interactividad al toque', desc: 'Cada jugador despliega su propia gama neón sincronizada entre la onda y sus filas inferiores; toca cualquier fila o tramo luminoso para aislarlo y ver el balance exacto.' },
    ],
  },
  {
    version: 'v5.3',
    date: 'Nov 2026',
    headline: 'Nuevo Rango de Mesa, Stats más limpio, navegación ← en modales y Apps Script v2.2',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Rango de Mesa (8 niveles con progreso claro)', desc: 'Sustituye el confuso Índice H por una escalera de 8 rangos (de Novato de Mesa a Leyenda de Mesa) basada en tus partidas, con barra de progreso, colección estrenada y modal con todos los rangos.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Stats podado y Sin estrenar con nota media real', desc: 'Se eliminan las tarjetas redundantes (Clasificación Detallada y Victorias vs Partidas), y en Polvo en la estantería → Sin estrenar ahora se muestra la nota media del grupo con opción de ver todos.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Botón ← Volver en modales y búsqueda sin saltos', desc: 'Al navegar entre modales (Palmarés → Radiografía, Recuento → Valorar, Utilidades → Reglas) puedes volver atrás en 1 toque; y buscar en Registrar o Ludoteca ya no pierde el foco.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Arquitectura modular y Apps Script v2.2 por lotes', desc: 'Las vistas se dividen en módulos ligeros (con Utilidades de Mesa en carga diferida) y Apps Script v2.2 añade guardado atómico y actualización por lotes para veladas y renombrados.' },
    ],
  },
  {
    version: 'v5.2',
    date: 'Nov 2026',
    headline: 'Temporadas trimestrales con Soft Reset (50 %) y Palmarés',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Ranking por Temporadas Trimestrales', desc: 'Alterna en Ranking entre Histórico (sin resets) y cada trimestre natural (T1–T4). Al cambiar de trimestre se aplica un Soft Reset al 50 % hacia la base 5.0 (ej. 6.2 → 5.6) para mantener cada temporada reñida.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Palmarés de Temporadas y Previsión de Cierre', desc: 'Nuevo cuadro de honor con títulos, podios y campeones por trimestre, más una proyección en vivo de cómo arrancaría el siguiente trimestre si cerrase hoy.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Radiografía y gráfica adaptadas a la temporada', desc: 'La gráfica de evolución y la ficha del jugador arrancan desde su nota real tras el Soft Reset y muestran el balance neto y trayectoria por temporadas.' },
    ],
  },
  {
    version: 'v5.1.1',
    date: 'Nov 2026',
    headline: 'Veladas manuales y sesiones de día discretas',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Veladas manuales en vivo y a posteriori', desc: 'Inicia una velada con nombre desde Registrar (todas las partidas que guardes se vinculan solas hasta finalizarla) o pulsa "+ Velada" en el Historial para agrupar noches pasadas incluso si cruzaron la medianoche.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Sesiones de día ligeras', desc: 'Los días normales con 2+ partidas ahora usan un encabezado claro y discreto, reservando la tarjeta oscura con MVP exclusivamente para tus Veladas.' },
    ],
  },
  {
    version: 'v5.1',
    date: 'Nov 2026',
    headline: 'Resumen épico al guardar y Veladas agrupadas en el Historial',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Tarjeta de cierre tras guardar partida', desc: 'Al registrar una partida nueva se muestra al instante el salto de Elo (5.2 → 5.4), cambios de puesto (▲ #1), récords, rachas e insignias ganadas o arrebatadas en la Sala de Trofeos.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Veladas agrupadas en el Historial', desc: 'Los días con 2 o más partidas se agrupan en sesiones con duración total y MVP de la noche (y balance neto de Elo en tu historial individual), con selector Veladas | Lista.' },
    ],
  },
  {
    version: 'v5.0',
    date: 'Nov 2026',
    headline: 'Arquitectura modular, carga diferida y caché instantáneo',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Código dividido en 7 módulos optimizados', desc: 'La app ahora se organiza en módulos independientes (js/core, sync, rating, views-main, views-stats, scorers y share) sin cambios necesarios en index.html.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Arranque más ligero con carga diferida', desc: 'Los 9 marcadores en vivo y el generador de tarjetas PNG solo se cargan cuando los abres, y Stats se precarga en segundo plano.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Motor de caché para Rating, Insignias y Analítica', desc: 'El Elo, las insignias, el Índice H y el calendario se cachean automáticamente y solo se recalculan cuando guardas o editas datos.' },
    ],
  },
  {
    version: 'v4.5',
    date: 'Nov 2026',
    headline: 'Indicador de cambio de puesto en el Historial',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Subidas y bajadas de puesto por partida', desc: 'En el historial por jugador y en la ficha del Ranking ahora aparece una insignia con el nuevo puesto (▲ #1, ▲ #2, ▼ #2…) justo en las partidas donde adelantas o pierdes posición.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Transición exacta al desplegar y limpieza de etiquetas', desc: 'Al tocar una fila con cambio de puesto ves el salto exacto (ej. #2 → #1), y se elimina el texto duplicado "Mesa de 3 · Mesa de 3" en partidas grupales.' },
    ],
  },
  {
    version: 'v4.3',
    date: 'Nov 2026',
    headline: 'Vitrina de Trofeos deslizable en Sala de Trofeos',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Vitrina por jugador con conteo ×N', desc: 'Desliza lateralmente sobre el Medallero General (o toca un jugador del podio) para ver su vitrina con el logo de cada insignia y cuántas acumula (×5, ×3, ×2…).' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Detalle interactivo en cada medalla', desc: 'Toca cualquier insignia dentro de la vitrina para ver al instante en qué juegos y categorías la has conseguido.' },
    ],
  },
  {
    version: 'v4.2',
    date: 'Nov 2026',
    headline: 'Pulido de Insignias, Valoraciones con distribución visual y toque premium en Registrar',
    items: [
      { tag: 'Mejora', cls: 'is-fix', title: 'Medallero General cuadrado al detalle', desc: 'Alineación en una sola línea para cifras de dos dígitos en el podio (★ 14 oro) y transparencia en el reparto total cuando hay insignias compartidas por empate.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Insignias con círculos de iniciales limpios', desc: 'Los titulares se muestran solo con sus círculos de color e iniciales (sin nombres recortados) dejando todo el espacio libre para la descripción.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Cabecera inteligente en Recuento de Valoraciones', desc: 'Sustituye la media global por tus juegos Top 4+ ★, tu juego #1 destacado y una barra visual con la distribución de notas de la colección.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Acabado premium en Registrar', desc: 'Carrusel con doble aro luminoso y acento inferior, chips rápidos con avatares, acento de color por jugador y botones de cristal en portada.' },
    ],
  },
  {
    version: 'v4.1',
    date: 'Nov 2026',
    headline: 'Recuento de Valoraciones, Sala de Trofeos Premium y Notas de la versión',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Recuento de Valoraciones por Nota Media', desc: 'Nuevo catálogo ordenado por nota y etiqueta (Obra maestra, Imprescindible, Gran juego…), con desglose del grupo e intensidad dorada progresiva hasta el brillo especial de los 5.0.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Sala de Trofeos e Insignias Premium', desc: 'Nuevo podio en el Medallero General con barra de reparto, avatares con aura y placas coleccionables con acento metálico y halo luminoso.' },
      { tag: 'Nuevo', cls: 'is-new', title: 'Notas de la versión interactivas', desc: 'Toca la píldora de versión en la cabecera superior para consultar las novedades de cada actualización.' },
    ],
  },
  {
    version: 'v4.0',
    date: 'Nov 2026',
    headline: 'Transiciones fluidas y Fichas Hero deslizables',
    items: [
      { tag: 'Nuevo', cls: 'is-new', title: 'Ficha en mesa deslizable en Stats', desc: 'Arrastra lateralmente sobre la tarjeta principal para alternar entre Resumen General y cada jugador individual.' },
      { tag: 'Visual', cls: 'is-visual', title: 'Fichas General e Individual al nivel de Cara a Cara', desc: 'Fondos atmosféricos con el color del jugador/juego, barra de victorias y dock con las últimas 5 partidas.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Animaciones direccionales y barra inferior compacta', desc: 'Transiciones suaves entre pestañas, píldora deslizante en Stats | Ranking | Insignias y ajuste compacto en iPhone.' },
    ],
  },
  {
    version: 'v3.9',
    date: 'Nov 2026',
    headline: 'Ranking afinado y pico histórico restaurado',
    items: [
      { tag: 'Visual', cls: 'is-visual', title: 'Marcador de pico máximo en la barra de progreso', desc: 'Estela dorada y punto limpio que muestran el techo histórico de cada jugador.' },
      { tag: 'Mejora', cls: 'is-fix', title: 'Columnas de puntos alineadas en Ranking', desc: 'Nota y variación alineadas arriba en columna fija junto a los puntos totales y cabecera nítida bajo la Dynamic Island.' },
    ],
  },
];

function openPatchNotesModal() {
  const latest = PATCH_NOTES_HISTORY[0];
  const stableOlder = PATCH_NOTES_HISTORY.slice(1).filter((r) => /^v1\./i.test(r.version));
  const betaOlder = PATCH_NOTES_HISTORY.slice(1).filter((r) => !/^v1\./i.test(r.version));
  const older = betaOlder;

  const bodyHtml = `
    <div class="space-y-4">
      <!-- Cabecera versión actual -->
      <div class="trophy-hall-hero cover-sheen rounded-[22px] p-4 text-white">
        <div class="flex items-center justify-between gap-2 relative z-10">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-[10px] font-extrabold uppercase tracking-wider text-amber-200">
            Versión actual · ${esc(APP_VERSION)}
          </span>
          <span class="text-[10.5px] font-semibold text-white/60">${esc(latest.date)}</span>
        </div>
        <h3 class="font-display text-base font-extrabold leading-snug mt-2.5 relative z-10">${esc(latest.headline)}</h3>
      </div>

      <!-- Novedades de la versión actual -->
      <div class="space-y-2">
        <div class="px-0.5 text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">
          Qué hay de nuevo en ${esc(latest.version)}
        </div>
        <div class="rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 p-3.5 space-y-3">
          ${latest.items.map((it) => `
            <div class="flex items-start gap-2.5">
              <span class="changelog-tag ${it.cls} mt-0.5">${esc(it.tag)}</span>
              <div class="min-w-0 flex-1">
                <div class="text-xs font-extrabold text-ink dark:text-white leading-snug">${esc(it.title)}</div>
                <p class="text-[11px] text-inkMuted dark:text-white/60 leading-relaxed mt-0.5">${esc(it.desc)}</p>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      ${stableOlder.length > 0 ? `
        <div class="space-y-2">
          <div class="px-0.5 text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">
            Versiones 1.x anteriores
          </div>
          ${stableOlder.map((rel) => `
            <div class="rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.07] dark:border-white/10 p-3 space-y-1.5">
              <div class="flex items-center justify-between gap-2">
                <span class="font-display text-xs font-extrabold text-ink dark:text-white">${esc(rel.version)} · ${esc(rel.headline)}</span>
                <span class="text-[10px] font-semibold text-inkMuted dark:text-white/45 shrink-0">${esc(rel.date)}</span>
              </div>
              <div class="space-y-1">
                ${rel.items.map((it) => `
                  <div class="flex items-start gap-2 text-[11px] text-inkMuted dark:text-white/65 leading-snug">
                    <span class="w-1.5 h-1.5 rounded-full bg-goldBrand mt-1.5 shrink-0"></span>
                    <span><strong class="text-ink dark:text-white/90">${esc(it.title)}:</strong> ${esc(it.desc)}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}

      <!-- Archivo de etapas Beta anteriores (v3.9 – v10) -->
      ${older.length > 0 ? `
        <details class="group rounded-2xl bg-canvas/80 dark:bg-surfaceDarkAlt/70 border border-black/[0.07] dark:border-white/10 p-3">
          <summary class="list-none cursor-pointer flex items-center justify-between gap-2 select-none">
            <div class="flex items-center gap-2 min-w-0">
              <span class="px-2 py-0.5 rounded-md bg-black/[0.06] dark:bg-white/10 font-mono-num text-[9.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/65 shrink-0">Beta</span>
              <span class="font-display text-xs font-extrabold text-ink dark:text-white truncate">Historial de desarrollo (${older.length} versiones)</span>
            </div>
            <svg class="w-4 h-4 text-inkMuted dark:text-white/55 transition-transform group-open:rotate-180 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><path d="m6 9 6 6 6-6"/></svg>
          </summary>
          <div class="mt-3 pt-2.5 border-t border-black/[0.06] dark:border-white/10 space-y-2.5">
            ${older.map((rel) => `
              <div class="rounded-xl bg-white dark:bg-surfaceDark border border-black/[0.05] dark:border-white/[0.08] p-2.5 space-y-1.5">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-display text-xs font-extrabold text-ink dark:text-white">${esc(rel.version)} · ${esc(rel.headline)}</span>
                  <span class="text-[10px] font-semibold text-inkMuted dark:text-white/45 shrink-0">${esc(rel.date)}</span>
                </div>
                <div class="space-y-1">
                  ${rel.items.map((it) => `
                    <div class="flex items-start gap-2 text-[11px] text-inkMuted dark:text-white/65 leading-snug">
                      <span class="w-1.5 h-1.5 rounded-full bg-goldBrand mt-1.5 shrink-0"></span>
                      <span><strong class="text-ink dark:text-white/90">${esc(it.title)}:</strong> ${esc(it.desc)}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        </details>
      ` : ''}
    </div>
  `;

  openModal({
    title: 'Notas de la versión',
    subtitle: `Ludoteca ${APP_VERSION} · Novedades y mejoras`,
    bodyHtml,
    actions: [
      {
        label: 'Entendido',
        className: 'btn-tap px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-pine dark:bg-emeraldBrand text-white',
      },
    ],
  });
}

const BRAND_MEEPLE_PATH = 'M18.00,4.40 C20.90,4.40 22.30,6.90 22.60,10.10 C22.80,11.40 24.40,12.20 26.60,13.10 C29.40,14.30 31.30,15.80 31.30,17.80 C31.30,19.50 29.70,20.30 27.30,20.60 C26.10,20.70 25.10,20.80 24.60,21.50 C26.40,24.40 28.30,27.60 29.40,29.50 C30.10,30.70 29.40,31.60 27.90,31.60 C26.10,31.60 24.10,31.60 22.90,31.60 C21.90,31.60 21.30,30.90 20.70,29.80 C19.80,28.00 19.00,25.40 18.00,25.40 C17.00,25.40 16.20,28.00 15.30,29.80 C14.70,30.90 14.10,31.60 13.10,31.60 C11.90,31.60 9.90,31.60 8.10,31.60 C6.60,31.60 5.90,30.70 6.60,29.50 C7.70,27.60 9.60,24.40 11.40,21.50 C10.90,20.80 9.90,20.70 8.70,20.60 C6.30,20.30 4.70,19.50 4.70,17.80 C4.70,15.80 6.60,14.30 9.40,13.10 C11.60,12.20 13.20,11.40 13.40,10.10 C13.70,6.90 15.10,4.40 18.00,4.40 Z';

function buildBrandMeepleSvg(cls = 'w-6 h-6') {
  return `<svg class="${cls} brand-meeple-svg" viewBox="0 0 36 36" aria-hidden="true">
    <defs>
      <linearGradient id="brandMeepleGrad" x1="0.14" y1="0.08" x2="0.86" y2="0.94">
        <stop offset="0%" stop-color="#FFFDF6"/>
        <stop offset="46%" stop-color="#F9E5B4"/>
        <stop offset="100%" stop-color="#CE861B"/>
      </linearGradient>
    </defs>
    <path d="${BRAND_MEEPLE_PATH}" fill="url(#brandMeepleGrad)"/>
  </svg>`;
}

const BRAND_WORDMARK_PATH = 'M4.5,4.2 L4.5,22.0 C4.5,24.1 5.6,25.0 7.7,25.0 L14.4,25.0 M19.0,11.6 L19.0,19.7 C19.0,23.2 21.0,25.1 24.0,25.1 C26.8,25.1 28.7,23.5 29.3,20.9 M29.4,11.6 L29.4,22.7 C29.4,24.2 30.1,25.0 31.3,25.0 M47.6,15.2 C46.5,12.7 44.3,11.4 41.5,11.4 C37.8,11.4 35.1,14.4 35.1,18.3 C35.1,22.2 37.8,25.1 41.5,25.1 C44.3,25.1 46.5,23.8 47.6,21.3 M47.6,3.8 L47.6,22.7 C47.6,24.2 48.3,25.0 49.5,25.0 M59.4,11.4 C63.1,11.4 65.8,14.4 65.8,18.3 C65.8,22.2 63.1,25.1 59.4,25.1 C55.7,25.1 53.0,22.2 53.0,18.3 C53.0,14.4 55.7,11.4 59.4,11.4 Z M72.6,6.0 L72.6,20.8 C72.6,23.7 74.2,25.1 76.9,25.1 C77.8,25.1 78.6,24.9 79.1,24.7 M69.1,11.7 L77.6,11.7 M82.5,18.0 L94.7,18.0 C94.7,14.0 92.2,11.4 88.6,11.4 C84.9,11.4 82.2,14.4 82.2,18.3 C82.2,22.2 85.0,25.1 88.9,25.1 C91.2,25.1 93.0,24.3 94.1,23.1 M110.2,13.6 C109.0,12.2 107.2,11.4 105.0,11.4 C101.3,11.4 98.6,14.4 98.6,18.3 C98.6,22.2 101.3,25.1 105.0,25.1 C107.2,25.1 109.0,24.4 110.3,22.9 M125.6,15.2 C124.5,12.7 122.3,11.4 119.5,11.4 C115.8,11.4 113.1,14.4 113.1,18.3 C113.1,22.2 115.8,25.1 119.5,25.1 C122.3,25.1 124.5,23.8 125.6,21.3 M125.6,11.6 L125.6,22.7 C125.6,24.2 126.3,25.0 127.5,25.0';

function buildBrandWordmarkSvg() {
  return `<svg class="brand-wordmark-svg" viewBox="2.5 1.8 130.5 25.5" fill="none" shape-rendering="geometricPrecision" aria-hidden="true">
    <path d="${BRAND_WORDMARK_PATH}" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

function renderAppVersionBadge() {
  const hdr = document.querySelector('header.header-pro') || document.querySelector('header');
  const subEl = document.getElementById('header-subtitle');
  const h1 = hdr?.querySelector('h1') || subEl?.previousElementSibling;
  if (!h1) return;

  // Retira la fuente serif anterior si estaba cargada
  const oldFont = document.getElementById('font-fraunces-brand');
  if (oldFont) oldFont.remove();

  // Captura el contenedor padre real antes de envolver h1
  const titleWrap = subEl?.parentElement || h1.parentElement;

  // Limpia elementos antiguos de versión si existían
  const oldTag = document.getElementById('app-version-tag');
  if (oldTag) oldTag.remove();
  const oldSep = document.getElementById('header-sub-sep');
  if (oldSep) oldSep.remove();

  // Fila limpia independiente: Wordmark vectorial SVG Ludoteca + Cápsula de cristal neutro 6.0
  let titleRow = document.getElementById('header-title-row');
  if (!titleRow) {
    titleRow = document.createElement('div');
    titleRow.id = 'header-title-row';
    titleRow.className = 'header-title-row';
    if (h1.parentElement) {
      h1.parentElement.insertBefore(titleRow, h1);
      titleRow.appendChild(h1);
    }
  }

  h1.classList.remove('inline-flex', 'items-baseline', 'gap-1.5');
  h1.classList.add('header-title-text');
  h1.setAttribute('aria-label', 'Ludoteca');
  h1.innerHTML = buildBrandWordmarkSvg();

  const cleanNum = String(APP_VERSION || '').replace(/^v/i, '');
  const tag = document.createElement('button');
  tag.type = 'button';
  tag.id = 'app-version-tag';
  tag.dataset.action = 'open-patch-notes';
  tag.title = `Ver notas de la versión ${APP_VERSION}`;
  tag.setAttribute('aria-label', `Ver notas de la versión ${APP_VERSION}`);
  tag.className = 'header-version-glass btn-tap';
  tag.textContent = cleanNum;
  titleRow.appendChild(tag);

  if (subEl) {
    subEl.classList.add('truncate');
  }

  // Rebranding 6.0: Emblema Meeple Marfil-Oro e Isla de Cristal unificada (Utilidades | Tema | Sync)
  if (hdr) {
    const brandIcon = titleWrap?.previousElementSibling;
    if (brandIcon && brandIcon.tagName === 'DIV') {
      brandIcon.classList.add('header-brand-icon');
      brandIcon.innerHTML = buildBrandMeepleSvg('w-[22px] h-[22px]');
    }

    const toolsBtn = hdr.querySelector('[data-action="open-table-tools"]');
    const themeBtn = document.getElementById('btn-theme-toggle');
    const syncBtn = document.getElementById('btn-sync-settings');

    if (syncBtn && syncBtn.parentElement && !document.getElementById('header-glass-dock')) {
      const rightParent = syncBtn.parentElement;
      const dock = document.createElement('div');
      dock.id = 'header-glass-dock';
      dock.className = 'header-glass-dock';

      const dockItems = [toolsBtn, themeBtn, syncBtn].filter((el) => el && el.parentElement === rightParent);
      if (dockItems.length > 0) {
        rightParent.insertBefore(dock, dockItems[0]);
        dockItems.forEach((item, idx) => {
          if (idx > 0) {
            const divider = document.createElement('span');
            divider.className = 'header-dock-sep';
            divider.setAttribute('aria-hidden', 'true');
            dock.appendChild(divider);
          }
          if (item !== syncBtn) {
            item.classList.remove('header-glass-btn');
            item.classList.add('header-dock-btn');
          }
          dock.appendChild(item);
        });
      }
    }
  }
}

function renderSyncBadge() {
  const btn = document.getElementById('btn-sync-settings');
  const dot = document.getElementById('sync-dot');
  const label = document.getElementById('sync-label');
  if (!btn || !dot || !label) return;

  // Inyecta icono de nube limpio una sola vez (diseño por excepción)
  let cloudWrap = document.getElementById('sync-cloud-icon');
  if (!cloudWrap) {
    cloudWrap = document.createElement('span');
    cloudWrap.id = 'sync-cloud-icon';
    cloudWrap.className = 'sync-cloud-wrap';
    cloudWrap.setAttribute('aria-hidden', 'true');
    cloudWrap.innerHTML = `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>`;
    btn.insertBefore(cloudWrap, dot);
    cloudWrap.appendChild(dot);
  }

  const pending = getPendingSyncCount();
  if (syncState.connected && pending === 0) {
    // Estado saludable silencioso: nube limpia con micro-punto esmeralda (libera espacio)
    btn.className = 'btn-tap header-dock-sync is-healthy';
    btn.title = 'Sheets activo · Toca para ajustes y respaldo';
    btn.setAttribute('aria-label', 'Google Sheets sincronizado');
    dot.className = 'sync-status-dot is-ok';
    label.className = 'hidden';
    label.textContent = 'Sheets activo';
  } else if (syncState.mode === 'connecting') {
    btn.className = 'btn-tap header-dock-sync is-syncing';
    btn.title = 'Sincronizando con Google Sheets...';
    btn.setAttribute('aria-label', 'Sincronizando');
    dot.className = 'sync-status-dot is-busy animate-pulse';
    label.className = 'header-sync-text';
    label.textContent = 'Sync…';
  } else if (pending > 0) {
    btn.className = 'btn-tap header-dock-sync is-pending';
    btn.title = `${pending} ${pending === 1 ? 'cambio pendiente' : 'cambios pendientes'} de subir`;
    btn.setAttribute('aria-label', `${pending} pendientes`);
    dot.className = 'sync-status-dot is-warn animate-pulse';
    label.className = 'header-sync-text tabular-nums';
    label.textContent = `${pending} pend.`;
  } else {
    btn.className = 'btn-tap header-dock-sync is-local';
    btn.title = 'Modo local activo · Toca para conectar Google Sheets';
    btn.setAttribute('aria-label', 'Modo local');
    dot.className = 'sync-status-dot is-warn';
    label.className = 'header-sync-text';
    label.textContent = 'Local';
  }
  updateNavBadge();
}

function updateNavBadge() {
  const badge = document.getElementById('nav-history-badge');
  if (!badge) return;
  const pending = typeof getPendingSyncCount === 'function' ? getPendingSyncCount() : 0;
  badge.textContent = '';
  if (pending > 0) {
    badge.classList.add('is-pending-dot');
    badge.classList.remove('hidden');
    badge.title = `${pending} ${pending === 1 ? 'cambio pendiente' : 'cambios pendientes'} de subir a Sheets`;
    badge.setAttribute('aria-label', badge.title);
  } else {
    badge.classList.remove('is-pending-dot');
    badge.classList.add('hidden');
    badge.removeAttribute('title');
    badge.removeAttribute('aria-label');
  }
}

function openSyncSettingsModal(opts = {}) {
  const currentUrl = syncState.apiUrl || getSavedSheetsUrl();
  const currentPin = syncState.pin || getSavedPin();

  const pendingCount = getPendingSyncCount();
  const pendingBlock = pendingCount > 0 ? `
    <div class="p-3 rounded-2xl bg-amber-500/14 border border-amber-500/35 text-amber-900 dark:text-amber-200 text-xs font-semibold mb-3 flex items-center justify-between gap-2">
      <span>Tienes <strong>${pendingCount}</strong> ${pendingCount === 1 ? 'cambio pendiente' : 'cambios pendientes'} en cola offline.</span>
      ${currentUrl ? `<button type="button" id="btn-flush-pending-modal" class="btn-tap shrink-0 px-2.5 py-1.5 rounded-xl bg-amber-600 text-white text-[11px] font-bold">Subir ahora</button>` : ''}
    </div>
  ` : '';

  const lastSyncTxt = syncState.lastSyncedAt
    ? new Date(syncState.lastSyncedAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
    : 'Sin sincronizar';
  const banner = `
    <div class="trophy-hall-hero cover-sheen rounded-[22px] p-4 text-white mb-3.5">
      <div class="flex items-center justify-between gap-2 relative z-10">
        <div class="min-w-0">
          <div class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9.5px] font-extrabold uppercase tracking-wider ${
            syncState.connected
              ? 'bg-emerald-400/20 border border-emerald-300/35 text-emerald-200'
              : 'bg-amber-400/20 border border-amber-300/35 text-amber-200'
          }">
            <span class="w-1.5 h-1.5 rounded-full ${syncState.connected ? 'bg-emerald-300' : 'bg-amber-300'}"></span>
            <span>${syncState.connected ? 'Sheets conectado' : 'Modo local'}</span>
          </div>
          <div class="font-display text-sm font-extrabold mt-1.5 truncate">
            ${syncState.connected ? `Sincronización activa${currentPin ? ' · PIN' : ''}` : 'Guardado en este dispositivo'}
          </div>
          <div class="text-[10.5px] text-white/65 mt-0.5 tabular-nums">
            ${matchHistory.length} partidas · ${games.length} juegos · Últ. sync: ${esc(lastSyncTxt)}
          </div>
        </div>
        <div class="hero-stat-plaque is-gold shrink-0">
          <div class="font-display text-base font-extrabold text-amber-300 leading-none">${esc(APP_VERSION)}</div>
          <div class="text-[8.5px] font-bold uppercase tracking-wider text-white/65 mt-1">PWA</div>
        </div>
      </div>
      ${!syncState.connected && syncState.errorMessage ? `<div class="mt-2.5 pt-2 border-t border-white/10 text-[10.5px] text-amber-200/90 relative z-10">${esc(syncState.errorMessage)}</div>` : ''}
    </div>
  ` + pendingBlock;

  const bodyHtml = `
    ${banner}
    <div class="space-y-3.5">
      <div>
        <div class="flex items-center justify-between gap-2 mb-1.5">
          <label for="cfg-sheets-url" class="text-xs font-bold text-ink dark:text-white">URL de Google Apps Script (/exec)</label>
          <button type="button" id="btn-test-sheets-url" class="btn-tap text-[11px] font-bold text-emeraldBrand dark:text-emerald-400 hover:underline">
            Probar enlace ↗
          </button>
        </div>
        <input id="cfg-sheets-url" type="url" value="${esc(currentUrl)}" placeholder="https://script.google.com/macros/s/.../exec"
          class="w-full bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/15 focus:border-emeraldBrand rounded-xl px-3 py-2.5 text-xs font-mono text-ink dark:text-white outline-none" />
      </div>
      <div>
        <label for="cfg-sheets-pin" class="block text-xs font-bold text-ink dark:text-white mb-1.5">PIN secreto (opcional, recomendado)</label>
        <input id="cfg-sheets-pin" type="password" value="${esc(currentPin)}" placeholder="Ej. 4829 o tu palabra clave"
          class="w-full bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/15 focus:border-emeraldBrand rounded-xl px-3 py-2.5 text-xs text-ink dark:text-white outline-none" />
        <p class="mt-1.5 text-[11px] text-inkMuted dark:text-white/55 leading-relaxed">
          Tanto la URL como el PIN se guardan solo en tu móvil (nunca en GitHub). Si pones un PIN aquí, escribe el mismo en <code class="font-mono px-1 py-0.5 rounded bg-black/5 dark:bg-white/10">SECRET_PIN</code> dentro de tu Apps Script.
        </p>
      </div>

      <div class="pt-3 border-t border-black/[0.07] dark:border-white/10 space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div class="text-xs font-bold text-ink dark:text-white">Catálogo y Perfiles en Sheets</div>
            <div class="text-[10.5px] text-inkMuted dark:text-white/55">
              ${syncState.catalogSupported === true
                ? (syncState.catalogDirty ? 'Cambios locales pendientes de subir' : 'Ludoteca_Juegos y Perfiles sincronizados ✓')
                : syncState.catalogSupported === false
                  ? 'Usa Apps Script v2 para guardar tus juegos, reglas y perfiles en Sheets'
                  : 'Sincroniza juegos, favoritos, reglas y colores entre dispositivos'}
            </div>
          </div>
          <button type="button" id="btn-open-as-v2" class="btn-tap shrink-0 px-2.5 py-1.5 rounded-xl bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 text-[11px] font-extrabold">
            Apps Script v2.2
          </button>
        </div>
        ${syncState.connected ? `
          <button type="button" id="btn-push-catalog-now" class="btn-tap w-full py-2 px-3 rounded-xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/15 text-xs font-bold text-ink dark:text-white">
            Sincronizar catálogo y perfiles ahora
          </button>
        ` : ''}
      </div>

      <div id="sync-stats-scope-section" class="pt-3 border-t border-black/[0.07] dark:border-white/10 space-y-2.5"></div>

      <div class="pt-3 border-t border-black/[0.07] dark:border-white/10 space-y-2">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div class="text-xs font-bold text-ink dark:text-white">Modo 100 % Offline (PWA)</div>
            <div class="text-[10.5px] text-inkMuted dark:text-white/55">
              ${syncState.swStatus === 'active'
                ? 'Service Worker activo · funciona sin cobertura con estilos y gráficas ✓'
                : syncState.swStatus === 'local_file'
                  ? 'Disponible al abrir desde tu web HTTPS (GitHub Pages)'
                  : 'Sube sw.js y la carpeta js/ junto a index.html para activar caché offline total'}
            </div>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" id="btn-check-pwa-update" class="btn-tap px-2.5 py-1.5 rounded-xl bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 text-[11px] font-extrabold">
              Buscar versión
            </button>
            <button type="button" id="btn-download-sw" class="btn-tap px-2.5 py-1.5 rounded-xl bg-canvas dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/15 text-[11px] font-bold text-ink dark:text-white">
              sw.js
            </button>
          </div>
        </div>
      </div>

      <div class="pt-3 border-t border-black/[0.07] dark:border-white/10">
        <div class="text-xs font-bold text-ink dark:text-white mb-2">Copia de seguridad local</div>
        <div class="grid grid-cols-2 gap-2">
          <button type="button" id="btn-export-json" class="btn-tap py-2 px-3 rounded-xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/15 text-xs font-bold text-ink dark:text-white">Exportar JSON</button>
          <label class="btn-tap py-2 px-3 rounded-xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.09] dark:border-white/15 text-xs font-bold text-ink dark:text-white text-center cursor-pointer">
            Importar JSON
            <input id="input-import-json" type="file" accept=".json,application/json" class="hidden" />
          </label>
        </div>
      </div>
    </div>
  `;

  openModal({
    title: 'Sincronización y Datos',
    subtitle: `Ludoteca ${APP_VERSION} · Google Sheets privado + respaldo local`,
    bodyHtml,
    actions: [
      { label: 'Cerrar' },
      {
        label: 'Guardar y conectar',
        className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-pine dark:bg-emeraldBrand text-white',
        keepOpen: true,
        onClick: async () => {
          const urlVal = normalizeExecUrl(document.getElementById('cfg-sheets-url')?.value || '');
          const pinVal = (document.getElementById('cfg-sheets-pin')?.value || '').trim();
          try { localStorage.setItem(KEYS.SHEETS_PIN, pinVal); } catch (e) {}
          syncState.pin = pinVal;

          if (!urlVal) {
            try { localStorage.removeItem(KEYS.SHEETS_URL); } catch (e) {}
            syncState.apiUrl = '';
            closeModal();
            activateLocalMode('URL borrada. Trabajando en modo local.');
            showToast('Cambiado a modo local', 'neutral');
            return;
          }
          if (!isValidExecUrl(urlVal)) {
            showToast('La URL debe empezar por script.google.com y terminar en /exec', 'danger');
            return;
          }
          try { localStorage.setItem(KEYS.SHEETS_URL, urlVal); } catch (e) {}
          syncState.apiUrl = urlVal;
          closeModal();
          showToast('Conectando con Google Sheets...', 'neutral');
          await syncFromSheets({ silent: false });
        },
      },
    ],
  });

  setTimeout(() => {
    const scopeHost = document.getElementById('sync-stats-scope-section');
    let savingGroupOpen = false;
    let draftGroupName = '';

    const applyScopeChangeAndRefresh = () => {
      saveStatsScopeLocal();
      uiState.ratingChartSelectedIdx = -1;
      uiState.vsWaveFocusId = '';
      uiState.vsRadarAxis = '';
      uiState.statsDonutSelectedIdx = -1;
      updateHeaderSubtitle(uiState.activeTab);
      if (uiState.activeTab === 'stats') ensureStatsAndRun('renderStatsTab');
      else if (uiState.activeTab === 'shelf') renderShelfTab();
      renderScopeSection();
    };

    const renderScopeSection = () => {
      if (!scopeHost) return;
      const scope = getStatsScopeResolution();
      const players = scope.knownPlayers;
      const groups = Array.isArray(statsScope.groups) ? statsScope.groups : [];

      if (players.length === 0) {
        scopeHost.innerHTML = `
          <div>
            <div class="text-xs font-bold text-ink dark:text-white">Perfiles y grupos en Stats</div>
            <div class="text-[10.5px] text-inkMuted dark:text-white/55 mt-0.5">Registra partidas para activar o desactivar perfiles y crear grupos rápidos.</div>
          </div>
        `;
        return;
      }

      const modeInfoMap = {
        active: 'Cuenta partidas donde todos los participantes estén activos (incluye 1v1).',
        exact: 'Solo partidas donde jugaron todos los perfiles activos juntos a la vez.',
        group3: 'Solo mesas de 3+ jugadores entre los perfiles activos (excluye 1v1).',
      };

      const groupsBarHtml = `
        <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button type="button" data-scope-group="all"
            class="scope-group-chip btn-tap shrink-0 ${!scope.active ? 'is-active' : ''}">
            <span>Todos</span>
          </button>
          ${groups.map((g) => {
            const isSel = Boolean(scope.activeGroup && scope.activeGroup.id === g.id);
            const modeTag = g.mode === 'exact' ? ' · juntos' : (g.mode === 'group3' ? ' · 3+' : '');
            return `
              <span class="scope-group-wrap shrink-0 ${isSel ? 'is-active' : ''}">
                <button type="button" data-scope-group="${esc(g.id)}" class="scope-group-chip btn-tap ${isSel ? 'is-active' : ''}">
                  <span>${esc(g.name)}</span>
                  <span class="opacity-65 font-mono-num text-[9.5px]">${g.enabledKeys.length}${modeTag}</span>
                </button>
                <button type="button" data-scope-del-group="${esc(g.id)}" class="scope-group-del btn-tap" title="Eliminar grupo ${esc(g.name)}" aria-label="Eliminar grupo">
                  <svg class="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
                </button>
              </span>
            `;
          }).join('')}
          ${!savingGroupOpen ? `
            <button type="button" data-scope-new-group="1"
              class="scope-group-chip is-add btn-tap shrink-0" title="Guardar la selección y el modo actual como grupo rápido">
              <span>+ Guardar grupo</span>
            </button>
          ` : ''}
        </div>
      `;

      const saveFormHtml = savingGroupOpen ? `
        <div class="scope-save-box">
          <input id="input-scope-group-name" type="text" maxlength="24" value="${esc(draftGroupName)}"
            placeholder="Ej. Casa, Amigos, Pareja..."
            class="scope-save-input" />
          <button type="button" data-scope-save-group="1" class="btn-tap px-2.5 py-1.5 rounded-lg bg-pine dark:bg-emeraldBrand text-white text-[11px] font-bold shrink-0">Guardar</button>
          <button type="button" data-scope-cancel-group="1" class="btn-tap px-2 py-1.5 rounded-lg text-[11px] font-bold text-inkMuted dark:text-white/60 shrink-0">✕</button>
        </div>
      ` : '';

      scopeHost.innerHTML = `
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="text-xs font-bold text-ink dark:text-white">Perfiles y grupos (Stats y Ludoteca)</div>
            <div class="text-[10.5px] text-inkMuted dark:text-white/55">Filtra Stats y Ludoteca sin tocar tu Historial</div>
          </div>
          <span class="scope-count-pill font-mono-num shrink-0 ${scope.active ? 'is-filtered' : ''}">
            ${scope.filteredMatches.length}/${scope.totalMatches}p
          </span>
        </div>

        ${groupsBarHtml}
        ${saveFormHtml}

        <div class="scope-mode-bar" role="group" aria-label="Modo de filtrado de partidas">
          ${[
            { id: 'active', label: 'Entre activos' },
            { id: 'exact',  label: 'Todos juntos' },
            { id: 'group3', label: 'Mesas 3+' },
          ].map((m) => `
            <button type="button" data-scope-mode="${m.id}"
              class="scope-mode-btn btn-tap ${scope.mode === m.id ? 'is-active' : ''}">
              ${m.label}
            </button>
          `).join('')}
        </div>
        <div class="text-[10px] text-inkMuted dark:text-white/55 leading-snug px-0.5">${modeInfoMap[scope.mode]}</div>

        <div class="scope-player-grid">
          ${players.map((pl) => {
            const isOn = scope.enabledKeysSet.has(pl.key);
            return `
              <button type="button" data-scope-toggle="${esc(pl.key)}"
                class="scope-player-btn btn-tap ${isOn ? 'is-on' : 'is-off'}">
                <div class="flex items-center gap-2 min-w-0">
                  ${renderPlayerAvatarHtml(pl.name, `w-6 h-6 text-[9px] shrink-0 ${isOn ? '' : 'opacity-45'}`)}
                  <div class="min-w-0 text-left leading-tight">
                    <div class="text-[11.5px] font-bold truncate ${isOn ? 'text-ink dark:text-white' : 'text-inkMuted dark:text-white/45'}">${esc(pl.name)}</div>
                    <div class="font-mono-num text-[9.5px] text-inkMuted dark:text-white/45">${pl.plays}p</div>
                  </div>
                </div>
                <span class="scope-switch ${isOn ? 'is-on' : ''}" aria-hidden="true"><span></span></span>
              </button>
            `;
          }).join('')}
        </div>
      `;

      if (savingGroupOpen) {
        const inp = document.getElementById('input-scope-group-name');
        if (inp) {
          inp.focus();
          inp.oninput = (ev) => { draftGroupName = ev.target.value; };
          inp.onkeydown = (ev) => {
            if (ev.key === 'Enter') {
              ev.preventDefault();
              scopeHost.querySelector('[data-scope-save-group]')?.click();
            }
          };
        }
      }
    };

    if (scopeHost) {
      scopeHost.addEventListener('click', (e) => {
        const togBtn = e.target.closest('[data-scope-toggle]');
        if (togBtn) {
          const k = normName(togBtn.dataset.scopeToggle);
          const curScope = getStatsScopeResolution();
          const nextDisabled = new Set(curScope.disabledKeysSet);
          if (curScope.enabledKeysSet.has(k)) {
            if (curScope.enabledKnownCount <= 1) {
              showToast('Deja al menos 1 perfil activo', 'neutral');
              return;
            }
            nextDisabled.add(k);
          } else {
            nextDisabled.delete(k);
          }
          statsScope.mode = curScope.mode;
          statsScope.disabledKeys = Array.from(nextDisabled);
          statsScope.activeGroupId = '';
          try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
          applyScopeChangeAndRefresh();
          return;
        }

        const modeBtn = e.target.closest('[data-scope-mode]');
        if (modeBtn) {
          const nextMode = modeBtn.dataset.scopeMode;
          const curScope = getStatsScopeResolution();
          statsScope.mode = (nextMode === 'exact' || nextMode === 'group3') ? nextMode : 'active';
          statsScope.disabledKeys = Array.from(curScope.disabledKeysSet);
          statsScope.activeGroupId = '';
          try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
          applyScopeChangeAndRefresh();
          return;
        }

        const delGrpBtn = e.target.closest('[data-scope-del-group]');
        if (delGrpBtn) {
          const gid = delGrpBtn.dataset.scopeDelGroup;
          statsScope.groups = (statsScope.groups || []).filter((g) => g.id !== gid);
          if (statsScope.activeGroupId === gid) {
            statsScope.activeGroupId = '';
          }
          try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
          applyScopeChangeAndRefresh();
          showToast('Grupo eliminado', 'neutral');
          return;
        }

        const grpBtn = e.target.closest('[data-scope-group]');
        if (grpBtn) {
          const val = grpBtn.dataset.scopeGroup;
          if (val === 'all') {
            resetStatsScopeToAll();
            savingGroupOpen = false;
            try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
            applyScopeChangeAndRefresh();
            return;
          }
          const grp = (statsScope.groups || []).find((g) => g.id === val);
          if (grp) {
            const known = getAllKnownStatsPlayers();
            const enSet = new Set(grp.enabledKeys.map(normName));
            statsScope.activeGroupId = grp.id;
            statsScope.mode = grp.mode || 'active';
            statsScope.disabledKeys = known.filter((p) => !enSet.has(p.key)).map((p) => p.key);
            savingGroupOpen = false;
            try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
            applyScopeChangeAndRefresh();
          }
          return;
        }

        if (e.target.closest('[data-scope-new-group]')) {
          savingGroupOpen = true;
          draftGroupName = '';
          renderScopeSection();
          return;
        }

        if (e.target.closest('[data-scope-cancel-group]')) {
          savingGroupOpen = false;
          draftGroupName = '';
          renderScopeSection();
          return;
        }

        if (e.target.closest('[data-scope-save-group]')) {
          const cleanName = String(draftGroupName || '').trim().slice(0, 24);
          if (!cleanName) {
            showToast('Escribe un nombre para el grupo (ej. Casa, Amigos)', 'neutral');
            return;
          }
          const curScope = getStatsScopeResolution();
          const enabledList = curScope.knownPlayers.filter((p) => curScope.enabledKeysSet.has(p.key)).map((p) => p.key);
          if (enabledList.length === 0) {
            showToast('Activa al menos 1 perfil antes de guardar el grupo', 'neutral');
            return;
          }
          const newId = `grp_${Date.now().toString(36)}`;
          if (!Array.isArray(statsScope.groups)) statsScope.groups = [];
          statsScope.groups.push({
            id: newId,
            name: cleanName,
            mode: curScope.mode,
            enabledKeys: enabledList,
          });
          statsScope.activeGroupId = newId;
          savingGroupOpen = false;
          draftGroupName = '';
          try { if (navigator.vibrate) navigator.vibrate(8); } catch (err) {}
          applyScopeChangeAndRefresh();
          showToast(`Grupo «${cleanName}» guardado`, 'success');
          return;
        }
      });

      renderScopeSection();

      if (opts && opts.focusSection === 'stats-scope') {
        setTimeout(() => {
          scopeHost.scrollIntoView({ behavior: 'smooth', block: 'center' });
          scopeHost.classList.add('scope-section-flash');
          setTimeout(() => scopeHost.classList.remove('scope-section-flash'), 1200);
        }, 60);
      }
    }

    const testUrlBtn = document.getElementById('btn-test-sheets-url');
    if (testUrlBtn) {
      testUrlBtn.addEventListener('click', () => {
        const raw = normalizeExecUrl(document.getElementById('cfg-sheets-url')?.value || '');
        const p = (document.getElementById('cfg-sheets-pin')?.value || '').trim();
        if (!isValidExecUrl(raw)) {
          showToast('Pega primero una URL válida terminada en /exec', 'danger');
          return;
        }
        const testTarget = `${raw}?t=${Date.now()}${p ? `&pin=${encodeURIComponent(p)}` : ''}`;
        window.open(testTarget, '_blank', 'noopener,noreferrer');
      });
    }
    const flushBtn = document.getElementById('btn-flush-pending-modal');
    if (flushBtn) {
      flushBtn.addEventListener('click', async () => {
        closeModal();
        showToast('Subiendo cola pendiente...', 'neutral');
        await syncFromSheets({ silent: false });
      });
    }
    const asV2Btn = document.getElementById('btn-open-as-v2');
    if (asV2Btn) {
      asV2Btn.addEventListener('click', () => {
        openAppsScriptV2Modal();
      });
    }
    const pushCatBtn = document.getElementById('btn-push-catalog-now');
    if (pushCatBtn) {
      pushCatBtn.addEventListener('click', async () => {
        showToast('Subiendo catálogo y perfiles...', 'neutral');
        await pushCatalogToSheets({ silent: false });
      });
    }
    const chkUpdBtn = document.getElementById('btn-check-pwa-update');
    if (chkUpdBtn) {
      chkUpdBtn.addEventListener('click', async () => {
        showToast('Comprobando GitHub Pages...', 'neutral');
        const found = await checkSwUpdateThrottled(true);
        if (!found) {
          showToast(`Ya tienes la última versión instalada (${APP_VERSION})`, 'success');
        }
      });
    }
    const swBtn = document.getElementById('btn-download-sw');
    if (swBtn) {
      swBtn.addEventListener('click', () => {
        const blob = new Blob([getServiceWorkerSource()], { type: 'application/javascript' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'sw.js';
        a.click();
        showToast('sw.js descargado · súbelo junto a index.html', 'success');
      });
    }
    const expBtn = document.getElementById('btn-export-json');
    if (expBtn) {
      expBtn.addEventListener('click', () => {
        const payload = { exportedAt: new Date().toISOString(), games, deletedGameIds, playerProfiles, statsScope, matchHistory };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `ludoteca_backup_${todayISO()}.json`;
        a.click();
        showToast('Copia JSON descargada', 'success');
      });
    }
    const impInput = document.getElementById('input-import-json');
    if (impInput) {
      impInput.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(reader.result);
            if (Array.isArray(parsed.games) && parsed.games.length) {
              games = parsed.games;
              if (typeof migrateGameRatingsToProfiles === 'function') migrateGameRatingsToProfiles(games);
              if (typeof migrateGamePaletteColors === 'function') migrateGamePaletteColors(games);
              if (typeof migrateBundledGameDefaults === 'function') migrateBundledGameDefaults(games);
              saveGamesLocal();
            }
            if (Array.isArray(parsed.deletedGameIds)) {
              deletedGameIds = parsed.deletedGameIds;
              saveDeletedGamesLocal();
            }
            if (parsed.playerProfiles && typeof parsed.playerProfiles === 'object' && !Array.isArray(parsed.playerProfiles)) {
              playerProfiles = parsed.playerProfiles;
              savePlayerProfilesLocal();
            }
            if (parsed.statsScope && typeof parsed.statsScope === 'object' && !Array.isArray(parsed.statsScope)) {
              statsScope = {
                mode: (parsed.statsScope.mode === 'exact' || parsed.statsScope.mode === 'group3') ? parsed.statsScope.mode : 'active',
                disabledKeys: Array.isArray(parsed.statsScope.disabledKeys) ? parsed.statsScope.disabledKeys : [],
                activeGroupId: String(parsed.statsScope.activeGroupId || ''),
                groups: Array.isArray(parsed.statsScope.groups) ? parsed.statsScope.groups : [],
              };
              saveStatsScopeLocal();
            }
            if (Array.isArray(parsed.matchHistory)) {
              matchHistory = parsed.matchHistory;
              saveHistoryLocal();
              rebuildFrequentPlayersFromHistory();
            }
            closeModal();
            updateNavBadge();
            renderActiveTab();
            showToast('Copia importada correctamente', 'success');
          } catch (err) {
            showToast('Archivo JSON no válido', 'danger');
          }
        };
        reader.readAsText(file);
      });
    }
  }, 20);
}

