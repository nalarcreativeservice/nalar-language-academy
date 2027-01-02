/* =====================================================================
 * hal-siswa.js — halaman siswa: onboarding, placement, dashboard, jalur,
 * bab + AI Sensei, pengerjaan soal & ujian, hasil, latihan per bagian,
 * AI Sensei, jadwal, laporan, tagihan, kwitansi, profil.
 * ===================================================================== */
var WARNA_KARTU = ['peach', 'lavender', 'pink', 'biru', 'mint'];
var IKON_K = { hiragana: 'pena', katakana: 'pena', kotoba: 'buku', bunpou: 'buku', kanji: 'pena', choukai: 'headphones', dokkai: 'dok', situasi: 'toko' };
var LABEL_K = { hiragana: 'Hiragana', katakana: 'Katakana', kotoba: 'Kotoba', bunpou: 'Bunpou', kanji: 'Kanji', dokkai: 'Dokkai', choukai: 'Choukai', situasi: 'Situasi', campur: 'Campuran' };
var TARGET_L = { JFT: 'JFT-Basic', N5: 'JLPT N5', N4: 'JLPT N4', N3: 'JLPT N3', UMUM: 'Belajar umum' };
function perbaruiCincin(p) { HST._harian = p; var a = document.getElementById('tb-avatar'); if (a && Sesi.me) a.innerHTML = UI.avatar(Sesi.me.nama, p); }

/* ---------- Onboarding: pilih tujuan & tanggal ujian */
Router.daftar('onboarding', { judul: 'Pilih tujuan', peran: ['siswa'], polos: true, render: function (ctx) {
  var st = ctx.st; st.target = st.target || 'N5';
  var T5 = [['JFT', 'JFT-Basic', 'Tes berbasis komputer untuk hidup & bekerja di Jepang', 'biru', 'hp'], ['N5', 'JLPT N5', 'Dasar: hiragana, katakana, dan ungkapan sehari-hari', 'peach', 'sparkle'], ['N4', 'JLPT N4', 'Dasar lanjut: tata bahasa inti dan percakapan harian', 'lavender', 'buku'], ['N3', 'JLPT N3', 'Menengah: membaca artikel dan ucapan alami', 'lilac', 'target'], ['SSW', 'SSW (Tokutei Ginou)', 'Latihan ujian keterampilan kerja per bidang. Segera hadir.', 'peach', 'kerja', 'segera'], ['UMUM', 'Belajar umum', 'Tempo fleksibel untuk wisata, budaya, anime, dan rasa ingin tahu', 'mint', 'sparkle']];
  var perluWa = !!(Sesi.me && !Sesi.me.no_wa);
  function gambar() {
    ctx.el.innerHTML = '<div class="aplikasi"><div class="tengah-kanvas"><div class="baris rata" style="border-bottom:1px solid var(--garis);padding-bottom:24px;gap:18px"><div class="baris"><div class="logo-n"><img src="./img/maskot.png" alt=""></div><div><h3>Nalar Language Academy</h3><div class="redup kecil">Jalur belajar bahasa Jepang · JFT-Basic, JLPT dan SSW</div></div></div>' +
      '<div class="langkah"><span class="l aktif"><b>1</b>Pilih tujuan</span><hr><span class="l"><b>2</b>Tanggal ujian</span><hr><span class="l"><b>3</b>Placement test</span></div></div>' +
      '<div class="baris rata" style="margin:30px 0 24px;align-items:flex-start;gap:20px"><div><h1 style="font-size:40px">Pilih tujuanmu</h1><p class="redup" style="font-size:17px;margin-top:8px">Pilih target bahasa Jepang agar Sensei menyesuaikan pelajaran harianmu.</p></div>' +
      '<div class="tip-sensei"><div class="ava">' + UI.maskot(120) + '</div><div><b style="color:#9A4B0B;font-size:13px">Tips Sensei</b><p style="font-size:14.5px">Belum yakin? Pilih saja satu tujuan. Level bisa diganti setelah placement test.</p></div></div></div>' +
      '<div class="tujuan-grid">' + T5.map(function (t) { return '<button class="tujuan kartu ' + t[3] + (t[5] ? ' segera' : '') + (st.target === t[0] ? ' pilih' : '') + '" data-aksi="pilih" data-t="' + t[0] + '"' + (t[5] ? ' aria-disabled="true"' : '') + ' style="border-radius:4px"><span class="ik">' + ik(t[4]) + '</span>' + (t[5] ? '<span class="chip-segera">Segera hadir</span>' : '<span class="radio">' + (st.target === t[0] ? ik('cek') : '') + '</span>') + '<h3>' + t[1] + '</h3><p>' + t[2] + '</p></button>'; }).join('') + '</div>' +
      (perluWa ? '<div class="kartu peach baris" style="margin-top:18px;gap:14px;flex-wrap:wrap"><div style="flex:1;min-width:220px"><b>Nomor WhatsApp <span class="redup" style="font-weight:500">(opsional)</span></b><p class="redup kecil">Untuk info kelas dan bantuan CS. Boleh dilewati dan diisi nanti di Profil.</p></div><div class="isian" style="min-width:240px;margin:0"><input id="no-wa" type="tel" inputmode="tel" placeholder="0812xxxxxxx" value="' + esc(st.wa || '') + '" aria-label="Nomor WhatsApp"></div></div>' : '') +
      '<div class="bilah-bawah"><span class="chip" style="background:var(--lavender);border:0">Langkah 2</span><b style="font-size:17px">Tanggal ujian</b><input type="date" id="tgl" min="' + UI.hariIni() + '" value="' + esc(st.tgl || '') + '" ' + (st.tanpa ? 'disabled' : '') + ' style="height:48px;border-radius:999px;border:1px solid var(--garis2);padding:0 18px;font:inherit">' +
      '<label class="baris" style="gap:10px"><span class="saklar"><input type="checkbox" id="tanpa" ' + (st.tanpa ? 'checked' : '') + '><span></span></span>Belum ada tanggal ujian</label>' +
      '<span class="chip" style="background:var(--lavender);border:0;color:var(--a-ungu2);height:36px">' + ik('jam') + 'Target harian: <select id="menit" style="border:0;background:transparent;font:inherit;color:inherit;font-weight:700">' + [15, 25, 40, 60].map(function (m) { return '<option value="' + m + '"' + ((st.menit || 25) == m ? ' selected' : '') + '>' + m + ' menit/hari</option>'; }).join('') + '</select></span>' +
      '<button class="tombol hitam besar" style="margin-left:auto" data-aksi="lanjut">Lanjut ' + ik('panah-kanan') + '</button></div></div></div>';
    ctx.el.querySelector('#tanpa').onchange = function (e) { st.tanpa = e.target.checked; gambar(); };
    ctx.el.querySelector('#tgl').onchange = function (e) { st.tgl = e.target.value; };
    ctx.el.querySelector('#menit').onchange = function (e) { st.menit = e.target.value; };
    var wa = ctx.el.querySelector('#no-wa'); if (wa) wa.oninput = function (e) { st.wa = e.target.value; };
  }
  ctx.aksi({
    pilih: function (b) { if (b.classList.contains('segera')) { UI.toast('SSW segera hadir. Pilih tujuan lain dulu, nanti bisa diganti.', 'info'); return; } st.target = b.getAttribute('data-t'); gambar(); },
    lanjut: function (b) {
      if (!st.tanpa && !st.tgl && st.target !== 'UMUM') { UI.toast('Isi tanggal ujian atau aktifkan "Belum ada tanggal ujian".', 'galat'); return; }
      b.classList.add('memuat');
      var pl = { target: st.target, tgl_ujian: st.tgl || '', tanpa_tgl: !!st.tanpa || !st.tgl, menit_harian: st.menit || 25 }; if (perluWa && String(st.wa || '').trim()) pl.no_wa = st.wa;
      T('siswa.onboarding', pl, { sesudah: [['auth.boot', {}]], lengkap: true }).then(function (r) {
        if (r.sesudah && r.sesudah[0].ok) { Sesi.terapkanBoot(r.sesudah[0].data); Sesi.me = r.sesudah[0].data.me; try { localStorage.setItem('nalar_me', JSON.stringify(Sesi.me)); } catch (x) { } }
        /* v1.9.7: tujuan → placement test → halaman hasil → Kana Studio / Dashboard. Tur menunggu sampai Dashboard pertama kali dibuka */
        if (window.Tur && !r.data.placement) Tur.tandai();
        location.hash = r.data.placement ? '#/beranda' : '#/placement';
      }, function (e) { b.classList.remove('memuat'); UI.galat(e); });
    }
  });
  gambar();
} });

/* ---------- Placement test: satu soal per layar; "Saya belum tahu"; berhenti per kompetensi; ulang setelah jeda */
function sisaJamTeks(u) { return u.sisa_jam > 1 ? u.sisa_jam + ' jam' : (u.sisa_menit || 1) + ' menit'; }
Router.daftar('placement', { judul: 'Placement test', peran: ['siswa'], polos: true, tanpaSegar: true, render: function (ctx) {
  var st = ctx.st;
  function bingkai(isi) { return '<div class="aplikasi"><div class="tengah-kanvas" style="max-width:980px">' + isi + '</div></div>'; }
  function intro(info) {
    var ul = info.ulang || { bisa: true }, sudah = info.sudah, akhir = info.riwayat && info.riwayat[0];
    ctx.el.innerHTML = bingkai('<div class="baris rata"><div class="baris"><div class="logo-n"><img src="./img/maskot.png" alt=""></div><h3>Placement test</h3></div>' + (perluTanya(info) ? '<button type="button" class="tombol hantu" data-aksi="tanya">Kembali</button>' : '<a class="tombol hantu" href="#/beranda">Kembali</a>') + '</div>' +
      '<div class="grid g2" style="margin-top:28px;align-items:center"><div><h1 style="font-size:38px">' + (sudah ? 'Ulangi placement test' : 'Cari tahu level awalmu') + '</h1><p class="redup" style="font-size:16px;margin:12px 0 22px">' + (info.kana && !info.kana.ready ? 'Tes dimulai dengan <b>cek hiragana &amp; katakana</b> (Gerbang 1–3, ±5 soal per gerbang), lalu N5, N4, dan N3.' : 'Tes dimulai dari N5, lalu naik ke N4 dan N3.') + ' Tes berhenti otomatis saat akurasi di bawah ambang. Hasilnya berupa rekomendasi kelas, bukan sertifikat JLPT/JFT.</p>' +
      '<div class="tumpuk" style="gap:10px"><div class="rekom">' + ik('jam') + '<span>±10 soal per level · 5–15 menit</span></div><div class="rekom">' + ik('info') + '<span>Tidak tahu jawabannya? Tekan <b>Saya belum tahu</b> — tidak mengurangi nilai, dan topiknya dimasukkan ke jalur belajarmu dari dasar. ' + (info.berhenti_setelah || 3) + '× berturut-turut di satu kompetensi menghentikan kenaikan kompetensi itu.</span></div><div class="rekom">' + ik('target') + '<span>Bab yang sudah dikuasai dilewati otomatis.</span></div><div class="rekom">' + ik('mata-coret') + '<span>Kerjakan sendiri tanpa kamus agar jalurmu tepat.</span></div></div>' +
      (akhir ? '<div class="kartu lilac" style="margin-top:18px;padding:14px 16px"><b>Hasil terakhir: ' + esc(akhir.level) + '</b> · ' + esc(String(akhir.t).slice(0, 16)) + '<div class="redup kecil">Nilai ' + akhir.nilai + '% · ' + akhir.salah + ' salah · ' + akhir.tidak_tahu + ' belum tahu · ' + info.riwayat.length + ' percobaan</div></div>' : '') +
      (info.kana ? (info.kana.ready ? '<div class="kartu mint" style="margin-top:16px;padding:14px 16px">' + ik('cek', 'ik-kecil') + ' <b>Kana Ready</b> — cek hiragana &amp; katakana dilewati.</div>'
        : '<div class="kartu peach" style="margin-top:16px;padding:14px 16px"><b>' + ik('info', 'ik-kecil') + ' Bagian 1: cek huruf</b><p class="redup kecil" style="margin-top:4px">' + (info.kana.bisa_nol ? 'Gerbang yang belum lulus dilanjutkan di Kana Studio. Bab 1 terbuka setelah Gerbang 1 hiragana, bab berikutnya setelah semua gerbang lulus.' : 'Bila ada gerbang yang belum lulus, kamu diarahkan ke Kana Studio dulu. Alur belajar N5 terbuka setelah semua gerbang hiragana &amp; katakana lulus.') + '</p></div>') : '') +
      (ul.bisa ? '<button class="tombol hitam besar" style="margin-top:24px" data-aksi="mulai">' + (sudah ? 'Ulangi placement' : 'Mulai placement test') + ' ' + ik('panah-kanan') + '</button>'
        : '<button class="tombol besar" style="margin-top:24px" disabled>' + ik('jam') + 'Ulangi placement</button><p class="redup kecil" style="margin-top:8px">Bisa diulang lagi dalam ' + sisaJamTeks(ul) + ' (jeda ' + ul.jeda_jam + ' jam antarpercobaan).</p>') +
      '</div><div style="border-radius:24px;overflow:hidden">' + UI.maskot() + '</div></div>');
  }
  function perluTanya(i) { return !!(i.kana && i.kana.bisa_nol && !i.kana.ready && !i.sudah && !i.nol); }
  /* v1.10.0: siswa baru ditanya dulu. "Belum" → langsung kartu あ tanpa tes; "Sudah" → placement seperti biasa */
  function tanya() {
    ctx.el.innerHTML = bingkai('<div class="baris rata"><div class="baris"><div class="logo-n"><img src="./img/maskot.png" alt=""></div><h3>Langkah pertama</h3></div></div>' +
      '<div class="pn-tanya"><h1>Sudah bisa baca hiragana?</h1><p class="redup">Hiragana adalah huruf dasar bahasa Jepang, seperti <span class="jp">あ い う え お</span>.</p><div class="pn-pilih">' +
      '<button type="button" class="pn-kartu mulai" data-aksi="nol"><span class="pn-huruf jp">あ</span><b>Belum, mulai dari nol</b><span>Langsung belajar huruf pertama. Tanpa tes.</span></button>' +
      '<button type="button" class="pn-kartu" data-aksi="bisa"><span class="pn-huruf">' + ik('target') + '</span><b>Sudah, cek levelku</b><span>Placement test, 5 sampai 15 menit.</span></button></div>' +
      '<p class="redup kecil">Masih ragu? Pilih yang pertama. Placement test bisa dikerjakan kapan saja.</p></div>');
  }
  /* urutan tampil: soal kompetensi yang sudah berhenti (N× belum tahu berturut-turut) dilewati */
  function hitung() {
    var b = st.blok, bt = {}, stop = {}, batas = b.berhenti_setelah || 3, urut = [];
    Object.keys(b.beruntun || {}).forEach(function (k) { bt[k] = b.beruntun[k]; });
    (b.berhenti || []).forEach(function (x) { stop[x.k] = 1; });
    b.soal.forEach(function (q, i) {
      if (stop[q.k]) return;
      urut.push(i);
      var j = st.jaw[q.id]; if (j === undefined) return;
      if (j === TT) { bt[q.k] = (bt[q.k] || 0) + 1; if (bt[q.k] >= batas) stop[q.k] = 1; } else bt[q.k] = 0;
    });
    return { urut: urut, stop: stop };
  }
  function soal() {
    var b = st.blok, h = hitung(), pos = h.urut.indexOf(st.i); if (pos < 0) { st.i = h.urut[h.urut.length - 1]; pos = h.urut.length - 1; }
    var q = b.soal[st.i], dipilih = st.jaw[q.id], tot = h.urut.length, akhir = pos === tot - 1;
    ctx.el.innerHTML = bingkai('<div class="baris rata"><div><div class="redup kecil">Langkah ' + b.langkah + ' dari ' + b.total_langkah + ' · Level ' + b.level + '</div><h2>Soal ' + (pos + 1) + ' dari ' + tot + '</h2></div><span class="lencana ungu polos">' + esc(LABEL_K[q.k] || q.k) + '</span></div>' +
      '<div class="bilah" style="margin:16px 0 6px"><i style="width:' + Math.round(pos / tot * 100) + '%"></i></div>' +
      blokSoal(q, dipilih, false, '', { tidakTahu: true }) + '<div class="baris rata" style="margin-top:22px"><button class="tombol hantu" data-aksi="mundur" ' + (pos ? '' : 'disabled') + '>' + ik('panah-kiri') + 'Sebelumnya</button><button class="tombol hitam besar" data-aksi="maju" ' + (dipilih === undefined ? 'disabled' : '') + '>' + (akhir ? 'Kirim jawaban level ini' : 'Berikutnya') + ' ' + ik('panah-kanan') + '</button></div>');
    st.putar = st.putar || {}; st.putar[q.id] = st.putar[q.id] || {};
    pasangAudio(ctx.el, q, { batas: batasPutar(), state: st.putar[q.id] });
  }
  function hasil(r) {
    var baru = !!window.Tur && Tur.menunggu();   /* siswa baru: Dashboard (dengan tur) jadi tujuan utama */
    ctx.el.innerHTML = bingkai('<div class="tengah"><div style="max-width:300px;margin:0 auto;border-radius:24px;overflow:hidden">' + UI.maskot() + '</div><p class="redup" style="margin-top:18px">Rekomendasi level awal</p><div class="angka-besar" style="font-size:64px">' + esc(r.level_awal) + '</div><p class="redup">Mulai dari: <b>' + esc(r.bab_awal || '-') + '</b> · ' + r.dilewati + ' bab dilewati' + (r.dari_dasar ? ' · ' + r.dari_dasar + ' bab dipelajari dari dasar' : '') + ' · target ' + r.target_harian + ' unit/hari</p></div>' +
      '<div class="grid g3" style="margin-top:22px"><div class="stat"><div class="lbl">Benar</div><div class="nil">' + r.benar + '</div></div><div class="stat"><div class="lbl">Salah</div><div class="nil">' + r.salah + '</div></div><div class="stat"><div class="lbl">Belum tahu</div><div class="nil">' + r.tidak_tahu + '</div></div></div>' +
      (r.berhenti && r.berhenti.length ? '<div class="kartu peach" style="margin-top:16px"><b>' + ik('info', 'ik-kecil') + ' Dipelajari dari dasar</b><p class="redup kecil" style="margin-top:4px">' + r.berhenti.map(function (x) { return esc(x.label) + ' (mulai ' + esc(x.level) + ')'; }).join(', ') + ' — kamu memilih "Saya belum tahu" beberapa kali berturut-turut, jadi topik ini masuk jalur belajarmu sebagai unit dari dasar, bukan sebagai remedial kesalahan.</p></div>' : '') +
      '<div class="grid g2" style="margin-top:16px"><div class="kartu lilac"><h3 style="margin-bottom:12px">Akurasi per level</h3>' + UI.hbar(r.per_level.map(function (x) { return { label: x.level + ' (' + x.benar + '/' + x.total + (x.tidak_tahu ? ', ' + x.tidak_tahu + ' belum tahu' : '') + ')', nilai: x.persen }; }), r.ambang) + '</div>' +
      '<div class="kartu lilac"><h3 style="margin-bottom:12px">Profil kemampuan awal</h3>' + UI.hbar(r.profil.map(function (x) { return { label: x.label + (x.tidak_tahu ? ' · ' + x.tidak_tahu + ' belum tahu' : ''), nilai: x.persen }; }), 80) + '</div></div>' +
      '<p class="redup kecil tengah" style="margin-top:16px">Ini rekomendasi kelas dari aplikasi, bukan sertifikat atau skor resmi JLPT/JFT-Basic.' + (r.ulang && r.ulang.jeda_jam ? ' Placement bisa diulang setelah ' + r.ulang.jeda_jam + ' jam.' : '') + '</p><div class="baris" style="justify-content:center;margin-top:18px;gap:10px;flex-wrap:wrap">' + (Sesi.terkunci() || baru ? '<a class="tombol hitam besar" href="#/beranda">Ke dashboard ' + ik('panah-kanan') + '</a>' : '') + (Sesi.terkunci() ? '' : '<a class="tombol besar' + (baru ? '' : ' hitam') + '" href="#/jalur">Lihat jalur belajarku' + (baru ? '' : ' ' + ik('panah-kanan')) + '</a>') + '</div>');
  }
  function lanjutDari(i) { var h = hitung(), pos = h.urut.indexOf(i); return pos >= 0 && pos < h.urut.length - 1 ? h.urut[pos + 1] : -1; }
  function kirimBlok(b) {
    if (b) b.classList.add('memuat');
    T('placement.jawab', { state: st.blok.state, jawaban: st.jaw }, { sesudah: [['auth.boot', {}]], lengkap: true }).then(function (r) {
      if (r.data.selesai) { if (r.sesudah && r.sesudah[0].ok) Sesi.terapkanBoot(r.sesudah[0].data); Data.hapusSemua(); st.blok = null; hasil(r.data); }
      else { st.blok = r.data; st.i = 0; st.jaw = {}; UI.toast('Level sebelumnya ' + r.data.akurasi_sebelumnya + '% — lanjut ke ' + r.data.level, 'ok'); soal(); }
    }, function (e) { if (b) b.classList.remove('memuat'); UI.galat(e); });
  }
  ctx.aksi({
    bisa: function () { intro(st.info); window.scrollTo(0, 0); },
    tanya: function () { tanya(); window.scrollTo(0, 0); },
    nol: function (b) {
      b.classList.add('memuat'); if (window.muatAsetKana) muatAsetKana().catch(function () { });
      T('placement.mulaiNol', {}, { sesudah: [['auth.boot', {}], ['kana.status', {}]], lengkap: true }).then(function (r) {
        if (r.sesudah && r.sesudah[0] && r.sesudah[0].ok) Sesi.terapkanBoot(r.sesudah[0].data);
        location.hash = '#/kana?skrip=hiragana&m=kartu&baris=a';
      }, function (e) { b.classList.remove('memuat'); UI.galat(e); });
    },
    mulai: function (b) { if (st.info && st.info.kana && !st.info.kana.ready && window.muatAsetKana) return mulaiKana(b); mulaiN5(b); },
    'kn-opsi': function (b) { jawabKana(+b.getAttribute('data-i')); },
    'kn-tt': function () { jawabKana(-1); },
    opsi: function (b) { st.jaw[st.blok.soal[st.i].id] = b.getAttribute('data-i'); soal(); },
    tidaktahu: function () {
      var q = st.blok.soal[st.i], sebelum = hitung().stop; st.jaw[q.id] = TT;
      var sesudah = hitung().stop; if (sesudah[q.k] && !sebelum[q.k]) UI.toast('Oke. ' + (LABEL_K[q.k] || q.k) + ' akan dipelajari dari dasar — lanjut ke kompetensi lain.', 'ok');
      var n = lanjutDari(st.i); if (n >= 0) { st.i = n; soal(); } else soal();
    },
    mundur: function () { var h = hitung(), pos = h.urut.indexOf(st.i); st.i = h.urut[Math.max(0, pos - 1)]; soal(); },
    maju: function (b) { var n = lanjutDari(st.i); if (n >= 0) { st.i = n; return soal(); } kirimBlok(b); }
  });
  function mulaiN5(b) { if (b) b.classList.add('memuat'); Q('placement.mulai', {}, { paksa: true }).then(function (r) { st.blok = r; st.i = 0; st.jaw = {}; st.putar = {}; soal(); }, function (e) { if (b) b.classList.remove('memuat'); UI.galat(e); }); }
  /* ---------- v1.6.0 Bagian 1: cek hiragana & katakana (soal gerbang Kana Studio, ±5 per gerbang) */
  function mulaiKana(b) {
    b.classList.add('memuat');
    muatAsetKana().then(function (A) {
      var K = st.info.kana, rencana = (K.urut || []).filter(function (x) { return (K.gerbang[x[0]] || {})[x[1]] !== 'lulus'; });
      if (!rencana.length) return mulaiN5(b);
      st.kn = { A: A, K: K, rencana: rencana, gi: 0, hasil: [], mulai: Date.now() };
      gerbangBaru();
    }, function (e) { b.classList.remove('memuat'); UI.galat(e); });
  }
  function gerbangBaru() {
    var kn = st.kn, g = kn.rencana[kn.gi], A = kn.A, n = kn.K.soal_per_gerbang || 5;
    var stPalsu = { skrip: { hiragana: { baris: {} }, katakana: { baris: {} } } };
    kn.g = { skrip: g[0], k: g[1], soal: buatSoalTes(A, stPalsu, g[0], g[1]).slice(0, n), i: 0, benar: 0, tt: 0, salah: 0, huruf: {}, n: n, ambang: (kn.K.ambang || {})[g[1]] || A.gerbang[g[1]].ambang };
    kn.g.perlu = Math.ceil(kn.g.ambang * n / 100);
    tampilKana();
  }
  function tampilKana() {
    clearInterval(st.knTimer);
    var kn = st.kn, g = kn.g, q = g.soal[g.i], A = kn.A, info = A.gerbang[g.k], detik = g.k === 'G3' ? (info.detik || 12) : 0;
    var label = (g.skrip === 'hiragana' ? 'Hiragana' : 'Katakana') + ' · Gerbang ' + g.k.slice(1);
    ctx.el.innerHTML = bingkai('<div class="baris rata"><div><div class="redup kecil">Bagian 1 · Cek huruf · gerbang ' + (kn.gi + 1) + ' dari ' + kn.rencana.length + '</div><h2>' + esc(label) + '</h2></div><span class="lencana ungu polos">Soal ' + (g.i + 1) + ' dari ' + g.n + '</span></div>' +
      '<div class="bilah" style="margin:16px 0 6px"><i style="width:' + Math.round((kn.gi + g.i / g.n) / kn.rencana.length * 100) + '%"></i></div>' +
      (detik ? '<div class="kn-detik"><i id="kn-detik"></i></div>' : '') +
      '<div class="kartu tengah kn-tanya-tes"><p class="redup kecil">' + (q.jenis === 'r2k' ? 'Pilih huruf untuk bunyi ini' : q.jenis === 'kata' ? 'Baca kata ini (' + detik + ' detik)' : 'Bagaimana bunyi huruf ini?') + '</p>' +
      (q.jenis === 'r2k' ? '<b class="kn-romaji raksasa">' + esc(q.tanya) + '</b>' : '<span class="kn-besar raksasa jp">' + esc(q.tanya) + '</span>') + '</div>' +
      '<div class="opsi-grid">' + q.ops.map(function (o, i) { return '<button class="opsi" data-aksi="kn-opsi" data-i="' + i + '"><span class="huruf">' + (i + 1) + '</span><span' + (q.jenis === 'r2k' ? ' class="jp"' : ' class="latin"') + '>' + esc(o) + '</span></button>'; }).join('') + '</div>' +
      '<div class="baris" style="justify-content:center;margin-top:14px"><button class="tombol belum-tahu" data-aksi="kn-tt">' + ik('info') + 'Saya belum tahu</button></div><div id="kn-sela" style="min-height:40px"></div>');
    if (detik) {
      var t0 = Date.now(), bar = ctx.el.querySelector('#kn-detik');
      st.knTimer = setInterval(function () { if (!bar.isConnected) return clearInterval(st.knTimer); var f = (Date.now() - t0) / 1000 / detik; bar.style.width = Math.max(0, 100 - f * 100) + '%'; if (f >= 1) { clearInterval(st.knTimer); jawabKana(-1); } }, 100);
    }
  }
  function jawabKana(i) {
    clearInterval(st.knTimer);
    var kn = st.kn, g = kn.g, q = g.soal[g.i]; if (!q || q.dijawab) return; q.dijawab = true;
    var tt = i < 0, benar = !tt && i === q.kunci;
    ctx.el.querySelectorAll('.opsi').forEach(function (b, j) { b.disabled = true; if (j === q.kunci) b.classList.add('benar'); else if (j === i) b.classList.add('salah'); });
    var bt = ctx.el.querySelector('[data-aksi="kn-tt"]'); if (bt) bt.disabled = true;
    q.huruf.forEach(function (h) { var v = g.huruf[h] || (g.huruf[h] = [0, 0, 0]); v[benar ? 0 : tt ? 2 : 1]++; });
    if (benar) g.benar++; else if (tt) g.tt++; else g.salah++;
    var sela = ctx.el.querySelector('#kn-sela');
    if (sela) sela.innerHTML = benar ? '<p class="kn-umpan ok tengah">' + ik('cek', 'ik-kecil') + ' Benar</p>' : '<p class="kn-umpan galat tengah">' + (q.jenis === 'r2k' ? esc(q.tanya) + ' = <b class="jp">' + esc(q.ops[q.kunci]) + '</b>' : '<b class="jp">' + esc(q.tanya) + '</b> = ' + esc(q.ops[q.kunci])) + '</p>';
    var dijawab = g.i + 1, gagal = (dijawab - g.benar) > (g.n - g.perlu), lulus = g.benar >= g.perlu;
    setTimeout(function () {
      if (!st.kn || st.kn.g !== g) return;
      if (gagal || lulus || dijawab >= g.n) return selesaiGerbang(lulus);
      g.i++; tampilKana();
    }, benar ? 450 : 1100);
  }
  function selesaiGerbang(lulus) {
    var kn = st.kn, g = kn.g;
    kn.hasil.push({ skrip: g.skrip, gerbang: +g.k.slice(1), soal: g.i + 1, benar: g.benar, tidak_tahu: g.tt, huruf: g.huruf });
    if (lulus && kn.gi < kn.rencana.length - 1) { kn.gi++; UI.toast((g.skrip === 'hiragana' ? 'Hiragana' : 'Katakana') + ' Gerbang ' + g.k.slice(1) + ' lulus', 'ok'); return gerbangBaru(); }
    kirimKana();
  }
  function kirimKana() {
    var kn = st.kn;
    ctx.el.innerHTML = bingkai('<div class="tengah" style="padding:60px 0"><div class="logo-n" style="margin:0 auto"><img src="./img/maskot.png" alt=""></div><p class="redup" style="margin-top:14px">Menyimpan hasil cek huruf…</p></div>');
    T('placement.kana', { hasil: kn.hasil }, { sesudah: [['auth.boot', {}]], lengkap: true }).then(function (r) {
      if (r.sesudah && r.sesudah[0] && r.sesudah[0].ok) Sesi.terapkanBoot(r.sesudah[0].data);
      st.info.kana.ready = !!r.data.kana_ready;
      if (r.data.lulus) { st.kn = null; UI.toast('Kana Ready! Lanjut ke soal N5.', 'ok'); return mulaiN5(null); }
      st.kn = null; Data.hapusSemua(); hasilKana(r.data);
    }, function (e) { UI.galat(e); ctx.el.innerHTML = bingkai('<div class="kartu pink"><p>' + esc(e.message) + '</p><button class="tombol" style="margin-top:12px" onclick="location.reload()">Coba lagi</button></div>'); });
  }
  function hasilKana(r) {
    var gagal = (r.gerbang || []).filter(function (x) { return !x.lulus; })[0], skrip = gagal ? gagal.skrip : 'hiragana';
    ctx.el.innerHTML = bingkai('<div class="tengah"><div style="max-width:260px;margin:0 auto;border-radius:24px;overflow:hidden">' + UI.maskot() + '</div><p class="redup" style="margin-top:18px">Langkah pertamamu</p><div class="angka-besar" style="font-size:52px">Kana Studio</div>' +
      '<p class="redup" style="max-width:560px;margin:8px auto 0">' + (r.pembuka ? (r.pembuka.terbuka ? 'Hiragana dasarmu sudah lulus, jadi <b>Bab ' + esc(r.pembuka.nomor) + '</b> sudah bisa dibuka. Lanjutkan gerbang lainnya di Kana Studio sambil belajar. Semuanya perlu lulus sebelum bab berikutnya.' : 'Mulai dari hiragana. Setelah lulus Gerbang 1, <b>Bab ' + esc(r.pembuka.nomor) + '</b> langsung terbuka. Gerbang lainnya dikerjakan sambil belajar.') : 'Kamu perlu lancar membaca hiragana &amp; katakana sebelum masuk alur belajar N5. Selesaikan gerbang yang belum lulus di Kana Studio; setelah semuanya lulus (Kana Ready), jalur N5 terbuka otomatis mulai <b>' + esc(r.bab_awal || 'Bab 1') + '</b>.') + '</p></div>' +
      '<div class="kartu" style="max-width:640px;margin:22px auto 0"><h3 style="margin-bottom:10px">Hasil cek huruf</h3><div class="baris" style="gap:8px;flex-wrap:wrap">' + (r.gerbang || []).map(function (x) { return '<span class="lencana ' + (x.lulus ? 'hijau' : 'merah') + ' polos">' + (x.lulus ? ik('cek', 'ik-kecil') : ik('x', 'ik-kecil')) + (x.skrip === 'hiragana' ? 'Hiragana' : 'Katakana') + ' ' + esc(x.gerbang) + ' · ' + x.skor + '%</span>'; }).join('') + '</div>' +
      (r.lemah && r.lemah.length ? '<p class="redup kecil" style="margin-top:12px">Huruf yang perlu dilatih: <span class="jp" style="font-size:18px">' + r.lemah.map(esc).join(' ') + '</span></p>' : '') + '</div>' +
      '<div class="baris" style="justify-content:center;margin-top:22px;gap:10px;flex-wrap:wrap">' + (r.pembuka && r.pembuka.terbuka ? '<a class="tombol hitam besar" href="#/bab/' + esc(r.pembuka.id) + '">Mulai Bab ' + esc(r.pembuka.nomor) + ' ' + ik('panah-kanan') + '</a>' : '') + '<a class="tombol besar' + (r.pembuka && r.pembuka.terbuka ? '' : ' hitam') + '" href="#/kana?skrip=' + skrip + '">' + ik('pena') + 'Buka Kana Studio</a><a class="tombol besar" href="#/beranda">Ke dashboard</a></div>' +
      '<p class="redup kecil tengah" style="margin-top:14px">Ini rekomendasi kelas dari aplikasi, bukan sertifikat atau skor resmi JLPT/JFT-Basic.</p>');
  }
  if (st.kn && st.kn.g) { tampilKana(); return; }
  if (st.blok) { soal(); return; }
  return Q('placement.info', {}, { paksa: true }).then(function (info) { if (ctx.basi()) return; info.berhenti_setelah = +((Sesi.boot && Sesi.boot.setelan && Sesi.boot.setelan.BERHENTI_TIDAK_TAHU) || 3); st.info = info; if (perluTanya(info)) tanya(); else intro(info); });
} });

