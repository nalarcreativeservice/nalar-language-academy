/* =====================================================================
 * hal-admin.js — konsol admin: ringkasan, pengguna & jalur siswa,
 * kurikulum & konten, bank soal + validasi, materi & impor CSV,
 * tagihan/verifikasi/potongan/pengingat, laporan semua siswa,
 * manajemen AI, pengaturan/integrasi/migrasi.
 * ===================================================================== */
var LV = ['N5', 'N4', 'N3'], KOMP = ['hiragana', 'katakana', 'kotoba', 'bunpou', 'kanji', 'dokkai', 'choukai', 'situasi'];
function warnaKomp(k) { return { bunpou: 'ungu', kotoba: 'mint', kanji: 'pink', kana: 'biru', hiragana: 'biru', katakana: 'biru', choukai: 'ungu', dokkai: 'peach', situasi: 'hijau' }[k] || 'abu'; }
function judulAdmin(judul, sub, kanan) { return '<div class="judul-hal"><div><h1>' + esc(judul) + '</h1>' + (sub ? '<p class="redup" style="margin-top:4px;font-size:15px">' + esc(sub) + '</p>' : '') + '</div>' + (kanan ? '<div class="kanan-atas">' + kanan + '</div>' : '') + '</div>'; }
function setelQ(ctx, patch) { var q = Object.assign({}, ctx.q, patch); Object.keys(q).forEach(function (k) { if (q[k] === '' || q[k] === null) delete q[k]; }); location.hash = '#/' + ctx.id + qs(q); }

/* ---------- Ringkasan */
Router.daftar('admin', { judul: 'Ringkasan', peran: ['admin'], muat: function () { return [['admin.ringkas', {}]]; }, render: function (ctx) {
  return Q('admin.ringkas').then(function (d) {
    if (ctx.basi()) return;
    var k = d.keuangan, lvl = d.siswa.per_level, totL = LV.reduce(function (a, l) { return a + (lvl[l] || 0); }, 0) || 1;
    function stat(warna, label, nilai, ikon, href, sub) { return '<a class="kartu ' + warna + '" href="' + href + '" style="display:block"><div class="baris rata"><span class="redup">' + label + '</span>' + ik(ikon) + '</div><div class="angka" style="font-size:30px;font-weight:700;margin-top:8px">' + nilai + '</div>' + (sub ? '<span class="redup kecil">' + sub + '</span>' : '') + '</a>'; }
    ctx.el.innerHTML = judulAdmin('Ringkasan', 'Pantau siswa, keuangan, bank soal, dan AI dalam satu layar.', '<a class="tombol" href="#/admin/laporan">' + ik('grafik') + 'Laporan siswa</a>') +
      '<div class="grid g4">' + stat('lavender', 'Siswa aktif', d.siswa.aktif, 'pengguna', '#/admin/siswa', d.siswa.aktif7 + ' aktif 7 hari terakhir') + (d.kode ? stat('mint', 'Aktivasi bulan ini', d.kode.bulan_ini, 'gembok', '#/admin/kode?status=dipakai', '≈ ' + UI.rp(d.kode.bulan_ini * d.kode.harga)) +
        stat('biru', 'Siswa lifetime', d.kode.dipakai, 'pengguna', '#/admin/kode?status=dipakai', 'total kode terpakai') + stat(d.kode.tersedia ? 'peach' : 'pink', 'Kode tersedia', d.kode.tersedia, 'struk', '#/admin/kode?status=tersedia', d.kode.tersedia ? 'siap dikirim ke pembeli' : 'buat kode baru') :
        stat('mint', 'Lunas bulan ini', UI.rp(k.lunas_bulan_ini), 'uang', '#/admin/tagihan?tab=semua', '') + stat(k.tunggakan ? 'pink' : 'biru', 'Tunggakan', UI.rp(k.tunggakan), 'peringatan', '#/admin/tagihan?tab=semua&status=terlambat', k.terlambat + ' tagihan terlambat') + stat('peach', 'Menunggu verifikasi', k.verifikasi, 'struk', '#/admin/tagihan', 'bukti transfer')) + '</div>' +
      '<div class="grid g3" style="margin-top:20px"><div class="kartu"><h3 style="margin-bottom:14px">Sebaran level siswa</h3>' + LV.map(function (l) { var n = lvl[l] || 0; return '<div class="baris nowrap" style="margin-bottom:10px"><span style="width:34px" class="tebal">' + l + '</span><div class="bilah ungu"><i style="width:' + Math.round(n / totL * 100) + '%"></i></div><span class="angka" style="width:28px;text-align:right">' + n + '</span></div>'; }).join('') + '</div>' +
      '<div class="kartu"><h3 style="margin-bottom:14px">Bank soal</h3><div class="grid g3" style="gap:8px"><div class="stat"><div class="lbl">Terbit</div><div class="nil">' + d.soal.terbit + '</div></div><a class="stat" href="#/admin/soal?status=menunggu_validasi" style="background:var(--kuning-bg)"><div class="lbl">Validasi</div><div class="nil">' + d.soal.menunggu + '</div></a><div class="stat"><div class="lbl">Draf</div><div class="nil">' + d.soal.draf + '</div></div></div><p class="redup kecil" style="margin-top:12px">Terbit per level: ' + LV.map(function (l) { return l + ' ' + (d.soal.per_level[l] || 0); }).join(' · ') + '</p><p class="redup kecil">Kurikulum terbit: ' + d.kurikulum.terbit + ' dari ' + d.kurikulum.total + ' bab</p></div>' +
      '<div class="kartu mint"><h3 style="margin-bottom:14px">AI hari ini</h3><div class="grid g2" style="gap:8px"><div class="stat" style="background:#fff"><div class="lbl">Panggilan AI</div><div class="nil">' + d.ai.live + '</div></div><div class="stat" style="background:#fff"><div class="lbl">Dari cache</div><div class="nil">' + d.ai.cache + '</div></div></div><p class="redup kecil" style="margin-top:12px">Batas global ' + d.ai.kuota_global + '/hari · mode ' + esc(d.ai.mode === 'tanpa_ai' ? 'tanpa AI' : 'aktif') + '</p><a class="tombol kecil" style="margin-top:10px" href="#/admin/ai">Kelola AI</a></div></div>' +
      (d.notif_gagal ? '<div class="kartu pink baris" style="margin-top:20px">' + ik('peringatan') + '<span style="flex:1">' + d.notif_gagal + ' pesan WA/email gagal terkirim.</span><a class="tombol kecil" href="#/admin/tagihan?tab=notif">Lihat</a></div>' : '');
  });
} });

/* ---------- Pengguna & siswa */
Router.daftar('admin/siswa', { judul: 'Pengguna', peran: ['admin'], kerangka: 'tabel', muat: function () { return [['admin.pengguna.list', {}]]; }, render: function (ctx) {
  return Q('admin.pengguna.list', {}).then(function (rows) {
    if (ctx.basi()) return;
    var st = ctx.st; st.q = st.q || ''; st.peran = st.peran || 'siswa';
    function tabel() {
      var q = st.q.toLowerCase(), r = rows.filter(function (u) { return u.peran === st.peran && (!q || (u.nama + ' ' + u.email + ' ' + u.no_wa).toLowerCase().indexOf(q) >= 0); });
      return '<div class="tabel-wrap hp-kartu"><table class="tabel tabel-hp"><thead><tr><th>Nama</th><th>Kontak</th>' + (st.peran === 'siswa' ? '<th>Akses</th><th>Level</th><th>Target</th><th>Sesi</th><th>Aktif terakhir</th><th>Tunggakan</th>' : '<th>Login terakhir</th>') + '<th>Status</th></tr></thead><tbody>' +
        (r.length ? r.map(function (u) { return '<tr class="klik" data-aksi="buka" data-id="' + esc(u.id) + '"><td class="utama-hp" data-l="Nama"><b>' + esc(u.nama) + '</b></td><td data-l="Kontak"><span class="redup kecil">' + esc(u.email) + '<br>' + esc(u.no_wa) + '</span></td>' + (st.peran === 'siswa' ? '<td data-l="Akses">' + lencanaAkses(u) + '</td><td data-l="Level"><span class="lencana biru polos">' + esc(u.level) + '</span>' + (u.placement ? '' : ' <span class="lencana kuning polos">belum placement</span>') + '</td><td data-l="Target">' + esc(u.target) + '</td><td data-l="Sesi">' + u.sesi + '</td><td data-l="Aktif">' + esc(u.aktif_terakhir ? UI.tgl(u.aktif_terakhir) : '-') + '</td><td data-l="Tunggakan">' + (u.tunggakan ? '<b style="color:var(--merah-ink)">' + UI.rp(u.tunggakan) + '</b>' : '-') + '</td>' : '<td data-l="Login">' + esc(u.tgl_login || '-') + '</td>') + '<td data-l="Status"><span class="lencana ' + (u.status === 'aktif' ? 'hijau' : 'abu') + '">' + esc(u.status) + '</span></td></tr>'; }).join('') : '<tr><td colspan="9">' + UI.kosong('Belum ada pengguna.') + '</td></tr>') + '</tbody></table></div>';
    }
    ctx.el.innerHTML = judulAdmin('Pengguna', 'Akun siswa & admin, jalur belajar, dan kontrol manual.', '<button class="tombol hitam" data-aksi="baru">' + ik('tambah') + 'Tambah pengguna</button>') +
      '<div class="baris" style="margin-bottom:14px"><div class="segmen"><button data-aksi="peran" data-p="siswa" class="' + (st.peran === 'siswa' ? 'aktif' : '') + '">Siswa<span class="n">' + rows.filter(function (u) { return u.peran === 'siswa'; }).length + '</span></button><button data-aksi="peran" data-p="admin" class="' + (st.peran === 'admin' ? 'aktif' : '') + '">Admin<span class="n">' + rows.filter(function (u) { return u.peran === 'admin'; }).length + '</span></button></div><div class="cari" style="flex:1;min-width:220px">' + ik('cari') + '<input id="q" placeholder="Cari nama, email, nomor" value="' + esc(st.q) + '"></div></div><div id="tb">' + tabel() + '</div>';
    ctx.el.querySelector('#q').oninput = debounce(function (e) { st.q = e.target.value; ctx.el.querySelector('#tb').innerHTML = tabel(); }, 150);
    function formAkses(u) {
      UI.modal({ judul: 'Ubah akses · ' + u.nama, isi: '<div class="form" id="fa"><p class="redup kecil">Status sekarang: ' + lencanaAkses(u) + '. Otomatis = mengikuti pembayaran (lunas → penuh, lewat jatuh tempo → placement saja, tanpa masa tenggang). Ubah manual hanya untuk kasus khusus dan tercatat di log.</p>' +
        UI.isian('akses_manual', 'Akses', { nilai: u.akses_manual || '', pilihan: [['', 'Otomatis (ikut tagihan)'], ['penuh', 'Paksa akses penuh'], ['placement_saja', 'Paksa placement saja']] }) + UI.isian('alasan', 'Alasan (wajib untuk ubah manual)', { ph: 'mis. keringanan biaya bulan ini' }) + '</div>',
        tombol: [{ label: 'Batal' }, { label: 'Simpan', kelas: 'hitam', aksi: function (m) { var f = UI.form(m.querySelector('#fa')); f.id = u.id; return T('admin.akses.simpan', f).then(function (r) { UI.toast('Akses: ' + (r.akses.status === 'penuh' ? 'penuh' : 'placement saja') + (r.akses.demo ? ' (Mode Demo aktif)' : ''), 'ok'); ctx.muatUlang(); }); } }] });
    }
    function formPengguna(u) {
      u = u || { peran: st.peran, status: 'aktif' };
      UI.modal({ judul: u.id ? 'Ubah pengguna' : 'Tambah pengguna', isi: '<div class="form" id="fp">' + UI.isian('nama', 'Nama', { nilai: u.nama }) + '<div class="grid g2">' + UI.isian('email', 'Email', { tipe: 'email', nilai: u.email }) + UI.isian('no_wa', 'WhatsApp', { nilai: u.no_wa }) + '</div><div class="grid g2">' + UI.isian('peran', 'Peran', { nilai: u.peran, pilihan: [['siswa', 'Siswa'], ['admin', 'Admin']] }) + UI.isian('status', 'Status', { nilai: u.status, pilihan: [['aktif', 'Aktif'], ['nonaktif', 'Nonaktif']] }) + '</div>' + UI.isian('biaya_bulanan', 'Biaya bulanan khusus (Rp, kosong = bawaan)', { tipe: 'number', nilai: u.biaya_bulanan }) + '</div>',
        tombol: [{ label: 'Batal' }, { label: 'Simpan', kelas: 'hitam', aksi: function (m) { var f = UI.form(m.querySelector('#fp')); f.id = u.id; f.kontak_wali = u.kontak_wali || ''; /* v1.8.4: kolom wali dihapus dari layar; data lama tidak ikut terhapus */ return T('admin.pengguna.simpan', f).then(function (r) { if (r.sandi_awal) UI.modal({ judul: 'Akun dibuat', isi: '<p>Berikan sandi awal ini kepada pengguna (hanya tampil sekali):</p><div class="kartu lilac" style="margin-top:12px;font-family:monospace;font-size:20px;text-align:center">' + esc(r.sandi_awal) + '</div><p class="redup kecil" style="margin-top:10px">Pengguna dapat menggantinya di menu Profil.</p>', tombol: [{ label: 'Selesai', kelas: 'hitam' }] }); else UI.toast('Tersimpan', 'ok'); ctx.muatUlang(); }); } }] });
    }
    ctx.aksi({
      peran: function (b) { st.peran = b.getAttribute('data-p'); Router.tampilkan({ diam: true }); },
      baru: function () { formPengguna(); },
      buka: function (tr) {
        var u = rows.filter(function (x) { return x.id === tr.getAttribute('data-id'); })[0]; if (!u) return;
        if (u.peran !== 'siswa') return formPengguna(u);
        var l = UI.laci({ judul: u.nama, isi: UI.rangka('tabel'), kaki: '<button class="tombol" data-x="akses">' + ik('gembok') + 'Ubah akses</button><button class="tombol" data-x="ubah">' + ik('pena') + 'Ubah akun</button><button class="tombol" data-x="sandi">' + ik('kunci') + 'Reset sandi</button><a class="tombol hitam" href="#/laporan?id_siswa=' + esc(u.id) + '">' + ik('grafik') + 'Laporan</a><button class="tombol" data-x="reset" style="color:var(--merah-ink)">' + ik('ulang') + 'Reset progres</button><button class="tombol" data-x="hapus" style="background:var(--merah-bg);color:var(--merah-ink);border-color:transparent">' + ik('tong') + 'Hapus siswa</button>' });
        l.el.querySelector('[data-x=reset]').onclick = function () { konfirmasiHapusSiswa(u, 'reset', function () { l.tutup(); ctx.muatUlang(); }); };
        l.el.querySelector('[data-x=hapus]').onclick = function () { konfirmasiHapusSiswa(u, 'hapus', function () { l.tutup(); ctx.muatUlang(); }); };
        l.el.querySelector('[data-x=ubah]').onclick = function () { l.tutup(); formPengguna(u); };
        l.el.querySelector('[data-x=akses]').onclick = function () { l.tutup(); formAkses(u); };
        l.el.querySelector('[data-x=sandi]').onclick = function () { UI.yakin('Reset sandi ' + u.nama + '?', 'Sandi lama tidak berlaku dan semua sesinya berakhir.', 'Reset', 'merah').then(function (ok) { if (ok) T('admin.pengguna.resetSandi', { id: u.id }).then(function (r) { UI.modal({ judul: 'Sandi baru', isi: '<div class="kartu lilac" style="font-family:monospace;font-size:20px;text-align:center">' + esc(r.sandi_baru) + '</div>', tombol: [{ label: 'Selesai', kelas: 'hitam' }] }); }, UI.galat); }); };
        var janjiKana = Q('kana.status', { id_siswa: u.id }).catch(function () { return null; });
        Q('admin.siswa.detail', { id_siswa: u.id }).then(function (d) {
          var isi = l.el.querySelector('.isi-l'), j = d.jalur;
          janjiKana.then(function (ks) { if (ks && window.kanaAdminHtml && isi.isConnected) isi.insertAdjacentHTML('beforeend', kanaAdminHtml(ks)); });
          isi.innerHTML = '<div class="grid g3" style="gap:8px"><div class="stat" style="background:#fff"><div class="lbl">Sesi</div><div class="nil">' + d.statistik.sesi + '</div></div><div class="stat" style="background:#fff"><div class="lbl">Akurasi</div><div class="nil">' + d.statistik.akurasi + '%</div></div><div class="stat" style="background:#fff"><div class="lbl">Menit</div><div class="nil">' + d.statistik.menit + '</div></div></div>' +
            '<div class="kartu"><h3 style="margin-bottom:10px">Profil kemampuan</h3>' + (d.profil.length ? UI.hbar(d.profil.map(function (p) { return { label: p.label + ' · tingkat ' + p.tingkat, nilai: p.skor }; }), 80) : '<p class="redup">Belum ada data.</p>') + '</div>' +
            (j ? '<form class="kartu form" id="fj"><h3>Jalur belajar ' + (j.ditimpa_admin ? '<span class="lencana kuning polos">ditimpa admin</span>' : '') + '</h3><div class="grid g2">' + UI.isian('target', 'Target', { nilai: j.target, pilihan: Object.keys(TARGET_L).map(function (x) { return [x, TARGET_L[x]]; }) }) + UI.isian('level_awal', 'Level awal', { nilai: LV.indexOf(j.level_awal) >= 0 ? j.level_awal : 'N5', pilihan: LV }) + '</div>' + UI.isian('tgl_ujian', 'Tanggal ujian', { tipe: 'date', nilai: j.tgl_ujian }) +
              '<div class="isian"><label>Tandai status bab (timpa manual)</label><div style="max-height:220px;overflow:auto;background:#fff;border-radius:14px;padding:6px 10px">' + d.bab.map(function (b) { return '<div class="baris rata" style="padding:6px 0;border-bottom:1px solid var(--garis)"><span class="kecil" style="flex:1;min-width:0">' + esc(b.level + ' · ' + b.judul) + '</span><select data-bab="' + esc(b.id) + '" style="height:32px;border-radius:10px;border:1px solid var(--garis2);font:inherit;font-size:12px"><option value="">' + esc(b.st) + '</option><option value="sudah">dikuasai</option><option value="belum">belum</option><option value="ulang">ulang</option></select></div>'; }).join('') + '</div></div>' +
              '<div class="baris"><button class="tombol hitam" type="submit">Simpan jalur</button>' + (j.ditimpa_admin ? '<button class="tombol" type="button" data-x="reset">Kembalikan otomatis</button>' : '') + '</div></form>' : '<div class="kartu kuning">Siswa belum memilih target belajar.</div>') +
            '<div class="kartu"><h3 style="margin-bottom:10px">Akses lifetime</h3>' + (d.kode ? '<div class="baris rata"><span class="lencana hijau polos">' + ik('cek', 'ik-kecil') + 'Aktif</span><b class="mono">' + esc(d.kode.kode) + '</b></div><p class="redup kecil" style="margin-top:4px">Diaktifkan ' + esc(String(d.kode.dipakai_pada || '').slice(0, 16)) + '</p>' : '<p class="redup">Belum memasukkan kode. Kirim kode dari menu Kode Akses.</p>') +
            (d.tagihan.length ? '<h4 style="margin:12px 0 4px">Tagihan lama</h4>' + d.tagihan.map(function (t) { return '<div class="baris rata" style="padding:6px 0"><span class="kecil">' + esc(t.nama_tagihan) + '</span><span>' + UI.rp(t.jumlah) + ' ' + UI.statusTagihan(t.status, t.status_label) + '</span></div>'; }).join('') : '') + '</div>';
          var fj = isi.querySelector('#fj');
          if (fj) {
            fj.onsubmit = function (e) { e.preventDefault(); var f = UI.form(fj), tandai = {}; fj.querySelectorAll('select[data-bab]').forEach(function (s) { if (s.value) tandai[s.getAttribute('data-bab')] = s.value; }); f.id_siswa = u.id; f.tandai = tandai; delete f.undefined; T('admin.jalur.simpan', f).then(function (r) { UI.toast('Jalur disimpan · level ' + r.level, 'ok'); l.tutup(); }, function (er) { UI.tampilGalat(fj, er); }); };
            var rs = fj.querySelector('[data-x=reset]'); if (rs) rs.onclick = function () { T('admin.jalur.simpan', { id_siswa: u.id, reset: true }).then(function () { UI.toast('Jalur kembali otomatis', 'ok'); l.tutup(); }, UI.galat); };
          }
        }, UI.galat);
      }
    });
    if (ctx.q.baru) ctx.nanti(function () { formPengguna(); });
  });
} });

