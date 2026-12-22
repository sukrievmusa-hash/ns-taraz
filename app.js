const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const money = n => Math.round(n).toLocaleString('ru-RU') + ' ₸';
const num = n => String(+n.toFixed(1)).replace('.', ',');
const KEY = 'ns_project';
const COLORS = [['Терракота', '#b4532f'], ['Графит', '#4a4d52'], ['Бежевый', '#d9c3a3'], ['Голубой', '#a9c6da'], ['Чёрный', '#222326']];
const FIN = { mat: 'Матовый', satin: 'Сатин', gloss: 'Глянец', color: 'Цветной', fabric: 'Ткань' };
let D, group = '', room = '';
let P = { items: [], calc: null, name: '', when: '', stage: '' };
let C = { fin: 'mat', color: 0, spots: 6 };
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
function open(d) { if (d.open) return; d.showModal(); d.scrollTop = 0; try { history.pushState({ win: 1 }, ''); } catch (e) {} }
function close(d) { d.close(); try { if (history.state && history.state.win) history.back(); } catch (e) {} }
addEventListener('popstate', () => $$('dialog[open]').forEach(d => d.close()));
$$('dialog').forEach(d => {
  d.addEventListener('cancel', e => { e.preventDefault(); close(d); });
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('.x')) close(d); });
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
function calc() {
  const W = +$('#w').value, L = +$('#l').value, m = +$('#m').value, S = W * L, per = 2 * (W + L), i = byId(C.fin), k = D.calc;
  const inst = !k.noInstall.includes(C.fin), fl = $('#fl').checked, tp = $('#tp').checked;
  const R = [[`Полотно ${FIN[C.fin].toLowerCase()}, ${num(S)} м²`, S * i.price], ['Монтаж', inst ? S * k.install : null]];
  if (C.spots) R.push([`Споты, ${C.spots} шт`, C.spots * byId('spots').price]);
  if (m) R.push([`Световые линии, ${m} м`, m * byId('lines').price]);
  if (fl) R.push([`Парящий профиль, ${num(per)} м`, per * byId('float').price]);
  if (tp) R.push([`Чёрная лента, ${num(per)} м`, per * k.tape]);
  return { W, L, m, fl, tp, R, inst, total: Math.round(R.reduce((a, r) => a + (r[1] || 0), 0) / 100) * 100 };
}
function drawCalc() {
  const c = calc();
  $('#wo').textContent = num(c.W) + ' м'; $('#lo').textContent = num(c.L) + ' м'; $('#mo').textContent = c.m ? c.m + ' м' : 'нет'; $('#so').textContent = C.spots;
  $('#total').textContent = money(c.total);
  $('#parts').innerHTML = c.R.map(r => `<li>${r[0]}<b>${r[1] === null ? 'после замера' : money(r[1])}</b></li>`).join('');
  $('#fin').innerHTML = Object.entries(FIN).map(([k, v]) => `<button type="button" data-fin="${k}" aria-pressed="${k === C.fin}">${v}</button>`).join('');
  $('#colors').hidden = C.fin !== 'color';
  $('#cols').innerHTML = COLORS.map((x, n) => `<button type="button" data-col="${n}" aria-label="${x[0]}" aria-pressed="${n === C.color}" style="background:${x[1]}"></button>`).join('');
  scene(c);
}
/* комната в перспективе: u поперёк (-.5…​.5), t вглубь (0…1) */
function scene(c) {
  const k = Math.min(3.4, Math.max(.7, 1.15 * c.L / c.W)), s = t => 1 / (1 + t * k), f = n => n.toFixed(1);
  const X = (u, t) => 400 + u * 860 * s(t), Y = t => 430 - 460 * s(t), F = t => 430 + 250 * s(t);
  const poly = (a, x) => `<polygon points="${a.map(p => p.map(f).join()).join(' ')}" ${x}/>`;
  const lit = Math.min(1, .5 + C.spots * .035 + c.m * .05 + (c.fl ? .25 : 0));
  const mix = (a, b, q) => '#' + [1, 3, 5].map(n => Math.round(parseInt(a.substr(n, 2), 16) * (1 - q) + parseInt(b.substr(n, 2), 16) * q).toString(16).padStart(2, '0')).join('');
  const base = { mat: '#f0eeea', satin: '#ece9e4', gloss: '#e3e6e9', color: COLORS[C.color][1], fabric: '#ebe5da' }[C.fin];
  const ceil = mix('#17181a', base, .42 + lit * .55), wall = mix('#22201f', '#cfc6ba', lit), side = mix('#1a1918', '#b3a99c', lit), floor = mix('#1c1512', '#8f6a4b', lit);
  const l = X(-.5, 1), r = X(.5, 1), y = Y(1), b = F(1), w = r - l, h = b - y;
  let o = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="${C.fin === 'satin' ? .4 : .1}"/></linearGradient><clipPath id="cc">${poly([[X(-.5, 0), Y(0)], [X(.5, 0), Y(0)], [r, y], [l, y]], '')}</clipPath></defs>`;
  o += poly([[X(-.5, 0), F(0)], [X(.5, 0), F(0)], [r, b], [l, b]], `fill="${floor}"`);
  o += poly([[X(-.5, 0), Y(0)], [l, y], [l, b], [X(-.5, 0), F(0)]], `fill="${side}"`) + poly([[X(.5, 0), Y(0)], [r, y], [r, b], [X(.5, 0), F(0)]], `fill="${side}"`);
  o += `<rect x="${f(l)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${wall}"/>`;
  // окно, шторы, диван
  o += `<rect x="${f(l + w * .3)}" y="${f(y + h * .16)}" width="${f(w * .4)}" height="${f(h * .52)}" fill="#2b3a4d"/><path d="M${f(l + w * .5)} ${f(y + h * .16)}v${f(h * .52)}" stroke="${wall}" stroke-width="3"/>`;
  o += [.2, .7].map(q => `<rect x="${f(l + w * q)}" y="${f(y + h * .1)}" width="${f(w * .1)}" height="${f(h * .86)}" fill="${mix('#2a2725', '#e9e2d8', lit)}"/>`).join('');
  o += `<g fill="${mix('#191b1e', '#6d747c', lit)}"><rect x="${f(l + w * .24)}" y="${f(y + h * .7)}" width="${f(w * .52)}" height="${f(h * .24)}" rx="5"/><rect x="${f(l + w * .2)}" y="${f(y + h * .82)}" width="${f(w * .6)}" height="${f(h * .24)}" rx="6"/></g>`;
  // потолок
  const C4 = [[X(-.5, 0), Y(0)], [X(.5, 0), Y(0)], [r, y], [l, y]];
  o += poly(C4, `fill="${ceil}"`) + '<g clip-path="url(#cc)">';
  if (C.fin === 'satin' || C.fin === 'mat') o += poly(C4, 'fill="url(#g)"');
  if (C.fin === 'gloss') { const q = h * .5; o += `<g opacity=".5"><rect x="${f(l + w * .3)}" y="${f(y - q)}" width="${f(w * .4)}" height="${f(q * .9)}" fill="#2b3a4d"/><rect x="${f(l + w * .2)}" y="${f(y - q * 1.2)}" width="${f(w * .1)}" height="${f(q * 1.15)}" fill="#fff"/><rect x="${f(l + w * .7)}" y="${f(y - q * 1.2)}" width="${f(w * .1)}" height="${f(q * 1.15)}" fill="#fff"/></g>` + poly([[X(-.42, 0), Y(0)], [X(-.24, 0), Y(0)], [X(-.24, 1), y], [X(-.42, 1), y]], 'fill="#fff" opacity=".3"'); }
  if (C.fin === 'fabric') for (let n = 1; n < 26; n++) { const u = n / 26 - .5; o += `<path d="M${f(X(u, 0))} ${f(Y(0))}L${f(X(u, 1))} ${f(y)}" stroke="#a89a84" stroke-width="1" opacity=".3"/>`; }
  // линии: вдоль комнаты, общая длина как в расчёте
  if (c.m) {
    const max = c.L * .78, n = Math.ceil(c.m / max), len = c.m / n / c.L, t0 = .12 + (.8 - len) / 2;
    for (let q = 0; q < n; q++) {
      const u = (q + 1) / (n + 1) - .5, d = .055 / c.W, p = e => [[X(u - e, t0), Y(t0)], [X(u + e, t0), Y(t0)], [X(u + e, t0 + len), Y(t0 + len)], [X(u - e, t0 + len), Y(t0 + len)]];
      o += poly(p(d * 3.2), 'fill="#fff" opacity=".28"') + poly(p(d), 'fill="#fff"');
    }
  }
  if (C.spots) {
    const cols = Math.max(1, Math.min(C.spots, Math.round(Math.sqrt(C.spots * c.W / c.L)) || 1, 6)), rows = Math.ceil(C.spots / cols);
    for (let n = 0; n < C.spots; n++) {
      const q = Math.floor(n / cols), inRow = q === rows - 1 ? C.spots - q * cols : cols, u = (n % cols + .5) / inRow - .5, t = .14 + .74 * (rows === 1 ? .5 : q / (rows - 1)), z = s(t) * 4 / c.W;
      const e = (R, a) => `<ellipse cx="${f(X(u * .86, t))}" cy="${f(Y(t))}" rx="${f(R * z)}" ry="${f(R * z * .42)}" ${a}/>`;
      o += e(46, 'fill="#fff3da" opacity=".35"') + e(21, 'fill="#c9c6c0"') + e(16, 'fill="#fffaf0"');
    }
  }
  o += '</g>';
  const edge = `M${f(X(-.5, 0))} ${f(Y(0))}L${f(l)} ${f(y)}L${f(r)} ${f(y)}L${f(X(.5, 0))} ${f(Y(0))}`;
  if (c.fl) o += [[34, .12], [20, .2], [10, .45]].map(([a, q]) => `<path d="${edge}" fill="none" stroke="#ffdc9c" stroke-width="${a}" opacity="${q}"/>`).join('') + `<path d="${edge}" fill="none" stroke="#fff6df" stroke-width="4"/>`;
  if (c.tp) o += `<path d="${edge}" fill="none" stroke="#0d0d0e" stroke-width="${c.fl ? 2.5 : 5}"/>`;
  $('#svg').innerHTML = o;
}
$('#form').addEventListener('input', drawCalc);
$('#form').addEventListener('submit', e => {
  e.preventDefault(); const c = calc(), t = [FIN[C.fin].toLowerCase() + (C.fin === 'color' ? ` (${COLORS[C.color][0].toLowerCase()})` : '')];
  if (C.spots) t.push(`споты ${C.spots} шт`); if (c.m) t.push(`линии ${c.m} м`); if (c.fl) t.push('парящий профиль'); if (c.tp) t.push('чёрная лента'); if (!c.inst) t.push('без монтажа');
  P.calc = { size: `${num(c.W)} × ${num(c.L)} м`, text: t.join(', '), total: c.total };
  save(); badge(); drawProj(); open($('#proj'));
});

/* ---------- нажатия ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('button'), im = e.target.closest('.card .strip');
  if (im) return openItem($('[data-open]', im.closest('.card')).dataset.open);
  if (!b) return; const d = b.dataset;
  if (d.g !== undefined) { group = d.g; drawList(); }
  else if (d.open) openItem(d.open);
  else if (d.add) toggle(d.add);
  else if (d.fin) { C.fin = d.fin; drawCalc(); }
  else if (d.col) { C.color = +d.col; drawCalc(); }
  else if (d.s) { C.spots = Math.max(0, Math.min(30, C.spots + +d.s)); drawCalc(); }
  else if (d.k) { P[d.k] = P[d.k] === d.v ? '' : d.v; save(); drawProj(); }
  else if (d.del) { if (d.del === 'calc') { P.calc = null; save(); badge(); } else toggle(d.del); drawProj(); }
  else if (b.id === 'basket') { drawProj(); open($('#proj')); }
  else if (b.classList.contains('nav')) { const s = $('.strip', b.parentNode); s.scrollBy({ left: b.classList.contains('n') ? s.clientWidth : -s.clientWidth, behavior: 'smooth' }); }
});
document.addEventListener('contextmenu', e => { if (e.target.tagName === 'IMG') e.preventDefault(); });

/* ---------- запуск ---------- */
fetch('data.json').then(r => r.json()).then(j => {
  D = j; const c = D.company;
  P.items = P.items.filter(id => byId(id) && byId(id).photos.length);
  $('#room').insertAdjacentHTML('beforeend', D.rooms.map(r => `<option>${esc(r)}</option>`).join(''));
  $('#room').onchange = e => { room = e.target.value; drawList(); };
  $$('[data-wa]').forEach(a => { a.href = waLink(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
  $('#faq').innerHTML = D.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
  $('#contacts').innerHTML = `<div><dt>Телефон и WhatsApp</dt><dd><a href="tel:+${c.phone}">${esc(c.phoneText)}</a></dd></div><div><dt>Цех и образцы</dt><dd><a href="${c.map}" target="_blank" rel="noopener">${esc(c.address)}</a></dd></div><div><dt>Instagram</dt><dd><a href="https://www.instagram.com/${c.instagram}/" target="_blank" rel="noopener">@${esc(c.instagram)}</a></dd></div>`;
  drawList(); drawCalc(); badge();
}).catch(() => { $('#list').innerHTML = '<p class="empty">Каталог не загрузился. Обновите страницу.</p>'; });
