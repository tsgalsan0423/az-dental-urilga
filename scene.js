/* 3D дүр зураг: цасан шөнө, чимэглэсэн гацуур, бэлгүүд, малгайтай шүд. */
(function () {
'use strict';
var T = window.THREE, Scene = window.Scene = { ok: false };
if (!T) return;
var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
var renderer;
if (T.ColorManagement) T.ColorManagement.legacyMode = false;
try { renderer = new T.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, powerPreference: 'high-performance' }); }
catch (e) { return; }
var seed = 7; function R(a, b) { seed = seed * 16807 % 2147483647; var r = seed / 2147483647; return a === undefined ? r : a + (b - a) * r; }
renderer.outputEncoding = T.sRGBEncoding;
renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
var FOG = 0x1d4876, scene = new T.Scene(); scene.fog = new T.FogExp2(FOG, .0125);
var cam = new T.PerspectiveCamera(36, 1, .1, 900), time = { value: 0 };

function canvasTex(w, h, draw) { var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; }
var glowTex = canvasTex(128, 128, function (g) { var r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.18, 'rgba(255,255,255,.55)'); r.addColorStop(.5, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });

/* --- тэнгэр, уул --- */
var NOISE = 'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n(p)*.5+n(p*2.1)*.25+n(p*4.3)*.125+n(p*8.7)*.06;}';
scene.add(new T.Mesh(new T.SphereGeometry(500, 48, 32), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { t: time },
  vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: NOISE + 'varying vec3 d;uniform float t;void main(){vec3 v=normalize(d);float a=atan(v.x,-v.z),y=v.y;' +
    'vec3 c=mix(vec3(.115,.31,.52),vec3(.025,.125,.285),smoothstep(0.,.22,y));c=mix(c,vec3(.012,.06,.15),smoothstep(.18,.6,y));' +
    'vec2 g=vec2(a*90.,y*90.);vec2 id=floor(g);float s=h(id);float tw=.6+.4*sin(t*1.5+s*90.);c+=step(.972,s)*smoothstep(.32,.0,length(fract(g)-.5))*tw*smoothstep(.08,.3,y);' +
    'for(int i=0;i<2;i++){float k=float(i),b=.23+k*.1+.05*sin(a*2.3+t*.05+k*2.)+.05*n(vec2(a*3.+t*.04,k*7.));float q=y-b;float f=exp(-q*(q>0.?13.:60.)*sign(q));float ray=.55+.45*n(vec2(a*34.+t*.12,k*3.));c+=mix(vec3(.12,.6,.68),vec3(.85,.3,.62),smoothstep(0.,.2,q))*f*ray*(.42-.16*k)*smoothstep(-1.5,-.2,a)*smoothstep(1.7,.4,a);}' +
    'vec3 m=normalize(vec3(-.3,.27,-.9));float e=acos(clamp(dot(v,m),-1.,1.));c+=vec3(1.,.93,.78)*(.34*exp(-e*13.)+.16*exp(-e*4.));c=mix(vec3(1.,.95,.83)*(.9+.1*fb(v.xy*60.)),c,smoothstep(.037,.041,e));' +
    'float r2=.045+.1*fb(vec2(a*3.+4.,1.));c=mix(c,vec3(.085,.235,.42),smoothstep(.003,-.003,y-r2));float r1=.012+.085*fb(vec2(a*5.+9.,3.));c=mix(c,mix(vec3(.115,.29,.49),vec3(.05,.165,.32),smoothstep(0.,.07,y)),smoothstep(.002,-.002,y-r1));' +
    'gl_FragColor=vec4(c,1.);}' })));

/* --- цас --- */
function ground(x, z) { var r = Math.sqrt(x * x + z * z), k = Math.min(1, Math.max(0, (r - 7) / 14)); return k * (Math.sin(x * .17 + 1) * .5 + Math.sin(z * .21 + x * .08) * .55 + Math.sin(x * .43 - z * .31) * .16); }
var gg = new T.PlaneGeometry(260, 260, 150, 150); gg.rotateX(-Math.PI / 2);
for (var i = 0, gp = gg.attributes.position; i < gp.count; i++) gp.setY(i, ground(gp.getX(i), gp.getZ(i)));
gg.computeVertexNormals();
scene.add(new T.Mesh(gg, new T.ShaderMaterial({ uniforms: { t: time }, vertexShader: 'varying vec3 p,nn;varying float z;void main(){p=position;nn=normal;vec4 m=modelViewMatrix*vec4(position,1.);z=-m.z;gl_Position=projectionMatrix*m;}',
  fragmentShader: NOISE + 'varying vec3 p,nn;varying float z;uniform float t;void main(){float r=length(p.xz-vec2(0.,1.));float b=fb(p.xz*.7)*.5+fb(p.xz*3.)*.18;float l=.5+.5*dot(normalize(nn),normalize(vec3(-.5,.6,-.4)));' +
    'vec3 c=mix(vec3(.07,.21,.39),vec3(.38,.56,.75),l*.72+b*.5-.1);c+=vec3(1.,.55,.2)*(.6*exp(-r*r*.02)+.12*exp(-r*.1))*(.75+b*.5);c*=1.-.5*exp(-r*r*.16);' +
    'float s=h(floor(p.xz*26.));c+=step(.9965,s)*(.5+.5*sin(t*2.+s*900.))*.7*exp(-z*.03);c=mix(vec3(.125,.31,.51),c,exp(-z*z*.00022));gl_FragColor=vec4(c,1.);}' })));

