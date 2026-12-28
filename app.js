(function () {
'use strict';
var $ = function (i) { return document.getElementById(i); }, body = document.body, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
var stage = 'hero', busy = false, tries = 0, timer = 0;
var PREVIEW = /[?&]preview\b/.test(location.search) && parent !== self, NAME = document.documentElement.dataset.guest || '', KEY = 'az-dental-urilga:' + NAME;
var C = Object.assign({}, Content.defaults);
var EMPTY = { dateShort: 'noDate', time: 'noTime', place: 'noPlace' }, shot = null;
function lines(k) { return C[k].split('\n').map(function (v) { return v.trim(); }).filter(Boolean); }

/* бичвэрийг дэлгэцэд тавина */
function applyContent(c) {
  Object.assign(C, c); document.title = C.pageTitle || C.brand;
  document.querySelectorAll('[data-t]').forEach(function (el) { var k = el.dataset.t, v = k === 'toLine' && NAME ? C.storyHello + '\n' + NAME : C[k], none = !v && EMPTY[k]; el.textContent = none ? C[EMPTY[k]] : v; el.classList.toggle('tba', !!none); });
}
applyContent({});

function S(fn, a) { if (window.Scene && Scene.ok && Scene[fn]) return Scene[fn](a); }
function wait(ms) { return new Promise(function (r) { setTimeout(r, RM ? 0 : ms); }); }
function anim(el, frames, ms, ease, opt) { var a = el.animate(frames, Object.assign({ duration: RM ? 1 : ms, easing: ease || 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' }, opt)); return a.finished.catch(function () {}); }
function clearAnims(root) { root.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); }); }
function setStage(s) { stage = s; body.classList.remove('s-post', 's-card'); if (s !== 'hero') body.classList.add(s === 'post' ? 's-post' : 's-card'); S('center', s !== 'hero'); }
/* дугтуй "Урилгаа нээх" товчноос нисэж ирнэ */
async function fly() {
  if (stage !== 'hero' || busy) return; busy = true; clearTimeout(timer); $('bubble').classList.remove('on'); S('skip');
  var b = $('openInv').getBoundingClientRect(), r = { x: b.left + b.width / 2, y: b.top + b.height / 2, w: 60 }, env = $('env');
  $('post').hidden = false; setStage('post');
  var w = env.offsetWidth, dx = r.x - innerWidth / 2, dy = r.y - innerHeight / 2, s = Math.max(.04, r.w / w);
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
  register(); await makeInvite(NAME || C.everyone); showCard(); reveal(); await anim($('card'), [{ transform: 'translateY(90px) rotateX(-55deg) scale(.5)', opacity: 0 }, { transform: 'translateY(-10px) rotateX(9deg) scale(1.02)', opacity: 1, offset: .65 }, { transform: 'none', opacity: 1 }], 950, 'cubic-bezier(.2,.7,.2,1)'); $('card').getAnimations().forEach(function (a) { a.cancel(); });
  $('post').hidden = true; busy = false; confetti(); Music.chime(); S('party');
}
function showCard() { $('card').hidden = $('fDone').hidden = false; setStage('done'); if (!PREVIEW) $('inv').focus({ preventScroll: true }); }
function reveal() { if (RM) return; document.querySelectorAll('.acts>*').forEach(function (el, i) { el.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 260 + 40 * i, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }); }); }

/* "Дараа болъё" товч зугтана */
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
  c.hidden = true; clearAnims(c); c.style.transform = ''; clearAnims($('post')); clearAnims(env); env.classList.remove('flipped'); env.querySelector('.flap').classList.remove('open'); decline.style.transform = ''; tries = 0; body.classList.remove('ask'); setStage('hero'); busy = false; $('openInv').focus({ preventScroll: true }); arm(15000);
}
$('again').onclick = again;

