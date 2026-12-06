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
    const antes = { dani: 'equilibrada', cristina: 'gluteo' };
    if (antes[e.familia]) e.familia = antes[e.familia];
    const ids = (id) => String(id || '').replace(/^dani_/, 'equilibrada_').replace(/^cristina_/, 'gluteo_');
    for (const x of e.historial) x.diaId = ids(x.diaId);
    if (e.activa) e.activa.diaId = ids(e.activa.diaId);
    if (!personas().includes(e.familia)) e.familia = null;
    if (!DIAS_POSIBLES.includes(e.dias)) e.dias = 4;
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
        <p class="peq suave">Las dos tienen los mismos días y ejercicios, para poder entrenar juntos. Lo puedes cambiar cuando quieras.</p></div>` };
    }
    const r = rutina(); const sem = semana(); const sig = siguienteDia(r); const ya = hechosSemana(r); const h = hoy();
    const a = E.activa && r.dias.some((d) => d.id === E.activa.diaId) ? E.activa : null;
    const foco = a ? r.dias.find((d) => d.id === a.diaId) : sig;
    usarColor(colorDia(foco.id));
    const plan = r.dias_por_semana === E.dias && r.dias_semana && r.dias_semana.length === E.dias ? r.dias_semana : SEMANA_TIPO[E.dias];
    const quedan = Math.max(0, E.dias - sem.hechos);
    // cabecera: fecha y tu plan
    let html = `<div class="fecha-cab">${esc(mayus(nombreFecha(h)))}</div>
      <a href="/ajustes/" class="pastilla-plan"><span class="pp-punto"></span><b>${esc(nombrePersona(E.familia))}</b><span>${E.dias} días por semana</span>${ic('chevron_down')}</a>`;
    // tarjeta principal: lo que toca, con la demostración del primer ejercicio
    const marc = a ? a.ejercicios.filter(ejHecho).length : 0; const n = foco.ejercicios.length;
    const musc = nombresMusculos(Object.entries(foco.principales || {}).sort((p, q) => q[1] - p[1]).map((p) => p[0]), 3);
    html += `<a href="/dia/${foco.id}/" class="hero-dia">
        <div class="hd-texto"><div class="hd-eti">${a ? 'A medias' : ya.get(foco.id) ? 'Otra vez' : 'Te toca'}</div>
          <h2>${esc(nombreCorto(foco))}</h2><p>${esc(musc)}</p>
          <div class="hd-datos"><div><b>${n}</b>ejercicios</div><div><b>${series(foco)}</b>series</div><div><b>${minutosDia(foco)}</b>min</div></div>
          <span class="hd-boton">${ic('play_fill')}${a ? `Seguir (${marc} de ${n})` : 'Empezar'}</span></div>
        <div class="hd-fig">${animacion(D.ejercicios[foco.ejercicios[0].ej], 'hero')}</div>
        ${a ? `<div class="hd-progreso"><i style="width:${Math.round((marc / n) * 100)}%"></i></div>` : ''}</a>`;
    const hechoHoy = sesionesDel(h).pop();
    if (hechoHoy) { const b = buscarDia(hechoHoy.diaId);
      html += `<a href="/resumen/${hechoHoy.id}/" class="hecho-hoy">${ic('checkmark_circle_fill')}<span>Hoy ya has hecho <b>${esc(b ? nombreCorto(b.d) : 'un entreno')}</b></span>${ic('chevron_right')}</a>`; }
    // la semana: anillo y los siete días
    html += `${seccion('Esta semana')}<div class="semana-card">
        <div class="sc-anillo">${anillo(sem.hechos / E.dias, 84, 11)}<div class="sc-num"><b>${sem.hechos}</b><span>de ${E.dias}</span></div></div>
        <div class="sc-der"><div class="sc-tit">${quedan ? (quedan === 1 ? 'Te queda 1 entreno' : `Te quedan ${quedan} entrenos`) : '¡Semana completa!'}</div>
          <div class="sc-dias">${sem.dias.map((iso, i) => { const ses = sesionesDel(iso); const c = ses.length ? HEX[colorDia(ses[ses.length - 1].diaId)] : '';
            const cls = [ses.length ? 'hecho' : '', iso === h ? 'hoy' : '', !ses.length && iso >= h && plan.includes(i + 1) ? 'plan' : ''].join(' ');
            return `<div class="sc-dia ${cls}" style="${c ? `--c:${c}` : ''}"><span>${LETRAS[i]}</span><i>${ses.length ? ic('checkmark') : ''}</i></div>`; }).join('')}</div></div></div>`;
    // todos los días de la rutina
    const filas = r.dias.map((x) => {
      const s = ya.get(x.id); const ax = a && a.diaId === x.id ? a : null; const m = ax ? ax.ejercicios.filter(ejHecho).length : 0;
      const sub = ax && m ? `A medias: ${m} de ${x.ejercicios.length}` : s ? `Hecho el ${DIAS_LARGOS[deIso(isoDeInstante(s.fin)).getDay()]}` : `${x.ejercicios.length} ejercicios, unos ${minutosDia(x)} min`;
      return item({ href: `/dia/${x.id}/`, media: disco(x.id, 40, s ? ic('checkmark') : undefined), titulo: esc(nombreCorto(x)), sub,
        texto: `<span class="musc-dia">${esc(nombresMusculos(Object.entries(x.principales || {}).sort((p, q) => q[1] - p[1]).map((p) => p[0])))}</span>`,
        after: x.id === foco.id && !s ? (a ? 'En curso' : 'Te toca') : '', liClase: [s ? 'dia-hecho' : '', x.id === foco.id ? 'dia-sel' : ''].join(' ') });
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
    html += `<div class="ej-lista">${d.ejercicios.map((e, i) => { const ej = D.ejercicios[e.ej]; const on = a && ejHecho(a.ejercicios[i]);
      const nS = a ? a.ejercicios[i].series.length : e.series;
      const musc = `<span class="m-p">${esc(nombresMusculos(ej.principal, 2))}</span>${ej.secundario.length ? `<span class="m-s">, ${esc(nombresMusculos(ej.secundario, 2))}</span>` : ''}`;
      return `<div class="ej-card ${on ? 'on' : ''} ${ultimoMarcado === `${id}:${i}` ? 'pop' : ''}">
        <a href="/ej/${e.ej}/${id}/${i}/" class="ec-fig">${animacion(ej, 'mini')}<span class="ec-n">${i + 1}</span></a>
        <a href="/ej/${e.ej}/${id}/${i}/" class="ec-info"><b>${esc(ej.nombre)}</b><div class="ec-musc">${musc}</div>
          <div class="ec-receta"><span class="ec-series">${nS} × ${esc(e.reps)}</span><span>${esc(e.descanso)}</span></div></a>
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
  function marcarEjercicio(diaId, i) {
    const hacer = () => {
      if (!E.activa || E.activa.diaId !== diaId) { nuevoEntreno(diaId); pedirPantallaEncendida(); } // pantalla encendida mientras entrenas
      const x = E.activa.ejercicios[i]; const on = !ejHecho(x); x.series.forEach((z) => { z.hecho = on; });
      ultimoMarcado = on ? `${diaId}:${i}` : null; guardar(); refrescar(); ultimoMarcado = null;
      if (on && navigator.vibrate) navigator.vibrate(12);
    };
    if (E.activa && E.activa.diaId !== diaId && E.activa.ejercicios.some(ejHecho)) {
      const b = buscarDia(E.activa.diaId);
      app.dialog.confirm(`Tienes ${esc(b ? nombreCorto(b.d) : 'otro día')} a medias sin terminar. Si marcas aquí, se descarta.`, 'Cambiar de día', hacer); return;
    }
    hacer();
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
      texto: x.series.some((z) => z.reps) ? `<span class="marcas">${x.series.map(marca).join('   ')}</span>` : `${x.series.length} series` }));
    if (b) for (const e of b.d.ejercicios) if (!s.ejercicios.some((x) => x.ej === e.ej)) filas.push(item({ media: `<i class="f7-icons suave">circle</i>`, titulo: `<span class="suave">${esc(D.ejercicios[e.ej].nombre)}</span>`, texto: 'No hecho' }));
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
      const arrancar = () => { try { visores.set('cuerpo', window.Visor3D.montar(cont, { ...opcionesVisor(), alFallar: fallo })); } catch (_) { fallo(); } };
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
    if (r.dias_por_semana === E.dias) return `Pensada para ${E.dias} días: ${lista}.`;
    const pensada = `Esta rutina está pensada para ${dias.join(' o ')} días.`;
    return E.dias < r.dias_por_semana
      ? `${pensada} Con ${E.dias} a la semana vas rotando sus ${r.dias_por_semana} días (${lista}): cada semana sigues donde lo dejaste.`
      : `${pensada} Con ${E.dias} a la semana repites los primeros días de ${lista}.`;
  }
  const SEMANA_TIPO = { 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 6], 5: [1, 2, 3, 5, 6], 6: [1, 2, 3, 4, 5, 6] };
  const LETRAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const NOMBRES_DIA = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  function pAjustes() {
    const r = rutina(); const dias = E.familia ? diasDe(E.familia) : [];
    const tarjetas = personas().map((f, k) => { const rf = rutinaDe(f); const on = E.familia === f;
      return `<button class="tarjeta-rutina t${k + 1} ${on ? 'on' : ''}" data-familia="${f}">
        <div class="tr-cab"><b>${esc(nombrePersona(f))}</b><span class="tr-check">${ic('checkmark_alt')}</span></div>
        <p>${esc(rf.subtitulo)}</p>
        <div class="tr-dias">${rf.dias.map((d) => `<span style="--c:${HEX[colorDia(d.id)]}">${esc(nombreCorto(d))}</span>`).join('')}</div></button>`; }).join('');
    const semana = r.dias_por_semana === E.dias && r.dias_semana && r.dias_semana.length === E.dias ? r.dias_semana : SEMANA_TIPO[E.dias];
    const html = `${seccion('Rutina')}<div class="tarjetas-rutina">${tarjetas}</div>
      ${E.familia ? `${seccion('Días por semana')}<div class="bloque-dias">
        <div class="dias-num">${DIAS_POSIBLES.map((n) => `<button data-dias="${n}" class="${E.dias === n ? 'on' : ''}">${n}</button>`).join('')}</div>
        <div class="semana-tira">${LETRAS.map((l, i) => `<span class="${semana.includes(i + 1) ? 'on' : ''}">${l}</span>`).join('')}</div>
        <p class="nota-dias">Por ejemplo: ${semana.map((i) => NOMBRES_DIA[i - 1]).join(', ').replace(/, ([^,]*)$/, ' y $1')}. ${notaDias(r, dias)}</p></div>` : ''}
      ${seccion('Tus datos')}<div class="list list-strong inset list-dividers"><ul>
        <li><a href="#" class="item-link item-content" data-exportar><div class="item-media">${ic('arrow_down_doc')}</div><div class="item-inner"><div class="item-title">Hacer copia de seguridad</div></div></a></li>
        <li><label class="item-link item-content"><div class="item-media">${ic('arrow_up_doc')}</div><div class="item-inner"><div class="item-title">Recuperar copia</div></div><input type="file" accept="application/json,.json" id="importar" hidden></label></li>
        <li><a href="#" class="item-link item-content" data-borrar-todo><div class="item-media">${ic('trash')}</div><div class="item-inner"><div class="item-title color-red">Borrar todos los datos</div></div></a></li></ul></div>
      <div class="block creditos">Tus datos solo se guardan en este iPhone. Interfaz: Framework7 (MIT). Modelo 3D: BodyParts3D, © The Database Center for Life Science (CC BY 4.0).
        Figuras animadas propias; dibujos de los PDF: Everkinetic (CC BY-SA 4.0). Orientativo: no sustituye a un profesional si tienes lesiones.</div>`;
    return { titulo: 'Tu plan', atras: true, html };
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
  const PANTALLAS = { hoy: pHoy, dia: pDia, ej: pEjercicio, sesion: pSesion, resumen: pResumen, historial: pHistorial, cuerpo: pCuerpo, ajustes: pAjustes };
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
    view: { browserHistory: false, iosSwipeBack: true },
    routes: [ruta('/', 'hoy'), ruta('/historial/', 'historial'), ruta('/cuerpo/', 'cuerpo'), ruta('/ajustes/', 'ajustes'),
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

  // ---------------------------------------------------------------- eventos
  const SEL = '[data-check],[data-desmarcar],[data-elegir],[data-musculo],[data-modo-cuerpo],[data-periodo],[data-empezar],[data-dias],[data-familia],[data-hecho],[data-paso],[data-ir-ej],[data-ej-hecho],[data-saltar],[data-terminar],[data-cancelar],[data-t],[data-exportar],[data-borrar-todo],[data-borrar-sesion]';
  document.addEventListener('click', (ev) => {
    const t = ev.target.closest(SEL); if (!t) return;
    const ds = t.dataset; if (t.tagName === 'A') ev.preventDefault();
    if (ds.check) { const [dia, i] = ds.check.split(':'); marcarEjercicio(dia, Number(i)); }
    else if ('desmarcar' in ds) { E.activa = null; guardar(); refrescar(); }
    else if (ds.elegir) { diaElegido = ds.elegir; refrescar(); const pc = document.querySelector('#view-hoy .page-current .page-content'); if (pc) pc.scrollTo({ top: 0, behavior: 'smooth' }); }
    else if (ds.musculo) seleccionarMusculo(musculoSel === ds.musculo ? null : ds.musculo);
    else if (ds.modoCuerpo) { modoCuerpo = ds.modoCuerpo; musculoSel = null; refrescar(); }
    else if (ds.periodo) { periodoCalor = Number(ds.periodo); refrescar(); }
    else if (ds.empezar) empezar(ds.empezar);
    else if (ds.dias) { E.dias = Number(ds.dias); diaElegido = null; guardar(); refrescar(); }
    else if (ds.familia) { const nueva = !E.familia; E.familia = ds.familia; if (nueva) E.dias = diasDe(E.familia)[0]; diaElegido = null; guardar(); refrescar(); }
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
})();
