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

  // iconos
  const I = {
    atras: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    flecha: '<svg class="flecha" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    subir: '<svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
    igual: '<svg viewBox="0 0 24 24"><path d="M5 9h14M5 15h14"/></svg>',
    estrella: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z"/></svg>',
  };
  const COLORES = ['rojo', 'azul', 'amarillo', 'verde'];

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
  const colorDia = (diaId) => { const b = buscarDia(diaId); return b ? COLORES[b.r.dias.indexOf(b.d) % 4] : 'rojo'; };
  const usarColor = (c) => {
    const st = document.documentElement.style;
    st.setProperty('--dia', `var(--${c})`);
    st.setProperty('--dia-texto', c === 'amarillo' ? '#2b2100' : '#fff'); // el amarillo necesita texto oscuro
  };
  const nombreCorto = (d) => d.nombre.replace(/^Día \d+:\s*/, '');
  const numDia = (d) => (d.nombre.match(/^Día (\d+)/) || [])[1] || '';
  const disco = (diaId, t) => { const c = colorDia(diaId); const b = buscarDia(diaId);
    return `<span class="disco ${c}" style="--c:var(--${c});${t ? `--t:${t}px` : ''}">${b ? numDia(b.d) : ''}</span>`; };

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
  const series = (d) => d.ejercicios.reduce((a, e) => a + e.series, 0);

  function semanaBloque() {
    if (E.semanaManual) return E.semanaManual;
    if (!E.inicioBloque) return 1;
    const dias = Math.floor((Date.now() - new Date(E.inicioBloque).getTime()) / 86400000);
    return (Math.floor(dias / 7) % 5) + 1;
  }
  const INFO_SEMANA = {
    1: 'Series indicadas, dejando 1 repetición más en reserva de lo que marca el RIR.',
    2: 'Series y RIR tal como están.',
    3: 'Añade 1 serie en 2 o 3 ejercicios con el botón "Añadir serie".',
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

  function siguienteDia(r) {
    const hechos = E.historial.filter((s) => s.rutinaId === r.id);
    if (!hechos.length) return r.dias[0];
    const ult = buscarDia(hechos[hechos.length - 1].diaId);
    return ult ? r.dias[(r.dias.indexOf(ult.d) + 1) % r.dias.length] : r.dias[0];
  }

  // ---------------------------------------------------------------- interfaz común
  function cabecera(titulo, sub = '', atras = '') {
    $('#cabecera').innerHTML = `${atras ? `<a class="atras" href="${atras}" aria-label="Atrás">${I.atras}</a>` : ''}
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
  const chip = (m, s, extra = '') => `<span class="chip ${s ? 's' : ''}"><i></i>${esc(D.musculos[m].nombre)}${extra}</span>`;

  // ---------------------------------------------------------------- inicio
  function semanaActual() {
    const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    const lunes = new Date(hoy); lunes.setDate(hoy.getDate() - ((hoy.getDay() + 6) % 7));
    const letras = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
    return letras.map((l, i) => {
      const dia = new Date(lunes); dia.setDate(lunes.getDate() + i);
      const s = E.historial.find((x) => { const f = new Date(x.fin); f.setHours(0, 0, 0, 0); return f.getTime() === dia.getTime(); });
      const c = s ? colorDia(s.diaId) : '';
      const b = s && buscarDia(s.diaId);
      return `<div class="${s ? 'hecho' : ''} ${dia.getTime() === hoy.getTime() ? 'hoy' : ''}" style="${c ? `--c:var(--${c})` : ''}">${l}<span>${b ? numDia(b.d) : ''}</span></div>`;
    }).join('');
  }

  function vistaInicio() {
    const r = rutina();
    const sig = siguienteDia(r);
    usarColor(colorDia(sig.id));
    cabecera('Entrenar', r.subtitulo); pestana('entrenar');
    const sem = semanaBloque();
    let html = '';
    if (E.activa) {
      const a = buscarDia(E.activa.diaId);
      const hechas = E.activa.ejercicios.reduce((s, x) => s + x.series.filter((z) => z.hecho).length, 0);
      html += `<a class="en-curso" href="#/sesion">${disco(E.activa.diaId, 44)}<div class="cuerpo"><b>${esc(a ? nombreCorto(a.d) : '')} en curso</b>
        <div class="peq" style="opacity:.75">${hechas} series hechas. Toca para seguir.</div></div>${I.flecha}</a>`;
    }
    html += `<section class="heroe">
      <div class="linea1">${disco(sig.id, 64)}<div><div class="cuando">${E.activa ? 'Después toca' : 'Hoy toca'}</div><h2>${esc(nombreCorto(sig))}</h2></div></div>
      <p>${esc(sig.enfoque)}</p>
      <div class="datos"><div><b>${sig.ejercicios.length}</b>ejercicios</div><div><b>${series(sig)}</b>series</div><div><b>${esc(sig.duracion.replace(' min', ''))}</b>minutos</div></div>
      ${E.activa ? '' : `<button class="boton principal" data-empezar="${sig.id}">Empezar ${esc(nombreCorto(sig).toLowerCase())}</button>`}
      <a class="boton secundario" href="#/dia/${sig.id}" style="margin-top:10px">Ver ejercicios</a>
    </section>`;
    html += `<div class="subtitulo">Esta semana</div><div class="bloque relleno"><div class="semana">${semanaActual()}</div></div>`;
    html += `<div class="subtitulo">Bloque de 5 semanas</div><div class="bloque relleno">
      <div class="cond" style="font-size:22px;font-weight:700">Semana ${sem}${sem === 5 ? ', descarga' : ''}</div>
      <div class="bloque-meso">${[1, 2, 3, 4, 5].map((n) => `<i class="${n < sem ? 'pasada' : ''} ${n === sem ? 'actual' : ''} ${n === 5 ? 'descarga' : ''}"></i>`).join('')}</div>
      <div class="peq suave">${esc(INFO_SEMANA[sem])}</div></div>`;
    html += `<div class="subtitulo">Todos los días</div><div class="bloque">`;
    html += r.dias.map((d) => {
      const ult = [...E.historial].reverse().find((s) => s.diaId === d.id);
      return `<a class="fila" href="#/dia/${d.id}">${disco(d.id, 44)}<div class="cuerpo"><h3>${esc(nombreCorto(d))}</h3>
        <div class="det">${ult ? `Último: ${fechaCorta(ult.fin)}` : `${d.ejercicios.length} ejercicios, ${series(d)} series`}</div></div>${I.flecha}</a>`;
    }).join('');
    html += `</div>`;
    return html;
  }

  // ---------------------------------------------------------------- día
  function vistaDia(diaId) {
    const b = buscarDia(diaId); if (!b) return vistaInicio();
    const { d } = b;
    usarColor(colorDia(diaId));
    cabecera(nombreCorto(d), `Día ${numDia(d)}, ${d.duracion}`, '#/'); pestana('entrenar');
    const prin = Object.entries(d.principales).sort((x, y) => y[1] - x[1]);
    let html = `<div class="bloque relleno" style="padding-top:6px">
      <div class="mapas"><img src="${d.mapas.front}" alt="Vista frontal"><img src="${d.mapas.back}" alt="Vista posterior"></div>
      <div class="leyenda"><span><i style="background:#e03131"></i>Principal</span><span><i style="background:#f59f00"></i>Ayuda</span></div>
      <div>${prin.map(([m, s]) => chip(m, false, ` <b>${s}</b>`)).join('')}${Object.keys(d.secundarios).map((m) => chip(m, true)).join('')}</div>
    </div>`;
    html += `<div class="subtitulo">${d.ejercicios.length} ejercicios, ${series(d)} series</div><div class="bloque">`;
    html += d.ejercicios.map((e, i) => {
      const ej = D.ejercicios[e.ej];
      return `<a class="fila ej-fila" href="#/ej/${e.ej}/${d.id}/${i}"><span class="orden">${i + 1}</span><img src="${ej.imgs[1] || ej.imgs[0]}" alt="" loading="lazy">
        <div class="cuerpo"><h3>${esc(ej.nombre)}${e.superserie ? `<span class="ss">Superserie ${esc(e.superserie)}</span>` : ''}</h3>
        <div class="det">${e.series} x ${esc(e.reps)}, descanso ${esc(e.descanso)}</div></div>${I.flecha}</a>`;
    }).join('');
    html += `</div><p class="peq suave" style="padding:0 2px">Calienta 5 minutos y haz 2 o 3 series de aproximación en el primer ejercicio: 50 % x 10, 70 % x 5 y 85 % x 2.</p>`;
    html += `<div class="pegado">${E.activa ? '<a class="boton secundario" href="#/sesion">Volver al entrenamiento en curso</a>'
      : `<button class="boton principal" data-empezar="${d.id}">Empezar ${esc(nombreCorto(d).toLowerCase())}</button>`}</div>`;
    return html;
  }

  // ---------------------------------------------------------------- ejercicio
  function vistaEjercicio(clave, diaId, idx) {
    const ej = D.ejercicios[clave]; if (!ej) return vistaInicio();
    const b = diaId ? buscarDia(diaId) : null;
    const pres = b ? b.d.ejercicios[Number(idx)] : null;
    if (b) usarColor(colorDia(diaId));
    cabecera(ej.nombre, b ? `${nombreCorto(b.d)}, ejercicio ${Number(idx) + 1}` : '', b ? (E.activa ? '#/sesion' : `#/dia/${diaId}`) : '#/historial');
    pestana(b ? 'entrenar' : 'historial');
    let html = `<div class="bloque relleno"><div class="dibujos">${ej.imgs.map((s, i) => `<figure><img class="lamina" src="${s}" alt=""><figcaption>${i ? 'Final' : 'Inicio'}</figcaption></figure>`).join('')}</div>
      ${ej.nota_img ? `<p class="peq suave" style="margin-top:8px">${esc(ej.nota_img)}</p>` : ''}`;
    if (pres) {
      html += `<div class="receta"><div><b>${pres.series}</b>series</div><div><b>${esc(pres.reps.replace(/ por .*/, ''))}</b>reps</div><div><b>${esc(pres.rir)}</b>RIR</div>
        <div><b>${esc(pres.descanso.replace(' min', '\''))}</b>descanso</div><div><b>${esc(pres.tempo)}</b>tempo</div></div>`;
    }
    html += `<div>${ej.principal.map((m) => chip(m)).join('')}${ej.secundario.map((m) => chip(m, true)).join('')}</div>
      <div class="peq suave">${esc(ej.equipo)}</div>
      <ul class="claves">${ej.claves.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      ${pres && pres.nota ? `<div class="nota">${esc(pres.nota)}</div>` : ''}</div>`;
    html += `<div class="subtitulo">Tu progreso</div>` + bloqueProgreso(clave);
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
    guardar(); prepararAudio(); pedirPantallaEncendida(); location.hash = '#/sesion';
  }

  function vistaSesion() {
    const a = E.activa; if (!a) { location.hash = '#/'; return ''; }
    const { d } = buscarDia(a.diaId);
    usarColor(colorDia(a.diaId));
    cabecera(nombreCorto(d), `Semana ${a.semana} del bloque`, '#/'); pestana('entrenar');
    const total = a.ejercicios.reduce((s, x) => s + x.series.length, 0);
    const hechas = a.ejercicios.reduce((s, x) => s + x.series.filter((z) => z.hecho).length, 0);
    const min = Math.max(0, Math.round((Date.now() - new Date(a.inicio)) / 60000));
    let html = `<div class="progreso-sesion"><div class="barra"><i style="width:${total ? (hechas / total) * 100 : 0}%"></i></div>
      <div class="txt"><span><b>${hechas}</b> de ${total} series</span><span>${min} min</span></div></div>`;
    if (a.semana !== 2) html += `<div class="banda-semana ${a.semana === 5 ? 'descarga' : ''}">${esc(INFO_SEMANA[a.semana])}</div>`;
    a.ejercicios.forEach((x, i) => {
      const pres = d.ejercicios[i];
      const ej = D.ejercicios[x.ej];
      const sug = sugerencia(pres, x.ej);
      const u = ultimaVez(x.ej, a.id);
      const ult = u ? u.ej.series.filter((s) => s.hecho) : [];
      const tiempo = esTiempo(pres.reps);
      const completo = x.series.every((s) => s.hecho);
      html += `<section class="ejercicio ${completo ? 'completo' : ''}" id="ej${i}">
        <a class="cab" href="#/ej/${x.ej}/${d.id}/${i}"><img src="${ej.imgs[1] || ej.imgs[0]}" alt="">
          <div style="flex:1;min-width:0"><h3>${esc(ej.nombre)}${pres.superserie ? `<span class="ss">Superserie ${esc(pres.superserie)}</span>` : ''}</h3>
          <div class="det">${pres.series} x ${esc(pres.reps)}, RIR ${esc(pres.rir)}, descanso ${esc(pres.descanso)}</div></div>${I.flecha}</a>
        <div class="consejo ${sug.tipo === 'subir' ? 'subir' : ''}">${sug.tipo === 'subir' ? I.subir : I.igual}<span>${esc(sug.texto)}</span></div>
        ${pres.nota ? `<div class="nota">${esc(pres.nota)}</div>` : ''}
        <table class="series"><tr><th></th><th>Anterior</th><th>kg</th><th>${tiempo ? 'seg' : 'reps'}</th><th></th></tr>
        ${x.series.map((s, j) => {
          const previa = j > 0 ? x.series[j - 1] : null; // el peso de la serie anterior de hoy manda
          const phPeso = previa && previa.peso ? fmt(num(previa.peso))
            : (sug.peso != null ? fmt(sug.peso) : (ult[j] ? fmt(num(ult[j].peso)) : ''));
          const phReps = ult[j] ? ult[j].reps : String(repsTope(pres.reps) || '');
          const ant = ult[j] ? `${fmt(num(ult[j].peso)) || '0'}x${esc(ult[j].reps)}` : '-';
          return `<tr class="${s.hecho ? 'ok' : ''}"><td class="n">${j + 1}</td><td class="ant">${ant}</td>
            <td><input inputmode="decimal" data-i="${i}" data-j="${j}" data-k="peso" value="${esc(s.peso)}" placeholder="${esc(phPeso)}" aria-label="Kilos serie ${j + 1}"></td>
            <td><input inputmode="numeric" data-i="${i}" data-j="${j}" data-k="reps" value="${esc(s.reps)}" placeholder="${esc(phReps)}" aria-label="Repeticiones serie ${j + 1}"></td>
            <td style="width:58px"><button class="check" data-check="${i}:${j}" aria-label="Marcar serie ${j + 1} como hecha">${I.check}</button></td></tr>`;
        }).join('')}</table>
        <div class="mas-menos"><button data-mas="${i}">Añadir serie</button>${x.series.length > 1 ? `<button data-menos="${i}">Quitar serie</button>` : ''}</div>
      </section>`;
    });
    html += `<button class="boton principal" data-terminar>Terminar entrenamiento</button>
      <button class="boton secundario peligro" data-cancelar style="margin-top:10px">Descartar entrenamiento</button>`;
    return html;
  }

  function marcarSerie(i, j) {
    const a = E.activa; const s = a.ejercicios[i].series[j];
    const fila = document.querySelector(`[data-check="${i}:${j}"]`).closest('tr');
    if (s.hecho) { s.hecho = false; guardar(); render(); return; }
    const ip = fila.querySelector('[data-k="peso"]'); const ir = fila.querySelector('[data-k="reps"]');
    if (!s.peso && ip.placeholder) s.peso = ip.placeholder;
    if (!s.reps && ir.placeholder) s.reps = ir.placeholder;
    if (!s.reps) { aviso('Apunta las repeticiones'); ir.focus(); return; }
    s.hecho = true; guardar();
    const { d } = buscarDia(a.diaId); const pres = d.ejercicios[i]; const sigPres = d.ejercicios[i + 1];
    const enSuperserie = pres.superserie && sigPres && sigPres.superserie === pres.superserie;
    if (enSuperserie) aviso(`Superserie: ahora ${D.ejercicios[sigPres.ej].nombre}`);
    else iniciarDescanso(descansoSeg(pres.descanso), D.ejercicios[pres.ej].nombre);
    render();
    const quedan = a.ejercicios[i].series.some((z) => !z.hecho);
    if (!quedan && !enSuperserie) { const sig = document.getElementById('ej' + (i + 1)); if (sig) setTimeout(() => sig.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150); }
  }

  function terminar() {
    const a = E.activa; if (!a) return;
    const hechas = a.ejercicios.reduce((s, x) => s + x.series.filter((z) => z.hecho).length, 0);
    if (!hechas) { aviso('Marca al menos una serie antes de terminar'); return; }
    a.fin = hoyISO();
    a.ejercicios = a.ejercicios.map((x) => ({ ej: x.ej, series: x.series.filter((s) => s.hecho) })).filter((x) => x.series.length);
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
    usarColor(colorDia(s.diaId));
    cabecera('Entrenamiento hecho', b ? nombreCorto(b.d) : '', '#/'); pestana('entrenar');
    const min = Math.round((new Date(s.fin) - new Date(s.inicio)) / 60000);
    const nser = s.ejercicios.reduce((a, x) => a + x.series.length, 0);
    const kg = s.ejercicios.reduce((a, x) => a + x.series.reduce((b2, z) => b2 + (num(z.peso) || 0) * (num(z.reps) || 0), 0), 0);
    let html = `<div class="bloque relleno"><div class="cifras"><div><b>${min}</b>minutos</div><div><b>${nser}</b>series</div><div><b>${Math.round(kg).toLocaleString('es-ES')}</b>kg movidos</div></div></div>`;
    if (s.records && s.records.length) html += `<div class="record">${I.estrella}<span>Récord personal en ${s.records.map(esc).join(', ')}</span></div>`;
    html += detalleSesion(s) + `<a class="boton principal" href="#/">Volver al inicio</a>`;
    return html;
  }

  function detalleSesion(s) {
    return `<div class="bloque">${s.ejercicios.map((x) => `<div class="hist"><span>${esc(D.ejercicios[x.ej] ? D.ejercicios[x.ej].nombre : x.ej)}</span>
      <span class="marcas">${x.series.map((z) => `${fmt(num(z.peso)) || '0'}x${esc(z.reps)}`).join('  ')}</span></div>`).join('')}</div>`;
  }

  // ---------------------------------------------------------------- cronómetro de descanso
  let tFin = 0, tTotal = 0, tNombre = '', tIntervalo = null, audio = null, avisado = false;
  const CIRC = 2 * Math.PI * 42;
  function iniciarDescanso(seg, nombre) {
    tTotal = seg; tFin = Date.now() + seg * 1000; tNombre = nombre; avisado = false;
    prepararAudio();
    clearInterval(tIntervalo); tIntervalo = setInterval(pintarDescanso, 250); pintarDescanso();
  }
  function pararDescanso() { clearInterval(tIntervalo); tIntervalo = null; $('#temporizador').hidden = true; document.body.classList.remove('con-crono'); }
  function pintarDescanso() {
    const el = $('#temporizador');
    const rest = Math.ceil((tFin - Date.now()) / 1000);
    const fin = rest <= 0;
    if (fin && !avisado) { avisado = true; pitido(); if (navigator.vibrate) navigator.vibrate([300, 150, 300]); }
    if (rest < -90) { pararDescanso(); return; }
    const r = Math.max(rest, 0);
    const frac = fin ? 0 : r / tTotal;
    el.className = fin ? 'fin' : '';
    el.innerHTML = `<div class="aro"><svg viewBox="0 0 100 100"><circle class="fondo" cx="50" cy="50" r="42" fill="none" stroke-width="9"/>
        <circle class="resto" cx="50" cy="50" r="42" fill="none" stroke-width="9" stroke-dasharray="${CIRC}" stroke-dashoffset="${CIRC * (1 - frac)}"/></svg>
        <div class="t">${fin ? 'Ya' : `${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')}`}</div></div>
      <div class="lado"><div class="que">${fin ? 'A por la siguiente serie' : 'Descanso'}</div><div class="ej">${esc(tNombre)}</div>
        <div class="botones">${fin ? '<button class="saltar" data-t="x">Vale</button>' : '<button data-t="-15">-15 s</button><button data-t="15">+15 s</button><button class="saltar" data-t="x">Saltar</button>'}</div></div>`;
    el.hidden = false; document.body.classList.add('con-crono');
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
    const W = 320, H = 150, P = 28;
    const ys = puntos.map((p) => p.y); const min = Math.min(...ys), max = Math.max(...ys); const rango = max - min || 1;
    const X = (i) => P + (i / (puntos.length - 1)) * (W - P - 10);
    const Y = (v) => H - 22 - ((v - min) / rango) * (H - 44);
    const path = puntos.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(p.y).toFixed(1)}`).join(' ');
    return `<svg class="grafica" viewBox="0 0 ${W} ${H}" font-family="Barlow Condensed, sans-serif">
      <line x1="${P}" x2="${W - 10}" y1="${Y(max)}" y2="${Y(max)}" stroke="currentColor" opacity=".12"/>
      <line x1="${P}" x2="${W - 10}" y1="${Y(min)}" y2="${Y(min)}" stroke="currentColor" opacity=".12"/>
      <text x="0" y="${Y(max) + 5}" font-size="14" fill="currentColor" opacity=".6">${Math.round(max)}</text>
      <text x="0" y="${Y(min) + 5}" font-size="14" fill="currentColor" opacity=".6">${Math.round(min)}</text>
      <path d="${path}" fill="none" stroke="var(--dia)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
      ${puntos.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.y)}" r="4.5" fill="var(--superficie)" stroke="var(--dia)" stroke-width="2.5"/>`).join('')}
      <text x="${P}" y="${H - 4}" font-size="13" fill="currentColor" opacity=".6">${esc(puntos[0].et)}</text>
      <text x="${W - 10}" y="${H - 4}" font-size="13" fill="currentColor" opacity=".6" text-anchor="end">${esc(puntos[puntos.length - 1].et)}</text></svg>`;
  }

  function bloqueProgreso(clave) {
    const datos = seriesDe(clave);
    if (!datos.length) return '<div class="bloque vacio"><b>Sin registros todavía</b>Cuando hagas este ejercicio en un entrenamiento, aquí verás su evolución.</div>';
    const pts = datos.map((d) => ({ y: d.e1rm, et: new Date(d.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) }));
    const mejor = Math.max(...datos.map((d) => d.e1rm));
    return `<div class="bloque relleno"><div class="cifras"><div><b>${fmt(num(datos[datos.length - 1].mejor.peso)) || '0'}</b>kg la última vez</div>
      <div><b>${Math.round(mejor)}</b>1RM estimado</div><div><b>${datos.length}</b>sesiones</div></div>
      ${grafica(pts)}<p class="peq suave">1RM estimado (fórmula de Epley) de tu mejor serie de cada día.</p>
      ${datos.slice(-6).reverse().map((d) => `<div class="hist"><span>${fechaCorta(d.fecha)}</span><span class="marcas">${d.series.map((z) => `${fmt(num(z.peso)) || '0'}x${esc(z.reps)}`).join('  ')}</span></div>`).join('')}</div>`;
  }

  let ejProgreso = '';
  function vistaHistorial() {
    usarColor(colorDia(siguienteDia(rutina()).id));
    cabecera('Progreso'); pestana('historial');
    if (!E.historial.length) return '<div class="bloque vacio"><b>Aún no hay entrenamientos</b>Termina tu primer entrenamiento y aquí verás el historial y cómo sube cada ejercicio.</div>';
    const usados = [...new Set(E.historial.flatMap((s) => s.ejercicios.map((x) => x.ej)))].filter((k) => D.ejercicios[k]);
    if (!usados.includes(ejProgreso)) ejProgreso = usados[0];
    const semana = E.historial.filter((s) => Date.now() - new Date(s.fin) < 7 * 86400000).length;
    let html = `<div class="bloque relleno"><div class="cifras"><div><b>${E.historial.length}</b>entrenamientos</div><div><b>${semana}</b>en 7 días</div><div><b>${semanaBloque()}</b>semana del bloque</div></div></div>`;
    html += `<div class="subtitulo">Evolución por ejercicio</div>
      <select id="sel-ej" aria-label="Ejercicio">${usados.map((k) => `<option value="${k}" ${k === ejProgreso ? 'selected' : ''}>${esc(D.ejercicios[k].nombre)}</option>`).join('')}</select>
      <div style="height:10px"></div>${bloqueProgreso(ejProgreso)}`;
    html += `<div class="subtitulo">Entrenamientos</div><div class="bloque">`;
    html += [...E.historial].reverse().map((s) => {
      const b = buscarDia(s.diaId);
      const nser = s.ejercicios.reduce((a, x) => a + x.series.length, 0);
      return `<a class="fila" href="#/sesion-hist/${s.id}">${disco(s.diaId, 40)}<div class="cuerpo"><h3>${esc(b ? nombreCorto(b.d) : s.diaId)}</h3>
        <div class="det">${fechaCorta(s.fin)}, ${nser} series</div></div>${I.flecha}</a>`;
    }).join('');
    return html + '</div>';
  }

  function vistaSesionHist(id) {
    const s = E.historial.find((x) => x.id === id); if (!s) return vistaHistorial();
    const b = buscarDia(s.diaId);
    cabecera(b ? nombreCorto(b.d) : 'Entrenamiento', fechaCorta(s.fin), '#/historial'); pestana('historial');
    return detalleSesion(s) + `<button class="boton secundario peligro" data-borrar-sesion="${s.id}">Borrar este entrenamiento</button>`;
  }

  // ---------------------------------------------------------------- músculos
  function vistaMusculos() {
    cabecera('Músculos', 'Nombres, funciones y tu volumen semanal'); pestana('musculos');
    const r = rutina();
    let html = `<div class="subtitulo" style="margin-top:6px">Series por semana en tu rutina</div><div class="bloque">`;
    const MAX = 26;
    for (const [g, [, lo, hi]] of Object.entries(D.objetivos)) {
      const v = r.volumen[g] || 0; if (!v) continue;
      html += `<div class="vol"><div class="top"><span>${esc(g)}</span><b>${fmt(v)}</b></div>
        <div class="barra"><div class="rango" style="left:${lo / MAX * 100}%;width:${(hi - lo) / MAX * 100}%"></div><div class="valor" style="width:${Math.min(v, MAX) / MAX * 100}%"></div></div></div>`;
    }
    html += `</div><p class="peq suave" style="padding:0 2px">La franja verde es el rango óptimo orientativo. Cuenta 1 serie si el músculo es principal y media si ayuda.</p>`;
    for (const a of D.anatomia) {
      html += `<div class="subtitulo">${a.vista === 'front' ? 'Vista frontal' : 'Vista posterior'}</div>
        <div class="bloque relleno anat"><img class="lamina" src="${a.img}" alt="" style="height:auto">${a.musculos.map((m) => {
          const x = D.musculos[m];
          return `<div class="m-fila"><span class="punto" style="background:${x.color}"></span><div><b>${esc(x.nombre)}</b> <span class="peq suave">${esc(x.tecnico)}</span>
            <div class="peq">${esc(x.funcion)}</div></div></div>`;
        }).join('')}</div>`;
    }
    return html;
  }

  // ---------------------------------------------------------------- ajustes
  function vistaAjustes() {
    cabecera('Ajustes'); pestana('ajustes');
    const sem = semanaBloque();
    return `<div class="subtitulo" style="margin-top:6px">Rutina</div>
      <div class="selector">${D.rutinas.map((x) => `<button data-rutina="${x.id}" class="${x.id === E.rutinaId ? 'on' : ''}"><b>${esc(x.corto)}</b><span>${esc(x.subtitulo)}</span></button>`).join('')}</div>
      <div class="bloque">
      <div class="ajuste"><div><div>Semana del bloque</div><div class="det">${E.semanaManual ? 'Elegida a mano' : 'Se calcula desde tu primer entrenamiento'}</div></div>
        <select id="sel-sem" style="width:120px" aria-label="Semana del bloque"><option value="0">Auto (${sem})</option>${[1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${E.semanaManual === n ? 'selected' : ''}>Semana ${n}</option>`).join('')}</select></div>
      <div class="ajuste"><div><div>Empezar bloque nuevo</div><div class="det">La semana 1 empieza hoy</div></div><button class="boton secundario fino" data-bloque>Empezar</button></div>
      <div class="ajuste"><div><div>Pitido al acabar el descanso</div><div class="det">Con el iPhone en silencio puede no sonar</div></div>
        <button class="interruptor ${E.sonido ? 'on' : ''}" data-sonido role="switch" aria-checked="${E.sonido}" aria-label="Pitido"></button></div>
    </div>
    <div class="subtitulo">Copia de seguridad</div>
    <div class="bloque relleno"><p class="peq suave">Tus registros solo se guardan en este iPhone. Si borras los datos de Safari se pierden, así que exporta una copia de vez en cuando.</p>
      <div style="display:flex;gap:10px;margin-top:12px"><button class="boton secundario" data-exportar>Exportar</button><label class="boton secundario" style="margin:0">Importar<input type="file" accept="application/json,.json" id="importar" hidden></label></div>
      <button class="boton secundario peligro" style="margin-top:10px" data-borrar-todo>Borrar todos los datos</button></div>
    <p class="creditos">Dibujos: Everkinetic (CC BY-SA 4.0). Láminas musculares: Wikimedia Commons a través de wger (CC BY-SA). Tipografía Barlow (OFL).
      Criterios de entrenamiento: skill hypertrophy-training. Es orientativo y no sustituye a un profesional si tienes lesiones.</p>`;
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
    $('#vista').innerHTML = html;
  }
  let ultimaRuta = '';
  window.addEventListener('hashchange', () => { render(); if (location.hash !== ultimaRuta) window.scrollTo(0, 0); ultimaRuta = location.hash; });

  // ---------------------------------------------------------------- eventos
  const conScroll = (fn) => { const y = window.scrollY; fn(); window.scrollTo(0, y); };
  document.addEventListener('click', (ev) => {
    const t = ev.target.closest('button'); if (!t) return;
    const ds = t.dataset;
    if (ds.rutina) { E.rutinaId = ds.rutina; guardar(); render(); aviso(`Rutina: ${rutina().corto}`); }
    else if (ds.empezar) empezar(ds.empezar);
    else if (ds.check) { const [i, j] = ds.check.split(':').map(Number); const y = window.scrollY; marcarSerie(i, j); if (E.activa && !E.activa.ejercicios[i].series.every((z) => z.hecho)) window.scrollTo(0, y); }
    else if (ds.mas) conScroll(() => { E.activa.ejercicios[+ds.mas].series.push({ peso: '', reps: '', hecho: false }); guardar(); render(); });
    else if (ds.menos) conScroll(() => { const s = E.activa.ejercicios[+ds.menos].series; if (s.length > 1 && !s[s.length - 1].hecho) s.pop(); guardar(); render(); });
    else if ('terminar' in ds) terminar();
    else if ('cancelar' in ds) { if (confirm('¿Descartar este entrenamiento? No se guardará.')) { E.activa = null; guardar(); pararDescanso(); soltarPantalla(); location.hash = '#/'; } }
    else if (ds.t) {
      if (ds.t === 'x') pararDescanso(); else { tFin += Number(ds.t) * 1000; tTotal = Math.max(tTotal + Number(ds.t), 1); pintarDescanso(); }
    }
    else if ('bloque' in ds) { E.inicioBloque = hoyISO(); E.semanaManual = null; guardar(); aviso('Bloque nuevo: semana 1'); render(); }
    else if ('sonido' in ds) { E.sonido = !E.sonido; guardar(); render(); }
    else if ('exportar' in ds) exportar();
    else if ('borrarTodo' in ds) { if (confirm('¿Borrar todo el historial y los ajustes? No se puede deshacer.')) { localStorage.removeItem(CLAVE); E = cargar(); render(); aviso('Datos borrados'); } }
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
        if (!confirm(`La copia tiene ${e.historial.length} entrenamientos. ¿Sustituir los datos actuales?`)) return;
        E = e; guardar(); aviso('Copia importada'); render();
      } catch (_) { aviso('Ese archivo no es una copia de Entrenador'); }
    };
    rd.readAsText(f);
  }

  if (E.activa) pedirPantallaEncendida();
  render(); ultimaRuta = location.hash;
})();
