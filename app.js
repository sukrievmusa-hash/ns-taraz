const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const money = n => Math.round(n).toLocaleString('ru-RU') + ' ₸';
const num = n => String(+n.toFixed(1)).replace('.', ',');
const KEY = 'ns_project';
const COLORS = [['Терракота', '#b4532f'], ['Графит', '#4a4d52'], ['Бежевый', '#d9c3a3'], ['Голубой', '#a9c6da'], ['Чёрный', '#222326']];
const FIN = { mat: 'Матовый', satin: 'Сатин', gloss: 'Глянец', color: 'Цветной', fabric: 'Ткань' };
let D, group = '', room = '';
let P = { items: [], calc: null, name: '', when: '', stage: '' };
/* комнаты в расчёте: название и обычный размер */
const TYPES = { living: ['Гостиная', 4, 5], bed: ['Спальня', 3.6, 4], kitchen: ['Кухня', 3, 3.8], kids: ['Детская', 3, 4], bath: ['Ванная', 2, 2.4], hall: ['Коридор', 1.8, 4.5], office: ['Офис', 5, 6], other: ['Другая', 4, 4] };
const ICON = { living: 'M4 12V9a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3M2 13a2 2 0 0 1 4 0v2h12v-2a2 2 0 0 1 4 0v6H2zM5 19v2M19 19v2', bed: 'M3 20V5M3 16h18v4M21 16v-3a3 3 0 0 0-3-3h-7v6M7 13h.01', kitchen: 'M5 10h14v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM2 12h3M19 12h3M4 7h16M12 7V4', kids: 'M12 21a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM7.5 10a3 3 0 1 1 2-4M16.500 10a3 3 0 1 0-2-4M10 14h.01M14 14h.01M10.500 17.500h3', bath: 'M2 12h20v2a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5zM5 12V6a2.500 2.500 0 0 1 5 0M7 19v2M17 19v2', hall: 'M6 21V3h12v18M3 21h18M14 12h.01', office: 'M3 5h18v11H3zM12 16v4M8 20h8', other: 'M4 4h16v16H4zM4 9h16' };
let C = { type: '', tab: 'room', sub: 'lines', W: 4, L: 5, fin: 'mat', color: 0, spots: 8, m: null, t: 0, tpat: 'line', ch: '', chn: 1, own: false, sized: false, black: false, pat: 'frame', view: 'room', day: false };
try { P = { ...P, ...JSON.parse(localStorage.getItem(KEY)) }; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} };
const waLink = t => `https://wa.me/${D.company.phone}?text=${encodeURIComponent(t)}`;
const byId = id => D.items.find(i => i.id === id);
const cost = i => i.price ? `${money(i.price)}/${i.unit}` : 'Цена после замера';

/* ---------- каталог ---------- */
const pics = (i, nav) => `<div class="pics"><div class="strip" tabindex="-1">${i.photos.map(([f, v], n) =>
  `<figure><img src="img/${esc(f)}.jpg" alt="${esc(i.name)}, фото ${n + 1}" loading="lazy" draggable="false">${v ? '<figcaption>визуализация</figcaption>' : ''}</figure>`).join('')}</div>${
  i.photos.length > 1 ? `<div class="dots">${i.photos.map((_, n) => `<i class="${n ? '' : 'on'}"></i>`).join('')}</div>${
  nav ? '<button class="nav p" aria-label="Предыдущее фото">‹</button><button class="nav n" aria-label="Следующее фото">›</button>' : ''}` : ''}</div>`;
const priceHtml = i => `<div class="price"><b>${cost(i)}</b><span>${esc(i.note)}</span></div>`;
const addBtn = i => { const on = P.items.includes(i.id); return `<button data-add="${i.id}" class="${on ? 'on' : ''}" aria-pressed="${on}">${on ? 'В проекте ✓' : 'В проект'}</button>`; };
const card = i => `<article class="card">${pics(i)}<h4><button data-open="${i.id}">${esc(i.name)}</button></h4><p>${esc(i.short)}</p>${priceHtml(i)}<div class="acts">${addBtn(i)}<button class="more" data-open="${i.id}">Подробнее</button></div></article>`;

function drawList() {
  const shown = D.items.filter(i => i.photos.length && (!room || i.rooms.includes(room)));
  $('#tabs').innerHTML = [{ id: '', name: 'Все' }, ...D.groups].map(g => `<button data-g="${g.id}" aria-pressed="${g.id === group}">${esc(g.name)}</button>`).join('');
  $('#list').innerHTML = D.groups.filter(g => !group || g.id === group).map(g => {
    const it = shown.filter(i => i.group === g.id);
    return it.length ? `<section class="grp"><h3>${esc(g.name)}</h3><p>${esc(g.hint)}</p><div class="cards">${it.map(card).join('')}</div></section>` : '';
  }).join('') || '<p class="empty">Для этой комнаты здесь пока ничего нет. Выберите другой раздел.</p>';
}
document.addEventListener('scroll', e => {
  const s = e.target; if (!s.classList || !s.classList.contains('strip')) return;
  const n = Math.round(s.scrollLeft / s.clientWidth);
  $$('.dots i', s.parentNode).forEach((d, k) => d.classList.toggle('on', k === n));
}, true);

/* ---------- окна, «Назад» закрывает окно ---------- */
/* каждое окно это шаг в истории: «Назад» закрывает верхнее, под ним остаётся предыдущее */
const wins = [];
const drop = () => { const d = wins.pop(); if (d) d.close(); };
function open(d, url) { if (d.open) return; d.showModal(); d.scrollTop = 0; wins.push(d); try { history.pushState({ win: wins.length }, '', url || location.href); } catch (e) {} }
function close(d) {
  if (wins.includes(d)) back(wins.indexOf(d));
}
/* вернуться так, чтобы открытыми остались первые n окон (шаги расчёта тоже лежат в этом списке) */
let cutT = 0;
function back(n) {
  const cut = () => { while (wins.length > n) drop(); };
  try { if (history.state && history.state.win) { history.go(n - wins.length); clearTimeout(cutT); cutT = setTimeout(cut, 400); return; } } catch (e) {}
  cut();
}
addEventListener('popstate', () => { clearTimeout(cutT); const n = (history.state && history.state.win) || 0; while (wins.length > n) drop(); });
$$('dialog').forEach(d => {
  d.addEventListener('cancel', e => { e.preventDefault(); if (wins.length) back(wins.length - 1); });
  d.addEventListener('click', e => { if ((e.target === d && d.id !== 'calc') || e.target.closest('.x')) close(d); });
});
const X = '<button class="x" type="button" aria-label="Закрыть">×</button>';
function openItem(id) {
  const i = byId(id);
  $('#item').innerHTML = `${X}${pics(i, true)}<div class="body"><h3>${esc(i.name)}</h3>${priceHtml(i)}<p>${esc(i.text)}</p>${i.mind ? `<p class="mind">${esc(i.mind)}</p>` : ''}<p>Подходит: ${esc(i.rooms.join(', ').toLowerCase())}.</p><div class="acts">${addBtn(i)}</div><a class="btn red" target="_blank" rel="noopener" href="${waLink(`Здравствуйте! Интересует потолок «${i.name}». Подскажите по цене и замеру.`)}">Спросить в WhatsApp</a></div>`;
  open($('#item'));
}

