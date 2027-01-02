/* =====================================================================
 * hal-kana.js — Kana Studio v1.10.0 (modul pelengkap pra-N5, aditif)
 * Rute #/kana: tabel hiragana & katakana, 4 mekanik interaktif yang
 * berjalan 100% di browser (Flashcards, Stroke-Pulse & Ghost Trace,
 * Spot-the-Twin, Kana Sound-Snap), Latihan Kilat 2 menit, dan tes
 * 3 gerbang. Server hanya dipanggil 2 kali: kana.status (baca, cache)
 * dan kana.simpanSesi (sekali di akhir sesi). Aset: data/kana_assets.json.
 * ===================================================================== */
var KANA_V = '1.9.6'; /* versi aset data/kana_assets.json */
var KARTU_V = '1.9.6'; /* versi daftar gambar kartu data/kartu_gambar.json — naikkan setiap kali isi img/kana berubah */
var KanaAset = null, janjiKanaAset = null;
/* Bantu baca ekstra (dari kana.status): menampilkan bacaan kana di kartu pola. Tidak mengunci apa pun. */
var KANA_BANTU = false;
var KANA_TERTUTUP = 'Terbuka setelah akses penuh aktif';

function muatAsetKana() {
  if (KanaAset) return Promise.resolve(KanaAset);
  if (!janjiKanaAset) janjiKanaAset = Promise.all([
    fetch('./data/kana_assets.json?v=' + KANA_V).then(function (r) { if (!r.ok) throw new Error('Aset Kana Studio tidak dapat dimuat (HTTP ' + r.status + ').'); return r.json(); }),
    /* daftar gambar kartu di situs bersifat tambahan: bila gagal, kartu memakai gambar Drive atau kartu bawaan */
    fetch('./data/kartu_gambar.json?v=' + KARTU_V).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })
  ]).then(function (a) { KartuSitus.isi = (a[1] && a[1].kartu) || {}; KanaAset = siapkanAsetKana(a[0]); return KanaAset; }, function (e) { janjiKanaAset = null; throw e; });
  return janjiKanaAset;
}
function siapkanAsetKana(a) {
  a.barisDari = {}; a.dasar = { hiragana: [], katakana: [] }; a.variasi = { hiragana: [], katakana: [] };
  a.baris.forEach(function (b, i) {
    b.dasar = i < 10; b.yoon = b.kode === 'yoon';
    b.h.forEach(function (x) { a.barisDari[x] = b.kode; }); b.k.forEach(function (x) { a.barisDari[x] = b.kode; });
    (b.dasar ? a.dasar : a.variasi).hiragana = (b.dasar ? a.dasar : a.variasi).hiragana.concat(b.h);
    (b.dasar ? a.dasar : a.variasi).katakana = (b.dasar ? a.dasar : a.variasi).katakana.concat(b.k);
  });
  a.urut = { hiragana: [], katakana: [] }; a.contoh = a.contoh || {}; a.mirip = a.mirip || {};
  a.baris.forEach(function (b) { a.urut.hiragana = a.urut.hiragana.concat(b.h); a.urut.katakana = a.urut.katakana.concat(b.k); });
  Object.keys(a.huruf).forEach(function (h) { var x = a.huruf[h]; x.g = String(x.s).split(';').map(function (s) { return s.trim().split(/\s+/).map(function (p) { var v = p.split(','); return [+v[0], +v[1]]; }); }); });
  return a;
}
function kanaKeHira(s) { return String(s || '').replace(/[\u30A1-\u30F6]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }); }
function skripDari(ch) { return /[\u30A1-\u30FA]/.test(String(ch || '')) ? 'katakana' : 'hiragana'; }
function hurufBaris(A, kode, skrip) { var b = A.baris.filter(function (x) { return x.kode === kode; })[0]; return b ? (skrip === 'katakana' ? b.k : b.h) : []; }
/* v1.9.3: nama baris mengikuti tabelnya: あ行 di hiragana, ア行 di katakana */
function teksSkripKana(t, skrip) { return skrip === 'katakana' ? String(t).replace(/[\u3041-\u3096]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) + 0x60); }) : t; }
function namaBaris(b, skrip) { return teksSkripKana(b.label, skrip); }
function barisInfo(A, kode, skrip) { var b = A.baris.filter(function (x) { return x.kode === kode; })[0]; return b && skrip ? Object.assign({}, b, { label: namaBaris(b, skrip) }) : b; }
function romaji(A, ch) { return A.romaji[ch] || ''; }
/* Huruf dasar untuk dakuten/handakuten/yōon (が → か, きゃ → き) */
function hurufDasar(ch) { var c = String(ch).charAt(0), n = c.normalize ? c.normalize('NFD').charAt(0) : c; return n; }
function audioKana(st, ch) { return st && st.audio ? st.audio[kanaKeHira(ch)] || '' : ''; }
function acakKana(arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function ambilKana(arr, n) { return acakKana(arr).slice(0, n); }
/* v1.9.0: yang terbuka tanpa aktivasi bisa beda per skrip (st.buka); backend lama hanya mengirim baris_terbuka */
function barisTerbuka(st, kode, skrip) { var b = st.buka && skrip ? st.buka[skrip].baris : st.baris_terbuka; return !b || b.indexOf(kode) >= 0; }
function tesTerbuka(st, skrip) { return st.buka ? !!st.buka[skrip].tes : st.akses === 'penuh'; }
/* bobot huruf lemah (dari server) dalam pemilihan soal */
function pilihBerbobot(daftar, lemah, n) {
  var kolam = []; daftar.forEach(function (h) { kolam.push(h); if (lemah.indexOf(h) >= 0) { kolam.push(h); kolam.push(h); } });
  var out = [], lihat = {}; acakKana(kolam).forEach(function (h) { if (out.length < n && !lihat[h]) { lihat[h] = 1; out.push(h); } });
  if (out.length < n) acakKana(daftar).forEach(function (h) { if (out.length < n) out.push(h); });
  return out;
}
function lemahSkrip(st, skrip) {
  var s = st.skrip[skrip] || { baris: {} }, out = [];
  Object.keys(s.baris).forEach(function (k) { (s.baris[k].lemah || []).forEach(function (h) { if (out.indexOf(h) < 0) out.push(h); }); });
  return out;
}

/* ---------- Kurva halus (Catmull-Rom → Bézier) untuk goresan */
function jalurGores(pts) {
  if (pts.length === 2) return 'M' + pts[0][0] + ' ' + pts[0][1] + ' L' + pts[1][0] + ' ' + pts[1][1];
  var d = 'M' + pts[0][0] + ' ' + pts[0][1];
  for (var i = 0; i < pts.length - 1; i++) {
    var p0 = pts[i > 0 ? i - 1 : i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2 < pts.length ? i + 2 : i + 1];
    d += ' C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0] + ' ' + p2[1];
  }
  return d;
}
/* titik rapat sepanjang kurva (untuk validasi checkpoint) */
function rapatkanGores(pts) {
  if (pts.length === 2) { var o2 = [], n2 = Math.max(2, Math.round(jarak(pts[0], pts[1]) / 7)); for (var k = 0; k <= n2; k++) o2.push([pts[0][0] + (pts[1][0] - pts[0][0]) * k / n2, pts[0][1] + (pts[1][1] - pts[0][1]) * k / n2]); return o2; }
  var out = [pts[0]];
  for (var i = 0; i < pts.length - 1; i++) {
    var p0 = pts[i > 0 ? i - 1 : i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2 < pts.length ? i + 2 : i + 1];
    var c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6], n = Math.max(2, Math.round(jarak(p1, p2) / 7));
    for (var j = 1; j <= n; j++) { var t = j / n, u = 1 - t; out.push([u * u * u * p1[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p2[0], u * u * u * p1[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p2[1]]); }
  }
  return out;
}
function jarak(a, b) { var x = a[0] - b[0], y = a[1] - b[1]; return Math.sqrt(x * x + y * y); }
function panjangJalur(p) { var n = 0; for (var i = 1; i < p.length; i++) n += jarak(p[i - 1], p[i]); return n; }
/* Cocokkan goresan pengguna dengan goresan target: awal, akhir, arah, dan urutan checkpoint. */
var KANA_R = 15;
function cocokGores(user, target) {
  if (user.length < 2 || panjangJalur(user) < 5) return { ok: false, alasan: 'pendek' };
  var a = user[0], z = user[user.length - 1], t0 = target[0], t1 = target[target.length - 1], R = KANA_R;
  var dekat = function (p, q, r) { return jarak(p, q) <= (r || R); };
  if (!dekat(a, t0) && dekat(a, t1, R * 1.2) && dekat(z, t0, R * 1.3)) return { ok: false, alasan: 'arah' };
  if (!dekat(a, t0)) return { ok: false, alasan: 'awal' };
  if (!dekat(z, t1, R * 1.3)) return { ok: false, alasan: 'akhir' };
  var rapat = rapatkanGores(target), j = 0;
  for (var i = 0; i < rapat.length; i++) {
    var k = j, ketemu = -1;
    for (; k < user.length; k++) if (jarak(user[k], rapat[i]) <= R) { ketemu = k; break; }
    if (ketemu < 0) return { ok: false, alasan: 'bentuk' };
    j = ketemu;
  }
  for (var m = 0; m < user.length; m += 2) { var dmin = 1e9; for (var r = 0; r < rapat.length; r++) dmin = Math.min(dmin, jarak(user[m], rapat[r])); if (dmin > R * 1.7) return { ok: false, alasan: 'bentuk' }; }
  return { ok: true };
}

/* ---------- SVG huruf: kerangka goresan (hantu/benda) + hiasan + glyph font */
function kerangkaSvg(h, warna, tebal, kelas) { return h.g.map(function (g, i) { return '<path class="' + (kelas || '') + '" data-g="' + i + '" d="' + jalurGores(g) + '" fill="none" stroke="' + warna + '" stroke-width="' + tebal + '" stroke-linecap="round" stroke-linejoin="round"/>'; }).join(''); }
function glyphSvg(ch, warna) { return '<text x="50" y="84" font-size="90" text-anchor="middle" fill="' + (warna || 'var(--ink)') + '" style="font-family:var(--f-jp);font-weight:500">' + esc(ch) + '</text>'; }

/* ---------- v1.7.0 Flashcards (pengganti Morph-Story)
 * Depan bawaan (v1.9.1): hanya huruf besar di tengah dan romaji di bawahnya. Kata kunci & cerita hanya tampil bila ditulis admin.
 *        Bila admin mengunggah gambar depan, gambar itu tampil utuh sebagai muka kartu.
 * Belakang: huruf besar, 6 contoh kata, urutan goresan, nomor kartu, jenis huruf, huruf mirip.
 *        Bila admin mengunggah gambar belakang, gambar itu yang tampil.
 * Status "hafal" disimpan di perangkat (localStorage per akun) — tanpa panggilan server. */
var KECIL_KE_BESAR = { 'ゃ': 'や', 'ゅ': 'ゆ', 'ょ': 'よ', 'ャ': 'ヤ', 'ュ': 'ユ', 'ョ': 'ヨ' };
var HafalKana = {
  kunci: function () { return 'kn_hafal_' + ((window.Sesi && Sesi.uid) || 'tamu'); },
  peta: function () { try { return JSON.parse(localStorage.getItem(this.kunci()) || '{}') || {}; } catch (e) { return {}; } },
  ada: function (ch) { return !!this.peta()[ch]; },
  setel: function (ch, v) { var p = this.peta(); if (v) p[ch] = 1; else delete p[ch]; try { localStorage.setItem(this.kunci(), JSON.stringify(p)); } catch (e) { } }
};
/* v1.9.3: centang "sudah kukuasai" per baris, untuk memilih bahan latihan interaktif. Disimpan di perangkat (localStorage per akun)
 * seperti "Sudah hafal". Tanpa pilihan sendiri, baris yang nilainya sudah Dikuasai di server dianggap tercentang. */
var BarisKuasai = {
  kunci: function () { return 'kn_baris_' + ((window.Sesi && Sesi.uid) || 'tamu'); },
  peta: function () { try { return JSON.parse(localStorage.getItem(this.kunci()) || '{}') || {}; } catch (e) { return {}; } },
  dariNilai: function (st, skrip, kode) { var b = st.skrip[skrip] && st.skrip[skrip].baris[kode]; return !!b && b.status === 'kuasai'; },
  ada: function (st, skrip, kode) { var v = (this.peta()[skrip] || {})[kode]; return v === undefined ? this.dariNilai(st, skrip, kode) : !!v; },
  setel: function (st, skrip, kode, v) {
    var p = this.peta(), s = p[skrip] = p[skrip] || {};
    if (v === this.dariNilai(st, skrip, kode)) delete s[kode]; else s[kode] = v ? 1 : 0;
    try { localStorage.setItem(this.kunci(), JSON.stringify(p)); } catch (e) { }
  }
};
/* Baris untuk latihan gabungan. sudah = semua yang dicentang. belum = baris dasar yang belum dicentang;
 * dakuten & yōon baru ikut setelah semua baris dasar dicentang, supaya pemula tidak langsung mendapat 100 huruf. */
function barisGabungan(A, st, skrip, lingkup) {
  var buka = A.baris.filter(function (b) { return barisTerbuka(st, b.kode, skrip); }), pilih = function (d, mau) { return d.filter(function (b) { return BarisKuasai.ada(st, skrip, b.kode) === mau; }); };
  if (lingkup === 'sudah') return pilih(buka, true);
  var dasar = pilih(buka.filter(function (b) { return b.dasar; }), false);
  return dasar.length ? dasar : pilih(buka.filter(function (b) { return !b.dasar; }), false);
}
/* bahan satu latihan: satu baris (kode biasa) atau gabungan ("belum" / "sudah") dalam bentuk yang sama dengan barisInfo */
function bahanLatihan(A, st, skrip, kode) {
  if (kode !== 'belum' && kode !== 'sudah') return barisInfo(A, kode, skrip);
  var d = barisGabungan(A, st, skrip, kode); if (!d.length) return null;
  var kumpul = function (k) { return d.reduce(function (a, b) { return a.concat(b[k]); }, []); };
  return { kode: kode, label: (kode === 'belum' ? 'Belum dikuasai' : 'Sudah dikuasai') + ' · ' + d.length + ' baris', h: kumpul('h'), k: kumpul('k'), dasar: d.some(function (b) { return b.dasar; }), yoon: d.every(function (b) { return b.yoon; }), gabungan: d };
}
/* が → { dasar: か, tanda: tenten }, きゃ → { dasar: き, kecil: ゃ }, ぎょ → { dasar: き, tanda: tenten, kecil: ょ } */
function infoVarian(ch) {
  var c0 = String(ch).charAt(0), nfd = c0.normalize ? c0.normalize('NFD') : c0;
  return { awal: c0, dasar: nfd.charAt(0), tanda: nfd.indexOf('\u3099') > 0 ? 'tenten' : nfd.indexOf('\u309A') > 0 ? 'maru' : '', kecil: ch.length === 2 ? ch.charAt(1) : '' };
}
/* v1.9.0: gambar kartu dari Drive diminta selebar 700 px (kartu tampil ≤ 340 px), otomatis untuk semua gambar yang sudah diunggah */
function gambarRingan(u) { return /^https:\/\/drive\.google\.com\/thumbnail\?/.test(u || '') ? u.replace(/([?&]sz=)w\d+/, '$1w700') : u || ''; }
/* pramuat: gambar kartu berikutnya sudah terunduh sebelum kartunya dibuka. Disimpan di memori agar tidak diunduh dua kali. */
var GbrKartu = {
  peta: {},
  siap: function (u) { var g = this.peta[u]; return !!(g && g.complete && g.naturalWidth); },
  muat: function (daftar) { var p = this.peta; daftar.forEach(function (u) { if (!u || p[u]) return; var g = new Image(); g.decoding = 'async'; g.onerror = function () { delete p[u]; }; g.src = u; p[u] = g; }); }
};
/* v1.9.4: gambar kartu yang disimpan bersama situs (Vercel): img/kana, dibuat alat/siapkan_kartu.py.
 * Urutan pakai: 1) gambar yang diunggah admin sejak v1.9.4, 2) gambar situs, 3) gambar Drive lama, 4) kartu bawaan. */
var KartuSitus = {
  isi: {},
  url: function (ch, sisi) { var f = (this.isi[ch] || [])[sisi ? 1 : 0]; return f ? './img/kana/' + f : ''; },
  /* tautan Drive bentuk lama (thumbnail?id=…); unggahan baru memakai thumbnail?sz=…&id=… sehingga dapat dibedakan tanpa mengubah server */
  lama: function (u) { return /^https:\/\/drive\.google\.com\/thumbnail\?id=/.test(u || ''); },
  pakai: function (ch, sisi, u) { var s = this.url(ch, sisi); return s && (!u || this.lama(u)) ? s : gambarRingan(u); },
  /* ID Drive di tautan → bentuk baru */
  tautanBaru: function (v) { var m = String(v || '').match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=|thumbnail\?id=)([\w-]{20,})/); return m ? 'https://drive.google.com/thumbnail?sz=w700&id=' + m[1] : v; }
};
function gambarKartuUrl(st, ch) { var o = (st && st.kartu && st.kartu[ch]) || {}; return [KartuSitus.pakai(ch, 0, o.gd), KartuSitus.pakai(ch, 1, o.gb)]; }
function dataKartu(A, st, ch) {
  var v = infoVarian(ch), varian = !A.huruf[ch], h = A.huruf[ch] || A.huruf[v.dasar] || null, o = (st && st.kartu && st.kartu[ch]) || {}, rom = romaji(A, ch);
  var s = skripDari(ch);
  return { ch: ch, skrip: s, romaji: rom, kk: o.kk || '', cr: o.cr || '', contoh: o.contoh || A.contoh[ch] || [], gd: KartuSitus.pakai(ch, 0, o.gd), gb: KartuSitus.pakai(ch, 1, o.gb), cd: gambarRingan(o.gd), cb: gambarRingan(o.gb),
    nomor: A.urut[s].indexOf(ch) + 1, mirip: A.mirip[ch] || [], h: h, v: v, varian: varian, w: h ? A.warna[h.w] || '#2170E4' : '#2170E4', url: audioKana(st, ch) };
}
/* Urutan goresan: satu kotak per langkah, goresan terbaru berwarna. Huruf varian: goresan dasar → tenten/maru → huruf kecil. */
function urutanGoresHtml(A, ch, warna) {
  var v = infoVarian(ch), h0 = A.huruf[v.awal] || A.huruf[v.dasar], kecil = v.kecil ? A.huruf[KECIL_KE_BESAR[v.kecil]] : null;
  if (!h0) return '<span class="redup kecil">Belum tersedia untuk huruf ini.</span>';
  var tfDasar = kecil ? 'translate(0 4) scale(.7)' : v.tanda ? 'translate(0 9) scale(.86)' : '', gs = h0.g.map(function (g) { return { d: jalurGores(g), tf: tfDasar }; }), nDasar = gs.length;
  if (v.tanda === 'tenten') gs.push({ d: kecil ? 'M64 8 L68 19' : 'M80 7 L85 19', tf: '' }, { d: kecil ? 'M73 5 L77 16' : 'M90 4 L95 16', tf: '' });
  if (v.tanda === 'maru') gs.push({ d: kecil ? 'M70 12 m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0' : 'M88 12 m-6 0 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0', tf: '' });
  if (kecil) kecil.g.forEach(function (g) { gs.push({ d: jalurGores(g), tf: 'translate(58 50) scale(.42)' }); });
  var bingkai = [], mulai = gs.length > 6 ? nDasar : 1;
  for (var k = mulai; k <= gs.length; k++) bingkai.push(k);
  return bingkai.map(function (k) {
    return '<svg viewBox="0 0 100 100" class="kf-g" aria-hidden="true"><path class="kf-g-bantu" d="M50 3V97M3 50H97"/>' + gs.slice(0, k).map(function (x, i) {
      return '<path d="' + x.d + '"' + (x.tf ? ' transform="' + x.tf + '"' : '') + ' fill="none" stroke="' + (i === k - 1 ? warna : 'var(--ink)') + '" stroke-width="3.6" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/>';
    }).join('') + '</svg>';
  }).join('');
}
function kartuHtml(A, st, ch, opsi) {
  opsi = opsi || {};
  var k = dataKartu(A, st, ch), hafal = HafalKana.ada(ch), nm = k.skrip === 'katakana' ? 'Katakana' : 'Hiragana';
  var kata = k.contoh.length ? '<ol class="kf-kata">' + k.contoh.slice(0, 6).map(function (x) { return '<li><span class="jp">' + esc(x[0]) + '</span>' + (x[1] ? '<small>' + esc(x[1]) + '</small>' : '') + '</li>'; }).join('') + '</ol>'
    : '<p class="kf-kosong">Huruf ini jarang dipakai dalam kata sehari-hari.</p>';
  var kaki = k.varian ? 'dari <span class="jp">' + esc(k.v.kecil ? k.v.awal : k.v.dasar) + '</span>' : k.mirip.length ? '≠ <span class="jp">' + k.mirip.map(esc).join(' ') + '</span>' : '';
  var depan = '<div class="kf-muka kf-depan' + (k.gd ? (GbrKartu.siap(k.gd) ? ' ada-gbr' : ' tunggu-gbr') : '') + '"><div class="kf-isi">' +
    '<span class="kf-huruf jp' + (ch.length > 1 ? ' dua' : '') + '">' + esc(ch) + '</span><span class="kf-rom">' + esc(k.romaji) + '</span>' +
    /* selama gambar diunduh, muka kartu tetap polos; teks admin hanya untuk kartu tanpa gambar */
    (k.kk && !k.gd ? '<p class="kf-kunci">“' + esc(k.kk) + '”</p>' : '') + (k.cr && !k.gd ? '<p class="kf-cerita">' + esc(k.cr) + '</p>' : '') +
    '</div>' + (k.gd ? '<img class="kf-gbr" src="' + esc(k.gd) + '"' + (k.cd && k.cd !== k.gd ? ' data-cadangan="' + esc(k.cd) + '"' : '') + ' alt="' + esc('Kartu depan ' + ch + (k.kk ? ': ' + k.kk : '')) + '" decoding="async" fetchpriority="high">' : '') + '</div>';
  var belakang = '<div class="kf-muka kf-belakang' + (k.gb ? (GbrKartu.siap(k.gb) ? ' ada-gbr' : ' tunggu-gbr') : '') + '"><div class="kf-isi">' +
    '<span class="kf-b-huruf jp' + (ch.length > 1 ? ' dua' : '') + '" style="color:' + k.w + '">' + esc(ch) + '</span>' + kata +
    '<div class="kf-urut"><span class="kf-label">Urutan goresan</span><div class="kf-gores">' + urutanGoresHtml(A, ch, k.w) + '</div></div>' +
    '<div class="kf-kaki"><b>KARTU ' + k.nomor + '</b><span class="kf-jenis">' + nm + '</span><span class="kf-mirip">' + kaki + '</span><i class="kf-lubang" aria-hidden="true"></i></div>' +
    '</div>' + (k.gb ? '<img class="kf-gbr" src="' + esc(k.gb) + '"' + (k.cb && k.cb !== k.gb ? ' data-cadangan="' + esc(k.cb) + '"' : '') + ' alt="' + esc('Kartu belakang ' + ch) + '" decoding="async">' : '') + '</div>';
  return '<div class="kf" data-ch="' + esc(ch) + '"><div class="kf-adegan"><div class="kf-kartu" role="button" tabindex="0" aria-label="' + esc('Kartu ' + ch + ', sisi depan. Ketuk untuk membalik.') + '">' + depan + belakang + '</div></div>' +
    '<div class="kf-alat">' + (k.url ? '<button type="button" class="tombol kecil lembut" data-kf="dengar" data-url="' + esc(k.url) + '">' + ik('speaker') + 'Dengar</button>' : '<span class="kecil redup" title="Admin membuat audio di Materi & Impor → Audio & uji (bab KANA)">' + ik('headphones', 'ik-kecil') + ' Audio sedang disiapkan</span>') +
    '<button type="button" class="tombol kecil" data-kf="balik">' + ik('balik') + 'Balik kartu</button>' +
    '<button type="button" class="tombol kecil kf-hafal-t' + (hafal ? ' on' : '') + '" data-kf="hafal" aria-pressed="' + hafal + '">' + ik('cek') + 'Sudah hafal</button>' +
    (opsi.tulis && A.huruf[ch] ? '<a class="tombol kecil hantu" href="#/kana?skrip=' + k.skrip + '&m=trace&baris=' + esc(A.barisDari[ch]) + '&h=' + encodeURIComponent(ch) + '">' + ik('pena') + 'Latih tulis</a>' : '') + '</div></div>';
}
function pasangKartu(el, saatHafal) {
  if (window.UI && UI.siapkanAudio) UI.siapkanAudio(el);
  el.querySelectorAll('.kf').forEach(function (w) {
    if (w._kf) return; w._kf = 1;
    var kartu = w.querySelector('.kf-kartu'), ch = w.getAttribute('data-ch');
    function balik() {
      var b = !kartu.classList.contains('terbalik'); kartu.classList.toggle('terbalik', b);
      kartu.setAttribute('aria-label', 'Kartu ' + ch + ', sisi ' + (b ? 'belakang' : 'depan') + '. Ketuk untuk membalik.');
    }
    function setHafal(v) {
      HafalKana.setel(ch, v);
      w.querySelectorAll('[data-kf="hafal"]').forEach(function (b) { b.classList.toggle('on', v); b.setAttribute('aria-pressed', v ? 'true' : 'false'); });
      document.querySelectorAll('.kn-h[data-h="' + ch + '"]').forEach(function (b) { b.classList.toggle('hafal', v); });
      if (saatHafal) saatHafal(ch, v);
    }
    kartu.addEventListener('click', function (e) { if (e.target.closest('[data-kf]')) return; balik(); });
    kartu.addEventListener('keydown', function (e) { if (e.target === kartu && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); balik(); } });
    w.addEventListener('click', function (e) {
      var b = e.target.closest('[data-kf]'); if (!b || !w.contains(b)) return;
      var a = b.getAttribute('data-kf'); e.stopPropagation();
      if (a === 'balik') balik(); else if (a === 'hafal') setHafal(!HafalKana.ada(ch)); else if (a === 'dengar') UI.putar(b.getAttribute('data-url'), b);
    });
    w.querySelectorAll('img.kf-gbr').forEach(function (img) {
      /* v1.9.0: selama gambar diunduh, kartu bawaan tetap tampil; gambar menggantikannya setelah siap */
      function gagal() {
        var m = img.parentNode, c = img.getAttribute('data-cadangan');
        if (c) { img.removeAttribute('data-cadangan'); img.src = c; return; } /* gambar situs tidak ada → pakai gambar Drive */
        if (m) m.classList.remove('ada-gbr', 'tunggu-gbr'); img.remove();
      }
      function siap() { var m = img.parentNode; if (m) { m.classList.add('ada-gbr'); m.classList.remove('tunggu-gbr'); } }
      img.addEventListener('load', siap); img.addEventListener('error', gagal);
      if (img.complete && img.src) { if (img.naturalWidth) siap(); else gagal(); }
    });
  });
}
function bukaKartu(A, st, ch) {
  UI.modal({ judul: 'Flashcard · ' + ch, isi: kartuHtml(A, st, ch, { tulis: true }), siap: function (el) { pasangKartu(el); } });
}

