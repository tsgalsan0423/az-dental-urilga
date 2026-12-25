/* Supabase-тэй ярих цорын ганц хэсэг: функц дуудах, админы нэвтрэлт. */
(function () {
'use strict';
var U = window.URILGA || {}, base = String(U.url || '').replace(/\/+$/, ''), SKEY = 'az-dental-urilga-admin', renewing = null;
function fail(message, status) { var e = new Error(message); e.status = status; return e; }
async function post(path, body, token) {
  var r, j, h = { 'Content-Type': 'application/json', apikey: U.key };
  if (token) h.Authorization = 'Bearer ' + token;
  try { r = await fetch(base + path, { method: 'POST', headers: h, body: JSON.stringify(body || {}) }); j = await r.json().catch(function () { return null; }); }
  catch (e) { throw fail('Интернэт эсвэл мэдээллийн сантай холбогдож чадсангүй.', 0); }
  if (r.ok) return j;
  /* PT… кодтой алдааг манай SQL функц монголоор бичдэг */
  throw fail(j && /^PT\d+$/.test(j.code || '') ? j.message : '', r.status);
}
function session(v) {
  try { if (v === undefined) return JSON.parse(sessionStorage.getItem(SKEY)); if (v) sessionStorage.setItem(SKEY, JSON.stringify(v)); else sessionStorage.removeItem(SKEY); } catch (e) { return null; }
}
function keep(t) { var s = { a: t.access_token, r: t.refresh_token, until: Date.now() + (t.expires_in - 60) * 1000 }; session(s); return s; }
function renew(s) {
  return renewing = renewing || post('/auth/v1/token?grant_type=refresh_token', { refresh_token: s.r }).then(keep, function (e) { if (e.status >= 400 && e.status < 500 && e.status !== 429) { session(null); throw fail('Нэвтэрнэ үү.', 401); } throw e; }).finally(function () { renewing = null; });
}
window.Api = {
  ready: !!(base && U.key),
  call: function (fn, args) { return post('/rest/v1/rpc/' + fn, args); },
  admin: async function (fn, args) {
    var s = session(); if (!s) throw fail('Нэвтэрнэ үү.', 401);
    if (Date.now() > s.until) s = await renew(s);
    try { return await post('/rest/v1/rpc/' + fn, args, s.a); }
    catch (e) { if (e.status === 401) session(null); throw e.message ? e : fail('Алдаа гарлаа. Дахин оролдоно уу.', e.status); }
  },
  login: async function (email, password) {
    try { keep(await post('/auth/v1/token?grant_type=password', { email: email, password: password })); }
    catch (e) { throw e.message ? e : fail(e.status === 429 ? 'Олон удаа оролдсон байна. Түр хүлээгээрэй.' : e.status === 400 ? 'Имэйл эсвэл нууц үг буруу байна.' : 'Нэвтэрч чадсангүй. Дахин оролдоно уу.', e.status); }
  },
  logout: async function () { var s = session(); session(null); if (s) await post('/auth/v1/logout?scope=local', {}, s.a).catch(function () {}); }
};
})();
