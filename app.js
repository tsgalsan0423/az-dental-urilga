(function () {
'use strict';
var $ = function (i) { return document.getElementById(i); }, body = document.body, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
var stage = 'hero', busy = false, tries = 0, timer = 0;
var PREVIEW = /[?&]preview\b/.test(location.search) && parent !== self, KEY = 'az-dental-urilga-hariu';
var C = Object.assign({}, Content.defaults), canRegister = false, mine = null, dayStar = $('calStar');
var EMPTY = { dateShort: 'noDate', date: 'noDate', time: 'noTime', place: 'noPlace', placeFull: 'noPlace' };
function lines(k) { return C[k].split('\n').map(function (v) { return v.trim(); }).filter(Boolean); }

/* бичвэрийг дэлгэцэд тавина */
function applyContent(c) {
  Object.assign(C, c); document.title = C.pageTitle || C.brand;
  document.querySelectorAll('[data-t]').forEach(function (el) { var k = el.dataset.t, v = C[k], none = !v && EMPTY[k]; el.textContent = none ? C[EMPTY[k]] : v; el.classList.toggle('tba', !!none); });
    var day = /(\d{1,2})\s*$/.exec(C.dateShort); $('calDay').textContent = day ? day[1] : ''; dayStar.style.display = day ? 'none' : '';
  var sel = $('role'), was = sel.value; sel.textContent = ''; sel.add(new Option(C.rolePick, '')); lines('roles').forEach(function (r) { sel.add(new Option(r, r)); }); sel.value = was; if (sel.selectedIndex < 0) sel.value = '';
  $('toForm').hidden = !canRegister; $('toFormText').textContent = mine ? C.change : C.register; $('again').classList.toggle('solo', !canRegister);
}
applyContent({});

function S(fn, a) { if (window.Scene && Scene.ok && Scene[fn]) return Scene[fn](a); }
function wait(ms) { return new Promise(function (r) { setTimeout(r, RM ? 0 : ms); }); }
function anim(el, frames, ms, ease, opt) { var a = el.animate(frames, Object.assign({ duration: RM ? 1 : ms, easing: ease || 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' }, opt)); return a.finished.catch(function () {}); }
function clearAnims(root) { root.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); }); }
function setStage(s) { stage = s; body.classList.remove('s-post', 's-card'); if (s !== 'hero') body.classList.add(s === 'post' ? 's-post' : 's-card'); S('center', s !== 'hero'); }
/* захидал модноос нисэж ирнэ */
async function fly() {
  if (stage !== 'hero' || busy) return; busy = true; clearTimeout(timer); $('bubble').classList.remove('on'); S('skip');
  var r = S('letterRect') || { x: innerWidth * .7, y: innerHeight * .5, w: 30 }, env = $('env');
  $('post').hidden = false; setStage('post');
  var w = env.offsetWidth, dx = r.x - innerWidth / 2, dy = r.y - innerHeight / 2, s = Math.max(.04, r.w / w); S('takeLetter', true);
  await anim(env, [{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ') rotate(4deg)' }, { transform: 'translate(' + dx * .75 + 'px,' + (dy - innerHeight * .16) + 'px) scale(' + (s + .22) + ') rotate(-14deg)', offset: .4 }, { transform: 'none' }], 1900, 'cubic-bezier(.45,.05,.25,1)');
  await wait(1300); await flip(); body.classList.add('ask'); busy = false; $('accept').focus({ preventScroll: true });
}
async function flip() { var e = $('env'); await anim(e, [{ transform: 'rotateY(0) scale(1)' }, { transform: 'rotateY(90deg) scale(1.08)' }], 360, 'cubic-bezier(.5,0,.9,.5)'); e.classList.add('flipped'); await anim(e, [{ transform: 'rotateY(-90deg) scale(1.08)' }, { transform: 'rotateY(12deg) scale(1.02)', offset: .6 }, { transform: 'none' }], 760, 'cubic-bezier(.1,.6,.3,1)'); }

/* дугтуй нээгдэнэ */
async function open() {
  if (stage !== 'post' || busy) return; busy = true; body.classList.remove('ask'); if (!muted) music(true); var er = $('env').getBoundingClientRect(); await anim($('env').querySelector('.seal'), [{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-50%,-50%) scale(.82)' }, { transform: 'translate(-54%,-50%) scale(1.14) rotate(-5deg)' }, { transform: 'translate(-46%,-50%) scale(1.14) rotate(5deg)' }, { transform: 'translate(-50%,-50%) scale(1.08)' }], 420, 'ease-in-out'); sparks(er.left + er.width / 2, er.top + er.height * .58, 34, ['#ff8fb5', '#e0457b', '#ffd9e6']);
  var env = $('env'), q = function (s) { return env.querySelector(s); };
  anim(q('.seal .l'), [{ transform: 'none', opacity: 1 }, { transform: 'translate(-38px,46px) rotate(-38deg)', opacity: 0 }], 650, 'ease-in');
  await anim(q('.seal .r'), [{ transform: 'none', opacity: 1 }, { transform: 'translate(40px,50px) rotate(34deg)', opacity: 0 }], 650, 'ease-in');
  var flap = q('.flap'); await anim(flap, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], 260, 'ease-in'); flap.classList.add('open'); await anim(flap, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(-1)' }], 300, 'ease-out');
  anim(env, [{ transform: 'none' }, { transform: 'translateY(18vh)' }], 850);
  await anim(q('.slip'), [{ transform: 'none' }, { transform: 'translateY(-72%)' }], 850); Music.chime();
  anim(env, [{ transform: 'translateY(18vh)', opacity: 1 }, { transform: 'translateY(60vh)', opacity: 0 }], 600, 'ease-in');
  showCard(); reveal($('fFront'), 260); await anim($('card'), [{ transform: 'translateY(90px) rotateX(-55deg) scale(.5)', opacity: 0 }, { transform: 'translateY(-10px) rotateX(9deg) scale(1.02)', opacity: 1, offset: .65 }, { transform: 'none', opacity: 1 }], 950, 'cubic-bezier(.2,.7,.2,1)'); $('card').getAnimations().forEach(function (a) { a.cancel(); });
  $('post').hidden = true; busy = false; confetti(); Music.chime(); S('party');
}
var FACES = { card: ['fFront', 'cTitle'], form: ['fForm', 'rTitle'], done: ['fDone', 'dTitle'] };
function showCard(f) { f = f || 'card'; $('card').hidden = false; Object.keys(FACES).forEach(function (k) { $(FACES[k][0]).hidden = k !== f; }); setStage(f); $('card').scrollTop = 0; if (!PREVIEW) $(FACES[f][1]).focus({ preventScroll: true }); snap(); }
async function turn(f) {
  if (busy) return; busy = true; var c = $('card'), d = f === 'card' ? -1 : 1; c.style.transform = '';
  await anim(c, [{ transform: 'rotateY(0deg) scale(1)' }, { transform: 'rotateY(' + d * 90 + 'deg) scale(.94)' }], 300, 'cubic-bezier(.5,0,.9,.5)'); showCard(f); reveal($(FACES[f][0]));
  await anim(c, [{ transform: 'rotateY(' + -d * 90 + 'deg) scale(.94)' }, { transform: 'rotateY(' + d * 6 + 'deg) scale(1)', offset: .62 }, { transform: 'rotateY(0deg) scale(1)' }], 620, 'cubic-bezier(.1,.6,.3,1)'); c.getAnimations().forEach(function (a) { a.cancel(); }); busy = false;
}
function reveal(face, d0) { if (RM) return; face.querySelectorAll('.a>*,.b>*,dl>div').forEach(function (el, i) { el.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: (d0 || 0) + 40 * i, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }); }); }

/* "Татгалзах" товч зугтана */
var decline = $('decline');
function dodge() {
  if (!body.classList.contains('ask')) return; var L = lines('dodge'); $('say').textContent = L.length ? L[tries % L.length] : C.arrived; tries++;
  var r = decline.getBoundingClientRect(), m = getComputedStyle(decline).transform, cur = m === 'none' ? [0, 0] : m.match(/[-\d.]+/g).slice(4).map(Number), ox = r.left - cur[0], oy = r.top - cur[1], a = $('accept').getBoundingClientRect(), x, y, n = 0;
  do { x = 14 + Math.random() * (innerWidth - r.width - 28); y = 76 + Math.random() * (innerHeight - r.height - 96); } while (++n < 40 && (Math.hypot(x - r.left, y - r.top) < 130 || (x < a.right + 16 && x + r.width > a.left - 16 && y < a.bottom + 16 && y + r.height > a.top - 16)));
  decline.style.transform = 'translate(' + (x - ox) + 'px,' + (y - oy) + 'px) rotate(' + (tries % 2 ? 7 : -7) + 'deg)'; kick($('say'), 'pop'); sparks(r.left + r.width / 2, r.top + r.height / 2, 12, ['#ffffff', '#cfe4f7']); Music.note(tries);
}
decline.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') dodge(); });
decline.addEventListener('click', dodge);

async function again() {
  if (busy) return; busy = true; var c = $('card'), env = $('env'); $('say').textContent = C.arrived;
  await anim(c, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(60px) rotateX(-30deg) scale(.6)', opacity: 0 }], 420, 'ease-in');
  c.hidden = true; clearAnims(c); c.style.transform = ''; clearAnims($('post')); clearAnims(env); env.classList.remove('flipped'); env.querySelector('.flap').classList.remove('open'); decline.style.transform = ''; tries = 0; body.classList.remove('ask'); setStage('hero'); S('takeLetter', false); busy = false; snap(); $('toLetter').focus({ preventScroll: true }); arm(15000);
}
$('again').onclick = again;

/* бүртгэл: хариу Supabase руу очно, энэ төхөөрөмж хариугаа дараа өөрчилж чадна */
function stored(v) { try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else { v = JSON.parse(localStorage.getItem(KEY)); return v && v.ticket ? v : null; } } catch (e) { return null; } }
function answer() { return $('ansYes').checked ? true : $('ansNo').checked ? false : null; }
function fill(d) { $('name').value = d.name || ''; $('role').value = d.role || ''; $('ansYes').checked = d.coming === true; $('ansNo').checked = d.coming === false; }
var CHECK = { eName: [function () { return /\p{L}/u.test($('name').value); }, 'errName', 'name'], eRole: [function () { return !!$('role').value; }, 'errRole', 'role'], eAnswer: [function () { return answer() !== null; }, 'errAnswer', 'ansYes'] };
function check(id) { var ok = CHECK[id][0](), el = $(CHECK[id][2]); $(id).textContent = ok ? '' : C[CHECK[id][1]]; if (el.type !== 'radio') el.setAttribute('aria-invalid', String(!ok)); return ok; }
$('fForm').addEventListener('input', function (e) { Object.keys(CHECK).forEach(function (id) { if ($(id).textContent) check(id); }); $('eSend').textContent = ''; snap(); });
function done(d) { $('dTitle').textContent = d.coming ? C.thanksYes : C.thanksNo; $('dText').textContent = d.coming ? C.thanksYesText : C.thanksNoText; $('dName').textContent = d.name; $('dRole').textContent = d.role; $('dAnswer').textContent = d.coming ? C.yes : C.no; $('dAnswer').className = 'pill' + (d.coming ? '' : ' no'); }
$('fForm').addEventListener('submit', async function (e) {
  e.preventDefault(); if (busy || PREVIEW) return; var bad = Object.keys(CHECK).filter(function (id) { return !check(id); });
  if (bad.length) { bad.forEach(function (id) { var el = $(CHECK[id][2]); kick(el.type === 'radio' ? el.closest('.ans') : el, 'bad'); }); return $(CHECK[bad[0]][2]).focus(); }
  var d = { name: $('name').value.trim(), role: $('role').value, coming: answer() }; if (mine) d.ticket = mine.ticket;
  busy = true; $('send').disabled = true; $('eSend').textContent = '';
  try {
    var t = await Api.call('urilga_rsvp', { p_name: d.name, p_role: d.role, p_coming: d.coming, p_ticket: d.ticket || null });
    d.ticket = t; mine = d; stored(d); applyContent({}); done(d); busy = false; await turn('done'); if (d.coming) { confetti(); Music.chime(); S('party'); }
  } catch (x) { $('eSend').textContent = x.status && x.message || C.errSend; }
  finally { busy = false; $('send').disabled = false; }
});
$('toForm').onclick = $('changeBtn').onclick = function () { if (mine) fill(mine); turn('form'); };
$('backBtn').onclick = $('viewBtn').onclick = function () { turn('card'); };
function kick(el, c) { if (RM) return; el.classList.remove(c); void el.offsetWidth; el.classList.add(c); el.addEventListener('animationend', function () { el.classList.remove(c); }, { once: true }); }

/* дэлгэцийн оч, баярын цаас */
var bits = [], cx = $('conf').getContext('2d'), bitLast = 0, WARM = ['#ffd98a', '#ff8fb5', '#e0457b', '#ffffff', '#ffc2d6'];
function addBits(L) { if (RM) return; var c = $('conf'), dp = Math.min(2, devicePixelRatio || 1); if (!bits.length) { c.width = innerWidth * dp; c.height = innerHeight * dp; cx.setTransform(dp, 0, 0, dp, 0, 0); bitLast = performance.now(); requestAnimationFrame(bitLoop); } bits = bits.concat(L); }
function bitLoop(t) {
  var dt = Math.min(.05, Math.max(0, (t - bitLast) / 1000)); bitLast = t; cx.clearRect(0, 0, innerWidth, innerHeight);
  bits = bits.filter(function (p) { p.l -= dt; return p.l > 0 && p.y < innerHeight + 30; });
  bits.forEach(function (p) { var k = Math.exp(-p.d * dt); p.vx *= k; p.vy = p.vy * k + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.w * dt; cx.save(); cx.globalAlpha = Math.min(1, p.l * 2.5); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c;
    if (p.star) { var s = p.s * Math.min(1, p.l * 2); cx.beginPath(); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, q = i % 2 ? s * .32 : s; cx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } cx.fill(); } else { cx.scale(1, Math.cos(p.r * 1.7)); cx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66); } cx.restore(); });
  if (bits.length) requestAnimationFrame(bitLoop);
}
function sparks(x, y, n, cols) { var L = []; cols = cols || WARM; for (var i = 0; i < n; i++) { var a = i / n * 6.283 + Math.random() * .4, v = 130 + Math.random() * 300; L.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, d: 2.6, g: 420, r: a, w: 5, s: 4 + Math.random() * 6, l: .45 + Math.random() * .5, c: cols[i % cols.length], star: true }); } addBits(L); }
function confetti() { var L = [], W = innerWidth, H = innerHeight; for (var i = 0; i < 190; i++) { var e = i % 2; L.push({ x: e ? -8 : W + 8, y: H * .78, vx: (e ? 1 : -1) * (150 + Math.random() * W * .95), vy: -(480 + Math.random() * H * 1.05), d: 1.15, g: 640, r: Math.random() * 6, w: (Math.random() - .5) * 15, s: 7 + Math.random() * 7, l: 3 + Math.random() * 2.4, c: WARM[i % 5] }); } addBits(L); }

