/* Propuesta 1 · Jardín vivo
   Cada tallo es un resorte: el viento y el puntero lo doblan; al soltarlo, vuelve. Desplazar la página no mueve nada. */
{
const { $, $$, puntero: P, escena, lienzo, limita, reducido, ramo } = D;
const azar = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const brota = t => { t = limita(t, 0, 1); return t >= 1 ? 1 : 1 - Math.pow(2, -9 * t) * Math.cos(t * 9); };
const TODAS = Object.keys(D.flores);

const roce = tope => limita(P.vx, -tope, tope); // empuje del puntero: pasar rápido no sacude más que pasar normal

/* — Aire: flores en vuelo y fibras sueltas, sobre toda la página — */
const aire = $('#aire'), vuelos = [], fibras = []; let volando = 0;
function sopla() { if (!volando) volando = requestAnimationFrame(enAire); }
function enAire(ms) {
  const { w, h, d } = lienzo(aire), x = aire.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
  for (const v of [...vuelos]) {
    v.t0 ??= ms; const t = limita((ms - v.t0) / v.dura, 0, 1), e = t * t * (3 - 2 * t), b = v.a(), X = v.x + (b.x - v.x) * e, Y = v.y + (b.y - v.y) * e - Math.sin(Math.PI * t) * v.alto;
    D.cabeza(x, v.f, X, Y, v.s + (b.s - v.s) * e, v.giro * e, 1, 1, d); if (t >= 1) { vuelos.splice(vuelos.indexOf(v), 1); v.fin?.(); }
  }
  for (const f of [...fibras]) {
    f.vy += .16; f.vx *= .97; f.vy *= .97; f.x += f.vx; f.y += f.vy; f.r += f.vr; f.v -= .018; if (f.v <= 0) { fibras.splice(fibras.indexOf(f), 1); continue; }
    x.save(); x.translate(f.x, f.y); x.rotate(f.r); x.globalAlpha = Math.min(1, f.v * 2); x.strokeStyle = f.c; x.lineWidth = 1.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(-f.l, 0); x.quadraticCurveTo(0, f.l * .7, f.l, 0); x.stroke(); x.restore();
  }
  volando = 0; if (vuelos.length || fibras.length) sopla(); else x.clearRect(0, 0, w, h);
}
const TONO = { rojo: '#a3122f', rosado: '#e58bab', amarillo: '#f2b600', blanco: '#fffdf8', morado: '#5b2a86' };
function suelta(x, y, f) {
  if (reducido) return; const c = TONO[D.flores[f].t];
  for (let i = 0; i < 26; i++) { const a = Math.random() * 6.28, v = 1.5 + Math.random() * 5; fibras.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, r: a, vr: (Math.random() - .5) * .3, l: 2.5 + Math.random() * 4, v: 1, c: i % 5 ? c : '#2f513e' }); }
  sopla();
}

