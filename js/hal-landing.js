/* =====================================================================
 * hal-landing.js — v1.8.3
 * 1. Halaman promosi publik (#/promo; juga halaman utama untuk pengunjung yang belum masuk).
 * 2. Studio Landing di dashboard admin (#/admin/landing): ubah isi tiap bagian + pratinjau langsung.
 * 3. Testimoni siswa (#/testimoni): siswa menulis, admin menyetujui sebelum tampil.
 *
 * Isi bawaan ada di LANDING_BAWAAN. Server (landing.data) hanya mengirim bagian yang diubah admin,
 * testimoni yang disetujui, dan angka isi aplikasi yang dihitung dari database.
 * Halaman tampil seketika dari isi bawaan/cache perangkat, lalu diperbarui dari server di latar.
 * File ini tidak memakai fungsi CC.* (logika.js hanya dimuat di mode demo).
 * v1.8.3: form pembayaran OrderHero disematkan di bagian Harga (diatur di Studio Landing → Harga).
 * ===================================================================== */
var LANDING_BAWAAN = {
  tampil: { beranda: true, bagian: { promo: true, masalah: true, fitur: true, layar: true, langkah: true, statistik: true, harga: true, testimoni: true, faq: true, cta: true } },
  promo: { aktif: false, teks: 'Promo akses lifetime {harga} — bayar sekali, belajar selamanya.', tombol: 'Ambil promo', sampai: '' },
  hero: {
    label: 'Bimbel privat bahasa Jepang · JFT-Basic · JLPT · SSW',
    judul: 'Mau kerja ke Jepang? *Kuasai bahasanya* langkah demi langkah.',
    sub: 'Mulai dari hiragana sampai siap ujian JFT-Basic dan JLPT N5. Materi tersusun per bab, latihan soal dengan pembahasan, dan AI Sensei yang siap menjelaskan kapan saja — cukup dari HP.',
    tombol1: 'Daftar gratis', tombol2: 'Lihat fitur', poin: ['Cocok untuk pemula', 'Belajar dari HP', 'Bayar sekali, pakai selamanya'], gambar: ''
  },
  masalah: {
    judul: 'Belajar sendiri sering mentok di sini', sub: 'Nalar dibuat untuk tiga masalah yang paling sering dialami calon pekerja ke Jepang.',
    item: [
      { judul: 'Bingung mulai dari mana', teks: 'Materi di internet bertebaran tanpa urutan. Di Nalar semuanya tersusun jadi jalur bab yang jelas, dari huruf sampai siap ujian.' },
      { judul: 'Hafalan cepat lupa', teks: 'Kesalahanmu dicatat, diberi remedial, lalu diuji ulang dengan jadwal pengulangan sampai benar-benar menempel.' },
      { judul: 'Tidak ada tempat bertanya', teks: 'AI Sensei menjelaskan pola kalimat dan kosakata dalam bahasa Indonesia yang mudah, kapan saja kamu butuh.' }
    ]
  },
  fitur: {
    judul: 'Semua yang kamu butuhkan dalam satu aplikasi', sub: 'Dirancang khusus untuk persiapan kerja dan ujian bahasa Jepang.',
    item: [
      { ikon: 'target', judul: 'Tes penempatan', teks: 'Mulai dari level yang pas. Huruf dicek dulu, lalu tes N5 menentukan bab awalmu.' },
      { ikon: 'buku', judul: 'Jalur belajar terstruktur', teks: 'Bunpou, kotoba, serta choukai & dokkai per bab. Bab berikutnya terbuka setelah kamu benar-benar menguasai.' },
      { ikon: 'kartu', judul: 'Kana Studio & Flashcards', teks: 'Hafal hiragana dan katakana lewat kartu bergambar, latihan menulis, dan tes mendengar.' },
      { ikon: 'robot', judul: 'AI Sensei', teks: 'Tanya materi yang belum paham dan minta koreksi kalimatmu dalam bahasa Indonesia.' },
      { ikon: 'terjemah', judul: 'Latihan & simulasi ujian', teks: 'Soal gaya JFT-Basic dan JLPT lengkap dengan pembahasan, plus simulasi berwaktu.' },
      { ikon: 'grafik', judul: 'Laporan progres', teks: 'Lihat kemampuan terkuat dan terlemah, retensi materi, dan target harianmu.' }
    ]
  },
  layar: {
    judul: 'Lihat langsung di aplikasinya', sub: 'Tampilan asli Nalar di HP.',
    item: [
      { gambar: 'img/landing/layar-beranda.webp', judul: 'Dashboard belajar', teks: 'Target harian, bab yang sedang dipelajari, dan saran latihan.' },
      { gambar: 'img/landing/layar-kartu.webp', judul: 'Flashcards kana', teks: 'Balik kartu untuk contoh kata dan urutan goresan.' },
      { gambar: 'img/landing/layar-latihan.webp', judul: 'Latihan soal', teks: 'Soal gaya ujian dengan pembahasan setelah dijawab.' }
    ]
  },
  langkah: {
    judul: 'Mulai dalam 4 langkah',
    item: [
      { judul: 'Daftar gratis', teks: 'Buat akun dengan Google atau email dalam hitungan detik.' },
      { judul: 'Ikut tes penempatan', teks: 'Kemampuan huruf dan N5-mu dicek, lalu jalur belajar disusun otomatis.' },
      { judul: 'Belajar per bab', teks: 'Ikuti urutan bab, kerjakan latihan, dan ulangi bagian yang masih lemah.' },
      { judul: 'Aktifkan akses lifetime', teks: 'Masukkan kode akses sekali untuk membuka semua materi selamanya.' }
    ]
  },
  statistik: { judul: 'Isi aplikasi saat ini', tampil: ['bab', 'kosakata', 'soal', 'kana'] },
  harga: {
    judul: 'Satu kali bayar, belajar selamanya', label: 'Akses lifetime', harga_coret: '', catatan: 'Tanpa biaya bulanan. Satu kode untuk satu akun.',
    poin: ['Semua bab jalur belajar', 'Kana Studio lengkap (hiragana & katakana)', 'Latihan JFT-Basic & JLPT', 'Simulasi ujian berwaktu', 'AI Sensei dengan kuota harian', 'Laporan progres belajar'],
    tombol: 'Daftar & aktifkan', gratis: 'Belum yakin? Daftar gratis dulu, ikut tes penempatan, dan coba Kana Studio.',
    form_aktif: true, form: 'https://nalar-language-academy.orderhero.id/form/6b2b8b14a87613266204b37c', form_judul: 'Beli akses lifetime',
    form_info: 'Isi data dan selesaikan pembayaran di sini. Setelah pembayaran diterima, kamu mendapat kode akses untuk dimasukkan di menu Aktivasi.'
  },
  testimoni: { judul: 'Kata mereka yang sudah belajar', sub: 'Cerita asli dari siswa Nalar.' },
  faq: {
    judul: 'Pertanyaan yang sering ditanyakan',
    item: [
      { t: 'Apakah cocok untuk pemula yang belum bisa hiragana?', j: 'Cocok. Tes penempatan mengecek huruf lebih dulu. Kalau belum lulus, kamu diarahkan ke Kana Studio sampai hafal hiragana dan katakana, baru masuk jalur N5.' },
      { t: 'Apa bedanya JFT-Basic dan JLPT?', j: 'JFT-Basic menguji bahasa Jepang sehari-hari dan dipakai sebagai syarat bahasa untuk visa kerja SSW. JLPT adalah ujian kemampuan bahasa Jepang umum dari N5 sampai N1. Nalar menyiapkan keduanya mulai dari dasar.' },
      { t: 'Berapa biayanya?', j: 'Akses lifetime {harga}, bayar sekali tanpa biaya bulanan. Setelah membayar, kamu menerima kode akses untuk akunmu.' },
      { t: 'Bagaimana cara membayar?', j: 'Isi form pembayaran di bagian Harga, atau hubungi CS lewat WhatsApp. Setelah pembayaran diterima, kamu mendapat kode akses. Masukkan kodenya di menu Aktivasi di aplikasi.' },
      { t: 'Apakah bisa dipakai di HP?', j: 'Bisa. Nalar berjalan di browser HP maupun laptop, dan bisa dipasang di layar utama seperti aplikasi biasa.' },
      { t: 'Apakah soalnya sama dengan ujian resmi?', j: 'Tidak. Soal latihan dibuat dengan gaya yang mirip ujian untuk berlatih, bukan soal resmi JFT-Basic atau JLPT. Hasil ujianmu tetap ditentukan oleh usahamu sendiri.' },
      { t: 'Apakah ada materi SSW?', j: 'Materi SSW sedang disiapkan dan akan hadir di aplikasi.' }
    ]
  },
  cta: { judul: 'Mulai langkah pertamamu ke Jepang hari ini', sub: 'Daftar gratis, ikut tes penempatan, dan lihat sendiri jalur belajarmu.', tombol: 'Daftar gratis sekarang' },
  kontak: { instagram: '', tiktok: '', youtube: '', facebook: '', email: '', alamat: '', catatan: 'Aplikasi latihan mandiri. Soal bukan soal resmi JFT-Basic maupun JLPT.' },
  seo: { judul: 'Nalar Language Academy — Belajar bahasa Jepang untuk kerja ke Jepang', deskripsi: 'Bimbel privat bahasa Jepang JFT-Basic, JLPT dan SSW. Mulai dari hiragana sampai siap ujian, langsung dari HP. Bayar sekali, akses selamanya.' }
};
var LANDING_STAT = { bab: 'bab terstruktur', kosakata: 'kosakata', kanji: 'kanji', pola: 'pola kalimat', soal: 'soal latihan', kana: 'kartu kana', siswa: 'siswa aktif' };
var LANDING_IKON = ['target', 'buku', 'kartu', 'robot', 'terjemah', 'grafik', 'headphones', 'kalender', 'ulang', 'otak', 'bintang', 'hp', 'topi', 'kerja', 'cek-bulat', 'api', 'piala', 'kilat', 'pena', 'abc'];
var LANDING_NAV = [['fitur', 'Fitur'], ['cara', 'Cara mulai'], ['harga', 'Harga'], ['testimoni', 'Testimoni'], ['faq', 'FAQ']];