/* товч бүр: долгион, оч, хулгана руу татагдах */
document.querySelectorAll('.btn,#decline,#again,#sound').forEach(function (b) {
  b.addEventListener('pointerdown', function (e) { if (RM) return; var r = b.getBoundingClientRect(), s = document.createElement('span'), d = Math.hypot(r.width, r.height) * 2; s.className = 'rip'; s.style.cssText = 'left:' + (e.clientX - r.left) + 'px;top:' + (e.clientY - r.top) + 'px;width:' + d + 'px;height:' + d + 'px'; b.appendChild(s); s.addEventListener('animationend', function () { s.remove(); }); try { navigator.vibrate && navigator.vibrate(12); } catch (x) {} });
  if (b.id !== 'decline') b.addEventListener('click', function (e) { var r = b.getBoundingClientRect(); sparks(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2, b.classList.contains('btn') ? 22 : 10); });
  if (b.id !== 'decline' && !RM) { b.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var r = b.getBoundingClientRect(); b.style.translate = ((e.clientX - r.left) / r.width - .5) * 12 + 'px ' + ((e.clientY - r.top) / r.height - .5) * 10 + 'px'; }); b.addEventListener('pointerleave', function () { b.style.translate = ''; }); }
});

/* дугтуй, карт хулганыг дагаж 3D хазайна */
var mx = 0, my = 0, tx = 0, ty = 0, mouse = false, tl = 0;
addEventListener('pointermove', function (e) { mouse = e.pointerType === 'mouse'; mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; });
function tiltLoop(t) {
  requestAnimationFrame(tiltLoop); var dt = Math.min(.05, (t - tl) / 1000); tl = t; if ($('bubble').classList.contains('on')) place(); if (stage === 'hero') return;
  var k = 1 - Math.exp(-7 * dt), s = t / 1000, ix = mouse ? mx : Math.sin(s * .9) * .55, iy = mouse ? my : Math.cos(s * .7) * .5; tx += (ix - tx) * k; ty += (iy - ty) * k;
  if (stage === 'post') $('tilt').style.transform = 'translateY(' + (Math.sin(s * 1.6) * 7).toFixed(2) + 'px) rotateX(' + (-ty * 11).toFixed(2) + 'deg) rotateY(' + (tx * 15).toFixed(2) + 'deg)';
  else if (stage === 'form' || stage === 'done') { if ($('card').style.transform) $('card').style.transform = ''; }
  else if (stage === 'card' && mouse) $('card').style.transform = 'rotateX(' + (-ty * 2.4).toFixed(2) + 'deg) rotateY(' + (tx * 3.4).toFixed(2) + 'deg)';
}
if (!RM) requestAnimationFrame(tiltLoop);
$('tilt').onclick = function () { if (body.classList.contains('ask')) open(); };

