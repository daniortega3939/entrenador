// Posturas de cada ejercicio para figuras.js.
// Vista lateral (mira a la derecha) salvo vista: 'frente'. Ángulos en grados, absolutos: 0 abajo, 90 hacia delante, 180 arriba.
// t: inclinación del tronco hacia delante (negativo hacia atrás; -90 tumbado boca arriba con la cabeza a la izquierda).
// b/a: brazo y antebrazo; m/p/f: muslo, pierna y pie; sufijo 2: lado lejano. mano/pie: objetivo relativo al hombro/cadera;
// manoT: objetivo en ejes del tronco; manoA/pieA: objetivo absoluto. kb/km: acortamiento por perspectiva.
// ancla: articulación que no se mueve y su posición (pos la cambia en cada postura).
(function () {
  const banco = (x1, x2, y = 40) => [
    { t: 'linea', a: [x1, y], b: [x2, y], w: 7 },
    { t: 'linea', a: [x1 + 8, y], b: [x1 + 8, 0], w: 4 },
    { t: 'linea', a: [x2 - 8, y], b: [x2 - 8, 0], w: 4 },
  ];
  const respaldo = (hasta = 10, desde = -4) => ({ t: 'linea', a: { j: 'cadera', s: 'tronco', f: -14, a: desde }, b: { j: 'nuca', s: 'tronco', f: -14, a: hasta }, w: 7 });
  const asiento = (x1, x2, alto) => ({ t: 'caja', r: [x1, 0, x2, alto] });
  const columna = (x, alto = 190) => ({ t: 'linea', a: [x, 0], b: [x, alto], w: 6 });
  const polea = (p) => ({ t: 'polea', p });
  const cable = (a, b) => ({ t: 'cable', a, b });
  const disco = (p = 'mano', r) => ({ t: 'disco', p, r });
  const manc = (lado = '') => ({ t: 'manc', p: 'mano' + lado, capa: lado ? 'lejos' : 'frente' });
  const mancP = (lado = '') => ({ t: 'mancP', lado, capa: lado ? 'lejos' : 'frente' });
  const bancoArriba = { t: 'linea', a: [0, 40], b: [0, 172], w: 34 }; // banco visto desde arriba (la figura se gira)
  const sentado = { ancla: ['cadera', 0, 50] };
  const piesSentado = { pie: [38, -46.5] };

  const P = {
    // ---------------------------------------------------------------- pecho
    press_banca: { ancla: ['cadera', 18, 54.5], flex: { pie: 1, mano: -1 }, base: { t: -90, ...{ pie: [32, -51] } },
      poses: [{ mano: [5, 60] }, { mano: [11, 13], kb: 0.78 }], equipo: [...banco(-62, 28), disco()] },
    press_banca_manc: { ancla: ['cadera', 18, 54.5], flex: { pie: 1, mano: -1 }, base: { t: -90, pie: [32, -51] },
      poses: [{ mano: [6, 60] }, { mano: [9, 9], kb: 0.74 }], equipo: [...banco(-62, 28), manc('2'), manc()] },
    press_inclinado_manc: { ...sentado, flex: { pie: 1, mano: -1 }, base: { t: -60, ...piesSentado },
      poses: [{ mano: [6, 60] }, { mano: [10, 9], kb: 0.74 }],
      equipo: [respaldo(8), asiento(-14, 30, 39.5), { t: 'linea', a: [-30, 60], b: [-22, 0], w: 4 }, manc('2'), manc()] },
    press_incl_smith: { ...sentado, flex: { pie: 1, mano: -1 }, base: { t: -60, ...piesSentado },
      poses: [{ mano: [8, 59] }, { mano: [8, 12], kb: 0.78 }],
      equipo: [{ t: 'linea', a: [-35.3, 0], b: [-35.3, 150], w: 3, c: '#48484a' }, respaldo(8), asiento(-14, 30, 39.5),
        { t: 'linea', a: [-30, 60], b: [-22, 0], w: 4 }, disco()] },
    fondos_pecho: { ancla: ['mano', 0, 105], base: { t: 22, m: 10, p: -62, f: -10 },
      poses: [{ b: -3, a: 3 }, { b: -62, a: 14, t: 34 }],
      equipo: [{ t: 'linea', a: [-34, 105], b: [40, 105], w: 4, c: '#8e8e93' }, { t: 'linea', a: [-28, 105], b: [-28, 0], w: 4 }, { t: 'linea', a: [34, 105], b: [34, 0], w: 4 }] },
    // tumbado boca arriba en el banco, visto desde arriba: los brazos se abren hacia los lados
    aperturas_manc: { vista: 'frente', giro: 90, suelo: false, base: { m: 3, p: 0, f: 90 },
      poses: [{ b: -30, a: -40, kb: 0.4 }, { b: 84, a: 96, kb: 1 }], equipo: [bancoArriba, manc(), manc('2')] },
    cruce_poleas: { vista: 'frente', base: { m: 6, p: -4, f: 90 },
      poses: [{ b: 116, a: 126 }, { b: -16, a: -30, kb: 0.8 }],
      equipo: [columna(86, 196), columna(-86, 196), cable('mano', [82, 186]), cable('mano2', [-82, 186]), polea([82, 186]), polea([-82, 186])] },
    pullover_manc: { ancla: ['cadera', 18, 54.5], flex: { pie: 1 }, base: { t: -90, pie: [32, -51] },
      poses: [{ b: 180, a: 182 }, { b: 272, a: 278 }], equipo: [...banco(-62, 28), { t: 'manc', p: 'mano', r: 6.5 }] },

    // ---------------------------------------------------------------- espalda
    dominadas: { ancla: ['hombro', -3, 139], suelo: false, flex: { mano: -1 }, base: { manoA: [4, 200], m: 8, p: -30, f: 10, m2: 14, p2: -22, f2: 10 },
      poses: [{ t: -6, pos: [-3, 139] }, { t: -14, pos: [-9, 191], kb: 0.9 }], tiempo: [1.1, 0.4, 1.4, 0.5],
      equipo: [{ t: 'linea', a: [4, 200], b: [4, 214], w: 3, c: '#8e8e93' }, { t: 'barra', p: [4, 200], r: 3.2 }] },
    jalon_neutro: { ancla: ['cadera', 0, 52], flex: { pie: 1, mano: -1 }, base: { t: -14, pie: [40, -48.5] },
      poses: [{ mano: [8, 61] }, { mano: [16, -2], kb: 0.85 }],
      equipo: [asiento(-22, 14, 41), cable('mano', [-5, 168]), polea([-5, 168]), { t: 'pad', p: { j: 'rodilla', s: 'muslo', f: 10, a: -6 } }, { t: 'barra', p: 'mano', capa: 'frente' }] },
    jalon_supino: { ancla: ['cadera', 0, 52], flex: { pie: 1, mano: -1 }, base: { t: -16, pie: [40, -48.5] },
      poses: [{ mano: [10, 61] }, { mano: [18, 1], kb: 0.85 }],
      equipo: [asiento(-22, 14, 41), cable('mano', [-3, 168]), polea([-3, 168]), { t: 'pad', p: { j: 'rodilla', s: 'muslo', f: 10, a: -6 } }, { t: 'barra', p: 'mano', capa: 'frente' }] },
    remo_barra: { flex: { mano: -1 }, base: { t: 56, m: 22, p: -10 },
      poses: [{ mano: [0, -61] }, { mano: [-22, -27] }], equipo: [disco()] },
    remo_t: { flex: { mano: -1 }, base: { t: 48, m: 24, p: -12 },
      poses: [{ mano: [0, -61] }, { mano: [-14, -33] }], equipo: [{ t: 'palanca', piv: [-82, 4], p: 'mano', ext: 18, r: 10, capa: 'medio' }] },
    remo_polea: { ancla: ['cadera', 0, 32], flex: { pie: 1, mano: -1 }, base: { pie: [74, -20], f: 170 },
      poses: [{ t: 24, mano: [61, -6] }, { t: -6, mano: [8, -22] }],
      equipo: [asiento(-26, 26, 21), { t: 'linea', a: [84, 2], b: [84, 32], w: 5 }, cable('mano', [100, 20]), polea([100, 20]), { t: 'barra', p: 'mano', capa: 'frente' }] },
    pullover_polea: { base: { t: 32, m: 10, p: -6 },
      poses: [{ b: 150, a: 152 }, { b: 6, a: 8 }],
      equipo: [columna(92, 205), cable('mano', [84, 192]), polea([84, 192]), { t: 'barra', p: 'mano', capa: 'frente' }] },
    encogimientos: { vista: 'frente', tiempo: [0.7, 0.5, 0.9, 0.4], base: { m: 4, p: -3, f: 90, b: 5, a: 5 }, poses: [{ e: 0 }, { e: 7 }], equipo: [manc(), manc('2')] },

    // ---------------------------------------------------------------- hombro
    press_militar: { ...sentado, flex: { pie: 1, mano: -1 }, base: { t: -4, ...piesSentado },
      poses: [{ mano: [17, 2], kb: 0.85 }, { mano: [5, 60] }], equipo: [respaldo(14), asiento(-18, 14, 39.5), disco('mano', 8)] },
    elev_laterales: { vista: 'frente', base: { m: 4, p: -3, f: 90 },
      poses: [{ b: 8, a: 12 }, { b: 86, a: 92 }], equipo: [manc(), manc('2')] },
    // boca abajo en un banco inclinado, de lado (así no se confunde con las aperturas): los brazos cuelgan y suben hacia los lados
    pajaro: { flex: { mano: -1 }, base: { t: 45, m: 4, p: -2 }, poses: [{ b: 2, a: 4 }, { b: 30, a: 34, kb: 0.45 }],
      equipo: [{ t: 'linea', a: { j: 'cadera', s: 'tronco', f: 14, a: -2 }, b: { j: 'nuca', s: 'tronco', f: 14, a: 0 }, w: 9 },
        { t: 'linea', a: { j: 'cadera', s: 'tronco', f: 16, a: 8 }, b: { j: 'cadera', dx: 34, dy: -88 }, w: 5 },
        { t: 'linea', a: { j: 'cadera', dx: 6, dy: -40 }, b: { j: 'cadera', dx: 6, dy: -88 }, w: 5 }, manc('2'), manc()] },
    pajaro_polea: { vista: 'frente', base: { m: 6, p: -4, f: 90 },
      poses: [{ b: -26, a: -34 }, { b: 86, a: 90 }],
      equipo: [columna(86, 176), columna(-86, 176), cable('mano', [-82, 142]), cable('mano2', [82, 142]), polea([82, 142]), polea([-82, 142])] },

    // ---------------------------------------------------------------- brazos
    curl_inclinado: { ...sentado, flex: { pie: 1 }, base: { t: -38, ...piesSentado, b: -2 },
      poses: [{ a: -2 }, { a: 150 }], equipo: [respaldo(10), asiento(-16, 28, 39.5), manc('2'), manc()] },
    curl_martillo: { poses: [{ b: 0, a: 0 }, { b: 10, a: 150 }], equipo: [mancP('2'), mancP()] },
    curl_ez: { poses: [{ b: 0, a: 2 }, { b: 12, a: 146 }], equipo: [disco('mano', 9)] },
    curl_manc: { poses: [{ b: 0, a: 0 }, { b: 10, a: 148 }], equipo: [manc('2'), manc()] },
    triceps_overhead: { ...sentado, flex: { pie: 1 }, base: { t: -6, ...piesSentado, b: 172 },
      poses: [{ a: -12 }, { a: -182 }], equipo: [respaldo(4), asiento(-18, 14, 39.5), { t: 'manc', p: 'mano', r: 6.5 }] },
    triceps_cuerda: { base: { t: 12, m: 4, p: -4, b: -4 },
      poses: [{ a: 135 }, { a: -2 }], equipo: [columna(40, 205), cable('mano', [32, 194]), polea([32, 194]), { t: 'barra', p: 'mano', capa: 'frente' }] },
    press_frances: { ancla: ['cadera', 18, 54.5], flex: { pie: 1 }, base: { t: -90, pie: [32, -51], b: 196 },
      poses: [{ a: 192 }, { a: 298 }], equipo: [...banco(-62, 28), disco('mano', 9)] },
    patada_triceps: { ancla: ['cadera', 0, 88], flex: { pie: 1, mano2: 1 }, base: { t: 80, pie: [-6, -84.5], m2: 0, p2: -90, f2: -95, manoA2: [55, 49], b: -80 },
      poses: [{ a: 0 }, { a: -80 }], equipo: [...banco(-20, 72, 41), mancP()] },

    // ---------------------------------------------------------------- piernas
    sentadilla: { flex: { mano: -1 }, base: { manoT: [-6, -14], kb: 0.75 },
      poses: [{ t: 8, m: 0, p: 0 }, { t: 42, m: 88, p: -30 }], tiempo: [1.3, 0.3, 1.2, 0.5],
      equipo: [disco({ j: 'hombro', s: 'tronco', a: -1, f: -10 }, 10.5)] },
    hack_squat: { ancla: ['cadera', 0, 85], flex: { pie: 1, mano: -1 }, base: { t: -32, f: 75, pieA: [30, 8], manoT: [-4, 10], kb: 0.8 },
      poses: [{ pos: [0, 85] }, { pos: [24, 50] }],
      equipo: [{ t: 'linea', a: [8, 34], b: [-50, 127], w: 5 }, { t: 'linea', a: [16, 2], b: [58, 13], w: 5, c: '#8e8e93' }, respaldo(10, -8)] },
    prensa: { ancla: ['cadera', 0, 42], flex: { pie: 1 }, base: { t: -55, f: 225, b: 25, a: 60 },
      poses: [{ pie: [56, 56] }, { pie: [30, 30] }],
      equipo: [{ t: 'linea', a: [18, 70], b: [72, 124], w: 4 }, asiento(-30, 16, 31), respaldo(10),
        { t: 'linea', a: { j: 'tobillo', dx: 7, dy: 0 }, b: { j: 'tobillo', dx: -10, dy: 17 }, w: 6, c: '#8e8e93' }] },
    ext_cuadriceps: { ancla: ['cadera', 0, 55], base: { t: -12, m: 90, b: 10, a: 30 },
      poses: [{ p: -5, f: 82 }, { p: 85, f: 167 }],
      equipo: [asiento(-22, 36, 47), respaldo(8), { t: 'palanca', piv: 'rodilla', p: { j: 'tobillo', s: 'pierna', f: 7, a: -5 }, capa: 'lejos' },
        { t: 'pad', p: { j: 'tobillo', s: 'pierna', f: 7, a: -5 }, capa: 'frente' }] },
    rdl: { flex: { mano: 1 }, poses: [{ t: 4, m: 2, p: -3, mano: [0, -61] }, { t: 62, m: 38, p: -12, mano: [-12, -60] }], tiempo: [1.3, 0.3, 1.2, 0.5], equipo: [disco()] },
    peso_muerto: { flex: { mano: 1 }, poses: [{ t: 62, m: 70, p: -25, manoA: [14, 14] }, { t: 0, m: 0, p: 0, manoA: [14, 76] }], tiempo: [1.2, 0.4, 1.3, 0.5], equipo: [disco('mano', 13)] },
    curl_fem_sentado: { ancla: ['cadera', 0, 55], base: { t: -18, m: 95, b: 10, a: 30 },
      poses: [{ p: 88, f: 170 }, { p: -8, f: 82 }],
      equipo: [asiento(-22, 32, 47), respaldo(8), { t: 'palanca', piv: 'rodilla', p: { j: 'tobillo', s: 'pierna', f: -7, a: -4 }, capa: 'lejos' },
        { t: 'pad', p: { j: 'tobillo', s: 'pierna', f: -7, a: -4 }, capa: 'frente' }, { t: 'pad', p: { j: 'rodilla', s: 'muslo', f: 10, a: -8 }, capa: 'frente' }] },
    curl_fem_tumbado: { ancla: ['cadera', 0, 60], flex: { mano: 1 }, base: { t: 88, c: -12, m: -90, mano: [12, -25] },
      poses: [{ p: -92, f: -10 }, { p: -215, f: -100 }],
      equipo: [...banco(-75, 72, 46), { t: 'palanca', piv: 'rodilla', p: { j: 'tobillo', s: 'pierna', f: -7, a: -4 }, capa: 'lejos' },
        { t: 'pad', p: { j: 'tobillo', s: 'pierna', f: -7, a: -4 }, capa: 'frente' }] },
    gemelos_pie: { ancla: ['punta', 14, 12], flex: { mano: -1 }, base: { mano: [3, 12] }, tiempo: [0.8, 0.4, 1.0, 0.4],
      poses: [{ f: 104 }, { f: 50 }],
      equipo: [{ t: 'caja', r: [6, 0, 32, 9] }, { t: 'linea', a: { j: 'hombro', dy: 9 }, b: { j: 'hombro', dy: 9, dx: -22 }, w: 4, c: '#8e8e93' },
        { t: 'linea', a: [-24, 0], b: [-24, 180], w: 5 }, { t: 'pad', p: { j: 'hombro', dy: 9, dx: -2 }, r: 6, capa: 'frente' }] },
    gemelos_sentado: { ancla: ['cadera', 0, 52], base: { t: 0, b: 40, a: 40 }, tiempo: [0.8, 0.4, 1.0, 0.4],
      poses: [{ m: 90, p: 0, f: 104 }, { m: 106, p: 6, f: 52 }],
      equipo: [{ t: 'caja', r: [48, 0, 70, 11] }, asiento(-20, 18, 41), { t: 'pad', p: { j: 'rodilla', s: 'muslo', f: 9, a: -5 }, r: 6, capa: 'frente' }] },
    hip_thrust: { ancla: ['hombro', 0, 47], flex: { pie: 1, mano: 1 }, base: { pieA: [86, 3.5], manoT: [-46, 15] },
      poses: [{ t: -62, c: -15 }, { t: -92, c: -35 }],
      equipo: [{ t: 'caja', r: [-60, 0, 4, 37] }, disco({ j: 'cadera', s: 'tronco', f: 13, a: 2 }, 10.5)] },
    bulgara: { flex: { pie2: 1 }, base: { pieA2: [-62, 48], f2: -80 },
      poses: [{ t: 12, m: 12, p: -2 }, { t: 24, m: 78, p: -22 }], tiempo: [1.3, 0.3, 1.2, 0.5],
      equipo: [{ t: 'caja', r: [-84, 0, -52, 44] }, manc('2'), manc()] },
    zancadas: { ancla: ['punta2', -6, 1.5], flex: { pie: 1 }, tiempo: [1.4, 0.3, 1.3, 0.5],
      poses: [{ t: 2, m2: 0, p2: 0, f2: 82, pieA: [-18, 3.5] }, { t: 5, m2: -2, p2: -40, f2: 60, pieA: [22, 20] }, { t: 8, m2: 0, p2: -80, f2: 35, pieA: [60, 3.5] }],
      equipo: [manc('2'), manc()] },
    step_up: { ancla: ['tobillo', 34, 38.5], flex: { pie2: 1 }, tiempo: [1.3, 0.3, 1.3, 0.5],
      poses: [{ t: 24, m: 80, p: -18, pieA2: [-8, 3.5] }, { t: 4, m: 0, p: 0, pieA2: [22, 62] }],
      equipo: [{ t: 'caja', r: [18, 0, 58, 35] }, manc('2'), manc()] },
    patada_polea: { ancla: ['tobillo2', 0, 3.5], base: { t: 28, m2: 8, p2: -4, f2: 82, manoA: [54, 110], manoA2: [54, 110] }, flex: { mano: 1, mano2: 1 },
      poses: [{ m: 12, p: 0, f: 82 }, { m: -40, p: -50, f: 20 }],
      equipo: [columna(60, 165), cable('tobillo', [52, 8]), polea([52, 8]), { t: 'pad', p: 'tobillo', r: 3.6, capa: 'frente' }] },
    abductora: { vista: 'frente', ancla: ['cadera', 8, 50], base: { km: 0.3, f: 90, b: 18, a: 6 },
      poses: [{ m: 12, p: -6 }, { m: 42, p: 8 }],
      equipo: [{ t: 'caja', r: [-24, 40, 24, 112] }, asiento(-28, 28, 41), { t: 'pad', p: { j: 'rodilla', dx: 10 }, capa: 'frente' }, { t: 'pad', p: { j: 'rodilla2', dx: -10 }, capa: 'frente' }] },

    // ---------------------------------------------------------------- abdomen
    crunch_polea: { ancla: ['rodilla', 0, 6], flex: { mano: 1 }, base: { p: -90, f: -100, manoT: [6, 9], kb: 0.9 },
      poses: [{ t: 22, c: 8, m: 5 }, { t: 80, c: 34, m: 20 }],
      equipo: [columna(56, 215), cable('mano', [46, 204]), polea([46, 204])] },
    plancha_lateral: { vista: 'frente', ancla: ['codo', 40, 5], base: { b: 0, a: 90, b2: 180, a2: 180, f: 18, f2: -18 }, tiempo: [1.2, 1.2, 1.2, 0.8],
      poses: [{ t: 78, m: -66, p: -66, m2: 66, p2: 66 }, { t: 73, m: -73, p: -73, m2: 73, p2: 73 }], equipo: [] },
    elev_piernas: { ancla: ['cadera', 0, 55], flex: { mano: -1 }, base: { t: -90, mano: [-22, -8] },
      poses: [{ m: 92, p: 92, f: 162 }, { m: 172, p: 170, f: 242 }], equipo: [...banco(-85, 14)] },
  };
  // ---------------------------------------------------------------- importados de free-exercise-db (figuras propias)
  Object.assign(P, {
    // contractora: sentado y visto de frente, los brazos se cierran delante del pecho
    contractora: { vista: 'frente', ancla: ['cadera', 8, 50], base: { km: 0.3, m: 12, p: -6, f: 90 },
      poses: [{ b: 84, a: 92 }, { b: -22, a: -34, kb: 0.55 }], equipo: [{ t: 'caja', r: [-24, 40, 24, 150] }, asiento(-28, 28, 41)] },
    press_pecho_maquina: { ...sentado, flex: { pie: 1, mano: -1 }, base: { t: -6, ...piesSentado },
      poses: [{ mano: [14, -4], kb: 0.8 }, { mano: [58, 2] }], equipo: [respaldo(14), asiento(-18, 14, 39.5), { t: 'barra', p: 'mano', capa: 'frente' }] },
    jalon_ancho: { ...P.jalon_supino },
    remo_maquina: { ancla: ['cadera', 0, 50], flex: { pie: 1, mano: -1 }, base: { t: 14, pie: [40, -48.5] },
      poses: [{ mano: [58, -8] }, { mano: [6, -20], kb: 0.85 }],
      equipo: [asiento(-22, 14, 41), { t: 'linea', a: { j: 'hombro', s: 'tronco', f: 13, a: -22 }, b: { j: 'hombro', s: 'tronco', f: 13, a: 2 }, w: 8 }, { t: 'barra', p: 'mano', capa: 'frente' }] },
    press_hombro_maquina: { ...P.press_militar, equipo: [respaldo(14), asiento(-18, 14, 39.5), { t: 'barra', p: 'mano', capa: 'frente' }] },
    pajaro_maquina: { ...P.pajaro },
    face_pull: { flex: { mano: -1 }, base: { t: -6 }, poses: [{ mano: [56, 12] }, { mano: [12, 24], kb: 0.8 }],
      equipo: [columna(92, 190), cable('mano', [90, 150]), polea([90, 150])] },
    curl_predicador_maquina: { ...sentado, flex: { pie: 1 }, base: { t: 8, ...piesSentado, b: 40 }, poses: [{ a: 44 }, { a: 168 }],
      equipo: [asiento(-18, 14, 39.5), { t: 'linea', a: { j: 'hombro', dx: 6, dy: -4 }, b: { j: 'codo', dx: 4, dy: -6 }, w: 9 }, { t: 'barra', p: 'mano', capa: 'frente' }] },
    sentadilla_multipower: { ...P.sentadilla, equipo: [disco({ j: 'hombro', s: 'tronco', a: -1, f: -10 }, 10.5), columna(-40, 200)] },
    // aductores: como la abductora, pero las piernas se cierran
    aductores_maquina: { ...P.abductora, poses: [{ m: 44, p: 8 }, { m: 10, p: -6 }] },
    gemelos_prensa: { ...P.prensa, poses: [{ pie: [56, 56], f: 245 }, { pie: [56, 56], f: 200 }] },
  });
  window.POSES = P;
})();