/* ---------- Komponen soal bersama */
var TT = '?';   /* jawaban "Saya belum tahu" */
function blokSoal(q, dipilih, umpan, opsiTambahan, ao) {
  var isiKosong = dipilih !== undefined && dipilih !== '' && dipilih !== TT ? q.p[+dipilih] : '';
  var kalimatJp = UI.adaJp(q.q), hanyaSuara = q.f === 'sokuji' && !umpan;   /* 即時応答: tanpa teks/gambar sampai diperiksa */
  /* v1.3.0: petunjuk もんだい berbahasa Jepang (N5 non-JFT: baris bantu bahasa Indonesia kecil) */
  var pt = q.pt ? '<div class="mondai"><span class="mondai-label" lang="ja">もんだい<i aria-hidden="true">·</i>' + UI.jp(q.pt.label) + '</span><p class="mondai-jp" lang="ja">' + UI.jp(q.pt.jp) + '</p>' + (q.pt.id ? '<p class="mondai-id">' + esc(q.pt.id) + '</p>' : '') + '</div>' : '';
  var h = '<div class="soal-kalimat' + (q.f ? ' f-' + esc(q.f) : '') + '"' + (q.lv ? ' data-lv="' + esc(q.lv) + '"' : '') + '>' + pt +
    (q.bacaan ? '<div class="bacaan-kotak" lang="ja"><b class="bacaan-judul">' + UI.jp(q.bacaan.judul) + '</b>' + UI.gambarHtml(q.bacaan.g, 'bacaan-gambar') + (q.bacaan.teks ? '<div class="bacaan-teks">' + UI.jp(q.bacaan.teks) + '</div>' : '') + '</div>' : '') +
    UI.gambarHtml(q.g) +
    (q.audio ? UI.pemutarHtml(q.audio, { lambat: !!(ao && ao.lambat) }) : '') +
    (hanyaSuara ? '<div class="memo-sokuji" lang="ja"><b>－メモ－</b><span>Pertanyaan dan pilihan jawaban hanya ada di audio.</span></div>' : '<div class="q ' + (kalimatJp ? '' : 'latin') + '"' + (kalimatJp ? ' lang="ja"' : '') + '>' + UI.jp(q.q, isiKosong) + '</div>') + (!q.pt && /（|\(\s*\)/.test(q.q) ? '<small>Pilih jawaban yang paling tepat untuk melengkapi kalimat di atas.</small>' : '') + '</div>';
  h += '<div class="opsi-grid">' + q.p.map(function (o, i) {
    var k = '', dis = '';
    if (umpan) { dis = ' disabled'; if (String(i) === String(q.kunci)) k = ' benar'; else if (String(i) === String(dipilih)) k = ' salah'; }
    else if (String(i) === String(dipilih)) k = ' pilih';
    return '<button class="opsi' + k + '" data-aksi="opsi" data-i="' + i + '"' + dis + '><span class="huruf">' + (i + 1) + '</span>' + (hanyaSuara ? '<span class="redup">Pilihan ' + (i + 1) + '</span>' : '<span' + (UI.adaJp(o) ? '' : ' class="latin"') + '>' + UI.jp(o) + '</span>') + '</button>';
  }).join('') + '</div>';
  if (ao && ao.tidakTahu) h += '<div class="baris" style="justify-content:center;margin-top:14px"><button class="tombol belum-tahu' + (dipilih === TT ? ' pilih' : '') + '" data-aksi="tidaktahu"' + (umpan ? ' disabled' : '') + ' aria-pressed="' + (dipilih === TT) + '">' + ik('info') + 'Saya belum tahu</button></div>';
  return h + (opsiTambahan || '');
}
function pasangAudio(el, q, opsi) { if (q && q.audio) UI.pasangPemutar(el, q.audio, opsi); }
function transkripHtml(q) { return q && q.audio && q.audio.transkrip ? '<details class="transkrip" style="margin-top:10px"><summary class="redup" style="cursor:pointer">' + ik('dok', 'ik-kecil') + ' Lihat transkrip audio</summary><div class="kal jp" style="font-size:17px;margin-top:8px">' + UI.jp(q.audio.transkrip) + '</div></details>' : ''; }
function batasPutar() { return Math.max(1, +((Sesi.boot && Sesi.boot.setelan && Sesi.boot.setelan.BATAS_PUTAR_UJIAN) || 1)); }

/* ---------- Dashboard */
Router.daftar('beranda', { judul: 'Dashboard', peran: ['siswa'], muat: function () { return [['dash.data', {}], ['kana.status', {}]]; }, render: function (ctx) {
  var janjiKana = Q('kana.status', {}).catch(function () { return null; });
  return Promise.all([Q('dash.data'), janjiKana]).then(function (rr) {
    var d = rr[0], ks = rr[1]; ctx.st.kana = ks; if (ks) KANA_BANTU = !!ks.bantu_baca_ekstra;
    if (ctx.basi()) return;
    if (!d.onboarding) { location.replace('#/onboarding'); return; }
    if (window.Tur) ctx.nanti(function () { Tur.cek(); });
    if (d.akses && d.akses.status !== 'penuh') { Sesi.setelAkses(d.akses); return berandaTerkunci(ctx, d); }
    perbaruiCincin(d.harian.persen);
    var st = ctx.st; st.lvl = st.lvl || d.level; st.tab = st.tab || 0;
    var tabs = [['Semua', '#9EC2FF'], ['Level', '#F8C896'], ['Kompetensi', '#C9B8FA'], ['Retensi', '#E4E2EF']];
    var kartu = st.tab === 0 ? d.kartu : st.tab === 1 ? [d.kartu[0]] : st.tab === 2 ? d.kartu.filter(function (k, i) { return i === 1 || i === 3; }) : [d.kartu[2]];
    var rencana = d.rencana[st.lvl] || [], a = rencana.slice(0, 2), b = rencana.slice(2);
    var sor = d.sorotan;
    ctx.el.innerHTML = '<div class="judul-hal"><h1>Dashboard</h1>' + (ks && ks.kana_ready ? lencanaKana(ks) : '') + '<div class="kanan-atas"><form class="cari" id="cari-bab" role="search">' + ik('cari') + '<input name="q" placeholder="Cari bab atau materi" aria-label="Cari"></form><a class="bulat lembut" href="#/jalur" aria-label="Saring">' + ik('filter') + '</a></div></div>' +
      (!d.placement ? '<div class="kartu mint baris" data-tur="placement" style="margin-bottom:20px;gap:14px"><div class="logo-bulat" style="background:#fff">' + ik('target') + '</div><div style="flex:1"><b>Placement test belum dikerjakan</b><p class="redup">Kerjakan agar bab yang sudah kamu kuasai dilewati dan soal sesuai kemampuanmu.</p></div><a class="tombol hitam" href="#/placement">Mulai sekarang</a></div>' : '') +
      (ks && ks.wajib && window.kartuKanaWajib ? '<div style="margin-bottom:20px" data-tur="kana">' + kartuKanaWajib(ks) + '</div>' : ks && !ks.kana_ready && (d.level === 'N5' || ks.pernah_tes) ? '<div style="margin-bottom:20px" data-tur="kana">' + kartuKanaStudio(ks, { pra: true }) + '</div>' : ks && ks.kana_ready && window.kartuKanaLulus ? '<div style="margin-bottom:20px">' + kartuKanaLulus(ks) + '</div>' : '') +
      (d.tuntas >= 1 && window.kartuAjakTesti && !testiDitutup() ? kartuAjakTesti() : '') +
      (Sesi.me && !Sesi.me.no_wa && !waDitutup() ? '<div class="kartu datar baris kartu-wa" style="margin-bottom:20px;gap:12px;flex-wrap:wrap"><span class="ik-wa">' + ik('wa') + '</span><div style="flex:1;min-width:200px"><b>Lengkapi nomor WhatsApp</b> <span class="redup kecil">(opsional)</span><p class="redup kecil">Untuk info kelas dan bantuan CS.</p></div><a class="tombol kecil hitam" href="#/profil">Isi di Profil</a><button class="tombol kecil hantu" data-aksi="tutup-wa">Nanti</button></div>' : '') +
      '<div class="dash"><div class="tumpuk">' +
      '<div><div class="tab-folder">' + tabs.map(function (t, i) { return '<button data-aksi="tab" data-i="' + i + '" class="' + (st.tab === i ? 'aktif' : '') + '" style="border-color:' + t[1] + '">' + t[0] + '</button>'; }).join('') + '</div>' +
      '<div class="kartu progres"><div class="kartu-kepala"><span class="ikon-k">' + ik('tren') + '</span><h2>Progres belajar</h2><a class="bulat kecil lembut" href="#/laporan" aria-label="Laporan">' + ik('kanan') + '</a></div>' +
      '<div class="karosel" id="karosel">' + kartu.map(function (k) { return '<div class="sub-pastel ' + k.warna + '" style="background:var(--' + k.warna + ')"><div class="lbl"><span>' + esc(k.judul) + '</span><span class="chip">' + esc(k.label) + '</span></div><div class="besar"><span class="angka-besar">' + k.persen + '%</span>' + UI.garis(k.garis, k.warna === 'peach' ? '#8A5A00' : '#5F3BDC', 80, 28) + '</div><div class="strat">Strategi belajar</div><div class="strat-t">' + esc(k.strategi) + '</div></div>'; }).join('') + '</div>' +
      '<div class="titik-karosel" id="titik">' + kartu.map(function (k, i) { return i % 2 === 0 ? '<i class="' + (i === 0 ? 'aktif' : '') + '"></i>' : ''; }).join('') + '</div></div></div>' +
      '<div><div class="baris rata" style="margin-bottom:14px"><h2>Bab populer</h2><a class="bulat kecil lembut" href="#/jalur" aria-label="Semua bab">' + ik('saring') + '</a></div><div class="grid g3 hp2">' +
      (d.populer.length ? d.populer.map(function (c) { return '<a class="kursus" href="#/bab/' + esc(c.id) + '"><div class="gbr">' + UI.ilustrasi(c.komp) + '</div><h4>' + esc(c.judul.replace(/:.*$/, '')) + '</h4><div class="rating">' + ik('bintang', 'bintang') + (c.rating ? c.rating.toFixed(1) : 'Baru') + ' <span class="redup kecil">· ' + esc(c.level) + '</span></div></a>'; }).join('') : '<p class="redup">Belum ada bab terbuka.</p>') + '</div></div>' +
      '<div class="grid g2"><div class="kartu pencapaian"><div class="baris rata"><h3>Pencapaian</h3>' + ik('piala') + '</div><div class="baris" style="margin-top:14px"><div class="avatar-baris"><span style="background:var(--mint)">🔥</span><span style="background:var(--peach)">📘</span><span style="background:var(--lavender)">🎯</span></div><span class="redup kecil">' + d.pencapaian.streak + ' hari beruntun</span></div></div>' +
      '<div class="kartu"><div class="grid g3 hp3" style="gap:6px;text-align:center"><div><div class="redup kecil">Bab tuntas</div><div class="angka" style="font-size:22px;font-weight:700">' + d.pencapaian.tuntas + '</div></div><div><div class="redup kecil">Soal</div><div class="angka" style="font-size:22px;font-weight:700">' + d.pencapaian.soal + '</div></div><div><div class="redup kecil">Akurasi</div><div class="angka" style="font-size:22px;font-weight:700">' + d.pencapaian.akurasi + '%</div></div></div></div></div></div>' +
      '<div class="kartu rencana tumpuk" style="gap:16px"><div><h2>Rencana belajar pribadimu</h2><span class="chip biru" style="margin-top:8px">Disusun otomatis</span></div>' +
      '<div class="baris">' + ['N5', 'N4', 'N3'].map(function (l) { return '<button class="tombol ' + (st.lvl === l ? 'hitam' : '') + '" style="height:46px;min-width:58px" data-aksi="lvl" data-l="' + l + '">' + l + '</button>'; }).join('') + '</div>' +
      '<div class="minggu kartu lavender"><div class="atas"><span class="chip">Minggu ini</span><b>' + a.length + ' kompetensi</b></div><div class="subjek">' + a.map(function (x) { return '<div class="s"><span class="ik" style="color:' + UI.WARNA_K[x.k] + '">' + ik(IKON_K[x.k] || 'buku') + '</span><b>' + esc(x.label) + '</b><small>' + UI.jamFmt(x.jam) + '</small></div>'; }).join('') + '<a class="s" href="#/jadwal"><span class="ik tambah">' + ik('tambah') + '</span><b>Atur</b><small>&nbsp;</small></a></div></div>' +
      (b.length ? '<div class="minggu kartu pink"><div class="atas"><span class="chip">Minggu ini</span><b>' + rencana.length + ' kompetensi</b></div><div class="subjek">' + b.slice(0, 3).map(function (x) { return '<div class="s"><span class="ik" style="color:' + UI.WARNA_K[x.k] + '">' + ik(IKON_K[x.k] || 'buku') + '</span><b>' + esc(x.label) + '</b><small>' + UI.jamFmt(x.jam) + '</small></div>'; }).join('') + '</div></div>' : '') +
      '<div class="baris rata"><h3>Jadwal hari ini</h3><div class="baris"><a class="bulat kecil mint" href="#/jadwal" aria-label="Atur jadwal">' + ik('tambah') + '</a></div></div><div class="tumpuk" style="gap:10px">' +
      d.jadwal.map(function (j) { return '<a class="jadwal-i" href="' + esc(j.href) + '">' + ik(j.ikon === 'repeat' ? 'ulang' : j.ikon) + '<span>' + esc(j.judul) + '</span><span class="j">' + esc(j.jam) + '</span></a>'; }).join('') + '</div></div>' +
      '<div class="kol-kanan"><div class="panel-craft"><div class="baris rata"><h2>Study Craft</h2><a class="bulat kecil" style="background:#fff;border:0" href="#/jalur" aria-label="Pengaturan jalur">' + ik('filter') + '</a></div>' +
      '<div class="baris" style="justify-content:flex-end"><span class="chip" style="border:0">' + esc(d.level) + '</span></div><div class="maskot">' + UI.maskot() + '</div>' +
      (sor ? '<div><h3>' + esc(sor.judul.replace(/:.*$/, '')) + ' ' + ik('topi') + '</h3></div><div class="baris nowrap" style="align-items:flex-start;gap:12px"><p class="redup" style="font-size:15px;flex:1">' + esc(sor.deskripsi) + '</p><span class="cincin-nilai">' + sor.persen + '%</span></div><a class="tombol hitam" href="#/bab/' + esc(sor.id) + '">Lanjutkan belajar ' + ik('panah-kanan') + '</a>' : '<h3>Semua bab tuntas 🎉</h3>') +
      '<div class="grid g2 hp2" style="gap:12px"><div class="stat" style="background:#fff"><div class="lbl">Jam belajar ' + ik('jam') + '</div><div class="nil">' + d.jam + '</div></div><div class="stat" style="background:#fff"><div class="lbl">Bab tuntas ' + ik('lencana') + '</div><div class="nil">' + d.pelajaran + '</div></div></div>' +
      '<div class="tumpuk" style="gap:8px"><b style="font-size:14px">Rekomendasi AI Sensei hari ini</b>' + (d.rekomendasi.length ? d.rekomendasi : ['Pertahankan ritme belajarmu hari ini!']).map(function (r) { return '<div class="rekom">' + ik('sparkle') + '<span>' + esc(r) + '</span></div>'; }).join('') + '</div></div></div></div>';
    var kar = ctx.el.querySelector('#karosel'), titik = ctx.el.querySelectorAll('#titik i');
    kar.addEventListener('scroll', debounce(function () { var i = Math.round(kar.scrollLeft / (kar.scrollWidth - kar.clientWidth || 1) * (titik.length - 1)); titik.forEach(function (t, j) { t.classList.toggle('aktif', j === i); }); }, 60), { passive: true });
    ctx.el.querySelector('#cari-bab').onsubmit = function (e) { e.preventDefault(); location.hash = '#/jalur?q=' + encodeURIComponent(UI.form(e.target).q); };
    ctx.aksi({ tab: function (b) { st.tab = +b.getAttribute('data-i'); Router.tampilkan({ diam: true, tetapGulir: true }); }, lvl: function (b) { st.lvl = b.getAttribute('data-l'); Router.tampilkan({ diam: true, tetapGulir: true }); },
      'tutup-testi': function (b) { try { localStorage.setItem('testi_' + Sesi.uid, String(Date.now())); } catch (e) { } var k = b.closest('.kartu-testi'); if (k) k.remove(); },
      'tutup-wa': function (b) { try { localStorage.setItem('wa_nanti_' + Sesi.uid, String(Date.now())); } catch (e) { } var k = b.closest('.kartu-wa'); if (k) k.remove(); } });
    /* v1.6.0: bab yang sedang dipelajari diambil lebih dulu saat idle, jadi "Lanjut belajar" langsung terbuka */
    if (d.sorotan && d.sorotan.id && !(ks && ks.wajib && !(ks.pembuka && ks.pembuka.terbuka && ks.pembuka.id === d.sorotan.id))) Data.prefetch([['bab.detail', { id_bab: d.sorotan.id }]]);
  });
} });

