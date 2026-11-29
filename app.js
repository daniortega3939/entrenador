/* Entrenador: web app de rutinas. Sin dependencias. Los datos del usuario se guardan en localStorage. */
(() => {
  'use strict';
  const D = window.DATOS;
  const CLAVE = 'entrenador.v1';
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (v) => { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) ? n : null; };
  const fmt = (n) => (n == null ? '' : (Math.round(n * 100) / 100).toString().replace('.', ','));
  const hoyISO = () => new Date().toISOString();
  const fechaCorta = (iso) => new Date(iso).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });

  // ---------------------------------------------------------------- estado
  let E = cargar();
  function cargar() {
    try {
      const e = JSON.parse(localStorage.getItem(CLAVE));
      if (e && e.historial) return e;
    } catch (_) { /* nada */ }
    return { rutinaId: D.rutinas[0].id, historial: [], activa: null, inicioBloque: null, semanaManual: null, sonido: true };
  }
  function guardar() { localStorage.setItem(CLAVE, JSON.stringify(E)); }

  const rutina = (id = E.rutinaId) => D.rutinas.find((r) => r.id === id) || D.rutinas[0];
  const buscarDia = (diaId) => { for (const r of D.rutinas) for (const d of r.dias) if (d.id === diaId) return { r, d }; return null; };
  const diaNum = (r, d) => r.dias.indexOf(d) + 1;

  // ---------------------------------------------------------------- utilidades de entrenamiento
  function descansoSeg(txt) {
    const t = String(txt || '').toLowerCase();
    const ns = (t.match(/\d+(?:[.,]\d+)?/g) || []).map(num);
    if (!ns.length) return 90;
    const m = ns.length > 1 ? (ns[0] + ns[1]) / 2 : ns[0];
    return Math.round(t.includes('min') ? m * 60 : m);
  }
  function repsTope(txt) {
    const ns = (String(txt).match(/\d+/g) || []).map(Number);
    return ns.length ? Math.max(...ns) : null;
  }
  const esTiempo = (txt) => /\bs\b|seg/.test(String(txt).toLowerCase());
  const e1rm = (p, r) => (p && r ? p * (1 + r / 30) : 0);

  function semanaBloque() {
    if (E.semanaManual) return E.semanaManual;
    if (!E.inicioBloque) return 1;
    const dias = Math.floor((Date.now() - new Date(E.inicioBloque).getTime()) / 86400000);
    return (Math.floor(dias / 7) % 5) + 1;
  }
  const INFO_SEMANA = {
    1: 'Semana 1: series indicadas, deja 1 repetición más en reserva de lo que pone el RIR.',
    2: 'Semana 2: series y RIR tal como están.',
    3: 'Semana 3: añade 1 serie en 2 o 3 ejercicios (botón "+ serie").',
    4: 'Semana 4: igual que la 3, con 1 repetición menos en reserva.',
    5: 'Semana 5, descarga: la mitad de series, mismo peso y lejos del fallo (RIR 3-4).',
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
    if (!u) return { texto: 'Primera vez: elige un peso con el que llegues a la parte baja del rango con el RIR indicado.', clase: 'mant', peso: null };
    const hechas = u.ej.series.filter((s) => s.hecho);
    const pesos = hechas.map((s) => num(s.peso)).filter((x) => x != null);
    const peso = pesos.length ? Math.max(...pesos) : null;
    const tope = repsTope(pres.reps);
    if (esTiempo(pres.reps) || peso == null || !tope) return { texto: 'Intenta superar lo de la última vez.', clase: 'mant', peso };
    if (u.sesion.semana === 5) return { texto: `Vienes de la descarga: vuelve a ${fmt(peso)} kg con el RIR normal.`, clase: 'mant', peso };
    const todas = hechas.length >= Math.min(pres.series, 2) && hechas.every((s) => num(s.reps) >= tope && num(s.peso) === peso);
    if (todas) {
      const inc = peso >= 40 ? 2.5 : (peso >= 10 ? 2 : 1);
      return { texto: `Llegaste a ${tope} en todas las series: sube a ${fmt(peso + inc)} kg.`, clase: '', peso: peso + inc };
    }
    return { texto: `Mantén ${fmt(peso)} kg y suma repeticiones hasta llegar a ${tope} en todas.`, clase: 'mant', peso };
  }

  // ---------------------------------------------------------------- interfaz común
  function cabecera(titulo, sub = '', atras = '') {
    $('#cabecera').innerHTML = `${atras ? `<a class="atras" href="${atras}" aria-label="Atrás">‹</a>` : ''}
      <div class="titulos"><h1>${esc(titulo)}</h1>${sub ? `<div class="sub">${esc(sub)}</div>` : ''}</div>`;
  }
  function pestana(nombre) {
    document.querySelectorAll('#pestanas a').forEach((a) => a.classList.toggle('activa', a.dataset.tab === nombre));
  }
  let avisoT;
  function aviso(txt, ms = 2200) {
    const el = $('#aviso'); el.textContent = txt; el.hidden = false;
    clearTimeout(avisoT); avisoT = setTimeout(() => { el.hidden = true; }, ms);
  }
  const chips = (lista, clase) => lista.map((m) => `<span class="chip ${clase}">${esc(D.musculos[m].nombre)}</span>`).join('');
  const resumenDia = (d) => `${d.ejercicios.length} ejercicios, ${d.ejercicios.reduce((a, e) => a + e.series, 0)} series, ${esc(d.duracion)}`;

  // ---------------------------------------------------------------- vistas
  function vistaInicio() {
    cabecera('Entrenar', rutina().subtitulo); pestana('entrenar');
    const r = rutina();
    const seg = D.rutinas.map((x) => `<button data-rutina="${x.id}" class="${x.id === r.id ? 'on' : ''}">${esc(x.corto)}</button>`).join('');
    // siguiente día: el posterior al último hecho de esta rutina
    const hechos = E.historial.filter((s) => s.rutinaId === r.id);
    let sig = r.dias[0];
    if (hechos.length) {
      const ult = buscarDia(hechos[hechos.length - 1].diaId);
      if (ult) sig = r.dias[(r.dias.indexOf(ult.d) + 1) % r.dias.length];
    }
    const sem = semanaBloque();
    let html = `<div class="segmento">${seg}</div>`;
    if (E.activa) {
      const a = buscarDia(E.activa.diaId);
      html += `<div class="tarjeta siguiente"><div class="etiqueta">Entrenamiento en curso</div>
        <h2>${esc(a ? a.d.nombre : '')}</h2><div class="suave">Empezado ${fechaCorta(E.activa.inicio)}</div>
        <div class="fila-btn"><a class="btn prim" href="#/sesion">Continuar</a></div></div>`;
    } else {
      html += `<div class="tarjeta siguiente"><div class="etiqueta">Hoy toca</div>
        <h2>${esc(sig.nombre)}</h2><div class="suave">${esc(sig.enfoque)}</div>
        <div class="suave peq" style="margin-top:4px">${resumenDia(sig)}</div>
        <div class="fila-btn"><button class="btn prim" data-empezar="${sig.id}">Empezar</button>
        <a class="btn sec" href="#/dia/${sig.id}">Ver</a></div></div>`;
    }
    html += `<div class="semana-banda ${sem === 5 ? 'descarga' : ''}"><b>Bloque de 5 semanas</b><br>${esc(INFO_SEMANA[sem])}</div>`;
    html += `<div class="titulo-seccion">Días de la rutina</div>`;
    html += r.dias.map((d, i) => {
      const ult = [...E.historial].reverse().find((s) => s.diaId === d.id);
      return `<a class="tarjeta dia" href="#/dia/${d.id}"><div class="num">${i + 1}</div>
        <div class="info"><h3>${esc(d.nombre.replace(/^Día \d+:\s*/, ''))}</h3>
        <div class="suave peq">${resumenDia(d)}</div>
        ${ult ? `<div class="suave peq">Último: ${fechaCorta(ult.fin)}</div>` : ''}</div><div class="chevron">›</div></a>`;
    }).join('');
    html += `<div class="titulo-seccion">Semana tipo</div><div class="tarjeta">${r.semana.map((s) => `<div class="peq" style="padding:3px 0">${esc(s)}</div>`).join('')}</div>`;
    html += `<div class="titulo-seccion">Por qué está montada así</div><div class="tarjeta"><ul class="claves">${r.criterios.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>`;
    return html;
  }

  function vistaDia(diaId) {
    const b = buscarDia(diaId); if (!b) return vistaInicio();
    const { r, d } = b;
    cabecera(d.nombre, d.enfoque, '#/'); pestana('entrenar');
    const prin = Object.entries(d.principales).sort((a, b) => b[1] - a[1]);
    let html = `<div class="tarjeta"><div class="mapas"><img src="${d.mapas.front}" alt="Vista frontal"><img src="${d.mapas.back}" alt="Vista posterior"></div>
      <div class="titulo-seccion" style="margin-top:10px">Músculos principales</div>
      <div>${prin.map(([m, s]) => `<span class="chip p">${esc(D.musculos[m].nombre)} ${s} series</span>`).join('')}</div>
      <div class="titulo-seccion" style="margin-top:6px">Trabajan también</div><div>${chips(Object.keys(d.secundarios), 's') || '<span class="suave">Ninguno</span>'}</div>
      <p class="suave peq" style="margin-top:8px">${resumenDia(d)}</p></div>`;
    html += E.activa ? `<a class="btn sec" href="#/sesion">Tienes un entrenamiento en curso</a>`
      : `<button class="btn prim" data-empezar="${d.id}">Empezar entrenamiento</button>`;
    html += `<div class="titulo-seccion">Ejercicios</div><div class="tarjeta">`;
    html += d.ejercicios.map((e, i) => {
      const ej = D.ejercicios[e.ej];
      return `<a class="ej-lista" href="#/ej/${e.ej}/${d.id}/${i}"><img src="${ej.imgs[1] || ej.imgs[0]}" alt="" loading="lazy">
        <div class="info"><h4>${i + 1}. ${esc(ej.nombre)}${e.superserie ? `<span class="ss">SS ${esc(e.superserie)}</span>` : ''}</h4>
        <div class="suave peq">${e.series} x ${esc(e.reps)}, RIR ${esc(e.rir)}, descanso ${esc(e.descanso)}</div></div><div class="chevron">›</div></a>`;
    }).join('');
    html += `</div><p class="suave peq" style="padding:0 4px">Calentamiento: 5 min de cardio suave y 2-3 series de aproximación en el primer ejercicio (50 % x 10, 70 % x 5, 85 % x 2).</p>`;
    return html;
  }

  function fichaEjercicio(clave, pres) {
    const ej = D.ejercicios[clave];
    let html = `<div class="tarjeta"><div class="dibujos">${ej.imgs.map((s, i) => `<figure><img class="dibujo" src="${s}" alt=""><figcaption>${i ? 'Final' : 'Inicio'}</figcaption></figure>`).join('')}</div>
      ${ej.nota_img ? `<p class="suave peq" style="margin-top:6px"><i>${esc(ej.nota_img)}</i></p>` : ''}
      <p class="suave peq" style="margin-top:8px">${esc(ej.equipo)}</p>`;
    if (pres) {
      html += `<div class="pres"><div>Series<b>${pres.series}</b></div><div>Reps<b>${esc(pres.reps)}</b></div><div>RIR<b>${esc(pres.rir)}</b></div>
        <div>Descanso<b>${esc(pres.descanso)}</b></div><div>Tempo<b>${esc(pres.tempo)}</b></div></div>`;
    }
    html += `<div>${chips(ej.principal, 'p')}${chips(ej.secundario, 's')}</div>
      <ul class="claves">${ej.claves.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      ${pres && pres.nota ? `<div class="nota">${esc(pres.nota)}</div>` : ''}</div>`;
    return html;
  }

  function vistaEjercicio(clave, diaId, idx) {
    const ej = D.ejercicios[clave]; if (!ej) return vistaInicio();
    const b = diaId ? buscarDia(diaId) : null;
    const pres = b ? b.d.ejercicios[Number(idx)] : null;
    cabecera(ej.nombre, b ? b.d.nombre : '', b ? `#/dia/${diaId}` : '#/historial');
    pestana(b ? 'entrenar' : 'historial');
    let html = fichaEjercicio(clave, pres);
    html += `<div class="titulo-seccion">Tu progreso</div>` + bloqueProgreso(clave);
    return html;
  }

  // ---------------------------------------------------------------- sesión
  function empezar(diaId) {
    const { r, d } = buscarDia(diaId);
    if (!E.inicioBloque) E.inicioBloque = hoyISO();
    const sem = semanaBloque();
    E.activa = {
      id: 's' + Date.now(), rutinaId: r.id, diaId, inicio: hoyISO(), semana: sem,
      ejercicios: d.ejercicios.map((e) => {
        const n = sem === 5 ? Math.max(1, Math.ceil(e.series / 2)) : e.series;
        return { ej: e.ej, series: Array.from({ length: n }, () => ({ peso: '', reps: '', hecho: false })) };
      }),
    };
    guardar(); pedirPantallaEncendida(); location.hash = '#/sesion';
  }

  function vistaSesion() {
    const a = E.activa; if (!a) { location.hash = '#/'; return ''; }
    const { d } = buscarDia(a.diaId);
    cabecera(d.nombre, `Semana ${a.semana} del bloque`, '#/'); pestana('entrenar');
    const total = a.ejercicios.reduce((s, x) => s + x.series.length, 0);
    const hechas = a.ejercicios.reduce((s, x) => s + x.series.filter((z) => z.hecho).length, 0);
    let html = `<div class="semana-banda ${a.semana === 5 ? 'descarga' : ''}">${esc(INFO_SEMANA[a.semana])}<br><b>${hechas} de ${total} series hechas</b></div>`;
    a.ejercicios.forEach((x, i) => {
      const pres = d.ejercicios[i];
      const ej = D.ejercicios[x.ej];
      const sug = sugerencia(pres, x.ej);
      const u = ultimaVez(x.ej, a.id);
      const ultTxt = u ? `Última vez (${fechaCorta(u.sesion.fin)}): ` + u.ej.series.filter((s) => s.hecho).map((s) => `${fmt(num(s.peso)) || '-'} x ${s.reps}`).join(', ') : '';
      const ult = u ? u.ej.series.filter((s) => s.hecho) : [];
      const tiempo = esTiempo(pres.reps);
      const completo = x.series.every((s) => s.hecho);
      html += `<div class="tarjeta ses-ej ${completo ? 'hecho' : ''}" id="ej${i}">
        <a class="cab" href="#/ej/${x.ej}/${d.id}/${i}"><img src="${ej.imgs[1] || ej.imgs[0]}" alt="">
          <div style="flex:1;min-width:0"><h3>${i + 1}. ${esc(ej.nombre)}${pres.superserie ? `<span class="ss">SS ${esc(pres.superserie)}</span>` : ''}</h3>
          <div class="suave peq">${pres.series} x ${esc(pres.reps)}, RIR ${esc(pres.rir)}, descanso ${esc(pres.descanso)}, tempo ${esc(pres.tempo)}</div></div><div class="chevron">›</div></a>
        ${ultTxt ? `<div class="ultima">${esc(ultTxt)}</div>` : ''}
        <div class="sugerencia ${sug.clase}">${esc(sug.texto)}</div>
        ${pres.nota ? `<div class="nota">${esc(pres.nota)}</div>` : ''}
        <table class="series"><tr><th></th><th>kg</th><th>${tiempo ? 'seg' : 'reps'}</th><th></th></tr>
        ${x.series.map((s, j) => {
          const previa = j > 0 ? x.series[j - 1] : null; // el peso de la serie anterior de hoy manda
          const phPeso = previa && previa.peso ? fmt(num(previa.peso))
            : (sug.peso != null ? fmt(sug.peso) : (ult[j] ? fmt(num(ult[j].peso)) : ''));
          const phReps = ult[j] ? ult[j].reps : String(repsTope(pres.reps) || '');
          return `<tr class="${s.hecho ? 'ok' : ''}"><td class="n">${j + 1}</td>
            <td><input inputmode="decimal" data-i="${i}" data-j="${j}" data-k="peso" value="${esc(s.peso)}" placeholder="${esc(phPeso)}"></td>
            <td><input inputmode="numeric" data-i="${i}" data-j="${j}" data-k="reps" value="${esc(s.reps)}" placeholder="${esc(phReps)}"></td>
            <td style="width:52px"><button class="check" data-check="${i}:${j}" aria-label="Serie hecha">✓</button></td></tr>`;
        }).join('')}</table>
        <button class="mas-serie" data-mas="${i}">+ serie</button>${x.series.length > 1 ? ` <button class="mas-serie" data-menos="${i}" style="margin-left:14px">- serie</button>` : ''}
      </div>`;
    });
    html += `<button class="btn ok" data-terminar>Terminar entrenamiento</button>
      <button class="btn sec" data-cancelar>Descartar entrenamiento</button>`;
    return html;
  }

  function marcarSerie(i, j) {
    const a = E.activa; const s = a.ejercicios[i].series[j];
    const fila = document.querySelector(`[data-check="${i}:${j}"]`).closest('tr');
    if (s.hecho) { s.hecho = false; guardar(); render(); return; }
    // si no ha escrito nada, usar lo sugerido (placeholder)
    const ip = fila.querySelector('[data-k="peso"]'); const ir = fila.querySelector('[data-k="reps"]');
    if (!s.peso && ip.placeholder) s.peso = ip.placeholder;
    if (!s.reps && ir.placeholder) s.reps = ir.placeholder;
    if (!s.reps) { aviso('Apunta las repeticiones'); ir.focus(); return; }
    s.hecho = true; guardar();
    const { d } = buscarDia(a.diaId); const pres = d.ejercicios[i]; const sigPres = d.ejercicios[i + 1];
    const enSuperserie = pres.superserie && sigPres && sigPres.superserie === pres.superserie;
    if (enSuperserie) aviso(`Superserie: pasa a ${D.ejercicios[sigPres.ej].nombre}`);
    else iniciarDescanso(descansoSeg(pres.descanso), D.ejercicios[pres.ej].nombre);
    render();
    const quedan = a.ejercicios[i].series.some((z) => !z.hecho);
    if (!quedan && !enSuperserie) { const sig = document.getElementById('ej' + (i + 1)); if (sig) setTimeout(() => sig.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150); }
  }

  function terminar() {
    const a = E.activa; if (!a) return;
    const hechas = a.ejercicios.reduce((s, x) => s + x.series.filter((z) => z.hecho).length, 0);
    if (!hechas) { aviso('No has marcado ninguna serie'); return; }
    a.fin = hoyISO();
    a.ejercicios = a.ejercicios.map((x) => ({ ej: x.ej, series: x.series.filter((s) => s.hecho) })).filter((x) => x.series.length);
    // récords
    const records = [];
    for (const x of a.ejercicios) {
      const mejor = Math.max(...x.series.map((s) => e1rm(num(s.peso), num(s.reps))));
      let previo = 0;
      for (const s of E.historial) for (const y of s.ejercicios) if (y.ej === x.ej) for (const z of y.series) previo = Math.max(previo, e1rm(num(z.peso), num(z.reps)));
      if (mejor > 0 && previo > 0 && mejor > previo + 0.01) records.push(D.ejercicios[x.ej].nombre);
    }
    a.records = records;
    E.historial.push(a); E.activa = null; guardar(); pararDescanso(); soltarPantalla();
    location.hash = '#/resumen/' + a.id;
  }

  function vistaResumen(id) {
    const s = E.historial.find((x) => x.id === id); if (!s) return vistaInicio();
    const b = buscarDia(s.diaId);
    cabecera('Entrenamiento terminado', b ? b.d.nombre : '', '#/'); pestana('entrenar');
    const min = Math.round((new Date(s.fin) - new Date(s.inicio)) / 60000);
    const series = s.ejercicios.reduce((a, x) => a + x.series.length, 0);
    const kg = s.ejercicios.reduce((a, x) => a + x.series.reduce((b2, z) => b2 + (num(z.peso) || 0) * (num(z.reps) || 0), 0), 0);
    let html = `<div class="tarjeta"><div class="stat"><div><b>${min}</b>minutos</div><div><b>${series}</b>series</div><div><b>${Math.round(kg).toLocaleString('es-ES')}</b>kg movidos</div></div>
      ${s.records && s.records.length ? `<p class="record" style="margin-top:12px">Récord personal en: ${s.records.map(esc).join(', ')}</p>` : ''}</div>`;
    html += detalleSesion(s);
    html += `<a class="btn prim" href="#/">Volver al inicio</a>`;
    return html;
  }

  function detalleSesion(s) {
    return `<div class="tarjeta">${s.ejercicios.map((x) => `<div class="hist-fila"><span>${esc(D.ejercicios[x.ej] ? D.ejercicios[x.ej].nombre : x.ej)}</span>
      <span class="suave">${x.series.map((z) => `${fmt(num(z.peso)) || '-'}x${esc(z.reps)}`).join('  ')}</span></div>`).join('')}</div>`;
  }

  // ---------------------------------------------------------------- temporizador de descanso
  let tFin = 0, tTotal = 0, tNombre = '', tIntervalo = null, audio = null, avisado = false;
  function iniciarDescanso(seg, nombre) {
    tTotal = seg; tFin = Date.now() + seg * 1000; tNombre = nombre; avisado = false;
    prepararAudio();
    clearInterval(tIntervalo); tIntervalo = setInterval(pintarDescanso, 250); pintarDescanso();
  }
  function pararDescanso() { clearInterval(tIntervalo); tIntervalo = null; $('#temporizador').hidden = true; }
  function pintarDescanso() {
    const el = $('#temporizador');
    const rest = Math.ceil((tFin - Date.now()) / 1000);
    const fin = rest <= 0;
    if (fin && !avisado) { avisado = true; pitido(); if (navigator.vibrate) navigator.vibrate([300, 150, 300]); }
    if (rest < -60) { pararDescanso(); return; }
    const r = Math.max(rest, 0);
    const mm = Math.floor(r / 60), ss = String(r % 60).padStart(2, '0');
    el.className = fin ? 'fin' : '';
    el.innerHTML = `<div class="t">${fin ? '¡Ya!' : `${mm}:${ss}`}</div>
      <div class="lbl">${fin ? 'Siguiente serie' : 'Descanso'}<br>${esc(tNombre)}</div>
      ${fin ? '' : '<button data-t="-15">-15</button><button data-t="15">+15</button>'}<button data-t="x">${fin ? 'OK' : 'Saltar'}</button>
      <div class="barra"><i style="width:${fin ? 100 : (1 - r / tTotal) * 100}%"></i></div>`;
    el.hidden = false;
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

  // mantener la pantalla encendida durante el entrenamiento
  let bloqueo = null;
  async function pedirPantallaEncendida() {
    try { if ('wakeLock' in navigator && E.activa) bloqueo = await navigator.wakeLock.request('screen'); } catch (_) { /* no soportado */ }
  }
  function soltarPantalla() { try { bloqueo && bloqueo.release(); } catch (_) { /* nada */ } bloqueo = null; }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { pedirPantallaEncendida(); if (tIntervalo) pintarDescanso(); } });

  // ---------------------------------------------------------------- progreso
  function seriesDe(clave) {
    const out = [];
    for (const s of E.historial) {
      const x = s.ejercicios.find((y) => y.ej === clave);
      if (!x) continue;
      const mejor = x.series.reduce((m, z) => (e1rm(num(z.peso), num(z.reps)) > e1rm(num(m.peso), num(m.reps)) ? z : m), x.series[0]);
      out.push({ fecha: s.fin, mejor, e1rm: e1rm(num(mejor.peso), num(mejor.reps)), series: x.series });
    }
    return out;
  }

  function grafica(puntos) {
    if (puntos.length < 2) return '';
    const W = 320, H = 150, P = 26;
    const ys = puntos.map((p) => p.y); const min = Math.min(...ys), max = Math.max(...ys); const rango = max - min || 1;
    const X = (i) => P + (i / (puntos.length - 1)) * (W - P - 8);
    const Y = (v) => H - 20 - ((v - min) / rango) * (H - 40);
    const path = puntos.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(p.y).toFixed(1)}`).join(' ');
    return `<svg class="grafica" viewBox="0 0 ${W} ${H}">
      <text x="2" y="${Y(max) + 4}" font-size="10" fill="currentColor" opacity=".6">${Math.round(max)}</text>
      <text x="2" y="${Y(min) + 4}" font-size="10" fill="currentColor" opacity=".6">${Math.round(min)}</text>
      <path d="${path}" fill="none" stroke="#e03131" stroke-width="2.5" stroke-linejoin="round"/>
      ${puntos.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.y)}" r="3.5" fill="#e03131"/>`).join('')}
      <text x="${P}" y="${H - 4}" font-size="10" fill="currentColor" opacity=".6">${esc(puntos[0].et)}</text>
      <text x="${W - 8}" y="${H - 4}" font-size="10" fill="currentColor" opacity=".6" text-anchor="end">${esc(puntos[puntos.length - 1].et)}</text></svg>`;
  }

  function bloqueProgreso(clave) {
    const datos = seriesDe(clave);
    if (!datos.length) return '<div class="tarjeta vacio">Aún no hay registros de este ejercicio.</div>';
    const pts = datos.map((d) => ({ y: d.e1rm, et: new Date(d.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) }));
    const mejor = Math.max(...datos.map((d) => d.e1rm));
    return `<div class="tarjeta"><div class="stat"><div><b>${datos.length}</b>sesiones</div>
      <div><b>${fmt(num(datos[datos.length - 1].mejor.peso)) || '-'}</b>kg último</div><div><b>${Math.round(mejor)}</b>1RM estimado</div></div>
      ${grafica(pts)}<p class="suave peq">La línea es el 1RM estimado (fórmula de Epley) de tu mejor serie de cada día.</p>
      ${datos.slice(-6).reverse().map((d) => `<div class="hist-fila"><span>${fechaCorta(d.fecha)}</span><span class="suave">${d.series.map((z) => `${fmt(num(z.peso)) || '-'}x${esc(z.reps)}`).join('  ')}</span></div>`).join('')}</div>`;
  }

  let ejProgreso = '';
  function vistaHistorial() {
    cabecera('Progreso'); pestana('historial');
    if (!E.historial.length) return '<div class="tarjeta vacio">Cuando termines tu primer entrenamiento verás aquí el historial y tu evolución en cada ejercicio.</div>';
    const usados = [...new Set(E.historial.flatMap((s) => s.ejercicios.map((x) => x.ej)))].filter((k) => D.ejercicios[k]);
    if (!usados.includes(ejProgreso)) ejProgreso = usados[0];
    const semana = E.historial.filter((s) => Date.now() - new Date(s.fin) < 7 * 86400000).length;
    let html = `<div class="tarjeta"><div class="stat"><div><b>${E.historial.length}</b>entrenos</div><div><b>${semana}</b>últimos 7 días</div><div><b>${semanaBloque()}</b>semana bloque</div></div></div>`;
    html += `<div class="titulo-seccion">Evolución por ejercicio</div>
      <select id="sel-ej">${usados.map((k) => `<option value="${k}" ${k === ejProgreso ? 'selected' : ''}>${esc(D.ejercicios[k].nombre)}</option>`).join('')}</select>
      <div style="height:10px"></div>${bloqueProgreso(ejProgreso)}`;
    html += `<div class="titulo-seccion">Entrenamientos</div><div class="tarjeta">`;
    html += [...E.historial].reverse().map((s) => {
      const b = buscarDia(s.diaId);
      const series = s.ejercicios.reduce((a, x) => a + x.series.length, 0);
      return `<a class="hist-fila" href="#/sesion-hist/${s.id}"><span><b>${esc(b ? b.d.nombre : s.diaId)}</b><br><span class="suave peq">${fechaCorta(s.fin)}</span></span>
        <span class="suave">${series} series ›</span></a>`;
    }).join('');
    return html + '</div>';
  }

  function vistaSesionHist(id) {
    const s = E.historial.find((x) => x.id === id); if (!s) return vistaHistorial();
    const b = buscarDia(s.diaId);
    cabecera(b ? b.d.nombre : 'Entrenamiento', fechaCorta(s.fin), '#/historial'); pestana('historial');
    return detalleSesion(s) + `<button class="btn sec" data-borrar-sesion="${s.id}">Borrar este entrenamiento</button>`;
  }

  // ---------------------------------------------------------------- músculos
  function vistaMusculos() {
    cabecera('Músculos'); pestana('musculos');
    const r = rutina();
    let html = '';
    for (const a of D.anatomia) {
      html += `<div class="titulo-seccion">${a.vista === 'front' ? 'Vista frontal' : 'Vista posterior'}</div>
        <div class="tarjeta anat"><img src="${a.img}" alt="">${a.musculos.map((m) => {
          const x = D.musculos[m];
          return `<div class="m-fila"><span class="punto" style="background:${x.color}"></span><div><b>${esc(x.nombre)}</b> <span class="suave peq">${esc(x.tecnico)}</span>
            <div class="peq">${esc(x.funcion)}</div></div></div>`;
        }).join('')}</div>`;
    }
    html += `<div class="titulo-seccion">Series semanales de tu rutina</div><div class="tarjeta">`;
    const MAX = 26;
    for (const [g, [mev, lo, hi]] of Object.entries(D.objetivos)) {
      const v = r.volumen[g] || 0; if (!v) continue;
      html += `<div class="vol-fila"><b class="peq">${esc(g)}</b><span class="peq" style="text-align:right">${fmt(v)}</span>
        <div class="vol-barra"><div class="rango" style="left:${lo / MAX * 100}%;width:${(hi - lo) / MAX * 100}%"></div><div class="valor" style="width:${Math.min(v, MAX) / MAX * 100}%"></div></div></div>`;
    }
    return html + `<p class="suave peq" style="margin-top:8px">Franja verde: rango óptimo orientativo. Cuenta 1 serie si el músculo es principal y 0,5 si es secundario.</p></div>`;
  }

  // ---------------------------------------------------------------- ajustes
  function vistaAjustes() {
    cabecera('Ajustes'); pestana('ajustes');
    const sem = semanaBloque();
    return `<div class="tarjeta">
      <div class="ajuste"><div><b>Rutina</b><div class="suave peq">${esc(rutina().subtitulo)}</div></div></div>
      <div class="segmento" style="margin:8px 0 4px">${D.rutinas.map((x) => `<button data-rutina="${x.id}" class="${x.id === E.rutinaId ? 'on' : ''}">${esc(x.corto)}</button>`).join('')}</div>
      <div class="ajuste"><div><b>Semana del bloque</b><div class="suave peq">${E.semanaManual ? 'Fijada a mano' : 'Automática desde el primer entreno'}</div></div>
        <select id="sel-sem" style="width:110px"><option value="0">Auto (${sem})</option>${[1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${E.semanaManual === n ? 'selected' : ''}>${n}${n === 5 ? ' desc.' : ''}</option>`).join('')}</select></div>
      <div class="ajuste"><div><b>Empezar bloque nuevo hoy</b><div class="suave peq">Pone la semana 1 a partir de hoy</div></div><button class="btn sec" style="width:auto;padding:9px 14px" data-bloque>Reiniciar</button></div>
      <div class="ajuste"><div><b>Pitido al acabar el descanso</b></div><button class="btn ${E.sonido ? 'ok' : 'sec'}" style="width:auto;padding:9px 14px" data-sonido>${E.sonido ? 'Sí' : 'No'}</button></div>
    </div>
    <div class="titulo-seccion">Copia de seguridad</div>
    <div class="tarjeta"><p class="suave peq">Tus registros se guardan solo en este iPhone. Si borras los datos de Safari o la app, se pierden: exporta una copia de vez en cuando.</p>
      <div class="fila-btn"><button class="btn sec" data-exportar>Exportar</button><label class="btn sec">Importar<input type="file" accept="application/json,.json" id="importar" hidden></label></div>
      <button class="btn sec" style="margin-top:8px;color:var(--acento)" data-borrar-todo>Borrar todos los datos</button></div>
    <p class="suave peq" style="padding:6px 4px;line-height:1.5">Dibujos: Everkinetic (CC BY-SA 4.0). Láminas musculares: Wikimedia Commons vía wger (CC BY-SA).
      Criterios: skill hypertrophy-training (disco-trooper/skills). Orientativo: no sustituye a un profesional si tienes lesiones.</p>`;
  }

  // ---------------------------------------------------------------- router
  function render() {
    const h = location.hash.replace(/^#\/?/, '').split('/');
    let html;
    switch (h[0]) {
      case 'dia': html = vistaDia(h[1]); break;
      case 'ej': html = vistaEjercicio(h[1], h[2], h[3]); break;
      case 'sesion': html = vistaSesion(); break;
      case 'resumen': html = vistaResumen(h[1]); break;
      case 'historial': html = vistaHistorial(); break;
      case 'sesion-hist': html = vistaSesionHist(h[1]); break;
      case 'musculos': html = vistaMusculos(); break;
      case 'ajustes': html = vistaAjustes(); break;
      default: html = vistaInicio();
    }
    const scroll = window.scrollY;
    $('#vista').innerHTML = html;
    return scroll;
  }
  let ultimaRuta = '';
  window.addEventListener('hashchange', () => { render(); if (location.hash !== ultimaRuta) window.scrollTo(0, 0); ultimaRuta = location.hash; });

  // ---------------------------------------------------------------- eventos
  document.addEventListener('click', (ev) => {
    const t = ev.target.closest('button, [data-t]'); if (!t) return;
    const ds = t.dataset;
    if (ds.rutina) { E.rutinaId = ds.rutina; guardar(); render(); }
    else if (ds.empezar) empezar(ds.empezar);
    else if (ds.check) { const [i, j] = ds.check.split(':').map(Number); const y = window.scrollY; marcarSerie(i, j); if (!E.activa.ejercicios[i].series.every((z) => z.hecho)) window.scrollTo(0, y); }
    else if (ds.mas) { const s = E.activa.ejercicios[+ds.mas].series; s.push({ peso: '', reps: '', hecho: false }); guardar(); const y = window.scrollY; render(); window.scrollTo(0, y); }
    else if (ds.menos) { const s = E.activa.ejercicios[+ds.menos].series; if (s.length > 1 && !s[s.length - 1].hecho) s.pop(); guardar(); const y = window.scrollY; render(); window.scrollTo(0, y); }
    else if ('terminar' in ds) terminar();
    else if ('cancelar' in ds) { if (confirm('¿Descartar este entrenamiento? No se guardará.')) { E.activa = null; guardar(); pararDescanso(); soltarPantalla(); location.hash = '#/'; } }
    else if (ds.t) {
      if (ds.t === 'x') pararDescanso(); else { tFin += Number(ds.t) * 1000; tTotal = Math.max(tTotal + Number(ds.t), 1); pintarDescanso(); }
    }
    else if ('bloque' in ds) { E.inicioBloque = hoyISO(); E.semanaManual = null; guardar(); aviso('Bloque nuevo: semana 1'); render(); }
    else if ('sonido' in ds) { E.sonido = !E.sonido; guardar(); render(); }
    else if ('exportar' in ds) exportar();
    else if ('borrarTodo' in ds) { if (confirm('¿Borrar todo el historial y los ajustes? No se puede deshacer.')) { localStorage.removeItem(CLAVE); E = cargar(); render(); } }
    else if (ds.borrarSesion) { if (confirm('¿Borrar este entrenamiento?')) { E.historial = E.historial.filter((s) => s.id !== ds.borrarSesion); guardar(); location.hash = '#/historial'; } }
  });

  document.addEventListener('input', (ev) => {
    const t = ev.target;
    if (t.dataset.k && E.activa) { E.activa.ejercicios[+t.dataset.i].series[+t.dataset.j][t.dataset.k] = t.value.trim(); guardar(); }
  });
  document.addEventListener('change', (ev) => {
    const t = ev.target;
    if (t.id === 'sel-ej') { ejProgreso = t.value; render(); }
    if (t.id === 'sel-sem') { E.semanaManual = Number(t.value) || null; guardar(); render(); }
    if (t.id === 'importar' && t.files[0]) importar(t.files[0]);
  });

  function exportar() {
    const blob = new Blob([JSON.stringify(E, null, 1)], { type: 'application/json' });
    const nombre = `entrenador_copia_${new Date().toISOString().slice(0, 10)}.json`;
    const file = new File([blob], nombre, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: 'Copia de Entrenador' }).catch(() => {});
      return;
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function importar(f) {
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const e = JSON.parse(rd.result);
        if (!e || !Array.isArray(e.historial)) throw new Error('formato');
        if (!confirm(`La copia tiene ${e.historial.length} entrenamientos. ¿Sustituir los datos actuales?`)) return;
        E = e; guardar(); aviso('Copia importada'); render();
      } catch (_) { aviso('Ese archivo no es una copia válida'); }
    };
    rd.readAsText(f);
  }

  if (E.activa) pedirPantallaEncendida();
  render(); ultimaRuta = location.hash;
})();
