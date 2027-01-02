/* =====================================================================
 * app.js — router instan, kerangka (shell), autentikasi, boot,
 * prefetch per peran & per niat, PWA, polling adaptif.
 * ===================================================================== */
var Halaman = {};
var PESAN_KUNCI = 'Akses penuh aktif setelah kode akses dimasukkan';
/* rute fitur belajar: terkunci untuk siswa tanpa akses penuh (server tetap menolak dengan kode akses_terkunci) */
var ROUTE_BELAJAR = { jalur: 1, bab: 1, kerjakan: 1, hasil: 1, latihan: 1, sensei: 1, jadwal: 1 };
/* v1.9.0: rute belajar yang tetap terbuka untuk siswa tanpa aktivasi (bab gratis dan soal-soalnya) */
function ruteTertutup(id, param, q) {
  if (!ROUTE_BELAJAR[id] || !Sesi.terkunci()) return false;
  var g = Sesi.gratis(); if (!g || !(g.bab || []).length) return true;
  if (id === 'bab') return !Sesi.babGratis(param && param[0]);
  if (id === 'kerjakan') { var j = (q && q.jenis) || 'latihan'; return !(j === 'remedial' || ((j === 'latihan' || j === 'evaluasi') && Sesi.babGratis(q && q.id_bab))); }
  return id !== 'hasil';
}
function parseQS(s) { var o = {}; String(s || '').split('&').forEach(function (p) { if (!p) return; var i = p.indexOf('='), k = decodeURIComponent(i < 0 ? p : p.slice(0, i)), v = i < 0 ? '' : decodeURIComponent(p.slice(i + 1).replace(/\+/g, ' ')); o[k] = v; }); return o; }
function qs(o) { var s = Object.keys(o || {}).filter(function (k) { return o[k] !== '' && o[k] !== undefined && o[k] !== null; }).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(o[k]); }).join('&'); return s ? '?' + s : ''; }

