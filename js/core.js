// Ludoteca v5.0 — Módulo Core (Config, Estado, Utilidades, Perfiles, Persistencia y Caché)
// =========================================================================
// 1. CONFIGURACIÓN OPCIONAL EN CÓDIGO (RECOMENDADO DEJAR VACÍO EN GITHUB PÚBLICO)
// =========================================================================
// Para privacidad en GitHub Pages público, deja esto tal cual y pega tu URL /exec
// + PIN secreto desde el botón superior de la app en tu móvil.
const GOOGLE_SHEETS_API_URL = "PEGA_AQUI_TU_URL_EXEC";
const APP_VERSION = 'v3.0';

// =========================================================================
// 2. CLAVES DE ALMACENAMIENTO LOCAL
// =========================================================================
const KEYS = {
  THEME: 'ludoteca_theme_v1',
  SHEETS_URL: 'ludoteca_sheets_url_v1',
  SHEETS_PIN: 'ludoteca_sheets_pin_v1',
  GAMES: 'ludoteca_games_v1',
  HISTORY: 'ludoteca_history_v1',
  DRAFT: 'ludoteca_draft_v1',
  PLAYERS: 'ludoteca_frequent_players_v1',
  DELETED_GAMES: 'ludoteca_deleted_games_v1',
  PENDING_DELETES: 'ludoteca_pending_deletes_v1',
  TIMER: 'ludoteca_timer_v1',
  TABLE_TOOLS: 'ludoteca_table_tools_v1',
  PLAYER_PROFILES: 'ludoteca_player_profiles_v1',
  HIDDEN_PROFILES: 'ludoteca_hidden_profiles_v1',
  DELETED_PROFILES: 'ludoteca_deleted_profiles_v1',
  CATALOG_META: 'ludoteca_catalog_meta_v1',
  SHELF_PROFILE: 'ludoteca_shelf_profile_v1',
  ACTIVE_VELADA: 'ludoteca_active_velada_v1',
  STATS_SCOPE: 'ludoteca_stats_scope_v1',
};

// =========================================================================
// 3. LUDOTECA INICIAL (CON METADATOS Y MARCADORES INTEGRADOS)
// =========================================================================
const DEFAULT_GAMES = [
  {
    id: 'wyrmspan',
    name: 'Wyrmspan',
    color: '#831843',
    color2: '#500724',
    icon: 'dragon',
    scoringType: 'points',
    minPlayers: 1,
    maxPlayers: 5,
    defaultDuration: 90,
    extraType: 'wyrmspan',
    playModes: ['Multijugador', 'Solitario (Automa)'],
    quickCalc: 'wyrmspan',
    tagline: 'Cuevas y dragones',
  },
  {
    id: 'splendor_duel',
    name: 'Splendor Duel',
    color: '#2563EB',
    color2: '#1E3A8A',
    icon: 'gem',
    scoringType: 'points',
    minPlayers: 2,
    maxPlayers: 2,
    defaultDuration: 30,
    extraType: 'splendor',
    winModeLabel: 'Condición de victoria',
    winModes: ['20 puntos', '10 coronas', '10 de un color'],
    tagline: 'Duelo de gemas y coronas',
  },
  {
    id: 'terraforming_mars',
    name: 'Terraforming Mars',
    color: '#B4451F',
    color2: '#7A2A10',
    icon: 'planet',
    scoringType: 'points',
    minPlayers: 1,
    maxPlayers: 5,
    defaultDuration: 120,
    extraType: 'tfm',
    playModes: ['Multijugador', 'Solitario'],
    quickCalc: 'tfm',
    tagline: 'Corporaciones en Marte',
  },
  {
    id: 'harmonies',
    name: 'Harmonies',
    color: '#1F6E43',
    color2: '#12462A',
    icon: 'hex',
    scoringType: 'points',
    minPlayers: 1,
    maxPlayers: 4,
    defaultDuration: 30,
    extraType: 'harmonies',
    playModes: ['Multijugador', 'Solitario'],
    quickCalc: 'harmonies',
    tagline: 'Paisajes y hábitats',
  },
  {
    id: 'lotr_duel',
    name: 'Lord of the Rings: Duel',
    color: '#8A7336',
    color2: '#54451E',
    icon: 'ring',
    scoringType: 'winner_only',
    minPlayers: 2,
    maxPlayers: 2,
    defaultDuration: 30,
    extraType: 'lotr_duel',
    winModeLabel: 'Condición de victoria',
    winModes: ['Anillo / Monte', '6 Razas', '7 Regiones', 'Dominio'],
    tagline: 'Duelo por la Tierra Media',
  },
  {
    id: 'lotr_battle',
    name: 'Lord of the Rings: Battle for Middle-earth',
    color: '#4D6B1E',
    color2: '#2A3D0E',
    icon: 'sword',
    scoringType: 'points',
    minPlayers: 2,
    maxPlayers: 4,
    defaultDuration: 45,
    extraType: 'none',
    tagline: 'Derrota villanos y suma puntos',
  },
  {
    id: 'jaipur',
    name: 'Jaipur',
    color: '#EAB308',
    color2: '#9A6E00',
    icon: 'camel',
    scoringType: 'points',
    minPlayers: 2,
    maxPlayers: 2,
    defaultDuration: 25,
    extraType: 'none',
    winModeLabel: 'Forma de victoria',
    winModes: ['2–0 Sellos', '2–1 Sellos', 'Por puntos'],
    allowCustomWinMode: true,
    tagline: 'Comercio y sellos del Maharajá',
  },
  {
    id: 'unstable_unicorns',
    name: 'Unstable Unicorns',
    color: '#D946EF',
    color2: '#86198F',
    icon: 'unicorn',
    scoringType: 'winner_only',
    minPlayers: 2,
    maxPlayers: 8,
    defaultDuration: 30,
    extraType: 'none',
    winModeLabel: 'Forma de victoria',
    winModes: ['7 unicornios', '6 unicornios (6+ jug.)', 'Fin de mazo', 'Por letras'],
    allowCustomWinMode: true,
    tagline: 'Construye tu establo de unicornios',
  },
  {
    id: 'oceanos_de_papel',
    name: 'Sea Salt & Paper',
    color: '#035388',
    color2: '#083354',
    icon: 'origami',
    scoringType: 'points',
    minPlayers: 2,
    maxPlayers: 4,
    defaultDuration: 25,
    extraType: 'none',
    winModeLabel: 'Objetivo / Victoria',
    winModes: ['40 puntos', '35 puntos', '30 puntos', '4 Sirenas'],
    allowCustomWinMode: true,
    quickCalc: 'ssp',
    tagline: 'Origami, combos y sirenas',
  },
  {
    id: 'last_bullet',
    name: 'Last Bullet',
    color: '#5C3317',
    color2: '#331A0B',
    icon: 'revolver',
    scoringType: 'winner_only',
    minPlayers: 1,
    maxPlayers: 5,
    defaultDuration: 20,
    extraType: 'last_bullet',
    playModes: ['PvP', 'Cooperativo', 'Solitario'],
    tagline: 'PvP (2–5 jug.), cooperativo o solitario',
  },
  {
    id: 'splendor_marvel',
    name: 'Splendor Marvel',
    color: '#DC2626',
    color2: '#991B1B',
    icon: 'gauntlet',
    scoringType: 'points',
    minPlayers: 2,
    maxPlayers: 4,
    defaultDuration: 30,
    extraType: 'none',
    winModeLabel: 'Forma de victoria',
    winModes: ['16+ pts (Guantelete)', 'Desempate Vengadores', 'Desempate cartas'],
    allowCustomWinMode: true,
    tagline: 'Reúne las Gemas del Infinito',
  },
  {
    id: 'azul_duel',
    name: 'Azul Duel',
    color: '#1D2F6F',
    color2: '#111C45',
    icon: 'tile',
    scoringType: 'points',
    minPlayers: 2,
    maxPlayers: 2,
    defaultDuration: 45,
    extraType: 'none',
    winModeLabel: 'Forma de victoria',
    winModes: ['Por puntos', 'Desempate (bonos)'],
    allowCustomWinMode: true,
    tagline: 'Azulejos y cúpulas para 2',
  },
  {
    id: 'ttr_europa',
    name: 'Ticket to Ride: Europa',
    color: '#C27803',
    color2: '#7D4B00',
    icon: 'train',
    scoringType: 'points',
    minPlayers: 2,
    maxPlayers: 5,
    defaultDuration: 45,
    extraType: 'none',
    quickCalc: 'ttr',
    tagline: 'Rutas ferroviarias por Europa',
  },
  {
    id: 'monopoly_deal',
    name: 'Monopoly Deal',
    color: '#10B981',
    color2: '#047857',
    icon: 'deal',
    scoringType: 'winner_only',
    minPlayers: 2,
    maxPlayers: 5,
    defaultDuration: 15,
    extraType: 'none',
    winModeLabel: 'Forma de victoria',
    winModes: ['3 sets', '4 sets', '5 sets'],
    allowCustomWinMode: true,
    tagline: 'Sets completos de propiedades',
  },
  {
    id: 'skull_king',
    name: 'Skull King',
    color: '#334155',
    color2: '#0F172A',
    icon: 'skull',
    scoringType: 'points',
    minPlayers: 2,
    maxPlayers: 8,
    defaultDuration: 30,
    extraType: 'none',
    quickCalc: 'skullking',
    tagline: 'Bazas y apuestas · 10 rondas',
  },
  {
    id: 'faraway',
    name: 'Faraway',
    color: '#5EA2F5',
    color2: '#2563EB',
    icon: 'compass',
    scoringType: 'points',
    minPlayers: 2,
    maxPlayers: 6,
    defaultDuration: 25,
    extraType: 'none',
    quickCalc: 'faraway',
    tagline: 'Draft y puntuación inversa',
  },
  {
    id: 'trio',
    name: 'Trío',
    color: '#06B6D4',
    color2: '#0E7490',
    icon: 'trio_cards',
    scoringType: 'winner_only',
    minPlayers: 3,
    maxPlayers: 6,
    defaultDuration: 15,
    extraType: 'trio',
    winModeLabel: 'Cómo se ganó',
    winModes: ['3 Tríos', 'Trío de Sietes', '2 Tríos conectados'],
    allowCustomWinMode: true,
    tagline: 'Deducción de tríos',
  },
  {
    id: 'virus',
    name: 'Virus!',
    color: '#84CC16',
    color2: '#4D7C0F',
    icon: 'virus',
    scoringType: 'winner_only',
    minPlayers: 2,
    maxPlayers: 6,
    defaultDuration: 15,
    extraType: 'none',
    winModeLabel: 'Forma de victoria',
    winModes: ['4 órganos', '5 órganos', '6 órganos'],
    allowCustomWinMode: true,
    tagline: 'Cuerpo sano sin virus',
  },
  {
    id: 'odin',
    name: 'Odín',
    color: '#4338CA',
    color2: '#281F85',
    icon: 'helmet',
    scoringType: 'points',
    lowestWins: true,
    minPlayers: 2,
    maxPlayers: 6,
    defaultDuration: 15,
    extraType: 'none',
    quickCalc: 'odin',
    tagline: 'Escalada · menos puntos gana',
  },
  {
    id: 'got_five',
    name: 'Got Five!',
    color: '#DB2777',
    color2: '#831843',
    icon: 'gotfive',
    scoringType: 'winner_only',
    minPlayers: 2,
    maxPlayers: 5,
    defaultDuration: 20,
    extraType: 'none',
    winModeLabel: 'Forma de victoria',
    winModes: ['¡Got Five!', 'Último en pie'],
    allowCustomWinMode: true,
    tagline: 'Deducción de 5 números',
  },
  {
    id: 'the_mind',
    name: 'The Mind',
    color: '#0F766E',
    color2: '#115E59',
    icon: 'mind',
    scoringType: 'coop',
    minPlayers: 2,
    maxPlayers: 4,
    defaultDuration: 15,
    extraType: 'themind',
    tagline: 'Cooperativo en silencio',
  },
  {
    id: 'pandemic',
    name: 'Pandemic',
    color: '#0369A1',
    color2: '#0C4A6E',
    icon: 'biohazard',
    scoringType: 'coop',
    minPlayers: 2,
    maxPlayers: 4,
    defaultDuration: 45,
    extraType: 'pandemic',
    playModeLabel: 'Dificultad',
    playModes: ['4 Epidemias', '5 Epidemias', '6 Epidemias'],
    tagline: 'Cooperativo contra epidemias',
  },
  {
    id: 'sky_team',
    name: 'Sky Team',
    color: '#0284C7',
    color2: '#1E3A8A',
    icon: 'cockpit',
    scoringType: 'coop',
    minPlayers: 2,
    maxPlayers: 2,
    defaultDuration: 20,
    extraType: 'sky_team',
    playModeLabel: 'Aeropuerto',
    playModes: ['Verde', 'Amarillo', 'Rojo', 'Negro'],
    tagline: 'Aterrizaje cooperativo a 2',
  },
  {
    id: 'flip_7',
    name: 'Flip 7',
    color: '#9333EA',
    color2: '#581C87',
    icon: 'flip7',
    scoringType: 'points',
    minPlayers: 2,
    maxPlayers: 8,
    defaultDuration: 20,
    extraType: 'none',
    winModeLabel: 'Objetivo de puntos',
    winModes: ['200 puntos', '150 puntos', '300 puntos'],
    allowCustomWinMode: true,
    quickCalc: 'flip7',
    tagline: 'Tienta la suerte hasta 200',
  },
  {
    id: 'sleeping_queens',
    name: 'Sleeping Queens',
    color: '#F472B6',
    color2: '#BE185D',
    icon: 'queen_moon',
    scoringType: 'points',
    minPlayers: 2,
    maxPlayers: 5,
    defaultDuration: 20,
    extraType: 'none',
    winModeLabel: 'Forma de victoria',
    winModes: ['50 puntos', '5 reinas', '40 puntos', '4 reinas', '12 Reinas (pts)'],
    allowCustomWinMode: true,
    tagline: 'Despierta reinas y suma puntos',
  },
  {
    id: 'exploding_kittens',
    name: 'Exploding Kittens',
    color: '#F97316',
    color2: '#C2410C',
    icon: 'cat',
    scoringType: 'winner_only',
    minPlayers: 2,
    maxPlayers: 10,
    defaultDuration: 15,
    extraType: 'none',
    tagline: 'Último superviviente',
  },
  {
    id: 'sushi_go',
    name: 'Sushi Go!',
    color: '#FB7185',
    color2: '#BE123C',
    icon: 'sushi',
    scoringType: 'points',
    minPlayers: 2,
    maxPlayers: 5,
    defaultDuration: 15,
    extraType: 'none',
    quickCalc: 'sushigo',
    tagline: 'Draft de 3 rondas',
  },
  {
    id: 'propolis',
    name: 'Propolis',
    shortCode: 'PRP',
    color: '#D97706',
    color2: '#92400E',
    icon: 'bee',
    scoringType: 'points',
    weight: 'medium',
    minPlayers: 1,
    maxPlayers: 4,
    defaultDuration: 30,
    extraType: 'none',
    playModes: ['Multijugador', 'Solitario'],
    quickCalc: 'propolis',
    tagline: 'Colmenas, polen y colocación',
  },
  {
    id: 'claim',
    name: 'Claim',
    shortCode: 'CLM',
    color: '#1D4ED8',
    color2: '#172554',
    icon: 'factions',
    scoringType: 'winner_only',
    weight: 'light',
    minPlayers: 2,
    maxPlayers: 2,
    defaultDuration: 25,
    extraType: 'none',
    winModeLabel: 'Facciones ganadas',
    winModes: ['3 facciones', '4 facciones', '5 facciones', 'Desempate'],
    allowCustomWinMode: true,
    tagline: 'Bazas en dos fases a 2',
  },
  {
    id: 'the_crew',
    name: 'The Crew',
    shortCode: 'CRW',
    color: '#1E3A8A',
    color2: '#0F172A',
    icon: 'rocket',
    scoringType: 'coop',
    weight: 'medium',
    minPlayers: 2,
    maxPlayers: 5,
    defaultDuration: 20,
    extraType: 'the_crew',
    tagline: 'Bazas cooperativas en el espacio',
  },
  {
    id: 'traitors_on_board',
    name: 'Traitors on Board',
    shortCode: 'TOB',
    color: '#991B1B',
    color2: '#450A0A',
    icon: 'ship',
    scoringType: 'winner_only',
    allowMultiWinner: true,
    weight: 'light',
    minPlayers: 3,
    maxPlayers: 8,
    defaultDuration: 25,
    extraType: 'none',
    winModeLabel: 'Bando ganador',
    winModes: ['Piratas', 'Amotinados'],
    allowCustomWinMode: true,
    tagline: 'Piratas, tesoros y traidores ocultos',
  },
  {
    id: 'take_time',
    name: 'Take Time',
    shortCode: 'TT',
    color: '#1E3A5F',
    color2: '#0F1F38',
    icon: 'clock',
    scoringType: 'coop',
    weight: 'light',
    minPlayers: 2,
    maxPlayers: 4,
    defaultDuration: 30,
    extraType: 'take_time',
    tagline: 'Relojes cooperativos en silencio',
  },
  {
    id: 'flamecraft',
    name: 'Flamecraft',
    shortCode: 'FLM',
    color: '#E05A2B',
    color2: '#8C2318',
    icon: 'flame',
    scoringType: 'points',
    weight: 'medium',
    minPlayers: 1,
    maxPlayers: 5,
    defaultDuration: 60,
    extraType: 'none',
    playModes: ['Multijugador', 'Solitario'],
    quickCalc: 'flamecraft',
    tagline: 'Dragones artesanos, tiendas y encantamientos',
  },
  {
    id: 'castle_combo',
    name: 'Castle Combo',
    shortCode: 'CMB',
    color: '#1D4ED8',
    color2: '#B45309',
    icon: 'castle',
    scoringType: 'points',
    weight: 'light',
    minPlayers: 2,
    maxPlayers: 5,
    defaultDuration: 25,
    extraType: 'none',
    quickCalc: 'castlecombo',
    tagline: 'Cuadrícula 3×3, Castillo y Aldea, llaves y combos',
  },
  {
    id: 'fliptoons',
    name: 'Fliptoons',
    shortCode: 'FLT',
    color: '#DC2626',
    color2: '#F59E0B',
    icon: 'cartoon',
    scoringType: 'points',
    weight: 'light',
    minPlayers: 1,
    maxPlayers: 4,
    defaultDuration: 25,
    extraType: 'none',
    playModes: ['Multijugador', 'Solitario'],
    tagline: 'Deckbuilding cartoon 3×2 · Fama y combos en simultáneo',
  },
  {
    id: 'ext_uno_flip',
    name: 'UNO Flip!',
    shortCode: 'UNF',
    color: '#7E22CE',
    color2: '#0891B2',
    icon: 'unoflip',
    scoringType: 'winner_only',
    weight: 'light',
    minPlayers: 2,
    maxPlayers: 10,
    defaultDuration: 20,
    extraType: 'none',
    external: true,
    ownerName: '',
    winModeLabel: 'Lado final',
    winModes: ['Lado Claro', 'Lado Oscuro'],
    allowCustomWinMode: true,
    tagline: 'Cartas de doble cara · Claro y Oscuro',
  },
  {
    id: 'ext_demo_crazy',
    name: 'Demo Crazy',
    shortCode: 'DMC',
    color: '#EA580C',
    color2: '#9A3412',
    icon: 'ballot',
    scoringType: 'points',
    weight: 'light',
    minPlayers: 2,
    maxPlayers: 8,
    defaultDuration: 25,
    extraType: 'none',
    external: true,
    ownerName: '',
    tagline: 'Party caótico de leyes y votaciones',
  },
  {
    id: 'ext_monopoly_cheaters',
    name: 'Monopoly Cheaters',
    shortCode: 'MCH',
    color: '#B91C1C',
    color2: '#1E293B',
    icon: 'handcuffs',
    scoringType: 'winner_only',
    weight: 'light',
    minPlayers: 2,
    maxPlayers: 6,
    defaultDuration: 45,
    extraType: 'none',
    external: true,
    ownerName: '',
    tagline: 'Edición Tramposos · haz trampa sin que te pillen',
  },
];

const LEGACY_GAME_COLORS_V1 = {
  wyrmspan: '#9B2C4E',
  terraforming_mars: '#C84B31',
  harmonies: '#2E7D4F',
  lotr_duel: '#B45309',
  lotr_battle: '#3F6212',
  jaipur: '#D97706',
  unstable_unicorns: '#A21CAF',
  oceanos_de_papel: '#0369A1',
  last_bullet: '#991B1B',
  splendor_marvel: '#B91C1C',
  azul_duel: '#1D4ED8',
  ttr_europa: '#D97706',
  monopoly_deal: '#15803D',
  skull_king: '#1E293B',
  faraway: '#0284C7',
  trio: '#0891B2',
  virus: '#16A34A',
  odin: '#4F46E5',
  the_mind: '#0D9488',
  pandemic: '#0369A1',
  sky_team: '#0284C7',
  flip_7: '#7C3AED',
  sleeping_queens: '#EC4899',
  exploding_kittens: '#EA580C',
  sushi_go: '#E11D48',
  propolis: '#D97706',
  claim: '#1D4ED8',
};

function migrateGamePaletteColors(gameList) {
  if (!Array.isArray(gameList)) return false;
  let changed = false;
  gameList.forEach((g) => {
    if (!g || !g.id) return;
    const def = DEFAULT_GAMES.find((d) => d.id === g.id);
    if (!def) return;
    const legacyHex = LEGACY_GAME_COLORS_V1[g.id];
    const curColor = String(g.color || '').trim().toLowerCase();
    if (!curColor || (legacyHex && curColor === legacyHex.toLowerCase())) {
      if (curColor !== def.color.toLowerCase() || String(g.color2 || '').trim().toLowerCase() !== (def.color2 || '').toLowerCase()) {
        g.color = def.color;
        g.color2 = def.color2;
        changed = true;
      }
    }
  });
  return changed;
}

const LEGACY_RULES_NOTES_V1 = {
  wyrmspan: '• Setup: 3 monedas, 1 huevo, 3 cartas de dragón y 3 de cueva (conserva 4 en total pagando el resto en recursos/cartas).\n• 4 rondas; al pasar ya no actúas hasta la siguiente ronda.\n• Desempate: más monedas > más recursos > más cartas en mano.',
  splendor_duel: '• 3 victorias inmediatas: 20 pts, 10 coronas o 10 pts de un mismo color.\n• Rellenar el tablero otorga 1 privilegio al rival.\n• Nunca puedes tener más de 10 gemas al final de tu turno.',
  terraforming_mars: '• Inicio: VT 20 (14 en solitario). En estándar compras cartas iniciales a 3 M€ c/u.\n• Hitos: 8 M€ (máx. 3 entre todos). Recompensas: 8 / 14 / 20 M€.\n• Fin al completar 14% O₂, +8 °C y 9 océanos (+ última fase de vegetación).\n• Desempate: más M€.',
  harmonies: '• 2 jug: quita 2 cartas de cada color si quieres partidas más tensas; bolsa estándar.\n• Fin: bolsa vacía o ≤2 espacios libres en algún tablero (se igualan turnos).\n• Desempate: más cubos de animal colocados.',
  lotr_duel: '• 3 victorias inmediatas: completar el Camino del Anillo, reunir 6 Pueblos distintos o controlar las 7 Regiones.\n• Si termina el Capítulo 3 sin victoria directa, gana quien controle más Regiones.',
  lotr_battle: '• Juego de cartas: derrota villanos para ir acumulando puntos.\n• Al final de la partida gana quien sume más puntos de victoria.',
  jaipur: '• Setup: 5 cartas por jugador; 3 camellos en el centro + 2 cartas del mazo.\n• Los camellos van a tu rebaño y no cuentan para el límite de mano (7).\n• Fin de ronda: 3 pilas vacías o mazo agotado. Al mejor de 3 Sellos.\n• Desempate de ronda: más fichas de bonificación > más fichas de mercancía.',
  unstable_unicorns: '• 2 jugadores: retira las cartas marcadas para 2p y gana el primero en reunir 7 unicornios.\n• 3–5 jugadores: 7 unicornios. 6–8 jugadores: 6 unicornios.\n• Límite de mano: 7 cartas al final de tu turno.',
  oceanos_de_papel: '• Objetivo estándar: 40 pts (2 jug.), 35 pts (3 jug.), 30 pts (4 jug.).\n• 4 Sirenas = victoria inmediata.\n• Puedes anunciar "Basta" o "Última oportunidad" a partir de 7 pts en mesa + mano.',
  last_bullet: '• Admite modo PvP (2–5 jug.), Cooperativo y Solitario.\n• Recuerda seleccionar el modo arriba antes de guardar para que cuente en tus estadísticas PvP o Coop.',
  splendor_marvel: '• Fin de partida al llegar a 16+ pts teniendo al menos 1 carta de cada color y la ficha verde (Gema del Tiempo) para reclamar el Guantelete.\n• Desempate: ficha de Vengadores > menos cartas compradas.',
  azul_duel: '• Duelo para 2 con cúpulas, fichas de bonificación y ronda de 5 fases.\n• Recuerda que losetas sobrantes caen al suelo y restan puntos.\n• Desempate: más fichas de bonificación completadas.',
  ttr_europa: '• Setup: 45 vagones, 3 estaciones, 4 cartas de vagón, 1 billete largo + 3 normales (quédate mínimo 2).\n• Cada estación sin usar vale +4 pts; ruta continua más larga = +10 pts.\n• Desempate: más billetes completados > más estaciones sin usar > Expreso Europeo.',
  monopoly_deal: '• Setup: 5 cartas. En tu turno roba 2 y juega hasta 3 cartas.\n• Límite de mano: 7 cartas al terminar tu turno.\n• Gana el primero con 3 grupos completos de propiedades de distinto color.',
  skull_king: '• 10 rondas (de 1 a 10 cartas). Jerarquía: Sirena > Skull King > Piratas > Sirena.\n• Acertar apuesta: +20/baza (+bonus). Cero acertado: +10×ronda. Fallo: −10 por diferencia.',
  faraway: '• Mano constante de 3 cartas; se juegan 8 regiones de izquierda a derecha.\n• Si juegas un número mayor que el anterior, robas Santuario(s).\n• Puntuación inversa: voltea todas y revela de la 8 a la 1.',
  trio: '• Reparto: 3p = 9 cartas (9 mesa), 4p = 7 (8 mesa), 5p = 6 (6 mesa), 6p = 5 (6 mesa). Ordena tu mano de menor a mayor.\n• Victoria: 3 tríos o el trío de 7s (o 2 tríos conectados en modo picante).',
  virus: '• Mano siempre de 3 cartas. En tu turno juega 1 carta o descarta las que quieras y vuelve a robar hasta 3.\n• Gana el primero con 4 órganos sanos de distinto color (o 5/6 con expansiones).',
  odin: '• 9 cartas por jugador. Juega igual o +1 carta que la jugada anterior superando su valor numérico (mismo color o mismo número).\n• Al acabar una ronda: +1 pt por carta en mano. Fin al llegar a 15+ pts · gana el MENOR puntaje.',
  got_five: '• Deducción rápida de los 5 números secretos.\n• Marca con la corona al jugador que consiga resolver o imponerse primero.',
  the_mind: '• Niveles objetivo: 12 (2 jug.), 10 (3 jug.), 8 (4 jug.).\n• Sin hablar ni hacer gestos: jugad las cartas de menor a mayor.\n• Todos pueden proponer usar un Shuriken levantando la mano.',
  flip_7: '• Si robas un número que ya tienes delante haces Bust (0 pts en la ronda).\n• 7 números distintos = fin instantáneo de ronda y +15 pts extra.\n• El ×2 multiplica solo tus cartas de número antes de sumar modificadores (+2..+10). Objetivo: 200 pts.',
  sleeping_queens: '• 2–3 jugadores: gana quien despierte 5 reinas o sume 50 pts.\n• 4–5 jugadores: 4 reinas o 40 pts.\n• Recuerda que la Reina Rosa y la Reina Gato/Perro tienen restricciones entre sí.',
  exploding_kittens: '• Setup: 7 cartas + 1 Desactivación (Defuse) por jugador; mete (N−1) bombas en el mazo.\n• Puedes jugar tantas cartas de acción como quieras antes de robar 1 carta al final de tu turno.',
  sushi_go: '• 3 rondas. Reparto: 2p = 10 cartas, 3p = 9, 4p = 8, 5p = 7.\n• Wasabi multiplica ×3 el siguiente Nigiri que coloques encima.\n• Pudines se puntúan al final (+6 al mayor; −6 al menor solo con 3+ jugadores).',
};

const DEFAULT_RULES_NOTES = {
  wyrmspan: [
    '• Setup: 6 monedas, 1 huevo, 3 cartas de dragón y 3 de cueva (quédate 4 en total) y elige 3 recursos cualesquiera. Coloca 1 objetivo público por ronda (4 rondas).',
    '• Turno: 1 acción: Excavar cueva (1 moneda + coste), Atraer dragón (1 moneda + recursos/huevos) o Explorar cueva (1 moneda; el 2.º uso cuesta +1 huevo y el 3.º +2 huevos; máx. 3 exploraciones por cueva/ronda).',
    '• Claves: Al pasar ya no actúas hasta la nueva ronda (recibes 6 monedas y 1 huevo cada ronda). Límite al fin de turno: máx. 9 recursos y 9 cartas.',
    '• Fin y Puntos: Tras la 4.ª ronda suma Gremio, dragones, habilidades de fin, objetivos, huevos (1), almacenados (1), solapadas (1), monedas (1) y cada 4 recursos sobrantes (1).',
    '• Desempate: Más monedas > más recursos sobrantes > más cartas en mano.',
  ].join('\n'),
  splendor_duel: [
    '• Setup: Tablero 5×5 con 25 gemas en espiral, 3 filas de cartas (Niveles 1–3), 4 cartas reales y 3 privilegios. El 2.º jugador empieza con 1 privilegio.',
    '• Turno: Opcional antes de actuar: gastar privilegios (1 gema no oro c/u) o rellenar tablero (el rival gana 1 privilegio). Luego 1 acción: tomar hasta 3 gemas en línea sin oro (3 iguales o 2 perlas dan 1 privilegio al rival), comprar carta o reservar 1 carta + 1 oro.',
    '• Claves: Con 3 y 6 coronas eliges 1 carta real. Máximo 3 cartas reservadas y 10 gemas al terminar tu turno.',
    '• Victoria inmediata: Terminar tu turno con 20+ puntos, 10+ coronas o 10+ puntos en cartas de un mismo color.',
  ].join('\n'),
  terraforming_mars: [
    '• Setup: VT en 20 (14 en solitario). Eliges 1 de 2 corporaciones y compras las que quieras de tus 10 cartas iniciales a 3 M€ c/u.',
    '• Generación: 1) Orden de turno. 2) Investigación (robas 4 cartas, compras a 3 M€). 3) Acciones (1–2 por turno hasta que todos pasen). 4) Producción (energía sobrante pasa a calor y cobras VT + producción).',
    '• Claves: Hitos cuestan 8 M€ (+5 pts, máx. 3). Recompensas cuestan 8 / 14 / 20 M€ (+5 al 1.º, +2 al 2.º, máx. 3). 8 plantas = vegetación; 8 calor = +1 temperatura.',
    '• Fin y Desempate: Al completar 14 % O₂, +8 °C y 9 océanos (+ última fase de vegetación). Suma VT, hitos, recompensas, vegetaciones, ciudades (1 pt por vegetación adyacente) y cartas. Desempate: más M€.',
  ].join('\n'),
  harmonies: [
    '• Setup: Tablero en Cara A (Río) o Cara B (Islas), 3 fichas en cada espacio central y 5 cartas de animal visibles.',
    '• Turno: 1) Obligatorio: coge 3 fichas de un espacio y colócalas respetando alturas (Árbol: 0–2 marrones + verde; Montaña: 1–3 grises; Edificio: base gris/marrón/roja + roja). 2) Opcional: coger 1 carta de animal (máx. 4 activas) y colocar cubos en patrones completados.',
    '• Puntuación: Árboles (1/3/7), Montañas (1/3/7 solo si tocan otra montaña), Campos (5 pts por grupo de 2+ amarillas), Edificios (5 pts si tocan 3+ colores), Agua (Río: 2/5/8/11/15/+4; Islas: 5 c/u), Animales y Espíritu.',
    '• Fin y Desempate: Bolsa vacía o alguien queda con ≤2 espacios libres (se igualan turnos). Desempate: más cubos de animal colocados.',
  ].join('\n'),
  lotr_duel: [
    '• Setup: Comunidad vs Sauron. Prepara la Carrera del Anillo, las 7 Regiones con unidades iniciales, monedas iniciales, 3 losetas de Lugar y la pirámide del Capítulo 1.',
    '• Turno: Toma una carta descubierta de la pirámide (cómprala pagando recursos/monedas o descártala para ganar monedas según el capítulo) o adquiere una loseta de Lugar disponible.',
    '• Claves: Al reunir símbolos de una misma raza desbloqueas fichas de Alianza. En regiones con unidades de ambos bandos, estas se eliminan 1 a 1.',
    '• Victoria inmediata: Completar la Carrera del Anillo, reunir 6 Razas distintas o controlar/tener presencia en las 7 Regiones.',
    '• Fin del Capítulo 3: Si nadie logra victoria directa, gana quien tenga Mayoría de Regiones.',
  ].join('\n'),
  lotr_battle: [
    '• Setup: Prepara el mazo de aventura y villanos y reparte la mano inicial de héroes y cartas de acción a cada jugador.',
    '• Turno: Juega cartas de tu mano para infligir daño a los villanos activos, activar efectos de apoyo o preparar combos de ataque.',
    '• Claves: Quien asesta el golpe definitivo captura la carta de villano y suma sus puntos de victoria; mide bien cuándo atacar para no dejar el remate servido al rival.',
    '• Fin y Victoria: Al derrotar al villano final o agotarse el mazo de enemigos, cada jugador suma los puntos de sus villanos derrotados. Gana quien obtenga más puntos.',
  ].join('\n'),
  jaipur: [
    '• Setup: 3 camellos + 2 cartas del mazo en el mercado central; 5 cartas por jugador (los camellos bajan a tu rebaño). Ordena las pilas de mercancía de mayor a menor y las bonificaciones (3, 4 y 5 cartas).',
    '• Turno: Toma cartas (1 mercancía, todos los camellos del mercado o intercambia 2+ cartas sin pasar de 7 en mano) O vende 1 tipo de mercancía (oro, plata y diamantes exigen mínimo 2 cartas) cobrando sus fichas + bono si vendes 3, 4 o 5.',
    '• Claves: Los camellos del rebaño NO cuentan para el límite de 7 cartas en mano. Mayor rebaño al final de la ronda suma la ficha de +5 pts.',
    '• Fin y Desempate: Ronda acaba con 3 pilas vacías o mazo agotado. Al mejor de 3 Sellos (2 rondas). Desempate de ronda: más fichas de bonificación > más fichas de mercancía.',
  ].join('\n'),
  unstable_unicorns: [
    '• Setup: En 2 jugadores retira las cartas marcadas para "2P". Todos empiezan con 1 Unicornio Bebé en su Establo y 5 cartas en mano.',
    '• Turno (4 fases): 1) Inicio de turno (efectos de tu Establo). 2) Roba 1 carta. 3) Acción: juega 1 carta de tu mano O roba otra carta. 4) Fin de turno: descarta hasta tener máximo 7 cartas.',
    '• Claves: Las cartas "Relincho" (Neigh) se juegan en cualquier momento para anular una carta rival (pueden encadenarse). Las Desventajas suelen jugarse en Establos enemigos.',
    '• Victoria: Primer jugador con 7 unicornios (2–5 jug.) o 6 (6–8 jug.). Si se agota el mazo gana quien tenga más unicornios; en empate, gana quien sume más letras en los nombres de sus unicornios (si persiste, pierden todos).',
  ].join('\n'),
  oceanos_de_papel: [
    '• Setup: Baraja el mazo y voltea 2 cartas formando las 2 pilas de descarte; todos empiezan sin cartas en mano.',
    '• Turno: 1) Roba 2 cartas del mazo (te quedas 1 y descartas 1 en cualquier pila) O coge la superior de un descarte. 2) Opcional: baja parejas dúo (Cangrejos, Barcos, Peces o Tiburón+Nadador) para activar su poder (+1 pt c/u).',
    '• Fin de ronda: Con 7+ puntos (mano + mesa) puedes decir "STOP" (todos puntúan ya) o "ÚLTIMA OPORTUNIDAD" (los rivales juegan 1 turno; si sigues liderando cobras tus puntos + bonus de tu color mayoritario y ellos solo su bonus; si te superan, tú solo cobras tu bonus).',
    '• Victoria: Suma parejas, colecciones, multiplicadores y Sirenas (1 pt por carta de tu color mayoritario por cada Sirena; 4 Sirenas = victoria instantánea). Meta: 40 pts (2p), 35 pts (3p), 30 pts (4p).',
  ].join('\n'),
  last_bullet: [
    '• Modos: Admite PvP (2–5 jugadores), Cooperativo y Solitario; selecciona el modo arriba antes de guardar para separarlo en tus estadísticas.',
    '• Turno: Gestiona tus disparos, defensas, habilidades y recargas vigilando siempre las balas restantes del cargador para no quedar vendido.',
    '• Claves: Coordina el orden de acciones y guarda tus recursos defensivos para los turnos críticos de impacto.',
    '• Victoria: En PvP gana el último jugador en pie; en Cooperativo/Solitario ganáis al completar el objetivo antes de quedaros sin vidas ni munición.',
  ].join('\n'),
  splendor_marvel: [
    '• Setup: 4 cartas de cada nivel (1–3), losetas de Lugar según jugadores, loseta de Vengadores Unidos (+3 pts) y Guantelete. Fichas: 4 por color (2p), 5 (3p) o 7 (4p), más 5 grises y 1 verde (Gema del Tiempo).',
    '• Turno (1 acción): Tomar 3 fichas distintas, tomar 2 del mismo color (si quedan 4+), reservar 1 carta + 1 ficha gris (máx. 3 reservadas) o reclutar 1 personaje pagando con fichas y descuentos permanentes.',
    '• Claves: Máximo 10 fichas al acabar tu turno. Con 3+ iconos de Vengadores tomas la loseta (+3 pts), pero puede robártela quien te supere. Solo reclutar una carta de Nivel 3 otorga la ficha verde.',
    '• Fin y Desempate: Quien llegue a 16+ pts teniendo 1 carta de cada color y la ficha verde reclama el Guantelete (se igualan turnos). Desempate: loseta de Vengadores > menos cartas reclutadas.',
  ].join('\n'),
  azul_duel: [
    '• Setup: Tablero personal de cúpula, fichas de bonificación disponibles y pilas de discos/ofertas preparadas para 5 rondas.',
    '• Ronda: 1) Colocación de losetas de cúpula (boca arriba o apiladas para controlar la oferta). 2) Draft de fichas de color hacia tus líneas de patrón (1 color por línea; las sobrantes caen al suelo y restan puntos).',
    '• Claves: Al llenar una fila trasladas 1 ficha a tu cúpula puntuando por adyacencias verticales y horizontales. Completa los objetivos de tus fichas de bonificación para rematar la puntuación.',
    '• Fin y Desempate: Termina tras la 5.ª ronda sumando bonificaciones finales. Desempate: más fichas de bonificación completadas.',
  ].join('\n'),
  ttr_europa: [
    '• Setup: 45 vagones, 3 estaciones, 4 cartas de vagón, 1 billete largo y 3 normales (quédate mínimo 2; puedes descartar el largo). 5 cartas de vagón boca arriba.',
    '• Turno (1 acción): Robar 2 cartas (1 locomotora visible cuenta como tus 2 robos; 3 locomotoras visibles renuevan el mercado), cubrir 1 recorrido (en túneles revela 3 cartas del mazo y paga 1 extra por coincidencia), robar 3 billetes (quédate ≥1) o poner 1 estación (1/2/3 cartas iguales).',
    '• Claves: En 2–3 jugadores solo se usa una vía en rutas dobles. Cada estación sin usar vale +4 pts.',
    '• Fin y Desempate: Al quedar ≤2 vagones, todos juegan 1 último turno. Suma recorridos (1/2/4/7/15/21), billetes (+/−), estaciones (+4) y Expreso Europeo (+10). Desempate: más billetes completados > más estaciones sin usar.',
  ].join('\n'),
  monopoly_deal: [
    '• Setup: Reparte 5 cartas a cada jugador y deja el mazo en el centro.',
    '• Turno: Roba 2 cartas (5 si empiezas el turno sin cartas) y juega hasta 3 cartas en cualquier orden: dinero/acciones a tu Banco, propiedades a tu mesa o Acciones al centro.',
    '• Claves: Máximo 7 cartas en mano al terminar el turno. Nunca se devuelve cambio al pagar deudas y las cartas del Banco no vuelven a la mano. Reorganizar comodines en tu turno es gratis. "Di que no" anula cualquier acción contra ti.',
    '• Victoria: Gana al instante el primer jugador con 3 grupos completos de propiedades de colores distintos.',
  ].join('\n'),
  skull_king: [
    '• Setup: 10 rondas (mazo clásico 1–13 por palo); en la ronda N se reparten N cartas a cada jugador.',
    '• Ronda: 1) Apuesta simultánea de cuántas bazas ganarás (0 a N). 2) Juego de bazas siguiendo el palo inicial (verde, morado, amarillo o negro/triunfo); las cartas especiales pueden jugarse en cualquier momento.',
    '• Jerarquía: Escape (pierde) < Colores (1–13) < Negro triunfo (1–13) < Piratas / Sirenas / Skull King. Triángulo: Pirata vence a Sirena, Skull King vence a Pirata (+30 bonus) y Sirena vence al Skull King (+50 bonus).',
    '• Puntuación: Acertar (>0): +20/baza + bonus (+30 por cada Pirata capturado por Skull King, +50 si Sirena captura al Skull King). Fallar (>0): −10 por diferencia (sin bonus). Apostar 0: +10×ronda si aciertas, −10×ronda si fallas.',
  ].join('\n'),
  faraway: [
    '• Setup: 3 cartas de Región en mano por jugador y (N+1) cartas de Región visibles en el centro.',
    '• Ronda (8 rondas): 1) Todos eligen y revelan a la vez 1 Región y la añaden a la derecha de su fila. 2) En orden ascendente del número jugado, cada uno roba 1 nueva Región del centro (siempre 3 en mano).',
    '• Santuarios: Si tu número jugado es MAYOR que el de tu carta anterior, robas (1 + tus iconos de mapa) cartas de Santuario y te quedas 1 boca arriba.',
    '• Puntuación inversa: Al acabar las 8 rondas, voltea tus 8 Regiones y revélalas de derecha a izquierda (de la 8 a la 1); cada carta solo cuenta símbolos visibles en ese momento (ya reveladas + Santuarios). Desempate: menor suma de números de tus 8 Regiones.',
  ].join('\n'),
  trio: [
    '• Setup: 3p = 9 mano / 9 mesa; 4p = 7 / 8; 5p = 6 / 6; 6p = 5 / 6. Ordena tu mano de menor a mayor sin cambiar el orden.',
    '• Turno: Revela cartas de una en una pidiendo a cualquier jugador (o a ti mismo) su carta MÁS BAJA o MÁS ALTA, o volteando 1 de la mesa.',
    '• Claves: Si las cartas reveladas coinciden en número puedes seguir hasta juntar 3 iguales y ganar el trío. En cuanto aparezca un número diferente, termina tu turno y las cartas vuelven a su sitio.',
    '• Victoria: Modo Simple: 3 tríos O el trío de 7s. Modo Picante: 2 tríos conectados (números pequeños de la esquina) O el trío de 7s.',
  ].join('\n'),
  virus: [
    '• Setup: Reparte 3 cartas a cada jugador y deja el mazo en el centro.',
    '• Turno: Juega 1 carta (órgano propio sin repetir color, virus a un rival, medicina propia o Tratamiento) O descarta las cartas que quieras de tu mano. Al acabar, roba siempre hasta tener 3 cartas.',
    '• Claves: 1 virus infecta; 2.º virus extirpa el órgano. 1 medicina cura un virus o vacuna un órgano sano; 2.ª medicina lo INMUNIZA para siempre. Los comodines valen por cualquier color.',
    '• Victoria: Gana al instante quien consiga 4 órganos sanos de distinto color (5 o 6 con expansiones).',
  ].join('\n'),
  odin: [
    '• Setup: Reparte 9 cartas a cada jugador; las sobrantes no entran en la ronda.',
    '• Turno: Supera la jugada en mesa o pasa. Debes jugar el MISMO número de cartas o exactamente 1 carta MÁS; si juegas 2+, deben compartir color O número (se ordenan de mayor a menor para leer el número, ej. 7 y 4 = 74).',
    '• Claves: Tras superar una jugada, te llevas OBLIGATORIAMENTE 1 carta de la jugada anterior a tu mano (salvo si acabas de vaciar tu mano y ganar la ronda). Si todos pasan, quien jugó último limpia la mesa y sale libre.',
    '• Fin y Victoria: Al vaciar su mano alguien, el resto suma +1 pt por carta restante. Cuando alguien alcanza 15+ pts acaba la partida y gana el MENOR puntaje.',
  ].join('\n'),
  got_five: [
    '• Setup: Prepara los 5 números secretos y los soportes/cartas de deducción para cada jugador.',
    '• Turno: Formula preguntas o jugadas de descarte para acotar las posiciones y valores de los 5 números ocultos.',
    '• Claves: Contrasta las pistas abiertas con los extremos ya descartados antes de lanzar una adivinación definitiva.',
    '• Victoria: Gana el primer jugador que consiga deducir los 5 números o completar el objetivo de la partida.',
  ].join('\n'),
  the_mind: [
    '• Setup: Vidas iniciales = n.º de jugadores y 1 Shuriken. Niveles objetivo: 12 (2p), 10 (3p), 8 (4p). En el nivel N se reparten N cartas (1–100) por jugador.',
    '• Ronda: Prohibido hablar, gesticular o hacer señas. Jugad las cartas al centro en orden estrictamente ascendente según vuestra intuición del tiempo.',
    '• Claves: Si alguien tiene una carta menor que la jugada, grita "¡Alto!", perdéis 1 vida y se descartan todas las cartas inferiores antes de seguir. Si todos levantan la mano usáis 1 Shuriken (cada uno descarta su carta más baja boca arriba).',
    '• Recompensas y Fin: Al superar ciertos niveles recuperáis vidas (nv. 3, 6, 9) o Shurikens (nv. 2, 5, 8). Ganáis al completar el último nivel; perdéis con 0 vidas.',
  ].join('\n'),
  flip_7: [
    '• Setup: Mazo con copias igual a su valor (doce 12s, once 11s… hasta un 1 y un 0), modificadores (+2 a +10, ×2) y cartas de acción.',
    '• Turno: Por orden, cada jugador activo elige "Pedir" (roba carta) o "Plantarse" (asegura sus puntos y sale de la ronda).',
    '• Claves: Si robas un número que ya tienes delante haces BUST (0 pts en la ronda), salvo si tienes Segunda Oportunidad. Acciones: Congelar (planta a un jugador), Roba 3 (fuerza 3 robos), Segunda Oportunidad (salva 1 duplicado).',
    '• Puntuación y Fin: 7 números distintos = fin inmediato de ronda y +15 pts extra. El ×2 multiplica solo tus cartas de número antes de sumar modificadores. Al superar 200 pts al fin de una ronda, gana quien tenga más puntos (empate: 1 ronda extra).',
  ].join('\n'),
  sleeping_queens: [
    '• Setup: 12 Reinas boca abajo en el centro y 5 cartas en mano por jugador.',
    '• Turno (1 acción y robas hasta 5 cartas): Rey (despiertas 1 Reina), Caballero (robas Reina rival salvo Dragón), Poción (duermes Reina rival salvo Varita), Bufón (revelas 1 carta: acción = repites turno; número = cuentas desde ti para despertar Reina), o descartar números (1 carta, pareja igual o suma válida ej. 2+3=5).',
    '• Claves: La Reina Rosa despierta otra Reina gratis. No puedes tener a la vez la Reina Gato y la Reina Perro (si sale la segunda, vuelve boca abajo).',
    '• Victoria: 2–3 jugadores: 5 Reinas o 50 pts. 4–5 jugadores: 4 Reinas o 40 pts. Si se despiertan las 12 Reinas antes, gana quien sume más puntos.',
  ].join('\n'),
  exploding_kittens: [
    '• Setup: Retira bombas y Defuse; reparte 7 cartas + 1 Defuse a cada jugador. Mete (N−1) Exploding Kittens y los Defuse sobrantes en el mazo y baraja.',
    '• Turno: 1) Juega tantas cartas de acción como quieras (o ninguna). 2) Roba 1 carta del mazo para cerrar tu turno.',
    '• Claves: Si robas bomba sin Defuse quedas eliminado; con Defuse la escondes donde quieras del mazo. 2 cartas iguales roban 1 carta al azar a un rival; 3 iguales piden una carta concreta. "Nope" anula casi cualquier carta salvo Defuse y bombas.',
    '• Victoria: Gana el último superviviente en mesa.',
  ].join('\n'),
  sushi_go: [
    '• Setup: 3 rondas. Cartas iniciales: 10 (2p), 9 (3p), 8 (4p) o 7 (5p).',
    '• Ronda: Todos eligen en secreto 1 carta, la revelan a la vez y pasan el resto de la mano a la izquierda hasta vaciarlas.',
    '• Puntuación: Tempura (pareja = 5), Sashimi (trío = 10), Gyoza (1/3/6/10/15), Nigiris (1/2/3; sobre Wasabi previo ×3 = 3/6/9), Maki (+6 al 1.º, +3 al 2.º; empates dividen redondeando abajo). Los Palillos permiten bajar 2 cartas en un turno posterior.',
    '• Pudines y Desempate: Se guardan hasta terminar la 3.ª ronda (+6 al que tenga más; −6 al que tenga menos solo con 3+ jugadores). Desempate: más Pudines.',
  ].join('\n'),
  pandemic: [
    '• Setup: 1 centro de investigación en Atlanta. Cartas iniciales: 4 (2p), 3 (3p) o 2 (4p). Divide el mazo de Jugador en 4 (Iniciación), 5 (Estándar) o 6 (Heroico) pilas iguales, mezcla 1 Epidemia en cada una y apílalas. Infecta 9 ciudades: 3 con 3 cubos, 3 con 2 cubos y 3 con 1 cubo.',
    '• Turno: 1) Haz hasta 4 acciones (mover, vuelo directo/chárter/puente, construir centro, tratar enfermedad, compartir conocimiento en la misma ciudad o descubrir cura con 5 cartas del mismo color en un centro). 2) Roba 2 cartas de Jugador (límite de mano: 7; si sale Epidemia: sube la velocidad, infecta la carta inferior de Infección con 3 cubos y baraja sus descartes encima del mazo de Infección). 3) Infecta tantas ciudades como indique la velocidad actual.',
    '• Brotes y Erradicación: Colocar un 4.º cubo del mismo color en una ciudad dispara un brote (1 cubo a cada ciudad adyacente y +1 al marcador de brotes; cada ciudad solo brota una vez por cadena). Si descubres la cura y no quedan cubos de ese color, queda erradicada.',
    '• Victoria / Derrota: Gana el equipo al descubrir las 4 curas (no hace falta erradicarlas). Pierde si ocurren 8 brotes, faltan cubos de un color o no quedan suficientes cartas en el mazo de Jugador al robar.',
  ].join('\n'),
  sky_team: [
    '• Setup: Cooperativo exclusivo a 2 (Piloto azul / Copiloto naranja). Elige aeropuerto (Verde, Amarillo, Rojo o Negro) y prepara la pista de aproximación y la de altitud (6000 pies · 7 rondas).',
    '• Ronda: Antes de tirar podéis hablar y planear la estrategia; al lanzar los 4 dados en secreto detrás de la pantalla queda prohibido comunicarse. Alternando de 1 en 1 (empieza el color de la ficha de altitud), colocad los 8 dados en el panel.',
    '• Obligatorios cada ronda: Eje (la diferencia inclina el avión; nunca llegar a X) y Motores (la suma avanza la pista según los marcadores azul y naranja). Usad Radio, Tren, Flaps, Frenos y Café (±1 en un dado). Al cerrar la ronda el avión baja 1 nivel de altitud.',
    '• Aterrizaje (última ronda): Para ganar debéis alcanzar el aeropuerto exacto sin tráfico en pista, desplegar todo el tren y los flaps, dejar el eje nivelado (0) y frenar con suma de motores menor o igual que el marcador de frenos (2, 4 o 6).',
  ].join('\n'),
  propolis: [
    '• Setup: Coloca el paisaje de flores, el mazo de estructuras (con 4 visibles) y el suministro de polen y propóleo. Cada jugador recibe su tablero de colmena, 1 carta inicial, sus abejas obreras (básicas y guardias) y recursos de salida.',
    '• Turno: Elige 1 acción: 1) Enviar una abeja a una flor para recolectar polen/propóleo o disputar mayoría en el paisaje. 2) Construir una estructura pagando su coste de polen para activar motores y efectos. 3) Retirar todas tus abejas del tablero (fortificando tus estructuras y activando efectos de producción).',
    '• Puntuación y Fin: La partida termina cuando un jugador alcanza 10 estructuras construidas (incluyendo la inicial y el Palacio de la Reina). Suma los puntos de tus estructuras, sets de estandartes de gremio, mayoría en el paisaje y recursos sobrantes.',
    '• Desempate: Quien tenga más recursos sobrantes (polen y propóleo).',
  ].join('\n'),
  claim: [
    '• Setup: Duelo exclusivo para 2 jugadores con 5 facciones (Goblins, Caballeros, No Muertos, Enanos y Dobles). Baraja las 52 cartas, reparte 13 a cada jugador y deja el resto en mazo boca abajo.',
    '• Fase 1 (Reclutamiento): Se juegan 13 bazas por la carta boca arriba del mazo. Hay que seguir el palo (facción) si se puede; gana la carta más alta del palo inicial (salvo poder de facción: Caballeros vencen a Goblins; Dobles copian el palo). El ganador se lleva la carta visible para su mano de Fase 2 y el perdedor roba la siguiente carta boca abajo. Los No Muertos ganados pasan ya a tu pila de puntuación.',
    '• Fase 2 (Duelo de Facciones): Juega 13 bazas con tu nueva mano de 13 cartas. El ganador de cada baza añade ambas cartas a su pila de puntuación (los Enanos van siempre a la pila del perdedor).',
    '• Fin y Desempate: Cuenta cuántas cartas tiene cada jugador en cada una de las 5 facciones. Gana quien consiga mayoría en al menos 3 de las 5 facciones. Desempate en una facción: quien posea la carta de mayor valor numérico de esa facción.',
  ].join('\n'),
  take_time: [
    '• Setup: Elige el siguiente Reloj de la campaña (40 pruebas en 10 capítulos de 4 relojes). Baraja las 24 cartas (1–12 Sol y 1–12 Luna) y reparte 12 en total entre el equipo (6 c/u a 2p, 4 a 3p, 3 a 4p).',
    '• Debate previo: Leed las reglas especiales del Reloj y acordad vuestra estrategia ANTES de mirar las manos. En cuanto alguien mire sus cartas, queda prohibido hablar o hacer señas.',
    '• Colocación en silencio: Por turnos (sin orden fijo), colocad vuestras 12 cartas alrededor de los 6 segmentos del reloj. La mayoría van boca abajo, respetando el límite de cartas boca arriba según el número de jugadores.',
    '• Resolución y Victoria: Al colocar la 12.ª carta, revelad los segmentos en orden horario desde el inicio. Para superar el Reloj, la suma de cada segmento debe ser creciente, respetar el tope de 24 (salvo si aparece el símbolo ∞) y cumplir todas las condiciones del Reloj.',
  ].join('\n'),
  flamecraft: [
    '• Setup: 6 tiendas iniciales en la calle, 1 Dragón Artesano en cada una, 5 Artesanos visibles en el parque, 5 Encantamientos en exhibición. Cada jugador recibe 3 Artesanos, 2 Selectos (elige 1) y monedas según orden de turno.',
    '• Turno: Mueve tu dragón a una tienda distinta y elige RECOLECTAR (bienes de la tienda + dragones, opcional colocar 1 Artesano y activar 1 habilidad + habilidad de tienda) o ENCANTAR (paga bienes de un Encantamiento compatible, cobra Reputación y activa TODOS los dragones de esa tienda).',
    '• Fin: Cuando se agota el mazo de Artesanos o de Encantamientos, todos juegan 1 último turno. Suma Reputación + 1 pt por moneda sobrante + Dragones Selectos de Luna.',
    '• Desempate: Más Dragones Artesanos en mano > más bienes sobrantes.',
  ].join('\n'),
  castle_combo: [
    '• Setup: 15 de oro y 2 llaves por jugador. Dos filas de 3 cartas visibles (Castillo arriba, Aldea abajo) con el Mensajero empezando en la Aldea.',
    '• Turno (9 rondas): Opcional gasta 1 llave para mover al Mensajero de fila o refrescar sus 3 cartas. Luego compra 1 carta de esa fila pagando su oro (o colócala boca abajo para ganar 6 de oro y 2 llaves) y añádela adyacente en tu cuadrícula 3×3 resolviendo su efecto.',
    '• Fin: Tras colocar las 9 cartas (3×3), suma los puntos de condición de tus cartas + 1 pt por cada llave sobrante.',
    '• Desempate: Más monedas de oro sobrantes.',
  ].join('\n'),
  fliptoons: [
    '• Setup: Cada jugador comienza con su mazo inicial de 6 cartas de elenco. Despliega el mercado de personajes cartoon y la ficha de Favorito de los Críticos (30+ de Fama).',
    '• Ronda simultánea: Revela las 6 primeras cartas de tu mazo en una cuadrícula 3×2 sin cambiar el orden, activa las habilidades y suma la Fama total de tu elenco.',
    '• Mercado: Gasta tu Fama de la ronda para reclutar nuevas cartas del mercado (y depurar tu mazo según efectos). Todo el elenco vuelve al descarte.',
    '• Fin: Al alcanzar 30+ de Fama se dispara el tramo final; vence quien logre la mayor puntuación de Fama en el reparto final.',
  ].join('\n'),
};

// =========================================================================
// 2B. ETIQUETAS DE MECÁNICA / TIPO DE JUEGO (12 CATEGORÍAS CURADAS — v1.1)
// =========================================================================
const GAME_TAG_CATALOG = [
  { id: 'engine',    label: 'Motor',           color: '#CA8A04', textLight: '#854D0E', textDark: '#FDE047', icon: 'gear'      },
  { id: 'worker',    label: 'Colocación',      color: '#7C4A2D', textLight: '#5C3317', textDark: '#D6A47C', icon: 'meeple'    },
  { id: 'tiles',     label: 'Losetas',         color: '#65A30D', textLight: '#3F6212', textDark: '#BEF264', icon: 'hex'       },
  { id: 'coop',      label: 'Cooperativo',     color: '#059669', textLight: '#065F46', textDark: '#6EE7B7', icon: 'mind'      },
  { id: 'draft',     label: 'Draft',           color: '#0891B2', textLight: '#155E75', textDark: '#67E8F9', icon: 'cards'     },
  { id: 'tricks',    label: 'Bazas',           color: '#2563EB', textLight: '#1E40AF', textDark: '#93C5FD', icon: 'shield'    },
  { id: 'deduction', label: 'Deducción',       color: '#4338CA', textLight: '#312E81', textDark: '#A5B4FC', icon: 'magnifier' },
  { id: 'sets',      label: 'Set Collection',  color: '#7C3AED', textLight: '#5B21B6', textDark: '#DDD6FE', icon: 'gem'       },
  { id: 'takethat',  label: 'Take That',       color: '#DB2777', textLight: '#9D174D', textDark: '#F9A8D4', icon: 'sword'     },
  { id: 'area',      label: 'Control de área', color: '#DC2626', textLight: '#991B1B', textDark: '#FCA5A5', icon: 'castle'    },
  { id: 'push',      label: 'Push your luck',  color: '#EA580C', textLight: '#9A3412', textDark: '#FDBA74', icon: 'flame'     },
  { id: 'hand',      label: 'Gestión de mano', color: '#475569', textLight: '#334155', textDark: '#CBD5E1', icon: 'hand'      },
];

const GAME_TAG_BY_ID = Object.fromEntries(GAME_TAG_CATALOG.map((t) => [t.id, t]));

const DEFAULT_GAME_TAGS = {
  wyrmspan:          ['engine', 'hand', 'sets'],
  splendor_duel:     ['engine', 'draft', 'sets'],
  terraforming_mars: ['engine', 'draft', 'tiles'],
  harmonies:         ['tiles', 'draft', 'sets'],
  lotr_duel:         ['draft', 'area', 'engine'],
  lotr_battle:       ['area', 'hand'],
  jaipur:            ['sets', 'hand'],
  unstable_unicorns: ['takethat', 'hand', 'engine'],
  oceanos_de_papel:  ['sets', 'push', 'hand'],
  last_bullet:       ['takethat', 'deduction'],
  splendor_marvel:   ['engine', 'sets'],
  azul_duel:         ['tiles', 'draft'],
  ttr_europa:        ['sets', 'hand'],
  monopoly_deal:     ['sets', 'takethat', 'hand'],
  skull_king:        ['tricks', 'push'],
  faraway:           ['draft', 'sets', 'hand'],
  trio:              ['deduction', 'sets'],
  virus:             ['takethat', 'sets', 'hand'],
  odin:              ['hand', 'tricks'],
  got_five:          ['hand', 'sets'],
  the_mind:          ['coop', 'deduction'],
  pandemic:          ['coop', 'hand', 'sets'],
  sky_team:          ['coop', 'worker'],
  flip_7:            ['push', 'hand'],
  sleeping_queens:   ['sets', 'takethat', 'hand'],
  exploding_kittens: ['push', 'takethat', 'hand'],
  sushi_go:          ['draft', 'sets'],
  propolis:          ['worker', 'engine', 'area'],
  claim:             ['tricks', 'sets', 'hand'],
  the_crew:          ['coop', 'tricks', 'hand'],
  traitors_on_board: ['deduction', 'takethat', 'hand'],
  take_time:         ['coop', 'deduction', 'hand'],
  flamecraft:        ['worker', 'engine', 'sets'],
  castle_combo:      ['draft', 'sets', 'engine'],
  fliptoons:         ['draft', 'engine', 'hand'],
  ext_uno_flip:      ['takethat', 'hand'],
  ext_demo_crazy:    ['takethat'],
  ext_monopoly_cheaters: ['takethat', 'push'],
};

function getGameTagMeta(tagId) {
  return GAME_TAG_BY_ID[String(tagId || '').trim()] || null;
}

function getGameTags(game) {
  if (!game) return [];
  if (Array.isArray(game.tags)) {
    return game.tags.filter((id) => Boolean(GAME_TAG_BY_ID[id]));
  }
  const def = game.id ? DEFAULT_GAME_TAGS[game.id] : null;
  if (Array.isArray(def)) return [...def];
  return game.scoringType === 'coop' ? ['coop'] : [];
}

function renderGameTagPillHtml(tagId, { interactive = false, active = false, action = 'toggle-shelf-tag', dataAttr = '', compact = false, onDark = false } = {}) {
  const meta = getGameTagMeta(tagId);
  if (!meta) return '';
  const styleStr = `--mt-col:${meta.color}; --mt-txt-l:${meta.textLight}; --mt-txt-d:${meta.textDark};`;
  const cls = `mech-tag ${compact ? 'is-compact' : ''} ${onDark ? 'is-on-dark' : ''} ${active ? 'is-active' : ''}`;
  if (interactive) {
    const attrStr = dataAttr || `data-action="${action}" data-tag="${esc(meta.id)}"`;
    return `<button type="button" ${attrStr} class="${cls} btn-tap" style="${styleStr}">${esc(meta.label)}</button>`;
  }
  return `<span class="${cls}" style="${styleStr}">${esc(meta.label)}</span>`;
}

const TFM_CORPS = [
  'Credicor', 'Ecoline', 'Helion', 'Interplanetary Cin.', 'Inventrix',
  'Mining Guild', 'Phobolog', 'Tharsis Republic', 'Thorgate',
  'UNMI', 'Saturn Systems', 'Teractor', 'Principiante', 'Otra'
];

const TFM_CORP_COLORS = {
  'Credicor':            '#7E22CE',
  'Ecoline':             '#16A34A',
  'Helion':              '#D97706',
  'Interplanetary Cin.': '#CA8A04',
  'Inventrix':           '#0891B2',
  'Mining Guild':        '#B45309',
  'Phobolog':            '#1D4ED8',
  'Tharsis Republic':    '#DC2626',
  'Thorgate':            '#6D28D9',
  'UNMI':                '#2563EB',
  'Saturn Systems':      '#475569',
  'Teractor':            '#EA580C',
  'Principiante':        '#64748B',
  'Otra':                '#64748B',
};

const PANDEMIC_ROLES = [
  'Médico', 'Científica', 'Investigadora', 'Coordinador',
  'Esp. Operaciones', 'Esp. Cuarentena', 'Planificador',
];

const PANDEMIC_ROLE_COLORS = {
  'Médico':           '#EA580C',
  'Científica':       '#64748B',
  'Investigadora':    '#92400E',
  'Coordinador':      '#C026D3',
  'Esp. Operaciones': '#65A30D',
  'Esp. Cuarentena':  '#15803D',
  'Planificador':     '#0284C7',
};

const PANDEMIC_ROLE_META = {
  'Médico':           { id: 'medic',      short: 'Médico',        code: 'MÉD', trait: 'Erradica al paso',     layer: 'Curación',    col: '#EA580C', glow: '#FB923C' },
  'Científica':       { id: 'scientist',  short: 'Científica',    code: 'CIE', trait: 'Cura con 4 cartas',    layer: 'Síntesis',    col: '#64748B', glow: '#CBD5E1' },
  'Investigadora':    { id: 'researcher', short: 'Investigadora', code: 'INV', trait: 'Pasa cualquier carta', layer: 'Muestras',    col: '#B45309', glow: '#FBBF24' },
  'Coordinador':      { id: 'dispatcher', short: 'Coordinador',   code: 'COO', trait: 'Puente aéreo global',  layer: 'Puente aéreo',col: '#C026D3', glow: '#E879F9' },
  'Esp. Operaciones': { id: 'ops',        short: 'Operaciones',   code: 'OPS', trait: 'Crea bases CDC',       layer: 'Estaciones',  col: '#65A30D', glow: '#A3E635' },
  'Esp. Cuarentena':  { id: 'quarantine', short: 'Cuarentena',    code: 'CUA', trait: 'Bloquea brotes',       layer: 'Escudos',     col: '#15803D', glow: '#4ADE80' },
  'Planificador':     { id: 'planner',    short: 'Planificador',  code: 'PLA', trait: 'Recicla eventos',      layer: 'Contingencia',col: '#0284C7', glow: '#38BDF8' },
};

function getPandemicRoleMeta(roleName) {
  const clean = String(roleName || '').trim();
  if (PANDEMIC_ROLE_META[clean]) return PANDEMIC_ROLE_META[clean];
  const nk = normName(clean);
  for (const [k, v] of Object.entries(PANDEMIC_ROLE_META)) {
    if (normName(k) === nk || normName(v.short) === nk) return v;
  }
  return null;
}

function getPandemicUnitSynergy(roleNames = []) {
  const ids = new Set(
    (Array.isArray(roleNames) ? roleNames : [])
      .map((r) => getPandemicRoleMeta(r)?.id)
      .filter(Boolean)
  );
  if (ids.size === 0) return null;
  if (ids.has('medic') && ids.has('quarantine')) {
    return { name: 'Muro Sanitario', desc: 'Limpieza activa y escudo perimetral contra brotes', col: '#10B981' };
  }
  if (ids.has('scientist') && ids.has('researcher')) {
    return { name: 'Protocolo Acelerado', desc: 'Intercambio de muestras y síntesis en 4 cartas', col: '#38BDF8' };
  }
  if (ids.has('medic') && ids.has('ops')) {
    return { name: 'Hospital de Campaña', desc: 'Estaciones CDC y erradicación sanitaria al paso', col: '#84CC16' };
  }
  if (ids.has('dispatcher') && ids.has('ops')) {
    return { name: 'Puente Logístico', desc: 'Bases de campo y despliegue aéreo inmediato', col: '#C084FC' };
  }
  if (ids.has('medic') && ids.has('dispatcher')) {
    return { name: 'Respuesta Relámpago', desc: 'Intervención médica dirigida sobre focos críticos', col: '#FB923C' };
  }
  if (ids.has('ops') && ids.has('quarantine')) {
    return { name: 'Red Blindada', desc: 'Centros fortificados y contención territorial', col: '#84CC16' };
  }
  if (ids.has('scientist') && ids.has('planner')) {
    return { name: 'Laboratorio Táctico', desc: 'Eventos reciclados e investigación acelerada', col: '#0EA5E9' };
  }
  if (ids.has('medic') && ids.has('scientist')) {
    return { name: 'Frente Clínico', desc: 'Estabilización de focos y síntesis de vacunas', col: '#34D399' };
  }
  if (ids.has('medic') && ids.has('researcher')) {
    return { name: 'Triaje Científico', desc: 'Datos de campo y control sanitario simultáneo', col: '#F59E0B' };
  }
  if (ids.has('ops') && ids.has('scientist')) {
    return { name: 'Red de Laboratorios', desc: 'Estaciones globales para curar en 4 cartas', col: '#38BDF8' };
  }
  if (ids.size >= 2) {
    return { name: 'Operativo CDC', desc: `Despliegue coordinado de ${ids.size} especialistas`, col: '#38BDF8' };
  }
  const onlyRole = (Array.isArray(roleNames) ? roleNames : []).map((r) => getPandemicRoleMeta(r)).find(Boolean);
  return onlyRole ? { name: `Unidad ${onlyRole.short}`, desc: onlyRole.trait, col: onlyRole.col } : null;
}

function getPandemicOutcomeProfile({ won = false, curesCount = null, eradCount = 0, outbreaks = null, lossReason = '' } = {}) {
  const rClean = String(lossReason || '').trim();
  if (won) {
    if (eradCount >= 4) {
      return {
        tier: 'omega',
        code: 'Protocolo Omega',
        title: 'Erradicación Total',
        sub: '4/4 cepas erradicadas',
        rail: 'linear-gradient(90deg,#10B981,#34D399,#FBBF24)',
        badgeCls: 'is-omega',
      };
    }
    if (eradCount >= 2) {
      return {
        tier: 'clean',
        code: `${eradCount} Erradicadas`,
        title: 'Contención Ejemplar',
        sub: `4 curas · ${eradCount} erradicadas`,
        rail: 'linear-gradient(90deg,#0EA5E9,#10B981,#34D399)',
        badgeCls: 'is-win',
      };
    }
    if (eradCount === 1) {
      return {
        tier: 'clean',
        code: '1 Erradicada',
        title: 'Contención Avanzada',
        sub: '4 curas · 1 erradicada',
        rail: 'linear-gradient(90deg,#0EA5E9,#10B981)',
        badgeCls: 'is-win',
      };
    }
    if (outbreaks !== null && outbreaks <= 2) {
      return {
        tier: 'surgical',
        code: 'Bajo Control',
        title: 'Operación Quirúrgica',
        sub: `4 curas con solo ${outbreaks} ${outbreaks === 1 ? 'brote' : 'brotes'}`,
        rail: 'linear-gradient(90deg,#38BDF8,#10B981)',
        badgeCls: 'is-win',
      };
    }
    if (outbreaks !== null && outbreaks >= 5) {
      return {
        tier: 'clutch',
        code: 'Al Límite',
        title: 'Rescate In Extremis',
        sub: `Mundo salvado tras ${outbreaks} brotes`,
        rail: 'linear-gradient(90deg,#F59E0B,#10B981)',
        badgeCls: 'is-win',
      };
    }
    return {
      tier: 'win',
      code: 'Cura Global',
      title: 'Pandemia Contenida',
      sub: '4/4 vacunas completadas',
      rail: 'linear-gradient(90deg,#0284C7,#10B981)',
      badgeCls: 'is-win',
    };
  }

  const cVal = curesCount !== null && curesCount !== undefined ? Number(curesCount) : 0;
  if (cVal >= 3 || eradCount >= 1) {
    return {
      tier: 'near',
      code: 'Alerta Naranja',
      title: 'A un Paso de la Cura',
      sub: rClean ? `${cVal}/4 curas · Caída por ${rClean}` : `${cVal}/4 curas antes del colapso`,
      rail: 'linear-gradient(90deg,#F59E0B,#E11D48)',
      badgeCls: 'is-loss',
    };
  }
  const causeTitle = /8\s*brote/i.test(rClean)
    ? 'Colapso por Brotes'
    : (/cubo/i.test(rClean)
        ? 'Saturación Patógena'
        : (/mazo/i.test(rClean) ? 'Tiempo Agotado' : 'Colapso Global'));
  return {
    tier: 'collapse',
    code: 'Código Rojo',
    title: causeTitle,
    sub: rClean ? `${cVal}/4 curas · ${rClean}` : `${cVal}/4 curas · Expansión sin control`,
    rail: 'linear-gradient(90deg,#DC2626,#9F1239)',
    badgeCls: 'is-loss',
  };
}

const FLAMECRAFT_DRAGON_TOKENS = [
  { id: 'Rojo',        dragon: 'meat',    short: 'Rojo',      dragonName: 'Carne',   col: '#DC2626' },
  { id: 'Naranja',     dragon: 'bread',   short: 'Naranja',   dragonName: 'Pan',     col: '#EA580C' },
  { id: 'Verde',       dragon: 'plant',   short: 'Verde',     dragonName: 'Planta',  col: '#16A34A' },
  { id: 'Celeste',     dragon: 'crystal', short: 'Celeste',   dragonName: 'Cristal', col: '#0284C7' },
  { id: 'Morado',      dragon: 'potion',  short: 'Morado',    dragonName: 'Poción',  col: '#9333EA' },
  { id: 'Azul oscuro', dragon: 'iron',    short: 'Azul osc.', dragonName: 'Hierro',  col: '#334155' },
];

function getPlayerTagColor(tag, extraType = '') {
  const clean = String(tag || '').trim();
  if (!clean) return '';
  if (extraType === 'pandemic' && PANDEMIC_ROLE_COLORS[clean]) return PANDEMIC_ROLE_COLORS[clean];
  if (extraType === 'tfm' && TFM_CORP_COLORS[clean]) return TFM_CORP_COLORS[clean];
  if (PANDEMIC_ROLE_COLORS[clean]) return PANDEMIC_ROLE_COLORS[clean];
  if (TFM_CORP_COLORS[clean]) return TFM_CORP_COLORS[clean];
  const nk = normName(clean);
  if (nk === 'piloto') return '#0284C7';
  if (nk === 'copiloto') return '#D97706';
  if (nk === 'comunidad') return '#059669';
  if (nk === 'sauron') return '#DC2626';
  const flmTok = FLAMECRAFT_DRAGON_TOKENS.find((t) => normName(t.id) === nk);
  if (flmTok) return flmTok.col;
  return '#0369A1';
}

// Cuaderno oficial de La Tripulación: En busca del noveno planeta (M1–M50)
// Número de cartas de tarea por misión; 0 = reto especial sin cartas de tarea
const THE_CREW_MISSION_TASKS = [
  1, 2, 2, 3, 0, 3, 3, 3, 0, 4,
  4, 4, 0, 4, 4, 0, 2, 5, 5, 2,
  5, 5, 5, 6, 6, 0, 3, 6, 0, 6,
  6, 7, 0, 0, 7, 7, 4, 8, 8, 8,
  0, 9, 9, 0, 9, 0, 10, 3, 10, 0,
];
const THE_CREW_TOTAL_TASKS = THE_CREW_MISSION_TASKS.reduce((s, n) => s + n, 0);
const THE_CREW_TOTAL_CHALLENGES = THE_CREW_MISSION_TASKS.filter((n) => n === 0).length;

function getTheCrewMissionTaskCount(missionNum) {
  const n = Number(missionNum);
  if (!Number.isFinite(n) || n < 1 || n > THE_CREW_MISSION_TASKS.length) return 0;
  return THE_CREW_MISSION_TASKS[n - 1];
}

function getTheCrewRangeStats(mFrom, mTo, won = true) {
  const lo = Math.max(1, Math.min(50, Number(mFrom) || 1));
  const hi = Math.max(lo, Math.min(50, Number(mTo) || lo));
  const totalMissions = hi - lo + 1;
  const clearedHi = won ? hi : (hi - 1);
  let tasks = 0;
  let challenges = 0;
  let clearedMissions = 0;
  for (let n = lo; n <= clearedHi; n++) {
    clearedMissions += 1;
    const t = THE_CREW_MISSION_TASKS[n - 1] || 0;
    if (t > 0) tasks += t;
    else challenges += 1;
  }
  let rangeTasks = 0;
  let rangeChallenges = 0;
  for (let n = lo; n <= hi; n++) {
    const t = THE_CREW_MISSION_TASKS[n - 1] || 0;
    if (t > 0) rangeTasks += t;
    else rangeChallenges += 1;
  }
  return {
    lo,
    hi,
    totalMissions,
    clearedMissions,
    tasks,
    challenges,
    rangeTasks,
    rangeChallenges,
  };
}

const THE_CREW_SECTORS = [
  { id: 1, roman: 'I',   from: 1,  to: 10, name: 'Órbita Terrestre',       sub: 'Despegue, calibración y salida orbital',     col: '#38BDF8', glow: 'rgba(56,189,248,0.20)' },
  { id: 2, roman: 'II',  from: 11, to: 20, name: 'Cinturón de Asteroides', sub: 'Interferencias de radio y zonas muertas',    col: '#818CF8', glow: 'rgba(129,140,248,0.20)' },
  { id: 3, roman: 'III', from: 21, to: 30, name: 'Gigantes Gaseosos',      sub: 'Órbitas de Júpiter, Saturno y radiación',    col: '#C084FC', glow: 'rgba(192,132,252,0.20)' },
  { id: 4, roman: 'IV',  from: 31, to: 40, name: 'Espacio Profundo',       sub: 'Urano, Neptuno y tormentas solares',         col: '#FBBF24', glow: 'rgba(251,191,36,0.18)' },
  { id: 5, roman: 'V',   from: 41, to: 50, name: 'Noveno Planeta',         sub: 'Borde del cinturón de Kuiper · Aproximación', col: '#34D399', glow: 'rgba(52,211,153,0.22)' },
];

// Metadatos oficiales de las 50 misiones (modificador corto + regla del cuaderno)
const THE_CREW_MISSIONS_INFO = [
  /* M1  */ { tag: 'Despegue',      desc: 'Entrenamiento inicial: el Comandante cumple 1 tarea básica.' },
  /* M2  */ { tag: 'Gravedad 0',    desc: 'Dos cartas de tarea estándar para sincronizar la tripulación.' },
  /* M3  */ { tag: 'Orden 1, 2',    desc: 'Dos tareas que deben completarse exactamente en orden 1 y 2.' },
  /* M4  */ { tag: 'Propulsores',   desc: 'Tres tareas estándar sin restricciones de orden.' },
  /* M5  */ { tag: 'Sin bazas',     desc: 'Un tripulante indispuesto no puede ganar ninguna baza.' },
  /* M6  */ { tag: '>, >> · Muerta', desc: 'Orden relativo (>, >>) con zona muerta en la comunicación.' },
  /* M7  */ { tag: 'Final Ω',       desc: 'Tres tareas; la marcada con Ω debe completarse en último lugar.' },
  /* M8  */ { tag: 'Orden 1–3',     desc: 'Tres tareas que deben cumplirse en orden estricto 1, 2 y 3.' },
  /* M9  */ { tag: 'Ganar con 1',   desc: 'Al menos una baza debe ganarse con una carta de color de valor 1.' },
  /* M10 */ { tag: 'Salida orbital', desc: 'Cuatro tareas estándar para abandonar la órbita terrestre.' },
  /* M11 */ { tag: '1 · Sin radio', desc: 'Orden 1; un tripulante sufre interferencias y no puede comunicar.' },
  /* M12 */ { tag: 'Ω · Interc.',   desc: 'Cuatro tareas (Ω final); cada jugador pasa 1 carta tras la baza 1.' },
  /* M13 */ { tag: '4 cohetes',     desc: 'Debéis ganar una baza con cada una de las cuatro cartas cohete.' },
  /* M14 */ { tag: '>, >>, >>>',    desc: 'Tres órdenes relativos con zona muerta en la radio.' },
  /* M15 */ { tag: 'Orden 1–4',     desc: 'Cuatro tareas en secuencia estricta del 1 al 4.' },
  /* M16 */ { tag: 'Sin usar 9',    desc: 'Ninguna baza de la misión puede ganarse con una carta de valor 9.' },
  /* M17 */ { tag: 'Sin usar 9',    desc: 'Dos tareas y además ninguna baza puede ganarse con un 9.' },
  /* M18 */ { tag: 'Radio baza 2',  desc: 'Cinco tareas; la comunicación queda bloqueada hasta la baza 2.' },
  /* M19 */ { tag: '1 · Baza 3',    desc: 'Cinco tareas (orden 1); sin comunicación hasta la baza 3.' },
  /* M20 */ { tag: 'Comandante',    desc: 'El Comandante asigna las dos tareas a un mismo tripulante.' },
  /* M21 */ { tag: '1, 2 · Muerta', desc: 'Cinco tareas con orden 1 y 2 bajo zona muerta.' },
  /* M22 */ { tag: '> a >>>>',      desc: 'Cinco tareas con cadena de cuatro órdenes relativos.' },
  /* M23 */ { tag: 'Orden 1–5',     desc: 'Cinco tareas del 1 al 5; podéis intercambiar 2 fichas de orden.' },
  /* M24 */ { tag: 'Comandante',    desc: 'Seis tareas repartidas directamente por decisión del Comandante.' },
  /* M25 */ { tag: '>, >> · Muerta', desc: 'Seis tareas con órdenes >, >> y zona muerta.' },
  /* M26 */ { tag: '2 bazas con 1', desc: 'Debéis ganar al menos dos bazas usando cartas de color de valor 1.' },
  /* M27 */ { tag: 'Comandante',    desc: 'El Comandante elige qué tripulante asume las tres tareas.' },
  /* M28 */ { tag: '1, Ω · Baza 3', desc: 'Seis tareas (primera y última); sin radio hasta la baza 3.' },
  /* M29 */ { tag: 'Equilibrio',    desc: 'Sin radio; nadie puede ganar 2 bazas más que otro jugador.' },
  /* M30 */ { tag: '>, >>, >>>',    desc: 'Seis tareas con orden relativo; comunicación desde la baza 2.' },
  /* M31 */ { tag: 'Orden 1–3',     desc: 'Seis tareas con los tres primeros pasos en orden estricto.' },
  /* M32 */ { tag: 'Comandante',    desc: 'Siete tareas distribuidas a criterio del Comandante.' },
  /* M33 */ { tag: 'Exacto 1 baza', desc: 'Un voluntario debe ganar exactamente 1 baza y sin usar cohetes.' },
  /* M34 */ { tag: '1.ª y última',  desc: 'El Comandante gana 1.ª y última baza; diferencia máxima de 1 baza.' },
  /* M35 */ { tag: '>, >>, >>>',    desc: 'Siete tareas con orden relativo y radio bloqueada hasta baza 3.' },
  /* M36 */ { tag: '1, 2 · Comand.', desc: 'Siete tareas (orden 1 y 2) repartidas por el Comandante.' },
  /* M37 */ { tag: 'Comandante',    desc: 'El Comandante decide qué tripulante realiza las cuatro tareas.' },
  /* M38 */ { tag: 'Radio baza 3',  desc: 'Ocho tareas; las comunicaciones se activan tras la baza 3.' },
  /* M39 */ { tag: '>, >>, >>>',    desc: 'Ocho tareas con orden relativo bajo zona muerta.' },
  /* M40 */ { tag: '1–3 · Mover',   desc: 'Ocho tareas (1, 2, 3); podéis desplazar una ficha de orden.' },
  /* M41 */ { tag: '1.ª y última',  desc: 'Un voluntario gana 1.ª y última baza (sin cohetes en ellas).' },
  /* M42 */ { tag: 'Navegación',    desc: 'Nueve cartas de tarea en el borde del sistema solar.' },
  /* M43 */ { tag: 'Comandante',    desc: 'Nueve tareas repartidas estratégicamente por el Comandante.' },
  /* M44 */ { tag: 'Cohetes 1→4',   desc: 'Ganar 1 baza con cada cohete en orden ascendente (1, 2, 3 y 4).' },
  /* M45 */ { tag: '>, >>, >>>',    desc: 'Nueve tareas con tres órdenes relativos encadenados.' },
  /* M46 */ { tag: 'Todas rosas',   desc: 'Quien esté a la izquierda del 9 rosa debe ganar todas las rosas.' },
  /* M47 */ { tag: 'Máx. carga',    desc: 'Diez cartas de tarea simultáneas en aproximación final.' },
  /* M48 */ { tag: 'Ω en última',   desc: 'Tres tareas; la tarea Ω debe ganarse exactamente en la última baza.' },
  /* M49 */ { tag: '>, >>, >>>',    desc: 'Diez tareas con cadena de tres órdenes relativos.' },
  /* M50 */ { tag: 'Noveno Planeta', desc: 'Misión final: jugador A gana bazas 1–4 y jugador B gana la última.' },
];


// Cuaderno Horológico de Take Time (10 Sobres / Capítulos × 4 Relojes = 40 relojes en silencio)
const TAKE_TIME_CHAPTERS = [
  { num: 1,  roman: 'I',    label: 'Capítulo 1',  col: '#D49A2A', glow: '#F5D076' },
  { num: 2,  roman: 'II',   label: 'Capítulo 2',  col: '#3B82F6', glow: '#93C5FD' },
  { num: 3,  roman: 'III',  label: 'Capítulo 3',  col: '#D97706', glow: '#FBBF24' },
  { num: 4,  roman: 'IV',   label: 'Capítulo 4',  col: '#6366F1', glow: '#A5B4FC' },
  { num: 5,  roman: 'V',    label: 'Capítulo 5',  col: '#0D9488', glow: '#5EEAD4' },
  { num: 6,  roman: 'VI',   label: 'Capítulo 6',  col: '#B45309', glow: '#FCD34D' },
  { num: 7,  roman: 'VII',  label: 'Capítulo 7',  col: '#7C3AED', glow: '#C4B5FD' },
  { num: 8,  roman: 'VIII', label: 'Capítulo 8',  col: '#2563EB', glow: '#93C5FD' },
  { num: 9,  roman: 'IX',   label: 'Capítulo 9',  col: '#BE123C', glow: '#FDA4AF' },
  { num: 10, roman: 'X',    label: 'Capítulo 10', col: '#CA8A04', glow: '#FEF08A' },
];

function getTakeTimeChapterMeta(chapterNum = 1) {
  const n = Math.max(1, Math.min(10, Number(chapterNum) || 1));
  return TAKE_TIME_CHAPTERS[n - 1] || TAKE_TIME_CHAPTERS[0];
}

// Formato limpio y natural para Take Time (cero "C1 · R1 → C2 · R4" cortados)
function formatTakeTimeRangeLabel(fromCh, fromCl, toCh, toCl, { style = 'short' } = {}) {
  const fc = Math.max(1, Math.min(10, Number(fromCh) || 1));
  const fr = Math.max(1, Math.min(4, Number(fromCl) || 1));
  const tc = Math.max(1, Math.min(10, Number(toCh) || fc));
  const tr = Math.max(1, Math.min(4, Number(toCl) || fr));

  if (fc === tc && fr === tr) {
    if (style === 'title') return `Capítulo ${tc} · Reloj ${tr}`;
    if (style === 'dot') return `${tc}.${tr}`;
    return `Cap. ${tc} (R${tr})`;
  }
  if (fc === tc) {
    if (fr === 1 && tr === 4) {
      if (style === 'title') return `Capítulo ${tc} completo`;
      if (style === 'dot') return `Cap. ${tc}`;
      return `Cap. ${tc} completo`;
    }
    if (style === 'title') return `Capítulo ${tc} · Relojes ${fr}–${tr}`;
    if (style === 'dot') return `${tc}.${fr}–${tc}.${tr}`;
    return `Cap. ${tc} (R${fr}–R${tr})`;
  }
  if (fr === 1 && tr === 4) {
    if (style === 'title') return `Capítulos ${fc} → ${tc}`;
    if (style === 'dot') return `Caps. ${fc}–${tc}`;
    return `Caps. ${fc}–${tc}`;
  }
  if (style === 'title') return `Cap. ${fc} (R${fr}) → Cap. ${tc} (R${tr})`;
  if (style === 'dot') return `${fc}.${fr} → ${tc}.${tr}`;
  return `Cap. ${fc}.${fr}–${tc}.${tr}`;
}

function getTakeTimeSessionMetrics(meta = {}, won = true) {
  const chFrom = Math.max(1, Math.min(10, Number(meta.fromChapter || meta.chapter) || 1));
  const clFrom = Math.max(1, Math.min(4, Number(meta.fromClock || meta.clock) || 1));
  const chToRaw = Math.max(1, Math.min(10, Number(meta.chapter) || chFrom));
  const clToRaw = Math.max(1, Math.min(4, Number(meta.clock) || clFrom));
  const fIdx = (chFrom - 1) * 4 + (clFrom - 1);
  const tIdx = Math.max(fIdx, (chToRaw - 1) * 4 + (clToRaw - 1));
  const fromTT = { chapter: Math.floor(fIdx / 4) + 1, clock: (fIdx % 4) + 1 };
  const toTT = { chapter: Math.floor(tIdx / 4) + 1, clock: (tIdx % 4) + 1 };
  const totalClocks = tIdx - fIdx + 1;
  const clearedClocks = won ? totalClocks : Math.max(0, totalClocks - 1);
  const pctDelta = Math.round((clearedClocks / 40) * 100);

  const clockFailsMap = {};
  if (meta.clockLogs && typeof meta.clockLogs === 'object') {
    Object.entries(meta.clockLogs).forEach(([k, v]) => {
      const idx = Number(k);
      const cnt = Math.max(0, Math.min(20, Number(v) || 0));
      if (!isNaN(idx) && idx >= fIdx && idx <= tIdx && cnt > 0) {
        clockFailsMap[idx] = cnt;
      }
    });
  } else if (meta.attempts && Number(meta.attempts) > 1 && fIdx === tIdx) {
    clockFailsMap[tIdx] = Math.max(1, Number(meta.attempts) - 1);
  }

  let totalFails = Object.values(clockFailsMap).reduce((a, b) => a + b, 0);
  if (meta.fails !== undefined && meta.fails !== null && Number(meta.fails) > totalFails) {
    totalFails = Math.max(0, Number(meta.fails) || 0);
  }
  if (!won && !clockFailsMap[tIdx]) {
    clockFailsMap[tIdx] = 1;
    totalFails = Math.max(1, totalFails);
  }

  const clocks = [];
  let cleanClocks = 0;
  let retriedClocks = 0;
  for (let idx = fIdx; idx <= tIdx; idx++) {
    const ch = Math.floor(idx / 4) + 1;
    const cl = (idx % 4) + 1;
    const isStuck = !won && idx === tIdx;
    const fails = Number(clockFailsMap[idx]) || 0;
    if (!isStuck) {
      if (fails === 0) cleanClocks++;
      else retriedClocks++;
    }
    clocks.push({ idx, chapter: ch, clock: cl, code: `${ch}.${cl}`, isStuck, fails });
  }

  return {
    fIdx, tIdx, fromTT, toTT, totalClocks, clearedClocks, pctDelta,
    clockFailsMap, totalFails, cleanClocks, retriedClocks, clocks,
    lossReason: String(meta.lossReason || '').trim(),
    chapterMeta: getTakeTimeChapterMeta(toTT.chapter),
  };
}

function computeTakeTimeCampaignState(matchesList = null) {
  const pool = (Array.isArray(matchesList) ? matchesList : (typeof matchHistory !== 'undefined' ? matchHistory : []))
    .filter((m) => m && (m.gameId === 'take_time' || getGameById(m.gameId)?.extraType === 'take_time'));

  const chrono = [...pool].sort((a, b) => matchChronoKey(a).localeCompare(matchChronoKey(b)));
  const byClock = Array.from({ length: 40 }, (_, idx) => ({
    idx,
    chapter: Math.floor(idx / 4) + 1,
    clock: (idx % 4) + 1,
    code: `${Math.floor(idx / 4) + 1}.${(idx % 4) + 1}`,
    cleared: false,
    stuck: false,
    fails: 0,
    lastMatchId: '',
    lastDate: '',
    lastCreatedAtMs: 0,
    players: [],
    lossReason: '',
  }));

  let totalSessionFails = 0;
  chrono.forEach((m) => {
    const meta = m.meta || {};
    const won = meta.coopWon !== undefined ? Boolean(meta.coopWon) : (m.players || []).some((p) => p.winner);
    const sm = getTakeTimeSessionMetrics(meta, won);
    totalSessionFails += sm.totalFails;
    sm.clocks.forEach((cl) => {
      const slot = byClock[cl.idx];
      if (!slot) return;
      slot.fails += cl.fails;
      slot.lastMatchId = m.id;
      slot.lastDate = m.date || '';
      slot.lastCreatedAtMs = Number(m.createdAtMs) || 0;
      slot.players = (m.players || []).map((p) => p.name).filter(Boolean);
      if (cl.isStuck) {
        if (!slot.cleared) slot.stuck = true;
        slot.lossReason = sm.lossReason;
      } else {
        slot.cleared = true;
        slot.stuck = false;
        slot.lossReason = '';
      }
    });
  });

  const clearedCount = byClock.filter((c) => c.cleared).length;
  const chaptersCompleted = Array.from({ length: 10 }, (_, chIdx) =>
    byClock.slice(chIdx * 4, chIdx * 4 + 4).every((c) => c.cleared)
  ).filter(Boolean).length;
  const firstUnclear = byClock.findIndex((c) => !c.cleared);
  const nextIdx = firstUnclear >= 0 ? firstUnclear : 39;

  return {
    byClock,
    clearedCount,
    pct: Math.round((clearedCount / 40) * 100),
    chaptersCompleted,
    totalFails: totalSessionFails,
    totalSessions: chrono.length,
    nextIdx,
    nextClock: byClock[nextIdx],
  };
}

function getTheCrewMissionSector(missionNum) {
  const n = Math.max(1, Math.min(50, Number(missionNum) || 1));
  return THE_CREW_SECTORS.find((s) => n >= s.from && n <= s.to) || THE_CREW_SECTORS[0];
}

const THE_CREW_NO_RADIO_SET = new Set([6, 11, 14, 18, 19, 21, 25, 28, 29, 30, 35, 38, 39]);
const THE_CREW_COMMANDER_SET = new Set([20, 24, 27, 32, 36, 37, 43]);
const THE_CREW_OMEGA_SET = new Set([7, 12, 28, 48]);

function getTheCrewMissionInfo(missionNum) {
  const n = Math.max(1, Math.min(50, Number(missionNum) || 1));
  const tasks = THE_CREW_MISSION_TASKS[n - 1] || 0;
  const meta = THE_CREW_MISSIONS_INFO[n - 1] || { tag: '', desc: '' };
  const mods = [];
  if (THE_CREW_NO_RADIO_SET.has(n)) mods.push('noradio');
  if (THE_CREW_COMMANDER_SET.has(n)) mods.push('commander');
  if (THE_CREW_OMEGA_SET.has(n)) mods.push('omega');
  return {
    num: n,
    tasks,
    isChallenge: tasks === 0,
    isBoss: n === 50,
    mods,
    tag: meta.tag,
    desc: meta.desc,
    sector: getTheCrewMissionSector(n),
  };
}

function formatTheCrewWorkSummary(tasks = 0, challenges = 0, { compact = false } = {}) {
  const parts = [];
  if (tasks > 0) parts.push(`${tasks} ${tasks === 1 ? 'tarea' : 'tareas'}`);
  if (challenges > 0) {
    parts.push(compact
      ? `${challenges} ${challenges === 1 ? 'reto' : 'retos'}`
      : `${challenges} ${challenges === 1 ? 'reto especial' : 'retos especiales'}`);
  }
  return parts.join(' · ');
}

const PANDEMIC_DISEASES = [
  { id: 'blue',   label: 'Azul',     col: '#2563EB' },
  { id: 'yellow', label: 'Amarilla', col: '#D97706' },
  { id: 'black',  label: 'Negra',    col: '#334155' },
  { id: 'red',    label: 'Roja',     col: '#DC2626' },
];

const CLAIM_FACTION_OPTIONS = [
  { id: 'goblins',      label: 'Goblins',    col: '#15803D' },
  { id: 'knights',      label: 'Caballeros', col: '#B91C1C' },
  { id: 'undead',       label: 'No Muertos', col: '#6B21A8' },
  { id: 'dwarves',      label: 'Enanos',     col: '#B45309' },
  { id: 'doppelganger', label: 'Dobles',     col: '#1D4ED8' },
];

const SPLENDOR_DUEL_GEM_COLORS = [
  { id: 'emerald',  label: 'Esmeralda', col: '#10B981' },
  { id: 'sapphire', label: 'Zafiro',    col: '#2563EB' },
  { id: 'ruby',     label: 'Rubí',      col: '#DC2626' },
  { id: 'diamond',  label: 'Diamante',  col: '#64748B' },
  { id: 'onyx',     label: 'Ónice',     col: '#334155' },
];

const SKY_TEAM_AIRPORTS = {
  Verde: [
    'Montreal · Trudeau (YUL)',
  ],
  Amarillo: [
    'Haneda · Tokio (HND)',
    'Kuala Lumpur (KUL)',
    'Heathrow · Londres (LHR)',
  ],
  Rojo: [
    'Kansai · Osaka (KIX)',
    'Innsbruck (INN)',
    'Paro (PBH)',
    'Reykjavik · Keflavík (KEF)',
  ],
  Negro: [
    'Lukla (LUA)',
    'Saint-Martin (SXM)',
    'Aspen (ASE)',
  ],
};

const SKY_TEAM_INCIDENTS = [
  'Inclinación', 'Colisión', 'Tren', 'Flaps', 'Frenos', 'Pista',
];

const SKY_TEAM_TRACK_META = {
  Verde:    { id: 'Verde',    tier: 'Iniciación', col: '#16A34A', glow: '#34D399' },
  Amarillo: { id: 'Amarillo', tier: 'Intermedio', col: '#D97706', glow: '#FBBF24' },
  Rojo:     { id: 'Rojo',     tier: 'Difícil',    col: '#DC2626', glow: '#FB7185' },
  Negro:    { id: 'Negro',    tier: 'Experto',    col: '#334155', glow: '#94A3B8' },
};

// 11 aeropuertos oficiales con coordenadas calibradas en 380×176 (cero recortes en bordes ni solapes)
const SKY_TEAM_AIRPORT_META = [
  { iata: 'YUL', name: 'Montreal · Trudeau (YUL)',   city: 'Montreal',     diff: 'Verde',    rwy: 'RWY 24R', hdg: 240, terrain: 'city',     feat: 'Aproximación estándar',    x: 92.8,  y: 46.9,  ly: -9.5 },
  { iata: 'LHR', name: 'Heathrow · Londres (LHR)',   city: 'Londres',      diff: 'Amarillo', rwy: 'RWY 27L', hdg: 270, terrain: 'city',     feat: 'Niebla y tráfico denso',   x: 174.0, y: 36.0,  ly: -9.5 },
  { iata: 'KUL', name: 'Kuala Lumpur (KUL)',         city: 'Kuala Lumpur', diff: 'Amarillo', rwy: 'RWY 32R', hdg: 320, terrain: 'city',     feat: 'Tormenta tropical',        x: 296.5, y: 102.0, ly: -9.5 },
  { iata: 'HND', name: 'Haneda · Tokio (HND)',       city: 'Tokio',        diff: 'Amarillo', rwy: 'RWY 34L', hdg: 340, terrain: 'coastal',  feat: 'Tráfico intenso en bahía', x: 345.0, y: 55.5,  ly: -9.5 },
  { iata: 'KEF', name: 'Reykjavik · Keflavík (KEF)', city: 'Keflavík',     diff: 'Rojo',     rwy: 'RWY 20',  hdg: 200, terrain: 'coastal',  feat: 'Viento cruzado y hielo',   x: 152.1, y: 23.0,  ly: -8.5 },
  { iata: 'INN', name: 'Innsbruck (INN)',            city: 'Innsbruck',    diff: 'Rojo',     rwy: 'RWY 26',  hdg: 260, terrain: 'mountain', feat: 'Valle alpino estrecho',    x: 194.5, y: 48.0,  ly: 12.5 },
  { iata: 'PBH', name: 'Paro (PBH)',                 city: 'Paro · Bután', diff: 'Rojo',     rwy: 'RWY 15',  hdg: 150, terrain: 'mountain', feat: 'Himalaya · descenso ciego',x: 288.0, y: 76.0,  ly: 12.5 },
  { iata: 'KIX', name: 'Kansai · Osaka (KIX)',       city: 'Osaka',        diff: 'Rojo',     rwy: 'RWY 06R', hdg: 60,  terrain: 'coastal',  feat: 'Isla artificial · viento', x: 330.0, y: 69.0,  ly: 12.5 },
  { iata: 'ASE', name: 'Aspen (ASE)',                city: 'Aspen',        diff: 'Negro',    rwy: 'RWY 15',  hdg: 150, terrain: 'mountain', feat: 'Montañas Rocosas · hielo', x: 54.2,  y: 55.2,  ly: 12.5 },
  { iata: 'SXM', name: 'Saint-Martin (SXM)',         city: 'Saint-Martin', diff: 'Negro',    rwy: 'RWY 10',  hdg: 100, terrain: 'coastal',  feat: 'Playa Maho · tráfico',     x: 105.1, y: 83.1,  ly: 12.5 },
  { iata: 'LUA', name: 'Lukla (LUA)',                city: 'Lukla · Nepal',diff: 'Negro',    rwy: 'RWY 06',  hdg: 60,  terrain: 'mountain', feat: 'Pista corta en precipicio',x: 272.0, y: 63.0,  ly: -9.5 },
];

const SKY_TEAM_SYSTEM_META = {
  'Inclinación': { id: 'axis',   owner: 'ambos',    ownerLbl: 'Ambos',    okNote: 'Alas niveladas a 0° en toma final',               failNote: 'Pérdida de control lateral · alabeo crítico' },
  'Colisión':    { id: 'tcas',   owner: 'copiloto', ownerLbl: 'Copiloto', okNote: 'Corredor de aproximación despejado por radio',    failNote: 'Alerta TCAS · tráfico en la senda de descenso' },
  'Tren':        { id: 'gear',   owner: 'piloto',   ownerLbl: 'Piloto',   okNote: 'Tren de aterrizaje desplegado y bloqueado',       failNote: 'Tren sin asegurar antes del contacto en pista' },
  'Flaps':       { id: 'flaps',  owner: 'copiloto', ownerLbl: 'Copiloto', okNote: 'Flaps extendidos · sustentación estabilizada',    failNote: 'Configuración de flaps incompleta en final' },
  'Frenos':      { id: 'brakes', owner: 'piloto',   ownerLbl: 'Piloto',   okNote: 'Frenos aerodinámicos armados al máximo',          failNote: 'Potencia de frenado insuficiente para detenerse' },
  'Pista':       { id: 'runway', owner: 'ambos',    ownerLbl: 'Ambos',    okNote: 'Velocidad ajustada al umbral exacto de pista',    failNote: 'Salida de pista · velocidad excesiva al final' },
};

function getSkyTeamAirportMeta(airportName = '', fallbackDiff = 'Verde') {
  const clean = String(airportName || '').trim();
  if (clean) {
    const nk = normName(clean);
    const codeM = clean.match(/\(([A-Z]{3})\)/);
    const found = SKY_TEAM_AIRPORT_META.find((a) =>
      normName(a.name) === nk
      || normName(a.city) === nk
      || normName(a.iata) === nk
      || (codeM && a.iata === codeM[1])
      || nk.includes(normName(a.city))
    );
    if (found) return found;
  } else if (normName(fallbackDiff) === 'verde') {
    // En dificultad Verde el único aeropuerto oficial del juego base es Montreal (YUL)
    return SKY_TEAM_AIRPORT_META[0];
  }
  const trackObj = SKY_TEAM_TRACK_META[fallbackDiff] || SKY_TEAM_TRACK_META.Verde;
  return {
    iata: clean ? 'VFR' : '',
    name: clean || `Pista ${trackObj.id}`,
    city: clean || `Pista ${trackObj.id}`,
    diff: trackObj.id,
    rwy: `PISTA ${trackObj.id.toUpperCase()}`,
    hdg: 240,
    feat: `Aproximación · ${trackObj.tier}`,
    x: 92.8,
    y: 46.9,
    ly: -9.5,
    isGeneric: !clean,
  };
}

function getSkyTeamOutcomeProfile({ won = false, track = 'Verde', airportMeta = null, incidents = [] } = {}) {
  const tMeta = SKY_TEAM_TRACK_META[track] || SKY_TEAM_TRACK_META.Verde;
  const incArr = Array.isArray(incidents) ? incidents : [];
  const incSet = new Set(incArr.map((s) => normName(s)));

  if (won) {
    if (track === 'Negro') {
      return {
        tier: 'ace',
        code: 'Toma Experta',
        title: 'Aterrizaje Legendario',
        sub: airportMeta && !airportMeta.isGeneric ? `${airportMeta.city} (${airportMeta.iata}) · Pista Negra` : 'Pista Negra · Máxima precisión',
        rail: 'linear-gradient(90deg,#38BDF8,#10B981,#FBBF24)',
        badgeCls: 'is-omega',
      };
    }
    if (track === 'Rojo') {
      return {
        tier: 'pro',
        code: 'Aterrizaje',
        title: 'Toma de Precisión',
        sub: airportMeta && !airportMeta.isGeneric ? `${airportMeta.city} (${airportMeta.iata}) · Pista Roja` : 'Pista Roja · Vuelo difícil superado',
        rail: 'linear-gradient(90deg,#38BDF8,#10B981)',
        badgeCls: 'is-win',
      };
    }
    if (track === 'Amarillo') {
      return {
        tier: 'clean',
        code: 'Aterrizaje',
        title: 'Aterrizaje Limpio',
        sub: airportMeta && !airportMeta.isGeneric ? `${airportMeta.city} (${airportMeta.iata}) · Pista Amarilla` : 'Pista Amarilla · Toma estabilizada',
        rail: 'linear-gradient(90deg,#38BDF8,#10B981)',
        badgeCls: 'is-win',
      };
    }
    return {
      tier: 'clean',
      code: 'Aterrizaje',
      title: 'Aterrizaje Seguro',
      sub: airportMeta && !airportMeta.isGeneric ? `${airportMeta.city} (${airportMeta.iata}) · Pista Verde` : 'Pista Verde · Toma segura en R7',
      rail: 'linear-gradient(90deg,#38BDF8,#10B981)',
      badgeCls: 'is-win',
    };
  }

  let title = 'Aproximación Abortada';
  let code = 'Incidente';
  if (incArr.length >= 2) {
    title = 'Fallo Múltiple en Cabina';
    code = `${incArr.length} Fallos`;
  } else if (incSet.has(normName('Inclinación'))) {
    title = 'Pérdida de Eje';
    code = 'Bank Angle';
  } else if (incSet.has(normName('Colisión'))) {
    title = 'Colisión en Aproximación';
    code = 'Alerta TCAS';
  } else if (incSet.has(normName('Pista'))) {
    title = 'Salida de Pista';
    code = 'Overrun';
  } else if (incSet.has(normName('Frenos'))) {
    title = 'Fallo de Frenado';
    code = 'Brakes';
  } else if (incSet.has(normName('Tren'))) {
    title = 'Sin Tren de Aterrizaje';
    code = 'Gear Fail';
  } else if (incSet.has(normName('Flaps'))) {
    title = 'Fallo de Flaps';
    code = 'Flaps Fail';
  }
  const locSub = airportMeta && !airportMeta.isGeneric ? `${airportMeta.city} (${airportMeta.iata})` : `Pista ${tMeta.id}`;
  return {
    tier: 'incident',
    code,
    title,
    sub: incArr.length > 0 ? `${locSub} · ${incArr.join(' + ')}` : `${locSub} · Incidente en aproximación`,
    rail: 'linear-gradient(90deg,#F59E0B,#E11D48)',
    badgeCls: 'is-loss',
  };
}

const PALETTE_CHOICES = [
  // Rojos, Terracotas y Corales (8)
  { color: '#DC2626', color2: '#991B1B', label: 'Rubí' },
  { color: '#E11D48', color2: '#9F1239', label: 'Carmesí' },
  { color: '#FB7185', color2: '#BE123C', label: 'Coral' },
  { color: '#B4451F', color2: '#7A2A10', label: 'Marte' },
  { color: '#991B1B', color2: '#450A0A', label: 'Granate' },
  { color: '#831843', color2: '#500724', label: 'Burdeos' },
  { color: '#BE185D', color2: '#831843', label: 'Frambuesa' },
  { color: '#DB2777', color2: '#831843', label: 'Magenta' },
  // Naranjas, Ámbares y Oros (8)
  { color: '#EA580C', color2: '#9A3412', label: 'Naranja' },
  { color: '#F97316', color2: '#C2410C', label: 'Mandarina' },
  { color: '#D97706', color2: '#92400E', label: 'Ámbar' },
  { color: '#C27803', color2: '#7D4B00', label: 'Ocre' },
  { color: '#EAB308', color2: '#9A6E00', label: 'Oro' },
  { color: '#CA8A04', color2: '#713F12', label: 'Mostaza' },
  { color: '#8A7336', color2: '#54451E', label: 'Bronce' },
  { color: '#5C3317', color2: '#331A0B', label: 'Caoba' },
  // Verdes, Olivas y Esmeraldas (8)
  { color: '#84CC16', color2: '#4D7C0F', label: 'Lima' },
  { color: '#65A30D', color2: '#365314', label: 'Pistacho' },
  { color: '#4D6B1E', color2: '#2A3D0E', label: 'Oliva' },
  { color: '#16A34A', color2: '#14532D', label: 'Trébol' },
  { color: '#1F6E43', color2: '#12462A', label: 'Bosque' },
  { color: '#10B981', color2: '#047857', label: 'Esmeralda' },
  { color: '#059669', color2: '#064E3B', label: 'Jade' },
  { color: '#0F766E', color2: '#115E59', label: 'Pino' },
  // Turquesas, Cianes y Azules (12)
  { color: '#0D9488', color2: '#134E4A', label: 'Turquesa' },
  { color: '#06B6D4', color2: '#0E7490', label: 'Cian' },
  { color: '#0891B2', color2: '#164E63', label: 'Aguamarina' },
  { color: '#0284C7', color2: '#1E3A8A', label: 'Cerúleo' },
  { color: '#0369A1', color2: '#0C4A6E', label: 'Océano' },
  { color: '#035388', color2: '#083354', label: 'Abisal' },
  { color: '#5EA2F5', color2: '#2563EB', label: 'Celeste' },
  { color: '#3B82F6', color2: '#1D4ED8', label: 'Cobalto' },
  { color: '#2563EB', color2: '#1E3A8A', label: 'Zafiro' },
  { color: '#1D4ED8', color2: '#172554', label: 'Real' },
  { color: '#1D2F6F', color2: '#111C45', label: 'Marino' },
  { color: '#4338CA', color2: '#281F85', label: 'Índigo' },
  // Violetas, Rosas y Neutros Nobles (12)
  { color: '#4F46E5', color2: '#312E81', label: 'Ultramar' },
  { color: '#6D28D9', color2: '#3B0764', label: 'Púrpura' },
  { color: '#7C3AED', color2: '#4C1D95', label: 'Amatista' },
  { color: '#9333EA', color2: '#581C87', label: 'Lavanda' },
  { color: '#A21CAF', color2: '#581C87', label: 'Ciruela' },
  { color: '#D946EF', color2: '#86198F', label: 'Orquídea' },
  { color: '#F472B6', color2: '#BE185D', label: 'Rosa' },
  { color: '#78716C', color2: '#44403C', label: 'Piedra' },
  { color: '#64748B', color2: '#334155', label: 'Acero' },
  { color: '#475569', color2: '#1E293B', label: 'Pizarra' },
  { color: '#334155', color2: '#0F172A', label: 'Grafito' },
  { color: '#1E293B', color2: '#090D16', label: 'Obsidiana' },
];

const ICON_CATEGORIES = [
  { id: 'all',      label: 'Todos' },
  { id: 'fantasy',  label: 'Fantasía' },
  { id: 'nature',   label: 'Naturaleza' },
  { id: 'strategy', label: 'Estrategia' },
  { id: 'science',  label: 'Ciencia' },
  { id: 'tabletop', label: 'Mesa' },
];

const ICON_ITEMS_META = [
  // Fantasía y Aventura
  { id: 'dragon',    cat: 'fantasy' },
  { id: 'unicorn',   cat: 'fantasy' },
  { id: 'ring',      cat: 'fantasy' },
  { id: 'sword',     cat: 'fantasy' },
  { id: 'shield',    cat: 'fantasy' },
  { id: 'bow',       cat: 'fantasy' },
  { id: 'axe',       cat: 'fantasy' },
  { id: 'helmet',    cat: 'fantasy' },
  { id: 'castle',    cat: 'fantasy' },
  { id: 'wizard',    cat: 'fantasy' },
  { id: 'potion',    cat: 'fantasy' },
  { id: 'scroll',    cat: 'fantasy' },
  { id: 'crystal',   cat: 'fantasy' },
  { id: 'gauntlet',  cat: 'fantasy' },
  { id: 'skull',     cat: 'fantasy' },
  { id: 'ghost',     cat: 'fantasy' },
  { id: 'flame',     cat: 'fantasy' },
  { id: 'phoenix',   cat: 'fantasy' },
  { id: 'factions',  cat: 'fantasy' },
  { id: 'queen_moon',cat: 'fantasy' },
  { id: 'portal',    cat: 'fantasy' },
  // Naturaleza y Animales
  { id: 'hex',       cat: 'nature' },
  { id: 'tree',      cat: 'nature' },
  { id: 'leaf',      cat: 'nature' },
  { id: 'flower',    cat: 'nature' },
  { id: 'mountain',  cat: 'nature' },
  { id: 'wave',      cat: 'nature' },
  { id: 'origami',   cat: 'nature' },
  { id: 'camel',     cat: 'nature' },
  { id: 'cat',       cat: 'nature' },
  { id: 'fox',       cat: 'nature' },
  { id: 'wolf',      cat: 'nature' },
  { id: 'bird',      cat: 'nature' },
  { id: 'owl',       cat: 'nature' },
  { id: 'fish',      cat: 'nature' },
  { id: 'bee',       cat: 'nature' },
  { id: 'paw',       cat: 'nature' },
  // Estrategia, Imperios y Comercio
  { id: 'gem',       cat: 'strategy' },
  { id: 'crown',     cat: 'strategy' },
  { id: 'coin',      cat: 'strategy' },
  { id: 'chest',     cat: 'strategy' },
  { id: 'bank',      cat: 'strategy' },
  { id: 'scales',    cat: 'strategy' },
  { id: 'chess',     cat: 'strategy' },
  { id: 'tile',      cat: 'strategy' },
  { id: 'city',      cat: 'strategy' },
  { id: 'factory',   cat: 'strategy' },
  { id: 'gear',      cat: 'strategy' },
  { id: 'pyramid',   cat: 'strategy' },
  { id: 'temple',    cat: 'strategy' },
  { id: 'ship',      cat: 'strategy' },
  { id: 'anchor',    cat: 'strategy' },
  { id: 'train',     cat: 'strategy' },
  { id: 'deal',      cat: 'strategy' },
  { id: 'handcuffs', cat: 'strategy' },
  // Ciencia, Misterio y Exploración
  { id: 'planet',    cat: 'science' },
  { id: 'rocket',    cat: 'science' },
  { id: 'earth',     cat: 'science' },
  { id: 'globe',     cat: 'science' },
  { id: 'compass',   cat: 'science' },
  { id: 'map',       cat: 'science' },
  { id: 'atom',      cat: 'science' },
  { id: 'dna',       cat: 'science' },
  { id: 'virus',     cat: 'science' },
  { id: 'mask',      cat: 'science' },
  { id: 'mind',      cat: 'science' },
  { id: 'magnifier', cat: 'science' },
  { id: 'key',       cat: 'science' },
  { id: 'hourglass', cat: 'science' },
  { id: 'clock',     cat: 'science' },
  { id: 'plane',     cat: 'science' },
  { id: 'biohazard', cat: 'science' },
  { id: 'cockpit',   cat: 'science' },
  // Mesa, Cartas y Fiesta
  { id: 'dice',      cat: 'tabletop' },
  { id: 'meeple',    cat: 'tabletop' },
  { id: 'cards',     cat: 'tabletop' },
  { id: 'trio',      cat: 'tabletop' },
  { id: 'hand',      cat: 'tabletop' },
  { id: 'domino',    cat: 'tabletop' },
  { id: 'tokens',    cat: 'tabletop' },
  { id: 'target',    cat: 'tabletop' },
  { id: 'drama',     cat: 'tabletop' },
  { id: 'sushi',     cat: 'tabletop' },
  { id: 'food',      cat: 'tabletop' },
  { id: 'chalice',   cat: 'tabletop' },
  { id: 'revolver',  cat: 'tabletop' },
  { id: 'flip7',     cat: 'tabletop' },
  { id: 'unoflip',   cat: 'tabletop' },
  { id: 'trio_cards',cat: 'tabletop' },
  { id: 'gotfive',   cat: 'tabletop' },
  { id: 'ballot',    cat: 'tabletop' },
  { id: 'cartoon',   cat: 'tabletop' },
];

const ICON_CHOICES = ICON_ITEMS_META.map((x) => x.id);

// =========================================================================
// 4. ESTADO GLOBAL DE LA APP
// =========================================================================
let games = [];
let deletedGameIds = [];
let matchHistory = [];
let frequentPlayers = [];
let playerProfiles = {}; // { [nameLower]: { name, color, initials } }
let hiddenProfileKeys = []; // claves normalizadas ocultas en Registrar y Ludoteca
let deletedProfileKeys = []; // claves normalizadas de perfiles sin partidas eliminados
let pendingDeletes = [];
let activeVelada = null; // { id, name, startedAtMs }
let statsScope = { mode: 'active', disabledKeys: [], activeGroupId: '', groups: [] };

const PLAYER_AVATAR_COLORS = [
  '#227554', '#D48A17', '#2563EB', '#D04E36', '#7C3AED',
  '#0D9488', '#E11D48', '#0284C7', '#A21CAF', '#65A30D',
  '#EA580C', '#475569'
];

let matchTimer = {
  running: false,
  startedAtMs: null,
  elapsedMs: 0,
  gameId: '',
};
let timerIntervalId = null;

let uiState = {
  activeTab: 'log', // 'log' | 'history' | 'stats' | 'shelf'
  historyProfileKey: 'all',
  historyFilterGame: 'all',
  historySearch: '',
  historyLimit: 30,
  expandedHistoryLedgerId: null,
  historyGroupMode: 'sessions', // 'sessions' (Días + Veladas) | 'flat' (Lista)
  collapsedSessionDates: {},
  collapsedVeladaIds: {},
  shelfShowExternal: false,
  pandemicRolesOpen: false,
  statsFilterGame: 'all',
  statsSubTab: 'overview', // 'overview' | 'ranking' | 'badges'
  rankingSeasonId: 'all', // 'all' (Histórico) | 'YYYY-Q1'..'YYYY-Q4'
  rankingHeroSlide: 0, // 0 = Nota Elo (0-10) | 1 = Maestría por Letras (C-SS)
  rankingHeroDir: '',
  rankingResetPreviewOpen: false,
  statsSubTabDir: '',
  statsHeroDir: '',
  vsHeroSlide: 0,
  vsHeroDir: '',
  vsWaveMetric: 'wins',
  vsWaveFocusId: '',
  vsWaveSkipAnim: false,
  vsRadarAxis: '',
  trophyHallSlide: 0,
  trophyHallDir: '',
  badgesVsFilter: 'all',
  badgesViewMode: 'titles', // 'titles' | 'milestones'
  vsMedalGroupKey: '',
  statsDonutMode: 'plays', // 'plays' | 'hours' | 'weight'
  statsDonutSelectedIdx: -1,
  statsDonutExpanded: false,
  statsRecentPointsMode: 'recent', // 'recent' | 'top'
  ptsCardGameIdx: 0,
  ptsCardDir: '',
  ptsFocusPlayerKey: '',
  ptsSelectedMatchIdx: -1,
  ptsAnchorMatchIdx: -1,
  singleEvoFocusPlayerKey: '',
  singleEvoSelectedMatchIdx: -1,
  singleEvoAnchorMatchIdx: -1,
  statsPlayerMode: 'all', // 'all' | 'single' | 'vs'
  statsPlayerA: '',
  statsPlayerB: '',
  logGameSearch: '',
  logSearchOpen: false,
  logGameMode: 'recent', // 'recent' | 'favorites' | 'all'
  shelfSearch: '',
  shelfSort: 'default', // 'default' | 'favorites' | 'rating' | 'most_played' | 'az' | 'calc'
  shelfTags: [], // array de IDs de GAME_TAG_CATALOG
  shelfProfileKey: 'all',
  lastPersonProfileKey: 'sebas',
  openCorpPickerIdx: -1,
  timerOpen: false,
  logDurOpen: false,
  logNotesOpen: false,
  ttFailsExpanded: false,
  expandedMatchId: null,
  heatmapView: 'month', // 'month' | 'year'
  heatmapMonthKey: '', // 'YYYY-MM'
  heatmapScope: '12m', // '12m' | 'YYYY'
  heatmapSelectedDate: '',
  heatmapMonthDir: '',
  heatmapDetailExpanded: false,
  dustyTab: 'dusty', // 'dusty' | 'unplayed'
  dustyExpanded: false,
  monthlyScope: '6m', // '6m' | '12m'
  monthlySelectedKey: '',
  ratingChartFocusKey: '',
  ratingChartSelectedIdx: -1,
  masteryChartFocusKey: '',
  masteryChartSelectedIdx: -1,
};

let tableToolsState = {
  activeTab: 'picker', // 'picker' | 'starter' | 'round' | 'turn'
  // Decisor "¿A qué jugar?"
  pickPlayers: 0, // 0 = cualquiera
  pickMaxTime: 0, // 0 = cualquiera
  pickType: 'all', // 'all' | 'competitive' | 'coop' | 'solo'
  pickTags: [], // array de IDs de GAME_TAG_CATALOG
  pickOnlyFavs: false,
  pickDustyFirst: false,
  pickIncludeExternal: false,
  pickedGameId: null,
  isRollingGame: false,
  // Sorteo "¿Quién empieza?"
  starterCustomPlayers: [],
  starterSelected: [],
  starterWinner: '',
  starterOrder: [],
  isRollingStarter: false,
  // Contador de rondas y turnos
  roundNum: 1,
  turnIdx: 0,
  // Temporizador de turno
  turnPresetSec: 60,
  turnRemainingSec: 60,
  turnRunning: false,
  turnSound: true,
};
let turnTimerIntervalId = null;

let activeChartInstances = [];

function destroyActiveCharts() {
  activeChartInstances.forEach((ch) => {
    try { ch.destroy(); } catch (e) {}
  });
  activeChartInstances = [];
}

let syncState = {
  mode: 'local', // 'connecting' | 'sheets' | 'local'
  connected: false,
  apiUrl: '',
  pin: '',
  errorMessage: '',
  isSaving: false,
  isLoading: false,
  lastSyncedAt: null,
  catalogSupported: null, // null | true | false
  catalogDirty: false,
  catalogUpdatedAtMs: 0,
  catalogSyncedAtMs: 0,
  swStatus: 'checking', // 'checking' | 'active' | 'unsupported' | 'local_file' | 'error'
  serverVersion: 0,
  lastSwCheckAt: 0,
  updateAvailable: false,
};
let swRegistrationRef = null;
let swUpdateBannerDismissed = false;
let catalogPushTimerId = null;

function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function createEmptyDraft(gameId = 'harmonies') {
  const g = games.find((x) => x.id === gameId) || DEFAULT_GAMES[0];
  const today = todayISO();
  return {
    editingMatchId: null,
    editingCreatedAtMs: null,
    editingOriginalSource: null,
    gameId: g.id,
    date: today,
    dateSetOn: today,
    manualDateOverride: false,
    duration: g.defaultDuration || 30,
    notes: '',
    veladaId: '',
    veladaName: '',
    veladaConfig: null,
    // Extras por juego
    harmoniesSide: 'A',
    harmoniesSpirit: false,
    harmoniesBreakdown: null,
    scoreBreakdown: null,
    calcSnapshot: null,
    splendorWinType: '20 puntos',
    tfmMap: 'Tharsis',
    tfmGenerations: 10,
    wyrmspanSolo: false,
    lotrWinType: 'Anillo / Monte',
    trioWinType: '3 Tríos',
    winMode: '',
    customWinMode: '',
    claimFactions: [],
    splendorGemColor: '',
    uuUnicorns: {},
    uuLetters: {},
    playMode: '',
    coopWon: true,
    coopLevel: 8,
    coopLivesLeft: null,
    coopShurikensLeft: null,
    mindBlindMode: false,
    takeTimeFromChapter: 1,
    takeTimeFromClock: 1,
    takeTimeChapter: 1,
    takeTimeClock: 1,
    takeTimeClockFails: {},
    coopAttempts: null,
    crewMissionFrom: 1,
    crewMissionTo: 1,
    crewFails: 0,
    crewDistress: false,
    pandemicCures: null,
    pandemicCuredColors: [],
    pandemicEradicatedColors: [],
    pandemicOutbreaks: null,
    skyAirport: '',
    skyPilotIdx: 0,
    lotrFellowshipIdx: 0,
    skyIncidents: [],
    coopLossReason: '',
    // Jugadores
    players: [
      { name: '', score: '', winner: false, tag: '' },
      { name: '', score: '', winner: false, tag: '' },
    ],
    manualWinnerOverride: false,
  };
}

let draft = createEmptyDraft('harmonies');

function syncDraftDateToToday({ force = false } = {}) {
  if (draft.editingMatchId && !force) return false;
  const today = todayISO();
  const shouldReset = force || !draft.manualDateOverride || draft.dateSetOn !== today || !draft.date;
  if (!shouldReset) return false;
  const changed = draft.date !== today || draft.manualDateOverride || draft.dateSetOn !== today;
  draft.date = today;
  draft.dateSetOn = today;
  draft.manualDateOverride = false;
  if (changed) saveDraftLocal();
  return changed;
}

function getEffectivePlayMode(game) {
  if (!game || !Array.isArray(game.playModes) || game.playModes.length === 0) return '';
  if (draft.playMode && game.playModes.includes(draft.playMode)) return draft.playMode;
  return game.playModes[0];
}

function isDraftSoloMode(game) {
  const pm = getEffectivePlayMode(game).toLowerCase();
  return pm.includes('solitario') || pm.includes('automa');
}

function getEffectiveWinMode(game) {
  if (!game || !Array.isArray(game.winModes) || game.winModes.length === 0) return '';
  if (draft.winMode === '__custom__' && game.allowCustomWinMode) return '__custom__';
  if (draft.winMode && game.winModes.includes(draft.winMode)) return draft.winMode;
  return game.winModes[0];
}

function getResolvedWinModeText(game) {
  const wm = getEffectiveWinMode(game);
  if (!wm) return '';
  if (wm === '__custom__') return (draft.customWinMode || '').trim() || game.winModes[0];
  return wm;
}

function getEffectiveScoringType(game, playMode = null) {
  if (!game) return 'points';
  if (game.extraType === 'last_bullet') {
    const pm = String(playMode ?? getEffectivePlayMode(game)).toLowerCase();
    if (pm.includes('coop') || pm.includes('solitario') || pm.includes('automa')) return 'coop';
    return 'winner_only';
  }
  return game.scoringType || 'points';
}

function getMatchScoringType(match) {
  if (match && match.scoringType) return match.scoringType;
  const g = getGameById(match?.gameId);
  if (g.extraType === 'last_bullet') {
    const pm = String(match?.meta?.playMode || '').toLowerCase();
    if (pm.includes('pvp')) return 'winner_only';
    if (pm.includes('coop') || pm.includes('solitario') || match?.meta?.coopWon !== undefined) return 'coop';
    return 'winner_only';
  }
  return g.scoringType || 'points';
}

const HISTORY_GAME_TYPE_FILTERS = {
  '__type:points': { key: 'points', label: 'Puntos', fullLabel: 'Juegos de Puntos', color: '#2563EB', icon: 'scales' },
  '__type:winner_only': { key: 'winner_only', label: 'Corona', fullLabel: 'Juegos de Corona', color: '#D48A17', icon: 'crown' },
  '__type:coop': { key: 'coop', label: 'Cooperativo', fullLabel: 'Juegos Cooperativos', color: '#0F766E', icon: 'mind' },
};

function getHistoryGameTypeFilterInfo(val) {
  return (val && HISTORY_GAME_TYPE_FILTERS[val]) ? HISTORY_GAME_TYPE_FILTERS[val] : null;
}

function matchesHistoryGameFilter(match, filterVal) {
  if (!filterVal || filterVal === 'all') return true;
  const typeInfo = getHistoryGameTypeFilterInfo(filterVal);
  if (typeInfo) return getMatchScoringType(match) === typeInfo.key;
  return match.gameId === filterVal;
}

// Estado temporal para los marcadores en vivo
let flip7State = null;
let sushiState = null;
let skullKingState = null;
let farawayState = null;
let odinState = null;
let harmoniesState = null;
let wyrmspanState = null;
let tfmState = null;
let ttrState = null;
let propolisState = null;
let sspState = null;
let flamecraftState = null;
let castleComboState = null;

function resetAllCalculators() {
  flip7State = null;
  sushiState = null;
  skullKingState = null;
  farawayState = null;
  odinState = null;
  harmoniesState = null;
  wyrmspanState = null;
  tfmState = null;
  ttrState = null;
  propolisState = null;
  sspState = null;
  flamecraftState = null;
  castleComboState = null;
}


// =========================================================================
// MOTOR DE MEMOIZACIÓN POR VERSIÓN DE DATOS (v5.0)
// =========================================================================
let dataVersion = 1;
const _memoStore = new Map();

function invalidateDataCaches() {
  dataVersion += 1;
  _memoStore.clear();
}

function getMatchesMemoKey(matches) {
  if (!Array.isArray(matches) || matches.length === 0) return 'EMPTY';
  if (matches === matchHistory) return 'ALL';
  if (matches.length === matchHistory.length && matches[0]?.id === matchHistory[0]?.id && matches[matches.length - 1]?.id === matchHistory[matchHistory.length - 1]?.id) {
    return 'ALL_CLONE';
  }
  return `${matches.length}:${matches.map((m) => m.id).join(',')}`;
}

function memoizedCompute(key, fn) {
  if (_memoStore.has(key)) return _memoStore.get(key);
  const val = fn();
  if (_memoStore.size > 64) _memoStore.clear();
  _memoStore.set(key, val);
  return val;
}

// =========================================================================
// 5. PWA ICONO DINÁMICO + MANIFEST + TEMA OSCURO
// =========================================================================
function setupPwaAssets() {
  // En HTTPS / GitHub Pages usamos manifest.json e iconos PNG estáticos reales para iOS/Android
  if (location.protocol !== 'file:') return;
  try {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    // Fondo degradado esmeralda profundo elegante
    const bg = ctx.createLinearGradient(0, 0, size, size);
    bg.addColorStop(0, '#142620');
    bg.addColorStop(0.55, '#1F4236');
    bg.addColorStop(1, '#0D1B17');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    // Brillo cálido
    const glow = ctx.createRadialGradient(size * 0.5, size * 0.45, 24, size * 0.5, size * 0.5, 230);
    glow.addColorStop(0, 'rgba(217, 145, 30, 0.28)');
    glow.addColorStop(1, 'rgba(217, 145, 30, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);

    // Isotipo v6.0: Meeple clásico tallado en degradado marfil -> oro satinado
    ctx.save();
    ctx.translate(74, 74);
    ctx.scale(364 / 36, 364 / 36);
    const meeplePath = new Path2D('M18.00,4.40 C20.90,4.40 22.30,6.90 22.60,10.10 C22.80,11.40 24.40,12.20 26.60,13.10 C29.40,14.30 31.30,15.80 31.30,17.80 C31.30,19.50 29.70,20.30 27.30,20.60 C26.10,20.70 25.10,20.80 24.60,21.50 C26.40,24.40 28.30,27.60 29.40,29.50 C30.10,30.70 29.40,31.60 27.90,31.60 C26.10,31.60 24.10,31.60 22.90,31.60 C21.90,31.60 21.30,30.90 20.70,29.80 C19.80,28.00 19.00,25.40 18.00,25.40 C17.00,25.40 16.20,28.00 15.30,29.80 C14.70,30.90 14.10,31.60 13.10,31.60 C11.90,31.60 9.90,31.60 8.10,31.60 C6.60,31.60 5.90,30.70 6.60,29.50 C7.70,27.60 9.60,24.40 11.40,21.50 C10.90,20.80 9.90,20.70 8.70,20.60 C6.30,20.30 4.70,19.50 4.70,17.80 C4.70,15.80 6.60,14.30 9.40,13.10 C11.60,12.20 13.20,11.40 13.40,10.10 C13.70,6.90 15.10,4.40 18.00,4.40 Z');
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    const mGrad = ctx.createLinearGradient(6, 5, 30, 31);
    mGrad.addColorStop(0, '#FFFDF6');
    mGrad.addColorStop(0.45, '#F9E5B4');
    mGrad.addColorStop(1, '#CE861B');
    ctx.fillStyle = mGrad;
    ctx.fill(meeplePath);
    ctx.restore();

    const pngUrl = canvas.toDataURL('image/png');
    const apple = document.getElementById('dynamic-apple-icon');
    const fav = document.getElementById('dynamic-favicon');
    if (apple) apple.href = pngUrl;
    if (fav) fav.href = pngUrl;

    const manifest = {
      name: 'Ludoteca — Diario de Partidas',
      short_name: 'Ludoteca',
      description: 'Registro de partidas, estadísticas y marcadores rápidos',
      start_url: window.location.pathname || './',
      display: 'standalone',
      orientation: 'portrait',
      background_color: '#F6F3EC',
      theme_color: '#142620',
      icons: [{ src: pngUrl, sizes: '512x512', type: 'image/png', purpose: 'any maskable' }],
    };
    const blob = new Blob([JSON.stringify(manifest)], { type: 'application/manifest+json' });
    const link = document.getElementById('dynamic-manifest');
    if (link) link.href = URL.createObjectURL(blob);
  } catch (e) {
    console.warn('PWA assets skip:', e);
  }
}

function applyTheme(theme) {
  const isDark = theme === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  const sun = document.getElementById('icon-sun');
  const moon = document.getElementById('icon-moon');
  if (sun && moon) {
    sun.classList.toggle('hidden', !isDark);
    moon.classList.toggle('hidden', isDark);
  }
  const meta = document.getElementById('meta-theme-color');
  if (meta) meta.content = isDark ? '#060E0B' : '#081410';
  try { localStorage.setItem(KEYS.THEME, isDark ? 'dark' : 'light'); } catch (e) {}
  if (typeof uiState !== 'undefined' && uiState.activeTab === 'stats' && document.getElementById('view-stats')) {
    if (typeof ensureStatsAndRun === 'function') ensureStatsAndRun('renderStatsTab');
    else if (typeof renderStatsTab === 'function') renderStatsTab();
  }
}

function syncIosStandaloneViewport() {
  try {
    const root = document.documentElement;
    const isIos = /iP(hone|ad|od)/i.test(navigator.userAgent || '')
      || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isStandalone = window.navigator.standalone === true
      || Boolean(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
    root.classList.toggle('ios-standalone', Boolean(isIos && isStandalone));
  } catch (e) {}
}

function initTheme() {
  let saved = null;
  try { saved = localStorage.getItem(KEYS.THEME); } catch (e) {}
  if (saved === 'dark' || saved === 'light') {
    applyTheme(saved);
  } else {
    applyTheme('light');
  }
}

// =========================================================================
// 6. UTILIDADES E ICONOS SVG DE JUEGOS
// =========================================================================
function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getGameById(id) {
  return games.find((g) => g.id === id) || {
    id: id || 'custom',
    name: id || 'Juego',
    color: '#475569',
    color2: '#1E293B',
    icon: 'dice',
    scoringType: 'points',
    extraType: 'none',
    defaultDuration: 30,
  };
}
function isExternalGame(g) {
  return Boolean(g && g.external);
}

function getOwnedGames() {
  return (games || []).filter((g) => !isExternalGame(g));
}

function getExternalGames() {
  return (games || []).filter((g) => isExternalGame(g));
}

function isFriendGamesIncludedNow() {
  return Boolean(activeVelada && activeVelada.includeExternal);
}

function formatExternalOwnerLabel(g) {
  if (!g || !g.external) return '';
  const owner = String(g.ownerName || '').trim();
  return owner ? `De ${owner}` : 'De amigo';
}

function promoteExternalGameToOwned(gameId) {
  const g = (games || []).find((x) => x.id === gameId);
  if (!g || !g.external) return false;
  delete g.external;
  delete g.ownerName;
  g.metaUpdatedAt = Date.now();
  saveGamesLocal(true);
  if (syncState.connected && syncState.apiUrl) {
    syncFromSheets({ silent: true });
  }
  return true;
}


const COMPACT_GAME_NAMES = {
  lotr_duel: 'LOTR: Duel',
  lotr_battle: 'LOTR: Battle',
  ttr_europa: 'Ticket to Ride',
};

function shortenLongGameTitle(rawName) {
  const s = String(rawName || '').trim();
  if (!s) return '';
  if (/^lord of the rings\s*:/i.test(s)) {
    const rest = s.replace(/^lord of the rings\s*:\s*/i, '').trim();
    if (/^battle/i.test(rest)) return 'LOTR: Battle';
    if (/^duel/i.test(rest)) return 'LOTR: Duel';
    return `LOTR: ${rest}`;
  }
  if (/^ticket to ride\s*:/i.test(s)) {
    return 'Ticket to Ride';
  }
  return s;
}

function getCompactGameName(g) {
  if (!g) return '';
  if (typeof g === 'string') return shortenLongGameTitle(g);
  if (g.shortName && String(g.shortName).trim()) return String(g.shortName).trim();
  if (g.id && COMPACT_GAME_NAMES[g.id]) return COMPACT_GAME_NAMES[g.id];
  return shortenLongGameTitle(g.name || '');
}

function getCompactGameNameById(gameId, fallbackName = '') {
  if (gameId && COMPACT_GAME_NAMES[gameId]) return COMPACT_GAME_NAMES[gameId];
  const g = gameId ? games.find((x) => x.id === gameId) : null;
  if (g) return getCompactGameName(g);
  return shortenLongGameTitle(fallbackName || gameId || '');
}

const GAME_SHORT_CODES_BY_ID = {
  wyrmspan: 'WYR',
  splendor_duel: 'SPD',
  terraforming_mars: 'TFM',
  harmonies: 'HRM',
  lotr_duel: 'LRD',
  lotr_battle: 'BFME',
  jaipur: 'JAI',
  unstable_unicorns: 'UU',
  oceanos_de_papel: 'SSP',
  last_bullet: 'LB',
  splendor_marvel: 'SPM',
  azul_duel: 'AZD',
  ttr_europa: 'TTR',
  monopoly_deal: 'MND',
  skull_king: 'SK',
  faraway: 'FAR',
  trio: 'TRÍO',
  virus: 'VRS!',
  odin: 'ODÍN',
  got_five: 'G5!',
  the_mind: 'MIND',
  pandemic: 'PND',
  sky_team: 'SKY',
  flip_7: 'F7',
  sleeping_queens: 'SQ',
  exploding_kittens: 'EK',
  sushi_go: 'SGO!',
  propolis: 'PRP',
  claim: 'CLM',
  take_time: 'TT',
  flamecraft: 'FLM',
  castle_combo: 'CMB',
  fliptoons: 'FLT',
};

const GAME_SHORT_CODES_BY_NAME = {
  'wyrmspan': 'WYR',
  'splendor duel': 'SPD',
  'terraforming mars': 'TFM',
  'harmonies': 'HRM',
  'lotr: duel': 'LRD',
  'lord of the rings: duel': 'LRD',
  'lotr: battle': 'BFME',
  'lord of the rings: battle for middle-earth': 'BFME',
  'jaipur': 'JAI',
  'unstable unicorns': 'UU',
  'sea salt & paper': 'SSP',
  'last bullet': 'LB',
  'splendor marvel': 'SPM',
  'azul duel': 'AZD',
  'ticket to ride: europa': 'TTR',
  'ticket to ride': 'TTR',
  'monopoly deal': 'MND',
  'skull king': 'SK',
  'faraway': 'FAR',
  'trio': 'TRÍO',
  'virus!': 'VRS!',
  'virus': 'VRS!',
  'odin': 'ODÍN',
  'got five!': 'G5!',
  'got five': 'G5!',
  'the mind': 'MIND',
  'pandemic': 'PND',
  'sky team': 'SKY',
  'flip 7': 'F7',
  'sleeping queens': 'SQ',
  'exploding kittens': 'EK',
  'sushi go!': 'SGO!',
  'sushi go': 'SGO!',
  'propolis': 'PRP',
  'claim': 'CLM',
  'take time': 'TT',
  'flamecraft': 'FLM',
  'castle combo': 'CMB',
  'fliptoons': 'FLT',
};

function normalizeShortCodeKey(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function getGameShortCode(game) {
  if (!game) return '—';
  if (typeof game.shortCode === 'string' && game.shortCode.trim()) {
    return game.shortCode.trim().toUpperCase();
  }
  if (game.id && GAME_SHORT_CODES_BY_ID[game.id]) {
    return GAME_SHORT_CODES_BY_ID[game.id];
  }
  const fullKey = normalizeShortCodeKey(game.name);
  if (GAME_SHORT_CODES_BY_NAME[fullKey]) return GAME_SHORT_CODES_BY_NAME[fullKey];

  const compactKey = normalizeShortCodeKey(getCompactGameName(game));
  if (GAME_SHORT_CODES_BY_NAME[compactKey]) return GAME_SHORT_CODES_BY_NAME[compactKey];

  const stopWords = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'y', 'the', 'of', 'for', 'and', 'to']);
  const words = String(game.name || '')
    .replace(/[&:+/·—–-]/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .trim()
    .split(/\s+/)
    .filter((w) => w && !stopWords.has(w.toLowerCase()));

  if (words.length === 0) {
    return String(game.name || 'JUG').trim().slice(0, 3).toUpperCase();
  }
  if (words.length === 1) {
    return (words[0].length <= 4 ? words[0] : words[0].slice(0, 3)).toUpperCase();
  }
  return words
    .slice(0, 4)
    .map((w) => (/^\d+$/.test(w) ? w : w[0]))
    .join('')
    .toUpperCase();
}

function getGameShortCodeById(gameId, fallbackName = '') {
  if (gameId && GAME_SHORT_CODES_BY_ID[gameId]) return GAME_SHORT_CODES_BY_ID[gameId];
  const g = gameId ? games.find((x) => x.id === gameId) : null;
  if (g) return getGameShortCode(g);
  return getGameShortCode({ id: gameId, name: fallbackName });
}

function gameIconSvg(iconName, cls = 'w-5 h-5') {
  const icons = {
    // Harmonies: hexágono con montaña, árbol y río
    hex: `<polygon points="12,2.2 20.6,7.1 20.6,16.9 12,21.8 3.4,16.9 3.4,7.1" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><path d="M5.5 15.8 9.2 10.5l2.6 3.5 2.4-3.1 4.3 4.9" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><circle cx="15.3" cy="8.2" r="1.35" fill="currentColor"/>`,
    // Wyrmspan: dragón alado estilizado con cuerno y ala
    dragon: `<path d="M12 10.2C9.6 6.8 6.4 4.8 2.6 4.8c.6 3.2 1.8 5.8 3.6 7.8-.8.6-1.2 1.4-1.2 2.4 1.6-.4 3-.1 4.1.9.7-.9 1.7-1.4 2.9-1.5" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 10.2c2.4-3.4 5.6-5.4 9.4-5.4-.6 3.2-1.8 5.8-3.6 7.8.8.6 1.2 1.4 1.2 2.4-1.6-.4-3-.1-4.1.9-.7-.9-1.7-1.4-2.9-1.5" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 7.4 14 13l-2 6.6L10 13l2-5.6Z" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>`,
    // Terraforming Mars: planeta rojo con órbita y cráteres
    planet: `<circle cx="12" cy="12" r="8.6" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.85"/><circle cx="9.2" cy="9.2" r="2.2" fill="currentColor" fill-opacity="0.20" stroke="currentColor" stroke-width="1.45"/><circle cx="15.3" cy="14.5" r="1.5" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.4"/><circle cx="15.2" cy="8.1" r="0.95" fill="currentColor"/><circle cx="8.6" cy="15.6" r="0.95" fill="currentColor"/>`,
    // Splendor Duel: diamante tallado + destello real
    gem: `<polygon points="6.2,4.5 17.8,4.5 21.5,9.8 12,20.8 2.5,9.8" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><path d="M2.5 9.8h19M12 20.8 8.4 9.8 12 4.5l3.6 5.3L12 20.8Z" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/><path d="M19.5 3.2v2.4M18.3 4.4h2.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`,
    // Lord of the Rings: Duel: El Anillo Único con luz estelar
    ring: `<ellipse cx="12" cy="12" rx="9" ry="5.6" transform="rotate(-24 12 12)" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="2.1"/><ellipse cx="12" cy="12" rx="5.5" ry="2.7" transform="rotate(-24 12 12)" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M18.4 3.6l.5 1.4 1.4.5-1.4.5-.5 1.4-.5-1.4-1.4-.5 1.4-.5.5-1.4Z" fill="currentColor"/>`,
    // Lord of the Rings: Battle for Middle-earth: espadas cruzadas de batalla
    sword: `<path d="M5.2 18.8 18.8 5.2M18.8 18.8 5.2 5.2" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/><path d="M6.2 13.8 10.2 17.8M17.8 13.8 13.8 17.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="4.8" cy="19.2" r="1.2" fill="currentColor"/><circle cx="19.2" cy="19.2" r="1.2" fill="currentColor"/>`,
    // Jaipur: camello mercader estilizado
    camel: `<path d="M4.2 18.5v-5.2c0-1.4.8-2.3 2-2.6l1.3-.4c.8-2 2.3-3.1 3.7-2.6 1 .3 1.4 1.3 1.8 1.3s1-.9 2-1.1c1.3-.3 2.4.6 2.9 2.1l1.2-.8c.8-.5 1.8 0 1.8.9 0 .9-.7 1.6-1.5 1.8l-1.2.3v6.3M8 15.2v3.3M15.2 15.2v3.3M7.8 15.2h7.6" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/><circle cx="19.1" cy="10.2" r="0.7" fill="currentColor"/>`,
    // Sea Salt & Paper: barco de origami sobre ola
    origami: `<path d="M3.2 14.6 12 4.4l8.8 10.2-3.4 3.4H6.6l-3.4-3.4Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><path d="M12 4.4v13.6M3.2 14.6h17.6" stroke="currentColor" stroke-width="1.55"/><path d="M3.5 20.6c2-.9 3.6.9 5.6 0s3.6.9 5.6 0 3.6.9 5.8 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
    // Last Bullet: mira táctica + bala central
    target: `<circle cx="12" cy="12" r="7.8" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.85"/><path d="M12 2.2v3.2M12 18.6v3.2M2.2 12h3.2M18.6 12h3.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M10.2 15.6v-4.2c0-1.5.8-2.8 1.8-3.5 1 .7 1.8 2 1.8 3.5v4.2h-3.6Z" fill="currentColor"/>`,
    // Splendor Marvel: escudo/guantelete con las 6 Gemas del Infinito
    gauntlet: `<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.85"/><circle cx="12" cy="12" r="6.1" fill="none" stroke="currentColor" stroke-width="1.15" stroke-opacity="0.72"/><polygon points="12.00,8.00 13.03,10.68 15.90,10.83 13.66,12.64 14.41,15.42 12.00,13.85 9.59,15.42 10.34,12.64 8.10,10.83 10.97,10.68" fill="currentColor"/>`,
    // Azul Duel: azulejo portugués con estrella geométrica
    tile: `<rect x="3.2" y="3.2" width="17.6" height="17.6" rx="2.8" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8"/><path d="M12 5.2 13.9 10.1 18.8 12l-4.9 1.9L12 18.8l-1.9-4.9L5.2 12l4.9-1.9L12 5.2Z" fill="currentColor" fill-opacity="0.32" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="12" cy="12" r="1.15" fill="currentColor"/><circle cx="6.6" cy="6.6" r="0.9" fill="currentColor"/><circle cx="17.4" cy="6.6" r="0.9" fill="currentColor"/><circle cx="6.6" cy="17.4" r="0.9" fill="currentColor"/><circle cx="17.4" cy="17.4" r="0.9" fill="currentColor"/>`,
    // Unstable Unicorns: cabeza de unicornio con cuerno en espiral
    unicorn: `<path d="M6.2 19.6c.4-3.4 1.3-6.2 3.2-8.4l1.1-1.3c1.6-.8 3.5-.6 5 .5l3.6 2.8c.8.6.7 1.8-.2 2.3l-2.6 1.3c-1.1.5-2.3.3-3.1-.5l-.7-.7c-.3 1.5-.3 2.8 0 4" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.6 9.8 18.2 3.4l-2.8 7.4" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.8 9.9 8.4 7.2l2.6 1.4M6.8 14.2c-1.2.4-2 1.4-2.2 2.6" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/><circle cx="14.6" cy="12.3" r="0.95" fill="currentColor"/>`,
    // Ticket to Ride: Europa: locomotora clásica frontal
    train: `<rect x="5.2" y="3.8" width="13.6" height="12.6" rx="3.2" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.85"/><path d="M5.2 10.5h13.6M8.2 20.2l2.1-3.8M15.8 20.2l-2.1-3.8M6.8 19.2h10.4" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/><circle cx="9.2" cy="13.5" r="1.15" fill="currentColor"/><circle cx="14.8" cy="13.5" r="1.15" fill="currentColor"/><path d="M9.5 6.8h5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
    // Monopoly Deal: banco / propiedad con columnas
    bank: `<path d="M3.2 9.4 12 3.8l8.8 5.6H3.2Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><path d="M5.4 9.8v7.4M9.8 9.8v7.4M14.2 9.8v7.4M18.6 9.8v7.4M3 20h18M4.2 17.4h15.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
    // Skull King: calavera pirata con parche y bandana
    skull: `<path d="M3.2 9.4C5.4 5.2 8.4 3.6 12 3.6s6.6 1.6 8.8 5.8c-2.8-1-5.8-1.4-8.8-1.4S6 8.4 3.2 9.4Z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/><path d="M6.6 9.1v3.5c0 2.4 1.2 4.2 2.9 5.1v2.5h5v-2.5c1.7-.9 2.9-2.7 2.9-5.1V9.1" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="9.8" cy="12.8" r="1.25" fill="currentColor"/><rect x="13" y="11.6" width="2.6" height="2.4" rx="0.7" fill="currentColor"/><path d="M13 11.9 16.9 9.5M10.8 20.2v-2.1M13.2 20.2v-2.1M11.2 6h1.6" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"/>`,
    // Faraway: rosa de los vientos de explorador
    compass: `<circle cx="12" cy="12" r="8.6" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.85"/><polygon points="15.8,8.2 13.6,13.6 8.2,15.8 10.4,10.4" fill="currentColor" fill-opacity="0.30" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/><circle cx="12" cy="12" r="1.1" fill="currentColor"/><path d="M12 3.8v1.8M12 18.4v1.8M3.8 12h1.8M18.4 12h1.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
    // Trío: tres cartas/círculos en tríada perfecta
    trio: `<circle cx="12" cy="7.3" r="3.4" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.85"/><circle cx="7.4" cy="15.7" r="3.4" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.85"/><circle cx="16.6" cy="15.7" r="3.4" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.85"/>`,
    // Virus!: microbio con púas y núcleo
    virus: `<circle cx="12" cy="12" r="4.9" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.85"/><path d="M12 3.2v3.6M12 17.2v3.6M3.2 12h3.6M17.2 12h3.6M5.8 5.8l2.5 2.5M15.7 15.7l2.5 2.5M18.2 5.8l-2.5 2.5M8.3 15.7l-2.5 2.5" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/><circle cx="10.4" cy="11.1" r="1.05" fill="currentColor"/><circle cx="13.8" cy="13.2" r="0.85" fill="currentColor"/>`,
    // Odín: yelmo vikingo con cuernos y protección nasal
    helmet: `<path d="M6.6 13.4a5.4 5.4 0 0 1 10.8 0v4.4h-3.2v-2.4H9.8v2.4H6.6v-4.4Z" fill="currentColor" fill-opacity="0.17" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M6.8 11.4C4 10.8 2.5 8.5 3.1 4.9c1.1 1.7 2.4 2.5 4.4 2.6M17.2 11.4c2.8-.6 4.3-2.9 3.7-6.5-1.1 1.7-2.4 2.5-4.4 2.6" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 8v11.6M6.4 13.4h11.2" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>`,
    // Got Five!: ficha/carta con el número 5
    hand: `<path d="M7.6 17.8 4.4 7.6a1.5 1.5 0 0 1 1-1.9l3.6-1.1" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M16.4 17.8 19.6 7.6a1.5 1.5 0 0 0-1-1.9L15 4.6" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><rect x="8.1" y="4.2" width="7.8" height="15.2" rx="1.8" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="11.8" r="1.2" fill="currentColor"/>`,
    // The Mind: conexión telepática con ondas concéntricas
    mind: `<path d="M12 5.4c-2.5 0-4.3 1.5-4.3 3.7-1.4.6-2.1 2-1.8 3.5.3 1.4 1.3 2.3 2.5 2.6.4 1.7 1.8 2.8 3.6 2.8m0-12.6c2.5 0 4.3 1.5 4.3 3.7 1.4.6 2.1 2 1.8 3.5-.3 1.4-1.3 2.3-2.5 2.6-.4 1.7-1.8 2.8-3.6 2.8m0-12.6V18" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.3 10.3c.8-.5 1.5-.4 2 .2M14.7 10.3c-.8-.5-1.5-.4-2 .2M9.5 14c.8.5 1.5.5 2 0M14.5 14c-.8.5-1.5.5-2 0" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M3.2 9.6a4.8 4.8 0 0 0 0 4.8M20.8 9.6a4.8 4.8 0 0 1 0 4.8" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/>`,
    // Flip 7: cartas en abanico con el 7 protagonista
    cards: `<rect x="4" y="4.8" width="11.4" height="15.2" rx="2.2" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.85"/><path d="M15.4 6.8h2.6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9.2a2 2 0 0 1-2-2v-.8" fill="none" stroke="currentColor" stroke-width="1.75"/><path d="M7.6 9.8h4.2l-2.3 5.8" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"/>`,
    // Sleeping Queens: corona real con media luna
    crown: `<path d="M11.56 3.55a.5.5 0 0 1 .88 0l2.86 5.42a1 1 0 0 0 1.52.29l4.18-3.48a.5.5 0 0 1 .8.52l-2.74 9.96a1 1 0 0 1-.96.74H5.9a1 1 0 0 1-.96-.74L2.2 6.3a.5.5 0 0 1 .8-.52l4.18 3.48a1 1 0 0 0 1.52-.29Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.2 20.5h13.6" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/>`,
    // Exploding Kittens: gato travieso con mecha encendida
    cat: `<path d="M5.2 11.5V6.6l3.5 2.5h4.6l3.5-2.5v4.9c1.1 1.1 1.7 2.5 1.7 4 0 3.3-3.3 5.7-7.5 5.7s-7.5-2.4-7.5-5.7c0-1.5.6-2.9 1.7-4Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="8.8" cy="14.4" r="1.1" fill="currentColor"/><circle cx="13.2" cy="14.4" r="1.1" fill="currentColor"/><path d="M9.8 17c.7.6 1.7.6 2.4 0M11 9.1c.4-2.5 2.2-4 5-3.9" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/><path d="M18.6 2.4l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7.7-1.9Z" fill="currentColor"/>`,
    // Sushi Go!: rollo maki con palillos
    sushi: `<ellipse cx="12" cy="9.6" rx="7.2" ry="3.8" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.85"/><path d="M4.8 9.6v5.8c0 2.1 3.2 3.8 7.2 3.8s7.2-1.7 7.2-3.8V9.6" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.85"/><ellipse cx="12" cy="9.6" rx="2.9" ry="1.4" fill="currentColor"/><path d="M6 4.4 18.8 6.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
    // Extras para juegos personalizados
    scales: `<path d="M12 4v16M7 20h10M5 8h14" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M6 8 3.5 14a3 3 0 0 0 5 0L6 8ZM18 8l-2.5 6a3 3 0 0 0 5 0L18 8Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>`,
    meeple: `<circle cx="12" cy="5.5" r="2.4" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.85"/><path d="M6.2 10.6 12 9.1l5.8 1.5-2 4.4 2.4 5.4h-4.1l-2.1-3.4-2.1 3.4H5.8L8.2 15l-2-4.4Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/>`,
    // Pandemic: tapabocas / mascarilla médica
    mask: `<path d="M5.8 8.3c2.4-.9 10-.9 12.4 0 .6.2 1 .8 1 1.5v4.3c0 2.2-3 4.2-7.2 4.2s-7.2-2-7.2-4.2V9.8c0-.7.4-1.3 1-1.5Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><path d="M4.8 9.8H3.6c-.9 0-1.6.8-1.6 1.8v.8c0 1.1.7 1.9 1.7 1.9h1.1M19.2 9.8h1.2c.9 0 1.6.8 1.6 1.8v.8c0 1.1-.7 1.9-1.7 1.9h-1.1" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M8.4 11.7h7.2M9.2 14.3h5.6" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"/>`,
    biohazard: `<circle cx="12.00" cy="8.00" r="3.45" fill="currentColor" fill-opacity="0.14"/><circle cx="15.72" cy="14.45" r="3.45" fill="currentColor" fill-opacity="0.14"/><circle cx="8.28" cy="14.45" r="3.45" fill="currentColor" fill-opacity="0.14"/><path d="M14.10 4.89A3.75 3.75 0 1 1 9.90 4.89M17.37 17.82A3.75 3.75 0 1 1 19.46 14.19M4.54 14.19A3.75 3.75 0 1 1 6.63 17.82" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/><circle cx="12.0" cy="12.3" r="2.2" fill="none" stroke="currentColor" stroke-width="1.75"/><circle cx="12.0" cy="12.3" r="0.85" fill="currentColor"/>`,
    // Planeta Tierra con continentes definidos
    earth: `<circle cx="12" cy="12" r="8.8" fill="currentColor" fill-opacity="0.13" stroke="currentColor" stroke-width="1.85"/><path d="M6.4 6.2c1.1.3 2.5.4 3.1 1.4.4.8-.1 1.7-.9 2.3-.7.5-.7 1.4-.1 2 .9.9 1.6 1.6 1.4 3-.2 1.2-1 2.2-1.8 3.2" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/><path d="M16.8 5.2c-.8.9-2.1 1.3-2.5 2.4-.3.9.4 1.6 1.2 2 .8.4 1.8.3 2.5 1 .7.7.6 2-.1 3-.7 1-1.9 1.7-2.7 2.8-.4.6-.5 1.3-.3 2" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>`,
    // Sky Team: avión comercial en vuelo
    plane: `<path d="M20.4 4.4c.7.7.4 2-.5 2.9l-3.7 3.7 2.2 7.2-1.8 1.8-3.6-5.7-3.4 3.4.5 2.5-1.4 1.4-2.1-3.2-3.2-2.1 1.4-1.4 2.5.5 3.4-3.4-5.7-3.6 1.8-1.8 7.2 2.2 3.7-3.7c.9-.9 2.2-1.2 2.9-.5Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>`,
    // --- Nuevos iconos temáticos Ludoteca 1.0 (Fantasía, Naturaleza, Estrategia, Ciencia, Mesa) ---
    castle: `<path d="M4 20h16M6 20V9h12v11M5 9V5h2.5v2h2.2V5h4.6v2h2.2V5H19v4" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.2 20v-4.5a1.8 1.8 0 0 1 3.6 0V20" fill="none" stroke="currentColor" stroke-width="1.75"/>`,
    shield: `<path d="M12 2.8 4.6 6v5.8c0 4.8 3.1 8.1 7.4 9.5 4.3-1.4 7.4-4.7 7.4-9.5V6L12 2.8Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><path d="M12 6.5v11M7.8 10.8h8.4" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/>`,
    bow: `<path d="M6.5 4.2c6.8 1.4 10.6 5.2 12 12M6.5 4.2 18.5 16.2" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/><path d="M5.5 18.5 18.8 5.2M15.2 5.2h3.6v3.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
    axe: `<path d="M6.5 19.5 18.2 7.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12.5 6.2c2.8-2.2 6.2-2.2 8 0-1.2 2.6-1.2 5.4 0 8-1.8 2.2-5.2 2.2-8 0l2.2-4-2.2-4Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>`,
    potion: `<path d="M9.5 3.5h5M10.5 3.5v3.2L6.4 12a5.8 5.8 0 0 0 4.8 8.8h1.6a5.8 5.8 0 0 0 4.8-8.8l-4.1-5.3V3.5" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.2 14.5h9.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
    wizard: `<path d="M4 19.5h16M6.5 19.5 12 4.2l5.5 15.3" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.8 8.2 18.5 6M12 12.2l.8 1.7 1.8.2-1.3 1.2.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.2 1.8-.2.8-1.7Z" fill="currentColor"/>`,
    scroll: `<path d="M7 4.5h10a2.5 2.5 0 0 1 2.5 2.5v10a2.5 2.5 0 0 1-2.5 2.5H6.5A2.5 2.5 0 0 1 4 17V7a2.5 2.5 0 0 1 3-2.5Z" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
    ghost: `<path d="M6 19.5V11a6 6 0 1 1 12 0v8.5l-3-2-3 2-3-2-3 2Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><circle cx="9.8" cy="11" r="1.15" fill="currentColor"/><circle cx="14.2" cy="11" r="1.15" fill="currentColor"/>`,
    key: `<circle cx="8.2" cy="14.8" r="4.2" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.85"/><path d="M11.4 11.6 19.5 3.5M16.8 6.2l2.4 2.4M14.5 8.5l2.1 2.1" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/>`,
    flame: `<path d="M12.3 21.2c-4.1 0-7-2.9-7-6.9 0-2.5 1.1-4.6 2.8-6.4.2 1.5.9 2.4 1.9 2.7-.4-2.8 1.2-5.4 3.7-7.6.3 2 1.2 3.6 2.4 5.1 1.3 1.6 2.2 3.5 2.2 6.1 0 4.1-2.8 7-6 7Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>`,
    phoenix: `<path d="M12 19.5V11M12 11C9.5 7.5 5.2 6.2 3 7.5c1.2 2.8 3.6 4.6 6.8 5M12 11c2.5-3.5 6.8-4.8 9-3.5-1.2 2.8-3.6 4.6-6.8 5" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.5 19.5 12 16l2.5 3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
    crystal: `<polygon points="12,2.6 18.5,8.5 16.5,19.8 7.5,19.8 5.5,8.5" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><path d="M12 2.6v17.2M5.5 8.5h13" stroke="currentColor" stroke-width="1.45"/>`,
    tree: `<path d="M12 3.2 5.8 11.5h3.4L5.2 17h13.6l-4-5.5h3.4L12 3.2Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 17v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
    leaf: `<path d="M19.5 4.5C11 4.5 5.5 9.2 5.5 16.5c0 1.2.2 2.2.5 3 7.3 0 13.5-5.5 13.5-15Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><path d="M5.2 19.8 15.5 9.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>`,
    flower: `<circle cx="12" cy="12" r="2.6" fill="currentColor"/><circle cx="12" cy="6.4" r="2.6" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.65"/><circle cx="17.3" cy="10.2" r="2.6" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.65"/><circle cx="15.3" cy="16.5" r="2.6" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.65"/><circle cx="8.7" cy="16.5" r="2.6" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.65"/><circle cx="6.7" cy="10.2" r="2.6" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.65"/>`,
    mountain: `<path d="M3 19.2 9.8 7.5l4.2 6.8 2.6-3.8L21 19.2H3Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><path d="m8 10.8 1.8 1.2 1.8-1.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`,
    wave: `<path d="M3 9.5c2.5-2 4.8-2 7.2 0s4.8 2 7.3 0c1.2-.9 2.3-1.4 3.5-1.5M3 15c2.5-2 4.8-2 7.2 0s4.8 2 7.3 0c1.2-.9 2.3-1.4 3.5-1.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
    fox: `<path d="M5 4.8 8.5 9h7L19 4.8l1.2 7.4c0 4.4-3.7 7.6-8.2 7.6s-8.2-3.2-8.2-7.6L5 4.8Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="9.4" cy="13" r="1.1" fill="currentColor"/><circle cx="14.6" cy="13" r="1.1" fill="currentColor"/><circle cx="12" cy="16.2" r="1.2" fill="currentColor"/>`,
    wolf: `<path d="M5.5 4.2 9 8.5h6l3.5-4.3 1.3 8.2-3.5 5.4-4.3 2.4-4.3-2.4-3.5-5.4 1.3-8.2Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.2 12.6 10.5 13.4M14.8 12.6 13.5 13.4M10.5 16.5h3" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>`,
    bird: `<path d="M20.2 7.5c-2.2-.4-4.2.5-5.6 2.2-3.2-.6-6.8.8-9.6 4.3 2.4.4 4.2 1.2 5.4 2.6l-1.8 3.2 4.2-1.4c3.4-.6 5.8-3.4 6.2-7.2l1.8-1.4-0.6-2.3Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/><circle cx="16.6" cy="9.8" r="0.95" fill="currentColor"/>`,
    owl: `<path d="M6.5 5.5 9.2 7.4h5.6l2.7-1.9.8 5.5c0 4.8-2.8 8.5-6.3 8.5s-6.3-3.7-6.3-8.5l.8-5.5Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="9.6" cy="11.5" r="2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="14.4" cy="11.5" r="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m11.2 14.2.8 1.2.8-1.2" fill="currentColor"/>`,
    fish: `<path d="M3.5 12c3.2-4.2 8.4-5.4 13.2-2.6L20.5 6.8v10.4l-3.8-2.6C11.9 17.4 6.7 16.2 3.5 12Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><circle cx="8.2" cy="11.2" r="1.15" fill="currentColor"/>`,
    bee: `<polygon points="12,2.4 20.3,7.2 20.3,16.8 12,21.6 3.7,16.8 3.7,7.2" fill="currentColor" fill-opacity="0.11" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><ellipse cx="12" cy="13.2" rx="2.7" ry="4" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.65"/><path d="M9.6 12.1h4.8M9.7 14.4h4.6M9.4 10.8c-2.2-1.3-3.6.2-2.2 2.1M14.6 10.8c2.2-1.3 3.6.2 2.2 2.1M10.8 9 9.7 7M13.2 9l1.1-2" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"/>`,
    paw: `<ellipse cx="12" cy="15.2" rx="4.2" ry="3.4" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.75"/><circle cx="7.2" cy="10.4" r="1.65" fill="currentColor"/><circle cx="10.4" cy="7.8" r="1.65" fill="currentColor"/><circle cx="13.8" cy="7.8" r="1.65" fill="currentColor"/><circle cx="16.8" cy="10.4" r="1.65" fill="currentColor"/>`,
    chess: `<path d="M7 19.5h10M8.2 17h7.6l-1.2-6.5h-5.2L8.2 17ZM8.5 10.5V7h2v1.8h3V7h2v3.5" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
    gear: `<circle cx="12" cy="12" r="3.4" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.85"/><path d="M12 3.2v2.4M12 18.4v2.4M3.2 12h2.4M18.4 12h2.4M5.8 5.8l1.7 1.7M16.5 16.5l1.7 1.7M18.2 5.8l-1.7 1.7M7.5 16.5l-1.7 1.7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
    factory: `<path d="M3.5 20V10.5l5.5 3.2V10.5l5.5 3.2V8h6v12H3.5Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M16.5 5.2c1.2-.8 2.6-.8 3.8 0" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
    city: `<path d="M3.5 20V9.5h5V20M8.5 20V5h7v15M15.5 20v-8.5h5V20" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M11 8.5h2M11 11.8h2M11 15h2" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/>`,
    pyramid: `<polygon points="12,4.2 21,18.8 3,18.8" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><path d="M12 4.2 15.2 18.8M6.2 13.8h11.6" stroke="currentColor" stroke-width="1.5"/>`,
    temple: `<path d="M3.5 8.8 12 4l8.5 4.8H3.5Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M6.2 9v8.5M10 9v8.5M14 9v8.5M17.8 9v8.5M3.5 19.8h17M4.5 17.5h15" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>`,
    anchor: `<circle cx="12" cy="6.2" r="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 8.4v11.8M8.5 11.5h7M5.2 14.5c0 3.6 3.1 5.8 6.8 5.8s6.8-2.2 6.8-5.8" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/>`,
    ship: `<path d="M3.4 16.4h17.2l-2.2 3.8H5.6l-2.2-3.8Z" fill="currentColor" fill-opacity="0.20" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 3.2v13.2" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/><path d="M12 3.4 16.8 4.9 12 6.4Z" fill="currentColor"/><path d="M6.4 7.8c3.7-.7 7.5-.7 11.2 0-1.1 2.2-1.1 4.4 0 6.4-3.7-.6-7.5-.6-11.2 0 1.1-2 1.1-4.2 0-6.4Z" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M10.4 9.6l3.2 2.8M13.6 9.6l-3.2 2.8" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/>`,
    coin: `<circle cx="12" cy="12" r="8.2" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.85"/><circle cx="12" cy="12" r="5.2" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2 2"/><path d="M12 8.6v6.8M10.4 10.2h3.2" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>`,
    chest: `<rect x="4" y="8.5" width="16" height="10.5" rx="2.2" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8"/><path d="M4 12.5h16M5.5 8.5V7a2.5 2.5 0 0 1 2.5-2.5h8A2.5 2.5 0 0 1 18.5 7v1.5" fill="none" stroke="currentColor" stroke-width="1.75"/><rect x="10.6" y="11" width="2.8" height="3.2" rx="0.8" fill="currentColor"/>`,
    rocket: `<path d="M12 2.4c3 2.5 4.2 6.2 4.2 10.2v2.8H7.8v-2.8C7.8 8.6 9 4.9 12 2.4Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M7.8 11.8 4.4 15.2v2.4l3.4-1.4M16.2 11.8l3.4 3.4v2.4l-3.4-1.4" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/><circle cx="12" cy="9.4" r="1.65" fill="currentColor"/><path d="M10 18.2c.6 1.5 1.3 2.6 2 3.4.7-.8 1.4-1.9 2-3.4" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>`,
    atom: `<circle cx="12" cy="12" r="1.8" fill="currentColor"/><ellipse cx="12" cy="12" rx="9.2" ry="3.6" transform="rotate(30 12 12)" fill="none" stroke="currentColor" stroke-width="1.65"/><ellipse cx="12" cy="12" rx="9.2" ry="3.6" transform="rotate(-30 12 12)" fill="none" stroke="currentColor" stroke-width="1.65"/><ellipse cx="12" cy="12" rx="9.2" ry="3.6" transform="rotate(90 12 12)" fill="none" stroke="currentColor" stroke-width="1.65"/>`,
    dna: `<path d="M7.5 4c0 4.5 9 4.5 9 8s-9 3.5-9 8M16.5 4c0 4.5-9 4.5-9 8s9 3.5 9 8" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/><path d="M8.5 6.5h7M9 12h6M8.5 17.5h7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`,
    hourglass: `<path d="M6.8 4.2h10.4M6.8 19.8h10.4M7.8 4.2c0 4.2 4.2 5.4 4.2 7.8s-4.2 3.6-4.2 7.8M16.2 4.2c0 4.2-4.2 5.4-4.2 7.8s4.2 3.6 4.2 7.8" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
    clock: `<circle cx="12" cy="12" r="8.8" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.85"/><circle cx="12" cy="12" r="6.2" fill="none" stroke="currentColor" stroke-width="1.05" stroke-opacity="0.45" stroke-dasharray="1.8 2.4"/><path d="M12 7.2V12l3.4 2.1" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="1.25" fill="currentColor"/><path d="M12 3.4v1.5M12 19.1v1.5M3.4 12h1.5M19.1 12h1.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`,
    magnifier: `<circle cx="10.6" cy="10.6" r="6.2" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.9"/><path d="m15.2 15.2 4.8 4.8" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>`,
    map: `<polygon points="3.5,6.2 9,4.2 15,6.5 20.5,4.5 20.5,17.8 15,19.8 9,17.5 3.5,19.5" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 4.2v13.3M15 6.5v13.3" stroke="currentColor" stroke-width="1.5"/>`,
    globe: `<circle cx="12" cy="12" r="8.6" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.85"/><ellipse cx="12" cy="12" rx="4" ry="8.6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M3.6 12h16.8" stroke="currentColor" stroke-width="1.5"/>`,
    domino: `<rect x="6.5" y="3.2" width="11" height="17.6" rx="2.4" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.85"/><path d="M6.5 12h11" stroke="currentColor" stroke-width="1.75"/><circle cx="12" cy="7.6" r="1.25" fill="currentColor"/><circle cx="9.8" cy="15.2" r="1.15" fill="currentColor"/><circle cx="14.2" cy="17.2" r="1.15" fill="currentColor"/>`,
    tokens: `<ellipse cx="12" cy="7.5" rx="6.8" ry="2.8" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.8"/><path d="M5.2 7.5v4.5c0 1.5 3 2.8 6.8 2.8s6.8-1.3 6.8-2.8V7.5M5.2 12v4.5c0 1.5 3 2.8 6.8 2.8s6.8-1.3 6.8-2.8V12" fill="none" stroke="currentColor" stroke-width="1.8"/>`,
    drama: `<path d="M5 5.2h14v7.2c0 4.2-3.1 7.2-7 7.2s-7-3-7-7.2V5.2Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="9.4" cy="10.2" r="1.1" fill="currentColor"/><circle cx="14.6" cy="10.2" r="1.1" fill="currentColor"/><path d="M9.2 14c1.4 1.4 4.2 1.4 5.6 0" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>`,
    food: `<path d="M12 3.8 20 18.8c-5 2.2-11 2.2-16 0L12 3.8Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="11.2" cy="12.2" r="1.25" fill="currentColor"/><circle cx="14.4" cy="15.4" r="1.15" fill="currentColor"/><circle cx="9.6" cy="16" r="1.05" fill="currentColor"/>`,
    chalice: `<path d="M6.8 4.2h10.4v4.5a5.2 5.2 0 0 1-10.4 0V4.2Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.85"/><path d="M12 13.9v5.6M8.2 19.5h7.6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>`,
    // --- Emblemas dedicados Ludoteca v2.7 ---
    revolver: `<circle cx="12" cy="12" r="8.6" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.85"/><circle cx="12.00" cy="7.15" r="1.85" fill="currentColor"/><circle cx="16.20" cy="9.58" r="1.55" fill="none" stroke="currentColor" stroke-width="1.45"/><circle cx="16.20" cy="14.42" r="1.55" fill="none" stroke="currentColor" stroke-width="1.45"/><circle cx="12.00" cy="16.85" r="1.55" fill="none" stroke="currentColor" stroke-width="1.45"/><circle cx="7.80" cy="14.42" r="1.55" fill="none" stroke="currentColor" stroke-width="1.45"/><circle cx="7.80" cy="9.57" r="1.55" fill="none" stroke="currentColor" stroke-width="1.45"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>`,
    flip7: `<rect x="4.6" y="4" width="12.8" height="16.4" rx="2.4" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.85"/><path d="M8.4 8.6h5.4l-3.1 7.6M9.6 12.5h3.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M19.2 3.2l.6 1.7 1.7.6-1.7.6-.6 1.7-.6-1.7-1.7-.6 1.7-.6.6-1.7Z" fill="currentColor"/>`,
    unoflip: `<path d="M8.8 17.4H5.4a2 2 0 0 1-2-2V5.6a2 2 0 0 1 2-2h6.8a2 2 0 0 1 2 2v1.2" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/><rect x="8.8" y="6.8" width="11.6" height="13.6" rx="2.2" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-width="1.8"/><path d="M11.6 12h5.8M15.4 10l2 2-2 2M17.4 15.4h-5.8M13.6 13.4l-2 2 2 2" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>`,
    handcuffs: `<circle cx="7.2" cy="14.6" r="3.9" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.85"/><circle cx="16.8" cy="14.6" r="3.9" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.85"/><path d="M9.4 11.4 10.6 9c.5-.9 2.3-.9 2.8 0l1.2 2.4M10.4 7.8h3.2" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><circle cx="7.2" cy="14.6" r="1.2" fill="currentColor"/><circle cx="16.8" cy="14.6" r="1.2" fill="currentColor"/>`,
    ballot: `<path d="M4.2 12.4h15.6v7.2a1.4 1.4 0 0 1-1.4 1.4H5.6a1.4 1.4 0 0 1-1.4-1.4v-7.2Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M4.2 12.4 6.2 9.4h2.4M19.8 12.4l-2-3h-2.4M7.8 11h8.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.6 10.8V4h6.8v6.8" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/><path d="m10.3 7.3 1.2 1.2 2.4-2.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`,
    gotfive: `<rect x="3.6" y="3.6" width="16.8" height="16.8" rx="3.8" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.85"/><path d="M14.8 8.2H9.8l-.4 3.4c.7-.4 1.5-.6 2.5-.6 2 0 3.2 1.1 3.2 2.7 0 1.8-1.4 3-3.4 3-1.4 0-2.5-.5-3-1.3" fill="none" stroke="currentColor" stroke-width="2.05" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.6" cy="6.6" r="0.85" fill="currentColor"/><circle cx="17.4" cy="17.4" r="0.85" fill="currentColor"/>`,
    factions: `<path d="M7.6 6.8 8.8 3.6 12 5.5 15.2 3.6l1.2 3.2H7.6Z" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 8.4 5.4 10.6v4.2c0 3.6 2.8 6.1 6.6 7.2 3.8-1.1 6.6-3.6 6.6-7.2v-4.2L12 8.4Z" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 8.4v13.6c-3.8-1.1-6.6-3.6-6.6-7.2v-4.2L12 8.4Z" fill="currentColor" fill-opacity="0.24"/><path d="M12 8.4v13.6" stroke="currentColor" stroke-width="1.6"/>`,
    portal: `<path d="M5.2 20V11a6.8 6.8 0 0 1 13.6 0v9" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/><path d="M8.4 20v-8.8a3.6 3.6 0 0 1 7.2 0V20" fill="none" stroke="currentColor" stroke-width="1.65"/><path d="M3.2 20h17.6M9.6 17h4.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="12.6" r="1.65" fill="currentColor"/>`,
    deal: `<path d="M6.4 7.2 4.6 7.8a1.4 1.4 0 0 0-.9 1.7l2.6 8.2M17.6 7.2l1.8.6a1.4 1.4 0 0 1 .9 1.7l-2.6 8.2" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/><rect x="6.5" y="4.2" width="11" height="15.6" rx="2" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.8"/><path d="M6.5 8.2h11" stroke="currentColor" stroke-width="1.55"/><path d="M9.4 16v-2.7L12 11.2l2.6 2.1V16H9.4Z" fill="currentColor" fill-opacity="0.30" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/>`,
    trio_cards: `<path d="M7.2 17.6 4 8.2a1.4 1.4 0 0 1 .9-1.8l2.5-.8M16.8 17.6 20 8.2a1.4 1.4 0 0 0-.9-1.8l-2.5-.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><rect x="7.4" y="4.2" width="9.2" height="15.6" rx="2" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8"/><path d="M10.1 9.2h3.9l-2.2 5.6" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>`,
    queen_moon: `<path d="M18.4 15.6A7.6 7.6 0 0 1 8.8 5.2a7.6 7.6 0 1 0 9.6 10.4Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"/><path d="M16.6 3.6l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9.9-2.3Z" fill="currentColor"/><circle cx="19.8" cy="11.2" r="1.05" fill="currentColor"/>`,
    cockpit: `<circle cx="12" cy="12" r="8.6" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.85"/><path d="M3.6 12a8.4 8.4 0 0 0 16.8 0H3.6Z" fill="currentColor" fill-opacity="0.20"/><path d="M4.4 12h15.2" stroke="currentColor" stroke-width="1.4" stroke-opacity="0.65"/><path d="M7.2 12h3.1l1.7 1.8 1.7-1.8h3.1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.4 8.2h3.2M10.4 15.8h3.2M12 3.6v1.6" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"/>`,
    // Fliptoons: claqueta / fotograma cartoon con estrella de Fama
    cartoon: `<path d="M4 9.2h16v9.4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9.2Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M4 9.2 3.4 6.2a1.4 1.4 0 0 1 1.1-1.6l13.6-2.2a1.4 1.4 0 0 1 1.6 1.1l.6 3L4 9.2Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/><path d="m8.2 4.1 1.8 4.2M13.4 3.3l1.8 4.2" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"/><polygon points="12,11.6 13.1,13.9 15.6,14.2 13.8,16 14.2,18.4 12,17.2 9.8,18.4 10.2,16 8.4,14.2 10.9,13.9" fill="currentColor"/>`,
    dice: `<rect x="4" y="4" width="16" height="16" rx="3.6" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.85"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/>`,
  };
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${icons[iconName] || icons.dice}</svg>`;
}

const MONTHS_SHORT_ES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

function normalizeDateToISO(raw, fallbackMs = null) {
  const s = String(raw || '').trim();
  if (s) {
    // 1) Timestamp ISO con hora (ej. 2026-11-25T23:00:00.000Z) -> convertir a fecha local del dispositivo
    if (/^\d{4}-\d{2}-\d{2}T/.test(s)) {
      const dt = new Date(s);
      if (!isNaN(dt.getTime())) {
        return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
      }
    }
    // 2) YYYY-MM-DD (o YYYY-M-D)
    const isoM = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (isoM) {
      return `${isoM[1]}-${String(Number(isoM[2])).padStart(2, '0')}-${String(Number(isoM[3])).padStart(2, '0')}`;
    }
    // 3) DD/MM/YYYY o DD-MM-YYYY
    const esM = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (esM) {
      return `${esM[3]}-${String(Number(esM[2])).padStart(2, '0')}-${String(Number(esM[1])).padStart(2, '0')}`;
    }
    // 4) "26 nov 2026" o "26 nov. 2026"
    const txtM = s.toLowerCase().match(/^(\d{1,2})\s+([a-z]{3})\.?\s+(\d{4})$/);
    if (txtM) {
      const mIdx = MONTHS_SHORT_ES.indexOf(txtM[2]);
      if (mIdx >= 0) {
        return `${txtM[3]}-${String(mIdx + 1).padStart(2, '0')}-${String(Number(txtM[1])).padStart(2, '0')}`;
      }
    }
  }
  if (fallbackMs) {
    const dt = new Date(Number(fallbackMs));
    if (!isNaN(dt.getTime())) {
      return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    }
  }
  return todayISO();
}

function formatDisplayDate(isoStr, createdAtMs) {
  const norm = normalizeDateToISO(isoStr, createdAtMs);
  const m = norm.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) {
    const y = Number(m[1]);
    const mo = Number(m[2]) - 1;
    const d = Number(m[3]);
    if (mo >= 0 && mo < 12) {
      return `${d} ${MONTHS_SHORT_ES[mo]} ${y}`;
    }
  }
  return isoStr || 'Hoy';
}

function formatSessionDateLabel(isoStr, { shortWeekday = false } = {}) {
  const norm = normalizeDateToISO(isoStr);
  const m = norm.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return formatDisplayDate(isoStr);
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  const now = new Date();
  const todayStr = todayISO();
  const yestDt = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const yestStr = `${yestDt.getFullYear()}-${String(yestDt.getMonth() + 1).padStart(2, '0')}-${String(yestDt.getDate()).padStart(2, '0')}`;
  const dayMonth = `${d} ${MONTHS_SHORT_ES[mo]}${y !== now.getFullYear() ? ` ${y}` : ''}`;
  if (norm === todayStr) return `Hoy · ${dayMonth}`;
  if (norm === yestStr) return `Ayer · ${dayMonth}`;
  const dt = new Date(y, mo, d);
  const wd = dt.toLocaleDateString('es-ES', { weekday: shortWeekday ? 'short' : 'long' }).replace('.', '');
  const wdCap = wd.charAt(0).toUpperCase() + wd.slice(1);
  return `${wdCap} ${dayMonth}`;
}

function formatSessionDuration(totalMins) {
  const mins = Math.max(0, Math.round(Number(totalMins) || 0));
  if (mins <= 0) return '';
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${h}h ${rem}m` : `${h}h`;
}

function normalizeStarRating(raw) {
  const cleaned = typeof raw === 'string' ? raw.trim().replace(',', '.') : raw;
  const n = Number(cleaned);
  if (!n || isNaN(n) || n <= 0) return 0;
  // Migración suave de notas antiguas en escala 5–10 a 1–5 en pasos de 0.5
  let val = n > 5 ? (Math.round(n) / 2) : n;
  val = Math.round(val * 2) / 2;
  return Math.min(5, Math.max(1, val));
}

const DEFAULT_OWNER_KEY = 'sebas';
const DEFAULT_OWNER_NAME = 'Sebas';
const SHELF_HOME_KEY = 'all';

function isFourMermaidsMatch(match) {
  if (!match || match.gameId !== 'oceanos_de_papel') return false;
  const wt = String(match.meta?.winType || '');
  const ex = String(match.extraLabel || '');
  return /4\s*sirenas/i.test(wt) || /4\s*sirenas/i.test(ex);
}

function getGameAverageRating(g) {
  if (!g) return { avg: 0, count: 0 };
  const map = (g.ratingsByPlayer && typeof g.ratingsByPlayer === 'object') ? g.ratingsByPlayer : {};
  const vals = Object.values(map)
    .map((v) => normalizeStarRating(v))
    .filter((v) => v > 0);
  if (vals.length === 0) {
    const leg = normalizeStarRating(g.rating);
    return leg > 0 ? { avg: leg, count: 1 } : { avg: 0, count: 0 };
  }
  const sum = vals.reduce((a, b) => a + b, 0);
  return { avg: sum / vals.length, count: vals.length };
}

function formatAverageRating(avg) {
  if (!avg || avg <= 0) return '';
  return Number(avg).toFixed(1);
}

function getScopedGameAverageRating(g, allowedKeysSet = null) {
  if (!g) return { avg: 0, count: 0 };
  if (!allowedKeysSet || !(allowedKeysSet instanceof Set) || allowedKeysSet.size === 0) {
    return getGameAverageRating(g);
  }
  const map = (g.ratingsByPlayer && typeof g.ratingsByPlayer === 'object') ? g.ratingsByPlayer : {};
  const vals = [];
  Object.entries(map).forEach(([k, v]) => {
    if (!allowedKeysSet.has(normName(k))) return;
    const nv = normalizeStarRating(v);
    if (nv > 0) vals.push(nv);
  });
  if (vals.length === 0) return { avg: 0, count: 0 };
  return { avg: vals.reduce((a, b) => a + b, 0) / vals.length, count: vals.length };
}

function isGameFavoriteByAny(g) {
  if (!g) return false;
  if (g.favoritesByPlayer && typeof g.favoritesByPlayer === 'object') {
    if (Object.values(g.favoritesByPlayer).some(Boolean)) return true;
  }
  return Boolean(g.favorite);
}

function isGameFavoriteByKeys(g, allowedKeysSet = null) {
  if (!g) return false;
  if (!allowedKeysSet || !(allowedKeysSet instanceof Set) || allowedKeysSet.size === 0) {
    return isGameFavoriteByAny(g);
  }
  for (const k of allowedKeysSet) {
    if (isGameFavoriteFor(g, k)) return true;
  }
  return false;
}

function isShelfHomeMode() {
  return normName(uiState.shelfProfileKey) === SHELF_HOME_KEY;
}

function migrateGameRatingsToProfiles(gameList) {
  if (!Array.isArray(gameList)) return false;
  let changed = false;
  gameList.forEach((g) => {
    if (!g || typeof g !== 'object') return;
    if (!g.ratingsByPlayer || typeof g.ratingsByPlayer !== 'object' || Array.isArray(g.ratingsByPlayer)) {
      g.ratingsByPlayer = {};
      changed = true;
    }
    if (!g.favoritesByPlayer || typeof g.favoritesByPlayer !== 'object' || Array.isArray(g.favoritesByPlayer)) {
      g.favoritesByPlayer = {};
      changed = true;
    }

    // Normaliza valores existentes en ratingsByPlayer
    Object.keys(g.ratingsByPlayer).forEach((k) => {
      const cleanK = normName(k);
      const val = normalizeStarRating(g.ratingsByPlayer[k]);
      if (!cleanK || val <= 0) {
        delete g.ratingsByPlayer[k];
        changed = true;
      } else {
        if (cleanK !== k) {
          delete g.ratingsByPlayer[k];
          changed = true;
        }
        if (g.ratingsByPlayer[cleanK] !== val) {
          g.ratingsByPlayer[cleanK] = val;
          changed = true;
        }
      }
    });

    // Normaliza claves existentes en favoritesByPlayer
    Object.keys(g.favoritesByPlayer).forEach((k) => {
      const cleanK = normName(k);
      const val = Boolean(g.favoritesByPlayer[k]);
      if (!cleanK || !val) {
        delete g.favoritesByPlayer[k];
        changed = true;
      } else if (cleanK !== k) {
        delete g.favoritesByPlayer[k];
        g.favoritesByPlayer[cleanK] = true;
        changed = true;
      }
    });

    // Migra rating/favorite planos al perfil principal (Sebas) si aún no estaban ahí
    const legacyRating = normalizeStarRating(g.rating);
    if (legacyRating > 0 && !g.ratingsByPlayer[DEFAULT_OWNER_KEY]) {
      g.ratingsByPlayer[DEFAULT_OWNER_KEY] = legacyRating;
      changed = true;
    }
    if (g.favorite === true && !g.favoritesByPlayer[DEFAULT_OWNER_KEY]) {
      g.favoritesByPlayer[DEFAULT_OWNER_KEY] = true;
      changed = true;
    }

    // Mantiene espejados g.rating y g.favorite con Sebas para compatibilidad con columnas de Sheets
    const ownerRating = normalizeStarRating(g.ratingsByPlayer[DEFAULT_OWNER_KEY]);
    if (ownerRating > 0) {
      if (g.rating !== ownerRating) { g.rating = ownerRating; changed = true; }
    } else if (g.rating !== undefined) {
      delete g.rating;
      changed = true;
    }
    const ownerFav = Boolean(g.favoritesByPlayer[DEFAULT_OWNER_KEY]);
    if (Boolean(g.favorite) !== ownerFav) {
      g.favorite = ownerFav;
      changed = true;
    }
  });
  return changed;
}

function getGameRatingFor(g, profileKey = null) {
  if (!g) return 0;
  const key = normName(profileKey || getActiveShelfProfile().key) || DEFAULT_OWNER_KEY;
  if (g.ratingsByPlayer && typeof g.ratingsByPlayer === 'object' && g.ratingsByPlayer[key] !== undefined) {
    return normalizeStarRating(g.ratingsByPlayer[key]);
  }
  if (key === DEFAULT_OWNER_KEY) return normalizeStarRating(g.rating);
  return 0;
}

function setGameRatingFor(g, rating, profileKey = null) {
  if (!g) return false;
  const key = normName(profileKey || getActiveShelfProfile().key) || DEFAULT_OWNER_KEY;
  if (!g.ratingsByPlayer || typeof g.ratingsByPlayer !== 'object') g.ratingsByPlayer = {};
  if (!g.ratingUpdatedAtByPlayer || typeof g.ratingUpdatedAtByPlayer !== 'object') g.ratingUpdatedAtByPlayer = {};
  const prev = getGameRatingFor(g, key);
  const norm = normalizeStarRating(rating);
  if (prev === norm) return false;
  if (norm > 0) g.ratingsByPlayer[key] = norm;
  else delete g.ratingsByPlayer[key];
  g.ratingUpdatedAtByPlayer[key] = Date.now();
  if (key === DEFAULT_OWNER_KEY) {
    if (norm > 0) g.rating = norm;
    else delete g.rating;
  }
  return true;
}

function isGameFavoriteFor(g, profileKey = null) {
  if (!g) return false;
  const key = normName(profileKey || getActiveShelfProfile().key) || DEFAULT_OWNER_KEY;
  if (g.favoritesByPlayer && typeof g.favoritesByPlayer === 'object' && key in g.favoritesByPlayer) {
    return Boolean(g.favoritesByPlayer[key]);
  }
  if (key === DEFAULT_OWNER_KEY) return Boolean(g.favorite);
  return false;
}

function setGameFavoriteFor(g, isFav, profileKey = null) {
  if (!g) return false;
  const key = normName(profileKey || getActiveShelfProfile().key) || DEFAULT_OWNER_KEY;
  if (!g.favoritesByPlayer || typeof g.favoritesByPlayer !== 'object') g.favoritesByPlayer = {};
  if (!g.favoriteUpdatedAtByPlayer || typeof g.favoriteUpdatedAtByPlayer !== 'object') g.favoriteUpdatedAtByPlayer = {};
  const prev = isGameFavoriteFor(g, key);
  const next = Boolean(isFav);
  if (prev === next) return false;
  if (next) g.favoritesByPlayer[key] = true;
  else delete g.favoritesByPlayer[key];
  g.favoriteUpdatedAtByPlayer[key] = Date.now();
  if (key === DEFAULT_OWNER_KEY) g.favorite = next;
  return true;
}

function ensureBundledGameCapabilities(g) {
  if (!g || !g.id) return false;
  const def = DEFAULT_GAMES.find((d) => d.id === g.id);
  if (!def) return false;
  let changed = false;
  if (def.quickCalc && !g.quickCalc) {
    g.quickCalc = def.quickCalc;
    changed = true;
  }
  if (def.lowestWins && !g.lowestWins) {
    g.lowestWins = true;
    changed = true;
  }
  if (def.allowMultiWinner && !g.allowMultiWinner) {
    g.allowMultiWinner = true;
    changed = true;
  }
  if (def.extraType && def.extraType !== 'none' && (!g.extraType || g.extraType === 'none')) {
    g.extraType = def.extraType;
    changed = true;
  }
  if (Array.isArray(def.playModes) && (!Array.isArray(g.playModes) || g.playModes.length === 0)) {
    g.playModes = [...def.playModes];
    if (def.playModeLabel && !g.playModeLabel) g.playModeLabel = def.playModeLabel;
    changed = true;
  }
  if (Array.isArray(def.winModes) && (!Array.isArray(g.winModes) || g.winModes.length === 0)) {
    g.winModes = [...def.winModes];
    if (def.winModeLabel && !g.winModeLabel) g.winModeLabel = def.winModeLabel;
    if (def.allowCustomWinMode) g.allowCustomWinMode = true;
    changed = true;
  }
  if (g.id === 'unstable_unicorns' && (!Array.isArray(g.winModes) || !g.winModes.includes('Por letras'))) {
    g.winModes = ['7 unicornios', '6 unicornios (6+ jug.)', 'Fin de mazo', 'Por letras'];
    g.winModeLabel = 'Forma de victoria';
    g.allowCustomWinMode = true;
    changed = true;
  }
  if (g.id === 'sleeping_queens' && (!Array.isArray(g.winModes) || !g.winModes.includes('12 Reinas (pts)'))) {
    g.winModes = ['50 puntos', '5 reinas', '40 puntos', '4 reinas', '12 Reinas (pts)'];
    g.winModeLabel = 'Forma de victoria';
    g.allowCustomWinMode = true;
    changed = true;
  }
  if (g.id === 'monopoly_deal' && Array.isArray(g.winModes) && g.winModes.includes('3 propiedades')) {
    g.winModes = ['3 sets', '4 sets', '5 sets'];
    changed = true;
  }
  if (g.id === 'got_five' && (!Array.isArray(g.winModes) || g.winModes.length === 0)) {
    g.winModes = ['¡Got Five!', 'Último en pie'];
    g.winModeLabel = 'Forma de victoria';
    g.allowCustomWinMode = true;
    changed = true;
  }
  if (g.id === 'lotr_duel' && Array.isArray(g.winModes) && (g.winModes.includes('6 Pueblos') || g.winModes.includes('Mayoría de Regiones') || !g.winModes.includes('Dominio'))) {
    g.winModes = ['Anillo / Monte', '6 Razas', '7 Regiones', 'Dominio'];
    changed = true;
  }
  return changed;
}

// Fusión determinista y segura por perfil entre dos copias del mismo juego (local vs remoto)
function mergeSingleGameRecords(localG, remoteG, preferLocalOnTie = false) {
  if (!localG) {
    const out = JSON.parse(JSON.stringify(remoteG));
    ensureBundledGameCapabilities(out);
    return out;
  }
  if (!remoteG) {
    const out = JSON.parse(JSON.stringify(localG));
    ensureBundledGameCapabilities(out);
    return out;
  }

  const loc = JSON.parse(JSON.stringify(localG));
  const rem = JSON.parse(JSON.stringify(remoteG));
  migrateGameRatingsToProfiles([loc, rem]);

  const locMetaTs = Number(loc.metaUpdatedAt) || 0;
  const remMetaTs = Number(rem.metaUpdatedAt) || 0;
  const base = (locMetaTs > remMetaTs || (locMetaTs === remMetaTs && preferLocalOnTie)) ? loc : rem;
  const merged = JSON.parse(JSON.stringify(base));

  // Reglas: gana la edición más reciente
  const locRulesTs = Number(loc.rulesUpdatedAt) || 0;
  const remRulesTs = Number(rem.rulesUpdatedAt) || 0;
  if (locRulesTs > remRulesTs) {
    merged.rulesNotes = loc.rulesNotes;
    merged.rulesUpdatedAt = locRulesTs;
  } else if (remRulesTs > locRulesTs) {
    merged.rulesNotes = rem.rulesNotes;
    merged.rulesUpdatedAt = remRulesTs;
  }

  // Enfundado y expansiones: estado independiente por timestamp (nunca se pierde al editar otros campos)
  const locSlvTs = Number(loc.sleevedUpdatedAt) || 0;
  const remSlvTs = Number(rem.sleevedUpdatedAt) || 0;
  let localWonSleeved = false;
  const copySleeveFields = (src) => {
    merged.sleeved = Boolean(src.sleeved);
    if (src.sleevedSizes && typeof src.sleevedSizes === 'object') merged.sleevedSizes = { ...src.sleevedSizes };
    else delete merged.sleevedSizes;
    if (Array.isArray(src.sleeveExpansions) && src.sleeveExpansions.length > 0) merged.sleeveExpansions = [...src.sleeveExpansions];
    else delete merged.sleeveExpansions;
    if (Array.isArray(src.customSleeveExpansions) && src.customSleeveExpansions.length > 0) {
      merged.customSleeveExpansions = JSON.parse(JSON.stringify(src.customSleeveExpansions));
    } else {
      delete merged.customSleeveExpansions;
    }
  };
  if (locSlvTs > remSlvTs) {
    copySleeveFields(loc);
    merged.sleevedUpdatedAt = locSlvTs;
    const slvChanged = Boolean(loc.sleeved) !== Boolean(rem.sleeved)
      || JSON.stringify(loc.sleevedSizes || {}) !== JSON.stringify(rem.sleevedSizes || {})
      || JSON.stringify(loc.sleeveExpansions || []) !== JSON.stringify(rem.sleeveExpansions || [])
      || JSON.stringify(loc.customSleeveExpansions || []) !== JSON.stringify(rem.customSleeveExpansions || []);
    if (slvChanged) localWonSleeved = true;
  } else if (remSlvTs > locSlvTs) {
    copySleeveFields(rem);
    merged.sleevedUpdatedAt = remSlvTs;
  } else if (loc.sleeved !== undefined || rem.sleeved !== undefined || loc.sleevedSizes || rem.sleevedSizes || loc.sleeveExpansions || rem.sleeveExpansions || loc.customSleeveExpansions || rem.customSleeveExpansions) {
    merged.sleeved = Boolean(loc.sleeved) || Boolean(rem.sleeved);
    if (loc.sleevedSizes || rem.sleevedSizes) {
      merged.sleevedSizes = { ...(rem.sleevedSizes || {}), ...(loc.sleevedSizes || {}) };
    }
    const mergedExps = [...new Set([...(Array.isArray(rem.sleeveExpansions) ? rem.sleeveExpansions : []), ...(Array.isArray(loc.sleeveExpansions) ? loc.sleeveExpansions : [])])];
    if (mergedExps.length > 0) merged.sleeveExpansions = mergedExps;
    const customById = new Map();
    [...(Array.isArray(rem.customSleeveExpansions) ? rem.customSleeveExpansions : []), ...(Array.isArray(loc.customSleeveExpansions) ? loc.customSleeveExpansions : [])]
      .forEach((ce) => { if (ce && ce.id) customById.set(ce.id, ce); });
    if (customById.size > 0) merged.customSleeveExpansions = Array.from(customById.values());
    if (Boolean(loc.sleeved) && !Boolean(rem.sleeved)) localWonSleeved = true;
  }

  // Estrellas por persona: cada clave se resuelve de forma independiente por timestamp
  const mergedRatings = {};
  const mergedRatingTs = {};
  const allRatingKeys = new Set([
    ...Object.keys(loc.ratingsByPlayer || {}),
    ...Object.keys(rem.ratingsByPlayer || {}),
    ...Object.keys(loc.ratingUpdatedAtByPlayer || {}),
    ...Object.keys(rem.ratingUpdatedAtByPlayer || {}),
  ]);
  let localWonAny = localWonSleeved;
  allRatingKeys.forEach((rawK) => {
    const k = normName(rawK);
    if (!k) return;
    const lTs = Number(loc.ratingUpdatedAtByPlayer?.[k]) || 0;
    const rTs = Number(rem.ratingUpdatedAtByPlayer?.[k]) || 0;
    const lVal = normalizeStarRating(loc.ratingsByPlayer?.[k]);
    const rVal = normalizeStarRating(rem.ratingsByPlayer?.[k]);
    let winVal = 0;
    let winTs = 0;

    if (lTs > rTs) {
      winVal = lVal; winTs = lTs;
      if (lVal !== rVal) localWonAny = true;
    } else if (rTs > lTs) {
      winVal = rVal; winTs = rTs;
    } else {
      // Sin timestamp (datos legados): nunca perder una nota existente
      if (lVal > 0 && rVal === 0) { winVal = lVal; localWonAny = true; }
      else if (rVal > 0 && lVal === 0) { winVal = rVal; }
      else { winVal = preferLocalOnTie ? lVal : rVal; }
    }
    if (winVal > 0) mergedRatings[k] = winVal;
    if (winTs > 0) mergedRatingTs[k] = winTs;
  });

  // Favoritos por persona: cada clave se resuelve de forma independiente por timestamp
  const mergedFavs = {};
  const mergedFavTs = {};
  const allFavKeys = new Set([
    ...Object.keys(loc.favoritesByPlayer || {}),
    ...Object.keys(rem.favoritesByPlayer || {}),
    ...Object.keys(loc.favoriteUpdatedAtByPlayer || {}),
    ...Object.keys(rem.favoriteUpdatedAtByPlayer || {}),
  ]);
  allFavKeys.forEach((rawK) => {
    const k = normName(rawK);
    if (!k) return;
    const lTs = Number(loc.favoriteUpdatedAtByPlayer?.[k]) || 0;
    const rTs = Number(rem.favoriteUpdatedAtByPlayer?.[k]) || 0;
    const lFav = Boolean(loc.favoritesByPlayer?.[k]);
    const rFav = Boolean(rem.favoritesByPlayer?.[k]);
    let winFav = false;
    let winTs = 0;

    if (lTs > rTs) {
      winFav = lFav; winTs = lTs;
      if (lFav !== rFav) localWonAny = true;
    } else if (rTs > lTs) {
      winFav = rFav; winTs = rTs;
    } else {
      // Sin timestamp (datos legados): conservar si cualquiera lo tenía marcado
      winFav = lFav || rFav;
      if (lFav && !rFav) localWonAny = true;
    }
    if (winFav) mergedFavs[k] = true;
    if (winTs > 0) mergedFavTs[k] = winTs;
  });

  merged.ratingsByPlayer = mergedRatings;
  merged.ratingUpdatedAtByPlayer = mergedRatingTs;
  merged.favoritesByPlayer = mergedFavs;
  merged.favoriteUpdatedAtByPlayer = mergedFavTs;
  merged.metaUpdatedAt = Math.max(locMetaTs, remMetaTs);
  if (!merged.quickCalc && loc.quickCalc) {
    merged.quickCalc = loc.quickCalc;
    localWonAny = true;
  }
  if (ensureBundledGameCapabilities(merged)) {
    localWonAny = true;
  }
  migrateGameRatingsToProfiles([merged]);
  return { game: merged, localWonAny };
}

function getShelfProfileCandidates({ includeHidden = false } = {}) {
  const map = new Map();
  const addCandidate = (rawName) => {
    const clean = String(rawName || '').trim();
    const key = clean.toLowerCase();
    if (!key) return;
    if (typeof isProfileDeleted === 'function' && isProfileDeleted(key)) return;
    if (!includeHidden && typeof isProfileHidden === 'function' && isProfileHidden(key)) return;
    if (!map.has(key)) {
      const prof = getPlayerProfile(clean);
      map.set(key, { key, name: prof.name || clean, color: prof.color, initials: prof.initials, ratedCount: 0, favCount: 0 });
    }
  };

  // Dueño principal siempre primero
  const ownerSaved = playerProfiles[DEFAULT_OWNER_KEY]?.name || DEFAULT_OWNER_NAME;
  addCandidate(ownerSaved);

  // Jugadores del historial ordenados por frecuencia
  getAllPlayersWithCounts().forEach((p) => addCandidate(p.name));
  // Perfiles personalizados y frecuentes
  Object.values(playerProfiles || {}).forEach((p) => addCandidate(p?.name));
  (frequentPlayers || []).forEach((n) => addCandidate(n));
  // Cualquier clave con valoraciones o favoritos guardados
  games.forEach((g) => {
    Object.keys(g.ratingsByPlayer || {}).forEach((k) => {
      const pretty = playerProfiles[k]?.name || (k.charAt(0).toUpperCase() + k.slice(1));
      addCandidate(pretty);
    });
    Object.keys(g.favoritesByPlayer || {}).forEach((k) => {
      const pretty = playerProfiles[k]?.name || (k.charAt(0).toUpperCase() + k.slice(1));
      addCandidate(pretty);
    });
  });

  // Cuenta cuántas valoraciones/favoritos tiene cada persona
  games.forEach((g) => {
    map.forEach((cand) => {
      if (getGameRatingFor(g, cand.key) > 0) cand.ratedCount += 1;
      if (isGameFavoriteFor(g, cand.key)) cand.favCount += 1;
    });
  });

  return Array.from(map.values());
}

function getScopedShelfProfileCandidates({ includeHidden = false } = {}) {
  const all = getShelfProfileCandidates({ includeHidden });
  if (typeof getStatsScopeResolution !== 'function') return all;
  const scope = getStatsScopeResolution();
  if (!scope || !scope.active || !scope.enabledKeysSet || scope.enabledKeysSet.size === 0) return all;
  const filtered = all.filter((c) => scope.enabledKeysSet.has(c.key));
  return filtered.length > 0 ? filtered : all;
}

function getActiveShelfProfile() {
  const candidates = typeof getScopedShelfProfileCandidates === 'function'
    ? getScopedShelfProfileCandidates()
    : getShelfProfileCandidates();
  const rawKey = normName(uiState.shelfProfileKey);
  const wanted = (rawKey && rawKey !== SHELF_HOME_KEY)
    ? rawKey
    : (normName(uiState.lastPersonProfileKey) || DEFAULT_OWNER_KEY);
  const found = candidates.find((c) => c.key === wanted) || candidates[0];
  if (found) {
    uiState.lastPersonProfileKey = found.key;
    if (rawKey && rawKey !== SHELF_HOME_KEY && rawKey !== found.key) {
      uiState.shelfProfileKey = found.key;
    }
  }
  return found || {
    key: DEFAULT_OWNER_KEY,
    name: DEFAULT_OWNER_NAME,
    color: getPlayerColor(DEFAULT_OWNER_NAME),
    initials: computeDefaultInitials(DEFAULT_OWNER_NAME),
    ratedCount: 0,
    favCount: 0,
  };
}

function setActiveShelfProfile(key) {
  const cleanKey = normName(key) || SHELF_HOME_KEY;
  uiState.shelfProfileKey = cleanKey;
  if (cleanKey !== SHELF_HOME_KEY) {
    uiState.lastPersonProfileKey = cleanKey;
    try { localStorage.setItem(KEYS.SHELF_PROFILE, cleanKey); } catch (e) {}
  }
}

// Motor FLIP ligero para píldora deslizante en controles segmentados
const segThumbPrevState = {};
function syncScrollFadeMasks() {
  document.querySelectorAll('.stats-player-scroll').forEach((el) => {
    const update = () => {
      const hasOv = el.scrollWidth > el.clientWidth + 3;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 3;
      el.classList.toggle('has-overflow', hasOv);
      el.classList.toggle('is-scroll-end', !hasOv || atEnd);
    };
    update();
    if (!el.dataset.fadeBound) {
      el.dataset.fadeBound = '1';
      el.addEventListener('scroll', update, { passive: true });
    }
  });
}

function syncSegmentedControls() {
  syncScrollFadeMasks();
  document.querySelectorAll('.seg-control[data-seg-id]').forEach((wrap) => {
    const id = wrap.dataset.segId;
    const thumb = wrap.querySelector(':scope > .seg-thumb');
    const activeBtn = wrap.querySelector(':scope > .seg-btn[data-seg-active="true"]');
    if (!thumb || !activeBtn) return;

    const targetX = activeBtn.offsetLeft - 2;
    const targetW = activeBtn.offsetWidth;
    if (targetW <= 0) return;

    const prev = segThumbPrevState[id];
    if (prev && (Math.abs(prev.x - targetX) > 0.5 || Math.abs(prev.w - targetW) > 0.5)) {
      thumb.style.transition = 'none';
      thumb.style.width = `${prev.w}px`;
      thumb.style.transform = `translate3d(${prev.x}px, 0, 0)`;
      void thumb.offsetWidth;
      thumb.style.transition = '';
      thumb.style.width = `${targetW}px`;
      thumb.style.transform = `translate3d(${targetX}px, 0, 0)`;
    } else {
      thumb.style.transition = 'none';
      thumb.style.width = `${targetW}px`;
      thumb.style.transform = `translate3d(${targetX}px, 0, 0)`;
      requestAnimationFrame(() => { thumb.style.transition = ''; });
    }
    segThumbPrevState[id] = { x: targetX, w: targetW };
  });
}

function formatStarRating(raw) {
  const val = normalizeStarRating(raw);
  if (!val) return '';
  return val.toFixed(1);
}

function renderStarSvg(state, uid, sizeCls = 'w-9 h-9') {
  // state: 'full' | 'half' | 'empty'
  const starPath = 'M12 2.35l2.96 5.98 6.6.96-4.78 4.65 1.13 6.57L12 17.4l-5.91 3.11 1.13-6.57-4.78-4.65 6.6-.96L12 2.35z';
  if (state === 'full') {
    return `<svg class="${sizeCls}" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="starFull_${uid}" x1="0" y1="0" x2="0.2" y2="1"><stop offset="0%" stop-color="#FDE047"/><stop offset="55%" stop-color="#F59E0B"/><stop offset="100%" stop-color="#D97706"/></linearGradient></defs><path d="${starPath}" fill="url(#starFull_${uid})" stroke="#B45309" stroke-width="1.25" stroke-linejoin="round"/></svg>`;
  }
  if (state === 'half') {
    return `<svg class="${sizeCls}" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="starHalf_${uid}" x1="0" y1="0" x2="1" y2="0"><stop offset="50%" stop-color="#F59E0B"/><stop offset="50%" stop-color="rgba(148,163,184,0.18)"/></linearGradient></defs><path d="${starPath}" fill="url(#starHalf_${uid})" stroke="#D97706" stroke-width="1.25" stroke-linejoin="round"/></svg>`;
  }
  return `<svg class="${sizeCls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${starPath}" fill="rgba(148,163,184,0.14)" stroke="rgba(148,163,184,0.45)" stroke-width="1.35" stroke-linejoin="round"/></svg>`;
}

function getStarVerdictLabel(val) {
  const n = normalizeStarRating(val);
  if (!n) return 'Desliza o toca';
  const map = {
    1.0: 'No es para mí',
    1.5: 'Flojo',
    2.0: 'Pasable',
    2.5: 'Correcto',
    3.0: 'Entretenido',
    3.5: 'Muy bueno',
    4.0: 'Gran juego',
    4.5: 'Imprescindible',
    5.0: 'Obra maestra',
  };
  return map[n] || 'Valorado';
}

function renderStarScrubberHtml({ uid, rating = 0, profileName = '', avgText = '', clearAttr = '' }) {
  const val = normalizeStarRating(rating);
  const railPct = val > 0 ? Math.round((val / 5) * 100) : 0;
  const verdict = getStarVerdictLabel(val);

  return `
    <div class="star-rater-stage space-y-2" data-star-stage="${esc(uid)}">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-1.5 min-w-0">
          <span class="text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55 truncate">
            ${profileName ? `Nota de ${esc(profileName)}` : 'Valoración'}
          </span>
          ${avgText ? `<span class="px-1.5 py-0.5 rounded-md bg-amber-500/14 text-amber-800 dark:text-amber-300 text-[10px] font-extrabold tabular-nums shrink-0">Media ★ ${esc(avgText)}</span>` : ''}
        </div>
        <button type="button" ${clearAttr} data-star-clear-btn
          class="btn-tap text-[11px] font-bold text-coralBrand shrink-0 ${val > 0 ? '' : 'hidden'}">
          Quitar
        </button>
      </div>

      <div class="flex items-center justify-center gap-2.5 pt-0.5">
        <span data-star-score-val class="font-display text-3xl font-extrabold tabular-nums leading-none ${val > 0 ? 'text-goldBrand dark:text-amber-300' : 'text-inkMuted/50 dark:text-white/30'}">
          ${val > 0 ? formatStarRating(val) : '—'}
        </span>
        <span data-star-verdict class="star-verdict-pill ${val > 0 ? '' : 'is-empty'}">
          ${esc(verdict)}
        </span>
      </div>

      <div data-star-scrubber="${esc(uid)}" data-current-rating="${val}" role="slider" aria-label="Valoración de 1 a 5 estrellas" aria-valuemin="1" aria-valuemax="5" aria-valuenow="${val || 0}"
        class="star-scrubber-track">
        ${[1, 2, 3, 4, 5].map((n) => {
          const st = val >= n ? 'full' : (val >= n - 0.5 ? 'half' : 'empty');
          return `
            <span data-star-slot="${n}" class="star-scrubber-item ${st !== 'empty' ? 'is-lit' : ''}">
              ${renderStarSvg(st, `${uid}_${n}`, 'w-10 h-10')}
            </span>
          `;
        }).join('')}
      </div>

      <div class="star-rail-track">
        <div data-star-rail-fill class="star-rail-fill" style="width:${railPct}%;"></div>
      </div>

      <p class="text-[10px] text-center text-inkMuted dark:text-white/45 pt-0.5">
        Desliza el dedo sobre las estrellas o toca su mitad izquierda / derecha
      </p>
    </div>
  `;
}

function bindStarScrubber(rootEl, { onPreview = null, onCommit = null } = {}) {
  if (!rootEl) return;
  const track = rootEl.querySelector('[data-star-scrubber]');
  const stage = rootEl.querySelector('[data-star-stage]');
  if (!track || !stage) return;

  const uid = track.dataset.starScrubber || 'sr';
  const scoreEl = stage.querySelector('[data-star-score-val]');
  const verdictEl = stage.querySelector('[data-star-verdict]');
  const railEl = stage.querySelector('[data-star-rail-fill]');
  const clearBtn = stage.querySelector('[data-star-clear-btn]');
  const slots = Array.from(track.querySelectorAll('[data-star-slot]'));

  let activePointerId = null;
  let lastVal = Number(track.dataset.currentRating) || 0;

  const paintRating = (val, popStarIdx = 0) => {
    const norm = normalizeStarRating(val);
    track.dataset.currentRating = String(norm);
    track.setAttribute('aria-valuenow', String(norm));

    slots.forEach((slotEl, idx) => {
      const n = idx + 1;
      const st = norm >= n ? 'full' : (norm >= n - 0.5 ? 'half' : 'empty');
      slotEl.innerHTML = renderStarSvg(st, `${uid}_${n}`, 'w-10 h-10');
      slotEl.classList.toggle('is-lit', st !== 'empty');
      slotEl.classList.toggle('is-pop', popStarIdx === n);
    });

    if (scoreEl) {
      scoreEl.textContent = norm > 0 ? formatStarRating(norm) : '—';
      scoreEl.className = `font-display text-3xl font-extrabold tabular-nums leading-none ${norm > 0 ? 'text-goldBrand dark:text-amber-300' : 'text-inkMuted/50 dark:text-white/30'}`;
    }
    if (verdictEl) {
      verdictEl.textContent = getStarVerdictLabel(norm);
      verdictEl.classList.toggle('is-empty', norm <= 0);
    }
    if (railEl) {
      railEl.style.width = `${norm > 0 ? Math.round((norm / 5) * 100) : 0}%`;
    }
    if (clearBtn) {
      clearBtn.classList.toggle('hidden', norm <= 0);
    }
  };

  const calcFromClientX = (clientX) => {
    const rect = track.getBoundingClientRect();
    if (!rect.width) return 1.0;
    const rel = Math.max(0.001, Math.min(1, (clientX - rect.left) / rect.width));
    const halfStep = Math.ceil(rel * 10) / 2;
    return Math.max(1.0, Math.min(5.0, halfStep));
  };

  track.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    activePointerId = e.pointerId;
    try { track.setPointerCapture(e.pointerId); } catch (err) {}
    const nextVal = calcFromClientX(e.clientX);
    if (nextVal !== lastVal) {
      lastVal = nextVal;
      try { if (navigator.vibrate) navigator.vibrate(8); } catch (err) {}
    }
    paintRating(nextVal, Math.ceil(nextVal));
    if (typeof onPreview === 'function') onPreview(nextVal);
  });

  track.addEventListener('pointermove', (e) => {
    if (activePointerId !== e.pointerId) return;
    e.stopPropagation();
    const nextVal = calcFromClientX(e.clientX);
    if (nextVal !== lastVal) {
      lastVal = nextVal;
      try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
      paintRating(nextVal, Math.ceil(nextVal));
      if (typeof onPreview === 'function') onPreview(nextVal);
    }
  });

  const finishScrub = (e) => {
    if (activePointerId !== e.pointerId) return;
    activePointerId = null;
    try { track.releasePointerCapture(e.pointerId); } catch (err) {}
    paintRating(lastVal, 0);
    if (typeof onCommit === 'function' && lastVal > 0) onCommit(lastVal);
  };

  track.addEventListener('pointerup', finishScrub);
  track.addEventListener('pointercancel', finishScrub);
}

function showToast(msg, tone = 'neutral') {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  const cls = {
    success: 'bg-emeraldBrand text-white',
    danger: 'bg-coralBrand text-white',
    milestone: 'toast-milestone',
    neutral: 'bg-pine text-white dark:bg-white dark:text-pine',
  }[tone] || 'bg-pine text-white';
  el.className = `${cls} px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold shadow-elevated anim-in text-center`;
  el.textContent = msg;
  container.appendChild(el);
  const holdMs = tone === 'milestone' ? 3400 : 2400;
  setTimeout(() => {
    el.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
    el.style.opacity = '0';
    el.style.transform = 'translateY(-6px)';
    setTimeout(() => el.remove(), 260);
  }, holdMs);
}

function launchCelebrationSparkles() {
  const palette = ['#FBBF24', '#34D399', '#FDE68A', '#F59E0B', '#6EE7B7'];
  const count = 16;
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('span');
    dot.className = 'ludo-sparkle';
    const angle = (-Math.PI * 0.85) + (i / (count - 1)) * (Math.PI * 0.7) + (Math.random() - 0.5) * 0.18;
    const dist = 54 + Math.random() * 68;
    const sx = Math.round(Math.cos(angle) * dist);
    const sy = Math.round(Math.sin(angle) * dist * 0.65 + 32 + Math.random() * 34);
    const sr = Math.round((Math.random() - 0.5) * 260);
    dot.style.background = palette[i % palette.length];
    dot.style.setProperty('--sx', `${sx}px`);
    dot.style.setProperty('--sy', `${sy}px`);
    dot.style.setProperty('--sr', `${sr}deg`);
    dot.style.animationDelay = `${Math.round(Math.random() * 140)}ms`;
    document.body.appendChild(dot);
    setTimeout(() => dot.remove(), 1400);
  }
}

function triggerMilestoneCelebration(msg) {
  showToast(msg, 'milestone');
  launchCelebrationSparkles();
}

let modalNavStack = [];
let currentModalRestoreFn = null;
let _restoringFromModalStack = false;
let _lastModalStackDepth = 0;

function ensureModalBackButton() {
  let btn = document.getElementById('modal-back-btn');
  if (btn) return btn;
  const titleEl = document.getElementById('modal-title');
  const titleContainer = titleEl?.parentElement;
  const headerBar = titleContainer?.parentElement;
  if (!headerBar || !titleContainer) return null;

  btn = document.createElement('button');
  btn.id = 'modal-back-btn';
  btn.type = 'button';
  btn.className = 'modal-back-btn btn-tap hidden';
  btn.title = 'Volver al panel anterior';
  btn.setAttribute('aria-label', 'Volver');
  btn.innerHTML = `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`;
  btn.addEventListener('click', () => popModalHistory());
  headerBar.insertBefore(btn, titleContainer);
  return btn;
}

function pushCurrentModalToStack(restoreFn) {
  if (typeof restoreFn === 'function') {
    modalNavStack.push(restoreFn);
  }
}

function popModalHistory() {
  if (modalNavStack.length === 0) {
    closeModal();
    return;
  }
  const restore = modalNavStack.pop();
  _restoringFromModalStack = true;
  try {
    if (typeof restore === 'function') restore();
  } finally {
    _restoringFromModalStack = false;
  }
}

function openModal({ title, subtitle = '', bodyHtml, actions = [], onRestore = null, resetStack = false }) {
  const backdrop = document.getElementById('modal-backdrop');
  const wasClosed = backdrop.classList.contains('hidden');
  if ((wasClosed || resetStack) && !_restoringFromModalStack) {
    modalNavStack = [];
  }
  currentModalRestoreFn = typeof onRestore === 'function' ? onRestore : null;

  const backBtn = ensureModalBackButton();
  if (backBtn) {
    backBtn.classList.toggle('hidden', modalNavStack.length === 0);
  }

  const titleEl = document.getElementById('modal-title');
  const modalBodyEl = document.getElementById('modal-body');
  const isSameModalUpdate = !wasClosed && titleEl && titleEl.textContent === title;
  const prevModalScrollTop = isSameModalUpdate ? modalBodyEl.scrollTop : 0;
  const prevDepth = _lastModalStackDepth;
  const nextDepth = modalNavStack.length;
  const navTransitionCls = (!wasClosed && !isSameModalUpdate)
    ? (_restoringFromModalStack
        ? 'modal-pane-back'
        : (nextDepth > prevDepth ? 'modal-pane-forward' : ''))
    : '';
  _lastModalStackDepth = nextDepth;

  titleEl.textContent = title;
  const subEl = document.getElementById('modal-subtitle');
  if (subtitle) {
    subEl.textContent = subtitle;
    subEl.classList.remove('hidden');
  } else {
    subEl.classList.add('hidden');
  }
  modalBodyEl.onclick = null;
  const oldScrollTopBtn = document.getElementById('rg-scroll-top-btn');
  if (oldScrollTopBtn) oldScrollTopBtn.classList.remove('is-visible');
  if (titleEl && titleEl.dataset.rgTopBound === '1') {
    titleEl.onclick = null;
    titleEl.style.cursor = '';
    titleEl.title = '';
    delete titleEl.dataset.rgTopBound;
  }
  modalBodyEl.classList.remove('modal-pane-forward', 'modal-pane-back');
  modalBodyEl.innerHTML = bodyHtml;
  modalBodyEl.scrollTop = isSameModalUpdate ? prevModalScrollTop : 0;
  if (navTransitionCls) {
    void modalBodyEl.offsetWidth;
    modalBodyEl.classList.add(navTransitionCls);
  }

  const actionsEl = document.getElementById('modal-actions');
  actionsEl.innerHTML = '';
  if (actions.length === 0) {
    actionsEl.classList.add('hidden');
  } else {
    actionsEl.classList.remove('hidden');
    actions.forEach((act) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      if (act.html) btn.innerHTML = act.html;
      else btn.textContent = act.label;
      if (act.ariaLabel) btn.setAttribute('aria-label', act.ariaLabel);
      if (act.title) btn.title = act.title;
      btn.className = act.className || 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/15 text-ink dark:text-white';
      btn.addEventListener('click', () => {
        if (!act.keepOpen) closeModal();
        if (typeof act.onClick === 'function') act.onClick();
      });
      actionsEl.appendChild(btn);
    });
  }

  const card = document.getElementById('modal-card');
  if (card) {
    card.classList.remove('is-dragging', 'is-snapping', 'is-calc-mode');
    card.style.transform = '';
    card.style.removeProperty('--calc-accent');
    delete card.dataset.calcKind;
  }
  backdrop.style.backgroundColor = '';
  backdrop.classList.remove('hidden');
  backdrop.classList.add('flex');
  requestAnimationFrame(syncSegmentedControls);
}

function closeModal() {
  modalNavStack = [];
  currentModalRestoreFn = null;
  _lastModalStackDepth = 0;
  const backBtn = document.getElementById('modal-back-btn');
  if (backBtn) backBtn.classList.add('hidden');

  const backdrop = document.getElementById('modal-backdrop');
  const card = document.getElementById('modal-card');
  if (card) {
    card.classList.remove('is-dragging', 'is-snapping', 'is-calc-mode');
    card.style.transform = '';
    card.style.removeProperty('--calc-accent');
    delete card.dataset.calcKind;
  }
  backdrop.style.backgroundColor = '';
  const closeScrollTopBtn = document.getElementById('rg-scroll-top-btn');
  if (closeScrollTopBtn) closeScrollTopBtn.classList.remove('is-visible');
  backdrop.classList.add('hidden');
  backdrop.classList.remove('flex');
  if (typeof clearTableToolsTimers === 'function') {
    clearTableToolsTimers();
  }
  if (turnTimerIntervalId && !tableToolsState.turnRunning) {
    clearInterval(turnTimerIntervalId);
    turnTimerIntervalId = null;
  }
}

// =========================================================================
// 7. PERSISTENCIA LOCAL
// =========================================================================
function migrateBundledGameDefaults(gameList) {
  if (!Array.isArray(gameList)) return false;
  let changed = false;
  const LEGACY_SKULL_KING_V2 = [
    '• Setup: 10 rondas; en la ronda N se reparten N cartas a cada jugador.',
    '• Ronda: 1) Apuesta simultánea de cuántas bazas ganarás (0 a N). 2) Juego de bazas siguiendo el palo inicial (verde, morado, amarillo o negro/triunfo); las cartas especiales pueden jugarse en cualquier momento.',
    '• Jerarquía: Escape (pierde) < Colores < Negro (triunfo) < Piratas/Sirenas/Skull King. Triángulo: Pirata vence a Sirena, Skull King vence a Pirata y Sirena vence al Skull King (+40 bonus).',
    '• Puntuación: Acertar (>0): +20/baza + bonus (14 color +10, 14 negro +20, capturas +20/+30/+40). Fallar (>0): −10 por diferencia (sin bonus). Apostar 0: +10×ronda si aciertas, −10×ronda si fallas.',
  ].join('\n').trim();

  gameList.forEach((g) => {
    if (!g || !g.id) return;
    const v27IconUpgrades = {
      pandemic:              { from: ['mask', 'earth'], to: 'biohazard' },
      last_bullet:           { from: ['target'],        to: 'revolver' },
      flip_7:                { from: ['cards'],         to: 'flip7' },
      ext_uno_flip:          { from: ['cards'],         to: 'unoflip' },
      ext_monopoly_cheaters: { from: ['coin'],          to: 'handcuffs' },
      ext_demo_crazy:        { from: ['drama'],         to: 'ballot' },
      got_five:              { from: ['hand'],          to: 'gotfive' },
      claim:                 { from: ['shield'],        to: 'factions' },
      faraway:               { from: ['portal'],        to: 'compass' },
      monopoly_deal:         { from: ['bank'],          to: 'deal' },
      trio:                  { from: ['trio'],          to: 'trio_cards' },
      sleeping_queens:       { from: ['crown'],         to: 'queen_moon' },
      sky_team:              { from: ['plane'],         to: 'cockpit' },
    };
    const iconUpg = v27IconUpgrades[g.id];
    if (iconUpg && iconUpg.from.includes(g.icon)) {
      g.icon = iconUpg.to;
      changed = true;
    }
    if (!Array.isArray(g.tags) && DEFAULT_GAME_TAGS[g.id]) {
      g.tags = [...DEFAULT_GAME_TAGS[g.id]];
      changed = true;
    }
    if (g.id === 'lotr_duel' && Array.isArray(g.winModes)) {
      const hasOld = g.winModes.includes('6 Pueblos') || g.winModes.includes('Mayoría de Regiones') || !g.winModes.includes('Dominio');
      if (hasOld) {
        g.winModes = ['Anillo / Monte', '6 Razas', '7 Regiones', 'Dominio'];
        changed = true;
      }
    }
    if (g.id === 'unstable_unicorns') {
      if (!Array.isArray(g.winModes) || !g.winModes.includes('Por letras')) {
        g.winModes = ['7 unicornios', '6 unicornios (6+ jug.)', 'Fin de mazo', 'Por letras'];
        g.winModeLabel = 'Forma de victoria';
        g.allowCustomWinMode = true;
        changed = true;
      }
    }
    if (g.id === 'sleeping_queens') {
      if (!Array.isArray(g.winModes) || !g.winModes.includes('12 Reinas (pts)')) {
        g.winModes = ['50 puntos', '5 reinas', '40 puntos', '4 reinas', '12 Reinas (pts)'];
        g.winModeLabel = 'Forma de victoria';
        g.allowCustomWinMode = true;
        changed = true;
      }
    }
    if (g.id === 'monopoly_deal' && Array.isArray(g.winModes) && g.winModes.includes('3 propiedades')) {
      g.winModes = ['3 sets', '4 sets', '5 sets'];
      changed = true;
    }
    if (g.id === 'got_five' && (!Array.isArray(g.winModes) || g.winModes.length === 0)) {
      g.winModes = ['¡Got Five!', 'Último en pie'];
      g.winModeLabel = 'Forma de victoria';
      g.allowCustomWinMode = true;
      changed = true;
    }
    if (g.id === 'ext_demo_crazy') {
      if (g.scoringType !== 'points') {
        g.scoringType = 'points';
        changed = true;
      }
      if ((Number(g.minPlayers) || 3) > 2) {
        g.minPlayers = 2;
        changed = true;
      }
    }
    if (ensureBundledGameCapabilities(g)) {
      changed = true;
    }
    if (!DEFAULT_RULES_NOTES[g.id]) return;
    const curNotes = typeof g.rulesNotes === 'string' ? g.rulesNotes.trim() : '';
    const legacyNotes = LEGACY_RULES_NOTES_V1[g.id] ? LEGACY_RULES_NOTES_V1[g.id].trim() : '';
    const isOldSkV2 = g.id === 'skull_king' && curNotes === LEGACY_SKULL_KING_V2;
    const isOldPandemic = g.id === 'pandemic' && curNotes.includes('(3 con 3 cubos, 3 con 2, 3 con 1)');
    const isOldTakeTime24 = g.id === 'take_time' && curNotes.includes('nunca pasar de 24');
    const isOldUuLetters = g.id === 'unstable_unicorns' && curNotes.includes('gana quien tenga más unicornios.') && !curNotes.includes('letras');
    const isOldWyrmCoins = g.id === 'wyrmspan' && curNotes.includes('3 monedas, 1 huevo');
    const isOldSkyTeam = g.id === 'sky_team' && (
      curNotes.includes('coloca aproximación, altitud, frenos y flaps según el escenario')
      || curNotes.includes('suma de motores menor que el marcador de frenos.')
    );
    if (g.rulesNotes === undefined || curNotes === '' || (legacyNotes && curNotes === legacyNotes) || isOldSkV2 || isOldPandemic || isOldTakeTime24 || isOldUuLetters || isOldWyrmCoins || isOldSkyTeam) {
      g.rulesNotes = DEFAULT_RULES_NOTES[g.id];
      changed = true;
    }
  });
  return changed;
}

function loadLocalData() {
  try {
    const rawGames = localStorage.getItem(KEYS.GAMES);
    if (rawGames) {
      const parsed = JSON.parse(rawGames);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Merge defaults if new fields were added
        games = parsed;
      } else {
        games = JSON.parse(JSON.stringify(DEFAULT_GAMES));
      }
    } else {
      games = JSON.parse(JSON.stringify(DEFAULT_GAMES));
    }
  } catch (e) {
    games = JSON.parse(JSON.stringify(DEFAULT_GAMES));
  }

  try {
    const rawHist = localStorage.getItem(KEYS.HISTORY);
    matchHistory = rawHist ? JSON.parse(rawHist) : [];
    if (!Array.isArray(matchHistory)) matchHistory = [];
    matchHistory.forEach((m) => {
      if (m && m.date) m.date = normalizeDateToISO(m.date, m.createdAtMs);
    });
  } catch (e) {
    matchHistory = [];
  }

  try {
    const rawPl = localStorage.getItem(KEYS.PLAYERS);
    frequentPlayers = rawPl ? JSON.parse(rawPl) : [];
    if (!Array.isArray(frequentPlayers)) frequentPlayers = [];
  } catch (e) {
    frequentPlayers = [];
  }

  try {
    const rawProf = localStorage.getItem(KEYS.PLAYER_PROFILES);
    const parsedProf = rawProf ? JSON.parse(rawProf) : {};
    playerProfiles = (parsedProf && typeof parsedProf === 'object' && !Array.isArray(parsedProf)) ? parsedProf : {};
  } catch (e) {
    playerProfiles = {};
  }

  try {
    const rawHid = localStorage.getItem(KEYS.HIDDEN_PROFILES);
    const parsedHid = rawHid ? JSON.parse(rawHid) : [];
    hiddenProfileKeys = Array.isArray(parsedHid)
      ? [...new Set(parsedHid.map((k) => String(k || '').trim().toLowerCase()).filter(Boolean))]
      : [];
  } catch (e) {
    hiddenProfileKeys = [];
  }

  try {
    const rawDelProf = localStorage.getItem(KEYS.DELETED_PROFILES);
    const parsedDelProf = rawDelProf ? JSON.parse(rawDelProf) : [];
    deletedProfileKeys = Array.isArray(parsedDelProf)
      ? [...new Set(parsedDelProf.map((k) => String(k || '').trim().toLowerCase()).filter(Boolean))]
      : [];
  } catch (e) {
    deletedProfileKeys = [];
  }

  try {
    const rawScope = localStorage.getItem(KEYS.STATS_SCOPE);
    const parsedScope = rawScope ? JSON.parse(rawScope) : null;
    if (parsedScope && typeof parsedScope === 'object' && !Array.isArray(parsedScope)) {
      const m = parsedScope.mode;
      statsScope = {
        mode: (m === 'exact' || m === 'group3') ? m : 'active',
        disabledKeys: Array.isArray(parsedScope.disabledKeys)
          ? [...new Set(parsedScope.disabledKeys.map((k) => String(k || '').trim().toLowerCase()).filter(Boolean))]
          : [],
        activeGroupId: String(parsedScope.activeGroupId || ''),
        groups: Array.isArray(parsedScope.groups)
          ? parsedScope.groups
              .filter((g) => g && g.id && String(g.name || '').trim() && Array.isArray(g.enabledKeys))
              .map((g) => ({
                id: String(g.id),
                name: String(g.name).trim().slice(0, 24),
                mode: (g.mode === 'exact' || g.mode === 'group3') ? g.mode : 'active',
                enabledKeys: [...new Set(g.enabledKeys.map((k) => String(k || '').trim().toLowerCase()).filter(Boolean))],
              }))
          : [],
      };
    }
  } catch (e) {
    statsScope = { mode: 'active', disabledKeys: [], activeGroupId: '', groups: [] };
  }

  try {
    const rawDraft = localStorage.getItem(KEYS.DRAFT);
    if (rawDraft) {
      const d = JSON.parse(rawDraft);
      if (d && d.gameId && Array.isArray(d.players)) {
        draft = { ...createEmptyDraft(d.gameId), ...d };
      }
    }
  } catch (e) {}

  // Al abrir la app, si no estamos editando una partida pasada, la fecha arranca en hoy
  if (!draft.editingMatchId) {
    syncDraftDateToToday({ force: true });
  }

  try {
    const rawDel = localStorage.getItem(KEYS.DELETED_GAMES);
    deletedGameIds = rawDel ? JSON.parse(rawDel) : [];
    if (!Array.isArray(deletedGameIds)) deletedGameIds = [];
  } catch (e) {
    deletedGameIds = [];
  }

  try {
    const rawCatMeta = localStorage.getItem(KEYS.CATALOG_META);
    if (rawCatMeta) {
      const parsedMeta = JSON.parse(rawCatMeta);
      if (parsedMeta && typeof parsedMeta === 'object') {
        syncState.catalogDirty = Boolean(parsedMeta.dirty);
        syncState.catalogUpdatedAtMs = Number(parsedMeta.updatedAtMs) || 0;
        syncState.catalogSyncedAtMs = Number(parsedMeta.syncedAtMs) || 0;
      }
    }
  } catch (e) {}

  try {
    const rawPendDel = localStorage.getItem(KEYS.PENDING_DELETES);
    pendingDeletes = rawPendDel ? JSON.parse(rawPendDel) : [];
    if (!Array.isArray(pendingDeletes)) pendingDeletes = [];
  } catch (e) {
    pendingDeletes = [];
  }

  try {
    const rawVel = localStorage.getItem(KEYS.ACTIVE_VELADA);
    const parsedVel = rawVel ? JSON.parse(rawVel) : null;
    if (parsedVel && parsedVel.id && parsedVel.name) {
      activeVelada = normalizeTournamentConfig(parsedVel);
    } else {
      activeVelada = null;
    }
  } catch (e) {
    activeVelada = null;
  }

  try {
    const rawTimer = localStorage.getItem(KEYS.TIMER);
    if (rawTimer) {
      const parsedT = JSON.parse(rawTimer);
      if (parsedT && typeof parsedT === 'object') {
        matchTimer = {
          running: Boolean(parsedT.running),
          startedAtMs: parsedT.startedAtMs ? Number(parsedT.startedAtMs) : null,
          elapsedMs: Math.max(0, Number(parsedT.elapsedMs) || 0),
          gameId: String(parsedT.gameId || ''),
        };
      }
    }
  } catch (e) {}

  try {
    const rawTools = localStorage.getItem(KEYS.TABLE_TOOLS);
    if (rawTools) {
      const parsedTools = JSON.parse(rawTools);
      if (parsedTools && typeof parsedTools === 'object') {
        tableToolsState.roundNum = Math.max(1, Number(parsedTools.roundNum) || 1);
        tableToolsState.turnIdx = Math.max(0, Number(parsedTools.turnIdx) || 0);
        tableToolsState.turnPresetSec = Math.max(10, Number(parsedTools.turnPresetSec) || 60);
        tableToolsState.turnRemainingSec = tableToolsState.turnPresetSec;
        if (typeof parsedTools.turnSound === 'boolean') tableToolsState.turnSound = parsedTools.turnSound;
      }
    }
  } catch (e) {}

  // Migración suave si aún estaba Ticket to Ride: Iberia sin partidas registradas
  let gamesChanged = false;
  const iberiaIdx = games.findIndex((g) => g.id === 'ttr_iberia');
  const hasIberiaMatches = matchHistory.some((m) => m.gameId === 'ttr_iberia');
  if (iberiaIdx >= 0 && !hasIberiaMatches && !games.some((g) => g.id === 'ttr_europa') && !deletedGameIds.includes('ttr_europa')) {
    const europaDef = DEFAULT_GAMES.find((d) => d.id === 'ttr_europa');
    if (europaDef) {
      games[iberiaIdx] = JSON.parse(JSON.stringify(europaDef));
      gamesChanged = true;
    }
  }

  // Añade automáticamente los juegos nuevos del catálogo base si no existen y no fueron borrados por el usuario
  DEFAULT_GAMES.forEach((def) => {
    const existing = games.find((g) => g.id === def.id);
    if (!existing && !deletedGameIds.includes(def.id)) {
      games.push(JSON.parse(JSON.stringify(def)));
      gamesChanged = true;
    } else if (existing) {
      if (def.quickCalc && !existing.quickCalc) {
        existing.quickCalc = def.quickCalc;
        gamesChanged = true;
      }
      if (def.lowestWins && !existing.lowestWins) {
        existing.lowestWins = def.lowestWins;
        gamesChanged = true;
      }
      if (def.allowMultiWinner && !existing.allowMultiWinner) {
        existing.allowMultiWinner = true;
        gamesChanged = true;
      }
      if (def.extraType && def.extraType !== 'none' && (!existing.extraType || existing.extraType === 'none')) {
        existing.extraType = def.extraType;
        gamesChanged = true;
      }
      if (Array.isArray(def.winModes) && (!Array.isArray(existing.winModes) || existing.winModes.length === 0)) {
        existing.winModes = [...def.winModes];
        if (def.winModeLabel) existing.winModeLabel = def.winModeLabel;
        if (def.allowCustomWinMode) existing.allowCustomWinMode = true;
        gamesChanged = true;
      }
      if (Array.isArray(def.playModes) && (!Array.isArray(existing.playModes) || existing.playModes.length === 0)) {
        existing.playModes = [...def.playModes];
        gamesChanged = true;
      }
      // Migración específica: corrige Battle for Middle-earth (solo puntos por villanos) y actualiza icono de Jaipur
      if (def.id === 'lotr_battle' && Array.isArray(existing.winModes) && existing.winModes.includes('Anillo / Misión')) {
        delete existing.winModes;
        delete existing.winModeLabel;
        delete existing.allowCustomWinMode;
        existing.tagline = def.tagline;
        gamesChanged = true;
      }
      if (def.id === 'jaipur' && existing.icon === 'scales') {
        existing.icon = 'camel';
        gamesChanged = true;
      }
      if (def.id === 'last_bullet' && (!Array.isArray(existing.playModes) || !existing.playModes.includes('PvP') || existing.maxPlayers !== 5 || existing.tagline === 'Duelo PvP, cooperativo o solitario')) {
        existing.playModes = [...def.playModes];
        existing.scoringType = def.scoringType;
        existing.extraType = 'last_bullet';
        existing.maxPlayers = 5;
        existing.tagline = def.tagline;
        gamesChanged = true;
      }
      if (!existing.minPlayers && def.minPlayers) {
        existing.minPlayers = def.minPlayers;
        gamesChanged = true;
      }
      if (!existing.maxPlayers && def.maxPlayers) {
        existing.maxPlayers = def.maxPlayers;
        gamesChanged = true;
      }
    }
  });
  // Renombra Océanos de Papel -> Sea Salt & Paper conservando su ID e historial
  const sspGame = games.find((g) => g.id === 'oceanos_de_papel');
  if (sspGame && sspGame.name === 'Océanos de Papel') {
    sspGame.name = 'Sea Salt & Paper';
    gamesChanged = true;
  }
  let historyRenamed = false;
  matchHistory.forEach((m) => {
    if (m.gameId === 'oceanos_de_papel' && m.gameName === 'Océanos de Papel') {
      m.gameName = 'Sea Salt & Paper';
      historyRenamed = true;
    }
  });
  if (historyRenamed) saveHistoryLocal();

  try {
    const savedShelfProf = localStorage.getItem(KEYS.SHELF_PROFILE);
    if (savedShelfProf && savedShelfProf.trim() && savedShelfProf.trim().toLowerCase() !== SHELF_HOME_KEY) {
      uiState.lastPersonProfileKey = savedShelfProf.trim().toLowerCase();
    }
  } catch (e) {}
  uiState.shelfProfileKey = SHELF_HOME_KEY;

  // Migra valoraciones/favoritos a perfiles por persona (tus notas actuales pasan a Sebas)
  if (migrateGameRatingsToProfiles(games)) gamesChanged = true;

  // Migra paleta de colores v1 -> v2 (25 tonos únicos respetando colores personalizados)
  const paletteMigrated = migrateGamePaletteColors(games);
  if (paletteMigrated) gamesChanged = true;

  if (migrateBundledGameDefaults(games)) {
    gamesChanged = true;
  }

  // Auto-inserta juegos nuevos añadidos al catálogo base (ej. Pandemic, Sky Team) si no fueron borrados
  const deletedSetOnBoot = new Set(deletedGameIds);
  DEFAULT_GAMES.forEach((def) => {
    if (!deletedSetOnBoot.has(def.id) && !games.some((g) => g && g.id === def.id)) {
      const copy = JSON.parse(JSON.stringify(def));
      if (!copy.rulesNotes && DEFAULT_RULES_NOTES[def.id]) copy.rulesNotes = DEFAULT_RULES_NOTES[def.id];
      games.push(copy);
      gamesChanged = true;
    }
  });

  // Nunca marcar catalogDirty en una migración automática al arrancar,
  // para que un dispositivo sin puntuaciones jamás sobrescriba tu catálogo real en Sheets.
  if (gamesChanged) saveGamesLocal(false);

  // Asegura que el borrador apunte a un juego existente
  if (games.length > 0 && !games.some((g) => g.id === draft.gameId)) {
    draft.gameId = games[0].id;
    draft.duration = games[0].defaultDuration || 30;
  }

  rebuildFrequentPlayersFromHistory();
  invalidateDataCaches();
}

function saveCatalogMetaLocal() {
  try {
    localStorage.setItem(KEYS.CATALOG_META, JSON.stringify({
      dirty: syncState.catalogDirty,
      updatedAtMs: syncState.catalogUpdatedAtMs,
      syncedAtMs: syncState.catalogSyncedAtMs,
    }));
  } catch (e) {}
}

function markCatalogDirty() {
  syncState.catalogDirty = true;
  syncState.catalogUpdatedAtMs = Date.now();
  saveCatalogMetaLocal();
  if (syncState.connected && syncState.apiUrl && syncState.catalogSupported !== false) {
    clearTimeout(catalogPushTimerId);
    catalogPushTimerId = setTimeout(() => {
      pushCatalogToSheets({ silent: true });
    }, 900);
  }
}

function saveGamesLocal(markDirty = true) {
  try { localStorage.setItem(KEYS.GAMES, JSON.stringify(games)); } catch (e) {}
  invalidateDataCaches();
  if (markDirty) markCatalogDirty();
}

function saveDeletedGamesLocal(markDirty = true) {
  try { localStorage.setItem(KEYS.DELETED_GAMES, JSON.stringify(deletedGameIds)); } catch (e) {}
  invalidateDataCaches();
  if (markDirty) markCatalogDirty();
}

function saveHistoryLocal() {
  try { localStorage.setItem(KEYS.HISTORY, JSON.stringify(matchHistory)); } catch (e) {}
  invalidateDataCaches();
}

function saveDraftLocal() {
  try { localStorage.setItem(KEYS.DRAFT, JSON.stringify(draft)); } catch (e) {}
}

function savePlayerProfilesLocal(markDirty = true) {
  try { localStorage.setItem(KEYS.PLAYER_PROFILES, JSON.stringify(playerProfiles)); } catch (e) {}
  invalidateDataCaches();
  if (markDirty) markCatalogDirty();
}

function saveHiddenProfilesLocal() {
  try { localStorage.setItem(KEYS.HIDDEN_PROFILES, JSON.stringify(hiddenProfileKeys)); } catch (e) {}
  invalidateDataCaches();
}

function saveDeletedProfilesLocal() {
  try { localStorage.setItem(KEYS.DELETED_PROFILES, JSON.stringify(deletedProfileKeys)); } catch (e) {}
  invalidateDataCaches();
}

function isProfileHidden(nameOrKey) {
  const k = normName(nameOrKey);
  return Boolean(k && hiddenProfileKeys.includes(k));
}

function isProfileDeleted(nameOrKey) {
  const k = normName(nameOrKey);
  return Boolean(k && deletedProfileKeys.includes(k));
}

function setProfileHidden(nameOrKey, shouldHide, prettyName = '') {
  const k = normName(nameOrKey);
  if (!k) return false;
  const currentlyHidden = hiddenProfileKeys.includes(k);
  const nextHidden = Boolean(shouldHide);
  if (currentlyHidden === nextHidden) return false;

  if (nextHidden) {
    hiddenProfileKeys.push(k);
    saveHiddenProfilesLocal();
    if (normName(uiState.shelfProfileKey) === k) {
      setActiveShelfProfile(SHELF_HOME_KEY);
    }
    if (normName(uiState.lastPersonProfileKey) === k) {
      const firstVis = getShelfProfileCandidates()[0];
      if (firstVis) {
        uiState.lastPersonProfileKey = firstVis.key;
        try { localStorage.setItem(KEYS.SHELF_PROFILE, firstVis.key); } catch (e) {}
      }
    }
  } else {
    hiddenProfileKeys = hiddenProfileKeys.filter((x) => x !== k);
    saveHiddenProfilesLocal();
    const displayName = String(prettyName || playerProfiles[k]?.name || '').trim();
    if (displayName && !frequentPlayers.some((n) => normName(n) === k)) {
      frequentPlayers.push(displayName);
      try { localStorage.setItem(KEYS.PLAYERS, JSON.stringify(frequentPlayers)); } catch (e) {}
    }
  }
  return true;
}

function deletePlayerProfile(nameOrKey) {
  const k = normName(nameOrKey);
  if (!k) return { ok: false, reason: 'invalid' };

  let plays = 0;
  (matchHistory || []).forEach((m) => {
    if ((m.players || []).some((p) => normName(p.name) === k)) plays += 1;
  });
  if (plays > 0) return { ok: false, reason: 'has_matches', plays };

  if (playerProfiles[k]) delete playerProfiles[k];
  frequentPlayers = frequentPlayers.filter((n) => normName(n) !== k);
  try { localStorage.setItem(KEYS.PLAYERS, JSON.stringify(frequentPlayers)); } catch (e) {}

  hiddenProfileKeys = hiddenProfileKeys.filter((x) => x !== k);
  if (!deletedProfileKeys.includes(k)) deletedProfileKeys.push(k);

  // Limpia posibles valoraciones o favoritos huérfanos de un perfil sin partidas
  let gamesTouched = false;
  const nowTs = Date.now();
  games.forEach((g) => {
    if (!g) return;
    if (g.ratingsByPlayer && g.ratingsByPlayer[k] !== undefined) {
      if (!g.ratingUpdatedAtByPlayer) g.ratingUpdatedAtByPlayer = {};
      delete g.ratingsByPlayer[k];
      g.ratingUpdatedAtByPlayer[k] = nowTs;
      gamesTouched = true;
    }
    if (g.favoritesByPlayer && g.favoritesByPlayer[k]) {
      if (!g.favoriteUpdatedAtByPlayer) g.favoriteUpdatedAtByPlayer = {};
      delete g.favoritesByPlayer[k];
      g.favoriteUpdatedAtByPlayer[k] = nowTs;
      gamesTouched = true;
    }
  });
  if (gamesTouched) {
    migrateGameRatingsToProfiles(games);
    saveGamesLocal();
  }

  // Limpia referencias en statsScope si existían
  let scopeTouched = false;
  if (Array.isArray(statsScope.disabledKeys) && statsScope.disabledKeys.some((x) => normName(x) === k)) {
    statsScope.disabledKeys = statsScope.disabledKeys.filter((x) => normName(x) !== k);
    scopeTouched = true;
  }
  if (Array.isArray(statsScope.groups)) {
    statsScope.groups.forEach((grp) => {
      if (Array.isArray(grp.enabledKeys) && grp.enabledKeys.some((x) => normName(x) === k)) {
        grp.enabledKeys = grp.enabledKeys.filter((x) => normName(x) !== k);
        scopeTouched = true;
      }
    });
  }
  if (scopeTouched) saveStatsScopeLocal();

  if (normName(uiState.shelfProfileKey) === k) {
    setActiveShelfProfile(SHELF_HOME_KEY);
  }
  if (normName(uiState.lastPersonProfileKey) === k) {
    const firstVis = getShelfProfileCandidates()[0];
    if (firstVis) {
      uiState.lastPersonProfileKey = firstVis.key;
      try { localStorage.setItem(KEYS.SHELF_PROFILE, firstVis.key); } catch (e) {}
    }
  }

  saveHiddenProfilesLocal();
  saveDeletedProfilesLocal();
  savePlayerProfilesLocal();
  return { ok: true };
}

function hashStringIndex(str, mod) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) % mod;
}

function computeDefaultInitials(name) {
  const clean = String(name || '').trim();
  if (!clean) return '?';
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}

// =========================================================================
// 7B. ESTUDIO DE SILUETAS TEMÁTICAS v2 (MODO ACTA PNG)
//     64 Cabezas × 64 Cuerpos × 10 Auras · Base color jugador + accesorios fieles
// =========================================================================
const PLAYER_AVATAR_CATEGORIES = [
  { id: 'common',   label: 'Comunes' },
  { id: 'games',    label: 'Videojuegos' },
  { id: 'music',    label: 'Música' },
  { id: 'jojo',     label: "JoJo's" },
  { id: 'onepiece', label: 'One Piece' },
  { id: 'anime',    label: 'Anime' },
  { id: 'comics',   label: 'Marvel & DC' },
  { id: 'screen',   label: 'Cine & Series' },
];

const PLAYER_AVATAR_THEMES = [
  // === COMUNES (10) ===
  { id: 'meeple',          cat: 'common',   label: 'Meeple',        aura: 'stars' },
  { id: 'pirate',          cat: 'common',   label: 'Pirata',        aura: 'none' },
  { id: 'mermaid',         cat: 'common',   label: 'Sirena',        aura: 'stars' },
  { id: 'knight',          cat: 'common',   label: 'Caballero',     aura: 'none' },
  { id: 'wizard',          cat: 'common',   label: 'Mago',          aura: 'arcane' },
  { id: 'monarch',         cat: 'common',   label: 'Monarca',       aura: 'stars' },
  { id: 'detective',       cat: 'common',   label: 'Detective',     aura: 'none' },
  { id: 'ninja',           cat: 'common',   label: 'Ninja',         aura: 'sparks' },
  { id: 'samurai',         cat: 'common',   label: 'Samurái',       aura: 'flames' },
  { id: 'vampire',         cat: 'common',   label: 'Vampiro',       aura: 'wings' },

  // === MÚSICA (10) ===
  { id: 'newjeans',        cat: 'music',    label: 'NewJeans',      aura: 'music' },
  { id: 'bts',             cat: 'music',    label: 'BTS',           aura: 'stars' },
  { id: 'weeknd',          cat: 'music',    label: 'The Weeknd',    aura: 'music' },
  { id: 'daftpunk',        cat: 'music',    label: 'Daft Punk Oro', aura: 'orbit' },
  { id: 'daftpunk_silver', cat: 'music',    label: 'Daft Punk Ag',  aura: 'orbit' },
  { id: 'michael',         cat: 'music',    label: 'M. Jackson',    aura: 'stars' },
  { id: 'freddie',         cat: 'music',    label: 'Freddie M.',    aura: 'music' },
  { id: 'billie',          cat: 'music',    label: 'Billie E.',     aura: 'music' },
  { id: 'badbunny',        cat: 'music',    label: 'Bad Bunny',     aura: 'music' },
  { id: 'olivia',          cat: 'music',    label: 'Olivia R.',     aura: 'confetti' },
  { id: 'coldplay',        cat: 'music',    label: 'Coldplay',      aura: 'confetti' },
  { id: 'dj',              cat: 'music',    label: 'DJ / Rock',     aura: 'music' },

  // === VIDEOJUEGOS (16) ===
  { id: 'hk_knight',       cat: 'games',    label: 'Hollow Knight', aura: 'void' },
  { id: 'hk_hornet',       cat: 'games',    label: 'Hornet',        aura: 'sparks' },
  { id: 'sts_ironclad',    cat: 'games',    label: 'Ironclad · StS',aura: 'flames' },
  { id: 'sts_silent',      cat: 'games',    label: 'Silent · StS',  aura: 'void' },
  { id: 'sts_defect',      cat: 'games',    label: 'Defect · StS',  aura: 'orbit' },
  { id: 'val_jett',        cat: 'games',    label: 'Jett · Val',    aura: 'wings' },
  { id: 'val_omen',        cat: 'games',    label: 'Omen · Val',    aura: 'void' },
  { id: 'val_cypher',      cat: 'games',    label: 'Cypher · Val',  aura: 'arcane' },
  { id: 'val_reyna',       cat: 'games',    label: 'Reyna · Val',   aura: 'void' },
  { id: 'lol_jinx',        cat: 'games',    label: 'Jinx · LoL',    aura: 'sparks' },
  { id: 'lol_yasuo',       cat: 'games',    label: 'Yasuo · LoL',   aura: 'wings' },
  { id: 'lol_teemo',       cat: 'games',    label: 'Teemo · LoL',   aura: 'stars' },
  { id: 'link',            cat: 'games',    label: 'Link · Zelda',  aura: 'stars' },
  { id: 'masterchief',     cat: 'games',    label: 'Master Chief',  aura: 'orbit' },
  { id: 'kratos',          cat: 'games',    label: 'Kratos',        aura: 'flames' },
  { id: 'minecraft',       cat: 'games',    label: 'Diamante MC',   aura: 'stars' },

  // === JOJO'S (6) ===
  { id: 'jotaro',          cat: 'jojo',     label: 'Jotaro',        aura: 'menacing' },
  { id: 'dio',             cat: 'jojo',     label: 'DIO',           aura: 'menacing' },
  { id: 'giorno',          cat: 'jojo',     label: 'Giorno',        aura: 'stars' },
  { id: 'josuke',          cat: 'jojo',     label: 'Josuke',        aura: 'menacing' },
  { id: 'jolyne',          cat: 'jojo',     label: 'Jolyne',        aura: 'web' },
  { id: 'stone_mask',      cat: 'jojo',     label: 'Máscara',       aura: 'menacing' },

  // === ONE PIECE (8) ===
  { id: 'luffy',           cat: 'onepiece', label: 'Luffy',         aura: 'sparks' },
  { id: 'zoro',            cat: 'onepiece', label: 'Zoro',          aura: 'sparks' },
  { id: 'law',             cat: 'onepiece', label: 'Law',           aura: 'arcane' },
  { id: 'ace',             cat: 'onepiece', label: 'Ace',           aura: 'flames' },
  { id: 'chopper',         cat: 'onepiece', label: 'Chopper',       aura: 'stars' },
  { id: 'sanji',           cat: 'onepiece', label: 'Sanji',         aura: 'flames' },
  { id: 'shanks',          cat: 'onepiece', label: 'Shanks',        aura: 'sparks' },
  { id: 'nami',            cat: 'onepiece', label: 'Nami',          aura: 'sparks' },

  // === ANIME (10) ===
  { id: 'aot',             cat: 'anime',    label: 'Legión AoT',    aura: 'wings' },
  { id: 'goku',            cat: 'anime',    label: 'Goku SSJ',      aura: 'sparks' },
  { id: 'naruto',          cat: 'anime',    label: 'Naruto',        aura: 'flames' },
  { id: 'gojo',            cat: 'anime',    label: 'Gojo',          aura: 'arcane' },
  { id: 'tanjiro',         cat: 'anime',    label: 'Tanjiro',       aura: 'flames' },
  { id: 'saitama',         cat: 'anime',    label: 'Saitama',       aura: 'sparks' },
  { id: 'pikachu',         cat: 'anime',    label: 'Pikachu',       aura: 'sparks' },
  { id: 'ichigo',          cat: 'anime',    label: 'Hollow',        aura: 'sparks' },
  { id: 'edward',          cat: 'anime',    label: 'Alquimista',    aura: 'arcane' },
  { id: 'anya',            cat: 'anime',    label: 'Anya',          aura: 'stars' },

  // === MARVEL & DC (10) ===
  { id: 'spiderman',       cat: 'comics',   label: 'Spider-Man',    aura: 'web' },
  { id: 'ironman',         cat: 'comics',   label: 'Iron Man',      aura: 'orbit' },
  { id: 'batman',          cat: 'comics',   label: 'Batman',        aura: 'wings' },
  { id: 'deadpool',        cat: 'comics',   label: 'Deadpool',      aura: 'none' },
  { id: 'cap',             cat: 'comics',   label: 'Cap. América',  aura: 'stars' },
  { id: 'wolverine',       cat: 'comics',   label: 'Wolverine',     aura: 'sparks' },
  { id: 'venom',           cat: 'comics',   label: 'Venom',         aura: 'web' },
  { id: 'thor',            cat: 'comics',   label: 'Thor',          aura: 'sparks' },
  { id: 'joker',           cat: 'comics',   label: 'Joker',         aura: 'none' },
  { id: 'blackpanther',    cat: 'comics',   label: 'B. Panther',    aura: 'arcane' },
  { id: 'loki',            cat: 'comics',   label: 'Loki',          aura: 'arcane' },
  { id: 'strange',         cat: 'comics',   label: 'Dr. Strange',   aura: 'arcane' },

  // === CINE & SERIES (10) ===
  { id: 'vader',           cat: 'screen',   label: 'Darth Vader',   aura: 'orbit' },
  { id: 'mando',           cat: 'screen',   label: 'Mandaloriano',  aura: 'orbit' },
  { id: 'trooper',         cat: 'screen',   label: 'Trooper',       aura: 'orbit' },
  { id: 'heisenberg',      cat: 'screen',   label: 'Heisenberg',    aura: 'none' },
  { id: 'hogwarts',        cat: 'screen',   label: 'Hogwarts',      aura: 'stars' },
  { id: 'squid',           cat: 'screen',   label: 'Guardia △',     aura: 'none' },
  { id: 'wednesday',       cat: 'screen',   label: 'Miércoles',     aura: 'web' },
  { id: 'matrix',          cat: 'screen',   label: 'Neo / Matrix',  aura: 'arcane' },
  { id: 'ghostface',       cat: 'screen',   label: 'Ghostface',     aura: 'none' },
  { id: 'mario',           cat: 'screen',   label: 'Mario',         aura: 'stars' },
];

const PLAYER_AVATAR_AURAS = [
  { id: 'none',     label: 'Sin aura' },
  { id: 'menacing', label: 'Menacing ゴ' },
  { id: 'music',    label: 'Música ♪' },
  { id: 'sparks',   label: 'Rayos / Haki' },
  { id: 'web',      label: 'Telaraña' },
  { id: 'wings',    label: 'Alas' },
  { id: 'flames',   label: 'Llamas' },
  { id: 'orbit',    label: 'Órbita' },
  { id: 'arcane',   label: 'Arcano' },
  { id: 'stars',    label: 'Estrellas' },
  { id: 'void',     label: 'Sombra / Void' },
  { id: 'confetti', label: 'Confeti / Pop' },
];

const PLAYER_AVATAR_HEADS_SVG = {
  // --- COMUNES (10) ---
  meeple: `
    <circle cx="32" cy="21.5" r="11" fill="currentColor"/>
    <path d="M26 15.2a8 8 0 0 1 8-2.6" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity="0.28"/>
  `,
  pirate: `
    <circle cx="32" cy="24" r="10" fill="currentColor"/>
    <path d="M10 19.5c5.5-10.2 14-14 22-14s16.5 3.8 22 14c-7-2.6-14.2-3.6-22-3.6s-15 1-22 3.6Z" fill="#232836" stroke="#D9B36C" stroke-width="1.35" stroke-linejoin="round"/>
    <circle cx="32" cy="11.5" r="2.3" fill="#F8FAFC"/>
    <path d="M29 14 35 9M35 14 29 9" stroke="#F8FAFC" stroke-width="1.25" stroke-linecap="round"/>
    <line x1="22.2" y1="20.6" x2="41.8" y2="24.6" stroke="#181B22" stroke-width="2"/>
    <rect x="33" y="20" width="6.4" height="5.4" rx="2.1" fill="#181B22" stroke="#D9B36C" stroke-width="1.05"/>
  `,
  mermaid: `
    <path d="M19.5 24c0-9 5-14 12.5-14s12.5 5 12.5 14c1 6 3 10 5 13H14.5c2-3 4-7 5-13Z" fill="#0EA5E9" opacity="0.9"/>
    <circle cx="32" cy="23.2" r="9.8" fill="currentColor"/>
    <path d="M23.5 15.8l2.5-6.2 3.2 4.2L32 7.5l2.8 6.3 3.2-4.2 2.5 6.2Z" fill="#FB7185" stroke="#FDE68A" stroke-width="1.1" stroke-linejoin="round"/>
    <circle cx="32" cy="13.5" r="1.8" fill="#FEF08A"/>
    <circle cx="26.5" cy="14.5" r="1.2" fill="#E0F2FE"/>
    <circle cx="37.5" cy="14.5" r="1.2" fill="#E0F2FE"/>
  `,
  knight: `
    <path d="M28 4.2c5.5-.5 10.5 2 11.5 6.8H24.5c-.5-3.4 1-6.5 3.5-6.8Z" fill="#DC2626"/>
    <path d="M20.5 20.5c0-6.8 5.2-11.2 11.5-11.2S43.5 13.7 43.5 20.5v7.2c0 3.6-5.2 6.5-11.5 6.5s-11.5-2.9-11.5-6.5v-7.2Z" fill="#94A3B8" stroke="#E2E8F0" stroke-width="1.1"/>
    <rect x="23" y="20.2" width="18" height="3.6" rx="1.2" fill="#0F172A"/>
    <path d="M32 14.5v16.5M26.5 27.5h11" stroke="#F59E0B" stroke-width="1.5" stroke-linecap="round"/>
  `,
  wizard: `
    <circle cx="32" cy="24.5" r="9.8" fill="currentColor"/>
    <ellipse cx="32" cy="19.5" rx="19" ry="3.8" fill="#1E3A8A" stroke="#FBBF24" stroke-width="1.1"/>
    <path d="M21 19 34 3 43 19Z" fill="#1E3A8A" stroke="#FBBF24" stroke-width="1" stroke-linejoin="round"/>
    <path d="M22.2 18.2h19.6" stroke="#FBBF24" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M33 9.5l.8 1.9 2 .3-1.5 1.3.4 2-1.7-1-1.7 1 .4-2-1.5-1.3 2-.3.8-1.9Z" fill="#FDE047"/>
  `,
  monarch: `
    <circle cx="32" cy="24" r="10.2" fill="currentColor"/>
    <path d="M20.5 16.5 23 6.2 28.2 11.2 32 4.8 35.8 11.2 41 6.2 43.5 16.5Z" fill="#F59E0B" stroke="#FEF08A" stroke-width="1.1" stroke-linejoin="round"/>
    <rect x="20.5" y="14.5" width="23" height="3.4" rx="1.2" fill="#D97706"/>
    <circle cx="32" cy="13.5" r="1.9" fill="#E11D48"/>
    <circle cx="25.8" cy="14.2" r="1.3" fill="#38BDF8"/>
    <circle cx="38.2" cy="14.2" r="1.3" fill="#38BDF8"/>
  `,
  detective: `
    <circle cx="32" cy="24.2" r="10" fill="currentColor"/>
    <ellipse cx="32" cy="16.2" rx="17.5" ry="3.4" fill="#57534E"/>
    <path d="M21.2 15.8 23.8 7.5c2.8-1.2 13.6-1.2 16.4 0l2.6 8.3Z" fill="#78716C"/>
    <path d="M22 14.2h20" stroke="#1C1917" stroke-width="2.4"/>
    <circle cx="36.5" cy="23.5" r="3.6" fill="#E0F2FE" fill-opacity="0.28" stroke="#F59E0B" stroke-width="1.7"/>
    <line x1="39.8" y1="26" x2="41.8" y2="34" stroke="#F59E0B" stroke-width="1.2" stroke-dasharray="1.8 1.5"/>
  `,
  ninja: `
    <circle cx="32" cy="22.2" r="11" fill="#232836" stroke="#64748B" stroke-width="1.1"/>
    <rect x="23" y="18.2" width="18" height="5.6" rx="2.6" fill="currentColor"/>
    <path d="M21 15.4h22" stroke="#DC2626" stroke-width="2.8"/>
    <path d="M43 15l7.2-2.4M43 16.8l6.4 2.6" stroke="#DC2626" stroke-width="2.3" stroke-linecap="round"/>
  `,
  samurai: `
    <circle cx="32" cy="24.2" r="9.8" fill="currentColor"/>
    <path d="M16.5 22.5c0-8.2 6.5-13 15.5-13s15.5 4.8 15.5 13l3 4.8H13.5Z" fill="#232836" stroke="#94A3B8" stroke-width="1.15" stroke-linejoin="round"/>
    <path d="M19.5 10.5 32 16 44.5 10.5 32 13Z" fill="#FBBF24" stroke="#FEF08A" stroke-width="1" stroke-linejoin="round"/>
    <circle cx="32" cy="13.5" r="2.3" fill="#DC2626"/>
  `,
  vampire: `
    <circle cx="32" cy="23.2" r="10.2" fill="currentColor"/>
    <path d="M21 22C21 12.8 25.8 9.2 32 9.2S43 12.8 43 22c-3-4.6-6.8-6.2-11-2.2-4.2-4-8-2.4-11 2.2Z" fill="#232836" stroke="#64748B" stroke-width="1.1"/>
    <circle cx="28" cy="23" r="1.4" fill="#EF4444"/>
    <circle cx="36" cy="23" r="1.4" fill="#EF4444"/>
    <path d="M29 28.6l1.1 2.6 1.1-2.6M32.8 28.6l1.1 2.6 1.1-2.6" fill="#FFFFFF"/>
  `,

  // --- MÚSICA (10) ---
  newjeans: `
    <path d="M25.5 17C22 10 20 3.2 23.5 2.4c3.2-.7 6.2 5.2 6.8 13.2Z" fill="#F8FAFC" stroke="#60A5FA" stroke-width="1.2"/>
    <path d="M25.2 13.5c-1.8-4.5-2.2-8.2-.8-8.6 1.2-.3 2.8 3 3.4 8Z" fill="#BFDBFE"/>
    <path d="M38.5 17C42 10 44 3.2 40.5 2.4c-3.2-.7-6.2 5.2-6.8 13.2Z" fill="#F8FAFC" stroke="#60A5FA" stroke-width="1.2"/>
    <path d="M38.8 13.5c1.8-4.5 2.2-8.2.8-8.6-1.2-.3-2.8 3-3.4 8Z" fill="#BFDBFE"/>
    <circle cx="32" cy="24" r="10.2" fill="currentColor"/>
    <path d="M21.2 22.5c0-6.8 4.8-10.5 10.8-10.5s10.8 3.7 10.8 10.5c-3.4-2.8-7-4-10.8-4s-7.4 1.2-10.8 4Z" fill="#F8FAFC"/>
    <path d="M32 14.8l-3.6-2.2v4.4Z M32 14.8l3.6-2.2v4.4Z" fill="#3B82F6"/>
    <circle cx="32" cy="14.8" r="1.4" fill="#60A5FA"/>
  `,
  bts: `
    <circle cx="32" cy="23.5" r="10" fill="currentColor"/>
    <!-- Cabello K-pop sedoso con raya media y reflejo violeta visible sobre oscuro -->
    <path d="M19.8 23.5c0-8.6 5.2-13.5 12.2-13.5s12.2 4.9 12.2 13.5c-2.6-4.5-6.2-7.2-11.2-4.8l-1 1.6-1-1.6c-5-2.4-8.6.3-11.2 4.8Z" fill="#2E2A5E" stroke="#818CF8" stroke-width="1.15" stroke-linejoin="round"/>
    <path d="M24 14.2q4-2.4 7.2-.6M40 14.2q-4-2.4-7.2-.6" fill="none" stroke="#C4B5FD" stroke-width="1.2" stroke-linecap="round" opacity="0.72"/>
    <!-- Micro de escenario + arete cruzado plata -->
    <path d="M41.8 24.5c2.2 3.2-.8 6.4-6.4 7" fill="none" stroke="#E2E8F0" stroke-width="1.7" stroke-linecap="round"/>
    <circle cx="34.5" cy="31.5" r="1.9" fill="#A855F7" stroke="#FFFFFF" stroke-width="0.9"/>
    <path d="M20.6 25.5v4.5M19 27.5h3.2" stroke="#E2E8F0" stroke-width="1.2" stroke-linecap="round"/>
  `,
  weeknd: `
    <!-- Afro corto texturizado con halo charcoal visible + gafas doradas After Hours + venda nasal -->
    <path d="M19.5 22.2c-1.8-6.8 3.2-13 12.5-13s14.3 6.2 12.5 13c-2.6-3.8-6.8-5.4-12.5-5.4s-9.9 1.6-12.5 5.4Z" fill="#262936" stroke="#64748B" stroke-width="1.15"/>
    <circle cx="32" cy="24.2" r="9.8" fill="currentColor"/>
    <rect x="22.8" y="19.6" width="8.2" height="5.4" rx="1.6" fill="#0F172A" stroke="#FBBF24" stroke-width="1.35"/>
    <rect x="33" y="19.6" width="8.2" height="5.4" rx="1.6" fill="#0F172A" stroke="#FBBF24" stroke-width="1.35"/>
    <line x1="31" y1="21.6" x2="33" y2="21.6" stroke="#FBBF24" stroke-width="1.4"/>
    <rect x="28.4" y="25.8" width="7.2" height="2.8" rx="1" fill="#F8FAFC"/>
  `,
  daftpunk: `
    <path d="M20.5 21.5c0-7.8 5-12.5 11.5-12.5s11.5 4.7 11.5 12.5v3.5c0 5-5 8.8-11.5 8.8s-11.5-3.8-11.5-8.8v-3.5Z" fill="#F59E0B" stroke="#FEF08A" stroke-width="1.2"/>
    <rect x="23" y="15.2" width="18" height="12.5" rx="6.2" fill="#090D16" stroke="#FDE68A" stroke-width="1"/>
    <path d="M25.5 18.8c1.8-1.5 4.5-2 7.5-1.2" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" opacity="0.45"/>
    <line x1="25.2" y1="23.2" x2="28.8" y2="23.2" stroke="#EF4444" stroke-width="1.5" stroke-linecap="round"/>
    <line x1="30.2" y1="23.2" x2="33.8" y2="23.2" stroke="#34D399" stroke-width="1.5" stroke-linecap="round"/>
    <line x1="35.2" y1="23.2" x2="38.8" y2="23.2" stroke="#38BDF8" stroke-width="1.5" stroke-linecap="round"/>
  `,
  daftpunk_silver: `
    <path d="M20.5 20.5c0-7.5 5-11.8 11.5-11.8s11.5 4.3 11.5 11.8v5.8c0 4.2-5 7.4-11.5 7.4s-11.5-3.2-11.5-7.4v-5.8Z" fill="#CBD5E1" stroke="#F8FAFC" stroke-width="1.2"/>
    <rect x="22.2" y="17.2" width="19.6" height="6.2" rx="2.6" fill="#090D16" stroke="#94A3B8" stroke-width="1"/>
    <line x1="25.5" y1="20.3" x2="38.5" y2="20.3" stroke="#EF4444" stroke-width="1.8" stroke-dasharray="2.6 1.8" stroke-linecap="round"/>
    <rect x="27.5" y="27.5" width="9" height="2.4" rx="1" fill="#475569"/>
  `,
  michael: `
    <!-- Fedora inclinado carbón con contorno nítido + cinta blanca + mechón rizado + gafas aviador -->
    <circle cx="32" cy="24.6" r="9.8" fill="currentColor"/>
    <g transform="rotate(-8 32 16)">
      <ellipse cx="32" cy="17.2" rx="19" ry="3.4" fill="#232836" stroke="#94A3B8" stroke-width="1.1"/>
      <path d="M20.8 17 23.4 7.5c3-1.4 14.2-1.4 17.2 0l2.6 9.5Z" fill="#232836" stroke="#94A3B8" stroke-width="1.1" stroke-linejoin="round"/>
      <path d="M21.8 14.6h20.4" stroke="#F8FAFC" stroke-width="2.6"/>
    </g>
    <path d="M24 21.8h7.2l-.6 4.2c-1.8 1-4.8 1-6.2-.6Z M40 21.8h-7.2l.6 4.2c1.8 1 4.8 1 6.2-.6Z" fill="#0F172A" stroke="#CBD5E1" stroke-width="1"/>
    <path d="M35.2 16.8c2.2 3.4.6 7-2.2 8.4" fill="none" stroke="#18181B" stroke-width="2.2" stroke-linecap="round"/>
  `,
  freddie: `
    <circle cx="32" cy="23.2" r="10.2" fill="currentColor"/>
    <path d="M21 21.5c0-7.2 4.8-11 11-11s11 3.8 11 11c-2.6-3.8-6-5-11-5s-8.4 1.2-11 5Z" fill="#232836" stroke="#64748B" stroke-width="1.1"/>
    <path d="M23.2 19.6h7.4l-.8 4.8c-1.8 1-5 1-6.6-.8Z M40.8 19.6h-7.4l.8 4.8c1.8 1 5 1 6.6-.8Z" fill="#0F172A" stroke="#FBBF24" stroke-width="1.25"/>
    <line x1="30.6" y1="20.8" x2="33.4" y2="20.8" stroke="#FBBF24" stroke-width="1.3"/>
    <path d="M26 28.8q6-3 12 0-6 2.2-12 0Z" fill="#18181B" stroke="#475569" stroke-width="0.6"/>
  `,
  billie: `
    <!-- Melena larga negra con icónicas raíces verde neón eléctrico en la coronilla + gafas streetwear -->
    <path d="M18.2 24.5c0-9.2 5.4-14.8 13.8-14.8s13.8 5.6 13.8 14.8l1.2 11.5h-5.8V25.5c0-4.2-3.2-7.8-9.2-7.8s-9.2 3.6-9.2 7.8V36H17Z" fill="#1F2430" stroke="#475569" stroke-width="0.95" stroke-linejoin="round"/>
    <circle cx="32" cy="24.2" r="9.6" fill="currentColor"/>
    <!-- Raíces verde neón icónicas en el nacimiento superior y raya media -->
    <path d="M21 19.5c1.6-6.2 5.4-9.8 11-9.8s9.4 3.6 11 9.8c-2.6-2.4-6-3.8-11-3.8s-8.4 1.4-11 3.8Z" fill="#84CC16" stroke="#BEF264" stroke-width="0.8"/>
    <line x1="32" y1="9.8" x2="32" y2="16.2" stroke="#1F2430" stroke-width="1.3"/>
    <rect x="23.5" y="21.5" width="7.4" height="4.2" rx="2" fill="#0F172A" stroke="#84CC16" stroke-width="1.15"/>
    <rect x="33.1" y="21.5" width="7.4" height="4.2" rx="2" fill="#0F172A" stroke="#84CC16" stroke-width="1.15"/>
    <line x1="30.9" y1="23.4" x2="33.1" y2="23.4" stroke="#84CC16" stroke-width="1.15"/>
  `,
  badbunny: `
    <circle cx="32" cy="24.2" r="9.8" fill="currentColor"/>
    <path d="M16.5 18.8c3.2-2.6 8.5-3.6 15.5-3.6s12.3 1 15.5 3.6c-4 1.6-9.2 2.2-15.5 2.2s-11.5-.6-15.5-2.2Z" fill="#FEF3C7"/>
    <path d="M21.5 17 23.2 9.2c3-1.4 14.6-1.4 17.6 0l1.7 7.8Z" fill="#FDE68A"/>
    <rect x="23" y="20.8" width="7.8" height="4.8" rx="2.4" fill="#0F172A" stroke="#FFFFFF" stroke-width="1.8"/>
    <rect x="33.2" y="20.8" width="7.8" height="4.8" rx="2.4" fill="#0F172A" stroke="#FFFFFF" stroke-width="1.8"/>
    <line x1="30.8" y1="23.2" x2="33.2" y2="23.2" stroke="#FFFFFF" stroke-width="1.6"/>
  `,
  dj: `
    <circle cx="32" cy="23" r="10.2" fill="currentColor"/>
    <path d="M18.5 24c0-9.5 6-14.5 13.5-14.5S45.5 14.5 45.5 24" fill="none" stroke="#18181B" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M23.5 12.2c4.5-2.2 12.5-2.2 17 0" fill="none" stroke="#F59E0B" stroke-width="2" stroke-linecap="round"/>
    <rect x="16" y="19.2" width="5.2" height="10.2" rx="2.6" fill="#18181B" stroke="#F59E0B" stroke-width="1.3"/>
    <rect x="42.8" y="19.2" width="5.2" height="10.2" rx="2.6" fill="#18181B" stroke="#F59E0B" stroke-width="1.3"/>
    <rect x="23.2" y="20.2" width="17.6" height="4.4" rx="2.2" fill="#0F172A" stroke="#38BDF8" stroke-width="1.1"/>
  `,

  // --- JOJO'S (6) ---
  jotaro: `
    <circle cx="32" cy="24.2" r="10" fill="currentColor"/>
    <!-- Gorra gakuran negra de Jotaro con borde nítido, visera angular, 2 placas oro y parte trasera rasgada -->
    <path d="M19.5 17.8V8.8c0-1.6 1.5-2.6 3.5-2.6h18c2 0 3.5 1 3.5 2.6v4.6l5 2.2-3.6 2.8-3-1.4Z" fill="#232836" stroke="#64748B" stroke-width="1.15" stroke-linejoin="round"/>
    <path d="M13.5 17.8h24.2c1.6 0 2.6 1.1 2.2 2.4l-25 .5c-1.8-.4-2.4-1.7-1.4-2.9Z" fill="#181C26" stroke="#64748B" stroke-width="0.95"/>
    <rect x="24" y="10.2" width="5.4" height="4.6" rx="1" fill="#FBBF24"/>
    <circle cx="33.4" cy="12.5" r="2.3" fill="#FBBF24"/>
    <line x1="20.5" y1="16.4" x2="43.5" y2="16.4" stroke="#FBBF24" stroke-width="1.2"/>
  `,
  dio: `
    <circle cx="32" cy="24" r="10" fill="currentColor"/>
    <path d="M18.5 20.5 21.5 7.5 27.2 12 32 4.5 36.8 12 42.5 7.5 45.5 20.5c-3.5-3.8-8-5.5-13.5-5.5s-10 1.7-13.5 5.5Z" fill="#FACC15"/>
    <path d="M21.8 17.2h20.4" stroke="#16A34A" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M32 21.2c-2.6-2.4-4-4.2-2.6-5.6 1.1-1 2.6-.1 2.6 1 0-1.1 1.5-2 2.6-1 1.4 1.4 0 3.2-2.6 5.6Z" fill="#16A34A" stroke="#FDE047" stroke-width="0.9"/>
  `,
  giorno: `
    <circle cx="32" cy="24.2" r="10" fill="currentColor"/>
    <circle cx="24.2" cy="13.5" r="5.2" fill="#FACC15" stroke="#B45309" stroke-width="1.2"/>
    <circle cx="32" cy="11.2" r="5.5" fill="#FACC15" stroke="#B45309" stroke-width="1.2"/>
    <circle cx="39.8" cy="13.5" r="5.2" fill="#FACC15" stroke="#B45309" stroke-width="1.2"/>
    <circle cx="24.2" cy="13.5" r="2.1" fill="#A16207"/>
    <circle cx="32" cy="11.2" r="2.2" fill="#A16207"/>
    <circle cx="39.8" cy="13.5" r="2.1" fill="#A16207"/>
  `,
  josuke: `
    <circle cx="32" cy="25.2" r="9.6" fill="currentColor"/>
    <path d="M19.8 22.2c-3.2-6.8-1.4-15.2 6-17.8 6.4-2.2 16-1.4 19.4 3.4 2.2 3.2 1.2 9.4-2.6 13.4-3.6-3.4-7.2-4.6-10.6-4.6-4.6 0-8.8 1.8-12.2 5.6Z" fill="#1E293B" stroke="#60A5FA" stroke-width="1.35"/>
    <path d="M25.2 8.2q7.2-2.4 14 .6M24.2 12.2q7.5-2 14.5.4" fill="none" stroke="#93C5FD" stroke-width="1.4" stroke-linecap="round" opacity="0.72"/>
  `,
  jolyne: `
    <circle cx="21" cy="12.2" r="5.6" fill="#232836" stroke="#84CC16" stroke-width="1.6"/>
    <circle cx="43" cy="12.2" r="5.6" fill="#232836" stroke="#84CC16" stroke-width="1.6"/>
    <circle cx="32" cy="24.2" r="10" fill="currentColor"/>
    <path d="M21.2 22.5c0-7 4.8-10.6 10.8-10.6s10.8 3.6 10.8 10.6c-3-3.8-6.6-5.2-10.8-5.2s-7.8 1.4-10.8 5.2Z" fill="#232836" stroke="#64748B" stroke-width="1"/>
    <path d="M21.8 18.8q10.2-4.4 20.4 0" fill="none" stroke="#84CC16" stroke-width="2.6" stroke-linecap="round"/>
  `,
  stone_mask: `
    <path d="M21 15.5c0-6.5 4.8-10.2 11-10.2S43 9 43 15.5v8.8c0 6.2-4.8 10.4-11 10.4S21 30.5 21 24.3v-8.8Z" fill="#94A3B8" stroke="#E2E8F0" stroke-width="1.1"/>
    <path d="M24.2 19 30 21 24.2 22.4Z M39.8 19 34 21 39.8 22.4Z" fill="#0F172A"/>
    <polygon points="32,8.5 34.8,12.5 32,16.5 29.2,12.5" fill="#DC2626" stroke="#FCA5A5" stroke-width="0.9"/>
    <path d="M25.5 27.5l2.2 3 2.1-2.2 2.2 2.6 2.2-2.6 2.1 2.2 2.2-3" fill="none" stroke="#334155" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
  `,

  // --- ONE PIECE (8) ---
  luffy: `
    <circle cx="32" cy="24.8" r="9.6" fill="currentColor"/>
    <ellipse cx="32" cy="17.2" rx="20" ry="4.5" fill="#FACC15" stroke="#B45309" stroke-width="1.15"/>
    <path d="M20.2 16.8C20.8 8.8 25.8 5.6 32 5.6s11.2 3.2 11.8 11.2Z" fill="#FACC15" stroke="#B45309" stroke-width="1.1"/>
    <path d="M20.8 15.2q11.2 2.4 22.4 0" stroke="#DC2626" stroke-width="3.8" stroke-linecap="round"/>
    <path d="M25.5 26.8h4.2" stroke="#18181B" stroke-width="1.2" stroke-linecap="round" opacity="0.68"/>
  `,
  zoro: `
    <circle cx="32" cy="23.5" r="10.2" fill="currentColor"/>
    <path d="M21.5 20.5c0-6.8 4.6-10.2 10.5-10.2s10.5 3.4 10.5 10.2q-10.5-2.6-21 0Z" fill="#14532D" stroke="#22C55E" stroke-width="0.9"/>
    <path d="M42.2 16.5l6.8-2.4M42.2 19l6 2" stroke="#14532D" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="20.4" cy="25.5" r="1.2" fill="#FBBF24"/><circle cx="20.4" cy="28.3" r="1.2" fill="#FBBF24"/><circle cx="20.4" cy="31.1" r="1.2" fill="#FBBF24"/>
  `,
  law: `
    <circle cx="32" cy="25.5" r="9.4" fill="currentColor"/>
    <!-- Gorro blanco esponjoso de Law con ala suave y manchas orgánicas -->
    <ellipse cx="32" cy="18.2" rx="15.8" ry="4.4" fill="#E2E8F0"/>
    <path d="M18.2 17.8C18.2 9.2 24.4 5.4 32 5.4s13.8 3.8 13.8 12.4Z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.1"/>
    <ellipse cx="24.5" cy="12" rx="2.6" ry="1.9" transform="rotate(-18 24.5 12)" fill="#18181B"/>
    <ellipse cx="33.5" cy="9.5" rx="2.8" ry="1.8" transform="rotate(14 33.5 9.5)" fill="#18181B"/>
    <ellipse cx="40.5" cy="14" rx="2.2" ry="1.6" transform="rotate(-10 40.5 14)" fill="#18181B"/>
    <ellipse cx="29" cy="16.2" rx="2.5" ry="1.6" fill="#18181B"/>
    <path d="M29.8 32.5 32 34.4 34.2 32.5" fill="none" stroke="#18181B" stroke-width="1.6" stroke-linecap="round"/>
  `,
  ace: `
    <circle cx="32" cy="24.8" r="9.6" fill="currentColor"/>
    <!-- Sombrero vaquero naranja de Ace (alas curvadas + banda azul con 2 chapas pequeñas, NO ojos!) -->
    <path d="M11 16.5c4.5 2.8 12 4 21 4s16.5-1.2 21-4c-4.5 4.2-12 5.6-21 5.6s-16.5-1.4-21-5.6Z" fill="#C2410C"/>
    <path d="M19.8 17.8c1-7.8 4.8-11.2 12.2-11.2s11.2 3.4 12.2 11.2Z" fill="#F97316" stroke="#EA580C" stroke-width="1"/>
    <path d="M20.4 16.2q11.6 1.8 23.2 0" stroke="#2563EB" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="28.2" cy="15.4" r="2.2" fill="#EF4444" stroke="#FEF08A" stroke-width="0.8"/>
    <circle cx="35.8" cy="15.4" r="2.2" fill="#EF4444" stroke="#FEF08A" stroke-width="0.8"/>
    <path d="M27.3 15.6q.9.9 1.8 0M34.9 16q.9-.9 1.8 0" fill="none" stroke="#18181B" stroke-width="0.8" stroke-linecap="round"/>
  `,
  chopper: `
    <path d="M18 15.2 12.5 7.5M15.2 11.2l-4 1.6M17.8 13.8l-1.4-6M46 15.2 51.5 7.5M48.8 11.2l4 1.6M46.2 13.8l1.4-6" stroke="#B45309" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="32" cy="25.8" r="9.2" fill="currentColor"/>
    <ellipse cx="32" cy="18.2" rx="16.8" ry="3.5" fill="#DB2777"/>
    <rect x="20.8" y="5.8" width="22.4" height="12.6" rx="4.8" fill="#F472B6" stroke="#FBCFE8" stroke-width="0.9"/>
    <path d="M28.8 9.6l6.4 5.2M35.2 9.6l-6.4 5.2" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
    <ellipse cx="32" cy="26.2" rx="2.3" ry="1.5" fill="#38BDF8"/>
  `,
  sanji: `
    <circle cx="32" cy="23.8" r="10" fill="currentColor"/>
    <!-- Flequillo rubio largo cubriendo un ojo (silueta anime elegante) + cigarro fino -->
    <path d="M20.5 22.8C20.5 13.8 25.5 9.8 32 9.8s11.5 4 11.5 13c-1.5-4.2-4.2-6-7.6-6.2L25 27.8c-3-1.4-4.5-3.2-4.5-5Z" fill="#FACC15" stroke="#CA8A04" stroke-width="0.9" stroke-linejoin="round"/>
    <path d="M35.8 29.8l8.2 1.8" stroke="#F8FAFC" stroke-width="1.9" stroke-linecap="round"/>
    <circle cx="44.2" cy="31.7" r="1.2" fill="#F97316"/>
    <path d="M46 29.2c1.4-1.4.4-3.2 1.8-4.4" fill="none" stroke="#CBD5E1" stroke-width="1.1" stroke-linecap="round" opacity="0.65"/>
  `,
  shanks: `
    <circle cx="32" cy="23.8" r="10" fill="currentColor"/>
    <!-- Pelo carmesí al viento con raya lateral + 3 cicatrices diagonales sobre el ojo izquierdo -->
    <path d="M19.2 23.5c-.5-8.5 5-13.8 12.8-13.8s13.3 5.3 12.8 13.8l-3-4.2-4.2 1.8-5.6-3.8-5.6 3.8-4.2-1.8Z" fill="#DC2626" stroke="#991B1B" stroke-width="0.9" stroke-linejoin="round"/>
    <path d="M34 19.6l2.4 7.8M36.6 19.2l2.4 7.8M39.2 19.8l2 6.8" stroke="#7F1D1D" stroke-width="1.45" stroke-linecap="round"/>
  `,
  nami: `
    <!-- Melena naranja ondulada + gafas de sol celestes en la frente (ya NO parece un cono!) -->
    <path d="M19.2 24.5c0-9.2 5.2-14.5 12.8-14.5s12.8 5.3 12.8 14.5c1.6 4.8 1 9.5-1.4 12.2h-22.8c-2.4-2.7-3-7.4-1.4-12.2Z" fill="#F97316" stroke="#EA580C" stroke-width="0.9"/>
    <circle cx="32" cy="24.2" r="9.6" fill="currentColor"/>
    <path d="M22 22c1.6-4.8 5.2-7 10-7s8.4 2.2 10 7c-2.6-2.2-6-3.4-10-3.4s-7.4 1.2-10 3.4Z" fill="#EA580C"/>
    <rect x="23.5" y="13.5" width="7.2" height="4.4" rx="2.1" fill="#0284C7" stroke="#F8FAFC" stroke-width="1.2"/>
    <rect x="33.3" y="13.5" width="7.2" height="4.4" rx="2.1" fill="#0284C7" stroke="#F8FAFC" stroke-width="1.2"/>
    <line x1="30.7" y1="15.5" x2="33.3" y2="15.5" stroke="#F8FAFC" stroke-width="1.2"/>
  `,

  // --- ANIME (10) ---
  aot: `
    <!-- Capucha verde Legión con caída puntiaguda y sombra de capucha -->
    <path d="M16.5 25.5c0-10.5 6.8-17 15.5-17s15.5 6.5 15.5 17l-3.2 11H19.7Z" fill="#14532D" stroke="#22C55E" stroke-width="1.15" stroke-linejoin="round"/>
    <path d="M20.5 25c0-6.8 5-11.5 11.5-11.5S43.5 18.2 43.5 25c0 5.5-5 9.2-11.5 9.2S20.5 30.5 20.5 25Z" fill="currentColor"/>
    <path d="M21 21.5c2.8-4.5 6.5-6.5 11-6.5s8.2 2 11 6.5c-3.5-2.2-7.2-3-11-3s-7.5.8-11 3Z" fill="#052E16" opacity="0.72"/>
  `,
  goku: `
    <circle cx="32" cy="25.2" r="9.4" fill="currentColor"/>
    <!-- Pelo Super Saiyajin asimétrico auténtico (grandes mechones barridos arriba + 2 flequillos en frente) -->
    <path d="M19 22.8 12.2 14.5 21 14 17.2 5.2 26.8 10.6 32.5 2.4 37 10.2 46.8 5.5 43.2 13.8 51.8 14.5 44.5 22.8 41.2 19.5c-2.4-2.2-5.4-3.4-9.2-3.4s-6.8 1.2-9.2 3.4Z" fill="#FACC15" stroke="#CA8A04" stroke-width="0.95" stroke-linejoin="round"/>
    <!-- Dos mechones característicos cayendo sobre la frente -->
    <path d="M26.5 16.2 28.5 23.2 31.2 17Z M37.5 16.2 35.5 22.8 32.8 17Z" fill="#FDE047" stroke="#CA8A04" stroke-width="0.7" stroke-linejoin="round"/>
    <!-- Destellos cian de mirada SSJ -->
    <path d="M25.5 23.2h4.4M34.1 23.2h4.4" stroke="#2DD4BF" stroke-width="2" stroke-linecap="round"/>
  `,
  naruto: `
    <circle cx="32" cy="24.8" r="9.6" fill="currentColor"/>
    <!-- Cabello rubio despeinado envolviendo ambos lados y hacia afuera (no corona rígida) -->
    <path d="M18.2 22.5 13 17.2 19.2 15.8 16.5 9.2 24.2 11.4 28.8 5 33.8 10.2 40 5.6 41.8 11.6 48.2 9.8 45.2 16 50.8 17.5 45.2 22.5Z" fill="#FACC15" stroke="#CA8A04" stroke-width="0.9" stroke-linejoin="round"/>
    <!-- Cintas flotantes de la banda Konoha detrás de la cabeza -->
    <path d="M43 17.8l7.5-2.2M43 19.8l6.8 2.4" stroke="#1E3A8A" stroke-width="2.4" stroke-linecap="round"/>
    <!-- Banda frontal azul marino + placa metálica de Konoha -->
    <path d="M20.6 17.5q11.4-2.6 22.8 0v4.8q-11.4-2.2-22.8 0Z" fill="#1E3A8A"/>
    <rect x="25.5" y="16.8" width="13" height="4.4" rx="1.1" fill="#E2E8F0" stroke="#64748B" stroke-width="0.7"/>
    <path d="M30.4 19c0-.9.8-1.4 1.7-1.4s1.7.6 1.7 1.4-.7 1.3-1.5 1.3" fill="none" stroke="#0F172A" stroke-width="1.3" stroke-linecap="round"/>
    <!-- Bigotes característicos -->
    <path d="M23.6 25.8h2.8M23.4 27.6h3M24 29.4h2.4M37.6 25.8h2.8M37.6 27.6h3M37.6 29.4h2.4" stroke="#18181B" stroke-width="1.05" stroke-linecap="round" opacity="0.62"/>
  `,
  gojo: `
    <circle cx="32" cy="24.2" r="10" fill="currentColor"/>
    <path d="M18.5 19.5 21.5 9.5 25.5 12.2 28.5 4.8 33 10.5 37.8 5.5 40 12.2 44.2 10 45.5 19.5Z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="0.9" stroke-linejoin="round"/>
    <rect x="20.4" y="18.2" width="23.2" height="7.6" rx="2.8" fill="#181C26" stroke="#64748B" stroke-width="1.2"/>
  `,
  tanjiro: `
    <circle cx="32" cy="24.2" r="10" fill="currentColor"/>
    <!-- Pelo borgoña en puntas + marca de llama en frente izquierda + pendientes Hanafuda -->
    <path d="M18.8 21.2 20.8 12.5 24.5 14.5 28 7.8 32.5 12 37.2 8.2 40 14.2 43.8 12.8 45.2 21.2c-3.2-3.6-7.6-5.2-13.2-5.2s-10 1.6-13.2 5.2Z" fill="#881337" stroke="#E11D48" stroke-width="0.85" stroke-linejoin="round"/>
    <path d="M24.5 18.8l1.6-1.6 1.4 2.2 1.4-1.2" fill="none" stroke="#FB7185" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="18.2" y="25.2" width="4.4" height="7.6" rx="0.9" fill="#F8FAFC"/>
    <circle cx="20.4" cy="27.6" r="1.4" fill="#DC2626"/>
    <rect x="41.4" y="25.2" width="4.4" height="7.6" rx="0.9" fill="#F8FAFC"/>
    <circle cx="43.6" cy="27.6" r="1.4" fill="#DC2626"/>
  `,
  saitama: `
    <circle cx="32" cy="21.8" r="11.4" fill="currentColor"/>
    <path d="M25 14.5q3.6-2.8 7.8-1.6" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.88"/>
    <circle cx="36.2" cy="14.5" r="1.2" fill="#FFFFFF" opacity="0.85"/>
  `,
  pikachu: `
    <path d="M22.5 16.5 15 3.5l10.2 8Z" fill="#FACC15"/>
    <path d="M15 3.5l5.4 4.2-2.6 2.2Z" fill="#18181B"/>
    <path d="M41.5 16.5 49 3.5l-10.2 8Z" fill="#FACC15"/>
    <path d="M49 3.5l-5.4 4.2 2.6 2.2Z" fill="#18181B"/>
    <circle cx="32" cy="23.5" r="10.4" fill="currentColor"/>
    <circle cx="24.5" cy="26.2" r="2.4" fill="#EF4444"/>
    <circle cx="39.5" cy="26.2" r="2.4" fill="#EF4444"/>
  `,
  ichigo: `
    <!-- Pelo naranja en puntas de Ichigo + media máscara Hollow blanca con rayas carmesí -->
    <circle cx="32" cy="24.2" r="10" fill="currentColor"/>
    <path d="M32 14.2c5.5 0 10 4.5 10 10s-4.5 10-10 10Z" fill="#F8FAFC"/>
    <path d="M19 20.5 21.5 11.5 25.5 14 29 7.2 33 12 37.5 7.8 40 13.8 44 12 45 20.5c-3.2-3.4-7.4-4.8-13-4.8s-9.8 1.4-13 4.8Z" fill="#F97316" stroke="#C2410C" stroke-width="0.85" stroke-linejoin="round"/>
    <path d="M34.2 21.6l5.4-1.4-1.8 3.4Z" fill="#0F172A"/>
    <circle cx="37" cy="22" r="1" fill="#FACC15"/>
    <path d="M33.2 27.2l5-1.2M33.2 30.2l4-1" stroke="#DC2626" stroke-width="1.6" stroke-linecap="round"/>
  `,
  edward: `
    <circle cx="32" cy="24.4" r="9.8" fill="currentColor"/>
    <!-- Antena ahoge dorada alta + flequillo anime partido -->
    <path d="M32 12.5c-1.5-5.5 2.5-9.2 6.8-7.4-3.2 1.2-3 4.6-2 7.2" fill="none" stroke="#FACC15" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M19.5 23.5c0-8.2 5.2-12.8 12.5-12.8s12.5 4.6 12.5 12.8l-3-3.6-4.5 1.8-5-4.4-5 4.4-4.5-1.8Z" fill="#FACC15" stroke="#CA8A04" stroke-width="0.9" stroke-linejoin="round"/>
  `,
  anya: `
    <path d="M19.2 24.2c0-8.4 5.4-13.2 12.8-13.2s12.8 4.8 12.8 13.2l2.2 8.2H17Z" fill="#F9A8D4"/>
    <circle cx="32" cy="24.6" r="9.4" fill="currentColor"/>
    <path d="M22.2 21.8c1.8-4.5 5.2-6.6 9.8-6.6s8 2.1 9.8 6.6c-2.8-2.2-6-3-9.8-3s-7 .8-9.8 3Z" fill="#F472B6"/>
    <polygon points="21,15.2 17,6.2 26.8,11.2" fill="#232836" stroke="#FBBF24" stroke-width="1.4" stroke-linejoin="round"/>
    <polygon points="43,15.2 47,6.2 37.2,11.2" fill="#232836" stroke="#FBBF24" stroke-width="1.4" stroke-linejoin="round"/>
  `,

  // --- MARVEL & DC (10) ---
  spiderman: `
    <path d="M21 20.5c0-7.2 4.8-12 11-12s11 4.8 11 12c0 6.8-4.5 12.5-11 13.5-6.5-1-11-6.7-11-13.5Z" fill="#DC2626"/>
    <path d="M32 8.8v25M21.8 18.5h20.4M24 12.5l16 14M40 12.5l-16 14" stroke="#18181B" stroke-width="0.95" opacity="0.45"/>
    <path d="M23.5 18.5c2.2 0 5.5 2.2 6.8 5.4-2.8 1-6.2-.2-6.8-5.4Z" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M40.5 18.5c-2.2 0-5.5 2.2-6.8 5.4 2.8 1 6.2-.2 6.8-5.4Z" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.6" stroke-linejoin="round"/>
  `,
  ironman: `
    <path d="M21 18c0-6.5 4.8-10.2 11-10.2S43 11.5 43 18v7.5L39 33H25l-4-7.5V18Z" fill="#DC2626"/>
    <path d="M24.2 14.2h15.6l-1.5 14.8H25.7Z" fill="#FACC15"/>
    <path d="M25.5 20.2h5.2l-1.2 2.4h-4Z M38.5 20.2h-5.2l1.2 2.4h4Z" fill="#E0F2FE"/>
    <path d="M27.8 27.6h8.4" stroke="#991B1B" stroke-width="1.5" stroke-linecap="round"/>
  `,
  batman: `
    <path d="M21 20V5.2l4.6 6.8c2-.9 4.2-1.4 6.4-1.4s4.4.5 6.4 1.4L43 5.2V20c0 7.2-4.8 13-11 13.8-6.2-.8-11-6.6-11-13.8Z" fill="#18181B" stroke="#475569" stroke-width="0.9"/>
    <path d="M24.8 19.5l5.4 1.8-4.2 1.2Z M39.2 19.5l-5.4 1.8 4.2 1.2Z" fill="#FFFFFF"/>
    <path d="M25.5 26.8c2.4 3.4 10.6 3.4 13 0v2.8c-2.6 2.8-10.4 2.8-13 0Z" fill="currentColor" opacity="0.88"/>
  `,
  deadpool: `
    <path d="M21 20.5c0-7.2 4.8-12 11-12s11 4.8 11 12c0 6.8-4.5 12.5-11 13.5-6.5-1-11-6.7-11-13.5Z" fill="#DC2626"/>
    <path d="M23.2 17.2c3.2-.5 6.2 1.5 7 5.2-.8 2.4-3.8 3.2-6.5 1.8-1.4-2.2-1.4-5-.5-7Z" fill="#18181B"/>
    <path d="M40.8 17.2c-3.2-.5-6.2 1.5-7 5.2.8 2.4 3.8 3.2 6.5 1.8 1.4-2.2 1.4-5 .5-7Z" fill="#18181B"/>
    <path d="M25.2 20.6l3.4 1.2-2.6 1.2Z M38.8 20.6l-3.4 1.2 2.6 1.2Z" fill="#FFFFFF"/>
  `,
  cap: `
    <!-- Casco azul del Capitán América con alas esculpidas pegadas a las sienes y barbiquejo plateado -->
    <circle cx="32" cy="22.8" r="10.8" fill="#1D4ED8" stroke="#60A5FA" stroke-width="1"/>
    <path d="M24 27.2q8 5.4 16 0v2.8q-8 4.4-16 0Z" fill="currentColor"/>
    <path d="M24.2 27.2q7.8 4.8 15.6 0" fill="none" stroke="#CBD5E1" stroke-width="1.5"/>
    <!-- Alas laterales estilizadas (no orejas de conejo) -->
    <path d="M21.2 19.5c-2.5-.8-4.5-2.6-5.2-4.6 1.8.2 3.8 1.4 5.4 2.8Z M21 21.8c-2.2-.2-3.8-1.2-4.6-2.4 1.6 0 3.2.4 4.6 1Z" fill="#F8FAFC"/>
    <path d="M42.8 19.5c2.5-.8 4.5-2.6 5.2-4.6-1.8.2-3.8 1.4-5.4 2.8Z M43 21.8c2.2-.2 3.8-1.2 4.6-2.4-1.6 0-3.2.4-4.6 1Z" fill="#F8FAFC"/>
    <path d="M29.4 18.4 32 12.2l2.6 6.2M30.2 16.6h3.6" fill="none" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="25.2" y="21.4" width="4.4" height="2" rx="1" fill="#FFFFFF"/>
    <rect x="34.4" y="21.4" width="4.4" height="2" rx="1" fill="#FFFFFF"/>
  `,
  wolverine: `
    <!-- Máscara clásica amarilla con aletas negras continuas, esculpidas y agresivas -->
    <path d="M21 22.8c0-7.2 4.8-12 11-12s11 4.8 11 12c0 6.2-4.8 11.2-11 11.8S21 29 21 22.8Z" fill="#FACC15" stroke="#CA8A04" stroke-width="0.95"/>
    <path d="M21.8 24.5C17 20 12 13.5 9.5 6.8c5.5 2.4 11.2 6.8 16.5 11.8l3.5 3.6-4.2 3.5Z" fill="#181C26" stroke="#64748B" stroke-width="0.95" stroke-linejoin="round"/>
    <path d="M42.2 24.5C47 20 52 13.5 54.5 6.8c-5.5 2.4-11.2 6.8-16.5 11.8l-3.5 3.6 4.2 3.5Z" fill="#181C26" stroke="#64748B" stroke-width="0.95" stroke-linejoin="round"/>
    <path d="M24.2 20.6l5.2 2-4.2 1.2Z M39.8 20.6l-5.2 2 4.2 1.2Z" fill="#FFFFFF"/>
    <path d="M25.2 27.6c2.6 3.2 11 3.2 13.6 0v2.8c-2.6 2.8-11 2.8-13.6 0Z" fill="currentColor"/>
  `,
  venom: `
    <path d="M20.5 20.5c0-7.5 5-12.2 11.5-12.2s11.5 4.7 11.5 12.2c0 7-4.8 12.8-11.5 13.8-6.7-1-11.5-6.8-11.5-13.8Z" fill="#0F172A" stroke="#475569" stroke-width="0.9"/>
    <path d="M22.5 15.8c3.8 1 6.5 3.6 7.4 7.4-3.8-.2-7.2-2.6-7.4-7.4Z M41.5 15.8c-3.8 1-6.5 3.6-7.4 7.4 3.8-.2 7.2-2.6 7.4-7.4Z" fill="#FFFFFF"/>
    <path d="M24.5 27.8l2 2.6 1.8-2.2 1.8 2.6 1.9-2.4 1.9 2.4 1.8-2.6 1.8 2.2 2-2.6" fill="none" stroke="#FFFFFF" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
  `,
  thor: `
    <!-- Cabellera rubia cayendo a los lados + yelmo plateado con alas grandes y limpias -->
    <path d="M19.5 23.5c-.5 5.5 0 10.5 2.2 13.2h20.6c2.2-2.7 2.7-7.7 2.2-13.2Z" fill="#FACC15"/>
    <circle cx="32" cy="24.5" r="9.6" fill="currentColor"/>
    <path d="M20.4 21.8c0-7.4 5-11.8 11.6-11.8s11.6 4.4 11.6 11.8Z" fill="#94A3B8" stroke="#E2E8F0" stroke-width="1.2"/>
    <path d="M20.6 19.8 9.8 7.2 14.8 18.8 11.8 22.2 21.2 22.2Z M43.4 19.8 54.2 7.2 49.2 18.8 52.2 22.2 42.8 22.2Z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="0.9" stroke-linejoin="round"/>
    <line x1="32" y1="10" x2="32" y2="21.8" stroke="#F8FAFC" stroke-width="2.1"/>
    <line x1="20.6" y1="21.4" x2="43.4" y2="21.4" stroke="#E2E8F0" stroke-width="1.8"/>
  `,
  joker: `
    <circle cx="32" cy="24.2" r="10" fill="currentColor"/>
    <path d="M18.2 22.8c-1.8-7.4 4-14.2 13.8-14.2s15.6 6.8 13.8 14.2l-3.4-4.2-4.2 2-6.2-4.4-6.2 4.4-4.2-2Z" fill="#16A34A" stroke="#4ADE80" stroke-width="0.95" stroke-linejoin="round"/>
    <path d="M24.2 26.8q7.8 6.4 15.6 0" fill="none" stroke="#DC2626" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M26.5 28.4q5.5 2.4 11 0" fill="none" stroke="#FFFFFF" stroke-width="1.2" stroke-linecap="round"/>
  `,
  blackpanther: `
    <path d="M20.8 20.5 22.8 8.2l4.4 4c1.5-.6 3.2-.9 4.8-.9s3.3.3 4.8.9l4.4-4 2 12.3c0 7-4.8 12.4-11.2 13.2-6.4-.8-11.2-6.2-11.2-13.2Z" fill="#232836" stroke="#94A3B8" stroke-width="1.2"/>
    <path d="M24.6 19.5l5.2 1.6-4 1.2Z M39.4 19.5l-5.2 1.6 4 1.2Z" fill="#F8FAFC"/>
    <path d="M27.8 13.5l4.2 2.6 4.2-2.6M25.8 27l6.2 2.4 6.2-2.4" fill="none" stroke="#C084FC" stroke-width="1.4"/>
  `,

  // --- CINE & SERIES (10) ---
  vader: `
    <path d="M22.2 16c0-6.6 4.4-10.6 9.8-10.6S41.8 9.4 41.8 16l5 13.8c-4.4 2.8-9.8 4-14.8 4s-10.4-1.2-14.8-4L22.2 16Z" fill="#1F2430" stroke="#94A3B8" stroke-width="1.25"/>
    <line x1="32" y1="5.8" x2="32" y2="17" stroke="#CBD5E1" stroke-width="1.6"/>
    <ellipse cx="27.2" cy="19.5" rx="3.4" ry="2.2" fill="#0F172A" stroke="#CBD5E1" stroke-width="1"/>
    <ellipse cx="36.8" cy="19.5" rx="3.4" ry="2.2" fill="#0F172A" stroke="#CBD5E1" stroke-width="1"/>
    <polygon points="32,22.2 26.8,29.5 37.2,29.5" fill="#111827" stroke="#E2E8F0" stroke-width="1.35" stroke-linejoin="round"/>
    <path d="M30 25.5v3.5M32 24.5v4.5M34 25.5v3.5" stroke="#E2E8F0" stroke-width="1.2"/>
  `,
  mando: `
    <line x1="43.5" y1="18" x2="43.5" y2="6.5" stroke="#94A3B8" stroke-width="1.8" stroke-linecap="round"/>
    <rect x="41.2" y="5.2" width="5.6" height="2.6" rx="1" fill="#CBD5E1"/>
    <path d="M20.5 20c0-7.2 5-11.8 11.5-11.8S43.5 12.8 43.5 20v8.5c0 3.2-5 5.8-11.5 5.8s-11.5-2.6-11.5-5.8V20Z" fill="#94A3B8" stroke="#E2E8F0" stroke-width="1.1"/>
    <path d="M23 17.5h18v3.6h-7.2v11.5h-3.6V21.1H23Z" fill="#090D16"/>
  `,
  trooper: `
    <path d="M21 19.5c0-7 4.8-11.2 11-11.2S43 12.5 43 19.5l2 8.2c-3.5 3.6-8.2 5.4-13 5.4s-9.5-1.8-13-5.4Z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1"/>
    <rect x="21.5" y="16.2" width="21" height="2.2" fill="#0F172A"/>
    <path d="M24 19.2h6.8l-1.2 3.2h-4.4Z M40 19.2h-6.8l1.2 3.2h4.4Z" fill="#0F172A"/>
    <path d="M26.5 28.5q5.5-3.2 11 0" fill="none" stroke="#0F172A" stroke-width="2.4" stroke-linecap="round"/>
  `,
  heisenberg: `
    <circle cx="32" cy="24.8" r="9.8" fill="currentColor"/>
    <!-- Sombrero porkpie negro CON CONTORNO NÍTIDO para que no desaparezca en oscuro! -->
    <ellipse cx="32" cy="15.2" rx="17.5" ry="3.4" fill="#232836" stroke="#94A3B8" stroke-width="1.15"/>
    <rect x="21" y="7" width="22" height="8" rx="2.4" fill="#232836" stroke="#94A3B8" stroke-width="1.15"/>
    <line x1="21.5" y1="12.8" x2="42.5" y2="12.8" stroke="#E2E8F0" stroke-width="1.6"/>
    <rect x="23.5" y="20" width="6.8" height="4.8" rx="1.4" fill="#0F172A" stroke="#E2E8F0" stroke-width="1.35"/>
    <rect x="33.7" y="20" width="6.8" height="4.8" rx="1.4" fill="#0F172A" stroke="#E2E8F0" stroke-width="1.35"/>
    <line x1="30.3" y1="22" x2="33.7" y2="22" stroke="#E2E8F0" stroke-width="1.4"/>
    <path d="M28.2 29.4c1.2-1.8 6.4-1.8 7.6 0 0 3.2-1.6 4.8-3.8 4.8s-3.8-1.6-3.8-4.8Z" fill="#3F2718"/>
  `,
  hogwarts: `
    <circle cx="32" cy="23.8" r="10.2" fill="currentColor"/>
    <!-- Pelo despeinado carbón con contorno visible + cicatriz dorada + gafas redondas -->
    <path d="M19.8 21.2c0-8 5-12.5 12.2-12.5s12.2 4.5 12.2 12.5l-2.8-3.2-4.4 2-5-3-5.2 2.8-3.2-1.4Z" fill="#232836" stroke="#64748B" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M36 14.2l-1.8 3 1.8.4-1.6 2.8" fill="none" stroke="#FBBF24" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="27.2" cy="24" r="3.6" fill="#FFFFFF" fill-opacity="0.18" stroke="#E2E8F0" stroke-width="1.7"/>
    <circle cx="36.8" cy="24" r="3.6" fill="#FFFFFF" fill-opacity="0.18" stroke="#E2E8F0" stroke-width="1.7"/>
    <line x1="30.8" y1="24" x2="33.2" y2="24" stroke="#E2E8F0" stroke-width="1.6"/>
  `,
  squid: `
    <path d="M18.5 22c0-9 5.8-14.5 13.5-14.5S45.5 13 45.5 22l-2 11.5h-23Z" fill="#E11D48"/>
    <path d="M22.2 20c0-5.8 4.2-9.5 9.8-9.5s9.8 3.7 9.8 9.5v5.8c0 4-4.2 7-9.8 7s-9.8-3-9.8-7V20Z" fill="#18181B"/>
    <polygon points="32,14.8 26.8,24.5 37.2,24.5" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linejoin="round"/>
  `,
  wednesday: `
    <!-- Pelo negro con raya al medio + 2 trenzas largas CON CONTORNO VISIBLE Y LAZOS BLANCOS -->
    <path d="M21.2 25.5 18 41M42.8 25.5 46 41" stroke="#232836" stroke-width="5.2" stroke-linecap="round"/>
    <path d="M21.2 25.5 18 41M42.8 25.5 46 41" stroke="#94A3B8" stroke-width="1.2" stroke-dasharray="2.5 3.2" stroke-linecap="round"/>
    <rect x="16.2" y="38.2" width="4.4" height="2.2" rx="1" fill="#F8FAFC"/>
    <rect x="43.4" y="38.2" width="4.4" height="2.2" rx="1" fill="#F8FAFC"/>
    <circle cx="32" cy="23.5" r="9.8" fill="currentColor"/>
    <path d="M20.8 22.8c0-8 5-12.6 11.2-12.6s11.2 4.6 11.2 12.6c-3-4.2-6.6-6.6-11.2-6.6s-8.2 2.4-11.2 6.6Z" fill="#232836" stroke="#94A3B8" stroke-width="1.1"/>
    <line x1="32" y1="10.4" x2="32" y2="16.6" stroke="#F8FAFC" stroke-width="1.2" opacity="0.72"/>
  `,
  matrix: `
    <circle cx="32" cy="23.6" r="10" fill="currentColor"/>
    <path d="M21.2 21c0-7.2 4.8-11 10.8-11s10.8 3.8 10.8 11c-2.6-3.6-6.2-5-10.8-5s-8.2 1.4-10.8 5Z" fill="#232836" stroke="#64748B" stroke-width="1.1"/>
    <path d="M22.2 20.6h8.2v3.8c0 1.3-1.6 2.1-4.1 2.1s-4.1-.8-4.1-2.1ZM33.6 20.6h8.2v3.8c0 1.3-1.6 2.1-4.1 2.1s-4.1-.8-4.1-2.1Z" fill="#090D16" stroke="#22C55E" stroke-width="1.35"/>
    <line x1="30.4" y1="21.6" x2="33.6" y2="21.6" stroke="#22C55E" stroke-width="1.4"/>
  `,
  ghostface: `
    <path d="M16.8 23.2c0-10.2 6.4-16 15.2-16s15.2 5.8 15.2 16l-2.6 12.2H19.4Z" fill="#232836" stroke="#94A3B8" stroke-width="1.2"/>
    <path d="M23.5 19.5c0-5.4 3.8-8.8 8.5-8.8s8.5 3.4 8.5 8.8c0 5.5-3 13.5-8.5 14.5-5.5-1-8.5-9-8.5-14.5Z" fill="#F8FAFC"/>
    <ellipse cx="28" cy="19.8" rx="2.3" ry="3.2" transform="rotate(14 28 19.8)" fill="#090D16"/>
    <ellipse cx="36" cy="19.8" rx="2.3" ry="3.2" transform="rotate(-14 36 19.8)" fill="#090D16"/>
    <ellipse cx="32" cy="28.2" rx="2.4" ry="4.4" fill="#090D16"/>
  `,
  mario: `
    <circle cx="32" cy="24.2" r="9.8" fill="currentColor"/>
    <path d="M18.5 18.2c0-7.2 5.8-11.5 13.5-11.5s13.5 4.3 13.5 11.5Z" fill="#DC2626"/>
    <path d="M17.5 18q14.5-3.2 29 0-14.5 2.4-29 0Z" fill="#B91C1C"/>
    <circle cx="32" cy="12.5" r="3.8" fill="#FFFFFF"/>
    <path d="M30 14.2v-3.2l2 2 2-2v3.2" fill="none" stroke="#DC2626" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M25.5 28.2q6.5-2.6 13 0-6.5 2.4-13 0Z" fill="#451A03"/>
  `,

  // --- NUEVOS MÚSICA (Olivia Rodrigo & Coldplay) ---
  olivia: `
    <!-- Melena oscura ondulada con brillo lavanda + horquillas de estrella y mariposa (era SOUR / GUTS) -->
    <path d="M18.2 25c0-9.6 5.4-15.2 13.8-15.2s13.8 5.6 13.8 15.2c1.2 4.5.8 9-1.2 11.8h-25.2c-2-2.8-2.4-7.3-1.2-11.8Z" fill="#271E35" stroke="#A78BFA" stroke-width="1"/>
    <circle cx="32" cy="24.2" r="9.6" fill="currentColor"/>
    <path d="M21.8 21.5c1.6-4.8 5.2-7 10.2-7s8.6 2.2 10.2 7c-2.6-2.4-6.2-3.4-10.2-3.4s-7.6 1-10.2 3.4Z" fill="#271E35"/>
    <!-- Horquillas plateadas/lila de estrella y mariposa GUTS -->
    <path d="M24 14.5l1 2.2 2.4.4-1.8 1.6.4 2.4-2-1.1-2 1.1.4-2.4-1.8-1.6 2.4-.4Z" fill="#E9D5FF"/>
    <path d="M40.5 16.5c-1.8-1.8-3.8-1-3.2.8.5 1.5 2.2 1.2 3.2 0 1 1.2 2.7 1.5 3.2 0 .6-1.8-1.4-2.6-3.2-.8Z" fill="#C084FC" stroke="#FFFFFF" stroke-width="0.6"/>
  `,
  coldplay: `
    <!-- Gafas cósmicas prismáticas Music of the Spheres / Moon Music (corazón + estrella neón) -->
    <circle cx="32" cy="23.8" r="10" fill="currentColor"/>
    <path d="M21 21.5c0-7.2 4.8-11.2 11-11.2s11 4 11 11.2c-2.6-3.4-6-4.8-11-4.8s-8.4 1.4-11 4.8Z" fill="#2D2A3A" stroke="#64748B" stroke-width="1"/>
    <!-- Lentes prismáticas arcoíris (cian y magenta brillante con puente amarillo) -->
    <rect x="22.4" y="19.6" width="8.6" height="6.2" rx="2.8" fill="#0EA5E9" fill-opacity="0.88" stroke="#FDE047" stroke-width="1.35"/>
    <rect x="33" y="19.6" width="8.6" height="6.2" rx="2.8" fill="#EC4899" fill-opacity="0.88" stroke="#FDE047" stroke-width="1.35"/>
    <line x1="31" y1="22.2" x2="33" y2="22.2" stroke="#FDE047" stroke-width="1.5"/>
    <circle cx="26.7" cy="22.7" r="1.4" fill="#FFFFFF"/><circle cx="37.3" cy="22.7" r="1.4" fill="#FFFFFF"/>
  `,

  // --- NUEVOS MARVEL (Loki & Dr. Strange) ---
  loki: `
    <!-- Icónico casco dorado de Loki con enormes cuernos curvados hacia arriba -->
    <path d="M24 16.5C15 14 10.5 7.5 13 2.5c2 4.2 6.8 7.5 13.2 8.2Z M40 16.5C49 14 53.5 7.5 51 2.5c-2 4.2-6.8 7.5-13.2 8.2Z" fill="#F59E0B" stroke="#FEF08A" stroke-width="1" stroke-linejoin="round"/>
    <circle cx="32" cy="24.5" r="9.6" fill="currentColor"/>
    <path d="M21.2 21.8c0-6.8 4.8-10.5 10.8-10.5s10.8 3.7 10.8 10.5l-2.6-3.2-8.2-2.2-8.2 2.2Z" fill="#D97706" stroke="#FEF08A" stroke-width="1"/>
    <polygon points="32,12 34.4,17.2 32,19 29.6,17.2" fill="#FDE047"/>
  `,
  strange: `
    <circle cx="32" cy="23.8" r="10" fill="currentColor"/>
    <!-- Cabello oscuro peinado atrás con icónicas sienes plateadas + perilla elegante -->
    <path d="M20.5 22.8c0-8 5-12.5 11.5-12.5s11.5 4.5 11.5 12.5c-2.6-4.2-6.2-6-11.5-6s-8.9 1.8-11.5 6Z" fill="#232836" stroke="#64748B" stroke-width="1"/>
    <path d="M21.2 22.2c.6-2.5 1.8-4.2 3.2-5M42.8 22.2c-.6-2.5-1.8-4.2-3.2-5" fill="none" stroke="#E2E8F0" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M28.5 30.2q3.5 2.4 7 0l-3.5 3.4Z" fill="#232836"/>
  `,

  // --- NUEVOS VIDEOJUEGOS (16) ---
  hk_knight: `
    <!-- El Caballero (Hollow Knight): máscara blanca pura con dos cuernos curvados y ojos huecos negros -->
    <path d="M22.5 16.5C19 11 19.5 5.2 24.2 3.5c-1.2 3.6 0 7.2 3.6 9.8C29.2 12.6 30.6 12.3 32 12.3s2.8.3 4.2 1c3.6-2.6 4.8-6.2 3.6-9.8 4.7 1.7 5.2 7.5 1.7 13 1.4 2.2 2 4.6 2 7.2 0 6.2-5 10.6-11.5 10.6S20.5 29.9 20.5 23.7c0-2.6.6-5 2-7.2Z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.15" stroke-linejoin="round"/>
    <ellipse cx="27.2" cy="24.2" rx="2.7" ry="3.8" fill="#090D16"/>
    <ellipse cx="36.8" cy="24.2" rx="2.7" ry="3.8" fill="#090D16"/>
  `,
  hk_hornet: `
    <!-- Hornet (Hollow Knight / Silksong): máscara blanca alta en media luna de dos puntas -->
    <path d="M20.5 22.5C18.5 13 21.5 4.2 27.5 2.6c-2.2 5.2-.8 10.2 4.5 11.4 5.3-1.2 6.7-6.2 4.5-11.4 6 1.6 9 10.4 7 19.9-1.4 6.5-5.6 11.4-11.5 12-5.9-.6-10.1-5.5-11.5-12Z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.15" stroke-linejoin="round"/>
    <ellipse cx="27.4" cy="24.8" rx="2.4" ry="3.6" transform="rotate(-14 27.4 24.8)" fill="#090D16"/>
    <ellipse cx="36.6" cy="24.8" rx="2.4" ry="3.6" transform="rotate(14 36.6 24.8)" fill="#090D16"/>
  `,
  sts_ironclad: `
    <!-- Ironclad (Slay the Spire): máscara demoníaca marfil agrietada con cuernos curvos y melena carmesí -->
    <path d="M20 18.5c-4.5-3.2-6-8-4-12.2 2.4 3 5.5 5 9.2 5.6Z M44 18.5c4.5-3.2 6-8 4-12.2-2.4 3-5.5 5-9.2 5.6Z" fill="#E7E0CE" stroke="#B45309" stroke-width="0.95" stroke-linejoin="round"/>
    <path d="M21 19.5c0-6.5 4.8-10 11-10s11 3.5 11 10l-1.8 9.2c-2.8 3.6-6 5.2-9.2 5.2s-6.4-1.6-9.2-5.2Z" fill="#F5F0E6" stroke="#A8A29E" stroke-width="1.1"/>
    <path d="M24.2 20.5l5.4 2-4.6 1.6Z M39.8 20.5l-5.4 2 4.6 1.6Z" fill="#DC2626"/>
    <path d="M28 11.5l1.8 4.2-1.2 2.4M27.5 29h9" fill="none" stroke="#78716C" stroke-width="1.2" stroke-linecap="round"/>
  `,
  sts_silent: `
    <!-- The Silent (Slay the Spire): capucha verde bosque + cráneo bestial blanco con cuernos arriba -->
    <path d="M16.5 26c0-10.5 6.8-17 15.5-17s15.5 6.5 15.5 17l-3 10.5H19.5Z" fill="#14532D" stroke="#22C55E" stroke-width="1.1"/>
    <circle cx="32" cy="25.5" r="8.8" fill="currentColor"/>
    <!-- Cráneo de cazadora sobre la capucha -->
    <path d="M22.5 11.2 16 5.5l4.2 8.8Z M41.5 11.2 48 5.5l-4.2 8.8Z" fill="#E7E0CE"/>
    <path d="M22.5 13.5c0-4.2 4.2-7 9.5-7s9.5 2.8 9.5 7l-2.5 5.8h-14Z" fill="#F5F0E6" stroke="#A8A29E" stroke-width="0.9"/>
    <circle cx="28.2" cy="14.2" r="1.7" fill="#090D16"/><circle cx="35.8" cy="14.2" r="1.7" fill="#090D16"/>
  `,
  sts_defect: `
    <!-- The Defect (Slay the Spire): cabeza autómata azul cobalto agrietada con 1 gran ojo óptico dorado -->
    <path d="M21 19.5c0-6.8 4.8-11 11-11s11 4.2 11 11v6.5c0 4.5-4.8 7.8-11 7.8s-11-3.3-11-7.8v-6.5Z" fill="#1D4ED8" stroke="#60A5FA" stroke-width="1.15"/>
    <path d="M22 16.5h20M28 9l3.2 4.5-1.5 2.5" fill="none" stroke="#93C5FD" stroke-width="1.2" opacity="0.72"/>
    <circle cx="32" cy="22.8" r="5.2" fill="#090D16" stroke="#FBBF24" stroke-width="1.5"/>
    <circle cx="32" cy="22.8" r="2.6" fill="#FDE047"/>
  `,
  val_jett: `
    <!-- Jett (Valorant): moño alto blanco nieve + flequillo barrido al viento -->
    <circle cx="32" cy="8.2" r="4.8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="0.9"/>
    <circle cx="32" cy="24.5" r="9.6" fill="currentColor"/>
    <path d="M18.8 23.2c0-8.4 5.4-13 13.2-13s13.2 4.6 13.2 13l-3.4-4-4.2 1.8-5.6-4.2-5.6 4.2-4.2-1.8Z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="0.95" stroke-linejoin="round"/>
    <path d="M16.5 25.5l4-3.5M47.5 25.5l-4-3.5" stroke="#38BDF8" stroke-width="1.6" stroke-linecap="round"/>
  `,
  val_omen: `
    <!-- Omen (Valorant): capucha espectral índigo oscuro + rostro de vacío con 3 rendijas cian brillantes -->
    <path d="M16.5 24.5c0-10.2 6.6-16.8 15.5-16.8s15.5 6.6 15.5 16.8l-2.8 11H19.3Z" fill="#1E1B4B" stroke="#818CF8" stroke-width="1.25"/>
    <path d="M22.2 24.5c0-6.2 4.2-10.2 9.8-10.2s9.8 4 9.8 10.2c0 5.4-4.2 9.2-9.8 9.2s-9.8-3.8-9.8-9.2Z" fill="#050814"/>
    <line x1="27.2" y1="20.5" x2="27.2" y2="27.2" stroke="#38BDF8" stroke-width="2.1" stroke-linecap="round"/>
    <line x1="32" y1="19.2" x2="32" y2="28.5" stroke="#7DD3FC" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="36.8" y1="20.5" x2="36.8" y2="27.2" stroke="#38BDF8" stroke-width="2.1" stroke-linecap="round"/>
  `,
  val_cypher: `
    <!-- Cypher (Valorant): sombrero fedora blanco táctico + máscara negra con visor vertical cian -->
    <circle cx="32" cy="24.5" r="9.8" fill="#181C26" stroke="#64748B" stroke-width="1"/>
    <ellipse cx="32" cy="15.8" rx="18.5" ry="3.4" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1"/>
    <path d="M21.2 15.5 23.6 7c3-1.2 13.8-1.2 16.8 0l2.4 8.5Z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1"/>
    <line x1="22" y1="13.8" x2="42" y2="13.8" stroke="#1E293B" stroke-width="2.4"/>
    <rect x="25.2" y="20.2" width="13.6" height="4.4" rx="2.2" fill="#090D16" stroke="#38BDF8" stroke-width="1.5"/>
    <circle cx="32" cy="22.4" r="1.4" fill="#7DD3FC"/>
  `,
  val_reyna: `
    <!-- Reyna (Valorant): melena oscura con puntas degradadas fucsia/morado + ojos amatista brillantes -->
    <path d="M18.5 25c0-9.6 5.2-15 13.5-15s13.5 5.4 13.5 15l1.6 10.5H16.9Z" fill="#231932" stroke="#C026D3" stroke-width="1.15"/>
    <path d="M17.2 31h5.5l-.6 4.5h-4.5Z M41.3 31h5.5l-.4 4.5h-4.5Z" fill="#C026D3"/>
    <circle cx="32" cy="24.2" r="9.6" fill="currentColor"/>
    <path d="M22.2 21c1.8-4.5 5.2-6.6 9.8-6.6s8 2.1 9.8 6.6c-2.8-2.2-6-3-9.8-3s-7 .8-9.8 3Z" fill="#231932"/>
    <path d="M25.5 23.2l4.2 1.2-3.4 1Z M38.5 23.2l-4.2 1.2 3.4 1Z" fill="#F0ABFC"/>
  `,
  lol_jinx: `
    <!-- Jinx (LoL / Arcane): 2 trenzas largas azul cian eléctrico + flequillo asimétrico + lazos rosas -->
    <path d="M20.5 24.5 16.5 42.5M43.5 24.5 47.5 42.5" stroke="#06B6D4" stroke-width="5.2" stroke-linecap="round"/>
    <path d="M20.5 24.5 16.5 42.5M43.5 24.5 47.5 42.5" stroke="#67E8F9" stroke-width="1.2" stroke-dasharray="2.6 3.2" stroke-linecap="round"/>
    <rect x="14.8" y="37.5" width="4.4" height="2.4" rx="1" fill="#EC4899"/>
    <rect x="44.8" y="37.5" width="4.4" height="2.4" rx="1" fill="#EC4899"/>
    <circle cx="32" cy="24" r="9.8" fill="currentColor"/>
    <path d="M19.8 22.5c0-8 5.2-12.8 12.2-12.8s12.2 4.8 12.2 12.8l-3.4-3.6-4.5 2.4-4.3-4.6-4.3 4.6-4.5-2.4Z" fill="#06B6D4" stroke="#67E8F9" stroke-width="0.95" stroke-linejoin="round"/>
    <circle cx="28" cy="24.2" r="1.4" fill="#EC4899"/><circle cx="36" cy="24.2" r="1.4" fill="#EC4899"/>
  `,
  lol_yasuo: `
    <!-- Yasuo (LoL): coleta alta puntiaguda salvaje sobre la coronilla + mechones al viento -->
    <path d="M32 12.5 26 2.5 32.5 6.8 39 2.2 36.2 12.5Z" fill="#232836" stroke="#64748B" stroke-width="1.05" stroke-linejoin="round"/>
    <rect x="28.8" y="10.8" width="6.4" height="2.6" rx="1.2" fill="#38BDF8"/>
    <circle cx="32" cy="24.5" r="9.8" fill="currentColor"/>
    <path d="M19.5 23.2c0-7.8 5.2-11.8 12.5-11.8s12.5 4 12.5 11.8l-3.2-3.4-5 1.8-4.3-3.6-4.3 3.6-5-1.8Z" fill="#232836" stroke="#64748B" stroke-width="1"/>
  `,
  lol_teemo: `
    <!-- Teemo (LoL): gorro verde explorador con gafas de aviador + pluma roja + orejitas -->
    <circle cx="21" cy="14.5" r="3.6" fill="#B45309"/><circle cx="43" cy="14.5" r="3.6" fill="#B45309"/>
    <path d="M40.5 12.5c3.5-4.5 7.2-6 10-5.8-1.4 3.4-4 6.2-7.5 7.8Z" fill="#DC2626"/>
    <circle cx="32" cy="25" r="9.4" fill="currentColor"/>
    <path d="M20.2 21.2c0-7.6 5.2-11.8 11.8-11.8s11.8 4.2 11.8 11.8Z" fill="#15803D" stroke="#4ADE80" stroke-width="0.9"/>
    <circle cx="27.2" cy="17.8" r="3.8" fill="#38BDF8" stroke="#FACC15" stroke-width="1.5"/>
    <circle cx="36.8" cy="17.8" r="3.8" fill="#38BDF8" stroke="#FACC15" stroke-width="1.5"/>
    <line x1="31" y1="17.8" x2="33" y2="17.8" stroke="#FACC15" stroke-width="1.5"/>
  `,
  link: `
    <!-- Link (Zelda): gorro verde puntiagudo cayendo al lado + orejas hylianas + mechones rubios -->
    <path d="M21 17.5C22 9.2 27.5 6.2 35.5 6.5c6 .2 11 3.8 14.2 8.2-4.2-1.2-7.8-.2-8.2 3.2Z" fill="#16A34A" stroke="#4ADE80" stroke-width="0.95" stroke-linejoin="round"/>
    <path d="M18.5 23l3.6-1.8v4.6Z M45.5 23l-3.6-1.8v4.6Z" fill="currentColor"/>
    <circle cx="32" cy="24.5" r="9.6" fill="currentColor"/>
    <path d="M21.2 22.8c.8-5.2 5-8 10.8-8s10 2.8 10.8 8l-2.6-3-4 1.6-4.2-3.4-4.2 3.4-4-1.6Z" fill="#FACC15" stroke="#CA8A04" stroke-width="0.8"/>
  `,
  masterchief: `
    <!-- Master Chief (Halo): casco espartano verde oliva + gran visor dorado angular reflectante -->
    <path d="M20 20c0-7.2 5.2-11.8 12-11.8S44 12.8 44 20l1.4 7.8c-3.2 4.2-8.2 6.2-13.4 6.2s-10.2-2-13.4-6.2Z" fill="#4D7C0F" stroke="#84CC16" stroke-width="1.05" stroke-linejoin="round"/>
    <rect x="26" y="8.2" width="12" height="3.2" rx="1" fill="#365314"/>
    <path d="M22.5 17.8h19l-1.8 7.8-4.2 1.8h-7l-4.2-1.8Z" fill="#F59E0B" stroke="#FEF08A" stroke-width="1.15" stroke-linejoin="round"/>
    <path d="M25.5 20h13" stroke="#FEF9C3" stroke-width="1.5" stroke-linecap="round" opacity="0.8"/>
  `,
  kratos: `
    <!-- Kratos (God of War): cabeza limpia con icónica franja espartana carmesí + barba espesa oscura -->
    <circle cx="32" cy="22.8" r="10.4" fill="currentColor"/>
    <path d="M24 14.5c2.2 2.4 3.4 5.2 3.4 9.5v4.5" fill="none" stroke="#DC2626" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M22 25.2c0 6.2 4.4 10.6 10 10.6s10-4.4 10-10.6c-2.6 2.8-6 4.2-10 4.2s-7.4-1.4-10-4.2Z" fill="#232836" stroke="#64748B" stroke-width="0.9"/>
  `,
  minecraft: `
    <!-- Casco de Diamante pixelado de Minecraft (bloques cuadrados cian con brillo) -->
    <rect x="21.5" y="13" width="21" height="20.5" rx="1.5" fill="currentColor"/>
    <path d="M20 11.5h24v12.5h-4v-5.5h-6v3.5h-4v-3.5h-6V24h-4Z" fill="#06B6D4" stroke="#67E8F9" stroke-width="1.2" stroke-linejoin="miter"/>
    <rect x="22.5" y="13.5" width="5.5" height="2.4" fill="#CFFAFE" opacity="0.85"/>
  `,
};

const PLAYER_AVATAR_BODIES_SVG = {
  // --- COMUNES (10) ---
  meeple: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="currentColor"/>
    <path d="M32 43.2l1.6 3.2 3.5.5-2.5 2.5.6 3.5-3.2-1.7-3.2 1.7.6-3.5-2.5-2.5 3.5-.5L32 43.2Z" fill="#FDE68A"/>
  `,
  pirate: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#232836" stroke="#64748B" stroke-width="1.05"/>
    <polygon points="24,38 32,50 40,38" fill="#F8FAFC"/>
    <line x1="17" y1="54.5" x2="43.5" y2="39.5" stroke="#B45309" stroke-width="3.6" stroke-linecap="round"/>
    <rect x="28.5" y="45" width="5" height="4.2" rx="0.8" fill="#FBBF24"/>
  `,
  mermaid: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="currentColor"/>
    <path d="M22 48.5c2.2-3.5 6.8-3.5 8.8 0-2.2 2.2-6.6 2.2-8.8 0ZM33.2 48.5c2.2-3.5 6.8-3.5 8.8 0-2.2 2.2-6.6 2.2-8.8 0Z" fill="#FB7185" stroke="#FDE68A" stroke-width="1"/>
    <path d="M24 39.2q8 4.2 16 0" fill="none" stroke="#E0F2FE" stroke-width="1.8" stroke-dasharray="2.2 2.4" stroke-linecap="round"/>
  `,
  knight: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#64748B"/>
    <path d="M13 46q5-6.5 10.5-8M51 46q-5-6.5-10.5-8" fill="none" stroke="#CBD5E1" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M32 41.5v13.5M25.8 47.5h12.4" stroke="#FBBF24" stroke-width="2.8" stroke-linecap="round"/>
  `,
  wizard: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#1E3A8A"/>
    <path d="M23 38.2 32 51.5l9-13.3" fill="none" stroke="#FBBF24" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="32" cy="51.5" r="2.8" fill="#38BDF8" stroke="#FDE047" stroke-width="1.2"/>
  `,
  monarch: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#991B1B"/>
    <path d="M16.5 42.2q15.5 6.4 31 0" fill="none" stroke="#F8FAFC" stroke-width="5" stroke-linecap="round"/>
    <circle cx="24" cy="43.5" r="1.1" fill="#18181B"/><circle cx="32" cy="45.2" r="1.1" fill="#18181B"/><circle cx="40" cy="43.5" r="1.1" fill="#18181B"/>
    <circle cx="32" cy="52.5" r="3.2" fill="#FBBF24"/>
  `,
  detective: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#78716C"/>
    <polygon points="24,38 32,51 40,38" fill="#F8FAFC"/>
    <path d="M24 38 19.5 46l5.5 3M40 38 44.5 46l-5.5 3" fill="none" stroke="#44403C" stroke-width="2" stroke-linejoin="round"/>
    <polygon points="32,42 28.2,40 28.2,44" fill="#991B1B"/><polygon points="32,42 35.8,40 35.8,44" fill="#991B1B"/>
  `,
  ninja: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#232836" stroke="#64748B" stroke-width="1.05"/>
    <path d="M43 37l7.5-6.5" stroke="#E2E8F0" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M18 42l28 13M46 42 18 55" stroke="#DC2626" stroke-width="2.4"/>
  `,
  samurai: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#991B1B"/>
    <path d="M16 45h32M14 50.5h36M12.5 56h39" stroke="#18181B" stroke-width="2.4"/>
    <path d="M24 38.5 32 48l8-9.5" fill="none" stroke="#FBBF24" stroke-width="2"/>
  `,
  vampire: `
    <path d="M14.5 38.5 18.8 28.5l7.5 10.5M49.5 38.5 45.2 28.5l-7.5 10.5" fill="#991B1B" stroke="#F87171" stroke-width="1" stroke-linejoin="round"/>
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#232836" stroke="#64748B" stroke-width="1.05"/>
    <polygon points="26,38.5 32,52 38,38.5" fill="#F8FAFC"/>
    <circle cx="32" cy="44.5" r="2.8" fill="#DC2626" stroke="#FBBF24" stroke-width="1.1"/>
  `,

  // --- MÚSICA (10) ---
  newjeans: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#3B82F6"/>
    <path d="M22 39q10 5 20 0" fill="none" stroke="#F8FAFC" stroke-width="2.8" stroke-linecap="round"/>
    <ellipse cx="32" cy="50.5" rx="4.2" ry="3.2" fill="#F8FAFC"/>
    <ellipse cx="30" cy="45.5" rx="1.2" ry="3" fill="#F8FAFC"/><ellipse cx="34" cy="45.5" rx="1.2" ry="3" fill="#F8FAFC"/>
  `,
  bts: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#2E2A5E" stroke="#818CF8" stroke-width="1.1"/>
    <polygon points="25.5,38 32,52.5 38.5,38" fill="#F8FAFC"/>
    <polygon points="31,41 33,41 33.6,52 32,54 30.4,52" fill="#A855F7"/>
    <polygon points="39,46 41.5,47.2 41.5,51.2 39,50" fill="#DDD6FE"/>
    <polygon points="44.5,46 42,47.2 42,51.2 44.5,50" fill="#DDD6FE"/>
  `,
  weeknd: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#DC2626"/>
    <polygon points="24.5,38 32,55 39.5,38" fill="#18181B"/>
    <path d="M24.5 38 28 52M39.5 38 36 52" stroke="#991B1B" stroke-width="2.2"/>
    <rect x="38.5" y="48.5" width="6.5" height="2" rx="0.8" fill="#F8FAFC"/>
  `,
  daftpunk: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#232836" stroke="#F59E0B" stroke-width="1.15"/>
    <path d="M22 38.5 32 50l10-11.5" fill="none" stroke="#F59E0B" stroke-width="2.2" stroke-linejoin="round"/>
    <line x1="32" y1="50" x2="32" y2="58" stroke="#F59E0B" stroke-width="1.8"/>
    <line x1="20" y1="47.5" x2="25" y2="47.5" stroke="#FDE68A" stroke-width="1.8" stroke-linecap="round"/>
    <line x1="39" y1="47.5" x2="44" y2="47.5" stroke="#FDE68A" stroke-width="1.8" stroke-linecap="round"/>
  `,
  daftpunk_silver: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#232836" stroke="#CBD5E1" stroke-width="1.15"/>
    <path d="M22 38.5 32 50l10-11.5" fill="none" stroke="#CBD5E1" stroke-width="2.2" stroke-linejoin="round"/>
    <line x1="32" y1="50" x2="32" y2="58" stroke="#CBD5E1" stroke-width="1.8"/>
    <circle cx="22.5" cy="48" r="1.6" fill="#EF4444"/><circle cx="41.5" cy="48" r="1.6" fill="#EF4444"/>
  `,
  michael: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#DC2626"/>
    <path d="M19 40 32 54 45 40" fill="none" stroke="#18181B" stroke-width="4.2" stroke-linejoin="round"/>
    <line x1="32" y1="38" x2="32" y2="58" stroke="#FBBF24" stroke-width="1.4"/>
  `,
  freddie: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#FACC15"/>
    <path d="M22 43h20M20 48.5h24M19 54h26" stroke="#F8FAFC" stroke-width="2.4" stroke-linecap="round"/>
    <rect x="30" y="41.8" width="4" height="2.4" fill="#92400E"/>
    <rect x="30" y="47.3" width="4" height="2.4" fill="#92400E"/>
    <rect x="30" y="52.8" width="4" height="2.4" fill="#92400E"/>
  `,
  billie: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#1F2430" stroke="#64748B" stroke-width="1.1"/>
    <!-- Cadena plateada gruesa + silueta Blohsh verde neón -->
    <path d="M21.5 39.5q10.5 6.8 21 0" fill="none" stroke="#CBD5E1" stroke-width="2.4" stroke-dasharray="2.4 1.8" stroke-linecap="round"/>
    <circle cx="32" cy="46.2" r="2.2" fill="#84CC16"/>
    <path d="M28.5 54.5l3.5-5.5 3.5 5.5M29.2 50.8l5.6-1.8" fill="none" stroke="#84CC16" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
  `,
  badbunny: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#F97316"/>
    <path d="M32 54c-4.5-3.4-6.8-6-4.4-8.4 1.8-1.8 4.4-.2 4.4 1.8 0-2 2.6-3.6 4.4-1.8 2.4 2.4 0 5-4.4 8.4Z" fill="#EF4444" stroke="#F8FAFC" stroke-width="1.2"/>
    <circle cx="30.2" cy="48.2" r="0.8" fill="#FFFFFF"/><circle cx="33.8" cy="48.2" r="0.8" fill="#FFFFFF"/>
  `,
  dj: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#232836" stroke="#64748B" stroke-width="1.1"/>
    <path d="M23 38.5 34 55" stroke="#CBD5E1" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M26 48h12M28 52h8" stroke="#38BDF8" stroke-width="2" stroke-linecap="round"/>
  `,

  // --- JOJO'S (6) ---
  jotaro: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#232836" stroke="#64748B" stroke-width="1.1"/>
    <path d="M23.5 37.8 21 33.2h5.5l2.5 5.6M40.5 37.8 43 33.2h-5.5L35 38.8" fill="#232836" stroke="#94A3B8" stroke-width="1"/>
    <path d="M23.5 39.2c4.5 4.2 12.5 4.2 17 0" fill="none" stroke="#FBBF24" stroke-width="3.2" stroke-dasharray="3.4 2" stroke-linecap="round"/>
    <line x1="32" y1="42.5" x2="32" y2="58" stroke="#64748B" stroke-width="1.5"/>
    <circle cx="28" cy="48.5" r="1.5" fill="#FBBF24"/><circle cx="36" cy="48.5" r="1.5" fill="#FBBF24"/>
  `,
  dio: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#EAB308"/>
    <polygon points="25.5,38 38.5,38 36,58 28,58" fill="#18181B"/>
    <path d="M32 52.8c-3.8-3.2-5.8-5.6-3.8-7.6 1.5-1.5 3.8-.2 3.8 1.6 0-1.8 2.3-3.1 3.8-1.6 2 2 0 4.4-3.8 7.6Z" fill="#16A34A"/>
  `,
  giorno: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#BE185D"/>
    <path d="M32 51.8c-4-3.2-6-5.6-4-7.8 1.6-1.6 4-.2 4 1.6 0-1.8 2.4-3.2 4-1.6 2 2.2 0 4.6-4 7.8Z" fill="currentColor" stroke="#FBBF24" stroke-width="1.3"/>
    <circle cx="21.5" cy="48" r="2.8" fill="#FBBF24"/><circle cx="42.5" cy="48" r="2.8" fill="#FBBF24"/>
  `,
  josuke: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#1E3A8A"/>
    <path d="M23 38.5l9 8.5 9-8.5" fill="none" stroke="#FBBF24" stroke-width="2"/>
    <circle cx="24" cy="46.5" r="2.2" fill="#FBBF24"/><circle cx="40" cy="46.5" r="2.2" fill="#FBBF24"/>
    <line x1="32" y1="47" x2="32" y2="58" stroke="#FBBF24" stroke-width="1.6"/>
  `,
  jolyne: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#1E293B"/>
    <path d="M20 42q12 4 24 0M18 48q14 4 28 0" fill="none" stroke="#84CC16" stroke-width="1.5" opacity="0.78"/>
    <path d="M32 49c-3-3-6.5-2-5.5 1 .8 2.5 3.8 2 5.5 0 1.7 2 4.7 2.5 5.5 0 1-3-2.5-4-5.5-1Z" fill="#84CC16"/>
  `,
  stone_mask: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#4C1D95"/>
    <path d="M22 39q10 5 20 0" fill="none" stroke="#FBBF24" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M32 44.5l1.6 3.2 3.5.5-2.5 2.5.6 3.5-3.2-1.7-3.2 1.7.6-3.5-2.5-2.5 3.5-.5L32 44.5Z" fill="#FDE047"/>
  `,

  // --- ONE PIECE (8) ---
  luffy: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#DC2626"/>
    <rect x="25.5" y="38" width="13" height="20" fill="currentColor"/>
    <path d="M28.5 44.5 35.5 51.5M35.5 44.5 28.5 51.5" stroke="#7F1D1D" stroke-width="2" stroke-linecap="round" opacity="0.85"/>
    <rect x="18" y="54" width="28" height="4" fill="#FACC15"/>
    <circle cx="23.5" cy="45.5" r="1.4" fill="#FDE047"/><circle cx="23.5" cy="50.5" r="1.4" fill="#FDE047"/>
  `,
  zoro: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#14532D"/>
    <path d="M24 38.5 38 56M40 38.5 30 51" fill="none" stroke="#052E16" stroke-width="2.4" stroke-linecap="round"/>
    <rect x="18.5" y="51.5" width="27" height="5.5" rx="1.8" fill="#84CC16" opacity="0.85"/>
    <path d="M44 47.5l7.5-5M45 51.5l7.5-4M46 55.5l6.5-3" stroke="#FBBF24" stroke-width="2" stroke-linecap="round"/>
  `,
  law: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#232836" stroke="#EAB308" stroke-width="1.05"/>
    <path d="M18 41q14 5.5 28 0v6q-14 5-28 0Z" fill="#FACC15"/>
    <circle cx="32" cy="49.5" r="4.8" fill="#18181B" stroke="#FACC15" stroke-width="1.2"/>
    <path d="M29.8 50.4q2.2 1.8 4.4 0" fill="none" stroke="#FACC15" stroke-width="1.2" stroke-linecap="round"/>
  `,
  ace: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="currentColor"/>
    <circle cx="23.5" cy="40.5" r="2.2" fill="#DC2626"/><circle cx="27.8" cy="42.5" r="2.3" fill="#DC2626"/><circle cx="32" cy="43.2" r="2.4" fill="#DC2626"/><circle cx="36.2" cy="42.5" r="2.3" fill="#DC2626"/><circle cx="40.5" cy="40.5" r="2.2" fill="#DC2626"/>
    <path d="M32 56c-2.8 0-4.5-2-4.5-4.5 0-2 1-3.4 2.5-4.8.4 1.2 1 1.8 1.8 2-.2-1.8 1-3.4 2.4-4.4.5 1.8 2.2 3.4 2.2 7.2 0 2.5-1.6 4.5-4.4 4.5Z" fill="#F97316"/>
  `,
  chopper: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#92400E"/>
    <path d="M21 40.5v17.5M43 40.5v17.5" stroke="#2563EB" stroke-width="3.4"/>
    <path d="M21 48.5h22" stroke="#2563EB" stroke-width="2.4"/>
    <rect x="29" y="45.8" width="6" height="5.4" rx="1.2" fill="#FACC15"/>
  `,
  sanji: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#232836" stroke="#64748B" stroke-width="1.1"/>
    <polygon points="25.5,38 32,52 38.5,38" fill="#38BDF8"/>
    <polygon points="31,40.5 33,40.5 33.6,51.5 32,53.5 30.4,51.5" fill="#0F172A"/>
    <circle cx="26.5" cy="52" r="1.3" fill="#FBBF24"/><circle cx="37.5" cy="52" r="1.3" fill="#FBBF24"/>
  `,
  shanks: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#232836" stroke="#94A3B8" stroke-width="1.1"/>
    <polygon points="24,38 32,55 40,38" fill="#F8FAFC"/>
    <path d="M23 39 27 57M41 39 37 57" stroke="#DC2626" stroke-width="2.2"/>
  `,
  nami: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#F8FAFC"/>
    <path d="M16 44.5h32M13.5 49.5h37M12 54.5h40" stroke="#0284C7" stroke-width="2.5"/>
    <line x1="45" y1="36" x2="52" y2="54" stroke="#38BDF8" stroke-width="2.8" stroke-linecap="round"/>
  `,

  // --- ANIME (10) ---
  aot: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#14532D"/>
    <path d="M24 40 19.5 58M40 40 44.5 58" stroke="#92400E" stroke-width="2.2"/>
    <path d="M32 53.5c-3.5-1.5-6.2-4.5-6.2-8.2 2.4.8 4.4 2.2 6.2 4.2Z" fill="#F8FAFC"/>
    <path d="M32 53.5c3.5-1.5 6.2-4.5 6.2-8.2-2.4.8-4.4 2.2-6.2 4.2Z" fill="#38BDF8"/>
  `,
  goku: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#EA580C"/>
    <polygon points="23.5,38 32,49.5 40.5,38" fill="#1D4ED8"/>
    <rect x="14" y="53.5" width="36" height="4.5" fill="#1D4ED8"/>
    <circle cx="40" cy="47.5" r="4.3" fill="#F8FAFC"/>
    <path d="M38.2 47.5h3.6M40 45.7v3.6" stroke="#18181B" stroke-width="1.4" stroke-linecap="round"/>
  `,
  naruto: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#F97316"/>
    <path d="M16 40.5c4-2.5 9.5-3.3 16-3.3s12 .8 16 3.3l-2.5 5H18.5Z" fill="#18181B"/>
    <line x1="32" y1="38" x2="32" y2="58" stroke="#F8FAFC" stroke-width="2"/>
    <circle cx="22.5" cy="50" r="3" fill="none" stroke="#DC2626" stroke-width="1.6"/>
  `,
  gojo: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#172554"/>
    <rect x="24" y="36.5" width="16" height="6.5" rx="2.4" fill="#1E3A8A"/>
    <circle cx="32" cy="46.2" r="2.2" fill="#FBBF24"/>
  `,
  tanjiro: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#10B981"/>
    <rect x="19" y="42.5" width="6.5" height="6.5" fill="#18181B"/>
    <rect x="38.5" y="42.5" width="6.5" height="6.5" fill="#18181B"/>
    <rect x="12.5" y="49" width="6.5" height="6.5" fill="#18181B"/>
    <rect x="45" y="49" width="6.5" height="6.5" fill="#18181B"/>
    <rect x="27" y="38.5" width="10" height="19.5" fill="#18181B"/>
    <circle cx="32" cy="44" r="1.3" fill="#FBBF24"/><circle cx="32" cy="50" r="1.3" fill="#FBBF24"/>
  `,
  saitama: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#FACC15"/>
    <path d="M19 40.5q13 4.8 26 0" fill="none" stroke="#F8FAFC" stroke-width="4" stroke-linecap="round"/>
    <circle cx="22.5" cy="41.8" r="2.6" fill="#18181B"/><circle cx="41.5" cy="41.8" r="2.6" fill="#18181B"/>
    <line x1="32" y1="43.5" x2="32" y2="58" stroke="#18181B" stroke-width="1.6"/>
  `,
  pikachu: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#FACC15"/>
    <path d="M35 42l-5.5 6.8h4.2L30.5 56l7-7.8h-4.2Z" fill="#EA580C" stroke="#FEF08A" stroke-width="0.8" stroke-linejoin="round"/>
  `,
  ichigo: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#232836" stroke="#64748B" stroke-width="1.1"/>
    <path d="M23.5 38.2 32 49l8.5-10.8" fill="none" stroke="#F8FAFC" stroke-width="2.4" stroke-linejoin="round"/>
    <line x1="17" y1="54.5" x2="43.5" y2="39.5" stroke="#DC2626" stroke-width="3.2" stroke-linecap="round"/>
  `,
  edward: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#DC2626"/>
    <polygon points="26,38 38,38 35,58 29,58" fill="#18181B"/>
    <path d="M25.5 38 28.5 58M38.5 38 35.5 58" stroke="#F8FAFC" stroke-width="1.4"/>
  `,
  anya: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#232836" stroke="#FBBF24" stroke-width="1.05"/>
    <path d="M23 39 32 48l9-9" fill="none" stroke="#FBBF24" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M28.5 47.5l3.5-2 3.5 2-3.5 3.5Z" fill="#DC2626"/>
  `,

  // --- MARVEL & DC (10) ---
  spiderman: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#1D4ED8"/>
    <path d="M18 41c4-2.5 9-3.8 14-3.8s10 1.3 14 3.8l-5 17H23Z" fill="#DC2626"/>
    <ellipse cx="32" cy="48.5" rx="2.5" ry="3.6" fill="#0F172A"/>
    <circle cx="32" cy="44.2" r="1.5" fill="#0F172A"/>
    <path d="M29.8 46.5l-4.8-3M29.4 48.8l-5.4-.2M29.8 51.2l-4.6 3M34.2 46.5l4.8-3M34.6 48.8l5.4-.2M34.2 51.2l4.6 3" stroke="#0F172A" stroke-width="1.4" stroke-linecap="round"/>
  `,
  ironman: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#DC2626"/>
    <path d="M16.5 44.5 26 42M47.5 44.5 38 42" stroke="#FACC15" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="32" cy="48.2" r="5.6" fill="#0EA5E9" fill-opacity="0.35" stroke="#7DD3FC" stroke-width="2"/>
    <circle cx="32" cy="48.2" r="2.8" fill="#E0F2FE"/>
  `,
  batman: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#334155"/>
    <path d="M11 58c1-8 5-15 11-19.5l-3 19.5Z M53 58c-1-8-5-15-11-19.5l3 19.5Z" fill="#0F172A"/>
    <ellipse cx="32" cy="48.5" rx="8.8" ry="4.6" fill="#FACC15"/>
    <path d="M25.5 47.2c2.2 0 3.2 1.2 4.2 1.2.6 0 1.3-1.4 1.5-2.2l.8 1.2.8-1.2c.2.8.9 2.2 1.5 2.2 1 0 2-1.2 4.2-1.2-1.5 2.4-3.8 3.2-6.5 4.4-2.7-1.2-5-2-6.5-4.4Z" fill="#0F172A"/>
  `,
  deadpool: `
    <path d="M17 37.5 23 44M47 37.5 41 44" stroke="#94A3B8" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#DC2626"/>
    <path d="M19.5 40.5 42.5 57.5M44.5 40.5 21.5 57.5" stroke="#18181B" stroke-width="3.6"/>
    <circle cx="32" cy="49.5" r="3.6" fill="#DC2626" stroke="#18181B" stroke-width="1.4"/>
    <circle cx="30.6" cy="49.5" r="0.8" fill="#FFFFFF"/><circle cx="33.4" cy="49.5" r="0.8" fill="#FFFFFF"/>
  `,
  cap: `
    <!-- Escudo icónico de Vibranio asomando por detrás del hombro derecho -->
    <circle cx="47.5" cy="46" r="10.5" fill="#DC2626" stroke="#F8FAFC" stroke-width="1.2"/>
    <circle cx="47.5" cy="46" r="7.5" fill="#F8FAFC"/>
    <circle cx="47.5" cy="46" r="5" fill="#DC2626"/>
    <circle cx="47.5" cy="46" r="2.8" fill="#1D4ED8"/>
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#1D4ED8"/>
    <path d="M32 41.2l1.6 3.2 3.5.5-2.5 2.5.6 3.5-3.2-1.7-3.2 1.7.6-3.5-2.5-2.5 3.5-.5L32 41.2Z" fill="#FFFFFF"/>
    <rect x="20" y="53.5" width="5" height="4.5" fill="#DC2626"/><rect x="25" y="53.5" width="4.5" height="4.5" fill="#F8FAFC"/>
    <rect x="29.5" y="53.5" width="5" height="4.5" fill="#DC2626"/><rect x="34.5" y="53.5" width="4.5" height="4.5" fill="#F8FAFC"/>
    <rect x="39" y="53.5" width="5" height="4.5" fill="#DC2626"/>
  `,
  wolverine: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#FACC15"/>
    <path d="M11.2 54.5c1.2-6 4.5-11 9.5-14.5l1.8 18H11.2Z M52.8 54.5c-1.2-6-4.5-11-9.5-14.5l-1.8 18h11.3Z" fill="#1D4ED8"/>
    <!-- Rayas negras de tigre en los costados + cinturón rojo X + 3 garras de adamantium -->
    <path d="M21 44.5l5.5 2M20 49.5l6.5 1.5M43 44.5l-5.5 2M44 49.5l-6.5 1.5" stroke="#18181B" stroke-width="2.2" stroke-linecap="round"/>
    <rect x="19" y="54" width="26" height="4" fill="#DC2626"/>
    <circle cx="32" cy="56" r="2.6" fill="#FACC15" stroke="#18181B" stroke-width="0.9"/>
    <path d="M46 42l6.5-8M48 45.5l6.5-8M50 49l6-7.5" stroke="#E2E8F0" stroke-width="1.9" stroke-linecap="round"/>
  `,
  venom: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#1E2430" stroke="#64748B" stroke-width="1.15"/>
    <ellipse cx="32" cy="48.5" rx="3" ry="4.4" fill="#FFFFFF"/>
    <path d="M29.2 46l-6.5-4.5M28.8 48.5l-7.5-.5M29.2 51l-6.2 4M34.8 46l6.5-4.5M35.2 48.5l7.5-.5M34.8 51l6.2 4" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
  `,
  thor: `
    <!-- Mjolnir (martillo asgardiano) asomando detrás del hombro -->
    <rect x="44" y="34" width="11" height="7" rx="1.6" transform="rotate(-18 49.5 37.5)" fill="#CBD5E1" stroke="#64748B" stroke-width="1"/>
    <line x1="48" y1="41" x2="45" y2="50" stroke="#92400E" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#1E293B" stroke="#64748B" stroke-width="1"/>
    <path d="M11.5 58c1-7 4-13.5 9.2-18l-2 18Z M52.5 58c-1-7-4-13.5-9.2-18l2 18Z" fill="#DC2626"/>
    <circle cx="25.5" cy="44.5" r="2.8" fill="#E2E8F0"/><circle cx="38.5" cy="44.5" r="2.8" fill="#E2E8F0"/>
    <circle cx="26.5" cy="52" r="2.6" fill="#CBD5E1"/><circle cx="37.5" cy="52" r="2.6" fill="#CBD5E1"/>
  `,
  joker: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#7E22CE"/>
    <polygon points="24.5,38 32,55 39.5,38" fill="#FACC15"/>
    <path d="M24.5 38 28 53M39.5 38 36 53" stroke="#581C87" stroke-width="2"/>
    <polygon points="32,42 28.2,40 28.2,44" fill="#16A34A"/><polygon points="32,42 35.8,40 35.8,44" fill="#16A34A"/>
    <circle cx="41.5" cy="46.5" r="2.6" fill="#FDE047" stroke="#FFFFFF" stroke-width="0.9"/>
  `,
  blackpanther: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#232836" stroke="#A855F7" stroke-width="1.15"/>
    <path d="M21.5 39.5q10.5 6.8 21 0" fill="none" stroke="#E2E8F0" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M25.5 42.5l-1 3.5M29 44l-.5 3.8M32 44.5v4M35 44l.5 3.8M38.5 42.5l1 3.5" stroke="#E2E8F0" stroke-width="1.6" stroke-linecap="round"/>
  `,

  // --- CINE & SERIES (10) ---
  vader: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#1F2430" stroke="#64748B" stroke-width="1.15"/>
    <rect x="24.5" y="43" width="15" height="11" rx="2" fill="#111827" stroke="#CBD5E1" stroke-width="1.4"/>
    <rect x="27" y="45.5" width="3.2" height="2.4" rx="0.5" fill="#EF4444"/>
    <rect x="33.8" y="45.5" width="3.2" height="2.4" rx="0.5" fill="#38BDF8"/>
    <line x1="27" y1="51" x2="37" y2="51" stroke="#CBD5E1" stroke-width="1.4"/>
  `,
  mando: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#64748B"/>
    <path d="M20 43.5h10v6.5h-8.5Z M44 43.5H34v6.5h8.5Z" fill="#CBD5E1"/>
    <polygon points="32,44.5 34,47 32,49.5 30,47" fill="#E2E8F0"/>
    <line x1="17" y1="54.5" x2="45" y2="39.5" stroke="#92400E" stroke-width="2.6" stroke-dasharray="3.2 2"/>
  `,
  trooper: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#F8FAFC"/>
    <path d="M21 43h10v7h-9Z M43 43H33v7h9Z" fill="#E2E8F0" stroke="#18181B" stroke-width="1.1"/>
    <rect x="25" y="53" width="14" height="3.2" rx="1" fill="#18181B"/>
  `,
  heisenberg: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#EAB308"/>
    <line x1="32" y1="38" x2="32" y2="58" stroke="#A16207" stroke-width="2"/>
    <path d="M40.5 46v3l-2.6 4.6h6.4L41.7 49v-3Z" fill="#38BDF8" stroke="#E0F2FE" stroke-width="0.9"/>
  `,
  hogwarts: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#232836" stroke="#64748B" stroke-width="1.1"/>
    <path d="M21 39.2q11 4.8 22 0" fill="none" stroke="#991B1B" stroke-width="4.6" stroke-linecap="round"/>
    <path d="M21 39.2q11 4.8 22 0" fill="none" stroke="#FBBF24" stroke-width="4.6" stroke-dasharray="3.2 4.2"/>
    <rect x="36" y="42" width="5.4" height="15" rx="1.6" fill="#991B1B"/>
    <line x1="36" y1="47" x2="41.4" y2="47" stroke="#FBBF24" stroke-width="2"/>
    <line x1="36" y1="52.5" x2="41.4" y2="52.5" stroke="#FBBF24" stroke-width="2"/>
  `,
  squid: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#E11D48"/>
    <line x1="32" y1="37.5" x2="32" y2="58" stroke="#18181B" stroke-width="2.2"/>
    <line x1="16" y1="53.5" x2="48" y2="53.5" stroke="#18181B" stroke-width="3.6"/>
    <rect x="29.5" y="51.4" width="5" height="4.2" rx="1" fill="#CBD5E1"/>
  `,
  wednesday: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#232836" stroke="#94A3B8" stroke-width="1.15"/>
    <polygon points="24,38 32,44.5 27,48.5" fill="#F8FAFC"/>
    <polygon points="40,38 32,44.5 37,48.5" fill="#F8FAFC"/>
    <circle cx="32" cy="51.5" r="1.4" fill="#F8FAFC"/>
  `,
  matrix: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#1F2430" stroke="#22C55E" stroke-opacity="0.65" stroke-width="1.15"/>
    <rect x="24" y="36.5" width="16" height="5.5" rx="2" fill="#232836" stroke="#22C55E" stroke-opacity="0.72" stroke-width="1.1"/>
    <path d="M26 45v9M32 43v13M38 45v9" stroke="#4ADE80" stroke-width="1.4" stroke-dasharray="2.5 2.5" opacity="0.75"/>
  `,
  ghostface: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#1F2430" stroke="#94A3B8" stroke-width="1.15"/>
    <path d="M22 40 28 58M42 40 36 58" stroke="#64748B" stroke-width="1.6"/>
  `,
  mario: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#DC2626"/>
    <rect x="22" y="39" width="4.8" height="19" fill="#2563EB"/>
    <rect x="37.2" y="39" width="4.8" height="19" fill="#2563EB"/>
    <rect x="22" y="48.5" width="20" height="9.5" fill="#2563EB"/>
    <circle cx="24.4" cy="51" r="2" fill="#FACC15"/><circle cx="39.6" cy="51" r="2" fill="#FACC15"/>
  `,

  // --- NUEVOS MÚSICA (Olivia Rodrigo & Coldplay) ---
  olivia: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#6D28D9" stroke="#C4B5FD" stroke-width="1"/>
    <!-- Choker negro con estrella plateada + tirantes grunge GUTS -->
    <path d="M22 39.2q10 3.2 20 0" fill="none" stroke="#18181B" stroke-width="3" stroke-linecap="round"/>
    <circle cx="32" cy="42.2" r="2.2" fill="#F8FAFC"/>
    <path d="M21 43v15M43 43v15M18 50h28" stroke="#A78BFA" stroke-width="1.5" opacity="0.65"/>
    <path d="M32 46.5l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.4Z" fill="#F8FAFC"/>
  `,
  coldplay: `
    <!-- Chaqueta oscura Music of the Spheres / Mylo Xyloto con rayas arcoíris y corazón planeta -->
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#1E2433" stroke="#64748B" stroke-width="1.1"/>
    <path d="M17 47.5h30" stroke="#EC4899" stroke-width="2.6"/>
    <path d="M15.5 50.5h33" stroke="#FACC15" stroke-width="2.6"/>
    <path d="M14 53.5h36" stroke="#38BDF8" stroke-width="2.6"/>
    <circle cx="32" cy="49" r="5" fill="#1E2433" stroke="#F8FAFC" stroke-width="1.3"/>
    <path d="M32 51.8c-2.2-1.8-3.4-3.2-2.2-4.4.9-.9 2.2-.1 2.2.9 0-1 1.3-1.8 2.2-.9 1.2 1.2 0 2.6-2.2 4.4Z" fill="#EC4899"/>
  `,

  // --- NUEVOS MARVEL (Loki & Dr. Strange) ---
  loki: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#14532D" stroke="#4ADE80" stroke-width="1"/>
    <path d="M21 38.5 32 49l11-10.5" fill="none" stroke="#F59E0B" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M19 45l13 8 13-8" fill="none" stroke="#FBBF24" stroke-width="1.8" stroke-linejoin="round"/>
    <circle cx="32" cy="49" r="2.4" fill="#FEF08A"/>
  `,
  strange: `
    <!-- Capa de Levitación carmesí con cuello alto dramático + Ojo de Agamotto verde brillante -->
    <path d="M13 40 18 28.5l8.5 11M51 40 46 28.5l-8.5 11" fill="#B91C1C" stroke="#FBBF24" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#1E3A8A"/>
    <path d="M20 40.5l12 10 12-10" fill="none" stroke="#DC2626" stroke-width="3.2" stroke-linejoin="round"/>
    <circle cx="32" cy="48.5" r="4.6" fill="#D97706" stroke="#FEF08A" stroke-width="1.2"/>
    <ellipse cx="32" cy="48.5" rx="2.6" ry="1.6" fill="#22C55E"/>
  `,

  // --- NUEVOS VIDEOJUEGOS (16) ---
  hk_knight: `
    <!-- Aguijón (Old Nail) asomando detrás + capa desgarrada azul pizarra -->
    <path d="M42 40l9.5-10.5" stroke="#CBD5E1" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#334155" stroke="#94A3B8" stroke-width="1.1"/>
    <path d="M22 39 18 58M32 40v18M42 39l4 19" stroke="#1E293B" stroke-width="1.8"/>
    <path d="M21 40.5q11 4.5 22 0" fill="none" stroke="#64748B" stroke-width="2" stroke-linecap="round"/>
  `,
  hk_hornet: `
    <!-- Aguja plateada con aro + capa carmesí ondeante -->
    <line x1="42" y1="41" x2="50.5" y2="30.5" stroke="#E2E8F0" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="51.8" cy="29" r="2.6" fill="none" stroke="#E2E8F0" stroke-width="1.6"/>
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#DC2626" stroke="#FCA5A5" stroke-width="0.9"/>
    <path d="M20 42 15 58M32 39v19M44 42l5 16" stroke="#991B1B" stroke-width="1.8"/>
  `,
  sts_ironclad: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#334155" stroke="#94A3B8" stroke-width="1.1"/>
    <path d="M15 41q17 6.5 34 0l-3 7q-14 5-28 0Z" fill="#B91C1C"/>
    <circle cx="32" cy="51.5" r="3.4" fill="#DC2626" stroke="#FBBF24" stroke-width="1.3"/>
  `,
  sts_silent: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#14532D" stroke="#4ADE80" stroke-width="1"/>
    <path d="M20 42l24 14M44 42 20 56" stroke="#052E16" stroke-width="2.8"/>
    <path d="M27.5 46l9 7.5M36.5 46l-9 7.5" stroke="#84CC16" stroke-width="2.2" stroke-linecap="round"/>
  `,
  sts_defect: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#1E3A8A" stroke="#60A5FA" stroke-width="1.1"/>
    <path d="M21 39.5q11 4.5 22 0" fill="none" stroke="#93C5FD" stroke-width="2"/>
    <!-- 3 Orbes clásicos: Rayo, Escarcha y Oscuridad -->
    <circle cx="24" cy="49.5" r="3.4" fill="#FACC15" stroke="#FEF9C3" stroke-width="0.9"/>
    <circle cx="32" cy="47.5" r="3.4" fill="#38BDF8" stroke="#E0F2FE" stroke-width="0.9"/>
    <circle cx="40" cy="49.5" r="3.4" fill="#9333EA" stroke="#E9D5FF" stroke-width="0.9"/>
  `,
  val_jett: `
    <!-- Kunais cian flotantes + chaqueta táctica blanca y azul de Jett -->
    <path d="M11 44l5-6M53 44l-5-6" stroke="#7DD3FC" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#0284C7"/>
    <path d="M16 41c4-2.5 10-3.8 16-3.8s12 1.3 16 3.8l-5 17H21Z" fill="#F8FAFC"/>
    <path d="M23 38.5q9 5.5 18 0" fill="none" stroke="#0EA5E9" stroke-width="2.8" stroke-linecap="round"/>
    <line x1="32" y1="43" x2="32" y2="58" stroke="#0284C7" stroke-width="1.8"/>
  `,
  val_omen: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#1E1B4B" stroke="#818CF8" stroke-width="1.15"/>
    <path d="M15 47l10-3M14 52l11-2M49 47l-10-3M50 52l-11-2" stroke="#94A3B8" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="32" cy="49.5" r="4" fill="#050814" stroke="#38BDF8" stroke-width="1.6"/>
  `,
  val_cypher: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1"/>
    <polygon points="24,38 32,54 40,38" fill="#1E293B"/>
    <path d="M24 38 28 54M40 38 36 54" stroke="#38BDF8" stroke-width="1.5"/>
  `,
  val_reyna: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#231932" stroke="#C026D3" stroke-width="1.15"/>
    <path d="M22 38.5 32 49l10-10.5" fill="none" stroke="#E879F9" stroke-width="2.2"/>
    <circle cx="32" cy="50" r="4.2" fill="#C026D3" stroke="#F5D0FE" stroke-width="1.3"/>
  `,
  lol_jinx: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#1F2430" stroke="#64748B" stroke-width="1.1"/>
    <path d="M20 40 44 57M44 40 20 57" stroke="#EC4899" stroke-width="3.6"/>
    <circle cx="32" cy="48.5" r="3" fill="#06B6D4" stroke="#F8FAFC" stroke-width="1.1"/>
  `,
  lol_yasuo: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#1E3A5F" stroke="#60A5FA" stroke-width="1"/>
    <!-- Hombrera blindada asimétrica + banda de viento azul cielo -->
    <path d="M11 49c1.5-5.5 5.5-9.5 11.5-11.2l3 8.2-13 5Z" fill="#94A3B8" stroke="#E2E8F0" stroke-width="0.9"/>
    <path d="M21 41l24 14" stroke="#38BDF8" stroke-width="3.6" stroke-linecap="round"/>
  `,
  lol_teemo: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#15803D"/>
    <path d="M21 39.2q11 6 22 0l-4 7q-7 3.5-14 0Z" fill="#DC2626"/>
    <circle cx="32" cy="49.5" r="3.4" fill="#FACC15" stroke="#92400E" stroke-width="1"/>
  `,
  link: `
    <!-- Espada Maestra asomando detrás del hombro -->
    <path d="M43 40l7-10" stroke="#1D4ED8" stroke-width="3" stroke-linecap="round"/>
    <path d="M45 33l5 3.5" stroke="#FACC15" stroke-width="2" stroke-linecap="round"/>
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#16A34A"/>
    <line x1="18" y1="56" x2="43" y2="39" stroke="#92400E" stroke-width="3.6" stroke-linecap="round"/>
    <polygon points="32,44 35.5,50 28.5,50" fill="#FACC15"/>
  `,
  masterchief: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="#3F6212" stroke="#84CC16" stroke-width="1.05"/>
    <path d="M19 42h26l-3 10H22Z" fill="#4D7C0F" stroke="#1A2E05" stroke-width="1.2" stroke-linejoin="round"/>
    <rect x="27" y="45" width="10" height="4.2" rx="1" fill="#1A2E05"/>
    <line x1="29.5" y1="47.1" x2="34.5" y2="47.1" stroke="#FEF08A" stroke-width="1.4"/>
  `,
  kratos: `
    <path d="M10.5 58c1.4-12.5 9-20.8 21.5-20.8S52.1 45.5 53.5 58H10.5Z" fill="currentColor"/>
    <!-- Tatuaje espartano carmesí + hombrera de piel y correa de cuero -->
    <path d="M22 39.5l14 18.5" stroke="#DC2626" stroke-width="4.4" stroke-linecap="round"/>
    <path d="M40 38.5c6 2.5 11 8 13.5 16.5l-9.5-2.5-6-11.5Z" fill="#57534E" stroke="#A8A29E" stroke-width="1.1"/>
    <line x1="17" y1="54" x2="44" y2="40" stroke="#78350F" stroke-width="3" stroke-linecap="round"/>
    <circle cx="38" cy="43.5" r="2.4" fill="#FBBF24"/>
  `,
  minecraft: `
    <!-- Peto de Diamante cuadrado pixelado -->
    <path d="M13 58V42h6v-3.5h26V42h6v16H13Z" fill="#06B6D4" stroke="#67E8F9" stroke-width="1.2" stroke-linejoin="miter"/>
    <rect x="24" y="38.5" width="16" height="5" fill="#164E63"/>
    <rect x="17" y="45" width="8" height="3.5" fill="#CFFAFE" opacity="0.8"/>
  `,
};

const PLAYER_AVATAR_AURAS_SVG = {
  none: ``,
  menacing: `
    <g stroke="#FDE68A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.82">
      <path d="M7 15h6.5v5.5h-6M15 13v2M17.2 13v2"/>
      <path d="M49.5 22.5H55v4.8h-5M56.2 20.8v1.8M58.2 20.8v1.8"/>
      <path d="M6.5 34.5h4.8v4.2h-4.4"/>
    </g>
  `,
  music: `
    <g fill="#FDE68A" stroke="#FDE68A" stroke-width="1.5" stroke-linecap="round" opacity="0.84">
      <circle cx="9.5" cy="24" r="2"/><path d="M11.5 24V14l5-1.5v2" fill="none"/>
      <circle cx="52.5" cy="21" r="2"/><path d="M54.5 21V11.5l4-1.2" fill="none"/>
      <path d="M8 34c2-1.5 4-1.5 6 0M50 35c2-1.5 4-1.5 6 0" fill="none" opacity="0.65"/>
    </g>
  `,
  sparks: `
    <g stroke="#FDE68A" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.84">
      <path d="M11.5 11.5 8 18.5h4l-2.5 7"/>
      <path d="M52.5 10 56 17h-4l2.5 7"/>
      <path d="M8.5 36 13 39l-3 5"/>
      <path d="M55.5 36 51 39l3 5"/>
    </g>
  `,
  web: `
    <g stroke="#FFFFFF" stroke-width="1" opacity="0.36">
      <circle cx="32" cy="28" r="24" stroke-dasharray="3 3"/>
      <circle cx="32" cy="28" r="16"/>
      <line x1="8" y1="14" x2="56" y2="42"/><line x1="56" y1="14" x2="8" y2="42"/>
      <line x1="32" y1="4" x2="32" y2="52"/>
    </g>
  `,
  wings: `
    <g fill="currentColor" opacity="0.34" stroke="#FFFFFF" stroke-opacity="0.48" stroke-width="1">
      <path d="M18 42C8 36 4 24 6 14c5 4 9 9 13 15"/>
      <path d="M46 42c10-6 14-18 12-28-5 4-9 9-13 15"/>
    </g>
  `,
  flames: `
    <g fill="#F97316" opacity="0.58">
      <path d="M10 46c-3-4-2-10 2-14-.2 3 1.2 4.5 2.4 5-.4-3 1.2-6 3.5-8-.2 3.5 1.5 6 1.5 10.5 0 3.8-2.2 6.5-5.4 6.5Z"/>
      <path d="M54 46c3-4 2-10-2-14 .2 3-1.2 4.5-2.4 5 .4-3-1.2-6-3.5-8 .2 3.5-1.5 6-1.5 10.5 0 3.8 2.2 6.5 5.4 6.5Z"/>
    </g>
  `,
  orbit: `
    <g fill="none" stroke="#FDE68A" stroke-width="1.3" opacity="0.64">
      <ellipse cx="32" cy="28" rx="27" ry="9.5" transform="rotate(-20 32 28)" stroke-dasharray="4 3"/>
      <circle cx="54" cy="18" r="2.2" fill="#FDE68A"/>
      <circle cx="10" cy="37" r="1.6" fill="#FFFFFF"/>
    </g>
  `,
  arcane: `
    <g fill="none" stroke="#FDE68A" stroke-width="1.2" opacity="0.58">
      <circle cx="32" cy="28" r="25" stroke-dasharray="2.5 3.5"/>
      <circle cx="32" cy="28" r="20"/>
      <polygon points="32,5 52,40 12,40" opacity="0.45"/>
    </g>
  `,
  stars: `
    <g fill="#FDE68A" opacity="0.84">
      <path d="M11 14l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1 1-2.4Z"/>
      <path d="M53 16l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2Z"/>
      <circle cx="13" cy="36" r="1.5" fill="#FFFFFF" opacity="0.72"/>
      <circle cx="52" cy="35" r="1.5" fill="#FFFFFF" opacity="0.72"/>
    </g>
  `,

  void: `
    <g fill="none" stroke="#818CF8" stroke-width="1.5" stroke-linecap="round" opacity="0.72">
      <path d="M9 44c-2-6 1-11 4-14M55 44c2-6-1-11-4-14"/>
      <circle cx="10.5" cy="18" r="2.2" fill="#38BDF8" stroke="none"/>
      <circle cx="53.5" cy="20" r="2.2" fill="#C084FC" stroke="none"/>
      <circle cx="14" cy="31" r="1.4" fill="#818CF8" stroke="none"/>
      <circle cx="50" cy="33" r="1.4" fill="#38BDF8" stroke="none"/>
    </g>
  `,
  confetti: `
    <g opacity="0.88">
      <circle cx="10" cy="16" r="2.1" fill="#EC4899"/>
      <rect x="50" y="13" width="4.2" height="2.4" rx="0.8" transform="rotate(-24 52 14)" fill="#38BDF8"/>
      <circle cx="53.5" cy="28" r="2.1" fill="#FACC15"/>
      <rect x="8" y="30" width="4.4" height="2.4" rx="0.8" transform="rotate(28 10 31)" fill="#A78BFA"/>
      <path d="M13 40l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1Z" fill="#34D399"/>
      <path d="M51 39l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1Z" fill="#F472B6"/>
    </g>
  `,
};

function getDefaultPlayerAvatar(name = '') {
  const key = normName(name) || 'player';
  const commonList = PLAYER_AVATAR_THEMES.filter((t) => t.cat === 'common');
  const chosen = commonList[hashStringIndex(`${key}:theme`, commonList.length)] || PLAYER_AVATAR_THEMES[0];
  return { head: chosen.id, body: chosen.id, aura: 'none' };
}

function normalizePlayerAvatar(raw, name = '') {
  const def = getDefaultPlayerAvatar(name);
  const src = (raw && typeof raw === 'object') ? raw : {};
  const validHead = src.head && PLAYER_AVATAR_HEADS_SVG[src.head] ? src.head : def.head;
  const validBody = src.body && PLAYER_AVATAR_BODIES_SVG[src.body] ? src.body : def.body;
  const validAura = src.aura && (src.aura in PLAYER_AVATAR_AURAS_SVG) ? src.aura : def.aura;
  return { head: validHead, body: validBody, aura: validAura };
}

function randomizePlayerAvatar() {
  const pickTheme = () => PLAYER_AVATAR_THEMES[Math.floor(Math.random() * PLAYER_AVATAR_THEMES.length)].id;
  const pickAura = () => (Math.random() < 0.65
    ? PLAYER_AVATAR_AURAS[1 + Math.floor(Math.random() * (PLAYER_AVATAR_AURAS.length - 1))].id
    : 'none');
  const head = pickTheme();
  const body = Math.random() < 0.55 ? pickTheme() : head;
  return { head, body, aura: pickAura() };
}

function renderPlayerAvatarSvg(avatarOrName, { size = 64, profileColor = '', className = '', previewPart = '' } = {}) {
  const isName = typeof avatarOrName === 'string';
  const prof = isName ? getPlayerProfile(avatarOrName) : null;
  const av = normalizePlayerAvatar(isName ? prof?.avatar : avatarOrName, isName ? avatarOrName : '');
  const col = profileColor || prof?.color || '#38BDF8';
  const clsAttr = className ? ` class="${className}"` : '';

  const auraSvg = previewPart === 'head' || previewPart === 'body' ? '' : (PLAYER_AVATAR_AURAS_SVG[av.aura] || '');
  const bodySvg = previewPart === 'head'
    ? `<path d="M16 58c1.5-8 6.5-13.5 16-13.5s14.5 5.5 16 13.5H16Z" fill="currentColor" opacity="0.24"/>`
    : (PLAYER_AVATAR_BODIES_SVG[av.body] || PLAYER_AVATAR_BODIES_SVG.meeple);
  const headSvg = previewPart === 'body'
    ? `<circle cx="32" cy="22" r="9.5" fill="currentColor" opacity="0.24"/>`
    : (PLAYER_AVATAR_HEADS_SVG[av.head] || PLAYER_AVATAR_HEADS_SVG.meeple);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" style="color:${col};"${clsAttr} aria-hidden="true">${auraSvg}${bodySvg}${headSvg}</svg>`;
}

function getPlayerProfile(name) {
  const clean = String(name || '').trim();
  const key = clean.toLowerCase();
  const saved = key ? playerProfiles[key] : null;
  const defaultColor = key
    ? PLAYER_AVATAR_COLORS[hashStringIndex(key, PLAYER_AVATAR_COLORS.length)]
    : '#64748B';
  return {
    key,
    name: saved?.name || clean || 'Jugador',
    color: saved?.color || defaultColor,
    initials: (saved?.initials && saved.initials.trim()) ? saved.initials.trim().slice(0, 2).toUpperCase() : computeDefaultInitials(clean),
    avatar: normalizePlayerAvatar(saved?.avatar, saved?.name || clean),
    hasCustomAvatar: Boolean(saved?.avatar && typeof saved.avatar === 'object' && (saved.avatar.head || saved.avatar.body)),
    isCustom: Boolean(saved),
  };
}

function getPlayerColor(name) {
  return getPlayerProfile(name).color;
}

const PLAYER_DARK_SURFACE_COLORS = {
  '#227554': '#34D399',
  '#d48a17': '#FBBF24',
  '#2563eb': '#60A5FA',
  '#d04e36': '#F87171',
  '#7c3aed': '#A78BFA',
  '#0d9488': '#2DD4BF',
  '#e11d48': '#FB7185',
  '#0284c7': '#38BDF8',
  '#a21caf': '#E879F9',
  '#65a30d': '#A3E635',
  '#ea580c': '#FB923C',
  '#475569': '#CBD5E1',
};

function getPlayerColorOnDark(name) {
  const hex = String(getPlayerColor(name) || '#34D399').trim().toLowerCase();
  if (PLAYER_DARK_SURFACE_COLORS[hex]) return PLAYER_DARK_SURFACE_COLORS[hex];
  const m = hex.match(/^#([0-9a-f]{6})$/);
  if (!m) return hex;
  const r = parseInt(m[1].slice(0, 2), 16);
  const g = parseInt(m[1].slice(2, 4), 16);
  const b = parseInt(m[1].slice(4, 6), 16);
  // Mezcla suave hacia blanco para garantizar contraste nítido sobre fondos oscuros
  const lift = (c) => Math.min(255, Math.round(c + (255 - c) * 0.42));
  return `rgb(${lift(r)}, ${lift(g)}, ${lift(b)})`;
}

function renderPlayerAvatarHtml(name, sizeClass = 'w-6 h-6 text-[10px]') {
  const prof = getPlayerProfile(name);
  return `<span class="${sizeClass} rounded-full inline-flex items-center justify-center font-display font-extrabold text-white shrink-0 shadow-2xs select-none" style="background:${prof.color};" title="${esc(prof.name)}">${esc(prof.initials)}</span>`;
}

function renameOrMergePlayer(oldName, newName) {
  const oldClean = String(oldName || '').trim();
  const newClean = String(newName || '').trim();
  const oldKey = oldClean.toLowerCase();
  const newKey = newClean.toLowerCase();
  if (!oldKey || !newKey) return { updatedMatches: 0 };
  if (oldClean === newClean) return { updatedMatches: 0 };

  const hasSheetsUrl = Boolean(syncState.apiUrl || getSavedSheetsUrl());
  let updatedMatches = 0;

  matchHistory.forEach((m) => {
    let changed = false;
    (m.players || []).forEach((p) => {
      if (normName(p.name) === oldKey) {
        p.name = newClean;
        changed = true;
      }
    });

    // Evita duplicados si fusionamos dos perfiles que ya estaban juntos en la misma partida
    if (changed && Array.isArray(m.players)) {
      const seenKeys = new Set();
      m.players = m.players.filter((p) => {
        const pk = normName(p.name);
        if (seenKeys.has(pk)) return false;
        seenKeys.add(pk);
        return true;
      });
    }

    if (changed && Array.isArray(m.meta?.breakdown)) {
      m.meta.breakdown.forEach((b) => {
        if (normName(b.jugador) === oldKey) b.jugador = newClean;
      });
    }

    if (changed) {
      // Reconstruye winnerLabel si contenía el nombre antiguo
      const g = getGameById(m.gameId);
      if (getMatchScoringType(m) !== 'coop') {
        const winners = (m.players || []).filter((p) => p.winner);
        if ((m.players || []).length === 1) {
          m.winnerLabel = `${m.players[0].name} (Solitario)`;
        } else if (winners.length > 1) {
          m.winnerLabel = `Empate: ${winners.map((w) => w.name).join(' y ')}`;
        } else if (winners.length === 1) {
          m.winnerLabel = winners[0].name;
        }
      }
      if (hasSheetsUrl) {
        if (m.source === 'sheets' && !m.pendingReplaceId) {
          m.pendingReplaceId = m.id;
        }
        m.pendingSync = true;
      }
      updatedMatches++;
    }
  });

  // Actualiza el borrador actual si contenía al jugador antiguo
  let draftChanged = false;
  (draft.players || []).forEach((p) => {
    if (normName(p.name) === oldKey) {
      p.name = newClean;
      draftChanged = true;
    }
  });
  if (draftChanged) saveDraftLocal();

  // Migra valoraciones, favoritos y marcas de tiempo de Ludoteca al nuevo perfil
  let gamesProfileMoved = false;
  const moveNow = Date.now();
  games.forEach((g) => {
    if (g.ratingsByPlayer && g.ratingsByPlayer[oldKey] !== undefined) {
      if (!g.ratingUpdatedAtByPlayer) g.ratingUpdatedAtByPlayer = {};
      if (g.ratingsByPlayer[newKey] === undefined) {
        g.ratingsByPlayer[newKey] = g.ratingsByPlayer[oldKey];
        g.ratingUpdatedAtByPlayer[newKey] = moveNow;
      }
      if (oldKey !== newKey) {
        delete g.ratingsByPlayer[oldKey];
        g.ratingUpdatedAtByPlayer[oldKey] = moveNow;
      }
      gamesProfileMoved = true;
    }
    if (g.favoritesByPlayer && g.favoritesByPlayer[oldKey]) {
      if (!g.favoriteUpdatedAtByPlayer) g.favoriteUpdatedAtByPlayer = {};
      g.favoritesByPlayer[newKey] = true;
      g.favoriteUpdatedAtByPlayer[newKey] = moveNow;
      if (oldKey !== newKey) {
        delete g.favoritesByPlayer[oldKey];
        g.favoriteUpdatedAtByPlayer[oldKey] = moveNow;
      }
      gamesProfileMoved = true;
    }
  });
  if (gamesProfileMoved) {
    migrateGameRatingsToProfiles(games);
    saveGamesLocal();
  }
  if (normName(uiState.shelfProfileKey) === oldKey) {
    setActiveShelfProfile(newKey);
  }

  // Actualiza filtros de Stats si apuntaban al nombre antiguo
  if (normName(uiState.statsPlayerA) === oldKey) uiState.statsPlayerA = newClean;
  if (normName(uiState.statsPlayerB) === oldKey) uiState.statsPlayerB = newClean;

  // Actualiza perfiles guardados
  const oldProf = playerProfiles[oldKey];
  const existingNewProf = playerProfiles[newKey];
  if (oldKey !== newKey) {
    if (oldProf && !existingNewProf) {
      playerProfiles[newKey] = {
        name: newClean,
        color: oldProf.color,
        initials: computeDefaultInitials(newClean),
        ...(oldProf.avatar ? { avatar: normalizePlayerAvatar(oldProf.avatar, newClean) } : {}),
      };
    } else if (existingNewProf) {
      existingNewProf.name = newClean;
      if (!existingNewProf.avatar && oldProf?.avatar) {
        existingNewProf.avatar = normalizePlayerAvatar(oldProf.avatar, newClean);
      }
    }
    delete playerProfiles[oldKey];
  } else if (oldProf) {
    oldProf.name = newClean;
  }

  // Limpia flags de oculto/eliminado tras renombrar o fusionar
  if (oldKey !== newKey && hiddenProfileKeys.includes(oldKey)) {
    hiddenProfileKeys = hiddenProfileKeys.filter((x) => x !== oldKey);
    saveHiddenProfilesLocal();
  }
  if (deletedProfileKeys.includes(newKey)) {
    deletedProfileKeys = deletedProfileKeys.filter((x) => x !== newKey);
    saveDeletedProfilesLocal();
  }

  // Actualiza lista de frecuentes
  frequentPlayers = frequentPlayers.map((n) => (normName(n) === oldKey ? newClean : n));
  savePlayerProfilesLocal();
  saveHistoryLocal();
  rebuildFrequentPlayersFromHistory();
  renderSyncBadge();
  return { updatedMatches };
}

function openPlayerProfilesModal() {
  const collectAllPlayers = () => {
    const statsMap = new Map();
    // Desde el historial (si tiene partidas siempre aparece)
    matchHistory.forEach((m) => {
      (m.players || []).forEach((p) => {
        const clean = String(p.name || '').trim();
        const key = clean.toLowerCase();
        if (!key) return;
        if (!statsMap.has(key)) statsMap.set(key, { key, name: clean, plays: 0, wins: 0 });
        const st = statsMap.get(key);
        st.plays += 1;
        if (p.winner) st.wins += 1;
      });
    });
    // Desde perfiles guardados y frecuentes (omitiendo perfiles sin partidas ya eliminados)
    Object.values(playerProfiles).forEach((prof) => {
      const clean = String(prof?.name || '').trim();
      const key = clean.toLowerCase();
      if (key && !isProfileDeleted(key) && !statsMap.has(key)) {
        statsMap.set(key, { key, name: clean, plays: 0, wins: 0 });
      }
    });
    frequentPlayers.forEach((n) => {
      const clean = String(n || '').trim();
      const key = clean.toLowerCase();
      if (key && !isProfileDeleted(key) && !statsMap.has(key)) {
        statsMap.set(key, { key, name: clean, plays: 0, wins: 0 });
      }
    });
    return Array.from(statsMap.values())
      .map((item) => ({ ...item, hidden: isProfileHidden(item.key) }))
      .sort((a, b) => (b.plays - a.plays) || a.name.localeCompare(b.name, 'es'));
  };

  let editingKey = null;
  let tempColor = '';
  let tempInitials = '';
  let tempRename = '';
  let tempAvatar = null;
  let avatarSlot = 'full'; // 'full' | 'head' | 'body' | 'aura'
  let avatarCat = 'jojo';  // 'common' | 'jojo' | 'onepiece' | 'anime' | 'comics' | 'screen'
  let tempMergeTarget = '';
  let confirmDeleteKey = '';

  const eyeSvg = `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`;
  const eyeOffSvg = `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/></svg>`;

  const toggleHideForKey = (key, name) => {
    const listNow = collectAllPlayers();
    const currentlyHidden = isProfileHidden(key);
    if (!currentlyHidden) {
      const visibleCount = listNow.filter((p) => !p.hidden).length;
      if (visibleCount <= 1) {
        showToast('Deja al menos 1 perfil visible', 'neutral');
        return;
      }
    }
    setProfileHidden(key, !currentlyHidden, name);
    try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
    renderActiveTab();
    renderProfilesModal();
    showToast(
      !currentlyHidden
        ? `${name} oculto en Registrar y Ludoteca`
        : `${name} visible de nuevo en Registrar y Ludoteca`,
      'neutral'
    );
  };

  const renderProfilesModal = () => {
    const list = collectAllPlayers();

    if (editingKey) {
      const item = list.find((x) => x.key === editingKey);
      if (!item) { editingKey = null; confirmDeleteKey = ''; renderProfilesModal(); return; }
      const prof = getPlayerProfile(item.name);
      if (!tempColor) tempColor = prof.color;
      if (!tempInitials) tempInitials = prof.initials;
      if (!tempRename) tempRename = item.name;
      if (!tempAvatar) tempAvatar = normalizePlayerAvatar(prof.avatar, item.name);
      const otherPlayers = list.filter((x) => x.key !== editingKey);
      const isHiddenNow = isProfileHidden(item.key);
      const isConfirmingDel = confirmDeleteKey === item.key;

      const previewInkCol = typeof getPlayerColorOnDark === 'function'
        ? (PLAYER_DARK_SURFACE_COLORS[String(tempColor || '').toLowerCase()] || tempColor)
        : tempColor;

      const headThemeMeta = PLAYER_AVATAR_THEMES.find((t) => t.id === tempAvatar.head);
      const bodyThemeMeta = PLAYER_AVATAR_THEMES.find((t) => t.id === tempAvatar.body);
      const isFused = tempAvatar.head !== tempAvatar.body;
      const comboCaption = isFused
        ? `Fusión: ${headThemeMeta?.label || tempAvatar.head} + ${bodyThemeMeta?.label || tempAvatar.body}`
        : `Conjunto: ${headThemeMeta?.label || tempAvatar.head}`;

      const filteredThemes = PLAYER_AVATAR_THEMES.filter((t) => t.cat === avatarCat);

      const categoryStripHtml = avatarSlot !== 'aura' ? `
        <div id="pp-av-cat-strip" class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          ${PLAYER_AVATAR_CATEGORIES.map((c) => {
            const cnt = PLAYER_AVATAR_THEMES.filter((t) => t.cat === c.id).length;
            const active = avatarCat === c.id;
            return `
              <button type="button" data-pp="av-cat" data-val="${c.id}" ${active ? 'data-pp-active-cat="1"' : ''}
                class="btn-tap shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition-all ${
                  active
                    ? 'bg-pine dark:bg-emeraldBrand text-white border-transparent shadow-2xs'
                    : 'bg-canvas dark:bg-surfaceDark text-inkMuted dark:text-white/65 border-black/[0.08] dark:border-white/10'
                }">
                ${esc(c.label)} <span class="opacity-65 font-mono-num text-[9.5px]">${cnt}</span>
              </button>
            `;
          }).join('')}
        </div>
      ` : '';

      const tileStyle = (active) => active
        ? `background:linear-gradient(155deg,#133025 0%,#0C1E17 100%); border:1.5px solid #D9B36C; color:#FFFFFF; box-shadow:0 4px 12px rgba(0,0,0,0.22), inset 0 0 0 1px rgba(217,179,108,0.28);`
        : `background:#0E1B16; border:1px solid rgba(255,255,255,0.10); color:rgba(241,245,249,0.88);`;

      const studioGridHtml = avatarSlot === 'aura' ? `
        <div class="grid grid-cols-3 gap-1.5 max-h-[264px] overflow-y-auto pr-0.5">
          ${PLAYER_AVATAR_AURAS.map((au) => {
            const active = tempAvatar.aura === au.id;
            return `
              <button type="button" data-pp="av-set-aura" data-val="${au.id}"
                class="btn-tap p-2 rounded-xl flex flex-col items-center gap-1 transition-all"
                style="${tileStyle(active)}">
                <span class="w-11 h-11 flex items-center justify-center">
                  ${renderPlayerAvatarSvg({ head: tempAvatar.head, body: tempAvatar.body, aura: au.id }, { size: 42, profileColor: previewInkCol })}
                </span>
                <span class="text-[10px] font-extrabold leading-tight truncate max-w-full">${esc(au.label)}</span>
              </button>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="grid grid-cols-3 gap-1.5 max-h-[264px] overflow-y-auto pr-0.5">
          ${filteredThemes.map((th) => {
            const isAct = avatarSlot === 'full'
              ? (tempAvatar.head === th.id && tempAvatar.body === th.id)
              : (avatarSlot === 'head' ? tempAvatar.head === th.id : tempAvatar.body === th.id);
            const prevAv = avatarSlot === 'full'
              ? { head: th.id, body: th.id, aura: th.aura || 'none' }
              : (avatarSlot === 'head'
                  ? { head: th.id, body: tempAvatar.body, aura: 'none' }
                  : { head: tempAvatar.head, body: th.id, aura: 'none' });
            const pPart = avatarSlot === 'full' ? '' : avatarSlot;
            const actName = avatarSlot === 'full' ? 'av-set-full' : (avatarSlot === 'head' ? 'av-set-head' : 'av-set-body');
            return `
              <button type="button" data-pp="${actName}" data-val="${th.id}"
                class="btn-tap p-2 rounded-xl flex flex-col items-center gap-1 transition-all"
                style="${tileStyle(isAct)}">
                <span class="w-11 h-11 flex items-center justify-center">
                  ${renderPlayerAvatarSvg(prevAv, { size: 44, profileColor: previewInkCol, previewPart: pPart })}
                </span>
                <span class="text-[10px] font-extrabold leading-tight truncate max-w-full">${esc(th.label)}</span>
              </button>
            `;
          }).join('')}
        </div>
      `;

      const bodyHtml = `
        <div class="space-y-4">
          <!-- Cabecera del perfil editado -->
          <div class="p-4 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 flex items-center gap-3.5">
            <span id="pp-preview-avatar" class="w-12 h-12 rounded-2xl inline-flex items-center justify-center font-display text-lg font-extrabold text-white shrink-0 shadow-sm ${isHiddenNow ? 'opacity-55' : ''}" style="background:${tempColor};">
              ${esc(tempInitials || computeDefaultInitials(tempRename))}
            </span>
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5 min-w-0">
                <div class="font-display text-base font-extrabold text-ink dark:text-white truncate">${esc(item.name)}</div>
                ${isHiddenNow ? `<span class="px-1.5 py-0.5 rounded-md bg-black/[0.06] dark:bg-white/10 text-[9.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/60 shrink-0">Oculto</span>` : ''}
              </div>
              <div class="text-xs text-inkMuted dark:text-white/55 tabular-nums">${item.wins}V / ${item.plays}P registradas</div>
            </div>
            <button type="button" data-pp="back" class="btn-tap px-2.5 py-1.5 rounded-xl bg-canvas dark:bg-surfaceDark border border-black/[0.08] dark:border-white/12 text-xs font-bold text-inkMuted dark:text-white/75">
              ← Lista
            </button>
          </div>

          <!-- Estudio de Silueta Temática (64 diseños × Cabeza / Cuerpo / Aura) -->
          <div class="p-3.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 space-y-3">
            <!-- Vista previa real sobre cabecera Acta -->
            <div class="p-3 rounded-2xl flex items-center gap-3.5 relative overflow-hidden"
              style="background:linear-gradient(135deg,#0B1A15 0%,#142F25 60%,#091410 100%); border:1.2px solid rgba(226,192,120,0.34);">
              <div class="w-[78px] h-[78px] rounded-xl shrink-0 flex items-center justify-center"
                style="background:radial-gradient(circle at 50% 55%, ${previewInkCol}3A, transparent 74%);">
                ${renderPlayerAvatarSvg(tempAvatar, { size: 74, profileColor: previewInkCol })}
              </div>
              <div class="min-w-0 flex-1">
                <div class="text-xs font-extrabold text-white">Silueta en Acta PNG</div>
                <div class="text-[11px] font-extrabold truncate mt-0.5" style="color:#FDE68A;">${esc(comboCaption)}</div>
                <p class="text-[10px] leading-snug mt-0.5" style="color:rgba(255,255,255,0.66);">
                  ${PLAYER_AVATAR_THEMES.length} personajes · mezcla cualquier cabeza, cuerpo y aura.
                </p>
                <div class="flex items-center gap-1.5 mt-2">
                  <button type="button" data-pp="av-random"
                    class="btn-tap px-2.5 py-1 rounded-lg text-[10.5px] font-extrabold text-white"
                    style="background:rgba(255,255,255,0.12); border:1px solid rgba(255,255,255,0.18);">
                    Mezclar al azar
                  </button>
                  <button type="button" data-pp="av-reset"
                    class="btn-tap px-2.5 py-1 rounded-lg text-[10.5px] font-bold text-white/60">
                    Reiniciar
                  </button>
                </div>
              </div>
            </div>

            <!-- Selector de pieza: Conjunto | Cabeza | Cuerpo | Aura -->
            <div class="grid grid-cols-4 gap-1 p-1 rounded-xl bg-canvas dark:bg-surfaceDark border border-black/[0.06] dark:border-white/10">
              ${[
                { id: 'full', label: 'Conjunto' },
                { id: 'head', label: 'Cabeza' },
                { id: 'body', label: 'Cuerpo' },
                { id: 'aura', label: 'Aura' },
              ].map((tb) => `
                <button type="button" data-pp="av-slot" data-val="${tb.id}"
                  class="btn-tap py-1.5 rounded-lg text-[11px] font-extrabold transition-all ${
                    avatarSlot === tb.id
                      ? 'bg-white dark:bg-surfaceDarkAlt text-ink dark:text-white shadow-2xs'
                      : 'text-inkMuted dark:text-white/55'
                  }">
                  ${tb.label}
                </button>
              `).join('')}
            </div>

            ${categoryStripHtml}
            ${studioGridHtml}
          </div>

          <!-- Color fijo -->
          <div class="space-y-2">
            <div class="text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55">Color fijo en gráficas y avatares</div>
            <div class="grid grid-cols-6 gap-2">
              ${PLAYER_AVATAR_COLORS.map((col) => `
                <button type="button" data-pp="pick-color" data-val="${col}"
                  class="btn-tap h-9 rounded-xl border-2 flex items-center justify-center ${tempColor === col ? 'border-ink dark:border-white scale-105 shadow-xs' : 'border-transparent'}"
                  style="background:${col};" aria-label="Color ${col}">
                  ${tempColor === col ? `<svg class="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>` : ''}
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Iniciales y Nombre -->
          <div class="grid grid-cols-[1fr_92px] gap-2.5">
            <div>
              <label for="pp-rename-input" class="block text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55 mb-1.5">Nombre</label>
              <input id="pp-rename-input" type="text" maxlength="24" value="${esc(tempRename)}"
                class="w-full h-10 input-pro rounded-xl px-3 text-xs font-bold text-ink dark:text-white outline-none" />
            </div>
            <div>
              <label for="pp-initials-input" class="block text-[11px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/55 mb-1.5">Iniciales</label>
              <input id="pp-initials-input" type="text" maxlength="2" value="${esc(tempInitials)}" placeholder="AB"
                class="w-full h-10 text-center uppercase input-pro rounded-xl px-2 text-xs font-extrabold text-ink dark:text-white outline-none" />
            </div>
          </div>

          <!-- Visibilidad en Registrar y Ludoteca -->
          <div class="p-3.5 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 flex items-center justify-between gap-3">
            <div class="min-w-0">
              <div class="text-xs font-extrabold text-ink dark:text-white">
                ${isHiddenNow ? 'Oculto en Registrar y Ludoteca' : 'Visible en Registrar y Ludoteca'}
              </div>
              <p class="text-[11px] text-inkMuted dark:text-white/55 mt-0.5 leading-snug">
                ${isHiddenNow
                  ? 'No aparece en los accesos rápidos ni en la barra de Ludoteca. Sus partidas y Stats siguen intactos.'
                  : 'Ocúltalo si juegas poco con esta persona para despejar Registrar y Ludoteca sin borrar su historial.'}
              </p>
            </div>
            <button type="button" data-pp="toggle-hide-current"
              class="btn-tap shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold border ${
                isHiddenNow
                  ? 'bg-emeraldBrand text-white border-transparent'
                  : 'bg-canvas dark:bg-surfaceDark text-ink dark:text-white border-black/[0.10] dark:border-white/15'
              }">
              ${isHiddenNow ? eyeSvg : eyeOffSvg}
              <span>${isHiddenNow ? 'Mostrar' : 'Ocultar'}</span>
            </button>
          </div>

          ${otherPlayers.length > 0 ? `
            <!-- Fusionar duplicado -->
            <div class="p-3.5 rounded-2xl bg-amber-50/75 dark:bg-amber-500/10 border border-amber-400/35 space-y-2.5">
              <div>
                <div class="text-xs font-extrabold text-amber-950 dark:text-amber-200">Fusionar duplicado</div>
                <p class="text-[11px] text-amber-900/75 dark:text-amber-200/70 mt-0.5 leading-relaxed">
                  Si <strong>${esc(item.name)}</strong> es la misma persona que otro jugador, mueve todas sus partidas a ese perfil.
                </p>
              </div>
              <div class="flex flex-wrap gap-1.5">
                ${otherPlayers.map((op) => {
                  const sel = tempMergeTarget === op.name;
                  return `
                    <button type="button" data-pp="pick-merge" data-val="${esc(op.name)}"
                      class="btn-tap inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                        sel
                          ? 'bg-amber-600 text-white border-transparent shadow-xs'
                          : 'bg-white dark:bg-surfaceDark text-ink dark:text-white border-amber-400/35'
                      }">
                      ${renderPlayerAvatarHtml(op.name, 'w-5 h-5 text-[9px] ring-1 ring-white/25')}
                      <span>${esc(op.name)}</span>
                      <span class="text-[10px] opacity-75 tabular-nums">${op.plays}P</span>
                    </button>
                  `;
                }).join('')}
              </div>
              ${tempMergeTarget ? `
                <button type="button" data-pp="do-merge"
                  class="btn-tap w-full h-9 px-3 rounded-xl bg-amber-600 text-white text-xs font-extrabold">
                  Confirmar fusión en ${esc(tempMergeTarget)}
                </button>
              ` : ''}
            </div>
          ` : ''}

          <!-- Eliminar perfil -->
          ${item.plays === 0 ? `
            <div class="p-3.5 rounded-2xl bg-coralBrand/[0.07] dark:bg-coralBrand/12 border border-coralBrand/25 space-y-2.5">
              <div>
                <div class="text-xs font-extrabold text-coralBrand">Eliminar perfil</div>
                <p class="text-[11px] text-inkMuted dark:text-white/65 mt-0.5 leading-snug">
                  <strong>${esc(item.name)}</strong> no tiene partidas registradas. Puedes eliminarlo por completo de la app.
                </p>
              </div>
              ${isConfirmingDel ? `
                <div class="flex items-center gap-2">
                  <button type="button" data-pp="confirm-delete"
                    class="btn-tap flex-1 h-9 px-3 rounded-xl bg-coralBrand text-white text-xs font-extrabold">
                    Sí, eliminar definitivamente
                  </button>
                  <button type="button" data-pp="cancel-delete"
                    class="btn-tap h-9 px-3 rounded-xl bg-white dark:bg-surfaceDark border border-black/[0.10] dark:border-white/15 text-xs font-bold text-inkMuted dark:text-white/75">
                    Cancelar
                  </button>
                </div>
              ` : `
                <button type="button" data-pp="ask-delete"
                  class="btn-tap w-full h-9 px-3 rounded-xl bg-white dark:bg-surfaceDark border border-coralBrand/35 text-coralBrand text-xs font-extrabold">
                  Eliminar perfil de ${esc(item.name)}
                </button>
              `}
            </div>
          ` : `
            <div class="p-3 rounded-2xl bg-canvas/85 dark:bg-surfaceDark/60 border border-black/[0.06] dark:border-white/10 text-[11px] text-inkMuted dark:text-white/60 leading-relaxed">
              <strong class="text-ink dark:text-white/85">Protección de historial:</strong> este perfil tiene ${item.plays} ${item.plays === 1 ? 'partida registrada' : 'partidas registradas'}, por eso no se borra. Puedes <strong>ocultarlo</strong> arriba o <strong>fusionarlo</strong> con otro perfil.
            </div>
          `}
        </div>
      `;

      openModal({
        title: 'Editar Perfil de Jugador',
        subtitle: 'Color constante, visibilidad en Registrar/Ludoteca y fusión',
        bodyHtml,
        actions: [
          {
            label: 'Volver',
            keepOpen: true,
            onClick: () => {
              editingKey = null;
              tempColor = '';
              tempInitials = '';
              tempRename = '';
              tempAvatar = null;
              avatarSlot = 'full';
              tempMergeTarget = '';
              confirmDeleteKey = '';
              renderProfilesModal();
            },
          },
          {
            label: 'Guardar perfil',
            className: 'btn-tap px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emeraldBrand text-white',
            keepOpen: true,
            onClick: () => {
              const renInp = document.getElementById('pp-rename-input');
              const iniInp = document.getElementById('pp-initials-input');
              const finalName = (renInp?.value || tempRename || item.name).trim();
              if (!finalName) {
                showToast('Escribe un nombre válido', 'danger');
                return;
              }
              const finalInitials = (iniInp?.value || '').trim().slice(0, 2).toUpperCase() || computeDefaultInitials(finalName);

              let movedCount = 0;
              if (finalName !== item.name) {
                const res = renameOrMergePlayer(item.name, finalName);
                movedCount = res.updatedMatches;
              }
              const finalKey = finalName.toLowerCase();
              playerProfiles[finalKey] = {
                name: finalName,
                color: tempColor || getPlayerColor(finalName),
                initials: finalInitials,
                avatar: normalizePlayerAvatar(tempAvatar, finalName),
                updatedAtMs: Date.now(),
              };
              savePlayerProfilesLocal();
              rebuildFrequentPlayersFromHistory();

              editingKey = null;
              tempColor = '';
              tempInitials = '';
              tempRename = '';
              tempAvatar = null;
              avatarSlot = 'full';
              tempMergeTarget = '';
              confirmDeleteKey = '';
              renderActiveTab();
              renderProfilesModal();
              showToast(
                movedCount > 0
                  ? `Perfil actualizado (${movedCount} ${movedCount === 1 ? 'partida actualizada' : 'partidas actualizadas'})`
                  : `Perfil de ${finalName} guardado`,
                'success'
              );
            },
          },
        ],
      });

      const bodyEl = document.getElementById('modal-body');
      const actCatBtn = bodyEl?.querySelector('[data-pp-active-cat="1"]');
      if (actCatBtn) {
        try { actCatBtn.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' }); } catch (e) {}
      }
      const renInp = document.getElementById('pp-rename-input');
      const iniInp = document.getElementById('pp-initials-input');
      if (renInp) renInp.addEventListener('input', (e) => { tempRename = e.target.value; });
      if (iniInp) {
        iniInp.addEventListener('input', (e) => {
          tempInitials = e.target.value.toUpperCase();
          const prev = document.getElementById('pp-preview-avatar');
          if (prev) prev.textContent = tempInitials || computeDefaultInitials(tempRename);
        });
      }

      bodyEl.onclick = (e) => {
        const el = e.target.closest('[data-pp]');
        if (!el) return;
        const act = el.dataset.pp;
        if (act === 'back') {
          editingKey = null; tempColor = ''; tempInitials = ''; tempRename = ''; tempAvatar = null; avatarSlot = 'full'; tempMergeTarget = ''; confirmDeleteKey = '';
          renderProfilesModal();
        } else if (act === 'pick-color') {
          tempColor = el.dataset.val;
          renderProfilesModal();
        } else if (act === 'av-slot') {
          avatarSlot = el.dataset.val || 'full';
          renderProfilesModal();
        } else if (act === 'av-cat') {
          avatarCat = el.dataset.val || 'common';
          renderProfilesModal();
        } else if (act === 'av-set-full') {
          const id = el.dataset.val;
          const th = PLAYER_AVATAR_THEMES.find((t) => t.id === id);
          if (th && tempAvatar) {
            tempAvatar.head = th.id;
            tempAvatar.body = th.id;
            tempAvatar.aura = th.aura || 'none';
            try { if (navigator.vibrate) navigator.vibrate(6); } catch (err) {}
            renderProfilesModal();
          }
        } else if (act === 'av-set-head') {
          const id = el.dataset.val;
          if (id && tempAvatar) {
            tempAvatar.head = id;
            try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
            renderProfilesModal();
          }
        } else if (act === 'av-set-body') {
          const id = el.dataset.val;
          if (id && tempAvatar) {
            tempAvatar.body = id;
            try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
            renderProfilesModal();
          }
        } else if (act === 'av-set-aura') {
          const id = el.dataset.val;
          if (id && tempAvatar) {
            tempAvatar.aura = id;
            try { if (navigator.vibrate) navigator.vibrate(5); } catch (err) {}
            renderProfilesModal();
          }
        } else if (act === 'av-random') {
          tempAvatar = randomizePlayerAvatar();
          try { if (navigator.vibrate) navigator.vibrate(8); } catch (err) {}
          renderProfilesModal();
        } else if (act === 'av-reset') {
          tempAvatar = getDefaultPlayerAvatar(item.name);
          renderProfilesModal();
        } else if (act === 'toggle-hide-current') {
          toggleHideForKey(item.key, item.name);
        } else if (act === 'pick-merge') {
          tempMergeTarget = tempMergeTarget === el.dataset.val ? '' : el.dataset.val;
          renderProfilesModal();
        } else if (act === 'do-merge') {
          const target = (tempMergeTarget || '').trim();
          if (!target) {
            showToast('Elige el jugador destino para fusionar', 'neutral');
            return;
          }
          const res = renameOrMergePlayer(item.name, target);
          editingKey = null; tempColor = ''; tempInitials = ''; tempRename = ''; tempMergeTarget = ''; confirmDeleteKey = '';
          renderActiveTab();
          renderProfilesModal();
          showToast(`Fusionado en ${target} (${res.updatedMatches} ${res.updatedMatches === 1 ? 'partida' : 'partidas'})`, 'success');
        } else if (act === 'ask-delete') {
          confirmDeleteKey = item.key;
          renderProfilesModal();
        } else if (act === 'cancel-delete') {
          confirmDeleteKey = '';
          renderProfilesModal();
        } else if (act === 'confirm-delete') {
          const delRes = deletePlayerProfile(item.key);
          if (!delRes.ok) {
            showToast('No se puede eliminar un perfil con partidas registradas', 'danger');
            confirmDeleteKey = '';
            renderProfilesModal();
            return;
          }
          editingKey = null; tempColor = ''; tempInitials = ''; tempRename = ''; tempMergeTarget = ''; confirmDeleteKey = '';
          renderActiveTab();
          renderProfilesModal();
          showToast(`Perfil de ${item.name} eliminado`, 'neutral');
        }
      };
      return;
    }

    // Vista principal: lista de perfiles (activos + sección de ocultos) y añadir jugador fijo
    const rSys = typeof computeRatingSystem === 'function'
      ? computeRatingSystem(matchHistory, { includeTimeline: false, includeByMatch: false, maxHistory: 0 })
      : null;

    const visibleList = list.filter((p) => !p.hidden);
    const hiddenList = list.filter((p) => p.hidden);

    const renderProfileRowHtml = (p) => {
      const prof = getPlayerProfile(p.name);
      const rSt = rSys?.byKey?.[p.key] || null;
      const wr = p.plays > 0 ? Math.round((p.wins / p.plays) * 100) : 0;
      return `
        <div class="w-full p-2.5 pl-3 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-black/[0.08] dark:border-white/10 hover:border-emeraldBrand flex items-center justify-between gap-2 ${p.hidden ? 'opacity-75' : ''}">
          <button type="button" data-pp="edit-player" data-key="${esc(p.key)}"
            class="btn-tap flex items-center gap-3 min-w-0 flex-1 text-left">
            <span class="w-10 h-10 rounded-xl inline-flex items-center justify-center font-display text-sm font-extrabold text-white shrink-0 shadow-xs overflow-hidden ${p.hidden ? 'opacity-60' : ''}" style="background:${prof.hasCustomAvatar ? '#0E211A' : prof.color}; ${prof.hasCustomAvatar ? `border:1.5px solid ${prof.color};` : ''}">
              ${prof.hasCustomAvatar ? renderPlayerAvatarSvg(prof.avatar, { size: 36, profileColor: getPlayerColorOnDark(p.name) }) : esc(prof.initials)}
            </span>
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="text-sm font-extrabold text-ink dark:text-white truncate">${esc(p.name)}</span>
                ${rSt && rSt.currentStreak >= 2 ? renderStreakPillHtml(rSt.currentStreak) : ''}
              </div>
              <div class="text-[11px] text-inkMuted dark:text-white/55 tabular-nums truncate">
                ${p.wins}V / ${p.plays}P${p.plays > 0 ? ` (${wr}%)` : ' · Sin partidas'}${p.hidden ? ' · Oculto' : ''}
              </div>
            </div>
            ${rSt ? `<span class="px-2 py-0.5 rounded-lg bg-amber-500/14 text-amber-800 dark:text-amber-300 text-xs font-extrabold tabular-nums shrink-0">${rSt.note}</span>` : ''}
          </button>
          <div class="flex items-center gap-1 shrink-0">
            <button type="button" data-pp="toggle-hide" data-key="${esc(p.key)}" data-name="${esc(p.name)}"
              title="${p.hidden ? `Mostrar a ${esc(p.name)} en Registrar y Ludoteca` : `Ocultar a ${esc(p.name)} en Registrar y Ludoteca`}"
              aria-label="${p.hidden ? `Mostrar ${esc(p.name)}` : `Ocultar ${esc(p.name)}`}"
              class="btn-tap w-8 h-8 rounded-xl flex items-center justify-center border ${
                p.hidden
                  ? 'bg-emeraldBrand/12 text-emeraldBrand dark:text-emerald-300 border-emeraldBrand/25'
                  : 'bg-canvas dark:bg-surfaceDark text-inkMuted dark:text-white/55 border-black/[0.07] dark:border-white/10 hover:text-ink dark:hover:text-white'
              }">
              ${p.hidden ? eyeOffSvg : eyeSvg}
            </button>
            <button type="button" data-pp="edit-player" data-key="${esc(p.key)}"
              aria-label="Editar ${esc(p.name)}"
              class="btn-tap w-7 h-8 rounded-lg flex items-center justify-center text-inkMuted">
              <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m9 18 6-6-6-6"/></svg>
            </button>
          </div>
        </div>
      `;
    };

    const bodyHtml = `
      <div class="space-y-4">
        <div class="flex items-center gap-2">
          <input id="pp-new-player-input" type="text" maxlength="24" placeholder="Nuevo jugador habitual..."
            class="flex-1 h-10 input-pro rounded-xl px-3 text-xs font-semibold text-ink dark:text-white outline-none" />
          <button type="button" data-pp="create-player"
            class="btn-tap h-10 px-3.5 rounded-xl bg-pine dark:bg-emeraldBrand text-white text-xs font-extrabold shrink-0">
            + Añadir
          </button>
        </div>

        ${list.length > 0 ? `
          <div class="space-y-3">
            ${visibleList.length > 0 ? `
              <div class="space-y-2">
                ${visibleList.map(renderProfileRowHtml).join('')}
              </div>
            ` : ''}

            ${hiddenList.length > 0 ? `
              <div class="pt-2 border-t border-black/[0.07] dark:border-white/10 space-y-2">
                <div class="flex items-center justify-between px-0.5">
                  <span class="text-[10.5px] font-extrabold uppercase tracking-wider text-inkMuted dark:text-white/50">
                    Ocultos en Registrar y Ludoteca (${hiddenList.length})
                  </span>
                </div>
                ${hiddenList.map(renderProfileRowHtml).join('')}
              </div>
            ` : ''}
          </div>
        ` : `
          <div class="p-6 rounded-2xl bg-white dark:bg-surfaceDarkAlt border border-dashed border-black/[0.09] dark:border-white/15 text-center text-xs text-inkMuted dark:text-white/55">
            Añade tus jugadores habituales arriba o registra tu primera partida para personalizar colores e iniciales.
          </div>
        `}
      </div>
    `;

    openModal({
      title: 'Perfiles de Jugadores',
      subtitle: 'Toca el ojo para ocultar en Registrar/Ludoteca o toca el perfil para editar',
      bodyHtml,
      actions: [{ label: 'Cerrar' }],
    });

    const bodyEl = document.getElementById('modal-body');
    const newInp = document.getElementById('pp-new-player-input');
    const createNewProfile = () => {
      const val = (newInp?.value || '').trim();
      if (!val) return;
      const key = val.toLowerCase();
      if (deletedProfileKeys.includes(key)) {
        deletedProfileKeys = deletedProfileKeys.filter((x) => x !== key);
        saveDeletedProfilesLocal();
      }
      if (hiddenProfileKeys.includes(key)) {
        hiddenProfileKeys = hiddenProfileKeys.filter((x) => x !== key);
        saveHiddenProfilesLocal();
      }
      if (!playerProfiles[key]) {
        playerProfiles[key] = {
          name: val,
          color: getPlayerColor(val),
          initials: computeDefaultInitials(val),
          updatedAtMs: Date.now(),
        };
        savePlayerProfilesLocal();
      }
      if (!frequentPlayers.some((x) => normName(x) === key)) {
        frequentPlayers.push(val);
        try { localStorage.setItem(KEYS.PLAYERS, JSON.stringify(frequentPlayers)); } catch (e) {}
      }
      renderActiveTab();
      renderProfilesModal();
      showToast(`Jugador ${val} añadido`, 'success');
    };
    if (newInp) {
      newInp.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') { ev.preventDefault(); createNewProfile(); }
      });
    }

    bodyEl.onclick = (e) => {
      const el = e.target.closest('[data-pp]');
      if (!el) return;
      const act = el.dataset.pp;
      if (act === 'create-player') {
        createNewProfile();
      } else if (act === 'toggle-hide') {
        toggleHideForKey(el.dataset.key, el.dataset.name || el.dataset.key);
      } else if (act === 'edit-player') {
        editingKey = el.dataset.key;
        tempColor = ''; tempInitials = ''; tempRename = ''; tempAvatar = null; avatarSlot = 'full'; tempMergeTarget = ''; confirmDeleteKey = '';
        renderProfilesModal();
      }
    };
  };

  renderProfilesModal();
}

function savePendingDeletesLocal() {
  try { localStorage.setItem(KEYS.PENDING_DELETES, JSON.stringify(pendingDeletes)); } catch (e) {}
}

function saveActiveVeladaLocal() {
  try {
    if (activeVelada && activeVelada.id) {
      localStorage.setItem(KEYS.ACTIVE_VELADA, JSON.stringify(activeVelada));
    } else {
      localStorage.removeItem(KEYS.ACTIVE_VELADA);
    }
  } catch (e) {}
}

function saveTimerLocal() {
  try { localStorage.setItem(KEYS.TIMER, JSON.stringify(matchTimer)); } catch (e) {}
}

function saveTableToolsLocal() {
  try {
    localStorage.setItem(KEYS.TABLE_TOOLS, JSON.stringify({
      roundNum: tableToolsState.roundNum,
      turnIdx: tableToolsState.turnIdx,
      turnPresetSec: tableToolsState.turnPresetSec,
      turnSound: tableToolsState.turnSound,
    }));
  } catch (e) {}
}

function playTurnDoneAlert() {
  try {
    if (navigator.vibrate) navigator.vibrate([180, 90, 220]);
  } catch (e) {}
  if (!tableToolsState.turnSound) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.12);
      gain.gain.setValueAtTime(0.001, now + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.16, now + i * 0.12 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 0.26);
    });
  } catch (e) {}
}

function matchChronoKey(m) {
  const iso = normalizeDateToISO(m?.date, m?.createdAtMs);
  return `${iso}|${String(Number(m?.createdAtMs) || 0).padStart(15, '0')}`;
}

function getLatestPlayDateISO(gameId) {
  let latestIso = '';
  matchHistory.forEach((m) => {
    if (m.gameId !== gameId) return;
    const iso = normalizeDateToISO(m.date, m.createdAtMs);
    if (iso && (!latestIso || iso > latestIso)) latestIso = iso;
  });
  return latestIso || null;
}

function getDaysSinceLastPlay(gameId) {
  const latestIso = getLatestPlayDateISO(gameId);
  if (!latestIso) return null;
  const parts = latestIso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!parts) return 0;
  const matchMidnight = new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3])).getTime();
  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.max(0, Math.round((todayMidnight - matchMidnight) / 86400000));
}

function formatDustyLabel(days) {
  if (days === null) return 'Sin estrenar';
  if (days === 0) return 'Jugado hoy';
  if (days === 1) return 'Hace 1 día';
  if (days < 30) return `Hace ${days} días`;
  const months = Math.floor(days / 30);
  return months === 1 ? 'Hace 1 mes' : `Hace ${months} meses`;
}

function gameSupportsModeType(g, type) {
  if (type === 'all') return true;
  const pmLower = Array.isArray(g.playModes) ? g.playModes.map((x) => x.toLowerCase()) : [];
  const hasSolo = (Number(g.minPlayers) || 2) <= 1 || pmLower.some((p) => p.includes('solitario') || p.includes('automa'));
  const hasCoop = g.scoringType === 'coop' || pmLower.some((p) => p.includes('coop'));
  const hasComp = g.scoringType !== 'coop' || g.extraType === 'last_bullet';
  if (type === 'solo') return hasSolo;
  if (type === 'coop') return hasCoop;
  if (type === 'competitive') return hasComp;
  return true;
}

function getActiveTablePlayerPool() {
  const draftNames = draft.players.map((p) => p.name.trim()).filter(Boolean);
  const visibleFreq = frequentPlayers.filter((n) => !isProfileHidden(n) && !isProfileDeleted(n));
  const base = draftNames.length > 0 ? draftNames : visibleFreq.slice(0, 6);
  const merged = [...new Set([...base, ...tableToolsState.starterCustomPlayers])].filter(Boolean);
  return merged;
}

function toggleFavoriteGame(gameId, profileKey = null) {
  const g = games.find((x) => x.id === gameId);
  if (!g) return;
  const prof = profileKey
    ? (getShelfProfileCandidates().find((c) => c.key === normName(profileKey)) || getActiveShelfProfile())
    : getActiveShelfProfile();
  const next = !isGameFavoriteFor(g, prof.key);
  setGameFavoriteFor(g, next, prof.key);
  saveGamesLocal();
  try { if (navigator.vibrate) navigator.vibrate(6); } catch (e) {}

  let patchedInPlace = false;
  if (uiState.activeTab === 'shelf' && uiState.shelfSort !== 'favorites') {
    const shelfContainer = document.getElementById('view-shelf');
    if (shelfContainer) {
      const card = Array.from(shelfContainer.querySelectorAll('[data-shelf-card-id]')).find((el) => el.dataset.shelfCardId === g.id);
      const favBtn = card ? card.querySelector('.shelf-fav-btn') : null;
      if (favBtn) {
        favBtn.classList.toggle('is-fav', next);
        favBtn.title = next ? `Quitar de favoritos (${prof.name})` : `Marcar favorito (${prof.name})`;
        const starEl = favBtn.querySelector('.star-glyph');
        if (starEl) starEl.textContent = next ? '★' : '☆';

        const profBtn = Array.from(shelfContainer.querySelectorAll('[data-action="set-shelf-profile"]')).find((el) => el.dataset.key === prof.key);
        if (profBtn) {
          const ownedList = typeof getOwnedGames === 'function' ? getOwnedGames() : games;
          const newFavCount = ownedList.filter((item) => isGameFavoriteFor(item, prof.key)).length;
          let badgeEl = profBtn.querySelector('[data-shelf-prof-fav]');
          if (newFavCount > 0) {
            if (!badgeEl) {
              badgeEl = document.createElement('span');
              badgeEl.dataset.shelfProfFav = prof.key;
              badgeEl.className = 'inline-flex items-center gap-0.5 text-[10px] font-extrabold tabular-nums text-amber-700 dark:text-amber-300';
              profBtn.appendChild(badgeEl);
            }
            badgeEl.title = `${newFavCount} ${newFavCount === 1 ? 'juego favorito' : 'juegos favoritos'}`;
            badgeEl.innerHTML = `<span class="star-glyph text-goldBrand dark:text-amber-300">★</span>${newFavCount}`;
          } else if (badgeEl) {
            badgeEl.remove();
          }
        }
        patchedInPlace = true;
      }
    }
  }

  if (!patchedInPlace) {
    renderActiveTab();
  }
  showToast(
    next ? `★ ${g.name} añadido a favoritos (${prof.name})` : `${g.name} quitado de favoritos (${prof.name})`,
    'neutral'
  );
}

function getPendingSyncCount() {
  const unsyncedMatches = matchHistory.filter((m) => m.pendingSync).length;
  return unsyncedMatches + pendingDeletes.length;
}

function getTimerElapsedMs() {
  const base = Number(matchTimer.elapsedMs) || 0;
  if (matchTimer.running && matchTimer.startedAtMs) {
    return base + Math.max(0, Date.now() - matchTimer.startedAtMs);
  }
  return base;
}

function formatTimerClock(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

function updateTimerDisplays() {
  const ms = getTimerElapsedMs();
  const formatted = formatTimerClock(ms);
  const minsRounded = Math.max(1, Math.round(ms / 60000));

  const liveEl = document.getElementById('live-timer-display');
  if (liveEl) liveEl.textContent = formatted;

  const applyBtn = document.getElementById('btn-apply-timer');
  if (applyBtn) applyBtn.textContent = `Aplicar (${minsRounded} min)`;

  const pillTimerTxt = document.getElementById('log-pill-timer-text');
  if (pillTimerTxt) pillTimerTxt.textContent = (matchTimer.running || ms >= 1000) ? formatted : 'Crono';

  const hdrBtn = document.getElementById('btn-header-timer');
  const hdrTxt = document.getElementById('header-timer-text');
  if (hdrBtn && hdrTxt) {
    hdrTxt.textContent = formatted;
    hdrBtn.classList.toggle('hidden', !matchTimer.running);
  }
}

function ensureTimerTick() {
  updateTimerDisplays();
  if (matchTimer.running && !timerIntervalId) {
    timerIntervalId = setInterval(updateTimerDisplays, 1000);
  } else if (!matchTimer.running && timerIntervalId) {
    clearInterval(timerIntervalId);
    timerIntervalId = null;
  }
}

function toggleMatchTimer() {
  if (matchTimer.running) {
    matchTimer.elapsedMs = getTimerElapsedMs();
    matchTimer.running = false;
    matchTimer.startedAtMs = null;
  } else {
    matchTimer.running = true;
    matchTimer.startedAtMs = Date.now();
    matchTimer.gameId = draft.gameId;
    uiState.timerOpen = true;
  }
  saveTimerLocal();
  ensureTimerTick();
  if (uiState.activeTab === 'log') renderLogTab();
}

function resetMatchTimer() {
  matchTimer = { running: false, startedAtMs: null, elapsedMs: 0, gameId: '' };
  saveTimerLocal();
  ensureTimerTick();
  if (uiState.activeTab === 'log') renderLogTab();
}

function applyMatchTimerToDuration() {
  const ms = getTimerElapsedMs();
  if (ms < 5000) {
    showToast('Inicia el cronómetro primero', 'neutral');
    return;
  }
  const mins = Math.max(1, Math.min(600, Math.round(ms / 60000)));
  draft.duration = mins;
  matchTimer = { running: false, startedAtMs: null, elapsedMs: 0, gameId: '' };
  uiState.timerOpen = false;
  saveDraftLocal();
  saveTimerLocal();
  ensureTimerTick();
  renderLogTab();
  showToast(`Duración fijada en ${mins} min`, 'success');
}

function rebuildFrequentPlayersFromHistory() {
  const countsByKey = new Map();
  let revivedDeleted = false;

  matchHistory.forEach((m) => {
    (m.players || []).forEach((p) => {
      const clean = String(p.name || '').trim();
      const key = clean.toLowerCase();
      if (!key) return;
      if (deletedProfileKeys.includes(key)) {
        deletedProfileKeys = deletedProfileKeys.filter((x) => x !== key);
        revivedDeleted = true;
      }
      const prev = countsByKey.get(key);
      countsByKey.set(key, { name: prev ? prev.name : clean, count: (prev ? prev.count : 0) + 1 });
    });
  });

  frequentPlayers.forEach((n) => {
    const clean = String(n || '').trim();
    const key = clean.toLowerCase();
    if (!key || isProfileDeleted(key)) return;
    if (!countsByKey.has(key)) {
      countsByKey.set(key, { name: clean, count: 0 });
    }
  });

  if (revivedDeleted) saveDeletedProfilesLocal();

  frequentPlayers = Array.from(countsByKey.values())
    .sort((a, b) => (b.count - a.count) || a.name.localeCompare(b.name, 'es'))
    .slice(0, 20)
    .map((x) => x.name);
  try { localStorage.setItem(KEYS.PLAYERS, JSON.stringify(frequentPlayers)); } catch (e) {}
}


// Utilidades base de nombres y conteo de jugadores (memoizado)
function normName(n) {
  return String(n || '').trim().toLowerCase();
}

function getAllPlayersWithCounts() {
  return memoizedCompute(`playersCount:${dataVersion}`, () => {
    const map = new Map();
    matchHistory.forEach((m) => {
      (m.players || []).forEach((p) => {
        const clean = String(p.name || '').trim();
        const key = clean.toLowerCase();
        if (!key) return;
        if (!map.has(key)) map.set(key, { key, name: clean, plays: 0, wins: 0 });
        const entry = map.get(key);
        entry.plays += 1;
        if (p.winner) entry.wins += 1;
      });
    });
    return Array.from(map.values()).sort((a, b) => (b.plays - a.plays) || (b.wins - a.wins) || a.name.localeCompare(b.name));
  });
}

// =========================================================================
// FILTRO DE PERFILES Y GRUPOS RÁPIDOS PARA STATS (NO AFECTA AL HISTORIAL)
// =========================================================================
function saveStatsScopeLocal() {
  try { localStorage.setItem(KEYS.STATS_SCOPE, JSON.stringify(statsScope)); } catch (e) {}
  invalidateDataCaches();
}

function getAllKnownStatsPlayers() {
  return memoizedCompute(`knownStatsPlayers:${dataVersion}`, () => {
    const map = new Map();
    (matchHistory || []).forEach((m) => {
      (m.players || []).forEach((p) => {
        const clean = String(p.name || '').trim();
        const key = normName(clean);
        if (!key) return;
        if (!map.has(key)) map.set(key, { key, name: clean, plays: 0, wins: 0 });
        const st = map.get(key);
        st.name = clean;
        st.plays += 1;
        if (p.winner) st.wins += 1;
      });
    });
    Object.values(playerProfiles || {}).forEach((prof) => {
      const clean = String(prof?.name || '').trim();
      const key = normName(clean);
      if (key && !isProfileDeleted(key) && !map.has(key)) {
        map.set(key, { key, name: clean, plays: 0, wins: 0 });
      }
    });
    return Array.from(map.values()).sort((a, b) => (b.plays - a.plays) || (b.wins - a.wins) || a.name.localeCompare(b.name, 'es'));
  });
}

function getStatsScopeResolution() {
  return memoizedCompute(`statsScopeRes:${dataVersion}`, () => {
    const knownPlayers = getAllKnownStatsPlayers();
    const groups = Array.isArray(statsScope?.groups) ? statsScope.groups : [];
    const activeGroup = statsScope?.activeGroupId
      ? (groups.find((g) => g.id === statsScope.activeGroupId) || null)
      : null;

    let mode = (statsScope?.mode === 'exact' || statsScope?.mode === 'group3') ? statsScope.mode : 'active';
    const enabledKeysSet = new Set();

    if (activeGroup) {
      mode = (activeGroup.mode === 'exact' || activeGroup.mode === 'group3') ? activeGroup.mode : 'active';
      (activeGroup.enabledKeys || []).forEach((k) => {
        const nk = normName(k);
        if (nk) enabledKeysSet.add(nk);
      });
    } else {
      const disSet = new Set((statsScope?.disabledKeys || []).map((k) => normName(k)).filter(Boolean));
      knownPlayers.forEach((p) => {
        if (!disSet.has(p.key)) enabledKeysSet.add(p.key);
      });
    }

    const disabledKeysSet = new Set();
    knownPlayers.forEach((p) => {
      if (!enabledKeysSet.has(p.key)) disabledKeysSet.add(p.key);
    });

    const hasDisabled = disabledKeysSet.size > 0;
    const active = Boolean(activeGroup) || mode !== 'active' || hasDisabled;
    const totalMatches = (matchHistory || []).length;

    let filteredMatches = matchHistory || [];
    if (active) {
      filteredMatches = (matchHistory || []).filter((m) => {
        const pKeys = [...new Set((m.players || []).map((p) => normName(p.name)).filter(Boolean))];
        if (pKeys.length === 0) return false;
        if (!pKeys.every((k) => enabledKeysSet.has(k))) return false;
        if (mode === 'exact') {
          return enabledKeysSet.size > 0 && pKeys.length === enabledKeysSet.size;
        }
        if (mode === 'group3') {
          return pKeys.length >= 3;
        }
        return true;
      });
    }

    const enabledKnownCount = knownPlayers.filter((p) => enabledKeysSet.has(p.key)).length;
    let label = '';
    if (activeGroup) {
      label = activeGroup.name;
    } else if (!hasDisabled && mode === 'group3') {
      label = 'Mesas 3+';
    } else if (!hasDisabled && mode === 'exact') {
      label = 'Todos juntos';
    } else {
      const baseLbl = `${enabledKnownCount} ${enabledKnownCount === 1 ? 'perfil' : 'perfiles'}`;
      label = mode === 'group3' ? `${baseLbl} · 3+` : (mode === 'exact' ? `${baseLbl} · juntos` : baseLbl);
    }

    return {
      active,
      mode,
      activeGroup,
      enabledKeysSet,
      disabledKeysSet,
      enabledKnownCount,
      knownPlayers,
      totalMatches,
      filteredMatches,
      label,
    };
  });
}

function getStatsBaseMatches() {
  return getStatsScopeResolution().filteredMatches;
}

function isStatsScopeActive() {
  return getStatsScopeResolution().active;
}

function getStatsPlayersWithCounts() {
  return memoizedCompute(`statsPlayersCount:${dataVersion}`, () => {
    const base = getStatsBaseMatches();
    const map = new Map();
    base.forEach((m) => {
      (m.players || []).forEach((p) => {
        const clean = String(p.name || '').trim();
        const key = normName(clean);
        if (!key) return;
        if (!map.has(key)) map.set(key, { key, name: clean, plays: 0, wins: 0 });
        const entry = map.get(key);
        entry.name = clean;
        entry.plays += 1;
        if (p.winner) entry.wins += 1;
      });
    });
    return Array.from(map.values()).sort((a, b) => (b.plays - a.plays) || (b.wins - a.wins) || a.name.localeCompare(b.name, 'es'));
  });
}

function resetStatsScopeToAll() {
  statsScope.mode = 'active';
  statsScope.disabledKeys = [];
  statsScope.activeGroupId = '';
  saveStatsScopeLocal();
}

function updateHeaderSubtitle(tabName = uiState.activeTab) {
  const el = document.getElementById('header-subtitle');
  if (!el) return;
  const tab = tabName || uiState.activeTab || 'log';

  if ((tab === 'stats' || tab === 'shelf') && isStatsScopeActive()) {
    const scope = getStatsScopeResolution();
    el.innerHTML = `
      <span class="header-scope-row">
        <button type="button" data-action="open-stats-scope-settings" class="header-scope-trigger btn-tap" title="Ajustar perfiles y grupos en Sincronizar">
          <span class="header-scope-dot"></span>
          <span class="truncate">${esc(scope.label)}</span>
          <span class="header-scope-count font-mono-num">${scope.filteredMatches.length}/${scope.totalMatches}p</span>
        </button>
        <button type="button" data-action="reset-stats-scope" class="header-scope-clear btn-tap" title="Volver a ver todos los perfiles" aria-label="Quitar filtro de perfiles">
          <svg class="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
      </span>
    `;
    return;
  }

  const subMap = {
    log: 'Registrar nueva partida',
    history: `${matchHistory.length} ${matchHistory.length === 1 ? 'partida registrada' : 'partidas registradas'}`,
    stats: 'Estadísticas y récords',
    shelf: `${typeof getOwnedGames === 'function' ? getOwnedGames().length : games.length} juegos en colección`,
  };
  el.textContent = subMap[tab] || 'Diario de Partidas';
}


// =========================================================================
// MODO TORNEO (COPA LIBRE · GRAND PRIX · SERIE BO3/BO5) — MOTOR Y ESTILOS
// =========================================================================
const TOURNAMENT_MODE_META = {
  cup:        { id: 'cup',        label: 'Copa Libre', short: 'Copa',       desc: 'Sin límite de rondas · tabla en vivo' },
  grand_prix: { id: 'grand_prix', label: 'Grand Prix', short: 'Grand Prix', desc: 'Cartelera fija de 3, 4 o 5 juegos' },
  series:     { id: 'series',     label: 'Serie',      short: 'Serie',      desc: 'Al mejor de 3 o 5 en un mismo juego' },
};

const TOURNAMENT_SCORING_META = {
  copa: { id: 'copa', label: 'Puntos Copa', short: 'Copa',      desc: 'Peso del juego × (puesto + margen)' },
  f1:   { id: 'f1',   label: 'Clásico F1',  short: '3/2/1',     desc: '3 pts al 1.º · 2 al 2.º · 1 al 3.º' },
  wins: { id: 'wins', label: 'Victorias',   short: 'Victorias', desc: '+1 punto por cada partida ganada' },
};

function normalizeTournamentConfig(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const mode = (raw.mode === 'grand_prix' || raw.mode === 'series') ? raw.mode : 'cup';
  const scoring = (raw.scoring === 'f1' || raw.scoring === 'wins') ? raw.scoring : (mode === 'series' ? 'wins' : 'copa');
  const lineup = Array.isArray(raw.lineup) ? raw.lineup.map((x) => String(x || '').trim()).filter(Boolean).slice(0, 6) : [];
  const players = Array.isArray(raw.players)
    ? [...new Set(raw.players.map((x) => String(x || '').trim()).filter(Boolean))].slice(0, 8)
    : [];
  const targetWins = mode === 'series' ? (Number(raw.targetWins) === 3 ? 3 : 2) : 0;
  const rawTr = Number(raw.targetRounds) || 0;
  const targetRounds = mode === 'cup' && (rawTr === 3 || rawTr === 5) ? rawTr : 0;
  return {
    id: String(raw.id || ('vel_' + Date.now().toString(36))),
    name: String(raw.name || 'Copa de la Noche').trim() || 'Copa de la Noche',
    startedAtMs: Number(raw.startedAtMs) || Date.now(),
    mode,
    scoring,
    players,
    lineup,
    targetWins,
    targetRounds,
    includeExternal: Boolean(raw.includeExternal),
  };
}

function getCompactTournamentConfigForMatch(vel) {
  if (!vel || !vel.id) return null;
  const cfg = normalizeTournamentConfig(vel);
  return {
    mode: cfg.mode,
    scoring: cfg.scoring,
    ...(cfg.lineup.length > 0 ? { lineup: cfg.lineup } : {}),
    ...(cfg.targetWins > 0 ? { targetWins: cfg.targetWins } : {}),
    ...(cfg.targetRounds > 0 ? { targetRounds: cfg.targetRounds } : {}),
  };
}


// Factor de margen y desempate por forma de victoria (winner_only y desempates técnicos)
function getWinModeMarginInfo(match, gameObj = null) {
  const neutral = { mult: 1.0, tag: '', isTight: false, isTiebreak: false, copaLoserRel: 0.60, masteryDamp: 0 };
  if (!match) return neutral;
  const g = gameObj || (typeof getGameById === 'function' ? getGameById(match.gameId) : null);
  const gid = String(match.gameId || g?.id || '').trim();
  const wt = String(match.meta?.winType || '').trim();
  const wtLow = wt.toLowerCase();

  // 1) Desempates técnicos (×0.65 Elo · bono Copa 0.85 al rival · cuenta como clutch)
  if (gid === 'unstable_unicorns' && /letra/.test(wtLow)) {
    return { mult: 0.65, tag: 'Por letras', isTight: true, isTiebreak: true, copaLoserRel: 0.85, masteryDamp: 6 };
  }
  if (/desempate/.test(wtLow)) {
    return { mult: 0.65, tag: 'Desempate', isTight: true, isTiebreak: true, copaLoserRel: 0.85, masteryDamp: 6 };
  }

  // 2) Finales ajustados / por desgaste o mayoría final (×0.80–×0.90)
  if (gid === 'unstable_unicorns' && /mazo/.test(wtLow)) {
    const bdPls = Array.isArray(match.meta?.uuBreakdown?.players) ? match.meta.uuBreakdown.players : [];
    const wEntry = bdPls.find((x) => x && x.winner && x.unicorns !== null && x.unicorns !== undefined && !isNaN(x.unicorns));
    const lEntries = bdPls.filter((x) => x && !x.winner && x.unicorns !== null && x.unicorns !== undefined && !isNaN(x.unicorns));
    if (wEntry && lEntries.length > 0) {
      const topLoserU = Math.max(...lEntries.map((x) => Number(x.unicorns)));
      const gap = Number(wEntry.unicorns) - topLoserU;
      if (gap <= 1) {
        return { mult: 0.80, tag: 'Fin de mazo (+1)', isTight: true, isTiebreak: false, copaLoserRel: 0.78, masteryDamp: 4 };
      }
      return { mult: 0.90, tag: 'Fin de mazo', isTight: false, isTiebreak: false, copaLoserRel: 0.68, masteryDamp: 2 };
    }
    return { mult: 0.85, tag: 'Fin de mazo', isTight: true, isTiebreak: false, copaLoserRel: 0.72, masteryDamp: 3 };
  }
  if (gid === 'lotr_duel' && /dominio|mayor[ií]a/.test(wtLow)) {
    return { mult: 0.85, tag: 'Dominio Cap. 3', isTight: true, isTiebreak: false, copaLoserRel: 0.72, masteryDamp: 3 };
  }
  if (gid === 'claim' && /^3\s*faccion/.test(wtLow)) {
    return { mult: 0.85, tag: 'Ajustada (3–2)', isTight: true, isTiebreak: false, copaLoserRel: 0.74, masteryDamp: 3 };
  }
  if (gid === 'got_five' && /[uú]ltimo|pie/.test(wtLow)) {
    return { mult: 0.85, tag: 'Último en pie', isTight: true, isTiebreak: false, copaLoserRel: 0.72, masteryDamp: 3 };
  }
  if (gid === 'jaipur' && /2\s*[–-]\s*1/.test(wtLow)) {
    return { mult: 0.85, tag: 'Ajustada (2–1)', isTight: true, isTiebreak: false, copaLoserRel: 0.74, masteryDamp: 3 };
  }

  // 3) Victorias contundentes en juegos sin puntos (×1.10–×1.15)
  if (gid === 'claim' && /^5\s*faccion/.test(wtLow)) {
    return { mult: 1.15, tag: 'Pleno (5–0)', isTight: false, isTiebreak: false, copaLoserRel: 0.42, masteryDamp: -5 };
  }
  if (gid === 'claim' && /^4\s*faccion/.test(wtLow)) {
    return { mult: 1.10, tag: 'Sólida (4–1)', isTight: false, isTiebreak: false, copaLoserRel: 0.50, masteryDamp: -3 };
  }
  if (gid === 'trio' && /siete|7/.test(wtLow)) {
    return { mult: 1.15, tag: 'Trío de 7s', isTight: false, isTiebreak: false, copaLoserRel: 0.45, masteryDamp: -4 };
  }
  if (gid === 'jaipur' && /2\s*[–-]\s*0/.test(wtLow)) {
    return { mult: 1.12, tag: 'Sólida (2–0)', isTight: false, isTiebreak: false, copaLoserRel: 0.48, masteryDamp: -4 };
  }

  return neutral;
}

function computeTournamentMatchPoints(match, scoringMode = 'copa') {
  const st = getMatchScoringType(match);
  if (st === 'coop') return null;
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
  const lowestWins = Boolean(g.lowestWins);
  const wInfo = typeof getGameWeightInfo === 'function' ? getGameWeightInfo(g) : { mult: 1.0, label: 'Medio' };
  const weightMult = Number(wInfo?.mult) || 1.0;
  const allScored = st === 'points' && participants.every((p) => p.hasScore);

  // Determina puesto real (1..N) y ratio relativo en marcador
  const placeMap = {};
  const rankBaseMap = {};
  const relMap = {};
  const f1Table = N === 2 ? [3, 1] : (N === 3 ? [3, 2, 1] : [3, 2, 1, 0]);
  const f1PtsMap = {};

  if (allScored) {
    const sorted = [...participants].sort((a, b) => (lowestWins ? (a.score - b.score) : (b.score - a.score)));
    let i = 0;
    while (i < N) {
      let j = i;
      while (j + 1 < N && sorted[j + 1].score === sorted[i].score) j += 1;
      let sumBase = 0;
      let sumF1 = 0;
      for (let slot = i; slot <= j; slot++) {
        sumBase += 3.0 * ((N - 1 - slot) / (N - 1));
        sumF1 += (f1Table[slot] ?? 0);
      }
      const avgBase = sumBase / (j - i + 1);
      const avgF1 = sumF1 / (j - i + 1);
      for (let slot = i; slot <= j; slot++) {
        placeMap[sorted[slot].key] = i + 1;
        rankBaseMap[sorted[slot].key] = avgBase;
        f1PtsMap[sorted[slot].key] = avgF1;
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
        rel = (p.score + shift) > 0 ? Math.max(0, Math.min(1, (minS + shift) / (p.score + shift))) : 1.0;
      } else {
        const shift = minS < 0 ? -minS : 0;
        rel = (maxS + shift) > 0 ? Math.max(0, Math.min(1, (p.score + shift) / (maxS + shift))) : 1.0;
      }
      relMap[p.key] = rel;
    });
  } else {
    const wmInfo = typeof getWinModeMarginInfo === 'function' ? getWinModeMarginInfo(match, g) : null;
    const loserRel = (wmInfo && typeof wmInfo.copaLoserRel === 'number') ? wmInfo.copaLoserRel : 0.60;
    participants.forEach((p) => {
      if (p.winner) {
        placeMap[p.key] = 1;
        rankBaseMap[p.key] = 3.0;
        relMap[p.key] = 1.0;
        f1PtsMap[p.key] = 3.0;
      } else {
        const clampedR = p.rank >= 2 ? Math.min(N, p.rank) : 2;
        placeMap[p.key] = clampedR;
        rankBaseMap[p.key] = 0.0;
        relMap[p.key] = loserRel;
        f1PtsMap[p.key] = N === 2 ? 1.0 : (f1Table[clampedR - 1] ?? 0);
      }
    });
  }

  let closeFinish = null;
  if (allScored && N >= 2) {
    const sorted = [...participants].sort((a, b) => (lowestWins ? (a.score - b.score) : (b.score - a.score)));
    const gap = Math.abs(sorted[0].score - sorted[1].score);
    const refMax = Math.max(1, Math.abs(sorted[0].score));
    const gapRatio = gap / refMax;
    if (gap > 0 && gapRatio <= 0.14) {
      closeFinish = {
        matchId: match.id,
        gameName: g.name,
        winnerName: sorted[0].name,
        secondName: sorted[1].name,
        bestScore: sorted[0].score,
        secondScore: sorted[1].score,
        gap,
        gapRatio,
      };
    }
  }

  const perPlayer = {};
  participants.forEach((p) => {
    const copaPts = weightMult * ((rankBaseMap[p.key] ?? 0) + (relMap[p.key] ?? 0.60));
    const f1Pts = f1PtsMap[p.key] ?? 0;
    const winPts = p.winner ? 1 : 0;
    const pts = scoringMode === 'wins' ? winPts : (scoringMode === 'f1' ? f1Pts : copaPts);
    perPlayer[p.key] = {
      pts,
      copaPts,
      f1Pts,
      winPts,
      place: placeMap[p.key] || (p.winner ? 1 : N),
      score: p.score,
      winner: p.winner,
      isScored: allScored,
      rel: relMap[p.key] ?? 0.60,
    };
  });

  return { perPlayer, allScored, closeFinish };
}

function formatTournamentPoints(val, scoringMode = 'copa') {
  const n = Number(val) || 0;
  if (scoringMode === 'wins') return String(Math.round(n));
  if (scoringMode === 'f1') return Number.isInteger(n) ? String(n) : n.toFixed(1);
  return n.toFixed(1);
}

function computeTournamentState(veladaId, opts = {}) {
  if (!veladaId) return null;
  const vIdStr = String(veladaId);
  const isLive = Boolean(activeVelada && String(activeVelada.id) === vIdStr);
  const rawMatches = (matchHistory || []).filter((m) => String(m.meta?.veladaId || '') === vIdStr);
  const chrono = [...rawMatches].sort((a, b) => matchChronoKey(a).localeCompare(matchChronoKey(b)));

  // Resuelve configuración desde activeVelada (si está vivo) o desde el meta guardado en las partidas
  let storedCfg = null;
  for (let i = chrono.length - 1; i >= 0; i--) {
    if (chrono[i].meta?.veladaConfig && typeof chrono[i].meta.veladaConfig === 'object') {
      storedCfg = chrono[i].meta.veladaConfig;
      break;
    }
  }
  const baseObj = isLive
    ? activeVelada
    : {
        id: vIdStr,
        name: opts.name || chrono[0]?.meta?.veladaName || 'Torneo',
        startedAtMs: chrono[0]?.createdAtMs || Date.now(),
        ...(storedCfg || { mode: 'cup', scoring: 'copa', lineup: [], targetWins: 0 }),
      };
  const cfg = normalizeTournamentConfig(baseObj);
  if (opts.name && !isLive) cfg.name = String(opts.name);

  const playerMap = {};
  const ensurePlayer = (name) => {
    const clean = String(name || '').trim();
    const k = normName(clean);
    if (!k) return null;
    if (!playerMap[k]) {
      playerMap[k] = {
        key: k,
        name: clean,
        plays: 0,
        wins: 0,
        pts: 0,
        relSum: 0,
        relCount: 0,
        curStreak: 0,
        bestStreak: 0,
        cumTimeline: [0],
        rankHistory: [],
        rounds: [],
      };
    }
    return playerMap[k];
  };

  // Incluye jugadores bloqueados al iniciar el torneo (incluso con 0 partidas aún)
  (cfg.players || []).forEach((nm) => ensurePlayer(nm));
  chrono.forEach((m) => (m.players || []).forEach((p) => ensurePlayer(p.name)));

  const EPS = 0.005;
  const sortRanked = (arr) => [...arr].sort((a, b) => {
    if (Math.abs(b.pts - a.pts) > EPS) return b.pts - a.pts;
    if (b.wins !== a.wins) return b.wins - a.wins;
    const wrA = a.plays > 0 ? a.wins / a.plays : 0;
    const wrB = b.plays > 0 ? b.wins / b.plays : 0;
    if (Math.abs(wrB - wrA) > 0.001) return wrB - wrA;
    return a.name.localeCompare(b.name, 'es');
  });

  const roundLog = [];
  let compPlays = 0;
  let coopPlays = 0;
  let coopWins = 0;
  let tightestMatch = null;
  let totalMins = 0;
  const allKeys = () => Object.keys(playerMap);

  chrono.forEach((m, rIdx) => {
    const g = getGameById(m.gameId);
    totalMins += Number(m.duration) || 0;
    const isCoop = getMatchScoringType(m) === 'coop';
    const evalRes = isCoop ? null : computeTournamentMatchPoints(m, cfg.scoring);

    if (isCoop) {
      coopPlays += 1;
      if (m.meta?.coopWon) coopWins += 1;
    } else if (evalRes) {
      compPlays += 1;
      if (evalRes.closeFinish && (!tightestMatch || evalRes.closeFinish.gapRatio < tightestMatch.gapRatio)) {
        tightestMatch = evalRes.closeFinish;
      }
      allKeys().forEach((k) => {
        const st = playerMap[k];
        const entry = evalRes.perPlayer[k];
        if (entry) {
          st.plays += 1;
          if (entry.winner) {
            st.wins += 1;
            st.curStreak += 1;
            if (st.curStreak > st.bestStreak) st.bestStreak = st.curStreak;
          } else {
            st.curStreak = 0;
          }
          st.pts += entry.pts;
          if (entry.isScored) {
            st.relSum += entry.rel;
            st.relCount += 1;
          }
          st.rounds.push({ roundNum: rIdx + 1, matchId: m.id, gameId: m.gameId, gameName: g.name, pts: entry.pts, place: entry.place, winner: entry.winner, score: entry.score });
        }
        st.cumTimeline.push(Number(st.pts.toFixed(2)));
      });

      const snapRank = sortRanked(Object.values(playerMap));
      snapRank.forEach((pl, idx) => {
        playerMap[pl.key].rankHistory.push(idx + 1);
      });
    } else {
      allKeys().forEach((k) => {
        const st = playerMap[k];
        st.cumTimeline.push(Number(st.pts.toFixed(2)));
      });
    }

    const winners = (m.players || []).filter((p) => p.winner).map((p) => p.name);
    roundLog.push({
      roundNum: rIdx + 1,
      match: m,
      game: g,
      isCoop,
      coopWon: Boolean(m.meta?.coopWon),
      winners,
      winnerLabel: isCoop ? (m.meta?.coopWon ? 'Superado' : 'Derrota') : (winners.join(' & ') || m.winnerLabel || '—'),
      topScore: m.topScore,
      duration: Number(m.duration) || 0,
    });
  });

  const standings = sortRanked(Object.values(playerMap)).map((p, idx) => {
    const rh = p.rankHistory;
    const prevRank = rh.length >= 2 ? rh[rh.length - 2] : (rh.length === 1 ? rh[0] : idx + 1);
    const curRank = idx + 1;
    return {
      ...p,
      rank: curRank,
      rankDelta: rh.length >= 2 ? (prevRank - curRank) : 0, // >0 subió, <0 bajó
      winRate: p.plays > 0 ? Math.round((p.wins / p.plays) * 100) : 0,
      avgRelPct: p.relCount > 0 ? Math.round((p.relSum / p.relCount) * 100) : null,
      ptsFormatted: formatTournamentPoints(p.pts, cfg.scoring),
    };
  });

  // Estado del formato (Grand Prix / Serie / Copa Libre)
  let nextGameId = '';
  let isComplete = false;
  let isMatchPoint = false;
  let isDecider = false;
  let progressLabel = `${chrono.length} ${chrono.length === 1 ? 'ronda' : 'rondas'}`;

  if (cfg.mode === 'grand_prix' && cfg.lineup.length > 0) {
    const totalR = cfg.lineup.length;
    const playedR = chrono.length;
    isComplete = playedR >= totalR;
    nextGameId = !isComplete ? cfg.lineup[playedR] : '';
    progressLabel = isComplete ? `Finalizado (${totalR}/${totalR})` : `Ronda ${playedR + 1} de ${totalR}`;
  } else if (cfg.mode === 'cup' && cfg.targetRounds > 0) {
    const totalR = cfg.targetRounds;
    const playedR = chrono.length;
    isComplete = playedR >= totalR;
    progressLabel = isComplete ? `Finalizado (${totalR}/${totalR})` : `Ronda ${playedR + 1} de ${totalR}`;
  } else if (cfg.mode === 'series' && cfg.targetWins > 0) {
    const maxW = standings.length > 0 ? Math.max(...standings.map((s) => s.wins)) : 0;
    const atMatchPt = standings.filter((s) => s.wins === cfg.targetWins - 1);
    isComplete = maxW >= cfg.targetWins;
    isDecider = !isComplete && atMatchPt.length >= 2;
    isMatchPoint = !isComplete && !isDecider && atMatchPt.length === 1;
    nextGameId = !isComplete ? (cfg.lineup[0] || chrono[0]?.gameId || '') : '';
    const boLabel = cfg.targetWins === 3 ? 'Bo5' : 'Bo3';
    progressLabel = isComplete
      ? `Serie ${boLabel} decidida`
      : (isDecider ? `Serie ${boLabel} · ¡Decisiva!` : (isMatchPoint ? `Serie ${boLabel} · Punto de partido` : `Serie ${boLabel} · a ${cfg.targetWins}V`));
  }

  // Campeón / empate
  let champion = null;
  let isTie = false;
  if (standings.length > 0 && compPlays > 0) {
    const top = standings[0];
    const tied = standings.filter((s) => Math.abs(s.pts - top.pts) <= EPS && s.wins === top.wins);
    if (tied.length === 1) {
      champion = top;
    } else {
      isTie = true;
      champion = top;
    }
  }

  // Premios automáticos de la noche (solo los que se hayan ganado de verdad con datos reales!)
  const awards = [];
  if (compPlays >= 2 && standings.length >= 2) {
    // 1) Invicto
    const unbeaten = standings.find((s) => s.plays >= 2 && s.wins === s.plays);
    if (unbeaten) {
      awards.push({
        id: 'unbeaten',
        tone: 'gold',
        title: 'Invicto de la noche',
        holder: unbeaten.name,
        detail: `Pleno perfecto (${unbeaten.wins}V de ${unbeaten.plays}p)`,
      });
    }
    // 2) Remontada de la noche
    const comebackChamp = champion && !isTie && champion.rankHistory.length >= 2 && champion.rankHistory[0] > 1
      ? champion
      : standings.find((s) => s.rank <= 2 && s.rankHistory.length >= 2 && (s.rankHistory[0] - s.rank) >= 2);
    if (comebackChamp && (!unbeaten || comebackChamp.key !== unbeaten.key)) {
      awards.push({
        id: 'comeback',
        tone: 'violet',
        title: 'Remontada de la noche',
        holder: comebackChamp.name,
        detail: `Arrancó #${comebackChamp.rankHistory[0]} y acabó #${comebackChamp.rank}`,
      });
    }
    // 3) Final de infarto
    if (tightestMatch) {
      awards.push({
        id: 'tight',
        tone: 'ruby',
        title: 'Final de infarto',
        holder: tightestMatch.gameName,
        detail: `${tightestMatch.winnerName} (${tightestMatch.bestScore}) vs ${tightestMatch.secondName} (${tightestMatch.secondScore}) · Δ ${tightestMatch.gap}p`,
      });
    }
    // 4) Más regular (si hay margen en marcador y menos de 3 premios)
    if (awards.length < 3) {
      const scoredCands = standings.filter((s) => s.relCount >= 2 && s.avgRelPct !== null);
      const steady = [...scoredCands].sort((a, b) => b.avgRelPct - a.avgRelPct)[0];
      if (steady && !awards.some((a) => a.holder === steady.name)) {
        awards.push({
          id: 'steady',
          tone: 'emerald',
          title: 'Más regular en mesa',
          holder: steady.name,
          detail: `${steady.avgRelPct}% de rendimiento medio en marcador`,
        });
      }
    }
    // 5) Racha en fuego (fallback si aún caben premios)
    if (awards.length < 3) {
      const hot = [...standings].sort((a, b) => b.bestStreak - a.bestStreak)[0];
      if (hot && hot.bestStreak >= 2 && !awards.some((a) => a.holder === hot.name)) {
        awards.push({
          id: 'streak',
          tone: 'gold',
          title: 'Racha en fuego',
          holder: hot.name,
          detail: `${hot.bestStreak} victorias consecutivas`,
        });
      }
    }
  }

  return {
    id: cfg.id,
    config: cfg,
    isLive,
    matches: chrono,
    roundLog,
    standings,
    champion,
    isTie,
    compPlays,
    coopPlays,
    coopWins,
    totalPlays: chrono.length,
    totalMins,
    durLabel: formatSessionDuration(totalMins) || '—',
    uniqueGamesCount: new Set(chrono.map((m) => m.gameId)).size,
    nextGameId,
    isComplete,
    isMatchPoint,
    isDecider,
    progressLabel,
    awards: awards.slice(0, 3),
    dateSpan: (typeof formatVeladaDateSpan === 'function' ? formatVeladaDateSpan(chrono) : (chrono[0] ? formatDisplayDate(chrono[0].date, chrono[0].createdAtMs) : 'Hoy')).replace(/^Hoy\s*·\s*/i, ''),
  };
}

function ensureTournamentUiStyles() {
  if (typeof document === 'undefined' || document.getElementById('ludo-tournament-css')) return;
  const st = document.createElement('style');
  st.id = 'ludo-tournament-css';
  st.textContent = `
    /* Modo Torneo — Banner en Vivo, Selector, Podio Escalonado y Premios */
    .trn-live-card{position:relative;overflow:hidden;border-radius:18px;padding:11px 13px;background:radial-gradient(circle at 88% 18%,rgba(245,158,11,0.22) 0%,transparent 52%),linear-gradient(142deg,#0E1E19 0%,#152C24 58%,#1F241D 100%);border:1px solid rgba(251,191,36,0.34);box-shadow:0 8px 22px rgba(14,30,25,0.22);color:#FFFFFF}
    .trn-mode-pill{display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:999px;font-size:9px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;background:rgba(251,191,36,0.18);border:1px solid rgba(251,191,36,0.40);color:#FDE68A;flex-shrink:0}
    .trn-mode-pill.is-alert{background:rgba(244,63,94,0.24);border-color:rgba(251,113,133,0.52);color:#FECDD3}
    .trn-live-strip{display:flex;align-items:center;gap:6px;overflow-x:auto;padding-top:8px;margin-top:8px;border-top:1px solid rgba(255,255,255,0.10)}
    .trn-live-chip{display:inline-flex;align-items:center;gap:5px;padding:3px 8px 3px 6px;border-radius:999px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.10);font-size:10.5px;font-weight:700;color:rgba(255,255,255,0.90);white-space:nowrap;flex-shrink:0}
    .trn-live-chip.is-lead{background:rgba(251,191,36,0.18);border-color:rgba(251,191,36,0.44);color:#FEF08A}
    .trn-next-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px;padding:6px 9px;border-radius:11px;background:rgba(16,185,129,0.16);border:1px solid rgba(52,211,153,0.34)}

    /* Modal Nuevo Torneo: selector de formato + cartelera Grand Prix */
    .trn-fmt-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
    .trn-fmt-btn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:9px 6px;border-radius:13px;border:1.5px solid rgba(15,23,28,0.09);background:#FFFFFF;color:#334155;text-align:center;transition:all 0.14s ease}
    html.dark .trn-fmt-btn{background:#182420;border-color:rgba(255,255,255,0.10);color:rgba(255,255,255,0.75)}
    .trn-fmt-btn.is-active{background:linear-gradient(150deg,#122921,#1B3E31);border-color:rgba(251,191,36,0.60);color:#FFFFFF;box-shadow:0 4px 12px rgba(18,41,33,0.22)}
    .trn-lineup-slot{display:flex;align-items:center;gap:8px;padding:7px 10px;border-radius:12px;background:#FFFFFF;border:1px solid rgba(15,23,28,0.08)}
    html.dark .trn-lineup-slot{background:#182420;border-color:rgba(255,255,255,0.09)}
    .trn-lineup-slot.is-done{background:rgba(16,185,129,0.08);border-color:rgba(16,185,129,0.28)}
    .trn-lineup-slot.is-current{background:rgba(245,158,11,0.10);border-color:rgba(245,158,11,0.42)}

    /* Ceremonia de Podio v2 — Arena de Campeonato Esculpida */
    .trn-ceremony-hero{position:relative;overflow:hidden;border-radius:24px;padding:16px 15px 15px;background:radial-gradient(circle at 50% 10%,rgba(251,191,36,0.30) 0%,rgba(16,185,129,0.12) 44%,transparent 72%),radial-gradient(circle at 12% 88%,rgba(16,185,129,0.14) 0%,transparent 48%),radial-gradient(circle at 88% 88%,rgba(245,158,11,0.16) 0%,transparent 48%),linear-gradient(164deg,#07120E 0%,#0E221B 52%,#1B1810 100%);border:1px solid rgba(251,191,36,0.42);box-shadow:0 14px 34px rgba(7,18,14,0.38),inset 0 1px 0 rgba(254,240,138,0.20);color:#FFFFFF}
    .trn-arena-bg{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:0}
    .trn-champ-banner{display:inline-flex;align-items:center;gap:6px;padding:4px 11px;border-radius:999px;background:linear-gradient(135deg,rgba(251,191,36,0.22),rgba(217,119,6,0.14));border:1px solid rgba(253,224,71,0.48);color:#FEF08A;font-size:10px;font-weight:800;letter-spacing:0.09em;text-transform:uppercase;box-shadow:0 4px 14px rgba(245,158,11,0.18)}

    /* Podio Arquitectónico 3+ jugadores */
    .trn-podium-stage{display:grid;grid-template-columns:1fr 1.18fr 1fr;gap:8px;align-items:end;padding-top:16px}
    .trn-pedestal-col{display:flex;flex-direction:column;align-items:center;min-width:0}
    .trn-ped-av-wrap{position:relative;display:inline-flex;align-items:center;justify-content:center;margin-bottom:7px}
    .trn-ped-av-wrap.is-champ::before{content:'';position:absolute;inset:-6px;border-radius:999px;background:radial-gradient(circle,rgba(253,224,71,0.45) 0%,transparent 70%);z-index:0}
    .trn-pedestal-box{position:relative;overflow:hidden;width:100%;border-radius:16px 16px 10px 10px;padding:11px 6px 9px;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;border:1px solid rgba(255,255,255,0.14)}
    .trn-pedestal-box::before{content:'';position:absolute;top:0;left:0;right:0;height:3px}
    .trn-pedestal-box.is-p1{min-height:106px;background:linear-gradient(180deg,rgba(251,191,36,0.32) 0%,rgba(146,64,14,0.18) 100%);border-color:rgba(253,224,71,0.58);box-shadow:0 0 26px rgba(251,191,36,0.22),inset 0 1px 0 rgba(255,255,255,0.25)}
    .trn-pedestal-box.is-p1::before{background:linear-gradient(90deg,#D97706,#FEF08A,#D97706)}
    .trn-pedestal-box.is-p2{min-height:80px;background:linear-gradient(180deg,rgba(203,213,225,0.22) 0%,rgba(71,85,105,0.12) 100%);border-color:rgba(226,232,240,0.36)}
    .trn-pedestal-box.is-p2::before{background:linear-gradient(90deg,#64748B,#E2E8F0,#64748B)}
    .trn-pedestal-box.is-p3{min-height:66px;background:linear-gradient(180deg,rgba(217,119,6,0.22) 0%,rgba(120,53,15,0.12) 100%);border-color:rgba(251,146,60,0.38)}
    .trn-pedestal-box.is-p3::before{background:linear-gradient(90deg,#9A3412,#FDBA74,#9A3412)}
    .trn-ped-wm{position:absolute;top:-6px;right:4px;font-family:"Space Grotesk","Manrope",sans-serif;font-size:44px;font-weight:800;line-height:1;opacity:0.08;color:#FFFFFF;pointer-events:none}

    /* Final Cara a Cara (2 Jugadores) — Escenario de Campeonato */
    .trn-final-stage{position:relative;overflow:hidden;margin-top:12px;padding:14px 12px 12px;border-radius:18px;background:radial-gradient(circle at 22% 38%,color-mix(in srgb,var(--col-a,#34D399) 24%,transparent) 0%,transparent 52%),radial-gradient(circle at 78% 38%,color-mix(in srgb,var(--col-b,#60A5FA) 22%,transparent) 0%,transparent 52%),rgba(5,12,10,0.52);border:1px solid rgba(251,191,36,0.28);box-shadow:inset 0 1px 0 rgba(255,255,255,0.08)}
    .trn-h2h-stage{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center}
    .trn-h2h-side{display:flex;flex-direction:column;align-items:center;text-align:center;min-width:0;gap:4px}
    .trn-score-plaque{padding:8px 14px;border-radius:14px;background:rgba(255,255,255,0.07);border:1px solid rgba(251,191,36,0.32);box-shadow:0 6px 18px rgba(0,0,0,0.26);text-align:center}
    .trn-score-big{font-size:26px;font-weight:800;line-height:1;margin-top:4px;display:flex;align-items:center;justify-content:center;gap:6px;color:#FFFFFF}
    .trn-series-pips{display:flex;align-items:center;justify-content:center;gap:5px;margin-top:10px}
    .trn-pip{width:22px;height:6px;border-radius:999px;background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.14)}
    .trn-pip.is-filled{border-color:rgba(255,255,255,0.45);box-shadow:0 0 8px var(--pip-col,#FBBF24)}
    .trn-dom-bar{display:flex;height:6px;border-radius:999px;overflow:hidden;background:rgba(255,255,255,0.10);margin-top:10px;gap:2px}
    .trn-dom-seg{height:100%;border-radius:999px}

    /* Carril de 3 KPIs dentro de la Arena */
    .trn-arena-rail{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin-top:12px;padding-top:10px;border-top:1px solid rgba(251,191,36,0.18)}
    .trn-arena-stat{text-align:center;padding:0 4px;min-width:0}
    .trn-arena-stat + .trn-arena-stat{border-left:1px solid rgba(255,255,255,0.10)}
    .trn-arena-lbl{font-size:8.5px;font-weight:800;letter-spacing:0.11em;text-transform:uppercase;color:rgba(226,232,240,0.58)}
    .trn-arena-val{font-size:13.5px;font-weight:800;color:#FFFFFF;line-height:1.2;margin-top:2px}
    .trn-arena-sub{font-size:9px;font-weight:600;color:rgba(226,232,240,0.62);margin-top:1px}

    .trn-delta-up{color:#34D399;font-size:10px;font-weight:800}
    .trn-delta-dn{color:#FB7185;font-size:10px;font-weight:800}

    /* Premios de la Noche — Placas Coleccionables */
    .trn-award-card{position:relative;overflow:hidden;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:15px;background:#FFFFFF;border:1px solid rgba(15,23,28,0.08);box-shadow:0 2px 8px rgba(15,23,28,0.04)}
    html.dark .trn-award-card{background:#182420;border-color:rgba(255,255,255,0.09);box-shadow:none}
    .trn-award-card::before{content:'';position:absolute;left:0;top:6px;bottom:6px;width:3px;border-radius:0 3px 3px 0;background:var(--aw-col,#F59E0B)}
    .trn-award-ico{width:34px;height:34px;border-radius:11px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:inset 0 1px 0 rgba(255,255,255,0.30)}
    .trn-award-ico.is-gold{background:linear-gradient(145deg,rgba(251,191,36,0.24),rgba(217,119,6,0.14));color:#B45309;border:1px solid rgba(245,158,11,0.32)}
    .trn-award-ico.is-violet{background:linear-gradient(145deg,rgba(168,85,247,0.22),rgba(109,40,217,0.12));color:#6D28D9;border:1px solid rgba(139,92,246,0.30)}
    .trn-award-ico.is-ruby{background:linear-gradient(145deg,rgba(244,63,94,0.20),rgba(190,18,60,0.12));color:#BE123C;border:1px solid rgba(244,63,94,0.28)}
    .trn-award-ico.is-emerald{background:linear-gradient(145deg,rgba(16,185,129,0.20),rgba(4,120,87,0.12));color:#047857;border:1px solid rgba(16,185,129,0.30)}
    html.dark .trn-award-ico.is-gold{background:rgba(251,191,36,0.18);color:#FDE68A;border-color:rgba(251,191,36,0.36)}
    html.dark .trn-award-ico.is-violet{background:rgba(168,85,247,0.18);color:#D8B4FE;border-color:rgba(192,132,252,0.36)}
    html.dark .trn-award-ico.is-ruby{background:rgba(244,63,94,0.18);color:#FDA4AF;border-color:rgba(251,113,133,0.36)}
    html.dark .trn-award-ico.is-emerald{background:rgba(16,185,129,0.18);color:#6EE7B7;border-color:rgba(52,211,153,0.36)}

    /* Tarjetas de Ronda en Podio */
    .trn-round-card{display:flex;align-items:center;gap:10px;padding:9px 11px;border-radius:14px;background:#FFFFFF;border:1px solid rgba(15,23,28,0.08);transition:transform 0.12s ease,border-color 0.14s ease}
    .trn-round-card:active{transform:scale(0.985)}
    html.dark .trn-round-card{background:#182420;border-color:rgba(255,255,255,0.09)}
    .trn-round-badge{width:28px;height:28px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;font-size:10.5px;font-weight:800;flex-shrink:0}

    .trn-evo-wrap{border-radius:16px;padding:11px 12px 9px;background:linear-gradient(180deg,#0A1512 0%,#10201B 100%);border:1px solid rgba(251,191,36,0.18)}
    .trn-fmt-ico{width:28px;height:28px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;background:rgba(15,23,28,0.055);color:#475569;margin-bottom:3px;transition:all 0.14s ease}
    html.dark .trn-fmt-ico{background:rgba(255,255,255,0.07);color:rgba(255,255,255,0.72)}
    .trn-fmt-btn.is-active .trn-fmt-ico{background:rgba(251,191,36,0.20);color:#FDE68A}
    .trn-scoring-hint{padding:7px 10px;border-radius:10px;font-size:10.5px;font-weight:600;line-height:1.35;color:#475569;background:rgba(15,23,28,0.04);border:1px solid rgba(15,23,28,0.06)}
    html.dark .trn-scoring-hint{color:rgba(255,255,255,0.68);background:rgba(255,255,255,0.045);border-color:rgba(255,255,255,0.08)}
    .trn-live-prog-track{height:4px;border-radius:999px;background:rgba(255,255,255,0.12);overflow:hidden;margin-top:7px}
    .trn-live-prog-fill{height:100%;border-radius:999px;background:linear-gradient(90deg,#F59E0B,#34D399);transition:width 0.3s ease}
    .trn-guest-btn{padding:4px 10px;border-radius:999px;font-size:11.5px;font-weight:700;border:1px dashed rgba(15,23,28,0.20);color:#64748B;background:transparent}
    html.dark .trn-guest-btn{border-color:rgba(255,255,255,0.22);color:rgba(255,255,255,0.68)}
  `;
  document.head.appendChild(st);
}
