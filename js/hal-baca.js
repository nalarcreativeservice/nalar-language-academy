/* =====================================================================
 * hal-baca.js — Latihan Baca v1.9.9 (Kana Studio, #/kana?m=baca)
 * Tiga tingkat: 1 kalimat → 3 kalimat → 1 paragraf. Tiap tingkat:
 *   a. Jepang → romaji   b. romaji → kana   s. rekam suara
 * Semuanya berjalan di browser: tanpa AI, tanpa panggilan server, dan rekaman
 * tidak pernah dikirim. Kemajuan disimpan di perangkat per akun (localStorage),
 * seperti centang dan "Sudah hafal". Teks: data/baca_kana.json (alat/baca_kana.py).
 * Dimuat setelah hal-kana.js (memakai ketukKana, kanaKeHira, BarisKuasai, kepalaSesi).
 * ===================================================================== */
var BACA_V = '1.9.8'; /* versi data/baca_kana.json */

/* ---------- Mesin huruf: romaji, pemeriksa, dan cara ketik (murni, tanpa DOM) */
var BacaMesin = (function () {
  var R = {}, ALT = {}, KETIK = {};
  ('あ a い i う u え e お o か ka き ki く ku け ke こ ko さ sa し shi す su せ se そ so た ta ち chi つ tsu て te と to な na に ni ぬ nu ね ne の no ' +
    'は ha ひ hi ふ fu へ he ほ ho ま ma み mi む mu め me も mo や ya ゆ yu よ yo ら ra り ri る ru れ re ろ ro わ wa を o ん n ' +
    'が ga ぎ gi ぐ gu げ ge ご go ざ za じ ji ず zu ぜ ze ぞ zo だ da ぢ ji づ zu で de ど do ば ba び bi ぶ bu べ be ぼ bo ぱ pa ぴ pi ぷ pu ぺ pe ぽ po ' +
    'ふぁ fa ふぃ fi ふぇ fe ふぉ fo てぃ ti でぃ di うぃ wi うぇ we うぉ wo しぇ she じぇ je ちぇ che').split(' ').forEach(function (x, i, a) { if (i % 2) R[a[i - 1]] = x; });
  ('き ky ぎ gy し sh じ j ち ch に ny ひ hy び by ぴ py み my り ry').split(' ').forEach(function (x, i, a) { if (i % 2) { R[a[i - 1] + 'ゃ'] = x + 'a'; R[a[i - 1] + 'ゅ'] = x + 'u'; R[a[i - 1] + 'ょ'] = x + 'o'; } });
  ALT = { 'し': ['si'], 'ち': ['ti'], 'つ': ['tu'], 'ふ': ['hu'], 'じ': ['zi'], 'を': ['wo'], 'しゃ': ['sya'], 'しゅ': ['syu'], 'しょ': ['syo'], 'じゃ': ['jya', 'zya'], 'じゅ': ['jyu', 'zyu'], 'じょ': ['jyo', 'zyo'], 'ちゃ': ['tya', 'cya'], 'ちゅ': ['tyu', 'cyu'], 'ちょ': ['tyo', 'cyo'] };
  Object.keys(R).forEach(function (h) { if (h === 'を' || h === 'ん' || h === 'ぢ' || h === 'づ') return; if (!KETIK[R[h]]) KETIK[R[h]] = h; (ALT[h] || []).forEach(function (v) { KETIK[v] = h; }); });
  KETIK.wo = 'を'; KETIK.di = 'ぢ'; KETIK.du = 'づ'; KETIK.ti = 'ち';
  ('tu っ tsu っ ya ゃ yu ゅ yo ょ').split(' ').forEach(function (x, i, a) { if (i % 2) { KETIK['x' + a[i - 1]] = x; KETIK['l' + a[i - 1]] = x; } });
  var AWALAN = {}; Object.keys(KETIK).forEach(function (k) { for (var i = 1; i < k.length; i++) AWALAN[k.slice(0, i)] = 1; });
  var TANDA = /[。、．，.,?!？！「」・\s]/g, PARTIKEL = { 'は': 'wa', 'へ': 'e', 'を': 'o' };
  var katakana = function (s) { return String(s).replace(/[\u3041-\u3096]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) + 0x60); }); };
  var bersih = function (k) { return String(k).replace(/\+/g, ''); };

  /* potongan "わたし+は" → satuan bunyi [{h, r, v, ke, partikel}] */
  function satuan(k, ke) {
    var out = [];
    String(k).replace(TANDA, '').split('+').forEach(function (ps, ip) {
      var lalu = null;
      ketukKana(ps).forEach(function (x) {
        var hi = kanaKeHira(x), u = { h: x, hi: hi, ke: ke || 0, ps: ip, partikel: ps.length === 1 && ip > 0 && !!PARTIKEL[hi] };
        u.r = u.partikel ? PARTIKEL[hi] : hi === 'っ' || hi === 'ー' ? '' : R[hi] || '';
        u.panjang = !!lalu && (hi === 'ー' || (hi === 'う' && /[ou]$/.test(lalu.v)) || (hi === 'い' && /[ei]$/.test(lalu.v)) || (hi === lalu.v2));
        u.v = hi === 'ー' ? (lalu ? lalu.v : '') : (u.r.match(/[aiueo]$/) || [''])[0]; u.v2 = { a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お' }[u.v] || '-'; u.vl = lalu ? lalu.v : '';
        out.push(u); lalu = u;
      });
    });
    return out;
  }
  /* romaji untuk ditampilkan. besar = true: kata katakana ditulis HURUF BESAR (arah romaji → kana) */
  function romajiKata(k, besar) {
    var us = satuan(k), t = '', ps = 0;
    us.forEach(function (u, i) {
      var n = us[i + 1], x = u.r;
      if (u.ps !== ps) { t += ' '; ps = u.ps; }
      if (u.hi === 'っ') x = n ? (/^ch/.test(n.r) ? 't' : n.r.charAt(0)) : '';
      else if (u.hi === 'ー') x = '-';
      else if (u.hi === 'ん' && n && n.ps === u.ps && /^[aiueoy]/.test(n.r)) x = "n'";
      t += besar && /[\u30A1-\u30FA]/.test(u.h) ? x.toUpperCase() : x;
    });
    return t;
  }
  function romajiKalimat(ks, besar) { return ks.map(function (k) { return romajiKata(k, besar) + (/、$/.test(k) ? ',' : ''); }).join(' '); }

  function rapikanRomaji(s) {
    s = String(s || ''); if (s.normalize) s = s.normalize('NFKC');
    if (/[\u3040-\u309F\u30A1-\u30FA\u3400-\u9FFF]/.test(s)) return { jepang: true, t: '' };
    s = s.toLowerCase(); if (s.normalize) s = s.normalize('NFD').replace(/[\u0302\u0304]/g, ':').replace(/[\u0300-\u036f]/g, '');
    return { t: s.replace(/[ー－―—–]/g, '-').replace(/[^a-z:\-]/g, '') };
  }
  /* pilihan ejaan satu satuan: [teks, petunjuk] — petunjuk kosong = benar */
  function ejaan(us, i) {
    var u = us[i], n = us[i + 1], out = [];
    if (u.hi === 'っ') {
      if (n && n.r) { [n.r].concat(ALT[n.hi] || []).forEach(function (v) { out.push([v.charAt(0), '']); if (/^ch/.test(v)) out.push(['t', '']); }); }
      return out.concat([['xtu', ''], ['ltu', ''], ['xtsu', ''], ['', 'tsu'], ['tsu', 'tsu'], ['tu', 'tsu']]);
    }
    if (u.partikel) return u.hi === 'を' ? [['o', ''], ['wo', '']] : [[u.r, ''], [R[u.hi], 'partikel']];
    if (u.hi === 'ん') { out = [['n', ''], ['nn', '']]; if (n && /^[bpm]/.test(n.r)) out.push(['m', '']); return out; }
    if (u.hi === 'ー') { var v = u.vl; out = [[v, ''], [':', ''], ['-', ''], ['', 'panjang']]; if (v === 'o') out.push(['u', '']); if (v === 'e') out.push(['i', '']); return out; }
    out = [u.r].concat(ALT[u.hi] || []).map(function (v) { return [v, '']; });
    if (u.panjang) { out.push([':', ''], ['-', ''], ['', 'panjang']); if (u.hi === 'う' && u.vl === 'o') out.push(['o', '']); if (u.hi === 'お') out.push(['u', '']); if (u.hi === 'い' && u.vl === 'e') out.push(['e', '']); if (u.hi === 'え') out.push(['i', '']); }
    return out;
  }
  /* Cocokkan ketikan dengan seluruh kalimat (jarak sunting), lalu nilai per kata.
   * → { jepang } atau { kata: [{ ok, tulis, petunjuk: [], salah: [{h, r, tulis}] }] } · tulis = persis ketikan siswa */
  function periksaRomaji(ks, teks) {
    var s = rapikanRomaji(teks); if (s.jepang) return { jepang: true }; s = s.t;
    /* peta huruf rapi → huruf asli, supaya jawaban siswa bisa ditampilkan seperti yang diketik (spasi, tō, huruf besar) */
    var asli = Array.from(String(teks || '')), peta = [], rapi = ''; asli.forEach(function (c, ia) { var x = rapikanRomaji(c).t; rapi += x; for (var z = 0; z < x.length; z++) peta.push(ia); });
    var mentah = function (a, b) { return a >= b ? '' : rapi === s ? asli.slice(peta[a], peta[b - 1] + 1).join('').trim() : s.slice(a, b); };
    var us = []; ks.forEach(function (k, i) { us = us.concat(satuan(k, i)); });
    var n = us.length, m = s.length, C = [], P = [], i, j;
    for (i = 0; i <= n; i++) { C.push([]); P.push([]); for (j = 0; j <= m; j++) { C[i].push(1e9); P[i].push(null); } }
    C[0][0] = 0;
    var ke = function (a, b, c, d, hr, jn) { var x = C[a][b] + hr; if (x < C[c][d] - 1e-9) { C[c][d] = x; P[c][d] = [a, b, jn]; } };
    for (i = 0; i <= n; i++) {
      var ej = i < n ? ejaan(us, i) : null;
      for (j = 0; j <= m; j++) {
        if (C[i][j] >= 1e9) continue;
        if (j < m) ke(i, j, i, j + 1, s.charAt(j) === '-' ? .01 : .7, s.charAt(j) === '-' ? 'abai' : 'lebih');
        if (i === n) continue;
        for (var e = 0; e < ej.length; e++) if (s.substr(j, ej[e][0].length) === ej[e][0]) ke(i, j, i + 1, j + ej[e][0].length, ej[e][1] ? .5 : 0, ej[e][1]);
        for (var g = 1; g <= 4 && j + g <= m; g++) ke(i, j, i + 1, j + g, 1 + .1 * Math.abs(g - Math.max(1, us[i].r.length)), 'salah');
        ke(i, j, i + 1, j, 1.1, 'kurang');
      }
    }
    var kata = ks.map(function () { return { ok: true, tulis: '', petunjuk: [], salah: [], a: -1, b: -1 }; });
    i = n; j = m;
    while (i || j) {
      var p = P[i][j], u = us[p[0] === i ? Math.max(0, i - 1) : p[0]], kt = kata[u.ke], ptg = mentah(p[1], j);
      if (j > p[1]) { if (kt.b < 0) kt.b = j; kt.a = p[1]; }
      if (p[2] && p[2] !== 'abai') { kt.ok = false; if (kt.petunjuk.indexOf(p[2]) < 0) kt.petunjuk.push(p[2]); if (p[0] !== i) kt.salah.unshift({ h: u.h, r: u.r, tulis: ptg, jenis: p[2] }); }
      i = p[0]; j = p[1];
    }
    kata.forEach(function (x) { if (x.b >= 0) x.tulis = mentah(x.a, x.b).replace(/\s+/g, ' ').replace(/^[\s,.]+|[\s,.]+$/g, ''); });
    return { kata: kata };
  }

  var KECIL = { 'っ': 'つ', 'ゃ': 'や', 'ゅ': 'ゆ', 'ょ': 'よ', 'ぁ': 'あ', 'ぃ': 'い', 'ぅ': 'う', 'ぇ': 'え', 'ぉ': 'お' };
  var samaLambang = function (a, b) { return a === b || (/[へヘ]/.test(a) && /[へヘ]/.test(b)) || (/[べベ]/.test(a) && /[べベ]/.test(b)) || (/[ぺペ]/.test(a) && /[ぺペ]/.test(b)); };
  function rapikanKana(s) { s = String(s || ''); if (s.normalize) s = s.normalize('NFKC'); return s.replace(/[-－―—–−‐]/g, 'ー').replace(TANDA, ''); }
  function bedaKana(h, x) { /* h = seharusnya, x = ditulis */
    var a = kanaKeHira(h.c), b = kanaKeHira(x);
    if (h.partikel && ((a === 'は' && b === 'わ') || (a === 'へ' && b === 'え') || (a === 'を' && b === 'お'))) return 'partikel';
    if ((a === 'わ' && b === 'は') || (a === 'え' && b === 'へ') || (a === 'お' && b === 'を')) return 'bukan-partikel';
    if (a === b) return 'skrip';
    if ((KECIL[a] || a) === (KECIL[b] || b)) return 'kecil';
    if (a.normalize && a.normalize('NFD').charAt(0) === b.normalize('NFD').charAt(0)) return 'tenten';
    return 'salah';
  }
  /* huruf: [{i: nomor huruf di ketikan, ok}] urut huruf kalimat — dipakai mencatat kelancaran huruf */
  function periksaKana(ks, teks) {
    var s = rapikanKana(teks); if (/[\u3400-\u9FFF]/.test(s)) return { kanji: true };
    var hs = []; ks.forEach(function (k, i) { String(k).replace(TANDA, '').split('+').forEach(function (ps, ip) { ps.split('').forEach(function (c) { hs.push({ c: c, ke: i, partikel: ip > 0 && ps.length === 1 && !!PARTIKEL[c] }); }); }); });
    var n = hs.length, m = s.length, C = [], P = [], i, j;
    for (i = 0; i <= n; i++) { C.push([]); P.push([]); for (j = 0; j <= m; j++) { C[i].push(1e9); P[i].push(null); } }
    C[0][0] = 0;
    var ke = function (a, b, c, d, hr, jn) { var x = C[a][b] + hr; if (x < C[c][d] - 1e-9) { C[c][d] = x; P[c][d] = [a, b, jn]; } };
    for (i = 0; i <= n; i++) for (j = 0; j <= m; j++) {
      if (i < n && j < m) { var sama = samaLambang(hs[i].c, s.charAt(j)), bd = sama ? '' : bedaKana(hs[i], s.charAt(j)); ke(i, j, i + 1, j + 1, sama ? 0 : bd === 'salah' ? 1 : .6, bd); }
      if (i < n) ke(i, j, i + 1, j, 1.05, 'kurang');
      if (j < m) ke(i, j, i, j + 1, .9, 'lebih');
    }
    var kata = ks.map(function () { return { ok: true, tulis: '', petunjuk: [], salah: [] }; }), huruf = [];
    i = n; j = m;
    while (i || j) {
      var p = P[i][j], x = hs[p[0] === i ? Math.max(0, i - 1) : p[0]], kt = kata[x.ke], ptg = s.slice(p[1], j);
      kt.tulis = ptg + kt.tulis;
      if (p[0] !== i) huruf.unshift({ c: x.c, i: ptg ? p[1] : -1, ok: !p[2] });
      if (p[2]) { kt.ok = false; if (kt.petunjuk.indexOf(p[2]) < 0) kt.petunjuk.push(p[2]); if (p[0] !== i) kt.salah.unshift({ h: x.c, tulis: ptg, jenis: p[2], partikel: x.partikel }); }
      i = p[0]; j = p[1];
    }
    return { kata: kata, huruf: huruf };
  }

  /* Cara ketik laptop: terima satu huruf Latin, kembalikan { buf, keluar: [{c, r}] }.
   * nn = satu ん, kecuali langsung diikuti vokal (konna → こんな). HURUF BESAR = katakana. */
  function ketik(buf, c) {
    var keluar = [], besar = /[A-Z]/.test(c), taruh = function (k, r) { keluar.push({ c: besar ? katakana(k) : k, r: r || '' }); }, tanda = buf.charAt(0) === '~';
    if (tanda) buf = buf.slice(1); /* "~n" = ん sudah ditulis, menunggu apakah n ini milik huruf berikutnya */
    if (c === '-') { if (buf.toLowerCase() === 'n' && !tanda) keluar.push({ c: /N/.test(buf) ? 'ン' : 'ん', r: 'n' }); keluar.push({ c: 'ー', r: '-' }); return { buf: '', keluar: keluar }; }
    if (c === "'" || c === ' ') { if (buf.toLowerCase() === 'n' && !tanda) keluar.push({ c: /N/.test(buf) ? 'ン' : 'ん', r: 'n' }); return { buf: '', keluar: keluar }; }
    if (!/[a-z]/i.test(c)) return { buf: (tanda ? '~' : '') + buf, keluar: keluar };
    buf += c; var b = buf.toLowerCase();
    if (b.charAt(0) === 'n' && b.length === 2 && !/[aiueoy]/.test(b.charAt(1))) {
      if (b === 'nn' && !tanda) { taruh('ん', 'n'); return { buf: '~' + c, keluar: keluar }; }
      if (!tanda) keluar.push({ c: /N/.test(buf.charAt(0)) ? 'ン' : 'ん', r: 'n' });
      buf = c; b = c.toLowerCase(); tanda = false;
    }
    if (b.length === 2 && !/[aiueon]/.test(b.charAt(0)) && (b.charAt(0) === b.charAt(1) || b === 'tc')) { taruh('っ', ''); buf = c; b = c.toLowerCase(); }
    if (KETIK[b]) { taruh(KETIK[b], b); return { buf: '', keluar: keluar }; }
    if (AWALAN[b]) return { buf: (tanda ? '~' : '') + buf, keluar: keluar };
    if (!AWALAN[c.toLowerCase()] && !KETIK[c.toLowerCase()]) return { buf: (tanda ? '~' : '') + buf.slice(0, -1), keluar: keluar, buang: true }; /* huruf yang tidak dipakai romaji (q, v, …): abaikan */
    return { buf: AWALAN[c.toLowerCase()] ? c : '', keluar: keluar.concat(KETIK[c.toLowerCase()] ? [{ c: besar ? katakana(KETIK[c.toLowerCase()]) : KETIK[c.toLowerCase()], r: c.toLowerCase() }] : []), buang: true };
  }
  return { satuan: satuan, romajiKata: romajiKata, romajiKalimat: romajiKalimat, periksaRomaji: periksaRomaji, periksaKana: periksaKana, ketik: ketik, katakana: katakana, bersih: bersih, R: R };
})();

