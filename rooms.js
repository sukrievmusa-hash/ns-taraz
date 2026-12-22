/* Мебель для каждой комнаты, размеры в метрах. Предмет строится один раз, при смене размеров только
   переезжает. Расстановщик не даёт предметам выйти за стены и встать друг на друга: что не помещается, не ставится. */
import * as T from './vendor/three.js';
const PI = Math.PI;

export function createFurniture(M, root) {
  const cache = {};
  /* предмет стоит спинкой к z = 0 и смотрит в +z, x по центру */
  const tools = g => {
    const add = (geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
    return {
      add, box: (w, h, d, m, x, y, z) => add(new T.BoxGeometry(w, h, d), m, x, y + h / 2, z),
      soft: (w, h, d, m, x, y, z, r = .04) => add(new T.RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)), m, x, y + h / 2, z),
      tube: (a, b, h, m, x, y, z) => add(new T.CylinderGeometry(a, b, h, 28), m, x, y + h / 2, z)
    };
  };
  const chair = ({ box, soft }, x, z, k) => { soft(.42, .05, .42, M.linen, x, .44, z, .02); soft(.4, .42, .04, M.linen, x, .5, z + k * .19, .02); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(.03, .44, .03, M.dark, x + a * .17, 0, z + b * .17)); };
  const legs = ({ box }, w, d, h, z) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(.05, h, .05, M.dark, a * (w / 2 - .06), 0, z + b * (d / 2 - .06)));
  const picture = (t, x, y) => { t.box(.56, .72, .025, M.dark, x, y - .36, .013); t.add(new T.PlaneGeometry(.5, .66), M.art, x, y, .028); };
  const bed = (t, w, two) => {
    t.soft(w + .1, 1.05, .1, M.sofa, 0, 0, .06, .05); t.soft(w, .28, 1.98, M.sofa, 0, .06, 1.08); t.soft(w - .04, .2, 1.94, M.white, 0, .32, 1.08, .08);
    t.soft(w + .02, .13, 1.28, M.pillow2, 0, .43, 1.4, .06); t.soft(w + .03, .05, .5, M.pillow, 0, .53, 1.7, .025);
    (two ? [-1, 1] : [0]).forEach(k => { const p = t.soft(Math.min(.66, w - .2), .14, .42, M.white, k * w * .245, .53, .38, .07); p.rotation.x = -.35; });
  };
  const DEF = {
    sofa: [2.2, .95, t => { t.soft(2.2, .26, .92, M.sofa, 0, .12, .47); t.soft(2.2, .62, .24, M.sofa, 0, .16, .13, .08); [-1, 1].forEach(k => { t.soft(.2, .5, .92, M.sofa, k * 1, .08, .47, .07); t.soft(.88, .16, .68, M.sofa, k * .45, .37, .55, .06); t.soft(.8, .42, .2, M.sofa, k * .45, .49, .27, .08); });
      t.soft(.4, .4, .14, M.pillow, .68, .5, .47, .07).rotation.x = -.3; t.soft(.38, .38, .14, M.pillow2, -.66, .5, .49, .07).rotation.x = -.3; }],
    sofaS: [1.5, .85, t => { t.soft(1.5, .26, .82, M.sofa, 0, .12, .42); t.soft(1.5, .6, .22, M.sofa, 0, .16, .12, .08); [-1, 1].forEach(k => { t.soft(.16, .46, .82, M.sofa, k * .67, .08, .42, .07); t.soft(.58, .16, .6, M.sofa, k * .29, .37, .5, .06); }); t.soft(.36, .36, .14, M.pillow, .38, .5, .36, .07).rotation.x = -.3; }],
    armchair: [.8, .82, t => { t.soft(.8, .26, .78, M.pillow, 0, .14, .41); t.soft(.8, .66, .2, M.pillow, 0, .16, .12, .08); [-1, 1].forEach(k => t.soft(.15, .46, .78, M.pillow, k * .32, .12, .41, .06)); t.soft(.48, .14, .56, M.pillow, 0, .38, .48, .06); }],
    tv: [1.6, .38, t => { t.box(1.4, .16, .3, M.dark, 0, 0, .18); t.soft(1.6, .34, .36, M.oak, 0, .16, .19, .015); t.soft(1.24, .7, .04, M.dark, 0, .93, .04, .01); }],
    pics: [1.3, .03, t => { picture(t, -.36, 1.62); picture(t, .36, 1.62); }],
    coffee: [.72, .72, t => { t.tube(.36, .36, .035, M.oak, 0, .38, .36); t.tube(.13, .2, .38, M.dark, 0, 0, .36); t.tube(.05, .035, .12, M.white, .08, .415, .44); }],
    plant: [.62, .62, t => { t.tube(.16, .12, .32, M.pot, 0, 0, .31); for (let i = 0; i < 15; i++) { const a = i * 2.4, q = .06 + (i % 4) * .03, m = t.add(new T.SphereGeometry(.1, 10, 8), M.leaf, Math.cos(a) * q, .5 + i * .055, .31 + Math.sin(a) * q); m.scale.set(.5, 1.6, .14); m.rotation.set(Math.sin(a) * .6, -a, Math.cos(a) * -.6); } }],
    shelf: [1, .34, t => { [-1, 1].forEach(k => t.box(.03, 1.9, .32, M.oak, k * .485, 0, .17)); [.05, .5, .95, 1.4, 1.87].forEach(y => t.box(.96, .03, .32, M.oak, 0, y, .17)); [[-.3, .53, .22], [.2, .53, .3], [-.25, .98, .28], [.3, .98, .2], [0, 1.43, .24]].forEach(([x, y, h], i) => { for (let b = 0; b < 5; b++) t.box(.035, h - (b % 3) * .03, .2, [M.pillow, M.linen, M.dark, M.pillow2, M.sofa][(b + i) % 5], x + b * .04 - .08, y, .16); }); }],
    dining: [1.5, 2.1, t => { t.soft(1.5, .04, .85, M.oak, 0, .72, 1.05, .015); legs(t, 1.5, .85, .72, 1.05); [-.36, .36].forEach(x => { chair(t, x, .32, -1); chair(t, x, 1.78, 1); }); }],
    dinette: [.8, 1.9, t => { t.tube(.4, .4, .035, M.oak, 0, .72, .95); t.tube(.04, .22, .72, M.dark, 0, 0, .95); chair(t, 0, .26, -1); chair(t, 0, 1.64, 1); }],
    bed: [1.72, 2.12, t => bed(t, 1.6, true)],
    bedS: [1.02, 2.12, t => bed(t, .9)],
    daybed: [2.04, .95, t => { t.soft(2.04, .3, .92, M.oak, 0, .06, .47, .03); t.soft(1.96, .18, .86, M.white, 0, .34, .47, .07); t.soft(1.3, .1, .9, M.kid, -.3, .46, .47, .05); t.soft(2.04, .5, .06, M.oak, 0, .3, .04, .03); t.soft(.4, .13, .6, M.white, .72, .5, .47, .06); }],
    night: [.45, .4, t => { t.soft(.45, .42, .38, M.oak, 0, .06, .2, .015); t.box(.38, .06, .3, M.dark, 0, 0, .19); t.tube(.05, .07, .2, M.pot, 0, .48, .2); t.tube(.09, .13, .18, M.pillow2, 0, .66, .2); }],
    dresser: [1.1, .45, t => { t.soft(1.1, .75, .44, M.oak, 0, .06, .23, .015); [.1, .34, .57].forEach(y => t.box(1.06, .21, .01, M.oak2, 0, y, .452)); t.tube(.34, .34, .02, M.dark, 0, 1.12, .02).rotation.x = PI / 2; const m = t.tube(.32, .32, .02, M.mirror, 0, 1.12, .026); m.rotation.x = PI / 2; }],
    desk: [1.2, 1.05, t => { t.soft(1.2, .035, .6, M.oak, 0, .72, .31, .012); legs(t, 1.2, .6, .72, .31); t.soft(.56, .34, .03, M.dark, 0, .87, .14, .01); t.box(.05, .12, .05, M.dark, 0, .755, .14); t.box(.4, .015, .14, M.white, 0, .756, .4); chair(t, .05, .8, 1); }],
    toys: [.9, .36, t => { t.soft(.9, .6, .34, M.white, 0, 0, .18, .02); [[-.22, .06, M.kid], [.22, .06, M.pillow], [-.22, .33, M.leaf], [.22, .33, M.kid]].forEach(([x, y, m]) => t.box(.4, .23, .01, m, x, y, .356)); t.add(new T.SphereGeometry(.11, 24, 16), M.pillow, -.25, .71, .18); t.box(.12, .12, .12, M.kid, .12, .6, .18); t.box(.12, .12, .12, M.leaf, .27, .6, .2); }],
    fridge: [.6, .66, t => { t.soft(.6, 1.95, .62, M.steel, 0, .02, .32, .02); t.box(.59, .006, .01, M.dark, 0, 1.25, .632); t.box(.02, .4, .025, M.dark, -.24, 1.32, .645); t.box(.02, .4, .025, M.dark, -.24, .75, .645); }],
    tub: [1.7, .75, t => tub(t, 1.7)], tubS: [1.5, .7, t => tub(t, 1.5)],
    shower: [.9, .9, t => { t.soft(.9, .08, .9, M.white, 0, 0, .45, .02); t.box(.9, 1.95, .012, M.glass, 0, .08, .89); t.box(.012, 1.95, .88, M.glass, .444, .08, .45); t.tube(.012, .012, 1.1, M.steel, 0, .95, .05); t.box(.04, .02, .34, M.steel, 0, 2.03, .2); t.tube(.11, .11, .015, M.steel, 0, 2.0, .36); }],
    basin: [.7, .48, t => { t.soft(.7, .42, .44, M.oak, 0, .34, .23, .015); t.soft(.7, .1, .46, M.white, 0, .76, .24, .03); t.box(.46, .004, .26, M.sofa, 0, .858, .26); t.box(.03, .16, .03, M.steel, 0, .86, .07); t.box(.025, .02, .15, M.steel, 0, 1.0, .13); t.box(.62, .82, .02, M.dark, 0, 1.12, .012); t.box(.6, .8, .02, M.mirror, 0, 1.13, .016); }],
    toilet: [.4, .66, t => { t.soft(.38, .36, .16, M.white, 0, .42, .09, .03); const b = t.tube(.19, .13, .4, M.white, 0, 0, .42); b.scale.z = 1.22; const s = t.tube(.2, .2, .035, M.white, 0, .4, .42); s.scale.z = 1.18; t.box(.06, .01, .04, M.steel, 0, .78, .09); }],
    washer: [.6, .6, t => { t.soft(.6, .85, .57, M.white, 0, 0, .29, .02); const d = t.tube(.19, .19, .03, M.dark, 0, .38, .57); d.rotation.x = PI / 2; const r = t.add(new T.TorusGeometry(.2, .018, 10, 36), M.steel, 0, .395, .578); r.scale.z = .8; t.box(.56, .08, .006, M.sofa, 0, .74, .577); }],
    towel: [.5, .1, t => { [0, .16, .32, .48, .64].forEach(y => t.box(.5, .022, .022, M.steel, 0, .85 + y, .07)); [-1, 1].forEach(k => t.box(.022, .75, .022, M.steel, k * .24, .81, .05)); t.box(.34, .5, .03, M.pillow, 0, .98, .083); }],
    door: [.96, .06, t => { t.box(.96, 2.1, .04, M.white, 0, 0, .022); t.box(.82, 2.02, .03, M.oak, 0, 0, .036); t.box(.12, .02, .04, M.steel, .3, 1, .06); }],
    bench: [1, .38, t => { t.soft(1, .06, .36, M.sofa, 0, .42, .19, .03); t.box(1, .03, .34, M.oak, 0, .18, .19); [-1, 1].forEach(k => t.box(.03, .42, .34, M.dark, k * .47, 0, .19)); t.box(1, .1, .025, M.oak, 0, 1.62, .015); [-.36, -.12, .12, .36].forEach(x => t.box(.02, .05, .06, M.dark, x, 1.63, .05)); t.soft(.34, .8, .08, M.pillow, -.24, .82, .07, .04); }],
    glass: [.6, .05, t => { t.box(.6, 1.7, .025, M.dark, 0, .25, .014); t.box(.56, 1.66, .02, M.mirror, 0, .27, .02); }],
    runner: [1, 1, t => t.box(1, .012, 1, M.rug, 0, 0, .5)]
  };
  function tub(t, w) { const d = w > 1.6 ? .75 : .7; t.soft(w, .5, d, M.white, 0, 0, d / 2, .05); t.soft(w, .06, d, M.white, 0, .5, d / 2, .03); const b = t.soft(w - .16, .012, d - .16, M.water, 0, .553, d / 2, .006); b.renderOrder = 1; t.box(.03, .12, .03, M.steel, -w / 2 + .1, .56, d / 2); t.box(.16, .02, .03, M.steel, -w / 2 + .17, .67, d / 2); }
  /* наборы из секций по 60 см */
  const kit = n => [n * .6, .62, t => {
    const w = n * .6; t.box(w, .1, .5, M.dark, 0, 0, .26); t.box(w, .76, .57, M.front, 0, .1, .29); t.box(w, .04, .61, M.oak, 0, .86, .305); t.box(w, .55, .012, M.tileP, 0, .9, .008); t.box(w, .7, .33, M.front, 0, 1.45, .17);
    for (let i = 1; i < n; i++) { const x = -w / 2 + i * .6; t.box(.006, .74, .004, M.dark, x, .11, .576); t.box(.006, .68, .004, M.dark, x, 1.46, .336); }
    for (let i = 0; i < n; i++) t.box(.22, .014, .02, M.dark, -w / 2 + i * .6 + .3, .8, .585);
    const s = -w / 2 + .3; t.box(.44, .006, .38, M.steel, s, .9, .3); t.box(.025, .26, .025, M.steel, s, .9, .08); t.box(.025, .025, .17, M.steel, s, 1.15, .15);
    if (n > 2) { const h = w / 2 - .9; t.box(.56, .008, .5, M.dark, h, .9, .31); t.box(.55, .5, .006, M.dark, h, .24, .578); }
  }];
  const ward = n => [n * .5, .6, t => { const w = n * .5; t.box(w, 2.3, .56, M.front, 0, 0, .29); for (let i = 0; i < n; i++) { if (i) t.box(.006, 2.24, .004, M.dark, -w / 2 + i * .5, .03, .572); t.box(.014, .5, .02, M.dark, -w / 2 + i * .5 + (i % 2 ? .05 : .45), .9, .58); } if (n > 2) t.box(.46, 2.2, .006, M.mirror, 0 - w / 2 + .75, .05, .573); }];

  function get(key, n) {
    const id = key + '#' + n; if (cache[id]) return cache[id];
    const m = /^(kit|ward)(\d)$/.exec(key), [w, d, f] = m ? (m[1] === 'kit' ? kit : ward)(+m[2]) : DEF[key], g = new T.Group();
    f(tools(g)); g.name = key; g.visible = false; root.add(g); return cache[id] = { g, w, d };
  }

  return function arrange(type, W, L, win) {
    for (const k in cache) cache[k].g.visible = false;
    const body = [], keep = [], used = {}, hit = (a, b) => a[0] < b[1] - .001 && a[1] > b[0] + .001 && a[2] < b[3] - .001 && a[3] > b[2] + .001;
    const TALL = /ward|shelf|shower|glass|bench|fridge/, art = [];                  // картины и полотенца не вешаем за высокой мебелью
    const E = .02;                                                             // зазор до стены: плинтус
    if (win) body.push([-win / 2, win / 2, -L / 2, -L / 2 + .24]);              // шторы
    /* keys: варианты от большого к малому; at: метры от начала стены; clr: свободный проход перед предметом */
    function put(keys, wall, at, o = {}) {
      for (const key of keys) {
        const n = used[key] = used[key] || 0, p = get(key, n), side = wall !== 'b' && wall !== 'c', len = side ? L : W, cross = side ? W : L, off = o.off || 0, clr = o.clr || 0;
        if (p.w > len - 2 * E || p.d + off + Math.max(o.pass === undefined ? .6 : o.pass, 0) > cross) continue;
        const lo = p.w / 2 + E, hi = len - p.w / 2 - E, u0 = Math.max(lo, Math.min(hi, at));
        for (let i = 0, max = o.fix ? 1 : 80; i < max; i++) {
          const u = u0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .1; if (u < lo - .001 || u > hi + .001) continue;
          if (side && /ward|shelf|fridge/.test(key) && u + p.w / 2 > L - 1.3) continue;   // высокое не ставим рядом с камерой: закроет потолок
          const a = E + off, b = a + p.d, R = (x, y) => wall === 'l' ? [-W / 2 + x, -W / 2 + y, u - L / 2 - p.w / 2, u - L / 2 + p.w / 2] : wall === 'r' ? [W / 2 - y, W / 2 - x, u - L / 2 - p.w / 2, u - L / 2 + p.w / 2] : [u - W / 2 - p.w / 2, u - W / 2 + p.w / 2, -L / 2 + x, -L / 2 + y];
          const r = R(a, b), z = R(a, b + clr);
          const tall = TALL.test(key);
          if (o.thin ? body.some(q => q.tall && hit(r, q)) : body.some(q => hit(r, q) || (clr && hit(z, q))) || keep.some(q => hit(r, q)) || (tall && art.some(q => hit(r, q)))) continue;
          r.tall = tall;
          p.g.position.set(wall === 'l' ? r[0] : wall === 'r' ? r[1] : (r[0] + r[1]) / 2, 0, side ? (r[2] + r[3]) / 2 : r[2]); p.g.rotation.y = wall === 'l' ? PI / 2 : wall === 'r' ? -PI / 2 : 0;
          p.g.visible = true; used[key]++; (o.thin ? art : body).push(r); if (clr) keep.push(z); return r;
        }
      }
      return null;
    }
    const rug = (x0, x1, z0, z1) => { if (x1 - x0 < .5 || z1 - z0 < .5) return; const p = get('runner', 0); p.g.visible = true; p.g.rotation.y = 0; p.g.position.set((x0 + x1) / 2, 0, z0); p.g.scale.set(x1 - x0, 1, z1 - z0); };
    const inn = (a, m) => Math.max(-m, Math.min(m, a)), mx = W / 2 - .1, mz = L / 2 - .1, mod = (n, max, step, len) => Array.from({ length: Math.max(0, Math.min(max, Math.floor(len / step)) - n + 1) }, (_, i) => Math.min(max, Math.floor(len / step)) - i);

    if (type === 'living') {
      const off = Math.max(0, W - 5.4), s = put(['sofa', 'sofaS'], 'l', 1.9, { off }), t = put(['tv'], 'r', 1.9);
      put(['pics'], 'l', 1.9, { thin: 1 });
      if (s) { const z = (s[2] + s[3]) / 2, right = t ? t[0] : W / 2; rug(inn(s[1] - .3, mx), inn(Math.min(s[1] + 1.7, right - .15), mx), inn(z - 1.3, mz), inn(z + 1.3, mz));
        if (right - s[1] > 1.65) put(['coffee'], 'c', s[1] + .72 + W / 2, { off: z + L / 2 - .38, fix: 1 }); }
      put(['plant'], 'b', W - .4, { off: .25 });
      if (L > 4.4) put(['armchair'], 'r', 3.6, { clr: .4 });
      if (L > 5) put(['shelf'], 'l', 4.2, { clr: .4 });
      if (L > 6.6) put(['dining', 'dinette'], 'c', W / 2, { off: Math.min(L - 2.6, 4.4), pass: .3 });
    } else if (type === 'bed') {
      const b = put(['bed'], 'l', 1.75, { pass: .7 }) || put(['daybed', 'bedS'], 'l', 1.4);
      if (b && b[1] - b[0] > 2) { put(['night'], 'l', b[2] + L / 2 - .3, { fix: 1 }); put(['night'], 'l', b[3] + L / 2 + .3, { fix: 1 }); rug(inn(b[0] + 1, mx), inn(b[1] + .5, mx), inn(b[2] - .45, mz), inn(b[3] + .45, mz)); }
      put(mod(2, 5, .5, L - .8).map(n => 'ward' + n), 'r', 1.5, { clr: .55 }); put(['dresser'], 'r', 3.6, { clr: .5 }); put(['plant'], 'b', W - .4, { off: .25 });
      if (L > 4.6) put(['armchair'], 'l', 4.2, { clr: .3 }); put(['pics'], 'l', 1.75, { thin: 1 });
    } else if (type === 'kitchen') {
      if (L > 2.6) put(['fridge'], 'l', 0, { clr: .5 }); put(mod(2, 6, .6, L - (L > 2.6 ? .9 : .3)).map(n => 'kit' + n), 'l', 1.2, { clr: .7, pass: .7 });
      put(['dining', 'dinette'], 'c', W > 3.6 ? W / 2 + .6 : W - .95, { off: Math.max(.3, Math.min(L * .28, L - 2.4)), pass: .2 }); put(['plant'], 'b', W - .4, { off: .25 });
    } else if (type === 'kids') {
      const b = put(['daybed'], 'l', 1.4); put(['pics'], 'l', 1.4, { thin: 1 }); put(['desk'], 'r', 1.1, { clr: .1 }); put(['toys'], 'r', 2.4, { clr: .4 });
      put(['ward3', 'ward2'], 'l', 3.4, { clr: .5 }); put(['shelf'], 'r', 3.6, { clr: .4 });
      const z = -L / 2 + 1.7; if (b) rug(inn(b[1] + .1, mx), inn(Math.min(b[1] + 1.6, W / 2 - 1.15), mx), inn(z - .8, mz), inn(z + .8, mz));
    } else if (type === 'bath') {
      const b = put(['tub', 'tubS', 'shower'], 'b', 0, { pass: .3 }); put(['basin'], 'l', 1.45, { clr: .45, pass: .5 }); put(['toilet'], 'r', 1.4, { clr: .3, pass: .5 });
      put(['washer'], 'l', 2.3, { clr: .4 }); put(['towel'], 'r', 2.1, { thin: 1 }); if (W > 2.6) put(['shower'], 'b', W, { clr: .3 });
      if (b) rug(inn(-.45, mx - .3), inn(.45, mx - .3), inn(b[3] + .12, mz), inn(b[3] + .72, mz));
    } else if (type === 'hall') {
      put(['door'], 'b', W / 2, { clr: .9, pass: 0 }); put(mod(2, 5, .5, L - 1).map(n => 'ward' + n), 'r', 2, { clr: .55 }); put(['bench'], 'l', 1.6, { clr: .4 }); put(['glass'], 'l', 2.6, { clr: .3 });
      if (W > 1) rug(inn(-.4, mx - .1), inn(.4, mx - .1), inn(-L / 2 + .3, mz), inn(-L / 2 + Math.min(3, L - .3), mz));
      if (W > 2.6) put(['plant'], 'b', .4, { off: .02 });
    } else if (type === 'office') {
      for (let z = 1.1; z < L - .5 && z < 9; z += 1.7) { put(['desk'], 'l', z, { clr: .25, fix: 1 }); if (W > 3.2) put(['desk'], 'r', z, { clr: .25, fix: 1 }); }
      if (W > 4.6 && L > 3.4) put(['dining'], 'c', W / 2, { off: Math.max(.8, Math.min(L - 2.7, 1.4)) }); put(['shelf'], 'r', L, { clr: .4 }); put(['plant'], 'b', W - .4, { off: .25 });
    }
    return win ? body.slice(1) : body;
  };
}
