// Visor 3D de músculos con three.js. Modelo: BodyParts3D 4.0 (CC BY 4.0) simplificado (modelo/musculos.glb).
// Expone window.Visor3D.montar(contenedor, opciones) -> { actualizar(opciones), destruir() }
import * as THREE from 'three';
import { GLTFLoader } from './three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from './three/addons/controls/OrbitControls.js';
import { MeshoptDecoder } from './three/addons/libs_meshopt_decoder.module.js';

const modelos = {}; // uno por archivo: cuerpo de hombre o de mujer
const cargarModelo = (url = 'modelo/musculos.glb') => modelos[url] || (modelos[url] = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url));
const estadoCamara = {}; // orientación guardada por modo para que no salte al repintar

function montar(cont, op) {
  const opciones = { ...op };
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const lienzo = renderer.domElement; lienzo.className = 'visor-lienzo';
  const capaEt = document.createElement('div'); capaEt.className = 'visor-etiquetas';
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'visor-lineas');
  cont.append(lienzo, svg, capaEt);

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(28, 1, 0.05, 20);
  escena.add(new THREE.HemisphereLight(0xffffff, 0x223044, 1.1));
  const luz = new THREE.DirectionalLight(0xffffff, 2.2); luz.position.set(1.5, 2.5, 2.5); escena.add(luz);
  const contra = new THREE.DirectionalLight(0x88aaff, 1.2); contra.position.set(-2, 1.5, -2.5); escena.add(contra);
  const controles = new OrbitControls(camara, lienzo);
  controles.enablePan = false; controles.enableDamping = true; controles.dampingFactor = 0.09;
  // solo se gira alrededor del cuerpo (siempre de pie y a la misma distancia); deslizar en vertical mueve la página
  controles.enableZoom = false; controles.rotateSpeed = 0.8;
  controles.minPolarAngle = Math.PI * 0.5; controles.maxPolarAngle = Math.PI * 0.5;
  lienzo.style.touchAction = 'pan-y';

  let grupos = {}; let piezas = []; const bloqueos = []; let centro = new THREE.Vector3(); let altura = 1.7; let vivo = true; let raiz = null;

  const tamano = () => {
    const w = cont.clientWidth, h = cont.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camara.aspect = w / h; camara.updateProjectionMatrix();
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  };
  const ro = new ResizeObserver(tamano); ro.observe(cont);

  function colorear() {
    for (const p of piezas) {
      const c = opciones.color(p.userData.clave);
      p.material.color.set(c.color);
      p.material.emissive.set(c.brillo ? c.color : '#000000'); p.material.emissiveIntensity = c.brillo ? 0.35 : 0;
      p.material.opacity = c.opacidad ?? 1; p.material.transparent = (c.opacidad ?? 1) < 1; p.material.depthWrite = (c.opacidad ?? 1) >= 1;
    }
  }

  cargarModelo(opciones.modelo).then((gltf) => {
    if (!vivo) return;
    raiz = gltf.scene.clone(true);
    raiz.updateMatrixWorld(true);
    raiz.traverse((o) => {
      if (!o.isMesh) return;
      const clave = o.name.split('__')[0];
      if (clave === 'pelo') { // pelo recogido del cuerpo de mujer
        o.material = new THREE.MeshStandardMaterial({ color: 0x2a1d17, roughness: 0.75, metalness: 0.02, side: THREE.DoubleSide }); bloqueos.push(o); return;
      }
      if (clave === 'cabeza') { // cabeza y cuello macizos, no se colorean ni se pueden tocar
        o.material = new THREE.MeshStandardMaterial({ color: 0x3a3a3f, roughness: 0.6, metalness: 0.05, side: THREE.DoubleSide }); bloqueos.push(o); return;
      }
      if (clave === 'piel') {
        o.material = new THREE.MeshStandardMaterial({ color: 0x9fb0c8, transparent: true, opacity: 0.1, roughness: 0.3, depthWrite: false });
        o.renderOrder = 2; return;
      }
      o.material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, metalness: 0.05 });
      o.userData.clave = clave; piezas.push(o);
      o.geometry.computeBoundingBox();
      // centro en coordenadas del mundo (el modelo comprimido lleva escalas y desplazamientos en sus nodos)
      const c = new THREE.Vector3(); o.geometry.boundingBox.getCenter(c); c.applyMatrix4(o.matrixWorld);
      (grupos[clave] = grupos[clave] || []).push({ malla: o, centro: c });
    });
    escena.add(raiz);
    const caja = new THREE.Box3().setFromObject(raiz); caja.getCenter(centro); altura = caja.max.y - caja.min.y;
    const objetivo = centro.clone(); objetivo.y = caja.min.y + altura * 0.55;
    controles.target.copy(objetivo);
    const dist = (altura * 0.62) / Math.tan(THREE.MathUtils.degToRad(camara.fov / 2));
    const e = estadoCamara[opciones.modo];
    if (e) { camara.position.copy(e.pos); } else camara.position.set(objetivo.x, objetivo.y, objetivo.z + dist);
    controles.update(); // si la posición guardada era de otra versión, la ajusta a la distancia y altura fijas
    controles.minDistance = controles.maxDistance = dist;
    tamano(); colorear(); controles.update(); cont.classList.add('listo');
    if (opciones.alCargar) opciones.alCargar();
  }).catch(() => { cont.classList.add('error'); if (opciones.alFallar) opciones.alFallar(); });

  // tocar un músculo
  const ray = new THREE.Raycaster(); let ini = null;
  lienzo.addEventListener('pointerdown', (e) => { ini = [e.clientX, e.clientY]; controles.autoRotate = false; });
  lienzo.addEventListener('pointerup', (e) => {
    if (!ini || Math.hypot(e.clientX - ini[0], e.clientY - ini[1]) > 6) { ini = null; return; }
    ini = null;
    const r = lienzo.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camara);
    const hit = ray.intersectObjects([...piezas, ...bloqueos], false)[0];
    if (opciones.alTocar) opciones.alTocar(hit && hit.object.userData.clave ? hit.object.userData.clave : null);
  });
  capaEt.addEventListener('click', (e) => { const t = e.target.closest('[data-clave]'); if (t && opciones.alTocar) opciones.alTocar(t.dataset.clave); });

  // etiquetas a los lados con líneas hasta el músculo. Los elementos se crean una vez y solo se mueven
  // (con suavizado) para que no parpadeen; cada etiqueta conserva su lado mientras no cruce claramente el centro.
  const tmp = new THREE.Vector3(); const dirCam = new THREE.Vector3(); const eje = new THREE.Vector3();
  const vivas = new Map(); // clave -> { span, linea, punto, lado, y, ax, ay, visible }
  const ALTO_ET = 24;
  function elementos(clave) {
    let e = vivas.get(clave); if (e) return e;
    const span = document.createElement('span'); span.className = 've'; span.dataset.clave = clave; capaEt.appendChild(span);
    const linea = document.createElementNS('http://www.w3.org/2000/svg', 'polyline'); linea.setAttribute('fill', 'none'); linea.setAttribute('stroke-width', '1');
    const punto = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); punto.setAttribute('r', '2.5');
    svg.append(linea, punto);
    e = { span, linea, punto, lado: null, y: null, ax: null, ay: null, texto: '' }; vivas.set(clave, e); return e;
  }
  function etiquetas() {
    const w = cont.clientWidth, h = cont.clientHeight; if (!w) return;
    camara.getWorldDirection(dirCam);
    const visibles = [];
    for (const [clave, lista] of Object.entries(grupos)) {
      const nombre = clave === 'otros' ? '' : opciones.nombre(clave);
      if (!nombre) continue;
      let mejor = null, dmin = Infinity; // la pieza (izquierda o derecha) más cercana a la cámara
      for (const p of lista) { const d = p.centro.distanceTo(camara.position); if (d < dmin) { dmin = d; mejor = p; } }
      eje.set(centro.x, mejor.centro.y, centro.z);
      tmp.copy(mejor.centro).sub(eje).normalize();
      const frente = -tmp.dot(dirCam); // 1 = mirando de frente a la cámara
      if (frente < -0.2 && clave !== opciones.seleccion) continue; // está en la cara de atrás
      const ejeX = eje.clone().project(camara).x;
      tmp.copy(mejor.centro).project(camara); if (tmp.z > 1) continue;
      visibles.push({ clave, nombre, x: (tmp.x + 1) / 2 * w, y: (1 - tmp.y) / 2 * h, frente, ejeX: (ejeX + 1) / 2 * w });
    }
    // pocas etiquetas y ordenadas: la elegida y las de los músculos que más de frente se ven
    const MAX = opciones.maxEtiquetas || 6;
    visibles.sort((a, b) => (b.clave === opciones.seleccion) - (a.clave === opciones.seleccion) || b.frente - a.frente);
    const elegidas = visibles.slice(0, MAX);
    const caben = Math.max(3, Math.floor((h - 20) / ALTO_ET)); const filas = [];
    // cada etiqueta va al lado del cuerpo en el que está su músculo (con margen para que no salte al girar)
    for (const v of elegidas) { const prev = vivas.get(v.clave); const dx = v.x - v.ejeX;
      v.lado = prev && prev.lado && prev.visible && Math.abs(dx) < 10 ? prev.lado : (dx < 0 ? 'izq' : 'der'); }
    for (const lado of ['izq', 'der']) {
      let l = elegidas.filter((v) => v.lado === lado).slice(0, caben);
      l.sort((a, b) => a.y - b.y);
      let ultimo = 6 - ALTO_ET; for (const v of l) { v.ly = Math.max(v.y, ultimo + ALTO_ET); ultimo = v.ly; filas.push(v); }
      // si se salen por abajo, subir el bloque
      const exceso = ultimo - (h - 14); if (exceso > 0) for (const v of l) v.ly -= exceso;
    }
    const mostradas = new Set(filas.map((v) => v.clave));
    for (const [clave, e] of vivas) if (!mostradas.has(clave) && e.visible) {
      e.visible = false; e.span.style.opacity = '0'; e.linea.style.opacity = '0'; e.punto.style.opacity = '0'; }
    for (const v of filas) {
      const e = elementos(v.clave); const k = e.visible ? 0.35 : 1; // suavizado
      e.y = e.y == null || !e.visible ? v.ly : e.y + (v.ly - e.y) * k;
      e.ax = e.ax == null || !e.visible ? v.x : e.ax + (v.x - e.ax) * k; e.ay = e.ay == null || !e.visible ? v.y : e.ay + (v.y - e.ay) * k;
      if (e.lado !== v.lado) { e.lado = v.lado; e.span.className = `ve ${v.lado}`; }
      e.span.classList.toggle('sel', opciones.seleccion === v.clave);
      if (e.texto !== v.nombre) { e.span.innerHTML = v.nombre; e.texto = v.nombre; }
      e.span.style.transform = `translateY(${(e.y - 10).toFixed(1)}px)`;
      const x0 = v.lado === 'izq' ? 96 : w - 96; const col = opciones.linea(v.clave);
      e.linea.setAttribute('points', `${x0},${e.y.toFixed(1)} ${e.ax.toFixed(1)},${e.ay.toFixed(1)}`); e.linea.setAttribute('stroke', col);
      e.punto.setAttribute('cx', e.ax.toFixed(1)); e.punto.setAttribute('cy', e.ay.toFixed(1)); e.punto.setAttribute('fill', col);
      if (!e.visible) { e.visible = true; e.span.style.opacity = '1'; e.linea.style.opacity = '.75'; e.punto.style.opacity = '1'; }
    }
  }

  let cuadro = 0;
  function bucle() {
    if (!vivo) return;
    if (!cont.isConnected) { destruir(); return; }
    controles.update(); renderer.render(escena, camara);
    if (raiz) etiquetas();
    estadoCamara[opciones.modo] = { pos: camara.position.clone() };
    requestAnimationFrame(bucle);
  }
  requestAnimationFrame(bucle);

  function destruir() {
    vivo = false; ro.disconnect(); controles.dispose();
    for (const p of [...piezas, ...bloqueos]) p.material.dispose();
    renderer.dispose(); renderer.forceContextLoss && renderer.forceContextLoss();
  }
  return {
    actualizar(nuevas) { Object.assign(opciones, nuevas); if (raiz) colorear(); for (const e of vivas.values()) e.texto = ''; },
    girar() { controles.autoRotate = !controles.autoRotate; return controles.autoRotate; },
    destruir,
  };
}

window.Visor3D = { montar };
window.dispatchEvent(new Event('visor3d-listo'));
