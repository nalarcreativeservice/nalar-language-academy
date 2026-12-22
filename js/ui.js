/* =====================================================================
 * ui.js — utilitas tampilan: escape, furigana, format, grafik SVG
 * (tanpa pustaka), modal/laci/toast/menu, formulir, TTS Jepang, berkas,
 * ilustrasi & maskot orisinal "Sensei Fukurō".
 * ===================================================================== */
var UI = (function () {
  var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], BLNP = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var WARNA_K = { hiragana: '#2170E4', katakana: '#3B82F6', kotoba: '#F59E0B', bunpou: '#7C5CFA', kanji: '#F5B731', choukai: '#8B5A2B', dokkai: '#EF4444', situasi: '#22C55E', campur: '#8A8FA3' };
  function esc(s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* 私[わたし] → <ruby>; （　） → kotak isian */
  function jp(s, isi) {
    var h = esc(s).replace(/([0-9０-９㐀-鿿々〆ヶ]+)\[([^\]]+)\]/g, '<ruby>$1<rt>$2</rt></ruby>');
    /* v1.3.0: __kata__ = garis bawah (soal JLPT), ＿★＿ / ＿＿ = kotak susun kalimat */
    h = h.replace(/__([^_]+?)__/g, '<u class="garis-soal">$1</u>').replace(/＿★＿/g, '<span class="kotak-urut bintang" aria-label="bintang">★</span>').replace(/＿＿/g, '<span class="kotak-urut" aria-label="kotak kosong"></span>');
    return h.replace(/（\s*　*\s*）|\(\s*\)/g, '<span class="kosong-q">' + (isi ? esc(isi) : '&nbsp;') + '</span>');
  }
  function polos(s) { return String(s || '').replace(/\[[^\]]*\]/g, '').replace(/__([^_]+?)__/g, '$1').replace(/＿★＿/g, '★').replace(/＿＿/g, '＿'); }
  /* Gambar soal: klik untuk memperbesar */
  function gambarHtml(g, kelas) { return g && g.src ? '<figure class="' + (kelas || 'soal-gambar') + '"><button type="button" class="gambar-tombol" data-perbesar="' + esc(g.src) + '" data-alt="' + esc(g.alt || '') + '" aria-label="Perbesar gambar"><img src="' + esc(g.src) + '" alt="' + esc(g.alt || 'Gambar soal') + '" loading="lazy" decoding="async"></button></figure>' : ''; }
  function adaJp(s) { return /[぀-ヿ㐀-鿿]/.test(String(s || '')); }
  function tglD(s) { var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function tgl(s) { var d = tglD(s); return d ? d.getDate() + ' ' + BLN[d.getMonth()] + ' ' + d.getFullYear() : (s || '-'); }
  function tglPanjang(d) { d = d || new Date(); return HARI[d.getDay()] + ', ' + d.getDate() + ' ' + BLNP[d.getMonth()] + ' ' + d.getFullYear(); }
  function hariIni() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function rp(n) { n = Math.round(Number(n) || 0); return 'Rp ' + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function bulanLabel(p) { var m = String(p || '').match(/^(\d{4})-(\d{2})/); return m ? BLNP[+m[2] - 1] + ' ' + m[1] : p; }
  function jamFmt(j) { j = Number(j) || 0; return j < 1 ? Math.round(j * 60) + ' mnt' : (Math.round(j * 10) / 10) + ' jam'; }
  function persenWarna(p, amb) { amb = amb || 80; return p >= amb ? 'hijau' : p >= amb - 15 ? 'oranye' : 'merah'; }

  /* ---------- Toast, modal, laci, menu */
  function toast(msg, jenis, ms) {
    var w = document.querySelector('.toast-wadah'); if (!w) { w = document.createElement('div'); w.className = 'toast-wadah'; w.setAttribute('role', 'status'); w.setAttribute('aria-live', 'polite'); document.body.appendChild(w); }
    var t = document.createElement('div'); t.className = 'toast ' + (jenis || ''); t.innerHTML = (jenis === 'ok' ? ik('cek') : jenis === 'galat' ? ik('peringatan') : '') + '<span>' + esc(msg) + '</span>';
    t.querySelectorAll('svg').forEach(function (s) { s.style.width = '18px'; s.style.height = '18px'; });
    w.appendChild(t); setTimeout(function () { t.remove(); }, ms || (jenis === 'galat' ? 5200 : 3000));
  }
  function galat(e) { toast((e && e.message) || 'Terjadi kesalahan.', 'galat'); }
  var tumpukan = [];
  function tutupAtas() { var x = tumpukan.pop(); if (x) x(); }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && tumpukan.length) tutupAtas(); });
  function lapisan(el, onTutup) {
    var l = document.createElement('div'); l.className = 'lapis'; document.body.appendChild(l); document.body.appendChild(el);
    var fokusLama = document.activeElement;
    function tutup() { l.remove(); el.remove(); var i = tumpukan.indexOf(tutup); if (i >= 0) tumpukan.splice(i, 1); if (onTutup) onTutup(); if (fokusLama && fokusLama.focus) try { fokusLama.focus(); } catch (e) { } }
    l.addEventListener('click', tutup); tumpukan.push(tutup);
    setTimeout(function () { var f = el.querySelector('[autofocus], input, select, textarea, button.tombol'); if (f) f.focus(); }, 30);
    return tutup;
  }
  /* Perbesar gambar soal (delegasi global; berlaku di semua halaman) */
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-perbesar]') : null; if (!t) return;
    e.preventDefault();
    modal({ judul: 'Gambar', lebar: true, isi: '<img class="gambar-besar" src="' + esc(t.getAttribute('data-perbesar')) + '" alt="' + esc(t.getAttribute('data-alt') || 'Gambar soal') + '">' });
  });
  function modal(o) {
    var el = document.createElement('div'); el.className = 'modal' + (o.lebar ? ' lebar' : ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = '<div class="kepala-m"><h2>' + esc(o.judul) + '</h2><button class="bulat kecil" data-tutup aria-label="Tutup">' + ik('x') + '</button></div><div class="isi-m">' + (o.isi || '') + '</div>' +
      (o.tombol ? '<div class="kaki-m">' + o.tombol.map(function (t, i) { return '<button class="tombol ' + (t.kelas || '') + '" data-tb="' + i + '">' + esc(t.label) + '</button>'; }).join('') + '</div>' : '');
    var tutup = lapisan(el, o.onTutup);
    el.querySelector('[data-tutup]').onclick = tutup;
    (o.tombol || []).forEach(function (t, i) {
      var b = el.querySelector('[data-tb="' + i + '"]');
      b.onclick = function () {
        if (!t.aksi) return tutup();
        var r = t.aksi(el, b); if (r === false) return;
        if (r && r.then) { b.classList.add('memuat'); r.then(function (x) { b.classList.remove('memuat'); if (x !== false) tutup(); }, function (e) { b.classList.remove('memuat'); tampilGalat(el, e); }); }
        else tutup();
      };
    });
    if (o.siap) o.siap(el, tutup);
    return { el: el, tutup: tutup };
  }
  function laci(o) {
    var el = document.createElement('div'); el.className = 'laci'; el.setAttribute('role', 'dialog');
    el.innerHTML = '<div class="kepala-l"><h2>' + esc(o.judul) + '</h2>' + (o.ekstra || '') + '<button class="bulat kecil" data-tutup aria-label="Tutup">' + ik('x') + '</button></div><div class="isi-l">' + (o.isi || '') + '</div>' + (o.kaki ? '<div class="kaki-l">' + o.kaki + '</div>' : '');
    var tutup = lapisan(el, o.onTutup); el.querySelector('[data-tutup]').onclick = tutup;
    if (o.siap) o.siap(el, tutup);
    return { el: el, tutup: tutup };
  }
  function yakin(judul, teks, label, kelas) {
    return new Promise(function (ok) {
      var selesai = false;
      modal({ judul: judul, isi: '<p class="redup" style="font-size:15px">' + esc(teks) + '</p>', onTutup: function () { if (!selesai) ok(false); },
        tombol: [{ label: 'Batal' }, { label: label || 'Ya, lanjutkan', kelas: kelas || 'hitam', aksi: function () { selesai = true; ok(true); } }] });
    });
  }
  function pop(anchor, html, siap) {
    var el = document.createElement('div'); el.className = 'menu-pop'; el.innerHTML = html; document.body.appendChild(el);
    var r = anchor.getBoundingClientRect(), w = el.offsetWidth;
    el.style.top = Math.min(window.innerHeight - el.offsetHeight - 10, r.bottom + 8) + 'px'; el.style.left = Math.max(10, Math.min(window.innerWidth - w - 10, r.right - w)) + 'px';
    function tutup() { el.remove(); document.removeEventListener('click', luar, true); }
    function luar(e) { if (!el.contains(e.target) && !anchor.contains(e.target)) tutup(); }
    setTimeout(function () { document.addEventListener('click', luar, true); }, 0);
    el.addEventListener('click', function (e) { if (e.target.closest('a,button')) setTimeout(tutup, 0); });
    if (siap) siap(el, tutup);
    return tutup;
  }

  /* ---------- Formulir */
  function form(el) {
    var o = {};
    el.querySelectorAll('[name]').forEach(function (i) {
      if (i.type === 'checkbox') { if (i.dataset.multi) { o[i.name] = o[i.name] || []; if (i.checked) o[i.name].push(i.value); } else o[i.name] = i.checked; }
      else if (i.type === 'radio') { if (i.checked) o[i.name] = i.value; }
      else o[i.name] = i.value;
    });
    return o;
  }
  function tampilGalat(el, e) {
    el.querySelectorAll('.isian.salah').forEach(function (x) { x.classList.remove('salah'); var g = x.querySelector('.galat'); if (g) g.remove(); });
    var f = (e && e.fields) || {};
    Object.keys(f).forEach(function (k) { var i = el.querySelector('[name="' + k + '"]'); var w = i && i.closest('.isian'); if (w) { w.classList.add('salah'); w.insertAdjacentHTML('beforeend', '<span class="galat">' + esc(f[k]) + '</span>'); } });
    galat(e);
  }
  function isian(nama, label, o) {
    o = o || {};
    var v = o.nilai === undefined || o.nilai === null ? '' : o.nilai, atr = (o.wajib ? ' required' : '') + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.atr || '');
    var inp;
    if (o.pilihan) inp = '<select name="' + nama + '"' + atr + '>' + o.pilihan.map(function (p) { var val = Array.isArray(p) ? p[0] : p, lb = Array.isArray(p) ? p[1] : p; return '<option value="' + esc(val) + '"' + (String(val) === String(v) ? ' selected' : '') + '>' + esc(lb) + '</option>'; }).join('') + '</select>';
    else if (o.tipe === 'textarea') inp = '<textarea name="' + nama + '"' + atr + ' rows="' + (o.baris || 4) + '">' + esc(v) + '</textarea>';
    else inp = '<input name="' + nama + '" type="' + (o.tipe || 'text') + '" value="' + esc(v) + '"' + atr + '>';
    return '<div class="isian"' + (o.gaya ? ' style="' + o.gaya + '"' : '') + '><label>' + esc(label) + '</label>' + inp + (o.bantu ? '<small>' + esc(o.bantu) + '</small>' : '') + '</div>';
  }

  /* ---------- Grafik SVG */
  function jalurHalus(pt) {
    if (pt.length < 2) return '';
    var d = 'M' + pt[0][0] + ',' + pt[0][1];
    for (var i = 0; i < pt.length - 1; i++) { var p0 = pt[i - 1] || pt[i], p1 = pt[i], p2 = pt[i + 1], p3 = pt[i + 2] || p2; d += ' C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ',' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ',' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0] + ',' + p2[1]; }
    return d;
  }
  function garis(data, warna, w, h) {
    w = w || 80; h = h || 26; data = (data || []).map(Number); if (data.length < 2) data = [40, 50];
    var mn = Math.min.apply(null, data), mx = Math.max.apply(null, data), rg = mx - mn || 1;
    var pt = data.map(function (v, i) { return [+(i * w / (data.length - 1)).toFixed(1), +(h - 3 - (v - mn) / rg * (h - 6)).toFixed(1)]; });
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true"><path d="' + jalurHalus(pt) + '" fill="none" stroke="' + (warna || '#8A5A00') + '" stroke-width="2.2" stroke-linecap="round"/></svg>';
  }
  function grafikGaris(nilai, label, o) {
    o = o || {}; var W = 320, H = 150, pad = 18; nilai = nilai.map(Number);
    if (!nilai.length) return '<div class="kosong kecil">Belum ada data nilai.</div>';
    if (nilai.length === 1) { nilai = [nilai[0], nilai[0]]; label = [label[0], label[0]]; }
    var mx = Math.max(100, Math.max.apply(null, nilai)), pt = nilai.map(function (v, i) { return [+(pad + i * (W - 2 * pad) / (nilai.length - 1)).toFixed(1), +(H - 26 - v / mx * (H - 46)).toFixed(1)]; });
    var d = jalurHalus(pt), area = d + ' L' + pt[pt.length - 1][0] + ',' + (H - 22) + ' L' + pt[0][0] + ',' + (H - 22) + ' Z', id = 'g' + Math.random().toString(36).slice(2, 7), warna = o.warna || '#2170E4';
    var amb = o.ambang ? '<line x1="' + pad + '" x2="' + (W - pad) + '" y1="' + (H - 26 - o.ambang / mx * (H - 46)) + '" y2="' + (H - 26 - o.ambang / mx * (H - 46)) + '" stroke="#3B82F6" stroke-dasharray="4 4" stroke-width="1.2" opacity=".6"/>' : '';
    var lb = label.map(function (l, i) { return (label.length <= 8 || i % Math.ceil(label.length / 6) === 0) ? '<text x="' + pt[i][0] + '" y="' + (H - 4) + '" text-anchor="middle" font-size="10" fill="#8A8FA3">' + esc(l) + '</text>' : ''; }).join('');
    return '<div class="grafik"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.aria || 'Grafik garis') + '"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + warna + '" stop-opacity=".28"/><stop offset="1" stop-color="' + warna + '" stop-opacity="0"/></linearGradient></defs>' + amb + '<path d="' + area + '" fill="url(#' + id + ')"/><path d="' + d + '" fill="none" stroke="' + warna + '" stroke-width="2.5" stroke-linecap="round"/>' +
      pt.map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="#fff" stroke="' + warna + '" stroke-width="2"><title>' + esc(label[i]) + ': ' + nilai[i] + '</title></circle>'; }).join('') + lb + '</svg></div>';
  }
  function donut(item, tengah, sub, ukuran) {
    ukuran = ukuran || 150; var tot = item.reduce(function (a, b) { return a + Number(b.nilai); }, 0) || 1, r = 52, c = 2 * Math.PI * r, off = 0;
    var seg = item.map(function (x) { var p = Number(x.nilai) / tot, s = '<circle r="' + r + '" cx="70" cy="70" fill="none" stroke="' + x.warna + '" stroke-width="20" stroke-dasharray="' + (p * c - 2).toFixed(1) + ' ' + c.toFixed(1) + '" stroke-dashoffset="' + (-off).toFixed(1) + '" transform="rotate(-90 70 70)" stroke-linecap="butt"><title>' + esc(x.label) + ': ' + x.nilai + '</title></circle>'; off += p * c; return s; }).join('');
    return '<svg viewBox="0 0 140 140" width="' + ukuran + '" height="' + ukuran + '" role="img" aria-label="' + esc(sub || 'Grafik donat') + '"><circle r="' + r + '" cx="70" cy="70" fill="none" stroke="#EEEFF6" stroke-width="20"/>' + seg + '<text x="70" y="70" text-anchor="middle" font-family="Outfit, Plus Jakarta Sans, Arial, sans-serif" font-weight="700" font-size="24" fill="#1C1C28">' + esc(tengah) + '</text><text x="70" y="88" text-anchor="middle" font-size="10.5" fill="#424754">' + esc(sub || '') + '</text></svg>';
  }
  function cincin(persen, ukuran, warna, teks, sub) {
    ukuran = ukuran || 96; var r = 40, c = 2 * Math.PI * r, p = Math.max(0, Math.min(100, Number(persen) || 0));
    return '<svg viewBox="0 0 100 100" width="' + ukuran + '" height="' + ukuran + '" role="img" aria-label="' + p + '%"><circle r="' + r + '" cx="50" cy="50" fill="none" stroke="#E4E0F7" stroke-width="7"/><circle r="' + r + '" cx="50" cy="50" fill="none" stroke="' + (warna || '#7C5CFA') + '" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + (p / 100 * c).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 50 50)"/>' +
      '<text x="50" y="' + (sub ? 50 : 56) + '" text-anchor="middle" font-family="Outfit, Plus Jakarta Sans, Arial, sans-serif" font-weight="700" font-size="' + (sub ? 17 : 20) + '" fill="#1C1C28">' + esc(teks === undefined ? p + '%' : teks) + '</text>' + (sub ? '<text x="50" y="66" text-anchor="middle" font-size="10" fill="#5F3BDC">' + esc(sub) + '</text>' : '') + '</svg>';
  }
  function hbar(item, ambang) {
    ambang = ambang || 80;
    return '<div class="hbar">' + item.map(function (x) { return '<div class="r"><span>' + esc(x.label) + '</span><b class="angka">' + (x.nilai === null || x.nilai === undefined ? '–' : x.nilai + '%') + '</b><div class="bilah ' + (x.kelas || persenWarna(x.nilai, ambang)) + '"><i style="width:' + Math.max(0, Math.min(100, x.nilai || 0)) + '%;' + (x.warna ? 'background:' + x.warna : '') + '"></i></div></div>'; }).join('') +
      '<div class="ambang" style="left:' + ambang + '%"><b>' + ambang + '%</b></div></div>';
  }
  function vbar(item, satuan) {
    var mx = Math.max.apply(null, item.map(function (x) { return Number(x.nilai) || 0; }).concat([1]));
    return '<div class="vbar">' + item.map(function (x) { var v = Number(x.nilai) || 0; return '<div class="c' + (v === mx && v > 0 ? ' puncak' : '') + '" title="' + esc(x.label + ': ' + v + ' ' + (satuan || '')) + '"><i style="height:' + Math.max(6, v / mx * 100) + '%"></i><span>' + esc(x.label) + '</span></div>'; }).join('') + '</div>';
  }

  /* ---------- Audio (PRD 5.15): hanya berkas audio yang lolos uji kenaturalan; suara bawaan browser TIDAK dipakai */
  var audioAktif = null;
  function hentikanAudio() { if (audioAktif) { try { audioAktif.pause(); } catch (e) { } audioAktif = null; } }
  /* v1.6.0 — Dengar instan: audio diambil lebih dulu (prefetch) lewat server dalam paket (≤ 8 berkas per
   * panggilan), disimpan sebagai Blob di memori + Cache Storage perangkat. Klik "Dengar" langsung berbunyi;
   * bila audio belum sampai, tombol menunggu paket yang sedang berjalan (tanpa mencoba tautan Drive yang lambat). */
  var AUDIO_CADANGAN = {}, AUDIO_JANJI = {}, AUDIO_ANTRE = [], AUDIO_TIMER = null, AUDIO_JALAN = 0, CACHE_AUDIO = 'nalar-audio-1';
  function idDriveAudio(u) { var m = String(u || '').match(/drive\.google\.com\/[^#]*[?&]id=([-\w]{6,})/) || String(u || '').match(/drive\.google\.com\/file\/d\/([-\w]{6,})/); return m ? m[1] : ''; }
  function srcAudio(u) { var x = AUDIO_CADANGAN[idDriveAudio(u)]; return typeof x === 'string' ? x : u; }
  function blobDari(r) { var bin = atob(r.data), b = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return new Blob([b], { type: r.mime || 'audio/wav' }); }
  function simpanPerangkat(id, blob) { try { if (window.caches) caches.open(CACHE_AUDIO).then(function (c) { return c.put('/__audio/' + id, new Response(blob, { headers: { 'Content-Type': blob.type } })); }).catch(function () { }); } catch (e) { } }
  function dariPerangkat(id) {
    try { if (!window.caches) return Promise.resolve(null); return caches.open(CACHE_AUDIO).then(function (c) { return c.match('/__audio/' + id); }).then(function (r) { return r ? r.blob() : null; }).catch(function () { return null; }); }
    catch (e) { return Promise.resolve(null); }
  }
  /* minta satu id: memori → perangkat → antrean server (digabung per 120 ms, atau segera bila diklik) */
  function ambilAudio(id, segera) {
    if (!id) return Promise.reject(new Error('bukan Drive'));
    if (typeof AUDIO_CADANGAN[id] === 'string') return Promise.resolve(AUDIO_CADANGAN[id]);
    if (AUDIO_JANJI[id]) { if (segera) kirimAntre(); return AUDIO_JANJI[id].p; }
    var j = {}; j.p = new Promise(function (ok, gagal) { j.ok = ok; j.gagal = gagal; }); AUDIO_JANJI[id] = j;
    dariPerangkat(id).then(function (b) {
      if (b && b.size) { AUDIO_CADANGAN[id] = URL.createObjectURL(b); delete AUDIO_JANJI[id]; j.ok(AUDIO_CADANGAN[id]); return; }
      AUDIO_ANTRE.push(id);
      if (segera) kirimAntre(); else if (!AUDIO_TIMER) AUDIO_TIMER = setTimeout(kirimAntre, 120);
    });
    return j.p;
  }
  function kirimAntre() {
    clearTimeout(AUDIO_TIMER); AUDIO_TIMER = null;
    if (!AUDIO_ANTRE.length || AUDIO_JALAN >= 2) return;
    var ids = AUDIO_ANTRE.splice(0, 6); AUDIO_JALAN++;
    API.panggil('audio.paket', { ids: ids }, { diam: true }).then(function (r) {
      AUDIO_JALAN--;
      ids.forEach(function (id) {
        var j = AUDIO_JANJI[id], f = r.berkas && r.berkas[id];
        if (f) { var blob = blobDari(f); AUDIO_CADANGAN[id] = URL.createObjectURL(blob); simpanPerangkat(id, blob); delete AUDIO_JANJI[id]; if (j) j.ok(AUDIO_CADANGAN[id]); }
        else if ((r.nanti || []).indexOf(id) >= 0) AUDIO_ANTRE.push(id);
        else { delete AUDIO_JANJI[id]; if (j) j.gagal(new Error((r.gagal && r.gagal[id]) || 'Audio tidak tersedia.')); }
      });
      if (AUDIO_ANTRE.length) kirimAntre();
    }, function (e) {
      AUDIO_JALAN--;
      ids.forEach(function (id) { var j = AUDIO_JANJI[id]; delete AUDIO_JANJI[id]; if (j) j.gagal(e); });
      if (AUDIO_ANTRE.length) kirimAntre();
    });
  }
  /* siapkan semua audio di dalam elemen (tombol data-url) atau daftar URL — dipanggil setelah halaman tampil */
  function siapkanAudio(akar) {
    var urls = [];
    if (Array.isArray(akar)) urls = akar; else if (akar && akar.querySelectorAll) akar.querySelectorAll('[data-url]').forEach(function (b) { urls.push(b.getAttribute('data-url')); });
    urls.forEach(function (u) { var id = idDriveAudio(u); if (id && typeof AUDIO_CADANGAN[id] !== 'string' && !AUDIO_JANJI[id]) ambilAudio(id, false).catch(function () { }); });
  }
  /* cadangan lama (v1.4.1): bila tautan langsung gagal diputar, ambil lewat server */
  function audioLewatServer(u) { return ambilAudio(idDriveAudio(u), true); }
  function pasangCadangan(a, u, gagal) {
    a.onerror = function () {
      if (a._cadangan || !idDriveAudio(u)) return gagal();
      a._cadangan = true;
      audioLewatServer(u).then(function (b) { if (audioAktif !== a) return; a.src = b; a.play().catch(function () { }); }, gagal);
    };
  }
  var putarSeq = 0;
  function putar(url, tombol) {
    hentikanAudio(); if (!url) return;
    var seq = ++putarSeq, id = idDriveAudio(url);
    var lepas = function () { if (tombol) tombol.classList.remove('bicara', 'memuat-audio'); };
    document.querySelectorAll('.bicara, .memuat-audio').forEach(function (x) { if (x !== tombol) x.classList.remove('bicara', 'memuat-audio'); });
    if (tombol) tombol.classList.add('bicara');
    /* elemen audio dibuat & "dibuka" di dalam klik (syarat iOS/Safari), lalu diisi sumbernya begitu siap */
    var a = new Audio(); audioAktif = a;
    function mainkan(src) {
      if (seq !== putarSeq) return;
      if (tombol) tombol.classList.remove('memuat-audio');
      var main = false;
      a.onplaying = function () { main = true; };
      a.onended = lepas; a.onpause = function () { if (main) lepas(); };
      a.src = src;
      pasangCadangan(a, url, function () { lepas(); toast('Audio belum dapat diputar. Periksa koneksi.', 'galat'); });
      a.play().catch(function (e) { if (e && e.name === 'NotAllowedError') lepas(); });
    }
    if (!id || typeof AUDIO_CADANGAN[id] === 'string') return mainkan(srcAudio(url));
    if (tombol) tombol.classList.add('memuat-audio');
    try { a.src = AUDIO_DIAM; a.play().catch(function () { }); } catch (e) { }
    ambilAudio(id, true).then(mainkan, function () { if (seq !== putarSeq) return; lepas(); toast('Audio belum dapat diputar. Periksa koneksi.', 'galat'); });
  }
  var AUDIO_DIAM = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
  /* Pemutar soal/materi: putar–jeda, ulang dari awal, kecepatan normal/lambat, batas putar (mode ujian) */
  function pemutarHtml(au, opsi) {
    opsi = opsi || {};
    return '<div class="kartu datar pemutar" data-pemutar style="text-align:left;margin-bottom:14px"><div class="audio-kartu"><button class="main" data-pm="main" aria-label="Putar atau jeda">' + ik('main') + '</button><div style="flex:1;min-width:0"><b>' + ik('headphones', 'ik-kecil') + ' ' + esc(au.judul || 'Audio') + '</b>' +
      '<div class="bilah ungu tipis" style="margin-top:8px"><i class="prog-audio" style="width:0"></i></div>' +
      '<div class="baris kecil" style="margin-top:8px;gap:8px;flex-wrap:wrap"><button class="chip" type="button" data-pm="ulang">' + ik('ulang') + 'Ulang dari awal</button>' +
      (opsi.lambat ? '<button class="chip" type="button" data-pm="laju" aria-pressed="false">' + ik('jam') + '<span>Kecepatan: normal</span></button>' : '') +
      '<span class="redup info-putar"></span></div></div></div></div>';
  }
  function pasangPemutar(wadah, au, opsi) {
    opsi = opsi || {};
    var el = wadah.querySelector('[data-pemutar]'); if (!el || !au) return;
    var tbMain = el.querySelector('[data-pm=main]'), prog = el.querySelector('.prog-audio'), info = el.querySelector('.info-putar'), tbLaju = el.querySelector('[data-pm=laju]');
    var st = opsi.state || {}, batas = opsi.batas || 0, a = null;
    siapkanAudio([au.url, au.url_lambat].filter(Boolean));
    st.n = st.n || 0; st.lambat = !!st.lambat;
    function tulisInfo() {
      var habis = batas && st.n >= batas;
      info.textContent = batas ? (habis ? 'Batas putar tercapai (' + batas + '×)' : 'Bisa diputar ' + (batas - st.n) + '× lagi') : (st.n ? 'Diputar ' + st.n + '×' : '');
      if (habis && (!a || a.paused)) { tbMain.disabled = true; el.querySelector('[data-pm=ulang]').disabled = true; }
      if (tbLaju) tbLaju.querySelector('span').textContent = 'Kecepatan: ' + (st.lambat ? 'lambat' : 'normal');
    }
    function buat() {
      hentikanAudio();
      var pakaiLambat = st.lambat && au.url_lambat;
      var u = pakaiLambat ? au.url_lambat : au.url;
      a = new Audio(srcAudio(u)); audioAktif = a;
      a.playbackRate = st.lambat && !au.url_lambat ? 0.8 : 1; try { a.preservesPitch = true; } catch (e) { }
      a.ontimeupdate = function () { if (a.duration) prog.style.width = (a.currentTime / a.duration * 100) + '%'; };
      a.onplay = function () { tbMain.innerHTML = ik('jeda'); };
      a.onpause = a.onended = function () { tbMain.innerHTML = ik('main'); tulisInfo(); if (opsi.simpan) opsi.simpan(); };
      pasangCadangan(a, u, function () { toast('Audio belum dapat diputar. Periksa koneksi internet.', 'galat'); tbMain.innerHTML = ik('main'); });
    }
    function mulaiBaru() {
      if (batas && st.n >= batas) { tulisInfo(); return; }
      buat(); st.n++; a.currentTime = 0; a.play().catch(function () { }); tulisInfo(); if (opsi.simpan) opsi.simpan();
    }
    tbMain.onclick = function () {
      if (a && !a.ended && a.currentTime > 0) { if (a.paused) a.play().catch(function () { }); else a.pause(); return; }
      mulaiBaru();
    };
    el.querySelector('[data-pm=ulang]').onclick = mulaiBaru;
    if (tbLaju) tbLaju.onclick = function () { st.lambat = !st.lambat; var jalan = a && !a.paused; if (a) { var t = a.currentTime; buat(); if (!au.url_lambat) a.currentTime = t; if (jalan) a.play().catch(function () { }); } tulisInfo(); if (opsi.simpan) opsi.simpan(); };
    tulisInfo();
  }

  /* ---------- Berkas */
  function bacaBerkas(file, maks) {
    return new Promise(function (ok, gagal) {
      if (!file) return gagal(new Error('Pilih berkas.'));
      if (/^image\//.test(file.type)) {
        var img = new Image(), url = URL.createObjectURL(file);
        img.onload = function () {
          var s = Math.min(1, (maks || 1600) / Math.max(img.width, img.height)), c = document.createElement('canvas');
          c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          URL.revokeObjectURL(url);
          var du = c.toDataURL('image/jpeg', 0.82); ok({ nama: file.name.replace(/\.\w+$/, '') + '.jpg', mime: 'image/jpeg', data: du.split(',')[1], pratinjau: du });
        };
        img.onerror = function () { gagal(new Error('Gambar tidak dapat dibaca.')); }; img.src = url;
      } else if (file.type === 'application/pdf') {
        if (file.size > 5 * 1024 * 1024) return gagal(new Error('PDF maksimal 5 MB.'));
        var fr = new FileReader(); fr.onload = function () { ok({ nama: file.name, mime: file.type, data: String(fr.result).split(',')[1] }); }; fr.onerror = gagal; fr.readAsDataURL(file);
      } else gagal(new Error('Format harus JPG, PNG, WEBP, atau PDF.'));
    });
  }
  function unduh(nama, data, mime) {
    var blob = data instanceof Blob ? data : new Blob([Uint8Array.from(atob(data), function (c) { return c.charCodeAt(0); })], { type: mime || 'application/octet-stream' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  var skrip = {};
  function muatSkrip(src) { if (!skrip[src]) skrip[src] = new Promise(function (ok, gagal) { var s = document.createElement('script'); s.src = src + (CFG.VERSI ? '?v=' + CFG.VERSI : ''); s.onload = ok; s.onerror = function () { delete skrip[src]; gagal(new Error('Gagal memuat ' + src)); }; document.head.appendChild(s); }); return skrip[src]; }

  /* ---------- Ilustrasi & maskot orisinal */
  function maskot(lebar) {
    return '<svg viewBox="0 0 240 170" width="' + (lebar || 240) + '" style="max-width:100%;height:auto;display:block" role="img" aria-label="Sensei Fukurō, maskot AI Sensei"><rect width="240" height="170" fill="#FBF3E6"/>' +
      '<circle cx="34" cy="30" r="14" fill="#FCE2EE"/><circle cx="210" cy="140" r="20" fill="#E8E3FA"/><path d="M196 34l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#F5B731" opacity=".8"/>' +
      '<g transform="translate(18 0)"><ellipse cx="102" cy="160" rx="54" ry="7" fill="#E9DCC6"/>' +
      '<path d="M60 64 66 40 80 56z" fill="#6E52D6"/><path d="M144 64 138 40 124 56z" fill="#6E52D6"/>' +
      '<ellipse cx="102" cy="108" rx="48" ry="52" fill="#8C6BE8"/><ellipse cx="60" cy="116" rx="12" ry="28" fill="#6E52D6" transform="rotate(14 60 116)"/><ellipse cx="144" cy="116" rx="12" ry="28" fill="#6E52D6" transform="rotate(-14 144 116)"/>' +
      '<ellipse cx="102" cy="124" rx="31" ry="33" fill="#F4EFFF"/><path d="M88 116q4 4 8 0M100 122q4 4 8 0M112 116q4 4 8 0M94 132q4 4 8 0M106 132q4 4 8 0" stroke="#C9BDF2" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
      '<circle cx="84" cy="88" r="18" fill="#fff"/><circle cx="120" cy="88" r="18" fill="#fff"/><circle cx="86" cy="90" r="8" fill="#1C1C28"/><circle cx="118" cy="90" r="8" fill="#1C1C28"/><circle cx="89" cy="87" r="2.6" fill="#fff"/><circle cx="121" cy="87" r="2.6" fill="#fff"/>' +
      '<path d="M96 100h12l-6 9z" fill="#F59E0B"/><ellipse cx="70" cy="104" rx="6" ry="3.4" fill="#FCB8D0" opacity=".8"/><ellipse cx="134" cy="104" rx="6" ry="3.4" fill="#FCB8D0" opacity=".8"/>' +
      '<path d="M88 158h8M108 158h8" stroke="#F59E0B" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M66 50 102 36l36 14-36 14z" fill="#1C1C28"/><path d="M80 56v9c0 5 10 8 22 8s22-3 22-8v-9" fill="#2F2F3C"/><path d="M138 50v18" stroke="#F5B731" stroke-width="2.5"/><circle cx="138" cy="70" r="4" fill="#F5B731"/>' +
      '<g transform="translate(140 108) rotate(-10)"><rect x="0" y="0" width="42" height="30" rx="5" fill="#fff" stroke="#E2DBF7" stroke-width="2"/><text x="21" y="20" text-anchor="middle" font-size="13" font-family="sans-serif" fill="#5F3BDC" font-weight="700">あ</text></g></g></svg>';
  }
  var ILU = {
    hiragana: ['#FCE2EE', '#F4B8CF', 'あ'], katakana: ['#DDEBFA', '#9EC2FF', 'ア'], kotoba: ['#FCE9D8', '#F7C49A', 'ことば'], bunpou: ['#E8E3FA', '#BDB0F8', 'は・が'],
    kanji: ['#F2F7C9', '#D7E08A', '漢'], choukai: ['#FCE2EE', '#F4B8CF', '聞'], dokkai: ['#DDEBFA', '#9EC2FF', '読'], situasi: ['#F2F7C9', '#D7E08A', '駅']
  };
  function ilustrasi(komp, teks) {
    var w = ILU[komp] || ILU.bunpou, kar = teks || w[2], besar = kar.length > 2 ? 34 : kar.length > 1 ? 46 : 72;
    return '<svg viewBox="0 0 200 206" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="200" height="206" fill="' + w[0] + '"/><circle cx="168" cy="30" r="40" fill="' + w[1] + '" opacity=".45"/><circle cx="24" cy="186" r="34" fill="#fff" opacity=".5"/>' +
      '<path d="M18 40l5 10 11 1-8 7 3 11-11-6-10 6 3-11-8-7 11-1z" fill="#fff" opacity=".8"/>' +
      '<g transform="translate(100 112)"><rect x="-58" y="-50" width="116" height="100" rx="18" fill="#fff" transform="rotate(-6)" opacity=".95"/><rect x="-50" y="-40" width="100" height="6" rx="3" fill="' + w[1] + '" transform="rotate(-6)"/>' +
      '<text x="0" y="' + (besar / 3 + 8) + '" text-anchor="middle" font-family="Noto Sans JP, Hiragino Sans, sans-serif" font-weight="700" font-size="' + besar + '" fill="#1C1C28" transform="rotate(-6)">' + esc(kar) + '</text></g></svg>';
  }
  function avatar(nama, persen) {
    var ini = String(nama || '?').split(/\s+/).map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase(), r = 24, c = 2 * Math.PI * r, p = Math.max(0, Math.min(100, persen || 0));
    return '<svg class="cincin" viewBox="0 0 54 54"><circle cx="27" cy="27" r="' + r + '" fill="none" stroke="#FDE7B5" stroke-width="3"/><circle cx="27" cy="27" r="' + r + '" fill="none" stroke="#F59E0B" stroke-width="3" stroke-linecap="round" stroke-dasharray="' + (p / 100 * c).toFixed(1) + ' ' + c.toFixed(1) + '"/></svg><span class="inisial">' + esc(ini) + '</span>';
  }
  function rangka(jenis) {
    if (jenis === 'tabel') return '<div class="tumpuk"><div class="rangka" style="height:54px;width:40%"></div><div class="rangka" style="height:420px"></div></div>';
    return '<div class="tumpuk"><div class="rangka" style="height:54px;width:36%"></div><div class="grid g3"><div class="rangka" style="height:260px"></div><div class="rangka" style="height:260px"></div><div class="rangka" style="height:260px"></div></div><div class="rangka" style="height:180px"></div></div>';
  }
  function kosong(teks, ikon) { return '<div class="kosong">' + ik(ikon || 'kosong') + '<p>' + esc(teks) + '</p></div>'; }
  function statusTagihan(s, label) { var k = { lunas: 'hijau', menunggu_verifikasi: 'kuning', terlambat: 'merah', terbit: 'biru', gratis: 'ungu', batal: 'abu' }[s] || 'abu'; return '<span class="lencana ' + k + '">' + esc(label || s) + '</span>'; }
  return { esc: esc, jp: jp, polos: polos, gambarHtml: gambarHtml, adaJp: adaJp, tgl: tgl, tglD: tglD, tglPanjang: tglPanjang, hariIni: hariIni, rp: rp, bulanLabel: bulanLabel, jamFmt: jamFmt, persenWarna: persenWarna, WARNA_K: WARNA_K,
    toast: toast, galat: galat, modal: modal, laci: laci, yakin: yakin, pop: pop, form: form, tampilGalat: tampilGalat, isian: isian,
    garis: garis, grafikGaris: grafikGaris, donut: donut, cincin: cincin, hbar: hbar, vbar: vbar, putar: putar, siapkanAudio: siapkanAudio, hentikanAudio: hentikanAudio, pemutarHtml: pemutarHtml, pasangPemutar: pasangPemutar, bacaBerkas: bacaBerkas, unduh: unduh, muatSkrip: muatSkrip,
    maskot: maskot, ilustrasi: ilustrasi, avatar: avatar, rangka: rangka, kosong: kosong, statusTagihan: statusTagihan, tutupAtas: tutupAtas };
})();
var esc = UI.esc;
