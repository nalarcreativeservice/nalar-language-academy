/* =====================================================================
 * api.js — klien REST GAS + lapisan data (pola gas-scale-turbo2)
 * POST text/plain (tanpa preflight CORS) · ulang otomatis untuk BACA &
 * SERVER_BUSY · SWR 30 dtk · dedupe · batch per tik · epoch tulis ·
 * prefetch · sessionStorage per pengguna · F5 tanpa menunggu.
 * ===================================================================== */
var CFG = window.CONFIG || {};
var DEMO = !CFG.GAS_API_URL || /XXXX|TEMPEL/.test(CFG.GAS_API_URL) || CFG.USE_MOCK === true;
function debounce(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; }
function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
var BACA = {};
function aksiBaca(daftar) { daftar.split(/\s+/).forEach(function (a) { if (a) BACA[a] = 1; }); }
aksiBaca('sys.ping auth.boot auth.config placement.info admin.audio.list admin.log.list dash.data jalur.data praktik.data jadwal.data laporan.data laporan.semua laporan.pdf bab.detail placement.mulai billing.mine billing.receipt billing.bukti kwitansi.verify ' +
  'billing.list billing.pratinjau billing.antrean potongan.list pengingat.pratinjau ai.status admin.ringkas admin.kurikulum.list admin.konten.list admin.soal.list admin.data.list ' +
  'admin.pengguna.list admin.siswa.detail admin.sumber.list admin.pengaturan.get admin.notif.list admin.ai.data admin.ai.cache ai.list ai.katalog admin.integrasi.get admin.integrasi.uji auth.lupa admin.tts.info admin.tts.coba admin.konten.cek kana.status ' +
  /* v1.6.0: audio tidak lagi dianggap tulis (sebelumnya setiap putar audio lewat server membuat semua cache halaman basi) */
  'audio.berkas audio.paket aktivasi.data admin.kode.list admin.kana.kartu landing.data admin.landing.data testimoni.saya');
function ApiError(code, message, fields) { this.code = code || 'SERVER'; this.message = message || 'Terjadi kesalahan.'; this.fields = fields || null; }
ApiError.prototype = Object.create(Error.prototype);

var Muat = {
  n: 0, el: null,
  mulai: function () { if (!this.el) this.el = document.getElementById('muat-bilah'); this.n++; if (this.el) { this.el.classList.add('jalan'); this.el.style.width = '35%'; var e = this.el; clearTimeout(this.t2); this.t2 = setTimeout(function () { if (Muat.n) e.style.width = '75%'; }, 400); } },
  selesai: function () { this.n = Math.max(0, this.n - 1); if (!this.n && this.el) { var e = this.el; e.style.width = '100%'; setTimeout(function () { if (!Muat.n) { e.classList.remove('jalan'); e.style.width = '0'; } }, 220); } }
};

var API = {
  token: '', putus: false, lastMs: 0, versiServer: '',
  panggil: function (action, payload, o) {
    o = o || {};
    var self = this, req = { action: action, token: this.token, payload: payload || {} };
    if (o.sesudah) req.payload._sesudah = o.sesudah;
    if (!o.diam) Muat.mulai();
    return this._kirim(req, o, 0).then(function (res) {
      if (!o.diam) Muat.selesai();
      if (res.tokenBaru) { self.token = res.tokenBaru; Sesi.simpanToken(res.tokenBaru); }
      if (res.ms != null) self.lastMs = res.ms;
      if (res.v) self.versiServer = res.v;
      if (res.nq > 0) kurasNotif();
      if (!res.ok) {
        var er = res.error || {};
        if (er.code === 'AUTH_REQUIRED' && action !== 'auth.login') Sesi.berakhir(er.message);
        if (er.code === 'akses_terkunci') Sesi.aksesDitolak(er.fields);
        throw new ApiError(er.code, er.message, er.fields);
      }
      if (!BACA[action] && action !== 'batch' && action !== 'notif.kuras') Data.setelahTulis(o.sesudah, res.sesudah);
      return o.lengkap ? res : res.data;
    }, function (err) {
      if (!o.diam) Muat.selesai();
      throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.');
    });
  },
  _kirim: function (req, o, coba) {
    var self = this;
    if (DEMO) return window.Demo.kirim(req);
    var ctrl = window.AbortController ? new AbortController() : null;
    var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 45000);
    var bolehUlang = BACA[req.action] || req.action === 'batch';
    return fetch(CFG.GAS_API_URL, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(req), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) { clearTimeout(batas); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (t) { try { return JSON.parse(t); } catch (e) { throw new Error('Server membalas tidak valid. Periksa URL /exec dan akses "Siapa saja".'); } })
      .then(function (res) {
        self.putus = false;
        if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) return jeda(700 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        return res;
      }, function (err) {
        clearTimeout(batas);
        if (bolehUlang && coba < 2) return jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        self.putus = true;
        throw new ApiError('JARINGAN', err && err.name === 'AbortError' ? 'Server tidak merespons (batas waktu). Coba lagi.' : (err && /tidak valid/.test(err.message) ? err.message : 'Tidak dapat terhubung ke server. Periksa internet Anda.'));
      });
  },
  hangatkan: function (lingkup) {
    if (DEMO) return;
    try { var k = 'warm_' + lingkup, t = +sessionStorage.getItem(k) || 0; if (Date.now() - t < 240000) return;
      sessionStorage.setItem(k, Date.now()); fetch(CFG.GAS_API_URL + '?w=' + lingkup, { mode: 'no-cors' }).catch(function () { }); } catch (e) { }
  }
};
var kurasNotif = debounce(function () { if (Sesi.token) API.panggil('notif.kuras', {}, { diam: true }).catch(function () { }); }, 600);

