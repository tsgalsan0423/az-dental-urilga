/* Instagram Story зураг (1080 × 1920): story.webp дэвсгэр дээр урилгын одоогийн бичвэрийг бичнэ. */
(function () {
'use strict';
var W = 1080, H = 1920, TOP = 240, BOTTOM = 850; /* дээд талын Instagram товч болон модны одны хооронд */
function image(src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = src; }); }
function wrap(g, text, max) {
  var out = []; text.split('\n').forEach(function (p) { var line = ''; p.split(/\s+/).filter(Boolean).forEach(function (w) { var t = line ? line + ' ' + w : w; if (line && g.measureText(t).width > max) { out.push(line); line = w; } else line = t; }); if (line) out.push(line); }); return out;
}
/* name хоосон бол нэр бичих зураас үлдээнэ */
async function draw(c, name) {
  var fonts = ["66px 'Great Vibes'", '700 60px Cormorant', '500 34px Manrope', '700 34px Manrope'], all = Object.values(c).concat(name || '').join(' ');
  var got = await Promise.all([image('story.webp'), image('logo.webp')].concat(fonts.map(function (f) { return document.fonts.load(f, all); })));
  var cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = W; cv.height = H; g.drawImage(got[0], 0, 0, W, H);
  var sh = g.createLinearGradient(0, 0, 0, 960); sh.addColorStop(0, 'rgba(4,18,40,.35)'); sh.addColorStop(.7, 'rgba(4,18,40,.3)'); sh.addColorStop(1, 'rgba(4,18,40,0)'); g.fillStyle = sh; g.fillRect(0, 0, W, 960);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  var items = [{ h: 136, logo: true }];
  function text(v, font, size, lead, color, gap, max) { v = (v || '').trim(); if (!v) return; g.font = font.replace('$', size); var L = wrap(g, v, max || 920); L.forEach(function (t, i) { items.push({ t: t, font: g.font, h: lead, color: color, gap: i ? 0 : gap, max: 960 }); }); }
  text(c.storyHello, "400 $px 'Great Vibes'", 72, 84, '#ffd3e2', 10);
  items.push({ name: (name || '').trim(), h: 92, gap: 0 });
  text(c.storyText, '500 $px Manrope', 36, 50, '#f2f7fc', 26, 800);
  text(c.storyTitle, '700 $px Cormorant', 92, 98, 'title', 10, 980);
  var facts = [c.dateShort, c.time].filter(Boolean).join(' · ');
  text(facts, '700 $px Manrope', 40, 60, '#ffd3e2', 16); text(c.place, '700 $px Manrope', 36, 50, '#ffffff', facts ? 0 : 16);
  var total = items.reduce(function (n, i) { return n + i.h + (i.gap || 0); }, 0), k = Math.min(1, (BOTTOM - TOP) / total), y = 0;
  g.save(); g.translate(W / 2, TOP + (BOTTOM - TOP - total * k) / 2); g.scale(k, k);
  items.forEach(function (i) {
    y += i.gap || 0; var m = y + i.h / 2; y += i.h;
    if (i.logo) { g.fillStyle = '#fff'; g.shadowColor = 'rgba(255,150,190,.75)'; g.shadowBlur = 44; g.beginPath(); g.arc(0, m, 62, 0, 7); g.fill(); g.shadowBlur = 0; var w = 84, h = w * got[1].height / got[1].width; g.drawImage(got[1], -w / 2, m - h / 2, w, h); return; }
    if ('name' in i) {
      g.strokeStyle = '#ffb3cc'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-310, y); g.lineTo(310, y); g.stroke();
      if (i.name) { g.font = '700 76px Cormorant'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(2,14,30,.8)'; g.shadowBlur = 18; g.fillText(i.name, 0, m, 620); g.shadowBlur = 0; }
      return;
    }
    g.font = i.font; g.shadowColor = 'rgba(2,14,30,.8)'; g.shadowBlur = 18; g.shadowOffsetY = 3;
    if (i.color === 'title') { var tw = Math.min(i.max, g.measureText(i.t).width) / 2, f = g.createLinearGradient(-tw, 0, tw, 0); f.addColorStop(0, '#ffe9b8'); f.addColorStop(.45, '#ffc4d6'); f.addColorStop(1, '#ff86b0'); g.fillStyle = f; } else g.fillStyle = i.color;
    g.fillText(i.t, 0, m, i.max);
  });
  g.restore(); return cv;
}
window.Story = { draw: draw };
})();