/* — Jardín — */
function Jardin(lona, siembra) {
  const x = lona.getContext('2d'); let ts = [], clave = '', nace = null, ultimo = null;
  const punta = t => t.ps?.at(-1);
  function cerca(cx, cy) { const r = lona.getBoundingClientRect(); let m = null, md = 1; for (const t of ts) { const p = punta(t); if (!p || t.g < .9) continue; const d = Math.hypot(p[0] - (cx - r.left), p[1] - (cy - r.top)) / (t.s * .5); if (d < md || (d < 1 && m && t.z > m.z)) { md = d; m = t; } } return m; }
  function cuadro(t, dt) {
    const { w, h, d, r } = lienzo(lona), k = Math.round(w / 40) + '|' + Math.round(h / 80); if (k !== clave) { clave = k; ts = siembra(w, h); if (nace !== null && ultimo) ts.forEach(q => q.espera = 0); }
    nace ??= t; ultimo = t; const px = P.x - r.left, py = P.y - r.top, sobre = P.activo && !P.dedo ? cerca(P.x, P.y) : null;
    lona.parentElement.style.cursor = sobre ? 'pointer' : '';
    for (const q of ts) {
      if (reducido) { q.g = 1; q.th = q.c; } else {
        if (t - nace > q.espera) q.edad += dt; q.g = brota(q.edad / 1.5);
        const p = punta(q) || [q.x, h - q.l]; let f = (Math.sin(t * .85 + q.x * .005) * .5 + Math.sin(t * 1.9 + q.x * .013 + q.z) * .22) * 3.4 / (1 + q.l / 500);
        if (P.activo) {
          const mx = (p[0] * .7 + q.x * .3), dx = p[0] - px, ny = limita(py, p[1], h), dl = Math.hypot(mx - px, (ny - py) * .7 + (py < p[1] ? p[1] - py : 0)), R = q.s * .62 + 26, g = Math.exp(-(dl * dl) / (R * R));
          f += g * (roce(14) * .9 + Math.sign(dx || 1) * (q === sobre ? .5 : 5)); f += limita((px - p[0]) / w, -1, 1) * 1.3; q.vg += g * roce(14) * .35 * dt * 60 * .06;
        }
        q.v += (f - (q.th - q.c) * 46 - q.v * 3.6) * dt; q.th = limita(q.th + q.v * dt, -1.5, 1.5);
        q.vg += (-(q.gi - q.v * .1) * 60 - q.vg * 5) * dt; q.gi += q.vg * dt;
        q.ve += (((q === sobre ? 1.06 : 1) - q.e) * 180 - q.ve * 12) * dt; q.e += q.ve * dt;
      }
      q.ps = D.curva(q.x, h + 14, q.a, q.l * q.g, q.th, 16);
    }
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); x.imageSmoothingQuality = 'high';
    for (const q of ts) {
      if (q.g <= .02) continue; const n = q.ps, W = q.s, b = Math.min(1, q.g);
      x.globalAlpha = q.z === 0 ? .92 : 1; D.tallo(x, n, W * .082); if (q.hojas) { D.hoja(x, n[6], -1, W * .3 * b); D.hoja(x, n[8], 1, W * .3 * b); }
      const p = n.at(-1); D.cabeza(x, q.f, p[0], p[1], W * b * q.e, p[2] * .55 + q.gi + q.r, 1, 1, d);
    }
    x.globalAlpha = 1;
  }
  escena(lona, cuadro);
  return { cerca, corta(q) { const r = lona.getBoundingClientRect(), p = punta(q), res = { x: p[0] + r.left, y: p[1] + r.top, s: q.s, f: q.f }; q.edad = -.9; q.g = 0; q.th = q.c; q.v = 0; q.f = TODAS[Math.random() * TODAS.length | 0]; return res; }, sacude(q, f) { q.v += f; q.ve += 3; }, viento(cx) { const r = lona.getBoundingClientRect(); for (const q of ts) { const dx = q.x - (cx - r.left); q.v += Math.sign(dx || 1) * 4.5 * Math.exp(-Math.abs(dx) / (r.width * .3)); } } };
}
const planta = (rnd, o) => ({ v: 0, vg: 0, gi: 0, e: 1, ve: 0, g: 0, edad: 0, espera: 0, th: 0, r: (rnd() - .5) * .3, ...o, th: o.c });