/* нэртэй холбоосоор орсон хүн дугтуйгаа нээхэд нэр нь нэг удаа бүртгэгдэнэ. Бүртгэл амжаагүй ч урилга гарна */
function register() {
  if (!NAME || !Api.ready) return;
  try { if (localStorage.getItem(KEY)) return; } catch (e) {}
  Api.call('urilga_rsvp', { p_name: NAME, p_role: 'Зочин', p_coming: true, p_ticket: null }).then(function (t) { localStorage.setItem(KEY, t); }).catch(function () {});
}
async function makeInvite(name) {
  var img = $('inv'); img.alt = [C.storyHello, name, C.storyText, C.storyTitle, C.storyNote, C.dateShort, C.time, C.place, C.storyDress].filter(Boolean).join('\n'); $('plain').textContent = img.alt;
  try {
    var cv = await Story.draw(C, name), blob = await new Promise(function (ok) { cv.toBlob(ok, 'image/png'); });
    if (shot) URL.revokeObjectURL(shot.url); shot = { blob: blob, url: URL.createObjectURL(blob) };
    img.src = shot.url; await img.decode().catch(function () {});
  } catch (e) {}
  /* зураг бэлдэж чадаагүй бол урилгын үг нь бичвэрээр харагдана */
  img.hidden = !shot; $('plain').hidden = !!shot;
}
$('saveImg').onclick = async function () { if (!shot) await makeInvite(NAME || C.everyone); if (shot) Story.save(shot.blob, 'az-dental-urilga.png'); };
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
}
if (!RM) requestAnimationFrame(tiltLoop);
$('tilt').onclick = function () { if (body.classList.contains('ask')) open(); };

/* 3D дүрс дээр дарах */
var ti = 0, bt = 0, taps = 0;
function place() { var h = S('head'), b = $('bubble'); if (!h) return; var w = b.offsetWidth; b.style.transform = 'translate(' + Math.min(innerWidth - w - 10, Math.max(10, h.x - w / 2)).toFixed(1) + 'px,' + Math.max(8, h.y - b.offsetHeight - 22).toFixed(1) + 'px)'; }
function talk(m) { var h = S('head'), b = $('bubble'); if (!h || stage !== 'hero') return; b.textContent = m; place(); b.classList.add('on'); clearTimeout(bt); bt = setTimeout(function () { b.classList.remove('on'); }, 2800); }
addEventListener('scenetap', function (e) { var k = e.detail.k; if (stage === 'hero' && !busy) arm(15000); if (k === 'drag') return $('bubble').classList.remove('on'); if (k !== 'snow') { try { navigator.vibrate && navigator.vibrate(10); } catch (x) {} } if (k === 'tooth') { var L = lines('talk'); if (L.length) talk(L[ti % L.length]); ti++; }; if (k === 'gift' || k === 'star') Music.chime(); else Music.note(taps++); });

var muted = false;
function music(v) { v ? Music.start() : Music.stop(); $('sound').setAttribute('aria-pressed', String(Music.on)); $('sound').setAttribute('aria-label', Music.on ? 'Хөгжим унтраах' : 'Хөгжим асаах'); }
$('sound').onclick = function () { muted = Music.on; music(!Music.on); };
document.addEventListener('visibilitychange', function () { Music.hide(document.hidden); });
$('openInv').onclick = fly; $('accept').onclick = open;
function arm(ms) { clearTimeout(timer); if (!RM) timer = setTimeout(fly, ms); }

function start() { body.classList.add('in'); if (PREVIEW) return S('skip'); arm(14000); setTimeout(function () { if (stage === 'hero' && !busy && !ti) C.tapHint && talk(C.tapHint); }, 6300); }
addEventListener('scene', function () { if (stage !== 'hero') S('center', true); });

/* админы урьдчилж харах цонх */
if (PREVIEW) {
  body.classList.add('preview');
  addEventListener('scene', function () { S('skip'); });
  addEventListener('message', function (e) { if (e.origin !== location.origin || e.source !== parent || !e.data || !e.data.content) return; applyContent(e.data.content); var v = e.data.view;
    $('card').hidden = $('post').hidden = true; body.classList.remove('ask'); if (v === 'done') { showCard(); makeInvite('Нэр Овог'); } else if (v === 'post') { $('post').hidden = false; $('env').classList.add('flipped'); setStage('post'); body.classList.add('ask'); } else setStage('hero');
  });
  parent.postMessage('urilga-ready', location.origin);
}
/* мэдээллийн сан холбогдоогүй үед анхны бичвэрээр, бүртгэлгүй харагдана */
else if (Api.ready) Api.call('urilga_site').then(function (d) { if (!d || !d.content) return; applyContent(Object.assign({}, Content.defaults, d.content)); }).catch(function () {});

start();
})();
