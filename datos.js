window.DATOS = {
 "rutinas": [
  {
   "id": "rutina_4dias",
   "corto": "General",
   "titulo": "Rutina de 4 días",
   "subtitulo": "Empuje, tirón, pierna y hombro",
   "perfil": "Nivel intermedio, gimnasio completo, objetivo ganar músculo",
   "semana": [
    "Lunes: Empuje",
    "Martes: Tirón",
    "Miércoles: descanso",
    "Jueves: Pierna",
    "Viernes: Hombro y brazos",
    "Fin de semana: descanso o cardio suave"
   ],
   "criterios": [
    "Cada músculo del tren superior se trabaja 2 veces por semana: el día 4 repite pecho, espalda y brazos con otros ejercicios.",
    "La pierna recibe un segundo estímulo dentro de empuje (cuádriceps) y tirón (isquios), porque con un solo día a la semana se queda corta.",
    "Básicos pesados al principio (6-10 repeticiones) y aislamientos al final (10-15).",
    "Se priorizan ejercicios que trabajan el músculo estirado: curl inclinado, extensión sobre la cabeza, curl femoral sentado y peso muerto rumano."
   ],
   "dias": [
    {
     "nombre": "Día 1: Empuje",
     "enfoque": "Pecho, hombro frontal y tríceps, más un recordatorio de cuádriceps",
     "duracion": "60-70 min",
     "ejercicios": [
      {
       "ej": "press_banca",
       "series": 4,
       "reps": "6-8",
       "rir": "2",
       "descanso": "2-3 min",
       "tempo": "3-0-1"
      },
      {
       "ej": "press_inclinado_manc",
       "series": 3,
       "reps": "8-10",
       "rir": "1-2",
       "descanso": "2 min",
       "tempo": "3-0-1"
      },
      {
       "ej": "fondos_pecho",
       "series": 3,
       "reps": "8-12",
       "rir": "1-2",
       "descanso": "2 min",
       "tempo": "2-0-1"
      },
      {
       "ej": "elev_laterales",
       "series": 3,
       "reps": "12-15",
       "rir": "1",
       "descanso": "60-90 s",
       "tempo": "2-0-1"
      },
      {
       "ej": "triceps_overhead",
       "series": 3,
       "reps": "10-12",
       "rir": "1",
       "descanso": "90 s",
       "tempo": "3-0-1"
      },
      {
       "ej": "ext_cuadriceps",
       "series": 3,
       "reps": "12-15",
       "rir": "1",
       "descanso": "60-90 s",
       "tempo": "2-1-1"
      }
     ],
     "id": "rutina_4dias_d1",
     "mapas": {
      "front": "img/mapa/rutina_4dias_d1_front.png",
      "back": "img/mapa/rutina_4dias_d1_back.png"
     },
     "principales": {
      "pecho": 10,
      "deltoide_lateral": 3,
      "triceps": 3,
      "cuadriceps": 3
     },
     "secundarios": {
      "deltoide_anterior": 10,
      "trapecio": 3
     }
    },
    {
     "nombre": "Día 2: Tirón",
     "enfoque": "Espalda, hombro posterior y bíceps, más un recordatorio de isquios",
     "duracion": "60-70 min",
     "ejercicios": [
      {
       "ej": "dominadas",
       "series": 4,
       "reps": "6-10",
       "rir": "2",
       "descanso": "2-3 min",
       "tempo": "3-0-1",
       "nota": "Usa la máquina asistida o una goma si no llegas a 6."
      },
      {
       "ej": "remo_barra",
       "series": 3,
       "reps": "8-10",
       "rir": "2",
       "descanso": "2 min",
       "tempo": "2-0-1"
      },
      {
       "ej": "remo_polea",
       "series": 3,
       "reps": "10-12",
       "rir": "1-2",
       "descanso": "90 s",
       "tempo": "2-1-1"
      },
      {
       "ej": "pajaro_polea",
       "series": 3,
       "reps": "12-15",
       "rir": "1",
       "descanso": "60-90 s",
       "tempo": "2-0-1"
      },
      {
       "ej": "curl_inclinado",
       "series": 3,
       "reps": "10-12",
       "rir": "1",
       "descanso": "90 s",
       "tempo": "3-0-1"
      },
      {
       "ej": "curl_martillo",
       "series": 2,
       "reps": "10-12",
       "rir": "1",
       "descanso": "60-90 s",
       "tempo": "2-0-1"
      },
      {
       "ej": "curl_fem_sentado",
       "series": 3,
       "reps": "10-12",
       "rir": "1",
       "descanso": "90 s",
       "tempo": "3-0-1"
      }
     ],
     "id": "rutina_4dias_d2",
     "mapas": {
      "front": "img/mapa/rutina_4dias_d2_front.png",
      "back": "img/mapa/rutina_4dias_d2_back.png"
     },
     "principales": {
      "dorsal": 10,
      "trapecio": 6,
      "deltoide_posterior": 3,
      "biceps": 3,
      "braquial": 2,
      "isquios": 3
     },
     "secundarios": {
      "lumbar": 3,
      "antebrazo": 5,
      "gemelo": 3
     }
    },
    {
     "nombre": "Día 3: Pierna",
     "enfoque": "Cuádriceps, isquios, glúteo, gemelo y abdomen",
     "duracion": "65-75 min",
     "ejercicios": [
      {
       "ej": "sentadilla",
       "series": 4,
       "reps": "6-8",
       "rir": "2",
       "descanso": "3 min",
       "tempo": "3-0-1"
      },
      {
       "ej": "rdl",
       "series": 3,
       "reps": "8-10",
       "rir": "2",
       "descanso": "2-3 min",
       "tempo": "3-0-1"
      },
      {
       "ej": "prensa",
       "series": 3,
       "reps": "10-12",
       "rir": "1-2",
       "descanso": "2 min",
       "tempo": "3-0-1"
      },
      {
       "ej": "curl_fem_tumbado",
       "series": 3,
       "reps": "10-12",
       "rir": "1",
       "descanso": "90 s",
       "tempo": "2-0-1"
      },
      {
       "ej": "gemelos_pie",
       "series": 4,
       "reps": "10-15",
       "rir": "1",
       "descanso": "60-90 s",
       "tempo": "2-2-1"
      },
      {
       "ej": "crunch_polea",
       "series": 3,
       "reps": "12-15",
       "rir": "1",
       "descanso": "60 s",
       "tempo": "2-1-1"
      }
     ],
     "id": "rutina_4dias_d3",
     "mapas": {
      "front": "img/mapa/rutina_4dias_d3_front.png",
      "back": "img/mapa/rutina_4dias_d3_back.png"
     },
     "principales": {
      "cuadriceps": 7,
      "isquios": 6,
      "gemelo": 4,
      "recto_abdominal": 3
     },
     "secundarios": {
      "gluteo_mayor": 10,
      "aductores": 7,
      "lumbar": 7,
      "antebrazo": 3,
      "soleo": 4,
      "oblicuos": 3
     }
    },
    {
     "nombre": "Día 4: Hombro y brazos",
     "enfoque": "Hombro completo, segundo estímulo de pecho y espalda, brazos y gemelo",
     "duracion": "60-70 min",
     "ejercicios": [
      {
       "ej": "press_militar",
       "series": 3,
       "reps": "6-10",
       "rir": "2",
       "descanso": "2-3 min",
       "tempo": "2-0-1"
      },
      {
       "ej": "elev_laterales",
       "series": 4,
       "reps": "12-15",
       "rir": "0-1",
       "descanso": "60-90 s",
       "tempo": "2-0-1",
       "nota": "En la última serie puedes hacer una serie descendente (bajar un 25 % el peso y seguir)."
      },
      {
       "ej": "press_incl_smith",
       "series": 3,
       "reps": "8-12",
       "rir": "1-2",
       "descanso": "2 min",
       "tempo": "3-0-1"
      },
      {
       "ej": "jalon_supino",
       "series": 4,
       "reps": "10-12",
       "rir": "1-2",
       "descanso": "90 s",
       "tempo": "2-1-1"
      },
      {
       "ej": "curl_ez",
       "series": 3,
       "reps": "8-12",
       "rir": "1",
       "descanso": "90 s",
       "tempo": "2-0-1",
       "superserie": "A"
      },
      {
       "ej": "press_frances",
       "series": 3,
       "reps": "8-12",
       "rir": "1",
       "descanso": "90 s",
       "tempo": "3-0-1",
       "superserie": "A"
      },
      {
       "ej": "gemelos_sentado",
       "series": 3,
       "reps": "12-15",
       "rir": "1",
       "descanso": "60 s",
       "tempo": "2-2-1"
      }
     ],
     "id": "rutina_4dias_d4",
     "mapas": {
      "front": "img/mapa/rutina_4dias_d4_front.png",
      "back": "img/mapa/rutina_4dias_d4_back.png"
     },
     "principales": {
      "deltoide_anterior": 3,
      "deltoide_lateral": 4,
      "pecho": 3,
      "dorsal": 4,
      "biceps": 3,
      "triceps": 3,
      "soleo": 3
     },
     "secundarios": {
      "trapecio": 7,
      "braquial": 3,
      "antebrazo": 3,
      "gemelo": 3
     }
    }
   ],
   "volumen": {
    "Pecho": 13.0,
    "Espalda": 20.5,
    "Hombro lateral y posterior": 16.5,
    "Bíceps": 15.0,
    "Tríceps": 14.0,
    "Cuádriceps": 10.0,
    "Isquiotibiales": 9.0,
    "Glúteo": 5.0,
    "Gemelos": 10.0
   }
  },
  {
   "id": "rutina_4dias_mujer",
   "corto": "Mujer",
   "titulo": "Rutina de 4 días",
   "subtitulo": "Versión mujer: prioridad glúteo y tren inferior",
   "perfil": "Nivel intermedio, gimnasio completo, objetivo ganar músculo con énfasis en glúteo",
   "semana": [
    "Lunes: Pierna (cuádriceps y glúteo)",
    "Martes: Torso A",
    "Miércoles: descanso",
    "Jueves: Pierna (glúteo e isquios)",
    "Viernes: Torso B y abdomen",
    "Fin de semana: descanso o cardio suave"
   ],
   "criterios": [
    "Torso y pierna dos veces por semana cada uno: el glúteo recibe unas 11 series directas más el trabajo de sentadilla, zancadas, prensa y rumano.",
    "Las mujeres ganan músculo en la misma proporción que los hombres y suelen recuperarse antes entre series, así que se usan rangos algo más altos (8-15) y descansos algo más cortos.",
    "La parte superior no se descuida: espalda y hombro equilibran la postura y mejoran la silueta.",
    "La evidencia sobre ajustar el entrenamiento al ciclo menstrual es limitada: si un día te encuentras peor, quita una serie por ejercicio o sube un punto el RIR."
   ],
   "dias": [
    {
     "nombre": "Día 1: Pierna (cuádriceps y glúteo)",
     "enfoque": "Cuádriceps, glúteo mayor y gemelo",
     "duracion": "60-70 min",
     "ejercicios": [
      {
       "ej": "sentadilla",
       "series": 4,
       "reps": "8-10",
       "rir": "2",
       "descanso": "2-3 min",
       "tempo": "3-0-1"
      },
      {
       "ej": "hip_thrust",
       "series": 4,
       "reps": "8-12",
       "rir": "1-2",
       "descanso": "2 min",
       "tempo": "2-1-1",
       "nota": "Pausa de 1 segundo arriba."
      },
      {
       "ej": "bulgara",
       "series": 3,
       "reps": "10-12 por pierna",
       "rir": "1-2",
       "descanso": "90 s",
       "tempo": "3-0-1"
      },
      {
       "ej": "prensa",
       "series": 3,
       "reps": "12-15",
       "rir": "1-2",
       "descanso": "90 s",
       "tempo": "3-0-1",
       "nota": "Pies altos en la plataforma para cargar más glúteo."
      },
      {
       "ej": "ext_cuadriceps",
       "series": 3,
       "reps": "12-15",
       "rir": "1",
       "descanso": "60 s",
       "tempo": "2-1-1"
      },
      {
       "ej": "gemelos_sentado",
       "series": 3,
       "reps": "12-15",
       "rir": "1",
       "descanso": "60 s",
       "tempo": "2-2-1"
      }
     ],
     "id": "rutina_4dias_mujer_d1",
     "mapas": {
      "front": "img/mapa/rutina_4dias_mujer_d1_front.png",
      "back": "img/mapa/rutina_4dias_mujer_d1_back.png"
     },
     "principales": {
      "cuadriceps": 13,
      "gluteo_mayor": 7,
      "soleo": 3
     },
     "secundarios": {
      "aductores": 10,
      "lumbar": 4,
      "isquios": 4,
      "gluteo_medio": 7,
      "gemelo": 3
     }
    },
    {
     "nombre": "Día 2: Torso A",
     "enfoque": "Espalda, pecho, hombro y brazos",
     "duracion": "55-65 min",
     "ejercicios": [
      {
       "ej": "jalon_neutro",
       "series": 4,
       "reps": "10-12",
       "rir": "1-2",
       "descanso": "90 s",
       "tempo": "2-1-1"
      },
      {
       "ej": "press_inclinado_manc",
       "series": 4,
       "reps": "8-12",
       "rir": "1-2",
       "descanso": "2 min",
       "tempo": "3-0-1"
      },
      {
       "ej": "remo_polea",
       "series": 3,
       "reps": "10-12",
       "rir": "1-2",
       "descanso": "90 s",
       "tempo": "2-1-1"
      },
      {
       "ej": "press_militar",
       "series": 3,
       "reps": "8-12",
       "rir": "2",
       "descanso": "2 min",
       "tempo": "2-0-1",
       "nota": "Con mancuernas si te resulta más cómodo."
      },
      {
       "ej": "elev_laterales",
       "series": 3,
       "reps": "12-15",
       "rir": "1",
       "descanso": "60 s",
       "tempo": "2-0-1"
      },
      {
       "ej": "curl_manc",
       "series": 2,
       "reps": "12-15",
       "rir": "1",
       "descanso": "60 s",
       "tempo": "2-0-1",
       "superserie": "A"
      },
      {
       "ej": "triceps_cuerda",
       "series": 2,
       "reps": "12-15",
       "rir": "1",
       "descanso": "60 s",
       "tempo": "2-0-1",
       "superserie": "A"
      }
     ],
     "id": "rutina_4dias_mujer_d2",
     "mapas": {
      "front": "img/mapa/rutina_4dias_mujer_d2_front.png",
      "back": "img/mapa/rutina_4dias_mujer_d2_back.png"
     },
     "principales": {
      "dorsal": 7,
      "pecho": 4,
      "trapecio": 3,
      "deltoide_anterior": 3,
      "deltoide_lateral": 3,
      "biceps": 2,
      "triceps": 2
     },
     "secundarios": {
      "deltoide_posterior": 3,
      "braquial": 2,
      "antebrazo": 2
     }
    },
    {
     "nombre": "Día 3: Pierna (glúteo e isquios)",
     "enfoque": "Glúteo mayor y medio, isquiotibiales y gemelo",
     "duracion": "60-70 min",
     "ejercicios": [
      {
       "ej": "rdl",
       "series": 4,
       "reps": "8-10",
       "rir": "2",
       "descanso": "2-3 min",
       "tempo": "3-0-1"
      },
      {
       "ej": "zancadas",
       "series": 3,
       "reps": "12 pasos por pierna",
       "rir": "2",
       "descanso": "2 min",
       "tempo": "2-0-1"
      },
      {
       "ej": "curl_fem_sentado",
       "series": 3,
       "reps": "10-12",
       "rir": "1",
       "descanso": "90 s",
       "tempo": "3-0-1"
      },
      {
       "ej": "patada_polea",
       "series": 2,
       "reps": "12-15 por pierna",
       "rir": "1",
       "descanso": "60 s",
       "tempo": "2-1-1"
      },
      {
       "ej": "abductora",
       "series": 2,
       "reps": "15-20",
       "rir": "0-1",
       "descanso": "60 s",
       "tempo": "2-1-1"
      },
      {
       "ej": "gemelos_pie",
       "series": 4,
       "reps": "12-15",
       "rir": "1",
       "descanso": "60 s",
       "tempo": "2-2-1"
      }
     ],
     "id": "rutina_4dias_mujer_d3",
     "mapas": {
      "front": "img/mapa/rutina_4dias_mujer_d3_front.png",
      "back": "img/mapa/rutina_4dias_mujer_d3_back.png"
     },
     "principales": {
      "isquios": 7,
      "cuadriceps": 3,
      "gluteo_mayor": 2,
      "gluteo_medio": 2,
      "gemelo": 4
     },
     "secundarios": {
      "lumbar": 4,
      "antebrazo": 4,
      "aductores": 3,
      "soleo": 4
     }
    },
    {
     "nombre": "Día 4: Torso B y abdomen",
     "enfoque": "Espalda, pecho, hombro posterior y abdomen",
     "duracion": "55-65 min",
     "ejercicios": [
      {
       "ej": "remo_t",
       "series": 3,
       "reps": "8-12",
       "rir": "2",
       "descanso": "2 min",
       "tempo": "2-0-1"
      },
      {
       "ej": "press_banca_manc",
       "series": 4,
       "reps": "8-12",
       "rir": "1-2",
       "descanso": "2 min",
       "tempo": "3-0-1"
      },
      {
       "ej": "jalon_supino",
       "series": 3,
       "reps": "10-12",
       "rir": "1-2",
       "descanso": "90 s",
       "tempo": "2-1-1"
      },
      {
       "ej": "elev_laterales",
       "series": 3,
       "reps": "12-15",
       "rir": "1",
       "descanso": "60 s",
       "tempo": "2-0-1"
      },
      {
       "ej": "pajaro_polea",
       "series": 3,
       "reps": "12-15",
       "rir": "1",
       "descanso": "60 s",
       "tempo": "2-0-1"
      },
      {
       "ej": "plancha_lateral",
       "series": 3,
       "reps": "30-45 s por lado",
       "rir": "-",
       "descanso": "45 s",
       "tempo": "-"
      },
      {
       "ej": "elev_piernas",
       "series": 3,
       "reps": "10-15",
       "rir": "1",
       "descanso": "60 s",
       "tempo": "2-0-2"
      }
     ],
     "id": "rutina_4dias_mujer_d4",
     "mapas": {
      "front": "img/mapa/rutina_4dias_mujer_d4_front.png",
      "back": "img/mapa/rutina_4dias_mujer_d4_back.png"
     },
     "principales": {
      "dorsal": 6,
      "trapecio": 3,
      "pecho": 4,
      "deltoide_lateral": 3,
      "deltoide_posterior": 3,
      "oblicuos": 3,
      "recto_abdominal": 3
     },
     "secundarios": {
      "biceps": 6,
      "lumbar": 3,
      "deltoide_anterior": 4,
      "triceps": 4,
      "gluteo_medio": 3
     }
    }
   ],
   "volumen": {
    "Pecho": 8.0,
    "Espalda": 19.0,
    "Hombro lateral y posterior": 13.5,
    "Bíceps": 8.5,
    "Tríceps": 7.5,
    "Cuádriceps": 16.0,
    "Isquiotibiales": 11.5,
    "Glúteo": 19.5,
    "Gemelos": 8.5
   }
  }
 ],
 "ejercicios": {
  "abductora": {
   "nombre": "Abducción de cadera en máquina",
   "equipo": "Máquina abductora",
   "principal": [
    "gluteo_medio"
   ],
   "secundario": [],
   "claves": [
    "Abre las piernas controlando, sin rebotar al cerrar.",
    "Inclinar el tronco hacia delante cambia el ángulo y suele notarse más en el glúteo."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0156-relaxation.svg",
    "img/ej/0156-tension.svg"
   ]
  },
  "bulgara": {
   "nombre": "Sentadilla búlgara",
   "equipo": "Mancuernas o barra y banco",
   "principal": [
    "cuadriceps",
    "gluteo_mayor"
   ],
   "secundario": [
    "aductores",
    "gluteo_medio"
   ],
   "claves": [
    "Pie de atrás apoyado en el banco, pie de delante a un paso largo.",
    "Tronco un poco inclinado hacia delante para cargar más el glúteo.",
    "Baja hasta que la rodilla de atrás casi toque el suelo."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0132-relaxation.svg",
    "img/ej/0132-tension.svg"
   ]
  },
  "crunch_polea": {
   "nombre": "Crunch en polea",
   "equipo": "Polea alta con cuerda",
   "principal": [
    "recto_abdominal"
   ],
   "secundario": [
    "oblicuos"
   ],
   "claves": [
    "Flexiona la columna llevando el pecho hacia la pelvis.",
    "La cadera no se mueve: el trabajo lo hace el abdomen, no los brazos."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0288-relaxation.svg",
    "img/ej/0288-tension.svg"
   ]
  },
  "curl_ez": {
   "nombre": "Curl con barra EZ",
   "equipo": "Barra EZ",
   "principal": [
    "biceps"
   ],
   "secundario": [
    "braquial",
    "antebrazo"
   ],
   "claves": [
    "Codos pegados al cuerpo y sin balancear el tronco.",
    "Aprieta arriba un segundo y baja en unos 3 segundos."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0226-relaxation.svg",
    "img/ej/0226-tension.svg"
   ]
  },
  "curl_fem_sentado": {
   "nombre": "Curl femoral sentado",
   "equipo": "Máquina de curl femoral sentado",
   "principal": [
    "isquios"
   ],
   "secundario": [
    "gemelo"
   ],
   "claves": [
    "Sentado, el isquio trabaja más estirado que tumbado.",
    "Sujeta bien el muslo con el rodillo y flexiona del todo."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0119-relaxation.svg",
    "img/ej/0119-tension.svg"
   ]
  },
  "curl_fem_tumbado": {
   "nombre": "Curl femoral tumbado",
   "equipo": "Máquina de curl femoral tumbado",
   "principal": [
    "isquios"
   ],
   "secundario": [
    "gemelo"
   ],
   "claves": [
    "Cadera pegada al banco durante toda la serie.",
    "Sube hasta el glúteo y baja en unos 3 segundos."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0117-relaxation.svg",
    "img/ej/0117-tension.svg"
   ]
  },
  "curl_inclinado": {
   "nombre": "Curl inclinado con mancuernas",
   "equipo": "Mancuernas y banco a 45-60°",
   "principal": [
    "biceps"
   ],
   "secundario": [
    "antebrazo"
   ],
   "claves": [
    "Los brazos cuelgan por detrás del tronco: así el bíceps trabaja estirado.",
    "No adelantes los codos al subir.",
    "Baja del todo en cada repetición."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0214-relaxation.svg",
    "img/ej/0214-tension.svg"
   ]
  },
  "curl_manc": {
   "nombre": "Curl de bíceps con mancuernas",
   "equipo": "Mancuernas",
   "principal": [
    "biceps"
   ],
   "secundario": [
    "braquial",
    "antebrazo"
   ],
   "claves": [
    "Gira la palma hacia arriba mientras subes.",
    "Codos quietos, sin impulso."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0224-relaxation.svg",
    "img/ej/0224-tension.svg"
   ]
  },
  "curl_martillo": {
   "nombre": "Curl martillo",
   "equipo": "Mancuernas",
   "principal": [
    "braquial"
   ],
   "secundario": [
    "biceps",
    "antebrazo"
   ],
   "claves": [
    "Palmas mirándose entre sí durante todo el movimiento.",
    "Codos quietos a los lados del cuerpo."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0227-relaxation.svg",
    "img/ej/0227-tension.svg"
   ]
  },
  "dominadas": {
   "nombre": "Dominadas",
   "equipo": "Barra de dominadas (asistida si hace falta)",
   "principal": [
    "dorsal"
   ],
   "secundario": [
    "biceps",
    "deltoide_posterior",
    "trapecio"
   ],
   "claves": [
    "Empieza colgado con los brazos estirados y los hombros activos.",
    "Lleva el pecho hacia la barra pensando en bajar los codos hacia los bolsillos.",
    "Baja controlado hasta estirar del todo."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0087-relaxation.svg",
    "img/ej/0087-tension.svg"
   ]
  },
  "elev_laterales": {
   "nombre": "Elevaciones laterales con mancuernas",
   "equipo": "Mancuernas",
   "principal": [
    "deltoide_lateral"
   ],
   "secundario": [
    "trapecio"
   ],
   "claves": [
    "Codos ligeramente flexionados y tronco un poco inclinado hacia delante.",
    "Sube hasta la altura de los hombros llevando los codos, no las manos.",
    "Baja lento: el peso ligero con buena técnica rinde más aquí."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0018-relaxation.svg",
    "img/ej/0018-tension.svg"
   ]
  },
  "elev_piernas": {
   "nombre": "Elevaciones de piernas en banco",
   "equipo": "Banco plano",
   "principal": [
    "recto_abdominal"
   ],
   "secundario": [
    "oblicuos"
   ],
   "claves": [
    "Zona lumbar pegada al banco.",
    "Sube las piernas y despega un poco la cadera al final.",
    "Baja lento sin tocar el suelo."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0021-relaxation.svg",
    "img/ej/0021-tension.svg"
   ]
  },
  "ext_cuadriceps": {
   "nombre": "Extensión de cuádriceps",
   "equipo": "Máquina de extensiones",
   "principal": [
    "cuadriceps"
   ],
   "secundario": [],
   "claves": [
    "Ajusta el eje de la máquina a la altura de la rodilla.",
    "Aprieta un segundo arriba y baja controlado hasta flexionar del todo."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0142-relaxation.svg",
    "img/ej/0142-tension.svg"
   ]
  },
  "fondos_pecho": {
   "nombre": "Fondos en paralelas",
   "equipo": "Paralelas (lastre opcional)",
   "principal": [
    "pecho"
   ],
   "secundario": [
    "triceps",
    "deltoide_anterior"
   ],
   "claves": [
    "Inclina el tronco hacia delante para cargar más el pecho.",
    "Baja hasta que el hombro quede a la altura del codo, sin dolor en la parte delantera del hombro.",
    "Si no llegas a las repeticiones, usa la máquina asistida."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0054-relaxation.svg",
    "img/ej/0054-tension.svg"
   ]
  },
  "gemelos_pie": {
   "nombre": "Elevación de talones de pie",
   "equipo": "Máquina de gemelos de pie",
   "principal": [
    "gemelo"
   ],
   "secundario": [
    "soleo"
   ],
   "claves": [
    "Baja el talón todo lo posible y aguanta 1-2 segundos estirado.",
    "Sube hasta la punta sin rebotar."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0282-relaxation.svg",
    "img/ej/0282-tension.svg"
   ]
  },
  "gemelos_sentado": {
   "nombre": "Elevación de talones sentado",
   "equipo": "Máquina de gemelo sentado",
   "principal": [
    "soleo"
   ],
   "secundario": [
    "gemelo"
   ],
   "claves": [
    "Con la rodilla flexionada trabaja sobre todo el sóleo.",
    "Recorrido completo y pausa abajo."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0279-relaxation.svg",
    "img/ej/0279-tension.svg"
   ]
  },
  "hip_thrust": {
   "nombre": "Hip thrust con barra",
   "equipo": "Barra, banco y almohadilla",
   "principal": [
    "gluteo_mayor"
   ],
   "secundario": [
    "isquios",
    "gluteo_medio"
   ],
   "claves": [
    "Apoya la parte baja de las escápulas en el banco y la barra sobre la cadera.",
    "Empuja con los talones hasta que el tronco quede paralelo al suelo.",
    "Mentón hacia el pecho y pausa de 1 segundo arriba apretando glúteos."
   ],
   "nota_img": "El dibujo muestra el puente de glúteo en el suelo; en el hip thrust la espalda alta se apoya en un banco.",
   "imgs": [
    "img/ej/0109-relaxation.svg",
    "img/ej/0109-tension.svg"
   ]
  },
  "jalon_neutro": {
   "nombre": "Jalón al pecho con triángulo",
   "equipo": "Polea alta con triángulo",
   "principal": [
    "dorsal"
   ],
   "secundario": [
    "biceps",
    "trapecio"
   ],
   "claves": [
    "Inclina el tronco un poco hacia atrás y saca pecho.",
    "Baja el triángulo hasta la parte alta del pecho.",
    "Sube hasta estirar del todo los brazos."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0096-relaxation.svg",
    "img/ej/0096-tension.svg"
   ]
  },
  "jalon_supino": {
   "nombre": "Jalón al pecho con agarre supino",
   "equipo": "Polea alta con barra",
   "principal": [
    "dorsal"
   ],
   "secundario": [
    "biceps"
   ],
   "claves": [
    "Agarre a la anchura de los hombros, palmas hacia ti.",
    "Lleva los codos hacia abajo y atrás, pegados al cuerpo.",
    "Controla la subida hasta el estiramiento completo."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0093-relaxation.svg",
    "img/ej/0093-tension.svg"
   ]
  },
  "pajaro_polea": {
   "nombre": "Elevación posterior en polea",
   "equipo": "Polea baja o cruce de poleas",
   "principal": [
    "deltoide_posterior"
   ],
   "secundario": [
    "trapecio"
   ],
   "claves": [
    "Cruza los cables y abre los brazos hacia atrás a la altura de los hombros.",
    "La polea mantiene la tensión en todo el recorrido: no tengas prisa."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0035-relaxation.svg",
    "img/ej/0035-tension.svg"
   ]
  },
  "patada_polea": {
   "nombre": "Patada de glúteo en polea",
   "equipo": "Polea baja con tobillera",
   "principal": [
    "gluteo_mayor"
   ],
   "secundario": [
    "isquios"
   ],
   "claves": [
    "Tronco algo inclinado y apoyado en la máquina.",
    "Lleva la pierna hacia atrás sin arquear la zona lumbar.",
    "Aprieta el glúteo un segundo al final."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0112-relaxation.svg",
    "img/ej/0112-tension.svg"
   ]
  },
  "plancha_lateral": {
   "nombre": "Plancha lateral",
   "equipo": "Esterilla",
   "principal": [
    "oblicuos"
   ],
   "secundario": [
    "gluteo_medio",
    "recto_abdominal"
   ],
   "claves": [
    "Codo debajo del hombro y el cuerpo en línea recta.",
    "Cadera arriba durante todo el tiempo."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0113-relaxation.svg",
    "img/ej/0113-tension.svg"
   ]
  },
  "prensa": {
   "nombre": "Prensa de piernas",
   "equipo": "Máquina de prensa",
   "principal": [
    "cuadriceps"
   ],
   "secundario": [
    "gluteo_mayor",
    "aductores"
   ],
   "claves": [
    "Pies a media altura de la plataforma; más arriba carga más glúteo e isquios.",
    "Baja hasta donde la zona lumbar no se despegue del respaldo.",
    "No bloquees las rodillas arriba."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0127-relaxation.svg",
    "img/ej/0127-tension.svg"
   ]
  },
  "press_banca": {
   "nombre": "Press de banca con barra",
   "equipo": "Barra y banco plano",
   "principal": [
    "pecho"
   ],
   "secundario": [
    "deltoide_anterior",
    "triceps"
   ],
   "claves": [
    "Junta las escápulas y apoya bien los pies antes de sacar la barra.",
    "Baja a la parte baja del pecho con los codos a unos 45-60° del tronco.",
    "Sube sin despegar glúteos ni hombros del banco."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0042-relaxation.svg",
    "img/ej/0042-tension.svg"
   ]
  },
  "press_banca_manc": {
   "nombre": "Press de banca con mancuernas",
   "equipo": "Mancuernas y banco plano",
   "principal": [
    "pecho"
   ],
   "secundario": [
    "deltoide_anterior",
    "triceps"
   ],
   "claves": [
    "Escápulas atrás y abajo durante toda la serie.",
    "Baja controlando hasta la altura del pecho.",
    "Las mancuernas permiten más recorrido que la barra: aprovéchalo sin forzar el hombro."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0055-relaxation.svg",
    "img/ej/0055-tension.svg"
   ]
  },
  "press_frances": {
   "nombre": "Press francés con barra",
   "equipo": "Barra EZ y banco plano",
   "principal": [
    "triceps"
   ],
   "secundario": [],
   "claves": [
    "Baja la barra hacia la frente o por detrás de la cabeza.",
    "Los codos se quedan apuntando hacia arriba.",
    "Si molestan los codos, cambia a la polea."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0183-relaxation.svg",
    "img/ej/0183-tension.svg"
   ]
  },
  "press_incl_smith": {
   "nombre": "Press inclinado en multipower",
   "equipo": "Multipower y banco a 30°",
   "principal": [
    "pecho"
   ],
   "secundario": [
    "deltoide_anterior",
    "triceps"
   ],
   "claves": [
    "Coloca el banco para que la barra baje a la parte alta del pecho.",
    "La guía te da estabilidad: céntrate en llegar cerca del fallo con buena técnica."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0081-relaxation.svg",
    "img/ej/0081-tension.svg"
   ]
  },
  "press_inclinado_manc": {
   "nombre": "Press inclinado con mancuernas",
   "equipo": "Mancuernas y banco a 30°",
   "principal": [
    "pecho"
   ],
   "secundario": [
    "deltoide_anterior",
    "triceps"
   ],
   "claves": [
    "Banco a unos 30°: más inclinación pasa el trabajo al hombro.",
    "Baja hasta notar estiramiento en el pecho, codos por debajo de las muñecas.",
    "Sube juntando ligeramente las mancuernas sin chocarlas."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0061-relaxation.svg",
    "img/ej/0061-tension.svg"
   ]
  },
  "press_militar": {
   "nombre": "Press militar sentado con barra",
   "equipo": "Barra y banco con respaldo",
   "principal": [
    "deltoide_anterior"
   ],
   "secundario": [
    "deltoide_lateral",
    "triceps",
    "trapecio"
   ],
   "claves": [
    "Respaldo casi vertical y abdomen firme.",
    "Baja la barra hasta la barbilla y empuja en línea recta hacia arriba.",
    "Puedes hacerlo con mancuernas si notas molestias en los hombros."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0004-relaxation.svg",
    "img/ej/0004-tension.svg"
   ]
  },
  "rdl": {
   "nombre": "Peso muerto rumano",
   "equipo": "Barra o mancuernas",
   "principal": [
    "isquios"
   ],
   "secundario": [
    "gluteo_mayor",
    "lumbar",
    "antebrazo"
   ],
   "claves": [
    "Rodillas un poco flexionadas y fijas durante toda la serie.",
    "Lleva la cadera hacia atrás con la barra pegada a las piernas.",
    "Baja hasta notar tensión fuerte en los isquios sin redondear la espalda."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0118-relaxation.svg",
    "img/ej/0118-tension.svg"
   ]
  },
  "remo_barra": {
   "nombre": "Remo con barra (agarre supino)",
   "equipo": "Barra",
   "principal": [
    "dorsal",
    "trapecio"
   ],
   "secundario": [
    "biceps",
    "deltoide_posterior",
    "lumbar"
   ],
   "claves": [
    "Tronco inclinado unos 45°, espalda neutra y rodillas algo flexionadas.",
    "Tira de la barra hacia el ombligo llevando los codos pegados al cuerpo.",
    "Sin tirones: si necesitas impulso con la cadera, baja el peso."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0026-relaxation.svg",
    "img/ej/0026-tension.svg"
   ]
  },
  "remo_polea": {
   "nombre": "Remo sentado en polea",
   "equipo": "Polea baja con triángulo",
   "principal": [
    "dorsal",
    "trapecio"
   ],
   "secundario": [
    "deltoide_posterior",
    "biceps"
   ],
   "claves": [
    "Deja que los hombros se estiren hacia delante al volver.",
    "Tira con los codos hacia atrás y junta las escápulas al final.",
    "El tronco se queda quieto, sin balancear."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0025-relaxation.svg",
    "img/ej/0025-tension.svg"
   ]
  },
  "remo_t": {
   "nombre": "Remo en barra T",
   "equipo": "Barra T o barra en esquina",
   "principal": [
    "dorsal",
    "trapecio"
   ],
   "secundario": [
    "deltoide_posterior",
    "biceps",
    "lumbar"
   ],
   "claves": [
    "Pecho fuera y espalda neutra durante toda la serie.",
    "Lleva el agarre hacia el abdomen y controla la bajada."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0029-relaxation.svg",
    "img/ej/0029-tension.svg"
   ]
  },
  "sentadilla": {
   "nombre": "Sentadilla con barra",
   "equipo": "Barra y jaula",
   "principal": [
    "cuadriceps"
   ],
   "secundario": [
    "gluteo_mayor",
    "aductores",
    "lumbar"
   ],
   "claves": [
    "Pies a la anchura de los hombros, puntas algo abiertas.",
    "Baja con el pecho alto hasta que la cadera quede a la altura de las rodillas o más abajo.",
    "Las rodillas siguen la dirección de las puntas de los pies."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0122-relaxation.svg",
    "img/ej/0122-tension.svg"
   ]
  },
  "triceps_cuerda": {
   "nombre": "Extensión de tríceps en polea con cuerda",
   "equipo": "Polea alta con cuerda",
   "principal": [
    "triceps"
   ],
   "secundario": [],
   "claves": [
    "Codos pegados al cuerpo.",
    "Abre la cuerda al final del recorrido y controla la subida."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0206-relaxation.svg",
    "img/ej/0206-tension.svg"
   ]
  },
  "triceps_overhead": {
   "nombre": "Extensión de tríceps sobre la cabeza",
   "equipo": "Mancuerna y banco con respaldo",
   "principal": [
    "triceps"
   ],
   "secundario": [],
   "claves": [
    "Sujeta una mancuerna con las dos manos detrás de la cabeza.",
    "Codos apuntando al techo y lo más quietos posible.",
    "Baja hasta notar el estiramiento: es la posición que más trabaja la cabeza larga."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0192-relaxation.svg",
    "img/ej/0192-tension.svg"
   ]
  },
  "zancadas": {
   "nombre": "Zancadas caminando con mancuernas",
   "equipo": "Mancuernas",
   "principal": [
    "cuadriceps"
   ],
   "secundario": [
    "gluteo_mayor",
    "aductores",
    "isquios"
   ],
   "claves": [
    "Pasos largos, tronco erguido.",
    "La rodilla de atrás baja hasta casi tocar el suelo.",
    "Empuja con el talón de la pierna de delante."
   ],
   "nota_img": "",
   "imgs": [
    "img/ej/0121-relaxation.svg",
    "img/ej/0121-tension.svg"
   ]
  }
 },
 "musculos": {
  "pecho": {
   "nombre": "Pectoral",
   "tecnico": "Pectoral mayor",
   "grupo": "Pecho",
   "funcion": "Lleva el brazo hacia delante y hacia dentro: empujar y abrazar.",
   "color": "#e74c3c"
  },
  "deltoide_anterior": {
   "nombre": "Hombro frontal",
   "tecnico": "Deltoides anterior",
   "grupo": "Hombro frontal",
   "funcion": "Eleva el brazo por delante. Trabaja en todos los press.",
   "color": "#3498db"
  },
  "deltoide_lateral": {
   "nombre": "Hombro lateral",
   "tecnico": "Deltoides medio",
   "grupo": "Hombro lateral y posterior",
   "funcion": "Separa el brazo del cuerpo. Da la anchura de hombros.",
   "color": "#2ecc71"
  },
  "deltoide_posterior": {
   "nombre": "Hombro posterior",
   "tecnico": "Deltoides posterior",
   "grupo": "Hombro lateral y posterior",
   "funcion": "Lleva el brazo hacia atrás. Clave para la postura.",
   "color": "#9b59b6"
  },
  "biceps": {
   "nombre": "Bíceps",
   "tecnico": "Bíceps braquial",
   "grupo": "Bíceps",
   "funcion": "Flexiona el codo y gira la palma hacia arriba.",
   "color": "#f1c40f"
  },
  "braquial": {
   "nombre": "Braquial",
   "tecnico": "Braquial anterior",
   "grupo": "Bíceps",
   "funcion": "Flexiona el codo en cualquier agarre. Está debajo del bíceps.",
   "color": "#e67e22"
  },
  "antebrazo": {
   "nombre": "Antebrazo",
   "tecnico": "Braquiorradial y flexores",
   "grupo": "Antebrazo",
   "funcion": "Flexiona el codo con agarre neutro y sostiene el agarre.",
   "color": "#1abc9c"
  },
  "triceps": {
   "nombre": "Tríceps",
   "tecnico": "Tríceps braquial",
   "grupo": "Tríceps",
   "funcion": "Extiende el codo. Es dos tercios del volumen del brazo.",
   "color": "#e91e63"
  },
  "serrato": {
   "nombre": "Serrato",
   "tecnico": "Serrato anterior",
   "grupo": "Espalda",
   "funcion": "Mueve la escápula hacia delante y la pega a las costillas.",
   "color": "#3f51b5"
  },
  "recto_abdominal": {
   "nombre": "Abdominales",
   "tecnico": "Recto abdominal",
   "grupo": "Abdomen",
   "funcion": "Flexiona el tronco y estabiliza la columna.",
   "color": "#8bc34a"
  },
  "oblicuos": {
   "nombre": "Oblicuos",
   "tecnico": "Oblicuo externo",
   "grupo": "Abdomen",
   "funcion": "Giran e inclinan el tronco; frenan rotaciones.",
   "color": "#ff5722"
  },
  "dorsal": {
   "nombre": "Dorsal",
   "tecnico": "Dorsal ancho",
   "grupo": "Espalda",
   "funcion": "Baja y lleva el brazo hacia atrás: dominadas, jalones y remos.",
   "color": "#009688"
  },
  "trapecio": {
   "nombre": "Trapecio",
   "tecnico": "Trapecio y romboides",
   "grupo": "Espalda",
   "funcion": "Eleva, junta y baja las escápulas.",
   "color": "#795548"
  },
  "lumbar": {
   "nombre": "Lumbar",
   "tecnico": "Erectores espinales",
   "grupo": "Lumbar",
   "funcion": "Mantiene la espalda recta y extiende el tronco.",
   "color": "#607d8b"
  },
  "gluteo_mayor": {
   "nombre": "Glúteo",
   "tecnico": "Glúteo mayor",
   "grupo": "Glúteo",
   "funcion": "Extiende la cadera: levantarse, subir escaleras, empujar con la pierna.",
   "color": "#cddc39"
  },
  "gluteo_medio": {
   "nombre": "Glúteo medio",
   "tecnico": "Glúteo medio",
   "grupo": "Glúteo",
   "funcion": "Separa la pierna y estabiliza la pelvis al apoyarte en un pie.",
   "color": "#673ab7"
  },
  "cuadriceps": {
   "nombre": "Cuádriceps",
   "tecnico": "Cuádriceps femoral",
   "grupo": "Cuádriceps",
   "funcion": "Extiende la rodilla. El recto femoral también flexiona la cadera.",
   "color": "#03a9f4"
  },
  "aductores": {
   "nombre": "Aductores",
   "tecnico": "Aductor mayor y largo",
   "grupo": "Aductores",
   "funcion": "Juntan las piernas y ayudan a extender la cadera en la sentadilla.",
   "color": "#f44336"
  },
  "isquios": {
   "nombre": "Isquiotibiales",
   "tecnico": "Bíceps femoral, semitendinoso y semimembranoso",
   "grupo": "Isquiotibiales",
   "funcion": "Flexionan la rodilla y extienden la cadera.",
   "color": "#4caf50"
  },
  "gemelo": {
   "nombre": "Gemelo",
   "tecnico": "Gastrocnemio",
   "grupo": "Gemelos",
   "funcion": "Extiende el tobillo con la rodilla estirada.",
   "color": "#ff9800"
  },
  "soleo": {
   "nombre": "Sóleo",
   "tecnico": "Sóleo",
   "grupo": "Gemelos",
   "funcion": "Extiende el tobillo, sobre todo con la rodilla flexionada.",
   "color": "#00bcd4"
  }
 },
 "anatomia": [
  {
   "vista": "front",
   "img": "img/mapa/anatomia_front.svg",
   "musculos": [
    "deltoide_anterior",
    "pecho",
    "biceps",
    "braquial",
    "antebrazo",
    "cuadriceps",
    "aductores",
    "deltoide_lateral",
    "serrato",
    "recto_abdominal",
    "oblicuos"
   ]
  },
  {
   "vista": "back",
   "img": "img/mapa/anatomia_back.svg",
   "musculos": [
    "trapecio",
    "deltoide_posterior",
    "triceps",
    "dorsal",
    "gluteo_medio",
    "gluteo_mayor",
    "isquios",
    "gemelo",
    "lumbar",
    "soleo"
   ]
  }
 ],
 "objetivos": {
  "Pecho": [
   8,
   12,
   20
  ],
  "Espalda": [
   10,
   14,
   22
  ],
  "Hombro lateral y posterior": [
   8,
   16,
   22
  ],
  "Bíceps": [
   8,
   14,
   20
  ],
  "Tríceps": [
   6,
   10,
   14
  ],
  "Cuádriceps": [
   8,
   12,
   18
  ],
  "Isquiotibiales": [
   6,
   10,
   16
  ],
  "Glúteo": [
   4,
   12,
   20
  ],
  "Gemelos": [
   8,
   12,
   16
  ]
 }
};
