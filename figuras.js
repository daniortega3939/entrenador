// Figuras animadas de los ejercicios: un muñeco sencillo con articulaciones que se interpolan con suavidad.
// Las posturas están en poses.js (window.POSES). Cualquier <svg data-fig="clave"> que aparezca en la página
// se monta y se anima solo mientras está a la vista.
(function () {
  'use strict';
  const L = { tronco: 50, cuello: 13, brazo: 31, ante: 31, muslo: 43, pierna: 42, pie: 14 };
  const W = { tronco: 21, brazo: 8.5, ante: 7.5, muslo: 13.5, pierna: 10, pie: 5.5, cuello: 7 };
  const R_CABEZA = 9.5;
  const COLOR = { cerca: '#d9d9de', lejos: '#6c6c71', principal: '#fa114f', secundario: '#ff9f0a',
    equipo: '#8e8e93', banco: '#3a3a3c', disco: '#2c2c2e', cable: '#636366', suelo: '#3a3a3c', fondo: '#1c1c1e' };
  const BASE = { t: 0, c: 0, e: 0, b: 0, a: 0, m: 0, p: 0, f: 82, kb: 1, km: 1, kt: 1 };

  const rad = (d) => (d * Math.PI) / 180;
  const dir = (a) => [Math.sin(rad(a)), -Math.cos(rad(a))];
  const dirS = (a, s) => [s * Math.sin(rad(a)), -Math.cos(rad(a))];
  const suma = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k];
  const resta = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const largo = (v) => Math.hypot(v[0], v[1]);
  const ccw = (v) => [-v[1], v[0]];
  const cw = (v) => [v[1], -v[0]];
  const unit = (v) => { const l = largo(v) || 1; return [v[0] / l, v[1] / l]; };

  // dos segmentos que llegan a un objetivo; flex elige hacia qué lado se dobla la articulación
  function ik(raiz, obj, l1, l2, flex) {
    const d = resta(obj, raiz); let D = largo(d);
    const max = l1 + l2 - 0.05, min = Math.abs(l1 - l2) + 0.05;
    D = Math.min(Math.max(D, min), max);
    const u = unit(d);
    const a = (l1 * l1 - l2 * l2 + D * D) / (2 * D); const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const n = flex > 0 ? ccw(u) : cw(u);
    return [suma(suma(raiz, u, a), n, h), suma(raiz, u, D)];
  }

  // ---------------------------------------------------------------- postura -> articulaciones
  function esqueleto(def, q) {
    const J = {}; const frente = def.vista === 'frente';
    const P = [0, 0]; const td = dir(180 - q.t); const lt = L.tronco * q.kt;
    J.td = td;
    const rel = []; const abs = [];
    if (!frente) {
      J.cadera = P; J.cadera2 = P;
      J.hombro = suma(P, td, lt + q.e); J.hombro2 = J.hombro;
      J.nuca = suma(P, td, lt);
      J.cabeza = suma(J.nuca, dir(180 - q.t + q.c), L.cuello);
    } else {
      const perp = cw(td); J.perp = perp;
      J.nuca = suma(P, td, lt);
      J.hombro = suma(suma(J.nuca, perp, 14), td, -3 + q.e); J.hombro2 = suma(suma(J.nuca, perp, -14), td, -3 + q.e);
      J.cadera = suma(P, perp, 8); J.cadera2 = suma(P, perp, -8);
      J.cabeza = suma(J.nuca, dir(180 - q.t + q.c), L.cuello + 1 - (q.hc || 0));
    }
    for (const lado of ['', '2']) {
      const s = frente && lado === '2' ? -1 : 1; const D = frente ? (x) => dirS(x, s) : dir;
      const g = (k) => q[k + lado];
      // brazo
      const lb = L.brazo * g('kb'), la = L.ante * g('kb'); const S = J['hombro' + lado];
      const flexB = (def.flex && (def.flex['mano' + lado] ?? def.flex.mano)) || 1;
      if (g('manoA')) abs.push(() => { const [e, m] = ik(J['hombro' + lado], g('manoA'), lb, la, flexB * s); J['codo' + lado] = e; J['mano' + lado] = m; });
      else if (g('mano') || g('manoT')) {
        let o;
        if (g('mano')) o = suma(S, [s * g('mano')[0], g('mano')[1]]);
        else { const [ua, uf] = g('manoT'); o = suma(suma(S, td, ua), cw(td), uf); }
        const [e, m] = ik(S, o, lb, la, flexB * s); J['codo' + lado] = e; J['mano' + lado] = m;
      } else { J['codo' + lado] = suma(S, D(g('b')), lb); J['mano' + lado] = suma(J['codo' + lado], D(g('a')), la); }
      // pierna
      const lm = L.muslo * g('km'), lp = L.pierna; const H = J['cadera' + lado];
      const flexP = (def.flex && (def.flex['pie' + lado] ?? def.flex.pie)) || 1;
      const pieDe = () => { J['punta' + lado] = suma(J['tobillo' + lado], D(g('f')), L.pie); };
      if (g('pieA')) abs.push(() => { const [k, t] = ik(J['cadera' + lado], g('pieA'), lm, lp, flexP * s); J['rodilla' + lado] = k; J['tobillo' + lado] = t; pieDe(); });
      else if (g('pie')) { const [k, t] = ik(H, suma(H, [s * g('pie')[0], g('pie')[1]]), lm, lp, flexP * s); J['rodilla' + lado] = k; J['tobillo' + lado] = t; pieDe(); }
      else { J['rodilla' + lado] = suma(H, D(g('m')), lm); J['tobillo' + lado] = suma(J['rodilla' + lado], D(g('p')), lp); pieDe(); }
    }
    // anclaje: la articulación elegida se queda en su sitio
    const [aj, ax, ay] = def.ancla || ['tobillo', 0, 3.5];
    const destino = q.pos || [ax, ay];
    const off = resta(destino, J[aj]);
    for (const k of Object.keys(J)) if (k !== 'td' && k !== 'perp') J[k] = suma(J[k], off);
    for (const f of abs) f();
    // giro: la figura entera se gira (por ejemplo, tumbada en un banco vista desde arriba)
    if (def.giro) { for (const k of Object.keys(J)) J[k] = girar(J[k], def.giro); J.giro = def.giro; }
    return J;
  }
  const girar = (v, g) => { const r = (g * Math.PI) / 180; return [v[0] * Math.cos(r) - v[1] * Math.sin(r), v[0] * Math.sin(r) + v[1] * Math.cos(r)]; };

  // ---------------------------------------------------------------- interpolación
  const suave = (x) => 0.5 - 0.5 * Math.cos(Math.PI * x);
  function mezcla(a, b, k) {
    const r = {};
    for (const key of Object.keys(a)) {
      const x = a[key], y = b[key];
      if (Array.isArray(x)) r[key] = x.map((v, i) => v + ((y ? y[i] : v) - v) * k);
      else if (typeof x === 'number') r[key] = x + ((y ?? x) - x) * k;
      else r[key] = x;
    }
    return r;
  }
  function completar(def) {
    if (def._poses) return def._poses;
    // el lado lejano copia al cercano salvo que tenga su propia definición de ese brazo o esa pierna
    const GRUPOS = [['b', 'a', 'mano', 'manoT', 'manoA'], ['m', 'p', 'pie', 'pieA'], ['f'], ['kb'], ['km']];
    const propio = { ...(def.base || {}) }; for (const p of def.poses) Object.assign(propio, p);
    def._poses = def.poses.map((p) => {
      const q = { ...BASE, ...(def.base || {}), ...p };
      for (const g of GRUPOS) {
        if (g.some((k) => propio[k + '2'] !== undefined)) { for (const k of g) if (q[k + '2'] === undefined && k in BASE) q[k + '2'] = BASE[k]; }
        else for (const k of g) if (q[k] !== undefined) q[k + '2'] = q[k];
      }
      return q;
    });
    return def._poses;
  }
  function posturaEn(def, tiempo) {
    const poses = completar(def); const n = poses.length;
    if (n === 1) return poses[0];
    const [ida, p1, vuelta, p2] = def.tiempo || [1.1, 0.35, 1.35, 0.5];
    const ciclo = ida + p1 + vuelta + p2; let x = tiempo % ciclo; let s;
    if (x < p2 / 2) s = 0; else if ((x -= p2 / 2) < ida) s = suave(x / ida);
    else if ((x -= ida) < p1) s = 1; else if ((x -= p1) < vuelta) s = 1 - suave(x / vuelta); else s = 0;
    const pos = s * (n - 1); const i = Math.min(n - 2, Math.floor(pos));
    return mezcla(poses[i], poses[i + 1], pos - i);
  }

  // ---------------------------------------------------------------- músculos sobre los segmentos
  // l: 1 delante, -1 detrás, 0 centro (en la vista de frente, 1 es hacia fuera); t: tramo del segmento; w: grosor relativo
  const MAPA = {
    pecho: [{ s: 'tronco', l: 1, t: [0.64, 0.86], w: 0.5 }],
    deltoide_anterior: [{ s: 'brazo', l: 1, t: [0, 0.3], w: 0.62 }],
    deltoide_lateral: [{ s: 'brazo', l: 0, t: [0, 0.3], w: 0.8 }],
    deltoide_posterior: [{ s: 'brazo', l: -1, t: [0, 0.3], w: 0.62 }],
    biceps: [{ s: 'brazo', l: 1, t: [0.38, 0.84], w: 0.6 }],
    braquial: [{ s: 'brazo', l: 0.4, t: [0.55, 0.9], w: 0.55 }],
    triceps: [{ s: 'brazo', l: -1, t: [0.3, 0.86], w: 0.62 }],
    antebrazo: [{ s: 'ante', l: 0, t: [0.08, 0.55], w: 0.75 }],
    serrato: [{ s: 'tronco', l: 0.55, t: [0.5, 0.66], w: 0.36 }],
    recto_abdominal: [{ s: 'tronco', l: 1, t: [0.14, 0.56], w: 0.46 }],
    oblicuos: [{ s: 'tronco', l: 0.3, t: [0.12, 0.48], w: 0.42 }],
    dorsal: [{ s: 'tronco', l: -1, t: [0.42, 0.8], w: 0.5 }],
    trapecio: [{ s: 'tronco', l: -1, t: [0.84, 1.06], w: 0.5 }],
    lumbar: [{ s: 'tronco', l: -1, t: [0.06, 0.38], w: 0.44 }],
    gluteo_mayor: [{ s: 'cadera', l: -1, t: [-0.14, 0.1], w: 0.62 }],
    gluteo_medio: [{ s: 'cadera', l: -0.1, t: [-0.04, 0.14], w: 0.5 }],
    cuadriceps: [{ s: 'muslo', l: 1, t: [0.12, 0.86], w: 0.62 }],
    isquios: [{ s: 'muslo', l: -1, t: [0.2, 0.86], w: 0.6 }],
    aductores: [{ s: 'muslo', l: 0, t: [0.08, 0.5], w: 0.5 }],
    gemelo: [{ s: 'pierna', l: -1, t: [0.08, 0.45], w: 0.66 }],
    soleo: [{ s: 'pierna', l: -1, t: [0.42, 0.78], w: 0.56 }],
  };
  // vista de frente: el tronco usa coordenadas propias (u a lo largo, v hacia el lado)
  const MAPA_FRENTE = {
    pecho: [{ s: 'torso', u: [0.74, 0.78], v: [4.5, 9.5], w: 8 }],
    recto_abdominal: [{ s: 'torso', u: [0.16, 0.58], v: [0, 0], w: 8 }],
    oblicuos: [{ s: 'torso', u: [0.14, 0.46], v: [8.6, 9.6], w: 4 }],
    serrato: [{ s: 'torso', u: [0.55, 0.66], v: [11, 11.5], w: 3.5 }],
    dorsal: [{ s: 'torso', u: [0.46, 0.74], v: [10.5, 12], w: 4 }],
    trapecio: [{ s: 'torso', u: [0.99, 1.03], v: [3.5, 10], w: 5 }],
    deltoide_anterior: [{ s: 'brazo', l: 0, t: [0, 0.3], w: 0.8 }],
    deltoide_lateral: [{ s: 'brazo', l: 0, t: [0, 0.3], w: 0.85 }],
    deltoide_posterior: [{ s: 'brazo', l: 0, t: [0, 0.3], w: 0.8 }],
    biceps: [{ s: 'brazo', l: 0, t: [0.38, 0.84], w: 0.6 }],
    triceps: [{ s: 'brazo', l: 0, t: [0.38, 0.84], w: 0.6 }],
    braquial: [{ s: 'brazo', l: 0, t: [0.55, 0.9], w: 0.5 }],
    antebrazo: [{ s: 'ante', l: 0, t: [0.08, 0.55], w: 0.75 }],
    gluteo_medio: [{ s: 'muslo', l: 1, t: [-0.1, 0.22], w: 0.6 }],
    gluteo_mayor: [{ s: 'muslo', l: 1, t: [-0.05, 0.12], w: 0.5 }],
    aductores: [{ s: 'muslo', l: -1, t: [0.06, 0.52], w: 0.55 }],
    cuadriceps: [{ s: 'muslo', l: 0, t: [0.14, 0.86], w: 0.6 }],
    isquios: [], lumbar: [],
    gemelo: [{ s: 'pierna', l: 0, t: [0.1, 0.42], w: 0.6 }],
    soleo: [{ s: 'pierna', l: 0, t: [0.42, 0.75], w: 0.5 }],
  };
  const SEG = { tronco: ['cadera', 'nuca'], brazo: ['hombro', 'codo'], ante: ['codo', 'mano'], muslo: ['cadera', 'rodilla'], pierna: ['rodilla', 'tobillo'] };

  // ---------------------------------------------------------------- dibujo
  function punto(J, spec) {
    if (Array.isArray(spec)) return J.giro ? girar(spec, J.giro) : spec;
    if (typeof spec === 'string') return J[spec];
    let p = J[spec.j];
    if (spec.s) {
      const [a, b] = SEG[spec.s].map((k) => J[k + (spec.lado || '')]);
      const u = unit(resta(b, a)); const n = spec.s === 'tronco' ? cw(u) : ccw(u);
      p = suma(suma(p, u, spec.a || 0), n, spec.f || 0);
    }
    return [p[0] + (spec.dx || 0), p[1] + (spec.dy || 0)];
  }
  const linea = (a, b, w, c, extra = {}) => ({ tag: 'line', at: { x1: a[0], y1: -a[1], x2: b[0], y2: -b[1], stroke: c, 'stroke-width': w, ...extra } });
  const circ = (p, r, fill, stroke = 'none', sw = 0, extra = {}) => ({ tag: 'circle', at: { cx: p[0], cy: -p[1], r, fill, stroke, 'stroke-width': sw, ...extra } });

  function equipo(def, J, capa, ops) {
    for (const e of def.equipo || []) {
      if ((e.capa || (e.t === 'disco' || e.t === 'manc' || e.t === 'mancP' ? 'frente' : 'fondo')) !== capa) continue;
      if (e.t === 'linea') ops.push(linea(punto(J, e.a), punto(J, e.b), e.w || 6, e.c || COLOR.banco, { 'stroke-linecap': e.cap || 'round' }));
      else if (e.t === 'cable') { const a = punto(J, e.a), b = punto(J, e.b); ops.push(linea(a, b, 1.6, COLOR.cable)); }
      else if (e.t === 'polea') ops.push(circ(punto(J, e.p), e.r || 4, COLOR.disco, COLOR.equipo, 1.8));
      else if (e.t === 'pad') ops.push(circ(punto(J, e.p), e.r || 5.5, COLOR.banco, COLOR.equipo, 1.2));
      else if (e.t === 'barra') ops.push(circ(punto(J, e.p), e.r || 2.6, COLOR.equipo));
      else if (e.t === 'disco') { const p = punto(J, e.p); ops.push(circ(p, e.r || 10.5, COLOR.disco, COLOR.equipo, 2), circ(p, 2.4, COLOR.equipo)); }
      else if (e.t === 'manc') { const p = punto(J, e.p); ops.push(circ(p, e.r || 5.2, COLOR.disco, COLOR.equipo, 2)); }
      else if (e.t === 'mancP') {
        const lado = e.lado || ''; const m = J['mano' + lado]; const u = unit(resta(m, J['codo' + lado])); const n = ccw(u); const h = e.h || 7;
        const a = suma(m, n, h), b = suma(m, n, -h);
        ops.push(linea(a, b, 2.6, COLOR.equipo), linea(suma(a, u, -3.4), suma(a, u, 3.4), 5, COLOR.equipo), linea(suma(b, u, -3.4), suma(b, u, 3.4), 5, COLOR.equipo));
      } else if (e.t === 'palanca') {
        const piv = punto(J, e.piv), p = punto(J, e.p); const u = unit(resta(p, piv)); const fin = suma(p, u, e.ext || 0);
        ops.push(linea(piv, fin, e.w || 3.5, COLOR.equipo), circ(piv, 3, COLOR.equipo));
        if (e.r) ops.push(circ(fin, e.r, COLOR.disco, COLOR.equipo, 2), circ(fin, 2.2, COLOR.equipo));
      } else if (e.t === 'caja') {
        const [x1, y1, x2, y2] = e.r;
        ops.push({ tag: 'rect', at: { x: Math.min(x1, x2), y: -Math.max(y1, y2), width: Math.abs(x2 - x1), height: Math.abs(y2 - y1), rx: 3, fill: COLOR.banco } });
      }
    }
  }

  // ---------------------------------------------------------------- formas del cuerpo
  // radio al principio y al final de cada segmento: los miembros se estrechan como en un maniquí
  const R = { brazo: [5.3, 3.9], ante: [4.2, 2.9], muslo: [8.6, 5.2], pierna: [5.3, 3.0] };
  const svgPts = (pts) => pts.map((p) => `${p[0].toFixed(2)},${(-p[1]).toFixed(2)}`);
  const poligono = (pts) => 'M' + svgPts(pts).join('L') + 'Z';
  // curva cerrada suave que pasa por los puntos (Catmull-Rom convertida a Bézier)
  function curva(pts) {
    const n = pts.length; const q = (i) => pts[(i + n) % n]; let d = `M${q(0)[0].toFixed(2)},${(-q(0)[1]).toFixed(2)}`;
    for (let i = 0; i < n; i++) {
      const p0 = q(i - 1), p1 = q(i), p2 = q(i + 1), p3 = q(i + 2);
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${c1[0].toFixed(2)},${(-c1[1]).toFixed(2)} ${c2[0].toFixed(2)},${(-c2[1]).toFixed(2)} ${p2[0].toFixed(2)},${(-p2[1]).toFixed(2)}`;
    }
    return d + 'Z';
  }
  // dos círculos unidos por sus tangentes: un segmento que se estrecha con los extremos redondeados
  function cono(a, b, ra, rb) {
    const d = resta(b, a); const D = Math.max(largo(d), 0.01); const u = [d[0] / D, d[1] / D]; const pp = ccw(u);
    const sp = Math.max(-0.95, Math.min(0.95, (ra - rb) / D)); const cp = Math.sqrt(1 - sp * sp);
    const n1 = [sp * u[0] + cp * pp[0], sp * u[1] + cp * pp[1]], n2 = [sp * u[0] - cp * pp[0], sp * u[1] - cp * pp[1]];
    const pts = [];
    const arco = (c, r, de, a2, via, pasos) => {
      const a0 = Math.atan2(de[1], de[0]); let dl = Math.atan2(a2[1], a2[0]) - a0;
      while (dl <= -Math.PI) dl += 2 * Math.PI; while (dl > Math.PI) dl -= 2 * Math.PI;
      let dv = Math.atan2(via[1], via[0]) - a0; while (dv <= -Math.PI) dv += 2 * Math.PI; while (dv > Math.PI) dv -= 2 * Math.PI;
      if (Math.sign(dv) !== Math.sign(dl)) dl = dl > 0 ? dl - 2 * Math.PI : dl + 2 * Math.PI;
      for (let i = 0; i <= pasos; i++) { const t = a0 + (dl * i) / pasos; pts.push([c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]); }
    };
    arco(b, rb, n1, n2, u, 7); arco(a, ra, n2, n1, [-u[0], -u[1]], 9);
    return pts;
  }
  const forma = (pts, fill, extra = {}) => ({ tag: 'path', pts, at: { d: poligono(pts), fill, ...extra } });
  const elipse = (c, rx, ry, ang, fill, extra = {}) => ({ tag: 'ellipse', pts: [[c[0] - rx, c[1] - rx], [c[0] + rx, c[1] + rx]],
    at: { cx: c[0], cy: -c[1], rx, ry, transform: `rotate(${(-ang).toFixed(1)} ${c[0].toFixed(2)} ${(-c[1]).toFixed(2)})`, fill, ...extra } });
  const angulo = (v) => (Math.atan2(v[1], v[0]) * 180) / Math.PI;

  // contorno del tronco en sus propios ejes: u a lo largo (0 cadera, 1 base del cuello), v hacia delante (o hacia el lado)
  const PERFIL = [[-0.1, 2.5], [0.04, 7.6], [0.3, 8.3], [0.52, 8.7], [0.7, 10.4], [0.86, 9], [0.97, 5.8], [1.02, 2.4], [1.02, -2.6],
    [0.97, -6.2], [0.86, -9.3], [0.64, -10.1], [0.4, -8.3], [0.2, -7.5], [0.04, -10.4], [-0.1, -9], [-0.17, -3]];
  const FRENTE = [[-0.12, 0], [-0.08, 12.5], [0.12, 13.6], [0.38, 11.4], [0.6, 13.2], [0.82, 16.6], [0.95, 17.2], [1.02, 12], [1.07, 5.2]];

  function musculos(def, J, segmento, lado, lejos, ops, frente) {
    const sets = [[def.principal || [], COLOR.principal], [def.secundario || [], COLOR.secundario]];
    for (const [lista, col] of sets) for (const m of lista) for (const z of ((frente ? MAPA_FRENTE : MAPA)[m] || [])) {
      if (z.s !== segmento) continue;
      const op = lejos ? 0.5 : 0.95;
      if (segmento === 'torso') {
        for (const s of z.v[0] === 0 && z.v[1] === 0 ? [1] : [1, -1]) {
          const pt = (u, v) => suma(suma(J.cadera0, J.td, u * L.tronco * J.kt), J.perp, s * v);
          const p0 = pt(z.u[0], z.v[0]), p1 = pt(z.u[1], z.v[1]); const c = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
          ops.push(elipse(c, largo(resta(p1, p0)) / 2 + z.w / 2, z.w / 2, angulo(resta(p1, p0)), col, { opacity: op }));
        }
        continue;
      }
      const geo = segmento === 'cadera' ? 'tronco' : segmento;
      const [ka, kb] = SEG[geo]; const a = J[ka + lado], b = J[kb + lado]; const v = resta(b, a); const lg = largo(v); const u = unit(v);
      let n = geo === 'tronco' ? cw(u) : ccw(u); if (frente && lado === '2') n = cw(u);
      const tm = (z.t[0] + z.t[1]) / 2;
      const r = geo === 'tronco' ? 9.2 : R[segmento][0] + (R[segmento][1] - R[segmento][0]) * Math.max(0, Math.min(1, tm));
      const ry = r * z.w * 0.98; const off = z.l * (r - ry) * 0.95;
      const c = suma(suma(a, u, tm * lg), n, off);
      ops.push(elipse(c, Math.max(ry, ((z.t[1] - z.t[0]) * lg) / 2 + ry * 0.4), ry, angulo(u), col, { opacity: op }));
    }
  }

  function dibujar(def, q) {
    const J = esqueleto(def, q); const ops = []; const frente = def.vista === 'frente';
    J.kt = q.kt; J.cadera0 = frente ? suma(J.cadera, J.perp, -8) : J.cadera;
    const lejos = (c) => c === COLOR.lejos;
    // cada miembro se dibuja como varias formas (huesos que se estrechan y vientres musculares). Primero va el
    // contorno oscuro de las piezas alejadas del tronco (así no se marca una raya en el hombro ni en la cadera) y luego el relleno
    const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    const miembro = (piezas, c, extra) => {
      const hacer = (p, fill, x) => (p.el ? elipse(...p.el, fill, x) : forma(cono(...p.cono), fill, x));
      if (!lejos(c)) for (const p of piezas) if (p.borde !== false) ops.push(hacer(p, 'none', { stroke: COLOR.fondo, 'stroke-width': 3, 'stroke-linejoin': 'round' }));
      for (const p of piezas) ops.push(hacer(p, c, {}));
      if (extra) extra();
    };
    const pierna = (lado, c) => {
      const [h, k, t, pt] = ['cadera', 'rodilla', 'tobillo', 'punta'].map((x) => J[x + lado]);
      const fd = unit(resta(pt, t)); const talon = suma(t, fd, frente ? 0 : -3.2);
      const um = unit(resta(k, h)), up = unit(resta(t, k));
      const piezas = [
        { cono: [h, k, ...R.muslo], borde: false },
        { cono: [lerp(h, k, 0.4), k, 7.4, R.muslo[1]] },
        { el: [suma(lerp(h, k, 0.5), ccw(um), 0.8), 15, 7.6, angulo(um)], borde: false },
        { cono: [k, t, ...R.pierna] },
        { cono: [talon, pt, frente ? 3.2 : 3.7, 2.3] },
      ];
      if (!frente) piezas.push({ el: [suma(lerp(k, t, 0.3), ccw(up), -1.6), 10, 4.6, angulo(up)] });
      miembro(piezas, c, () => { musculos(def, J, 'muslo', lado, lejos(c), ops, frente); musculos(def, J, 'pierna', lado, lejos(c), ops, frente); });
    };
    const brazo = (lado, c) => {
      const [s, e, m] = ['hombro', 'codo', 'mano'].map((x) => J[x + lado]);
      const ub = unit(resta(e, s)), ua = unit(resta(m, e));
      const piezas = [
        { cono: [s, e, 5.6, 3.6], borde: false },                                   // hombro: sin contorno
        { cono: [lerp(s, e, 0.45), e, 4.7, 3.6] },
        { el: [lerp(s, e, 0.56), 8.5, 4.6, angulo(ub)] },                           // bíceps y tríceps
        { el: [suma(s, ub, 3.2), 7.2, 6.4, angulo(ub)], borde: false },             // deltoides
        { cono: [e, m, 3.7, 2.5] },
        { el: [lerp(e, m, 0.3), 8.4, 4.1, angulo(ua)] },                            // antebrazo
        { el: [suma(m, ua, 2.6), 4.4, 3.1, angulo(ua)] },                           // mano
      ];
      miembro(piezas, c, () => { musculos(def, J, 'brazo', lado, lejos(c), ops, frente); musculos(def, J, 'ante', lado, lejos(c), ops, frente); });
    };
    const cabeza = () => {
      const u = unit(resta(J.cabeza, J.nuca));
      ops.push(forma(cono(J.nuca, suma(J.nuca, u, L.cuello * 0.55), 4.6, 4.1), COLOR.cerca));
      ops.push(elipse(suma(J.cabeza, u, 0.6), 8.6, 9.8, angulo(u) - 90, COLOR.cerca));
    };
    // sombra en el suelo bajo los pies
    if (def.suelo !== false) {
      const pies = [J.tobillo, J.tobillo2, J.punta, J.punta2].filter((p) => p[1] < 14);
      if (pies.length) {
        const xs = pies.map((p) => p[0]); const c = [(Math.min(...xs) + Math.max(...xs)) / 2, 0.6];
        ops.push(elipse(c, (Math.max(...xs) - Math.min(...xs)) / 2 + 14, 2.4, 0, '#000', { opacity: 0.45 }));
      }
    }
    equipo(def, J, 'fondo', ops);
    if (!frente) {
      pierna('2', COLOR.lejos); brazo('2', COLOR.lejos); equipo(def, J, 'lejos', ops);
      cabeza();
      const lt = L.tronco * J.kt; const fr = cw(J.td);
      const pts = PERFIL.map(([u, v]) => suma(suma(J.cadera, J.td, u * lt + (u > 0.8 ? q.e : 0)), fr, v));
      ops.push({ tag: 'path', pts, at: { d: curva(pts), fill: COLOR.cerca } });
      musculos(def, J, 'tronco', '', false, ops, false);
      equipo(def, J, 'medio', ops); pierna('', COLOR.cerca); musculos(def, J, 'cadera', '', false, ops, false); brazo('', COLOR.cerca);
    } else {
      pierna('', COLOR.cerca); pierna('2', COLOR.cerca); equipo(def, J, 'lejos', ops);
      cabeza();
      const lt = L.tronco * J.kt;
      const lado = (s) => FRENTE.map(([u, v]) => suma(suma(J.cadera0, J.td, u * lt + (u > 0.8 ? q.e : 0)), J.perp, s * v));
      const pts = [...lado(1), ...lado(-1).reverse().slice(1, -1)];
      ops.push({ tag: 'path', pts, at: { d: curva(pts), fill: COLOR.cerca } });
      musculos(def, J, 'torso', '', false, ops, true);
      equipo(def, J, 'medio', ops); brazo('', COLOR.cerca); brazo('2', COLOR.cerca);
    }
    equipo(def, J, 'frente', ops);
    return ops;
  }

  // caja que contiene todo el movimiento, para que la figura no cambie de tamaño
  function encuadre(def) {
    if (def._vb) return def._vb;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const ver = (x, y, r) => { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); };
    const [ida, p1, vuelta, p2] = def.tiempo || [1.1, 0.35, 1.35, 0.5]; const ciclo = ida + p1 + vuelta + p2;
    for (let i = 0; i <= 24; i++) for (const o of dibujar(def, posturaEn(def, (ciclo * i) / 24))) {
      const a = o.at;
      if (o.tag === 'line') { const r = a['stroke-width'] / 2; ver(a.x1, a.y1, r); ver(a.x2, a.y2, r); }
      else if (o.tag === 'circle') ver(a.cx, a.cy, a.r + a['stroke-width'] / 2);
      else if (o.tag === 'rect') { ver(a.x, a.y, 0); ver(a.x + a.width, a.y + a.height, 0); }
      else if (o.pts) for (const p of o.pts) ver(p[0], -p[1], 1);
    }
    if (def.suelo !== false) ver(x0, 0, 0);
    const m = 7; def._vb = [x0 - m, y0 - m, x1 - x0 + 2 * m, y1 - y0 + 2 * m];
    return def._vb;
  }

  // ---------------------------------------------------------------- montaje en la página
  const NS = 'http://www.w3.org/2000/svg';
  const vivas = new Set(); let rafId = 0; const t0 = performance.now();
  const visibles = new Set();
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => {
    for (const e of es) { if (e.isIntersecting) visibles.add(e.target); else visibles.delete(e.target); }
    arrancar();
  }) : null;
  const quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function pintar(svg, ops) {
    let els = svg._els;
    const firma = ops.map((o) => o.tag).join();
    if (!els || svg._firma !== firma) {
      svg._firma = firma;
      svg.querySelectorAll('.f').forEach((n) => n.remove());
      els = svg._els = ops.map((o) => { const n = document.createElementNS(NS, o.tag); n.setAttribute('class', 'f'); svg.appendChild(n); return n; });
    }
    ops.forEach((o, i) => { const n = els[i]; for (const [k, v] of Object.entries(o.at)) n.setAttribute(k, typeof v === 'number' ? +v.toFixed(2) : v); });
  }

  function montar(svg) {
    const clave = svg.dataset.fig; const def = (window.POSES || {})[clave];
    if (!def || svg._fig) return;
    const ej = window.DATOS && window.DATOS.ejercicios && window.DATOS.ejercicios[clave];
    if (ej && !def.principal) { def.principal = ej.principal; def.secundario = ej.secundario; }
    svg._fig = def; const vb = encuadre(def);
    svg.setAttribute('viewBox', vb.map((v) => +v.toFixed(1)).join(' '));
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    if (def.suelo !== false) {
      const s = document.createElementNS(NS, 'line');
      for (const [k, v] of Object.entries({ x1: vb[0], x2: vb[0] + vb[2], y1: 0.8, y2: 0.8, stroke: COLOR.suelo, 'stroke-width': 1.6 })) s.setAttribute(k, v);
      svg.appendChild(s);
    }
    pintar(svg, dibujar(def, posturaEn(def, svg.dataset.t ? +svg.dataset.t : 0)));
    if (svg.dataset.t) return; // fotograma fijo
    vivas.add(svg); if (io) io.observe(svg); else visibles.add(svg);
    arrancar();
  }

  function arrancar() { if (!rafId && !quieto && visibles.size) rafId = requestAnimationFrame(paso); }
  function paso(ahora) {
    rafId = 0; const t = (ahora - t0) / 1000;
    for (const svg of vivas) {
      if (!svg.isConnected) { vivas.delete(svg); visibles.delete(svg); if (io) io.unobserve(svg); continue; }
      if (!visibles.has(svg)) continue;
      pintar(svg, dibujar(svg._fig, posturaEn(svg._fig, t)));
    }
    arrancar();
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) arrancar(); });

  function revisar(raiz) { (raiz.querySelectorAll ? raiz : document).querySelectorAll('svg[data-fig]').forEach(montar); }
  new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.matches && n.matches('svg[data-fig]')) montar(n); else revisar(n); } })
    .observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', () => revisar(document));

  window.Figuras = { montar, revisar, hay: (c) => !!(window.POSES || {})[c] };
})();
