/* ============================================================
   OSINT Lab - data for the interface prototype
   Everything here is fabricated. No real person, number, account
   or service appears in this file. Domains use the reserved .test TLD
   and IPs use documentation ranges (203.0.113.0/24, 198.51.100.0/24).
   ============================================================ */

const LAB = {

  meta: {
    version: 'prototype 0.1',
    buildNote: 'آليات حقيقية على بيانات ملفقة: شبكة محاكية داخل التطبيق، EXIF مقروء من الملف، هاش إدراكي، وتقييم مقابل ground truth.',
    synthetic: true
  },

  /* ---------------- case ---------------- */
  case: {
    code: 'CASE-01',
    title: 'شبح المنتدى',
    titleEn: 'Ghost of the Forum',
    difficulty: 'مبتدئ (Beginner)',
    duration: '45–60 دقيقة',
    status: 'مفتوحة (Open)',
    client: 'نايل داتا (NileData)',
    situation: 'شركة «نايل داتا» (NileData) تلقت تسريبًا لمخطط إطلاق منتج قبل موعده، ووصل التسريب من حساب مجهول على منتدى النيل باسم ghost_line. فريق الشركة يعرف المنشور، ومعه صورة نشرها الحساب ولقطات من صفحاته. المطلوب: تحديد الشخص الحقيقي وراء الحساب، بمعلومات يمكن التحقق منها، مع توثيق كل خطوة.',
    objectives: [
      'حدد الاسم الكامل لصاحب الحساب، وليس الهاندل (handle) فقط.',
      'أثبت المدينة الحالية بدليلين مستقلين على الأقل.',
      'اربط الحسابات على المنصات المختلفة، وفرّق بين الحساب الحقيقي والحساب المشابه.',
      'سلّم النتائج (findings) في النموذج، واكتب المنهجية (methodology) خطوة بخطوة.'
    ],
    rules: [
      'كل الأشخاص والأرقام والحسابات هنا ملفقة، وأي تشابه مع شخص حقيقي صدفة غير مقصودة.',
      'كل النطاقات تنتهي بـ .test وهو نطاق محجوز للتدريب، وعناوين IP من نطاقات التوثيق.',
      'لا يوجد اتصال بأي خدمة حقيقية، ولا بحث عكسي على الإنترنت الحقيقي.',
      'الهدف هو المنهجية، مش مطاردة شخص. أي دليل غير مؤكد يُكتب كفرضية (hypothesis).'
    ],
    artifacts: [
      {
        id: 'A-01', type: 'image', tool: 'exif',
        title: 'صورة واجهة مقهى',
        desc: 'نشرها ghost_line في 14 نوفمبر 2026، 3024×4032، الاسم الأصلي IMG_20261114_214207.jpg',
        thumb: '/media/cafe.jpg'
      },
      {
        id: 'A-02', type: 'profile', tool: 'username',
        title: 'لقطة صفحة الحساب',
        desc: 'صفحة ghost_line على منتدى النيل: تاريخ الانضمام، النبذة، عدد المشاركات',
        icon: 'user'
      },
      {
        id: 'A-03', type: 'profile', tool: 'username',
        title: 'نفس الهاندل على منصة تانية',
        desc: 'ghost_line موجود على Chatter بنبذة مختلفة تمامًا ونشاط قديم',
        icon: 'user'
      },
      {
        id: 'A-04', type: 'image', tool: 'reverse',
        title: 'صورة الأفاتار',
        desc: 'صورة الغلاف على Nilegram: مقصوصة 1:1 ومضغوطة، مش الملف الأصلي',
        thumb: '/media/avatar.jpg'
      },
      {
        id: 'A-05', type: 'email', tool: 'breach',
        title: 'بريد إلكتروني في النبذة',
        desc: 'k.adel88@nilemail.test مكتوب في نبذة الحساب على منتدى النيل',
        icon: 'mail'
      },
      {
        id: 'A-06', type: 'phone', tool: 'phone',
        title: 'رقم هاتف في نبذة Linkd',
        desc: 'الرقم مكتوب بصيغة محلية 01000001147 بدون كود الدولة',
        icon: 'phone'
      },
      {
        id: 'A-07', type: 'post', tool: 'timeline',
        title: 'تعليق قديم',
        desc: 'تعليق في 2024 يذكر «شيفت الليل في مركز الاتصالات»',
        icon: 'chat'
      },
      {
        id: 'A-08', type: 'post', tool: 'findings',
        title: 'توقيع في منشور',
        desc: 'آخر سطر في منشور طويل: «ك. عادل»',
        icon: 'pen'
      },
      {
        id: 'A-09', type: 'post', tool: 'timeline',
        title: 'منشور متعارض',
        desc: 'منشور في نفس يوم الصورة يقول إنه في القاهرة، والصورة تقول حاجة تانية',
        icon: 'clock'
      }
    ],
    hints: [
      {
        n: 1, cost: 5,
        text: 'ابدأ من الصورة. الميتاداتا (metadata) بتسجل المكان والزمان بدقة أعلى من أي منشور مكتوب، لأن صاحبها مش بيعدلها في العادة.'
      },
      {
        n: 2, cost: 5,
        text: 'نفس الهاندل على منصتين مش دليل إنه نفس الشخص. قارن الصورة بالهاش (perceptual hash) قبل ما تدمج الحسابين في عقدة واحدة.'
      },
      {
        n: 3, cost: 5,
        text: 'الإيميل اللي في النبذة هو المفتاح: ابحث بيه في التسريبات (breach) وشوف الحقول الوصفية، خصوصًا المدينة وعنوان IP.'
      }
    ]
  },

  /* ---------------- tool results (mock) ---------------- */
  exif: {
    file: 'IMG_20261114_214207.jpg',
    note: 'الصورة اتعاد ضغطها مرة واحدة، وكتلة EXIF سليمة. لو الطالب استخدم نسخة السوشيال ميديا، الميتاداتا بتتشال.',
    fields: [
      ['الكاميرا (Make / Model)', 'Xiaomi / Redmi Note 11'],
      ['العدسة (Lens)', '26mm f/1.8'],
      ['التاريخ (DateTimeOriginal)', '2026-11-14 21:42:07'],
      ['فرق التوقيت (OffsetTime)', '+02:00 (توقيت القاهرة)'],
      ['فتحة العدسة (Aperture)', 'f/1.8'],
      ['سرعة الغالق (Exposure)', '1/15 s'],
      ['الحساسية (ISO)', '3200'],
      ['البرنامج (Software)', 'MIUI 14 camera'],
      ['الإحداثيات (GPS)', '31.2004, 29.9187'],
      ['اتجاه الكاميرا (GPSImgDirection)', '214°'],
      ['الدقة (Dimensions)', '3024 × 4032']
    ],
    geo: {
      lat: 31.2004, lng: 29.9187,
      district: 'منطقة المرسى الغربية (وهمية)',
      city: 'الإسكندرية',
      accuracy: '± 12 م'
    }
  },

  reverse: {
    queryFile: 'avatar_crop.jpg',
    hash: '9f1c3a7e5b2d4f80',
    algorithm: 'dHash 64-bit · Hamming distance',
    matches: [
      {
        pct: 96, platform: 'Nilegram', handle: '@ghostline', kind: 'صورة غلاف',
        note: 'مسافة هامنج 3 بت من 64: نفس الصورة بعد قص وتغيير حجم وضغط',
        thumb: '/media/cafe.jpg', exact: true
      },
      {
        pct: 71, platform: 'Chatter', handle: '@ghostline', kind: 'صورة حساب',
        note: 'مقهى مختلف بنفس الإضاءة: تشابه بصري عالي بدون تطابق',
        thumb: '/media/cafe2.jpg', exact: false
      },
      {
        pct: 43, platform: 'سوق مصر (SouqMisr)', handle: 'إعلان مبوب', kind: 'صورة منتج',
        note: 'تحت حد التطابق (threshold 85%)، تُستبعد',
        thumb: '', exact: false
      }
    ]
  },

  phone: {
    raw: '01000001147',
    valid: true,
    e164: '+201000001147',
    national: '0100 000 1147',
    international: '+20 100 000 1147',
    country: 'مصر (Egypt, EG)',
    code: '+20',
    lineType: 'محمول (Mobile)',
    carrier: 'فودافون مصر (Vodafone Egypt)',
    carrierNote: 'بادئة 010 مسجلة لفودافون في قاعدة المشغلين الوهمية',
    region: 'الإسكندرية (حسب شريحة التسجيل)',
    formats: ['00201000001147', '201000001147', '01000001147', '+20 100 000 1147']
  },

  username: {
    handle: 'ghost_line',
    note: 'كل طلب هنا بيضرب مسار على نفس النطاق ويرجع 200 أو 404 حقيقي من الشبكة المحاكية، والنتيجة بتتقرأ من الـ HTML بـ DOMParser.',
    results: [
      {
        platform: 'منتدى النيل (NileForum)', code: 'NF', status: 200, tag: 'نفس الشخص',
        desc: 'عضو منذ 2024-02-08 · 312 مشاركة · نبذة فيها البريد k.adel88@nilemail.test'
      },
      {
        platform: 'Nilegram', code: 'NG', status: 200, tag: 'نفس الشخص',
        desc: '87 متابع · 41 منشور · الأفاتار هو نفس صورة المقهى'
      },
      {
        platform: 'Chatter', code: 'CH', status: 200, tag: 'حساب مختلف',
        desc: 'نبذة: «كاتب ساخر، القاهرة» · 12 متابع · آخر نشاط 2019 · مفيش تطابق صورة'
      },
      {
        platform: 'Linkd', code: 'LD', status: 404, tag: 'الهاندل غير موجود',
        desc: 'لكن الهاندل kadel88 موجود وفيه نفس البريد والرقم'
      },
      {
        platform: 'Threadbox', code: 'TB', status: 404, tag: 'الهاندل غير موجود',
        desc: 'لا يوجد حساب بهذا الاسم'
      }
    ]
  },

  breach: {
    email: 'k.adel88@nilemail.test',
    note: 'الهاش نفسه مش مهم هنا. المهم الحقول الوصفية (metadata) اللي بتتحفظ مع التسريب.',
    results: [
      {
        name: 'NileForum-2024', date: '2024-03-11', records: '2.4 مليون حساب',
        fields: [
          ['البريد (Email)', 'k.adel88@nilemail.test'],
          ['اسم المستخدم (Username)', 'ghost_line'],
          ['عنوان IP', '203.0.113.47'],
          ['كلمة السر (Hash)', '$2b$12$Qm4t… (bcrypt، غير مكسور)']
        ]
      },
      {
        name: 'SouqMisr-2021', date: '2021-08-02', records: '810 ألف حساب',
        fields: [
          ['البريد (Email)', 'k.adel88@nilemail.test'],
          ['الهاتف (Phone)', '01000001147'],
          ['المدينة (City)', 'الإسكندرية'],
          ['كلمة السر (Hash)', '5f4dcc3b… (MD5)']
        ]
      }
    ]
  },

  timeline: {
    note: 'الخط الزمني بيتبني من اللي الطالب لاقاه. التعارض (conflict) هو أهم سطر هنا.',
    events: [
      { when: '2024-05-19 02:14', what: 'تعليق: «أنا في شيفت الليل في مركز الاتصالات»', src: 'منتدى النيل · ghost_line', conflict: false },
      { when: '2026-11-14 21:42', what: 'التقاط صورة المقهى، الإحداثيات في الإسكندرية', src: 'EXIF · A-01', conflict: false },
      { when: '2026-11-14 22:10', what: 'منشور: «قاعد في القاهرة النهاردة»', src: 'نبض (Nilegram) · ghostline', conflict: true, flag: 'تعارض: الصورة بـ GPS في الإسكندرية قبل المنشور بـ 28 دقيقة. إما المنشور كذب متعمد، أو الحساب بيتدار من أكتر من شخص.' },
      { when: '2026-11-15 00:38', what: 'نشر نفس صورة المقهى كصورة غلاف', src: 'Nilegram · ghostline', conflict: false },
      { when: '2026-11-16 09:12', what: 'إضافة رقم هاتف للنبذة', src: 'Linkd · kadel88', conflict: false },
      { when: '2026-11-20 03:02', what: 'آخر نشاط مسجل', src: 'منتدى النيل · ghost_line', conflict: false }
    ]
  },

  graph: {
    note: 'كل عقدة (node) وكل ضلع (edge) لازم يبقى له دليل. الضلع المنقّط يعني «تشابه بدون إثبات».',
    nodes: [
      { id: 'target', label: 'ghost_line', kind: 'hub', x: 300, y: 180, detail: 'الحساب المحوري: عليه كل الأدلة، ومنه بدأ التحقيق.' },
      { id: 'forum', label: 'NileForum', kind: 'account', x: 130, y: 90, detail: 'عضو منذ 2024، 312 مشاركة، النبذة فيها البريد.' },
      { id: 'gram', label: 'Nilegram', kind: 'account', x: 300, y: 62, detail: 'نفس صورة المقهى كغلاف، تطابق 96%.' },
      { id: 'chatter', label: 'Chatter', kind: 'decoy', x: 470, y: 96, detail: 'نفس الهاندل، نشاط 2019، نبذة مختلفة، بدون تطابق صورة. حساب مختلف.' },
      { id: 'linkd', label: 'kadel88', kind: 'account', x: 486, y: 246, detail: 'حساب Linkd: نفس البريد ونفس الرقم.' },
      { id: 'email', label: 'k.adel88@…test', kind: 'identifier', x: 150, y: 226, detail: 'ظهر في نبذة المنتدى وفي تسريبين.' },
      { id: 'phone', label: '+201000001147', kind: 'identifier', x: 236, y: 300, detail: 'رقم محمول فودافون، مسجل في الإسكندرية.' },
      { id: 'photo', label: 'A-01 صورة', kind: 'evidence', x: 62, y: 176, detail: 'EXIF: Redmi Note 11، 14 نوفمبر 21:42، الإسكندرية.' },
      { id: 'city', label: 'الإسكندرية', kind: 'fact', x: 372, y: 312, detail: 'تأكدت من مصدرين: GPS الصورة وتسريب 2021.' },
      { id: 'breach', label: 'SouqMisr-2021', kind: 'evidence', x: 96, y: 322, detail: 'تسريب فيه البريد والهاتف والمدينة.' }
    ],
    edges: [
      ['target', 'forum', 'نفس الهاندل', false],
      ['target', 'gram', 'نفس الهاندل', false],
      ['target', 'chatter', 'هاندل فقط', true],
      ['target', 'linkd', 'نفس البريد', false],
      ['forum', 'email', 'نبذة', false],
      ['linkd', 'email', 'نبذة', false],
      ['linkd', 'phone', 'نبذة', false],
      ['photo', 'forum', 'نشر الصورة', false],
      ['gram', 'photo', 'تطابق 96%', false],
      ['email', 'breach', 'تسريب', false],
      ['breach', 'city', 'المدينة', false],
      ['photo', 'city', 'GPS', false],
      ['phone', 'city', 'المشغل', true]
    ]
  },


  /* ---------------- live targets (real platforms, opened in a new tab) ---------------- */
  liveTargets: [
    {
      id: 'thm',
      name: 'TryHackMe · OSINT',
      tag: 'أساسي (Core)',
      url: 'https://tryhackme.com/topics/osint',
      desc: 'مسارات تدريب متدرجة على التحقيق المفتوح، من أول بحث عن اسم مستخدم لحد تحليل صورة وميتاداتا داخل غرف معزولة.',
      skills: ['منهجية التحقيق', 'تحليل ميتاداتا', 'تتبع الحسابات', 'كتابة تقرير'],
      best: 'ابدأ من هنا: الغرف مرتبة بمستوى صعوبة واضح، وكل غرفة فيها سؤال وله إجابة مرجعية.'
    },
    {
      id: 'dojo',
      name: 'OSINT Dojo',
      tag: 'مراجع (References)',
      url: 'https://www.osintdojo.com/resources/',
      desc: 'فهرس أدوات ومراجع مرتب حسب مرحلة التحقيق: جمع، تحقق، تحليل، توثيق.',
      skills: ['اختيار الأداة المناسبة', 'التحقق من المصدر', 'بناء workflow'],
      best: 'ارجع له لما تحتاج أداة لخطوة معينة، بدل ما تحفظ قائمة أدوات.'
    },
    {
      id: 'sector035',
      name: 'Sector035 · Quizzes',
      tag: 'تدريب (Practice)',
      url: 'https://quiz.sector035.nl/',
      desc: 'أسئلة أسبوعية قصيرة على صور وحسابات حقيقية منشورة للعامة، مع شرح الحل في نهاية كل سؤال.',
      skills: ['قراءة الصور', 'الربط بين الأدلة', 'الاستنتاج السريع'],
      best: 'أفضل تمرين على مهارة الاستنتاج: كل سؤال بيوريك إزاي كان المفروض تفكر.'
    }
  ],

  /* ---------------- real commands for Termux / Kali ---------------- */
  commands: [
    {
      tool: 'exiftool', ar: 'استخراج الميتاداتا', icon: 'image',
      what: 'قراءة كل حقول EXIF من صورة: الكاميرا، التاريخ، الإحداثيات.',
      real: 'exiftool -a -G1 -s IMG_20261114_214207.jpg',
      batch: 'exiftool -r -csv -DateTimeOriginal -Model -GPSLatitude -GPSLongitude ./photos > exif.csv',
      lab: 'نفس الصورة A-01 في اللاب لها نفس الحقول، فالأمر هيرجع نفس النتيجة.',
      scope: 'آمن: بيقرأ ملف عندك، ومفيش أي طلب على الإنترنت.'
    },
    {
      tool: 'sherlock', ar: 'تتبّع اسم المستخدم', icon: 'user',
      what: 'بيدور على نفس الهاندل في منصات كتير ويرجّع الروابط اللي لقاها.',
      real: 'sherlock ghost_line --timeout 10 --print-found',
      batch: 'sherlock ghost_line -o ghost_line.txt --csv',
      lab: 'في اللاب الـ pivot بيتم على مسارات محلية: curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:8000/dataset/nileforum/users/ghost_line.json',
      scope: 'تحذير: sherlock بيبعت طلبات لمنصات حقيقية. شغّله على هاندل بتملكه إنت فقط، ومتشغّلهوش على هاندل حد تاني.'
    },
    {
      tool: 'holehe', ar: 'فحص البريد', icon: 'mail',
      what: 'بيتحقق من تسجيل بريد في خدمات مختلفة، وبيكشف الحسابات المنسية.',
      real: 'holehe k.adel88@nilemail.test',
      batch: 'holehe --only-used k.adel88@nilemail.test',
      lab: 'في اللاب البحث في التسريبات محلي: grep -ril "k.adel88" ./dataset/breaches/',
      scope: 'تحذير: شغّله على بريدك إنت بس. فحص بريد شخص تاني من غير إذنه مش تدريب.'
    },
    {
      tool: 'theHarvester', ar: 'جمع النطاقات والبريد', icon: 'net',
      what: 'بيلم إيميلات ونطاقات فرعية من مصادر عامة لنطاق معيّن.',
      real: 'theHarvester -d niledata.test -b duckduckgo,bing -l 200 -f report',
      batch: 'theHarvester -d niledata.test -b all -l 500 -f niledata',
      lab: 'النطاق niledata.test نطاق تدريب محجوز، ومفيش له أي وجود حقيقي، فالنتيجة في اللاب جاية من الداتا المحلية.',
      scope: 'استخدمه على نطاق بتدربه (زي .test) أو نطاق شركتك بإذن مكتوب.'
    },
    {
      tool: 'phash', ar: 'البحث العكسي بالصورة', icon: 'hash',
      what: 'حساب بصمة إدراكية للصورة ومقارنتها بفهرس محلي (بدون أي خدمة خارجية).',
      real: 'python3 -c "from PIL import Image; import imagehash; print(imagehash.phash(Image.open(\'avatar_crop.jpg\')))"',
      batch: 'for f in ./index/*.jpg; do echo "$f $(python3 -c "import imagehash,sys;from PIL import Image;print(imagehash.phash(Image.open(sys.argv[1])))" "$f")"; done',
      lab: 'قارن البصمة بمسافة هامنج (Hamming) أقل من 8 بت = نفس الصورة تقريبًا.',
      scope: 'آمن: بيشتغل على ملفات محلية بس، ومفيش رفع لأي خدمة.'
    },
    {
      tool: 'phone', ar: 'تطبيع رقم الهاتف', icon: 'phone',
      what: 'تطبيع الرقم لصيغة E.164 والتحقق من صحته ومعرفة الدولة والمشغّل.',
      real: 'python3 -c "import phonenumbers as p; n=p.parse(\'+201000001147\'); print(p.format_number(n,p.PhoneNumberFormat.E164), p.region_code_for_number(n))"',
      batch: 'pip install phonenumbers  # مرة واحدة، بعدها نفس الأمر لكل رقم',
      lab: 'الرقم 01000001147 في اللاب رقم وهمي، وقاعدة المشغلين محلية.',
      scope: 'آمن: تحويل رياضي محلي. أي lookup لمالك الرقم محتاج تصريح قانوني.'
    }
  ],

  /* ---------------- findings form ---------------- */
  findings: [
    { key: 'name', label: 'الاسم الكامل', en: 'Full name', help: 'الاسم اللي تقدر تسنده لدليل، مش تخمين من الهاندل', type: 'text', placeholder: 'مثال: كريم عادل مصطفى' },
    { key: 'city', label: 'المدينة', en: 'City', help: 'لازم دليلين مستقلين على الأقل', type: 'text', placeholder: 'مثال: الإسكندرية' },
    { key: 'email', label: 'البريد الإلكتروني', en: 'Email', help: 'اكتبه زي ما هو في المصدر', type: 'text', placeholder: 'name@domain.test' },
    { key: 'phone', label: 'رقم الهاتف', en: 'Phone (E.164)', help: 'بصيغة دولية كاملة', type: 'text', placeholder: '+20…' },
    { key: 'device', label: 'الجهاز', en: 'Device', help: 'الماركة والموديل لو متاحين', type: 'text', placeholder: 'مثال: Xiaomi Redmi Note 11' },
    { key: 'accounts', label: 'الحسابات', en: 'Accounts', help: 'منصة + هاندل، وسيّب علامة على الحساب المشكوك فيه', type: 'text', placeholder: 'ghost_line (NileForum), …' },
    { key: 'role', label: 'جهة العمل / الدور', en: 'Employer / role', help: 'من أي أثر؟', type: 'text', placeholder: 'مثال: مركز اتصالات، وردية ليلية' },
    { key: 'methodology', label: 'المنهجية', en: 'Methodology', help: 'اكتب الخطوات بالترتيب، والأداة اللي استخدمتها في كل خطوة', type: 'textarea', placeholder: '1) قرأت EXIF من A-01 …' }
  ],


  liveFields: [
    { key: 'l_target', label: 'الهدف', en: 'Target', help: 'اسم الحساب أو الصورة أو النطاق اللي بتشتغل عليه', placeholder: 'مثال: حساب تجريبي على منصة تدريب' },
    { key: 'l_platform', label: 'المنصة', en: 'Platform', help: 'TryHackMe / OSINT Dojo / Sector035 / غيرهم', placeholder: 'مثال: TryHackMe · غرفة OSINT' },
    { key: 'l_accounts', label: 'الحسابات اللي لقيتها', en: 'Accounts found', help: 'منصة + هاندل + رابط', type: 'textarea', placeholder: 'منصة: هاندل: رابط' },
    { key: 'l_identifiers', label: 'المعرّفات (بريد / رقم)', en: 'Identifiers', help: 'اكتب اللي لقيته فعلًا، وسيّب اللي مش متأكد منه', type: 'textarea', placeholder: 'بريد، رقم، اسم مستخدم' },
    { key: 'l_artifacts', label: 'الأدلة والصور', en: 'Evidence', help: 'صورة، بروفايل، منشور، وأي ميتاداتا استخرجتها', type: 'textarea', placeholder: 'الأثر: الأداة: النتيجة' },
    { key: 'l_method', label: 'الخطوات', en: 'Method', help: 'بالترتيب: أداة ← نتيجة ← استنتاج', type: 'textarea', placeholder: '1) ...' },
    { key: 'l_conclusion', label: 'الاستنتاج', en: 'Conclusion', help: 'اللي تقدر تسنده لدليل، واللي لسه فرضية', type: 'textarea', placeholder: 'مؤكد: ... / فرضية: ...' }
  ],

  /* ---------------- scoring (demo values) ---------------- */
  score: {
    total: 78,
    grade: 'جيد (Good)',
    completion: { done: 6, total: 8 },
    correct: 4, partial: 2, missed: 2,
    hintPenalty: 5,
    hintsUsed: 1,
    note: 'التقييم بيتحسب من إجاباتك مقابل الـ ground truth بتاع الحالة، والتلميحات بتتخصم من الدرجة.'
  },

  debrief: [
    {
      key: 'name', label: 'الاسم الكامل', status: 'ok',
      answer: 'كريم عادل مصطفى', truth: 'كريم عادل مصطفى',
      how: 'توقيع «ك. عادل» في A-08 + البريد k.adel88 في A-05 + اسم «كريم» في منشورات المنتدى. أي جزء لوحده مكنش كفاية.'
    },
    {
      key: 'city', label: 'المدينة', status: 'ok',
      answer: 'الإسكندرية', truth: 'الإسكندرية',
      how: 'دليلين مستقلين: إحداثيات GPS في EXIF الصورة (A-01)، وحقل المدينة في تسريب SouqMisr-2021 (A-05).'
    },
    {
      key: 'email', label: 'البريد الإلكتروني', status: 'ok',
      answer: 'k.adel88@nilemail.test', truth: 'k.adel88@nilemail.test',
      how: 'مكتوب صريح في نبذة المنتدى (A-02)، وأكد ظهوره في تسريبين عبر أداة التسريبات.'
    },
    {
      key: 'phone', label: 'رقم الهاتف', status: 'ok',
      answer: '+201000001147', truth: '+201000001147',
      how: 'الرقم في A-06 بصيغة محلية، وأداة الهاتف حوّلته لصيغة دولية وتحققت من صحته وحددت المشغّل.'
    },
    {
      key: 'device', label: 'الجهاز', status: 'partial',
      answer: 'Xiaomi', truth: 'Xiaomi Redmi Note 11',
      how: 'الماركة وحدها ناقصة. EXIF فيه حقل الموديل كامل: Redmi Note 11. الموديل بيفيد لاحقًا في ربط صور تانية بنفس الجهاز.'
    },
    {
      key: 'accounts', label: 'الحسابات', status: 'partial',
      answer: 'ghost_line (NileForum), ghost_line (Chatter), kadel88 (Linkd)', truth: 'ghost_line (NileForum), ghostline (Nilegram), kadel88 (Linkd) · Chatter حساب مختلف',
      how: 'ضفت حساب Chatter لأنه نفس الهاندل، لكن مفيش تطابق صورة ولا بريد. Nilegram هو الحساب اللي كان ناقص، والتطابق 96% في البحث العكسي هو اللي يثبته.'
    },
    {
      key: 'role', label: 'جهة العمل / الدور', status: 'miss',
      answer: 'لم يُجب', truth: 'مركز اتصالات، وردية ليلية',
      how: 'التعليق في A-07 (2024-05-19 الساعة 02:14) بيقول «شيفت الليل في مركز الاتصالات». توقيت التعليق نفسه بيدعم الفرضية، وده اللي يفسر نشاط الحساب الفجري.'
    },
    {
      key: 'methodology', label: 'المنهجية', status: 'ok',
      answer: '4 خطوات موثقة', truth: '4 خطوات على الأقل، كل خطوة مربوطة بأثر',
      how: 'المنهجية بتتقيّم على الترتيب والربط: أثر ← أداة ← نتيجة ← استنتاج. أي استنتاج بدون أثر يفقد درجة.'
    }
  ]
};

window.LAB = LAB;