/* ---------- Simpan satu sesi (SATU panggilan) */
function simpanSesiKana(p) { return T('kana.simpanSesi', p, { sesudah: [['kana.status', {}]] }); }
function catatKana(peta, ch, jenis) { var v = peta[ch] || (peta[ch] = [0, 0, 0]); v[jenis === 'benar' ? 0 : jenis === 'salah' ? 1 : 2]++; }
function lencanaKana(st) { return st && st.kana_ready ? '<span class="lencana hijau kn-ready">' + ik('cek', 'ik-kecil') + 'Kana Ready</span>' : ''; }

/* ---------- Rute */
/* beranda Kana ikut segar di latar; selama sesi latihan/tes tidak (agar tidak mengganggu) */
Router.daftar('kana', { judul: 'Kana Studio', peran: ['siswa', 'admin'], get tanpaSegar() { var k = Router.kini; return !!(k && k.id === 'kana' && k.q && (k.q.m || k.q.tes)); }, muat: function () { return [['kana.status', {}]]; }, render: function (ctx) {
  var q = ctx.q, skrip = q.skrip === 'katakana' ? 'katakana' : 'hiragana';
  return Promise.all([muatAsetKana(), Q('kana.status', {}, { paksa: !!ctx.st.segarkan }).catch(function (e) { return { _galat: e }; })]).then(function (r) {
    if (ctx.basi()) return;
    var A = r[0], st = r[1]; ctx.st.segarkan = false;
    if (st._galat) {
      var e = st._galat;
      ctx.el.innerHTML = '<div class="judul-hal"><h1>Kana Studio</h1></div><div class="kartu pink"><h3>' + ik('peringatan', 'ik-kecil') + ' Kana Studio belum siap</h3><p class="redup" style="margin-top:6px">' +
        esc(e.code === 'NOT_FOUND' ? 'Backend Apps Script masih versi lama. Admin perlu menempel berkas v1.5.0 (termasuk Logika_Kana.gs), menjalankan setupAppEnvironment, lalu Kelola deployment → Versi baru.' : e.message) + '</p><a class="tombol" style="margin-top:12px" href="#/jalur">Kembali ke Jalur Belajar</a></div>';
      return;
    }
    KANA_BANTU = !!st.bantu_baca_ekstra;
    if (q.tes) return halTesKana(ctx, A, st, skrip, q.tes);
    if (q.m === 'aturan') return halAturanKana(ctx, A, st, skrip);
    if (q.m === 'baca' && window.halBaca) return halBaca(ctx, A, st, skrip); /* v1.9.8: hal-baca.js */
    if (q.m) return halLatihanKana(ctx, A, st, skrip, q.m, q.baris || 'a');
    return halBerandaKana(ctx, A, st, skrip);
  }, function (e) {
    ctx.el.innerHTML = '<div class="judul-hal"><h1>Kana Studio</h1></div><div class="kartu pink"><p>' + esc(e.message) + '</p><button class="tombol" style="margin-top:12px" onclick="location.reload()">Muat ulang</button></div>';
  });
} });

