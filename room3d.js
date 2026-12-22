/* Комната в 3D. Все размеры в метрах. Освещение считается на процессоре в карты света,
   поэтому кадр рисуется только при изменении и телефон не греется. */
import * as T from './vendor/three.js';

const H = 2.8, PI = Math.PI;
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const rnd = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(7);
const tex = (c, rep) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t; };

/* ---------- материалы, нарисованные кодом ---------- */
const wood = tex(canvas(1024, 1024, (g, w, h) => {           // 2,4 × 2,4 м паркетной доски
  const row = h / 14;
  for (let y = 0; y < 14; y++) for (let x = -1, o = (y * 397) % 512; x < 3; x++) {
    const l = 44 + rnd() * 12, X = x * 512 + o;
    g.fillStyle = `hsl(${27 + rnd() * 5},${34 + rnd() * 8}%,${l}%)`; g.fillRect(X, y * row, 512, row);
    for (let k = 0; k < 16; k++) { g.strokeStyle = `rgba(60,34,16,${rnd() * .16})`; g.beginPath(); const a = y * row + rnd() * row; g.moveTo(X, a); g.bezierCurveTo(X + 170, a + rnd() * 8 - 4, X + 340, a + rnd() * 8 - 4, X + 512, a); g.stroke(); }
    g.fillStyle = 'rgba(30,16,8,.55)'; g.fillRect(X, y * row, 2, row); g.fillRect(X, y * row, 512, 1.5);
  }
}), true);
const linen = tex(canvas(256, 256, (g, w, h) => {
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 256; i += 2) { g.fillStyle = `rgba(90,75,55,${.05 + rnd() * .16})`; g.fillRect(i, 0, 1, h); g.fillStyle = `rgba(90,75,55,${.05 + rnd() * .16})`; g.fillRect(0, i, w, 1); }
}), true);
const rugT = tex(canvas(256, 256, (g, w, h) => {
  g.fillStyle = '#cfc4b5'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { g.fillStyle = rnd() > .5 ? 'rgba(255,250,240,.22)' : 'rgba(90,70,50,.16)'; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
  g.strokeStyle = 'rgba(120,96,72,.6)'; g.lineWidth = 5; g.strokeRect(14, 14, w - 28, h - 28);
}));
const art = tex(canvas(128, 160, (g, w, h) => {
  g.fillStyle = '#efe8dd'; g.fillRect(0, 0, w, h); g.fillStyle = '#b87548'; g.beginPath(); g.arc(74, 62, 30, 0, 7); g.fill();
  g.fillStyle = '#5b4a3f'; g.beginPath(); g.moveTo(0, 160); g.quadraticCurveTo(40, 78, 128, 118); g.lineTo(128, 160); g.fill();
}));
const sky = day => tex(canvas(512, 384, (g, w, h) => {
  const a = g.createLinearGradient(0, 0, 0, h); (day ? ['#9cc6ea', '#dcebf5', '#eef3f2'] : ['#14213c', '#33456a', '#b98264']).forEach((c, i) => a.addColorStop([0, .55, .85][i], c));
  g.fillStyle = a; g.fillRect(0, 0, w, h);
  g.fillStyle = day ? '#a9bccb' : '#26324b'; g.beginPath(); g.moveTo(0, 270); [40, 110, 190, 270, 350, 430, 512].forEach((x, i) => g.lineTo(x, [235, 205, 245, 200, 240, 212, 250][i])); g.lineTo(512, 384); g.lineTo(0, 384); g.fill();
  for (let i = 0; i < 13; i++) { const x = i * 42 - 10, t = 262 + rnd() * 50; g.fillStyle = day ? `hsl(35,12%,${66 + rnd() * 14}%)` : '#151b2a'; g.fillRect(x, t, 38, 200);
    for (let y = t + 8; y < h; y += 13) for (let q = 5; q < 34; q += 10) { g.fillStyle = day ? '#7f8d99' : rnd() > .55 ? '#ffcf86' : '#232c40'; g.fillRect(x + q, y, 5, 7); } }
}));
const SKY = { day: sky(true), eve: sky(false) };
const radial = tex(canvas(128, 128, g => { const a = g.createRadialGradient(64, 64, 0, 64, 64, 64); a.addColorStop(0, 'rgba(255,255,255,1)'); a.addColorStop(.25, 'rgba(255,255,255,.42)'); a.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = a; g.fillRect(0, 0, 128, 128); }));
const band = tex(canvas(8, 128, g => { const a = g.createLinearGradient(0, 0, 0, 128); a.addColorStop(0, 'rgba(255,255,255,0)'); a.addColorStop(.5, 'rgba(255,255,255,1)'); a.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = a; g.fillRect(0, 0, 8, 128); }));

export function createRoom(box) {
  const R = new T.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
  R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1;
  R.setClearColor('#1b1613'); box.append(R.domElement);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(60, 1, .05, 80);
  const hemi = new T.HemisphereLight('#fff6e8', '#8d7763', 1), sun = new T.DirectionalLight('#fff3e0', 1); sun.position.set(.6, 3, 2); scene.add(hemi, sun);
  let room = null, up = null, down = null, S = null, yaw = 0, pitch = 0, raf = 0, dirty = false;

  const lam = (c, o) => new T.MeshLambertMaterial({ color: c, ...o });
  const M = { sofa: lam('#a49a8f'), pillow: lam('#b87548'), pillow2: lam('#e9e0d4'), oak: lam('#a97c55'), dark: lam('#2a2624'), white: lam('#f3efe9'), leaf: lam('#5f7a4c'), pot: lam('#d8d0c6'), rug: lam('#ffffff', { map: rugT }), art: lam('#ffffff', { map: art }), curtain: lam('#d9cfc2', { side: T.DoubleSide }) };
  const glow = (map, c, o) => new T.MeshBasicMaterial({ map, color: c, opacity: o, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false });
  const LAMP = new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), LED = new T.MeshBasicMaterial({ color: '#ffe3b0', toneMapped: false });
  const G = { spot: glow(radial, '#ffe9c8', .55), line: glow(band, '#fff4e2', .42), led: glow(band, '#ffcf8a', .5) };

  /* карта света одной поверхности */
  function light(mesh, w, h, kind, L) {
    const nx = 64, ny = 48, a = new Uint16Array(nx * ny * 4), p = new T.Vector3(), n = new T.Vector3(0, 0, 1).applyEuler(mesh.rotation), half = T.DataUtils.toHalfFloat;
    mesh.updateMatrixWorld();
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const u = i / (nx - 1), v = j / (ny - 1);
      p.set((u - .5) * w, (v - .5) * h, 0); mesh.localToWorld(p);
      let e = L.amb * (kind === 'ceil' ? 1.12 : 1), warm = 0;
      if (kind !== 'ceil') for (const s of L.src) {
        const dx = p.x - s.x, dy = p.y - H, dz = p.z - s.z, r2 = Math.max(.12, dx * dx + dy * dy + dz * dz), r = Math.sqrt(r2), cs = -dy / r, cr = -(dx * n.x + dy * n.y + dz * n.z) / r;
        if (cs > 0 && cr > 0) e += s.p * (s.spot ? cs * cs * cs * cs * cs : cs) * cr / r2;
      }
      if (L.fl) { const ed = Math.min(u * w, (1 - u) * w, v * h, (1 - v) * h); warm = kind === 'wall' ? 1.15 * Math.exp(-(H - p.y) / .3) + .1 : kind === 'ceil' ? .55 * Math.exp(-ed / .16) + .06 : .1; }
      if (L.day) { const dz = p.z + S.L / 2, k = 1 / (1 + (dz * dz * .3 + p.x * p.x * .22)); e += kind === 'floor' ? .75 * k : kind === 'ceil' ? .3 * k : .22 * k; }
      // мягкие тени в углах
      const c = d => 1 - .3 * Math.exp(-d / .22); let ao = c(u * w) * c((1 - u) * w);
      ao *= kind === 'wall' ? c(p.y) * (L.fl ? 1 : c(H - p.y)) : c(v * h) * c((1 - v) * h);
      if (L.fl && kind === 'ceil') ao = 1;
      if (kind === 'floor') for (const q of L.shade) { const ox = Math.max(0, Math.abs(p.x - q[0]) - q[2] / 2), oz = Math.max(0, Math.abs(p.z - q[1]) - q[3] / 2); ao *= 1 - .6 * Math.exp(-Math.hypot(ox, oz) / .16); }
      const k = (j * nx + i) * 4; e *= ao; warm *= ao;
      a[k] = half((e * L.tint[0] + warm) * PI); a[k + 1] = half((e * L.tint[1] + warm * .76) * PI); a[k + 2] = half((e * L.tint[2] + warm * .46) * PI); a[k + 3] = half(1);
    }
    const t = new T.DataTexture(a, nx, ny, T.RGBAFormat, T.HalfFloatType); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t;
  }

  function build() {
    if (room) { room.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.userData.own) { o.material.lightMap && o.material.lightMap.dispose(); o.material.map && o.userData.tex && o.material.map.dispose(); o.material.dispose(); } }); scene.remove(room, up, down); }
    const { W, L } = S, g = room = new T.Group(), drop = S.fl ? .07 : 0, HC = H - drop;
    const add = (geo, mat, x, y, z, parent = g) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
    const rb = (w, h, d, mat, x, y, z, parent, r = .04) => add(new T.RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)), mat, x, y, z, parent);
    const bx = (w, h, d, mat, x, y, z, parent) => add(new T.BoxGeometry(w, h, d), mat, x, y, z, parent);

    /* мебель в настоящих размерах: по ней видно, насколько комната велика */
    const F = new T.Group(), shade = []; g.add(F);
    const zc = Math.max(-L / 2 + 1.9, Math.min(-.1, -L / 2 + 2.6)), living = W >= 2.8 && L >= 3, xw = Math.min(W, 5.4) / 2;   // в широкой комнате диван стоит ближе к центру
    if (living) {
      const s = new T.Group(); s.position.set(-xw + .52, 0, zc); F.add(s); shade.push([-xw + .52, zc, .8, 2]);
      rb(.92, .26, 2.15, M.sofa, 0, .25, 0, s); rb(.24, .62, 2.15, M.sofa, -.34, .47, 0, s, .08);
      [-1, 1].forEach(k => { rb(.92, .5, .2, M.sofa, 0, .33, k * 1.0, s, .07); rb(.68, .16, .88, M.sofa, .08, .45, k * .45, s, .06); rb(.2, .42, .8, M.sofa, -.2, .7, k * .45, s, .08); });
      const p1 = rb(.14, .4, .4, M.pillow, .0, .7, -.68, s, .07), p2 = rb(.14, .38, .38, M.pillow2, .02, .68, .66, s, .07); p1.rotation.z = p2.rotation.z = .3;
      const rw = Math.min(2, W - 1.7); bx(rw, .015, 2.5, M.rug, -xw + 1.15 + rw / 2 - .3, .008, zc, F);
      if (W >= 3.2) { const tx = -xw + 1.62; shade.push([tx, zc, .45, .8]); add(new T.CylinderGeometry(.36, .36, .035, 40), M.oak, tx, .4, zc, F); add(new T.CylinderGeometry(.13, .2, .38, 28), M.dark, tx, .2, zc, F); add(new T.CylinderGeometry(.05, .035, .12, 20), M.white, tx + .08, .48, zc + .1, F); }
      [-.36, .36].forEach(k => { const f = bx(.025, .72, .56, M.dark, -W / 2 + .02, 1.62, zc + k, F); const a = add(new T.PlaneGeometry(.5, .66), M.art, .014, 0, 0, f); a.rotation.y = PI / 2; });
    }
    if (W >= 1.9 && L >= 2.2) {                                                // тумба и телевизор
      const tz = living ? zc : -L / 2 + 1.4, x = W / 2 - .2; shade.push([x, tz, .34, 1.5]);
      rb(.36, .34, 1.6, M.oak, x, .33, tz, F, .015); bx(.3, .16, 1.4, M.dark, x, .08, tz, F);
      if (living) rb(.04, .7, 1.24, M.dark, W / 2 - .03, 1.28, tz, F, .01);
    }
    if (W >= 2.4) {                                                             // растение
      const px = W / 2 - .34, pz = -L / 2 + .36; shade.push([px, pz, .25, .25]); add(new T.CylinderGeometry(.16, .12, .32, 24), M.pot, px, .16, pz, F);
      for (let i = 0; i < 15; i++) { const a = i * 2.4, q = .1 + (i % 4) * .045, m = add(new T.SphereGeometry(.1, 10, 8), M.leaf, px + Math.cos(a) * q, .55 + i * .055, pz + Math.sin(a) * q, F); m.scale.set(.55, 1.7, .14); m.rotation.set(Math.sin(a) * .7, -a, Math.cos(a) * -.7); }
    }
    if (L >= 6.8 && W >= 3.4) {                                                 // обеденная зона
      const x = W / 2 - 1.35, z = Math.min(L / 2 - 2.6, zc + 3.1); shade.push([x, z, .9, 1.4]);
      rb(.85, .04, 1.5, M.oak, x, .74, z, F, .015); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { bx(.05, .72, .05, M.dark, x + a * .36, .36, z + b * .66, F);
        const c = new T.Group(); c.position.set(x + a * .62, 0, z + b * .36); F.add(c); rb(.42, .05, .42, M.pillow2, 0, .46, 0, c, .02); rb(.04, .42, .4, M.pillow2, a * .2, .7, 0, c, .02); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([q, w]) => bx(.03, .45, .03, M.dark, q * .17, .225, w * .17, c)); });
    }

    /* источники света */
    const src = S.spots.map(([x, z]) => ({ x, z, p: 1.15, spot: 1 }));
    S.segs.forEach(([a, b, c, d]) => { const len = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(len / .45)); for (let i = 0; i < n; i++) { const q = (i + .5) / n; src.push({ x: a + (c - a) * q, z: b + (d - b) * q, p: .62 * len / n }); } });
    const flux = S.spots.length * .5 + S.m * .85 + (S.fl ? 2 * (W + L) * .16 : 0), dens = flux / (W * L);
    const amb = (S.day ? .46 : .16) + (S.day ? .34 : .62) * (1 - Math.exp(-dens * 1.7));
    const Lt = { src, fl: S.fl, day: S.day, shade, amb, tint: S.day ? [1, .985, .96] : [1, .955, .89] };
    hemi.intensity = .35 + amb * 2.5; sun.intensity = .2 + amb * 1.6;

    /* стены, пол, потолок */
    const surf = (w, h, x, y, z, rx, ry, kind, o) => { const m = add(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial(o), x, y, z); m.rotation.set(rx, ry, 0); m.material.lightMap = light(m, w, h, kind, Lt); m.userData.own = true; return m; };
    const own = (t, w, h, k) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(w / k, h / k); return c; };
    const wall = { color: '#d9cfc3' };
    surf(W, H, 0, H / 2, -L / 2, 0, 0, 'wall', { color: '#cbbdac' });
    surf(L, H, -W / 2, H / 2, 0, 0, PI / 2, 'wall', wall); surf(L, H, W / 2, H / 2, 0, 0, -PI / 2, 'wall', wall); surf(W, H, 0, H / 2, L / 2, 0, PI, 'wall', wall);
    const fl = surf(W, L, 0, 0, 0, -PI / 2, 0, 'floor', { map: own(wood, W, L, 2.4), transparent: true, opacity: .88 }); fl.userData.tex = 1;
    const op = { gloss: .7, satin: .93 }[S.fin] || 1, gap = S.fl ? .05 : 0;
    const ce = surf(W - 2 * gap, L - 2 * gap, 0, HC, 0, PI / 2, 0, 'ceil', { color: S.color, transparent: op < 1, opacity: op, ...(S.fin === 'fabric' ? { map: own(linen, W, L, .55) } : {}) }); ce.userData.tex = S.fin === 'fabric' ? 1 : 0;

    // плинтус, окно, шторы
    const bh = .08; bx(W, bh, .015, M.white, 0, bh / 2, -L / 2 + .008); [-1, 1].forEach(k => bx(.015, bh, L, M.white, k * (W / 2 - .008), bh / 2, 0));
    const ww = Math.min(2.2, W * .5), wh = 1.55, wy = 1.6, wz = -L / 2;
    add(new T.PlaneGeometry(ww, wh), new T.MeshBasicMaterial({ map: S.day ? SKY.day : SKY.eve, color: S.day ? '#ffffff' : '#c9c9d6' }), 0, wy, wz + .012).userData.own = 1;
    [[0, wh / 2, ww + .1, .06], [0, -wh / 2, ww + .1, .06], [-ww / 2, 0, .06, wh], [ww / 2, 0, .06, wh], [0, 0, .05, wh]].forEach(([x, y, w, h]) => bx(w, h, .06, M.white, x, wy + y, wz + .03));
    bx(ww + .24, .035, .2, M.white, 0, wy - wh / 2 - .04, wz + .1);
    const cw = Math.min(.55, (W - ww) / 2 + .1);
    [-1, 1].forEach(k => { const q = new T.PlaneGeometry(cw, HC - .04, 60, 1), a = q.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin((a.getX(i) / cw + .5) * PI * 13) * .035); q.computeVertexNormals(); add(q, M.curtain, k * (ww / 2 + cw / 2 - .1), (HC + .0) / 2, wz + .16); });

    /* свет и узлы на потолке */
    const lay = (geo, mat, x, y, z, o = 3) => { const m = add(geo, mat, x, y, z); m.rotation.x = PI / 2; m.renderOrder = o; return m; };
    const rim = new T.MeshBasicMaterial({ color: S.black ? '#161412' : '#f4f1ec' }); let first = true;
    S.spots.forEach(([x, z]) => {
      const a = lay(new T.RingGeometry(.043, .06, 32), rim, x, HC - .006, z, 4); if (first) { a.userData.own = 1; first = false; }
      lay(new T.CircleGeometry(.044, 28), LAMP, x, HC - .005, z, 4); lay(new T.CircleGeometry(.34, 32), G.spot, x, HC - .004, z);
    });
    S.segs.forEach(([a, b, c, d]) => { const len = Math.hypot(c - a, d - b), an = Math.atan2(d - b, c - a), x = (a + c) / 2, z = (b + d) / 2;
      const t = lay(new T.PlaneGeometry(len + .035, .04), LAMP, x, HC - .005, z, 4); t.rotation.z = an; const h = lay(new T.PlaneGeometry(len + .1, .42), G.line, x, HC - .004, z); h.rotation.z = an; });
    if (S.fl) { [-1, 1].forEach(k => { bx(W, .03, .012, LED, 0, H - .03, k * (L / 2 - .008)); bx(.012, .03, L, LED, k * (W / 2 - .008), H - .03, 0); }); }
    if (S.tp) { const e = gap + .008; [-1, 1].forEach(k => { bx(W - 2 * gap, .012, .016, M.dark, 0, HC - .004, k * (L / 2 - e)); bx(.016, .012, L - 2 * gap, M.dark, k * (W / 2 - e), HC - .004, 0); }); }

    /* отражения: зеркальная копия комнаты над глянцем и под лаком пола */
    scene.add(g);
    up = op < 1 ? g.clone() : new T.Group(); if (op < 1) { up.children[g.children.indexOf(ce)].visible = false; up.scale.y = -1; up.position.y = 2 * HC; }
    down = g.clone(); down.children[g.children.indexOf(fl)].visible = false; down.scale.y = -1; scene.add(up, down);
    g.userData.F = F;
  }

  function frame() {
    raf = 0; if (!S) return; if (dirty) { const t = performance.now(); build(); box.dataset.ms = Math.round(performance.now() - t); dirty = false; }
    const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(w, h); cam.aspect = w / h;
    const top = S.view === 'top'; room.userData.F.visible = !top; down.visible = !top;
    if (top) {
      cam.fov = 28; const t = Math.tan(cam.fov * PI / 360), fit = (a, b) => Math.max(b / 2 / t, a / 2 / t / cam.aspect) * 1.24;
      cam.up.set(0, 0, -1); cam.position.set(0, H - Math.max(fit(S.W, S.L), fit(4, 4)), 0); cam.lookAt(0, H, 0);
    } else {
      cam.fov = Math.min(68, 2 * Math.atan(Math.tan(42 * PI / 180) / cam.aspect) * 180 / PI); cam.up.set(0, 1, 0);
      const z = S.L / 2 + (Math.min(1.7, S.W * .2) + .15) * Math.max(0, 1 - Math.abs(yaw) / .5) - .15; cam.position.set(0, 1.35, z);
      cam.lookAt(Math.sin(yaw) * 5, 1.35 + Math.tan(.1 + pitch) * 5, z - Math.cos(yaw) * 5);
    }
    cam.updateProjectionMatrix(); R.render(scene, cam);
    if (top && S.labels) { const q = (x, z) => { const p = new T.Vector3(x, H, z).project(cam); return [(p.x + 1) / 2 * w, (1 - p.y) / 2 * h]; }; S.labels(q(0, S.L / 2), q(-S.W / 2, 0)); }
  }
  const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };
  new ResizeObserver(ask).observe(box);
  let px = null;
  box.addEventListener('pointerdown', e => { px = [e.clientX, e.clientY, yaw, pitch]; });
  addEventListener('pointermove', e => { if (!px || !S || S.view === 'top') return; yaw = Math.max(-.6, Math.min(.6, px[2] - (e.clientX - px[0]) * .004)); if (e.pointerType === 'mouse') pitch = Math.max(-.3, Math.min(.35, px[3] + (e.clientY - px[1]) * .003)); ask(); });
  ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => { px = null; }));
  return { draw(s) { S = s; dirty = true; ask(); } };
}