/* ---------- Kurikulum & konten */
/* v1.9.2: bab yang sudah terbit tetapi polanya belum terlihat siswa — karena masih menunggu, atau karena belum diimpor */
function cekPolaBab(bab, pola) {
  var n = {}, o = { ids: [], tunggu: [], kosong: [] };
  pola.forEach(function (p) { var x = n[p.id_bab] = n[p.id_bab] || { terbit: 0, ids: [] }; if (p.status_validasi === 'terbit' || p.status_validasi === '') x.terbit++; else if (p.status_validasi === 'menunggu') x.ids.push(p.id); });
  bab.forEach(function (b) {
    if (b.status_terbit !== 'terbit') return; var x = n[b.id];
    if (x && x.ids.length) { o.tunggu.push(b); o.ids = o.ids.concat(x.ids); }
    else if (!(x && x.terbit) && b.jenis_bab !== 'pelengkap' && ['kanji', 'dokkai', 'choukai'].indexOf(b.kompetensi_utama) < 0) o.kosong.push(b);
  });
  return o;
}
/* [16,17,18,20] → "Bab 16–18, 20"; bab pelengkap ditulis judulnya */
function rentangBab(d) {
  var a = d.filter(function (b) { return b.jenis_bab !== 'pelengkap'; }).map(function (b) { return +b.nomor_bab; }).sort(function (x, y) { return x - y; }), g = [];
  a.forEach(function (x) { var t = g[g.length - 1]; if (t && x === t[1] + 1) t[1] = x; else g.push([x, x]); });
  return (g.length ? ['Bab ' + g.map(function (t) { return t[0] === t[1] ? t[0] : t[0] + '–' + t[1]; }).join(', ')] : []).concat(d.filter(function (b) { return b.jenis_bab === 'pelengkap'; }).map(function (b) { return b.judul_bab; })).join(', ');
}
function kartuPolaBab(c, lv) {
  var h = '';
  if (c.ids.length) h += '<div class="kartu peach cek-pola"><div class="tk"><b>' + ik('peringatan', 'ik-kecil') + ' ' + c.ids.length + ' pola belum terlihat siswa</b><p class="kecil">' + esc(rentangBab(c.tunggu)) + ' sudah terbit, tetapi polanya masih menunggu. Terbitkan setelah isinya diperiksa guru.</p></div><div class="baris"><a class="tombol" href="#/admin/materi?tab=PolaBunpou&level=' + esc(lv) + '&status=menunggu">Lihat</a><button class="tombol hitam" data-aksi="terbit-pola">' + ik('cek') + 'Terbitkan ' + c.ids.length + ' pola</button></div></div>';
  if (c.kosong.length) h += '<div class="kartu peach cek-pola"><div class="tk"><b>' + ik('peringatan', 'ik-kecil') + ' ' + esc(rentangBab(c.kosong)) + ' belum punya pola</b><p class="kecil">Babnya sudah terbit, tetapi berkas PolaBunpou-nya belum diimpor. Di Impor CSV, pilih tabel <b>PolaBunpou</b>, lalu Pindai dan Impor.</p></div><a class="tombol hitam" href="#/admin/materi?tab=impor">' + ik('impor') + 'Buka Impor CSV</a></div>';
  return h;
}
Router.daftar('admin/kurikulum', { judul: 'Kurikulum', peran: ['admin'], kerangka: 'tabel', muat: function (q) { var l = (q && q.level) || 'N5'; return [['admin.kurikulum.list', { level: l }], ['admin.data.list', { tabel: 'PolaBunpou', level: l, status: '', q: '' }]]; }, render: function (ctx) {
  var lv = ctx.q.level || 'N5';
  return Promise.all(this.muat(ctx.q).map(function (x) { return Q(x[0], x[1]); })).then(function (dua) {
    var rows = dua[0], cekP = cekPolaBab(rows, dua[1].rows);
    if (ctx.basi()) return;
    ctx.el.innerHTML = judulAdmin('Kurikulum', 'Urutan N5/N4 mengacu Minna no Nihongo (peta saja), N3 mengacu Soumatome. Isi materi ditulis sendiri.', '<button class="tombol hitam" data-aksi="baru">' + ik('tambah') + 'Tambah bab</button>') +
      '<div class="tab-pil" style="margin-bottom:16px">' + LV.map(function (l) { return '<a href="#/admin/kurikulum?level=' + l + '" class="' + (l === lv ? 'aktif' : '') + '">' + l + '</a>'; }).join('') + '</div>' + kartuPolaBab(cekP, lv) +
      '<div class="tabel-wrap hp-kartu"><table class="tabel tabel-hp"><thead><tr><th>Urutan</th><th>Bab</th><th>Acuan</th><th>Jenis</th><th>Kompetensi</th><th>Soal</th><th>Konten</th><th>Status</th><th></th></tr></thead><tbody>' +
      rows.map(function (b) { return '<tr><td data-l="Urutan">' + esc(b.urutan) + '</td><td class="utama-hp" data-l="Bab"><b>' + esc(b.judul_bab) + '</b><div class="redup kecil potong">' + esc(b.deskripsi) + '</div></td><td data-l="Acuan">' + esc(b.acuan_minna || '-') + '</td><td data-l="Jenis"><span class="lencana ' + (b.jenis_bab === 'pelengkap' ? 'mint' : 'abu') + ' polos">' + esc(b.jenis_bab) + '</span></td><td data-l="Kompetensi">' + esc(b.kompetensi_utama) + '</td><td data-l="Soal">' + b.jumlah_soal + '</td><td data-l="Konten">' + b.jumlah_konten + '</td><td data-l="Status"><label class="baris" style="gap:8px"><span class="saklar"><input type="checkbox" data-terbit="' + esc(b.id) + '" ' + (b.status_terbit === 'terbit' ? 'checked' : '') + '><span></span></span><span class="kecil">' + (b.status_terbit === 'terbit' ? 'Terbit' : 'Draf') + '</span></label></td><td class="aksi-sel"><button class="tombol kecil" data-aksi="konten" data-id="' + esc(b.id) + '">Konten</button> <button class="tombol kecil" data-aksi="ubah" data-id="' + esc(b.id) + '">' + ik('pena') + '</button></td></tr>'; }).join('') + '</tbody></table></div>';
    var peta = {}; rows.forEach(function (b) { peta[b.id] = b; });
    function simpan(b, patch) { return T('admin.kurikulum.simpan', Object.assign({}, b, patch)); }
    ctx.el.querySelectorAll('[data-terbit]').forEach(function (c) { c.onchange = function () { var b = peta[c.getAttribute('data-terbit')]; simpan(b, { status_terbit: c.checked ? 'terbit' : 'draf' }).then(function () { UI.toast(c.checked ? 'Bab diterbitkan' : 'Bab jadi draf', 'ok'); ctx.muatUlang(); }, function (e) { c.checked = !c.checked; UI.galat(e); }); }; });
    function formBab(b) {
      b = b || { level: lv, jenis_bab: 'inti', status_terbit: 'draf', kompetensi_utama: 'bunpou' };
      UI.modal({ judul: b.id ? 'Ubah bab' : 'Tambah bab', lebar: true, isi: '<div class="form" id="fk"><div class="grid g3">' + UI.isian('level', 'Level', { nilai: b.level, pilihan: LV }) + UI.isian('nomor_bab', 'Nomor bab', { nilai: b.nomor_bab }) + UI.isian('urutan', 'Urutan', { tipe: 'number', nilai: b.urutan }) + '</div>' + UI.isian('judul_bab', 'Judul bab', { nilai: b.judul_bab }) + UI.isian('deskripsi', 'Deskripsi', { tipe: 'textarea', baris: 2, nilai: b.deskripsi }) +
        '<div class="grid g3">' + UI.isian('acuan_minna', 'Acuan (mis. M1-L05)', { nilai: b.acuan_minna }) + UI.isian('jenis_bab', 'Jenis', { nilai: b.jenis_bab, pilihan: [['inti', 'Inti'], ['pelengkap', 'Pelengkap']] }) + UI.isian('kompetensi_utama', 'Kompetensi utama', { nilai: b.kompetensi_utama, pilihan: KOMP }) + '</div><div class="grid g3">' + UI.isian('target_ujian', 'Target ujian', { nilai: b.target_ujian || 'JLPT' }) + UI.isian('estimasi_menit', 'Estimasi (menit)', { tipe: 'number', nilai: b.estimasi_menit || 45 }) + UI.isian('status_terbit', 'Status', { nilai: b.status_terbit, pilihan: [['draf', 'Draf'], ['terbit', 'Terbit']] }) + '</div></div>',
        tombol: [{ label: 'Batal' }, { label: 'Simpan', kelas: 'hitam', aksi: function (m) { var f = UI.form(m.querySelector('#fk')); f.id = b.id; return T('admin.kurikulum.simpan', f).then(function () { UI.toast('Bab disimpan', 'ok'); ctx.muatUlang(); }); } }] });
    }
    ctx.aksi({
      'terbit-pola': function (el) {
        el.classList.add('memuat');
        T('admin.data.validasi', { tabel: 'PolaBunpou', ids: cekP.ids, setuju: true }).then(function (r) { UI.toast(r.diproses + ' pola diterbitkan', 'ok'); ctx.muatUlang(); }, function (e) { el.classList.remove('memuat'); UI.galat(e); });
      },
      baru: function () { formBab(); }, ubah: function (el) { formBab(peta[el.getAttribute('data-id')]); },
      konten: function (el) {
        var b = peta[el.getAttribute('data-id')];
        var l = UI.laci({ judul: 'Konten · ' + b.judul_bab, isi: UI.rangka('tabel') });
        function muat() {
          Q('admin.konten.list', { id_bab: b.id }, { paksa: true }).then(function (ks) {
            var isi = l.el.querySelector('.isi-l');
            isi.innerHTML = '<p class="redup kecil">Video: unggah ke YouTube (tidak terdaftar) lalu tempel tautannya. Audio/PDF: unggah ke folder Materi di Google Drive, bagikan "siapa saja yang memiliki link", tempel tautannya.</p>' + ks.map(function (k) { return '<div class="kartu datar" style="background:#fff"><div class="baris rata"><span class="lencana biru polos">' + esc(k.jenis) + ' · ' + esc(k.tahap) + '</span><button class="tombol kecil merah" data-hapus="' + esc(k.id) + '">' + ik('tong') + '</button></div><b style="display:block;margin-top:8px">' + esc(k.judul) + '</b>' + (k.tautan ? '<a class="kecil" style="color:var(--a-biru);word-break:break-all" href="' + esc(k.tautan) + '" target="_blank" rel="noopener">' + esc(k.tautan) + '</a>' : '') + (k.jenis !== 'teks' && !k.tautan ? '<p class="kecil" style="color:#B91C1C;margin-top:4px">Tautan kosong, jadi tidak tampil ke siswa. Hapus baris ini atau tambah konten baru dengan tautan.</p>' : k.jenis === 'video' && k.tautan && typeof videoEmbed === 'function' && !videoEmbed(k.tautan) ? '<p class="kecil" style="color:#B91C1C;margin-top:4px">Tautan ini tidak dikenali sebagai video YouTube atau Google Drive.</p>' : '') + (k.isi ? '<p class="redup kecil" style="margin-top:4px">' + esc(String(k.isi).slice(0, 160)) + '</p>' : '') + '</div>'; }).join('') +
              '<form class="kartu form" id="fkon" style="background:#fff"><h3>Tambah konten</h3><div class="grid g2">' + UI.isian('jenis', 'Jenis', { pilihan: [['video', 'Video (YouTube/Drive)'], ['audio', 'Audio (Drive)'], ['pdf', 'PDF (Drive)'], ['teks', 'Teks']] }) + UI.isian('tahap', 'Tahap', { pilihan: ['pengantar', 'kotoba', 'bunpou', 'kaiwa', 'choukai_dokkai'] }) + '</div>' + UI.isian('judul', 'Judul') + UI.isian('tautan', 'Tautan', { ph: 'https://youtu.be/… atau https://drive.google.com/file/d/…' }) + UI.isian('isi', 'Isi teks', { tipe: 'textarea', baris: 3 }) + '<button class="tombol hitam" type="submit">Tambah</button></form>';
            var f = isi.querySelector('#fkon');
            f.onsubmit = function (e) { e.preventDefault(); var d = UI.form(f); d.id_bab = b.id; d.urutan = ks.length + 1; T('admin.konten.simpan', d).then(function () { UI.toast('Konten ditambah', 'ok'); muat(); }, function (er) { UI.tampilGalat(f, er); }); };
            isi.querySelectorAll('[data-hapus]').forEach(function (x) { x.onclick = function () { T('admin.konten.hapus', { id: x.getAttribute('data-hapus') }).then(function () { muat(); }, UI.galat); }; });
          }, UI.galat);
        }
        muat();
      }
    });
  });
} });

/* ---------- Bank soal + laci validasi */
/* ---------- v1.3.0: format soal & gambar (unggah ke Drive, pratinjau) */
var FORMAT_SOAL = [['baca', 'Cara baca kanji (読み)'], ['tulis', 'Penulisan kanji/katakana (表記)'], ['konteks', 'Isian konteks (文脈)'], ['gambar', 'Soal bergambar (絵)'], ['arti', 'Kesamaan arti (言い換え)'], ['bunpou', 'Tata bahasa (文法)'], ['urut', 'Susun kalimat ★ (並べ替え)'], ['dokkai', 'Bacaan (読解)'], ['info', 'Cari informasi: jadwal/pengumuman (情報)'], ['situasi', 'Situasi di Jepang (場面)'], ['choukai', 'Choukai (聴解)'], ['umum', 'Umum']];
function srcGambar(v) {
  var s = String(v || '').split('|')[0].trim(), m = s.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=|thumbnail\?id=)([\w-]{20,})/) || (/^[\w-]{25,}$/.test(s) ? [0, s] : null);
  if (m) return 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w1000';
  return /^https:\/\/[^\s"'<>]+$/.test(s) || /^img\/[\w.\/-]+\.(svg|png|jpe?g|webp|gif)$/i.test(s) ? s : '';
}
function bidangGambar(nilai, label) {
  var src = srcGambar(nilai);
  return '<div class="bidang-gambar">' + UI.isian('gambar', label || 'Gambar (opsional)', { nilai: nilai || '', ph: 'Tautan Google Drive, https://…, atau img/soal/nama.svg' }) +
    '<div class="baris" style="gap:10px;margin-top:6px"><label class="tombol kecil" data-unggah-gambar>' + ik('unggah') + 'Unggah gambar<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden></label><span class="redup kecil">Teks alternatif untuk pembaca layar boleh ditulis setelah tanda |</span></div>' +
    '<div class="pratinjau-gambar"' + (src ? '' : ' hidden') + '><img alt="Pratinjau gambar" src="' + esc(src) + '"></div></div>';
}
/* delegasi: berlaku di semua form (bank soal & materi Bacaan) */
document.addEventListener('input', function (e) {
  if (!e.target || e.target.name !== 'gambar' || !e.target.closest('.bidang-gambar')) return;
  var w = e.target.closest('.bidang-gambar').querySelector('.pratinjau-gambar'), src = srcGambar(e.target.value);
  w.hidden = !src; if (src) w.querySelector('img').src = src;
});
document.addEventListener('change', function (e) {
  var lb = e.target && e.target.closest ? e.target.closest('[data-unggah-gambar]') : null; if (!lb || !e.target.files || !e.target.files[0]) return;
  var bg = lb.closest('.bidang-gambar'), inp = bg.querySelector('[name=gambar]'), w = bg.querySelector('.pratinjau-gambar');
  lb.classList.add('memuat');
  UI.bacaBerkas(e.target.files[0], 1600).then(function (f) {
    return T('admin.gambar.unggah', { berkas: { nama: f.nama, mime: f.mime, data: f.data } }).then(function (r) {
      var alt = String(inp.value || '').split('|')[1]; inp.value = r.tautan + (alt ? '|' + alt : '');
      w.hidden = false; w.querySelector('img').src = f.pratinjau || r.tautan; UI.toast(r.pesan, 'ok');
    });
  }).then(function () { lb.classList.remove('memuat'); e.target.value = ''; }, function (err) { lb.classList.remove('memuat'); e.target.value = ''; UI.galat(err); });
});