/* ---------- Beranda Kana Studio */
var MEKANIK_KANA = [
  ['kartu', 'Flashcards', 'Kartu huruf: balik untuk contoh kata dan urutan goresan.', 'kartu', 'peach'],
  ['trace', 'Stroke-Pulse & Ghost Trace', 'Ikuti denyut goresan: arah dan urutan diperiksa.', 'pena', 'lavender'],
  ['twin', 'Spot-the-Twin', 'Dengar bunyinya, cari hurufnya di antara yang mirip.', 'mata', 'mint'],
  ['snap', 'Kana Sound-Snap', 'Dengar dulu, pilih keluarga baris, lalu hurufnya.', 'headphones', 'biru']
];
function halBerandaKana(ctx, A, st, skrip) {
  var sk = st.skrip[skrip], g = sk.gerbang, belumAktif = st.akses !== 'penuh', tesBuka = tesTerbuka(st, skrip), lingkup = 'belum';
  /* v1.9.6: bahan latihan selalu mengikuti centang di tabel. Awalnya "belum"; bila semua baris sudah dicentang, "sudah" */
  var tentukanLingkup = function () { var n = { belum: barisGabungan(A, st, skrip, 'belum').length, sudah: barisGabungan(A, st, skrip, 'sudah').length }, l = (ctx.st.lingkup || {})[skrip] || 'belum'; lingkup = n[l] ? l : l === 'belum' ? 'sudah' : 'belum'; return n; };
  tentukanLingkup();
  var lemah = lemahSkrip(st, skrip), hafal = HafalKana.peta();
  var statusBaris = function (kode) { var b = sk.baris[kode]; if (!barisTerbuka(st, kode, skrip)) return '<span class="kn-gembok" title="' + KANA_TERTUTUP + '">' + ik('gembok') + '</span>'; return b ? '<span class="lencana ' + (b.status === 'kuasai' ? 'hijau' : 'kuning') + ' polos">' + (b.status === 'kuasai' ? 'Dikuasai' : b.skor + '%') + '</span>' : '<span class="redup kecil">Baru</span>'; };
  var barisHtml = function (b) {
    var buka = barisTerbuka(st, b.kode, skrip), daftar = skrip === 'katakana' ? b.k : b.h;
    var cek = buka && BarisKuasai.ada(st, skrip, b.kode), nama = namaBaris(b, skrip);
    return '<div class="kn-baris' + (buka ? '' : ' terkunci') + '" data-baris="' + b.kode + '"><button type="button" class="kn-cek" role="checkbox" aria-checked="' + cek + '" aria-label="' + esc(nama + ' sudah kukuasai') + '" data-aksi="centang" data-b="' + b.kode + '"' + (buka ? '' : ' disabled') + '><span>' + ik('cek') + '</span></button><button type="button" class="kn-label" data-aksi="centang" data-b="' + b.kode + '" tabindex="-1"' + (buka ? '' : ' disabled') + '><b class="jp">' + esc(nama) + '</b></button><div class="kn-huruf-baris' + (b.yoon ? ' yoon' : '') + '">' +
      daftar.map(function (x) { var lm = lemah.indexOf(x) >= 0; return '<button class="kn-h' + (lm ? ' lemah' : '') + (hafal[x] ? ' hafal' : '') + '" data-aksi="huruf" data-h="' + esc(x) + '"' + (buka ? '' : ' disabled') + ' aria-label="' + esc(x + ' ' + romaji(A, x)) + '"><span class="jp">' + esc(x) + '</span><small>' + esc(romaji(A, x)) + '</small></button>'; }).join('') +
      '</div>' + statusBaris(b.kode) + '</div>';
  };
  var gerbangHtml = function (k, i) {
    var o = g[k], info = A.gerbang[k], sebelum = i ? g['G' + i] : { status: 'lulus' }, buka = tesBuka && sebelum && sebelum.status === 'lulus';
    var stt = o ? (o.status === 'lulus' ? '<span class="lencana hijau">Lulus · ' + o.skor + '%</span>' : '<span class="lencana kuning">Terbaik ' + o.skor + '% · perlu ' + info.ambang + '%</span>') : '<span class="redup kecil">Belum dicoba</span>';
    return '<div class="kn-gerbang' + (o && o.status === 'lulus' ? ' lulus' : '') + '"><span class="kn-no">' + (i + 1) + '</span><div style="flex:1;min-width:0"><b>' + esc(info.judul) + '</b><p class="redup kecil">' + esc(teksSkripKana(info.ket, skrip)) + ' ' + info.soal + ' soal · ' + (info.menit || 15) + ' menit · lulus ≥ ' + info.ambang + '%.</p>' + stt + '</div>' +
      (buka ? '<a class="tombol ' + (o && o.status === 'lulus' ? '' : 'hitam') + ' kecil" href="#/kana?skrip=' + skrip + '&tes=' + k + '">' + (o ? 'Ulangi' : 'Mulai') + '</a>' : '<span class="kn-gembok" title="' + (!tesBuka ? KANA_TERTUTUP : 'Lulus gerbang sebelumnya dulu') + '">' + ik('gembok') + '</span>') + '</div>';
  };
  var dasar = A.baris.filter(function (b) { return b.dasar; }), variasi = A.baris.filter(function (b) { return !b.dasar; });
  /* kartu Latihan interaktif: digambar ulang sendiri saat centang atau pilihan berubah, tanpa memuat ulang halaman */
  var latihanHtml = function () {
    var n = tentukanLingkup(), kode = lingkup, info = bahanLatihan(A, st, skrip, kode), hf = skrip === 'katakana' ? info.k : info.h;
    var tab = [['belum', 'Belum dikuasai', n.belum], ['sudah', 'Sudah dikuasai', n.sudah]];
    var ket = '<b>' + hf.length + ' huruf</b> dari ' + info.gabungan.length + ' baris: <span class="jp">' + info.gabungan.map(function (b) { return esc((skrip === 'katakana' ? b.k : b.h)[0]); }).join('・') + '</span>';
    return '<h2>Latihan interaktif</h2><div class="segmen kn-lingkup" role="group" aria-label="Huruf yang dilatih">' + tab.map(function (t) { return '<button type="button" data-aksi="lingkup" data-l="' + t[0] + '" aria-pressed="' + (lingkup === t[0]) + '" class="' + (lingkup === t[0] ? 'aktif' : '') + '"' + (t[2] ? '' : ' disabled') + '>' + esc(t[1]) + '<span class="n">' + t[2] + '</span></button>'; }).join('') + '</div><p class="redup kecil kn-lingkup-ket" aria-live="polite">' + ket + '</p><div class="kn-mekanik">' +
      MEKANIK_KANA.map(function (m) {
        var tanpaGores = m[0] === 'trace' && !info.dasar;
        return '<a class="kn-mk ' + m[4] + (tanpaGores ? ' mati' : '') + '" href="' + (tanpaGores ? '#/kana?skrip=' + skrip + '&m=kartu&baris=' + kode : '#/kana?skrip=' + skrip + '&m=' + m[0] + '&baris=' + kode) + '"><span class="ik">' + ik(m[3]) + '</span><b>' + m[1] + '</b><small>' + (tanpaGores ? 'Goresan tersedia untuk 46 huruf dasar; varian dipelajari lewat Flashcards.' : m[2]) + '</small></a>';
      }).join('') + '</div><a class="tombol lembut penuh" style="margin-top:12px" href="#/kana?skrip=' + skrip + '&m=kilat&baris=' + kode + '">' + ik('kilat') + 'Latihan Kilat 2 menit</a>';
  };
  ctx.el.innerHTML = '<div class="judul-hal"><div><h1>Kana Studio</h1><p class="redup" style="margin-top:4px;font-size:15px">' + (st.wajib ? (st.pembuka ? (st.pembuka.terbuka ? 'Bab ' + esc(st.pembuka.nomor) + ' sudah terbuka · lulus semua gerbang sebelum bab berikutnya' : 'Langkah pertamamu · lulus Gerbang 1 hiragana untuk membuka Bab ' + esc(st.pembuka.nomor)) : 'Langkah pertamamu · lulus semua gerbang untuk membuka alur N5') : 'Modul pelengkap pra-N5 · hiragana & katakana') + '</p></div><div class="kanan-atas"><div class="tab-pil">' +
    ['hiragana', 'katakana'].map(function (s) { return '<a href="#/kana?skrip=' + s + '" class="' + (s === skrip ? 'aktif' : '') + '">' + (s === 'hiragana' ? 'Hiragana あ' : 'Katakana ア') + (st.skrip[s].lulus ? ' ✓' : '') + '</a>'; }).join('') + '</div></div></div>' +
    (belumAktif ? bannerKanaGratis(st, skrip) : '') +
    (st.wajib && tesBuka ? kartuLangkahKana(A, st, skrip, belumAktif) : '') +
    '<div class="kn-ringkas kartu lilac"><div class="baris rata" style="gap:12px"><div class="baris" style="gap:10px"><span class="logo-bulat" style="background:#fff;color:var(--a-ungu2)">' + ik('pena') + '</span><div><h3>' + (st.kana_ready ? 'Kana Ready — siap membaca materi N5' : 'Progres ' + (skrip === 'hiragana' ? 'hiragana' : 'katakana')) + '</h3><p class="redup kecil">' + sk.dikuasai + ' dari ' + dasar.length + ' baris dasar dikuasai · ' +
    ['G1', 'G2', 'G3'].map(function (k) { return k + ' ' + (g[k] && g[k].status === 'lulus' ? '✓' : '·'); }).join('  ') + '</p></div></div>' + lencanaKana(st) + '</div>' +
    (st.bantu_baca_ekstra && !st.wajib ? '<p class="kecil" style="margin-top:10px">' + ik('info', 'ik-kecil') + ' <b>Bantu baca ekstra aktif:</b> bacaan kana ditampilkan di contoh kalimat bab. Selesaikan 3 gerbang hiragana & katakana untuk badge Kana Ready.</p>' : '') + '</div>' +
    pintuAturan(skrip) +
    (window.pintuBaca ? pintuBaca(st, skrip) : '') +
    '<div class="kn-dua"><div class="kartu"><div class="baris rata"><h2>Tabel ' + skrip + '</h2><span class="redup kecil">Ketuk huruf untuk membuka flashcard</span></div><p class="kn-ket"><b>Centang baris yang sudah kamu kuasai.</b> Semua latihan interaktif mengikuti centang ini: pilih melatih yang belum atau yang sudah dikuasai. Baris yang nilainya sudah Dikuasai tercentang otomatis.</p><div class="kn-tabel">' + dasar.map(barisHtml).join('') + '</div>' +
    '<details class="kn-variasi"' + (barisTerbuka(st, 'ga', skrip) && dasar.every(function (b) { return BarisKuasai.ada(st, skrip, b.kode); }) ? ' open' : '') + '><summary>Dakuten, handakuten & yōon</summary><div class="kn-tabel">' + variasi.map(barisHtml).join('') + '</div></details></div>' +
    '<div class="tumpuk"><div class="kartu" id="kn-latih">' + latihanHtml() + '</div>' +
    '<div class="kartu"><h2>Tes 3 gerbang</h2><p class="redup kecil" style="margin:4px 0 10px">"Saya belum tahu" tidak mengurangi nilai. Gagal 3× beruntun di satu baris → tawaran Latihan Kilat.</p>' + ['G1', 'G2', 'G3'].map(gerbangHtml).join('') + '</div>' +
    (lemah.length ? '<div class="kartu peach"><h3>Huruf yang perlu diulang</h3><div class="baris" style="margin-top:10px;gap:8px">' + lemah.slice(0, 12).map(function (x) { return '<button class="kn-chip jp" data-aksi="huruf" data-h="' + esc(x) + '">' + esc(x) + ' <small>' + esc(romaji(A, x)) + '</small></button>'; }).join('') + '</div></div>' : '') +
    '</div></div>';
  var setLingkup = function (l) { (ctx.st.lingkup = ctx.st.lingkup || {})[skrip] = l; };
  var segarkanLatihan = function () { ctx.el.querySelector('#kn-latih').innerHTML = latihanHtml(); };
  ctx.aksi({
    huruf: function (b) { bukaKartu(A, st, b.getAttribute('data-h')); },
    lingkup: function (b) { var l = b.getAttribute('data-l'); setLingkup(l); segarkanLatihan(); var x = ctx.el.querySelector('[data-aksi="lingkup"][data-l="' + l + '"]'); if (x) x.focus({ preventScroll: true }); },
    centang: function (b) {
      /* kotak centang dan nama barisnya sama-sama mengubah centang */
      var kode = b.getAttribute('data-b'), kotak = ctx.el.querySelector('.kn-cek[data-b="' + kode + '"]'), v = kotak.getAttribute('aria-checked') !== 'true';
      BarisKuasai.setel(st, skrip, kode, v); kotak.setAttribute('aria-checked', v ? 'true' : 'false');
      segarkanLatihan();
    }
  });
}

/* ---------- Kerangka halaman sesi */
function kepalaSesi(judul, skrip, sub) {
  return '<div class="judul-hal kn-kepala"><a class="bulat lembut" href="#/kana?skrip=' + skrip + '" aria-label="Kembali ke Kana Studio">' + ik('panah-kiri') + '</a><div style="flex:1;min-width:0"><h1 style="font-size:28px">' + esc(judul) + '</h1>' + (sub ? '<p class="redup" style="margin-top:2px">' + sub + '</p>' : '') + '</div></div>';
}
/* nilai (opsional) = { benar, soal }: cincin menghitung per soal, bukan per huruf (dipakai tes gerbang) */
function ringkasSesiHtml(A, st, skrip, hasil, judul, ekstra, nilai) {
  var n = 0, b = 0, tt = 0, lemah = [];
  Object.keys(hasil).forEach(function (h) { var v = hasil[h]; n += v[0] + v[1] + v[2]; b += v[0]; tt += v[2]; if (v[1] + v[2] > v[0]) lemah.push(h); });
  var kosong = !n; if (nilai) { n = nilai.soal; b = nilai.benar; }
  var persen = n ? Math.round(b / n * 100) : 0;
  return '<div class="kartu kn-hasil"><div class="grid g2" style="align-items:center"><div style="display:grid;place-items:center">' + UI.cincin(persen, 150, persen >= 80 ? '#22C55E' : '#F59E0B', persen + '%', b + '/' + n + ' benar') + '</div><div class="tumpuk" style="gap:10px"><h2>' + esc(judul) + '</h2>' +
    '<p class="redup">' + (tt ? tt + ' kali "Saya belum tahu" — tidak mengurangi nilai. ' : '') + (lemah.length ? 'Ulangi huruf ini: ' : kosong ? 'Belum ada soal yang dijawab.' : nilai && b < n ? 'Huruf yang sudah dijawab lancar.' : 'Semua huruf lancar. Mantap!') + '</p>' +
    (lemah.length ? '<div class="baris" style="gap:8px">' + lemah.slice(0, 10).map(function (x) { return '<button class="kn-chip jp" data-aksi="huruf" data-h="' + esc(x) + '">' + esc(x) + ' <small>' + esc(romaji(A, x)) + '</small></button>'; }).join('') + '</div>' : '') +
    (ekstra || '') + '<div class="baris" style="gap:8px;margin-top:6px"><button class="tombol hitam" data-aksi="ulang">' + ik('ulang') + 'Ulangi</button><a class="tombol" href="#/kana?skrip=' + skrip + '">Kana Studio</a></div><p class="kecil redup" id="kn-simpan" aria-live="polite">Menyimpan…</p></div></div></div>';
}
function simpanDanTampil(ctx, A, st, skrip, payload, hasil, judul) {
  var simpan = ctx.el.querySelector('#kn-simpan');
  if (!Object.keys(hasil).length) { if (simpan) simpan.textContent = 'Tidak ada jawaban untuk disimpan.'; return; }
  payload.skrip = skrip; payload.huruf = hasil;
  simpanSesiKana(payload).then(function (r) {
    if (simpan) simpan.innerHTML = ik('cek', 'ik-kecil') + ' Tersimpan' + (r.kana_ready ? ' · <b>Kana Ready</b>' : '');
  }, function (e) { if (simpan) simpan.innerHTML = '<span class="galat">' + esc(e.message) + '</span>'; });
}

/* =====================================================================
 * v1.8.9 — Aturan baca & tulis kana (#/kana?m=aturan&bagian=baca|tulis)
 * Isi: data/kana_assets.json → aturan (dibuat alat/aturan_kana.js). Suara: audio Nalar yang sudah
 * lulus uji; bila belum ada, suara Jepang bawaan HP/laptop (Web Speech) — tanpa panggilan server.
 * ===================================================================== */
var SuaraPerangkat = {
  ada: function () { return !!(window.speechSynthesis && window.SpeechSynthesisUtterance); },
  henti: function () { try { if (this.ada()) speechSynthesis.cancel(); } catch (e) { } },
  ucap: function (teks, tombol) {
    if (!this.ada()) return UI.toast('Browser ini belum bisa membacakan bahasa Jepang.', 'galat');
    UI.hentikanAudio(); this.henti();
    var v = speechSynthesis.getVoices() || [], ja = v.filter(function (x) { return /^ja/i.test(x.lang); });
    if (v.length && !ja.length) return UI.toast('HP atau laptop ini belum punya suara Jepang. Pasang lewat pengaturan bahasa, atau tunggu audio Nalar.', 'galat');
    var u = new SpeechSynthesisUtterance(teks); u.lang = 'ja-JP'; u.rate = .8;
    if (ja.length) u.voice = ja.filter(function (x) { return /google|kyoko|o-ren|nanami/i.test(x.name); })[0] || ja[0];
    document.querySelectorAll('.bicara').forEach(function (x) { x.classList.remove('bicara'); });
    if (tombol) { tombol.classList.add('bicara'); u.onend = u.onerror = function () { tombol.classList.remove('bicara'); }; }
    speechSynthesis.speak(u);
  }
};
/* "びょういん" → [びょ, う, い, ん]: huruf kecil ikut huruf di depannya, っ dan ー berdiri sendiri */
function ketukKana(w) { return String(w).match(/.[ゃゅょャュョァィゥェォぁぃぅぇぉ]?/g) || []; }
function halAturanKana(ctx, A, st, skrip) {
  var tulis = ctx.q.bagian === 'tulis', sk = skrip === 'katakana' ? 'k' : 'h', no = 0, tanpaAudio = 0, warna = 'var(--a-ungu)';
  var teksSkrip = function (v) { return typeof v === 'string' ? v : v[sk]; };
  /* kata Jepang di dalam penjelasan memakai font Jepang */
  var kalimat = function (t) { return esc(t).replace(/[\u3001-\u30FF]+/g, function (x) { return '<span class="jp at-sisip' + (/^[゛゜]$/.test(x) ? ' tanda' : '') + '">' + x + '</span>'; }); };
  var suara = function (teks, huruf, kelas) {
    var url = huruf ? audioKana(st, teks) : (st.audio && st.audio['kata:' + teks]) || '';
    if (!url) { if (!SuaraPerangkat.ada()) return ''; tanpaAudio++; }
    return '<button type="button" class="at-suara ' + (kelas || '') + '" data-aksi="suara" data-t="' + esc(teks) + '" data-url="' + esc(url) + '" aria-label="' + esc('Dengar ' + teks) + '">' + ik('speaker') + '</button>';
  };
  var kata = function (s) {
    var p = s.split('|'), bunyi = p[1].split(' ');
    return '<div class="at-kata"><div class="at-ketuk">' + ketukKana(p[0]).map(function (k, i) {
      var b = bunyi[i] || '', sorot = b.charAt(0) === '*'; b = b.replace('*', '');
      return '<span class="' + (sorot ? 'sorot' : '') + (b === 'tahan' ? ' tahan' : '') + '"><b class="jp">' + esc(k) + '</b><small>' + esc(b) + '</small></span>';
    }).join('') + '</div><div class="at-arti"><span>' + esc(p[2]) + '</span>' + suara(p[0]) + '</div></div>';
  };
  var glyph = function (ch, isi) { return '<svg viewBox="0 0 100 100" class="at-kotak" aria-hidden="true"><rect x="1" y="1" width="98" height="98" rx="6" fill="#fff" stroke="#D9D6E8"/><path d="M50 3V97M3 50H97" stroke="#E4E2EF" stroke-dasharray="3 3"/>' + (isi || '<text x="50" y="82" font-size="84" text-anchor="middle" class="jp" fill="var(--ink)">' + esc(ch) + '</text>') + '</svg>'; };
  var kotakHuruf = function (x) {
    var ch = x[0], kecil = ch.charAt(ch.length - 1), besar = { 'っ': 'つ', 'ッ': 'ツ' }[kecil] || KECIL_KE_BESAR[kecil];
    var mini = function () { return glyph('', '<rect x="4" y="50" width="46" height="46" fill="rgba(139,92,246,.10)"/><text x="27" y="88" font-size="42" text-anchor="middle" class="jp" fill="var(--a-ungu2)">' + esc(besar) + '</text>'); };
    return '<figure><div class="at-petak">' + (ch.length > 1 ? glyph(ch.charAt(0)) + mini() : besar ? mini() : glyph(ch)) + '</div><figcaption>' + esc(x[1]) + '</figcaption></figure>';
  };
  var UJUNG = {
    tome: '<path d="M14 40 C40 36 66 36 92 38 C97 42 97 50 92 54 C66 52 40 52 16 54 C10 50 10 44 14 40Z" fill="var(--ink)"/>',
    hane: '<path d="M44 8 C50 6 56 8 57 12 L57 76 C57 84 50 90 44 88 L20 66 C30 70 40 72 43 66Z" fill="var(--ink)"/>',
    harai: '<path d="M70 8 C77 8 82 12 80 18 C72 48 50 76 14 94 C40 70 56 42 62 14 C63 10 66 8 70 8Z" fill="var(--ink)"/>'
  };
  var isiRinci = function (x) {
    var o = '';
    if (x.huruf) o += '<div class="at-huruf">' + x.huruf.map(function (h) { return '<div><b class="jp">' + esc(h) + '</b><small>' + esc(romaji(A, h)) + '</small>' + suara(h, true, 'mini') + '</div>'; }).join('') + '</div>';
    if (x.banding) o += x.banding.map(function (p) { return '<div class="at-banding">' + kata(p[0]) + '<i aria-hidden="true">≠</i>' + kata(p[1]) + '</div>'; }).join('');
    if (x.kata) o += '<div class="at-daftar">' + x.kata.map(kata).join('') + '</div>';
    if (x.kalimat) o += x.kalimat.map(function (k) {
      var tebal = function (t) { return esc(t).replace(/\[(.+?)\]/g, '<mark>$1</mark>'); };
      return '<div class="at-kalimat"><div><p class="jp">' + tebal(k[0]) + '</p><small>' + tebal(k[1]) + ' · ' + esc(k[2]) + '</small></div>' + suara(k[0].replace(/[\[\]]/g, '')) + '</div>';
    }).join('');
    if (x.gores) o += '<div class="at-gores">' + x.gores.map(function (g) { return '<figure><div class="at-langkah">' + urutanGoresHtml(A, g[0], warna) + '</div><figcaption><b class="jp">' + esc(g[0]) + '</b> ' + esc(g[1]) + '</figcaption></figure>'; }).join('') + '</div>';
    if (x.ujung) o += '<div class="at-ujung">' + x.ujung.map(function (u) { return '<figure><svg viewBox="0 0 100 100" aria-hidden="true">' + UJUNG[u[0]] + '</svg><figcaption><b>' + esc(u[1]) + '</b><small><span class="jp">' + esc(u[2]) + '</span> · contoh <span class="jp">' + esc(u[3]) + '</span></small></figcaption></figure>'; }).join('') + '</div>';
    if (x.layar) o += '<div class="at-gores">' + x.layar.map(function (h) { return '<figure><div class="at-petak">' + glyph(h) + glyph('', '<g transform="translate(10 8) scale(.82)">' + kerangkaSvg(A.huruf[h], 'var(--a-ungu2)', 5) + '</g>') + '</div><figcaption>kiri: di layar · kanan: tulisan tangan</figcaption></figure>'; }).join('') + '</div>';
    if (x.kotak) o += '<div class="at-gores">' + x.kotak.map(kotakHuruf).join('') + '</div>';
    if (x.arah) o += '<div class="at-arah"><figure><p class="jp">' + esc(x.arah[0]) + '</p><figcaption>mendatar →</figcaption></figure><figure><p class="jp tegak">' + esc(x.arah[0]) + '</p><figcaption>tegak ↓</figcaption></figure><div class="at-arti"><span>' + esc(x.arah[1]) + '</span>' + suara(x.arah[0]) + '</div></div>';
    if (x.polos) o += '<div class="at-polos">' + x.polos.map(function (p) { return '<div><p class="jp">' + esc(p[0]) + '</p><small>' + esc(p[1]) + '</small></div>'; }).join('') + '</div>';
    if (x.catatan) o += '<p class="at-catatan">' + kalimat(x.catatan) + '</p>';
    return o;
  };
  var daftar = (A.aturan || { baca: [], tulis: [] })[tulis ? 'tulis' : 'baca'].filter(function (r) { return !!r[sk]; });
  var tautan = function (b, s) { return '#/kana?skrip=' + s + '&m=aturan&bagian=' + b; }, bagian = tulis ? 'tulis' : 'baca';
  var kartu = daftar.map(function (r) { no++; return '<section class="kartu at-aturan" id="at-' + r.id + '"><span class="kn-no">' + no + '</span><div class="at-teks"><h2>' + kalimat(teksSkrip(r.judul)) + '</h2><p>' + kalimat(teksSkrip(r.isi)) + '</p></div><div class="at-contoh">' + isiRinci(r[sk]) + '</div></section>'; }).join('');
  ctx.el.innerHTML = kepalaSesi('Aturan baca & tulis kana', skrip, no + ' aturan ' + (tulis ? 'menulis ' : 'membaca ') + skrip + ', lengkap dengan contoh') +
    '<div class="at-pilihan"><div class="tab-pil">' + [['baca', 'Cara membaca'], ['tulis', 'Cara menulis']].map(function (b) { return '<a href="' + tautan(b[0], skrip) + '" class="' + (b[0] === bagian ? 'aktif' : '') + '">' + b[1] + '</a>'; }).join('') + '</div><div class="tab-pil biru">' +
    ['hiragana', 'katakana'].map(function (s) { return '<a href="' + tautan(bagian, s) + '" class="' + (s === skrip ? 'aktif' : '') + '">' + (s === 'hiragana' ? 'Hiragana あ' : 'Katakana ア') + '</a>'; }).join('') + '</div></div>' +
    (tulis ? '' : '<p class="at-kunci">Setiap kotak = satu ketukan. Kotak ungu = bagian yang sedang dibahas.' + (tanpaAudio ? ' Tombol yang belum punya audio Nalar memakai suara Jepang dari HP atau laptopmu.' : '') + '</p>') +
    '<div class="at-isi">' + kartu + '</div>' +
    '<div class="kartu lilac at-lanjut"><h3>Sekarang coba sendiri</h3><div class="baris" style="gap:8px;margin-top:10px">' +
    (tulis ? '<a class="tombol hitam" href="#/kana?skrip=' + skrip + '&m=trace&baris=a">' + ik('pena') + 'Latih menulis</a><a class="tombol" href="' + tautan('baca', skrip) + '">Baca aturan membaca</a>'
      : '<a class="tombol hitam" href="#/kana?skrip=' + skrip + '&m=snap&baris=a">' + ik('headphones') + 'Latih mendengar</a><a class="tombol" href="' + tautan('tulis', skrip) + '">Baca aturan menulis</a>') + '</div></div>';
  UI.siapkanAudio(ctx.el);
  ctx.aksi({ suara: function (b) { var url = b.getAttribute('data-url'); if (url) { SuaraPerangkat.henti(); UI.putar(url, b); } else SuaraPerangkat.ucap(b.getAttribute('data-t'), b); } });
}