/* ---------- проект ---------- */
function toggle(id) {
  P.items = P.items.includes(id) ? P.items.filter(x => x !== id) : [...P.items, id];
  save(); badge();
  $$(`[data-add="${id}"]`).forEach(b => { b.outerHTML = addBtn(byId(id)); });
}
function badge() { const n = P.items.length + (P.calc ? 1 : 0); $('#basket').hidden = !n; $('#count').textContent = n; }
const chips = (k, a) => `<div class="chips">${a.map(v => `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${P[k] === v}">${v}</button>`).join('')}</div>`;
function drawProj() {
  const li = P.items.map(byId).filter(Boolean).map(i => `<li><img src="img/${esc(i.photos[0][0])}.jpg" alt=""><div>${esc(i.name)}<span>${cost(i)}</span></div><button type="button" data-del="${i.id}" aria-label="Убрать ${esc(i.name)}">×</button></li>`).join('');
  const c = P.calc ? `<li><div>Расчёт ${esc(P.calc.size)}<span>${esc(P.calc.text)}</span></div><b>${money(P.calc.total)}</b><button type="button" data-del="calc" aria-label="Убрать расчёт">×</button></li>` : '';
  $('#proj').innerHTML = `${X}<form id="pf"><h3>Мой проект</h3><ul>${li + c || '<li>Пока пусто. Добавьте потолок из каталога.</li>'}</ul>
   <label>Ваше имя<input type="text" id="pname" maxlength="60" autocomplete="given-name"></label>
   <div>Когда нужен потолок${chips('when', ['Сейчас', 'В течение месяца', 'Позже'])}</div>
   <div>Стадия ремонта${chips('stage', ['Черновая', 'Чистовая', 'Ремонт закончен'])}</div>
   <a class="btn red wide" id="send" target="_blank" rel="noopener">Отправить в WhatsApp</a>
   <p class="small">Откроется WhatsApp с готовым текстом. Отправляете вы сами.</p></form>`;
  $('#pname').value = P.name; msg();
}
function msg() {
  const L = ['Здравствуйте! Хочу записаться на бесплатный замер.'];
  if (P.name) L.push('Имя: ' + P.name);
  if (P.items.length) L.push('Понравилось: ' + P.items.map(byId).filter(Boolean).map(i => i.name).join(', '));
  if (P.calc) L.push(`Расчёт на сайте: ${P.calc.size}, ${P.calc.text}. Примерно ${money(P.calc.total)}`);
  if (P.when) L.push('Когда нужен: ' + P.when.toLowerCase());
  if (P.stage) L.push('Стадия ремонта: ' + P.stage.toLowerCase());
  $('#send').href = waLink(L.join('\n'));
}
$('#proj').addEventListener('submit', e => e.preventDefault());
$('#proj').addEventListener('input', e => { if (e.target.id === 'pname') { P.name = e.target.value.trim(); save(); msg(); } });

/* ---------- расчёт ---------- */
const LIM = { w: [1, 10], l: [1, 15], a: [1, 150] };
const read = (id, k = id) => { const v = parseFloat($('#' + id).value.replace(',', '.')); return v >= LIM[k][0] && v <= LIM[k][1] ? v : null; };
const clamp = (v, [a, b]) => Math.max(a, Math.min(b, v));
/* меняем один размер, остальные подстраиваются; поле, в котором печатают, не трогаем */
function setSize(id, v) {
  C.sized = true;
  if (id === 'a') { const k = Math.sqrt(v / (C.W * C.L)); C.W = clamp(C.W * k, LIM.w); C.L = clamp(v / C.W, LIM.l); C.W = clamp(v / C.L, LIM.w); }
  else C[id === 'w' ? 'W' : 'L'] = v;
  showSize(id);
}
/* света не больше, чем помещается в комнату; пока человек сам не выбрал споты, их число растёт с площадью */
const even = v => 2 * Math.floor(v / 2);
const spotMax = () => even(clamp(C.W * C.L * 1.2, [4, 40]));
/* ---------- сколько света на самом деле ----------
   Освещённость = световой поток × доля, дошедшая до пола / площадь. Потоки обычных светильников, лм:
   спот GX53 10 Вт, метр линии, светильник трека, люстра; у парящей подсветки в комнату попадает малая часть. */