Router.daftar('admin/soal', { judul: 'Bank soal', peran: ['admin'], kerangka: 'tabel', muat: function (q) { q = q || {}; return [['admin.soal.list', { status: q.status || 'menunggu_validasi', level: q.level || '', kompetensi: q.kompetensi || '', tag: q.tag || '', sumber: q.sumber || '', q: q.q || '', hal: +q.hal || 1 }]]; }, render: function (ctx) {
  var f = { status: ctx.q.status || 'menunggu_validasi', level: ctx.q.level || '', kompetensi: ctx.q.kompetensi || '', tag: ctx.q.tag || '', sumber: ctx.q.sumber || '', q: ctx.q.q || '', hal: +ctx.q.hal || 1 };
  return Q('admin.soal.list', f).then(function (d) {
    if (ctx.basi()) return;
    var st = ctx.st, pilih = d.rows.filter(function (x) { return x.id === st.pilih; })[0] || d.rows[0];
    function sel(nama, label, opsi) { return '<select data-f="' + nama + '" aria-label="' + label + '"><option value="">' + label + ': Semua</option>' + opsi.map(function (o) { var v = Array.isArray(o) ? o[0] : o, l = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(v) + '"' + (f[nama] === v ? ' selected' : '') + '>' + label + ': ' + esc(l) + '</option>'; }).join('') + '</select>'; }
    function laciV(x) {
      if (!x) return '<div class="panel-validasi">' + UI.kosong('Pilih soal untuk divalidasi.', 'soal') + '</div>';
      return '<div class="panel-validasi"><div class="baris rata"><h3>Laci validasi <span class="chip" style="height:26px">#' + esc(x.id) + '</span></h3><span class="lencana ' + (x.sumber === 'AI' ? 'ungu' : 'abu') + ' polos">' + (x.sumber === 'AI' ? ik('robot', 'ik-kecil') + ' AI Sensei' : ik('pena', 'ik-kecil') + ' Manual') + '</span></div>' +
        '<div class="kartu"><div class="baris" style="gap:6px"><span class="lencana biru polos">' + esc(x.level) + '</span><span class="lencana ungu polos">' + esc(x.kompetensi) + '</span><span class="lencana peach polos">' + esc(x.tag) + '</span><span class="lencana abu polos">tingkat ' + x.tingkat + '</span>' + (x.format_auto ? '<span class="lencana hijau polos" title="Format soal">' + esc((FORMAT_SOAL.filter(function (f) { return f[0] === x.format_auto; })[0] || [0, x.format_auto])[1]) + '</span>' : '') + '</div>' + (x.g ? UI.gambarHtml(x.g) : '') + '<h3 class="jp" style="font-size:21px;margin-top:12px;line-height:1.9">' + UI.jp(x.pertanyaan) + '</h3>' + (x.bab ? '<p class="redup kecil">' + esc(x.bab) + '</p>' : '') + '</div>' +
        '<span class="redup kecil" style="letter-spacing:.08em">PILIHAN JAWABAN</span>' + x.pilihan.map(function (o, i) { return '<div class="opsi-v' + (String(i) === x.kunci ? ' kunci' : '') + '"><span class="huruf">' + (i + 1) + '</span><span style="flex:1">' + UI.jp(o) + '</span>' + (String(i) === x.kunci ? ik('cek-bulat') : '') + '</div>'; }).join('') +
        (x.penjelasan ? '<div class="kartu" style="background:#F1F6CF"><span class="redup kecil" style="letter-spacing:.08em">PENJELASAN</span><p style="margin-top:6px">' + esc(x.penjelasan) + '</p></div>' : '') + (x.catatan ? '<p class="redup kecil">Catatan: ' + esc(x.catatan) + '</p>' : '') +
        '<div class="baris" style="margin-top:auto;padding-top:14px;border-top:1px solid var(--garis)"><button class="tombol" data-aksi="ubah">' + ik('pena') + 'Ubah</button>' + (x.status !== 'terbit' ? '<button class="tombol merah besar" style="flex:1" data-aksi="tolak">' + ik('x') + 'Tolak</button><button class="tombol hijau besar" style="flex:1" data-aksi="setujui">' + ik('cek') + 'Setujui</button>' : '<button class="tombol besar" style="flex:1" data-aksi="tarik">Tarik jadi draf</button>') + '</div></div>';
    }
    var tot = Math.max(1, Math.ceil(d.total / d.per));
    ctx.el.innerHTML = judulAdmin('Bank Soal', 'Tinjau, saring, dan validasi soal JLPT & JFT sebelum diterbitkan ke siswa.', '<button class="tombol" data-aksi="konten-cek">' + ik('ulang') + 'Perbarui konten soal</button><button class="tombol" data-aksi="ai">' + ik('sparkle') + 'Buat dengan AI</button><button class="tombol hitam" data-aksi="baru">' + ik('tambah') + 'Tambah soal</button>') +
      '<div class="bank"><div><div class="segmen" style="margin-bottom:16px">' + [['draf', 'Draf'], ['menunggu_validasi', 'Menunggu validasi'], ['terbit', 'Terbit'], ['ditolak', 'Ditolak']].map(function (s) { return '<button data-aksi="status" data-s="' + s[0] + '" class="' + (f.status === s[0] ? 'aktif' : '') + '">' + s[1] + '<span class="n">' + (d.hitung[s[0]] || 0) + '</span></button>'; }).join('') + '</div>' +
      '<div class="filter-baris">' + sel('level', 'Level', LV) + sel('kompetensi', 'Kompetensi', KOMP) + sel('tag', 'Tag ujian', ['JLPT', 'JFT', 'umum']) + sel('sumber', 'Sumber', [['AI', 'AI'], ['manual', 'Manual']]) + '<div class="cari" style="flex:1;min-width:200px;height:46px">' + ik('cari') + '<input id="q" placeholder="Cari teks soal…" value="' + esc(f.q) + '"></div></div>' +
      (f.status !== 'terbit' && d.rows.length ? '<div class="baris" style="margin-bottom:10px"><button class="tombol kecil hijau" data-aksi="setujui-semua">' + ik('cek') + 'Setujui ' + d.rows.length + ' soal di halaman ini</button></div>' : '') +
      '<div class="tabel-wrap hp-kartu"><table class="tabel tabel-hp"><thead><tr><th>Soal</th><th>Kompetensi</th><th>Sumber</th><th>Status</th></tr></thead><tbody>' +
      (d.rows.length ? d.rows.map(function (x) { return '<tr class="klik' + (pilih && pilih.id === x.id ? ' pilih' : '') + '" data-aksi="pilih" data-id="' + esc(x.id) + '"><td class="utama-hp" data-l="Soal"><span class="lencana biru polos">' + esc(x.level) + '</span> <span class="jp potong" style="display:inline-block;vertical-align:middle;max-width:250px">' + esc(UI.polos(x.pertanyaan)) + '</span></td><td data-l="Kompetensi"><span class="lencana ' + warnaKomp(x.kompetensi) + ' polos">' + esc(x.kompetensi) + '</span></td><td data-l="Sumber"><span class="lencana ' + (x.sumber === 'AI' ? 'ungu' : 'abu') + ' polos">' + esc(x.sumber) + '</span></td><td data-l="Status"><span class="lencana ' + (x.status === 'terbit' ? 'hijau' : x.status === 'ditolak' ? 'merah' : 'kuning') + ' polos">' + esc(x.status === 'menunggu_validasi' ? 'Menunggu' : x.status) + '</span></td></tr>'; }).join('') : '<tr><td colspan="4">' + UI.kosong('Tidak ada soal di status ini.', 'soal') + '</td></tr>') + '</tbody></table></div>' +
      '<div class="baris rata" style="margin-top:12px"><span class="redup kecil">' + d.total + ' soal · halaman ' + d.hal + '/' + tot + '</span><div class="baris"><button class="tombol kecil" data-aksi="hal" data-h="' + (d.hal - 1) + '" ' + (d.hal <= 1 ? 'disabled' : '') + '>' + ik('kiri') + '</button><button class="tombol kecil" data-aksi="hal" data-h="' + (d.hal + 1) + '" ' + (d.hal >= tot ? 'disabled' : '') + '>' + ik('kanan') + '</button></div></div></div>' +
      '<div id="laci-v">' + laciV(pilih) + '</div></div>';
    ctx.el.querySelectorAll('select[data-f]').forEach(function (s) { s.onchange = function () { var p = {}; p[s.getAttribute('data-f')] = s.value; p.hal = ''; setelQ(ctx, p); }; });
    ctx.el.querySelector('#q').onkeydown = function (e) { if (e.key === 'Enter') setelQ(ctx, { q: e.target.value, hal: '' }); };
    function formSoal(x) {
      x = x || { level: 'N5', kompetensi: 'bunpou', tingkat: 2, pilihan: ['', '', '', ''], kunci: '0', tag: 'JLPT' };
      UI.modal({ judul: x.id ? 'Ubah soal ' + x.id : 'Tambah soal', lebar: true, isi: '<div class="form" id="fs"><div class="grid g4">' + UI.isian('level', 'Level', { nilai: x.level, pilihan: LV }) + UI.isian('kompetensi', 'Kompetensi', { nilai: x.kompetensi, pilihan: KOMP }) + UI.isian('tingkat', 'Tingkat (1–5)', { tipe: 'number', nilai: x.tingkat }) + UI.isian('tag', 'Tag ujian', { nilai: x.tag, pilihan: ['JLPT', 'JFT', 'umum', 'JFT,JLPT'] }) + '</div>' +
        UI.isian('format', 'Format soal (petunjuk もんだい otomatis berbahasa Jepang)', { nilai: x.format || '', pilihan: [['', 'Otomatis' + (x.format_auto ? ' (' + ((FORMAT_SOAL.filter(function (f) { return f[0] === x.format_auto; })[0] || [0, x.format_auto])[1]) + ')' : '')]].concat(FORMAT_SOAL) }) +
        UI.isian('pertanyaan', 'Pertanyaan — furigana: 漢字[かんじ] · isian: （　） · garis bawah: __kata__ · susun kalimat: ＿＿ ＿★＿', { tipe: 'textarea', baris: 2, nilai: x.pertanyaan }) + bidangGambar(x.gambar, 'Gambar soal (opsional): benda, situasi, jadwal, pengumuman') + '<div class="grid g2">' + [0, 1, 2, 3].map(function (i) { return UI.isian('p' + i, 'Pilihan ' + (i + 1), { nilai: x.pilihan[i] || '' }); }).join('') + '</div><div class="grid g3">' + UI.isian('kunci', 'Kunci jawaban', { nilai: x.kunci, pilihan: [['0', '1'], ['1', '2'], ['2', '3'], ['3', '4']] }) + UI.isian('id_bab', 'ID bab (opsional)', { nilai: x.id_bab }) + UI.isian('id_audio', 'ID audio choukai (opsional)', { nilai: x.id_audio }) + '</div>' + UI.isian('penjelasan', 'Penjelasan', { tipe: 'textarea', baris: 2, nilai: x.penjelasan }) + (x.id ? '' : UI.isian('status', 'Status awal', { pilihan: [['draf', 'Draf'], ['terbit', 'Langsung terbit']] })) + '</div>',
        tombol: [{ label: 'Batal' }, { label: 'Simpan', kelas: 'hitam', aksi: function (m) { var v = UI.form(m.querySelector('#fs')); v.pilihan = [v.p0, v.p1, v.p2, v.p3].filter(function (o) { return o.trim(); }); v.id = x.id; return T('admin.soal.simpan', v).then(function (r) { st.pilih = r.id; UI.toast('Soal disimpan', 'ok'); ctx.muatUlang(); }); } }] });
    }
    function validasi(ids, setuju, catatan) { return T('admin.soal.validasi', { ids: ids, setuju: setuju, catatan: catatan || '' }).then(function (r) { UI.toast(r.diproses + ' soal ' + (setuju ? 'diterbitkan' : 'ditolak'), 'ok'); st.pilih = null; ctx.muatUlang(); }, UI.galat); }
    ctx.aksi({
      status: function (b) { setelQ(ctx, { status: b.getAttribute('data-s'), hal: '' }); }, hal: function (b) { setelQ(ctx, { hal: b.getAttribute('data-h') }); },
      pilih: function (tr) { st.pilih = tr.getAttribute('data-id'); var x = d.rows.filter(function (r) { return r.id === st.pilih; })[0]; ctx.el.querySelectorAll('tr.pilih').forEach(function (t) { t.classList.remove('pilih'); }); tr.classList.add('pilih'); ctx.el.querySelector('#laci-v').innerHTML = laciV(x); if (window.innerWidth < 1100) ctx.el.querySelector('#laci-v').scrollIntoView({ behavior: 'smooth' }); },
      setujui: function () { validasi([pilih.id], true); }, tarik: function () { T('admin.soal.validasi', { ids: [pilih.id], setuju: false, status: 'draf' }).then(function () { ctx.muatUlang(); }, UI.galat); },
      tolak: function () { UI.modal({ judul: 'Tolak soal', isi: UI.isian('catatan', 'Alasan (opsional)', { tipe: 'textarea', baris: 2 }), tombol: [{ label: 'Batal' }, { label: 'Tolak', kelas: 'merah', aksi: function (m) { return validasi([pilih.id], false, m.querySelector('[name=catatan]').value); } }] }); },
      'setujui-semua': function () { UI.yakin('Setujui ' + d.rows.length + ' soal?', 'Pastikan Anda sudah memeriksa kunci dan penjelasannya.', 'Setujui', 'hijau').then(function (ok) { if (ok) validasi(d.rows.map(function (x) { return x.id; }), true); }); },
      ubah: function () { formSoal(pilih); }, baru: function () { formSoal(); },
      'konten-cek': function (b) {
        b.classList.add('memuat');
        Q('admin.konten.cek', {}, { paksa: true }).then(function (k) {
          b.classList.remove('memuat');
          var baris = function (n, t) { return '<div class="baris rata" style="padding:8px 0;border-top:1px solid var(--garis)"><span>' + t + '</span><b class="angka">' + n + '</b></div>'; };
          UI.modal({ judul: 'Perbarui konten soal v' + esc(k.versi), isi: '<p class="redup" style="margin-bottom:10px">Format JLPT: petunjuk もんだい berbahasa Jepang, soal moji-goi tanpa "Apa arti", soal kanji & situasi bergambar, dokkai jadwal/pengumuman. Soal buatan admin tidak disentuh; soal lama diarsipkan (tidak dihapus).</p>' +
            baris(k.arsip, 'Soal seed lama (bahasa Indonesia / N0) diarsipkan') + baris(k.diperbarui, 'Pilihan jawaban diubah ke bahasa Jepang') + baris(k.soal_baru, 'Soal baru ditambahkan') + baris(k.bacaan_baru, 'Bacaan bergambar ditambahkan') +
            '<p class="redup kecil" style="margin-top:10px">' + (k.perlu ? 'Aman dijalankan berulang.' : 'Konten sudah versi terbaru.') + (k.terakhir ? ' Terakhir diperbarui: ' + esc(k.terakhir) : '') + '</p>',
            tombol: k.perlu ? [{ label: 'Batal' }, { label: 'Perbarui sekarang', kelas: 'hitam', aksi: function () { return T('admin.konten.perbarui', {}).then(function (r) { UI.toast(r.pesan, 'ok'); ctx.muatUlang(); }); } }] : [{ label: 'Tutup' }] });
        }, function (e) { b.classList.remove('memuat'); if (e && e.code === 'NOT_FOUND') UI.toast('Backend Apps Script masih versi lama. Perbarui berkas backend ke v1.3.0 (termasuk Logika_Konten.gs) lalu deploy versi baru.', 'galat', 8000); else UI.galat(e); });
      },
      ai: function () {
        UI.modal({ judul: 'Buat soal dengan AI', isi: '<p class="redup" style="margin-bottom:12px">Soal dibuat batch dan masuk status <b>menunggu validasi</b>. AI diminta menulis soal orisinal, bukan menyalin buku/ujian resmi.</p><div class="form" id="fa"><div class="grid g2">' + UI.isian('level', 'Level', { nilai: 'N5', pilihan: LV }) + UI.isian('kompetensi', 'Kompetensi', { nilai: 'bunpou', pilihan: KOMP }) + '</div><div class="grid g2">' + UI.isian('jumlah', 'Jumlah (maks 10)', { tipe: 'number', nilai: 5 }) + UI.isian('tingkat', 'Tingkat (1–5)', { tipe: 'number', nilai: 2 }) + '</div></div>',
          tombol: [{ label: 'Batal' }, { label: 'Buat soal', kelas: 'hitam', aksi: function (m) { return T('admin.ai.buatSoal', UI.form(m.querySelector('#fa'))).then(function (r) { UI.toast(r.dibuat + ' soal dibuat oleh ' + r.penyedia + (r.ditolak ? ', ' + r.ditolak + ' dibuang (format rusak)' : ''), 'ok'); setelQ(ctx, { status: 'menunggu_validasi', sumber: 'AI' }); }); } }] });
      }
    });
    if (ctx.q.baru) ctx.nanti(function () { formSoal(); });
  });
} });

