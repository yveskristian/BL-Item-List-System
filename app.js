'use strict';
/* Banana Leaves – Price Cheat Sheet. Vanilla JS, data stored in IndexedDB. */
const $ = s => document.querySelector(s);
const peso = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' });
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const hue = n => [...String(n)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
const load = k => { try { return JSON.parse(localStorage[k]); } catch { return null; } };

/* ---------- Categories (editable, saved in localStorage) ---------- */
const DEFAULT_CATS = [['Snacks & Bread', '🍟'], ['Frozen', '🍦'], ['Noodles', '🍜'], ['Canned Goods', '🥫'], ['Drinks', '🥤'], ['Sachets', '☕'],
  ['Cooking', '🍳'], ['Personal Care', '🧴'], ['Medicines', '💊'], ['Household & Cleaning', '🧼'], ['School & Office', '✏️'], ['Others', '📦']];
let cats = load('bl_cats') || DEFAULT_CATS.map(([name, emoji]) => ({ id: uid(), name, emoji }));
const saveCats = () => localStorage.bl_cats = JSON.stringify(cats);
const catOf = n => cats.find(c => c.name === n);

/* ---------- Starter items (prices vary by area: edit them!) ---------- */
const S = 'Snacks & Bread', F = 'Frozen', N = 'Noodles', C = 'Canned Goods', D = 'Drinks', X = 'Sachets', K = 'Cooking', P = 'Personal Care', M = 'Medicines', H = 'Household & Cleaning', O = 'School & Office';
const STARTER = [
  ['Piattos Cheese', 20, '40g pack', S, '🥔', 1], ['Chippy BBQ', 12, '27g pack', S, '🌽'], ['Skyflakes', 8, 'per piece', S, '🍪'], ['Pandesal', 3, 'per piece', S, '🥖', 1], ['Loaf Bread', 65, '1 loaf', S, '🍞'],
  ['Ice Cream Cup', 20, 'per cup', F, '🍦'], ['Fudge Bar', 10, 'per piece', F, '🍫'], ['Ice Candy', 5, 'per piece', F, '🧊'],
  ['Pancit Canton', 17, 'per pack', N, '🍜', 1], ['Instant Mami', 14, 'per pack', N, '🍲'], ['Cup Noodles', 35, 'per cup', N, '🥡'],
  ['Ligo Sardines', 25, '155g can', C, '🐟', 1], ['555 Sardines', 24, '155g can', C, '🐟'], ['Corned Beef', 40, '150g can', C, '🥫'], ['Tuna Flakes', 38, '155g can', C, '🐠'], ['Pork & Beans', 30, '230g can', C, '🫘'],
  ['Coke Mismo', 15, '290ml bottle', D, '🥤', 1], ['Orange Soda', 15, '290ml bottle', D, '🍊'], ['Bottled Water', 15, '500ml', D, '💧'], ['Iced Tea', 20, '230ml', D, '🍵'], ['Juice Pack', 10, '200ml', D, '🧃'],
  ['3-in-1 Coffee', 9, 'per sachet', X, '☕', 1], ['Black Coffee', 7, 'per sachet', X, '☕'], ['Choco Malt Drink', 10, 'per sachet', X, '🥛'], ['Iced Tea Powder', 8, 'per sachet', X, '🧋'], ['Sinigang Mix', 12, 'per sachet', X, '🥣'],
  ['Rice', 55, '1 kilo', K, '🍚', 1], ['Cooking Oil', 18, 'small pack', K, '🛢️'], ['Sugar', 22, '1/4 kilo', K, '🍬'], ['Eggs', 10, 'per piece', K, '🥚', 1], ['Mang Tomas', 25, '100g', K, '🍯'],
  ['Toothpaste', 30, 'small tube', P, '🪥'], ['Toothbrush', 25, 'per piece', P, '🪥'], ['Shampoo', 8, 'per sachet', P, '🧴'], ['Bath Soap', 25, 'per bar', P, '🧼'], ['Sanitary Napkin', 45, '8 pads', P, '🌸'], ['Face Mask', 5, 'per piece', P, '😷'],
  ['Paracetamol', 5, 'per tablet', M, '💊'], ['Antacid', 8, 'per tablet', M, '💊'], ['Alcohol', 35, '60ml', M, '🧴'],
  ['Toilet Paper', 12, 'per roll', H, '🧻', 1], ['Fabric Conditioner', 8, 'per sachet', H, '🌷'], ['Detergent Powder', 10, 'per sachet', H, '🧼'], ['Bleach', 25, '250ml', H, '🧪'], ['Butane', 75, 'per can', H, '🔥'],
  ['Ballpen', 8, 'per piece', O, '🖊️'], ['Marker', 20, 'per piece', O, '🖍️'], ['Bond Paper', 2, 'per sheet', O, '📄'], ['Folder', 8, 'per piece', O, '📁'],
  ['Candle', 10, 'per piece', 'Others', '🕯️']
].map((a, i) => ({ id: 's' + i, name: a[0], price: a[1], unit: a[2], cat: a[3], emoji: a[4], fav: !!a[5], photo: '', added: Date.now() - (60 - i) * 1000 }));

/* ---------- IndexedDB ---------- */
let db;
const openDB = () => new Promise((ok, no) => { const r = indexedDB.open('bananaleaves', 1); r.onupgradeneeded = () => r.result.createObjectStore('items', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const store = m => db.transaction('items', m).objectStore('items');
const wrap = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const dbAll = () => wrap(store('readonly').getAll());
const dbPut = i => wrap(store('readwrite').put(i));
const dbDel = id => wrap(store('readwrite').delete(id));
const dbClear = () => wrap(store('readwrite').clear());
async function seed() { for (const i of STARTER) await dbPut(i); }

/* Make sure every item's category exists (old data, imports, restored starters). */
async function ensureCats() {
  for (const i of items) {
    if (i.cat === 'Snacks' && !catOf('Snacks')) { i.cat = S; await dbPut(i); }
    if (!catOf(i.cat)) cats.push({ id: uid(), name: i.cat, emoji: '🏷️' });
  }
  if (!catOf('Others')) cats.push({ id: uid(), name: 'Others', emoji: '📦' });
  saveCats();
}

/* ---------- State ---------- */
let items = [], cat = 'All', q = '', sort = 'name', page = 1, perPage = +localStorage.bl_pp || 12;
let editing = false, editId = null, photo = '';
let order = load('bl_order') || {};
const byId = id => items.find(i => i.id === id);

/* ---------- Render ---------- */
function visible() {
  const t = q.trim().toLowerCase();
  const cmp = { name: (a, b) => a.name.localeCompare(b.name), price: (a, b) => a.price - b.price, new: (a, b) => b.added - a.added }[sort];
  return items.filter(i => (cat === 'All' || i.cat === cat) && (!t || (i.name + ' ' + i.unit + ' ' + i.cat).toLowerCase().includes(t)))
    .sort((a, b) => (!!b.fav - !!a.fav) || cmp(a, b));
}
function card(i) {
  const n = order[i.id] || 0, face = i.emoji || catOf(i.cat)?.emoji || i.name[0];
  return `<div class="card${n ? ' in' : ''}" data-id="${i.id}" role="button" tabindex="0" aria-label="${esc(i.name)}, ${peso.format(i.price)}">
    <div class="ph" style="--h:${hue(i.cat)}">${i.photo ? `<img src="${esc(i.photo)}" alt="">` : `<span>${esc(face)}</span>`}
      ${i.fav ? '<b class="star" title="Best seller">★</b>' : ''}${n ? `<b class="qty">${n}</b>` : ''}
      <span class="ed"><button data-act="edit" aria-label="Edit ${esc(i.name)}">✏️</button><button data-act="del" aria-label="Delete ${esc(i.name)}">🗑️</button></span></div>
    <div class="info"><h3>${esc(i.name)}</h3><small>${esc(i.unit)}</small><div class="price">${peso.format(i.price)}</div></div></div>`;
}
function renderCats() {
  $('#cats').innerHTML = `<button data-c="All" aria-pressed="${cat === 'All'}">All</button>` +
    cats.map(c => `<button data-c="${esc(c.name)}" aria-pressed="${c.name === cat}">${esc(c.emoji)} ${esc(c.name)}</button>`).join('');
}
function renderPager(total) {
  const pages = Math.max(1, Math.ceil(total / perPage)), el = $('#pager');
  if (page > pages) page = pages;
  el.hidden = pages < 2; if (pages < 2) return;
  const nums = [];
  for (let p = 1; p <= pages; p++) {
    if (pages <= 7 || p === 1 || p === pages || Math.abs(p - page) <= 1) nums.push(p);
    else if (nums[nums.length - 1] !== '…') nums.push('…');
  }
  el.innerHTML = `<button data-p="${page - 1}" ${page === 1 ? 'disabled' : ''}>‹ Prev</button>` +
    nums.map(p => p === '…' ? '<span>…</span>' : `<button data-p="${p}" aria-current="${p === page}" aria-label="Page ${p}">${p}</button>`).join('') +
    `<button data-p="${page + 1}" ${page === pages ? 'disabled' : ''}>Next ›</button><span class="pinfo">Page ${page} of ${pages}</span>`;
}
function renderGrid() {
  const l = visible(); renderPager(l.length);
  $('#grid').innerHTML = l.slice((page - 1) * perPage, page * perPage).map(card).join('');
  $('#empty').hidden = l.length > 0;
}
function renderOrder() {
  for (const id of Object.keys(order)) if (!byId(id)) delete order[id];
  const ids = Object.keys(order);
  $('#list').innerHTML = ids.length ? ids.map(id => {
    const i = byId(id), n = order[id];
    return `<li><div class="ln"><strong>${esc(i.name)}</strong><small>${peso.format(i.price)} each</small></div>
      <div class="stp"><button data-id="${id}" data-d="-1" aria-label="Less">−</button><span>${n}</span><button data-id="${id}" data-d="1" aria-label="More">+</button></div>
      <div class="sub">${peso.format(i.price * n)}</div></li>`;
  }).join('') : '<li class="none">Tap an item to add it here.</li>';
  const total = ids.reduce((s, id) => s + byId(id).price * order[id], 0);
  $('#total').textContent = peso.format(total);
  localStorage.bl_order = JSON.stringify(order);
  renderChange(total);
}
function renderChange(total = Object.keys(order).reduce((s, id) => s + (byId(id)?.price || 0) * order[id], 0)) {
  const el = $('#change'), cash = parseFloat($('#cash').value);
  if (isNaN(cash)) { el.className = 'change idle'; el.textContent = 'Enter the cash given'; return; }
  const d = Math.round((cash - total) * 100) / 100;
  el.className = 'change ' + (d >= 0 ? 'ok' : 'short');
  el.textContent = d >= 0 ? `Change ${peso.format(d)}` : `Short ${peso.format(-d)}`;
}
const render = () => { renderCats(); renderGrid(); renderOrder(); };
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200); }

/* ---------- Order ---------- */
function bump(id, d) {
  const n = (order[id] || 0) + d;
  if (n <= 0) delete order[id]; else order[id] = n;
  renderGrid(); renderOrder();
}

/* ---------- Photo resize (keeps storage small) ---------- */
function resize(file, max = 480) {
  return new Promise((ok, no) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', .82));
    };
    img.onerror = no; img.src = url;
  });
}

