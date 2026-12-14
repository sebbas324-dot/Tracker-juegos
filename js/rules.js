// Ludoteca v2.4 — Módulo Lazy: Guías Completas de Mesa (34 juegos estructurados + Dudas Frecuentes)
window.GAME_RULES_LIBRARY = {
  "skull_king": {
    "edition": "Edición clásica · Mazo 1–13 (66 cartas)",
    "quick": [
      {
        "k": "Rondas",
        "v": "10 (1→10 c.)"
      },
      {
        "k": "Mazo",
        "v": "66 cartas (1–13)"
      },
      {
        "k": "Triunfo",
        "v": "Negro (Pirata)"
      },
      {
        "k": "Bonus",
        "v": "+30 Pir · +50 Sir"
      }
    ],
    "setup": [
      "**Mazo clásico (66 cartas):** 4 palos numerados **1–13** (Amarillo, Verde, Morado y Negro/Triunfo) + **14 especiales**: 5 Huida (Escape), 5 Piratas, 1 Tigresa (Scary Mary), 2 Sirenas y 1 Skull King. *(Sin cartas 14 ni Kraken).* ",
      "**Reparto progresivo:** se juegan **10 rondas**. En la ronda **N** cada jugador recibe **N cartas** (1 en R1 … 10 en R10).",
      "**Orden de salida:** rota en sentido horario en cada ronda; dentro de la ronda sale siempre quien ganó la baza anterior."
    ],
    "turn": [
      "**Apuesta simultánea:** tras mirar tu mano, todos golpean la mesa (*«¡Yo-ho-ho!»*) y muestran con los dedos cuántas bazas creen ganar (**0 a N**).",
      "**Jugar la baza:** el jugador inicial marca el palo. Los demás deben **seguir ese palo** si tienen; las **cartas especiales** (Huida, Pirata, Sirena, Tigresa, Skull King) se pueden jugar en cualquier momento aunque tengas palo.",
      "**Resolver baza:** gana la carta más alta según la jerarquía; el ganador recoge la baza y lidera la siguiente.",
      "**Anotar ronda:** al terminar las N bazas se calculan aciertos, fallos y bonus de captura (solo cobran bonus quienes acierten su apuesta exacta)."
    ],
    "scoringTitle": "Jerarquía y Puntuación",
    "scoring": [
      {
        "k": "Jerarquía base",
        "v": "Huida < Color < Negro",
        "note": "Del 1 al 13; el palo Negro (Pirata) vence a los colores"
      },
      {
        "k": "Triángulo especial",
        "v": "Pir > Sir · SK > Pir · Sir > SK",
        "note": "Si coinciden Pirata + Sirena + Skull King, gana la Sirena"
      },
      {
        "k": "Acertar apuesta (> 0)",
        "v": "+20 / baza",
        "note": "Suma los bonus de captura que hayas logrado"
      },
      {
        "k": "Fallar apuesta (> 0)",
        "v": "−10 / diferencia",
        "note": "Pierdes 10 por cada baza de más o de menos (sin bonus)"
      },
      {
        "k": "Apostar 0 (acierto / fallo)",
        "v": "+10×R / −10×R",
        "note": "En Ronda 10 vale +100 si aciertas o −100 si fallas"
      },
      {
        "k": "SK captura Pirata",
        "v": "+30 c/u",
        "note": "Solo si el jugador del Skull King acertó su apuesta"
      },
      {
        "k": "Sirena captura al SK",
        "v": "+50 pts",
        "note": "Solo si el jugador de la Sirena acertó su apuesta"
      }
    ],
    "faq": [
      {
        "q": "¿Qué pasa si salen dos Piratas (o dos Sirenas) en la misma baza?",
        "a": "Gana siempre la **primera** que se jugó. La Tigresa jugada como Pirata cuenta igual que cualquier Pirata."
      },
      {
        "q": "¿Y si todos juegan carta de Huida (Escape)?",
        "a": "Se lleva la baza quien jugó la **primera Huida** (cuidado si apostaste 0)."
      },
      {
        "q": "¿Cómo funciona la Tigresa (Scary Mary)?",
        "a": "Al bajarla eliges si entra como **Pirata** o como **Huida**. Si entra como Pirata y la captura el Skull King, otorga **+30 pts**."
      },
      {
        "q": "¿Qué palo se sigue si el líder sale con carta especial?",
        "a": "Si sale con **Huida**, el siguiente jugador fija el palo a seguir. Si sale con **Pirata, Sirena o Skull King**, no hay palo obligatorio y todos juegan libremente."
      }
    ],
    "end": "Termina al puntuar la **Ronda 10**. Gana quien acumule más puntos totales.",
    "tiebreak": "Más rondas acertadas; si persiste el empate, se comparte la victoria o se juega 1 ronda extra de desempate."
  },
  "wyrmspan": {
    "edition": "4 rondas · Construcción de motores",
    "quick": [
      {
        "k": "Rondas",
        "v": "4 rondas"
      },
      {
        "k": "Inicio",
        "v": "3 mon · 1 huevo"
      },
      {
        "k": "Cartas",
        "v": "4 de 6 (paga 3 rec.)"
      },
      {
        "k": "Límite",
        "v": "Máx. 9 rec / 9 cart"
      }
    ],
    "setup": [
      "**Recursos iniciales:** cada jugador recibe **3 monedas**, **1 huevo**, **3 cartas de dragón** y **3 de cueva**.",
      "**Selección inicial:** de esas 6 cartas puedes quedarte **hasta 4 cartas** en total (mezcla de dragones y cuevas a tu elección) y eliges **3 recursos** de cualquier tipo (carne, oro, cristal o leche).",
      "**Tablero:** coloca **1 objetivo público** por ronda (4 en total), **3 dragones** y **3 cuevas** boca arriba en los expositores y elige cara del **Gremio de Dragones**."
    ],
    "turn": [
      "**Excavar cueva:** paga **1 moneda** + coste de la casilla (en columnas 3 y 4 cuesta además 1 huevo). Coloca 1 cueva en el primer espacio libre de una fila y activa su beneficio inmediato.",
      "**Atraer dragón:** paga **1 moneda** + coste impreso del dragón (recursos/huevos/leche) y colócalo en una cueva vacía compatible (Carmesí, Dorada o Amatista). Las crías requieren pagar su coste de crecimiento luego.",
      "**Explorar cueva:** paga **1 moneda** (y en la misma cueva: **+1 huevo** en la 2.ª exploración de la ronda y **+2 huevos** en la 3.ª; máx. 3 por cueva/ronda). Avanza tu aventurero de izquierda a derecha activando cada «Al explorar» y el poder del fondo.",
      "**Pasar:** cuando no puedas o no quieras actuar más, pasas hasta la siguiente ronda. Al empezar cada nueva ronda recibes **6 monedas y 1 huevo**."
    ],
    "scoringTitle": "Tabla de Puntuación Final",
    "scoring": [
      {
        "k": "Gremio de Dragones",
        "v": "Impreso",
        "note": "Puntos de casillas ocupadas y mayorías del tablero Gremio"
      },
      {
        "k": "Dragones y fin de partida",
        "v": "Impreso",
        "note": "Valor de cada dragón + habilidades de icono de reloj/fin"
      },
      {
        "k": "Objetivos públicos",
        "v": "4 rondas",
        "note": "Según tu posición en cada una de las 4 losetas"
      },
      {
        "k": "Huevos / Almacenados / Solapadas",
        "v": "1 pt c/u",
        "note": "Cada huevo sobre dragón, recurso guardado o carta debajo"
      },
      {
        "k": "Monedas sobrantes",
        "v": "1 pt c/u",
        "note": "Cada moneda que conserves al final de la Ronda 4"
      },
      {
        "k": "Recursos sobrantes",
        "v": "1 pt / 4",
        "note": "1 punto por cada 4 recursos restantes (sin contar monedas)"
      }
    ],
    "faq": [
      {
        "q": "¿Cuándo se aplica el límite de 9 recursos y 9 cartas?",
        "a": "Al **final de tu turno** (no durante una exploración): si superas 9 recursos o 9 cartas en mano, descartas el exceso."
      },
      {
        "q": "¿Las monedas cuentan para el límite de 9 recursos?",
        "a": "**No.** Las monedas y los huevos tienen su propia reserva y no cuentan para el límite de 9 recursos."
      },
      {
        "q": "¿Si alguien pasa, puede recibir beneficios de poderes rivales?",
        "a": "**Sí.** Aunque hayas pasado, sigues recibiendo cualquier recurso, huevo o carta que active el poder de otro jugador."
      }
    ],
    "end": "Al pasar todos en la **4.ª ronda**, se evalúa el último objetivo público y se suman todos los puntos.",
    "tiebreak": "Más monedas sobrantes > más recursos sobrantes > más cartas en mano."
  },
  "splendor_duel": {
    "edition": "Duelo exclusivo a 2 jugadores",
    "quick": [
      {
        "k": "Tablero",
        "v": "5×5 (25 gemas)"
      },
      {
        "k": "Inicio 2.º",
        "v": "+1 Privilegio"
      },
      {
        "k": "Límite",
        "v": "10 gemas · 3 res."
      },
      {
        "k": "Victoria",
        "v": "20p · 10👑 · 10 col."
      }
    ],
    "setup": [
      "**Tablero 5×5:** saca las 25 gemas de la bolsa al azar y colócalas siguiendo la **espiral** desde el centro hacia fuera.",
      "**Pirámide y Reales:** despliega 5 cartas de Nivel 1, 4 de Nivel 2 y 3 de Nivel 3; deja visibles las **4 cartas Reales** y los **3 Privilegios**.",
      "**Compensación:** el **2.º jugador** empieza la partida con **1 Privilegio**."
    ],
    "turn": [
      "**Acciones opcionales (antes de la principal):** gastar Privilegios (1 gema NO oro por cada privilegio) y/o **rellenar el tablero** con la bolsa (si rellenas, tu rival gana **1 Privilegio**).",
      "**Acción principal (elige 1):** **A) Tomar hasta 3 gemas** contiguas en línea recta (horizontal, vertical o diagonal, sin oro y sin huecos). **B) Comprar 1 carta** (de la pirámide o reservada). **C) Reservar 1 carta + 1 oro** (máx. 3 reservadas).",
      "**Comprobaciones al cerrar turno:** descarta gemas si pasas de **10**; si alcanzas **3 o 6 coronas**, elige inmediatamente 1 carta Real; luego comprueba si cumples una condición de victoria."
    ],
    "scoringTitle": "Reglas Clave y Victoria Inmediata",
    "scoring": [
      {
        "k": "Victoria por Puntos",
        "v": "20+ pts",
        "note": "Suma de cartas compradas + cartas Reales"
      },
      {
        "k": "Victoria por Coronas",
        "v": "10+ coronas",
        "note": "Sumando coronas en cartas de joya y Reales"
      },
      {
        "k": "Victoria por Color",
        "v": "10+ pts mismo color",
        "note": "En cartas de un solo color (incl. comodines vinculados)"
      },
      {
        "k": "Dar Privilegio al rival",
        "v": "3 iguales o 2 perlas",
        "note": "Si tomas 3 gemas del mismo color o las 2 perlas a la vez"
      },
      {
        "k": "Rellenar tablero",
        "v": "+1 Privilegio rival",
        "note": "El rival recibe 1 privilegio antes de que tomes gemas"
      }
    ],
    "faq": [
      {
        "q": "¿Cómo funcionan las cartas de gema Comodín (doradas)?",
        "a": "Solo puedes comprarlas si ya tienes **al menos 1 carta de un color** en tu mesa; debes acoplarla a ese color para siempre y suma sus puntos/coronas a ese color."
      },
      {
        "q": "¿Qué pasa si el rival debe ganar un Privilegio y no quedan libres?",
        "a": "Te **roba** uno de tus Privilegios. Si ya tiene los 3, no pasa nada."
      },
      {
        "q": "¿Puedo ganar en mitad del turno o solo al terminarlo?",
        "a": "La victoria se comprueba al **final de tu turno** (si te toca un turno extra por habilidad de carta, puedes ganar ya al cerrar el primero)."
      }
    ],
    "end": "La partida termina **de inmediato** al final del turno en que un jugador cumple cualquiera de las 3 condiciones de victoria (no hay último turno del rival).",
    "tiebreak": "No existe empate: el juego termina instantáneamente en cuanto el jugador activo alcanza una condición de victoria."
  },
  "terraforming_mars": {
    "edition": "Base · Generaciones y Corporaciones",
    "quick": [
      {
        "k": "VT inicial",
        "v": "20 (14 solo)"
      },
      {
        "k": "Cartas",
        "v": "3 M€ c/u"
      },
      {
        "k": "Estándar",
        "v": "8🌿=Veg · 8🔥=+1°C"
      },
      {
        "k": "Fin",
        "v": "14%O₂ · +8°C · 9🌊"
      }
    ],
    "setup": [
      "**Marcadores:** coloca el Valor de Terraformación (**VT**) de cada jugador en **20** (en solitario en **14**). Producción inicial a **0** en partidas normales (o 1 en modo principiante).",
      "**Corporación y mano:** reparte **2 corporaciones** (eliges 1) y **10 cartas de proyecto** (compras las que quieras a **3 M€ c/u** pagando con el dinero de tu corporación).",
      "**Tablero:** 9 losetas de Océano en su pila, Temperatura en **−30 °C** y Oxígeno en **0 %**."
    ],
    "turn": [
      "**Orden de turno:** a partir de la Generación 2, pasa el marcador de jugador inicial en sentido horario.",
      "**Investigación:** cada jugador roba **4 cartas** y compra las que quiera pagando **3 M€** por cada una (el resto se descarta).",
      "**Acciones (por turnos):** haz **1 o 2 acciones** (jugar carta, proyecto estándar, activar acción azul de carta, reclamar Hito, financiar Recompensa, convertir 8 plantas en Vegetación o 8 calor en +1 °C) o **Pasa** para el resto de la generación.",
      "**Producción:** la **Energía sobrante** se convierte en **Calor**; después todos cobran **VT + producción de M€** y el resto de sus producciones."
    ],
    "scoringTitle": "Hitos, Recompensas y Puntuación",
    "scoring": [
      {
        "k": "Hitos (máx. 3 en total)",
        "v": "8 M€ → +5 pts",
        "note": "Terraformador (35 VT), Alcalde (3 ciud.), Jardinero (3 veg.), Constructor (8 edif.), Estratega (16 cartas)"
      },
      {
        "k": "Recompensas (máx. 3)",
        "v": "8 / 14 / 20 M€",
        "note": "1.º gana +5 pts · 2.º gana +2 pts (en 2p solo puntúa el 1.º)"
      },
      {
        "k": "Valor de Terraformación",
        "v": "1 pt / VT",
        "note": "Tu posición final en el track de VT"
      },
      {
        "k": "Losetas de Vegetación",
        "v": "1 pt c/u",
        "note": "Colocar una vegetación sube +1% O₂ (y +1 VT si no estaba al máx.)"
      },
      {
        "k": "Losetas de Ciudad",
        "v": "1 pt / veg. ady.",
        "note": "Cuenta CUALQUIER vegetación adyacente (propia o rival)"
      },
      {
        "k": "Cartas de proyecto",
        "v": "Impreso",
        "note": "Puntos fijos y dinámicos (por microbios, animales, jovianos…)"
      }
    ],
    "faq": [
      {
        "q": "¿En 2 jugadores se otorga el 2.º puesto en Recompensas?",
        "a": "**No.** En partidas de 2 jugadores solo el 1.º cobra +5 pts (en caso de empate en 1.º, ambos cobran +5 pts)."
      },
      {
        "q": "¿Se pueden colocar ciudades adyacentes entre sí?",
        "a": "**No**, nunca puedes colocar una ciudad junto a otra ciudad (salvo cartas específicas como *Noctis City* o fuera de Marte)."
      },
      {
        "q": "¿Qué pasa con las plantas al terminar la última generación?",
        "a": "Tras la última fase de Producción hay una **ronda final de conversiones de plantas** en orden de turno para gastar las 8 plantas en vegetaciones extra (ya no suben O₂ ni VT, pero sí dan puntos)."
      }
    ],
    "end": "Al cerrar la generación en que los **3 parámetros globales** estén al máximo (**14 % O₂**, **+8 °C** y **9 Océanos**) + última fase de Vegetaciones.",
    "tiebreak": "Más megacréditos (M€) sobrantes al final de la partida."
  },
  "harmonies": {
    "edition": "Cara A (Río) · Cara B (Islas)",
    "quick": [
      {
        "k": "Reserva",
        "v": "3 fichas / espacio"
      },
      {
        "k": "Espacios",
        "v": "3 (2p) · 5 (3–4p)"
      },
      {
        "k": "Animales",
        "v": "Máx. 4 activas"
      },
      {
        "k": "Fin",
        "v": "Bolsa o ≤2 huecos"
      }
    ],
    "setup": [
      "**Tablero:** elige **Cara A (Río)** o **Cara B (Islas)** igual para todos. Coloca 3 fichas al azar de la bolsa en cada espacio central (**3 espacios en 2p**, **5 en 3–4p**).",
      "**Animales:** despliega **5 cartas de animal** boca arriba. Si jugáis con **Espíritus de la Naturaleza**, cada uno recibe 2 y elige 1 antes de empezar."
    ],
    "turn": [
      "**Obligatorio — Coger 3 fichas:** toma las 3 fichas de un mismo espacio central y colócalas en tu tablero respetando las alturas permitidas (puedes apilar sobre fichas ya puestas en turnos previos).",
      "**Opcional — Coger 1 carta de animal:** elige 1 de las 5 visibles (máx. **4 cartas sin completar** delante de ti). No se rellena hasta el final de tu turno.",
      "**Opcional — Colocar cubos de animal:** en cualquier momento de tu turno, si tu tablero reproduce el patrón de una carta activa, coloca 1 cubo de esa carta sobre la ficha marcada (máx. 1 cubo por casilla)."
    ],
    "scoringTitle": "Reglas de Altura y Puntuación",
    "scoring": [
      {
        "k": "Árboles (Verde)",
        "v": "1 / 3 / 7 pts",
        "note": "Solo verde (1) · 1 marrón + verde (3) · 2 marrones + verde (7)"
      },
      {
        "k": "Montañas (Gris)",
        "v": "1 / 3 / 7 pts",
        "note": "Altura 1/2/3 — ¡SOLO puntúan si tocan otra montaña!"
      },
      {
        "k": "Campos (Amarillo)",
        "v": "5 pts / grupo",
        "note": "Cada grupo conectado de 2 o más fichas amarillas"
      },
      {
        "k": "Edificios (Rojo)",
        "v": "5 pts c/u",
        "note": "Altura 2 (base gris/marrón/roja + roja) tocando 3+ colores"
      },
      {
        "k": "Agua (Cara A · Río)",
        "v": "2/5/8/11/15/+4",
        "note": "Solo cuenta tu río continuo más largo (2, 3, 4, 5, 6, 7+ fichas)"
      },
      {
        "k": "Agua (Cara B · Islas)",
        "v": "5 pts / isla",
        "note": "Cada zona de tierra separada por fichas azules"
      },
      {
        "k": "Animales y Espíritu",
        "v": "Número mayor",
        "note": "Puntos del espacio descubierto más alto de cada carta"
      }
    ],
    "faq": [
      {
        "q": "¿Un tronco marrón sin copa verde puntúa algo?",
        "a": "**No.** Los troncos sueltos valen 0 puntos, aunque sí cuentan como color marrón adyacente para un Edificio."
      },
      {
        "q": "¿Puede un Edificio usar su propia base o un cubo para los 3 colores?",
        "a": "Cuenta los colores de las **fichas superiores** de las casillas adyacentes (el color de la casilla del edificio NO cuenta; un tronco sin copa cuenta como marrón)."
      },
      {
        "q": "¿Si vacío una carta de animal puedo coger otra para tener más de 4?",
        "a": "Las cartas **completadas** se apartan y **ya no cuentan** para el límite de 4 activas."
      }
    ],
    "end": "Se dispara si la bolsa no puede rellenar un espacio o si alguien termina su turno con **≤ 2 casillas vacías**. Se termina la ronda para que todos jueguen el mismo número de turnos.",
    "tiebreak": "Más cubos de animal colocados sobre el tablero."
  },
  "lotr_duel": {
    "edition": "Duelo por la Tierra Media · 2 jugadores",
    "quick": [
      {
        "k": "Bandos",
        "v": "Comunidad vs Sauron"
      },
      {
        "k": "Capítulos",
        "v": "3 pirámides"
      },
      {
        "k": "Monedas",
        "v": "2 Com · 3 Sauron"
      },
      {
        "k": "Victoria",
        "v": "Anillo · 6P · 7Reg"
      }
    ],
    "setup": [
      "**Tablero central:** coloca la **Carrera del Anillo** (Frodo/Sam delante de los Nazgûl), las **7 Regiones** con las unidades iniciales de ambos bandos y **3 losetas de Lugar** boca arriba.",
      "**Capítulos:** forma la pirámide del **Capítulo 1** (boca arriba y boca abajo según el diagrama). La Comunidad empieza con **2 monedas** y Sauron con **3 monedas**."
    ],
    "turn": [
      "**Elegir carta de la pirámide (1 de 2 usos):** toma cualquier carta totalmente descubierta y **cómprala** (pagando sus símbolos de recurso o 1 moneda por cada recurso faltante; gratis si tienes el símbolo de enlace) O **descártala** para cobrar monedas según el capítulo (**1 / 2 / 3 monedas**).",
      "**O comprar una loseta de Lugar:** paga su coste en recursos/monedas para colocar tu Fortaleza en esa Región y activar su efecto inmediato.",
      "**Resolver conflictos y alianzas:** si en una Región coinciden unidades de ambos bandos, se eliminan **1 a 1** al instante. Al juntar símbolos iguales de una raza desbloqueas una ficha de **Alianza**."
    ],
    "scoringTitle": "3 Formas de Victoria Inmediata",
    "scoring": [
      {
        "k": "Carrera del Anillo",
        "v": "Victoria directa",
        "note": "Comunidad llega al Monte del Destino · Sauron alcanza a los Hobbits"
      },
      {
        "k": "Apoyo de los Pueblos",
        "v": "6 razas distintas",
        "note": "Reunir los 6 símbolos de raza diferentes en tus cartas verdes"
      },
      {
        "k": "Control de la Tierra Media",
        "v": "7 de 7 Regiones",
        "note": "Tener presencia (unidad o fortaleza) en las 7 Regiones a la vez"
      },
      {
        "k": "Fin del Capítulo 3",
        "v": "Más Regiones",
        "note": "Si nadie ganó antes, vence quien tenga presencia en más Regiones"
      }
    ],
    "faq": [
      {
        "q": "¿Qué significa tener presencia en una Región?",
        "a": "Tener al menos **1 unidad** o **1 fortaleza** tuya en esa Región. Las unidades rivales se eliminan 1 a 1 al coincidir, pero las fortalezas no se destruyen."
      },
      {
        "q": "¿Quién empieza el Capítulo 2 y el Capítulo 3?",
        "a": "El jugador que jugó la última carta del capítulo anterior decide quién empieza el siguiente capítulo (si no hubo victoria inmediata)."
      },
      {
        "q": "¿Los símbolos de recurso se gastan al comprar una carta?",
        "a": "**No.** Los símbolos de tus cartas grises son permanentes; solo gastas monedas para suplir los símbolos que aún no produzcas."
      }
    ],
    "end": "Termina al instante con cualquiera de las **3 victorias inmediatas**, o al agotarse la pirámide del **Capítulo 3**.",
    "tiebreak": "Al final del Capítulo 3, si ambos tienen presencia en el mismo número de Regiones, la victoria es compartida."
  },
  "lotr_battle": {
    "edition": "Batalla por la Tierra Media · 2–4 jugadores",
    "quick": [
      {
        "k": "Jugadores",
        "v": "2–4 jugadores"
      },
      {
        "k": "Objetivo",
        "v": "Capturar villanos"
      },
      {
        "k": "Puntuación",
        "v": "Suma de VP"
      },
      {
        "k": "Clave",
        "v": "Golpe de gracia"
      }
    ],
    "setup": [
      "**Mazos:** baraja el mazo de **Villanos/Aventura** y revela los enemigos activos en el centro según el número de jugadores.",
      "**Mano inicial:** reparte la mano inicial de **Héroes y Acciones** a cada jugador y deja el mazo de robo accesible."
    ],
    "turn": [
      "**Jugar cartas:** baja cartas de Héroe, equipo o acción para generar **fuerza de ataque** y activar habilidades de apoyo o robo.",
      "**Atacar villanos:** asigna tu daño a los villanos activos. Si igualas o superas su resistencia, **derrotas y capturas** la carta de villano.",
      "**Reponer:** retira cartas gastadas, rellena la fila de enemigos si fue derrotado alguno y repón tu mano hasta el límite."
    ],
    "scoringTitle": "Cálculo de Victoria",
    "scoring": [
      {
        "k": "Villanos derrotados",
        "v": "VP impresos",
        "note": "Solo quien asesta el golpe final se queda la carta"
      },
      {
        "k": "Bonificaciones de carta",
        "v": "Según efecto",
        "note": "Cartas de trofeo, artefactos o misiones cumplidas"
      },
      {
        "k": "Daño parcial",
        "v": "0 pts",
        "note": "Cuidado con debilitar un jefe y dejar el remate al siguiente"
      }
    ],
    "faq": [
      {
        "q": "¿Qué pasa si dos jugadores ayudan a dañar al mismo villano?",
        "a": "La carta de villano y sus puntos se los lleva quien consiga **rematarlo** en su turno."
      },
      {
        "q": "¿Cuándo se repone la fila de enemigos?",
        "a": "Al final del turno en que un villano cae, se revela el siguiente del mazo para mantener la zona activa completa."
      }
    ],
    "end": "Al derrotar al villano final o agotarse el mazo de enemigos. Gana quien sume más puntos de victoria.",
    "tiebreak": "Más villanos derrotados en total; si persiste, el villano capturado de mayor valor."
  },
  "jaipur": {
    "edition": "Al mejor de 3 rondas · 2 jugadores",
    "quick": [
      {
        "k": "Victoria",
        "v": "2 Sellos (Bo3)"
      },
      {
        "k": "Mercado",
        "v": "5 cartas (3🐪+2)"
      },
      {
        "k": "Límite mano",
        "v": "7 cartas (sin 🐪)"
      },
      {
        "k": "Rebaño",
        "v": "+5 pts mayor"
      }
    ],
    "setup": [
      "**Mercado:** coloca **3 camellos** + **2 cartas** del mazo boca arriba (5 en total).",
      "**Mano:** reparte **5 cartas** a cada jugador; todos los camellos bajan inmediatamente boca arriba a tu **rebaño**.",
      "**Fichas:** ordena las 6 pilas de mercancía de mayor valor arriba a menor abajo y baraja boca abajo las 3 pilas de bonificación (**3, 4 y 5 cartas**)."
    ],
    "turn": [
      "**Opción A — Tomar cartas (elige 1):** coger **1 sola mercancía** (repón del mazo); coger **TODOS los camellos** del mercado (repón); o **intercambiar 2+ cartas** entre el mercado y tu mano/rebaño (sin superar 7 cartas en mano).",
      "**Opción B — Vender mercancía:** descarta cartas de **un solo tipo** (Diamantes, Oro y Plata exigen **mínimo 2 cartas**). Toma tantas fichas de esa pila como cartas vendidas.",
      "**Bonificación por lote:** si vendes **3, 4 o 5+ cartas** en una misma venta, roba además la ficha superior del montón de bonus correspondiente."
    ],
    "scoringTitle": "Fichas y Bonificaciones",
    "scoring": [
      {
        "k": "Diamantes / Oro / Plata",
        "v": "Mín. 2 cartas",
        "note": "No se pueden vender de una en una"
      },
      {
        "k": "Telas / Especias / Cuero",
        "v": "Desde 1 carta",
        "note": "Válidas para ventas rápidas o lotes de 3–5"
      },
      {
        "k": "Bonus 3 cartas",
        "v": "+1 a +3 pts",
        "note": "Ficha secreta al azar de la pila de 3"
      },
      {
        "k": "Bonus 4 cartas",
        "v": "+4 a +6 pts",
        "note": "Ficha secreta al azar de la pila de 4"
      },
      {
        "k": "Bonus 5+ cartas",
        "v": "+8 a +10 pts",
        "note": "Válido también si vendes 6 o 7 de golpe"
      },
      {
        "k": "Ficha de Camellos",
        "v": "+5 pts",
        "note": "Al jugador con más camellos al final de la ronda (empate: nadie)"
      }
    ],
    "faq": [
      {
        "q": "¿Los camellos cuentan para el límite de 7 cartas en mano?",
        "a": "**Nunca.** Tu rebaño está sobre la mesa y puedes tener tantos camellos como quieras."
      },
      {
        "q": "¿Puedo intercambiar una mercancía por la misma mercancía del mercado?",
        "a": "**No.** Las cartas que entregues al mercado deben ser de distinto tipo que las que recoges (sí puedes entregar camellos)."
      },
      {
        "q": "¿Si solo quedan 2 fichas en una pila y vendo 4 cartas, cobro bonus de 4?",
        "a": "**Sí.** Te llevas las 2 fichas que queden y **sí cobras** la ficha de bonificación de 4 cartas."
      }
    ],
    "end": "La ronda acaba al vaciarse **3 pilas de mercancía** o al agotarse el mazo de robo. Quien sume más puntos gana **1 Sello de Excelencia**; gana la partida el primero en lograr **2 Sellos**.",
    "tiebreak": "En cada ronda: más fichas de bonificación > más fichas de mercancía."
  },
  "unstable_unicorns": {
    "edition": "2.ª edición · Caos en el Establo",
    "quick": [
      {
        "k": "Inicio",
        "v": "1 Bebé + 5 cartas"
      },
      {
        "k": "Meta 2–5p",
        "v": "7 Unicornios"
      },
      {
        "k": "Meta 6–8p",
        "v": "6 Unicornios"
      },
      {
        "k": "Límite mano",
        "v": "7 cartas"
      }
    ],
    "setup": [
      "**Ajuste a 2 jugadores:** retira TODAS las cartas marcadas con el icono **«2P»** en la esquina inferior.",
      "**Establo y mano:** cada jugador coloca **1 Unicornio Bebé** de la Guardería en su Establo y roba **5 cartas** del mazo principal."
    ],
    "turn": [
      "**1. Inicio de turno:** resuelve todos los efectos «Si esta carta está en tu Establo al inicio de tu turno» (se activan simultáneamente).",
      "**2. Fase de robo:** roba **1 carta** del mazo.",
      "**3. Fase de acción (elige 1):** **juega 1 carta** de tu mano (Unicornio, Magia, Mejora o Desventaja) **O** **roba 1 carta extra**.",
      "**4. Fin de turno:** descarta hasta quedarte con un máximo de **7 cartas** en la mano."
    ],
    "scoringTitle": "Tipos de Carta y Relinchos",
    "scoring": [
      {
        "k": "Unicornios (Bebé/Básico/Mágico)",
        "v": "1 c/u",
        "note": "Cuentan para la meta (algunos especiales valen por 2)"
      },
      {
        "k": "Mejoras (naranja)",
        "v": "En cualquier Establo",
        "note": "Dan habilidades pasivas permanentes (normalmente en el tuyo)"
      },
      {
        "k": "Desventajas (amarillo)",
        "v": "En cualquier Establo",
        "note": "Penalizan al dueño del Establo donde se coloquen"
      },
      {
        "k": "Relincho (Neigh)",
        "v": "Instantánea",
        "note": "Anula cualquier carta que se esté jugando; encadenable"
      },
      {
        "k": "Super Relincho",
        "v": "Inanularble",
        "note": "Cancela una carta y NO puede recibir otro Relincho"
      }
    ],
    "faq": [
      {
        "q": "¿Se puede usar «Relincho» contra un efecto de Establo?",
        "a": "**No.** Relincho solo anula cartas **jugadas desde la mano**, nunca efectos de cartas ya en mesa ni Unicornios que entren por un efecto."
      },
      {
        "q": "¿Qué diferencia hay entre Sacrificar y Destruir?",
        "a": "**Sacrificar** siempre afecta a una carta de **tu propio** Establo; **Destruir** afecta a una carta de un Establo (normalmente rival). Los Bebés vuelven a la Guardería, no al descarte."
      },
      {
        "q": "¿Y si se acaba el mazo antes de que nadie llegue a 7 unicornios?",
        "a": "La partida termina al instante: gana quien tenga **más Unicornios** en su Establo."
      }
    ],
    "end": "Gana al instante el primer jugador que reúna **7 Unicornios** en su Establo (**6** en partidas de 6–8 jugadores).",
    "tiebreak": "Si el mazo se agota con empate en unicornios, suma el total de **letras** de los nombres de los unicornios en cada Establo."
  },
  "oceanos_de_papel": {
    "edition": "Sea Salt & Paper · Combos y Sirenas",
    "quick": [
      {
        "k": "Meta 2p",
        "v": "40 puntos"
      },
      {
        "k": "Meta 3p / 4p",
        "v": "35 / 30 pts"
      },
      {
        "k": "Cierre ronda",
        "v": "7+ pts (Stop / Últ.)"
      },
      {
        "k": "Instawin",
        "v": "4 Sirenas"
      }
    ],
    "setup": [
      "**Mesa:** baraja el mazo y voltea **2 cartas** boca arriba formando las **2 pilas de descarte**.",
      "**Manos:** todos los jugadores empiezan con la **mano vacía**."
    ],
    "turn": [
      "**Robar (elige 1):** roba **2 cartas** del mazo (te quedas 1 y descartas 1 en cualquiera de las dos pilas) **O** toma la carta superior de una pila de descarte.",
      "**Jugar parejas Dúo (opcional, tantas como puedas):** baja 2 cartas iguales frente a ti para activar su efecto inmediato (+1 pt cada pareja al final).",
      "**Cerrar ronda (opcional si tienes 7+ pts totales):** anuncia **«STOP»** (todos puntúan ya) o **«ÚLTIMA OPORTUNIDAD»** (cada rival tiene 1 último turno para intentar superarte)."
    ],
    "scoringTitle": "Puntuación de Cartas y Cierre",
    "scoring": [
      {
        "k": "Parejas Dúo jugadas",
        "v": "+1 pt c/u",
        "note": "Cangrejos (pila), Barcos (turno), Peces (mazo), Tiburón+Nadador (roba 1)"
      },
      {
        "k": "Conchas (1–6)",
        "v": "0/2/4/6/8/10",
        "note": "Colección progresiva (1 sola carta vale 0)"
      },
      {
        "k": "Pulpos (1–5)",
        "v": "0/3/6/9/12",
        "note": "Colección progresiva (1 sola carta vale 0)"
      },
      {
        "k": "Pingüinos (1–3) / Marineros (1–2)",
        "v": "1/3/5 · 0/5",
        "note": "2 Marineros = 5 pts (1 solo vale 0)"
      },
      {
        "k": "Multiplicadores",
        "v": "+1/+2/+3",
        "note": "Faro +1/barco · Banco +1/pez · Colonia +2/pingüino · Capitán +3/marinero"
      },
      {
        "k": "Sirenas (1–4)",
        "v": "Color mayoritario",
        "note": "1 pt por carta de tu color más numeroso (4 Sirenas = ¡Victoria ya!)"
      },
      {
        "k": "Última Oportunidad (éxito / fallo)",
        "v": "Pts+Bonus / Solo Bonus",
        "note": "Si ganas el reto: cobras puntos + bonus color (rivales solo bonus); si fallas: al revés"
      }
    ],
    "faq": [
      {
        "q": "¿Cómo puntúan 2 o 3 Sirenas?",
        "a": "Cada Sirena elige un **color diferente** (nunca puedes repetir el mismo color para dos Sirenas): la 1.ª tu color más abundante, la 2.ª el segundo, etc."
      },
      {
        "q": "¿Si empato en puntuación tras pedir «Última Oportunidad», gano la apuesta?",
        "a": "**Sí.** Empatar en el primer puesto cuenta como éxito para quien cantó Última Oportunidad."
      },
      {
        "q": "¿Qué ocurre si se agota el mazo sin que nadie cierre la ronda?",
        "a": "La ronda termina inmediatamente y **nadie suma puntos** en esa ronda."
      }
    ],
    "end": "Al alcanzar **40 pts (2p)**, **35 pts (3p)** o **30 pts (4p)** al final de una ronda, o al instante si alguien reúne **4 Sirenas**.",
    "tiebreak": "Quien tenga mayor puntuación total; en empate exacto al cruzar la meta, victoria compartida."
  },
  "last_bullet": {
    "edition": "PvP (2–5p) · Cooperativo · Solitario",
    "quick": [
      {
        "k": "Modos",
        "v": "PvP · Coop · Solo"
      },
      {
        "k": "Recurso",
        "v": "Balas / Cargador"
      },
      {
        "k": "Clave",
        "v": "Defensa y recarga"
      },
      {
        "k": "Victoria",
        "v": "Último en pie"
      }
    ],
    "setup": [
      "**Elige modo:** prepara el mazo y objetivos según juguéis en **PvP (2–5p)**, **Cooperativo** o **Solitario** (recuerda marcar el modo al registrar en la app).",
      "**Equipamiento inicial:** cada jugador recibe su personaje/vidas, cargador inicial y mano inicial de cartas de disparo, defensa y habilidad."
    ],
    "turn": [
      "**Evaluar cargador:** comprueba tus balas disponibles antes de atacar o gastar defensas.",
      "**Ejecutar acciones:** dispara a objetivos a alcance, activa habilidades de personaje, usa coberturas/esquivas o **recarga** cuando te quedes expuesto.",
      "**Resolver impactos y reponer:** aplica bajas o daño y repón cartas según las reglas del modo elegido."
    ],
    "scoringTitle": "Condiciones según Modo",
    "scoring": [
      {
        "k": "Modo PvP (2–5p)",
        "v": "Último superviviente",
        "note": "Elimina al resto gestionando tus defensas y recargas"
      },
      {
        "k": "Modo Cooperativo",
        "v": "Objetivo común",
        "note": "Coordinad recargas y coberturas para sobrevivir todos"
      },
      {
        "k": "Modo Solitario",
        "v": "Superar escenario",
        "note": "Sobrevive a las oleadas con recursos limitados"
      }
    ],
    "faq": [
      {
        "q": "¿Puedo atacar si no tengo balas en el cargador?",
        "a": "**No.** Necesitas invertir tu acción en recargar antes de volver a disparar, momento en el que eres más vulnerable."
      },
      {
        "q": "¿Cómo se registra en Ludoteca según el modo?",
        "a": "En la pestaña Registrar elige **PvP**, **Cooperativo** o **Solitario** arriba para que las estadísticas de Elo y victorias se separen correctamente."
      }
    ],
    "end": "Termina cuando queda un único superviviente (PvP) o cuando se completa/falla el objetivo del escenario (Coop/Solo).",
    "tiebreak": "En eliminación simultánea: más vidas/escudos restantes antes del último cruce o revancha rápida."
  },
  "splendor_marvel": {
    "edition": "Gemas del Infinito · 2–4 jugadores",
    "quick": [
      {
        "k": "Gemas / color",
        "v": "4 (2p) · 5 (3p) · 7 (4p)"
      },
      {
        "k": "Límite fichas",
        "v": "10 al fin de turno"
      },
      {
        "k": "Meta fin",
        "v": "16+ pts + 5 col. + 🟢"
      },
      {
        "k": "Vengadores",
        "v": "+3 pts (mín. 3 iconos)"
      }
    ],
    "setup": [
      "**Fichas por jugadores:** coloca **4 de cada uno de los 5 colores** (2p), **5** (3p) o **7** (4p) + **5 fichas grises de S.H.I.E.L.D.** (comodín) + **1 Gema del Tiempo (verde)** aparte.",
      "**Cartas y Lugares:** despliega 4 cartas por cada Nivel (1, 2 y 3), coloca tantas losetas de **Lugar** como jugadores (2 en 2p) y deja la loseta **¡Vengadores Unidos!** (+3 pts) visible."
    ],
    "turn": [
      "**Elige 1 acción:** **A) Tomar 3 gemas de colores distintos**. **B) Tomar 2 gemas del mismo color** (solo si quedan **4 o más** en esa pila). **C) Reservar 1 carta + 1 comodín S.H.I.E.L.D.** (máx. 3 reservadas). **D) Comprar 1 carta** (de mesa o reservada).",
      "**Gema del Tiempo (verde):** al comprar una carta de **Nivel 3** que muestre el icono verde, coges la ficha verde (no ocupa espacio de las 10 fichas).",
      "**Vengadores y Lugares:** si llegas a 3+ iconos de Vengadores y superas a quien tiene la loseta **¡Vengadores Unidos!**, te la llevas (+3 pts). Si cumples el requisito de un Lugar, lo reclamas gratis (máx. 1 por turno)."
    ],
    "scoringTitle": "Requisitos del Guantelete y Fin",
    "scoring": [
      {
        "k": "Condición 1 — Puntos",
        "v": "16+ pts",
        "note": "Sumando personajes, Lugares y ¡Vengadores Unidos! (+3)"
      },
      {
        "k": "Condición 2 — Colores",
        "v": "1 de cada color",
        "note": "Al menos 1 carta comprada de los 5 colores de gema"
      },
      {
        "k": "Condición 3 — Tiempo",
        "v": "Gema Verde (L3)",
        "note": "Haber comprado al menos 1 carta de Nivel 3"
      },
      {
        "k": "¡Vengadores Unidos!",
        "v": "+3 pts móvil",
        "note": "Se exige 3+ iconos; cambia de dueño si alguien te supera estrictamente"
      }
    ],
    "faq": [
      {
        "q": "¿Si llego a 16 puntos pero me falta un color o la Gema Verde, acaba la partida?",
        "a": "**No.** Tienes que cumplir las **3 condiciones a la vez** (16+ pts, los 5 colores y una carta de Nivel 3) para activar la última ronda."
      },
      {
        "q": "¿Si empato en iconos de Vengadores con el dueño actual, le quito la loseta?",
        "a": "**No.** Quien ya posee *¡Vengadores Unidos!* la conserva ante empates; hay que **superarlo estrictamente**."
      },
      {
        "q": "¿La ficha verde cuenta para el límite de 10 fichas?",
        "a": "**No**, es un marcador de requisito, no una ficha gastable."
      }
    ],
    "end": "En cuanto un jugador cumple las **3 condiciones del Guantelete**, se termina la ronda en curso para que todos tengan los mismos turnos.",
    "tiebreak": "Más puntos totales > poseer la loseta ¡Vengadores Unidos! > menos cartas de personaje compradas."
  },
  "azul_duel": {
    "edition": "Cúpulas y Azulejos · 2 jugadores",
    "quick": [
      {
        "k": "Rondas",
        "v": "5 rondas"
      },
      {
        "k": "Fábricas",
        "v": "5 expositores"
      },
      {
        "k": "Penalización",
        "v": "Suelo roto"
      },
      {
        "k": "Objetivo",
        "v": "Cúpulas y bonos"
      }
    ],
    "setup": [
      "**Tableros:** cada jugador prepara su tablero de palacio con líneas de patrón y espacio para **placas de cúpula**.",
      "**Centro:** despliega las **5 fábricas** con fichas de la bolsa, las placas de cúpula disponibles y los **objetivos de bonificación** comunes de la partida."
    ],
    "turn": [
      "**Fase 1 — Colocar placas de cúpula:** por turnos, elegid y colocad placas de cúpula en vuestro tablero (definirán los colores y requisitos que podréis completar).",
      "**Fase 2 — Draft de azulejos:** toma todos los azulejos de **1 color** de una fábrica (los sobrantes pasan a las pilas del centro en el orden que elijas) O toma el color superior de las pilas del centro (quien coge el marcador de 1.º jugador va primero la próxima ronda pero pierde 1 pt en el suelo).",
      "**Fase 3 — Alicatado y puntuación:** por cada línea de patrón completa, traslada 1 azulejo a su casilla de la cúpula y puntúa adyacencias en fila/columna; resta las penalizaciones del suelo."
    ],
    "scoringTitle": "Puntuación y Bonos",
    "scoring": [
      {
        "k": "Azulejo aislado",
        "v": "1 pt",
        "note": "Si no toca ningún otro azulejo al colocarse"
      },
      {
        "k": "Adyacencias",
        "v": "Suma fila + col.",
        "note": "Cada línea horizontal y vertical conectada puntúa entera"
      },
      {
        "k": "Fichas de bonificación",
        "v": "Comodín / Extra",
        "note": "Ayudan a completar colores difíciles en tus cúpulas"
      },
      {
        "k": "Objetivos de fin de partida",
        "v": "Según losetas",
        "note": "Cúpulas completas, colores completos o patrones de loseta"
      },
      {
        "k": "Suelo roto",
        "v": "−1 a −3 c/u",
        "note": "Cada azulejo sobrante resta puntos (nunca bajas de 0)"
      }
    ],
    "faq": [
      {
        "q": "¿Puedo empezar un color en una línea si ya lo completé en esa fila de la cúpula?",
        "a": "**No.** Si ese color ya está cubierto en esa fila/sección, cualquier azulejo sobrante cae directo al suelo roto."
      },
      {
        "q": "¿Cómo funcionan las pilas del centro en Azul Duel?",
        "a": "A diferencia del Azul clásico, las fichas sobrantes se apilan ordenadamente y **solo puedes tomar el color que esté arriba** en las pilas."
      }
    ],
    "end": "Termina al concluir la **5.ª ronda** y sumar los bonos de las losetas de objetivo final.",
    "tiebreak": "Más placas/filas completadas; si persiste, victoria compartida."
  },
  "ttr_europa": {
    "edition": "Mapa Europa · Túneles, Ferries y Estaciones",
    "quick": [
      {
        "k": "Vagones",
        "v": "45 + 3 Estaciones"
      },
      {
        "k": "Inicio",
        "v": "4 cart · 1L + 3 bil."
      },
      {
        "k": "Estación libre",
        "v": "+4 pts c/u"
      },
      {
        "k": "Ruta larga",
        "v": "+10 pts"
      }
    ],
    "setup": [
      "**Jugador:** recibe **45 vagones**, **3 Estaciones**, **4 cartas de vagón** y billetes de destino: **1 ruta larga (azul) + 3 normales** (debes quedarte **mínimo 2** en total).",
      "**Mesa:** revela **5 cartas de vagón** boca arriba (si salen **3 o más Locomotoras**, descarta las 5 y saca 5 nuevas)."
    ],
    "turn": [
      "**Robar cartas de vagón:** roba **2 cartas** (boca arriba o del mazo). Si coges una **Locomotora boca arriba**, solo puedes coger esa carta (si la robas a ciegas del mazo sí cuenta como 1 de 2).",
      "**Cubrir 1 trayecto:** paga cartas del color y longitud indicados (las Locomotoras son comodines). **Ferries:** exige tantas Locomotoras como iconos de locomotora impresos. **Túneles:** tras pagar, revela **3 cartas del mazo**; por cada carta del mismo color o Locomotora debes pagar **+1 carta** extra (si no puedes o no quieres, recuperas tus cartas y pierdes el turno).",
      "**Robar Billetes de destino:** roba 3 y quédate **al menos 1**.",
      "**Construir 1 Estación:** en una ciudad sin estación; cuesta **1 / 2 / 3 cartas del mismo color** (1.ª / 2.ª / 3.ª estación). Al final permite usar **1 trayecto rival** conectado a esa ciudad para tus billetes."
    ],
    "scoringTitle": "Tabla de Trayectos y Fin",
    "scoring": [
      {
        "k": "Trayecto de 1 / 2 / 3",
        "v": "1 / 2 / 4 pts",
        "note": "Se puntúan al instante al cubrir la ruta"
      },
      {
        "k": "Trayecto de 4 / 6 / 8",
        "v": "7 / 15 / 21 pts",
        "note": "Los tramos largos dan la mejor relación puntos/vagón"
      },
      {
        "k": "Billetes cumplidos / fallados",
        "v": "+Valor / −Valor",
        "note": "Los incompletos restan su valor íntegro"
      },
      {
        "k": "Estaciones sin usar",
        "v": "+4 pts c/u",
        "note": "Hasta +12 pts si no construiste ninguna"
      },
      {
        "k": "Expreso Europeo (ruta larga)",
        "v": "+10 pts",
        "note": "Ruta continua más larga (no cuenta el tramo prestado de Estación)"
      }
    ],
    "faq": [
      {
        "q": "¿Se pueden usar ambas vías en trayectos dobles?",
        "a": "En **2 o 3 jugadores**, solo se puede ocupar **UNA** de las dos vías paralelas (la otra queda bloqueada). En **4–5 jugadores** valen ambas, pero un mismo jugador nunca puede ocupar las dos."
      },
      {
        "q": "¿El tramo que pido prestado con una Estación sirve para el Expreso Europeo?",
        "a": "**No.** Las Estaciones solo ayudan a completar Billetes de destino; para el +10 de ruta más larga cuentan solo tus vagones."
      },
      {
        "q": "¿Puedo usar una Estación para completar varios billetes a la vez?",
        "a": "**Sí**, siempre que todos utilicen el **mismo único trayecto** adyacente elegido para esa Estación."
      }
    ],
    "end": "Cuando alguien termina su turno con **≤ 2 vagones**, todos (incluido ese jugador) juegan **1 último turno**.",
    "tiebreak": "Más billetes de destino completados > menos Estaciones construidas > poseedor del Expreso Europeo."
  },
  "monopoly_deal": {
    "edition": "Juego de cartas rápido · 2–5 jugadores",
    "quick": [
      {
        "k": "Victoria",
        "v": "3 sets completos"
      },
      {
        "k": "Robo",
        "v": "2 cartas (5 si 0)"
      },
      {
        "k": "Acciones",
        "v": "Hasta 3 / turno"
      },
      {
        "k": "Límite mano",
        "v": "7 cartas"
      }
    ],
    "setup": [
      "**Mano inicial:** reparte **5 cartas** a cada jugador y deja el mazo en el centro.",
      "**Zona de mesa:** todos empiezan con el **Banco** y la zona de **Propiedades** vacíos."
    ],
    "turn": [
      "**Robar:** roba **2 cartas** del mazo. *(Si empiezas tu turno con **0 cartas en mano**, robas **5 cartas** en su lugar).*",
      "**Jugar hasta 3 cartas:** en cualquier combinación: **Dinero** o **Acciones** a tu Banco, **Propiedades** a tu mesa, o cartas de **Acción** al descarte central para ejecutar su efecto.",
      "**Reorganizar (gratis):** en tu turno puedes mover comodines de propiedad o casas/hoteles sin gastar acciones.",
      "**Descartar:** al final de tu turno, si tienes más de **7 cartas en mano**, descarta el exceso."
    ],
    "scoringTitle": "Reglas de Cobro y Cartas Clave",
    "scoring": [
      {
        "k": "Objetivo de victoria",
        "v": "3 sets distintos",
        "note": "Deben ser 3 grupos completos de COLORES DIFERENTES"
      },
      {
        "k": "Cómo pagar deudas",
        "v": "Solo desde mesa",
        "note": "Pagas con Banco y/o Propiedades en mesa (NUNCA desde tu mano)"
      },
      {
        "k": "Cambio / Vuelta",
        "v": "NO se da cambio",
        "note": "Si debes 2M y solo tienes un billete de 5M, pagas el de 5M entero"
      },
      {
        "k": "Sin nada en mesa",
        "v": "Pagas 0M",
        "note": "No acumulas deuda para turnos futuros"
      },
      {
        "k": "Di que No (Just Say No)",
        "v": "Fuera de turno",
        "note": "Anula una acción contra ti (otro «Di que No» puede anularlo)"
      }
    ],
    "faq": [
      {
        "q": "¿Puedo sacar una carta de Acción que metí en mi Banco para jugarla luego?",
        "a": "**No.** Una vez que una carta de Acción entra al Banco, funciona solo como dinero el resto de la partida."
      },
      {
        "q": "¿Puedo usar un «Trato Hecho» (Deal Breaker) si tiene casa u hotel?",
        "a": "**Sí**, te robas el set completo **incluyendo** las casas y hoteles que tenga encima."
      },
      {
        "q": "¿Dos comodines arcoíris solos forman un set completo?",
        "a": "**No.** Un set necesita al menos **1 propiedad de color real** (no puede estar hecho solo de comodines multicolor)."
      }
    ],
    "end": "Gana **de inmediato** el primer jugador que tenga **3 grupos completos de propiedades de colores distintos** al inicio o durante su turno.",
    "tiebreak": "No hay empate: la partida concluye en el instante exacto en que se completa el 3.er set."
  },
  "faraway": {
    "edition": "8 regiones · Puntuación inversa 8 → 1",
    "quick": [
      {
        "k": "Rondas",
        "v": "8 cartas"
      },
      {
        "k": "Mano",
        "v": "3 regiones"
      },
      {
        "k": "Santuario",
        "v": "Si N.º > anterior"
      },
      {
        "k": "Puntuación",
        "v": "De derecha a izq."
      }
    ],
    "setup": [
      "**Mano inicial:** reparte **3 cartas de Región** a cada jugador (en modo avanzado: draft inicial de 5 cartas quedándote 3).",
      "**Mercado:** revela **N + 1 cartas de Región** boca arriba en el centro (donde N = número de jugadores) y deja el mazo de **Santuarios** aparte."
    ],
    "turn": [
      "**Elegir región en secreto:** todos eligen **1 carta** de su mano boca abajo y las revelan a la vez.",
      "**Colocar en fila:** pon tu carta a la **derecha** de la anterior (construyendo una fila del 1 al 8).",
      "**¿Ganas Santuario?:** si el número de tu carta es **MAYOR** que el de la carta inmediatamente anterior, robas **1 Santuario + 1 extra por cada símbolo de Mapa** ya visible en tus cartas/santuarios, eliges **1** y devuelves el resto al fondo.",
      "**Reponer del mercado:** en orden **ascendente** del número jugado (el más bajo elige primero), cada jugador roba 1 Región del mercado (excepto en la Ronda 8)."
    ],
    "scoringTitle": "Cómo Funciona la Puntuación Inversa",
    "scoring": [
      {
        "k": "Paso 1 — Voltear fila",
        "v": "8 regiones boca abajo",
        "note": "Los Santuarios permanecen SIEMPRE boca arriba"
      },
      {
        "k": "Paso 2 — Revelar 8 → 1",
        "v": "De derecha a izq.",
        "note": "Empiezas puntuando tu 8.ª carta y acabas en la 1.ª"
      },
      {
        "k": "Requisitos e iconos",
        "v": "Solo visibles",
        "note": "Cada carta solo cuenta sus propios iconos, las cartas ya reveladas a su derecha y TODOS tus Santuarios"
      },
      {
        "k": "Santuarios",
        "v": "Al final de todo",
        "note": "Con las 8 regiones ya boca arriba, puntúan todos tus Santuarios"
      }
    ],
    "faq": [
      {
        "q": "¿Los símbolos de una carta cuentan para cumplir su propio requisito?",
        "a": "**Sí.** Al darle la vuelta, los iconos de la propia carta están visibles y cuentan para sus requisitos y multiplicadores."
      },
      {
        "q": "¿Los mapas en Santuarios cuentan para robar más Santuarios en rondas futuras?",
        "a": "**Sí**, cuentan todos los mapas visibles tanto en tus Regiones jugadas como en tus Santuarios."
      },
      {
        "q": "¿En la Ronda 1 se puede ganar Santuario?",
        "a": "**No**, porque todavía no existe una carta anterior con la que comparar el número."
      }
    ],
    "end": "Al jugar la **8.ª Región**, se realiza el recuento inverso (8 → 1) y gana quien sume más puntos.",
    "tiebreak": "Menor suma total de los números impresos en sus 8 cartas de Región."
  },
  "trio": {
    "edition": "Deducción y memoria · 3–6 jugadores",
    "quick": [
      {
        "k": "Mazo",
        "v": "36 cartas (1–12 ×3)"
      },
      {
        "k": "Mano 3p/4p",
        "v": "9 (9c) · 7 (8c)"
      },
      {
        "k": "Mano 5p/6p",
        "v": "6 (6c) · 5 (6c)"
      },
      {
        "k": "Victoria",
        "v": "3 Tríos o Trío de 7"
      }
    ],
    "setup": [
      "**Reparto exacto:** **3p:** 9 en mano / 9 al centro · **4p:** 7 en mano / 8 al centro · **5p:** 6 en mano / 6 al centro · **6p:** 5 en mano / 6 al centro.",
      "**Mano ordenada:** cada jugador ordena su mano **de menor a mayor** (no puedes cambiar el orden salvo al robar/perder cartas)."
    ],
    "turn": [
      "**Revelar una carta:** elige entre **A)** dar la vuelta a 1 carta boca abajo del centro, o **B)** pedir a cualquier jugador (o a ti mismo) que muestre su carta **MÁS BAJA** o su carta **MÁS ALTA**.",
      "**Encadenar:** si la 2.ª carta coincide con la 1.ª, haces un 3.er intento para completar el **Trío**. Si en cualquier paso sale un número diferente, tu turno termina inmediatamente y todas las cartas vuelven a su sitio.",
      "**Ganar Trío:** si revelas 3 cartas iguales, las retiras frente a ti como 1 Trío completado."
    ],
    "scoringTitle": "Modos de Victoria",
    "scoring": [
      {
        "k": "Modo Simple",
        "v": "3 Tríos o Trío de 7",
        "note": "Ideal para empezar; el Trío de 7 gana al instante"
      },
      {
        "k": "Modo Picante",
        "v": "2 Tríos conectados",
        "note": "Deben ser pareja vinculada (números impresos en las esquinas) o Trío de 7"
      },
      {
        "k": "Equipos (4 o 6p)",
        "v": "Compañeros",
        "note": "Al inicio cada compañero puede pasarse 1 carta sin hablar"
      }
    ],
    "faq": [
      {
        "q": "¿Puedo pedirle al mismo jugador su carta más baja dos veces seguidas en el mismo turno?",
        "a": "**Sí.** Mientras la primera siga revelada sobre la mesa, su «nueva» carta más baja es la siguiente de su mano."
      },
      {
        "q": "¿Si consigo un Trío, sigo jugando otro turno?",
        "a": "**No.** Conseguir un Trío termina tu turno y pasa al siguiente jugador."
      },
      {
        "q": "¿Qué pasa si alguien se queda sin cartas en la mano?",
        "a": "Sigue jugando normalmente revelando cartas del centro o de las manos rivales."
      }
    ],
    "end": "Gana **de inmediato** quien consiga **3 Tríos** (o **2 conectados** en Modo Picante) o el **Trío de 7**.",
    "tiebreak": "No existe empate: la victoria se declara al instante al completar el Trío ganador."
  },
  "virus": {
    "edition": "Clásico · 2–6 jugadores",
    "quick": [
      {
        "k": "Mano",
        "v": "3 cartas siempre"
      },
      {
        "k": "Victoria",
        "v": "4 órganos sanos"
      },
      {
        "k": "Inmune",
        "v": "2 medicinas"
      },
      {
        "k": "Extirpar",
        "v": "2 virus"
      }
    ],
    "setup": [
      "**Reparto:** baraja el mazo y reparte **3 cartas** a cada jugador; todos empiezan sin órganos en mesa."
    ],
    "turn": [
      "**Elige 1 acción:** **juega 1 carta** de tu mano (Órgano, Medicina, Virus o Tratamiento) **O** **descarta 1, 2 o 3 cartas** que no quieras.",
      "**Reponer mano:** roba cartas del mazo hasta volver a tener exactamente **3 cartas** en tu mano."
    ],
    "scoringTitle": "Reglas de Órganos y Tratamientos",
    "scoring": [
      {
        "k": "Órganos (4 col. + multi)",
        "v": "Máx. 1 por color",
        "note": "Nunca puedes tener dos órganos del mismo color en tu cuerpo"
      },
      {
        "k": "1 Virus / 2 Virus",
        "v": "Infecta / Extirpa",
        "note": "El 2.º virus destruye el órgano (todo al descarte)"
      },
      {
        "k": "1 Medicina / 2 Medicinas",
        "v": "Cura o Vacuna / Inmune",
        "note": "Un órgano Inmune NO puede ser infectado, robado ni trasplantado"
      },
      {
        "k": "Virus sobre Vacuna",
        "v": "Se anulan",
        "note": "Destruye la vacuna y el órgano queda libre (sano)"
      },
      {
        "k": "Ladrón / Trasplante",
        "v": "Roba / Intercambia",
        "note": "Respeta siempre la regla de no repetir color ni tocar inmunes"
      },
      {
        "k": "Contagio / Guante / Error",
        "v": "Efecto global",
        "note": "Contagio pasa tus virus libres; Guante vacía manos rivales; Error intercambia cuerpos"
      }
    ],
    "faq": [
      {
        "q": "¿El órgano Multicolor puede combinarse con cualquier virus o medicina?",
        "a": "**Sí.** Puede recibir medicinas o virus de cualquier color y cuenta como 1 de los 4 órganos necesarios para ganar."
      },
      {
        "q": "¿Con «Error Médico» se intercambian también los órganos inmunes?",
        "a": "**Sí.** Error Médico intercambia el cuerpo entero tal cual está, incluidos órganos inmunes e infectados."
      },
      {
        "q": "¿Si me lanzan Guante de Látex y pierdo mi mano, qué hago en mi turno?",
        "a": "Tu turno consiste simplemente en **robar 3 cartas** (pierdes el turno de acción)."
      }
    ],
    "end": "Gana al instante el primer jugador que tenga **4 órganos distintos sanos** (libres de virus; vacunados o inmunes cuentan como sanos).",
    "tiebreak": "No existe empate: gana quien complete primero los 4 órganos sanos."
  },
  "odin": {
    "edition": "Escalada · Menos puntos gana",
    "quick": [
      {
        "k": "Inicio",
        "v": "9 cartas / ronda"
      },
      {
        "k": "Jugada",
        "v": "Mismo n.º o +1 c."
      },
      {
        "k": "Meta fin",
        "v": "Alguien ≥ 15 pts"
      },
      {
        "k": "Ganador",
        "v": "MENOS puntos"
      }
    ],
    "setup": [
      "**Mazo:** 54 cartas (6 colores numerados del **1 al 9**).",
      "**Mano:** reparte **9 cartas** a cada jugador al inicio de cada ronda."
    ],
    "turn": [
      "**Jugar cartas (o Pasar):** juega **1 carta** o un **combo** (todas del **mismo color** O todas del **mismo número**) ordenando los dígitos de mayor a menor para formar un número (p. ej. 7 y 3 = **73**).",
      "**Requisitos para superar la mesa:** debes jugar la **misma cantidad de cartas** o **1 carta más** que la jugada actual, y tu número formado debe ser **estrictamente mayor**.",
      "**Robar 1 carta de la mesa:** inmediatamente después de jugar, **tomas 1 carta** de la jugada anterior a tu mano y descartas el resto. *(Si al jugar vacías tu mano, NO robas y ganas la ronda).* ",
      "**Pasar:** si pasas, NO quedas eliminado de la baza; si sigue activa cuando te vuelva el turno puedes volver a jugar. Si todos los demás pasan, se limpia la mesa y el último que jugó abre baza nueva."
    ],
    "scoringTitle": "Ejemplos de Jugadas y Puntos",
    "scoring": [
      {
        "k": "1 carta (ej. 8)",
        "v": "Supera con 9 o 2 cartas",
        "note": "Cualquier combo de 2 cartas (ej. 21) vence a una sola carta"
      },
      {
        "k": "2 cartas (ej. 54)",
        "v": "Supera con 55+ o 3 cartas",
        "note": "Mismo color (ej. 7 y 2 rojos = 72) o mismo n.º (6 y 6 = 66)"
      },
      {
        "k": "Fin de ronda",
        "v": "+1 pt / carta en mano",
        "note": "Quien vacía su mano suma 0 pts; los demás 1 pt por carta restante"
      },
      {
        "k": "Fin de partida",
        "v": "Alguien ≥ 15 pts",
        "note": "Gana el jugador con MENOS puntos acumulados"
      }
    ],
    "faq": [
      {
        "q": "¿Puedo jugar 3 cartas directamente sobre una jugada de 1 carta?",
        "a": "**No.** Solo puedes subir como máximo **+1 carta** respecto a la jugada activa (de 1 a 2, de 2 a 3, etc.)."
      },
      {
        "q": "¿En un combo de 2 cartas, puedo elegir el orden de los dígitos?",
        "a": "**No**, siempre se forma el **número más alto posible** con las cartas jugadas (un 2 y un 8 siempre es **82**, nunca 28)."
      },
      {
        "q": "¿Si juego mi última carta, tengo que coger una carta de la jugada anterior?",
        "a": "**No.** Al quedarte sin cartas la ronda termina al instante y anotas **0 puntos**."
      }
    ],
    "end": "Al acabar una ronda en la que algún jugador alcance o supere **15 puntos**. Gana quien tenga **menos puntos totales**.",
    "tiebreak": "Menor cantidad de puntos en la última ronda (o victoria compartida)."
  },
  "got_five": {
    "edition": "Deducción de 5 fichas · 2–5 jugadores",
    "quick": [
      {
        "k": "Atril",
        "v": "5 fichas ocultas"
      },
      {
        "k": "Orden",
        "v": "Menor → Mayor"
      },
      {
        "k": "Empate n.º",
        "v": "Negro a la izq."
      },
      {
        "k": "Objetivo",
        "v": "Adivinar las 5"
      }
    ],
    "setup": [
      "**Atriles:** reparte **5 fichas** secretas (números **0–9** en blanco y negro) a cada jugador y colócalas ordenadas de **izquierda a derecha (menor a mayor)**.",
      "**Regla de empate de número:** si tienes el mismo número en negro y en blanco, el **negro siempre va a la izquierda** del blanco.",
      "**Preguntas:** prepara el mazo de cartas de pregunta y coloca las cartas visibles en el centro."
    ],
    "turn": [
      "**Elegir pregunta:** selecciona una carta de pregunta visible (sumas de posiciones, cantidad de colores, adyacencias, ubicación de un número…) y resuélvela sobre el objetivo según las reglas de la mesa.",
      "**Anotar pistas:** marca en tu hoja las deducciones obtenidas descartando números y colores imposibles.",
      "**Intentar resolver:** cuando creas conocer exactamente los **5 números (y colores)** en orden, declara tu solución."
    ],
    "scoringTitle": "Reglas de Deducción Clave",
    "scoring": [
      {
        "k": "Orden estricto",
        "v": "Izq. menor → Der. mayor",
        "note": "Usa los extremos para acotar todo el centro"
      },
      {
        "k": "Mismo número (B y N)",
        "v": "Negro < Blanco",
        "note": "Ejemplo: 4 Negro siempre va antes que 4 Blanco"
      },
      {
        "k": "Fallo al adivinar",
        "v": "Penalización / sigue",
        "note": "Quien acierta primero los 5 exactos se lleva la victoria"
      }
    ],
    "faq": [
      {
        "q": "¿El 5 es verde/especial o blanco y negro?",
        "a": "Recuerda revisar si tu edición usa fichas de color neutro (como el 5) para las preguntas de «¿cuántas fichas negras/blancas tienes?»."
      },
      {
        "q": "¿Puedo preguntar por un número aunque yo ya lo tenga?",
        "a": "**Sí**, siempre que la carta de pregunta esté disponible en el centro."
      }
    ],
    "end": "Gana el primer jugador que deduzca correctamente las **5 fichas en orden exacto** (en 2–3p se suele igualar el último turno si ambos aciertan en la misma ronda).",
    "tiebreak": "Si ambos aciertan en la misma ronda, gana quien necesitó menos pistas o victoria compartida."
  },
  "the_mind": {
    "edition": "Cooperativo en silencio absoluto · 2–4 jugadores",
    "quick": [
      {
        "k": "Meta niveles",
        "v": "12(2p) · 10(3p) · 8(4p)"
      },
      {
        "k": "Vidas inicio",
        "v": "Igual a jug. (2–4)"
      },
      {
        "k": "Shuriken",
        "v": "1 al empezar"
      },
      {
        "k": "Regla de oro",
        "v": "Cero señales"
      }
    ],
    "setup": [
      "**Marcadores:** coloca tantas **Vidas** como jugadores (**2 / 3 / 4**), **1 Shuriken** y el Nivel en **1**.",
      "**Objetivo total:** superar **12 niveles (2p)**, **10 niveles (3p)** u **8 niveles (4p)**."
    ],
    "turn": [
      "**Repartir nivel N:** baraja las 100 cartas (1–100) y reparte **N cartas** a cada jugador. Todos ponen la mano en la mesa para sincronizarse en **silencio total**.",
      "**Jugar sin turnos:** cuando sientas que tu carta más baja es la siguiente más baja de toda la mesa, bájala al centro. Prohibido hablar, asentir, mirar o marcar ritmo.",
      "**Error (carta saltada):** si alguien tenía una carta menor, grita **«¡STOP!»**, perdéis **1 Vida**, todos descartan boca arriba las cartas inferiores a la jugada y continuáis.",
      "**Usar Shuriken:** cualquiera levanta la mano; si todos aceptan, gastáis 1 Shuriken y **todos descartan su carta más baja** boca arriba (da mucha información)."
    ],
    "scoringTitle": "Recompensas al Superar Niveles",
    "scoring": [
      {
        "k": "Niveles 2, 5 y 8",
        "v": "+1 Shuriken",
        "note": "Máximo 3 Shurikens acumulados"
      },
      {
        "k": "Niveles 3, 6 y 9",
        "v": "+1 Vida",
        "note": "Máximo 5 Vidas acumuladas"
      },
      {
        "k": "Resto de niveles",
        "v": "Avanzar",
        "note": "Se recogen y barajan las 100 cartas cada nivel"
      }
    ],
    "faq": [
      {
        "q": "¿Si al fallar se descartan varias cartas menores, perdemos varias vidas?",
        "a": "**No.** Aunque haya 2 o 3 cartas menores en manos distintas por un solo error, solo se pierde **1 Vida**."
      },
      {
        "q": "¿Si descartar las cartas menores deja todas las manos vacías, pasamos de nivel?",
        "a": "**Sí**, siempre que aún os quede al menos 1 Vida."
      }
    ],
    "end": "Victoria al completar el último nivel según número de jugadores; derrota inmediata si perdéis la **última Vida**.",
    "tiebreak": "Cooperativo puro: gana o pierde todo el equipo junto."
  },
  "pandemic": {
    "edition": "Cooperativo contra 4 enfermedades · 2–4 jugadores",
    "quick": [
      {
        "k": "Acciones",
        "v": "4 por turno"
      },
      {
        "k": "Mano",
        "v": "4(2p)·3(3p)·2(4p)"
      },
      {
        "k": "Límite mano",
        "v": "7 cartas"
      },
      {
        "k": "Victoria",
        "v": "4 Curas"
      }
    ],
    "setup": [
      "**Infección inicial (9 ciudades):** roba 3 cartas de Infección y pon **3 cubos** en cada una; luego 3 con **2 cubos**; luego 3 con **1 cubo**. Coloca 1 Centro de Investigación y los peones en **Atlanta**.",
      "**Mano inicial:** reparte **4 cartas (2p)**, **3 cartas (3p)** o **2 cartas (4p)** de Jugador.",
      "**Mazo de Epidemias:** divide el resto del mazo de Jugador en **4 (Intro) / 5 (Normal) / 6 (Heroico)** montones iguales, baraja **1 Epidemia** en cada montón y apílalos (los montones más grandes arriba)."
    ],
    "turn": [
      "**1. Hasta 4 acciones:** Moverte (Coche/Ferry, Vuelo directo descartando destino, Vuelo chárter descartando origen, Puente aéreo entre Centros), **Construir Centro** (descarta ciudad actual), **Tratar enfermedad** (quita 1 cubo, o todos si ya hay cura), **Compartir conocimiento** (misma ciudad y carta de ESA ciudad) o **Descubrir cura** (5 cartas del mismo color en un Centro; Científica solo 4).",
      "**2. Robar 2 cartas de Jugador:** si sale **Epidemia** resuélvela ya: **1)** Sube el marcador de Infección; **2)** Roba la carta de **abajo** del mazo de Infección y pon **3 cubos**; **3)** Baraja el descarte de Infección y ponlo **ENCIMA** del mazo. Descarta si pasas de **7 cartas**.",
      "**3. Infectar ciudades:** roba tantas cartas de Infección como marque la velocidad actual y pon **1 cubo** en cada ciudad."
    ],
    "scoringTitle": "Brotes, Curas y Derrota",
    "scoring": [
      {
        "k": "Brote (4.º cubo)",
        "v": "+1 cubo adyacentes",
        "note": "Sube +1 en el track de Brotes; puede causar reacción en cadena"
      },
      {
        "k": "Victoria",
        "v": "4 Curas descubiertas",
        "note": "NO hace falta erradicar ni limpiar todos los cubos del mapa"
      },
      {
        "k": "Derrota 1 — Brotes",
        "v": "8.º Brote",
        "note": "La partida termina al instante"
      },
      {
        "k": "Derrota 2 — Cubos",
        "v": "Sin cubos del color",
        "note": "Si necesitas poner un cubo de un color agotado"
      },
      {
        "k": "Derrota 3 — Mazo",
        "v": "Mazo Jugador vacío",
        "note": "Si no puedes robar tus 2 cartas al final del turno"
      }
    ],
    "faq": [
      {
        "q": "¿Puede una misma ciudad sufrir dos Brotes en la misma reacción en cadena?",
        "a": "**No.** Cada ciudad solo puede brotar **una vez** por cada carta de Infección resuelta."
      },
      {
        "q": "¿Cuándo puedo jugar una carta de Evento?",
        "a": "En **cualquier momento** (incluso en el turno de otro jugador y sin gastar acción), excepto entre el paso de robar la carta inferior y barajar el descarte durante una Epidemia."
      },
      {
        "q": "¿Para pasarle una carta a un compañero tenemos que estar en esa ciudad?",
        "a": "**Sí** (salvo la **Investigadora**, que puede entregar cualquier carta de ciudad estando en la misma casilla)."
      }
    ],
    "end": "Victoria instantánea al descubrir la **4.ª cura**; derrota al activarse cualquiera de las 3 condiciones de pérdida.",
    "tiebreak": "Cooperativo puro: gana o pierde todo el equipo."
  },
  "sky_team": {
    "edition": "Aterrizaje cooperativo a 2 · 7 rondas",
    "quick": [
      {
        "k": "Rondas",
        "v": "7 (6000 → 0 pies)"
      },
      {
        "k": "Dados",
        "v": "4 por jugador"
      },
      {
        "k": "Comunicación",
        "v": "Solo ANTES de tirar"
      },
      {
        "k": "Aterrizaje",
        "v": "Eje 0 · Mot < Fren"
      }
    ],
    "setup": [
      "**Escenario:** coloca la tira de **Aproximación** del aeropuerto elegido (Verde / Amarillo / Rojo / Negro) con los aviones en cada casilla, y la **Altitud** en **6000 pies**.",
      "**Panel de cabina:** Flaps y Tren en posición inicial (naranja y azul en sus casillas base), Frenos en **0**, 1 ficha de Relanzar y los 3 huecos de Café vacíos."
    ],
    "turn": [
      "**1. Planificar y tirar:** hablad libremente **ANTES** de tirar los dados. En cuanto tiréis vuestros 4 dados tras la pantalla, **silencio total** hasta final de ronda.",
      "**2. Colocar 1 dado por turno:** empieza quien indique el color de la casilla actual de Altitud (azul = Piloto, naranja = Copiloto). Alternad hasta colocar los 8 dados.",
      "**3. Obligatorios cada ronda:** **Eje** (ambos ponen 1 dado; el avión inclina por la diferencia; si llega a **3 = accidente**) y **Motores** (la suma avanza **0 / 1 / 2 casillas** respecto a los marcadores azul y naranja; chocar con avión o pasarse del aeropuerto = accidente).",
      "**4. Resto de sistemas:** **Radio** (retira avión a esa distancia), **Tren de aterrizaje** (Piloto, sube marcador azul), **Flaps** (Copiloto en orden, sube marcador naranja), **Frenos** (Piloto en orden 2→4→6) y **Café** (da ficha de ±1 a cualquier dado)."
    ],
    "scoringTitle": "Requisitos del Aterrizaje Final (Ronda 7)",
    "scoring": [
      {
        "k": "1. Posición",
        "v": "En el Aeropuerto",
        "note": "Debes llegar al aeropuerto justo al bajar a 0 pies (sin aviones ahí)"
      },
      {
        "k": "2. Eje nivelado",
        "v": "Inclinación = 0",
        "note": "Los dos dados de Eje deben ser iguales para dejarlo horizontal"
      },
      {
        "k": "3. Tren y Flaps",
        "v": "Todos desplegados",
        "note": "Todas las luces de Tren (3) y Flaps (4) deben estar en verde"
      },
      {
        "k": "4. Frenada segura",
        "v": "Motores < Frenos",
        "note": "La suma de los 2 dados de Motores debe ser MENOR que el marcador de Frenos"
      }
    ],
    "faq": [
      {
        "q": "¿Podemos usar varias fichas de Café en un mismo dado?",
        "a": "**Sí.** Puedes gastar varias fichas de Café para sumar o restar ±1 varias veces al mismo dado (sin bajar de 1 ni subir de 6)."
      },
      {
        "q": "¿Cómo funcionan las fichas de Relanzar?",
        "a": "Gástala en tu turno para relanzar **los dados que quieras** de los que te queden sin colocar; tu compañero también puede elegir relanzar los suyos a la vez."
      },
      {
        "q": "¿Qué pasa si avanzamos al aeropuerto en la Ronda 6 (a 1000 pies)?",
        "a": "Podéis llegar al aeropuerto antes de la Ronda 7, pero en la última ronda **NO podéis avanzar** más (suma de Motores = 0 casillas) o sobrepasaréis la pista."
      }
    ],
    "end": "Al resolver los 8 dados en la **Ronda 7 (0 pies)**: si cumplís los 4 requisitos de aterrizaje, **¡misión superada!**",
    "tiebreak": "Cooperativo a 2: aterrizáis juntos o os estrelláis juntos."
  },
  "flip_7": {
    "edition": "Push your luck hasta 200 pts · 2–8 jugadores",
    "quick": [
      {
        "k": "Meta",
        "v": "200+ puntos"
      },
      {
        "k": "Flip 7",
        "v": "7 n.º = +15 pts"
      },
      {
        "k": "Duplicado",
        "v": "0 pts (pierdes ronda)"
      },
      {
        "k": "×2",
        "v": "Solo a números"
      }
    ],
    "setup": [
      "**Mazo piramidal:** contiene doce **12**, once **11**… hasta un **1** y un **0**, además de **Modificadores** (+2/+4/+6/+8/+10, ×2) y cartas de **Acción** (Congelar, Robar 3, Segunda Oportunidad).",
      "**Inicio de ronda:** el repartidor da **1 carta** boca arriba a cada jugador (resolviendo Acciones al instante si salen)."
    ],
    "turn": [
      "**Pedir o Plantarse:** por turnos, cada jugador activo elige **PEDIR** (roba 1 carta) o **PLANTARSE** (aseguras tus puntos actuales y sales de la ronda).",
      "**Número repetido (Bust):** si robas un número que ya tienes, quedas eliminado de la ronda con **0 puntos**, salvo que tengas una **Segunda Oportunidad** (descartas el duplicado y la Segunda Oportunidad).",
      "**Cartas de Acción:** **Congelar** (obliga a cualquier jugador activo a plantarse ya y puntuar lo que tenga), **Robar 3** (obliga a un jugador a robar 3 cartas seguidas) y **Segunda Oportunidad** (te protege 1 vez; máx. 1 por jugador — si robas otra debes regalarla).",
      "**¡Flip 7!:** si reúnes **7 cartas numéricas distintas**, la ronda acaba **al instante** para todos y cobras **+15 pts extra**."
    ],
    "scoringTitle": "Orden Exacto de Puntuación",
    "scoring": [
      {
        "k": "1. Suma de números",
        "v": "Valor impreso",
        "note": "Suma todas tus cartas numéricas (0–12)"
      },
      {
        "k": "2. Multiplicador ×2",
        "v": "Duplica números",
        "note": "El ×2 se aplica SOLO a las cartas numéricas (NO a +2/+10 ni al +15)"
      },
      {
        "k": "3. Modificadores planos",
        "v": "+2 / +4 / +6 / +8 / +10",
        "note": "Se suman después del ×2 (no cuentan para el Flip 7)"
      },
      {
        "k": "4. Bonus Flip 7",
        "v": "+15 pts",
        "note": "Solo si completaste 7 números diferentes"
      }
    ],
    "faq": [
      {
        "q": "¿Las cartas de +2/+4/×2 cuentan como una de las 7 cartas del Flip 7?",
        "a": "**No.** Para el Flip 7 cuentan exclusivamente **7 cartas numéricas distintas** (del 0 al 12)."
      },
      {
        "q": "¿Si recibo «Robar 3» y saco un «Congelar» o otro «Robar 3» en medio?",
        "a": "Terminas primero de robar tus 3 cartas (salvo que te elimines o hagas Flip 7); las Acciones robadas se resuelven justo después."
      },
      {
        "q": "¿Puedo usar «Congelar» o «Robar 3» sobre mí mismo?",
        "a": "**Sí**, puedes elegirte a ti mismo si te conviene (por ejemplo, para intentar cerrar un Flip 7 o asegurarte puntos)."
      }
    ],
    "end": "Al terminar la ronda en que al menos un jugador alcance o supere **200 puntos**. Gana quien tenga la puntuación más alta.",
    "tiebreak": "Se juega 1 ronda extra de desempate entre los jugadores empatados en 1.º puesto."
  },
  "sleeping_queens": {
    "edition": "Reinas Durmientes · 2–5 jugadores",
    "quick": [
      {
        "k": "Mano",
        "v": "5 cartas"
      },
      {
        "k": "Meta 2–3p",
        "v": "5 Reinas o 50 pts"
      },
      {
        "k": "Meta 4–5p",
        "v": "4 Reinas o 40 pts"
      },
      {
        "k": "Defensas",
        "v": "Dragón · Varita"
      }
    ],
    "setup": [
      "**Centro:** coloca las **12 Reinas** boca abajo en el centro de la mesa.",
      "**Mano:** reparte **5 cartas** del mazo principal a cada jugador."
    ],
    "turn": [
      "**Jugar 1 acción (elige una):** **Rey** (despierta 1 Reina del centro), **Caballero** (roba 1 Reina rival, bloqueable con **Dragón**), **Poción somnífera** (duerme 1 Reina rival al centro, bloqueable con **Varita**), o **Bufón** (voltea la carta superior del mazo: si es de poder te la quedas y juegas otro turno; si es número, cuenta en sentido horario desde ti y ese jugador despierta 1 Reina).",
      "**O descartar números (para renovar mano):** descarta **1 sola carta**, **2 números iguales** O una **suma exacta** (p. ej. 2+3=5 o 1+2+4=7).",
      "**Reponer mano:** roba cartas hasta volver a tener **5** en tu mano (quien usó Dragón o Varita también repone al instante)."
    ],
    "scoringTitle": "Reinas Especiales y Meta",
    "scoring": [
      {
        "k": "Victoria (2–3 jugadores)",
        "v": "5 Reinas ó 50 pts",
        "note": "Gana al instante quien cumpla cualquiera de las dos"
      },
      {
        "k": "Victoria (4–5 jugadores)",
        "v": "4 Reinas ó 40 pts",
        "note": "Gana al instante quien cumpla cualquiera de las dos"
      },
      {
        "k": "Reina Rosa (5 pts)",
        "v": "+1 Reina extra",
        "note": "Al despertarla te permite despertar otra Reina gratis"
      },
      {
        "k": "Reinas Gato y Perro (15 pts)",
        "v": "Incompatibles",
        "note": "No puedes tener ambas a la vez; devuelve la 2.ª boca abajo"
      }
    ],
    "faq": [
      {
        "q": "¿Si robo la Reina Rosa con un Caballero, despierto otra Reina?",
        "a": "**No.** El poder de la Reina Rosa solo se activa cuando se **despierta** desde el centro."
      },
      {
        "q": "¿Puedo descartar 3 cartas iguales sin hacer una suma?",
        "a": "Solo si forman una ecuación válida (no existe «trío», solo 1 carta, pareja de iguales o suma exacta)."
      }
    ],
    "end": "Termina al instante en cuanto un jugador alcance la meta de **Reinas** o de **puntos** (o si se despiertan todas las Reinas, gana quien sume más puntos).",
    "tiebreak": "Mayor cantidad de Reinas; si persiste, victoria compartida."
  },
  "exploding_kittens": {
    "edition": "Party Pack · 2–10 jugadores",
    "quick": [
      {
        "k": "Inicio",
        "v": "7 cartas + 1 Desact."
      },
      {
        "k": "Bombas",
        "v": "N − 1 en el mazo"
      },
      {
        "k": "Combos",
        "v": "2=azar · 3=pedir"
      },
      {
        "k": "Meta",
        "v": "Último en pie"
      }
    ],
    "setup": [
      "**Separar:** retira todos los **Exploding Kittens** y **Desactivaciones (Defuse)** del mazo.",
      "**Reparto:** da **7 cartas + 1 Desactivación** a cada jugador.",
      "**Armar mazo:** mete **(N − 1) Exploding Kittens** (y las Desactivaciones sobrantes) y baraja bien."
    ],
    "turn": [
      "**Jugar cartas (0, 1 o las que quieras):** usa acciones antes de robar: **Pasar (Skip)**, **Ataque** (acabas sin robar y el siguiente juega 2 turnos — se acumulan), **Ver el Futuro** (mira las 3 superiores), **Barajar**, **Favor** o **Combos de Gatos**.",
      "**Robar 1 carta:** tu turno termina robando la carta superior del mazo.",
      "**Si sale Exploding Kitten:** muestra una **Desactivación** y vuelve a meter el Exploding Kitten en secreto **donde quieras** del mazo. Sin Desactivación, quedas eliminado."
    ],
    "scoringTitle": "Combos Especiales y «Nope»",
    "scoring": [
      {
        "k": "Pareja de gatos iguales (×2)",
        "v": "Roba 1 al azar",
        "note": "Eliges de qué jugador robas 1 carta de su mano"
      },
      {
        "k": "Trío de gatos iguales (×3)",
        "v": "Pide carta exacta",
        "note": "Nombras una carta concreta; si la tiene debe dártela"
      },
      {
        "k": "5 cartas distintas",
        "v": "1 del descarte",
        "note": "Elige cualquier carta de la pila de descartes"
      },
      {
        "k": "¡Nope! (No)",
        "v": "Cancela acción",
        "note": "En cualquier momento; NO cancela Exploding Kitten ni Desactivación"
      }
    ],
    "faq": [
      {
        "q": "¿Si me lanzan Ataque (2 turnos) y juego «Pasar», me libro de los dos?",
        "a": "**No.** Un «Pasar» solo cancela **1 de los 2 turnos**; aún te queda el segundo turno (si juegas otro Ataque, pasas tus turnos restantes + 2 al siguiente)."
      },
      {
        "q": "¿Puedo usar «Nope» contra un combo de 2 o 3 gatos?",
        "a": "**Sí.** El jugador pierde las cartas del combo y no roba nada."
      }
    ],
    "end": "Gana el **último jugador superviviente** en la mesa.",
    "tiebreak": "No existe empate: siempre queda un único ganador."
  },
  "sushi_go": {
    "edition": "Draft rápido · 3 rondas · 2–5 jugadores",
    "quick": [
      {
        "k": "Rondas",
        "v": "3 rondas"
      },
      {
        "k": "Cartas 2p/3p",
        "v": "10 · 9 cartas"
      },
      {
        "k": "Cartas 4p/5p",
        "v": "8 · 7 cartas"
      },
      {
        "k": "Pudding",
        "v": "+6 / −6 al final"
      }
    ],
    "setup": [
      "**Mano por jugadores:** reparte **10 cartas (2p)**, **9 (3p)**, **8 (4p)** o **7 (5p)** al inicio de cada una de las 3 rondas."
    ],
    "turn": [
      "**Elegir en secreto:** todos eligen **1 carta** de su mano boca abajo y las revelan a la vez.",
      "**Pasar mano:** pasa el resto de tu mano al jugador de tu **izquierda**.",
      "**Palillos (Chopsticks):** si tienes Palillos en mesa, puedes gritar *«¡Sushi Go!»* para jugar **2 cartas** a la vez y devolver los Palillos a la mano que pasas.",
      "**Cerrar ronda:** cuando se juegue la última carta, puntúa la ronda, descarta todo **EXCEPTO los Puddings** y reparte la siguiente."
    ],
    "scoringTitle": "Tabla de Puntuación por Ronda",
    "scoring": [
      {
        "k": "Tempura",
        "v": "5 pts / pareja",
        "note": "1 sola Tempura vale 0 pts"
      },
      {
        "k": "Sashimi",
        "v": "10 pts / trío",
        "note": "1 o 2 Sashimis valen 0 pts"
      },
      {
        "k": "Gyozas (1 / 2 / 3 / 4 / 5+)",
        "v": "1 / 3 / 6 / 10 / 15",
        "note": "Cuantas más juntes, mucho más rinden"
      },
      {
        "k": "Nigiri (Huevo / Salmón / Calamar)",
        "v": "1 / 2 / 3 pts",
        "note": "Sobre un Wasabi previo: ×3 (3 / 6 / 9 pts)"
      },
      {
        "k": "Makis (1.º / 2.º en iconos)",
        "v": "+6 / +3 pts",
        "note": "Empates reparten puntos redondeando hacia abajo"
      },
      {
        "k": "Pudding (solo tras R3)",
        "v": "+6 máx / −6 mín",
        "note": "En 2 jugadores NO se aplica la penalización de −6"
      }
    ],
    "faq": [
      {
        "q": "¿Puedo colocar un Wasabi sobre un Nigiri que ya jugué antes?",
        "a": "**No.** El Wasabi debe estar ya en mesa **antes** de jugar el Nigiri (un Wasabi vacío vale 0 pts)."
      },
      {
        "q": "¿Si empatan dos jugadores en 1.º puesto de Makis, quién cobra el +3 del 2.º?",
        "a": "**Nadie.** Ambos dividen los 6 puntos (+3 cada uno) y el 2.º premio no se entrega."
      },
      {
        "q": "¿Y si todos tienen la misma cantidad de Puddings al final?",
        "a": "Nadie gana +6 ni pierde −6."
      }
    ],
    "end": "Al terminar la **3.ª ronda** y sumar/restar los **Puddings**. Gana quien acumule más puntos.",
    "tiebreak": "Quien tenga más cartas de Pudding."
  },
  "propolis": {
    "edition": "Colocación de abejas y colmena · 1–4 jugadores",
    "quick": [
      {
        "k": "Jugadores",
        "v": "1–4 jugadores"
      },
      {
        "k": "Acciones",
        "v": "Enviar o Recoger"
      },
      {
        "k": "Recursos",
        "v": "Polen y Miel"
      },
      {
        "k": "Fin",
        "v": "Colmena completa"
      }
    ],
    "setup": [
      "**Pradera central:** despliega el anillo/mercado de flores y cartas de **Estructura** y **Reina** según el número de jugadores.",
      "**Colmena inicial:** cada jugador recibe su tablero de colmena, sus abejas obreras, polen inicial y carta inicial de producción."
    ],
    "turn": [
      "**Opción A — Enviar abejas a la pradera:** coloca **1 o más abejas** en una flor disponible (si ya hay abejas rivales, debes colocar más o pagar según la regla de mayoría) para **cosechar polen** y activar el efecto de esa flor.",
      "**Opción B — Construir en tu colmena:** paga el coste en polen/miel para añadir una **Estructura** o celda a tu colmena, creando combos de adyacencia y motores permanentes.",
      "**Opción C — Recoger y producir:** devuelve tus abejas a la colmena, activa la producción de tus estructuras/celdas y prepara tu siguiente oleada."
    ],
    "scoringTitle": "Fuentes de Puntuación",
    "scoring": [
      {
        "k": "Estructuras construidas",
        "v": "VP impresos",
        "note": "Valor base de las celdas y cámaras de tu colmena"
      },
      {
        "k": "Objetivos de Reina / Patrones",
        "v": "Condicional",
        "note": "Bonificaciones por adyacencias y tipos de celdas"
      },
      {
        "k": "Miel y recursos refinados",
        "v": "Según reserva",
        "note": "Conversión final de miel/polen sobrante"
      }
    ],
    "faq": [
      {
        "q": "¿Cuándo conviene recoger las abejas?",
        "a": "Cuando tus flores favoritas estén bloqueadas o necesites activar la producción de tu colmena para construir una estructura clave."
      },
      {
        "q": "¿Se igualan los turnos al dispararse el final?",
        "a": "**Sí**, se completa la ronda actual para que todos jueguen el mismo número de turnos."
      }
    ],
    "end": "Se activa cuando un jugador completa su meta de colmena o se agotan las cartas clave; se igualan turnos y gana quien sume más puntos.",
    "tiebreak": "Más polen/recursos sobrantes en la colmena."
  },
  "claim": {
    "edition": "Bazas en 2 fases · 2 jugadores",
    "quick": [
      {
        "k": "Fases",
        "v": "2 fases × 13 bazas"
      },
      {
        "k": "Facciones",
        "v": "5 facciones (52 c.)"
      },
      {
        "k": "Victoria",
        "v": "3 de 5 facciones"
      },
      {
        "k": "Clave",
        "v": "Poderes de facción"
      }
    ],
    "setup": [
      "**Mazo (52 cartas):** Goblins (0–9), Enanos (0–9), No-Muertos (0–9), Doppelgängers (0–9) y Caballeros (2–9).",
      "**Fase 1:** reparte **13 cartas** a cada jugador y deja las 26 restantes boca abajo como mazo de reclutamiento."
    ],
    "turn": [
      "**FASE 1 (Reclutar seguidores — 13 bazas):** voltea la carta superior del mazo. Jugad 1 baza siguiendo el palo inicial: el **ganador** se lleva la carta revelada boca abajo a su pila de Fase 2, y el **perdedor** roba la siguiente carta del mazo a ciegas.",
      "**FASE 2 (Ganar votos — 13 bazas):** coged vuestras 13 cartas reclutadas de Fase 1. Jugad 13 bazas siguiendo el palo: el **ganador** guarda **ambas cartas** en su pila de puntuación (respetando la regla especial de los Enanos).",
      "**Conteo por facciones:** separa tus cartas puntuadas por facción; quien tenga más cartas de una facción gana su voto."
    ],
    "scoringTitle": "Poderes de las 5 Facciones",
    "scoring": [
      {
        "k": "Goblins (0–9)",
        "v": "Sin poder",
        "note": "Fuerza pura por número"
      },
      {
        "k": "Caballeros (2–9)",
        "v": "Vencen a Goblins",
        "note": "Un Caballero SIEMPRE gana a un Goblin, aunque salga Goblin"
      },
      {
        "k": "Doppelgängers (0–9)",
        "v": "Comodín de palo",
        "note": "Pueden jugarse como si fueran del palo inicial (pero nunca salen como comodín)"
      },
      {
        "k": "No-Muertos (0–9)",
        "v": "Puntúan en Fase 1",
        "note": "Los No-Muertos jugados en Fase 1 van directo a la pila de puntos del ganador"
      },
      {
        "k": "Enanos (0–9)",
        "v": "Al perdedor en F2",
        "note": "En Fase 2, cualquier Enano jugado va a la pila de puntos del PERDEDOR de la baza"
      }
    ],
    "faq": [
      {
        "q": "¿Puedo jugar un Doppelgänger aunque tenga cartas del palo inicial?",
        "a": "**Sí.** Los Doppelgängers siempre cuentan como del palo inicial para seguir palo (e incluso pueden jugarse cuando no tienes palo y ganar por número)."
      },
      {
        "q": "¿Si el líder sale con Doppelgänger, qué palo se sigue?",
        "a": "Se sigue **Doppelgänger** (nadie puede copiar otro palo porque no se ha marcado ningún otro)."
      },
      {
        "q": "¿Qué pasa si empatamos en número de cartas dentro de una facción?",
        "a": "Gana esa facción quien tenga en su pila la carta con el **número más alto** de esa facción."
      }
    ],
    "end": "Al terminar las 13 bazas de la Fase 2, gana quien controle al menos **3 de las 5 facciones**.",
    "tiebreak": "En cada facción empatada en cantidad, decide la carta más alta de esa facción."
  },
  "the_crew": {
    "edition": "Bazas cooperativas en el espacio · 2–5 jugadores",
    "quick": [
      {
        "k": "Mazo",
        "v": "40 c. (4×1–9 + 4🚀)"
      },
      {
        "k": "Triunfo",
        "v": "Cohetes (1–4)"
      },
      {
        "k": "Comandante",
        "v": "Quien tenga 🚀4"
      },
      {
        "k": "Radio",
        "v": "1 pista / misión"
      }
    ],
    "setup": [
      "**Reparto:** reparte las **40 cartas** (4 colores del 1–9 + 4 Cohetes 1–4) equitativamente. Quien reciba el **Cohete 4** se anuncia como **Comandante** y lidera la primera baza.",
      "**Tareas:** revela tantas cartas de Tarea como indique la misión actual. Empezando por el Comandante, elegid 1 Tarea por turno hasta repartirlas todas."
    ],
    "turn": [
      "**Comunicación (1 vez por misión, antes de una baza):** coloca tu ficha de Radio sobre **1 carta de color** (nunca Cohete) boca arriba frente a ti: arriba = tu carta **MÁS ALTA** de ese color, abajo = tu **MÁS BAJA**, en el centro = tu **ÚNICA** carta de ese color.",
      "**Jugar baza:** hay que **seguir el palo inicial** si tienes. Si no tienes, puedes jugar cualquier carta (los **Cohetes 1–4** son triunfo y vencen a todos los colores).",
      "**Completar tareas:** una Tarea se cumple cuando el jugador que la tiene asignada **gana la baza que contiene esa carta exacta** (respetando fichas de orden 1, 2, 3… si la misión las usa)."
    ],
    "scoringTitle": "Reglas de Misión y Fallo",
    "scoring": [
      {
        "k": "Éxito de misión",
        "v": "Todas las tareas ✓",
        "note": "Cada jugador ganó sus cartas objetivo en el orden pedido"
      },
      {
        "k": "Fallo inmediato",
        "v": "Otro gana tu tarea",
        "note": "Si otro jugador se lleva la carta de tu tarea, la misión falla al instante"
      },
      {
        "k": "Señal de auxilio",
        "v": "Opcional al inicio",
        "note": "Antes de empezar podéis pasar todos 1 carta (no Cohete) al vecino"
      },
      {
        "k": "Silencio en mesa",
        "v": "Cero pistas verbales",
        "note": "No se puede hablar de tu mano ni sugerir cartas"
      }
    ],
    "faq": [
      {
        "q": "¿Puedo cambiar mi ficha de Radio más adelante en la misma misión?",
        "a": "**No.** Cada jugador solo puede usar su comunicación **una vez por misión** (la carta comunicada sigue en tu mano y la juegas normalmente)."
      },
      {
        "q": "¿Puede un jugador ganar la carta de su propia Tarea jugándola él mismo?",
        "a": "**Sí**, siempre que sea él quien gane esa baza."
      },
      {
        "q": "¿Cómo se juega a 2 jugadores?",
        "a": "Se crea a **JARVIS** (3.er jugador virtual con 14 cartas: 7 boca abajo y 7 boca arriba encima) que controla el Comandante."
      }
    ],
    "end": "La misión se supera al completarse la última Tarea asignada (no hace falta jugar bazas sobrantes).",
    "tiebreak": "Cooperativo: todo el equipo supera o repite la misión."
  },
  "traitors_on_board": {
    "edition": "Roles ocultos y bandos · 3–8 jugadores",
    "quick": [
      {
        "k": "Bandos",
        "v": "Piratas vs Motín"
      },
      {
        "k": "Roles",
        "v": "Secretos al inicio"
      },
      {
        "k": "Cofre",
        "v": "Cartas boca abajo"
      },
      {
        "k": "Victoria",
        "v": "Por bando"
      }
    ],
    "setup": [
      "**Roles secretos:** reparte las cartas de rol (**Piratas leales** vs **Traidores / Amotinados**) según el número de jugadores sin mostrarlas.",
      "**Barco y mano:** prepara el cofre del tesoro, el mazo de cartas (monedas de oro, perlas, perlas negras/sabotaje y acciones) y reparte la mano inicial."
    ],
    "turn": [
      "**Jugar al cofre o acción:** en tu turno aportas cartas al cofre (en secreto) para acercarlo a la meta o saboteándolo si eres traidor, o juegas cartas de acción para investigar manos, intercambiar cartas o señalar sospechosos.",
      "**Debate y plancha:** cuando se activen votaciones o sospechas, la tripulación debate quién está metiendo cartas negativas al cofre.",
      "**Comprobación del cofre:** al llegar al límite de rondas o revelarse el cofre, se suma el valor real del botín."
    ],
    "scoringTitle": "Objetivos por Bando",
    "scoring": [
      {
        "k": "Bando Piratas",
        "v": "Meta del cofre ✓",
        "note": "Alcanzar el valor de tesoro requerido protegiendo el botín"
      },
      {
        "k": "Bando Traidores",
        "v": "Sabotear el cofre",
        "note": "Impedir que el cofre llegue a la meta o tomar el control del barco"
      },
      {
        "k": "Registro en Ludoteca",
        "v": "Multi-ganador",
        "note": "Marca a todos los jugadores del bando ganador con la corona"
      }
    ],
    "faq": [
      {
        "q": "¿Se puede mentir sobre la carta que metiste en el cofre?",
        "a": "**Sí**, el engaño, el faroleo y las acusaciones son el corazón del juego."
      },
      {
        "q": "¿Cómo anoto el resultado en Ludoteca?",
        "a": "El juego admite **múltiples ganadores**: pulsa el trofeo en todos los miembros del bando vencedor y anota el bando si quieres."
      }
    ],
    "end": "Termina al abrirse el cofre final o cumplirse la condición de motín; gana el **bando completo** que cumplió su objetivo.",
    "tiebreak": "No hay empate individual: vence el bando que logra su condición de victoria."
  },
  "ext_uno_flip": {
    "edition": "Doble cara · Lado Claro y Lado Oscuro",
    "quick": [
      {
        "k": "Inicio",
        "v": "7 cartas (Claro)"
      },
      {
        "k": "Carta FLIP",
        "v": "Voltea TODO"
      },
      {
        "k": "Oscuro",
        "v": "+5 · Salta Todos"
      },
      {
        "k": "Aviso",
        "v": "«¡UNO!» (+2 si no)"
      }
    ],
    "setup": [
      "**Lado Claro arriba:** reparte **7 cartas** a cada jugador manteniendo el **Lado Claro** hacia ti (el Lado Oscuro mira hacia los rivales). Voltea 1 carta para empezar el descarte."
    ],
    "turn": [
      "**Jugar 1 carta:** coincide en **color, número o símbolo** con la carta superior del descarte (o juega un Comodín). Si no puedes, roba **1 carta** (puedes jugarla al instante si sirve).",
      "**Carta FLIP:** al jugarla, se voltea la pila de descarte, el mazo de robo y **las manos de todos los jugadores** al lado contrario (Claro ↔ Oscuro).",
      "**Cantar «¡UNO!»:** cuando te quede 1 sola carta, dilo antes de que actúe el siguiente (si te pillan, robas 2)."
    ],
    "scoringTitle": "Lado Claro vs Lado Oscuro",
    "scoring": [
      {
        "k": "Claro — Roba 1 / Salta",
        "v": "+1 · 1 turno",
        "note": "Efectos suaves clásicos"
      },
      {
        "k": "Claro — Comodín +2",
        "v": "Elige color + 2",
        "note": "El siguiente roba 2 y pierde turno"
      },
      {
        "k": "Oscuro — Roba 5",
        "v": "+5 cartas",
        "note": "El siguiente roba 5 y pierde turno"
      },
      {
        "k": "Oscuro — Salta a Todos",
        "v": "Vuelves a jugar",
        "note": "Salta a toda la mesa y repites turno inmediatamente"
      },
      {
        "k": "Oscuro — Comodín Roba Color",
        "v": "Hasta ese color",
        "note": "El siguiente roba cartas hasta sacar una del color elegido"
      }
    ],
    "faq": [
      {
        "q": "¿El Comodín «Roba Color» se puede jugar siempre?",
        "a": "Oficialmente solo si **no tienes ninguna carta del color actual** en mano; si el siguiente te desafía y sí tenías, robas tú hasta sacar ese color (si no tenías, él roba además +2 extra)."
      },
      {
        "q": "¿Cuándo termina una ronda?",
        "a": "En cuanto un jugador se queda con **0 cartas** (incluso si su última carta obliga a robar al siguiente, ese rival roba antes de contar puntos si jugáis a 500 pts)."
      }
    ],
    "end": "Gana quien vacíe primero su mano (o el primero en sumar **500 pts** jugando varias rondas).",
    "tiebreak": "Al jugar por rondas, menor cantidad de cartas en mano si se acorta la partida."
  },
  "ext_demo_crazy": {
    "edition": "Party caótico de leyes y votaciones · 3–8 jugadores",
    "quick": [
      {
        "k": "Jugadores",
        "v": "3–8 jugadores"
      },
      {
        "k": "Mecánica",
        "v": "Leyes activas"
      },
      {
        "k": "Debate",
        "v": "Votaciones"
      },
      {
        "k": "Clave",
        "v": "Memoria y caos"
      }
    ],
    "setup": [
      "**Preparación:** reparte cartas/votos a cada jugador y deja el espacio central visible para las **Leyes aprobadas** que irán entrando en vigor."
    ],
    "turn": [
      "**Proponer ley:** en tu turno presentas una ley absurda, restricción de habla/gesto o cambio de regla para toda la mesa.",
      "**Votación:** todos votan a favor o en contra; si se aprueba, la ley queda **activa** y se acumula con las anteriores.",
      "**Incumplir una ley:** cualquiera que detecte a un jugador rompiendo una ley activa lo señala y ese jugador sufre la penalización correspondiente."
    ],
    "scoringTitle": "Claves de Mesa",
    "scoring": [
      {
        "k": "Leyes acumulables",
        "v": "Todas vigentes",
        "note": "Salvo que una nueva ley derogue expresamente una anterior"
      },
      {
        "k": "Acusación falsa",
        "v": "Cuidado",
        "note": "Asegúrate de que la ley siga vigente antes de señalar"
      }
    ],
    "faq": [
      {
        "q": "¿Si dos leyes se contradicen, cuál manda?",
        "a": "Prevalece siempre la **última ley aprobada** (o se resuelve por votación rápida de la mesa)."
      }
    ],
    "end": "Termina al alcanzarse la condición de victoria/puntos acordada o al completarse el mazo de leyes.",
    "tiebreak": "Quien haya cometido menos infracciones durante la partida."
  },
  "ext_monopoly_cheaters": {
    "edition": "Edición Tramposos · 2–6 jugadores",
    "quick": [
      {
        "k": "Trampas",
        "v": "5 cartas en mesa"
      },
      {
        "k": "Banquero",
        "v": "Rota cada turno"
      },
      {
        "k": "Si cuela",
        "v": "Cobras premio"
      },
      {
        "k": "Si te pillan",
        "v": "Esposas / Cárcel"
      }
    ],
    "setup": [
      "**Trampas visibles:** revela **5 cartas de Trampa** en el centro del tablero (son las únicas trampas legales que otorgan recompensa).",
      "**Sin banquero fijo:** la bandeja del Banco rota al siguiente jugador en cada turno para facilitar los robos."
    ],
    "turn": [
      "**Turno clásico + Trampa:** tira dados, mueve y compra/paga alquileres normalmente… mientras intentas ejecutar en secreto **1 de las 5 Trampas** visibles (robar billetes del banco, saltar casillas, no pagar alquiler, mover el peón rival, etc.).",
      "**Reclamar éxito:** si el **siguiente jugador tira los dados** sin que nadie te haya descubierto, revelas la carta de Trampa y cobras su **recompensa**.",
      "**¡Pillado!:** si alguien te descubre antes de que tire el siguiente, cumples la penalización de la carta (pagar multa o ir **esposado a la Cárcel**)."
    ],
    "scoringTitle": "Reglas de Trampas",
    "scoring": [
      {
        "k": "Trampa exitosa",
        "v": "Premio impreso",
        "note": "Dinero extra, propiedad gratis o hotel gratis"
      },
      {
        "k": "Pillado haciendo trampa",
        "v": "Multa / Cárcel",
        "note": "Te esposan literalmente al tablero en la casilla Cárcel"
      },
      {
        "k": "Solo hoteles (sin casas)",
        "v": "Más rápido",
        "note": "Esta edición agiliza la construcción usando directamente hoteles"
      }
    ],
    "faq": [
      {
        "q": "¿Puedo inventarme una trampa que no esté entre las 5 cartas visibles?",
        "a": "**No.** Solo cuentan las trampas que aparecen en las 5 cartas activas del centro."
      },
      {
        "q": "¿Si acuso a alguien de hacer trampa y era inocente?",
        "a": "Pide ver las pruebas al instante; si no estaba haciendo ninguna de las 5 trampas, sigue su turno sin penalización."
      }
    ],
    "end": "Cuando todas las propiedades han sido compradas y todos vuelven a pasar por la Salida (o bancarrota). Gana quien tenga más riqueza total (dinero + propiedades).",
    "tiebreak": "Mayor cantidad de dinero en efectivo."
  }
};