/* картын чимэглэл, хуанли */
document.querySelectorAll('.or').forEach(function (o, i) { o.addEventListener('pointerdown', function () { if (!RM) o.animate([{ rotate: '0deg' }, { rotate: '34deg' }, { rotate: '-26deg' }, { rotate: '17deg' }, { rotate: '-9deg' }, { rotate: '0deg' }], { duration: 1700, easing: 'ease-in-out' }); var r = o.querySelector('svg').getBoundingClientRect(); sparks(r.left + r.width / 2, r.top + r.height / 2, 12); Music.note(i * 2); }); });

/* картын шүд дээр дарахад үсэрнэ */
document.querySelectorAll('.pet').forEach(function (p, i) { p.addEventListener('pointerdown', function () { var r = p.getBoundingClientRect(); if (!RM) p.animate([{ translate: '0 0', scale: '1 1' }, { translate: '0 4px', scale: '1.1 .88' }, { translate: '0 -34px', scale: '.95 1.07' }, { translate: '0 0', scale: '1.07 .93' }, { translate: '0 0', scale: '1 1' }], { duration: 700, easing: 'ease-in-out' }); sparks(r.left + r.width / 2, r.top + r.height * .6, 18, ['#ff8fb5', '#ffffff', '#ffd98a']); Music.note(i + 3); }); });