/* pengingat WA opsional: disembunyikan 14 hari setelah "Nanti" */
function waDitutup() { try { var t = +localStorage.getItem('wa_nanti_' + Sesi.uid) || 0; return Date.now() - t < 14 * 864e5; } catch (e) { return false; } }
/* Dashboard saat akses terbatas (PRD 5.17): hasil placement + pratinjau jalur terkunci */
function kartuTerkunci(akses) {
  var harga = +((Sesi.boot && Sesi.boot.setelan && Sesi.boot.setelan.HARGA_LIFETIME) || 75000);
  return '<div class="kartu kunci-banner"><div class="logo-bulat">' + ik('gembok') + '</div><div class="kunci-teks"><h3>' + esc(PESAN_KUNCI) + '</h3><p class="redup">Akses lifetime ' + esc(UI.rp(harga)) + ' sekali bayar: 1 kode untuk 1 akun, berlaku selamanya. ' + esc(teksGratis()) + '</p></div><a class="tombol hitam" href="#/akses">' + ik('gembok') + 'Masukkan kode</a></div>';
}
/* v1.9.0: yang bisa dicoba tanpa aktivasi */
function teksGratis() {
  var g = Sesi.gratis(); if (!g) return 'Placement test dan profil tetap terbuka.';
  var x = ['Placement test', g.kana === 'semua' ? 'Kana Studio' : g.kana === 'hiragana' ? 'hiragana di Kana Studio' : 'baris あ・か di Kana Studio'].concat((g.bab || []).map(function (b) { return b.level + ' Bab ' + b.nomor; }));
  return x.slice(0, -1).join(', ') + ', dan ' + x[x.length - 1] + ' bisa dicoba gratis.';
}
/* kartu "Coba gratis: N5 Bab 1". daftar = [{id, level, nomor, judul, persen, sudah}] dari dash.data; tanpa itu dari auth.boot */
function kartuBabGratis(daftar, ks) {
  var g = Sesi.gratis(), bab = daftar || (g && g.bab) || []; if (!bab.length) return '';
  /* placement mewajibkan kana → bab terbuka setelah Kana Ready, kecuali admin memang menutup tes gerbang untuk yang belum aktivasi */
  var tungguKana = !!(ks && ks.wajib && ks.buka && ks.buka.hiragana.tes && ks.buka.katakana.tes);
  /* v1.10.0: bab pembuka cukup Gerbang 1 hiragana (ks.pembuka dari server) */
  var tungguSemua = tungguKana;
  return '<div class="bab-gratis">' + bab.map(function (b) {
    var awal = !!(ks && ks.pembuka && ks.pembuka.id === b.id), tungguKana = tungguSemua && !(awal && ks.pembuka.terbuka);
    var nama = b.level + ' Bab ' + b.nomor;
    return '<div class="kartu mint baris bab-gratis-i"><span class="logo-bulat">' + ik(b.sudah ? 'piala' : 'buku') + '</span><div class="bab-gratis-t"><span class="lencana hijau polos">Gratis</span><h3>' + (b.sudah ? nama + ' sudah kamu kuasai' : 'Coba gratis: ' + nama) + '</h3><p class="redup kecil jp">' + UI.jp(b.judul) + (b.persen && !b.sudah ? ' · ' + b.persen + '%' : '') + '</p>' +
      (tungguKana ? '<p class="kecil">' + (awal ? 'Terbuka setelah lulus Gerbang 1 hiragana.' : 'Terbuka setelah semua gerbang Kana Studio lulus.') + '</p>' : b.sudah ? '<p class="kecil">Lanjutkan ke bab berikutnya dengan akses lifetime.</p>' : '') + '</div>' +
      '<div class="baris bab-gratis-a">' + (tungguKana ? '<a class="tombol hitam" href="#/kana">' + ik('pena') + 'Lanjut Kana Studio</a>' : b.sudah ? '<a class="tombol" href="#/bab/' + esc(b.id) + '">Ulangi</a><a class="tombol hitam" href="#/akses">' + ik('gembok') + 'Aktivasi</a>' : '<a class="tombol hitam" href="#/bab/' + esc(b.id) + '">' + (b.persen ? 'Lanjutkan' : 'Mulai belajar') + ' ' + ik('panah-kanan') + '</a>') + '</div></div>';
  }).join('') + '</div>';
}
/* ajakan aktivasi di samping bab gratis (menggantikan panel AI Sensei) */
function kartuLanjutPenuh(judul, isi) {
  var harga = +((Sesi.boot && Sesi.boot.setelan && Sesi.boot.setelan.HARGA_LIFETIME) || 75000);
  return '<div class="kartu lilac tumpuk lanjut-penuh" style="gap:10px"><h3>' + esc(judul) + '</h3><p class="redup kecil">' + esc(isi) + '</p>' +
    ['Semua bab yang sudah terbit', 'Simulasi ujian JFT-Basic dan JLPT', 'AI Sensei dan koreksi kalimat', 'Jadwal ulang dan laporan'].map(function (x) { return '<div class="rekom">' + ik('cek') + '<span>' + x + '</span></div>'; }).join('') +
    '<a class="tombol hitam" href="#/akses">' + ik('gembok') + 'Aktivasi · ' + esc(UI.rp(harga)) + ' sekali bayar</a></div>';
}
function kartuPlacement(pl, ulang) {
  if (!pl) return '<div class="kartu mint" data-tur="placement"><h3>Placement test</h3><p class="redup" style="margin:6px 0 14px">Kerjakan placement test untuk mengetahui level awalmu. Terbuka walau akses penuh belum aktif.</p><a class="tombol hitam" href="#/placement">Mulai placement test</a></div>';
  if (pl.nol) return '<div class="kartu lilac"><div class="baris rata"><h3>Mulai dari nol</h3><span class="lencana ungu polos">' + esc(pl.level_awal) + '</span></div><p class="redup" style="margin:6px 0 14px">Kamu mulai dari hiragana dan Bab 1. Kalau nanti sudah lancar, placement test bisa dikerjakan kapan saja untuk melewati bab yang sudah dikuasai.</p><a class="tombol" href="#/placement">' + ik('target') + 'Ikut placement test</a></div>';
  return '<div class="kartu lilac"><div class="baris rata"><h3>Hasil placement</h3><span class="lencana ungu polos">' + esc(pl.level_awal) + '</span></div><p class="redup kecil" style="margin:4px 0 12px">' + esc(String(pl.tgl).slice(0, 16)) + ' · nilai ' + (pl.nilai || 0) + '% · ' + pl.salah + ' salah · ' + pl.tidak_tahu + ' belum tahu</p>' +
    UI.hbar(pl.kompetensi.map(function (k) { return { label: k.label + (k.berhenti ? ' · dari dasar (' + k.berhenti + ')' : ''), nilai: k.skor }; }), 80) +
    '<div class="baris" style="margin-top:14px">' + (ulang && !ulang.bisa ? '<button class="tombol" disabled>' + ik('jam') + 'Ulangi placement</button><span class="redup kecil">Bisa diulang lagi dalam ' + sisaJamTeks(ulang) + '</span>' : '<a class="tombol" href="#/profil">' + ik('profil') + 'Ulangi placement lewat menu Profil</a>') + '</div></div>';
}
function berandaTerkunci(ctx, d) {
  ctx.el.innerHTML = '<div class="judul-hal"><h1>Dashboard</h1></div>' + kartuTerkunci(d.akses) + (ctx.st.kana && ctx.st.kana.kana_ready && !ctx.st.kana.wajib && window.kartuKanaLulus ? '<div style="margin-top:16px">' + kartuKanaLulus(ctx.st.kana) + '</div>' : window.kartuKanaStudio ? '<div style="margin-top:16px" data-tur="kana">' + (ctx.st.kana && ctx.st.kana.wajib ? kartuKanaWajib(ctx.st.kana) : kartuKanaStudio(ctx.st.kana, { pra: true, hitam: true })) + '</div>' : '') + kartuBabGratis(d.gratis, ctx.st.kana) +
    '<div class="grid g2" style="margin-top:20px;align-items:start">' + kartuPlacement(d.placement_hasil, d.ulang_placement) +
    '<div class="kartu"><div class="baris rata"><h3>Pratinjau jalur belajarmu</h3>' + ik('gembok') + '</div><p class="redup kecil" style="margin:4px 0 12px">' + (d.placement_hasil && d.placement_hasil.nol ? 'Dimulai dari bab pertama.' : 'Disusun dari hasil placement.') + ' Bab bergembok terbuka setelah aktivasi.</p><div class="tumpuk" style="gap:8px">' +
    ((d.pratinjau || []).length ? d.pratinjau.map(function (x) { var bebas = Sesi.babGratis(x.id); return bebas ? '<a class="jadwal-i" href="#/bab/' + esc(x.id) + '"><span class="ik" style="color:' + (UI.WARNA_K[x.komp] || '#6B7280') + '">' + ik(IKON_K[x.komp] || 'buku') + '</span><span>' + esc(x.judul) + ' <span class="redup kecil">· ' + esc(x.level) + '</span></span><span class="lencana hijau polos">Gratis</span></a>' : '<div class="jadwal-i terkunci"><span class="ik" style="color:' + (UI.WARNA_K[x.komp] || '#6B7280') + '">' + ik(IKON_K[x.komp] || 'buku') + '</span><span>' + esc(x.judul) + ' <span class="redup kecil">· ' + esc(x.level) + (x.dasar ? ' · dari dasar' : '') + '</span></span><span class="j">' + ik('gembok') + '</span></div>'; }).join('') : '<p class="redup">Kerjakan placement test untuk melihat jalurmu.</p>') +
    '</div></div></div>';
}

/* ---------- Jalur belajar */
Router.daftar('jalur', { judul: 'Jalur belajar', peran: ['siswa', 'admin'], muat: function (q) { return [['jalur.data', q && q.level ? { level: q.level } : {}], ['kana.status', {}]]; }, render: function (ctx) {
  var p = ctx.q.level ? { level: ctx.q.level } : {}; if (ctx.q.id_siswa) p.id_siswa = ctx.q.id_siswa;
  var janjiKana = ctx.q.id_siswa ? Promise.resolve(null) : Q('kana.status', {}).catch(function () { return null; });
  return Promise.all([Q('jalur.data', p), janjiKana]).then(function (rr) {
    var d = rr[0], ks = rr[1]; if (ks) KANA_BANTU = !!ks.bantu_baca_ekstra;
    if (ctx.basi()) return;
    if (!d.onboarding && d.onboarding !== undefined) { location.replace('#/onboarding'); return; }
    var cari = String(ctx.q.q || '').toLowerCase(), daftar = d.daftar.filter(function (x) { return !cari || (x.judul + ' ' + x.deskripsi).toLowerCase().indexOf(cari) >= 0; });
    var ST = { dikuasai: ['hijau', 'Dikuasai', 'cek'], ulang: ['kuning', 'Perlu diulang', 'ulang'], dilewati: ['abu', 'Dilewati — dikuasai saat placement', 'maju'], sekarang: ['biru', 'Bab sekarang', 'main'], terkunci: ['abu', 'Mendatang', 'gembok'], segera: ['abu', 'Segera hadir', 'gembok'] };
    var maxJam = Math.max.apply(null, d.minggu.map(function (x) { return x.jam; }).concat([1]));
    ctx.el.innerHTML = '<div class="judul-hal"><div><h1 style="font-size:30px">Jalur Belajar Pribadimu</h1><p class="redup" style="margin-top:4px">Kurikulum ' + esc(d.target_label) + ' disusun dari placement test · ' + d.ringkas.tuntas + ' tuntas, ' + d.ringkas.dilewati + ' dilewati dari ' + d.ringkas.total + ' bab' + (d.ditimpa_admin ? ' · <b>diatur admin</b>' : '') + '</p></div>' +
      '<div class="kanan-atas">' + d.level_ada.map(function (l) { return '<a class="tombol ' + (l === d.level ? 'hitam' : '') + '" style="min-width:60px" href="#/jalur?level=' + l + '">' + l + '</a>'; }).join('') + '</div></div>' +
      (cari ? '<p class="redup" style="margin-bottom:12px">Hasil pencarian "' + esc(ctx.q.q) + '": ' + daftar.length + ' bab · <a href="#/jalur" style="color:var(--a-biru)">hapus</a></p>' : '') +
      (ks && ks.wajib && window.kartuKanaWajib ? '<div style="margin-bottom:18px">' + kartuKanaWajib(ks) + '</div>' : '') +
      '<div class="dua-kolom"><div class="jalur">' + (!ctx.q.id_siswa && window.kartuKanaStudio && (!cari || /kana|hiragana|katakana/.test(cari)) && (!ctx.q.level || ctx.q.level === 'N5') ? '<div class="jalur-i kana-studio"><span class="nod">' + ik(ks && ks.kana_ready ? 'cek' : 'pena') + '</span><div class="jalur-k" style="display:block">' + kartuKanaStudio(ks, { pra: true }) + '</div></div>' : '') + (daftar.length ? daftar.map(function (x) {
        /* v1.9.2: bab yang terbuka = satu tautan selebar kotak; tombol di kanan hanya penanda (span), bukan tautan sendiri */
        var s = ST[x.st] || ST.terkunci, aksi = '', nama = x.jenis === 'pelengkap' ? x.judul : 'Bab ' + x.nomor + ': ' + x.judul, tag = 'a';
        if (x.st === 'dikuasai' || x.st === 'ulang') aksi = '<span class="tombol lembut">Ulas ' + ik('panah-kanan') + '</span>';
        else if (x.st === 'dilewati') aksi = '<span class="tombol">Buka ' + ik('panah-kanan') + '</span>';
        else if (x.st === 'sekarang') aksi = '<span class="tombol hitam besar">Lanjut ' + ik('panah-kanan') + '</span>';
        else tag = 'div', aksi = '<span class="redup">' + ik('gembok') + '</span>';
        return '<div class="jalur-i ' + x.st + '"><span class="nod">' + ik(s[2]) + '</span><' + tag + ' class="jalur-k' + (tag === 'a' ? ' klik" href="#/bab/' + esc(x.id) + '" aria-label="' + esc(s[1] + '. ' + nama + '. Buka bab') : '') + '"><div class="tk"><div class="baris" style="gap:8px"><span class="lencana ' + s[0] + ' polos">' + s[1] + '</span>' + (x.dasar ? '<span class="lencana peach polos" title="Dari placement: Saya belum tahu">Dari dasar</span>' : '') + (x.st === 'dikuasai' && x.nilai !== '' ? '<span class="redup kecil">Nilai ' + esc(x.nilai) + '%</span>' : '') + (x.st === 'sekarang' ? '<span class="redup kecil">Tahap ' + x.tahap_ke + ' dari 6</span>' : '') + (x.jenis === 'pelengkap' ? '<span class="lencana mint polos">Pelengkap</span>' : '') + '</div>' +
          '<h3>' + esc(nama) + '</h3><p>' + esc(x.deskripsi) + '</p>' + (x.st === 'sekarang' ? '<div class="baris nowrap" style="margin-top:12px"><div class="bilah"><i style="width:' + x.persen + '%"></i></div><b class="angka">' + x.persen + '%</b></div>' : '') + '</div>' + aksi + '</' + tag + '></div>';
      }).join('') : UI.kosong('Tidak ada bab yang cocok.')) + '</div>' +
      '<div class="tumpuk"><div class="hitung-mundur"><div style="flex:1"><span class="chip" style="border:0">Hitung mundur ujian</span><h2 style="margin-top:14px">' + esc(d.target_label) + '</h2>' + (d.tgl_ujian ? '<div class="ungu" style="margin-top:6px">' + UI.tgl(d.tgl_ujian) + '</div><div class="ungu tebal" style="margin-top:6px">' + Math.max(0, d.sisa_hari) + ' hari lagi</div>' : '<div class="ungu" style="margin-top:6px">Tanpa tanggal ujian</div><a class="kecil" style="color:var(--a-biru);font-weight:600" href="#/jadwal">Atur tanggal</a>') + '</div>' + UI.cincin(d.persen_harian, 104, '#7C5CFA', d.persen_harian + '%', 'Harian') + '</div>' +
      '<div class="kartu biru"><div class="baris rata"><div><h2>Minggu ini</h2><p class="redup">' + UI.jamFmt(d.total_jam) + ' total rencana belajar</p></div><span style="color:var(--a-biru)">' + ik('jam') + '</span></div><div class="minggu-list" style="margin-top:16px">' +
      d.minggu.map(function (x) { return '<div class="r"><i style="background:' + UI.WARNA_K[x.k] + '"></i><span>' + esc(x.label) + '</span><span>' + UI.jamFmt(x.jam) + '</span></div>'; }).join('') + '</div></div></div></div>';
  });
} });

