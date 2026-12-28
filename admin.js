(function () {
'use strict';
var $ = function (i) { return document.getElementById(i); }, data = null, saved = {}, draft = {}, view = 'done', at = '', poll = 0, armed = null;

function el(tag, props, kids) { var e = Object.assign(document.createElement(tag), props || {}); (kids || []).forEach(function (k) { e.append(k); }); return e; }
var tt; function toast(m) { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { $('toast').classList.remove('on'); }, 3500); }
function fail(e) { if (e.status === 401) { if (dirty()) toast('Нэвтрэлт дууссан. Дахин нэвтэрвэл засвар тань хэвээр байна.'); return showLogin(); } toast(e.message); }

function showLogin() { clearInterval(poll); $('app').hidden = true; $('login').hidden = false; $('em').value ? $('pw').focus() : $('em').focus(); }
$('loginForm').onsubmit = async function (e) { e.preventDefault(); $('loginErr').textContent = ''; try { await Api.login($('em').value.trim(), $('pw').value); $('pw').value = ''; await boot(); } catch (x) { $('loginErr').textContent = x.message; } };
$('logout').onclick = function () { if (dirty() && !confirm('Хадгалаагүй засвар байна. Гарах уу?')) return; Api.logout().then(function () { draft = Object.assign({}, saved); location.reload(); }); };

/* --- бүртгэл --- */
/* нэртэй холбоосыг хэд хэдэн төхөөрөмжөөс нээсэн ч нэг мөр болно */
function merge(list) { var seen = {}; return list.filter(function (r) { r.ids = [r.id]; if (r.role !== 'Зочин') return true; var f = seen[r.name]; if (f) { f.ids.push(r.id); return false; } seen[r.name] = r; return true; }); }
function guestNames() { return Guests.map(function (g) { return g[1]; }).concat(data.invited.filter(function (n) { return !Guests.some(function (g) { return g[1] === n; }); })); }
function linkButton(name) {
  var g = Guests.find(function (x) { return x[1] === name; }); if (!g) return '';
  var url = new URL(g[0], location.href).href, b = el('button', { type: 'button', className: 'copy', textContent: 'Холбоос хуулах' }); b.setAttribute('aria-label', name + ': холбоос хуулах');
  b.onclick = function () { navigator.clipboard.writeText(url).then(function () { toast(name + ': холбоос хуулагдлаа.'); }, function () { prompt('Холбоос', url); }); }; return b;
}
function words(n) { return n.toLocaleLowerCase('mn').split(/[\s.,\-]+/).filter(Boolean); }
function matches(name, r) { var a = words(name), b = words(r.name); return a.length > 0 && b.length > 0 && (a.every(function (w) { return b.includes(w); }) || (b.length > 1 && b.every(function (w) { return a.includes(w); }))); }
function when(v) { return new Date(v).toLocaleString('sv-SE', { dateStyle: 'short', timeStyle: 'short' }); }
function drawPeople() {
  var R = merge(data.rsvps), wait = guestNames().filter(function (n) { return !R.some(function (r) { return matches(n, r); }); });
  $('nYes').textContent = R.filter(function (r) { return r.coming; }).length; $('nNo').textContent = R.filter(function (r) { return !r.coming; }).length; $('nWait').textContent = wait.length;
  $('open').checked = data.open;
  var opened = R.filter(function (r) { return r.role === 'Зочин'; }).length; $('clear').hidden = !opened; $('clear').textContent = armed === 'clear' ? opened + ' бүртгэлийг устгахыг батлах' : '«Нээсэн»-ийг цэвэрлэх';
  var list = R.slice().sort(function (a, b) { return a.created < b.created ? 1 : -1; }).map(function (r) { return { r: r, name: r.name, k: r.coming ? 'yes' : 'no' }; }).concat(wait.map(function (n) { return { name: n, k: 'wait' }; }));
  var f = $('find').value.trim().toLocaleLowerCase('mn'), s = $('show').value; list = list.filter(function (x) { return (!s || x.k === s) && x.name.toLocaleLowerCase('mn').includes(f); });
  $('rows').replaceChildren.apply($('rows'), list.map(function (x) {
    var r = x.r, act = el('td', {}, [linkButton(x.name)]);
    if (r) { var b = el('button', { type: 'button', textContent: armed === r.id ? 'Устгахыг батлах' : 'Устгах' }); b.setAttribute('aria-label', x.name + ': ' + b.textContent); b.onclick = function () { if (armed !== r.id) { armed = r.id; drawPeople(); setTimeout(function () { if (armed === r.id) { armed = null; drawPeople(); } }, 4000); return; } armed = null; Promise.all(r.ids.map(function (id) { return Api.admin('urilga_admin_delete', { p_id: id }); })).then(refresh).then(function () { toast(x.name + ' устгагдлаа.'); }).catch(fail); }; act.append(b); }
    return el('tr', {}, [el('td', { textContent: x.name }), el('td', { textContent: r ? r.role : '' }), el('td', {}, [el('span', { className: 'tag ' + x.k, textContent: { yes: r && r.role === 'Зочин' ? 'Урилгаа нээсэн' : 'Ирнэ', no: 'Ирэхгүй', wait: 'Нээгээгүй' }[x.k] })]), el('td', { textContent: r ? when(r.created) + (r.updated !== r.created ? ' (өөрчилсөн)' : '') : '' }), act]);
  }));
  $('none').hidden = list.length > 0; $('none').textContent = R.length || wait.length ? 'Тохирох хүн олдсонгүй.' : 'Одоогоор хэн ч бүртгүүлээгүй байна.';
}
async function refresh() { var d = await Api.admin('urilga_admin_data'); data.rsvps = d.rsvps; data.open = d.open; data.invited = d.invited; drawPeople(); }
/* «Урилгаа нээсэн» мөрүүдийг бүгдийг устгана. Албан тушаалтайгаа бүртгүүлсэн хүмүүс үлдэнэ */
$('clear').onclick = function () {
  if (armed !== 'clear') { armed = 'clear'; drawPeople(); setTimeout(function () { if (armed === 'clear') { armed = null; drawPeople(); } }, 5000); return; }
  armed = null; $('clear').disabled = true;
  Promise.all(data.rsvps.filter(function (r) { return r.role === 'Зочин'; }).map(function (r) { return Api.admin('urilga_admin_delete', { p_id: r.id }); }))
    .then(refresh).then(function () { toast('Нээсэн бүртгэл цэвэрлэгдлээ.'); }).catch(fail).finally(function () { $('clear').disabled = false; });
};
$('find').oninput = $('show').onchange = drawPeople;
$('open').onchange = function () { var v = $('open').checked; Api.admin('urilga_admin_open', { p_open: v }).then(function () { data.open = v; toast(v ? 'Бүртгэл нээгдлээ.' : 'Бүртгэл хаагдлаа.'); }).catch(function (e) { $('open').checked = !v; fail(e); }); };
$('saveNames').onclick = function () { Api.admin('urilga_admin_invited', { p_names: $('names').value.split('\n') }).then(refresh).then(function () { $('names').value = data.invited.join('\n'); toast('Жагсаалт хадгалагдлаа.'); }).catch(fail); };

$('export').onclick = function () {
  /* томьёо болж уншигдахаас хамгаална */
  function cell(v) { v = String(v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }
  function time(v) { return new Date(v).toLocaleString('sv-SE', { timeZone: 'Asia/Ulaanbaatar' }); }
  var rows = [['Овог, нэр', 'Албан тушаал', 'Хариу', 'Бүртгүүлсэн', 'Өөрчилсөн']].concat(merge(data.rsvps).map(function (r) { return [r.name, r.role, !r.coming ? 'Ирэхгүй' : r.role === 'Зочин' ? 'Урилгаа нээсэн' : 'Ирнэ', time(r.created), time(r.updated)]; }));
  var url = URL.createObjectURL(new Blob(['\ufeff' + rows.map(function (r) { return r.map(cell).join(','); }).join('\r\n')], { type: 'text/csv' }));
  el('a', { href: url, download: 'urilga-burtgel.csv' }).click(); setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
};

$('story').onclick = async function () {
  var b = $('story'); b.disabled = true;
  try { var cv = await Story.draw(draft, $('guest').value), blob = await new Promise(function (ok) { cv.toBlob(ok, 'image/png'); }); await Story.save(blob, 'az-dental-story.png'); }
  catch (e) { toast('Зургийг бэлдэж чадсангүй. Дахин оролдоно уу.'); }
  b.disabled = false;
};

/* --- текст --- */
function dirty() { return Object.keys(saved).some(function (k) { return saved[k] !== draft[k]; }); }
/* зөвхөн анхны үгээс өөрийг нь хадгална */
function changed(c) { var o = {}; Object.keys(Content.defaults).forEach(function (k) { if (c[k] !== Content.defaults[k]) o[k] = c[k]; }); return o; }
function mark() { var d = dirty(); $('saveBtn').disabled = $('undo').disabled = !d; $('state').textContent = d ? 'Хадгалаагүй засвар байна' : 'Бүх засвар хадгалагдсан'; }
function preview() { var w = $('pv').contentWindow; if (w && $('pv').src) w.postMessage({ content: draft, view: view, at: at }, location.origin); }
var pt; function later() { clearTimeout(pt); pt = setTimeout(preview, 150); }
function setView(v) { view = v; at = ''; drawViews(); preview(); }
function drawViews() { $('views').replaceChildren.apply($('views'), [['hero', 'Нүүр'], ['post', 'Дугтуй'], ['done', 'Нэртэй урилга']].map(function (v) { var b = el('button', { type: 'button', textContent: v[1], onclick: function () { setView(v[0]); } }); b.setAttribute('aria-pressed', String(view === v[0])); return b; })); }
function drawFields() {
  var opened = Array.from($('fields').querySelectorAll('details')).filter(function (d) { return d.open; }).map(function (d) { return d.id; });
  $('fields').replaceChildren.apply($('fields'), Content.groups.map(function (g, i) {
    var box = el('div'); if (g.note) box.append(el('p', { textContent: g.note })); g.fields.forEach(function (f) {
      var k = f[0], long = f[3] === 'long', input = el(long ? 'textarea' : 'input', { id: 'f-' + k, value: draft[k], maxLength: 1500, placeholder: f[4] ? 'Жишээ: ' + f[4] : '' }); if (long) input.rows = Math.min(8, Math.max(2, draft[k].split('\n').length + 1));
      var reset = el('button', { type: 'button', textContent: 'Анхны үг', hidden: draft[k] === f[2] || !f[2] }); reset.setAttribute('aria-label', f[1] + ': анхны үгийг буцаах');
      function change(v) { draft[k] = v; reset.hidden = v === f[2] || !f[2]; mark(); later(); }
      input.oninput = function () { change(input.value); }; input.onfocus = function () { at = k; view = g.view; drawViews(); preview(); }; reset.onclick = function () { input.value = f[2]; change(f[2]); input.focus(); };
      box.append(el('div', { className: 'f' }, [el('span', {}, [el('label', { htmlFor: 'f-' + k, textContent: f[1] }), reset]), input]));
    });
    return el('details', { id: 'g-' + g.id, open: opened.length ? opened.includes('g-' + g.id) : i === 0 }, [el('summary', { textContent: g.name }), box]);
  })); mark();
}
$('fields').onsubmit = function (e) { e.preventDefault(); };
$('undo').onclick = function () { draft = Object.assign({}, saved); drawFields(); preview(); };
$('saveBtn').onclick = async function () { $('saveBtn').disabled = true; var sent = Object.assign({}, draft); try { data.version = await Api.admin('urilga_admin_content', { p_content: changed(sent), p_version: data.version }); saved = sent; toast('Хадгалагдлаа. Урилга шинэчлэгдсэн.'); } catch (e) { fail(e); } mark(); };
addEventListener('message', function (e) { if (e.origin === location.origin && e.source === $('pv').contentWindow && e.data === 'urilga-ready') preview(); });
addEventListener('beforeunload', function (e) { if (dirty()) e.preventDefault(); });

function tab(t) { ['People', 'Text'].forEach(function (n) { var on = n === t; $('tab' + n).setAttribute('aria-selected', String(on)); $(n.toLowerCase()).hidden = !on; }); if (t === 'Text' && !$('pv').src) $('pv').src = './?preview'; }
$('tabPeople').onclick = function () { tab('People'); }; $('tabText').onclick = function () { tab('Text'); };

async function boot() {
  var d = await Api.admin('urilga_admin_data'), keep = data && dirty(); d.content = Object.assign({}, Content.defaults, d.content); data = keep ? Object.assign(d, { version: data.version }) : d;
  if (!keep) { saved = Object.assign({}, d.content); draft = Object.assign({}, d.content); }
  $('names').value = d.invited.join('\n'); $('login').hidden = true; $('app').hidden = false; drawPeople(); drawFields(); drawViews(); if (!keep) tab('People');
  clearInterval(poll); poll = setInterval(function () { if (!document.hidden && !armed) refresh().catch(function (e) { if (e.status === 401) fail(e); }); }, 10000);
}
if (!Api.ready) { showLogin(); $('loginErr').textContent = 'Мэдээллийн сан хараахан холбогдоогүй байна.'; $('loginForm').querySelector('button').disabled = true; }
else boot().catch(function (e) { showLogin(); if (e.status !== 401) $('loginErr').textContent = e.message; });
})();