const LM = { spot: 800, line: 1000, head: 700, float: 150, ring: 3500, horn: 3000, flat: 3000 };
const LAMPS = { ring: 'Кольцо', horn: 'Рожки', flat: 'Плоская' };
const NORM = { bath: 100, hall: 100, office: 300 };                    // остальные комнаты 200 лк на полу
const norm = () => NORM[C.type] || 200;
const useful = () => { const i = C.W * C.L / (2.8 * (C.W + C.L)); return .8 * i / (i + .6); };    // чем теснее комната, тем больше света теряется на стенах
const lampOk = () => Math.min(C.W, C.L) >= 1.6;
const lampMax = (m, t) => { const b = lampBox(m, t, C.W, C.L, pat(), C.tpat); return lampOk() ? clamp(Math.floor((b.long ? b.l : b.w) / (b.tight ? .9 : 1.8)), [1, 4]) : 0; };
const lampN = (m, t) => C.ch ? Math.min(C.chn, lampMax(m, t)) : 0;
const headN = t => Math.round(t / .8);
const pat = () => C.ch && lampOk() && C.pat === 'zig' ? 'frame' : C.pat;        // зигзаг идёт через центр, там висит люстра
const flux = (n, m, t) => n * LM.spot + m * LM.line + headN(t) * LM.head + lampN(m, t) * (LM[C.ch] || 0) + ($('#fl').checked ? 2 * (C.W + C.L) * LM.float : 0);
const lack = (m, t) => Math.max(0, 2 * Math.ceil((norm() * C.W * C.L / useful() - flux(0, m, t)) / LM.spot / 2 - .05));   // сколько спотов нужно до нормы
/* пока человек сам не выбрал споты, их столько, чтобы света хватало */
const spotN = (m, t) => { const S = C.W * C.L; return Math.min(spotMax(), C.own ? C.spots : Math.max(S < 3 ? 2 : 4, 2 * Math.round(S / 5), lack(m, t))); };
const lineMax = () => { const { W, L } = C; return Math.max(1, Math.floor(Math.min(30, pat() === 'frame' ? frameMax(W, L) : Math.min(W * L * 1.2, Math.max(1, Math.floor(W / .35 - 1)) * L * .8)))); };
/* сначала стоит квадрат из линий: отступ от стен четверть комнаты, но не больше метра */
const lineN = () => { const { W, L } = C, a = Math.min(W, L), d = clamp(a / 4, [.4, 1]); return Math.min(lineMax(), C.m !== null ? C.m : a < 1.6 ? 0 : Math.round(2 * (W + L - 4 * d))); };
function pickType(t) {
  C.type = t; if (!C.sized) { [, C.W, C.L] = TYPES[t]; showSize(); }
  drawCalc();
}
function showSize(skip) {
  const v = { w: C.W, l: C.L, a: C.W * C.L };
  for (const k in v) if (k !== skip) $('#' + k).value = String(+v[k].toFixed(k === 'a' ? 1 : 2)).replace('.', ',');
  $('#wr').value = C.W; $('#lr').value = C.L;
}
function calc() {
  const W = C.W, L = C.L, m = lineN(), t = Math.min(C.t, trackMax(m, C.W, C.L, pat(), C.tpat, C.ch && lampOk())), kl = lampN(m, t), n = spotN(m, t), S = W * L, per = 2 * (W + L), i = byId(C.fin), k = D.calc;
  const inst = !k.noInstall.includes(C.fin), fl = $('#fl').checked, tp = $('#tp').checked;
  const R = [[`Полотно ${FIN[C.fin].toLowerCase()}, ${num(S)} м²`, S * i.price], ['Монтаж', inst ? S * k.install : null]];
  if (n) R.push([`Споты, ${n} шт`, n * byId('spots').price]);
  if (m) R.push([`Световые линии, ${m} м`, m * byId('lines').price]);
  if (t) R.push([`Магнитный трек, ${t} м`, t * byId('track').price]);
  if (kl) R.push([`Люстра «${LAMPS[C.ch]}», ${kl} шт`, null]);
  if (fl) R.push([`Парящий профиль, ${num(per)} м`, per * byId('float').price]);
  if (tp) R.push([`Чёрная лента, ${num(per)} м`, per * byId('tape').price]);
  return { W, L, n, m, t, k: kl, lx: flux(n, m, t) * useful() / S, fl, tp, R, inst, total: Math.round(R.reduce((a, r) => a + (r[1] || 0), 0) / 100) * 100 };
}
/* ---------- раскладка света ----------
   Всё симметрично относительно центра комнаты: споты стоят ровными рядами между стеной и линиями. */
