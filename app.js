/* Entrenador: web app de rutinas sobre Framework7 (tema iOS) con estética de Apple Fitness.
   Los datos del usuario se guardan en localStorage. */
(() => {
  'use strict';
  const D = window.DATOS;
  const CLAVE = 'entrenador.v1';
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (v) => { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) ? n : null; };
  const fmt = (n) => (n == null ? '' : (Math.round(n * 100) / 100).toString().replace('.', ','));
  const ahoraISO = () => new Date().toISOString();
  const fechaCorta = (t) => new Date(t).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
  const mayus = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  // fechas locales AAAA-MM-DD
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const deIso = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const sumar = (s, n) => { const d = deIso(s); d.setDate(d.getDate() + n); return iso(d); };
  const hoy = () => iso(new Date());
  const isoDeInstante = (t) => iso(new Date(t));
  const DIAS_CORTOS = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
  const ORDEN_SEMANA = [1, 2, 3, 4, 5, 6, 0];
  const nombreFecha = (s) => deIso(s).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  const cuando = (s) => { const h = hoy(); if (s === h) return 'hoy'; if (s === sumar(h, 1)) return 'mañana';
    return deIso(s).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric' }); };
  const conArticulo = (s) => (['hoy', 'mañana'].includes(cuando(s)) ? cuando(s) : 'el ' + cuando(s));

  const ic = (n) => `<i class="f7-icons">${n}</i>`;
  // colores de Apple Fitness: uno por día de la rutina
  const COLORES = ['rosa', 'lima', 'cian', 'amarillo', 'morado', 'naranja'];
  const HEX = { rosa: '#fa114f', lima: '#a6ff00', cian: '#00e5ff', amarillo: '#ffd60a', morado: '#bf5af2', naranja: '#ff9f0a' };
  const OSCURO = new Set(['lima', 'cian', 'amarillo']); // colores claros: texto negro encima

  // ---------------------------------------------------------------- estado
  let E = cargar();
  function cargar() {
    let e = null;
    try { e = JSON.parse(localStorage.getItem(CLAVE)); } catch (_) { /* nada */ }
    if (!e || !e.historial) e = { historial: [], activa: null, inicioBloque: null, semanaManual: null, sonido: true };
    return migrar(e);
  }
  function migrar(e) {
    if (!e.familia) e.familia = e.rutinaId === 'rutina_4dias_mujer' ? '2' : '1';
    if (!e.cal) e.cal = { dias: [1, 2, 4, 5], extra: [], libre: [] };
    const mapa = (id) => String(id || '').replace(/^rutina_4dias_mujer_d/, 'r2_4d_d').replace(/^rutina_4dias_d/, 'r1_4d_d');
    for (const s of e.historial) s.diaId = mapa(s.diaId);
    if (e.activa) e.activa.diaId = mapa(e.activa.diaId);
    delete e.rutinaId;
    return e;
  }
  function guardar() { localStorage.setItem(CLAVE, JSON.stringify(E)); }

  const nDias = () => Math.min(6, Math.max(2, E.cal.dias.length));
  const rutina = () => D.rutinas.find((r) => r.familia === E.familia && r.dias_por_semana === nDias()) || D.rutinas[0];
  const buscarDia = (diaId) => { for (const r of D.rutinas) for (const d of r.dias) if (d.id === diaId) return { r, d }; return null; };
  const colorDia = (diaId) => { const b = buscarDia(diaId); return b ? COLORES[b.r.dias.indexOf(b.d) % COLORES.length] : 'rosa'; };
  const usarColor = (c) => { const st = document.documentElement.style; st.setProperty('--dia', HEX[c]); st.setProperty('--dia-texto', OSCURO.has(c) ? '#000' : '#fff'); };
  const nombreCorto = (d) => d.nombre.replace(/^Día \d+:\s*/, '');
  const numDia = (d) => (d.nombre.match(/^Día (\d+)/) || [])[1] || '';
  const disco = (diaId, t = 40) => { const c = colorDia(diaId); const b = buscarDia(diaId);
    return `<span class="disco" style="--c:${HEX[c]};--tc:${OSCURO.has(c) ? '#000' : '#fff'};--t:${t}px">${b ? numDia(b.d) : ''}</span>`; };
  const series = (d) => d.ejercicios.reduce((a, e) => a + e.series, 0);
  const minutosDia = (d) => { const ns = (d.duracion.match(/\d+/g) || ['60']).map(Number); return Math.round(ns.reduce((a, b) => a + b, 0) / ns.length); };

  // ---------------------------------------------------------------- entrenamiento
  function descansoSeg(txt) {
    const t = String(txt || '').toLowerCase();
    const ns = (t.match(/\d+(?:[.,]\d+)?/g) || []).map(num);
    if (!ns.length) return 90;
    const m = ns.length > 1 ? (ns[0] + ns[1]) / 2 : ns[0];
    return Math.round(t.includes('min') ? m * 60 : m);
  }
  function repsTope(txt) { const ns = (String(txt).match(/\d+/g) || []).map(Number); return ns.length ? Math.max(...ns) : null; }
  const esTiempo = (txt) => /\bs\b|seg/.test(String(txt).toLowerCase());
  const e1rm = (p, r) => (p && r ? p * (1 + r / 30) : 0);

  function semanaBloque() {
    if (E.semanaManual) return E.semanaManual;
    if (!E.inicioBloque) return 1;
    const dias = Math.floor((Date.now() - new Date(E.inicioBloque).getTime()) / 86400000);
    return (Math.floor(dias / 7) % 5) + 1;
  }
  const INFO_SEMANA = {
    1: 'Semana 1 del bloque: deja 1 repetición más en reserva de lo que marca el RIR.',
    2: 'Semana 2 del bloque: series y RIR tal como están.',
    3: 'Semana 3 del bloque: añade 1 serie en 2 o 3 ejercicios.',
    4: 'Semana 4 del bloque: igual que la 3, con 1 repetición menos en reserva.',
    5: 'Semana de descarga: la mitad de series, mismo peso y lejos del fallo.',
  };

  function ultimaVez(ejClave, excluirId) {
    for (let i = E.historial.length - 1; i >= 0; i--) {
      const s = E.historial[i];
      if (s.id === excluirId) continue;
      const ej = s.ejercicios.find((x) => x.ej === ejClave && x.series.some((z) => z.hecho));
      if (ej) return { sesion: s, ej };
    }
    return null;
  }
  function sugerencia(pres, ejClave) {
    const u = ultimaVez(ejClave, E.activa && E.activa.id);
    if (!u) return { texto: 'Primera vez: busca un peso con el que llegues a la parte baja del rango con el RIR indicado.', tipo: 'igual', peso: null };
    const hechas = u.ej.series.filter((s) => s.hecho);
    const pesos = hechas.map((s) => num(s.peso)).filter((x) => x != null);
    const peso = pesos.length ? Math.max(...pesos) : null;
    const tope = repsTope(pres.reps);
    if (esTiempo(pres.reps) || peso == null || !tope) return { texto: 'Intenta superar lo de la última vez.', tipo: 'igual', peso };
    if (u.sesion.semana === 5) return { texto: `Vienes de la descarga: vuelve a ${fmt(peso)} kg con el RIR normal.`, tipo: 'igual', peso };
    const todas = hechas.length >= Math.min(pres.series, 2) && hechas.every((s) => num(s.reps) >= tope && num(s.peso) === peso);
    if (todas) { const inc = peso >= 40 ? 2.5 : (peso >= 10 ? 2 : 1);
      return { texto: `Sube a ${fmt(peso + inc)} kg: la última vez llegaste a ${tope} en todas las series.`, tipo: 'subir', peso: peso + inc }; }
    return { texto: `Mantén ${fmt(peso)} kg y suma repeticiones hasta llegar a ${tope} en todas.`, tipo: 'igual', peso };
  }

  // ---------------------------------------------------------------- plan y calendario
  // Días de entreno = días de la semana elegidos + días extra - días libres. La rutina se reparte en orden sobre esos días.
  const esDiaEntreno = (s) => !E.cal.libre.includes(s) && (E.cal.dias.includes(deIso(s).getDay()) || E.cal.extra.includes(s));
  function siguienteDia(r) {
    const hechos = E.historial.filter((s) => { const b = buscarDia(s.diaId); return b && b.r.id === r.id; });
    if (!hechos.length) return r.dias[0];
    const ult = buscarDia(hechos[hechos.length - 1].diaId);
    return r.dias[(r.dias.indexOf(ult.d) + 1) % r.dias.length];
  }
  function planificar(dias = 120) {
    const r = rutina(); const plan = {};
    for (const s of E.historial) plan[isoDeInstante(s.fin)] = { tipo: 'hecho', sesion: s };
    let k = r.dias.indexOf(siguienteDia(r));
    if (E.activa) { const i = r.dias.findIndex((d) => d.id === E.activa.diaId); if (i >= 0) k = i; }
    const h = hoy();
    for (let i = 0; i < dias; i++) {
      const s = sumar(h, i);
      if (plan[s]) continue;
      if (esDiaEntreno(s) || (i === 0 && E.activa)) { plan[s] = { tipo: 'plan', dia: r.dias[k % r.dias.length] }; k++; }
    }
    return plan;
  }
  function proximos(n, desde = hoy()) {
    const plan = planificar();
    return Object.keys(plan).filter((s) => s >= desde && plan[s].tipo === 'plan').sort().slice(0, n).map((s) => ({ fecha: s, dia: plan[s].dia }));
  }
  function limpiarCal() { const lim = sumar(hoy(), -60); E.cal.extra = E.cal.extra.filter((x) => x >= lim); E.cal.libre = E.cal.libre.filter((x) => x >= lim); }
  function posponer(s) {
    const p = planificar()[s];
    if (!E.cal.libre.includes(s)) E.cal.libre.push(s);
    E.cal.extra = E.cal.extra.filter((x) => x !== s);
    const m = sumar(s, 1);
    E.cal.libre = E.cal.libre.filter((x) => x !== m);
    if (!esDiaEntreno(m)) E.cal.extra.push(m);
    limpiarCal(); guardar();
    aviso(p && p.dia ? `${nombreCorto(p.dia)} pasa a ${conArticulo(m)}. El resto se recoloca.` : 'Pospuesto');
  }
  function descansar(s) {
    if (!E.cal.libre.includes(s)) E.cal.libre.push(s);
    E.cal.extra = E.cal.extra.filter((x) => x !== s);
    limpiarCal(); guardar(); aviso(`Descanso ${conArticulo(s)}. El resto se recoloca.`);
  }
  function entrenarEse(s) {
    E.cal.libre = E.cal.libre.filter((x) => x !== s);
    if (!E.cal.dias.includes(deIso(s).getDay()) && !E.cal.extra.includes(s)) E.cal.extra.push(s);
    limpiarCal(); guardar(); aviso(`Entreno añadido ${conArticulo(s)}`);
  }
  function alternarDiaSemana(wd) {
    const set = new Set(E.cal.dias);
    if (set.has(wd)) { if (set.size <= 2) { aviso('Mínimo 2 días de entreno por semana'); return; } set.delete(wd); }
    else { if (set.size >= 6) { aviso('Máximo 6 días: deja al menos uno de descanso'); return; } set.add(wd); }
    const antes = rutina().id;
    E.cal.dias = [...set].sort((a, b) => ORDEN_SEMANA.indexOf(a) - ORDEN_SEMANA.indexOf(b));
    guardar();
    if (rutina().id !== antes) aviso(`Ahora: ${rutina().corto}`);
  }

  // ---------------------------------------------------------------- piezas de interfaz
  const animacion = (ej, clase = '') => (ej.imgs.length > 1
    ? `<div class="anim ${clase}"><img src="${ej.imgs[0]}" alt=""><img class="b" src="${ej.imgs[1]}" alt=""></div>`
    : `<div class="anim ${clase}"><img src="${ej.imgs[0]}" alt=""></div>`);
  const chip = (m, sec, extra = '') => `<div class="chip"><div class="chip-label"><i class="punto" style="background:${sec ? '#ff9f0a' : '#fa114f'}"></i>${esc(D.musculos[m].nombre)}${extra}</div></div>`;
  const item = ({ href, media = '', titulo, sub = '', after = '', texto = '', attrs = '', liClase = '' }) => `<li class="${liClase}">${href
    ? `<a href="${href}" class="item-link item-content" ${attrs}>` : `<div class="item-content" ${attrs}>`}
      ${media ? `<div class="item-media">${media}</div>` : ''}<div class="item-inner">
      <div class="item-title-row"><div class="item-title">${titulo}</div>${after ? `<div class="item-after">${after}</div>` : ''}</div>
      ${sub ? `<div class="item-subtitle">${sub}</div>` : ''}${texto ? `<div class="item-text">${texto}</div>` : ''}</div>${href ? '</a>' : '</div>'}</li>`;
  const lista = (items, clase = '') => `<div class="list list-strong inset list-dividers ${clase}"><ul>${items.join('')}</ul></div>`;
  const selectorDias = () => `<div class="dias-semana" role="group" aria-label="Días de entreno">${ORDEN_SEMANA.map((wd) =>
    `<button data-diasemana="${wd}" class="${E.cal.dias.includes(wd) ? 'on' : ''}" aria-pressed="${E.cal.dias.includes(wd)}">${DIAS_CORTOS[wd]}</button>`).join('')}</div>`;
  const seccion = (t, enlace = '') => `<div class="titulo-seccion"><h2>${t}</h2>${enlace}</div>`;

  function anillosSVG(valores) {
    const radios = [58, 42, 26];
    return `<svg viewBox="0 0 132 132">${valores.map((v, i) => {
      const r = radios[i]; const c = 2 * Math.PI * r; const f = Math.max(0, Math.min(1, v.max ? v.valor / v.max : 0));
      return `<circle cx="66" cy="66" r="${r}" fill="none" stroke="${v.color}" stroke-opacity=".22" stroke-width="13"/>
        <circle cx="66" cy="66" r="${r}" fill="none" stroke="${v.color}" stroke-width="13" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - f)}"/>`;
    }).join('')}</svg>`;
  }

  // ---------------------------------------------------------------- resumen
  function semanaStats() {
    const h = hoy(); const lunes = sumar(h, -((deIso(h).getDay() + 6) % 7)); const domingo = sumar(lunes, 6);
    const plan = planificar(14);
    let entrenos = 0, entrenosObj = 0, ser = 0, serObj = 0, min = 0, minObj = 0;
    for (const s of E.historial) {
      const f = isoDeInstante(s.fin); if (f < lunes || f > domingo) continue;
      const b = buscarDia(s.diaId);
      entrenos++; entrenosObj++;
      ser += s.ejercicios.reduce((a, x) => a + x.series.length, 0); serObj += b ? series(b.d) : 0;
      min += Math.round((new Date(s.fin) - new Date(s.inicio)) / 60000); minObj += b ? minutosDia(b.d) : 60;
    }
    for (const [f, p] of Object.entries(plan)) {
      if (p.tipo !== 'plan' || f < h || f > domingo) continue;
      entrenosObj++; serObj += series(p.dia); minObj += minutosDia(p.dia);
    }
    if (E.activa) { // el entreno en curso suma lo que ya llevas
      ser += E.activa.ejercicios.reduce((a, x) => a + x.series.filter((z) => z.hecho).length, 0);
      min += Math.max(0, Math.round((Date.now() - new Date(E.activa.inicio)) / 60000));
    }
    return { entrenos, entrenosObj, ser, serObj, min, minObj };
  }

  function pResumen() {
    const r = rutina(); const h = hoy();
    const plan = planificar(); const pHoy = plan[h];
    const st = semanaStats();
    let html = `<div class="fecha-hoy">${esc(mayus(nombreFecha(h)))}</div>
      <a href="#" class="anillos" data-ir-tab="#view-progreso">${anillosSVG([
        { valor: st.entrenos, max: st.entrenosObj, color: HEX.rosa }, { valor: st.ser, max: st.serObj, color: HEX.lima }, { valor: st.min, max: st.minObj, color: HEX.cian }])}
        <div class="datos">
          <div class="dato"><div class="et">Entrenos</div><div class="v" style="color:${HEX.rosa}">${st.entrenos}/${st.entrenosObj}</div></div>
          <div class="dato"><div class="et">Series</div><div class="v" style="color:${HEX.lima}">${st.ser}/${st.serObj}</div></div>
          <div class="dato"><div class="et">Minutos</div><div class="v" style="color:${HEX.cian}">${st.min}/${st.minObj}<small> MIN</small></div></div>
        </div></a>`;

    // tarjeta de hoy
    html += seccion('Hoy');
    if (E.activa) {
      const a = buscarDia(E.activa.diaId); usarColor(colorDia(E.activa.diaId));
      const hechas = E.activa.ejercicios.reduce((s, x) => s + x.series.filter((z) => z.hecho).length, 0);
      const total = E.activa.ejercicios.reduce((s, x) => s + x.series.length, 0);
      html += `<div class="tarjeta-hoy"><div class="eti">En curso</div><h3>${esc(a ? nombreCorto(a.d) : '')}</h3>
        <p>${hechas} de ${total} series hechas.</p>
        <div class="acciones"><a href="/sesion/" class="boton-play">${ic('play_fill')}Seguir</a></div></div>`;
    } else if (pHoy && pHoy.tipo === 'hecho') {
      const b = buscarDia(pHoy.sesion.diaId); usarColor(colorDia(pHoy.sesion.diaId));
      html += `<div class="tarjeta-hoy"><div class="eti">Hecho hoy</div><h3>${esc(b ? nombreCorto(b.d) : 'Entrenamiento')}</h3>
        <p>Buen trabajo. Recupera bien para el siguiente.</p>
        <div class="acciones"><a href="/resumen/${pHoy.sesion.id}/" class="boton-play">${ic('checkmark_alt')}Ver resumen</a></div></div>`;
    } else if (pHoy && pHoy.tipo === 'plan') {
      const d = pHoy.dia; usarColor(colorDia(d.id));
      html += `<div class="tarjeta-hoy"><div class="eti">Hoy toca</div><h3>${esc(nombreCorto(d))}</h3><p>${esc(d.enfoque)}</p>
        <div class="meta"><div><b>${d.ejercicios.length}</b>ejercicios</div><div><b>${series(d)}</b>series</div><div><b>${minutosDia(d)}</b>min</div></div>
        <div class="acciones"><button class="boton-play" data-empezar="${d.id}">${ic('play_fill')}Empezar</button>
          <a href="/dia/${d.id}/" class="boton-redondo" aria-label="Ver ejercicios">${ic('list_bullet')}</a>
          <button class="boton-redondo" data-posponer="${h}" aria-label="Posponer a mañana">${ic('clock')}</button></div></div>`;
    } else {
      const sig = proximos(1)[0]; usarColor(sig ? colorDia(sig.dia.id) : 'rosa');
      html += `<div class="tarjeta-hoy descanso"><div class="eti">Hoy</div><h3>Descanso</h3>
        <p>${sig ? `Lo siguiente es ${esc(nombreCorto(sig.dia))}, ${esc(cuando(sig.fecha))}.` : 'Elige tus días de entreno en Plan.'}</p>
        ${sig ? `<div class="acciones"><button class="boton-play" data-entrenar="${h}">${ic('flame_fill')}Entrenar hoy</button>
          <a href="/dia/${sig.dia.id}/" class="boton-redondo" aria-label="Ver ejercicios">${ic('list_bullet')}</a></div>` : ''}</div>`;
    }

    // próximos días en carrusel
    const prox = proximos(6, sumar(h, 1));
    if (prox.length) {
      html += seccion('Próximos días', '<a href="#" data-ir-tab="#view-plan">Plan</a>');
      html += `<div class="carrusel">${prox.map((x) => { const c = colorDia(x.dia.id);
        return `<a href="/dia/${x.dia.id}/" class="mini-dia" style="--c:${HEX[c]};--t:${OSCURO.has(c) ? '#000' : '#fff'}">
          <div class="cu">${esc(cuando(x.fecha))}</div><div><div class="no">${esc(nombreCorto(x.dia))}</div>
          <div class="se">${x.dia.ejercicios.length} ejercicios, ${minutosDia(x.dia)} min</div></div></a>`; }).join('')}</div>`;
    }

    html += seccion(esc(r.corto));
    html += lista(r.dias.map((d) => { const ult = [...E.historial].reverse().find((s) => s.diaId === d.id);
      return item({ href: `/dia/${d.id}/`, media: disco(d.id, 36), titulo: esc(nombreCorto(d)), after: ult ? esc(fechaCorta(ult.fin)) : '',
        texto: `${d.ejercicios.length} ejercicios, ${series(d)} series` }); }), 'media-list');
    html += `<div class="block-footer" style="margin-top:-18px;padding:0 32px">${esc(INFO_SEMANA[semanaBloque()])}</div>`;
    return { titulo: 'Resumen', grande: true, html };
  }

  // ---------------------------------------------------------------- plan
  let calInst = null;
  function pPlan() {
    const prox = proximos(6);
    usarColor(prox[0] ? colorDia(prox[0].dia.id) : 'rosa');
    const html = seccion('Tus días de entreno') + `<div class="block block-strong inset" style="margin-top:0">${selectorDias()}
        <p class="peq suave" style="margin:10px 0 0">${nDias()} días por semana: se usa la ${esc(rutina().corto)}.</p></div>
      <div class="block block-strong inset"><div class="cal-inline"></div>
        <div class="calendario-leyenda">Toca un día para verlo, posponerlo o descansar.</div></div>
      ${seccion('Próximos entrenamientos')}
      <div class="list list-strong inset list-dividers media-list" style="margin-top:0"><ul>${prox.map((x) => `<li class="swipeout">
        <div class="swipeout-content"><a href="/dia/${x.dia.id}/" class="item-link item-content"><div class="item-media">${disco(x.dia.id, 36)}</div>
          <div class="item-inner"><div class="item-title-row"><div class="item-title">${esc(nombreCorto(x.dia))}</div></div>
          <div class="item-subtitle">${esc(mayus(cuando(x.fecha)))}</div></div></a></div>
        <div class="swipeout-actions-right"><a href="#" class="swipeout-close color-orange" data-posponer="${x.fecha}">Posponer</a>
          <a href="#" class="swipeout-close color-gray" data-descansar="${x.fecha}">Descansar</a></div></li>`).join('')}</ul></div>
      <div class="block-footer" style="margin-top:-18px;padding:0 32px">Desliza un entreno hacia la izquierda para posponerlo.</div>`;
    return { titulo: 'Plan', grande: true, html };
  }
  function montarCalendario(pageEl) {
    const cont = pageEl.querySelector('.cal-inline'); if (!cont) return;
    if (calInst) { try { calInst.destroy(); } catch (_) { /* nada */ } calInst = null; }
    const plan = planificar(150); const eventos = []; const hechos = [];
    for (const [s, p] of Object.entries(plan)) {
      eventos.push({ date: deIso(s), color: HEX[colorDia(p.tipo === 'hecho' ? p.sesion.diaId : p.dia.id)] });
      if (p.tipo === 'hecho') hechos.push(deIso(s));
    }
    calInst = app.calendar.create({
      containerEl: cont, firstDay: 1, weekHeader: true, value: [], yearSelector: false,
      monthNames: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
      monthNamesShort: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
      dayNames: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'], dayNamesShort: DIAS_CORTOS,
      events: eventos, rangesClasses: [{ cssClass: 'dia-hecho', range: hechos }],
      on: { dayClick(c, el, y, m, d) { accionesFecha(iso(new Date(y, m, d))); } },
    });
  }
  function accionesFecha(s) {
    const p = planificar()[s]; const h = hoy();
    const botones = [{ text: mayus(nombreFecha(s)), label: true }];
    if (p && p.tipo === 'hecho') {
      const b = buscarDia(p.sesion.diaId);
      botones.push({ text: `Ver ${b ? nombreCorto(b.d) : 'el entrenamiento'}`, onClick: () => navegar(`/historial/${p.sesion.id}/`) });
    } else if (p && p.tipo === 'plan') {
      botones[0].text += `: ${nombreCorto(p.dia)}`;
      botones.push({ text: 'Ver ejercicios', onClick: () => navegar(`/dia/${p.dia.id}/`) });
      botones.push({ text: 'Posponer al día siguiente', onClick: () => { posponer(s); refrescar(); } });
      botones.push({ text: 'Descansar este día', color: 'red', onClick: () => { descansar(s); refrescar(); } });
    } else if (s >= h) {
      botones.push({ text: 'Entrenar este día', onClick: () => { entrenarEse(s); refrescar(); } });
    } else {
      botones.push({ text: 'No hay entrenamiento registrado', label: true });
    }
    app.actions.create({ buttons: [botones, [{ text: 'Cancelar', bold: true }]] }).open();
  }

  // ---------------------------------------------------------------- día y ejercicio
  function pDia({ id }) {
    const b = buscarDia(id); if (!b) return { titulo: 'Día', atras: true, html: '<div class="block">No encontrado</div>' };
    const { d } = b; usarColor(colorDia(id));
    const prin = Object.entries(d.principales).sort((x, y) => y[1] - x[1]);
    const html = `<div class="block" style="margin-top:8px">${E.activa ? '<a href="/sesion/" class="boton-grande secundario">Volver al entrenamiento en curso</a>'
        : `<button class="boton-grande" data-empezar="${id}">${ic('play_fill')}Empezar</button>`}</div>
      <div class="block block-strong inset">
        <div class="mapas"><img src="${d.mapas.front}" alt="Vista frontal"><img src="${d.mapas.back}" alt="Vista posterior"></div>
        <div class="leyenda"><span><i style="background:#fa114f"></i>Principal</span><span><i style="background:#ff9f0a"></i>Ayuda</span></div>
        <div class="chips">${prin.map(([m, s]) => chip(m, false, `<b>${s}</b>`)).join('')}${Object.keys(d.secundarios).map((m) => chip(m, true)).join('')}</div></div>
      ${seccion(`${d.ejercicios.length} ejercicios`)}
      ${lista(d.ejercicios.map((e, i) => { const ej = D.ejercicios[e.ej];
        return item({ href: `/ej/${e.ej}/${id}/${i}/`, media: animacion(ej, 'mini'),
          titulo: `${esc(ej.nombre)}${e.superserie ? `<span class="ss">SS ${esc(e.superserie)}</span>` : ''}`,
          texto: `${e.series} x ${esc(e.reps)}, descanso ${esc(e.descanso)}` }); }), 'media-list')}
      <div class="block-footer" style="margin-top:-18px;padding:0 32px">Calienta 5 minutos y haz 2 o 3 series de aproximación en el primer ejercicio: 50 % x 10, 70 % x 5 y 85 % x 2.</div>`;
    return { titulo: nombreCorto(d), sub: `${d.duracion}, ${series(d)} series`, atras: true, html };
  }

  function pEjercicio({ clave, dia, idx }) {
    const ej = D.ejercicios[clave]; if (!ej) return { titulo: 'Ejercicio', atras: true, html: '' };
    const b = dia && dia !== '-' ? buscarDia(dia) : null;
    const pres = b ? b.d.ejercicios[Number(idx)] : null;
    if (b) usarColor(colorDia(dia));
    let html = `<div class="card"><div class="card-content card-content-padding"><div class="demo">
        <figure class="demo-anim">${animacion(ej, 'grande')}<figcaption>Cómo se hace</figcaption></figure>
        <figure class="demo-mapa"><img src="${ej.mapa}" alt="Músculos que trabaja"><figcaption>Músculos</figcaption></figure></div>
        <div class="leyenda" style="margin-top:8px"><span><i style="background:#fa114f"></i>Principal</span><span><i style="background:#ff9f0a"></i>Ayuda</span></div>
        <div class="chips">${ej.principal.map((m) => chip(m)).join('')}${ej.secundario.map((m) => chip(m, true)).join('')}</div>
        ${ej.nota_img ? `<p class="peq suave">${esc(ej.nota_img)}</p>` : ''}</div></div>`;
    if (pres) html += lista([['Series', pres.series], ['Repeticiones', pres.reps], ['RIR', pres.rir], ['Descanso', pres.descanso], ['Tempo', pres.tempo]]
      .map(([t, v]) => item({ titulo: t, after: `<span class="num">${esc(v)}</span>` })));
    html += seccion('Técnica') + `<div class="block block-strong inset" style="margin-top:0"><ul class="claves">${ej.claves.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      <p class="peq suave" style="margin-bottom:0">${esc(ej.equipo)}</p></div>${seccion('Tu progreso')}${bloqueProgreso(clave)}`;
    return { titulo: ej.nombre, atras: true, html };
  }

  // ---------------------------------------------------------------- modo entreno: una serie cada vez
  function empezar(diaId) {
    const b = buscarDia(diaId); if (!b) return;
    if (!E.inicioBloque) E.inicioBloque = ahoraISO();
    const sem = semanaBloque();
    E.activa = { id: 's' + Date.now(), diaId, inicio: ahoraISO(), semana: sem, foco: null,
      ejercicios: b.d.ejercicios.map((e) => ({ ej: e.ej,
        series: Array.from({ length: sem === 5 ? Math.max(1, Math.ceil(e.series / 2)) : e.series }, () => ({ peso: '', reps: '', hecho: false })) })) };
    guardar(); prepararAudio(); pedirPantallaEncendida(); navegar('/sesion/'); refrescar();
  }
  function posicion(a) {
    const libre = (i) => a.ejercicios[i].series.findIndex((s) => !s.hecho);
    if (a.foco != null && a.ejercicios[a.foco] && libre(a.foco) >= 0) return { i: a.foco, j: libre(a.foco) };
    for (let i = 0; i < a.ejercicios.length; i++) if (libre(i) >= 0) return { i, j: libre(i) };
    return null;
  }
  function valoresPorDefecto(a, i, j, pres) {
    const x = a.ejercicios[i]; const s = x.series[j];
    const sug = sugerencia(pres, x.ej); const u = ultimaVez(x.ej, a.id); const ult = u ? u.ej.series.filter((z) => z.hecho) : [];
    const previa = j > 0 ? x.series[j - 1] : null;
    if (!s.peso) s.peso = previa && previa.peso ? previa.peso : (sug.peso != null ? fmt(sug.peso) : (ult[j] ? ult[j].peso : ''));
    if (!s.reps) s.reps = previa && previa.reps ? previa.reps : (ult[j] ? ult[j].reps : String(repsTope(pres.reps) || ''));
    return { sug, ult };
  }
  function pSesion() {
    const a = E.activa;
    if (!a) return { titulo: 'Entrenamiento', atras: true, html: '<div class="block">No hay ningún entrenamiento en curso.</div>' };
    const { d } = buscarDia(a.diaId); usarColor(colorDia(a.diaId));
    const pos = posicion(a);
    const min = Math.max(0, Math.round((Date.now() - new Date(a.inicio)) / 60000));
    const seg = a.ejercicios.map((x, i) => `<i class="${x.series.every((s) => s.hecho) ? 'hecho' : (pos && pos.i === i ? 'actual' : '')}"></i>`).join('');
    let html = `<div class="foco"><div class="segmentos">${seg}</div>`;
    if (pos) {
      const { i, j } = pos; const x = a.ejercicios[i]; const pres = d.ejercicios[i]; const ej = D.ejercicios[x.ej];
      const { sug, ult } = valoresPorDefecto(a, i, j, pres); guardar();
      const s = x.series[j]; const tiempo = esTiempo(pres.reps);
      html += `<div class="foco-cab"><span>Ejercicio <b>${i + 1}</b> de ${a.ejercicios.length}</span><span class="num">${min} min</span></div>
        <h2>${esc(ej.nombre)}${pres.superserie ? `<span class="ss">Superserie ${esc(pres.superserie)}</span>` : ''}</h2>
        <div class="receta">${pres.series} x ${esc(pres.reps)}, RIR ${esc(pres.rir)}, descanso ${esc(pres.descanso)}</div>
        <a href="/ej/${x.ej}/${d.id}/${i}/" class="foco-media">${animacion(ej)}<div class="mapa"><img src="${ej.mapa}" alt="Músculos"></div></a>
        <div class="serie-n">Serie <span>${j + 1}</span> de ${x.series.length}</div>
        <div class="consejo ${sug.tipo === 'subir' ? 'subir' : ''}">${ic(sug.tipo === 'subir' ? 'arrow_up_circle_fill' : 'info_circle')}<span>${esc(sug.texto)}</span></div>
        <div class="paso">
          <div class="caja"><div class="et">Kilos</div><input inputmode="decimal" data-i="${i}" data-j="${j}" data-k="peso" value="${esc(s.peso)}" placeholder="0" aria-label="Kilos">
            <div class="mm"><button data-paso="peso:-1" aria-label="Menos peso">${ic('minus')}</button><button data-paso="peso:1" aria-label="Más peso">${ic('plus')}</button></div></div>
          <div class="caja"><div class="et">${tiempo ? 'Segundos' : 'Repeticiones'}</div><input inputmode="numeric" data-i="${i}" data-j="${j}" data-k="reps" value="${esc(s.reps)}" placeholder="0" aria-label="Repeticiones">
            <div class="mm"><button data-paso="reps:-1" aria-label="Menos">${ic('minus')}</button><button data-paso="reps:1" aria-label="Más">${ic('plus')}</button></div></div>
        </div>
        <button class="boton-hecho" data-hecho="${i}:${j}">${ic('checkmark_alt')}Serie hecha</button>
        <div class="ultima">${ult.length ? `La última vez: ${ult.map((z) => `${fmt(num(z.peso)) || '0'}x${esc(z.reps)}`).join(', ')}` : 'Sin registros anteriores de este ejercicio'}</div>`;
    } else {
      html += `<div class="terminado">${ic('checkmark_seal_fill')}<h2>¡Todo hecho!</h2><p class="suave">Guarda el entrenamiento para ver tu resumen.</p></div>
        <button class="boton-grande" data-terminar>Terminar y guardar</button>`;
    }
    html += `</div>${seccion('Ejercicios de hoy')}`;
    html += lista(a.ejercicios.map((x, i) => { const ej = D.ejercicios[x.ej]; const hechas = x.series.filter((z) => z.hecho).length; const comp = hechas === x.series.length;
      return item({ media: comp ? `<i class="f7-icons marca-ok">checkmark_circle_fill</i>` : disco(a.diaId, 30).replace(/>\d*</, `>${i + 1}<`),
        titulo: esc(ej.nombre), after: `<span class="num">${hechas}/${x.series.length}</span>`, attrs: `data-ir-ej="${i}" style="cursor:pointer"`,
        liClase: pos && pos.i === i ? 'actual' : '' }); }), 'lista-ej');
    if (pos) html += `<div class="block" style="display:flex;gap:10px"><button class="boton-grande secundario" data-mas="${pos.i}">${ic('plus')}Serie</button>
      ${a.ejercicios[pos.i].series.length > 1 ? `<button class="boton-grande secundario" data-menos="${pos.i}" style="margin:0">${ic('minus')}Serie</button>` : ''}</div>`;
    html += `<div class="block">${pos ? '<button class="boton-grande secundario" data-terminar>Terminar ahora</button>' : ''}
      <button class="boton-grande peligro" data-cancelar>Descartar entrenamiento</button></div>`;
    return { titulo: nombreCorto(d), sub: INFO_SEMANA[a.semana].split(':')[0], atras: true, html };
  }

  function serieHecha(i, j) {
    const a = E.activa; if (!a) return;
    const pagina = paginaActual();
    const s = a.ejercicios[i].series[j];
    const ip = pagina && pagina.querySelector('[data-k="peso"]'); const ir = pagina && pagina.querySelector('[data-k="reps"]');
    if (ip) s.peso = ip.value.trim(); if (ir) s.reps = ir.value.trim();
    if (!s.reps) { aviso('Pon las repeticiones'); if (ir) ir.focus(); return; }
    s.hecho = true;
    const { d } = buscarDia(a.diaId); const pres = d.ejercicios[i];
    const sig = d.ejercicios[i + 1]; const ant = d.ejercicios[i - 1];
    const enSuperserie = pres.superserie && sig && sig.superserie === pres.superserie && a.ejercicios[i + 1].series.some((z) => !z.hecho);
    const vuelveSuper = pres.superserie && ant && ant.superserie === pres.superserie && a.ejercicios[i - 1].series.some((z) => !z.hecho);
    a.foco = enSuperserie ? i + 1 : (vuelveSuper ? i - 1 : null);
    guardar();
    const p = posicion(a);
    if (enSuperserie) aviso(`Superserie: sin descanso, ahora ${D.ejercicios[sig.ej].nombre}`);
    else if (p) {
      const ej = D.ejercicios[a.ejercicios[p.i].ej];
      iniciarDescanso(descansoSeg(pres.descanso), D.ejercicios[pres.ej].nombre,
        p.i === i ? `Siguiente: serie <b>${p.j + 1}</b> de ${a.ejercicios[p.i].series.length}` : `Siguiente: <b>${esc(ej.nombre)}</b>`);
    }
    refrescar();
    const pg = paginaActual(); if (pg) pg.querySelector('.page-content').scrollTop = 0;
  }

  function terminar() {
    const a = E.activa; if (!a) return;
    if (!a.ejercicios.some((x) => x.series.some((z) => z.hecho))) { aviso('Haz al menos una serie antes de terminar'); return; }
    a.fin = ahoraISO();
    a.ejercicios = a.ejercicios.map((x) => ({ ej: x.ej, series: x.series.filter((s) => s.hecho) })).filter((x) => x.series.length);
    a.records = [];
    for (const x of a.ejercicios) {
      const mejor = Math.max(...x.series.map((s) => e1rm(num(s.peso), num(s.reps))));
      let previo = 0;
      for (const s of E.historial) for (const y of s.ejercicios) if (y.ej === x.ej) for (const z of y.series) previo = Math.max(previo, e1rm(num(z.peso), num(z.reps)));
      if (mejor > 0 && previo > 0 && mejor > previo + 0.01) a.records.push(D.ejercicios[x.ej].nombre);
    }
    delete a.foco;
    E.cal.libre = E.cal.libre.filter((x) => x !== hoy());
    E.historial.push(a); E.activa = null; guardar(); pararDescanso(); soltarPantalla();
    navegar(`/resumen/${a.id}/`, { reloadCurrent: true }); refrescar();
  }

  function pResumenSesion({ id }) {
    const s = E.historial.find((x) => x.id === id); if (!s) return { titulo: 'Resumen', atras: true, html: '' };
    const b = buscarDia(s.diaId); usarColor(colorDia(s.diaId));
    const min = Math.round((new Date(s.fin) - new Date(s.inicio)) / 60000);
    const nser = s.ejercicios.reduce((a, x) => a + x.series.length, 0);
    const kg = s.ejercicios.reduce((a, x) => a + x.series.reduce((b2, z) => b2 + (num(z.peso) || 0) * (num(z.reps) || 0), 0), 0);
    const sig = proximos(1, sumar(hoy(), 1))[0];
    let html = `<div class="block block-strong inset"><div class="cifras"><div><b>${min}</b>minutos</div><div><b>${nser}</b>series</div><div><b>${Math.round(kg).toLocaleString('es-ES')}</b>kg</div></div></div>`;
    if (s.records && s.records.length) html += lista([item({ media: `<i class="f7-icons" style="color:#ffd60a">star_fill</i>`, titulo: 'Récord personal', texto: s.records.map(esc).join(', ') })], 'media-list');
    if (sig) html += lista([item({ href: `/dia/${sig.dia.id}/`, media: disco(sig.dia.id, 36), titulo: esc(nombreCorto(sig.dia)), sub: `Lo siguiente, ${esc(cuando(sig.fecha))}` })], 'media-list');
    html += seccion('Series') + detalleSesion(s);
    return { titulo: b ? nombreCorto(b.d) : 'Hecho', sub: 'Entrenamiento terminado', atras: true, html };
  }
  const detalleSesion = (s) => lista(s.ejercicios.map((x) => item({ titulo: esc(D.ejercicios[x.ej] ? D.ejercicios[x.ej].nombre : x.ej),
    texto: `<span class="marcas">${x.series.map((z) => `${fmt(num(z.peso)) || '0'}x${esc(z.reps)}`).join('   ')}</span>` })), 'media-list');

  // ---------------------------------------------------------------- progreso
  function seriesDe(clave) {
    const out = [];
    for (const s of E.historial) {
      const x = s.ejercicios.find((y) => y.ej === clave); if (!x) continue;
      const mejor = x.series.reduce((m, z) => (e1rm(num(z.peso), num(z.reps)) > e1rm(num(m.peso), num(m.reps)) ? z : m), x.series[0]);
      out.push({ fecha: s.fin, mejor, e1rm: e1rm(num(mejor.peso), num(mejor.reps)), series: x.series });
    }
    return out;
  }
  function grafica(puntos) {
    if (puntos.length < 2) return '';
    const W = 320, H = 150, P = 30;
    const ys = puntos.map((p) => p.y); const min = Math.min(...ys), max = Math.max(...ys); const rango = max - min || 1;
    const X = (i) => P + (i / (puntos.length - 1)) * (W - P - 10);
    const Y = (v) => H - 22 - ((v - min) / rango) * (H - 44);
    const path = puntos.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(p.y).toFixed(1)}`).join(' ');
    return `<svg class="grafica" viewBox="0 0 ${W} ${H}">
      <line x1="${P}" x2="${W - 10}" y1="${Y(max)}" y2="${Y(max)}" stroke="currentColor" opacity=".15"/>
      <line x1="${P}" x2="${W - 10}" y1="${Y(min)}" y2="${Y(min)}" stroke="currentColor" opacity=".15"/>
      <text x="0" y="${Y(max) + 4}" font-size="12" fill="currentColor" opacity=".55">${Math.round(max)}</text>
      <text x="0" y="${Y(min) + 4}" font-size="12" fill="currentColor" opacity=".55">${Math.round(min)}</text>
      <path d="${path}" fill="none" stroke="var(--dia)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
      ${puntos.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.y)}" r="4.5" fill="var(--dia)"/>`).join('')}
      <text x="${P}" y="${H - 4}" font-size="12" fill="currentColor" opacity=".55">${esc(puntos[0].et)}</text>
      <text x="${W - 10}" y="${H - 4}" font-size="12" fill="currentColor" opacity=".55" text-anchor="end">${esc(puntos[puntos.length - 1].et)}</text></svg>`;
  }
  function bloqueProgreso(clave) {
    const datos = seriesDe(clave);
    if (!datos.length) return '<div class="block block-strong inset suave" style="margin-top:0">Cuando hagas este ejercicio en un entrenamiento, aquí verás su evolución.</div>';
    const pts = datos.map((d) => ({ y: d.e1rm, et: new Date(d.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) }));
    return `<div class="block block-strong inset" style="margin-top:0"><div class="cifras"><div><b>${fmt(num(datos[datos.length - 1].mejor.peso)) || '0'}</b>kg la última vez</div>
      <div><b>${Math.round(Math.max(...datos.map((d) => d.e1rm)))}</b>1RM estimado</div><div><b>${datos.length}</b>sesiones</div></div>
      ${grafica(pts)}<div class="peq suave">1RM estimado (fórmula de Epley) de tu mejor serie de cada día.</div></div>
      ${lista(datos.slice(-6).reverse().map((d) => item({ titulo: esc(fechaCorta(d.fecha)), after: `<span class="marcas">${d.series.map((z) => `${fmt(num(z.peso)) || '0'}x${esc(z.reps)}`).join('  ')}</span>` })))}`;
  }
  let ejProgreso = '';
  function pProgreso() {
    usarColor(colorDia(siguienteDia(rutina()).id));
    let html = lista([item({ href: '/musculos/', media: ic('person_fill'), titulo: 'Mapa muscular y volumen semanal', texto: 'Nombres, funciones y series por músculo' })], 'media-list');
    if (!E.historial.length) return { titulo: 'Progreso', grande: true, html: html + '<div class="block block-strong inset suave">Termina tu primer entrenamiento y aquí verás el historial y cómo sube cada ejercicio.</div>' };
    const usados = [...new Set(E.historial.flatMap((s) => s.ejercicios.map((x) => x.ej)))].filter((k) => D.ejercicios[k]);
    if (!usados.includes(ejProgreso)) ejProgreso = usados[0];
    const semana = E.historial.filter((s) => Date.now() - new Date(s.fin) < 7 * 86400000).length;
    html = `<div class="block block-strong inset"><div class="cifras"><div><b>${E.historial.length}</b>entrenos</div><div><b>${semana}</b>en 7 días</div><div><b>${semanaBloque()}</b>semana del bloque</div></div></div>` + html;
    html += seccion('Evolución por ejercicio') + `<div class="list list-strong inset" style="margin-top:0"><ul><li class="item-content item-input"><div class="item-inner"><div class="item-input-wrap input-dropdown-wrap">
        <select id="sel-ej">${usados.map((k) => `<option value="${k}" ${k === ejProgreso ? 'selected' : ''}>${esc(D.ejercicios[k].nombre)}</option>`).join('')}</select></div></div></li></ul></div>
      ${bloqueProgreso(ejProgreso)}${seccion('Entrenamientos')}
      ${lista([...E.historial].reverse().map((s) => { const b = buscarDia(s.diaId);
        return item({ href: `/historial/${s.id}/`, media: disco(s.diaId, 36), titulo: esc(b ? nombreCorto(b.d) : 'Entrenamiento'),
          texto: `${esc(fechaCorta(s.fin))}, ${s.ejercicios.reduce((a, x) => a + x.series.length, 0)} series` }); }), 'media-list')}`;
    return { titulo: 'Progreso', grande: true, html };
  }
  function pHistorial({ id }) {
    const s = E.historial.find((x) => x.id === id); if (!s) return { titulo: 'Entrenamiento', atras: true, html: '' };
    const b = buscarDia(s.diaId);
    return { titulo: b ? nombreCorto(b.d) : 'Entrenamiento', sub: fechaCorta(s.fin), atras: true,
      html: detalleSesion(s) + `<div class="block"><button class="boton-grande peligro" data-borrar-sesion="${s.id}">Borrar este entrenamiento</button></div>` };
  }
  function pMusculos() {
    const r = rutina(); const MAX = 26;
    let html = seccion(`Series por semana`) + `<div class="block block-strong inset" style="margin-top:0">`;
    for (const [g, [, lo, hi]] of Object.entries(D.objetivos)) {
      const v = r.volumen[g] || 0; if (!v) continue;
      html += `<div class="vol"><div class="top"><span>${esc(g)}</span><b>${fmt(v)}</b></div>
        <div class="barra"><div class="rango" style="left:${lo / MAX * 100}%;width:${(hi - lo) / MAX * 100}%"></div><div class="valor" style="width:${Math.min(v, MAX) / MAX * 100}%"></div></div></div>`;
    }
    html += `</div><div class="block-footer" style="margin-top:-18px;padding:0 32px">${esc(r.corto)}. La franja verde es el rango óptimo orientativo; cuenta 1 serie si el músculo es principal y media si ayuda.</div>`;
    for (const a of D.anatomia) {
      html += seccion(a.vista === 'front' ? 'Vista frontal' : 'Vista posterior') + `<div class="card" style="margin-top:0"><div class="card-content card-content-padding"><img class="lamina" src="${a.img}" alt=""></div></div>
        ${lista(a.musculos.map((m) => { const x = D.musculos[m];
          return item({ media: `<span class="punto" style="background:${x.color};width:12px;height:12px"></span>`, titulo: esc(x.nombre), after: esc(x.tecnico), texto: esc(x.funcion) }); }), 'media-list')}`;
    }
    return { titulo: 'Músculos', atras: true, html };
  }

  function pAjustes() {
    const r = rutina(); const sem = semanaBloque();
    const html = seccion('Rutina') + `<div class="block block-strong inset" style="margin-top:0"><div class="segmented segmented-strong">
        <button class="button ${E.familia === '1' ? 'button-active' : ''}" data-familia="1">Rutina 1</button>
        <button class="button ${E.familia === '2' ? 'button-active' : ''}" data-familia="2">Rutina 2</button></div>
        <p class="peq suave" style="margin:10px 0 0">${E.familia === '1' ? 'Equilibrada: todo el cuerpo por igual.' : 'Prioridad pierna y glúteo.'}</p></div>
      ${seccion('Días de entreno')}<div class="block block-strong inset" style="margin-top:0">${selectorDias()}
        <p class="peq suave" style="margin:10px 0 0">${esc(r.corto)}. Nivel: ${esc(r.nivel.toLowerCase())}. ${esc(r.criterios[0])}</p></div>
      ${seccion('Bloque de entrenamiento')}<div class="list list-strong inset list-dividers" style="margin-top:0"><ul>
        <li class="item-content item-input"><div class="item-inner"><div class="item-title item-label">Semana del bloque</div><div class="item-input-wrap input-dropdown-wrap">
          <select id="sel-sem"><option value="0">Automática (${sem})</option>${[1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${E.semanaManual === n ? 'selected' : ''}>Semana ${n}${n === 5 ? ', descarga' : ''}</option>`).join('')}</select></div></div></li>
        <li><a href="#" class="item-link list-button" data-bloque>Empezar bloque nuevo hoy</a></li>
        <li><div class="item-content"><div class="item-inner"><div class="item-title">Pitido al acabar el descanso</div><div class="item-after">
          <label class="toggle"><input type="checkbox" id="chk-sonido" ${E.sonido ? 'checked' : ''}><span class="toggle-icon"></span></label></div></div></div></li></ul></div>
      ${seccion('Copia de seguridad')}<div class="list list-strong inset list-dividers" style="margin-top:0"><ul>
        <li><a href="#" class="item-link list-button" data-exportar>Exportar copia</a></li>
        <li><label class="item-link list-button">Importar copia<input type="file" accept="application/json,.json" id="importar" hidden></label></li>
        <li><a href="#" class="item-link list-button color-red" data-borrar-todo>Borrar todos los datos</a></li></ul></div>
      <div class="block-footer" style="margin-top:-18px;padding:0 32px">Tus registros solo se guardan en este iPhone. Exporta una copia de vez en cuando.</div>
      <div class="block creditos">Interfaz: Framework7 (MIT). Dibujos: Everkinetic (CC BY-SA 4.0). Láminas musculares: Wikimedia Commons a través de wger (CC BY-SA).
        Criterios: skill hypertrophy-training. Orientativo: no sustituye a un profesional si tienes lesiones.</div>`;
    return { titulo: 'Ajustes', grande: true, html };
  }

  // ---------------------------------------------------------------- descanso a pantalla completa
  let tFin = 0, tTotal = 0, tIntervalo = null, audio = null, avisado = false;
  const RD = 92, CD = 2 * Math.PI * RD;
  const capa = () => document.getElementById('descanso');
  function iniciarDescanso(seg, nombre, siguiente) {
    tTotal = seg; tFin = Date.now() + seg * 1000; avisado = false;
    const c = capa();
    c.querySelector('.desc-ej').textContent = nombre;
    c.querySelector('.desc-sig').innerHTML = siguiente || '';
    c.querySelector('.desc-aro').innerHTML = `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="${RD}" fill="none" stroke="var(--dia)" stroke-opacity=".22" stroke-width="14"/>
      <circle class="resto" cx="100" cy="100" r="${RD}" fill="none" stroke="var(--dia)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${CD}" stroke-dashoffset="0"/></svg><div class="t"></div>`;
    c.hidden = false; prepararAudio();
    clearInterval(tIntervalo); tIntervalo = setInterval(pintarDescanso, 200); pintarDescanso();
  }
  function pararDescanso() { clearInterval(tIntervalo); tIntervalo = null; const c = capa(); c.hidden = true; c.classList.remove('fin'); }
  function pintarDescanso() {
    const c = capa(); const rest = Math.ceil((tFin - Date.now()) / 1000); const fin = rest <= 0;
    if (fin && !avisado) { avisado = true; pitido(); if (navigator.vibrate) navigator.vibrate([300, 150, 300]); }
    if (rest < -120) { pararDescanso(); return; }
    const r = Math.max(rest, 0);
    const restoEl = c.querySelector('.resto'); if (restoEl) restoEl.setAttribute('stroke-dashoffset', String(CD * (1 - (fin ? 0 : r / tTotal))));
    c.querySelector('.t').textContent = fin ? '¡Ya!' : `${Math.floor(r / 60)}:${pad(r % 60)}`;
    c.querySelector('.desc-que').textContent = fin ? 'A por la siguiente' : 'Descanso';
    c.querySelector('.desc-saltar').textContent = fin ? 'Seguir' : 'Saltar descanso';
    c.classList.toggle('fin', fin);
  }
  function prepararAudio() {
    if (!E.sonido) return;
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); } catch (_) { audio = null; }
  }
  function pitido() {
    if (!E.sonido || !audio) return;
    [0, 0.25, 0.5].forEach((t) => {
      const o = audio.createOscillator(); const g = audio.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(audio.destination);
      g.gain.setValueAtTime(0.0001, audio.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.4, audio.currentTime + t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + t + 0.18);
      o.start(audio.currentTime + t); o.stop(audio.currentTime + t + 0.2);
    });
  }
  let bloqueo = null;
  async function pedirPantallaEncendida() { try { if ('wakeLock' in navigator && E.activa) bloqueo = await navigator.wakeLock.request('screen'); } catch (_) { /* no soportado */ } }
  function soltarPantalla() { try { bloqueo && bloqueo.release(); } catch (_) { /* nada */ } bloqueo = null; }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { pedirPantallaEncendida(); if (tIntervalo) pintarDescanso(); } });

  // ---------------------------------------------------------------- páginas y navegación
  const PANTALLAS = { resumen: pResumen, plan: pPlan, dia: pDia, ej: pEjercicio, sesion: pSesion, 'resumen-sesion': pResumenSesion,
    progreso: pProgreso, historial: pHistorial, musculos: pMusculos, ajustes: pAjustes };
  function navbar(c) {
    return `<div class="navbar ${c.grande ? 'navbar-large' : ''}"><div class="navbar-bg"></div><div class="navbar-inner sliding">
      ${c.atras ? '<div class="left"><a href="#" class="link back"><i class="icon icon-back"></i><span class="if-not-md">Atrás</span></a></div>' : ''}
      <div class="title">${esc(c.titulo)}${c.sub && !c.grande ? `<span class="subtitle">${esc(c.sub)}</span>` : ''}</div>
      ${c.grande ? `<div class="title-large"><div class="title-large-text">${esc(c.titulo)}</div></div>` : ''}</div></div>`;
  }
  function construir(nombre, params) {
    const c = PANTALLAS[nombre](params || {});
    return `<div class="page" data-name="${nombre}" data-ruta="${nombre}" data-params="${esc(JSON.stringify(params || {}))}">${navbar(c)}
      <div class="page-content">${c.html}<div style="height:30px"></div></div></div>`;
  }
  function repintar(pageEl) {
    if (!pageEl || !pageEl.dataset.ruta) return;
    const c = PANTALLAS[pageEl.dataset.ruta](JSON.parse(pageEl.dataset.params || '{}'));
    const pc = pageEl.querySelector('.page-content'); const y = pc.scrollTop;
    pc.innerHTML = c.html + '<div style="height:30px"></div>'; pc.scrollTop = y;
    tras(pageEl);
  }
  function tras(pageEl) { if (pageEl.dataset.ruta === 'plan') montarCalendario(pageEl); }
  const vistas = () => [...document.querySelectorAll('.view')].map((v) => v.f7View).filter(Boolean);
  const paginaActual = () => app.views.current && app.views.current.router.currentPageEl;
  function refrescar() { for (const v of vistas()) repintar(v.router.currentPageEl); }
  function navegar(url, opts) { app.views.current.router.navigate(url, opts); }
  let toastActual = null;
  function aviso(texto) { if (toastActual) toastActual.close(); toastActual = app.toast.create({ text: texto, position: 'top', closeTimeout: 2600 }); toastActual.open(); }

  const ruta = (path, nombre) => ({ path, async({ to, resolve }) { resolve({ content: construir(nombre, to.params) }); } });
  const app = new Framework7({
    el: '#app', name: 'Entrenador', theme: 'ios', darkMode: true,
    colors: { primary: HEX.rosa },
    view: { browserHistory: false, iosSwipeBack: true },
    routes: [
      ruta('/', 'resumen'), ruta('/plan/', 'plan'), ruta('/progreso/', 'progreso'), ruta('/ajustes/', 'ajustes'), ruta('/musculos/', 'musculos'),
      ruta('/dia/:id/', 'dia'), ruta('/ej/:clave/:dia/:idx/', 'ej'), ruta('/sesion/', 'sesion'),
      ruta('/resumen/:id/', 'resumen-sesion'), ruta('/historial/:id/', 'historial'),
    ],
    on: {
      pageInit(page) { tras(page.el); },
      pageBeforeIn(page) { if (page.el.dataset.visto) repintar(page.el); page.el.dataset.visto = '1'; },
      tabShow() { const p = paginaActual(); if (p) repintar(p); },
    },
  });
  app.views.create('#view-resumen', { url: '/', main: true });
  app.views.create('#view-plan', { url: '/plan/' });
  app.views.create('#view-progreso', { url: '/progreso/' });
  app.views.create('#view-ajustes', { url: '/ajustes/' });

  // ---------------------------------------------------------------- eventos
  const SEL = '[data-empezar],[data-posponer],[data-descansar],[data-entrenar],[data-diasemana],[data-familia],[data-hecho],[data-paso],[data-ir-ej],[data-mas],[data-menos],[data-terminar],[data-cancelar],[data-t],[data-bloque],[data-exportar],[data-borrar-todo],[data-borrar-sesion],[data-ir-tab]';
  document.addEventListener('click', (ev) => {
    const t = ev.target.closest(SEL); if (!t) return;
    const ds = t.dataset;
    if (t.tagName === 'A') ev.preventDefault();
    if (ds.irTab) app.tab.show(ds.irTab);
    else if (ds.empezar) empezar(ds.empezar);
    else if (ds.posponer) { posponer(ds.posponer); refrescar(); }
    else if (ds.descansar) { descansar(ds.descansar); refrescar(); }
    else if (ds.entrenar) { entrenarEse(ds.entrenar); refrescar(); }
    else if (ds.diasemana) { alternarDiaSemana(Number(ds.diasemana)); refrescar(); }
    else if (ds.familia) { E.familia = ds.familia; guardar(); refrescar(); aviso(rutina().corto); }
    else if (ds.hecho) { const [i, j] = ds.hecho.split(':').map(Number); serieHecha(i, j); }
    else if (ds.paso) {
      const [k, sgn] = ds.paso.split(':'); const inp = t.closest('.caja').querySelector('input'); const v = num(inp.value) || 0;
      const etiqueta = inp.closest('.caja').querySelector('.et').textContent;
      const paso = k === 'peso' ? (v >= 20 ? 2.5 : 1) : (etiqueta === 'Segundos' ? 5 : 1);
      const nuevo = Math.max(0, Math.round((v + Number(sgn) * paso) * 100) / 100);
      inp.value = fmt(nuevo); inp.dispatchEvent(new Event('input', { bubbles: true }));
    }
    else if (ds.irEj) { E.activa.foco = Number(ds.irEj); guardar(); refrescar(); const pg = paginaActual(); if (pg) pg.querySelector('.page-content').scrollTop = 0; }
    else if (ds.mas) { E.activa.ejercicios[+ds.mas].series.push({ peso: '', reps: '', hecho: false }); guardar(); refrescar(); aviso('Serie añadida'); }
    else if (ds.menos) { const s = E.activa.ejercicios[+ds.menos].series; if (s.length > 1 && !s[s.length - 1].hecho) { s.pop(); guardar(); refrescar(); aviso('Serie quitada'); } }
    else if ('terminar' in ds) terminar();
    else if ('cancelar' in ds) app.dialog.confirm('No se guardará nada de este entrenamiento.', 'Descartar entrenamiento', () => {
      E.activa = null; guardar(); pararDescanso(); soltarPantalla(); app.views.current.router.back(); refrescar(); });
    else if (ds.t) { if (ds.t === 'x') pararDescanso(); else { tFin += Number(ds.t) * 1000; tTotal = Math.max(tTotal + Number(ds.t), 1); avisado = false; pintarDescanso(); } }
    else if ('bloque' in ds) { E.inicioBloque = ahoraISO(); E.semanaManual = null; guardar(); aviso('Bloque nuevo: semana 1'); refrescar(); }
    else if ('exportar' in ds) exportar();
    else if ('borrarTodo' in ds) app.dialog.confirm('Se borran el historial y los ajustes. No se puede deshacer.', 'Borrar todos los datos', () => {
      localStorage.removeItem(CLAVE); E = cargar(); guardar(); refrescar(); aviso('Datos borrados'); });
    else if (ds.borrarSesion) app.dialog.confirm('Se borra del historial.', 'Borrar entrenamiento', () => {
      E.historial = E.historial.filter((s) => s.id !== ds.borrarSesion); guardar(); app.views.current.router.back(); refrescar(); });
  });
  document.addEventListener('input', (ev) => {
    const t = ev.target;
    if (t.dataset.k && E.activa) { const s = E.activa.ejercicios[+t.dataset.i].series[+t.dataset.j]; s[t.dataset.k] = t.value.trim(); guardar(); }
  });
  document.addEventListener('change', (ev) => {
    const t = ev.target;
    if (t.id === 'sel-ej') { ejProgreso = t.value; refrescar(); }
    if (t.id === 'sel-sem') { E.semanaManual = Number(t.value) || null; guardar(); refrescar(); }
    if (t.id === 'chk-sonido') { E.sonido = t.checked; guardar(); }
    if (t.id === 'importar' && t.files[0]) importar(t.files[0]);
  });

  function exportar() {
    const blob = new Blob([JSON.stringify(E, null, 1)], { type: 'application/json' });
    const nombre = `entrenador_copia_${hoy()}.json`;
    const file = new File([blob], nombre, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: 'Copia de Entrenador' }).catch(() => {}); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function importar(f) {
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const e = JSON.parse(rd.result);
        if (!e || !Array.isArray(e.historial)) throw new Error('formato');
        app.dialog.confirm(`La copia tiene ${e.historial.length} entrenamientos y sustituye los datos actuales.`, 'Importar copia', () => {
          E = migrar(e); guardar(); aviso('Copia importada'); refrescar(); });
      } catch (_) { aviso('Ese archivo no es una copia de Entrenador'); }
    };
    rd.readAsText(f);
  }

  guardar();
  if (E.activa) pedirPantallaEncendida();
})();