function hashData(d) { var s = JSON.stringify(d) || '', h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; }
var Data = {
  c: {}, inflight: {}, epoch: 0, dipakai: {}, antre: null, SEGAR: 30000,
  kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
  ambil: function (a, p, o) {
    o = o || {}; var k = this.kunci(a, p), e = this.c[k], segar = o.ttl == null ? this.SEGAR : o.ttl;
    this.dipakai[k] = 1;
    if (e && !o.paksa && !e.tulis) {
      if (e.basi || Date.now() - e.t > segar) this._jaringan(a, p, k, true);
      return Promise.resolve(e.d);
    }
    return this._jaringan(a, p, k, false, o.paksa);
  },
  _jaringan: function (a, p, k, latar, segarServer) {
    /* v1.9.10: yang disimpan di inflight selalu janji ASLI (galat tetap galat). Dulu galat dari pengambilan awal
     * (jari menyentuh tautan) diubah jadi null, lalu halaman yang menumpang janji itu menerima data kosong dan rusak. */
    var self = this, ep = this.epoch, diam = function (x) { return latar ? x.catch(function () { return null; }) : x; };
    if (this.inflight[k]) return diam(this.inflight[k]);
    var pl = p || {}; if (segarServer) { pl = JSON.parse(JSON.stringify(pl)); pl._fresh = true; }
    var pr = this._antre(a, pl, latar).then(function (d) {
      delete self.inflight[k];
      if (ep !== self.epoch && latar) return d;
      var lama = self.c[k], h = hashData(d);
      self.c[k] = { d: d, t: Date.now(), h: h };
      self.simpanSesi();
      if (latar && lama && lama.h !== h && self.dipakai[k]) Router.segarkanDiam();
      return d;
    }, function (er) { delete self.inflight[k]; throw er; });
    this.inflight[k] = pr; return diam(pr);
  },
  _antre: function (a, p, diam) {
    var self = this;
    return new Promise(function (ok, gagal) {
      if (!self.antre) { self.antre = []; setTimeout(function () { self._kirimAntre(); }, 0); }
      self.antre.push({ a: a, p: p, ok: ok, gagal: gagal, diam: diam });
    });
  },
  _kirimAntre: function () {
    var q = this.antre; this.antre = null;
    while (q && q.length) {
      var paket = q.splice(0, 10);
      if (paket.length === 1) { var j = paket[0]; API.panggil(j.a, j.p, { diam: j.diam }).then(j.ok, j.gagal); continue; }
      (function (paket) {
        API.panggil('batch', { calls: paket.map(function (j) { return { action: j.a, payload: j.p }; }) }, { diam: paket.every(function (j) { return j.diam; }) })
          .then(function (hasil) {
            paket.forEach(function (j, i) {
              var r = hasil[i] || {};
              if (r.tokenBaru) { API.token = r.tokenBaru; Sesi.simpanToken(r.tokenBaru); }
              if (r.ok) j.ok(r.data);
              else { if (r.error && r.error.code === 'AUTH_REQUIRED') Sesi.berakhir(r.error.message); if (r.error && r.error.code === 'akses_terkunci') Sesi.aksesDitolak(r.error.fields); j.gagal(new ApiError((r.error || {}).code, (r.error || {}).message, (r.error || {}).fields)); }
            });
          }, function (er) { paket.forEach(function (j) { j.gagal(er); }); });
      })(paket);
    }
  },
  setelahTulis: function (minta, hasil) {
    this.epoch++; var c = this.c, self = this;
    Object.keys(c).forEach(function (k) { c[k].basi = true; c[k].tulis = true; });
    (hasil || []).forEach(function (r, i) { var q = minta && minta[i]; if (r && r.ok && q) self.c[self.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) }; });
  },
  hapusSemua: function () { this.c = {}; this.inflight = {}; this.dipakai = {}; this.epoch++; try { sessionStorage.removeItem('swr_' + Sesi.uid); } catch (e) { } },
  prefetch: function (daftar, segera) {
    var self = this, f = function () { daftar.forEach(function (x) { var k = self.kunci(x[0], x[1]); if (!self.c[k] && !self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true); }); };
    if (segera) f(); else if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 2500 }); else setTimeout(f, 900);
  },
  simpanSesi: debounce(function () { try { var o = {}; Object.keys(Data.c).sort(function (a, b) { return Data.c[b].t - Data.c[a].t; }).slice(0, 30).forEach(function (k) { o[k] = Data.c[k]; }); sessionStorage.setItem('swr_' + Sesi.uid, JSON.stringify(o)); } catch (e) { } }, 1200),
  pulihkanSesi: function () { try { var o = JSON.parse(sessionStorage.getItem('swr_' + Sesi.uid) || '{}'); Object.keys(o).forEach(function (k) { o[k].basi = true; Data.c[k] = o[k]; }); } catch (e) { } }
};
function Q(a, p, o) { return Data.ambil(a, p, o); }
function T(a, p, o) { return API.panggil(a, p, o); }