const WALL = .3, GAP = .5;                                             // рамка не ближе 30 см к стене, между двумя рамками 25 см
const frameMax = (W, L) => { const p = 2 * (W + L - 4 * WALL); return Math.min(W, L) >= 2 ? 2 * p - 8 * GAP / 2 : p; };
/* рамки [ширина, длина], общая длина равна m */
function frames(m, W, L) {
  const two = m > 2 * (W + L - 4 * WALL) + .001, p = two ? (m + 4 * GAP) / 2 : m, a = Math.min(W, L), b = Math.max(W, L);
  const s = Math.max((p / 2 + a - b) / 2, Math.min(p / 2 * a / (a + b), .45 * a)), l = p / 2 - s, f = W <= L ? [s, l] : [l, s];
  return two ? [f, [f[0] - GAP, f[1] - GAP]] : [f];
}
const lineCount = (m, L) => Math.ceil(m / (L * .8) - .001);
function lineSegs(m, W, L, pat) {
  if (!m) return [];
  if (pat === 'frame') return frames(m, W, L).flatMap(([w, l]) => { const x = w / 2, z = l / 2; return [[-x, -z, x, -z], [x, -z, x, z], [x, z, -x, z], [-x, z, -x, -z]]; });
  if (pat === 'zig') {
    for (let n = 3; n < 40; n++) { const len = m / n, S = Math.min(L * .84, m * .8), dz = S / n, dx = Math.sqrt(len * len - dz * dz); if (dx <= W * .6) return Array.from({ length: n }, (_, i) => { const s = i % 2 ? 1 : -1; return [s * dx / 2, S / 2 - i * dz, -s * dx / 2, S / 2 - (i + 1) * dz]; }); }
  }
  const n = lineCount(m, L), len = m / n;
  return Array.from({ length: n }, (_, i) => { const x = ((i + 1) / (n + 1) - .5) * W; return [x, -len / 2, x, len / 2]; });
}
/* ровные ряды; если поровну не делится, лишние споты уходят в крайние ряды: 5, 4, 5 */
function grid(n, W, L) {
  let best = null;
  for (let r = 1; r <= n; r++) {
    const base = Math.floor(n / r), extra = n - base * r; if (extra % 2 && !(r % 2)) continue;
    const bad = Math.abs(Math.log(W * r * r / (n * L))) + (extra ? .7 : 0); if (best && bad >= best.bad) continue;
    const rows = Array(r).fill(base); let e = extra; if (e % 2) { rows[(r - 1) / 2]++; e--; } for (let k = 0; e > 0; k++, e -= 2) { rows[k]++; rows[r - 1 - k]++; }
    best = { bad, rows };
  }
  return best ? best.rows.flatMap((c, r) => Array.from({ length: c }, (_, i) => [((i + .5) / c - .5) * W, ((r + .5) / best.rows.length - .5) * L])) : [];
}
const column = (x, n, L) => Array.from({ length: n }, (_, i) => [x, ((i + .5) / n - .5) * L]);
/* споты кругом по прямоугольнику: углы и поровну на противоположных сторонах */
function around(n, X, Z) {
  if (n < 4) return n ? (Z >= X ? [[0, -Z], [0, Z]] : [[-X, 0], [X, 0]]) : [];
  const out = [[-X, -Z], [X, -Z], [X, Z], [-X, Z]]; let a = 0, b = 0;
  for (let r = n - 4; r > 1; r -= 2) if (Z / (a + 1) >= X / (b + 1)) a++; else b++;
  for (let i = 1; i <= a; i++) { const z = (2 * i / (a + 1) - 1) * Z; out.push([-X, z], [X, z]); }
  for (let i = 1; i <= b; i++) { const x = (2 * i / (b + 1) - 1) * X; out.push([x, -Z], [x, Z]); }
  return out;
}
function spotsFor(n, m, W, L, pat, lamps) {
  if (!m && lamps) { const d = clamp(Math.min(W, L) / 5, [.25, .7]); return around(n, W / 2 - d, L / 2 - d); }   // в центре люстра, споты по кругу
  if (!m) return grid(n, W, L);
  if (pat === 'frame') {
    const f = frames(m, W, L), [w, l] = f[0], [iw, il] = f[f.length - 1], ring = Math.min((W - w) / 2, (L - l) / 2), inside = !lamps && Math.min(iw, il) >= 1, room = inside ? 2 * Math.floor(iw * il * 2) : 0;
    if (ring < .4 && room >= n) return grid(n, iw, il);
    const X = (W + w) / 4, Z = (L + l) / 4, fit = Math.max(4, 2 * Math.floor(2 * (X + Z) / .6)), out = n - Math.min(room, Math.max(0, n - fit));
    return [...around(out, X, Z), ...grid(n - out, iw, il)];
  }
  if (pat === 'zig') return [...column(-.4 * W, n / 2, L), ...column(.4 * W, n / 2, L)];
  return between(n, lineCount(m, L) + 1, W, L);
}
/* ровные ряды в промежутках между полосами */
function between(n, g, W, L, lamps) {
  const X = i => ((i + .5) / g - .5) * W, cnt = Array(g).fill(0), mid = lamps && g % 2 ? (g - 1) / 2 : -1;   // в средний ряд под люстру споты не ставим
  if (n % g === 0 && mid < 0) cnt.fill(n / g); else if (2 * L / n >= .55) cnt[0] = cnt[g - 1] = n / 2;
  else for (let r = n; r > 0; r -= 2) { let k = 0; for (let i = 1; i < g / 2; i++) if (i !== mid && cnt[i] < cnt[k]) k = i; if (k === g - 1 - k) cnt[k] += 2; else { cnt[k]++; cnt[g - 1 - k]++; } }
  return cnt.flatMap((c, i) => column(X(i), c, L));
}
/* магнитный трек: внутри квадрата из линий, по центру между полосами или сам по себе */
const rect = ([w, l]) => { const x = w / 2, z = l / 2; return [[-x, -z, x, -z], [x, -z, x, z], [x, z, -x, z], [-x, z, -x, -z]]; };
const runs = (t, w, max, two) => { let k = Math.ceil(t / max - .001); if (two) k = 2 * Math.ceil(k / 2); return Array.from({ length: k }, (_, i) => { const x = ((i + .5) / k - .5) * w; return [x, -t / k / 2, x, t / k / 2]; }); };
const inner = (m, W, L) => frames(m, W, L).pop();
function trackMax(m, W, L, pat, tpat, lamps) {
  const box = pat === 'frame' && m, [w, l] = box ? inner(m, W, L) : [W, L], sq = 2 * (w + l - 4 * WALL);
  if (tpat === 'frame' && (box || !m) && Math.min(w, l) >= 1.2) return Math.min(30, Math.floor(sq));
  if (box && lamps && w < 1.4) return 0;
  if (box) return Math.max(0, Math.min(30, Math.floor(Math.floor(w / .5) * (l - .4))));
  return Math.floor(Math.min(30, (m && pat === 'zig' ? 2 : Math.max(1, Math.floor(W / .4 - 2 - (m ? lineCount(m, L) : 0)))) * L * .8));
}
/* место под люстры: внутри квадрата из линий или трека, иначе вся комната; ряд люстр идёт вдоль полос и трека */
function lampBox(m, t, W, L, pat, tpat) {
  const fr = m && pat === 'frame', [bw, bl] = fr ? inner(m, W, L) : [W, L], sq = t && tpat === 'frame' && (fr || !m) && Math.min(bw, bl) >= 1.2 ? frames(t, bw, bl)[0] : null, ok = sq && Math.min(...sq) >= .8;
  const [w, l] = ok ? sq : [bw, bl], long = (m && !fr) || (t && !ok) || l >= w; return { w, l, long, square: ok, tight: fr || ok };
}
function layout(n, m, t, W, L, pat, tpat, k = 0) {
  const lines = lineSegs(m, W, L, pat), fr = pat === 'frame', box = lampBox(m, t, W, L, pat, tpat), square = (w, l) => k ? box.square : tpat === 'frame' && Math.min(w, l) >= 1.2;
  const lamps = Array.from({ length: k }, (_, i) => { const q = ((i + .5) / k - .5) * (box.tight ? 1 : .8); return box.long ? [0, q * box.l] : [q * box.w, 0]; });
  const done = (segs, tr, spots) => ({ segs, tr, spots, lamps, heads: tr.flatMap(([a, b, c, d]) => { const k = Math.max(1, Math.round(Math.hypot(c - a, d - b) / .8)); return Array.from({ length: k }, (_, i) => [a + (c - a) * (i + .5) / k, b + (d - b) * (i + .5) / k]); }) });
  if (!t && !(k && m && !fr)) return done(lines, [], spotsFor(n, m, W, L, pat, k));
  if (m && pat === 'frame') { const [w, l] = frames(m, W, L)[0], [iw, il] = inner(m, W, L); return done(lines, !t ? [] : square(iw, il) ? rect(frames(t, iw, il)[0]) : runs(t, iw, il - .4, k), around(n, (W + w) / 4, (L + l) / 4)); }
  if (!m && square(W, L)) return done([], rect(frames(t, W, L)[0]), spotsFor(n, t, W, L, 'frame', k));
  if (m && pat === 'zig') { const z = lineSegs(m, W / 1.5, L, pat); if (z[0][0] !== z[0][2]) return done(z, [-.3, .3].map(k => [k * W, -t / 4, k * W, t / 4]), [...column(-.42 * W, n / 2, L), ...column(.42 * W, n / 2, L)]); }
  /* полосы и трек вперемешку, но симметрично: снаружи линии, ближе к центру трек */
  let kt = t ? Math.ceil(t / (L * .8) - .001) : 0, kl = m ? lineCount(m, L) : 0; if (k) { kt = 2 * Math.ceil(kt / 2); kl = 2 * Math.ceil(kl / 2); } else if (kt % 2 && kl % 2) kl++;
  const half = [...Array(kl >> 1).fill(0), ...Array(kt >> 1).fill(1)], all = [...half, ...(kl % 2 ? [0] : kt % 2 ? [1] : []), ...half.slice().reverse()], N = all.length;
  const strip = (type, len) => all.flatMap((v, i) => { const x = ((i + 1) / (N + 1) - .5) * W; return v === type ? [[x, -len / 2, x, len / 2]] : []; });
  return done(m ? strip(0, m / kl) : [], t ? strip(1, t / kt) : [], between(n, N + 1, W, L, k));
}
function plan(c, spots, segs, big, tr, lamps) {
  const k = big ? 210 / Math.max(c.W, c.L) : (46 + 5 * Math.max(c.W, c.L)) / Math.max(c.W, c.L), w = c.W * k, h = c.L * k, f = n => n.toFixed(1);
  return `<svg width="${f(w + 46)}" height="${f(h + 24)}"><rect x="2" y="2" width="${f(w)}" height="${f(h)}" rx="2" fill="rgba(255,255,255,.14)" stroke="#fff" stroke-width="1.5"/><g transform="translate(${f(2 + w / 2)} ${f(2 + h / 2)})" stroke="#f3d3a4" stroke-width="2">${segs.map(s => `<path d="M${f(s[0] * k)} ${f(s[1] * k)}L${f(s[2] * k)} ${f(s[3] * k)}"/>`).join('')}${tr.map(s => `<path stroke="#a3978e" stroke-dasharray="4 2" d="M${f(s[0] * k)} ${f(s[1] * k)}L${f(s[2] * k)} ${f(s[3] * k)}"/>`).join('')}${spots.map(s => `<circle cx="${f(s[0] * k)}" cy="${f(s[1] * k)}" r="1.6" fill="#fff" stroke="none"/>`).join('')}${lamps.map(s => `<circle cx="${f(s[0] * k)}" cy="${f(s[1] * k)}" r="4" fill="none"/>`).join('')}</g><text x="${f(2 + w / 2)}" y="${f(h + 18)}" text-anchor="middle">${num(c.W)}</text><text x="${f(w + 8)}" y="${f(h / 2 + 6)}">${num(c.L)}</text></svg>`;
}
/* ---------- вопросы по одному, в конце готовый потолок ---------- */
const SIZES = { living: [[3, 4], [4, 5], [5, 7]], bed: [[3, 3], [3.6, 4], [4, 5]], kitchen: [[2.5, 3], [3, 3.8], [4, 5]], kids: [[2.5, 3], [3, 4], [4, 4.5]], bath: [[1.5, 1.8], [2, 2.4], [2.5, 3.5]], hall: [[1.4, 3], [1.8, 4.5], [2, 7]], office: [[4, 4], [5, 6], [6, 8]], other: [[3, 3], [4, 4], [5, 7]] };
const FLOW = ['type', 'size', 'fin', 'light', 'edge'];
const ASK = {
  type: ['Какая это комната?'], size: ['Какого она размера?', 'Выберите похожую. Точно померит замерщик.'], own: ['Ширина и длина комнаты', 'Можно примерно.'],
  fin: ['Какой потолок нравится?', 'Цена за м² полотна, без монтажа.'], color: ['Какой цвет?', 'Оттенков больше, образцы привезёт замерщик.'],
  light: ['Какой нужен свет?', 'Сколько светильников нужно, посчитаем сами.'], edge: ['Сделать подсветку по краям?', 'Потолок будто парит над стенами.'],
};
let step = 'type', from = 0, kind = '', shown = 0;                                   // from: сколько окон оставить, когда меняют один ответ из результата
const photo = (a, img, name, text) => `<button type="button" data-a="${a}"><img src="img/t/${img}.jpg" alt="" draggable="false"><b>${name}</b><span>${text}</span></button>`;
const unsure = '<button type="button" class="unsure" data-a="">Не знаю, подберите сами</button>';
const outline = ([w, l]) => { const k = 6.4, a = w * k, b = l * k; return `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="${32 - a / 2}" y="${32 - b / 2}" width="${a}" height="${b}" rx="1.5"/></svg>`; };
const per = id => { const i = byId(id); return i.price ? cost(i) : 'цена после замера'; };
const CARDS = {
  type: () => Object.entries(TYPES).map(([k, v]) => `<button type="button" data-a="${k}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>${v[0]}</button>`).join(''),
  size: () => SIZES[C.type || 'other'].map((s, i) => `<button type="button" data-a="${i}">${outline(s.map(v => v * Math.min(1, 9.5 / SIZES[C.type || 'other'][2][1])))}<b>${['Небольшая', 'Средняя', 'Большая'][i]}</b><span>${num(s[0])} × ${num(s[1])} м, ${num(s[0] * s[1])} м²</span></button>`).join('') + `<button type="button" data-a="own"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 44 44 12l8 8-32 32H12zM38 18l8 8"/></svg><b>Свой размер</b><span>Знаю ширину и длину</span></button>`,
  own: () => [['w', 'Ширина'], ['l', 'Длина']].map(([k, n]) => `<div><label for="q${k}">${n}, м</label><div class="num"><button type="button" data-o="${k}" data-by="-.1" aria-label="${n} меньше">−</button><input type="text" inputmode="decimal" id="q${k}" maxlength="5" value="${num(C[k.toUpperCase()])}"><button type="button" data-o="${k}" data-by=".1" aria-label="${n} больше">+</button></div></div>`).join('') + '<p id="qs"></p><button type="button" class="btn red" data-a="ok">Дальше</button>',
  fin: () => photo('mat', 'mat', 'Матовый', 'Ровный, без блеска').replace('</span>', `<i>${per('mat')}</i></span>`) + [['satin', 'Сатин', 'Мягкий блеск'], ['gloss', 'Глянец', 'Отражает комнату'], ['color', 'Цветной', 'Под ваш интерьер'], ['fabric', 'Ткань', 'Фактура ткани']].map(([k, n, s]) => photo(k, k, n, `${s}<i>${per(k)}</i>`)).join('') + unsure,
  color: () => COLORS.map((x, n) => `<button type="button" data-a="${n}"><em style="background:${x[1]}"></em>${x[0]}</button>`).join(''),
  light: () => photo('spots', 'spots', 'Споты', 'Ровный свет по всей комнате') + photo('lines', 'lines', 'Световые линии', 'Современно и ярко') + photo('track', 'track', 'Магнитный трек', 'Светильники можно двигать') + photo('lamp', 'lamp', 'Люстра и споты', lampOk() ? 'Люстра в центре, споты вокруг' : 'В узкой комнате не поместится') + unsure,
  edge: () => photo('1', 'float', 'Да, парящий потолок', per('float')) + photo('0', 'mat', 'Нет, обычный край', 'Без доплаты'),
};
/* что было выбрано раньше: подсвечиваем, когда человек вернулся на шаг назад */
const chosen = () => ({ type: C.type, size: C.sized ? String(SIZES[C.type || 'other'].findIndex(s => s[0] === C.W && s[1] === C.L)).replace('-1', 'own') : '', fin: C.asked ? C.fin : '', color: C.dyed && C.fin === 'color' ? String(C.color) : '', light: kind, edge: C.edge })[step];
function show(s) {
  step = s; shown = Date.now(); const q = ASK[s], n = FLOW.indexOf({ own: 'size', color: 'fin' }[s] || s);
  $('#ask').hidden = !q; $('#work').hidden = !!q; $('#work').classList.toggle('res', s === 'result');
  $('#calcBack').textContent = s === 'type' && !from ? '‹ На сайт' : '‹ Назад'; $('#calcEnd').hidden = s === 'type' && !from;
  $('#calcName').textContent = s === 'result' ? 'Ваш потолок' : s === 'all' ? 'Все настройки' : 'Расчёт потолка';
  if (!q) return drawCalc();
  $('#askn').textContent = from ? 'Меняем ответ' : `Вопрос ${n + 1} из ${FLOW.length}`; $('#askbar').hidden = !!from; $('#askbar').style.setProperty('--p', (n + 1) / FLOW.length);
  $('#askh').textContent = q[0]; $('#askp').textContent = q[1] || '';
  $('#asks').className = s; $('#asks').innerHTML = CARDS[s](); $('#eg').hidden = !['fin', 'light', 'edge'].includes(s);
  const v = chosen(); $$('#asks [data-a]').forEach(b => { if (v && b.dataset.a === v) b.setAttribute('aria-pressed', 'true'); });
  if (s === 'light') $('#asks [data-a=lamp]').disabled = !lampOk();
  if (s === 'own') ownSize();
  $('#ask').scrollTop = 0; $('#askh').focus({ preventScroll: true });
}
/* каждый шаг это запись в истории: кнопка «Назад» на телефоне возвращает к прошлому вопросу */
function go(s) { const was = step, f = from; wins.push({ close: () => { from = f; show(was); } }); try { history.pushState({ win: wins.length }, '', location.href); } catch (e) {} show(s); }
function edit(s) { const n = wins.length; go(s); from = n; show(s); }
/* свет подбирается под площадь: человек выбирает только вид */
function setLight(k) {
  kind = k || 'spots'; C.m = 0; C.t = 0; C.ch = ''; C.own = false; C.tpat = 'line';
  if (k === 'lines') { const thin = Math.min(C.W, C.L) < 1.6; C.pat = thin ? 'along' : 'frame'; C.m = thin ? Math.min(lineMax(), Math.round(C.L * .8)) : null; }
  if (k === 'track') C.t = Math.min(Math.max(2, Math.round(C.L * .6)), trackMax(0, C.W, C.L, C.pat, 'line', false));
  if (k === 'lamp') { C.ch = 'horn'; C.chn = 1; }
}
function ownSize() {
  const v = ['w', 'l'].map(k => { const x = read('q' + k, k); $('#q' + k).classList.toggle('bad', x === null); return x; }), ok = v[0] && v[1];
  $('#qs').textContent = ok ? `Площадь ${num(v[0] * v[1])} м²` : 'Ширина от 1 до 10 м, длина от 1 до 15 м'; $('#asks [data-a=ok]').disabled = !ok; return ok ? v : null;
}
function answer(a) {
  if (Date.now() - shown < 300) return;                                 // двойное нажатие не должно перескочить вопрос
  const s = step; let next = FLOW[FLOW.indexOf(s) + 1] || 'result';
  if (s === 'type') { C.type = a; if (!from) { C.sized = false; [, C.W, C.L] = TYPES[a]; } }
  if (s === 'size') { if (a === 'own') return go('own'); [C.W, C.L] = SIZES[C.type || 'other'][a]; C.sized = true; }
  if (s === 'own') { const v = ownSize(); if (!v) return; [C.W, C.L] = v; C.sized = true; next = 'fin'; }
  if (s === 'fin') { C.fin = a || 'mat'; C.asked = true; if (a === 'color') return go('color'); }
  if (s === 'color') { C.color = +a; C.dyed = true; next = 'light'; }
  if (s === 'light') setLight(a);
  if (s === 'edge') { C.edge = a; $('#fl').checked = a === '1'; }
  if (s === 'size' || s === 'own') { showSize(); if (kind && !C.own) setLight(kind === 'lamp' && !lampOk() ? 'spots' : kind); }
  if (from) back(from); else go(next);
}
/* готовый результат: ответы плитками, каждую можно поменять */
function result(c) {
  const i = [c.m && `линии ${c.m} м`, c.t && `трек ${c.t} м`, c.k && (c.k > 1 ? `люстры ${c.k} шт` : 'люстра'), c.n && `споты ${c.n} шт`].filter(Boolean).join(', ') || 'без света';
  const T = [['type', 'Комната', TYPES[C.type || 'other'][0]], ['size', 'Размер', `${num(c.W)} × ${num(c.L)} м`], ['fin', 'Потолок', FIN[C.fin]], ['edge', 'Края', c.fl ? 'Парящие' : 'Обычные'], ['light', 'Свет', i[0].toUpperCase() + i.slice(1)]];
  html('#tiles', T.map(([k, n, v]) => `<button type="button" data-edit="${k}"><span>${n}</span><b>${v}</b></button>`).join(''));
}
let room3d = null, noGL = false, wait = 0;
const html = (s, h) => { const e = $(s); if (e._h !== h) e.innerHTML = e._h = h; };       // не трогаем страницу, если ничего не поменялось
const later = () => { if (!wait) wait = requestAnimationFrame(() => { wait = 0; drawCalc(true); }); };
/* подсказка: хватит ли света вечером, и кнопка, которая добавляет недостающее */
function light(c) {
  const r = c.lx / norm(), need = Math.min(spotMax(), lack(c.m, c.t)), add = need - c.n, e = $('#lux');
  const word = r < .35 ? 'Темно' : r < .9 ? 'Мало света' : r > 2.5 ? 'Ярко, с запасом' : 'Света хватает';
  e.className = r < .9 ? 'low' : ''; e.disabled = !(r < .9 && add > 0); e.dataset.need = need;
  html('#lux', `${word}${r < .9 && add > 0 ? `<b>+${add} ${add % 10 > 1 && add % 10 < 5 && (add < 10 || add > 20) ? 'спота' : 'спотов'}</b>` : ''}`);
  $('#luxt').textContent = `Вечером света около ${Math.round(c.lx / 10) * 10} лк, для этой комнаты нужно от ${norm()} лк.`;
}
function drawCalc(moving) {
  const c = calc(), press = (s, f) => $$(s).forEach(b => b.setAttribute('aria-pressed', f(b.dataset)));
  $('#mo').textContent = c.m ? c.m + ' м' : 'нет'; $('#so').textContent = c.n;
  $('#total').textContent = money(c.total);
  html('#parts', c.R.map(r => `<li>${r[0]}<b>${r[1] === null ? 'после замера' : money(r[1])}</b></li>`).join(''));
  $('#colors').hidden = C.fin !== 'color'; $('#spotc').hidden = !c.n; $('#pat').hidden = !c.m;
  press('[data-tab]', d => d.tab === C.tab); press('[data-sub]', d => d.sub === C.sub);
  $$('[data-pan]').forEach(e => e.classList.toggle('on', e.dataset.pan === C.tab)); $$('[data-part]').forEach(e => e.classList.toggle('on', e.dataset.part === C.sub));
  press('[data-fin]', d => d.fin === C.fin); press('[data-col]', d => +d.col === C.color); press('#calc [data-type]', d => d.type === C.type);
  $('.seg.right').hidden = C.type === 'bath' || C.type === 'hall';                       // там нет окна
  press('[data-view]', d => d.view === C.view); press('[data-day]', d => !!d.day === C.day); press('[data-black]', d => !!d.black === C.black); press('[data-pat]', d => d.pat === pat()); $('[data-pat=zig]').hidden = pat() !== C.pat || (C.ch && lampOk());
  $('#m').max = lineMax(); $('#m').value = c.m;
  const tm = trackMax(c.m, c.W, c.L, pat(), C.tpat, C.ch && lampOk()); $('#t').max = Math.max(1, tm); $('#t').value = c.t; $('#t').disabled = !tm;
  $('#to').textContent = c.t ? c.t + ' м' : tm ? 'нет' : 'не помещается рядом с линиями'; $('#tpat').hidden = !c.t || (c.m && pat() !== 'frame'); press('[data-tpat]', d => d.tpat === C.tpat);
  result(c); light(c); const lm = lampMax(c.m, c.t); press('[data-lamp]', d => d.lamp === (lm ? C.ch : '')); $$('[data-lamp]').forEach(b => { b.disabled = !lm && !!b.dataset.lamp; }); $('#lampn').hidden = !c.k || lm < 2; $('#lo').textContent = c.k; $('#lampno').hidden = !!lm;
  const { segs, tr, heads, spots, lamps } = layout(c.n, c.m, c.t, c.W, c.L, pat(), C.tpat, c.k), top = C.view === 'top';
  $('#plan').hidden = top && !noGL; if (noGL || innerWidth > 900) html('#plan', plan(c, spots, segs, noGL, tr, lamps));
  $('#dw').hidden = $('#dl').hidden = !top || noGL; $('#dw').textContent = num(c.W) + ' м'; $('#dl').textContent = num(c.L) + ' м';
  if (room3d) room3d.draw({ ...c, type: C.type || 'living', spots, segs, tr, heads, lamps, lamp: C.ch, lm: LM, fin: C.fin, view: C.view, day: C.day, black: C.black,
    color: { mat: '#f4f2ee', satin: '#f1eeea', gloss: '#f2f3f4', color: COLORS[C.color][1], fabric: '#f0e9dc' }[C.fin],
    labels: (a, b) => { $('#dw').style.cssText = `left:${a[0]}px;top:${a[1]}px`; $('#dl').style.cssText = `left:${b[0]}px;top:${b[1]}px`; } }, moving === true);
}
/* 3D загружается заранее, когда человек подходит к расчёту, или сразу при открытии */
let asked = false;
function load3d() {
  if (asked || !D) return; asked = true;
  import('./room3d.js?v=9').then(m => { room3d = m.createRoom($('#view3d')); }).catch(() => { noGL = true; $('#view3d').classList.add('flat'); }).then(() => { $('.load').remove(); drawCalc(); });
}
const near = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { near.disconnect(); load3d(); } }, { rootMargin: '700px' });
/* калькулятор: отдельный экран поверх сайта, у него своя ссылка #raschet */
function openCalc() { load3d(); from = 0; open($('#calc'), '#raschet'); show(C.edge ? 'result' : 'type'); ['mat', 'satin', 'gloss', 'color', 'fabric', 'spots', 'lines', 'track', 'lamp', 'float'].forEach(n => { new Image().src = `img/t/${n}.jpg`; }); }
$('#calcBack').onclick = () => { if (wins.length) back(wins.length - 1); };
$('#calcEnd').onclick = () => close($('#calc'));
$('#ask').addEventListener('input', () => { if (step === 'own') ownSize(); });
$('#ask').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') answer('ok'); });
/* клавиатура на телефоне закрывает низ экрана: сжимаем калькулятор до видимой части */
if (window.visualViewport) { const vv = visualViewport, fit = () => { const k = innerHeight - vv.height > 120 && vv.scale < 1.05, s = $('.app').style; s.height = k ? vv.height + 'px' : ''; s.transform = k ? `translateY(${vv.offsetTop}px)` : ''; }; vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }
$('#form').addEventListener('input', e => {
  const id = e.target.id;
  if (LIM[id]) { const v = read(id); e.target.classList.toggle('bad', v === null); if (v === null) return; setSize(id, v); }
  if (id === 'm') C.m = +e.target.value;
  if (id === 't') C.t = +e.target.value;
  if (id === 'wr') (setSize('w', +e.target.value), showSize()); if (id === 'lr') (setSize('l', +e.target.value), showSize());
  later();
});
$('#form').addEventListener('focusout', e => { if (LIM[e.target.id]) { e.target.classList.remove('bad'); showSize(); } });
$('#form').addEventListener('focusin', e => { if (LIM[e.target.id]) e.target.select(); });
$('#form').addEventListener('submit', e => {
  e.preventDefault(); const c = calc(), t = [FIN[C.fin].toLowerCase() + (C.fin === 'color' ? ` (${COLORS[C.color][0].toLowerCase()})` : '')];
  if (c.n) t.push(`споты ${C.black ? 'чёрные' : 'белые'} ${c.n} шт`); if (c.m) t.push(`линии ${c.m} м (${{ along: 'полосы', frame: 'квадрат', zig: 'зигзаг' }[pat()]})`); if (c.t) t.push(`магнитный трек ${c.t} м`); if (c.k) t.push(`люстра «${LAMPS[C.ch].toLowerCase()}» ${c.k} шт`); if (c.fl) t.push('парящий профиль'); if (c.tp) t.push('чёрная лента'); if (!c.inst) t.push('без монтажа');
  P.calc = { size: `${C.type && C.type !== 'other' ? TYPES[C.type][0] + ', ' : ''}${num(c.W)} × ${num(c.L)} м (${num(c.W * c.L)} м²)`, text: t.join(', '), total: c.total };
  save(); badge(); drawProj(); open($('#proj'));
});

