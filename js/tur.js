/* =====================================================================
 * tur.js — Tur pengenalan untuk pengguna baru (v1.9.7)
 * Spotlight tour: layar digelapkan, satu bagian disorot, kotak penjelasan menunjuk ke bagian itu.
 * Alur siswa baru: pilih tujuan (Tur.tandai) → placement test → halaman hasil → Kana Studio atau Dashboard.
 * Tur tampil sekali per akun, saat Dashboard pertama kali dibuka.
 * Bisa diulang dari Profil → "Lihat tur lagi". Status disimpan di perangkat (localStorage per akun).
 * Langkah yang bagiannya tidak ada di layar dilewati otomatis, jadi isinya cocok untuk HP dan laptop.
 * ===================================================================== */
var Tur = {
  jalan: null,
  kunci: function () { return 'nalar_tur_' + ((window.Sesi && Sesi.uid) || 'tamu'); },
  baca: function () { try { return localStorage.getItem(this.kunci()) || ''; } catch (e) { return ''; } },
  simpan: function (v) { try { localStorage.setItem(this.kunci(), v); } catch (e) { } },
  /* siswa baru selesai memilih tujuan → tur menunggu Dashboard dibuka */
  tandai: function () { this.simpan('tunggu'); },
  menunggu: function () { return this.baca() === 'tunggu'; },
  ulangi: function () { this.simpan('tunggu'); if (location.hash === '#/beranda') this.cek(); else location.hash = '#/beranda'; },
  cek: function () {
    var self = this;
    if (this.jalan || this.baca() !== 'tunggu') return;
    setTimeout(function () { if (!self.jalan && self.baca() === 'tunggu' && location.hash.indexOf('#/beranda') === 0 && !document.querySelector('.modal,.laci,.lembar')) self.mulai(); }, 450);
  },

  tampak: function (el) { if (!el) return false; var r = el.getBoundingClientRect(), g = getComputedStyle(el); return r.width > 4 && r.height > 4 && g.visibility !== 'hidden' && g.display !== 'none'; },
  cari: function (pilih) { var d = document.querySelectorAll(pilih); for (var i = 0; i < d.length; i++) if (this.tampak(d[i])) return d[i]; return null; },
  menu: function (id) { return '.nav-bawah a[data-m="' + id + '"], .menu-i[data-m="' + id + '"]'; },

  langkah: function () {
    var self = this, me = Sesi.me || {}, nama = String(me.nama || '').split(' ')[0], kunci = Sesi.terkunci(), siswa = (Sesi.boot && Sesi.boot.siswa) || {}, hp = !!this.cari('.nav-bawah');
    var nanti = kunci ? ' Terbuka setelah akses aktif.' : '', d = [];
    d.push({ judul: 'Selamat datang' + (nama ? ', ' + nama : '') + '!', isi: 'Kenalan sebentar dengan aplikasinya. Kurang dari 1 menit.', maskot: true, lanjut: 'Mulai tur' });
    if (!siswa.placement) d.push({ di: '[data-tur="placement"]', judul: 'Mulai dari placement test', isi: 'Tes ini mencari level awalmu, jadi materi dan soalnya sesuai kemampuanmu.' });
    d.push({ di: '[data-tur="kana"]', judul: 'Kana Studio', isi: 'Belajar hiragana dan katakana lewat kartu, menulis, dan bunyi. Centang baris yang sudah kamu kuasai, lalu latih sisanya.' });
    if (this.cari('[data-tur="baca"]')) d.push({ di: '[data-tur="baca"]', judul: 'Latihan Baca', isi: 'Hiragana dan katakanamu sudah lulus. Sekarang lancarkan membaca, dari 1 kalimat sampai 1 paragraf. Aturan bacanya ada di sebelahnya.' });
    d.push({ di: this.menu('jalur'), judul: 'Jalur Belajar', isi: 'Bab disusun berurutan sesuai levelmu, dari materi, latihan, sampai evaluasi.' + nanti });
    d.push({ di: this.menu('latihan'), judul: 'Latihan', isi: 'Latihan per bagian, ulangi soal yang pernah salah, dan coba simulasi ujian.' + nanti });
    d.push({ di: this.menu('sensei'), judul: 'AI Sensei', isi: 'Tanya tata bahasa, kosakata, atau minta kalimatmu dikoreksi.' + nanti });
    d.push(hp ? { di: '#tb-lainnya', judul: 'Menu lainnya', isi: (kunci ? 'Aktivasi untuk membuka semua bab, ' : 'Laporan, ') + 'Profil, dan Pasang aplikasi ada di sini.' }
      : kunci ? { di: this.menu('akses'), judul: 'Aktivasi', isi: 'Masukkan kode di sini untuk membuka semua bab dan fitur.' }
        : { di: this.menu('laporan'), judul: 'Laporan', isi: 'Lihat perkembangan dan bagian yang masih perlu dilatih.' });
    d.push({ di: '#cs-apung', judul: 'Ada kendala?', isi: 'Hubungi CS lewat WhatsApp dari tombol ini.' });
    var kn = HST.beranda && HST.beranda.kana, tuju = !siswa.placement ? ['#/placement', 'Mulai placement test'] : kn && kn.wajib ? ['#/kana', 'Buka Kana Studio'] : null;
    d.push({ judul: 'Siap belajar!', isi: (tuju ? 'Langkah pertamamu sudah menunggu.' : 'Pilih materi di Dashboard dan mulai kapan saja.') + ' Tur ini bisa dilihat lagi dari menu Profil.', maskot: true, lanjut: tuju ? tuju[1] : 'Mulai belajar', ke: tuju && tuju[0] });
    return d.filter(function (x) { return !x.di || self.cari(x.di); });
  },

  mulai: function () {
    var self = this, d = this.langkah(), i = 0, fokusLama = document.activeElement, akar = document.createElement('div'), bingkai = 0;
    akar.className = 'tur'; akar.innerHTML = '<div class="tur-lubang" aria-hidden="true"></div><div class="tur-kotak" role="dialog" aria-modal="true" aria-labelledby="tur-judul" aria-describedby="tur-isi"></div>';
    document.body.appendChild(akar);
    var lubang = akar.querySelector('.tur-lubang'), kotak = akar.querySelector('.tur-kotak');
    function sasaran() { return d[i].di ? self.cari(d[i].di) : null; }
    function letak() {
      var el = sasaran(), L = innerWidth, T = innerHeight, kw = kotak.offsetWidth, kh = kotak.offsetHeight, jarak = 14, tepi = 12;
      var jepit = function (v, maks) { return Math.max(tepi, Math.min(v, Math.max(tepi, maks))); };
      if (!el) {
        lubang.style.cssText = 'left:' + L / 2 + 'px;top:' + T / 2 + 'px;width:0;height:0'; kotak.className = 'tur-kotak tengah';
        kotak.style.left = jepit((L - kw) / 2, L - kw - tepi) + 'px'; kotak.style.top = jepit((T - kh) / 2, T - kh - tepi) + 'px'; return;
      }
      var r = el.getBoundingClientRect(), p = 6, x = Math.max(4, r.left - p), y = Math.max(4, r.top - p), w = Math.min(L - 4, r.right + p) - x, h = Math.min(T - 4, r.bottom + p) - y;
      lubang.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;border-radius:' + Math.min(26, parseFloat(getComputedStyle(el).borderTopLeftRadius) + p || 18) + 'px';
      var arah = y + h + jarak + kh <= T - tepi ? 'bawah' : y - jarak - kh >= tepi ? 'atas' : x + w + jarak + kw <= L - tepi ? 'kanan' : x - jarak - kw >= tepi ? 'kiri' : 'tumpang';
      if (r.width < 340 && x + w + jarak + kw <= L - tepi && r.left < L * .3 && L > 900) arah = 'kanan';   /* menu samping di laptop */
      var kx, ky;
      if (arah === 'kanan' || arah === 'kiri') { kx = arah === 'kanan' ? x + w + jarak : x - jarak - kw; ky = jepit(y + h / 2 - kh / 2, T - kh - tepi); }
      else { kx = jepit(x + w / 2 - kw / 2, L - kw - tepi); ky = arah === 'bawah' ? y + h + jarak : arah === 'atas' ? y - jarak - kh : jepit(T - kh - tepi, T - kh - tepi); }
      /* bagian yang disorot lebih tinggi dari ruang yang ada: sorot bagian atasnya saja supaya tidak tertutup kotak */
      if (arah === 'tumpang' && ky - jarak - y > 80) { h = ky - jarak - y; lubang.style.height = h + 'px'; }
      kotak.className = 'tur-kotak ' + arah; kotak.style.left = kx + 'px'; kotak.style.top = ky + 'px';
      kotak.style.setProperty('--px', Math.max(22, Math.min(kw - 22, x + w / 2 - kx)) + 'px'); kotak.style.setProperty('--py', Math.max(22, Math.min(kh - 22, y + h / 2 - ky)) + 'px');
    }
    function nantiLetak() { cancelAnimationFrame(bingkai); bingkai = requestAnimationFrame(letak); }
    function tampil() {
      var s = d[i], akhir = i === d.length - 1;
      kotak.innerHTML = (s.maskot ? '<img class="tur-maskot" src="./img/maskot.png" alt="" width="84" height="84">' : '') + '<h3 id="tur-judul">' + esc(s.judul) + '</h3><p id="tur-isi">' + esc(s.isi) + '</p>' +
        '<div class="tur-titik" aria-hidden="true">' + d.map(function (_, j) { return '<i class="' + (j === i ? 'aktif' : '') + '"></i>'; }).join('') + '</div><span class="tur-suara">Langkah ' + (i + 1) + ' dari ' + d.length + '</span>' +
        '<div class="tur-kaki">' + (akhir ? '<button type="button" class="tombol kecil hantu" data-tur-aksi="selesai">Nanti saja</button>' : '<button type="button" class="tombol kecil hantu" data-tur-aksi="lewati">Lewati</button>') + '<span></span>' + (i ? '<button type="button" class="tombol kecil" data-tur-aksi="mundur">Kembali</button>' : '') + '<button type="button" class="tombol kecil hitam" data-tur-aksi="maju">' + esc(s.lanjut || 'Lanjut') + '</button></div>';
      if (akhir && !s.ke) kotak.querySelector('[data-tur-aksi="selesai"]').remove();
      var el = sasaran();
      if (el && getComputedStyle(el).position !== 'fixed' && !el.closest('.nav-bawah, .samping')) {
        el.scrollIntoView({ block: 'center', behavior: 'auto' });
        var z = el.getBoundingClientRect(), kh = kotak.offsetHeight + 32;   /* layar pendek: naikkan sasaran supaya kartu muat di bawahnya */
        if (z.bottom + kh > innerHeight && z.top - kh < 0) window.scrollBy(0, z.top - 18);
      }
      else if (el && el.closest('.samping')) el.scrollIntoView({ block: 'nearest', behavior: 'auto' });
      letak(); kotak.querySelector('[data-tur-aksi="maju"]').focus({ preventScroll: true });
    }
    function bersih() {
      cancelAnimationFrame(bingkai); akar.remove(); self.jalan = null;
      window.removeEventListener('resize', nantiLetak); window.removeEventListener('scroll', nantiLetak, true); document.removeEventListener('keydown', tombol, true); window.removeEventListener('hashchange', bersih);
      if (fokusLama && fokusLama.focus && document.contains(fokusLama)) try { fokusLama.focus({ preventScroll: true }); } catch (e) { }
    }
    function tamat(ke) { self.simpan('selesai'); bersih(); if (ke) location.hash = ke; else window.scrollTo(0, 0); }
    function maju() { if (i === d.length - 1) return tamat(d[i].ke); i++; if (d[i].di && !sasaran()) return maju(); tampil(); }
    function mundur() { if (!i) return; i--; if (d[i].di && !sasaran()) return mundur(); tampil(); }
    function tombol(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return tamat(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); return maju(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); return mundur(); }
      if (e.key === 'Tab') { var b = kotak.querySelectorAll('button'), a = Array.prototype.indexOf.call(b, document.activeElement); e.preventDefault(); b[(a + (e.shiftKey ? b.length - 1 : 1)) % b.length].focus(); }
    }
    akar.addEventListener('click', function (e) { var b = e.target.closest('[data-tur-aksi]'); if (!b) return; var x = b.getAttribute('data-tur-aksi'); if (x === 'maju') maju(); else if (x === 'mundur') mundur(); else tamat(); });
    /* halaman di belakang tidak ikut bergulir */
    ['wheel', 'touchmove'].forEach(function (n) { akar.addEventListener(n, function (e) { e.preventDefault(); }, { passive: false }); });
    window.addEventListener('resize', nantiLetak); window.addEventListener('scroll', nantiLetak, true); document.addEventListener('keydown', tombol, true); window.addEventListener('hashchange', bersih);
    this.jalan = { tutup: bersih }; tampil();
  }
};