/* ---------- Panel chat AI Sensei (dipakai di halaman bab & halaman Sensei) */
function ChatSensei(wadah, opsi) {
  opsi = opsi || {};
  var kunci = 'chat_' + Sesi.uid + (opsi.id_bab ? '_' + opsi.id_bab : ''), riwayat = [];
  try { riwayat = JSON.parse(sessionStorage.getItem(kunci) || '[]'); } catch (e) { }
  if (!riwayat.length) riwayat.push({ s: 'ai', t: 'Konnichiwa, ' + String((Sesi.me || {}).nama || '').split(' ')[0] + '! 👋 ' + (opsi.sapa || 'Ada yang masih membingungkan? Tanyakan saja, misalnya perbedaan は (wa) dan が (ga).') });
  var chat = wadah.querySelector('.chat'), form = wadah.querySelector('form'), kuota = wadah.querySelector('.kuota');
  function gambar() {
    chat.innerHTML = riwayat.map(function (m) { return '<div class="m ' + m.s + '">' + UI.jp(m.t) + (m.src ? '<span class="sumber">' + esc(m.src) + '</span>' : '') + '</div>'; }).join('');
    chat.scrollTop = chat.scrollHeight;
  }
  function setKuota(sisa, maks) { if (!kuota) return; if (sisa === null || sisa === undefined) { kuota.innerHTML = '<i></i>Admin · tanpa batas'; return; } kuota.classList.toggle('habis', sisa <= 0); kuota.innerHTML = '<i></i>' + sisa + '/' + maks + ' pertanyaan tersisa hari ini'; }
  Q('ai.status', {}, { ttl: 5000 }).then(function (s) { setKuota(s.sisa, s.maks); }).catch(function () { });
  form.onsubmit = function (e) {
    e.preventDefault(); var inp = form.querySelector('input,textarea'), q = inp.value.trim(); if (!q) return;
    inp.value = ''; riwayat.push({ s: 'saya', t: q }); gambar(); chat.insertAdjacentHTML('beforeend', '<div class="m ai"><span class="ngetik"><i></i><i></i><i></i></span></div>'); chat.scrollTop = chat.scrollHeight;
    T('ai.tanya', { q: q, id_bab: opsi.id_bab || '' }, { diam: true }).then(function (r) {
      var src = r.sumber === 'cache' ? 'Jawaban tersimpan (tidak memotong kuota)' : r.sumber === 'tersimpan' ? 'Dari materi tersimpan' : 'AI Sensei · ' + r.sumber;
      riwayat.push({ s: 'ai', t: r.jawaban, src: src }); setKuota(r.sisa, r.maks);
    }, function (er) { riwayat.push({ s: 'ai', t: er.message, src: 'Galat' }); }).then(function () { try { sessionStorage.setItem(kunci, JSON.stringify(riwayat.slice(-30))); } catch (e) { } gambar(); });
  };
  gambar();
}
function htmlPanelSensei(judul) { return '<div class="panel-sensei" id="panel-sensei"><div class="kp"><span class="ava">' + UI.maskot(52) + '</span><div style="flex:1;min-width:0"><h3>AI Sensei</h3><small>' + esc(judul || 'Asisten belajar') + '</small></div><button class="tombol kecil" style="background:#fff;border:0" data-aksi="sembunyi">' + ik('mata-coret') + 'Sembunyikan</button></div><span class="kuota"><i></i>Memuat kuota…</span><div class="chat" aria-live="polite"></div><form class="kotak-tanya"><input placeholder="Tanya AI Sensei…" aria-label="Pertanyaan" maxlength="600"><button class="bulat hitam kecil" aria-label="Kirim" style="width:46px;height:46px">' + ik('kirim') + '</button></form></div>'; }

/* ---------- Halaman bab */
var WARNA_TAHAP = { retensi: '#8A8FA3', pengantar: '#2170E4', kotoba: '#F59E0B', bunpou: '#7C5CFA', kaiwa: '#FCB8D0', choukai_dokkai: '#0058BE', evaluasi: '#22C55E', remedial: '#EF4444' };
function videoEmbed(url) {
  var s = String(url || '').trim();
  var m = s.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/); if (m) return 'https://www.youtube-nocookie.com/embed/' + m[1] + '?rel=0';
  var d = s.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=)([\w-]{20,})/) || s.match(/^([\w-]{25,})$/); if (d) return 'https://drive.google.com/file/d/' + d[1] + '/preview';
  return '';
}
Router.daftar('bab', { judul: 'Belajar', peran: ['siswa', 'admin'], muat: function (q, param) { return param && param[0] ? [['bab.detail', { id_bab: param[0] }], ['kana.status', {}]] : []; }, render: function (ctx) {
  var id = ctx.param[0];
  return Promise.all([Q('bab.detail', { id_bab: id }).catch(function (e) { if (e && e.code === 'KANA_WAJIB') return { _kanaWajib: true }; throw e; }), Sesi.admin() ? Promise.resolve(null) : Q('kana.status', {}).catch(function () { return null; })]).then(function (rr) {
    var d = rr[0], ks = rr[1]; if (ks) KANA_BANTU = !!ks.bantu_baca_ekstra;
    if (d && d._kanaWajib) { if (ctx.basi()) return; ctx.el.innerHTML = '<div class="judul-hal"><h1>Belajar</h1></div>' + (window.kartuKanaWajib ? kartuKanaWajib(ks, { bab: id }) : '<a class="tombol hitam" href="#/kana">Buka Kana Studio</a>'); return; }
    if (ctx.basi()) return;
    if (babStrategi(d)) d.tahap = d.tahap.map(function (x) { return x.id === 'choukai_dokkai' ? Object.assign({}, x, { label: 'Strategi' }) : x; });
    var st = ctx.st[id] = ctx.st[id] || { tahap: null, mulai: Date.now() }, b = d.bab, done = d.progres.tahap || [];
    if (!st.tahap || !d.tahap.some(function (t) { return t.id === st.tahap; })) st.tahap = (d.tahap.filter(function (t) { return done.indexOf(t.id) < 0 && t.id !== 'kaiwa' && t.id !== 'retensi'; })[0] || d.tahap[0]).id;
    var pengantar = (b.ringkas && b.ringkas.peta) || b.deskripsi || '';
    var nAudio = d.isi.kosakata.filter(function (k) { return k.audio && k.audio.url; }).length + d.isi.audio.length + d.isi.bunpou.reduce(function (n, p) { return n + (p.daftar_contoh || []).filter(function (c) { return c.audio && c.audio.url; }).length; }, 0);
    var nSelesai = d.tahap.filter(function (t) { return done.indexOf(t.id) >= 0; }).length, persen = d.tahap.length ? Math.round(nSelesai / d.tahap.length * 100) : 0;
    ctx.el.innerHTML = '<div class="belajar"><div class="tumpuk" style="gap:0"><div class="bab-kepala"><div class="bk-atas"><span class="chip">JLPT ' + esc(b.level) + '</span><span class="redup baris" style="gap:6px">' + ik('jam') + 'Estimasi ' + b.estimasi + ' menit</span></div><h1 class="jp">' + UI.jp(b.jenis === 'pelengkap' ? b.judul : 'Bab ' + b.nomor + ': ' + b.judul) + '</h1>' +
      '<div class="bk-chip">' + (KANA_BANTU ? '<a href="#/kana" class="bantu-baca-chip">' + ik('pena', 'ik-kecil') + 'Bantu baca aktif · Kana Studio</a>' : '') + '<span><i class="titik-warna biru"></i>' + d.isi.bunpou.length + ' pola inti</span><span><i class="titik-warna ungu"></i>' + nAudio + ' audio</span><span title="' + (d.jumlah_soal ? d.jumlah_soal + ' soal' : 'latihan segera') + '"><i class="titik-warna hijau"></i>' + (d.jumlah_soal ? '1 latihan' : 'latihan segera') + '</span></div>' +
      (pengantar ? '<p class="bk-pengantar"><b>Pengantar:</b> <span class="jp">' + UI.jp(pengantar) + '</span></p>' : '') +
      '<div class="bk-progres-label"><span class="redup">Progres Sesi</span><b>' + nSelesai + ' / ' + d.tahap.length + ' selesai</b></div><div class="bk-progres"><div class="bar"><i style="width:' + persen + '%"></i></div></div></div>' +
      '<div class="pil-tahap" role="tablist">' + d.tahap.map(function (t) { return '<button role="tab" data-aksi="tahap" data-t="' + t.id + '" class="' + (st.tahap === t.id ? 'aktif ' : '') + (done.indexOf(t.id) >= 0 ? 'selesai' : '') + '"><i style="background:' + WARNA_TAHAP[t.id] + '"></i>' + esc(t.label) + '</button>'; }).join('') + '</div>' +
      '<div class="materi" id="materi">' + isiTahap(d, st.tahap) + '</div></div>' +
      (d.gratis ? kartuLanjutPenuh('Suka cara belajarnya?', 'Bab ini gratis. Bab berikutnya terbuka setelah kode akses dimasukkan.')
        : st.tutupSensei ? '<button class="tombol" style="position:fixed;right:24px;bottom:96px;z-index:5" data-aksi="sembunyi">' + ik('robot') + 'AI Sensei</button>' : htmlPanelSensei('Bab ' + (b.nomor || '') + ' · ' + b.level)) + '</div>';
    ctx.nanti(function () { pasangAudioMateri(ctx.el, d); UI.siapkanAudio(ctx.el.querySelector('#materi')); });
    if (!st.tutupSensei && !d.gratis) ctx.nanti(function () { ChatSensei(ctx.el.querySelector('#panel-sensei'), { id_bab: id, sapa: 'Ada yang masih membingungkan dari bab "' + b.judul + '"?' }); });
    ctx.aksi({
      tahap: function (el) { UI.hentikanAudio(); st.tahap = el.getAttribute('data-t'); ctx.el.querySelectorAll('.pil-tahap button').forEach(function (x) { x.classList.toggle('aktif', x === el); }); ctx.el.querySelector('#materi').innerHTML = isiTahap(d, st.tahap); pasangAudioMateri(ctx.el, d); UI.siapkanAudio(ctx.el.querySelector('#materi')); },
      sembunyi: function () { st.tutupSensei = !st.tutupSensei; Router.tampilkan({ diam: true, tetapGulir: true }); },
      'tanya-sensei': function () { var inp = ctx.el.querySelector('#panel-sensei textarea, #panel-sensei input'); if (st.tutupSensei) { st.tutupSensei = false; Router.tampilkan({ diam: true, tetapGulir: true }); return; } if (inp) { inp.focus(); inp.scrollIntoView({ behavior: 'smooth', block: 'center' }); } },
      putar: function (el) { UI.putar(el.getAttribute('data-url'), el); },
      selesai: function (el) {
        el.classList.add('memuat');
        var menit = Math.max(1, Math.min(60, Math.round((Date.now() - st.mulai) / 60000))); st.mulai = Date.now();
        T('bab.tahap', { id_bab: id, tahap: st.tahap, menit: menit }).then(function () { UI.toast('Tahap ditandai selesai', 'ok'); var urut = d.tahap.map(function (t) { return t.id; }), i = urut.indexOf(st.tahap); if (i < urut.length - 1) st.tahap = urut[i + 1]; ctx.muatUlang(); }, function (e) { el.classList.remove('memuat'); UI.galat(e); });
      },
      simpan: function (el) { var k = 'simpan_' + Sesi.uid, s = []; try { s = JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { } s.push(el.getAttribute('data-id')); try { localStorage.setItem(k, JSON.stringify(s.slice(-100))); } catch (e) { } UI.toast('Disimpan ke daftar ulasanmu', 'ok'); },
      koreksi: function (el) {
        var inp = ctx.el.querySelector('#kalimat-kaiwa'), out = ctx.el.querySelector('#hasil-kaiwa'); if (!inp.value.trim()) return UI.toast('Tulis kalimatmu dulu.');
        el.classList.add('memuat');
        T('ai.koreksi', { kalimat: inp.value, tugas: 'Latihan kaiwa bab ' + b.judul }).then(function (r) { el.classList.remove('memuat'); out.innerHTML = '<div class="kartu" style="margin-top:12px">' + (r.nilai !== null && r.nilai !== undefined ? '<div class="baris"><span class="lencana ' + (r.nilai >= 80 ? 'hijau' : r.nilai >= 60 ? 'kuning' : 'merah') + '">Nilai ' + esc(r.nilai) + '</span>' + (r.perbaikan ? '<span class="jp" style="font-size:18px">' + UI.jp(r.perbaikan) + '</span>' : '') + '</div>' : '') + '<p style="margin-top:8px">' + esc(r.penjelasan) + '</p><small class="redup">' + esc(r.sumber === 'tersimpan' ? 'AI tidak tersedia' : 'AI Sensei · ' + r.sumber) + '</small></div>'; }, function (e) { el.classList.remove('memuat'); UI.galat(e); });
      },
      terjemah: function (el) { var t = el.parentNode.querySelector('.terj'); if (t) t.hidden = !t.hidden; }
    });
  });
} });
function pasangAudioMateri(el, d) { el.querySelectorAll('[data-audio-i]').forEach(function (w) { var a = d.isi.audio[+w.getAttribute('data-audio-i')]; if (a) UI.pasangPemutar(w, a, { state: {} }); }); }
function contohKal(s) { var bag = String(s || '').split('='); return { jp: bag[0], id: bag.slice(1).join('=') }; }
/* Kartu pola gaya Stitch: nomor, pola, rumus, penjelasan, contoh (Jepang berfurigana + arti) + tombol Dengar.
 * v1.6.0: romaji dihapus agar siswa terbiasa membaca kana & kanji. */
function rumusHtml(r) { return esc(r).replace(/\[([^\]]+)\]/g, '<span class="slot">$1</span>'); }
function kartuPola(p, i) {
  var contoh = p.daftar_contoh || [];
  return '<div class="pola-kartu"><div class="pk-kepala"><span class="pk-no">' + (i + 1) + '</span><div style="flex:1;min-width:0"><h3 class="jp">' + UI.jp(p.pola) + '</h3><p class="redup kecil">' + esc(p.arti) + '</p></div><button class="tombol kecil" data-aksi="simpan" data-id="' + esc(p.id) + '" aria-label="Simpan pola">' + ik('penanda') + '</button></div>' +
    '<div class="rumus jp">' + rumusHtml(p.rumus || p.pola) + '</div><p class="jelas">' + esc(p.jelas) + '</p>' +
    contoh.map(function (c) {
      return '<div class="contoh-baris"><div class="cb-teks"><div class="kal">' + UI.jp(c.jp) + '</div>' + (KANA_BANTU && c.baca ? '<div class="romaji jp bantu-baca">' + esc(c.baca) + '</div>' : '') + (c.arti ? '<div class="arti">' + esc(c.arti) + '</div>' : '') + '</div>' +
        (c.audio && c.audio.url ? '<button class="dengar" data-aksi="putar" data-url="' + esc(c.audio.url) + '" aria-label="Dengarkan contoh"><span class="lingkar">' + ik('main') + '</span><span class="l1">Dengar</span><span class="l2">Sedang diputar…</span></button>' : '<span class="dengar mati" title="Audio contoh sedang disiapkan admin"><span class="lingkar">' + ik('headphones') + '</span><span class="l1">Segera</span></span>') + '</div>';
    }).join('') + '</div>';
}
/* v1.6.0: isi tahap Pengantar lama (jebakan, materi tambahan, tombol lanjut) pindah ke Bunpou — atau ke tahap
 * isi pertama bila bab tanpa pola — sehingga penjelasan tidak dobel. Ringkasan pengantar tampil di kepala bab. */
function ekstraBab(d, t) {
  var b = d.bab, R = b.ringkas || { jebakan: [] }, urut = d.tahap.map(function (x) { return x.id; }), berikut = d.tahap[urut.indexOf(t) + 1];
  var awal = String((R.peta || b.deskripsi || '')).slice(0, 40);
  return (R.jebakan && R.jebakan.length ? '<div class="jebakan"><b>' + ik('peringatan', 'ik-kecil') + ' Jebakan JLPT & JFT</b><ul>' + R.jebakan.map(function (x) { return '<li class="jp">' + esc(x) + '</li>'; }).join('') + '</ul></div>' : '') +
    d.konten.filter(function (k) { return k.jenis !== 'video' && !(k.jenis === 'teks' && awal && String(k.isi || '').indexOf(awal) === 0); }).map(function (k) { return k.jenis === 'teks' ? '<p class="jelas" style="margin-top:12px">' + esc(k.isi) + '</p>' : '<a class="tombol" style="margin-top:12px" target="_blank" rel="noopener" href="' + esc(k.tautan) + '">' + ik(k.jenis === 'pdf' ? 'dok' : 'headphones') + esc(k.judul || k.jenis) + '</a>'; }).join('') +
    '<div class="baris lanjut-bab"><button class="tombol hitam besar" data-aksi="selesai">' + ik('cek') + 'Selesai, lanjut ke ' + esc(berikut ? berikut.label : 'tahap berikutnya') + ' ' + ik('panah-kanan') + '</button>' + (d.gratis ? '' : '<button class="tombol besar" data-aksi="tanya-sensei">' + ik('robot') + 'Tanya AI Sensei tentang ' + esc(b.jenis === 'pelengkap' ? 'bab ini' : 'Bab ' + b.nomor) + '</button>') + '</div>' +
    (b.acuan ? '<p class="redup kecil" style="margin-top:12px">Urutan topik mengacu pada ' + esc(b.acuan) + ' (hanya peta kurikulum). Materi ditulis sendiri oleh Nalar.</p>' : '');
}
function isiTahap(d, t) {
  var tEkstra = ['bunpou', 'kotoba', 'choukai_dokkai'].filter(function (x) { return d.tahap.some(function (y) { return y.id === x; }); })[0];
  var h = isiTahapDasar(d, t);
  if (t === tEkstra) h = h.replace(/<div class="baris" style="margin-top:22px"><button class="tombol hitam" data-aksi="selesai">[\s\S]*?<\/button><\/div>$/, '') + ekstraBab(d, t);
  return h;
}
/* v1.8.6: bab Strategi ujian — kartu tips (Bacaan berjenis "strategi"), bukan teks dokkai */
function babStrategi(d) { return d.isi.bacaan.length > 0 && !d.isi.audio.length && d.isi.bacaan.every(function (r) { return r.jenis === 'strategi'; }); }
function isiTahapDasar(d, t) {
  var b = d.bab, isi = d.isi, tandai = '<div class="baris" style="margin-top:22px"><button class="tombol hitam" data-aksi="selesai">' + ik('cek') + 'Tandai tahap selesai</button></div>';
  if (t === 'retensi') return '<span class="chip">Tes retensi</span><h2>Ingat lagi bab sebelumnya</h2><p class="jelas">Sebelum materi baru, jawab ' + 5 + ' soal singkat dari <b>' + esc(isi.sebelumnya ? isi.sebelumnya.judul : '-') + '</b>. Nilai di bawah ambang akan menjadwalkan ulang bab itu sebagai remedial.</p>' + (isi.sebelumnya ? '<a class="tombol hitam besar" style="margin-top:20px" href="#/kerjakan?jenis=retensi&id_bab=' + esc(isi.sebelumnya.id) + '&untuk=' + esc(b.id) + '">Mulai tes retensi ' + ik('panah-kanan') + '</a>' : '');
  if (t === 'kotoba') {
    var h = '<span class="chip">' + (isi.kana.length ? 'Kana' : isi.kanji.length && !isi.kosakata.length ? 'Kanji' : 'Kotoba (Kosakata)') + '</span><h2>' + (isi.kana.length ? 'Kenali bentuk dan bunyinya' : 'Kosakata baru') + '</h2>';
    if (isi.kana.length) h += (isi.kana.some(function (k) { return k.url; }) ? '<p class="redup kecil" style="margin-bottom:10px">Ketuk huruf untuk mendengar bunyinya.</p>' : '') + '<div class="kana-grid">' + isi.kana.map(function (k) { return k.url ? '<button type="button" class="kana bunyi" data-aksi="putar" data-url="' + esc(k.url) + '" aria-label="Dengarkan ' + esc(k.c + ' ' + k.r) + '"><b>' + esc(k.c) + '</b><small>' + esc(k.r) + '</small></button>' : '<div class="kana"><b>' + esc(k.c) + '</b><small>' + esc(k.r) + '</small></div>'; }).join('') + '</div>';
    if (isi.kosakata.length) h += '<div class="grid grid-kosa">' + isi.kosakata.map(function (k) { return '<div class="kartu-kata kosa">' + (k.audio && k.audio.url ? '<button class="speaker" style="position:static;flex-shrink:0;width:40px;height:40px" data-aksi="putar" data-url="' + esc(k.audio.url) + '" aria-label="Dengarkan">' + ik('speaker') + '</button>' : '') + '<div class="kk-isi"><div class="jp kk-kata" lang="ja">' + esc(k.kata) + '</div>' + (k.kata !== k.baca ? '<div class="jp kk-baca" lang="ja">' + esc(k.baca) + '</div>' : '') + '<div class="kk-arti">' + esc(k.arti) + (k.jenis && k.jenis !== 'lainnya' ? ' <span class="kk-jenis">' + esc(k.jenis) + '</span>' : '') + '</div></div></div>'; }).join('') + '</div>';
    if (isi.kanji.length) h += '<div class="grid grid-kosa">' + isi.kanji.map(function (k) { return '<div class="kartu-kata"><div class="jp" style="font-size:40px;width:56px;text-align:center">' + esc(k.kanji) + '</div><div style="flex:1"><b>' + esc(k.arti) + '</b><div class="redup kecil">kun: ' + esc(k.kun) + ' · on: ' + esc(k.on) + '</div><div class="kecil">' + esc(k.contoh) + '</div></div></div>'; }).join('') + '</div>';
    return h + tandai;
  }
  if (t === 'bunpou') return '<span class="chip" style="color:var(--a-ungu2)">Tata bahasa (Bunpou)</span><h2 style="margin-bottom:14px">Pola kalimat bab ini</h2>' + isi.bunpou.map(kartuPola).join('') + tandai;
  if (t === 'kaiwa') return '<span class="chip">Kaiwa (opsional, lewat teks)</span><h2>Latihan membuat kalimat</h2><p class="jelas">Tulis satu kalimat bahasa Jepang memakai pola bab ini. AI Sensei akan mengoreksi (memakai kuota harian).</p><div class="isian" style="margin-top:14px"><textarea id="kalimat-kaiwa" rows="3" placeholder="例: わたしは がくせいです。" class="jp"></textarea></div><button class="tombol hitam" style="margin-top:12px" data-aksi="koreksi">' + ik('robot') + 'Koreksi dengan AI</button><div id="hasil-kaiwa"></div>' + tandai;
  if (t === 'choukai_dokkai' && babStrategi(d)) return '<span class="chip">Strategi ujian</span><h2>Cara mengerjakan tiap bagian</h2>' + isi.bacaan.map(function (r, i) { return '<div class="pola-kartu strategi"><div class="pk-kepala"><span class="pk-no">' + (i + 1) + '</span><div style="flex:1;min-width:0"><h3>' + esc(r.judul) + '</h3></div></div><p class="jelas baris-asli">' + UI.jp(r.teks) + '</p></div>'; }).join('') + tandai;
  if (t === 'choukai_dokkai') return '<span class="chip">Choukai & Dokkai</span><h2>Dengarkan dan baca</h2>' +
    isi.audio.map(function (a, i) { return '<div class="contoh" style="margin-top:14px" data-audio-i="' + i + '">' + UI.pemutarHtml(a, { lambat: true }) + '<details style="margin-top:6px"><summary class="redup" style="cursor:pointer">Lihat transkrip</summary><div class="kal baris-asli" style="font-size:18px">' + UI.jp(a.transkrip) + '</div></details></div>'; }).join('') +
    (!isi.audio.length && isi.audio_menunggu ? '<div class="kartu datar" style="margin-top:14px">' + ik('headphones', 'ik-kecil') + ' <b>Audio choukai sedang disiapkan.</b><p class="redup kecil">Audio dibuat dari rekaman penutur asli atau suara natural berlisensi, lalu dinilai kenaturalannya sebelum terbit.</p></div>' : '') +
    isi.bacaan.map(function (r) { return '<div class="contoh" style="margin-top:14px"><span class="lencana biru polos">' + ik('dok') + ' ' + esc(r.judul) + '</span><div class="kal baris-asli" style="font-size:19px;font-weight:500">' + UI.jp(r.teks) + '</div><button class="tombol kecil" data-aksi="terjemah">Tampilkan terjemahan</button><p class="terj redup" hidden style="margin-top:8px">' + esc(r.terjemahan) + '</p></div>'; }).join('') + tandai;
  if (t === 'evaluasi') return '<span class="chip">Evaluasi mandiri</span><h2>Buktikan penguasaanmu</h2><p class="jelas">Evaluasi berisi ±10 soal tanpa kunci, dengan batas waktu. Naik bab bila nilai ≥ ' + esc((Sesi.boot && Sesi.boot.setelan && Sesi.boot.setelan.AMBANG_LULUS) || 80) + '%. ' + (d.progres.nilai !== '' && d.progres.nilai !== undefined ? 'Nilai terakhir: <b>' + esc(d.progres.nilai) + '%</b>.' : '') + '</p><div class="baris" style="margin-top:20px"><a class="tombol hitam besar" href="#/kerjakan?jenis=evaluasi&id_bab=' + esc(b.id) + '">Mulai evaluasi ' + ik('panah-kanan') + '</a><a class="tombol besar" href="#/kerjakan?jenis=latihan&id_bab=' + esc(b.id) + '">Latihan dulu (ada umpan balik)</a></div>';
  if (t === 'remedial') return '<span class="chip">Remedial & review</span><h2>Perbaiki yang masih salah</h2><p class="jelas">Soal yang pernah salah dijadwalkan ulang pada hari ke-1, 3, 7, dan 14. Remedial memakai soal yang berbeda bila stok mencukupi.</p><div class="baris" style="margin-top:20px"><a class="tombol hitam besar" href="#/kerjakan?jenis=remedial">Mulai remedial</a><a class="tombol besar" href="#/kerjakan?jenis=latihan&id_bab=' + esc(b.id) + '">Latihan bab ini lagi</a></div>';
  return '';
}