/* --- гацуур --- */
var sprig = canvasTex(256, 128, function (g) {
  g.lineCap = 'round';
  for (var k = 0; k < 2; k++) for (var x = 6; x < 236; x += 2.6) for (var s = -1; s < 2; s += 2) {
    var len = (50 - 28 * x / 256) * R(.7, 1.05), sh = Math.round(R(k ? 150 : 70, k ? 255 : 150)); g.strokeStyle = 'rgb(' + sh + ',' + sh + ',' + sh + ')'; g.lineWidth = R(1.8, 3);
    g.beginPath(); g.moveTo(x, 64); g.lineTo(Math.min(253, x + len * .75), 64 + s * len * R(.6, 1)); g.stroke();
  }
  g.strokeStyle = '#6b5a4a'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 64); g.lineTo(240, 64); g.stroke();
});
var radius = function (h, RR) { return RR * Math.pow(1 - h, .86) * (.84 + .16 * (1 - (h * 9 % 1))); };
function fir(n, H, RR, snow, base) {
  var P = [], N = [], U = [], C = [], I = [], up = new T.Vector3(0, 1, 0), col = new T.Color();
  for (var i = 0; i < n; i++) {
    var h = 1 - Math.sqrt(R(0, 1)); h = Math.min(.985, h * 1.03); var a = R(0, 6.2832), rr = radius(h, RR), out = Math.sqrt(R(.12, 1)), y = base + h * (H - base);
    var d = new T.Vector3(Math.cos(a), R(-.5, -.05) + h * .5, Math.sin(a)).normalize(), L = (.12 + .5 * (1 - h)) * RR * R(.6, .85), W = L * R(.3, .42);
    var tip = new T.Vector3(Math.cos(a) * rr * out, y, Math.sin(a) * rr * out), b0 = tip.clone().addScaledVector(d, -L);
    var side = new T.Vector3().crossVectors(d, up).normalize().applyAxisAngle(d, R(-.9, .9)), nn = new T.Vector3(Math.cos(a), .55, Math.sin(a)).normalize(), v = P.length / 3;
    var white = snow && R() < snow * (out > .6 ? 1 : .4), shade = .22 + .78 * Math.max(out * out, h * h);
    [[b0, -1, 0], [b0, 1, 0], [tip, 1, 1], [tip, -1, 1]].forEach(function (q) {
      P.push(q[0].x + side.x * W * q[1], q[0].y + side.y * W * q[1], q[0].z + side.z * W * q[1]); N.push(nn.x, nn.y, nn.z); U.push(q[2], q[1] / 2 + .5);
      var k = shade * (q[2] ? 1 : .45); if (white) col.setRGB(.62 * k, .76 * k, .95 * k); else col.setRGB(.045 * k, .2 * k, .1 * k); C.push(col.r, col.g, col.b);
    });
    I.push(v, v + 1, v + 2, v, v + 2, v + 3);
  }
  var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
var firMat = new T.MeshLambertMaterial({ map: sprig, alphaTest: .35, side: T.DoubleSide, vertexColors: true });
/* DoubleSide нь ар талын нормалийг эргүүлдэг тул гэрэлтүүлэг тогтвортой байлгана */
firMat.onBeforeCompile = function (s) { s.vertexShader = s.vertexShader.replace('#include <lights_lambert_vertex>', '#include <lights_lambert_vertex>'); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;'); };
var small = Math.min(innerWidth, innerHeight) < 620, TH = 7.4, TR = 2.45;
var tree = new T.Group(); scene.add(tree);
tree.add(new T.Mesh(fir(small ? 3600 : 5200, TH, TR, .05, .75), firMat));
var bark = new T.MeshLambertMaterial({ color: 0x3a2516 }), trunk = new T.Mesh(new T.CylinderGeometry(.12, .3, 5, 10), bark); trunk.position.y = 2.3; tree.add(trunk);

var bgG = [fir(700, 7, 1.75, .62, .4), fir(620, 7, 1.5, .5, .5)], spots = [];
for (i = 0; i < 1200 && spots.length < (small ? 80 : 130); i++) { var x = R(-62, 62), z = R(-75, 5); if (Math.hypot(x, z) < 11 || (z > -13 && Math.abs(x) < 17)) continue; if (spots.every(function (q) { return Math.hypot(q[0] - x, q[1] - z) > 2.6; })) spots.push([x, z]); }
bgG.forEach(function (g, k) { var own = spots.filter(function (q, i) { return i % 2 === k; }), m = new T.InstancedMesh(g, firMat, own.length), o = new T.Object3D(); own.forEach(function (q, i) { o.position.set(q[0], ground(q[0], q[1]) - .3, q[1]); o.rotation.y = R(0, 6); var s = R(.55, 1.25); o.scale.set(s, s * R(.95, 1.2), s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.frustumCulled = false; scene.add(m); });

/* --- гэрэл --- */
scene.add(new T.HemisphereLight(0x8fc0ee, 0x3b5878, .6));
var moon = new T.DirectionalLight(0xbfdcff, .75); moon.position.set(-6, 9, 2); scene.add(moon);
var w1 = new T.PointLight(0xffb45e, 2.6, 24, 1.6), w2 = new T.PointLight(0xffc98a, 1.5, 16, 1.6); w1.position.set(2.5, 4, 6); w2.position.set(-3.5, 1.6, 5); scene.add(w1, w2);
var env = new T.Scene(); env.background = new T.Color(0x16395e);
[[0xffe2b0, 6, 4, 6, 3], [0x9fd0ff, -7, 5, 3, 3], [0xffffff, 0, 9, 0, 2.5], [0xff9a40, 3, -5, 5, 3]].forEach(function (q) { var m = new T.Mesh(new T.SphereGeometry(q[4], 12, 12), new T.MeshBasicMaterial({ color: new T.Color(q[0]).multiplyScalar(3) })); m.position.set(q[1], q[2], q[3]); env.add(m); });
var pm = new T.PMREMGenerator(renderer), envMap = pm.fromScene(env, .03).texture; pm.dispose();
function std(c, r, m) { return new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m || 0, envMap: envMap, envMapIntensity: m ? 1.1 : .5 }); }

function onTree(h, a, push) { var r = radius(h, TR) * (push || 1); return new T.Vector3(Math.cos(a) * r, .75 + h * (TH - .75) - .1, Math.sin(a) * r); }
var hang = [];
[0xe0356f, 0xff8db4, 0xffcf6a, 0xffd3e0, 0xeef0f4].forEach(function (c, k) {
  var n = 13, m = new T.InstancedMesh(new T.SphereGeometry(.135, 24, 18), std(c, .2, .75), n), o = new T.Object3D();
  for (var j = 0; j < n; j++) { var h = (j + .5 + k / 5) / (n + 1) * .9; o.position.copy(onTree(h, j * 2.4 + k * 1.31, 1)); o.scale.setScalar(1.15 - h * .5); o.updateMatrix(); m.setMatrixAt(j, o.matrix); hang.push({ p: o.position.clone(), s: 1.15 - h * .5, m: m, i: j, t: 9, c: c }); } m.frustumCulled = false; tree.add(m);
});

/* --- шүд --- */
function toothGeo(depth) { var s = new T.Shape(); s.moveTo(-.95, .55); s.bezierCurveTo(-1.05, 1.15, -.45, 1.25, 0, 1); s.bezierCurveTo(.45, 1.25, 1.05, 1.15, .95, .55); s.bezierCurveTo(.9, .1, .75, -.2, .65, -.75); s.bezierCurveTo(.58, -1.2, .25, -1.25, .2, -.8); s.bezierCurveTo(.17, -.5, .1, -.35, 0, -.35); s.bezierCurveTo(-.1, -.35, -.17, -.5, -.2, -.8); s.bezierCurveTo(-.25, -1.25, -.58, -1.2, -.65, -.75); s.bezierCurveTo(-.75, -.2, -.9, .1, -.95, .55);
  var g = new T.ExtrudeGeometry(s, { depth: depth, bevelEnabled: true, bevelThickness: .26, bevelSize: .17, bevelOffset: -.15, bevelSegments: 9, curveSegments: 20 }); g.translate(0, 0, -depth / 2); return g; }
var enamel = new T.MeshPhysicalMaterial({ color: 0xf6f8fa, roughness: .22, clearcoat: .8, clearcoatRoughness: .15, envMap: envMap, envMapIntensity: .55 }), tg = toothGeo(.3), gold = std(0xffc23a, .25, .9);
[[.1, 1.1], [.17, 2.05], [.3, 1.5], [.4, .75], [.5, 1.95], [.64, 1.3], [.2, .3], [.35, 2.8]].forEach(function (q) { var m = new T.Mesh(tg, enamel); m.position.copy(onTree(q[0], q[1], 1.06)); m.rotation.y = Math.PI / 2 - q[1]; m.scale.setScalar(.19 - q[0] * .07); tree.add(m); var r = new T.Mesh(new T.TorusGeometry(.035, .012, 8, 16), gold); r.position.copy(m.position); r.position.y += .235 - q[0] * .08; r.rotation.y = m.rotation.y; tree.add(r); hang.push({ p: m.position.clone(), o: m, ry: m.rotation.y, t: 9, c: 0xffffff }); });

/* од */
var st = new T.Shape(); for (i = 0; i < 10; i++) { var sa = Math.PI / 2 + i * Math.PI / 5, sr = i % 2 ? .19 : .43; st[i ? 'lineTo' : 'moveTo'](Math.cos(sa) * sr, Math.sin(sa) * sr); }
var starG = new T.ExtrudeGeometry(st, { depth: .06, bevelEnabled: true, bevelThickness: .07, bevelSize: .05, bevelSegments: 2 }); starG.translate(0, 0, -.03);
var star = new T.Mesh(starG, new T.MeshStandardMaterial({ color: 0xffd23a, emissive: 0xffa51f, emissiveIntensity: .85, roughness: .3, metalness: .5, envMap: envMap })); star.position.y = TH + .22; tree.add(star);
function sprite(tex, c, s, o) { var m = new T.Sprite(new T.SpriteMaterial({ map: tex, color: c, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, fog: false })); m.scale.setScalar(s); return m; }
var rays = sprite(canvasTex(256, 256, function (g) { g.translate(128, 128); for (var k = 0; k < 8; k++) { g.save(); g.rotate(k * Math.PI / 4); var l = k % 2 ? 78 : 126, q = g.createLinearGradient(0, 0, l, 0); q.addColorStop(0, 'rgba(255,255,255,.9)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(0, -3); g.lineTo(l, 0); g.lineTo(0, 3); g.fill(); g.restore(); } }), 0xffe39a, 3.6, .75);
var halo = sprite(glowTex, 0xffc45a, 4.4, .7); rays.position.copy(star.position); halo.position.copy(star.position); tree.add(halo, rays);
var amb = sprite(glowTex, 0xff9a3c, 13, .2); amb.position.set(0, 3, -1.5); tree.add(amb);

/* гирлянд */
var LN = small ? 260 : 360, lp = [], ls = [], lc = [];
for (i = 0; i < LN; i++) { var lh = 1 - Math.sqrt(1 - i / LN * .985), lq = onTree(lh, i * .33 + R(-.05, .05), 1.02); lp.push(lq.x, lq.y - .1 * Math.abs(Math.sin(i * .5)), lq.z); ls.push(R(0, 6.28)); var cc = new T.Color(i % 7 === 0 ? 0xff7fae : 0xffc98a); lc.push(cc.r, cc.g, cc.b); }
var lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(lp, 3)); lg.setAttribute('s', new T.Float32BufferAttribute(ls, 1)); lg.setAttribute('c', new T.Float32BufferAttribute(lc, 3));
var M0 = { value: 0 }, M1 = { value: 0 }, WR = { value: 99 }, WO = { value: new T.Vector3() };
var px = { value: 1 }, lit = { value: still ? 1 : 0 };
tree.add(new T.Points(lg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: time, px: px, lit: lit, m0: M0, m1: M1, wr: WR, wo: WO }, vertexShader: 'attribute float s;attribute vec3 c;varying vec3 k;uniform float t,px,lit,m0,m1,wr;uniform vec3 wo;vec3 pal(float m){if(m<.5)return c;if(m<1.5){float q=fract(s*3.7);return q<.25?vec3(1.,.12,.08):q<.5?vec3(1.,.72,.12):q<.75?vec3(.12,.45,1.):vec3(1.,.4,.08);}return fract(s*5.3)<.5?vec3(.45,.75,1.):vec3(.95,.97,1.);}void main(){float wd=distance(position,wo);float front=exp(-pow((wd-wr)*2.2,2.));vec4 m=modelViewMatrix*vec4(position,1.);m.z+=.12;float on=smoothstep(0.,.1,lit*1.1-(1.-position.y/7.4));k=mix(pal(m0),pal(m1),step(wd,wr))*(.62+.38*sin(t*1.7+s)+front*1.4)*on;gl_PointSize=px*.62*(1.+front*.8)/-m.z;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec3 k;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(.2,.06,d);float b=.5*pow(max(0.,1.-d),2.4);gl_FragColor=vec4(k*b+mix(k,vec3(1.,.93,.75),.6)*a*step(.05,k.r),1.);}' })));

/* сүүдэр, бэлэг */
var shTex = canvasTex(64, 64, function (g) { var r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(3,18,38,.75)'); r.addColorStop(1, 'rgba(3,18,38,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
function shadow(x, z, w, d) { var m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .02, z); scene.add(m); }
var gifts = [], k0 = 0;
function gift(x, z, s, h, c, rc, ry) {
  var g = new T.Group(), box = new T.Mesh(new T.BoxGeometry(s, h, s), std(c, .5)), rm = std(rc, .3, .35); box.position.y = h / 2; g.add(box);
  var lid = new T.Mesh(new T.BoxGeometry(s * 1.07, h * .2, s * 1.07), std(c, .45)); lid.position.y = h * .95;
  var top = new T.Group(), cap = new T.Group(); g.add(top); top.position.y = h * .85; top.add(cap); cap.position.y = -h * .85; cap.add(lid);
  [[s * 1.02, .17 * s], [.17 * s, s * 1.02]].forEach(function (q) { var b = new T.Mesh(new T.BoxGeometry(q[0], h * .9, q[1]), rm); b.position.y = h * .45; g.add(b); });
  [[s * 1.085, .17 * s], [.17 * s, s * 1.085]].forEach(function (q) { var b = new T.Mesh(new T.BoxGeometry(q[0], h * .215, q[1]), rm); b.position.y = h * .955; cap.add(b); });
  for (var k = 0; k < 4; k++) { var l = new T.Mesh(new T.TorusGeometry(s * .16, s * .042, 10, 24), rm); l.scale.set(1.35, .8, 1.6); l.position.set(Math.cos(k * 1.571 + .5) * s * .19, h * 1.05 + s * .13, Math.sin(k * 1.571 + .5) * s * .19); l.rotation.y = -k * 1.571 - .5; l.rotation.z = .35; cap.add(l); }
  g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); shadow(x + .1, z + .05, s * 2.1, s * 1.9);
  var toy = new T.Mesh(k0++ % 2 ? starG : tg, k0 % 2 ? enamel : star.material); toy.scale.setScalar(0); g.add(toy); var gl = sprite(glowTex, 0xffd27a, s * 2.4, 0); gl.position.y = h; g.add(gl);
  gifts.push({ g: g, top: top, toy: toy, gl: gl, h: h, s: s, t: 9, c: [c, rc, 0xffffff] }); return g;
}
gift(-1.75, 1.95, .95, .85, 0xdc3f74, 0xffdf9a, .3); gift(-.55, 2.6, .72, .55, 0xf8f1f3, 0xf0709c, -.25); gift(-2.6, 1.35, .62, 1.0, 0xffa3c2, 0xffffff, .7);
gift(.45, 2.45, .8, .72, 0x064f8c, 0xffb3cc, .12);

/* малгайтай шүд */
var mas = new T.Group(), body = new T.Mesh(toothGeo(.62), enamel); mas.add(body);
var eyes = [], red = std(0xe2487f, .75), fluff = std(0xffffff, .95), dark = std(0x06223d, .15), navy = std(0x0a5a9e, .7);
function add(g, m, x, y, z, f) { var o = new T.Mesh(g, m); o.position.set(x, y, z); if (f) f(o); mas.add(o); return o; }
[-1, 1].forEach(function (s) {
  eyes.push(add(new T.SphereGeometry(.1, 20, 16), dark, s * .3, .38, .56, function (o) { o.scale.set(.85, 1.2, .5); })); add(new T.SphereGeometry(.032, 10, 8), fluff, s * .3 + .035, .43, .615);
  add(new T.SphereGeometry(.11, 16, 12), std(0xff8fae, .8), s * .53, .16, .5, function (o) { o.scale.set(1, .65, .25); });
});
add(new T.TorusGeometry(.17, .032, 10, 24, Math.PI), dark, 0, .2, .57, function (o) { o.rotation.z = Math.PI; });
var pts = []; for (i = 0; i <= 14; i++) { var q = i / 14; pts.push(new T.Vector3(.75 * q * q, .98 + .95 * Math.sin(q * 1.75), 0)); }
for (i = 0; i < 14; i++) { (function (p, k) { add(new T.SphereGeometry(.76 * Math.pow(1 - k / 14.5, .8) + .04, 28, 18), red, p.x, p.y, p.z, function (o) { o.scale.set(1, .62, .78); }); })(pts[i], i); }
for (i = 0; i < 26; i++) { var fa = i / 26 * 6.2832; add(new T.SphereGeometry(.15 + R(0, .03), 12, 10), fluff, Math.cos(fa) * .82, .93 + R(-.02, .02), Math.sin(fa) * .6); }
add(new T.SphereGeometry(.19, 18, 14), fluff, .8, 1.86, 0);
var scarf = add(new T.TorusGeometry(.85, .13, 12, 40), std(0xff9dbf, .85), 0, -.16, 0, function (o) { o.rotation.x = Math.PI / 2; o.scale.set(1, .75, 1.2); }); add(new T.BoxGeometry(.25, .55, .1), scarf.material, .38, -.46, .58, function (o) { o.rotation.z = .14; });
add(new T.CapsuleGeometry(.085, .42, 6, 12), enamel, -.98, -.02, .12, function (o) { o.rotation.z = -.75; });
var arm = new T.Group(); arm.position.set(.84, .02, .16); mas.add(arm);
function addA(g, m, x, y, z, rz) { var o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.z = rz || 0; arm.add(o); }
addA(new T.CapsuleGeometry(.085, .42, 6, 12), enamel, .2, .14, 0, -.95); addA(new T.SphereGeometry(.13, 16, 12), navy, .42, .3, .02);
addA(new T.CapsuleGeometry(.05, 1.5, 6, 12), navy, .45, .62, .03, -.06); addA(new T.BoxGeometry(.14, .42, .15), fluff, .4, 1.24, .03, -.06); addA(new T.BoxGeometry(.06, .42, .15), std(0xff9dbf, .8), .33, 1.235, .03, -.06);
mas.position.set(2.75, 1.03, 1.75); mas.rotation.y = -.22; mas.scale.setScalar(.88); scene.add(mas); shadow(2.75, 1.75, 2.9, 1.9);

/* модон дээрх захидал */
var letter = new T.Mesh(new T.PlaneGeometry(.62, .4), new T.MeshBasicMaterial({ side: T.DoubleSide, map: canvasTex(248, 160, function (g) { g.fillStyle = '#f7fafc'; g.fillRect(0, 0, 248, 160); g.strokeStyle = '#8ba6be'; g.lineWidth = 4; g.strokeRect(2, 2, 244, 156); g.beginPath(); g.moveTo(0, 0); g.lineTo(124, 92); g.lineTo(248, 0); g.stroke(); g.fillStyle = '#e0457b'; g.beginPath(); g.arc(124, 88, 20, 0, 7); g.fill(); }) }));
letter.position.copy(onTree(.45, 1.32, 1.2)); letter.rotation.set(-.08, .2, .1); tree.add(letter);
var lglow = sprite(glowTex, 0xffe2a0, 1.7, .5); lglow.position.copy(letter.position); lglow.position.z += .05; tree.add(lglow);

/* орох цас */
var SN = small ? 700 : 1300, sp = [], ss = []; for (i = 0; i < SN; i++) { sp.push(R(-22, 22), R(0, 16), R(-18, 15)); ss.push(R(.3, 1)); }
var sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); sg.setAttribute('s', new T.Float32BufferAttribute(ss, 1));
var snow = new T.Points(sg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: time, px: px }, vertexShader: 'attribute float s;varying float a;uniform float t,px;void main(){vec3 p=position;p.y=mod(p.y-t*(.45+s*.6),16.);p.x+=sin(t*.6+s*40.)*.5;vec4 m=modelViewMatrix*vec4(p,1.);a=.85*smoothstep(1.5,5.,-m.z);gl_PointSize=min(px*.075*s/-m.z,15.);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(1.,1.,1.,a*smoothstep(1.,.2,d));}' })); snow.frustumCulled = false; scene.add(snow);

/* --- оч, цасны тоосонцор --- */
var PN = small ? 360 : 640, pp = new Float32Array(PN * 3), pc = new Float32Array(PN * 3), pa = new Float32Array(PN * 2), parts = [], pHead = 0, alive = 0;
for (i = 0; i < PN; i++) parts.push({ l: 0, m: 1, v: new T.Vector3(), g: 0, s: 0 });
var pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pp, 3)); pg.setAttribute('c', new T.BufferAttribute(pc, 3)); pg.setAttribute('a', new T.BufferAttribute(pa, 2));
var pMesh = new T.Points(pg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { px: px }, vertexShader: 'attribute vec3 c;attribute vec2 a;varying vec4 k;uniform float px;void main(){vec4 m=modelViewMatrix*vec4(position,1.);k=vec4(c,a.x);gl_PointSize=a.x>0.?px*a.y/-m.z:0.;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec4 k;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(mix(k.rgb,vec3(1.),smoothstep(.45,0.,d)*.6),k.a*smoothstep(1.,.35,d));}' })); pMesh.frustumCulled = false; scene.add(pMesh);
var tc = new T.Color();
function burst(p, n, cols, speed, grav, up, size) {
  if (still) return;
  for (var i = 0; i < n; i++) { var j = pHead; pHead = (pHead + 1) % PN; var q = parts[j], a = Math.random() * 6.283, z = Math.random() * 2 - 1, r = Math.sqrt(1 - z * z), v = speed * (.45 + .55 * Math.random());
    q.v.set(Math.cos(a) * r * v, z * v + (up || 0) * (.6 + .4 * Math.random()), Math.sin(a) * r * v); q.g = grav; q.l = q.m = .7 + Math.random() * .8; q.s = (size || .13) * (.6 + Math.random() * .7);
    pp[j * 3] = p.x; pp[j * 3 + 1] = p.y; pp[j * 3 + 2] = p.z; tc.set(cols[i % cols.length]).convertLinearToSRGB(); pc[j * 3] = tc.r; pc[j * 3 + 1] = tc.g; pc[j * 3 + 2] = tc.b; }
  alive = 1.6; pg.attributes.c.needsUpdate = true;
}
function stepParts(dt) {
  if (alive <= 0) return; alive -= dt; var dr = Math.exp(-1.5 * dt);
  for (var j = 0; j < PN; j++) { var q = parts[j]; if (q.l <= 0) { pa[j * 2] = 0; continue; } q.l -= dt; q.v.multiplyScalar(dr); q.v.y -= q.g * dt; pp[j * 3] += q.v.x * dt; pp[j * 3 + 1] += q.v.y * dt; pp[j * 3 + 2] += q.v.z * dt; if (pp[j * 3 + 1] < .04) { pp[j * 3 + 1] = .04; q.v.set(0, 0, 0); } pa[j * 2] = Math.max(0, Math.min(1, q.l / q.m * 1.8)); pa[j * 2 + 1] = q.s; }
  pg.attributes.position.needsUpdate = pg.attributes.a.needsUpdate = true;
}

