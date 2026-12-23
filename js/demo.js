/* =====================================================================
 * demo.js — adaptor CC.env di browser (dimuat HANYA bila GAS_API_URL kosong
 * atau USE_MOCK). Logika identik dengan server; data di localStorage,
 * latensi buatan 84–140 ms. Riwayat 4 minggu dibangkitkan dengan menjalankan
 * logika asli pada tanggal mundur sehingga semua angka konsisten.
 * ===================================================================== */
var Demo = (function () {
  var KUNCI = 'nalar_demo_v1', VERSI_DATA = '1.8.0-d', db = { tabel: {}, props: {}, berkas: {}, versi: VERSI_DATA }, idx = {}, cacheMem = {}, geserWaktu = null;
  var simpan = debounce(function () {
    try {
      Object.keys(CC.LOG).forEach(function (t) { var a = db.tabel[t]; if (a && a.length > 2500) db.tabel[t] = a.slice(-2000); });
      localStorage.setItem(KUNCI, JSON.stringify(db));
    } catch (e) { console.warn('Penyimpanan demo penuh:', e.message); }
  }, 400);
  var DB = {
    all: function (t) { return db.tabel[t] || (db.tabel[t] = []); },
    get: function (t, id) { var a = DB.all(t); if (!idx[t] || idx[t].n !== a.length) { var m = {}; a.forEach(function (r, i) { m[r.id] = i; }); idx[t] = { m: m, n: a.length }; } var i = idx[t].m[id]; return i === undefined ? null : a[i]; },
    insert: function (t, rows) { var a = DB.all(t); rows.forEach(function (r) { a.push(r); }); },
    update: function (t, id, patch) { var r = DB.get(t, id); if (!r) throw new Error('Baris ' + id + ' tidak ada di ' + t); Object.keys(patch).forEach(function (k) { r[k] = patch[k]; }); },
    hapus: function (t, ids) { var set = {}, a = DB.all(t), n = a.length; ids.forEach(function (i) { set[i] = 1; }); db.tabel[t] = a.filter(function (r) { return !set[r.id]; }); idx[t] = null; return n - db.tabel[t].length; },
    append: function (t, rows) { DB.insert(t, rows); },
    tail: function (t, n) { return DB.all(t).slice(-n); }
  };
  function acak(n) { var h = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789', a = new Uint8Array(n), s = ''; crypto.getRandomValues(a); for (var i = 0; i < n; i++) s += h[a[i] % h.length]; return s; }
  /* Nada WAV 8 kHz 8-bit: satu bunyi pendek per segmen (dialog dua tokoh = dua nada berbeda) */
/* PCM 16-bit 24 kHz tiruan untuk Gemini TTS demo: n nada dipisah hening 0,6 dtk (dipotong oleh CC.potongPcm) */
function pcmDemo(n, satu) {
  var rate = 24000, sampel = [], f = [523, 659, 784, 587, 698];
  function nada(d, hz) { for (var i = 0; i < rate * d; i++) sampel.push(Math.round(7000 * Math.sin(2 * Math.PI * hz * i / rate) * Math.sin(Math.PI * i / (rate * d)))); }
  function hening(d) { for (var i = 0; i < rate * d; i++) sampel.push(0); }
  hening(0.15); for (var j = 0; j < n; j++) { nada(0.35, f[j % 5]); if (satu) { hening(0.15); nada(0.35, f[(j + 2) % 5]); } if (j < n - 1) hening(satu ? 0.15 : 0.6); } hening(0.2);
  var b = new Uint8Array(sampel.length * 2); sampel.forEach(function (v, i) { var x = v < 0 ? v + 65536 : v; b[i * 2] = x & 255; b[i * 2 + 1] = x >> 8; });
  return CC.byteKeB64(b);
}
function nadaDemo(n) {
  var sr = 8000, per = 0.14, jeda = 0.06, total = Math.max(1, n) * (per + jeda), len = Math.round(sr * total), b = new Uint8Array(44 + len), dv = new DataView(b.buffer);
  var tulis = function (o, t) { for (var i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i); };
  tulis(0, 'RIFF'); dv.setUint32(4, 36 + len, true); tulis(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
  dv.setUint32(24, sr, true); dv.setUint32(28, sr, true); dv.setUint16(32, 1, true); dv.setUint16(34, 8, true); tulis(36, 'data'); dv.setUint32(40, len, true);
  for (var i = 0; i < len; i++) { var t = i / sr, k = Math.floor(t / (per + jeda)), d = t - k * (per + jeda), f = k % 2 ? 523 : 659; b[44 + i] = d < per ? 128 + Math.round(40 * Math.sin(2 * Math.PI * f * t) * Math.sin(Math.PI * d / per)) : 128; }
  var bin = ''; for (var j = 0; j < b.length; j++) bin += String.fromCharCode(b[j]); return btoa(bin);
}
function jawabDemo(p, o) {
    var pr = String(o.prompt || '');
    if (/satu kata/.test(pr)) return 'siap';
    if (/"ok":true/.test(pr)) return '{"ok":true,"pesan":"siap"}';
    if (/"nilai":0-100/.test(pr)) {
      var k = (pr.match(/Kalimat siswa: "([^"]*)"/) || [])[1] || '', bagus = /(です|ます|ました)。?$/.test(k.trim()), adaPartikel = /[はがをにでへと]/.test(k);
      return JSON.stringify({ nilai: bagus && adaPartikel ? 88 : bagus ? 72 : 55, benar: bagus && adaPartikel, perbaikan: bagus ? k : k.replace(/[。.]?$/, 'です。'), penjelasan: bagus ? 'Kalimat sudah sopan dan wajar. Pertahankan penggunaan partikel yang tepat.' : 'Akhiri kalimat sopan dengan です/ます dan pastikan partikel (は, を, に) dipakai sesuai fungsi. (jawaban demo)' });
    }
    if (/JSON array/.test(pr)) return JSON.stringify([
      { pertanyaan: 'わたしは 毎朝[まいあさ] パン（　）食[た]べます。', pilihan: ['を', 'に', 'で', 'が'], kunci: 0, penjelasan: 'Objek langsung ditandai を.' },
      { pertanyaan: '駅[えき]（　）友達[ともだち]に 会[あ]いました。', pilihan: ['で', 'を', 'へ', 'が'], kunci: 0, penjelasan: 'Tempat kegiatan ditandai で.' },
      { pertanyaan: 'この かばんは（　）ですか。', pilihan: ['いくら', 'どこ', 'だれ', 'いつ'], kunci: 0, penjelasan: 'Menanyakan harga: いくら.' }
    ]);
    if (/Analisis pola/.test(pr)) return 'Kesalahanmu paling banyak pada partikel dan bacaan kanji angka. Kamu sering tertukar antara に (waktu/tujuan) dan で (tempat kegiatan).\n1. Ulangi 10 soal partikel に/で dan baca penjelasannya.\n2. Hafalkan 5 kanji angka beserta contoh kata.\n3. Kerjakan review spaced repetition setiap hari sebelum materi baru.';
    var q = (pr.match(/Pertanyaan: ([\s\S]*)$/) || [])[1] || pr, cat = CC.jawabanTersimpan(q);
    return (cat.length ? 'Ini penjelasan singkatnya:\n' + cat.slice(0, 2).join('\n') : 'Pertanyaan bagus! Dalam bahasa Jepang, perhatikan partikel yang menandai fungsi kata: は untuk topik, が untuk subjek, を untuk objek, に untuk waktu/tujuan, dan で untuk tempat kegiatan. Contoh: 図書館で本を読みます (toshokan de hon o yomimasu) = saya membaca buku di perpustakaan.') + '\n\n(Jawaban mode demo — pasang kunci API di Manajemen AI untuk jawaban AI sungguhan.)';
  }
  function pasangEnv() {
    CC.env = {
      demo: true, db: DB,
      now: function () { return geserWaktu ? new Date(geserWaktu) : new Date(); },
      acak: acak,
      b64: function (s) { return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
      unb64: function (b) { b = String(b).replace(/-/g, '+').replace(/_/g, '/'); while (b.length % 4) b += '='; return decodeURIComponent(escape(atob(b))); },
      hmac: function (s, jenis) { return CC.u.hash((jenis || 'S') + '|' + (db.props.SESSION_SECRET || 'x') + '|' + s) + CC.u.hash(s + '|' + (jenis || 'S')); },
      hashSandi: function (p, salt) { return CC.u.hash(p + '|' + salt) + CC.u.hash(salt + '|' + p); },
      samaAman: function (a, b) { return String(a) === String(b); },
      lock: function (fn) { var r = fn(); simpan(); return r; },
      cache: { get: function (k) { var x = cacheMem[k]; return x && x.e > Date.now() ? x.v : null; }, put: function (k, v, t) { cacheMem[k] = { v: String(v), e: Date.now() + (t || 600) * 1000 }; }, remove: function (k) { delete cacheMem[k]; } },
      rahasia: { get: function (k) { return db.props[k] || ''; }, set: function (k, v) { db.props[k] = String(v); }, hapus: function (k) { delete db.props[k]; }, samar: function (v) { v = String(v || ''); return !v ? '' : v.length <= 8 ? '••••••' : v.slice(0, 4) + '••••••' + v.slice(-3); } },
      revoke: function (uid) { db.props['REV_' + uid] = String(Date.now()); }, revokedAt: function (uid) { return Number(db.props['REV_' + uid] || 0); },
      antre: function () { }, kirim: function (kanal, tujuan, subjek, pesan) { if (!geserWaktu) console.info('[DEMO ' + kanal + ' → ' + tujuan + '] ' + pesan); return { ok: true }; },
      ai: function (p, o) { return jawabDemo(p, o); },
      aiModel: function (p) { return p.jenis === 'gemini' ? [{ name: 'models/gemini-flash-latest', displayName: 'Gemini Flash Latest', supportedGenerationMethods: ['generateContent'] }, { name: 'models/gemini-3.8-flash', displayName: 'Gemini 3.8 Flash', supportedGenerationMethods: ['generateContent'] }, { name: 'models/gemini-3.8-flash-tts', supportedGenerationMethods: ['generateContent'] }, { name: 'models/text-embedding-005', supportedGenerationMethods: ['embedContent'] }]
        : p.preset === 'openrouter' ? [{ id: 'openrouter/free', name: 'Free Router', pricing: { prompt: '0', completion: '0' }, architecture: { input_modalities: ['text', 'image'], output_modalities: ['text'] } }, { id: 'meta-llama/llama-4-scout:free', pricing: { prompt: '0', completion: '0' }, architecture: { input_modalities: ['text', 'image'], output_modalities: ['text'] } }]
        : [{ id: 'openai/gpt-oss-120b' }, { id: 'openai/gpt-oss-20b' }, { id: 'whisper-large-v3' }, { id: 'mistral-small-latest', capabilities: { completion_chat: true, vision: true } }]; },
      /* token Google tiruan dari simulasi pemilih akun (mode pratinjau) — di server, verifikasi lewat Google tokeninfo */
      googleToken: function (cred) { try { var b = String(cred).split('.')[1].replace(/-/g, '+').replace(/_/g, '/'); while (b.length % 4) b += '='; return String(cred).indexOf('demo.') === 0 ? JSON.parse(decodeURIComponent(escape(atob(b)))) : null; } catch (e) { return null; } },
      urlBerkas: function (id) { var f = db.berkas[id]; return f && f.data.length < 2e6 ? 'data:' + f.mime + ';base64,' + f.data : ''; },
      simpanBerkas: function (b) { var id = 'DEMO-' + acak(10); db.berkas[id] = { nama: b.nama, mime: b.mime, data: String(b.data).replace(/^data:[^,]+,/, '') }; return id; },
      ambilBerkas: function (id) { return db.berkas[id] || null; },
      /* mode pratinjau tidak memanggil Google: setiap suara diganti nada pendek (WAV mungil) agar alur buat → dengar → uji bisa dicoba */
      ttsGemini: function (pv, req) { return { ok: true, mime: 'audio/L16;codec=pcm;rate=24000', data: pcmDemo(req.pembicara ? 2 : String(req.teks).split('<long pause>').length, !!req.pembicara) }; },
      pdf: null, kuotaEmail: function () { return null; },
      log: function (s) { console.warn(s); }
    };
  }
  function proses(req) {
    if (req.action === 'batch') return { ok: true, data: ((req.payload && req.payload.calls) || []).slice(0, 10).map(function (c) { var a = CC.A[c.action]; if (!a || a.tulis || a.kunciSendiri) return { ok: false, error: { code: 'VALIDATION', message: 'Batch hanya untuk aksi baca.' } }; return CC.handle({ action: c.action, token: req.token, payload: c.payload || {} }); }) };
    var ses = req.payload && req.payload._sesudah; if (ses) delete req.payload._sesudah;
    if (req.payload) delete req.payload._fresh;
    var res = CC.handle(req);
    if (res.ok && ses) { var tok = res.tokenBaru || (res.data && res.data.token) || req.token; res.sesudah = ses.slice(0, 6).map(function (c) { var a = CC.A[c[0]]; if (!a || a.tulis || a.kunciSendiri) return { ok: false, error: { code: 'VALIDATION', message: '_sesudah hanya untuk aksi baca.' } }; return CC.handle({ action: c[0], token: tok, payload: c[1] || {} }); }); }
    return res;
  }
  function kirim(req) {
    return new Promise(function (ok) {
      setTimeout(function () { var t0 = performance.now(), r = proses(JSON.parse(JSON.stringify(req))); r.ms = Math.round(performance.now() - t0); r.v = CC.VERSI; ok(JSON.parse(JSON.stringify(r))); }, 84 + Math.random() * 56);
    });
  }
  /* ---------- Data demo: dijalankan lewat logika asli */
  function aksi(nama, u, p) { CC._m = {}; var a = CC.A[nama], f = function () { CC._m = {}; return a.fn({ u: u, sesi: {} }, p || {}); }; var r = a.tulis && !a.kunciSendiri ? CC.env.lock(f) : f(); return JSON.parse(JSON.stringify(r)); }
  function hariLalu(n, jam) { var d = new Date(); d.setDate(d.getDate() - n); d.setHours(jam || 19, Math.floor(Math.random() * 50), 0, 0); return d.getTime(); }
  function kerjakan(u, p, akurasi, durasiDetik, ekstra) {
    var s = aksi('sesi.mulai', u, p), ps = CC.petaSoal();
    var jw = s.soal.map(function (q) { var k = String(ps[q.id].kunci_jawaban), n = (ps[q.id].pilihan ? JSON.parse(ps[q.id].pilihan).length : 4); if (Math.random() < akurasi) return { id: q.id, j: k }; return { id: q.id, j: s.tidak_tahu && Math.random() < 0.35 ? '?' : String((+k + 1 + Math.floor(Math.random() * (n - 1))) % n) }; });
    return aksi('sesi.selesai', u, Object.assign({ sesi: s.sesi, jawaban: jw, durasi: durasiDetik || 600 }, ekstra || {}));
  }
  function buktiGambar(teks) {
    var c = document.createElement('canvas'); c.width = 420; c.height = 260; var g = c.getContext('2d');
    g.fillStyle = '#F5F7FF'; g.fillRect(0, 0, 420, 260); g.fillStyle = '#2170E4'; g.fillRect(0, 0, 420, 54);
    g.fillStyle = '#fff'; g.font = 'bold 20px sans-serif'; g.fillText('BUKTI TRANSFER (DEMO)', 18, 35);
    g.fillStyle = '#1C1C28'; g.font = '16px sans-serif'; g.fillText(teks, 18, 100); g.fillText('Tujuan: Nalar Language Academy', 18, 132); g.fillText('Status: BERHASIL', 18, 164);
    return c.toDataURL('image/jpeg', 0.7).split(',')[1];
  }
  function bangkitkan() {
    db = { tabel: {}, props: { GOOGLE_CLIENT_ID: 'demo.apps.googleusercontent.com', SESSION_SECRET: acak(40), QR_SECRET: acak(30), GEMINI_API_KEY: 'AIza-demo-' + acak(20), GROQ_API_KEY: 'gsk_demo_' + acak(20), OPENROUTER_API_KEY: 'sk-or-demo-' + acak(20), FONNTE_TOKEN: 'demo' + acak(16) }, berkas: {}, versi: VERSI_DATA };
    idx = {}; cacheMem = {};
    var seed = CC.buatSeed();
    Object.keys(CC.SKEMA).forEach(function (t) { db.tabel[t] = seed[t] || []; });
    db.tabel.Pengaturan.forEach(function (r) { if (r.id === 'APP_URL') r.nilai = ''; if (r.id === 'CS_WA') r.nilai = '081234567890'; });
    function akun(id, nama, email, wa, peran) { var salt = acak(12); var u = CC.lengkapi('Pengguna', { id: id, nama: nama, email: email, no_wa: wa, peran: peran, status: 'aktif', tgl_daftar: CC.u.waktu(new Date(hariLalu(30))), hash_sandi: CC.env.hashSandi('demo1234', salt), salt: salt }); db.tabel.Pengguna.push(u); return { id: id, peran: peran, nama: nama }; }
    var adm = akun('USR-ADMIN', 'Euis Admin', 'admin@demo.id', '6281200000001', 'admin');
    CC._m = {}; CC.aiSeed(); CC.perbarui14('demo');
    var budi = akun('USR-BUDI', 'Budi Santoso', 'budi@demo.id', '6281234567890', 'siswa');
    var sari = akun('USR-SARI', 'Sari Dewi', 'sari@demo.id', '6285700001111', 'siswa');
    var raka = akun('USR-RAKA', 'Raka Pratama', 'raka@demo.id', '6281399998888', 'siswa');
    var tglUjian = CC.u.hari(new Date(Date.now() + 42 * 864e5)), ps;
    /* Budi: JLPT N5, 4 minggu belajar */
    geserWaktu = hariLalu(28, 18);
    aksi('siswa.onboarding', budi, { target: 'N5', tgl_ujian: tglUjian, menit_harian: 30, jam_belajar: '19:00' });
    var pl = aksi('placement.mulai', budi, {}); ps = CC.petaSoal();
    /* v1.3.0: placement mulai dari N5; Budi pemula → level awal N5 */
    var jaw = {}; pl.soal.forEach(function (q, i) { jaw[q.id] = i < 3 ? String(ps[q.id].kunci_jawaban) : '9'; });
    aksi('placement.jawab', budi, { state: pl.state, jawaban: jaw });
    var babUrut = ['N5-01', 'N5-02', 'N5-03'], bi = 0, gagalSekali = {};
    for (var h = 27; h >= 1; h--) {
      if (h % 7 === 3) continue;
      geserWaktu = hariLalu(h, 19); var trend = 0.5 + (27 - h) / 27 * 0.38, bab = babUrut[Math.min(bi, babUrut.length - 1)];
      if (bi < babUrut.length) {
        ['pengantar', 'kotoba', 'bunpou', 'choukai_dokkai'][h % 4] && aksi('bab.tahap', budi, { id_bab: bab, tahap: ['pengantar', 'kotoba', 'bunpou', 'choukai_dokkai'][h % 4], menit: 8 + (h % 3) * 4 });
        kerjakan(budi, { jenis: 'latihan', id_bab: bab }, trend, 540 + h * 10);
        if (h % 6 === 0 || h === 15 || h === 8) {
          if (!gagalSekali[bab]) { gagalSekali[bab] = 1; kerjakan(budi, { jenis: 'evaluasi', id_bab: bab }, 0.62, 720); }
          else { var ev = kerjakan(budi, { jenis: 'evaluasi', id_bab: bab }, 1, 780); if (ev.status === 'lulus') { bi++; if (bi < babUrut.length) { geserWaktu += 3600e3; kerjakan(budi, { jenis: 'retensi', id_bab: bab }, 0.8, 240, { untuk_bab: babUrut[bi] }); } } }
        }
      }
      /* choukai belum punya audio lolos uji di data contoh (PRD 5.15), jadi sesinya dilewati */
      if (h % 5 === 0) { try { kerjakan(budi, { jenis: 'bagian', bagian: ['choukai', 'dokkai', 'moji_goi', 'situasi'][h % 4], target: 'N5' }, trend - 0.05, 480); } catch (e) { } }
      if (h % 4 === 1) { try { kerjakan(budi, { jenis: 'remedial' }, 0.7, 300); } catch (e) { } }
      if (h === 11 || h === 4 || h === 2) kerjakan(budi, { jenis: 'simulasi', target: 'N5' }, h === 11 ? 0.55 : h === 4 ? 0.72 : 0.8, 4200);
    }
    geserWaktu = null; CC._m = {};
    var kini = CC.statusJalur(budi.id).sekarang;
    if (kini) { aksi('bab.tahap', budi, { id_bab: kini, tahap: 'pengantar', menit: 6 }); kerjakan(budi, { jenis: 'latihan', id_bab: kini }, 0.7, 720); }
    /* Raka: JFT-Basic, baru mulai */
    geserWaktu = hariLalu(9, 20);
    aksi('siswa.onboarding', raka, { target: 'JFT', tgl_ujian: CC.u.hari(new Date(Date.now() + 70 * 864e5)), menit_harian: 25 });
    pl = aksi('placement.mulai', raka, {}); jaw = {}; pl.soal.forEach(function (q, i) { jaw[q.id] = i % 3 ? String(ps[q.id].kunci_jawaban) : (i === 3 ? '?' : '9'); });
    aksi('placement.jawab', raka, { state: pl.state, jawaban: jaw });
    for (var h2 = 8; h2 >= 1; h2 -= 2) { geserWaktu = hariLalu(h2, 20); kerjakan(raka, { jenis: 'latihan', id_bab: 'N5-01' }, 0.6 + (8 - h2) * 0.04, 480); }
    /* Sari: baru daftar, belum placement */
    geserWaktu = hariLalu(2, 16); aksi('siswa.onboarding', sari, { target: 'N4', tanpa_tgl: true });
    geserWaktu = null;
    /* Tagihan & pembayaran */
    var d0 = new Date(), bln = function (n) { var d = new Date(d0.getFullYear(), d0.getMonth() + n, 1); return d.getFullYear() + '-' + CC.u.pad(d.getMonth() + 1); };
    aksi('potongan.simpan', adm, { id_siswa: sari.id, tipe: 'persen', nilai: 50, berlaku: 'bulanan', alasan: 'Beasiswa prestasi' });
    aksi('billing.terbit', adm, { jenis: 'bulanan', periode: [bln(-1), bln(0), bln(1)], semua: true });
    aksi('billing.terbit', adm, { jenis: 'sekali', kode: 'UP-' + d0.getFullYear(), nama_tagihan: 'Uang pangkal ' + d0.getFullYear(), jumlah: 250000, jatuh_tempo: CC.u.tambahHari(CC.u.hari(), 12), siswa: [sari.id] });
    var tb = DB.all('Tagihan').filter(function (t) { return t.id_siswa === budi.id; }).sort(function (a, b) { return a.periode.localeCompare(b.periode); });
    geserWaktu = hariLalu(20, 10);
    var g1 = aksi('billing.submitProof', budi, { ids: [tb[0].id], metode: 'Transfer bank', jumlah: tb[0].jumlah, tgl_bayar: CC.u.hari(new Date(geserWaktu)), no_referensi: 'TRX8812', berkas: { nama: 'bukti.jpg', mime: 'image/jpeg', data: buktiGambar('Rp 500.000 · ' + tb[0].nama_tagihan) } });
    geserWaktu = hariLalu(19, 9); aksi('billing.verifikasi', adm, { grup: g1.grup, setuju: true });
    geserWaktu = hariLalu(1, 21);
    aksi('billing.submitProof', budi, { ids: [tb[1].id], metode: 'QRIS', jumlah: tb[1].jumlah, tgl_bayar: CC.u.hari(new Date(geserWaktu)), berkas: { nama: 'bukti2.jpg', mime: 'image/jpeg', data: buktiGambar('Rp 500.000 · ' + tb[1].nama_tagihan) } });
    geserWaktu = null;
    /* AI: beberapa jawaban tersimpan */
    ['Apa beda partikel は dan が?', 'Kapan memakai に untuk waktu?', 'Bagaimana cara membaca 先生?', 'apa beda partikel は dan が', 'Kapan memakai に untuk waktu'].forEach(function (q, i) { try { aksi('ai.tanya', i < 3 ? raka : sari, { q: q }); } catch (e) { } });
    CC.cari('AICache', function () { return true; }).slice(0, 1).forEach(function (c) { c.tervalidasi = 1; });
    /* v1.8.0: testimoni. Contoh hanya ada di mode demo dan selalu berlabel "Contoh". Testimoni Budi menunggu persetujuan admin. */
    [['Contoh: Dimas', 'Siswa · JFT-Basic', 'Bekasi', 5, 'Belajarnya urut per bab, jadi tidak bingung harus mulai dari mana. Latihan soalnya ada pembahasan yang mudah dipahami.'],
     ['Contoh: Nurul', 'Siswa · JLPT N5', 'Garut', 5, 'Flashcard kana-nya membantu sekali. Saya hafal hiragana dalam dua minggu sambil latihan menulis tiap malam.'],
     ['Contoh: Yoga', 'Siswa · JFT-Basic', 'Cirebon', 4, 'AI Sensei enak buat tanya pola kalimat yang belum paham. Jawabannya pakai bahasa Indonesia.']].forEach(function (x, i) {
      db.tabel.Testimoni.push(CC.lengkapi('Testimoni', { id: 'TM-CONTOH-' + (i + 1), nama: x[0], peran: x[1], kota: x[2], rating: x[3], isi: x[4], sumber: 'contoh', izin: '1', status: 'tampil', urutan: i + 1, dibuat_pada: CC.u.waktu(new Date(hariLalu(10 - i))) }));
    });
    geserWaktu = hariLalu(1, 20);
    try { aksi('testimoni.kirim', budi, { rating: 5, isi: 'Saya suka laporan progresnya. Jadi tahu bagian mana yang masih lemah dan harus diulang sebelum simulasi.', tampil_nama: 'depan', kota: 'Bandung', izin: true }); } catch (e) { }
    geserWaktu = null;
    CC.kurasNotif(50);
    db.versi = VERSI_DATA; simpan();
  }
  function siapkan() {
    pasangEnv();
    try { var s = JSON.parse(localStorage.getItem(KUNCI) || 'null'); if (s && s.versi === VERSI_DATA) { db = s; return Promise.resolve(); } } catch (e) { }
    return new Promise(function (ok) { setTimeout(function () { try { bangkitkan(); } catch (e) { console.error(e); } ok(); }, 0); });
  }
  function reset() { try { localStorage.removeItem(KUNCI); } catch (e) { } Sesi.hapus(); location.hash = '#/masuk'; location.reload(); }
  return { siapkan: siapkan, kirim: kirim, reset: reset, db: function () { return db; } };
})();