/* ---------- Pengerjaan soal & ujian */
Router.daftar('kerjakan', { judul: 'Mengerjakan', peran: ['siswa', 'admin'], polos: true, tanpaSegar: true, render: function (ctx) {
  var q = ctx.q, kunciSesi = JSON.stringify(q), S = HST._sesi;
  if (!S || S.kunci !== kunciSesi) { try { var lama = JSON.parse(sessionStorage.getItem('sesi_aktif') || 'null'); if (lama && lama.kunci === kunciSesi && lama.uid === Sesi.uid) S = HST._sesi = lama; } catch (e) { } }
  function tampil() {
    var S = HST._sesi, d = S.d, n = d.soal.length, umpan = d.umpan_balik, furi = HST._furigana !== false;
    if (S.jeda) return tampilJeda();
    var bagianKini = d.bagian ? d.bagian.filter(function (b) { return S.i >= b.mulai && S.i < b.mulai + b.jumlah; })[0] : null;
    var SU = d.sesi_ujian || null, sk = SU ? SU[S.sk || 0] : null, rg = rentang(S), akhirSesi = SU && S.i === rg.b && (S.sk || 0) < SU.length - 1, jlpt = d.format === 'JLPT';
    var labelSk = sk ? (jlpt ? 'Sesi ' : 'Bagian ') + ((S.sk || 0) + 1) + '/' + SU.length + ' · ' + (sk.judul_jp ? UI.polos(sk.judul_jp) : sk.judul) : '';
    var q2 = d.soal[S.i], diperiksa = umpan && S.cek[q2.id], dijawab = Object.keys(S.jaw).length, tt = S.jaw[q2.id] === TT;
    ctx.el.innerHTML = '<div class="aplikasi"><div class="ujian-kanvas ' + (furi ? '' : 'tanpa-furigana') + '"><div class="ujian-kepala"><div class="logo-n"><img src="./img/maskot.png" alt=""></div><div class="t"><small>Nalar Language Academy · ' + esc(d.jenis === 'simulasi' ? 'Simulasi ujian' : (d.umpan_balik ? 'Latihan' : 'Evaluasi')) + '</small><h1>' + esc(d.judul) + (labelSk ? ' · ' + esc(labelSk) : bagianKini ? ' · ' + esc(bagianKini.judul) : '') + '</h1></div>' +
      (d.batas_detik ? '<span class="timer" id="timer">' + ik('jam') + '<span>--:--</span></span>' : '') + '<button class="tombol besar" data-aksi="' + (SU && (S.sk || 0) < SU.length - 1 ? 'akhiri-sesi' : 'kirim') + '">' + ik('cek-bulat') + (SU && (S.sk || 0) < SU.length - 1 ? (jlpt ? 'Akhiri sesi' : 'Akhiri bagian') : umpan ? 'Selesai' : 'Kumpulkan') + '</button><button class="bulat" data-aksi="keluar" aria-label="Keluar">' + ik('x') + '</button></div>' +
      '<div class="ujian-tubuh"><div class="tumpuk"><div class="soal-kartu"><div class="baris rata"><div class="baris"><span class="lencana biru polos">Soal ' + (S.i + 1) + ' dari ' + n + '</span>' + (sk ? '<span class="lencana ungu polos">' + esc(labelSk.split(' · ')[0]) + '</span>' : '') + '<span class="lencana abu polos">' + esc(LABEL_K[q2.k] || q2.k) + '</span>' + (S.bantu[q2.id] ? '<span class="lencana kuning polos">Mode dibantu</span>' : '') + '</div><button class="chip" data-aksi="furigana" style="cursor:pointer">' + ik('terjemah') + 'Furigana: ' + (furi ? 'ON' : 'OFF') + '</button></div>' +
      blokSoal(q2, S.jaw[q2.id], diperiksa, '', { tidakTahu: !!d.tidak_tahu, lambat: !!d.kecepatan_lambat }) +
      (diperiksa ? '<div class="umpan ' + (tt ? 'netral' : String(S.jaw[q2.id]) === String(q2.kunci) ? 'benar' : 'salah') + '"><b>' + (tt ? 'Tidak apa-apa. Jawabannya ' + (+q2.kunci + 1) + '. ' : String(S.jaw[q2.id]) === String(q2.kunci) ? 'Benar! ' : 'Belum tepat. Jawaban: ' + (+q2.kunci + 1) + '. ') + '</b>' + esc(q2.jelas || '') + (tt ? '<br><small>Tidak mengurangi nilai. Materi ini dijadwalkan untuk kamu pelajari ulang.</small>' : '') + transkripHtml(q2) + '</div>' : '') +
      (umpan && !diperiksa && S.bantu[q2.id] ? '<div class="umpan" style="background:var(--kuning-bg);color:#78350F"><b>Petunjuk:</b> ' + esc(q2.jelas || 'Perhatikan pola kalimatnya.') + '</div>' : '') + '</div>' +
      '<div class="baris rata">' + (umpan ? (diperiksa ? '<span></span>' : '<button class="tombol" style="background:var(--peach);border-color:#F8D8B6" data-aksi="bantu">' + ik('mata') + 'Lihat penjelasan dulu</button>') : '<button class="tombol" style="background:var(--peach);border-color:#F8D8B6;color:#9A4B0B" data-aksi="tanda">' + ik('bendera') + (S.tanda[q2.id] ? 'Batalkan tanda' : 'Tandai untuk ditinjau') + '</button>') +
      '<div class="baris"><button class="tombol hantu besar" data-aksi="mundur" ' + (S.i > rg.a ? '' : 'disabled') + '>' + ik('panah-kiri') + 'Sebelumnya</button>' +
      (umpan && !diperiksa ? '<button class="tombol hitam besar" data-aksi="periksa" ' + (S.jaw[q2.id] === undefined ? 'disabled' : '') + '>Periksa</button>' : (akhirSesi ? '<button class="tombol hitam besar" data-aksi="akhiri-sesi">' + (jlpt ? 'Akhiri sesi ' : 'Lanjut ke bagian berikutnya ') + ik('panah-kanan') + '</button>' : '<button class="tombol hitam besar" data-aksi="' + (S.i === n - 1 ? 'kirim' : 'maju') + '">' + (S.i === n - 1 ? 'Selesai' : 'Berikutnya') + ' ' + ik('panah-kanan') + '</button>')) + '</div></div></div>' +
      '<div class="tumpuk"><div class="kartu"><div class="baris rata" style="margin-bottom:16px"><h3>Navigasi soal</h3><span class="redup">' + dijawab + ' / ' + n + '</span></div><div class="navigator">' +
      d.soal.map(function (s, i) { if (i < rg.a || i > rg.b) return ''; var k = S.tanda[s.id] ? 'tanda' : S.jaw[s.id] === TT ? 'dijawab tt' : S.jaw[s.id] !== undefined ? 'dijawab' : ''; return '<button class="' + k + (i === S.i ? ' kini' : '') + '" data-aksi="ke" data-i="' + i + '">' + (i + 1) + '</button>'; }).join('') + '</div>' +
      '<div class="legenda"><span><i style="background:var(--ink);border-color:var(--ink)"></i>Dijawab</span><span><i style="background:var(--a-oranye);border-color:var(--a-oranye)"></i>Ditandai</span><span><i></i>Belum</span>' + (d.tidak_tahu ? '<span><i class="tt"></i>Belum tahu</span>' : '') + '</div></div>' + (d.catatan ? '<div class="kartu peach"><b>' + ik('info', 'ik-kecil') + ' Catatan</b><p class="redup kecil" style="margin-top:4px">' + esc(d.catatan) + '</p></div>' : '') +
      (SU ? '<div class="kartu"><h3 style="margin-bottom:10px">' + (jlpt ? 'Sesi ujian' : 'Bagian ujian') + '</h3>' + SU.map(function (x, i) { var st2 = i < (S.sk || 0) ? 'selesai' : i === (S.sk || 0) ? 'kini' : 'nanti'; return '<div class="sesi-baris ' + st2 + '"><span class="no">' + (st2 === 'selesai' ? ik('cek', 'ik-kecil') : i + 1) + '</span><div style="flex:1;min-width:0"><b class="jp">' + UI.jp(x.judul_jp || x.judul) + '</b><small>' + esc(x.judul) + ' · ' + x.jumlah + ' soal' + (jlpt ? ' · ' + x.menit + ' mnt' : '') + '</small></div></div>'; }).join('') + '<p class="redup kecil" style="margin-top:8px">' + (jlpt ? 'Audio diputar sekali. Setelah sesi diakhiri, kamu tidak bisa kembali; ada jeda istirahat ' + d.jeda_menit + ' menit.' : 'Bagian dikerjakan berurutan. Listening bisa diputar 2 kali. Setelah lanjut, bagian sebelumnya tertutup.') + '</p></div>' : d.bagian ? '<div class="kartu"><h3 style="margin-bottom:10px">Bagian ujian</h3>' + d.bagian.map(function (b) { return '<div class="baris rata" style="padding:6px 0' + (b.tersedia === false ? ';opacity:.55' : '') + '"><span>' + esc(b.judul) + '</span><span class="redup kecil">' + (b.tersedia === false ? 'belum tersedia' : b.jumlah + ' soal · ' + b.menit + ' mnt') + '</span></div>'; }).join('') + '</div>' : '') +
      (d.komposisi && umpan ? '<div class="kartu lilac"><b>Komposisi set soalmu</b><p class="redup kecil" style="margin-top:6px">' + d.komposisi.materi + ' materi · ' + d.komposisi.remedial + ' remedial · ' + d.komposisi.review + ' review — disusun dari profil kemampuanmu.</p></div>' : '') + '</div></div></div></div>';
    S.putar = S.putar || {}; S.putar[q2.id] = S.putar[q2.id] || {};
    pasangAudio(ctx.el, q2, { batas: d.batas_putar || 0, state: S.putar[q2.id], simpan: simpanSesiAktif });
    if (d.batas_detik) {
      clearInterval(HST._timer);
      var tm = ctx.el.querySelector('#timer span'), tmEl = ctx.el.querySelector('#timer');
      var tick = function () {
        if (ctx.basi() || HST._sesi !== S) { clearInterval(HST._timer); return; }
        var batasT = jlpt && sk ? sk.menit * 60 : d.batas_detik, dasar = jlpt && sk ? (S.mulaiSk || S.mulai) : S.mulai;
        var sisa = Math.max(0, Math.round(batasT - (Date.now() - dasar) / 1000));
        tm.textContent = String(Math.floor(sisa / 60)).padStart(2, '0') + ':' + String(sisa % 60).padStart(2, '0'); tmEl.classList.toggle('kritis', sisa < 60);
        if (sisa === 0) { clearInterval(HST._timer); if (jlpt && SU && (S.sk || 0) < SU.length - 1) { UI.toast('Waktu sesi habis. Lanjut ke jeda istirahat.'); akhiriSesi(); } else { UI.toast('Waktu habis. Jawaban dikumpulkan otomatis.'); kumpulkan(); } }
      };
      tick(); HST._timer = setInterval(tick, 1000);
    }
  }
  /* v1.4.0: rentang soal sesi/bagian aktif (simulasi), layar jeda JLPT, akhiri sesi */
  function rentang(S) { var SU = S.d.sesi_ujian; if (!SU || !SU.length) return { a: 0, b: S.d.soal.length - 1 }; var x = SU[S.sk || 0]; return { a: x.mulai, b: x.mulai + x.jumlah - 1 }; }
  function akhiriSesi() {
    var S = HST._sesi, d = S.d, SU = d.sesi_ujian; UI.hentikanAudio(); clearInterval(HST._timer);
    if ((S.sk || 0) >= SU.length - 1) return kumpulkan();
    if (d.format === 'JLPT') { S.jeda = true; S.jedaMulai = Date.now(); }
    else { S.sk = (S.sk || 0) + 1; S.i = SU[S.sk].mulai; S.mulaiSk = Date.now(); }
    ulang();
  }
  function tampilJeda() {
    var S = HST._sesi, d = S.d, SU = d.sesi_ujian, berikut = SU[(S.sk || 0) + 1], lama = d.jeda_menit * 60;
    ctx.el.innerHTML = '<div class="aplikasi"><div class="ujian-kanvas"><div class="ujian-kepala"><div class="logo-n"><img src="./img/maskot.png" alt=""></div><div class="t"><small>Nalar Language Academy · Simulasi ujian</small><h1>' + esc(d.judul) + ' · Istirahat</h1></div><button class="bulat" data-aksi="keluar" aria-label="Keluar">' + ik('x') + '</button></div>' +
      '<div class="jeda-ujian"><span class="chip">Sesi ' + ((S.sk || 0) + 1) + ' dari ' + SU.length + ' selesai</span><h2>Istirahat sebelum Sesi ' + ((S.sk || 0) + 2) + '</h2><p class="jp" style="font-size:20px;font-weight:600">' + UI.jp(berikut.judul_jp || berikut.judul) + '</p><p class="redup">' + esc(berikut.judul) + ' · ' + berikut.jumlah + ' soal · ' + berikut.menit + ' menit' + (/聴解/.test(berikut.judul_jp) ? ' · audio hanya diputar sekali, siapkan earphone' : '') + '</p>' +
      '<div class="timer-jeda" id="timer-jeda">--:--</div><p class="redup kecil">Jawaban sesi sebelumnya sudah dikunci. Sesi berikutnya dimulai otomatis saat waktu istirahat habis.</p><button class="tombol hitam besar" data-aksi="lanjut-sesi">Mulai Sesi ' + ((S.sk || 0) + 2) + ' sekarang ' + ik('panah-kanan') + '</button></div></div></div>';
    var el = ctx.el.querySelector('#timer-jeda');
    var tick = function () {
      if (ctx.basi() || HST._sesi !== S || !S.jeda) { clearInterval(HST._timer); return; }
      var sisa = Math.max(0, Math.round(lama - (Date.now() - S.jedaMulai) / 1000));
      el.textContent = String(Math.floor(sisa / 60)).padStart(2, '0') + ':' + String(sisa % 60).padStart(2, '0');
      if (sisa === 0) { clearInterval(HST._timer); mulaiSesiBerikut(); }
    };
    clearInterval(HST._timer); tick(); HST._timer = setInterval(tick, 1000);
  }
  function mulaiSesiBerikut() { var S = HST._sesi; S.jeda = false; S.sk = (S.sk || 0) + 1; S.i = S.d.sesi_ujian[S.sk].mulai; S.mulaiSk = Date.now(); ulang(); }
  function simpanSesiAktif() { try { sessionStorage.setItem('sesi_aktif', JSON.stringify(HST._sesi)); } catch (e) { } }
  function ulang() { simpanSesiAktif(); tampil(); }
  function kumpulkan(tb) {
    var S = HST._sesi, d = S.d; if (S.kirim) return; S.kirim = true;
    if (tb) tb.classList.add('memuat');
    clearInterval(HST._timer);
    var jaw = d.soal.map(function (q) { return { id: q.id, j: S.jaw[q.id] === undefined ? '' : S.jaw[q.id], d: S.bantu[q.id] ? 1 : 0 }; });
    T('sesi.selesai', { sesi: d.sesi, jawaban: jaw, durasi: Math.round((Date.now() - S.mulai) / 1000), untuk_bab: ctx.q.untuk || '' }, { sesudah: [['dash.data', {}]] }).then(function (r) {
      HST.hasil = HST.hasil || {}; HST.hasil[r.id] = { r: r, d: d, jaw: S.jaw }; HST._sesi = null; try { sessionStorage.removeItem('sesi_aktif'); } catch (e) { }
      location.hash = '#/hasil/' + r.id;
    }, function (e) { S.kirim = false; if (tb) tb.classList.remove('memuat'); UI.galat(e); });
  }
  ctx.aksi({
    opsi: function (el) { var S = HST._sesi, q2 = S.d.soal[S.i]; if (S.cek[q2.id]) return; S.jaw[q2.id] = el.getAttribute('data-i'); ulang(); },
    tidaktahu: function () { var S = HST._sesi, q2 = S.d.soal[S.i]; if (S.cek[q2.id] || !S.d.tidak_tahu) return; S.jaw[q2.id] = TT; if (S.d.umpan_balik) S.cek[q2.id] = 1; ulang(); },
    periksa: function () { var S = HST._sesi; S.cek[S.d.soal[S.i].id] = 1; ulang(); },
    bantu: function () { var S = HST._sesi; S.bantu[S.d.soal[S.i].id] = 1; ulang(); },
    tanda: function () { var S = HST._sesi, id = S.d.soal[S.i].id; if (S.tanda[id]) delete S.tanda[id]; else S.tanda[id] = 1; ulang(); },
    maju: function () { var S = HST._sesi, rg = rentang(S); S.i = Math.min(rg.b, S.i + 1); ulang(); },
    mundur: function () { var S = HST._sesi, rg = rentang(S); S.i = Math.max(rg.a, S.i - 1); ulang(); },
    ke: function (el) { var S = HST._sesi, rg = rentang(S); S.i = Math.min(rg.b, Math.max(rg.a, +el.getAttribute('data-i'))); ulang(); },
    'akhiri-sesi': function () {
      var S = HST._sesi, d = S.d, rg = rentang(S), kosong = 0, jlpt = d.format === 'JLPT';
      for (var i = rg.a; i <= rg.b; i++) if (S.jaw[d.soal[i].id] === undefined) kosong++;
      UI.yakin(jlpt ? 'Akhiri sesi ini?' : 'Lanjut ke bagian berikutnya?', (kosong ? kosong + ' soal di ' + (jlpt ? 'sesi' : 'bagian') + ' ini belum dijawab. ' : '') + 'Setelah lanjut, kamu tidak bisa kembali ke ' + (jlpt ? 'sesi' : 'bagian') + ' ini.', jlpt ? 'Akhiri sesi' : 'Lanjut', 'hitam').then(function (ok) { if (ok) akhiriSesi(); });
    },
    'lanjut-sesi': function () { clearInterval(HST._timer); mulaiSesiBerikut(); },
    furigana: function () { HST._furigana = HST._furigana === false; tampil(); },
    kirim: function (el) { UI.hentikanAudio(); var S = HST._sesi, kosong = S.d.soal.length - Object.keys(S.jaw).length; if (kosong > 0) UI.yakin('Kumpulkan sekarang?', kosong + ' soal belum dijawab dan akan dihitung salah.', 'Kumpulkan', 'hitam').then(function (ok) { if (ok) kumpulkan(el); }); else kumpulkan(el); },
    keluar: function () { UI.yakin('Keluar dari sesi?', 'Jawabanmu tersimpan di perangkat ini. Buka lagi dari halaman yang sama untuk melanjutkan.', 'Keluar', 'hitam').then(function (ok) { if (ok) { clearInterval(HST._timer); history.length > 1 ? history.back() : (location.hash = '#/beranda'); } }); }
  });
  if (!S || S.kunci !== kunciSesi) {
    var p = { jenis: q.jenis || 'latihan' }; ['id_bab', 'bagian', 'target', 'kompetensi', 'jumlah'].forEach(function (k) { if (q[k]) p[k] = q[k]; });
    return T('sesi.mulai', p).then(function (d) { HST._sesi = { kunci: kunciSesi, uid: Sesi.uid, d: d, jaw: {}, cek: {}, bantu: {}, tanda: {}, putar: {}, i: d.sesi_ujian && d.sesi_ujian.length ? d.sesi_ujian[0].mulai : 0, sk: 0, mulai: Date.now(), mulaiSk: Date.now() }; simpanSesiAktif();
      /* v1.6.0: audio soal sesi ini diambil lebih dulu agar langsung bisa diputar */
      UI.siapkanAudio(d.soal.map(function (x) { return x.audio && x.audio.url; }).filter(Boolean));
      return tampil(); }, function (e) { if (e && e.code === 'KANA_WAJIB') { ctx.el.innerHTML = '<div class="aplikasi"><div class="tengah-kanvas" style="max-width:900px">' + (window.kartuKanaWajib ? kartuKanaWajib(null) : '') + '<a class="tombol" style="margin-top:14px" href="#/beranda">Kembali</a></div></div>'; return; } throw e; });
  }
  return tampil();
} });

