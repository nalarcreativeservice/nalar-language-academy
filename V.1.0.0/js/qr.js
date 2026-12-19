/* Disalin otomatis dari src/logika/qr.js — jangan diedit di sini. */
/* =====================================================================
 * Logika_QR — pembuat QR Code mandiri (mode byte, koreksi galat M,
 * versi 1–10). Tanpa pustaka luar. Dipakai kwitansi di browser (SVG)
 * dan PDF di server (tabel HTML).
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) ? CC : {};
CC.QR = (function () {
  var ECC = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BLK = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
  function rawModul(v) { var r = (16 * v + 128) * v + 64; if (v >= 2) { var n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; }
  function dataCw(v) { return Math.floor(rawModul(v) / 8) - ECC[v] * BLK[v]; }
  function kali(x, y) { var z = 0; for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z & 0xFF; }
  function pembagi(d) { var r = []; for (var i = 0; i < d - 1; i++) r.push(0); r.push(1); var root = 1; for (var i2 = 0; i2 < d; i2++) { for (var j = 0; j < r.length; j++) { r[j] = kali(r[j], root); if (j + 1 < r.length) r[j] ^= r[j + 1]; } root = kali(root, 2); } return r; }
  function sisa(data, div) { var r = div.map(function () { return 0; }); data.forEach(function (b) { var f = b ^ r.shift(); r.push(0); div.forEach(function (c, i) { r[i] ^= kali(c, f); }); }); return r; }
  function utf8(s) { var out = [], t = unescape(encodeURIComponent(String(s))); for (var i = 0; i < t.length; i++) out.push(t.charCodeAt(i)); return out; }
  function posAlign(v) { if (v === 1) return []; var n = Math.floor(v / 7) + 2, step = Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, r = [6]; for (var pos = v * 4 + 10; r.length < n; pos -= step) r.splice(1, 0, pos); return r; }
  function buat(teks) {
    var bytes = utf8(teks), v = 1;
    for (; v <= 10; v++) { var cc = v < 10 ? 8 : 16; if (4 + cc + bytes.length * 8 <= dataCw(v) * 8) break; }
    if (v > 10) throw new Error('Teks terlalu panjang untuk QR');
    var bb = [], add = function (val, len) { for (var i = len - 1; i >= 0; i--) bb.push((val >>> i) & 1); };
    add(4, 4); add(bytes.length, v < 10 ? 8 : 16); bytes.forEach(function (b) { add(b, 8); });
    var cap = dataCw(v) * 8; add(0, Math.min(4, cap - bb.length)); add(0, (8 - bb.length % 8) % 8);
    for (var pad = 0xEC; bb.length < cap; pad ^= 0xEC ^ 0x11) add(pad, 8);
    var data = []; for (var i = 0; i < bb.length; i += 8) { var x = 0; for (var k = 0; k < 8; k++) x = (x << 1) | bb[i + k]; data.push(x); }
    /* ECC + interleave */
    var nb = BLK[v], el = ECC[v], raw = Math.floor(rawModul(v) / 8), nShort = nb - raw % nb, lenShort = Math.floor(raw / nb), blocks = [], div = pembagi(el);
    for (var b = 0, kk = 0; b < nb; b++) { var dat = data.slice(kk, kk + lenShort - el + (b < nShort ? 0 : 1)); kk += dat.length; var ec = sisa(dat, div); if (b < nShort) dat.push(0); blocks.push(dat.concat(ec)); }
    var cw = []; for (var ii = 0; ii < blocks[0].length; ii++) blocks.forEach(function (bl, j) { if (ii !== lenShort - el || j >= nShort) cw.push(bl[ii]); });
    /* matriks */
    var n = v * 4 + 17, m = [], fn = [];
    for (var y = 0; y < n; y++) { m.push(new Array(n).fill(false)); fn.push(new Array(n).fill(false)); }
    var set = function (x, y, d) { m[y][x] = d; fn[y][x] = true; };
    for (var t = 0; t < n; t++) { set(6, t, t % 2 === 0); set(t, 6, t % 2 === 0); }
    [[3, 3], [n - 4, 3], [3, n - 4]].forEach(function (c) { for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) { var xx = c[0] + dx, yy = c[1] + dy, d = Math.max(Math.abs(dx), Math.abs(dy)); if (xx >= 0 && xx < n && yy >= 0 && yy < n) set(xx, yy, d !== 2 && d !== 4); } });
    var ap = posAlign(v), na = ap.length;
    for (var a = 0; a < na; a++) for (var c2 = 0; c2 < na; c2++) { if ((a === 0 && c2 === 0) || (a === 0 && c2 === na - 1) || (a === na - 1 && c2 === 0)) continue; for (var dy2 = -2; dy2 <= 2; dy2++) for (var dx2 = -2; dx2 <= 2; dx2++) set(ap[a] + dx2, ap[c2] + dy2, Math.max(Math.abs(dx2), Math.abs(dy2)) !== 1); }
    var format = function (mask) {
      var d = (0 << 3) | mask, r = d; for (var i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      var bits = ((d << 10) | r) ^ 0x5412, g = function (i) { return ((bits >>> i) & 1) !== 0; };
      for (var i1 = 0; i1 <= 5; i1++) set(8, i1, g(i1)); set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8));
      for (var i2 = 9; i2 < 15; i2++) set(14 - i2, 8, g(i2));
      for (var i3 = 0; i3 < 8; i3++) set(n - 1 - i3, 8, g(i3));
      for (var i4 = 8; i4 < 15; i4++) set(8, n - 15 + i4, g(i4));
      set(8, n - 8, true);
    };
    format(0);
    if (v >= 7) { var rv = v; for (var q = 0; q < 12; q++) rv = (rv << 1) ^ ((rv >>> 11) * 0x1F25); var vb = (v << 12) | rv; for (var q2 = 0; q2 < 18; q2++) { var bit = ((vb >>> q2) & 1) !== 0, aa = n - 11 + q2 % 3, bbp = Math.floor(q2 / 3); set(aa, bbp, bit); set(bbp, aa, bit); } }
    var idx = 0;
    for (var right = n - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < n; vert++) for (var jx = 0; jx < 2; jx++) {
        var x2 = right - jx, up = ((right + 1) & 2) === 0, y2 = up ? n - 1 - vert : vert;
        if (!fn[y2][x2] && idx < cw.length * 8) { m[y2][x2] = ((cw[idx >>> 3] >>> (7 - (idx & 7))) & 1) !== 0; idx++; }
      }
    }
    var masker = [function (x, y) { return (x + y) % 2 === 0; }, function (x, y) { return y % 2 === 0; }, function (x) { return x % 3 === 0; }, function (x, y) { return (x + y) % 3 === 0; }, function (x, y) { return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; }, function (x, y) { return x * y % 2 + x * y % 3 === 0; }, function (x, y) { return (x * y % 2 + x * y % 3) % 2 === 0; }, function (x, y) { return ((x + y) % 2 + x * y % 3) % 2 === 0; }];
    function terapkan(k) { for (var yy = 0; yy < n; yy++) for (var xx = 0; xx < n; xx++) if (!fn[yy][xx] && masker[k](xx, yy)) m[yy][xx] = !m[yy][xx]; }
    function penalti() {
      var p = 0, gelap = 0;
      for (var yy = 0; yy < n; yy++) { var run = 1; for (var xx = 0; xx < n; xx++) { if (m[yy][xx]) gelap++; if (xx > 0) { if (m[yy][xx] === m[yy][xx - 1]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } } }
      for (var x3 = 0; x3 < n; x3++) { var r2 = 1; for (var y3 = 1; y3 < n; y3++) { if (m[y3][x3] === m[y3 - 1][x3]) { r2++; if (r2 === 5) p += 3; else if (r2 > 5) p++; } else r2 = 1; } }
      for (var y4 = 0; y4 < n - 1; y4++) for (var x4 = 0; x4 < n - 1; x4++) { var cc2 = m[y4][x4]; if (cc2 === m[y4][x4 + 1] && cc2 === m[y4 + 1][x4] && cc2 === m[y4 + 1][x4 + 1]) p += 3; }
      var total = n * n; p += Math.floor(Math.abs(gelap * 20 - total * 10) / total) * 10;
      return p;
    }
    var terbaik = 0, minP = Infinity;
    for (var mk = 0; mk < 8; mk++) { terapkan(mk); format(mk); var pn = penalti(); if (pn < minP) { minP = pn; terbaik = mk; } terapkan(mk); }
    terapkan(terbaik); format(terbaik);
    return m;
  }
  function svg(teks, ukuran, warna) {
    var m = buat(teks), n = m.length, q = 4, d = '';
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (m[y][x]) d += 'M' + (x + q) + ',' + (y + q) + 'h1v1h-1z';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (n + 2 * q) + ' ' + (n + 2 * q) + '" width="' + (ukuran || 140) + '" height="' + (ukuran || 140) + '" shape-rendering="crispEdges" role="img" aria-label="QR verifikasi"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="' + (warna || '#1C1C28') + '"/></svg>';
  }
  function tabel(teks, px) {
    var m = buat(teks), n = m.length, s = '<table cellspacing="0" cellpadding="0" style="border-collapse:collapse;border:' + (px * 4) + 'px solid #fff">';
    for (var y = 0; y < n; y++) { s += '<tr>'; for (var x = 0; x < n; x++) s += '<td style="width:' + px + 'px;height:' + px + 'px;padding:0;background:' + (m[y][x] ? '#000' : '#fff') + '"></td>'; s += '</tr>'; }
    return s + '</table>';
  }
  return { buat: buat, svg: svg, tabel: tabel };
})();
