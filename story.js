/* Instagram Story зураг (1080 × 1920): story.webp дэвсгэр дээр урилгын одоогийн бичвэрийг бичнэ. */
(function () {
'use strict';
var W = 1080, H = 1920, TOP = 700, BOTTOM = 1570; /* дэвсгэр дээрх цагаан картын дотор тал */
function image(src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = src; }); }
function wrap(g, text, max) {
  var out = []; text.split('\n').forEach(function (p) { var line = ''; p.split(/\s+/).filter(Boolean).forEach(function (w) { var t = line ? line + ' ' + w : w; if (line && g.measureText(t).width > max) { out.push(line); line = w; } else line = t; }); if (line) out.push(line); }); return out;
}
/* name хоосон бол нэр бичих зураас үлдээнэ */
async function draw(c, name) {
  var fonts = ['700 60px Cormorant', '500 34px Manrope', '700 34px Manrope'], all = Object.values(c).concat(name || '').join(' ');
  var got = await Promise.all([image('story.webp')].concat(fonts.map(function (f) { return document.fonts.load(f, all); })));
  var cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = W; cv.height = H; g.drawImage(got[0], 0, 0, W, H);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  var items = [];
  function text(v, font, size, lead, color, gap, max) { v = (v || '').trim(); if (!v) return; g.font = font.replace('$', size); var L = wrap(g, v, max || 920); L.forEach(function (t, i) { items.push({ t: t, font: g.font, h: lead, color: color, gap: i ? 0 : gap, max: 820 }); }); }
  text(c.storyHello, '700 $px Cormorant', 66, 76, '#b8265a', 0);
  items.push({ name: (name || '').trim(), h: 100, gap: 0 });
  text(c.storyText, '500 $px Manrope', 34, 48, '#3a2350', 26, 760);
  text(c.storyTitle, '700 $px Cormorant', 78, 82, 'title', 20, 820);
  text(c.storyNote, '500 $px Manrope', 31, 44, '#3a2350', 14, 720);
  text([c.dateShort, c.time].filter(Boolean).join(' · '), '700 $px Manrope', 50, 66, '#b8265a', 22);
  text(c.place, '700 $px Manrope', 38, 52, '#3a2350', 0, 780);
  text(c.storyDress, '500 $px Manrope', 30, 44, '#3a2350', 4, 780);
  var total = items.reduce(function (n, i) { return n + i.h + (i.gap || 0); }, 0), k = Math.min(1, (BOTTOM - TOP) / total), y = 0;
  g.save(); g.translate(W / 2, TOP + (BOTTOM - TOP - total * k) / 2); g.scale(k, k);
  items.forEach(function (i) {
    y += i.gap || 0; var m = y + i.h / 2; y += i.h;
    if ('name' in i) {
      g.strokeStyle = '#f08cab'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-310, y); g.lineTo(310, y); g.stroke();
      if (i.name) { var z = 84; do { g.font = '700 ' + z + 'px Cormorant'; z -= 4; } while (z > 40 && g.measureText(i.name).width > 660); g.fillStyle = '#3a2350'; g.fillText(i.name, 0, m, 720); }
      return;
    }
    g.font = i.font;
    if (i.color === 'title') { var tw = Math.min(i.max, g.measureText(i.t).width) / 2, f = g.createLinearGradient(-tw, 0, tw, 0); f.addColorStop(0, '#b8265a'); f.addColorStop(.5, '#ee5f92'); f.addColorStop(1, '#b8265a'); g.fillStyle = f; } else g.fillStyle = i.color;
    g.fillText(i.t, 0, m, i.max);
  });
  g.restore(); return cv;
}
/* утсан дээр хуваалцах цонхоор шууд Instagram руу, бусад үед файлаар */
async function save(blob, name) {
  var file = new File([blob], name, { type: 'image/png' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) { try { return await navigator.share({ files: [file] }); } catch (e) { if (e.name === 'AbortError') return; } }
  var a = document.createElement('a'), url = URL.createObjectURL(blob); a.href = url; a.download = name; a.click(); setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
}
window.Story = { draw: draw, save: save };
})();