Router.daftar('hasil', { judul: 'Hasil', peran: ['siswa', 'admin'], tanpaSegar: true, render: function (ctx) {
  var h = HST.hasil && HST.hasil[ctx.param[0]];
  if (!h) { ctx.el.innerHTML = '<div class="kartu tengah">' + UI.kosong('Hasil sesi ini sudah tersimpan di laporanmu.', 'grafik') + '<a class="tombol hitam" href="#/laporan">Buka laporan</a></div>'; return; }
  var r = h.r, d = h.d, lulus = r.status === 'lulus' || r.status === 'di atas ambang', sim = r.simulasi, coba = Sesi.terkunci(), gr = Sesi.gratis(), babKe = r.naik_bab && r.naik_bab.ke, buka = babKe && (!coba || Sesi.babGratis(babKe));
  var petaSoal = {}; d.soal.forEach(function (q) { petaSoal[q.id] = q; });
  ctx.el.innerHTML = '<div class="judul-hal"><h1>Hasil ' + esc(d.judul) + '</h1></div>' +
    (r.naik_bab ? '<div class="kartu mint baris" style="margin-bottom:20px;gap:14px"><div class="logo-bulat" style="background:#fff">' + ik('piala') + '</div><div style="flex:1"><h3>Selamat! Bab dikuasai 🎉</h3><p class="redup">' + (coba && !buka ? 'Bab berikutnya terbuka setelah aktivasi' : 'Bab berikutnya terbuka') + ': <b>' + esc(r.naik_bab.judul_ke || '-') + '</b></p></div>' + (buka ? '<a class="tombol hitam" href="#/bab/' + esc(babKe) + '">Lanjut belajar</a>' : '') + '</div>' : '') +
    '<div class="grid g3"><div class="kartu tengah"><div style="display:grid;place-items:center">' + UI.cincin(r.nilai, 150, lulus || r.nilai >= r.ambang ? '#22C55E' : '#F59E0B', r.nilai + '%', r.benar + '/' + r.total + ' benar') + '</div><p style="margin-top:10px"><span class="lencana ' + (lulus ? 'hijau' : r.status === 'dijadwalkan ulang' ? 'kuning' : r.status === 'selesai' ? 'biru' : 'merah') + '">' + esc(r.status) + '</span> <span class="lencana abu polos">' + esc(r.mode) + '</span></p><p class="redup kecil" style="margin-top:8px">' + r.durasi_menit + ' menit · ambang ' + r.ambang + '%' + (r.lewat_waktu ? ' · melewati batas waktu' : '') + '</p></div>' +
    '<div class="kartu"><h3 style="margin-bottom:14px">Per kompetensi</h3>' + UI.hbar(r.per_komp.map(function (k) { return { label: k.label + ' (' + k.benar + '/' + k.total + (k.tidak_tahu ? ', ' + k.tidak_tahu + ' belum tahu' : '') + ')', nilai: k.persen }; }), r.ambang) + '<p class="kecil" style="margin-top:10px">' + (r.salah || 0) + ' salah' + (r.tidak_tahu ? ' · <b>' + r.tidak_tahu + ' belum tahu</b> (tidak mengurangi nilai, dijadwalkan dipelajari ulang)' : '') + '</p>' + (r.mode === 'dibantu' ? '<p class="redup kecil" style="margin-top:12px">Jawaban mode dibantu tidak dihitung sebagai penguasaan penuh.</p>' : '') + '</div>' +
    '<div class="kartu lilac tumpuk" style="gap:10px"><h3>Langkah berikutnya</h3>' + (r.remedial_selesai ? '<div class="rekom">' + ik('cek') + '<span>' + r.remedial_selesai + ' soal remedial tuntas dari jadwal SRS.</span></div>' : '') +
    (r.benar < r.total ? '<a class="tombol hitam" href="#/kerjakan?jenis=remedial">' + ik('ulang') + (r.salah ? 'Remedial kesalahan' : 'Pelajari ulang') + '</a>' : '') + (d.id_bab ? '<a class="tombol" href="#/bab/' + esc(d.id_bab) + '">Kembali ke bab</a>' : coba ? '<a class="tombol" href="#/' + (gr && gr.bab && gr.bab[0] ? 'bab/' + esc(gr.bab[0].id) : 'beranda') + '">Kembali ke bab</a>' : '<a class="tombol" href="#/latihan">Kembali ke latihan</a>') + (coba ? '<a class="tombol ' + (d.jenis === 'evaluasi' && lulus ? 'hitam' : 'hantu') + '" href="#/akses">' + ik('gembok') + (d.jenis === 'evaluasi' && lulus ? 'Buka bab berikutnya' : 'Aktivasi akses lifetime') + '</a>' : '<a class="tombol hantu" href="#/laporan">Lihat laporan</a>') + '</div></div>' +
    (sim ? '<div class="kartu" style="margin-top:20px"><div class="baris rata"><h2>Perkiraan skor ' + esc(TARGET_L[d.target] || d.target) + '</h2><span class="lencana ' + (sim.skor.lulus ? 'hijau' : 'kuning') + '">' + esc(sim.skor.label) + '</span></div><div class="grid g3" style="margin-top:16px"><div class="stat"><div class="lbl">Skor perkiraan</div><div class="nil">' + sim.skor.skor + ' <span class="redup" style="font-size:15px">/ ' + sim.skor.maks + '</span></div></div><div class="stat"><div class="lbl">Kesiapan (3 simulasi terakhir)</div><div class="nil">' + esc(sim.kesiapan.status) + '</div></div><div class="stat"><div class="lbl">Ambang lulus</div><div class="nil">' + (sim.skor.ambang || 200) + '</div></div></div>' +
      (sim.skor.grup.length ? '<div class="grid g3" style="margin-top:14px">' + sim.skor.grup.map(function (g) { if (g.tersedia === false) return '<div class="kartu datar" style="opacity:.7"><b>' + esc(g.label) + '</b><div class="angka" style="font-size:20px;font-weight:700;margin:6px 0">Belum tersedia</div><p class="redup kecil">Audio belum lolos uji kenaturalan.</p></div>'; return '<div class="kartu datar"><b>' + esc(g.label) + '</b><div class="angka" style="font-size:24px;font-weight:700;margin:6px 0">' + g.skor + ' / ' + g.maks + '</div><div class="bilah ' + (g.lulus ? 'hijau' : 'merah') + '"><i style="width:' + Math.round(g.skor / g.maks * 100) + '%"></i></div><p class="redup kecil" style="margin-top:6px">Minimal ' + g.min + '</p></div>'; }).join('') + '</div>' : '') +
      '<div style="margin-top:14px">' + UI.hbar(sim.bagian.filter(function (b) { return b.total; }).map(function (b) { return { label: b.id.replace(/_/g, ' ') + ' (' + b.benar + '/' + b.total + ')', nilai: b.persen }; }), 60) + '</div><p class="redup kecil" style="margin-top:12px">' + esc(sim.catatan) + (sim.skor.catatan ? ' ' + esc(sim.skor.catatan) : '') + '</p>' + (sim.skor.alasan ? '<div class="kartu datar" style="margin-top:12px;background:' + (sim.skor.lulus ? 'var(--hijau-bg)' : 'var(--merah-bg)') + ';color:' + (sim.skor.lulus ? 'var(--hijau-ink)' : 'var(--merah-ink)') + '"><b>' + (sim.skor.lulus ? 'Perkiraan lulus' : 'Perkiraan belum lulus') + '</b><p class="kecil" style="margin-top:4px">' + esc(sim.skor.alasan) + '</p></div>' : '') + '</div>' : '') +
    '<div class="kartu" style="margin-top:20px"><h2 style="margin-bottom:14px">Pembahasan</h2><div class="tumpuk" style="gap:12px">' + r.detail.map(function (x, i) {
      var q = petaSoal[x.id] || { q: '', p: [] };
      return '<div class="kartu datar"><div class="baris rata"><b>' + (i + 1) + '. <span class="jp">' + UI.jp(q.q) + '</span></b><span class="lencana ' + (x.benar ? 'hijau' : x.hasil === 'tidak_tahu' ? 'abu' : 'merah') + '">' + (x.benar ? 'Benar' : x.hasil === 'tidak_tahu' ? 'Belum tahu' : 'Salah') + '</span></div><p class="kecil" style="margin-top:8px">Jawabanmu: <b class="jp">' + (x.j === '' ? '—' : x.j === TT ? 'Saya belum tahu' : UI.jp(q.p[+x.j])) + '</b> · Kunci: <b class="jp">' + UI.jp(q.p[+x.kunci]) + '</b></p>' + (x.jelas ? '<p class="redup kecil" style="margin-top:4px">' + esc(x.jelas) + '</p>' : '') + (x.transkrip ? transkripHtml({ audio: { transkrip: x.transkrip } }) : '') + '</div>';
    }).join('') + '</div></div>';
} });

/* ---------- Latihan per bagian ujian + remedial + simulasi */
/* v1.4.0: satu kartu simulasi untuk jalur terpilih — struktur sesi, aturan audio, dan aturan nilai */
function kartuSimulasi(s) {
  var k = s.kesiapan, w = k.status === 'Siap' ? 'hijau' : k.status === 'Hampir' ? 'kuning' : 'abu', jft = s.format === 'JFT', n = s.nilai || {};
  var aturan = jft
    ? [[ik('soal', 'ik-kecil'), s.sesi.length + ' bagian berurutan, ±12–13 soal per bagian'], [ik('jam', 'ik-kecil'), s.menit + ' menit untuk semua bagian'], [ik('headphones', 'ik-kecil'), 'Listening: tekan putar sendiri, rekaman bisa diputar 2 kali'], [ik('grafik', 'ik-kecil'), 'Skor ' + n.skala + ' · lulus ≥ ' + n.lulus + ' · tanpa nilai mati per bagian']]
    : [[ik('soal', 'ik-kecil'), s.sesi.length + ' sesi terpisah dengan jeda istirahat ' + s.jeda_menit + ' menit'], [ik('jam', 'ik-kecil'), s.menit + ' menit (waktu tiap sesi terpisah)'], [ik('headphones', 'ik-kecil'), 'Audio hanya sekali putar; soal terakhir tanpa teks/gambar (即時応答)'], [ik('grafik', 'ik-kecil'), 'Skor ' + n.skala + ' · lulus ≥ ' + n.lulus + ' dan wajib lolos nilai minimum tiap bagian']];
  return '<div style="margin-top:28px" id="simulasi"><div class="baris rata" style="margin-bottom:14px"><h2>Simulasi ujian penuh · ' + esc(s.label) + '</h2><span class="redup kecil">Hasil hanya perkiraan, bukan skor resmi.</span></div>' +
    '<div class="sim-kartu"><div class="sim-kiri"><div class="baris" style="gap:8px;flex-wrap:wrap"><span class="chip">' + (jft ? 'JFT-Basic · CBT' : 'JLPT · ' + esc(s.id)) + '</span><span class="lencana ' + w + '">Kesiapan: ' + esc(k.status) + '</span></div>' +
    '<ul class="sim-aturan">' + aturan.map(function (a) { return '<li>' + a[0] + '<span>' + esc(a[1]) + '</span></li>'; }).join('') + '</ul>' +
    '<ol class="sim-sesi">' + s.sesi.map(function (x) { return '<li><span class="no">' + x.no + '</span><div style="flex:1;min-width:0"><b class="jp">' + UI.jp(x.judul_jp || x.judul) + '</b><small>' + esc(x.judul) + '</small></div><span class="redup kecil">' + x.soal + ' soal' + (jft ? '' : ' · ' + x.menit + ' mnt') + '</span></li>' + (!jft && x.no < s.sesi.length ? '<li class="jeda">' + ik('jam', 'ik-kecil') + 'Istirahat ' + s.jeda_menit + ' menit</li>' : ''); }).join('') + '</ol>' +
    (!jft && n.grup ? '<div class="sim-min">' + n.grup.map(function (g) { return '<span><b>' + esc(g.label) + '</b> 0–' + g.maks + ' · min ' + g.min + '</span>'; }).join('') + '</div>' : '') + '</div>' +
    '<div class="sim-kanan"><p class="redup kecil">' + esc(k.ket) + '</p>' + (s.riwayat && s.riwayat.length ? '<div class="sim-riwayat">' + s.riwayat.map(function (r) { return '<div><span>' + esc(UI.tgl(r.t)) + '</span><b>' + r.skor + '</b><span class="lencana ' + (r.lulus ? 'hijau' : 'kuning') + ' polos">' + (r.lulus ? 'Lulus' : 'Belum') + '</span></div>'; }).join('') + '</div>' : '<p class="redup">Belum pernah simulasi ' + esc(s.label) + '.</p>') +
    '<a class="tombol hitam besar" href="#/kerjakan?jenis=simulasi&target=' + s.id + '">' + ik('jam') + 'Mulai simulasi ' + esc(s.label) + '</a></div></div></div>';
}
/* v1.6.0: tab Latihan yang "Segera hadir" (Pengaturan JALUR_SEGERA, bawaan N3,N2) + SSW */
function jalurSegera() { return String((Sesi.boot && Sesi.boot.setelan && Sesi.boot.setelan.JALUR_SEGERA) || 'N3,N2').toUpperCase().split(/[\s,]+/).filter(Boolean); }
function tabLatihan(aktif, jatuh) {
  var seg = jalurSegera();
  return '<div class="kanan-atas tab-pil biru tab-latihan">' + ['JFT', 'N5', 'N4', 'N3', 'N2', 'SSW'].map(function (t) {
    var label = t === 'JFT' ? 'JFT-Basic' : t === 'SSW' ? 'SSW' : 'JLPT ' + t, n = (jatuh || {})[t] || 0, segera = t === 'SSW' || seg.indexOf(t) >= 0;
    return '<a href="#/latihan?target=' + t + '" class="' + (aktif === t ? 'aktif ' : '') + (segera ? 'segera' : '') + '"' + (segera ? ' title="Segera hadir"' : '') + '>' + label + (segera ? ' <span class="chip-segera kecil">Segera</span>' : n ? ' <span class="titik-angka" title="' + n + ' review jatuh tempo">' + n + '</span>' : '') + '</a>';
  }).join('') + '</div>';
}
/* v1.7.0: menu SSW (Tokutei Ginou) — isi segera hadir */
Router.daftar('ssw', { judul: 'SSW', peran: ['siswa'], render: function (ctx) {
  ctx.el.innerHTML = '<div class="judul-hal"><div><h1>SSW · Tokutei Ginou</h1><p class="redup" style="margin-top:4px;font-size:15px">Persiapan kerja di Jepang lewat visa Specified Skilled Worker.</p></div></div>' +
    '<div class="kartu segera-hadir tengah"><span class="logo-bulat" style="margin:0 auto;background:var(--peach)">' + ik('kerja') + '</span><span class="chip-segera" style="margin-top:12px">Segera hadir</span>' +
    '<h2 style="margin-top:8px">Materi &amp; latihan SSW sedang kami siapkan</h2><p class="redup" style="max-width:560px;margin:8px auto 0">Nantinya berisi latihan ujian keterampilan per bidang kerja (mis. perawatan lansia, pengolahan makanan, pertanian), kosakata dan percakapan di tempat kerja, serta persiapan JFT-Basic.</p>' +
    '<div class="baris" style="justify-content:center;margin-top:18px;gap:10px;flex-wrap:wrap"><a class="tombol hitam" href="#/latihan?target=JFT">Latihan JFT-Basic</a><a class="tombol" href="#/jalur">Lanjut Jalur Belajar</a></div></div>';
} });
/* v1.8.4: menu Flashcard — isi segera hadir (kartu hiragana & katakana sudah ada di Kana Studio) */
Router.daftar('flashcard', { judul: 'Flashcard', peran: ['siswa'], render: function (ctx) {
  ctx.el.innerHTML = '<div class="judul-hal"><div><h1>Flashcard</h1><p class="redup" style="margin-top:4px;font-size:15px">Hafalkan kosakata dan kanji lewat kartu bolak-balik.</p></div></div>' +
    '<div class="kartu segera-hadir tengah"><span class="logo-bulat" style="margin:0 auto;background:var(--lavender)">' + ik('kartu') + '</span><span class="chip-segera" style="margin-top:12px">Segera hadir</span>' +
    '<h2 style="margin-top:8px">Flashcard kosakata &amp; kanji sedang kami siapkan</h2><p class="redup" style="max-width:560px;margin:8px auto 0">Nantinya berisi kartu kosakata dan kanji per bab. Sambil menunggu, kartu hiragana dan katakana sudah bisa dipakai di Kana Studio.</p>' +
    '<div class="baris" style="justify-content:center;margin-top:18px;gap:10px;flex-wrap:wrap"><a class="tombol hitam" href="#/kana">Buka Kana Studio</a><a class="tombol" href="#/jalur">Lanjut Jalur Belajar</a></div></div>';
} });
function latihanSegera(ctx, t) {
  var info = t === 'SSW' ? ['SSW (Tokutei Ginou)', 'Latihan ujian keterampilan kerja per bidang (mis. perawatan lansia, makanan, pertanian) beserta ujian bahasa JFT-Basic. Sedang kami siapkan.'] : ['JLPT ' + t, 'Latihan per bagian dan simulasi JLPT ' + t + ' sedang kami siapkan.'];
  ctx.el.innerHTML = '<div class="judul-hal"><div><h1>Latihan per Bagian Ujian</h1><p class="redup" style="margin-top:4px;font-size:15px">Latihan terarah sesuai kesiapan JLPT, JFT-Basic, dan SSW-mu.</p></div>' + tabLatihan(t) + '</div>' +
    '<div class="kartu segera-hadir tengah"><span class="logo-bulat" style="margin:0 auto;background:var(--peach)">' + ik(t === 'SSW' ? 'kerja' : 'jam') + '</span><span class="chip-segera" style="margin-top:12px">Segera hadir</span><h2 style="margin-top:8px">' + esc(info[0]) + '</h2><p class="redup" style="max-width:520px;margin:8px auto 0">' + esc(info[1]) + '</p><div class="baris" style="justify-content:center;margin-top:18px;gap:10px;flex-wrap:wrap"><a class="tombol hitam" href="#/latihan?target=N5">Latihan JLPT N5</a><a class="tombol" href="#/latihan?target=JFT">Latihan JFT-Basic</a></div></div>';
}
Router.daftar('latihan', { judul: 'Latihan', peran: ['siswa'], muat: function (q) { var t = q && q.target; if (t && (t === 'SSW' || jalurSegera().indexOf(t) >= 0)) return []; return [['praktik.data', t ? { target: t } : {}], ['kana.status', {}]]; }, render: function (ctx) {
  if (ctx.q.target && (ctx.q.target === 'SSW' || jalurSegera().indexOf(ctx.q.target) >= 0)) return latihanSegera(ctx, ctx.q.target);
  var p = ctx.q.target ? { target: ctx.q.target } : {};
  return Promise.all([Q('praktik.data', p), Q('kana.status', {}).catch(function () { return null; })]).then(function (rr) {
    var d = rr[0], ks = rr[1];
    if (ctx.basi()) return;
    if (!ctx.q.target && jalurSegera().indexOf(d.target) >= 0) return latihanSegera(ctx, d.target);
    var warnaAkurasi = { lavender: 'var(--a-ungu2)', peach: '#9A4B0B', blue: 'var(--a-biru)', pink: 'var(--ink)', mint: 'var(--ink)' };
    var bg = { lavender: 'var(--lavender)', peach: 'var(--peach)', blue: 'var(--biru)', pink: 'var(--pink)', mint: 'var(--mint)' };
    ctx.el.innerHTML = '<div class="judul-hal"><div><h1>Latihan per Bagian Ujian</h1><p class="redup" style="margin-top:4px;font-size:15px">Latihan terarah sesuai kesiapan JLPT, JFT-Basic, dan SSW-mu.</p></div>' + tabLatihan(d.target, d.jatuh_per_jalur) + '</div>' +
      (ks && !ks.kana_ready && window.kartuKanaStudio ? '<div style="margin-bottom:18px">' + kartuKanaStudio(ks, { pra: true }) + '</div>' : '') +
      '<div class="bagian-grid">' + d.kartu.map(function (k) { return '<div class="bagian' + (k.rekomendasi ? ' rekomendasi' : '') + '" style="background:' + bg[k.warna] + '"><div class="baris">' + (k.rekomendasi ? '<span class="lencana-rek">' + ik('sparkle', 'ik-kecil') + 'Disarankan</span>' : '<span class="ik">' + ik(k.ikon) + '</span>') + '<span class="chip" style="border:0;color:' + warnaAkurasi[k.warna] + '">' + (k.akurasi === null ? 'Belum ada data' : k.akurasi + '% akurasi') + '</span></div><h3>' + esc(k.judul) + '</h3><p>' + esc(k.ket) + '</p><a class="tombol ' + (k.rekomendasi ? 'hitam' : '') + ' besar" style="align-self:flex-start;' + (k.rekomendasi ? '' : 'border:0') + '" href="#/kerjakan?jenis=bagian&bagian=' + k.id + '&target=' + d.target + '">Mulai latihan ' + ik('panah-kanan') + '</a></div>'; }).join('') + '</div>' +
      '<div class="remedial-panel"><div class="baris rata" style="gap:14px"><div class="baris" style="gap:14px;flex:1;min-width:240px"><span class="logo-bulat" style="width:50px;height:50px;background:var(--lavender);color:var(--a-ungu2)">' + ik('otak') + '</span><div><h2>Remedial & Spaced Repetition · ' + esc(TARGET_L[d.target] || d.target) + '</h2><p class="redup">Soal yang masih salah di jalur ' + esc(TARGET_L[d.target] || d.target) + ' saja, dikelompokkan per kompetensi. ' + d.jatuh_tempo + ' jatuh tempo hari ini.</p></div></div><a class="tombol hitam besar" href="#/kerjakan?jenis=review&target=' + d.target + '">' + ik('main') + 'Mulai review</a></div>' +
      (d.remedial.length ? '<div class="grid g2" style="margin-top:20px">' + d.remedial.map(function (g, i) { return '<div class="kartu"><div class="baris rata"><span class="lencana ' + (i % 2 ? 'ungu' : 'peach') + ' polos">' + esc(g.judul) + '</span><span class="redup kecil">' + g.item.length + ' soal</span></div>' + g.item.slice(0, 4).map(function (x) { return '<div class="remedial-i"><span class="jp">' + esc(x.teks) + '</span><span class="lencana ' + (x.jenis === 'telat' ? 'merah' : x.jenis === 'hari' ? 'kuning' : 'biru') + ' polos">' + esc(x.jatuh) + '</span></div>'; }).join('') + '<a class="tombol kecil" style="margin-top:8px" href="#/kerjakan?jenis=remedial&target=' + d.target + '&kompetensi=' + esc(g.komp) + '">Remedial ' + esc(LABEL_K[g.komp] || '') + '</a></div>'; }).join('') + '</div>' : '<p class="redup" style="margin-top:16px">Belum ada soal remedial. Kesalahan dari latihan akan muncul di sini dengan jadwal ulang otomatis.</p>') + '</div>' +
      d.simulasi.map(kartuSimulasi).join('');
    if (ctx.q.simulasi) ctx.nanti(function () { var s = document.getElementById('simulasi'); if (s) s.scrollIntoView({ behavior: 'smooth' }); });
  });
} });

