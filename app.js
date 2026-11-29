/* Entrenador: web app de rutinas sobre Framework7 (tema iOS). Los datos del usuario se guardan en localStorage. */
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
  const COLORES = ['rojo', 'azul', 'amarillo', 'verde', 'grafito', 'cobre'];
  const HEX = { rojo: '#ff3b30', azul: '#007aff', amarillo: '#ffcc00', verde: '#34c759', grafito: '#8e8e93', cobre: '#a2845e' };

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
  const colorDia = (diaId) => { const b = buscarDia(diaId); return b ? COLORES[b.r.dias.indexOf(b.d) % COLORES.length] : 'rojo'; };
  const usarColor = (c) => document.documentElement.style.setProperty('--dia', HEX[c]);
  const nombreCorto = (d) => d.nombre.replace(/^Día \d+:\s*/, '');
  const numDia = (d) => (d.nombre.match(/^Día (\d+)/) || [])[1] || '';
  const disco = (diaId, t = 40, hueco = false) => { const c = colorDia(diaId); const b = buscarDia(diaId);
    return `<span class="disco ${c} ${hueco ? 'hueco' : ''}" style="--c:${HEX[c]};--t:${t}px">${b ? numDia(b.d) : ''}</span>`; };
  const series = (d) => d.ejercicios.reduce((a, e) => a + e.series, 0);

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
    1: 'Series indicadas, dejando 1 repetición más en reserva de lo que marca el RIR.',
    2: 'Series y RIR tal como están.',
    3: 'Añade 1 serie en 2 o 3 ejercicios con "Añadir serie".',
    4: 'Igual que la semana 3, con 1 repetición menos en reserva.',
    5: 'Descarga: la mitad de series, mismo peso y lejos del fallo (RIR 3-4).',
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
    if (todas) {
      const inc = peso >= 40 ? 2.5 : (peso >= 10 ? 2 : 1);
      return { texto: `Sube a ${fmt(peso + inc)} kg: llegaste a ${tope} repeticiones en todas las series.`, tipo: 'subir', peso: peso + inc };
    }
    return { texto: `Mantén ${fmt(peso)} kg y suma repeticiones hasta llegar a ${tope} en todas.`, tipo: 'igual', peso };
  }

  // ---------------------------------------------------------------- calendario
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
  function proximos(n) {
    const plan = planificar(); const h = hoy();
    return Object.keys(plan).filter((s) => s >= h && plan[s].tipo === 'plan').sort().slice(0, n).map((s) => ({ fecha: s, dia: plan[s].dia }));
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
  const chip = (m, sec, extra = '') => `<div class="chip"><div class="chip-label"><i class="punto" style="background:${sec ? '#ff9500' : '#ff3b30'}"></i>${esc(D.musculos[m].nombre)}${extra}</div></div>`;
  const item = ({ href, media = '', titulo, sub = '', after = '', texto = '', extraClase = '' }) => `<li>${href
    ? `<a href="${href}" class="item-link item-content ${extraClase}">` : `<div class="item-content ${extraClase}">`}
      ${media ? `<div class="item-media">${media}</div>` : ''}<div class="item-inner">
      <div class="item-title-row"><div class="item-title">${titulo}</div>${after ? `<div class="item-after">${after}</div>` : ''}</div>
      ${sub ? `<div class="item-subtitle">${sub}</div>` : ''}${texto ? `<div class="item-text">${texto}</div>` : ''}</div>${href ? '</a>' : '</div>'}</li>`;
  const lista = (items, clase = '') => `<div class="list list-strong inset list-dividers ${clase}"><ul>${items.join('')}</ul></div>`;
  const selectorDias = () => `<div class="dias-semana" role="group" aria-label="Días de entreno">${ORDEN_SEMANA.map((wd) =>
    `<button data-diasemana="${wd}" class="${E.cal.dias.includes(wd) ? 'on' : ''}" aria-pressed="${E.cal.dias.includes(wd)}">${DIAS_CORTOS[wd]}</button>`).join('')}</div>`;
  const textoEmpezar = () => 'Empezar entrenamiento';

  // ---------------------------------------------------------------- pantallas
  function pInicio() {
    const r = rutina(); const h = hoy();
    const plan = planificar(); const pHoy = plan[h]; const prox = proximos(2);
    let tarjeta = '';
    if (E.activa) {
      const a = buscarDia(E.activa.diaId); usarColor(colorDia(E.activa.diaId));
      const hechas = E.activa.ejercicios.reduce((s, x) => s + x.series.filter((z) => z.hecho).length, 0);
      tarjeta = `<div class="hoy-cab">${disco(E.activa.diaId, 56)}<div><div class="que">En curso</div><h2>${esc(a ? nombreCorto(a.d) : '')}</h2></div></div>
        <p>${hechas === 1 ? '1 serie hecha' : hechas + ' series hechas'}.</p><a href="/sesion/" class="button button-fill button-large color-${colorDia(E.activa.diaId)}">Seguir entrenando</a>`;
    } else if (pHoy && pHoy.tipo === 'hecho') {
      const b = buscarDia(pHoy.sesion.diaId); const sig = prox[0];
      usarColor(colorDia(pHoy.sesion.diaId));
      tarjeta = `<div class="hoy-cab">${disco(pHoy.sesion.diaId, 56)}<div><div class="que">Hecho hoy ${ic('checkmark_alt')}</div><h2>${esc(b ? nombreCorto(b.d) : '')}</h2></div></div>
        <p>${sig ? `Lo siguiente es ${esc(nombreCorto(sig.dia))}, ${esc(cuando(sig.fecha))}.` : ''}</p>
        <a href="/resumen/${pHoy.sesion.id}/" class="button button-tonal button-large">Ver el resumen</a>`;
    } else if (pHoy && pHoy.tipo === 'plan') {
      const d = pHoy.dia; usarColor(colorDia(d.id));
      tarjeta = `<div class="hoy-cab">${disco(d.id, 56)}<div><div class="que">Hoy toca</div><h2>${esc(nombreCorto(d))}</h2></div></div>
        <p>${esc(d.enfoque)}</p>
        <div class="hoy-datos"><div><b>${d.ejercicios.length}</b>ejercicios</div><div><b>${series(d)}</b>series</div><div><b>${esc(d.duracion.replace(' min', ''))}</b>minutos</div></div>
        <button class="button button-fill button-large color-${colorDia(d.id)}" data-empezar="${d.id}">${esc(textoEmpezar(d))}</button>
        <div class="fila-botones"><a href="/dia/${d.id}/" class="button button-tonal">${ic('list_bullet')}Ejercicios</a>
        <button class="button button-tonal" data-posponer="${h}">${ic('clock')}Posponer</button></div>`;
    } else {
      const sig = prox[0]; usarColor(sig ? colorDia(sig.dia.id) : 'grafito');
      tarjeta = `<div class="hoy-cab"><span class="disco descanso" style="--t:56px">${ic('moon_zzz')}</span><div><div class="que">Hoy</div><h2>Descanso</h2></div></div>
        <p>${sig ? `Lo siguiente es ${esc(nombreCorto(sig.dia))}, ${esc(cuando(sig.fecha))}.` : 'Elige tus días de entreno en el calendario.'}</p>
        ${sig ? `<div class="fila-botones"><a href="/dia/${sig.dia.id}/" class="button button-tonal">${ic('list_bullet')}Ejercicios</a>
        <button class="button button-tonal" data-entrenar="${h}">${ic('flame')}Entrenar hoy</button></div>` : ''}`;
    }
    const semana = [0, 1, 2, 3, 4, 5, 6].map((i) => {
      const s = sumar(h, i); const p = plan[s];
      const diaId = p && (p.tipo === 'hecho' ? p.sesion.diaId : p.dia.id);
      const c = diaId ? colorDia(diaId) : ''; const b = diaId && buscarDia(diaId);
      return `<div class="${p ? (p.tipo === 'hecho' ? 'hecho' : 'plan') : ''} ${i === 0 ? 'hoy' : ''}" style="${c ? `--c:${HEX[c]}` : ''}">${i === 0 ? 'Hoy' : DIAS_CORTOS[deIso(s).getDay()]}<span>${b ? numDia(b.d) : ''}</span></div>`;
    }).join('');
    const sem = semanaBloque();
    const html = `<div class="card card-raised hoy-card"><div class="card-content">${tarjeta}</div></div>
      <div class="block-title">Próximos 7 días</div>
      <div class="card"><a href="#" data-ir-tab="#view-calendario" class="semana">${semana}</a></div>
      <div class="block-title">Bloque de 5 semanas</div>
      <div class="block block-strong inset"><b>Semana ${sem}${sem === 5 ? ', descarga' : ''}</b>
        <div class="meso">${[1, 2, 3, 4, 5].map((n) => `<i class="${n < sem ? 'pasada' : ''} ${n === sem ? 'actual' : ''} ${n === 5 ? 'descarga' : ''}"></i>`).join('')}</div>
        <div class="peq suave">${esc(INFO_SEMANA[sem])}</div></div>
      <div class="block-title">${esc(r.corto)}</div>
      ${lista(r.dias.map((d) => {
        const ult = [...E.historial].reverse().find((s) => s.diaId === d.id);
        return item({ href: `/dia/${d.id}/`, media: disco(d.id, 36), titulo: esc(nombreCorto(d)),
          after: ult ? esc(fechaCorta(ult.fin)) : '', texto: `${d.ejercicios.length} ejercicios, ${series(d)} series` });
      }), 'media-list')}`;
    return { titulo: 'Hoy', grande: true, html };
  }

  let calInst = null;
  function pCalendario() {
    const prox = proximos(6);
    usarColor(prox[0] ? colorDia(prox[0].dia.id) : 'azul');
    const html = `<div class="block-title">Tus días de entreno</div>
      <div class="block block-strong inset">${selectorDias()}
        <p class="peq suave" style="margin:10px 0 0">${nDias()} días por semana: se usa la ${esc(rutina().corto)}.</p></div>
      <div class="block block-strong inset cal-bloque"><div class="cal-inline"></div>
        <div class="calendario-leyenda"><span>Toca un día para verlo, posponerlo o descansar.</span></div></div>
      <div class="block-title">Próximos entrenamientos</div>
      <div class="list list-strong inset list-dividers media-list"><ul>${prox.map((x) => `<li class="swipeout">
        <div class="swipeout-content"><a href="/dia/${x.dia.id}/" class="item-link item-content"><div class="item-media">${disco(x.dia.id, 36)}</div>
          <div class="item-inner"><div class="item-title-row"><div class="item-title">${esc(nombreCorto(x.dia))}</div></div>
          <div class="item-subtitle">${esc(mayus(cuando(x.fecha)))}</div></div></a></div>
        <div class="swipeout-actions-right"><a href="#" class="swipeout-close color-orange" data-posponer="${x.fecha}">Posponer</a>
          <a href="#" class="swipeout-close color-gray" data-descansar="${x.fecha}">Descansar</a></div></li>`).join('')}</ul></div>
      <div class="block-footer" style="margin-top:-18px;padding:0 32px">Desliza un entreno hacia la izquierda para posponerlo.</div>`;
    return { titulo: 'Calendario', grande: true, html };
  }
  function montarCalendario(pageEl) {
    const cont = pageEl.querySelector('.cal-inline'); if (!cont) return;
    if (calInst) { try { calInst.destroy(); } catch (_) { /* nada */ } calInst = null; }
    const plan = planificar(150);
    const eventos = []; const hechos = [];
    for (const [s, p] of Object.entries(plan)) {
      const diaId = p.tipo === 'hecho' ? p.sesion.diaId : p.dia.id;
      eventos.push({ date: deIso(s), color: HEX[colorDia(diaId)] });
      if (p.tipo === 'hecho') hechos.push(deIso(s));
    }
    calInst = app.calendar.create({
      containerEl: cont, firstDay: 1, weekHeader: true, value: [], yearSelector: false,
      monthNames: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
      monthNamesShort: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
      dayNames: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
      dayNamesShort: DIAS_CORTOS, events: eventos, rangesClasses: [{ cssClass: 'dia-hecho', range: hechos }],
      on: { dayClick(c, el, y, m, d) { accionesFecha(iso(new Date(y, m, d))); } },
    });
  }
  function accionesFecha(s) {
    const p = planificar()[s]; const h = hoy();
    const botones = [{ text: mayus(nombreFecha(s)), label: true }];
    if (p && p.tipo === 'hecho') {
      const b = buscarDia(p.sesion.diaId);
      botones.push({ text: `Ver ${b ? nombreCorto(b.d) : 'el entrenamiento'}`, onClick: () => navegar(`/sesion-hist/${p.sesion.id}/`) });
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

  function pDia({ id }) {
    const b = buscarDia(id); if (!b) return { titulo: 'Día', atras: true, html: '<div class="block">No encontrado</div>' };
    const { d } = b; usarColor(colorDia(id));
    const prin = Object.entries(d.principales).sort((x, y) => y[1] - x[1]);
    const html = `<div class="block block-strong inset">
        <div class="mapas"><img src="${d.mapas.front}" alt="Vista frontal"><img src="${d.mapas.back}" alt="Vista posterior"></div>
        <div class="leyenda"><span><i style="background:#ff3b30"></i>Principal</span><span><i style="background:#ff9500"></i>Ayuda</span></div>
        <div class="chips">${prin.map(([m, s]) => chip(m, false, `<b>${s}</b>`)).join('')}${Object.keys(d.secundarios).map((m) => chip(m, true)).join('')}</div></div>
      <div class="block">${E.activa ? '<a href="/sesion/" class="button button-tonal button-large">Volver al entrenamiento en curso</a>'
        : `<button class="button button-fill button-large color-${colorDia(id)}" data-empezar="${id}">${esc(textoEmpezar(d))}</button>`}</div>
      <div class="block-title">${d.ejercicios.length} ejercicios, ${series(d)} series</div>
      ${lista(d.ejercicios.map((e, i) => {
        const ej = D.ejercicios[e.ej];
        return item({ href: `/ej/${e.ej}/${id}/${i}/`, media: animacion(ej, 'mini'),
          titulo: `${i + 1}. ${esc(ej.nombre)}${e.superserie ? `<span class="ss">SS ${esc(e.superserie)}</span>` : ''}`,
          texto: `${e.series} x ${esc(e.reps)}, descanso ${esc(e.descanso)}` });
      }), 'media-list')}
      <div class="block-footer" style="margin-top:-18px;padding:0 32px">Calienta 5 minutos y haz 2 o 3 series de aproximación en el primer ejercicio: 50 % x 10, 70 % x 5 y 85 % x 2.</div>`;
    return { titulo: nombreCorto(d), sub: `Día ${numDia(d)}, ${d.duracion}`, atras: true, html };
  }

  function pEjercicio({ clave, dia, idx }) {
    const ej = D.ejercicios[clave]; if (!ej) return { titulo: 'Ejercicio', atras: true, html: '' };
    const b = dia && dia !== '-' ? buscarDia(dia) : null;
    const pres = b ? b.d.ejercicios[Number(idx)] : null;
    if (b) usarColor(colorDia(dia));
    let html = `<div class="card"><div class="card-content card-content-padding"><div class="demo">
        <figure class="demo-anim">${animacion(ej, 'grande')}<figcaption>Cómo se hace</figcaption></figure>
        <figure class="demo-mapa"><img src="${ej.mapa}" alt="Músculos que trabaja"><figcaption>Músculos</figcaption></figure></div>
        <div class="leyenda" style="margin-top:8px"><span><i style="background:#ff3b30"></i>Principal</span><span><i style="background:#ff9500"></i>Ayuda</span></div>
        <div class="chips">${ej.principal.map((m) => chip(m)).join('')}${ej.secundario.map((m) => chip(m, true)).join('')}</div>
        ${ej.nota_img ? `<p class="peq suave">${esc(ej.nota_img)}</p>` : ''}</div></div>`;
    if (pres) {
      html += lista([['Series', pres.series], ['Repeticiones', pres.reps], ['RIR', pres.rir], ['Descanso', pres.descanso], ['Tempo', pres.tempo]]
        .map(([t, v]) => item({ titulo: t, after: `<span class="num">${esc(v)}</span>` })));
      if (pres.nota) html += `<div class="block-footer" style="margin-top:-18px;padding:0 32px">${esc(pres.nota)}</div>`;
    }
    html += `<div class="block-title">Técnica</div><div class="block block-strong inset"><ul class="claves">${ej.claves.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      <p class="peq suave" style="margin-bottom:0">${esc(ej.equipo)}</p></div>
      <div class="block-title">Tu progreso</div>${bloqueProgreso(clave)}`;
    return { titulo: ej.nombre, atras: true, html };
  }

  function empezar(diaId) {
    const b = buscarDia(diaId); if (!b) return;
    if (!E.inicioBloque) E.inicioBloque = ahoraISO();
    const sem = semanaBloque();
    E.activa = { id: 's' + Date.now(), diaId, inicio: ahoraISO(), semana: sem,
      ejercicios: b.d.ejercicios.map((e) => ({ ej: e.ej,
        series: Array.from({ length: sem === 5 ? Math.max(1, Math.ceil(e.series / 2)) : e.series }, () => ({ peso: '', reps: '', hecho: false })) })) };
    guardar(); prepararAudio(); pedirPantallaEncendida(); navegar('/sesion/'); refrescar();
  }

  function pSesion() {
    const a = E.activa;
    if (!a) return { titulo: 'Entrenamiento', atras: true, html: '<div class="block">No hay ningún entrenamiento en curso.</div>' };
    const { d } = buscarDia(a.diaId); usarColor(colorDia(a.diaId));
    const total = a.ejercicios.reduce((s, x) => s + x.series.length, 0);
    const hechas = a.ejercicios.reduce((s, x) => s + x.series.filter((z) => z.hecho).length, 0);
    const min = Math.max(0, Math.round((Date.now() - new Date(a.inicio)) / 60000));
    let html = `<div class="progreso-sesion" style="margin-top:12px"><div class="barra"><i style="width:${total ? (hechas / total) * 100 : 0}%"></i></div>
      <div class="txt"><span><b class="num">${hechas}</b> de ${total} series</span><span class="num">${min} min</span></div></div>`;
    if (a.semana !== 2) html += `<div class="block block-strong inset peq" style="margin-top:12px">${esc(INFO_SEMANA[a.semana])}</div>`;
    a.ejercicios.forEach((x, i) => {
      const pres = d.ejercicios[i]; const ej = D.ejercicios[x.ej];
      const sug = sugerencia(pres, x.ej); const u = ultimaVez(x.ej, a.id);
      const ult = u ? u.ej.series.filter((s) => s.hecho) : [];
      const tiempo = esTiempo(pres.reps);
      html += `<div class="card ej-card ${x.series.every((s) => s.hecho) ? 'completo' : ''}" id="ej${i}">
        <a href="/ej/${x.ej}/${d.id}/${i}/" class="card-header">${animacion(ej, 'mini')}
          <div class="tit"><h3>${esc(ej.nombre)}${pres.superserie ? `<span class="ss">SS ${esc(pres.superserie)}</span>` : ''}</h3>
          <div class="det">${pres.series} x ${esc(pres.reps)}, RIR ${esc(pres.rir)}, descanso ${esc(pres.descanso)}</div></div>
          <img class="mapa-mini" src="${ej.mapa}" alt="Músculos"></a>
        <div class="card-content card-content-padding" style="padding-top:4px">
        <div class="consejo ${sug.tipo === 'subir' ? 'subir' : ''}">${ic(sug.tipo === 'subir' ? 'arrow_up_circle_fill' : 'info_circle')}<span>${esc(sug.texto)}</span></div>
        ${pres.nota ? `<div class="consejo">${ic('lightbulb')}<span>${esc(pres.nota)}</span></div>` : ''}
        <table class="series"><tr><th></th><th>Anterior</th><th>kg</th><th>${tiempo ? 'seg' : 'reps'}</th><th></th></tr>
        ${x.series.map((s, j) => {
          const previa = j > 0 ? x.series[j - 1] : null;
          const phPeso = previa && previa.peso ? fmt(num(previa.peso)) : (sug.peso != null ? fmt(sug.peso) : (ult[j] ? fmt(num(ult[j].peso)) : ''));
          const phReps = ult[j] ? ult[j].reps : String(repsTope(pres.reps) || '');
          const ant = ult[j] ? `${fmt(num(ult[j].peso)) || '0'}x${esc(ult[j].reps)}` : '-';
          return `<tr class="${s.hecho ? 'ok' : ''}"><td class="n">${j + 1}</td><td class="ant">${ant}</td>
            <td><input inputmode="decimal" data-i="${i}" data-j="${j}" data-k="peso" value="${esc(s.peso)}" placeholder="${esc(phPeso)}" aria-label="Kilos serie ${j + 1}"></td>
            <td><input inputmode="numeric" data-i="${i}" data-j="${j}" data-k="reps" value="${esc(s.reps)}" placeholder="${esc(phReps)}" aria-label="Repeticiones serie ${j + 1}"></td>
            <td style="width:50px"><button class="check" data-check="${i}:${j}" aria-label="Marcar serie ${j + 1} como hecha">${ic('checkmark_alt')}</button></td></tr>`;
        }).join('')}</table>
        <div class="mas-menos"><a href="#" data-mas="${i}">Añadir serie</a>${x.series.length > 1 ? `<a href="#" data-menos="${i}">Quitar serie</a>` : ''}</div>
        </div></div>`;
    });
    html += `<div class="block"><button class="button button-fill button-large color-${colorDia(a.diaId)}" data-terminar>Terminar entrenamiento</button>
      <button class="button button-large color-red" data-cancelar style="margin-top:8px">Descartar entrenamiento</button></div>`;
    return { titulo: nombreCorto(d), sub: `Semana ${a.semana} del bloque`, atras: true, html };
  }

  function marcarSerie(i, j, boton) {
    const a = E.activa; const s = a.ejercicios[i].series[j];
    if (s.hecho) { s.hecho = false; guardar(); refrescar(); return; }
    const fila = boton.closest('tr');
    const ip = fila.querySelector('[data-k="peso"]'); const ir = fila.querySelector('[data-k="reps"]');
    if (!s.peso && ip.placeholder) s.peso = ip.placeholder;
    if (!s.reps && ir.placeholder) s.reps = ir.placeholder;
    if (!s.reps) { aviso('Apunta las repeticiones'); ir.focus(); return; }
    s.hecho = true; guardar();
    const { d } = buscarDia(a.diaId); const pres = d.ejercicios[i]; const sigPres = d.ejercicios[i + 1];
    const enSuperserie = pres.superserie && sigPres && sigPres.superserie === pres.superserie;
    if (enSuperserie) aviso(`Superserie: ahora ${D.ejercicios[sigPres.ej].nombre}`);
    else iniciarDescanso(descansoSeg(pres.descanso), D.ejercicios[pres.ej].nombre);
    refrescar();
    if (!a.ejercicios[i].series.some((z) => !z.hecho) && !enSuperserie) {
      const sig = paginaActual() && paginaActual().querySelector('#ej' + (i + 1));
      if (sig) setTimeout(() => sig.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
    }
  }

  function terminar() {
    const a = E.activa; if (!a) return;
    if (!a.ejercicios.some((x) => x.series.some((z) => z.hecho))) { aviso('Marca al menos una serie antes de terminar'); return; }
    a.fin = ahoraISO();
    a.ejercicios = a.ejercicios.map((x) => ({ ej: x.ej, series: x.series.filter((s) => s.hecho) })).filter((x) => x.series.length);
    a.records = [];
    for (const x of a.ejercicios) {
      const mejor = Math.max(...x.series.map((s) => e1rm(num(s.peso), num(s.reps))));
      let previo = 0;
      for (const s of E.historial) for (const y of s.ejercicios) if (y.ej === x.ej) for (const z of y.series) previo = Math.max(previo, e1rm(num(z.peso), num(z.reps)));
      if (mejor > 0 && previo > 0 && mejor > previo + 0.01) a.records.push(D.ejercicios[x.ej].nombre);
    }
    E.cal.libre = E.cal.libre.filter((x) => x !== hoy());
    E.historial.push(a); E.activa = null; guardar(); pararDescanso(); soltarPantalla();
    navegar(`/resumen/${a.id}/`, { reloadCurrent: true }); refrescar();
  }

  function pResumen({ id }) {
    const s = E.historial.find((x) => x.id === id); if (!s) return { titulo: 'Resumen', atras: true, html: '' };
    const b = buscarDia(s.diaId); usarColor(colorDia(s.diaId));
    const min = Math.round((new Date(s.fin) - new Date(s.inicio)) / 60000);
    const nser = s.ejercicios.reduce((a, x) => a + x.series.length, 0);
    const kg = s.ejercicios.reduce((a, x) => a + x.series.reduce((b2, z) => b2 + (num(z.peso) || 0) * (num(z.reps) || 0), 0), 0);
    const sig = proximos(1)[0];
    let html = `<div class="block block-strong inset"><div class="cifras"><div><b>${min}</b>minutos</div><div><b>${nser}</b>series</div><div><b>${Math.round(kg).toLocaleString('es-ES')}</b>kg</div></div></div>`;
    if (s.records && s.records.length) html += lista([item({ media: `<i class="f7-icons" style="color:#ffcc00">star_fill</i>`, titulo: 'Récord personal', texto: s.records.map(esc).join(', ') })], 'media-list');
    if (sig) html += lista([item({ href: `/dia/${sig.dia.id}/`, media: disco(sig.dia.id, 36), titulo: esc(nombreCorto(sig.dia)), sub: `Lo siguiente, ${esc(cuando(sig.fecha))}` })], 'media-list');
    html += `<div class="block-title">Series</div>${detalleSesion(s)}`;
    return { titulo: b ? nombreCorto(b.d) : 'Hecho', sub: 'Entrenamiento terminado', atras: true, html };
  }
  const detalleSesion = (s) => lista(s.ejercicios.map((x) => item({ titulo: esc(D.ejercicios[x.ej] ? D.ejercicios[x.ej].nombre : x.ej),
    texto: `<span class="marcas">${x.series.map((z) => `${fmt(num(z.peso)) || '0'}x${esc(z.reps)}`).join('   ')}</span>` })), 'media-list');

  // progreso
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
      <line x1="${P}" x2="${W - 10}" y1="${Y(max)}" y2="${Y(max)}" stroke="currentColor" opacity=".12"/>
      <line x1="${P}" x2="${W - 10}" y1="${Y(min)}" y2="${Y(min)}" stroke="currentColor" opacity=".12"/>
      <text x="0" y="${Y(max) + 4}" font-size="12" fill="currentColor" opacity=".55">${Math.round(max)}</text>
      <text x="0" y="${Y(min) + 4}" font-size="12" fill="currentColor" opacity=".55">${Math.round(min)}</text>
      <path d="${path}" fill="none" stroke="var(--dia)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
      ${puntos.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.y)}" r="4" fill="var(--dia)"/>`).join('')}
      <text x="${P}" y="${H - 4}" font-size="12" fill="currentColor" opacity=".55">${esc(puntos[0].et)}</text>
      <text x="${W - 10}" y="${H - 4}" font-size="12" fill="currentColor" opacity=".55" text-anchor="end">${esc(puntos[puntos.length - 1].et)}</text></svg>`;
  }
  function bloqueProgreso(clave) {
    const datos = seriesDe(clave);
    if (!datos.length) return '<div class="block block-strong inset suave">Cuando hagas este ejercicio en un entrenamiento, aquí verás su evolución.</div>';
    const pts = datos.map((d) => ({ y: d.e1rm, et: new Date(d.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) }));
    return `<div class="block block-strong inset"><div class="cifras"><div><b>${fmt(num(datos[datos.length - 1].mejor.peso)) || '0'}</b>kg la última vez</div>
      <div><b>${Math.round(Math.max(...datos.map((d) => d.e1rm)))}</b>1RM estimado</div><div><b>${datos.length}</b>sesiones</div></div>
      ${grafica(pts)}<div class="peq suave">1RM estimado (fórmula de Epley) de tu mejor serie de cada día.</div></div>
      ${lista(datos.slice(-6).reverse().map((d) => item({ titulo: esc(fechaCorta(d.fecha)), after: `<span class="marcas">${d.series.map((z) => `${fmt(num(z.peso)) || '0'}x${esc(z.reps)}`).join('  ')}</span>` })))}`;
  }
  let ejProgreso = '';
  function pProgreso() {
    usarColor(colorDia(siguienteDia(rutina()).id));
    if (!E.historial.length) return { titulo: 'Progreso', grande: true, html: '<div class="block block-strong inset suave">Termina tu primer entrenamiento y aquí verás el historial y cómo sube cada ejercicio.</div>' };
    const usados = [...new Set(E.historial.flatMap((s) => s.ejercicios.map((x) => x.ej)))].filter((k) => D.ejercicios[k]);
    if (!usados.includes(ejProgreso)) ejProgreso = usados[0];
    const semana = E.historial.filter((s) => Date.now() - new Date(s.fin) < 7 * 86400000).length;
    const html = `<div class="block block-strong inset"><div class="cifras"><div><b>${E.historial.length}</b>entrenamientos</div><div><b>${semana}</b>en 7 días</div><div><b>${semanaBloque()}</b>semana del bloque</div></div></div>
      <div class="block-title">Evolución por ejercicio</div>
      <div class="list list-strong inset"><ul><li class="item-content item-input"><div class="item-inner"><div class="item-input-wrap input-dropdown-wrap">
        <select id="sel-ej">${usados.map((k) => `<option value="${k}" ${k === ejProgreso ? 'selected' : ''}>${esc(D.ejercicios[k].nombre)}</option>`).join('')}</select></div></div></li></ul></div>
      ${bloqueProgreso(ejProgreso)}
      <div class="block-title">Entrenamientos</div>
      ${lista([...E.historial].reverse().map((s) => { const b = buscarDia(s.diaId);
        return item({ href: `/sesion-hist/${s.id}/`, media: disco(s.diaId, 36), titulo: esc(b ? nombreCorto(b.d) : 'Entrenamiento'),
          texto: `${esc(fechaCorta(s.fin))}, ${s.ejercicios.reduce((a, x) => a + x.series.length, 0)} series` }); }), 'media-list')}`;
    return { titulo: 'Progreso', grande: true, html };
  }
  function pSesionHist({ id }) {
    const s = E.historial.find((x) => x.id === id); if (!s) return { titulo: 'Entrenamiento', atras: true, html: '' };
    const b = buscarDia(s.diaId);
    return { titulo: b ? nombreCorto(b.d) : 'Entrenamiento', sub: fechaCorta(s.fin), atras: true,
      html: detalleSesion(s) + `<div class="block"><button class="button button-large color-red" data-borrar-sesion="${s.id}">Borrar este entrenamiento</button></div>` };
  }

  function pMusculos() {
    const r = rutina(); const MAX = 26;
    let html = `<div class="block-title">Series por semana: ${esc(r.corto)}</div><div class="block block-strong inset">`;
    for (const [g, [, lo, hi]] of Object.entries(D.objetivos)) {
      const v = r.volumen[g] || 0; if (!v) continue;
      html += `<div class="vol"><div class="top"><span>${esc(g)}</span><b class="num">${fmt(v)}</b></div>
        <div class="barra"><div class="rango" style="left:${lo / MAX * 100}%;width:${(hi - lo) / MAX * 100}%"></div><div class="valor" style="width:${Math.min(v, MAX) / MAX * 100}%"></div></div></div>`;
    }
    html += `</div><div class="block-footer" style="margin-top:-18px;padding:0 32px">La franja verde es el rango óptimo orientativo. Cuenta 1 serie si el músculo es principal y media si ayuda.</div>`;
    for (const a of D.anatomia) {
      html += `<div class="block-title">${a.vista === 'front' ? 'Vista frontal' : 'Vista posterior'}</div>
        <div class="card"><div class="card-content card-content-padding"><img class="lamina" src="${a.img}" alt=""></div></div>
        ${lista(a.musculos.map((m) => { const x = D.musculos[m];
          return item({ media: `<span class="punto" style="background:${x.color};width:12px;height:12px"></span>`, titulo: esc(x.nombre), after: esc(x.tecnico), texto: esc(x.funcion) }); }), 'media-list')}`;
    }
    return { titulo: 'Músculos', grande: true, html };
  }

  function pAjustes() {
    const r = rutina(); const sem = semanaBloque();
    const html = `<div class="block-title">Rutina</div>
      <div class="block block-strong inset"><div class="segmented segmented-strong">
        <button class="button ${E.familia === '1' ? 'button-active' : ''}" data-familia="1">Rutina 1</button>
        <button class="button ${E.familia === '2' ? 'button-active' : ''}" data-familia="2">Rutina 2</button></div>
        <p class="peq suave" style="margin:10px 0 0">${E.familia === '1' ? 'Equilibrada: todo el cuerpo por igual.' : 'Prioridad pierna y glúteo, con el torso en volumen de mantenimiento o algo más.'}</p></div>
      <div class="block-title">Días de entreno</div>
      <div class="block block-strong inset">${selectorDias()}
        <p class="peq suave" style="margin:10px 0 0">${esc(r.corto)}. Nivel: ${esc(r.nivel.toLowerCase())}. ${esc(r.criterios[0])}</p></div>
      <div class="block-title">Bloque de entrenamiento</div>
      <div class="list list-strong inset list-dividers"><ul>
        <li class="item-content item-input"><div class="item-inner"><div class="item-title item-label">Semana del bloque</div><div class="item-input-wrap input-dropdown-wrap">
          <select id="sel-sem"><option value="0">Automática (${sem})</option>${[1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${E.semanaManual === n ? 'selected' : ''}>Semana ${n}${n === 5 ? ', descarga' : ''}</option>`).join('')}</select></div></div></li>
        <li><a href="#" class="item-link list-button" data-bloque>Empezar bloque nuevo hoy</a></li>
        <li><div class="item-content"><div class="item-inner"><div class="item-title">Pitido al acabar el descanso</div><div class="item-after">
          <label class="toggle"><input type="checkbox" id="chk-sonido" ${E.sonido ? 'checked' : ''}><span class="toggle-icon"></span></label></div></div></div></li>
      </ul></div>
      <div class="block-title">Copia de seguridad</div>
      <div class="list list-strong inset list-dividers"><ul>
        <li><a href="#" class="item-link list-button" data-exportar>Exportar copia</a></li>
        <li><label class="item-link list-button">Importar copia<input type="file" accept="application/json,.json" id="importar" hidden></label></li>
        <li><a href="#" class="item-link list-button color-red" data-borrar-todo>Borrar todos los datos</a></li></ul></div>
      <div class="block-footer" style="margin-top:-18px;padding:0 32px">Tus registros solo se guardan en este iPhone. Exporta una copia de vez en cuando.</div>
      <div class="block creditos">Interfaz: Framework7 (MIT). Dibujos: Everkinetic (CC BY-SA 4.0). Láminas musculares: Wikimedia Commons a través de wger (CC BY-SA).
        Criterios: skill hypertrophy-training. Orientativo: no sustituye a un profesional si tienes lesiones.</div>`;
    return { titulo: 'Ajustes', grande: true, html };
  }

  // ---------------------------------------------------------------- cronómetro de descanso (hoja inferior con indicador circular)
  let tFin = 0, tTotal = 0, tIntervalo = null, audio = null, avisado = false, hoja = null, gauge = null;
  function iniciarDescanso(seg, nombre) {
    tTotal = seg; tFin = Date.now() + seg * 1000; avisado = false;
    document.querySelector('.descanso-ej').textContent = nombre;
    prepararAudio();
    hoja.open();
    clearInterval(tIntervalo); tIntervalo = setInterval(pintarDescanso, 250); pintarDescanso();
  }
  function pararDescanso() { clearInterval(tIntervalo); tIntervalo = null; if (hoja) hoja.close(); }
  function pintarDescanso() {
    const rest = Math.ceil((tFin - Date.now()) / 1000); const fin = rest <= 0;
    if (fin && !avisado) { avisado = true; pitido(); if (navigator.vibrate) navigator.vibrate([300, 150, 300]); if (!hoja.opened) aviso('Descanso terminado: a por la siguiente serie'); }
    if (rest < -90) { pararDescanso(); return; }
    const r = Math.max(rest, 0);
    gauge.update({ value: fin ? 1 : r / tTotal, valueText: fin ? 'Ya' : `${Math.floor(r / 60)}:${pad(r % 60)}`,
      borderColor: fin ? HEX.verde : getComputedStyle(document.documentElement).getPropertyValue('--dia').trim() || HEX.azul });
    const el = document.querySelector('.sheet-descanso');
    el.classList.toggle('fin', fin);
    el.querySelector('.descanso-que').textContent = fin ? 'A por la siguiente serie' : 'Descanso';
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
  const PANTALLAS = { inicio: pInicio, calendario: pCalendario, dia: pDia, ej: pEjercicio, sesion: pSesion, resumen: pResumen,
    progreso: pProgreso, 'sesion-hist': pSesionHist, musculos: pMusculos, ajustes: pAjustes };
  function navbar(c) {
    return `<div class="navbar ${c.grande ? 'navbar-large' : ''}"><div class="navbar-bg"></div><div class="navbar-inner sliding">
      ${c.atras ? '<div class="left"><a href="#" class="link back"><i class="icon icon-back"></i><span class="if-not-md">Atrás</span></a></div>' : ''}
      <div class="title">${esc(c.titulo)}${c.sub && !c.grande ? `<span class="subtitle">${esc(c.sub)}</span>` : ''}</div>
      ${c.grande ? `<div class="title-large"><div class="title-large-text">${esc(c.titulo)}</div></div>` : ''}</div></div>`;
  }
  function construir(nombre, params) {
    const c = PANTALLAS[nombre](params || {});
    return `<div class="page" data-name="${nombre}" data-ruta="${nombre}" data-params="${esc(JSON.stringify(params || {}))}">${navbar(c)}
      <div class="page-content">${c.html}<div style="height:24px"></div></div></div>`;
  }
  function repintar(pageEl) {
    if (!pageEl || !pageEl.dataset.ruta) return;
    const c = PANTALLAS[pageEl.dataset.ruta](JSON.parse(pageEl.dataset.params || '{}'));
    const pc = pageEl.querySelector('.page-content'); const y = pc.scrollTop;
    pc.innerHTML = c.html + '<div style="height:24px"></div>'; pc.scrollTop = y;
    tras(pageEl);
  }
  function tras(pageEl) { if (pageEl.dataset.ruta === 'calendario') montarCalendario(pageEl); }
  const vistas = () => [...document.querySelectorAll('.view')].map((v) => v.f7View).filter(Boolean);
  const paginaActual = () => app.views.current && app.views.current.router.currentPageEl;
  function refrescar() { for (const v of vistas()) repintar(v.router.currentPageEl); }
  function navegar(url, opts) { app.views.current.router.navigate(url, opts); }
  let toastActual = null;
  function aviso(texto) { if (toastActual) toastActual.close(); toastActual = app.toast.create({ text: texto, position: 'top', closeTimeout: 2600 }); toastActual.open(); }

  const ruta = (path, nombre) => ({ path, async({ to, resolve }) { resolve({ content: construir(nombre, to.params) }); } });
  const app = new Framework7({
    el: '#app', name: 'Entrenador', theme: 'ios', darkMode: 'auto',
    colors: { primary: '#007aff', rojo: HEX.rojo, azul: HEX.azul, amarillo: HEX.amarillo, verde: HEX.verde, grafito: HEX.grafito, cobre: HEX.cobre },
    view: { browserHistory: false, iosSwipeBack: true },
    routes: [
      ruta('/', 'inicio'), ruta('/calendario/', 'calendario'), ruta('/progreso/', 'progreso'), ruta('/musculos/', 'musculos'),
      ruta('/ajustes/', 'ajustes'), ruta('/dia/:id/', 'dia'), ruta('/ej/:clave/:dia/:idx/', 'ej'), ruta('/sesion/', 'sesion'),
      ruta('/resumen/:id/', 'resumen'), ruta('/sesion-hist/:id/', 'sesion-hist'),
    ],
    on: {
      pageInit(page) { tras(page.el); },
      pageBeforeIn(page) { if (page.el.dataset.visto) repintar(page.el); page.el.dataset.visto = '1'; },
      tabShow() { const p = paginaActual(); if (p) repintar(p); },
    },
  });
  app.views.create('#view-entrenar', { url: '/', main: true });
  app.views.create('#view-calendario', { url: '/calendario/' });
  app.views.create('#view-progreso', { url: '/progreso/' });
  app.views.create('#view-musculos', { url: '/musculos/' });
  app.views.create('#view-ajustes', { url: '/ajustes/' });
  hoja = app.sheet.create({ el: '.sheet-descanso', backdrop: false, swipeToClose: true, closeByOutsideClick: false });
  gauge = app.gauge.create({ el: '.gauge-descanso', type: 'circle', value: 1, size: 120, borderWidth: 10, borderColor: HEX.azul,
    borderBgColor: 'rgba(120,120,128,.2)', valueText: '0:00', valueFontSize: 30, valueFontWeight: 700, valueTextColor: 'var(--f7-text-color)' });

  // ---------------------------------------------------------------- eventos
  document.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-empezar],[data-posponer],[data-descansar],[data-entrenar],[data-diasemana],[data-familia],[data-check],[data-mas],[data-menos],[data-terminar],[data-cancelar],[data-t],[data-bloque],[data-exportar],[data-borrar-todo],[data-borrar-sesion],[data-ir-tab]');
    if (!t) return;
    const ds = t.dataset;
    if (t.tagName === 'A') ev.preventDefault();
    if (ds.irTab) app.tab.show(ds.irTab);
    else if (ds.empezar) empezar(ds.empezar);
    else if (ds.posponer) { posponer(ds.posponer); refrescar(); }
    else if (ds.descansar) { descansar(ds.descansar); refrescar(); }
    else if (ds.entrenar) { entrenarEse(ds.entrenar); refrescar(); }
    else if (ds.diasemana) { alternarDiaSemana(Number(ds.diasemana)); refrescar(); }
    else if (ds.familia) { E.familia = ds.familia; guardar(); refrescar(); aviso(rutina().corto); }
    else if (ds.check) { const [i, j] = ds.check.split(':').map(Number); marcarSerie(i, j, t); }
    else if (ds.mas) { E.activa.ejercicios[+ds.mas].series.push({ peso: '', reps: '', hecho: false }); guardar(); refrescar(); }
    else if (ds.menos) { const s = E.activa.ejercicios[+ds.menos].series; if (s.length > 1 && !s[s.length - 1].hecho) s.pop(); guardar(); refrescar(); }
    else if ('terminar' in ds) terminar();
    else if ('cancelar' in ds) app.dialog.confirm('No se guardará nada de este entrenamiento.', 'Descartar entrenamiento', () => {
      E.activa = null; guardar(); pararDescanso(); soltarPantalla(); app.views.current.router.back(); refrescar(); });
    else if (ds.t) { if (ds.t === 'x') pararDescanso(); else { tFin += Number(ds.t) * 1000; tTotal = Math.max(tTotal + Number(ds.t), 1); pintarDescanso(); } }
    else if ('bloque' in ds) { E.inicioBloque = ahoraISO(); E.semanaManual = null; guardar(); aviso('Bloque nuevo: semana 1'); refrescar(); }
    else if ('exportar' in ds) exportar();
    else if ('borrarTodo' in ds) app.dialog.confirm('Se borran el historial y los ajustes. No se puede deshacer.', 'Borrar todos los datos', () => {
      localStorage.removeItem(CLAVE); E = cargar(); guardar(); refrescar(); aviso('Datos borrados'); });
    else if (ds.borrarSesion) app.dialog.confirm('Se borra del historial.', 'Borrar entrenamiento', () => {
      E.historial = E.historial.filter((s) => s.id !== ds.borrarSesion); guardar(); app.views.current.router.back(); refrescar(); });
  });
  document.addEventListener('input', (ev) => {
    const t = ev.target;
    if (t.dataset.k && E.activa) { E.activa.ejercicios[+t.dataset.i].series[+t.dataset.j][t.dataset.k] = t.value.trim(); guardar(); }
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