/* --- камер --- */
var W, H, PR = Math.min(devicePixelRatio || 1, 1.75), view = { d: 17, sx: 0, sy: 0 }, ptr = { x: 0, y: 0, tx: 0, ty: 0 }, focus = 0, focusTo = 0;
var orbit = { yaw: 0, pitch: 0, vy: 0, vp: 0, drag: null };
function size() {
  W = innerWidth; H = innerHeight; renderer.setPixelRatio(PR); renderer.setSize(W, H, false); cam.aspect = W / H;
  var tan = Math.tan(18 * Math.PI / 180), port = W / H < 1;
  /* мод дэлгэцийн хэдэн хувийг эзлэхийг эндээс тохируулна */
  var frac = port ? (H < 700 ? .46 : .52) : .8, dH = 8.6 / (2 * tan * frac), dW = (port ? 7.9 : 0) / (2 * tan * cam.aspect);
  view.d = Math.max(dH, dW); view.sx = port ? -.065 : .2; view.sy = port ? .19 : .035; px.value = H * PR / (2 * tan); draw(0);
}
function damp(a, b, l, dt) { return still ? b : a + (b - a) * (1 - Math.exp(-l * dt)); }
var clock = 0, IN = 5.6, last = 0, jump = 9, jumpKind = 0, wob = 9, starT = 9, waveOn = false, blink = 2, fw = 0, dummy = new T.Object3D(), ax = new T.Vector3();
function ease(x) { x = Math.min(1, Math.max(0, x)); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
function ring(t, f, d) { return Math.sin(t * f) * Math.exp(-t * d); }

function animate(dt) {
  stepParts(dt);
  /* чимэглэл савлана */
  hang.forEach(function (h) { if (h.t > 2.2) return; h.t += dt; var end = h.t > 2.2, q = end ? 0 : ring(h.t, 11, 2) * .75, p = end ? 1 : 1 + ring(h.t, 15, 4.5) * .45;
    if (h.o) { h.o.rotation.set(q * .5, h.ry, q); h.o.scale.setScalar(h.s0 * p); }
    else { ax.set(-h.p.z, 0, h.p.x).normalize(); dummy.position.copy(h.p).addScaledVector(ax, q * .17); dummy.position.y += Math.abs(q) * .05; dummy.scale.setScalar(h.s * p); dummy.updateMatrix(); h.m.setMatrixAt(h.i, dummy.matrix); h.m.instanceMatrix.needsUpdate = true; } });
  /* бэлэг онгойно */
  gifts.forEach(function (b) { if (b.t > 3.4) return; b.t += dt; var t = b.t, done = t > 3.4, o = done ? 0 : t < 2.5 ? 1 - Math.exp(-5 * t) * Math.cos(9 * t) : Math.pow(1 - (t - 2.5) / .9, 2);
    b.top.position.y = b.h * .85 + o * .62; b.top.position.x = o * b.s * .34; b.top.rotation.z = -o * .62; b.g.scale.set(1 - ring(t, 16, 5) * .1, 1 + ring(t, 16, 5) * .16, 1 - ring(t, 16, 5) * .1);
    var k = done ? 0 : Math.min(1, t * 3) * Math.min(1, Math.max(0, (2.7 - t) * 3)); b.toy.scale.setScalar(k * (b.toy.geometry === tg ? .24 : .55) * b.s); b.toy.position.y = b.h * .8 + k * (.5 + .08 * Math.sin(t * 5)); b.toy.rotation.y = t * 3.2; b.gl.material.opacity = k * .8;
    if (done) { b.top.position.x = b.top.rotation.z = 0; b.top.position.y = b.h * .85; b.g.scale.setScalar(1); } });
  /* шүд */
  var y = Math.abs(Math.sin(clock * 1.7)) * .06, sq = Math.sin(clock * 3.4) * .012, spin = 0; 
  if (jump < 1.7) { jump += dt; var a = jump; if (a < .16) sq = -.17 * a / .16; else if (a < .86) { var u = (a - .16) / .7; y = 4 * u * (1 - u) * 1.25; sq = .09 * (1 - u); spin = ease(u) * 6.2832; } else { if (!jumpKind) { jumpKind = 1; burst(new T.Vector3(2.75, .1, 2), 26, [0xffffff, 0xd9ebfa], 1.7, 3, 1.1, .16); } sq = -.2 * Math.exp(-6 * (a - .86)) * Math.cos(15 * (a - .86)); y = 0; } }
  var ms = .88; mas.scale.set(ms * (1 - sq * .6), ms * (1 + sq), ms * (1 - sq * .6)); mas.position.y = 1.03 + y + sq * .95; mas.rotation.y = -.22 + ptr.x * .75 + orbit.yaw * .6 + spin; mas.rotation.z = Math.sin(clock * 1.7) * .035; mas.rotation.x = ptr.y * .12;
  arm.rotation.z = jump < 1.7 ? .35 + Math.sin(jump * 18) * .3 : Math.sin(clock * 3.4) * .13;
  blink -= dt; if (blink < 0) blink = 2.2 + Math.random() * 3; var bl = blink < .14 ? Math.abs(blink - .07) / .07 : 1; eyes.forEach(function (e) { e.scale.y = .12 + 1.08 * bl; });
  /* мод, гэрлийн давалгаа, од */
  if (wob < 3) { wob += dt; tree.rotation.z = ring(wob, 9, 1.7) * .022; tree.rotation.x = ring(wob, 7.5, 1.9) * .012; }
  if (waveOn) { WR.value += dt * 5.2; if (WR.value > 10) { waveOn = false; M0.value = M1.value; WR.value = 99; } }
  if (starT < 3) starT += dt; star.rotation.y = Math.sin(clock * .7) * .28 + (starT < 1.5 ? ease(starT / 1.5) * 12.566 : 0);
  letter.rotation.z = .1 + Math.sin(clock * 1.4) * .07; letter.rotation.y = .2 + Math.sin(clock * .9) * .12;
  if (fw > 0) { fw -= dt; if (Math.random() < dt * 2.6) burst(new T.Vector3((Math.random() - .5) * 13, 6.5 + Math.random() * 3, -3 - Math.random() * 4), 60, [[0xffd98a, 0xffffff], [0xff8fb5, 0xffe3ec], [0xe0457b, 0xffb3cc], [0x8fc4f2, 0xffffff]][Math.random() * 4 | 0], 4.6, 1.5, .5, .2); }
}
function draw(dt) {
  clock += dt; time.value = still ? 3 : clock; var k = still ? 1 : ease(clock / IN);
  lit.value = still ? 1 : Math.min(1, Math.max(0, (clock - 1.6) / 2.6)); ptr.x = damp(ptr.x, ptr.tx, 4, dt); ptr.y = damp(ptr.y, ptr.ty, 4, dt); focus = damp(focus, focusTo, 2.4, dt);
  if (!orbit.drag) { orbit.yaw += orbit.vy * dt; orbit.pitch += orbit.vp * dt; var f = Math.exp(-3 * dt); orbit.vy *= f; orbit.vp *= f; var home = focusTo ? 3 : .55; orbit.yaw = damp(orbit.yaw, 0, home, dt); orbit.pitch = damp(orbit.pitch, 0, home, dt); }
  orbit.yaw = Math.max(-.85, Math.min(.85, orbit.yaw)); orbit.pitch = Math.max(-.12, Math.min(.42, orbit.pitch));
  if (!still) animate(dt);
  var d = view.d + (1 - k) * 27 - focus * view.d * .08, yaw = orbit.yaw - ptr.x * .06 + (1 - k) * -.5 + (still ? 0 : Math.sin(clock * .22) * .025), pit = -.026 + orbit.pitch + ptr.y * .025 + (1 - k) * .07;
  cam.position.set(Math.sin(yaw) * Math.cos(pit) * d, Math.max(.6, 3.75 + Math.sin(pit) * d), Math.cos(yaw) * Math.cos(pit) * d); cam.lookAt(0, 3.75, 0);
  cam.setViewOffset(W, H, -view.sx * W * (.3 + .7 * k) * (1 - focus), -view.sy * H * (1 - focus * .5), W, H);
  var g = lit.value, fl = starT < 2 ? Math.exp(-2.2 * starT) : 0; halo.material.opacity = Math.min(1, .7 * g * (1 + .08 * Math.sin(clock * 2)) + fl * .5); halo.scale.setScalar(4.4 + fl * 4); rays.scale.setScalar(3.6 + fl * 5); rays.material.opacity = .75 * g; rays.material.rotation = still ? 0 : Math.sin(clock * .25) * .12 + fl * .8; amb.material.opacity = .2 * g; w1.intensity = 2.6 * (.25 + .75 * g) + fl * 1.5; w2.intensity = 1.5 * (.25 + .75 * g);
  lglow.material.opacity = .35 + .25 * Math.sin(clock * 2.6); lglow.scale.setScalar(1.7 + .25 * Math.sin(clock * 2.6));
  renderer.render(scene, cam);
}
/* удаан төхөөрөмж дээр нягтралыг бууруулж, хөдөлгөөнийг жигд байлгана */
var raf = 0, acc = 0, cnt = 0;
function loop(now) { raf = requestAnimationFrame(loop); var ms = now - last; last = now; if (ms < 250) { acc += ms; if (++cnt === 45) { if (acc / 45 > 21 && PR > .75) { PR = Math.max(.75, PR * .82); size(); } acc = cnt = 0; } } draw(Math.min(.05, ms / 1000 || 0)); }
function run() { cancelAnimationFrame(raf); if (!document.hidden && !still) { last = performance.now(); raf = requestAnimationFrame(loop); } }
document.addEventListener('visibilitychange', run); addEventListener('resize', size);
var cv = document.getElementById('gl');
cv.addEventListener('webglcontextlost', function () { cancelAnimationFrame(raf); document.body.classList.remove('gl'); });

/* --- дарах, чирэх --- */
gifts.forEach(function (b) { b.box = new T.Box3().setFromObject(b.g); }); hang.forEach(function (h) { if (h.o) h.s0 = h.o.scale.x; });
var mBox = new T.Box3(new T.Vector3(1.75, 0, 1.1), new T.Vector3(3.95, 2.95, 2.5)), ray = new T.Raycaster(), v2 = new T.Vector2(), hitP = new T.Vector3(), tmp = new T.Vector3(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
function proj(p) { tmp.copy(p).project(cam); return [(tmp.x + 1) / 2 * W, (1 - tmp.y) / 2 * H]; }
function pick(x, y) {
  v2.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(v2, cam); var R0 = ray.ray, best = null, bd = 1e9, q;
  if (R0.intersectBox(mBox, hitP)) { best = { k: 'tooth' }; bd = hitP.distanceTo(cam.position); }
  gifts.forEach(function (b) { if (R0.intersectBox(b.box, hitP)) { var d = hitP.distanceTo(cam.position); if (d < bd) { bd = d; best = { k: 'gift', b: b }; } } });
  if (best) return best;
  if (letter.visible) { q = proj(letter.position); if (Math.hypot(q[0] - x, q[1] - y) < 34) return { k: 'letter' }; }
  q = proj(star.position); if (Math.hypot(q[0] - x, q[1] - y) < 40) return { k: 'star' };
  var m = 22; hang.forEach(function (h) { if (h.p.x * cam.position.x + h.p.z * cam.position.z < 0) return; var q = proj(h.p), d = Math.hypot(q[0] - x, q[1] - y); if (d < m) { m = d; best = { k: 'ball', h: h }; } });
  if (best) return best;
  /* модны конус */
  var dir = R0.direction, t = -(R0.origin.x * dir.x + R0.origin.z * dir.z) / (dir.x * dir.x + dir.z * dir.z); R0.at(t, hitP); var hh = (hitP.y - .75) / (TH - .75);
  if (hh > 0 && hh < 1 && Math.hypot(hitP.x, hitP.z) < radius(hh, TR)) return { k: 'tree', p: hitP.clone().addScaledVector(dir, -radius(hh, TR)) };
  if (R0.intersectPlane(plane, hitP) && hitP.distanceTo(cam.position) < 45) return { k: 'snow', p: hitP.clone() };
  return null;
}
function tell(k, x, y) { dispatchEvent(new CustomEvent('scenetap', { detail: { k: k, x: x, y: y } })); }
Scene.tap = function (x, y) {
  var r = pick(x, y); if (!r) return; tell(r.k, x, y); if (still) return;
  if (r.k === 'tooth' && jump > .9) { jump = 0; jumpKind = 0; }
  if (r.k === 'gift' && r.b.t > 2.5) { r.b.t = 0; burst(r.b.g.position.clone().setY(r.b.h), 46, r.b.c, 2.3, 4.2, 3.4, .14); }
  if (r.k === 'star') { starT = 0; burst(star.position, 60, [0xffd21f, 0xfff3c0, 0xffa51f], 4.4, 2.2, .8, .17); }
  if (r.k === 'ball') { r.h.t = 0; burst(r.h.p, 14, [r.h.c, 0xffe9a0], 1.4, 1.6, .5, .09); }
  if (r.k === 'tree') { wob = 0; burst(r.p, 34, [0xffffff, 0xd9ebfa], 1.3, 2.6, .3, .11); if (!waveOn) { waveOn = true; M1.value = (M0.value + 1) % 3; WR.value = 0; WO.value.copy(r.p); } hang.forEach(function (h) { if (h.t > 1 && h.p.distanceTo(r.p) < 2) h.t = 0; }); }
  if (r.k === 'snow') burst(r.p.setY(.1), 30, [0xffffff, 0xcfe4f7], 1.5, 3.4, 2, .15);
};
addEventListener('pointermove', function (e) {
  if (e.pointerType === 'mouse') { ptr.tx = e.clientX / W - .5; ptr.ty = e.clientY / H - .5; }
  var g = orbit.drag; if (!g || e.pointerId !== g.id) { if (e.target === cv && e.pointerType === 'mouse') { var r = pick(e.clientX, e.clientY); cv.style.cursor = r && r.k !== 'snow' ? 'pointer' : 'grab'; } return; }
  var dx = e.clientX - g.x, dy = e.clientY - g.y, dt = Math.max(8, e.timeStamp - g.t) / 1000; g.x = e.clientX; g.y = e.clientY; g.t = e.timeStamp; g.m += Math.abs(dx) + Math.abs(dy); if (g.m < 7) return; cv.style.cursor = 'grabbing';
  var ky = -dx * 2.6 / Math.max(W, 600), kp = dy * 1.1 / H; orbit.yaw += ky; orbit.pitch += kp; orbit.vy = orbit.vy * .6 + ky / dt * .4; orbit.vp = orbit.vp * .6 + kp / dt * .4; if (still) draw(0);
});
cv.addEventListener('pointerdown', function (e) { if (orbit.drag || !e.isPrimary) return; orbit.vy = orbit.vp = 0; orbit.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, m: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
function drop(e) { var g = orbit.drag; if (!g || e.pointerId !== g.id) return; orbit.drag = null; cv.style.cursor = 'grab'; if (e.type === 'pointerup') { if (g.m < 7) Scene.tap(e.clientX, e.clientY); else { if (e.timeStamp - g.t > 90) orbit.vy = orbit.vp = 0; tell('drag', e.clientX, e.clientY); } } }
cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);

Scene.letterRect = function () { cam.updateMatrixWorld(); var v = letter.getWorldPosition(new T.Vector3()), d = v.distanceTo(cam.position), q = proj(v); return { x: q[0], y: q[1], w: .62 / (2 * Math.tan(18 * Math.PI / 180) * d) * H }; };
Scene.head = function () { var q = proj(new T.Vector3(2.75, 2.9 + (mas.position.y - 1.03), 1.75)); return { x: q[0], y: q[1] }; };
Scene.takeLetter = function (gone) { if (gone && letter.visible) burst(letter.position, 30, [0xffd21f, 0xffffff], 2, 1.5, .6, .12); letter.visible = lglow.visible = !gone; if (still) draw(0); };
Scene.center = function (v) { focusTo = v ? 1 : 0; if (still) draw(0); };
Scene.skip = function () { clock = Math.max(clock, IN); };
Scene.party = function () { fw = 6; starT = 0; jump = 0; jumpKind = 0; };
size(); Scene.ok = true; document.body.classList.add('gl'); run(); dispatchEvent(new Event('scene'));
})();