/* ---------- AI Sensei */
Router.daftar('sensei', { judul: 'AI Sensei', peran: ['siswa', 'admin'], tanpaSegar: true, render: function (ctx) {
  var st = ctx.st; st.tab = st.tab || 'tanya';
  ctx.el.innerHTML = '<div class="judul-hal"><h1>AI Sensei</h1><div class="kanan-atas segmen">' + [['tanya', 'Tanya'], ['koreksi', 'Koreksi kalimat'], ['analisis', 'Analisis kesalahan']].map(function (t) { return '<button data-aksi="tab" data-t="' + t[0] + '" class="' + (st.tab === t[0] ? 'aktif' : '') + '">' + t[1] + '</button>'; }).join('') + '</div></div>' +
    '<div class="dua-kolom"><div id="area"></div><div class="tumpuk"><div class="kartu mint"><div style="border-radius:18px;overflow:hidden">' + UI.maskot() + '</div><h3 style="margin-top:14px">Sensei Fukurō</h3><p class="redup" style="margin-top:6px">Menjelaskan materi, mengoreksi kalimat bebas, dan menganalisis pola kesalahanmu. Jawaban yang sering ditanyakan disimpan sehingga tidak memotong kuota.</p></div><div class="kartu lilac"><b>Aturan kuota</b><p class="redup kecil" style="margin-top:6px">Maks. ' + esc((Sesi.boot && Sesi.boot.setelan && Sesi.boot.setelan.AI_KUOTA_SISWA) || 5) + ' pertanyaan baru per hari. Saat kuota habis atau AI tidak tersedia, Sensei menjawab dari materi tersimpan dan belajar tetap berjalan.</p></div></div></div>';
  var area = ctx.el.querySelector('#area');
  if (st.tab === 'tanya') { area.innerHTML = htmlPanelSensei('Tanyakan apa saja tentang bahasa Jepang').replace('data-aksi="sembunyi"', 'hidden'); ctx.nanti(function () { var p = area.querySelector('#panel-sensei'); p.style.height = 'min(720px, calc(100vh - 220px))'; p.style.position = 'static'; ChatSensei(p, {}); }); }
  if (st.tab === 'koreksi') area.innerHTML = '<div class="kartu tumpuk"><h2>Koreksi kalimat bebas</h2><p class="redup">Tulis kalimat bahasa Jepang. Sensei menilai, memperbaiki, dan menjelaskan.</p><div class="isian"><label>Tugas (opsional)</label><input id="tugas" placeholder="Contoh: perkenalkan diri dengan pola ～は～です"></div><div class="isian"><label>Kalimatmu</label><textarea id="kal" class="jp" rows="4" placeholder="わたしは ブディ です。"></textarea></div><button class="tombol hitam" data-aksi="koreksi">' + ik('robot') + 'Koreksi</button><div id="hk"></div></div>';
  if (st.tab === 'analisis') { area.innerHTML = '<div class="kartu tumpuk"><h2>Analisis pola kesalahan</h2><p class="redup">Sensei membaca kesalahan yang masih aktif dan memberi 3 langkah latihan. Maksimal 1 analisis AI per hari; selebihnya memakai ringkasan tersimpan.</p><button class="tombol hitam" data-aksi="analisis">' + ik('sparkle') + 'Analisis sekarang</button><div id="ha"></div></div>'; Q('ai.status', {}).then(function (s) { if (s.catatan && !ctx.basi()) { var h = ctx.el.querySelector('#ha'); if (h) h.innerHTML = '<div class="kartu lilac" style="white-space:pre-wrap;margin-top:6px"><b>Catatan terakhir (' + esc(String(s.tgl_catatan).slice(0, 10)) + ')</b><br>' + esc(s.catatan) + '</div>'; } }).catch(function () { }); }
  ctx.aksi({
    tab: function (b) { st.tab = b.getAttribute('data-t'); Router.tampilkan({ diam: true }); },
    koreksi: function (b) { var k = ctx.el.querySelector('#kal').value.trim(); if (!k) return UI.toast('Tulis kalimatnya dulu.'); b.classList.add('memuat'); T('ai.koreksi', { kalimat: k, tugas: ctx.el.querySelector('#tugas').value }).then(function (r) { b.classList.remove('memuat'); ctx.el.querySelector('#hk').innerHTML = '<div class="kartu lilac">' + (r.nilai !== null && r.nilai !== undefined ? '<div class="baris"><span class="lencana ' + (r.nilai >= 80 ? 'hijau' : 'kuning') + '">Nilai ' + esc(r.nilai) + '</span>' + (r.perbaikan ? '<b class="jp" style="font-size:19px">' + UI.jp(r.perbaikan) + '</b>' : '') + '</div>' : '') + '<p style="margin-top:8px;white-space:pre-wrap">' + esc(r.penjelasan) + '</p>' + (r.sisa !== null && r.sisa !== undefined ? '<small class="redup">Sisa kuota hari ini: ' + r.sisa + '</small>' : '') + '</div>'; }, function (e) { b.classList.remove('memuat'); UI.galat(e); }); },
    analisis: function (b) { b.classList.add('memuat'); T('ai.analisis', {}).then(function (r) { b.classList.remove('memuat'); ctx.el.querySelector('#ha').innerHTML = '<div class="kartu lilac"><div class="baris" style="margin-bottom:10px">' + r.ringkasan.map(function (x) { return '<span class="lencana ' + (x.skor >= 80 ? 'hijau' : 'kuning') + '">' + esc(x.label) + ' ' + x.skor + '%</span>'; }).join('') + '</div><p style="white-space:pre-wrap">' + esc(r.catatan) + '</p><small class="redup">' + esc(r.sumber === 'aturan' ? 'Ringkasan otomatis (tanpa AI)' : r.sumber === 'riwayat' ? 'Analisis tersimpan hari ini' : 'AI Sensei · ' + r.sumber) + '</small></div>'; }, function (e) { b.classList.remove('memuat'); UI.galat(e); }); }
  });
} });

