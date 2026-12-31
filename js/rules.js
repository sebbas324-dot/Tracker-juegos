// Ludoteca v3.0 — Módulo Lazy: Guías de Mesa Editoriales (38 juegos, sub-opciones A/B/C/D, tablas, enfundado y expansiones)
window.GAME_RULES_LIBRARY = {
  "skull_king": {
    "edition": "Edición clásica · 1–13",
    "quick": [
      {
        "k": "Rondas",
        "v": "10 rondas"
      },
      {
        "k": "Mazo clásico",
        "v": "66 cartas"
      },
      {
        "k": "Triunfo",
        "v": "Palo Negro"
      },
      {
        "k": "Bonus máx.",
        "v": "+30 y +50 pts"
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
        "v": "Pir > Sir > SK > Pir",
        "note": "Pirata vence a Sirena, Skull King vence a Pirata (+30) y Sirena vence a Skull King (+50). Si coinciden los 3, gana la Sirena"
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
        "v": "+30 cada uno",
        "note": "Por cada Pirata capturado por el Skull King (solo si aciertas tu apuesta)"
      },
      {
        "k": "Sirena captura al SK",
        "v": "+50 pts",
        "note": "Si una Sirena captura al Skull King (solo si aciertas tu apuesta)"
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
      },
      {
        "q": "¿Cómo se reparte en las rondas 9 y 10 si jugamos 7 u 8 personas con el mazo clásico (66 cartas)?",
        "a": "Como el mazo clásico tiene **66 cartas**, en las rondas donde `N × jugadores > 66` se reparte el **máximo equitativo posible** (**7p:** 9 cartas en R9 y R10 · **8p:** 8 cartas en R8, R9 y R10)."
      }
    ],
    "end": "Termina al puntuar la **Ronda 10**. Gana quien acumule más puntos totales.",
    "tiebreak": "Más rondas acertadas; si persiste el empate, se comparte la victoria o se juega 1 ronda extra de desempate.",
    "scoringTab": "Jerarquía",
    "sleeves": [
      {
        "size": "56×87 mm",
        "format": "USA Estándar",
        "qty": 66,
        "note": "Mazo clásico 1–13"
      }
    ],
    "sleeveExpansions": [
      {
        "id": "ed_2021",
        "name": "Ed. 2021 (+Kraken)",
        "sleeves": [
          {
            "size": "56×87 mm",
            "format": "USA Estándar",
            "qty": 8
          }
        ]
      }
    ]
  },
  "wyrmspan": {
    "edition": "4 rondas · Motores",
    "quick": [
      {
        "k": "Rondas",
        "v": "4 rondas"
      },
      {
        "k": "Por ronda",
        "v": "6 monedas, 1 huevo"
      },
      {
        "k": "Inicio",
        "v": "4 cartas y 3 recursos"
      },
      {
        "k": "Límite turno",
        "v": "9 recursos y 9 cartas"
      }
    ],
    "setup": [
      "**Recursos de Ronda 1:** cada jugador recibe su tablero, aventurero, **6 monedas** y **1 huevo** (colócalo en uno de tus nidos). *Al empezar cada una de las 4 rondas recibirás de nuevo 6 monedas y 1 huevo.*",
      "**Cartas y recursos iniciales:** roba **3 cartas de dragón** y **3 de cueva**, quédate **4 cartas en total** (descarta 2) y elige **3 recursos cualesquiera** (oro, cristal, carne o leche).",
      "**Tablero central:** coloca el tablero de **Gremio de Dragones** por la cara del número de jugadores, **4 losetas de objetivo** (1 por ronda) y **3 dragones + 3 cuevas** boca arriba."
    ],
    "turn": [
      "**Excavar cueva:** paga **1 moneda** + coste de la casilla (en columnas 3 y 4 cuesta además 1 huevo). Coloca 1 cueva en el primer espacio libre de una fila y activa su beneficio inmediato.",
      "**Atraer dragón:** paga **1 moneda** + coste impreso del dragón (recursos/huevos/leche) y colócalo en una cueva vacía compatible (Carmesí, Dorada o Amatista). Las crías requieren pagar su coste de crecimiento luego.",
      "**Explorar cueva:** paga **1 moneda** (y en la misma cueva: **+1 huevo** en la 2.ª exploración de la ronda y **+2 huevos** en la 3.ª; máximo 3 por cueva/ronda). Avanza tu aventurero de izquierda a derecha activando cada «Al explorar» y el poder del fondo.",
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
        "v": "1 pt cada uno",
        "note": "Cada huevo sobre dragón, recurso guardado o carta debajo"
      },
      {
        "k": "Monedas sobrantes",
        "v": "1 pt cada una",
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
    "tiebreak": "Más monedas sobrantes > más recursos sobrantes > más cartas en mano.",
    "scoringTab": "Puntos",
    "sleeves": [
      {
        "size": "57×89 mm",
        "format": "USA Estándar",
        "qty": 183,
        "note": "Dragones"
      },
      {
        "size": "57×57 mm",
        "format": "Cuadradas",
        "qty": 75,
        "note": "Cuevas"
      }
    ]
  },
  "splendor_duel": {
    "edition": "Duelo exclusivo · 2 jug",
    "quick": [
      {
        "k": "Tablero",
        "v": "5×5 en espiral"
      },
      {
        "k": "Ventaja 2.º",
        "v": "+1 Privilegio"
      },
      {
        "k": "Límite",
        "v": "10 gemas, 3 reservas"
      },
      {
        "k": "Victoria",
        "v": "20 pts o 10 coronas"
      }
    ],
    "setup": [
      "**Tablero 5×5:** saca las 25 gemas de la bolsa al azar y colócalas siguiendo la **espiral** desde el centro hacia fuera.",
      "**Pirámide y Reales:** despliega 5 cartas de Nivel 1, 4 de Nivel 2 y 3 de Nivel 3; deja visibles las **4 cartas Reales** y los **3 Privilegios**.",
      "**Compensación:** el **2.º jugador** empieza la partida con **1 Privilegio**."
    ],
    "turn": [
      {
        "text": "**Acciones opcionales (antes de tu acción principal):**",
        "options": [
          {
            "tag": "•",
            "text": "**Gastar Privilegios:** 1 gema que NO sea oro por cada privilegio gastado."
          },
          {
            "tag": "•",
            "text": "**Rellenar el tablero** con la bolsa *(tu rival gana **1 Privilegio**)*."
          }
        ]
      },
      {
        "text": "**Acción principal (elige 1):**",
        "options": [
          {
            "tag": "A",
            "text": "**Tomar hasta 3 gemas** contiguas en línea recta (horizontal, vertical o diagonal, sin oro y sin huecos)."
          },
          {
            "tag": "B",
            "text": "**Comprar 1 carta** de la pirámide o de tus reservadas."
          },
          {
            "tag": "C",
            "text": "**Reservar 1 carta** + 1 gema de oro *(máximo 3 reservadas)*."
          }
        ]
      },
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
    "tiebreak": "No existe empate: el juego termina instantáneamente en cuanto el jugador activo alcanza una condición de victoria.",
    "scoringTab": "Victoria",
    "sleeves": [
      {
        "size": "63.5×88 mm",
        "format": "Estándar",
        "qty": 71,
        "note": "67 Joyas + 4 Reales"
      }
    ]
  },
  "terraforming_mars": {
    "edition": "Base · Corporaciones",
    "quick": [
      {
        "k": "VT inicial",
        "v": "20 (14 en solitario)"
      },
      {
        "k": "Comprar carta",
        "v": "3 M€"
      },
      {
        "k": "Conversión",
        "v": "8 plantas o calor"
      },
      {
        "k": "Metas fin",
        "v": "14% O₂ · +8°C · 9"
      }
    ],
    "setup": [
      "**Marcadores:** coloca el Valor de Terraformación (**VT**) de cada jugador en **20** (en solitario en **14**). Producción inicial a **0** en partidas normales (o 1 en modo principiante).",
      "**Corporación y mano:** reparte **2 corporaciones** (eliges 1) y **10 cartas de proyecto** (compras las que quieras a **3 M€ cada una** pagando con el dinero de tu corporación).",
      "**Tablero:** 9 losetas de Océano en su pila, Temperatura en **−30 °C** y Oxígeno en **0 %**."
    ],
    "turn": [
      "**Orden de turno:** a partir de la Generación 2, pasa el marcador de jugador inicial en sentido horario.",
      "**Investigación:** cada jugador roba **4 cartas** y compra las que quiera pagando **3 M€** por cada una (el resto se descarta).",
      {
        "text": "**Acciones (1 o 2 por turno, o Pasar para el resto de la generación):**",
        "options": [
          {
            "tag": "•",
            "text": "**Jugar 1 carta** de tu mano o activar una **acción azul** ya en mesa."
          },
          {
            "tag": "•",
            "text": "**Proyecto estándar** o reclamar un **Hito** (8 M€) / financiar una **Recompensa**."
          },
          {
            "tag": "•",
            "text": "**Convertir recursos:** 8 plantas en **Vegetación** o 8 calor en **+1 °C**."
          }
        ]
      },
      "**Producción:** la **Energía sobrante** se convierte en **Calor**; después todos cobran **VT + producción de M€** y el resto de sus producciones."
    ],
    "scoringTitle": "Hitos, Recompensas y Puntuación",
    "scoring": [
      {
        "k": "Hitos (máximo 3 en total)",
        "v": "8 M€ → +5 pts",
        "note": "Terraformador (35 VT), Alcalde (3 ciud.), Jardinero (3 veg.), Constructor (8 edif.), Estratega (16 cartas)"
      },
      {
        "k": "Recompensas (máximo 3)",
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
        "v": "1 pt cada una",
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
    "tiebreak": "Más megacréditos (M€) sobrantes al final de la partida.",
    "scoringTab": "Puntos",
    "sleeves": [
      {
        "size": "63.5×88 mm",
        "format": "Estándar",
        "qty": 233,
        "note": "Proyectos, Corp. y ayudas"
      }
    ],
    "sleeveExpansions": [
      {
        "id": "prelude",
        "name": "Preludio",
        "sleeves": [
          {
            "size": "63.5×88 mm",
            "format": "Estándar",
            "qty": 47
          }
        ]
      },
      {
        "id": "venus_next",
        "name": "Venus Next",
        "sleeves": [
          {
            "size": "63.5×88 mm",
            "format": "Estándar",
            "qty": 54
          }
        ]
      },
      {
        "id": "colonies",
        "name": "Colonias",
        "sleeves": [
          {
            "size": "63.5×88 mm",
            "format": "Estándar",
            "qty": 54
          }
        ]
      },
      {
        "id": "turmoil",
        "name": "Tumulto",
        "sleeves": [
          {
            "size": "63.5×88 mm",
            "format": "Estándar",
            "qty": 37
          }
        ]
      },
      {
        "id": "prelude_2",
        "name": "Preludio 2",
        "sleeves": [
          {
            "size": "63.5×88 mm",
            "format": "Estándar",
            "qty": 61
          }
        ]
      }
    ]
  },
  "harmonies": {
    "edition": "Río (A) e Islas (B)",
    "quick": [
      {
        "k": "Por espacio",
        "v": "3 fichas"
      },
      {
        "k": "Espacios",
        "v": "3 o 5 (ver tabla)"
      },
      {
        "k": "Animales",
        "v": "Máximo 4 activas"
      },
      {
        "k": "Fin",
        "v": "Bolsa o ≤ 2 huecos"
      }
    ],
    "setup": [
      "**Tablero:** elige **Cara A (Río)** o **Cara B (Islas)** igual para todos. Coloca 3 fichas al azar de la bolsa en cada espacio central (**3 espacios en 2p**, **5 en 3–4p**).",
      "**Animales:** despliega **5 cartas de animal** boca arriba. Si jugáis con **Espíritus de la Naturaleza**, cada uno recibe 2 y elige 1 antes de empezar."
    ],
    "turn": [
      "**Obligatorio — Coger 3 fichas:** toma las 3 fichas de un mismo espacio central y colócalas en tu tablero respetando las alturas permitidas (puedes apilar sobre fichas ya puestas en turnos previos).",
      "**Opcional — Coger 1 carta de animal:** elige 1 de las 5 visibles (máximo **4 cartas sin completar** delante de ti). No se rellena hasta el final de tu turno.",
      "**Opcional — Colocar cubos de animal:** en cualquier momento de tu turno, si tu tablero reproduce el patrón de una carta activa, coloca 1 cubo de esa carta sobre la ficha marcada (máximo 1 cubo por casilla)."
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
        "v": "5 pts cada uno",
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
    "tiebreak": "Más cubos de animal colocados sobre el tablero.",
    "setupTable": {
      "headers": [
        "Jugadores",
        "Espacios centrales",
        "Fichas / espacio"
      ],
      "rows": [
        [
          "2p",
          "3 espacios",
          "3 fichas (9 en mesa)"
        ],
        [
          "3–4p",
          "5 espacios",
          "3 fichas (15 en mesa)"
        ]
      ]
    },
    "scoringTab": "Puntos",
    "sleeves": [
      {
        "size": "70×120 mm",
        "format": "Tarot",
        "qty": 42,
        "note": "32 Animales + 10 Espíritus"
      }
    ]
  },
  "lotr_duel": {
    "edition": "Tierra Media · 2 jug",
    "quick": [
      {
        "k": "Monedas",
        "v": "Com. 3 · Sauron 2"
      },
      {
        "k": "Unidades",
        "v": "2 Arnor · 2 Mordor"
      },
      {
        "k": "Empieza",
        "v": "Sauron"
      },
      {
        "k": "Victoria",
        "v": "3 vías directas"
      }
    ],
    "setup": [
      "**Tablero central y unidades:** coloca **2 unidades de la Comunidad en Arnor** y **2 unidades de Sauron en Mordor**. Monta la pista de la **Carrera del Anillo** debajo (Frodo/Sam delante de los Nazgûl).",
      "**Monedas y fichas:** la **Comunidad empieza con 3 monedas** y **Sauron con 2 monedas** *(empieza jugando Sauron)*. Coloca las pilas de **Alianza** por raza boca abajo arriba y revela **3 losetas de Lugar**.",
      "**Capítulos:** forma la pirámide del **Capítulo 1** según el diagrama (3 cartas sobrantes al descarte boca abajo)."
    ],
    "turn": [
      {
        "text": "**Opción A — Tomar 1 carta descubierta de la pirámide (elige uso):**",
        "options": [
          {
            "tag": "A",
            "text": "**Jugarla:** paga sus símbolos de Habilidad/monedas *(1 moneda por símbolo faltante; gratis si tienes su enlace desde el Cap. 2)*."
          },
          {
            "tag": "B",
            "text": "**Descartarla boca abajo:** cobras tantas monedas como el capítulo actual (**1 / 2 / 3 monedas**)."
          }
        ]
      },
      "**Opción B — Tomar 1 loseta de Lugar:** paga su coste + **1 moneda adicional por cada Fortaleza tuya** que ya esté en el tablero (la 1.ª no tiene recargo). Coloca tu Fortaleza en esa Región y aplica su efecto (no se repone hasta cambiar de capítulo).",
      "**Resolver conflictos y alianzas:** si en una Región coinciden unidades de ambos bandos, se retiran **1 a 1** hasta que solo quede un bando (las Fortalezas no provocan conflicto). Al reunir **2 símbolos iguales** de una raza, miras 2 fichas de Alianza y te quedas 1 (una vez por partida puedes hacerlo también con **3 razas distintas**)."
    ],
    "scoringTitle": "Las 3 Victorias Inmediatas y Final",
    "scoring": [
      {
        "k": "Carrera del Anillo",
        "v": "Victoria inmediata",
        "note": "Comunidad llega al Monte del Destino · Sauron alcanza a los Hobbits"
      },
      {
        "k": "Apoyo de los Pueblos",
        "v": "6 razas distintas",
        "note": "Reunir 6 símbolos de raza diferentes (la ficha de Águila cuenta como raza)"
      },
      {
        "k": "Conquista de la Tierra Media",
        "v": "7 de 7 Regiones",
        "note": "Tener presencia (al menos 1 unidad o 1 fortaleza) en las 7 Regiones a la vez"
      },
      {
        "k": "Final del Capítulo 3",
        "v": "Más Regiones",
        "note": "Si nadie ganó antes, vence quien tenga presencia en más Regiones"
      }
    ],
    "faq": [
      {
        "q": "¿Qué significa tener presencia en una Región?",
        "a": "Tener al menos **1 unidad** o **1 fortaleza** tuya en esa Región. Las unidades rivales se eliminan 1 a 1 al coincidir, pero las fortalezas enemigas ni provocan conflicto ni impiden colocar unidades ahí."
      },
      {
        "q": "¿Quién empieza el Capítulo 2 y el Capítulo 3?",
        "a": "Se alternan los turnos con normalidad tras retirar la última carta del capítulo anterior (salvo efecto de turno extra), y se reponen los Lugares hasta volver a tener 3 visibles."
      },
      {
        "q": "¿Los símbolos de habilidad se gastan al comprar una carta?",
        "a": "**No.** Cada símbolo de tus cartas grises puede usarse una vez por turno de forma permanente; si te falta alguno, pagas **1 moneda** a la reserva por símbolo faltante."
      }
    ],
    "end": "Termina **al instante** con cualquiera de las 3 victorias inmediatas, o al tomar la última carta del **Capítulo 3**.",
    "tiebreak": "Al final del Capítulo 3, si ambos jugadores tienen presencia en el mismo número de Regiones, la victoria es compartida.",
    "scoringTab": "Victoria",
    "sleeves": [
      {
        "size": "44×68 mm",
        "format": "Mini Euro",
        "qty": 69,
        "note": "Capítulos 1–3"
      }
    ]
  },
  "lotr_battle": {
    "edition": "Kosmos · 2–4 jug",
    "quick": [
      {
        "k": "Mano inicial",
        "v": "3 Compañeros"
      },
      {
        "k": "Enemigos",
        "v": "3 visibles"
      },
      {
        "k": "Fila Mordor",
        "v": "3 = contraataque"
      },
      {
        "k": "Recompensa",
        "v": "1 a 10 puntos"
      }
    ],
    "setup": [
      "**Dos mazos:** separa el **mazo de Enemigos** y el **mazo del Anillo** (cartas de Compañeros + cartas de Mordor).",
      "**Mano inicial:** antes de barajar las cartas de Mordor en el mazo del Anillo, reparte **3 cartas de Compañero** a cada jugador; después baraja Mordor dentro del mazo del Anillo.",
      "**Fila de Enemigos:** revela las **3 primeras cartas** del mazo de Enemigos en el centro de la mesa."
    ],
    "turn": [
      "**Opción A — Robar del mazo del Anillo:** roba cartas hasta sacar **1 carta de Compañero** (la añades a tu mano). Cualquier **carta de Mordor** que salga va a la fila de Mordor; si la fila se llena (3 cartas), se dispara un **contraataque** (resuelve el efecto de la carta de Mordor más a la derecha, descarta el enemigo derecho y repón).",
      "**Opción B — Jugar 1 Compañero a un grupo:** baja 1 carta de tu mano para empezar un **nuevo grupo (Comunidad)** o reforzar uno ya existente en tu zona *(no puedes mover compañeros entre grupos una vez colocados)*.",
      "**Atacar (tras jugar carta):** si los símbolos de color de uno de tus grupos cubren todos los símbolos de **1 o varios Enemigos** visibles, puedes derrotarlos a la vez, llevarte sus cartas como puntos y descartar ese grupo (luego repón la fila a 3 enemigos)."
    ],
    "scoringTitle": "Combate, Habilidades y Puntuación",
    "scoring": [
      {
        "k": "Enemigos derrotados",
        "v": "1 a 10 VP",
        "note": "Suma el valor impreso de todas las cartas de enemigo que hayas capturado"
      },
      {
        "k": "Ataque múltiple",
        "v": "Permitido",
        "note": "Un solo grupo puede derrotar varios enemigos a la vez si suma todos sus símbolos"
      },
      {
        "k": "Contraataque de Mordor",
        "v": "3.ª carta Mordor",
        "note": "Ejecuta el efecto derecho (pérdida de cartas o grupos) y elimina 1 enemigo de la mesa"
      }
    ],
    "faq": [
      {
        "q": "¿Puedo reorganizar mis grupos de Compañeros en mesa más adelante?",
        "a": "**No.** Una vez colocas un Compañero en un grupo, permanece en ese grupo hasta que ataque o sea descartado por Mordor."
      },
      {
        "q": "¿Si robo varias cartas de Mordor seguidas, pierdo el turno sin llevarme Compañero?",
        "a": "**No.** Tras resolver cualquier contraataque que se active, sigues robando hasta obtener **1 Compañero** para tu mano."
      }
    ],
    "end": "Termina cuando no quedan **Enemigos** ni en el mazo ni sobre la mesa. Gana quien acumule más puntos de victoria.",
    "tiebreak": "Más cartas de Enemigo derrotadas; si persiste, el enemigo individual de mayor valor.",
    "scoringTab": "Combate",
    "sleeves": [
      {
        "size": "59×92 mm",
        "format": "Euro",
        "qty": 90,
        "note": "Compañeros y Enemigos"
      }
    ]
  },
  "jaipur": {
    "edition": "Mejor de 3 · 2 jug",
    "quick": [
      {
        "k": "Victoria",
        "v": "2 Sellos"
      },
      {
        "k": "Mercado",
        "v": "3 camellos y 2 cartas"
      },
      {
        "k": "Límite mano",
        "v": "7 cartas"
      },
      {
        "k": "Mayor rebaño",
        "v": "+5 puntos"
      }
    ],
    "setup": [
      "**Mercado:** coloca **3 camellos** + **2 cartas** del mazo boca arriba (5 en total).",
      "**Mano:** reparte **5 cartas** a cada jugador; todos los camellos bajan inmediatamente boca arriba a tu **rebaño**.",
      "**Fichas:** ordena las 6 pilas de mercancía de mayor valor arriba a menor abajo y baraja boca abajo las 3 pilas de bonificación (**3, 4 y 5 cartas**)."
    ],
    "turn": [
      {
        "text": "**Opción A — Tomar cartas del mercado (elige 1):**",
        "options": [
          {
            "tag": "A",
            "text": "**1 sola mercancía** y repones del mazo."
          },
          {
            "tag": "B",
            "text": "**Todos los camellos** del mercado a tu rebaño y repones del mazo."
          },
          {
            "tag": "C",
            "text": "**Intercambiar 2 o más cartas** entre el mercado y tu mano/rebaño *(sin pasar de 7 en mano)*."
          }
        ]
      },
      "**Opción B — Vender mercancía:** descarta cartas de **un solo tipo** (Diamantes, Oro y Plata exigen **mínimo 2 cartas**). Toma tantas fichas de esa pila como cartas vendidas.",
      "**Bonificación por lote:** si vendes **3, 4 o 5+ cartas** en una misma venta, roba además la ficha superior del montón de bonus correspondiente."
    ],
    "scoringTitle": "Fichas y Bonificaciones",
    "scoring": [
      {
        "k": "Diamantes / Oro / Plata",
        "v": "Mínimo 2 cartas",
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
    "tiebreak": "En cada ronda: más fichas de bonificación > más fichas de mercancía.",
    "scoringTab": "Puntos",
    "sleeves": [
      {
        "size": "63.5×88 mm",
        "format": "Estándar",
        "qty": 55,
        "note": "Mercancías y camellos"
      }
    ]
  },
  "unstable_unicorns": {
    "edition": "2.ª edición · Establos",
    "quick": [
      {
        "k": "Inicio",
        "v": "1 Bebé y 5 cartas"
      },
      {
        "k": "Meta 2–5 jug",
        "v": "7 Unicornios"
      },
      {
        "k": "Meta 6–8 jug",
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
      "**Inicio de turno:** resuelve a la vez todos los efectos «Si esta carta está en tu Establo al inicio de tu turno».",
      "**Fase de robo:** roba **1 carta** del mazo.",
      {
        "text": "**Fase de acción (elige 1):**",
        "options": [
          {
            "tag": "A",
            "text": "**Jugar 1 carta** de tu mano (Unicornio, Magia, Mejora o Desventaja)."
          },
          {
            "tag": "B",
            "text": "**Robar 1 carta** adicional del mazo."
          }
        ]
      },
      "**Fin de turno:** descarta hasta quedarte con un máximo de **7 cartas** en la mano."
    ],
    "scoringTitle": "Tipos de Carta y Relinchos",
    "scoring": [
      {
        "k": "Unicornios (Bebé/Básico/Mágico)",
        "v": "1 por carta",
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
        "v": "Inanulable",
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
        "a": "La partida termina al instante y gana quien tenga **más Unicornios** en su Establo. Si hay empate en unicornios, cada jugador empatado suma el total de **letras de los nombres** de los unicornios en su Establo (gana la suma mayor; si empatan hasta en letras, **¡pierden todos!**)."
      }
    ],
    "end": "Gana al instante el primer jugador que reúna **7 Unicornios** en su Establo (**6** en partidas de 6–8 jugadores), o quien tenga **más Unicornios** si se agota el mazo de robo.",
    "tiebreak": "Si el mazo se agota con empate en unicornios, gana quien sume más **letras** en los nombres de los unicornios de su Establo (si persiste el empate exacto en letras, ¡nadie gana!).",
    "scoringTab": "Cartas",
    "sleeves": [
      {
        "size": "63.5×88 mm",
        "format": "Estándar",
        "qty": 135,
        "note": "Juego base"
      }
    ],
    "sleeveExpansions": [
      {
        "id": "dragons",
        "name": "Dragones",
        "sleeves": [
          {
            "size": "63.5×88 mm",
            "format": "Estándar",
            "qty": 54
          }
        ]
      },
      {
        "id": "rainbow",
        "name": "Apocalipsis Arcoíris",
        "sleeves": [
          {
            "size": "63.5×88 mm",
            "format": "Estándar",
            "qty": 54
          }
        ]
      },
      {
        "id": "adventures",
        "name": "Aventuras",
        "sleeves": [
          {
            "size": "63.5×88 mm",
            "format": "Estándar",
            "qty": 54
          }
        ]
      },
      {
        "id": "nightmares",
        "name": "Pesadillas",
        "sleeves": [
          {
            "size": "63.5×88 mm",
            "format": "Estándar",
            "qty": 54
          }
        ]
      },
      {
        "id": "nsfw",
        "name": "NSFW",
        "sleeves": [
          {
            "size": "63.5×88 mm",
            "format": "Estándar",
            "qty": 54
          }
        ]
      }
    ]
  },
  "oceanos_de_papel": {
    "edition": "Origami y Sirenas",
    "quick": [
      {
        "k": "Mano inicial",
        "v": "Vacía (0 cartas)"
      },
      {
        "k": "Meta puntos",
        "v": "30 a 40 puntos"
      },
      {
        "k": "Cerrar ronda",
        "v": "Desde 7 puntos"
      },
      {
        "k": "Victoria ya",
        "v": "4 Sirenas"
      }
    ],
    "setup": [
      "**Mesa:** baraja el mazo y voltea **2 cartas** boca arriba formando las **2 pilas de descarte**.",
      "**Manos:** todos los jugadores empiezan con la **mano vacía**."
    ],
    "turn": [
      {
        "text": "**Robar carta (elige 1):**",
        "options": [
          {
            "tag": "A",
            "text": "**Del mazo:** roba 2 cartas, quédate 1 y descarta la otra en cualquiera de las 2 pilas."
          },
          {
            "tag": "B",
            "text": "**Del descarte:** toma la carta superior visible de cualquiera de las 2 pilas."
          }
        ]
      },
      "**Jugar parejas Dúo (opcional, tantas como puedas):** baja 2 cartas iguales frente a ti para activar su efecto inmediato (+1 pt cada pareja al final).",
      {
        "text": "**Cerrar ronda (opcional si sumas 7 o más puntos):**",
        "options": [
          {
            "tag": "A",
            "text": "**«STOP»:** la ronda termina ya y todos suman sus cartas."
          },
          {
            "tag": "B",
            "text": "**«ÚLTIMA OPORTUNIDAD»:** cada rival juega 1 turno más para intentar superarte."
          }
        ]
      }
    ],
    "scoringTitle": "Puntuación de Cartas y Cierre",
    "scoring": [
      {
        "k": "Parejas Dúo jugadas",
        "v": "+1 pt cada una",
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
    "tiebreak": "Quien tenga mayor puntuación total; en empate exacto al cruzar la meta, victoria compartida.",
    "setupTable": {
      "headers": [
        "Jugadores",
        "Meta Puntos",
        "Instawin"
      ],
      "rows": [
        [
          "2p",
          "40 puntos",
          "4 Sirenas"
        ],
        [
          "3p",
          "35 puntos",
          "4 Sirenas"
        ],
        [
          "4p",
          "30 puntos",
          "4 Sirenas"
        ]
      ]
    },
    "scoringTab": "Puntos",
    "sleeves": [
      {
        "size": "56×87 mm",
        "format": "USA Estándar",
        "qty": 58,
        "note": "Juego base"
      }
    ],
    "sleeveExpansions": [
      {
        "id": "extra_salt",
        "name": "Extra Salt",
        "sleeves": [
          {
            "size": "56×87 mm",
            "format": "USA Estándar",
            "qty": 8
          }
        ]
      },
      {
        "id": "extra_pepper",
        "name": "Extra Pepper",
        "sleeves": [
          {
            "size": "56×87 mm",
            "format": "USA Estándar",
            "qty": 12
          }
        ]
      }
    ]
  },
  "last_bullet": {
    "edition": "Ruleta táctica · 1–5 jug",
    "quick": [
      {
        "k": "Cargador",
        "v": "10 balas ocultas"
      },
      {
        "k": "Disparo",
        "v": "A ti o a un rival"
      },
      {
        "k": "Objetos",
        "v": "Espía y defensa"
      },
      {
        "k": "Modos",
        "v": "PvP · Coop · Solo"
      }
    ],
    "setup": [
      "**Personajes y vidas:** cada jugador elige **1 personaje** con su habilidad especial y prepara su marcador de **vidas** y cartas de **objeto** iniciales según el modo elegido (**PvP 2–5p**, **Cooperativo** o **Solitario**).",
      "**Cargador en mesa:** baraja y coloca las **10 cartas de bala boca abajo** en el centro (mezcla conocida de balas inofensivas/con premio y balas mortales)."
    ],
    "turn": [
      "**Usar objetos / habilidad (opcional):** antes de apretar el gatillo puedes jugar cartas de **objeto** para espiar balas, protegerte, manipular el orden o forzar jugadas rivales.",
      "**Elegir objetivo y disparar:** revela la siguiente bala apuntando **a ti mismo** (si es inofensiva/buena obtienes **recompensa u objeto extra** y ventaja de turno) o **a un rival** (para intentar quitarle una vida).",
      "**Resolver impacto:** si la bala es mortal, el objetivo pierde **1 vida** (salvo protección por objeto/habilidad). Si se agotan las **10 balas**, se barajan y revelan **10 balas nuevas**."
    ],
    "scoringTitle": "Modos de Juego y Claves",
    "scoring": [
      {
        "k": "Bala inofensiva (en ti)",
        "v": "Recompensa / Objeto",
        "note": "Arriesgar contigo mismo te equipa para dominar la ronda"
      },
      {
        "k": "Bala mortal",
        "v": "−1 vida al objetivo",
        "note": "Usa objetos de defensa o información para evitar recibirla"
      },
      {
        "k": "Modo PvP (2–5p)",
        "v": "Último en pie",
        "note": "Sobrevive hasta eliminar al resto de jugadores"
      },
      {
        "k": "Coop / Solitario",
        "v": "Superar el reto",
        "note": "Recuerda marcar el modo arriba al registrar la partida en la app"
      }
    ],
    "faq": [
      {
        "q": "¿Conviene dispararse a uno mismo al principio del cargador?",
        "a": "Cuando aún quedan muchas balas inofensivas, auto-dispararte es la mejor forma de conseguir **objetos clave** antes de que el cargador se vuelva letal."
      },
      {
        "q": "¿Qué pasa si se acaban las 10 balas y aún quedan varios jugadores vivos?",
        "a": "Se prepara un **nuevo cargador de 10 balas ocultas** y la partida continúa hasta que solo quede un superviviente."
      }
    ],
    "end": "En PvP gana el **último jugador con vidas**; en Cooperativo/Solitario termina al completar o fallar el escenario.",
    "tiebreak": "No existe empate en PvP (siempre queda un único superviviente).",
    "scoringTab": "Modos",
    "sleeves": [
      {
        "size": "63.5×88 mm",
        "format": "Estándar",
        "qty": 80,
        "note": "Balas, objetos y personajes"
      }
    ]
  },
  "splendor_marvel": {
    "edition": "Gemas del Infinito",
    "quick": [
      {
        "k": "Gemas mesa",
        "v": "4, 5 o 7 por color"
      },
      {
        "k": "Límite mano",
        "v": "10 fichas"
      },
      {
        "k": "Meta fin",
        "v": "16 pts, 5 col. y N3"
      },
      {
        "k": "Vengadores",
        "v": "+3 pts (3+ iconos)"
      }
    ],
    "setup": [
      "**Fichas por jugadores:** coloca **4 de cada uno de los 5 colores** (2p), **5** (3p) o **7** (4p) + **5 fichas grises de S.H.I.E.L.D.** (comodín) + **1 Gema del Tiempo (verde)** aparte.",
      "**Cartas y Lugares:** despliega 4 cartas por cada Nivel (1, 2 y 3), coloca tantas losetas de **Lugar** como jugadores (2 en 2p) y deja la loseta **¡Vengadores Unidos!** (+3 pts) visible."
    ],
    "turn": [
      {
        "text": "**Elige 1 acción en tu turno:**",
        "options": [
          {
            "tag": "A",
            "text": "**Tomar 3 gemas** de colores distintos."
          },
          {
            "tag": "B",
            "text": "**Tomar 2 gemas** del mismo color *(solo si quedan **4 o más** en esa pila)*."
          },
          {
            "tag": "C",
            "text": "**Reservar 1 carta** + 1 comodín S.H.I.E.L.D. *(máximo 3 reservadas)*."
          },
          {
            "tag": "D",
            "text": "**Comprar 1 carta** de la mesa o de tus reservadas."
          }
        ]
      },
      "**Gema del Tiempo (verde):** al comprar una carta de **Nivel 3** que muestre el icono verde, coges la ficha verde (no ocupa espacio de las 10 fichas).",
      "**Vengadores y Lugares:** si llegas a 3+ iconos de Vengadores y superas a quien tiene la loseta **¡Vengadores Unidos!**, te la llevas (+3 pts). Si cumples el requisito de un Lugar, lo reclamas gratis (máximo 1 por turno)."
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
    "end": "En cuanto un jugador cumple las **3 condiciones del Guantelete** (16+ pts, los 5 colores y la Gema Verde de N3), se completa la ronda. **Solo pueden ganar** los jugadores que hayan cumplido las 3 condiciones.",
    "tiebreak": "Entre quienes cumplan las 3 condiciones del Guantelete: más puntos totales > poseer ¡Vengadores Unidos! > menos cartas de personaje compradas.",
    "setupTable": {
      "headers": [
        "Jugadores",
        "Gemas / color",
        "Lugares",
        "S.H.I.E.L.D."
      ],
      "rows": [
        [
          "2p",
          "4 fichas",
          "2 losetas",
          "5 comodines"
        ],
        [
          "3p",
          "5 fichas",
          "3 losetas",
          "5 comodines"
        ],
        [
          "4p",
          "7 fichas",
          "4 losetas",
          "5 comodines"
        ]
      ]
    },
    "scoringTab": "Victoria",
    "sleeves": [
      {
        "size": "63.5×88 mm",
        "format": "Estándar",
        "qty": 90,
        "note": "Personajes N1–N3"
      }
    ]
  },
  "azul_duel": {
    "edition": "Cúpulas · 2 jug · 5 rondas",
    "quick": [
      {
        "k": "Rondas",
        "v": "5 rondas"
      },
      {
        "k": "Fábricas",
        "v": "4 de 4 + 1 de 5"
      },
      {
        "k": "Cúpulas",
        "v": "3 placas visibles"
      },
      {
        "k": "Suelo roto",
        "v": "−1 a −4 puntos"
      }
    ],
    "setup": [
      "**Fábricas (5 en total):** saca de la bolsa **4 azulejos** para cada una de las **4 fábricas pequeñas** y **5 azulejos** para la **fábrica grande** (coloca la ficha de **1.º jugador [−2 pts]** en la grande).",
      "**Tablero central:** revela **3 placas de Cúpula** boca arriba, coloca las **3 tablillas de puntuación final** (para la 1.ª partida, las 3 con estrella), las fichas de **Bonus** boca abajo bajo las fábricas y las fichas de puntuación en 0/5."
    ],
    "turn": [
      "**Opción 1 — Tomar 1 color de una fábrica (lado Sol):** coge todos los azulejos de 1 color de una fábrica y colócalos en una única línea de patrón *(exceso al Suelo roto)*. Apila los azulejos sobrantes en el **orden que tú elijas** sobre la ficha de Bonus de esa fábrica.",
      "**Opción 2 — Tomar de las pilas (lado Luna):** elige 1 color y llévate **todos los azulejos de ese color que estén ARRIBA** en las pilas de todas las fábricas. Si vacías completamente una fábrica, se revela su ficha de **Bonus**.",
      "**Opción 3 — Coger una ficha de Bonus revelada:** colócala en el hueco de la ronda actual (máximo 2; dos medios azulejos/bonus equivalen a un azulejo comodín al completar líneas).",
      "**Opción 4 — Reclamar 1 placa de Cúpula (Rondas 1–4):** pon 1 ficha tuya para llevarte 1 de las 3 placas visibles (o paga **1 + X puntos** para mirar y elegir del mazo oculto) y colócala en tu palacio.",
      "**Alicatado y fin de ronda:** por cada línea llena traslada 1 azulejo a su cúpula puntuando adyacencias; resta **−2 pts** si tienes la ficha de 1.º jugador y las penalizaciones del Suelo roto."
    ],
    "scoringTitle": "Puntuación, Suelo Roto y Final",
    "scoring": [
      {
        "k": "Azulejo aislado",
        "v": "1 pt",
        "note": "Si no toca otros azulejos ortogonalmente"
      },
      {
        "k": "Línea / Columna conectada",
        "v": "Suma total",
        "note": "Puntúa cada fila y columna continua en la que participe el azulejo"
      },
      {
        "k": "Ficha de 1.º jugador",
        "v": "−2 pts",
        "note": "Al coger de la fábrica grande; empiezas la ronda siguiente"
      },
      {
        "k": "Suelo roto (1.º a 4.º)",
        "v": "−1 / −2 / −3 / −4",
        "note": "Hasta −10 pts en una ronda (tu marcador nunca baja de 0)"
      },
      {
        "k": "Tablillas de objetivo (3)",
        "v": "Tras Ronda 5",
        "note": "Se suman al final de las 5 rondas"
      }
    ],
    "faq": [
      {
        "q": "¿En la Ronda 5 se vuelven a robar placas de Cúpula?",
        "a": "**No.** En la 5.ª y última ronda ya no se reclaman nuevas placas de Cúpula; solo se draftean azulejos y bonus para rematar tu palacio."
      },
      {
        "q": "¿Cómo funciona el apilamiento en las fábricas?",
        "a": "Cuando dejas azulejos sobrantes en una fábrica, **tú decides el orden de la pila**: el color que pongas arriba será el único accesible para el siguiente jugador."
      },
      {
        "q": "¿Qué pasa si lleno una línea pero aún no tengo un espacio de Cúpula compatible?",
        "a": "Si todavía te faltan placas por colocar en esa fila, el azulejo espera; si las 3 placas ya están puestas y no encaja, cae al **Suelo roto**."
      }
    ],
    "end": "Al completar el alicatado de la **5.ª ronda** y sumar las **3 tablillas de puntuación final**.",
    "tiebreak": "Más placas de Cúpula completadas; si persiste, victoria compartida.",
    "scoringTab": "Puntos",
    "sleeves": []
  },
  "ttr_europa": {
    "edition": "Europa · Túneles y Ferries",
    "quick": [
      {
        "k": "Reserva",
        "v": "45 vagones y 3 est."
      },
      {
        "k": "Inicio",
        "v": "4 cartas y 4 billetes"
      },
      {
        "k": "Estación libre",
        "v": "+4 puntos"
      },
      {
        "k": "Ruta larga",
        "v": "+10 puntos"
      }
    ],
    "setup": [
      "**Jugador:** recibe **45 vagones**, **3 Estaciones**, **4 cartas de vagón** y billetes de destino: **1 ruta larga (azul) + 3 normales** (debes quedarte **mínimo 2** en total).",
      "**Mesa:** revela **5 cartas de vagón** boca arriba (si salen **3 o más Locomotoras**, descarta las 5 y saca 5 nuevas)."
    ],
    "turn": [
      "**Robar cartas de vagón:** roba **2 cartas** (boca arriba o del mazo). Si coges una **Locomotora boca arriba**, solo puedes coger esa carta (si la robas a ciegas del mazo sí cuenta como 1 de 2).",
      {
        "text": "**Cubrir 1 trayecto:** paga cartas del color y longitud indicados *(Locomotoras = comodín)*:",
        "options": [
          {
            "tag": "•",
            "text": "**Ferries:** exige tantas Locomotoras como iconos de locomotora impresos."
          },
          {
            "tag": "•",
            "text": "**Túneles:** revela **3 cartas del mazo**; paga **+1 carta** extra por cada coincidencia de color o Locomotora *(si no puedes o no quieres, recuperas tus cartas y pierdes el turno)*."
          }
        ]
      },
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
        "v": "+4 pts cada una",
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
    "tiebreak": "Más billetes de destino completados > menos Estaciones construidas > poseedor del Expreso Europeo.",
    "scoringTab": "Puntos",
    "sleeves": [
      {
        "size": "56×87 mm",
        "format": "USA Estándar",
        "qty": 158,
        "note": "Vagones, billetes y resumen"
      }
    ],
    "sleeveExpansions": [
      {
        "id": "europa_1912",
        "name": "Europa 1912",
        "sleeves": [
          {
            "size": "56×87 mm",
            "format": "USA Estándar",
            "qty": 101
          }
        ]
      }
    ]
  },
  "monopoly_deal": {
    "edition": "Cartas rápido · 2–5 jug",
    "quick": [
      {
        "k": "Victoria",
        "v": "3 sets distintos"
      },
      {
        "k": "Robo",
        "v": "2 cartas (5 si 0)"
      },
      {
        "k": "Por turno",
        "v": "Hasta 3 cartas"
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
      {
        "text": "**Jugar hasta 3 cartas (en cualquier combinación):**",
        "options": [
          {
            "tag": "A",
            "text": "**Al Banco:** baja dinero o cartas de Acción boca arriba como fondos."
          },
          {
            "tag": "B",
            "text": "**Propiedades:** colócalas en tu zona de mesa para formar sets."
          },
          {
            "tag": "C",
            "text": "**Acción:** juégala al descarte central para ejecutar su efecto."
          }
        ]
      },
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
    "tiebreak": "No hay empate: la partida concluye en el instante exacto en que se completa el 3.er set.",
    "scoringTab": "Cartas",
    "sleeves": [
      {
        "size": "56×87 mm",
        "format": "USA Estándar",
        "qty": 110,
        "note": "Mazo completo"
      }
    ]
  },
  "faraway": {
    "edition": "Puntuación inversa 8 → 1",
    "quick": [
      {
        "k": "Duración",
        "v": "8 rondas"
      },
      {
        "k": "Mano",
        "v": "3 regiones"
      },
      {
        "k": "Santuario",
        "v": "Si subes número"
      },
      {
        "k": "Recuento",
        "v": "De 8.ª a 1.ª"
      }
    ],
    "setup": [
      "**Mano inicial:** reparte **3 cartas de Región** a cada jugador (en modo avanzado: draft inicial de 5 cartas quedándote 3).",
      "**Mercado:** revela **N + 1 cartas de Región** boca arriba en el centro (donde N = número de jugadores) y deja el mazo de **Santuarios** aparte."
    ],
    "turn": [
      "**Elegir región en secreto:** todos eligen **1 carta** de su mano boca abajo y las revelan a la vez.",
      "**Colocar en fila:** pon tu carta a la **derecha** de la anterior (construyendo una fila del 1 al 8).",
      "**¿Ganas Santuario?:** en **orden ascendente** del número jugado, si tu carta es **MAYOR** que la anterior de tu fila, robas **1 Santuario + 1 extra por cada símbolo de Mapa** ya visible en tus cartas/santuarios, eliges **1** y devuelves el resto al fondo.",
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
        "v": "De 8.ª a 1.ª",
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
    "tiebreak": "Menor suma total de los números impresos en sus 8 cartas de Región.",
    "scoringTab": "Puntos",
    "sleeves": [
      {
        "size": "68×68 mm",
        "format": "Cuadradas",
        "qty": 68,
        "note": "Regiones"
      },
      {
        "size": "45×68 mm",
        "format": "Mini Euro",
        "qty": 45,
        "note": "Santuarios"
      }
    ],
    "sleeveExpansions": [
      {
        "id": "people_below",
        "name": "Pueblos Profund.",
        "sleeves": [
          {
            "size": "68×68 mm",
            "format": "Cuadradas",
            "qty": 9
          },
          {
            "size": "45×68 mm",
            "format": "Mini Euro",
            "qty": 8
          }
        ]
      }
    ]
  },
  "trio": {
    "edition": "Deducción · 3–6 jug",
    "quick": [
      {
        "k": "Mazo",
        "v": "36 cartas (1 al 12)"
      },
      {
        "k": "Reparto",
        "v": "5 a 9 (ver tabla)"
      },
      {
        "k": "Mano",
        "v": "Siempre ordenada"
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
      {
        "text": "**Revelar una carta (elige 1 opción en cada intento):**",
        "options": [
          {
            "tag": "A",
            "text": "**Del centro:** voltea 1 carta boca abajo de la mesa."
          },
          {
            "tag": "B",
            "text": "**De una mano:** pide a cualquier jugador (o a ti mismo) su carta **más baja** o su carta **más alta**."
          }
        ]
      },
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
    "tiebreak": "No existe empate: la victoria se declara al instante al completar el Trío ganador.",
    "setupTable": {
      "headers": [
        "Jugadores",
        "En mano",
        "Al centro"
      ],
      "rows": [
        [
          "3p",
          "9 cartas",
          "9 cartas"
        ],
        [
          "4p",
          "7 cartas",
          "8 cartas"
        ],
        [
          "5p",
          "6 cartas",
          "6 cartas"
        ],
        [
          "6p",
          "5 cartas",
          "6 cartas"
        ]
      ]
    },
    "scoringTab": "Victoria",
    "sleeves": [
      {
        "size": "56×87 mm",
        "format": "USA Estándar",
        "qty": 36,
        "note": "Cartas 1–12"
      }
    ]
  },
  "virus": {
    "edition": "Clásico · 2–6 jug",
    "quick": [
      {
        "k": "Mano fija",
        "v": "3 cartas"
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
        "v": "Máximo 1 por color",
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
    "tiebreak": "No existe empate: gana quien complete primero los 4 órganos sanos.",
    "scoringTab": "Órganos",
    "sleeves": [
      {
        "size": "56×87 mm",
        "format": "USA Estándar",
        "qty": 68,
        "note": "Juego base"
      }
    ],
    "sleeveExpansions": [
      {
        "id": "virus_2",
        "name": "Virus! 2 Evolution",
        "sleeves": [
          {
            "size": "56×87 mm",
            "format": "USA Estándar",
            "qty": 33
          }
        ]
      },
      {
        "id": "virus_halloween",
        "name": "Halloween",
        "sleeves": [
          {
            "size": "56×87 mm",
            "format": "USA Estándar",
            "qty": 16
          }
        ]
      }
    ]
  },
  "odin": {
    "edition": "Escalada · Menos gana",
    "quick": [
      {
        "k": "Por ronda",
        "v": "9 cartas"
      },
      {
        "k": "Jugada",
        "v": "Mismo n.º o +1"
      },
      {
        "k": "Fin partida",
        "v": "Al llegar a 15 pts"
      },
      {
        "k": "Ganador",
        "v": "Menos puntos"
      }
    ],
    "setup": [
      "**Mazo:** 54 cartas (6 colores numerados del **1 al 9**).",
      "**Mano:** reparte **9 cartas** a cada jugador al inicio de cada ronda."
    ],
    "turn": [
      "**Jugar cartas (o Pasar):** juega **1 carta** o un **combo** (todas del **mismo color** O todas del **mismo número**) ordenando los dígitos de mayor a menor para formar un número (por ejemplo, 7 y 3 = **73**).",
      "**Requisitos para superar la mesa:** debes jugar la **misma cantidad de cartas** o **1 carta más** que la jugada actual, y tu número formado debe ser **estrictamente mayor**.",
      "**Robar 1 carta de la mesa:** inmediatamente después de jugar, **tomas 1 carta** de la jugada anterior a tu mano y descartas el resto. *(Si al jugar vacías tu mano, NO robas y ganas la ronda).* ",
      "**Pasar:** si pasas, NO quedas eliminado de la baza; si sigue activa cuando te vuelva el turno puedes volver a jugar. Si todos los demás pasan, se limpia la mesa y el último que jugó abre baza nueva."
    ],
    "scoringTitle": "Ejemplos de Jugadas y Puntos",
    "scoring": [
      {
        "k": "1 carta (por ejemplo, 8)",
        "v": "9 o 2 cartas",
        "note": "Cualquier combo de 2 cartas (por ejemplo, 21) vence a una sola carta"
      },
      {
        "k": "2 cartas (por ejemplo, 54)",
        "v": "55+ o 3 cartas",
        "note": "Mismo color (por ejemplo, 7 y 2 rojos = 72) o mismo n.º (6 y 6 = 66)"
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
    "tiebreak": "Menor cantidad de puntos en la última ronda (o victoria compartida).",
    "scoringTab": "Puntos",
    "sleeves": [
      {
        "size": "56×87 mm",
        "format": "USA Estándar",
        "qty": 54,
        "note": "Cartas 1–9"
      }
    ]
  },
  "got_five": {
    "edition": "Blue Orange · 2–4 jug",
    "quick": [
      {
        "k": "Reserva",
        "v": "60 fichas (1–60)"
      },
      {
        "k": "Atril ciego",
        "v": "5 fichas ocultas"
      },
      {
        "k": "Pistas inicio",
        "v": "5 boca arriba"
      },
      {
        "k": "Victoria",
        "v": "Cantar ¡GOT FIVE!"
      }
    ],
    "setup": [
      "**Pantallas y hojas:** cada jugador coge **1 pantalla**, **1 tablero borrable** (que muestra las 60 fichas con color, número y 1–3 puntos) y **1 rotulador**, ocultos tras su pantalla.",
      "**Atril ciego (5 fichas):** baraja las **60 fichas** (1–60 en 5 colores) boca abajo en el centro. Sin mirar sus números, roba **1 ficha de cada color** y colócalas mirando hacia tus rivales. Un rival las ordena en tu atril **de menor a mayor** siguiendo la flecha.",
      "**Pistas iniciales:** voltea **5 fichas** boca arriba junto a la reserva. Antes del primer turno, todos tachan en su hoja los números visibles en los atriles rivales y en las 5 fichas del centro."
    ],
    "turn": [
      "**Opción 1 — Revelar 1 ficha:** roba 1 ficha boca abajo del color que elijas de la reserva, anuncia su número en voz alta y déjala boca arriba en el centro visible para todos.",
      "**Opción 2 — Categorizar:** elige una ficha visible del centro y pídele a un vecino que la coloque en una de las **6 muescas** de tu atril para indicarte **entre qué dos fichas tuyas** encaja por orden numérico.",
      "**Opción 3 — Comparar puntos:** coloca una ficha visible frente a **1 de tus 5 fichas** (no hace falta que sea del mismo color) y pregunta a tu vecino si tienen la **misma cantidad de puntos (1, 2 o 3)**. Solo responde «Sí» o «No» *(si dice «No», gírala en diagonal para recordarlo)*."
    ],
    "scoringTitle": "Reglas de Deducción y Resolución",
    "scoring": [
      {
        "k": "Prohibición absoluta",
        "v": "No mirar tu atril",
        "note": "Nunca puedes ver tus propios números ni leer en voz alta los de los rivales"
      },
      {
        "k": "Orden del atril",
        "v": "Ascendente (→)",
        "note": "Menor a la izquierda, mayor a la derecha; cada color aparece exactamente 1 vez"
      },
      {
        "k": "Declarar «¡GOT FIVE!»",
        "v": "En cualquier momento",
        "note": "Incluso fuera de tu turno; recitas tus 5 números en orden ascendente"
      },
      {
        "k": "Un único intento",
        "v": "Acierto = Victoria",
        "note": "Si aciertas los 5 ganas al instante; si fallas aunque sea uno, quedas eliminado"
      }
    ],
    "faq": [
      {
        "q": "¿Puedo gritar «¡GOT FIVE!» durante el turno de otro jugador?",
        "a": "**Sí.** En cuanto creas tener deducidos tus 5 números exactos, puedes anunciarlo en cualquier momento sin esperar tu turno."
      },
      {
        "q": "¿Las fichas usadas para Categorizar o Comparar se quedan visibles para todos?",
        "a": "**Sí.** Permanecen boca arriba frente a tu atril hasta el final de la partida, así que todos ven las pistas que vas obteniendo."
      },
      {
        "q": "¿Puedo usar una misma ficha para hacer varias preguntas?",
        "a": "Cada ficha del centro que colocas en tu zona de pistas queda asignada allí; para nuevas preguntas usas otra ficha disponible del centro."
      }
    ],
    "end": "Gana al instante el primer jugador que grite **«¡GOT FIVE!»** y acierte sus **5 números en orden ascendente** (o el último jugador en pie si los demás fallan).",
    "tiebreak": "No existe empate: gana quien cante primero la secuencia correcta.",
    "scoringTab": "Deducción",
    "sleeves": []
  },
  "the_mind": {
    "edition": "Cooperativo en silencio",
    "quick": [
      {
        "k": "Mazo",
        "v": "Cartas del 1 al 100"
      },
      {
        "k": "Niveles",
        "v": "8 a 12 (ver tabla)"
      },
      {
        "k": "Shuriken",
        "v": "1 al inicio"
      },
      {
        "k": "Regla de oro",
        "v": "Silencio absoluto"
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
    "tiebreak": "Cooperativo puro: gana o pierde todo el equipo junto.",
    "setupTable": {
      "headers": [
        "Jugadores",
        "Vidas inicio",
        "Shurikens",
        "Nivel final"
      ],
      "rows": [
        [
          "2p",
          "2 Vidas",
          "1",
          "Nivel 12"
        ],
        [
          "3p",
          "3 Vidas",
          "1",
          "Nivel 10"
        ],
        [
          "4p",
          "4 Vidas",
          "1",
          "Nivel 8"
        ]
      ]
    },
    "scoringTab": "Niveles",
    "sleeves": [
      {
        "size": "56×87 mm",
        "format": "USA Estándar",
        "qty": 120,
        "note": "1–100 + niveles/vidas"
      }
    ]
  },
  "pandemic": {
    "edition": "Cooperativo · 4 enfermedades",
    "quick": [
      {
        "k": "Acciones",
        "v": "4 por turno"
      },
      {
        "k": "Reparto",
        "v": "2 a 4 (ver tabla)"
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
      {
        "text": "**Hasta 4 acciones (puedes repetir):**",
        "options": [
          {
            "tag": "A",
            "text": "**Moverte:** Coche/Ferry (adyacente), Vuelo directo (descarta destino), Vuelo chárter (descarta origen) o Puente aéreo (entre Centros)."
          },
          {
            "tag": "B",
            "text": "**Construir Centro:** descarta la carta de tu ciudad actual."
          },
          {
            "tag": "C",
            "text": "**Tratar enfermedad:** quita 1 cubo de tu ciudad *(o todos los de ese color si ya hay cura)*."
          },
          {
            "tag": "D",
            "text": "**Compartir conocimiento:** da o recibe la carta de la ciudad en la que ambos estáis."
          },
          {
            "tag": "E",
            "text": "**Descubrir cura:** descarta 5 cartas del mismo color en un Centro *(Científica solo 4)*."
          }
        ]
      },
      {
        "text": "**Robar 2 cartas de Jugador** *(si sale **Epidemia**, resuélvela en orden y descarta si pasas de 7 cartas)*:",
        "options": [
          {
            "tag": "1",
            "text": "**Aumentar:** sube el marcador de velocidad de Infección."
          },
          {
            "tag": "2",
            "text": "**Infectar:** roba la carta de **abajo** del mazo de Infección y pon **3 cubos**."
          },
          {
            "tag": "3",
            "text": "**Intensificar:** baraja el descarte de Infección y ponlo **encima** del mazo."
          }
        ]
      },
      "**Infectar ciudades:** roba tantas cartas de Infección como marque la velocidad actual y coloca **1 cubo** en cada ciudad."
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
    "tiebreak": "Cooperativo puro: gana o pierde todo el equipo.",
    "setupTable": {
      "headers": [
        "Jugadores",
        "Cartas inicio",
        "Dificultad (Epidemias)"
      ],
      "rows": [
        [
          "2p",
          "4 cartas",
          "Intro: 4 Epidemias"
        ],
        [
          "3p",
          "3 cartas",
          "Normal: 5 Epidemias"
        ],
        [
          "4p",
          "2 cartas",
          "Heroico: 6 Epidemias"
        ]
      ]
    },
    "scoringTab": "Brotes",
    "sleeves": [
      {
        "size": "63.5×88 mm",
        "format": "Estándar",
        "qty": 114,
        "note": "Jugador, Infección y Roles"
      }
    ],
    "sleeveExpansions": [
      {
        "id": "on_the_brink",
        "name": "Al Límite",
        "sleeves": [
          {
            "size": "63.5×88 mm",
            "format": "Estándar",
            "qty": 44
          }
        ]
      },
      {
        "id": "in_the_lab",
        "name": "En el Laboratorio",
        "sleeves": [
          {
            "size": "63.5×88 mm",
            "format": "Estándar",
            "qty": 32
          }
        ]
      }
    ]
  },
  "sky_team": {
    "edition": "Cooperativo a 2 · 7 rondas",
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
        "k": "Hablar",
        "v": "Antes de tirar"
      },
      {
        "k": "Frenada",
        "v": "Motores ≤ Frenos"
      }
    ],
    "setup": [
      "**Escenario:** coloca la tira de **Aproximación** del aeropuerto elegido (Verde / Amarillo / Rojo / Negro) con los aviones en cada casilla, y la **Altitud** en **6000 pies**.",
      "**Panel de cabina:** Flaps y Tren en posición inicial (naranja y azul en sus casillas base), Frenos en **0**, 1 ficha de Relanzar y los 3 huecos de Café vacíos."
    ],
    "turn": [
      "**Planificar y tirar:** hablad libremente **antes** de tirar los dados. En cuanto tiréis vuestros 4 dados tras la pantalla, **silencio total** hasta final de ronda.",
      "**Colocar 1 dado por turno:** empieza quien indique el color de la casilla actual de Altitud (azul = Piloto, naranja = Copiloto). Alternad hasta colocar los 8 dados.",
      {
        "text": "**Obligatorios cada ronda (ambos ponen 1 dado):**",
        "options": [
          {
            "tag": "•",
            "text": "**Eje:** el avión inclina por la diferencia de dados *(llegar a **3 = accidente**)*."
          },
          {
            "tag": "•",
            "text": "**Motores:** la suma avanza **0 / 1 / 2 casillas** respecto a los marcadores azul y naranja *(chocar con avión o pasarse = accidente)*."
          }
        ]
      },
      {
        "text": "**Resto de sistemas de cabina:**",
        "options": [
          {
            "tag": "•",
            "text": "**Radio:** retira 1 avión situado a la distancia del valor del dado."
          },
          {
            "tag": "•",
            "text": "**Tren (Piloto) y Flaps (Copiloto):** despliegan luces verdes y suben marcadores azul/naranja."
          },
          {
            "tag": "•",
            "text": "**Frenos (Piloto):** en orden **2 → 4 → 6** para preparar la frenada final."
          },
          {
            "tag": "•",
            "text": "**Café:** otorga 1 ficha para modificar ±1 cualquier dado futuro."
          }
        ]
      }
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
        "v": "Motores ≤ Frenos",
        "note": "La suma de los 2 dados de Motores debe ser MENOR O IGUAL que el marcador de Frenos (2, 4 o 6)"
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
    "tiebreak": "Cooperativo a 2: aterrizáis juntos o os estrelláis juntos.",
    "scoringTab": "Aterrizaje",
    "sleeves": []
  },
  "flip_7": {
    "edition": "Push your luck · 200 pts",
    "quick": [
      {
        "k": "Meta",
        "v": "200 puntos"
      },
      {
        "k": "Flip 7",
        "v": "7 n.º = +15 pts"
      },
      {
        "k": "Repetido",
        "v": "0 pts en la ronda"
      },
      {
        "k": "Carta ×2",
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
      {
        "text": "**Cartas de Acción (se resuelven al salir):**",
        "options": [
          {
            "tag": "•",
            "text": "**Congelar:** obliga a un jugador activo a plantarse ya y puntuar lo que tenga."
          },
          {
            "tag": "•",
            "text": "**Robar 3:** obliga a un jugador a robar 3 cartas seguidas."
          },
          {
            "tag": "•",
            "text": "**Segunda Oportunidad:** te salva de 1 repetido *(máximo 1 por jugador; si robas otra la regalas)*."
          }
        ]
      },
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
        "v": "+2 a +10 pts",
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
    "tiebreak": "Se juega 1 ronda extra de desempate entre los jugadores empatados en 1.º puesto.",
    "scoringTab": "Puntos",
    "sleeves": [
      {
        "size": "63.5×88 mm",
        "format": "Estándar",
        "qty": 94,
        "note": "Números, mod. y acciones"
      }
    ]
  },
  "sleeping_queens": {
    "edition": "Reinas Durmientes · 2–5 jug",
    "quick": [
      {
        "k": "Mano fija",
        "v": "5 cartas"
      },
      {
        "k": "Reinas mesa",
        "v": "12 boca abajo"
      },
      {
        "k": "Meta",
        "v": "4 o 5 Reinas"
      },
      {
        "k": "Defensas",
        "v": "Dragón y Varita"
      }
    ],
    "setup": [
      "**Centro:** coloca las **12 Reinas** boca abajo en el centro de la mesa.",
      "**Mano:** reparte **5 cartas** del mazo principal a cada jugador."
    ],
    "turn": [
      {
        "text": "**Jugar 1 carta de poder (elige una):**",
        "options": [
          {
            "tag": "A",
            "text": "**Rey:** despierta 1 Reina del centro."
          },
          {
            "tag": "B",
            "text": "**Caballero:** roba 1 Reina rival *(bloqueable con **Dragón**)*."
          },
          {
            "tag": "C",
            "text": "**Poción somnífera:** devuelve 1 Reina rival boca abajo al centro *(bloqueable con **Varita**)*."
          },
          {
            "tag": "D",
            "text": "**Bufón:** voltea la carta superior del mazo (si es poder te la quedas y repites turno; si es número, cuenta en sentido horario desde ti y ese jugador despierta 1 Reina)."
          }
        ]
      },
      {
        "text": "**O descartar números para renovar mano (elige una forma):**",
        "options": [
          {
            "tag": "A",
            "text": "**1 sola carta** cualquiera."
          },
          {
            "tag": "B",
            "text": "**2 números iguales** (pareja)."
          },
          {
            "tag": "C",
            "text": "**Suma exacta** de 3 o más cartas *(por ejemplo, 2 + 3 = 5 o 1 + 2 + 4 = 7)*."
          }
        ]
      },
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
    "tiebreak": "Mayor cantidad de Reinas; si persiste, victoria compartida.",
    "setupTable": {
      "headers": [
        "Jugadores",
        "Mano",
        "Meta Victoria"
      ],
      "rows": [
        [
          "2–3p",
          "5 cartas",
          "5 Reinas ó 50 pts"
        ],
        [
          "4–5p",
          "5 cartas",
          "4 Reinas ó 40 pts"
        ]
      ]
    },
    "scoringTab": "Reinas",
    "sleeves": [
      {
        "size": "56×87 mm",
        "format": "USA Estándar",
        "qty": 79,
        "note": "Reinas y mazo principal"
      }
    ]
  },
  "exploding_kittens": {
    "edition": "Party Pack · 2–10 jug",
    "quick": [
      {
        "k": "Mano inicial",
        "v": "7 + 1 Desactivación"
      },
      {
        "k": "Mazo",
        "v": "Según huellas"
      },
      {
        "k": "Bombas",
        "v": "Jugadores menos 1"
      },
      {
        "k": "Meta",
        "v": "Último en pie"
      }
    ],
    "setup": [
      "**Filtrar mazo (Party Pack):** retira los 9 Exploding Kittens y elige las cartas según la tabla (las de **huella** en la esquina son para grupos pequeños; sin huella para medianos; todas para 8–10p).",
      "**Mano inicial (8 cartas):** aparta todas las **Desactivaciones (Defuse)** y da **1 a cada jugador** (devuelve las sobrantes al mazo). Baraja y reparte **7 cartas** más a cada uno.",
      "**Insertar bombas:** mete **(N − 1) Exploding Kittens** en el mazo y baraja bien."
    ],
    "turn": [
      {
        "text": "**Jugar cartas (0, 1 o las que quieras antes de robar):**",
        "options": [
          {
            "tag": "•",
            "text": "**Pasar (Skip):** terminas tu turno sin robar carta."
          },
          {
            "tag": "•",
            "text": "**Ataque:** acabas sin robar y el siguiente juega **2 turnos** *(acumulables)*."
          },
          {
            "tag": "•",
            "text": "**Ver el Futuro / Barajar / Favor:** mira las 3 superiores, baraja el mazo o pide 1 carta a un rival."
          },
          {
            "tag": "•",
            "text": "**Combos de Gatos:** 2 iguales roban 1 al azar · 3 iguales piden carta exacta."
          }
        ]
      },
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
    "tiebreak": "No existe empate: siempre queda un único ganador.",
    "setupTable": {
      "headers": [
        "Jugadores",
        "Cartas a usar (Party Pack)",
        "Exploding Kittens"
      ],
      "rows": [
        [
          "2–3p",
          "Solo cartas CON huella (44)",
          "1–2 (N − 1)"
        ],
        [
          "4–7p",
          "Solo cartas SIN huella (69)",
          "3–6 (N − 1)"
        ],
        [
          "8–10p",
          "TODAS las cartas (113)",
          "7–9 (N − 1)"
        ]
      ]
    },
    "scoringTab": "Combos",
    "sleeves": [
      {
        "size": "63.5×88 mm",
        "format": "Estándar",
        "qty": 122,
        "note": "Party Pack"
      }
    ],
    "sleeveExpansions": [
      {
        "id": "imploding",
        "name": "Imploding Kittens",
        "sleeves": [
          {
            "size": "63.5×88 mm",
            "format": "Estándar",
            "qty": 20
          }
        ]
      },
      {
        "id": "streaking",
        "name": "Streaking Kittens",
        "sleeves": [
          {
            "size": "63.5×88 mm",
            "format": "Estándar",
            "qty": 15
          }
        ]
      },
      {
        "id": "barking",
        "name": "Barking Kittens",
        "sleeves": [
          {
            "size": "63.5×88 mm",
            "format": "Estándar",
            "qty": 20
          }
        ]
      },
      {
        "id": "zombie",
        "name": "Zombie Kittens",
        "sleeves": [
          {
            "size": "63.5×88 mm",
            "format": "Estándar",
            "qty": 61
          }
        ]
      }
    ]
  },
  "sushi_go": {
    "edition": "Draft · 3 rondas · 2–5 jug",
    "quick": [
      {
        "k": "Rondas",
        "v": "3 rondas"
      },
      {
        "k": "Mano",
        "v": "7 a 10 (ver tabla)"
      },
      {
        "k": "Paso",
        "v": "A la izquierda"
      },
      {
        "k": "Pudding",
        "v": "+6 o −6 al final"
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
    "tiebreak": "Quien tenga más cartas de Pudding.",
    "setupTable": {
      "headers": [
        "Jugadores",
        "Cartas / ronda",
        "Pudding mín."
      ],
      "rows": [
        [
          "2p",
          "10 cartas",
          "Sin −6 pts"
        ],
        [
          "3p",
          "9 cartas",
          "−6 pts"
        ],
        [
          "4p",
          "8 cartas",
          "−6 pts"
        ],
        [
          "5p",
          "7 cartas",
          "−6 pts"
        ]
      ]
    },
    "scoringTab": "Puntos",
    "sleeves": [
      {
        "size": "56×87 mm",
        "format": "USA Estándar",
        "qty": 108,
        "note": "Mazo completo"
      }
    ]
  },
  "propolis": {
    "edition": "Colmenas y polen · 1–4 jug",
    "quick": [
      {
        "k": "Abejas",
        "v": "12 por jugador"
      },
      {
        "k": "Recursos",
        "v": "Todos en «1»"
      },
      {
        "k": "Mercado",
        "v": "10 Estructuras"
      },
      {
        "k": "Fin",
        "v": "10 Estructuras"
      }
    ],
    "setupTable": {
      "headers": [
        "Jug.",
        "Filas Paisaje (×4)",
        "Palacios Reina"
      ],
      "rows": [
        [
          "1p (Solo)",
          "2 filas (8 cartas)",
          "5 cartas"
        ],
        [
          "2p",
          "2 filas (8 cartas)",
          "5 cartas"
        ],
        [
          "3p",
          "3 filas (12 cartas)",
          "5 cartas"
        ],
        [
          "4p",
          "4 filas (16 cartas)",
          "5 cartas"
        ]
      ]
    },
    "setup": [
      "**Tablero personal:** cada jugador toma **1 tablero**, **6 marcadores de recurso** (colocados en la casilla **«1»** de cada track, dorado en comodín), **12 Abejas obreras** y **1 Estructura Inicial** al azar (quien tenga el número más bajo empieza).",
      "**Mercado y Pradera:** despliega **10 cartas de Estructura** boca arriba, coloca los **Palacios de la Reina** encima y prepara las **filas de 4 cartas de Paisaje** según la tabla."
    ],
    "turn": [
      "**Desplegar abejas:** coloca las abejas que quieras (de pie) en huecos de **1 única carta de Paisaje vacía** y cobra cada recompensa (subir recurso, recuperar abeja de la reserva central o intercambiar 1 recurso por otro no comodín). *Si ocupas la última carta vacía de esa fila, ganas además **+1 comodín** y se resuelve la mayoría de la fila.*",
      "**Fortificar abejas:** tumba de lado hasta **2 abejas tuyas** ya desplegadas en la pradera para **volver a cobrar** sus espacios y **duplicar su fuerza** en mayorías.",
      "**Recoger abejas:** devuelve a tu reserva personal las abejas que quieras desde cualquier carta de Paisaje.",
      "**Construir Estructura:** paga el coste (usando recursos permanentes de tus estructuras como descuento + tus tracks + abejas a la reserva central), añade la carta a tu colmena, cobra su bono marrón y repón el hueco del mercado a 10 cartas.",
      "**Construir Palacio de la Reina (máximo 1 por partida):** cumple el requisito de **recursos permanentes** de tus estructuras y paga el coste de abejas (otorga puntos finales y un estandarte de Gremio comodín)."
    ],
    "scoringTitle": "Mayorías y Puntuación Final",
    "scoring": [
      {
        "k": "Resolver fila llena",
        "v": "Mayoría (tumb. ×2)",
        "note": "El ganador retira sus abejas (las tumbadas valen ×2), se descarta el paisaje más a la derecha y entra uno nuevo a la izquierda"
      },
      {
        "k": "Estructuras construidas",
        "v": "VP + Gremios",
        "note": "Puntos base + combos por estandartes de Gremio (A, B, C, D)"
      },
      {
        "k": "Palacio de la Reina",
        "v": "VP + Comodín",
        "note": "Su estandarte comodín cuenta como cualquier letra de Gremio al puntuar"
      },
      {
        "k": "Disparo de final",
        "v": "10 Estructuras",
        "note": "Incluye tu Estructura Inicial y tu Palacio de la Reina; se igualan turnos"
      }
    ],
    "faq": [
      {
        "q": "¿Puedo desplegar abejas en una carta de Paisaje que ya tiene abejas?",
        "a": "**No.** Solo puedes desplegar en una carta de Paisaje completamente vacía (las abejas ya puestas pueden fortalecerse con la acción *Fortificar*)."
      },
      {
        "q": "¿Los recursos permanentes de mis Estructuras se gastan al construir?",
        "a": "**No.** Funcionan como descuentos reutilizables (cada recurso permanente se puede aplicar una vez por compra), y para el Palacio de la Reina cuentan exclusivamente esos recursos permanentes."
      },
      {
        "q": "¿Qué ocurre con las abejas de quienes NO ganan la mayoría en una fila llena?",
        "a": "Se quedan sobre sus cartas de Paisaje (pueden seguir puntuando mayorías futuras o recogerse luego)."
      }
    ],
    "end": "Al alcanzar cualquier jugador **10 cartas de Estructura** en su colmena (incluyendo inicial y Palacio), se completa la ronda para que todos jueguen el mismo número de turnos.",
    "tiebreak": "Más recursos sobrantes en tu tablero personal > más recursos comodín (dorados) sobrantes > victoria compartida.",
    "scoringTab": "Mayorías",
    "sleeves": [
      {
        "size": "63.5×88 mm",
        "format": "Estándar",
        "qty": 125,
        "note": "Estructuras, paisajes y palacios"
      }
    ]
  },
  "claim": {
    "edition": "Bazas en 2 fases · 2 jug",
    "quick": [
      {
        "k": "Estructura",
        "v": "2 fases · 13 bazas"
      },
      {
        "k": "Mazo",
        "v": "52 cartas · 5 palos"
      },
      {
        "k": "Victoria",
        "v": "3 de 5 facciones"
      },
      {
        "k": "Empate palo",
        "v": "Carta más alta"
      }
    ],
    "setup": [
      "**Mazo (52 cartas en 5 facciones):** Goblins (0–9, con **cinco 0**), Enanos (0–9), No-Muertos (0–9), Doppelgängers (0–9) y Caballeros (2–9).",
      "**Fase 1:** reparte **13 cartas** a cada jugador y deja las 26 restantes boca abajo en el centro como mazo de reclutamiento."
    ],
    "turn": [
      "**FASE 1 — Reclutar seguidores (13 bazas):** voltea la carta superior del mazo central. Jugad 1 baza siguiendo la facción con la que se abrió: el **ganador** añade la carta revelada boca abajo a su mazo de Fase 2, el **perdedor** roba a ciegas la siguiente carta del mazo y el ganador abre la siguiente baza.",
      "**FASE 2 — Ganar votos (13 bazas):** coged vuestras 13 cartas reclutadas de Fase 1. Jugad 13 bazas siguiendo facción: el **ganador** guarda **ambas cartas** en su pila de puntuación *(salvo los Enanos, que van al perdedor)* y abre la siguiente baza.",
      "**Conteo final por facción:** separa tu pila de puntuación por facción (recuerda sumar los No-Muertos ganados en Fase 1). Quien tenga más cartas de una facción gana su voto."
    ],
    "scoringTitle": "Poderes de las 5 Facciones",
    "scoring": [
      {
        "k": "Goblins (0–9 · cinco 0)",
        "v": "Sin poder",
        "note": "Solo compiten por número; hay cinco cartas de valor 0 en el mazo"
      },
      {
        "k": "Caballeros (2–9)",
        "v": "Ganan a Goblins",
        "note": "Si tu rival abre la baza con un Goblin y tú respondes con un Caballero (al no tener Goblins), ganas la baza automáticamente aunque no hayas seguido facción"
      },
      {
        "k": "Doppelgängers (0–9)",
        "v": "Comodín de palo",
        "note": "Puedes jugarlos sobre cualquier facción (aunque tengas cartas de esa facción) y compiten por número; si abres la baza con uno, se sigue Doppelgänger"
      },
      {
        "k": "No-Muertos (0–9)",
        "v": "Puntúan en Fase 1",
        "note": "Todos los No-Muertos jugados durante una baza en Fase 1 van directo a la pila de puntuación final del ganador de esa baza"
      },
      {
        "k": "Enanos (0–9)",
        "v": "Al perdedor en F2",
        "note": "En Fase 2, cualquier Enano jugado en la baza va a la pila de puntuación del PERDEDOR de esa baza (en Fase 1 no tienen efecto)"
      }
    ],
    "faq": [
      {
        "q": "¿Si mi rival abre con un Goblin y yo SÍ tengo Goblins, puedo lanzar un Caballero igualmente?",
        "a": "**No.** Sigues estando obligado a jugar **Goblin** (o un Doppelgänger). El poder del Caballero solo entra en juego cuando no tienes Goblins y decides responder con un Caballero en lugar de descartar otra facción."
      },
      {
        "q": "¿Y si yo abro la baza con un Caballero y mi rival responde con un Goblin?",
        "a": "Gana igualmente el **Caballero** (tanto por ser la facción inicial como por su poder contra Goblins)."
      },
      {
        "q": "¿Puedo jugar un Doppelgänger aunque tenga cartas de la facción inicial?",
        "a": "**Sí.** Los Doppelgängers siempre son válidos para responder a cualquier facción, pero si los dos jugáis el mismo número gana quien abrió la baza."
      },
      {
        "q": "¿Qué pasa si empatamos en cantidad de cartas dentro de una facción?",
        "a": "Gana el voto de esa facción quien tenga la **carta con el número más alto** de esa facción en su pila."
      }
    ],
    "end": "Al terminar las 13 bazas de la Fase 2, gana quien controle al menos **3 de las 5 facciones**.",
    "tiebreak": "En cada facción empatada en cantidad, decide la carta más alta de esa facción.",
    "scoringTab": "Facciones",
    "sleeves": [
      {
        "size": "63.5×88 mm",
        "format": "Estándar",
        "qty": 52,
        "note": "5 facciones"
      }
    ],
    "sleeveExpansions": [
      {
        "id": "claim_2",
        "name": "Claim 2",
        "sleeves": [
          {
            "size": "63.5×88 mm",
            "format": "Estándar",
            "qty": 52
          }
        ]
      },
      {
        "id": "ref_mag",
        "name": "Refuerzos: Magia",
        "sleeves": [
          {
            "size": "63.5×88 mm",
            "format": "Estándar",
            "qty": 45
          }
        ]
      },
      {
        "id": "ref_mer",
        "name": "Refuerzos: Mercen.",
        "sleeves": [
          {
            "size": "63.5×88 mm",
            "format": "Estándar",
            "qty": 45
          }
        ]
      }
    ]
  },
  "the_crew": {
    "edition": "Bazas cooperativas · 2–5 jug",
    "quick": [
      {
        "k": "Mazo",
        "v": "40 cartas"
      },
      {
        "k": "Triunfo",
        "v": "4 Cohetes (1–4)"
      },
      {
        "k": "Comandante",
        "v": "Quien tenga Cohete 4"
      },
      {
        "k": "Radio",
        "v": "1 pista por misión"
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
        "v": "Todas las tareas",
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
    "tiebreak": "Cooperativo: todo el equipo supera o repite la misión.",
    "setupTable": {
      "headers": [
        "Jugadores",
        "Reparto (40 cartas)",
        "Nota"
      ],
      "rows": [
        [
          "2p (JARVIS)",
          "13 cada uno + 14",
          "JARVIS: 7 boca abajo + 7 boca arriba"
        ],
        [
          "3p",
          "13 / 13 / 14 cartas",
          "Quien tenga Cohete 4 es Comandante"
        ],
        [
          "4p",
          "10 cartas",
          "Reparto exacto (40 cartas)"
        ],
        [
          "5p",
          "8 cartas",
          "Reparto exacto (40 cartas)"
        ]
      ]
    },
    "scoringTab": "Misiones",
    "sleeves": [
      {
        "size": "56×87 mm",
        "format": "USA Estándar",
        "qty": 96,
        "note": "Juego + tareas"
      }
    ]
  },
  "traitors_on_board": {
    "edition": "Roles ocultos · 3–8 jug",
    "quick": [
      {
        "k": "Mano fija",
        "v": "3 cartas"
      },
      {
        "k": "Botín",
        "v": "42 cartas (+1, 0, −2)"
      },
      {
        "k": "Planchas",
        "v": "3 = por la borda"
      },
      {
        "k": "Meta Cofre",
        "v": "5 a 12 (ver tabla)"
      }
    ],
    "setupTable": {
      "headers": [
        "Jug.",
        "Piratas",
        "Amot.",
        "Planchas",
        "Meta Cofre"
      ],
      "rows": [
        [
          "3p",
          "2",
          "1",
          "12",
          "5"
        ],
        [
          "4p",
          "3",
          "1",
          "14",
          "8"
        ],
        [
          "5p",
          "4",
          "1",
          "16",
          "11"
        ],
        [
          "6p",
          "4",
          "2",
          "18",
          "6"
        ],
        [
          "7p",
          "5",
          "2",
          "20",
          "9"
        ],
        [
          "8p",
          "6",
          "2",
          "22",
          "12"
        ]
      ]
    },
    "setup": [
      "**Roles y Planchas:** prepara solo las cartas de Rol y Plancha indicadas en la tabla (devuelve el resto a la caja). Reparte **1 rol boca abajo** a cada jugador en secreto.",
      "**Mazo y mano inicial:** baraja juntas las **42 cartas de Botín** (20 de `+1`, 10 de `0` y 12 de `−2`) con las cartas de Acción y reparte **3 cartas** a cada jugador.",
      "**Mesa:** deja espacio para el **Cofre** junto al mazo de robo y una pila de descarte aparte. Empieza el jugador más hablador."
    ],
    "turn": [
      {
        "text": "**Elige 1 única acción en tu turno:**",
        "options": [
          {
            "tag": "A",
            "text": "**Meter Botín al Cofre:** coloca 1 carta de Botín boca abajo en el Cofre y anuncia su valor *(¡puedes mentir!; prohibido meter cartas de Acción)*."
          },
          {
            "tag": "B",
            "text": "**Jugar 1 carta de Acción:** revélala, resuelve su efecto y descártala boca abajo."
          }
        ]
      },
      "**Reponer mano:** al final de tu turno roba hasta volver a tener **3 cartas** en la mano *(excepto si jugaste «Captura milagrosa»)*. ",
      "**Abrir el Cofre (solo Piratas):** al **inicio de su turno**, un Pirata puede anunciar que el Cofre ya alcanzó la meta; se revela y suma todo el contenido."
    ],
    "scoringTitle": "Cartas de Acción y Condiciones de Victoria",
    "scoring": [
      {
        "k": "Plancha (22 c.)",
        "v": "3 = eliminado",
        "note": "La pones frente a un jugador; con 3 revela su rol y sale del barco (puede seguir opinando)"
      },
      {
        "k": "Catalejo / Spyglass (3 c.)",
        "v": "Mira 3 del Cofre",
        "note": "Toma las 3 superiores del Cofre, barájalas, míralas en secreto y devuélvelas en el orden que quieras"
      },
      {
        "k": "Hasta nunca (3 c.)",
        "v": "Descarta 2 Cofre",
        "note": "Retira boca abajo las 2 cartas superiores del Cofre sin mirarlas"
      },
      {
        "k": "Vacía tus bolsillos (3 c.)",
        "v": "Renueva mano",
        "note": "Elige a un jugador: descarta toda su mano sin mostrarla y roba 3 cartas"
      },
      {
        "k": "Captura milagrosa (3 c.)",
        "v": "Roba 3, dev. 2",
        "note": "Roba 3 cartas a tu mano y devuelve 2 encima del mazo en el orden que elijas (no robas al final)"
      },
      {
        "k": "Victoria Piratas",
        "v": "Cofre ≥ Meta",
        "note": "Si abren el Cofre y llega a la meta, o si arrojan a todos los Amotinados por la borda"
      },
      {
        "k": "Victoria Amotinados",
        "v": "Sabotaje o Mazo",
        "note": "Si el Cofre no llega a la meta, si igualan a los Piratas a bordo o si se agota el mazo"
      }
    ],
    "faq": [
      {
        "q": "¿Por qué en 6 jugadores la meta del Cofre baja de 11 a 6?",
        "a": "Porque a partir de 6 jugadores entran **2 Amotinados** en lugar de 1; al haber el doble de sabotaje, el objetivo baja para equilibrar la partida."
      },
      {
        "q": "¿Puede un Amotinado declarar que se abre el Cofre para forzar la derrota pirata?",
        "a": "**No.** Está prohibido: **solo un Pirata** puede declarar la apertura del Cofre al inicio de su turno."
      },
      {
        "q": "¿Cómo anoto el resultado en Ludoteca?",
        "a": "Al ser victoria por bandos, marca con el trofeo a **todos los miembros del bando ganador** al guardar la partida."
      }
    ],
    "end": "Termina al instante si un Pirata abre el Cofre, si caen todos los Amotinados, si hay tantos Amotinados como Piratas vivos, o si se agota el mazo de robo.",
    "tiebreak": "No existe empate: siempre gana el bando completo de Piratas o el de Amotinados.",
    "scoringTab": "Acciones",
    "sleeves": [
      {
        "size": "63.5×88 mm",
        "format": "Estándar",
        "qty": 86,
        "note": "Botín, acciones y roles"
      }
    ]
  },
  "ext_uno_flip": {
    "edition": "Doble cara · Claro y Oscuro",
    "quick": [
      {
        "k": "Mano inicial",
        "v": "7 cartas (Claro)"
      },
      {
        "k": "Carta FLIP",
        "v": "Voltea todo"
      },
      {
        "k": "Lado Oscuro",
        "v": "Roba 5 y Salta"
      },
      {
        "k": "Aviso",
        "v": "Cantar «¡UNO!»"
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
    "tiebreak": "Al jugar por rondas, menor cantidad de cartas en mano si se acorta la partida.",
    "scoringTab": "Cartas",
    "sleeves": [
      {
        "size": "56×87 mm",
        "format": "USA Estándar",
        "qty": 112,
        "note": "Doble cara"
      }
    ]
  },
  "ext_demo_crazy": {
    "edition": "GDM Games · Leyes y votos",
    "quick": [
      {
        "k": "Jugadores",
        "v": "4 a 10 personas"
      },
      {
        "k": "Mecánica",
        "v": "Debate y votación"
      },
      {
        "k": "Pactos",
        "v": "No vinculantes"
      },
      {
        "k": "Leyes",
        "v": "Se acumulan"
      }
    ],
    "setup": [
      "**Hemiciclo y partidos:** cada jugador recibe su identidad/partido político, sus fichas/cartas de **voto y negociación** y el mazo de **Propuestas de Ley** en el centro.",
      "**Leyes vigentes:** reserva un espacio visible para ir acumulando las leyes aprobadas durante la legislatura."
    ],
    "turn": [
      "**Proponer y debatir:** el jugador activo presenta una propuesta de ley o moción ante el hemiciclo y abre una breve ronda de **negociación, pactos y faroleo**.",
      "**Votación simultánea:** todos revelan su voto (a favor, en contra o abstención/veto según cartas en mano) para aprobar o tumbar la ley.",
      "**Aplicar efectos:** si la ley se aprueba entra en vigor de inmediato, otorgando puntos/influencia o imponiendo nuevas reglas activas a la mesa."
    ],
    "scoringTitle": "Claves de Legislatura",
    "scoring": [
      {
        "k": "Pactos y traiciones",
        "v": "No vinculantes",
        "note": "Puedes prometer tu voto en el debate y cambiarlo al votar"
      },
      {
        "k": "Leyes activas",
        "v": "Se acumulan",
        "note": "Si una nueva ley contradice a otra anterior, manda la más reciente"
      },
      {
        "k": "Apuntes de tu edición",
        "v": "Botón «+ Casa»",
        "note": "Usa «+ Casa» arriba para anotar tu reparto de votos o variantes favoritas"
      }
    ],
    "faq": [
      {
        "q": "¿Los acuerdos verbales durante el debate obligan a cumplirlos?",
        "a": "**No**, el faroleo y las alianzas temporales son parte esencial del hemiciclo."
      },
      {
        "q": "¿Cómo se resuelven empates en una votación?",
        "a": "Salvo carta especial de desempate o voto de calidad del Presidente/jugador activo, una propuesta empatada **no se aprueba**."
      }
    ],
    "end": "Al finalizar la última ronda de la legislatura o alcanzarse el objetivo de influencia/escaños. Gana quien sume más puntos.",
    "tiebreak": "Quien haya sacado adelante más propuestas propias durante la partida.",
    "scoringTab": "Leyes",
    "sleeves": [
      {
        "size": "63.5×88 mm",
        "format": "Estándar",
        "qty": 110,
        "note": "Leyes y votos"
      }
    ]
  },
  "ext_monopoly_cheaters": {
    "edition": "Edición Tramposos · 2–6 jug",
    "quick": [
      {
        "k": "Dinero inicio",
        "v": "$1 500 por jugador"
      },
      {
        "k": "Trampas",
        "v": "5 cartas visibles"
      },
      {
        "k": "Falsa acus.",
        "v": "Multa de $100"
      },
      {
        "k": "Banquero",
        "v": "Rota cada turno"
      }
    ],
    "setup": [
      "**Dinero inicial ($1 500 por jugador):** entrega a cada jugador **2×500, 4×100, 1×50, 1×20 y 3×10** (deben mantenerse visibles en pilas separadas frente a ti, nunca apilados juntos).",
      "**Trampas y hotel gratis:** coloca **5 cartas de Trampa** boca arriba en el centro, pon **1 hotel gratis** en la propiedad azul celeste marcada y entrega la bandeja del Banco al jugador inicial (rotará cada turno)."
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
        "a": "Si el acusado demuestra su inocencia, quien lo acusó en falso debe pagarle **$100** de multa."
      }
    ],
    "end": "Cuando todas las propiedades han sido compradas y todos vuelven a pasar por la Salida (o bancarrota). Gana quien tenga más riqueza total (dinero + propiedades).",
    "tiebreak": "Mayor cantidad de dinero en efectivo.",
    "scoringTab": "Trampas",
    "sleeves": [
      {
        "size": "56×87 mm",
        "format": "USA Estándar",
        "qty": 55,
        "note": "Trampas y propiedades"
      }
    ]
  },
  "take_time": {
    "edition": "Campaña cooperativa · 40 relojes",
    "quick": [
      {
        "k": "Campaña",
        "v": "10 cap. · 40 relojes"
      },
      {
        "k": "Mazo",
        "v": "24 cartas (Sol/Luna)"
      },
      {
        "k": "En mesa",
        "v": "12 cartas por reloj"
      },
      {
        "k": "Regla de oro",
        "v": "Silencio al mirar"
      }
    ],
    "setup": [
      "**Elegir Reloj:** coloca el siguiente **Reloj** de la campaña en el centro (4 relojes por capítulo, dificultad progresiva).",
      "**Reparto:** baraja las **24 cartas** (1–12 Sol y 1–12 Luna) y reparte **12 en total** entre el equipo **boca abajo** (sin mirarlas todavía)."
    ],
    "turn": [
      "**Debate previo (con cartas boca abajo):** leed las reglas y condiciones especiales del Reloj y acordad vuestra estrategia **antes** de mirar las manos.",
      "**Silencio absoluto:** en cuanto alguien mire sus cartas queda prohibido hablar, señalar o hacer gestos hasta terminar el Reloj.",
      "**Colocar las 12 cartas:** sin orden de turno fijo, id colocando vuestras cartas en los **6 segmentos** del reloj. La mayoría se colocan **boca abajo**, respetando el límite de cartas boca arriba permitido según el número de jugadores y las restricciones del Reloj.",
      "**Resolución horaria:** al colocar la 12.ª carta, revelad los 6 segmentos en sentido horario desde el inicio y comprobad que se cumplen todas las condiciones."
    ],
    "scoringTitle": "Condiciones para Superar un Reloj",
    "scoring": [
      {
        "k": "Orden creciente",
        "v": "Seg. 1 ≤ … ≤ 6",
        "note": "La suma de cada segmento debe ser igual o mayor que la del anterior en orden horario"
      },
      {
        "k": "Tope de 24 (si aplica)",
        "v": "≤ 24 (salvo ∞)",
        "note": "Ningún segmento puede superar 24 puntos, SALVO si el Reloj o el segmento incluye el símbolo de infinito (∞), que elimina ese límite"
      },
      {
        "k": "Reglas del Reloj",
        "v": "Todas activas",
        "note": "Deben cumplirse los símbolos, restricciones Sol/Luna y condiciones propias del escenario"
      }
    ],
    "faq": [
      {
        "q": "¿El límite de 24 puntos por segmento aplica en todos los relojes?",
        "a": "**No.** El tope de 24 solo aplica cuando **no** hay símbolo de infinito (**∞**). Cuando aparece **∞**, ese límite desaparece y la suma puede superar 24 sin problema."
      },
      {
        "q": "¿Podemos hablar si olvidamos una regla del Reloj a mitad de la ronda?",
        "a": "Solo para aclarar una **regla impresa** del Reloj de forma neutra, nunca para insinuar valores, palos o dónde debería jugar otro compañero."
      },
      {
        "q": "¿Qué ocurre si dos segmentos consecutivos suman exactamente lo mismo?",
        "a": "Salvo que el Reloj exija orden estricto, una suma igual o superior mantiene la progresión válida mientras cumpla el tope de **24** (si no hay símbolo **∞**)."
      }
    ],
    "end": "Al revelar el 6.º segmento: si todos los tramos respetan la progresión creciente, cumplen el tope de **24** (salvo símbolo **∞**) y el resto de reglas del Reloj, avanzáis al siguiente; si falla cualquiera, repetís el intento.",
    "tiebreak": "Cooperativo puro: el equipo supera o repite el Reloj junto.",
    "setupTable": {
      "headers": [
        "Jugadores",
        "Cartas por mano",
        "Total colocadas"
      ],
      "rows": [
        [
          "2p",
          "6 cartas",
          "12 cartas (6 segmentos)"
        ],
        [
          "3p",
          "4 cartas",
          "12 cartas (6 segmentos)"
        ],
        [
          "4p",
          "3 cartas",
          "12 cartas (6 segmentos)"
        ]
      ]
    },
    "scoringTab": "Relojes",
    "sleeves": [
      {
        "size": "63.5×88 mm",
        "format": "Estándar",
        "qty": 24,
        "note": "Cartas Sol y Luna"
      }
    ]
  },
  "flamecraft": {
    "edition": "Dragones Artesanos · 1–5 jug",
    "quick": [
      {
        "k": "Jugadores",
        "v": "1–5 (inc. Solo)"
      },
      {
        "k": "Acciones",
        "v": "Recolectar o Encantar"
      },
      {
        "k": "Monedas",
        "v": "Comodín y +1 pt"
      },
      {
        "k": "Fin",
        "v": "Mazo vacío +1 turno"
      }
    ],
    "setupTable": {
      "headers": [
        "Jugadores",
        "Tiendas inicio",
        "Encantamientos",
        "Nota"
      ],
      "rows": [
        [
          "1p (Solo)",
          "6 tiendas",
          "Mazo Solo",
          "Meta: 75+ (Aprendiz) · 90+ (Maestro)"
        ],
        [
          "2–3p",
          "6 tiendas",
          "Mazo base",
          "Orden de turno: 0 / 1 / 2 monedas"
        ],
        [
          "4–5p",
          "6 tiendas",
          "Mazo base",
          "Orden de turno: 0 / 1 / 1 / 2 / 2 monedas"
        ]
      ]
    },
    "setup": [
      "**La Calle:** coloca las **6 tiendas iniciales** (Pan, Carne, Hierro, Poción, Planta y Cristal) y pon **1 Dragón Artesano** de su tipo en el primer hueco de cada tienda.",
      "**Mercado y Parque:** despliega **5 Dragones Artesanos** boca arriba en el Parque y **5 Encantamientos** visibles junto a sus mazos.",
      "**Cada jugador:** recibe **3 Dragones Artesanos** en mano, **2 Dragones Selectos** (elige 1 y devuelve el otro) y su ficha de Reputación en **0**."
    ],
    "turn": [
      "**Mover dragón:** desplaza tu dragón a una tienda **distinta** de la que ocupas *(si hay otros jugadores en esa tienda, regalas **1 bien o moneda** a cada uno)*.",
      {
        "text": "**Elige 1 acción en la tienda:**",
        "options": [
          {
            "tag": "A",
            "text": "**RECOLECTAR:**\n1) Cobra los bienes de la tienda y sus dragones (y encantamientos).\n2) Opcional: coloca **1 Artesano** de tu mano en un hueco libre compatible y cobra su recompensa.\n3) Opcional: activa la **habilidad de 1 dragón** de la tienda.\n4) Opcional: usa la **habilidad de la tienda**."
          },
          {
            "tag": "B",
            "text": "**ENCANTAR:** elige 1 Encantamiento visible del tipo de la tienda, paga sus bienes (las monedas son comodín), deslízalo bajo la tienda, cobra su **Reputación/recompensa** y luego activa **las habilidades de TODOS los dragones** de esa tienda (en el orden que elijas)."
          }
        ]
      },
      "**Fin de turno:** si al llenar una tienda se abre un nuevo solar, revela **1 nueva tienda** del mazo. Descarta bienes si superas **7 de un mismo tipo** (límite 7 por tipo de bien; las monedas no tienen límite) y repón Parque/Encantamientos."
    ],
    "scoringTitle": "Puntuación Final y Dragones",
    "scoring": [
      {
        "k": "Reputación en tablero",
        "v": "Track central",
        "note": "Puntos acumulados por Encantamientos, regalos, habilidades y Selectos de Sol"
      },
      {
        "k": "Monedas sobrantes",
        "v": "1 pt cada una",
        "note": "Al final de la partida cada moneda no gastada suma +1 Reputación"
      },
      {
        "k": "Dragones Selectos (Luna)",
        "v": "Al final",
        "note": "Revela tus cartas de Luna y suma los puntos por sus objetivos cumplidos"
      },
      {
        "k": "6 tipos de Artesanos",
        "v": "6 habilidades",
        "note": "Pan (roba dragón), Carne (coloca dragón), Hierro (gana bienes), Poción (intercambia dragones), Planta (regala = +1 Rep), Cristal (gana bien)"
      },
      {
        "k": "Modo Solitario",
        "v": "75+ / 90+ pts",
        "note": "Supera 75 pts para ganar o 90+ para rango Maestro Artesano"
      }
    ],
    "faq": [
      {
        "q": "¿Cuándo se puntúan los Dragones Selectos de Sol frente a los de Luna?",
        "a": "Los de **Sol** se revelan y cobran **durante la partida** en el turno en que cumples su condición; los de **Luna** se guardan ocultos y se puntúan **al final**."
      },
      {
        "q": "¿Si no tengo bienes para regalar al entrar en una tienda ocupada, puedo entrar?",
        "a": "**No.** Para moverte a una tienda donde ya hay otros jugadores debes poder entregar **1 bien o moneda** a cada rival presente."
      },
      {
        "q": "¿Cuántas veces se puede encantar una misma tienda?",
        "a": "Cada tienda admite un máximo de **3 Encantamientos**."
      }
    ],
    "end": "Al agotarse la última carta del mazo de **Dragones Artesanos** o del mazo de **Encantamientos**, todos (incluido quien lo disparó) juegan **1 último turno**.",
    "tiebreak": "Más Dragones Artesanos en la mano > más bienes sobrantes en total (sin contar monedas).",
    "scoringTab": "Puntos",
    "sleeves": [
      {
        "size": "63.5×88 mm",
        "format": "Estándar",
        "qty": 144,
        "note": "Artesanos, Selectos y Encant."
      },
      {
        "size": "70×120 mm",
        "format": "Tarot",
        "qty": 34,
        "note": "Tiendas"
      }
    ]
  },
  "castle_combo": {
    "edition": "Cuadrícula 3×3 · 9 rondas",
    "quick": [
      {
        "k": "Rondas",
        "v": "9 (cuadrícula 3×3)"
      },
      {
        "k": "Inicio",
        "v": "15 oro y 2 llaves"
      },
      {
        "k": "Boca abajo",
        "v": "+6 oro y +2 llaves"
      },
      {
        "k": "Llave final",
        "v": "+1 pt c/u"
      }
    ],
    "setup": [
      "**Recursos iniciales:** cada jugador recibe **15 monedas de oro** y **2 llaves**.",
      "**Dos mercados:** separa el mazo de **Castillo** (39 cartas) y el mazo de **Aldea** (39 cartas). Revela **3 cartas** en la fila superior (Castillo) y **3 cartas** en la fila inferior (Aldea).",
      "**El Mensajero:** coloca el peón del **Mensajero** junto a la fila de la **Aldea** (es la única fila disponible para comprar en cada turno)."
    ],
    "turn": [
      {
        "text": "**Opcional — Gastar 1 Llave (antes de elegir carta):**",
        "options": [
          {
            "tag": "A",
            "text": "**Mover al Mensajero:** cámbialo a la otra fila (Castillo ↔ Aldea)."
          },
          {
            "tag": "B",
            "text": "**Renovar mercado:** descarta las 3 cartas de la fila donde está el Mensajero y revela 3 nuevas."
          }
        ]
      },
      {
        "text": "**Obligatorio — Elegir 1 carta de la fila del Mensajero:**",
        "options": [
          {
            "tag": "A",
            "text": "**Reclutarla boca arriba:** paga su coste en oro *(aplicando tus descuentos permanentes de Castillo/Aldea)* y colócala en tu cuadrícula **3×3** adyacente ortogonalmente a otra carta."
          },
          {
            "tag": "B",
            "text": "**Colocarla boca abajo:** gratis; recibes **6 monedas de oro y 2 llaves** *(esa casilla cuenta como 0 puntos y sin escudos ni poderes)*."
          }
        ]
      },
      "**Resolver efectos y Mensajero:** activa el efecto inmediato de la carta recién jugada (ganar llaves, oro, descuentos o colocar monedas sobre cartas con monedero). Si la carta muestra el **icono de Mensajero**, muévelo a la otra fila. Repón el hueco del mercado."
    ],
    "scoringTitle": "Puntuación de la Cuadrícula 3×3",
    "scoring": [
      {
        "k": "Condiciones de las 9 cartas",
        "v": "Según cuadrícula",
        "note": "Cada personaje puntúa por su fila, columna, adyacencias, escudos de gremio, cartas boca abajo o mayorías"
      },
      {
        "k": "Monedas en cartas (Monedero)",
        "v": "Según carta",
        "note": "Algunas cartas acumulan oro encima (hasta su tope) y puntúan por ese oro al final"
      },
      {
        "k": "Llaves sobrantes",
        "v": "+1 pt cada una",
        "note": "Cada llave no gastada al completar tu 3×3 suma 1 punto"
      },
      {
        "k": "Oro sobrante en reserva",
        "v": "Solo desempate",
        "note": "Las monedas de tu reserva NO dan puntos, pero rompen cualquier empate"
      }
    ],
    "faq": [
      {
        "q": "¿Puedo gastar más de 1 llave en el mismo turno?",
        "a": "**Sí**, puedes gastar varias llaves antes de reclutar (por ejemplo, 1 para mover al Mensajero y otra para refrescar esa fila)."
      },
      {
        "q": "¿Las cartas colocadas boca abajo pueden recibir descuentos o contar como Castillo/Aldea?",
        "a": "**No.** Una carta boca abajo no tiene color, coste ni escudos; solo cuenta para habilidades que mencionen explícitamente cartas boca abajo o posición en la cuadrícula."
      },
      {
        "q": "¿Si una carta reduce el coste a menos de 0, gano dinero?",
        "a": "**No**, el coste mínimo al comprar una carta siempre es **0 monedas**."
      }
    ],
    "end": "La partida dura exactamente **9 rondas**, terminando en cuanto todos completan su **cuadrícula 3×3**. Gana quien sume más puntos.",
    "tiebreak": "Más monedas de oro sobrantes en tu reserva personal; si persiste, victoria compartida.",
    "scoringTab": "Puntos",
    "sleeves": [
      {
        "size": "63.5×88 mm",
        "format": "Estándar",
        "qty": 78,
        "note": "39 Castillo + 39 Aldea"
      }
    ]
  },
  "fliptoons": {
    "edition": "Deckbuilding cartoon 3×2 · 1–4 jug",
    "quick": [
      {
        "k": "Elenco",
        "v": "Cuadrícula 3×2 (6 c.)"
      },
      {
        "k": "Juego",
        "v": "Turnos simultáneos"
      },
      {
        "k": "Meta Fama",
        "v": "30+ Fama (Críticos)"
      },
      {
        "k": "Modos",
        "v": "1–4 jug (inc. Solo)"
      }
    ],
    "setup": [
      "**Mazo inicial:** cada jugador recibe su **mazo inicial de 6 cartas** idénticas, lo baraja y lo deja boca abajo frente a sí.",
      "**Estudio y Mercado:** baraja el mazo principal de personajes cartoon y revela la fila del **mercado** en el centro. Coloca cerca la ficha de **Favorito de los Críticos** (meta de **30+ de Fama**) y los marcadores de Fama."
    ],
    "turn": [
      "**1. Revelar el Elenco (3×2 en simultáneo):** voltea una a una las **6 primeras cartas** de tu mazo formando una cuadrícula de **3 columnas × 2 filas**, de izquierda a derecha y de arriba abajo *(sin reordenarlas salvo que una habilidad lo permita)*.",
      "**2. Resolver habilidades y sumar Fama:** aplica los efectos de adyacencia, fila, columna, etiquetas y combos de tus 6 personajes revelados para calcular tu **Fama total** de la ronda.",
      "**3. Reclutar y depurar mazo:** gasta la Fama obtenida en esta ronda para **contratar 1 personaje** del mercado (va directo a tu descarte) y aplica efectos que te permitan **despedir (retirar)** cartas débiles de tu elenco.",
      "**4. Limpieza:** descarta tu cuadrícula 3×2 y repón el mercado. Siempre que tu mazo se quede sin cartas al revelar, baraja tu descarte para seguir completando las 6 cartas."
    ],
    "scoringTitle": "Fama, Críticos y Final",
    "scoring": [
      {
        "k": "Fama de la cuadrícula 3×2",
        "v": "Valor + Combos",
        "note": "Suma la Fama base de tus 6 personajes más todos los bonos de adyacencia y sinergias"
      },
      {
        "k": "Favorito de los Críticos",
        "v": "Al llegar a 30+ Fama",
        "note": "El primero en alcanzar 30+ Fama en una ronda reclama la ficha de Críticos y activa el desenlace"
      },
      {
        "k": "Depurar (Despedir cartas)",
        "v": "Clave del motor",
        "note": "Retirar cartas débiles hace que tus personajes estrella salgan juntos cada ronda"
      },
      {
        "k": "Modo Solitario",
        "v": "Reto por rondas",
        "note": "Maximiza la Fama de tu elenco en el límite de rondas del escenario"
      }
    ],
    "faq": [
      {
        "q": "¿Puedo elegir en qué hueco del 3×2 coloco cada carta al revelarla?",
        "a": "**No.** Las 6 cartas entran estrictamente en el orden en que salen del mazo (fila superior de izquierda a derecha, luego fila inferior), salvo que el poder de una carta te permita intercambiar posiciones."
      },
      {
        "q": "¿Si no gasto toda mi Fama al comprar en el mercado, me la guardo para la siguiente ronda?",
        "a": "**No.** La Fama que sobra tras contratar se pierde al final de la ronda; lo importante es construir un mazo capaz de explotar en la puntuación final."
      },
      {
        "q": "¿Qué pasa si dos jugadores alcanzan 30+ Fama en la misma ronda?",
        "a": "Se lleva la ficha de **Favorito de los Críticos** quien haya logrado la **Fama más alta** en esa ronda."
      }
    ],
    "end": "Al alcanzarse el umbral de **30+ de Fama** (Favorito de los Críticos), se completa la resolución final y gana quien consiga la **mayor puntuación de Fama** en su elenco final (sumando bonos de Críticos).",
    "tiebreak": "Quien posea la ficha de Favorito de los Críticos > menos cartas totales en su mazo.",
    "scoringTab": "Fama",
    "sleeves": [
      {
        "size": "63.5×88 mm",
        "format": "Estándar",
        "qty": 120,
        "note": "Mazos iniciales y personajes"
      }
    ]
  }
};