const valle = (w, h) => {
  const rnd = azar(11), chico = w < 640, n = Math.round(limita(w / 58, 11, 30)), base = limita(w * .1, 112, 164), ts = [];
  const mezcla = ['lirio', 'margarita', 'lirio-rosa', 'girasol', 'rosa', 'lirio-morado', 'gerbera', 'lirio-palo', 'tulipan', 'lirio-amarillo', 'margarita', 'lirio-fucsia', 'lirio-durazno'];
  for (let i = 0; i < n; i++) {
    const z = [0, 2, 1, 0, 1][i % 5], u = (i + .5) / n * 2 - 1 + (rnd() - .5) * .06, m = Math.abs(u), alto = (chico ? .13 + .34 * Math.pow(m, 2.1) : .1 + .62 * Math.pow(m, 1.75)) + [.075, .035, -.02][z] + (rnd() - .5) * .07, s = base * [.8, 1, 1.18][z] * (.9 + rnd() * .2);
    ts.push(planta(rnd, { x: w * (.5 + u * .53), l: Math.max(s * .62, h * alto), a: u * .06, c: u * (chico ? .1 : -.14) + (rnd() - .5) * .16, s, z, f: mezcla[i % mezcla.length], hojas: alto > .24, espera: .25 + m * .7 + rnd() * .3 }));
  }
  return ts.sort((a, b) => a.z - b.z || b.l - a.l);
};
const borde = (w, h) => {
  const rnd = azar(5), n = Math.round(limita(w / 74, 7, 24)), ts = [];
  for (let i = 0; i < n; i++) { const z = i % 3, s = limita(w * .075, 70, 112) * (.8 + z * .14); ts.push(planta(rnd, { x: w * (i + .5) / n + (rnd() - .5) * 20, l: h * (.38 + rnd() * .34), a: 0, c: (rnd() - .5) * .3, s, z, f: TODAS[(i * 5) % TODAS.length], hojas: false, espera: rnd() * .5 })); }
  return ts.sort((a, b) => a.z - b.z);
};

/* — Ramo con física: mesa de armado y pasaje vino — */
function RamoVivo(lona, { toca, ancho = .96 } = {}) {
  const x = lona.getContext('2d'), est = []; let pos = [], S = 1, ox = 0, oy = 0, toma = null;
  const nuevo = e => ({ th: 0, v: 0, e, ve: 0 });
  const sinc = o => { if (o?.tipo === 'suma') est.splice(o.i, 0, nuevo(o.desde ? -.6 : 0)); else if (o?.tipo === 'quita') est.splice(o.i, 1); while (est.length < ramo.flores.length) est.push(nuevo(-est.length * .12)); est.length = ramo.flores.length; est.forEach(q => q.v += (Math.random() - .5) * 2.4); };
  D.oye('ramo', sinc); sinc();
  const punto = e => { const r = lona.getBoundingClientRect(); return [(e.clientX - r.left - ox), (e.clientY - r.top - oy)]; };
  const busca = e => { const [a, b] = punto(e); let m = -1, md = 1; pos.forEach(([u, v, w], i) => { const d = Math.hypot(u - a, v - b) / (w * .5); if (d < md) { md = d; m = i; } }); return m; };
  lona.addEventListener('pointerdown', e => { const i = busca(e); if (i >= 0) { toma = { i, x: e.clientX, y: e.clientY, d: 0, th: est[i].th, id: e.pointerId }; lona.classList.add('agarra'); if (e.pointerType === 'mouse') lona.setPointerCapture(e.pointerId); } });
  lona.addEventListener('pointermove', e => { if (toma) toma.d = Math.max(toma.d, Math.hypot(e.clientX - toma.x, e.clientY - toma.y)); });
  for (const n of ['pointerup', 'pointercancel']) lona.addEventListener(n, e => { if (toma && n === 'pointerup' && toma.d < 8 && toca) toca(toma.i, e); toma = null; lona.classList.remove('agarra'); });
  escena(lona, (t, dt) => {
    const { w, h, d, r } = lienzo(lona); S = Math.min(w, h) * ancho; ox = (w - S) / 2; oy = (h - S) / 2; const px = P.x - r.left - ox, py = P.y - r.top - oy;
    est.forEach((q, i) => {
      if (reducido) { q.e = 1; return; } let f = Math.sin(t * 1.1 + i * 1.7) * .5; const p = pos[i];
      if (p && P.activo) { const dx = p[0] - px, dy = p[1] - py, R = p[2] * .7, g = Math.exp(-(dx * dx + dy * dy) / (R * R)); f += g * (roce(14) * .8 + (toma ? 0 : Math.sign(dx) * 1.2)); }
      if (toma?.i === i) f += limita((px - (p?.[0] ?? px)) / S * 190, -60, 60);
      q.v += (f - q.th * 52 - q.v * (toma?.i === i ? 9 : 3.8)) * dt; q.th = limita(q.th + q.v * dt, -1, 1);
      if (q.e < 0) q.e = Math.min(0, q.e + dt); if (q.e >= 0) { q.ve += ((1 - q.e) * 150 - q.ve * 12) * dt; q.e += q.ve * dt; }
    });
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); x.translate(ox, oy);
    pos = D.ramoPerfil(x, S, ramo.flores, ramo.papel, { dobla: i => est[i]?.th || 0, escala: i => Math.max(0, est[i]?.e ?? 1), gira: i => (est[i]?.v || 0) * .05 + (est[i]?.th || 0) * .5, d });
  });
  return { pos: i => { const r = lona.getBoundingClientRect(), p = pos[i]; return p && { x: p[0] + r.left + ox, y: p[1] + r.top + oy, s: p[2] }; }, get S() { return S; } };
}