function landingCache() { try { return JSON.parse(localStorage.getItem('nalar_landing') || 'null'); } catch (e) { return null; } }
function landingSimpanCache(d) { try { localStorage.setItem('nalar_landing', JSON.stringify(d)); } catch (e) { } }
/* Pengunjung yang belum masuk diarahkan ke halaman promosi, kecuali admin mematikannya di Studio → Tampilan */
function landingBeranda() { var c = landingCache(), t = c && c.konten && c.konten.tampil; return !(t && t.beranda === false); }
function berandaDari(d) { var t = d && d.konten && d.konten.tampil; return !(t && t.beranda === false); }
/* Alamat utama untuk tamu. Keputusan memakai cache perangkat; data terbaru diambil di latar sehingga
 * perubahan admin (beranda nyala/mati) berlaku paling lambat pada kunjungan berikutnya. */
var _lpAwal = 0;
function landingAwal() {
  if (landingBeranda()) { _lpAwal = 1; return '#/promo'; }
  if (!landingAwal.segar && window.Q) { landingAwal.segar = 1; Q('landing.data', {}).then(landingSimpanCache, function () { }); }
  return '#/masuk';
}
function landingGabung(d) {
  d = d || {}; var k = d.konten || {}, L = {};
  Object.keys(LANDING_BAWAAN).forEach(function (b) { var v = k[b]; L[b] = Object.assign({}, LANDING_BAWAAN[b], v && typeof v === 'object' && !Array.isArray(v) ? v : {}); });
  L.tampil.bagian = Object.assign({}, LANDING_BAWAAN.tampil.bagian, (k.tampil && k.tampil.bagian) || {});
  L._d = d; return L;
}
function lpRupiah(n) { n = Number(n) || 0; return 'Rp' + n.toLocaleString('id-ID'); }
function lpTeks(L, s) { return esc(String(s == null ? '' : s).replace(/\{harga\}/g, lpRupiah(L._d.harga || 75000)).replace(/\{lembaga\}/g, L._d.lembaga || 'Nalar Language Academy')); }
function lpJudul(L, s) { return lpTeks(L, s).replace(/\*(.+?)\*/g, '<em class="lp-sorot">$1</em>'); }
function lpAman(u) { u = String(u || '').trim(); return /^https:\/\/[^\s"'<>]+$/.test(u) || /^#\/[\w\/?=&.-]*$/.test(u) ? u : ''; }
function lpGambar(u) { u = String(u || '').trim(); return /^https:\/\/[^\s"'<>]+$/.test(u) || /^data:image\/[a-z+]+;base64,[\w+\/=]+$/.test(u) || /^(\.\/)?img\/[\w.\/-]+\.(svg|png|jpe?g|webp|gif)$/i.test(u) ? u : ''; }
function lpSosial(jenis, v) {
  v = String(v || '').trim(); if (!v) return '';
  if (/^https:\/\//.test(v)) return lpAman(v);
  var h = v.replace(/^@/, '').replace(/[^\w.]/g, '');
  return h ? { instagram: 'https://instagram.com/', tiktok: 'https://www.tiktok.com/@', youtube: 'https://www.youtube.com/@', facebook: 'https://facebook.com/' }[jenis] + h : '';
}
function lpWa(L, teks) { var c = L._d.cs || {}, n = window.CS && CS.hp62 ? CS.hp62(c.wa) : ''; return c.aktif !== false && n ? 'https://wa.me/' + n + '?text=' + encodeURIComponent(teks || 'Halo, saya ingin tahu tentang aplikasi Nalar Language Academy.') : ''; }
function lpCta(L, label) {
  if (!L._tamu) return { href: Router.awal(), label: 'Buka aplikasi' };
  if (L._d.pendaftaran === 'undangan') { var w = lpWa(L, 'Halo, saya ingin mendaftar di Nalar Language Academy.'); return { href: w || '#/masuk', label: w ? 'Hubungi kami' : 'Masuk', luar: !!w }; }
  return { href: '#/daftar', label: label };
}
function lpTombol(c, kelas) { return '<a class="tombol ' + kelas + '" href="' + esc(c.href) + '"' + (c.luar ? ' target="_blank" rel="noopener"' : '') + '>' + esc(c.label) + '</a>'; }
function lpInisial(n) { return esc(String(n || '?').trim().split(/\s+/).slice(0, 2).map(function (x) { return x.charAt(0); }).join('').toUpperCase()); }
function lpBintang(n) { var s = ''; for (var i = 1; i <= 5; i++) s += '<span class="' + (i <= n ? 'on' : '') + '">★</span>'; return '<span class="lp-bintang" aria-label="' + n + ' dari 5 bintang">' + s + '</span>'; }
function lpPromoAktif(p) {
  if (!p || !p.aktif || !String(p.teks || '').trim()) return false;
  if (p.sampai && /^\d{4}-\d{2}-\d{2}$/.test(p.sampai)) { var hari = new Date().toISOString().slice(0, 10); if (hari > p.sampai) return false; }
  return true;
}

/* ---------- v1.8.3: form pembayaran OrderHero
 * Admin boleh menempel seluruh kode embed; yang dipakai hanya alamat form-nya (wajib https://….orderhero.id/form/…),
 * jadi skrip tempelan tidak pernah dijalankan. Tinggi form mengikuti pesan "orderhero:resize" dari OrderHero. */
function lpFormUrl(v) { var m = String(v || '').match(/https:\/\/(?:[a-z0-9-]+\.)+orderhero\.id\/form\/[\w-]+/i); return m ? m[0] : ''; }
function lpFormHtml(L, opsi) {
  var u = L.harga.form_aktif === false ? '' : lpFormUrl(L.harga.form); if (!u) return '';
  var diam = opsi.pratinjau || DEMO;                                        /* Studio & mode pratinjau: tanpa memuat form asli */
  return '<div class="lp-form" id="lp-bayar" data-form="' + esc(u) + '"><div class="lp-form-kepala">' + (L.harga.form_judul ? '<h3>' + lpTeks(L, L.harga.form_judul) + '</h3>' : '') + (L.harga.form_info ? '<p>' + lpTeks(L, L.harga.form_info) + '</p>' : '') + '</div>' +
    '<div class="lp-form-isi' + (diam ? ' diam' : '') + '">' + (diam ? '<div class="lp-form-contoh">' + ik('kartu') + '<b>Form OrderHero tampil di sini</b><small>' + esc(u.replace(/^https:\/\//, '')) + '</small></div>' : '<div class="lp-form-muat" role="status"><span></span>Memuat form pembayaran…</div>') + '</div>' +
    '<p class="lp-form-bantu">Form tidak muncul? <a href="' + esc(u) + '" target="_blank" rel="noopener">Buka di tab baru</a></p></div>';
}
function lpTinggiForm(f, t) { t = Math.round(Number(t) || 0); if (t < 40) return; f._siap = 1; f.style.height = Math.min(t, 8000) + 'px'; var k = f.closest('.lp-form'); if (k) k.classList.add('siap'); }
function lpMuatForm(k) {
  var isi = k.querySelector('.lp-form-isi'); if (!isi || isi.classList.contains('diam') || isi.querySelector('iframe')) return;
  var f = document.createElement('iframe');
  f.title = 'Form pembayaran'; f.setAttribute('data-orderhero', '1'); f.setAttribute('width', '100%'); f.setAttribute('frameborder', '0'); f.setAttribute('allow', 'payment; clipboard-write');
  f.style.height = '0px';
  /* cadangan: form sudah termuat tetapi tidak mengirim tingginya → tampil setinggi 900px dan bisa digulir sendiri */
  f.addEventListener('load', function () { setTimeout(function () { if (!f._siap) lpTinggiForm(f, 900); }, 4000); });
  f.src = k.getAttribute('data-form'); isi.appendChild(f);
}
window.addEventListener('message', function (e) {
  var d = e.data; if (!d || typeof d !== 'object' || !e.source || String(d.type || '').indexOf('orderhero:') !== 0) return;
  var f = [].filter.call(document.querySelectorAll('iframe[data-orderhero]'), function (x) { return x.contentWindow === e.source; })[0];
  if (!f || !/^https:\/\/([a-z0-9-]+\.)+orderhero\.id$/i.test(e.origin)) return;
  if (d.type === 'orderhero:resize') lpTinggiForm(f, d.height);
  if (d.type === 'orderhero:request-viewport') { var y = window.scrollY || window.pageYOffset || 0; e.source.postMessage({ type: 'orderhero:viewport-info', iframeY: f.getBoundingClientRect().top + y, scrollY: y, viewH: window.innerHeight }, e.origin); }
  if (d.type === 'orderhero:navigate' && typeof d.url === 'string') { var u; try { u = new URL(d.url, e.origin); } catch (x) { return; } if (u.protocol === 'https:') window.location.href = u.href; }
});
/* Gambar ulang halaman tanpa menyentuh form yang sudah termuat, supaya isian pembeli tidak hilang */
function lpGanti(el, html) {
  var f = el.querySelector('.lp-form iframe'), kL = f && f.closest('.lp-form'), t = document.createElement('div'); t.innerHTML = html;
  var kB = t.querySelector('.lp-form');
  if (!kL || !kB || kL.getAttribute('data-form') !== kB.getAttribute('data-form')) { el.innerHTML = html; return; }
  var sL = kL.closest('.lp-bag'), sB = kB.closest('.lp-bag'), lp = sL.parentNode;
  var tukar = function (a, b, s) { var x = a.querySelector(s), y = b.querySelector(s); if (x && y) x.parentNode.replaceChild(y, x); };
  tukar(kL, kB, '.lp-form-kepala'); tukar(sL, sB, '.lp-harga-kartu'); tukar(el, t, '.lp-bar-hp');
  while (lp.firstChild !== sL) lp.removeChild(lp.firstChild);
  while (sL.nextSibling) lp.removeChild(sL.nextSibling);
  while (sB.previousSibling) lp.insertBefore(sB.previousSibling, lp.firstChild);
  while (sB.nextSibling) lp.appendChild(sB.nextSibling);
}

function landingHtml(L, opsi) {
  opsi = opsi || {}; L._tamu = !!opsi.pratinjau || !(window.Sesi && Sesi.token);   /* pratinjau Studio selalu tampilan pengunjung */
  var d = L._d, tp = L.tampil.bagian, cta = lpCta(L, L.hero.tombol1 || 'Daftar gratis'), wa = lpWa(L), stat = d.statistik || {}, testi = d.testimoni || [], h = '';
  var bagian = function (id, kelas, isi) { return '<section class="lp-bag ' + kelas + '" id="lp-' + id + '">' + isi + '</section>'; };
  var kepala = function (b, kecil) { return '<div class="lp-bag-kepala' + (kecil ? ' kiri' : '') + '"><h2>' + lpJudul(L, b.judul) + '</h2>' + (b.sub ? '<p>' + lpTeks(L, b.sub) + '</p>' : '') + '</div>'; };
  if (tp.promo !== false && lpPromoAktif(L.promo)) h += '<div class="lp-promo"><span>' + ik('api') + lpTeks(L, L.promo.teks) + (L.promo.sampai ? ' <small>s.d. ' + esc(UI.tgl ? UI.tgl(L.promo.sampai) : L.promo.sampai) + '</small>' : '') + '</span>' + (L.promo.tombol ? '<a href="' + esc(cta.href) + '"' + (cta.luar ? ' target="_blank" rel="noopener"' : '') + '>' + lpTeks(L, L.promo.tombol) + ' ' + ik('panah-kanan') + '</a>' : '') + '</div>';
  h += '<header class="lp-kepala"><a class="lp-merek" href="#/promo" data-gulir="atas"><span class="logo-n"><img src="./img/maskot.png" alt=""></span><span><b>Nalar</b><small>Language Academy</small></span></a>' +
    '<nav class="lp-nav" aria-label="Bagian halaman">' + LANDING_NAV.filter(function (n) { return n[0] === 'cara' ? tp.langkah !== false : n[0] === 'testimoni' ? tp.testimoni !== false && testi.length : tp[n[0]] !== false; }).map(function (n) { return '<a href="#/promo" data-gulir="' + n[0] + '">' + n[1] + '</a>'; }).join('') + '</nav>' +
    '<div class="lp-kepala-aksi">' + (L._tamu ? '<a class="tombol kecil hantu" href="#/masuk">Masuk</a>' : '') + lpTombol(cta, 'kecil hitam') + '</div></header>';
  var gbrHero = lpGambar(L.hero.gambar);
  h += '<section class="lp-hero" id="lp-atas"><div class="lp-hero-teks">' + (L.hero.label ? '<span class="lp-label">' + lpTeks(L, L.hero.label) + '</span>' : '') + '<h1>' + lpJudul(L, L.hero.judul) + '</h1><p class="lp-sub">' + lpTeks(L, L.hero.sub) + '</p>' +
    '<div class="lp-tombol">' + lpTombol(cta, 'hitam besar') + (L.hero.tombol2 ? '<a class="tombol besar" href="#/promo" data-gulir="fitur">' + lpTeks(L, L.hero.tombol2) + '</a>' : '') + '</div>' +
    ((L.hero.poin || []).length ? '<ul class="lp-poin">' + L.hero.poin.slice(0, 4).map(function (p) { return '<li>' + ik('cek') + lpTeks(L, p) + '</li>'; }).join('') + '</ul>' : '') + '</div>' +
    '<div class="lp-hero-gbr">' + (gbrHero ? '<img class="lp-gbr-admin" src="' + esc(gbrHero) + '" alt="' + esc(L.hero.judul.replace(/\*/g, '')) + '">' :
      '<div class="lp-komposisi"><div class="lp-hp"><img src="./img/landing/layar-beranda.webp" alt="Dashboard aplikasi Nalar di HP" loading="eager"></div><div class="lp-maskot"><img src="./img/maskot-besar.webp" alt="Maskot burung hantu Nalar" width="440" height="519"></div>' +
      '<span class="lp-chip lp-chip-1">' + ik('cek-bulat') + 'Kana Ready</span><span class="lp-chip lp-chip-2">' + ik('target') + 'Jalur N5 tersusun</span></div>') + '</div></section>';
  if (tp.masalah !== false && (L.masalah.item || []).length) h += bagian('masalah', 'lp-masalah', kepala(L.masalah) + '<div class="lp-grid lp-g3">' + L.masalah.item.slice(0, 4).map(function (x, i) { return '<div class="lp-kartu lp-muncul"><span class="lp-nomor">0' + (i + 1) + '</span><h3>' + lpTeks(L, x.judul) + '</h3><p>' + lpTeks(L, x.teks) + '</p></div>'; }).join('') + '</div>');
  if (tp.fitur !== false && (L.fitur.item || []).length) h += bagian('fitur', 'lp-fitur', kepala(L.fitur) + '<div class="lp-grid lp-g3">' + L.fitur.item.slice(0, 9).map(function (x, i) { return '<div class="lp-kartu lp-fitur-i lp-muncul w' + (i % 4) + '"><span class="lp-ikon">' + ik(LANDING_IKON.indexOf(x.ikon) >= 0 ? x.ikon : 'bintang') + '</span><h3>' + lpTeks(L, x.judul) + '</h3><p>' + lpTeks(L, x.teks) + '</p></div>'; }).join('') + '</div>');
  if (tp.layar !== false && (L.layar.item || []).length) h += bagian('layar', 'lp-layar', kepala(L.layar) + '<div class="lp-layar-baris">' + L.layar.item.slice(0, 3).map(function (x) { var g = lpGambar(x.gambar); return '<figure class="lp-muncul"><div class="lp-hp kecil">' + (g ? '<img src="' + esc(g) + '" alt="' + esc(x.judul || 'Tampilan aplikasi') + '" loading="lazy">' : '<span class="lp-hp-kosong">' + ik('hp') + '</span>') + '</div><figcaption><b>' + lpTeks(L, x.judul) + '</b><span>' + lpTeks(L, x.teks) + '</span></figcaption></figure>'; }).join('') + '</div>');
  if (tp.langkah !== false && (L.langkah.item || []).length) h += bagian('cara', 'lp-langkah', kepala(L.langkah) + '<ol class="lp-langkah-daftar">' + L.langkah.item.slice(0, 5).map(function (x, i) { return '<li class="lp-muncul"><span>' + (i + 1) + '</span><div><h3>' + lpTeks(L, x.judul) + '</h3><p>' + lpTeks(L, x.teks) + '</p></div></li>'; }).join('') + '</ol>');
  var st = (L.statistik.tampil || []).filter(function (k) { return LANDING_STAT[k] && Number(stat[k]) > 0; });
  if (tp.statistik !== false && st.length) h += bagian('statistik', 'lp-statistik', '<h2 class="lp-kecil-judul">' + lpTeks(L, L.statistik.judul) + '</h2><div class="lp-angka">' + st.map(function (k) { return '<div><b>' + Number(stat[k]).toLocaleString('id-ID') + '</b><span>' + LANDING_STAT[k] + '</span></div>'; }).join('') + '</div>');
  if (tp.harga !== false) h += bagian('harga', 'lp-harga', '<div class="lp-harga-kartu lp-muncul"><div class="lp-harga-kiri"><span class="lp-label">' + lpTeks(L, L.harga.label) + '</span><h2>' + lpJudul(L, L.harga.judul) + '</h2>' +
    '<div class="lp-harga-angka">' + (L.harga.harga_coret ? '<s>' + lpTeks(L, L.harga.harga_coret) + '</s>' : '') + '<b>' + lpRupiah(d.harga || 75000) + '</b><small>sekali bayar</small></div>' + (L.harga.catatan ? '<p class="lp-catatan">' + lpTeks(L, L.harga.catatan) + '</p>' : '') +
    lpTombol(lpCta(L, L.harga.tombol || 'Daftar & aktifkan'), 'hitam besar') + (L.harga.gratis ? '<p class="lp-gratis">' + ik('info', 'ik-kecil') + lpTeks(L, L.harga.gratis) + '</p>' : '') + '</div>' +
    '<ul class="lp-harga-poin">' + (L.harga.poin || []).slice(0, 10).map(function (p) { return '<li>' + ik('cek') + lpTeks(L, p) + '</li>'; }).join('') + '</ul></div>' + lpFormHtml(L, opsi));
  if (tp.testimoni !== false && testi.length) h += bagian('testimoni', 'lp-testi', kepala(L.testimoni) + '<div class="lp-testi-baris">' + testi.map(function (t) {
    var f = lpGambar(t.foto);
    return '<figure class="lp-testi-kartu lp-muncul">' + (t.contoh ? '<span class="lp-contoh">Contoh (mode demo)</span>' : '') + lpBintang(t.rating) + '<blockquote>“' + esc(t.isi) + '”</blockquote><figcaption>' + (f ? '<img src="' + esc(f) + '" alt="" loading="lazy">' : '<span class="lp-inisial">' + lpInisial(t.nama) + '</span>') + '<span><b>' + esc(t.nama) + '</b><small>' + esc([t.peran, t.kota].filter(Boolean).join(' · ')) + '</small></span></figcaption></figure>';
  }).join('') + '</div>');
  if (tp.faq !== false && (L.faq.item || []).length) h += bagian('faq', 'lp-faq', kepala(L.faq) + '<div class="lp-faq-daftar">' + L.faq.item.slice(0, 12).map(function (x) { return '<details class="lp-muncul"><summary>' + lpTeks(L, x.t) + ik('bawah') + '</summary><p>' + lpTeks(L, x.j) + '</p></details>'; }).join('') + '</div>');
  if (tp.cta !== false) h += bagian('cta', 'lp-cta', '<div class="lp-cta-kotak"><div class="lp-cta-maskot"><img src="./img/maskot-besar.webp" alt="" width="440" height="519" loading="lazy"></div><div><h2>' + lpJudul(L, L.cta.judul) + '</h2><p>' + lpTeks(L, L.cta.sub) + '</p><div class="lp-tombol">' + lpTombol(lpCta(L, L.cta.tombol || 'Daftar gratis'), 'putih besar') + (wa ? '<a class="tombol besar garis-putih" href="' + esc(wa) + '" target="_blank" rel="noopener">' + ik('wa') + 'Tanya lewat WhatsApp</a>' : '') + '</div></div></div>');
  var k = L.kontak, sos = [['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['youtube', 'YouTube'], ['facebook', 'Facebook']].map(function (s) { var u = lpSosial(s[0], k[s[0]]); return u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + s[1] + '</a>' : ''; }).join('');
  h += '<footer class="lp-kaki"><div class="lp-kaki-atas"><div class="lp-merek"><span class="logo-n"><img src="./img/maskot.png" alt=""></span><span><b>' + esc(d.lembaga || 'Nalar Language Academy') + '</b><small>Bimbel privat bahasa Jepang JFT-Basic, JLPT dan SSW</small></span></div>' +
    '<div class="lp-kaki-tautan">' + (wa ? '<a href="' + esc(wa) + '" target="_blank" rel="noopener">WhatsApp</a>' : '') + (k.email ? '<a href="mailto:' + esc(k.email) + '">' + esc(k.email) + '</a>' : '') + sos + '<a href="#/masuk">Masuk</a></div></div>' +
    (k.alamat ? '<p class="lp-kaki-kecil">' + lpTeks(L, k.alamat) + '</p>' : '') + (k.catatan ? '<p class="lp-kaki-kecil">' + lpTeks(L, k.catatan) + '</p>' : '') + '<p class="lp-kaki-kecil">© ' + new Date().getFullYear() + ' ' + esc(d.lembaga || 'Nalar Language Academy') + '</p></footer>';
  /* bilah HP di luar .lp: container query membuat .lp jadi acuan position:fixed */
  var bar = opsi.pratinjau ? '' : '<div class="lp-bar-hp">' + lpTombol(cta, 'hitam') + (wa ? '<a class="tombol lp-bar-wa" href="' + esc(wa) + '" target="_blank" rel="noopener" aria-label="Tanya lewat WhatsApp">' + ik('wa') + '</a>' : '') + '</div>';
  return '<div class="lp' + (opsi.pratinjau ? ' pratinjau' : '') + '">' + h + '</div>' + bar;
}
function pasangLanding(el, opsi) {
  opsi = opsi || {};
  if (!el._lpKlik) el._lpKlik = 1, el.addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a || !el.contains(a)) return;
    var g = a.getAttribute('data-gulir');
    if (g) { e.preventDefault(); var t = el.querySelector(g === 'atas' ? '.lp' : '#lp-' + g); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (opsi.pratinjau) e.preventDefault();
  });
  var muncul = el.querySelectorAll('.lp-muncul');
  if ('IntersectionObserver' in window && !opsi.pratinjau && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    var akar = el.querySelector('.lp'); if (akar) akar.classList.add('animasi');
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('tampak'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    muncul.forEach(function (m) { io.observe(m); });
  }
  if (!opsi.pratinjau) {
    var bar = el.querySelector('.lp-bar-hp'), hero = el.querySelector('.lp-hero');
    if (bar && hero && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { bar.classList.toggle('tampak', !es[0].isIntersecting); }).observe(hero);
    var form = el.querySelector('.lp-form');
    if (form && !('IntersectionObserver' in window)) lpMuatForm(form);
    else if (form) {
      /* form dimuat saat hampir terlihat agar halaman tetap ringan; bilah HP disembunyikan selama form di layar */
      var iof = new IntersectionObserver(function (es) { if (es.some(function (x) { return x.isIntersecting; })) { iof.disconnect(); lpMuatForm(form); } }, { rootMargin: '900px 0px' }); iof.observe(form);
      if (bar) new IntersectionObserver(function (es) { bar.classList.toggle('minggir', es[es.length - 1].isIntersecting); }, { rootMargin: '-25% 0px -25% 0px' }).observe(form);
    }
  }
}
function landingSeo(L) {
  document.title = String(L.seo.judul || LANDING_BAWAAN.seo.judul).slice(0, 90);
  var m = document.querySelector('meta[name="description"]'); if (m) m.setAttribute('content', String(L.seo.deskripsi || LANDING_BAWAAN.seo.deskripsi).slice(0, 200));
}
Router.daftar('promo', { judul: 'Belajar bahasa Jepang untuk kerja ke Jepang', polos: true, get tanpaSegar() { return !!document.querySelector('.lp-form iframe'); }, render: function (ctx) {
  var cache = landingCache(), terakhir = JSON.stringify(cache || {}), dariAwal = _lpAwal; _lpAwal = 0;
  function gambar(d) { var L = landingGabung(d); lpGanti(ctx.el, landingHtml(L)); pasangLanding(ctx.el); landingSeo(L); }
  gambar(cache || {});
  Q('landing.data', {}).then(function (d) {
    landingSimpanCache(d);
    if (ctx.basi()) return;
    if (dariAwal && !berandaDari(d) && !(window.Sesi && Sesi.token)) { location.replace('#/masuk'); return; }   /* admin mematikan halaman promosi sebagai beranda */
    if (JSON.stringify(d) === terakhir) return;
    terakhir = JSON.stringify(d); var y = window.scrollY; gambar(d); window.scrollTo(0, y);
  }, function () { /* luring: tetap tampil dari cache/isi bawaan */ });
} });

/* =====================================================================
 * Studio Landing (admin)
 * ===================================================================== */
var STUDIO_TAB = [
  ['tampil', 'Tampilan'], ['promo', 'Promo'], ['hero', 'Hero'], ['masalah', 'Masalah'], ['fitur', 'Fitur'], ['layar', 'Tampilan aplikasi'], ['langkah', 'Cara mulai'],
  ['statistik', 'Angka'], ['harga', 'Harga'], ['testimoni', 'Testimoni'], ['faq', 'FAQ'], ['cta', 'Ajakan akhir'], ['kontak', 'Kontak'], ['seo', 'SEO']
];
var STUDIO_SKEMA = {
  promo: [['aktif', 'Tampilkan pita promo di paling atas', 'cek'], ['teks', 'Teks promo', 'teks', 120, 'Gunakan {harga} untuk harga lifetime dari Pengaturan.'], ['tombol', 'Teks tombol', 'teks', 30], ['sampai', 'Berakhir pada (opsional)', 'tanggal', 0, 'Setelah tanggal ini pita otomatis hilang. Pastikan promonya benar-benar berlaku.']],
  hero: [['label', 'Label kecil di atas judul', 'teks', 80], ['judul', 'Judul utama', 'area', 140, 'Apit kata dengan *bintang* untuk menyorotnya.'], ['sub', 'Kalimat pendukung', 'area', 320], ['tombol1', 'Teks tombol utama', 'teks', 30], ['tombol2', 'Teks tombol kedua (ke bagian Fitur)', 'teks', 30], ['poin', 'Poin singkat di bawah tombol (satu per baris, maks. 4)', 'daftar', 4], ['gambar', 'Gambar hero (opsional, mendatar ±4:3)', 'gambar', 0, 'Kosongkan untuk memakai tampilan HP + maskot bawaan.']],
  masalah: [['judul', 'Judul bagian', 'teks', 90], ['sub', 'Kalimat pendukung', 'area', 200], ['item', 'Masalah & solusi', 'ulang', 4, [['judul', 'Masalah', 'teks', 60], ['teks', 'Solusi dari Nalar', 'area', 240]]]],
  fitur: [['judul', 'Judul bagian', 'teks', 90], ['sub', 'Kalimat pendukung', 'area', 200], ['item', 'Fitur', 'ulang', 9, [['ikon', 'Ikon', 'ikon'], ['judul', 'Nama fitur', 'teks', 50], ['teks', 'Penjelasan', 'area', 200]]]],
  layar: [['judul', 'Judul bagian', 'teks', 90], ['sub', 'Kalimat pendukung', 'area', 200], ['item', 'Tangkapan layar (tegak, rasio HP)', 'ulang', 3, [['gambar', 'Gambar', 'gambar'], ['judul', 'Judul', 'teks', 40], ['teks', 'Keterangan', 'area', 120]]]],
  langkah: [['judul', 'Judul bagian', 'teks', 90], ['item', 'Langkah', 'ulang', 5, [['judul', 'Langkah', 'teks', 50], ['teks', 'Penjelasan', 'area', 160]]]],
  statistik: [['judul', 'Judul bagian', 'teks', 60], ['tampil', 'Angka yang ditampilkan (dihitung otomatis dari database; angka 0 disembunyikan)', 'ceks']],
  harga: [['label', 'Label', 'teks', 40], ['judul', 'Judul', 'teks', 90], ['harga_coret', 'Harga coret (opsional, mis. Rp150.000)', 'teks', 30, 'Isi hanya bila harga normal itu memang pernah berlaku.'], ['catatan', 'Catatan di bawah harga', 'teks', 120], ['poin', 'Yang didapat (satu per baris, maks. 10)', 'daftar', 10], ['tombol', 'Teks tombol', 'teks', 30], ['gratis', 'Ajakan coba gratis', 'area', 200],
    ['form_aktif', 'Tampilkan form pembayaran OrderHero', 'cek', 0, 'Bila dimatikan, sesuaikan juga jawaban FAQ "Bagaimana cara membayar?".'], ['form', 'Kode embed atau tautan form OrderHero', 'sematkan', 0, 'Tempel kode embed utuh dari OrderHero. Yang disimpan hanya alamat form-nya.'], ['form_judul', 'Judul di atas form', 'teks', 60], ['form_info', 'Petunjuk di atas form', 'area', 260]],
  testimoni: [['judul', 'Judul bagian', 'teks', 90], ['sub', 'Kalimat pendukung', 'teks', 160]],
  faq: [['judul', 'Judul bagian', 'teks', 90], ['item', 'Pertanyaan', 'ulang', 12, [['t', 'Pertanyaan', 'teks', 140], ['j', 'Jawaban', 'area', 600]]]],
  cta: [['judul', 'Judul', 'teks', 100, 'Apit kata dengan *bintang* untuk menyorotnya.'], ['sub', 'Kalimat pendukung', 'area', 200], ['tombol', 'Teks tombol', 'teks', 30]],
  kontak: [['instagram', 'Instagram (username atau tautan)', 'teks', 120], ['tiktok', 'TikTok (username atau tautan)', 'teks', 120], ['youtube', 'YouTube (username atau tautan)', 'teks', 120], ['facebook', 'Facebook (username atau tautan)', 'teks', 120], ['email', 'Email', 'teks', 80], ['alamat', 'Alamat (opsional)', 'area', 200], ['catatan', 'Catatan kaki / disclaimer', 'area', 300]],
  seo: [['judul', 'Judul halaman (tab browser & hasil pencarian)', 'teks', 70], ['deskripsi', 'Deskripsi singkat', 'area', 160, 'Pratinjau tautan di WhatsApp/Instagram memakai teks di index.html, bukan isian ini.']]
};
function stNilai(o, k) { return o && o[k] !== undefined ? o[k] : ''; }
function stBidang(f, v, awalan) {
  var n = (awalan || '') + f[0], id = 'st-' + n.replace(/\W/g, '-'), lbl = '<label class="st-lbl" for="' + id + '">' + esc(f[1]) + '</label>', bantu = f[4] ? '<small class="st-bantu">' + esc(f[4]) + '</small>' : '';
  if (f[2] === 'cek') return '<label class="st-cek"><input type="checkbox" data-f="' + f[0] + '"' + (v ? ' checked' : '') + '><span>' + esc(f[1]) + '</span></label>' + bantu;
  if (f[2] === 'teks' || f[2] === 'tanggal') return '<div class="st-bidang">' + lbl + '<input id="' + id + '" type="' + (f[2] === 'tanggal' ? 'date' : 'text') + '" data-f="' + f[0] + '" value="' + esc(v) + '"' + (f[3] ? ' maxlength="' + f[3] + '"' : '') + '>' + bantu + '</div>';
  if (f[2] === 'sematkan') return '<div class="st-bidang">' + lbl + '<textarea id="' + id + '" rows="3" data-f="' + f[0] + '" data-sematkan spellcheck="false" placeholder="https://….orderhero.id/form/…">' + esc(v) + '</textarea><small class="st-galat" hidden>Tautan form tidak dikenali. Harus berisi alamat https://….orderhero.id/form/…</small>' + bantu + '</div>';
  if (f[2] === 'area') return '<div class="st-bidang">' + lbl + '<textarea id="' + id + '" rows="' + (f[3] > 300 ? 4 : f[3] > 150 ? 3 : 2) + '" data-f="' + f[0] + '" maxlength="' + f[3] + '">' + esc(v) + '</textarea>' + bantu + '</div>';
  if (f[2] === 'daftar') return '<div class="st-bidang">' + lbl + '<textarea id="' + id + '" rows="' + Math.min(6, f[3] + 1) + '" data-f="' + f[0] + '" data-daftar="' + f[3] + '">' + esc((v || []).join('\n')) + '</textarea>' + bantu + '</div>';
  if (f[2] === 'ikon') return '<div class="st-bidang">' + lbl + '<div class="st-ikon-pilih" data-f="' + f[0] + '" data-nilai="' + esc(v || 'bintang') + '">' + LANDING_IKON.map(function (x) { return '<button type="button" class="' + (x === (v || 'bintang') ? 'on' : '') + '" data-ikon="' + x + '" aria-label="Ikon ' + x + '">' + ik(x) + '</button>'; }).join('') + '</div></div>';
  if (f[2] === 'gambar') return '<div class="st-bidang st-gbr">' + lbl + '<input id="' + id + '" type="text" data-f="' + f[0] + '" value="' + esc(v) + '" placeholder="Unggah, atau tempel tautan Google Drive / https://…"><div class="baris" style="gap:8px;margin-top:6px;flex-wrap:wrap"><label class="tombol kecil" data-st-unggah>' + ik('unggah') + 'Unggah<input type="file" accept="image/png,image/jpeg,image/webp" hidden></label><button type="button" class="tombol kecil hantu" data-st="kosongkan">' + ik('x') + 'Kosongkan</button></div>' + bantu + '</div>';
  if (f[2] === 'ceks') return '<div class="st-bidang"><span class="st-lbl">' + esc(f[1]) + '</span><div class="st-ceks" data-f="' + f[0] + '">' + Object.keys(LANDING_STAT).map(function (k) { return '<label class="st-cek"><input type="checkbox" value="' + k + '"' + ((v || []).indexOf(k) >= 0 ? ' checked' : '') + '><span>' + LANDING_STAT[k] + ' <small class="redup" data-angka="' + k + '"></small></span></label>'; }).join('') + '</div></div>';
  if (f[2] === 'ulang') return '<div class="st-bidang st-ulang" data-f="' + f[0] + '" data-maks="' + f[3] + '"><span class="st-lbl">' + esc(f[1]) + ' <small class="redup">(maks. ' + f[3] + ')</small></span><div class="st-butir-daftar">' + (v || []).map(function (x) { return stButir(f[4], x); }).join('') + '</div><button type="button" class="tombol kecil" data-st="tambah"' + ((v || []).length >= f[3] ? ' disabled' : '') + '>' + ik('tambah') + 'Tambah</button></div>';
  return '';
}
function stButir(sub, x) {
  return '<div class="st-butir"><div class="st-butir-alat"><button type="button" class="tombol kecil hantu ikon" data-st="naik" aria-label="Naikkan">' + ik('kiri') + '</button><button type="button" class="tombol kecil hantu ikon" data-st="turun" aria-label="Turunkan">' + ik('kiri') + '</button><button type="button" class="tombol kecil hantu ikon" data-st="hapus" aria-label="Hapus butir">' + ik('tong') + '</button></div>' +
    sub.map(function (f) { return stBidang(f, stNilai(x, f[0]), ''); }).join('') + '</div>';
}
function stBaca(wadah, skema) {
  var o = {};
  skema.forEach(function (f) {
    var el = wadah.querySelector(':scope > [data-f="' + f[0] + '"], :scope > .st-bidang > [data-f="' + f[0] + '"], :scope > .st-bidang[data-f="' + f[0] + '"], :scope > .st-cek > [data-f="' + f[0] + '"], :scope > .st-bidang > .st-ceks[data-f="' + f[0] + '"], :scope > .st-bidang > .st-ikon-pilih[data-f="' + f[0] + '"]');
    if (!el) return;
    if (f[2] === 'cek') o[f[0]] = el.checked;
    else if (f[2] === 'daftar') o[f[0]] = el.value.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, f[3]);
    else if (f[2] === 'sematkan') o[f[0]] = lpFormUrl(el.value);
    else if (f[2] === 'ikon') o[f[0]] = el.getAttribute('data-nilai') || 'bintang';
    else if (f[2] === 'ceks') o[f[0]] = [].slice.call(el.querySelectorAll('input:checked')).map(function (c) { return c.value; });
    else if (f[2] === 'ulang') o[f[0]] = [].slice.call(el.querySelectorAll(':scope > .st-butir-daftar > .st-butir')).map(function (b) { return stBaca(b, f[4]); });
    else o[f[0]] = el.value.trim();
  });
  return o;
}
function stBacaTampil(w) {
  var o = { beranda: !!(w.querySelector('[data-f="beranda"]') || {}).checked, bagian: {} };
  w.querySelectorAll('[data-bagian]').forEach(function (c) { o.bagian[c.getAttribute('data-bagian')] = c.checked; });
  return o;
}
function stSrc(v, ctx, bagian, kunci) {
  v = String(v || '').trim(); if (!v) return '';
  if (ctx.st.lokal[v]) return ctx.st.lokal[v];
  if (/^(\.\/)?img\//.test(v) || /^https:\/\//.test(v) && !/drive\.google\.com/.test(v)) return v;
  var u = window.srcGambar ? srcGambar(v) : '';
  if (u) return u;
  return /^DEMO-/.test(v) && ctx.st.urlDemo[v] ? ctx.st.urlDemo[v] : '';
}
/* Ganti nilai gambar/foto pada draf dengan tautan yang bisa ditampilkan (untuk pratinjau) */
function stGambarDraf(v, ctx) {
  if (Array.isArray(v)) return v.map(function (x) { return stGambarDraf(x, ctx); });
  if (!v || typeof v !== 'object') return v;
  var o = {}; Object.keys(v).forEach(function (k) { o[k] = /^(gambar|foto)$/.test(k) && typeof v[k] === 'string' ? stSrc(v[k], ctx) : stGambarDraf(v[k], ctx); }); return o;
}
function stKumpulDemo(raw, url, ctx) {      /* ID berkas demo → tautan data dari server (untuk pratinjau) */
  if (Array.isArray(raw)) return raw.forEach(function (x, i) { stKumpulDemo(x, url && url[i], ctx); });
  if (!raw || typeof raw !== 'object') return;
  Object.keys(raw).forEach(function (k) { if (/^(gambar|foto)$/.test(k) && /^DEMO-/.test(raw[k] || '') && url && url[k]) ctx.st.urlDemo[raw[k]] = url[k]; else stKumpulDemo(raw[k], url && url[k], ctx); });
}
Router.daftar('admin/landing', { judul: 'Studio Landing', peran: ['admin'], tanpaSegar: true, muat: function () { return [['admin.landing.data', {}]]; }, render: function (ctx) {
  ctx.st.lokal = ctx.st.lokal || {}; ctx.st.urlDemo = ctx.st.urlDemo || {};
  var tab = STUDIO_TAB.some(function (t) { return t[0] === ctx.q.tab; }) ? ctx.q.tab : 'hero', mode = ctx.st.mode || 'hp';
  return Q('admin.landing.data', {}).then(function (d) {
    if (ctx.basi()) return;
    Object.keys(d.konten).forEach(function (b) { stKumpulDemo(d.konten[b], d.konten_url[b], ctx); });
    var menunggu = d.testimoni.filter(function (t) { return t.status === 'menunggu'; }).length, tampil = d.testimoni.filter(function (t) { return t.status === 'tampil'; });
    var L0 = landingGabung({ konten: d.konten }), nilai = L0[tab];
    var form;
    if (tab === 'tampil') {
      form = '<label class="st-cek besar"><input type="checkbox" data-f="beranda"' + (L0.tampil.beranda !== false ? ' checked' : '') + '><span><b>Jadikan halaman utama situs</b><small>Pengunjung yang belum masuk langsung melihat halaman promosi. Matikan agar alamat utama kembali ke halaman Masuk.</small></span></label>' +
        '<div class="st-bidang"><span class="st-lbl">Bagian yang ditampilkan</span><div class="st-ceks">' + Object.keys(LANDING_BAWAAN.tampil.bagian).map(function (b) { var nm = (STUDIO_TAB.filter(function (t) { return t[0] === b; })[0] || [b, b])[1]; return '<label class="st-cek"><input type="checkbox" data-bagian="' + b + '"' + (L0.tampil.bagian[b] !== false ? ' checked' : '') + '><span>' + esc(nm) + '</span></label>'; }).join('') + '</div><small class="st-bantu">Hero, Harga di bagian atas, dan kaki halaman selalu tampil. Testimoni hanya muncul bila ada yang disetujui.</small></div>';
    } else form = STUDIO_SKEMA[tab].map(function (f) { return stBidang(f, nilai[f[0]], ''); }).join('');
    if (tab === 'harga') form = '<div class="kartu lilac kecil" style="padding:12px 14px;margin-bottom:12px">' + ik('info', 'ik-kecil') + ' Harga diambil dari <b>Pengaturan → HARGA_LIFETIME</b> (sekarang ' + lpRupiah(d.harga) + '). Harga di form diatur di OrderHero, jadi samakan keduanya.</div>' + form;
    if (tab === 'kontak') form = '<div class="kartu lilac kecil" style="padding:12px 14px;margin-bottom:12px">' + ik('wa', 'ik-kecil') + ' Tombol WhatsApp memakai nomor CS di <b>Pengaturan → CS_WA</b>' + (d.cs && d.cs.wa ? ' (' + esc(d.cs.wa) + ').' : ' — belum diisi.') + '</div>' + form;
    var testiHtml = tab !== 'testimoni' ? '' : '<div class="st-testi-kepala"><div><b>Daftar testimoni</b><small class="redup"> · ' + tampil.length + ' tampil · ' + menunggu + ' menunggu</small></div><button type="button" class="tombol kecil hitam" data-st="testi-tambah">' + ik('tambah') + 'Tambah testimoni</button></div>' +
      (d.testimoni.length ? d.testimoni.filter(function (t) { return t.status === 'menunggu'; }).concat(d.testimoni.filter(function (t) { return t.status !== 'menunggu'; })).map(function (t) {
        var f = t.foto ? stSrc(t.foto_asli, ctx) || t.foto : '';
        return '<div class="st-testi st-' + t.status + '" data-id="' + esc(t.id) + '"><div class="st-testi-atas">' + (f ? '<img src="' + esc(f) + '" alt="">' : '<span class="lp-inisial">' + lpInisial(t.nama) + '</span>') + '<div class="st-testi-nama"><b>' + esc(t.nama) + '</b><small>' + esc([t.peran, t.kota].filter(Boolean).join(' · ')) + '</small></div>' + lpBintang(t.rating) + '</div>' +
          '<p>“' + esc(t.isi) + '”</p><div class="baris" style="gap:6px;flex-wrap:wrap;align-items:center"><span class="lencana ' + (t.status === 'tampil' ? 'hijau' : t.status === 'menunggu' ? 'kuning' : 'abu') + '">' + ({ tampil: 'Tampil', menunggu: 'Menunggu persetujuan', sembunyi: 'Disembunyikan' })[t.status] + '</span><span class="lencana abu polos">' + ({ siswa: 'Dari siswa', admin: 'Ditambahkan admin', contoh: 'Contoh demo' })[t.sumber] + '</span><span class="st-testi-aksi">' +
          (t.status !== 'tampil' ? '<button type="button" class="tombol kecil hitam" data-st="testi-status" data-status="tampil">' + ik('cek') + (t.status === 'menunggu' ? 'Setujui' : 'Tampilkan') + '</button>' : '<button type="button" class="tombol kecil" data-st="testi-status" data-status="sembunyi">' + ik('mata-coret') + 'Sembunyikan</button>') +
          (t.status === 'tampil' && tampil[0].id !== t.id ? '<button type="button" class="tombol kecil hantu ikon" data-st="testi-naik" aria-label="Naikkan urutan">' + ik('kiri') + '</button>' : '') +
          '<button type="button" class="tombol kecil hantu" data-st="testi-ubah">' + ik('pena') + 'Ubah</button><button type="button" class="tombol kecil hantu ikon" data-st="testi-hapus" aria-label="Hapus testimoni">' + ik('tong') + '</button></span></div></div>';
      }).join('') : '<div class="kosong tengah" style="padding:24px"><p class="redup">Belum ada testimoni. Siswa bisa menulis testimoni dari menu Profil, atau tambahkan testimoni yang sudah diizinkan orangnya.</p></div>');
    ctx.el.innerHTML = judulAdmin('Studio Landing', 'Atur isi halaman promosi publik. Perubahan langsung tampil setelah disimpan.', '<a class="tombol" href="#/promo" target="_blank" rel="noopener">' + ik('mata') + 'Buka halaman</a><button class="tombol" data-aksi="salin">' + ik('salin') + 'Salin tautan</button>') +
      '<div class="tab-pil st-tab">' + STUDIO_TAB.map(function (t) { return '<a href="#/admin/landing?tab=' + t[0] + '" class="' + (t[0] === tab ? 'aktif' : '') + '">' + t[1] + (t[0] === 'testimoni' && menunggu ? ' <span class="jml">' + menunggu + '</span>' : '') + (d.konten[t[0]] ? ' <i class="st-titik" title="Diubah admin"></i>' : '') + '</a>'; }).join('') + '</div>' +
      '<div class="st-studio"><div class="st-kiri"><div class="kartu"><div class="st-form" data-tab="' + tab + '">' + form + '</div>' +
      '<div class="st-kaki"><span class="redup kecil">' + (d.konten[tab] ? 'Diubah ' + esc(UI.tgl ? UI.tgl(d.diperbarui[tab]) : d.diperbarui[tab]) : 'Memakai isi bawaan') + '</span><span class="baris" style="gap:8px"><button type="button" class="tombol hantu" data-st="bawaan"' + (d.konten[tab] ? '' : ' disabled') + '>' + ik('ulang') + 'Kembalikan bawaan</button><button type="button" class="tombol hitam" data-st="simpan">' + ik('cek') + 'Simpan bagian</button></span></div></div>' +
      (testiHtml ? '<div class="kartu" style="margin-top:16px">' + testiHtml + '</div>' : '') + '</div>' +
      '<div class="st-kanan"><div class="st-pratinjau"><div class="st-pratinjau-alat"><b>Pratinjau</b><span class="tab-pil kecil"><a href="#" data-mode="hp" class="' + (mode === 'hp' ? 'aktif' : '') + '">' + ik('hp') + 'HP</a><a href="#" data-mode="laptop" class="' + (mode === 'laptop' ? 'aktif' : '') + '">' + ik('layar') + 'Laptop</a></span></div>' +
      '<div class="st-layar ' + mode + '"><div class="st-geser"><div class="st-bingkai"></div></div></div></div></div></div>';
    var w = ctx.el.querySelector('.st-form'), bingkai = ctx.el.querySelector('.st-bingkai'), geser = ctx.el.querySelector('.st-geser'), layar = ctx.el.querySelector('.st-layar'), jeda = null;
    ctx.el.querySelectorAll('[data-angka]').forEach(function (s) { var n = d.statistik[s.getAttribute('data-angka')]; s.textContent = '(' + Number(n || 0).toLocaleString('id-ID') + ')'; });
    function draf() { return tab === 'tampil' ? stBacaTampil(w) : stBaca(w, STUDIO_SKEMA[tab]); }
    function skala() {
      var lebar = layar.clientWidth - 2, dasar = mode === 'laptop' ? 1200 : 390, s = Math.min(1, lebar / dasar);
      bingkai.style.width = dasar + 'px'; bingkai.style.transform = 'scale(' + s + ')';
      geser.style.height = Math.ceil(bingkai.offsetHeight * s) + 'px'; geser.style.width = Math.ceil(dasar * s) + 'px';
    }
    function pratinjau() {
      var konten = {}; Object.keys(d.konten_url).forEach(function (b) { konten[b] = d.konten_url[b]; });
      konten[tab === 'testimoni' ? 'testimoni' : tab] = stGambarDraf(draf(), ctx);
      var L = landingGabung({ konten: konten, testimoni: tampil, statistik: d.statistik, harga: d.harga, cs: d.cs, pendaftaran: d.pendaftaran, lembaga: d.lembaga });
      bingkai.innerHTML = landingHtml(L, { pratinjau: true }); skala();
      var sasaran = { promo: '.lp-promo', hero: '.lp-hero', kontak: '.lp-kaki', seo: '.lp-kepala' }[tab] || '#lp-' + (tab === 'langkah' ? 'cara' : tab);
      var t = bingkai.querySelector(sasaran);
      if (t && ctx.st.gulirTab !== tab) { ctx.st.gulirTab = tab; layar.scrollTop = Math.max(0, t.offsetTop * (bingkai.getBoundingClientRect().width / bingkai.offsetWidth) - 12); }
    }
    pasangLanding(bingkai, { pratinjau: true });
    if (window.ResizeObserver) new ResizeObserver(skala).observe(layar);
    function cekSematkan(t) { var u = lpFormUrl(t.value), salah = !!t.value.trim() && !u; if (u && t.value !== u) t.value = u; t.parentNode.querySelector('.st-galat').hidden = !salah; return !salah; }
    w.addEventListener('input', function (e) { if (e.target.matches('[data-sematkan]')) cekSematkan(e.target); clearTimeout(jeda); jeda = setTimeout(pratinjau, 250); });
    w.addEventListener('change', function (e) {
      if (e.target.matches('input[type=checkbox]')) return pratinjau();
      var lb = e.target.closest && e.target.closest('[data-st-unggah]'); if (!lb || !e.target.files || !e.target.files[0]) return;
      var inp = lb.closest('.st-gbr').querySelector('input[type=text]'); lb.classList.add('memuat');
      UI.bacaBerkas(e.target.files[0], 1600).then(function (b) {
        return T('admin.gambar.unggah', { awalan: 'landing', berkas: { nama: 'landing_' + tab + '_' + b.nama, mime: b.mime, data: b.data } }).then(function (r) {
          var v = /^DEMO-/.test(r.id) ? r.id : (r.tautan || r.id); ctx.st.lokal[v] = b.pratinjau; inp.value = v; pratinjau(); UI.toast('Gambar terunggah. Tekan Simpan bagian agar tampil di halaman promosi.', 'ok');
        });
      }).then(function () { lb.classList.remove('memuat'); e.target.value = ''; }, function (err) { lb.classList.remove('memuat'); e.target.value = ''; UI.galat(err); });
    });
    w.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !w.contains(b)) return;
      var ikb = b.getAttribute('data-ikon');
      if (ikb) { var p = b.parentNode; p.setAttribute('data-nilai', ikb); p.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); return pratinjau(); }
      var a = b.getAttribute('data-st'); if (!a) return;
      var ul = b.closest('.st-ulang'), butir = b.closest('.st-butir');
      if (a === 'kosongkan') { b.closest('.st-gbr').querySelector('input[type=text]').value = ''; }
      if (a === 'tambah' && ul) { var sk = STUDIO_SKEMA[tab].filter(function (f) { return f[0] === ul.getAttribute('data-f'); })[0]; ul.querySelector('.st-butir-daftar').insertAdjacentHTML('beforeend', stButir(sk[4], {})); }
      if (a === 'hapus' && butir) butir.remove();
      if (a === 'naik' && butir && butir.previousElementSibling) butir.parentNode.insertBefore(butir, butir.previousElementSibling);
      if (a === 'turun' && butir && butir.nextElementSibling) butir.parentNode.insertBefore(butir.nextElementSibling, butir);
      if (ul) { var maks = +ul.getAttribute('data-maks'), n = ul.querySelectorAll(':scope > .st-butir-daftar > .st-butir').length; ul.querySelector('[data-st="tambah"]').disabled = n >= maks; }
      pratinjau();
    });
    ctx.el.querySelector('.st-kaki').addEventListener('click', function (e) {
      var b = e.target.closest('[data-st]'); if (!b) return;
      if (b.getAttribute('data-st') === 'simpan') {
        var sm = w.querySelector('[data-sematkan]'); if (sm && !cekSematkan(sm)) { sm.focus(); UI.toast('Periksa tautan form OrderHero.', 'galat'); return; }
        b.classList.add('memuat');
        T('admin.landing.simpan', { bagian: tab, isi: draf() }, { sesudah: [['admin.landing.data', {}]] }).then(function (r) { UI.toast(r.pesan, 'ok'); ctx.muatUlang(); }, function (err) { b.classList.remove('memuat'); UI.galat(err); });
      } else UI.yakin('Kembalikan bagian ini ke isi bawaan?', 'Isian bagian "' + (STUDIO_TAB.filter(function (t) { return t[0] === tab; })[0] || [0, tab])[1] + '" diganti isi bawaan aplikasi.', 'Kembalikan bawaan').then(function (ya) {
        if (ya) T('admin.landing.simpan', { bagian: tab, isi: null }, { sesudah: [['admin.landing.data', {}]] }).then(function (r) { UI.toast(r.pesan, 'ok'); ctx.muatUlang(); }, UI.galat);
      });
    });
    ctx.el.querySelector('.st-pratinjau-alat').addEventListener('click', function (e) { var a = e.target.closest('[data-mode]'); if (!a) return; e.preventDefault(); ctx.st.mode = mode = a.getAttribute('data-mode'); layar.className = 'st-layar ' + mode; a.parentNode.querySelectorAll('a').forEach(function (x) { x.classList.toggle('aktif', x === a); }); skala(); });
    if (tab === 'testimoni') ctx.el.querySelector('.st-testi-kepala').parentNode.addEventListener('click', function (e) {
      var b = e.target.closest('[data-st]'); if (!b) return;
      var a = b.getAttribute('data-st'), kartu = b.closest('[data-id]'), id = kartu && kartu.getAttribute('data-id'), t = d.testimoni.filter(function (x) { return x.id === id; })[0];
      var kirim = function (p, pesanYakin) { b.classList.add('memuat'); return T('admin.testimoni.simpan', p, { sesudah: [['admin.landing.data', {}]] }).then(function (r) { UI.toast(r.pesan, 'ok'); ctx.muatUlang(); }, function (err) { b.classList.remove('memuat'); UI.galat(err); }); };
      if (a === 'testi-status') kirim({ id: id, hanya_status: true, status: b.getAttribute('data-status') });
      if (a === 'testi-naik') { var urut = tampil.map(function (x) { return x.id; }), i = urut.indexOf(id); if (i > 0) { urut.splice(i, 1); urut.splice(i - 1, 0, id); b.classList.add('memuat'); T('admin.testimoni.simpan', { urutan_ids: urut }, { sesudah: [['admin.landing.data', {}]] }).then(function () { ctx.muatUlang(); }, function (er) { b.classList.remove('memuat'); UI.galat(er); }); } }
      if (a === 'testi-hapus') UI.yakin('Hapus testimoni dari ' + (t ? t.nama : '') + '?', 'Testimoni ini dihapus permanen dan hilang dari halaman promosi.', 'Hapus', 'bahaya').then(function (ya) { if (ya) T('admin.testimoni.hapus', { id: id }, { sesudah: [['admin.landing.data', {}]] }).then(function (r) { UI.toast(r.pesan, 'ok'); ctx.muatUlang(); }, UI.galat); });
      if (a === 'testi-tambah' || a === 'testi-ubah') bukaFormTesti(ctx, t || null);
    });
    ctx.aksi({ salin: function () { var u = location.href.split('#')[0].replace(/index\.html$/, '') + '#/promo'; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { UI.toast('Tautan disalin: ' + u, 'ok'); }, function () { UI.modal({ judul: 'Tautan halaman promosi', isi: '<input class="input" value="' + esc(u) + '" readonly onfocus="this.select()">' }); }); } });
    ctx.nanti(pratinjau);
  });
} });
function bukaFormTesti(ctx, t) {
  var baru = !t; t = t || { rating: 5, status: 'tampil' };
  var isi = '<form class="form" id="f-testi">' + UI.isian('nama', 'Nama yang ditampilkan', { nilai: t.nama || '' }) + UI.isian('peran', 'Keterangan (opsional)', { nilai: t.peran || '', ph: 'mis. Siswa N5 · Calon pekerja kaigo' }) + UI.isian('kota', 'Kota (opsional)', { nilai: t.kota || '' }) +
    UI.isian('rating', 'Rating', { nilai: String(t.rating || 5), pilihan: [['5', '★★★★★ (5)'], ['4', '★★★★ (4)'], ['3', '★★★ (3)'], ['2', '★★ (2)'], ['1', '★ (1)']] }) +
    UI.isian('isi', 'Isi testimoni', { tipe: 'textarea', baris: 4, nilai: t.isi || '', bantu: 'Tulis sesuai ucapan asli orangnya. Jangan mengarang testimoni.' }) +
    '<div class="st-bidang st-gbr"><label class="st-lbl">Foto (opsional)</label><input type="text" name="foto" value="' + esc(t.foto_asli || '') + '" placeholder="Unggah, atau tempel tautan"><div class="baris" style="gap:8px;margin-top:6px"><label class="tombol kecil" data-st-unggah>' + ik('unggah') + 'Unggah foto<input type="file" accept="image/png,image/jpeg,image/webp" hidden></label></div></div>' +
    UI.isian('status', 'Status', { nilai: t.status === 'menunggu' ? 'tampil' : t.status, pilihan: [['tampil', 'Tampil di halaman promosi'], ['sembunyi', 'Disembunyikan']] }) +
    (baru ? '<label class="st-cek"><input type="checkbox" name="izin" value="1"><span>Orang ini sudah mengizinkan testimoni dan namanya ditampilkan di halaman promosi.</span></label><small class="galat-isian" data-galat="izin"></small>' : '') + '</form>';
  var simpan = function (el, b) {
    var f = el.querySelector('#f-testi'), v = UI.form(f); b.classList.add('memuat');
    T('admin.testimoni.simpan', { id: baru ? '' : t.id, nama: v.nama, peran: v.peran, kota: v.kota, rating: +v.rating, isi: v.isi, foto: v.foto, status: v.status, izin: !!(f.izin && f.izin.checked) }, { sesudah: [['admin.landing.data', {}]] })
      .then(function (r) { UI.toast(r.pesan, 'ok'); modal.tutup(); ctx.muatUlang(); }, function (err) { b.classList.remove('memuat'); galatForm(f, err); });
    return false;                                                            /* modal ditutup sendiri setelah berhasil */
  };
  var modal = UI.modal({ judul: baru ? 'Tambah testimoni' : 'Ubah testimoni', isi: isi, tombol: [{ label: 'Batal', kelas: 'hantu' }, { label: 'Simpan', kelas: 'hitam', aksi: simpan }], siap: function (el, tutup) {
    var f = el.querySelector('#f-testi');
    f.addEventListener('change', function (e) {
      var lb = e.target.closest && e.target.closest('[data-st-unggah]'); if (!lb || !e.target.files || !e.target.files[0]) return;
      lb.classList.add('memuat');
      UI.bacaBerkas(e.target.files[0], 600).then(function (b) { return T('admin.gambar.unggah', { awalan: 'landing', berkas: { nama: 'testi_' + b.nama, mime: b.mime, data: b.data } }).then(function (r) { var v = /^DEMO-/.test(r.id) ? r.id : (r.tautan || r.id); ctx.st.lokal[v] = b.pratinjau; f.foto.value = v; UI.toast('Foto terunggah.', 'ok'); }); })
        .then(function () { lb.classList.remove('memuat'); }, function (err) { lb.classList.remove('memuat'); UI.galat(err); });
    });
  } });
}

/* =====================================================================
 * Testimoni dari siswa (#/testimoni) — satu per akun, tampil setelah disetujui admin
 * ===================================================================== */
function galatForm(f, err) {
  f.querySelectorAll('.galat-isian').forEach(function (g) { g.textContent = ''; });
  var fl = (err && err.fields) || {};
  Object.keys(fl).forEach(function (k) { var g = f.querySelector('[data-galat="' + k + '"]'); if (g) g.textContent = fl[k]; });
  UI.tampilGalat(f, err);
}
function testiDitutup() { try { return !!localStorage.getItem('testi_' + Sesi.uid); } catch (e) { return false; } }
function kartuAjakTesti() {
  return '<div class="kartu datar baris kartu-testi" style="margin-bottom:20px;gap:12px;flex-wrap:wrap"><span class="ik-testi">' + ik('bintang') + '</span><div style="flex:1;min-width:200px"><b>Ceritakan pengalamanmu belajar di Nalar</b><p class="redup kecil" style="margin-top:2px">Testimonimu membantu calon siswa lain yang sedang ragu memulai.</p></div>' +
    '<a class="tombol kecil hitam" href="#/testimoni">Tulis testimoni</a><button type="button" class="tombol kecil hantu" data-aksi="tutup-testi">Nanti</button></div>';
}
Router.daftar('testimoni', { judul: 'Testimoni', peran: ['siswa'], muat: function () { return [['testimoni.saya', {}]]; }, render: function (ctx) {
  return Q('testimoni.saya', {}).then(function (d) {
    if (ctx.basi()) return;
    var t = d.testimoni || {}, me = Sesi.me || {}, depan = String(me.nama || '').trim().split(/\s+/)[0], rating = t.rating || 0;
    var status = t.status ? '<div class="kartu ' + (t.status === 'tampil' ? 'mint' : t.status === 'menunggu' ? 'lilac' : '') + '" style="margin-bottom:16px;padding:14px 16px">' + ik(t.status === 'tampil' ? 'cek-bulat' : 'jam', 'ik-kecil') + ' ' +
      ({ tampil: '<b>Testimonimu sudah tampil</b> di halaman promosi. Terima kasih!', menunggu: '<b>Menunggu persetujuan admin.</b> Kamu masih bisa mengubahnya.', sembunyi: '<b>Testimonimu sedang tidak ditampilkan.</b> Kamu bisa mengubah dan mengirim ulang.' })[t.status] + '</div>' : '';
    ctx.el.innerHTML = '<div class="judul-hal"><div><h1>Testimoni</h1><p class="redup" style="margin-top:4px;font-size:15px">Ceritakan pengalamanmu belajar di Nalar. Testimoni tampil di halaman promosi setelah disetujui admin.</p></div></div>' +
      '<div class="grid g2" style="align-items:start"><form class="kartu form" id="f-testi-siswa">' + status + (d.siap === false ? '<p class="redup">Fitur testimoni belum disiapkan admin.</p>' : '') +
      '<div class="st-bidang"><span class="st-lbl">Seberapa puas kamu?</span><div class="pilih-bintang" role="radiogroup" aria-label="Rating">' + [5, 4, 3, 2, 1].map(function (n) { return '<label><input type="radio" name="rating" value="' + n + '"' + (n === rating ? ' checked' : '') + '><span aria-hidden="true">★</span><b class="sr">' + n + ' bintang</b></label>'; }).join('') + '</div><small class="galat-isian" data-galat="rating"></small></div>' +
      UI.isian('isi', 'Ceritamu', { tipe: 'textarea', baris: 5, nilai: t.isi || '', bantu: 'Misalnya: kondisi sebelum belajar, apa yang paling membantu, dan hasilnya sekarang. 20–400 karakter.', atr: ' maxlength="400"' }) +
      '<div class="st-bidang"><span class="st-lbl">Nama yang ditampilkan</span><label class="st-cek"><input type="radio" name="tampil_nama" value="lengkap"' + (t.tampil_nama !== 'depan' ? ' checked' : '') + '><span>' + esc(me.nama || 'Nama lengkap') + '</span></label><label class="st-cek"><input type="radio" name="tampil_nama" value="depan"' + (t.tampil_nama === 'depan' ? ' checked' : '') + '><span>' + esc(depan || 'Nama depan') + ' saja</span></label></div>' +
      UI.isian('kota', 'Kota (opsional)', { nilai: t.kota || '' }) +
      '<label class="st-cek"><input type="checkbox" name="izin" value="1"' + (t.status ? ' checked' : '') + '><span>Saya mengizinkan testimoni ini ditampilkan di halaman promosi Nalar beserta nama yang saya pilih.</span></label><small class="galat-isian" data-galat="izin"></small>' +
      '<button class="tombol hitam" type="submit"' + (d.siap === false ? ' disabled' : '') + '>' + ik('kirim') + (t.status ? 'Kirim ulang' : 'Kirim testimoni') + '</button></form>' +
      '<div class="kartu lilac tumpuk" style="gap:8px"><b>' + ik('info', 'ik-kecil') + ' Yang ditampilkan</b><p class="kecil" style="color:var(--ink2)">Nama sesuai pilihanmu, kota (bila diisi), rating, dan isi testimoni. Email dan nomor WhatsApp tidak pernah ditampilkan.</p><p class="kecil" style="color:var(--ink2)">Setiap kali diubah, testimoni menunggu persetujuan admin lagi.</p></div></div>';
    var f = ctx.el.querySelector('#f-testi-siswa');
    f.onsubmit = function (e) {
      e.preventDefault(); var v = UI.form(f), b = f.querySelector('button[type=submit]'); b.classList.add('memuat');
      T('testimoni.kirim', { rating: +(v.rating || 0), isi: v.isi, tampil_nama: v.tampil_nama, kota: v.kota, izin: !!f.izin.checked }, { sesudah: [['testimoni.saya', {}]] }).then(function (r) {
        try { localStorage.setItem('testi_' + Sesi.uid, String(Date.now())); } catch (x) { }
        UI.toast(r.pesan, 'ok'); ctx.muatUlang();
      }, function (err) { b.classList.remove('memuat'); galatForm(f, err); });
    };
  });
} });
