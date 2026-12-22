/* =====================================================================
 * hal-kana.js — Kana Studio v1.5.0 (modul pelengkap pra-N5, aditif)
 * Rute #/kana: tabel hiragana & katakana, 4 mekanik interaktif yang
 * berjalan 100% di browser (Morph-Story, Stroke-Pulse & Ghost Trace,
 * Spot-the-Twin, Kana Sound-Snap), Latihan Kilat 2 menit, dan tes
 * 3 gerbang. Server hanya dipanggil 2 kali: kana.status (baca, cache)
 * dan kana.simpanSesi (sekali di akhir sesi). Aset: data/kana_assets.json.
 * ===================================================================== */
var KANA_V = '1.6.0';
var KanaAset = null, janjiKanaAset = null;
/* Bantu baca ekstra (dari kana.status): menampilkan bacaan kana di kartu pola. Tidak mengunci apa pun. */
var KANA_BANTU = false;
var KANA_TERTUTUP = 'Terbuka setelah akses penuh aktif';

function muatAsetKana() {
  if (KanaAset) return Promise.resolve(KanaAset);
  if (!janjiKanaAset) janjiKanaAset = fetch('./data/kana_assets.json?v=' + KANA_V).then(function (r) { if (!r.ok) throw new Error('Aset Kana Studio tidak dapat dimuat (HTTP ' + r.status + ').'); return r.json(); })
    .then(function (a) { KanaAset = siapkanAsetKana(a); return KanaAset; }, function (e) { janjiKanaAset = null; throw e; });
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
  Object.keys(a.huruf).forEach(function (h) { var x = a.huruf[h]; x.g = String(x.s).split(';').map(function (s) { return s.trim().split(/\s+/).map(function (p) { var v = p.split(','); return [+v[0], +v[1]]; }); }); });
  return a;
}
function kanaKeHira(s) { return String(s || '').replace(/[\u30A1-\u30F6]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }); }
function skripDari(ch) { return /[\u30A1-\u30FA]/.test(String(ch || '')) ? 'katakana' : 'hiragana'; }
function hurufBaris(A, kode, skrip) { var b = A.baris.filter(function (x) { return x.kode === kode; })[0]; return b ? (skrip === 'katakana' ? b.k : b.h) : []; }
function barisInfo(A, kode) { return A.baris.filter(function (x) { return x.kode === kode; })[0]; }
function romaji(A, ch) { return A.romaji[ch] || ''; }
/* Huruf dasar untuk dakuten/handakuten/yōon (が → か, きゃ → き) */
function hurufDasar(ch) { var c = String(ch).charAt(0), n = c.normalize ? c.normalize('NFD').charAt(0) : c; return n; }
function audioKana(st, ch) { return st && st.audio ? st.audio[kanaKeHira(ch)] || '' : ''; }
function acakKana(arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function ambilKana(arr, n) { return acakKana(arr).slice(0, n); }
function barisTerbuka(st, kode) { return !st.baris_terbuka || st.baris_terbuka.indexOf(kode) >= 0; }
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
function hiasanSvg(A, h) {
  return (h.hs || []).map(function (x) {
    var w = A.warna[x[1]] || '#8A8FA3';
    if (x[0] === 'g') return '<path d="' + x[2] + '" fill="none" stroke="' + w + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
    if (x[0] === 'i') return '<path d="' + x[2] + '" fill="' + w + '" fill-opacity=".22"/>';
    return '<path d="' + x[2] + '" fill="' + w + '"/>';
  }).join('');
}
function kerangkaSvg(h, warna, tebal, kelas) { return h.g.map(function (g, i) { return '<path class="' + (kelas || '') + '" data-g="' + i + '" d="' + jalurGores(g) + '" fill="none" stroke="' + warna + '" stroke-width="' + tebal + '" stroke-linecap="round" stroke-linejoin="round"/>'; }).join(''); }
function glyphSvg(ch, warna) { return '<text x="50" y="84" font-size="90" text-anchor="middle" fill="' + (warna || 'var(--ink)') + '" style="font-family:var(--f-jp);font-weight:500">' + esc(ch) + '</text>'; }

/* ---------- Morph-Story: slider 0% (benda) → 100% (huruf) + Dengar */
function morphHtml(A, st, ch, opsi) {
  opsi = opsi || {};
  var dasar = A.huruf[ch] ? ch : hurufDasar(ch), h = A.huruf[dasar];
  if (!h) return '<p class="redup">Cerita untuk huruf ini belum tersedia.</p>';
  var w = A.warna[h.w] || '#2170E4', url = audioKana(st, ch), varian = dasar !== ch;
  return '<div class="kn-morph" data-ch="' + esc(ch) + '">' +
    '<div class="kn-morph-gbr"><svg viewBox="0 0 100 100" role="img" aria-label="' + esc(h.kk + ' berubah menjadi huruf ' + dasar) + '">' +
    '<g class="km-benda"><g class="km-hias">' + hiasanSvg(A, h) + '</g><g class="km-gores">' + kerangkaSvg(h, w, 8) + '</g></g><g class="km-huruf" opacity="0">' + glyphSvg(dasar) + '</g></svg></div>' +
    '<div class="kn-morph-teks"><div class="baris" style="gap:10px;align-items:baseline"><span class="kn-besar jp">' + esc(ch) + '</span><b class="kn-romaji">' + esc(romaji(A, ch)) + '</b>' + (varian ? '<span class="lencana ungu polos">dasar ' + esc(dasar) + '</span>' : '') + '</div>' +
    '<p class="kn-kunci"><span class="kn-titik" style="background:' + w + '"></span><b>' + esc(h.kk) + '</b></p><p class="redup">' + esc(h.cr) + '</p>' +
    (varian ? '<p class="kecil" style="margin-top:6px">' + esc(ch.length === 2 ? ch.charAt(0) + ' + ' + ch.charAt(1) + ' kecil dibaca menyatu: ' + romaji(A, ch) + '.' : 'Tambahkan tanda ' + (/[ぱぴぷぺぽパピプペポ]/.test(ch) ? 'maru ゜' : 'tenten ゛') + ' pada ' + dasar + ' → bunyi berubah menjadi ' + romaji(A, ch) + '.') + '</p>' : '') +
    '<div class="kn-slider"><span class="kecil redup">Benda</span><input type="range" min="0" max="100" value="0" aria-label="Geser dari gambar benda ke huruf"><span class="kecil redup">Huruf</span></div>' +
    '<div class="baris" style="gap:8px;margin-top:10px"><button class="tombol kecil" data-km="main">' + ik('main') + 'Putar perubahan</button>' +
    (url ? '<button class="tombol kecil lembut" data-km="dengar" data-url="' + esc(url) + '">' + ik('speaker') + 'Dengar</button>' : '<span class="kecil redup" title="Admin membuat audio di Materi & Impor → Audio & uji (bab KANA)">' + ik('headphones', 'ik-kecil') + ' Audio sedang disiapkan</span>') +
    (opsi.tulis && A.huruf[ch] ? '<a class="tombol kecil hantu" href="#/kana?skrip=' + skripDari(ch) + '&m=trace&baris=' + esc(A.barisDari[ch]) + '&h=' + encodeURIComponent(ch) + '">' + ik('pena') + 'Latih tulis</a>' : '') + '</div></div></div>';
}
function pasangMorph(el) {
  if (window.UI && UI.siapkanAudio) UI.siapkanAudio(el);
  el.querySelectorAll('.kn-morph').forEach(function (m) {
    var sl = m.querySelector('input[type=range]'), hias = m.querySelector('.km-hias'), gores = m.querySelector('.km-gores'), huruf = m.querySelector('.km-huruf'), anim = null;
    function setel(v) {
      var t = v / 100;
      hias.setAttribute('opacity', Math.max(0, 1 - t * 1.6).toFixed(2));
      gores.setAttribute('opacity', Math.max(0, 1 - Math.max(0, t - .35) / .5).toFixed(2));
      gores.querySelectorAll('path').forEach(function (p) { p.setAttribute('stroke-width', (8 - 4 * t).toFixed(1)); });
      huruf.setAttribute('opacity', Math.max(0, (t - .3) / .7).toFixed(2));
    }
    sl.addEventListener('input', function () { if (anim) { cancelAnimationFrame(anim); anim = null; } setel(+sl.value); });
    var bm = m.querySelector('[data-km="main"]');
    if (bm) bm.onclick = function () {
      var t0 = null, dari = +sl.value >= 100 ? 0 : +sl.value;
      function langkah(ts) { if (!t0) t0 = ts; var v = Math.min(100, dari + (ts - t0) / 16); sl.value = v; setel(v); if (v < 100 && m.isConnected) anim = requestAnimationFrame(langkah); else anim = null; }
      anim = requestAnimationFrame(langkah);
    };
    var bd = m.querySelector('[data-km="dengar"]'); if (bd) bd.onclick = function () { UI.putar(bd.getAttribute('data-url'), bd); };
    setel(0);
    if (m.hasAttribute('data-otomatis') && bm) setTimeout(function () { bm.click(); }, 350);
  });
}
function bukaMorph(A, st, ch) {
  UI.modal({ judul: 'Morph-Story · ' + ch, isi: morphHtml(A, st, ch, { tulis: true }), siap: function (el) { var m = el.querySelector('.kn-morph'); if (m) m.setAttribute('data-otomatis', '1'); pasangMorph(el); } });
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
    if (q.m) return halLatihanKana(ctx, A, st, skrip, q.m, q.baris || 'a');
    return halBerandaKana(ctx, A, st, skrip);
  }, function (e) {
    ctx.el.innerHTML = '<div class="judul-hal"><h1>Kana Studio</h1></div><div class="kartu pink"><p>' + esc(e.message) + '</p><button class="tombol" style="margin-top:12px" onclick="location.reload()">Muat ulang</button></div>';
  });
} });