/* ---------- Jadwal */
Router.daftar('jadwal', { judul: 'Jadwal', peran: ['siswa'], muat: function () { return [['jadwal.data', {}]]; }, render: function (ctx) {
  return Q('jadwal.data').then(function (d) {
    if (ctx.basi()) return;
    ctx.el.innerHTML = '<div class="judul-hal"><h1>Jadwal Belajar</h1><div class="kanan-atas"><span class="chip" style="height:40px">' + ik('api') + d.streak + ' hari beruntun</span></div></div>' +
      '<div class="dua-kolom"><div class="tumpuk"><div class="kartu"><div class="baris rata" style="margin-bottom:14px"><h2>Hari ini</h2><span class="redup">' + UI.tglPanjang() + '</span></div><div class="tumpuk" style="gap:10px">' + d.hari_ini.map(function (j) { return '<a class="jadwal-i" href="' + esc(j.href) + '">' + ik(j.ikon === 'repeat' ? 'ulang' : j.ikon) + '<span>' + esc(j.judul) + '</span><span class="j">' + esc(j.jam) + '</span></a>'; }).join('') + '</div></div>' +
      '<div class="kartu"><h2 style="margin-bottom:14px">7 hari ke depan</h2><div class="grid" style="grid-template-columns:repeat(7,minmax(0,1fr));gap:8px">' + d.minggu.map(function (m, i) { return '<div class="stat tengah" style="padding:12px 4px;' + (i === 0 ? 'background:var(--ink);color:#fff' : m.ujian ? 'background:var(--peach)' : '') + '"><div class="kecil" style="opacity:.75">' + esc(m.hari.slice(0, 3)) + '</div><div class="angka" style="font-size:22px;font-weight:700">' + m.tanggal + '</div><div class="kecil">' + (m.ujian ? 'Ujian' : m.review ? m.review + ' review' : '—') + '</div></div>'; }).join('') + '</div></div>' +
      '<div class="kartu lavender"><div class="baris rata"><h2>Durasi belajar</h2><span class="chip">Total ' + d.tujuh_hari.reduce(function (a, b) { return a + b.menit; }, 0) + ' menit</span></div><p class="redup">Aktivitas 7 hari terakhir</p><div style="margin-top:16px">' + UI.vbar(d.tujuh_hari.map(function (x) { var dd = UI.tglD(x.tgl); return { label: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'][dd.getDay()], nilai: x.menit }; }), 'menit') + '</div></div></div>' +
      '<div class="tumpuk"><div class="hitung-mundur"><div style="flex:1"><span class="chip" style="border:0">Target</span><h2 style="margin-top:12px">' + esc(d.target_label) + '</h2><div class="ungu">' + (d.tgl_ujian ? UI.tgl(d.tgl_ujian) + ' · ' + Math.max(0, d.sisa_hari) + ' hari lagi' : 'Tanpa tanggal ujian') + '</div><div class="redup kecil" style="margin-top:6px">Target harian: ' + d.target_harian + ' unit</div></div></div>' +
      '<form class="kartu form" id="f-jadwal"><h3>Atur jadwal & target</h3>' + UI.isian('target', 'Target', { nilai: d.target, pilihan: Object.keys(TARGET_L).map(function (k) { return [k, TARGET_L[k]]; }) }) + UI.isian('tgl_ujian', 'Tanggal ujian (kosongkan bila belum ada)', { tipe: 'date', nilai: d.tgl_ujian }) + UI.isian('jam_belajar', 'Jam belajar', { tipe: 'time', nilai: d.jam_belajar }) +
      '<div class="isian"><label>Menit belajar per hari: <b id="mnt">' + d.menit_harian + '</b></label><input type="range" name="menit_harian" min="10" max="120" step="5" value="' + d.menit_harian + '" oninput="document.getElementById(\'mnt\').textContent=this.value"></div><button class="tombol hitam" type="submit">Simpan</button></form></div></div>';
    var f = ctx.el.querySelector('#f-jadwal');
    f.onsubmit = function (e) { e.preventDefault(); var tb = f.querySelector('button'); tb.classList.add('memuat'); T('siswa.pengaturan', UI.form(f), { sesudah: [['jadwal.data', {}], ['auth.boot', {}]], lengkap: true }).then(function (r) { if (r.sesudah && r.sesudah[1].ok) { Sesi.terapkanBoot(r.sesudah[1].data); Shell.perbarui(); } UI.toast('Jadwal disimpan. Target harian: ' + r.data.target_harian + ' unit', 'ok'); ctx.muatUlang(); }, function (er) { tb.classList.remove('memuat'); UI.tampilGalat(f, er); }); };
  });
} });

/* ---------- Laporan perkembangan (siswa sendiri / admin per siswa) */
Router.daftar('laporan', { judul: 'Laporan', peran: ['siswa', 'admin'], muat: function (q) { return [['laporan.data', q && q.id_siswa ? { id_siswa: q.id_siswa } : {}]]; }, render: function (ctx) {
  var p = ctx.q.id_siswa ? { id_siswa: ctx.q.id_siswa } : {};
  return Q('laporan.data', p).then(function (d) {
    if (ctx.basi()) return;
    if (d.terkunci) { ctx.el.innerHTML = '<div class="judul-hal"><h1>Laporan</h1></div>' + kartuTerkunci(d.akses) + '<div style="margin-top:20px;max-width:640px">' + kartuPlacement(d.placement, null) + '</div>'; return; }
    var st = ctx.st; st.f = st.f || { q: '', status: 'semua', jenis: '', komp: '', mode: '', dari: '', sampai: '', level: '' };
    var warnaDonut = ['#EF4444', '#F59E0B', '#7C5CFA', '#3B82F6', '#22C55E', '#8B5A2B', '#F472B6'];
    var nilai = d.nilai, naik = nilai.length > 1 ? nilai[nilai.length - 1].n - nilai[0].n : 0;
    function baris() {
      var f = st.f, q = f.q.toLowerCase();
      return d.rows.filter(function (r) {
        if (q && JSON.stringify(r).toLowerCase().indexOf(q) < 0) return false;
        if (f.status === 'lulus' && r.status !== 'lulus') return false; if (f.status === 'belum' && r.status !== 'belum lulus') return false; if (f.status === 'ulang' && r.status !== 'dijadwalkan ulang') return false;
        if (f.jenis && r.jenis_id !== f.jenis) return false; if (f.komp && r.kompetensi_id !== f.komp) return false; if (f.mode && r.mode !== f.mode) return false; if (f.level && r.level !== f.level) return false;
        if (f.dari && r.tgl.slice(0, 10) < f.dari) return false; if (f.sampai && r.tgl.slice(0, 10) > f.sampai) return false;
        return true;
      });
    }
    function tabel() {
      var rows = baris();
      return '<div class="tabel-wrap hp-kartu"><table class="tabel tabel-hp"><thead><tr><th>Tanggal</th><th>Bab / subbab</th><th>Jenis</th><th>Kompetensi</th><th>Nilai</th><th>Mode</th><th>Salah</th><th>Belum tahu</th><th>Durasi</th><th>Status</th></tr></thead><tbody>' +
        (rows.length ? rows.map(function (r) { return '<tr><td data-l="Tanggal">' + esc(r.tgl) + '</td><td class="utama-hp" data-l="Bab"><span class="potong" style="display:inline-block">' + esc(r.bab) + '</span></td><td data-l="Jenis">' + esc(r.jenis) + '</td><td data-l="Kompetensi">' + esc(r.kompetensi) + '</td><td data-l="Nilai"><span><b class="angka" style="color:' + (r.nilai >= d.ambang ? 'var(--hijau-ink)' : 'var(--merah-ink)') + '">' + r.nilai + '</b> / 100</span></td><td data-l="Mode">' + esc(r.mode) + '</td><td data-l="Salah">' + r.salah + '</td><td data-l="Belum tahu">' + (r.tidak_tahu || 0) + '</td><td data-l="Durasi">' + r.durasi + ' mnt</td><td data-l="Status"><span class="lencana ' + (r.status === 'lulus' ? 'hijau' : r.status === 'belum lulus' ? 'merah' : r.status === 'dijadwalkan ulang' ? 'kuning' : 'biru') + '">' + esc(r.status) + '</span></td></tr>'; }).join('') : '<tr><td colspan="10">' + UI.kosong('Tidak ada data sesuai filter.') + '</td></tr>') + '</tbody></table></div><p class="redup kecil" style="margin-top:8px">' + rows.length + ' dari ' + d.rows.length + ' sesi</p>';
    }
    var k = d.kesiapan;
    ctx.el.innerHTML = '<div class="judul-hal"><div><h1>Laporan Perkembangan</h1><p class="redup" style="margin-top:4px">' + ik('topi', 'ik-kecil') + ' Siswa: <b>' + esc(d.siswa.nama) + '</b> · Level ' + esc(d.siswa.level) + ' · ' + esc(d.siswa.target) + '</p></div><div class="kanan-atas no-print"><button class="tombol hitam besar" data-aksi="pdf">' + ik('dok') + 'Export PDF</button><button class="tombol besar" data-aksi="xlsx">' + ik('grafik') + 'Export Excel</button></div></div>' +
      '<div class="grid g2"><div class="kartu"><div class="baris rata" style="margin-bottom:4px"><div><h3>Penguasaan per kompetensi</h3><p class="redup kecil">Target kelulusan: ' + d.ambang + '%</p></div><span class="chip" style="background:var(--biru);border:0;color:var(--a-biru)">' + d.kompetensi.length + ' kompetensi</span></div>' + (d.kompetensi.length ? UI.hbar(d.kompetensi.map(function (x) { return { label: x.label, nilai: x.skor, warna: UI.WARNA_K[x.k] }; }), d.ambang) : UI.kosong('Belum ada data. Kerjakan placement test atau latihan.')) + '</div>' +
      '<div class="kartu biru"><div class="baris rata"><div><h3>Perkembangan nilai</h3><p class="redup kecil">Evaluasi, latihan & simulasi terakhir</p></div>' + (nilai.length > 1 ? '<span class="chip" style="color:' + (naik >= 0 ? 'var(--hijau-ink)' : 'var(--merah-ink)') + ';border:0">' + ik('tren') + (naik >= 0 ? '+' : '') + naik + '</span>' : '') + '</div><div style="margin-top:12px">' + UI.grafikGaris(nilai.map(function (x) { return x.n; }), nilai.map(function (x) { return UI.tgl(x.t).slice(0, 6); }), { ambang: d.ambang, aria: 'Perkembangan nilai' }) + '</div></div>' +
      '<div class="kartu pink"><h3>Kesalahan per kompetensi</h3><p class="redup kecil">Distribusi soal yang perlu perbaikan</p><div class="donut-wrap" style="margin-top:14px">' + (d.kesalahan.length ? UI.donut(d.kesalahan.map(function (x, i) { return { label: x.label, nilai: x.jumlah, warna: warnaDonut[i % warnaDonut.length] }; }), String(d.kesalahan.reduce(function (a, b) { return a + b.jumlah; }, 0)), 'Kesalahan') + '<div class="legenda-v" style="flex:1">' + d.kesalahan.map(function (x, i) { return '<div><i style="background:' + warnaDonut[i % warnaDonut.length] + '"></i>' + esc(x.label) + '<b>' + x.jumlah + '</b></div>'; }).join('') + '</div>' : '<p class="redup">Belum ada kesalahan tercatat.</p>') + '</div></div>' +
      '<div class="kartu lavender"><div class="baris rata"><div><h3>Durasi belajar</h3><p class="redup kecil">Aktivitas 7 hari terakhir</p></div><span class="chip" style="border:0">Total ' + UI.jamFmt(d.total_menit_7 / 60) + '</span></div><div style="margin-top:16px">' + UI.vbar(d.durasi.map(function (x) { return { label: x.label, nilai: x.menit }; }), 'menit') + '</div></div></div>' +
      '<div class="grid g4" style="margin-top:20px"><div class="kartu mint"><div class="baris rata"><span class="redup">Retensi materi</span>' + ik('otak') + '</div><div class="angka" style="font-size:30px;font-weight:700;margin-top:6px">' + (d.retensi_rata === null ? '–' : d.retensi_rata + '%') + '</div><span class="redup kecil">' + d.retensi.length + ' tes retensi</span></div>' +
      '<div class="kartu peach"><div class="baris rata"><span class="redup">Remedial</span>' + ik('peringatan') + '</div><div class="angka" style="font-size:30px;font-weight:700;margin-top:6px">' + d.remedial.aktif + ' aktif</div><span class="redup kecil">' + d.remedial.selesai + ' selesai</span></div>' +
      '<div class="kartu lilac" style="grid-column:span 2"><div class="baris rata"><h3>Kesiapan ' + esc(k.label) + '</h3><span class="lencana ' + (k.status === 'Siap' ? 'hijau' : k.status === 'Hampir' ? 'kuning' : 'abu') + '">' + esc(k.status) + '</span></div><div style="margin-top:12px">' + UI.hbar(k.bagian.map(function (b) { return { label: b.label, nilai: b.persen }; }), k.bagian[0] ? k.bagian[0].ambang : 60) + '</div><p class="redup kecil" style="margin-top:10px">' + esc(k.ket) + ' ' + esc(k.catatan) + '</p></div></div>' +
      '<div class="grid g2" style="margin-top:20px"><div class="kartu" style="background:linear-gradient(135deg,#F7F4FF,#EDE6FF)"><div class="baris" style="gap:12px"><span class="logo-bulat" style="width:46px;height:46px;background:#fff;color:var(--a-ungu2)">' + ik('sparkle') + '</span><div><span class="redup kecil" style="color:var(--a-ungu2)">Rekomendasi berikutnya</span><h3>Fokus pembelajaran</h3></div></div><ol style="margin:12px 0 16px 18px;padding:0;display:grid;gap:6px">' + d.rekomendasi.map(function (r) { return '<li class="jp" style="font-family:var(--f-teks)">' + esc(r) + '</li>'; }).join('') + '</ol>' + (Sesi.admin() ? '' : '<a class="tombol ungu penuh" href="#/kerjakan?jenis=remedial">Mulai latihan sekarang ' + ik('panah-kanan') + '</a>') + '</div>' +
      '<div class="kartu"><h3 style="margin-bottom:12px">Kesalahan per tipe</h3>' + (d.kesalahan_tipe.length ? d.kesalahan_tipe.map(function (t) { return '<div class="baris rata" style="padding:8px 0;border-bottom:1px solid var(--garis)"><span>' + esc(t.tipe) + '</span><b class="angka">' + t.jumlah + '×</b></div>'; }).join('') : '<p class="redup">Belum ada.</p>') +
        '<h3 style="margin:18px 0 8px">"Saya belum tahu" per kompetensi</h3><p class="redup kecil">Dipisah dari jawaban salah: topik ini dipelajari ulang, bukan dianggap kesalahan.</p>' + ((d.tidak_tahu || []).length ? d.tidak_tahu.map(function (t) { return '<div class="baris rata" style="padding:8px 0;border-bottom:1px solid var(--garis)"><span>' + esc(t.label) + '</span><b class="angka">' + t.jumlah + '×</b></div>'; }).join('') : '<p class="redup" style="margin-top:6px">Belum ada.</p>') + '</div></div>' + (d.placement ? '<div style="margin-top:20px">' + kartuPlacement(d.placement, null) + '</div>' : '') +
      '<div style="margin-top:28px"><div class="baris rata" style="margin-bottom:12px"><h2>Riwayat evaluasi & nilai</h2><span class="redup">' + d.rows.length + ' sesi</span></div>' +
      '<div class="baris no-print" style="margin-bottom:12px"><div class="cari" style="flex:1;min-width:220px">' + ik('cari') + '<input id="f-q" placeholder="Cari bab, jenis, kompetensi…" value="' + esc(st.f.q) + '"></div><button class="tombol" data-aksi="filter-lanjut">' + ik('filter') + 'Filter</button></div>' +
      '<div class="tab-pil no-print" style="margin-bottom:14px">' + [['semua', 'Semua'], ['lulus', 'Lulus'], ['belum', 'Belum lulus'], ['ulang', 'Dijadwalkan ulang']].map(function (x) { return '<button data-aksi="status" data-s="' + x[0] + '" class="' + (st.f.status === x[0] ? 'aktif' : '') + '" style="' + (st.f.status === x[0] ? 'background:var(--a-biru);border-color:var(--a-biru)' : '') + '">' + x[1] + '</button>'; }).join('') + '</div><div id="tabel">' + tabel() + '</div></div>';
    var cari = ctx.el.querySelector('#f-q');
    cari.oninput = debounce(function () { st.f.q = cari.value; ctx.el.querySelector('#tabel').innerHTML = tabel(); }, 150);
    ctx.aksi({
      status: function (b) { st.f.status = b.getAttribute('data-s'); ctx.el.querySelectorAll('[data-aksi=status]').forEach(function (x) { var a = x === b; x.classList.toggle('aktif', a); x.style.cssText = a ? 'background:var(--a-biru);border-color:var(--a-biru)' : ''; }); ctx.el.querySelector('#tabel').innerHTML = tabel(); },
      'filter-lanjut': function () {
        var f = st.f;
        UI.modal({ judul: 'Filter riwayat', isi: '<div class="form" id="ff"><div class="grid g2">' + UI.isian('dari', 'Dari tanggal', { tipe: 'date', nilai: f.dari }) + UI.isian('sampai', 'Sampai tanggal', { tipe: 'date', nilai: f.sampai }) + '</div><div class="grid g2">' +
          UI.isian('level', 'Level', { nilai: f.level, pilihan: [['', 'Semua'], 'N5', 'N4', 'N3'] }) + UI.isian('jenis', 'Jenis', { nilai: f.jenis, pilihan: [['', 'Semua'], ['evaluasi', 'Evaluasi'], ['latihan', 'Latihan'], ['remedial', 'Remedial'], ['retensi', 'Retensi'], ['review', 'Review'], ['bagian', 'Per bagian'], ['simulasi', 'Simulasi'], ['placement', 'Placement']] }) + '</div><div class="grid g2">' +
          UI.isian('komp', 'Kompetensi', { nilai: f.komp, pilihan: [['', 'Semua']].concat(Object.keys(LABEL_K).map(function (x) { return [x, LABEL_K[x]]; })) }) + UI.isian('mode', 'Mode', { nilai: f.mode, pilihan: [['', 'Semua'], ['mandiri', 'Mandiri'], ['dibantu', 'Dibantu']] }) + '</div></div>',
          tombol: [{ label: 'Reset', aksi: function () { Object.assign(f, { dari: '', sampai: '', level: '', jenis: '', komp: '', mode: '' }); ctx.el.querySelector('#tabel').innerHTML = tabel(); } }, { label: 'Terapkan', kelas: 'hitam', aksi: function (m) { Object.assign(f, UI.form(m.querySelector('#ff'))); ctx.el.querySelector('#tabel').innerHTML = tabel(); } }] });
      },
      pdf: function (b) {
        b.classList.add('memuat');
        Q('laporan.pdf', p, { paksa: true }).then(function (r) { b.classList.remove('memuat'); if (r.data) { UI.unduh(r.nama, r.data, 'application/pdf'); UI.toast('PDF diunduh', 'ok'); } else { UI.toast('Mode demo: gunakan "Simpan sebagai PDF" di dialog cetak.'); setTimeout(function () { window.print(); }, 300); } }, function (e) { b.classList.remove('memuat'); UI.galat(e); });
      },
      xlsx: function (b) {
        b.classList.add('memuat');
        UI.muatSkrip('js/xlsx.js').then(function () {
          var rows = baris();
          var blob = XLSX_MINI.buat([
            { nama: 'Riwayat', baris: [['Tanggal', 'Bab/Subbab', 'Level', 'Jenis', 'Kompetensi', 'Nilai', 'Mode', 'Salah', 'Belum tahu', 'Durasi (menit)', 'Status']].concat(rows.map(function (r) { return [r.tgl, r.bab, r.level, r.jenis, r.kompetensi, r.nilai, r.mode, r.salah, r.tidak_tahu || 0, r.durasi, r.status]; })) },
            { nama: 'Kompetensi', baris: [['Kompetensi', 'Skor (%)', 'Jumlah data', 'Tingkat']].concat(d.kompetensi.map(function (k) { return [k.label, k.skor, k.jumlah, k.tingkat]; })) },
            { nama: 'Kesalahan', baris: [['Tipe', 'Jumlah']].concat(d.kesalahan_tipe.map(function (t) { return [t.tipe, t.jumlah]; })) },
            { nama: 'Ringkasan', baris: [['Siswa', d.siswa.nama], ['Level', d.siswa.level], ['Target', d.siswa.target], ['Retensi rata-rata', d.retensi_rata === null ? '-' : d.retensi_rata], ['Remedial aktif', d.remedial.aktif], ['Remedial selesai', d.remedial.selesai], ['Durasi 7 hari (menit)', d.total_menit_7], ['Kesiapan', k.label + ': ' + k.status], ['Catatan', k.catatan], ['Dibuat', d.dibuat]].concat(d.rekomendasi.map(function (r, i) { return ['Rekomendasi ' + (i + 1), r]; })) }
          ]);
          UI.unduh('Laporan-' + d.siswa.nama.replace(/\s+/g, '-') + '-' + UI.hariIni() + '.xlsx', blob); b.classList.remove('memuat'); UI.toast('Excel diunduh', 'ok');
        }, function (e) { b.classList.remove('memuat'); UI.galat(e); });
      }
    });
    if (ctx.q.ekspor) ctx.nanti(function () { UI.toast('Pilih Export PDF atau Export Excel.'); });
  });
} });

/* ---------- Tagihan siswa */
/* ---------- v1.6.0 Aktivasi akses lifetime: 1 kode unik untuk 1 akun, sekali pakai, berlaku selamanya */
Router.daftar('akses', { judul: 'Aktivasi', peran: ['siswa'], muat: function () { return [['aktivasi.data', {}], ['landing.data', {}]]; }, render: function (ctx) {
  return Promise.all([Q('aktivasi.data', {}), Q('landing.data', {}).catch(function () { return null; })]).then(function (rr) {
    if (ctx.basi()) return;
    /* v1.8.4: rekening tidak lagi ditampilkan; pembelian lewat form OrderHero yang sama dengan halaman promosi (Studio Landing → Harga) */
    var d = rr[0], hrg = landingGabung(rr[1]).harga, form = hrg.form_aktif === false ? '' : lpFormUrl(hrg.form);
    var cara = String(d.cara_beli || ''); if (/rekening/i.test(cara)) cara = form ? 'Isi form pembayaran, lalu selesaikan pembayarannya. Setelah pembayaran diterima, kamu mendapat kode akses untuk dimasukkan di halaman ini.' : 'Hubungi CS lewat WhatsApp untuk membeli. Setelah pembayaran diterima, kamu mendapat kode akses untuk dimasukkan di halaman ini.';
    var me = Sesi.me || {}, aktif = d.kode, demo = d.akses && d.akses.demo, nomor = CS.hp62(d.cs_wa);
    var pesanBeli = 'Halo CS ' + ((Sesi.boot && Sesi.boot.lembaga) || 'Nalar') + ', saya ingin membeli akses lifetime (' + UI.rp(d.harga) + '). Nama: ' + (me.nama || '-') + ', email: ' + (me.email || '-') + '.';
    ctx.el.innerHTML = '<div class="judul-hal"><div><h1>Aktivasi</h1><p class="redup" style="margin-top:4px;font-size:15px">Akses lifetime: sekali bayar, 1 kode untuk 1 akun, berlaku selamanya.</p></div></div>' +
      '<div class="grid g2 aktivasi" style="align-items:start">' +
      (aktif ? '<div class="kartu mint tumpuk" style="gap:10px"><span class="logo-bulat" style="background:#fff;color:var(--a-hijau,#16A34A)">' + ik('cek') + '</span><h2>Akses lifetime aktif</h2><p class="redup">Semua materi, latihan, simulasi, AI Sensei, dan laporan terbuka selamanya untuk akun <b>' + esc(me.email || '') + '</b>.</p><div class="kode-aktif"><small class="redup">Kode akses</small><b class="mono">' + esc(aktif.kode) + '</b><small class="redup">Diaktifkan ' + esc(String(aktif.dipakai_pada || '').slice(0, 16)) + '</small></div><a class="tombol hitam" href="#/jalur">' + ik('buku') + 'Lanjut belajar</a></div>'
        : '<form class="kartu form tumpuk" id="f-kode" style="gap:12px"><span class="logo-bulat" style="background:var(--lavender);color:var(--a-ungu2)">' + ik('gembok') + '</span><h2>Masukkan kode akses</h2>' +
          (demo ? '<p class="kartu datar kecil" style="padding:10px 12px">Mode Demo sedang aktif: semua materi terbuka untuk sementara. Masukkan kode agar akses tetap terbuka saat Mode Demo dimatikan.</p>' : '<p class="redup">Kode dikirim setelah pembayaran diterima. Begitu dimasukkan, kode terkunci ke akun ini dan tidak bisa dipakai akun lain.</p>') +
          '<div class="isian"><label for="in-kode">Kode akses</label><input id="in-kode" name="kode" class="input-kode mono" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="16" placeholder="NLA-XXXX-XXXX" required><small class="bantu">Huruf besar/kecil dan tanda strip boleh diabaikan.</small></div>' +
          '<p id="kode-galat" class="kode-galat" role="alert" hidden></p><button class="tombol hitam besar" type="submit">' + ik('cek') + 'Aktifkan akses lifetime</button></form>') +
      '<div class="tumpuk">' + (aktif ? '' : '<div class="kartu peach tumpuk" style="gap:10px"><b>Belum punya kode?</b><div class="harga-lifetime"><span class="angka-besar">' + esc(UI.rp(d.harga)) + '</span><span class="redup">sekali bayar · tanpa langganan</span></div>' +
          '<p class="kecil">' + esc(cara) + '</p>' + (form ? '<a class="tombol hitam" id="beli-form" target="_blank" rel="noopener" href="' + esc(form) + '">' + ik('kartu') + 'Beli lewat form pembayaran</a>' : '') +
          (nomor ? '<a class="tombol hijau" target="_blank" rel="noopener" href="https://wa.me/' + nomor + '?text=' + encodeURIComponent(pesanBeli) + '">' + ik('wa') + 'Beli lewat WhatsApp CS</a>' : '') + '</div>') +
        '<div class="kartu lilac tumpuk" style="gap:8px"><b>Yang kamu dapat</b>' + ['Jalur belajar personal JLPT & JFT-Basic', 'Kana Studio lengkap + tes gerbang', 'Latihan, remedial, dan simulasi ujian', 'AI Sensei (kuota harian)', 'Laporan perkembangan'].map(function (x) { return '<div class="rekom">' + ik('cek') + '<span>' + esc(x) + '</span></div>'; }).join('') + '</div>' +
        (d.tagihan_lama ? '<a class="tombol" href="#/tagihan">' + ik('struk') + 'Riwayat tagihan lama (' + d.tagihan_lama + ')</a>' : '') + '</div></div>';
    var f = ctx.el.querySelector('#f-kode');
    if (f) {
      var inp = f.querySelector('#in-kode');
      inp.oninput = function () { var v = inp.value.toUpperCase().replace(/[^0-9A-Z]/g, ''); if (v.indexOf('NLA') === 0) v = v.slice(3); v = v.slice(0, 8); inp.value = v ? 'NLA-' + v.slice(0, 4) + (v.length > 4 ? '-' + v.slice(4) : '') : ''; };
      f.onsubmit = function (e) {
        e.preventDefault(); var tb = f.querySelector('button'); tb.classList.add('memuat');
        T('akses.tukarKode', { kode: inp.value }, { sesudah: [['auth.boot', {}], ['aktivasi.data', {}]], lengkap: true }).then(function (r) {
          if (r.sesudah && r.sesudah[0] && r.sesudah[0].ok) Sesi.terapkanBoot(r.sesudah[0].data);
          UI.toast(r.data.catatan || (r.data.baru ? 'Akses lifetime aktif. Selamat belajar!' : 'Kode ini sudah aktif di akunmu.'), 'ok');
          Shell.perbarui && Shell.perbarui(); ctx.muatUlang();
        }, function (er) { tb.classList.remove('memuat'); UI.tampilGalat(f, er); var g = f.querySelector('#kode-galat'); if (g) { g.textContent = er.message; g.hidden = false; } });
      };
    }
  });
} });
Router.daftar('tagihan', { judul: 'Tagihan', peran: ['siswa'], muat: function () { return [['billing.mine', {}]]; }, render: function (ctx) {
  return Q('billing.mine').then(function (d) {
    if (ctx.basi()) return;
    var st = ctx.st; st.pilih = st.pilih || {};
    var bisa = d.tagihan.filter(function (t) { return t.status === 'terbit' || t.status === 'terlambat'; });
    Object.keys(st.pilih).forEach(function (k) { if (!bisa.some(function (t) { return t.id === k; })) delete st.pilih[k]; });
    var totalPilih = bisa.filter(function (t) { return st.pilih[t.id]; }).reduce(function (a, b) { return a + b.jumlah; }, 0);
    ctx.el.innerHTML = '<div class="judul-hal"><h1>Tagihan & Pembayaran</h1></div><div class="dua-kolom"><div class="tumpuk">' +
      (d.tagihan.length ? d.tagihan.map(function (t) { var b = t.status === 'terbit' || t.status === 'terlambat'; return '<label class="tagihan-k ' + t.status + '">' + (b ? '<input type="checkbox" data-id="' + t.id + '" ' + (st.pilih[t.id] ? 'checked' : '') + ' style="width:22px;height:22px;accent-color:var(--a-biru)">' : '<span style="width:22px"></span>') + '<div style="flex:1;min-width:0"><b>' + esc(t.nama_tagihan) + '</b><div class="redup kecil">Jatuh tempo ' + UI.tgl(t.jatuh_tempo) + (t.potongan ? ' · potongan ' + UI.rp(t.potongan) + ' (' + esc(t.alasan_potongan) + ')' : '') + '</div></div><div class="kanan"><div class="nom">' + UI.rp(t.jumlah) + '</div>' + UI.statusTagihan(t.status, t.status_label) + '</div></label>'; }).join('') : '<div class="kartu">' + UI.kosong('Belum ada tagihan.', 'struk') + '</div>') +
      '<h2 style="margin-top:12px">Riwayat pembayaran</h2>' + (d.pembayaran.length ? d.pembayaran.map(function (p) { return '<div class="kartu datar baris" style="gap:12px"><div style="flex:1"><b>' + UI.rp(p.total) + '</b> · ' + esc(p.metode) + '<div class="redup kecil">' + UI.tgl(p.tgl) + ' · ' + p.tagihan.length + ' tagihan' + (p.catatan && p.status === 'ditolak' ? ' · ' + esc(p.catatan) : '') + '</div></div>' + (p.status === 'terverifikasi' ? '<a class="tombol kecil hitam" href="#/kwitansi/' + esc(p.grup) + '">' + ik('struk') + esc(p.no_kwitansi) + '</a>' : '<span class="lencana ' + (p.status === 'ditolak' ? 'merah' : 'kuning') + '">' + (p.status === 'ditolak' ? 'Ditolak' : 'Menunggu verifikasi') + '</span>') + '</div>'; }).join('') : '<p class="redup">Belum ada pembayaran.</p>') + '</div>' +
      '<div class="tumpuk"><div class="kartu ' + (d.total_belum ? 'peach' : 'mint') + '"><span class="redup">Total belum dibayar</span><div class="angka-besar" style="margin:8px 0">' + UI.rp(d.total_belum) + '</div><p class="redup kecil">Satu bukti transfer boleh untuk beberapa tagihan sekaligus.</p></div>' +
      '<div class="kartu lilac"><b>Rekening tujuan</b><p style="margin:8px 0;font-size:16px" class="tebal">' + esc(d.rekening) + '</p><button class="tombol kecil" data-aksi="salin">' + ik('salin') + 'Salin</button></div>' +
      '<div class="kartu"><div class="baris rata"><b>Dipilih</b><span class="angka tebal" style="font-size:20px">' + UI.rp(totalPilih) + '</span></div><button class="tombol hitam besar penuh" style="margin-top:14px" data-aksi="bayar" ' + (totalPilih ? '' : 'disabled') + '>' + ik('unggah') + 'Unggah bukti bayar</button></div></div></div>';
    ctx.el.querySelectorAll('input[data-id]').forEach(function (c) { c.onchange = function () { if (c.checked) st.pilih[c.getAttribute('data-id')] = 1; else delete st.pilih[c.getAttribute('data-id')]; Router.tampilkan({ diam: true, tetapGulir: true }); }; });
    ctx.aksi({
      salin: function () { try { navigator.clipboard.writeText(d.rekening); UI.toast('Disalin', 'ok'); } catch (e) { UI.toast(d.rekening); } },
      bayar: function () {
        var ids = Object.keys(st.pilih), berkas = null;
        UI.modal({ judul: 'Unggah bukti pembayaran', isi: '<div class="form" id="fb"><div class="kartu lilac" style="padding:14px"><b>' + ids.length + ' tagihan · ' + UI.rp(totalPilih) + '</b></div>' +
          UI.isian('metode', 'Metode', { pilihan: ['Transfer bank', 'QRIS', 'E-wallet', 'Tunai di tempat'] }) + '<div class="grid g2">' + UI.isian('jumlah', 'Jumlah dibayar (Rp)', { tipe: 'number', nilai: totalPilih }) + UI.isian('tgl_bayar', 'Tanggal bayar', { tipe: 'date', nilai: UI.hariIni() }) + '</div>' +
          UI.isian('no_referensi', 'No. referensi (opsional)') + '<div class="isian"><label>Foto atau PDF bukti</label><input type="file" name="berkas" accept="image/*,application/pdf"><small>Foto otomatis diperkecil agar cepat terkirim.</small></div><div id="pratinjau"></div></div>',
          siap: function (m) { m.querySelector('[name=berkas]').onchange = function (e) { UI.bacaBerkas(e.target.files[0]).then(function (b) { berkas = b; m.querySelector('#pratinjau').innerHTML = b.pratinjau ? '<img src="' + b.pratinjau + '" style="max-height:180px;border-radius:14px">' : '<span class="lencana biru">' + esc(b.nama) + '</span>'; }, UI.galat); }; },
          tombol: [{ label: 'Batal' }, { label: 'Kirim bukti', kelas: 'hitam', aksi: function (m) { var f = UI.form(m.querySelector('#fb')); return T('billing.submitProof', { ids: ids, metode: f.metode, jumlah: f.jumlah, tgl_bayar: f.tgl_bayar, no_referensi: f.no_referensi, berkas: berkas ? { nama: berkas.nama, mime: berkas.mime, data: berkas.data } : null }, { sesudah: [['billing.mine', {}]] }).then(function (r) { st.pilih = {}; UI.toast(r.pesan, 'ok'); ctx.muatUlang(); }); } }] });
      }
    });
  });
} });

/* ---------- Kwitansi (cetak / simpan PDF dari browser, QR HMAC) */
Router.daftar('kwitansi', { judul: 'Kwitansi', peran: ['siswa', 'admin'], render: function (ctx) {
  return Q('billing.receipt', { grup: ctx.param[0] }).then(function (k) {
    if (ctx.basi()) return;
    var url = /^https?:/.test(k.url_verifikasi) ? k.url_verifikasi : location.href.split('#')[0] + '#/verifikasi?k=' + encodeURIComponent(k.kode);
    ctx.el.innerHTML = '<div class="baris rata no-print" style="margin-bottom:16px"><a class="tombol" href="' + (Sesi.admin() ? '#/admin/tagihan' : '#/tagihan') + '">' + ik('panah-kiri') + 'Kembali</a><button class="tombol hitam" onclick="window.print()">' + ik('cetak') + 'Cetak / Simpan PDF</button></div>' +
      '<div class="kwitansi"><div class="kp"><div style="flex:1"><div class="baris"><div class="logo-n"><img src="./img/maskot.png" alt=""></div><div><h2>KWITANSI PEMBAYARAN</h2><div class="redup">' + esc(k.lembaga) + '</div></div></div><p style="margin-top:14px">No. <b>' + esc(k.no) + '</b></p><p class="redup kecil">Diverifikasi ' + esc(String(k.tgl_verifikasi).slice(0, 16)) + ' oleh ' + esc(k.verifikator) + '</p></div><div class="tengah">' + CC.QR.svg(url, 132) + '<div class="redup kecil">Pindai untuk cek keaslian</div></div></div>' +
      '<p>Telah diterima dari <b>' + esc(k.nama) + '</b> pada ' + UI.tgl(k.tgl_bayar) + ' melalui ' + esc(k.metode) + (k.no_referensi ? ' (ref. ' + esc(k.no_referensi) + ')' : '') + '.</p>' +
      '<table><thead><tr><th>Tagihan</th><th class="kanan">Nominal</th><th class="kanan">Potongan</th><th class="kanan">Dibayar</th></tr></thead><tbody>' + k.item.map(function (i) { return '<tr><td>' + esc(i.nama) + '</td><td class="kanan">' + UI.rp(i.jumlah_asal) + '</td><td class="kanan">' + UI.rp(i.potongan) + '</td><td class="kanan">' + UI.rp(i.jumlah) + '</td></tr>'; }).join('') + '<tr><td colspan="3"><b>Total</b></td><td class="kanan"><b>' + UI.rp(k.total_tagihan) + '</b></td></tr>' + (k.dibayar !== k.total_tagihan ? '<tr><td colspan="3">Jumlah ditransfer</td><td class="kanan">' + UI.rp(k.dibayar) + '</td></tr>' : '') + '</tbody></table>' +
      '<p class="redup kecil">Kode verifikasi: <span style="font-family:monospace">' + esc(k.kode) + '</span></p></div>';
  });
} });

/* ---------- Profil */
Router.daftar('profil', { judul: 'Profil', peran: ['siswa'], render: function (ctx) {
  var me = Sesi.me || {};
  ctx.el.innerHTML = '<div class="judul-hal"><h1>Profil</h1></div><div class="grid g2"><form class="kartu form" id="f-profil"><h3>Data diri</h3>' + UI.isian('nama', 'Nama lengkap', { nilai: me.nama }) + UI.isian('email', 'Email', { nilai: me.email, atr: ' disabled' }) + UI.isian('no_wa', 'Nomor WhatsApp (opsional)', { nilai: me.no_wa, tipe: 'tel', ph: '0812xxxxxxx', bantu: 'Untuk info kelas dan bantuan CS. Kosongkan bila tidak ingin dihubungi lewat WhatsApp.' }) + '<button class="tombol hitam" type="submit">Simpan</button></form>' +
    '<div class="tumpuk"><div class="kartu form"><h3>Metode masuk</h3><div class="kontrol" style="background:var(--latar2,#F6F7FB)"><span class="ik">' + ik('kunci') + '</span><div class="tk"><b>Email & kata sandi</b><small>' + (me.punya_sandi ? 'Aktif' : 'Belum ada sandi. Tambahkan lewat "Lupa kata sandi" di halaman masuk.') + '</small></div></div>' +
    '<div class="kontrol" style="background:var(--latar2,#F6F7FB)"><span class="ik">' + ik('profil') + '</span><div class="tk"><b>Akun Google</b><small>' + (me.google ? 'Tertaut — bisa masuk dengan "Lanjutkan dengan Google".' : 'Belum tertaut. Pakai akun Google dengan email ' + esc(me.email || '') + '.') + '</small></div></div>' + (me.google ? '' : '<div id="taut-google"></div>') + '</div>' +
    (me.punya_sandi === false ? '' : '<form class="kartu form" id="f-sandi"><h3>Ganti kata sandi</h3>' + UI.isian('sandi_lama', 'Sandi lama', { tipe: 'password' }) + UI.isian('sandi_baru', 'Sandi baru', { tipe: 'password', bantu: 'Minimal 8 karakter. Perangkat lain akan keluar otomatis.' }) + '<button class="tombol hitam" type="submit">Ganti sandi</button></form>') +
    '<div class="kartu mint tumpuk" id="kartu-placement" style="gap:10px"><b>' + ik('target', 'ik-kecil') + ' Placement test</b><p class="redup kecil">Ulangi placement untuk memperbarui level dan jalur belajarmu. Jeda antarpercobaan ' + esc((Sesi.boot && Sesi.boot.setelan && Sesi.boot.setelan.JEDA_ULANG_PLACEMENT_JAM) || 24) + ' jam.</p><a class="tombol hitam" href="#/placement">' + ik('target') + 'Ulangi placement test</a></div>' +
    '<div class="kartu lilac tumpuk" style="gap:10px"><b>Lainnya</b><a class="tombol" href="#/jadwal">' + ik('kalender') + 'Target & jadwal belajar</a>' + '<a class="tombol" href="#/testimoni">' + ik('bintang') + 'Tulis testimoni</a>' + (window.Tur ? '<button class="tombol" data-aksi="tur">' + ik('sparkle') + 'Lihat tur lagi</button>' : '') + '<button class="tombol merah" data-aksi="keluar">' + ik('keluar') + 'Keluar</button><p class="redup kecil">Versi aplikasi ' + esc((Sesi.boot && Sesi.boot.versi) || '') + (DEMO ? ' · mode pratinjau' : '') + '</p></div></div></div>';
  var f1 = ctx.el.querySelector('#f-profil'), f2 = ctx.el.querySelector('#f-sandi'), tg = ctx.el.querySelector('#taut-google');
  if (tg) ctx.nanti(function () { Google.tombol(tg, 'Tautkan akun Google', function (cred) { return T('auth.tautGoogle', { credential: cred }).then(function (r) { Sesi.me = r.me; try { localStorage.setItem('nalar_me', JSON.stringify(r.me)); } catch (x) { } UI.toast('Akun Google tertaut', 'ok'); ctx.muatUlang(); }); }); });
  f1.onsubmit = function (e) { e.preventDefault(); var tb = f1.querySelector('button'); tb.classList.add('memuat'); var d = UI.form(f1); T('auth.profil', { nama: d.nama, no_wa: d.no_wa }).then(function (r) { tb.classList.remove('memuat'); Sesi.me = r.me; try { localStorage.setItem('nalar_me', JSON.stringify(r.me)); } catch (x) { } Shell.perbarui(); UI.toast('Profil disimpan', 'ok'); }, function (er) { tb.classList.remove('memuat'); UI.tampilGalat(f1, er); }); };
  if (f2) f2.onsubmit = function (e) { e.preventDefault(); var tb = f2.querySelector('button'); tb.classList.add('memuat'); T('auth.profil', UI.form(f2)).then(function (r) { tb.classList.remove('memuat'); if (r.token) Sesi.simpanToken(r.token); f2.reset(); UI.toast('Sandi diganti', 'ok'); }, function (er) { tb.classList.remove('memuat'); UI.tampilGalat(f2, er); }); };
  ctx.aksi({ keluar: Shell.keluar, tur: function () { Tur.ulangi(); } });
} });