/* ---------- Latihan (4 mekanik + kilat) */
function halLatihanKana(ctx, A, st, skrip, m, kode) {
  var gabung = kode === 'belum' || kode === 'sudah';
  if (!gabung && !barisTerbuka(st, kode, skrip)) {
    ctx.el.innerHTML = kepalaSesi('Baris terkunci', skrip) + '<div class="kartu kunci-banner"><div class="logo-bulat">' + ik('gembok') + '</div><div class="kunci-teks"><h3>' + KANA_TERTUTUP + '</h3><p class="redup">Baris ' + (skrip === 'katakana' ? 'ア dan カ' : 'あ dan か') + ' tetap bisa dilatih gratis.</p></div><a class="tombol hitam" href="#/kana?skrip=' + skrip + '&m=' + m + '&baris=a">Latih baris ' + (skrip === 'katakana' ? 'ア' : 'あ') + '</a></div>';
    return;
  }
  var info = bahanLatihan(A, st, skrip, kode), daftar = info ? (skrip === 'katakana' ? info.k : info.h).slice() : [];
  if (!info) { location.replace('#/kana?skrip=' + skrip); return; }
  ctx.aksi({ huruf: function (b) { bukaKartu(A, st, b.getAttribute('data-h')); }, ulang: function () { Router.tampilkan({ diam: true }); } });
  if (m === 'kartu' || m === 'morph') return latihanKartu(ctx, A, st, skrip, info, daftar);
  if (m === 'trace') return latihanTrace(ctx, A, st, skrip, info, daftar);
  if (m === 'twin') return latihanTwin(ctx, A, st, skrip, info);
  if (m === 'snap') return latihanSnap(ctx, A, st, skrip, info);
  if (m === 'kilat') return latihanKilat(ctx.el, A, st, skrip, info, { judul: true, selesai: function (hasil) {
    ctx.el.innerHTML = kepalaSesi('Latihan Kilat selesai', skrip, esc(info.label)) + ringkasSesiHtml(A, st, skrip, hasil, 'Latihan Kilat · 2 menit');
    simpanDanTampil(ctx, A, st, skrip, { jenis: 'latihan', mekanik: 'kilat' }, hasil);
  } });
  location.replace('#/kana?skrip=' + skrip);
}

/* Flashcards per baris: balik kartu, tandai hafal, geser/panah untuk pindah, ringkasan di akhir */
function latihanKartu(ctx, A, st, skrip, info, daftar) {
  var dek = daftar.slice(), i = Math.max(0, dek.indexOf(ctx.q.h || ''));
  function lanjutHref() { return '#/kana?skrip=' + skrip + '&m=' + (info.dasar ? 'trace' : 'snap') + '&baris=' + info.kode; }
  function chip() { var h = HafalKana.peta(); ctx.el.querySelectorAll('.kn-langkah [data-i]').forEach(function (b) { var j = +b.getAttribute('data-i'); b.className = (j === i ? 'kini' : h[dek[j]] ? 'sudah' : '') + ' jp'; }); }
  function tampil() {
    ctx.el.innerHTML = kepalaSesi('Flashcards', skrip, '<span class="jp">' + esc(info.label) + '</span> · kartu ' + (i + 1) + ' dari ' + dek.length) +
      '<div class="kn-langkah' + (dek.length > 10 ? ' gulir' : '') + '">' + dek.map(function (x, j) { return '<button type="button" data-aksi="ke" data-i="' + j + '" aria-label="Kartu ' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>' +
      '<div class="kf-dek">' + kartuHtml(A, st, dek[i], { tulis: true }) + '</div>' +
      '<div class="kf-nav"><button class="tombol" data-aksi="mundur"' + (i ? '' : ' disabled') + '>' + ik('panah-kiri') + 'Sebelumnya</button><span class="redup kecil kf-petunjuk">Ketuk kartu untuk membalik · geser untuk pindah</span>' +
      '<button class="tombol hitam" data-aksi="maju">' + (i < dek.length - 1 ? 'Berikutnya ' : 'Selesai ') + ik('panah-kanan') + '</button></div>';
    chip(); pasangKartu(ctx.el, chip); pramuat();
    var kini = ctx.el.querySelector('.kn-langkah.gulir .kini'); if (kini && kini.scrollIntoView) kini.scrollIntoView({ block: 'nearest', inline: 'center' });
    UI.siapkanAudio(dek.map(function (x) { return audioKana(st, x); }).filter(Boolean));
    var kt = ctx.el.querySelector('.kf-kartu'), x0 = null, y0 = 0;
    kt.addEventListener('touchstart', function (e) { var t = e.changedTouches[0]; x0 = t.clientX; y0 = t.clientY; }, { passive: true });
    kt.addEventListener('touchend', function (e) {
      if (x0 === null) return; var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { e.preventDefault(); geser(dx < 0 ? 1 : -1); }
    });
  }
  /* dua kartu berikutnya (depan + belakang) diunduh setelah gambar kartu yang sedang dibuka selesai */
  function pramuat() {
    var url = []; [i + 1, i + 2].forEach(function (j) { if (dek[j]) url = url.concat(gambarKartuUrl(st, dek[j])); }); url = url.filter(Boolean); if (!url.length) return;
    var kini = ctx.el.querySelector('.kf-depan .kf-gbr'), mulai = function () { GbrKartu.muat(url); };
    if (kini && !kini.complete) { kini.addEventListener('load', mulai, { once: true }); kini.addEventListener('error', mulai, { once: true }); } else mulai();
  }
  function geser(arah) { if (arah > 0) { if (i < dek.length - 1) { i++; tampil(); } else ringkas(); } else if (i) { i--; tampil(); } }
  function ringkas() {
    var h = HafalKana.peta(), belum = dek.filter(function (x) { return !h[x]; }), n = dek.length - belum.length, persen = Math.round(n / dek.length * 100);
    ctx.el.innerHTML = kepalaSesi('Flashcards selesai', skrip, '<span class="jp">' + esc(info.label) + '</span>') +
      '<div class="kartu kn-hasil"><div class="grid g2" style="align-items:center"><div style="display:grid;place-items:center">' + UI.cincin(persen, 150, persen >= 100 ? '#22C55E' : '#7C5CFA', n + '/' + dek.length, 'sudah hafal') + '</div><div class="tumpuk" style="gap:10px">' +
      '<h2>' + (belum.length ? 'Tinggal ' + belum.length + ' kartu lagi' : 'Semua kartu sudah hafal!') + '</h2>' +
      '<p class="redup">' + (belum.length ? 'Ulangi kartu yang belum hafal, lalu latih menulis atau mendengar.' : 'Lanjutkan dengan latihan berikutnya agar makin lancar.') + '</p>' +
      (belum.length ? '<div class="baris" style="gap:8px">' + belum.map(function (x) { return '<button class="kn-chip jp" data-aksi="huruf" data-h="' + esc(x) + '">' + esc(x) + ' <small>' + esc(romaji(A, x)) + '</small></button>'; }).join('') + '</div>' : '') +
      '<div class="baris" style="gap:8px;margin-top:6px">' + (belum.length ? '<button class="tombol hitam" data-aksi="ulangbelum">' + ik('ulang') + 'Ulangi yang belum hafal</button>' : '') +
      '<a class="tombol' + (belum.length ? '' : ' hitam') + '" href="' + lanjutHref() + '">' + (info.dasar ? 'Lanjut latih tulis' : 'Lanjut Sound-Snap') + ' ' + ik('panah-kanan') + '</a><a class="tombol hantu" href="#/kana?skrip=' + skrip + '">Kana Studio</a></div></div></div></div>';
  }
  function panah(e) {
    if (!ctx.el.isConnected) { document.removeEventListener('keydown', panah); return; }
    if (!ctx.el.querySelector('.kf-dek') || document.querySelector('.modal') || (e.target.closest && e.target.closest('input, textarea, select'))) return;
    if (e.key === 'ArrowRight') geser(1); else if (e.key === 'ArrowLeft') geser(-1);
  }
  document.addEventListener('keydown', panah);
  ctx.aksi({ maju: function () { geser(1); }, mundur: function () { geser(-1); }, ke: function (b) { i = +b.getAttribute('data-i'); tampil(); },
    ulangbelum: function () { var h = HafalKana.peta(); dek = dek.filter(function (x) { return !h[x]; }); if (!dek.length) dek = daftar.slice(); i = 0; tampil(); } });
  tampil();
}

/* Stroke-Pulse & Ghost Trace */
function latihanTrace(ctx, A, st, skrip, info, daftar) {
  daftar = daftar.filter(function (x) { return A.huruf[x]; });
  /* latihan gabungan: 10 huruf per sesi (yang lemah lebih sering terpilih), tetap urut seperti di tabel */
  if (info.gabungan && daftar.length > 10) { var ambil = pilihBerbobot(daftar, lemahSkrip(st, skrip), 10); daftar = daftar.filter(function (x) { return ambil.indexOf(x) >= 0; }); }
  var i = Math.max(0, daftar.indexOf(ctx.q.h || '')), hasil = {}, S = null;
  var PESAN = { awal: 'Mulai dari titik yang berdenyut.', akhir: 'Teruskan sampai ujung goresan.', arah: 'Arahnya terbalik — ikuti panah dari titik awal.', bentuk: 'Ikuti bentuk bayangan goresannya.', pendek: 'Goresan terlalu pendek. Tarik tanpa mengangkat jari.' };
  function papan(ch) {
    var h = A.huruf[ch];
    return '<div class="kn-papan-wadah"><svg class="kn-papan" viewBox="0 0 100 100" role="img" aria-label="Papan menulis ' + esc(ch) + '">' +
      '<path d="M50 2 V98 M2 50 H98" stroke="#E4E2EF" stroke-width=".6" stroke-dasharray="2 2"/><g class="kp-hantu">' + kerangkaSvg(h, '#E5E3EE', 9) + '</g><g class="kp-selesai"></g><g class="kp-denyut"></g><polyline class="kp-pena" points="" fill="none" stroke="var(--a-biru)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>';
  }
  function tampil() {
    var ch = daftar[i], h = A.huruf[ch], url = audioKana(st, ch);
    S = { ch: ch, k: 0, salah: 0, salahGores: 0, jejak: [], lewati: false };
    ctx.el.innerHTML = kepalaSesi('Stroke-Pulse & Ghost Trace', skrip, '<span class="jp">' + esc(info.label) + '</span> · huruf ' + (i + 1) + ' dari ' + daftar.length) +
      '<div class="kn-langkah">' + daftar.map(function (x, j) { var v = hasil[x]; return '<span class="' + (j === i ? 'kini' : v ? (v[0] ? 'sudah' : 'kurang') : '') + ' jp">' + esc(x) + '</span>'; }).join('') + '</div>' +
      '<div class="kn-trace"><div class="kartu tengah">' + papan(ch) + '<p class="kn-umpan" id="kn-umpan" aria-live="polite">Goresan 1 dari ' + h.g.length + ': mulai dari titik berdenyut.</p></div>' +
      '<div class="kartu tumpuk" style="gap:12px"><div class="baris" style="gap:12px;align-items:baseline"><span class="kn-besar jp">' + esc(ch) + '</span><b class="kn-romaji">' + esc(romaji(A, ch)) + '</b></div>' +
      '<p class="redup">' + h.g.length + ' goresan. Ikuti urutan nomor dan arah denyut. Bayangan abu-abu membantu bentuknya.</p>' +
      '<div class="kn-urutan">' + h.g.map(function (g, j) { return '<span data-u="' + j + '">' + (j + 1) + '</span>'; }).join('') + '</div>' +
      '<div class="baris" style="gap:8px">' + (url ? '<button class="tombol kecil lembut" data-aksi="dengar" data-url="' + esc(url) + '">' + ik('speaker') + 'Dengar</button>' : '') + '<button class="tombol kecil" data-aksi="contoh">' + ik('main') + 'Lihat contoh</button><button class="tombol kecil" data-aksi="hapus">' + ik('ulang') + 'Ulang huruf</button><button class="tombol kecil belum-tahu" data-aksi="lewati">' + ik('info') + 'Saya belum tahu</button></div>' +
      '<details class="kf-lipat"><summary class="redup kecil" style="cursor:pointer">' + ik('kartu', 'ik-kecil') + ' Lihat flashcard</summary>' + kartuHtml(A, st, ch) + '</details></div></div>';
    pasangKartu(ctx.el); pasangPapan(); denyut();
  }
  function svgPapan() { return ctx.el.querySelector('.kn-papan'); }
  function denyut() {
    var svg = svgPapan(); if (!svg) return; var g = svg.querySelector('.kp-denyut'), h = A.huruf[S.ch];
    g.innerHTML = '';
    ctx.el.querySelectorAll('.kn-urutan span').forEach(function (s) { var u = +s.getAttribute('data-u'); s.className = u < S.k ? 'sudah' : u === S.k ? 'kini' : ''; });
    if (S.k >= h.g.length) return;
    var pts = h.g[S.k], d = jalurGores(pts);
    g.innerHTML = '<path class="kp-arah" d="' + d + '" fill="none" stroke="var(--a-ungu)" stroke-width="2.4" stroke-dasharray="3 3" stroke-linecap="round" opacity=".75"/><circle class="kp-awal" cx="' + pts[0][0] + '" cy="' + pts[0][1] + '" r="4.2" fill="var(--a-ungu)"/><text x="' + (pts[0][0] + 5) + '" y="' + (pts[0][1] - 4) + '" font-size="8" font-weight="700" fill="var(--a-ungu2)">' + (S.k + 1) + '</text><circle class="kp-titik" r="3" fill="var(--a-ungu2)"/>';
    var p = g.querySelector('.kp-arah'), titik = g.querySelector('.kp-titik'), L = p.getTotalLength ? p.getTotalLength() : 0, t0 = null, kSaat = S.k, chSaat = S.ch;
    function jalan(ts) {
      if (!svg.isConnected || S.k !== kSaat || S.ch !== chSaat) return;
      if (!t0) t0 = ts; var f = ((ts - t0) % 1600) / 1300; if (f > 1) f = 1;
      if (L) { var q = p.getPointAtLength(L * f); titik.setAttribute('cx', q.x); titik.setAttribute('cy', q.y); }
      requestAnimationFrame(jalan);
    }
    requestAnimationFrame(jalan);
  }
  function umpan(t, jenis) { var u = ctx.el.querySelector('#kn-umpan'); if (u) { u.textContent = t; u.className = 'kn-umpan ' + (jenis || ''); } }
  function pasangPapan() {
    var svg = svgPapan(), pena = svg.querySelector('.kp-pena'), aktif = false, pts = [];
    function titik(e) { var r = svg.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 1000) / 10, Math.round((e.clientY - r.top) / r.height * 1000) / 10]; }
    svg.addEventListener('pointerdown', function (e) { if (S.k >= A.huruf[S.ch].g.length) return; e.preventDefault(); aktif = true; pts = [titik(e)]; try { svg.setPointerCapture(e.pointerId); } catch (x) { } pena.setAttribute('points', pts.join(' ')); pena.setAttribute('stroke', 'var(--a-biru)'); });
    svg.addEventListener('pointermove', function (e) { if (!aktif) return; e.preventDefault(); var p = titik(e), l = pts[pts.length - 1]; if (jarak(p, l) >= 1.2) { pts.push(p); pena.setAttribute('points', pts.join(' ')); } });
    var akhir = function (e) { if (!aktif) return; aktif = false; if (e && e.preventDefault) e.preventDefault(); periksa(pts.slice()); };
    svg.addEventListener('pointerup', akhir); svg.addEventListener('pointercancel', function () { aktif = false; pena.setAttribute('points', ''); });
  }
  function rapatLurus(p) { var o = [p[0]]; for (var i = 1; i < p.length; i++) { var a = p[i - 1], b = p[i], n = Math.ceil(jarak(a, b) / 3); for (var j = 1; j <= n; j++) o.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); } return o; }
  function periksa(pts) {
    pts = rapatLurus(pts);
    var h = A.huruf[S.ch], target = h.g[S.k], r = cocokGores(pts, target), svg = svgPapan(), pena = svg.querySelector('.kp-pena');
    if (r.alasan === 'pendek') { pena.setAttribute('points', ''); return; }
    if (r.ok) {
      svg.querySelector('.kp-selesai').insertAdjacentHTML('beforeend', '<path d="' + jalurGores(target) + '" fill="none" stroke="var(--ink)" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>');
      pena.setAttribute('points', ''); S.k++; S.salahGores = 0;
      if (S.k >= h.g.length) return hurufSelesai();
      umpan('Bagus! Goresan ' + (S.k + 1) + ' dari ' + h.g.length + '.', 'ok'); denyut(); return;
    }
    S.salah++; S.salahGores++;
    var lain = -1; for (var j = S.k + 1; j < h.g.length; j++) if (cocokGores(pts, h.g[j]).ok) { lain = j; break; }
    pena.setAttribute('stroke', 'var(--a-merah)'); setTimeout(function () { if (pena.isConnected) pena.setAttribute('points', ''); }, 450);
    umpan(lain >= 0 ? 'Itu goresan ke-' + (lain + 1) + '. Mulai dari goresan ke-' + (S.k + 1) + ' (titik berdenyut).' : PESAN[r.alasan] + (S.salahGores >= 3 ? ' Ketuk "Lihat contoh".' : ''), 'galat');
  }
  function hurufSelesai() {
    var ch = S.ch; catatKana(hasil, ch, S.lewati ? 'tt' : S.salah <= 1 ? 'benar' : 'salah');
    umpan(S.lewati ? 'Tidak apa-apa — huruf ini masuk daftar yang diulang.' : S.salah <= 1 ? 'Sempurna! ' + ch + ' (' + romaji(A, ch) + ') selesai.' : 'Selesai dengan ' + S.salah + ' koreksi. Coba lagi nanti agar lebih lancar.', S.salah <= 1 && !S.lewati ? 'ok' : '');
    var url = audioKana(st, ch); if (url && !S.lewati) UI.putar(url);
    setTimeout(function () { if (!svgPapan() || S.ch !== ch) return; if (i < daftar.length - 1) { i++; tampil(); } else selesaiSemua(); }, S.lewati ? 300 : 1100);
  }
  function selesaiSemua() {
    ctx.el.innerHTML = kepalaSesi('Ghost Trace selesai', skrip, '<span class="jp">' + esc(info.label) + '</span>') + ringkasSesiHtml(A, st, skrip, hasil, 'Stroke-Pulse & Ghost Trace');
    simpanDanTampil(ctx, A, st, skrip, { jenis: 'latihan', mekanik: 'trace' }, hasil);
  }
  ctx.aksi({
    dengar: function (b) { UI.putar(b.getAttribute('data-url'), b); },
    hapus: function () { tampil(); },
    lewati: function () { S.lewati = true; hurufSelesai(); },
    contoh: function (b) {
      var svg = svgPapan(), h = A.huruf[S.ch], g = svg.querySelector('.kp-denyut'), k = 0; b.disabled = true;
      (function satu() {
        if (!svg.isConnected || k >= h.g.length) { b.disabled = false; denyut(); return; }
        g.innerHTML = '<path d="' + jalurGores(h.g[k]) + '" fill="none" stroke="var(--a-ungu)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" class="kp-gambar"/>';
        var p = g.querySelector('path'), L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p.getBoundingClientRect(); p.style.transition = 'stroke-dashoffset .7s ease'; p.style.strokeDashoffset = 0;
        k++; setTimeout(satu, 850);
      })();
    }
  });
  tampil();
}