/* ---------- Beranda Kana Studio */
var MEKANIK_KANA = [
  ['morph', 'Morph-Story', 'Geser gambar benda menjadi huruf, lalu dengarkan bunyinya.', 'sparkle', 'peach'],
  ['trace', 'Stroke-Pulse & Ghost Trace', 'Ikuti denyut goresan: arah dan urutan diperiksa.', 'pena', 'lavender'],
  ['twin', 'Spot-the-Twin', 'Temukan huruf yang benar di antara kembarannya.', 'mata', 'mint'],
  ['snap', 'Kana Sound-Snap', 'Dengar dulu, pilih keluarga baris, lalu hurufnya.', 'headphones', 'biru']
];
function halBerandaKana(ctx, A, st, skrip) {
  var sk = st.skrip[skrip], g = sk.gerbang, pratinjau = st.akses !== 'penuh', pilih = ctx.st.baris || 'a';
  if (!barisTerbuka(st, pilih)) pilih = 'a';
  var lemah = lemahSkrip(st, skrip);
  var statusBaris = function (kode) { var b = sk.baris[kode]; if (!barisTerbuka(st, kode)) return '<span class="kn-gembok" title="' + KANA_TERTUTUP + '">' + ik('gembok') + '</span>'; return b ? '<span class="lencana ' + (b.status === 'kuasai' ? 'hijau' : 'kuning') + ' polos">' + (b.status === 'kuasai' ? 'Dikuasai' : b.skor + '%') + '</span>' : '<span class="redup kecil">Baru</span>'; };
  var barisHtml = function (b) {
    var buka = barisTerbuka(st, b.kode), daftar = skrip === 'katakana' ? b.k : b.h;
    return '<div class="kn-baris' + (buka ? '' : ' terkunci') + (pilih === b.kode ? ' dipilih' : '') + '"><button class="kn-label" data-aksi="pilih" data-b="' + b.kode + '"' + (buka ? '' : ' disabled') + '><b class="jp">' + esc(b.label) + '</b></button><div class="kn-huruf-baris' + (b.yoon ? ' yoon' : '') + '">' +
      daftar.map(function (x) { var lm = lemah.indexOf(x) >= 0; return '<button class="kn-h' + (lm ? ' lemah' : '') + '" data-aksi="huruf" data-h="' + esc(x) + '"' + (buka ? '' : ' disabled') + ' aria-label="' + esc(x + ' ' + romaji(A, x)) + '"><span class="jp">' + esc(x) + '</span><small>' + esc(romaji(A, x)) + '</small></button>'; }).join('') +
      '</div>' + statusBaris(b.kode) + '</div>';
  };
  var gerbangHtml = function (k, i) {
    var o = g[k], info = A.gerbang[k], sebelum = i ? g['G' + i] : { status: 'lulus' }, buka = !pratinjau && sebelum && sebelum.status === 'lulus';
    var stt = o ? (o.status === 'lulus' ? '<span class="lencana hijau">Lulus · ' + o.skor + '%</span>' : '<span class="lencana kuning">Terbaik ' + o.skor + '% · perlu ' + info.ambang + '%</span>') : '<span class="redup kecil">Belum dicoba</span>';
    return '<div class="kn-gerbang' + (o && o.status === 'lulus' ? ' lulus' : '') + '"><span class="kn-no">' + (i + 1) + '</span><div style="flex:1;min-width:0"><b>' + esc(info.judul) + '</b><p class="redup kecil">' + esc(info.ket) + ' Lulus ≥ ' + info.ambang + '%.</p>' + stt + '</div>' +
      (buka ? '<a class="tombol ' + (o && o.status === 'lulus' ? '' : 'hitam') + ' kecil" href="#/kana?skrip=' + skrip + '&tes=' + k + '">' + (o ? 'Ulangi' : 'Mulai') + '</a>' : '<span class="kn-gembok" title="' + (pratinjau ? KANA_TERTUTUP : 'Lulus gerbang sebelumnya dulu') + '">' + ik('gembok') + '</span>') + '</div>';
  };
  var dasar = A.baris.filter(function (b) { return b.dasar; }), variasi = A.baris.filter(function (b) { return !b.dasar; });
  var bInfo = barisInfo(A, pilih);
  ctx.el.innerHTML = '<div class="judul-hal"><div><h1>Kana Studio</h1><p class="redup" style="margin-top:4px;font-size:15px">' + (st.wajib ? 'Langkah pertamamu · lulus semua gerbang untuk membuka alur N5' : 'Modul pelengkap pra-N5 · hiragana & katakana') + '</p></div><div class="kanan-atas"><div class="tab-pil">' +
    ['hiragana', 'katakana'].map(function (s) { return '<a href="#/kana?skrip=' + s + '" class="' + (s === skrip ? 'aktif' : '') + '">' + (s === 'hiragana' ? 'Hiragana あ' : 'Katakana ア') + (st.skrip[s].lulus ? ' ✓' : '') + '</a>'; }).join('') + '</div></div></div>' +
    (pratinjau ? '<div class="kartu kunci-banner" style="margin-bottom:18px"><div class="logo-bulat">' + ik('gembok') + '</div><div class="kunci-teks"><h3>Pratinjau Kana Studio</h3><p class="redup">Baris <b class="jp">あ・か</b> (dan <b class="jp">ア・カ</b>) terbuka untuk dicoba. Baris lain dan tes gerbang terbuka setelah akses lifetime aktif.</p></div><a class="tombol hitam" href="#/akses">' + ik('gembok') + 'Masukkan kode</a></div>' : '') +
    (st.wajib && !pratinjau ? '<div class="kartu peach" style="margin-bottom:18px"><b>' + ik('info', 'ik-kecil') + ' Wajib dari hasil placement</b><p class="redup kecil" style="margin-top:4px">Selesaikan Gerbang 1–3 hiragana dan katakana. Begitu Kana Ready, alur belajar N5 terbuka otomatis.</p></div>' : '') +
    '<div class="kn-ringkas kartu lilac"><div class="baris rata" style="gap:12px"><div class="baris" style="gap:10px"><span class="logo-bulat" style="background:#fff;color:var(--a-ungu2)">' + ik('pena') + '</span><div><h3>' + (st.kana_ready ? 'Kana Ready — siap membaca materi N5' : 'Progres ' + (skrip === 'hiragana' ? 'hiragana' : 'katakana')) + '</h3><p class="redup kecil">' + sk.dikuasai + ' dari ' + dasar.length + ' baris dasar dikuasai · ' +
    ['G1', 'G2', 'G3'].map(function (k) { return k + ' ' + (g[k] && g[k].status === 'lulus' ? '✓' : '·'); }).join('  ') + '</p></div></div>' + lencanaKana(st) + '</div>' +
    (st.bantu_baca_ekstra && !st.wajib ? '<p class="kecil" style="margin-top:10px">' + ik('info', 'ik-kecil') + ' <b>Bantu baca ekstra aktif:</b> bacaan kana ditampilkan di contoh kalimat bab. Selesaikan 3 gerbang hiragana & katakana untuk badge Kana Ready.</p>' : '') + '</div>' +
    '<div class="kn-dua"><div class="kartu"><div class="baris rata"><h2>Tabel ' + skrip + '</h2><span class="redup kecil">Ketuk huruf untuk Morph-Story</span></div><div class="kn-tabel">' + dasar.map(barisHtml).join('') + '</div>' +
    '<details class="kn-variasi"' + (barisTerbuka(st, 'ga') && pilih && !barisInfo(A, pilih).dasar ? ' open' : '') + '><summary>Dakuten, handakuten & yōon</summary><div class="kn-tabel">' + variasi.map(barisHtml).join('') + '</div></details></div>' +
    '<div class="tumpuk"><div class="kartu"><h2>Latihan interaktif</h2><p class="redup kecil" style="margin:4px 0 10px">Baris dipilih: <b class="jp">' + esc(bInfo.label) + '</b> — ketuk nama baris di tabel untuk mengganti.</p><div class="kn-mekanik">' +
    MEKANIK_KANA.map(function (m) {
      var tanpaGores = m[0] === 'trace' && !bInfo.dasar;
      return '<a class="kn-mk ' + m[4] + (tanpaGores ? ' mati' : '') + '" href="' + (tanpaGores ? '#/kana?skrip=' + skrip + '&m=morph&baris=' + pilih : '#/kana?skrip=' + skrip + '&m=' + m[0] + '&baris=' + pilih) + '"><span class="ik">' + ik(m[3]) + '</span><b>' + m[1] + '</b><small>' + (tanpaGores ? 'Goresan tersedia untuk 46 huruf dasar; varian dipelajari lewat Morph-Story.' : m[2]) + '</small></a>';
    }).join('') + '</div><a class="tombol lembut penuh" style="margin-top:12px" href="#/kana?skrip=' + skrip + '&m=kilat&baris=' + pilih + '">' + ik('kilat') + 'Latihan Kilat 2 menit · ' + esc(bInfo.label) + '</a></div>' +
    '<div class="kartu"><h2>Tes 3 gerbang</h2><p class="redup kecil" style="margin:4px 0 10px">"Saya belum tahu" tidak mengurangi nilai. Gagal 3× beruntun di satu baris → tawaran Latihan Kilat.</p>' + ['G1', 'G2', 'G3'].map(gerbangHtml).join('') + '</div>' +
    (lemah.length ? '<div class="kartu peach"><h3>Huruf yang perlu diulang</h3><div class="baris" style="margin-top:10px;gap:8px">' + lemah.slice(0, 12).map(function (x) { return '<button class="kn-chip jp" data-aksi="huruf" data-h="' + esc(x) + '">' + esc(x) + ' <small>' + esc(romaji(A, x)) + '</small></button>'; }).join('') + '</div></div>' : '') +
    '</div></div>';
  ctx.aksi({
    huruf: function (b) { bukaMorph(A, st, b.getAttribute('data-h')); },
    pilih: function (b) { ctx.st.baris = b.getAttribute('data-b'); Router.tampilkan({ diam: true, tetapGulir: true }); }
  });
}