/* — Tendedero — */
function tendedero(caja, ids) {
  caja._fin?.(); let filas = [], cols = 0, vivo = true;
  function arma() {
    const w = caja.clientWidth || innerWidth, n = Math.min(ids.length, w > 1180 ? 4 : w > 680 ? 3 : 2); if (n === cols) return; cols = n; caja.replaceChildren(); filas = [];
    for (let i = 0; i < ids.length; i += n) {
      const f = document.createElement('div'); f.className = 'cuerda';
      f.innerHTML = '<canvas aria-hidden="true"></canvas>' + ids.slice(i, i + n).map(id => { const p = D.producto(id); return `<article class="colgado"><button type="button" class="colgado__foto" data-ficha="${id}" aria-label="Ver ${p.nombre}"><img src="${p.src}" srcset="${p.set}" sizes="(max-width: 40rem) 46vw, 24rem" alt="${p.nombre}. ${p.texto}" loading="lazy" draggable="false"></button><div class="colgado__datos"><h3>${p.nombre}</h3><span>${D.q(p.precio)}</span><button type="button" class="enlace" data-agrega="${id}" aria-label="Agregar ${p.nombre} al carrito">Agregar</button></div></article>`; }).join('');
      caja.append(f); const its = $$('.colgado', f).map(el => ({ el, a: 0, v: 0 })), o = { f, c: $('canvas', f), its, y: 0, v: 0 };
      escena(f, (t, dt) => vivo && mece(o, t, dt)); filas.push(o);
    }
  }
  function mece(o, t, dt) {
    const { w, h, d, r } = lienzo(o.c), x = o.c.getContext('2d'), comba = Math.min(46, w * .045); let empuje = 0;
    const yy = u => comba * 4 * u * (1 - u) + o.y * Math.sin(Math.PI * u) + 8;
    const pasa = P.dedo && Math.abs(P.vy) > Math.abs(P.vx) ? 0 : roce(18); // el dedo que desplaza la página no empuja las fotos
    for (const q of o.its) {
      const b = q.cx = q.el.offsetLeft + q.el.offsetWidth / 2, L = q.el.offsetHeight; q.y = yy(b / w);
      if (!reducido) {
        let f = Math.sin(t * .8 + b * .01) * .16;
        if (P.activo && P.y > r.top && P.y < r.top + L + 60 && Math.abs(P.x - r.left - b) < q.el.offsetWidth * .56) { const pal = limita((P.y - r.top) / L, .1, 1); f -= pasa * .06 * pal; empuje += Math.abs(pasa) * .8; }
        q.v += (f - q.a * 17 - q.v * 1.5) * dt; q.a = limita(q.a + q.v * dt, -.3, .3);
      }
      q.el.style.transform = `translateY(${(q.y - 8).toFixed(2)}px) rotate(${q.a.toFixed(4)}rad)`;
    }
    if (!reducido) { o.v += (empuje * 9 - o.y * 90 - o.v * 5) * dt; o.y += o.v * dt; }
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); const n = 44, ps = []; for (let i = 0; i <= n; i++) ps.push([-20 + (w + 40) * i / n, yy(i / n) + 12, 0]);
    for (let i = 0; i < n; i += 11) D.tallo(x, ps.slice(i, i + 12), 17);
  }
  const coloca = () => { arma(); if (caja.clientWidth) filas.forEach(o => mece(o, performance.now() / 1000, 0)); }; // en su sitio antes del primer cuadro
  coloca(); const ro = new ResizeObserver(coloca); ro.observe(caja); caja._fin = () => { vivo = false; ro.disconnect(); };
}

