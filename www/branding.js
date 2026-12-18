/* branding.js — Pengaturan Logo & Nama Aplikasi SiBansos
 * File tambahan mandiri. Tidak mengubah kode aplikasi yang sudah ada.
 * Data disimpan di localStorage perangkat (kunci: sibansos_branding_v1).
 */
(function () {
  'use strict';
  var KEY = 'sibansos_branding_v1';
  var MAX_LOGO = 256; // px, logo dikecilkan otomatis agar hemat penyimpanan

  function $(s, r) { return (r || document).querySelector(s); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save(b) { try { localStorage.setItem(KEY, JSON.stringify(b)); return true; } catch (e) { alert('Gagal menyimpan pengaturan (penyimpanan penuh).'); return false; } }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }

  var els = {}, defaults = {};

  function captureDefaults() {
    els.logoBox = $('header .w-10.h-10');
    els.h1 = $('header h1');
    els.sub = $('header h1 + p');
    els.receiptSub = $('#printArea .text-center p');
    els.receiptHead = $('#printArea .text-center');
    defaults = {
      title: document.title,
      name: els.h1 ? els.h1.textContent : '',
      subtitle: els.sub ? els.sub.textContent : '',
      logoHTML: els.logoBox ? els.logoBox.innerHTML : '',
      logoClass: els.logoBox ? els.logoBox.className : '',
      receiptSub: els.receiptSub ? els.receiptSub.textContent : ''
    };
  }

  function apply() {
    var b = load();
    var name = (b.name || '').trim();
    var sub = (b.subtitle || '').trim();

    if (els.h1) els.h1.textContent = name || defaults.name;
    if (els.sub) els.sub.textContent = sub || defaults.subtitle;
    document.title = name ? name : defaults.title;

    if (els.logoBox) {
      if (b.logo) {
        els.logoBox.className = 'w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow shrink-0 overflow-hidden';
        els.logoBox.innerHTML = '<img src="' + b.logo + '" alt="Logo" style="width:100%;height:100%;object-fit:contain" />';
      } else {
        els.logoBox.className = defaults.logoClass;
        els.logoBox.innerHTML = defaults.logoHTML;
      }
    }

    // Kop tanda terima (cetak)
    if (els.receiptHead) {
      var old = $('#brandReceiptLogo');
      if (old) old.remove();
      if (b.logo) {
        var img = document.createElement('img');
        img.id = 'brandReceiptLogo';
        img.src = b.logo;
        img.alt = 'Logo';
        img.style.cssText = 'height:48px;margin:0 auto 6px;object-fit:contain;display:block';
        els.receiptHead.insertBefore(img, els.receiptHead.firstChild);
      }
      if (els.receiptSub) {
        els.receiptSub.textContent = name
          ? 'Bukti Resmi Penyerahan Bantuan Sosial (' + name + ')'
          : defaults.receiptSub;
      }
    }
  }

  function resizeImage(file, cb) {
    var reader = new FileReader();
    reader.onload = function (e) {
      var img = new Image();
      img.onload = function () {
        var s = Math.min(1, MAX_LOGO / Math.max(img.width, img.height));
        var c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * s));
        c.height = Math.max(1, Math.round(img.height * s));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        cb(c.toDataURL('image/png'));
      };
      img.onerror = function () { alert('File gambar tidak dapat dibaca.'); };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function toast(msg) {
    var t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;top:72px;left:50%;transform:translateX(-50%);z-index:9999;background:#0f172a;color:#fff;padding:10px 16px;border-radius:12px;font-size:12px;font-weight:600;box-shadow:0 8px 24px rgba(0,0,0,.3)';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2000);
  }

  var pendingLogo = null; // undefined/null = tidak berubah, '' = hapus

  function openModal() {
    var b = load();
    pendingLogo = b.logo || '';
    var m = $('#brandModal');
    if (!m) { m = buildModal(); document.body.appendChild(m); }
    $('#brandName', m).value = b.name || '';
    $('#brandName', m).placeholder = defaults.name;
    $('#brandSub', m).value = b.subtitle || '';
    $('#brandSub', m).placeholder = defaults.subtitle;
    $('#brandFile', m).value = '';
    renderPreview();
    m.style.display = 'flex';
  }
  function closeModal() { var m = $('#brandModal'); if (m) m.style.display = 'none'; }

  function renderPreview() {
    var p = $('#brandPreview');
    if (!p) return;
    p.innerHTML = pendingLogo
      ? '<img src="' + pendingLogo + '" alt="Logo" style="width:100%;height:100%;object-fit:contain" />'
      : '<span style="font-size:11px;color:#94a3b8;text-align:center;padding:4px">Belum ada logo</span>';
    var rm = $('#brandRemoveLogo');
    if (rm) rm.style.display = pendingLogo ? 'inline-block' : 'none';
  }

  function buildModal() {
    var m = document.createElement('div');
    m.id = 'brandModal';
    m.style.cssText = 'display:none;position:fixed;inset:0;z-index:9998;background:rgba(15,23,42,.7);align-items:center;justify-content:center;padding:16px';
    m.innerHTML =
      '<div style="background:#fff;border-radius:16px;max-width:420px;width:100%;max-height:90vh;overflow:auto;box-shadow:0 20px 50px rgba(0,0,0,.35);font-family:inherit">' +
        '<div style="padding:16px 20px;border-bottom:1px solid #e2e8f0">' +
          '<div style="font-size:15px;font-weight:800;color:#0f172a">Pengaturan Logo & Nama</div>' +
          '<div style="font-size:11px;color:#64748b;margin-top:2px">Tampil di header aplikasi dan kop tanda terima.</div>' +
        '</div>' +
        '<div style="padding:16px 20px">' +
          '<label style="display:block;font-size:11px;font-weight:700;color:#334155;text-transform:uppercase;margin-bottom:6px">Logo</label>' +
          '<div style="display:flex;align-items:center;gap:12px;margin-bottom:14px">' +
            '<div id="brandPreview" style="width:64px;height:64px;border-radius:12px;border:1px dashed #cbd5e1;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#f8fafc;flex-shrink:0"></div>' +
            '<div style="display:flex;flex-direction:column;gap:6px">' +
              '<input id="brandFile" type="file" accept="image/*" style="font-size:11px;max-width:220px" />' +
              '<button id="brandRemoveLogo" type="button" style="align-self:flex-start;font-size:11px;font-weight:700;color:#be123c;background:none;border:none;padding:0;cursor:pointer">Hapus logo</button>' +
            '</div>' +
          '</div>' +
          '<label style="display:block;font-size:11px;font-weight:700;color:#334155;text-transform:uppercase;margin-bottom:6px">Nama Aplikasi / Bansos</label>' +
          '<input id="brandName" type="text" maxlength="60" style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:12px;font-size:14px;margin-bottom:12px;box-sizing:border-box" />' +
          '<label style="display:block;font-size:11px;font-weight:700;color:#334155;text-transform:uppercase;margin-bottom:6px">Keterangan Singkat (opsional)</label>' +
          '<input id="brandSub" type="text" maxlength="100" style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:12px;font-size:14px;box-sizing:border-box" />' +
          '<div style="font-size:10.5px;color:#64748b;margin-top:10px">Kosongkan kolom untuk memakai tampilan bawaan.</div>' +
        '</div>' +
        '<div style="padding:12px 20px;background:#f8fafc;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;gap:8px">' +
          '<button id="brandReset" type="button" style="padding:8px 12px;border-radius:12px;background:#ffe4e6;color:#be123c;font-size:12px;font-weight:700;border:none;cursor:pointer">Reset Bawaan</button>' +
          '<div style="display:flex;gap:8px">' +
            '<button id="brandCancel" type="button" style="padding:8px 14px;border-radius:12px;background:#e2e8f0;color:#334155;font-size:12px;font-weight:700;border:none;cursor:pointer">Batal</button>' +
            '<button id="brandSave" type="button" style="padding:8px 14px;border-radius:12px;background:#059669;color:#fff;font-size:12px;font-weight:700;border:none;cursor:pointer">Simpan</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    m.addEventListener('click', function (e) { if (e.target === m) closeModal(); });
    $('#brandCancel', m).onclick = closeModal;
    $('#brandRemoveLogo', m).onclick = function () { pendingLogo = ''; $('#brandFile', m).value = ''; renderPreview(); };
    $('#brandFile', m).onchange = function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      resizeImage(f, function (data) { pendingLogo = data; renderPreview(); });
    };
    $('#brandSave', m).onclick = function () {
      var b = { name: $('#brandName', m).value.trim(), subtitle: $('#brandSub', m).value.trim(), logo: pendingLogo || '' };
      if (save(b)) { apply(); closeModal(); toast('Pengaturan tampilan disimpan'); }
    };
    $('#brandReset', m).onclick = function () {
      if (!confirm('Kembalikan nama dan logo ke tampilan bawaan?')) return;
      try { localStorage.removeItem(KEY); } catch (e) {}
      apply(); closeModal(); toast('Dikembalikan ke bawaan');
    };
    return m;
  }

  function addButton() {
    var sync = $('#btnTopSync');
    var host = sync ? sync.parentElement : $('header .flex.items-center.gap-2:last-child');
    if (!host || $('#brandBtn')) return;
    var btn = document.createElement('button');
    btn.id = 'brandBtn';
    btn.type = 'button';
    btn.title = 'Pengaturan Logo & Nama';
    btn.setAttribute('aria-label', 'Pengaturan Logo & Nama');
    btn.textContent = '⚙️';
    btn.style.cssText = 'padding:6px 10px;border-radius:12px;background:rgba(255,255,255,.12);color:#fff;font-size:14px;border:none;cursor:pointer;line-height:1';
    btn.onclick = openModal;
    host.insertBefore(btn, sync || host.firstChild);
  }

  function init() {
    captureDefaults();
    addButton();
    apply();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