/* Spot-the-Twin (v1.8.9): dengar bunyinya, lalu cari hurufnya di antara huruf yang mirip. Hurufnya tidak pernah
 * ditampilkan sebagai soal, dan petunjuk bedanya baru muncul setelah siswa menjawab. */
/* grid 3×3 Spot-the-Twin: target 2–3 kali, huruf kembarannya, sisanya dari daftar isi (urut prioritas) */
function susunGridKembar(target, kembar, isi) {
  var nT = 2 + Math.floor(Math.random() * 2), sel = [], z;
  for (z = 0; z < nT; z++) sel.push(target);
  kembar.forEach(function (h) { for (var n = 0; n < (kembar.length > 1 ? 2 : 3) && sel.length < 9; n++) sel.push(h); });
  for (z = 0; sel.length < 9 && isi.length; z++) sel.push(isi[z % isi.length]);
  return { sel: acakKana(sel), n: nT };
}
function latihanTwin(ctx, A, st, skrip, info) {
  var ronde = 6, r = 0, hasil = {}, R = null, paket = [];
  var lain = skrip === 'katakana' ? 'hiragana' : 'katakana';
  var kunciBaris = function (h) { return barisTerbuka(st, A.barisDari[h] || '', skrip); };
  var sama = A.kembar.filter(function (k) { return k.huruf.every(function (h) { return skripDari(h) === skrip && kunciBaris(h); }); });
  /* lintas tulisan (り/リ, か/カ): へ/ヘ dan turunannya tidak pernah dipakai karena bentuknya hampir sama persis */
  var silang = A.kembar.filter(function (k) { var s = k.huruf.map(skripDari); return s.indexOf('hiragana') >= 0 && s.indexOf('katakana') >= 0 && !/[へべぺヘベペ]/.test(k.huruf.join('')) && k.huruf.some(function (h) { return skripDari(h) === skrip && kunciBaris(h); }); });
  var dariBaris = (skrip === 'katakana' ? info.k : info.h).filter(function (h) { return A.huruf[h] || A.barisDari[h]; });
  var terbukaSemua = A.baris.filter(function (b) { return b.dasar && barisTerbuka(st, b.kode, skrip); }).reduce(function (a, b) { return a.concat(skrip === 'katakana' ? b.k : b.h); }, []);
  /* v1.9.6: soal dan pengecoh sama-sama diambil dari baris yang dilatih (mengikuti centang di tabel) */
  var ditanya = function (h) { return skripDari(h) === skrip && (!info.gabungan || dariBaris.indexOf(h) >= 0); };
  if (info.gabungan) { sama = sama.map(function (k) { return { huruf: k.huruf.filter(ditanya), tips: k.huruf.every(ditanya) ? k.tips : '' }; }).filter(function (k) { return k.huruf.length > 1; }); silang = silang.filter(function (k) { return k.huruf.some(ditanya); }); }
  function satu(a) { return a[Math.floor(Math.random() * a.length)]; }
  function buatRonde(ke, pakai) {
    var beda = ke % 3 === 2 && silang.length > 0, set = null, target;
    for (var c = 0; c < 20; c++) {   /* huruf yang sama tidak ditanyakan dua kali dalam satu sesi (selama masih ada pilihan) */
      if (beda) { set = satu(silang); target = set.huruf.filter(ditanya)[0]; }
      else if (sama.length && Math.random() < .75) { set = satu(sama); target = satu(set.huruf.filter(ditanya)); }
      else { set = null; target = satu(dariBaris.length > 1 ? dariBaris : terbukaSemua); }
      if (pakai.indexOf(target) < 0) break;
    }
    var bolehPengecoh = function (h) { return h !== target && (skripDari(h) !== skrip || romaji(A, h) !== romaji(A, target)); };
    var kembar = set ? set.huruf.filter(bolehPengecoh) : [], unik = function (h, i, a) { return bolehPengecoh(h) && kembar.indexOf(h) < 0 && a.indexOf(h) === i; };
    /* sisanya: huruf lain yang bentuknya mirip, lalu huruf acak. Baris lain baru dipakai bila huruf yang dilatih terlalu sedikit */
    var luas = mirip(A, target).concat((A.mirip[target] || []).filter(function (h) { return skripDari(h) === skrip; })).filter(kunciBaris).concat(acakKana(terbukaSemua)).filter(unik);
    var isi = info.gabungan ? luas.filter(ditanya).concat(acakKana(dariBaris)).filter(unik) : luas;
    if (isi.length + kembar.length < 2) isi = isi.concat(luas).filter(unik);
    var grid = susunGridKembar(target, kembar, isi);
    return { target: target, sel: grid.sel, sisa: grid.n, salah: 0, beda: beda, tips: (set && set.tips) || '', tapped: {}, tt: false };
  }
  function umpan(t, j) { var u = ctx.el.querySelector('#kn-umpan'); if (u) { u.textContent = t; u.className = 'kn-umpan ' + (j || ''); } }
  function tampil() {
    var url = audioKana(st, R.target), ini = R;
    ctx.el.innerHTML = kepalaSesi('Spot-the-Twin', skrip, 'Ronde ' + (r + 1) + ' dari ' + ronde) +
      '<div class="kn-twin"><div class="kartu tengah"><p class="redup kecil">Ketuk semua huruf <b class="kn-skrip">' + skrip + '</b> yang dibaca</p>' +
      '<div class="kn-tanya"><b class="kn-romaji besar">' + esc(romaji(A, R.target)) + '</b>' + (url ? '<button class="bulat lembut" data-aksi="dengar" data-url="' + esc(url) + '" aria-label="Dengar">' + ik('speaker') + '</button>' : '') + '</div>' +
      '<p class="kecil redup" id="kn-sisa">' + R.sisa + ' huruf' + (R.beda ? ' · ada ' + lain + ' yang menyamar' : '') + '</p><div class="kn-grid">' + R.sel.map(function (h, j) { return '<button class="kn-sel jp" data-aksi="sel" data-j="' + j + '">' + esc(h) + '<small></small></button>'; }).join('') + '</div>' +
      '<p class="kn-umpan" id="kn-umpan" aria-live="polite">&nbsp;</p><button class="tombol kecil belum-tahu" data-aksi="belum">' + ik('info') + 'Saya belum tahu</button></div></div>';
    if (url) setTimeout(function () { if (R === ini && !ctx.basi()) UI.putar(url, ctx.el.querySelector('[data-aksi="dengar"]')); }, 300);
  }
  function tandai(j, kelas) { var b = ctx.el.querySelector('.kn-sel[data-j="' + j + '"]'); if (b) { b.classList.add(kelas); b.querySelector('small').textContent = romaji(A, R.sel[j]); } }
  function selesaiRonde(pesan) {
    var ini = R, b = ctx.el.querySelector('[data-aksi="belum"]'); if (b) b.disabled = true;
    umpan(pesan + (R.tips ? ' ' + R.tips : ''), R.tt ? '' : 'ok');
    setTimeout(function () { if (R === ini && !ctx.basi()) lanjut(); }, R.tips || R.tt ? 2200 : 900);
  }
  function lanjut() {
    catatKana(hasil, R.target, R.tt ? 'tt' : R.salah ? 'salah' : 'benar'); r++;
    if (r >= ronde) {
      ctx.el.innerHTML = kepalaSesi('Spot-the-Twin selesai', skrip) + ringkasSesiHtml(A, st, skrip, hasil, 'Spot-the-Twin · ' + ronde + ' ronde');
      return simpanDanTampil(ctx, A, st, skrip, { jenis: 'latihan', mekanik: 'twin' }, hasil);
    }
    R = paket[r]; tampil();
  }
  ctx.aksi({
    dengar: function (b) { UI.putar(b.getAttribute('data-url'), b); },
    belum: function () {
      if (R.tt || R.sisa <= 0) return;
      R.tt = true; R.sisa = 0; R.sel.forEach(function (h, j) { if (h === R.target) tandai(j, 'benar'); });
      selesaiRonde('Tidak apa-apa. Ini ' + R.target + ' (' + romaji(A, R.target) + ').');
    },
    sel: function (b) {
      var j = +b.getAttribute('data-j'), h = R.sel[j]; if (R.tapped[j] || R.sisa <= 0) return;
      if (h === R.target) {
        R.tapped[j] = 1; R.sisa--; tandai(j, 'benar');
        var s = ctx.el.querySelector('#kn-sisa'); if (s) s.textContent = R.sisa ? R.sisa + ' huruf lagi' : 'Semua ketemu!';
        if (!R.sisa) selesaiRonde(R.target + ' = ' + romaji(A, R.target) + '.');
      } else {
        R.salah++; b.classList.remove('goyang'); void b.offsetWidth; b.classList.add('goyang'); tandai(j, 'keliru');
        umpan(skripDari(h) !== skrip ? 'Itu ' + h + ' ' + lain + '. Yang dicari ' + skrip + '. ' + R.tips : 'Itu ' + h + ' (' + romaji(A, h) + '). ' + (R.tips || 'Perhatikan bedanya, lalu coba lagi.'));
      }
    }
  });
  for (var i = 0; i < ronde; i++) paket.push(buatRonde(i, paket.map(function (x) { return x.target; })));
  UI.siapkanAudio(paket.map(function (x) { return audioKana(st, x.target); }).filter(Boolean));
  R = paket[0]; tampil();
}

