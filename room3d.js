/* Комната в 3D. Все размеры в метрах. Освещение считается на процессоре в карты света,
   поэтому кадр рисуется только при изменении и телефон не греется. */
import * as T from './vendor/three.js';
import { createFurniture } from './rooms.js?v=5';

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
const tiles = (n, m, c, line) => tex(canvas(512, 512, (g, w, h) => {
  g.fillStyle = line; g.fillRect(0, 0, w, h);
  for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) { g.fillStyle = `hsl(${c[0]},${c[1]}%,${c[2] + rnd() * 3}%)`; g.fillRect(x * w / n + 1.5, y * h / m + 1.5, w / n - 3, h / m - 3); }
}), true);
const tileW = tiles(2, 4, [36, 14, 88], '#b9b1a6'), tileF = tiles(2, 2, [30, 8, 62], '#8d867e');      // 1,2 × 1,2 м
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
  let S = null, yaw = 0, pitch = 0, raf = 0, dirty = false, U = {};

  const lam = (c, o) => new T.MeshLambertMaterial({ color: c, ...o });
  const M = { sofa: lam('#a49a8f'), pillow: lam('#b87548'), pillow2: lam('#e9e0d4'), linen: lam('#e3d9cb'), oak: lam('#a97c55'), oak2: lam('#b48860'), dark: lam('#2a2624'), white: lam('#f3efe9'), front: lam('#ddd5c9'), leaf: lam('#5f7a4c'), kid: lam('#7f9fb0'), pot: lam('#d8d0c6'), steel: lam('#b9bbbc'),
    mirror: lam('#c9d3d6', { emissive: '#2a3032' }), glass: lam('#dfeef0', { transparent: true, opacity: .2, depthWrite: false }), water: lam('#c5dadd'), tileP: lam('#ece6dc'), rug: lam('#ffffff', { map: rugT }), art: lam('#ffffff', { map: art }), curtain: lam('#d9cfc2', { side: T.DoubleSide }) };
  const glow = (map, c, o) => new T.MeshBasicMaterial({ map, color: c, opacity: o, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false });
  const LAMP = new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), LED = new T.MeshBasicMaterial({ color: '#ffe3b0', toneMapped: false });
  const G = { spot: glow(radial, '#ffe9c8', .16), line: glow(band, '#fff4e2', .16), shade: new T.MeshBasicMaterial({ map: radial, color: '#2a211a', transparent: true, opacity: .4, depthWrite: false }), rim: new T.MeshBasicMaterial({ color: '#d9d4cc' }), edge: new T.MeshBasicMaterial({ color: '#8d867e' }) };

  /* ---------- свет ----------
     Прямой свет от ламп и окна плюс свет, отражённый полом и стенами. Потолок освещён почти только
     отражённым светом, как в жизни: поэтому у него мягкие переходы и тёплый оттенок от паркета. */
  function direct(p, n, kind, L, ed) {
    let e = 0, w = 0;
    for (const s of L.src) {
      if (kind === 'ceil' && !s.omni) continue;
      const dx = p.x - s.x, dy = p.y - (s.y || H), dz = p.z - s.z, r2 = Math.max(.1, dx * dx + dy * dy + dz * dz), r = Math.sqrt(r2), cs = s.omni ? 1 : -dy / r, cr = -(dx * n.x + dy * n.y + dz * n.z) / r;
      if (cs > 0 && cr > 0) e += s.p * (s.spot ? cs * cs * cs * cs : cs) * cr / r2;
    }
    for (const s of L.win) {
      const dx = p.x - s[0], dy = p.y - s[1], dz = p.z - s[2], r2 = Math.max(.3, dx * dx + dy * dy + dz * dz), r = Math.sqrt(r2), cs = dz / r, cr = -(dx * n.x + dy * n.y + dz * n.z) / r;
      if (cs > 0 && cr > 0) e += s[3] * cs * cr / r2;
    }
    if (L.fl) w = kind === 'wall' ? 1.5 * Math.exp(-(H - p.y) / .16) + .5 * Math.exp(-(H - p.y) / .6) : kind === 'ceil' ? .1 * Math.exp(-ed / .1) : 0;
    return [e, w];
  }
  const ALB = { wood: [.42, .29, .18], tile: [.46, .43, .4], wall: [.7, .64, .57] };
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
        const p = m.localToWorld(new T.Vector3((i + .5) / nx - .5, (j + .5) / ny - .5, 0)), [e, q] = direct(p, n, kind, L, 1), A = ALB[kind === 'floor' ? L.floor : kind];
        L.patch.push({ p, n, a: w * h / nx / ny, c: [0, 1, 2].map(k => A[k] * (e * L.tint[k] + q * WARM[k] * .8)) });
      }
    }
  }
  /* fine = false: грубая сетка, пока палец двигает ползунок; карты света живут всё время и только переписываются */
  const map2 = (nx, ny) => { const t = new T.DataTexture(new Uint16Array(nx * ny * 4), nx, ny, T.RGBAFormat, T.HalfFloatType); t.magFilter = t.minFilter = T.LinearFilter; return t; };
  function light(mesh, w, h, kind, L, fine) {
    const [nx, ny, gx, gy] = fine ? [64, 48, 14, 11] : [32, 24, 8, 7], lm = mesh.userData.lm || (mesh.userData.lm = {}), t = lm[nx] || (lm[nx] = map2(nx, ny)), a = t.image.data, p = new T.Vector3(), n = new T.Vector3(0, 0, 1).applyEuler(mesh.rotation), half = T.DataUtils.toHalfFloat, B = [];
    mesh.updateMatrixWorld();
    for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) B.push(bounce(mesh.localToWorld(p.set((i / (gx - 1) - .5) * .985, (j / (gy - 1) - .5) * .985, 0)), n, L));
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const u = i / (nx - 1), v = j / (ny - 1), ed = Math.min(u * w, (1 - u) * w, v * h, (1 - v) * h);
      mesh.localToWorld(p.set(u - .5, v - .5, 0));
      const [e, q] = direct(p, n, kind, L, ed);
      const X = Math.min(gx - 1.001, u * (gx - 1)), Y = Math.min(gy - 1.001, v * (gy - 1)), x0 = X | 0, y0 = Y | 0, fx = X - x0, fy = Y - y0, k0 = y0 * gx + x0;
      const c = d => 1 - .2 * Math.exp(-d / .14); let ao = 1;
      if (kind === 'wall') ao = c(u * w) * c((1 - u) * w) * c(p.y) * (L.fl ? 1 : c(H - p.y)); else if (kind === 'floor' || !L.fl) ao = c(ed);
      if (kind === 'floor') for (const s of L.shade) { const ox = Math.max(0, Math.abs(p.x - s[0]) - s[2] / 2), oz = Math.max(0, Math.abs(p.z - s[1]) - s[3] / 2); ao *= 1 - .6 * Math.exp(-Math.hypot(ox, oz) / .16); }
      const k = (j * nx + i) * 4;
      for (let z = 0; z < 3; z++) {
        const b = (B[k0][z] * (1 - fx) + B[k0 + 1][z] * fx) * (1 - fy) + (B[k0 + gx][z] * (1 - fx) + B[k0 + gx + 1][z] * fx) * fy;
        a[k + z] = half(((b * 1.35 + e * L.tint[z] * (kind === 'ceil' && z ? Math.pow(L.wb[z - 1], -.8) : 1) + L.base * L.tint[z]) * L.gain * (z === 0 ? 1 : z === 1 ? L.wb[0] : L.wb[1]) + q * WARM[z] * .75) * ao * PI);
      }
      a[k + 3] = half(1);
    }
    t.needsUpdate = true; return t;
  }

  /* ---------- отражения ----------
     Зеркальная комната рисуется в отдельную картинку, а полотно и лак пола берут из неё цвет:
     сильнее под скользящим углом (Френель), у сатина ещё и размыто. */
  const target = () => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
  const RT = { sharp: target(), up: target(), down: target() }, REF = { up: { value: RT.up.texture }, down: { value: RT.down.texture } }, SH = { up: { value: 0 }, down: { value: 0 } }, RES = { value: new T.Vector2(1, 1) };
  const shiny = (mat, k, f0, f1, pw, lod, wob) => {
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { tRef: REF[k], uShift: SH[k], uRes: RES, uF: { value: new T.Vector4(f0, f1, pw, lod) }, uWob: { value: wob } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform sampler2D tRef;uniform vec2 uRes;uniform vec4 uF;uniform float uWob,uShift;')
        .replace('#include <opaque_fragment>', `
          vec3 V=normalize(cameraPosition-vW);float F=uF.x+uF.y*pow(1.-abs(V.y),uF.z);
          vec2 q=gl_FragCoord.xy/uRes+uWob*vec2(sin(vW.x*2.1+vW.z*1.3)+.5*sin(vW.z*3.7),sin(vW.z*1.9-vW.x*1.1));
          vec3 rf=vec3(0.);float R=uF.w>0.?exp2(uF.w)*.9:0.;
          for(int i=0;i<12;i++){float a=float(i)*2.39996,d=sqrt((float(i)+.5)/12.)*R;rf+=textureLod(tRef,q+vec2(cos(a),sin(a))*d/uRes,max(0.,uF.w-uShift)).rgb;}
          outgoingLight=mix(outgoingLight,rf/12.,clamp(F,0.,1.));
          #include <opaque_fragment>`);
    };
    mat.customProgramCacheKey = () => 'shiny'; return mat;
  };

  /* ---------- сцена ----------
     Все предметы создаются один раз. При смене размеров меняются только положение и масштаб,
     поэтому видеокарте не нужно заново собирать шейдеры и картинка не подвисает. */
  const room = new T.Group(), ghost = new T.Group(), flat = new T.Group(), F = new T.Group(), winG = new T.Group(), curt = new T.Group(); scene.add(room, ghost); room.add(flat, F, winG, curt);
  const arrange = createFurniture(M, F), UB = new T.BoxGeometry(1, 1, 1), UP = new T.PlaneGeometry(1, 1);
  const mesh = (geo, mat, parent = room) => { const m = new T.Mesh(geo, mat); parent.add(m); return m; };
  const set = (m, w, h, d, x, y, z) => { m.scale.set(w, h, d); m.position.set(x, y, z); return m; };
  const four = mat => [0, 1, 2, 3].map(() => mesh(UB, mat));
  const ring = (a, on, W, L, w, h, y, e) => { a.forEach(m => { m.visible = on; }); if (on) [-1, 1].forEach((k, i) => { set(a[i], W, h, w, 0, y, k * (L / 2 - e)); set(a[i + 2], w, h, L, k * (W / 2 - e), y, 0); }); };
  const basic = o => { const m = new T.MeshBasicMaterial(o); m.dithering = true; return m; }, copyT = t => { const c = t.clone(); c.needsUpdate = true; return c; };

  const SF = [[0, 0], [0, PI / 2], [0, -PI / 2], [0, PI], [-PI / 2, 0], [PI / 2, 0]].map(([x, y], i) => { const m = mesh(UP, basic({})); m.rotation.set(x, y, 0); m.userData.kind = i < 4 ? 'wall' : i < 5 ? 'floor' : 'ceil'; m.userData.tile = copyT(i < 4 ? tileW : tileF); return m; });
  const fl = SF[4], ce = SF[5], walls = SF.slice(0, 4), woodT = copyT(wood), linenT = copyT(linen);
  const flMat = shiny(basic({ map: woodT }), 'down', .035, .5, 3, 2.2, 0), CE = { mat: basic({}), fabric: basic({ map: linenT }), gloss: shiny(basic({}), 'up', .34, .64, 2, 0, .0016), satin: shiny(basic({}), 'up', .12, .55, 2.8, 4, 0), color: shiny(basic({}), 'up', .03, .22, 2.8, 4.6, 0) };
  const flPlain = basic({ map: woodT }), cePlain = basic({}); fl.material = flMat;
  const gh = walls.map(m => { const c = mesh(UP, m.material, ghost); c.rotation.copy(m.rotation); return c; });   // стены рядом с отражением, чтобы размытие не темнило край
  const STYLE = { living: ['#cdc1b3', '#bfb09e'], bed: ['#c9beb4', '#b5a497'], kitchen: ['#d2c9bc', '#c6baa9'], kids: ['#cbc9ba', '#b4bba6'], bath: ['#d8d0c6', '#cfc5b8', 1], hall: ['#cfc4b6', '#c2b4a2'], office: ['#cac5bd', '#b6b0a8'], other: ['#cdc1b3', '#bfb09e'] };

  const plinth = four(M.white), rims = four(G.rim), leds = four(LED), tape = four(M.dark);
  const pane = mesh(UP, new T.MeshBasicMaterial({ map: SKY.eve }), winG), bars = [0, 1, 2, 3, 4].map(() => mesh(UB, M.white, winG)), sill = mesh(UB, M.white, winG);
  const wave = new T.PlaneGeometry(1, 1, 60, 1); { const a = wave.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin((a.getX(i) + .5) * PI * 13) * .035); wave.computeVertexNormals(); }
  const curtains = [-1, 1].map(() => mesh(wave, M.curtain, curt));
  /* споты: все одинаковые, рисуются одной командой */
  const inst = (geo, mat, order, down, turn = 1) => { if (turn) geo.rotateX(PI / 2); const m = new T.InstancedMesh(geo, mat, 60), a = m.instanceMatrix.array; a.fill(0); for (let i = 0; i < 60; i++) a[i * 16] = a[i * 16 + 5] = a[i * 16 + 10] = a[i * 16 + 15] = 1; m.renderOrder = order; m.frustumCulled = false; m.userData.down = down; flat.add(m); return m; };
  const torus = new T.TorusGeometry(.05, .009, 10, 36); torus.scale(1, 1, .8);
  const WHITE = [inst(new T.CircleGeometry(.1, 32), G.shade, 3, .002), inst(torus, G.rim, 4, .003), inst(new T.CircleGeometry(.045, 28), LAMP, 4, .005), inst(new T.CircleGeometry(.17, 32), G.spot, 3, .0035)];
  const BLACK = [inst(new T.CylinderGeometry(.042, .042, .1, 28), M.dark, 3, .05, 0), inst(new T.CircleGeometry(.033, 24), LAMP, 4, .101), inst(new T.CircleGeometry(.12, 28), G.shade, 3, .003)];
  /* магнитный трек: чёрная шина и светильники на ней */
  const HEADS = [inst(new T.CylinderGeometry(.026, .026, .12, 24), M.dark, 3, .075, 0), inst(new T.CircleGeometry(.02, 20), LAMP, 4, .1355)];
  /* люстры: стержень растягивается под высоту, сам светильник висит на его конце */
  const GLASS = new T.MeshBasicMaterial({ color: '#fff3dc', toneMapped: false }), GOLD = lam('#b8925a', { emissive: '#2c2012' }), CAP = lam('#f3efe9', { emissive: '#5a554e' });
  const LAMP3 = {
    ring: g => { const o = mesh(new T.TorusGeometry(.36, .022, 14, 72), M.dark, g), i = mesh(new T.TorusGeometry(.345, .017, 12, 72), GLASS, g); o.rotation.x = i.rotation.x = PI / 2; i.position.y = -.012; },
    horn: g => { mesh(new T.SphereGeometry(.05, 20, 14), GOLD, g); for (let k = 0; k < 5; k++) { const a = new T.Group(); a.rotation.y = k * PI * .4; g.add(a); set(mesh(new T.CylinderGeometry(.009, .009, .3, 10), GOLD, a), 1, 1, 1, .15, 0, 0).rotation.z = PI / 2; set(mesh(new T.CylinderGeometry(.03, .02, .05, 16), GOLD, a), 1, 1, 1, .3, .02, 0); set(mesh(new T.SphereGeometry(.065, 24, 16), GLASS, a), 1, 1, 1, .3, .095, 0); } },
    flat: g => { mesh(new T.CylinderGeometry(.27, .27, .055, 48), M.white, g).position.y = .03; mesh(new T.CylinderGeometry(.25, .25, .012, 48), GLASS, g).position.y = -.002; }
  };
  const lampG = new T.Group(), pool = {}; room.add(lampG);
  const lampAt = (type, i) => { const k = type + i; if (pool[k]) return pool[k]; const g = new T.Group(), b = new T.Group(), rods = []; lampG.add(g); g.add(b); LAMP3[type](b);
    if (type === 'ring') for (let q = 0; q < 3; q++) { const a = new T.Group(); a.rotation.y = q * PI * 2 / 3; g.add(a); rods.push(mesh(new T.CylinderGeometry(.003, .003, 1, 6), M.dark, a)); }
    if (type === 'horn') rods.push(mesh(new T.CylinderGeometry(.009, .009, 1, 10), GOLD, g));
    if (type !== 'flat') mesh(new T.CylinderGeometry(.075, .06, .025, 32), type === 'ring' ? CAP : GOLD, g).position.y = -.0125;
    return pool[k] = { g, b, rods }; };
  const strips = [], rails = [];

  function build(fine) {
    const { W, L } = S, drop = S.fl ? .07 : 0, HC = H - drop, type = S.type || 'living', st = STYLE[type], hasWin = type !== 'bath' && type !== 'hall', day = S.day && hasWin;
    const ww = Math.min(2.2, W * .5), wh = 1.55, wy = 1.6, wz = -L / 2, long = hasWin && type !== 'kitchen' && type !== 'office', cw = Math.min(.55, (W - ww) / 2 + .1);

    const shade = arrange(type, W, L, long ? ww + 2 * cw - .2 : hasWin ? ww + .24 : 0).filter(r => r[1] - r[0] > .12 && r[3] - r[2] > .12).map(r => [(r[0] + r[1]) / 2, (r[2] + r[3]) / 2, (r[1] - r[0]) * .92, (r[3] - r[2]) * .92]);

    /* источники света */
    const K = .002, src = S.spots.map(([x, z]) => ({ x, z, p: S.lm.spot * K * .8, spot: 1 })), win = [];
    S.segs.forEach(([a, b, c, d]) => { const len = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(len / .45)); for (let i = 0; i < n; i++) { const q = (i + .5) / n; src.push({ x: a + (c - a) * q, z: b + (d - b) * q, p: S.lm.line * K * .32 * len / n }); } });
    S.heads.forEach(([x, z]) => src.push({ x, z, p: S.lm.head * K * .8, spot: 1 }));
    const hang = S.lamp === 'flat' ? .06 : Math.min(W, L) < 2.4 ? .3 : .55; S.lamps.forEach(([x, z]) => src.push({ x, z, y: HC - hang, p: S.lm[S.lamp] * K * (S.lamp === 'flat' ? .32 : .08), omni: S.lamp !== 'flat' }));
    if (day) for (const x of [-.33, 0, .33]) for (const y of [-.25, .25]) win.push([x * ww, wy + y * wh, wz, 1.5 * ww * wh / 6]);
    const Lt = { src, win, fl: S.fl, shade, floor: st[2] ? 'tile' : 'wood', base: day ? .06 : .03, tint: day ? [1, 1, 1] : [1, .95, .87], gain: 1, wb: [1, 1] };

    /* стены, пол, потолок */
    const gap = S.fl ? .05 : 0, size = [[W, H], [L, H], [L, H], [W, H], [W, L], [W - 2 * gap, L - 2 * gap]], at = [[0, H / 2, -L / 2], [-W / 2, H / 2, 0], [W / 2, H / 2, 0], [0, H / 2, L / 2], [0, 0, 0], [0, HC, 0]];
    SF.forEach((m, i) => { set(m, size[i][0], size[i][1], 1, ...at[i]); m.userData.tile.repeat.set(size[i][0] / 1.2, size[i][1] / 1.2); if (gh[i]) set(gh[i], size[i][0], size[i][1], 1, ...at[i]); });
    const swap = (m, map) => { if (m.map !== map) { if (!m.map !== !map) m.needsUpdate = true; m.map = map; } };
    walls.forEach((m, i) => { swap(m.material, st[2] ? m.userData.tile : null); m.material.color.set(st[i ? 0 : 1]); });
    woodT.repeat.set(W / 2.4, L / 2.4); linenT.repeat.set(W / .5, L / .5); swap(flMat, st[2] ? fl.userData.tile : woodT); swap(flPlain, flMat.map);
    const mat = CE[S.fin]; mat.color.set(S.color); cePlain.color.copy(mat.color); ce.material = mat; const mirror = S.fin !== 'fabric' && S.fin !== 'mat';

    /* экспозиция как у камеры: белый потолок должен выглядеть белым, но без света вечером темно */
    const list = SF.map((m, i) => [m, size[i][0], size[i][1], m.userData.kind]); patches(list, Lt);
    const down1 = new T.Vector3(0, -1, 0), mid = [[0, 0], [.3, .3], [-.3, .3], [.3, -.3], [-.3, -.3]].map(([x, z], i) => { const p = new T.Vector3(x * W, HC, z * L), d = i ? direct(p, down1, 'ceil', { ...Lt, win: [], fl: 0 }, 1)[0] / 4 : 0; return bounce(p, down1, Lt).map((v, q) => v * 1.35 / 5 + d * Lt.tint[q]); }).reduce((a, b) => a.map((v, i) => v + b[i])).map((v, i) => v + Lt.base * Lt.tint[i]);
    /* глаз привыкает к полумраку лишь отчасти: 250 лк видно как полный свет, 60 лк заметно темнее */
    const eye = day ? 1 : Math.max(.05, Math.min(1.04, Math.pow(S.lx / 250, .7)));
    const goal = (day ? 1.03 : 1.06 - Math.min(.3, S.m * .05) - (S.fl ? .1 : 0)) * eye;   // рядом с линиями потолок темнее, чтобы свет читался
    G.rim.color.set('#d9d4cc').multiplyScalar(Math.min(1, eye));
    Lt.gain = goal / (mid[0] + (day ? .03 : .06)); Lt.wb = [Math.pow(mid[0] / mid[1], .84), Math.pow(mid[0] / mid[2], .84)];
    for (const [m, w, h, kind] of list) { const t = light(m, w, h, kind, Lt, fine), a = m.material; if (!a.lightMap) a.needsUpdate = true; a.lightMap = t; }
    [[flPlain, fl], [cePlain, ce]].forEach(([a, m]) => { if (!a.lightMap) a.needsUpdate = true; a.lightMap = m.material.lightMap; });
    const lev = Math.min(1, mid[0] * Lt.gain / goal * eye + (S.fl ? .06 : 0)); hemi.intensity = .1 + 1.75 * lev; sun.intensity = .04 + 1.1 * lev;

    /* плинтус, окно, шторы */
    ring(plinth, !st[2], W, L, .015, .08, .04, .008); plinth[1].visible = false;
    winG.visible = hasWin; curt.visible = long;
    if (hasWin) {
      set(pane, ww, wh, 1, 0, wy, wz + .012); pane.material.map = day ? SKY.day : SKY.eve; pane.material.color.set(day ? '#ffffff' : '#c9c9d6');
      [[0, wh / 2, ww + .1, .06], [0, -wh / 2, ww + .1, .06], [-ww / 2, 0, .06, wh], [ww / 2, 0, .06, wh], [0, 0, .05, wh]].forEach(([x, y, w, h], i) => set(bars[i], w, h, .06, x, wy + y, wz + .03));
      set(sill, ww + .24, .035, .2, 0, wy - wh / 2 - .04, wz + .1);
      curtains.forEach((m, i) => set(m, cw, HC - .04, 1, (i ? 1 : -1) * (ww / 2 + cw / 2 - .1), HC / 2, wz + .16));
    }

    /* свет и узлы на потолке */
    [[WHITE, !S.black, S.spots], [BLACK, S.black, S.spots], [HEADS, S.heads.length > 0, S.heads]].forEach(([a, on, at]) => a.forEach(m => { m.visible = on; m.count = Math.min(60, at.length); if (!on) return; const q = m.instanceMatrix.array; at.slice(0, 60).forEach(([x, z], i) => { q[i * 16 + 12] = x; q[i * 16 + 13] = HC - m.userData.down; q[i * 16 + 14] = z; }); m.instanceMatrix.needsUpdate = true; }));
    while (strips.length < S.segs.length) strips.push([[G.edge, 4], [LAMP, 5], [G.line, 3]].map(([m, o]) => { const s = mesh(UP, m, flat); s.rotation.x = PI / 2; s.renderOrder = o; return s; }));
    strips.forEach((a, i) => { const s = S.segs[i]; a.forEach(m => { m.visible = !!s; }); if (!s) return; const [x0, z0, x1, z1] = s, len = Math.hypot(x1 - x0, z1 - z0), an = Math.atan2(z1 - z0, x1 - x0);
      [[.046, .046, .003], [.034, .034, .005], [.06, .15, .002]].forEach(([e, w, dy], k) => { set(a[k], len + e, w, 1, (x0 + x1) / 2, HC - dy, (z0 + z1) / 2); a[k].rotation.z = an; }); });
    while (rails.length < S.tr.length) rails.push(mesh(UB, M.dark, flat));
    rails.forEach((m, i) => { const s = S.tr[i]; m.visible = !!s; if (!s) return; const [x0, z0, x1, z1] = s; set(m, Math.hypot(x1 - x0, z1 - z0) + .026, .016, .026, (x0 + x1) / 2, HC - .008, (z0 + z1) / 2); m.rotation.y = -Math.atan2(z1 - z0, x1 - x0); });
    lampG.children.forEach(g => { g.visible = false; }); S.lamps.forEach(([x, z], i) => { const q = lampAt(S.lamp, i); q.g.visible = true; q.g.position.set(x, HC, z); q.b.position.y = -hang; q.rods.forEach(m => { const dx = S.lamp === 'ring' ? .3 : 0; set(m, 1, Math.hypot(hang, dx), 1, dx ? .2 : 0, -hang / 2, 0); m.rotation.z = Math.atan2(dx, hang); }); });
    ring(rims, !S.fl && !S.tp, W, L, .012, .008, HC - .004, .006);              // белая вставка по краю полотна
    ring(leds, S.fl, W, L, .012, .03, H - .03, .008); ring(tape, S.tp, W - 2 * gap, L - 2 * gap, .016, .012, HC - .004, .008);
    U = { mirror, HC };
  }

  /* камера отходит назад, только пока в кадр не попадает ничего за пределами комнаты */
  function back(want) {
    cam.updateMatrixWorld(); let d = want; const v = new T.Vector3(), e = cam.position;
    for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) { v.set(x, y, .5).unproject(cam).sub(e); if (v.z > -1e-4) return 0; const t = 1 / -v.z;
      if (v.x) d = Math.min(d, S.W / 2 / Math.abs(v.x * t)); if (v.y) d = Math.min(d, (v.y > 0 ? U.HC - e.y : e.y) / Math.abs(v.y * t)); }
    return d * .97;
  }
  let live = 0, lastT = 0, lag = 0, scale = 1, settle = 0;                       // live: размер или камеру прямо сейчас двигают
  function frame() {
    raf = 0; const w = box.clientWidth, h = box.clientHeight; if (!S || !w || !h) return;
    const now = performance.now(); if (live && now - lastT < 250) { lag = lag * .7 + (now - lastT) * .3; if (lag > 42 && scale > .5) { scale -= .25; lag = 20; } } lastT = now;
    if (dirty) { build(!live); dirty = false; }
    const pr = Math.max(1, Math.min(devicePixelRatio || 1, 2) * (live ? scale : 1)), top = S.view === 'top'; if (R.getPixelRatio() !== pr) R.setPixelRatio(pr); const sz = R.getSize(new T.Vector2()); if (sz.x !== w || sz.y !== h) R.setSize(w, h); cam.aspect = w / h; F.visible = !top;
    if (top) {
      cam.fov = 28; const t = Math.tan(cam.fov * PI / 360), fit = (a, b) => Math.max(b / 2 / t, a / 2 / t / cam.aspect) * 1.24;
      cam.up.set(0, 0, -1); cam.position.set(0, H - Math.max(fit(S.W, S.L), fit(3, 3)), 0); cam.lookAt(0, H, 0); cam.updateProjectionMatrix();
    } else {
      cam.fov = Math.min(68, 2 * Math.atan(Math.tan(42 * PI / 180) / cam.aspect) * 180 / PI); cam.up.set(0, 1, 0);
      const z = S.L / 2; cam.position.set(0, 1.35, z); cam.lookAt(Math.sin(yaw) * 5, 1.35 + Math.tan(.2 + pitch) * 5, z - Math.cos(yaw) * 5); cam.updateProjectionMatrix();
      cam.position.z = z + back(Math.min(1.7, .5 + S.W * .3));
    }
    /* проходы: отражение в потолке, отражение в полу, сама комната. Размытым отражениям хватает половины точек */
    const pw = Math.round(w * pr), ph = Math.round(h * pr), sharp = S.fin === 'gloss' && !live; RES.value.set(pw, ph);
    const pass = (rt, k, plane, hide, sub, subMat) => { const f = k ? 1 : .5; rt.setSize(Math.max(4, Math.round(pw * f)), Math.max(4, Math.round(ph * f))); const was = sub.material; sub.material = subMat; hide.forEach(o => { o.visible = false; }); ghost.visible = true; room.scale.y = -1; room.position.y = 2 * plane;
      R.setRenderTarget(rt); R.render(scene, cam); room.scale.y = 1; room.position.y = 0; ghost.visible = false; hide.forEach(o => { o.visible = true; }); sub.material = was; };
    if (U.mirror) { const rt = sharp ? RT.sharp : RT.up; pass(rt, sharp, U.HC, [ce, flat], fl, flPlain); REF.up.value = rt.texture; SH.up.value = sharp ? 0 : 1; }
    if (!top) { SH.down.value = 1; pass(RT.down, 0, 0, [fl], ce, cePlain); }
    ghost.visible = false; R.setRenderTarget(null); R.render(scene, cam);
    if (top && S.labels) { const q = (x, z) => { const p = new T.Vector3(x, H, z).project(cam); return [(p.x + 1) / 2 * w, (1 - p.y) / 2 * h]; }; S.labels(q(0, -S.L / 2), q(-S.W / 2, 0)); }
    box.dataset.ms = Math.round(performance.now() - now);
  }
  const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };
  /* после движения один раз рисуем в полном качестве */
  const move = rebuild => { live = 1; clearTimeout(settle); settle = setTimeout(() => { live = 0; if (rebuild || move.re) dirty = true; move.re = 0; ask(); }, 180); if (rebuild) move.re = 1; ask(); };
  new ResizeObserver(ask).observe(box);
  let px = null;
  box.addEventListener('pointerdown', e => { px = [e.clientX, e.clientY, yaw, pitch]; });
  addEventListener('pointermove', e => { if (!px || !S || S.view === 'top') return; yaw = Math.max(-.6, Math.min(.6, px[2] - (e.clientX - px[0]) * .004)); pitch = Math.max(-.3, Math.min(.15, px[3] + (e.clientY - px[1]) * .003)); move(0); });
  ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => { px = null; }));
  return { draw(s, moving) { S = s; dirty = true; if (moving) move(1); else { live = 0; clearTimeout(settle); move.re = 0; ask(); } } };
}