/* ---------- Add / Edit item dialog ---------- */
function showPrev() {
  const p = $('#fPrev'), c = $('#fCat').value; p.className = 'ph'; p.style.setProperty('--h', hue(c));
  p.innerHTML = photo ? `<img src="${esc(photo)}" alt="">` : `<span>${esc($('#fEmoji').value || catOf(c)?.emoji || $('#fName').value[0] || '?')}</span>`;
}
function openItem(id) {
  editId = id;
  const i = id ? byId(id) : { name: '', price: '', unit: '', cat: cat === 'All' ? cats[0].name : cat, emoji: '', fav: false, photo: '' };
  $('#fCat').innerHTML = cats.map(c => `<option>${esc(c.name)}</option>`).join('');
  $('#dlgTitle').textContent = id ? 'Edit item' : 'Add item';
  $('#fName').value = i.name; $('#fPrice').value = i.price; $('#fUnit').value = i.unit; $('#fCat').value = i.cat;
  $('#fEmoji').value = i.emoji || ''; $('#fFav').checked = !!i.fav; photo = i.photo || ''; showPrev();
  $('#itemDlg').showModal();
}
$('#itemForm').addEventListener('submit', async e => {
  e.preventDefault();
  const old = editId ? byId(editId) : null;
  const item = { id: old?.id || uid(), added: old?.added || Date.now(),
    name: $('#fName').value.trim(), price: parseFloat($('#fPrice').value) || 0, unit: $('#fUnit').value.trim(), cat: $('#fCat').value,
    emoji: $('#fEmoji').value.trim(), fav: $('#fFav').checked, photo };
  await dbPut(item); items = await dbAll(); render(); $('#itemDlg').close(); toast(old ? 'Item updated' : 'Item added');
});
$('#fFile').onchange = async e => { const f = e.target.files[0]; if (f) { try { photo = await resize(f); showPrev(); } catch { toast('Could not read that photo'); } } e.target.value = ''; };
$('#fNoPhoto').onclick = () => { photo = ''; showPrev(); };
$('#fCancel').onclick = () => $('#itemDlg').close();
['fName', 'fEmoji'].forEach(id => $('#' + id).addEventListener('input', showPrev));
$('#fCat').addEventListener('change', showPrev);