/* 3D дүрс дээр дарах */
var ti = 0, bt = 0, taps = 0;
function place() { var h = S('head'), b = $('bubble'); if (!h) return; var w = b.offsetWidth; b.style.transform = 'translate(' + Math.min(innerWidth - w - 10, Math.max(10, h.x - w / 2)).toFixed(1) + 'px,' + Math.max(8, h.y - b.offsetHeight - 22).toFixed(1) + 'px)'; }
function talk(m) { var h = S('head'), b = $('bubble'); if (!h || stage !== 'hero') return; b.textContent = m; place(); b.classList.add('on'); clearTimeout(bt); bt = setTimeout(function () { b.classList.remove('on'); }, 2800); }
addEventListener('scenetap', function (e) { var k = e.detail.k; if (stage === 'hero' && !busy) arm(15000); if (k === 'letter' && stage === 'hero') return fly(); if (k === 'drag') return $('bubble').classList.remove('on'); if (k !== 'snow') { try { navigator.vibrate && navigator.vibrate(10); } catch (x) {} } if (k === 'tooth') { var L = lines('talk'); if (L.length) talk(L[ti % L.length]); ti++; }; if (k === 'gift' || k === 'star') Music.chime(); else Music.note(taps++); });

var muted = false;
function music(v) { v ? Music.start() : Music.stop(); $('sound').setAttribute('aria-pressed', String(Music.on)); $('sound').setAttribute('aria-label', Music.on ? 'Хөгжим унтраах' : 'Хөгжим асаах'); }
$('sound').onclick = function () { muted = Music.on; music(!Music.on); };
document.addEventListener('visibilitychange', function () { Music.hide(document.hidden); });
$('toLetter').onclick = fly; $('accept').onclick = open;
function arm(ms) { clearTimeout(timer); if (!RM) timer = setTimeout(fly, ms); }