/* ---------- Data dan kemajuan */
var BacaData = null, janjiBaca = null;
function muatBaca() {
  if (BacaData) return Promise.resolve(BacaData);
  if (!janjiBaca) janjiBaca = fetch('./data/baca_kana.json?v=' + BACA_V).then(function (r) { if (!r.ok) throw new Error('Teks Latihan Baca tidak dapat dimuat (HTTP ' + r.status + ').'); return r.json(); }).then(function (d) { BacaData = d; return d; }, function (e) { janjiBaca = null; throw e; });
  return janjiBaca;
}
/* t: {1:{a,b,s}} jumlah set lulus per arah (maks. 3), s = rekam suara selesai (1) atau dilewati (2)
 * pakai/salah: id teks per arah · huruf: benar beruntun per huruf · cara: cara mengetik kana */
var BacaMaju = {
  ingat: null,
  kunci: function () { return 'nalar_baca_' + ((window.Sesi && Sesi.uid) || 'tamu'); },
  isi: function () {
    var k = this.kunci(); if (this.ingat && this.ingat.k === k) return this.ingat.d;
    var d = {}; try { d = JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { }
    d.t = d.t || {}; d.pakai = d.pakai || { a: {}, b: {} }; d.salah = d.salah || { a: {}, b: {} }; d.huruf = d.huruf || {}; this.ingat = { k: k, d: d }; return d;
  },
  simpan: function () { try { localStorage.setItem(this.kunci(), JSON.stringify(this.isi())); } catch (e) { } },
  tingkat: function (t) { var x = this.isi().t; return x[t] = x[t] || { a: 0, b: 0, s: 0 }; },
  selesai: function (t) { var x = this.tingkat(t), n = BacaData.set; return x.a >= n && x.b >= n && !!x.s; },
  /* '' = terbuka; selain itu alasannya */
  tutup: function (st, t, arah) {
    if (t > BacaData.gratis && st.akses !== 'penuh' && !(Sesi.me && Sesi.me.peran === 'admin')) return 'bayar';
    if (t > 1 && !this.selesai(t - 1)) return 'tingkat';
    var x = this.tingkat(t), n = BacaData.set; return (arah === 'b' && x.a < n) || (arah === 's' && x.b < n) ? 'urut' : '';
  },
  kini: function (st) { for (var t = 1; t <= 3; t++) if (!this.selesai(t)) { if (this.tutup(st, t, 'a')) return null; var x = this.tingkat(t), n = BacaData.set; return { t: t, arah: x.a < n ? 'a' : x.b < n ? 'b' : 's' }; } return null; }
};
var BACA_ARAH = { a: ['Jepang → romaji', 'Baca teks Jepang, lalu ketik bunyinya.'], b: ['Romaji → kana', 'Baca romaji, lalu tulis hiragana dan katakananya.'], s: ['Rekam suara', 'Baca keras-keras, lalu dengar suaramu sendiri.'] };
function bacaTeks(k) { return BacaMesin.bersih(k); }
/* baris kana di teks yang belum dicentang di tabel → ['ga', …] per skrip */
function bacaAsing(A, st, ks) {
  var out = {}, n = 0;
  ks.forEach(function (k) { ketukKana(bacaTeks(k).replace(/[。、っッー]/g, '')).forEach(function (h) { var b = A.barisDari[h] || A.barisDari[h.charAt(0)], s = skripDari(h); if (b && !BarisKuasai.ada(st, s, b)) { var x = s + '|' + b; if (!out[x]) { out[x] = 1; n++; } } }); });
  return { n: n, baris: Object.keys(out) };
}
function bacaNamaAsing(A, daftar) { return A.baris.reduce(function (o, b) { ['hiragana', 'katakana'].forEach(function (s) { if (daftar.indexOf(s + '|' + b.kode) >= 0) o.push(namaBaris(b, s)); }); return o; }, []); }
function bacaUrut(A, st, kolam, ks) { return acakKana(kolam).map(function (x) { return { x: x, n: bacaAsing(A, st, ks(x)).n }; }).sort(function (a, b) { return a.n - b.n; }).map(function (y) { return y.x; }); }
/* Pilih bahan satu set: yang belum pernah dipakai dulu, paling sesuai centang; yang dulu salah ikut lagi (maks. 2) */
function bacaPilih(A, st, t, arah) {
  var m = BacaMaju.isi(), pakai = m.pakai[arah], salah = m.salah[arah], lulus = BacaMaju.tingkat(t)[arah];
  if (t === 1) {
    var p = Math.min(3, lulus + 1), semua = BacaData.kalimat, ks = function (x) { return x.k; }, ulang = acakKana(semua.filter(function (x) { return salah[x.id] && x.p <= p; })).slice(0, 2);
    var bebas = semua.filter(function (x) { return !pakai[x.id] && !salah[x.id]; });
    if (bebas.length < 5) { semua.forEach(function (x) { delete pakai[x.id]; }); bebas = semua.filter(function (x) { return ulang.indexOf(x) < 0; }); }
    var pas = bacaUrut(A, st, bebas.filter(function (x) { return x.p === p; }), ks), lain = bebas.filter(function (x) { return x.p !== p; }).sort(function (a, b) { return Math.abs(a.p - p) - Math.abs(b.p - p); });
    var pilih = acakKana(ulang.concat(pas.concat(lain).slice(0, 5 - ulang.length)));
    return { kal: pilih, id: pilih.map(function (x) { return x.id; }) };
  }
  var kol = t === 2 ? BacaData.cerita : BacaData.paragraf, kk = function (x) { return x.kal.reduce(function (o, y) { return o.concat(y.k); }, []); }, b2 = kol.filter(function (x) { return !pakai[x.id]; });
  if (!b2.length) { b2 = kol.filter(function (x) { return salah[x.id]; }); if (!b2.length) { kol.forEach(function (x) { delete pakai[x.id]; }); b2 = kol; } }
  var c = bacaUrut(A, st, b2, kk)[0]; return { cerita: c, kal: c.kal, id: [c.id] };
}

/* ---------- Petunjuk */
function bacaPetunjuk(buka) {
  var d = function (id, judul, isi) { return '<details class="bc-bantu"' + (buka === id ? ' open' : '') + '><summary>' + judul + '</summary><div>' + isi + '</div></details>'; }, j = function (x) { return '<span class="jp">' + x + '</span>'; };
  return d('romaji', 'Ejaan romaji yang diterima', '<ul><li>Spasi dan huruf besar tidak berpengaruh.</li><li>' + j('し') + ' shi atau si · ' + j('ち') + ' chi atau ti · ' + j('つ') + ' tsu atau tu · ' + j('ふ') + ' fu atau hu · ' + j('じ') + ' ji atau zi</li><li>Vokal panjang: ' + j('とう') + ' boleh tou, too, atau tō. ' + j('コーヒー') + ' boleh ko-hi-, koohii, atau kōhī. Kalau panjangnya hilang (kohi), dianggap salah.</li><li>' + j('っ') + ' kecil: huruf berikutnya dobel. ' + j('きって') + ' = kitte.</li></ul>') +
    d('partikel', 'Partikel ' + j('は・へ・を'), '<p>Sebagai partikel, ' + j('は') + ' dibaca <b>wa</b>, ' + j('へ') + ' dibaca <b>e</b>, dan ' + j('を') + ' dibaca <b>o</b>. Di arah romaji → kana, kebalikannya: bunyi "wa" setelah kata benda ditulis ' + j('は') + '.</p>') +
    d('papan', 'HP: papan kana', '<p>Ketuk hurufnya. ' + j('゛') + ' mengubah ' + j('か') + ' jadi ' + j('が') + ', ' + j('゜') + ' mengubah ' + j('は') + ' jadi ' + j('ぱ') + ', <b>kecil</b> mengubah ' + j('つ') + ' jadi ' + j('っ') + '. Tombol ' + j('ア') + ' pindah ke katakana. Kata berhuruf BESAR di soal ditulis dengan katakana.</p>') +
    d('ketik', 'Laptop: ketik bunyinya', '<p>Pakai keyboard biasa, tidak perlu memasang apa-apa. Ketik bunyinya, misalnya <b>wa</b>, lalu tekan angka <b>1</b> sampai <b>4</b> untuk hurufnya. Huruf yang sudah lancar langsung jadi; yang masih sering salah, punya kembaran, atau bunyinya sama (' + j('は・わ') + ') ditanyakan.</p><ul><li>HURUF BESAR (Shift atau Caps Lock) = katakana, huruf kecil = hiragana.</li><li>Tanda <b>-</b> = ' + j('ー') + '. Huruf dobel = ' + j('っ') + ' (itte = ' + j('いって') + ').</li><li>Backspace menghapus, Enter memeriksa.</li></ul>') +
    d('hp', 'Menambah keyboard Jepang di HP', '<p>Tidak wajib, karena papan kana sudah ada di aplikasi. Berguna bila kamu ingin menulis Jepang juga di WhatsApp atau aplikasi lain.</p><b>iPhone</b><ol><li>Pengaturan → Umum → Papan Ketik → Papan Ketik → Tambah Papan Ketik Baru.</li><li>Pilih Bahasa Jepang, lalu Kana.</li><li>Saat mengetik, tekan ikon bola dunia untuk berpindah.</li></ol><b>Android (Gboard)</b><ol><li>Buka papan ketik, tekan ikon gerigi, lalu Bahasa → Tambahkan keyboard.</li><li>Pilih Jepang, lalu tata letak 12 tombol.</li><li>Tekan ikon bola dunia, atau tahan tombol spasi, untuk berpindah.</li></ol><p class="redup kecil">Nama menunya bisa sedikit berbeda di tiap HP. Setelah terpasang, pilih <b>Keyboard Jepang sendiri</b> lewat tombol Ganti cara mengetik. Tulis dengan kana saja, jangan diubah ke kanji.</p>');
}

/* ---------- Beranda Latihan Baca */
function bacaTitik(n, dari) { var t = ''; for (var i = 0; i < dari; i++) t += '<i class="' + (i < n ? 'isi' : '') + '"></i>'; return '<span class="bc-titik" aria-hidden="true">' + t + '</span>'; }
/* kartu pintu di beranda Kana Studio; teksnya tidak menunggu data */
function pintuBaca(st, skrip) {
  var m = BacaMaju.isi().t, mulai = m[1] && (m[1].a || m[1].b);
  return '<div class="kartu at-pintu bc-pintu"><span class="logo-bulat">' + ik('terjemah') + '</span><div class="at-pintu-teks"><h3>Latihan Baca</h3><p class="redup kecil">Dari 1 kalimat, 3 kalimat, sampai 1 paragraf. Baca Jepang ke romaji, balik menulis kana, lalu rekam suaramu.</p></div><div class="baris" style="gap:8px"><a class="tombol hitam kecil" href="#/kana?skrip=' + skrip + '&m=baca">' + (mulai ? 'Lanjut latihan' : 'Mulai latihan') + '</a></div></div>';
}
function halBaca(ctx, A, st, skrip) {
  return muatBaca().then(function () {
    if (ctx.basi()) return;
    var t = +ctx.q.t, arah = ctx.q.arah;
    if (t >= 1 && t <= 3 && BACA_ARAH[arah]) { if (!BacaMaju.tutup(st, t, arah)) return arah === 's' ? halBacaRekam(ctx, A, st, skrip, t) : halBacaSesi(ctx, A, st, skrip, t, arah); }
    halBacaAwal(ctx, A, st, skrip);
  });
}
function halBacaAwal(ctx, A, st, skrip) {
  var kini = BacaMaju.kini(st), N = BacaData.set, dicentang = function (s) { return A.baris.filter(function (b) { return BarisKuasai.ada(st, s, b.kode); }).length; }, ch = dicentang('hiragana'), ck = dicentang('katakana');
  var tahap = function (t, a) {
    var x = BacaMaju.tingkat(t), tutup = BacaMaju.tutup(st, t, a), beres = a === 's' ? !!x.s : x[a] >= N, ini = kini && kini.t === t && kini.arah === a;
    var url = '#/kana?skrip=' + skrip + '&m=baca&t=' + t + '&arah=' + a;
    return '<div class="bc-tahap' + (beres ? ' beres' : '') + (tutup ? ' tutup' : '') + '" data-tahap="' + t + a + '"><div class="bc-tahap-teks"><b>' + BACA_ARAH[a][0] + '</b><small>' + (a === 's' ? (x.s === 2 ? 'Dilewati, bisa dicoba kapan saja.' : BACA_ARAH.s[1]) : BACA_ARAH[a][1]) + '</small></div>' +
      '<span class="bc-hitung" aria-label="' + (a === 's' ? (beres ? 'selesai' : 'belum') : Math.min(N, x[a]) + ' dari ' + N + ' set lulus') + '">' + (a === 's' ? bacaTitik(x.s ? 1 : 0, 1) : bacaTitik(x[a], N)) + '</span>' +
      (tutup ? '<span class="kn-gembok" title="' + (tutup === 'urut' ? 'Selesaikan langkah sebelumnya dulu' : tutup === 'tingkat' ? 'Selesaikan tingkat sebelumnya dulu' : KANA_TERTUTUP) + '">' + ik('gembok') + '</span>' : '<a class="tombol kecil' + (ini ? ' hitam' : '') + '" href="' + url + '">' + (beres ? 'Ulangi' : a !== 's' && x[a] ? 'Lanjut' : 'Mulai') + '</a>') + '</div>';
  };
  var kartu = BacaData.tingkat.map(function (d) {
    var t = d.id, alasan = BacaMaju.tutup(st, t, 'a'), selesai = BacaMaju.selesai(t);
    return '<section class="kartu bc-tingkat" data-tingkat="' + t + '"><div class="baris rata"><h2>Tingkat ' + t + ' · ' + esc(d.judul) + '</h2>' + (selesai ? '<span class="lencana hijau">Selesai</span>' : t <= BacaData.gratis ? '<span class="lencana biru polos">Gratis</span>' : '') + '</div><p class="redup kecil">' + esc(d.ket) + '</p>' + ['a', 'b', 's'].map(function (a) { return tahap(t, a); }).join('') +
      (alasan === 'bayar' ? '<p class="bc-alasan">' + ik('gembok', 'ik-kecil') + ' Tingkat ini termasuk akses lifetime. <a href="#/akses">Masukkan kode akses</a></p>' : alasan === 'tingkat' ? '<p class="bc-alasan">' + ik('gembok', 'ik-kecil') + ' Terbuka setelah Tingkat ' + (t - 1) + ' selesai.</p>' : '') + '</section>';
  }).join('');
  ctx.el.innerHTML = kepalaSesi('Latihan Baca', skrip, 'Dari 1 kalimat sampai 1 paragraf utuh') +
    '<div class="bc-tata"><div class="tumpuk">' + kartu + '</div><div class="tumpuk"><div class="kartu lilac"><h3>Cara naik tingkat</h3><ol class="bc-daftar"><li>Baca teks Jepang dan ketik romajinya.</li><li>Balik: dari romaji, tulis kananya.</li><li>Rekam suaramu saat membaca.</li></ol><p class="redup kecil">Tiap arah perlu ' + N + ' set lulus dengan nilai minimal ' + BacaData.lulus + '%. Kalimatnya berganti di setiap set, dan yang salah muncul lagi.</p></div>' +
    '<div class="kartu"><h3>Teks mengikuti centangmu</h3><p class="redup kecil" style="margin-top:6px">' + (ch + ck ? 'Kamu mencentang ' + ch + ' baris hiragana dan ' + ck + ' baris katakana. Kalimat yang hurufnya sudah kamu kuasai didahulukan.' : 'Belum ada baris yang dicentang, jadi latihan dimulai dari kalimat yang paling pendek.') + ' <a href="#/kana?skrip=' + skrip + '">Ubah centang</a></p></div>' +
    '<div class="kartu"><h3>Petunjuk mengetik</h3>' + bacaPetunjuk('') + '</div><p class="redup kecil bc-catatan">Kemajuan Latihan Baca disimpan di perangkat ini, jadi di HP dan laptop hitungannya terpisah.</p></div></div>';
}

/* ---------- Penulis kana: papan kana, ketik bunyi (laptop), atau keyboard Jepang sendiri */
var BACA_CARA = { ketik: ['Ketik bunyinya', 'Untuk laptop: ketik wa, lalu pilih hurufnya dengan angka.'], papan: ['Papan kana', 'Ketuk hurufnya langsung di layar.'], sendiri: ['Keyboard Jepang sendiri', 'Bila HP atau laptopmu sudah punya keyboard Jepang.'] };
var BACA_PAPAN = ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'や ゆ よ', 'らりるれろ', 'わ を ん'];
function bacaLaptop() { var n = navigator, ua = n.userAgent || ''; return !/Android|iPhone|iPad|iPod|Mobile/i.test(ua) && !(/Macintosh/.test(ua) && n.maxTouchPoints > 1) && !(window.matchMedia && matchMedia('(pointer: coarse)').matches); }
function bacaCara() { var c = BacaMaju.isi().cara; return BACA_CARA[c] ? c : bacaLaptop() ? 'ketik' : 'papan'; }
/* satu huruf → pasangan perangkat ゛ ゜ kecil */
function bacaUbah(c, apa) {
  var kat = /[\u30A1-\u30FA]/.test(c), h = kanaKeHira(c), n = h.normalize('NFD'), d = n.charAt(0), x = '';
  if (apa === 'kecil') { var K = 'つっやゃゆゅよょあぁいぃうぅえぇおぉ', i = K.indexOf(h); x = i < 0 ? '' : K.charAt(i % 2 ? i - 1 : i + 1); }
  else { var tanda = apa === 'ten' ? '\u3099' : '\u309A'; if (n.length > 1 && n.charAt(1) === tanda) x = d; else { x = (d + tanda).normalize('NFC'); if (x.length > 1) x = ''; } }
  return x ? (kat ? BacaMesin.katakana(x) : x) : '';
}
function bacaKembar(A, c) { var s = skripDari(c); return (A.kembar || []).some(function (k) { return k.huruf.indexOf(c) >= 0 && k.huruf.filter(function (h) { return skripDari(h) === s; }).length > 1; }); }
/* Pilihan huruf untuk satu bunyi: yang benar + yang mirip bentuknya + sebaris */
function bacaOpsi(A, c, r) {
  var s = skripDari(c), inti = s === 'hiragana' && { wa: 1, e: 1, o: 1 }[r] ? { wa: ['わ', 'は'], e: ['え', 'へ'], o: ['お', 'を'] }[r] : [c], n = inti.length > 1 ? 4 : 3, out = inti.slice(), kunci = function (h) { return A.romaji[h]; };
  var tambah = function (arr) { arr.forEach(function (h) { if (out.length < n && h && out.indexOf(h) < 0 && skripDari(h) === s && !inti.some(function (x) { return kunci(x) === kunci(h); })) out.push(h); }); };
  if (c.length > 1) { var kecil = c.charAt(1), yo = hurufBaris(A, 'yoon', s); tambah(acakKana(yo.filter(function (h) { return h.charAt(0) === c.charAt(0); })).slice(0, 1)); tambah(acakKana(yo.filter(function (h) { return h.charAt(1) === kecil; }))); }
  else { inti.forEach(function (h) { tambah(acakKana(A.mirip[h] || []).slice(0, 2)); }); tambah(acakKana(hurufBaris(A, A.barisDari[c], s))); tambah(acakKana(A.dasar[s])); }
  return acakKana(out);
}
function bacaPerluPilih(A, st, c, r) {
  if (/^[っッーんぁぃぅぇぉゃゅょァィゥェォャュョ]$/.test(c) || !A.romaji[c]) return false;
  if (skripDari(c) === 'hiragana' && /^(wa|e|o)$/.test(r)) return true;
  var h = BacaMaju.isi().huruf, n = h[c]; if (n === undefined) n = BarisKuasai.ada(st, skripDari(c), A.barisDari[c]) ? 2 : 0;
  return bacaKembar(A, c) ? n < 5 || Math.random() < 1 / 3 : n < 2;
}
/* wadah = elemen; kirim() dipanggil saat Enter. → { teks, selesai, lepas } */
function bacaPenulis(ctx, A, st, wadah, kirim) {
  var P = { tok: [], buf: '', pilih: null, kat: false, cara: bacaCara(), mati: false }, kotak, daftar;
  var isiTeks = function () { return P.tok.map(function (x) { return x.c; }).join(''); };
  var taruh = function (c, pilih) { P.tok.push({ c: c, pilih: !!pilih }); };
  var terima = function (keluar) { /* hasil ketik(): langsung ditulis, atau tanya dulu */
    keluar.forEach(function (x) { if (bacaPerluPilih(A, st, x.c, x.r)) P.pilih = { r: x.r, c: x.c, ops: bacaOpsi(A, x.c, x.r) }; else taruh(x.c); });
  };
  var hapus = function () { if (P.pilih) P.pilih = null; else if (P.buf) P.buf = P.buf.charAt(0) === '~' ? '' : P.buf.slice(0, -1); else P.tok.pop(); gambar(); };
  var pilihKe = function (i) { if (!P.pilih || !P.pilih.ops[i]) return; taruh(P.pilih.ops[i], true); P.pilih = null; gambar(); };
  var gambar = function () {
    if (P.cara === 'sendiri') return;
    var buf = P.buf.charAt(0) === '~' ? '' : P.buf; kotak.innerHTML = (P.tok.length || buf || P.pilih ? '<span class="jp">' + esc(isiTeks()) + '</span>' + (buf ? '<em>' + esc(buf) + '</em>' : '') + (P.pilih ? '<em>' + esc(P.pilih.r) + '?</em>' : '') : '<span class="redup bc-kosong">' + (P.cara === 'ketik' ? 'Ketik bunyinya di keyboard' : 'Ketuk huruf di papan') + '</span>') + '<i class="bc-kursor"></i>';
    daftar.innerHTML = P.pilih ? '<span class="redup kecil">Huruf untuk <b>' + esc(P.pilih.r) + '</b></span><div>' + P.pilih.ops.map(function (o, i) { return '<button type="button" class="bc-opsi" data-aksi="bc-pilih" data-i="' + i + '"><kbd>' + (i + 1) + '</kbd><span class="jp">' + esc(o) + '</span></button>'; }).join('') + '</div>' : '';
    daftar.classList.toggle('ada', !!P.pilih);
  };
  var papanHtml = function () {
    var t = ''; for (var v = 0; v < 5; v++) BACA_PAPAN.forEach(function (k) { var c = k.charAt(v); c = c === ' ' ? '' : P.kat ? BacaMesin.katakana(c) : c; t += c ? '<button type="button" data-aksi="bc-huruf" data-h="' + c + '" class="jp">' + c + '</button>' : '<span></span>'; });
    return '<div class="bc-papan" role="group" aria-label="Papan kana"><div class="bc-tuts">' + t + '</div><div class="bc-tuts2"><button type="button" data-aksi="bc-skrip" aria-label="' + (P.kat ? 'Pindah ke hiragana' : 'Pindah ke katakana') + '"><span class="jp"><b class="' + (P.kat ? '' : 'aktif') + '">あ</b>/<b class="' + (P.kat ? 'aktif' : '') + '">ア</b></span></button><button type="button" data-aksi="bc-ubah" data-u="ten" class="jp" aria-label="Tambah tanda dakuten">゛</button><button type="button" data-aksi="bc-ubah" data-u="maru" class="jp" aria-label="Tambah tanda handakuten">゜</button><button type="button" data-aksi="bc-ubah" data-u="kecil">kecil</button><button type="button" data-aksi="bc-huruf" data-h="ー" class="jp" aria-label="Tanda vokal panjang">ー</button><button type="button" data-aksi="bc-hapus" aria-label="Hapus satu huruf">' + ik('panah-kiri') + 'Hapus</button></div></div>';
  };
  var susun = function () {
    wadah.innerHTML = (P.cara === 'sendiri' ? '<input class="bc-isian jp" id="bc-jp" lang="ja" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Tulis dengan kana" placeholder="Tulis dengan kana">' : '<div class="bc-kotak" id="bc-kotak" role="textbox" aria-label="Tulisan kana" aria-live="off"></div><div class="bc-daftar-opsi" aria-live="polite"></div>' + papanHtml()) +
      '<button type="button" class="bc-ganti" data-aksi="bc-cara">' + ik('ulang', 'ik-kecil') + 'Ganti cara mengetik <span class="redup">(' + BACA_CARA[P.cara][0].toLowerCase() + ')</span></button>';
    kotak = wadah.querySelector('#bc-kotak'); daftar = wadah.querySelector('.bc-daftar-opsi');
    if (P.cara === 'sendiri') { var inp = wadah.querySelector('#bc-jp'); inp.value = isiTeks(); inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); kirim(); } }); setTimeout(function () { if (inp.isConnected) inp.focus({ preventScroll: true }); }, 0); }
    else gambar();
  };
  var tombol = function (e) {
    if (P.mati || ctx.basi() || (ctx.terpasang && !wadah.isConnected)) { document.removeEventListener('keydown', tombol); return; }
    if (P.cara !== 'ketik' || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.modal')) return;
    var el = e.target, tekan = el && el.closest && el.closest('button, a, summary'); if (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
    var k = e.key, kode = /^Key([A-Z])$/.exec(e.code || ''), besar = e.shiftKey !== !!(e.getModifierState && e.getModifierState('CapsLock'));
    if (kode && !/^[a-z]$/i.test(k)) k = besar ? kode[1] : kode[1].toLowerCase(); /* keyboard Jepang sedang aktif: pakai tombol fisiknya */
    var angka = /^(?:Digit|Numpad)([1-9])$/.exec(e.code || '') || /^([1-9])$/.exec(k);
    if (k === 'Enter') { if (tekan) return; e.preventDefault(); if (!e.repeat) kirim(); return; }
    if (k === 'Backspace') { e.preventDefault(); hapus(); return; }
    if (P.pilih) { if (angka) { e.preventDefault(); pilihKe(+angka[1] - 1); } else if (/^[a-z]$/i.test(k)) { e.preventDefault(); daftar.classList.remove('goyang'); void daftar.offsetWidth; daftar.classList.add('goyang'); } return; }
    if (k === ' ') { if (tekan) return; e.preventDefault(); }
    if (/^[a-z' \-]$/i.test(k)) { e.preventDefault(); var h = BacaMesin.ketik(P.buf, k); P.buf = h.buf; terima(h.keluar); gambar(); }
  };
  document.addEventListener('keydown', tombol);
  P.aksi = {
    'bc-huruf': function (b) { b.blur(); if (P.pilih) P.pilih = null; P.buf = ''; taruh(b.getAttribute('data-h'), true); gambar(); },
    'bc-hapus': function (b) { b.blur(); hapus(); },
    'bc-ubah': function (b) { b.blur(); var z = P.tok[P.tok.length - 1], x = z && bacaUbah(z.c.slice(-1), b.getAttribute('data-u')); if (!x) return; z.c = z.c.slice(0, -1) + x; gambar(); },
    'bc-skrip': function () { P.kat = !P.kat; wadah.querySelector('.bc-papan').outerHTML = papanHtml(); },
    'bc-pilih': function (b) { b.blur(); pilihKe(+b.getAttribute('data-i')); },
    'bc-cara': function () {
      UI.modal({ judul: 'Ganti cara mengetik', isi: '<div class="bc-cara">' + ['papan', 'ketik', 'sendiri'].map(function (c) { return '<button type="button" data-c="' + c + '" aria-pressed="' + (P.cara === c) + '" class="' + (P.cara === c ? 'aktif' : '') + '"><b>' + BACA_CARA[c][0] + '</b><small>' + BACA_CARA[c][1] + '</small></button>'; }).join('') + '</div><div class="bc-bantu-modal">' + bacaPetunjuk('') + '</div>', siap: function (el, tutup) {
        el.querySelectorAll('[data-c]').forEach(function (b) { b.onclick = function () { if (P.cara === 'sendiri') P.tok = BacaMesin.bersih(wadah.querySelector('#bc-jp').value).split('').map(function (c) { return { c: c }; }); P.cara = b.getAttribute('data-c'); BacaMaju.isi().cara = P.cara; BacaMaju.simpan(); P.buf = ''; P.pilih = null; susun(); tutup(); }; });
      } });
    }
  };
  susun();
  return {
    aksi: P.aksi, cara: function () { return P.cara; }, lepas: function () { P.mati = true; document.removeEventListener('keydown', tombol); },
    menunggu: function () { return !!P.pilih; },
    teks: function () { if (P.cara === 'sendiri') return wadah.querySelector('#bc-jp').value; if (P.buf) { var h = BacaMesin.ketik(P.buf, ' '); P.buf = ''; h.keluar.forEach(function (x) { taruh(x.c); }); gambar(); } return isiTeks(); },
    /* catat kelancaran: hanya huruf yang dipilih sendiri (angka, papan, atau keyboard sendiri) */
    catat: function (huruf) {
      var m = BacaMaju.isi().huruf, ke = []; P.tok.forEach(function (x) { x.c.split('').forEach(function () { ke.push(x); }); });
      huruf.forEach(function (x, i) {
        if (x.i < 0) return; var z = P.cara === 'sendiri' ? null : ke[x.i]; if (z && !z.pilih) return;
        var l = huruf[i + 1], c = l && /[ゃゅょャュョ]/.test(l.c) ? x.c + l.c : x.c; if (!A.barisDari[c]) return;
        var n = m[c]; if (n === undefined) n = BarisKuasai.ada(st, skripDari(c), A.barisDari[c]) ? 2 : 0; m[c] = x.ok && (c === x.c || l.ok) ? Math.min(9, n + 1) : 0;
      });
      BacaMaju.simpan();
    }
  };
}

/* ---------- Sesi: arah a (Jepang → romaji) dan b (romaji → kana) */
var BACA_SARAN = { partikel: ['Ada partikel: cara bacanya berbeda dari hurufnya.', 'Ada partikel: bunyinya berbeda dari hurufnya.'], panjang: 'Ada vokal yang dibaca panjang.', tsu: 'Ada っ kecil: huruf sesudahnya dobel.', skrip: 'Cek: kata ini hiragana atau katakana?', kecil: 'Cek huruf kecil (っ ゃ ゅ ょ).', tenten: 'Cek tanda ゛ dan ゜.', 'bukan-partikel': 'は, へ, dan を untuk bunyi wa, e, o hanya dipakai sebagai partikel.', kurang: 'Ada huruf yang kurang.', lebih: 'Ada huruf yang lebih.', salah: 'Coba baca lagi pelan-pelan, satu huruf satu huruf.' };
function bacaJelaskan(arah, x) {
  var j = function (h) { return '<span class="jp">' + esc(h) + '</span>'; }, t = '<b>' + esc(x.tulis) + '</b>';
  if (arah === 'a') {
    if (x.jenis === 'partikel') return j(x.h) + ' di sini partikel, jadi dibaca <b>' + esc(x.r) + '</b>.';
    if (x.jenis === 'panjang') return j(x.h) + ' memanjangkan vokal sebelumnya.';
    if (x.jenis === 'tsu') return j('っ') + ' kecil tidak dibaca tsu. Huruf sesudahnya ditulis dobel.';
    if (x.jenis === 'kurang') return x.r ? j(x.h) + ' = <b>' + esc(x.r) + '</b>, belum kamu tulis.' : '';
    return j(x.h) + ' = <b>' + esc(x.r || '-') + '</b>, kamu menulis ' + t + '.';
  }
  if (x.jenis === 'partikel') return 'Bunyi <b>' + { 'は': 'wa', 'へ': 'e', 'を': 'o' }[x.h] + '</b> sebagai partikel ditulis ' + j(x.h) + '.';
  if (x.jenis === 'skrip') return 'Kata ini ditulis dengan ' + skripDari(x.h) + ': ' + j(x.h) + ', bukan ' + j(x.tulis) + '.';
  if (x.jenis === 'kurang') return j(x.h) + ' belum kamu tulis.';
  return 'Seharusnya ' + j(x.h) + ', kamu menulis ' + j(x.tulis) + '.';
}
function halBacaSesi(ctx, A, st, skrip, t, arah) {
  var D = BacaData, set = bacaPilih(A, st, t, arah), info = D.tingkat[t - 1], asing = bacaNamaAsing(A, bacaAsing(A, st, set.kal.reduce(function (o, x) { return o.concat(x.k); }, [])).baris), adaCentang = A.baris.some(function (b) { return BarisKuasai.ada(st, 'hiragana', b.kode) || BarisKuasai.ada(st, 'katakana', b.kode); });
  var S = { antre: set.kal.map(function (k) { return { kal: k }; }), i: 0, benar: 0, total: 0, kataSalah: [], kalSalah: [], spasi: t < 3, penulis: null, kunci: 0 };
  /* pertanyaan isi, hanya di arah a: kalimat tunggal = pilih artinya; cerita = pertanyaan yang ditulis di data */
  if (arah === 'a') {
    if (set.cerita) S.tanya = { jp: null, tanya: set.cerita.tanya, benar: set.cerita.opsi[0], ops: acakKana(set.cerita.opsi) };
    else { var k0 = ambilKana(set.kal, 1)[0], lain = ambilKana(D.kalimat.filter(function (x) { return set.kal.indexOf(x) < 0 && x.p === k0.p; }), 2).map(function (x) { return x.arti; }); S.tanya = { jp: k0, tanya: 'Apa arti kalimat ini?', benar: k0.arti, ops: acakKana(lain.concat([k0.arti])) }; }
  }
  ctx.terpasang = false; ctx.nanti(function () { ctx.terpasang = true; fokus(); });
  ctx.el.innerHTML = kepalaSesi('Latihan Baca', skrip, 'Tingkat ' + t + ' · ' + esc(info.judul) + ' · ' + BACA_ARAH[arah][0]).replace('#/kana?skrip=' + skrip + '"', '#/kana?skrip=' + skrip + '&m=baca"').replace('Kembali ke Kana Studio', 'Kembali ke Latihan Baca') +
    '<div class="bc-sesi bc-t' + t + '"><div class="bc-atas"><div class="bar"><i></i></div><span class="redup kecil" id="bc-ke"></span><button type="button" class="bulat kecil lembut" data-aksi="bc-bantu" aria-label="Petunjuk">' + ik('info') + '</button></div>' +
    (asing.length && adaCentang ? '<p class="redup kecil bc-asing">Ada huruf dari ' + (asing.length > 5 ? asing.length + ' baris yang belum kamu centang.' : 'baris yang belum kamu centang: <span class="jp">' + asing.map(esc).join('・') + '</span>') + '</p>' : '') + '<div id="bc-teks"></div><div id="bc-isi" class="kartu bc-kartu"></div></div>';
  var el = function (q) { return ctx.el.querySelector(q); }, isi = el('#bc-isi');
  var jp = function (ks) { return ks.map(function (k) { return esc(bacaTeks(k)); }).join(S.spasi ? '<wbr> ' : '<wbr>'); };
  var fokus = function () { var x = el('#bc-romaji') || el('#bc-jp') || el('[data-fokus]'); if (x && ctx.terpasang) x.focus({ preventScroll: true }); };
  var lepas = function () { if (S.penulis) { S.penulis.lepas(); S.penulis = null; } };
  var tampilTeks = function () {
    if (!set.cerita) return; var kini = S.antre[S.i], sudah = S.antre.slice(0, S.i).map(function (x) { return x.kal; }), baris = arah === 'a' || !kini ? set.kal : set.kal.filter(function (k) { return sudah.indexOf(k) >= 0; });
    el('#bc-teks').innerHTML = '<div class="kartu lilac bc-bacaan"><div class="baris rata"><h3>' + esc(set.cerita.judul) + '</h3>' + (arah === 'a' ? '<button type="button" class="bc-ganti" data-aksi="bc-spasi">' + (S.spasi ? 'Tanpa spasi' : 'Tampilkan spasi') + '</button>' : '') + '</div>' + (baris.length ? '<p class="jp bc-alinea">' + baris.map(function (k) { return '<span class="' + (kini && kini.kal === k ? 'kini' : sudah.indexOf(k) >= 0 ? 'sudah' : '') + '">' + jp(k.k) + '</span>'; }).join(S.spasi ? ' ' : '<wbr>') + '</p>' : '<p class="redup kecil">Kalimat yang sudah kamu tulis akan terkumpul di sini.</p>') + '</div>';
  };
  var kepala = function () {
    var q = S.antre[S.i], n = set.kal.length; el('.bc-atas .bar i').style.width = Math.round(Math.min(S.i, S.antre.length) / (S.antre.length + (S.tanya ? 1 : 0)) * 100) + '%';
    el('#bc-ke').textContent = !q ? 'Pertanyaan' : q.ulang ? 'Ulangan ' + (S.i - n + 1) + ' dari ' + (S.antre.length - n) : 'Kalimat ' + (S.i + 1) + ' dari ' + n;
  };
  var soalHtml = function (ks, arti) { return arah === 'a' ? '<p class="jp bc-jp">' + jp(ks) + '</p>' : '<p class="bc-romaji">' + esc(BacaMesin.romajiKalimat(ks, true)) + '</p>' + (arti ? '<p class="redup bc-arti">' + esc(arti) + '</p>' : ''); };
  var isianHtml = function (tombol, perbaiki) { S.perbaiki = !!perbaiki; return (arah === 'a' ? '<input class="bc-isian" id="bc-romaji" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Ketik romajinya" placeholder="Ketik romajinya"><p class="bc-pesan" role="status"></p>' : '<div id="bc-tulis" class="bc-tulis"></div><p class="bc-pesan" role="status"></p>') + '<div class="baris bc-tombol">' + tombol + '</div>'; };
  var pasangIsian = function (kirim) {
    S.kirim = kirim; lepas();
    if (arah === 'a') {
      var x = el('#bc-romaji'); x.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); if (!e.repeat) kirim(); } });
      x.addEventListener('input', function () { var j = /[\u3040-\u30FF\u3400-\u9FFF]/.test(x.value); pesan(j ? 'Keyboard Jepang sedang aktif. Pindah dulu ke keyboard biasa (huruf A–Z).' : '', j); });
    } else S.penulis = bacaPenulis(ctx, A, st, el('#bc-tulis'), kirim);
    fokus();
  };
  var pesan = function (x, galat) { var p = el('.bc-pesan'); if (p) { p.textContent = x || ''; p.classList.toggle('galat', !!galat); } };
  /* periksa isian terhadap ks; null = belum bisa dinilai (pesan sudah ditampilkan) */
  var nilai = function (ks) {
    if (arah === 'a') { var v = el('#bc-romaji').value; if (!v.trim()) { pesan(S.perbaiki ? 'Tulis sebisamu dulu. Jawabannya muncul di hasil akhir.' : 'Ketik dulu romajinya.', true); return null; } var r = BacaMesin.periksaRomaji(ks, v); if (r.jepang) { pesan('Keyboard Jepang sedang aktif. Pindah dulu ke keyboard biasa (huruf A–Z).', true); return null; } return r; }
    if (S.penulis.menunggu()) { pesan('Pilih dulu hurufnya dengan angka atau ketuk.', true); return null; }
    var w = S.penulis.teks(); if (!w.trim()) { pesan(S.perbaiki ? 'Tulis sebisamu dulu. Jawabannya muncul di hasil akhir.' : 'Tulis dulu kananya.', true); return null; } var k = BacaMesin.periksaKana(ks, w); if (k.kanji) { pesan('Tulis dengan kana saja, jangan diubah ke kanji.', true); return null; }
    S.penulis.catat(k.huruf); return k;
  };
  var benarKata = function (k) { return arah === 'a' ? esc(BacaMesin.romajiKata(k)) : '<span class="jp">' + esc(bacaTeks(k).replace(/[。、]/g, '')) + '</span>'; };
  var tanyaKata = function (k) { return arah === 'a' ? '<b class="jp">' + esc(bacaTeks(k).replace(/[。、]/g, '')) + '</b>' : '<b>' + esc(BacaMesin.romajiKata(k, true)) + '</b>'; };
  var tulisKamu = function (x) { return x ? (arah === 'a' ? esc(x) : '<span class="jp">' + esc(x) + '</span>') : ''; };
  /* hasil per kata; buka = jawaban yang benar ikut ditampilkan (hanya di hasil akhir, tidak saat memperbaiki) */
  var kataHtml = function (q, buka) {
    return '<div class="bc-hasil">' + q.kal.k.map(function (k, i) { var h = q.hasil[i], jadi = h.ok || h.beres; return '<span class="bc-kata ' + (h.ok ? 'ok' : h.beres || buka ? 'beres' : 'salah') + '">' + tanyaKata(k) + '<small>' + (jadi || buka ? benarKata(k) : (h.kedua || h.tulis ? 'kamu: ' + tulisKamu(h.kedua || h.tulis) : 'belum ditulis')) + '</small></span>'; }).join('') + '</div>';
  };
  /* jawaban siswa apa adanya, urut per kata: yang pertama ditulis, lalu hasil perbaikannya */
  var kamuHtml = function (q) {
    return '<div class="bc-hasil">' + q.hasil.map(function (h) { return '<span class="bc-kata ' + (h.ok ? 'ok' : 'salah') + '"><b>' + (tulisKamu(h.tulis) || '<span class="bc-nihil">belum ditulis</span>') + '</b>' + (h.ok ? '<small>benar</small>' : h.kedua ? '<small class="' + (h.beres ? 'ok' : '') + '">' + (h.beres ? 'diperbaiki: ' : 'percobaan ke-2: ') + tulisKamu(h.kedua) + '</small>' : '<small>salah</small>') + '</span>'; }).join('') + '</div>';
  };
  var tampilSoal = function () {
    var q = S.antre[S.i]; kepala(); tampilTeks();
    if (!q) return S.tanya ? tampilTanya() : selesai();
    isi.innerHTML = (q.ulang ? '<span class="lencana kuning">Ulangi yang tadi salah</span>' : '') + soalHtml(q.kal.k, q.kal.arti) + isianHtml('<button type="button" class="tombol hitam" data-aksi="bc-periksa">Periksa</button>');
    pasangIsian(function () {
      var r = nilai(q.kal.k); if (!r) return; lepas(); q.hasil = r.kata; var n = r.kata.filter(function (x) { return x.ok; }).length;
      if (!q.ulang) { S.total += r.kata.length; S.benar += n; r.kata.forEach(function (x, i) { if (!x.ok) S.kataSalah.push({ k: q.kal.k[i], tulis: x.tulis }); }); if (n < r.kata.length) S.kalSalah.push(q.kal); }
      q.sisa = []; r.kata.forEach(function (x, i) { if (!x.ok) q.sisa.push(i); }); q.jml = q.sisa.length;
      if (q.sisa.length) tampilPerbaiki(); else tampilHasil();
    });
  };
  /* kata yang salah diperbaiki satu per satu. Jawabannya tidak dibuka di sini, baru di hasil akhir (v1.9.9) */
  var tampilPerbaiki = function () {
    var q = S.antre[S.i], i = q.sisa[0], h = q.hasil[i], k = q.kal.k[i], sr = h.petunjuk.indexOf('salah') >= 0 || (h.petunjuk.length > 1 && h.petunjuk.indexOf('kurang') >= 0) ? 'salah' : h.petunjuk[0], saran = Array.isArray(BACA_SARAN[sr]) ? BACA_SARAN[sr][arah === 'a' ? 0 : 1] : BACA_SARAN[sr] || BACA_SARAN.salah;
    isi.innerHTML = kataHtml(q) + '<div class="bc-perbaiki"><p class="kecil redup">Perbaiki kata ' + (q.jml - q.sisa.length + 1) + ' dari ' + q.jml + '</p><p class="bc-satu">' + tanyaKata(k) + '</p><p class="kecil bc-saran">' + esc(saran) + '</p>' + isianHtml('<button type="button" class="tombol hitam" data-aksi="bc-periksa">Periksa lagi</button>', true) + '</div>';
    var lanjut = function () { q.sisa.shift(); if (q.sisa.length) tampilPerbaiki(); else tampilHasil(); };
    pasangIsian(function () { var r = nilai([k]); if (!r) return; lepas(); h.kedua = r.kata[0].tulis; if (r.kata[0].ok) h.beres = true; else if (r.kata[0].salah.length) h.salah = r.kata[0].salah; lanjut(); });
  };
  var tampilHasil = function () {
    var q = S.antre[S.i], salah = q.hasil.some(function (h) { return !h.ok; }), ket = [];
    q.hasil.forEach(function (h, i) {
      if (h.ok) return;
      /* banyak yang meleset: tunjukkan per huruf saja, bukan daftar panjang kesalahan */
      if (h.salah.length > 2) { ket.push('Per huruf: ' + BacaMesin.satuan(q.kal.k[i]).map(function (u) { return '<span class="jp">' + esc(u.h) + '</span> ' + (u.hi === 'っ' ? 'dobel' : u.hi === 'ー' ? 'panjang' : '<b>' + esc(u.r) + '</b>'); }).join(' · ')); return; }
      h.salah.forEach(function (x) { var t = bacaJelaskan(arah, x); if (t && ket.indexOf(t) < 0) ket.push(t); });
    });
    isi.innerHTML = '<div class="bc-banding"><section><p class="bc-vonis ' + (salah ? '' : 'ok') + '">' + (!salah ? 'Benar semua.' : q.hasil.some(function (h) { return h.ok; }) ? 'Hampir. Ini yang benar:' : 'Ini yang benar:') + '</p>' + (arah === 'b' ? '<p class="jp bc-jp">' + jp(q.kal.k) + '</p>' : '') + kataHtml(q, true) + '</section><section class="bc-kamu"><p class="bc-vonis netral">Jawaban kamu</p>' + kamuHtml(q) + '</section></div><p class="bc-arti"><b>Artinya:</b> ' + esc(q.kal.arti) + '</p>' + (ket.length ? '<ul class="bc-ket">' + ket.slice(0, 4).map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : '') +
      '<div class="baris bc-tombol"><button type="button" class="tombol hitam" data-aksi="bc-lanjut" data-fokus>Lanjut</button></div>';
    S.kunci = Date.now(); S.lanjut = function () {
      S.i++; if (S.i === set.kal.length && !S.sudahUlang) { S.sudahUlang = true; S.kalSalah.slice(0, 3).forEach(function (k) { S.antre.push({ kal: k, ulang: true }); }); }
      tampilSoal(); gulir();
    };
    fokus();
  };
  var tampilTanya = function () {
    var T = S.tanya; isi.innerHTML = '<span class="lencana ungu polos">Pertanyaan isi</span>' + (T.jp ? '<p class="jp bc-jp">' + jp(T.jp.k) + '</p>' : '') + '<h3 class="bc-tanya">' + esc(T.tanya) + '</h3><div class="bc-ops">' + T.ops.map(function (o, i) { return '<button type="button" class="bc-op" data-aksi="bc-op" data-i="' + i + '">' + esc(o) + '</button>'; }).join('') + '</div><div class="baris bc-tombol"></div>';
  };
  var gulir = function () { if (!ctx.terpasang) return; var y = el('.bc-atas').getBoundingClientRect().top; if (y < 0) window.scrollBy(0, y - 12); };
  var selesai = function () {
    lepas(); var bobot = S.tanya ? 2 : 0, skor = Math.round((S.benar + (S.tanya && S.tanya.ok ? bobot : 0)) / (S.total + bobot) * 100), lulus = skor >= D.lulus, m = BacaMaju.isi(), x = BacaMaju.tingkat(t), dulu = x[arah];
    if (lulus) x[arah] = Math.min(D.set, x[arah] + 1);
    set.id.forEach(function (id) { m.pakai[arah][id] = 1; });
    if (set.cerita) { if (lulus) delete m.salah[arah][set.id[0]]; else m.salah[arah][set.id[0]] = 1; }
    else set.kal.forEach(function (k) { if (S.kalSalah.indexOf(k) >= 0) m.salah[arah][k.id] = 1; else delete m.salah[arah][k.id]; });
    BacaMaju.simpan();
    var naik = lulus && dulu < D.set && x[arah] >= D.set, url = '#/kana?skrip=' + skrip + '&m=baca&t=' + t + '&arah=', unik = S.kataSalah.filter(function (x, i) { return S.kataSalah.findIndex(function (y) { return y.k === x.k; }) === i; });
    el('.bc-atas .bar i').style.width = '100%'; el('#bc-ke').textContent = 'Selesai'; tampilTeks();
    isi.innerHTML = '<div class="bc-akhir"><div>' + UI.cincin(skor, 132, lulus ? '#22C55E' : '#F59E0B', skor + '%', S.benar + '/' + S.total + ' kata') + '</div><div><h2>' + (naik ? (arah === 'a' ? 'Lancar membaca! Sekarang dibalik.' : 'Menulis kana lancar!') : lulus ? 'Set lulus' : 'Belum lulus, coba set lain') + '</h2><p class="redup">' + (naik ? (arah === 'a' ? 'Arah romaji → kana sudah terbuka.' : 'Langkah terakhir tingkat ini: rekam suaramu.') : lulus ? (x[arah] >= D.set ? 'Latihan ulang selesai.' : x[arah] + ' dari ' + D.set + ' set lulus. Set berikutnya memakai kalimat lain.') : 'Perlu ' + D.lulus + '%. Yang salah akan muncul lagi.') + '</p><p class="bc-set">' + bacaTitik(x[arah], D.set) + '</p></div></div>' +
      (unik.length ? '<div class="bc-ulas"><b class="kecil">Kata yang tadi salah</b><div class="bc-hasil">' + unik.slice(0, 12).map(function (x) { return '<span class="bc-kata"><b class="jp">' + esc(bacaTeks(x.k).replace(/[。、]/g, '')) + '</b><small>' + esc(BacaMesin.romajiKata(x.k)) + '</small><small class="bc-tadi">kamu: ' + (tulisKamu(x.tulis) || 'belum ditulis') + '</small></span>'; }).join('') + '</div></div>' : '') +
      '<div class="baris bc-tombol">' + (naik ? '<a class="tombol hitam" data-fokus href="' + url + (arah === 'a' ? 'b' : 's') + '">' + (arah === 'a' ? 'Mulai romaji → kana' : 'Rekam suara') + '</a>' : '<button type="button" class="tombol hitam" data-fokus data-aksi="bc-lagi">' + (lulus ? 'Set berikutnya' : 'Coba set lain') + '</button>') + '<a class="tombol" href="#/kana?skrip=' + skrip + '&m=baca">Latihan Baca</a></div>';
    S.kunci = Date.now(); fokus(); gulir();
  };
  var lewatPenulis = function (nama) { return function (b, e) { if (S.penulis && S.penulis.aksi[nama]) S.penulis.aksi[nama](b, e); }; };
  var aksi = {
    'bc-periksa': function () { if (S.kirim) S.kirim(); },
    'bc-lanjut': function () { if (Date.now() - S.kunci > 200 && S.lanjut) S.lanjut(); },
    'bc-spasi': function () { S.spasi = !S.spasi; tampilTeks(); var a = isi.querySelector('.bc-jp'), q = S.antre[S.i]; if (a && q) a.innerHTML = jp(q.kal.k); },
    'bc-bantu': function () { UI.modal({ judul: 'Petunjuk mengetik', isi: bacaPetunjuk(arah === 'a' ? 'romaji' : S.penulis && S.penulis.cara() === 'ketik' ? 'ketik' : 'papan') }); },
    'bc-lagi': function () { if (Date.now() - S.kunci > 200) ctx.muatUlang().then(function () { window.scrollTo(0, 0); }); },
    'bc-op': function (b) {
      var T = S.tanya; if (T.ok !== undefined) return; T.ok = T.ops[+b.getAttribute('data-i')] === T.benar;
      isi.querySelectorAll('.bc-op').forEach(function (x, i) { x.disabled = true; if (T.ops[i] === T.benar) x.classList.add('ok'); else if (x === b) x.classList.add('salah'); });
      isi.querySelector('.bc-tombol').innerHTML = '<button type="button" class="tombol hitam" data-aksi="bc-nilai" data-fokus>Lihat nilai</button>'; fokus();
    },
    'bc-nilai': selesai
  };
  ['bc-huruf', 'bc-hapus', 'bc-ubah', 'bc-skrip', 'bc-pilih', 'bc-cara'].forEach(function (n) { aksi[n] = lewatPenulis(n); });
  ctx.aksi(aksi); tampilSoal();
}