function keluargaYoon(daftar, skrip) { var m = {}; daftar.forEach(function (h) { var k = h.charAt(0); (m[k] = m[k] || []).push(h); }); return Object.keys(m).map(function (k) { return { kode: k, label: k + (skrip === 'katakana' ? 'ャ' : 'ゃ') + '…', huruf: m[k] }; }); }
/* Kana Sound-Snap: audio dulu → pilih keluarga baris → pilih huruf */
function latihanSnap(ctx, A, st, skrip, info) {
  var grup = A.baris.filter(function (b) { return b.dasar === info.dasar && !b.yoon && barisTerbuka(st, b.kode, skrip); });
  if (info.yoon) grup = A.baris.filter(function (b) { return b.yoon && barisTerbuka(st, b.kode, skrip); });
  var kolam = [], n = 10, i = 0, hasil = {}, S = null;
  var dariPilih = skrip === 'katakana' ? info.k : info.h;
  /* latihan gabungan: soal hanya dari baris yang dilatih. Yōon punya keluarga sendiri, jadi tidak dicampur. */
  if (info.gabungan && !info.yoon) {
    var dipakai = info.gabungan.filter(function (b) { return !b.yoon; }), adaVar = dipakai.some(function (b) { return !b.dasar; });
    dariPilih = dipakai.reduce(function (a, b) { return a.concat(skrip === 'katakana' ? b.k : b.h); }, []);
    /* v1.9.6: pilihan keluarga = baris yang dilatih. Bila kurang dari 3, ditambah baris lain supaya tetap ada yang dipilih */
    grup = A.baris.filter(function (b) { return dipakai.indexOf(b) >= 0; });
    if (grup.length < 3) { var tambah = acakKana(A.baris.filter(function (b) { return !b.yoon && barisTerbuka(st, b.kode, skrip) && (b.dasar ? info.dasar : adaVar) && grup.indexOf(b) < 0; })).slice(0, 3 - grup.length); grup = A.baris.filter(function (b) { return grup.indexOf(b) >= 0 || tambah.indexOf(b) >= 0; }); }
  }
  if (info.gabungan) kolam = dariPilih.slice(); else grup.forEach(function (b) { (skrip === 'katakana' ? b.k : b.h).forEach(function (h) { kolam.push(h); }); });
  var item = acakKana(dariPilih).concat(acakKana(kolam)).slice(0, 40), urut = [];
  item.forEach(function (h) { if (urut.length < n && (urut.length < 4 || urut[urut.length - 1] !== h)) urut.push(h); });
  while (urut.length < n) urut.push(kolam[Math.floor(Math.random() * kolam.length)]);
  urut = acakKana(urut);
  /* yōon: kelompokkan per huruf pertama (き行 yōon) */
  var keluarga = info.yoon ? keluargaYoon(skrip === 'katakana' ? info.k : info.h, skrip)
    : grup.map(function (b) { return { kode: b.kode, label: namaBaris(b, skrip), huruf: skrip === 'katakana' ? b.k : b.h }; });
  var keluargaDari = function (h) { return keluarga.filter(function (k) { return k.huruf.indexOf(h) >= 0; })[0]; };
  UI.siapkanAudio(urut.map(function (h) { return audioKana(st, h); }).filter(Boolean));   /* v1.6.0: bunyi seluruh sesi diambil lebih dulu */
  function tampil() {
    var h = urut[i], url = audioKana(st, h);
    S = { h: h, langkah: 1, kel: null, salah: 0 };
    ctx.el.innerHTML = kepalaSesi('Kana Sound-Snap', skrip, 'Soal ' + (i + 1) + ' dari ' + n) +
      '<div class="kn-snap kartu"><div class="kn-tanya">' + (url ? '<button class="tombol besar hitam" data-aksi="dengar" data-url="' + esc(url) + '">' + ik('speaker') + 'Putar bunyi</button>' : '<span class="kecil redup">Audio sedang disiapkan · bunyinya:</span> <b class="kn-romaji besar">' + esc(romaji(A, h)) + '</b>') + '</div>' +
      '<p class="kn-langkah-teks"><b>Langkah 1:</b> pilih keluarga barisnya</p><div class="kn-keluarga">' + keluarga.map(function (k) { return '<button class="kn-kel jp" data-aksi="kel" data-k="' + esc(k.kode) + '">' + esc(k.label) + '</button>'; }).join('') + '</div>' +
      '<div id="kn-l2"></div><p class="kn-umpan" id="kn-umpan" aria-live="polite">&nbsp;</p></div>';
    if (url) setTimeout(function () { var b = ctx.el.querySelector('[data-aksi="dengar"]'); if (b && S.h === h) UI.putar(url, b); }, 250);
  }
  function umpan(t, j) { var u = ctx.el.querySelector('#kn-umpan'); if (u) { u.textContent = t; u.className = 'kn-umpan ' + (j || ''); } }
  ctx.aksi({
    dengar: function (b) { UI.putar(b.getAttribute('data-url'), b); },
    kel: function (b) {
      if (S.langkah !== 1) return;
      var k = keluarga.filter(function (x) { return x.kode === b.getAttribute('data-k'); })[0], benar = keluargaDari(S.h);
      if (k !== benar) { S.salah++; b.classList.add('keliru', 'goyang'); umpan('Belum tepat. Dengarkan konsonannya lagi.', 'galat'); return; }
      S.langkah = 2; S.kel = k; b.classList.add('benar');
      ctx.el.querySelectorAll('.kn-kel').forEach(function (x) { x.disabled = true; });
      ctx.el.querySelector('#kn-l2').innerHTML = '<p class="kn-langkah-teks"><b>Langkah 2:</b> pilih hurufnya</p><div class="kn-keluarga huruf">' + k.huruf.map(function (x) { return '<button class="kn-kel jp besar" data-aksi="pilihH" data-h="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>';
      umpan('Benar, keluarga ' + k.label + '.', 'ok');
    },
    pilihH: function (b) {
      if (S.langkah !== 2) return;
      var x = b.getAttribute('data-h');
      if (x !== S.h) { S.salah++; b.classList.add('keliru', 'goyang'); umpan('Itu ' + x + ' (' + romaji(A, x) + '). Coba lagi.', 'galat'); return; }
      S.langkah = 3; b.classList.add('benar'); catatKana(hasil, S.h, S.salah ? 'salah' : 'benar');
      umpan(S.salah ? 'Ketemu: ' + x + ' (' + romaji(A, x) + ').' : 'Tepat sekali! ' + x + ' = ' + romaji(A, x) + '.', 'ok');
      setTimeout(function () {
        if (!ctx.el.isConnected && ctx.basi()) return;
        i++; if (i < n) return tampil();
        ctx.el.innerHTML = kepalaSesi('Sound-Snap selesai', skrip) + ringkasSesiHtml(A, st, skrip, hasil, 'Kana Sound-Snap · ' + n + ' soal');
        simpanDanTampil(ctx, A, st, skrip, { jenis: 'latihan', mekanik: 'snap' }, hasil);
      }, 900);
    }
  });
  tampil();
}

/* Latihan Kilat 2 menit (dipakai sebagai halaman dan sebagai sela tes) */
function latihanKilat(wadah, A, st, skrip, info, opsi) {
  opsi = opsi || {};
  var daftar = (skrip === 'katakana' ? info.k : info.h).slice(), detik = opsi.detik || 120, mulai = Date.now(), hasil = {}, ch = null, sebelum = null, habis = false, timer = null;
  var pilihan = (skrip === 'katakana' ? info.k : info.h).map(function (h) { return romaji(A, h); }).filter(function (v, i, a) { return a.indexOf(v) === i; });
  function soal() {
    var kol = daftar.filter(function (h) { return h !== sebelum; }); ch = kol[Math.floor(Math.random() * kol.length)]; sebelum = ch;
    var ops = pilihan.length > 5 ? acakKana([romaji(A, ch)].concat(ambilKana(pilihan.filter(function (r) { return r !== romaji(A, ch); }), 3))) : acakKana(pilihan);
    var w = wadah.querySelector('.kn-kilat-soal');
    w.innerHTML = '<span class="kn-besar jp">' + esc(ch) + '</span><div class="kn-kilat-ops">' + ops.map(function (o) { return '<button class="kn-kel" data-k-ops="' + esc(o) + '">' + esc(o) + '</button>'; }).join('') + '</div>';
    w.querySelectorAll('[data-k-ops]').forEach(function (b) {
      b.onclick = function () {
        if (habis) return;
        var benar = b.getAttribute('data-k-ops') === romaji(A, ch);
        catatKana(hasil, ch, benar ? 'benar' : 'salah');
        b.classList.add(benar ? 'benar' : 'keliru');
        if (!benar) w.querySelectorAll('[data-k-ops]').forEach(function (x) { if (x.getAttribute('data-k-ops') === romaji(A, ch)) x.classList.add('benar'); });
        var nB = 0, nT = 0; Object.keys(hasil).forEach(function (k) { nB += hasil[k][0]; nT += hasil[k][0] + hasil[k][1]; });
        var sk = wadah.querySelector('#kn-k-skor'); if (sk) sk.textContent = nB + '/' + nT;
        setTimeout(function () { if (!habis) soal(); }, benar ? 280 : 900);
      };
    });
  }
  function selesai() { habis = true; clearInterval(timer); if (opsi.selesai) opsi.selesai(hasil); }
  wadah.innerHTML = (opsi.judul ? kepalaSesi('Latihan Kilat · 2 menit', skrip, '<span class="jp">' + esc(info.label) + '</span> · cepat dan tanpa tekanan') : '') +
    '<div class="kartu kn-kilat"><div class="baris rata"><span class="chip">' + ik('kilat', 'ik-kecil') + '<span class="jp">' + esc(info.label) + '</span></span><b class="angka" id="kn-k-waktu">2:00</b><span class="redup kecil">Benar <b id="kn-k-skor">0/0</b></span></div><div class="kn-kilat-bar"><i id="kn-k-bar"></i></div><div class="kn-kilat-soal"></div>' +
    '<div class="baris" style="justify-content:center;margin-top:12px"><button class="tombol kecil hantu" data-k-akhir>' + (opsi.sela ? 'Selesai, kembali ke tes' : 'Akhiri sekarang') + '</button></div></div>';
  wadah.querySelector('[data-k-akhir]').onclick = selesai;
  var pernah = false;
  timer = setInterval(function () {
    if (!wadah.isConnected) { if (pernah) clearInterval(timer); return; } pernah = true;
    var sisa = Math.max(0, detik - Math.floor((Date.now() - mulai) / 1000)), w = wadah.querySelector('#kn-k-waktu'), b = wadah.querySelector('#kn-k-bar');
    if (w) w.textContent = Math.floor(sisa / 60) + ':' + ('0' + sisa % 60).slice(-2); if (b) b.style.width = (sisa / detik * 100) + '%';
    if (!sisa) selesai();
  }, 250);
  soal();
}

/* ---------- Tes 3 gerbang */
function romanisasi(A, w) {
  var out = '', i = 0;
  while (i < w.length) {
    var c = w.charAt(i), dua = w.slice(i, i + 2);
    if (dua.length === 2 && A.romaji[dua]) { out += A.romaji[dua]; i += 2; continue; }
    if (c === 'っ' || c === 'ッ') { var nx = A.romaji[w.slice(i + 1, i + 3)] || A.romaji[w.charAt(i + 1)] || 't'; out += nx.charAt(0); i++; continue; }
    if (c === 'ー') { out += out.slice(-1); i++; continue; }
    if ('ァィゥェォ'.indexOf(c) >= 0) { out = out.slice(0, -1) + { 'ァ': 'a', 'ィ': 'i', 'ゥ': 'u', 'ェ': 'e', 'ォ': 'o' }[c]; i++; continue; }
    out += A.romaji[c] || ''; i++;
  }
  return out;
}
function mirip(A, h) {
  var hasil = [];
  A.kembar.forEach(function (k) { if (k.huruf.indexOf(h) >= 0) k.huruf.forEach(function (x) { if (x !== h && skripDari(x) === skripDari(h)) hasil.push(x); }); });
  var b = barisInfo(A, A.barisDari[h]); if (b) (skripDari(h) === 'katakana' ? b.k : b.h).forEach(function (x) { if (x !== h) hasil.push(x); });
  return hasil.filter(function (x, i, a) { return a.indexOf(x) === i && A.romaji[x] !== A.romaji[h]; });
}
function soalHuruf(A, skrip, h, balik) {
  var pool = A.dasar[skrip].concat(A.variasi[skrip]), mr = mirip(A, h);
  var salah = mr.concat(acakKana(pool)).filter(function (x, j, a) { return x !== h && a.indexOf(x) === j && A.romaji[x] !== A.romaji[h] && (h.length === 2) === (x.length === 2); }).slice(0, 3);
  var ops = acakKana([h].concat(salah));
  return balik ? { jenis: 'r2k', h: h, tanya: A.romaji[h], ops: ops, kunci: ops.indexOf(h), huruf: [h] } : { jenis: 'k2r', h: h, tanya: h, ops: ops.map(function (x) { return A.romaji[x]; }), kunci: ops.indexOf(h), huruf: [h] };
}
function buatSoalTes(A, st, skrip, k, jumlah) {
  var lemah = lemahSkrip(st, skrip), soal = [];
  if (k === 'G1' || k === 'G2') {
    var kol = k === 'G1' ? A.dasar[skrip] : A.variasi[skrip], n = jumlah || A.gerbang[k].soal;
    if (k === 'G2') { var yo = kol.filter(function (h) { return h.length === 2; }), dk = kol.filter(function (h) { return h.length === 1; }); kol = pilihBerbobot(dk, lemah, Math.ceil(n / 2)).concat(pilihBerbobot(yo, lemah, Math.floor(n / 2))); }
    else kol = pilihBerbobot(kol, lemah, n);
    kol.slice(0, n).forEach(function (h, i) { soal.push(soalHuruf(A, skrip, h, i % 3 === 2)); });
  } else {
    var kata = pilihBerbobot(A.kata[skrip].map(function (x) { return x.w; }), [], jumlah || A.gerbang.G3.soal), peta = {}; A.kata[skrip].forEach(function (x) { peta[x.w] = x; });
    kata.forEach(function (w) {
      var x = peta[w], benar = x.r, salah = [], coba = 0, token = [], idx = [];
      for (var i = 0; i < w.length; i++) { var d = w.slice(i, i + 2); if (d.length === 2 && A.romaji[d]) { token.push(d); i++; } else token.push(w.charAt(i)); if (A.romaji[token[token.length - 1]]) idx.push(token.length - 1); }
      var huruf = idx.map(function (j) { return token[j]; });
      while (salah.length < 3 && coba < 60) {
        coba++; var j = idx[Math.floor(Math.random() * idx.length)], m = mirip(A, token[j]); if (!m.length) continue;
        var ganti = token.slice(); ganti[j] = m[Math.floor(Math.random() * m.length)];
        var r = romanisasi(A, ganti.join(''));
        if (r && r !== benar && salah.indexOf(r) < 0) salah.push(r);
      }
      var vok = 'aiueo', coba2 = 0;
      while (salah.length < 3 && coba2 < 40) { coba2++; var pos = [], t; for (t = 0; t < benar.length; t++) if (vok.indexOf(benar.charAt(t)) >= 0) pos.push(t); if (!pos.length) break; var q2 = pos[Math.floor(Math.random() * pos.length)], v2 = vok.charAt(Math.floor(Math.random() * 5)), r2 = benar.slice(0, q2) + v2 + benar.slice(q2 + 1); if (r2 !== benar && salah.indexOf(r2) < 0) salah.push(r2); }
      var ops = acakKana([benar].concat(salah));
      soal.push({ jenis: 'kata', h: w, tanya: w, arti: x.a, ops: ops, kunci: ops.indexOf(benar), huruf: huruf });
    });
  }
  return soal;
}
/* ---------- v1.9.6: soal tes gerbang = soal lama + Spot-the-Twin + Kana Sound-Snap, total tetap (15) */
var TES_CAMPUR = { twin: 3, snap: 3 };
/* bunyinya sama dengan huruf lain (を=お, ぢ=じ, づ=ず), jadi tidak adil ditanyakan lewat bunyi saja */
var BUNYI_KEMBAR = /[をヲじぢずづジヂズヅ]/;
/* が → か ; ば → は, ぱ ; きゃ → きゅ, きょ, ぎゃ */
function kembarVarian(A, h) {
  var v = infoVarian(h), ekor = v.kecil, kecil = skripDari(h) === 'katakana' ? 'ャュョ' : 'ゃゅょ', out = [];
  ['', '\u3099', '\u309A'].forEach(function (t) { out.push((v.dasar + t).normalize('NFC') + ekor); });
  if (ekor) kecil.split('').forEach(function (x) { out.push(v.awal + x); });
  return out.filter(function (x, i, a) { return x !== h && a.indexOf(x) === i && A.romaji[x] && A.romaji[x] !== A.romaji[h]; });
}
function soalTwinTes(A, skrip, h, kolam) {
  var varian = kolam === 'variasi', set = varian ? null : acakKana(A.kembar.filter(function (k) { return k.huruf.indexOf(h) >= 0 && k.huruf.every(function (x) { return skripDari(x) === skrip; }); }))[0];
  var boleh = function (x) { return x !== h && romaji(A, x) !== romaji(A, h) && (x.length === h.length || !varian); };
  var kembar = varian ? ambilKana(kembarVarian(A, h), 2) : set ? set.huruf.filter(boleh) : [];
  var isi = mirip(A, h).concat(acakKana(A[kolam][skrip])).filter(function (x, i, a) { return boleh(x) && kembar.indexOf(x) < 0 && a.indexOf(x) === i; });
  var grid = susunGridKembar(h, kembar, isi), v = infoVarian(h);
  return { jenis: 'twin', h: h, tanya: romaji(A, h), sel: grid.sel, sisa: grid.n, perlu: grid.n, kena: {}, kunci: 1, ops: ['', h], huruf: [h],
    tips: set ? set.tips : varian ? h + ' = ' + v.dasar + (v.tanda ? ' + ' + (v.tanda === 'tenten' ? '゛' : '゜') : '') + (v.kecil ? ' + ' + v.kecil + ' kecil' : '') + '.' : '' };
}
function soalSnapTes(A, skrip, h) {
  var b = barisInfo(A, A.barisDari[h]), ambil = function (x) { return skrip === 'katakana' ? x.k : x.h; };
  var kel = b.yoon ? keluargaYoon(ambil(b), skrip) : A.baris.filter(function (x) { return !x.yoon && x.dasar === b.dasar; }).map(function (x) { return { kode: x.kode, label: namaBaris(x, skrip), huruf: ambil(x) }; });
  return { jenis: 'snap', h: h, tanya: romaji(A, h), keluarga: kel, langkah: 1, kunci: 1, ops: ['', h], huruf: [h] };
}
function kolamTes(k) { return k === 'G2' ? 'variasi' : 'dasar'; }
function buatSoalGerbang(A, st, skrip, k) {
  var n = A.gerbang[k].soal, kolam = kolamTes(k), lemah = lemahSkrip(st, skrip), lama = buatSoalTes(A, st, skrip, k, n - TES_CAMPUR.twin - TES_CAMPUR.snap);
  var pakai = k === 'G3' ? [] : lama.map(function (q) { return q.h; });
  /* huruf untuk soal baru: belum dipakai di soal lain, huruf lemah didahulukan */
  var ambil = function (jml, saring) {
    var kol = A[kolam][skrip].filter(function (h) { return pakai.indexOf(h) < 0 && saring(h); }), h = pilihBerbobot(kol, lemah, jml).slice(0, jml);
    pakai = pakai.concat(h); return h;
  };
  var twin;
  if (kolam === 'variasi') twin = ambil(TES_CAMPUR.twin - 1, function (h) { return h.length === 1; }).concat(ambil(1, function (h) { return h.length === 2; }));
  else twin = ambil(TES_CAMPUR.twin, function (h) { return !/[へヘ]/.test(h) && A.kembar.some(function (x) { return x.huruf.indexOf(h) >= 0 && x.huruf.every(function (y) { return skripDari(y) === skrip; }); }); });
  var bunyi = function (h) { return !BUNYI_KEMBAR.test(h); };
  var snap = kolam === 'variasi' ? ambil(TES_CAMPUR.snap - 1, function (h) { return bunyi(h) && h.length === 1; }).concat(ambil(1, function (h) { return bunyi(h) && h.length === 2; })) : ambil(TES_CAMPUR.snap, bunyi);
  var baru = twin.map(function (h) { return soalTwinTes(A, skrip, h, kolam); }).concat(snap.map(function (h) { return soalSnapTes(A, skrip, h); }));
  /* soal pertama selalu bentuk yang sudah dikenal */
  return [lama[0]].concat(acakKana(lama.slice(1).concat(baru)));
}
function halTesKana(ctx, A, st, skrip, k) {
  var info = A.gerbang[k], g = st.skrip[skrip].gerbang, idx = ['G1', 'G2', 'G3'].indexOf(k);
  if (!info) { location.replace('#/kana?skrip=' + skrip); return; }
  if (!tesTerbuka(st, skrip) || (idx > 0 && !(g['G' + idx] && g['G' + idx].status === 'lulus'))) {
    ctx.el.innerHTML = kepalaSesi(info.judul, skrip) + '<div class="kartu kunci-banner"><div class="logo-bulat">' + ik('gembok') + '</div><div class="kunci-teks"><h3>' + (!tesTerbuka(st, skrip) ? KANA_TERTUTUP : 'Lulus Gerbang ' + idx + ' dulu') + '</h3><p class="redup">Tes gerbang dibuka berurutan: Gerbang 1 → 2 → 3.</p></div>' + (!tesTerbuka(st, skrip) ? '<a class="tombol" href="#/akses">' + ik('gembok') + 'Masukkan kode</a>' : '') + '<a class="tombol hitam" href="#/kana?skrip=' + skrip + '">Kana Studio</a></div>';
    return;
  }
  var S = { i: 0, soal: buatSoalGerbang(A, st, skrip, k), benar: 0, tt: 0, hasil: {}, beruntun: {}, mulai: Date.now(), kilat: {}, sudahTawar: {} }, timer = null;
  var jam = null, menit = info.menit || 15, tawaran = null, adaBunyi = S.soal.some(function (q) { return q.jenis === 'snap' && audioKana(st, q.h); });
  /* v1.9.6: satu timer untuk seluruh tes. Berhenti sementara selama Latihan Kilat; habis = tes langsung dinilai */
  function sisaDetik() { return Math.max(0, Math.ceil((S.akhir - (S.jeda || Date.now())) / 1000)); }
  function gambarJam() {
    var e = ctx.el.querySelector('#kn-jam'); if (!e) return; var d = sisaDetik();
    e.querySelector('b').textContent = Math.floor(d / 60) + ':' + ('0' + d % 60).slice(-2); e.classList.toggle('mepet', d <= 60);
  }
  function jalankanJam() {
    S.akhir = Date.now() + menit * 60000; clearInterval(jam);
    jam = setInterval(function () {
      if (ctx.basi() || S.usai) return clearInterval(jam);
      if (S.jeda) return;
      var d = sisaDetik(); gambarJam();
      if (d <= 60 && !S.ingat) { S.ingat = true; UI.toast('Sisa waktu 1 menit', 'info'); }
      if (d <= 0) { clearInterval(jam); S.habis = true; if (tawaran) { tawaran.tutup(); tawaran = null; } selesai(); }
    }, 250);
  }
  function intro() {
    ctx.el.innerHTML = kepalaSesi(info.judul, skrip, esc(teksSkripKana(info.ket, skrip))) + '<div class="kartu tumpuk" style="gap:12px;max-width:720px"><div class="baris" style="gap:10px;flex-wrap:wrap"><span class="chip">' + S.soal.length + ' soal</span><span class="chip">' + ik('jam', 'ik-kecil') + menit + ' menit</span><span class="chip">Lulus ≥ ' + info.ambang + '%</span>' + (info.detik ? '<span class="chip">' + ik('jam', 'ik-kecil') + info.detik + ' detik per kata</span>' : '') + '</div>' +
      '<div class="rekom">' + ik('pena') + '<span>' + (S.soal.length - TES_CAMPUR.twin - TES_CAMPUR.snap) + ' soal ' + (k === 'G3' ? 'membaca kata' : 'membaca huruf') + ', ' + TES_CAMPUR.twin + ' <b>Spot-the-Twin</b>, dan ' + TES_CAMPUR.snap + ' <b>Kana Sound-Snap</b>. Di dua jenis terakhir, satu ketukan yang salah langsung dihitung salah.' + (adaBunyi ? ' Nyalakan suara dulu.' : '') + '</span></div>' +
      '<div class="rekom">' + ik('jam') + '<span>Waktu ' + menit + ' menit untuk semua soal. Bila habis, tes langsung dinilai dan soal yang belum dijawab dihitung belum benar.</span></div>' +
      '<div class="rekom">' + ik('info') + '<span>Tidak yakin? Tekan <b>Saya belum tahu</b>: tidak mengurangi nilai, kartu hurufnya langsung muncul, dan hurufnya masuk daftar ulang.</span></div>' +
      '<div class="rekom">' + ik('kilat') + '<span>Salah atau belum tahu 3× beruntun di baris yang sama → ditawari <b>Latihan Kilat 2 menit</b>. Waktu tes berhenti selama latihan, lalu tes dilanjutkan.</span></div>' +
      '<button class="tombol hitam besar" data-aksi="mulai">Mulai ' + esc(info.judul.split('·')[0].trim()) + ' ' + ik('panah-kanan') + '</button></div>';
  }
  function barisSoal(q) { return A.barisDari[q.huruf[0]] || ''; }
  /* Anti-frustrasi: setelah gagal/belum tahu, soal berikutnya diambil dari baris yang sama agar kesulitan
   * baris itu cepat terlihat (3× beruntun → tawaran Latihan Kilat). Jumlah soal & penilaian tidak berubah. */
  function selidikBaris(bk) {
    var j = S.i + 1; if (j >= S.soal.length || barisSoal(S.soal[j]) === bk) return;
    if (k === 'G3') {
      for (var t = j + 1; t < S.soal.length; t++) if (S.soal[t].huruf.some(function (h) { return A.barisDari[h] === bk; })) { var x = S.soal[j]; S.soal[j] = S.soal[t]; S.soal[t] = x; S.soal[j].huruf.sort(function (a, b) { return (A.barisDari[b] === bk) - (A.barisDari[a] === bk); }); return; }
      return;
    }
    var jenis = S.soal[j].jenis, dipakai = S.soal.map(function (q) { return q.h; }), kol = hurufBaris(A, bk, skrip).filter(function (h) { return jenis !== 'snap' || !BUNYI_KEMBAR.test(h); }), baru = kol.filter(function (h) { return dipakai.indexOf(h) < 0; });
    var h = (baru.length ? baru : kol.filter(function (x) { return x !== S.soal[S.i].h; }))[0]; if (!h) return;
    h = acakKana(baru.length ? baru : [h])[0];
    /* jenis soalnya dipertahankan supaya komposisi 9 + 3 + 3 tidak berubah */
    S.soal[j] = jenis === 'twin' ? soalTwinTes(A, skrip, h, kolamTes(k)) : jenis === 'snap' ? soalSnapTes(A, skrip, h) : soalHuruf(A, skrip, h, j % 3 === 2);
  }
  function tampil() {
    clearInterval(timer);
    var q = S.soal[S.i], detik = q.jenis === 'kata' ? info.detik : 0, url = q.jenis === 'twin' || q.jenis === 'snap' ? audioKana(st, q.h) : '';
    var isi;
    if (q.jenis === 'twin') {
      isi = '<div class="kartu tengah kn-tes-twin"><span class="chip">' + ik('mata', 'ik-kecil') + 'Spot-the-Twin</span><p class="redup kecil" style="margin-top:8px">Ketuk semua huruf yang dibaca</p><div class="kn-tanya"><b class="kn-romaji besar">' + esc(q.tanya) + '</b>' + (url ? '<button class="bulat lembut" data-aksi="dengar" data-url="' + esc(url) + '" aria-label="Dengar">' + ik('speaker') + '</button>' : '') + '</div>' +
        '<p class="kecil redup" id="kn-sisa">' + q.sisa + ' huruf</p><div class="kn-grid">' + q.sel.map(function (h, j) { return '<button class="kn-sel jp' + (h.length > 1 ? ' dua' : '') + '" data-aksi="sel" data-j="' + j + '">' + esc(h) + '<small></small></button>'; }).join('') + '</div></div>';
    } else if (q.jenis === 'snap') {
      isi = '<div class="kartu kn-tes-snap"><div class="tengah"><span class="chip">' + ik('headphones', 'ik-kecil') + 'Kana Sound-Snap</span></div><div class="kn-tanya">' + (url ? '<button class="tombol besar hitam" data-aksi="dengar" data-url="' + esc(url) + '">' + ik('speaker') + 'Putar bunyi</button>' : '<span class="kecil redup">Audio sedang disiapkan · bunyinya:</span> <b class="kn-romaji besar">' + esc(q.tanya) + '</b>') + '</div>' +
        '<p class="kn-langkah-teks"><b>Langkah 1:</b> pilih keluarga barisnya</p><div class="kn-keluarga">' + q.keluarga.map(function (x) { return '<button class="kn-kel jp" data-aksi="kel" data-k="' + esc(x.kode) + '">' + esc(x.label) + '</button>'; }).join('') + '</div><div id="kn-l2"></div></div>';
    } else {
      isi = '<div class="kartu tengah kn-tanya-tes"><p class="redup kecil">' + (q.jenis === 'r2k' ? 'Pilih huruf untuk bunyi ini' : q.jenis === 'kata' ? 'Baca kata ini secepatnya' : 'Bagaimana bunyi huruf ini?') + '</p>' +
        (q.jenis === 'r2k' ? '<b class="kn-romaji raksasa">' + esc(q.tanya) + '</b>' : '<span class="kn-besar raksasa jp">' + esc(q.tanya) + '</span>') + '</div>' +
        '<div class="opsi-grid">' + q.ops.map(function (o, i) { return '<button class="opsi" data-aksi="opsi" data-i="' + i + '"><span class="huruf">' + (i + 1) + '</span><span' + (q.jenis === 'r2k' ? ' class="jp"' : ' class="latin"') + '>' + esc(o) + '</span></button>'; }).join('') + '</div>';
    }
    ctx.el.innerHTML = kepalaSesi(info.judul, skrip, 'Soal ' + (S.i + 1) + ' dari ' + S.soal.length) +
      '<div class="kn-tes"><div class="kn-tes-atas"><div class="kn-tes-bar"><i style="width:' + (S.i / S.soal.length * 100) + '%"></i></div><span class="kn-jam" id="kn-jam" role="timer" aria-label="Sisa waktu">' + ik('jam', 'ik-kecil') + '<b class="angka"></b></span></div>' +
      (detik ? '<div class="kn-detik"><i id="kn-detik"></i></div>' : '') + isi +
      '<div class="baris" style="justify-content:center;margin-top:14px"><button class="tombol belum-tahu" data-aksi="tidaktahu">' + ik('info') + 'Saya belum tahu</button></div><div id="kn-sela"></div></div>';
    gambarJam();
    if (url) setTimeout(function () { if (S.soal[S.i] === q && !q.dijawab && !ctx.basi()) UI.putar(url, ctx.el.querySelector('[data-aksi="dengar"]')); }, 300);
    if (detik) {
      var t0 = Date.now(), bar = ctx.el.querySelector('#kn-detik');
      timer = setInterval(function () { if (!bar.isConnected) return clearInterval(timer); var f = (Date.now() - t0) / 1000 / detik; bar.style.width = Math.max(0, 100 - f * 100) + '%'; if (f >= 1) { clearInterval(timer); jawab(-1, true); } }, 100);
    }
  }
  function tandaiSel(q, j, kelas) { var b = ctx.el.querySelector('.kn-sel[data-j="' + j + '"]'); if (b) { b.classList.add(kelas); b.querySelector('small').textContent = romaji(A, q.sel[j]); } }
  /* tampilkan jawaban soal Spot-the-Twin / Sound-Snap setelah dinilai */
  function bukaJawaban(q) {
    ctx.el.querySelectorAll('.kn-sel, .kn-kel').forEach(function (b) { b.disabled = true; });
    if (q.jenis === 'twin') q.sel.forEach(function (h, j) { if (h === q.h) tandaiSel(q, j, 'benar'); });
    if (q.jenis === 'snap') {
      var kel = q.keluarga.filter(function (x) { return x.huruf.indexOf(q.h) >= 0; })[0];
      ctx.el.querySelectorAll('.kn-kel').forEach(function (b) { if (b.getAttribute('data-k') === kel.kode || b.getAttribute('data-h') === q.h) b.classList.add('benar'); });
    }
  }
  function jawab(i, waktuHabis) {
    clearInterval(timer);
    var q = S.soal[S.i]; if (!q || q.dijawab || S.usai) return; q.dijawab = true; bukaJawaban(q);
    var tt = i < 0, benar = !tt && i === q.kunci;
    ctx.el.querySelectorAll('.opsi').forEach(function (b, j) { b.disabled = true; if (j === q.kunci) b.classList.add('benar'); else if (j === i) b.classList.add('salah'); });
    var bt = ctx.el.querySelector('[data-aksi="tidaktahu"]'); if (bt) { bt.disabled = true; if (tt) bt.classList.add('pilih'); }
    q.huruf.forEach(function (h) { catatKana(S.hasil, h, benar ? 'benar' : tt ? 'tt' : 'salah'); });
    if (benar) S.benar++; if (tt) S.tt++;
    var bk = barisSoal(q); S.beruntun[bk] = benar ? 0 : (S.beruntun[bk] || 0) + 1;
    if (!benar && !S.sudahTawar[bk]) selidikBaris(bk);
    var sela = ctx.el.querySelector('#kn-sela');
    if (tt) {
      var hc = q.huruf.filter(function (h) { return A.huruf[h] || A.huruf[hurufDasar(h)]; })[0] || q.huruf[0];
      sela.innerHTML = '<div class="kartu lilac kn-sela">' + (waktuHabis ? '<p class="kecil"><b>Waktu habis</b> — dihitung "belum tahu", tidak mengurangi nilai.</p>' : '') + (q.jenis === 'kata' ? '<p class="kecil">Kata <b class="jp">' + esc(q.h) + '</b> dibaca <b>' + esc(q.ops[q.kunci]) + '</b> (' + esc(q.arti) + '): ' + q.huruf.map(function (h) { return '<span class="jp">' + esc(h) + '</span>=' + esc(A.romaji[h]); }).join(' · ') + '</p>' : '') +
        kartuHtml(A, st, hc) + '<div class="baris" style="justify-content:flex-end;margin-top:10px"><button class="tombol hitam" data-aksi="lanjut">Lanjut ' + ik('panah-kanan') + '</button></div></div>';
      pasangKartu(sela);
      return tawarKilat(bk, false);
    }
    if (!benar) {
      sela.innerHTML = '<p class="kn-umpan galat">Jawaban: <b>' + esc(q.jenis === 'k2r' || q.jenis === 'kata' ? q.tanya + ' = ' + q.ops[q.kunci] : q.ops[q.kunci] + ' (' + q.tanya + ')') + '</b>' + (q.arti ? ' · ' + esc(q.arti) : '') + (q.tips ? '. ' + esc(q.tips) : '') + '</p><div class="baris" style="justify-content:center"><button class="tombol hitam" data-aksi="lanjut">Lanjut ' + ik('panah-kanan') + '</button></div>';
      return tawarKilat(bk, false);
    }
    sela.innerHTML = '<p class="kn-umpan ok">' + ik('cek', 'ik-kecil') + ' Benar' + (q.arti ? ' · ' + esc(q.arti) : '') + '</p>';
    setTimeout(function () { if (S.soal[S.i] === q) maju(); }, 650);
  }
  function tawarKilat(bk, paksa) {
    if (!bk || (S.beruntun[bk] || 0) < 3 || S.sudahTawar[bk]) return;
    S.sudahTawar[bk] = 1;
    var b = barisInfo(A, bk, skrip);
    tawaran = UI.modal({ judul: 'Latihan Kilat 2 menit?', onTutup: function () { tawaran = null; }, isi: '<p>Baris <b class="jp">' + esc(b.label) + '</b> sedang sulit (3× beruntun). Latihan kilat 2 menit sering membantu. Setelah selesai, tes dilanjutkan dari soal ini.</p><p class="redup kecil" style="margin-top:8px">Hasil latihan kilat tidak memengaruhi nilai tes.</p>',
      tombol: [{ label: 'Lanjut tes saja', kelas: 'hantu' }, { label: 'Mulai latihan kilat', kelas: 'hitam', aksi: function () { mulaiKilat(b); } }] });
  }
  function mulaiKilat(b) {
    var wadah = document.createElement('div'); S.jeda = Date.now();
    ctx.el.innerHTML = kepalaSesi('Sela: Latihan Kilat', skrip, 'Tes ' + esc(info.judul.split('·')[0].trim()) + ' dijeda di soal ' + (S.i + 1)); ctx.el.appendChild(wadah);
    latihanKilat(wadah, A, st, skrip, b, { sela: true, selesai: function (hasil) {
      if (Object.keys(hasil).length) simpanSesiKana({ skrip: skrip, jenis: 'latihan', mekanik: 'kilat', huruf: hasil }).catch(function () { });
      S.akhir += Date.now() - S.jeda; S.jeda = 0;   /* waktu latihan tidak memotong waktu tes */
      S.beruntun[b.kode] = 0; maju();
    } });
  }
  function maju() { S.i++; if (S.i < S.soal.length) tampil(); else selesai(); }
  function selesai() {
    if (S.usai) return; S.usai = true; clearInterval(timer); clearInterval(jam);
    var n = S.soal.length, kosong = S.soal.filter(function (q) { return !q.dijawab; }).length, skor = Math.round(S.benar / n * 100), lulus = skor >= info.ambang, berikut = ['G1', 'G2', 'G3'][idx + 1];
    var ekstra = '<p><b>' + (lulus ? 'Lulus ' : 'Belum lulus ') + esc(info.judul) + '</b> · skor ' + skor + '% (ambang ' + info.ambang + '%)</p>' + (S.habis ? '<p class="kecil">' + ik('jam', 'ik-kecil') + ' Waktu ' + menit + ' menit habis' + (kosong ? '. ' + kosong + ' soal belum dijawab' : '') + '.</p>' : '') +
      (lulus && berikut ? '<a class="tombol hijau" href="#/kana?skrip=' + skrip + '&tes=' + berikut + '">Lanjut ' + esc(A.gerbang[berikut].judul.split('·')[0].trim()) + ' ' + ik('panah-kanan') + '</a>' : '') +
      (lulus && !berikut ? '<p class="kecil">Semua gerbang ' + skrip + ' selesai!' + (skrip === 'hiragana' && !st.skrip.katakana.lulus ? ' Lanjutkan ke katakana untuk badge Kana Ready.' : '') + '</p>' : '') +
      '<div id="kn-ready"></div>';
    ctx.el.innerHTML = kepalaSesi(info.judul + ' — hasil', skrip) + ringkasSesiHtml(A, st, skrip, S.hasil, (lulus ? 'Lulus! ' : skor >= info.ambang - 20 ? 'Hampir! ' : 'Belum lulus, ') + skor + '%', ekstra, { benar: S.benar, soal: n });
    var simpan = ctx.el.querySelector('#kn-simpan');
    simpanSesiKana({ skrip: skrip, jenis: 'tes', gerbang: idx + 1, soal: n, benar: S.benar, tidak_tahu: S.tt, menit: Math.max(1, Math.round((Date.now() - S.mulai) / 60000)), huruf: S.hasil }).then(function (r) {
      if (simpan) simpan.innerHTML = ik('cek', 'ik-kecil') + ' Hasil tersimpan';
      var kr = ctx.el.querySelector('#kn-ready'); if (!kr) return;
      if (r.baru_ready) kr.innerHTML = '<div class="kartu mint kn-selamat"><b>' + ik('piala', 'ik-kecil') + ' Kana Ready!</b><p class="kecil">Hiragana & katakana tuntas. Badge Kana Ready tampil di dashboard' + (st.akses === 'penuh' ? ' dan Jalur Belajar' : '') + '.</p></div>';
      /* v1.10.0: lulus Gerbang 1 hiragana → bab pembuka terbuka saat itu juga */
      if (lulus && skrip === 'hiragana' && idx === 0 && r.wajib && r.pembuka && r.pembuka.terbuka) kr.innerHTML = '<div class="kartu mint kn-selamat kn-buka-bab"><b>' + ik('piala', 'ik-kecil') + ' Bab ' + esc(r.pembuka.nomor) + ' terbuka!</b><p class="kecil">Hiragana dasarmu lulus. Kamu sudah bisa mulai <b>' + UI.jp(r.pembuka.judul) + '</b>. Gerbang lainnya dikerjakan sambil belajar.</p><a class="tombol hitam" href="#/bab/' + esc(r.pembuka.id) + '">Mulai Bab ' + esc(r.pembuka.nomor) + ' ' + ik('panah-kanan') + '</a></div>';
      /* v1.9.0: siswa tanpa aktivasi yang kananya tuntas → ajakan lanjut ke N5 */
      if (lulus && !berikut && st.akses !== 'penuh') kr.innerHTML += ajakanLanjutN5(r.kana_ready, skrip, st);
    }, function (e) { if (simpan) simpan.innerHTML = '<span class="galat">' + esc(e.message) + '</span> <button class="tombol kecil" onclick="location.reload()">Coba lagi</button>'; });
  }
  ctx.aksi({
    mulai: function () { S.mulai = Date.now(); UI.siapkanAudio(S.soal.filter(function (q) { return q.jenis === 'twin' || q.jenis === 'snap'; }).map(function (q) { return audioKana(st, q.h); }).filter(Boolean)); jalankanJam(); tampil(); },
    opsi: function (b) { jawab(+b.getAttribute('data-i')); },
    dengar: function (b) { UI.putar(b.getAttribute('data-url'), b); },
    sel: function (b) {
      var q = S.soal[S.i], j = +b.getAttribute('data-j'); if (q.jenis !== 'twin' || q.dijawab || q.kena[j]) return;
      if (q.sel[j] !== q.h) { tandaiSel(q, j, 'keliru'); return jawab(0); }
      q.kena[j] = 1; q.sisa--; tandaiSel(q, j, 'benar');
      var sisa = ctx.el.querySelector('#kn-sisa'); if (sisa) sisa.textContent = q.sisa ? q.sisa + ' huruf lagi' : 'Semua ketemu!';
      if (!q.sisa) jawab(1);
    },
    kel: function (b) {
      var q = S.soal[S.i]; if (q.jenis !== 'snap' || q.dijawab || q.langkah !== 1) return;
      var kel = q.keluarga.filter(function (x) { return x.kode === b.getAttribute('data-k'); })[0];
      if (kel.huruf.indexOf(q.h) < 0) { b.classList.add('keliru'); return jawab(0); }
      q.langkah = 2; b.classList.add('benar'); ctx.el.querySelectorAll('.kn-kel').forEach(function (x) { x.disabled = true; });
      ctx.el.querySelector('#kn-l2').innerHTML = '<p class="kn-langkah-teks"><b>Langkah 2:</b> pilih hurufnya</p><div class="kn-keluarga huruf">' + kel.huruf.map(function (x) { return '<button class="kn-kel jp besar" data-aksi="pilihH" data-h="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>';
    },
    pilihH: function (b) { var q = S.soal[S.i]; if (q.jenis !== 'snap' || q.dijawab || q.langkah !== 2) return; if (b.getAttribute('data-h') === q.h) return jawab(1); b.classList.add('keliru'); jawab(0); },
    tidaktahu: function () { jawab(-1); },
    lanjut: function () { maju(); },
    ulang: function () { Router.tampilkan({ diam: true }); }
  });
  intro();
}

/* ---------- v1.9.0: siswa tanpa aktivasi */
function bannerKanaGratis(st, skrip) {
  if (st.kana_ready && tesTerbuka(st, 'hiragana') && tesTerbuka(st, 'katakana')) return ajakanLanjutN5(true, skrip, st);
  var m = st.gratis || 'pratinjau', judul = 'Pratinjau Kana Studio', isi = 'Baris <b class="jp">あ・か</b> (dan <b class="jp">ア・カ</b>) terbuka untuk dicoba. Baris lain dan tes gerbang terbuka setelah akses lifetime aktif.';
  if (m === 'semua') { judul = 'Kana Studio gratis'; isi = 'Semua hiragana, katakana, dan Gerbang 1–3 terbuka tanpa bayar. Materi N5 lengkap terbuka dengan akses lifetime.'; }
  else if (m === 'hiragana') { judul = 'Hiragana gratis'; isi = 'Semua hiragana dan Gerbang 1–3 hiragana terbuka tanpa bayar. Untuk katakana, baris <b class="jp">ア・カ</b> bisa dicoba; sisanya terbuka dengan akses lifetime.'; }
  return '<div class="kartu kunci-banner' + (m === 'pratinjau' ? '' : ' gratis') + '" style="margin-bottom:18px"><div class="logo-bulat">' + ik(m === 'pratinjau' ? 'gembok' : 'sparkle') + '</div><div class="kunci-teks"><h3>' + judul + '</h3><p class="redup">' + isi + '</p></div><a class="tombol' + (m === 'pratinjau' ? ' hitam' : '') + '" href="#/akses">' + ik('gembok') + 'Masukkan kode</a></div>';
}
function ajakanLanjutN5(ready, skrip, st) {
  var g = window.Sesi && Sesi.gratis ? Sesi.gratis() : null, bab = (g && g.bab && g.bab[0]) || null;
  if (!ready) {
    var lain = skrip === 'hiragana' ? 'katakana' : 'hiragana';
    if (tesTerbuka(st, lain)) return '';
    return '<div class="kartu lilac kn-lanjut"><div class="kn-lanjut-t"><h3>' + (skrip === 'hiragana' ? 'Hiragana' : 'Katakana') + ' tuntas</h3><p class="kecil">' + (lain === 'katakana' ? 'Katakana' : 'Hiragana') + ' lengkap dan materi N5 terbuka dengan akses lifetime.</p></div><div class="baris"><a class="tombol hitam" href="#/akses">' + ik('gembok') + 'Aktivasi</a></div></div>';
  }
  return '<div class="kartu lilac kn-lanjut" style="margin-bottom:18px"><div class="kn-lanjut-t"><h3>Kana-mu sudah siap, lanjut N5</h3><p class="kecil">' + (bab ? 'Mulai dari ' + esc(bab.level) + ' Bab ' + esc(bab.nomor) + ' tanpa bayar. Bab berikutnya terbuka dengan akses lifetime.' : 'Materi N5 terbuka dengan akses lifetime, sekali bayar.') + '</p></div><div class="baris">' +
    (bab ? '<a class="tombol hitam" href="#/bab/' + esc(bab.id) + '">Coba ' + esc(bab.level) + ' Bab ' + esc(bab.nomor) + ' gratis ' + ik('panah-kanan') + '</a>' : '') + '<a class="tombol' + (bab ? '' : ' hitam') + '" href="#/akses">' + ik('gembok') + 'Aktivasi</a></div></div>';
}

/* kartu pintu "Aturan baca & tulis kana": beranda Kana Studio dan, setelah Kana Ready, Dashboard */
function pintuAturan(skrip) {
  return '<div class="kartu at-pintu"><span class="logo-bulat">' + ik('buku') + '</span><div class="at-pintu-teks"><h3>Aturan baca & tulis kana</h3><p class="redup kecil">Ketukan, <span class="jp">っ</span> kecil, vokal panjang, urutan goresan, dan lainnya. Ada contoh dan suaranya.</p></div><div class="baris" style="gap:8px"><a class="tombol hitam kecil" href="#/kana?skrip=' + skrip + '&m=aturan&bagian=baca">Cara membaca</a><a class="tombol kecil" href="#/kana?skrip=' + skrip + '&m=aturan&bagian=tulis">Cara menulis</a></div></div>';
}
/* v1.9.9: Dashboard siswa yang sudah Kana Ready. Blok "Kana Studio · tuntas" diganti dua pintu ini. */
function kartuKanaLulus(st) { return '<div class="kn-lulus" data-tur="baca">' + pintuAturan('hiragana') + (window.pintuBaca ? pintuBaca(st, 'hiragana') : '') + '</div>'; }

/* ---------- Kartu Kana Studio untuk halaman lain (Jalur, Dashboard, Placement, Latihan) */
function kartuKanaStudio(st, opsi) {
  opsi = opsi || {};
  var ready = st && st.kana_ready, terbatas = st && !(tesTerbuka(st, 'hiragana') && tesTerbuka(st, 'katakana')), gratisPenuh = st && st.akses !== 'penuh' && !terbatas;
  var gl = function (s) { var g = st && st.skrip[s] ? st.skrip[s].gerbang : {}; return ['G1', 'G2', 'G3'].filter(function (k) { return g[k] && g[k].status === 'lulus'; }).length; };
  return '<a class="kn-kartu-mini' + (opsi.kelas ? ' ' + opsi.kelas : '') + '" href="#/kana"><span class="kn-ikon jp">あア</span><span class="kn-tk"><b>Kana Studio' + (opsi.pra ? ' · modul pelengkap pra-N5' : '') + '</b><small>' +
    (ready ? 'Hiragana & katakana tuntas.' : st ? 'Hiragana ' + gl('hiragana') + '/3 · Katakana ' + gl('katakana') + '/3 gerbang' + (gratisPenuh ? ' · gratis' : terbatas ? (tesTerbuka(st, 'hiragana') ? ' · hiragana gratis' : ' · pratinjau baris あ・か') : '') : 'Belajar hiragana & katakana lewat kartu, menulis, dan bunyi.') + '</small></span>' +
    (ready ? '<span class="lencana hijau kn-ready">' + ik('cek', 'ik-kecil') + 'Kana Ready</span>' : '<span class="tombol kecil ' + (opsi.hitam ? 'hitam' : '') + '">' + (st && st.pernah_tes ? 'Lanjut' : 'Mulai') + ' ' + ik('panah-kanan') + '</span>') + '</a>';
}
/* v1.10.0: satu langkah berikutnya yang jelas di atas Kana Studio, untuk siswa yang wajib kana */
function kartuLangkahKana(A, st, skrip, belumAktif) {
  var P = st.pembuka;
  if (!P) return '<div class="kartu peach" style="margin-bottom:18px"><b>' + ik('info', 'ik-kecil') + ' Wajib dari hasil placement</b><p class="redup kecil" style="margin-top:4px">Selesaikan Gerbang 1–3 hiragana dan katakana. ' + (belumAktif ? 'Setelah Kana Ready, kamu bisa mulai N5.' : 'Begitu Kana Ready, alur belajar N5 terbuka otomatis.') + '</p></div>';
  var g = st.skrip[skrip].gerbang, lulus = function (k) { return !!(g[k] && g[k].status === 'lulus'); }, nama = skrip === 'hiragana' ? 'hiragana' : 'katakana';
  var sisa = A.baris.filter(function (b) { return b.dasar && !BarisKuasai.ada(st, skrip, b.kode); })[0], tes = ['G1', 'G2', 'G3'].filter(function (k) { return !lulus(k); })[0], href, label, isi;
  if (!tes) { var s2 = skrip === 'hiragana' ? 'katakana' : 'hiragana'; href = '#/kana?skrip=' + s2; label = 'Lanjut ' + s2; isi = 'Semua gerbang ' + nama + ' lulus. Tinggal ' + s2 + '.'; }
  else if (sisa && tes === 'G1') { var h = (skrip === 'hiragana' ? sisa.h : sisa.k)[0], awal = sisa.kode === 'a'; href = '#/kana?skrip=' + skrip + '&m=kartu&baris=' + sisa.kode; label = (awal ? 'Mulai dari ' : 'Lanjut baris ') + '<span class="jp">' + esc(h) + '</span>'; isi = 'Pelajari 10 baris dasar lewat kartu, lalu ikut tes Gerbang 1. Baris yang sudah kamu kuasai bisa dicentang di tabel.'; }
  else { href = '#/kana?skrip=' + skrip + '&tes=' + tes; label = 'Ikut tes Gerbang ' + tes.slice(1); isi = tes === 'G1' ? 'Semua baris dasar sudah dikuasai. Saatnya tes 15 soal.' : 'Lanjutkan ke gerbang berikutnya.'; }
  return '<div class="kartu peach baris kn-lanjutkan"><div class="kn-lanjutkan-t"><b>' + (P.terbuka ? 'Langkah berikutnya' : 'Mulai dari sini') + '</b><p class="redup kecil">' + isi + '</p></div><div class="baris" style="gap:8px"><a class="tombol hitam" href="' + href + '">' + label + ' ' + ik('panah-kanan') + '</a>' + (P.terbuka ? '<a class="tombol" href="#/bab/' + esc(P.id) + '">Buka Bab ' + esc(P.nomor) + '</a>' : '') + '</div></div>';
}
/* v1.6.0: kartu besar saat placement mewajibkan Kana Studio sebelum alur N5 */
function kartuKanaWajib(st, opsi) {
  var gl = function (s) { var g = st && st.skrip && st.skrip[s] ? st.skrip[s].gerbang : {}; return ['G1', 'G2', 'G3'].filter(function (k) { return g[k] && g[k].status === 'lulus'; }).length; };
  var belumAktif = !!(st && st.akses && st.akses !== 'penuh'), pratinjau = belumAktif && !(tesTerbuka(st, 'hiragana') && tesTerbuka(st, 'katakana'));
  /* v1.10.0: bab pembuka cukup Gerbang 1 hiragana. opsi.bab = bab yang sedang dicoba dibuka */
  var P = st && st.pembuka, lain = !!(P && opsi && opsi.bab && opsi.bab !== P.id), cip = 'Langkah pertama', judul = 'Selesaikan Kana Studio dulu',
    isi = 'Hasil placement: kamu perlu lancar membaca hiragana &amp; katakana. ' + (belumAktif ? 'Setelah semua gerbang lulus (Kana Ready), kamu siap mulai N5.' : 'Alur belajar N5 terbuka otomatis setelah semua gerbang lulus (Kana Ready).');
  if (P && lain) { judul = 'Bab ini menunggu Kana Studio'; cip = 'Belum terbuka'; isi = 'Terbuka setelah semua gerbang hiragana dan katakana lulus.' + (P.terbuka ? ' Sambil itu, Bab ' + esc(P.nomor) + ' sudah bisa dipelajari.' : ''); }
  else if (P && P.terbuka) { cip = 'Sambil belajar Bab ' + esc(P.nomor); judul = 'Lanjutkan Kana Studio'; isi = 'Hiragana dasarmu lulus dan Bab ' + esc(P.nomor) + ' sudah terbuka. Lulus gerbang lainnya sebelum masuk bab berikutnya.'; }
  else if (P) { judul = 'Mulai dari hiragana'; isi = 'Pelajari hurufnya, lalu ikut tes Gerbang 1 hiragana. Setelah lulus, Bab ' + esc(P.nomor) + ' langsung terbuka.'; }
  return '<div class="kartu kn-wajib"><div class="baris" style="gap:14px;align-items:flex-start;flex-wrap:wrap"><span class="kn-ikon jp">あア</span><div style="flex:1;min-width:220px"><span class="chip">' + cip + '</span><h2 style="margin-top:6px">' + judul + '</h2>' +
    '<p class="redup">' + isi + '</p>' +
    '<div class="baris" style="gap:8px;margin-top:10px;flex-wrap:wrap"><span class="lencana ' + (gl('hiragana') === 3 ? 'hijau' : 'ungu') + ' polos">Hiragana ' + gl('hiragana') + '/3 gerbang</span><span class="lencana ' + (gl('katakana') === 3 ? 'hijau' : 'ungu') + ' polos">Katakana ' + gl('katakana') + '/3 gerbang</span></div>' +
    (pratinjau ? '<p class="kecil" style="margin-top:10px">' + ik('gembok', 'ik-kecil') + (tesTerbuka(st, 'hiragana') ? ' Hiragana terbuka gratis. Tes katakana terbuka setelah akses lifetime aktif.' : ' Tes gerbang terbuka setelah akses lifetime aktif. Baris あ・か tetap bisa dilatih.') + '</p>' : '') + '</div>' +
    '<div class="tumpuk" style="gap:8px">' + (P && lain && P.terbuka ? '<a class="tombol besar" href="#/bab/' + esc(P.id) + '">Buka Bab ' + esc(P.nomor) + '</a>' : '') + '<a class="tombol hitam besar" href="#/kana?skrip=' + (gl('hiragana') === 3 ? 'katakana' : 'hiragana') + '">' + ik('pena') + 'Buka Kana Studio</a>' + (pratinjau ? '<a class="tombol" href="#/akses">' + ik('gembok') + 'Aktivasi</a>' : '') + '</div></div></div>';
}
/* Admin: ringkasan Kana siswa di laci Pengguna (sub-panel opsional) */
function kanaAdminHtml(st) {
  var nm = { hiragana: 'Hiragana', katakana: 'Katakana' };
  return '<div class="kartu"><div class="baris rata" style="margin-bottom:8px"><h3>Kana Studio</h3>' + (st.wajib ? '<span class="lencana merah polos">Wajib (hasil placement)</span>' : '') + (st.kana_ready ? lencanaKana(st) : st.bantu_baca_ekstra ? '<span class="lencana kuning polos">Bantu baca ekstra</span>' : '<span class="lencana abu polos">' + (st.pernah_tes ? 'Belum lulus' : 'Belum dites') + '</span>') + '</div>' +
    ['hiragana', 'katakana'].map(function (s) {
      var x = st.skrip[s], g = x.gerbang;
      return '<div class="baris rata kecil" style="padding:6px 0;border-bottom:1px solid var(--garis)"><span><b>' + nm[s] + '</b> · ' + x.dikuasai + ' baris dikuasai</span><span>' + ['G1', 'G2', 'G3'].map(function (k) { var o = g[k]; return '<span class="lencana ' + (o ? (o.status === 'lulus' ? 'hijau' : 'kuning') : 'abu') + ' polos" title="' + k + '">' + k + (o ? ' ' + o.skor + '%' : '') + '</span>'; }).join(' ') + '</span></div>';
    }).join('') + (st.lemah && st.lemah.length ? '<p class="kecil redup" style="margin-top:8px">Huruf lemah: <span class="jp">' + st.lemah.map(esc).join(' ') + '</span></p>' : '') + '</div>';
}