/* ---------- Manage categories dialog ---------- */
let work = [];
function drawCats() {
  $('#catRows').innerHTML = work.map((c, n) => {
    const locked = c.orig === 'Others';
    return `<div class="catRow"><input class="ce" value="${esc(c.emoji)}" maxlength="4" data-n="${n}" data-k="emoji" aria-label="Emoji">
      <input value="${esc(c.name)}" maxlength="24" data-n="${n}" data-k="name" aria-label="Category name" placeholder="Category name" ${locked ? 'readonly' : ''}>
      <button type="button" data-del="${n}" aria-label="Delete category" ${locked ? 'disabled' : ''}>🗑️</button></div>`;
  }).join('');
}
$('#catBtn').onclick = () => { work = cats.map(c => ({ ...c, orig: c.name })); drawCats(); $('#catDlg').showModal(); };
$('#catRows').addEventListener('input', e => { const t = e.target; if (t.dataset.k) work[t.dataset.n][t.dataset.k] = t.value; });
$('#catRows').addEventListener('click', e => { const b = e.target.closest('[data-del]'); if (b) { work.splice(+b.dataset.del, 1); drawCats(); } });
$('#catAdd').onclick = () => { work.push({ id: uid(), name: '', emoji: '🏷️', orig: null }); drawCats(); const r = $('#catRows'); r.scrollTop = r.scrollHeight; r.querySelector('.catRow:last-child input:nth-child(2)').focus(); };
$('#catCancel').onclick = () => $('#catDlg').close();
$('#catSave').onclick = async () => {
  const names = work.map(c => c.name.trim());
  if (names.some(n => !n)) return toast('Every category needs a name');
  if (new Set(names.map(n => n.toLowerCase())).size < names.length) return toast('Category names must be different');
  work.forEach((c, n) => c.name = names[n]);
  const map = {};
  for (const o of cats) { const w = work.find(c => c.id === o.id); map[o.name] = w ? w.name : 'Others'; }
  for (const i of items) { const nn = map[i.cat]; if (nn && nn !== i.cat) { i.cat = nn; await dbPut(i); } }
  cats = work.map(({ id, name, emoji }) => ({ id, name, emoji: emoji.trim() || '🏷️' })); saveCats();
  if (cat !== 'All') cat = cats.some(c => c.name === map[cat]) ? map[cat] : 'All';
  page = 1; render(); $('#catDlg').close(); toast('Categories saved');
};