/* — Inicio — */
D.logo($('#logo'), { fuerza: .5 });
D.carga(['tallo', 'hoja-izq', 'hoja-der', ...TODAS, ...Object.keys(D.papeles).flatMap(p => [`papel-${p}`, `papel-${p}-frente`])]).then(() => {
  const j = Jardin($('#jardin'), valle), cesta = $('#cesta'), mini = $('canvas', cesta), lona = $('.jardin');
  Jardin($('#borde'), borde);
  const pintaCesta = () => { const x = mini.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 192, 192); D.miniRamo(x, 192, ramo.flores, ramo.papel); $('b', cesta).textContent = `${ramo.flores.length} de ${D.MAX} flores`; };
  D.oye('ramo', pintaCesta); pintaCesta();
  lona.addEventListener('click', e => {
    if (e.target.closest('a, .logo')) return; const q = j.cerca(e.clientX, e.clientY);
    if (!q) return j.viento(e.clientX);
    if (ramo.flores.length + vuelos.length >= D.MAX) { j.sacude(q, 6); ramo.flores.length >= D.MAX && ramo.suma(q.f); return; }
    const c = j.corta(q), llega = () => { ramo.suma(c.f); cesta.classList.remove('bota'); void cesta.offsetWidth; cesta.classList.add('bota'); };
    suelta(c.x, c.y, c.f); if (reducido) return llega();
    vuelos.push({ ...c, giro: -1.6, alto: 130, dura: 850, a: () => { const r = mini.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * .35, s: 34 }; }, fin: llega }); sopla();
  });
  new IntersectionObserver(([e]) => cesta.classList.toggle('fuera', !e.isIntersecting), { rootMargin: '-25% 0px' }).observe(lona);
  RamoVivo($('#mano'));
  const mesa = RamoVivo($('#mesa'), { ancho: .94, toca: i => { const p = mesa.pos(i); p && suelta(p.x, p.y, ramo.flores[i]); ramo.quita(i); } });
  D.oye('ramo', o => {
    if (reducido || o?.tipo !== 'suma' || !o.desde || D.vista !== 'ramo') return; const r = o.desde, s = Math.min(r.width, 84);
    vuelos.push({ f: ramo.flores[o.i], x: r.left + r.width / 2, y: r.top + r.height * .4, s, giro: 0, alto: 70, dura: 560, a: () => mesa.pos(o.i) || { x: innerWidth * .3, y: innerHeight * .4, s } }); sopla();
  });
});
D.opcionesRamo($('.taller'));
tendedero($('#destacados'), ['lirios-carmesi', 'arreglo-silvestre', 'arreglo-soleado', 'lirios-rosados'].slice(0, innerWidth > 1180 ? 4 : innerWidth > 680 ? 3 : 2));

/* — Tienda — */
let color = null; const filtros = $('#filtros');
function pintaTienda() {
  filtros.innerHTML = `<button type="button" class="ficha-filtro" data-c="" aria-pressed="${!color}">Todos</button>` + Object.entries(D.colores).map(([k, [n, c]]) => `<button type="button" class="ficha-filtro" data-c="${k}" style="--c:${c}" aria-pressed="${color === k}"><i></i>${n}</button>`).join('');
  const l = D.productos.filter(p => !color || p.colores.includes(color)); $('#hallados').textContent = `${l.length} ${l.length === 1 ? 'arreglo' : 'arreglos'}`; tendedero($('#catalogo'), l.map(p => p.id));
}
filtros.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { color = b.dataset.c || null; pintaTienda(); $(`[data-c="${color || ''}"]`, filtros).focus(); } });
pintaTienda();
D.inicia();
}