/* ---------- Materi (Kosakata, Kanji, Pola, Bacaan, Audio), sumber konten & impor CSV */
var TABEL_M = [['Kosakata', 'Kosakata'], ['Kanji', 'Kanji'], ['PolaBunpou', 'Pola bunpou'], ['Bacaan', 'Bacaan'], ['audio', 'Audio & uji'], ['SumberKonten', 'Sumber & lisensi'], ['impor', 'Impor CSV']];
var KOLOM_M = { Kosakata: ['level', 'id_bab', 'kata', 'baca', 'romaji', 'arti_id', 'jenis_kata', 'tema', 'contoh_kalimat'], Kanji: ['level', 'id_bab', 'kanji', 'kunyomi', 'onyomi', 'arti_id', 'contoh_kata'], PolaBunpou: ['level', 'id_bab', 'pola', 'arti_id', 'penjelasan', 'contoh_kalimat'], Bacaan: ['level', 'id_bab', 'jenis', 'judul', 'teks', 'terjemahan', 'gambar'], Audio: ['level', 'id_bab', 'jenis', 'judul', 'tautan_drive', 'transkrip', 'durasi_detik', 'sumber_audio'] };
/* ---------- Audio & uji kenaturalan (PRD 5.15): tanpa suara browser; terbit hanya bila lolos uji penutur asli */
var JENIS_AUDIO = [['dialog', 'Dialog'], ['pertanyaan', 'Pertanyaan'], ['pengumuman', 'Pengumuman'], ['kata', 'Kata'], ['kalimat_contoh', 'Kalimat contoh']];
function lencanaUji(a) { var m = { lulus: ['hijau', 'Lolos uji'], ditolak: ['merah', 'Ditolak'], belum: ['kuning', a.tautan ? 'Belum diuji' : 'Belum ada berkas'] }[a.uji] || ['kuning', 'Belum diuji']; return '<span class="lencana ' + m[0] + ' polos">' + m[1] + '</span>' + (a.skor ? ' <span class="redup kecil">' + esc(a.skor) + '/5</span>' : ''); }
function durasiAudio(file) { return new Promise(function (ok) { try { var u = URL.createObjectURL(file), a = new Audio(); a.preload = 'metadata'; a.onloadedmetadata = function () { URL.revokeObjectURL(u); ok(Math.round(a.duration) || 0); }; a.onerror = function () { ok(0); }; a.src = u; } catch (e) { ok(0); } }); }
function halAudio(ctx, kepala) {
  return Q('admin.audio.list', {}).then(function (d) {
    if (ctx.basi()) return;
    var st = ctx.st; st.f = st.f || ''; st.bf = st.bf || '';
    var babAda = d.rows.map(function (a) { return a.id_bab; }).filter(function (v, i, x) { return v && x.indexOf(v) === i; }).sort();
    if (st.bf && babAda.indexOf(st.bf) < 0) st.bf = '';
    var rows = d.rows.filter(function (a) { return (!st.f || a.uji === st.f || (st.f === 'siap' && a.siap)) && (!st.bf || a.id_bab === st.bf); }), r = d.ringkas;
    ctx.el.innerHTML = kepala +
      '<div class="grid g4" style="margin-bottom:16px"><div class="stat"><div class="lbl">Audio</div><div class="nil">' + r.total + '</div></div><div class="stat"><div class="lbl">Siap dipakai</div><div class="nil">' + r.siap + '</div></div><div class="stat"><div class="lbl">Belum diuji</div><div class="nil">' + r.belum + '</div></div><div class="stat"><div class="lbl">Soal choukai menunggu audio</div><div class="nil">' + d.choukai_menunggu + '</div></div></div>' +
      '<div class="kartu lilac" style="margin-bottom:16px"><b>' + ik('headphones', 'ik-kecil') + ' Standar audio natural</b><p class="redup kecil" style="margin-top:4px">Rekaman penutur asli selalu diutamakan dan tidak pernah ditimpa. Suara Google TTS (Chirp 3: HD) dibuat per bab di bawah, disimpan di Drive, lalu dinilai sekali per bab. Rekaman unggahan dinilai per audio (1–5). Hanya nilai kenaturalan ≥ ' + d.ambang + ' yang terdengar oleh siswa; soal choukai tanpa audio lolos tidak muncul. Suara bawaan browser tidak dipakai.</p></div><div id="tts-panel"></div>' +
      '<div class="baris rata" style="margin-bottom:12px;gap:10px;flex-wrap:wrap"><div class="tab-pil">' + [['', 'Semua'], ['belum', 'Belum diuji'], ['siap', 'Siap'], ['ditolak', 'Ditolak']].map(function (x) { return '<button data-aksi="saring" data-f="' + x[0] + '" class="' + (st.f === x[0] ? 'aktif' : '') + '">' + x[1] + '</button>'; }).join('') + '</div><div class="baris" style="gap:8px;flex-wrap:wrap"><select id="saring-bab" aria-label="Saring per bab" style="min-height:40px;border-radius:12px;padding:0 12px;border:1px solid var(--garis2);background:#fff;max-width:100%"><option value="">Semua bab (' + d.rows.length + ')</option>' + babAda.map(function (v) { return '<option value="' + esc(v) + '"' + (v === st.bf ? ' selected' : '') + '>' + esc(v) + ' (' + d.rows.filter(function (a) { return a.id_bab === v; }).length + ')</option>'; }).join('') + '</select><button class="tombol hitam" data-aksi="baru">' + ik('tambah') + 'Tambah audio</button></div></div>' +
      '<div class="tabel-wrap hp-kartu"><table class="tabel tabel-hp"><thead><tr><th>Audio</th><th>Sumber</th><th>Status uji</th><th>Dipakai</th><th>Aksi</th></tr></thead><tbody>' +
      (rows.length ? rows.map(function (a) {
        return '<tr><td class="utama-hp" data-l="Audio"><b>' + esc(a.judul) + '</b><br><span class="redup kecil">' + esc(a.level + ' · ' + (a.jenis || '-') + ' · ' + (a.kecepatan || 'normal') + (a.id_bab ? ' · ' + a.id_bab : '')) + '</span></td><td data-l="Sumber"><span class="kecil">' + esc(a.sumber || '-') + (a.pengisi ? '<br><span class="redup">' + esc(a.pengisi) + (a.jenis_suara ? ' · ' + esc(a.jenis_suara) : '') + '</span>' : '') + '</span></td><td data-l="Status">' + lencanaUji(a) + (a.penguji ? '<br><span class="redup kecil">' + esc(a.penguji) + '</span>' : '') + '</td><td data-l="Dipakai"><span class="kecil">' + a.soal + ' soal · ' + a.kosakata + ' kata</span></td>' +
          '<td data-l="Aksi"><div class="baris" style="gap:6px;flex-wrap:wrap">' + (a.url ? '<button class="tombol kecil" data-aksi="putar" data-url="' + esc(a.url) + '">' + ik('main') + 'Putar</button>' : '') + '<label class="tombol kecil" style="cursor:pointer">' + ik('unggah') + 'Unggah<input type="file" accept="audio/*" data-unggah="' + esc(a.id) + '" hidden></label><button class="tombol kecil ' + (a.tautan ? 'hitam' : '') + '" data-aksi="uji" data-id="' + esc(a.id) + '"' + (a.tautan ? '' : ' disabled') + '>' + ik('cek') + 'Uji</button><button class="tombol kecil hantu" data-aksi="ubah" data-id="' + esc(a.id) + '">' + ik('pena') + '</button></div></td></tr>';
      }).join('') : '<tr><td colspan="5">' + UI.kosong('Belum ada audio pada filter ini.', 'headphones') + '</td></tr>') + '</tbody></table></div>';
    var tts = panelTTS(ctx, ctx.el.querySelector('#tts-panel')), sb = ctx.el.querySelector('#saring-bab');
    if (sb) sb.onchange = function () { st.bf = sb.value; Router.tampilkan({ diam: true }); };
    function cari(id) { return d.rows.filter(function (a) { return a.id === id; })[0]; }
    function formAudio(a) {
      a = a || { level: 'N5', jenis: 'dialog', kecepatan: 'normal' };
      UI.modal({ judul: a.id ? 'Ubah audio' : 'Tambah audio', lebar: true, isi: '<div class="form" id="fau"><div class="grid g2">' + UI.isian('judul', 'Judul', { nilai: a.judul }) + UI.isian('level', 'Level', { nilai: a.level, pilihan: LV }) + UI.isian('jenis', 'Jenis', { nilai: a.jenis, pilihan: JENIS_AUDIO }) + UI.isian('kecepatan', 'Kecepatan', { nilai: a.kecepatan, pilihan: [['normal', 'Normal'], ['lambat', 'Lambat (pendamping)']] }) + UI.isian('id_bab', 'ID bab (opsional)', { nilai: a.id_bab }) + UI.isian('id_referensi', 'ID referensi (opsional)', { nilai: a.id_referensi, ph: 'mis. id kosakata / audio normal' }) +
        UI.isian('sumber_audio', 'Sumber suara', { nilai: a.sumber, pilihan: [['rekaman penutur asli', 'Rekaman penutur asli'], ['suara sintetis berlisensi', 'Suara sintetis berlisensi komersial']] }) + UI.isian('pengisi_suara', 'Pengisi suara', { nilai: a.pengisi }) + UI.isian('jenis_suara', 'Jenis suara', { nilai: a.jenis_suara, ph: 'mis. pria 30-an, wanita 20-an' }) + UI.isian('tautan_drive', 'Tautan Drive (atau unggah nanti)', { nilai: a.tautan }) + '</div>' +
        UI.isian('transkrip', 'Transkrip (bahasa lisan natural; kanji ambigu ditulis kana untuk suara sintetis)', { tipe: 'textarea', baris: 4, nilai: a.transkrip }) + '<p class="redup kecil">Mengubah berkas atau transkrip mengembalikan status ke "belum diuji".</p></div>',
        tombol: [{ label: 'Batal' }, { label: 'Simpan', kelas: 'hitam', aksi: function (m) { var f = UI.form(m.querySelector('#fau')); if (a.id) f.id = a.id; return T('admin.data.simpan', { tabel: 'Audio', data: f }).then(function () { UI.toast('Audio disimpan', 'ok'); ctx.muatUlang(); }); } }] });
    }
    function formUji(a) {
      var nilai = [['5', '5 — sangat natural'], ['4', '4 — natural'], ['3', '3 — cukup'], ['2', '2 — kaku'], ['1', '1 — seperti robot']];
      UI.modal({ judul: 'Uji kenaturalan · ' + a.judul, lebar: true, isi: '<div class="form" id="fuj"><div data-pemutar-uji>' + UI.pemutarHtml({ judul: a.judul, url: a.url }, { lambat: false }) + '</div>' + (a.transkrip ? '<div class="kartu datar jp" style="font-size:16px">' + UI.jp(a.transkrip) + '</div>' : '') +
        '<div class="grid g3">' + UI.isian('skor_kenaturalan', 'Kenaturalan', { nilai: a.skor || '', pilihan: [['', 'Pilih']].concat(nilai) }) + UI.isian('skor_kejelasan', 'Kejelasan', { nilai: a.skor_kejelasan || '', pilihan: [['', 'Pilih']].concat(nilai) }) + UI.isian('skor_kecepatan', 'Kecepatan', { nilai: a.skor_kecepatan || '', pilihan: [['', 'Pilih']].concat(nilai) }) + '</div>' +
        UI.isian('penguji', 'Penguji (penutur asli / pengajar mahir)', { nilai: a.penguji }) + UI.isian('catatan', 'Catatan', { tipe: 'textarea', baris: 2, nilai: a.catatan }) + '<p class="redup kecil">Terbit bila nilai kenaturalan ≥ ' + d.ambang + '. Selain itu ditolak dan dibuat ulang.</p></div>',
        siap: function (el) { UI.pasangPemutar(el.querySelector('[data-pemutar-uji]'), { judul: a.judul, url: a.url }, { state: {} }); },
        onTutup: function () { UI.hentikanAudio(); },
        tombol: [{ label: 'Batal' }, { label: 'Simpan hasil uji', kelas: 'hitam', aksi: function (m) { var f = UI.form(m.querySelector('#fuj')); f.id = a.id; return T('admin.audio.uji', f).then(function (r) { UI.toast(r.pesan, r.lulus ? 'ok' : 'galat'); ctx.muatUlang(); }); } }] });
    }
    ctx.el.querySelectorAll('[data-unggah]').forEach(function (inp) {
      inp.onchange = function () {
        var file = inp.files[0], id = inp.getAttribute('data-unggah'), lb = inp.closest('label'); if (!file) return;
        if (!/^audio\//.test(file.type)) return UI.toast('Pilih berkas audio (MP3, M4A, OGG, WAV).', 'galat');
        if (file.size > 10 * 1024 * 1024) return UI.toast('Berkas audio maksimal 10 MB.', 'galat');
        lb.classList.add('memuat');
        durasiAudio(file).then(function (dur) {
          var fr = new FileReader(); fr.onload = function () {
            T('admin.audio.unggah', { id: id, durasi: dur, berkas: { nama: file.name, mime: file.type === 'audio/mp3' ? 'audio/mpeg' : file.type, data: String(fr.result).split(',')[1] } }).then(function (r) { UI.toast(r.pesan, 'ok'); ctx.muatUlang(); }, function (e) { lb.classList.remove('memuat'); UI.galat(e); });
          }; fr.readAsDataURL(file);
        });
      };
    });
    ctx.aksi({
      saring: function (b) { st.f = b.getAttribute('data-f'); Router.tampilkan({ diam: true }); },
      baru: function () { formAudio(); },
      ubah: function (b) { formAudio(cari(b.getAttribute('data-id'))); },
      uji: function (b) { formUji(cari(b.getAttribute('data-id'))); },
      putar: function (b) { UI.putar(b.getAttribute('data-url'), b); },
      'tts-buat': function (b) { tts.buat(false, b); }, 'tts-ulang': function (b) { tts.ulang(b); }, 'tts-dengar': function (b) { tts.dengar(b); }, 'tts-lulus': function (b) { tts.lulus(b); }
    });
  });
}
/* Panel suara Google TTS per bab: buat (bertahap, beberapa panggilan) → dengar sampel → luluskan satu bab */
var JENIS_TTS = { kosakata: 'Kata', kalimat: 'Contoh kalimat', kana: 'Kana', dialog: 'Dialog', pengumuman: 'Pengumuman', pertanyaan: 'Pertanyaan' };
function panelTTS(ctx, wadah) {
  var st = ctx.st.tts = ctx.st.tts || { bab: '', didengar: {} }, data = null;
  function angka(n) { return Number(n || 0).toLocaleString('id-ID'); }
  function sampel(item) {
    var tunggu = item.filter(function (x) { return x.status === 'belum' && x.url; }), pilih = [], jenis = {};
    tunggu.forEach(function (x) { if (!jenis[x.jenis] && pilih.length < 8) { jenis[x.jenis] = 1; pilih.push(x); } });
    tunggu.forEach(function (x) { if (pilih.length < 8 && pilih.indexOf(x) < 0) pilih.push(x); });
    return { tunggu: tunggu, pilih: pilih };
  }
  function didengar() { return data && data.item ? data.item.filter(function (x) { return x.status === 'belum' && st.didengar[x.kunci]; }).length : 0; }
  function gambar() {
    var d = data, pk = d.pakai, persen = pk.batas > 0 ? Math.min(100, pk.permintaan / pk.batas * 100) : 0;
    var opsi = '<option value="">Pilih bab…</option>' + ['N5', 'N4', 'N3'].map(function (lv) { var bs = d.daftar_bab.filter(function (b) { return b.level === lv; }); return bs.length ? '<optgroup label="' + lv + '">' + bs.map(function (b) { return '<option value="' + esc(b.id) + '"' + (b.id === st.bab ? ' selected' : '') + '>' + esc(b.id + ' · ' + b.judul) + '</option>'; }).join('') + '</optgroup>' : ''; }).join('');
    var h = '<div class="kartu" style="margin-bottom:16px"><div class="baris rata" style="align-items:flex-start;gap:10px;flex-wrap:wrap"><div style="flex:1 1 280px;min-width:0"><h3>' + ik('headphones', 'ik-kecil') + ' Suara Gemini TTS per bab</h3><p class="redup kecil" style="margin-top:4px">Suara dibuat sekali di server (kunci Gemini dari Manajemen AI) dan disimpan di Drive. Banyak kata digabung dalam satu permintaan agar hemat kuota. Dengarkan beberapa sampel, lalu nilai satu bab sekaligus.</p></div>' +
      (d.aktif ? '<span class="lencana hijau">' + (d.server ? 'Aktif · ' : 'Pratinjau · ') + esc(namaSuara(d.suara) + ' & ' + namaSuara(d.suara_2)) + '</span>' : '<a class="lencana kuning" href="#/admin/ai">Kunci Gemini belum diisi → Manajemen AI</a>') + '</div>' +
      '<p class="kecil" style="margin-top:10px">Permintaan hari ini: <b>' + pk.permintaan + '</b>' + (pk.batas > 0 ? ' dari ' + pk.batas : ' (tanpa batas)') + ' · ' + pk.item + ' suara dibuat · model ' + esc(d.model) + (d.server ? '' : ' <span class="redup">(mode pratinjau: suara diganti nada, Gemini tidak dipanggil)</span>') + '</p><div class="tts-meter"><i style="width:' + persen.toFixed(1) + '%"></i></div><p class="redup kecil" style="margin-top:6px">Kuota paket gratis direset sekitar pukul 15.00 WIB. Batas diatur di Pengaturan → TTS_BATAS_HARIAN.</p>' +
      '<div class="isian" style="margin-top:14px"><label for="tts-bab">Bab</label><select id="tts-bab">' + opsi + '</select></div>';
    if (d.bab) {
      var r = d.ringkas, s = sampel(d.item), dg = didengar(), minimal = Math.min(3, s.tunggu.length);
      h += '<div class="tts-ringkas"><span>Perlu dibuat <b>' + r.perlu + '</b>' + (r.perlu ? ' · ±' + angka(r.karakter_perlu) + ' karakter' : '') + '</span><span>Menunggu uji <b>' + r.belum + '</b></span><span>Lulus <b>' + r.lulus + '</b></span>' + (r.rekaman ? '<span>Rekaman manusia <b>' + r.rekaman + '</b></span>' : '') + '</div>' +
        (d.item.length ? '' : '<p class="redup kecil" style="margin-top:10px">Bab ini belum punya kosakata, contoh kalimat, kana, atau transkrip choukai.</p>') +
        '<div class="baris" style="margin-top:12px;flex-wrap:wrap;gap:8px"><button class="tombol hitam" data-aksi="tts-buat"' + (!d.aktif || !r.perlu ? ' disabled' : '') + '>' + ik('tambah') + 'Buat suara (' + r.perlu + ')</button>' + (r.belum + r.lulus > 0 ? '<button class="tombol hantu" data-aksi="tts-ulang"' + (!d.aktif ? ' disabled' : '') + '>' + ik('segarkan') + 'Buat ulang semua</button>' : '') + '</div><div id="tts-progres" class="kecil redup" style="margin-top:8px" aria-live="polite"></div>';
      if (s.tunggu.length) {
        h += '<h4 style="margin-top:18px">Dengarkan sampel <span class="redup kecil" id="tts-dg">· ' + dg + ' didengar, minimal ' + minimal + '</span></h4><div>' + s.pilih.map(function (x) {
          return '<div class="tts-sampel"><button class="tombol kecil" data-aksi="tts-dengar" data-k="' + esc(x.kunci) + '" data-url="' + esc(x.url) + '" aria-label="Putar ' + esc(x.judul) + '">' + ik('main') + '</button><div class="tk"><div class="jp">' + UI.jp(x.transkrip) + '</div><span class="redup kecil">' + esc((JENIS_TTS[x.jenis] || x.jenis) + ' · ' + x.judul + (x.suara ? ' · ' + x.suara : '')) + '</span></div>' + (st.didengar[x.kunci] ? '<span class="sudah">✓ didengar</span>' : '') + '</div>';
        }).join('') + '</div>' +
          '<div class="form" id="ftts-uji" style="margin-top:14px"><div class="grid g3">' + ['skor_kenaturalan|Kenaturalan', 'skor_kejelasan|Kejelasan', 'skor_kecepatan|Kecepatan'].map(function (x) { var f = x.split('|'); return UI.isian(f[0], f[1], { pilihan: [['', 'Pilih'], ['5', '5 — sangat natural'], ['4', '4 — natural'], ['3', '3 — cukup'], ['2', '2 — kaku'], ['1', '1 — seperti robot']] }); }).join('') + '</div>' +
          UI.isian('penguji', 'Penguji (penutur asli / pengajar mahir)', { nilai: st.penguji || '' }) + UI.isian('catatan', 'Catatan (opsional)', { tipe: 'textarea', baris: 2 }) +
          '<button class="tombol hitam" data-aksi="tts-lulus"' + (dg < minimal ? ' disabled' : '') + '>' + ik('cek') + 'Nilai semua audio bab ini (' + s.tunggu.length + ')</button><p class="redup kecil" style="margin-top:6px">Nilai kenaturalan ≥ ' + d.ambang + ' meluluskan semua ' + s.tunggu.length + ' audio sekaligus; di bawahnya semua ditolak lalu bisa dibuat ulang dengan suara lain.</p></div>';
      }
      h += '<details style="margin-top:14px"><summary class="redup kecil" style="cursor:pointer">Semua item bab ini (' + d.item.length + ')</summary>' + d.item.map(function (x) { return '<div class="baris rata kecil" style="padding:6px 0;border-bottom:1px solid var(--garis);gap:10px"><span style="flex:1;min-width:0"><span class="jp">' + UI.jp(x.transkrip) + '</span> <span class="redup">· ' + esc(JENIS_TTS[x.jenis] || x.jenis) + '</span></span><span class="lencana ' + ({ lulus: 'hijau', belum: 'kuning', rekaman: 'hijau' }[x.status] || '') + '">' + esc({ kosong: 'perlu dibuat', belum: 'menunggu uji', lulus: 'lulus', ditolak: 'ditolak', ulang: 'dibuat ulang', rekaman: 'rekaman' }[x.status] || x.status) + '</span></div>'; }).join('') + '</details>';
    }
    wadah.innerHTML = h + '</div>'; wadah.setAttribute('data-bab', d.bab ? d.bab.id : '');
    var sel = wadah.querySelector('#tts-bab'); sel.onchange = function () { st.bab = sel.value; st.didengar = {}; muat(); };
  }
  function muat() {
    if (!wadah) return;
    if (!data) wadah.innerHTML = '<div class="kartu" style="margin-bottom:16px"><p class="redup kecil">Memuat panel suara…</p></div>';
    return Q('admin.tts.info', st.bab ? { id_bab: st.bab } : {}, { paksa: true }).then(function (d) { if (ctx.basi()) return; data = d; gambar(); }, function (e) { wadah.innerHTML = '<div class="kartu" style="margin-bottom:16px"><p class="galat">' + esc(e.code === 'NOT_FOUND' ? 'Panel suara butuh backend v1.2.0. Tempel berkas Apps Script yang baru (termasuk Logika_Suara), lalu Deploy → Kelola deployment → Versi baru.' : e.message) + '</p></div>'; });
  }
  function buat(paksa, b) {
    var total = 0, gagal = [], prog = wadah.querySelector('#tts-progres');
    wadah.querySelectorAll('[data-aksi^="tts-"]').forEach(function (x) { x.disabled = true; }); b.classList.add('memuat');
    function langkah(pertama, kecil) {
      return T('admin.tts.buat', { id_bab: st.bab, paksa: !!(pertama && paksa), kecil: !!kecil }, { batasMs: 120000 }).then(function (r) {
        total += r.dibuat; gagal = gagal.concat(r.gagal || []);
        if (r.sisa > 0 && r.tunggu > 0 && !ctx.basi()) {
          var n = r.tunggu;
          return new Promise(function (ok) {
            (function hitung() { if (ctx.basi()) return ok(); if (prog) prog.textContent = total + ' suara dibuat · ' + r.sisa + ' lagi. Jeda ' + n + ' dtk (batas Gemini gratis ±3 permintaan/menit), jangan tutup halaman…'; if (n-- <= 0) return ok(langkah(false, r.kecil)); setTimeout(hitung, 1000); })();
          });
        }
        if (prog) prog.textContent = total + ' suara dibuat' + (r.sisa ? ' · ' + r.sisa + ' lagi.' : '.');
        if (r.sisa > 0 && r.dibuat > 0 && !ctx.basi()) return langkah(false, r.kecil);
      });
    }
    langkah(true).then(function () {
      st.didengar = {};
      UI.toast(total + ' suara dibuat' + (gagal.length ? '. ' + gagal.length + ' gagal: ' + gagal[0].galat : '. Dengarkan sampelnya, lalu beri nilai.'), gagal.length ? 'galat' : 'ok');
      ctx.muatUlang();
    }, function (e) { UI.galat(e); if (total) ctx.muatUlang(); else muat(); });
  }
  muat();
  return {
    buat: buat,
    ulang: function (b) { UI.yakin('Buat ulang semua suara TTS bab ini?', 'Dipakai setelah mengganti suara di Pengaturan. Semua suara TTS bab ini dibuat lagi dan wajib diuji ulang; rekaman manusia tidak tersentuh.', 'Buat ulang', 'hitam').then(function (ok) { if (ok) buat(true, b); }); },
    dengar: function (b) {
      var k = b.getAttribute('data-k'); UI.putar(b.getAttribute('data-url'), b); if (st.didengar[k]) return;
      st.didengar[k] = 1;
      var row = b.closest('.tts-sampel'); if (row && !row.querySelector('.sudah')) row.insertAdjacentHTML('beforeend', '<span class="sudah">✓ didengar</span>');
      var dg = didengar(), s = sampel(data.item), minimal = Math.min(3, s.tunggu.length), el = wadah.querySelector('#tts-dg'), tb = wadah.querySelector('[data-aksi="tts-lulus"]');
      if (el) el.textContent = '· ' + dg + ' didengar, minimal ' + minimal; if (tb) tb.disabled = dg < minimal;
    },
    lulus: function (b) {
      var f = UI.form(wadah.querySelector('#ftts-uji')); f.id_bab = st.bab; f.didengar = didengar(); st.penguji = f.penguji;
      b.classList.add('memuat');
      T('admin.audio.ujiBab', f).then(function (r) { UI.toast(r.pesan, r.lulus ? 'ok' : 'galat'); st.didengar = {}; ctx.muatUlang(); }, function (e) { b.classList.remove('memuat'); UI.tampilGalat(wadah.querySelector('#ftts-uji'), e); });
    }
  };
}
Router.daftar('admin/materi', { judul: 'Materi & impor', peran: ['admin'], kerangka: 'tabel', muat: function (q) { var t = (q && q.tab) || 'Kosakata'; return t === 'impor' ? [] : t === 'audio' ? [['admin.audio.list', {}]] : t === 'SumberKonten' ? [['admin.sumber.list', {}]] : [['admin.data.list', { tabel: t, level: (q && q.level) || '', status: (q && q.status) || '', q: '' }]]; }, render: function (ctx) {
  var tab = ctx.q.tab || 'Kosakata', kepala = judulAdmin('Materi & Impor', 'Data materi orisinal. Bahan berhak cipta (Minna, Soumatome) hanya dicatat sebagai peta kurikulum.') + '<div class="tab-pil" style="margin-bottom:16px">' + TABEL_M.map(function (t) { return '<a href="#/admin/materi?tab=' + t[0] + '" class="' + (t[0] === tab ? 'aktif' : '') + '">' + t[1] + '</a>'; }).join('') + '</div>';
  if (tab === 'audio') return halAudio(ctx, kepala);
  if (tab === 'impor') {
    ctx.el.innerHTML = kepala + '<div class="dua-kolom"><div class="kartu form" id="fi"><h3>Impor CSV</h3><p class="redup">Baris pertama = nama kolom (huruf kecil, sama dengan sheet). Data dipindai dulu: kolom wajib, duplikat (di berkas & di database), dan level. Data masuk berstatus <b>menunggu</b> dan belum terlihat siswa sampai divalidasi.</p>' +
      UI.isian('tabel', 'Tabel tujuan', { pilihan: [['Kosakata', 'Kosakata'], ['Kanji', 'Kanji'], ['PolaBunpou', 'PolaBunpou'], ['Bacaan', 'Bacaan'], ['Audio', 'Audio'], ['BankSoal', 'BankSoal']] }) + '<div class="isian"><label>Berkas CSV</label><input type="file" id="berkas-csv" accept=".csv,text/csv"></div>' + UI.isian('csv', 'Atau tempel isi CSV', { tipe: 'textarea', baris: 8, ph: 'level,kata,baca,romaji,arti_id\nN5,猫,ねこ,neko,kucing' }) +
      '<div class="baris"><button class="tombol" data-aksi="pindai">' + ik('cari') + 'Pindai dulu</button><button class="tombol hitam" data-aksi="impor" disabled id="tb-impor">' + ik('impor') + 'Impor</button></div><div id="hasil-impor"></div></div>' +
      '<div class="kartu lilac"><h3>Format kolom</h3><div class="tumpuk" style="gap:10px;margin-top:10px;font-size:13px"><div><b>Kosakata</b>: level, kata, baca, arti_id <span class="redup">(wajib)</span> + romaji, jenis_kata, tema, id_bab, contoh_kalimat</div><div><b>Kanji</b>: level, kanji, arti_id + kunyomi, onyomi, contoh_kata</div><div><b>PolaBunpou</b>: level, pola, arti_id + penjelasan, contoh_kalimat</div><div><b>Bacaan</b>: level, judul, teks + id_bab, jenis, terjemahan</div><div><b>Audio</b>: level, judul, transkrip + id_bab, jenis (dialog/pengumuman/pertanyaan)</div><div><b>BankSoal</b>: level, kompetensi, pertanyaan, pilihan (A|B|C|D), kunci_jawaban (A–D) + tingkat_kesulitan, penjelasan, tag_ujian, id_bab. Soal dokkai/choukai: isi id_bacaan atau id_audio dengan <b>judul</b> bacaan/audionya, dan impor Bacaan/Audio lebih dulu.</div><div class="rekom">' + ik('peringatan') + '<span>Impor hanya setelah hak pakai bahan dipastikan dan dicatat di tab Sumber & lisensi.</span></div></div></div></div>';
    var f = ctx.el.querySelector('#fi');
    f.querySelector('#berkas-csv').onchange = function (e) { var r = new FileReader(); r.onload = function () { f.querySelector('[name=csv]').value = r.result; }; r.readAsText(e.target.files[0]); };
    function jalan(dry, b) {
      var d = UI.form(f); if (!d.csv.trim()) return UI.toast('Isi CSV dulu.');
      b.classList.add('memuat');
      T('admin.impor', { tabel: d.tabel, csv: d.csv, dryRun: dry }).then(function (r) {
        b.classList.remove('memuat'); f.querySelector('#tb-impor').disabled = !dry || !r.masuk;
        f.querySelector('#hasil-impor').innerHTML = '<div class="kartu ' + (r.galat || r.duplikat ? 'peach' : 'mint') + '"><b>' + (dry ? 'Hasil pindai' : 'Impor selesai') + '</b><div class="grid g4" style="gap:8px;margin-top:10px"><div class="stat" style="background:#fff"><div class="lbl">Baris</div><div class="nil">' + r.total + '</div></div><div class="stat" style="background:#fff"><div class="lbl">' + (dry ? 'Akan masuk' : 'Masuk') + '</div><div class="nil">' + r.masuk + '</div></div><div class="stat" style="background:#fff"><div class="lbl">Duplikat</div><div class="nil">' + r.duplikat + '</div></div><div class="stat" style="background:#fff"><div class="lbl">Galat</div><div class="nil">' + r.galat + '</div></div></div>' + (r.contoh_galat.length ? '<ul class="kecil" style="margin-top:10px">' + r.contoh_galat.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + (r.bab_baru && r.bab_baru.length ? '<p class="kecil" style="margin-top:8px">Bab baru dibuat (draf): <b>' + esc(r.bab_baru.join(', ')) + '</b></p>' : '') + (r.kolom_diabaikan.length ? '<p class="redup kecil">Kolom diabaikan: ' + esc(r.kolom_diabaikan.join(', ')) + '</p>' : '') + (!dry ? '<a class="tombol kecil" style="margin-top:10px" href="' + (d.tabel === 'BankSoal' ? '#/admin/soal?status=menunggu_validasi' : '#/admin/materi?tab=' + d.tabel + '&status=menunggu') + '">Validasi sekarang</a>' : '') + '</div>';
      }, function (e) { b.classList.remove('memuat'); UI.galat(e); });
    }
    ctx.aksi({ pindai: function (b) { jalan(true, b); }, impor: function (b) { jalan(false, b); } });
    return;
  }
  if (tab === 'SumberKonten') return Q('admin.sumber.list', {}).then(function (rows) {
    if (ctx.basi()) return;
    var kol = ['judul', 'penerbit_atau_penulis', 'jenis', 'status_lisensi', 'boleh_dipakai_untuk', 'catatan'];
    ctx.el.innerHTML = kepala + '<div class="baris" style="margin-bottom:12px"><button class="tombol hitam" data-aksi="ubah" data-i="-1">' + ik('tambah') + 'Catat sumber</button></div><div class="tabel-wrap hp-kartu"><table class="tabel tabel-hp"><thead><tr><th>Judul</th><th>Penerbit/penulis</th><th>Lisensi</th><th>Boleh untuk</th><th>Catatan</th><th></th></tr></thead><tbody>' + rows.map(function (r, i) { return '<tr><td class="utama-hp" data-l="Judul"><b>' + esc(r.judul) + '</b><div class="redup kecil">' + esc(r.jenis) + '</div></td><td data-l="Penerbit">' + esc(r.penerbit_atau_penulis) + '</td><td data-l="Lisensi">' + esc(r.status_lisensi) + '</td><td data-l="Boleh untuk"><span class="lencana ' + (r.boleh_dipakai_untuk === 'isi' ? 'hijau' : 'kuning') + ' polos">' + esc(r.boleh_dipakai_untuk) + '</span></td><td data-l="Catatan" class="kecil">' + esc(r.catatan) + '</td><td class="aksi-sel"><button class="tombol kecil" data-aksi="ubah" data-i="' + i + '">' + ik('pena') + '</button></td></tr>'; }).join('') + '</tbody></table></div>';
    ctx.aksi({ ubah: function (b) { var r = rows[+b.getAttribute('data-i')] || {}; UI.modal({ judul: r.id ? 'Ubah sumber' : 'Catat sumber konten', isi: '<div class="form" id="fsk">' + kol.map(function (k) { return k === 'boleh_dipakai_untuk' ? UI.isian(k, 'Boleh dipakai untuk', { nilai: r[k], pilihan: [['peta kurikulum', 'Peta kurikulum saja'], ['rujukan', 'Rujukan'], ['isi', 'Isi materi/soal']] }) : UI.isian(k, k.replace(/_/g, ' '), { nilai: r[k], tipe: k === 'catatan' ? 'textarea' : 'text', baris: 2 }); }).join('') + '</div>', tombol: [{ label: 'Batal' }, { label: 'Simpan', kelas: 'hitam', aksi: function (m) { var v = UI.form(m.querySelector('#fsk')); v.id = r.id; return T('admin.sumber.simpan', v).then(function () { ctx.muatUlang(); }); } }] }); } });
  });
  var lv = ctx.q.level || '', stv = ctx.q.status || '';
  return Q('admin.data.list', { tabel: tab, level: lv, status: stv, q: '' }).then(function (d) {
    if (ctx.basi()) return;
    var kol = KOLOM_M[tab], st = ctx.st; st.q = st.q || '';
    function tabel() { var q = st.q.toLowerCase(), r = d.rows.filter(function (x) { return !q || JSON.stringify(x).toLowerCase().indexOf(q) >= 0; }); return '<div class="tabel-wrap hp-kartu"><table class="tabel tabel-hp"><thead><tr>' + kol.slice(0, 6).map(function (k) { return '<th>' + esc(k.replace(/_/g, ' ')) + '</th>'; }).join('') + '<th>Status</th><th></th></tr></thead><tbody>' + r.slice(0, 300).map(function (x, i) { return '<tr>' + kol.slice(0, 6).map(function (k, j) { return '<td data-l="' + esc(k) + '"' + (j === 2 ? ' class="utama-hp jp"' : '') + '><span class="potong" style="display:inline-block;max-width:220px">' + esc(x[k]) + '</span></td>'; }).join('') + '<td data-l="Status"><span class="lencana ' + (x.status_validasi === 'terbit' ? 'hijau' : x.status_validasi === 'ditolak' ? 'merah' : 'kuning') + ' polos">' + esc(x.status_validasi || '-') + '</span></td><td class="aksi-sel"><button class="tombol kecil" data-aksi="ubah" data-id="' + esc(x.id) + '">' + ik('pena') + '</button></td></tr>'; }).join('') + '</tbody></table></div>'; }
    ctx.el.innerHTML = kepala + '<div class="baris" style="margin-bottom:12px"><div class="segmen">' + [['', 'Semua'], ['N5', 'N5'], ['N4', 'N4'], ['N3', 'N3']].map(function (x) { return '<button data-aksi="lvl" data-l="' + x[0] + '" class="' + (lv === x[0] ? 'aktif' : '') + '">' + x[1] + '</button>'; }).join('') + '</div><button class="tombol ' + (stv === 'menunggu' ? 'hitam' : '') + '" data-aksi="menunggu">Menunggu validasi (' + d.menunggu + ')</button><div class="cari" style="flex:1;min-width:200px">' + ik('cari') + '<input id="q" placeholder="Cari…" value="' + esc(st.q) + '"></div><button class="tombol hitam" data-aksi="ubah" data-id="">' + ik('tambah') + 'Tambah</button>' + (d.menunggu ? '<button class="tombol hijau" data-aksi="validasi">' + ik('cek') + 'Terbitkan semua yang menunggu</button>' : '') + '</div><div id="tb">' + tabel() + '</div><p class="redup kecil" style="margin-top:8px">' + d.total + ' baris</p>';
    ctx.el.querySelector('#q').oninput = debounce(function (e) { st.q = e.target.value; ctx.el.querySelector('#tb').innerHTML = tabel(); }, 150);
    ctx.aksi({
      lvl: function (b) { setelQ(ctx, { level: b.getAttribute('data-l') }); }, menunggu: function () { setelQ(ctx, { status: stv === 'menunggu' ? '' : 'menunggu' }); },
      validasi: function () { T('admin.data.validasi', { tabel: tab, semua: true, setuju: true }).then(function (r) { UI.toast(r.diproses + ' baris diterbitkan', 'ok'); ctx.muatUlang(); }, UI.galat); },
      ubah: function (b) { var x = d.rows.filter(function (r) { return r.id === b.getAttribute('data-id'); })[0] || { level: 'N5', status_validasi: 'terbit' }; UI.modal({ judul: (x.id ? 'Ubah ' : 'Tambah ') + tab, lebar: true, isi: '<div class="form" id="fm"><div class="grid g2">' + kol.map(function (k) { return k === 'level' ? UI.isian(k, 'level', { nilai: x[k], pilihan: LV }) : k === 'gambar' ? bidangGambar(x[k], 'Gambar bacaan (jadwal, pengumuman, poster)') : UI.isian(k, k.replace(/_/g, ' '), { nilai: x[k], tipe: /teks|transkrip|penjelasan|contoh_kalimat|terjemahan/.test(k) ? 'textarea' : 'text', baris: 2 }); }).join('') + UI.isian('status_validasi', 'status', { nilai: x.status_validasi, pilihan: ['terbit', 'menunggu', 'ditolak'] }) + '</div></div>', tombol: [{ label: 'Batal' }, { label: 'Simpan', kelas: 'hitam', aksi: function (m) { var v = UI.form(m.querySelector('#fm')); v.id = x.id; return T('admin.data.simpan', { tabel: tab, data: v }).then(function () { UI.toast('Tersimpan', 'ok'); ctx.muatUlang(); }); } }] }); }
    });
  });
} });

/* ---------- Tagihan & pembayaran (admin) */
/* ---------- v1.6.0 Kode Akses lifetime: buat sekaligus, salin/kirim ke pembeli. Tanpa tagihan bulanan & verifikasi. */
function salinTeks(t) {
  try { if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t).then(function () { UI.toast('Disalin', 'ok'); }); } catch (e) { }
  var ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); UI.toast('Disalin', 'ok'); } catch (e) { UI.toast('Salin manual: ' + t); } ta.remove(); return Promise.resolve();
}
function pesanKode(kode) {
  var lembaga = (Sesi.boot && Sesi.boot.lembaga) || 'Nalar Language Academy';
  return 'Terima kasih! Kode akses lifetime ' + lembaga + ': ' + kode + '\n\nCara pakai: masuk aplikasi (Google atau email) → menu Aktivasi → masukkan kode. 1 kode untuk 1 akun, berlaku selamanya.';
}
Router.daftar('admin/kode', { judul: 'Kode Akses', peran: ['admin'], kerangka: 'tabel', muat: function (q) { return [['admin.kode.list', { status: (q && q.status) || '' }]]; }, render: function (ctx) {
  var st = ctx.q.status || '';
  return Q('admin.kode.list', { status: st }).then(function (d) {
    if (ctx.basi()) return;
    var cari = String(ctx.st.cari || '').toLowerCase(), rows = d.kode.filter(function (k) { return !cari || (k.kode + ' ' + (k.catatan || '') + ' ' + (k.siswa || '')).toLowerCase().indexOf(cari) >= 0; });
    var lbl = { tersedia: ['hijau', 'Tersedia'], dipakai: ['biru', 'Dipakai'], dibatalkan: ['abu', 'Dibatalkan'] };
    ctx.el.innerHTML = '<div class="judul-hal"><div><h1>Kode Akses</h1><p class="redup" style="margin-top:4px">Akses lifetime ' + esc(UI.rp(d.harga)) + ' · 1 kode unik untuk 1 akun, sekali pakai, berlaku selamanya.</p></div><div class="kanan-atas"><a class="tombol" href="#/admin/tagihan">' + ik('struk') + 'Tagihan lama</a><button class="tombol hitam" data-aksi="buat">' + ik('tambah') + 'Buat kode</button></div></div>' +
      '<div class="grid g3" style="margin-bottom:18px"><div class="stat"><div class="lbl">Tersedia (belum dipakai)</div><div class="nil">' + (d.hitung.tersedia || 0) + '</div></div><div class="stat"><div class="lbl">Sudah dipakai siswa</div><div class="nil">' + (d.hitung.dipakai || 0) + '</div></div><div class="stat"><div class="lbl">Dibatalkan</div><div class="nil">' + (d.hitung.dibatalkan || 0) + '</div></div></div>' +
      '<div class="kartu"><div class="baris rata" style="gap:10px;flex-wrap:wrap;margin-bottom:12px"><div class="tab-pil">' + [['', 'Semua'], ['tersedia', 'Tersedia'], ['dipakai', 'Dipakai'], ['dibatalkan', 'Dibatalkan']].map(function (t) { return '<a href="#/admin/kode' + (t[0] ? '?status=' + t[0] : '') + '" class="' + (st === t[0] ? 'aktif' : '') + '">' + t[1] + '</a>'; }).join('') + '</div>' +
      '<div class="baris" style="gap:8px;flex-wrap:wrap"><form class="cari" id="cari-kode" role="search">' + ik('cari') + '<input name="q" value="' + esc(ctx.st.cari || '') + '" placeholder="Cari kode, catatan, siswa" aria-label="Cari kode"></form>' +
      '<button class="tombol kecil" data-aksi="salin-tersedia"' + (d.hitung.tersedia ? '' : ' disabled') + '>' + ik('dok') + 'Salin semua yang tersedia</button><button class="tombol kecil" data-aksi="csv">' + ik('unduh') + 'Unduh CSV</button></div></div>' +
      (rows.length ? '<div class="tabel-wrap hp-kartu"><table class="tabel tabel-hp tabel-kode"><thead><tr><th>Kode</th><th>Status</th><th>Catatan</th><th>Dipakai oleh</th><th>Tanggal</th><th></th></tr></thead><tbody>' + rows.map(function (k) {
        var l = lbl[k.status] || ['abu', k.status];
        return '<tr><td class="utama-hp" data-l="Kode"><b class="mono">' + esc(k.kode) + '</b></td><td data-l="Status"><span class="lencana ' + l[0] + ' polos">' + l[1] + '</span></td><td class="kecil" data-l="Catatan">' + esc(k.catatan || '-') + '</td><td class="kecil" data-l="Dipakai oleh">' + esc(k.siswa || '-') + '</td><td class="kecil redup" data-l="Tanggal">' + esc(String(k.dipakai || k.dibuat || '').slice(0, 16)) + '</td>' +
          '<td class="kanan" data-l="" style="white-space:nowrap">' + (k.status === 'tersedia' ? '<button class="tombol kecil" data-aksi="salin" data-k="' + esc(k.kode) + '" title="Salin pesan untuk pembeli">' + ik('wa', 'ik-kecil') + 'Salin pesan</button> <button class="tombol kecil hantu" data-aksi="batal" data-k="' + esc(k.kode) + '" aria-label="Batalkan ' + esc(k.kode) + '">' + ik('x', 'ik-kecil') + '</button>' : '<button class="tombol kecil hantu" data-aksi="salin-kode" data-k="' + esc(k.kode) + '">' + ik('dok', 'ik-kecil') + 'Salin</button>') + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '<div class="kosong tengah" style="padding:30px"><p class="redup">' + (d.total ? 'Tidak ada kode pada filter ini.' : 'Belum ada kode. Tekan "Buat kode" untuk membuat kode akses pertama.') + '</p></div>') + '</div>' +
      '<p class="redup kecil" style="margin-top:12px">Alur jual: pembeli transfer → kirim bukti ke CS → admin menyalin satu kode tersedia lewat "Salin pesan" dan mengirimkannya. Siswa memasukkan kode di menu Aktivasi; kode langsung terkunci ke akunnya.</p>';
    ctx.el.querySelector('#cari-kode').onsubmit = function (e) { e.preventDefault(); ctx.st.cari = UI.form(e.target).q; Router.tampilkan({ diam: true, tetapGulir: true }); };
    function bukaBuat() {
      UI.modal({ judul: 'Buat kode akses', isi: '<div class="form" id="f-buat">' + UI.isian('jumlah', 'Jumlah kode', { tipe: 'number', nilai: 10, atr: ' min="1" max="500"', bantu: '1–500 sekali buat. Kode langsung siap dikirim.' }) + UI.isian('catatan', 'Catatan (opsional)', { ph: 'mis. Promo Desember, pembeli Shopee' }) + '</div>',
        tombol: [{ label: 'Batal', kelas: 'hantu' }, { label: 'Buat kode', kelas: 'hitam', aksi: function (el) { var f = UI.form(el.querySelector('#f-buat')); return T('admin.kode.buat', { jumlah: +f.jumlah, catatan: f.catatan }).then(function (r) { hasilBuat(r); ctx.muatUlang(); }); } }] });
    }
    function hasilBuat(r) {
      var teks = r.kode.join('\n');
      UI.modal({ judul: r.kode.length + ' kode dibuat', isi: '<p class="redup kecil">Batch ' + esc(r.batch) + '. Semua kode juga tersimpan di daftar dan tab KodeAkses.</p><textarea class="mono" readonly rows="' + Math.min(10, r.kode.length + 1) + '" style="width:100%;margin-top:10px;font-size:15px">' + esc(teks) + '</textarea>',
        tombol: [{ label: 'Unduh CSV', kelas: '', aksi: function () { UI.unduh('kode-akses-' + r.batch + '.csv', new Blob(['kode\n' + teks + '\n'], { type: 'text/csv' })); return false; } }, { label: 'Salin semua', kelas: 'hitam', aksi: function () { salinTeks(teks); return false; } }] });
    }
    ctx.aksi({
      buat: bukaBuat,
      salin: function (b) { salinTeks(pesanKode(b.getAttribute('data-k'))); },
      'salin-kode': function (b) { salinTeks(b.getAttribute('data-k')); },
      'salin-tersedia': function () { salinTeks(d.kode.filter(function (k) { return k.status === 'tersedia'; }).map(function (k) { return k.kode; }).join('\n')); },
      csv: function () { UI.unduh('kode-akses.csv', new Blob(['kode,status,catatan,batch,dipakai_oleh,tanggal\n' + rows.map(function (k) { return [k.kode, k.status, k.catatan || '', k.batch || '', k.siswa || '', k.dipakai || k.dibuat || ''].map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n') + '\n'], { type: 'text/csv' })); },
      batal: function (b) { var k = b.getAttribute('data-k'); UI.modal({ judul: 'Batalkan kode?', isi: '<p>Kode <b class="mono">' + esc(k) + '</b> tidak akan bisa dipakai lagi. Pakai ini bila kode bocor atau salah kirim.</p>', tombol: [{ label: 'Tidak', kelas: 'hantu' }, { label: 'Batalkan kode', kelas: 'merah', aksi: function () { return T('admin.kode.batal', { kode: k }).then(function () { UI.toast('Kode dibatalkan', 'ok'); ctx.muatUlang(); }); } }] }); }
    });
    if (ctx.q.baru && !ctx.st.sudahBaru) { ctx.st.sudahBaru = true; bukaBuat(); }
  });
} });
Router.daftar('admin/tagihan', { judul: 'Tagihan', peran: ['admin'], kerangka: 'tabel', muat: function (q) { var t = (q && q.tab) || 'verifikasi'; return t === 'verifikasi' ? [['billing.antrean', {}]] : t === 'semua' ? [['billing.list', { status: (q && q.status) || '', periode: '', q: '' }]] : []; }, render: function (ctx) {
  var tab = ctx.q.tab || 'verifikasi', TABS = [['verifikasi', 'Verifikasi'], ['semua', 'Semua tagihan'], ['terbit', 'Terbitkan'], ['potongan', 'Potongan & beasiswa'], ['pengingat', 'Pengingat'], ['notif', 'Log pesan']];
  var kepala = '<a class="tombol kecil" href="#/admin/kode" style="margin-bottom:12px">' + ik('panah-kiri') + 'Kode Akses</a>' + judulAdmin('Tagihan lama (langganan)', 'Akses kini lifetime lewat Kode Akses. Halaman ini hanya untuk tagihan & bukti bayar dari masa langganan.') + '<div class="tab-pil" style="margin-bottom:18px">' + TABS.map(function (t) { return '<a href="#/admin/tagihan?tab=' + t[0] + '" class="' + (t[0] === tab ? 'aktif' : '') + '">' + t[1] + (t[0] === 'verifikasi' && Sesi.boot && Sesi.boot.admin && Sesi.boot.admin.verifikasi ? ' <span class="n">' + Sesi.boot.admin.verifikasi + '</span>' : '') + '</a>'; }).join('') + '</div>';
  if (tab === 'verifikasi') return Q('billing.antrean', {}).then(function (rows) {
    if (ctx.basi()) return;
    ctx.el.innerHTML = kepala + (rows.length ? '<div class="grid g2">' + rows.map(function (g) { return '<div class="kartu datar tumpuk" style="gap:12px"><div class="baris rata"><div><h3>' + esc(g.nama) + '</h3><p class="redup kecil">' + UI.tgl(g.tgl) + ' · ' + esc(g.metode) + (g.no_referensi ? ' · ref ' + esc(g.no_referensi) : '') + '</p></div><div class="kanan"><div class="angka tebal" style="font-size:22px">' + UI.rp(g.dibayar) + '</div>' + (g.selisih ? '<span class="lencana ' + (g.selisih > 0 ? 'biru' : 'merah') + ' polos">' + (g.selisih > 0 ? 'lebih ' : 'kurang ') + UI.rp(Math.abs(g.selisih)) + '</span>' : '<span class="lencana hijau polos">pas</span>') + '</div></div>' +
      g.tagihan.map(function (t) { return '<div class="baris rata kecil" style="border-top:1px solid var(--garis);padding-top:8px"><span>' + esc(t.nama) + '</span><span>' + UI.rp(t.jumlah) + '</span></div>'; }).join('') + (g.catatan ? '<p class="redup kecil">Catatan siswa: ' + esc(g.catatan) + '</p>' : '') +
      '<div class="baris"><button class="tombol" data-aksi="bukti" data-g="' + esc(g.grup) + '">' + ik('mata') + 'Lihat bukti</button><button class="tombol merah" data-aksi="tolak" data-g="' + esc(g.grup) + '">' + ik('x') + 'Tolak</button><button class="tombol hijau" style="flex:1" data-aksi="setuju" data-g="' + esc(g.grup) + '">' + ik('cek') + 'Verifikasi & terbitkan kwitansi</button></div></div>'; }).join('') + '</div>' : '<div class="kartu">' + UI.kosong('Tidak ada bukti yang menunggu verifikasi.', 'cek-bulat') + '</div>');
    function verif(grup, setuju, catatan, b) { if (b) b.classList.add('memuat'); return T('billing.verifikasi', { grup: grup, setuju: setuju, catatan: catatan || '' }, { sesudah: [['billing.antrean', {}], ['auth.boot', {}]], lengkap: true }).then(function (r) { if (r.sesudah && r.sesudah[1].ok) { Sesi.terapkanBoot(r.sesudah[1].data); Shell.perbarui(); } UI.toast(setuju ? 'Terverifikasi · ' + r.data.no_kwitansi : 'Bukti ditolak, siswa diberi tahu', 'ok'); ctx.muatUlang(); }, function (e) { if (b) b.classList.remove('memuat'); UI.galat(e); }); }
    ctx.aksi({
      setuju: function (b) { verif(b.getAttribute('data-g'), true, '', b); },
      tolak: function (b) { var g = b.getAttribute('data-g'); UI.modal({ judul: 'Tolak bukti pembayaran', isi: UI.isian('catatan', 'Alasan (dikirim ke siswa)', { tipe: 'textarea', baris: 2, ph: 'Contoh: nominal tidak sesuai / foto buram' }), tombol: [{ label: 'Batal' }, { label: 'Tolak', kelas: 'merah', aksi: function (m) { return verif(g, false, m.querySelector('[name=catatan]').value); } }] }); },
      bukti: function (b) {
        var g = b.getAttribute('data-g'); b.classList.add('memuat');
        Q('billing.bukti', { grup: g }, { paksa: true }).then(function (f) {
          b.classList.remove('memuat');
          var src = 'data:' + f.mime + ';base64,' + f.data;
          /* popup bukti dipasang langsung di <body>, bukan di dalam modal bertingkat */
          var el = document.createElement('div'); el.className = 'modal lebar'; el.innerHTML = '<div class="kepala-m"><h2>Bukti transfer</h2><button class="bulat kecil" aria-label="Tutup">' + ik('x') + '</button></div>' + (/pdf/.test(f.mime) ? '<iframe src="' + src + '" style="width:100%;height:70vh;border:0;border-radius:14px"></iframe>' : '<img src="' + src + '" style="max-width:100%;border-radius:14px;margin:0 auto">');
          var l = document.createElement('div'); l.className = 'lapis'; document.body.appendChild(l); document.body.appendChild(el);
          var tutup = function () { el.remove(); l.remove(); }; l.onclick = tutup; el.querySelector('button').onclick = tutup;
        }, function (e) { b.classList.remove('memuat'); UI.galat(e); });
      }
    });
  });
  if (tab === 'semua') return Q('billing.list', { status: ctx.q.status || '', periode: '', q: '' }).then(function (d) {
    if (ctx.basi()) return;
    var st = ctx.st; st.q = st.q || '';
    var R = d.ringkas;
    function tabel() { var q = st.q.toLowerCase(), r = d.rows.filter(function (t) { return !q || (t.nama + ' ' + t.nama_tagihan).toLowerCase().indexOf(q) >= 0; }); return '<div class="tabel-wrap hp-kartu"><table class="tabel tabel-hp"><thead><tr><th>Siswa</th><th>Tagihan</th><th>Jatuh tempo</th><th>Nominal</th><th>Potongan</th><th>Status</th><th></th></tr></thead><tbody>' + (r.length ? r.map(function (t) { return '<tr><td class="utama-hp" data-l="Siswa">' + esc(t.nama) + '</td><td data-l="Tagihan">' + esc(t.nama_tagihan) + '</td><td data-l="Jatuh tempo">' + UI.tgl(t.jatuh_tempo) + '</td><td data-l="Nominal"><b>' + UI.rp(t.jumlah) + '</b></td><td data-l="Potongan">' + (t.potongan ? UI.rp(t.potongan) : '-') + '</td><td data-l="Status">' + UI.statusTagihan(t.status, t.status_label) + '</td><td class="aksi-sel">' + (t.status === 'terbit' || t.status === 'terlambat' ? '<button class="tombol kecil" data-aksi="ubah" data-id="' + t.id + '">' + ik('pena') + '</button> <button class="tombol kecil" data-aksi="batal" data-id="' + t.id + '">Batal</button>' : '') + '</td></tr>'; }).join('') : '<tr><td colspan="7">' + UI.kosong('Tidak ada tagihan.') + '</td></tr>') + '</tbody></table></div>'; }
    ctx.el.innerHTML = kepala + '<div class="grid g4" style="margin-bottom:16px">' + [['terbit', 'Belum bayar', 'biru'], ['terlambat', 'Terlambat', 'pink'], ['menunggu_verifikasi', 'Menunggu', 'peach'], ['lunas', 'Lunas', 'mint']].map(function (x) { return '<a class="kartu ' + x[2] + '" href="#/admin/tagihan?tab=semua&status=' + x[0] + '"><span class="redup">' + x[1] + ' (' + R.jumlah[x[0]] + ')</span><div class="angka tebal" style="font-size:22px;margin-top:6px">' + UI.rp(R.nominal[x[0]]) + '</div></a>'; }).join('') + '</div>' +
      '<div class="baris" style="margin-bottom:12px">' + (ctx.q.status ? '<a class="tombol kecil" href="#/admin/tagihan?tab=semua">' + ik('x') + 'Filter: ' + esc(ctx.q.status) + '</a>' : '') + '<div class="cari" style="flex:1">' + ik('cari') + '<input id="q" placeholder="Cari siswa atau tagihan" value="' + esc(st.q) + '"></div></div><div id="tb">' + tabel() + '</div>';
    ctx.el.querySelector('#q').oninput = debounce(function (e) { st.q = e.target.value; ctx.el.querySelector('#tb').innerHTML = tabel(); }, 150);
    ctx.aksi({
      batal: function (b) { UI.yakin('Batalkan tagihan?', 'Hanya tagihan yang belum dibayar dan belum ada bukti yang dapat dibatalkan.', 'Batalkan', 'merah').then(function (ok) { if (ok) T('billing.batal', { id: b.getAttribute('data-id') }).then(function () { UI.toast('Tagihan dibatalkan', 'ok'); ctx.muatUlang(); }, UI.galat); }); },
      ubah: function (b) { var t = d.rows.filter(function (x) { return x.id === b.getAttribute('data-id'); })[0]; UI.modal({ judul: 'Ubah tagihan', isi: '<div class="form" id="fu"><div class="grid g2">' + UI.isian('jumlah_asal', 'Nominal (Rp)', { tipe: 'number', nilai: t.jumlah_asal }) + UI.isian('potongan', 'Potongan (Rp)', { tipe: 'number', nilai: t.potongan }) + '</div>' + UI.isian('alasan', 'Alasan potongan', { nilai: t.alasan_potongan }) + UI.isian('jatuh_tempo', 'Jatuh tempo', { tipe: 'date', nilai: t.jatuh_tempo }) + '</div>', tombol: [{ label: 'Batal' }, { label: 'Simpan', kelas: 'hitam', aksi: function (m) { var v = UI.form(m.querySelector('#fu')); v.id = t.id; return T('billing.ubah', v).then(function () { ctx.muatUlang(); }); } }] }); }
    });
  });
  if (tab === 'terbit') return Q('admin.pengguna.list', {}).then(function (us) {
    if (ctx.basi()) return;
    var siswa = us.filter(function (u) { return u.peran === 'siswa' && u.status === 'aktif'; }), now = new Date(), bulan = [];
    for (var i = -1; i < 11; i++) { var d = new Date(now.getFullYear(), now.getMonth() + i, 1); bulan.push(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0')); }
    var st = ctx.st; st.jenis = st.jenis || 'bulanan'; st.bln = st.bln || {}; st.semua = st.semua === undefined ? true : st.semua; st.siswa = st.siswa || {};
    ctx.el.innerHTML = kepala + '<div class="dua-kolom"><div class="kartu form" id="ft"><div class="segmen"><button data-aksi="jenis" data-j="bulanan" class="' + (st.jenis === 'bulanan' ? 'aktif' : '') + '">Bulanan</button><button data-aksi="jenis" data-j="sekali" class="' + (st.jenis === 'sekali' ? 'aktif' : '') + '">Sekali bayar</button></div>' +
      (st.jenis === 'bulanan' ? '<div class="isian"><label>Pilih bulan (boleh banyak — tetap 1 tagihan per bulan)</label><div class="baris">' + bulan.map(function (b) { return '<button type="button" class="tombol kecil ' + (st.bln[b] ? 'hitam' : '') + '" data-aksi="bln" data-b="' + b + '">' + UI.bulanLabel(b) + '</button>'; }).join('') + '</div></div>' + UI.isian('jumlah', 'Nominal khusus (kosong = biaya bulanan masing-masing siswa)', { tipe: 'number' })
        : '<div class="grid g2">' + UI.isian('kode', 'Kode tagihan', { ph: 'UP-2026' }) + UI.isian('jumlah', 'Nominal (Rp)', { tipe: 'number' }) + '</div>' + UI.isian('nama_tagihan', 'Nama tagihan', { ph: 'Uang pangkal 2026' }) + UI.isian('jatuh_tempo', 'Jatuh tempo', { tipe: 'date' })) +
      '<div class="isian"><label class="cek"><input type="checkbox" id="semua" ' + (st.semua ? 'checked' : '') + '> Semua siswa aktif (' + siswa.length + ')</label></div>' + (st.semua ? '' : '<div style="max-height:240px;overflow:auto;background:var(--abu);border-radius:14px;padding:8px 12px">' + siswa.map(function (u) { return '<label class="cek" style="display:flex;padding:6px 0"><input type="checkbox" data-s="' + esc(u.id) + '" ' + (st.siswa[u.id] ? 'checked' : '') + '> ' + esc(u.nama) + '</label>'; }).join('') + '</div>') +
      UI.isian('keterangan', 'Keterangan (opsional)') + '<div class="baris"><button class="tombol" data-aksi="pratinjau" type="button">' + ik('mata') + 'Pratinjau</button></div></div><div id="pratinjau">' + UI.kosong('Pratinjau tagihan muncul di sini.', 'struk') + '</div></div>';
    var f = ctx.el.querySelector('#ft');
    f.querySelector('#semua').onchange = function (e) { st.semua = e.target.checked; Router.tampilkan({ diam: true, tetapGulir: true }); };
    f.querySelectorAll('[data-s]').forEach(function (c) { c.onchange = function () { if (c.checked) st.siswa[c.getAttribute('data-s')] = 1; else delete st.siswa[c.getAttribute('data-s')]; }; });
    function payload() { var v = UI.form(f); var p = { jenis: st.jenis, periode: Object.keys(st.bln).sort(), semua: st.semua, siswa: Object.keys(st.siswa), jumlah: v.jumlah, kode: v.kode, nama_tagihan: v.nama_tagihan, jatuh_tempo: v.jatuh_tempo, keterangan: v.keterangan }; return p; }
    ctx.aksi({
      jenis: function (b) { st.jenis = b.getAttribute('data-j'); Router.tampilkan({ diam: true, tetapGulir: true }); },
      bln: function (b) { var k = b.getAttribute('data-b'); if (st.bln[k]) delete st.bln[k]; else st.bln[k] = 1; b.classList.toggle('hitam'); },
      pratinjau: function (b) {
        b.classList.add('memuat'); var p = payload();
        Q('billing.pratinjau', p, { paksa: true }).then(function (r) {
          b.classList.remove('memuat');
          ctx.el.querySelector('#pratinjau').innerHTML = '<div class="kartu"><div class="baris rata"><h3>' + r.baru + ' tagihan baru</h3><b class="angka" style="font-size:20px">' + UI.rp(r.total) + '</b></div>' + (r.dilewati ? '<p class="redup kecil">' + r.dilewati + ' dilewati karena sudah ada.</p>' : '') + '<div style="max-height:360px;overflow:auto;margin-top:10px">' + r.rencana.map(function (x) { return '<div class="baris rata kecil" style="padding:7px 0;border-bottom:1px solid var(--garis);' + (x.sudah_ada ? 'opacity:.45' : '') + '"><span>' + esc(x.nama) + ' · ' + esc(x.nama_tagihan) + '</span><span>' + (x.potongan ? '<s class="redup">' + UI.rp(x.jumlah_asal) + '</s> ' : '') + '<b>' + UI.rp(x.jumlah) + '</b>' + (x.sudah_ada ? ' (ada)' : '') + '</span></div>'; }).join('') + '</div><button class="tombol hitam besar penuh" style="margin-top:14px" data-aksi="terbit" ' + (r.baru ? '' : 'disabled') + '>' + ik('cek') + 'Terbitkan ' + r.baru + ' tagihan</button></div>';
        }, function (e) { b.classList.remove('memuat'); UI.galat(e); });
      },
      terbit: function (b) { b.classList.add('memuat'); T('billing.terbit', payload()).then(function (r) { UI.toast(r.dibuat + ' tagihan diterbitkan', 'ok'); st.bln = {}; location.hash = '#/admin/tagihan?tab=semua'; }, function (e) { b.classList.remove('memuat'); UI.galat(e); }); }
    });
  });
  if (tab === 'potongan') return Promise.all([Q('potongan.list', {}), Q('admin.pengguna.list', {})]).then(function (h) {
    if (ctx.basi()) return;
    var rows = h[0], siswa = h[1].filter(function (u) { return u.peran === 'siswa'; });
    ctx.el.innerHTML = kepala + '<div class="dua-kolom"><div class="tabel-wrap hp-kartu"><table class="tabel tabel-hp"><thead><tr><th>Siswa</th><th>Tipe</th><th>Nilai</th><th>Berlaku</th><th>Periode</th><th>Alasan</th><th></th></tr></thead><tbody>' + (rows.length ? rows.map(function (r) { return '<tr><td class="utama-hp" data-l="Siswa">' + esc(r.nama) + '</td><td data-l="Tipe">' + esc(r.tipe) + '</td><td data-l="Nilai">' + (r.tipe === 'persen' ? r.nilai + '%' : r.tipe === 'gratis' ? '100%' : UI.rp(r.nilai)) + '</td><td data-l="Berlaku">' + esc(r.berlaku) + '</td><td data-l="Periode" class="kecil">' + esc((r.mulai || '…') + ' – ' + (r.sampai || '…')) + '</td><td data-l="Alasan">' + esc(r.alasan) + '</td><td class="aksi-sel"><button class="tombol kecil" data-aksi="hapus" data-id="' + esc(r.id) + '">' + ik('tong') + '</button></td></tr>'; }).join('') : '<tr><td colspan="7">' + UI.kosong('Belum ada potongan/beasiswa.') + '</td></tr>') + '</tbody></table></div>' +
      '<form class="kartu form" id="fpot"><h3>Tambah potongan</h3><p class="redup kecil">Diterapkan otomatis saat tagihan diterbitkan. Riwayat nominal asli tetap tersimpan.</p>' + UI.isian('id_siswa', 'Siswa', { pilihan: siswa.map(function (u) { return [u.id, u.nama]; }) }) + '<div class="grid g2">' + UI.isian('tipe', 'Tipe', { pilihan: [['persen', 'Persen'], ['nominal', 'Nominal'], ['gratis', 'Gratis']] }) + UI.isian('nilai', 'Nilai', { tipe: 'number' }) + '</div>' + UI.isian('berlaku', 'Berlaku untuk', { pilihan: [['semua', 'Semua tagihan'], ['bulanan', 'Bulanan'], ['sekali', 'Sekali bayar']] }) + '<div class="grid g2">' + UI.isian('mulai', 'Mulai', { tipe: 'date' }) + UI.isian('sampai', 'Sampai', { tipe: 'date' }) + '</div>' + UI.isian('alasan', 'Alasan', { ph: 'Beasiswa prestasi' }) + '<button class="tombol hitam" type="submit">Simpan</button></form></div>';
    var f = ctx.el.querySelector('#fpot');
    f.onsubmit = function (e) { e.preventDefault(); T('potongan.simpan', UI.form(f)).then(function () { UI.toast('Potongan disimpan', 'ok'); ctx.muatUlang(); }, function (er) { UI.tampilGalat(f, er); }); };
    ctx.aksi({ hapus: function (b) { T('potongan.hapus', { id: b.getAttribute('data-id') }).then(function () { ctx.muatUlang(); }, UI.galat); } });
  });
  if (tab === 'pengingat') return Q('pengingat.pratinjau', {}, { paksa: true }).then(function (rows) {
    if (ctx.basi()) return;
    ctx.el.innerHTML = kepala + '<div class="kartu lilac baris" style="margin-bottom:16px"><div style="flex:1"><b>Pengingat otomatis berjalan setiap pagi (pemicu harian)</b><p class="redup kecil">H-3, H-0, dan saat terlambat lewat WhatsApp & email. Pesan hanya memuat jumlah dan tanggal jatuh tempo. Satu pesan per tagihan per jenis (tidak berulang).</p></div><button class="tombol hitam" data-aksi="jalan">' + ik('kirim') + 'Kirim sekarang</button></div>' +
      (rows.length ? '<div class="tabel-wrap hp-kartu"><table class="tabel tabel-hp"><thead><tr><th>Siswa</th><th>Tagihan</th><th>Jenis</th><th>Jumlah</th><th>Status</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr title="' + esc(r.pesan) + '"><td class="utama-hp" data-l="Siswa">' + esc(r.nama) + '</td><td data-l="Tagihan">' + esc(r.tagihan) + '</td><td data-l="Jenis"><span class="lencana ' + (r.jenis === 'terlambat' ? 'merah' : r.jenis === 'h0' ? 'kuning' : 'biru') + ' polos">' + esc(r.jenis.toUpperCase()) + '</span></td><td data-l="Jumlah">' + UI.rp(r.jumlah) + '</td><td data-l="Status">' + (r.sudah ? '<span class="lencana hijau">sudah diantrekan</span>' : '<span class="lencana abu">belum</span>') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="kartu">' + UI.kosong('Tidak ada tagihan yang perlu diingatkan hari ini.', 'lonceng') + '</div>');
    ctx.aksi({ jalan: function (b) { b.classList.add('memuat'); T('pengingat.jalankan', {}).then(function (r) { UI.toast(r.diantrekan + ' pesan diantrekan & dikirim bertahap', 'ok'); ctx.muatUlang(); }, function (e) { b.classList.remove('memuat'); UI.galat(e); }); } });
  });
  if (tab === 'notif') return Q('admin.notif.list', {}).then(function (rows) {
    if (ctx.basi()) return;
    ctx.el.innerHTML = kepala + '<div class="tabel-wrap hp-kartu"><table class="tabel tabel-hp"><thead><tr><th>Waktu</th><th>Siswa</th><th>Kanal</th><th>Jenis</th><th>Status</th><th></th></tr></thead><tbody>' + (rows.length ? rows.map(function (r) { return '<tr title="' + esc(r.pesan) + '"><td data-l="Waktu">' + esc(String(r.waktu).slice(0, 16)) + '</td><td class="utama-hp" data-l="Siswa">' + esc(r.nama) + '</td><td data-l="Kanal">' + ik(r.kanal === 'wa' ? 'wa' : 'surat') + ' ' + esc(r.kanal) + '</td><td data-l="Jenis">' + esc(r.jenis) + '</td><td data-l="Status"><span class="lencana ' + (r.status === 'terkirim' ? 'hijau' : r.status === 'gagal' ? 'merah' : 'kuning') + '">' + esc(r.status) + '</span>' + (r.galat ? '<div class="redup kecil">' + esc(r.galat) + '</div>' : '') + '</td><td class="aksi-sel">' + (r.status === 'gagal' ? '<button class="tombol kecil" data-aksi="ulang" data-id="' + esc(r.id) + '">Kirim ulang</button>' : '') + '</td></tr>'; }).join('') : '<tr><td colspan="6">' + UI.kosong('Belum ada pesan.') + '</td></tr>') + '</tbody></table></div>';
    ctx.aksi({ ulang: function (b) { T('admin.notif.ulang', { id: b.getAttribute('data-id') }).then(function () { UI.toast('Diantrekan ulang', 'ok'); ctx.muatUlang(); }, UI.galat); } });
  });
  ctx.el.innerHTML = kepala;
} });

/* ---------- Laporan semua siswa */
Router.daftar('admin/laporan', { judul: 'Laporan siswa', peran: ['admin'], kerangka: 'tabel', muat: function () { return [['laporan.semua', {}]]; }, render: function (ctx) {
  return Q('laporan.semua', {}).then(function (rows) {
    if (ctx.basi()) return;
    var st = ctx.st; st.q = st.q || '';
    function tabel() { var q = st.q.toLowerCase(), r = rows.filter(function (x) { return !q || (x.nama + ' ' + x.level + ' ' + x.target).toLowerCase().indexOf(q) >= 0; }); return '<div class="tabel-wrap hp-kartu"><table class="tabel tabel-hp"><thead><tr><th>Siswa</th><th>Level</th><th>Target</th><th>Penguasaan</th><th>Sesi 7 hari</th><th>Menit 7 hari</th><th>Nilai terakhir</th><th>Remedial</th><th>Kesiapan</th></tr></thead><tbody>' + r.map(function (x) { return '<tr class="klik" data-aksi="buka" data-id="' + esc(x.id) + '"><td class="utama-hp" data-l="Siswa"><b>' + esc(x.nama) + '</b>' + (x.status !== 'aktif' ? ' <span class="lencana abu polos">nonaktif</span>' : '') + '</td><td data-l="Level">' + esc(x.level) + '</td><td data-l="Target">' + esc(x.target) + '</td><td data-l="Penguasaan">' + (x.penguasaan === null ? '-' : '<div class="baris nowrap" style="min-width:120px"><div class="bilah ' + UI.persenWarna(x.penguasaan) + '"><i style="width:' + x.penguasaan + '%"></i></div><b class="angka">' + x.penguasaan + '%</b></div>') + '</td><td data-l="Sesi 7 hari">' + x.sesi_minggu + '</td><td data-l="Menit 7 hari">' + x.menit_minggu + '</td><td data-l="Nilai terakhir">' + (x.nilai_terakhir === null ? '-' : x.nilai_terakhir) + '</td><td data-l="Remedial">' + x.remedial + '</td><td data-l="Kesiapan"><span class="lencana ' + (x.kesiapan === 'Siap' ? 'hijau' : x.kesiapan === 'Hampir' ? 'kuning' : 'abu') + '">' + esc(x.kesiapan) + '</span></td></tr>'; }).join('') + '</tbody></table></div>'; }
    ctx.el.innerHTML = judulAdmin('Laporan Seluruh Siswa', 'Klik siswa untuk laporan lengkap (grafik, tabel, ekspor PDF/Excel).', '<button class="tombol" data-aksi="xlsx">' + ik('grafik') + 'Export Excel</button>') + '<div class="cari" style="margin-bottom:14px">' + ik('cari') + '<input id="q" placeholder="Cari siswa…" value="' + esc(st.q) + '"></div><div id="tb">' + tabel() + '</div>';
    ctx.el.querySelector('#q').oninput = debounce(function (e) { st.q = e.target.value; ctx.el.querySelector('#tb').innerHTML = tabel(); }, 150);
    ctx.aksi({
      buka: function (tr) { location.hash = '#/laporan?id_siswa=' + encodeURIComponent(tr.getAttribute('data-id')); },
      xlsx: function (b) { UI.muatSkrip('js/xlsx.js').then(function () { UI.unduh('Laporan-semua-siswa-' + UI.hariIni() + '.xlsx', XLSX_MINI.buat([{ nama: 'Siswa', baris: [['Nama', 'Status', 'Level', 'Target', 'Penguasaan (%)', 'Sesi 7 hari', 'Menit 7 hari', 'Nilai terakhir', 'Remedial aktif', 'Kesiapan', 'Aktif terakhir']].concat(rows.map(function (x) { return [x.nama, x.status, x.level, x.target, x.penguasaan === null ? '' : x.penguasaan, x.sesi_minggu, x.menit_minggu, x.nilai_terakhir === null ? '' : x.nilai_terakhir, x.remedial, x.kesiapan, x.aktif_terakhir]; })) }])); UI.toast('Excel diunduh', 'ok'); }, UI.galat); }
    });
  });
} });

/* ---------- Manajemen AI */
/* Panel Penyedia AI (komponen ai-setup.js dari skill setup-ai-api). Adaptor: T/Q → { success, data, message }. */
function pasangPanelAI(ctx) {
  var el = ctx.el.querySelector('#panel-ai'); if (!el || !window.AiSetup) return;
  var BACA_AI = { 'ai.list': 1, 'ai.katalog': 1 };
  AiSetup.pasang(el, {
    api: function (aksi, data) {
      var p = BACA_AI[aksi] ? Q(aksi, data || {}, { paksa: true }) : T(aksi, data || {});
      return p.then(function (r) { return { success: true, data: r, message: (r && r.pesan) || '' }; }, function (e) { return { success: false, data: null, message: (e && e.message) || 'Gagal.' }; });
    },
    toast: function (m, j) { UI.toast(m, j === 'bad' ? 'galat' : j === 'ok' ? 'ok' : ''); },
    konfirmasi: function (html, op) { return UI.yakin((op && op.judul) || 'Konfirmasi', String(html).replace(/<[^>]+>/g, ''), (op && op.ok) || 'Ya', op && op.bahaya ? 'merah' : 'hitam'); },
    ikon: function (n) { return { naik: ik('atas'), turun: ik('bawah'), uji: ik('kilat', 'ik-kecil'), ubah: ik('pena', 'ik-kecil'), hapus: ik('tong', 'ik-kecil'), tambah: ik('tambah', 'ik-kecil'), muat: ik('segarkan', 'ik-kecil'), tautan: '↗', info: ik('info') }[n]; },
    saatBerubah: function () { }
  });
}
Router.daftar('admin/ai', { judul: 'Manajemen AI', peran: ['admin'], muat: function () { return [['admin.ai.data', {}]]; }, render: function (ctx) {
  return Q('admin.ai.data', {}).then(function (d) {
    if (ctx.basi()) return;
    var k = d.kontrol, c = d.cache, warnaBar = { biru: '#2170E4', lavender: '#7C5CFA', peach: '#F59E0B' };
    ctx.el.innerHTML = judulAdmin('Manajemen AI', 'Prioritas penyedia, kuota harian siswa, dan cadangan tanpa AI.', '<span class="lencana ' + (d.semua_operasional ? 'biru' : 'merah') + '" style="height:40px;padding:0 16px">' + (d.semua_operasional ? 'Rute AI siap dipakai' : 'Tidak ada penyedia aktif') + '</span>') +
      '<div class="baris" style="gap:8px;flex-wrap:wrap">' + d.penyedia.map(function (p) { var w = { ok: 'hijau', dekat: 'kuning', nonaktif: 'abu', tanpa_kunci: 'abu' }[p.status] || 'abu'; return '<span class="lencana ' + w + '" title="' + esc(p.model) + '">#' + p.prioritas + ' ' + esc(p.label) + ' · ' + esc(p.status_label) + ' · ' + (p.ok + p.gagal) + ' hari ini</span>'; }).join('') + '</div>' +
      '<div class="grid g-ai" style="margin-top:22px"><div class="kartu lilac tumpuk"><div class="baris rata"><div><h2>Cache hit (7 hari)</h2><p class="redup">Menghemat kuota AI untuk pertanyaan berulang</p></div><span class="lencana mint polos">' + (c.persen >= 50 ? 'Optimal' : 'Bertumbuh') + '</span></div><div class="donut-wrap" style="justify-content:center;margin:10px 0">' + UI.donut([{ label: 'Cache', nilai: c.hit || 0.0001, warna: '#7C5CFA' }, { label: 'Panggilan AI', nilai: c.live || 0.0001, warna: '#E4E0F7' }], c.persen + '%', 'Cache hit', 170) + '<div class="legenda-v"><div><i style="background:#7C5CFA"></i>Jawaban cache (' + c.persen + '%)<b>' + c.hit + '</b></div><div><i style="background:#E4E0F7"></i>Panggilan AI langsung<b>' + c.live + '</b></div><div><i style="background:#22C55E"></i>Entri cache tervalidasi<b>' + c.tervalidasi + '/' + c.entri + '</b></div></div></div><div class="baris rata" style="border-top:1px solid var(--garis);padding-top:12px"><span class="redup">Perkiraan token dihemat</span><b style="color:var(--a-biru)">~' + c.hemat_token.toLocaleString('id-ID') + ' token</b></div><button class="tombol" data-aksi="cache">' + ik('lapis') + 'Kelola jawaban cache</button></div>' +
      '<div class="kartu datar tumpuk"><div><h2>Kuota & mode</h2><p class="redup">Batas AI per siswa dan perilaku cadangan</p></div>' +
      '<div class="kontrol"><div class="tk"><b>Kuota pertanyaan siswa per hari</b><small>Pertanyaan baru ke AI Sensei per siswa per hari</small><input type="range" min="0" max="20" value="' + k.kuota_siswa + '" id="r-kuota" style="margin-top:8px"><div class="baris rata kecil redup"><span>0</span><span>10</span><span>20</span></div></div><span class="chip" style="height:40px;font-size:15px;background:#fff" id="v-kuota">' + k.kuota_siswa + ' / hari</span></div>' +
      '<div class="kontrol"><span class="ik">' + ik('celengan') + '</span><div class="tk"><b>Hanya tier gratis</b><small>OpenRouter wajib memakai model berakhiran :free</small></div><label class="saklar"><input type="checkbox" id="t-gratis" ' + (k.gratis_saja ? 'checked' : '') + '><span></span></label></div>' +
      '<div class="kontrol"><span class="ik" style="background:#FCE9D8">' + ik('awan-coret') + '</span><div class="tk"><b>Mode belajar tanpa AI</b><small>Semua fitur tetap jalan dengan materi & jawaban tersimpan</small></div><label class="saklar"><input type="checkbox" id="t-tanpa" ' + (k.mode === 'tanpa_ai' ? 'checked' : '') + '><span></span></label></div>' +
      '<div class="kontrol"><span class="ik">' + ik('pengguna') + '</span><div class="tk"><b>Ada siswa di bawah 18 tahun</b><small>Gemini tidak dipakai (ketentuan penyedia); Groq, OpenRouter, Mistral tetap jalan</small></div><label class="saklar"><input type="checkbox" id="t-anak" ' + (k.mode_anak ? 'checked' : '') + '><span></span></label></div>' +
      '<div class="grid g2" style="gap:10px">' + UI.isian('kuota_global', 'Batas global per hari', { tipe: 'number', nilai: k.kuota_global }) + UI.isian('kuota_analisis', 'Analisis per siswa per hari', { tipe: 'number', nilai: k.kuota_analisis }) + '</div><button class="tombol hitam" data-aksi="simpan-kontrol">Simpan kuota & mode</button></div></div>' +
      '<div class="kartu" style="margin-top:22px"><div class="baris rata"><div><h2>Penyedia AI, kunci API & model</h2><p class="redup kecil">Urutan ↑↓ = prioritas failover. Kunci disimpan di Script Properties dan hanya tampil tersamar.</p></div></div><div id="panel-ai" style="margin-top:14px"></div></div>' +
      '<div class="grid g2" style="margin-top:22px"><div class="kartu"><h3 style="margin-bottom:10px">Pemakaian 7 hari</h3>' + UI.vbar(d.tujuh_hari.map(function (x) { return { label: x.tgl.slice(8), nilai: x.live + x.cache }; }), 'permintaan') + '</div><div class="kartu"><h3 style="margin-bottom:10px">Log AI terbaru</h3><div style="max-height:260px;overflow:auto">' + (d.log.length ? d.log.map(function (l) { return '<div class="baris rata kecil" style="padding:6px 0;border-bottom:1px solid var(--garis)"><span>' + esc(String(l.waktu).slice(5, 16)) + ' · ' + esc(l.fitur) + '</span><span><span class="lencana ' + (l.status === 'sukses' ? 'hijau' : l.status === 'cache' ? 'ungu' : l.status === 'fallback' ? 'kuning' : 'merah') + ' polos">' + esc(l.penyedia) + ' · ' + esc(l.status) + '</span></span></div>'; }).join('') : '<p class="redup">Belum ada panggilan.</p>') + '</div></div></div>';
    var r = ctx.el.querySelector('#r-kuota'); r.oninput = function () { ctx.el.querySelector('#v-kuota').textContent = r.value + ' / hari'; };
    pasangPanelAI(ctx);
    function simpan(p, b) { if (b) b.classList.add('memuat'); return T('admin.ai.simpan', p).then(function () { UI.toast('Pengaturan AI disimpan', 'ok'); ctx.muatUlang(); }, function (e) { if (b) b.classList.remove('memuat'); UI.galat(e); }); }
    ctx.aksi({
      'simpan-kontrol': function (b) { simpan({ kuota_siswa: r.value, gratis_saja: ctx.el.querySelector('#t-gratis').checked, mode: ctx.el.querySelector('#t-tanpa').checked ? 'tanpa_ai' : 'aktif', mode_anak: ctx.el.querySelector('#t-anak').checked, kuota_global: ctx.el.querySelector('[name=kuota_global]').value, kuota_analisis: ctx.el.querySelector('[name=kuota_analisis]').value }, b); },
      cache: function () {
        var l = UI.laci({ judul: 'Jawaban AI tersimpan', isi: UI.rangka('tabel') });
        Q('admin.ai.cache', {}, { paksa: true }).then(function (rows) {
          var isi = l.el.querySelector('.isi-l');
          isi.innerHTML = '<p class="redup kecil">Validasi jawaban yang benar agar dipakai bersama. Hapus jawaban yang kurang tepat.</p>' + (rows.length ? rows.map(function (c) { return '<div class="kartu datar" style="background:#fff" data-c="' + esc(c.id) + '"><div class="baris rata"><b class="jp">' + esc(c.pertanyaan) + '</b><span class="lencana ' + (c.tervalidasi ? 'hijau' : 'abu') + ' polos">' + (c.tervalidasi ? 'tervalidasi' : 'belum') + ' · ' + c.pakai + '×</span></div><textarea style="width:100%;min-height:90px;margin-top:8px;border-radius:12px;border:1px solid var(--garis2);padding:10px;font:inherit">' + esc(c.jawaban) + '</textarea><div class="baris" style="margin-top:8px"><button class="tombol kecil hijau" data-v="1">Simpan & validasi</button><button class="tombol kecil merah" data-v="hapus">Hapus</button></div></div>'; }).join('') : UI.kosong('Belum ada jawaban tersimpan.'));
          isi.querySelectorAll('[data-c]').forEach(function (el) { el.querySelectorAll('button').forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-v'); T('admin.ai.cache.simpan', { id: el.getAttribute('data-c'), jawaban: el.querySelector('textarea').value, tervalidasi: v === '1', hapus: v === 'hapus' }).then(function () { UI.toast('Tersimpan', 'ok'); if (v === 'hapus') el.remove(); }, UI.galat); }; }); });
        }, UI.galat);
      }
    });
  });
} });

/* Reset progres / hapus siswa (v1.4.0): ringkasan dampak + ketik nama siswa untuk konfirmasi */
function konfirmasiHapusSiswa(u, jenis, selesai) {
  Q('admin.siswa.ringkasHapus', { id_siswa: u.id }, { paksa: true }).then(function (r) {
    var hapus = jenis === 'hapus';
    var isi = '<div class="kartu datar" style="background:var(--merah-bg);color:var(--merah-ink)"><b>' + (hapus ? 'Tindakan ini tidak bisa dibatalkan.' : 'Progres belajar dihapus permanen.') + '</b><p class="kecil" style="margin-top:4px">' +
      (hapus ? 'Akun ' + esc(r.nama) + ' dan seluruh data belajarnya dihapus: ' : 'Akun dan tagihan tetap. Yang dihapus: ') + r.sesi + ' sesi latihan/ujian, ' + r.jawaban + ' jawaban, ' + r.progres + ' progres bab, ' + r.remedial + ' soal remedial, statistik, jalur belajar, dan riwayat AI.' +
      (hapus ? ' Tagihan belum lunas dan bukti yang belum diverifikasi ikut dihapus. ' + (r.tagihan_lunas ? '<b>' + r.tagihan_lunas + ' tagihan lunas & pembayarannya disimpan</b> untuk kwitansi dan laporan keuangan; akun dinonaktifkan permanen.' : '') : ' Siswa memulai lagi dari pilihan tujuan dan placement test.') + '</p></div>' +
      '<form class="form" id="f-konfirmasi" style="margin-top:14px">' + UI.isian('konfirmasi', 'Ketik nama siswa untuk konfirmasi: ' + r.nama, { atr: ' autocomplete="off"' }) + '</form>';
    UI.modal({ judul: (hapus ? 'Hapus siswa ' : 'Reset progres ') + r.nama + '?', isi: isi, tombol: [{ label: 'Batal' }, { label: hapus ? 'Hapus permanen' : 'Reset progres', kelas: 'merah', aksi: function (el) {
      var v = el.querySelector('[name=konfirmasi]').value;
      return T(hapus ? 'admin.siswa.hapus' : 'admin.siswa.reset', { id_siswa: u.id, konfirmasi: v }).then(function (x) { UI.toast(x.pesan, 'ok'); if (selesai) selesai(); });
    } }] });
  }, UI.galat);
}
function lencanaAkses(u) {
  var demo = Sesi.boot && Sesi.boot.setelan && Sesi.boot.setelan.MODE_DEMO !== 'nonaktif';
  var r = u.akses_resmi || u.akses, lbl = r === 'penuh' ? 'Penuh' : 'Placement saja', w = r === 'penuh' ? 'hijau' : 'kuning';
  return '<span class="lencana ' + w + ' polos">' + lbl + '</span>' + (u.akses_manual ? ' <span class="lencana abu polos" title="Diubah manual admin">manual</span>' : '') + (demo && r !== 'penuh' ? ' <span class="lencana ungu polos" title="Mode Demo membuka semua fitur">demo: terbuka</span>' : '') + (u.email_terverifikasi === false ? ' <span class="lencana merah polos">email belum verifikasi</span>' : '');
}
/* ---------- Pengaturan, integrasi & migrasi */
var GRUP_SET = [['Akses & pendaftaran', ['MODE_DEMO', 'KANA_GRATIS', 'BAB_GRATIS', 'JEDA_ULANG_PLACEMENT_JAM', 'MODE_PENDAFTARAN', 'BATAS_DAFTAR_HARIAN', 'BERHENTI_TIDAK_TAHU']], ['Umum', ['NAMA_LEMBAGA', 'APP_URL']], ['Kelulusan & personalisasi', ['AMBANG_LULUS', 'AMBANG_PLACEMENT', 'AMBANG_RETENSI', 'KOMPOSISI_SOAL', 'NAIK_BENAR', 'TURUN_SALAH', 'NO_ULANG_HARI', 'SRS_INTERVAL', 'TARGET_HARIAN', 'MENIT_HARIAN', 'JAM_BELAJAR', 'JUMLAH_SOAL_LATIHAN', 'JUMLAH_SOAL_EVALUASI', 'JUMLAH_SOAL_RETENSI']], ['Tagihan & notifikasi', ['HARGA_BULANAN', 'TGL_JATUH_TEMPO', 'INFO_REKENING', 'KANAL_NOTIF', 'NOTIF_AKTIF']], ['Layanan pelanggan (CS WhatsApp)', ['CS_AKTIF', 'CS_WA', 'CS_PESAN']], ['Audio & suara Gemini', ['AMBANG_KENATURALAN', 'BATAS_PUTAR_UJIAN', 'TTS_SUARA', 'TTS_SUARA_2', 'TTS_MODEL', 'TTS_BATAS_HARIAN', 'TTS_GAYA']], ['Ujian (JSON)', ['AMBANG_UJIAN', 'STRUKTUR_SIMULASI', 'PAKET_SIMULASI']]];
/* suara Gemini TTS (sama dengan CC.SUARA_TTS di logika server) */
var SUARA_TTS = ('Kore Aoede Leda Zephyr Despina Callirrhoe Autonoe Erinome Laomedeia Achernar Gacrux Pulcherrima Vindemiatrix Sulafat'.split(' ').map(function (n) { return [n, n + ' · perempuan']; }))
  .concat('Charon Puck Orus Fenrir Iapetus Enceladus Umbriel Algieba Algenib Rasalgethi Alnilam Schedar Achird Zubenelgenubi Sadachbia Sadaltager'.split(' ').map(function (n) { return [n, n + ' · laki-laki']; }));
var MODEL_TTS = [['gemini-3.8-flash-tts', 'Gemini 3.8 Flash TTS (bawaan)'], ['gemini-3.8-flash-lite-tts', 'Gemini 3.8 Flash-Lite TTS (lebih hemat)'], ['gemini-3.1-flash-tts-preview', 'Gemini 3.1 Flash TTS (preview lama)'], ['gemini-2.5-pro-preview-tts', 'Gemini 2.5 Pro TTS (preview lama)']];
function versiLama(v, min) { var a = String(v).split('.').map(Number), b = String(min).split('.').map(Number); for (var i = 0; i < 3; i++) { if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) < (b[i] || 0); } return false; }
function namaSuara(id) { id = String(id || '').replace(/^[a-z]{2}-[A-Z]{2}-(Chirp3-HD-)?/, ''); var x = SUARA_TTS.filter(function (s) { return s[0] === id; })[0]; return x ? x[1].split(' · ')[0] : String(id || '').replace(/^.*-/, ''); }
var LABEL_SET = { KANA_GRATIS: 'Kana gratis tanpa aktivasi', BAB_GRATIS: 'Bab gratis tanpa aktivasi' };
var PILIHAN_SET = { KANA_GRATIS: [['semua', 'Semua kana + Gerbang 1–3'], ['hiragana', 'Hiragana penuh, katakana baris ア・カ'], ['pratinjau', 'Baris あ・か saja, tanpa tes gerbang']], BAB_GRATIS: [['N5-01', 'N5 Bab 1'], ['N5-01,N5-02', 'N5 Bab 1 dan 2'], ['-', 'Tidak ada bab gratis']], MODE_PENDAFTARAN: [['terbuka', 'Terbuka — siswa boleh daftar sendiri'], ['undangan', 'Undangan — hanya akun buatan admin']], TTS_MODEL: MODEL_TTS, CS_AKTIF: [['1', 'Tampil — tombol CS di pojok kanan bawah'], ['0', 'Sembunyikan tombol CS']], TTS_SUARA: SUARA_TTS, TTS_SUARA_2: SUARA_TTS };
function isianSet(k, s) {
  if (k === 'MODE_DEMO') { var on = String(s.nilai) !== 'nonaktif'; return '<div class="isian" style="grid-column:1/-1"><label>Mode Demo</label><label class="kontrol" style="background:' + (on ? 'var(--mint)' : 'var(--abu)') + ';cursor:pointer"><span class="saklar"><input type="checkbox" data-saklar="MODE_DEMO"' + (on ? ' checked' : '') + '><span></span></span><div class="tk"><b>' + (on ? 'Aktif — semua siswa berakses penuh tanpa pembayaran' : 'Nonaktif — akses mengikuti kode aktivasi') + '</b><small>' + esc(s.ket || '') + '</small></div></label><input type="hidden" name="MODE_DEMO" value="' + (on ? 'aktif' : 'nonaktif') + '"></div>'; }
  if (PILIHAN_SET[k]) { var pil = PILIHAN_SET[k]; if (s.nilai && !pil.some(function (x) { return x[0] === s.nilai; })) pil = pil.concat([[s.nilai, s.nilai]]); return UI.isian(k, k === 'TTS_SUARA' ? 'Suara TTS utama' : k === 'TTS_SUARA_2' ? 'Suara TTS kedua (dialog)' : k === 'TTS_MODEL' ? 'Model Gemini TTS' : k === 'CS_AKTIF' ? 'Tombol hubungi CS' : LABEL_SET[k] || k.replace(/_/g, ' ').toLowerCase(), { nilai: s.nilai, pilihan: pil, bantu: s.ket }); }
  return UI.isian(k, k.replace(/_/g, ' ').toLowerCase(), { nilai: s.nilai, bantu: s.ket + (s.diubah ? '' : '') });
}
Router.daftar('admin/pengaturan', { judul: 'Pengaturan', peran: ['admin'], muat: function () { return [['admin.pengaturan.get', {}], ['admin.integrasi.get', {}]]; }, render: function (ctx) {
  return Promise.all([Q('admin.pengaturan.get', {}), Q('admin.integrasi.get', {})]).then(function (h) {
    if (ctx.basi()) return;
    var set = {}; h[0].forEach(function (s) { set[s.id] = s; }); var ig = h[1];
    ctx.el.innerHTML = judulAdmin('Pengaturan', 'Nilai disimpan di sheet Pengaturan. Rahasia (token, kunci) hanya di Script Properties.') +
      '<div class="dua-kolom"><form class="tumpuk" id="fset">' + GRUP_SET.map(function (g) { return '<div class="kartu form"><h3>' + g[0] + '</h3>' + (g[0].indexOf('JSON') >= 0 ? g[1].map(function (k) { var s = set[k] || {}; var v = s.nilai; try { v = JSON.stringify(JSON.parse(v), null, 2); } catch (e) { } return UI.isian(k, k, { tipe: 'textarea', baris: 8, nilai: v, bantu: s.ket, gaya: 'font-family:monospace' }); }).join('') : '<div class="grid g2">' + g[1].map(function (k) { return isianSet(k, set[k] || {}); }).join('') + '</div>') + '</div>'; }).join('') + '<button class="tombol hitam besar" type="submit">Simpan pengaturan</button></form>' +
      '<div class="tumpuk"><div class="kartu lilac form" id="fint"><h3>Integrasi WhatsApp & email</h3><div class="kontrol" style="background:#fff"><span class="ik">' + ik('wa') + '</span><div class="tk"><b>Fonnte (WhatsApp)</b><small>' + (ig.fonnte.ada ? 'Token: ' + esc(ig.fonnte.samar) : 'Token belum diisi') + '</small></div></div>' + UI.isian('FONNTE_TOKEN', 'Token Fonnte baru', { tipe: 'password', ph: 'Kosongkan bila tidak berubah', atr: ' autocomplete="off"' }) + '<button class="tombol hitam" type="button" data-aksi="simpan-token">Simpan token</button>' +
      '<div class="kontrol" style="background:#fff"><span class="ik">' + ik('surat') + '</span><div class="tk"><b>Email (MailApp)</b><small>Sisa kuota hari ini: ' + (ig.email_sisa === null ? 'mode demo' : ig.email_sisa) + ' penerima. Akun gmail.com: 100/hari; Workspace: 1.500/hari.</small></div></div>' +
      '<div class="grid g2">' + UI.isian('kanal', 'Kirim uji ke', { pilihan: [['wa', 'WhatsApp'], ['email', 'Email']] }) + UI.isian('tujuan', 'Nomor/email tujuan') + '</div><button class="tombol" type="button" data-aksi="uji">' + ik('kirim') + 'Kirim pesan uji</button></div>' +
      '<div class="kartu form" id="fgoo"><h3>Login dengan Google</h3><div class="kontrol" style="background:var(--abu)"><span class="ik">' + ik('profil') + '</span><div class="tk"><b>' + (ig.google_client_id ? 'Aktif' : 'Belum aktif') + '</b><small>' + (ig.google_client_id ? esc(ig.google_client_id) : 'Isi OAuth Client ID (jenis Web application) dari Google Cloud Console.') + '</small></div></div>' + UI.isian('GOOGLE_CLIENT_ID', 'Google Client ID', { ph: '1234-abc.apps.googleusercontent.com', atr: ' autocomplete="off" spellcheck="false"', bantu: 'Daftarkan alamat GitHub Pages Anda (tanpa /nama-repo) di Authorized JavaScript origins. Disimpan di Script Properties.' }) + '<div class="baris"><button class="tombol hitam" type="button" data-aksi="simpan-google">Simpan Client ID</button>' + (ig.google_client_id ? '<button class="tombol hantu" type="button" data-aksi="hapus-google">Nonaktifkan</button>' : '') + '</div></div>' +
      '<div class="kartu form" id="ftts"><h3>Suara Gemini TTS</h3>' + (!DEMO && Sesi.boot && Sesi.boot.versi && versiLama(Sesi.boot.versi, '1.4.0') ? '<p class="kartu datar kecil" style="background:var(--kuning-bg);color:var(--kuning-ink)"><b>Backend masih v' + esc(Sesi.boot.versi) + '.</b> Suara Gemini butuh backend v1.4.0: tempel berkas Apps Script yang baru, jalankan setupAppEnvironment, lalu Deploy → Kelola deployment → Versi baru.</p>' : '') + '<div class="kontrol" style="background:var(--abu)"><span class="ik">' + ik('headphones') + '</span><div class="tk"><b>' + (ig.gemini_tts && ig.gemini_tts.ada ? 'Aktif · memakai kunci ' + esc(ig.gemini_tts.penyedia) + (DEMO ? ' (mode pratinjau: suara diganti nada)' : '') : DEMO ? 'Mode pratinjau (suara diganti nada)' : 'Belum aktif') + '</b><small>Suara memakai kunci Google Gemini yang sama dengan AI Sensei. Tidak perlu Google Cloud atau billing.</small></div></div><div class="baris" style="flex-wrap:wrap;gap:8px"><a class="tombol hitam" href="#/admin/ai">' + ik('kunci') + (ig.gemini_tts && ig.gemini_tts.ada ? 'Kelola kunci Gemini' : 'Isi kunci Gemini di Manajemen AI') + '</a><button class="tombol" type="button" data-aksi="coba-tts">' + ik('main') + 'Coba suara</button></div><p class="redup kecil">Paket gratis Gemini TTS sekitar 3 permintaan/menit dan 10/hari; aplikasi menggabungkan banyak kata per permintaan. Pilih suara & model di kartu Audio, lalu buat suara per bab di <a href="#/admin/materi?tab=audio">Materi → Audio & uji</a>.</p></div>' +
      '<div class="kartu" id="klog"><div class="baris rata"><h3>Log aktivitas</h3><button class="tombol kecil" type="button" data-aksi="muat-log">' + ik('segarkan') + 'Muat</button></div><p class="redup kecil" style="margin-top:6px">Perubahan Mode Demo, akses siswa, uji audio, suara TTS, dan login Google.</p><div id="isi-log"></div></div>' +
      '<div class="kartu form" id="fmig"><h3>Migrasi dari spreadsheet lama</h3><p class="redup kecil">Spreadsheet lama hanya dibaca, tidak diubah. Data dicocokkan berdasarkan nama kolom dan id/email; aman diulang (delta sync sebelum cutover). Harus di akun Google yang sama.</p>' + UI.isian('sumber', 'URL atau ID spreadsheet lama') + '<div class="isian"><label>Tabel</label><div class="baris" style="gap:6px 14px">' + ['Pengguna', 'Kurikulum', 'Kosakata', 'Kanji', 'PolaBunpou', 'BankSoal', 'Tagihan', 'Pembayaran', 'Progres', 'ProfilKemampuan', 'JalurBelajar', 'Ujian'].map(function (t) { return '<label class="cek kecil"><input type="checkbox" name="tabel" value="' + t + '" data-multi="1"> ' + t + '</label>'; }).join('') + '</div></div><div class="baris"><button class="tombol" type="button" data-aksi="pindai-mig">' + ik('cari') + 'Pindai</button><button class="tombol hitam" type="button" data-aksi="jalan-mig">Jalankan migrasi</button></div><div id="hmig"></div></div>' +
      '<div class="kartu"><h3>Tentang</h3><p class="redup kecil" style="margin-top:6px">Backend v' + esc((Sesi.boot && Sesi.boot.versi) || '-') + (DEMO ? ' · mode demo (data di browser)' : ' · respons terakhir ' + API.lastMs + ' ms') + '. Setelah mengedit Google Sheets secara langsung, jalankan fungsi <code>bersihkanCache</code> di editor Apps Script atau tunggu ≤ 1 jam.</p></div></div></div>';
    var f = ctx.el.querySelector('#fset');
    f.querySelectorAll('[data-saklar]').forEach(function (c) { c.onchange = function () { var k = c.getAttribute('data-saklar'), on = c.checked; f.querySelector('[name=' + k + ']').value = on ? 'aktif' : 'nonaktif'; var kt = c.closest('.kontrol'); kt.style.background = on ? 'var(--mint)' : 'var(--abu)'; kt.querySelector('b').textContent = on ? 'Aktif — semua siswa berakses penuh tanpa pembayaran' : 'Nonaktif — akses mengikuti kode aktivasi'; }; });
    f.onsubmit = function (e) { e.preventDefault(); var tb = f.querySelector('button[type=submit]'); tb.classList.add('memuat'); T('admin.pengaturan.simpan', { nilai: UI.form(f) }).then(function (r) { tb.classList.remove('memuat'); UI.toast(r.disimpan + ' pengaturan disimpan', 'ok'); Sesi.muatBoot().then(function () { Shell.perbarui(); }).catch(function () { }); }, function (er) { tb.classList.remove('memuat'); UI.tampilGalat(f, er); }); };
    var fi = ctx.el.querySelector('#fint'), fm = ctx.el.querySelector('#fmig');
    function mig(dry, b) { var v = UI.form(fm); if (!v.sumber) return UI.toast('Isi URL spreadsheet lama.'); b.classList.add('memuat'); T('admin.migrasi', { sumber: v.sumber, tabel: v.tabel, dryRun: dry }).then(function (r) { b.classList.remove('memuat'); fm.querySelector('#hmig').innerHTML = '<div class="kartu ' + (dry ? 'lilac' : 'mint') + '"><b>' + (dry ? 'Hasil pindai' : 'Migrasi selesai') + ' · ' + esc(r.sumber) + '</b>' + r.hasil.map(function (x) { return '<div class="baris rata kecil" style="padding:5px 0;border-bottom:1px solid var(--garis)"><span>' + esc(x.tabel) + '</span><span>' + (x.ada ? 'tambah ' + x.tambah + ' · isi ' + x.ubah + ' · lewati ' + x.lewati : 'tidak ada di sumber') + '</span></div>'; }).join('') + '</div>'; }, function (e) { b.classList.remove('memuat'); UI.galat(e.code === 'NOT_FOUND' ? { message: 'Migrasi hanya tersedia di server Apps Script (bukan mode demo).' } : e); }); }
    ctx.aksi({
      'simpan-google': function (b) { var v = (ctx.el.querySelector('[name=GOOGLE_CLIENT_ID]') || {}).value; if (!v) return UI.toast('Isi Client ID dulu.'); b.classList.add('memuat'); T('admin.integrasi.simpan', { rahasia: { GOOGLE_CLIENT_ID: v.trim() } }).then(function () { try { localStorage.removeItem('nalar_gcfg'); } catch (e) { } UI.toast('Login Google aktif', 'ok'); ctx.muatUlang(); }, function (e) { b.classList.remove('memuat'); UI.galat(e); }); },
      'hapus-google': function (b) { UI.yakin('Nonaktifkan login Google?', 'Tombol Google disembunyikan. Akun yang sudah tertaut tetap bisa masuk dengan sandi atau lupa sandi.', 'Nonaktifkan', 'merah').then(function (ok) { if (ok) T('admin.integrasi.simpan', { rahasia: { GOOGLE_CLIENT_ID: '__HAPUS__' } }).then(function () { try { localStorage.removeItem('nalar_gcfg'); } catch (e) { } ctx.muatUlang(); }, UI.galat); }); },
      'coba-tts': function (b) { var sel = ctx.el.querySelector('#fset [name=TTS_SUARA]'); b.classList.add('memuat'); T('admin.tts.coba', { suara: sel ? sel.value : '' }).then(function (r) { b.classList.remove('memuat'); UI.putar(r.url, b); UI.toast('Memutar contoh suara ' + namaSuara(r.suara)); }, function (e) { b.classList.remove('memuat'); UI.galat(e); }); },
      'muat-log': function (b) { b.classList.add('memuat'); Q('admin.log.list', {}, { paksa: true }).then(function (rows) { b.classList.remove('memuat'); ctx.el.querySelector('#isi-log').innerHTML = rows.length ? '<div style="max-height:320px;overflow:auto;margin-top:10px">' + rows.slice(0, 80).map(function (r) { return '<div class="baris rata kecil" style="padding:7px 0;border-bottom:1px solid var(--garis);gap:10px;align-items:flex-start"><span style="flex:1;min-width:0"><b>' + esc(r.aksi) + '</b> · ' + esc(r.oleh || '-') + (r.target ? ' → ' + esc(r.target) : '') + '<br><span class="redup">' + esc(typeof r.detail === 'object' ? JSON.stringify(r.detail) : r.detail) + '</span></span><span class="redup">' + esc(String(r.waktu).slice(5, 16)) + '</span></div>'; }).join('') + '</div>' : '<p class="redup" style="margin-top:8px">Belum ada catatan.</p>'; }, function (e) { b.classList.remove('memuat'); UI.galat(e); }); },
      'simpan-token': function (b) { var v = fi.querySelector('[name=FONNTE_TOKEN]').value; if (!v) return UI.toast('Isi token dulu.'); b.classList.add('memuat'); T('admin.integrasi.simpan', { rahasia: { FONNTE_TOKEN: v } }).then(function () { UI.toast('Token disimpan di Script Properties', 'ok'); ctx.muatUlang(); }, function (e) { b.classList.remove('memuat'); UI.galat(e); }); },
      uji: function (b) { var v = UI.form(fi); b.classList.add('memuat'); Q('admin.integrasi.uji', { kanal: v.kanal, tujuan: v.tujuan }, { paksa: true }).then(function (r) { b.classList.remove('memuat'); UI.toast(r.ok ? 'Pesan uji terkirim' : 'Gagal: ' + r.galat, r.ok ? 'ok' : 'galat'); }, function (e) { b.classList.remove('memuat'); UI.galat(e); }); },
      'pindai-mig': function (b) { mig(true, b); }, 'jalan-mig': function (b) { UI.yakin('Jalankan migrasi?', 'Data lama hanya mengisi sel kosong dan menambah baris baru. Aman diulang.', 'Jalankan', 'hitam').then(function (ok) { if (ok) mig(false, b); }); }
    });
  });
} });

/* ===================== v1.7.0: Flashcard Kana — gambar & isi kartu per huruf =====================
 * Gambar depan = kartu utuh tegak (rasio 2:3) yang tampil penuh sebagai muka kartu. Gambar belakang opsional;
 * tanpa gambar, sisi belakang dibuat otomatis. Isian kosong = isi bawaan (data/kana_assets.json). */
/* Pengurai contoh kata untuk pratinjau (aturan sama dengan pengurai di server, kana.js). logika.js hanya dimuat
 * di mode demo, jadi halaman admin tidak boleh memakai fungsi CC saat terhubung ke Apps Script. */
function contohKartuAdmin(v) {
  return String(v || '').split(/\r?\n/).map(function (b) {
    var m = String(b).match(/^\s*(.+?)\s*(?:=|\||:|—|–)\s*(.+?)\s*$/); return m ? [m[1], m[2]] : (String(b).trim() ? [String(b).trim(), ''] : null);
  }).filter(Boolean).slice(0, 6).map(function (x) { return [String(x[0]).slice(0, 24), String(x[1]).slice(0, 48)]; });
}
function srcKartuAdmin(v, lokal, server) {
  v = String(v || '').trim(); if (!v) return '';
  if (lokal && lokal[v]) return lokal[v];
  if (server && server.nilai === v && server.url) return server.url;
  return /^DEMO-/.test(v) ? '' : srcGambar(v);
}
function bidangKartuGambar(nama, label, nilai) {
  return '<div class="kk-bidang" data-bidang="' + nama + '">' + UI.isian(nama, label, { nilai: nilai || '', ph: 'Unggah, atau tempel tautan Google Drive / https://…' }) +
    '<div class="baris" style="gap:8px;margin-top:6px;flex-wrap:wrap"><label class="tombol kecil" data-unggah-kartu>' + ik('unggah') + 'Unggah gambar<input type="file" accept="image/png,image/jpeg,image/webp" hidden></label>' +
    '<button type="button" class="tombol kecil hantu" data-kk="kosongkan" data-nama="' + nama + '">' + ik('x') + 'Kosongkan</button></div></div>';
}
Router.daftar('admin/kana', { judul: 'Flashcard Kana', peran: ['admin'], muat: function () { return [['admin.kana.kartu', {}]]; }, render: function (ctx) {
  var skrip = ctx.q.skrip === 'katakana' ? 'katakana' : 'hiragana', saring = ctx.q.saring || '';
  ctx.st.lokal = ctx.st.lokal || {};
  return Promise.all([muatAsetKana(), Q('admin.kana.kartu', {})]).then(function (r) {
    if (ctx.basi()) return;
    var A = r[0], d = r[1], peta = {}; d.kartu.forEach(function (k) { peta[k.huruf] = k; });
    var total = A.urut.hiragana.length + A.urut.katakana.length, adaDepan = function (ch) { return !!(peta[ch] && peta[ch].gambar_depan) || !!KartuSitus.url(ch, 0); }, adaBelakang = function (ch) { return !!(peta[ch] && peta[ch].gambar_belakang) || !!KartuSitus.url(ch, 1); };
    var semua = A.urut.hiragana.concat(A.urut.katakana), nDepan = semua.filter(adaDepan).length, nSitus = semua.filter(function (ch) { return KartuSitus.url(ch, 0); }).length;
    var daftar = A.urut[skrip].filter(function (ch) { var k = peta[ch]; return saring === 'dasar' ? !!A.huruf[ch] : saring === 'variasi' ? !A.huruf[ch] : saring === 'belum' ? !adaDepan(ch) : saring === 'ubah' ? !!k : true; });
    var href = function (o) { return '#/admin/kana' + qs(Object.assign({ skrip: skrip, saring: saring }, o)); };
    ctx.el.innerHTML = judulAdmin('Flashcard Kana', 'Gambar dan isi kartu Kana Studio. Tanpa gambar, sisi depan hanya berisi huruf dan romaji.') +
      '<div class="grid g3" style="margin-bottom:18px"><div class="stat"><div class="lbl">Kartu dengan gambar depan</div><div class="nil">' + nDepan + '<small class="redup" style="font-size:15px"> / ' + total + '</small></div></div><div class="stat"><div class="lbl">Kartu diubah admin</div><div class="nil">' + d.kartu.length + '</div></div><div class="stat"><div class="lbl">Gambar dari situs (Vercel)</div><div class="nil">' + nSitus + '</div></div></div>' +
      '<div class="kartu lilac" style="margin-bottom:18px"><b>' + ik('info', 'ik-kecil') + ' Panduan gambar kartu</b><ul class="kecil" style="margin:8px 0 0 18px;line-height:1.65;color:var(--ink2)">' +
      '<li><b>Gambar depan</b>: kartu utuh <b>tegak rasio 2:3</b>, cukup <b>800 × 1200 px</b> — huruf &amp; romaji di pojok kanan atas, ilustrasi di tengah, kata kunci di bawahnya, kotak centang di kiri bawah. Tampil penuh sebagai muka kartu.</li>' +
      '<li><b>Gambar belakang</b> (opsional, juga tegak 2:3). Bila kosong, sisi belakang dibuat otomatis: huruf besar, 6 contoh kata, urutan goresan, nomor kartu, Hiragana/Katakana, dan huruf yang mirip.</li>' +
      '<li>PNG/JPG/WEBP. Gambar yang diunggah di sini diperkecil otomatis (sisi terpanjang 1200 px) lalu disimpan di folder Gambar di Google Drive.</li>' +
      (nSitus ? '<li>Tanda <b>V</b>: gambar disimpan bersama situs di Vercel, jadi tampil lebih cepat. Gambar yang diunggah di sini menggantikannya.</li>' : '') + '</ul></div>' +
      '<div class="kartu"><div class="baris rata" style="gap:10px;flex-wrap:wrap;margin-bottom:14px"><div class="tab-pil">' +
      [['hiragana', 'Hiragana あ'], ['katakana', 'Katakana ア']].map(function (t) { return '<a href="' + href({ skrip: t[0] }) + '" class="' + (skrip === t[0] ? 'aktif' : '') + '">' + t[1] + '</a>'; }).join('') + '</div><div class="tab-pil">' +
      [['', 'Semua'], ['dasar', 'Dasar'], ['variasi', 'Variasi'], ['belum', 'Belum bergambar'], ['ubah', 'Diubah']].map(function (t) { return '<a href="' + href({ saring: t[0] }) + '" class="' + (saring === t[0] ? 'aktif' : '') + '">' + t[1] + '</a>'; }).join('') + '</div></div>' +
      (daftar.length ? '<div class="kk-grid">' + daftar.map(function (ch) {
        var k = peta[ch], situs = KartuSitus.url(ch, 0), src = KartuSitus.pakai(ch, 0, k && k.gambar_depan ? srcKartuAdmin(k.gambar_depan, ctx.st.lokal, { nilai: k.gambar_depan, url: k.url_depan }) : '');
        return '<button type="button" class="kk-ubin' + (k ? ' diubah' : '') + '" data-aksi="ubah" data-h="' + esc(ch) + '" aria-label="Ubah kartu ' + esc(ch) + '"><span class="kk-gbr">' + (src ? '<img src="' + esc(src) + '" alt="" loading="lazy">' : '<span class="jp">' + esc(ch) + '</span>') + '</span>' +
          '<span class="kk-nama"><b class="jp">' + esc(ch) + '</b><small>' + esc(romaji(A, ch)) + '</small></span><span class="kk-tanda">' + (src && src === situs ? '<i class="situs" title="Gambar depan dari situs (Vercel)">V</i>' : adaDepan(ch) ? '<i title="Ada gambar depan">' + ik('cek') + '</i>' : '') + (adaBelakang(ch) ? '<i class="blk" title="Ada gambar belakang">B</i>' : '') + '</span></button>';
      }).join('') + '</div>' : '<div class="kosong tengah" style="padding:30px"><p class="redup">Tidak ada kartu pada filter ini.</p></div>') + '</div>';
    ctx.aksi({ ubah: function (b) { bukaEditorKartu(ctx, A, peta, b.getAttribute('data-h')); } });
  });
} });
function bukaEditorKartu(ctx, A, peta, ch) {
  var k = peta[ch] || {}, bawaan = dataKartu(A, { kartu: {} }, ch), lokal = ctx.st.lokal;
  var garis = function (c) { return (c || []).map(function (x) { return x[0] + (x[1] ? ' = ' + x[1] : ''); }).join('\n'); };
  var isi = '<div class="kk-editor"><div class="kk-pratinjau" id="kk-pra" aria-live="polite"></div><p class="redup kecil tengah" style="margin-top:-6px">Pratinjau — ketuk kartu untuk melihat sisi belakang.</p><form class="form" id="f-kartu" autocomplete="off">' +
    UI.isian('kata_kunci', 'Kata kunci', { nilai: k.kata_kunci, ph: 'Kosong = tidak ditampilkan', bantu: 'Kata kunci dan cerita hanya tampil di kartu tanpa gambar depan. Bila kosong, kartu hanya berisi huruf dan romaji.' }) +
    UI.isian('cerita', 'Cerita singkat', { tipe: 'textarea', baris: 3, nilai: k.cerita, ph: 'Kosong = tidak ditampilkan' }) +
    UI.isian('contoh', 'Contoh kata (maks. 6, satu per baris: kata = arti)', { tipe: 'textarea', baris: 6, nilai: garis(k.contoh), ph: garis(bawaan.contoh) || 'あさ = pagi' }) +
    (KartuSitus.url(ch, 0) || KartuSitus.url(ch, 1) ? '<p class="redup kecil" id="kk-situs">' + ik('info', 'ik-kecil') + ' Kartu ini sudah punya gambar di situs (Vercel). Unggah gambar baru untuk menggantinya. Tekan Kosongkan lalu Simpan untuk kembali ke gambar situs.</p>' : '') +
    bidangKartuGambar('gambar_depan', 'Gambar depan (kartu utuh tegak, 2:3)', k.gambar_depan) + bidangKartuGambar('gambar_belakang', 'Gambar belakang (opsional, 2:3)', k.gambar_belakang) + '</form></div>';
  var kaki = '<button type="button" class="tombol hantu" data-kk="bawaan"' + (peta[ch] ? '' : ' disabled') + '>' + ik('ulang') + 'Kembalikan bawaan</button><button type="button" class="tombol hitam" data-kk="simpan">' + ik('cek') + 'Simpan kartu</button>';
  UI.laci({ judul: 'Kartu ' + ch + ' · ' + romaji(A, ch), isi: isi, kaki: kaki, siap: function (el, tutup) {
    var f = el.querySelector('#f-kartu'), pra = el.querySelector('#kk-pra'), jeda = null;
    function nilai() { return UI.form(f); }
    function pratinjau() {
      var v = nilai(), balik = pra.querySelector('.kf-kartu.terbalik'), st = { kartu: {}, audio: {} };
      st.kartu[ch] = { kk: v.kata_kunci, cr: v.cerita, contoh: contohKartuAdmin(v.contoh), gd: srcKartuAdmin(v.gambar_depan, lokal, { nilai: k.gambar_depan, url: k.url_depan }), gb: srcKartuAdmin(v.gambar_belakang, lokal, { nilai: k.gambar_belakang, url: k.url_belakang }) };
      if (!st.kartu[ch].contoh.length) delete st.kartu[ch].contoh;
      pra.innerHTML = kartuHtml(A, st, ch); pasangKartu(pra);
      if (balik) pra.querySelector('.kf-kartu').classList.add('terbalik');
    }
    f.addEventListener('input', function () { clearTimeout(jeda); jeda = setTimeout(pratinjau, 250); });
    f.addEventListener('change', function (e) {
      var lb = e.target.closest && e.target.closest('[data-unggah-kartu]'); if (!lb || !e.target.files || !e.target.files[0]) return;
      var inp = lb.closest('.kk-bidang').querySelector('input[name]'); lb.classList.add('memuat');
      UI.bacaBerkas(e.target.files[0], 1200).then(function (b) {
        return T('admin.gambar.unggah', { awalan: 'kana', berkas: { nama: 'kartu_' + romaji(A, ch) + '_' + inp.name.replace('gambar_', '') + '_' + b.nama, mime: b.mime, data: b.data } }).then(function (r) {
          var nilai = /^DEMO-/.test(r.id) ? r.id : KartuSitus.tautanBaru(r.tautan || r.id);
          lokal[nilai] = b.pratinjau; inp.value = nilai; pratinjau(); UI.toast('Gambar terunggah. Tekan Simpan kartu agar siswa melihatnya.', 'ok');
        });
      }).then(function () { lb.classList.remove('memuat'); e.target.value = ''; }, function (err) { lb.classList.remove('memuat'); e.target.value = ''; UI.galat(err); });
    });
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-kk]'); if (!b) return;
      var a = b.getAttribute('data-kk');
      if (a === 'kosongkan') { f.querySelector('[name="' + b.getAttribute('data-nama') + '"]').value = ''; pratinjau(); }
      if (a === 'simpan') {
        var v = nilai(); b.classList.add('memuat');
        /* tautan Drive yang baru ditempel ikut menggantikan gambar situs */
        ['gambar_depan', 'gambar_belakang'].forEach(function (n) { if (v[n] && v[n] !== (k[n] || '')) v[n] = KartuSitus.tautanBaru(v[n]); });
        T('admin.kana.kartu.simpan', Object.assign({ huruf: ch }, v), { sesudah: [['admin.kana.kartu', {}]] }).then(function (r) { UI.toast(r.pesan, 'ok'); tutup(); ctx.muatUlang(); }, function (err) { b.classList.remove('memuat'); UI.galat(err); });
      }
      if (a === 'bawaan') UI.yakin('Kembalikan kartu ' + ch + ' ke isi bawaan?', 'Kata kunci, cerita, contoh kata, dan tautan gambar kartu ini dikosongkan. Berkas gambar di Google Drive tidak dihapus.', 'Kembalikan bawaan').then(function (ya) {
        if (!ya) return;
        T('admin.kana.kartu.simpan', { huruf: ch }, { sesudah: [['admin.kana.kartu', {}]] }).then(function (r) { UI.toast(r.pesan, 'ok'); tutup(); ctx.muatUlang(); }, UI.galat);
      });
    });
    pratinjau();
  } });
}