var Router = {
  seq: 0, kini: null,
  daftar: function (id, def) { Halaman[id] = def; },
  parse: function () {
    var h = location.hash.replace(/^#\/?/, ''), i = h.indexOf('?'), jalan = i < 0 ? h : h.slice(0, i), seg = jalan.split('/').filter(Boolean);
    for (var n = seg.length; n > 0; n--) { var id = seg.slice(0, n).join('/'); if (Halaman[id]) return { id: id, param: seg.slice(n).map(decodeURIComponent), q: parseQS(i < 0 ? '' : h.slice(i + 1)) }; }
    return { id: '', param: [], q: parseQS(i < 0 ? '' : h.slice(i + 1)) };
  },
  awal: function () { if (!Sesi.token) return window.landingAwal ? landingAwal() : '#/masuk'; if (Sesi.admin()) return '#/admin'; var s = Sesi.boot && Sesi.boot.siswa; return s && !s.onboarding ? '#/onboarding' : '#/beranda'; },
  tampilkan: function (opsi) {
    opsi = opsi || {};
    var r = this.parse(), def = Halaman[r.id];
    if (!def) { location.replace(this.awal()); return; }
    if (ruteTertutup(r.id, r.param, r.q)) def = Halaman.terkunci;
    if (def.peran && !Sesi.token) { try { sessionStorage.setItem('tujuan', location.hash); } catch (e) { } location.replace('#/masuk'); return; }
    if (def.peran && Sesi.me && def.peran.indexOf(Sesi.me.peran) < 0) { location.replace(this.awal()); return; }
    if (def.tamu && Sesi.token) { location.replace(this.awal()); return; }
    if (def.peran && Sesi.me && Sesi.me.peran === 'siswa' && Sesi.boot && Sesi.boot.siswa && !Sesi.boot.siswa.onboarding && r.id !== 'onboarding' && r.id !== 'profil' && r.id !== 'tagihan' && r.id !== 'akses' && r.id !== 'kwitansi') { location.replace('#/onboarding'); return; }
    var seq = ++this.seq, self = this, polos = !!def.polos || !Sesi.token;
    if (polos) Shell.lepas(); else Shell.pasang();
    var wadah = polos ? document.getElementById('app') : document.getElementById('isi');
    if (!opsi.diam) Shell.aktif(r.id);
    document.title = (def.judul ? def.judul + ' · ' : '') + 'Nalar Language Academy';
    CS.rid = r.id; CS.judul = def.judul || ''; CS.perbarui();
    var el = document.createElement('div'); el.className = 'isi-hal';
    var nanti = [], handler = {};
    var ctx = {
      el: el, id: r.id, q: r.q, param: r.param, seq: seq, st: (HST[r.id] = HST[r.id] || {}),
      basi: function () { return seq !== self.seq; },
      nanti: function (fn) { nanti.push(fn); },
      aksi: function (map) { Object.keys(map).forEach(function (k) { handler[k] = map[k]; }); },
      muatUlang: function () { wadah.firstElementChild && wadah.firstElementChild.classList.add('memuat-ulang'); return self.tampilkan({ diam: true, tetapGulir: true }); }
    };
    el.addEventListener('click', function (e) {
      var t = e.target.closest('[data-aksi]'); if (!t || !el.contains(t)) return;
      var fn = handler[t.getAttribute('data-aksi')]; if (fn) { e.preventDefault(); fn(t, e); }
    });
    var selesai = false, gulir = window.scrollY;
    var tTunda = setTimeout(function () { if (!selesai && seq === self.seq && !opsi.diam) wadah.innerHTML = '<div class="isi-hal">' + UI.rangka(def.kerangka) + '</div>'; }, 90);
    var hasil;
    try { hasil = Promise.resolve(def.render(ctx)); } catch (e) { hasil = Promise.reject(e); }
    return hasil.then(function () {
      selesai = true; clearTimeout(tTunda);
      if (seq !== self.seq) return;
      wadah.innerHTML = ''; wadah.appendChild(el);
      if (opsi.tetapGulir) window.scrollTo(0, gulir); else if (!opsi.diam) window.scrollTo(0, 0);
      nanti.forEach(function (fn) { try { fn(); } catch (e) { console.error(e); } });
      self.kini = r;
    }, function (e) {
      selesai = true; clearTimeout(tTunda);
      if (seq !== self.seq) return;
      console.error(e);
      wadah.innerHTML = '<div class="isi-hal"><div class="kartu tengah" style="padding:40px">' + ik('peringatan') + '<h2 style="margin:10px 0 6px">Halaman belum bisa dimuat</h2><p class="redup">' + esc(e.message || e) + '</p><div class="baris" style="justify-content:center;margin-top:18px"><button class="tombol hitam" onclick="Router.tampilkan()">' + ik('segarkan') + 'Coba lagi</button><a class="tombol" href="' + Router.awal() + '">Ke beranda</a></div></div></div>';
      var s = wadah.querySelector('.kartu > svg'); if (s) { s.style.cssText = 'width:44px;height:44px;margin:0 auto;color:#EF4444'; }
    });
  },
  segarkanDiam: debounce(function () { var d = Router.kini && Halaman[Router.kini.id]; if (d && !d.tanpaSegar && !document.querySelector('.modal,.laci,.tur')) Router.tampilkan({ diam: true, tetapGulir: true }); }, 120)
};

/* ---------- Kerangka aplikasi */
var MENU = {
  siswa: [['beranda', 'Dashboard', 'rumah'], ['jalur', 'Jalur Belajar', 'buku'], ['latihan', 'Latihan', 'terjemah'], ['flashcard', 'Flashcard', 'kartu', 'Segera'], ['ssw', 'SSW', 'kerja', 'Segera'], ['sensei', 'AI Sensei', 'robot'], ['jadwal', 'Jadwal', 'kalender'], ['laporan', 'Laporan', 'grafik'], ['akses', 'Aktivasi', 'gembok'], ['profil', 'Profil', 'profil']],
  admin: [['admin', 'Ringkasan', 'rumah'], ['admin/siswa', 'Pengguna', 'pengguna'], ['admin/kurikulum', 'Kurikulum', 'cabang'], ['admin/soal', 'Bank Soal', 'soal'], ['admin/materi', 'Materi & Impor', 'impor'], ['admin/kana', 'Flashcard Kana', 'kartu'], ['admin/landing', 'Studio Landing', 'situs'], ['admin/kode', 'Kode Akses', 'gembok'], ['admin/laporan', 'Laporan', 'grafik'], ['admin/ai', 'Manajemen AI', 'robot'], ['admin/pengaturan', 'Pengaturan', 'gerigi']]
};
var BAWAH = { siswa: ['beranda', 'jalur', 'latihan', 'sensei', 'jadwal'], admin: ['admin', 'admin/siswa', 'admin/soal', 'admin/kode', 'admin/ai'] };
var Shell = {
  dipasang: false,
  pasang: function () {
    if (this.dipasang) return;
    var app = document.getElementById('app'), peran = Sesi.admin() ? 'admin' : 'siswa';
    try { if (localStorage.getItem('nalar_ringkas') === '1') document.body.classList.add('ringkas'); } catch (e) { }
    app.innerHTML = '<div class="aplikasi"><div class="kanvas"><header class="kepala" id="kepala"></header><div class="tubuh"><aside class="samping"><nav class="kapsul" aria-label="Menu utama"><div class="atas"><button class="lipat" id="lipat" aria-label="Ciutkan menu">' + ik('kiri') + '</button></div>' +
      MENU[peran].map(function (m) { return '<a class="menu-i" href="#/' + m[0] + '" data-m="' + m[0] + '">' + ik(m[2]) + '<span>' + m[1] + '</span>' + (m[3] ? '<span class="chip-segera mini">' + m[3] + '</span>' : '') + '</a>'; }).join('') +
      '</nav><div class="samping-bawah"><button class="pil-samping" id="tb-pasang" data-pasang title="Pasang aplikasi di perangkat"' + (PWA.terpasang() ? ' hidden' : '') + '>' + ik('hp') + '<span>Pasang aplikasi</span></button><button class="pil-samping" id="tb-notif">' + ik('lonceng') + '<span>Notifikasi</span><span class="titik" hidden></span></button><button class="pil-samping" id="tb-keluar">' + ik('keluar') + '<span>Keluar</span></button></div></aside><main id="isi" tabindex="-1"></main></div></div></div>' +
      '<nav class="nav-bawah" aria-label="Menu bawah">' + BAWAH[peran].map(function (id) { var m = MENU[peran].filter(function (x) { return x[0] === id; })[0]; return '<a href="#/' + id + '" data-m="' + id + '">' + ik(m[2]) + '<span>' + m[1].split(' ')[0].replace('Dashboard', 'Beranda').replace('Manajemen', 'AI') + '</span></a>'; }).join('') + '<button id="tb-lainnya">' + ik('menu') + '<span>Menu</span><span class="titik" hidden></span></button></nav>';
    document.getElementById('lipat').onclick = function () { document.body.classList.toggle('ringkas'); try { localStorage.setItem('nalar_ringkas', document.body.classList.contains('ringkas') ? '1' : '0'); } catch (e) { } };
    document.getElementById('tb-keluar').onclick = Shell.keluar;
    document.getElementById('tb-pasang').onclick = function () { PWA.pasang(); };
    document.getElementById('tb-notif').onclick = function (e) { Shell.notif(e.currentTarget); };
    document.getElementById('tb-lainnya').onclick = Shell.lembar;
    this.dipasang = true; this.perbarui();
  },
  kunciMenu: function () {
    var k = Sesi.terkunci();
    document.querySelectorAll('.menu-i, .nav-bawah a').forEach(function (a) {
      var m = a.getAttribute('data-m'), kunci = k && (ROUTE_BELAJAR[m] || m === 'laporan'), g = a.querySelector('.gembok-m');
      a.classList.toggle('terkunci', !!kunci);
      if (kunci && !g) a.insertAdjacentHTML('beforeend', '<span class="gembok-m" aria-label="Terkunci">' + ik('gembok') + '</span>'); else if (!kunci && g) g.remove();
    });
  },
  lepas: function () { if (!this.dipasang) return; this.dipasang = false; document.getElementById('app').innerHTML = ''; },
  aktif: function (id) {
    document.querySelectorAll('.menu-i, .nav-bawah a').forEach(function (a) { var m = a.getAttribute('data-m'); a.classList.toggle('aktif', m === id || (m !== 'admin' && id.indexOf(m + '/') === 0) || (m === 'jalur' && (id === 'bab' || id === 'kana')) || (m === 'akses' && (id === 'tagihan' || id === 'kwitansi')) || (m === 'admin/kode' && id === 'admin/tagihan') || (m === 'latihan' && (id === 'kerjakan' || id === 'hasil'))); });
  },
  perbarui: function () {
    if (!this.dipasang) return;
    var b = Sesi.boot || {}, me = Sesi.me || {}, admin = Sesi.admin(), k = document.getElementById('kepala'), harian = (HST._harian || 0);
    var nama = String(me.nama || '').split(' ')[0];
    var sub = admin ? '' : (b.siswa ? UI.tglPanjang() + (b.siswa.target_harian ? ', <b>' + b.siswa.target_harian + ' pelajaran hari ini</b>' : '') : UI.tglPanjang());
    k.innerHTML = '<div class="salam">' + (admin ? '<div class="logo-n"><img src="./img/maskot.png" alt=""></div><div class="salam-teks"><h1 class="h1-admin">Nalar Language Academy</h1><div class="sub"><span class="lencana ungu polos">Admin Console</span>' + (DEMO ? ' <span class="lencana abu polos">Mode pratinjau</span>' : '') + (b.setelan && b.setelan.MODE_DEMO !== 'nonaktif' ? ' <a class="lencana kuning polos" href="#/admin/pengaturan" title="Semua siswa berakses penuh tanpa pembayaran">Mode Demo aktif</a>' : '') + '</div></div>'
      : '<div class="logo-bulat">' + ik('topi') + '</div><div style="min-width:0"><h1>Halo, ' + esc(nama) + '</h1><div class="sub">' + sub + (DEMO ? ' <span class="lencana abu polos">Pratinjau</span>' : '') + (Sesi.terkunci() ? ' <a class="lencana kuning polos" href="#/tagihan">' + ik('gembok', 'ik-kecil') + ' Akses terbatas</a>' : '') + '</div></div>') + '</div>' +
      '<div class="aksi"><button class="pil-bahasa" id="tb-bahasa"><span class="bendera"></span>Bahasa Jepang' + ik('bawah') + '</button>' +
      '<button class="tombol besar sembunyi-hp" id="tb-segar" style="height:50px">' + ik('segarkan') + 'Refresh data</button>' +
      '<button class="tombol besar sembunyi-hp" id="tb-ekspor" style="height:50px">' + ik('unduh') + 'Export</button>' +
      '<button class="bulat hitam" id="tb-tambah" aria-label="Aksi cepat">' + ik('tambah') + '</button><button class="bulat sembunyi-hp" id="tb-grid" aria-label="Semua menu">' + ik('grid9') + '</button>' +
      '<button class="avatar" id="tb-avatar" aria-label="Akun">' + UI.avatar(me.nama, harian) + '</button></div>';
    this.kunciMenu();
    var nNotif = (b.notif || []).length;
    document.querySelectorAll('#tb-notif .titik, #tb-lainnya .titik').forEach(function (t) { t.hidden = !nNotif; });
    if (admin && b.admin) document.querySelectorAll('.menu-i').forEach(function (a) {
      var m = a.getAttribute('data-m'), n = m === 'admin/tagihan' ? b.admin.verifikasi : m === 'admin/soal' ? b.admin.soal_validasi : m === 'admin/landing' ? b.admin.testimoni : 0, j = a.querySelector('.jml');
      if (n && !j) a.insertAdjacentHTML('beforeend', '<span class="jml">' + n + '</span>'); else if (j) { if (n) j.textContent = n; else j.remove(); }
    });
    document.getElementById('tb-segar').onclick = function (e) { var t = e.currentTarget; t.classList.add('memuat'); Data.hapusSemua(); Sesi.muatBoot().then(function () { Shell.perbarui(); }).catch(function () { }); Promise.resolve(Router.tampilkan({ diam: true, tetapGulir: true, segar: true })).then(function () { t.classList.remove('memuat'); UI.toast('Data diperbarui', 'ok'); }); };
    document.getElementById('tb-ekspor').onclick = function () { location.hash = admin ? '#/admin/laporan' : '#/laporan?ekspor=1'; };
    document.getElementById('tb-tambah').onclick = function (e) { Shell.aksiCepat(e.currentTarget); };
    document.getElementById('tb-grid').onclick = function (e) { Shell.semuaMenu(e.currentTarget); };
    document.getElementById('tb-avatar').onclick = function (e) { Shell.menuAkun(e.currentTarget); };
    document.getElementById('tb-bahasa').onclick = function (e) { UI.pop(e.currentTarget, '<button>' + ik('cek') + 'Bahasa Jepang</button><button disabled style="opacity:.55">' + ik('jam') + 'Bahasa Inggris · segera</button><button disabled style="opacity:.55">' + ik('jam') + 'Bahasa Korea · segera</button><button disabled style="opacity:.55">' + ik('jam') + 'Bahasa Mandarin · segera</button>'); };
  },
  aksiCepat: function (a) {
    var h = Sesi.admin() ? [['#/admin/soal?baru=1', 'tambah', 'Tambah soal'], ['#/admin/kode?baru=1', 'gembok', 'Buat kode akses'], ['#/admin/siswa?baru=1', 'pengguna', 'Tambah pengguna'], ['#/admin/materi?tab=impor', 'impor', 'Impor CSV']]
      : [['#/kerjakan?jenis=review', 'ulang', 'Review hari ini'], ['#/latihan', 'pena', 'Latihan per bagian'], ['#/sensei', 'robot', 'Tanya AI Sensei'], ['#/latihan?simulasi=1', 'jam', 'Simulasi ujian'], ['#/akses', 'gembok', 'Masukkan kode akses']];
    UI.pop(a, h.map(function (x) { return '<a href="' + x[0] + '">' + ik(x[1]) + x[2] + '</a>'; }).join(''));
  },
  semuaMenu: function (a) {
    var peran = Sesi.admin() ? 'admin' : 'siswa';
    UI.pop(a, MENU[peran].map(function (m) { return '<a href="#/' + m[0] + '">' + ik(m[2]) + m[1] + (m[3] ? ' <span class="chip-segera mini">' + m[3] + '</span>' : '') + '</a>'; }).join('') + (PWA.terpasang() ? '' : '<button data-pasang onclick="PWA.pasang()">' + ik('hp') + 'Pasang aplikasi</button>'));
  },
  menuAkun: function (a) {
    var me = Sesi.me || {};
    UI.pop(a, '<div style="padding:10px 14px"><b>' + esc(me.nama) + '</b><div class="redup kecil">' + esc(me.email) + ' · ' + esc(me.peran) + '</div></div>' + (Sesi.admin() ? '' : '<a href="#/profil">' + ik('profil') + 'Profil & sandi</a>') + '<button id="pop-keluar">' + ik('keluar') + 'Keluar</button>', function (el) { el.querySelector('#pop-keluar').onclick = Shell.keluar; });
  },
  notif: function (a) {
    var n = (Sesi.boot && Sesi.boot.notif) || [];
    UI.pop(a, '<div style="padding:8px 14px 4px"><b>Notifikasi</b></div>' + (n.length ? n.map(function (x) { return '<a class="notif-i ' + esc(x.jenis) + '" href="' + esc(x.href) + '"><i></i><span><b>' + esc(x.judul) + '</b><br><span class="redup kecil">' + esc(x.teks) + '</span></span></a>'; }).join('') : '<p class="redup" style="padding:12px 14px">Tidak ada notifikasi baru.</p>'));
  },
  lembar: function () {
    var peran = Sesi.admin() ? 'admin' : 'siswa', ada = BAWAH[peran], n = ((Sesi.boot && Sesi.boot.notif) || []).length;
    var el = document.createElement('div'); el.className = 'lembar';
    el.innerHTML = '<div class="grid">' + MENU[peran].filter(function (m) { return ada.indexOf(m[0]) < 0; }).map(function (m) { return '<a href="#/' + m[0] + '">' + ik(m[2]) + m[1] + (m[3] ? ' <span class="chip-segera mini">' + m[3] + '</span>' : '') + '</a>'; }).join('') + (PWA.terpasang() ? '' : '<button id="lb-pasang" data-pasang>' + ik('hp') + 'Pasang aplikasi</button>') + '<button id="lb-notif">' + ik('lonceng') + 'Notifikasi' + (n ? ' (' + n + ')' : '') + '</button><button id="lb-keluar">' + ik('keluar') + 'Keluar</button></div>';
    var l = document.createElement('div'); l.className = 'lapis'; document.body.appendChild(l); document.body.appendChild(el);
    var tutup = function () { el.remove(); l.remove(); document.removeEventListener('keydown', tombolEsc); window.removeEventListener('hashchange', tutup); }; l.onclick = tutup; el.addEventListener('click', function (e) { if (e.target.closest('a')) tutup(); });
    function tombolEsc(e) { if (e.key === 'Escape') tutup(); }
    document.addEventListener('keydown', tombolEsc); window.addEventListener('hashchange', tutup);
    el.querySelector('#lb-keluar').onclick = function () { tutup(); Shell.keluar(); };
    var lp = el.querySelector('#lb-pasang'); if (lp) lp.onclick = function () { tutup(); PWA.pasang(); };
    el.querySelector('#lb-notif').onclick = function (e) { tutup(); Shell.notif(document.getElementById('tb-lainnya')); };
  },
  keluar: function () { UI.yakin('Keluar dari akun?', 'Anda perlu masuk lagi untuk melanjutkan belajar.', 'Keluar', 'hitam').then(function (ok) { if (!ok) return; Sesi.hapus(); Shell.lepas(); location.hash = '#/masuk'; }); }
};

/* ---------- Masuk, daftar, lupa & atur ulang sandi, verifikasi kwitansi publik */
function kerangkaAuth(judul, sub, isiKanan) {
  return '<div class="aplikasi"><div class="auth"><div class="kiri"><div class="baris"><div class="logo-n"><img src="./img/maskot.png" alt=""></div><div><h2>Nalar Language Academy</h2><div class="redup kecil">Bimbel privat bahasa Jepang JFT-Basic, JLPT dan SSW</div></div></div>' +
    '<div class="maskot-besar" style="border-radius:24px;overflow:hidden">' + UI.maskot() + '</div>' +
    '<div class="tumpuk" style="gap:10px"><div class="rekom">' + ik('target') + '<span>Jalur dan soal disusun sesuai kemampuanmu, naik bab hanya setelah benar-benar menguasai.</span></div><div class="rekom">' + ik('ulang') + '<span>Kesalahan dicatat, diberi remedial, lalu diuji ulang dengan spaced repetition.</span></div><div class="rekom">' + ik('robot') + '<span>AI Sensei siap menjelaskan materi kapan saja.</span></div></div></div>' +
    '<div class="kanan"><div><h1 style="font-size:32px">' + judul + '</h1><p class="redup" style="margin-top:6px;font-size:15px">' + sub + '</p></div>' + isiKanan + '</div></div></div>';
}
function akunDemo() { return DEMO ? '<div class="kartu lilac" style="padding:14px 16px"><b>Mode pratinjau</b> — data contoh tersimpan di browser ini saja.<div class="baris" style="margin-top:8px"><button class="tombol kecil" data-demo="budi@demo.id">Masuk sebagai siswa (Budi)</button><button class="tombol kecil" data-demo="admin@demo.id">Masuk sebagai admin</button><button class="tombol kecil hantu" type="button" data-reset-demo>Reset data</button></div><p class="redup kecil" style="margin-top:6px">Untuk melihat dashboard terkunci: masuk sebagai admin → Pengaturan → Mode Demo: nonaktif.</p></div>' : ''; }
/* ---------- Login dengan Google (Google Identity Services). Mode pratinjau memakai simulasi pemilih akun. */
/* ---------- Tombol "Ada kendala? Hubungi CS" (v1.4.0). Nomor diatur admin (Pengaturan → CS_WA, disimpan 08…),
 * dikirim ke WhatsApp sebagai 62… (pola gas-notifikasi-wa-crm). Tampil untuk siswa & tamu; disembunyikan saat ujian. */
var CS = {
  rid: '', judul: '',
  data: function () {
    var s = (Sesi.boot && Sesi.boot.setelan) || null, c = (Google.cfg && Google.cfg.cs) || {};
    if (Sesi.token && s) return { aktif: String(s.CS_AKTIF) !== '0', wa: s.CS_WA || '', pesan: s.CS_PESAN || '', lembaga: s.NAMA_LEMBAGA || '' };
    return { aktif: !!c.aktif, wa: c.wa || '', pesan: c.pesan || '', lembaga: (Google.cfg && Google.cfg.lembaga) || '' };
  },
  hp62: function (v) { var s = String(v || '').replace(/\D/g, ''); if (s.charAt(0) === '0') s = '62' + s.slice(1); else if (s.charAt(0) === '8') s = '62' + s; return /^62\d{8,13}$/.test(s) ? s : ''; },
  perbarui: function () {
    var d = this.data(), el = document.getElementById('cs-apung'), admin = Sesi.me && Sesi.me.peran === 'admin' && Sesi.token, nomor = this.hp62(d.wa);
    if (!d.aktif || !nomor || admin || /^(kerjakan|placement|kwitansi|promo)$/.test(this.rid)) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('a'); el.id = 'cs-apung'; el.className = 'cs-apung'; el.target = '_blank'; el.rel = 'noopener'; el.innerHTML = '<span class="ik-cs">' + ik('wa') + '</span><span class="tk-cs"><small>Ada kendala?</small><b>Hubungi CS</b></span>'; document.body.appendChild(el); }
    var me = (Sesi.token && Sesi.me) || {}, teks = String(d.pesan || 'Halo CS {lembaga}, saya ada kendala: ').replace(/\{lembaga\}/g, d.lembaga || 'Nalar').replace(/\{nama\}/g, me.nama || '-').replace(/\{email\}/g, me.email || '-').replace(/\{halaman\}/g, this.judul || '-');
    el.href = 'https://wa.me/' + nomor + '?text=' + encodeURIComponent(teks);
    el.setAttribute('aria-label', 'Ada kendala? Hubungi CS lewat WhatsApp');
    el.classList.toggle('tamu', !Sesi.token);
  }
};
var Google = {
  cfg: null, janji: null, gis: null,
  config: function () {
    var self = this; if (this.janji) return this.janji;
    try { this.cfg = JSON.parse(localStorage.getItem('nalar_gcfg') || 'null'); } catch (e) { }
    this.janji = API.panggil('auth.config', {}, { diam: true }).then(function (c) { self.cfg = c; try { localStorage.setItem('nalar_gcfg', JSON.stringify(c)); } catch (e) { } CS.perbarui(); return c; }, function () { self.janji = null; return self.cfg || {}; });
    return this.cfg ? Promise.resolve(this.cfg) : this.janji;
  },
  muatGis: function () {
    if (window.google && google.accounts && google.accounts.id) return Promise.resolve();
    if (this.gis) return this.gis;
    this.gis = new Promise(function (ok, gagal) { var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = ok; s.onerror = function () { Google.gis = null; gagal(new Error('Google tidak dapat dimuat')); }; document.head.appendChild(s); });
    return this.gis;
  },
  /* onCred(credential) → Promise; galat ditampilkan otomatis */
  tombol: function (wadah, teks, onCred) {
    if (!wadah) return;
    function jalankan(cred) { wadah.classList.add('memuat'); return Promise.resolve(onCred(cred)).catch(function (e) { UI.galat(e); }).then(function () { wadah.classList.remove('memuat'); }); }
    if (DEMO) {
      wadah.innerHTML = '<button class="tombol besar penuh tombol-google" type="button">' + ik('profil') + esc(teks) + ' <span class="redup kecil">(simulasi)</span></button>';
      wadah.querySelector('button').onclick = function () { Google.simulasi().then(function (cred) { if (cred) jalankan(cred); }); };
      return;
    }
    this.config().then(function (c) {
      if (!c || !c.google_client_id) { wadah.hidden = true; var p = wadah.nextElementSibling; if (p && p.classList.contains('pemisah')) p.hidden = true; return; }
      return Google.muatGis().then(function () {
        google.accounts.id.initialize({ client_id: c.google_client_id, callback: function (r) { jalankan(r.credential); }, ux_mode: 'popup', auto_select: false, cancel_on_tap_outside: true, context: 'signin' });
        wadah.innerHTML = ''; google.accounts.id.renderButton(wadah, { type: 'standard', theme: 'outline', size: 'large', shape: 'pill', text: /daftar/i.test(teks) ? 'signup_with' : 'continue_with', locale: 'id', width: Math.max(220, Math.min(400, wadah.clientWidth || 320)) });
      });
    }).catch(function () { wadah.innerHTML = '<p class="redup kecil tengah">Tombol Google belum dapat dimuat. Periksa koneksi, atau masuk dengan email.</p>'; });
  },
  /* simulasi pemilih akun Google (hanya mode pratinjau): token tiruan diverifikasi oleh adaptor demo */
  simulasi: function () {
    return new Promise(function (ok) {
      var selesai = false;
      UI.modal({ judul: 'Simulasi akun Google', onTutup: function () { if (!selesai) ok(null); },
        isi: '<p class="redup kecil" style="margin-bottom:12px">Di aplikasi yang terpasang, jendela pilih akun Google asli muncul di sini. Mode pratinjau memakai akun tiruan.</p><form class="form" id="f-gsim">' + UI.isian('email', 'Email akun Google', { tipe: 'email', ph: 'nama@gmail.com', bantu: 'Gmail atau Workspace langsung masuk; email lain diminta verifikasi email dulu.' }) + UI.isian('nama', 'Nama', { ph: 'Nama Anda' }) + '</form>',
        tombol: [{ label: 'Batal', kelas: 'hantu' }, { label: 'Lanjutkan', kelas: 'hitam', aksi: function (el) {
          var d = UI.form(el.querySelector('#f-gsim')), email = String(d.email || '').trim().toLowerCase();
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { UI.toast('Isi email yang valid.', 'galat'); return false; }
          var klaim = { iss: 'https://accounts.google.com', aud: 'demo.apps.googleusercontent.com', sub: 'demo-' + CC.u.hash(email), email: email, email_verified: true, name: d.nama || email.split('@')[0], exp: Math.floor(Date.now() / 1000) + 600 };
          if (/@(sekolah\.sch\.id|kantor\.co\.id)$/.test(email)) klaim.hd = email.split('@')[1];
          selesai = true; ok('demo.' + btoa(unescape(encodeURIComponent(JSON.stringify(klaim)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') + '.sig');
        } }] });
    });
  }
};
function panelVerifikasi(r) {
  return '<div class="kartu mint" id="panel-verif"><div class="baris" style="gap:12px;align-items:flex-start"><div class="logo-bulat" style="background:#fff">' + ik('surat') + '</div><div style="flex:1;min-width:0"><h3>Cek email Anda</h3><p style="margin-top:4px">' + esc(r.pesan) + '</p>' +
    (r.demo_tautan ? '<p style="margin-top:8px"><b>Pratinjau:</b> <a style="color:var(--a-biru)" href="' + esc(r.demo_tautan.replace(/^.*#/, '#')) + '">buka tautan verifikasi</a></p>' : '') +
    '<button class="tombol kecil" style="margin-top:10px" type="button" data-kirim-ulang="' + esc(r.email || '') + '">' + ik('kirim') + 'Kirim ulang tautan</button></div></div></div>';
}
function pasangKirimUlang(el) {
  el.querySelectorAll('[data-kirim-ulang]').forEach(function (b) { b.onclick = function () { b.classList.add('memuat'); T('auth.kirimVerifikasi', { email: b.getAttribute('data-kirim-ulang') }).then(function (r) { b.classList.remove('memuat'); UI.toast(r.pesan, 'ok'); if (r.demo_tautan) location.hash = r.demo_tautan.replace(/^.*#/, '#'); }, function (e) { b.classList.remove('memuat'); UI.galat(e); }); }; });
}
function selesaiMasuk(res) {
  if (res.data && res.data.perlu_verifikasi) return tampilVerifikasi(res.data);
  Sesi.simpan(res.data.token, res.data.me);
  var boot = res.sesudah && res.sesudah[0];
  var lanjut = function () { Shell.pasang(); Shell.perbarui(); var tujuan = ''; try { tujuan = sessionStorage.getItem('tujuan') || ''; sessionStorage.removeItem('tujuan'); } catch (e) { } location.hash = tujuan && !/masuk|daftar|aktivasi/.test(tujuan) ? tujuan : Router.awal(); Router.tampilkan(); prefetchPeran(); };
  if (boot && boot.ok) { Sesi.terapkanBoot(boot.data); lanjut(); } else Sesi.muatBoot().then(lanjut);
}
function tampilVerifikasi(r) {
  var k = document.querySelector('.auth .kanan'); if (!k) return UI.toast(r.pesan, 'ok');
  k.innerHTML = '<div><h1 style="font-size:32px">Satu langkah lagi</h1><p class="redup" style="margin-top:6px;font-size:15px">Akun dibuat. Verifikasi email agar bisa masuk.</p></div>' + panelVerifikasi(r) + '<p class="tengah"><a href="#/masuk" style="color:var(--a-biru);font-weight:600">Kembali ke halaman masuk</a></p>';
  pasangKirimUlang(k);
}
function masukGoogle(cred) { Data.hapusSemua(); return T('auth.google', { credential: cred }, { lengkap: true, sesudah: [['auth.boot', {}], ['dash.data', {}], ['admin.ringkas', {}], ['kana.status', {}]] }).then(selesaiMasuk); }
function blokGoogle(teks) { return '<div id="tb-google" class="wadah-google"></div><div class="pemisah"><span>atau</span></div>'; }
Router.daftar('masuk', { judul: 'Masuk', polos: true, tamu: true, render: function (ctx) {
  ctx.el.innerHTML = kerangkaAuth('Selamat datang 👋', 'Masuk untuk melanjutkan jalur belajarmu.', akunDemo() + blokGoogle() +
    '<form class="form" id="f-masuk" novalidate>' + UI.isian('email', 'Email', { tipe: 'email', wajib: true, ph: 'nama@email.com', atr: ' autocomplete="username"' }) + UI.isian('sandi', 'Kata sandi', { tipe: 'password', wajib: true, atr: ' autocomplete="current-password"' }) +
    '<div class="baris rata"><a href="#/lupa" class="kecil" style="color:var(--a-biru);font-weight:600">Lupa kata sandi?</a></div><button class="tombol hitam besar penuh" type="submit">Masuk ' + ik('panah-kanan') + '</button><div id="info-verif"></div></form>' +
    '<p class="redup tengah">Belum punya akun? <a href="#/daftar" style="color:var(--a-biru);font-weight:700">Daftar sebagai siswa</a></p>');
  var f = ctx.el.querySelector('#f-masuk');
  function kirim(email, sandi, tb) {
    tb.classList.add('memuat'); Data.hapusSemua();
    T('auth.login', { email: email, sandi: sandi }, { lengkap: true, sesudah: [['auth.boot', {}], ['dash.data', {}], ['admin.ringkas', {}], ['kana.status', {}]] })
      .then(selesaiMasuk, function (e) {
        tb.classList.remove('memuat');
        if (e.code === 'BELUM_VERIFIKASI') { var iv = f.querySelector('#info-verif'); iv.innerHTML = '<div class="kartu peach" style="margin-top:12px;padding:14px 16px"><b>Email belum diverifikasi.</b><p class="redup kecil">' + esc(e.message) + '</p><button class="tombol kecil" type="button" style="margin-top:8px" data-kirim-ulang="' + esc(email) + '">' + ik('kirim') + 'Kirim ulang tautan</button></div>'; pasangKirimUlang(iv); return; }
        UI.tampilGalat(f, e);
      });
  }
  f.onsubmit = function (e) { e.preventDefault(); var d = UI.form(f); kirim(d.email, d.sandi, f.querySelector('button[type=submit]')); };
  ctx.el.querySelectorAll('[data-demo]').forEach(function (b) { b.onclick = function () { kirim(b.getAttribute('data-demo'), 'demo1234', b); }; });
  var rd = ctx.el.querySelector('[data-reset-demo]'); if (rd) rd.onclick = function () { UI.yakin('Reset data pratinjau?', 'Semua perubahan di mode pratinjau dihapus dan data contoh dibuat ulang.', 'Reset', 'merah').then(function (ok) { if (ok) Demo.reset(); }); };
  ctx.nanti(function () { Google.tombol(ctx.el.querySelector('#tb-google'), 'Lanjutkan dengan Google', masukGoogle); });
  API.hangatkan('masuk');
} });
Router.daftar('daftar', { judul: 'Daftar', polos: true, tamu: true, render: function (ctx) {
  var undangan = Google.cfg && Google.cfg.pendaftaran === 'undangan';
  ctx.el.innerHTML = kerangkaAuth('Daftar akun siswa', undangan ? 'Pendaftaran saat ini hanya lewat undangan admin.' : 'Gratis. Setelah daftar, verifikasi email, pilih target ujian, lalu kerjakan placement test.',
    blokGoogle() + '<form class="form" id="f-daftar" novalidate>' + UI.isian('nama', 'Nama lengkap', { wajib: true, atr: ' autocomplete="name"' }) + UI.isian('email', 'Email', { tipe: 'email', wajib: true, atr: ' autocomplete="email"' }) +
    UI.isian('no_wa', 'Nomor WhatsApp (opsional)', { tipe: 'tel', ph: '0812xxxxxxx', bantu: 'Untuk info kelas dan bantuan CS. Bisa diisi nanti di Profil.' }) +
    UI.isian('sandi', 'Kata sandi', { tipe: 'password', wajib: true, bantu: 'Minimal 8 karakter.', atr: ' autocomplete="new-password"' }) +
    '<button class="tombol hitam besar penuh" type="submit">Daftar ' + ik('panah-kanan') + '</button></form><p class="redup tengah">Sudah punya akun? <a href="#/masuk" style="color:var(--a-biru);font-weight:700">Masuk</a></p>');
  var f = ctx.el.querySelector('#f-daftar');
  f.onsubmit = function (e) { e.preventDefault(); var tb = f.querySelector('button[type=submit]'); tb.classList.add('memuat'); T('auth.register', UI.form(f), { lengkap: true }).then(selesaiMasuk, function (er) { tb.classList.remove('memuat'); UI.tampilGalat(f, er); }); };
  ctx.nanti(function () { Google.tombol(ctx.el.querySelector('#tb-google'), 'Daftar dengan Google', masukGoogle); });
} });
Router.daftar('aktivasi', { judul: 'Verifikasi email', polos: true, render: function (ctx) {
  ctx.el.innerHTML = kerangkaAuth('Memverifikasi email…', 'Mohon tunggu sebentar.', '<div class="rangka" style="height:120px;border-radius:20px"></div>');
  return T('auth.aktivasi', { t: ctx.q.t || '' }, { lengkap: true }).then(function (r) {
    if (r.data.token) { Sesi.hapus(); UI.toast(r.data.pesan, 'ok'); history.replaceState(null, '', location.pathname + location.search + '#/beranda'); return selesaiMasuk(r); }
    ctx.el.innerHTML = kerangkaAuth('Email sudah terverifikasi', esc(r.data.pesan), '<a class="tombol hitam besar penuh" href="#/masuk">Masuk ' + ik('panah-kanan') + '</a>');
  }, function (e) {
    ctx.el.innerHTML = kerangkaAuth('Tautan tidak valid', esc(e.message), '<form class="form" id="f-ulang">' + UI.isian('email', 'Email Anda', { tipe: 'email' }) + '<button class="tombol hitam besar penuh" type="submit">Kirim tautan baru</button></form><p class="tengah"><a href="#/masuk" style="color:var(--a-biru);font-weight:600">Ke halaman masuk</a></p>');
    var f = ctx.el.querySelector('#f-ulang'); f.onsubmit = function (ev) { ev.preventDefault(); T('auth.kirimVerifikasi', UI.form(f)).then(function (r) { UI.toast(r.pesan, 'ok'); if (r.demo_tautan) location.hash = r.demo_tautan.replace(/^.*#/, '#'); }, function (er) { UI.tampilGalat(f, er); }); };
  });
} });
/* halaman pengganti rute fitur belajar saat akses terbatas */
Router.daftar('terkunci', { judul: 'Akses terbatas', peran: ['siswa'], render: function (ctx) {
  ctx.el.innerHTML = '<div class="judul-hal"><h1>Akses terbatas</h1></div>' + kartuTerkunci(Sesi.boot && Sesi.boot.siswa && Sesi.boot.siswa.akses) + kartuBabGratis() + (window.kartuKanaStudio ? '<div style="margin-top:16px">' + kartuKanaStudio(null, { pra: true, hitam: true }) + '</div>' : '') +
    '<div class="grid g3" style="margin-top:20px"><a class="kartu mint" href="#/placement"><b>' + ik('target', 'ik-kecil') + ' Placement test</b><p class="redup kecil">Tetap bisa dikerjakan dan diulang setelah jeda.</p></a><a class="kartu peach" href="#/akses"><b>' + ik('gembok', 'ik-kecil') + ' Aktivasi akses lifetime</b><p class="redup kecil">Masukkan kode akses untuk membuka semua materi selamanya.</p></a><a class="kartu lilac" href="#/profil"><b>' + ik('profil', 'ik-kecil') + ' Profil</b><p class="redup kecil">Ubah data diri dan metode masuk.</p></a></div>';
  /* v1.9.10: siswa yang wajib menyelesaikan Kana Studio diberi tombol ke sana, bukan "Mulai belajar" yang belum terbuka */
  Q('kana.status', {}).then(function (ks) { var e = !ctx.basi() && ks && ks.wajib && ctx.el.querySelector('.bab-gratis'); if (e) e.outerHTML = kartuBabGratis(null, ks); }, function () { });
} });
Router.daftar('lupa', { judul: 'Lupa sandi', polos: true, tamu: true, render: function (ctx) {
  ctx.el.innerHTML = kerangkaAuth('Lupa kata sandi', 'Kami kirim tautan sekali pakai ke email Anda (berlaku 1 jam).', '<form class="form" id="f-lupa">' + UI.isian('email', 'Email terdaftar', { tipe: 'email', wajib: true }) + '<button class="tombol hitam besar penuh" type="submit">Kirim tautan</button></form><p class="tengah"><a href="#/masuk" style="color:var(--a-biru);font-weight:600">Kembali ke halaman masuk</a></p>');
  var f = ctx.el.querySelector('#f-lupa');
  f.onsubmit = function (e) { e.preventDefault(); var tb = f.querySelector('button'); tb.classList.add('memuat'); T('auth.lupa', UI.form(f)).then(function (r) { tb.classList.remove('memuat'); f.innerHTML = '<div class="kartu mint">' + esc(r.pesan) + (r.demo_tautan ? '<br><br><b>Demo:</b> <a style="color:var(--a-biru)" href="' + esc(r.demo_tautan.replace(/^.*#/, '#')) + '">buka tautan atur ulang</a>' : '') + '</div>'; }, function (er) { tb.classList.remove('memuat'); UI.tampilGalat(f, er); }); };
} });
Router.daftar('reset', { judul: 'Atur ulang sandi', polos: true, render: function (ctx) {
  ctx.el.innerHTML = kerangkaAuth('Buat kata sandi baru', 'Tautan hanya bisa dipakai sekali.', '<form class="form" id="f-reset">' + UI.isian('sandi', 'Kata sandi baru', { tipe: 'password', wajib: true, bantu: 'Minimal 8 karakter.' }) + '<button class="tombol hitam besar penuh" type="submit">Simpan sandi baru</button></form>');
  var f = ctx.el.querySelector('#f-reset');
  f.onsubmit = function (e) { e.preventDefault(); var tb = f.querySelector('button'); tb.classList.add('memuat'); T('auth.reset', { token: ctx.q.t, sandi: UI.form(f).sandi }).then(function (r) { UI.toast(r.pesan, 'ok'); Sesi.hapus(); location.hash = '#/masuk'; }, function (er) { tb.classList.remove('memuat'); UI.tampilGalat(f, er); }); };
} });
Router.daftar('verifikasi', { judul: 'Verifikasi kwitansi', polos: true, render: function (ctx) {
  var kode = ctx.q.k || '';
  return T('kwitansi.verify', { kode: kode }).then(function (r) {
    ctx.el.innerHTML = '<div class="aplikasi"><div class="tengah-kanvas" style="max-width:640px;text-align:center"><div class="logo-n" style="margin:0 auto 14px"><img src="./img/maskot.png" alt=""></div><h1>Verifikasi Kwitansi</h1><p class="redup" style="margin:6px 0 22px">' + esc(r.lembaga || 'Nalar Language Academy') + '</p>' +
      '<div class="kartu ' + (r.valid ? 'mint' : 'pink') + '" style="text-align:left"><div class="baris" style="gap:14px">' + '<div class="logo-bulat" style="background:#fff;color:' + (r.valid ? 'var(--a-hijau)' : 'var(--a-merah)') + '">' + ik(r.valid ? 'cek-bulat' : 'peringatan') + '</div><div><h2>' + (r.valid ? 'Kwitansi ASLI' : 'Tidak valid') + '</h2><p class="redup">' + esc(r.pesan) + '</p></div></div>' +
      (r.no ? '<table class="tabel" style="margin-top:16px;background:transparent"><tr><td>Nomor</td><td class="kanan tebal">' + esc(r.no) + '</td></tr><tr><td>Atas nama</td><td class="kanan">' + esc(r.nama) + '</td></tr><tr><td>Tanggal verifikasi</td><td class="kanan">' + esc(String(r.tgl || '').slice(0, 16)) + '</td></tr><tr><td>Jumlah</td><td class="kanan tebal">' + UI.rp(r.jumlah) + '</td></tr></table>' : '') + '</div>' +
      '<p class="redup kecil" style="margin-top:18px">Nama disamarkan untuk menjaga privasi.</p><a class="tombol" style="margin-top:14px" href="#/masuk">Ke aplikasi</a></div></div>';
  });
} });
/* rute pintas dari QR lama: #kwitansi=KODE */
if (/^#kwitansi=/.test(location.hash)) location.replace('#/verifikasi?k=' + location.hash.slice(10));

/* ---------- Prefetch per peran (idle) & per niat (kursor/jari) */
function prefetchPeran() {
  var daftar = Sesi.admin() ? ['admin', 'admin/kode', 'admin/soal', 'admin/siswa'] : (Sesi.terkunci() ? ['beranda', 'akses'] : ['beranda', 'jalur', 'latihan', 'jadwal']);
  Data.prefetch(daftar.reduce(function (a, id) { var d = Halaman[id]; return d && d.muat ? a.concat(d.muat({})) : a; }, []));
}
var niatTerakhir = {};
['mouseover', 'touchstart', 'focusin'].forEach(function (ev) {
  document.addEventListener(ev, function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a || !Sesi.token) return;
    var h = a.getAttribute('href').slice(2), i = h.indexOf('?'), jalan = i < 0 ? h : h.slice(0, i), seg = jalan.split('/'), id = null;
    for (var n = seg.length; n > 0 && !id; n--) if (Halaman[seg.slice(0, n).join('/')]) id = seg.slice(0, n).join('/');
    var qh = parseQS(i < 0 ? '' : h.slice(i + 1)), ph = id ? seg.slice(id.split('/').length) : [], d = Halaman[id];
    if (!d || !d.muat || Date.now() - (niatTerakhir[h] || 0) < 30000 || ruteTertutup(id, ph, qh)) return;
    niatTerakhir[h] = Date.now(); Data.prefetch(d.muat(qh, ph), true);
  }, { passive: true });
});

/* ---------- PWA */
/* v1.9.1: menu "Pasang aplikasi" ada di atas Notifikasi (di HP: tombol Menu). Browser yang mendukung (Chrome, Edge, Android)
 * langsung menampilkan jendela pemasangan; browser lain (iPhone, Safari, Firefox) menampilkan langkahnya. Hilang bila aplikasi sudah terpasang. */
var PWA = {
  e: null, sudah: false,
  terpasang: function () { return this.sudah || navigator.standalone === true || !!(window.matchMedia && matchMedia('(display-mode: standalone)').matches); },
  pasang: function () { var e = this.e; if (!e) return this.panduan(); this.e = null; e.prompt(); },
  jenis: function () {
    var u = navigator.userAgent;
    if (/iPhone|iPad|iPod/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1)) return 'ios';
    if (/Android/.test(u)) return 'android';
    if (/Firefox/.test(u)) return 'firefox';
    return /Macintosh/.test(u) && /Safari/.test(u) && !/Chrom|Edg/.test(u) ? 'safari' : 'laptop';
  },
  panduan: function () {
    var L = {
      ios: [['Ketuk tombol <b>Bagikan</b> di browser (kotak dengan panah ke atas).', 'Pilih <b>Tambahkan ke Layar Utama</b>.', 'Ketuk <b>Tambah</b>.'], 'Pilihannya tidak ada? Buka alamat ini di Safari, bukan dari dalam Instagram atau TikTok.'],
      android: [['Ketuk menu <b>⋮</b> di pojok kanan atas Chrome.', 'Pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.', 'Ketuk <b>Instal</b>.'], 'Pilihannya tidak ada? Buka alamat ini di Chrome, bukan dari dalam Instagram atau TikTok.'],
      safari: [['Buka menu <b>File</b> di Safari.', 'Pilih <b>Tambahkan ke Dock</b>.', 'Klik <b>Tambah</b>.'], 'Butuh macOS Sonoma atau yang lebih baru. Di macOS lama, buka alamat ini di Chrome.'],
      firefox: [['Buka alamat ini di <b>Chrome</b> atau <b>Edge</b>.', 'Klik <b>Pasang aplikasi</b> di menu yang sama.'], 'Firefox di komputer belum bisa memasang aplikasi dari situs.'],
      laptop: [['Lihat ujung kanan kolom alamat browser, lalu klik ikon <b>pasang</b> (layar dengan panah ke bawah).', 'Klik <b>Instal</b>.'], 'Ikonnya tidak ada? Buka menu browser dan cari pilihan instal.']
    }[this.jenis()];
    UI.modal({ judul: 'Pasang aplikasi di perangkat', isi: '<ol class="langkah-pasang">' + L[0].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol><p class="redup kecil">' + L[1] + '</p><p class="redup kecil" style="margin-top:6px">Sudah pernah dipasang? Buka Nalar dari layar utama atau daftar aplikasi.</p>' });
  },
  segarkan: function () { var t = this.terpasang(); document.querySelectorAll('[data-pasang]').forEach(function (b) { b.hidden = t; }); }
};
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); PWA.e = e; PWA.sudah = false; PWA.segarkan(); });
window.addEventListener('appinstalled', function () { PWA.sudah = true; PWA.e = null; PWA.segarkan(); UI.toast('Aplikasi terpasang. Buka Nalar dari layar utama atau daftar aplikasi.', 'ok'); });
if ('serviceWorker' in navigator && !DEMO && location.protocol === 'https:') window.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js').catch(function () { }); });

/* ---------- Polling adaptif ringan: hanya saat tab terlihat */
var aktifTerakhir = Date.now();
['click', 'keydown', 'touchstart'].forEach(function (e) { document.addEventListener(e, function () { aktifTerakhir = Date.now(); }, { passive: true }); });
(function polling() {
  var jeda2 = Date.now() - aktifTerakhir > 120000 ? 180000 : 60000;
  setTimeout(function () {
    if (Sesi.token && document.visibilityState === 'visible' && !DEMO) API.panggil('auth.boot', {}, { diam: true }).then(function (b) { if (hashData(b) !== hashData(Sesi.boot)) { Sesi.terapkanBoot(b); Shell.perbarui(); } }).catch(function () { });
    polling();
  }, jeda2);
})();

/* ---------- Boot aplikasi */
function mulaiApp() {
  var siap = DEMO ? UI.muatSkrip('js/logika.js').then(function () { return UI.muatSkrip('js/demo.js'); }).then(function () { return Demo.siapkan(); }) : Promise.resolve();
  siap.then(function () {
    window.addEventListener('hashchange', function () { Router.tampilkan(); });
    if (!Sesi.muat()) { document.querySelector('.splash') && document.querySelector('.splash').remove(); return Router.tampilkan(); }
    var lama = Sesi.bootTersimpan();
    if (lama) {
      Sesi.terapkanBoot(lama); Data.pulihkanSesi(); Router.tampilkan(); document.querySelector('.splash') && document.querySelector('.splash').remove();
      API.panggil('auth.boot', {}, { diam: true }).then(function (b) { if (hashData(b) !== hashData(lama)) { var kunciLama = Sesi.terkunci(); Sesi.terapkanBoot(b); Shell.perbarui(); if (kunciLama !== Sesi.terkunci() && Router.kini && (ROUTE_BELAJAR[Router.kini.id] || Router.kini.id === 'beranda' || Router.kini.id === 'laporan')) Router.tampilkan({ diam: true }); } }).catch(function () { });
      prefetchPeran();
    } else {
      API.hangatkan('boot');
      Sesi.muatBoot().then(function () { document.querySelector('.splash') && document.querySelector('.splash').remove(); Router.tampilkan(); prefetchPeran(); }, function (e) {
        document.querySelector('.splash') && document.querySelector('.splash').remove();
        if (e.code === 'AUTH_REQUIRED') return;
        document.getElementById('app').innerHTML = '<div class="aplikasi"><div class="tengah-kanvas tengah" style="max-width:560px"><div class="logo-n" style="margin:0 auto 16px"><img src="./img/maskot.png" alt=""></div><h2>Tidak dapat terhubung</h2><p class="redup" style="margin:8px 0 18px">' + esc(e.message) + '</p><button class="tombol hitam" onclick="location.reload()">Coba lagi</button></div></div>';
      });
    }
  }).catch(function (e) { document.getElementById('app').innerHTML = '<p style="padding:40px">Gagal memuat aplikasi: ' + esc(e.message) + '</p>'; });
}
document.addEventListener('DOMContentLoaded', mulaiApp);
