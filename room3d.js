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
  for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(90,75,55,${rnd() * .05})`; const q = rnd() > .5; g.fillRect(rnd() * w, rnd() * h, q ? 4 : 1, q ? 1 : 4); }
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
  let room = null, up = null, down = null, S = null, yaw = 0, pitch = 0, raf = 0, dirty = false, plainM = [];

  const lam = (c, o) => new T.MeshLambertMaterial({ color: c, ...o });
  const M = { sofa: lam('#a49a8f'), pillow: lam('#b87548'), pillow2: lam('#e9e0d4'), oak: lam('#a97c55'), dark: lam('#2a2624'), white: lam('#f3efe9'), leaf: lam('#5f7a4c'), pot: lam('#d8d0c6'), rug: lam('#ffffff', { map: rugT }), art: lam('#ffffff', { map: art }), curtain: lam('#d9cfc2', { side: T.DoubleSide }) };
  const glow = (map, c, o) => new T.MeshBasicMaterial({ map, color: c, opacity: o, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false });
  const LAMP = new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), LED = new T.MeshBasicMaterial({ color: '#ffe3b0', toneMapped: false });
  const G = { spot: glow(radial, '#ffe9c8', .16), line: glow(band, '#fff4e2', .16), shade: new T.MeshBasicMaterial({ map: radial, color: '#2a211a', transparent: true, opacity: .4, depthWrite: false }), rim: new T.MeshBasicMaterial({ color: '#d9d4cc' }), edge: new T.MeshBasicMaterial({ color: '#8d867e' }) };

  /* ---------- свет ----------
     Прямой свет от ламп и окна плюс свет, отражённый полом и стенами. Потолок освещён почти только
     отражённым светом, как в жизни: поэтому у него мягкие переходы и тёплый оттенок от паркета. */
  function direct(p, n, kind, L, ed) {
    let e = 0, w = 0;
    if (kind !== 'ceil') for (const s of L.src) {
      const dx = p.x - s.x, dy = p.y - H, dz = p.z - s.z, r2 = Math.max(.1, dx * dx + dy * dy + dz * dz), r = Math.sqrt(r2), cs = -dy / r, cr = -(dx * n.x + dy * n.y + dz * n.z) / r;
      if (cs > 0 && cr > 0) e += s.p * (s.spot ? cs * cs * cs * cs : cs) * cr / r2;
    }
    for (const s of L.win) {
      const dx = p.x - s[0], dy = p.y - s[1], dz = p.z - s[2], r2 = Math.max(.3, dx * dx + dy * dy + dz * dz), r = Math.sqrt(r2), cs = dz / r, cr = -(dx * n.x + dy * n.y + dz * n.z) / r;
      if (cs > 0 && cr > 0) e += s[3] * cs * cr / r2;
    }
    if (L.fl) w = kind === 'wall' ? 1.5 * Math.exp(-(H - p.y) / .16) + .5 * Math.exp(-(H - p.y) / .6) : kind === 'ceil' ? .1 * Math.exp(-ed / .1) : 0;
    return [e, w];
  }
  const ALB = { floor: [.42, .29, .18], wall: [.7, .64, .57] };
  const WARM = [1, .74, .45];
  function bounce(P, n, L) {
    const o = [0, 0, 0];
    for (const q of L.patch) {
      const dx = q.p.x - P.x, dy = q.p.y - P.y, dz = q.p.z - P.z, r2 = dx * dx + dy * dy + dz * dz, r = Math.sqrt(r2) + 1e-4;
      const c1 = (dx * n.x + dy * n.y + dz * n.z) / r, c2 = -(dx * q.n.x + dy * q.n.y + dz * q.n.z) / r;
      if (c1 > 0 && c2 > 0) { const f = c1 * c2 * q.a / (PI * r2 + q.a); o[0] += q.c[0] * f; o[1] += q.c[1] * f; o[2] += q.c[2] * f; }
    }
    return o;
  }
  /* крупные площадки, которые отражают свет дальше */
  function patches(list, L) {
    L.patch = [];
    for (const [m, w, h, kind] of list) {
      if (kind === 'ceil') continue; m.updateMatrixWorld(); const n = new T.Vector3(0, 0, 1).applyEuler(m.rotation), nx = 8, ny = kind === 'floor' ? 8 : 4;
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const p = m.localToWorld(new T.Vector3(((i + .5) / nx - .5) * w, ((j + .5) / ny - .5) * h, 0)), [e, q] = direct(p, n, kind, L, 1), A = ALB[kind];
        L.patch.push({ p, n, a: w * h / nx / ny, c: [0, 1, 2].map(k => A[k] * (e * L.tint[k] + q * WARM[k] * .8)) });
      }
    }
  }
  function light(mesh, w, h, kind, L) {
    const nx = 64, ny = 48, gx = 14, gy = 11, a = new Uint16Array(nx * ny * 4), p = new T.Vector3(), n = new T.Vector3(0, 0, 1).applyEuler(mesh.rotation), half = T.DataUtils.toHalfFloat, B = [];
    mesh.updateMatrixWorld();
    for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) B.push(bounce(mesh.localToWorld(p.set((i / (gx - 1) - .5) * w * .985, (j / (gy - 1) - .5) * h * .985, 0)), n, L));
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const u = i / (nx - 1), v = j / (ny - 1), ed = Math.min(u * w, (1 - u) * w, v * h, (1 - v) * h);
      mesh.localToWorld(p.set((u - .5) * w, (v - .5) * h, 0));
      const [e, q] = direct(p, n, kind, L, ed);
      const X = Math.min(gx - 1.001, u * (gx - 1)), Y = Math.min(gy - 1.001, v * (gy - 1)), x0 = X | 0, y0 = Y | 0, fx = X - x0, fy = Y - y0, k0 = y0 * gx + x0;
      const c = d => 1 - .2 * Math.exp(-d / .14); let ao = 1;
      if (kind === 'wall') ao = c(u * w) * c((1 - u) * w) * c(p.y) * (L.fl ? 1 : c(H - p.y)); else if (kind === 'floor' || !L.fl) ao = c(ed);
      if (kind === 'floor') for (const s of L.shade) { const ox = Math.max(0, Math.abs(p.x - s[0]) - s[2] / 2), oz = Math.max(0, Math.abs(p.z - s[1]) - s[3] / 2); ao *= 1 - .6 * Math.exp(-Math.hypot(ox, oz) / .16); }
      const k = (j * nx + i) * 4;
      for (let z = 0; z < 3; z++) {
        const b = (B[k0][z] * (1 - fx) + B[k0 + 1][z] * fx) * (1 - fy) + (B[k0 + gx][z] * (1 - fx) + B[k0 + gx + 1][z] * fx) * fy;
        a[k + z] = half(((b * 1.35 + e * L.tint[z] + L.base * L.tint[z]) * L.gain * (z === 0 ? 1 : z === 1 ? L.wb[0] : L.wb[1]) + q * WARM[z] * .75) * ao * PI);
      }
      a[k + 3] = half(1);
    }
    const t = new T.DataTexture(a, nx, ny, T.RGBAFormat, T.HalfFloatType); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t;
  }

  /* ---------- отражения ----------
     Зеркальная комната рисуется в отдельную картинку, а полотно и лак пола берут из неё цвет:
     сильнее под скользящим углом (Френель), у сатина ещё и размыто. */
  const target = () => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
  const RT = { up: target(), down: target() }, RES = { value: new T.Vector2(1, 1) };
  const shiny = (mat, rt, f0, f1, pw, lod, wob) => {
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { tRef: { value: rt.texture }, uRes: RES, uF: { value: new T.Vector4(f0, f1, pw, lod) }, uWob: { value: wob } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform sampler2D tRef;uniform vec2 uRes;uniform vec4 uF;uniform float uWob;')
        .replace('#include <opaque_fragment>', `
          vec3 V=normalize(cameraPosition-vW);float F=uF.x+uF.y*pow(1.-abs(V.y),uF.z);
          vec2 q=gl_FragCoord.xy/uRes+uWob*vec2(sin(vW.x*2.1+vW.z*1.3)+.5*sin(vW.z*3.7),sin(vW.z*1.9-vW.x*1.1));
          vec3 rf=vec3(0.);float R=uF.w>0.?exp2(uF.w)*.9:0.;
          for(int i=0;i<12;i++){float a=float(i)*2.39996,d=sqrt((float(i)+.5)/12.)*R;rf+=textureLod(tRef,q+vec2(cos(a),sin(a))*d/uRes,uF.w).rgb;}
          outgoingLight=mix(outgoingLight,rf/12.,clamp(F,0.,1.));
          #include <opaque_fragment>`);
    };
    mat.customProgramCacheKey = () => 'shiny'; return mat;
  };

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
    const ww = Math.min(2.2, W * .5), wh = 1.55, wy = 1.6, wz = -L / 2, win = [];
    if (S.day) for (const x of [-.33, 0, .33]) for (const y of [-.25, .25]) win.push([x * ww, wy + y * wh, wz, 1.5 * ww * wh / 6]);
    const Lt = { src, win, fl: S.fl, shade, base: S.day ? .06 : .03, tint: S.day ? [1, 1, 1] : [1, .95, .87], gain: 1, wb: [1, 1] };

    /* стены, пол, потолок */
    const list = [], surf = (w, h, x, y, z, rx, ry, kind, o) => { const m = add(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial(o), x, y, z); m.rotation.set(rx, ry, 0); m.userData.own = true; m.material.dithering = true; list.push([m, w, h, kind]); return m; };
    const own = (t, w, h, k) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(w / k, h / k); return c; };
    const wall = { color: '#cdc1b3' };
    surf(W, H, 0, H / 2, -L / 2, 0, 0, 'wall', { color: '#bfb09e' });
    surf(L, H, -W / 2, H / 2, 0, 0, PI / 2, 'wall', wall); surf(L, H, W / 2, H / 2, 0, 0, -PI / 2, 'wall', wall); surf(W, H, 0, H / 2, L / 2, 0, PI, 'wall', wall);
    const fl = surf(W, L, 0, 0, 0, -PI / 2, 0, 'floor', { map: own(wood, W, L, 2.4), }); fl.userData.tex = 1; shiny(fl.material, RT.down, .035, .5, 3, 2.2, 0);
    const gap = S.fl ? .05 : 0;
    const ce = surf(W - 2 * gap, L - 2 * gap, 0, HC, 0, PI / 2, 0, 'ceil', { color: S.color, ...(S.fin === 'fabric' ? { map: own(linen, W, L, .5) } : {}) }); ce.userData.tex = S.fin === 'fabric' ? 1 : 0;
    const mirror = S.fin !== 'fabric' && S.fin !== 'mat';
    if (S.fin === 'gloss') shiny(ce.material, RT.up, .34, .64, 2, 0, .0016); else if (mirror) shiny(ce.material, RT.up, S.fin === 'satin' ? .12 : .03, S.fin === 'satin' ? .55 : .22, 2.8, S.fin === 'satin' ? 4 : 4.6, 0);
    /* экспозиция как у камеры: белый потолок должен выглядеть белым, но без света вечером темно */
    patches(list, Lt);
    const mid = [[0, 0], [.3, .3], [-.3, .3], [.3, -.3], [-.3, -.3]].map(([x, z]) => bounce(new T.Vector3(x * W, HC, z * L), new T.Vector3(0, -1, 0), Lt)).reduce((a, b) => a.map((v, i) => v + b[i] / 5), [0, 0, 0]).map((v, i) => v * 1.35 + Lt.base * Lt.tint[i]);
    const goal = S.day ? 1.03 : 1.06 - Math.min(.3, S.m * .05) - (S.fl ? .1 : 0);   // рядом с линиями потолок темнее, чтобы свет читался
    Lt.gain = goal / (mid[0] + (S.day ? .03 : .06)); Lt.wb = [Math.pow(mid[0] / mid[1], .92), Math.pow(mid[0] / mid[2], .92)];
    for (const [m, w, h, kind] of list) m.material.lightMap = light(m, w, h, kind, Lt);
    const lev = Math.min(1, mid[0] * Lt.gain / goal + (S.fl ? .15 : 0)); hemi.intensity = .25 + 1.75 * lev; sun.intensity = .1 + 1.1 * lev;

    // плинтус, окно, шторы
    const bh = .08; bx(W, bh, .015, M.white, 0, bh / 2, -L / 2 + .008); [-1, 1].forEach(k => bx(.015, bh, L, M.white, k * (W / 2 - .008), bh / 2, 0));
    add(new T.PlaneGeometry(ww, wh), new T.MeshBasicMaterial({ map: S.day ? SKY.day : SKY.eve, color: S.day ? '#ffffff' : '#c9c9d6' }), 0, wy, wz + .012).userData.own = 1;
    [[0, wh / 2, ww + .1, .06], [0, -wh / 2, ww + .1, .06], [-ww / 2, 0, .06, wh], [ww / 2, 0, .06, wh], [0, 0, .05, wh]].forEach(([x, y, w, h]) => bx(w, h, .06, M.white, x, wy + y, wz + .03));
    bx(ww + .24, .035, .2, M.white, 0, wy - wh / 2 - .04, wz + .1);
    const cw = Math.min(.55, (W - ww) / 2 + .1);
    [-1, 1].forEach(k => { const q = new T.PlaneGeometry(cw, HC - .04, 60, 1), a = q.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin((a.getX(i) / cw + .5) * PI * 13) * .035); q.computeVertexNormals(); add(q, M.curtain, k * (ww / 2 + cw / 2 - .1), (HC + .0) / 2, wz + .16); });

    /* свет и узлы на потолке */
    const lay = (geo, mat, x, y, z, o = 3) => { const m = add(geo, mat, x, y, z); m.rotation.x = PI / 2; m.renderOrder = o; return m; };
    const flat = new T.Group(); g.add(flat); const top = m => { flat.add(m); return m; };
    S.spots.forEach(([x, z]) => {
      if (S.black) {                                                          // накладной чёрный цилиндр
        add(new T.CylinderGeometry(.042, .042, .1, 28), M.dark, x, HC - .05, z); top(lay(new T.CircleGeometry(.033, 24), LAMP, x, HC - .101, z, 4)); top(lay(new T.CircleGeometry(.12, 28), G.shade, x, HC - .003, z));
      } else {                                                                // встроенный: выпуклое кольцо, матовая линза, тень от кольца
        top(lay(new T.CircleGeometry(.1, 32), G.shade, x, HC - .002, z)); const t = top(lay(new T.TorusGeometry(.05, .009, 10, 36), G.rim, x, HC - .003, z, 4)); t.scale.z = .8;
        top(lay(new T.CircleGeometry(.045, 28), LAMP, x, HC - .005, z, 4)); top(lay(new T.CircleGeometry(.17, 32), G.spot, x, HC - .0035, z));
      }
    });
    S.segs.forEach(([a, b, c, d]) => { const len = Math.hypot(c - a, d - b), an = Math.atan2(d - b, c - a), x = (a + c) / 2, z = (b + d) / 2;
      const strip = (l, w, m, dy, o) => { const t = top(lay(new T.PlaneGeometry(l, w), m, x, HC - dy, z, o)); t.rotation.z = an; };
      strip(len + .046, .046, G.edge, .003, 4); strip(len + .034, .034, LAMP, .005, 5); strip(len + .06, .15, G.line, .002, 3); });
    // край полотна: белая вставка и тонкая тень у стены
    if (!S.fl && !S.tp) [-1, 1].forEach(k => { bx(W, .008, .012, G.rim, 0, HC - .004, k * (L / 2 - .006)); bx(.012, .008, L, G.rim, k * (W / 2 - .006), HC - .004, 0); });
    if (S.fl) { [-1, 1].forEach(k => { bx(W, .03, .012, LED, 0, H - .03, k * (L / 2 - .008)); bx(.012, .03, L, LED, k * (W / 2 - .008), H - .03, 0); }); }
    if (S.tp) { const e = gap + .008; [-1, 1].forEach(k => { bx(W - 2 * gap, .012, .016, M.dark, 0, HC - .004, k * (L / 2 - e)); bx(.016, .012, L - 2 * gap, M.dark, k * (W / 2 - e), HC - .004, 0); }); }

    /* отражения: зеркальная копия комнаты над глянцем и под лаком пола */
    scene.add(g);
    const copy = (hide, plain) => { const c = g.clone(); c.children[g.children.indexOf(hide)].visible = false; const m = c.children[g.children.indexOf(plain)], o = m.material; m.material = new T.MeshBasicMaterial({ color: o.color, map: o.map, lightMap: o.lightMap }); plainM.push(m.material); return c; };
    plainM.forEach(m => m.dispose()); plainM = [];
    up = new T.Group(); if (mirror) { up = copy(ce, fl); up.children[g.children.indexOf(flat)].visible = false; up.scale.y = -1; up.position.y = 2 * HC; }
    down = copy(fl, ce); down.scale.y = -1; scene.add(up, down); Object.assign(g.userData, { ce, fl, flat, mirror });
    g.userData.F = F;
  }

  function frame() {
    raf = 0; if (!S) return; if (dirty) { const t = performance.now(); build(); box.dataset.ms = Math.round(performance.now() - t); dirty = false; }
    const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(w, h); cam.aspect = w / h;
    const top = S.view === 'top'; const U = room.userData; U.F.visible = !top;
    if (top) {
      cam.fov = 28; const t = Math.tan(cam.fov * PI / 360), fit = (a, b) => Math.max(b / 2 / t, a / 2 / t / cam.aspect) * 1.24;
      cam.up.set(0, 0, -1); cam.position.set(0, H - Math.max(fit(S.W, S.L), fit(4, 4)), 0); cam.lookAt(0, H, 0);
    } else {
      cam.fov = Math.min(68, 2 * Math.atan(Math.tan(42 * PI / 180) / cam.aspect) * 180 / PI); cam.up.set(0, 1, 0);
      const z = S.L / 2 + (Math.min(1.7, S.W * .2) + .15) * Math.max(0, 1 - Math.abs(yaw) / .5) - .15; cam.position.set(0, 1.35, z);
      cam.lookAt(Math.sin(yaw) * 5, 1.35 + Math.tan(.2 + pitch) * 5, z - Math.cos(yaw) * 5);
    }
    cam.updateProjectionMatrix();
    /* проходы: отражение в потолке, отражение в полу, сама комната */
    const pr = R.getPixelRatio(), pw = Math.round(w * pr), ph = Math.round(h * pr); RES.value.set(pw, ph);
    const pass = (rt, m, hide) => { rt.setSize(pw, ph); hide.forEach(o => { o.visible = false; }); up.visible = m === up; down.visible = m === down; R.setRenderTarget(rt); R.render(scene, cam); hide.forEach(o => { o.visible = true; }); };
    if (U.mirror) pass(RT.up, up, [U.ce, U.flat, U.fl]); if (!top) pass(RT.down, down, [U.fl, U.ce]);
    up.visible = down.visible = false; R.setRenderTarget(null); R.render(scene, cam);
    if (top && S.labels) { const q = (x, z) => { const p = new T.Vector3(x, H, z).project(cam); return [(p.x + 1) / 2 * w, (1 - p.y) / 2 * h]; }; S.labels(q(0, -S.L / 2), q(-S.W / 2, 0)); }
  }
  const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };
  new ResizeObserver(ask).observe(box);
  let px = null;
  box.addEventListener('pointerdown', e => { px = [e.clientX, e.clientY, yaw, pitch]; });
  addEventListener('pointermove', e => { if (!px || !S || S.view === 'top') return; yaw = Math.max(-.6, Math.min(.6, px[2] - (e.clientX - px[0]) * .004)); if (e.pointerType === 'mouse') pitch = Math.max(-.3, Math.min(.35, px[3] + (e.clientY - px[1]) * .003)); ask(); });
  ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => { px = null; }));
  return { draw(s) { S = s; dirty = true; ask(); } };
}
