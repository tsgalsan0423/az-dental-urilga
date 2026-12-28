/* index.html-ээс хүн бүрийн хуудсыг (жишээ нь achitbileg.html) үүсгэнэ. index.html, guests.js өөрчлөх бүрд: node build.js */
var fs = require('fs'), path = require('path'), html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
function put(s, a, b) { if (!s.includes(a)) throw new Error('index.html дотор олдсонгүй: ' + a); return s.replace(a, function () { return b; }); }
require('./guests.js').Guests.forEach(function (g) {
  var s = put(html, '<html lang="mn">', '<html lang="mn" data-guest="' + g[1] + '">');
  s = put(s, 'property="og:title" content="', 'property="og:title" content="' + g[1] + ' танд: ');
  s = put(s, 'az-dental-urilga/">', 'az-dental-urilga/' + g[0] + '">');
  fs.writeFileSync(path.join(__dirname, g[0] + '.html'), s);
});
