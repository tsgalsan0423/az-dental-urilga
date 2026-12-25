/* "Jingle Bells" (Ж. Пирпонт, 1857, нийтийн өмч) хөгжмийн хайрцгаар. Аудио файлгүй, WebAudio-гоор тоглоно. */
var Music = (function () {
  var ctx, out, timer, at = 0, idx = 0, on = false, B = 60 / 168;
  var tune = [[76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,.5],[76,4],[77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5],[76,1],[74,1],[74,1],[76,1],[74,2],[79,2],
    [76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,.5],[76,4],[77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5],[79,1],[79,1],[77,1],[74,1],[72,4],[0,4]];
  var bass = [48,48,48,48,53,48,50,55,48,48,48,48,53,48,55,48,48], ev = [], len = 0;
  tune.forEach(function (n) { if (n[0]) ev.push([len, n[0], .1]); len += n[1]; });
  bass.forEach(function (b, i) { ev.push([i * 4, b, .07], [i * 4 + 1, b + 16, .025], [i * 4 + 2, b + 7, .045], [i * 4 + 3, b + 19, .025]); });
  ev = ev.filter(function (e) { return e[0] < len; }).sort(function (a, b) { return a[0] - b[0]; });
  function ping(t, f, g, d) { [[1, 1], [3.01, .22], [5.2, .07]].forEach(function (p) { var o = ctx.createOscillator(), v = ctx.createGain(); o.frequency.value = f * p[0]; v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(g * p[1], t + .006); v.gain.exponentialRampToValueAtTime(.0001, t + d / p[0] + .05); o.connect(v); v.connect(out); o.start(t); o.stop(t + d + .1); }); }
  function pump() { while (at + ev[idx][0] * B < ctx.currentTime + .4) { var e = ev[idx]; ping(at + e[0] * B, 440 * Math.pow(2, (e[1] - 69) / 12), e[2], e[1] < 60 ? 1.3 : .95); if (++idx >= ev.length) { idx = 0; at += len * B; } } }
  return {
    get on() { return on; },
    start: function () { try { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); var dl = ctx.createDelay(), fb = ctx.createGain(); dl.delayTime.value = .19; fb.gain.value = .26; out.connect(ctx.destination); out.connect(dl); dl.connect(fb); fb.connect(dl); fb.connect(ctx.destination); } ctx.resume(); if (on) return; on = true; out.gain.value = .8; at = ctx.currentTime + .15; idx = 0; clearInterval(timer); timer = setInterval(pump, 120); } catch (e) { on = false; } },
    stop: function () { on = false; clearInterval(timer); if (ctx) ctx.suspend(); },
    hide: function (h) { if (on && ctx) { if (h) ctx.suspend(); else ctx.resume(); } },
    note: function (i) { if (on) ping(ctx.currentTime + .01, 523.25 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][i % 8] / 12), .09, .9); },
    chime: function () { if (!on) return; var t = ctx.currentTime + .03; [1047, 1319, 1568, 2093].forEach(function (f, i) { ping(t + i * .09, f, .07, 1.2); }); }
  };
})();