/* ---------- Kerangka halaman sesi */
function kepalaSesi(judul, skrip, sub) {
  return '<div class="judul-hal kn-kepala"><a class="bulat lembut" href="#/kana?skrip=' + skrip + '" aria-label="Kembali ke Kana Studio">' + ik('panah-kiri') + '</a><div style="flex:1;min-width:0"><h1 style="font-size:28px">' + esc(judul) + '</h1>' + (sub ? '<p class="redup" style="margin-top:2px">' + sub + '</p>' : '') + '</div></div>';
}
function ringkasSesiHtml(A, st, skrip, hasil, judul, ekstra) {
  var n = 0, b = 0, tt = 0, lemah = [];
  Object.keys(hasil).forEach(function (h) { var v = hasil[h]; n += v[0] + v[1] + v[2]; b += v[0]; tt += v[2]; if (v[1] + v[2] > v[0]) lemah.push(h); });
  var persen = n ? Math.round(b / n * 100) : 0;
  return '<div class="kartu kn-hasil"><div class="grid g2" style="align-items:center"><div style="display:grid;place-items:center">' + UI.cincin(persen, 150, persen >= 80 ? '#22C55E' : '#F59E0B', persen + '%', b + '/' + n + ' benar') + '</div><div class="tumpuk" style="gap:10px"><h2>' + esc(judul) + '</h2>' +
    '<p class="redup">' + (tt ? tt + ' kali "Saya belum tahu" — tidak mengurangi nilai. ' : '') + (lemah.length ? 'Ulangi huruf ini: ' : 'Semua huruf lancar. Mantap!') + '</p>' +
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

/* ---------- Latihan (4 mekanik + kilat) */
function halLatihanKana(ctx, A, st, skrip, m, kode) {
  if (!barisTerbuka(st, kode)) {
    ctx.el.innerHTML = kepalaSesi('Baris terkunci', skrip) + '<div class="kartu kunci-banner"><div class="logo-bulat">' + ik('gembok') + '</div><div class="kunci-teks"><h3>' + KANA_TERTUTUP + '</h3><p class="redup">Saat ini baris あ dan か yang terbuka untuk pratinjau.</p></div><a class="tombol hitam" href="#/kana?skrip=' + skrip + '&m=' + m + '&baris=a">Latih baris あ</a></div>';
    return;
  }
  var info = barisInfo(A, kode), daftar = hurufBaris(A, kode, skrip);
  if (!info) { location.replace('#/kana?skrip=' + skrip); return; }
  ctx.aksi({ huruf: function (b) { bukaMorph(A, st, b.getAttribute('data-h')); }, ulang: function () { Router.tampilkan({ diam: true }); } });
  if (m === 'morph') return latihanMorph(ctx, A, st, skrip, info, daftar);
  if (m === 'trace') return latihanTrace(ctx, A, st, skrip, info, daftar);
  if (m === 'twin') return latihanTwin(ctx, A, st, skrip, info);
  if (m === 'snap') return latihanSnap(ctx, A, st, skrip, info);
  if (m === 'kilat') return latihanKilat(ctx.el, A, st, skrip, info, { judul: true, selesai: function (hasil) {
    ctx.el.innerHTML = kepalaSesi('Latihan Kilat selesai', skrip, esc(info.label)) + ringkasSesiHtml(A, st, skrip, hasil, 'Latihan Kilat · 2 menit');
    simpanDanTampil(ctx, A, st, skrip, { jenis: 'latihan', mekanik: 'kilat' }, hasil);
  } });
  location.replace('#/kana?skrip=' + skrip);
}

/* Morph-Story per baris */
function latihanMorph(ctx, A, st, skrip, info, daftar) {
  var i = Math.max(0, daftar.indexOf(ctx.q.h || ''));
  function tampil() {
    var ch = daftar[i];
    ctx.el.innerHTML = kepalaSesi('Morph-Story', skrip, '<span class="jp">' + esc(info.label) + '</span> · huruf ' + (i + 1) + ' dari ' + daftar.length) +
      '<div class="kn-langkah">' + daftar.map(function (x, j) { return '<span class="' + (j === i ? 'kini' : j < i ? 'sudah' : '') + ' jp">' + esc(x) + '</span>'; }).join('') + '</div>' +
      '<div class="kartu">' + morphHtml(A, st, ch, { tulis: true }) + '</div>' +
      '<div class="baris rata" style="margin-top:16px"><button class="tombol" data-aksi="mundur"' + (i ? '' : ' disabled') + '>' + ik('panah-kiri') + 'Sebelumnya</button>' +
      (i < daftar.length - 1 ? '<button class="tombol hitam" data-aksi="maju">Berikutnya ' + ik('panah-kanan') + '</button>' : '<a class="tombol hitam" href="#/kana?skrip=' + skrip + '&m=' + (info.dasar ? 'trace' : 'snap') + '&baris=' + info.kode + '">' + (info.dasar ? 'Lanjut latih tulis' : 'Lanjut Sound-Snap') + ' ' + ik('panah-kanan') + '</a>') + '</div>';
    var mm = ctx.el.querySelector('.kn-morph'); if (mm) mm.setAttribute('data-otomatis', '1');
    pasangMorph(ctx.el);
  }
  ctx.aksi({ maju: function () { i++; tampil(); }, mundur: function () { i--; tampil(); } });
  tampil();
}

/* Stroke-Pulse & Ghost Trace */
function latihanTrace(ctx, A, st, skrip, info, daftar) {
  daftar = daftar.filter(function (x) { return A.huruf[x]; });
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
      '<details><summary class="redup kecil" style="cursor:pointer">Cerita Morph-Story</summary>' + morphHtml(A, st, ch) + '</details></div></div>';
    pasangMorph(ctx.el); pasangPapan(); denyut();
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

/* Spot-the-Twin: grid 3×3 huruf jebakan */
function latihanTwin(ctx, A, st, skrip, info) {
  var ronde = 6, r = 0, hasil = {}, R = null;
  var kunciBaris = function (h) { return barisTerbuka(st, A.barisDari[h] || ''); };
  var sama = A.kembar.filter(function (k) { return k.huruf.every(function (h) { return skripDari(h) === skrip && kunciBaris(h); }); });
  var silang = A.kembar.filter(function (k) { var s = k.huruf.map(skripDari); return s.indexOf('hiragana') >= 0 && s.indexOf('katakana') >= 0 && k.huruf.some(function (h) { return skripDari(h) === skrip && kunciBaris(h); }); });
  var dariBaris = hurufBaris(A, info.kode, skrip).filter(function (h) { return A.huruf[h] || A.barisDari[h]; });
  var terbukaSemua = A.baris.filter(function (b) { return b.dasar && barisTerbuka(st, b.kode); }).reduce(function (a, b) { return a.concat(skrip === 'katakana' ? b.k : b.h); }, []);
  function buatRonde() {
    var pakaiSilang = silang.length && (r % 3 === 2), set, target, rupa = false;
    if (pakaiSilang) { set = silang[Math.floor(Math.random() * silang.length)]; target = set.huruf.filter(function (h) { return skripDari(h) === skrip; })[0]; rupa = true; }
    else if (sama.length && Math.random() < .75) { set = sama[Math.floor(Math.random() * sama.length)]; target = set.huruf[Math.floor(Math.random() * set.huruf.length)]; }
    else { var kol = dariBaris.length > 1 ? dariBaris : terbukaSemua; target = kol[Math.floor(Math.random() * kol.length)]; set = { huruf: [target].concat(ambilKana(terbukaSemua.filter(function (h) { return h !== target && romaji(A, h) !== romaji(A, target); }), 3)), tips: '' }; }
    var nT = 2 + Math.floor(Math.random() * 2), lain = set.huruf.filter(function (h) { return h !== target && (rupa || romaji(A, h) !== romaji(A, target)); }), sel = [];
    for (var a = 0; a < nT; a++) sel.push(target);
    var isi = lain.length ? lain : ambilKana(terbukaSemua.filter(function (h) { return h !== target; }), 3), z = 0;
    while (sel.length < 9) { var c = z < 4 || !terbukaSemua.length ? isi[z % isi.length] : (Math.random() < .7 ? isi[z % isi.length] : terbukaSemua[Math.floor(Math.random() * terbukaSemua.length)]); if (c !== target && !(romaji(A, c) === romaji(A, target) && !rupa)) sel.push(c); z++; if (z > 60) break; }
    while (sel.length < 9) sel.push(isi[0]);
    R = { target: target, sel: acakKana(sel), sisa: nT, salah: 0, rupa: rupa, tips: set.tips || '', tapped: {} };
  }
  function tampil() {
    var url = audioKana(st, R.target);
    ctx.el.innerHTML = kepalaSesi('Spot-the-Twin', skrip, 'Ronde ' + (r + 1) + ' dari ' + ronde) +
      '<div class="kn-twin"><div class="kartu tengah"><p class="redup kecil">' + (R.rupa ? 'Temukan kembaran yang sama persis (' + skrip + ')' : 'Ketuk semua huruf yang berbunyi') + '</p>' +
      '<div class="kn-tanya">' + (R.rupa ? '<span class="kn-besar jp">' + esc(R.target) + '</span>' : '<b class="kn-romaji besar">' + esc(romaji(A, R.target)) + '</b>') + (url ? '<button class="bulat lembut" data-aksi="dengar" data-url="' + esc(url) + '" aria-label="Dengar">' + ik('speaker') + '</button>' : '') + '</div>' +
      '<p class="kecil redup" id="kn-sisa">' + R.sisa + ' lagi</p><div class="kn-grid">' + R.sel.map(function (h, j) { return '<button class="kn-sel jp" data-aksi="sel" data-j="' + j + '">' + esc(h) + '<small></small></button>'; }).join('') + '</div>' +
      '<p class="kn-umpan" id="kn-umpan" aria-live="polite">' + (R.tips ? esc(R.tips) : '&nbsp;') + '</p></div></div>';
    if (url && r === 0) setTimeout(function () { UI.putar(url); }, 300);
  }
  function lanjut() {
    catatKana(hasil, R.target, R.salah ? 'salah' : 'benar'); r++;
    if (r >= ronde) {
      ctx.el.innerHTML = kepalaSesi('Spot-the-Twin selesai', skrip) + ringkasSesiHtml(A, st, skrip, hasil, 'Spot-the-Twin · ' + ronde + ' ronde');
      return simpanDanTampil(ctx, A, st, skrip, { jenis: 'latihan', mekanik: 'twin' }, hasil);
    }
    buatRonde(); tampil();
  }
  ctx.aksi({
    dengar: function (b) { UI.putar(b.getAttribute('data-url'), b); },
    sel: function (b) {
      var j = +b.getAttribute('data-j'), h = R.sel[j]; if (R.tapped[j] || R.sisa <= 0) return;
      if (h === R.target) {
        R.tapped[j] = 1; R.sisa--; b.classList.add('benar'); b.querySelector('small').textContent = romaji(A, h);
        var s = ctx.el.querySelector('#kn-sisa'); if (s) s.textContent = R.sisa ? R.sisa + ' lagi' : 'Semua ketemu!';
        if (!R.sisa) setTimeout(lanjut, 750);
      } else {
        R.salah++; b.classList.remove('goyang'); void b.offsetWidth; b.classList.add('goyang', 'keliru'); b.querySelector('small').textContent = romaji(A, h);
        var u = ctx.el.querySelector('#kn-umpan'); if (u) u.textContent = 'Itu ' + h + ' (' + romaji(A, h) + '). ' + (R.tips || 'Perhatikan bedanya, lalu coba lagi.');
      }
    }
  });
  buatRonde(); tampil();
}

/* Kana Sound-Snap: audio dulu → pilih keluarga baris → pilih huruf */
function latihanSnap(ctx, A, st, skrip, info) {
  var grup = A.baris.filter(function (b) { return b.dasar === info.dasar && !b.yoon && barisTerbuka(st, b.kode); });
  if (info.yoon) grup = A.baris.filter(function (b) { return b.yoon && barisTerbuka(st, b.kode); });
  var kolam = [], n = 10, i = 0, hasil = {}, S = null;
  var dariPilih = skrip === 'katakana' ? info.k : info.h;
  grup.forEach(function (b) { (skrip === 'katakana' ? b.k : b.h).forEach(function (h) { kolam.push(h); }); });
  var item = acakKana(dariPilih).concat(acakKana(kolam)).slice(0, 40), urut = [];
  item.forEach(function (h) { if (urut.length < n && (urut.length < 4 || urut[urut.length - 1] !== h)) urut.push(h); });
  while (urut.length < n) urut.push(kolam[Math.floor(Math.random() * kolam.length)]);
  urut = acakKana(urut);
  /* yōon: kelompokkan per huruf pertama (き行 yōon) */
  var keluarga = info.yoon ? (function () { var m = {}; (skrip === 'katakana' ? info.k : info.h).forEach(function (h) { var k = h.charAt(0); (m[k] = m[k] || []).push(h); }); return Object.keys(m).map(function (k) { return { kode: k, label: k + (skrip === 'katakana' ? 'ャ' : 'ゃ') + '…', huruf: m[k] }; }); })()
    : grup.map(function (b) { return { kode: b.kode, label: b.label, huruf: skrip === 'katakana' ? b.k : b.h }; });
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
function buatSoalTes(A, st, skrip, k) {
  var lemah = lemahSkrip(st, skrip), soal = [];
  if (k === 'G1' || k === 'G2') {
    var kol = k === 'G1' ? A.dasar[skrip] : A.variasi[skrip], n = A.gerbang[k].soal;
    if (k === 'G2') { var yo = kol.filter(function (h) { return h.length === 2; }), dk = kol.filter(function (h) { return h.length === 1; }); kol = pilihBerbobot(dk, lemah, Math.ceil(n / 2)).concat(pilihBerbobot(yo, lemah, Math.floor(n / 2))); }
    else kol = pilihBerbobot(kol, lemah, n);
    kol.slice(0, n).forEach(function (h, i) { soal.push(soalHuruf(A, skrip, h, i % 3 === 2)); });
  } else {
    var kata = pilihBerbobot(A.kata[skrip].map(function (x) { return x.w; }), [], A.gerbang.G3.soal), peta = {}; A.kata[skrip].forEach(function (x) { peta[x.w] = x; });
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
function halTesKana(ctx, A, st, skrip, k) {
  var info = A.gerbang[k], g = st.skrip[skrip].gerbang, idx = ['G1', 'G2', 'G3'].indexOf(k);
  if (!info) { location.replace('#/kana?skrip=' + skrip); return; }
  if (st.akses !== 'penuh' || (idx > 0 && !(g['G' + idx] && g['G' + idx].status === 'lulus'))) {
    ctx.el.innerHTML = kepalaSesi(info.judul, skrip) + '<div class="kartu kunci-banner"><div class="logo-bulat">' + ik('gembok') + '</div><div class="kunci-teks"><h3>' + (st.akses !== 'penuh' ? KANA_TERTUTUP : 'Lulus Gerbang ' + idx + ' dulu') + '</h3><p class="redup">Tes gerbang dibuka berurutan: Gerbang 1 → 2 → 3.</p></div><a class="tombol hitam" href="#/kana?skrip=' + skrip + '">Kana Studio</a></div>';
    return;
  }
  var S = { i: 0, soal: buatSoalTes(A, st, skrip, k), benar: 0, tt: 0, hasil: {}, beruntun: {}, mulai: Date.now(), kilat: {}, sudahTawar: {} }, timer = null;
  function intro() {
    ctx.el.innerHTML = kepalaSesi(info.judul, skrip, esc(info.ket)) + '<div class="kartu tumpuk" style="gap:12px;max-width:720px"><div class="baris" style="gap:10px;flex-wrap:wrap"><span class="chip">' + S.soal.length + ' soal</span><span class="chip">Lulus ≥ ' + info.ambang + '%</span>' + (info.detik ? '<span class="chip">' + ik('jam', 'ik-kecil') + info.detik + ' detik per kata</span>' : '') + '</div>' +
      '<div class="rekom">' + ik('info') + '<span>Tidak yakin? Tekan <b>Saya belum tahu</b>: tidak mengurangi nilai, langsung muncul cerita singkat hurufnya, dan hurufnya masuk daftar ulang.</span></div>' +
      '<div class="rekom">' + ik('kilat') + '<span>Salah atau belum tahu 3× beruntun di baris yang sama → ditawari <b>Latihan Kilat 2 menit</b>, lalu tes dilanjutkan.</span></div>' +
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
    var dipakai = S.soal.map(function (q) { return q.h; }), kol = hurufBaris(A, bk, skrip), baru = kol.filter(function (h) { return dipakai.indexOf(h) < 0; });
    var h = (baru.length ? baru : kol.filter(function (x) { return x !== S.soal[S.i].h; }))[0]; if (!h) return;
    S.soal[j] = soalHuruf(A, skrip, acakKana(baru.length ? baru : [h])[0], j % 3 === 2);
  }
  function tampil() {
    clearInterval(timer);
    var q = S.soal[S.i];
    ctx.el.innerHTML = kepalaSesi(info.judul, skrip, 'Soal ' + (S.i + 1) + ' dari ' + S.soal.length) +
      '<div class="kn-tes"><div class="kn-tes-bar"><i style="width:' + (S.i / S.soal.length * 100) + '%"></i></div>' +
      (info.detik ? '<div class="kn-detik"><i id="kn-detik"></i></div>' : '') +
      '<div class="kartu tengah kn-tanya-tes"><p class="redup kecil">' + (q.jenis === 'r2k' ? 'Pilih huruf untuk bunyi ini' : q.jenis === 'kata' ? 'Baca kata ini secepatnya' : 'Bagaimana bunyi huruf ini?') + '</p>' +
      (q.jenis === 'r2k' ? '<b class="kn-romaji raksasa">' + esc(q.tanya) + '</b>' : '<span class="kn-besar raksasa jp">' + esc(q.tanya) + '</span>') + '</div>' +
      '<div class="opsi-grid">' + q.ops.map(function (o, i) { return '<button class="opsi" data-aksi="opsi" data-i="' + i + '"><span class="huruf">' + (i + 1) + '</span><span' + (q.jenis === 'r2k' ? ' class="jp"' : ' class="latin"') + '>' + esc(o) + '</span></button>'; }).join('') + '</div>' +
      '<div class="baris" style="justify-content:center;margin-top:14px"><button class="tombol belum-tahu" data-aksi="tidaktahu">' + ik('info') + 'Saya belum tahu</button></div><div id="kn-sela"></div></div>';
    if (info.detik) {
      var t0 = Date.now(), bar = ctx.el.querySelector('#kn-detik');
      timer = setInterval(function () { if (!bar.isConnected) return clearInterval(timer); var f = (Date.now() - t0) / 1000 / info.detik; bar.style.width = Math.max(0, 100 - f * 100) + '%'; if (f >= 1) { clearInterval(timer); jawab(-1, true); } }, 100);
    }
  }
  function jawab(i, waktuHabis) {
    clearInterval(timer);
    var q = S.soal[S.i]; if (q.dijawab) return; q.dijawab = true;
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
        morphHtml(A, st, hc) + '<div class="baris" style="justify-content:flex-end;margin-top:10px"><button class="tombol hitam" data-aksi="lanjut">Lanjut ' + ik('panah-kanan') + '</button></div></div>';
      var mm = sela.querySelector('.kn-morph'); if (mm) mm.setAttribute('data-otomatis', '1'); pasangMorph(sela);
      return tawarKilat(bk, false);
    }
    if (!benar) {
      sela.innerHTML = '<p class="kn-umpan galat">Jawaban: <b>' + esc(q.jenis === 'r2k' ? q.ops[q.kunci] + ' (' + q.tanya + ')' : q.tanya + ' = ' + q.ops[q.kunci]) + '</b>' + (q.arti ? ' · ' + esc(q.arti) : '') + '</p><div class="baris" style="justify-content:center"><button class="tombol hitam" data-aksi="lanjut">Lanjut ' + ik('panah-kanan') + '</button></div>';
      return tawarKilat(bk, false);
    }
    sela.innerHTML = '<p class="kn-umpan ok">' + ik('cek', 'ik-kecil') + ' Benar' + (q.arti ? ' · ' + esc(q.arti) : '') + '</p>';
    setTimeout(function () { if (S.soal[S.i] === q) maju(); }, 650);
  }
  function tawarKilat(bk, paksa) {
    if (!bk || (S.beruntun[bk] || 0) < 3 || S.sudahTawar[bk]) return;
    S.sudahTawar[bk] = 1;
    var b = barisInfo(A, bk);
    UI.modal({ judul: 'Latihan Kilat 2 menit?', isi: '<p>Baris <b class="jp">' + esc(b.label) + '</b> sedang sulit (3× beruntun). Latihan kilat 2 menit sering membantu. Setelah selesai, tes dilanjutkan dari soal ini.</p><p class="redup kecil" style="margin-top:8px">Hasil latihan kilat tidak memengaruhi nilai tes.</p>',
      tombol: [{ label: 'Lanjut tes saja', kelas: 'hantu' }, { label: 'Mulai latihan kilat', kelas: 'hitam', aksi: function () { mulaiKilat(b); } }] });
  }
  function mulaiKilat(b) {
    var wadah = document.createElement('div');
    ctx.el.innerHTML = kepalaSesi('Sela: Latihan Kilat', skrip, 'Tes ' + esc(info.judul.split('·')[0].trim()) + ' dijeda di soal ' + (S.i + 1)); ctx.el.appendChild(wadah);
    latihanKilat(wadah, A, st, skrip, b, { sela: true, selesai: function (hasil) {
      if (Object.keys(hasil).length) simpanSesiKana({ skrip: skrip, jenis: 'latihan', mekanik: 'kilat', huruf: hasil }).catch(function () { });
      S.beruntun[b.kode] = 0; maju();
    } });
  }
  function maju() { S.i++; if (S.i < S.soal.length) tampil(); else selesai(); }
  function selesai() {
    clearInterval(timer);
    var n = S.soal.length, skor = Math.round(S.benar / n * 100), lulus = skor >= info.ambang, berikut = ['G1', 'G2', 'G3'][idx + 1];
    var ekstra = '<p><b>' + (lulus ? 'Lulus ' : 'Belum lulus ') + esc(info.judul) + '</b> · skor ' + skor + '% (ambang ' + info.ambang + '%)</p>' +
      (lulus && berikut ? '<a class="tombol hijau" href="#/kana?skrip=' + skrip + '&tes=' + berikut + '">Lanjut ' + esc(A.gerbang[berikut].judul.split('·')[0].trim()) + ' ' + ik('panah-kanan') + '</a>' : '') +
      (lulus && !berikut ? '<p class="kecil">Semua gerbang ' + skrip + ' selesai!' + (skrip === 'hiragana' && !st.skrip.katakana.lulus ? ' Lanjutkan ke katakana untuk badge Kana Ready.' : '') + '</p>' : '') +
      '<div id="kn-ready"></div>';
    ctx.el.innerHTML = kepalaSesi(info.judul + ' — hasil', skrip) + ringkasSesiHtml(A, st, skrip, S.hasil, (lulus ? 'Lulus! ' : 'Hampir! ') + skor + '%', ekstra);
    var simpan = ctx.el.querySelector('#kn-simpan');
    simpanSesiKana({ skrip: skrip, jenis: 'tes', gerbang: idx + 1, soal: n, benar: S.benar, tidak_tahu: S.tt, menit: Math.max(1, Math.round((Date.now() - S.mulai) / 60000)), huruf: S.hasil }).then(function (r) {
      if (simpan) simpan.innerHTML = ik('cek', 'ik-kecil') + ' Hasil tersimpan';
      if (r.baru_ready) { var kr = ctx.el.querySelector('#kn-ready'); if (kr) kr.innerHTML = '<div class="kartu mint kn-selamat"><b>' + ik('piala', 'ik-kecil') + ' Kana Ready!</b><p class="kecil">Hiragana & katakana tuntas. Badge Kana Ready tampil di dashboard dan Jalur Belajar.</p></div>'; }
    }, function (e) { if (simpan) simpan.innerHTML = '<span class="galat">' + esc(e.message) + '</span> <button class="tombol kecil" onclick="location.reload()">Coba lagi</button>'; });
  }
  ctx.aksi({
    mulai: function () { S.mulai = Date.now(); tampil(); },
    opsi: function (b) { jawab(+b.getAttribute('data-i')); },
    tidaktahu: function () { jawab(-1); },
    lanjut: function () { maju(); },
    ulang: function () { Router.tampilkan({ diam: true }); }
  });
  intro();
}

/* ---------- Kartu Kana Studio untuk halaman lain (Jalur, Dashboard, Placement, Latihan) */
function kartuKanaStudio(st, opsi) {
  opsi = opsi || {};
  var ready = st && st.kana_ready, pratinjau = st && st.akses !== 'penuh';
  var gl = function (s) { var g = st && st.skrip[s] ? st.skrip[s].gerbang : {}; return ['G1', 'G2', 'G3'].filter(function (k) { return g[k] && g[k].status === 'lulus'; }).length; };
  return '<a class="kn-kartu-mini' + (opsi.kelas ? ' ' + opsi.kelas : '') + '" href="#/kana"><span class="kn-ikon jp">あア</span><span class="kn-tk"><b>Kana Studio' + (opsi.pra ? ' · modul pelengkap pra-N5' : '') + '</b><small>' +
    (ready ? 'Hiragana & katakana tuntas.' : st ? 'Hiragana ' + gl('hiragana') + '/3 · Katakana ' + gl('katakana') + '/3 gerbang' + (pratinjau ? ' · pratinjau baris あ・か' : '') : 'Belajar hiragana & katakana dengan cerita, menulis, dan bunyi.') + '</small></span>' +
    (ready ? '<span class="lencana hijau kn-ready">' + ik('cek', 'ik-kecil') + 'Kana Ready</span>' : '<span class="tombol kecil ' + (opsi.hitam ? 'hitam' : '') + '">' + (st && st.pernah_tes ? 'Lanjut' : 'Mulai') + ' ' + ik('panah-kanan') + '</span>') + '</a>';
}
/* v1.6.0: kartu besar saat placement mewajibkan Kana Studio sebelum alur N5 */
function kartuKanaWajib(st) {
  var gl = function (s) { var g = st && st.skrip && st.skrip[s] ? st.skrip[s].gerbang : {}; return ['G1', 'G2', 'G3'].filter(function (k) { return g[k] && g[k].status === 'lulus'; }).length; };
  var pratinjau = st && st.akses && st.akses !== 'penuh';
  return '<div class="kartu kn-wajib"><div class="baris" style="gap:14px;align-items:flex-start;flex-wrap:wrap"><span class="kn-ikon jp">あア</span><div style="flex:1;min-width:220px"><span class="chip">Langkah pertama</span><h2 style="margin-top:6px">Selesaikan Kana Studio dulu</h2>' +
    '<p class="redup">Hasil placement: kamu perlu lancar membaca hiragana &amp; katakana. Alur belajar N5 terbuka otomatis setelah semua gerbang lulus (Kana Ready).</p>' +
    '<div class="baris" style="gap:8px;margin-top:10px;flex-wrap:wrap"><span class="lencana ' + (gl('hiragana') === 3 ? 'hijau' : 'ungu') + ' polos">Hiragana ' + gl('hiragana') + '/3 gerbang</span><span class="lencana ' + (gl('katakana') === 3 ? 'hijau' : 'ungu') + ' polos">Katakana ' + gl('katakana') + '/3 gerbang</span></div>' +
    (pratinjau ? '<p class="kecil" style="margin-top:10px">' + ik('gembok', 'ik-kecil') + ' Tes gerbang terbuka setelah akses lifetime aktif. Baris あ・か tetap bisa dilatih.</p>' : '') + '</div>' +
    '<div class="tumpuk" style="gap:8px"><a class="tombol hitam besar" href="#/kana?skrip=' + (gl('hiragana') === 3 ? 'katakana' : 'hiragana') + '">' + ik('pena') + 'Buka Kana Studio</a>' + (pratinjau ? '<a class="tombol" href="#/akses">' + ik('gembok') + 'Aktivasi</a>' : '') + '</div></div></div>';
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