/* ---------- Sesi pengguna */
var HST = {};
var Sesi = {
  uid: '', token: '', me: null, boot: null,
  muat: function () { try { this.token = localStorage.getItem('nalar_token') || ''; this.me = JSON.parse(localStorage.getItem('nalar_me') || 'null'); this.uid = this.me ? this.me.id : ''; } catch (e) { } API.token = this.token; return !!this.token; },
  simpan: function (token, me) { this.token = token; this.me = me; this.uid = me.id; API.token = token; try { localStorage.setItem('nalar_token', token); localStorage.setItem('nalar_me', JSON.stringify(me)); } catch (e) { } },
  simpanToken: function (t) { this.token = t; API.token = t; try { localStorage.setItem('nalar_token', t); } catch (e) { } },
  terapkanBoot: function (b) { this.boot = b; if (window.CS) setTimeout(function () { CS.perbarui(); }, 0); if (b && b.me) { this.me = b.me; try { localStorage.setItem('nalar_me', JSON.stringify(b.me)); sessionStorage.setItem('boot_' + this.uid, JSON.stringify(b)); } catch (e) { } } },
  bootTersimpan: function () { try { return JSON.parse(sessionStorage.getItem('boot_' + this.uid) || 'null'); } catch (e) { return null; } },
  muatBoot: function () { var self = this; return API.panggil('auth.boot', {}, { diam: true }).then(function (b) { self.terapkanBoot(b); return b; }); },
  hapus: function () {
    try { sessionStorage.removeItem('boot_' + this.uid); localStorage.removeItem('nalar_token'); localStorage.removeItem('nalar_me'); Object.keys(sessionStorage).forEach(function (k) { if (/^(chat_|jaw_|swr_)/.test(k)) sessionStorage.removeItem(k); }); } catch (e) { }
    Data.hapusSemua(); HST = {}; this.token = ''; this.me = null; this.boot = null; this.uid = ''; API.token = '';
  },
  berakhir: function (pesan) { if (!this.token) return; this.hapus(); if (window.UI) UI.toast(pesan || 'Sesi berakhir. Silakan masuk lagi.', 'galat'); if (window.Shell) Shell.lepas(); location.hash = '#/masuk'; },
  admin: function () { return this.me && this.me.peran === 'admin'; },
  /* Akses penuh / terbatas (PRD 5.17). Server tetap penentu; ini hanya untuk tampilan. */
  terkunci: function () { var s = this.boot && this.boot.siswa; return !!(this.me && this.me.peran === 'siswa' && s && s.akses && s.akses.status !== 'penuh'); },
  /* v1.9.0: bagian yang bisa dicoba tanpa aktivasi, dari auth.boot (siswa.gratis) */
  gratis: function () { var s = this.boot && this.boot.siswa; return (this.terkunci() && s.gratis) || null; },
  babGratis: function (id) { var g = this.gratis(); return !!(g && id && (g.bab || []).some(function (b) { return b.id === id; })); },
  setelAkses: function (a) {
    var s = this.boot && this.boot.siswa; if (!s || !a) return;
    var lama = s.akses && s.akses.status; s.akses = a;
    if (lama !== a.status && window.Shell) Shell.kunciMenu();
  },
  aksesDitolak: function (f) {
    this.setelAkses({ status: 'placement_saja', alasan: (f && f.alasan) || 'belum_bayar' });
    var self = this; clearTimeout(this._tb); this._tb = setTimeout(function () { self.muatBoot().then(function () { if (window.Shell) { Shell.perbarui(); Shell.kunciMenu(); } }).catch(function () { }); }, 300);
  }
};