/* ---------- нажатия ---------- */
document.addEventListener('click', e => {
  if (e.target.closest('a[href="#raschet"]')) { e.preventDefault(); return openCalc(); }
  const b = e.target.closest('button'), im = e.target.closest('.card .strip');
  if (im) return openItem($('[data-open]', im.closest('.card')).dataset.open);
  if (!b) return; const d = b.dataset;
  if (d.g !== undefined) { group = d.g; drawList(); }
  else if (d.open) openItem(d.open);
  else if (d.add) toggle(d.add);
  else if (d.a !== undefined) answer(d.a);
  else if (d.edit) edit(d.edit);
  else if (d.o) { const e = $('#q' + d.o); e.value = num(clamp((read('q' + d.o, d.o) || C[d.o.toUpperCase()]) + +d.by, LIM[d.o])); ownSize(); }
  else if (d.more) { C.tab = d.more; kind = ''; go('all'); }
  else if (d.type) pickType(d.type);
  else if (d.tab) { C.tab = d.tab; if (step === 'result') { kind = ''; return go('all'); } $('.pans').scrollTop = 0; drawCalc(); if (d.tab === 'sum' && innerWidth >= 900) $('[data-pan=sum]').scrollIntoView({ block: 'nearest' }); }
  else if (d.sub) { C.sub = d.sub; drawCalc(); }
  else if (d.n) { setSize(d.n, clamp(Math.round((C[d.n.toUpperCase()] + +d.by) * 10) / 10, LIM[d.n])); showSize(); later(); }
  else if (d.fin) { C.fin = d.fin; drawCalc(); }
  else if (d.col) { C.color = +d.col; drawCalc(); }
  else if (d.view) { C.view = d.view; drawCalc(); }
  else if (d.day !== undefined) { C.day = !!d.day; drawCalc(); }
  else if (d.black !== undefined) { C.black = !!d.black; drawCalc(); }
  else if (d.pat) { C.pat = d.pat; drawCalc(); }
  else if (d.need) { C.spots = +d.need; C.own = true; drawCalc(); }
  else if (d.lamp !== undefined) { C.ch = d.lamp; drawCalc(); }
  else if (d.q) { const c = calc(); C.chn = clamp(c.k + +d.q, [1, lampMax(c.m, c.t)]); drawCalc(); }
  else if (d.tpat) { C.tpat = d.tpat; drawCalc(); }
  else if (d.s) { C.spots = Math.max(0, Math.min(spotMax(), calc().n + +d.s)); C.own = true; drawCalc(); }
  else if (d.k) { P[d.k] = P[d.k] === d.v ? '' : d.v; save(); drawProj(); }
  else if (d.del) { if (d.del === 'calc') { P.calc = null; save(); badge(); } else toggle(d.del); drawProj(); }
  else if (b.id === 'basket') { drawProj(); open($('#proj')); }
  else if (b.classList.contains('nav')) { const s = $('.strip', b.parentNode); s.scrollBy({ left: b.classList.contains('n') ? s.clientWidth : -s.clientWidth, behavior: 'smooth' }); }
});
document.addEventListener('contextmenu', e => { if (e.target.tagName === 'IMG') e.preventDefault(); });

