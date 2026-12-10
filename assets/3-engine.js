/* ============================================================
   OSINT Lab - mechanics engine
   Real work on synthetic data:
   - real HTTP requests to same-origin .test pages (no outside origin)
   - real EXIF (JPEG APP1 / TIFF IFD) parsing
   - real perceptual hash (dHash 64-bit) + real index matching
   - real phone normalization/validation + carrier table lookup
   - real HTML parsing with DOMParser
   - real scoring against ground truth
   Everything served here is fabricated. Domains use the reserved
   .test TLD, IPs come from documentation ranges.
   ============================================================ */

(function () {
  'use strict';

  var ORIGIN = location.origin;
  var SESSION_KEY = 'osintlab.session.v2';

  /* ==========================================================
     1. network layer: same-origin only, rate limited, logged
     ========================================================== */
  var NET = {
    log: [],
    listeners: [],
    requests: 0,
    bytes: 0,
    refused: 0,
    gap: 620,
    last: 0,
    chain: Promise.resolve(),
    pending: 0
  };

  function notify() {
    NET.listeners.slice().forEach(function (fn) {
      try { fn(NET); } catch (e) { /* listener error must not break the request */ }
    });
  }

  function onNet(fn) {
    NET.listeners.push(fn);
    return function () {
      NET.listeners = NET.listeners.filter(function (f) { return f !== fn; });
    };
  }

  function sleep(ms) {
    return new Promise(function (r) { setTimeout(r, ms); });
  }

  function slot() {
    var run = NET.chain.then(function () {
      var wait = NET.gap - (Date.now() - NET.last);
      if (wait > 0) return sleep(wait);
      return null;
    }).then(function () {
      NET.last = Date.now();
    });
    NET.chain = run.catch(function () {});
    return run;
  }

  function allowed(u) {
    if (u.origin !== ORIGIN) return false;
    return /^\/(net|media)\//.test(u.pathname);
  }

  function pushEntry(e) {
    NET.log.push(e);
    if (NET.log.length > 80) NET.log.shift();
    notify();
  }

  function human(size) {
    if (size < 1024) return size + ' B';
    if (size < 1024 * 1024) return (size / 1024).toFixed(1) + ' KB';
    return (size / 1048576).toFixed(2) + ' MB';
  }

  function request(path) {
    var u = null;
    try { u = new URL(path, location.href); } catch (e) { u = null; }

    var entry = {
      at: new Date(),
      method: 'GET',
      path: u && u.origin === ORIGIN ? u.pathname : String(path),
      status: 0,
      ms: 0,
      bytes: 0,
      refused: false,
      note: ''
    };

    if (!u || !allowed(u)) {
      entry.refused = true;
      entry.note = 'محجوب: خارج نطاق التطبيق';
      NET.refused++;
      pushEntry(entry);
      return Promise.reject(new Error('BLOCKED ' + entry.path));
    }

    NET.pending++;
    notify();

    return slot().then(function () {
      var t0 = performance.now();
      return fetch(u.href, { cache: 'no-store', credentials: 'omit', redirect: 'follow' })
        .then(function (res) {
          return res.text().then(function (text) {
            entry.status = res.status;
            entry.ms = Math.round(performance.now() - t0);
            entry.bytes = new Blob([text]).size;
            NET.requests++;
            NET.bytes += entry.bytes;
            pushEntry(entry);
            return { status: res.status, ok: res.ok, url: entry.path, ms: entry.ms, bytes: entry.bytes, text: text };
          });
        }, function (err) {
          entry.status = -1;
          entry.ms = Math.round(performance.now() - t0);
          entry.note = 'فشل الشبكة';
          pushEntry(entry);
          throw err;
        });
    }).then(function (r) {
      NET.pending--;
      notify();
      return r;
    }, function (err) {
      NET.pending--;
      notify();
      throw err;
    });
  }

  function fetchBlob(path) {
    var u = null;
    try { u = new URL(path, location.href); } catch (e) { u = null; }
    var entry = {
      at: new Date(), method: 'GET',
      path: u && u.origin === ORIGIN ? u.pathname : String(path),
      status: 0, ms: 0, bytes: 0, refused: false, note: ''
    };
    if (!u || !allowed(u)) {
      entry.refused = true;
      entry.note = 'محجوب: خارج نطاق التطبيق';
      NET.refused++;
      pushEntry(entry);
      return Promise.reject(new Error('BLOCKED ' + entry.path));
    }
    NET.pending++;
    notify();
    return slot().then(function () {
      var t0 = performance.now();
      return fetch(u.href, { cache: 'no-store', credentials: 'omit' }).then(function (res) {
        return res.blob().then(function (blob) {
          entry.status = res.status;
          entry.ms = Math.round(performance.now() - t0);
          entry.bytes = blob.size;
          NET.requests++;
          NET.bytes += blob.size;
          pushEntry(entry);
          return { status: res.status, ok: res.ok, url: entry.path, ms: entry.ms, bytes: blob.size, blob: blob };
        });
      });
    }).then(function (r) {
      NET.pending--;
      notify();
      return r;
    }, function (err) {
      NET.pending--;
      notify();
      throw err;
    });
  }

  /* ==========================================================
     2. EXIF: JPEG APP1 -> TIFF header -> IFD chain
     ========================================================== */
  var TAGS = {
    0x010F: 'Make', 0x0110: 'Model', 0x0131: 'Software', 0x0112: 'Orientation',
    0x8769: 'ExifIFD', 0x8825: 'GpsIFD', 0x0132: 'DateTime',
    0x9003: 'DateTimeOriginal', 0x9011: 'OffsetTimeOriginal', 0x9010: 'OffsetTime',
    0x829A: 'ExposureTime', 0x829D: 'FNumber', 0x8827: 'ISO',
    0x920A: 'FocalLength', 0xA434: 'LensModel', 0xA002: 'PixelXDimension', 0xA003: 'PixelYDimension',
    0x0001: 'GPSLatitudeRef', 0x0002: 'GPSLatitude', 0x0003: 'GPSLongitudeRef', 0x0004: 'GPSLongitude',
    0x0005: 'GPSAltitudeRef', 0x0006: 'GPSAltitude', 0x0010: 'GPSImgDirectionRef', 0x0011: 'GPSImgDirection'
  };

  function u16(dv, off, le) { return dv.getUint16(off, le); }
  function u32(dv, off, le) { return dv.getUint32(off, le); }

  function readValue(dv, tiff, type, count, fieldOff, le) {
    var sizes = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };
    var size = (sizes[type] || 1) * count;
    var off = size > 4 ? tiff + u32(dv, fieldOff, le) : fieldOff;
    var out = [];
    var i;
    if (type === 2) {
      var s = '';
      for (i = 0; i < count; i++) {
        var c = dv.getUint8(off + i);
        if (c === 0) break;
        s += String.fromCharCode(c);
      }
      return s;
    }
    for (i = 0; i < count; i++) {
      if (type === 1 || type === 7) out.push(dv.getUint8(off + i));
      else if (type === 3) out.push(u16(dv, off + i * 2, le));
      else if (type === 4) out.push(u32(dv, off + i * 4, le));
      else if (type === 9) out.push(dv.getInt32(off + i * 4, le));
      else if (type === 5) out.push(u32(dv, off + i * 8, le) / (u32(dv, off + i * 8 + 4, le) || 1));
      else if (type === 10) out.push(dv.getInt32(off + i * 8, le) / (dv.getInt32(off + i * 8 + 4, le) || 1));
    }
    return count === 1 ? out[0] : out;
  }

  function readIFD(dv, tiff, offset, le, out) {
    if (offset <= 0 || tiff + offset + 2 > dv.byteLength) return out;
    var n = u16(dv, tiff + offset, le);
    var p = tiff + offset + 2;
    for (var i = 0; i < n; i++) {
      var fieldOff = p + i * 12;
      if (fieldOff + 12 > dv.byteLength) break;
      var tag = u16(dv, fieldOff, le);
      var type = u16(dv, fieldOff + 2, le);
      var count = u32(dv, fieldOff + 4, le);
      var name = TAGS[tag];
      if (!name) continue;
      out[name] = readValue(dv, tiff, type, count, fieldOff + 8, le);
    }
    return out;
  }

  function dmsToDeg(dms, ref) {
    if (!dms || dms.length < 3) return null;
    var deg = dms[0] + dms[1] / 60 + dms[2] / 3600;
    if (ref === 'S' || ref === 'W') deg = -deg;
    return Math.round(deg * 1000000) / 1000000;
  }

  function parseExif(buffer) {
    var dv = new DataView(buffer);
    if (dv.byteLength < 4 || dv.getUint16(0, false) !== 0xFFD8) return { found: false, reason: 'الملف مش JPEG' };
    var off = 2;
    var app1 = -1;
    while (off + 4 < dv.byteLength) {
      if (dv.getUint8(off) !== 0xFF) { off++; continue; }
      var marker = dv.getUint8(off + 1);
      if (marker === 0xE1) {
        var len = dv.getUint16(off + 2, false);
        var sig = '';
        for (var k = 0; k < 4; k++) sig += String.fromCharCode(dv.getUint8(off + 4 + k));
        if (sig === 'Exif') { app1 = off + 10; break; }
        off += 2 + len;
        continue;
      }
      if (marker === 0xDA || marker === 0xD9) break;
      if (marker >= 0xD0 && marker <= 0xD8) { off += 2; continue; }
      if (off + 4 > dv.byteLength) break;
      off += 2 + dv.getUint16(off + 2, false);
    }
    if (app1 < 0) return { found: false, reason: 'مفيش كتلة EXIF (APP1) في الملف' };

    var tiff = app1;
    var bom = dv.getUint16(tiff, false);
    var le = bom === 0x4949;
    if (!le && bom !== 0x4D4D) return { found: false, reason: 'ترتيب البايتات في TIFF غير معروف' };

    var ifd0Off = u32(dv, tiff + 4, le);
    var ifd0 = readIFD(dv, tiff, ifd0Off, le, {});
    var exif = {};
    var gps = {};
    if (ifd0.ExifIFD) exif = readIFD(dv, tiff, ifd0.ExifIFD, le, {});
    if (ifd0.GpsIFD) gps = readIFD(dv, tiff, ifd0.GpsIFD, le, {});

    var lat = dmsToDeg(gps.GPSLatitude, gps.GPSLatitudeRef);
    var lng = dmsToDeg(gps.GPSLongitude, gps.GPSLongitudeRef);
    var dt = exif.DateTimeOriginal || ifd0.DateTime || '';
    var dtPretty = dt.replace(/^(\d{4}):(\d{2}):(\d{2})/, '$1-$2-$3');
    var expo = exif.ExposureTime;
    var expoTxt = '';
    if (typeof expo === 'number') {
      expoTxt = expo < 1 ? '1/' + Math.round(1 / expo) + ' s' : expo + ' s';
    }

    var fields = [];
    function add(label, val, en) {
      if (val === undefined || val === null || val === '') return;
      fields.push([label, String(val), en || '']);
    }
    add('الكاميرا (Make)', ifd0.Make, 'make');
    add('الموديل (Model)', ifd0.Model, 'model');
    add('السوفتوير (Software)', ifd0.Software, 'software');
    add('تاريخ التصوير (DateTimeOriginal)', dtPretty, 'datetime');
    add('فرق التوقيت (OffsetTimeOriginal)', exif.OffsetTimeOriginal, 'offset');
    add('فتحة العدسة (FNumber)', typeof exif.FNumber === 'number' ? 'f/' + exif.FNumber : '', 'fnumber');
    add('سرعة الغالق (ExposureTime)', expoTxt, 'exposure');
    add('حساسية (ISO)', exif.ISO, 'iso');
    add('البُعد البؤري (FocalLength)', typeof exif.FocalLength === 'number' ? exif.FocalLength + ' mm' : '', 'focal');
    add('العدسة (LensModel)', exif.LensModel, 'lens');
    add('أبعاد الصورة (PixelXDimension × Y)', (exif.PixelXDimension || '') + (exif.PixelYDimension ? ' × ' + exif.PixelYDimension : ''), 'dims');
    add('اتجاه الكاميرا (GPSImgDirection)', gps.GPSImgDirection !== undefined ? gps.GPSImgDirection + '°' : '', 'direction');

    return {
      found: fields.length > 0,
      fields: fields,
      lat: lat,
      lng: lng,
      direction: gps.GPSImgDirection,
      datetime: dtPretty,
      offset: exif.OffsetTimeOriginal || '',
      make: ifd0.Make || '',
      model: ifd0.Model || '',
      software: ifd0.Software || '',
      iso: exif.ISO,
      fnumber: exif.FNumber,
      exposure: expoTxt,
      hasGps: lat !== null && lng !== null
    };
  }

  /* ==========================================================
     3. perceptual hash (dHash 64-bit) + index
     ========================================================== */
  function loadImage(url) {
    return fetchBlob(url).then(function (res) {
      return new Promise(function (resolve, reject) {
        var objUrl = URL.createObjectURL(res.blob);
        var img = new Image();
        img.onload = function () {
          URL.revokeObjectURL(objUrl);
          resolve(img);
        };
        img.onerror = function () {
          URL.revokeObjectURL(objUrl);
          reject(new Error('IMAGE_FAIL ' + url));
        };
        img.src = objUrl;
      });
    });
  }

  function dhash(img) {
    var w = 9, h = 8;
    var c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    var ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    var d = ctx.getImageData(0, 0, w, h).data;
    var bits = '';
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w - 1; x++) {
        var i = (y * w + x) * 4;
        var j = i + 4;
        var l1 = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        var l2 = 0.299 * d[j] + 0.587 * d[j + 1] + 0.114 * d[j + 2];
        bits += l1 > l2 ? '1' : '0';
      }
    }
    var hex = '';
    for (var k = 0; k < 64; k += 4) hex += parseInt(bits.slice(k, k + 4), 2).toString(16);
    return { hex: hex, bits: bits };
  }

  function hamming(a, b) {
    var d = 0;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) d++;
    return d;
  }

  function similarity(a, b) {
    return Math.round((1 - hamming(a, b) / 64) * 1000) / 10;
  }

  /* the index is built at runtime by hashing the real files */
  var INDEX_SRC = [
    { url: '/media/cafe.jpg', platform: 'نبض (Nilegram)', handle: 'ghostline', kind: 'منشور صورة', note: 'صورة المقهى الأصلية على حساب ghostline', when: '2026-11-15 00:38' },
    { url: '/media/avatar.jpg', platform: 'نبض (Nilegram)', handle: 'ghostline', kind: 'صورة البروفايل', note: 'أفاتار الحساب على نبض', when: '—' },
    { url: '/media/cafe2.jpg', platform: 'سوق مصر (SouqMisr)', handle: 'samer_tools', kind: 'إعلان', note: 'مشهد مقهى مشابه لمقهى مختلف', when: '2026-11-03' },
    { url: '/media/product.jpg', platform: 'سوق مصر (SouqMisr)', handle: 'samer_tools', kind: 'إعلان', note: 'ماكينة قهوة مستعملة', when: '2026-11-03' }
  ];

  var indexCache = null;
  var indexPromise = null;

  function cropped(img) {
    /* a re-posted copy: the same picture resized to 64px and recompressed,
       like a platform thumbnail. Real transformation, so the hash can drift. */
    var c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    var ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, 64, 64);
    var out = new Image();
    out.src = c.toDataURL('image/jpeg', 0.5);
    return out;
  }

  function buildIndex() {
    if (indexPromise) return indexPromise;
    indexPromise = Promise.all(INDEX_SRC.map(function (src) {
      return loadImage(src.url).then(function (img) {
        var h = dhash(img);
        return {
          url: src.url, platform: src.platform, handle: src.handle, kind: src.kind,
          note: src.note, when: src.when, hash: h.bits, hex: h.hex, variant: false
        };
      });
    })).then(function (list) {
      /* add a real re-posted copy of the avatar (crop + recompress) */
      return loadImage('/media/avatar.jpg').then(function (img) {
        return new Promise(function (resolve) {
          var v = cropped(img);
          v.onload = function () {
            var h = dhash(v);
            list.push({
              url: '/media/avatar.jpg', platform: 'إعادة نشر (thumbnail)', handle: '@repost_bot',
              kind: 'إعادة نشر', note: 'نفس الأفاتار بعد تصغير وضغط (نسخة مُعاد نشرها)',
              when: '2026-11-16', hash: h.bits, hex: h.hex, variant: true
            });
            indexCache = list;
            resolve(list);
          };
          v.onerror = function () { indexCache = list; resolve(list); };
        });
      });
    });
    return indexPromise;
  }

  function reverseSearch(artUrl) {
    return buildIndex().then(function (idx) {
      return loadImage(artUrl).then(function (img) {
        var q = dhash(img);
        var rows = idx.map(function (e) {
          var sim = similarity(q.bits, e.hash);
          return {
            platform: e.platform, handle: e.handle, kind: e.kind, note: e.note,
            when: e.when, url: e.url, variant: e.variant,
            pct: sim, hash: e.hex, exact: sim >= 99
          };
        }).sort(function (a, b) { return b.pct - a.pct; });
        return { query: { url: artUrl, hex: q.hex, bits: q.bits, algo: 'dHash 8×8 (64-bit)' }, rows: rows, indexed: idx.length };
      });
    });
  }

  /* ==========================================================
     4. phone: normalize, validate, carrier lookup
     ========================================================== */
  var EG = {
    cc: '20',
    mobile: /^01[0125]\d{8}$/,
    landline: /^0[2-9]\d{7,8}$/
  };

  function phoneNormalize(raw) {
    var s = String(raw || '').trim();
    var digits = s.replace(/[^\d+]/g, '');
    var plus = digits.charAt(0) === '+';
    var d = digits.replace(/\+/g, '');
    var national = '';
    var intl = '';
    var notes = [];

    if (d.indexOf('0020') === 0) { d = d.slice(4); notes.push('شيلنا كود الدولة 0020'); }
    else if (d.indexOf('20') === 0 && d.length === 12) { d = d.slice(2); notes.push('شيلنا كود الدولة 20'); }
    else if (d.length === 10 && d.charAt(0) === '1') { d = '0' + d; notes.push('أضفنا الصفر المحلي'); }

    national = d;
    intl = '+' + EG.cc + d.replace(/^0/, '');

    var isMobile = EG.mobile.test(national);
    var isLandline = !isMobile && EG.landline.test(national);
    var valid = isMobile || isLandline;

    var prefix = national.slice(0, isLandline ? 2 : 3);
    return {
      raw: s,
      cleaned: digits,
      national: national,
      intl: intl,
      e164: intl,
      valid: valid,
      lineType: isMobile ? 'محمول (mobile)' : (isLandline ? 'أرضي (landline)' : 'غير معروف'),
      prefix: prefix,
      digitsCount: national.length,
      plus: plus,
      notes: notes
    };
  }

  function carrierLookup(raw) {
    var p = phoneNormalize(raw);
    return request('/net/telecom.test/carriers.json').then(function (res) {
      var db = JSON.parse(res.text);
      var entry = db.prefixes[p.prefix] || null;
      p.carrier = entry ? entry.operator : 'غير موجود في القاعدة (prefix ' + p.prefix + ')';
      p.carrierEn = entry ? entry.operator_en : '';
      p.region = entry ? entry.region : '—';
      p.dbNote = db.note;
      p.dbRows = Object.keys(db.prefixes).length;
      return p;
    });
  }

  /* ==========================================================
     5. HTML extraction with DOMParser
     ========================================================== */
  function textOf(doc) {
    var b = doc.body || doc.documentElement;
    return (b ? b.textContent : '').replace(/\s+/g, ' ').trim();
  }

  var MONTHS = 'يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر';
  var DATE_RE = new RegExp('(\\d{1,2})\\s+(' + MONTHS + ')\\s+(\\d{4})(?:\\s*·\\s*(\\d{2}:\\d{2}))?', 'g');

  function parseProfile(html, url) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var text = textOf(doc);
    var emailMatch = text.match(/[\w.+-]+@[\w-]+\.[\w.]*[a-z]/i);
    var h1 = doc.querySelector('h1');
    var name = h1 ? h1.textContent.replace(/\s+/g, ' ').trim() : (doc.title || '');
    name = name.replace(/\(@[^)]*\)/g, '').replace(/\bمتابعة\b/g, '').replace(/\s+/g, ' ').trim();
    var dates = [];
    var m;
    DATE_RE.lastIndex = 0;
    while ((m = DATE_RE.exec(text)) !== null) {
      dates.push({ d: m[1], month: m[2], y: m[3], time: m[4] || '', raw: m[0].trim() });
      if (dates.length >= 12) break;
    }
    var links = Array.prototype.slice.call(doc.querySelectorAll('a[href]')).map(function (a) {
      return a.getAttribute('href');
    });
    var bodyLen = text.length;
    var phones = (text.match(/\b01\d{9}\b/g) || []);
    return {
      url: url,
      title: doc.title || '',
      name: name,
      email: emailMatch ? emailMatch[0] : null,
      phones: phones,
      dates: dates,
      links: links,
      textLen: bodyLen,
      empty: bodyLen < 40
    };
  }

  function parseTable(html) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var head = Array.prototype.slice.call(doc.querySelectorAll('thead th')).map(function (th) {
      return th.textContent.trim();
    });
    var rows = Array.prototype.slice.call(doc.querySelectorAll('tbody tr')).map(function (tr) {
      return Array.prototype.slice.call(tr.children).map(function (td) {
        return td.textContent.trim();
      });
    });
    var titleEl = doc.querySelector('.top h1');
    var metaEl = doc.querySelector('.top p');
    return {
      title: titleEl ? titleEl.textContent.trim() : (doc.title || ''),
      subtitle: metaEl ? metaEl.textContent.trim() : '',
      head: head,
      rows: rows
    };
  }

  /* ==========================================================
     6. tool runs (each returns a result object for the UI)
     ========================================================== */
  var used = {};

  function markUsed(tool) {
    used[tool] = (used[tool] || 0) + 1;
  }

  var ARTIFACTS = {
    'A-01': { file: '/media/cafe.jpg', label: 'IMG_20261114_214207.jpg', kind: 'photo' },
    'A-04': { file: '/media/avatar.jpg', label: 'avatar_crop.jpg', kind: 'avatar' },
    'A-02': { file: '/media/cafe2.jpg', label: 'cafe_other.jpg', kind: 'photo' }
  };

  function runExif(artId) {
    var art = ARTIFACTS[artId] || ARTIFACTS['A-01'];
    return fetchBlob(art.file).then(function (res) {
      return res.blob.arrayBuffer().then(function (buf) {
        var exif = parseExif(buf);
        markUsed('exif');
        return {
          artifact: artId,
          file: art.label,
          bytes: res.bytes,
          status: res.status,
          exif: exif,
          geo: exif.hasGps ? gazetteer(exif.lat, exif.lng) : null
        };
      });
    });
  }

  /* fake gazetteer for the lab: nearest known place wins */
  var PLACES = [
    { name: 'الإسكندرية', en: 'Alexandria', lat: 31.2004, lng: 29.9187, district: 'المرسى الغربية (وهمية)' },
    { name: 'القاهرة', en: 'Cairo', lat: 30.0444, lng: 31.2357, district: 'وسط البلد (وهمية)' },
    { name: 'الجيزة', en: 'Giza', lat: 30.0131, lng: 31.2089, district: 'الدقي (وهمية)' },
    { name: 'المنصورة', en: 'Mansoura', lat: 31.0409, lng: 31.3785, district: 'المشاية (وهمية)' }
  ];

  function distKm(a, b) {
    var R = 6371;
    var dLat = (b.lat - a.lat) * Math.PI / 180;
    var dLng = (b.lng - a.lng) * Math.PI / 180;
    var s = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return Math.round(2 * R * Math.asin(Math.sqrt(s)));
  }

  function gazetteer(lat, lng) {
    var best = null;
    PLACES.forEach(function (p) {
      var d = distKm({ lat: lat, lng: lng }, p);
      if (!best || d < best.km) best = { km: d, place: p };
    });
    return {
      city: best.place.name,
      cityEn: best.place.en,
      district: best.place.district,
      accuracy: '±12 م (GPS)',
      km: best.km,
      lat: lat,
      lng: lng
    };
  }

  /* username pivot: real requests, real status codes */
  var PIVOT = [
    { id: 'forum', platform: 'منتدى النيل', en: 'forum.test', url: function (h) { return '/net/forum.test/u/' + h + '.html'; }, alt: false },
    { id: 'nabd', platform: 'نبض', en: 'nabd.test', url: function (h) { return '/net/nabd.test/u/' + h.replace(/_/g, '') + '.html'; }, alt: true },
    { id: 'chatter', platform: 'Chatter', en: 'chatter.test', url: function (h) { return '/net/chatter.test/u/' + h + '.html'; }, alt: false },
    { id: 'linkd', platform: 'Linkd', en: 'linkd.test', url: function (h) { return '/net/linkd.test/in/' + h.replace(/_/g, '') + '.html'; }, alt: true },
    { id: 'souq', platform: 'سوق مصر', en: 'souqmisr.test', url: function (h) { return '/net/souqmisr.test/u/' + h + '.html'; }, alt: false }
  ];

  function pivot(handle) {
    var h = String(handle || '').trim().replace(/^@/, '');
    if (!h) return Promise.reject(new Error('اكتب هاندل الأول'));
    var out = [];
    return PIVOT.reduce(function (chain, p) {
      return chain.then(function () {
        var path = p.url(h);
        return request(path).then(function (res) {
          var parsed = res.status === 200 ? parseProfile(res.text, path) : null;
          out.push({
            id: p.id, platform: p.platform, en: p.en, path: path,
            status: res.status, ms: res.ms, bytes: res.bytes,
            alt: p.alt, parsed: parsed,
            handle: p.alt ? h.replace(/_/g, '') : h
          });
        }, function () {
          out.push({
            id: p.id, platform: p.platform, en: p.en, path: path, status: 0,
            ms: 0, bytes: 0, alt: p.alt, parsed: null, handle: h
          });
        });
      });
    }, Promise.resolve()).then(function () {
      markUsed('username');
      return { handle: h, results: out, found: out.filter(function (r) { return r.status === 200; }).length };
    });
  }

  /* breach lookup over the fake dumps */
  var DUMPS = [
    { id: 'nileforum-2024', name: 'NileForum-2024', url: '/net/dump.test/nileforum-2024.html', date: '2024-03-11', size: '412,300' },
    { id: 'souqmisr-2021', name: 'SouqMisr-2021', url: '/net/dump.test/souqmisr-2021.html', date: '2021-08-02', size: '96,800' }
  ];

  function breach(email) {
    var target = String(email || '').trim().toLowerCase();
    if (!target || target.indexOf('@') < 1) return Promise.reject(new Error('اكتب بريد صحيح'));
    var hits = [];
    return DUMPS.reduce(function (chain, d) {
      return chain.then(function () {
        return request(d.url).then(function (res) {
          var t = parseTable(res.text);
          var idx = t.head.findIndex(function (h) { return /email/i.test(h); });
          var found = t.rows.filter(function (r) {
            return (r[idx] || '').toLowerCase() === target;
          });
          hits.push({
            name: d.name, date: d.date, size: d.size, path: d.url, status: res.status,
            records: t.rows.length, head: t.head, matched: found
          });
        });
      });
    }, Promise.resolve()).then(function () {
      markUsed('breach');
      return { email: target, dumps: hits, found: hits.filter(function (h) { return h.matched.length; }).length };
    });
  }

  /* ==========================================================
     7. timeline: correlate what the session actually collected
     ========================================================== */
  function parseNabdPost(html) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var text = textOf(doc);
    var m = text.match(/منشور\s+(\d{1,2})\s+(\S+)\s+(\d{4})\s*·\s*(\d{2}:\d{2})/);
    var q = text.match(/«([^»]{4,200})»/);
    var city = null;
    if (q) {
      if (/القاهرة/.test(q[1])) city = 'القاهرة';
      else if (/الإسكندرية/.test(q[1])) city = 'الإسكندرية';
    }
    return {
      date: m ? (m[1] + ' ' + m[2] + ' ' + m[3]) : null,
      time: m ? m[4] : null,
      text: q ? q[1] : null,
      city: city
    };
  }

  var MONTH_NUM = { 'يناير': 1, 'فبراير': 2, 'مارس': 3, 'أبريل': 4, 'مايو': 5, 'يونيو': 6, 'يوليو': 7, 'أغسطس': 8, 'سبتمبر': 9, 'أكتوبر': 10, 'نوفمبر': 11, 'ديسمبر': 12 };

  function toISO(d, month, y, time) {
    var mm = MONTH_NUM[month] || 1;
    var dd = ('0' + d).slice(-2);
    var hh = time ? time : '00:00';
    return y + '-' + ('0' + mm).slice(-2) + '-' + dd + 'T' + hh;
  }

  function timeline(session) {
    var events = [];
    var s = session || {};

    if (s.exif && s.exif.exif && s.exif.exif.found && s.exif.exif.datetime) {
      events.push({
        iso: s.exif.exif.datetime.replace(' ', 'T'),
        when: s.exif.exif.datetime + ' ' + (s.exif.exif.offset || ''),
        what: 'صورة ' + s.exif.file + ' اتاخدت بكاميرا ' + (s.exif.exif.make || '') + ' ' + (s.exif.exif.model || ''),
        src: 'A-01 · EXIF DateTimeOriginal + GPS',
        city: s.exif.geo ? s.exif.geo.city : null,
        lat: s.exif.exif.lat,
        lng: s.exif.exif.lng
      });
    }

    if (s.pivot) {
      s.pivot.results.forEach(function (r) {
        if (r.status !== 200 || !r.parsed) return;
        if (r.id === 'nabd' && s.nabdPost) {
          var p = s.nabdPost;
          if (p.date) {
            var parts = p.date.split(' ');
            events.push({
              iso: toISO(parts[0], parts[1], parts[2], p.time),
              when: p.date + (p.time ? ' ' + p.time : ''),
              what: 'منشور على نبض: «' + (p.text || '') + '»',
              src: r.platform + ' · /u/' + r.handle,
              city: p.city,
              lat: p.city ? (PLACES.filter(function (x) { return x.name === p.city; })[0] || {}).lat : null,
              lng: p.city ? (PLACES.filter(function (x) { return x.name === p.city; })[0] || {}).lng : null
            });
          }
          return;
        }
        (r.parsed.dates || []).slice(0, 2).forEach(function (d) {
          events.push({
            iso: toISO(d.d, d.month, d.y, d.time),
            when: d.raw,
            what: 'نشاط على ' + r.platform + ' (' + (r.parsed.name || r.handle) + ')',
            src: r.platform + ' · /' + r.handle,
            city: null
          });
        });
      });
    }

    if (s.breach) {
      s.breach.dumps.forEach(function (d) {
        if (!d.matched.length) return;
        events.push({
          iso: d.date + 'T00:00',
          when: d.date,
          what: 'ظهور البريد في تسريب ' + d.name,
          src: 'dump.test · ' + d.name,
          city: null
        });
      });
    }

    events.sort(function (a, b) { return a.iso < b.iso ? -1 : 1; });

    /* real conflict detection: same identity, two places, close in time */
    var conflicts = 0;
    for (var i = 0; i < events.length; i++) {
      for (var j = i + 1; j < events.length; j++) {
        var a = events[i], b = events[j];
        if (!a.city || !b.city || a.city === b.city) continue;
        if (a.lat == null || b.lat == null) continue;
        var dt = Math.abs(new Date(b.iso) - new Date(a.iso)) / 60000;
        var km = distKm({ lat: a.lat, lng: a.lng }, { lat: b.lat, lng: b.lng });
        if (dt <= 120 && km >= 100) {
          conflicts++;
          b.conflict = true;
          b.flag = 'تعارض: ' + a.city + ' و' + b.city + ' بفارق ' + Math.round(dt) + ' دقيقة و' + km + ' كم';
        }
      }
    }
    if (events.length) markUsed('timeline');
    return { events: events, conflicts: conflicts };
  }

  /* ==========================================================
     8. scoring against ground truth
     ========================================================== */
  function norm(s) {
    return String(s || '').toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[^\p{L}\p{N}@._+\s-]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function groupsHit(answer, groups) {
    var a = norm(answer);
    var hit = 0;
    groups.forEach(function (g) {
      if (g.some(function (alt) { return a.indexOf(norm(alt)) > -1; })) hit++;
    });
    return hit;
  }

  function digitsOf(s) {
    return String(s || '').replace(/\D/g, '');
  }

  var FIELDS = [
    { key: 'name', label: 'الاسم الكامل', en: 'Full name', weight: 18, groups: [['كريم', 'karim'], ['عادل', 'adel'], ['مصطفى', 'mostafa']] },
    { key: 'city', label: 'المدينة الحالية', en: 'City', weight: 14, groups: [['اسكندريه', 'alexandria', 'الاسكندريه']] },
    { key: 'email', label: 'البريد الإلكتروني', en: 'Email', weight: 14, exact: 'k.adel88@nilemail.test' },
    { key: 'phone', label: 'رقم الهاتف', en: 'Phone', weight: 12, phone: '01000001147' },
    { key: 'device', label: 'الجهاز المستخدم', en: 'Device', weight: 10, groups: [['xiaomi', 'شاومي', 'شياومي'], ['redmi', 'note 11', 'نوت 11', 'نووت 11']] },
    { key: 'accounts', label: 'الحسابات المرتبطة', en: 'Accounts', weight: 14, accounts: true },
    { key: 'role', label: 'الدور / جهة العمل', en: 'Role', weight: 10, groups: [['نايل تيليكوم', 'nile telecom', 'نايل تيليكم'], ['دعم', 'كول سنتر', 'call center', 'support'], ['ليل', 'night']] },
    { key: 'methodology', label: 'المنهجية', en: 'Methodology', weight: 8, method: true }
  ];

  var ACCOUNTS = [
    { platform: 'forum', names: ['منتدى النيل', 'forum'], handle: 'ghost_line' },
    { platform: 'nabd', names: ['نبض', 'nabd'], handle: 'ghostline' },
    { platform: 'linkd', names: ['linkd', 'لينكد'], handle: 'kadel88' }
  ];
  var DECOYS = [
    { names: ['chatter'], handle: 'ghost_line' }
  ];

  function scoreFindings(findings, hintsUsed) {
    var f = findings || {};
    var results = [];
    var total = 0;

    FIELDS.forEach(function (spec) {
      var answer = String(f[spec.key] || '').trim();
      var credit = 0;
      var note = '';

      if (!answer) {
        credit = 0;
        note = 'مفيش إجابة';
      } else if (spec.exact) {
        credit = norm(answer).replace(/\s/g, '') === norm(spec.exact) ? 1 : 0;
        note = credit ? 'تطابق تام' : 'مش مطابق';
      } else if (spec.phone) {
        var want = digitsOf(spec.phone);
        var got = digitsOf(answer);
        if (got.length > 3 && (got.slice(-9) === want.slice(-9) || got.indexOf(want) > -1)) { credit = 1; note = 'الرقم مطابق بعد التطبيع'; }
        else note = 'الرقم مختلف';
      } else if (spec.accounts) {
        var a = norm(answer);
        var hit = 0;
        ACCOUNTS.forEach(function (acc) {
          var named = acc.names.some(function (n) { return a.indexOf(norm(n)) > -1; });
          var handled = a.indexOf(norm(acc.handle)) > -1;
          if (named || handled) hit++;
        });
        var decoy = DECOYS.some(function (d) {
          return d.names.some(function (n) { return a.indexOf(norm(n)) > -1; }) && a.indexOf(norm(d.handle)) > -1;
        });
        credit = hit / ACCOUNTS.length;
        if (decoy) credit = Math.max(0, credit - 0.34);
        note = hit + '/' + ACCOUNTS.length + ' حسابات صحيحة' + (decoy ? ' · فيه حساب مشابه اتدمج بالغلط' : '');
      } else if (spec.method) {
        var tech = [
          ['exif', 'ميتاداتا', 'metadata', 'الصوره', 'gps'],
          ['هاش', 'hash', 'بحث عكسي', 'reverse'],
          ['رقم', 'هاتف', 'phone', 'تطبيع'],
          ['هاندل', 'username', 'اسم المستخدم', 'اسم مستخدم'],
          ['تسريب', 'breach', 'تسريبات', 'dump'],
          ['خط زمني', 'timeline', 'زمني'],
          ['رسم', 'graph', 'شبكه', 'ربط']
        ];
        var t = groupsHit(answer, tech);
        var cites = (answer.match(/A-0\d/g) || []).filter(function (v, i, arr) { return arr.indexOf(v) === i; }).length;
        credit = Math.min(1, t / 4) * 0.8 + Math.min(1, cites / 3) * 0.2;
        note = t + ' تقنيات مذكورة · ' + cites + ' أثر مُستشهد به';
      } else {
        var g = groupsHit(answer, spec.groups);
        credit = g / spec.groups.length;
        note = g + '/' + spec.groups.length + ' عناصر مطابقة';
      }

      var status = credit >= 0.85 ? 'ok' : (credit >= 0.4 ? 'partial' : 'miss');
      var pts = Math.round(spec.weight * credit);
      total += pts;
      var gt = (window.LAB && window.LAB.debrief ? window.LAB.debrief.filter(function (d) { return d.key === spec.key; })[0] : null) || {};
      results.push({
        key: spec.key, label: spec.label, en: spec.en, weight: spec.weight,
        answer: answer, credit: credit, points: pts, status: status, note: note,
        truth: gt.truth || '', how: gt.how || ''
      });
    });

    var hintPenalty = (hintsUsed || 0) * 5;
    var final = Math.max(0, Math.round(total - hintPenalty));
    var filled = FIELDS.filter(function (s) { return String(f[s.key] || '').trim().length > 1; }).length;
    var grade = final >= 90 ? 'ممتاز (Excellent)' : final >= 75 ? 'جيد جدًا (Very good)' : final >= 60 ? 'جيد (Good)' : 'محتاج مراجعة (Needs review)';

    return {
      fields: results,
      raw: total,
      total: final,
      hintPenalty: hintPenalty,
      hintsUsed: hintsUsed || 0,
      grade: grade,
      correct: results.filter(function (r) { return r.status === 'ok'; }).length,
      partial: results.filter(function (r) { return r.status === 'partial'; }).length,
      missed: results.filter(function (r) { return r.status === 'miss'; }).length,
      completion: { done: filled, total: FIELDS.length },
      note: 'التقييم بيتقارن بالـ ground truth بتاع الحالة: كل حقل له وزن، والتلميحات بتتخصم من الدرجة النهائية.'
    };
  }

  /* ==========================================================
     9. session snapshot (what the tools actually produced)
     ========================================================== */
  var session = {};

  function remember(k, v) { session[k] = v; }
  function get(k) { return session[k]; }

  window.ENGINE = {
    net: {
      request: request,
      fetchBlob: fetchBlob,
      on: onNet,
      log: function () { return NET.log.slice(); },
      clear: function () {
        NET.log = [];
        NET.requests = 0;
        NET.bytes = 0;
        NET.refused = 0;
        notify();
      },
      stats: function () {
        return {
          requests: NET.requests, bytes: NET.bytes, refused: NET.refused,
          pending: NET.pending, gap: NET.gap, human: human
        };
      },
      human: human
    },
    exif: { parse: parseExif, run: runExif },
    hash: { dhash: dhash, similarity: similarity, reverse: reverseSearch, buildIndex: buildIndex },
    phone: { normalize: phoneNormalize, lookup: carrierLookup },
    parse: { profile: parseProfile, table: parseTable, nabdPost: parseNabdPost },
    pivot: pivot,
    breach: breach,
    timeline: timeline,
    score: scoreFindings,
    used: used,
    markUsed: markUsed,
    session: { remember: remember, get: get, all: function () { return session; } },
    places: PLACES
  };
})();