/* ---------- Rekam suara: hanya di perangkat, tidak pernah dikirim */
function halBacaRekam(ctx, A, st, skrip, t) {
  var D = BacaData, m = BacaMaju.isi(), kol = t === 2 ? D.cerita : D.paragraf, kal, judul;
  if (t === 1) { kal = [1, 2, 3].map(function (p) { var k = D.kalimat.filter(function (x) { return x.p === p; }), s = k.filter(function (x) { return m.pakai.a[x.id]; }); return ambilKana(s.length ? s : k, 1)[0]; }); judul = '3 kalimat'; }
  else { var pernah = kol.filter(function (x) { return m.pakai.a[x.id]; }), c = ambilKana(pernah.length ? pernah : kol, 1)[0]; kal = c.kal; judul = c.judul; }
  var S = { fase: 'siap', spasi: t < 3, romaji: false, url: '', rek: null, alur: null, jam: null, mulai: 0 }, el = function (q) { return ctx.el.querySelector(q); };
  var mati = function () { clearInterval(S.jam); if (S.rek && S.rek.state !== 'inactive') { S.batal = true; try { S.rek.stop(); } catch (e) { } } if (S.alur) S.alur.getTracks().forEach(function (x) { x.stop(); }); S.alur = null; };
  window.addEventListener('hashchange', function () { mati(); if (S.url) URL.revokeObjectURL(S.url); }, { once: true });
  ctx.el.innerHTML = kepalaSesi('Rekam suara', skrip, 'Tingkat ' + t + ' · ' + esc(D.tingkat[t - 1].judul)).replace('#/kana?skrip=' + skrip + '"', '#/kana?skrip=' + skrip + '&m=baca"').replace('Kembali ke Kana Studio', 'Kembali ke Latihan Baca') + '<div class="bc-sesi bc-t' + t + '"><div id="bc-teks"></div><div id="bc-isi" class="kartu bc-kartu" aria-live="polite"></div></div>';
  var jpr = function (ks) { return ks.map(function (x) { return esc(bacaTeks(x)); }).join(S.spasi ? '<wbr> ' : '<wbr>'); };
  var teks = function () {
    el('#bc-teks').innerHTML = '<div class="kartu lilac bc-bacaan"><div class="baris rata"><h3>' + esc(judul) + '</h3><span class="baris" style="gap:12px"><button type="button" class="bc-ganti" data-aksi="bc-romaji2">' + (S.romaji ? 'Sembunyikan romaji' : 'Lihat romaji') + '</button><button type="button" class="bc-ganti" data-aksi="bc-spasi">' + (S.spasi ? 'Tanpa spasi' : 'Tampilkan spasi') + '</button></span></div>' +
      (t === 1 || S.romaji ? kal.map(function (k) { return '<div class="bc-baris-rekam"><p class="jp bc-alinea">' + jpr(k.k) + '</p>' + (S.romaji ? '<small>' + esc(BacaMesin.romajiKalimat(k.k)) + '</small>' : '') + '</div>'; }).join('') : '<p class="jp bc-alinea">' + kal.map(function (k) { return jpr(k.k); }).join(S.spasi ? ' ' : '<wbr>') + '</p>') + '</div>';
  };
  var waktu = function (d) { return Math.floor(d / 60) + ':' + ('0' + d % 60).slice(-2); };
  var gambar = function (pesan) {
    var selesai = BacaMaju.tingkat(t).s;
    el('#bc-isi').innerHTML = S.fase === 'rekam' ? '<div class="bc-rekam"><span class="bc-lampu"></span><b id="bc-jam">0:00</b><p class="redup">Baca teks di atas sampai selesai.</p></div><div class="baris bc-tombol"><button type="button" class="tombol hitam" data-aksi="bc-henti" data-fokus>Berhenti</button></div>'
      : S.fase === 'dengar' ? '<h3>Dengarkan suaramu</h3><p class="redup kecil">Sambil melihat teksnya, cek apakah ada huruf yang terlewat atau berhenti terlalu lama.</p><audio controls src="' + S.url + '" class="bc-audio"></audio><p class="bc-tanya2">Menurutmu bagaimana?</p><div class="baris bc-tombol"><button type="button" class="tombol hitam" data-aksi="bc-lancar">Lancar</button><button type="button" class="tombol" data-aksi="bc-mulai">Masih tersendat, rekam lagi</button></div>'
      : S.fase === 'beres' ? '<h2>Tingkat ' + t + ' selesai</h2><p class="redup">' + (t < 3 ? (BacaMaju.tutup(st, t + 1, 'a') === 'bayar' ? 'Tingkat ' + (t + 1) + ' (' + esc(D.tingkat[t].judul) + ') terbuka dengan akses lifetime.' : 'Tingkat ' + (t + 1) + ' sudah terbuka: ' + esc(D.tingkat[t].judul) + '.') : 'Kamu sudah bisa membaca satu paragraf utuh.') + '</p><div class="baris bc-tombol">' + (t < 3 ? (BacaMaju.tutup(st, t + 1, 'a') === 'bayar' ? '<a class="tombol hitam" href="#/akses">Masukkan kode akses</a>' : '<a class="tombol hitam" href="#/kana?skrip=' + skrip + '&m=baca&t=' + (t + 1) + '&arah=a">Mulai Tingkat ' + (t + 1) + '</a>') : '') + '<a class="tombol" href="#/kana?skrip=' + skrip + '&m=baca">Latihan Baca</a></div>'
      : '<h3>Siap membaca keras-keras?</h3><p class="redup kecil">Baca dulu dalam hati, lalu rekam. Rekaman hanya ada di perangkat ini, tidak dikirim ke mana pun, dan hilang saat halaman ditutup.</p><p class="bc-pesan galat" role="status">' + esc(pesan || '') + '</p><div class="baris bc-tombol"><button type="button" class="tombol hitam" data-aksi="bc-mulai">Mulai rekam</button>' + (selesai ? '' : '<button type="button" class="tombol hantu" data-aksi="bc-lewati">Lewati, tidak ada mikrofon</button>') + '</div>';
  };
  ctx.aksi({
    'bc-spasi': function () { S.spasi = !S.spasi; teks(); }, 'bc-romaji2': function () { S.romaji = !S.romaji; teks(); },
    'bc-mulai': function (b) {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { S.fase = 'siap'; return gambar('Browser ini belum bisa merekam. Coba Chrome atau Safari terbaru.'); }
      if (S.minta) return; S.minta = true; b.classList.add('memuat'); UI.hentikanAudio();
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (alur) {
        S.minta = false; if (ctx.basi()) { alur.getTracks().forEach(function (x) { x.stop(); }); return; }
        var potong = []; S.alur = alur; S.batal = false; S.rek = new MediaRecorder(alur);
        S.rek.ondataavailable = function (e) { if (e.data && e.data.size) potong.push(e.data); };
        S.rek.onstop = function () { clearInterval(S.jam); alur.getTracks().forEach(function (x) { x.stop(); }); S.alur = null; if (S.batal || ctx.basi()) return; if (S.url) URL.revokeObjectURL(S.url); S.url = URL.createObjectURL(new Blob(potong, { type: S.rek.mimeType || 'audio/webm' })); S.fase = 'dengar'; gambar(); };
        S.rek.start(); S.mulai = Date.now(); S.fase = 'rekam'; gambar();
        S.jam = setInterval(function () { var d = Math.floor((Date.now() - S.mulai) / 1000), x = el('#bc-jam'); if (x) x.textContent = waktu(d); if (d >= 180 && S.rek.state !== 'inactive') S.rek.stop(); }, 250);
      }).catch(function (e) { S.minta = false; S.fase = 'siap'; gambar(e && e.name === 'NotAllowedError' ? 'Izin mikrofon ditolak. Izinkan lewat ikon gembok di samping alamat situs, lalu coba lagi.' : e && e.name === 'NotFoundError' ? 'Mikrofon tidak ditemukan di perangkat ini.' : 'Mikrofon tidak bisa dipakai. Tutup aplikasi lain yang sedang memakainya, lalu coba lagi.'); });
    },
    'bc-henti': function () { if (S.rek && S.rek.state !== 'inactive') S.rek.stop(); },
    'bc-lancar': function () { BacaMaju.tingkat(t).s = 1; BacaMaju.simpan(); S.fase = 'beres'; gambar(); },
    'bc-lewati': function () { BacaMaju.tingkat(t).s = 2; BacaMaju.simpan(); S.fase = 'beres'; gambar(); }
  });
  teks(); gambar();
}
