/* Entrenador: web app de rutinas sobre Framework7 (tema iOS) con estética de Apple Fitness.
   Pensada para ser muy sencilla: abres, ves qué toca, pulsas Empezar y marcas lo que haces.
   Los datos se guardan en localStorage. */
(() => {
  'use strict';
  const D = window.DATOS;
  const DIAS_POSIBLES = [2, 3, 4, 5, 6]; // días por semana que se pueden elegir
  const CLAVE = 'entrenador.v1';
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (v) => { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) ? n : null; };
  const fmt = (n) => (n == null ? '' : (Math.round(n * 100) / 100).toString().replace('.', ','));
  const ahoraISO = () => new Date().toISOString();
  const fechaCorta = (t) => new Date(t).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
  const mayus = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const deIso = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const sumar = (s, n) => { const d = deIso(s); d.setDate(d.getDate() + n); return iso(d); };
  const hoy = () => iso(new Date());
  const isoDeInstante = (t) => iso(new Date(t));
  const DIAS_CORTOS = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
  const nombreFecha = (s) => deIso(s).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  const haceCuanto = (t) => { const d = Math.round((deIso(hoy()) - deIso(isoDeInstante(t))) / 86400000); return d === 0 ? 'hoy' : d === 1 ? 'ayer' : `hace ${d} días`; };
  const ic = (n) => `<i class="f7-icons">${n}</i>`;
  const COLORES = ['rosa', 'lima', 'cian', 'amarillo', 'morado', 'naranja'];
  const HEX = { rosa: '#fa114f', lima: '#a6ff00', cian: '#00e5ff', amarillo: '#ffd60a', morado: '#bf5af2', naranja: '#ff9f0a' };
  const OSCURO = new Set(['lima', 'cian', 'amarillo']);

  // ---------------------------------------------------------------- estado
  // ---------------------------------------------------------------- MI RUTINA: datos y lógica
  // Cada día es de un tipo y tiene huecos (press de pecho, remo, curl femoral...). En cada hueco solo caben los
  // ejercicios de ese hueco, así que la rutina se personaliza sin perder la lógica.
  const TIPOS_DIA = {
    tiron: { nombre: 'Tirón', huecos: ['espalda_vertical', 'espalda_horizontal', 'espalda_horizontal', 'hombro_posterior', 'biceps'], extra: ['biceps', 'espalda_vertical', 'trapecio', 'abdomen'] },
    empuje: { nombre: 'Empuje', huecos: ['pecho_press', 'pecho_press', 'pecho_aisl', 'hombro_lateral', 'triceps'], extra: ['hombro_press', 'triceps', 'hombro_lateral', 'abdomen'] },
    pierna_cuad: { nombre: 'Pierna (cuádriceps)', huecos: ['cuad_press', 'bisagra', 'cuad_press', 'isquios_curl', 'gemelos'], extra: ['cuad_aisl', 'unilateral', 'aductores', 'abdomen'] },
    pierna_gluteo: { nombre: 'Pierna (glúteo)', huecos: ['gluteo', 'unilateral', 'cuad_aisl', 'isquios_curl', 'gluteo_medio'], extra: ['gemelos', 'bisagra', 'gluteo', 'aductores', 'abdomen'] },
    pierna: { nombre: 'Pierna completa', huecos: ['cuad_press', 'gluteo', 'bisagra', 'cuad_aisl', 'gemelos'], extra: ['isquios_curl', 'unilateral', 'gluteo_medio', 'aductores', 'abdomen'] },
    pierna_ligera: { nombre: 'Pierna (ligera)', huecos: ['gluteo:3', 'cuad_aisl:3', 'isquios_curl:3', 'gemelos:3'], extra: ['unilateral', 'gluteo_medio', 'aductores', 'abdomen'] },
    tiron2: { nombre: 'Tirón (ligero)', huecos: ['espalda_vertical:3', 'espalda_horizontal:3', 'hombro_posterior:3', 'biceps:3', 'abdomen:3'], extra: ['espalda_horizontal', 'biceps', 'trapecio'] },
    empuje2: { nombre: 'Empuje (ligero)', huecos: ['pecho_press:3', 'pecho_aisl:3', 'hombro_press:3', 'triceps:3', 'abdomen:3'], extra: ['hombro_lateral', 'triceps', 'pecho_press'] },
    torso: { nombre: 'Torso (tirón)', huecos: ['espalda_vertical', 'pecho_press', 'espalda_horizontal', 'hombro_lateral', 'biceps'], extra: ['triceps', 'pecho_aisl', 'hombro_posterior', 'abdomen'] },
    torso2: { nombre: 'Torso (empuje)', huecos: ['pecho_press', 'espalda_horizontal', 'pecho_aisl', 'hombro_posterior', 'triceps'], extra: ['espalda_vertical', 'hombro_lateral', 'biceps', 'abdomen'] },
    brazos: { nombre: 'Hombro y brazos', huecos: ['hombro_press', 'hombro_lateral', 'hombro_posterior', 'biceps', 'triceps'], extra: ['biceps', 'triceps', 'trapecio', 'abdomen'] },
    completo: { nombre: 'Cuerpo completo A', huecos: ['cuad_press', 'pecho_press', 'espalda_horizontal', 'bisagra:3', 'hombro_lateral:3', 'biceps:3'], extra: ['espalda_vertical', 'triceps', 'gemelos', 'abdomen'] },
    completo2: { nombre: 'Cuerpo completo B', huecos: ['unilateral', 'espalda_vertical', 'pecho_press', 'isquios_curl:3', 'triceps:3', 'gemelos'], extra: ['espalda_horizontal', 'hombro_lateral', 'biceps', 'abdomen'] },
    completo3: { nombre: 'Cuerpo completo C', huecos: ['gluteo', 'espalda_horizontal', 'pecho_press:3', 'hombro_posterior:3', 'cuad_aisl:3', 'gemelos:3'], extra: ['espalda_vertical', 'biceps', 'triceps', 'abdomen'] },
  };
  const HUECO_NOMBRE = { pecho_press: 'Press de pecho', pecho_aisl: 'Aperturas de pecho', espalda_vertical: 'Jalón o dominada', espalda_horizontal: 'Remo',
    hombro_press: 'Press de hombro', hombro_lateral: 'Hombro lateral', hombro_posterior: 'Hombro posterior', trapecio: 'Trapecio', biceps: 'Bíceps', triceps: 'Tríceps',
    cuad_press: 'Sentadilla o prensa', cuad_aisl: 'Extensión de cuádriceps', unilateral: 'A una pierna', bisagra: 'Peso muerto', isquios_curl: 'Curl femoral',
    gluteo: 'Glúteo', gluteo_medio: 'Glúteo medio', aductores: 'Aductores', gemelos: 'Gemelos', abdomen: 'Abdomen' };
  const PESADO = new Set(['pecho_press', 'espalda_vertical', 'espalda_horizontal', 'hombro_press', 'cuad_press', 'bisagra', 'unilateral', 'gluteo']);
  const recetaHueco = (h) => (PESADO.has(h) ? { reps: '6-10', rir: '2', descanso: '2-3 min' } : { reps: '10-15', rir: '1', descanso: '60-90 s' });
  // puntos de partida: cada uno con un reparto pensado para cada número de días
  // repartos comprobados: cada músculo dentro de su rango de series semanal (los avisos del editor salen vacíos),
  // salvo con 2 días (no llega a todo) y la mitad del cuerpo que va en mantenimiento en los enfoques con prioridad
  const ENFOQUES = {
    equilibrada: { nombre: 'Equilibrada', desc: 'Todo el cuerpo por igual', icono: 'circle_lefthalf_fill', dias: {
      2: ['completo', 'completo2'], 3: ['completo', 'completo2', 'completo3'], 4: ['tiron', 'empuje', 'pierna_cuad', 'pierna_gluteo'],
      5: ['tiron', 'empuje', 'pierna_cuad', 'pierna_gluteo', 'torso*3'], 6: ['tiron', 'empuje', 'pierna_cuad', 'tiron2', 'empuje2', 'pierna_gluteo'] } },
    inferior: { nombre: 'Más pierna y glúteo', desc: 'Prioridad al tren inferior', icono: 'flame_fill', dias: {
      2: ['completo3', 'completo2'], 3: ['pierna_gluteo', 'torso', 'pierna_cuad'], 4: ['pierna_gluteo', 'torso', 'pierna_cuad', 'torso2'],
      5: ['pierna_gluteo*3', 'tiron', 'pierna_cuad*3', 'empuje', 'pierna_ligera'], 6: ['pierna_gluteo*3', 'tiron', 'pierna_cuad*3', 'empuje', 'pierna_ligera', 'torso*3'] } },
    superior: { nombre: 'Más tren superior', desc: 'Pecho, espalda, hombro y brazos', icono: 'bolt_fill', dias: {
      2: ['completo', 'completo2'], 3: ['torso', 'pierna', 'torso2'], 4: ['tiron', 'empuje', 'pierna', 'torso*3'],
      5: ['tiron', 'empuje', 'pierna', 'tiron2', 'empuje2'], 6: ['tiron', 'empuje', 'pierna_cuad', 'tiron2', 'empuje2', 'pierna_gluteo*3'] } },
    completo: { nombre: 'Cuerpo completo', desc: 'Todo el cuerpo cada día, ideal con pocos días', icono: 'person_fill', dias: {
      2: ['completo', 'completo2'], 3: ['completo', 'completo2', 'completo3'], 4: ['completo*3', 'completo2*3', 'completo3*3', 'completo2*3'] } },
  };
  let enfoqueElegido = 'equilibrada';
  const SEMANA_PLAN = { 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 6], 5: [1, 2, 3, 5, 6], 6: [1, 2, 3, 4, 5, 6] };
  const ejerciciosDe = (h) => Object.values(D.ejercicios).filter((e) => e.hueco === h).sort((a, b) => (a.hueco_orden ?? 99) - (b.hueco_orden ?? 99)); // los clásicos primero
  function elegirEj(h, usados) { const l = ejerciciosDe(h); const e = l.find((x) => !usados.has(x.clave)) || l[0]; usados.add(e.clave); return e.clave; }
  function diaPersonal(spec, usados = new Set()) {
    const [tipo, todas] = spec.split('*');
    return { tipo, ejercicios: TIPOS_DIA[tipo].huecos.map((x) => { const [h, n] = x.split(':'); return { hueco: h, ej: elegirEj(h, usados), series: Number(todas || n || 4) }; }) };
  }
  function plantillaPersonal(n, enfoque = 'equilibrada') { const usados = new Set(); const dias = ENFOQUES[enfoque].dias[n].map((t) => diaPersonal(t, usados));
    return { enfoque, dias, base: JSON.stringify(dias) }; }
  // has cambiado algo respecto al punto de partida
  const editada = (pp) => !!pp && !!pp.base && JSON.stringify(pp.dias) !== pp.base;
  function rutinaPersonal(pp) {
    const dias = pp.dias.map((d, i) => {
      const ejs = d.ejercicios.filter((x) => D.ejercicios[x.ej]).map((x) => ({ ej: x.ej, series: x.series, ...recetaHueco(x.hueco), tempo: '3-0-1' }));
      const prin = {}, sec = {};
      for (const e of ejs) { const ej = D.ejercicios[e.ej]; ej.principal.forEach((m) => { prin[m] = (prin[m] || 0) + e.series; }); ej.secundario.forEach((m) => { sec[m] = (sec[m] || 0) + e.series; }); }
      const total = ejs.reduce((t, e) => t + e.series, 0);
      return { id: `personal_d${i + 1}`, nombre: `Día ${i + 1}: ${TIPOS_DIA[d.tipo].nombre}`, enfoque: '', duracion: `${Math.round(total * 2.9)} min`, ejercicios: ejs, principales: prin, secundarios: sec };
    });
    return { id: 'personal', familia: 'personal', dias_por_semana: dias.length, corto: `Mi rutina, ${dias.length} días`, titulo: 'Mi rutina',
      subtitulo: dias.map((d) => d.nombre.replace(/^Día \d+:\s*/, '')).join(', '), dias_semana: SEMANA_PLAN[dias.length] || [], dias };
  }
  function instalarPersonal(estado) {
    const i = D.rutinas.findIndex((r) => r.id === 'personal'); if (i >= 0) D.rutinas.splice(i, 1);
    if (estado.personal && estado.personal.dias && estado.personal.dias.length) D.rutinas.push(rutinaPersonal(estado.personal));
  }
  // series por grupo muscular en la semana (1 si es principal y 0,5 si ayuda, como en los PDF) y en cuántos días se entrena
  function volumenSemanal(r) {
    const vol = {}; const dias = {};
    r.dias.forEach((d, k) => { for (const e of d.ejercicios) { const ej = D.ejercicios[e.ej]; const g = {};
      ej.principal.forEach((m) => { g[D.musculos[m].grupo] = 1; (dias[D.musculos[m].grupo] = dias[D.musculos[m].grupo] || new Set()).add(k); });
      ej.secundario.forEach((m) => { const x = D.musculos[m].grupo; g[x] = Math.max(g[x] || 0, 0.5); });
      for (const x in g) vol[x] = (vol[x] || 0) + g[x] * e.series; } });
    return { vol, dias };
  }

  let E = cargar();
  function cargar() {
    let e = null;
    try { e = JSON.parse(localStorage.getItem(CLAVE)); } catch (_) { /* nada */ }
    if (!e || !e.historial) e = { historial: [], activa: null, inicioBloque: null, sonido: true };
    return migrar(e);
  }
  // cada tipo de rutina (familia) tiene versiones para algunos días por semana; si la guardada ya no existe, la app pregunta
  function personas() { return [...new Set(D.rutinas.map((r) => r.familia))]; }
  function nombrePersona(f) { const r = D.rutinas.find((x) => x.familia === f); return r ? r.corto.split(',')[0] : f; }
  function diasDe(f) { return D.rutinas.filter((r) => r.familia === f).map((r) => r.dias_por_semana).sort((a, b) => a - b); }
  function migrar(e) {
    instalarPersonal(e);
    const antes = { dani: 'equilibrada', cristina: 'gluteo' };
    if (antes[e.familia]) e.familia = antes[e.familia];
    const ids = (id) => String(id || '').replace(/^dani_/, 'equilibrada_').replace(/^cristina_/, 'gluteo_');
    for (const x of e.historial) x.diaId = ids(x.diaId);
    if (e.activa) e.activa.diaId = ids(e.activa.diaId);
    if (!personas().includes(e.familia)) e.familia = null;
    if (!DIAS_POSIBLES.includes(e.dias)) e.dias = 4;
    if (e.familia && personas().includes(e.familia) && !diasDe(e.familia).includes(e.dias)) e.dias = diasDe(e.familia)[0];
    delete e.cal; delete e.rutinaId; delete e.semanaManual;
    if (e.activa && !D.rutinas.some((r) => r.dias.some((d) => d.id === e.activa.diaId))) e.activa = null;
    return e;
  }
  const guardar = () => localStorage.setItem(CLAVE, JSON.stringify(E));

  const rutina = () => rutinaDe(E.familia);
  function rutinaDe(f) { const rs = D.rutinas.filter((r) => r.familia === f); if (!rs.length) return D.rutinas[0];
    return rs.find((r) => r.dias_por_semana === E.dias) || [...rs].sort((a, b) => Math.abs(a.dias_por_semana - E.dias) - Math.abs(b.dias_por_semana - E.dias) || b.dias_por_semana - a.dias_por_semana)[0]; }
  const buscarDia = (diaId) => { for (const r of D.rutinas) for (const d of r.dias) if (d.id === diaId) return { r, d }; return null; };
  const colorDia = (diaId) => { const b = buscarDia(diaId); return b ? COLORES[b.r.dias.indexOf(b.d) % COLORES.length] : 'rosa'; };
  const usarColor = (c) => { const st = document.documentElement.style; st.setProperty('--dia', HEX[c]); st.setProperty('--dia-texto', OSCURO.has(c) ? '#000' : '#fff'); };
  const nombreCorto = (d) => d.nombre.replace(/^Día \d+:\s*/, '');
  const numDia = (d) => (d.nombre.match(/^Día (\d+)/) || [])[1] || '';
  const disco = (diaId, t = 36, texto) => { const c = colorDia(diaId); const b = buscarDia(diaId);
    return `<span class="disco" style="--c:${HEX[c]};--tc:${OSCURO.has(c) ? '#000' : '#fff'};--t:${t}px">${texto ?? (b ? numDia(b.d) : '')}</span>`; };
  const series = (d) => d.ejercicios.reduce((a, e) => a + e.series, 0);
  const minutosDia = (d) => { const ns = (d.duracion.match(/\d+/g) || ['60']).map(Number); return Math.round(ns.reduce((a, b) => a + b, 0) / ns.length); };
  const seriesHechas = (s) => s.ejercicios.reduce((a, x) => a + x.series.length, 0);
  const marca = (z) => (num(z.peso) > 0 ? `${fmt(num(z.peso))}x${esc(z.reps)}` : `${esc(z.reps)} reps`);

  // ---------------------------------------------------------------- entrenamiento
  function descansoSeg(txt) {
    const t = String(txt || '').toLowerCase(); const ns = (t.match(/\d+(?:[.,]\d+)?/g) || []).map(num);
    if (!ns.length) return 90; const m = ns.length > 1 ? (ns[0] + ns[1]) / 2 : ns[0];
    return Math.round(t.includes('min') ? m * 60 : m);
  }
  const repsTope = (txt) => { const ns = (String(txt).match(/\d+/g) || []).map(Number); return ns.length ? Math.max(...ns) : null; };
  const esTiempo = (txt) => /\bs\b|seg/.test(String(txt).toLowerCase());
  const e1rm = (p, r) => (p && r ? p * (1 + r / 30) : 0);
  // bloque automático de 5 semanas: la quinta es de descarga
  function semanaBloque() {
    if (!E.inicioBloque) return 1;
    return (Math.floor(Math.floor((Date.now() - new Date(E.inicioBloque).getTime()) / 86400000) / 7) % 5) + 1;
  }
  function ultimaVez(ejClave, excluirId) {
    for (let i = E.historial.length - 1; i >= 0; i--) {
      const s = E.historial[i]; if (s.id === excluirId) continue;
      const ej = s.ejercicios.find((x) => x.ej === ejClave && x.series.length); if (ej) return { sesion: s, ej };
    }
    return null;
  }
  // propuesta de peso: solo se avisa cuando toca subir
  function sugerencia(pres, ejClave) {
    const u = ultimaVez(ejClave, E.activa && E.activa.id); if (!u) return { peso: null };
    const pesos = u.ej.series.map((s) => num(s.peso)).filter((x) => x > 0); const peso = pesos.length ? Math.max(...pesos) : null;
    const tope = repsTope(pres.reps);
    if (esTiempo(pres.reps) || peso == null || !tope || u.sesion.semana === 5) return { peso };
    const todas = u.ej.series.length >= Math.min(pres.series, 2) && u.ej.series.every((s) => num(s.reps) >= tope && num(s.peso) === peso);
    if (todas) { const inc = peso >= 40 ? 2.5 : (peso >= 10 ? 2 : 1); return { peso: peso + inc, subir: true }; }
    return { peso };
  }
  // el mismo día en las rutinas de 4 y 5 días de una persona (se llaman igual): cambiar de una a otra no pierde lo hecho
  function diaEquivalente(diaId, r) {
    const b = buscarDia(diaId); if (!b || b.r.familia !== r.familia) return null;
    return r.dias.find((d) => d.id === diaId) || r.dias.find((d) => d.nombre === b.d.nombre) || null;
  }
  // días de la rutina ya hechos esta semana (de lunes a domingo): diaId -> última sesión de ese día
  function hechosSemana(r = rutina()) {
    const lunes = semana().lunes; const domingo = sumar(lunes, 6); const m = new Map();
    for (const s of E.historial) { const f = isoDeInstante(s.fin); const d = f >= lunes && f <= domingo ? diaEquivalente(s.diaId, r) : null; if (d) m.set(d.id, s); }
    return m;
  }
  // al empezar la semana toca el siguiente al último que hiciste; desde ahí, el primero que aún no has hecho
  // esta semana (si te colaste uno, te sigue tocando el que dejaste pendiente)
  function siguienteDia(r = rutina()) {
    const lunes = semana().lunes;
    const antes = E.historial.filter((s) => diaEquivalente(s.diaId, r) && isoDeInstante(s.fin) < lunes);
    const n = r.dias.length; const i = antes.length ? (r.dias.indexOf(diaEquivalente(antes[antes.length - 1].diaId, r)) + 1) % n : 0;
    const ya = hechosSemana(r);
    for (let k = 0; k < n; k++) { const d = r.dias[(i + k) % n]; if (!ya.has(d.id)) return d; }
    return r.dias[i];
  }
  const sesionesDel = (s) => E.historial.filter((x) => isoDeInstante(x.fin) === s);
  function semana() {
    const h = hoy(); const lunes = sumar(h, -((deIso(h).getDay() + 6) % 7)); const domingo = sumar(lunes, 6);
    const hechos = E.historial.filter((s) => { const f = isoDeInstante(s.fin); return f >= lunes && f <= domingo; }).length;
    return { lunes, hechos, dias: [0, 1, 2, 3, 4, 5, 6].map((i) => sumar(lunes, i)) };
  }

  // ---------------------------------------------------------------- piezas
  const animacion = (ej, clase = '') => (window.Figuras && Figuras.hay(ej.clave)
    ? `<div class="anim fig ${clase}"><svg data-fig="${ej.clave}" aria-label="${esc(ej.nombre)}"></svg></div>`
    : `<div class="anim ${clase}"><img src="${ej.imgs[0]}" alt="">${ej.imgs[1] ? `<img class="b" src="${ej.imgs[1]}" alt="">` : ''}</div>`);
  const chip = (m, sec) => `<div class="chip"><div class="chip-label"><i class="punto" style="background:${sec ? '#ff9f0a' : '#fa114f'}"></i>${esc(D.musculos[m].nombre)}</div></div>`;
  const item = ({ href, media = '', titulo, sub = '', after = '', texto = '', attrs = '', liClase = '' }) => `<li class="${liClase}">${href
    ? `<a href="${href}" class="item-link item-content" ${attrs}>` : `<div class="item-content" ${attrs}>`}
      ${media ? `<div class="item-media">${media}</div>` : ''}<div class="item-inner">
      <div class="item-title-row"><div class="item-title">${titulo}</div>${after ? `<div class="item-after">${after}</div>` : ''}</div>
      ${sub ? `<div class="item-subtitle">${sub}</div>` : ''}${texto ? `<div class="item-text">${texto}</div>` : ''}</div>${href ? '</a>' : '</div>'}</li>`;
  const lista = (items, clase = '') => `<div class="list list-strong inset list-dividers ${clase}"><ul>${items.join('')}</ul></div>`;
  const seccion = (t, extra = '') => `<div class="titulo-seccion"><h2>${t}</h2>${extra}</div>`;
  function anillo(frac, t = 64, g = 9) {
    const r = (t - g) / 2; const c = 2 * Math.PI * r; const f = Math.max(0, Math.min(1, frac || 0));
    return `<svg class="anillo" width="${t}" height="${t}" viewBox="0 0 ${t} ${t}" style="--c:${c.toFixed(1)}">
      <circle cx="${t / 2}" cy="${t / 2}" r="${r}" class="anillo-fondo" stroke-width="${g}"/>
      <circle cx="${t / 2}" cy="${t / 2}" r="${r}" class="anillo-valor" stroke-width="${g}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - f)).toFixed(1)}"
        transform="rotate(-90 ${t / 2} ${t / 2})"/></svg>`;
  }
  const puntosSemana = (n, total) => `<span class="puntos">${Array.from({ length: total }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;

  // ---------------------------------------------------------------- HOY
  let diaElegido = null; // ya no se usa en Hoy; lo limpian los ajustes
  const DIAS_LARGOS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const nombresMusculos = (lista, max = 4) => lista.slice(0, max).map((m) => (D.musculos[m] ? D.musculos[m].nombre : m)).join(', ');
  const ejHecho = (x) => x.series.length > 0 && x.series.every((z) => z.hecho);
  // eliges el día en la lista; dentro marcas los ejercicios que haces y le das a Terminar
  function pHoy() {
    if (!E.familia) {
      usarColor('rosa');
      return { titulo: 'Hoy', grande: true, html: `<div class="block quien"><p>Elige tu rutina</p>
        ${personas().map((f) => { const r = D.rutinas.find((x) => x.familia === f);
          return `<button class="opcion-rutina" data-familia="${f}"><b>${esc(nombrePersona(f))}</b><span>${esc(r.subtitulo)}</span>${ic('chevron_right')}</button>`; }).join('')}
        <a href="/personal/" class="pd-acceso" style="margin:0 0 12px">${ic('wand_stars')}<div><b>Crear mi rutina</b><span>Elige tus días y tus ejercicios, con lógica</span></div>${ic('chevron_right')}</a>
        <p class="peq suave">Las dos tienen los mismos días y ejercicios, para poder entrenar juntos. Lo puedes cambiar cuando quieras.</p></div>` };
    }
    const r = rutina(); const sem = semana(); const sig = siguienteDia(r); const ya = hechosSemana(r); const h = hoy();
    const a = E.activa && r.dias.some((d) => d.id === E.activa.diaId) ? E.activa : null;
    const foco = a ? r.dias.find((d) => d.id === a.diaId) : sig;
    usarColor(colorDia(foco.id));
    const quedan = Math.max(0, E.dias - sem.hechos);
    // cabecera: fecha y tu plan
    let html = `<div class="fecha-cab">${esc(mayus(nombreFecha(h)))}</div>
      <a href="#view-plan" class="pastilla-plan tab-link"><span class="pp-punto"></span><b>${esc(nombrePersona(E.familia))}</b><span>${E.dias} días por semana</span>${ic('chevron_down')}</a>`;
    // tarjeta principal: lo que toca, con la demostración del primer ejercicio
    const marc = a ? a.ejercicios.filter(ejHecho).length : 0; const n = foco.ejercicios.length;
    const musc = nombresMusculos(Object.entries(foco.principales || {}).sort((p, q) => q[1] - p[1]).map((p) => p[0]), 3);
    html += `<a href="/dia/${foco.id}/" class="hero-dia">
        <div class="hd-texto"><div class="hd-eti">${a && marc ? 'A medias' : ya.get(foco.id) ? 'Otra vez' : 'Te toca'}</div>
          <h2>${esc(nombreCorto(foco))}</h2><p>${esc(musc)}</p>
          <div class="hd-datos"><div><b>${n}</b>ejercicios</div><div><b>${series(foco)}</b>series</div><div><b>${minutosDia(foco)}</b>min</div></div>
          <span class="hd-boton">${ic('play_fill')}${a && marc ? `Seguir (${marc} de ${n})` : 'Empezar'}</span></div>
        <div class="hd-fig">${animacion(D.ejercicios[foco.ejercicios[0].ej], 'hero')}</div>
        ${a && marc ? `<div class="hd-progreso"><i style="width:${Math.round((marc / n) * 100)}%"></i></div>` : ''}</a>`;
    const hechoHoy = sesionesDel(h).pop();
    if (hechoHoy) { const b = buscarDia(hechoHoy.diaId);
      html += `<a href="/resumen/${hechoHoy.id}/" class="hecho-hoy">${ic('checkmark_circle_fill')}<span>Hoy ya has hecho <b>${esc(b ? nombreCorto(b.d) : 'un entreno')}</b></span>${ic('chevron_right')}</a>`; }
    // la semana: anillo y los siete días
    html += `${seccion('Esta semana')}<div class="semana-card">
        <div class="sc-anillo">${anillo(sem.hechos / E.dias, 84, 11)}<div class="sc-num"><b>${sem.hechos}</b><span>de ${E.dias}</span></div></div>
        <div class="sc-der"><div class="sc-tit">${quedan ? (quedan === 1 ? 'Te queda 1 entreno' : `Te quedan ${quedan} entrenos`) : '¡Semana completa!'}</div>
          <div class="sc-dias">${sem.dias.map((iso, i) => { const ses = sesionesDel(iso); const c = ses.length ? HEX[colorDia(ses[ses.length - 1].diaId)] : '';
            const cls = [ses.length ? 'hecho' : '', iso === h ? 'hoy' : ''].join(' ');
            return `<div class="sc-dia ${cls}" style="${c ? `--c:${c}` : ''}"><span>${LETRAS[i]}</span><i>${ses.length ? ic('checkmark') : ''}</i></div>`; }).join('')}</div></div></div>`;
    // todos los días de la rutina
    const filas = r.dias.map((x) => {
      const s = ya.get(x.id); const ax = a && a.diaId === x.id ? a : null; const m = ax ? ax.ejercicios.filter(ejHecho).length : 0;
      const sub = ax && m ? `A medias: ${m} de ${x.ejercicios.length}` : s ? `Hecho el ${DIAS_LARGOS[deIso(isoDeInstante(s.fin)).getDay()]}` : `${x.ejercicios.length} ejercicios, unos ${minutosDia(x)} min`;
      return item({ href: `/dia/${x.id}/`, media: disco(x.id, 40, s ? ic('checkmark') : undefined), titulo: esc(nombreCorto(x)), sub,
        texto: `<span class="musc-dia">${esc(nombresMusculos(Object.entries(x.principales || {}).sort((p, q) => q[1] - p[1]).map((p) => p[0])))}</span>`,
        after: x.id === foco.id && !s ? (a && a.ejercicios.some(ejHecho) ? 'En curso' : 'Te toca') : '', liClase: [s ? 'dia-hecho' : '', x.id === foco.id ? 'dia-sel' : ''].join(' ') });
    });
    html += seccion('Tu rutina') + lista(filas, 'media-list lista-semana');
    return { titulo: 'Hoy', grande: true, html };
  }
  const ajustesBtn = `<a href="/ajustes/" class="link icon-only boton-ajustes" aria-label="Ajustes">${ic('slider_horizontal_3')}</a>`;

  // ---------------------------------------------------------------- DÍA: lista de ejercicios para ir marcando
  function pDia({ id }) {
    const b = buscarDia(id); if (!b) return { titulo: 'Día', atras: true, html: '' };
    const { d } = b; usarColor(colorDia(id));
    const a = E.activa && E.activa.diaId === id ? E.activa : null;
    const n = d.ejercicios.length; const marcados = a ? a.ejercicios.filter(ejHecho).length : 0;
    const ya = hechosSemana(b.r).get(id);
    const musDia = Object.entries(d.principales || {}).sort((p, q) => q[1] - p[1]).map((p) => p[0]).slice(0, 5);
    let html = `<div class="dia-hero">
        <div class="dh-fila">${anillo(marcados / n, 70, 10)}<div><b class="redonda">${marcados} de ${n}</b>
          <span>${marcados === n ? '¡Todo hecho! Dale a Terminar.' : marcados ? 'ejercicios hechos. ¡Sigue así!' : 'ejercicios hechos'}</span></div></div>
        <div class="dh-datos"><div><b>${series(d)}</b>series</div><div><b>${minutosDia(d)}</b>min</div><div><b>${n}</b>ejercicios</div></div>
        <div class="dh-chips">${musDia.map((m) => `<span>${esc(D.musculos[m] ? D.musculos[m].nombre : m)}</span>`).join('')}</div></div>`;
    if (ya) html += `<div class="hecho-hoy">${ic('checkmark_circle_fill')}<span>Ya lo hiciste el ${DIAS_LARGOS[deIso(isoDeInstante(ya.fin)).getDay()]}</span></div>`;
    html += `<div class="ej-lista">${d.ejercicios.map((e, i) => { const hoyEj = a ? a.ejercicios[i].ej : e.ej; const ej = D.ejercicios[hoyEj]; const on = a && ejHecho(a.ejercicios[i]);
      const cambiado = hoyEj !== e.ej;
      const nS = a ? a.ejercicios[i].series.length : e.series;
      const musc = `<span class="m-p">${esc(nombresMusculos(ej.principal, 2))}</span>${ej.secundario.length ? `<span class="m-s">, ${esc(nombresMusculos(ej.secundario, 2))}</span>` : ''}`;
      return `<div class="ej-card ${on ? 'on' : ''} ${ultimoMarcado === `${id}:${i}` ? 'pop' : ''}">
        <a href="/ej/${hoyEj}/${id}/${i}/" class="ec-fig">${animacion(ej, 'mini')}<span class="ec-n">${i + 1}</span></a>
        <div class="ec-info"><a href="/ej/${hoyEj}/${id}/${i}/"><b>${esc(ej.nombre)}</b><div class="ec-musc">${musc}</div>
          ${cambiado ? `<div class="ec-cambiado">Hoy en lugar de ${esc(D.ejercicios[e.ej].nombre)}</div>` : ''}</a>
          <div class="ec-receta"><span class="ec-series">${nS} × ${esc(e.reps)}</span><span>${esc(e.descanso)}</span>
            <a href="/similar/${id}/${i}/" class="ec-similar">${ic('arrow_2_squarepath')}Similar</a></div></div>
        <button class="marcar-ej ${on ? 'on' : ''}" data-check="${id}:${i}" aria-label="Marcar ${esc(ej.nombre)}">${ic('checkmark_alt')}</button></div>`; }).join('')}</div>`;
    html += marcados ? '<div style="text-align:center;margin-top:4px"><button class="enlace-peligro" data-desmarcar>Desmarcar todo</button></div>'
      : '<div class="block-footer" style="text-align:center;margin-top:6px">Toca el círculo de cada ejercicio cuando lo acabes. Toca el dibujo para ver cómo se hace.</div>';
    html += `<div class="barra-terminar"><div class="bt-prog"><i style="width:${Math.round((marcados / n) * 100)}%"></i></div>
      <button class="boton-grande" data-terminar ${marcados ? '' : 'disabled'}>${ic('checkmark_alt')}Terminar${marcados ? ` (${marcados} de ${n})` : ''}</button></div>`;
    return { titulo: nombreCorto(d), atras: true, html };
  }
  function nuevoEntreno(diaId) {
    const b = buscarDia(diaId); if (!E.inicioBloque) E.inicioBloque = ahoraISO(); const sem = semanaBloque();
    E.activa = { id: 's' + Date.now(), diaId, inicio: ahoraISO(), semana: sem,
      ejercicios: b.d.ejercicios.map((e) => ({ ej: e.ej,
        series: Array.from({ length: sem === 5 ? Math.max(1, Math.ceil(e.series / 2)) : e.series }, () => ({ peso: '', reps: '', hecho: false })) })) };
  }
  let ultimoMarcado = null; // el ejercicio recién marcado rebota una vez
  // entra en el entreno de ese día (si había otro a medias, pregunta antes de descartarlo) y luego hace el cambio
  function enEntreno(diaId, hacer) {
    const seguir = () => { if (!E.activa || E.activa.diaId !== diaId) { nuevoEntreno(diaId); pedirPantallaEncendida(); } hacer(); };
    if (E.activa && E.activa.diaId !== diaId && E.activa.ejercicios.some(ejHecho)) {
      const b = buscarDia(E.activa.diaId);
      app.dialog.confirm(`Tienes ${esc(b ? nombreCorto(b.d) : 'otro día')} a medias sin terminar. Si sigues aquí, se descarta.`, 'Cambiar de día', seguir); return;
    }
    seguir();
  }
  function marcarEjercicio(diaId, i) {
    enEntreno(diaId, () => {
      const x = E.activa.ejercicios[i]; const on = !ejHecho(x); x.series.forEach((z) => { z.hecho = on; });
      ultimoMarcado = on ? `${diaId}:${i}` : null; guardar(); refrescar(); ultimoMarcado = null;
      if (on && navigator.vibrate) navigator.vibrate(12);
    });
  }
  // similar: cambia el ejercicio solo en este entreno (se guarda así en el historial); la próxima vez vuelve el habitual
  function pSimilar({ dia, idx }) {
    const b = buscarDia(dia); const i = Number(idx); const e = b && b.d.ejercicios[i]; if (!e) return { titulo: 'Similares', atras: true, html: '' };
    usarColor(colorDia(dia));
    const habitual = D.ejercicios[e.ej]; const actual = E.activa && E.activa.diaId === dia ? E.activa.ejercicios[i].ej : e.ej;
    const html = `<div class="pd-elegir-cab">Ejercicios que trabajan lo mismo (<b>${esc(HUECO_NOMBRE[habitual.hueco] || 'mismo hueco')}</b>). El cambio vale <b>solo para hoy</b>: la próxima vez vuelve a salir ${esc(habitual.nombre)}.</div>
      <div class="ej-lista">${ejerciciosDe(habitual.hueco).map((ej) => tarjetaOpcion(ej, `data-similar-sel="${dia}:${i}:${ej.clave}"`, ej.clave === actual, ej.clave === e.ej ? 'Tu habitual' : '')).join('')}</div>`;
    return { titulo: 'Similares', atras: true, html };
  }

  // ---------------------------------------------------------------- EJERCICIO (cómo se hace)
  function pEjercicio({ clave, dia, idx }) {
    const ej = D.ejercicios[clave]; if (!ej) return { titulo: 'Ejercicio', atras: true, html: '' };
    const b = dia && dia !== '-' ? buscarDia(dia) : null; const pres = b ? b.d.ejercicios[Number(idx)] : null;
    if (b) usarColor(colorDia(dia));
    const datos = seriesDe(clave);
    let html = `<div class="ficha-ej">${animacion(ej, 'grande')}
      ${pres ? `<div class="receta-linea"><b>${pres.series}</b> series de <b>${esc(pres.reps)}</b>, descanso ${esc(pres.descanso)}</div>` : ''}
      <div class="chips">${ej.principal.map((m) => chip(m)).join('')}${ej.secundario.map((m) => chip(m, true)).join('')}</div></div>
      ${seccion('Cómo se hace')}<div class="block block-strong inset" style="margin-top:0"><ul class="claves">${ej.claves.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>`;
    if (datos.length) html += seccion('Tus marcas') + lista(datos.slice(-5).reverse().map((d) => item({ titulo: esc(fechaCorta(d.fecha)),
      after: `<span class="marcas">${d.series.map(marca).join('  ')}</span>` })));
    return { titulo: ej.nombre, atras: true, html };
  }
  function seriesDe(clave) {
    const out = [];
    for (const s of E.historial) { const x = s.ejercicios.find((y) => y.ej === clave); if (x) out.push({ fecha: s.fin, series: x.series }); }
    return out;
  }

  // ---------------------------------------------------------------- ENTRENO: una serie cada vez
  function empezar(diaId) {
    const b = buscarDia(diaId); if (!b) return;
    if (!E.inicioBloque) E.inicioBloque = ahoraISO();
    const sem = semanaBloque();
    E.activa = { id: 's' + Date.now(), diaId, inicio: ahoraISO(), semana: sem, foco: null,
      ejercicios: b.d.ejercicios.map((e) => ({ ej: e.ej,
        series: Array.from({ length: sem === 5 ? Math.max(1, Math.ceil(e.series / 2)) : e.series }, () => ({ peso: '', reps: '', hecho: false })) })) };
    diaElegido = null; guardar(); prepararAudio(); pedirPantallaEncendida(); navegar('/sesion/'); refrescar();
  }
  function posicion(a) {
    const libre = (i) => a.ejercicios[i].series.findIndex((s) => !s.hecho);
    if (a.foco != null && a.ejercicios[a.foco] && libre(a.foco) >= 0) return { i: a.foco, j: libre(a.foco) };
    for (let i = 0; i < a.ejercicios.length; i++) if (libre(i) >= 0) return { i, j: libre(i) };
    return null;
  }
  function valoresPorDefecto(a, i, j, pres) {
    const x = a.ejercicios[i]; const s = x.series[j];
    const sug = sugerencia(pres, x.ej); const u = ultimaVez(x.ej, a.id); const ult = u ? u.ej.series : [];
    const previa = j > 0 ? x.series[j - 1] : null;
    if (!s.peso) s.peso = previa && previa.peso ? previa.peso : (sug.peso != null ? fmt(sug.peso) : (ult[j] ? ult[j].peso : ''));
    if (!s.reps) s.reps = previa && previa.reps ? previa.reps : (ult[j] ? ult[j].reps : String(repsTope(pres.reps) || ''));
    return { sug, ult };
  }
  function pSesion() {
    const a = E.activa;
    if (!a) return { titulo: 'Entreno', atras: true, html: '<div class="block suave">No hay ningún entreno en marcha.</div>' };
    const { d } = buscarDia(a.diaId); usarColor(colorDia(a.diaId));
    const pos = posicion(a);
    const seg = a.ejercicios.map((x, i) => `<i class="${x.series.every((s) => s.hecho) ? 'hecho' : (pos && pos.i === i ? 'actual' : '')}"></i>`).join('');
    let html = `<div class="foco"><div class="segmentos">${seg}</div>`;
    if (pos) {
      const { i, j } = pos; const x = a.ejercicios[i]; const pres = d.ejercicios[i]; const ej = D.ejercicios[x.ej];
      const { sug, ult } = valoresPorDefecto(a, i, j, pres); guardar();
      const s = x.series[j]; const tiempo = esTiempo(pres.reps);
      html += `<h2>${esc(ej.nombre)}</h2>
        <div class="serie-n">Serie <span>${j + 1}</span> de ${x.series.length}<span class="objetivo-reps">${esc(pres.reps)} ${tiempo ? '' : 'reps'}</span></div>
        <a href="/ej/${x.ej}/${d.id}/${i}/" class="foco-media">${animacion(ej, 'foco')}<span class="ayuda">${ic('info_circle')}Cómo se hace</span></a>
        ${sug.subir ? `<div class="subir">${ic('arrow_up_circle_fill')}Hoy toca subir: ${fmt(sug.peso)} kg</div>` : ''}
        <div class="paso">
          <div class="caja"><div class="et">Kilos</div><input inputmode="decimal" data-i="${i}" data-j="${j}" data-k="peso" value="${esc(s.peso)}" placeholder="0" aria-label="Kilos">
            <div class="mm"><button data-paso="peso:-1" aria-label="Menos peso">${ic('minus')}</button><button data-paso="peso:1" aria-label="Más peso">${ic('plus')}</button></div></div>
          <div class="caja"><div class="et">${tiempo ? 'Segundos' : 'Repeticiones'}</div><input inputmode="numeric" data-i="${i}" data-j="${j}" data-k="reps" value="${esc(s.reps)}" placeholder="0" aria-label="Repeticiones">
            <div class="mm"><button data-paso="reps:-1" aria-label="Menos">${ic('minus')}</button><button data-paso="reps:1" aria-label="Más">${ic('plus')}</button></div></div>
        </div>
        <button class="boton-hecho" data-hecho="${i}:${j}">${ic('checkmark_alt')}Hecho</button>
        <div class="bajo-hecho">${ult.length ? `<span>La última vez: ${ult.map(marca).join(', ')}</span>` : '<span></span>'}
          <button data-saltar="${i}">Saltar ejercicio</button></div>`;
    } else {
      html += `<div class="terminado">${ic('checkmark_seal_fill')}<h2>¡Todo hecho!</h2></div>
        <button class="boton-grande" data-terminar>Guardar entreno</button>`;
    }
    html += `</div>${seccion('Ejercicios')}`;
    html += lista(a.ejercicios.map((x, i) => { const ej = D.ejercicios[x.ej]; const hechas = x.series.filter((z) => z.hecho).length; const comp = hechas === x.series.length;
      return `<li class="${pos && pos.i === i ? 'actual' : ''}"><div class="item-content">
        <div class="item-media"><button class="marcar-ej ${comp ? 'on' : (hechas ? 'parcial' : '')}" data-ej-hecho="${i}" aria-label="Marcar ${esc(ej.nombre)}">${ic('checkmark_alt')}</button></div>
        <div class="item-inner" data-ir-ej="${i}" style="cursor:pointer"><div class="item-title-row"><div class="item-title">${esc(ej.nombre)}</div>
        <div class="item-after"><span class="num">${hechas}/${x.series.length}</span></div></div></div></div></li>`; }), 'lista-ej');
    html += `<div class="block-footer" style="padding:0 20px;margin-top:-14px">Toca el círculo para marcar un ejercicio entero.</div>
      <div class="block" style="text-align:center"><button class="enlace-peligro" data-cancelar>Descartar entreno</button></div>`;
    const sub = a.semana === 5 ? 'Semana de descarga: la mitad de series' : '';
    return { titulo: nombreCorto(d), sub, atras: true, derecha: '<a href="#" class="link" data-terminar>Terminar</a>', html };
  }
  function serieHecha(i, j) {
    const a = E.activa; if (!a) return;
    const pg = paginaActual(); const s = a.ejercicios[i].series[j];
    const ip = pg && pg.querySelector('[data-k="peso"]'); const ir = pg && pg.querySelector('[data-k="reps"]');
    if (ip) s.peso = ip.value.trim(); if (ir) s.reps = ir.value.trim();
    if (!s.reps) { aviso('Pon las repeticiones'); if (ir) ir.focus(); return; }
    s.hecho = true;
    const { d } = buscarDia(a.diaId); const pres = d.ejercicios[i]; const sig = d.ejercicios[i + 1]; const ant = d.ejercicios[i - 1];
    const enSuper = pres.superserie && sig && sig.superserie === pres.superserie && a.ejercicios[i + 1].series.some((z) => !z.hecho);
    const vuelve = pres.superserie && ant && ant.superserie === pres.superserie && a.ejercicios[i - 1].series.some((z) => !z.hecho);
    a.foco = enSuper ? i + 1 : (vuelve ? i - 1 : null); guardar();
    const p = posicion(a);
    if (enSuper) aviso(`Sin descanso: ahora ${D.ejercicios[sig.ej].nombre}`);
    else if (p) iniciarDescanso(descansoSeg(pres.descanso), p.i === i ? `Siguiente: serie <b>${p.j + 1}</b>` : `Siguiente: <b>${esc(D.ejercicios[a.ejercicios[p.i].ej].nombre)}</b>`);
    refrescar(); arriba();
  }
  function alternarEjercicio(i) {
    const a = E.activa; const x = a.ejercicios[i];
    if (x.series.every((s) => s.hecho)) x.series.forEach((s) => { s.hecho = false; });
    else { const { d } = buscarDia(a.diaId); x.series.forEach((s, j) => { if (!s.hecho) { valoresPorDefecto(a, i, j, d.ejercicios[i]); s.hecho = true; } }); }
    if (a.foco === i) a.foco = null; guardar(); refrescar();
  }
  function saltar(i) {
    const a = E.activa;
    const sig = a.ejercicios.findIndex((x, k) => k > i && x.series.some((s) => !s.hecho));
    const otro = sig >= 0 ? sig : a.ejercicios.findIndex((x, k) => k !== i && x.series.some((s) => !s.hecho));
    if (otro < 0) { aviso('No quedan más ejercicios'); return; }
    a.foco = otro; guardar(); refrescar(); arriba();
  }
  const arriba = () => { const pg = paginaActual(); if (pg) pg.querySelector('.page-content').scrollTop = 0; };
  function terminar() {
    const a = E.activa; if (!a) return;
    const n = a.ejercicios.filter(ejHecho).length; const total = a.ejercicios.length;
    if (!a.ejercicios.some((x) => x.series.some((z) => z.hecho))) { aviso('Marca primero los ejercicios que has hecho'); return; }
    const guardarYa = () => {
      a.fin = ahoraISO();
      a.ejercicios = a.ejercicios.map((x) => ({ ej: x.ej, series: x.series.filter((s) => s.hecho).map(({ peso, reps }) => ({ peso, reps })) })).filter((x) => x.series.length);
      a.records = [];
      for (const x of a.ejercicios) {
        const mejor = Math.max(...x.series.map((s) => e1rm(num(s.peso), num(s.reps)))); let previo = 0;
        for (const s of E.historial) for (const y of s.ejercicios) if (y.ej === x.ej) for (const z of y.series) previo = Math.max(previo, e1rm(num(z.peso), num(z.reps)));
        if (mejor > 0 && previo > 0 && mejor > previo + 0.01) a.records.push(D.ejercicios[x.ej].nombre);
      }
      delete a.foco; E.historial.push(a); E.activa = null; guardar(); pararDescanso(); soltarPantalla();
      navegar(`/resumen/${a.id}/`, { reloadCurrent: true }); refrescar();
    };
    if (n < total) app.dialog.confirm(`Has hecho ${n} de ${total} ejercicios. Se guarda lo que has marcado.`, 'Terminar', guardarYa); else guardarYa();
  }
  function descartar() { E.activa = null; guardar(); pararDescanso(); soltarPantalla(); app.views.current.router.back(); refrescar(); }

  function pResumen({ id }) {
    const s = E.historial.find((x) => x.id === id); if (!s) return { titulo: 'Resumen', atras: true, html: '' };
    const b = buscarDia(s.diaId); usarColor(colorDia(s.diaId));
    const min = Math.round((new Date(s.fin) - new Date(s.inicio)) / 60000);
    const confeti = Array.from({ length: 18 }, (_, k) => { const ang = (k / 18) * 2 * Math.PI; const dist = 70 + (k % 3) * 22;
      return `<i style="--x:${Math.round(Math.cos(ang) * dist)}px;--y:${Math.round(Math.sin(ang) * dist)}px;--c:${HEX[COLORES[k % COLORES.length]]};--r:${k * 37}deg"></i>`; }).join('');
    let html = `<div class="sello"><div class="confeti">${confeti}</div><svg viewBox="0 0 120 120" width="112" height="112"><circle cx="60" cy="60" r="52" class="sello-aro"/>
        <path d="M38 62 l15 15 l30 -32" class="sello-check"/></svg><h2>Entreno guardado</h2></div>
      <div class="fecha-hoy" style="text-align:center">${esc(mayus(nombreFecha(isoDeInstante(s.fin))))}</div>
      <div class="block block-strong inset"><div class="cifras"><div><b>${seriesHechas(s)}<small class="suave">/${b ? series(b.d) : seriesHechas(s)}</small></b>series</div>${min >= 1 ? `<div><b>${min}</b>minutos</div>` : ''}</div></div>`;
    if (s.records && s.records.length) html += `<div class="hecho-hoy">${ic('star_fill')}<span>Récord en ${s.records.map(esc).join(', ')}</span></div>`;
    const filas = s.ejercicios.map((x) => item({ media: `<i class="f7-icons marca-ok">checkmark_circle_fill</i>`, titulo: esc(D.ejercicios[x.ej] ? D.ejercicios[x.ej].nombre : x.ej),
      sub: D.ejercicios[x.ej] ? `<span class="pd-musc">${muscTxt(D.ejercicios[x.ej])}</span>` : '',
      texto: x.series.some((z) => z.reps) ? `<span class="marcas">${x.series.map(marca).join('   ')}</span>` : `${x.series.length} series` }));
    if (b) for (const e of b.d.ejercicios) if (!s.ejercicios.some((x) => x.ej === e.ej)) filas.push(item({ media: `<i class="f7-icons suave">circle</i>`, titulo: `<span class="suave">${esc(D.ejercicios[e.ej].nombre)}</span>`,
      sub: `<span class="pd-musc" style="opacity:.6">${muscTxt(D.ejercicios[e.ej])}</span>`, texto: 'No hecho' }));
    html += seccion('Lo que hiciste') + lista(filas, 'media-list lista-ej');
    html += `<div class="block" style="text-align:center"><button class="enlace-peligro" data-borrar-sesion="${s.id}">Borrar este entreno</button></div>`;
    return { titulo: b ? nombreCorto(b.d) : 'Entreno', atras: true, html };
  }

  // ---------------------------------------------------------------- HISTORIAL
  let calInst = null;
  function pHistorial() {
    const sem = semana(); const h = hoy();
    usarColor(colorDia(siguienteDia().id));
    // racha: semanas seguidas (hacia atrás) cumpliendo los días que te pusiste; la actual cuenta si ya está completa
    let racha = sem.hechos >= E.dias ? 1 : 0;
    for (let k = 1; k < 200; k++) { const l = sumar(sem.lunes, -7 * k); const dm = sumar(l, 6);
      const nS = E.historial.filter((x) => { const f = isoDeInstante(x.fin); return f >= l && f <= dm; }).length; if (nS >= E.dias) racha++; else break; }
    const mes = h.slice(0, 7); const delMes = E.historial.filter((x) => isoDeInstante(x.fin).slice(0, 7) === mes).length;
    const totalSeries = E.historial.reduce((t, x) => t + seriesHechas(x), 0);
    let html = `<div class="stats">
        <div class="stat s1">${ic('flame_fill')}<b>${racha}</b><span>${racha === 1 ? 'semana' : 'semanas'} de racha</span></div>
        <div class="stat s2">${ic('calendar')}<b>${delMes}</b><span>entrenos este mes</span></div>
        <div class="stat s3">${ic('bolt_fill')}<b>${totalSeries}</b><span>series en total</span></div></div>
      <div class="block block-strong inset">
        <div class="sem-cab"><span>Esta semana</span><b>${sem.hechos} de ${E.dias}</b></div>
        <div class="semana-reg">${sem.dias.map((s) => { const ses = sesionesDel(s); const c = ses.length ? colorDia(ses[ses.length - 1].diaId) : '';
          return `<div class="${s === h ? 'hoy' : ''}">${DIAS_CORTOS[deIso(s).getDay()]}<span style="${c ? `background:${HEX[c]}` : ''}">${ses.length ? ic('checkmark_alt') : ''}</span></div>`; }).join('')}</div></div>
      <div class="block block-strong inset"><div class="cal-inline"></div></div>`;
    const recientes = [...E.historial].reverse().slice(0, 10);
    html += recientes.length ? seccion('Últimos entrenos') + lista(recientes.map((s) => { const b = buscarDia(s.diaId);
      return item({ href: `/resumen/${s.id}/`, media: disco(s.diaId, 34), titulo: esc(b ? nombreCorto(b.d) : 'Entreno'), after: esc(fechaCorta(s.fin)),
        texto: `${seriesHechas(s)} de ${b ? series(b.d) : seriesHechas(s)} series` }); }), 'media-list')
      : '<div class="block suave" style="text-align:center">Cuando guardes tu primer entreno aparecerá aquí.</div>';
    return { titulo: 'Historial', grande: true, html };
  }
  function montarCalendario(pageEl) {
    const cont = pageEl.querySelector('.cal-inline'); if (!cont) return;
    if (calInst) { try { calInst.destroy(); } catch (_) { /* nada */ } calInst = null; }
    calInst = app.calendar.create({
      containerEl: cont, firstDay: 1, weekHeader: true, value: [], yearSelector: false,
      monthNames: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
      monthNamesShort: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
      dayNames: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'], dayNamesShort: DIAS_CORTOS,
      events: E.historial.map((s) => ({ date: deIso(isoDeInstante(s.fin)), color: HEX[colorDia(s.diaId)] })),
      on: { dayClick(c, el, y, m, d) { const ses = sesionesDel(iso(new Date(y, m, d))); if (ses.length) navegar(`/resumen/${ses[ses.length - 1].id}/`); } },
    });
  }

  // ---------------------------------------------------------------- CUERPO: modelo 3D (calor o anatomía)
  let musculoSel = null; let modoCuerpo = 'calor'; let periodoCalor = 7; const visores = new Map();
  const objetivoMusculo = (m) => { const g = D.musculos[m] && D.musculos[m].grupo; return (D.objetivos[g] || [0, 0, 12])[2]; };
  function escalaCalor(t) {
    const p = [[0, [255, 214, 10]], [0.5, [255, 159, 10]], [1, [255, 45, 45]]]; t = Math.max(0, Math.min(1, t));
    for (let k = 1; k < p.length; k++) if (t <= p[k][0]) { const [t0, c0] = p[k - 1]; const [t1, c1] = p[k]; const f = (t - t0) / (t1 - t0);
      return `rgb(${c0.map((v, i) => Math.round(v + (c1[i] - v) * f)).join(',')})`; }
    return 'rgb(255,45,45)';
  }
  function calorMusculos(dias) {
    const desde = sumar(hoy(), -(dias - 1)); const v = {};
    const sumarEj = (k, n) => { const ej = D.ejercicios[k]; if (!ej) return; ej.principal.forEach((m) => { v[m] = (v[m] || 0) + n; }); ej.secundario.forEach((m) => { v[m] = (v[m] || 0) + n * 0.5; }); };
    let hay = false;
    for (const s of E.historial) { if (isoDeInstante(s.fin) < desde) continue; hay = true; s.ejercicios.forEach((x) => sumarEj(x.ej, x.series.length)); }
    if (E.activa) E.activa.ejercicios.forEach((x) => { const n = x.series.filter((z) => z.hecho).length; if (n) { hay = true; sumarEj(x.ej, n); } });
    if (hay) { for (const m in v) v[m] *= 7 / dias; return { valores: v, real: true }; }
    rutina().dias.forEach((d) => d.ejercicios.forEach((e) => sumarEj(e.ej, e.series)));
    return { valores: v, real: false };
  }
  const modeloCuerpo = () => (E.cuerpo === 'mujer' ? 'modelo/musculos_mujer.glb' : 'modelo/musculos.glb');
  function opcionesVisor() {
    const modo = modoCuerpo; const valores = modo === 'calor' ? calorMusculos(periodoCalor).valores : {};
    const colorDe = (c) => (modo === 'calor'
      ? (c !== 'otros' && (valores[c] || 0) > 0 ? escalaCalor(valores[c] / objetivoMusculo(c)) : '#48484c')
      : (c === 'otros' || !D.musculos[c] ? '#6b4440' : D.musculos[c].color));
    return {
      modo, seleccion: musculoSel,
      color: (c) => (musculoSel ? (c === musculoSel ? { color: colorDe(c), brillo: true } : { color: modo === 'calor' ? colorDe(c) : '#3a3a3e', opacidad: modo === 'calor' ? 0.5 : 1 }) : { color: colorDe(c) }),
      linea: (c) => colorDe(c),
      // en el mapa de calor solo se nombran los músculos trabajados (y el elegido)
      nombre: (c) => { if (!D.musculos[c]) return ''; if (modo === 'calor' && !(valores[c] > 0) && c !== musculoSel) return '';
        return esc(D.musculos[c].nombre) + (modo === 'calor' ? ` <b>${fmt(Math.round((valores[c] || 0) * 10) / 10)}</b>` : ''); },
      alTocar: (c) => seleccionarMusculo(c && c !== 'otros' ? (c === musculoSel ? null : c) : null),
    };
  }
  function pCuerpo() {
    const { valores, real } = calorMusculos(periodoCalor);
    usarColor(colorDia(siguienteDia().id));
    let html = `<div class="block" style="margin-top:4px"><div class="segmented segmented-strong">
        <button class="button ${modoCuerpo === 'calor' ? 'button-active' : ''}" data-modo-cuerpo="calor">Lo que has trabajado</button>
        <button class="button ${modoCuerpo === 'anatomia' ? 'button-active' : ''}" data-modo-cuerpo="anatomia">Anatomía</button></div></div>
      <div class="visor3d" data-modo="${modoCuerpo}"><div class="visor-carga">${ic('cube_box')}Cargando el cuerpo en 3D...</div></div>
      <div class="pie-visor">${modoCuerpo === 'calor'
        ? `<div class="leyenda-calor"><span>Poco</span><i></i><span>Mucho</span></div>
           <div class="periodo"><button class="${periodoCalor === 7 ? 'on' : ''}" data-periodo="7">7 días</button><button class="${periodoCalor === 30 ? 'on' : ''}" data-periodo="30">30 días</button></div>`
        : '<span class="suave peq">Gira con el dedo y toca un músculo</span>'}</div>
      ${modoCuerpo === 'calor' && !real ? '<div class="block-footer" style="padding:0 20px">Aún no has guardado entrenos: así reparte el trabajo tu rutina en una semana.</div>' : ''}
      <div class="ficha-cont">${fichaMusculo(musculoSel, modoCuerpo === 'calor' ? valores : null)}</div>`;
    if (modoCuerpo === 'calor') {
      const orden = Object.keys(D.musculos).map((m) => ({ m, t: (valores[m] || 0) / objetivoMusculo(m) })).sort((a, b) => b.t - a.t);
      const fila = (o) => item({ media: `<span class="punto" style="background:${o.t > 0 ? escalaCalor(o.t) : '#636366'};width:12px;height:12px"></span>`,
        titulo: esc(D.musculos[o.m].nombre), after: `<span class="num">${fmt(Math.round((valores[o.m] || 0) * 10) / 10)}</span>`, attrs: `data-musculo="${o.m}" style="cursor:pointer"` });
      html += seccion('Lo que más') + lista(orden.slice(0, 3).map(fila)) + seccion('Lo que menos') + lista(orden.filter((o) => o.m !== 'serrato').slice(-3).reverse().map(fila));
    }
    return { titulo: 'Cuerpo', grande: true, html };
  }
  function fichaMusculo(m, valores) {
    if (!m) return '';
    const x = D.musculos[m]; const r = rutina(); const vistos = new Set(); const filas = [];
    r.dias.forEach((d) => d.ejercicios.forEach((e, i) => { const ej = D.ejercicios[e.ej];
      if ((ej.principal.includes(m) || ej.secundario.includes(m)) && !vistos.has(e.ej)) { vistos.add(e.ej);
        filas.push(item({ href: `/ej/${e.ej}/${d.id}/${i}/`, media: disco(d.id, 28), titulo: esc(ej.nombre), after: ej.principal.includes(m) ? 'Principal' : 'Ayuda' })); } }));
    return `<div class="card ficha-m"><div class="card-content card-content-padding"><div class="fm-cab"><h3>${esc(x.nombre)}</h3><span class="suave peq">${esc(x.tecnico)}</span></div>
      <p>${esc(x.funcion)}</p>${valores ? `<p class="peq"><b class="redonda">${fmt(Math.round((valores[m] || 0) * 10) / 10)}</b> series por semana (recomendado hasta ${objetivoMusculo(m)})</p>` : ''}</div></div>
      ${filas.length ? lista(filas, 'media-list') : ''}`;
  }
  function montarVisores(pageEl) {
    pageEl.querySelectorAll('.visor3d').forEach((cont) => {
      if (cont.dataset.montado) return; cont.dataset.montado = '1';
      // si falla la carga (sin conexión, un archivo que no llegó...) se puede reintentar recargando la app
      const fallo = () => { cont.innerHTML = '<div class="visor-carga">No se ha podido cargar el modelo 3D.<button class="reintentar" onclick="location.reload()">Reintentar</button></div>'; };
      const arrancar = () => { try { visores.set('cuerpo', window.Visor3D.montar(cont, { ...opcionesVisor(), modelo: modeloCuerpo(), alFallar: fallo })); } catch (_) { fallo(); } };
      if (window.Visor3D) arrancar(); else { window.addEventListener('visor3d-listo', arrancar, { once: true }); setTimeout(() => { if (!window.Visor3D && cont.isConnected) fallo(); }, 8000); }
    });
  }
  function seleccionarMusculo(m) {
    musculoSel = m;
    const v = visores.get('cuerpo'); const pg = document.querySelector('#view-cuerpo .page-current');
    if (v && pg && pg.querySelector('.visor3d')) {
      v.actualizar(opcionesVisor());
      const f = pg.querySelector('.ficha-cont'); f.innerHTML = fichaMusculo(m, modoCuerpo === 'calor' ? calorMusculos(periodoCalor).valores : null);
      if (m) f.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else refrescar();
  }

  // ---------------------------------------------------------------- AJUSTES
  // explica cómo encaja la rutina con los días elegidos
  function notaDias(r, dias) {
    const lista = r.dias.map((d) => esc(nombreCorto(d))).join(', ');
    if (r.dias_por_semana === E.dias) return `Pensada para ${E.dias} entrenos por semana.`;
    const pensada = `Esta rutina está pensada para ${dias.join(' o ')} días.`;
    return E.dias < r.dias_por_semana
      ? `${pensada} Con ${E.dias} a la semana vas rotando sus ${r.dias_por_semana} entrenos (${lista}): cada semana sigues donde lo dejaste.`
      : `${pensada} Con ${E.dias} a la semana repites los primeros.`;
  }
  const SEMANA_TIPO = { 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 6], 5: [1, 2, 3, 5, 6], 6: [1, 2, 3, 4, 5, 6] };
  const LETRAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const NOMBRES_DIA = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  function pAjustes() {
    const r = rutina(); const dias = E.familia ? diasDe(E.familia) : [];
    const tarjetas = personas().map((f, k) => { const rf = rutinaDe(f); const on = E.familia === f;
      const versiones = diasDe(f); const nSel = on ? E.dias : versiones[0];
      return `<div class="tarjeta-rutina t${k + 1} ${on ? 'on' : ''}" data-familia="${f}" role="button">
        <div class="tr-cab"><b>${esc(nombrePersona(f))}</b><span class="tr-check">${ic('checkmark_alt')}</span></div>
        <p>${esc(rf.subtitulo)}</p>
        <div class="tr-dias">${rf.dias.map((d) => `<span style="--c:${HEX[colorDia(d.id)]}">${esc(nombreCorto(d))}</span>`).join('')}</div>
        <div class="tr-versiones">${versiones.map((n) => `<button class="${on && n === nSel ? 'on' : ''}" data-familia-dias="${f}:${n}">${n} días por semana</button>`).join('')}</div></div>`; }).join('');
    const html = `${seccion('Rutina')}<div class="tarjetas-rutina">${tarjetas}</div>
      <a href="/personal/" class="pd-acceso">${ic(E.personal ? 'slider_horizontal_3' : 'wand_stars')}<div><b>${E.personal ? 'Editar mi rutina' : 'Crear mi rutina'}</b>
        <span>${E.personal ? 'Cambia días y ejercicios cuando quieras' : 'Elige tus días y tus ejercicios, con lógica'}</span></div>${ic('chevron_right')}</a>
      <p class="nota-dias" style="margin:12px 20px 0">Los días de la semana los eliges tú: la app cuenta cuántos llevas y te propone el siguiente en orden.</p>
      ${seccion('Cuerpo 3D')}<div class="bloque-dias"><div class="pd-chips cuerpo-chips">
        <button class="${E.cuerpo !== 'mujer' ? 'on' : ''}" data-cuerpo="hombre">${ic('person_fill')}Hombre</button>
        <button class="${E.cuerpo === 'mujer' ? 'on' : ''}" data-cuerpo="mujer">${ic('person_fill')}Mujer</button></div>
        <p class="nota-dias">El cuerpo que ves en la pestaña Cuerpo. Los músculos son los mismos; cambian las proporciones.</p></div>
      ${seccion('Tus datos')}<div class="list list-strong inset list-dividers"><ul>
        <li><a href="#" class="item-link item-content" data-exportar><div class="item-media">${ic('arrow_down_doc')}</div><div class="item-inner"><div class="item-title">Hacer copia de seguridad</div></div></a></li>
        <li><label class="item-link item-content"><div class="item-media">${ic('arrow_up_doc')}</div><div class="item-inner"><div class="item-title">Recuperar copia</div></div><input type="file" accept="application/json,.json" id="importar" hidden></label></li>
        <li><a href="#" class="item-link item-content" data-borrar-todo><div class="item-media">${ic('trash')}</div><div class="item-inner"><div class="item-title color-red">Borrar todos los datos</div></div></a></li></ul></div>
      <div class="block creditos">Tus datos solo se guardan en este iPhone. Interfaz: Framework7 (MIT). Modelo 3D: BodyParts3D, © The Database Center for Life Science (CC BY 4.0); la versión de mujer es una adaptación de sus proporciones.
        Figuras animadas propias; dibujos de los PDF: Everkinetic (CC BY-SA 4.0). Orientativo: no sustituye a un profesional si tienes lesiones.</div>`;
    return { titulo: 'Ajustes', grande: true, html };
  }

  // ---------------------------------------------------------------- MI RUTINA: editor
  const GRUPOS_EQ = ['Pecho', 'Espalda', 'Hombro lateral y posterior', 'Bíceps', 'Tríceps', 'Cuádriceps', 'Isquiotibiales', 'Glúteo', 'Gemelos'];
  const CORTO_GRUPO = { 'Hombro lateral y posterior': 'Hombro' };
  const SUPERIOR = new Set(['Pecho', 'Espalda', 'Hombro lateral y posterior', 'Bíceps', 'Tríceps']);
  function avisosPersonal(r) {
    const { vol, dias } = volumenSemanal(r); const av = []; const enf = (E.personal && E.personal.enfoque) || 'equilibrada';
    // en un enfoque con prioridad, la otra mitad del cuerpo va en mantenimiento a propósito
    const mantenimiento = (g) => (enf === 'inferior' && SUPERIOR.has(g)) || (enf === 'superior' && !SUPERIOR.has(g));
    let pocos = 0;
    for (const g of GRUPOS_EQ) { const [mev, lo, hi] = D.objetivos[g] || [0, 0, 99]; const v = vol[g] || 0; const nom = (CORTO_GRUPO[g] || g).toLowerCase();
      if (v < mev) { if (mantenimiento(g) || r.dias.length <= 2) pocos++; else av.push({ t: 'mal', txt: `Poco ${nom}: ${fmt(v)} series a la semana (mínimo ${mev}).` }); }
      else if (v > hi) av.push({ t: 'ojo', txt: `Mucho ${nom}: ${fmt(v)} series (más de ${hi} cuesta recuperar).` }); }
    if (pocos && r.dias.length <= 2) av.push({ t: 'ojo', txt: 'Con 2 días no se llega al volumen ideal de todo: sirve para mantener. Con 3 o más días crecerás más.' });
    else if (pocos) av.push({ t: 'ojo', txt: enf === 'inferior' ? 'El tren superior va en mantenimiento: es lo esperado al priorizar pierna y glúteo.' : 'La pierna va en mantenimiento: es lo esperado al priorizar el tren superior.' });
    const pierna = new Set([...(dias['Cuádriceps'] || []), ...(dias['Isquiotibiales'] || []), ...(dias['Glúteo'] || [])]);
    if (r.dias.length >= 3 && pierna.size < 2 && enf !== 'superior') av.push({ t: 'ojo', txt: 'La pierna solo se entrena un día: con dos días crece mejor.' });
    r.dias.forEach((d, k) => { const n = d.ejercicios.reduce((t, e) => t + e.series, 0); if (n > 26) av.push({ t: 'ojo', txt: `El día ${k + 1} tiene ${n} series: será largo (más de 75 min).` }); });
    return { vol, av };
  }
  function pPersonal() {
    const pp = E.personal;
    if (!pp) {
      usarColor('lima');
      const ef = ENFOQUES[enfoqueElegido];
      return { titulo: 'Mi rutina', atras: true, html: `<div class="pd-intro"><div class="pd-icono">${ic('wand_stars')}</div><h2>Crea tu rutina</h2>
        <p>Elige un punto de partida y cuántos días entrenas. Luego lo cambias todo a tu gusto: en cada hueco solo te dejo elegir ejercicios que encajan.</p></div>
        ${seccion('Punto de partida')}${tarjetasEnfoque(enfoqueElegido)}
        ${seccion('Días por semana')}<div class="bloque-dias"><div class="dias-num">${DIAS_POSIBLES.map((n) => `<button data-pd-crear="${n}" ${ef.dias[n] ? '' : 'disabled'}>${n}</button>`).join('')}</div>
        <div class="pd-repartos">${DIAS_POSIBLES.filter((n) => ef.dias[n]).map((n) => `<div><b>${n} días</b><span>${ef.dias[n].map((t) => esc(TIPOS_DIA[t.split('*')[0]].nombre)).join(', ')}</span></div>`).join('')}</div>
        <p class="nota-dias">Toca el número de días para crearla.</p></div>
        <div class="block" style="text-align:center"><button class="enlace-suave" data-pd-importar>${ic('square_arrow_down')}¿Te han pasado una rutina? Impórtala</button></div>` };
    }
    const r = rutinaPersonal(pp); usarColor(E.familia === 'personal' ? colorDia(rutina().dias[0].id) : 'lima');
    const { vol, av } = avisosPersonal(r); const efA = pp.enfoque || 'equilibrada';
    let html = `<div class="pd-partida"><div class="pd-partida-cab"><span>Punto de partida</span>${editada(pp) ? '<em>Editada a tu gusto</em>' : ''}</div>
        <div class="pd-chips">${Object.entries(ENFOQUES).map(([k, e]) => `<button class="${k === efA ? 'on' : ''}" data-pd-reenfoque="${k}">${ic(e.icono)}${esc(e.nombre)}</button>`).join('')}</div>
        <div class="pd-chips pd-chips-dias">${DIAS_POSIBLES.map((n) => `<button class="${n === pp.dias.length ? 'on' : ''}" data-pd-redias="${n}" ${ENFOQUES[efA].dias[n] ? '' : 'disabled'}>${n} días</button>`).join('')}</div></div>
      <div class="pd-balance"><div class="pd-bal-tit">Equilibrio de la semana${av.length ? '' : `<span class="pd-ok">${ic('checkmark_seal_fill')}Equilibrada</span>`}</div>
      ${GRUPOS_EQ.map((g) => { const [mev, lo, hi] = D.objetivos[g] || [0, 0, 20]; const v = vol[g] || 0; const est = v < mev ? 'mal' : v < lo ? 'justo' : v <= hi ? 'bien' : 'ojo';
        return `<div class="pd-barra ${est}"><span>${esc(CORTO_GRUPO[g] || g)}</span><div><i style="width:${Math.min(100, (v / (hi * 1.15)) * 100)}%"></i><em style="left:${(lo / (hi * 1.15)) * 100}%;width:${((hi - lo) / (hi * 1.15)) * 100}%"></em></div><b>${fmt(v)}</b></div>`; }).join('')}
      ${av.length ? `<div class="pd-avisos">${av.map((a) => `<div class="${a.t}">${ic(a.t === 'mal' ? 'exclamationmark_circle_fill' : 'info_circle_fill')}<span>${esc(a.txt)}</span></div>`).join('')}</div>` : ''}</div>`;
    pp.dias.forEach((d, k) => {
      const c = HEX[COLORES[k % COLORES.length]];
      html += `<div class="pd-dia" style="--c:${c}"><div class="pd-cab"><span class="disco" style="--c:${c};--t:34px;--tc:${OSCURO.has(COLORES[k % COLORES.length]) ? '#000' : '#fff'}">${k + 1}</span>
          <button class="pd-tipo" data-pd-tipo="${k}">${esc(TIPOS_DIA[d.tipo].nombre)}${ic('chevron_down')}</button>
          <span class="pd-series">${d.ejercicios.reduce((t, e) => t + e.series, 0)} series</span>
          <button class="pd-mini" data-pd-mas="${k}" aria-label="Más opciones">${ic('ellipsis')}</button></div>
        ${d.ejercicios.map((x, i) => { const ej = D.ejercicios[x.ej]; if (!ej) return '';
          return `<div class="pd-ej"><a href="/elegir/${k}/${i}/" class="pd-ej-fig">${animacion(ej, 'mini')}</a>
            <a href="/elegir/${k}/${i}/" class="pd-ej-txt"><small>${esc(HUECO_NOMBRE[x.hueco])}</small><b>${esc(ej.nombre)}</b><span class="pd-musc">${muscTxt(ej)}</span><span>${ic('arrow_2_squarepath')} Similares ${ic('chevron_right')}</span></a>
            <div class="pd-stepper"><button data-pd-series="${k}:${i}:-1" aria-label="Menos series">${ic('minus')}</button><b>${x.series}</b><button data-pd-series="${k}:${i}:1" aria-label="Más series">${ic('plus')}</button></div>
            <button class="pd-quitar" data-pd-quitar="${k}:${i}" aria-label="Quitar">${ic('xmark')}</button></div>`; }).join('')}
        <button class="pd-anadir" data-pd-anadir-ej="${k}">${ic('plus_circle_fill')}Añadir ejercicio</button></div>`;
    });
    if (pp.dias.length < 6) html += `<button class="pd-anadir-dia" data-pd-anadir-dia>${ic('plus')}Añadir día</button>`;
    html += `<div class="block"><button class="boton-grande secundario pd-compartir" data-pd-compartir>${ic('square_arrow_up')}Compartir mi rutina</button></div>
      <div class="block" style="margin-top:0"><button class="boton-grande" data-pd-usar>${ic('checkmark_alt')}${E.familia === 'personal' ? 'Ya la estás usando' : 'Usar mi rutina'}</button>
      <div class="pd-pie"><button class="enlace-suave" data-pd-importar>${ic('square_arrow_down')}Importar otra rutina</button><button class="enlace-peligro" data-pd-reset>Empezar de cero</button></div></div>`;
    return { titulo: 'Mi rutina', atras: true, html };
  }
  const muscTxt = (ej, n = 2) => `<span class="m-p">${esc(nombresMusculos(ej.principal, n))}</span>${ej.secundario.length ? `<span class="m-s">, ${esc(nombresMusculos(ej.secundario, n))}</span>` : ''}`;
  const tarjetaOpcion = (ej, attrs, on, nota = '') => `<button class="ej-card pd-opcion ${on ? 'on' : ''}" ${attrs}>
      <span class="ec-fig">${animacion(ej, 'mini')}</span><span class="ec-info"><b>${esc(ej.nombre)}</b>
      <span class="ec-musc"><span class="m-p">${esc(nombresMusculos(ej.principal, 2))}</span>${ej.secundario.length ? `<span class="m-s">, ${esc(nombresMusculos(ej.secundario, 2))}</span>` : ''}</span>
      <span class="ec-receta"><span>${esc(ej.equipo)}</span>${nota ? `<span class="pd-nota">${esc(nota)}</span>` : ''}</span></span>
      <span class="marcar-ej ${on ? 'on' : ''}">${ic(on ? 'checkmark_alt' : 'plus')}</span></button>`;
  // añadir: todos los ejercicios que encajan en ese tipo de día, agrupados por hueco y con su figura
  function pAnadir({ dia }) {
    const k = Number(dia); const d = E.personal && E.personal.dias[k]; if (!d) return { titulo: 'Añadir', atras: true, html: '' };
    const enDia = new Set(d.ejercicios.map((x) => x.ej)); const enSemana = new Set(E.personal.dias.flatMap((x) => x.ejercicios.map((y) => y.ej)));
    const huecos = [...new Set([...TIPOS_DIA[d.tipo].huecos, ...TIPOS_DIA[d.tipo].extra].map((x) => x.split(':')[0]))];
    const html = `<div class="pd-elegir-cab">Ejercicios que encajan en un día de <b>${esc(TIPOS_DIA[d.tipo].nombre)}</b>. Toca uno para añadirlo.</div>
      ${huecos.map((h) => `${seccion(HUECO_NOMBRE[h])}<div class="ej-lista">${ejerciciosDe(h).map((ej) =>
        tarjetaOpcion(ej, `data-pd-anadir-sel="${k}:${h}:${ej.clave}"`, false, enDia.has(ej.clave) ? 'Ya está en este día' : enSemana.has(ej.clave) ? 'Ya está en otro día' : '')).join('')}</div>`).join('')}`;
    return { titulo: 'Añadir ejercicio', atras: true, html };
  }
  const tarjetasEnfoque = (sel) => `<div class="enfoques">${Object.entries(ENFOQUES).map(([k, e]) => `<button class="enfoque e-${k} ${k === sel ? 'on' : ''}" data-pd-enfoque="${k}">
      <span class="ef-ic">${ic(e.icono)}</span><b>${esc(e.nombre)}</b><span>${esc(e.desc)}</span></button>`).join('')}</div>`;
  function pElegir({ dia, idx }) {
    const d = E.personal && E.personal.dias[Number(dia)]; const x = d && d.ejercicios[Number(idx)];
    if (!x) return { titulo: 'Elegir', atras: true, html: '' };
    const html = `<div class="pd-elegir-cab">Ejercicios que encajan en <b>${esc(HUECO_NOMBRE[x.hueco])}</b> (${esc(TIPOS_DIA[d.tipo].nombre)}).</div>
      <div class="ej-lista">${ejerciciosDe(x.hueco).map((ej) => tarjetaOpcion(ej, `data-pd-escoger="${dia}:${idx}:${ej.clave}"`, ej.clave === x.ej)).join('')}</div>`;
    return { titulo: HUECO_NOMBRE[x.hueco], atras: true, html };
  }
  function cambioPersonal() {
    if (E.activa && /^personal_/.test(E.activa.diaId)) E.activa = null; // los ejercicios del día han cambiado
    instalarPersonal(E); guardar(); refrescar();
  }
  // ---------------------------------------------------------------- MI RUTINA: compartir por enlace
  // La rutina va codificada en el propio enlace (después de #, que el navegador no envía a ningún servidor).
  const b64e = (t) => btoa(unescape(encodeURIComponent(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const b64d = (t) => decodeURIComponent(escape(atob(t.replace(/-/g, '+').replace(/_/g, '/'))));
  const codigoRutina = (pp) => b64e(JSON.stringify({ v: 1, e: pp.enfoque || 'equilibrada', d: pp.dias.map((d) => [d.tipo, d.ejercicios.map((x) => [x.hueco, x.ej, x.series])]) }));
  // lee un enlace o un código y comprueba todo: tipos de día, ejercicios que existen y que encajan en su hueco, series de 1 a 6
  function leerCodigo(txt) {
    try {
      const m = String(txt).match(/rutina=([A-Za-z0-9_-]+)/); const o = JSON.parse(b64d(m ? m[1] : String(txt).trim()));
      if (o.v !== 1 || !Array.isArray(o.d) || !o.d.length || o.d.length > 6) return null;
      const dias = o.d.map(([tipo, ejs]) => { if (!TIPOS_DIA[tipo] || !Array.isArray(ejs)) throw new Error('tipo');
        return { tipo, ejercicios: ejs.filter(([h, ej]) => D.ejercicios[ej] && D.ejercicios[ej].hueco === h).slice(0, 10)
          .map(([h, ej, n]) => ({ hueco: h, ej, series: Math.max(1, Math.min(6, Number(n) || 4)) })) }; });
      if (dias.some((d) => !d.ejercicios.length)) return null;
      return { enfoque: ENFOQUES[o.e] ? o.e : 'equilibrada', dias, base: JSON.stringify(dias) };
    } catch (_) { return null; }
  }
  async function compartirRutina() {
    const url = `${location.origin}${location.pathname}#rutina=${codigoRutina(E.personal)}`;
    const texto = `Te paso mi rutina de entreno (${E.personal.dias.map((d) => TIPOS_DIA[d.tipo].nombre).join(', ')}). Ábrela con la app Entrenador: ${url}`;
    if (navigator.share) { try { await navigator.share({ title: 'Mi rutina', text: texto }); return; } catch (err) { if (err && err.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(texto); aviso('Enlace copiado: pégalo en WhatsApp'); } catch (_) { app.dialog.alert(esc(url), 'Copia este enlace'); }
  }
  function ofrecerImportar(pp) {
    const ios = /iPhone|iPad/.test(navigator.userAgent); const enSafari = ios && !navigator.standalone;
    const txt = `${pp.dias.length} días: ${esc(pp.dias.map((d) => TIPOS_DIA[d.tipo].nombre).join(', '))}.${E.personal ? ' Sustituirá tu rutina personalizada actual.' : ''}`
      + (enSafari ? '<br><br>Estás en Safari. Si usas la app desde la pantalla de inicio, copia el enlace y pégalo allí en Mi rutina, Importar rutina.' : '');
    app.dialog.confirm(txt, 'Te han pasado una rutina', () => {
      E.personal = pp; E.familia = 'personal'; E.dias = pp.dias.length; cambioPersonal(); navegar('/personal/'); aviso('Rutina importada: ya la estás usando'); });
  }
  function importarDesdeTexto() {
    app.dialog.prompt('Pega aquí el enlace que te han pasado.', 'Importar rutina', (txt) => {
      const pp = leerCodigo(txt); if (!pp) { aviso('Ese enlace no es una rutina válida'); return; } ofrecerImportar(pp); });
  }

  function accionesPersonal(ds) {
    const pp = E.personal;
    if ('pdCompartir' in ds) { compartirRutina(); return; }
    if ('pdImportar' in ds) { importarDesdeTexto(); return; }
    if (ds.pdCrear) { E.personal = plantillaPersonal(Number(ds.pdCrear), enfoqueElegido); cambioPersonal(); return; }
    if (ds.pdEnfoque) { enfoqueElegido = ds.pdEnfoque; refrescar(); return; }
    if (ds.pdReenfoque || ds.pdRedias) {
      const enf = ds.pdReenfoque || pp.enfoque || 'equilibrada'; let n = ds.pdRedias ? Number(ds.pdRedias) : pp.dias.length;
      if (!ENFOQUES[enf].dias[n]) n = Math.max(...Object.keys(ENFOQUES[enf].dias).map(Number).filter((x) => x <= n));
      if (enf === (pp.enfoque || 'equilibrada') && n === pp.dias.length) return;
      const rehacer = () => { E.personal = plantillaPersonal(n, enf); if (E.familia === 'personal') E.dias = n; cambioPersonal();
        aviso(`Rutina rehecha: ${ENFOQUES[enf].nombre}, ${n} días`); };
      if (editada(pp)) app.dialog.confirm('Has cambiado ejercicios a tu gusto. Si cambias el punto de partida, la rutina se rehace y esos cambios se pierden.', 'Cambiar punto de partida', rehacer);
      else rehacer();
      return; }
    if (ds.pdSeries) { const [k, i, d] = ds.pdSeries.split(':').map(Number); const x = pp.dias[k].ejercicios[i]; x.series = Math.max(1, Math.min(6, x.series + d)); cambioPersonal(); return; }
    if (ds.pdQuitar) { const [k, i] = ds.pdQuitar.split(':').map(Number); if (pp.dias[k].ejercicios.length <= 2) { aviso('Deja al menos 2 ejercicios por día'); return; }
      pp.dias[k].ejercicios.splice(i, 1); cambioPersonal(); return; }
    if (ds.pdEscoger) { const [k, i, clave] = ds.pdEscoger.split(':'); pp.dias[Number(k)].ejercicios[Number(i)].ej = clave; cambioPersonal(); app.views.current.router.back(); return; }
    if (ds.pdTipo) { const k = Number(ds.pdTipo);
      app.actions.create({ buttons: [[{ text: 'Tipo de día', label: true }, ...Object.entries(TIPOS_DIA).map(([t, info]) => ({ text: info.nombre, bold: pp.dias[k].tipo === t,
        onClick: () => { const usados = new Set(pp.dias.flatMap((d, j) => (j === k ? [] : d.ejercicios.map((x) => x.ej)))); pp.dias[k] = diaPersonal(t, usados); cambioPersonal(); } }))],
      [{ text: 'Cancelar', color: 'red' }]] }).open(); return; }
    if (ds.pdAnadirEj) { navegar(`/anadir/${ds.pdAnadirEj}/`); return; }
    if (ds.pdAnadirSel) { const [k, h, clave] = ds.pdAnadirSel.split(':');
      pp.dias[Number(k)].ejercicios.push({ hueco: h, ej: clave, series: PESADO.has(h) ? 4 : 3 }); cambioPersonal(); app.views.current.router.back();
      aviso(`Añadido: ${D.ejercicios[clave].nombre}`); return; }
    if (ds.pdMas) { const k = Number(ds.pdMas);
      app.actions.create({ buttons: [[
        ...(k > 0 ? [{ text: 'Subir este día', onClick: () => { [pp.dias[k - 1], pp.dias[k]] = [pp.dias[k], pp.dias[k - 1]]; cambioPersonal(); } }] : []),
        ...(k < pp.dias.length - 1 ? [{ text: 'Bajar este día', onClick: () => { [pp.dias[k + 1], pp.dias[k]] = [pp.dias[k], pp.dias[k + 1]]; cambioPersonal(); } }] : []),
        ...(pp.dias.length > 2 ? [{ text: 'Quitar este día', color: 'red', onClick: () => { pp.dias.splice(k, 1); if (E.familia === 'personal') E.dias = pp.dias.length; cambioPersonal(); } }] : [])],
      [{ text: 'Cancelar', color: 'red' }]] }).open(); return; }
    if ('pdAnadirDia' in ds) { const n = pp.dias.length; const sugerido = ((ENFOQUES[pp.enfoque || 'equilibrada'].dias[n + 1] || ENFOQUES.equilibrada.dias[n + 1] || [])[n] || '').split('*')[0];
      app.actions.create({ buttons: [[{ text: 'Añadir un día de', label: true }, ...Object.entries(TIPOS_DIA).map(([t, info]) => ({ text: info.nombre + (t === sugerido ? ' (recomendado)' : ''), bold: t === sugerido,
        onClick: () => { const usados = new Set(pp.dias.flatMap((d) => d.ejercicios.map((x) => x.ej))); pp.dias.push(diaPersonal(t, usados)); if (E.familia === 'personal') E.dias = pp.dias.length; cambioPersonal(); } }))],
      [{ text: 'Cancelar', color: 'red' }]] }).open(); return; }
    if ('pdUsar' in ds) { E.familia = 'personal'; E.dias = pp.dias.length; diaElegido = null; cambioPersonal(); aviso('Ahora entrenas con tu rutina'); return; }
    if ('pdReset' in ds) app.dialog.confirm('Se borra tu rutina personalizada (no tu historial).', 'Empezar de cero', () => {
      if (E.familia === 'personal') E.familia = personas().find((f) => f !== 'personal') || null; E.personal = null; cambioPersonal(); });
  }

  // ---------------------------------------------------------------- descanso a pantalla completa
  let tFin = 0, tTotal = 0, tIntervalo = null, audio = null, avisado = false;
  const RD = 92, CD = 2 * Math.PI * RD; const capa = () => document.getElementById('descanso');
  function iniciarDescanso(seg, siguiente) {
    tTotal = seg; tFin = Date.now() + seg * 1000; avisado = false;
    const c = capa(); c.querySelector('.desc-ej').textContent = ''; c.querySelector('.desc-sig').innerHTML = siguiente || '';
    c.querySelector('.desc-aro').innerHTML = `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="${RD}" fill="none" stroke="var(--dia)" stroke-opacity=".22" stroke-width="14"/>
      <circle class="resto" cx="100" cy="100" r="${RD}" fill="none" stroke="var(--dia)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${CD}" stroke-dashoffset="0"/></svg><div class="t"></div>`;
    c.hidden = false; prepararAudio(); clearInterval(tIntervalo); tIntervalo = setInterval(pintarDescanso, 200); pintarDescanso();
  }
  function pararDescanso() { clearInterval(tIntervalo); tIntervalo = null; const c = capa(); c.hidden = true; c.classList.remove('fin'); }
  function pintarDescanso() {
    const c = capa(); const rest = Math.ceil((tFin - Date.now()) / 1000); const fin = rest <= 0;
    if (fin && !avisado) { avisado = true; pitido(); if (navigator.vibrate) navigator.vibrate([300, 150, 300]); }
    if (rest < -120) { pararDescanso(); return; }
    const r = Math.max(rest, 0); const el = c.querySelector('.resto'); if (el) el.setAttribute('stroke-dashoffset', String(CD * (1 - (fin ? 0 : r / tTotal))));
    c.querySelector('.t').textContent = fin ? '¡Ya!' : `${Math.floor(r / 60)}:${pad(r % 60)}`;
    c.querySelector('.desc-que').textContent = fin ? 'A por la siguiente' : 'Descansa';
    c.querySelector('.desc-saltar').textContent = fin ? 'Seguir' : 'Saltar descanso'; c.classList.toggle('fin', fin);
  }
  function prepararAudio() { if (!E.sonido) return; try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); } catch (_) { audio = null; } }
  function pitido() {
    if (!E.sonido || !audio) return;
    [0, 0.25, 0.5].forEach((t) => { const o = audio.createOscillator(); const g = audio.createGain(); o.frequency.value = 880; o.connect(g); g.connect(audio.destination);
      g.gain.setValueAtTime(0.0001, audio.currentTime + t); g.gain.exponentialRampToValueAtTime(0.4, audio.currentTime + t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + t + 0.18); o.start(audio.currentTime + t); o.stop(audio.currentTime + t + 0.2); });
  }
  let bloqueo = null;
  async function pedirPantallaEncendida() { try { if ('wakeLock' in navigator && E.activa) bloqueo = await navigator.wakeLock.request('screen'); } catch (_) { /* no soportado */ } }
  function soltarPantalla() { try { bloqueo && bloqueo.release(); } catch (_) { /* nada */ } bloqueo = null; }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { pedirPantallaEncendida(); if (tIntervalo) pintarDescanso(); } });

  // ---------------------------------------------------------------- páginas y navegación
  const PANTALLAS = { similar: pSimilar, personal: pPersonal, elegir: pElegir, anadir: pAnadir, hoy: pHoy, dia: pDia, ej: pEjercicio, sesion: pSesion, resumen: pResumen, historial: pHistorial, cuerpo: pCuerpo, ajustes: pAjustes };
  function navbar(c) {
    return `<div class="navbar ${c.grande ? 'navbar-large' : ''}"><div class="navbar-bg"></div><div class="navbar-inner sliding">
      ${c.atras ? '<div class="left"><a href="#" class="link back"><i class="icon icon-back"></i><span class="if-not-md">Atrás</span></a></div>' : ''}
      <div class="title">${esc(c.titulo)}${c.sub && !c.grande ? `<span class="subtitle">${esc(c.sub)}</span>` : ''}</div>
      ${c.derecha ? `<div class="right">${c.derecha}</div>` : ''}
      ${c.grande ? `<div class="title-large"><div class="title-large-text">${esc(c.titulo)}</div></div>` : ''}</div></div>`;
  }
  function construir(nombre, params) {
    const c = PANTALLAS[nombre](params || {});
    return `<div class="page ${nombre === 'sesion' ? 'no-toolbar' : ''}" data-name="${nombre}" data-ruta="${nombre}" data-params="${esc(JSON.stringify(params || {}))}">${navbar(c)}
      <div class="page-content entra">${c.html}<div style="height:30px"></div></div></div>`;
  }
  function repintar(pageEl) {
    if (!pageEl || !pageEl.dataset.ruta) return;
    const c = PANTALLAS[pageEl.dataset.ruta](JSON.parse(pageEl.dataset.params || '{}'));
    const pc = pageEl.querySelector('.page-content'); const y = pc.scrollTop;
    const antes = [...pc.querySelectorAll('.anillo-valor')].map((a) => a.getAttribute('stroke-dashoffset'));
    pc.innerHTML = c.html + '<div style="height:30px"></div>'; pc.scrollTop = y;
    // los anillos que cambian de valor se mueven desde el valor anterior
    pc.querySelectorAll('.anillo-valor').forEach((a, k) => { const nuevo = a.getAttribute('stroke-dashoffset');
      if (antes[k] == null || antes[k] === nuevo) return;
      a.style.transition = 'none'; a.style.strokeDashoffset = antes[k] + 'px'; a.getBoundingClientRect();
      a.style.transition = ''; a.style.strokeDashoffset = nuevo + 'px'; });
    tras(pageEl);
  }
  function tras(pageEl) {
    if (pageEl.dataset.ruta === 'historial') montarCalendario(pageEl); montarVisores(pageEl);
    const pc = pageEl.querySelector('.page-content.entra'); if (pc) setTimeout(() => pc.classList.remove('entra'), 1400); // la entrada solo una vez
  }
  const vistas = () => [...document.querySelectorAll('.view')].map((v) => v.f7View).filter(Boolean);
  const paginaActual = () => app.views.current && app.views.current.router.currentPageEl;
  // la página que se ve se repinta la última para que su color sea el que quede
  function refrescar() { const act = paginaActual(); for (const v of vistas()) if (v.router.currentPageEl !== act) repintar(v.router.currentPageEl); if (act) repintar(act); }
  function navegar(url, opts) { app.views.current.router.navigate(url, opts); }
  let toastActual = null;
  function aviso(texto) { if (toastActual) toastActual.close(); toastActual = app.toast.create({ text: texto, position: 'top', closeTimeout: 2200 }); toastActual.open(); }

  const ruta = (path, nombre) => ({ path, async({ to, resolve }) { resolve({ content: construir(nombre, to.params) }); } });
  const app = new Framework7({
    el: '#app', name: 'Entrenador', theme: 'ios', darkMode: true, colors: { primary: HEX.rosa },
    dialog: { buttonOk: 'Aceptar', buttonCancel: 'Cancelar' },
    view: { browserHistory: false, iosSwipeBack: true },
    routes: [ruta('/', 'hoy'), ruta('/historial/', 'historial'), ruta('/cuerpo/', 'cuerpo'), ruta('/ajustes/', 'ajustes'), ruta('/personal/', 'personal'), ruta('/elegir/:dia/:idx/', 'elegir'), ruta('/anadir/:dia/', 'anadir'), ruta('/similar/:dia/:idx/', 'similar'),
      ruta('/dia/:id/', 'dia'), ruta('/ej/:clave/:dia/:idx/', 'ej'), ruta('/sesion/', 'sesion'), ruta('/resumen/:id/', 'resumen')],
    on: {
      pageInit(page) { tras(page.el); },
      pageBeforeIn(page) { if (page.el.dataset.visto) repintar(page.el); page.el.dataset.visto = '1'; },
      tabShow() { const p = paginaActual(); if (p) repintar(p); },
    },
  });
  app.views.create('#view-hoy', { url: '/', main: true });
  app.views.create('#view-historial', { url: '/historial/' });
  app.views.create('#view-cuerpo', { url: '/cuerpo/' });
  app.views.create('#view-plan', { url: '/ajustes/' });

  // ---------------------------------------------------------------- eventos
  const SEL = '[data-familia-dias],[data-cuerpo],[data-pd-compartir],[data-pd-importar],[data-similar-sel],[data-pd-enfoque],[data-pd-reenfoque],[data-pd-redias],[data-pd-anadir-sel],[data-pd-crear],[data-pd-series],[data-pd-quitar],[data-pd-escoger],[data-pd-tipo],[data-pd-anadir-ej],[data-pd-mas],[data-pd-anadir-dia],[data-pd-usar],[data-pd-reset],[data-check],[data-desmarcar],[data-elegir],[data-musculo],[data-modo-cuerpo],[data-periodo],[data-empezar],[data-dias],[data-familia],[data-hecho],[data-paso],[data-ir-ej],[data-ej-hecho],[data-saltar],[data-terminar],[data-cancelar],[data-t],[data-exportar],[data-borrar-todo],[data-borrar-sesion]';
  document.addEventListener('click', (ev) => {
    const t = ev.target.closest(SEL); if (!t) return;
    const ds = t.dataset; if (t.tagName === 'A') ev.preventDefault();
    if (ds.cuerpo) { E.cuerpo = ds.cuerpo; guardar(); const v = visores.get('cuerpo'); if (v) { v.destruir(); visores.delete('cuerpo'); }
      document.querySelectorAll('.visor3d').forEach((c) => { delete c.dataset.montado; c.innerHTML = '<div class="visor-carga">Cargando el cuerpo en 3D...</div>'; c.classList.remove('listo'); });
      refrescar(); aviso(ds.cuerpo === 'mujer' ? 'Cuerpo 3D: mujer' : 'Cuerpo 3D: hombre'); return; }
    if (ds.similarSel) { const [dia, i, clave] = ds.similarSel.split(':');
      enEntreno(dia, () => { E.activa.ejercicios[Number(i)].ej = clave; guardar(); app.views.current.router.back(); refrescar(); aviso(`Hoy haces: ${D.ejercicios[clave].nombre}`); }); return; }
    if (Object.keys(ds).some((k) => k.startsWith('pd'))) { accionesPersonal(ds); return; }
    if (ds.check) { const [dia, i] = ds.check.split(':'); marcarEjercicio(dia, Number(i)); }
    else if ('desmarcar' in ds) { E.activa = null; guardar(); refrescar(); }
    else if (ds.elegir) { diaElegido = ds.elegir; refrescar(); const pc = document.querySelector('#view-hoy .page-current .page-content'); if (pc) pc.scrollTo({ top: 0, behavior: 'smooth' }); }
    else if (ds.musculo) seleccionarMusculo(musculoSel === ds.musculo ? null : ds.musculo);
    else if (ds.modoCuerpo) { modoCuerpo = ds.modoCuerpo; musculoSel = null; refrescar(); }
    else if (ds.periodo) { periodoCalor = Number(ds.periodo); refrescar(); }
    else if (ds.empezar) empezar(ds.empezar);
    else if (ds.dias) { E.dias = Number(ds.dias); diaElegido = null; guardar(); refrescar(); }
    else if (ds.familiaDias) { const [f, n] = ds.familiaDias.split(':'); E.familia = f; E.dias = Number(n); diaElegido = null; guardar(); refrescar(); }
    else if (ds.familia) { E.familia = ds.familia; if (!diasDe(E.familia).includes(E.dias)) E.dias = diasDe(E.familia)[0]; diaElegido = null; guardar(); refrescar(); }
    else if (ds.hecho) { const [i, j] = ds.hecho.split(':').map(Number); serieHecha(i, j); }
    else if (ds.paso) {
      const [k, sgn] = ds.paso.split(':'); const caja = t.closest('.caja'); const inp = caja.querySelector('input'); const v = num(inp.value) || 0;
      const paso = k === 'peso' ? (v >= 20 ? 2.5 : 1) : (caja.querySelector('.et').textContent === 'Segundos' ? 5 : 1);
      inp.value = fmt(Math.max(0, Math.round((v + Number(sgn) * paso) * 100) / 100)); inp.dispatchEvent(new Event('input', { bubbles: true }));
    }
    else if (ds.ejHecho) alternarEjercicio(Number(ds.ejHecho));
    else if (ds.irEj) { E.activa.foco = Number(ds.irEj); guardar(); refrescar(); arriba(); }
    else if (ds.saltar) saltar(Number(ds.saltar));
    else if ('terminar' in ds) terminar();
    else if ('cancelar' in ds) app.dialog.confirm('No se guardará nada de este entreno.', 'Descartar entreno', descartar);
    else if (ds.t) { if (ds.t === 'x') pararDescanso(); else { tFin += Number(ds.t) * 1000; tTotal = Math.max(tTotal + Number(ds.t), 1); avisado = false; pintarDescanso(); } }
    else if ('exportar' in ds) exportar();
    else if ('borrarTodo' in ds) app.dialog.confirm('Se borra todo tu historial. No se puede deshacer.', 'Borrar datos', () => { localStorage.removeItem(CLAVE); E = cargar(); guardar(); refrescar(); });
    else if (ds.borrarSesion) app.dialog.confirm('Se borra del historial.', 'Borrar entreno', () => { E.historial = E.historial.filter((s) => s.id !== ds.borrarSesion); guardar(); app.views.current.router.back(); refrescar(); });
  });
  document.addEventListener('input', (ev) => { const t = ev.target; if (t.dataset.k && E.activa) { E.activa.ejercicios[+t.dataset.i].series[+t.dataset.j][t.dataset.k] = t.value.trim(); guardar(); } });
  document.addEventListener('change', (ev) => {
    const t = ev.target;
    if (t.id === 'chk-sonido') { E.sonido = t.checked; guardar(); }
    if (t.id === 'importar' && t.files[0]) importar(t.files[0]);
  });
  function exportar() {
    const blob = new Blob([JSON.stringify(E, null, 1)], { type: 'application/json' }); const nombre = `entrenador_copia_${hoy()}.json`;
    const file = new File([blob], nombre, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: 'Copia de Entrenador' }).catch(() => {}); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function importar(f) {
    const rd = new FileReader();
    rd.onload = () => { try { const e = JSON.parse(rd.result); if (!e || !Array.isArray(e.historial)) throw new Error('formato');
      app.dialog.confirm(`La copia tiene ${e.historial.length} entrenos y sustituye lo actual.`, 'Recuperar copia', () => { E = migrar(e); guardar(); refrescar(); aviso('Copia recuperada'); });
    } catch (_) { aviso('Ese archivo no es una copia de Entrenador'); } };
    rd.readAsText(f);
  }
  guardar(); if (E.activa) pedirPantallaEncendida();
  const enlaceRutina = location.hash.match(/rutina=([A-Za-z0-9_-]+)/);
  if (enlaceRutina) { history.replaceState(null, '', location.pathname); const pp = leerCodigo(enlaceRutina[1]);
    setTimeout(() => (pp ? ofrecerImportar(pp) : aviso('El enlace de rutina no es válido')), 700); }
})();