/* ---------- Main events ---------- */
$('#q').addEventListener('input', e => { q = e.target.value; page = 1; renderGrid(); });
$('#sort').onchange = e => { sort = e.target.value; page = 1; renderGrid(); };
$('#cats').onclick = e => { const b = e.target.closest('button'); if (b) { cat = b.dataset.c; page = 1; renderCats(); renderGrid(); } };
$('#pager').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) { page = +b.dataset.p; renderGrid(); $('#grid').scrollIntoView({ block: 'start' }); } };
$('#grid').onclick = async e => {
  const c = e.target.closest('.card'); if (!c) return;
  const act = e.target.closest('button')?.dataset.act, id = c.dataset.id;
  if (act === 'del') { if (confirm(`Delete "${byId(id).name}"?`)) { await dbDel(id); items = await dbAll(); render(); toast('Item deleted'); } }
  else if (editing) openItem(id);
  else bump(id, 1);
};
$('#grid').onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('card')) { e.preventDefault(); e.target.click(); } };
$('#list').onclick = e => { const b = e.target.closest('button'); if (b) bump(b.dataset.id, +b.dataset.d); };
$('#clear').onclick = () => { order = {}; $('#cash').value = ''; renderGrid(); renderOrder(); };
$('#cash').addEventListener('input', () => renderChange());
$('#calc .quick').onclick = e => { const b = e.target.closest('button'); if (b) { $('#cash').value = b.dataset.v; renderChange(); } };
$('#addBtn').onclick = () => openItem(null);