/* ---------- запуск ---------- */
fetch('data.json?v=7').then(r => r.json()).then(j => {
  D = j; const c = D.company;
  P.items = P.items.filter(id => byId(id) && byId(id).photos.length);
  $('#room').insertAdjacentHTML('beforeend', D.rooms.map(r => `<option>${esc(r)}</option>`).join(''));
  $('#room').onchange = e => { room = e.target.value; drawList(); };
  $$('[data-wa]').forEach(a => { a.href = waLink(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
  $('#faq').innerHTML = D.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
  $('#contacts').innerHTML = `<div><dt>Телефон и WhatsApp</dt><dd><a href="tel:+${c.phone}">${esc(c.phoneText)}</a></dd></div><div><dt>Цех и образцы</dt><dd><a href="${c.map}" target="_blank" rel="noopener">${esc(c.address)}</a></dd></div><div><dt>Instagram</dt><dd><a href="https://www.instagram.com/${c.instagram}/" target="_blank" rel="noopener">@${esc(c.instagram)}</a></dd></div>`;
  $('#types').innerHTML = Object.entries(TYPES).map(([k, v]) => `<button type="button" data-type="${k}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>${v[0]}</button>`).join('');
  $('#fin').innerHTML = Object.entries(FIN).map(([k, v]) => `<button type="button" data-fin="${k}">${v}</button>`).join('');
  $('#cols').innerHTML = COLORS.map((x, n) => `<button type="button" data-col="${n}" aria-label="${x[0]}" style="background:${x[1]}"></button>`).join('');
  drawList(); drawCalc(); badge(); near.observe($('#raschet'));
  if (location.hash === '#raschet') { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} openCalc(); }
}).catch(() => { $('#list').innerHTML = '<p class="empty">Каталог не загрузился. Обновите страницу.</p>'; });