/* хуудас шинэчлэгдэхэд нээсэн карт хэвээр үлдэнэ */
function snap() { var h = window.claude && claude.hot; if (h && h.snapshot) h.snapshot(function () { return { stage: stage, f: { name: $('name').value, role: $('role').value, coming: answer() } }; }); }
function start(d) { body.classList.add('in'); if (PREVIEW) return S('skip'); if (d && d.f) fill(d.f); if (d && FACES[d.stage]) return showCard(d.stage === 'form' && canRegister ? 'form' : 'card'); arm(14000); setTimeout(function () { if (stage === 'hero' && !busy && !ti) C.tapHint && talk(C.tapHint); }, 6300); }
addEventListener('scene', function () { if (stage !== 'hero') { S('takeLetter', true); S('center', true); } });

/* админы урьдчилж харах цонх */
if (PREVIEW) {
  body.classList.add('preview'); canRegister = true;
  addEventListener('scene', function () { S('skip'); });
  addEventListener('message', function (e) { if (e.origin !== location.origin || e.source !== parent || !e.data || !e.data.content) return; applyContent(e.data.content); var v = e.data.view;
    $('card').hidden = $('post').hidden = true; body.classList.remove('ask'); if (FACES[v]) { done({ name: 'Нэр Овог', role: lines('roles')[0] || '', coming: true }); showCard(v); } else if (v === 'post') { $('post').hidden = false; $('env').classList.add('flipped'); setStage('post'); body.classList.add('ask'); } else setStage('hero'); S('takeLetter', v !== 'hero');
    var t = Array.from($('card').querySelectorAll('[data-t]')).find(function (n) { return n.dataset.t === e.data.at && n.offsetParent; }); if (t) { var c = $('card'), r = t.getBoundingClientRect(), b = c.getBoundingClientRect(); c.scrollTop += r.top - b.top - c.clientHeight / 2; } });
  parent.postMessage('urilga-ready', location.origin);
}
/* мэдээллийн сан холбогдоогүй үед анхны бичвэрээр, бүртгэлгүй харагдана */
else if (Api.ready) Api.call('urilga_site').then(function (d) { if (!d || !d.content) return; canRegister = d.open === true; mine = stored(); applyContent(Object.assign({}, Content.defaults, d.content)); }).catch(function () {});

var hot = window.claude && claude.hot; if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
})();
