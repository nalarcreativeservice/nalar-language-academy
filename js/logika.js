/* Nalar Language Academy — logika bersama (mode demo browser). Dibangun oleh build.js. */

/* =====================================================================
 * Logika_Inti — Nalar Language Academy v1.1.0
 * Inti logika bersama: skema tabel, pengaturan, token sesi HMAC, RBAC,
 * utilitas tanggal/teks. Berkas ini identik di server GAS, mode demo
 * browser, dan uji Node. Semua akses data lewat CC.env (adaptor).
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) ? CC : {};
CC.VERSI = '1.8.0';
CC.TIDAK_TAHU = '?';   /* nilai jawaban untuk tombol "Saya belum tahu" */
CC.A = CC.A || {};
CC._m = {};

CC.daftar = function (nama, def) { CC.A[nama] = def; };
CC.galat = function (code, message, fields) { var e = new Error(message); e.code = code; if (fields) e.fields = fields; return e; };
CC.tolak = function (message, fields) { return CC.galat('VALIDATION', message, fields); };

CC.KOMPETENSI = ['hiragana', 'katakana', 'kotoba', 'bunpou', 'kanji', 'dokkai', 'choukai', 'situasi'];
CC.LABEL_KOMP = { hiragana: 'Hiragana', katakana: 'Katakana', kotoba: 'Kotoba', bunpou: 'Bunpou', kanji: 'Kanji', dokkai: 'Dokkai', choukai: 'Choukai', situasi: 'Situasi' };
/* v1.3.0: level N0 dihapus — siswa mulai dari N5. Data N0 lama tetap di spreadsheet tetapi tidak dipakai. */
CC.LEVEL = ['N5', 'N4', 'N3'];
CC.lv = function (l) { return CC.LEVEL.indexOf(l) >= 0 ? l : CC.LEVEL[0]; };
CC.TARGET = { JFT: 'JFT-Basic', N5: 'JLPT N5', N4: 'JLPT N4', N3: 'JLPT N3', UMUM: 'Belajar umum' };
CC.LEVEL_TARGET = { JFT: 'N4', N5: 'N5', N4: 'N4', N3: 'N3', UMUM: 'N3' };
CC.BOBOT = {
  JFT: { hiragana: 1, katakana: 1.1, kotoba: 1.2, kanji: 0.8, bunpou: 1, situasi: 1.5, choukai: 1.3, dokkai: 1 },
  N5: { hiragana: 1, katakana: 1, kotoba: 1.3, kanji: 1, bunpou: 1.3, dokkai: 0.9, choukai: 1.2, situasi: 0.3 },
  N4: { hiragana: 0.6, katakana: 0.6, kotoba: 1.3, kanji: 1.1, bunpou: 1.3, dokkai: 1, choukai: 1.2, situasi: 0.4 },
  N3: { hiragana: 0.4, katakana: 0.4, kotoba: 1.2, kanji: 1.2, bunpou: 1.3, dokkai: 1.3, choukai: 1.3, situasi: 0.3 },
  UMUM: { hiragana: 1, katakana: 1, kotoba: 1, kanji: 1, bunpou: 1, dokkai: 1, choukai: 1, situasi: 1 }
};
CC.BAGIAN_PRAKTIK = [
  { id: 'moji_goi', judul: 'Moji-Goi (Kosakata & Kanji)', ket: 'Bacaan kanji, kata majemuk, dan kosakata sesuai konteks.', komp: ['kotoba', 'kanji', 'hiragana', 'katakana'], warna: 'lavender', ikon: 'abc' },
  { id: 'bunpou', judul: 'Bunpou (Tata Bahasa)', ket: 'Partikel, konjugasi kata kerja, dan susunan kalimat.', komp: ['bunpou'], warna: 'peach', ikon: 'sparkle' },
  { id: 'dokkai', judul: 'Dokkai (Membaca)', ket: 'Bacaan pendek, pengumuman, dan pesan sehari-hari.', komp: ['dokkai'], warna: 'blue', ikon: 'dok' },
  { id: 'choukai', judul: 'Choukai (Mendengarkan)', ket: 'Dialog, pengumuman, dan respons cepat.', komp: ['choukai'], warna: 'pink', ikon: 'headphones' },
  { id: 'situasi', judul: 'Situasi Hidup di Jepang', ket: 'Konbini, klinik, stasiun, dan tempat kerja.', komp: ['situasi'], warna: 'mint', ikon: 'toko' }
];

/* ---------- Skema tabel (nama kolom berbahasa Indonesia, kolom pertama = id) */
CC.SKEMA = {
  Pengaturan: ['id', 'nilai', 'keterangan', 'diubah_oleh', 'tgl_ubah'],
  Pengguna: ['id', 'nama', 'email', 'no_wa', 'peran', 'status', 'tgl_daftar', 'hash_sandi', 'salt', 'kontak_wali', 'biaya_bulanan', 'tgl_login', 'catatan', 'email_terverifikasi', 'status_akses', 'akses_manual', 'tgl_placement_terakhir', 'metode_login', 'google_sub'],
  Kurikulum: ['id', 'bahasa', 'level', 'nomor_bab', 'judul_bab', 'subbab', 'urutan', 'acuan_minna', 'target_ujian', 'status_terbit', 'jenis_bab', 'kompetensi_utama', 'deskripsi', 'estimasi_menit', 'jebakan'],
  Konten: ['id', 'id_bab', 'tahap', 'jenis', 'judul', 'tautan', 'isi', 'durasi_menit', 'urutan', 'id_sumber'],
  Kosakata: ['id', 'level', 'id_bab', 'kata', 'baca', 'romaji', 'arti_id', 'jenis_kata', 'tema', 'contoh_kalimat', 'status_validasi', 'id_sumber', 'id_audio'],
  Kanji: ['id', 'level', 'id_bab', 'kanji', 'kunyomi', 'onyomi', 'arti_id', 'contoh_kata', 'status_validasi', 'id_sumber'],
  PolaBunpou: ['id', 'level', 'id_bab', 'pola', 'arti_id', 'penjelasan', 'contoh_kalimat', 'status_validasi', 'id_sumber'],
  Bacaan: ['id', 'level', 'id_bab', 'jenis', 'judul', 'teks', 'terjemahan', 'status_validasi', 'id_sumber', 'gambar'],
  Audio: ['id', 'level', 'id_bab', 'jenis', 'judul', 'tautan_drive', 'transkrip', 'durasi_detik', 'sumber_audio', 'status_validasi', 'id_referensi', 'kecepatan', 'pengisi_suara', 'jenis_suara', 'status_uji_kenaturalan', 'skor_kenaturalan', 'skor_kejelasan', 'skor_kecepatan', 'penguji', 'catatan_uji', 'tgl_uji'],
  BankSoal: ['id', 'tahap', 'level', 'id_bab', 'tag_ujian', 'bagian_ujian', 'tingkat_kesulitan', 'id_referensi', 'id_audio', 'id_bacaan', 'sumber', 'status', 'tipe', 'pertanyaan', 'pilihan', 'kunci_jawaban', 'kompetensi', 'penjelasan', 'dibuat_oleh', 'tgl_dibuat', 'catatan_validasi', 'format', 'gambar'],
  SumberKonten: ['id', 'judul', 'penerbit_atau_penulis', 'jenis', 'status_lisensi', 'boleh_dipakai_untuk', 'catatan'],
  ProfilKemampuan: ['id', 'id_siswa', 'kompetensi', 'skor', 'jumlah_data', 'tingkat', 'beruntun_benar', 'beruntun_salah', 'tgl_update'],
  JalurBelajar: ['id', 'id_siswa', 'target_ujian', 'tgl_ujian', 'level_saat_ini', 'level_awal', 'urutan_unit', 'dilewati', 'target_harian', 'menit_harian', 'jam_belajar', 'soal_terakhir', 'ditimpa_admin', 'tgl_placement', 'tgl_update', 'level_kompetensi', 'riwayat_placement'],
  Progres: ['id', 'id_siswa', 'id_bab', 'nilai_evaluasi', 'status_penguasaan', 'tahap_terakhir', 'tahap_selesai', 'persen', 'nilai_retensi', 'tgl_update'],
  LogKesalahan: ['id', 'id_siswa', 'id_soal', 'kompetensi', 'jumlah_salah', 'interval_ke', 'tgl_ulang_berikutnya', 'status', 'tgl_update', 'jumlah_tidak_tahu', 'jalur'],
  Statistik: ['id', 'id_siswa', 'riwayat', 'menit_harian', 'total_menit', 'total_sesi', 'total_soal', 'total_benar', 'remedial_selesai', 'simulasi', 'streak', 'tgl_aktif_terakhir', 'tgl_update'],
  RiwayatAI: ['id', 'id_siswa', 'ringkasan_kelemahan', 'catatan_penjelasan', 'tgl'],
  AICache: ['id', 'kunci_pertanyaan', 'pertanyaan', 'jawaban_tervalidasi', 'penyedia', 'tervalidasi', 'tgl_dibuat', 'jumlah_pakai', 'level'],
  KuotaAI: ['id', 'id_siswa', 'tanggal', 'jumlah_tanya_ai', 'jumlah_analisis', 'per_penyedia', 'cache_hit'],
  Tagihan: ['id', 'id_siswa', 'jenis', 'periode', 'kode_tagihan', 'nama_tagihan', 'jumlah_asal', 'potongan', 'jumlah', 'alasan_potongan', 'tgl_terbit', 'jatuh_tempo', 'status', 'tgl_lunas', 'diterbitkan_oleh', 'keterangan'],
  Pembayaran: ['id', 'id_tagihan', 'id_siswa', 'tgl_bayar', 'metode', 'no_referensi', 'jumlah', 'tautan_bukti', 'status_verifikasi', 'id_verifikator', 'tgl_verifikasi', 'catatan', 'grup_bayar', 'no_kwitansi', 'id_berkas_kwitansi'],
  PotonganTagihan: ['id', 'id_siswa', 'tipe', 'nilai', 'berlaku', 'mulai', 'sampai', 'alasan', 'aktif', 'dibuat_oleh', 'tgl_dibuat'],
  Notifikasi: ['id', 'id_siswa', 'kanal', 'jenis', 'kunci', 'tujuan', 'subjek', 'pesan', 'waktu_antri', 'waktu_kirim', 'status', 'percobaan', 'galat'],
  Ujian: ['id', 'id_siswa', 'id_bab', 'jenis', 'target', 'tgl_mulai', 'tgl_selesai', 'nilai', 'mode', 'jumlah_soal', 'benar', 'hasil_bagian', 'level_hasil', 'durasi_detik', 'tidak_tahu'],
  Jawaban: ['id', 'id_ujian', 'id_siswa', 'id_soal', 'jawaban_siswa', 'benar', 'waktu_detik', 'mode', 'kompetensi', 'tgl', 'hasil'],
  SoalSiswa: ['id', 'id_siswa', 'id_soal', 'tgl_diberikan', 'asal', 'status'],
  LogAI: ['id', 'waktu', 'penyedia', 'fitur', 'status', 'perkiraan_request', 'id_siswa', 'ms', 'galat'],
  LogAktivitas: ['id', 'waktu', 'id_pengguna', 'aksi', 'id_target', 'detail'],
  /* v1.5.0: Kana Studio — satu baris per siswa × skrip × baris kana / gerbang tes */
  ProgresKana: ['id', 'siswa_id', 'skrip', 'kode_baris', 'skor_terbaik', 'status', 'huruf_lemah_json', 'diperbarui_pada'],
  /* v1.6.0: akses lifetime — 1 kode unik untuk 1 akun (id = kode, mis. NLA-7KQ2-M9XF) */
  KodeAkses: ['id', 'status', 'batch', 'catatan', 'dibuat_oleh', 'dibuat_pada', 'dipakai_oleh', 'dipakai_pada'],
  /* v1.7.0: Flashcards Kana Studio — isi kartu yang diubah admin (id = huruf, mis. あ / ア / きゃ). Baris kosong = isi bawaan. */
  KanaKartu: ['id', 'skrip', 'kata_kunci', 'cerita', 'contoh', 'gambar_depan', 'gambar_belakang', 'diperbarui_oleh', 'diperbarui_pada'],
  /* v1.8.0: halaman promosi (id = nama bagian, isi = JSON) & testimoni (sumber siswa/admin/contoh; tampil publik hanya bila status "tampil" & izin 1) */
  KontenLanding: ['id', 'isi', 'diperbarui_oleh', 'diperbarui_pada'],
  Testimoni: ['id', 'nama', 'peran', 'kota', 'rating', 'isi', 'foto', 'sumber', 'id_siswa', 'izin', 'status', 'urutan', 'dibuat_pada', 'disetujui_oleh', 'disetujui_pada'],
  Pengaturan_AI: ['id', 'penyedia', 'model', 'urutan_prioritas', 'status_aktif', 'pemakaian_hari_ini', 'batas_harian_catatan', 'jenis_api', 'endpoint', 'tanggal_pemakaian', 'total_berhasil', 'total_gagal', 'rata_ms', 'terakhir_error', 'diperbarui']
};
/* Tabel log: hanya ditambah (append), tidak pernah dimuat penuh di jalur respons */
CC.LOG = { Ujian: 1, Jawaban: 1, SoalSiswa: 1, LogAI: 1, LogAktivitas: 1 };

/* ---------- Pengaturan (sheet Pengaturan, kelas C) */
CC.DEFAULT_SET = {
  NAMA_LEMBAGA: 'Nalar Language Academy',
  APP_URL: '',
  AMBANG_LULUS: '80',
  AMBANG_PLACEMENT: '70',
  AMBANG_RETENSI: '60',
  KOMPOSISI_SOAL: '60,25,15',
  NAIK_BENAR: '3',
  TURUN_SALAH: '2',
  NO_ULANG_HARI: '7',
  SRS_INTERVAL: '1,3,7,14',
  TARGET_HARIAN: '2',
  MENIT_HARIAN: '25',
  JAM_BELAJAR: '19:00',
  JUMLAH_SOAL_LATIHAN: '10',
  JUMLAH_SOAL_EVALUASI: '10',
  JUMLAH_SOAL_RETENSI: '5',
  AMBANG_UJIAN: JSON.stringify({
    JFT: { skala: [10, 250], lulus: 200, level: [{ min: 145, label: 'A1' }, { min: 175, label: 'A2.1' }, { min: 200, label: 'A2.2 (A2)' }] },
    N5: { total: 80, grup: { gengo: { maks: 120, min: 38 }, choukai: { maks: 60, min: 19 } } },
    N4: { total: 90, grup: { gengo: { maks: 120, min: 38 }, choukai: { maks: 60, min: 19 } } },
    N3: { total: 95, grup: { gengo: { maks: 60, min: 19 }, dokkai: { maks: 60, min: 19 }, choukai: { maks: 60, min: 19 } } }
  }),
  STRUKTUR_SIMULASI: JSON.stringify({
    JFT: { judul: 'Simulasi JFT-Basic', format: 'JFT', menit: 60, batas_putar: 2, bagian: [
      { id: 'moji_goi', sesi: 1, judul: 'Huruf & Kosakata', judul_jp: '文字と語彙', komp: ['hiragana', 'katakana', 'kotoba', 'kanji'], soal: 13, menit: 15 },
      { id: 'kaiwa', sesi: 2, judul: 'Percakapan & Ungkapan', judul_jp: '会話と表現', komp: ['bunpou', 'situasi'], soal: 13, menit: 15 },
      { id: 'choukai', sesi: 3, judul: 'Pendengaran (Listening)', judul_jp: '聴解', komp: ['choukai'], soal: 12, menit: 15 },
      { id: 'dokkai', sesi: 4, judul: 'Pemahaman Bacaan (Reading)', judul_jp: '読解', komp: ['dokkai'], soal: 12, menit: 15 }] },
    N5: { judul: 'Simulasi JLPT N5', format: 'JLPT', batas_putar: 1, jeda_menit: 10, bagian: [
      { id: 'moji_goi', sesi: 1, judul: 'Kosakata & Kanji', judul_jp: '言語知識（文字・語彙）', komp: ['kotoba', 'kanji'], soal: 15, menit: 20, grup: 'gengo' },
      { id: 'bunpou_dokkai', sesi: 2, judul: 'Tata Bahasa & Membaca', judul_jp: '言語知識（文法）・読解', komp: ['bunpou', 'dokkai'], soal: 12, menit: 40, grup: 'gengo' },
      { id: 'choukai', sesi: 3, judul: 'Mendengarkan (Choukai)', judul_jp: '聴解', komp: ['choukai'], soal: 8, menit: 30, grup: 'choukai' }] },
    N4: { judul: 'Simulasi JLPT N4', format: 'JLPT', batas_putar: 1, jeda_menit: 10, bagian: [
      { id: 'moji_goi', sesi: 1, judul: 'Kosakata & Kanji', judul_jp: '言語知識（文字・語彙）', komp: ['kotoba', 'kanji'], soal: 15, menit: 25, grup: 'gengo' },
      { id: 'bunpou_dokkai', sesi: 2, judul: 'Tata Bahasa & Membaca', judul_jp: '言語知識（文法）・読解', komp: ['bunpou', 'dokkai'], soal: 12, menit: 55, grup: 'gengo' },
      { id: 'choukai', sesi: 3, judul: 'Mendengarkan (Choukai)', judul_jp: '聴解', komp: ['choukai'], soal: 8, menit: 35, grup: 'choukai' }] },
    N3: { judul: 'Simulasi JLPT N3', format: 'JLPT', batas_putar: 1, jeda_menit: 10, bagian: [
      { id: 'moji_goi', sesi: 1, judul: 'Kosakata & Kanji', judul_jp: '言語知識（文字・語彙）', komp: ['kotoba', 'kanji'], soal: 12, menit: 30, grup: 'gengo' },
      { id: 'bunpou', sesi: 2, judul: 'Tata Bahasa', judul_jp: '言語知識（文法）', komp: ['bunpou'], soal: 10, menit: 35, grup: 'gengo' },
      { id: 'dokkai', sesi: 2, judul: 'Membaca', judul_jp: '読解', komp: ['dokkai'], soal: 6, menit: 35, grup: 'dokkai' },
      { id: 'choukai', sesi: 3, judul: 'Mendengarkan (Choukai)', judul_jp: '聴解', komp: ['choukai'], soal: 8, menit: 40, grup: 'choukai' }] }
  }),
  HARGA_BULANAN: '500000',
  TGL_JATUH_TEMPO: '10',
  INFO_REKENING: 'BCA 123-456-7890 a.n. Nalar Language Academy',
  KANAL_NOTIF: 'wa,email',
  NOTIF_AKTIF: '1',
  AI_MODE: 'aktif',
  AI_KUOTA_SISWA: '5',
  AI_KUOTA_ANALISIS: '1',
  AI_KUOTA_GLOBAL: '300',
  AI_GRATIS_SAJA: '1',
  MODE_ANAK: '0',
  MODE_DEMO: 'aktif',
  JEDA_ULANG_PLACEMENT_JAM: '24',
  BERHENTI_TIDAK_TAHU: '3',
  MODE_PENDAFTARAN: 'terbuka',
  BATAS_DAFTAR_HARIAN: '50',
  AMBANG_KENATURALAN: '4',
  BATAS_PUTAR_UJIAN: '1',
  PAKET_SIMULASI: '',
  TTS_SUARA: 'Kore',
  TTS_SUARA_2: 'Charon',
  TTS_MODEL: 'gemini-3.8-flash-tts',
  TTS_BATAS_HARIAN: '10',
  TTS_GAYA: 'Bacakan dengan jelas dan natural dalam bahasa Jepang standar, tempo sedang seperti guru bahasa Jepang.',
  CS_AKTIF: '1',
  CS_WA: '',
  CS_PESAN: 'Halo CS {lembaga}, saya {nama} ({email}). Saya ada kendala di halaman {halaman}: ',
  HARGA_LIFETIME: '75000',
  CARA_BELI: 'Transfer sesuai harga ke rekening di bawah, lalu kirim bukti transfer ke CS lewat WhatsApp. CS mengirim kode akses kamu.',
  PENGINGAT_TAGIHAN: '0',
  JALUR_SEGERA: 'N3,N2'
};
CC.KET_SET = {
  NAMA_LEMBAGA: 'Nama lembaga di aplikasi, pesan, dan kwitansi',
  APP_URL: 'Alamat frontend (GitHub Pages), dipakai di tautan reset sandi & QR kwitansi',
  AMBANG_LULUS: 'Nilai minimal lulus evaluasi bab (%)',
  AMBANG_PLACEMENT: 'Akurasi minimal untuk naik level saat placement test (%)',
  AMBANG_RETENSI: 'Di bawah nilai ini bab dijadwalkan ulang (%)',
  KOMPOSISI_SOAL: 'Komposisi set soal: materi, remedial, review (%)',
  NAIK_BENAR: 'Kesulitan naik setelah N jawaban benar berturut-turut',
  TURUN_SALAH: 'Kesulitan turun setelah N jawaban salah berturut-turut',
  NO_ULANG_HARI: 'Soal yang sama tidak diberikan lagi dalam N hari (kecuali remedial)',
  SRS_INTERVAL: 'Interval spaced repetition (hari)',
  TARGET_HARIAN: 'Target unit per hari bila tidak ada tanggal ujian',
  MENIT_HARIAN: 'Menit belajar harian bawaan',
  JAM_BELAJAR: 'Jam belajar bawaan untuk jadwal harian',
  JUMLAH_SOAL_LATIHAN: 'Jumlah soal per set latihan',
  JUMLAH_SOAL_EVALUASI: 'Jumlah soal evaluasi bab',
  JUMLAH_SOAL_RETENSI: 'Jumlah soal tes retensi',
  AMBANG_UJIAN: 'Ambang lulus JFT/JLPT (JSON) — perkiraan, bukan skor resmi',
  STRUKTUR_SIMULASI: 'Struktur bagian simulasi ujian (JSON)',
  HARGA_BULANAN: 'Biaya bulanan bawaan (Rp)',
  TGL_JATUH_TEMPO: 'Tanggal jatuh tempo tagihan bulanan',
  INFO_REKENING: 'Info rekening tujuan transfer',
  KANAL_NOTIF: 'Kanal pengingat: wa, email, atau wa,email',
  NOTIF_AKTIF: '1 = kirim pengingat otomatis',
  AI_MODE: 'aktif atau tanpa_ai',
  AI_KUOTA_SISWA: 'Pertanyaan baru AI Sensei per siswa per hari',
  AI_KUOTA_ANALISIS: 'Analisis kesalahan AI per siswa per hari',
  AI_KUOTA_GLOBAL: 'Batas panggilan AI seluruh aplikasi per hari',
  AI_GRATIS_SAJA: '1 = hanya model gratis (OpenRouter wajib berakhiran :free)',
  MODE_ANAK: '1 = ada siswa di bawah 18 tahun: Gemini tidak dipakai',
  MODE_DEMO: 'mode_demo — aktif: semua siswa berakses penuh tanpa kode (tahap testing); nonaktif: akses penuh setelah kode akses dimasukkan',
  JEDA_ULANG_PLACEMENT_JAM: 'jeda_ulang_placement_jam — jeda minimal antarpercobaan placement test (jam)',
  BERHENTI_TIDAK_TAHU: 'Placement berhenti naik di satu kompetensi setelah N kali "Saya belum tahu" berturut-turut',
  MODE_PENDAFTARAN: 'terbuka: siswa baru boleh daftar (sandi atau Google); undangan: hanya akun yang dibuat admin',
  BATAS_DAFTAR_HARIAN: 'Batas pendaftaran manual per hari (menghemat kuota email verifikasi)',
  AMBANG_KENATURALAN: 'Nilai kenaturalan minimal (1-5) agar audio boleh terbit',
  BATAS_PUTAR_UJIAN: 'Berapa kali audio boleh diputar pada evaluasi bab dan simulasi ujian',
  PAKET_SIMULASI: 'Paket soal simulasi tetap per target (JSON, dibuat otomatis saat simulasi pertama)',
  TTS_SUARA: 'Suara Gemini TTS utama (kosakata, contoh kalimat, dan tokoh 女 di dialog)',
  TTS_SUARA_2: 'Suara Gemini TTS kedua untuk dialog choukai (tokoh 男 dan pembicara kedua)',
  TTS_MODEL: 'Model Gemini TTS (mis. gemini-3.8-flash-tts)',
  TTS_BATAS_HARIAN: 'Batas permintaan Gemini TTS per hari (paket gratis ±10; 0 = tanpa batas untuk paket berbayar)',
  TTS_GAYA: 'Arahan gaya bicara untuk Gemini TTS',
  TTS_TERPAKAI: 'Pemakaian Gemini TTS hari ini (diisi otomatis)',
  CS_AKTIF: '1 = tampilkan tombol "Ada kendala? Hubungi CS" di pojok kanan bawah',
  CS_WA: 'Nomor WhatsApp CS (mis. 081234567890)',
  CS_PESAN: 'Pesan awal WhatsApp ke CS. Penanda: {lembaga} {nama} {email} {halaman}',
  HARGA_LIFETIME: 'Harga akses lifetime (Rp), tampil di halaman Aktivasi',
  CARA_BELI: 'Cara membeli kode akses, tampil di halaman Aktivasi',
  PENGINGAT_TAGIHAN: '1 = kirim pengingat tagihan bulanan lama (H-3, H-0, terlambat). Akses lifetime: biarkan 0',
  JALUR_SEGERA: 'Tab Latihan yang ditampilkan "Segera hadir" (pisahkan koma, mis. N3,N2). Tulis N2 saja untuk membuka latihan N3, atau - bila semua dibuka'
};
CC.SET_PUBLIK = ['NAMA_LEMBAGA', 'AMBANG_LULUS', 'AI_KUOTA_SISWA', 'AI_MODE', 'INFO_REKENING', 'MENIT_HARIAN', 'MODE_DEMO', 'JEDA_ULANG_PLACEMENT_JAM', 'MODE_PENDAFTARAN', 'BATAS_PUTAR_UJIAN', 'BERHENTI_TIDAK_TAHU', 'CS_AKTIF', 'CS_WA', 'CS_PESAN', 'HARGA_LIFETIME', 'CARA_BELI', 'JALUR_SEGERA'];

CC.set = function (k) {
  if (!CC._m.set) { var m = {}; CC.env.db.all('Pengaturan').forEach(function (r) { m[r.id] = r.nilai; }); CC._m.set = m; }
  var v = CC._m.set[k];
  return (v === undefined || v === null || v === '') ? CC.DEFAULT_SET[k] : v;
};
CC.setNum = function (k) { var n = Number(CC.set(k)); return isNaN(n) ? Number(CC.DEFAULT_SET[k]) || 0 : n; };
CC.setJson = function (k) { var v = CC.set(k); if (v && typeof v === 'object') return v; try { return JSON.parse(v); } catch (e) { return JSON.parse(CC.DEFAULT_SET[k]); } };
CC.setDaftar = function (k) { return String(CC.set(k) || '').split(',').map(function (s) { return s.trim(); }).filter(String); };

/* ---------- Utilitas */
CC.u = {
  pad: function (n, w) { n = String(n); while (n.length < (w || 2)) n = '0' + n; return n; },
  hari: function (d) { d = d || CC.env.now(); return d.getFullYear() + '-' + CC.u.pad(d.getMonth() + 1) + '-' + CC.u.pad(d.getDate()); },
  waktu: function (d) { d = d || CC.env.now(); return CC.u.hari(d) + ' ' + CC.u.pad(d.getHours()) + ':' + CC.u.pad(d.getMinutes()) + ':' + CC.u.pad(d.getSeconds()); },
  tgl: function (s) { var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; },
  tambahHari: function (s, n) { var d = CC.u.tgl(s) || CC.env.now(); d.setDate(d.getDate() + n); return CC.u.hari(d); },
  selisihHari: function (a, b) { var x = CC.u.tgl(a), y = CC.u.tgl(b); if (!x || !y) return 0; return Math.round((y - x) / 864e5); },
  num: function (v, def) { var n = Number(String(v === undefined || v === null ? '' : v).replace(/[^\d.\-]/g, '')); return (v === '' || v === null || v === undefined || isNaN(n)) ? (def === undefined ? 0 : def) : n; },
  json: function (v, def) { if (v && typeof v === 'object') return v; if (v === '' || v === null || v === undefined) return def; try { return JSON.parse(v); } catch (e) { return def; } },
  teks: function (v, max) { return String(v === undefined || v === null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max || 500); },
  email: function (v) { v = String(v || '').trim().toLowerCase(); return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? v : ''; },
  hp: function (v) {
    var s = String(v || '').replace(/[^\d+]/g, '');
    if (s.indexOf('+') === 0) s = s.slice(1);
    if (s.indexOf('0') === 0) s = '62' + s.slice(1);
    else if (s.indexOf('8') === 0) s = '62' + s;
    return /^62\d{8,13}$/.test(s) ? s : '';
  },
  acak: function (arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; },
  hash: function (s) { s = String(s); var h = 5381, h2 = 52711; for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); h = ((h << 5) + h + c) | 0; h2 = ((h2 << 5) + h2 + c * 31) | 0; } return (h >>> 0).toString(36) + (h2 >>> 0).toString(36); },
  rupiah: function (n) { n = Math.round(Number(n) || 0); var s = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return (n < 0 ? '-' : '') + 'Rp ' + s; },
  BULAN: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'],
  bulanLabel: function (p) { var m = String(p || '').match(/^(\d{4})-(\d{2})/); return m ? CC.u.BULAN[+m[2] - 1] + ' ' + m[1] : String(p || ''); },
  tglLabel: function (s) { var d = CC.u.tgl(s); return d ? d.getDate() + ' ' + CC.u.BULAN[d.getMonth()] + ' ' + d.getFullYear() : ''; },
  normal: function (s) { return String(s === undefined || s === null ? '' : s).toLowerCase().replace(/[\s　]+/g, ' ').replace(/[。、.,!?！？「」"'()（）]/g, '').trim(); },
  samaran: function (nama) { return String(nama || '').split(/\s+/).filter(String).map(function (w) { return w.charAt(0).toUpperCase() + '***'; }).join(' '); },
  rata: function (arr) { return arr.length ? arr.reduce(function (a, b) { return a + b; }, 0) / arr.length : 0; },
  bulat: function (n) { return Math.round(Number(n) || 0); }
};
CC.id = function (pre) { var t = CC.env.now().getTime().toString(36).toUpperCase(); return pre + '-' + t.slice(-6) + CC.env.acak(4).toUpperCase(); };

/* ---------- Akses data */
CC.semua = function (t) { return CC.env.db.all(t); };
CC.ambil = function (t, id) { return id ? CC.env.db.get(t, String(id)) : null; };
CC.cari = function (t, fn) { return CC.env.db.all(t).filter(fn); };
CC.lengkapi = function (t, o) { var r = {}; CC.SKEMA[t].forEach(function (k) { r[k] = (o[k] === undefined || o[k] === null) ? '' : o[k]; }); return r; };
CC.tambah = function (t, o) { var r = CC.lengkapi(t, o); if (CC.LOG[t]) CC.env.db.append(t, [r]); else CC.env.db.insert(t, [r]); return r; };
CC.tambahBanyak = function (t, arr) { if (!arr.length) return; var rows = arr.map(function (o) { return CC.lengkapi(t, o); }); if (CC.LOG[t]) CC.env.db.append(t, rows); else CC.env.db.insert(t, rows); };
CC.ubah = function (t, id, patch) { CC.env.db.update(t, String(id), patch); return CC.env.db.get(t, String(id)); };
/* Hapus baris berdasarkan id (v1.4.0). Mesin DB menulis ulang tab sekali saat flush. */
CC.hapusBaris = function (t, ids) { ids = [].concat(ids || []).map(String).filter(Boolean); return ids.length ? CC.env.db.hapus(t, ids) : 0; };
CC.simpanBaris = function (t, id, patch) { var r = CC.ambil(t, id); if (r) return CC.ubah(t, id, patch); patch.id = id; return CC.tambah(t, patch); };
CC.peta = function (arr, key) { var m = {}; arr.forEach(function (r) { m[r[key || 'id']] = r; }); return m; };

/* ---------- Token & tanda tangan HMAC (stateless) */
CC.SESI_HARI = 7;
CC.tanda = function (obj, jenis) { var b = CC.env.b64(JSON.stringify(obj)); return b + '.' + CC.env.hmac(b, jenis); };
CC.bacaTanda = function (t, jenis) {
  var p = String(t || '').split('.');
  if (p.length !== 2 || !CC.env.samaAman(CC.env.hmac(p[0], jenis), p[1])) return null;
  try { return JSON.parse(CC.env.unb64(p[0])); } catch (e) { return null; }
};
CC.buatToken = function (u) { var now = CC.env.now().getTime(); return CC.tanda({ u: u.id, r: u.peran, n: u.nama, i: now, x: now + CC.SESI_HARI * 864e5 }); };
CC.verifikasiToken = function (t, sesi) {
  var p = CC.bacaTanda(t);
  if (!p || !p.x || p.x < CC.env.now().getTime()) return null;
  var rev = CC.env.revokedAt(p.u);
  if (rev && p.i < rev) return null;
  if (sesi && CC.env.now().getTime() - p.i > CC.SESI_HARI * 864e5 / 2) sesi.tokenBaru = CC.buatToken({ id: p.u, peran: p.r, nama: p.n });
  return { id: p.u, peran: p.r, nama: p.n };
};

/* ---------- Pintu masuk logika: RBAC + validasi + lock otomatis untuk aksi tulis */
CC.handle = function (req) {
  CC._m = {};
  var a = CC.A[req.action];
  if (!a) return { ok: false, error: { code: 'NOT_FOUND', message: 'Aksi tidak dikenal: ' + req.action } };
  var ctx = { u: null, sesi: {}, action: req.action };
  try {
    if (!a.publik) {
      var u = CC.verifikasiToken(req.token, ctx.sesi);
      if (!u) return { ok: false, error: { code: 'AUTH_REQUIRED', message: 'Sesi berakhir. Silakan masuk lagi.' } };
      if (a.roles && a.roles.indexOf(u.peran) < 0) return { ok: false, error: { code: 'FORBIDDEN', message: 'Anda tidak memiliki akses ke fitur ini.' } };
      ctx.u = u;
      if (a.belajar && u.peran === 'siswa' && CC.cekAkses) CC.cekAkses(u.id);
    } else if (req.token) ctx.u = CC.verifikasiToken(req.token, null);
    var p = req.payload || {};
    var data = (a.tulis && !a.kunciSendiri) ? CC.env.lock(function () { CC._m = {}; return a.fn(ctx, p); }) : a.fn(ctx, p);
    var res = { ok: true, data: data };
    if (ctx.sesi.tokenBaru) res.tokenBaru = ctx.sesi.tokenBaru;
    return res;
  } catch (e) {
    var code = e.code || 'SERVER';
    if (code === 'SERVER' && CC.env.log) CC.env.log('GALAT ' + req.action + ': ' + (e.stack || e.message));
    return { ok: false, error: { code: code, message: code === 'SERVER' ? 'Terjadi kesalahan server. Coba lagi sebentar. (' + String(e.message).slice(0, 120) + ')' : e.message, fields: e.fields || null } };
  }
};
CC.tulis = function (fn) { return CC.env.lock(function () { CC._m = {}; return fn(); }); };
CC.wajibAdmin = function (ctx) { if (!ctx.u || ctx.u.peran !== 'admin') throw CC.galat('FORBIDDEN', 'Khusus admin.'); };
/* Siswa hanya boleh memakai id dirinya; admin boleh memilih siswa */
CC.siswaId = function (ctx, p) { if (ctx.u.peran === 'admin' && p && p.id_siswa) return String(p.id_siswa); return ctx.u.id; };

CC.publikUser = function (u) {
  if (!u) return null;
  return { id: u.id, nama: u.nama, email: u.email, no_wa: u.no_wa, peran: u.peran, status: u.status, tgl_daftar: u.tgl_daftar, kontak_wali: u.kontak_wali, biaya_bulanan: u.biaya_bulanan,
    google: !!u.google_sub, punya_sandi: !!u.hash_sandi, metode_login: u.metode_login || (u.google_sub ? (u.hash_sandi ? 'keduanya' : 'google') : 'sandi'), lengkapi_profil: u.peran === 'siswa' && !u.no_wa };
};
CC.namaSiswa = function (id) { var u = CC.ambil('Pengguna', id); return u ? u.nama : id; };

/* Catatan aktivitas (append-only): perubahan akses, pengaturan penting, login Google */
CC.catat = function (idPengguna, aksi, idTarget, detail) {
  CC.tambah('LogAktivitas', { id: CC.id('LOG'), waktu: CC.u.waktu(), id_pengguna: idPengguna || '', aksi: aksi, id_target: idTarget || '', detail: typeof detail === 'object' ? JSON.stringify(detail) : String(detail || '') });
};

CC.daftar('sys.ping', { publik: true, fn: function () { return { pong: true, versi: CC.VERSI, waktu: CC.u.waktu() }; } });

/* =====================================================================
 * Logika_Seed — data awal orisinal Nalar Language Academy.
 * Isi materi, contoh kalimat, dan soal ditulis sendiri. Minna no Nihongo
 * dan Soumatome hanya dipakai sebagai PETA URUTAN topik (kolom acuan_minna).
 * Format ruby: 私[わたし] → kanji dengan furigana.
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) ? CC : {};
CC.SEED = {};

/* ---------- Kurikulum: id|level|nomor|judul|acuan|target|status|jenis|kompetensi|deskripsi */
CC.SEED.kurikulum = [
  'N0-01|N0|1|Hiragana dasar (あ–そ)||umum|terbit|inti|hiragana|Mengenal 25 huruf hiragana pertama, cara membaca, dan latihan menulis.',
  'N0-02|N0|2|Hiragana lanjutan, dakuten & yōon||umum|terbit|inti|hiragana|Melengkapi hiragana, tanda dakuten (゛), handakuten (゜), dan bunyi gabungan kecil.',
  'N0-03|N0|3|Katakana untuk kata serapan||umum|terbit|inti|katakana|Seluruh katakana dan cara menulis kata serapan seperti nama negara dan makanan.',
  'N0-04|N0|4|Salam, angka & pelafalan||umum|terbit|inti|kotoba|Salam harian, angka 1–10, panjang-pendek vokal, dan bunyi っ.',
  'N5-01|N5|1|Perkenalan diri: ～は～です|M1-L01|JLPT|terbit|inti|bunpou|Memperkenalkan diri, pekerjaan, dan asal negara.',
  'N5-02|N5|2|Benda di sekitar: これ・それ・あれ|M1-L02|JLPT|terbit|inti|kotoba|Menunjuk benda dan menanyakan pemiliknya.',
  'N5-03|N5|3|Tempat: ここ・そこ・あそこ|M1-L03|JLPT|terbit|inti|kotoba|Menanyakan dan menunjukkan lokasi di gedung atau kota.',
  'N5-04|N5|4|Waktu dan kegiatan harian|M1-L04|JLPT|terbit|inti|bunpou|Menyebut jam, hari, serta bentuk sopan kata kerja ます.',
  'N5-05|N5|5|Pergi dan pulang: へ・で・と|M1-L05|JLPT|terbit|inti|bunpou|Menyatakan tujuan, kendaraan, dan teman bepergian.',
  'N5-06|N5|6|Kegiatan sehari-hari: を・で|M1-L06|JLPT|terbit|inti|bunpou|Objek kegiatan, tempat kegiatan, dan mengajak orang lain.',
  'N5-07|N5|7|Memberi dan menerima|M1-L07|JLPT|draf|inti|kotoba|Ungkapan memberi, menerima, dan alat bantu.',
  'N5-08|N5|8|Kata sifat い dan な|M1-L08|JLPT|draf|inti|kotoba|Mendeskripsikan benda, tempat, dan orang.',
  'N5-09|N5|9|Suka, bisa, dan mengerti: が|M1-L09|JLPT|draf|inti|bunpou|Perasaan, kemampuan, dan alasan dengan から.',
  'N5-10|N5|10|Ada dan berada: あります・います|M1-L10|JLPT|draf|inti|bunpou|Keberadaan benda dan makhluk hidup serta posisi.',
  'N5-11|N5|11|Menghitung benda dan orang|M1-L11|JLPT|draf|inti|kotoba|Kata bantu bilangan dan lama waktu.',
  'N5-12|N5|12|Lampau kata sifat dan perbandingan|M1-L12|JLPT|draf|inti|bunpou|Bentuk lampau kata sifat dan より・ほうが.',
  'N5-13|N5|13|Keinginan: ほしい・～たい|M1-L13|JLPT|draf|inti|bunpou|Menyatakan keinginan dan tujuan pergi.',
  'N5-14|N5|14|Bentuk て dan permintaan|M1-L14|JLPT|draf|inti|bunpou|Membentuk て, meminta tolong, dan kegiatan berlangsung.',
  'N5-15|N5|15|Izin dan larangan|M1-L15|JLPT|draf|inti|bunpou|～てもいいです dan ～てはいけません.',
  'N5-16|N5|16|Merangkai kegiatan: ～て、～て|M1-L16|JLPT|draf|inti|bunpou|Urutan kegiatan dan menggabungkan kata sifat.',
  'N5-17|N5|17|Bentuk ない|M1-L17|JLPT|draf|inti|bunpou|Larangan halus dan keharusan.',
  'N5-18|N5|18|Bentuk kamus dan kemampuan|M1-L18|JLPT|draf|inti|bunpou|～ことができます dan hobi.',
  'N5-19|N5|19|Pengalaman: bentuk た|M1-L19|JLPT|draf|inti|bunpou|～たことがあります dan ～たり～たり.',
  'N5-20|N5|20|Gaya bahasa biasa|M1-L20|JLPT|draf|inti|bunpou|Percakapan santai dengan teman.',
  'N5-21|N5|21|Pendapat: ～と思います|M1-L21|JLPT|draf|inti|bunpou|Menyampaikan pendapat dan kutipan.',
  'N5-22|N5|22|Kalimat penjelas kata benda|M1-L22|JLPT|draf|inti|bunpou|Menerangkan kata benda dengan kalimat.',
  'N5-23|N5|23|Ketika: ～とき|M1-L23|JLPT|draf|inti|bunpou|Waktu kejadian dan petunjuk arah.',
  'N5-24|N5|24|Menerima bantuan: くれます|M1-L24|JLPT|draf|inti|bunpou|Memberi-menerima dengan kata kerja.',
  'N5-25|N5|25|Pengandaian: ～たら|M1-L25|JLPT|draf|inti|bunpou|Syarat dan pengandaian sederhana.',
  'N5-K1|N5|101|Kanji N5 (1): angka dan waktu||JLPT|terbit|pelengkap|kanji|Kanji angka, uang, hari, bulan, dan jam.',
  'N5-K2|N5|102|Kanji N5 (2): orang, alam, dan kegiatan||JLPT|draf|pelengkap|kanji|Kanji orang, alam, dan kata kerja dasar.',
  'N5-CH|N5|103|Choukai N5: dialog pendek||JLPT,JFT|terbit|pelengkap|choukai|Mendengarkan dialog pendek tentang tempat, waktu, dan belanja.',
  'N5-DK|N5|104|Dokkai N5: pesan dan pengumuman||JLPT,JFT|terbit|pelengkap|dokkai|Membaca pesan singkat, memo, dan pengumuman sederhana.',
  'N5-SI|N5|105|Situasi hidup di Jepang 1||JFT|terbit|pelengkap|situasi|Konbini, stasiun, klinik, sampah, dan tempat kerja.',
  'N5-ST|N5|106|Strategi ujian N5 & JFT-Basic||JLPT,JFT|draf|pelengkap|bunpou|Tips mengerjakan tiap bagian ujian dan simulasi.',
  'N4-26|N4|26|Penjelasan: ～んです|M2-L26|JLPT|draf|inti|bunpou|Meminta dan memberi penjelasan.',
  'N4-27|N4|27|Bentuk potensial|M2-L27|JLPT|draf|inti|bunpou|Menyatakan bisa atau tidak bisa.',
  'N4-28|N4|28|～ながら dan ～し|M2-L28|JLPT|draf|inti|bunpou|Dua kegiatan bersamaan dan alasan berderet.',
  'N4-29|N4|29|Keadaan: ～ています・～てしまいます|M2-L29|JLPT|draf|inti|bunpou|Keadaan hasil dan penyesalan.',
  'N4-30|N4|30|～てあります・～ておきます|M2-L30|JLPT|draf|inti|bunpou|Persiapan dan keadaan yang disengaja.',
  'N4-31|N4|31|Bentuk kehendak|M2-L31|JLPT|draf|inti|bunpou|Rencana dan niat.',
  'N4-32|N4|32|Saran dan perkiraan|M2-L32|JLPT|draf|inti|bunpou|～ほうがいい dan ～でしょう.',
  'N4-33|N4|33|Perintah dan larangan|M2-L33|JLPT|draf|inti|bunpou|Bentuk perintah dan arti rambu.',
  'N4-34|N4|34|Sesuai dan sesudah|M2-L34|JLPT|draf|inti|bunpou|～とおりに dan ～あとで.',
  'N4-35|N4|35|Pengandaian ～ば|M2-L35|JLPT|draf|inti|bunpou|Syarat dengan bentuk ば.',
  'N4-36|N4|36|Tujuan: ～ように|M2-L36|JLPT|draf|inti|bunpou|Usaha agar sesuatu terjadi.',
  'N4-37|N4|37|Bentuk pasif|M2-L37|JLPT|draf|inti|bunpou|Kalimat pasif dalam kejadian sehari-hari.',
  'N4-38|N4|38|Nominalisasi: ～の|M2-L38|JLPT|draf|inti|bunpou|Mengubah kalimat menjadi kata benda.',
  'N4-39|N4|39|Sebab: ～て・～ので|M2-L39|JLPT|draf|inti|bunpou|Alasan perasaan dan keadaan.',
  'N4-40|N4|40|～か・～かどうか|M2-L40|JLPT|draf|inti|bunpou|Pertanyaan tidak langsung.',
  'N4-41|N4|41|Memberi-menerima sopan|M2-L41|JLPT|draf|inti|bunpou|いただきます・くださいます・やります.',
  'N4-42|N4|42|Tujuan: ～ために・～のに|M2-L42|JLPT|draf|inti|bunpou|Tujuan dan kegunaan.',
  'N4-43|N4|43|Tampaknya: ～そうです|M2-L43|JLPT|draf|inti|bunpou|Kesan dari penglihatan.',
  'N4-44|N4|44|Terlalu dan mudah: ～すぎます|M2-L44|JLPT|draf|inti|bunpou|～すぎます・～やすい・～にくい.',
  'N4-45|N4|45|Bila terjadi: ～場合は|M2-L45|JLPT|draf|inti|bunpou|Petunjuk keadaan darurat.',
  'N4-46|N4|46|Baru saja: ～ところです|M2-L46|JLPT|draf|inti|bunpou|Tahap kegiatan.',
  'N4-47|N4|47|Kabar dan dugaan|M2-L47|JLPT|draf|inti|bunpou|～そうです (kabar) dan ～ようです.',
  'N4-48|N4|48|Bentuk kausatif|M2-L48|JLPT|draf|inti|bunpou|Menyuruh dan mengizinkan.',
  'N4-49|N4|49|Keigo: sonkeigo|M2-L49|JLPT|draf|inti|bunpou|Bahasa hormat untuk orang lain.',
  'N4-50|N4|50|Keigo: kenjougo|M2-L50|JLPT|draf|inti|bunpou|Bahasa merendah untuk diri sendiri.',
  'N4-K1|N4|151|Kanji N4||JLPT|draf|pelengkap|kanji|Kanji N4 bertahap dengan bacaan dan arti.',
  'N4-BP|N4|152|Bunpou wajib N4||JLPT|draf|pelengkap|bunpou|Ringkasan pola wajib N4.',
  'N4-CH|N4|153|Choukai N4||JLPT,JFT|draf|pelengkap|choukai|Dialog dan pengumuman berformat ujian.',
  'N4-DK|N4|154|Dokkai N4||JLPT,JFT|draf|pelengkap|dokkai|Bacaan pendek dan pengumuman.',
  'N4-SI|N4|155|Situasi hidup di Jepang 2||JFT|draf|pelengkap|situasi|Kerja, kesehatan, tempat tinggal, dan administrasi.',
  'N3-01|N3|1|Ungkapan waktu dan urutan|SM-N3-W1|JLPT|draf|inti|bunpou|Peta mengikuti topik minggu 1 Soumatome N3; isi ditulis sendiri.',
  'N3-02|N3|2|Perbandingan dan tingkat|SM-N3-W2|JLPT|draf|inti|bunpou|Pola perbandingan tingkat menengah.',
  'N3-03|N3|3|Sebab dan akibat|SM-N3-W3|JLPT|draf|inti|bunpou|おかげで・せいで・ため.',
  'N3-04|N3|4|Pengandaian lanjutan|SM-N3-W4|JLPT|draf|inti|bunpou|としたら・なら・ば.',
  'N3-05|N3|5|Perkiraan dan kesan|SM-N3-W5|JLPT|draf|inti|bunpou|らしい・っぽい・みたい.',
  'N3-06|N3|6|Kutipan dan kabar|SM-N3-W6|JLPT|draf|inti|bunpou|という・によると.',
  'N3-07|N3|7|Pasif dan kausatif lanjutan|SM-N3-W7|JLPT|draf|inti|bunpou|Kausatif-pasif.',
  'N3-08|N3|8|Tujuan dan usaha|SM-N3-W8|JLPT|draf|inti|bunpou|ようにする・ことにする.',
  'N3-09|N3|9|Partikel majemuk|SM-N3-W9|JLPT|draf|inti|bunpou|について・に対して・によって.',
  'N3-10|N3|10|Ungkapan perasaan|SM-N3-W10|JLPT|draf|inti|bunpou|てたまらない・てしかたがない.',
  'N3-11|N3|11|Keigo di tempat kerja|SM-N3-W11|JLPT|draf|inti|bunpou|Bahasa sopan di kantor.',
  'N3-12|N3|12|Strategi membaca artikel|SM-N3-W12|JLPT|draf|inti|dokkai|Membaca artikel dan opini.',
  'N3-K1|N3|201|Kanji N3||JLPT|draf|pelengkap|kanji|Kanji N3 bertahap.',
  'N3-PB|N3|202|100 pola kalimat N3||JLPT|draf|pelengkap|bunpou|Daftar pola N3 dengan contoh buatan sendiri.',
  'N3-CH|N3|203|Choukai N3||JLPT|draf|pelengkap|choukai|Dialog dan monolog berformat ujian.',
  'N3-DK|N3|204|Dokkai N3||JLPT|draf|pelengkap|dokkai|Bacaan sedang dan informasi.'
];

/* ---------- Kana: baris romaji (urutan = urutan hiragana & katakana) */
CC.SEED.kanaDasar = 'a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no ha hi fu he ho ma mi mu me mo ya yu yo ra ri ru re ro wa wo n'.split(' ');
CC.SEED.hira = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん';
CC.SEED.kata = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
CC.SEED.dakuten = { hira: 'がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ', kata: 'ガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポ', romaji: 'ga gi gu ge go za ji zu ze zo da ji zu de do ba bi bu be bo pa pi pu pe po'.split(' ') };
CC.SEED.yoon = { hira: ['きゃ', 'きゅ', 'きょ', 'しゃ', 'しゅ', 'しょ', 'ちゃ', 'ちゅ', 'ちょ', 'にゃ', 'ひゃ', 'みゃ', 'りゃ', 'ぎゃ', 'じゃ', 'びゃ'], romaji: ['kya', 'kyu', 'kyo', 'sha', 'shu', 'sho', 'cha', 'chu', 'cho', 'nya', 'hya', 'mya', 'rya', 'gya', 'ja', 'bya'] };

/* ---------- Kosakata: id_bab|kata|baca|romaji|arti|jenis|tema */
CC.SEED.kosakata = [
  'N0-04|おはようございます|おはようございます|ohayou gozaimasu|selamat pagi|lainnya|salam',
  'N0-04|こんにちは|こんにちは|konnichiwa|selamat siang|lainnya|salam',
  'N0-04|こんばんは|こんばんは|konbanwa|selamat malam|lainnya|salam',
  'N0-04|ありがとうございます|ありがとうございます|arigatou gozaimasu|terima kasih|lainnya|salam',
  'N0-04|すみません|すみません|sumimasen|permisi; maaf|lainnya|salam',
  'N0-04|さようなら|さようなら|sayounara|selamat tinggal|lainnya|salam',
  'N0-04|いち|いち|ichi|satu|lainnya|angka', 'N0-04|に|に|ni|dua|lainnya|angka', 'N0-04|さん|さん|san|tiga|lainnya|angka',
  'N0-04|よん|よん|yon|empat|lainnya|angka', 'N0-04|ご|ご|go|lima|lainnya|angka', 'N0-04|ろく|ろく|roku|enam|lainnya|angka',
  'N0-04|なな|なな|nana|tujuh|lainnya|angka', 'N0-04|はち|はち|hachi|delapan|lainnya|angka', 'N0-04|きゅう|きゅう|kyuu|sembilan|lainnya|angka', 'N0-04|じゅう|じゅう|juu|sepuluh|lainnya|angka',
  'N5-01|私|わたし|watashi|saya|benda|orang', 'N5-01|あなた|あなた|anata|Anda|benda|orang', 'N5-01|先生|せんせい|sensei|guru|benda|pekerjaan',
  'N5-01|学生|がくせい|gakusei|pelajar; mahasiswa|benda|pekerjaan', 'N5-01|会社員|かいしゃいん|kaishain|karyawan perusahaan|benda|pekerjaan',
  'N5-01|医者|いしゃ|isha|dokter|benda|pekerjaan', 'N5-01|大学|だいがく|daigaku|universitas|benda|tempat', 'N5-01|名前|なまえ|namae|nama|benda|identitas',
  'N5-01|日本|にほん|nihon|Jepang|benda|negara', 'N5-01|インドネシア|インドネシア|indoneshia|Indonesia|benda|negara', 'N5-01|何歳|なんさい|nansai|umur berapa|lainnya|identitas',
  'N5-02|本|ほん|hon|buku|benda|benda', 'N5-02|辞書|じしょ|jisho|kamus|benda|benda', 'N5-02|雑誌|ざっし|zasshi|majalah|benda|benda', 'N5-02|新聞|しんぶん|shinbun|koran|benda|benda',
  'N5-02|鉛筆|えんぴつ|enpitsu|pensil|benda|benda', 'N5-02|かばん|かばん|kaban|tas|benda|benda', 'N5-02|時計|とけい|tokei|jam (alat)|benda|benda', 'N5-02|傘|かさ|kasa|payung|benda|benda',
  'N5-02|車|くるま|kuruma|mobil|benda|benda', 'N5-02|机|つくえ|tsukue|meja|benda|benda', 'N5-02|いす|いす|isu|kursi|benda|benda', 'N5-02|ノート|ノート|nooto|buku catatan|benda|benda',
  'N5-03|教室|きょうしつ|kyoushitsu|ruang kelas|benda|tempat', 'N5-03|食堂|しょくどう|shokudou|kantin|benda|tempat', 'N5-03|受付|うけつけ|uketsuke|resepsionis|benda|tempat',
  'N5-03|事務所|じむしょ|jimusho|kantor|benda|tempat', 'N5-03|部屋|へや|heya|kamar|benda|tempat', 'N5-03|駅|えき|eki|stasiun|benda|tempat', 'N5-03|銀行|ぎんこう|ginkou|bank|benda|tempat',
  'N5-03|トイレ|トイレ|toire|toilet|benda|tempat', 'N5-03|エレベーター|エレベーター|erebeetaa|lift|benda|tempat', 'N5-03|どこ|どこ|doko|di mana|lainnya|tempat',
  'N5-04|今|いま|ima|sekarang|benda|waktu', 'N5-04|朝|あさ|asa|pagi|benda|waktu', 'N5-04|晩|ばん|ban|malam|benda|waktu', 'N5-04|今日|きょう|kyou|hari ini|benda|waktu',
  'N5-04|明日|あした|ashita|besok|benda|waktu', 'N5-04|昨日|きのう|kinou|kemarin|benda|waktu', 'N5-04|起きます|おきます|okimasu|bangun|kerja|kegiatan', 'N5-04|寝ます|ねます|nemasu|tidur|kerja|kegiatan',
  'N5-04|働きます|はたらきます|hatarakimasu|bekerja|kerja|kegiatan', 'N5-04|休みます|やすみます|yasumimasu|beristirahat; libur|kerja|kegiatan', 'N5-04|勉強します|べんきょうします|benkyou shimasu|belajar|kerja|kegiatan',
  'N5-05|行きます|いきます|ikimasu|pergi|kerja|gerak', 'N5-05|来ます|きます|kimasu|datang|kerja|gerak', 'N5-05|帰ります|かえります|kaerimasu|pulang|kerja|gerak',
  'N5-05|電車|でんしゃ|densha|kereta listrik|benda|transportasi', 'N5-05|バス|バス|basu|bus|benda|transportasi', 'N5-05|飛行機|ひこうき|hikouki|pesawat|benda|transportasi',
  'N5-05|友達|ともだち|tomodachi|teman|benda|orang', 'N5-05|家族|かぞく|kazoku|keluarga|benda|orang', 'N5-05|来週|らいしゅう|raishuu|minggu depan|benda|waktu', 'N5-05|誕生日|たんじょうび|tanjoubi|ulang tahun|benda|waktu',
  'N5-06|食べます|たべます|tabemasu|makan|kerja|kegiatan', 'N5-06|飲みます|のみます|nomimasu|minum|kerja|kegiatan', 'N5-06|見ます|みます|mimasu|melihat; menonton|kerja|kegiatan',
  'N5-06|聞きます|ききます|kikimasu|mendengar; bertanya|kerja|kegiatan', 'N5-06|読みます|よみます|yomimasu|membaca|kerja|kegiatan', 'N5-06|書きます|かきます|kakimasu|menulis|kerja|kegiatan',
  'N5-06|買います|かいます|kaimasu|membeli|kerja|kegiatan', 'N5-06|会います|あいます|aimasu|bertemu|kerja|kegiatan', 'N5-06|水|みず|mizu|air|benda|makanan',
  'N5-06|魚|さかな|sakana|ikan|benda|makanan', 'N5-06|パン|パン|pan|roti|benda|makanan', 'N5-06|映画|えいが|eiga|film|benda|hiburan', 'N5-06|手紙|てがみ|tegami|surat|benda|benda',
  'N5-08|大きい|おおきい|ookii|besar|sifat-i|sifat', 'N5-08|小さい|ちいさい|chiisai|kecil|sifat-i|sifat', 'N5-08|新しい|あたらしい|atarashii|baru|sifat-i|sifat',
  'N5-08|古い|ふるい|furui|lama; tua (benda)|sifat-i|sifat', 'N5-08|高い|たかい|takai|mahal; tinggi|sifat-i|sifat', 'N5-08|安い|やすい|yasui|murah|sifat-i|sifat',
  'N5-08|おいしい|おいしい|oishii|enak|sifat-i|sifat', 'N5-08|きれい|きれい|kirei|cantik; bersih|sifat-na|sifat', 'N5-08|静か|しずか|shizuka|tenang; sepi|sifat-na|sifat',
  'N5-08|元気|げんき|genki|sehat; bersemangat|sifat-na|sifat', 'N5-08|有名|ゆうめい|yuumei|terkenal|sifat-na|sifat',
  'N5-SI|レジ|レジ|reji|kasir|benda|konbini', 'N5-SI|袋|ふくろ|fukuro|kantong|benda|konbini', 'N5-SI|病院|びょういん|byouin|rumah sakit|benda|kesehatan',
  'N5-SI|薬|くすり|kusuri|obat|benda|kesehatan', 'N5-SI|切符|きっぷ|kippu|tiket|benda|transportasi', 'N5-SI|出口|でぐち|deguchi|pintu keluar|benda|tanda',
  'N5-SI|入口|いりぐち|iriguchi|pintu masuk|benda|tanda', 'N5-SI|仕事|しごと|shigoto|pekerjaan|benda|kerja', 'N5-SI|ゴミ|ゴミ|gomi|sampah|benda|tempat tinggal'
];

/* ---------- Kanji: id_bab|kanji|kunyomi|onyomi|arti|contoh */
CC.SEED.kanji = [
  'N5-K1|一|ひと(つ)|イチ|satu|一つ(ひとつ)', 'N5-K1|二|ふた(つ)|ニ|dua|二人(ふたり)', 'N5-K1|三|みっ(つ)|サン|tiga|三月(さんがつ)', 'N5-K1|四|よ・よっ(つ)|シ|empat|四時(よじ)',
  'N5-K1|五|いつ(つ)|ゴ|lima|五分(ごふん)', 'N5-K1|六|むっ(つ)|ロク|enam|六時(ろくじ)', 'N5-K1|七|なな(つ)|シチ|tujuh|七月(しちがつ)', 'N5-K1|八|やっ(つ)|ハチ|delapan|八百(はっぴゃく)',
  'N5-K1|九|ここの(つ)|キュウ・ク|sembilan|九時(くじ)', 'N5-K1|十|とお|ジュウ|sepuluh|十日(とおか)', 'N5-K1|百|-|ヒャク|seratus|三百(さんびゃく)', 'N5-K1|千|ち|セン|seribu|千円(せんえん)',
  'N5-K1|万|-|マン|sepuluh ribu|一万円(いちまんえん)', 'N5-K1|円|まる(い)|エン|yen; bulat|百円(ひゃくえん)', 'N5-K1|日|ひ・か|ニチ・ジツ|hari; matahari|日曜日(にちようび)',
  'N5-K1|月|つき|ゲツ・ガツ|bulan|一月(いちがつ)', 'N5-K1|年|とし|ネン|tahun|毎年(まいとし)', 'N5-K1|時|とき|ジ|waktu; jam|時間(じかん)', 'N5-K1|分|わ(かる)|フン・ブン|menit; bagian|五分(ごふん)',
  'N5-K1|半|なか(ば)|ハン|setengah|三時半(さんじはん)', 'N5-K1|今|いま|コン|sekarang|今月(こんげつ)',
  'N5-K2|人|ひと|ジン・ニン|orang|日本人(にほんじん)', 'N5-K2|子|こ|シ|anak|子ども(こども)', 'N5-K2|女|おんな|ジョ|perempuan|女の人(おんなのひと)', 'N5-K2|男|おとこ|ダン・ナン|laki-laki|男の子(おとこのこ)',
  'N5-K2|学|まな(ぶ)|ガク|belajar|学生(がくせい)', 'N5-K2|生|い(きる)・う(まれる)|セイ・ショウ|hidup; lahir|先生(せんせい)', 'N5-K2|先|さき|セン|sebelumnya|先週(せんしゅう)',
  'N5-K2|名|な|メイ|nama|名前(なまえ)', 'N5-K2|山|やま|サン|gunung|山(やま)', 'N5-K2|川|かわ|セン|sungai|川(かわ)', 'N5-K2|木|き|モク|pohon|木曜日(もくようび)',
  'N5-K2|水|みず|スイ|air|水曜日(すいようび)', 'N5-K2|火|ひ|カ|api|火曜日(かようび)', 'N5-K2|金|かね|キン|uang; emas|金曜日(きんようび)', 'N5-K2|土|つち|ド|tanah|土曜日(どようび)',
  'N5-K2|本|もと|ホン|buku; asal|日本(にほん)', 'N5-K2|見|み(る)|ケン|melihat|見ます(みます)', 'N5-K2|行|い(く)|コウ|pergi|行きます(いきます)', 'N5-K2|来|く(る)|ライ|datang|来週(らいしゅう)',
  'N5-K2|食|た(べる)|ショク|makan|食べます(たべます)', 'N5-K2|飲|の(む)|イン|minum|飲みます(のみます)', 'N5-K2|休|やす(む)|キュウ|istirahat|休みます(やすみます)',
  'N5-K2|上|うえ|ジョウ|atas|上(うえ)', 'N5-K2|下|した|カ・ゲ|bawah|下(した)', 'N5-K2|中|なか|チュウ|tengah; dalam|中(なか)', 'N5-K2|大|おお(きい)|ダイ|besar|大学(だいがく)', 'N5-K2|小|ちい(さい)|ショウ|kecil|小さい(ちいさい)'
];

/* ---------- Pola bunpou: id_bab|pola|arti|penjelasan|contoh (jp=id) */
CC.SEED.bunpou = [
  'N5-01|N1 は N2 です|N1 adalah N2|Partikel は (dibaca "wa") menandai topik kalimat. です membuat kalimat menjadi sopan.|私[わたし]は学生[がくせい]です。=Saya adalah pelajar.',
  'N5-01|N1 は N2 じゃありません|N1 bukan N2|Bentuk negatif sopan dari です. Dalam tulisan resmi dipakai ではありません.|私[わたし]は先生[せんせい]じゃありません。=Saya bukan guru.',
  'N5-01|N1 は N2 ですか|Apakah N1 itu N2?|Tambahkan か di akhir kalimat untuk bertanya. Jawab dengan はい atau いいえ.|あなたは学生[がくせい]ですか。=Apakah Anda pelajar?',
  'N5-01|N1 の N2|N2 milik/dari N1|の menghubungkan dua kata benda: kepemilikan, asal, atau tempat bernaung.|ナラル学校[がっこう]の学生[がくせい]です。=Saya pelajar Sekolah Nalar.',
  'N5-02|これ・それ・あれ|ini, itu, itu (jauh)|これ dekat pembicara, それ dekat lawan bicara, あれ jauh dari keduanya. Berdiri sendiri sebagai kata benda.|これは辞書[じしょ]です。=Ini kamus.',
  'N5-02|この・その・あの N|N ini / N itu|Selalu diikuti kata benda.|この傘[かさ]は私[わたし]のです。=Payung ini milik saya.',
  'N5-03|ここ・そこ・あそこ|di sini, di situ, di sana|Kata penunjuk tempat. Untuk bertanya pakai どこ.|トイレはあそこです。=Toiletnya di sana.',
  'N5-03|N は どこですか|Di mana N?|Pola untuk menanyakan lokasi. Versi lebih sopan: どちらですか.|駅[えき]はどこですか。=Stasiunnya di mana?',
  'N5-04|～時～分|pukul ... lewat ... menit|時 untuk jam, 分 untuk menit, 半 berarti setengah (30 menit).|今[いま]、九時半[くじはん]です。=Sekarang pukul setengah sepuluh.',
  'N5-04|V ます・ません・ました・ませんでした|bentuk sopan kata kerja|ます (kebiasaan/akan), ません (tidak), ました (sudah), ませんでした (tidak ... di masa lalu).|昨日[きのう]、勉強[べんきょう]しませんでした。=Kemarin saya tidak belajar.',
  'N5-04|(waktu) に V|pada waktu tertentu|に dipakai untuk waktu yang memakai angka (jam, tanggal). Kata seperti 今日 atau 明日 tidak memakai に.|六時[ろくじ]に起[お]きます。=Saya bangun pukul enam.',
  'N5-05|(tempat) へ 行きます|pergi ke tempat|へ (dibaca "e") menunjukkan arah tujuan gerak.|来週[らいしゅう]、日本[にほん]へ行[い]きます。=Minggu depan saya pergi ke Jepang.',
  'N5-05|(kendaraan) で 行きます|pergi dengan kendaraan|で menunjukkan alat atau cara. Berjalan kaki: 歩[ある]いて.|電車[でんしゃ]で会社[かいしゃ]へ行[い]きます。=Saya ke kantor naik kereta.',
  'N5-05|(orang) と V|melakukan V bersama orang|と berarti "bersama". Sendirian: 一人[ひとり]で.|友達[ともだち]と映画[えいが]を見[み]ます。=Saya menonton film bersama teman.',
  'N5-06|N を V|objek langsung|を (dibaca "o") menandai objek yang dikenai kegiatan.|パンを食[た]べます。=Saya makan roti.',
  'N5-06|(tempat) で V|melakukan V di suatu tempat|で menunjukkan tempat kegiatan terjadi (berbeda dengan に untuk keberadaan).|食堂[しょくどう]でご飯[はん]を食[た]べます。=Saya makan di kantin.',
  'N5-06|V ませんか・V ましょう|mengajak|ませんか mengajak dengan halus; ましょう berarti "mari".|一緒[いっしょ]に行[い]きませんか。=Maukah pergi bersama?',
  'N5-08|kata sifat い dan な|menerangkan kata benda|Kata sifat い berakhiran い (大きい). Kata sifat な memakai な sebelum kata benda (きれいな花).|静[しず]かな部屋[へや]です。=Kamar yang tenang.',
  'N5-09|N が 好きです・分かります|suka / mengerti N|Objek perasaan, kemampuan, dan pemahaman ditandai が, bukan を.|私[わたし]は猫[ねこ]が好[す]きです。=Saya suka kucing.',
  'N5-10|N が あります・います|ada N|あります untuk benda mati dan tumbuhan, います untuk manusia dan hewan.|机[つくえ]の上[うえ]に本[ほん]があります。=Ada buku di atas meja.',
  'N5-13|V たいです|ingin V|Ganti ます dengan たい. Dipakai untuk keinginan diri sendiri.|日本[にほん]へ行[い]きたいです。=Saya ingin pergi ke Jepang.',
  'N5-14|V て ください|tolong V|Bentuk て + ください untuk meminta dengan sopan.|ここに名前[なまえ]を書[か]いてください。=Tolong tulis nama di sini.',
  'N5-14|V て います|sedang V|Menyatakan kegiatan yang sedang berlangsung.|今[いま]、雨[あめ]が降[ふ]っています。=Sekarang sedang hujan.',
  'N5-15|V ても いいです|boleh V|Meminta atau memberi izin.|写真[しゃしん]を撮[と]ってもいいですか。=Bolehkah saya memotret?',
  'N5-15|V ては いけません|tidak boleh V|Larangan yang tegas, sering di aturan dan rambu.|ここでたばこを吸[す]ってはいけません。=Dilarang merokok di sini.'
];

/* ---------- Bacaan (dokkai): id|level|id_bab|jenis|judul|teks|terjemahan */
CC.SEED.bacaan = [
  'BC-01|N5|N5-DK|pesan|Memo dari Rina|田中[たなか]さんへ　あしたの パーティーは 六時[ろくじ]から です。わたしの へやで します。のみものを かって きて ください。　リナ|Untuk Tanaka: Pesta besok mulai pukul enam di kamar saya. Tolong belikan minuman. — Rina',
  'BC-02|N5|N5-DK|pengumuman|Pengumuman perpustakaan|としょかんの おしらせ　としょかんは 月曜日[げつようび]が やすみです。火曜日[かようび]から 日曜日[にちようび]まで、九時[くじ]から 五時[ごじ]まで あいて います。|Perpustakaan libur setiap Senin. Buka Selasa sampai Minggu pukul 09.00–17.00.',
  'BC-03|N5|N5-DK|tanda|Tanda di taman|こうえんの きまり　ここで ボールを つかわないで ください。ごみは もって かえって ください。|Aturan taman: jangan bermain bola di sini. Bawa pulang sampah Anda.',
  'BC-04|N4|N4-DK|pengumuman|Lowongan kerja paruh waktu|アルバイト募集[ぼしゅう]　コンビニで 働[はたら]く 人[ひと]を 探[さが]しています。週[しゅう]に 三日[みっか]以上[いじょう]、夜[よる]十時[じゅうじ]まで 働[はたら]ける 人[ひと]。日本語[にほんご]で 簡単[かんたん]な 会話[かいわ]が できる 人[ひと]。|Dicari pekerja paruh waktu di konbini: minimal 3 hari seminggu, bisa bekerja sampai pukul 22.00, bisa bercakap sederhana dalam bahasa Jepang.'
];

/* ---------- Audio (choukai): id|level|id_bab|jenis|judul|transkrip|durasi */
CC.SEED.audio = [
  'AU-01|N5|N5-CH|dialog|Menanyakan stasiun|女[おんな]：すみません、駅[えき]は どこですか。　男[おとこ]：駅[えき]ですか。あの 銀行[ぎんこう]の 右[みぎ]です。　女[おんな]：ありがとうございます。|18',
  'AU-02|N5|N5-CH|dialog|Jam bangun|男[おとこ]：毎朝[まいあさ] 何時[なんじ]に 起[お]きますか。　女[おんな]：いつも 六時[ろくじ]に 起[お]きます。でも、日曜日[にちようび]は 八時[はちじ]です。|16',
  'AU-03|N5|N5-CH|dialog|Di toko roti|店員[てんいん]：いらっしゃいませ。　客[きゃく]：この パンを 二[ふた]つ ください。　店員[てんいん]：はい、三百円[さんびゃくえん]です。|14',
  'AU-04|N5|N5-SI|pengumuman|Pengumuman stasiun|まもなく、二番線[にばんせん]に 電車[でんしゃ]が まいります。あぶないですから、黄色[きいろ]い 線[せん]の 内側[うちがわ]まで お下[さ]がりください。|15',
  'AU-05|N4|N4-CH|dialog|Jadwal rapat|男[おとこ]：あしたの 会議[かいぎ]、何時[なんじ]からでしたっけ。　女[おんな]：十時[じゅうじ]からです。でも、準備[じゅんび]が あるので 九時半[くじはん]に 来[き]て ください。|17'
];

/* ---------- Soal tulisan tangan: id|level|id_bab|kompetensi|tingkat|pertanyaan|A;B;C;D|kunci(0-3)|penjelasan|id_ref */
CC.SEED.soal = [
  'BP-001|N5|N5-01|bunpou|1|私[わたし]（　）学生[がくせい]です。|は;を;に;で|0|Topik kalimat ditandai は (dibaca wa).|',
  'BP-002|N5|N5-01|bunpou|1|これは 私[わたし]（　）本[ほん]です。|の;が;を;へ|0|の menyatakan kepemilikan: buku milik saya.|',
  'BP-003|N5|N5-01|bunpou|2|A：あなたは 先生[せんせい]ですか。B：いいえ、先生[せんせい]（　）。|じゃありません;です;でした;ですか|0|Jawaban いいえ memakai bentuk negatif じゃありません.|',
  'BP-004|N5|N5-02|bunpou|1|（　）傘[かさ]は だれの ですか。|この;これ;ここ;どこ|0|この selalu diikuti kata benda; これ berdiri sendiri.|',
  'BP-005|N5|N5-02|bunpou|2|A：それは 何[なん]ですか。B：（　）は 辞書[じしょ]です。|これ;あれ;どれ;その|0|Benda dekat lawan bicara disebut それ; pembicara menjawab dengan これ.|',
  'BP-006|N5|N5-03|bunpou|1|トイレは（　）ですか。|どこ;だれ;なん;いつ|0|どこ menanyakan tempat.|',
  'BP-007|N5|N5-03|bunpou|2|A：受付[うけつけ]は どこですか。B：（　）です。|あそこ;あれ;あの;あちらの|0|Penunjuk tempat: ここ・そこ・あそこ.|',
  'BP-008|N5|N5-04|bunpou|1|毎朝[まいあさ] 六時[ろくじ]（　）起[お]きます。|に;で;を;へ|0|Waktu berangka ditandai に.|',
  'BP-009|N5|N5-04|bunpou|2|昨日[きのう]は 勉強[べんきょう]（　）。|しませんでした;しません;します;しましょう|0|Masa lampau negatif: ませんでした.|',
  'BP-010|N5|N5-04|bunpou|2|明日[あした]（　）休[やす]みます。|×（tanpa partikel）;に;を;で|0|明日・今日・昨日 tidak memakai に.|',
  'BP-011|N5|N5-05|bunpou|1|来週[らいしゅう] 日本[にほん]（　）行[い]きます。|へ;を;が;の|0|へ menunjukkan arah tujuan.|',
  'BP-012|N5|N5-05|bunpou|2|バス（　）学校[がっこう]へ 来[き]ました。|で;に;を;と|0|で menunjukkan kendaraan atau cara.|',
  'BP-013|N5|N5-05|bunpou|2|友達[ともだち]（　）映画[えいが]を 見[み]ます。|と;を;へ;に|0|と berarti bersama.|',
  'BP-014|N5|N5-06|bunpou|1|毎日[まいにち] 新聞[しんぶん]（　）読[よ]みます。|を;が;に;へ|0|Objek langsung ditandai を.|',
  'BP-015|N5|N5-06|bunpou|2|図書館[としょかん]（　）本[ほん]を 読[よ]みます。|で;に;へ;を|0|Tempat kegiatan ditandai で.|',
  'BP-016|N5|N5-06|bunpou|3|いっしょに 昼[ひる]ご飯[はん]を 食[た]べ（　）か。|ません;ます;ましょう;ました|0|Mengajak dengan halus: ～ませんか.|',
  'BP-017|N5|N5-08|bunpou|2|ここは（　）部屋[へや]です。|静[しず]かな;静[しず]か;静[しず]かい;静[しず]かの|0|Kata sifat な memakai な sebelum kata benda.|',
  'BP-018|N5|N5-09|bunpou|2|私[わたし]は 猫[ねこ]（　）好[す]きです。|が;を;に;で|0|好き ditandai が.|',
  'BP-019|N5|N5-10|bunpou|2|教室[きょうしつ]に 先生[せんせい]が（　）。|います;あります;です;いきます|0|Manusia dan hewan: います.|',
  'BP-020|N5|N5-10|bunpou|2|机[つくえ]の 上[うえ]に 本[ほん]が（　）。|あります;います;します;きます|0|Benda mati: あります.|',
  'BP-021|N5|N5-13|bunpou|3|日本[にほん]で 働[はたら]き（　）です。|たい;ます;ない;て|0|Ingin = ～たい.|',
  'BP-022|N5|N5-14|bunpou|3|ここに 名前[なまえ]を 書[か]いて（　）。|ください;います;あります;ほしい|0|Meminta tolong: ～てください.|',
  'BP-023|N5|N5-14|bunpou|3|今[いま]、雨[あめ]が 降[ふ]って（　）。|います;あります;ください;みます|0|Sedang berlangsung: ～ています.|',
  'BP-024|N5|N5-15|bunpou|3|ここで 写真[しゃしん]を 撮[と]っても（　）ですか。|いい;いけない;だめ;ない|0|Meminta izin: ～てもいいですか.|',
  'BP-025|N5|N5-15|bunpou|4|美術館[びじゅつかん]の 中[なか]で 食[た]べ物[もの]を 食[た]べては（　）。|いけません;いいです;ください;います|0|Larangan: ～てはいけません.|',
  'N4-001|N4|N4-26|bunpou|4|どうして 遅[おく]れた（　）か。|んです;のです;でした;ます|0|Meminta penjelasan: ～んですか.|',
  'N4-002|N4|N4-27|bunpou|4|私[わたし]は 日本語[にほんご]が 少[すこ]し 話[はな]（　）。|せます;します;されます;させます|0|Bentuk potensial 話す → 話せる.|',
  'N4-003|N4|N4-31|bunpou|4|来年[らいねん]、日本[にほん]で 働[はたら]こう（　）思[おも]っています。|と;を;に;が|0|Niat: ～(よ)うと思っています.|',
  'N4-004|N4|N4-35|bunpou|4|安[やす]（　）、買[か]います。|ければ;いれば;かったら;くて|0|Bentuk ば kata sifat い: 安い → 安ければ.|',
  'N4-005|N4|N4-37|bunpou|5|私[わたし]は 先生[せんせい]に ほめ（　）。|られました;させました;ました;ています|0|Pasif: ほめる → ほめられる.|',
  'N4-006|N4|N4-43|bunpou|4|空[そら]が 暗[くら]いですね。雨[あめ]が 降[ふ]り（　）です。|そう;よう;らしい;みたい|0|Kesan dari penglihatan: ～そうです (bentuk ます tanpa ます).|',
  'N4-007|N4|N4-44|bunpou|4|この 本[ほん]は 字[じ]が 大[おお]きくて 読[よ]み（　）です。|やすい;すぎ;にくい;たい|0|Mudah dibaca: ～やすい.|',
  'N4-008|N4|N4-40|bunpou|5|明日[あした] 雨[あめ]が 降[ふ]る（　）分[わ]かりません。|かどうか;ので;のに;ために|0|Pertanyaan tidak langsung ya/tidak: ～かどうか.|',
  'N3-001|N3|N3-03|bunpou|5|先生[せんせい]の（　）、試験[しけん]に 合格[ごうかく]できました。|おかげで;せいで;ために;ように|0|Akibat baik karena jasa seseorang: おかげで.|',
  'N3-002|N3|N3-03|bunpou|5|雨[あめ]の（　）、試合[しあい]が 中止[ちゅうし]に なった。|せいで;おかげで;ように;くせに|0|Akibat buruk: せいで.|',
  'N3-003|N3|N3-06|bunpou|5|天気[てんき]予報[よほう]（　）、明日[あした]は 雪[ゆき]だそうだ。|によると;について;に対して;として|0|Sumber kabar: ～によると.|',
  'N3-004|N3|N3-09|bunpou|5|日本[にほん]の 文化[ぶんか]（　）レポートを 書[か]いた。|について;によって;にとって;に対して|0|Topik: ～について.|',
  'N3-005|N3|N3-08|bunpou|5|毎日[まいにち] 野菜[やさい]を 食[た]べる（　）している。|ように;ことに;ために;そうに|0|Membiasakan diri: ～ようにする.|',
  'N3-006|N3|N3-02|kotoba|5|この 仕事[しごと]は（　）が 高[たか]い。|責任[せきにん];留守[るす];都合[つごう];機会[きかい]|0|責任が高い/重い = tanggung jawab besar.|',
  'SI-001|N5|N5-SI|situasi|2|コンビニで 店員[てんいん]が「袋[ふくろ]は いりますか」と 言[い]いました。意味[いみ]は？|Apakah perlu kantong?;Apakah mau dipanaskan?;Bayar pakai kartu?;Ada kartu poin?|0|袋 = kantong, いりますか = perlu?|',
  'SI-002|N5|N5-SI|situasi|3|Anda demam dan pergi ke klinik. Kalimat yang tepat untuk dokter adalah …|熱[ねつ]が あります。;お腹[なか]が すきました。;元気[げんき]です。;薬[くすり]を 買[か]いました。|0|熱があります = saya demam.|',
  'SI-003|N5|N5-SI|situasi|1|Papan bertuliskan「出口」artinya …|Pintu keluar;Pintu masuk;Toilet;Tangga darurat|0|出口 (でぐち) = pintu keluar; 入口 = pintu masuk.|',
  'SI-004|N5|N5-SI|situasi|2|Anda terlambat masuk kerja. Ucapan yang tepat kepada atasan adalah …|遅[おく]れて、すみません。;いただきます。;お先[さき]に 失礼[しつれい]します。;いってきます。|0|Meminta maaf karena terlambat: 遅れて、すみません.|',
  'SI-005|N5|N5-SI|situasi|3|「ゴミは 月曜日[げつようび]と 木曜日[もくようび]に 出[だ]して ください。」Kapan sampah dibuang?|Senin dan Kamis;Selasa dan Jumat;Setiap hari;Sabtu dan Minggu|0|月曜日 = Senin, 木曜日 = Kamis.|',
  'SI-006|N5|N5-SI|situasi|2|Di loket stasiun Anda berkata「大阪[おおさか]までの 切符[きっぷ]を ください」. Maksudnya …|Minta tiket ke Osaka;Bertanya jalan ke Osaka;Minta peta Osaka;Membatalkan tiket|0|切符 = tiket, ～まで = sampai.|',
  'SI-007|N5|N5-SI|situasi|3|Tanda「立入禁止」artinya …|Dilarang masuk;Dilarang merokok;Dilarang parkir;Hati-hati licin|0|立入禁止 (たちいりきんし) = dilarang masuk.|',
  'SI-008|N5|N5-SI|situasi|2|Rekan kerja pulang lebih dulu dan berkata「お先[さき]に 失礼[しつれい]します」. Jawaban yang tepat …|お疲[つか]れさまでした。;いただきます。;はじめまして。;いらっしゃいませ。|0|Balasan umum untuk rekan yang pulang: お疲れさまでした.|'
];

/* Soal dokkai & choukai: id|level|id_bab|kompetensi|tingkat|ref|pertanyaan|A;B;C;D|kunci|penjelasan */
CC.SEED.soalRef = [
  'DK-001|N5|N5-DK|dokkai|3|BC-01|パーティーは 何時[なんじ]からですか。|6:00;5:00;7:00;8:00|0|Memo menulis 六時から.',
  'DK-002|N5|N5-DK|dokkai|3|BC-01|田中[たなか]さんは 何[なに]を 買[か]いますか。|Minuman;Makanan;Kue;Bunga|0|のみものを かって きて ください = tolong belikan minuman.',
  'DK-003|N5|N5-DK|dokkai|3|BC-02|としょかんが やすみの 日[ひ]は いつですか。|Senin;Selasa;Sabtu;Minggu|0|月曜日が やすみです.',
  'DK-004|N5|N5-DK|dokkai|2|BC-03|こうえんで してはいけない ことは 何[なん]ですか。|Bermain bola;Makan bekal;Berjalan-jalan;Mengambil foto|0|ボールを つかわないで ください.',
  'DK-005|N4|N4-DK|dokkai|4|BC-04|この アルバイトに 必要[ひつよう]な ことは 何[なん]ですか。|Bisa bekerja sampai pukul 22.00;Punya SIM;Bisa bahasa Inggris;Bekerja setiap hari|0|夜十時まで 働ける 人.',
  'CH-001|N5|N5-CH|choukai|3|AU-01|駅[えき]は どこですか。|銀行[ぎんこう]の 右[みぎ];銀行[ぎんこう]の 左[ひだり];銀行[ぎんこう]の 前[まえ];銀行[ぎんこう]の 後[うし]ろ|0|あの 銀行の 右です.',
  'CH-002|N5|N5-CH|choukai|3|AU-02|女[おんな]の 人[ひと]は 日曜日[にちようび] 何時[なんじ]に 起[お]きますか。|8時[はちじ];6時[ろくじ];7時[しちじ];9時[くじ]|0|日曜日は 八時です.',
  'CH-003|N5|N5-CH|choukai|3|AU-03|客[きゃく]は パンを いくつ 買[か]いますか。|二[ふた]つ;一[ひと]つ;三[みっ]つ;四[よっ]つ|0|この パンを 二つ ください.',
  'CH-004|N5|N5-SI|choukai|3|AU-04|電車[でんしゃ]は 何番線[なんばんせん]に 来[き]ますか。|2番線[にばんせん];1番線[いちばんせん];3番線[さんばんせん];4番線[よんばんせん]|0|二番線に 電車が まいります.',
  'CH-005|N4|N4-CH|choukai|4|AU-05|男[おとこ]の 人[ひと]は 何時[なんじ]に 来[き]なければ なりませんか。|9:30;10:00;9:00;10:30|0|準備があるので 九時半に 来て ください.'
];

CC.SEED.sumber = [
  'SK-01|Minna no Nihongo Shokyuu I & II|3A Corporation|buku komersial|berhak cipta penerbit|peta kurikulum|PDF tidak diunggah. Hanya nomor pelajaran sebagai acuan urutan (kolom acuan_minna).',
  'SK-02|Soumatome N3 (Bunpou, Kotoba, Kanji)|Ask Publishing|buku komersial|berhak cipta penerbit|peta kurikulum|Hanya urutan topik mingguan untuk N3.',
  'SK-03|Materi & soal Nalar|Nalar Language Academy|materi internal|milik sendiri|isi|Seluruh penjelasan, contoh kalimat, dan soal ditulis sendiri.',
  'SK-04|Suara text-to-speech perangkat siswa|Browser/perangkat siswa|audio|tidak didistribusikan|rujukan|Dipakai sementara bila rekaman sendiri belum diunggah.'
];

/* ---------- Pembentuk baris tabel awal */
CC.buatSeed = function () {
  var S = CC.SEED, hasil = {}, now = '2026-12-01 08:00:00';
  var levelBab = {};
  hasil.Kurikulum = S.kurikulum.map(function (s, i) {
    var f = s.split('|'); levelBab[f[0]] = f[1];
    return CC.lengkapi('Kurikulum', { id: f[0], bahasa: 'jepang', level: f[1], nomor_bab: f[2], judul_bab: f[3], subbab: '', urutan: f[2], acuan_minna: f[4], target_ujian: f[5], status_terbit: f[6], jenis_bab: f[7], kompetensi_utama: f[8], deskripsi: f[9], estimasi_menit: f[7] === 'pelengkap' ? 30 : 45 });
  });
  hasil.Kosakata = S.kosakata.map(function (s, i) {
    var f = s.split('|');
    return CC.lengkapi('Kosakata', { id: 'KS-' + CC.u.pad(i + 1, 4), level: levelBab[f[0]] || 'N5', id_bab: f[0], kata: f[1], baca: f[2], romaji: f[3], arti_id: f[4], jenis_kata: f[5], tema: f[6], contoh_kalimat: '', status_validasi: 'terbit', id_sumber: 'SK-03' });
  });
  hasil.Kanji = S.kanji.map(function (s, i) {
    var f = s.split('|');
    return CC.lengkapi('Kanji', { id: 'KJ-' + CC.u.pad(i + 1, 4), level: 'N5', id_bab: f[0], kanji: f[1], kunyomi: f[2], onyomi: f[3], arti_id: f[4], contoh_kata: f[5], status_validasi: 'terbit', id_sumber: 'SK-03' });
  });
  hasil.PolaBunpou = S.bunpou.map(function (s, i) {
    var f = s.split('|');
    return CC.lengkapi('PolaBunpou', { id: 'PB-' + CC.u.pad(i + 1, 4), level: levelBab[f[0]] || 'N5', id_bab: f[0], pola: f[1], arti_id: f[2], penjelasan: f[3], contoh_kalimat: f[4], status_validasi: 'terbit', id_sumber: 'SK-03' });
  });
  hasil.Bacaan = S.bacaan.map(function (s) { var f = s.split('|'); return CC.lengkapi('Bacaan', { id: f[0], level: f[1], id_bab: f[2], jenis: f[3], judul: f[4], teks: f[5], terjemahan: f[6], status_validasi: 'terbit', id_sumber: 'SK-03' }); });
  hasil.Audio = S.audio.map(function (s) { var f = s.split('|'); return CC.lengkapi('Audio', { id: f[0], level: f[1], id_bab: f[2], jenis: f[3], judul: f[4], tautan_drive: '', transkrip: f[5], durasi_detik: f[6], sumber_audio: 'TTS perangkat (sementara)', status_validasi: 'terbit' }); });
  hasil.SumberKonten = S.sumber.map(function (s) { var f = s.split('|'); return CC.lengkapi('SumberKonten', { id: f[0], judul: f[1], penerbit_atau_penulis: f[2], jenis: f[3], status_lisensi: f[4], boleh_dipakai_untuk: f[5], catatan: f[6] }); });

  /* Konten pengantar untuk bab terbit */
  hasil.Konten = [];
  hasil.Kurikulum.forEach(function (b) {
    if (b.status_terbit !== 'terbit') return;
    hasil.Konten.push(CC.lengkapi('Konten', { id: 'KT-' + b.id + '-V', id_bab: b.id, tahap: 'pengantar', jenis: 'video', judul: 'Video pengantar ' + b.judul_bab, tautan: '', durasi_menit: 8, urutan: 1, id_sumber: 'SK-03' }));
    hasil.Konten.push(CC.lengkapi('Konten', { id: 'KT-' + b.id + '-T', id_bab: b.id, tahap: 'pengantar', jenis: 'teks', judul: 'Tujuan bab', isi: b.deskripsi + ' Ikuti urutan: tes retensi, pengantar, kotoba, bunpou, choukai & dokkai, lalu evaluasi. Bab dianggap tuntas bila nilai evaluasi mencapai ambang kelulusan.', durasi_menit: 2, urutan: 2, id_sumber: 'SK-03' }));
  });

  /* Bank soal */
  var soal = [], n = 0;
  function pilihan(benar, pool, k) {
    var lain = CC.u.acak(pool.filter(function (x) { return x !== benar; })).slice(0, (k || 4) - 1);
    var opsi = CC.u.acak([benar].concat(lain));
    return { pilihan: opsi, kunci: String(opsi.indexOf(benar)) };
  }
  function acakOpsi(opsi, k) { var benar = opsi[k], ac = CC.u.acak(opsi); return { pilihan: ac, kunci: String(ac.indexOf(benar)) }; }
  function tambah(o) {
    n++;
    soal.push(CC.lengkapi('BankSoal', {
      id: o.id || ('Q-' + CC.u.pad(n, 4)), tahap: o.tahap || o.kompetensi, level: o.level, id_bab: o.id_bab || '', tag_ujian: o.tag || 'umum',
      bagian_ujian: o.bagian, tingkat_kesulitan: o.tingkat || 1, id_referensi: o.ref || '', id_audio: o.audio || '', id_bacaan: o.bacaan || '',
      sumber: o.sumber || 'manual', status: o.status || 'terbit', tipe: 'pg', pertanyaan: o.q, pilihan: JSON.stringify(o.pilihan), kunci_jawaban: o.kunci,
      kompetensi: o.kompetensi, penjelasan: o.penjelasan || '', dibuat_oleh: 'seed', tgl_dibuat: now, catatan_validasi: ''
    }));
  }
  /* v1.3.0: soal moji-goi, kanji, situasi, dan dokkai informasi dibuat oleh CC.kontenV13 (Logika_Konten) */
  var v13 = CC.kontenV13();
  S.soal.forEach(function (s) {
    var f = s.split('|'); if (CC.K13.diganti[f[0]]) return;
    var ac = acakOpsi(f[6].split(';'), +f[7]);
    tambah({ id: f[0], level: f[1], id_bab: f[2], kompetensi: f[3], tingkat: +f[4], q: f[5], pilihan: ac.pilihan, kunci: ac.kunci, penjelasan: f[8], ref: f[9], bagian: f[3] === 'kotoba' ? 'moji_goi' : (f[3] === 'situasi' ? 'situasi' : 'bunpou'), tag: f[3] === 'situasi' ? 'JFT' : 'JLPT' });
  });
  S.soalRef.forEach(function (s) {
    var f = s.split('|'), pb = CC.K13.pilihanBaru[f[0]], ac2 = acakOpsi((pb ? pb[1] : f[7]).split(';'), +f[8]);
    tambah({ id: f[0], level: f[1], id_bab: f[2], kompetensi: f[3], tingkat: +f[4], bacaan: f[3] === 'dokkai' ? f[5] : '', audio: f[3] === 'choukai' ? f[5] : '', ref: f[5], q: f[6], pilihan: ac2.pilihan, kunci: ac2.kunci, penjelasan: f[9], bagian: f[3], tag: 'umum' });
  });
  /* contoh soal buatan AI yang menunggu validasi admin */
  tambah({ id: 'AI-0001', level: 'N5', id_bab: 'N5-06', kompetensi: 'bunpou', bagian: 'bunpou', tingkat: 3, sumber: 'AI', status: 'menunggu_validasi', q: '毎晩[まいばん] 日本語[にほんご]の 本[ほん]（　）読[よ]みます。', pilihan: ['を', 'に', 'で', 'へ'], kunci: '0', penjelasan: 'Objek langsung ditandai を.' });
  tambah({ id: 'AI-0002', level: 'N5', id_bab: 'N5-05', kompetensi: 'bunpou', bagian: 'bunpou', tingkat: 2, sumber: 'AI', status: 'menunggu_validasi', q: '母[はは]（　）デパートへ 行[い]きました。', pilihan: ['と', 'を', 'が', 'の'], kunci: '0', penjelasan: 'と = bersama.' });
  tambah({ id: 'AI-0003', level: 'N5', id_bab: 'N5-K1', kompetensi: 'kanji', bagian: 'moji_goi', tingkat: 2, sumber: 'AI', status: 'draf', q: CC.K13.ai3, pilihan: ['せんえん', 'せいえん', 'ちえん', 'せんねん'], kunci: '0', penjelasan: '千円 = せんえん.' });
  soal.forEach(function (q) { if (q.id === 'AI-0003') q.format = 'baca'; });
  hasil.BankSoal = soal.concat(v13.BankSoal);
  hasil.Bacaan = hasil.Bacaan.concat(v13.Bacaan);

  /* v1.3.0: level N0 tidak dipakai lagi — instalasi baru tidak membuat bab, kosakata, maupun soal N0 */
  Object.keys(hasil).forEach(function (t) { if (Array.isArray(hasil[t])) hasil[t] = hasil[t].filter(function (r) { return r.level !== 'N0' && !/^N0-/.test(String(t === 'Kurikulum' ? r.id : (r.id_bab || ''))); }); });
  hasil.Pengaturan = Object.keys(CC.DEFAULT_SET).map(function (k) { return CC.lengkapi('Pengaturan', { id: k, nilai: CC.DEFAULT_SET[k], keterangan: CC.KET_SET[k] || '' }); });
  return hasil;
};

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

/* =====================================================================
 * Logika_Belajar — kurikulum, placement test, jalur belajar per siswa,
 * pemilihan soal personal (60/25/15, kesulitan adaptif, anti-ulang),
 * koreksi otomatis, spaced repetition, dan status penguasaan bab.
 * Semua aturan dihitung tanpa AI.
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) ? CC : {};
CC.A = CC.A || {}; CC.daftar = CC.daftar || function (n, d) { CC.A[n] = d; };
CC.TAHAP = [
  { id: 'retensi', label: 'Tes retensi' }, { id: 'pengantar', label: 'Pengantar' }, { id: 'kotoba', label: 'Kotoba' },
  { id: 'bunpou', label: 'Bunpou' }, { id: 'kaiwa', label: 'Kaiwa' }, { id: 'choukai_dokkai', label: 'Choukai & Dokkai' },
  { id: 'evaluasi', label: 'Evaluasi' }, { id: 'remedial', label: 'Remedial' }
];
CC.BLOK_PLACEMENT = {
  N5: { kotoba: 3, bunpou: 3, kanji: 2, dokkai: 1, choukai: 1 },
  N4: { kotoba: 2, bunpou: 4, kanji: 2, dokkai: 1, choukai: 1 },
  N3: { kotoba: 2, bunpou: 5, kanji: 1, dokkai: 1, choukai: 1 }
};
CC.persenTahap = function (th, sudah) { if (sudah) return 100; var ids = CC.TAHAP.map(function (t) { return t.id; }); return Math.min(95, Math.round(th.filter(function (t) { return ids.indexOf(t) >= 0 && t !== 'kaiwa' && t !== 'remedial' && t !== 'pengantar'; }).length / 5 * 100)); };
CC.JENIS_SESI = { latihan: 'Latihan bab', remedial: 'Remedial', review: 'Review berkala', retensi: 'Tes retensi', evaluasi: 'Evaluasi bab', bagian: 'Latihan per bagian', simulasi: 'Simulasi ujian', placement: 'Placement test' };
CC.SESI_DENGAN_KUNCI = { latihan: 1, remedial: 1, review: 1, bagian: 1 };
/* "Saya belum tahu" hanya di placement & latihan (harian, remedial, review, per bagian) — tidak di evaluasi, retensi, simulasi */
CC.SESI_TIDAK_TAHU = { latihan: 1, remedial: 1, review: 1, bagian: 1 };
CC.SESI_UJIAN = { evaluasi: 1, retensi: 1, simulasi: 1 };

/* ---------- Pembaca data (memo per permintaan) */
CC.bab = function () {
  if (!CC._m.bab) {
    var li = { N5: 1, N4: 2, N3: 3 };
    CC._m.bab = CC.semua('Kurikulum').filter(function (b) { return !!li[b.level]; }).sort(function (a, b) { return (li[a.level] - li[b.level]) || (CC.u.num(a.urutan) - CC.u.num(b.urutan)); });
  }
  return CC._m.bab;
};
CC.petaBab = function () { if (!CC._m.petaBab) CC._m.petaBab = CC.peta(CC.bab()); return CC._m.petaBab; };
CC.soalTerbit = function () { if (!CC._m.soal) CC._m.soal = CC.semua('BankSoal').filter(function (q) { return q.status === 'terbit' && CC.LEVEL.indexOf(q.level) >= 0 && CC.soalAudioOk(q); }); return CC._m.soal; };
/* Audio (PRD 5.15): hanya audio bertautan Drive yang lolos uji kenaturalan yang boleh dipakai; tanpa suara browser */
CC.petaAudio = function () { if (!CC._m.audio) CC._m.audio = CC.peta(CC.semua('Audio')); return CC._m.audio; };
CC.audioSiap = function (au) {
  if (!au || !String(au.tautan_drive || '').trim() || au.status_validasi === 'nonaktif' || au.status_uji_kenaturalan === 'ditolak') return false;
  return au.status_uji_kenaturalan === 'lulus' && CC.u.num(au.skor_kenaturalan) >= (CC.setNum('AMBANG_KENATURALAN') || 4);
};
CC.audioSiapId = function (id) { return !!id && CC.audioSiap(CC.petaAudio()[id]); };
/* Audio siap berdasarkan id_referensi (contoh kalimat 'kalimat:<id pola>', kana 'kana:<huruf>') */
CC.petaRefAudio = function () { if (!CC._m.refAudio) { var m = {}; CC.semua('Audio').forEach(function (a) { if (a.id_referensi && a.kecepatan !== 'lambat' && CC.audioSiap(a)) m[a.id_referensi] = a; }); CC._m.refAudio = m; } return CC._m.refAudio; };
CC.soalAudioOk = function (q) { return q.id_audio ? CC.audioSiapId(q.id_audio) : q.kompetensi !== 'choukai'; };
CC.audioKlien = function (au, transkrip) {
  var o = { id: au.id, judul: au.judul, url: CC.urlAudio(au.tautan_drive), durasi: CC.u.num(au.durasi_detik), jenis: au.jenis || '' }, ref = au.id_referensi || au.id;
  var lb = CC.semua('Audio').filter(function (r) { return r.id !== au.id && r.kecepatan === 'lambat' && (r.id_referensi === ref || r.id_referensi === au.id) && CC.audioSiap(r); })[0];
  if (lb) o.url_lambat = CC.urlAudio(lb.tautan_drive);
  if (transkrip) o.transkrip = au.transkrip;
  return o;
};
CC.petaSoal = function () { if (!CC._m.petaSoal) CC._m.petaSoal = CC.peta(CC.semua('BankSoal')); return CC._m.petaSoal; };
CC.levelIdx = function (l) { var i = CC.LEVEL.indexOf(l); return i < 0 ? 0 : i; };

CC.profil = function (uid) {
  var m = {};
  CC.cari('ProfilKemampuan', function (r) { return r.id_siswa === uid; }).forEach(function (r) {
    m[r.kompetensi] = { skor: CC.u.num(r.skor), jumlah: CC.u.num(r.jumlah_data), tingkat: CC.u.num(r.tingkat, 1) || 1, bb: CC.u.num(r.beruntun_benar), bs: CC.u.num(r.beruntun_salah) };
  });
  return m;
};
CC.jalurSiswa = function (uid) {
  var r = CC.ambil('JalurBelajar', uid);
  if (!r) return null;
  var o = {}; Object.keys(r).forEach(function (k) { o[k] = r[k]; });
  o.urutan = CC.u.json(r.urutan_unit, []); o.lewat = CC.u.json(r.dilewati, []); o.terakhir = CC.u.json(r.soal_terakhir, {});
  return o;
};
CC.progresSiswa = function (uid) {
  var m = {};
  CC.cari('Progres', function (r) { return r.id_siswa === uid; }).forEach(function (r) { var o = {}; Object.keys(r).forEach(function (k) { o[k] = r[k]; }); o.tahap = CC.u.json(r.tahap_selesai, []); m[r.id_bab] = o; });
  return m;
};
CC.logSiswa = function (uid) { return CC.cari('LogKesalahan', function (r) { return r.id_siswa === uid; }); };
CC.statSiswa = function (uid) {
  var r = CC.ambil('Statistik', uid) || {};
  return {
    riwayat: CC.u.json(r.riwayat, []), menit: CC.u.json(r.menit_harian, {}), simulasi: CC.u.json(r.simulasi, []),
    total_menit: CC.u.num(r.total_menit), total_sesi: CC.u.num(r.total_sesi), total_soal: CC.u.num(r.total_soal), total_benar: CC.u.num(r.total_benar),
    remedial_selesai: CC.u.num(r.remedial_selesai), streak: CC.u.num(r.streak), aktif: r.tgl_aktif_terakhir || '', ada: !!r.id
  };
};
CC.simpanStat = function (uid, s) {
  var hari = CC.u.hari(), batas = CC.u.tambahHari(hari, -90), menit = {};
  Object.keys(s.menit).forEach(function (k) { if (k >= batas) menit[k] = s.menit[k]; });
  CC.simpanBaris('Statistik', uid, {
    id_siswa: uid, riwayat: JSON.stringify(s.riwayat.slice(-150)), menit_harian: JSON.stringify(menit), simulasi: JSON.stringify(s.simulasi.slice(-10)),
    total_menit: s.total_menit, total_sesi: s.total_sesi, total_soal: s.total_soal, total_benar: s.total_benar, remedial_selesai: s.remedial_selesai,
    streak: s.streak, tgl_aktif_terakhir: s.aktif, tgl_update: CC.u.waktu()
  });
};
CC.catatAktif = function (s, menit) {
  var hari = CC.u.hari();
  if (s.aktif !== hari) { s.streak = (s.aktif && CC.u.selisihHari(s.aktif, hari) === 1) ? s.streak + 1 : 1; s.aktif = hari; }
  if (menit) { s.menit[hari] = (s.menit[hari] || 0) + menit; s.total_menit += menit; }
};

/* ---------- Soal untuk klien (tanpa kunci kecuali latihan) */
CC.urlAudio = function (t) {
  t = String(t || '').trim(); if (!t) return '';
  var m = t.match(/\/d\/([-\w]{6,})/) || t.match(/[?&]id=([-\w]{6,})/) || t.match(/^([-\w]{20,})$/);
  if (/^data:audio\//.test(t)) return t;
  if (/^https?:/.test(t) && !/drive\.google\.com/.test(t)) return t;
  return m ? 'https://drive.google.com/uc?export=download&id=' + m[1] : '';
};
CC.polos = function (s) { return String(s || '').replace(/\[[^\]]*\]/g, ''); };
CC.soalKlien = function (q, kunci) {
  var o = { id: q.id, q: q.pertanyaan, p: CC.u.json(q.pilihan, []), k: q.kompetensi, t: CC.u.num(q.tingkat_kesulitan, 1), b: q.bagian_ujian, tipe: q.tipe || 'pg', lv: q.level };
  /* v1.3.0: petunjuk もんだい berbahasa Jepang + gambar soal */
  if (CC.petunjukSoal) { o.pt = CC.petunjukSoal(q); o.f = o.pt.f; var gs = CC.gambarSoal(q.gambar); if (gs) o.g = gs; }
  if (q.id_bacaan) { var bc = CC.ambil('Bacaan', q.id_bacaan); if (bc) { o.bacaan = { judul: bc.judul, teks: bc.teks }; var gb = CC.gambarSoal && CC.gambarSoal(bc.gambar); if (gb) o.bacaan.g = gb; } }
  if (q.id_audio) { var au = CC.petaAudio()[q.id_audio]; if (au && CC.audioSiap(au)) o.audio = CC.audioKlien(au, kunci); }
  if (kunci) { o.kunci = String(q.kunci_jawaban); o.jelas = q.penjelasan || ''; }
  return o;
};

/* ---------- Jalur belajar */
CC.skorKomp = function (profil, k) { var p = profil[k]; return p && p.jumlah > 0 ? p.skor : 50; };
/* v1.8.6: pelengkap baru disisipkan setelah sekian bab inti, supaya kosakata & polanya sudah dipelajari */
CC.PELENGKAP_SETELAH = { 'N5-K1': 3, 'N5-SI': 3, 'N5-K2': 6, 'N5-K3': 9, 'N5-K4': 12, 'N5-CH': 12, 'N5-DK': 15 };
CC.susunJalur = function (jalur, profil) {
  var target = jalur.target_ujian || 'UMUM', idxT = CC.levelIdx(CC.LEVEL_TARGET[target] || 'N3'), idxA = CC.levelIdx(CC.lv(jalur.level_awal));
  var bobot = CC.BOBOT[target] || CC.BOBOT.UMUM, urutan = [], lewat = (jalur.lewat || []).slice();
  CC.LEVEL.forEach(function (lv, li) {
    if (li > idxT) return;
    var babs = CC.bab().filter(function (b) { return b.level === lv; });
    var inti = babs.filter(function (b) { return b.jenis_bab !== 'pelengkap'; });
    /* v1.8.6: bab Strategi ujian (id berakhiran -ST) selalu paling akhir di levelnya */
    var strategi = babs.filter(function (b) { return b.jenis_bab === 'pelengkap' && /-ST$/.test(b.id); });
    var plk = babs.filter(function (b) { return b.jenis_bab === 'pelengkap' && !/-ST$/.test(b.id); }).sort(function (a, b) {
      var pa = (100 - CC.skorKomp(profil, a.kompetensi_utama)) * (bobot[a.kompetensi_utama] || 1), pb = (100 - CC.skorKomp(profil, b.kompetensi_utama)) * (bobot[b.kompetensi_utama] || 1);
      return pb - pa;
    });
    inti.forEach(function (b, i) {
      urutan.push(b.id); if ((i + 1) % 3 !== 0) return;
      for (var j = 0; j < plk.length; j++) if ((CC.PELENGKAP_SETELAH[plk[j].id] || 0) <= i + 1) { urutan.push(plk.splice(j, 1)[0].id); break; }
    });
    plk.forEach(function (b) { urutan.push(b.id); });
    strategi.forEach(function (b) { urutan.push(b.id); });
    if (li < idxA) babs.forEach(function (b) { if (lewat.indexOf(b.id) < 0 && !CC.babDasar(jalur, b)) lewat.push(b.id); });
  });
  lewat = lewat.filter(function (id) { return !CC.babDasar(jalur, CC.petaBab()[id]); });
  return { urutan: urutan, lewat: lewat };
};
/* Bab "dari dasar": kompetensi yang berhenti di placement ("Saya belum tahu") di bawah level awal tidak dilewati */
CC.babDasar = function (jalur, b) {
  if (!jalur || !b) return false;
  var lk = CC.u.json(jalur.level_kompetensi, {}), l = lk[b.kompetensi_utama];
  return !!l && CC.levelIdx(b.level) >= CC.levelIdx(l) && CC.levelIdx(b.level) < CC.levelIdx(CC.lv(jalur.level_awal));
};
/* Status tiap bab untuk siswa: dikuasai, ulang, dilewati, sekarang, terkunci, segera */
CC.statusJalur = function (uid, jalur, progres) {
  jalur = jalur || CC.jalurSiswa(uid); progres = progres || CC.progresSiswa(uid);
  var pb = CC.petaBab(), urutan = jalur ? jalur.urutan : CC.bab().map(function (b) { return b.id; }), lewat = jalur ? jalur.lewat : [];
  var sekarang = null, hasil = [];
  urutan.forEach(function (id) {
    var b = pb[id]; if (!b) return;
    var pr = progres[id] || null, st;
    if (pr && pr.status_penguasaan === 'sudah') st = 'dikuasai';
    else if (pr && pr.status_penguasaan === 'ulang') st = 'ulang';
    else if (lewat.indexOf(id) >= 0) st = 'dilewati';
    else if (b.status_terbit !== 'terbit') st = 'segera';
    else if (!sekarang) { st = 'sekarang'; sekarang = id; }
    else st = 'terkunci';
    hasil.push({ id: id, st: st, b: b, pr: pr, dasar: CC.babDasar(jalur, b) });
  });
  return { daftar: hasil, sekarang: sekarang };
};
CC.hitungTargetHarian = function (jalur, sisaUnit) {
  if (jalur.tgl_ujian) { var hari = CC.u.selisihHari(CC.u.hari(), jalur.tgl_ujian); if (hari > 0) return Math.max(1, Math.min(5, Math.ceil(sisaUnit / hari))); }
  return CC.setNum('TARGET_HARIAN') || 2;
};
CC.perbaruiJalur = function (uid, patch) {
  var j = CC.jalurSiswa(uid) || { id: uid, id_siswa: uid, target_ujian: 'UMUM', level_awal: '', urutan: [], lewat: [], terakhir: {} };
  Object.keys(patch || {}).forEach(function (k) { j[k] = patch[k]; });
  var profil = CC.profil(uid);
  if (String(j.ditimpa_admin) !== '1') { var s = CC.susunJalur(j, profil); j.urutan = s.urutan; j.lewat = s.lewat; }
  var st = CC.statusJalur(uid, j, CC.progresSiswa(uid));
  var sisa = st.daftar.filter(function (x) { return x.st !== 'dikuasai' && x.st !== 'dilewati'; }).length;
  var cur = st.sekarang ? CC.petaBab()[st.sekarang] : null;
  var baris = {
    id_siswa: uid, target_ujian: j.target_ujian || 'UMUM', tgl_ujian: j.tgl_ujian || '', level_saat_ini: cur ? cur.level : CC.lv(j.level_awal), level_awal: j.level_awal || '',
    urutan_unit: JSON.stringify(j.urutan), dilewati: JSON.stringify(j.lewat), target_harian: CC.hitungTargetHarian(j, sisa), menit_harian: j.menit_harian || CC.set('MENIT_HARIAN'),
    jam_belajar: j.jam_belajar || CC.set('JAM_BELAJAR'), soal_terakhir: JSON.stringify(j.terakhir || {}), ditimpa_admin: j.ditimpa_admin || '0', tgl_placement: j.tgl_placement || '', tgl_update: CC.u.waktu(),
    level_kompetensi: j.level_kompetensi || '', riwayat_placement: j.riwayat_placement || ''
  };
  CC.simpanBaris('JalurBelajar', uid, baris);
  return CC.jalurSiswa(uid);
};

CC.daftar('siswa.onboarding', { roles: ['siswa', 'admin'], tulis: true, fn: function (ctx, p) {
  var t = String(p.target || '').toUpperCase(); if (!CC.TARGET[t]) throw CC.tolak('Pilih target belajar.', { target: 'Wajib dipilih' });
  var tgl = p.tanpa_tgl ? '' : CC.u.teks(p.tgl_ujian, 10);
  if (tgl && (!CC.u.tgl(tgl) || tgl <= CC.u.hari())) throw CC.tolak('Tanggal ujian harus setelah hari ini.', { tgl_ujian: 'Tanggal tidak valid' });
  if (ctx.u.id !== 'darurat') {
    var pg = CC.ambil('Pengguna', ctx.u.id);
    if (pg && String(p.no_wa || '').trim()) {                  /* v1.6.0: WhatsApp opsional, bisa diisi nanti di Profil */
      var wa = CC.u.hp(p.no_wa); if (!wa) throw CC.tolak('Nomor WhatsApp tidak valid. Kosongkan bila ingin diisi nanti di Profil.', { no_wa: 'Nomor tidak valid (contoh 0812xxxx)' });
      CC.ubah('Pengguna', pg.id, { no_wa: wa });
    }
  }
  var patch = { target_ujian: t, tgl_ujian: tgl };
  if (p.menit_harian) patch.menit_harian = Math.max(10, Math.min(240, CC.u.num(p.menit_harian, 25)));
  if (p.jam_belajar && /^\d{2}:\d{2}$/.test(p.jam_belajar)) patch.jam_belajar = p.jam_belajar;
  var j = CC.perbaruiJalur(ctx.u.id, patch);
  return { target: j.target_ujian, tgl_ujian: j.tgl_ujian, target_harian: CC.u.num(j.target_harian), placement: !!j.tgl_placement };
} });

/* Placement test (adaptif per level, tanpa AI). v1.1: "Saya belum tahu" dicatat terpisah (0 poin, tanpa
 * pengurangan), N kali berturut-turut di satu kompetensi menghentikan kenaikan kompetensi itu, ulang placement
 * dengan jeda (JEDA_ULANG_PLACEMENT_JAM) memakai soal berbeda sejauh stok cukup. */
CC.KOMP_INTI_PLACEMENT = ['hiragana', 'katakana', 'kotoba', 'bunpou'];
CC.blokPlacement = function (lv, opsi) {
  opsi = opsi || {};
  var blok = CC.BLOK_PLACEMENT[lv] || {}, hasil = [], kecuali = opsi.kecuali || {}, tanpa = opsi.tanpaKomp || {};
  Object.keys(blok).forEach(function (k) {
    if (tanpa[k] !== undefined) return;
    var semua = CC.soalTerbit().filter(function (q) { return q.level === lv && q.kompetensi === k; });
    var baru = semua.filter(function (q) { return !kecuali[q.id]; }), lama = semua.filter(function (q) { return kecuali[q.id]; });
    var urut = function (arr) { return CC.u.acak(arr).sort(function (a, b) { return CC.u.num(a.tingkat_kesulitan) - CC.u.num(b.tingkat_kesulitan); }); };
    var n = Math.min(blok[k], semua.length), pilih = [];
    baru = urut(baru);
    for (var i = 0; i < Math.min(n, baru.length); i++) pilih.push(baru[Math.floor(i * baru.length / Math.min(n, baru.length))]);
    if (pilih.length < n) pilih = pilih.concat(urut(lama).slice(0, n - pilih.length));
    hasil = hasil.concat(pilih);
  });
  return hasil.sort(function (a, b) { return CC.u.num(a.tingkat_kesulitan) - CC.u.num(b.tingkat_kesulitan); });
};
CC.riwayatPlacement = function (j) { return j ? CC.u.json(j.riwayat_placement, []) : []; };
CC.soalPlacementLama = function (uid) {
  var m = {}; CC.riwayatPlacement(CC.jalurSiswa(uid)).forEach(function (r) { (r.ids || []).forEach(function (id) { m[id] = 1; }); });
  return m;
};
/* Info ulang placement: kapan boleh diulang lagi */
CC.infoUlangPlacement = function (u) {
  var jeda = Math.max(0, CC.setNum('JEDA_ULANG_PLACEMENT_JAM')), t = u && u.tgl_placement_terakhir ? String(u.tgl_placement_terakhir) : '';
  if (!t || !u || u.peran === 'admin') return { bisa: true, sisa_jam: 0, jeda_jam: jeda, terakhir: t };
  var m = t.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/);
  var tt = m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)).getTime() : 0;
  var sisa = tt + jeda * 3600e3 - CC.env.now().getTime();
  return { bisa: sisa <= 0, sisa_jam: sisa > 0 ? Math.ceil(sisa / 3600e3) : 0, sisa_menit: sisa > 0 ? Math.ceil(sisa / 60000) : 0, jeda_jam: jeda, terakhir: t };
};
CC.daftar('placement.info', { roles: ['siswa', 'admin'], fn: function (ctx) {
  var u = ctx.u.id === 'darurat' ? CC.uDarurat() : CC.ambil('Pengguna', ctx.u.id), j = CC.jalurSiswa(ctx.u.id);
  return { ulang: CC.infoUlangPlacement(u), sudah: !!(j && j.tgl_placement), riwayat: CC.riwayatPlacement(j).map(function (r) { return { t: r.t, level: r.l, nilai: r.n, tidak_tahu: r.tt || 0, salah: r.s || 0, total: r.q || 0 }; }).reverse(),
    level_awal: j ? j.level_awal : '', level_kompetensi: j ? CC.u.json(j.level_kompetensi, {}) : {}, kana: CC.infoKanaPlacement ? CC.infoKanaPlacement(ctx.u.id) : null };
} });
CC.daftar('placement.mulai', { roles: ['siswa', 'admin'], fn: function (ctx) {
  var u = ctx.u.id === 'darurat' ? CC.uDarurat() : CC.ambil('Pengguna', ctx.u.id), ul = CC.infoUlangPlacement(u);
  if (!ul.bisa) throw CC.galat('JEDA', 'Placement bisa diulang lagi dalam ' + (ul.sisa_jam > 1 ? ul.sisa_jam + ' jam' : ul.sisa_menit + ' menit') + '.', { sisa_jam: ul.sisa_jam });
  var blok = CC.blokPlacement(CC.LEVEL[0], { kecuali: CC.soalPlacementLama(ctx.u.id) });
  var st = { u: ctx.u.id, l: 0, q: blok.map(function (q) { return q.id; }), h: {}, a: [], m: CC.env.now().getTime(), t: {}, s: {} };
  return { state: CC.tanda(st), level: CC.LEVEL[0], langkah: 1, total_langkah: CC.LEVEL.length, berhenti_setelah: CC.setNum('BERHENTI_TIDAK_TAHU') || 3, beruntun: {}, berhenti: [], soal: blok.map(function (q) { return CC.soalKlien(q, false); }) };
} });
CC.daftar('placement.jawab', { roles: ['siswa', 'admin'], tulis: true, fn: function (ctx, p) {
  var st = CC.bacaTanda(p.state); if (!st || st.u !== ctx.u.id) throw CC.tolak('Sesi placement tidak valid. Mulai ulang.');
  st.t = st.t || {}; st.s = st.s || {};
  var ps = CC.petaSoal(), jw = p.jawaban || {}, lv = CC.LEVEL[st.l], h = { b: 0, n: 0, tt: 0, k: {} }, batasTT = CC.setNum('BERHENTI_TIDAK_TAHU') || 3;
  st.q.forEach(function (id) {
    var q = ps[id]; if (!q) return;
    var k = q.kompetensi;
    if (st.s[k] !== undefined) return;                        /* kompetensi sudah berhenti: soal sisa tidak dihitung */
    var ans = jw[id] === undefined || jw[id] === null ? '' : String(jw[id]), tt = ans === CC.TIDAK_TAHU, benar = !tt && ans !== '' && ans === String(q.kunci_jawaban);
    var x = h.k[k] = h.k[k] || [0, 0, 0];
    h.n++; x[1]++;
    if (benar) { h.b++; x[0]++; }
    /* beruntun = [jumlah, level awal beruntun]: kompetensi berhenti di level tempat rentetan "belum tahu" dimulai */
    if (tt) { h.tt++; x[2]++; var tk = st.t[k] && st.t[k][0] ? st.t[k] : [0, st.l]; tk[0]++; st.t[k] = tk; if (tk[0] >= batasTT) st.s[k] = tk[1]; }
    else st.t[k] = [0, st.l];
    st.a.push([id, ans, benar ? 1 : (tt ? 2 : 0), k]);
  });
  st.h[lv] = h;
  var acc = h.n ? h.b / h.n * 100 : 0, ambang = CC.setNum('AMBANG_PLACEMENT'), lanjut = st.l + 1;
  var beruntunN = function () { var o = {}; Object.keys(st.t).forEach(function (k) { if (st.s[k] === undefined) o[k] = st.t[k][0] || 0; }); return o; };
  var berhentiLabel = function () { return Object.keys(st.s).map(function (k) { return { k: k, label: CC.LABEL_KOMP[k] || k, level: CC.LEVEL[st.s[k]] }; }); };
  if (acc >= ambang && lanjut < CC.LEVEL.length) {
    var blok = CC.blokPlacement(CC.LEVEL[lanjut], { kecuali: CC.soalPlacementLama(ctx.u.id), tanpaKomp: st.s });
    if (blok.length >= 3) {
      st.l = lanjut; st.q = blok.map(function (q) { return q.id; });
      return { selesai: false, state: CC.tanda(st), level: CC.LEVEL[lanjut], langkah: lanjut + 1, total_langkah: CC.LEVEL.length, akurasi_sebelumnya: Math.round(acc), berhenti_setelah: batasTT, beruntun: beruntunN(), berhenti: berhentiLabel(), soal: blok.map(function (q) { return CC.soalKlien(q, false); }) };
    }
  }
  /* selesai: level awal = level blok terakhir yang lulus, ditahan oleh kompetensi inti yang berhenti */
  var levelAwal = acc >= ambang ? CC.LEVEL[Math.min(lanjut, CC.LEVEL.length - 1)] : lv;
  CC.KOMP_INTI_PLACEMENT.forEach(function (k) { if (st.s[k] !== undefined && st.s[k] < CC.levelIdx(levelAwal)) levelAwal = CC.LEVEL[st.s[k]]; });
  var uid = ctx.u.id, komp = {};
  Object.keys(st.h).forEach(function (l) { Object.keys(st.h[l].k).forEach(function (k) { var x = komp[k] = komp[k] || [0, 0, 0], y = st.h[l].k[k]; x[0] += y[0]; x[1] += y[1]; x[2] += y[2] || 0; }); });
  /* tingkat awal: pemula yang belum lulus blok N5 mulai dari tingkat 1 */
  var tingkatAwal = acc < ambang && st.l === 0 ? 1 : ({ N5: 2, N4: 3, N3: 4 }[levelAwal] || 1), now = CC.u.waktu(), levelKomp = {};
  Object.keys(st.s).forEach(function (k) { levelKomp[k] = CC.LEVEL[st.s[k]]; });
  Object.keys(komp).forEach(function (k) {
    var tk = st.s[k] !== undefined ? Math.max(1, Math.min(tingkatAwal, st.s[k] + 1)) : tingkatAwal;
    CC.simpanBaris('ProfilKemampuan', uid + '|' + k, { id_siswa: uid, kompetensi: k, skor: Math.round(komp[k][0] / komp[k][1] * 100), jumlah_data: komp[k][1], tingkat: tk, beruntun_benar: 0, beruntun_salah: 0, tgl_update: now });
  });
  var lewat = [];
  var total = st.a.length, benar = st.a.filter(function (x) { return x[2] === 1; }).length, nTT = st.a.filter(function (x) { return x[2] === 2; }).length, nilai = total ? Math.round(benar / total * 100) : 0;
  var jLama = CC.jalurSiswa(uid), riw = CC.riwayatPlacement(jLama);
  riw.push({ t: now, l: levelAwal, n: nilai, tt: nTT, s: total - benar - nTT, q: total, ids: st.a.map(function (x) { return x[0]; }) });
  var j = CC.perbaruiJalur(uid, { level_awal: levelAwal, lewat: lewat, tgl_placement: CC.u.hari(), level_kompetensi: JSON.stringify(levelKomp), riwayat_placement: JSON.stringify(riw.slice(-5)) });
  if (uid !== 'darurat' && CC.ambil('Pengguna', uid)) CC.ubah('Pengguna', uid, { tgl_placement_terakhir: now });
  var idU = CC.id('UJN'), dur = Math.round((CC.env.now().getTime() - st.m) / 1000);
  CC.tambah('Ujian', { id: idU, id_siswa: uid, jenis: 'placement', target: j.target_ujian, tgl_mulai: CC.u.waktu(new Date(st.m)), tgl_selesai: now, nilai: nilai, mode: 'mandiri', jumlah_soal: total, benar: benar, hasil_bagian: JSON.stringify({ level: st.h, berhenti: st.s }), level_hasil: levelAwal, durasi_detik: dur, tidak_tahu: nTT });
  CC.tambahBanyak('Jawaban', st.a.map(function (x, i) { return { id: idU + '-' + (i + 1), id_ujian: idU, id_siswa: uid, id_soal: x[0], jawaban_siswa: x[1], benar: x[2] === 1 ? 'true' : 'false', hasil: x[2] === 1 ? 'benar' : (x[2] === 2 ? 'tidak_tahu' : 'salah'), waktu_detik: '', mode: 'mandiri', kompetensi: x[3], tgl: now }; }));
  var s = CC.statSiswa(uid); CC.catatAktif(s, Math.max(1, Math.round(dur / 60)));
  s.riwayat.push({ id: idU, t: now, j: 'placement', b: '', k: 'campur', n: nilai, m: 'mandiri', s: total - benar - nTT, tt: nTT, d: Math.max(1, Math.round(dur / 60)), st: 'selesai' });
  s.total_sesi++; s.total_soal += total; s.total_benar += benar; CC.simpanStat(uid, s);
  var stJ = CC.statusJalur(uid, j);
  var uBaru = uid === 'darurat' ? CC.uDarurat() : CC.ambil('Pengguna', uid);
  return {
    selesai: true, level_awal: levelAwal, ambang: ambang, nilai: nilai, benar: benar, salah: total - benar - nTT, tidak_tahu: nTT, total: total,
    per_level: Object.keys(st.h).map(function (l) { return { level: l, persen: st.h[l].n ? Math.round(st.h[l].b / st.h[l].n * 100) : 0, benar: st.h[l].b, total: st.h[l].n, tidak_tahu: st.h[l].tt || 0 }; }),
    profil: Object.keys(komp).map(function (k) { return { k: k, label: CC.LABEL_KOMP[k], persen: Math.round(komp[k][0] / komp[k][1] * 100), benar: komp[k][0], salah: komp[k][1] - komp[k][0] - komp[k][2], tidak_tahu: komp[k][2], total: komp[k][1], berhenti: levelKomp[k] || '' }; }),
    berhenti: berhentiLabel(),
    dilewati: stJ.daftar.filter(function (x) { return x.st === 'dilewati'; }).length, dari_dasar: stJ.daftar.filter(function (x) { return x.dasar; }).length,
    bab_awal: stJ.sekarang ? CC.petaBab()[stJ.sekarang].judul_bab : '', target_harian: CC.u.num(j.target_harian), ulang: CC.infoUlangPlacement(uBaru)
  };
} });

/* ---------- Pemilihan soal personal */
CC.pilihDari = function (pool, n, profil, sudah, terakhir, batasHari) {
  if (n <= 0) return [];
  var hari = CC.u.hari();
  function jarak(q) { var t = (profil[q.kompetensi] || {}).tingkat || 1; return Math.abs(CC.u.num(q.tingkat_kesulitan, 1) - t); }
  function ambilDari(filterUlang) {
    var c = pool.filter(function (q) { return !sudah[q.id] && (!filterUlang || !terakhir[q.id] || CC.u.selisihHari(terakhir[q.id], hari) >= batasHari); });
    return CC.u.acak(c).sort(function (a, b) { return Math.min(jarak(a), 2) - Math.min(jarak(b), 2); });
  }
  var c = batasHari ? ambilDari(true) : ambilDari(false);
  if (c.length < n && batasHari) c = c.concat(ambilDari(false).filter(function (q) { return c.indexOf(q) < 0; }));
  var hasil = c.slice(0, n); hasil.forEach(function (q) { sudah[q.id] = 1; });
  return hasil;
};
CC.rencanaSoal = function (uid, o) {
  var jalur = CC.jalurSiswa(uid) || { target_ujian: 'UMUM', level_saat_ini: CC.LEVEL[0], terakhir: {}, lewat: [] };
  var profil = CC.profil(uid), progres = CC.progresSiswa(uid), semua = CC.soalTerbit(), ps = CC.petaSoal(), hari = CC.u.hari();
  var n = o.jumlah || CC.setNum('JUMLAH_SOAL_LATIHAN'), sudah = {}, terakhir = jalur.terakhir || {}, batas = CC.setNum('NO_ULANG_HARI');
  var lvl = CC.lv(o.level || jalur.level_saat_ini), komp = o.komp || null;
  var cocokKomp = function (q) { return !komp || komp.indexOf(q.kompetensi) >= 0; };
  var log = CC.logSiswa(uid).filter(function (r) { return r.status !== 'selesai' && (!o.jalur || CC.jalurLog(r, ps) === o.jalur); }).sort(function (a, b) { return String(a.tgl_ulang_berikutnya).localeCompare(String(b.tgl_ulang_berikutnya)); });
  var remedialPool = log.map(function (r) { return ps[r.id_soal]; }).filter(function (q) { return q && q.status === 'terbit' && cocokKomp(q); });
  var dueIds = {}; log.forEach(function (r) { if (r.tgl_ulang_berikutnya && r.tgl_ulang_berikutnya <= hari) dueIds[r.id_soal] = 1; });
  var dikuasai = {}; Object.keys(progres).forEach(function (id) { if (progres[id].status_penguasaan === 'sudah' || progres[id].status_penguasaan === 'ulang') dikuasai[id] = 1; });
  var reviewPool = semua.filter(function (q) { return q.id_bab && dikuasai[q.id_bab] && cocokKomp(q); });
  var materiPool;
  if (o.id_bab) materiPool = semua.filter(function (q) { return q.id_bab === o.id_bab; });
  else materiPool = semua.filter(function (q) { return q.level === lvl && cocokKomp(q); });
  var hasil = [], asal = {};
  function masuk(arr, kode) { arr.forEach(function (q) { hasil.push(q); asal[q.id] = kode; }); }
  if (o.mode === 'remedial') {
    var due = remedialPool.filter(function (q) { return dueIds[q.id]; });
    masuk(CC.pilihDari(due, n, profil, sudah, terakhir, 0), 'r');
    masuk(CC.pilihDari(remedialPool, n - hasil.length, profil, sudah, terakhir, 0), 'r');
  } else if (o.mode === 'review') {
    masuk(CC.pilihDari(remedialPool.filter(function (q) { return dueIds[q.id]; }), Math.ceil(n / 2), profil, sudah, terakhir, 0), 'r');
    masuk(CC.pilihDari(reviewPool, n - hasil.length, profil, sudah, terakhir, batas), 'v');
  } else if (o.mode === 'murni') {
    masuk(CC.pilihDari(materiPool, n, profil, sudah, terakhir, batas), 'm');
  } else {
    var k = CC.setDaftar('KOMPOSISI_SOAL').map(Number), nR = Math.round(n * (k[1] || 25) / 100), nV = Math.round(n * (k[2] || 15) / 100);
    masuk(CC.pilihDari(remedialPool, nR, profil, sudah, terakhir, 0), 'r');
    masuk(CC.pilihDari(reviewPool, nV, profil, sudah, terakhir, batas), 'v');
    masuk(CC.pilihDari(materiPool, n - hasil.length, profil, sudah, terakhir, batas), 'm');
  }
  if (hasil.length < n && o.mode !== 'remedial') {
    var cadangan = semua.filter(function (q) { return CC.levelIdx(q.level) <= CC.levelIdx(lvl) && cocokKomp(q) && (!o.id_bab || q.id_bab === o.id_bab || (CC.petaBab()[o.id_bab] && q.kompetensi === CC.petaBab()[o.id_bab].kompetensi_utama && q.level === CC.petaBab()[o.id_bab].level)); });
    masuk(CC.pilihDari(cadangan, n - hasil.length, profil, sudah, terakhir, batas), 'm');
  }
  return { soal: CC.u.acak(hasil), asal: asal, jalur: jalur };
};
/* Paket simulasi tetap (PRD 5.6): soal & urutan sama untuk semua siswa. Dibuat otomatis saat pertama dipakai,
 * disimpan di Pengaturan PAKET_SIMULASI; bagian yang kurang (mis. choukai yang audionya baru lolos) diisi tambahan. */
CC.paketSimulasi = function (target, simpan) {
  var str = CC.strukturSimulasi(target); if (!str) throw CC.tolak('Target simulasi tidak dikenal.');
  var semua = CC.u.json(CC.set('PAKET_SIMULASI'), {}) || {}, pk = semua[target], baru = !pk || !pk.bagian, ubah = false;
  if (baru) pk = { versi: 1, dibuat: CC.u.hari(), bagian: {} };
  var lvT = target === 'JFT' ? 'N4' : target, idxT = CC.levelIdx(lvT), terbit = CC.peta(CC.soalTerbit()), dipakai = {};
  Object.keys(pk.bagian).forEach(function (b) { (pk.bagian[b] || []).forEach(function (id) { dipakai[id] = 1; }); });
  /* v1.4.0: data simulasi dipisah per tingkatan — soal yang sudah dipakai paket target lain diambil paling akhir */
  var lain = {}; Object.keys(semua).forEach(function (t) { if (t !== target && semua[t] && semua[t].bagian) Object.keys(semua[t].bagian).forEach(function (b) { (semua[t].bagian[b] || []).forEach(function (id) { lain[id] = 1; }); }); });
  str.bagian.forEach(function (bg) {
    var ids = (pk.bagian[bg.id] || []).slice(), ada = ids.filter(function (id) { return terbit[id]; }).length;
    if (ada < bg.soal) {
      var c = CC.soalTerbit().filter(function (q) { return bg.komp.indexOf(q.kompetensi) >= 0 && CC.levelIdx(q.level) <= idxT && !dipakai[q.id] && (target !== 'JFT' || q.tag_ujian !== 'JLPT' || (q.kompetensi !== 'kanji' && q.format !== 'sokuji')); });
      c.sort(function (x, y) { return ((lain[x.id] ? 1 : 0) - (lain[y.id] ? 1 : 0)) || ((x.level === lvT ? 0 : 1) - (y.level === lvT ? 0 : 1)) || String(CC.u.hash(target + '|' + x.id)).localeCompare(String(CC.u.hash(target + '|' + y.id))); });
      var tambah = c.slice(0, bg.soal - ada);
      if (tambah.length) { tambah.forEach(function (q) { ids.push(q.id); dipakai[q.id] = 1; }); ubah = true; }
    }
    pk.bagian[bg.id] = ids;
  });
  if (ubah || baru) {
    if (!baru) pk.versi = CC.u.num(pk.versi, 1) + 1;
    pk.diubah = CC.u.hari(); semua[target] = pk;
    if (simpan) CC.simpanSet('PAKET_SIMULASI', JSON.stringify(semua), 'sistem');
  }
  return pk;
};
CC.rencanaSimulasi = function (target, simpan) {
  var str = CC.strukturSimulasi(target); if (!str) throw CC.tolak('Target simulasi tidak dikenal.');
  var pk = CC.paketSimulasi(target, simpan), terbit = CC.peta(CC.soalTerbit()), soal = [], bagian = [], menit = 0, sesi = [];
  str.bagian.forEach(function (bg) {
    /* soal 即時応答 (hanya suara) selalu di akhir bagian choukai, seperti lembar JLPT */
    var pilih = (pk.bagian[bg.id] || []).map(function (id) { return terbit[id]; }).filter(Boolean).slice(0, bg.soal)
      .sort(function (a, b) { return ((a.format === 'sokuji' ? 1 : 0) - (b.format === 'sokuji' ? 1 : 0)) || (CC.u.num(a.tingkat_kesulitan) - CC.u.num(b.tingkat_kesulitan)) || String(a.id).localeCompare(String(b.id)); });
    bagian.push({ id: bg.id, judul: bg.judul, judul_jp: bg.judul_jp || '', sesi: bg.sesi, menit: bg.menit, grup: bg.grup || '', mulai: soal.length, jumlah: pilih.length, rencana: bg.soal, tersedia: pilih.length > 0 });
    if (pilih.length) menit += bg.menit;
    soal = soal.concat(pilih);
  });
  /* sesi: JLPT = 3 sesi berjeda (N3: tata bahasa & membaca satu sesi); JFT = 4 bagian berurutan tanpa jeda */
  bagian.forEach(function (x) {
    var s0 = sesi.filter(function (y) { return y.no === x.sesi; })[0];
    if (!s0) { s0 = { no: x.sesi, judul: '', judul_jp: '', menit: 0, mulai: x.mulai, jumlah: 0, bagian: [] }; sesi.push(s0); }
    s0.bagian.push(x.id); s0.jumlah += x.jumlah; if (x.jumlah) s0.menit += x.menit;
    s0.judul = s0.judul ? s0.judul + ' & ' + x.judul : x.judul; s0.judul_jp = s0.judul_jp ? s0.judul_jp + '・' + x.judul_jp : x.judul_jp;
  });
  sesi = sesi.filter(function (x) { return x.jumlah > 0; }).sort(function (a, b) { return a.no - b.no; });
  if (str.format === 'JFT' && str.menit) menit = str.menit;
  return { judul: str.judul, format: str.format, batas_putar: str.batas_putar, jeda_menit: str.jeda_menit, soal: soal, bagian: bagian, sesi: sesi, menit: menit, paket: CC.u.num(pk.versi, 1) };
};

/* ---------- Mulai sesi latihan/ujian (status disimpan dalam token bertanda tangan) */
CC.daftar('sesi.mulai', { roles: ['siswa', 'admin'], belajar: true, tulis: true, fn: function (ctx, p) {
  var uid = ctx.u.id, jenis = String(p.jenis || 'latihan'), pb = CC.petaBab(), hasil, judul = CC.JENIS_SESI[jenis] || 'Latihan', bagian = null, batas = 0, idBab = p.id_bab || '';
  if (!CC.JENIS_SESI[jenis] || jenis === 'placement') throw CC.tolak('Jenis sesi tidak dikenal.');
  if (jenis === 'simulasi') {
    var target = String(p.target || 'N5').toUpperCase(), r = CC.rencanaSimulasi(target, true);
    if (r.soal.length < 5) throw CC.tolak('Bank soal untuk simulasi ' + CC.TARGET[target] + ' belum cukup. Admin perlu menambah soal.');
    hasil = { soal: r.soal, asal: {} }; judul = r.judul; bagian = r.bagian; batas = r.menit * 60; p.target = target; var sim = r;
  } else if (jenis === 'evaluasi' || jenis === 'retensi' || jenis === 'latihan') {
    var b = pb[idBab]; if (!b) throw CC.tolak('Bab tidak ditemukan.');
    if (jenis !== 'retensi' && ctx.u.peran !== 'admin') {
      var stJ = CC.statusJalur(uid), x = stJ.daftar.filter(function (d) { return d.id === idBab; })[0];
      if (x && (x.st === 'terkunci' || x.st === 'segera')) throw CC.tolak('Bab ini masih terkunci. Selesaikan bab sebelumnya dulu.');
    }
    if (ctx.u.peran !== 'admin' && CC.wajibKana && CC.wajibKana(uid)) throw CC.galat('KANA_WAJIB', CC.PESAN_KANA_WAJIB);
    var nn = jenis === 'evaluasi' ? CC.setNum('JUMLAH_SOAL_EVALUASI') : jenis === 'retensi' ? CC.setNum('JUMLAH_SOAL_RETENSI') : (p.jumlah || CC.setNum('JUMLAH_SOAL_LATIHAN'));
    hasil = CC.rencanaSoal(uid, { id_bab: idBab, jumlah: nn, mode: jenis === 'latihan' ? 'campur' : 'murni' });
    judul = CC.JENIS_SESI[jenis] + ' · ' + b.judul_bab;
    if (jenis === 'evaluasi') batas = Math.max(5, hasil.soal.length) * 90;
  } else if (jenis === 'bagian') {
    var bg = CC.BAGIAN_PRAKTIK.filter(function (x) { return x.id === p.bagian; })[0]; if (!bg) throw CC.tolak('Bagian ujian tidak dikenal.');
    var tg = String(p.target || '').toUpperCase(), jl = CC.jalurSiswa(uid), cur = CC.lv(jl ? jl.level_saat_ini : '');
    var lvl = (tg === 'N5' || tg === 'N4' || tg === 'N3') ? tg : cur;
    if (tg === 'JFT' && CC.levelIdx(lvl) > CC.levelIdx('N4')) lvl = 'N4';
    hasil = CC.rencanaSoal(uid, { komp: bg.komp, level: lvl, jumlah: p.jumlah || CC.setNum('JUMLAH_SOAL_LATIHAN'), mode: 'campur' });
    judul = 'Latihan ' + bg.judul;
  } else {
    var jlR = CC.jalurValid(p.target); p.target = jlR;   /* v1.4.0: remedial & review per jalur (JFT/N5/N4/N3) */
    hasil = CC.rencanaSoal(uid, { mode: jenis, jumlah: p.jumlah || CC.setNum('JUMLAH_SOAL_LATIHAN'), komp: p.kompetensi ? [p.kompetensi] : null, jalur: jlR });
    if (!hasil.soal.length) throw CC.tolak(jenis === 'remedial' ? 'Tidak ada soal remedial aktif. Bagus!' : 'Belum ada soal untuk direview.');
  }
  if (!hasil.soal.length) throw CC.tolak('Soal untuk sesi ini belum tersedia.');
  var idU = CC.id('UJN'), hari = CC.u.hari(), now = CC.u.waktu(), denganKunci = !!CC.SESI_DENGAN_KUNCI[jenis];
  /* catat soal yang diberikan (anti-ulang 7 hari) */
  var j = CC.jalurSiswa(uid);
  if (j) {
    var tr = j.terakhir || {}, batasTgl = CC.u.tambahHari(hari, -CC.setNum('NO_ULANG_HARI'));
    Object.keys(tr).forEach(function (k) { if (tr[k] < batasTgl) delete tr[k]; });
    hasil.soal.forEach(function (q) { tr[q.id] = hari; });
    CC.ubah('JalurBelajar', uid, { soal_terakhir: JSON.stringify(tr) });
  }
  var asalLabel = { m: 'materi', r: 'remedial', v: 'review' };
  CC.tambahBanyak('SoalSiswa', hasil.soal.map(function (q, i) { return { id: idU + '-' + (i + 1), id_siswa: uid, id_soal: q.id, tgl_diberikan: now, asal: asalLabel[hasil.asal[q.id]] || jenis, status: 'diberikan' }; }));
  var st = { i: idU, u: uid, j: jenis, b: idBab, g: p.target || '', q: hasil.soal.map(function (q) { return q.id; }), a: hasil.soal.map(function (q) { return hasil.asal[q.id] || 'm'; }).join(''), m: CC.env.now().getTime(), d: batas };
  if (bagian) st.bg = bagian.map(function (x) { return [x.id, x.mulai, x.jumlah, x.grup, x.sesi]; });
  if (jenis === 'simulasi' && sim.format === 'JLPT') st.d = batas + Math.max(0, sim.sesi.length - 1) * sim.jeda_menit * 60;   /* waktu jeda antarsesi tidak dihitung terlambat */
  return {
    sesi: CC.tanda(st), id: idU, jenis: jenis, judul: judul, id_bab: idBab, target: p.target || '', umpan_balik: denganKunci, batas_detik: batas, bagian: bagian,
    tidak_tahu: !!CC.SESI_TIDAK_TAHU[jenis], batas_putar: jenis === 'simulasi' ? sim.batas_putar : CC.SESI_UJIAN[jenis] ? Math.max(1, CC.setNum('BATAS_PUTAR_UJIAN') || 1) : 0,
    format: jenis === 'simulasi' ? sim.format : '', sesi_ujian: jenis === 'simulasi' ? sim.sesi : null, jeda_menit: jenis === 'simulasi' ? sim.jeda_menit : 0, kecepatan_lambat: !CC.SESI_UJIAN[jenis],
    catatan: bagian && bagian.some(function (x) { return !x.tersedia; }) ? 'Bagian ' + bagian.filter(function (x) { return !x.tersedia; }).map(function (x) { return x.judul; }).join(', ') + ' belum tersedia (audio belum lolos uji kenaturalan atau soal belum cukup). Skor dihitung tanpa bagian itu.' : '',
    soal: hasil.soal.map(function (q) { return CC.soalKlien(q, denganKunci); }),
    komposisi: { materi: st.a.split('m').length - 1, remedial: st.a.split('r').length - 1, review: st.a.split('v').length - 1 }
  };
} });

/* ---------- Skor simulasi & kesiapan ujian (perkiraan, bukan skor resmi) */
CC.skorSimulasi = function (target, perBagian) {
  var amb = CC.setJson('AMBANG_UJIAN')[target] || {}, totB = 0, totN = 0, kosong = perBagian.filter(function (b) { return !b.total; });
  perBagian.forEach(function (b) { totB += b.benar; totN += b.total; });
  var lengkap = !kosong.length, catatan = lengkap ? '' : 'Belum lengkap: ' + kosong.map(function (b) { return b.id; }).join(', ') + ' belum tersedia, skor dihitung tanpa bagian itu.';
  if (target === 'JFT') {
    var skala = amb.skala || [10, 250], skor = Math.round(skala[0] + (skala[1] - skala[0]) * (totN ? totB / totN : 0)), label = 'Di bawah A1';
    (amb.level || []).forEach(function (l) { if (skor >= l.min) label = l.label; });
    var lulusJ = lengkap && skor >= (amb.lulus || 200);
    return { format: 'JFT', skor: skor, maks: skala[1], min: skala[0], ambang: amb.lulus || 200, lulus: lulusJ, label: label + (lengkap ? '' : ' (belum lengkap)'), grup: [], lengkap: lengkap, catatan: catatan,
      alasan: lengkap ? (lulusJ ? 'Skor total ' + skor + ' mencapai ambang ' + (amb.lulus || 200) + '. JFT-Basic tidak memakai nilai mati per bagian.' : 'Skor total ' + skor + ' di bawah ambang ' + (amb.lulus || 200) + '. Yang dinilai hanya total skor, tanpa nilai mati per bagian.') : '' };
  }
  var grup = [], total = 0, semuaLulus = lengkap;
  Object.keys(amb.grup || {}).forEach(function (g) {
    var bb = perBagian.filter(function (b) { return b.grup === g; }), b = 0, n = 0;
    bb.forEach(function (x) { b += x.benar; n += x.total; });
    var lbl = { gengo: 'Pengetahuan bahasa' + (target === 'N3' ? '' : ' + Bacaan'), dokkai: 'Bacaan', choukai: 'Mendengarkan' }[g];
    if (!n) { semuaLulus = false; grup.push({ id: g, label: lbl, skor: null, maks: amb.grup[g].maks, min: amb.grup[g].min, lulus: false, tersedia: false }); return; }
    var s = Math.round(b / n * amb.grup[g].maks), lulus = s >= amb.grup[g].min;
    if (!lulus) semuaLulus = false; total += s;
    grup.push({ id: g, label: lbl, skor: s, maks: amb.grup[g].maks, min: amb.grup[g].min, lulus: lulus, tersedia: true });
  });
  var gagalMin = grup.filter(function (g) { return g.tersedia && !g.lulus; }), lulusT = semuaLulus && total >= amb.total, alasan = '';
  if (lengkap && gagalMin.length) alasan = 'Tidak lulus karena nilai minimum: ' + gagalMin.map(function (g) { return g.label + ' ' + g.skor + ' < ' + g.min; }).join(', ') + (total >= amb.total ? '. Total ' + total + ' sudah di atas ambang ' + amb.total + ', tetapi setiap bagian wajib mencapai nilai minimum.' : '.');
  else if (lengkap && total < amb.total) alasan = 'Total ' + total + ' masih di bawah ambang lulus ' + amb.total + '.';
  return { format: 'JLPT', skor: total, maks: 180, lulus: lulusT, label: !lengkap ? 'Belum lengkap' : lulusT ? 'Lulus (perkiraan)' : gagalMin.length && total >= amb.total ? 'Tidak lulus (nilai minimum)' : 'Di bawah ambang', ambang: amb.total, grup: grup, lengkap: lengkap, catatan: catatan, alasan: alasan };
};
CC.kesiapan = function (stat, target) {
  var sims = stat.simulasi.filter(function (s) { return s.g === target; }).slice(-3);
  if (!sims.length) return { status: 'Belum', ket: 'Belum ada simulasi. Kerjakan minimal 3 simulasi.', jumlah: 0 };
  var lulus = sims.filter(function (s) { return s.l; }).length, rata = Math.round(CC.u.rata(sims.map(function (s) { return s.p; })));
  var status = (lulus === 3) ? 'Siap' : (lulus >= 1 || rata >= 70) ? 'Hampir' : 'Belum';
  return { status: status, ket: lulus + ' dari ' + sims.length + ' simulasi terakhir di atas ambang. Rata-rata benar ' + rata + '%.', jumlah: sims.length, rata: rata };
};

/* ---------- Selesai sesi: koreksi, SRS, profil, progres, statistik */
CC.daftar('sesi.selesai', { roles: ['siswa', 'admin'], belajar: true, tulis: true, fn: function (ctx, p) {
  var st = CC.bacaTanda(p.sesi); if (!st || st.u !== ctx.u.id) throw CC.tolak('Sesi tidak valid. Mulai ulang latihan.');
  var kunciCache = 'sesi_' + st.i, lama = CC.env.cache.get(kunciCache);
  if (lama) return JSON.parse(lama);
  var uid = ctx.u.id, ps = CC.petaSoal(), now = CC.u.waktu(), hari = CC.u.hari(), jw = {};
  (p.jawaban || []).forEach(function (x) { if (x && x.id) jw[x.id] = x; });
  var lewatWaktu = st.d && (CC.env.now().getTime() - st.m) > (st.d + 300) * 1000;
  var interval = CC.setDaftar('SRS_INTERVAL').map(Number), naik = CC.setNum('NAIK_BENAR'), turun = CC.setNum('TURUN_SALAH');
  var profil = CC.profil(uid), logPeta = {}, jalurSesi = (st.j === 'bagian' || st.j === 'simulasi' || st.j === 'remedial' || st.j === 'review') ? CC.jalurValid(st.g) : '', perK = {}, detail = [], benarTot = 0, ttTot = 0, dibantu = false, baruSelesai = 0, bolehTT = !!CC.SESI_TIDAK_TAHU[st.j], pa = CC.petaAudio();
  CC.logSiswa(uid).forEach(function (r) { logPeta[r.id_soal + '|' + CC.jalurLog(r, ps)] = r; });
  var jawabRows = [];
  st.q.forEach(function (id, i) {
    var q = ps[id]; if (!q) return;
    var x = jw[id] || {}, raw = x.j === undefined || x.j === null ? '' : String(x.j), tt = bolehTT && raw === CC.TIDAK_TAHU, ans = raw === CC.TIDAK_TAHU && !bolehTT ? '' : raw;
    var benar = !tt && ans !== '' && ans === String(q.kunci_jawaban), bantu = !!x.d && !!CC.SESI_DENGAN_KUNCI[st.j], hasilQ = benar ? 'benar' : (tt ? 'tidak_tahu' : 'salah');
    if (tt) ttTot++;
    if (bantu) dibantu = true;
    if (benar) benarTot++;
    var k = q.kompetensi, pk = perK[k] = perK[k] || { b: 0, n: 0, bm: 0, nm: 0, tt: 0 };
    pk.n++; if (benar) pk.b++; if (tt) pk.tt++;
    if (!bantu) { pk.nm++; if (benar) pk.bm++; }
    detail.push({ id: id, j: tt ? CC.TIDAK_TAHU : ans, kunci: String(q.kunci_jawaban), benar: benar, hasil: hasilQ, jelas: q.penjelasan || '', k: k, transkrip: q.id_audio && pa[q.id_audio] ? pa[q.id_audio].transkrip : undefined });
    jawabRows.push({ id: st.i + '-' + (i + 1), id_ujian: st.i, id_siswa: uid, id_soal: id, jawaban_siswa: tt ? CC.TIDAK_TAHU : ans, benar: benar ? 'true' : 'false', hasil: hasilQ, waktu_detik: CC.u.num(x.w), mode: bantu ? 'dibantu' : 'mandiri', kompetensi: k, tgl: now });
    /* spaced repetition */
    var jlQ = jalurSesi || CC.jalurSoal(q), lg = logPeta[id + '|' + jlQ], lid = lg ? lg.id : uid + '|' + id + '|' + jlQ;   /* v1.4.0: remedial & SRS per jalur */
    if (tt) {
      CC.simpanBaris('LogKesalahan', lid, { id_siswa: uid, id_soal: id, kompetensi: k, jumlah_salah: lg ? CC.u.num(lg.jumlah_salah) : 0, jumlah_tidak_tahu: (lg ? CC.u.num(lg.jumlah_tidak_tahu) : 0) + 1, interval_ke: 0, tgl_ulang_berikutnya: CC.u.tambahHari(hari, interval[0] || 1), status: 'aktif', tgl_update: now, jalur: jlQ });
    } else if (!benar) {
      CC.simpanBaris('LogKesalahan', lid, { id_siswa: uid, id_soal: id, kompetensi: k, jumlah_salah: (lg ? CC.u.num(lg.jumlah_salah) : 0) + 1, interval_ke: 0, tgl_ulang_berikutnya: CC.u.tambahHari(hari, interval[0] || 1), status: 'aktif', tgl_update: now, jalur: jlQ });
    } else if (lg && lg.status !== 'selesai' && !bantu) {
      var ik = CC.u.num(lg.interval_ke) + 1;
      if (ik >= interval.length) { CC.ubah('LogKesalahan', lid, { interval_ke: ik, status: 'selesai', tgl_update: now }); baruSelesai++; }
      else CC.ubah('LogKesalahan', lid, { interval_ke: ik, tgl_ulang_berikutnya: CC.u.tambahHari(hari, interval[ik]), tgl_update: now });
    }
    /* kesulitan adaptif (hanya jawaban mandiri) */
    if (!bantu) {
      var pr = profil[k] = profil[k] || { skor: 0, jumlah: 0, tingkat: 1, bb: 0, bs: 0 };
      if (benar) { pr.bb++; pr.bs = 0; if (pr.bb >= naik) { pr.tingkat = Math.min(5, pr.tingkat + 1); pr.bb = 0; } }
      else { pr.bs++; pr.bb = 0; if (pr.bs >= turun) { pr.tingkat = Math.max(1, pr.tingkat - 1); pr.bs = 0; } }
    }
  });
  var total = detail.length, nilai = total ? Math.round(benarTot / total * 100) : 0;
  /* profil kemampuan: sesi terbaru berbobot 60% */
  Object.keys(perK).forEach(function (k) {
    var pk = perK[k], pr = profil[k]; if (!pr) return;
    if (pk.nm > 0) { var s = pk.bm / pk.nm * 100; pr.skor = pr.jumlah > 0 ? Math.round(0.6 * s + 0.4 * pr.skor) : Math.round(s); pr.jumlah += pk.nm; }
    CC.simpanBaris('ProfilKemampuan', uid + '|' + k, { id_siswa: uid, kompetensi: k, skor: pr.skor, jumlah_data: pr.jumlah, tingkat: pr.tingkat, beruntun_benar: pr.bb, beruntun_salah: pr.bs, tgl_update: now });
  });
  /* progres bab */
  var ambang = CC.setNum('AMBANG_LULUS'), status = 'selesai', naikBab = null, pb = CC.petaBab();
  if (st.b && pb[st.b]) {
    var prg = CC.ambil('Progres', uid + '|' + st.b), tahap = prg ? CC.u.json(prg.tahap_selesai, []) : [], patch = { id_siswa: uid, id_bab: st.b, tgl_update: now };
    var stSebelum = prg ? prg.status_penguasaan : 'belum';
    if (st.j === 'evaluasi') {
      var lulus = nilai >= ambang && !lewatWaktu;
      patch.nilai_evaluasi = nilai; patch.status_penguasaan = lulus ? 'sudah' : (stSebelum === 'sudah' ? 'sudah' : 'belum');
      if (lulus && tahap.indexOf('evaluasi') < 0) tahap.push('evaluasi');
      if (!lulus && tahap.indexOf('remedial') >= 0) tahap.splice(tahap.indexOf('remedial'), 1);
      status = lulus ? 'lulus' : 'belum lulus';
      if (lulus && stSebelum !== 'sudah') naikBab = { dari: st.b };
    } else if (st.j === 'retensi') {
      patch.nilai_retensi = nilai;
      if (nilai < CC.setNum('AMBANG_RETENSI') && stSebelum === 'sudah') { patch.status_penguasaan = 'ulang'; status = 'dijadwalkan ulang'; }
      else if (nilai >= ambang && stSebelum === 'ulang') { patch.status_penguasaan = 'sudah'; status = 'lulus'; }
      else status = nilai >= CC.setNum('AMBANG_RETENSI') ? 'lulus' : 'belum lulus';
    }
    if (!patch.status_penguasaan) patch.status_penguasaan = stSebelum || 'belum';
    patch.tahap_selesai = JSON.stringify(tahap); patch.tahap_terakhir = st.j;
    patch.persen = CC.persenTahap(tahap, patch.status_penguasaan === 'sudah');
    CC.simpanBaris('Progres', uid + '|' + st.b, patch);
  }
  if (st.j === 'retensi' && p.untuk_bab) {
    var pg = CC.ambil('Progres', uid + '|' + p.untuk_bab), th = pg ? CC.u.json(pg.tahap_selesai, []) : [];
    if (th.indexOf('retensi') < 0) th.push('retensi');
    CC.simpanBaris('Progres', uid + '|' + p.untuk_bab, { id_siswa: uid, id_bab: p.untuk_bab, tahap_selesai: JSON.stringify(th), tahap_terakhir: 'retensi', persen: CC.persenTahap(th, pg && pg.status_penguasaan === 'sudah'), status_penguasaan: pg ? pg.status_penguasaan : 'belum', tgl_update: now });
  }
  /* simulasi */
  var skorUjian = null, perBagian = [];
  if (st.j === 'simulasi' && st.bg) {
    st.bg.forEach(function (bg) {
      if (!bg[2]) { perBagian.push({ id: bg[0], benar: 0, total: 0, grup: bg[3], persen: null, tersedia: false }); return; }
      var b = 0; for (var i = bg[1]; i < bg[1] + bg[2]; i++) if (detail[i] && detail[i].benar) b++;
      perBagian.push({ id: bg[0], benar: b, total: bg[2], grup: bg[3], persen: bg[2] ? Math.round(b / bg[2] * 100) : 0 });
    });
    skorUjian = CC.skorSimulasi(st.g, perBagian);
    status = skorUjian.lulus ? 'di atas ambang' : 'di bawah ambang';
  }
  var durasi = Math.max(1, Math.round(Math.min(CC.u.num(p.durasi, 0) || (CC.env.now().getTime() - st.m) / 1000, 4 * 3600) / 60));
  CC.tambah('Ujian', { id: st.i, id_siswa: uid, id_bab: st.b, jenis: st.j, target: st.g, tgl_mulai: CC.u.waktu(new Date(st.m)), tgl_selesai: now, nilai: nilai, mode: dibantu ? 'dibantu' : 'mandiri', jumlah_soal: total, benar: benarTot, hasil_bagian: perBagian.length ? JSON.stringify({ bagian: perBagian, skor: skorUjian }) : '', level_hasil: '', durasi_detik: durasi * 60, tidak_tahu: ttTot });
  CC.tambahBanyak('Jawaban', jawabRows);
  /* statistik */
  var s = CC.statSiswa(uid); CC.catatAktif(s, durasi);
  var kDom = Object.keys(perK).sort(function (a, b) { return perK[b].n - perK[a].n; });
  s.riwayat.push({ id: st.i, t: now, j: st.j, b: st.b, g: st.g, k: kDom.length === 1 ? kDom[0] : (kDom.length ? 'campur' : ''), n: nilai, m: dibantu ? 'dibantu' : 'mandiri', s: total - benarTot - ttTot, tt: ttTot, d: durasi, st: status });
  s.total_sesi++; s.total_soal += total; s.total_benar += benarTot; s.remedial_selesai += baruSelesai;
  if (skorUjian) s.simulasi.push({ t: now, g: st.g, s: skorUjian.skor, p: nilai, l: skorUjian.lulus ? 1 : 0, b: perBagian.map(function (x) { return [x.id, x.persen]; }) });
  CC.simpanStat(uid, s);
  var jalurBaru = null;
  if (naikBab || st.j === 'retensi') { jalurBaru = CC.perbaruiJalur(uid, {}); if (naikBab) { var sj = CC.statusJalur(uid, jalurBaru); naikBab.ke = sj.sekarang; naikBab.judul_ke = sj.sekarang ? pb[sj.sekarang].judul_bab : ''; } }
  var res = {
    id: st.i, jenis: st.j, nilai: nilai, benar: benarTot, salah: total - benarTot - ttTot, tidak_tahu: ttTot, total: total, status: status, mode: dibantu ? 'dibantu' : 'mandiri', ambang: ambang, lewat_waktu: !!lewatWaktu,
    per_komp: Object.keys(perK).map(function (k) { return { k: k, label: CC.LABEL_KOMP[k] || k, benar: perK[k].b, tidak_tahu: perK[k].tt, total: perK[k].n, persen: Math.round(perK[k].b / perK[k].n * 100) }; }),
    detail: detail, naik_bab: naikBab, remedial_selesai: baruSelesai, durasi_menit: durasi,
    simulasi: skorUjian ? { skor: skorUjian, bagian: perBagian, kesiapan: CC.kesiapan(s, st.g), catatan: 'Perkiraan dari latihan, bukan skor resmi. Skor resmi JLPT/JFT-Basic memakai metode penskalaan (equating).' } : null
  };
  CC.env.cache.put(kunciCache, JSON.stringify(res), 21600);
  return res;
} });

/* ---------- Detail bab untuk halaman belajar */
CC.kanaBab = function (id) {
  var S = CC.SEED, h = S.hira.split(''), k = S.kata.split(''), r = S.kanaDasar, out = [];
  if (id === 'N0-01') for (var i = 0; i < 25; i++) out.push({ c: h[i], r: r[i] });
  if (id === 'N0-02') { for (var j = 25; j < h.length; j++) out.push({ c: h[j], r: r[j] }); S.dakuten.hira.split('').forEach(function (c, x) { out.push({ c: c, r: S.dakuten.romaji[x] }); }); S.yoon.hira.forEach(function (c, x) { out.push({ c: c, r: S.yoon.romaji[x] }); }); }
  if (id === 'N0-03') { k.forEach(function (c, x) { out.push({ c: c, r: r[x] }); }); S.dakuten.kata.split('').forEach(function (c, x) { out.push({ c: c, r: S.dakuten.romaji[x] }); }); }
  return out;
};
CC.tahapBab = function (b, isi) {
  var ada = { retensi: !!isi.sebelumnya, pengantar: false, kotoba: isi.kosakata.length > 0 || isi.kana.length > 0 || isi.kanji.length > 0, bunpou: isi.bunpou.length > 0, kaiwa: b.jenis_bab !== 'pelengkap', choukai_dokkai: isi.audio.length > 0 || isi.bacaan.length > 0, evaluasi: true, remedial: true };
  return CC.TAHAP.filter(function (t) { return ada[t.id]; });
};
CC.daftar('bab.detail', { roles: ['siswa', 'admin'], belajar: true, fn: function (ctx, p) {
  var uid = CC.siswaId(ctx, p), b = CC.petaBab()[p.id_bab]; if (!b) throw CC.galat('NOT_FOUND', 'Bab tidak ditemukan.');
  var stJ = CC.statusJalur(uid), info = stJ.daftar.filter(function (x) { return x.id === b.id; })[0], st = info ? info.st : (b.status_terbit === 'terbit' ? 'sekarang' : 'segera');
  if (ctx.u.peran !== 'admin' && (st === 'terkunci' || st === 'segera')) throw CC.galat('FORBIDDEN', st === 'segera' ? 'Bab ini belum diterbitkan.' : 'Bab ini masih terkunci. Selesaikan bab sebelumnya dulu.');
  if (ctx.u.peran !== 'admin' && CC.wajibKana && CC.wajibKana(uid)) throw CC.galat('KANA_WAJIB', CC.PESAN_KANA_WAJIB);
  var milik = function (r) { return r.id_bab === b.id && (r.status_validasi === 'terbit' || r.status_validasi === ''); };
  var idx = stJ.daftar.map(function (x) { return x.id; }).indexOf(b.id), sebelumnya = null;
  for (var i = idx - 1; i >= 0; i--) { var d = stJ.daftar[i]; if (d.st === 'dikuasai' || d.st === 'ulang') { sebelumnya = { id: d.id, judul: d.b.judul_bab }; break; } }
  var isi = {
    kosakata: CC.cari('Kosakata', milik).map(function (k) { var au = CC.audioSiapId(k.id_audio) ? CC.audioKlien(CC.petaAudio()[k.id_audio], false) : null; return { id: k.id, kata: k.kata, baca: k.baca, romaji: k.romaji, arti: k.arti_id, jenis: k.jenis_kata, contoh: k.contoh_kalimat, audio: au }; }),
    kanji: CC.cari('Kanji', milik).map(function (k) { return { id: k.id, kanji: k.kanji, kun: k.kunyomi, on: k.onyomi, arti: k.arti_id, contoh: k.contoh_kata }; }),
    bunpou: CC.cari('PolaBunpou', milik).map(function (k) {
      var ref = CC.petaRefAudio(), contoh = CC.contohPola(k).map(function (c, i) { var ra = ref['kalimat:' + k.id + (i ? '#' + i : '')]; return { jp: c.jp, arti: c.arti, romaji: c.romaji, baca: c.baca, audio: ra ? CC.audioKlien(ra, false) : null }; });
      return { id: k.id, pola: k.pola, rumus: CC.rumusPola(k), arti: k.arti_id, jelas: k.penjelasan, contoh: k.contoh_kalimat, daftar_contoh: contoh, audio: contoh[0] ? contoh[0].audio : null };
    }),
    bacaan: CC.cari('Bacaan', milik).map(function (k) { return { id: k.id, judul: k.judul, teks: k.teks, terjemahan: k.terjemahan, jenis: k.jenis }; }),
    audio: CC.cari('Audio', function (k) { return k.id_bab === b.id && k.kecepatan !== 'lambat' && (k.jenis === 'dialog' || k.jenis === 'pengumuman' || k.jenis === 'pertanyaan' || !k.jenis) && CC.audioSiap(k); }).map(function (k) { return CC.audioKlien(k, true); }),
    audio_menunggu: CC.cari('Audio', function (k) { return k.id_bab === b.id && k.kecepatan !== 'lambat' && (!k.jenis || k.jenis === 'dialog' || k.jenis === 'pengumuman' || k.jenis === 'pertanyaan') && !CC.audioSiap(k); }).length,
    kana: CC.kanaBab(b.id).map(function (k) { var ra = CC.petaRefAudio()['kana:' + k.c]; if (ra) k.url = CC.urlAudio(ra.tautan_drive); return k; }), sebelumnya: sebelumnya
  };
  var pr = CC.ambil('Progres', uid + '|' + b.id);
  return {
    bab: { id: b.id, level: b.level, nomor: b.nomor_bab, judul: b.judul_bab, deskripsi: b.deskripsi, jenis: b.jenis_bab, komp: b.kompetensi_utama, acuan: b.acuan_minna, estimasi: CC.u.num(b.estimasi_menit, 45), target: b.target_ujian, ringkas: CC.ringkasBab(b) },
    status: st, tahap: CC.tahapBab(b, isi), progres: pr ? { nilai: pr.nilai_evaluasi, status: pr.status_penguasaan, tahap: CC.u.json(pr.tahap_selesai, []), persen: CC.u.num(pr.persen), retensi: pr.nilai_retensi } : { tahap: [], persen: 0, status: 'belum' },
    konten: CC.cari('Konten', function (k) { return k.id_bab === b.id && k.jenis !== 'video'; }).sort(function (a, c) { return CC.u.num(a.urutan) - CC.u.num(c.urutan); }).map(function (k) { return { id: k.id, tahap: k.tahap, jenis: k.jenis, judul: k.judul, tautan: k.tautan, isi: k.isi, durasi: CC.u.num(k.durasi_menit) }; }),
    isi: isi, jumlah_soal: CC.soalTerbit().filter(function (q) { return q.id_bab === b.id; }).length
  };
} });
CC.daftar('bab.tahap', { roles: ['siswa', 'admin'], belajar: true, tulis: true, fn: function (ctx, p) {
  var uid = ctx.u.id, b = CC.petaBab()[p.id_bab]; if (!b) throw CC.tolak('Bab tidak ditemukan.');
  var t = String(p.tahap || ''); if (!CC.TAHAP.some(function (x) { return x.id === t; })) throw CC.tolak('Tahap tidak dikenal.');
  var pr = CC.ambil('Progres', uid + '|' + b.id), th = pr ? CC.u.json(pr.tahap_selesai, []) : [];
  if (th.indexOf(t) < 0) th.push(t);
  var sudah = pr && pr.status_penguasaan === 'sudah';
  CC.simpanBaris('Progres', uid + '|' + b.id, { id_siswa: uid, id_bab: b.id, tahap_selesai: JSON.stringify(th), tahap_terakhir: t, persen: CC.persenTahap(th, sudah), status_penguasaan: pr ? pr.status_penguasaan : 'belum', tgl_update: CC.u.waktu() });
  var menit = Math.max(0, Math.min(120, CC.u.num(p.menit)));
  if (menit) { var s = CC.statSiswa(uid); CC.catatAktif(s, menit); CC.simpanStat(uid, s); }
  return { tahap: th, persen: CC.persenTahap(th, sudah) };
} });

/* =====================================================================
 * Logika_Auth — registrasi, login (sandi hash+salt), akses darurat,
 * lupa sandi (tautan sekali pakai), boot satu panggilan, profil,
 * dan kelola akun oleh admin.
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) ? CC : {};
CC.A = CC.A || {}; CC.daftar = CC.daftar || function (n, d) { CC.A[n] = d; };

CC.cariEmail = function (email) { email = String(email || '').toLowerCase(); return CC.cari('Pengguna', function (u) { return String(u.email).toLowerCase() === email; })[0] || null; };
CC.uDarurat = function () { return { id: 'darurat', nama: 'Akses Darurat', email: 'darurat', peran: 'admin', status: 'aktif', no_wa: '' }; };
CC.batasPercobaan = function (kunci) {
  var c = CC.env.cache, k = 'gagal_' + CC.u.hash(kunci), n = Number(c.get(k) || 0);
  if (n >= 5) throw CC.galat('RATE_LIMIT', 'Terlalu banyak percobaan gagal. Coba lagi 15 menit lagi.');
  return { gagal: function () { c.put(k, String(n + 1), 900); }, reset: function () { c.remove(k); } };
};

CC.metodeLogin = function (u) { return u.google_sub ? (u.hash_sandi ? 'keduanya' : 'google') : 'sandi'; };
CC.urlApp = function () { return String(CC.set('APP_URL') || '').replace(/\/+$/, ''); };
/* Tautan verifikasi email: token HMAC tanpa penyimpanan (berlaku 48 jam). Sekali pakai karena status
 * email_terverifikasi berubah setelah dipakai. g = google_sub yang ditautkan, h = hapus sandi belum terverifikasi. */
CC.kirimVerifikasi = function (u, ekstra) {
  var isi = { t: 'v', u: u.id, e: String(u.email).toLowerCase(), x: CC.env.now().getTime() + 48 * 3600e3 };
  Object.keys(ekstra || {}).forEach(function (k) { isi[k] = ekstra[k]; });
  var link = (CC.urlApp() || '[alamat aplikasi]') + '/#/aktivasi?t=' + CC.tanda(isi);
  CC.antreNotif({ id_siswa: u.id, kanal: 'email', jenis: 'verifikasi', subjek: 'Verifikasi email ' + CC.set('NAMA_LEMBAGA'), pesan: 'Halo ' + u.nama + ',\n\nKlik tautan berikut untuk memverifikasi email Anda (berlaku 48 jam, sekali pakai):\n' + link + '\n\nAbaikan email ini bila Anda tidak mendaftar.\n\n' + CC.set('NAMA_LEMBAGA') });
  return link;
};
CC.pesanVerifikasi = function (email, link) { return { perlu_verifikasi: true, email: email, pesan: 'Tautan verifikasi sudah dikirim ke ' + email + '. Buka email itu (cek juga folder spam) untuk mengaktifkan akun.', demo_tautan: CC.env.demo ? link : undefined }; };
CC.pendaftaranTerbuka = function () { return String(CC.set('MODE_PENDAFTARAN') || 'terbuka') !== 'undangan'; };

CC.daftar('auth.config', { publik: true, fn: function () {
  return { google_client_id: CC.env.rahasia.get('GOOGLE_CLIENT_ID') || '', pendaftaran: CC.pendaftaranTerbuka() ? 'terbuka' : 'undangan', lembaga: CC.set('NAMA_LEMBAGA'), cs: { aktif: String(CC.set('CS_AKTIF')) !== '0', wa: CC.set('CS_WA') || '', pesan: CC.set('CS_PESAN') || '' } };
} });

CC.daftar('auth.register', { publik: true, tulis: true, fn: function (ctx, p) {
  if (!CC.pendaftaranTerbuka()) throw CC.galat('FORBIDDEN', 'Pendaftaran hanya lewat undangan admin. Hubungi admin untuk dibuatkan akun.');
  var nama = CC.u.teks(p.nama, 80), email = CC.u.email(p.email), wa = CC.u.hp(p.no_wa), sandi = String(p.sandi || ''), f = {};
  if (nama.length < 2) f.nama = 'Nama wajib diisi';
  if (!email) f.email = 'Email tidak valid';
  if (String(p.no_wa || '').trim() && !wa) f.no_wa = 'Nomor WhatsApp tidak valid (contoh 0812xxxx)';   /* v1.6.0: opsional */
  if (sandi.length < 8) f.sandi = 'Minimal 8 karakter';
  if (Object.keys(f).length) throw CC.tolak('Periksa kembali isian Anda.', f);
  /* satu email satu akun: tidak pernah membuat baris kedua */
  if (CC.cariEmail(email)) throw CC.galat('EMAIL_TERDAFTAR', 'Email sudah terdaftar. Masuk dengan Google, atau pakai "Lupa kata sandi" untuk menambahkan sandi pada akun yang sama.', { email: 'Sudah terdaftar' });
  var hari = CC.u.hari(), batas = CC.setNum('BATAS_DAFTAR_HARIAN');
  if (batas > 0 && CC.cari('Pengguna', function (u) { return String(u.tgl_daftar).indexOf(hari) === 0 && u.metode_login === 'sandi' && u.email_terverifikasi === 'tidak'; }).length >= batas)
    throw CC.galat('RATE_LIMIT', 'Kuota pendaftaran hari ini sudah penuh. Coba lagi besok, atau masuk dengan Google.');
  var salt = CC.env.acak(16), now = CC.u.waktu();
  var u = CC.tambah('Pengguna', { id: CC.id('USR'), nama: nama, email: email, no_wa: wa || '', peran: 'siswa', status: 'aktif', tgl_daftar: now, hash_sandi: CC.env.hashSandi(sandi, salt), salt: salt, kontak_wali: CC.u.teks(p.kontak_wali, 120), email_terverifikasi: 'tidak', status_akses: 'placement_saja', metode_login: 'sandi' });
  return CC.pesanVerifikasi(email, CC.kirimVerifikasi(u));
} });

CC.daftar('auth.kirimVerifikasi', { publik: true, tulis: true, fn: function (ctx, p) {
  var email = CC.u.email(p.email), pesan = { pesan: 'Bila email terdaftar dan belum diverifikasi, tautan baru sudah dikirim.' };
  if (!email) throw CC.tolak('Email tidak valid.', { email: 'Email tidak valid' });
  var c = CC.env.cache, kk = 'verif_' + CC.u.hash(email), n = Number(c.get(kk) || 0);
  if (n >= 3) return pesan;
  c.put(kk, String(n + 1), 3600);
  var u = CC.cariEmail(email); if (!u || u.status !== 'aktif' || u.email_terverifikasi !== 'tidak') return pesan;
  var link = CC.kirimVerifikasi(u, u.google_sub ? { g: u.google_sub } : null);
  if (CC.env.demo) pesan.demo_tautan = link;
  return pesan;
} });

CC.daftar('auth.aktivasi', { publik: true, tulis: true, fn: function (ctx, p) {
  var v = CC.bacaTanda(p.t);
  if (!v || v.t !== 'v' || !v.x || v.x < CC.env.now().getTime()) throw CC.tolak('Tautan verifikasi tidak valid atau sudah kedaluwarsa. Minta tautan baru dari halaman masuk.');
  var u = CC.ambil('Pengguna', v.u);
  if (!u || String(u.email).toLowerCase() !== v.e) throw CC.tolak('Akun untuk tautan ini tidak ditemukan.');
  if (u.status !== 'aktif') throw CC.galat('FORBIDDEN', 'Akun Anda dinonaktifkan. Hubungi admin.');
  var patch = {};
  if (u.email_terverifikasi === 'tidak') patch.email_terverifikasi = 'ya';
  if (v.g && u.google_sub !== v.g) {
    var lain = CC.cari('Pengguna', function (x) { return x.google_sub === v.g && x.id !== u.id; })[0];
    if (lain) throw CC.tolak('Akun Google ini sudah tertaut ke akun lain.');
    patch.google_sub = v.g;
  }
  if (v.h && u.email_terverifikasi === 'tidak') { patch.hash_sandi = ''; patch.salt = ''; }
  if (!Object.keys(patch).length) return { sudah: true, pesan: 'Email sudah terverifikasi. Silakan masuk.' };
  var baru = CC.ubah('Pengguna', u.id, patch);
  CC.ubah('Pengguna', u.id, { metode_login: CC.metodeLogin(baru), tgl_login: CC.u.waktu() });
  if (patch.hash_sandi === '') CC.env.revoke(u.id);
  CC.catat(u.id, 'akun.verifikasi', u.id, { google: !!patch.google_sub, sandi_dihapus: patch.hash_sandi === '' });
  baru = CC.ambil('Pengguna', u.id);
  return { token: CC.buatToken(baru), me: CC.publikUser(baru), pesan: 'Email terverifikasi. Selamat datang!' };
} });

CC.daftar('auth.login', { publik: true, tulis: true, fn: function (ctx, p) {
  var email = String(p.email || '').trim().toLowerCase(), sandi = String(p.sandi || '');
  if (!email || !sandi) throw CC.tolak('Isi email dan kata sandi.');
  var batas = CC.batasPercobaan(email);
  var R = CC.env.rahasia;
  if (email === String(R.get('EMERGENCY_USER') || 'darurat') && R.get('EMERGENCY_PASS_HASH')) {
    if (!CC.env.samaAman(CC.env.hashSandi(sandi, R.get('EMERGENCY_SALT')), R.get('EMERGENCY_PASS_HASH'))) { batas.gagal(); throw CC.galat('AUTH_FAILED', 'Email atau kata sandi salah.'); }
    batas.reset(); var d = CC.uDarurat();
    return { token: CC.buatToken(d), me: d };
  }
  var u = CC.cariEmail(email);
  if (!u || !u.hash_sandi || !CC.env.samaAman(CC.env.hashSandi(sandi, u.salt), u.hash_sandi)) { batas.gagal(); throw CC.galat('AUTH_FAILED', 'Email atau kata sandi salah. Bila akun Anda dibuat lewat Google, pilih "Lanjutkan dengan Google".'); }
  if (u.status !== 'aktif') throw CC.galat('FORBIDDEN', 'Akun Anda dinonaktifkan. Hubungi admin.');
  if (u.email_terverifikasi === 'tidak') throw CC.galat('BELUM_VERIFIKASI', 'Email belum diverifikasi. Buka tautan yang kami kirim ke ' + u.email + ', atau kirim ulang tautan.', { email: u.email });
  batas.reset();
  CC.ubah('Pengguna', u.id, { tgl_login: CC.u.waktu() });
  if (CC.sinkronAksesSatu) CC.sinkronAksesSatu(CC.ambil('Pengguna', u.id));
  return { token: CC.buatToken(u), me: CC.publikUser(u) };
} });

/* ---------- Login dengan Google (PRD 5.16): ID token diverifikasi di backend, sesi tetap token HMAC aplikasi */
CC.ISS_GOOGLE = ['accounts.google.com', 'https://accounts.google.com'];
CC.verifikasiGoogle = function (cred) {
  var cid = CC.env.rahasia.get('GOOGLE_CLIENT_ID');
  if (!cid) throw CC.galat('KONFIG', 'Login Google belum diaktifkan. Admin perlu mengisi Google Client ID.');
  if (!cred || String(cred).split('.').length !== 3 || !CC.env.googleToken) throw CC.galat('AUTH_FAILED', 'Token Google tidak valid.');
  var k = CC.env.googleToken(String(cred));
  if (!k) throw CC.galat('AUTH_FAILED', 'Token Google tidak valid atau sudah kedaluwarsa. Coba lagi.');
  if (String(k.aud) !== cid) throw CC.galat('AUTH_FAILED', 'Token Google bukan untuk aplikasi ini.');
  if (CC.ISS_GOOGLE.indexOf(String(k.iss)) < 0) throw CC.galat('AUTH_FAILED', 'Penerbit token tidak dikenal.');
  if (!(Number(k.exp) * 1000 > CC.env.now().getTime())) throw CC.galat('AUTH_FAILED', 'Token Google sudah kedaluwarsa. Coba lagi.');
  if (!(k.email_verified === true || k.email_verified === 'true')) throw CC.galat('AUTH_FAILED', 'Email akun Google ini belum diverifikasi oleh Google.');
  var email = CC.u.email(k.email); if (!email || !k.sub) throw CC.galat('AUTH_FAILED', 'Akun Google tidak memberikan email.');
  /* Google berwenang atas @gmail.com dan akun Workspace (klaim hd); selain itu kepemilikan email perlu diverifikasi */
  return { sub: String(k.sub), email: email, nama: CC.u.teks(k.name || email.split('@')[0], 80), hd: String(k.hd || ''), otoritatif: /@gmail\.com$/.test(email) || !!k.hd };
};
CC.daftar('auth.google', { publik: true, kunciSendiri: true, fn: function (ctx, p) {
  var g = CC.verifikasiGoogle(p.credential);           /* panggilan jaringan di luar kunci */
  var batas = CC.batasPercobaan('google|' + g.email);
  var out = CC.tulis(function () {
    var u = CC.cari('Pengguna', function (x) { return x.google_sub === g.sub; })[0] || null, baru = false, link = '';
    if (!u) {
      var ada = CC.cariEmail(g.email);
      if (ada) {
        if (ada.google_sub && ada.google_sub !== g.sub) return { gagal: 'Email ini sudah tertaut ke akun Google lain.' };
        if (g.otoritatif) {
          var patch = { google_sub: g.sub };
          if (ada.email_terverifikasi === 'tidak') { patch.email_terverifikasi = 'ya'; patch.hash_sandi = ''; patch.salt = ''; CC.env.revoke(ada.id); }
          CC.ubah('Pengguna', ada.id, patch); u = CC.ambil('Pengguna', ada.id);
          CC.ubah('Pengguna', u.id, { metode_login: CC.metodeLogin(u) });
          CC.catat(u.id, 'akun.tautkan_google', u.id, { otoritatif: true, sandi_dihapus: patch.hash_sandi === '' });
        } else {
          link = CC.kirimVerifikasi(ada, { g: g.sub, h: ada.email_terverifikasi === 'tidak' ? 1 : 0 });
          return { verifikasi: CC.pesanVerifikasi(g.email, link) };
        }
      } else {
        if (!CC.pendaftaranTerbuka()) return { gagal: 'Akun belum terdaftar. Pendaftaran hanya lewat undangan admin.' };
        u = CC.tambah('Pengguna', { id: CC.id('USR'), nama: g.nama, email: g.email, no_wa: '', peran: 'siswa', status: 'aktif', tgl_daftar: CC.u.waktu(), email_terverifikasi: g.otoritatif ? 'ya' : 'tidak', status_akses: 'placement_saja', metode_login: 'google', google_sub: g.sub });
        baru = true;
        CC.catat(u.id, 'akun.daftar_google', u.id, { otoritatif: g.otoritatif });
        if (!g.otoritatif) return { verifikasi: CC.pesanVerifikasi(g.email, CC.kirimVerifikasi(u, { g: g.sub })) };
      }
    }
    if (u.status !== 'aktif') return { gagal: 'Akun Anda dinonaktifkan. Hubungi admin.' };
    if (u.email_terverifikasi === 'tidak') return { verifikasi: CC.pesanVerifikasi(u.email, CC.kirimVerifikasi(u, { g: g.sub })) };
    CC.ubah('Pengguna', u.id, { tgl_login: CC.u.waktu() });
    if (CC.sinkronAksesSatu) CC.sinkronAksesSatu(CC.ambil('Pengguna', u.id));
    CC.catat(u.id, 'login.google', u.id, '');
    u = CC.ambil('Pengguna', u.id);
    return { token: CC.buatToken(u), me: CC.publikUser(u), baru: baru };
  });
  if (out.gagal) { batas.gagal(); CC.tulis(function () { CC.catat('', 'login.google_ditolak', '', { email: g.email, alasan: out.gagal }); }); throw CC.galat('FORBIDDEN', out.gagal); }
  batas.reset();
  return out.verifikasi || out;
} });
CC.daftar('auth.tautGoogle', { roles: ['siswa', 'admin'], kunciSendiri: true, fn: function (ctx, p) {
  if (ctx.u.id === 'darurat') throw CC.tolak('Akun darurat tidak bisa ditautkan ke Google.');
  var g = CC.verifikasiGoogle(p.credential);
  return CC.tulis(function () {
    var u = CC.ambil('Pengguna', ctx.u.id); if (!u) throw CC.galat('AUTH_REQUIRED', 'Akun tidak ditemukan.');
    if (String(u.email).toLowerCase() !== g.email) throw CC.tolak('Gunakan akun Google dengan email yang sama dengan akun ini (' + u.email + ').');
    var lain = CC.cari('Pengguna', function (x) { return x.google_sub === g.sub && x.id !== u.id; })[0];
    if (lain) throw CC.tolak('Akun Google ini sudah tertaut ke akun lain.');
    CC.ubah('Pengguna', u.id, { google_sub: g.sub, email_terverifikasi: 'ya' });
    u = CC.ambil('Pengguna', u.id); CC.ubah('Pengguna', u.id, { metode_login: CC.metodeLogin(u) });
    CC.catat(u.id, 'akun.tautkan_google', u.id, { dari: 'profil' });
    return { me: CC.publikUser(CC.ambil('Pengguna', u.id)) };
  });
} });

CC.daftar('auth.lupa', { publik: true, fn: function (ctx, p) {
  var email = CC.u.email(p.email), pesan = 'Bila email terdaftar, tautan atur ulang sandi sudah dikirim. Periksa kotak masuk dan folder spam.';
  if (!email) throw CC.tolak('Email tidak valid.', { email: 'Email tidak valid' });
  var c = CC.env.cache, kk = 'lupa_' + CC.u.hash(email), n = Number(c.get(kk) || 0);
  if (n >= 3) return { pesan: pesan };
  c.put(kk, String(n + 1), 3600);
  var u = CC.cariEmail(email); if (!u || u.status !== 'aktif') return { pesan: pesan };
  var token = CC.env.acak(40); c.put('reset_' + CC.u.hash(token), u.id, 3600);
  var link = (CC.urlApp() || '[alamat aplikasi]') + '/#/reset?t=' + token;
  CC.env.kirim('email', u.email, 'Atur ulang kata sandi ' + CC.set('NAMA_LEMBAGA'), 'Halo ' + u.nama + ',\n\nKlik tautan berikut untuk membuat kata sandi baru (berlaku 1 jam, sekali pakai):\n' + link + '\n\nAbaikan email ini bila Anda tidak meminta.\n\n' + CC.set('NAMA_LEMBAGA'));
  return { pesan: pesan, demo_tautan: CC.env.demo ? link : undefined };
} });

CC.daftar('auth.reset', { publik: true, tulis: true, fn: function (ctx, p) {
  var token = String(p.token || ''), sandi = String(p.sandi || '');
  if (sandi.length < 8) throw CC.tolak('Kata sandi minimal 8 karakter.', { sandi: 'Minimal 8 karakter' });
  var k = 'reset_' + CC.u.hash(token), uid = CC.env.cache.get(k);
  if (!token || !uid) throw CC.tolak('Tautan sudah kedaluwarsa atau sudah dipakai. Minta tautan baru.');
  var u = CC.ambil('Pengguna', uid); if (!u) throw CC.tolak('Akun tidak ditemukan.');
  var salt = CC.env.acak(16);
  CC.ubah('Pengguna', uid, { salt: salt, hash_sandi: CC.env.hashSandi(sandi, salt), email_terverifikasi: 'ya' });
  CC.ubah('Pengguna', uid, { metode_login: CC.metodeLogin(CC.ambil('Pengguna', uid)) });
  CC.env.cache.remove(k); CC.env.revoke(uid);
  return { pesan: 'Kata sandi berhasil diganti. Silakan masuk.' };
} });

/* Boot: semua yang dibutuhkan kerangka aplikasi dalam satu panggilan */
CC.daftar('auth.boot', { roles: ['siswa', 'admin'], fn: function (ctx) {
  var u = ctx.u.id === 'darurat' ? CC.uDarurat() : CC.ambil('Pengguna', ctx.u.id);
  if (!u || u.status !== 'aktif') throw CC.galat('AUTH_REQUIRED', 'Akun tidak aktif. Silakan masuk lagi.');
  var setelan = {}; CC.SET_PUBLIK.forEach(function (k) { setelan[k] = CC.set(k); });
  var hari = CC.u.hari(), out = { me: CC.publikUser(u) || u, lembaga: CC.set('NAMA_LEMBAGA'), setelan: setelan, versi: CC.VERSI, notif: [] };
  if (u.peran === 'siswa') {
    var j = CC.jalurSiswa(u.id), tg = CC.cari('Tagihan', function (t) { return t.id_siswa === u.id && (t.status === 'terbit' || t.status === 'menunggu_verifikasi'); });
    var telat = tg.filter(function (t) { return t.status === 'terbit' && t.jatuh_tempo && t.jatuh_tempo < hari; }).length;
    var due = CC.logSiswa(u.id).filter(function (r) { return r.status !== 'selesai' && r.tgl_ulang_berikutnya <= hari; }).length;
    out.siswa = { akses: CC.aksesSiswa(u), ulang_placement: CC.infoUlangPlacement(u), lengkapi_profil: !u.no_wa, onboarding: !!j, placement: !!(j && j.tgl_placement), level: CC.lv(j ? j.level_saat_ini : ''), target: j ? j.target_ujian : '', target_label: j ? CC.TARGET[j.target_ujian] : '', target_harian: j ? CC.u.num(j.target_harian) : 0, tagihan_aktif: tg.filter(function (t) { return t.status === 'terbit'; }).length, tagihan_terlambat: telat, review_hari_ini: due };
    if (telat && String(CC.set('PENGINGAT_TAGIHAN')) === '1') out.notif.push({ jenis: 'bahaya', judul: telat + ' tagihan terlambat', teks: 'Segera lakukan pembayaran dan unggah bukti.', href: '#/tagihan' });
    if (due) out.notif.push({ jenis: 'info', judul: due + ' soal siap direview', teks: 'Jadwal spaced repetition hari ini.', href: '#/latihan' });
    if (j && !j.tgl_placement) out.notif.push({ jenis: 'info', judul: 'Placement test belum dikerjakan', teks: 'Kerjakan agar jalur belajar sesuai kemampuan.', href: '#/placement' });
    if (out.siswa.akses.status !== 'penuh') out.notif.unshift({ jenis: 'peringatan', judul: 'Akses penuh belum aktif', teks: 'Masukkan kode akses lifetime di menu Aktivasi. Placement test dan profil tetap terbuka.', href: '#/akses' });
  } else {
    var grup = {}; CC.cari('Pembayaran', function (x) { return x.status_verifikasi === 'menunggu'; }).forEach(function (x) { grup[x.grup_bayar] = 1; });
    var nv = Object.keys(grup).length, ns = CC.cari('BankSoal', function (q) { return q.status === 'menunggu_validasi'; }).length;
    out.admin = { verifikasi: nv, soal_validasi: ns, siswa_aktif: CC.cari('Pengguna', function (x) { return x.peran === 'siswa' && x.status === 'aktif'; }).length, testimoni: CC.jumlahTestiMenunggu ? CC.jumlahTestiMenunggu() : 0 };
    if (nv) out.notif.push({ jenis: 'peringatan', judul: nv + ' bukti bayar menunggu verifikasi', teks: 'Verifikasi dengan satu klik.', href: '#/admin/tagihan' });
    if (ns) out.notif.push({ jenis: 'info', judul: ns + ' soal menunggu validasi', teks: 'Soal buatan AI wajib divalidasi sebelum terbit.', href: '#/admin/soal' });
    if (out.admin.testimoni) out.notif.push({ jenis: 'info', judul: out.admin.testimoni + ' testimoni menunggu persetujuan', teks: 'Setujui agar tampil di halaman promosi.', href: '#/admin/landing?tab=testimoni' });
    if (ctx.u.id === 'darurat') out.notif.push({ jenis: 'peringatan', judul: 'Anda masuk dengan akses darurat', teks: 'Buat akun admin pribadi di menu Pengguna, lalu pakai akun itu.', href: '#/admin/siswa' });
  }
  return out;
} });

CC.daftar('auth.profil', { roles: ['siswa', 'admin'], tulis: true, fn: function (ctx, p) {
  if (ctx.u.id === 'darurat') throw CC.tolak('Akun darurat tidak punya profil. Buat akun admin pribadi.');
  var u = CC.ambil('Pengguna', ctx.u.id); if (!u) throw CC.galat('AUTH_REQUIRED', 'Akun tidak ditemukan.');
  var patch = {}, f = {};
  if (p.nama !== undefined) { patch.nama = CC.u.teks(p.nama, 80); if (patch.nama.length < 2) f.nama = 'Nama wajib diisi'; }
  if (p.no_wa !== undefined) { patch.no_wa = String(p.no_wa || '').trim() ? CC.u.hp(p.no_wa) : ''; if (String(p.no_wa || '').trim() && !patch.no_wa) f.no_wa = 'Nomor tidak valid'; }
  if (p.kontak_wali !== undefined) patch.kontak_wali = CC.u.teks(p.kontak_wali, 120);
  if (p.sandi_baru) {
    if (!CC.env.samaAman(CC.env.hashSandi(String(p.sandi_lama || ''), u.salt), u.hash_sandi)) f.sandi_lama = 'Sandi lama salah';
    if (String(p.sandi_baru).length < 8) f.sandi_baru = 'Minimal 8 karakter';
    if (!f.sandi_lama && !f.sandi_baru) { patch.salt = CC.env.acak(16); patch.hash_sandi = CC.env.hashSandi(String(p.sandi_baru), patch.salt); }
  }
  if (Object.keys(f).length) throw CC.tolak('Periksa kembali isian.', f);
  var baru = CC.ubah('Pengguna', u.id, patch), res = { me: CC.publikUser(baru) };
  if (patch.hash_sandi) { CC.env.revoke(u.id); res.token = CC.buatToken(baru); }
  return res;
} });

/* ---------- Kelola pengguna (admin) */
CC.daftar('admin.pengguna.list', { roles: ['admin'], fn: function (ctx, p) {
  var jalur = CC.peta(CC.semua('JalurBelajar')), stat = CC.peta(CC.semua('Statistik')), hari = CC.u.hari();
  var tunggak = {}; CC.semua('Tagihan').forEach(function (t) { if (t.status === 'terbit' && t.jatuh_tempo < hari) tunggak[t.id_siswa] = (tunggak[t.id_siswa] || 0) + CC.u.num(t.jumlah); });
  return CC.semua('Pengguna').filter(function (u) { return (!p.peran || u.peran === p.peran) && u.status !== 'dihapus'; }).map(function (u) {
    var j = jalur[u.id], s = stat[u.id];
    var o = CC.publikUser(u); o.tgl_login = u.tgl_login;
    if (u.peran === 'siswa') { var ak = CC.aksesSiswa(u); o.akses = ak.status; o.akses_resmi = ak.resmi; o.akses_alasan = ak.alasan; o.akses_manual = u.akses_manual || ''; o.email_terverifikasi = u.email_terverifikasi !== 'tidak'; o.level = j ? j.level_saat_ini : '-'; o.target = j ? CC.TARGET[j.target_ujian] : '-'; o.placement = !!(j && j.tgl_placement); o.sesi = s ? CC.u.num(s.total_sesi) : 0; o.aktif_terakhir = s ? s.tgl_aktif_terakhir : ''; o.tunggakan = tunggak[u.id] || 0; }
    return o;
  }).sort(function (a, b) { return String(a.nama).localeCompare(String(b.nama)); });
} });
CC.daftar('admin.pengguna.simpan', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var f = {}, nama = CC.u.teks(p.nama, 80), email = CC.u.email(p.email), wa = p.no_wa ? CC.u.hp(p.no_wa) : '', peran = p.peran === 'admin' ? 'admin' : 'siswa';
  if (nama.length < 2) f.nama = 'Nama wajib diisi'; if (!email) f.email = 'Email tidak valid'; if (p.no_wa && !wa) f.no_wa = 'Nomor tidak valid';
  var ada = CC.cariEmail(email); if (ada && ada.id !== p.id) f.email = 'Email sudah dipakai';
  if (Object.keys(f).length) throw CC.tolak('Periksa kembali isian.', f);
  var patch = { nama: nama, email: email, no_wa: wa, peran: peran, status: p.status === 'nonaktif' ? 'nonaktif' : 'aktif', kontak_wali: CC.u.teks(p.kontak_wali, 120), biaya_bulanan: p.biaya_bulanan === '' || p.biaya_bulanan === undefined ? '' : CC.u.num(p.biaya_bulanan), catatan: CC.u.teks(p.catatan, 300) };
  var sandiAwal = '';
  if (p.id) {
    var u = CC.ambil('Pengguna', p.id); if (!u) throw CC.tolak('Pengguna tidak ditemukan.');
    if (p.id === ctx.u.id && patch.status === 'nonaktif') throw CC.tolak('Tidak bisa menonaktifkan akun sendiri.');
    CC.ubah('Pengguna', p.id, patch);
    if (patch.status === 'nonaktif' || patch.peran !== u.peran) CC.env.revoke(p.id);
    return { id: p.id };
  }
  sandiAwal = CC.env.acak(10); var salt = CC.env.acak(16);
  patch.id = CC.id('USR'); patch.salt = salt; patch.hash_sandi = CC.env.hashSandi(sandiAwal, salt); patch.tgl_daftar = CC.u.waktu();
  patch.email_terverifikasi = 'ya'; patch.metode_login = 'sandi'; if (peran === 'siswa') patch.status_akses = 'placement_saja';
  CC.tambah('Pengguna', patch);
  return { id: patch.id, sandi_awal: sandiAwal };
} });
CC.daftar('admin.pengguna.resetSandi', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var u = CC.ambil('Pengguna', p.id); if (!u) throw CC.tolak('Pengguna tidak ditemukan.');
  var s = CC.env.acak(10), salt = CC.env.acak(16);
  CC.ubah('Pengguna', u.id, { salt: salt, hash_sandi: CC.env.hashSandi(s, salt) }); CC.env.revoke(u.id);
  return { sandi_baru: s };
} });

/* ---------- Antrean notifikasi (dikirim di luar lock oleh notif.kuras / pemicu) */
CC.antreNotif = function (o) {
  if (String(CC.set('NOTIF_AKTIF')) !== '1' && o.jenis !== 'kwitansi' && o.jenis !== 'verifikasi') return 0;
  var kanal = o.kanal ? [o.kanal] : CC.setDaftar('KANAL_NOTIF'), u = CC.ambil('Pengguna', o.id_siswa), n = 0;
  if (!u) return 0;
  var ada = {}; if (o.kunci) CC.semua('Notifikasi').forEach(function (r) { if (r.kunci) ada[r.kunci] = 1; });
  kanal.forEach(function (k) {
    var tujuan = k === 'wa' ? u.no_wa : u.email; if (!tujuan) return;
    var kunci = o.kunci ? o.kunci + '|' + k : ''; if (kunci && ada[kunci]) return;
    CC.tambah('Notifikasi', { id: CC.id('NTF'), id_siswa: u.id, kanal: k, jenis: o.jenis, kunci: kunci, tujuan: tujuan, subjek: o.subjek || CC.set('NAMA_LEMBAGA'), pesan: o.pesan, waktu_antri: CC.u.waktu(), status: 'antri', percobaan: 0 });
    n++;
  });
  if (n && CC.env.antre) CC.env.antre(n);
  return n;
};
CC.daftar('notif.kuras', { roles: ['siswa', 'admin'], kunciSendiri: true, fn: function () { return CC.kurasNotif(15); } });
CC.kurasNotif = function (maks) {
  var c = CC.env.cache; if (c.get('kuras_jalan')) return { dikirim: 0, lewati: true };
  c.put('kuras_jalan', '1', 120);
  try {
    var antri = CC.cari('Notifikasi', function (r) { return r.status === 'antri' && CC.u.num(r.percobaan) < 3; }).slice(0, maks || 15), hasil = [];
    antri.forEach(function (r) {
      var res; try { res = CC.env.kirim(r.kanal, r.tujuan, r.subjek, r.pesan); } catch (e) { res = { ok: false, galat: String(e.message || e) }; }
      hasil.push({ id: r.id, ok: !!(res && res.ok), galat: res && res.galat ? String(res.galat).slice(0, 200) : '', percobaan: CC.u.num(r.percobaan) + 1 });
    });
    if (hasil.length) CC.tulis(function () {
      hasil.forEach(function (h) { CC.ubah('Notifikasi', h.id, { status: h.ok ? 'terkirim' : (h.percobaan >= 3 ? 'gagal' : 'antri'), waktu_kirim: CC.u.waktu(), percobaan: h.percobaan, galat: h.galat }); });
    });
    return { dikirim: hasil.filter(function (h) { return h.ok; }).length, gagal: hasil.filter(function (h) { return !h.ok; }).length };
  } finally { c.remove('kuras_jalan'); }
};
CC.daftar('admin.notif.list', { roles: ['admin'], fn: function (ctx, p) {
  var nama = {}; CC.semua('Pengguna').forEach(function (u) { nama[u.id] = u.nama; });
  return CC.semua('Notifikasi').slice(-300).reverse().map(function (r) { return { id: r.id, nama: nama[r.id_siswa] || r.id_siswa, kanal: r.kanal, jenis: r.jenis, waktu: r.waktu_kirim || r.waktu_antri, status: r.status, galat: r.galat, pesan: r.pesan }; });
} });
CC.daftar('admin.notif.ulang', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var r = CC.ambil('Notifikasi', p.id); if (!r) throw CC.tolak('Notifikasi tidak ditemukan.');
  CC.ubah('Notifikasi', r.id, { status: 'antri', percobaan: 0, galat: '' }); if (CC.env.antre) CC.env.antre(1);
  return { ok: true };
} });

/* ---------- Reset progres & hapus siswa (v1.4.0). Wajib mengetik nama siswa persis sebagai konfirmasi.
 * Data belajar dihapus. Tagihan LUNAS & pembayaran TERVERIFIKASI (dasar kwitansi dan laporan keuangan) selalu disimpan;
 * bila ada, akun tidak dihapus fisik melainkan dianonimkan (status "dihapus", tidak bisa masuk, email/WA/sandi dikosongkan). */
CC.TABEL_BELAJAR = ['ProfilKemampuan', 'JalurBelajar', 'Progres', 'LogKesalahan', 'Statistik', 'RiwayatAI', 'KuotaAI', 'SoalSiswa', 'Ujian', 'Jawaban', 'ProgresKana'];
CC.siswaUntukHapus = function (p) {
  var u = CC.ambil('Pengguna', p.id_siswa); if (!u || u.peran !== 'siswa' || u.status === 'dihapus') throw CC.tolak('Siswa tidak ditemukan.');
  if (String(p.konfirmasi || '').trim().toLowerCase() !== String(u.nama || '').trim().toLowerCase()) throw CC.tolak('Ketik nama siswa persis untuk konfirmasi.', { konfirmasi: 'Harus sama dengan: ' + u.nama });
  return u;
};
CC.hapusDataBelajar = function (uid, tabel) {
  var hasil = {};
  tabel.forEach(function (t) { var ids = CC.cari(t, function (r) { return (r.id_siswa || r.siswa_id) === uid; }).map(function (r) { return r.id; }); if (ids.length) hasil[t] = CC.hapusBaris(t, ids); });
  return hasil;
};
CC.daftar('admin.siswa.ringkasHapus', { roles: ['admin'], fn: function (ctx, p) {
  var u = CC.ambil('Pengguna', p.id_siswa); if (!u || u.peran !== 'siswa') throw CC.tolak('Siswa tidak ditemukan.');
  var n = function (t) { return CC.cari(t, function (r) { return r.id_siswa === u.id; }).length; };
  var lunas = CC.cari('Tagihan', function (t) { return t.id_siswa === u.id && t.status === 'lunas'; }).length;
  return { nama: u.nama, sesi: n('Ujian'), jawaban: n('Jawaban'), progres: n('Progres'), remedial: n('LogKesalahan'), tagihan_lunas: lunas, tagihan_lain: n('Tagihan') - lunas, pembayaran: n('Pembayaran') };
} });
CC.daftar('admin.siswa.reset', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var u = CC.siswaUntukHapus(p), hasil = CC.hapusDataBelajar(u.id, CC.TABEL_BELAJAR);
  CC.ubah('Pengguna', u.id, { tgl_placement_terakhir: '' });
  var total = Object.keys(hasil).reduce(function (a, k) { return a + hasil[k]; }, 0);
  CC.catat(ctx.u.id, 'siswa.reset', u.id, { nama: u.nama, baris: total, rincian: hasil });
  return { baris: total, rincian: hasil, pesan: 'Progres ' + u.nama + ' direset (' + total + ' baris data belajar dihapus). Siswa memulai lagi dari pilihan tujuan & placement test. Akun dan tagihan tetap.' };
} });
CC.daftar('admin.siswa.hapus', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var u = CC.siswaUntukHapus(p), uid = u.id;
  var hasil = CC.hapusDataBelajar(uid, CC.TABEL_BELAJAR.concat(['Notifikasi', 'PotonganTagihan', 'LogAI']));
  var simpanTagihan = {}, bayarSah = CC.cari('Pembayaran', function (x) { return x.id_siswa === uid && x.status_verifikasi === 'terverifikasi'; });
  bayarSah.forEach(function (x) { simpanTagihan[x.id_tagihan] = 1; });
  var tg = CC.cari('Tagihan', function (t) { return t.id_siswa === uid && t.status !== 'lunas' && !simpanTagihan[t.id]; }).map(function (t) { return t.id; });
  var by = CC.cari('Pembayaran', function (x) { return x.id_siswa === uid && x.status_verifikasi !== 'terverifikasi'; }).map(function (x) { return x.id; });
  if (tg.length) hasil.Tagihan = CC.hapusBaris('Tagihan', tg);
  if (by.length) hasil.Pembayaran = CC.hapusBaris('Pembayaran', by);
  var arsip = CC.cari('Tagihan', function (t) { return t.id_siswa === uid; }).length + bayarSah.length > 0;
  if (arsip) CC.ubah('Pengguna', uid, { status: 'dihapus', email: 'dihapus-' + String(uid).toLowerCase() + '@nalar.invalid', no_wa: '', kontak_wali: '', hash_sandi: '', salt: '', google_sub: '', metode_login: '', akses_manual: '', catatan: 'Dihapus admin ' + CC.u.waktu() + '. Nama disimpan hanya untuk kwitansi & laporan keuangan.' });
  else CC.hapusBaris('Pengguna', [uid]);
  if (CC.env.revoke) CC.env.revoke(uid);
  var total = Object.keys(hasil).reduce(function (a, k) { return a + hasil[k]; }, 0);
  CC.catat(ctx.u.id, 'siswa.hapus', uid, { nama: u.nama, baris: total, rincian: hasil, arsip_keuangan: arsip });
  return { baris: total, arsip_keuangan: arsip, pesan: u.nama + ' dihapus (' + total + ' baris data).' + (arsip ? ' Tagihan lunas & pembayaran terverifikasi disimpan untuk kwitansi dan laporan keuangan; akun dinonaktifkan permanen.' : '') };
} });

/* =====================================================================
 * Logika_Akses — status akses siswa (placement_saja / penuh), Mode Demo,
 * penegakan "akses_terkunci" di backend, sinkron harian dengan tagihan,
 * dan ubah akses manual oleh admin (tercatat di LogAktivitas). PRD 5.17.
 * v1.6.0: akses lifetime lewat kode unik (1 kode = 1 akun, sekali pakai, tanpa langganan).
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) ? CC : {};
CC.A = CC.A || {}; CC.daftar = CC.daftar || function (n, d) { CC.A[n] = d; };

CC.modeDemo = function () { return String(CC.set('MODE_DEMO') || '').toLowerCase() !== 'nonaktif'; };
CC.TAGIHAN_BELUM_LUNAS = { terbit: 1, menunggu_verifikasi: 1 };
/* Tagihan yang lewat jatuh tempo dan belum lunas (tanpa masa tenggang) */
CC.tunggakanSiswa = function (uid) {
  var hari = CC.u.hari();
  return CC.cari('Tagihan', function (t) { return t.id_siswa === uid && CC.TAGIHAN_BELUM_LUNAS[t.status] && t.jatuh_tempo && t.jatuh_tempo < hari; });
};
/* Status akses resmi (mengabaikan Mode Demo) — dasar sinkron & laporan admin */
CC.aksesResmi = function (u) {
  if (!u || u.peran !== 'siswa') return { status: 'penuh', alasan: 'admin' };
  if (u.akses_manual === 'penuh' || u.akses_manual === 'placement_saja') return { status: u.akses_manual, alasan: 'manual' };
  if (CC.kodeSiswa(u.id)) return { status: 'penuh', alasan: 'kode' };          /* v1.6.0: kode lifetime mengalahkan tagihan lama */
  var tg = CC.tunggakanSiswa(u.id);
  if (tg.length) return { status: 'placement_saja', alasan: 'tunggakan', tunggakan: tg.length };
  if (u.status_akses === 'penuh') return { status: 'penuh', alasan: 'lunas' };
  if (!u.status_akses) {
    /* akun lama (sebelum v1.1): penuh bila pernah melunasi tagihan */
    var lunas = CC.cari('Tagihan', function (t) { return t.id_siswa === u.id && t.status === 'lunas'; }).length;
    if (lunas) return { status: 'penuh', alasan: 'lunas' };
  }
  return { status: 'placement_saja', alasan: 'belum_bayar' };
};
/* Status akses efektif yang dipakai aplikasi (Mode Demo membuka semua) */
CC.aksesSiswa = function (uOrId) {
  var u = typeof uOrId === 'string' ? (uOrId === 'darurat' ? CC.uDarurat() : CC.ambil('Pengguna', uOrId)) : uOrId;
  var key = 'akses_' + (u ? u.id : '');
  if (CC._m[key]) return CC._m[key];
  var r = CC.aksesResmi(u), demo = CC.modeDemo() && u && u.peran === 'siswa';
  var out = { status: demo ? 'penuh' : r.status, resmi: r.status, alasan: demo ? 'mode_demo' : r.alasan, demo: !!demo, tunggakan: r.tunggakan || 0 };
  CC._m[key] = out;
  return out;
};
CC.PESAN_TERKUNCI = 'Akses penuh aktif setelah kode akses dimasukkan.';
CC.cekAkses = function (uid) {
  var a = CC.aksesSiswa(uid);
  if (a.status !== 'penuh') throw CC.galat('akses_terkunci', CC.PESAN_TERKUNCI + ' Buka menu Aktivasi.', { alasan: a.alasan });
  return a;
};

/* Sinkron status_akses tersimpan dengan tagihan (pemicu harian, juga dipanggil saat login) */
CC.sinkronAksesSatu = function (u) {
  if (!u || u.peran !== 'siswa') return false;
  var r = CC.aksesResmi(u);
  if (u.akses_manual || u.status_akses === r.status) return false;
  CC.ubah('Pengguna', u.id, { status_akses: r.status });
  CC.catat('sistem', 'akses.otomatis', u.id, { dari: u.status_akses || '(kosong)', ke: r.status, alasan: r.alasan });
  return true;
};
CC.sinkronAkses = function () {
  var n = 0;
  CC.cari('Pengguna', function (u) { return u.peran === 'siswa'; }).forEach(function (u) { if (CC.sinkronAksesSatu(u)) n++; });
  return { diubah: n };
};
CC.daftar('akses.sinkron', { roles: ['admin'], tulis: true, fn: function () { return CC.sinkronAkses(); } });

/* Admin: ubah akses siswa secara manual (kasus khusus) — tercatat */
CC.daftar('admin.akses.simpan', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var u = CC.ambil('Pengguna', p.id); if (!u || u.peran !== 'siswa') throw CC.tolak('Siswa tidak ditemukan.');
  var m = p.akses_manual === 'penuh' || p.akses_manual === 'placement_saja' ? p.akses_manual : '';
  var alasan = CC.u.teks(p.alasan, 200);
  if (m && !alasan) throw CC.tolak('Tulis alasan perubahan akses.', { alasan: 'Wajib diisi untuk ubah manual' });
  var dari = u.akses_manual || 'otomatis';
  CC.ubah('Pengguna', u.id, m ? { akses_manual: m, status_akses: m } : { akses_manual: '' });
  if (!m) CC.sinkronAksesSatu(CC.ambil('Pengguna', u.id));
  CC.catat(ctx.u.id, 'akses.manual', u.id, { dari: dari, ke: m || 'otomatis', alasan: alasan });
  CC._m = {};
  return { akses: CC.aksesSiswa(u.id) };
} });
CC.daftar('admin.log.list', { roles: ['admin'], fn: function (ctx, p) {
  var nama = {}; CC.semua('Pengguna').forEach(function (u) { nama[u.id] = u.nama; });
  return CC.env.db.tail('LogAktivitas', 300).filter(function (r) { return !p.aksi || String(r.aksi).indexOf(p.aksi) === 0; }).reverse().map(function (r) {
    return { waktu: r.waktu, oleh: r.id_pengguna === 'sistem' ? 'Sistem' : (nama[r.id_pengguna] || r.id_pengguna), aksi: r.aksi, target: nama[r.id_target] || r.id_target, detail: CC.u.json(r.detail, r.detail) };
  });
} });


/* =====================================================================
 * v1.6.0 — Kode akses lifetime
 * - Admin membuat kode sekaligus (1–500) lalu mengirimkannya ke pembeli. Tidak ada tagihan bulanan,
 *   verifikasi bukti, atau pengingat.
 * - Siswa memasukkan kode di menu Aktivasi: kode langsung terkunci ke akun itu (sekali pakai) dan
 *   akses penuh aktif selamanya.
 * - Salah memasukkan kode 5× → input dikunci 15 menit (melindungi dari tebak-tebakan).
 * ===================================================================== */
CC.HURUF_KODE = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';        /* tanpa 0/O/1/I agar tidak tertukar */
CC.KODE_BATAS_SALAH = 5; CC.KODE_KUNCI_DETIK = 900;
CC.normalKode = function (v) {
  var s = String(v || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
  if (s.indexOf('NLA') === 0) s = s.slice(3);
  s = s.replace(/O/g, '0').replace(/I/g, '1');
  return s.length === 8 ? 'NLA-' + s.slice(0, 4) + '-' + s.slice(4) : '';
};
CC.petaKodeSiswa = function () {
  if (!CC._m.kodeSiswa) { var m = {}; CC.semua('KodeAkses').forEach(function (k) { if (k.status === 'dipakai' && k.dipakai_oleh) m[k.dipakai_oleh] = k; }); CC._m.kodeSiswa = m; }
  return CC._m.kodeSiswa;
};
CC.kodeSiswa = function (uid) { try { return CC.petaKodeSiswa()[uid] || null; } catch (e) { return null; } };
CC.buatKode = function (ada) {
  for (var coba = 0; coba < 50; coba++) {
    var acak = String(CC.env.acak(40)).toUpperCase(), s = '';
    for (var i = 0; i < acak.length && s.length < 8; i++) if (CC.HURUF_KODE.indexOf(acak.charAt(i)) >= 0) s += acak.charAt(i);
    if (s.length < 8) continue;
    var kode = 'NLA-' + s.slice(0, 4) + '-' + s.slice(4);
    if (!ada[kode]) { ada[kode] = 1; return kode; }
  }
  throw CC.tolak('Gagal membuat kode unik. Coba lagi.');
};
CC.hargaLifetime = function () { return CC.u.num(CC.set('HARGA_LIFETIME'), 75000); };

/* Siswa: status aktivasi + cara membeli */
CC.daftar('aktivasi.data', { roles: ['siswa'], fn: function (ctx) {
  var u = CC.ambil('Pengguna', ctx.u.id), a = CC.aksesSiswa(u), k = CC.kodeSiswa(ctx.u.id);
  var lama = CC.cari('Tagihan', function (t) { return t.id_siswa === ctx.u.id; }).length;
  return {
    akses: a, kode: k ? { kode: k.id, dipakai_pada: k.dipakai_pada } : null, harga: CC.hargaLifetime(),
    cara_beli: CC.set('CARA_BELI'), rekening: CC.set('INFO_REKENING'), cs_wa: CC.set('CS_WA'), tagihan_lama: lama
  };
} });
/* Siswa: tukar kode. Sekali pakai; kode yang sama dimasukkan lagi oleh pemiliknya tetap berhasil. */
CC.daftar('akses.tukarKode', { roles: ['siswa'], tulis: true, fn: function (ctx, p) {
  var uid = ctx.u.id, kc = 'kodegagal_' + uid, cat = {};
  try { cat = JSON.parse(CC.env.cache.get(kc) || '{}') || {}; } catch (e) { cat = {}; }
  var kini = CC.env.now().getTime();
  if (cat.sampai && cat.sampai > kini) throw CC.galat('TERKUNCI', 'Terlalu banyak kode salah. Coba lagi dalam ' + Math.ceil((cat.sampai - kini) / 60000) + ' menit.');
  var kode = CC.normalKode(p.kode);
  var r = kode ? CC.ambil('KodeAkses', kode) : null;
  if (r && r.status === 'dipakai' && r.dipakai_oleh === uid) return { akses: CC.aksesSiswa(uid), kode: r.id, baru: false };
  if (!r || r.status !== 'tersedia') {
    cat.n = (cat.n || 0) + 1;
    if (cat.n >= CC.KODE_BATAS_SALAH) { cat = { n: 0, sampai: kini + CC.KODE_KUNCI_DETIK * 1000 }; }
    CC.env.cache.put(kc, JSON.stringify(cat), CC.KODE_KUNCI_DETIK);
    var sisa = CC.KODE_BATAS_SALAH - (cat.n || 0);
    throw CC.tolak(!kode ? 'Format kode tidak dikenali. Contoh: NLA-7KQ2-M9XF.' : 'Kode tidak ditemukan atau sudah dipakai.' + (cat.sampai ? ' Input dikunci 15 menit.' : sisa <= 2 ? ' Sisa ' + sisa + '× percobaan.' : ''), { kode: 'Periksa lagi kodenya' });
  }
  var lain = CC.kodeSiswa(uid);
  if (lain) return { akses: CC.aksesSiswa(uid), kode: lain.id, baru: false, catatan: 'Akun ini sudah aktif lifetime. Kode baru tidak dipakai.' };
  var now = CC.u.waktu();
  CC.ubah('KodeAkses', kode, { status: 'dipakai', dipakai_oleh: uid, dipakai_pada: now });
  var u = CC.ambil('Pengguna', uid);
  if (u) CC.ubah('Pengguna', uid, { status_akses: 'penuh' });
  CC.catat(uid, 'akses.kode', uid, { kode: kode });
  CC.env.cache.put(kc, '{}', 60);
  CC._m = {};
  return { akses: CC.aksesSiswa(uid), kode: kode, baru: true };
} });

/* Admin: daftar, buat, batalkan */
CC.daftar('admin.kode.list', { roles: ['admin'], fn: function (ctx, p) {
  var nama = {}; CC.semua('Pengguna').forEach(function (u) { nama[u.id] = u.nama + (u.email ? ' · ' + u.email : ''); });
  var semua = CC.semua('KodeAkses'), st = p.status || '';
  var q = String(p.q || '').toLowerCase();
  var rows = semua.filter(function (k) { return (!st || k.status === st) && (!q || (k.id + ' ' + (k.catatan || '') + ' ' + (k.batch || '') + ' ' + (nama[k.dipakai_oleh] || '')).toLowerCase().indexOf(q) >= 0); })
    .sort(function (a, b) { return String(b.dibuat_pada).localeCompare(String(a.dibuat_pada)) || String(a.id).localeCompare(String(b.id)); });
  var hitung = { tersedia: 0, dipakai: 0, dibatalkan: 0 }; semua.forEach(function (k) { hitung[k.status] = (hitung[k.status] || 0) + 1; });
  return {
    hitung: hitung, total: semua.length, harga: CC.hargaLifetime(),
    kode: rows.slice(0, 1000).map(function (k) { return { kode: k.id, status: k.status, batch: k.batch, catatan: k.catatan, dibuat: k.dibuat_pada, siswa: k.dipakai_oleh ? (nama[k.dipakai_oleh] || k.dipakai_oleh) : '', id_siswa: k.dipakai_oleh || '', dipakai: k.dipakai_pada }; })
  };
} });
CC.daftar('admin.kode.buat', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var n = Math.round(CC.u.num(p.jumlah, 0)); if (!(n >= 1 && n <= 500)) throw CC.tolak('Jumlah kode 1–500 sekali buat.', { jumlah: '1–500' });
  var ada = {}; CC.semua('KodeAkses').forEach(function (k) { ada[k.id] = 1; });
  var now = CC.u.waktu(), batch = 'B' + now.replace(/\D/g, '').slice(2, 12), catatan = CC.u.teks(p.catatan, 120), baru = [];
  for (var i = 0; i < n; i++) baru.push({ id: CC.buatKode(ada), status: 'tersedia', batch: batch, catatan: catatan, dibuat_oleh: ctx.u.id, dibuat_pada: now, dipakai_oleh: '', dipakai_pada: '' });
  CC.tambahBanyak('KodeAkses', baru);
  CC.catat(ctx.u.id, 'kode.buat', batch, { jumlah: n, catatan: catatan });
  return { batch: batch, kode: baru.map(function (k) { return k.id; }) };
} });
CC.daftar('admin.kode.batal', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var k = CC.ambil('KodeAkses', CC.normalKode(p.kode)); if (!k) throw CC.tolak('Kode tidak ditemukan.');
  if (k.status !== 'tersedia') throw CC.tolak('Hanya kode yang belum dipakai yang bisa dibatalkan.');
  CC.ubah('KodeAkses', k.id, { status: 'dibatalkan' });
  CC.catat(ctx.u.id, 'kode.batal', k.id, {});
  return { kode: k.id, status: 'dibatalkan' };
} });

/* =====================================================================
 * Logika_Ringkasan — dashboard siswa, jalur belajar, latihan per bagian,
 * jadwal, laporan perkembangan (grafik + tabel), dan ekspor PDF.
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) ? CC : {};
CC.A = CC.A || {}; CC.daftar = CC.daftar || function (n, d) { CC.A[n] = d; };
CC.STRATEGI = {
  hiragana: 'Baca 10 hiragana dengan suara keras, lalu tulis ulang tanpa melihat.',
  katakana: 'Latih katakana lewat kata serapan: nama makanan dan negara.',
  kotoba: 'Ulangi kartu kotoba 10 menit, ucapkan, lalu buat satu kalimat tiap kata.',
  bunpou: 'Fokus partikel は・が・を・に. Kerjakan 10 soal isian lalu baca penjelasannya.',
  kanji: 'Pelajari 5 kanji per hari: bacaan kun, on, dan satu contoh kata.',
  dokkai: 'Baca satu pengumuman pendek. Tandai kata kerja, waktu, dan tempat.',
  choukai: 'Dengarkan dialog dua kali: pertama inti, kedua detail angka dan tempat.',
  situasi: 'Latih ungkapan konbini, stasiun, dan klinik dengan bermain peran.'
};
CC.KOMP_LEVEL = { N5: ['kotoba', 'bunpou', 'kanji', 'choukai', 'dokkai', 'situasi'], N4: ['kotoba', 'bunpou', 'kanji', 'choukai', 'dokkai', 'situasi'], N3: ['kotoba', 'bunpou', 'kanji', 'choukai', 'dokkai'] };
CC.HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

CC.rencanaMingguan = function (level, target, profil, menitHarian) {
  var komp = CC.KOMP_LEVEL[level] || CC.KOMP_LEVEL.N5, bobot = CC.BOBOT[target] || CC.BOBOT.UMUM;
  komp = komp.filter(function (k) { return (bobot[k] || 1) >= 0.5; });
  var w = komp.map(function (k) { return (bobot[k] || 1) * (1 + (100 - CC.skorKomp(profil, k)) / 100); }), tw = w.reduce(function (a, b) { return a + b; }, 0) || 1;
  var total = (Number(menitHarian) || 25) * 7;
  return komp.map(function (k, i) { return { k: k, label: CC.LABEL_KOMP[k], jam: Math.max(0.5, Math.round(total * w[i] / tw / 30) / 2) }; });
};
CC.jadwalHariIni = function (uid, j, stJ, log, progres) {
  var jam = String(j.jam_belajar || CC.set('JAM_BELAJAR')), hm = jam.split(':'), m0 = (+hm[0] || 19) * 60 + (+hm[1] || 0), hari = CC.u.hari(), item = [];
  var due = log.filter(function (r) { return r.status !== 'selesai' && r.tgl_ulang_berikutnya <= hari; });
  var cur = stJ.sekarang ? CC.petaBab()[stJ.sekarang] : null, pr = cur ? progres[cur.id] : null, th = pr ? pr.tahap : [];
  function tambah(judul, ikon, href, menit) { var h = Math.floor(m0 / 60) % 24, mm = m0 % 60; item.push({ judul: judul, ikon: ikon, href: href, jam: CC.u.pad(h) + ':' + CC.u.pad(mm) }); m0 += menit; }
  if (due.length) tambah('Review ' + due.length + ' soal (spaced repetition)', 'repeat', '#/kerjakan?jenis=review', 10);
  if (cur) {
    var iCur = stJ.daftar.map(function (x) { return x.id; }).indexOf(cur.id), adaSblm = stJ.daftar.slice(0, Math.max(0, iCur)).some(function (x) { return x.st === 'dikuasai' || x.st === 'ulang'; });
    var berikut = CC.TAHAP.filter(function (t) { return th.indexOf(t.id) < 0 && t.id !== 'kaiwa' && t.id !== 'remedial' && (t.id !== 'retensi' || adaSblm); })[0];
    tambah((berikut ? berikut.label + ' · ' : 'Lanjut · ') + cur.judul_bab, 'book', '#/bab/' + cur.id, 25);
  }
  var aktif = log.filter(function (r) { return r.status !== 'selesai'; });
  if (aktif.length) {
    var hit = {}; aktif.forEach(function (r) { hit[r.kompetensi] = (hit[r.kompetensi] || 0) + 1; });
    var k = Object.keys(hit).sort(function (a, b) { return hit[b] - hit[a]; })[0];
    tambah('Remedial ' + (CC.LABEL_KOMP[k] || k), 'target', '#/kerjakan?jenis=remedial&kompetensi=' + k, 15);
  }
  if (item.length < 3) tambah('Latihan kanji 10 soal', 'pen', '#/kerjakan?jenis=bagian&bagian=moji_goi', 10);
  return item;
};

CC.daftar('dash.data', { roles: ['siswa', 'admin'], fn: function (ctx, p) {
  var uid = CC.siswaId(ctx, p), j = CC.jalurSiswa(uid);
  if (!j) return { onboarding: false, akses: CC.aksesSiswa(uid) };
  var progres = CC.progresSiswa(uid), stJ = CC.statusJalur(uid, j, progres), profil = CC.profil(uid), s = CC.statSiswa(uid), log = CC.logSiswa(uid), pb = CC.petaBab();
  var level = CC.lv(j.level_saat_ini), perLevel = {};
  stJ.daftar.forEach(function (x) { var o = perLevel[x.b.level] = perLevel[x.b.level] || { total: 0, tuntas: 0 }; o.total++; if (x.st === 'dikuasai' || x.st === 'dilewati') o.tuntas++; });
  function garis(fn) { var g = s.riwayat.filter(fn).slice(-8).map(function (r) { return r.n; }); return g.length > 1 ? g : [40, 55, 50, 62, 70]; }
  var lv = perLevel[level] || { total: 0, tuntas: 0 };
  var komps = Object.keys(profil).filter(function (k) { return profil[k].jumlah > 0; }).sort(function (a, b) { return profil[a].skor - profil[b].skor; });
  var lemah = komps[0] || 'kotoba', kuat = komps[komps.length - 1];
  var retensi = Object.keys(progres).map(function (k) { return progres[k].nilai_retensi; }).filter(function (v) { return v !== '' && v !== undefined; }).map(Number);
  var kartu = [
    { judul: 'Penguasaan ' + level, label: lv.tuntas + '/' + lv.total + ' bab', persen: lv.total ? Math.round(lv.tuntas / lv.total * 100) : 0, garis: garis(function (r) { return r.j === 'evaluasi' || r.j === 'latihan'; }), strategi: stJ.sekarang ? 'Selesaikan ' + pb[stJ.sekarang].judul_bab + ' sampai evaluasi ≥ ' + CC.set('AMBANG_LULUS') + '%.' : 'Semua bab level ini tuntas.', warna: 'peach' },
    { judul: 'Kompetensi terlemah', label: CC.LABEL_KOMP[lemah], persen: profil[lemah] ? profil[lemah].skor : 0, garis: garis(function (r) { return r.k === lemah; }), strategi: CC.STRATEGI[lemah], warna: 'lavender' },
    { judul: 'Retensi materi', label: retensi.length + ' tes', persen: retensi.length ? Math.round(CC.u.rata(retensi)) : 0, garis: garis(function (r) { return r.j === 'retensi' || r.j === 'review'; }), strategi: 'Tes retensi otomatis di awal setiap bab menjaga materi lama tetap diingat.', warna: 'pink' }
  ];
  if (kuat && kuat !== lemah) kartu.push({ judul: 'Kompetensi terkuat', label: CC.LABEL_KOMP[kuat], persen: profil[kuat].skor, garis: garis(function (r) { return r.k === kuat; }), strategi: 'Pertahankan dengan review berkala 15%.', warna: 'blue' });
  /* kursus populer: bab terbit yang paling banyak dikerjakan, rating = nilai rata-rata seluruh siswa / 20 */
  var nilaiBab = {}, hitungBab = {};
  CC.semua('Progres').forEach(function (r) { hitungBab[r.id_bab] = (hitungBab[r.id_bab] || 0) + 1; if (r.nilai_evaluasi !== '') { var x = nilaiBab[r.id_bab] = nilaiBab[r.id_bab] || []; x.push(CC.u.num(r.nilai_evaluasi)); } });
  var bisa = stJ.daftar.filter(function (x) { return x.st === 'sekarang' || x.st === 'dikuasai' || x.st === 'ulang' || x.st === 'dilewati'; });
  var populer = bisa.slice().sort(function (a, b) { return (hitungBab[b.id] || 0) - (hitungBab[a.id] || 0) || (a.st === 'sekarang' ? -1 : 1); }).slice(0, 3).map(function (x) {
    var n = nilaiBab[x.id]; return { id: x.id, judul: x.b.judul_bab, level: x.b.level, komp: x.b.kompetensi_utama, rating: n && n.length ? Math.round(CC.u.rata(n) / 20 * 10) / 10 : null, siswa: hitungBab[x.id] || 0, st: x.st };
  });
  var rencana = {}; CC.LEVEL.forEach(function (l) { rencana[l] = CC.rencanaMingguan(l, j.target_ujian, profil, j.menit_harian); });
  var cur = stJ.sekarang ? pb[stJ.sekarang] : null, prc = cur ? progres[cur.id] : null;
  var tuntas = stJ.daftar.filter(function (x) { return x.st === 'dikuasai'; }).length;
  var hari = CC.u.hari(), menitHariIni = s.menit[hari] || 0, targetMenit = CC.u.num(j.menit_harian, 25) || 25;
  var rek = [];
  if (!j.tgl_placement) rek.push('Kerjakan placement test agar jalurmu sesuai kemampuan.');
  var dueN = log.filter(function (r) { return r.status !== 'selesai' && r.tgl_ulang_berikutnya <= hari; }).length;
  if (dueN) rek.push('Ada ' + dueN + ' soal yang jadwal review-nya hari ini. Kerjakan dulu sebelum materi baru.');
  if (profil[lemah] && profil[lemah].jumlah) rek.push(CC.LABEL_KOMP[lemah] + ' masih ' + profil[lemah].skor + '%. ' + CC.STRATEGI[lemah]);
  if (j.tgl_ujian) { var sisa = CC.u.selisihHari(hari, j.tgl_ujian); if (sisa >= 0) rek.push(sisa + ' hari menuju ' + CC.TARGET[j.target_ujian] + '. Target harian: ' + j.target_harian + ' unit.'); }
  return {
    onboarding: true, placement: !!j.tgl_placement, level: level, target: j.target_ujian, target_label: CC.TARGET[j.target_ujian], target_harian: CC.u.num(j.target_harian),
    kartu: kartu, populer: populer, rencana: rencana, jadwal: CC.jadwalHariIni(uid, j, stJ, log, progres),
    sorotan: cur ? { id: cur.id, judul: cur.judul_bab, deskripsi: cur.deskripsi, level: cur.level, persen: prc ? CC.u.num(prc.persen) : 0, komp: cur.kompetensi_utama } : null,
    jam: Math.round(s.total_menit / 6) / 10, pelajaran: tuntas, pencapaian: { tuntas: tuntas, streak: s.streak, soal: s.total_soal, akurasi: s.total_soal ? Math.round(s.total_benar / s.total_soal * 100) : 0 },
    harian: { menit: menitHariIni, target: targetMenit, persen: Math.min(100, Math.round(menitHariIni / targetMenit * 100)) },
    rekomendasi: rek, remedial_aktif: log.filter(function (r) { return r.status !== 'selesai'; }).length,
    akses: CC.aksesSiswa(uid), ulang_placement: CC.infoUlangPlacement(CC.ambil('Pengguna', uid)), placement_hasil: CC.ringkasPlacement(uid),
    pratinjau: stJ.daftar.filter(function (x) { return x.st !== 'dilewati' && x.st !== 'dikuasai'; }).slice(0, 6).map(function (x) { return { id: x.id, judul: x.b.judul_bab, level: x.b.level, komp: x.b.kompetensi_utama, dasar: !!x.dasar }; })
  };
} });

CC.daftar('jalur.data', { roles: ['siswa', 'admin'], belajar: true, fn: function (ctx, p) {
  var uid = CC.siswaId(ctx, p), j = CC.jalurSiswa(uid); if (!j) return { onboarding: false };
  var progres = CC.progresSiswa(uid), stJ = CC.statusJalur(uid, j, progres), profil = CC.profil(uid), s = CC.statSiswa(uid), hari = CC.u.hari();
  var levelAda = []; stJ.daftar.forEach(function (x) { if (levelAda.indexOf(x.b.level) < 0) levelAda.push(x.b.level); });
  var level = p.level && levelAda.indexOf(p.level) >= 0 ? p.level : (j.level_saat_ini || levelAda[0]);
  var daftar = stJ.daftar.filter(function (x) { return x.b.level === level; }).map(function (x) {
    var pr = x.pr || {}, th = CC.u.json(pr.tahap_selesai, []);
    return { id: x.id, judul: x.b.judul_bab, deskripsi: x.b.deskripsi, nomor: x.b.nomor_bab, jenis: x.b.jenis_bab, komp: x.b.kompetensi_utama, st: x.st, dasar: !!x.dasar, persen: x.st === 'dikuasai' ? 100 : CC.u.num(pr.persen), nilai: pr.nilai_evaluasi === undefined ? '' : pr.nilai_evaluasi, tahap_ke: th.length, acuan: x.b.acuan_minna };
  });
  var sisa = j.tgl_ujian ? CC.u.selisihHari(hari, j.tgl_ujian) : null, menit = s.menit[hari] || 0, target = CC.u.num(j.menit_harian, 25) || 25;
  var rencana = CC.rencanaMingguan(level, j.target_ujian, profil, j.menit_harian);
  return {
    target: j.target_ujian, target_label: CC.TARGET[j.target_ujian], tgl_ujian: j.tgl_ujian, sisa_hari: sisa, persen_harian: Math.min(100, Math.round(menit / target * 100)),
    level: level, level_ada: levelAda, daftar: daftar, minggu: rencana, total_jam: Math.round(rencana.reduce(function (a, b) { return a + b.jam; }, 0) * 10) / 10,
    ringkas: { tuntas: stJ.daftar.filter(function (x) { return x.st === 'dikuasai'; }).length, dilewati: stJ.daftar.filter(function (x) { return x.st === 'dilewati'; }).length, total: stJ.daftar.length }, ditimpa_admin: String(j.ditimpa_admin) === '1'
  };
} });

CC.labelJatuh = function (tgl) {
  var d = CC.u.selisihHari(CC.u.hari(), tgl);
  if (d < 0) return { teks: 'Terlambat ' + (-d) + ' hari', jenis: 'telat' };
  if (d === 0) return { teks: 'Hari ini', jenis: 'hari' };
  return { teks: 'Dalam ' + d + ' hari', jenis: 'nanti' };
};
CC.daftar('praktik.data', { roles: ['siswa', 'admin'], belajar: true, fn: function (ctx, p) {
  var uid = CC.siswaId(ctx, p), j = CC.jalurSiswa(uid), profil = CC.profil(uid), ps = CC.petaSoal(), s = CC.statSiswa(uid);
  var target = String(p.target || (j ? j.target_ujian : 'N5')).toUpperCase(); if (target === 'UMUM') target = 'N5';
  var kartu = CC.BAGIAN_PRAKTIK.map(function (bg) {
    var w = 0, t = 0; bg.komp.forEach(function (k) { if (profil[k] && profil[k].jumlah) { w += profil[k].skor * profil[k].jumlah; t += profil[k].jumlah; } });
    return { id: bg.id, judul: bg.judul, ket: bg.ket, warna: bg.warna, ikon: bg.ikon, akurasi: t ? Math.round(w / t) : null };
  });
  var ada = kartu.filter(function (k) { return k.akurasi !== null; }).sort(function (a, b) { return a.akurasi - b.akurasi; });
  var rek = ada.length ? ada[0].id : 'moji_goi'; kartu.forEach(function (k) { k.rekomendasi = k.id === rek; });
  var grup = {};
  var perJalur = { JFT: 0, N5: 0, N4: 0, N3: 0 }, hariIni = CC.u.hari();
  CC.logSiswa(uid).filter(function (r) { if (r.status === 'selesai') return false; var jl = CC.jalurLog(r, ps); if (perJalur.hasOwnProperty(jl) && r.tgl_ulang_berikutnya <= hariIni) perJalur[jl]++; return jl === target; }).sort(function (a, b) { return String(a.tgl_ulang_berikutnya).localeCompare(String(b.tgl_ulang_berikutnya)); }).forEach(function (r) {
    var q = ps[r.id_soal]; if (!q) return;
    var bg = CC.BAGIAN_PRAKTIK.filter(function (b) { return b.komp.indexOf(r.kompetensi) >= 0; })[0] || CC.BAGIAN_PRAKTIK[0];
    var g = grup[bg.id] = grup[bg.id] || { id: bg.id, judul: bg.judul, komp: r.kompetensi, item: [] };
    var jt = CC.labelJatuh(r.tgl_ulang_berikutnya);
    g.item.push({ id: r.id_soal, teks: CC.polos(q.pertanyaan).slice(0, 60), salah: CC.u.num(r.jumlah_salah), jatuh: jt.teks, jenis: jt.jenis, bab: q.id_bab });
  });
  /* v1.4.0: simulasi hanya untuk jalur yang dipilih, lengkap dengan struktur sesi & aturan nilai */
  var sims = [target].map(function (g) {
    var x = s.simulasi.filter(function (r) { return r.g === g; }), l = x[x.length - 1], str = CC.strukturSimulasi(g) || { bagian: [] }, amb = CC.setJson('AMBANG_UJIAN')[g] || {}, sesi = {};
    str.bagian.forEach(function (b) { var z = sesi[b.sesi] = sesi[b.sesi] || { no: b.sesi, judul: [], judul_jp: [], soal: 0, menit: 0 }; z.judul.push(b.judul); if (b.judul_jp) z.judul_jp.push(b.judul_jp); z.soal += CC.u.num(b.soal); z.menit += CC.u.num(b.menit); });
    return { id: g, label: CC.TARGET[g], judul: str.judul, format: str.format, batas_putar: str.batas_putar, jeda_menit: str.jeda_menit, menit: str.format === 'JFT' ? str.menit : str.bagian.reduce(function (a, b) { return a + CC.u.num(b.menit); }, 0),
      sesi: Object.keys(sesi).sort().map(function (k) { var z = sesi[k]; return { no: z.no, judul: z.judul.join(' & '), judul_jp: z.judul_jp.join('・'), soal: z.soal, menit: z.menit }; }),
      nilai: g === 'JFT' ? { skala: (amb.skala || [10, 250]).join('–'), lulus: amb.lulus || 200 } : { skala: '0–180', lulus: amb.total, grup: Object.keys(amb.grup || {}).map(function (k) { return { id: k, label: { gengo: 'Pengetahuan bahasa' + (g === 'N3' ? '' : ' + Bacaan'), dokkai: 'Bacaan', choukai: 'Mendengarkan' }[k], maks: amb.grup[k].maks, min: amb.grup[k].min }; }) },
      riwayat: x.slice(-5).reverse().map(function (r) { return { skor: r.s, persen: r.p, lulus: !!r.l, t: r.t }; }),
      terakhir: l ? { skor: l.s, persen: l.p, lulus: !!l.l, t: l.t } : null, kesiapan: CC.kesiapan(s, g) };
  });
  var due = 0; Object.keys(grup).forEach(function (k) { grup[k].item.forEach(function (i) { if (i.jenis !== 'nanti') due++; }); });
  return { target: target, kartu: kartu, remedial: Object.keys(grup).map(function (k) { return grup[k]; }), jatuh_tempo: due, jatuh_per_jalur: perJalur, simulasi: sims };
} });

CC.daftar('jadwal.data', { roles: ['siswa', 'admin'], belajar: true, fn: function (ctx, p) {
  var uid = CC.siswaId(ctx, p), j = CC.jalurSiswa(uid); if (!j) return { onboarding: false };
  var log = CC.logSiswa(uid), progres = CC.progresSiswa(uid), stJ = CC.statusJalur(uid, j, progres), s = CC.statSiswa(uid), hari = CC.u.hari(), minggu = [];
  for (var i = 0; i < 7; i++) {
    var t = CC.u.tambahHari(hari, i), d = CC.u.tgl(t);
    minggu.push({ tgl: t, hari: CC.HARI[d.getDay()], tanggal: d.getDate(), review: log.filter(function (r) { return r.status !== 'selesai' && (i === 0 ? r.tgl_ulang_berikutnya <= t : r.tgl_ulang_berikutnya === t); }).length, menit: i === 0 ? (s.menit[t] || 0) : 0, ujian: j.tgl_ujian === t });
  }
  var lalu = []; for (var k = 6; k >= 0; k--) { var tt = CC.u.tambahHari(hari, -k); lalu.push({ tgl: tt, menit: s.menit[tt] || 0 }); }
  return {
    hari_ini: CC.jadwalHariIni(uid, j, stJ, log, progres), minggu: minggu, tujuh_hari: lalu, target: j.target_ujian, target_label: CC.TARGET[j.target_ujian], tgl_ujian: j.tgl_ujian,
    sisa_hari: j.tgl_ujian ? CC.u.selisihHari(hari, j.tgl_ujian) : null, jam_belajar: j.jam_belajar || CC.set('JAM_BELAJAR'), menit_harian: CC.u.num(j.menit_harian, 25), target_harian: CC.u.num(j.target_harian), streak: s.streak
  };
} });

/* ---------- Laporan perkembangan */
CC.dataLaporan = function (uid) {
  var u = CC.ambil('Pengguna', uid); if (!u) throw CC.tolak('Siswa tidak ditemukan.');
  var j = CC.jalurSiswa(uid) || {}, profil = CC.profil(uid), s = CC.statSiswa(uid), log = CC.logSiswa(uid), progres = CC.progresSiswa(uid), pb = CC.petaBab(), ps = CC.petaSoal(), hari = CC.u.hari();
  var ambang = CC.setNum('AMBANG_LULUS'), urutK = ['hiragana', 'katakana', 'kotoba', 'bunpou', 'kanji', 'choukai', 'dokkai', 'situasi'];
  var kompetensi = urutK.filter(function (k) { return profil[k]; }).map(function (k) { return { k: k, label: CC.LABEL_KOMP[k], skor: profil[k].skor, jumlah: profil[k].jumlah, tingkat: profil[k].tingkat }; });
  var evals = s.riwayat.filter(function (r) { return r.j === 'evaluasi' || r.j === 'simulasi' || r.j === 'latihan' || r.j === 'bagian'; }).slice(-12);
  var aktif = log.filter(function (r) { return r.status !== 'selesai'; }), salahK = {}, salahTipe = {}, ttK = {};
  log.forEach(function (r) { var n = CC.u.num(r.jumlah_tidak_tahu); if (n) ttK[r.kompetensi] = (ttK[r.kompetensi] || 0) + n; });
  log.forEach(function (r) { var n = CC.u.num(r.jumlah_salah); salahK[r.kompetensi] = (salahK[r.kompetensi] || 0) + n; var q = ps[r.id_soal]; var t = q ? (CC.LABEL_KOMP[q.kompetensi] + ' · ' + (q.id_bab && pb[q.id_bab] ? pb[q.id_bab].judul_bab : q.level)) : r.kompetensi; salahTipe[t] = (salahTipe[t] || 0) + n; });
  var durasi = []; for (var i = 6; i >= 0; i--) { var t = CC.u.tambahHari(hari, -i); durasi.push({ tgl: t, label: CC.HARI[CC.u.tgl(t).getDay()].slice(0, 3), menit: s.menit[t] || 0 }); }
  var retensi = Object.keys(progres).filter(function (k) { return progres[k].nilai_retensi !== '' && progres[k].nilai_retensi !== undefined; }).map(function (k) { return { bab: pb[k] ? pb[k].judul_bab : k, id: k, nilai: CC.u.num(progres[k].nilai_retensi) }; });
  var tgt = j.target_ujian && j.target_ujian !== 'UMUM' ? j.target_ujian : 'N5', kes = CC.kesiapan(s, tgt), simT = s.simulasi.filter(function (x) { return x.g === tgt; }), last = simT[simT.length - 1];
  var struktur = CC.setJson('STRUKTUR_SIMULASI')[tgt] || { bagian: [] };
  var kesiapanBagian = struktur.bagian.map(function (bg) { var v = last ? (last.b.filter(function (x) { return x[0] === bg.id; })[0] || [0, null])[1] : null; return { id: bg.id, label: bg.judul, persen: v, ambang: tgt === 'JFT' ? 79 : Math.round((CC.setJson('AMBANG_UJIAN')[tgt] || { total: 80 }).total / 180 * 100) }; });
  var rows = s.riwayat.slice().reverse().map(function (r) {
    return { id: r.id, tgl: String(r.t).slice(0, 16), bab: r.b && pb[r.b] ? pb[r.b].judul_bab : (r.g ? CC.TARGET[r.g] : '-'), level: r.b && pb[r.b] ? pb[r.b].level : (r.g || ''), jenis: CC.JENIS_SESI[r.j] || r.j, jenis_id: r.j, kompetensi: CC.LABEL_KOMP[r.k] || (r.k === 'campur' ? 'Campuran' : '-'), kompetensi_id: r.k, nilai: r.n, mode: r.m, salah: r.s, tidak_tahu: r.tt || 0, durasi: r.d, status: r.st };
  });
  var rek = [];
  kompetensi.slice().sort(function (a, b) { return a.skor - b.skor; }).slice(0, 2).forEach(function (k) { if (k.skor < ambang) rek.push(k.label + ' (' + k.skor + '%): ' + CC.STRATEGI[k.k]); });
  aktif.slice().sort(function (a, b) { return CC.u.num(b.jumlah_salah) - CC.u.num(a.jumlah_salah); }).slice(0, 2).forEach(function (r) { var q = ps[r.id_soal]; if (q && CC.u.num(r.jumlah_salah) > 1) rek.push('Kesalahan berulang ' + r.jumlah_salah + '×: "' + CC.polos(q.pertanyaan).slice(0, 50) + '". Ulangi lewat remedial.'); });
  if (!rek.length) rek.push('Semua kompetensi di atas ambang. Lanjutkan bab berikutnya dan kerjakan simulasi ' + CC.TARGET[tgt] + '.');
  return {
    siswa: { id: u.id, nama: u.nama, level: j.level_saat_ini || '-', target: CC.TARGET[j.target_ujian] || '-', tgl_ujian: j.tgl_ujian || '' }, ambang: ambang, dibuat: CC.u.waktu(),
    kompetensi: kompetensi, nilai: evals.map(function (r) { return { t: String(r.t).slice(0, 10), n: r.n, j: r.j }; }),
    kesalahan: Object.keys(salahK).filter(function (k) { return salahK[k] > 0; }).map(function (k) { return { k: k, label: CC.LABEL_KOMP[k] || k, jumlah: salahK[k] }; }).sort(function (a, b) { return b.jumlah - a.jumlah; }),
    tidak_tahu: Object.keys(ttK).map(function (k) { return { k: k, label: CC.LABEL_KOMP[k] || k, jumlah: ttK[k] }; }).sort(function (a, b) { return b.jumlah - a.jumlah; }),
    placement: CC.ringkasPlacement(uid),
    kesalahan_tipe: Object.keys(salahTipe).map(function (k) { return { tipe: k, jumlah: salahTipe[k] }; }).sort(function (a, b) { return b.jumlah - a.jumlah; }).slice(0, 10),
    durasi: durasi, total_menit_7: durasi.reduce(function (a, b) { return a + b.menit; }, 0), total_menit: s.total_menit,
    retensi: retensi, retensi_rata: retensi.length ? Math.round(CC.u.rata(retensi.map(function (r) { return r.nilai; }))) : null,
    remedial: { aktif: aktif.length, selesai: s.remedial_selesai },
    kesiapan: { target: tgt, label: CC.TARGET[tgt], status: kes.status, ket: kes.ket, skor: last ? last.s : null, bagian: kesiapanBagian, catatan: 'Perkiraan dari simulasi latihan, bukan skor resmi JLPT/JFT-Basic.' },
    rows: rows, rekomendasi: rek
  };
};
/* Hasil placement (selalu terbuka, juga saat akses terbatas) */
CC.ringkasPlacement = function (uid) {
  var j = CC.jalurSiswa(uid); if (!j || !j.tgl_placement) return null;
  var riw = CC.riwayatPlacement(j), last = riw[riw.length - 1] || {}, profil = CC.profil(uid), lk = CC.u.json(j.level_kompetensi, {});
  return { tgl: last.t || j.tgl_placement, level_awal: j.level_awal || last.l || '', nilai: last.n, salah: last.s || 0, tidak_tahu: last.tt || 0, total: last.q || 0, percobaan: riw.length,
    kompetensi: Object.keys(profil).map(function (k) { return { k: k, label: CC.LABEL_KOMP[k] || k, skor: profil[k].skor, berhenti: lk[k] || '' }; }) };
};
/* Laporan perkembangan: saat akses terbatas hanya hasil placement yang dikirim (PRD 5.17) */
CC.daftar('laporan.data', { roles: ['siswa', 'admin'], fn: function (ctx, p) {
  var uid = CC.siswaId(ctx, p);
  if (ctx.u.peran === 'siswa' && CC.aksesSiswa(uid).status !== 'penuh') return { terkunci: true, pesan: CC.PESAN_TERKUNCI, placement: CC.ringkasPlacement(uid), akses: CC.aksesSiswa(uid) };
  return CC.dataLaporan(uid);
} });
CC.daftar('laporan.semua', { roles: ['admin'], fn: function () {
  var jalur = CC.peta(CC.semua('JalurBelajar')), stat = CC.semua('Statistik'), statP = CC.peta(stat), prof = {}, hari = CC.u.hari(), minggu = CC.u.tambahHari(hari, -6), rem = {};
  CC.semua('ProfilKemampuan').forEach(function (r) { var x = prof[r.id_siswa] = prof[r.id_siswa] || []; x.push(CC.u.num(r.skor)); });
  CC.semua('LogKesalahan').forEach(function (r) { if (r.status !== 'selesai') rem[r.id_siswa] = (rem[r.id_siswa] || 0) + 1; });
  return CC.cari('Pengguna', function (u) { return u.peran === 'siswa'; }).map(function (u) {
    var j = jalur[u.id] || {}, s = statP[u.id] ? CC.statSiswa(u.id) : null, rw = s ? s.riwayat : [];
    var mg = rw.filter(function (r) { return String(r.t).slice(0, 10) >= minggu; });
    var menit7 = 0; if (s) Object.keys(s.menit).forEach(function (t) { if (t >= minggu) menit7 += s.menit[t]; });
    var tgt = j.target_ujian && j.target_ujian !== 'UMUM' ? j.target_ujian : 'N5';
    return { id: u.id, nama: u.nama, status: u.status, level: j.level_saat_ini || '-', target: CC.TARGET[j.target_ujian] || '-', penguasaan: prof[u.id] ? Math.round(CC.u.rata(prof[u.id])) : null, sesi_minggu: mg.length, menit_minggu: menit7, nilai_terakhir: rw.length ? rw[rw.length - 1].n : null, remedial: rem[u.id] || 0, kesiapan: s ? CC.kesiapan(s, tgt).status : 'Belum', aktif_terakhir: s ? s.aktif : '' };
  });
} });
CC.htmlLaporan = function (d) {
  var e = function (s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var bar = function (v, amb) { v = Math.max(0, Math.min(100, Number(v) || 0)); return '<div style="background:#EEF0F6;border-radius:6px;height:10px;position:relative"><div style="width:' + v + '%;height:10px;border-radius:6px;background:' + (v >= amb ? '#22C55E' : v >= amb - 15 ? '#F59E0B' : '#EF4444') + '"></div></div>'; };
  var h = '<html><head><meta charset="utf-8"><style>body{font-family:Arial,sans-serif;color:#1C1C28;font-size:11px;margin:24px}h1{font-size:20px;margin:0}h2{font-size:13px;margin:18px 0 6px;border-bottom:1px solid #ddd;padding-bottom:4px}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #eee;padding:4px 6px;text-align:left;font-size:10px}th{background:#F5F2FF}.muted{color:#667}</style></head><body>';
  h += '<h1>Laporan Perkembangan Belajar</h1><div class="muted">' + e(CC.set('NAMA_LEMBAGA')) + ' · dibuat ' + e(d.dibuat) + '</div>';
  h += '<p><b>' + e(d.siswa.nama) + '</b> · Level ' + e(d.siswa.level) + ' · Target ' + e(d.siswa.target) + (d.siswa.tgl_ujian ? ' (' + e(CC.u.tglLabel(d.siswa.tgl_ujian)) + ')' : '') + '</p>';
  h += '<h2>Penguasaan per kompetensi (ambang ' + d.ambang + '%)</h2><table>' + d.kompetensi.map(function (k) { return '<tr><td style="width:90px">' + e(k.label) + '</td><td>' + bar(k.skor, d.ambang) + '</td><td style="width:40px">' + k.skor + '%</td></tr>'; }).join('') + '</table>';
  h += '<h2>Ringkasan</h2><table><tr><th>Durasi 7 hari</th><th>Total durasi</th><th>Retensi rata-rata</th><th>Remedial aktif</th><th>Remedial selesai</th><th>Kesiapan ' + e(d.kesiapan.label) + '</th></tr><tr><td>' + d.total_menit_7 + ' menit</td><td>' + d.total_menit + ' menit</td><td>' + (d.retensi_rata === null ? '-' : d.retensi_rata + '%') + '</td><td>' + d.remedial.aktif + '</td><td>' + d.remedial.selesai + '</td><td>' + e(d.kesiapan.status) + '</td></tr></table>';
  h += '<p class="muted">' + e(d.kesiapan.catatan) + '</p>';
  h += '<h2>Kesalahan per tipe</h2><table>' + d.kesalahan_tipe.map(function (t) { return '<tr><td>' + e(t.tipe) + '</td><td style="width:60px">' + t.jumlah + '×</td></tr>'; }).join('') + '</table>';
  h += '<h2>Rekomendasi berikutnya</h2><ol>' + d.rekomendasi.map(function (r) { return '<li>' + e(r) + '</li>'; }).join('') + '</ol>';
  h += '<h2>Riwayat sesi</h2><table><tr><th>Tanggal</th><th>Bab</th><th>Jenis</th><th>Kompetensi</th><th>Nilai</th><th>Mode</th><th>Salah</th><th>Durasi</th><th>Status</th></tr>' + d.rows.slice(0, 60).map(function (r) { return '<tr><td>' + e(r.tgl) + '</td><td>' + e(r.bab) + '</td><td>' + e(r.jenis) + '</td><td>' + e(r.kompetensi) + '</td><td>' + r.nilai + '%</td><td>' + e(r.mode) + '</td><td>' + r.salah + '</td><td>' + r.durasi + ' mnt</td><td>' + e(r.status) + '</td></tr>'; }).join('') + '</table>';
  return h + '</body></html>';
};
CC.daftar('laporan.pdf', { roles: ['siswa', 'admin'], belajar: true, fn: function (ctx, p) {
  var d = CC.dataLaporan(CC.siswaId(ctx, p)), nama = 'Laporan-' + d.siswa.nama.replace(/[^\w]+/g, '-') + '-' + CC.u.hari() + '.pdf';
  var b64 = CC.env.pdf ? CC.env.pdf(CC.htmlLaporan(d), nama) : null;
  return b64 ? { nama: nama, data: b64 } : { nama: nama, data: null, html: CC.htmlLaporan(d) };
} });
CC.daftar('siswa.pengaturan', { roles: ['siswa'], tulis: true, fn: function (ctx, p) {
  var patch = {};
  if (p.target && CC.TARGET[String(p.target).toUpperCase()]) patch.target_ujian = String(p.target).toUpperCase();
  if (p.tgl_ujian !== undefined) { var t = CC.u.teks(p.tgl_ujian, 10); if (t && (!CC.u.tgl(t) || t <= CC.u.hari())) throw CC.tolak('Tanggal ujian harus setelah hari ini.', { tgl_ujian: 'Tidak valid' }); patch.tgl_ujian = t; }
  if (p.menit_harian) patch.menit_harian = Math.max(10, Math.min(240, CC.u.num(p.menit_harian)));
  if (p.jam_belajar && /^\d{2}:\d{2}$/.test(p.jam_belajar)) patch.jam_belajar = p.jam_belajar;
  var j = CC.perbaruiJalur(ctx.u.id, patch);
  return { target: j.target_ujian, tgl_ujian: j.tgl_ujian, menit_harian: CC.u.num(j.menit_harian), jam_belajar: j.jam_belajar, target_harian: CC.u.num(j.target_harian) };
} });

/* =====================================================================
 * Logika_AIPenyedia — modul Penyedia AI multi-penyedia (skill setup-ai-api, v1.4.0)
 * Gemini, Groq, OpenRouter, Mistral + penyedia lain yang kompatibel format OpenAI.
 * - Tabel Pengaturan_AI (urutan prioritas, model, status). Kunci API HANYA di
 *   Script Properties AI_KEY_<id> lewat CC.env.rahasia; tidak pernah ke Sheets,
 *   log, URL, atau browser (balasan hanya versi tersamar).
 * - Failover sesuai urutan; penyedia yang kena 429/kuota dijeda 10 menit (cache
 *   aicool_<id>) lalu dicoba paling akhir.
 * - Dropdown model = rekomendasi (CC.AI_PRESET) + daftar langsung /models penyedia
 *   (cache 6 jam) + ketik manual. Semua aksi ai.* khusus Admin (dicek di router).
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) ? CC : {};
CC.A = CC.A || {}; CC.daftar = CC.daftar || function (n, d) { CC.A[n] = d; };

/** AI Sensei hanya mengirim teks (tanya, koreksi kalimat, analisis, buat soal). */
CC.AI_KEBUTUHAN = 'teks';
CC.AI_JEDA_KUOTA = 600;
CC.AI_CACHE_MODEL = 21600;
CC.AI_TABEL = 'Pengaturan_AI';
/** Katalog penyedia (dicek 18 Des 2026). model[0] = bawaan saat setup. Perbarui berkala. */
CC.AI_PRESET = {
  gemini: {
    penyedia: 'Google Gemini', jenis: 'gemini', endpoint: 'https://generativelanguage.googleapis.com/v1beta',
    kunciUrl: 'https://aistudio.google.com/apikey', batas: 'Paket gratis AI Studio: cek kuota harian di aistudio.google.com',
    model: [
      { id: 'gemini-flash-latest', ket: 'Flash terbaru (alias, ikut diperbarui Google)', gambar: true },
      { id: 'gemini-flash-lite-latest', ket: 'Flash-Lite terbaru (alias) — paling hemat & cepat', gambar: true },
      { id: 'gemini-3.8-flash', ket: 'Gemini 3.8 Flash (versi tetap)', gambar: true },
      { id: 'gemini-3.5-flash', ket: 'Gemini 3.5 Flash (generasi sebelumnya)', gambar: true }
    ]
  },
  groq: {
    penyedia: 'Groq', jenis: 'openai', endpoint: 'https://api.groq.com/openai/v1',
    kunciUrl: 'https://console.groq.com/keys', batas: 'Cek batas per menit/hari di console.groq.com',
    model: [
      { id: 'openai/gpt-oss-120b', ket: 'GPT-OSS 120B — teks, produksi', gambar: false },
      { id: 'openai/gpt-oss-20b', ket: 'GPT-OSS 20B — teks, lebih cepat', gambar: false },
      { id: 'qwen/qwen3.6-27b', ket: 'Qwen 3.6 27B (preview)', gambar: true }
    ]
  },
  openrouter: {
    penyedia: 'OpenRouter', jenis: 'openai', endpoint: 'https://openrouter.ai/api/v1',
    kunciUrl: 'https://openrouter.ai/settings/keys', batas: 'Model gratis (:free) dibatasi per hari; cek openrouter.ai/models',
    model: [
      { id: 'openrouter/free', ket: 'Router model gratis', gambar: true, gratis: true },
      { id: 'openrouter/auto', ket: 'Router otomatis (berbayar)', gambar: true, gratis: false }
    ]
  },
  mistral: {
    penyedia: 'Mistral', jenis: 'openai', endpoint: 'https://api.mistral.ai/v1',
    kunciUrl: 'https://console.mistral.ai/api-keys', batas: 'Cek batas paket di console.mistral.ai',
    model: [
      { id: 'mistral-small-latest', ket: 'Mistral Small terbaru — hemat', gambar: true },
      { id: 'mistral-medium-latest', ket: 'Mistral Medium terbaru', gambar: true },
      { id: 'mistral-large-latest', ket: 'Mistral Large terbaru', gambar: true },
      { id: 'ministral-8b-latest', ket: 'Ministral 8B — teks, sangat hemat', gambar: false }
    ]
  }
};
CC.AI_URUTAN_PRESET = ['gemini', 'groq', 'openrouter', 'mistral'];
CC.AI_POLA_GAMBAR = /(vision|[-_/]vl\b|-vl-|qwen3[.-]?vl|qwen3\.[5-9]|llama-4|scout|maverick|pixtral|gemma-3-(4|12|27)b|gemini|gpt-4o|gpt-4\.1|gpt-5|claude)/i;
CC.AI_POLA_BUKAN_CHAT = /(whisper|orpheus|tts|transcribe|speech|audio|embed|moderation|guard|ocr|imagen|veo|lyria|-image\b|image-|native-audio|-live|realtime|aqa|robotics|rerank)/i;
/** kunci lama v1.0–v1.3 → penyedia baru (dipindah sekali saat setup) */
CC.AI_KUNCI_LAMA = { gemini: ['GEMINI_API_KEY', 'AI_MODEL_GEMINI'], groq: ['GROQ_API_KEY', 'AI_MODEL_GROQ'], openrouter: ['OPENROUTER_API_KEY', 'AI_MODEL_OPENROUTER'] };

CC.aiPresetDari = function (endpoint) {
  var e = String(endpoint || '');
  if (/generativelanguage\.googleapis\.com/.test(e)) return 'gemini';
  if (/api\.groq\.com/.test(e)) return 'groq';
  if (/openrouter\.ai/.test(e)) return 'openrouter';
  if (/api\.mistral\.ai/.test(e)) return 'mistral';
  return 'lain';
};
CC.aiKunci = function (id) { return CC.env.rahasia.get('AI_KEY_' + id) || ''; };
CC.aiDaftar = function () {
  if (CC._m.aiDaftar) return CC._m.aiDaftar;
  CC._m.aiDaftar = CC.semua(CC.AI_TABEL).map(function (r) {
    var ep = String(r.endpoint || '').replace(/\/+$/, '');
    return { id: r.id, penyedia: r.penyedia, model: r.model, urutan: CC.u.num(r.urutan_prioritas, 99), aktif: r.status_aktif === 'Aktif',
      jenis: r.jenis_api === 'gemini' ? 'gemini' : 'openai', endpoint: ep, preset: CC.aiPresetDari(ep), batas: r.batas_harian_catatan || '',
      punyaKunci: !!CC.aiKunci(r.id) };
  }).sort(function (a, b) { return a.urutan - b.urutan; });
  return CC._m.aiDaftar;
};
CC.aiCari = function (id) { return CC.aiDaftar().filter(function (x) { return x.id === id; })[0] || null; };
CC.aiIdBaru = function () { var m = 0; CC.semua(CC.AI_TABEL).forEach(function (r) { var n = +String(r.id).replace(/\D/g, ''); if (n > m) m = n; }); return 'AI-' + ('00' + (m + 1)).slice(-3); };
CC.aiDingin = function (id) { return !!CC.env.cache.get('aicool_' + id); };
CC.aiHapusCache = function (id) { if (CC.env.cache.remove) { CC.env.cache.remove('aicool_' + id); CC.env.cache.remove('aimodel_' + id); } CC._m.aiDaftar = null; };

/** Isi 4 penyedia bawaan bila tabel kosong, sekaligus memindahkan kunci & model lama (aman diulang). */
CC.aiSeed = function () {
  if (CC.semua(CC.AI_TABEL).length) return { dibuat: 0, dipindah: 0 };
  var urutLama = String(CC.set('AI_URUTAN') || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  var mati = String(CC.set('AI_NONAKTIF') || '').split(',').map(function (s) { return s.trim(); });
  var urut = urutLama.filter(function (k) { return CC.AI_PRESET[k]; });
  CC.AI_URUTAN_PRESET.forEach(function (k) { if (urut.indexOf(k) < 0) urut.push(k); });
  var dipindah = 0, now = CC.u.waktu();
  var rows = CC.AI_URUTAN_PRESET.map(function (k, i) {
    var p = CC.AI_PRESET[k], id = 'AI-' + ('00' + (i + 1)).slice(-3), lama = CC.AI_KUNCI_LAMA[k], model = p.model[0].id;
    if (lama) {
      var kunci = CC.env.rahasia.get(lama[0]);
      if (kunci) { CC.env.rahasia.set('AI_KEY_' + id, kunci); CC.env.rahasia.hapus(lama[0]); dipindah++; }
      var mLama = String(CC.set(lama[1]) || '');
      /* model lama yang sudah pensiun (Llama 3.x di Groq, Gemini 2.x) diganti bawaan baru */
      if (mLama && !/llama-3\.|gemini-2\.|gemini-1\./i.test(mLama)) model = mLama;
    }
    return { id: id, penyedia: p.penyedia, model: model, urutan_prioritas: urut.indexOf(k) + 1, status_aktif: mati.indexOf(k) >= 0 ? 'Nonaktif' : 'Aktif',
      pemakaian_hari_ini: 0, batas_harian_catatan: p.batas, jenis_api: p.jenis, endpoint: p.endpoint, tanggal_pemakaian: '', total_berhasil: 0, total_gagal: 0, rata_ms: 0, terakhir_error: '', diperbarui: now };
  });
  CC.tambahBanyak(CC.AI_TABEL, rows); CC._m.aiDaftar = null;
  return { dibuat: rows.length, dipindah: dipindah };
};

/** Daftar penyedia yang boleh dipakai sekarang (aktif + kunci + aturan mode anak/gratis), yang dijeda di belakang. */
CC.aiSiap = function () {
  var anak = String(CC.set('MODE_ANAK')) === '1', gratis = String(CC.set('AI_GRATIS_SAJA')) === '1';
  var d = CC.aiDaftar().filter(function (p) {
    if (!p.aktif || !p.punyaKunci) return false;
    if (anak && p.jenis === 'gemini') return false;
    if (gratis && p.preset === 'openrouter' && !/(:free$|^openrouter\/free$)/.test(p.model)) return false;
    return true;
  });
  return d.filter(function (p) { return !CC.aiDingin(p.id); }).concat(d.filter(function (p) { return CC.aiDingin(p.id); }));
};
CC.aiLabelStatus = function (p) {
  if (!p.punyaKunci) return 'Belum ada kunci';
  if (!p.aktif) return 'Nonaktif';
  if (p.jenis === 'gemini' && String(CC.set('MODE_ANAK')) === '1') return 'Dimatikan (mode anak)';
  if (p.preset === 'openrouter' && String(CC.set('AI_GRATIS_SAJA')) === '1' && !/(:free$|^openrouter\/free$)/.test(p.model)) return 'Model bukan gratis';
  if (CC.aiDingin(p.id)) return 'Jeda kuota 10 menit';
  return 'Tersedia';
};
/** Bersihkan jawaban model (blok <think>, pagar Markdown). */
CC.aiBersih = function (t) { return String(t || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim(); };
CC.aiJson = function (t) {
  var s = CC.aiBersih(t).replace(/```json|```/gi, '').trim(), a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b < a) throw new Error('Jawaban AI bukan JSON.');
  return JSON.parse(s.slice(a, b + 1));
};
CC.aiPesanGalat = function (e) {
  var m = String((e && e.message) || e || '').slice(0, 200);
  return m + (e && e.kunci ? ' — periksa kunci API.' : e && e.kuota ? ' — kuota/limit habis, dijeda 10 menit.' : e && e.model ? ' — model tidak tersedia, pilih model lain.' : '');
};

/** Saring daftar model mentah dari API penyedia → hanya model chat, tandai gambar/gratis. */
CC.aiSaringModel = function (p, arr) {
  var out = [], kini = CC.env.now().getTime(), lihat = {};
  (arr || []).forEach(function (m) {
    if (p.jenis === 'gemini') {
      var id = String(m.name || '').replace(/^models\//, '');
      if ((m.supportedGenerationMethods || []).indexOf('generateContent') < 0 || CC.AI_POLA_BUKAN_CHAT.test(id)) return;
      out.push({ id: id, nama: m.displayName || '', gambar: /^gemini/i.test(id) || /gemma-3-(4|12|27)b/i.test(id) ? true : null, konteks: m.inputTokenLimit || 0 });
      return;
    }
    var id2 = String(m.id || m.name || ''); if (!id2 || CC.AI_POLA_BUKAN_CHAT.test(id2) || m.active === false) return;
    var gambar = null, tebak = false, gratis = null, cap = m.capabilities;
    if (m.architecture) {
      if ((m.architecture.output_modalities || ['text']).indexOf('text') < 0) return;
      gambar = (m.architecture.input_modalities || []).indexOf('image') > -1;
    }
    if (cap && typeof cap === 'object' && !Array.isArray(cap)) { if (cap.completion_chat === false) return; if ('vision' in cap) gambar = !!cap.vision; }
    if (m.deprecation && Date.parse(m.deprecation) < kini) return;
    if (m.pricing) gratis = Number(m.pricing.prompt) === 0 && Number(m.pricing.completion) === 0;
    if (/:free$/.test(id2)) gratis = true;
    if (gambar === null && CC.AI_POLA_GAMBAR.test(id2)) { gambar = true; tebak = true; }
    out.push({ id: id2, nama: String(m.name && m.name !== id2 ? m.name : '').slice(0, 70), gambar: gambar, tebak: tebak, gratis: gratis, konteks: m.context_length || m.context_window || m.max_context_length || 0, usang: !!m.deprecation });
  });
  return out.filter(function (m) { if (lihat[m.id]) return false; lihat[m.id] = 1; return true; })
    .sort(function (a, b) { return (b.gratis === true) - (a.gratis === true) || (a.id < b.id ? -1 : 1); }).slice(0, 600);
};

/* ================================ API (khusus admin) ================================ */
CC.aiStatHari = function () { var g = CC.globalHari(); return g.per || {}; };
CC.daftar('ai.list', { roles: ['admin'], fn: function () {
  var per = CC.aiStatHari();
  return CC.aiDaftar().map(function (p) {
    var x = per[p.id] || {};
    return { id: p.id, penyedia: p.penyedia, model: p.model, urutan: p.urutan, aktif: p.aktif, jenis: p.jenis, endpoint: p.endpoint, preset: p.preset, batas: p.batas,
      punyaKunci: p.punyaKunci, kunci: CC.env.rahasia.samar(CC.aiKunci(p.id)), hariIni: CC.u.num(x.ok) + CC.u.num(x.gagal), berhasil: CC.u.num(x.ok), gagal: CC.u.num(x.gagal),
      rataMs: CC.u.num(x.ms), errTerakhir: x.err || '', dingin: CC.aiDingin(p.id), status: CC.aiLabelStatus(p), kunciUrl: (CC.AI_PRESET[p.preset] || {}).kunciUrl || '' };
  });
} });
CC.daftar('ai.katalog', { roles: ['admin'], fn: function () { return { kebutuhan: CC.AI_KEBUTUHAN, urutan: CC.AI_URUTAN_PRESET, preset: CC.AI_PRESET }; } });
/** Pilihan model satu penyedia: rekomendasi + daftar langsung dari API penyedia (cache 6 jam). Panggilan jaringan di luar lock. */
CC.daftar('ai.model', { roles: ['admin'], kunciSendiri: true, fn: function (ctx, p) {
  var x = CC.aiCari(p.id); if (!x) throw CC.tolak('Penyedia tidak ditemukan.');
  var rek = (CC.AI_PRESET[x.preset] || { model: [] }).model, k = 'aimodel_' + x.id, langsung = null, galat = '', diambil = '';
  if (!p.segar) { try { var c = JSON.parse(CC.env.cache.get(k) || 'null'); if (c) { langsung = c.m; diambil = c.t; } } catch (e) { } }
  if (!langsung && (p.segar || p.muat)) {
    if (!x.punyaKunci && x.preset !== 'openrouter') galat = 'Simpan kunci API dulu, lalu muat daftar model.';
    else {
      try {
        langsung = CC.aiSaringModel(x, CC.env.aiModel(x)); diambil = CC.u.waktu();
        try { CC.env.cache.put(k, JSON.stringify({ m: langsung, t: diambil }), CC.AI_CACHE_MODEL); } catch (e) { }
      } catch (e) { galat = CC.aiPesanGalat(e); }
    }
  }
  return { id: x.id, penyedia: x.penyedia, model: x.model, kebutuhan: CC.AI_KEBUTUHAN, rekomendasi: rek, langsung: langsung, diambil: diambil, galat: galat };
} });
CC.daftar('ai.simpan', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var now = CC.u.waktu();
  if (p.urutanIds) {
    var ids = [].concat(p.urutanIds).slice(0, 30).map(String).filter(function (id) { return CC.ambil(CC.AI_TABEL, id); });
    ids.forEach(function (id, i) { CC.ubah(CC.AI_TABEL, id, { urutan_prioritas: i + 1, diperbarui: now }); });
    CC._m.aiDaftar = null; CC.catat(ctx.u.id, 'ai.urutan', '', { urutan: ids.join(' > ') });
    return { pesan: 'Urutan prioritas disimpan.' };
  }
  if (p.id && p.hanyaModel) {
    var model = String(p.model || '').trim();
    if (!/^[\w.:\/@+~-]{2,120}$/.test(model)) throw CC.tolak('ID model tidak valid.');
    var lama = CC.ambil(CC.AI_TABEL, p.id); if (!lama) throw CC.tolak('Penyedia tidak ditemukan.');
    var dari = lama.model;
    CC.ubah(CC.AI_TABEL, p.id, { model: model, terakhir_error: '', diperbarui: now }); CC.aiHapusCache(p.id);
    CC.catat(ctx.u.id, 'ai.model', p.id, { dari: dari, ke: model });
    return { id: p.id, model: model, pesan: lama.penyedia + ' sekarang memakai ' + model + '.' };
  }
  var pre = CC.AI_PRESET[p.preset] || null;
  var nama = String(p.penyedia || (pre && pre.penyedia) || '').trim().slice(0, 60), model2 = String(p.model || (pre && pre.model[0].id) || '').trim();
  var ep = String(p.endpoint || (pre && pre.endpoint) || '').trim().replace(/\/+$/, '');
  if (!nama || !model2) throw CC.tolak('Nama penyedia dan model wajib diisi.');
  if (!/^[\w.:\/@+~-]{2,120}$/.test(model2)) throw CC.tolak('ID model tidak valid.');
  if (!/^https:\/\/[^\s"'<>]+$/.test(ep)) throw CC.tolak('Endpoint harus diawali https:// (mis. https://api.groq.com/openai/v1).');
  var rec = { penyedia: nama, model: model2, status_aktif: p.aktif === false || p.aktif === 'Nonaktif' ? 'Nonaktif' : 'Aktif', batas_harian_catatan: String(p.batas || (pre && pre.batas) || '').trim().slice(0, 200),
    jenis_api: (p.jenis || (pre && pre.jenis)) === 'gemini' ? 'gemini' : 'openai', endpoint: ep, diperbarui: now };
  if (p.id) {
    if (!CC.ambil(CC.AI_TABEL, p.id)) throw CC.tolak('Penyedia tidak ditemukan.');
    CC.ubah(CC.AI_TABEL, p.id, rec); CC.aiHapusCache(p.id);
    CC.catat(ctx.u.id, 'ai.ubah', p.id, { penyedia: nama, model: model2, status: rec.status_aktif });
    return { id: p.id, pesan: 'Penyedia AI diperbarui.' };
  }
  rec.id = CC.aiIdBaru(); rec.urutan_prioritas = CC.semua(CC.AI_TABEL).length + 1; rec.pemakaian_hari_ini = 0;
  CC.tambah(CC.AI_TABEL, rec); CC._m.aiDaftar = null;
  CC.catat(ctx.u.id, 'ai.tambah', rec.id, { penyedia: nama, model: model2 });
  return { id: rec.id, pesan: 'Penyedia AI ditambahkan. Isi kunci API-nya.' };
} });
CC.daftar('ai.hapus', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var r = CC.ambil(CC.AI_TABEL, p.id); if (!r) throw CC.tolak('Penyedia tidak ditemukan.');
  CC.hapusBaris(CC.AI_TABEL, [p.id]); CC.env.rahasia.hapus('AI_KEY_' + p.id); CC.aiHapusCache(p.id);
  CC.catat(ctx.u.id, 'ai.hapus', p.id, { penyedia: r.penyedia, catatan: 'kunci API ikut dihapus' });
  return { pesan: 'Penyedia dihapus beserta kunci API-nya.' };
} });
/** Simpan / hapus kunci API → Script Properties AI_KEY_<id>. Nilai tidak pernah dicatat atau dikembalikan utuh. */
CC.daftar('ai.kunci', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var x = CC.ambil(CC.AI_TABEL, p.id); if (!x) throw CC.tolak('Penyedia tidak ditemukan.');
  var k = 'AI_KEY_' + p.id, v = String(p.nilai || '').trim(), hapus = v === '__HAPUS__';
  if (hapus) CC.env.rahasia.hapus(k);
  else {
    if (!v) throw CC.tolak('Tempel kunci API dulu.');
    if (v.length > 400 || /\s/.test(v)) throw CC.tolak('Format kunci API tidak valid (tanpa spasi, maks. 400 karakter).');
    CC.env.rahasia.set(k, v);
  }
  CC.aiHapusCache(p.id);
  CC.catat(ctx.u.id, 'ai.kunci', p.id, { status: hapus ? 'dihapus' : 'diperbarui' });
  var ada = !!CC.env.rahasia.get(k);
  return { id: p.id, ada: ada, samar: ada ? CC.env.rahasia.samar(CC.env.rahasia.get(k)) : '', pesan: hapus ? 'Kunci API ' + x.penyedia + ' dihapus.' : 'Kunci API ' + x.penyedia + ' tersimpan.' };
} });
/** Uji satu penyedia (model tersimpan, atau p.model untuk mencoba tanpa menyimpan). Jaringan di luar lock. */
CC.daftar('ai.uji', { roles: ['admin'], kunciSendiri: true, fn: function (ctx, p) {
  var x = CC.aiCari(p.id); if (!x) throw CC.tolak('Penyedia tidak ditemukan.');
  if (!x.punyaKunci) throw CC.tolak('Kunci API ' + x.penyedia + ' belum diisi.');
  if (p.model) x = Object.assign({}, x, { model: String(p.model).trim() });
  var t0 = Date.now(), log;
  try {
    var t = CC.env.ai(x, { sistem: 'Balas singkat.', prompt: 'Balas hanya dengan JSON {"ok":true,"pesan":"siap"} tanpa teks lain.', maks: 300, json: true });
    CC.aiJson(t); log = { p: x.id, n: x.penyedia, s: 'sukses', ms: Date.now() - t0 };
  } catch (e) {
    if (e.kuota) CC.env.cache.put('aicool_' + x.id, '1', CC.AI_JEDA_KUOTA);
    log = { p: x.id, n: x.penyedia, s: 'gagal', ms: Date.now() - t0, g: CC.aiPesanGalat(e) };
  }
  CC.tulis(function () { CC.catatAI('uji', ctx.u.id, { ok: log.s === 'sukses', log: [log] }); });
  if (log.s !== 'sukses') throw CC.tolak(x.penyedia + ' · ' + x.model + ' gagal: ' + log.g);
  return { ms: log.ms, model: x.model, pesan: x.penyedia + ' · ' + x.model + ' tersambung (' + log.ms + ' ms).' };
} });

/* =====================================================================
 * Logika_AI — gateway AI Sensei. Urutan cek: cache bersama → kuota siswa
 * → kuota global → mode tanpa AI → penyedia sesuai prioritas (failover).
 * Panggilan HTTP selalu di LUAR lock; pencatatan kuota di dalam lock.
 * Kunci API hanya di Script Properties (CC.env.rahasia), tidak pernah ke browser.
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) ? CC : {};
CC.A = CC.A || {}; CC.daftar = CC.daftar || function (n, d) { CC.A[n] = d; };
CC.sistemSensei = function (level) {
  return 'Kamu adalah AI Sensei di ' + CC.set('NAMA_LEMBAGA') + ', guru bahasa Jepang yang ramah untuk pelajar Indonesia level ' + (level || 'pemula') + '. ' +
    'Jawab dalam bahasa Indonesia sederhana, maksimal 120 kata. Saat memberi contoh, tulis kalimat Jepang, lalu cara bacanya dengan hiragana atau katakana dalam kurung, lalu artinya. Jangan menulis romaji. ' +
    'Jangan memberi jawaban kunci soal ujian; jelaskan konsepnya. Bila pertanyaan di luar belajar bahasa Jepang, JLPT, atau JFT-Basic, arahkan kembali dengan sopan.';
};
CC.kuotaHari = function (uid) { var id = uid + '|' + CC.u.hari(), r = CC.ambil('KuotaAI', id) || {}; return { id: id, tanya: CC.u.num(r.jumlah_tanya_ai), analisis: CC.u.num(r.jumlah_analisis) }; };
CC.globalHari = function (tgl) { var id = 'GLOBAL|' + (tgl || CC.u.hari()), r = CC.ambil('KuotaAI', id) || {}; return { id: id, total: CC.u.num(r.jumlah_tanya_ai), per: CC.u.json(r.per_penyedia, {}), cache: CC.u.num(r.cache_hit) }; };
/* Panggil AI (di luar lock) lewat penyedia di tabel Pengaturan_AI sesuai prioritas, failover otomatis.
 * Penyedia yang kena 429/kuota dijeda 10 menit lalu dicoba paling akhir. Mengembalikan hasil + log untuk ditulis kemudian. */
CC.panggilAI = function (fitur, o) {
  var log = [];
  if (String(CC.set('AI_MODE')) === 'tanpa_ai') return { ok: false, alasan: 'tanpa_ai', log: log };
  var daftar = CC.aiSiap();
  if (!daftar.length) return { ok: false, alasan: 'habis', log: log };
  for (var i = 0; i < daftar.length; i++) {
    var p = daftar[i], t0 = Date.now();
    try {
      var teks = CC.aiBersih(CC.env.ai(p, { sistem: o.sistem, prompt: o.prompt, maks: o.maks || 600, json: !!o.json }));
      if (!teks) throw CC.galat('KOSONG', 'Balasan kosong');
      log.push({ p: p.id, n: p.penyedia, s: 'sukses', ms: Date.now() - t0 });
      return { ok: true, teks: teks, penyedia: p.penyedia, model: p.model, log: log };
    } catch (e) {
      if (e && e.kuota) CC.env.cache.put('aicool_' + p.id, '1', CC.AI_JEDA_KUOTA);
      log.push({ p: p.id, n: p.penyedia, s: 'gagal', ms: Date.now() - t0, g: CC.aiPesanGalat(e).slice(0, 180) });
    }
  }
  return { ok: false, alasan: 'gagal', log: log };
};
/* Tulis log AI + kuota global/siswa (di dalam lock) */
CC.catatAI = function (fitur, uid, hasil, opsi) {
  opsi = opsi || {};
  var g = CC.globalHari(), now = CC.u.waktu();
  (hasil.log || []).forEach(function (l) {
    var x = g.per[l.p] = g.per[l.p] || { ok: 0, gagal: 0 }; x[l.s === 'sukses' ? 'ok' : 'gagal']++;
    if (l.s === 'sukses') { x.ms = Math.round(x.ms ? x.ms * 0.7 + l.ms * 0.3 : l.ms); x.err = ''; } else x.err = String(l.g || '').slice(0, 160) + ' @' + now.slice(11, 16);
    CC.tambah('LogAI', { id: CC.id('LAI'), waktu: now, penyedia: l.n || l.p, fitur: fitur, status: l.s, perkiraan_request: 1, id_siswa: uid, ms: l.ms, galat: l.g || '' });
  });
  if (opsi.cache) CC.tambah('LogAI', { id: CC.id('LAI'), waktu: now, penyedia: 'cache', fitur: fitur, status: 'cache', perkiraan_request: 0, id_siswa: uid, ms: 0 });
  if (opsi.fallback) CC.tambah('LogAI', { id: CC.id('LAI'), waktu: now, penyedia: '-', fitur: fitur, status: 'fallback', perkiraan_request: 0, id_siswa: uid, ms: 0, galat: opsi.fallback });
  CC.simpanBaris('KuotaAI', g.id, { id_siswa: 'GLOBAL', tanggal: CC.u.hari(), jumlah_tanya_ai: g.total + (hasil.ok ? 1 : 0), jumlah_analisis: '', per_penyedia: JSON.stringify(g.per), cache_hit: g.cache + (opsi.cache ? 1 : 0) });
  if (opsi.kuota && uid) {
    var k = CC.kuotaHari(uid), patch = { id_siswa: uid, tanggal: CC.u.hari(), jumlah_tanya_ai: k.tanya, jumlah_analisis: k.analisis };
    patch[opsi.kuota === 'analisis' ? 'jumlah_analisis' : 'jumlah_tanya_ai'] += 1;
    CC.simpanBaris('KuotaAI', k.id, patch);
  }
};
/* Jawaban tersimpan saat AI tidak tersedia: cari di materi yang sudah divalidasi */
CC.jawabanTersimpan = function (q) {
  var t = String(q || ''), hasil = [];
  CC.semua('PolaBunpou').forEach(function (b) { var kunci = CC.polos(b.pola).replace(/N\d?|V|～|\s/g, ''); if ((kunci && kunci.length >= 1 && t.indexOf(kunci) >= 0) || t.toLowerCase().indexOf(String(b.arti_id).toLowerCase()) >= 0) hasil.push('• ' + b.pola + ' — ' + b.arti_id + '. ' + b.penjelasan + ' Contoh: ' + CC.polos(b.contoh_kalimat)); });
  CC.semua('Kosakata').forEach(function (k) { if (hasil.length < 5 && k.kata.length > 1 && (t.indexOf(k.kata) >= 0 || t.indexOf(k.baca) >= 0)) hasil.push('• ' + k.kata + ' (' + k.baca + ') = ' + k.arti_id); });
  CC.semua('Kanji').forEach(function (k) { if (hasil.length < 5 && t.indexOf(k.kanji) >= 0) hasil.push('• ' + k.kanji + ' = ' + k.arti_id + ' (kun: ' + k.kunyomi + ', on: ' + k.onyomi + ')'); });
  return hasil.slice(0, 4);
};
CC.pesanFallback = function (alasan, q) {
  var cat = CC.jawabanTersimpan(q), awal = { tanpa_ai: 'Mode belajar tanpa AI sedang aktif.', habis: 'Kuota AI hari ini sudah habis.', gagal: 'AI Sensei sedang tidak tersedia.', kuota_siswa: 'Kuota pertanyaan baru Anda hari ini sudah habis.', global: 'Batas AI harian aplikasi sudah tercapai.' }[alasan] || 'AI Sensei sedang tidak tersedia.';
  return awal + (cat.length ? ' Ini catatan tersimpan yang relevan:\n' + cat.join('\n') : ' Lanjutkan belajar lewat materi bab, atau tanyakan lagi besok. Pertanyaan yang sudah pernah dijawab tetap bisa dibuka.');
};

CC.daftar('ai.tanya', { roles: ['siswa', 'admin'], belajar: true, kunciSendiri: true, fn: function (ctx, p) {
  var q = CC.u.teks(p.q, 600); if (q.length < 2) throw CC.tolak('Tulis pertanyaan Anda.');
  var uid = ctx.u.id, admin = ctx.u.peran === 'admin', j = admin ? null : CC.jalurSiswa(uid), level = j ? j.level_saat_ini : 'N5';
  var kunci = CC.u.normal(q), cid = 'C-' + CC.u.hash(kunci + '|' + level + '|kana'), c = CC.ambil('AICache', cid), maks = CC.setNum('AI_KUOTA_SISWA');
  var k = CC.kuotaHari(uid), sisa = admin ? null : Math.max(0, maks - k.tanya);
  /* Jawaban dari masa romaji (sebelum v1.8.5) hanya dipakai bila sudah divalidasi admin */
  if (!c) { var cidLama = 'C-' + CC.u.hash(kunci + '|' + level), lama = CC.ambil('AICache', cidLama); if (lama && String(lama.tervalidasi) === '1') { c = lama; cid = cidLama; } }
  if (c && c.kunci_pertanyaan === kunci && String(c.tervalidasi) !== '-1') {
    CC.tulis(function () { CC.ubah('AICache', cid, { jumlah_pakai: CC.u.num(c.jumlah_pakai) + 1 }); CC.catatAI('tanya', uid, { log: [] }, { cache: true }); });
    return { jawaban: c.jawaban_tervalidasi, sumber: 'cache', tervalidasi: String(c.tervalidasi) === '1', sisa: sisa, maks: maks };
  }
  var alasan = null;
  if (!admin && k.tanya >= maks) alasan = 'kuota_siswa';
  else if (CC.globalHari().total >= CC.setNum('AI_KUOTA_GLOBAL')) alasan = 'global';
  var hasil = alasan ? { ok: false, alasan: alasan, log: [] } : null;
  if (!hasil) {
    var konteks = '';
    if (p.id_bab && CC.petaBab()[p.id_bab]) konteks = 'Siswa sedang mempelajari bab: ' + CC.petaBab()[p.id_bab].judul_bab + '. ';
    var rw = CC.ambil('RiwayatAI', uid); if (rw && rw.catatan_penjelasan) konteks += 'Catatan kelemahan siswa: ' + String(rw.catatan_penjelasan).slice(0, 200) + '. ';
    hasil = CC.panggilAI('tanya', { sistem: CC.sistemSensei(level), prompt: konteks + 'Pertanyaan: ' + q, maks: 500 });
  }
  if (!hasil.ok) {
    CC.tulis(function () { CC.catatAI('tanya', uid, hasil, { fallback: hasil.alasan }); });
    return { jawaban: CC.pesanFallback(hasil.alasan, q), sumber: 'tersimpan', alasan: hasil.alasan, sisa: sisa, maks: maks };
  }
  CC.tulis(function () {
    CC.catatAI('tanya', uid, hasil, { kuota: admin ? null : 'tanya' });
    CC.simpanBaris('AICache', cid, { kunci_pertanyaan: kunci, pertanyaan: q, jawaban_tervalidasi: hasil.teks, penyedia: hasil.penyedia, tervalidasi: 0, tgl_dibuat: CC.u.waktu(), jumlah_pakai: 1, level: level });
  });
  return { jawaban: hasil.teks, sumber: hasil.penyedia, sisa: admin ? null : Math.max(0, sisa - 1), maks: maks };
} });

CC.ambilJson = function (teks) {
  var s = String(teks || '').replace(/```json|```/g, ''), a = s.indexOf('{'), b = s.lastIndexOf('}'), a2 = s.indexOf('['), b2 = s.lastIndexOf(']');
  try { if (a2 >= 0 && (a2 < a || a < 0)) return JSON.parse(s.slice(a2, b2 + 1)); return JSON.parse(s.slice(a, b + 1)); } catch (e) { return null; }
};
CC.daftar('ai.koreksi', { roles: ['siswa', 'admin'], belajar: true, kunciSendiri: true, fn: function (ctx, p) {
  var kal = CC.u.teks(p.kalimat, 300), tugas = CC.u.teks(p.tugas, 300); if (kal.length < 2) throw CC.tolak('Tulis kalimat bahasa Jepang Anda.');
  var uid = ctx.u.id, admin = ctx.u.peran === 'admin', k = CC.kuotaHari(uid), maks = CC.setNum('AI_KUOTA_SISWA');
  if (!admin && k.tanya >= maks) return { nilai: null, sumber: 'tersimpan', alasan: 'kuota_siswa', penjelasan: 'Kuota koreksi AI hari ini habis. Bandingkan kalimat Anda dengan contoh di materi bab.', sisa: 0 };
  var hasil = CC.panggilAI('koreksi', { sistem: CC.sistemSensei(), json: true, maks: 400, prompt: 'Koreksi kalimat bahasa Jepang siswa.' + (tugas ? ' Tugas: ' + tugas + '.' : '') + ' Kalimat siswa: "' + kal + '". Balas HANYA JSON: {"nilai":0-100,"benar":true/false,"perbaikan":"kalimat yang benar","penjelasan":"maks 60 kata bahasa Indonesia"}' });
  if (!hasil.ok) { CC.tulis(function () { CC.catatAI('koreksi', uid, hasil, { fallback: hasil.alasan }); }); return { nilai: null, sumber: 'tersimpan', alasan: hasil.alasan, penjelasan: CC.pesanFallback(hasil.alasan, kal) }; }
  var j = CC.ambilJson(hasil.teks) || { nilai: null, benar: null, perbaikan: '', penjelasan: hasil.teks };
  CC.tulis(function () { CC.catatAI('koreksi', uid, hasil, { kuota: admin ? null : 'tanya' }); });
  return { nilai: j.nilai, benar: j.benar, perbaikan: j.perbaikan, penjelasan: j.penjelasan, sumber: hasil.penyedia, sisa: admin ? null : Math.max(0, maks - k.tanya - 1) };
} });

CC.daftar('ai.analisis', { roles: ['siswa', 'admin'], belajar: true, kunciSendiri: true, fn: function (ctx, p) {
  var uid = CC.siswaId(ctx, p), admin = ctx.u.peran === 'admin', k = CC.kuotaHari(uid), ps = CC.petaSoal(), profil = CC.profil(uid);
  var log = CC.logSiswa(uid).filter(function (r) { return r.status !== 'selesai'; }).sort(function (a, b) { return CC.u.num(b.jumlah_salah) - CC.u.num(a.jumlah_salah); }).slice(0, 15);
  var lemah = Object.keys(profil).filter(function (x) { return profil[x].jumlah; }).sort(function (a, b) { return profil[a].skor - profil[b].skor; });
  var ringkas = lemah.slice(0, 3).map(function (x) { return { k: x, label: CC.LABEL_KOMP[x], skor: profil[x].skor }; });
  var aturan = ringkas.map(function (r) { return r.label + ' ' + r.skor + '%: ' + CC.STRATEGI[r.k]; }).join('\n') || 'Belum ada data kesalahan yang cukup.';
  if (!log.length) return { ringkasan: ringkas, catatan: aturan, sumber: 'aturan' };
  if (!admin && k.analisis >= CC.setNum('AI_KUOTA_ANALISIS')) { var lama = CC.ambil('RiwayatAI', uid); return { ringkasan: ringkas, catatan: lama ? lama.catatan_penjelasan : aturan, sumber: lama ? 'riwayat' : 'aturan', alasan: 'kuota' }; }
  var daftar = log.map(function (r) { var q = ps[r.id_soal]; return q ? '- [' + r.kompetensi + '] ' + CC.polos(q.pertanyaan).slice(0, 80) + ' (salah ' + r.jumlah_salah + '×)' : ''; }).filter(String).join('\n');
  var hasil = CC.panggilAI('analisis', { sistem: CC.sistemSensei(), maks: 500, prompt: 'Analisis pola kesalahan siswa berikut dalam SATU paragraf (maks 90 kata), lalu 3 langkah latihan konkret bernomor. Skor kompetensi: ' + JSON.stringify(ringkas) + '. Soal yang sering salah:\n' + daftar });
  var catatan = hasil.ok ? hasil.teks : aturan;
  CC.tulis(function () {
    CC.catatAI('analisis', uid, hasil, hasil.ok ? { kuota: admin ? null : 'analisis' } : { fallback: hasil.alasan });
    CC.simpanBaris('RiwayatAI', uid, { id_siswa: uid, ringkasan_kelemahan: JSON.stringify(ringkas), catatan_penjelasan: catatan, tgl: CC.u.waktu() });
  });
  return { ringkasan: ringkas, catatan: catatan, sumber: hasil.ok ? hasil.penyedia : 'aturan' };
} });

CC.daftar('ai.status', { roles: ['siswa', 'admin'], fn: function (ctx) {
  var k = CC.kuotaHari(ctx.u.id), maks = CC.setNum('AI_KUOTA_SISWA'), rw = CC.ambil('RiwayatAI', ctx.u.id);
  return { mode: CC.set('AI_MODE'), maks: maks, sisa: ctx.u.peran === 'admin' ? null : Math.max(0, maks - k.tanya), tersedia: CC.set('AI_MODE') !== 'tanpa_ai' && CC.aiSiap().length > 0, catatan: rw ? rw.catatan_penjelasan : '', tgl_catatan: rw ? rw.tgl : '' };
} });

/* ---------- Menu Manajemen AI (admin) */
CC.simpanSet = function (k, v, oleh) { CC.simpanBaris('Pengaturan', k, { nilai: String(v), keterangan: CC.KET_SET[k] || '', diubah_oleh: oleh || '', tgl_ubah: CC.u.waktu() }); if (CC._m.set) CC._m.set[k] = String(v); };
CC.daftar('admin.ai.data', { roles: ['admin'], fn: function () {
  var g = CC.globalHari();
  var penyedia = CC.aiDaftar().map(function (p, i) {
    var x = g.per[p.id] || {}, st = CC.aiLabelStatus(p);
    return { id: p.id, label: p.penyedia, prioritas: i + 1, model: p.model, ok: CC.u.num(x.ok), gagal: CC.u.num(x.gagal), status: st === 'Tersedia' ? 'ok' : st === 'Belum ada kunci' ? 'tanpa_kunci' : /Jeda/.test(st) ? 'dekat' : 'nonaktif', status_label: st };
  });
  var tujuh = []; for (var i = 6; i >= 0; i--) { var t = CC.u.tambahHari(CC.u.hari(), -i), gg = CC.globalHari(t); tujuh.push({ tgl: t, live: gg.total, cache: gg.cache }); }
  var live = tujuh.reduce(function (a, b) { return a + b.live; }, 0), cache = tujuh.reduce(function (a, b) { return a + b.cache; }, 0);
  var cacheRows = CC.semua('AICache').filter(function (c) { return String(c.tervalidasi) !== '-1'; });
  return {
    penyedia: penyedia, hari_ini: { live: g.total, cache: g.cache }, tujuh_hari: tujuh,
    cache: { hit: cache, live: live, persen: live + cache ? Math.round(cache / (live + cache) * 100) : 0, hemat_token: cache * 650, entri: cacheRows.length, tervalidasi: cacheRows.filter(function (c) { return String(c.tervalidasi) === '1'; }).length },
    kontrol: { mode: CC.set('AI_MODE'), kuota_siswa: CC.setNum('AI_KUOTA_SISWA'), kuota_analisis: CC.setNum('AI_KUOTA_ANALISIS'), kuota_global: CC.setNum('AI_KUOTA_GLOBAL'), gratis_saja: String(CC.set('AI_GRATIS_SAJA')) === '1', mode_anak: String(CC.set('MODE_ANAK')) === '1' },
    log: (CC.env.db.tail ? CC.env.db.tail('LogAI', 25) : []).reverse().map(function (l) { return { waktu: l.waktu, penyedia: l.penyedia, fitur: l.fitur, status: l.status, ms: l.ms, galat: l.galat }; }),
    semua_operasional: penyedia.filter(function (x) { return x.status === 'ok' || x.status === 'dekat'; }).length > 0
  };
} });
CC.daftar('admin.ai.simpan', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  if (p.kuota_siswa !== undefined) CC.simpanSet('AI_KUOTA_SISWA', Math.max(0, Math.min(50, CC.u.num(p.kuota_siswa, 5))));
  if (p.kuota_analisis !== undefined) CC.simpanSet('AI_KUOTA_ANALISIS', Math.max(0, Math.min(10, CC.u.num(p.kuota_analisis, 1))));
  if (p.kuota_global !== undefined) CC.simpanSet('AI_KUOTA_GLOBAL', Math.max(0, CC.u.num(p.kuota_global, 300)));
  if (p.mode) CC.simpanSet('AI_MODE', p.mode === 'tanpa_ai' ? 'tanpa_ai' : 'aktif');
  if (p.gratis_saja !== undefined) CC.simpanSet('AI_GRATIS_SAJA', p.gratis_saja ? '1' : '0');
  if (p.mode_anak !== undefined) CC.simpanSet('MODE_ANAK', p.mode_anak ? '1' : '0');
  return { ok: true };
} });
CC.daftar('admin.ai.buatSoal', { roles: ['admin'], kunciSendiri: true, fn: function (ctx, p) {
  var level = CC.LEVEL.indexOf(p.level) >= 0 ? p.level : 'N5', komp = CC.KOMPETENSI.indexOf(p.kompetensi) >= 0 ? p.kompetensi : 'bunpou', n = Math.max(1, Math.min(10, CC.u.num(p.jumlah, 5))), tk = Math.max(1, Math.min(5, CC.u.num(p.tingkat, 2)));
  var hasil = CC.panggilAI('buat_soal', { sistem: 'Kamu penulis soal bahasa Jepang orisinal untuk pelajar Indonesia. Jangan menyalin soal dari buku atau ujian resmi.', json: true, maks: 1800,
    prompt: 'Buat ' + n + ' soal pilihan ganda ORISINAL kompetensi ' + komp + ' level JLPT ' + level + ' tingkat kesulitan ' + tk + ' dari 5. Gaya soal ujian JLPT: kalimat soal dan pilihan jawaban SELURUHNYA berbahasa Jepang (jangan menulis "Apa arti…" atau perintah berbahasa Indonesia; petunjuk もんだい ditambahkan aplikasi). Untuk cara baca/penulisan, tandai kata sasaran dengan __kata__ (garis bawah); untuk isian pakai （　）. Untuk furigana pakai format 漢字[かんじ], tetapi jangan beri furigana pada kata sasaran. Balas HANYA JSON array: [{"pertanyaan":"...","pilihan":["A","B","C","D"],"kunci":0,"penjelasan":"bahasa Indonesia, maks 25 kata"}]' });
  if (!hasil.ok) { CC.tulis(function () { CC.catatAI('buat_soal', ctx.u.id, hasil, { fallback: hasil.alasan }); }); throw CC.tolak(hasil.alasan === 'tanpa_ai' ? 'Mode tanpa AI aktif.' : 'Penyedia AI tidak tersedia: ' + ((hasil.log[0] || {}).g || hasil.alasan)); }
  var arr = CC.ambilJson(hasil.teks); if (!arr || !arr.length) arr = [];
  var bersih = arr.filter(function (x) { return x && x.pertanyaan && x.pilihan && x.pilihan.length === 4 && CC.u.num(x.kunci, -1) >= 0 && CC.u.num(x.kunci) < 4; }).slice(0, n);
  var ids = [];
  CC.tulis(function () {
    CC.catatAI('buat_soal', ctx.u.id, hasil, {});
    bersih.forEach(function (x) { var id = CC.id('AI'); ids.push(id); CC.tambah('BankSoal', { id: id, tahap: komp, level: level, id_bab: p.id_bab || '', tag_ujian: 'umum', bagian_ujian: komp === 'kotoba' || komp === 'kanji' ? 'moji_goi' : komp, tingkat_kesulitan: tk, sumber: 'AI', status: 'menunggu_validasi', tipe: 'pg', pertanyaan: CC.u.teks(x.pertanyaan, 400), pilihan: JSON.stringify(x.pilihan.map(function (o) { return CC.u.teks(o, 120); })), kunci_jawaban: String(CC.u.num(x.kunci)), kompetensi: komp, penjelasan: CC.u.teks(x.penjelasan, 300), dibuat_oleh: hasil.penyedia, tgl_dibuat: CC.u.waktu() }); });
  });
  return { dibuat: ids.length, ditolak: arr.length - bersih.length, ids: ids, penyedia: hasil.penyedia };
} });
CC.daftar('admin.ai.cache', { roles: ['admin'], fn: function (ctx, p) {
  var q = String(p.q || '').toLowerCase();
  return CC.semua('AICache').filter(function (c) { return String(c.tervalidasi) !== '-1' && (!q || String(c.pertanyaan).toLowerCase().indexOf(q) >= 0); }).slice(-150).reverse().map(function (c) { return { id: c.id, pertanyaan: c.pertanyaan, jawaban: c.jawaban_tervalidasi, penyedia: c.penyedia, tervalidasi: String(c.tervalidasi) === '1', pakai: CC.u.num(c.jumlah_pakai), tgl: c.tgl_dibuat, level: c.level }; });
} });
CC.daftar('admin.ai.cache.simpan', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var c = CC.ambil('AICache', p.id); if (!c) throw CC.tolak('Entri cache tidak ditemukan.');
  var patch = {}; if (p.jawaban !== undefined) patch.jawaban_tervalidasi = CC.u.teks(p.jawaban, 4000);
  patch.tervalidasi = p.hapus ? -1 : (p.tervalidasi ? 1 : 0);
  CC.ubah('AICache', c.id, patch); return { ok: true };
} });

/* =====================================================================
 * Logika_Tagihan — tagihan bulanan (terbit banyak bulan sekali klik,
 * tetap 1 baris per bulan), sekali bayar, potongan/beasiswa, 1 bukti untuk
 * banyak tagihan (grup_bayar), verifikasi 1 klik semua-atau-tidak,
 * kwitansi bernomor dengan QR HMAC, batal terbit aman, pengingat H-3/H-0/terlambat.
 * Status: terbit → menunggu_verifikasi → lunas · batal · gratis (terlambat dihitung saat dibaca)
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) ? CC : {};
CC.A = CC.A || {}; CC.daftar = CC.daftar || function (n, d) { CC.A[n] = d; };
CC.LABEL_STATUS_TG = { terbit: 'Belum bayar', terlambat: 'Terlambat', menunggu_verifikasi: 'Menunggu verifikasi', lunas: 'Lunas', batal: 'Dibatalkan', gratis: 'Gratis' };
CC.statusTagihan = function (t) { if (t.status === 'terbit' && t.jatuh_tempo && t.jatuh_tempo < CC.u.hari()) return 'terlambat'; return t.status; };
CC.tagihanKlien = function (t, nama) {
  var s = CC.statusTagihan(t);
  return { id: t.id, id_siswa: t.id_siswa, nama: nama || '', jenis: t.jenis, periode: t.periode, kode: t.kode_tagihan, nama_tagihan: t.nama_tagihan, jumlah_asal: CC.u.num(t.jumlah_asal), potongan: CC.u.num(t.potongan), jumlah: CC.u.num(t.jumlah), alasan_potongan: t.alasan_potongan, tgl_terbit: t.tgl_terbit, jatuh_tempo: t.jatuh_tempo, status: s, status_label: CC.LABEL_STATUS_TG[s] || s, tgl_lunas: t.tgl_lunas, keterangan: t.keterangan };
};
CC.hargaBulanan = function (u) { var b = CC.u.num(u.biaya_bulanan, NaN); return isNaN(b) || u.biaya_bulanan === '' ? CC.setNum('HARGA_BULANAN') : b; };
CC.potonganUntuk = function (idSiswa, jenis, kode, tgl) {
  var aktif = CC.cari('PotonganTagihan', function (r) {
    if (r.id_siswa !== idSiswa || String(r.aktif) !== '1') return false;
    if (r.mulai && tgl < r.mulai) return false; if (r.sampai && tgl > r.sampai) return false;
    var b = String(r.berlaku || 'semua'); return b === 'semua' || b === jenis || b === 'KODE:' + kode;
  });
  return aktif[0] || null;
};
CC.hitungPotongan = function (asal, pot) {
  if (!pot) return { potongan: 0, jumlah: asal, alasan: '' };
  var nilai = CC.u.num(pot.nilai), x = pot.tipe === 'gratis' ? asal : pot.tipe === 'persen' ? Math.round(asal * Math.min(100, nilai) / 100) : Math.min(asal, nilai);
  return { potongan: x, jumlah: asal - x, alasan: pot.alasan || ('Potongan ' + pot.tipe) };
};
CC.namaPeta = function () { var m = {}; CC.semua('Pengguna').forEach(function (u) { m[u.id] = u.nama; }); return m; };

/* ---------- Siswa */
CC.daftar('billing.mine', { roles: ['siswa'], fn: function (ctx) {
  var uid = ctx.u.id, tg = CC.cari('Tagihan', function (t) { return t.id_siswa === uid && t.status !== 'batal'; }).map(function (t) { return CC.tagihanKlien(t); });
  tg.sort(function (a, b) { return String(b.jatuh_tempo).localeCompare(String(a.jatuh_tempo)); });
  var grup = {};
  CC.cari('Pembayaran', function (x) { return x.id_siswa === uid; }).forEach(function (x) {
    var g = grup[x.grup_bayar] = grup[x.grup_bayar] || { grup: x.grup_bayar, tgl: x.tgl_bayar, metode: x.metode, status: x.status_verifikasi, no_kwitansi: x.no_kwitansi, catatan: x.catatan, total: 0, tagihan: [] };
    g.total = CC.u.num(x.jumlah) > 0 ? g.total + CC.u.num(x.jumlah) : g.total; g.tagihan.push(x.id_tagihan);
  });
  var belum = tg.filter(function (t) { return t.status === 'terbit' || t.status === 'terlambat'; });
  return { tagihan: tg, pembayaran: Object.keys(grup).map(function (k) { return grup[k]; }).sort(function (a, b) { return String(b.tgl).localeCompare(String(a.tgl)); }), total_belum: belum.reduce(function (a, b) { return a + b.jumlah; }, 0), rekening: CC.set('INFO_REKENING') };
} });
CC.daftar('billing.submitProof', { roles: ['siswa'], kunciSendiri: true, fn: function (ctx, p) {
  var uid = ctx.u.id, ids = (p.ids || []).map(String).slice(0, 24), f = {};
  if (!ids.length) f.ids = 'Pilih tagihan yang dibayar';
  if (!p.metode) f.metode = 'Pilih metode';
  var berkas = p.berkas || {};
  if (!berkas.data) f.berkas = 'Unggah foto/PDF bukti transfer';
  else if (!/^(image\/(png|jpe?g|webp)|application\/pdf)$/.test(berkas.mime || '')) f.berkas = 'Format harus JPG, PNG, WEBP, atau PDF';
  else if (String(berkas.data).length > 7e6) f.berkas = 'Ukuran maksimal ±5 MB';
  if (Object.keys(f).length) throw CC.tolak('Lengkapi data pembayaran.', f);
  var cek = function () {
    return ids.map(function (id) {
      var t = CC.ambil('Tagihan', id);
      if (!t || t.id_siswa !== uid) throw CC.galat('FORBIDDEN', 'Tagihan tidak ditemukan.');
      var s = CC.statusTagihan(t); if (s !== 'terbit' && s !== 'terlambat') throw CC.tolak('Tagihan ' + t.nama_tagihan + ' berstatus ' + CC.LABEL_STATUS_TG[s] + '.');
      return t;
    });
  };
  cek();
  var idBerkas = CC.env.simpanBerkas({ nama: 'Bukti-' + uid + '-' + CC.u.hari() + '-' + (berkas.nama || 'bukti'), mime: berkas.mime, data: berkas.data, folder: 'BUKTI' });
  return CC.tulis(function () {
    var tg = cek(), now = CC.u.waktu(), total = CC.u.num(p.jumlah), grup = null, sisa = total, rows = [];
    tg.sort(function (a, b) { return String(a.jatuh_tempo).localeCompare(String(b.jatuh_tempo)); });
    tg.forEach(function (t, i) {
      var id = CC.id('PBY'); if (!grup) grup = id;
      var bagian = i === tg.length - 1 ? sisa : Math.min(sisa, CC.u.num(t.jumlah)); sisa -= bagian;
      rows.push({ id: id, id_tagihan: t.id, id_siswa: uid, tgl_bayar: CC.u.teks(p.tgl_bayar, 10) || CC.u.hari(), metode: CC.u.teks(p.metode, 40), no_referensi: CC.u.teks(p.no_referensi, 60), jumlah: bagian, tautan_bukti: idBerkas, status_verifikasi: 'menunggu', grup_bayar: grup, catatan: CC.u.teks(p.catatan, 200) });
      CC.ubah('Tagihan', t.id, { status: 'menunggu_verifikasi' });
    });
    CC.tambahBanyak('Pembayaran', rows);
    return { grup: grup, jumlah_tagihan: rows.length, pesan: 'Bukti terkirim. Admin akan memverifikasi.' };
  });
} });
CC.aksesGrup = function (ctx, grup) {
  var rows = CC.cari('Pembayaran', function (x) { return x.grup_bayar === grup; });
  if (!rows.length) throw CC.galat('NOT_FOUND', 'Pembayaran tidak ditemukan.');
  if (ctx.u.peran !== 'admin' && rows[0].id_siswa !== ctx.u.id) throw CC.galat('FORBIDDEN', 'Bukan pembayaran Anda.');
  return rows;
};
CC.kodeKwitansi = function (no) { return no + '.' + CC.env.hmac(no, 'QR').slice(0, 10); };
CC.daftar('billing.receipt', { roles: ['siswa', 'admin'], fn: function (ctx, p) {
  var rows = CC.aksesGrup(ctx, p.grup), x = rows[0];
  if (x.status_verifikasi !== 'terverifikasi' || !x.no_kwitansi) throw CC.tolak('Kwitansi tersedia setelah pembayaran diverifikasi.');
  var u = CC.ambil('Pengguna', x.id_siswa) || {}, verif = x.id_verifikator === 'darurat' ? 'Admin' : CC.namaSiswa(x.id_verifikator);
  var item = rows.map(function (r) { var t = CC.ambil('Tagihan', r.id_tagihan) || {}; return { nama: t.nama_tagihan, periode: t.periode, jumlah_asal: CC.u.num(t.jumlah_asal), potongan: CC.u.num(t.potongan), jumlah: CC.u.num(t.jumlah) }; });
  var kode = CC.kodeKwitansi(x.no_kwitansi), url = String(CC.set('APP_URL') || '').replace(/\/+$/, '');
  return { no: x.no_kwitansi, kode: kode, url_verifikasi: (url || '') + '/#/verifikasi?k=' + encodeURIComponent(kode), tgl_bayar: x.tgl_bayar, tgl_verifikasi: x.tgl_verifikasi, metode: x.metode, no_referensi: x.no_referensi, nama: u.nama, email: u.email, item: item, total_tagihan: item.reduce(function (a, b) { return a + b.jumlah; }, 0), dibayar: rows.reduce(function (a, b) { return a + CC.u.num(b.jumlah); }, 0), verifikator: verif, lembaga: CC.set('NAMA_LEMBAGA'), rekening: CC.set('INFO_REKENING') };
} });
CC.daftar('billing.bukti', { roles: ['siswa', 'admin'], fn: function (ctx, p) {
  var rows = CC.aksesGrup(ctx, p.grup), b = CC.env.ambilBerkas(rows[0].tautan_bukti);
  if (!b) throw CC.tolak('Berkas bukti tidak ditemukan.');
  return b;
} });
CC.daftar('kwitansi.verify', { publik: true, fn: function (ctx, p) {
  var kode = String(p.kode || '').trim(), bag = kode.split('.'), no = bag[0];
  if (bag.length !== 2 || !CC.env.samaAman(CC.env.hmac(no, 'QR').slice(0, 10), bag[1])) return { valid: false, pesan: 'Kode kwitansi tidak valid atau telah diubah.' };
  var rows = CC.cari('Pembayaran', function (x) { return x.no_kwitansi === no; });
  if (!rows.length) return { valid: false, pesan: 'Kwitansi tidak ditemukan.' };
  var u = CC.ambil('Pengguna', rows[0].id_siswa) || {};
  return { valid: rows[0].status_verifikasi === 'terverifikasi', no: no, nama: CC.u.samaran(u.nama), tgl: rows[0].tgl_verifikasi, jumlah: rows.reduce(function (a, b) { return a + CC.u.num(b.jumlah); }, 0), tagihan: rows.length, lembaga: CC.set('NAMA_LEMBAGA'), pesan: rows[0].status_verifikasi === 'terverifikasi' ? 'Kwitansi asli dan tercatat lunas.' : 'Pembayaran ini tidak berstatus terverifikasi.' };
} });

/* ---------- Admin */
CC.daftar('billing.list', { roles: ['admin'], fn: function (ctx, p) {
  var nama = CC.namaPeta(), q = String(p.q || '').toLowerCase();
  var rows = CC.semua('Tagihan').map(function (t) { return CC.tagihanKlien(t, nama[t.id_siswa]); }).filter(function (t) {
    if (p.status && p.status !== 'semua' && t.status !== p.status) return false;
    if (p.periode && t.periode !== p.periode) return false;
    if (p.id_siswa && t.id_siswa !== p.id_siswa) return false;
    if (q && (t.nama + ' ' + t.nama_tagihan + ' ' + t.kode).toLowerCase().indexOf(q) < 0) return false;
    return true;
  }).sort(function (a, b) { return String(b.tgl_terbit).localeCompare(String(a.tgl_terbit)) || String(a.nama).localeCompare(String(b.nama)); });
  var sum = { terbit: 0, terlambat: 0, menunggu_verifikasi: 0, lunas: 0 }, jml = { terbit: 0, terlambat: 0, menunggu_verifikasi: 0, lunas: 0 };
  CC.semua('Tagihan').forEach(function (t) { var s = CC.statusTagihan(t); if (sum[s] !== undefined) { sum[s] += CC.u.num(t.jumlah); jml[s]++; } });
  return { rows: rows.slice(0, 500), total: rows.length, ringkas: { nominal: sum, jumlah: jml } };
} });
CC.rencanaTerbit = function (p) {
  var jenis = p.jenis === 'sekali' ? 'sekali' : 'bulanan', periode = (p.periode || []).filter(function (x) { return /^\d{4}-\d{2}$/.test(x); }).slice(0, 24);
  var kode = jenis === 'sekali' ? CC.u.teks(p.kode, 30).toUpperCase().replace(/[^A-Z0-9\-]/g, '') : '';
  if (jenis === 'bulanan' && !periode.length) throw CC.tolak('Pilih minimal satu bulan.', { periode: 'Wajib' });
  if (jenis === 'sekali' && (!kode || !p.nama_tagihan)) throw CC.tolak('Isi kode dan nama tagihan.', { kode: 'Wajib', nama_tagihan: 'Wajib' });
  var siswa = CC.cari('Pengguna', function (u) { return u.peran === 'siswa' && u.status === 'aktif' && (p.semua || (p.siswa || []).indexOf(u.id) >= 0); });
  var ada = {}; CC.semua('Tagihan').forEach(function (t) { if (t.status !== 'batal') ada[t.id_siswa + '|' + t.kode_tagihan] = 1; });
  var tglJT = CC.u.num(CC.set('TGL_JATUH_TEMPO'), 10), rencana = [];
  siswa.forEach(function (u) {
    var daftarKode = jenis === 'bulanan' ? periode : [kode];
    daftarKode.forEach(function (kd) {
      var asal = jenis === 'bulanan' ? (p.jumlah ? CC.u.num(p.jumlah) : CC.hargaBulanan(u)) : CC.u.num(p.jumlah);
      var jt = jenis === 'bulanan' ? kd + '-' + CC.u.pad(Math.min(28, tglJT)) : (CC.u.teks(p.jatuh_tempo, 10) || CC.u.tambahHari(CC.u.hari(), 14));
      var pot = CC.hitungPotongan(asal, CC.potonganUntuk(u.id, jenis, kd, jt));
      rencana.push({ id_siswa: u.id, nama: u.nama, kode: kd, nama_tagihan: jenis === 'bulanan' ? 'Biaya bimbel ' + CC.u.bulanLabel(kd) : CC.u.teks(p.nama_tagihan, 80), jumlah_asal: asal, potongan: pot.potongan, jumlah: pot.jumlah, alasan: pot.alasan, jatuh_tempo: jt, sudah_ada: !!ada[u.id + '|' + kd], periode: jenis === 'bulanan' ? kd : '' });
    });
  });
  return { jenis: jenis, rencana: rencana };
};
CC.daftar('billing.pratinjau', { roles: ['admin'], fn: function (ctx, p) {
  var r = CC.rencanaTerbit(p);
  return { rencana: r.rencana, baru: r.rencana.filter(function (x) { return !x.sudah_ada; }).length, dilewati: r.rencana.filter(function (x) { return x.sudah_ada; }).length, total: r.rencana.filter(function (x) { return !x.sudah_ada; }).reduce(function (a, b) { return a + b.jumlah; }, 0) };
} });
CC.daftar('billing.terbit', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var r = CC.rencanaTerbit(p), now = CC.u.waktu(), baru = r.rencana.filter(function (x) { return !x.sudah_ada && x.jumlah_asal >= 0; });
  CC.tambahBanyak('Tagihan', baru.map(function (x) { return { id: CC.id('TGH'), id_siswa: x.id_siswa, jenis: r.jenis, periode: x.periode, kode_tagihan: x.kode, nama_tagihan: x.nama_tagihan, jumlah_asal: x.jumlah_asal, potongan: x.potongan, jumlah: x.jumlah, alasan_potongan: x.alasan, tgl_terbit: now, jatuh_tempo: x.jatuh_tempo, status: x.jumlah === 0 ? 'gratis' : 'terbit', diterbitkan_oleh: ctx.u.id, keterangan: CC.u.teks(p.keterangan, 200) }; }));
  return { dibuat: baru.length, dilewati: r.rencana.length - baru.length };
} });
CC.daftar('billing.antrean', { roles: ['admin'], fn: function () {
  var nama = CC.namaPeta(), grup = {};
  CC.cari('Pembayaran', function (x) { return x.status_verifikasi === 'menunggu'; }).forEach(function (x) {
    var g = grup[x.grup_bayar] = grup[x.grup_bayar] || { grup: x.grup_bayar, id_siswa: x.id_siswa, nama: nama[x.id_siswa] || x.id_siswa, tgl: x.tgl_bayar, metode: x.metode, no_referensi: x.no_referensi, catatan: x.catatan, dibayar: 0, tagihan: [] };
    var t = CC.ambil('Tagihan', x.id_tagihan) || {};
    g.dibayar += CC.u.num(x.jumlah); g.tagihan.push({ id: t.id, nama: t.nama_tagihan, jumlah: CC.u.num(t.jumlah), jatuh_tempo: t.jatuh_tempo });
  });
  return Object.keys(grup).map(function (k) { var g = grup[k]; g.total_tagihan = g.tagihan.reduce(function (a, b) { return a + b.jumlah; }, 0); g.selisih = g.dibayar - g.total_tagihan; return g; }).sort(function (a, b) { return String(a.tgl).localeCompare(String(b.tgl)); });
} });
CC.daftar('billing.verifikasi', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var rows = CC.cari('Pembayaran', function (x) { return x.grup_bayar === p.grup; });
  if (!rows.length) throw CC.tolak('Pembayaran tidak ditemukan.');
  if (rows.some(function (x) { return x.status_verifikasi !== 'menunggu'; })) throw CC.tolak('Pembayaran ini sudah diproses.');
  var now = CC.u.waktu(), setuju = !!p.setuju, u = CC.ambil('Pengguna', rows[0].id_siswa) || {}, no = '';
  if (setuju) {
    var th = CC.env.now().getFullYear(), kunciSeq = 'SEQ_KW_' + th, seq = CC.u.num(CC.env.rahasia.get(kunciSeq)) + 1;
    CC.env.rahasia.set(kunciSeq, String(seq)); no = 'KW-' + th + '-' + CC.u.pad(seq, 6);
  }
  var total = 0;
  rows.forEach(function (x) {
    total += CC.u.num(x.jumlah);
    CC.ubah('Pembayaran', x.id, { status_verifikasi: setuju ? 'terverifikasi' : 'ditolak', id_verifikator: ctx.u.id, tgl_verifikasi: now, catatan: CC.u.teks(p.catatan, 200) || x.catatan, no_kwitansi: no });
    CC.ubah('Tagihan', x.id_tagihan, setuju ? { status: 'lunas', tgl_lunas: CC.u.hari() } : { status: 'terbit' });
  });
  var lembaga = CC.set('NAMA_LEMBAGA');
  if (setuju) {
    var url = String(CC.set('APP_URL') || '').replace(/\/+$/, ''), kode = CC.kodeKwitansi(no);
    CC.antreNotif({ id_siswa: u.id, jenis: 'kwitansi', kunci: 'kw|' + no, subjek: 'Kwitansi ' + no + ' — ' + lembaga, pesan: 'Halo ' + u.nama + ', pembayaran ' + CC.u.rupiah(total) + ' sudah diverifikasi. Nomor kwitansi ' + no + '. Unduh kwitansi di menu Tagihan aplikasi' + (url ? ' (' + url + '/#/tagihan). Cek keaslian: ' + url + '/#/verifikasi?k=' + encodeURIComponent(kode) : '.') + '\n— ' + lembaga });
  } else {
    CC.antreNotif({ id_siswa: u.id, jenis: 'verifikasi', kunci: 'tolak|' + p.grup, subjek: 'Bukti pembayaran perlu diperbaiki — ' + lembaga, pesan: 'Halo ' + u.nama + ', bukti pembayaran ' + CC.u.rupiah(total) + ' belum dapat diverifikasi' + (p.catatan ? ': ' + CC.u.teks(p.catatan, 200) : '.') + ' Silakan unggah ulang di menu Tagihan.\n— ' + lembaga });
  }
  var akses = null;
  if (setuju && u.id && u.peran === 'siswa') {
    /* PRD 5.17: verifikasi lunas membuka akses penuh (tunggakan lain yang lewat jatuh tempo tetap mengunci) */
    if (u.status_akses !== 'penuh') { CC.ubah('Pengguna', u.id, { status_akses: 'penuh' }); CC.catat(ctx.u.id, 'akses.lunas', u.id, { kwitansi: no }); }
    CC._m = {}; akses = CC.aksesSiswa(u.id);
  }
  return { status: setuju ? 'terverifikasi' : 'ditolak', no_kwitansi: no, tagihan: rows.length, akses: akses };
} });
CC.daftar('billing.batal', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var t = CC.ambil('Tagihan', p.id); if (!t) throw CC.tolak('Tagihan tidak ditemukan.');
  if (['terbit', 'gratis'].indexOf(t.status) < 0) throw CC.tolak('Hanya tagihan yang belum dibayar yang dapat dibatalkan.');
  if (CC.cari('Pembayaran', function (x) { return x.id_tagihan === t.id && x.status_verifikasi !== 'ditolak'; }).length) throw CC.tolak('Tagihan sudah memiliki bukti pembayaran.');
  CC.ubah('Tagihan', t.id, { status: 'batal', keterangan: CC.u.teks(p.alasan, 200) || 'Dibatalkan admin' });
  return { ok: true };
} });
CC.daftar('billing.ubah', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var t = CC.ambil('Tagihan', p.id); if (!t) throw CC.tolak('Tagihan tidak ditemukan.');
  if (t.status !== 'terbit') throw CC.tolak('Hanya tagihan belum bayar yang dapat diubah.');
  var asal = CC.u.num(p.jumlah_asal, CC.u.num(t.jumlah_asal)), pot = Math.min(asal, CC.u.num(p.potongan, 0)), patch = { jumlah_asal: asal, potongan: pot, jumlah: asal - pot, alasan_potongan: CC.u.teks(p.alasan, 120), keterangan: CC.u.teks(p.keterangan, 200) || t.keterangan };
  if (p.jatuh_tempo && CC.u.tgl(p.jatuh_tempo)) patch.jatuh_tempo = p.jatuh_tempo;
  if (patch.jumlah === 0) patch.status = 'gratis';
  CC.ubah('Tagihan', t.id, patch); return { ok: true };
} });
CC.daftar('potongan.list', { roles: ['admin'], fn: function () {
  var nama = CC.namaPeta();
  return CC.cari('PotonganTagihan', function (r) { return String(r.aktif) === '1'; }).map(function (r) { return { id: r.id, id_siswa: r.id_siswa, nama: nama[r.id_siswa] || r.id_siswa, tipe: r.tipe, nilai: CC.u.num(r.nilai), berlaku: r.berlaku, mulai: r.mulai, sampai: r.sampai, alasan: r.alasan }; });
} });
CC.daftar('potongan.simpan', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var f = {}; if (!CC.ambil('Pengguna', p.id_siswa)) f.id_siswa = 'Pilih siswa';
  if (['persen', 'nominal', 'gratis'].indexOf(p.tipe) < 0) f.tipe = 'Pilih tipe';
  if (p.tipe === 'persen' && (CC.u.num(p.nilai) <= 0 || CC.u.num(p.nilai) > 100)) f.nilai = '1–100';
  if (p.tipe === 'nominal' && CC.u.num(p.nilai) <= 0) f.nilai = 'Isi nominal';
  if (Object.keys(f).length) throw CC.tolak('Periksa isian potongan.', f);
  var o = { id_siswa: p.id_siswa, tipe: p.tipe, nilai: p.tipe === 'gratis' ? 100 : CC.u.num(p.nilai), berlaku: CC.u.teks(p.berlaku, 40) || 'semua', mulai: CC.u.teks(p.mulai, 10), sampai: CC.u.teks(p.sampai, 10), alasan: CC.u.teks(p.alasan, 120), aktif: 1, dibuat_oleh: ctx.u.id, tgl_dibuat: CC.u.waktu() };
  if (p.id) CC.ubah('PotonganTagihan', p.id, o); else { o.id = CC.id('POT'); CC.tambah('PotonganTagihan', o); }
  return { ok: true };
} });
CC.daftar('potongan.hapus', { roles: ['admin'], tulis: true, fn: function (ctx, p) { if (!CC.ambil('PotonganTagihan', p.id)) throw CC.tolak('Tidak ditemukan.'); CC.ubah('PotonganTagihan', p.id, { aktif: 0 }); return { ok: true }; } });

/* ---------- Pengingat H-3, H-0, terlambat (hanya jumlah & tanggal jatuh tempo) */
CC.rencanaPengingat = function () {
  var hari = CC.u.hari(), h3 = CC.u.tambahHari(hari, 3), out = [], peng = CC.peta(CC.semua('Pengguna'));
  CC.cari('Tagihan', function (t) { return t.status === 'terbit'; }).forEach(function (t) {
    var jenis = t.jatuh_tempo === h3 ? 'h3' : t.jatuh_tempo === hari ? 'h0' : (t.jatuh_tempo < hari ? 'terlambat' : null);
    if (!jenis) return;
    var u = peng[t.id_siswa]; if (!u || u.status !== 'aktif') return;
    var kunci = jenis + '|' + t.id + (jenis === 'terlambat' ? '|' + hari.slice(0, 7) + (CC.u.selisihHari(t.jatuh_tempo, hari) >= 7 ? 'b' : 'a') : '');
    out.push({ t: t, u: u, jenis: jenis, kunci: kunci });
  });
  return out;
};
CC.pesanPengingat = function (x) {
  var j = { h3: 'jatuh tempo 3 hari lagi', h0: 'jatuh tempo hari ini', terlambat: 'sudah melewati jatuh tempo' }[x.jenis];
  return 'Halo ' + x.u.nama + ', tagihan sebesar ' + CC.u.rupiah(x.t.jumlah) + ' ' + j + ' (' + CC.u.tglLabel(x.t.jatuh_tempo) + '). Abaikan pesan ini bila sudah membayar. — ' + CC.set('NAMA_LEMBAGA');
};
CC.daftar('pengingat.pratinjau', { roles: ['admin'], fn: function () {
  var ada = {}; CC.semua('Notifikasi').forEach(function (r) { if (r.kunci) ada[r.kunci] = 1; });
  return CC.rencanaPengingat().map(function (x) { return { nama: x.u.nama, tagihan: x.t.nama_tagihan, jumlah: CC.u.num(x.t.jumlah), jatuh_tempo: x.t.jatuh_tempo, jenis: x.jenis, sudah: CC.setDaftar('KANAL_NOTIF').every(function (k) { return ada[x.kunci + '|' + k]; }), pesan: CC.pesanPengingat(x) }; });
} });
CC.jalankanPengingat = function (paksa) {
  /* v1.6.0: akses lifetime — pengingat tagihan bulanan lama mati kecuali PENGINGAT_TAGIHAN = 1 */
  if (!paksa && String(CC.set('PENGINGAT_TAGIHAN')) !== '1') return { diantrekan: 0, nonaktif: true };
  var n = 0;
  CC.rencanaPengingat().forEach(function (x) { n += CC.antreNotif({ id_siswa: x.u.id, jenis: x.jenis, kunci: x.kunci, subjek: 'Pengingat tagihan — ' + CC.set('NAMA_LEMBAGA'), pesan: CC.pesanPengingat(x) }); });
  return { diantrekan: n };
};
CC.daftar('pengingat.jalankan', { roles: ['admin'], tulis: true, fn: function () { return CC.jalankanPengingat(true); } });

/* =====================================================================
 * Logika_Admin — ringkasan admin, kurikulum & konten, bank soal dan
 * validasi soal AI, data materi (Kosakata/Kanji/PolaBunpou/Bacaan/Audio),
 * impor CSV (cek kolom wajib & duplikat, masuk sebagai "menunggu"),
 * sumber konten & lisensi, pengaturan (allowlist), timpa jalur siswa.
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) ? CC : {};
CC.A = CC.A || {}; CC.daftar = CC.daftar || function (n, d) { CC.A[n] = d; };
CC.TABEL_MATERI = {
  Kosakata: { wajib: ['level', 'kata', 'baca', 'arti_id'], kunci: function (r) { return r.level + '|' + r.kata + '|' + r.baca; }, status: 'status_validasi', pre: 'KS' },
  Kanji: { wajib: ['level', 'kanji', 'arti_id'], kunci: function (r) { return r.level + '|' + r.kanji; }, status: 'status_validasi', pre: 'KJ' },
  PolaBunpou: { wajib: ['level', 'pola', 'arti_id'], kunci: function (r) { return r.level + '|' + r.pola; }, status: 'status_validasi', pre: 'PB' },
  Bacaan: { wajib: ['level', 'judul', 'teks'], kunci: function (r) { return r.level + '|' + r.judul; }, status: 'status_validasi', pre: 'BC' },
  Audio: { wajib: ['level', 'judul', 'transkrip'], kunci: function (r) { return r.level + '|' + r.judul; }, status: 'status_validasi', pre: 'AU' },
  BankSoal: { wajib: ['level', 'kompetensi', 'pertanyaan', 'pilihan', 'kunci_jawaban'], /* v1.8.6: soal yang sama teksnya tetapi beda audio/bacaan bukan duplikat (mis. "－メモ－" pada respons cepat) */
    kunci: function (r) { return r.level + '|' + CC.u.normal(r.pertanyaan) + (r.id_audio ? '|a:' + r.id_audio : '') + (r.id_bacaan ? '|b:' + r.id_bacaan : ''); }, status: 'status', pre: 'Q' }
};
/* v1.8.6: bab pelengkap yang dibuat otomatis (berstatus draf) saat isinya diimpor. id|level|nomor|judul|target|kompetensi|deskripsi */
CC.BAB_PELENGKAP = [
  'N5-K3|N5|107|Kanji N5 (3): arah, tubuh, dan keluarga|JLPT|kanji|Kanji arah, waktu, anggota tubuh, keluarga, dan cuaca.',
  'N5-K4|N5|108|Kanji N5 (4): sekolah, kota, dan kata kerja|JLPT|kanji|Kanji sekolah, tempat, kata kerja, dan kata sifat dasar.'
];
CC.buatBabPelengkap = function (rows) {
  var perlu = {}; rows.forEach(function (r) { if (r.id_bab) perlu[r.id_bab] = 1; });
  var baru = CC.BAB_PELENGKAP.map(function (s) { return s.split('|'); }).filter(function (f) { return perlu[f[0]] && !CC.ambil('Kurikulum', f[0]); });
  baru.forEach(function (f) { CC.simpanBaris('Kurikulum', f[0], { bahasa: 'jepang', level: f[1], nomor_bab: f[2], judul_bab: f[3], subbab: '', urutan: f[2], acuan_minna: '', target_ujian: f[4], status_terbit: 'draf', jenis_bab: 'pelengkap', kompetensi_utama: f[5], deskripsi: f[6], estimasi_menit: 30 }); });
  return baru.map(function (f) { return f[3]; });
};

CC.daftar('admin.ringkas', { roles: ['admin'], fn: function () {
  var hari = CC.u.hari(), awalBulan = hari.slice(0, 7), siswa = CC.cari('Pengguna', function (u) { return u.peran === 'siswa'; });
  var aktif7 = CC.semua('Statistik').filter(function (s) { return s.tgl_aktif_terakhir && CC.u.selisihHari(s.tgl_aktif_terakhir, hari) <= 7; }).length;
  var tg = CC.semua('Tagihan'), lunasBulan = 0, tunggakan = 0, nTelat = 0;
  tg.forEach(function (t) { if (t.status === 'lunas' && String(t.tgl_lunas).slice(0, 7) === awalBulan) lunasBulan += CC.u.num(t.jumlah); if (CC.statusTagihan(t) === 'terlambat') { tunggakan += CC.u.num(t.jumlah); nTelat++; } });
  var grup = {}; CC.cari('Pembayaran', function (x) { return x.status_verifikasi === 'menunggu'; }).forEach(function (x) { grup[x.grup_bayar] = 1; });
  var soal = CC.semua('BankSoal'), perLevel = {};
  soal.forEach(function (q) { if (q.status !== 'terbit') return; perLevel[q.level] = (perLevel[q.level] || 0) + 1; });
  var g = CC.globalHari(), lvl = {}; CC.semua('JalurBelajar').forEach(function (j) { var l = CC.lv(j.level_saat_ini); lvl[l] = (lvl[l] || 0) + 1; });
  return {
    siswa: { total: siswa.length, aktif: siswa.filter(function (u) { return u.status === 'aktif'; }).length, aktif7: aktif7, per_level: lvl },
    keuangan: { lunas_bulan_ini: lunasBulan, tunggakan: tunggakan, terlambat: nTelat, verifikasi: Object.keys(grup).length },
    kode: (function () { var o = { tersedia: 0, dipakai: 0, bulan_ini: 0 }, bln = CC.u.hari().slice(0, 7); CC.semua('KodeAkses').forEach(function (k) { if (k.status === 'tersedia') o.tersedia++; if (k.status === 'dipakai') { o.dipakai++; if (String(k.dipakai_pada).indexOf(bln) === 0) o.bulan_ini++; } }); o.harga = CC.hargaLifetime ? CC.hargaLifetime() : 0; return o; })(),
    soal: { terbit: soal.filter(function (q) { return q.status === 'terbit'; }).length, menunggu: soal.filter(function (q) { return q.status === 'menunggu_validasi'; }).length, draf: soal.filter(function (q) { return q.status === 'draf'; }).length, per_level: perLevel },
    ai: { live: g.total, cache: g.cache, kuota_global: CC.setNum('AI_KUOTA_GLOBAL'), mode: CC.set('AI_MODE') },
    kurikulum: { terbit: CC.cari('Kurikulum', function (b) { return b.status_terbit === 'terbit'; }).length, total: CC.semua('Kurikulum').length },
    notif_gagal: CC.cari('Notifikasi', function (r) { return r.status === 'gagal'; }).length
  };
} });

/* ---------- Kurikulum & konten */
CC.daftar('admin.kurikulum.list', { roles: ['admin'], fn: function (ctx, p) {
  var nS = {}, nK = {}; CC.semua('BankSoal').forEach(function (q) { if (q.status === 'terbit' && q.id_bab) nS[q.id_bab] = (nS[q.id_bab] || 0) + 1; });
  CC.semua('Konten').forEach(function (k) { nK[k.id_bab] = (nK[k.id_bab] || 0) + 1; });
  return CC.bab().filter(function (b) { return !p.level || b.level === p.level; }).map(function (b) { var o = {}; Object.keys(b).forEach(function (k) { o[k] = b[k]; }); o.jumlah_soal = nS[b.id] || 0; o.jumlah_konten = nK[b.id] || 0; return o; });
} });
CC.daftar('admin.kurikulum.simpan', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var f = {}; if (CC.LEVEL.indexOf(p.level) < 0) f.level = 'Pilih level'; if (!CC.u.teks(p.judul_bab)) f.judul_bab = 'Wajib diisi';
  if (Object.keys(f).length) throw CC.tolak('Periksa isian bab.', f);
  var o = { bahasa: 'jepang', level: p.level, nomor_bab: CC.u.teks(p.nomor_bab, 10), judul_bab: CC.u.teks(p.judul_bab, 120), subbab: CC.u.teks(p.subbab, 300), urutan: CC.u.num(p.urutan, CC.u.num(p.nomor_bab)), acuan_minna: CC.u.teks(p.acuan_minna, 30), target_ujian: CC.u.teks(p.target_ujian, 30) || 'JLPT', status_terbit: p.status_terbit === 'terbit' ? 'terbit' : 'draf', jenis_bab: p.jenis_bab === 'pelengkap' ? 'pelengkap' : 'inti', kompetensi_utama: CC.KOMPETENSI.indexOf(p.kompetensi_utama) >= 0 ? p.kompetensi_utama : 'bunpou', deskripsi: CC.u.teks(p.deskripsi, 500), estimasi_menit: CC.u.num(p.estimasi_menit, 45) };
  var id = p.id || (p.level + '-' + CC.u.pad(o.nomor_bab || CC.u.num(o.urutan), 2));
  if (!p.id && CC.ambil('Kurikulum', id)) id = CC.id(p.level);
  CC.simpanBaris('Kurikulum', id, o);
  return { id: id };
} });
CC.daftar('admin.konten.list', { roles: ['admin'], fn: function (ctx, p) { return CC.cari('Konten', function (k) { return k.id_bab === p.id_bab; }).sort(function (a, b) { return CC.u.num(a.urutan) - CC.u.num(b.urutan); }); } });
CC.daftar('admin.konten.simpan', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  if (!CC.ambil('Kurikulum', p.id_bab)) throw CC.tolak('Bab tidak ditemukan.');
  var jenis = ['video', 'audio', 'pdf', 'teks'].indexOf(p.jenis) >= 0 ? p.jenis : 'teks';
  if (jenis !== 'teks' && !/^https?:\/\//.test(String(p.tautan || '')) && !/^[-\w]{25,}$/.test(String(p.tautan || ''))) throw CC.tolak('Tautan harus berupa URL (YouTube tidak terdaftar / Google Drive).', { tautan: 'URL tidak valid' });
  var o = { id_bab: p.id_bab, tahap: CC.u.teks(p.tahap, 30) || 'pengantar', jenis: jenis, judul: CC.u.teks(p.judul, 120), tautan: CC.u.teks(p.tautan, 400), isi: CC.u.teks(p.isi, 20000), durasi_menit: CC.u.num(p.durasi_menit), urutan: CC.u.num(p.urutan, 1), id_sumber: CC.u.teks(p.id_sumber, 20) || 'SK-03' };
  var id = p.id || CC.id('KT'); CC.simpanBaris('Konten', id, o);
  return { id: id };
} });
CC.daftar('admin.konten.hapus', { roles: ['admin'], tulis: true, fn: function (ctx, p) { var k = CC.ambil('Konten', p.id); if (!k) throw CC.tolak('Tidak ditemukan.'); CC.ubah('Konten', p.id, { id_bab: 'ARSIP-' + k.id_bab }); return { ok: true }; } });

/* ---------- Bank soal */
CC.soalAdmin = function (q, petaBab) { return { id: q.id, level: q.level, id_bab: q.id_bab, bab: q.id_bab && petaBab[q.id_bab] ? petaBab[q.id_bab].judul_bab : '', kompetensi: q.kompetensi, bagian: q.bagian_ujian, tag: q.tag_ujian, tingkat: CC.u.num(q.tingkat_kesulitan, 1), sumber: q.sumber, status: q.status, pertanyaan: q.pertanyaan, pilihan: CC.u.json(q.pilihan, []), kunci: String(q.kunci_jawaban), penjelasan: q.penjelasan, id_audio: q.id_audio, id_bacaan: q.id_bacaan, id_referensi: q.id_referensi, catatan: q.catatan_validasi, dibuat_oleh: q.dibuat_oleh, tgl: q.tgl_dibuat, format: q.format || '', format_auto: CC.formatSoal ? CC.formatSoal(q) : '', gambar: q.gambar || '', g: CC.gambarSoal ? CC.gambarSoal(q.gambar) : null }; };
CC.daftar('admin.soal.list', { roles: ['admin'], fn: function (ctx, p) {
  var pb = CC.petaBab(), semua = CC.semua('BankSoal'), hit = { draf: 0, menunggu_validasi: 0, terbit: 0, ditolak: 0 }, q = String(p.q || '').toLowerCase();
  semua.forEach(function (x) { if (hit[x.status] !== undefined) hit[x.status]++; });
  var rows = semua.filter(function (x) {
    if (p.status && x.status !== p.status) return false;
    if (p.level && x.level !== p.level) return false;
    if (p.kompetensi && x.kompetensi !== p.kompetensi) return false;
    if (p.sumber && x.sumber !== p.sumber) return false;
    if (p.tag && String(x.tag_ujian).indexOf(p.tag) < 0) return false;
    if (p.id_bab && x.id_bab !== p.id_bab) return false;
    if (q && (x.pertanyaan + ' ' + x.id).toLowerCase().indexOf(q) < 0) return false;
    return true;
  });
  var hal = Math.max(1, CC.u.num(p.hal, 1)), per = 50;
  return { hitung: hit, total: rows.length, hal: hal, per: per, rows: rows.slice((hal - 1) * per, hal * per).map(function (x) { return CC.soalAdmin(x, pb); }) };
} });
CC.validasiSoal = function (p) {
  var f = {}, pil = (p.pilihan || []).map(function (x) { return CC.u.teks(x, 200); }).filter(String);
  if (CC.LEVEL.indexOf(p.level) < 0) f.level = 'Pilih level';
  if (CC.KOMPETENSI.indexOf(p.kompetensi) < 0) f.kompetensi = 'Pilih kompetensi';
  if (!CC.u.teks(p.pertanyaan)) f.pertanyaan = 'Wajib diisi';
  if (pil.length < 2) f.pilihan = 'Minimal 2 pilihan';
  var k = CC.u.num(p.kunci, -1); if (k < 0 || k >= pil.length) f.kunci = 'Pilih kunci jawaban';
  if (p.gambar && CC.gambarSoal && !CC.gambarSoal(p.gambar)) f.gambar = 'Gunakan tautan Google Drive, tautan https, atau img/soal/nama.svg';
  if (Object.keys(f).length) throw CC.tolak('Periksa isian soal.', f);
  return pil;
};
CC.daftar('admin.soal.simpan', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var pil = CC.validasiSoal(p), ada = p.id ? CC.ambil('BankSoal', p.id) : null;
  var o = { tahap: p.kompetensi, level: p.level, id_bab: CC.u.teks(p.id_bab, 20), tag_ujian: CC.u.teks(p.tag, 30) || 'umum', bagian_ujian: CC.u.teks(p.bagian, 30) || (p.kompetensi === 'kotoba' || p.kompetensi === 'kanji' || p.kompetensi === 'hiragana' || p.kompetensi === 'katakana' ? 'moji_goi' : p.kompetensi), tingkat_kesulitan: Math.max(1, Math.min(5, CC.u.num(p.tingkat, 2))), id_audio: CC.u.teks(p.id_audio, 20), id_bacaan: CC.u.teks(p.id_bacaan, 20), tipe: 'pg', pertanyaan: CC.u.teks(p.pertanyaan, 600), pilihan: JSON.stringify(pil), kunci_jawaban: String(CC.u.num(p.kunci)), kompetensi: p.kompetensi, penjelasan: CC.u.teks(p.penjelasan, 600), format: CC.FORMAT_SOAL && CC.FORMAT_SOAL[p.format] ? p.format : '', gambar: CC.u.teks(p.gambar, 700) };
  if (ada) { if (ada.sumber === 'AI' && ada.status !== 'terbit') o.status = 'menunggu_validasi'; CC.ubah('BankSoal', p.id, o); return { id: p.id }; }
  o.id = CC.id('Q'); o.sumber = 'manual'; o.status = p.status === 'terbit' ? 'terbit' : 'draf'; o.dibuat_oleh = ctx.u.id; o.tgl_dibuat = CC.u.waktu();
  CC.tambah('BankSoal', o); return { id: o.id };
} });
CC.daftar('admin.soal.validasi', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var ids = (p.ids || (p.id ? [p.id] : [])).slice(0, 200), n = 0;
  ids.forEach(function (id) { var q = CC.ambil('BankSoal', id); if (!q) return; CC.ubah('BankSoal', id, { status: p.setuju ? 'terbit' : (p.status || 'ditolak'), catatan_validasi: CC.u.teks(p.catatan, 200) + (p.setuju ? '' : ''), dibuat_oleh: q.dibuat_oleh }); n++; });
  return { diproses: n };
} });

/* ---------- Data materi (Kosakata, Kanji, PolaBunpou, Bacaan, Audio) */
CC.daftar('admin.data.list', { roles: ['admin'], fn: function (ctx, p) {
  var t = p.tabel; if (!CC.TABEL_MATERI[t] || t === 'BankSoal') throw CC.tolak('Tabel tidak dikenal.');
  var q = String(p.q || '').toLowerCase(), st = CC.TABEL_MATERI[t].status;
  var rows = CC.semua(t).filter(function (r) { return (!p.level || r.level === p.level) && (!p.status || r[st] === p.status) && (!q || JSON.stringify(r).toLowerCase().indexOf(q) >= 0); });
  return { kolom: CC.SKEMA[t], total: rows.length, rows: rows.slice(0, 400), menunggu: CC.semua(t).filter(function (r) { return r[st] === 'menunggu'; }).length };
} });
CC.daftar('admin.data.simpan', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var t = p.tabel, d = CC.TABEL_MATERI[t]; if (!d || t === 'BankSoal') throw CC.tolak('Tabel tidak dikenal.');
  var r = p.data || {}, f = {}; d.wajib.forEach(function (k) { if (!CC.u.teks(r[k])) f[k] = 'Wajib diisi'; });
  if (Object.keys(f).length) throw CC.tolak('Kolom wajib belum lengkap.', f);
  var o = {}; CC.SKEMA[t].forEach(function (k) { if (k !== 'id' && r[k] !== undefined) o[k] = CC.u.teks(r[k], 4000); });
  if (!o[d.status]) o[d.status] = 'terbit';
  if (t === 'Audio') {
    /* hasil uji kenaturalan hanya lewat admin.audio.uji; audio yang berkas/naskahnya berubah wajib diuji ulang */
    CC.KOLOM_UJI_AUDIO.forEach(function (k) { delete o[k]; });
    var lama = r.id ? CC.ambil('Audio', r.id) : null;
    if (!lama || (o.tautan_drive !== undefined && o.tautan_drive !== lama.tautan_drive) || (o.transkrip !== undefined && o.transkrip !== lama.transkrip)) { o.status_uji_kenaturalan = 'belum'; o.skor_kenaturalan = ''; }
    if (o.kecepatan && ['normal', 'lambat'].indexOf(o.kecepatan) < 0) o.kecepatan = 'normal';
  }
  var id = r.id || CC.id(d.pre); CC.simpanBaris(t, id, o); return { id: id };
} });
CC.daftar('admin.data.validasi', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var d = CC.TABEL_MATERI[p.tabel]; if (!d) throw CC.tolak('Tabel tidak dikenal.');
  var n = 0, ids = p.semua ? CC.cari(p.tabel, function (r) { return r[d.status] === 'menunggu' || r[d.status] === 'menunggu_validasi'; }).map(function (r) { return r.id; }) : (p.ids || []);
  ids.forEach(function (id) { if (CC.ambil(p.tabel, id)) { var patch = {}; patch[d.status] = p.setuju ? 'terbit' : 'ditolak'; CC.ubah(p.tabel, id, patch); n++; } });
  return { diproses: n };
} });

/* ---------- Audio & uji kenaturalan (PRD 5.15) */
CC.KOLOM_UJI_AUDIO = ['status_uji_kenaturalan', 'skor_kenaturalan', 'skor_kejelasan', 'skor_kecepatan', 'penguji', 'catatan_uji', 'tgl_uji'];
CC.daftar('admin.audio.list', { roles: ['admin'], fn: function (ctx, p) {
  var pakaiSoal = {}, pakaiKata = {};
  CC.semua('BankSoal').forEach(function (q) { if (q.id_audio) pakaiSoal[q.id_audio] = (pakaiSoal[q.id_audio] || 0) + 1; });
  CC.semua('Kosakata').forEach(function (k) { if (k.id_audio) pakaiKata[k.id_audio] = (pakaiKata[k.id_audio] || 0) + 1; });
  var ambang = CC.setNum('AMBANG_KENATURALAN') || 4;
  var rows = CC.semua('Audio').filter(function (a) { return (!p.level || a.level === p.level) && (!p.status || (a.status_uji_kenaturalan || 'belum') === p.status); }).map(function (a) {
    return { id: a.id, level: a.level, id_bab: a.id_bab, jenis: a.jenis, judul: a.judul, kecepatan: a.kecepatan || 'normal', tautan: a.tautan_drive, url: CC.urlAudio(a.tautan_drive), transkrip: a.transkrip, sumber: a.sumber_audio, pengisi: a.pengisi_suara, jenis_suara: a.jenis_suara,
      uji: a.status_uji_kenaturalan || 'belum', skor: a.skor_kenaturalan, skor_kejelasan: a.skor_kejelasan, skor_kecepatan: a.skor_kecepatan, penguji: a.penguji, catatan: a.catatan_uji, tgl_uji: a.tgl_uji, siap: CC.audioSiap(a), soal: pakaiSoal[a.id] || 0, kosakata: pakaiKata[a.id] || 0 };
  });
  return { ambang: ambang, rows: rows, ringkas: { total: rows.length, siap: rows.filter(function (r) { return r.siap; }).length, belum: rows.filter(function (r) { return r.uji === 'belum'; }).length, ditolak: rows.filter(function (r) { return r.uji === 'ditolak'; }).length, tanpa_berkas: rows.filter(function (r) { return !r.tautan; }).length },
    choukai_menunggu: CC.semua('BankSoal').filter(function (q) { return q.status === 'terbit' && !CC.soalAudioOk(q); }).length };
} });
CC.daftar('admin.audio.uji', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var a = CC.ambil('Audio', p.id); if (!a) throw CC.tolak('Audio tidak ditemukan.');
  if (!String(a.tautan_drive || '').trim()) throw CC.tolak('Audio belum punya berkas. Unggah atau tempel tautan Drive dulu.');
  var sk = function (v, nama) { var n = CC.u.num(v, NaN); if (!(n >= 1 && n <= 5)) throw CC.tolak('Nilai ' + nama + ' harus 1 sampai 5.', { [nama]: '1–5' }); return Math.round(n); };
  var nat = sk(p.skor_kenaturalan, 'skor_kenaturalan'), jel = sk(p.skor_kejelasan, 'skor_kejelasan'), kec = sk(p.skor_kecepatan, 'skor_kecepatan');
  var penguji = CC.u.teks(p.penguji, 80); if (!penguji) throw CC.tolak('Tulis nama penguji (penutur asli atau pengajar mahir).', { penguji: 'Wajib diisi' });
  var ambang = CC.setNum('AMBANG_KENATURALAN') || 4, lulus = nat >= ambang;
  CC.ubah('Audio', a.id, { status_uji_kenaturalan: lulus ? 'lulus' : 'ditolak', skor_kenaturalan: nat, skor_kejelasan: jel, skor_kecepatan: kec, penguji: penguji, catatan_uji: CC.u.teks(p.catatan, 500), tgl_uji: CC.u.waktu() });
  CC.catat(ctx.u.id, 'audio.uji', a.id, { skor: nat, lulus: lulus });
  return { id: a.id, lulus: lulus, ambang: ambang, pesan: lulus ? 'Audio lolos uji dan siap dipakai.' : 'Nilai kenaturalan di bawah ' + ambang + '. Audio ditolak; buat ulang lalu uji lagi.' };
} });
CC.daftar('admin.audio.unggah', { roles: ['admin'], kunciSendiri: true, fn: function (ctx, p) {
  var a = CC.ambil('Audio', p.id); if (!a) throw CC.tolak('Simpan data audio dulu, lalu unggah berkasnya.');
  var b = p.berkas || {}, mime = String(b.mime || '');
  if (!/^audio\/(mpeg|mp3|mp4|x-m4a|aac|ogg|wav|x-wav|webm)$/.test(mime)) throw CC.tolak('Format audio harus MP3, M4A, OGG, WAV, atau WEBM.');
  if (String(b.data || '').length > 14e6) throw CC.tolak('Berkas audio maksimal ±10 MB.');
  var idBerkas = CC.env.simpanBerkas({ folder: 'AUDIO', nama: (a.level + '_' + a.id + '_' + (a.kecepatan || 'normal') + '_' + (b.nama || 'audio')).slice(0, 90), mime: mime, data: b.data });
  var tautan = CC.env.urlBerkas ? CC.env.urlBerkas(idBerkas) : 'https://drive.google.com/file/d/' + idBerkas + '/view';
  return CC.tulis(function () {
    CC.ubah('Audio', a.id, { tautan_drive: tautan, status_uji_kenaturalan: 'belum', skor_kenaturalan: '', durasi_detik: CC.u.num(p.durasi) || a.durasi_detik });
    CC.catat(ctx.u.id, 'audio.unggah', a.id, { berkas: idBerkas });
    return { id: a.id, tautan: tautan, pesan: 'Berkas tersimpan di Drive. Lakukan uji kenaturalan sebelum audio dipakai.' };
  });
} });

/* Gambar soal / bacaan (v1.3.0): disimpan di Drive folder Materi/Gambar, dapat dilihat siapa saja yang punya tautan */
CC.daftar('admin.gambar.unggah', { roles: ['admin'], kunciSendiri: true, fn: function (ctx, p) {
  var b = p.berkas || {}, mime = String(b.mime || '');
  if (!/^image\/(png|jpeg|jpg|webp|gif|svg\+xml)$/.test(mime)) throw CC.tolak('Format gambar harus PNG, JPG, WEBP, GIF, atau SVG.');
  if (String(b.data || '').length > 4e6) throw CC.tolak('Gambar maksimal ±3 MB. Kecilkan dulu ukurannya.');
  var idBerkas = CC.env.simpanBerkas({ folder: 'GAMBAR', nama: ((p.awalan === 'kana' ? 'kana_' : 'soal_') + CC.u.hari() + '_' + (b.nama || 'gambar')).slice(0, 90), mime: mime, data: b.data });
  var tautan = 'https://drive.google.com/thumbnail?id=' + idBerkas + '&sz=w1000';
  return CC.tulis(function () { CC.catat(ctx.u.id, 'gambar.unggah', idBerkas, { nama: CC.u.teks(b.nama, 80) }); return { id: idBerkas, tautan: tautan, pesan: 'Gambar tersimpan di Drive. Tautan sudah diisikan ke kolom gambar.' }; });
} });

/* ---------- Impor CSV: pindai dulu (dryRun), data masuk berstatus menunggu */
CC.parseCsv = function (teks) {
  var rows = [], row = [], sel = '', kutip = false, s = String(teks || '').replace(/^﻿/, '');
  var pemisah = (s.split('\n')[0].split(';').length > s.split('\n')[0].split(',').length) ? ';' : ',';
  for (var i = 0; i < s.length; i++) {
    var c = s[i];
    if (kutip) { if (c === '"') { if (s[i + 1] === '"') { sel += '"'; i++; } else kutip = false; } else sel += c; }
    else if (c === '"') kutip = true;
    else if (c === pemisah) { row.push(sel); sel = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; row.push(sel); sel = ''; if (row.some(function (x) { return x.trim() !== ''; })) rows.push(row); row = []; }
    else sel += c;
  }
  row.push(sel); if (row.some(function (x) { return x.trim() !== ''; })) rows.push(row);
  return rows;
};
CC.daftar('admin.impor', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var t = p.tabel, d = CC.TABEL_MATERI[t]; if (!d) throw CC.tolak('Pilih tabel tujuan.');
  var rows = CC.parseCsv(p.csv); if (rows.length < 2) throw CC.tolak('CSV kosong atau tanpa baris data. Baris pertama wajib berisi nama kolom.');
  if (rows.length > 3001) throw CC.tolak('Maksimal 3000 baris per impor. Pecah berkas Anda.');
  var head = rows[0].map(function (h) { return String(h).trim().toLowerCase(); }), kolomSah = CC.SKEMA[t];
  var kurang = d.wajib.filter(function (k) { return head.indexOf(k) < 0; });
  if (kurang.length) throw CC.tolak('Kolom wajib tidak ada: ' + kurang.join(', ') + '. Kolom yang dikenali: ' + kolomSah.join(', '));
  var tidakDikenal = head.filter(function (h) { return h && kolomSah.indexOf(h) < 0; });
  var ada = {}; CC.semua(t).forEach(function (r) { ada[d.kunci(r)] = 1; });
  /* v1.8.6: kolom id_audio / id_bacaan boleh berisi JUDUL audio/bacaan; diganti ke id-nya saat impor */
  var petaJudul = {}; if (t === 'BankSoal') ['Audio', 'Bacaan'].forEach(function (tb) { petaJudul[tb] = {}; CC.semua(tb).forEach(function (r) { petaJudul[tb][r.id] = r.id; petaJudul[tb][r.level + '|' + r.judul] = r.id; }); });
  var dilihat = {}, hasil = { total: rows.length - 1, masuk: 0, duplikat: 0, galat: 0, contoh_galat: [], kolom_diabaikan: tidakDikenal }, baru = [];
  rows.slice(1).forEach(function (r, i) {
    var o = {}; head.forEach(function (h, j) { if (kolomSah.indexOf(h) >= 0 && h !== 'id') o[h] = CC.u.teks(r[j], 4000); });
    var kosong = d.wajib.filter(function (k) { return !o[k]; });
    if (o.level && CC.LEVEL.indexOf(String(o.level).toUpperCase()) < 0) kosong.push('level (N5/N4/N3)'); else if (o.level) o.level = String(o.level).toUpperCase();
    if (t === 'BankSoal') {
      var pil = String(o.pilihan || '').split('|').map(function (x) { return x.trim(); }).filter(String);
      var kj = String(o.kunci_jawaban || '').trim().toUpperCase(), ki = /^[A-D]$/.test(kj) ? kj.charCodeAt(0) - 65 : CC.u.num(kj, -1);
      if (pil.length < 2) kosong.push('pilihan (pisahkan dengan |)'); if (ki < 0 || ki >= pil.length) kosong.push('kunci_jawaban (A-D atau 0-3)');
      if (CC.KOMPETENSI.indexOf(o.kompetensi) < 0) kosong.push('kompetensi');
      o.pilihan = JSON.stringify(pil); o.kunci_jawaban = String(ki);
      [['id_audio', 'Audio'], ['id_bacaan', 'Bacaan']].forEach(function (x) {
        if (!o[x[0]]) return; var idR = petaJudul[x[1]][o[x[0]]] || petaJudul[x[1]][o.level + '|' + o[x[0]]];
        if (idR) o[x[0]] = idR; else kosong.push(x[1] + ' "' + o[x[0]] + '" belum ada (impor ' + x[1] + ' dulu)');
      });
    }
    if (kosong.length) { hasil.galat++; if (hasil.contoh_galat.length < 15) hasil.contoh_galat.push('Baris ' + (i + 2) + ': ' + kosong.join(', ')); return; }
    var k = d.kunci(o); if (ada[k] || dilihat[k]) { hasil.duplikat++; return; }
    dilihat[k] = 1; baru.push(o);
  });
  hasil.masuk = baru.length;
  if (!p.dryRun && baru.length) {
    var now = CC.u.waktu(); hasil.bab_baru = CC.buatBabPelengkap(baru);
    CC.tambahBanyak(t, baru.map(function (o) {
      o.id = CC.id(d.pre);
      if (t === 'BankSoal') { o.status = 'menunggu_validasi'; o.sumber = 'manual'; o.tipe = 'pg'; o.tahap = o.kompetensi; o.bagian_ujian = o.bagian_ujian || (['kotoba', 'kanji', 'hiragana', 'katakana'].indexOf(o.kompetensi) >= 0 ? 'moji_goi' : o.kompetensi); o.tingkat_kesulitan = o.tingkat_kesulitan || 2; o.dibuat_oleh = 'impor ' + ctx.u.id; o.tgl_dibuat = now; }
      else o[d.status] = 'menunggu';
      return o;
    }));
  }
  hasil.dryRun = !!p.dryRun;
  return hasil;
} });

/* ---------- Sumber konten & lisensi */
CC.daftar('admin.sumber.list', { roles: ['admin'], fn: function () { return CC.semua('SumberKonten'); } });
CC.daftar('admin.sumber.simpan', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  if (!CC.u.teks(p.judul)) throw CC.tolak('Judul wajib diisi.', { judul: 'Wajib' });
  var o = {}; CC.SKEMA.SumberKonten.forEach(function (k) { if (k !== 'id') o[k] = CC.u.teks(p[k], 500); });
  var id = p.id || CC.id('SK'); CC.simpanBaris('SumberKonten', id, o); return { id: id };
} });

/* ---------- Pengaturan (allowlist kunci) */
CC.SET_DICATAT = { MODE_DEMO: 1, JEDA_ULANG_PLACEMENT_JAM: 1, MODE_PENDAFTARAN: 1, AMBANG_KENATURALAN: 1, BATAS_PUTAR_UJIAN: 1, PAKET_SIMULASI: 1, TTS_SUARA: 1, TTS_SUARA_2: 1, TTS_MODEL: 1, TTS_BATAS_HARIAN: 1, CS_WA: 1, CS_AKTIF: 1 };
CC.daftar('admin.pengaturan.get', { roles: ['admin'], fn: function () {
  return Object.keys(CC.DEFAULT_SET).filter(function (k) { return k.indexOf('AI_') !== 0 && k !== 'MODE_ANAK' && k !== 'TTS_TERPAKAI'; }).map(function (k) { return { id: k, nilai: /^TTS_SUARA/.test(k) ? (CC.suaraValid(CC.set(k)) || CC.set(k)) : CC.set(k), bawaan: CC.DEFAULT_SET[k], ket: CC.KET_SET[k] || '' }; });
} });
CC.daftar('admin.pengaturan.simpan', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var n = 0, f = {};
  Object.keys(p.nilai || {}).forEach(function (k) {
    if (!CC.DEFAULT_SET.hasOwnProperty(k)) return;
    var v = String(p.nilai[k] === null || p.nilai[k] === undefined ? '' : p.nilai[k]).trim();
    if ((k === 'AMBANG_UJIAN' || k === 'STRUKTUR_SIMULASI') && v) { try { JSON.parse(v); } catch (e) { f[k] = 'JSON tidak valid'; return; } }
    if (k === 'APP_URL' && v && !/^https:\/\/[^\s]+$/.test(v)) { f[k] = 'Harus diawali https://'; return; }
    if (k === 'MODE_DEMO' && ['aktif', 'nonaktif'].indexOf(v) < 0) { f[k] = 'Isi aktif atau nonaktif'; return; }
    if (k === 'MODE_PENDAFTARAN' && ['terbuka', 'undangan'].indexOf(v) < 0) { f[k] = 'Isi terbuka atau undangan'; return; }
    if ((k === 'JEDA_ULANG_PLACEMENT_JAM' || k === 'BATAS_DAFTAR_HARIAN' || k === 'BATAS_PUTAR_UJIAN' || k === 'BERHENTI_TIDAK_TAHU') && v && !(/^\d+$/.test(v))) { f[k] = 'Isi angka bulat'; return; }
    if (k === 'AMBANG_KENATURALAN' && v && !(/^[1-5]$/.test(v))) { f[k] = 'Isi 1 sampai 5'; return; }
    if (k === 'PAKET_SIMULASI' && v) { try { JSON.parse(v); } catch (e) { f[k] = 'JSON tidak valid'; return; } }
    if ((k === 'TTS_SUARA' || k === 'TTS_SUARA_2') && v) { if (!CC.suaraValid(v)) { f[k] = 'Nama suara Gemini tidak valid (mis. Kore, Charon)'; return; } v = CC.suaraValid(v); }
    if (k === 'TTS_MODEL' && v && !(/^[\w.-]{3,80}$/.test(v) && /tts/i.test(v))) { f[k] = 'Isi ID model TTS Gemini (mis. gemini-3.8-flash-tts)'; return; }
    if (k === 'TTS_BATAS_HARIAN' && v && !(/^\d+$/.test(v))) { f[k] = 'Isi angka bulat (0 = tanpa batas)'; return; }
    if (k === 'CS_AKTIF' && ['0', '1'].indexOf(v) < 0) { f[k] = 'Isi 1 (tampil) atau 0 (sembunyi)'; return; }
    if (k === 'CS_WA' && v) { var hp = CC.u.hp(v); if (!hp) { f[k] = 'Nomor WhatsApp tidak valid (mis. 081234567890)'; return; } v = '0' + hp.replace(/^62/, ''); }
    if (k === 'CS_PESAN') v = v.slice(0, 500);
    var lama = String(CC.set(k));
    if (lama === v) return;
    CC.simpanSet(k, v, ctx.u.id); n++;
    if (CC.SET_DICATAT[k]) CC.catat(ctx.u.id, 'pengaturan.' + k.toLowerCase(), '', { dari: lama, ke: v });
  });
  if (Object.keys(f).length) throw CC.tolak('Sebagian pengaturan tidak valid.', f);
  return { disimpan: n };
} });

/* ---------- Detail siswa & timpa jalur */
CC.daftar('admin.siswa.detail', { roles: ['admin'], fn: function (ctx, p) {
  var u = CC.ambil('Pengguna', p.id_siswa); if (!u) throw CC.tolak('Siswa tidak ditemukan.');
  var j = CC.jalurSiswa(u.id), stJ = j ? CC.statusJalur(u.id, j) : { daftar: [] }, s = CC.statSiswa(u.id), profil = CC.profil(u.id);
  return {
    siswa: CC.publikUser(u), jalur: j ? { target: j.target_ujian, tgl_ujian: j.tgl_ujian, level_awal: j.level_awal, level: j.level_saat_ini, target_harian: j.target_harian, menit_harian: j.menit_harian, ditimpa_admin: String(j.ditimpa_admin) === '1', placement: j.tgl_placement } : null,
    bab: stJ.daftar.map(function (x) { return { id: x.id, judul: x.b.judul_bab, level: x.b.level, st: x.st }; }),
    profil: Object.keys(profil).map(function (k) { return { k: k, label: CC.LABEL_KOMP[k], skor: profil[k].skor, tingkat: profil[k].tingkat, jumlah: profil[k].jumlah }; }),
    statistik: { sesi: s.total_sesi, soal: s.total_soal, akurasi: s.total_soal ? Math.round(s.total_benar / s.total_soal * 100) : 0, menit: s.total_menit, streak: s.streak, aktif: s.aktif },
    tagihan: CC.cari('Tagihan', function (t) { return t.id_siswa === u.id && t.status !== 'batal'; }).map(function (t) { return CC.tagihanKlien(t); }),
    kode: (function () { var k = CC.kodeSiswa ? CC.kodeSiswa(u.id) : null; return k ? { kode: k.id, dipakai_pada: k.dipakai_pada } : null; })()
  };
} });
CC.daftar('admin.jalur.simpan', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var uid = p.id_siswa; if (!CC.ambil('Pengguna', uid)) throw CC.tolak('Siswa tidak ditemukan.');
  var patch = {};
  if (p.target && CC.TARGET[p.target]) patch.target_ujian = p.target;
  if (p.tgl_ujian !== undefined) patch.tgl_ujian = CC.u.teks(p.tgl_ujian, 10);
  if (p.level_awal && CC.LEVEL.indexOf(p.level_awal) >= 0) patch.level_awal = p.level_awal;
  if (p.urutan && p.urutan.length) { var pb = CC.petaBab(); patch.urutan = p.urutan.filter(function (id) { return pb[id]; }); patch.ditimpa_admin = '1'; }
  if (p.reset) patch.ditimpa_admin = '0';
  if (p.tandai) { Object.keys(p.tandai).forEach(function (id) { var st = p.tandai[id]; if (['sudah', 'belum', 'ulang'].indexOf(st) >= 0) CC.simpanBaris('Progres', uid + '|' + id, { id_siswa: uid, id_bab: id, status_penguasaan: st, persen: st === 'sudah' ? 100 : 0, tgl_update: CC.u.waktu() }); }); }
  var j = CC.perbaruiJalur(uid, patch);
  return { ok: true, level: j.level_saat_ini, ditimpa_admin: String(j.ditimpa_admin) === '1' };
} });

/* ---------- Integrasi WhatsApp (Fonnte) & email — token hanya di Script Properties */
CC.RAHASIA_DASHBOARD = ['FONNTE_TOKEN', 'GOOGLE_CLIENT_ID'];
CC.daftar('admin.integrasi.get', { roles: ['admin'], fn: function () {
  var t = CC.env.rahasia.get('FONNTE_TOKEN'), tts = CC.penyediaTTS ? CC.penyediaTTS() : null;
  return { fonnte: { ada: !!t, samar: CC.env.rahasia.samar(t) }, gemini_tts: { ada: !!tts, penyedia: tts ? tts.penyedia : '' }, google_client_id: CC.env.rahasia.get('GOOGLE_CLIENT_ID') || '', email_sisa: CC.env.kuotaEmail ? CC.env.kuotaEmail() : null, app_url: CC.set('APP_URL'), kanal: CC.set('KANAL_NOTIF'), notif_aktif: String(CC.set('NOTIF_AKTIF')) === '1', server: !!CC.env.server };
} });
CC.daftar('admin.integrasi.simpan', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var n = 0;
  Object.keys(p.rahasia || {}).forEach(function (k) {
    if (CC.RAHASIA_DASHBOARD.indexOf(k) < 0) return;
    var v = String(p.rahasia[k] || '').trim(); if (!v) return;
    if (k === 'GOOGLE_CLIENT_ID' && v !== '__HAPUS__' && !/^[\w-]+\.apps\.googleusercontent\.com$/.test(v)) throw CC.tolak('Client ID harus berakhiran .apps.googleusercontent.com', { GOOGLE_CLIENT_ID: 'Format tidak valid' });
    if (k === 'GOOGLE_CLIENT_ID') CC.catat(ctx.u.id, 'pengaturan.google_client_id', '', { ke: v === '__HAPUS__' ? '(dihapus)' : v });
    if (v === '__HAPUS__') CC.env.rahasia.hapus(k); else CC.env.rahasia.set(k, v); n++;
  });
  return { disimpan: n };
} });
CC.daftar('admin.integrasi.uji', { roles: ['admin'], fn: function (ctx, p) {
  var kanal = p.kanal === 'wa' ? 'wa' : 'email', tujuan = kanal === 'wa' ? CC.u.hp(p.tujuan) : CC.u.email(p.tujuan);
  if (!tujuan) throw CC.tolak(kanal === 'wa' ? 'Nomor WhatsApp tidak valid.' : 'Email tidak valid.');
  var r; try { r = CC.env.kirim(kanal, tujuan, 'Uji notifikasi ' + CC.set('NAMA_LEMBAGA'), 'Pesan uji dari ' + CC.set('NAMA_LEMBAGA') + '. Bila pesan ini sampai, pengaturan ' + (kanal === 'wa' ? 'WhatsApp' : 'email') + ' sudah benar.'); } catch (e) { r = { ok: false, galat: e.message }; }
  return r;
} });

/* ---------- Suara Gemini TTS (v1.4.0, menggantikan Google Cloud TTS v1.2)
 * Suara dibuat SEKALI di server lalu disimpan sebagai WAV di folder AUDIO Drive, tetap melewati uji kenaturalan per bab.
 * Memakai kunci Gemini yang sama dengan AI Sensei (Pengaturan_AI → AI_KEY_<id>, Script Properties) — tanpa billing Cloud.
 * Paket gratis Gemini TTS sangat terbatas (±3 permintaan/menit, ±10/hari), jadi banyak kata/kalimat digabung dalam SATU
 * permintaan dengan jeda panjang di antaranya, lalu audionya dipotong di jeda terpanjang (CC.potongPcm, murni JS).
 * Dialog dua pembicara memakai satu permintaan multi-pembicara (女 = suara utama, 男 = suara kedua). */
var CC = (typeof CC !== 'undefined' && CC) ? CC : {};
CC.A = CC.A || {}; CC.daftar = CC.daftar || function (n, d) { CC.A[n] = d; };
CC.SUMBER_TTS = 'tts-gemini';
CC.SUMBER_TTS_LAMA = { 'tts-google': 1, 'tts-gemini': 1 };
CC.SUARA_TTS = [
  ['Kore', 'Kore · perempuan, tegas'], ['Aoede', 'Aoede · perempuan, ringan'], ['Leda', 'Leda · perempuan, muda'], ['Zephyr', 'Zephyr · perempuan, cerah'],
  ['Despina', 'Despina · perempuan, halus'], ['Callirrhoe', 'Callirrhoe · perempuan, santai'], ['Autonoe', 'Autonoe · perempuan, jernih'], ['Erinome', 'Erinome · perempuan, jelas'],
  ['Laomedeia', 'Laomedeia · perempuan, ceria'], ['Achernar', 'Achernar · perempuan, lembut'], ['Gacrux', 'Gacrux · perempuan, dewasa'], ['Pulcherrima', 'Pulcherrima · perempuan, lugas'],
  ['Vindemiatrix', 'Vindemiatrix · perempuan, kalem'], ['Sulafat', 'Sulafat · perempuan, hangat'],
  ['Charon', 'Charon · laki-laki, informatif'], ['Puck', 'Puck · laki-laki, ceria'], ['Orus', 'Orus · laki-laki, tegas'], ['Fenrir', 'Fenrir · laki-laki, bersemangat'],
  ['Iapetus', 'Iapetus · laki-laki, jernih'], ['Enceladus', 'Enceladus · laki-laki, berbisik'], ['Umbriel', 'Umbriel · laki-laki, santai'], ['Algieba', 'Algieba · laki-laki, halus'],
  ['Algenib', 'Algenib · laki-laki, serak'], ['Rasalgethi', 'Rasalgethi · laki-laki, informatif'], ['Alnilam', 'Alnilam · laki-laki, mantap'], ['Schedar', 'Schedar · laki-laki, datar'],
  ['Achird', 'Achird · laki-laki, ramah'], ['Zubenelgenubi', 'Zubenelgenubi · laki-laki, santai'], ['Sadachbia', 'Sadachbia · laki-laki, hidup'], ['Sadaltager', 'Sadaltager · laki-laki, berwawasan']
];
CC.TTS_MODEL = [['gemini-3.8-flash-tts', 'Gemini 3.8 Flash TTS (bawaan)'], ['gemini-3.8-flash-lite-tts', 'Gemini 3.8 Flash-Lite TTS (lebih hemat)'], ['gemini-3.1-flash-tts-preview', 'Gemini 3.1 Flash TTS (preview lama)'], ['gemini-2.5-pro-preview-tts', 'Gemini 2.5 Pro TTS (preview lama)']];
CC.TTS_MAKS_ITEM = 12;       /* item satu suara per permintaan */
CC.TTS_MAKS_KAR = 900;       /* karakter per permintaan */
CC.TTS_JEDA_DTK = 21;        /* jeda antarpermintaan: paket gratis ±3 permintaan per menit */
CC.JENIS_CHOUKAI = { dialog: 1, pengumuman: 1, pertanyaan: 1 };
CC.audioChoukai = function (a) { return !a.jenis || !!CC.JENIS_CHOUKAI[a.jenis]; };
CC.adaBerkas = function (a) { return !!(a && String(a.tautan_drive || '').trim()); };
CC.sumberTTS = function (a) { return !!(a && CC.SUMBER_TTS_LAMA[a.sumber_audio]); };
/** Nama suara Gemini. Nama lama Chirp 3 (ja-JP-Chirp3-HD-Kore) dipetakan ke Kore. */
CC.suaraValid = function (s) {
  s = String(s || '').trim().replace(/^[a-z]{2,3}-[A-Z]{2}-(Chirp3-HD-|Chirp-HD-)?/, '');
  for (var i = 0; i < CC.SUARA_TTS.length; i++) if (CC.SUARA_TTS[i][0].toLowerCase() === s.toLowerCase()) return CC.SUARA_TTS[i][0];
  return '';
};
CC.modelTTS = function () { var m = String(CC.set('TTS_MODEL') || '').trim(); return /^[\w.-]{3,80}$/.test(m) && /tts/i.test(m) ? m : 'gemini-3.8-flash-tts'; };
/** Kunci Gemini dari Manajemen AI: penyedia berjenis Gemini pertama yang aktif dan punya kunci. */
CC.penyediaTTS = function () { return CC.aiDaftar().filter(function (p) { return p.jenis === 'gemini' && p.punyaKunci && p.aktif; })[0] || CC.aiDaftar().filter(function (p) { return p.jenis === 'gemini' && p.punyaKunci; })[0] || null; };

/* Teks yang dikirim ke TTS: terjemahan dibuang, kanji berfurigana diganti bacaannya (私[わたし] → わたし),
 * spasi pemisah gaya JLPT dan tanda ～ dihapus. Bacaan dari furigana mencegah suara salah membaca kanji. */
CC.teksTTS = function (s) {
  s = String(s || ''); var i = s.indexOf('='); if (i >= 0) s = s.slice(0, i);
  s = s.replace(/[㐀-鿿豈-﫿々〆〇ヵヶ0-9０-９]+\[([^\]]+)\]/g, '$1').replace(/\[[^\]]*\]/g, '');
  return s.replace(/[～〜~]/g, '').replace(/[\s　]+/g, '').trim();
};
/* Transkrip dialog → segmen per pembicara. 女 = suara utama, 男 = suara kedua; pembicara lain bergantian sesuai urutan muncul. */
CC.segmenTTS = function (t, s1, s2) {
  var baris = String(t || '').split(/\n|　(?=[^　：:\n]{1,15}[：:])/), urut = {}, n = 0, out = [];
  baris.forEach(function (b) {
    var m = b.match(/^\s*([^：:\n]{1,15})[：:]([\s\S]*)$/), suara = s1, isi = b;
    if (m) {
      var lbl = CC.polos(m[1]).trim(); isi = m[2];
      if (/女/.test(lbl)) suara = s1; else if (/男/.test(lbl)) suara = s2;
      else { if (!urut.hasOwnProperty(lbl)) urut[lbl] = n++; suara = urut[lbl] % 2 ? s2 : s1; }
    }
    var teks = CC.teksTTS(isi); if (teks) out.push({ teks: teks, suara: suara });
  });
  return out;
};
CC.satuSuara = function (o) { return o.segmen.every(function (s) { return s.suara === o.segmen[0].suara; }); };

/* ---------- Audio murni JS (berjalan sama di GAS, browser demo, dan Node) */
var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
CC.b64keByte = function (s) {
  s = String(s || '').replace(/[^A-Za-z0-9+/\-_]/g, '').replace(/-/g, '+').replace(/_/g, '/');
  var peta = CC._b64peta; if (!peta) { peta = CC._b64peta = {}; for (var k = 0; k < 64; k++) peta[B64.charAt(k)] = k; }
  var n = Math.floor(s.length * 3 / 4), out = new Uint8Array(n), j = 0;
  for (var i = 0; i < s.length; i += 4) {
    var a = peta[s.charAt(i)], b = peta[s.charAt(i + 1)], c = peta[s.charAt(i + 2)], d = peta[s.charAt(i + 3)];
    var x = (a << 18) | (b << 12) | ((c || 0) << 6) | (d || 0);
    if (j < n) out[j++] = (x >> 16) & 255; if (c !== undefined && j < n) out[j++] = (x >> 8) & 255; if (d !== undefined && j < n) out[j++] = x & 255;
  }
  return j === n ? out : out.subarray(0, j);
};
CC.byteKeB64 = function (b) {
  var out = [], i, x;
  for (i = 0; i + 2 < b.length; i += 3) { x = (b[i] << 16) | (b[i + 1] << 8) | b[i + 2]; out.push(B64.charAt(x >> 18) + B64.charAt((x >> 12) & 63) + B64.charAt((x >> 6) & 63) + B64.charAt(x & 63)); }
  if (i < b.length) { x = (b[i] << 16) | ((i + 1 < b.length ? b[i + 1] : 0) << 8); out.push(B64.charAt(x >> 18) + B64.charAt((x >> 12) & 63) + (i + 1 < b.length ? B64.charAt((x >> 6) & 63) : '=') + '='); }
  return out.join('');
};
/** Bytes audio Gemini → PCM 16-bit mono + sample rate. Menerima WAV (RIFF) atau L16/PCM mentah. */
CC.pcmDari = function (bytes, mime) {
  var rate = +((String(mime || '').match(/rate=(\d+)/) || [])[1] || 24000);
  if (bytes.length > 44 && bytes[0] === 82 && bytes[1] === 73 && bytes[2] === 70 && bytes[3] === 70) {   /* RIFF */
    rate = bytes[24] | (bytes[25] << 8) | (bytes[26] << 16) | (bytes[27] << 24);
    var i = 12;
    while (i + 8 <= bytes.length) {
      var id = String.fromCharCode(bytes[i], bytes[i + 1], bytes[i + 2], bytes[i + 3]), len = bytes[i + 4] | (bytes[i + 5] << 8) | (bytes[i + 6] << 16) | (bytes[i + 7] << 24);
      if (id === 'data') return { pcm: bytes.subarray(i + 8, Math.min(bytes.length, i + 8 + (len > 0 ? len : bytes.length))), rate: rate };
      i += 8 + len + (len % 2);
    }
    return { pcm: bytes.subarray(44), rate: rate };
  }
  return { pcm: bytes, rate: rate };
};
CC.wav = function (pcm, rate) {
  var n = pcm.length - (pcm.length % 2), b = new Uint8Array(44 + n), tulis = function (o, s) { for (var i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i); };
  var u32 = function (o, v) { b[o] = v & 255; b[o + 1] = (v >> 8) & 255; b[o + 2] = (v >> 16) & 255; b[o + 3] = (v >>> 24) & 255; }, u16 = function (o, v) { b[o] = v & 255; b[o + 1] = (v >> 8) & 255; };
  tulis(0, 'RIFF'); u32(4, 36 + n); tulis(8, 'WAVEfmt '); u32(16, 16); u16(20, 1); u16(22, 1); u32(24, rate); u32(28, rate * 2); u16(32, 2); u16(34, 16); tulis(36, 'data'); u32(40, n);
  b.set(pcm.subarray(0, n), 44);
  return b;
};
/**
 * Potong PCM 16-bit jadi n bagian di n-1 jeda hening terpanjang (jeda antaritem dibuat dengan <long pause>).
 * Mengembalikan array Uint8Array (tiap bagian diberi bantalan hening 120 ms) atau null bila jeda tidak cukup.
 */
CC.potongPcm = function (pcm, rate, n) {
  var jendela = Math.max(1, Math.round(rate / 100)), jml = Math.floor(pcm.length / 2 / jendela), diam = [], ambang = 700;
  for (var w = 0; w < jml; w++) {
    var maks = 0;
    for (var k = 0; k < jendela; k++) { var o = (w * jendela + k) * 2, v = (pcm[o] | (pcm[o + 1] << 8)); if (v & 0x8000) v = v - 0x10000; if (v < 0) v = -v; if (v > maks) maks = v; }
    diam.push(maks < ambang);
  }
  var awal = 0, akhir = jml; while (awal < jml && diam[awal]) awal++; while (akhir > awal && diam[akhir - 1]) akhir--;
  if (awal >= akhir) return null;
  var celah = [];
  for (var i = awal; i < akhir;) { if (diam[i]) { var j = i; while (j < akhir && diam[j]) j++; celah.push({ a: i, b: j, n: j - i }); i = j; } else i++; }
  var minimal = 22;                       /* ≥ 220 ms */
  var pilih = celah.filter(function (c) { return c.n >= minimal; }).sort(function (x, y) { return y.n - x.n; }).slice(0, n - 1).sort(function (x, y) { return x.a - y.a; });
  if (pilih.length < n - 1) return null;
  var batas = [awal].concat(pilih.map(function (c) { return [c.a, c.b]; }).reduce(function (a, c) { return a.concat(c); }, [])).concat([akhir]), out = [], pad = 12;
  for (var q = 0; q < batas.length; q += 2) {
    var m0 = Math.max(0, batas[q] - pad) * jendela * 2, m1 = Math.min(jml, batas[q + 1] + pad) * jendela * 2;
    out.push(pcm.subarray(m0, m1));
  }
  return out.length === n ? out : null;
};

/* ---------- Kuota & pesan galat */
/** Hari kuota Gemini (reset tengah malam waktu Pasifik ≈ 15.00 WIB). */
CC.hariKuotaTTS = function () { var d = new Date(CC.env.now().getTime() - 8 * 3600e3); return d.toISOString().slice(0, 10); };
CC.pakaiTTS = function () { var j = CC.u.json(CC.set('TTS_TERPAKAI'), {}) || {}, h = CC.hariKuotaTTS(); return { hari: h, permintaan: j.hari === h ? CC.u.num(j.permintaan) : 0, item: j.hari === h ? CC.u.num(j.item) : 0, batas: CC.setNum('TTS_BATAS_HARIAN') }; };
CC.tambahPakaiTTS = function (req, item, oleh) { var p = CC.pakaiTTS(); CC.simpanSet('TTS_TERPAKAI', JSON.stringify({ hari: p.hari, permintaan: p.permintaan + req, item: p.item + item }), oleh); };
CC.pesanTTS = function (kode, raw) {
  var s = String(raw || '');
  if (kode === 429 || /quota|RESOURCE_EXHAUSTED|rate/i.test(s)) return /per.?day|PerDay|daily/i.test(s) ? 'Kuota harian Gemini TTS habis (paket gratis ±10 permintaan/hari, reset sekitar pukul 15.00 WIB). Lanjutkan besok atau aktifkan paket berbayar di AI Studio.' : 'Batas per menit Gemini TTS tercapai. Tunggu sekitar 1 menit lalu lanjutkan.';
  if (kode === 401 || kode === 403 || /API key not valid|API_KEY_INVALID|PERMISSION_DENIED/i.test(s)) return 'Kunci Gemini ditolak. Periksa kunci Google Gemini di menu Manajemen AI.';
  if (kode === 404 || /not found|not supported/i.test(s)) return 'Model TTS "' + CC.modelTTS() + '" tidak tersedia untuk kunci ini. Pilih model TTS lain di Pengaturan.';
  if (/potong|jeda/i.test(s)) return s;
  return 'Gemini TTS menolak permintaan' + (kode ? ' (HTTP ' + kode + ')' : '') + (s ? ': ' + s.slice(0, 160) : '.');
};
CC.cekTTS = function () {
  if (!CC.env.ttsGemini) throw CC.tolak('Pembuat suara tidak tersedia di lingkungan ini.');
  var p = CC.penyediaTTS(); if (!p) throw CC.tolak('Isi kunci Google Gemini dulu di menu Manajemen AI → Penyedia AI. Suara memakai kunci yang sama dengan AI Sensei.');
  return p;
};
CC.gayaTTS = function () { return String(CC.set('TTS_GAYA') || '').slice(0, 300); };
/** Satu permintaan TTS: { teks (gabungan), suara | pembicara[{nama, suara}], model, gaya }. */
CC.permintaanTTS = function (grup) {
  var req = { model: CC.modelTTS(), gaya: CC.gayaTTS() };
  if (grup.length === 1 && !CC.satuSuara(grup[0])) {
    var s = grup[0].segmen, v1 = s[0].suara, nama = function (v) { return v === v1 ? 'A' : 'B'; };
    req.pembicara = [{ nama: 'A', suara: v1 }]; s.forEach(function (x) { if (x.suara !== v1 && req.pembicara.length < 2) req.pembicara.push({ nama: 'B', suara: x.suara }); });
    req.baris = s.map(function (x) { return { pembicara: nama(x.suara), teks: x.teks }; });
    req.teks = req.baris.map(function (x) { return x.pembicara + ': ' + x.teks; }).join('\n');
    return req;
  }
  req.suara = grup[0].segmen[0].suara;
  req.teks = grup.map(function (o) { return o.segmen.map(function (x) { return x.teks; }).join('、'); }).join(' <long pause> ');
  return req;
};
/** Susun antrean permintaan: item satu suara dikelompokkan (maks 12 item / 900 karakter per suara), dialog sendiri. */
CC.rencanaTTS = function (perlu, kecil) {
  var grup = [], buka = {}, maksItem = kecil ? 3 : CC.TTS_MAKS_ITEM;
  perlu.forEach(function (o) {
    if (!CC.satuSuara(o)) { grup.push([o]); return; }
    var v = o.segmen[0].suara, g = buka[v];
    if (!g || g.length >= maksItem || g.kar + o.karakter > CC.TTS_MAKS_KAR) { g = buka[v] = []; g.kar = 0; grup.push(g); }
    g.push(o); g.kar += o.karakter;
  });
  return grup;
};

/* Daftar suara yang dibutuhkan satu bab: kosakata (bacaan), contoh kalimat bunpou, dan transkrip choukai.
 * Rekaman manusia yang sudah ada tidak pernah ditimpa. */
/* Bab untuk suara: bab kurikulum, atau bab virtual KANA (suara suku kata Kana Studio, v1.5.0) */
CC.babTTS = function (id) { return id === CC.KANA_BAB && CC.babKana ? CC.babKana() : CC.petaBab()[id]; };
CC.targetTTS = function (b) {
  var s1 = CC.suaraValid(CC.set('TTS_SUARA')) || 'Kore', s2 = CC.suaraValid(CC.set('TTS_SUARA_2')) || 'Charon';
  var pa = CC.petaAudio(), ref = {}, out = [];
  CC.semua('Audio').forEach(function (a) { if (a.id_referensi && CC.sumberTTS(a)) ref[a.id_referensi] = a; });
  var milik = function (r) { return r.id_bab === b.id && (r.status_validasi === 'terbit' || r.status_validasi === ''); };
  var dorong = function (o, a) {
    o.segmen = o.segmen.filter(function (s) { return s.teks; }); if (!o.segmen.length) return;
    o.audio = a || null; o.manusia = !!(a && !CC.sumberTTS(a) && CC.adaBerkas(a));
    var st = a ? (a.status_uji_kenaturalan || 'belum') : '';
    o.perlu = !o.manusia && (!CC.adaBerkas(a) || st === 'ditolak' || st === 'ulang');
    o.karakter = o.segmen.reduce(function (n, s) { return n + s.teks.length; }, 0);
    out.push(o);
  };
  if (b.id === CC.KANA_BAB && CC.targetKanaTTS) { CC.targetKanaTTS(dorong, ref, s1); return out; }
  CC.cari('Kosakata', milik).forEach(function (k) {
    dorong({ kunci: 'kata:' + k.id, jenis: 'kosakata', judul: k.kata, transkrip: k.baca || k.kata, idKata: k.id, segmen: [{ teks: CC.teksTTS(k.baca || k.kata), suara: s1 }] }, (k.id_audio && pa[k.id_audio]) || ref[k.id] || null);
  });
  CC.cari('PolaBunpou', milik).forEach(function (p) {
    CC.contohPola(p).forEach(function (c, i) {
      var kunci = 'kalimat:' + p.id + (i ? '#' + i : '');
      dorong({ kunci: kunci, jenis: 'kalimat', judul: 'Contoh ' + CC.polos(p.pola) + (i ? ' (' + (i + 1) + ')' : ''), transkrip: c.jp, segmen: [{ teks: CC.teksTTS(c.jp), suara: s1 }] }, ref[kunci] || null);
    });
  });
  CC.cari('Audio', function (a) { return a.id_bab === b.id && a.kecepatan !== 'lambat' && CC.audioChoukai(a) && String(a.transkrip || '').trim(); }).forEach(function (a) {
    dorong({ kunci: 'audio:' + a.id, jenis: a.jenis || 'dialog', judul: a.judul || a.id, transkrip: a.transkrip, idAudio: a.id, segmen: CC.segmenTTS(a.transkrip, s1, s2) }, a);
  });
  return out;
};
CC.statusTTS = function (o) { return o.manusia ? 'rekaman' : !CC.adaBerkas(o.audio) ? 'kosong' : (o.audio.status_uji_kenaturalan || 'belum'); };

CC.daftar('admin.tts.info', { roles: ['admin'], fn: function (ctx, p) {
  var pv = CC.penyediaTTS(), pk = CC.pakaiTTS();
  var res = { aktif: !!pv, server: !!CC.env.server, penyedia: pv ? pv.penyedia : '', suara: CC.suaraValid(CC.set('TTS_SUARA')) || 'Kore', suara_2: CC.suaraValid(CC.set('TTS_SUARA_2')) || 'Charon', model: CC.modelTTS(),
    pilihan: CC.SUARA_TTS, pakai: pk, jeda: CC.TTS_JEDA_DTK, ambang: CC.setNum('AMBANG_KENATURALAN') || 4 };
  res.daftar_bab = (CC.babKana ? [CC.babKana()] : []).concat(CC.bab()).map(function (b) { return { id: b.id, level: b.level, nomor: b.nomor_bab, judul: b.judul_bab }; });
  if (p.id_bab) {
    var b = CC.babTTS(p.id_bab); if (!b) throw CC.tolak('Bab tidak ditemukan.');
    var t = CC.targetTTS(b), r = { perlu: 0, belum: 0, lulus: 0, ditolak: 0, rekaman: 0, karakter_perlu: 0 };
    res.item = t.map(function (o) {
      var st = CC.statusTTS(o); if (o.perlu) { r.perlu++; r.karakter_perlu += o.karakter; } else if (r.hasOwnProperty(st)) r[st]++;
      return { kunci: o.kunci, jenis: o.jenis, judul: o.judul, transkrip: o.transkrip, status: st, perlu: o.perlu, url: CC.adaBerkas(o.audio) && !o.perlu ? CC.urlAudio(o.audio.tautan_drive) : '', suara: o.audio ? o.audio.pengisi_suara || '' : '', karakter: o.karakter };
    });
    r.permintaan = CC.rencanaTTS(t.filter(function (o) { return o.perlu; })).length;
    res.bab = { id: b.id, level: b.level, judul: b.judul_bab }; res.ringkas = r;
  }
  return res;
} });
/* Batas jeda & kuota harian (dicek sebelum memanggil Gemini) */
CC.jagaKuotaTTS = function () {
  var pk = CC.pakaiTTS(); if (pk.batas > 0 && pk.permintaan >= pk.batas) throw CC.tolak('Batas harian Gemini TTS (' + pk.batas + ' permintaan) sudah tercapai. Lanjutkan setelah reset kuota (sekitar pukul 15.00 WIB), atau naikkan TTS_BATAS_HARIAN bila memakai paket berbayar.');
  if (!CC.env.server) return 0;   /* mode pratinjau: Gemini tidak dipanggil, tanpa jeda */
  var t = CC.u.num(CC.env.cache.get('tts_terakhir')), sisa = Math.ceil((t + CC.TTS_JEDA_DTK * 1000 - CC.env.now().getTime()) / 1000);
  return t && sisa > 0 ? sisa : 0;
};
CC.daftar('admin.tts.coba', { roles: ['admin'], kunciSendiri: true, fn: function (ctx, p) {
  var pv = CC.cekTTS(), jeda = CC.jagaKuotaTTS();
  if (jeda) throw CC.tolak('Menunggu jeda Gemini TTS ' + jeda + ' detik (batas permintaan per menit). Coba lagi sebentar.');
  var suara = CC.suaraValid(p.suara) || CC.suaraValid(CC.set('TTS_SUARA')) || 'Kore';
  CC.env.cache.put('tts_terakhir', String(CC.env.now().getTime()), 120);
  var r = CC.env.ttsGemini(pv, { model: CC.modelTTS(), gaya: CC.gayaTTS(), suara: suara, teks: 'こんにちは。ナラルにほんごがっこうへ、ようこそ。いっしょに、がんばりましょう。' });
  CC.tulis(function () { CC.tambahPakaiTTS(1, 0, ctx.u.id); });
  if (!r || !r.ok) throw CC.tolak(CC.pesanTTS(r && r.kode, r && r.galat));
  var a = CC.pcmDari(CC.b64keByte(r.data), r.mime);
  return { url: 'data:audio/wav;base64,' + CC.byteKeB64(CC.wav(a.pcm, a.rate)), suara: suara };
} });
/** Buat suara bab: SATU permintaan Gemini per panggilan (kunciSendiri). Klien memanggil berulang dengan jeda ±21 detik. */
CC.daftar('admin.tts.buat', { roles: ['admin'], kunciSendiri: true, fn: function (ctx, p) {
  var pv = CC.cekTTS();
  var b = CC.babTTS(p.id_bab); if (!b) throw CC.tolak('Bab tidak ditemukan.');
  if (p.paksa) CC.tulis(function () {   /* buat ulang semua suara TTS bab ini (mis. setelah ganti suara); rekaman manusia tidak tersentuh */
    var n = 0; CC.targetTTS(b).forEach(function (o) { if (o.audio && !o.manusia && CC.sumberTTS(o.audio) && CC.adaBerkas(o.audio)) { CC.ubah('Audio', o.audio.id, { status_uji_kenaturalan: 'ulang', skor_kenaturalan: '' }); n++; } });
    if (n) CC.catat(ctx.u.id, 'tts.ulang', b.id, { jumlah: n });
  });
  var perlu = CC.targetTTS(b).filter(function (o) { return o.perlu; });
  if (!perlu.length) return { dibuat: 0, gagal: [], sisa: 0, sisa_permintaan: 0, pesan: 'Semua suara bab ini sudah dibuat.' };
  var jeda = CC.jagaKuotaTTS();
  if (jeda) return { dibuat: 0, gagal: [], sisa: perlu.length, tunggu: jeda, kecil: !!p.kecil, pesan: 'Menunggu jeda ' + jeda + ' detik (batas Gemini per menit).' };
  var rencana = CC.rencanaTTS(perlu, !!p.kecil), grup = rencana[0], req = CC.permintaanTTS(grup);
  CC.env.cache.put('tts_terakhir', String(CC.env.now().getTime()), 120);
  /* panggilan jaringan & penyimpanan Drive di luar lock */
  var r = CC.env.ttsGemini(pv, req), siap = [], gagal = [];
  if (!r || !r.ok) {
    CC.tulis(function () { CC.tambahPakaiTTS(1, 0, ctx.u.id); });
    if (r && r.kode === 429 && !/per.?day|PerDay|daily/i.test(String(r.galat))) return { dibuat: 0, gagal: [], sisa: perlu.length, tunggu: 60, kecil: !!p.kecil, pesan: CC.pesanTTS(429, r.galat) };
    throw CC.tolak(CC.pesanTTS(r && r.kode, r && r.galat));
  }
  var a = CC.pcmDari(CC.b64keByte(r.data), r.mime), potong = grup.length > 1 ? CC.potongPcm(a.pcm, a.rate, grup.length) : [a.pcm];
  if (!potong) {
    CC.tulis(function () { CC.tambahPakaiTTS(1, 0, ctx.u.id); CC.catat(ctx.u.id, 'tts.potong_gagal', b.id, { item: grup.length }); });
    return { dibuat: 0, gagal: [{ judul: grup.length + ' item', galat: 'Jeda antarkata tidak terdeteksi; dicoba lagi dengan kelompok lebih kecil.' }], sisa: perlu.length, kecil: true, tunggu: CC.TTS_JEDA_DTK, pesan: 'Pemisahan audio gagal, mengulang dengan kelompok kecil.' };
  }
  var suaraLabel = 'Gemini ' + (req.pembicara ? req.pembicara.map(function (x) { return x.suara; }).join(' & ') : req.suara);
  grup.forEach(function (o, i) {
    var idB = CC.env.simpanBerkas({ folder: 'AUDIO', nama: (b.id + '_' + o.kunci.replace(/[^\w-]+/g, '-') + '_tts').slice(0, 80) + '.wav', mime: 'audio/wav', data: CC.byteKeB64(CC.wav(potong[i], a.rate)) });
    siap.push({ o: o, tautan: CC.env.urlBerkas ? CC.env.urlBerkas(idB) : 'https://drive.google.com/file/d/' + idB + '/view' });
  });
  var tulis = CC.tulis(function () {
    var n = 0;
    siap.forEach(function (x) {
      var o = x.o, patch = { tautan_drive: x.tautan, sumber_audio: CC.SUMBER_TTS, pengisi_suara: suaraLabel, jenis_suara: 'tts', kecepatan: 'normal', status_validasi: 'terbit', status_uji_kenaturalan: 'belum', skor_kenaturalan: '', skor_kejelasan: '', skor_kecepatan: '', penguji: '', catatan_uji: '', tgl_uji: '' };
      var lama = o.idAudio ? CC.ambil('Audio', o.idAudio) : o.audio ? CC.ambil('Audio', o.audio.id) : null;
      if (lama && !CC.sumberTTS(lama) && CC.adaBerkas(lama)) return;   /* sementara itu admin mengunggah rekaman manusia */
      if (lama) {
        CC.ubah('Audio', lama.id, patch);
        if (o.idKata) { var kt = CC.ambil('Kosakata', o.idKata); if (kt && kt.id_audio !== lama.id) CC.ubah('Kosakata', o.idKata, { id_audio: lama.id }); }
      } else {
        var id = CC.id('AU'); patch.id_bab = b.id; patch.level = b.level; patch.jenis = o.jenis; patch.judul = o.judul; patch.transkrip = o.transkrip; patch.id_referensi = o.idKata || o.kunci;
        CC.simpanBaris('Audio', id, patch);
        if (o.idKata) CC.ubah('Kosakata', o.idKata, { id_audio: id });
      }
      n++;
    });
    CC.tambahPakaiTTS(1, n, ctx.u.id);
    CC.catat(ctx.u.id, 'tts.buat', b.id, { dibuat: n, permintaan: 1, model: req.model });
    return { n: n };
  });
  var sisa = Math.max(0, perlu.length - grup.length);
  return { dibuat: tulis.n, gagal: gagal, sisa: sisa, kecil: !!p.kecil, sisa_permintaan: Math.max(0, rencana.length - 1), tunggu: sisa ? CC.TTS_JEDA_DTK : 0, pakai: CC.pakaiTTS(), pesan: tulis.n + ' suara dibuat dari 1 permintaan Gemini.' };
} });
/* Uji per bab untuk suara TTS: satu penilaian berlaku untuk semua audio bab yang menunggu uji. */
CC.daftar('admin.audio.ujiBab', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var b = CC.babTTS(p.id_bab); if (!b) throw CC.tolak('Bab tidak ditemukan.');
  var rows = CC.cari('Audio', function (a) { return a.id_bab === b.id && CC.adaBerkas(a) && (!a.status_uji_kenaturalan || a.status_uji_kenaturalan === 'belum'); });
  if (!rows.length) throw CC.tolak('Tidak ada audio bab ini yang menunggu uji.');
  var minimal = Math.min(3, rows.length);
  if (CC.u.num(p.didengar) < minimal) throw CC.tolak('Dengarkan minimal ' + minimal + ' sampel dulu sebelum meluluskan bab ini.');
  var sk = function (v, nama) { var n = CC.u.num(v, NaN); if (!(n >= 1 && n <= 5)) throw CC.tolak('Nilai ' + nama.replace('skor_', '') + ' harus 1 sampai 5.', { [nama]: '1–5' }); return Math.round(n); };
  var nat = sk(p.skor_kenaturalan, 'skor_kenaturalan'), jel = sk(p.skor_kejelasan, 'skor_kejelasan'), kec = sk(p.skor_kecepatan, 'skor_kecepatan');
  var penguji = CC.u.teks(p.penguji, 80); if (!penguji) throw CC.tolak('Tulis nama penguji (penutur asli atau pengajar mahir).', { penguji: 'Wajib diisi' });
  var ambang = CC.setNum('AMBANG_KENATURALAN') || 4, lulus = nat >= ambang, catatan = CC.u.teks('[uji per bab, ' + CC.u.num(p.didengar) + ' sampel] ' + (p.catatan || ''), 500), tgl = CC.u.waktu();
  rows.forEach(function (a) { CC.ubah('Audio', a.id, { status_uji_kenaturalan: lulus ? 'lulus' : 'ditolak', skor_kenaturalan: nat, skor_kejelasan: jel, skor_kecepatan: kec, penguji: penguji, catatan_uji: catatan, tgl_uji: tgl }); });
  CC.catat(ctx.u.id, 'audio.uji_bab', b.id, { jumlah: rows.length, skor: nat, lulus: lulus, didengar: CC.u.num(p.didengar) });
  return { diuji: rows.length, lulus: lulus, ambang: ambang, pesan: lulus ? rows.length + ' audio bab ini lulus uji dan langsung terdengar oleh siswa.' : 'Nilai kenaturalan di bawah ' + ambang + '. ' + rows.length + ' audio ditolak; ganti suara di Pengaturan lalu buat ulang.' };
} });

/* ---------- Putar audio Drive lewat server (v1.4.1). Dipakai otomatis oleh browser bila tautan Drive langsung gagal
 * diputar. Hanya berkas yang tercatat di tab Audio; siswa hanya audio yang sudah lulus uji. */
CC.idDrive = function (t) { var m = String(t || '').match(/\/d\/([-\w]{6,})/) || String(t || '').match(/[?&]id=([-\w]{6,})/) || String(t || '').match(/^([-\w]{20,})$/); return m ? m[1] : ''; };
CC.daftar('audio.berkas', { roles: ['siswa', 'admin'], fn: function (ctx, p) {
  var id = String(p.id || '').trim(); if (!/^[-\w]{6,}$/.test(id)) throw CC.tolak('Audio tidak ditemukan.');
  var au = CC.semua('Audio').filter(function (a) { return CC.idDrive(a.tautan_drive) === id; })[0];
  if (!au) throw CC.tolak('Audio tidak ditemukan.');
  if (ctx.u.peran !== 'admin' && !CC.audioSiap(au)) throw CC.tolak('Audio ini belum lulus uji.');
  if (!CC.env.bacaBerkas) throw CC.tolak('Pemutaran lewat server tidak tersedia.');
  var r = CC.env.bacaBerkas(id);
  return { mime: r.mime || 'audio/wav', data: r.data };
} });
/* v1.6.0: ambil beberapa audio sekaligus (prefetch tombol Dengar) — satu panggilan untuk ≤ 8 berkas,
 * dibatasi ±4 MB per balasan; sisanya dikembalikan di 'nanti' agar klien memintanya lagi. */
CC.daftar('audio.paket', { roles: ['siswa', 'admin'], fn: function (ctx, p) {
  var ids = (Array.isArray(p.ids) ? p.ids : []).map(function (x) { return String(x || '').trim(); }).filter(function (x, i, a) { return /^[-\w]{6,}$/.test(x) && a.indexOf(x) === i; }).slice(0, 8);
  if (!CC.env.bacaBerkas) throw CC.tolak('Pemutaran lewat server tidak tersedia.');
  var peta = {}; CC.semua('Audio').forEach(function (a) { var d = CC.idDrive(a.tautan_drive); if (d) peta[d] = a; });
  var admin = ctx.u.peran === 'admin', berkas = {}, gagal = {}, nanti = [], ukuran = 0;
  ids.forEach(function (id) {
    if (ukuran > 4000000) { nanti.push(id); return; }
    var au = peta[id];
    if (!au) { gagal[id] = 'Audio tidak ditemukan.'; return; }
    if (!admin && !CC.audioSiap(au)) { gagal[id] = 'Audio ini belum lulus uji.'; return; }
    try { var r = CC.env.bacaBerkas(id); berkas[id] = { mime: r.mime || 'audio/wav', data: r.data }; ukuran += String(r.data || '').length; }
    catch (e) { gagal[id] = 'Berkas audio tidak dapat dibaca.'; }
  });
  return { berkas: berkas, gagal: gagal, nanti: nanti };
} });

/* =====================================================================
 * Logika_RingkasBab — ringkasan materi visual + audio per bab (v1.4.0, menggantikan video).
 * Pola desain Stitch "Halaman Pembelajaran tanpa video": peta singkat bab, kartu pola dengan
 * rumus, penjelasan, contoh (Jepang + romaji + arti + tombol Dengar), dan kotak "Jebakan JLPT & JFT".
 * Isi bawaan ditulis sendiri oleh Nalar (CC.K14). Admin dapat menimpa lewat sheet:
 *   - PolaBunpou.contoh_kalimat: satu contoh per baris, format  jepang=arti  atau  jepang=arti=romaji
 *   - Kurikulum.jebakan: satu poin per baris
 * Contoh tanpa romaji menampilkan cara baca kana (dari furigana).
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) ? CC : {};
CC.A = CC.A || {}; CC.daftar = CC.daftar || function (n, d) { CC.A[n] = d; };

/* ---------- Isi bawaan per bab: peta, topik, jebakan */
CC.K14 = {
  'N5-01': { peta: 'Kenalkan dirimu dengan pola kalimat paling dasar: menyebut nama, pekerjaan, dan asal.', topik: 'Menyapa · Menyebut nama · Bertanya identitas',
    jebakan: ['は di sini dibaca "wa", bukan "ha".', 'Jangan memakai さん untuk dirimu sendiri: ×私はサリさんです。', 'Jawaban negatif sopan: いいえ、～じゃありません (tulisan resmi: ではありません).'] },
  'N5-02': { peta: 'Tunjuk benda di sekitarmu dan tanyakan pemiliknya.', topik: 'Menunjuk benda · Menanyakan pemilik · これ dan この',
    jebakan: ['これ berdiri sendiri; この wajib diikuti kata benda: ×このは本です。', 'それ = dekat lawan bicara, あれ = jauh dari keduanya.', 'Milik saya tanpa mengulang bendanya: 私のです。'] },
  'N5-03': { peta: 'Tanyakan dan tunjukkan lokasi di gedung, stasiun, atau kota.', topik: 'Menanyakan lokasi · Menunjuk tempat · Bahasa sopan どちら',
    jebakan: ['どこ = di mana (biasa), どちら = versi sopannya.', 'Menjawab lokasi tidak memakai に: トイレはあそこです。', 'Bedakan そこ (di situ, tempat) dengan それ (itu, benda).'] },
  'N5-04': { peta: 'Sebutkan jam dan ceritakan kegiatan harian dengan bentuk sopan ます.', topik: 'Jam & menit · Bentuk ます · Waktu dengan に',
    jebakan: ['Pukul 4 = よじ (bukan よんじ), pukul 7 = しちじ, pukul 9 = くじ.', 'Kata waktu tanpa angka (今日, 明日, 毎朝) tidak memakai に: ×明日に行きます。', 'Lampau negatif: ませんでした, bukan ×ましたません.'] },
  'N5-05': { peta: 'Ceritakan ke mana kamu pergi, naik apa, dan bersama siapa.', topik: 'Tujuan へ · Kendaraan で · Bersama と',
    jebakan: ['へ sebagai partikel dibaca "e", bukan "he".', 'Jalan kaki memakai 歩いて, bukan ×足で.', 'Sendirian = 一人で, bukan ×一人と.'] },
  'N5-06': { peta: 'Ceritakan kegiatan sehari-hari dan ajak teman melakukan sesuatu.', topik: 'Objek を · Tempat kegiatan で · Mengajak',
    jebakan: ['を dibaca "o".', 'で = tempat KEGIATAN; に = tempat BERADA atau tujuan.', 'ませんか adalah ajakan halus, bukan pertanyaan negatif.'] },
  'N5-08': { peta: 'Deskripsikan benda, tempat, dan orang dengan kata sifat.', topik: 'Kata sifat い · Kata sifat な · Mendeskripsikan',
    jebakan: ['きれい dan きらい berakhiran い tetapi termasuk kata sifat な.', 'Kata sifat い langsung menempel pada benda: ×おいしいな料理.', 'Negatif kata sifat い: おいしくないです, bukan ×おいしいじゃありません.'] },
  'N5-09': { peta: 'Ungkapkan rasa suka, kemampuan, dan pemahaman.', topik: 'Suka & tidak suka · Mengerti · Pandai',
    jebakan: ['Objek 好き / 分かる / 上手 ditandai が, bukan を.', '上手 untuk memuji orang lain; untuk diri sendiri pakai 得意.', 'Alasan dengan から diletakkan setelah alasannya.'] },
  'N5-10': { peta: 'Sebutkan keberadaan benda dan makhluk hidup beserta posisinya.', topik: 'Ada (benda) · Ada (makhluk) · Posisi',
    jebakan: ['Benda mati & tumbuhan: あります; manusia & hewan: います.', 'Tempat keberadaan memakai に, bukan で.', 'Topik di depan: 本は机の上にあります (bukunya ada di atas meja).'] },
  'N5-13': { peta: 'Nyatakan keinginan melakukan sesuatu dan tujuan pergi.', topik: 'Ingin melakukan · Ingin benda · Tujuan',
    jebakan: ['たい hanya untuk keinginan diri sendiri.', 'Ingin BENDA memakai ほしいです: 車がほしいです。', 'Negatif: 行きたくないです。'] },
  'N5-14': { peta: 'Bentuk て untuk meminta tolong dan menyatakan kegiatan yang sedang berlangsung.', topik: 'Bentuk て · Meminta tolong · Sedang berlangsung',
    jebakan: ['行く → 行って (pengecualian), bukan ×行いて.', 'ています juga berarti keadaan: 結婚しています = sudah menikah.', 'Grup 1: く→いて, ぐ→いで, む・ぶ・ぬ→んで, う・つ・る→って.'] },
  'N5-15': { peta: 'Minta izin, beri izin, dan pahami larangan di tempat umum.', topik: 'Minta izin · Memberi izin · Larangan',
    jebakan: ['ては dibaca "te wa".', 'Menolak izin dengan sopan: すみません、ちょっと…', 'てはいけません terdengar tegas: dipakai untuk aturan dan rambu.'] }
};
/* ---------- Rumus & contoh tambahan per pola (kunci = teks pola). Contoh: [jepang, romaji, arti] */
CC.K14P = {
  'N1 は N2 です': { rumus: '[Topik] は [Keterangan] です', contoh: [['私[わたし]は学生[がくせい]です。', 'Watashi wa gakusei desu.', 'Saya adalah pelajar.'], ['田中[たなか]さんは先生[せんせい]です。', 'Tanaka-san wa sensei desu.', 'Pak Tanaka adalah guru.']] },
  'N1 は N2 じゃありません': { rumus: '[Topik] は [Keterangan] じゃありません', contoh: [['私[わたし]は先生[せんせい]じゃありません。', 'Watashi wa sensei ja arimasen.', 'Saya bukan guru.'], ['ミラーさんは学生[がくせい]じゃありません。', 'Miraa-san wa gakusei ja arimasen.', 'Pak Miller bukan pelajar.']] },
  'N1 は N2 ですか': { rumus: '[Topik] は [Keterangan] ですか', contoh: [['あなたは学生[がくせい]ですか。', 'Anata wa gakusei desu ka.', 'Apakah Anda pelajar?'], ['はい、学生[がくせい]です。', 'Hai, gakusei desu.', 'Ya, saya pelajar.']] },
  'N1 の N2': { rumus: '[Pemilik / Asal] の [Benda / Orang]', contoh: [['ナラル学校[がっこう]の学生[がくせい]です。', 'Nararu gakkou no gakusei desu.', 'Saya pelajar Sekolah Nalar.'], ['私[わたし]の名前[なまえ]はサリです。', 'Watashi no namae wa Sari desu.', 'Nama saya Sari.']] },
  'これ・それ・あれ': { rumus: 'これ / それ / あれ は [Benda] です', contoh: [['これは辞書[じしょ]です。', 'Kore wa jisho desu.', 'Ini kamus.'], ['それは私[わたし]の傘[かさ]です。', 'Sore wa watashi no kasa desu.', 'Itu payung saya.']] },
  'この・その・あの N': { rumus: 'この / その / あの + [Kata benda]', contoh: [['この傘[かさ]は私[わたし]のです。', 'Kono kasa wa watashi no desu.', 'Payung ini milik saya.'], ['あの人[ひと]はだれですか。', 'Ano hito wa dare desu ka.', 'Orang itu siapa?']] },
  'ここ・そこ・あそこ': { rumus: 'ここ / そこ / あそこ は [Tempat] です', contoh: [['トイレはあそこです。', 'Toire wa asoko desu.', 'Toiletnya di sana.'], ['ここは教室[きょうしつ]です。', 'Koko wa kyoushitsu desu.', 'Di sini ruang kelas.']] },
  'N は どこですか': { rumus: '[Tempat / Benda] は どこですか', contoh: [['駅[えき]はどこですか。', 'Eki wa doko desu ka.', 'Stasiunnya di mana?'], ['エレベーターはどちらですか。', 'Erebeetaa wa dochira desu ka.', 'Lift-nya sebelah mana? (sopan)']] },
  '～時～分': { rumus: '[Angka] 時 [Angka] 分', contoh: [['今[いま]、九時半[くじはん]です。', 'Ima, kuji han desu.', 'Sekarang pukul setengah sepuluh.'], ['七時[しちじ]十五分[じゅうごふん]です。', 'Shichiji juugofun desu.', 'Pukul tujuh lewat lima belas.']] },
  'V ます・ません・ました・ませんでした': { rumus: '[Kata kerja] ます / ません / ました / ませんでした', contoh: [['昨日[きのう]、勉強[べんきょう]しませんでした。', 'Kinou, benkyou shimasen deshita.', 'Kemarin saya tidak belajar.'], ['毎朝[まいあさ]コーヒーを飲[の]みます。', 'Maiasa koohii o nomimasu.', 'Setiap pagi saya minum kopi.']] },
  '(waktu) に V': { rumus: '[Waktu berangka] に [Kata kerja]', contoh: [['六時[ろくじ]に起[お]きます。', 'Rokuji ni okimasu.', 'Saya bangun pukul enam.'], ['日曜日[にちようび]に映画[えいが]を見[み]ます。', 'Nichiyoubi ni eiga o mimasu.', 'Hari Minggu saya menonton film.']] },
  '(tempat) へ 行きます': { rumus: '[Tempat] へ 行きます / 来ます / 帰ります', contoh: [['来週[らいしゅう]、日本[にほん]へ行[い]きます。', 'Raishuu, Nihon e ikimasu.', 'Minggu depan saya pergi ke Jepang.'], ['何時[なんじ]にうちへ帰[かえ]りますか。', 'Nanji ni uchi e kaerimasu ka.', 'Pukul berapa pulang ke rumah?']] },
  '(kendaraan) で 行きます': { rumus: '[Kendaraan] で [Tempat] へ 行きます', contoh: [['電車[でんしゃ]で会社[かいしゃ]へ行[い]きます。', 'Densha de kaisha e ikimasu.', 'Saya ke kantor naik kereta.'], ['バスで学校[がっこう]へ来[き]ました。', 'Basu de gakkou e kimashita.', 'Saya datang ke sekolah naik bus.']] },
  '(orang) と V': { rumus: '[Orang] と [Kata kerja]', contoh: [['友達[ともだち]と映画[えいが]を見[み]ます。', 'Tomodachi to eiga o mimasu.', 'Saya menonton film bersama teman.'], ['一人[ひとり]で東京[とうきょう]へ行[い]きました。', 'Hitori de Toukyou e ikimashita.', 'Saya pergi ke Tokyo sendirian.']] },
  'N を V': { rumus: '[Objek] を [Kata kerja]', contoh: [['パンを食[た]べます。', 'Pan o tabemasu.', 'Saya makan roti.'], ['毎晩[まいばん]テレビを見[み]ます。', 'Maiban terebi o mimasu.', 'Setiap malam saya menonton TV.']] },
  '(tempat) で V': { rumus: '[Tempat kegiatan] で [Objek] を [Kata kerja]', contoh: [['食堂[しょくどう]でご飯[はん]を食[た]べます。', 'Shokudou de gohan o tabemasu.', 'Saya makan di kantin.'], ['図書館[としょかん]で本[ほん]を読[よ]みます。', 'Toshokan de hon o yomimasu.', 'Saya membaca buku di perpustakaan.']] },
  'V ませんか・V ましょう': { rumus: '[Kata kerja] ませんか (ajakan) / ましょう (mari)', contoh: [['一緒[いっしょ]に行[い]きませんか。', 'Issho ni ikimasen ka.', 'Maukah pergi bersama?'], ['ええ、行[い]きましょう。', 'Ee, ikimashou.', 'Ya, ayo pergi.']] },
  'kata sifat い dan な': { rumus: '[Sifat い] + [Benda]   ·   [Sifat な] な + [Benda]', contoh: [['静[しず]かな部屋[へや]です。', 'Shizuka na heya desu.', 'Kamar yang tenang.'], ['この料理[りょうり]はおいしいです。', 'Kono ryouri wa oishii desu.', 'Masakan ini enak.']] },
  'N が 好きです・分かります': { rumus: '[Objek] が 好きです / 分かります / 上手です', contoh: [['私[わたし]は猫[ねこ]が好[す]きです。', 'Watashi wa neko ga suki desu.', 'Saya suka kucing.'], ['日本語[にほんご]が少[すこ]し分[わ]かります。', 'Nihongo ga sukoshi wakarimasu.', 'Saya sedikit mengerti bahasa Jepang.']] },
  'N が あります・います': { rumus: '[Tempat] に [Benda] が あります  ·  [Makhluk] が います', contoh: [['机[つくえ]の上[うえ]に本[ほん]があります。', 'Tsukue no ue ni hon ga arimasu.', 'Ada buku di atas meja.'], ['公園[こうえん]に子[こ]どもがいます。', 'Kouen ni kodomo ga imasu.', 'Ada anak-anak di taman.']] },
  'V たいです': { rumus: '[Kata kerja tanpa ます] + たいです', contoh: [['日本[にほん]へ行[い]きたいです。', 'Nihon e ikitai desu.', 'Saya ingin pergi ke Jepang.'], ['冷[つめ]たい水[みず]が飲[の]みたいです。', 'Tsumetai mizu ga nomitai desu.', 'Saya ingin minum air dingin.']] },
  'V て ください': { rumus: '[Kata kerja bentuk て] + ください', contoh: [['ここに名前[なまえ]を書[か]いてください。', 'Koko ni namae o kaite kudasai.', 'Tolong tulis nama di sini.'], ['ゆっくり話[はな]してください。', 'Yukkuri hanashite kudasai.', 'Tolong bicara pelan-pelan.']] },
  'V て います': { rumus: '[Kata kerja bentuk て] + います', contoh: [['今[いま]、雨[あめ]が降[ふ]っています。', 'Ima, ame ga futte imasu.', 'Sekarang sedang hujan.'], ['兄[あに]は銀行[ぎんこう]で働[はたら]いています。', 'Ani wa ginkou de hataraite imasu.', 'Kakak laki-laki saya bekerja di bank.']] },
  'V ても いいです': { rumus: '[Kata kerja bentuk て] + も いいですか', contoh: [['写真[しゃしん]を撮[と]ってもいいですか。', 'Shashin o totte mo ii desu ka.', 'Bolehkah saya memotret?'], ['ええ、いいですよ。', 'Ee, ii desu yo.', 'Ya, boleh.']] },
  'V ては いけません': { rumus: '[Kata kerja bentuk て] + は いけません', contoh: [['ここでたばこを吸[す]ってはいけません。', 'Koko de tabako o sutte wa ikemasen.', 'Dilarang merokok di sini.'], ['教室[きょうしつ]で食[た]べてはいけません。', 'Kyoushitsu de tabete wa ikemasen.', 'Dilarang makan di kelas.']] }
};

/* ---------- Cara baca kana untuk contoh yang ditulis admin tanpa romaji (furigana → bacaan) */
CC.bacaanKana = function (jp) { return String(jp || '').replace(/[㐀-鿿豈-﫿々〆〇ヵヶ0-9０-９]+\[([^\]]+)\]/g, '$1').replace(/\[[^\]]*\]/g, '').trim(); };

/** Contoh kalimat satu pola: dari sheet (satu per baris) + contoh bawaan K14P yang belum ada. */
CC.contohPola = function (p) {
  var out = [], ada = {}, bawaan = (CC.K14P[p.pola] || {}).contoh || [], romajiBawaan = {};
  bawaan.forEach(function (c) { romajiBawaan[c[0]] = c[1]; });
  String(p.contoh_kalimat || '').split(/\r?\n/).forEach(function (baris) {
    var f = baris.split('='), jp = String(f[0] || '').trim(); if (!jp) return;
    out.push({ jp: jp, arti: String(f[1] || '').trim(), romaji: String(f[2] || '').trim() || romajiBawaan[jp] || '', baca: CC.bacaanKana(jp) }); ada[jp] = 1;
  });
  bawaan.forEach(function (c) { if (!ada[c[0]] && out.length < 3) { out.push({ jp: c[0], arti: c[2], romaji: c[1], baca: CC.bacaanKana(c[0]) }); ada[c[0]] = 1; } });
  return out;
};
CC.rumusPola = function (p) { return (CC.K14P[p.pola] || {}).rumus || CC.polos(p.pola); };
CC.ringkasBab = function (b) {
  var k = CC.K14[b.id] || {}, jb = String(b.jebakan || '').split(/\r?\n/).map(function (s) { return s.replace(/^[\s•\-*]+/, '').trim(); }).filter(Boolean);
  return { peta: k.peta || b.deskripsi || '', topik: k.topik || '', jebakan: jb.length ? jb : (k.jebakan || []) };
};

/* =====================================================================
 * Logika_Simulasi — simulasi ujian penuh & pemisahan data per jalur (v1.4.0)
 * - Remedial, spaced repetition, dan simulasi dipisah per jalur: JFT-Basic, JLPT N5, N4, N3.
 * - JFT-Basic: 4 bagian berurutan (文字と語彙, 会話と表現, 聴解, 読解), ±12–13 soal per bagian,
 *   audio boleh diputar 2 kali, skor 10–250 tanpa nilai mati per bagian (ambang 200).
 * - JLPT: 3 sesi terpisah dengan jeda istirahat, audio sekali putar, soal terakhir choukai berupa
 *   即時応答 (hanya suara, tanpa teks/gambar), skor 0–180 dengan nilai minimum tiap bagian.
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) ? CC : {};
CC.A = CC.A || {}; CC.daftar = CC.daftar || function (n, d) { CC.A[n] = d; };

/* Struktur bawaan v1.3 (dipakai untuk migrasi: bila sheet masih berisi ini, diganti struktur v1.4) */
CC.STRUKTUR_V13 = JSON.stringify({
    JFT: { judul: 'Simulasi JFT-Basic', bagian: [
      { id: 'moji_goi', judul: 'Script and Vocabulary', komp: ['hiragana', 'katakana', 'kotoba', 'kanji'], soal: 12, menit: 15 },
      { id: 'kaiwa', judul: 'Conversation and Expression', komp: ['bunpou', 'situasi'], soal: 12, menit: 15 },
      { id: 'choukai', judul: 'Listening Comprehension', komp: ['choukai'], soal: 8, menit: 15 },
      { id: 'dokkai', judul: 'Reading Comprehension', komp: ['dokkai'], soal: 6, menit: 15 }] },
    N5: { judul: 'Simulasi JLPT N5', bagian: [
      { id: 'moji_goi', judul: 'Moji-Goi (Kosakata)', komp: ['kotoba', 'kanji'], soal: 15, menit: 20, grup: 'gengo' },
      { id: 'bunpou_dokkai', judul: 'Bunpou & Dokkai', komp: ['bunpou', 'dokkai'], soal: 12, menit: 40, grup: 'gengo' },
      { id: 'choukai', judul: 'Choukai', komp: ['choukai'], soal: 8, menit: 30, grup: 'choukai' }] },
    N4: { judul: 'Simulasi JLPT N4', bagian: [
      { id: 'moji_goi', judul: 'Moji-Goi (Kosakata)', komp: ['kotoba', 'kanji'], soal: 15, menit: 25, grup: 'gengo' },
      { id: 'bunpou_dokkai', judul: 'Bunpou & Dokkai', komp: ['bunpou', 'dokkai'], soal: 12, menit: 55, grup: 'gengo' },
      { id: 'choukai', judul: 'Choukai', komp: ['choukai'], soal: 8, menit: 35, grup: 'choukai' }] },
    N3: { judul: 'Simulasi JLPT N3', bagian: [
      { id: 'moji_goi', judul: 'Moji-Goi (Kosakata)', komp: ['kotoba', 'kanji'], soal: 12, menit: 30, grup: 'gengo' },
      { id: 'bunpou', judul: 'Bunpou', komp: ['bunpou'], soal: 10, menit: 35, grup: 'gengo' },
      { id: 'dokkai', judul: 'Dokkai', komp: ['dokkai'], soal: 6, menit: 35, grup: 'dokkai' },
      { id: 'choukai', judul: 'Choukai', komp: ['choukai'], soal: 8, menit: 40, grup: 'choukai' }] }
  });

CC.JALUR = ['JFT', 'N5', 'N4', 'N3'];
/** Jalur sebuah soal: soal khusus JFT → JFT, selain itu level JLPT-nya. */
CC.jalurSoal = function (q) { q = q || {}; return String(q.tag_ujian || '').toUpperCase() === 'JFT' ? 'JFT' : CC.lv(q.level); };
CC.jalurLog = function (r, ps) { return r.jalur || CC.jalurSoal((ps || CC.petaSoal())[r.id_soal]); };
CC.jalurValid = function (t) { t = String(t || '').toUpperCase(); return CC.JALUR.indexOf(t) >= 0 ? t : ''; };

/** Struktur simulasi satu target, dilengkapi nilai bawaan (sesi, format, batas putar) bila sheet memakai format lama. */
CC.strukturSimulasi = function (target) {
  var semua = CC.setJson('STRUKTUR_SIMULASI'), str = semua[target]; if (!str) return null;
  var jft = target === 'JFT', petaSesi = { moji_goi: 1, bunpou_dokkai: 2, bunpou: 2, dokkai: 2, choukai: 3 };
  var out = { judul: str.judul, format: str.format || (jft ? 'JFT' : 'JLPT'), batas_putar: CC.u.num(str.batas_putar, jft ? 2 : 1), jeda_menit: jft ? 0 : CC.u.num(str.jeda_menit, 10), menit: CC.u.num(str.menit, 0) };
  out.bagian = (str.bagian || []).map(function (b, i) { var x = Object.assign({}, b); x.sesi = CC.u.num(b.sesi, jft ? i + 1 : (petaSesi[b.id] || i + 1)); x.judul_jp = b.judul_jp || ''; return x; });
  return out;
};

/* ---------- Soal 即時応答 (sokuji): hanya suara — pilihan jawaban dibacakan di audio, tidak tertulis di lembar soal.
 * id_audio|level|id_bab|judul|transkrip|pilihan(;)|kunci|penjelasan */
CC.K14S = [
  'S01|N5|N5-CH|Salam pagi|男[おとこ]：おはようございます。\n女[おんな]：１．おはようございます。　２．こんばんは。　３．おやすみなさい。|おはようございます。;こんばんは。;おやすみなさい。|0|Salam pagi dibalas dengan salam yang sama: おはようございます。',
  'S02|N5|N5-CH|Meminjam pena|女[おんな]：すみません、この ペン、かりても いいですか。\n男[おとこ]：１．いいえ、どういたしまして。　２．はい、どうぞ。　３．はい、ごちそうさまでした。|いいえ、どういたしまして。;はい、どうぞ。;はい、ごちそうさまでした。|1|Memberi izin meminjam: はい、どうぞ (silakan).',
  'S03|N5|N5-CH|Berangkat dari rumah|男[おとこ]：いってきます。\n女[おんな]：１．ただいま。　２．おかえりなさい。　３．いってらっしゃい。|ただいま。;おかえりなさい。;いってらっしゃい。|2|いってきます (saya berangkat) dijawab いってらっしゃい (hati-hati di jalan).',
  'S04|N4|N4-CH|Ajakan menonton film|女[おんな]：あした、いっしょに 映画[えいが]を 見[み]に 行[い]きませんか。\n男[おとこ]：１．はい、見[み]に 行[い]きました。　２．ええ、いいですね。　３．いいえ、行[い]きませんでした。|はい、見に 行きました。;ええ、いいですね。;いいえ、行きませんでした。|1|Ajakan ～ませんか diterima dengan ええ、いいですね。',
  'S05|N4|N4-CH|Pulang lebih dulu|男[おとこ]：お先[さき]に 失礼[しつれい]します。\n女[おんな]：１．おつかれさまでした。　２．いただきます。　３．はじめまして。|おつかれさまでした。;いただきます。;はじめまして。|0|Rekan yang pulang lebih dulu dijawab おつかれさまでした。',
  'S06|N3|N3-CH|Menawarkan bantuan|女[おんな]：会議[かいぎ]の 資料[しりょう]、コピーしておきましょうか。\n男[おとこ]：１．はい、コピーしました。　２．いいえ、どういたしまして。　３．あ、お願[ねが]いします。|はい、コピーしました。;いいえ、どういたしまして。;あ、お願いします。|2|Tawaran ～ておきましょうか diterima dengan お願いします。',
  'S07|N3|N3-CH|Lama tidak bertemu|男[おとこ]：最近[さいきん]、なかなか 会[あ]えませんね。\n女[おんな]：１．はい、会[あ]いましょう。　２．ええ、お互[たが]い 忙[いそが]しいですからね。　３．いいえ、会[あ]いました。|はい、会いましょう。;ええ、お互い 忙しいですからね。;いいえ、会いました。|1|Menanggapi keluhan jarang bertemu dengan alasan yang wajar: お互い忙しいですからね。'
];
CC.kontenV14 = function () {
  var now = CC.u.waktu(), audio = [], soal = [];
  CC.K14S.forEach(function (s, i) {
    var f = s.split('|'), aid = 'AU-' + f[0], qid = 'CH-' + f[0];
    audio.push(CC.lengkapi('Audio', { id: aid, level: f[1], id_bab: f[2], jenis: 'pertanyaan', judul: 'Respons cepat: ' + f[3], tautan_drive: '', transkrip: f[4], durasi_detik: 10, sumber_audio: 'TTS perangkat (sementara)', status_validasi: 'terbit' }));
    soal.push(CC.lengkapi('BankSoal', { id: qid, tahap: 'choukai', level: f[1], id_bab: f[2], tag_ujian: 'JLPT', bagian_ujian: 'choukai', tingkat_kesulitan: f[1] === 'N5' ? 2 : 3, id_referensi: aid, id_audio: aid, sumber: 'seed', status: 'terbit', tipe: 'pg',
      pertanyaan: '－メモ－', pilihan: JSON.stringify(f[5].split(';')), kunci_jawaban: f[6], kompetensi: 'choukai', penjelasan: f[7], dibuat_oleh: 'seed', tgl_dibuat: now, format: 'sokuji' }));
  });
  return { Audio: audio, BankSoal: soal };
};
/** Pembaruan v1.4.0 saat setup (idempoten): struktur simulasi baru, soal sokuji, paket simulasi dibuat ulang. */
CC.perbarui14 = function (oleh) {
  var hasil = { struktur: false, soal: 0, audio: 0 }, kini = String(CC.set('STRUKTUR_SIMULASI') || '');
  var sama = false; try { sama = !kini || JSON.stringify(JSON.parse(kini)) === JSON.stringify(JSON.parse(CC.STRUKTUR_V13)); } catch (e) { }
  if (sama) { CC.simpanSet('STRUKTUR_SIMULASI', CC.DEFAULT_SET.STRUKTUR_SIMULASI, oleh || 'setup'); CC.simpanSet('PAKET_SIMULASI', '', oleh || 'setup'); hasil.struktur = true; }
  var k = CC.kontenV14(), adaA = {}, adaQ = {};
  CC.semua('Audio').forEach(function (a) { adaA[a.id] = 1; }); CC.semua('BankSoal').forEach(function (q) { adaQ[q.id] = 1; });
  var a = k.Audio.filter(function (x) { return !adaA[x.id]; }), q = k.BankSoal.filter(function (x) { return !adaQ[x.id]; });
  if (a.length) CC.tambahBanyak('Audio', a); if (q.length) CC.tambahBanyak('BankSoal', q);
  hasil.audio = a.length; hasil.soal = q.length; CC._m = {};
  return hasil;
};

/* =====================================================================
 * Konten soal v1.3.0 — format ala JLPT, petunjuk berbahasa Jepang, gambar soal,
 * soal moji-goi tanpa "Apa arti", dokkai & situasi bergambar, serta pembaruan
 * konten untuk spreadsheet yang sudah berjalan (setup / tombol admin).
 * Data di sini disimpan di CC.K13 (bukan CC.SEED) agar urutan berkas di
 * editor Apps Script tidak berpengaruh.
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) ? CC : {}; CC.A = CC.A || {}; CC.daftar = CC.daftar || function (n, d) { CC.A[n] = d; };

CC.VERSI_KONTEN = '1.3.0';

/* ---------- Format soal & petunjuk (もんだい) */
CC.FORMAT_SOAL = {
  baca: 'Cara baca (もんだい 読み)', tulis: 'Penulisan (もんだい 表記)', konteks: 'Isian konteks (もんだい 文脈)', gambar: 'Soal bergambar',
  arti: 'Kesamaan arti (もんだい 言い換え)', bunpou: 'Tata bahasa (文法)', urut: 'Susun kalimat ★ (並べ替え)', dokkai: 'Bacaan (読解)',
  info: 'Cari informasi: jadwal/pengumuman (情報検索)', situasi: 'Situasi di Jepang (場面)', choukai: 'Choukai (聴解)', sokuji: 'Respons cepat, hanya suara (即時応答)', umum: 'Umum'
};
CC.LABEL_FORMAT = { baca: '読[よ]み', tulis: '表記[ひょうき]', konteks: '文脈[ぶんみゃく]', gambar: '絵[え]', arti: '言[い]い換[か]え', bunpou: '文法[ぶんぽう]', urut: '並[なら]べ替[か]え', dokkai: '読解[どっかい]', info: '情報[じょうほう]', situasi: '場面[ばめん]', choukai: '聴解[ちょうかい]', sokuji: '即時応答[そくじおうとう]', umum: 'もんだい' };
/* Tiga ragam bahasa petunjuk: n5 (hiragana, berspasi), n4 (kanji dasar + furigana), n3 (gaya ujian ～なさい). */
CC.PETUNJUK = (function () {
  var p5 = '1・2・3・4から いちばん いい ものを ひとつ えらんで ください。', p4 = '1・2・3・4から いちばん いい ものを 一[ひと]つ えらんで ください。', p3 = '1・2・3・4から一[ひと]つ選[えら]びなさい。';
  var g = '__　　__';
  return {
    baca: { n5: g + 'の ことばは ひらがなで どう かきますか。' + p5, n4: g + 'の 言葉[ことば]は ひらがなで どう 書[か]きますか。' + p4, n3: g + 'の言葉[ことば]の読[よ]み方[かた]として最[もっと]もよいものを、' + p3, id: 'Bagaimana kata bergaris bawah ditulis dengan hiragana (cara bacanya)?' },
    tulis: { n5: g + 'の ことばは どう かきますか。' + p5, n4: g + 'の 言葉[ことば]は どう 書[か]きますか。' + p4, n3: g + 'の言葉[ことば]を漢字[かんじ]で書[か]くとき、最[もっと]もよいものを、' + p3, id: 'Bagaimana kata bergaris bawah ditulis dengan kanji atau katakana?' },
    konteks: { n5: '（　）に なにを いれますか。' + p5, n4: '（　）に 何[なに]を 入[い]れますか。' + p4, n3: '（　）に入[い]れるのに最[もっと]もよいものを、' + p3, id: 'Kata apa yang paling tepat untuk mengisi （　）?' },
    gambar: { n5: 'えを みて、こたえて ください。' + p5, n4: '絵[え]を 見[み]て、答[こた]えて ください。' + p4, n3: '絵[え]を見[み]て、最[もっと]もよいものを、' + p3, id: 'Lihat gambarnya, lalu pilih jawaban yang paling tepat.' },
    arti: { n5: g + 'の ぶんと だいたい おなじ いみの ぶんが あります。' + p5, n4: g + 'の 文[ぶん]と だいたい 同[おな]じ 意味[いみ]の 文[ぶん]が あります。' + p4, n3: g + 'に意味[いみ]が最[もっと]も近[ちか]いものを、' + p3, id: 'Pilih kalimat yang artinya paling mirip dengan bagian bergaris bawah.' },
    bunpou: { n5: '（　）に なにを いれますか。' + p5, n4: '（　）に 何[なに]を 入[い]れますか。' + p4, n3: '次[つぎ]の文[ぶん]の（　）に入[い]れるのに最[もっと]もよいものを、' + p3, id: 'Pilih jawaban yang paling tepat untuk melengkapi kalimat.' },
    urut: { n5: '★に 入[はい]る ものは どれですか。' + p5, n4: '★に 入[はい]る ものは どれですか。' + p4, n3: '次[つぎ]の文[ぶん]の ★ に入[はい]る最[もっと]もよいものを、' + p3, id: 'Susun potongan menjadi kalimat yang benar, lalu pilih yang masuk ke ★.' },
    dokkai: { n5: 'つぎの ぶんを よんで、しつもんに こたえて ください。こたえは、' + p5, n4: 'つぎの 文章[ぶんしょう]を 読[よ]んで、質問[しつもん]に 答[こた]えて ください。答[こた]えは、' + p4, n3: '次[つぎ]の文章[ぶんしょう]を読[よ]んで、質問[しつもん]に答[こた]えなさい。答[こた]えは、最[もっと]もよいものを、' + p3, id: 'Baca teksnya, lalu jawab pertanyaannya.' },
    info: { n5: 'おしらせや ひょうを みて、しつもんに こたえて ください。こたえは、' + p5, n4: 'お知[し]らせや 表[ひょう]を 見[み]て、質問[しつもん]に 答[こた]えて ください。答[こた]えは、' + p4, n3: 'お知[し]らせや表[ひょう]を見[み]て、質問[しつもん]に答[こた]えなさい。答[こた]えは、最[もっと]もよいものを、' + p3, id: 'Lihat jadwal atau pengumumannya, lalu jawab pertanyaannya.' },
    situasi: { n5: 'この ばめんで いちばん いい ものを ひとつ えらんで ください。', n4: 'この 場面[ばめん]で いちばん いい ものを 一[ひと]つ えらんで ください。', n3: 'この場面[ばめん]で最[もっと]もよいものを、' + p3,
      n5g: 'えを みて、いちばん いい ものを ひとつ えらんで ください。', n4g: '絵[え]を 見[み]て、いちばん いい ものを 一[ひと]つ えらんで ください。', n3g: '絵[え]を見[み]て、最[もっと]もよいものを、' + p3, id: 'Situasi di Jepang: pilih jawaban yang paling tepat.' },
    choukai: { n5: 'はなしを きいて、しつもんに こたえて ください。' + p5, n4: '話[はなし]を 聞[き]いて、質問[しつもん]に 答[こた]えて ください。' + p4, n3: '話[はなし]を聞[き]いて、質問[しつもん]に答[こた]えなさい。答[こた]えは、最[もっと]もよいものを、' + p3, id: 'Dengarkan audionya, lalu jawab pertanyaannya.' },
    sokuji: { n5: 'えや もじが ありません。ぶんを きいて、１から３の なかから、いちばん いい ものを ひとつ えらんで ください。', n4: '絵[え]や 文字[もじ]が ありません。文[ぶん]を 聞[き]いて、１から３の 中[なか]から、いちばん いい ものを 一[ひと]つ えらんで ください。', n3: '問題用紙[もんだいようし]に何[なに]も印刷[いんさつ]されていません。文[ぶん]を聞[き]いて、１から３の中[なか]から、最[もっと]もよいものを一[ひと]つ選[えら]びなさい。', id: 'Tidak ada teks atau gambar. Dengarkan kalimat dan pilihan jawabannya (1–3), lalu pilih respons yang paling tepat.' },
    umum: { n5: p5, n4: p4, n3: '最[もっと]もよいものを、' + p3, id: 'Pilih jawaban yang paling tepat.' }
  };
})();
CC.formatSoal = function (q) {
  var f = String(q.format || '').trim(); if (CC.FORMAT_SOAL[f]) return f;
  var k = q.kompetensi, s = String(q.pertanyaan || '');
  if (k === 'choukai' || q.id_audio) return 'choukai';
  if (k === 'situasi') return 'situasi';
  if (k === 'dokkai' || q.id_bacaan) { var bc = q.id_bacaan ? CC.ambil('Bacaan', q.id_bacaan) : null; return bc && bc.gambar ? 'info' : 'dokkai'; }
  if (/★/.test(s)) return 'urut';
  if (k === 'bunpou') return 'bunpou';
  if (q.gambar) return 'gambar';
  var gb = s.match(/__([^_]+)__/); if (gb) return /^[぀-ゟー\s]+$/.test(gb[1]) ? 'tulis' : /[㐀-鿿]/.test(gb[1]) ? 'baca' : 'arti';
  if (/（\s*　*\s*）|\(\s*\)/.test(s)) return 'konteks';
  return 'umum';
};
CC.ragamSoal = function (q) { return q.level === 'N3' ? 'n3' : q.level === 'N4' ? 'n4' : 'n5'; };
/* Petunjuk Jepang untuk semua soal; baris bantu bahasa Indonesia hanya untuk N5 non-JFT. */
CC.petunjukSoal = function (q) {
  var f = CC.formatSoal(q), t = CC.PETUNJUK[f] || CC.PETUNJUK.umum, r = CC.ragamSoal(q), jft = /JFT/.test(String(q.tag_ujian || ''));
  var jp = (q.gambar && t[r + 'g']) || t[r];
  var o = { f: f, label: CC.LABEL_FORMAT[f] || 'もんだい', jp: jp };
  if (r === 'n5' && !jft) o.id = t.id;
  return o;
};
/* Gambar soal: "img/soal/x.svg" (berkas bawaan aplikasi), tautan https, atau tautan/ID Google Drive.
 * Teks alternatif boleh ditulis setelah tanda | (mis. "img/soal/hon.svg|Gambar: buku"). */
CC.gambarSoal = function (g) {
  g = String(g || '').trim(); if (!g) return null;
  var i = g.indexOf('|'), src = (i >= 0 ? g.slice(0, i) : g).trim(), alt = i >= 0 ? g.slice(i + 1).trim() : '';
  var m = src.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=|thumbnail\?id=)([\w-]{20,})/) || (/^[\w-]{25,}$/.test(src) ? [0, src] : null);
  if (m) src = 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w1000';
  else if (!/^https:\/\/[^\s"'<>]+$/.test(src) && !/^img\/[\w.\/-]+\.(svg|png|jpe?g|webp|gif)$/i.test(src)) return null;
  return { src: src, alt: alt.slice(0, 600) || 'Gambar soal' };
};

/* ---------- Alat deterministik (hasil generator selalu sama → aman untuk pembaruan berulang) */
CC.K13u = (function () {
  function hashS(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function prng(seed) { var a = hashS(seed); return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function kocok(arr, seed) { var r = prng(seed), a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function unik(arr) { var o = {}, h = []; arr.forEach(function (x) { if (x && !o[x]) { o[x] = 1; h.push(x); } }); return h; }
  function keHira(s) { return String(s).replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }); }
  /* opsi: benar + pengecoh → diacak deterministik per id */
  function opsi(benar, salah, seed) { var p = kocok([benar].concat(salah.slice(0, 3)), seed + '|opsi'); return { pilihan: p, kunci: String(p.indexOf(benar)) }; }
  return { hashS: hashS, prng: prng, kocok: kocok, unik: unik, keHira: keHira, opsi: opsi };
})();

/* Pengecoh cara baca ala JLPT: vokal panjang, dakuten, っ kecil, ん, yōon, dan vokal tertukar */
CC.salahBaca = function (baca, kata, seed) {
  var U = CC.K13u, b = U.keHira(baca), k = U.keHira(kata || '');
  var BAR = { a: 'あかさたなはまやらわがざだばぱ', i: 'いきしちにひみ・り・ぎじぢびぴ', u: 'うくすつぬふむゆる・ぐずづぶぷ', e: 'えけせてねへめ・れ・げぜでべぺ', o: 'おこそとのほもよろをごぞどぼぽ' };
  var vok = function (c) { if (c === '・') return ''; for (var v in BAR) if (BAR[v].indexOf(c) >= 0) return v; return ''; };
  var DK = 'かがきぎくぐけげこごさざしじすずせぜそぞただてでとどはばひびふぶへべほぼ', dak = {};
  for (var d = 0; d < DK.length; d += 2) { dak[DK[d]] = DK[d + 1]; dak[DK[d + 1]] = DK[d]; }
  dak['ぱ'] = 'ば'; dak['ぴ'] = 'び'; dak['ぷ'] = 'ぶ'; dak['ぺ'] = 'べ'; dak['ぽ'] = 'ぼ';
  var geser = function (c, dari, ke) { var i = BAR[dari].indexOf(c), h = i >= 0 ? BAR[ke][i] : ''; return h && '・ぢづを'.indexOf(h) < 0 ? h : ''; };
  var TUNTAS = 'かきくけこさしすせそたちつてとぱぴぷぺぽ';
  /* wilayah yang boleh diubah: bagian bacaan kanji (okurigana yang sama dengan kata tidak disentuh) */
  var depan = 0, belakang = 0;
  while (depan < b.length && depan < k.length && b[depan] === k[depan]) depan++;
  while (belakang < b.length - depan && belakang < k.length - depan && b[b.length - 1 - belakang] === k[k.length - 1 - belakang]) belakang++;
  if (!k || depan + belakang >= b.length) { depan = 0; belakang = 0; }
  var lo = depan, hi = Math.min(b.length, b.length - belakang + 1), cal = [];
  var pasang = function (s) { if (s !== b && s.length >= 1 && !/^[んっゃゅょー]/.test(s) && !/っ$/.test(s) && !/んん|っっ|っん|んっ/.test(s)) cal.push(s); };
  for (var p = lo; p < hi; p++) {
    var c = b[p], n = b[p + 1] || '', v = vok(c), kecil = 'ゃゅょ'.indexOf(n) >= 0;
    if (dak[c]) pasang(b.slice(0, p) + dak[c] + b.slice(p + 1));
    if (c === 'う' && p > 0 && (vok(b[p - 1]) === 'o' || b[p - 1] === 'ょ' || b[p - 1] === 'ゅ')) pasang(b.slice(0, p) + b.slice(p + 1));
    if (c === 'い' && p > 0 && (vok(b[p - 1]) === 'e' || vok(b[p - 1]) === 'i')) pasang(b.slice(0, p) + b.slice(p + 1));
    if (!kecil && (v === 'o') && n !== 'う' && n !== 'お') pasang(b.slice(0, p + 1) + 'う' + b.slice(p + 1));
    if (!kecil && (v === 'e') && n !== 'い') pasang(b.slice(0, p + 1) + 'い' + b.slice(p + 1));
    if ((c === 'ょ' || c === 'ゅ') && n !== 'う') pasang(b.slice(0, p + 1) + 'う' + b.slice(p + 1));
    if (c === 'ゃ' || c === 'ゅ' || c === 'ょ') { pasang(b.slice(0, p) + { 'ゃ': 'や', 'ゅ': 'ゆ', 'ょ': 'よ' }[c] + b.slice(p + 1)); pasang(b.slice(0, p) + (c === 'ょ' ? 'ゃ' : 'ょ') + b.slice(p + 1)); }
    if (c === 'っ') pasang(b.slice(0, p) + b.slice(p + 1));
    else if (p > 0 && TUNTAS.indexOf(c) >= 0 && b[p - 1] !== 'っ' && b[p - 1] !== 'ん') pasang(b.slice(0, p) + 'っ' + b.slice(p));
    if (c === 'ん') pasang(b.slice(0, p) + b.slice(p + 1));
    else if (p === lo && p + 1 < b.length && n !== 'ん' && 'ゃゅょっあいうえお'.indexOf(n) < 0) pasang(b.slice(0, p + 1) + 'ん' + b.slice(p + 1));
    if (v === 'o' && !kecil) { var u = geser(c, 'o', 'u'); if (u) pasang(b.slice(0, p) + u + b.slice(p + 1)); }
    if (v === 'u' && !kecil) { var o2 = geser(c, 'u', 'o'); if (o2) pasang(b.slice(0, p) + o2 + b.slice(p + 1)); }
    if (v === 'e') { var i2 = geser(c, 'e', 'i'); if (i2) pasang(b.slice(0, p) + i2 + b.slice(p + 1)); }
  }
  return CC.K13u.kocok(CC.K13u.unik(cal), seed + '|baca').slice(0, 3);
};
/* Pengecoh penulisan: kanji mirip bentuk, atau katakana yang mirip (ソ/ン, シ/ツ, ー, ッ, dakuten) */
CC.MIRIP_KANJI = (function () {
  var s = '私:払和仏|先:失光洗|生:主星牛|学:字覚栄|会:合今金|社:任杜休|員:貝買賃|医:区匠巨|者:著暑老|大:太犬天|名:各多右|前:煎則肖|日:目白旧|本:木体末|何:向河可|歳:威成識|辞:話乱舌|書:昼画害|雑:維難推|誌:読記詩|新:親薪析|聞:間問開|鉛:沿銀鈴|筆:律笛竿|時:持詩特|計:針許訂|傘:金全命|車:東軍草|机:札肌杭|教:数孝救|室:屋空至|食:良飯養|堂:党常賞|受:愛授采|付:村府附|事:車争書|務:努霧矛|所:析折斤|部:郡都倍|屋:室局握|駅:験馬訳|銀:鉄銅根|行:待往街|今:令会分|朝:潮幹明|晩:晴勉晦|明:朋萌暗|昨:作酢昭|起:越超赴|寝:浸侵宴|働:動勤勧|休:体林伏|勉:晩免逸|強:弱張蛍|来:米末求|帰:掃婦師|電:雷雲需|飛:乗非派|機:械議幾|友:反有支|達:違幸逢|家:字客宇|族:旅放施|週:周過適|誕:延証誌|飲:飯欧次|見:貝兄覚|読:続語説|買:員貢貴|水:氷永木|魚:鳥角焦|映:英央昭|画:面両西|手:毛矛午|紙:綿紅細|小:少水当|古:右吉占|高:亭京橋|安:女案宝|静:清青情|元:完先兄|気:汽米乞|有:右布存|袋:装代貸|病:痛疲症|院:完除陰|薬:楽菜葉|切:功初刀|符:府付竹|出:山凸缶|口:日回田|入:人八込|仕:任住付|一:二上丁|二:三工上|三:二王川|四:西匹回|五:互王吾|六:穴大文|七:匕上戈|八:人入穴|九:丸力尢|十:千士干|百:白首自|千:干午于|万:方力刀|円:内丹用|月:用肉目|年:午牛手|分:今公刀|半:平羊午|人:入八大|子:字了予|女:安好如|男:界思畑|山:出岳仙|川:州順三|木:本林未|火:灰炎水|金:全会針|土:士上工|上:止土下|下:不丁上|中:申虫史|校:板林材|週:周過運|曜:躍濯燿|間:問聞開';
  var o = {}; s.split('|').forEach(function (x) { var p = x.split(':'); o[p[0]] = p[1].split(''); }); return o;
})();
CC.salahTulis = function (kata, seed, fokus) {
  var cal = [], s = String(kata);
  if (/[㐀-鿿]/.test(s)) {
    for (var i = 0; i < s.length; i++) if (!fokus || s[i] === fokus) (CC.MIRIP_KANJI[s[i]] || []).forEach(function (m) { cal.push(s.slice(0, i) + m + s.slice(i + 1)); });
    if (fokus && cal.length < 3) return CC.salahTulis(kata, seed);
    /* pastikan tiap posisi kanji punya wakil sebelum diacak */
    var perPos = {}, hasil = [];
    CC.K13u.kocok(cal, seed + '|tulis').forEach(function (v) { var pos = -1; for (var j = 0; j < s.length; j++) if (v[j] !== s[j]) { pos = j; break; } if (!perPos[pos]) { perPos[pos] = 1; hasil.push(v); } });
    CC.K13u.kocok(cal, seed + '|tulis2').forEach(function (v) { if (hasil.indexOf(v) < 0) hasil.push(v); });
    return hasil.filter(function (v) { return v !== s; }).slice(0, 3);
  }
  var PS = 'ソンシツルレクケワウコユロコナメチテヌスノソフワアヤ', ps = {};
  for (var a = 0; a < PS.length; a += 2) { ps[PS[a]] = (ps[PS[a]] || '') + PS[a + 1]; ps[PS[a + 1]] = (ps[PS[a + 1]] || '') + PS[a]; }
  var DK = 'カガキギクグケゲコゴサザシジスズセゼソゾタダテデトドハバヒビフブヘベホボ', dak = {};
  for (var d = 0; d < DK.length; d += 2) { dak[DK[d]] = DK[d + 1]; dak[DK[d + 1]] = DK[d]; }
  dak['パ'] = 'バ'; dak['バ'] = (dak['バ'] || '') + 'パ'; dak['ピ'] = 'ビ'; dak['プ'] = 'ブ'; dak['ペ'] = 'ベ'; dak['ポ'] = 'ボ';
  for (var p = 0; p < s.length; p++) {
    var c = s[p];
    (ps[c] || '').split('').forEach(function (x) { if (x) cal.push(s.slice(0, p) + x + s.slice(p + 1)); });
    (dak[c] || '').split('').forEach(function (x) { if (x) cal.push(s.slice(0, p) + x + s.slice(p + 1)); });
    if (c === 'ー' || c === 'ッ') cal.push(s.slice(0, p) + s.slice(p + 1));
    else if (p > 0 && s[p - 1] !== 'ー' && s[p - 1] !== 'ッ' && 'ャュョァィェォ'.indexOf(c) < 0) { cal.push(s.slice(0, p) + 'ー' + s.slice(p)); if ('カキクケコサシスセソタチツテトパピプペポ'.indexOf(c) >= 0) cal.push(s.slice(0, p) + 'ッ' + s.slice(p)); }
  }
  return CC.K13u.kocok(CC.K13u.unik(cal).filter(function (v) { return v !== s; }), seed + '|tulis').slice(0, 3);
};

/* =====================================================================
 * DATA KONTEN v1.3.0 (ditulis sendiri)
 * ===================================================================== */
CC.K13 = {};
/* Kosakata N5 → soal moji-goi. kata|kalimat ({} = tempat kata)|3 pengecoh isian konteks|gambar (opsional)
 * Kalimat ditulis dengan hiragana berspasi seperti soal JLPT N5. */
CC.K13.goi = [
  '私|はじめまして。{}は リナです。|あなた;どこ;いま|',
  'あなた|{}は がくせいですか。|どこ;いつ;だれ|',
  '先生|あの ひとは にほんごの {}です。|医者;会社員;大学|',
  '学生|だいがくで べんきょうして います。わたしは {}です。|先生;医者;会社員|',
  '会社員|ちちは {}です。まいにち スーツで でかけます。|学生;大学;名前|',
  '医者|{}は びょういんで はたらきます。|学生;日本;本|',
  '大学|あには {}で べんきょうして います。|名前;医者;何歳|',
  '名前|ここに {}を かいて ください。|大学;日本;医者|',
  '日本|{}の ふじさんは きれいです。|大学;名前;先生|',
  'インドネシア|{}の ジャカルタから きました。|日本;大学;名前|',
  '何歳|A：おとうとさんは {}ですか。　B：七さいです。|どこ;だれ;いつ|',
  '本|としょかんで {}を よみます。|傘;机;車|hon',
  '辞書|わからない ことばは {}で しらべます。|かばん;傘;時計|jisho',
  '雑誌|まいしゅう ファッションの {}を よみます。|鉛筆;傘;机|zasshi',
  '新聞|ちちは まいあさ {}を よみます。|鉛筆;いす;傘|shinbun',
  '鉛筆|{}で なまえを かいて ください。|新聞;傘;いす|enpitsu',
  'かばん|{}に ほんと ノートを いれます。|鉛筆;時計;いす|kaban',
  '時計|{}を みて ください。いま 三じです。|傘;車;いす|tokei',
  '傘|あめですから、{}を もって いきます。|新聞;机;鉛筆|kasa',
  '車|ちちは {}で かいしゃへ いきます。|いす;本;机|kuruma',
  '机|{}で しゅくだいを します。|傘;車;新聞|tsukue',
  'いす|どうぞ、{}に すわって ください。|傘;本;時計|isu',
  'ノート|{}に かんじを かきます。|傘;車;いす|nooto',
  '教室|{}で にほんごを べんきょうします。|トイレ;エレベーター;銀行|',
  '食堂|ひるごはんは {}で たべます。|トイレ;エレベーター;受付|',
  '受付|びょういんに ついたら、まず {}へ いって ください。|エレベーター;食堂;銀行|',
  '事務所|せんせいの {}は 三がいです。|トイレ;銀行;駅|',
  '部屋|よる、じぶんの {}で ねます。|銀行;駅;教室|',
  '駅|でんしゃに のりたいです。{}は どこですか。|銀行;食堂;教室|eki',
  '銀行|{}で おかねを だします。|駅;教室;トイレ|ginkou',
  'トイレ|てを あらいたいです。{}は どこですか。|銀行;駅;事務所|toire',
  'エレベーター|五かいまで {}で いきます。|銀行;トイレ;食堂|erebeetaa',
  'どこ|トイレは {}ですか。|だれ;いつ;いくら|',
  '今|すみません、{}、なんじですか。|昨日;来週;誕生日|',
  '朝|まい{}、六じに おきます。|晩;昨日;今|',
  '晩|まい{}、十一じに ねます。|朝;今;明日|',
  '今日|{}は げつようびです。あしたは かようびです。|昨日;明日;来週|',
  '明日|きょうは かようびです。{}は すいようびです。|今日;昨日;今|',
  '昨日|きょうは もくようびです。{}は すいようびでした。|明日;今日;来週|',
  '起きます|あさ 六じに {}。それから かおを あらいます。|寝ます;帰ります;休みます|',
  '寝ます|よる 十一じに ベッドで {}。|起きます;働きます;買います|',
  '働きます|あには ぎんこうで {}。ぎんこういんです。|勉強します;寝ます;起きます|',
  '休みます|かぜですから、きょうは がっこうを {}。|行きます;働きます;勉強します|',
  '勉強します|としょかんで にほんごを {}。|寝ます;起きます;休みます|',
  '行きます|あした、ともだちと うみへ {}。|帰ります;飲みます;書きます|',
  '来ます|らいしゅう、ははが インドネシアから {}。|食べます;読みます;書きます|',
  '帰ります|しごとの あと、うちへ {}。|起きます;飲みます;読みます|',
  '電車|とうきょうから おおさかまで {}で いきます。しんかんせんです。|バス;飛行機;車|densha',
  'バス|えきの まえから {}に のって、がっこうへ いきます。|魚;水;パン|basu',
  '飛行機|{}で インドネシアへ かえります。|電車;バス;車|hikouki',
  '友達|{}と こうえんで あそびます。|名前;時計;部屋|',
  '家族|わたしの {}は 四にんです。ちちと ははと あにと わたしです。|友達;先生;学生|',
  '来週|こんしゅうは いそがしいです。{}、あいましょう。|昨日;せんしゅう;けさ|',
  '誕生日|きょうは ははの {}です。プレゼントを かいました。|名前;仕事;大学|',
  '食べます|レストランで すしを {}。|飲みます;書きます;聞きます|',
  '飲みます|まいあさ コーヒーを {}。|食べます;読みます;書きます|',
  '見ます|うちで テレビを {}。|読みます;書きます;飲みます|',
  '聞きます|まいばん おんがくを {}。|見ます;読みます;食べます|',
  '読みます|でんしゃの なかで ほんを {}。|飲みます;聞きます;会います|',
  '書きます|ははに てがみを {}。|飲みます;食べます;聞きます|',
  '買います|スーパーで やさいを {}。|飲みます;書きます;聞きます|',
  '会います|えきで ともだちに {}。|見ます;読みます;飲みます|',
  '水|のどが かわきました。{}を ください。|パン;魚;手紙|mizu',
  '魚|うみには {}が たくさん います。|パン;水;手紙|sakana',
  'パン|あさごはんに {}と たまごを たべます。|水;手紙;映画|pan',
  '映画|どようびに ともだちと {}を みに いきます。|手紙;水;パン|eiga',
  '手紙|ははに {}を かきました。|映画;魚;パン|tegami',
  '大きい|ぞうは とても {}です。|小さい;安い;古い|',
  '小さい|ありは とても {}です。|大きい;高い;新しい|',
  '新しい|わたしの くるまは ふるいですが、あにの くるまは {}です。|古い;静か;元気|',
  '古い|あの おてらは とても {}です。千ねんまえに できました。|新しい;元気;安い|',
  '高い|この とけいは 百まんえんです。とても {}です。|安い;静か;元気|',
  '安い|この ペンは 五十えんです。とても {}です。|高い;元気;静か|',
  'おいしい|この ケーキは あまくて {}です。|静か;元気;有名|',
  'きれい|この はなは とても {}です。|静か;元気;おいしい|',
  '静か|この こうえんは ひとが いません。とても {}です。|元気;有名;おいしい|',
  '元気|そぼは 九十さいですが、まだ とても {}です。|静か;安い;古い|',
  '有名|ふじさんは せかいで {}な やまです。|元気;静か;小さい|',
  'レジ|コンビニで かいものを しました。{}で おかねを はらいます。|出口;ゴミ;袋|reji',
  '袋|てんいん：「{}に いれますか。」|薬;切符;仕事|fukuro',
  '病院|ねつが あります。{}へ いきます。|銀行;出口;レジ|byouin',
  '薬|かぜですから、{}を のみます。|袋;切符;ゴミ|kusuri',
  '切符|えきで でんしゃの {}を かいます。|薬;ゴミ;仕事|kippu',
  '出口|すみません、{}は どこですか。そとへ でたいです。|入口;レジ;病院|deguchi',
  '入口|この たてものの {}は あちらです。どうぞ おはいり ください。|出口;レジ;袋|',
  '仕事|あには ぎんこうの {}を して います。|薬;切符;病院|',
  'ゴミ|{}は かようびに だします。|袋;切符;薬|gomi'
];
/* Teks alternatif gambar (untuk pembaca layar) */
CC.K13.alt = {
  hon: 'buku', jisho: 'kamus tebal', zasshi: 'majalah', shinbun: 'koran', enpitsu: 'pensil', kaban: 'tas', tokei: 'jam dinding', kasa: 'payung', kuruma: 'mobil',
  tsukue: 'meja belajar', isu: 'kursi', nooto: 'buku catatan', eki: 'gedung stasiun kereta', ginkou: 'gedung bank', toire: 'pintu dengan tanda toilet', erebeetaa: 'pintu lift',
  densha: 'kereta cepat', basu: 'bus', hikouki: 'pesawat terbang', mizu: 'segelas air', sakana: 'ikan', pan: 'roti', eiga: 'gulungan film dan layar bioskop', tegami: 'amplop surat',
  reji: 'meja kasir', fukuro: 'kantong belanja', byouin: 'gedung rumah sakit', kusuri: 'obat', kippu: 'tiket kereta', deguchi: 'rambu orang berlari keluar pintu', gomi: 'tempat sampah',
  yama: 'gunung', kawa: 'sungai', ki: 'pohon', hi: 'api', taiyou: 'matahari', tsuki: 'bulan sabit', hito: 'seorang manusia', ue: 'kucing di atas kotak', shita: 'kucing di bawah meja', naka: 'kucing di dalam kotak'
};
/* Kanji N5 → soal baca & tulis. kanji|kata(bacaan)|kalimat ({} = kata)|gambar (opsional, untuk soal kanji bergambar) */
CC.K13.kanji = [
  '一|一つ(ひとつ)|りんごを {} ください。|', '二|二人(ふたり)|きょうしつに がくせいが {} います。|', '三|三月(さんがつ)|{}に にほんへ いきます。|',
  '四|四時(よじ)|かいぎは {}からです。|', '五|五分(ごふん)|えきまで あるいて {}です。|', '六|六時(ろくじ)|まいあさ {}に おきます。|',
  '七|七月(しちがつ)|わたしの たんじょうびは {}です。|', '八|八百(はっぴゃく)|この パンは {}えんです。|', '九|九時(くじ)|がっこうは {}に はじまります。|',
  '十|十日(とおか)|{}に ともだちが きます。|', '百|三百(さんびゃく)|ジュースは {}えんです。|', '千|千円(せんえん)|この ほんは {}です。|',
  '万|一万円(いちまんえん)|この くつは {}でした。|', '円|百円(ひゃくえん)|ペンを {}で かいました。|', '日|日曜日(にちようび)|{}は がっこうが やすみです。|taiyou',
  '月|一月(いちがつ)|{}は とても さむいです。|tsuki', '年|毎年(まいとし)|{} なつに うみへ いきます。|', '時|時間(じかん)|すみません、いま {}が ありません。|',
  '分|三分(さんぷん)|カップラーメンは {} まちます。|', '半|三時半(さんじはん)|{}に えきで あいましょう。|', '今|今月(こんげつ)|{}は とても いそがしいです。|',
  '人|日本人(にほんじん)|あの ひとは {}です。|hito', '子|子ども(こども)|こうえんで {}が あそんで います。|', '女|女の人(おんなのひと)|あそこに {}が います。|',
  '男|男の子(おとこのこ)|{}が サッカーを して います。|', '学|学校(がっこう)|まいにち バスで {}へ いきます。|', '生|生まれました(うまれました)|わたしは ジャカルタで {}。|',
  '先|先週(せんしゅう)|{} きょうとへ いきました。|', '名|名前(なまえ)|この ねこの {}は タマです。|', '山|山(やま)|なつやすみに {}に のぼりました。|yama',
  '川|川(かわ)|{}で さかなを つりました。|kawa', '木|木曜日(もくようび)|{}に テストが あります。|ki', '水|水曜日(すいようび)|{}は じゅぎょうが ありません。|mizu',
  '火|火曜日(かようび)|{}に としょかんへ いきます。|hi', '金|金曜日(きんようび)|{}の よる、えいがを みます。|', '土|土曜日(どようび)|{}は アルバイトを します。|',
  '本|日本(にほん)|{}の たべものが すきです。|', '見|見ます(みます)|まいばん テレビを {}。|', '行|行きます(いきます)|あした デパートへ {}。|',
  '来|来週(らいしゅう)|{} しけんが あります。|', '食|食べます(たべます)|ひるごはんに パンを {}。|', '飲|飲みます(のみます)|あさ ぎゅうにゅうを {}。|',
  '休|休みます(やすみます)|にちようびは うちで {}。|', '上|上(うえ)|つくえの {}に ほんが あります。|ue', '下|下(した)|いすの {}に ねこが います。|shita',
  '中|中(なか)|かばんの {}に さいふが あります。|naka', '大|大きい(おおきい)|あの {} たてものは びょういんです。|', '小|小さい(ちいさい)|この くつは すこし {}です。|'
];
/* Soal manual baru. id|level|id_bab|kompetensi|format|tag|tingkat|pertanyaan|A;B;C;D (A = benar)|penjelasan|gambar|id_bacaan
 * Markah: __kata__ = garis bawah, （　） = isian, ＿＿ dan ＿★＿ = kotak susun kalimat. */
CC.K13.soal = [
  /* N4 moji-goi (bahasa Jepang penuh) */
  'G4-001|N4|N4-K1|kanji|baca|JLPT|3|来週[らいしゅう]、__会議__が あります。|かいぎ;かいき;がいぎ;かいぎい|会議 dibaca かいぎ (rapat).||',
  'G4-002|N4|N4-K1|kanji|baca|JLPT|3|この 町[まち]は __交通__が 便利[べんり]です。|こうつう;こうず;ごうつう;こつう|交通 dibaca こうつう (lalu lintas/transportasi).||',
  'G4-003|N4|N4-K1|kanji|baca|JLPT|3|駅[えき]の 前[まえ]で 友達[ともだち]を __待って__ います。|まって;もって;まちって;かって|待つ dibaca まつ; bentuk て: まって.||',
  'G4-004|N4|N4-K1|kanji|baca|JLPT|3|__急に__ 雨[あめ]が 降[ふ]りだしました。|きゅうに;きょうに;きゅに;ぎゅうに|急に dibaca きゅうに (tiba-tiba).||',
  'G4-005|N4|N4-K1|kanji|tulis|JLPT|3|毎朝[まいあさ] __うんどう__を して います。|運動;運働;連動;運重|うんどう = 運動 (olahraga). 動 ≠ 働.||',
  'G4-006|N4|N4-K1|kanji|tulis|JLPT|3|この 料理[りょうり]は __あじ__が いいです。|味;妹;未;末|あじ = 味 (rasa).||',
  'G4-007|N4|N4-K1|kanji|tulis|JLPT|4|わからない ことは 先生[せんせい]に __しつもん__して ください。|質問;質門;貿問;質間|しつもん = 質問 (pertanyaan). 問 memakai 口 di dalam 門.||',
  'G4-008|N4|N4-BP|kotoba|konteks|JLPT|3|熱[ねつ]が あるので、病院[びょういん]で（　）を もらいました。|薬[くすり];切手[きって];地図[ちず];服[ふく]|Dari rumah sakit menerima obat: 薬.||',
  'G4-009|N4|N4-BP|kotoba|konteks|JLPT|4|事故[じこ]で 電車[でんしゃ]が 止[と]まって、会社[かいしゃ]に（　）しまいました。|遅[おく]れて;急[いそ]いで;間[ま]に合[あ]って;出[で]かけて|Kereta berhenti karena kecelakaan → terlambat: 遅れてしまいました.||',
  'G4-010|N4|N4-BP|kotoba|arti|JLPT|4|__この 店[みせ]は いつも 込[こ]んで います__。|この 店[みせ]には いつも 人[ひと]が たくさん います。;この 店[みせ]には いつも 人[ひと]が あまり いません。;この 店[みせ]は いつも 休[やす]みです。;この 店[みせ]は いつも 高[たか]いです。|込んでいる = ramai, banyak orang.||',
  'G4-011|N4|N4-BP|kotoba|arti|JLPT|4|__父[ちち]は 今[いま] 出[で]かけて います__。|父[ちち]は 今[いま] うちに いません。;父[ちち]は 今[いま] うちに います。;父[ちち]は 今[いま] 寝[ね]て います。;父[ちち]は 今[いま] 食事[しょくじ]を して います。|出かけている = sedang pergi, tidak di rumah.||',
  /* N3 moji-goi */
  'G3-001|N3|N3-K1|kanji|baca|JLPT|5|この 計画[けいかく]には 多[おお]くの 問題[もんだい]が __含まれて__いる。|ふくまれて;ふくめれて;がんまれて;こまれて|含む dibaca ふくむ; pasif: 含まれる.||',
  'G3-002|N3|N3-K1|kanji|baca|JLPT|5|彼[かれ]は __将来__、医者[いしゃ]に なりたいそうだ。|しょうらい;しょらい;そうらい;しょうれい|将来 dibaca しょうらい (masa depan).||',
  'G3-003|N3|N3-K1|kanji|tulis|JLPT|5|新[あたら]しい 機械[きかい]の 時間[じかん]を __せってい__した。|設定;説定;設低;接定|せってい = 設定 (pengaturan).||',
  'G3-004|N3|N3-K1|kanji|tulis|JLPT|5|この 町[まち]は 子[こ]どもを 育[そだ]てる __かんきょう__が いい。|環境;還境;環鏡;環竟|かんきょう = 環境 (lingkungan).||',
  'G3-005|N3|N3-PB|kotoba|konteks|JLPT|5|明日[あした]の 会議[かいぎ]の 資料[しりょう]を（　）して おいて ください。|準備[じゅんび];出発[しゅっぱつ];案内[あんない];到着[とうちゃく]|Menyiapkan bahan rapat: 準備しておく.||',
  'G3-006|N3|N3-PB|kotoba|konteks|JLPT|5|この 薬[くすり]は（　）が 強[つよ]いので、一日[いちにち] 一回[いっかい]だけ 飲[の]んで ください。|効果[こうか];結果[けっか];成果[せいか];効率[こうりつ]|Obat yang khasiatnya kuat: 効果が強い.||',
  'G3-007|N3|N3-PB|kotoba|arti|JLPT|5|会議[かいぎ]の 時間[じかん]が __ずれた__。|予定[よてい]と 違[ちが]う 時間[じかん]に なった;予定[よてい]どおりに 始[はじ]まった;早[はや]く 終[お]わった;中止[ちゅうし]に なった|ずれる = bergeser dari jadwal.||',
  'G3-008|N3|N3-PB|kotoba|arti|JLPT|5|__さっそく__ 新[あたら]しい ゲームを やって みた。|すぐに;ゆっくり;ときどき;もう一度[いちど]|さっそく = segera, langsung.||',
  /* Bunpou: susun kalimat ★ */
  'BU-001|N5|N5-10|bunpou|urut|JLPT|3|つくえの ＿＿ ＿＿ ＿★＿ ＿＿ あります。|ほん;うえ;に;が|Urutan: つくえの うえ に ほん が あります. Yang masuk ★: ほん.||',
  'BU-002|N5|N5-05|bunpou|urut|JLPT|3|わたしは ＿＿ ＿＿ ＿★＿ ＿＿ いきます。|にほん;ともだち;と;へ|Urutan: ともだち と にほん へ いきます. ★ = にほん.||',
  'BU-003|N5|N5-06|bunpou|urut|JLPT|3|まいにち ＿＿ ＿＿ ＿★＿ ＿＿ たべます。|ひるごはん;しょくどう;で;を|Urutan: しょくどう で ひるごはん を たべます. ★ = ひるごはん.||',
  'BU-004|N5|N5-03|bunpou|urut|JLPT|3|A：どこで パンを かいましたか。　B：えきの ＿＿ ＿＿ ＿★＿ ＿＿ かいました。|パンや;まえ;の;で|Urutan: えきの まえ の パンや で かいました. ★ = パンや.||',
  'BU-005|N4|N4-43|bunpou|urut|JLPT|4|空[そら]が 暗[くら]く なって きました。＿＿ ＿＿ ＿★＿ ＿＿です。|降[ふ]り;雨[あめ];が;そう|Urutan: 雨 が 降り そう です. ★ = 降り.||',
  'BU-006|N4|N4-44|bunpou|urut|JLPT|4|この 本[ほん]は ＿＿ ＿＿ ＿★＿ ＿＿です。|読[よ]み;字[じ]が;大[おお]きくて;やすい|Urutan: 字が 大きくて 読み やすい です. ★ = 読み.||',
  'BU-007|N3|N3-06|bunpou|urut|JLPT|5|天気[てんき]予報[よほう] ＿＿ ＿＿ ＿★＿ ＿＿そうだ。|明日[あした]は;に;よると;雪[ゆき]だ|Urutan: に よると 明日は 雪だ そうだ. ★ = 明日は.||',
  /* Situasi hidup di Jepang (JFT) — bahasa Jepang + gambar situasi */
  'SJ-001|N5|N5-SI|situasi|situasi|JFT|2|コンビニの レジで、店員[てんいん]が「袋[ふくろ]は いりますか。」と 言[い]いました。あなたは 袋が いりません。何[なん]と 言いますか。|いいえ、だいじょうぶです。;はい、おねがいします。;いただきます。;いらっしゃいませ。|Menolak dengan sopan: いいえ、だいじょうぶです (tidak perlu, terima kasih).|img/soal/sit-konbini.svg|',
  'SJ-002|N5|N5-SI|situasi|situasi|JFT|3|びょういんで いしゃが「どう しましたか。」と 聞[き]きました。あなたは ねつが あります。何[なん]と 言[い]いますか。|ねつが あります。;おなかが すきました。;げんきです。;くすりを かいました。|熱があります = saya demam.|img/soal/sit-klinik.svg|',
  'SJ-003|N5|N5-SI|situasi|situasi|JFT|1|えきの そとに 出[で]たいです。どちらへ 行[い]きますか。|ひだり;みぎ;うえ;うしろ|Papan 出口 (pintu keluar) menunjuk ke kiri (ひだり).|img/soal/sit-deguchi.svg|',
  'SJ-004|N5|N5-SI|situasi|situasi|JFT|2|あなたは 会社[かいしゃ]に おくれました。上司[じょうし]に 何[なん]と 言[い]いますか。|遅[おく]れて、すみません。;いただきます。;お先[さき]に 失礼[しつれい]します。;いってきます。|Meminta maaf karena terlambat: 遅れて、すみません.|img/soal/sit-chikoku.svg|',
  'SJ-005|N5|N5-SI|situasi|situasi|JFT|3|もえる ゴミは 何曜日[なんようび]に 出[だ]しますか。|月曜日[げつようび]と 木曜日[もくようび];火曜日[かようび]と 金曜日[きんようび];水曜日[すいようび];土曜日[どようび]と 日曜日[にちようび]|Jadwal: もえるゴミ (sampah bakar) = 月・木.|img/soal/sit-gomi.svg|',
  'SJ-006|N5|N5-SI|situasi|situasi|JFT|2|えきの まどぐちで 大阪[おおさか]までの きっぷを 買[か]いたいです。何[なん]と 言[い]いますか。|大阪[おおさか]までの 切符[きっぷ]を ください。;大阪[おおさか]は どこですか。;大阪[おおさか]の ちずを ください。;切符[きっぷ]を やめます。|Meminta tiket: ～までの切符をください.|img/soal/sit-madoguchi.svg|',
  'SJ-007|N5|N5-SI|situasi|situasi|JFT|3|こうじょうの まえに この かんばんが あります。どう しますか。|中[なか]に 入[はい]りません。;たばこを すいません。;くるまを とめません。;はしりません。|立入禁止 (たちいりきんし) = dilarang masuk.|img/soal/sit-tachiiri.svg|',
  'SJ-008|N5|N5-SI|situasi|situasi|JFT|2|同僚[どうりょう]が「お先[さき]に 失礼[しつれい]します。」と 言[い]いました。何[なん]と 言いますか。|お疲[つか]れさまでした。;いただきます。;はじめまして。;いらっしゃいませ。|Balasan untuk rekan yang pulang lebih dulu: お疲れさまでした.|img/soal/sit-osaki.svg|',
  'SJ-009|N5|N5-SI|situasi|situasi|JFT|2|レストランで 店員[てんいん]が「ご注文[ちゅうもん]は？」と 聞[き]きました。水[みず]が ほしいです。何[なん]と 言[い]いますか。|水[みず]を ください。;水[みず]が あります。;水[みず]を 飲[の]みました。;水[みず]は どこですか。|Meminta sesuatu: ～をください.|img/soal/sit-resutoran.svg|',
  'SJ-010|N5|N5-SI|situasi|situasi|JFT|3|会社[かいしゃ]で 電話[でんわ]が 鳴[な]りました。電話に 出[で]ます。はじめに 何[なん]と 言[い]いますか。|はい、ナラル会社[がいしゃ]です。;いただきます。;おやすみなさい。;いってらっしゃい。|Mengangkat telepon kantor: はい、(nama perusahaan)です.|img/soal/sit-denwa.svg|',
  'SJ-011|N5|N5-SI|situasi|situasi|JFT|3|ゴミは なんじまでに だしますか。|あさ 8じ;あさ 9じ;よる 8じ;ひる 12じ|Kalender sampah: あさ 8じまでに だして ください.|img/soal/sit-gomi.svg|',
  'SJ-101|N4|N4-SI|situasi|situasi|JFT|4|市役所[しやくしょ]で 引[ひ]っ越[こ]しの 手続[てつづ]きを したいです。窓口[まどぐち]の 人[ひと]に 何[なん]と 言[い]いますか。|転入[てんにゅう]の 手続[てつづ]きを お願[ねが]いします。;お会計[かいけい]を お願[ねが]いします。;この 服[ふく]を 着[き]て みても いいですか。;切符[きっぷ]を 一枚[いちまい] ください。|Lapor pindah datang di kantor kota: 転入の手続き.|img/soal/sit-shiyakusho.svg|',
  'SJ-102|N4|N4-SI|situasi|situasi|JFT|4|病院[びょういん]の 受付[うけつけ]で「保険証[ほけんしょう]を お持[も]ちですか。」と 聞[き]かれました。持[も]って います。何[なん]と 言[い]いますか。|はい、これです。;いいえ、けっこうです。;はい、いただきます。;お大事[だいじ]に。|Menyerahkan kartu asuransi: はい、これです.|img/soal/sit-uketsuke.svg|',
  'SJ-103|N4|N4-SI|situasi|situasi|JFT|4|工場[こうじょう]の 入口[いりぐち]に この 看板[かんばん]が あります。どう しますか。|ヘルメットを かぶってから 入[はい]る。;ヘルメットを 脱[ぬ]いでから 入[はい]る。;工場[こうじょう]に 入[はい]らない。;写真[しゃしん]を 撮[と]る。|ヘルメット着用 = wajib memakai helm.|img/soal/sit-herumetto.svg|',
  /* Dokkai informasi (gambar jadwal & pengumuman) */
  'DI-001|N5|N5-DK|dokkai|info|JLPT,JFT|3|リナさんは 8じ15ふんに さくらえきに つきました。9じまでに うみえきに つきたいです。どの でんしゃに のりますか。|8じ25ふんの きゅうこう;8じ10ぷんの ふつう;8じ40ぷんの ふつう;9じ5ふんの きゅうこう|8:10 sudah berangkat; 8:25 きゅうこう tiba 8:50 (sebelum 9:00); 8:40 tiba 9:25.||BC-05',
  'DI-002|N5|N5-DK|dokkai|info|JLPT,JFT|3|ふつうの でんしゃで さくらえきから うみえきまで なんぷん かかりますか。|45ふん;25ふん;30ぷん;55ふん|ふつう 8:10→8:55 dan 8:40→9:25 = 45 menit.||BC-05',
  'DI-003|N5|N5-DK|dokkai|info|JLPT,JFT|2|はなびは なんじからですか。|8じ;5じ;9じ;7じ|Poster: はなび 8じから.||BC-06',
  'DI-004|N5|N5-DK|dokkai|info|JLPT,JFT|3|あめが ふったら、まつりは いつですか。|8がつ11にち（にちようび）;8がつ10か（どようび）;8がつ17にち（どようび）;まつりは ありません|Poster: あめの ときは 11にち（にちようび）.||BC-06',
  'DI-005|N5|N5-DK|dokkai|info|JLPT,JFT|3|ジュースを もらう ことが できる ひとは だれですか。|ゆかたを きて きた ひと;5じに きた ひと;こどもだけ;はなびを みた ひと|Poster: ゆかたで きた ひとは ジュース 1ぽん むりょう.||BC-06',
  'DI-006|N4|N4-DK|dokkai|info|JLPT,JFT|4|この 店[みせ]で また 買[か]い物[もの]が できるのは いつからですか。|3月18日（月）;3月15日（金）;3月17日（日）;3月16日（土）|Libur 15–17 Maret; buka normal mulai 18 Maret.||BC-08',
  'DI-007|N4|N4-DK|dokkai|info|JLPT,JFT|4|ポイントカードの 期限[きげん]が 3月16日の 人[ひと]は どう なりますか。|18日以降[いこう]も 使[つか]える。;もう 使[つか]えない。;新[あたら]しい カードを 作[つく]る。;店[みせ]に 電話[でんわ]する。|Kartu yang habis masa berlakunya saat libur tetap bisa dipakai mulai tanggal 18.||BC-08',
  'DI-008|N3|N3-DK|dokkai|info|JLPT|5|月曜日[げつようび]が 祝日[しゅくじつ]の 週[しゅう]は、いつ 休館[きゅうかん]するか。|火曜日[かようび];月曜日[げつようび];日曜日[にちようび];休館[きゅうかん]しない|休館日: 月曜日（祝日の場合は翌日）→ selasa.||BC-09',
  'DI-009|N3|N3-DK|dokkai|info|JLPT|5|3月1日に 本[ほん]を 借[か]りた。いつまでに 返[かえ]さなければ ならないか。|3月15日;3月8日;3月14日;3月31日|Masa pinjam 2 minggu: 1 Maret + 14 hari = 15 Maret.||BC-09'
];
/* Bacaan bergambar baru: id|level|id_bab|jenis|judul|teks pengantar|terjemahan|gambar */
CC.K13.bacaan = [
  'BC-05|N5|N5-DK|info|でんしゃの じこくひょう|さくらえきから うみえきまでの でんしゃの じかんです。|Jadwal kereta dari Stasiun Sakura ke Stasiun Umi.|img/soal/info-jikokuhyou.svg|Jadwal kereta さくらえき → うみえき. ふつう: berangkat 8:10 tiba 8:55; きゅうこう: berangkat 8:25 tiba 8:50; ふつう: berangkat 8:40 tiba 9:25; きゅうこう: berangkat 9:05 tiba 9:30.',
  'BC-06|N5|N5-DK|info|なつまつりの おしらせ|こうえんの なつまつりの ポスターです。|Poster festival musim panas di taman.|img/soal/info-matsuri.svg|Poster なつまつり: 8がつ10か（どようび）ごご5じ〜9じ, さくらこうえん. はなび 8じから. ゆかたで きた ひとは ジュース 1ぽん むりょう. あめの ときは 11にち（にちようび）.',
  'BC-08|N4|N4-DK|info|臨時休業のお知らせ|スーパーの 入口[いりぐち]に はって ある お知[し]らせです。|Pengumuman libur sementara di pintu masuk supermarket.|img/soal/info-kyugyo.svg|Pengumuman: 臨時休業のお知らせ. 店内工事のため 3月15日（金）〜3月17日（日）はお休みします. 3月18日（月）から通常どおり営業します（10:00〜21:00）. ポイントカードの期限が休業中に切れる方は、18日以降もお使いいただけます.',
  'BC-09|N3|N3-DK|info|市立図書館 利用案内|市立[しりつ]図書館[としょかん]の 利用[りよう]案内[あんない]です。|Panduan penggunaan perpustakaan kota.|img/soal/info-toshokan.svg|市立図書館 利用案内. 開館時間: 火〜金 9:00〜20:00, 土・日・祝日 9:00〜17:00. 休館日: 月曜日（祝日の場合は翌日）. 貸出: 1人10冊まで、2週間. 予約した本の取り置き: 7日間.'
];
/* Pilihan bahasa Indonesia pada soal dokkai/choukai lama → bahasa Jepang (urutan sama dengan seed lama, A = benar) */
CC.K13.pilihanBaru = {
  'DK-001': ['6:00;5:00;7:00;8:00', '六時[ろくじ];五時[ごじ];七時[しちじ];八時[はちじ]'],
  'DK-002': ['Minuman;Makanan;Kue;Bunga', 'のみもの;たべもの;ケーキ;はな'],
  'DK-003': ['Senin;Selasa;Sabtu;Minggu', '月曜日[げつようび];火曜日[かようび];土曜日[どようび];日曜日[にちようび]'],
  'DK-004': ['Bermain bola;Makan bekal;Berjalan-jalan;Mengambil foto', 'ボールを つかう こと;おべんとうを たべる こと;さんぽする こと;しゃしんを とる こと'],
  'DK-005': ['Bisa bekerja sampai pukul 22.00;Punya SIM;Bisa bahasa Inggris;Bekerja setiap hari', '夜[よる]十時[じゅうじ]まで 働[はたら]けること;車[くるま]の 免許[めんきょ]が あること;英語[えいご]が 話[はな]せること;毎日[まいにち] 働[はたら]けること'],
  'CH-005': ['9:30;10:00;9:00;10:30', '九時半[くじはん];十時[じゅうじ];九時[くじ];十時半[じゅうじはん]']
};
/* Soal seed lama yang diganti (diarsipkan bila isinya belum diubah admin) */
CC.K13.diganti = {
  'SI-001': 'コンビニで 店員[てんいん]が「袋[ふくろ]は いりますか」と 言[い]いました。意味[いみ]は？',
  'SI-002': 'Anda demam dan pergi ke klinik. Kalimat yang tepat untuk dokter adalah …',
  'SI-003': 'Papan bertuliskan「出口」artinya …',
  'SI-004': 'Anda terlambat masuk kerja. Ucapan yang tepat kepada atasan adalah …',
  'SI-005': '「ゴミは 月曜日[げつようび]と 木曜日[もくようび]に 出[だ]して ください。」Kapan sampah dibuang?',
  'SI-006': 'Di loket stasiun Anda berkata「大阪[おおさか]までの 切符[きっぷ]を ください」. Maksudnya …',
  'SI-007': 'Tanda「立入禁止」artinya …',
  'SI-008': 'Rekan kerja pulang lebih dulu dan berkata「お先[さき]に 失礼[しつれい]します」. Jawaban yang tepat …',
  'AI-0003': 'Bagaimana cara membaca「千円」?'
};
/* Pola pertanyaan generator lama (bahasa Indonesia) yang diarsipkan */
CC.K13.polaLama = /^(Apa arti「|Apa arti kanji「|Bahasa Jepang untuk "|Bagaimana cara membaca「|Pilih (hiragana|katakana) untuk bunyi ")/;

/* =====================================================================
 * GENERATOR: data di atas → baris BankSoal & Bacaan (hasil selalu sama)
 * ===================================================================== */
/* Furigana yang benar untuk kata berokurigana: 起きます + おきます → 起[お]きます */
CC.furi = function (kata, baca) {
  kata = String(kata || ''); baca = CC.K13u.keHira(baca || '');
  if (!/[㐀-鿿々]/.test(kata) || !baca || kata === baca) return kata;
  var bagian = kata.match(/[㐀-鿿々]+|[^㐀-鿿々]+/g), pola = '^' + bagian.map(function (b) { return /[㐀-鿿々]/.test(b) ? '(.+?)' : CC.K13u.keHira(b).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('') + '$';
  var m = baca.match(new RegExp(pola)); if (!m) return /^[㐀-鿿々]+$/.test(kata) ? kata + '[' + baca + ']' : kata;
  var i = 1; return bagian.map(function (b) { return /[㐀-鿿々]/.test(b) ? b + '[' + m[i++] + ']' : b; }).join('');
};
CC.kontenV13 = function () {
  var S = CC.SEED, K = CC.K13, U = CC.K13u, now = '2026-12-15 08:00:00', soal = [], bacaan = [];
  var levelBab = {}; S.kurikulum.forEach(function (s) { var f = s.split('|'); levelBab[f[0]] = f[1]; });
  var kosa = {}, perKata = {};
  S.kosakata.forEach(function (s, i) { var f = s.split('|'), o = { id: 'KS-' + CC.u.pad(i + 1, 4), bab: f[0], kata: f[1], baca: f[2], arti: f[4], jenis: f[5], tema: f[6], level: levelBab[f[0]] || 'N5' }; if (!perKata[o.kata] && o.level !== 'N0') perKata[o.kata] = o; kosa[o.id] = o; });
  var kj = {}; S.kanji.forEach(function (s, i) { var f = s.split('|'); if (!kj[f[1]]) kj[f[1]] = { id: 'KJ-' + CC.u.pad(i + 1, 4), bab: f[0], kanji: f[1], kun: f[2], on: f[3], arti: f[4] }; });
  var tampil = function (w) { var v = perKata[w]; return v ? CC.furi(v.kata, v.baca) : w; };
  var gb = function (f) { return f ? 'img/soal/' + f + '.svg|Gambar: ' + (K.alt[f] || 'ilustrasi') : ''; };
  function tambah(o) {
    var op = U.opsi(o.benar, o.salah, o.id);
    soal.push(CC.lengkapi('BankSoal', {
      id: o.id, tahap: o.kompetensi, level: o.level, id_bab: o.id_bab || '', tag_ujian: o.tag || 'umum', bagian_ujian: o.bagian || (o.kompetensi === 'kotoba' || o.kompetensi === 'kanji' ? 'moji_goi' : o.kompetensi),
      tingkat_kesulitan: o.tingkat || 2, id_referensi: o.ref || '', id_audio: '', id_bacaan: o.bacaan || '', sumber: 'manual', status: 'terbit', tipe: 'pg',
      pertanyaan: o.q, pilihan: JSON.stringify(op.pilihan), kunci_jawaban: op.kunci, kompetensi: o.kompetensi, penjelasan: o.jelas || '', dibuat_oleh: 'seed', tgl_dibuat: now, catatan_validasi: '',
      format: o.format, gambar: o.gambar || ''
    }));
  }
  var TEMPAT = { '駅': 1, '銀行': 1, 'トイレ': 1, 'エレベーター': 1, '病院': 1, 'レジ': 1 }, bergambar = [];
  K.goi.forEach(function (s) { var f = s.split('|'), v = perKata[f[0]]; if (v && f[3]) bergambar.push({ v: v, g: f[3] }); });
  /* 1. Moji-goi dari kosakata N5: baca · tulis · isian konteks · gambar */
  K.goi.forEach(function (s) {
    var f = s.split('|'), v = perKata[f[0]]; if (!v) return;
    var nomor = v.id.slice(3), dasar = /^N5-0[1-3]$/.test(v.bab) ? 1 : 2, tag = v.bab === 'N5-SI' ? 'JFT' : 'umum', kal = f[1];
    var jelas = v.kata + (v.kata !== v.baca ? ' (' + v.baca + ')' : '') + ' = ' + v.arti + '.';
    var umum = { level: v.level, id_bab: v.bab, kompetensi: 'kotoba', tag: tag, ref: v.id, jelas: jelas };
    var ext = function (o) { var r = {}; Object.keys(umum).forEach(function (k) { r[k] = umum[k]; }); Object.keys(o).forEach(function (k) { r[k] = o[k]; }); return r; };
    if (/[㐀-鿿]/.test(v.kata)) {
      var sb = CC.salahBaca(v.baca, v.kata, v.id);
      if (sb.length === 3) tambah(ext({ id: 'MG-' + nomor + '-B', format: 'baca', tingkat: dasar + 1, q: kal.replace('{}', '__' + v.kata + '__'), benar: v.baca, salah: sb }));
    }
    if (/[㐀-鿿ァ-ヶ]/.test(v.kata)) {
      var st = CC.salahTulis(v.kata, v.id);
      if (st.length === 3) tambah(ext({ id: 'MG-' + nomor + '-T', format: 'tulis', tingkat: dasar + 1, q: kal.replace('{}', '__' + U.keHira(v.baca) + '__'), benar: v.kata, salah: st }));
    }
    tambah(ext({ id: 'MG-' + nomor + '-K', format: 'konteks', tingkat: dasar, q: kal.replace('{}', '（　）'), benar: tampil(v.kata), salah: f[2].split(';').map(tampil) }));
    if (f[3]) {
      var lain = bergambar.filter(function (x) { return x.v.kata !== v.kata; }), sama = lain.filter(function (x) { return x.v.bab === v.bab; });
      var pool = U.kocok(sama, v.id).concat(U.kocok(lain.filter(function (x) { return x.v.bab !== v.bab; }), v.id + 'b')).slice(0, 3).map(function (x) { return tampil(x.v.kata); });
      var stem = f[3] === 'deguchi' ? 'これは （　）の マークです。' : TEMPAT[v.kata] ? 'ここは （　）です。' : 'これは （　）です。';
      tambah(ext({ id: 'MG-' + nomor + '-G', format: 'gambar', tingkat: dasar, q: stem, benar: tampil(v.kata), salah: pool, gambar: gb(f[3]) }));
    }
  });
  /* 2. Kanji N5: baca · tulis · gambar */
  K.kanji.forEach(function (s) {
    var f = s.split('|'), k = kj[f[0]]; if (!k) return;
    var m = f[1].match(/^(.+)\((.+)\)$/), kata = m[1], baca = m[2], nomor = k.id.slice(3), t = k.bab === 'N5-K1' ? 2 : 3;
    var jelas = kata + ' dibaca ' + baca + '. Kanji ' + k.kanji + ' = ' + k.arti + ' (kun: ' + k.kun + ', on: ' + k.on + ').';
    var umum = { level: 'N5', id_bab: k.bab, kompetensi: 'kanji', tag: 'JLPT', ref: k.id, jelas: jelas };
    var ext = function (o) { var r = {}; Object.keys(umum).forEach(function (x) { r[x] = umum[x]; }); Object.keys(o).forEach(function (x) { r[x] = o[x]; }); return r; };
    var sb = CC.salahBaca(baca, kata, k.id);
    if (sb.length === 3) tambah(ext({ id: 'MK-' + nomor + '-B', format: 'baca', tingkat: t, q: f[2].replace('{}', '__' + kata + '__'), benar: baca, salah: sb }));
    var st = CC.salahTulis(kata, k.id, k.kanji);
    if (st.length === 3) tambah(ext({ id: 'MK-' + nomor + '-T', format: 'tulis', tingkat: t, q: f[2].replace('{}', '__' + baca + '__'), benar: kata, salah: st }));
    if (f[3]) {
      var posisi = { '上': 'ねこは はこの （　）に います。', '中': 'ねこは はこの （　）に います。', '下': 'ねこは つくえの （　）に います。' }[k.kanji];
      var salah = posisi ? ['上', '中', '下', '外'].filter(function (x) { return x !== k.kanji; }) : (CC.MIRIP_KANJI[k.kanji] || []).slice(0, 3);
      tambah(ext({ id: 'MK-' + nomor + '-G', format: 'gambar', tingkat: t - 1, q: posisi || 'この えは かんじで どう かきますか。', benar: k.kanji, salah: salah, gambar: gb(f[3]), jelas: posisi ? k.kanji + ' (' + baca + ') = ' + k.arti + '.' : 'Gambar ' + (K.alt[f[3]] || '') + ' = ' + k.kanji + ' (' + k.kun + ').' }));
    }
  });
  /* 3. Soal manual baru (N4/N3 moji-goi, susun kalimat, situasi, dokkai informasi) */
  K.soal.forEach(function (s) {
    var f = s.split('|'), op = f[8].split(';');
    tambah({ id: f[0], level: f[1], id_bab: f[2], kompetensi: f[3], format: f[4], tag: f[5], tingkat: +f[6], q: f[7], benar: op[0], salah: op.slice(1), jelas: f[9], gambar: f[10] ? f[10] + '|' + (K.altSoal[f[0]] || 'Gambar situasi') : '', bacaan: f[11] || '', bagian: f[3] === 'kotoba' || f[3] === 'kanji' ? 'moji_goi' : f[3] });
  });
  K.bacaan.forEach(function (s) {
    var f = s.split('|');
    bacaan.push(CC.lengkapi('Bacaan', { id: f[0], level: f[1], id_bab: f[2], jenis: f[3], judul: f[4], teks: f[5], terjemahan: f[6], status_validasi: 'terbit', id_sumber: 'SK-03', gambar: f[7] + '|' + f[8] }));
  });
  return { BankSoal: soal, Bacaan: bacaan };
};
/* Teks alternatif gambar situasi */
CC.K13.altSoal = {
  'SJ-001': 'Di kasir minimarket, petugas memegang kantong plastik dan bertanya kepada pembeli.',
  'SJ-002': 'Di klinik, dokter bertanya kepada pasien yang memegang termometer dan tampak demam.',
  'SJ-003': 'Papan petunjuk di stasiun: panah ke kiri bertuliskan 出口, panah ke kanan bertuliskan 入口.',
  'SJ-004': 'Seorang karyawan tiba di kantor saat jam menunjukkan 9.15 dan membungkuk kepada atasannya.',
  'SJ-005': 'Kalender sampah: もえるゴミ 月・木, もえないゴミ 水, びん・かん 金, プラスチック 火; dibuang paling lambat pukul 8 pagi.',
  'SJ-006': 'Loket tiket stasiun dengan petugas di balik jendela.',
  'SJ-007': 'Papan bertuliskan 立入禁止 di depan palang penghalang pabrik.',
  'SJ-008': 'Rekan kerja melambaikan tangan di pintu kantor sambil pulang, karyawan lain masih di meja.',
  'SJ-009': 'Pelayan restoran membawa buku catatan pesanan di samping meja.',
  'SJ-010': 'Telepon kantor berdering di atas meja kerja.',
  'SJ-011': 'Kalender sampah: もえるゴミ 月・木, もえないゴミ 水, びん・かん 金, プラスチック 火; dibuang paling lambat pukul 8 pagi.',
  'SJ-101': 'Loket kantor pemerintah kota (市役所) dengan petugas dan papan nomor antrean.',
  'SJ-102': 'Meja resepsionis rumah sakit; petugas bertanya kepada pasien.',
  'SJ-103': 'Papan di pintu pabrik dengan gambar helm dan tulisan ヘルメット着用.'
};
CC.K13.ai3 = 'この ほんは __千円__です。';

/* =====================================================================
 * PEMBARUAN KONTEN untuk spreadsheet yang sudah berjalan (idempoten).
 * - Soal seed lama berbahasa Indonesia ("Apa arti…", kana N0, situasi lama) → status 'arsip'
 *   (tidak dihapus; soal buatan admin tidak disentuh, soal seed yang sudah diedit admin juga tidak).
 * - Pilihan Indonesia di soal dokkai/choukai seed → bahasa Jepang (hanya bila belum diubah).
 * - Soal & bacaan v1.3.0 yang belum ada → ditambahkan (dicocokkan lewat id).
 * Dipanggil dari setupAppEnvironment() dan tombol admin "Perbarui konten soal".
 * ===================================================================== */
CC.rencanaKonten = function () {
  var K = CC.K13, v13 = CC.kontenV13(), soal = CC.semua('BankSoal'), ada = {}, adaB = {};
  soal.forEach(function (q) { ada[q.id] = q; });
  CC.semua('Bacaan').forEach(function (b) { adaB[b.id] = 1; });
  var arsip = soal.filter(function (q) {
    if (q.status === 'arsip' || q.dibuat_oleh !== 'seed') return false;
    if (/^Q-\d+$/.test(q.id) && (K.polaLama.test(String(q.pertanyaan)) || q.level === 'N0')) return true;
    return q.id !== 'AI-0003' && K.diganti[q.id] !== undefined && String(q.pertanyaan) === K.diganti[q.id];
  }).map(function (q) { return q.id; });
  var ubah = [];
  Object.keys(K.pilihanBaru).forEach(function (id) {
    var q = ada[id]; if (!q) return;
    var kini = CC.u.json(q.pilihan, []), lama = K.pilihanBaru[id][0].split(';'), baru = K.pilihanBaru[id][1].split(';');
    if (kini.length !== lama.length || kini.slice().sort().join('|') !== lama.slice().sort().join('|')) return;
    ubah.push({ id: id, patch: { pilihan: JSON.stringify(kini.map(function (x) { return baru[lama.indexOf(x)]; })) } });
  });
  var ai3 = ada['AI-0003'];
  if (ai3 && String(ai3.pertanyaan) === K.diganti['AI-0003']) ubah.push({ id: 'AI-0003', patch: { pertanyaan: K.ai3, format: 'baca' } });
  return {
    arsip: arsip, ubah: ubah,
    soalBaru: v13.BankSoal.filter(function (q) { return !ada[q.id]; }),
    bacaanBaru: v13.Bacaan.filter(function (b) { return !adaB[b.id]; })
  };
};
CC.perbaruiKonten = function (uji, oleh) {
  var r = CC.rencanaKonten(), hasil = { arsip: r.arsip.length, diperbarui: r.ubah.length, soal_baru: r.soalBaru.length, bacaan_baru: r.bacaanBaru.length, uji: !!uji };
  if (uji) return hasil;
  r.arsip.forEach(function (id) { CC.ubah('BankSoal', id, { status: 'arsip', catatan_validasi: 'Diarsipkan otomatis v' + CC.VERSI_KONTEN + ': diganti format JLPT berbahasa Jepang.' }); });
  r.ubah.forEach(function (u) { CC.ubah('BankSoal', u.id, u.patch); });
  if (r.bacaanBaru.length) CC.tambahBanyak('Bacaan', r.bacaanBaru);
  if (r.soalBaru.length) CC.tambahBanyak('BankSoal', r.soalBaru);
  /* paket simulasi tetap disusun ulang dari soal terbaru saat simulasi berikutnya dibuka */
  if ((r.arsip.length || r.soalBaru.length) && CC.set('PAKET_SIMULASI')) CC.simpanSet('PAKET_SIMULASI', '', oleh || 'sistem');
  if (CC.env.rahasia && CC.env.rahasia.set) CC.env.rahasia.set('KONTEN_VERSI', CC.VERSI_KONTEN + ' · ' + CC.u.waktu());
  if (hasil.arsip + hasil.diperbarui + hasil.soal_baru + hasil.bacaan_baru > 0) CC.catat(oleh || 'sistem', 'konten.perbarui', CC.VERSI_KONTEN, hasil);
  CC._m = {};
  return hasil;
};
CC.daftar('admin.konten.cek', { roles: ['admin'], fn: function () {
  var h = CC.perbaruiKonten(true), v = CC.env.rahasia && CC.env.rahasia.get ? CC.env.rahasia.get('KONTEN_VERSI') : '';
  h.versi = CC.VERSI_KONTEN; h.terakhir = v || ''; h.perlu = h.arsip + h.diperbarui + h.soal_baru + h.bacaan_baru > 0;
  return h;
} });
CC.daftar('admin.konten.perbarui', { roles: ['admin'], tulis: true, fn: function (ctx) {
  var h = CC.perbaruiKonten(false, ctx.u.id);
  h.pesan = h.arsip + h.diperbarui + h.soal_baru + h.bacaan_baru ? 'Konten soal diperbarui ke v' + CC.VERSI_KONTEN + '.' : 'Konten soal sudah versi terbaru.';
  return h;
} });

/* =====================================================================
 * Logika_Kana — Kana Studio v1.5.0 (modul pelengkap pra-N5, aditif)
 * Progres hiragana & katakana per baris, 3 gerbang tes (G1 pengenalan,
 * G2 variasi dakuten/handakuten/yoon, G3 dekode cepat), akses pratinjau
 * baris あ & か saat akses penuh belum aktif, badge "Kana Ready", flag
 * bantu_baca_ekstra, dan target suara suku kata untuk Gemini TTS.
 * Seluruh mekanik latihan berjalan di browser; server hanya menerima
 * SATU ringkasan di akhir sesi (kana.simpanSesi) dan membaca status
 * (kana.status, cache L2 5 menit). Tidak menyentuh SoalSiswa/Jawaban.
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) ? CC : {};
CC.A = CC.A || {}; CC.daftar = CC.daftar || function (n, d) { CC.A[n] = d; };

CC.KANA_SKRIP = ['hiragana', 'katakana'];
CC.KANA_BAB = 'KANA';                       /* "bab" virtual untuk Audio & uji (suara suku kata) */
CC.KANA_PRATINJAU = ['a', 'ka'];            /* baris yang terbuka saat akses penuh belum aktif */
CC.KANA_AMBANG = { G1: 80, G2: 75, G3: 80 };
CC.KANA_GERBANG = ['G1', 'G2', 'G3'];
CC.KANA_JUDUL_GERBANG = { G1: 'Gerbang 1 · Pengenalan', G2: 'Gerbang 2 · Variasi (dakuten, handakuten, yoon)', G3: 'Gerbang 3 · Dekode cepat kata pendek' };
/* Baris (kode → huruf hiragana). Katakana dipetakan ke hiragana lewat geser kode Unicode. */
CC.KANA_BARIS = {
  a: 'あいうえお', ka: 'かきくけこ', sa: 'さしすせそ', ta: 'たちつてと', na: 'なにぬねの', ha: 'はひふへほ', ma: 'まみむめも', ya: 'やゆよ', ra: 'らりるれろ', wa: 'わをん',
  ga: 'がぎぐげご', za: 'ざじずぜぞ', da: 'だぢづでど', ba: 'ばびぶべぼ', pa: 'ぱぴぷぺぽ',
  yoon: 'きゃ きゅ きょ ぎゃ ぎゅ ぎょ しゃ しゅ しょ じゃ じゅ じょ ちゃ ちゅ ちょ にゃ にゅ にょ ひゃ ひゅ ひょ びゃ びゅ びょ ぴゃ ぴゅ ぴょ みゃ みゅ みょ りゃ りゅ りょ'
};
CC.KANA_URUT_BARIS = ['a', 'ka', 'sa', 'ta', 'na', 'ha', 'ma', 'ya', 'ra', 'wa', 'ga', 'za', 'da', 'ba', 'pa', 'yoon'];
CC.KANA_ROMAJI = {
  'あ': 'a', 'い': 'i', 'う': 'u', 'え': 'e', 'お': 'o', 'か': 'ka', 'き': 'ki', 'く': 'ku', 'け': 'ke', 'こ': 'ko', 'さ': 'sa', 'し': 'shi', 'す': 'su', 'せ': 'se', 'そ': 'so',
  'た': 'ta', 'ち': 'chi', 'つ': 'tsu', 'て': 'te', 'と': 'to', 'な': 'na', 'に': 'ni', 'ぬ': 'nu', 'ね': 'ne', 'の': 'no', 'は': 'ha', 'ひ': 'hi', 'ふ': 'fu', 'へ': 'he', 'ほ': 'ho',
  'ま': 'ma', 'み': 'mi', 'む': 'mu', 'め': 'me', 'も': 'mo', 'や': 'ya', 'ゆ': 'yu', 'よ': 'yo', 'ら': 'ra', 'り': 'ri', 'る': 'ru', 'れ': 're', 'ろ': 'ro', 'わ': 'wa', 'を': 'wo', 'ん': 'n',
  'が': 'ga', 'ぎ': 'gi', 'ぐ': 'gu', 'げ': 'ge', 'ご': 'go', 'ざ': 'za', 'じ': 'ji', 'ず': 'zu', 'ぜ': 'ze', 'ぞ': 'zo', 'だ': 'da', 'ぢ': 'ji', 'づ': 'zu', 'で': 'de', 'ど': 'do',
  'ば': 'ba', 'び': 'bi', 'ぶ': 'bu', 'べ': 'be', 'ぼ': 'bo', 'ぱ': 'pa', 'ぴ': 'pi', 'ぷ': 'pu', 'ぺ': 'pe', 'ぽ': 'po'
};
/* huruf (hiragana/katakana, tunggal atau yoon) → { h: bentuk hiragana, baris } */
CC.keHiragana = function (s) {
  return String(s || '').replace(/[\u30A1-\u30F6]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); });
};
CC.petaKana = function () {
  if (CC._petaKana) return CC._petaKana;
  var m = {};
  CC.KANA_URUT_BARIS.forEach(function (b) {
    var isi = CC.KANA_BARIS[b], daftar = b === 'yoon' ? isi.split(' ') : isi.split('');
    daftar.forEach(function (h) { m[h] = b; });
  });
  CC._petaKana = m; return m;
};
CC.barisKana = function (huruf) { return CC.petaKana()[CC.keHiragana(huruf)] || ''; };
CC.romajiKana = function (huruf) {
  var h = CC.keHiragana(huruf);
  if (CC.KANA_ROMAJI[h]) return CC.KANA_ROMAJI[h];
  if (h.length === 2) {   /* yoon: きゃ → kya, しゃ → sha, ちゃ → cha, じゃ → ja */
    var a = CC.KANA_ROMAJI[h.charAt(0)] || '', v = { 'ゃ': 'a', 'ゅ': 'u', 'ょ': 'o' }[h.charAt(1)] || '';
    if (/^(shi|chi|ji)$/.test(a)) return a.slice(0, -1) + v;
    return a.slice(0, -1) + 'y' + v;
  }
  return '';
};
CC.skripHuruf = function (huruf) { return /[\u30A1-\u30FA]/.test(String(huruf || '')) ? 'katakana' : 'hiragana'; };

/* ---------- Akses: Mode Demo / akses penuh = semua baris; selain itu pratinjau baris あ & か */
CC.aksesKana = function (uid) {
  var u = CC.ambil('Pengguna', uid);
  if (!u || u.peran !== 'siswa') return { penuh: true, baris: null, alasan: 'admin' };
  var a = CC.aksesSiswa(u);
  return a.status === 'penuh' ? { penuh: true, baris: null, alasan: a.alasan } : { penuh: false, baris: CC.KANA_PRATINJAU.slice(), alasan: a.alasan };
};

/* ---------- Ringkasan progres satu siswa */
CC.idProgresKana = function (uid, skrip, kode) { return uid + '|' + skrip + '|' + kode; };
CC.statusKana = function (uid) {
  var rows = CC.cari('ProgresKana', function (r) { return r.siswa_id === uid; }), skrip = {}, lemahSemua = {};
  CC.KANA_SKRIP.forEach(function (s) { skrip[s] = { baris: {}, gerbang: {}, lulus: false, dikuasai: 0 }; });
  rows.forEach(function (r) {
    var s = skrip[r.skrip]; if (!s) return;
    var lemah = CC.u.json(r.huruf_lemah_json, {}) || {};
    var o = { skor: CC.u.num(r.skor_terbaik), status: r.status || 'latihan', diperbarui: r.diperbarui_pada || '' };
    if (CC.KANA_AMBANG[r.kode_baris]) { o.ambang = CC.KANA_AMBANG[r.kode_baris]; o.lemah = Object.keys(lemah); s.gerbang[r.kode_baris] = o; return; }
    if (!CC.KANA_BARIS[r.kode_baris]) return;
    o.lemah = Object.keys(lemah).filter(function (h) { return lemah[h] > 0; }).sort(function (a, b) { return lemah[b] - lemah[a]; });
    o.lemah.forEach(function (h) { lemahSemua[h] = (lemahSemua[h] || 0) + lemah[h]; });
    if (o.status === 'kuasai') s.dikuasai++;
    s.baris[r.kode_baris] = o;
  });
  var pernah = false;
  CC.KANA_SKRIP.forEach(function (s) {
    var g = skrip[s].gerbang;
    CC.KANA_GERBANG.forEach(function (k) { if (g[k]) pernah = true; });
    skrip[s].lulus = CC.KANA_GERBANG.every(function (k) { return g[k] && g[k].status === 'lulus'; });
    skrip[s].gerbang_terbuka = g.G1 && g.G1.status === 'lulus' ? (g.G2 && g.G2.status === 'lulus' ? 'G3' : 'G2') : 'G1';
  });
  var ready = skrip.hiragana.lulus && skrip.katakana.lulus;
  return {
    skrip: skrip, kana_ready: ready, pernah_tes: pernah, bantu_baca_ekstra: pernah && !ready,
    lemah: Object.keys(lemahSemua).sort(function (a, b) { return lemahSemua[b] - lemahSemua[a]; }).slice(0, 12),
    ambang: CC.KANA_AMBANG
  };
};
/* Audio suku kata yang sudah lulus uji (kunci = hiragana). Katakana memakai audio yang sama. */
CC.audioKana = function () {
  var ref = CC.petaRefAudio(), out = {};
  Object.keys(ref).forEach(function (k) { if (k.indexOf('kana:') === 0) out[k.slice(5)] = CC.urlAudio(ref[k].tautan_drive); });
  return out;
};

CC.daftar('kana.status', { roles: ['siswa', 'admin'], fn: function (ctx, p) {
  var uid = CC.siswaId(ctx, p);
  if (uid !== ctx.u.id) { var u = CC.ambil('Pengguna', uid); if (!u || u.peran !== 'siswa') throw CC.tolak('Siswa tidak ditemukan.'); }
  var st = CC.statusKana(uid), ak = CC.aksesKana(uid);
  st.akses = ak.penuh ? 'penuh' : 'pratinjau';
  st.baris_terbuka = ak.baris;
  st.alasan_akses = ak.alasan;
  st.audio = CC.audioKana();
  st.wajib = CC.wajibKana(uid);
  st.kartu = CC.kartuKana();
  st.versi = CC.VERSI;
  return st;
} });

/* ---------- Simpan satu sesi (latihan atau tes gerbang): SATU panggilan di akhir sesi.
 * payload: { skrip, jenis: 'latihan'|'tes', gerbang: 1|2|3, mekanik, soal, benar, tidak_tahu, menit,
 *            huruf: { "か": [benar, salah, belum_tahu], ... } } */
CC.MEKANIK_KANA = { kartu: 'Flashcards', morph: 'Morph-Story (lama)', trace: 'Stroke-Pulse & Ghost Trace', twin: 'Spot-the-Twin', snap: 'Kana Sound-Snap', kilat: 'Latihan Kilat', tes: 'Tes gerbang' };
CC.daftar('kana.simpanSesi', { roles: ['siswa', 'admin'], tulis: true, fn: function (ctx, p) {
  var uid = ctx.u.id, skrip = String(p.skrip || '');
  if (CC.KANA_SKRIP.indexOf(skrip) < 0) throw CC.tolak('Pilih hiragana atau katakana.');
  var jenis = p.jenis === 'tes' ? 'tes' : 'latihan', ak = CC.aksesKana(uid), kini = CC.u.waktu();
  var kodeG = jenis === 'tes' ? 'G' + CC.u.num(p.gerbang) : '';
  if (jenis === 'tes') {
    if (!CC.KANA_AMBANG[kodeG]) throw CC.tolak('Gerbang tes tidak dikenal.');
    if (!ak.penuh) throw CC.tolak('Tes kana terbuka setelah akses penuh aktif. Baris あ dan か tetap bisa dilatih.');
    var stNow = CC.statusKana(uid).skrip[skrip].gerbang;
    if (kodeG === 'G2' && !(stNow.G1 && stNow.G1.status === 'lulus')) throw CC.tolak('Lulus Gerbang 1 dulu.');
    if (kodeG === 'G3' && !(stNow.G2 && stNow.G2.status === 'lulus')) throw CC.tolak('Lulus Gerbang 2 dulu.');
  }
  /* rekap per huruf → per baris (hanya huruf skrip yang dipilih) */
  var huruf = p.huruf && typeof p.huruf === 'object' ? p.huruf : {}, perBaris = {}, nHuruf = 0;
  Object.keys(huruf).slice(0, 120).forEach(function (h) {
    var b = CC.barisKana(h), v = huruf[h];
    if (!b || CC.skripHuruf(h) !== skrip || !Array.isArray(v)) return;
    var bn = Math.max(0, Math.min(50, Math.round(CC.u.num(v[0])))), sl = Math.max(0, Math.min(50, Math.round(CC.u.num(v[1])))), tt = Math.max(0, Math.min(50, Math.round(CC.u.num(v[2]))));
    if (!bn && !sl && !tt) return;
    if (!ak.penuh && ak.baris.indexOf(b) < 0) throw CC.tolak('Baris ini terbuka setelah akses penuh aktif. Latih baris あ dan か dulu.');
    var pb = perBaris[b] = perBaris[b] || { n: 0, b: 0, huruf: {} };
    pb.n += bn + sl + tt; pb.b += bn; pb.huruf[h] = [bn, sl + tt]; nHuruf++;
  });
  if (!nHuruf && jenis === 'latihan') throw CC.tolak('Belum ada jawaban untuk disimpan.');
  var hasilBaris = {};
  Object.keys(perBaris).forEach(function (b) {
    var x = perBaris[b], id = CC.idProgresKana(uid, skrip, b), lama = CC.ambil('ProgresKana', id);
    var lemah = CC.u.json(lama && lama.huruf_lemah_json, {}) || {};
    Object.keys(x.huruf).forEach(function (h) {
      var v = (lemah[h] || 0) + x.huruf[h][1] - x.huruf[h][0];
      if (v > 0) lemah[h] = Math.min(9, v); else delete lemah[h];
    });
    var skor = x.n >= 3 ? Math.round(x.b / x.n * 100) : null, terbaik = Math.max(CC.u.num(lama && lama.skor_terbaik), skor === null ? 0 : skor);
    var status = (lama && lama.status === 'kuasai') || (skor !== null && skor >= 80 && x.n >= 5) ? 'kuasai' : 'latihan';
    CC.simpanBaris('ProgresKana', id, { siswa_id: uid, skrip: skrip, kode_baris: b, skor_terbaik: terbaik, status: status, huruf_lemah_json: JSON.stringify(lemah), diperbarui_pada: kini });
    hasilBaris[b] = { skor: skor, terbaik: terbaik, status: status };
  });
  var res = { jenis: jenis, skrip: skrip, baris: hasilBaris };
  if (jenis === 'tes') {
    var soal = Math.round(CC.u.num(p.soal)), benar = Math.round(CC.u.num(p.benar)), ttT = Math.round(CC.u.num(p.tidak_tahu));
    if (!(soal >= 5 && soal <= 60) || benar < 0 || benar > soal || ttT < 0 || benar + ttT > soal) throw CC.tolak('Ringkasan tes tidak valid.');
    var skorT = Math.round(benar / soal * 100), ambang = CC.KANA_AMBANG[kodeG], idG = CC.idProgresKana(uid, skrip, kodeG), lamaG = CC.ambil('ProgresKana', idG);
    var lulus = skorT >= ambang, sudah = !!(lamaG && lamaG.status === 'lulus');
    var lemahG = {}; Object.keys(perBaris).forEach(function (b) { Object.keys(perBaris[b].huruf).forEach(function (h) { if (perBaris[b].huruf[h][1] > 0) lemahG[h] = perBaris[b].huruf[h][1]; }); });
    CC.simpanBaris('ProgresKana', idG, { siswa_id: uid, skrip: skrip, kode_baris: kodeG, skor_terbaik: Math.max(skorT, CC.u.num(lamaG && lamaG.skor_terbaik)), status: lulus || sudah ? 'lulus' : 'belum_lulus', huruf_lemah_json: JSON.stringify(lemahG), diperbarui_pada: kini });
    res.gerbang = kodeG; res.skor = skorT; res.ambang = ambang; res.lulus = lulus; res.benar = benar; res.soal = soal; res.tidak_tahu = ttT;
  }
  var st = CC.statusKana(uid);
  res.kana_ready = st.kana_ready; res.bantu_baca_ekstra = st.bantu_baca_ekstra;
  if (res.kana_ready && jenis === 'tes' && res.lulus && res.gerbang === 'G3') res.baru_ready = true;
  if (res.kana_ready) CC.tandaiCekKana(uid, 'lulus');
  res.wajib = CC.wajibKana(uid);
  return res;
} });

/* ---------- v1.6.0: cek Hiragana & Katakana di awal placement
 * Urutan: G1 hiragana → G1 katakana → G2 hiragana → G2 katakana → G3 hiragana → G3 katakana (5 soal per gerbang).
 * Lulus semua → Kana Ready, placement lanjut ke N5 seperti biasa.
 * Ada yang belum lulus → baris ProgresKana '<uid>|placement|CEK' berstatus 'wajib': alur belajar N5 terkunci
 * sampai semua gerbang lulus di Kana Studio. Gerbang yang sudah lulus di placement tetap tercatat lulus. */
CC.KANA_PL_SOAL = 5;
CC.KANA_PL_URUT = [['hiragana', 'G1'], ['katakana', 'G1'], ['hiragana', 'G2'], ['katakana', 'G2'], ['hiragana', 'G3'], ['katakana', 'G3']];
CC.PESAN_KANA_WAJIB = 'Selesaikan Kana Studio dulu: lulus Gerbang 1–3 hiragana dan katakana. Setelah Kana Ready, alur belajar N5 terbuka.';
CC.idCekKana = function (uid) { return uid + '|placement|CEK'; };
CC.tandaiCekKana = function (uid, status) {
  var id = CC.idCekKana(uid), lama = CC.ambil('ProgresKana', id);
  if (!lama || lama.status === status) return;
  CC.ubah('ProgresKana', id, { status: status, diperbarui_pada: CC.u.waktu() });
};
CC.wajibKana = function (uid) {
  var r = CC.ambil('ProgresKana', CC.idCekKana(uid));
  return !!(r && r.status === 'wajib' && !CC.statusKana(uid).kana_ready);
};
CC.infoKanaPlacement = function (uid) {
  var st = CC.statusKana(uid), g = {};
  CC.KANA_SKRIP.forEach(function (s) { g[s] = {}; CC.KANA_GERBANG.forEach(function (k) { var x = st.skrip[s].gerbang[k]; g[s][k] = x ? x.status : ''; }); });
  return { ready: st.kana_ready, gerbang: g, wajib: CC.wajibKana(uid), soal_per_gerbang: CC.KANA_PL_SOAL, urut: CC.KANA_PL_URUT, ambang: CC.KANA_AMBANG, lemah: st.lemah };
};
CC.daftar('placement.kana', { roles: ['siswa', 'admin'], tulis: true, fn: function (ctx, p) {
  var uid = ctx.u.id, kini = CC.u.waktu(), daftar = Array.isArray(p.hasil) ? p.hasil.slice(0, 6) : [];
  if (!daftar.length) throw CC.tolak('Belum ada jawaban cek kana.');
  var gNow = CC.statusKana(uid).skrip, lulusLokal = {}, ringkas = [], total = 0, benarTot = 0, ttTot = 0;
  CC.KANA_SKRIP.forEach(function (s) { lulusLokal[s] = {}; CC.KANA_GERBANG.forEach(function (k) { lulusLokal[s][k] = !!(gNow[s].gerbang[k] && gNow[s].gerbang[k].status === 'lulus'); }); });
  daftar.forEach(function (h) {
    var skrip = String(h.skrip || ''), kodeG = 'G' + CC.u.num(h.gerbang);
    if (CC.KANA_SKRIP.indexOf(skrip) < 0 || !CC.KANA_AMBANG[kodeG]) throw CC.tolak('Gerbang kana tidak dikenal.');
    var i = CC.KANA_GERBANG.indexOf(kodeG); if (i > 0 && !lulusLokal[skrip][CC.KANA_GERBANG[i - 1]]) throw CC.tolak('Urutan gerbang tidak valid.');
    var soal = Math.round(CC.u.num(h.soal)), benar = Math.round(CC.u.num(h.benar)), tt = Math.round(CC.u.num(h.tidak_tahu));
    if (!(soal >= 1 && soal <= 20) || benar < 0 || benar > soal || tt < 0 || benar + tt > soal) throw CC.tolak('Ringkasan cek kana tidak valid.');
    /* gerbang dihentikan lebih awal bila sudah pasti tidak lulus: nilai dihitung dari jumlah soal penuh */
    var penuh = Math.max(soal, CC.KANA_PL_SOAL), skor = Math.round(benar / penuh * 100), ambang = CC.KANA_AMBANG[kodeG], lulus = skor >= ambang;
    var lemah = {}; var hf = h.huruf && typeof h.huruf === 'object' ? h.huruf : {};
    Object.keys(hf).slice(0, 40).forEach(function (x) { var v = hf[x]; if (CC.skripHuruf(x) === skrip && Array.isArray(v) && (CC.u.num(v[1]) + CC.u.num(v[2])) > 0) lemah[x] = Math.min(9, CC.u.num(v[1]) + CC.u.num(v[2])); });
    var idG = CC.idProgresKana(uid, skrip, kodeG), lama = CC.ambil('ProgresKana', idG), sudah = !!(lama && lama.status === 'lulus');
    CC.simpanBaris('ProgresKana', idG, { siswa_id: uid, skrip: skrip, kode_baris: kodeG, skor_terbaik: Math.max(skor, CC.u.num(lama && lama.skor_terbaik)), status: lulus || sudah ? 'lulus' : 'belum_lulus', huruf_lemah_json: JSON.stringify(lemah), diperbarui_pada: kini });
    if (lulus || sudah) lulusLokal[skrip][kodeG] = true;
    /* huruf yang salah/belum tahu → daftar huruf lemah per baris (dipakai Kana Studio untuk latihan berbobot) */
    Object.keys(lemah).forEach(function (x) {
      var b = CC.barisKana(x); if (!b) return;
      var idB = CC.idProgresKana(uid, skrip, b), lb = CC.ambil('ProgresKana', idB), lm = CC.u.json(lb && lb.huruf_lemah_json, {}) || {};
      lm[x] = Math.min(9, (lm[x] || 0) + lemah[x]);
      CC.simpanBaris('ProgresKana', idB, { siswa_id: uid, skrip: skrip, kode_baris: b, skor_terbaik: CC.u.num(lb && lb.skor_terbaik), status: (lb && lb.status) || 'latihan', huruf_lemah_json: JSON.stringify(lm), diperbarui_pada: kini });
    });
    total += penuh; benarTot += benar; ttTot += tt;
    ringkas.push({ skrip: skrip, gerbang: kodeG, skor: skor, ambang: ambang, lulus: lulus || sudah });
  });
  var st = CC.statusKana(uid), idC = CC.idCekKana(uid), nilai = total ? Math.round(benarTot / total * 100) : 0;
  CC.simpanBaris('ProgresKana', idC, { siswa_id: uid, skrip: 'placement', kode_baris: 'CEK', skor_terbaik: nilai, status: st.kana_ready ? 'lulus' : 'wajib', huruf_lemah_json: '{}', diperbarui_pada: kini });
  var res = { lulus: st.kana_ready, kana_ready: st.kana_ready, wajib: !st.kana_ready, gerbang: ringkas, nilai: nilai, lemah: st.lemah.slice(0, 8) };
  if (st.kana_ready) return res;
  /* belum lulus: placement selesai di sini dengan level N5 dari bab pertama (tanpa blok soal N5) */
  var jLama = CC.jalurSiswa(uid), riw = CC.riwayatPlacement(jLama);
  riw.push({ t: kini, l: 'N5', n: nilai, tt: ttTot, s: total - benarTot - ttTot, q: total, kana: 1, ids: [] });
  var j = CC.perbaruiJalur(uid, { level_awal: 'N5', lewat: [], tgl_placement: CC.u.hari(), level_kompetensi: JSON.stringify({ hiragana: 'N5', katakana: 'N5' }), riwayat_placement: JSON.stringify(riw.slice(-5)) });
  ['hiragana', 'katakana'].forEach(function (k) {
    var r = ringkas.filter(function (x) { return x.skrip === k; }), sk = r.length ? Math.round(r.reduce(function (a, b) { return a + b.skor; }, 0) / r.length) : 0;
    CC.simpanBaris('ProfilKemampuan', uid + '|' + k, { id_siswa: uid, kompetensi: k, skor: sk, jumlah_data: CC.KANA_PL_SOAL * Math.max(1, r.length), tingkat: 1, beruntun_benar: 0, beruntun_salah: 0, tgl_update: kini });
  });
  if (uid !== 'darurat' && CC.ambil('Pengguna', uid)) CC.ubah('Pengguna', uid, { tgl_placement_terakhir: kini });
  CC.tambah('Ujian', { id: CC.id('UJN'), id_siswa: uid, jenis: 'placement', target: j.target_ujian, tgl_mulai: kini, tgl_selesai: kini, nilai: nilai, mode: 'mandiri', jumlah_soal: total, benar: benarTot, hasil_bagian: JSON.stringify({ kana: ringkas }), level_hasil: 'Kana', durasi_detik: '', tidak_tahu: ttTot });
  var stJ = CC.statusJalur(uid, j);
  res.level_awal = 'N5'; res.bab_awal = stJ.sekarang ? CC.petaBab()[stJ.sekarang].judul_bab : '';
  res.ulang = CC.infoUlangPlacement(uid === 'darurat' ? CC.uDarurat() : CC.ambil('Pengguna', uid));
  return res;
} });

/* ---------- Suara suku kata (Gemini TTS batch yang sudah ada, uji per "bab" KANA) */
CC.babKana = function () { return { id: CC.KANA_BAB, level: 'N5', nomor_bab: 0, judul_bab: 'Kana Studio · suara suku kata (hiragana & katakana)' }; };
CC.daftarSukuKata = function () {
  var out = [];
  CC.KANA_URUT_BARIS.forEach(function (b) { var isi = CC.KANA_BARIS[b]; (b === 'yoon' ? isi.split(' ') : isi.split('')).forEach(function (h) { out.push(h); }); });
  return out;
};
CC.targetKanaTTS = function (dorong, ref, s1) {
  CC.daftarSukuKata().forEach(function (h) {
    var kunci = 'kana:' + h;
    dorong({ kunci: kunci, jenis: 'kana', judul: h + ' (' + CC.romajiKana(h) + ')', transkrip: h, segmen: [{ teks: h, suara: s1 }] }, ref[kunci] || null);
  });
};

/* =====================================================================
 * v1.7.0 — Flashcards (pengganti Morph-Story). Isi bawaan kartu ada di
 * frontend/data/kana_assets.json (kata kunci, cerita, 6 contoh kata,
 * huruf mirip, goresan). Admin dapat mengganti per huruf: kata kunci,
 * cerita, contoh kata, gambar depan (kartu utuh / ilustrasi) dan gambar
 * belakang (opsional). Disimpan di tab KanaKartu; siswa menerimanya lewat
 * kana.status → kartu (tanpa panggilan tambahan).
 * ===================================================================== */
CC.KARTU_MAKS_CONTOH = 6;
CC.PESAN_TAB_KARTU = 'Tab KanaKartu belum ada. Jalankan setupAppEnvironment sekali dari editor Apps Script, lalu coba lagi.';
CC.hurufKartuSah = function (ch) { ch = String(ch || ''); return ch.length >= 1 && ch.length <= 2 && !!CC.barisKana(ch); };
/* Gambar kartu: ID/tautan Google Drive, tautan https, berkas bawaan img/…, atau ID berkas mode demo */
CC.urlGambarKartu = function (g) {
  g = String(g || '').trim(); if (!g) return '';
  if (/^DEMO-[\w-]+$/.test(g)) return CC.env.urlBerkas ? CC.env.urlBerkas(g) || '' : '';
  var o = CC.gambarSoal(g); return o ? o.src : '';
};
/* contoh: array [[kata, arti]] atau teks per baris "kata = arti" (juga "kata | arti", "kata : arti") */
CC.contohKartu = function (v) {
  var arr = Array.isArray(v) ? v : String(v || '').split(/\r?\n/).map(function (b) {
    var m = String(b).match(/^\s*(.+?)\s*(?:=|\||:|—|–)\s*(.+?)\s*$/); return m ? [m[1], m[2]] : (String(b).trim() ? [String(b).trim(), ''] : null);
  });
  return arr.filter(function (x) { return x && String(x[0] || '').trim(); }).slice(0, CC.KARTU_MAKS_CONTOH)
    .map(function (x) { return [CC.u.teks(x[0], 24), CC.u.teks(x[1], 48)]; });
};
CC.barisKartu = function () { try { return CC.semua('KanaKartu'); } catch (e) { return null; } };
/* Peta ringkas untuk siswa: hanya isian yang diubah admin */
CC.kartuKana = function () {
  var out = {};
  (CC.barisKartu() || []).forEach(function (r) {
    if (!r.id) return;
    var o = {}, c = CC.u.json(r.contoh, null), gd = CC.urlGambarKartu(r.gambar_depan), gb = CC.urlGambarKartu(r.gambar_belakang);
    if (r.kata_kunci) o.kk = String(r.kata_kunci);
    if (r.cerita) o.cr = String(r.cerita);
    if (Array.isArray(c) && c.length) o.contoh = c;
    if (gd) o.gd = gd;
    if (gb) o.gb = gb;
    if (Object.keys(o).length) out[r.id] = o;
  });
  return out;
};
CC.daftar('admin.kana.kartu', { roles: ['admin'], fn: function () {
  var rows = CC.barisKartu(); if (!rows) throw CC.tolak(CC.PESAN_TAB_KARTU);
  return { kartu: rows.filter(function (r) { return r.id; }).map(function (r) {
    return { huruf: r.id, kata_kunci: r.kata_kunci || '', cerita: r.cerita || '', contoh: CC.u.json(r.contoh, []) || [], gambar_depan: r.gambar_depan || '', gambar_belakang: r.gambar_belakang || '',
      url_depan: CC.urlGambarKartu(r.gambar_depan), url_belakang: CC.urlGambarKartu(r.gambar_belakang), diperbarui_pada: r.diperbarui_pada || '' };
  }) };
} });
CC.daftar('admin.kana.kartu.simpan', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var ch = String(p.huruf || '').trim();
  if (!CC.hurufKartuSah(ch)) throw CC.tolak('Huruf kana tidak dikenal.');
  if (!CC.barisKartu()) throw CC.tolak(CC.PESAN_TAB_KARTU);
  var kk = CC.u.teks(p.kata_kunci, 40), cr = CC.u.teks(p.cerita, 240), contoh = CC.contohKartu(p.contoh);
  var gd = CC.u.teks(p.gambar_depan, 600), gb = CC.u.teks(p.gambar_belakang, 600), lama = CC.ambil('KanaKartu', ch);
  if (gd && !CC.urlGambarKartu(gd)) throw CC.tolak('Gambar depan harus tautan https, tautan/ID Google Drive, atau hasil tombol Unggah.', { gambar_depan: 'tidak valid' });
  if (gb && !CC.urlGambarKartu(gb)) throw CC.tolak('Gambar belakang harus tautan https, tautan/ID Google Drive, atau hasil tombol Unggah.', { gambar_belakang: 'tidak valid' });
  if (!kk && !cr && !contoh.length && !gd && !gb) {
    if (lama) CC.hapusBaris('KanaKartu', ch);
    CC.catat(ctx.u.id, 'kana.kartu.bawaan', ch, {});
    return { huruf: ch, bawaan: true, pesan: 'Kartu ' + ch + ' kembali memakai isi bawaan.' };
  }
  CC.simpanBaris('KanaKartu', ch, { skrip: CC.skripHuruf(ch), kata_kunci: kk, cerita: cr, contoh: contoh.length ? JSON.stringify(contoh) : '', gambar_depan: gd, gambar_belakang: gb, diperbarui_oleh: ctx.u.id, diperbarui_pada: CC.u.waktu() });
  CC.catat(ctx.u.id, 'kana.kartu', ch, { gambar_depan: !!gd, gambar_belakang: !!gb, contoh: contoh.length });
  return { huruf: ch, pesan: 'Kartu ' + ch + ' tersimpan. Siswa melihatnya di Flashcards.' };
} });

/* =====================================================================
 * Logika_Landing — v1.8.0: halaman promosi publik, Studio Landing (admin),
 * dan testimoni siswa.
 *
 * - Isi bawaan landing ada di frontend (js/hal-landing.js). Server hanya
 *   menyimpan bagian yang diubah admin di tab KontenLanding (id = nama bagian,
 *   isi = JSON). Bagian yang dikosongkan kembali ke isi bawaan.
 * - landing.data bersifat publik dan di-cache (L2); isinya hanya data yang
 *   boleh dilihat siapa saja: konten, testimoni berstatus "tampil", angka
 *   isi aplikasi yang dihitung dari database, harga lifetime, kontak CS.
 * - Testimoni: siswa mengirim sendiri (wajib izin tampil, status "menunggu"),
 *   atau admin menambahkan testimoni yang izinnya sudah didapat. Hanya yang
 *   disetujui admin (status "tampil") yang muncul di halaman publik.
 * ===================================================================== */
var CC = (typeof CC !== 'undefined' && CC) ? CC : {}; CC.A = CC.A || {}; CC.daftar = CC.daftar || function (n, d) { CC.A[n] = d; };
CC.LANDING_BAGIAN = ['tampil', 'promo', 'hero', 'masalah', 'fitur', 'layar', 'langkah', 'statistik', 'harga', 'testimoni', 'faq', 'cta', 'kontak', 'seo'];
CC.LANDING_MAKS_JSON = 40000;
CC.TESTI_STATUS = ['menunggu', 'tampil', 'sembunyi'];
CC.PESAN_TAB_LANDING = 'Tab KontenLanding/Testimoni belum ada. Jalankan setupAppEnvironment sekali dari editor Apps Script, lalu coba lagi.';

/* Bersihkan isi bagian: hanya teks/angka/boolean, kedalaman & panjang dibatasi. HTML di-escape saat ditampilkan. */
CC.bersihLanding = function (v, d) {
  d = d || 0;
  if (v === null || v === undefined) return '';
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  if (typeof v === 'string') return v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').slice(0, 1200);
  if (d >= 4) return '';
  if (Array.isArray(v)) return v.slice(0, 24).map(function (x) { return CC.bersihLanding(x, d + 1); });
  if (typeof v === 'object') {
    var o = {};
    Object.keys(v).slice(0, 40).forEach(function (k) { if (/^[a-z_][a-z0-9_]{0,30}$/i.test(k)) o[k] = CC.bersihLanding(v[k], d + 1); });
    return o;
  }
  return '';
};
/* Kolom gambar/foto: ubah ID/tautan Drive menjadi tautan tampil (sama dengan gambar kartu kana) */
CC.urlLanding = function (g) { return CC.urlGambarKartu ? CC.urlGambarKartu(g) : (CC.gambarSoal(g) || {}).src || ''; };
CC.gambarLanding = function (v, d) {
  d = d || 0;
  if (d > 4 || !v || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.map(function (x) { return CC.gambarLanding(x, d + 1); });
  var o = {};
  Object.keys(v).forEach(function (k) { o[k] = /^(gambar|foto)$/.test(k) && typeof v[k] === 'string' ? CC.urlLanding(v[k]) : CC.gambarLanding(v[k], d + 1); });
  return o;
};
CC.cekGambarLanding = function (v, d, jalur) {
  d = d || 0;
  if (d > 4 || !v || typeof v !== 'object') return;
  Object.keys(v).forEach(function (k) {
    if (/^(gambar|foto)$/.test(k) && typeof v[k] === 'string' && v[k].trim() && !CC.urlLanding(v[k])) throw CC.tolak('Gambar harus tautan https, tautan/ID Google Drive, atau hasil tombol Unggah.', { gambar: (jalur || '') + k });
    else CC.cekGambarLanding(v[k], d + 1, (jalur || '') + k + '.');
  });
};
CC.barisLanding = function (t) { try { return CC.semua(t); } catch (e) { return null; } };

/* Angka isi aplikasi untuk bagian statistik — selalu dihitung dari database, bukan diketik */
CC.statistikLanding = function () {
  var hitung = function (t, fn) { var r = CC.barisLanding(t); return r ? (fn ? r.filter(fn) : r).length : 0; };
  return {
    bab: hitung('Kurikulum', function (b) { return CC.LEVEL.indexOf(b.level) >= 0; }),
    kosakata: hitung('Kosakata'),
    kanji: hitung('Kanji'),
    pola: hitung('PolaBunpou'),
    soal: hitung('BankSoal', function (q) { return q.status === 'terbit'; }),
    kana: 208,
    siswa: hitung('Pengguna', function (u) { return u.peran === 'siswa' && u.status === 'aktif'; })
  };
};
CC.testiPublik = function (r) {
  return { id: r.id, nama: r.nama || '', peran: r.peran || '', kota: r.kota || '', rating: Math.max(1, Math.min(5, CC.u.num(r.rating, 5))), isi: r.isi || '',
    foto: CC.urlLanding(r.foto), contoh: r.sumber === 'contoh' };
};
CC.urutTesti = function (a, b) { return (CC.u.num(a.urutan, 999) - CC.u.num(b.urutan, 999)) || String(b.dibuat_pada || '').localeCompare(String(a.dibuat_pada || '')); };

CC.daftar('landing.data', { publik: true, fn: function () {
  var konten = {};
  (CC.barisLanding('KontenLanding') || []).forEach(function (r) {
    if (CC.LANDING_BAGIAN.indexOf(r.id) < 0) return;
    var v = CC.u.json(r.isi, null); if (v && typeof v === 'object') konten[r.id] = CC.gambarLanding(v);
  });
  var testi = (CC.barisLanding('Testimoni') || []).filter(function (r) { return r.status === 'tampil' && String(r.izin) === '1' && r.isi; }).sort(CC.urutTesti).slice(0, 24).map(CC.testiPublik);
  return { konten: konten, testimoni: testi, statistik: CC.statistikLanding(), harga: CC.hargaLifetime(), lembaga: CC.set('NAMA_LEMBAGA') || 'Nalar Language Academy',
    cs: { aktif: String(CC.set('CS_AKTIF')) !== '0', wa: CC.set('CS_WA') || '' }, pendaftaran: CC.pendaftaranTerbuka() ? 'terbuka' : 'undangan', versi: CC.VERSI };
} });

/* ---------- Studio Landing (admin) */
CC.daftar('admin.landing.data', { roles: ['admin'], fn: function () {
  var rows = CC.barisLanding('KontenLanding'), testi = CC.barisLanding('Testimoni');
  if (!rows || !testi) throw CC.tolak(CC.PESAN_TAB_LANDING);
  var konten = {}, url = {}, waktu = {};
  rows.forEach(function (r) {
    if (CC.LANDING_BAGIAN.indexOf(r.id) < 0) return;
    var v = CC.u.json(r.isi, null); if (!v) return;
    konten[r.id] = v; url[r.id] = CC.gambarLanding(v); waktu[r.id] = r.diperbarui_pada || '';
  });
  return { konten: konten, konten_url: url, diperbarui: waktu, statistik: CC.statistikLanding(), harga: CC.hargaLifetime(), cs: { aktif: String(CC.set('CS_AKTIF')) !== '0', wa: CC.set('CS_WA') || '' },
    pendaftaran: CC.pendaftaranTerbuka() ? 'terbuka' : 'undangan', lembaga: CC.set('NAMA_LEMBAGA') || 'Nalar Language Academy',
    testimoni: testi.slice().sort(CC.urutTesti).map(function (r) { var o = CC.testiPublik(r); o.status = r.status; o.sumber = r.sumber; o.foto_asli = r.foto || ''; o.urutan = r.urutan; o.dibuat_pada = r.dibuat_pada; o.izin = String(r.izin) === '1'; return o; }) };
} });
CC.daftar('admin.landing.simpan', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  var bagian = String(p.bagian || '');
  if (CC.LANDING_BAGIAN.indexOf(bagian) < 0) throw CC.tolak('Bagian landing tidak dikenal.');
  if (!CC.barisLanding('KontenLanding')) throw CC.tolak(CC.PESAN_TAB_LANDING);
  if (p.isi === null || p.isi === undefined || p.isi === '') {
    if (CC.ambil('KontenLanding', bagian)) CC.hapusBaris('KontenLanding', bagian);
    CC.catat(ctx.u.id, 'landing.bawaan', bagian, {});
    return { bagian: bagian, bawaan: true, pesan: 'Bagian ini kembali memakai isi bawaan.' };
  }
  if (typeof p.isi !== 'object' || Array.isArray(p.isi)) throw CC.tolak('Isi bagian tidak valid.');
  var isi = CC.bersihLanding(p.isi), json = JSON.stringify(isi);
  if (json.length > CC.LANDING_MAKS_JSON) throw CC.tolak('Isi bagian terlalu panjang. Kurangi teks atau jumlah butir.');
  CC.cekGambarLanding(isi);
  CC.simpanBaris('KontenLanding', bagian, { isi: json, diperbarui_oleh: ctx.u.id, diperbarui_pada: CC.u.waktu() });
  CC.catat(ctx.u.id, 'landing.simpan', bagian, { ukuran: json.length });
  return { bagian: bagian, pesan: 'Bagian tersimpan. Halaman promosi langsung memakai isi baru.' };
} });
CC.daftar('admin.testimoni.simpan', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  if (!CC.barisLanding('Testimoni')) throw CC.tolak(CC.PESAN_TAB_LANDING);
  if (Array.isArray(p.urutan_ids)) {                                         /* atur ulang urutan dalam 1 panggilan */
    var ids = p.urutan_ids.slice(0, 60).map(String), ada = 0;
    ids.forEach(function (x, j) { if (CC.ambil('Testimoni', x)) { CC.simpanBaris('Testimoni', x, { urutan: j + 1 }); ada++; } });
    if (!ada) throw CC.tolak('Testimoni tidak ditemukan.');
    CC.catat(ctx.u.id, 'testimoni.urutan', '', { jumlah: ada });
    return { pesan: 'Urutan disimpan.' };
  }
  var id = String(p.id || ''), lama = id ? CC.ambil('Testimoni', id) : null;
  if (id && !lama) throw CC.tolak('Testimoni tidak ditemukan.');
  if (p.hanya_status || p.hanya_urutan) {                                   /* setujui / sembunyikan / ubah urutan */
    if (!lama) throw CC.tolak('Testimoni tidak ditemukan.');
    var ubah = {};
    if (p.hanya_status) {
      if (CC.TESTI_STATUS.indexOf(p.status) < 0) throw CC.tolak('Status tidak dikenal.');
      if (p.status === 'tampil' && String(lama.izin) !== '1') throw CC.tolak('Testimoni ini belum punya izin tampil.');
      ubah.status = p.status; ubah.disetujui_oleh = ctx.u.id; ubah.disetujui_pada = CC.u.waktu();
    }
    if (p.hanya_urutan) ubah.urutan = CC.u.num(p.urutan, 999);
    CC.simpanBaris('Testimoni', id, ubah);
    CC.catat(ctx.u.id, 'testimoni.status', id, ubah);
    return { id: id, pesan: p.hanya_status ? (p.status === 'tampil' ? 'Testimoni tampil di halaman promosi.' : p.status === 'sembunyi' ? 'Testimoni disembunyikan.' : 'Status diperbarui.') : 'Urutan disimpan.' };
  }
  var nama = CC.u.teks(p.nama, 60), isi = CC.u.teks(p.isi, 600), f = {};
  if (nama.length < 2) f.nama = 'Nama wajib diisi';
  if (isi.length < 10) f.isi = 'Isi testimoni minimal 10 karakter';
  if (!lama && !p.izin) f.izin = 'Centang bila orang ini sudah mengizinkan testimoninya ditampilkan';
  if (p.foto && !CC.urlLanding(p.foto)) f.foto = 'Foto harus tautan https, tautan/ID Google Drive, atau hasil tombol Unggah';
  if (Object.keys(f).length) throw CC.tolak('Periksa kembali isian testimoni.', f);
  var status = CC.TESTI_STATUS.indexOf(p.status) >= 0 ? p.status : (lama ? lama.status : 'tampil');
  var o = { nama: nama, peran: CC.u.teks(p.peran, 80), kota: CC.u.teks(p.kota, 40), rating: Math.max(1, Math.min(5, CC.u.num(p.rating, 5))), isi: isi, foto: CC.u.teks(p.foto, 600), status: status };
  if (lama) { CC.simpanBaris('Testimoni', id, o); CC.catat(ctx.u.id, 'testimoni.ubah', id, {}); return { id: id, pesan: 'Testimoni diperbarui.' }; }
  id = CC.id('TM');
  o.id = id; o.sumber = 'admin'; o.id_siswa = ''; o.izin = '1'; o.urutan = 999; o.dibuat_pada = CC.u.waktu(); o.disetujui_oleh = ctx.u.id; o.disetujui_pada = CC.u.waktu();
  CC.tambah('Testimoni', o);
  CC.catat(ctx.u.id, 'testimoni.tambah', id, {});
  return { id: id, pesan: 'Testimoni ditambahkan' + (status === 'tampil' ? ' dan tampil di halaman promosi.' : '.') };
} });
CC.daftar('admin.testimoni.hapus', { roles: ['admin'], tulis: true, fn: function (ctx, p) {
  if (!CC.barisLanding('Testimoni')) throw CC.tolak(CC.PESAN_TAB_LANDING);
  var id = String(p.id || '');
  if (!CC.ambil('Testimoni', id)) throw CC.tolak('Testimoni tidak ditemukan.');
  CC.hapusBaris('Testimoni', id);
  CC.catat(ctx.u.id, 'testimoni.hapus', id, {});
  return { id: id, pesan: 'Testimoni dihapus.' };
} });

/* ---------- Testimoni dari siswa (satu per akun; diubah → menunggu persetujuan lagi) */
CC.idTestiSiswa = function (uid) { return 'TS-' + uid; };
CC.daftar('testimoni.saya', { roles: ['siswa'], fn: function (ctx) {
  var rows = CC.barisLanding('Testimoni'); if (!rows) return { testimoni: null, siap: false };
  var r = CC.ambil('Testimoni', CC.idTestiSiswa(ctx.u.id));
  return { siap: true, testimoni: r ? { rating: CC.u.num(r.rating, 5), isi: r.isi, kota: r.kota, tampil_nama: r.nama && r.nama.indexOf(' ') < 0 && ctx.u.nama.indexOf(' ') > 0 ? 'depan' : 'lengkap', status: r.status, nama: r.nama, dibuat_pada: r.dibuat_pada } : null };
} });
CC.daftar('testimoni.kirim', { roles: ['siswa'], tulis: true, fn: function (ctx, p) {
  if (!CC.barisLanding('Testimoni')) throw CC.tolak('Fitur testimoni belum disiapkan admin. Coba lagi nanti.');
  var isi = CC.u.teks(p.isi, 400), rating = CC.u.num(p.rating, 0), f = {};
  if (isi.length < 20) f.isi = 'Ceritakan minimal 20 karakter';
  if (rating < 1 || rating > 5) f.rating = 'Pilih 1–5 bintang';
  if (!p.izin) f.izin = 'Centang izin agar testimoni boleh ditampilkan';
  if (Object.keys(f).length) throw CC.tolak('Periksa kembali isian testimoni.', f);
  var nm = String(ctx.u.nama || 'Siswa Nalar').trim(), nama = p.tampil_nama === 'depan' ? nm.split(/\s+/)[0] : nm;
  var j = CC.ambil('JalurBelajar', ctx.u.id), level = j ? (j.level_saat_ini || j.level_awal || '') : '';
  var id = CC.idTestiSiswa(ctx.u.id), lama = CC.ambil('Testimoni', id);
  var o = { nama: CC.u.teks(nama, 60), peran: 'Siswa Nalar' + (level ? ' · ' + level : ''), kota: CC.u.teks(p.kota, 40), rating: rating, isi: isi, status: 'menunggu', izin: '1', sumber: 'siswa', id_siswa: ctx.u.id, disetujui_oleh: '', disetujui_pada: '' };
  if (lama) CC.simpanBaris('Testimoni', id, o);
  else { o.id = id; o.foto = ''; o.urutan = 999; o.dibuat_pada = CC.u.waktu(); CC.tambah('Testimoni', o); }
  CC.catat(ctx.u.id, 'testimoni.kirim', id, { rating: rating });
  return { pesan: 'Terima kasih! Testimonimu akan tampil setelah disetujui admin.', status: 'menunggu' };
} });
CC.jumlahTestiMenunggu = function () { var r = CC.barisLanding('Testimoni'); return r ? r.filter(function (x) { return x.status === 'menunggu'; }).length : 0; };
