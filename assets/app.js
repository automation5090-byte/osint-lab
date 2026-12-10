/* ============================================================
   OSINT Lab - interface prototype logic
   Vanilla JS, no dependencies. Data comes from assets/data.js.
   ============================================================ */

(function () {
  'use strict';

  const C = LAB.case;
  const STORE = 'osintlab.v1';

  /* ---------------- state ---------------- */
  const state = {
    route: 'brief',
    tool: 'exif',
    opened: [],        // artifact ids opened in a tool
    hints: [],         // hint numbers revealed
    findings: {},      // key -> value
    analyst: '',
    graphSel: null,
    mode: 'lab',            // lab | live
    liveFindings: {},
    resTab: 'targets',
    toolState: {}      // per-tool: idle | running | done
  };

  function load() {
    try {
      const raw = localStorage.getItem(STORE);
      if (!raw) return;
      const s = JSON.parse(raw);
      state.opened = Array.isArray(s.opened) ? s.opened : [];
      state.hints = Array.isArray(s.hints) ? s.hints : [];
      state.findings = s.findings && typeof s.findings === 'object' ? s.findings : {};
      state.analyst = typeof s.analyst === 'string' ? s.analyst : '';
      state.mode = s.mode === 'live' ? 'live' : 'lab';
      state.liveFindings = s.liveFindings && typeof s.liveFindings === 'object' ? s.liveFindings : {};
    } catch (e) { /* storage blocked: prototype still works */ }
  }
  function save() {
    try {
      localStorage.setItem(STORE, JSON.stringify({
        opened: state.opened, hints: state.hints,
        findings: state.findings, analyst: state.analyst,
        mode: state.mode, liveFindings: state.liveFindings
      }));
    } catch (e) { /* ignore */ }
  }

  /* ---------------- icons ---------------- */
  const ICONS = {
    brief: '<path d="M6 3h8l4 4v14H6z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M14 3v4h4M9 12h6M9 16h6" stroke="currentColor" stroke-width="1.4"/>',
    tools: '<path d="M4 8h16M4 16h16" stroke="currentColor" stroke-width="1.6"/><circle cx="9" cy="8" r="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="15" cy="16" r="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/>',
    findings: '<path d="M5 4h11l3 3v13H5z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 11l2 2 4-4M8 17h8" stroke="currentColor" stroke-width="1.5" fill="none"/>',
    score: '<circle cx="12" cy="12" r="8.4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 7.6v4.8l3 2" stroke="currentColor" stroke-width="1.6" fill="none"/>',
    report: '<path d="M6 3h9l4 4v14H6z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 12h7M9 16h5M9 8h3" stroke="currentColor" stroke-width="1.4"/>',
    user: '<circle cx="12" cy="8.4" r="3.6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5 20c1.4-3.6 4-5.2 7-5.2s5.6 1.6 7 5.2" fill="none" stroke="currentColor" stroke-width="1.5"/>',
    mail: '<rect x="3" y="6" width="18" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="m4 7.5 8 5.5 8-5.5" fill="none" stroke="currentColor" stroke-width="1.5"/>',
    phone: '<rect x="7" y="3" width="10" height="18" rx="2.4" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10.6 18h2.8" stroke="currentColor" stroke-width="1.6"/>',
    chat: '<path d="M4 5h16v10H9l-5 4z" fill="none" stroke="currentColor" stroke-width="1.5"/>',
    pen: '<path d="M4 20l4-1 9-9-3-3-9 9z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M14 6l3 3" stroke="currentColor" stroke-width="1.5"/>',
    clock: '<circle cx="12" cy="12" r="8.4" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12 7.4V12l3.4 2" fill="none" stroke="currentColor" stroke-width="1.5"/>',
    image: '<rect x="3.5" y="5" width="17" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="9" cy="10" r="1.6" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="m4.5 17 5-4.6 4 3.4 2.6-2.2 3.4 3" fill="none" stroke="currentColor" stroke-width="1.4"/>',
    hash: '<path d="M9 4 7.6 20M16.4 4 15 20M4.6 9h15M4 15h15" stroke="currentColor" stroke-width="1.5" fill="none"/>',
    net: '<circle cx="12" cy="5.6" r="2.2" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="5.6" cy="17" r="2.2" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="18.4" cy="17" r="2.2" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M10.6 7.4 6.8 15M13.4 7.4 17.2 15M7.8 17h8.4" stroke="currentColor" stroke-width="1.3" fill="none"/>',
    print: '<path d="M7 9V4h10v5" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="4" y="9" width="16" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M7 14h10v6H7z" fill="none" stroke="currentColor" stroke-width="1.5"/>',
    arrow: '<path d="M14 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.7"/>',
    check: '<path d="m5 12.5 4.4 4.4L19 7.4" fill="none" stroke="currentColor" stroke-width="2"/>',
    dash: '<path d="M6 12h12" stroke="currentColor" stroke-width="2"/>',
    cross: '<path d="M7 7l10 10M17 7 7 17" stroke="currentColor" stroke-width="2"/>',
    shield: '<path d="M8 1.6 14 4v4.2c0 3.2-2.4 5.4-6 6.2-3.6-.8-6-3-6-6.2V4z" fill="none" stroke="currentColor" stroke-width="1.3"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15.5H6.5A2.5 2.5 0 0 0 4 21z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 7.5h7M8 11h5" stroke="currentColor" stroke-width="1.3"/>',
    terminal: '<rect x="3" y="4.5" width="18" height="15" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="m7.5 10 2.4 2.2-2.4 2.2M12.5 14.6h4" stroke="currentColor" stroke-width="1.5" fill="none"/>',
    copy: '<rect x="8" y="8" width="11" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M15.5 5.5H6.5A1.5 1.5 0 0 0 5 7v9" fill="none" stroke="currentColor" stroke-width="1.4"/>',
    ext: '<path d="M14 4h6v6M20 4l-8 8" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M18 14v5a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 19V7.5A1.5 1.5 0 0 1 5.5 6H10" fill="none" stroke="currentColor" stroke-width="1.5"/>'
  };
  function icon(name, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  /* ---------------- nav ---------------- */
  const NAV = [
    { id: 'brief', ar: 'ملف الحالة', en: 'Case brief', icon: 'brief' },
    { id: 'tools', ar: 'الأدوات', en: 'Tools', icon: 'tools' },
    { id: 'findings', ar: 'النتائج', en: 'Findings', icon: 'findings' },
    { id: 'score', ar: 'التقييم', en: 'Score', icon: 'score' },
    { id: 'report', ar: 'التقرير', en: 'Report', icon: 'report' },
    { id: 'resources', ar: 'مصادر', en: 'Resources', icon: 'book' }
  ];

  const TOOLS = [
    { id: 'exif', ar: 'الميتاداتا', en: 'EXIF', icon: 'image' },
    { id: 'reverse', ar: 'بحث عكسي', en: 'Reverse image', icon: 'hash' },
    { id: 'phone', ar: 'الهاتف', en: 'Phone', icon: 'phone' },
    { id: 'username', ar: 'اسم المستخدم', en: 'Username pivot', icon: 'user' },
    { id: 'breach', ar: 'التسريبات', en: 'Breach', icon: 'mail' },
    { id: 'timeline', ar: 'الخط الزمني', en: 'Timeline', icon: 'clock' },
    { id: 'graph', ar: 'رسم الهوية', en: 'Identity graph', icon: 'net' }
  ];

  /* ---------------- helpers ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // escape + wrap latin runs so mixed Arabic/Latin lines keep their order
  function rich(s) {
    const raw = String(s == null ? '' : s);
    const parts = raw.split(/([A-Za-z][A-Za-z0-9_.@+\-/:%]*)/g);
    return parts.map(function (p, i) {
      if (i % 2 === 1) return '<span class="ltr">' + esc(p) + '</span>';
      return esc(p);
    }).join('');
  }
  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function filledCount() {
    return LAB.findings.filter(function (f) {
      const v = state.findings[f.key];
      return typeof v === 'string' && v.trim().length > 1;
    }).length;
  }

  function toast(msg) {
    let el = $('#toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.setAttribute('role', 'status');
      el.style.cssText = 'position:fixed;inset-inline:0;bottom:calc(76px + env(safe-area-inset-bottom));display:flex;justify-content:center;z-index:90;pointer-events:none';
      document.body.appendChild(el);
    }
    el.innerHTML = '<span style="background:#151C24;color:#F7F5EF;font-size:12.5px;padding:8px 14px;border-radius:999px;box-shadow:0 10px 24px -14px rgba(0,0,0,.6)">' + esc(msg) + '</span>';
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.innerHTML = ''; }, 2200);
  }

  /* ---------------- router ---------------- */
  function go(route, opts) {
    state.route = route;
    if (opts && opts.tool) state.tool = opts.tool;
    if (location.hash !== '#/' + route) {
      location.hash = '#/' + route;
    } else {
      render();
    }
  }

  function readHash() {
    const h = (location.hash || '').replace(/^#\/?/, '');
    const parts = h.split('/').filter(Boolean);
    const known = NAV.map(function (n) { return n.id; });
    if (parts[0] && known.indexOf(parts[0]) > -1) state.route = parts[0];
    if (parts[1] && TOOLS.some(function (t) { return t.id === parts[1]; })) state.tool = parts[1];
  }

  /* ---------------- chrome ---------------- */
  function renderChrome() {
    const chip = $('#caseChip');
    chip.innerHTML = '<span class="dot"></span><b>' + esc(C.code) + '</b><span>' + esc(C.title) + '</span>' +
      '<span class="chip mono" style="padding:2px 6px">' + esc(C.difficulty) + '</span>';

    const done = state.opened.length;
    $('#progressMini').textContent = done + '/' + C.artifacts.length + ' آثار';

    const rail = $('#rail');
    rail.innerHTML = '<div class="rail-title">CASE ' + esc(C.code.split('-')[1]) + '</div>' +
      NAV.map(function (n, i) {
        return '<button data-route="' + n.id + '"' + (state.route === n.id ? ' aria-current="page"' : '') + '>' +
          '<span class="n">' + String(i + 1).padStart(2, '0') + '</span>' +
          '<span class="lb"><b>' + n.ar + '</b><i>' + n.en + '</i></span></button>';
      }).join('') +
      '<div class="rail-foot">' + icon('shield') + ' بيئة معزولة<br><span class="mono" style="font-size:10px">synthetic only</span></div>';

    const tabbar = $('#tabbar');
    tabbar.innerHTML = NAV.map(function (n) {
      return '<button data-route="' + n.id + '"' + (state.route === n.id ? ' aria-current="page"' : '') + '>' +
        icon(n.icon) + '<span>' + n.ar + '</span></button>';
    }).join('');
  }

  /* ---------------- view: brief ---------------- */
  function viewBrief() {
    const opened = state.opened;
    return '' +
      '<div class="card" style="overflow:hidden">' +
        '<div class="brief-hero">' +
          '<div class="eyebrow"><span>CASE FILE · ملف الحالة</span></div>' +
          '<h1 class="h-title">' + esc(C.title) + ' <span class="mono" style="font-size:13px;color:var(--muted);font-weight:400">' + esc(C.titleEn) + '</span></h1>' +
          '<div class="brief-meta">' +
            '<span class="chip mono">' + esc(C.code) + '</span>' +
            '<span class="chip">' + esc(C.difficulty) + '</span>' +
            '<span class="chip">' + esc(C.duration) + '</span>' +
            '<span class="chip ok">' + esc(C.status) + '</span>' +
            '<span class="chip">العميل: ' + esc(C.client) + '</span>' +
          '</div>' +
          '<p class="h-sub" style="margin-top:12px;max-width:70ch">' + rich(C.situation) + '</p>' +
        '</div>' +
        '<div class="card-pad">' +
          '<div class="section-head"><h2>هدف التحقيق (Objective)</h2><span class="en">what to prove</span></div>' +
          '<ul class="objectives">' +
            C.objectives.map(function (o, i) {
              return '<li><span class="num">0' + (i + 1) + '</span><span>' + rich(o) + '</span></li>';
            }).join('') +
          '</ul>' +
        '</div>' +
      '</div>' +

      '<div class="section">' +
        '<div class="section-head"><h2>آثار البداية (Starting artifacts)</h2><span class="en">' + C.artifacts.length + ' items</span></div>' +
        '<div class="artifacts">' +
          C.artifacts.map(function (a) {
            const isOpen = opened.indexOf(a.id) > -1;
            const thumb = a.thumb
              ? '<img src="' + esc(a.thumb) + '" alt="صورة الأثر ' + esc(a.id) + '" loading="lazy">'
              : icon(a.icon || 'brief');
            return '<article class="art">' +
              '<div class="art-thumb">' + thumb + '</div>' +
              '<div class="art-body">' +
                '<div class="art-top"><span class="art-code">' + esc(a.id) + '</span>' +
                  (isOpen ? '<span class="chip ok" style="padding:2px 6px">اتفتح</span>' : '') +
                '</div>' +
                '<div class="art-title">' + rich(a.title) + '</div>' +
                '<div class="art-desc">' + rich(a.desc) + '</div>' +
                '<div class="art-actions">' +
                  '<button class="btn ghost small" data-open-artifact="' + a.id + '" data-tool="' + a.tool + '">افتح في الأداة ' + icon('arrow') + '</button>' +
                '</div>' +
              '</div>' +
            '</article>';
          }).join('') +
        '</div>' +
      '</div>' +

      '<div class="section">' +
        '<div class="section-head"><h2>تلميحات (Hints)</h2><span class="en">' + state.hints.length + '/' + C.hints.length + ' used</span></div>' +
        C.hints.map(function (h) {
          return '<details class="hint"' + (state.hints.indexOf(h.n) > -1 ? ' open' : '') + ' data-hint="' + h.n + '">' +
            '<summary><span class="h-num">HINT 0' + h.n + '</span> تلميح ' + h.n + '<span class="cost">−' + h.cost + ' نقاط</span><span class="chev">' + icon('arrow') + '</span></summary>' +
            '<p>' + rich(h.text) + '</p></details>';
        }).join('') +
        '<p class="note" style="margin-top:10px">' + icon('shield') + '<span><b>التلميحات بتتخصم من الدرجة النهائية.</b> استخدمها لما تقف فعلًا، وسجّل في المنهجية إنك استخدمتها.</span></p>' +
      '</div>' +

      '<div class="section">' +
        '<div class="section-head"><h2>قواعد البيئة (Environment rules)</h2><span class="en">fixed</span></div>' +
        '<div class="card card-pad"><div class="rules">' +
          C.rules.map(function (r) { return '<div>' + icon('check') + '<span>' + rich(r) + '</span></div>'; }).join('') +
        '</div></div>' +
      '</div>';
  }

  /* ---------------- view: tools ---------------- */
  function toolPanel() {
    const t = state.tool;
    if (t === 'exif') return panelExif();
    if (t === 'reverse') return panelReverse();
    if (t === 'phone') return panelPhone();
    if (t === 'username') return panelUsername();
    if (t === 'breach') return panelBreach();
    if (t === 'timeline') return panelTimeline();
    return panelGraph();
  }

  function consoleShell(title, en, body, right) {
    return '<div class="console">' +
      '<div class="console-head"><span class="led"></span>' + esc(en) + ' · ' + esc(title) +
      '<span class="right">' + esc(right || '') + '</span></div>' +
      '<div class="console-body">' + body + '</div></div>';
  }

  function viewTools() {
    const t = state.tool;
    const def = TOOLS.filter(function (x) { return x.id === t; })[0] || TOOLS[0];
    return '' +
      '<div class="eyebrow"><span>TOOLS · الأدوات</span></div>' +
      '<div class="page-head"><h1 class="h-title">' + esc(def.ar) + '</h1><span class="en-chip mono">' + esc(def.en) + '</span></div>' +
      '<p class="h-sub">كل أداة بتشتغل على نفس بيانات الحالة. النتائج هنا محفورة للعرض، والآلية الحقيقية في النسخة القادمة.</p>' +
      '<div class="tooltabs" role="tablist" aria-label="اختيار الأداة">' +
        TOOLS.map(function (x) {
          return '<button role="tab" data-tool="' + x.id + '" aria-selected="' + (x.id === t) + '">' + icon(x.icon) + x.ar + '</button>';
        }).join('') +
      '</div>' +
      toolPanel();
  }

  function panelExif() {
    const e = LAB.exif;
    return consoleShell('استخراج الميتاداتا', 'exif', '' +
      '<p class="tool-intro" style="color:#B9C6D3">اختر أثرًا فيه صورة، والأداة تقرأ كتلة <span class="mono">EXIF</span> من الملف نفسه.</p>' +
      '<div class="field-row">' +
        '<div class="field"><label>الأثر (Artifact)</label>' +
          '<select id="exifFile"><option>A-01 · IMG_20261114_214207.jpg</option><option>A-04 · avatar_crop.jpg (بدون ميتاداتا)</option></select></div>' +
        '<button class="btn" data-run="exif" style="align-self:flex-end">استخراج ' + icon('arrow') + '</button>' +
      '</div>' +
      '<div class="result" id="exifOut">' + exifResult(e) + '</div>');
  }

  function exifResult(e) {
    return '<div class="res-block">' +
      '<div class="res-head"><span class="t">' + esc(e.file) + '</span><span class="chip ok">EXIF سليم</span></div>' +
      '<div class="res-grid">' +
        e.fields.map(function (f) {
          return '<div class="res-row"><span class="k">' + rich(f[0]) + '</span><span class="v"><span class="mono">' + rich(f[1]) + '</span></span></div>';
        }).join('') +
      '</div>' +
      '<div style="margin-top:10px;border:1px solid var(--line);border-radius:9px;overflow:hidden">' +
        '<div style="background:var(--paper-2);padding:7px 10px;font-family:var(--f-mono);font-size:10px;letter-spacing:.1em;color:var(--muted)">GEO · ' + esc(e.geo.lat) + ', ' + esc(e.geo.lng) + '</div>' +
        '<div style="display:grid;grid-template-columns:1fr;gap:4px;padding:10px">' +
          '<div class="res-row"><span class="k">المنطقة</span><span class="v">' + rich(e.geo.district) + '</span></div>' +
          '<div class="res-row"><span class="k">المدينة</span><span class="v">' + rich(e.geo.city) + '</span></div>' +
          '<div class="res-row"><span class="k">الدقة</span><span class="v"><span class="mono">' + esc(e.geo.accuracy) + '</span></span></div>' +
        '</div>' +
      '</div>' +
      '<p class="note" style="margin-top:10px">' + icon('shield') + '<span>' + rich(e.note) + '</span></p>' +
    '</div>';
  }

  function panelReverse() {
    const r = LAB.reverse;
    return consoleShell('بحث عكسي في الفهرس', 'reverse image', '' +
      '<p class="tool-intro" style="color:#B9C6D3">الأداة بتحسب هاش إدراكي (<span class="mono">perceptual hash</span>) وتقارنه بفهرس الصور الوهمي.</p>' +
      '<div class="field-row">' +
        '<div class="field"><label>الصورة (Image)</label><select><option>A-04 · avatar_crop.jpg</option><option>A-01 · IMG_20261114_214207.jpg</option></select></div>' +
        '<button class="btn" data-run="reverse" style="align-self:flex-end">ابحث ' + icon('arrow') + '</button>' +
      '</div>' +
      '<div class="result" id="reverseOut">' + reverseResult(r) + '</div>');
  }

  function reverseResult(r) {
    return '<div class="res-block">' +
      '<div class="res-head"><span class="t">نتيجة الفهرس (index)</span><span class="chip mono">' + esc(r.algorithm) + '</span></div>' +
      '<div class="res-row"><span class="k">بصمة الاستعلام</span><span class="v"><span class="mono">' + esc(r.hash) + '</span></span></div>' +
      '<div style="margin-top:8px">' +
        r.matches.map(function (m) {
          const thumb = m.thumb ? '<img src="' + esc(m.thumb) + '" alt="" loading="lazy">' : '<div class="ph"></div>';
          return '<div class="match">' + thumb +
            '<div style="min-width:0">' +
              '<div style="font-size:12.5px;font-weight:600">' + rich(m.platform) + ' · <span class="mono" style="font-size:11.5px">' + esc(m.handle) + '</span></div>' +
              '<div class="src">' + rich(m.kind) + ' · ' + rich(m.note) + '</div>' +
              '<div class="bar ' + (m.exact ? 'ok' : '') + '"><i style="width:' + m.pct + '%"></i></div>' +
            '</div>' +
            '<div class="pct">' + m.pct + '%' + (m.exact ? ' <span class="chip ok" style="padding:1px 5px;font-size:9.5px">تطابق</span>' : '') + '</div>' +
          '</div>';
        }).join('') +
      '</div>' +
      '<p class="note" style="margin-top:10px">' + icon('shield') + '<span>التطابق فوق 85% يعتبر نفس الصورة. 71% تشابه بصري مش تطابق، ومينفعش عليه دمج حسابين.</span></p>' +
    '</div>';
  }

  function panelPhone() {
    const p = LAB.phone;
    return consoleShell('تطبيع وتحقّق', 'phone', '' +
      '<p class="tool-intro" style="color:#B9C6D3">الأداة بتطبّع الرقم (<span class="mono">normalize</span>)، تتحقق من الصيغة، وتدوّر على المشغّل في قاعدة بيانات وهمية.</p>' +
      '<div class="field-row">' +
        '<div class="field"><label>الرقم (Number)</label><input id="phoneIn" type="text" class="mono" value="' + esc(p.raw) + '" inputmode="tel"></div>' +
        '<button class="btn" data-run="phone" style="align-self:flex-end">تحقّق ' + icon('arrow') + '</button>' +
      '</div>' +
      '<div class="result" id="phoneOut">' + phoneResult(p) + '</div>');
  }

  function phoneResult(p) {
    return '<div class="res-block">' +
      '<div class="res-head"><span class="t">' + esc(p.raw) + '</span>' +
        '<span class="chip ' + (p.valid ? 'ok' : 'bad') + '">' + (p.valid ? 'صيغة صحيحة' : 'صيغة غير صحيحة') + '</span></div>' +
      '<div class="res-grid">' +
        '<div class="res-row"><span class="k">E.164</span><span class="v"><span class="mono">' + esc(p.e164) + '</span></span></div>' +
        '<div class="res-row"><span class="k">محلي</span><span class="v"><span class="mono">' + esc(p.national) + '</span></span></div>' +
        '<div class="res-row"><span class="k">دولي</span><span class="v"><span class="mono">' + esc(p.international) + '</span></span></div>' +
        '<div class="res-row"><span class="k">الدولة</span><span class="v">' + rich(p.country) + ' · <span class="mono">' + esc(p.code) + '</span></span></div>' +
        '<div class="res-row"><span class="k">النوع</span><span class="v">' + esc(p.lineType) + '</span></div>' +
        '<div class="res-row"><span class="k">المشغّل</span><span class="v">' + rich(p.carrier) + '</span></div>' +
        '<div class="res-row"><span class="k">المنطقة</span><span class="v">' + rich(p.region) + '</span></div>' +
      '</div>' +
      '<p class="note" style="margin-top:10px">' + icon('shield') + '<span>' + rich(p.carrierNote) + '</span></p>' +
    '</div>';
  }

  function panelUsername() {
    const u = LAB.username;
    return consoleShell('تتبّع الهاندل', 'username pivot', '' +
      '<p class="tool-intro" style="color:#B9C6D3">طلب واحد لكل منصة على نفس النطاق، والنتيجة بتحمل كود الحالة (<span class="mono">HTTP status</span>) الحقيقي.</p>' +
      '<div class="field-row">' +
        '<div class="field"><label>الهاندل (Handle)</label><input id="userIn" type="text" class="mono" value="' + esc(u.handle) + '"></div>' +
        '<button class="btn" data-run="username" style="align-self:flex-end">ابحث في المنصات ' + icon('arrow') + '</button>' +
      '</div>' +
      '<div class="result" id="userOut">' + usernameResult(u) + '</div>');
  }

  function usernameResult(u) {
    return '<div class="res-block">' +
      '<div class="res-head"><span class="t">5 منصات · <span class="mono">' + esc(u.handle) + '</span></span><span class="chip">' + u.results.filter(function (r) { return r.status === 200; }).length + ' نتيجة 200</span></div>' +
      u.results.map(function (r) {
        const ok = r.status === 200;
        const tagClass = r.tag === 'حساب مختلف' ? 'warn' : (ok ? 'ok' : '');
        return '<div class="platform">' +
          '<div style="min-width:0">' +
            '<div class="pname"><span class="sq">' + esc(r.code || '') + '</span>' + rich(r.platform) +
              ' <span class="chip ' + tagClass + '" style="padding:1px 6px;font-size:10px">' + esc(r.tag) + '</span></div>' +
            '<div class="pdesc">' + rich(r.desc) + '</div>' +
          '</div>' +
          '<span class="chip mono ' + (ok ? 'ok' : 'bad') + '">' + r.status + '</span>' +
        '</div>';
      }).join('') +
      '<p class="note" style="margin-top:10px">' + icon('shield') + '<span>' + rich(u.note) + '</span></p>' +
    '</div>';
  }

  function panelBreach() {
    const b = LAB.breach;
    return consoleShell('بحث في التسريبات', 'breach lookup', '' +
      '<p class="tool-intro" style="color:#B9C6D3">بحث بالبريد في أرشيف تسريبات وهمي. مفيش أي اتصال بأرشيف حقيقي.</p>' +
      '<div class="field-row">' +
        '<div class="field"><label>البريد (Email)</label><input id="breachIn" type="text" class="mono" value="' + esc(b.email) + '"></div>' +
        '<button class="btn" data-run="breach" style="align-self:flex-end">ابحث ' + icon('arrow') + '</button>' +
      '</div>' +
      '<div class="result" id="breachOut">' + breachResult(b) + '</div>');
  }

  function breachResult(b) {
    return b.results.map(function (r) {
      return '<div class="res-block">' +
        '<div class="res-head"><span class="t">' + esc(r.name) + '</span><span class="chip warn">' + esc(r.date) + '</span></div>' +
        '<div class="res-grid">' +
          r.fields.map(function (f) {
            return '<div class="res-row"><span class="k">' + rich(f[0]) + '</span><span class="v"><span class="mono">' + rich(f[1]) + '</span></span></div>';
          }).join('') +
        '</div>' +
        '<div style="margin-top:6px;font-size:11.5px;color:var(--muted)">حجم التسريب: ' + rich(r.records) + '</div>' +
      '</div>';
    }).join('') +
    '<p class="note">' + icon('shield') + '<span>' + rich(b.note) + '</span></p>';
  }

  function panelTimeline() {
    const t = LAB.timeline;
    return consoleShell('ربط زمني', 'timeline correlation', '' +
      '<p class="tool-intro" style="color:#B9C6D3">كل حدث جاي من أثر. الأداة بترتبهم وبتعلّم التعارضات (<span class="mono">conflicts</span>).</p>' +
      '<div class="field-row"><button class="btn" data-run="timeline">رتّب الأحداث ' + icon('arrow') + '</button></div>' +
      '<div class="result"><div class="res-block"><div class="res-head"><span class="t">' + t.events.length + ' أحداث · 1 تعارض</span><span class="chip bad">تحتاج تفسير</span></div>' +
      '<div class="tl">' +
        t.events.map(function (e) {
          return '<div class="tl-item' + (e.conflict ? ' conflict' : '') + '">' +
            '<div class="tl-when mono">' + esc(e.when) + '</div>' +
            '<div class="tl-what">' + rich(e.what) + '</div>' +
            '<div class="tl-src">' + rich(e.src) + '</div>' +
            (e.flag ? '<div class="tl-flag">' + rich(e.flag) + '</div>' : '') +
          '</div>';
        }).join('') +
      '</div></div>' +
      '<p class="note">' + icon('shield') + '<span>' + rich(t.note) + '</span></p></div>');
  }

  function panelGraph() {
    const g = LAB.graph;
    const kindColor = { hub: '#E0A657', account: '#6E93B8', decoy: '#B4685F', identifier: '#7FA07A', evidence: '#9C8AB5', fact: '#C9D5E1' };
    const pos = {};
    g.nodes.forEach(function (n) { pos[n.id] = n; });
    const edges = g.edges.map(function (e) {
      const a = pos[e[0]], b = pos[e[1]];
      if (!a || !b) return '';
      return '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="' + (e[3] ? '#8A6A50' : '#43566A') + '" stroke-width="1.1" stroke-dasharray="' + (e[3] ? '4 4' : '0') + '"/>' +
        '<text class="edge-label" x="' + ((a.x + b.x) / 2) + '" y="' + ((a.y + b.y) / 2 - 4) + '" text-anchor="middle" fill="#7B8B9B" font-size="7.4" font-family="IBM Plex Mono, monospace">' + esc(e[2]) + '</text>';
    }).join('');
    const nodes = g.nodes.map(function (n) {
      const r = n.kind === 'hub' ? 17 : 11;
      return '<g class="gnode' + (state.graphSel === n.id ? ' sel' : '') + '" data-node="' + n.id + '">' +
        '<circle cx="' + n.x + '" cy="' + n.y + '" r="' + r + '" fill="' + (kindColor[n.kind] || '#8FA0B2') + '" fill-opacity="' + (n.kind === 'hub' ? '.95' : '.8') + '" stroke="' + (n.kind === 'decoy' ? '#D89A93' : '#0D131A') + '" stroke-width="1.4" stroke-dasharray="' + (n.kind === 'decoy' ? '3 3' : '0') + '"/>' +
        '<text x="' + n.x + '" y="' + (n.y + r + 11) + '" text-anchor="middle">' + esc(n.label) + '</text>' +
      '</g>';
    }).join('');

    const sel = state.graphSel ? g.nodes.filter(function (n) { return n.id === state.graphSel; })[0] : null;

    return consoleShell('رسم الهوية', 'identity graph', '' +
      '<p class="tool-intro" style="color:#B9C6D3">العقد (<span class="mono">nodes</span>) والأضلاع (<span class="mono">edges</span>) بتتكوّن من اللي الطالب لاقاه فقط. اضغط على أي عقدة.</p>' +
      '<div class="graphwrap">' +
        '<svg viewBox="0 0 600 380" role="img" aria-label="رسم شبكة الهوية">' +
          '<rect x="0" y="0" width="600" height="380" fill="none"/>' + edges + nodes +
        '</svg>' +
        '<div class="glegend">' +
          '<span><i style="background:#E0A657"></i>الحساب المحوري</span>' +
          '<span><i style="background:#6E93B8"></i>حساب</span>' +
          '<span><i style="background:#B4685F"></i>حساب مشتبه فيه</span>' +
          '<span><i style="background:#7FA07A"></i>معرّف</span>' +
          '<span><i style="background:#9C8AB5"></i>دليل</span>' +
        '</div>' +
      '</div>' +
      '<div class="res-block" style="margin-top:10px">' +
        (sel
          ? '<div class="res-head"><span class="t">' + rich(sel.label) + '</span><span class="chip">' + esc(sel.kind) + '</span></div><p style="font-size:12.5px;color:var(--ink-2)">' + rich(sel.detail) + '</p>'
          : '<p style="font-size:12.5px;color:var(--muted)">اضغط على عقدة لعرض الدليل المرتبط بها.</p>') +
      '</div>' +
      '<p class="note" style="margin-top:10px">' + icon('shield') + '<span>' + rich(g.note) + '</span></p>');
  }

  /* ---------------- view: findings ---------------- */
  function modeSwitch() {
    return '<div class="modes" role="tablist" aria-label="وضع العمل">' +
      '<button role="tab" data-mode="lab" aria-selected="' + (state.mode === 'lab') + '">حالة اللاب (Lab)</button>' +
      '<button role="tab" data-mode="live" aria-selected="' + (state.mode === 'live') + '">هدف حقيقي (Live target)</button>' +
      '</div>';
  }

  function viewLiveFindings() {
    const n = LAB.liveFields.filter(function (f) {
      const v = state.liveFindings[f.key];
      return typeof v === 'string' && v.trim().length > 1;
    }).length;
    return '' +
      modeSwitch() +
      '<h1 class="h-title">توثيق هدف حقيقي</h1>' +
      '<p class="h-sub">شغّال على TryHackMe أو OSINT Dojo أو أي تدريب مفتوح؟ سجّل اللي لقيته هنا. التطبيق بيرتبه ويطلّع تقرير، والتقييم الآلي بيقف لأن مفيش ground truth لهدف خارجي.</p>' +
      '<div class="form-grid" style="margin-top:16px">' +
        LAB.liveFields.map(function (f) {
          const v = state.liveFindings[f.key] || '';
          const filled = v.trim().length > 1;
          const isArea = f.type === 'textarea';
          const input = isArea
            ? '<textarea data-lf="' + f.key + '" placeholder="' + esc(f.placeholder) + '">' + esc(v) + '</textarea>'
            : '<input type="text" data-lf="' + f.key + '" value="' + esc(v) + '" placeholder="' + esc(f.placeholder) + '">';
          return '<div class="f-item' + (filled ? ' filled' : '') + '"' + (isArea ? ' style="grid-column:1/-1"' : '') + '>' +
            '<span class="lab">' + esc(f.label) + ' <span class="en">' + esc(f.en) + '</span></span>' +
            input +
            '<span class="help">' + esc(f.help) + '</span>' +
          '</div>';
        }).join('') +
      '</div>' +
      '<div class="savebar">' +
        '<span class="count" id="lfcount">' + n + '/' + LAB.liveFields.length + ' مكتمل</span>' +
        '<button class="btn ghost small" data-lclear="1">تفريغ</button>' +
        '<button class="btn small" data-lsave="1">حفظ ' + icon('check') + '</button>' +
      '</div>' +
      '<p class="note" style="margin-top:14px">' + icon('shield') + '<span><b>الهدف الحقيقي بيتوثّق مش بيتقيّم آليًا.</b> التطبيق مش بيدّعي إنه عنده الإجابة المرجعية لهدف خارجي، وده اللي بيخلي التقرير صادق.</span></p>';
  }

  function viewFindings() {
    if (state.mode === 'live') return viewLiveFindings();
    const n = filledCount();
    return '' +
      modeSwitch() +
      '<h1 class="h-title">تسليم النتائج</h1>' +
      '<p class="h-sub">اكتب اللي تقدر تسنده لدليل. اللي مش متأكد منه سيبه فاضي أو اكتبه كفرضية، التقييم بيفرّق بين الاتنين.</p>' +
      '<div class="form-grid" style="margin-top:16px">' +
        LAB.findings.map(function (f) {
          const v = state.findings[f.key] || '';
          const filled = v.trim().length > 1;
          const input = f.type === 'textarea'
            ? '<textarea data-f="' + f.key + '" placeholder="' + esc(f.placeholder) + '">' + esc(v) + '</textarea>'
            : '<input type="text" data-f="' + f.key + '" value="' + esc(v) + '" placeholder="' + esc(f.placeholder) + '">';
          return '<div class="f-item' + (filled ? ' filled' : '') + '" data-item="' + f.key + '"' + (f.type === 'textarea' ? ' style="grid-column:1/-1"' : '') + '>' +
            '<span class="lab">' + esc(f.label) + ' <span class="en">' + esc(f.en) + '</span></span>' +
            input +
            '<span class="help">' + rich(f.help) + '</span>' +
          '</div>';
        }).join('') +
      '</div>' +
      '<div class="savebar">' +
        '<span class="count" id="fcount">' + n + '/' + LAB.findings.length + ' مكتمل</span>' +
        '<button class="btn ghost small" data-clear="1">تفريغ</button>' +
        '<button class="btn small" data-save="1">حفظ ' + icon('check') + '</button>' +
      '</div>' +
      '<p class="note" style="margin-top:14px">' + icon('shield') + '<span><b>الحفظ محلي على جهازك</b> (localStorage) في النسخة التجريبية. النسخة الكاملة هتحفظ المحاولة وتربطها بالحالة.</span></p>';
  }


  /* ---------------- view: resources (live targets + real commands) ---------------- */
  function viewResources() {
    const tab = state.resTab;
    const tabs = '<div class="tooltabs" role="tablist" aria-label="المصادر">' +
      '<button role="tab" data-restab="targets" aria-selected="' + (tab === 'targets') + '">' + icon('book') + 'أهداف حقيقية</button>' +
      '<button role="tab" data-restab="commands" aria-selected="' + (tab === 'commands') + '">' + icon('terminal') + 'الأوامر الحقيقية</button>' +
      '</div>';
    if (tab === 'commands') return '' +
      '<div class="eyebrow"><span>RESOURCES · مصادر</span></div>' +
      '<div class="page-head"><h1 class="h-title">الأوامر الحقيقية</h1><span class="en-chip mono">Termux / Kali</span></div>' +
      '<p class="h-sub">كل أداة هنا لها أمر جاهز على التيرمكس أو الكالي، ونسخة محلية تشتغل على بيانات اللاب. راجع سطر النطاق (scope) قبل أي أمر.</p>' +
      tabs +
      '<div class="cmds">' + LAB.commands.map(function (c, i) {
        return '<article class="cmd">' +
          '<div class="cmd-head">' + icon(c.icon) + '<b class="mono">' + esc(c.tool) + '</b><span>' + esc(c.ar) + '</span></div>' +
          '<p class="cmd-what">' + rich(c.what) + '</p>' +
          '<div class="code"><span class="code-lbl">الأمر (command)</span><code>' + esc(c.real) + '</code>' +
            '<button class="copy" data-copy="' + i + '" aria-label="نسخ الأمر">' + icon('copy') + '</button></div>' +
          '<div class="code sub"><span class="code-lbl">دفعة (batch)</span><code>' + esc(c.batch) + '</code></div>' +
          '<p class="cmd-lab">' + rich(c.lab) + '</p>' +
          '<p class="cmd-scope">' + icon('shield') + '<span>' + rich(c.scope) + '</span></p>' +
        '</article>';
      }).join('') + '</div>';
    return '' +
      '<div class="eyebrow"><span>RESOURCES · مصادر</span></div>' +
      '<div class="page-head"><h1 class="h-title">أهداف حقيقية</h1><span class="en-chip mono">Live targets</span></div>' +
      '<p class="h-sub">تدريبات مفتوحة على الإنترنت الحقيقي، جانب اللاب الوهمي. اللاب بيتقيّم آليًا، وهنا بتوثّق اللي لقيته وتطلّع تقرير.</p>' +
      tabs +
      '<div class="targets">' + LAB.liveTargets.map(function (t, i) {
        return '<article class="target">' +
          '<div class="target-top"><span class="target-n mono">' + String(i + 1).padStart(2, '0') + '</span>' +
            '<span class="chip ochre">' + esc(t.tag) + '</span>' +
            (i === 0 ? '<span class="chip ok">ابدأ من هنا</span>' : '') + '</div>' +
          '<h3>' + esc(t.name) + '</h3>' +
          '<p>' + rich(t.desc) + '</p>' +
          '<div class="skills">' + t.skills.map(function (s) { return '<span class="chip">' + esc(s) + '</span>'; }).join('') + '</div>' +
          '<p class="target-best">' + rich(t.best) + '</p>' +
          '<a class="btn ghost small" href="' + esc(t.url) + '" target="_blank" rel="noopener noreferrer">افتح المنصة ' + icon('ext') + '</a>' +
        '</article>';
      }).join('') + '</div>' +
      '<p class="note" style="margin-top:12px">' + icon('shield') + '<span><b>الروابط دي لمنصات تدريب حقيقية.</b> اللاب الوهمي جوّه التطبيق منفصل تمامًا عنها، ومفيش أي اتصال بينهم.</span></p>';
  }

  /* ---------------- view: score ---------------- */
  function viewScore() {
    if (state.mode === 'live') {
      return '<div class="eyebrow"><span>SCORE · التقييم</span></div>' +
        '<h1 class="h-title">التقييم الآلي متوقف</h1>' +
        '<div class="card card-pad" style="margin-top:14px">' +
          '<p style="font-size:13.5px;color:var(--ink-2)">إنت في وضع الهدف الحقيقي (Live target). مفيش ground truth لهدف خارجي، فالتطبيق مش هيدّي درجة. اللي بيعمله هنا: يرتّب اللي لقيته ويطلّع تقرير بالمنهجية والأدلة.</p>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
            '<button class="btn" data-route="report">افتح التقرير ' + icon('arrow') + '</button>' +
            '<button class="btn ghost" data-mode="lab">ارجع لحالة اللاب</button>' +
          '</div>' +
        '</div>';
    }
    const s = LAB.score;
    const c = 2 * Math.PI * 54;
    const off = c * (1 - s.total / 100);
    const stIcon = { ok: 'check', partial: 'dash', miss: 'cross' };
    return '' +
      '<div class="eyebrow"><span>SCORE &amp; DEBRIEF · التقييم</span></div>' +
      '<h1 class="h-title">نتيجتك على الحالة</h1>' +
      '<p class="h-sub">' + rich(s.note) + '</p>' +

      '<div class="card card-pad" style="margin-top:16px">' +
        '<div class="score-hero">' +
          '<div class="ring">' +
            '<svg width="132" height="132" viewBox="0 0 132 132">' +
              '<circle cx="66" cy="66" r="54" fill="none" stroke="#E9E5DB" stroke-width="10"/>' +
              '<circle cx="66" cy="66" r="54" fill="none" stroke="#9A5B1B" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/>' +
            '</svg>' +
            '<div class="val"><b>' + s.total + '</b><span>من 100</span></div>' +
          '</div>' +
          '<div>' +
            '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">' +
              '<span class="chip ochre">' + esc(s.grade) + '</span>' +
              '<span class="chip">إنجاز (completion) ' + s.completion.done + '/' + s.completion.total + '</span>' +
              '<span class="chip warn">تلميحات: ' + s.hintsUsed + ' (−' + s.hintPenalty + ')</span>' +
            '</div>' +
            '<div class="score-stats">' +
              '<div class="stat"><b style="color:var(--ok)">' + s.correct + '</b><span>صحيح</span></div>' +
              '<div class="stat"><b style="color:var(--warn)">' + s.partial + '</b><span>جزئي</span></div>' +
              '<div class="stat"><b style="color:var(--bad)">' + s.missed + '</b><span>فايت</span></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="section">' +
        '<div class="section-head"><h2>تفصيل الحقول (Debrief)</h2><span class="en">field by field</span></div>' +
        LAB.debrief.map(function (d) {
          return '<details class="debrief">' +
            '<summary><span class="st ' + d.status + '">' + icon(stIcon[d.status]) + '</span>' +
              '<span>' + esc(d.label) + '</span>' +
              '<span class="ans mono">' + esc(d.answer) + '</span></summary>' +
            '<div class="body">' +
              '<div class="lbl">إجابتك (your answer)</div><p>' + rich(d.answer) + '</p>' +
              '<div class="lbl">الإجابة الصحيحة (ground truth)</div><p>' + rich(d.truth) + '</p>' +
              '<div class="lbl">كيف كان يُلتقط (how it is found)</div><p>' + rich(d.how) + '</p>' +
            '</div>' +
          '</details>';
        }).join('') +
      '</div>' +

      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px">' +
        '<button class="btn" data-route="report">افتح التقرير ' + icon('arrow') + '</button>' +
        '<button class="btn ghost" data-route="findings">رجوع للنتائج</button>' +
      '</div>';
  }

  /* ---------------- view: report ---------------- */

  function viewLiveReport() {
    const today = new Date().toLocaleDateString('ar-EG-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' });
    const rows = LAB.liveFields.map(function (f) {
      const v = state.liveFindings[f.key] || '';
      return '<tr><td>' + esc(f.label) + '</td><td>' + (v.trim() ? rich(v) : '<span style="color:var(--muted)">لم يُكتب</span>') + '</td></tr>';
    }).join('');
    return '' +
      '<div class="noprint" style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;margin-bottom:14px">' +
        '<div class="field" style="flex:1 1 220px"><label>اسم المحلل (Analyst)</label>' +
          '<input type="text" id="analystIn" value="' + esc(state.analyst) + '" placeholder="اكتب اسمك زي ما هيظهر في التقرير"></div>' +
        '<button class="btn" data-print="1">طباعة / PDF ' + icon('print') + '</button>' +
      '</div>' +
      '<div class="report" id="report">' +
        '<div class="report-head">' +
          '<div class="code">OSINT LAB · LIVE TARGET REPORT</div>' +
          '<h1>توثيق هدف حقيقي · Live target</h1>' +
          '<div class="report-meta">' +
            '<div><div class="k">Analyst</div><div>' + esc(state.analyst || 'لم يُكتب') + '</div></div>' +
            '<div><div class="k">Date</div><div>' + esc(today) + '</div></div>' +
            '<div><div class="k">Target</div><div>' + esc(state.liveFindings.l_target || 'لم يُكتب') + '</div></div>' +
            '<div><div class="k">Platform</div><div>' + esc(state.liveFindings.l_platform || 'لم يُكتب') + '</div></div>' +
          '</div>' +
        '</div>' +
        '<h2>1. نطاق العمل (Scope)</h2>' +
        '<p>تحقيق مفتوح على هدف تدريبي عام. مفيش أي بيانات شخصية خاصة اتجمعت، ومفيش أي تفاعل مع الهدف.</p>' +
        '<h2>2. السجل (Record)</h2>' +
        '<table class="rtable"><thead><tr><th>الحقل</th><th>المحتوى</th></tr></thead><tbody>' + rows + '</tbody></table>' +
        '<h2>3. التقييم (Assessment)</h2>' +
        '<p>التقييم الآلي متوقف في وضع الهدف الحقيقي لعدم وجود إجابة مرجعية (ground truth). التقرير يوثّق المسار والأدلة، والمراجعة تكون بشرية.</p>' +
        '<div class="sign"><span>توقيع المحلل: ______________________</span><span class="mono">OSINT Lab · live target</span></div>' +
      '</div>';
  }

  function viewReport() {
    if (state.mode === 'live') return viewLiveReport();
    const s = LAB.score;
    const today = new Date().toLocaleDateString('ar-EG-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' });
    const rows = LAB.debrief.map(function (d) {
      const map = { ok: 'صحيح', partial: 'جزئي', miss: 'فايت' };
      return '<tr><td>' + esc(d.label) + '</td><td>' + rich(d.answer) + '</td><td>' + esc(map[d.status]) + '</td></tr>';
    }).join('');
    const TOOL_AR = { exif: 'الميتاداتا (EXIF)', reverse: 'بحث عكسي (Reverse image)', phone: 'الهاتف (Phone)',
      username: 'اسم المستخدم (Username)', breach: 'التسريبات (Breach)', timeline: 'الخط الزمني (Timeline)',
      findings: 'النتائج (Findings)', graph: 'رسم الهوية (Graph)' };
    const ev = C.artifacts.map(function (a) {
      return '<tr><td class="mono">' + esc(a.id) + '</td><td>' + rich(a.title) + '</td><td>' + esc(TOOL_AR[a.tool] || a.tool) + '</td></tr>';
    }).join('');

    return '' +
      '<div class="noprint" style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;margin-bottom:14px">' +
        '<div class="field" style="flex:1 1 220px"><label>اسم المحلل (Analyst)</label>' +
          '<input type="text" id="analystIn" value="' + esc(state.analyst) + '" placeholder="اكتب اسمك زي ما هيظهر في التقرير"></div>' +
        '<button class="btn" data-print="1">طباعة / PDF ' + icon('print') + '</button>' +
      '</div>' +

      '<div class="report" id="report">' +
        '<div class="report-head">' +
          '<div class="code">OSINT LAB · INVESTIGATION REPORT · ' + esc(C.code) + '</div>' +
          '<h1>' + esc(C.title) + ' · ' + esc(C.titleEn) + '</h1>' +
          '<div class="report-meta">' +
            '<div><div class="k">Analyst</div><div>' + esc(state.analyst || 'لم يُكتب') + '</div></div>' +
            '<div><div class="k">Date</div><div>' + esc(today) + '</div></div>' +
            '<div><div class="k">Case</div><div class="mono">' + esc(C.code) + ' · ' + esc(C.difficulty) + '</div></div>' +
            '<div><div class="k">Scope</div><div>بيئة تدريب معزولة · بيانات وهمية بالكامل</div></div>' +
          '</div>' +
        '</div>' +

        '<h2>1. الملخص (Summary)</h2>' +
        '<p>' + rich(C.situation) + '</p>' +

        '<h2>2. المنهجية (Methodology)</h2>' +
        '<ol>' +
          '<li>استخراج الميتاداتا (EXIF) من صورة الأثر A-01: كاميرا، تاريخ، إحداثيات GPS.</li>' +
          '<li>بحث عكسي بالهاش الإدراكي (perceptual hash) لمطابقة صورة الأفاتار A-04 مع صورة أصلية.</li>' +
          '<li>تتبّع الهاندل (username pivot) على 5 منصات، والفصل بين الحساب الحقيقي والحساب المشابه.</li>' +
          '<li>تطبيع رقم الهاتف (normalize) والتحقق من الصيغة وتحديد المشغّل والمنطقة.</li>' +
          '<li>بحث البريد في أرشيف التسريبات (breach dump) واستخراج الحقول الوصفية.</li>' +
          '<li>ربط زمني (timeline correlation) وتوثيق التعارض بين المصادر.</li>' +
        '</ol>' +

        '<h2>3. الأدلة المستخدمة (Evidence)</h2>' +
        '<table class="rtable"><thead><tr><th>الأثر</th><th>الوصف</th><th>الأداة</th></tr></thead><tbody>' + ev + '</tbody></table>' +

        '<h2>4. النتائج (Findings)</h2>' +
        '<table class="rtable"><thead><tr><th>الحقل</th><th>الإجابة</th><th>الحالة</th></tr></thead><tbody>' + rows + '</tbody></table>' +

        '<h2>5. الملاحظات والقيود (Notes &amp; limitations)</h2>' +
        '<p>كل البيانات في هذا التقرير وهمية، والنطاقات المستخدمة تنتهي بـ .test. تعارض واحد مسجّل بين الميتاداتا ومنشور على Chatter، ولم يُحسم لصالح أي مصدر. الحساب المشابه على Chatter استُبعد لعدم وجود تطابق صورة أو بريد.</p>' +

        '<h2>6. الدرجة (Score)</h2>' +
        '<p><b>' + s.total + '/100</b> · ' + esc(s.grade) + ' · إنجاز ' + s.completion.done + '/' + s.completion.total + ' · تلميحات مستخدمة: ' + s.hintsUsed + ' (−' + s.hintPenalty + ').</p>' +

        '<div class="sign"><span>توقيع المحلل: ______________________</span><span class="mono">OSINT Lab · ' + esc(C.code) + ' · synthetic</span></div>' +
      '</div>';
  }

  /* ---------------- render ---------------- */
  function render() {
    renderChrome();
    const view = $('#view');
    let html = '';
    if (state.route === 'brief') html = viewBrief();
    else if (state.route === 'tools') html = viewTools();
    else if (state.route === 'findings') html = viewFindings();
    else if (state.route === 'score') html = viewScore();
    else if (state.route === 'resources') html = viewResources();
    else html = viewReport();
    view.innerHTML = html;
    document.title = 'OSINT Lab · ' + (NAV.filter(function (n) { return n.id === state.route; })[0] || {}).ar;
    if (state.route === 'report') {
      const a = $('#analystIn');
      if (a) a.addEventListener('input', function () {
        state.analyst = a.value;
        save();
        const cell = $('#report .report-meta div div:nth-child(2)');
        $$('#report .report-meta > div').forEach(function (d) {
          if (d.querySelector('.k') && d.querySelector('.k').textContent === 'Analyst') {
            d.lastElementChild.textContent = state.analyst || 'لم يُكتب';
          }
        });
      });
    }
  }

  /* ---------------- events ---------------- */
  document.addEventListener('click', function (ev) {
    const nav = ev.target.closest('[data-route]');
    if (nav) {
      ev.preventDefault();
      go(nav.getAttribute('data-route'));
      return;
    }
    const art = ev.target.closest('[data-open-artifact]');
    if (art) {
      const id = art.getAttribute('data-open-artifact');
      if (state.opened.indexOf(id) === -1) state.opened.push(id);
      save();
      state.tool = art.getAttribute('data-tool') || 'exif';
      go('tools');
      return;
    }
    const toolTab = ev.target.closest('.tooltabs [data-tool]');
    if (toolTab) {
      const id = toolTab.getAttribute('data-tool');
      if (id) { state.tool = id; go('tools'); }
      return;
    }
    const run = ev.target.closest('[data-run]');
    if (run) {
      const tool = run.getAttribute('data-run');
      run.disabled = true;
      const old = run.innerHTML;
      run.innerHTML = 'جارٍ التنفيذ…';
      setTimeout(function () {
        run.disabled = false;
        run.innerHTML = old;
        toast('تم التنفيذ · ' + tool);
      }, 420);
      return;
    }
    const saveBtn = ev.target.closest('[data-save]');
    if (saveBtn) { save(); toast('تم حفظ النتائج محليًا'); return; }
    const clearBtn = ev.target.closest('[data-clear]');
    if (clearBtn) {
      state.findings = {};
      save(); render(); toast('تم تفريغ النموذج'); return;
    }
    const modeBtn = ev.target.closest('[data-mode]');
    if (modeBtn) { state.mode = modeBtn.getAttribute('data-mode'); save(); render(); return; }
    const resTab = ev.target.closest('[data-restab]');
    if (resTab) { state.resTab = resTab.getAttribute('data-restab'); render(); return; }
    const copyBtn = ev.target.closest('[data-copy]');
    if (copyBtn) {
      const c = LAB.commands[Number(copyBtn.getAttribute('data-copy'))];
      if (c) {
        const text = c.real;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { toast('اتنسخ الأمر'); }, function () { toast('النسخ محتاج إذن من المتصفح'); });
        } else { toast('النسخ مش مدعوم هنا'); }
      }
      return;
    }
    const lsave = ev.target.closest('[data-lsave]');
    if (lsave) { save(); toast('تم حفظ التوثيق محليًا'); return; }
    const lclear = ev.target.closest('[data-lclear]');
    if (lclear) { state.liveFindings = {}; save(); render(); toast('تم تفريغ التوثيق'); return; }
    const printBtn = ev.target.closest('[data-print]');
    if (printBtn) { window.print(); return; }
    const node = ev.target.closest('[data-node]');
    if (node) {
      state.graphSel = node.getAttribute('data-node');
      render();
      return;
    }
  });

  document.addEventListener('input', function (ev) {
    const lf = ev.target.closest('[data-lf]');
    if (lf) {
      state.liveFindings[lf.getAttribute('data-lf')] = lf.value;
      save();
      const item = lf.closest('.f-item');
      if (item) item.classList.toggle('filled', lf.value.trim().length > 1);
      const c2 = $('#lfcount');
      if (c2) {
        const done = LAB.liveFields.filter(function (x) {
          const v = state.liveFindings[x.key];
          return typeof v === 'string' && v.trim().length > 1;
        }).length;
        c2.textContent = done + '/' + LAB.liveFields.length + ' مكتمل';
      }
      return;
    }
    const f = ev.target.closest('[data-f]');
    if (!f) return;
    state.findings[f.getAttribute('data-f')] = f.value;
    save();
    const item = f.closest('.f-item');
    if (item) item.classList.toggle('filled', f.value.trim().length > 1);
    const c = $('#fcount');
    if (c) c.textContent = filledCount() + '/' + LAB.findings.length + ' مكتمل';
  });

  document.addEventListener('toggle', function (ev) {
    const d = ev.target;
    if (d && d.matches && d.matches('details.hint') && d.open) {
      const n = Number(d.getAttribute('data-hint'));
      if (state.hints.indexOf(n) === -1) {
        state.hints.push(n);
        save();
        toast('تلميح ' + n + ' · خصم ' + (C.hints.filter(function (h) { return h.n === n; })[0] || {}).cost + ' نقاط');
      }
    }
  }, true);

  window.addEventListener('hashchange', function () {
    readHash();
    render();
    const v = $('#view');
    if (v) v.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  });

  /* ---------------- boot ---------------- */
  load();
  readHash();
  if (!location.hash) location.hash = '#/brief';
  render();
})();