/* ---------- Edit mode (+ optional PIN) ---------- */
function setEditing(on) {
  editing = on; document.body.classList.toggle('editing', on); $('#editBar').hidden = !on;
  $('#editBtn').textContent = on ? '✅ Done Editing' : '✏️ Edit Mode';
}
$('#editBtn').onclick = () => {
  if (editing) return setEditing(false);
  if (localStorage.bl_pin) { $('#pinTry').value = ''; $('#pinErr').hidden = true; $('#pinDlg').showModal(); $('#pinTry').focus(); }
  else setEditing(true);
};
$('#pinForm').addEventListener('submit', e => {
  e.preventDefault();
  if ($('#pinTry').value === localStorage.bl_pin) { $('#pinDlg').close(); setEditing(true); }
  else { $('#pinErr').hidden = false; $('#pinTry').value = ''; }
});
$('#pinCancel').onclick = () => $('#pinDlg').close();

/* ---------- Settings, backup ---------- */
$('#menuBtn').onclick = () => { $('#pinIn').value = localStorage.bl_pin || ''; $('#ppSel').value = perPage; $('#setDlg').showModal(); };
$('#setClose').onclick = () => $('#setDlg').close();
$('#ppSel').onchange = e => { perPage = +e.target.value; localStorage.bl_pp = perPage; page = 1; renderGrid(); };
$('#pinSave').onclick = () => {
  const v = $('#pinIn').value.trim();
  if (v && !/^\d{4}$/.test(v)) return toast('PIN must be 4 digits');
  if (v) localStorage.bl_pin = v; else localStorage.removeItem('bl_pin');
  toast(v ? 'PIN saved' : 'PIN turned off');
};
$('#exportBtn').onclick = () => {
  const blob = new Blob([JSON.stringify({ app: 'banana-leaves', version: 2, cats, items }, null, 1)], { type: 'application/json' });
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `banana-leaves-backup-${new Date().toISOString().slice(0, 10)}.json` });
  a.click(); URL.revokeObjectURL(a.href); toast('Backup saved to Downloads');
};
$('#importFile').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    if (data.app !== 'banana-leaves' || !Array.isArray(data.items)) throw 0;
    if (!confirm(`Replace all current items with ${data.items.length} items from this backup?`)) return;
    if (Array.isArray(data.cats) && data.cats.every(c => c && c.name)) cats = data.cats.map(c => ({ id: c.id || uid(), name: c.name, emoji: c.emoji || '🏷️' }));
    await dbClear(); for (const i of data.items) await dbPut(i);
    items = await dbAll(); await ensureCats(); order = {}; cat = 'All'; page = 1; render(); toast('Backup restored');
  } catch { toast('That file is not a valid backup'); }
};
$('#resetBtn').onclick = async () => {
  if (!confirm('Replace all items with the starter list? Your own items will be removed.')) return;
  await dbClear(); await seed(); items = await dbAll(); await ensureCats(); order = {}; page = 1; render(); toast('Starter items restored');
};

/* ---------- Look & feel ---------- */
const root = document.documentElement;
root.dataset.theme = localStorage.bl_theme || 'light'; root.dataset.size = localStorage.bl_size || '1';
const sizeLabel = () => $('#sizeBtn').textContent = ['A', 'A+', 'A++'][root.dataset.size - 1];
$('#sizeBtn').onclick = () => { root.dataset.size = localStorage.bl_size = (root.dataset.size % 3) + 1; sizeLabel(); };
$('#themeBtn').onclick = () => { root.dataset.theme = localStorage.bl_theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; };
$('#intro').onclick = hideIntro;
function hideIntro() { const n = $('#intro'); n.classList.add('hide'); setTimeout(() => n.remove(), 600); }

/* ---------- Start ---------- */
(async () => {
  setTimeout(hideIntro, 1900);
  sizeLabel();
  try {
    db = await openDB(); items = await dbAll();
    if (!items.length && !localStorage.bl_seeded) { await seed(); items = await dbAll(); }
    localStorage.bl_seeded = 1;
  } catch { toast('Storage is unavailable in this browser'); items = STARTER; }
  await ensureCats().catch(() => {});
  render();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js');
})();
