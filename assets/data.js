/* ============================================================
   OSINT Lab - data for the interface prototype
   Everything here is fabricated. No real person, number, account
   or service appears in this file. Domains use the reserved .test TLD
   and IPs use documentation ranges (203.0.113.0/24, 198.51.100.0/24).
   ============================================================ */

const LAB = {

  meta: {
    version: 'prototype 0.1',
    buildNote: 'نسخة واجهة: البيانات محفورة داخل الملف، والآليات الحقيقية (EXIF، الهاش، التقييم) في النسخة القادمة.',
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
        thumb: 'data:image/jpeg;base64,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'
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
        thumb: 'data:image/jpeg;base64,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'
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
        thumb: 'data:image/jpeg;base64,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', exact: true
      },
      {
        pct: 71, platform: 'Chatter', handle: '@ghostline', kind: 'صورة حساب',
        note: 'مقهى مختلف بنفس الإضاءة: تشابه بصري عالي بدون تطابق',
        thumb: 'data:image/jpeg;base64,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', exact: false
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
    note: 'كل طلب هنا بيضرب مسار على نفس النطاق ويرجع 200 أو 404 حقيقي. في النسخة التجريبية النتائج محفورة.',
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
      { when: '2026-11-14 22:10', what: 'منشور: «قاعد في القاهرة النهاردة»', src: 'Chatter · ghost_line', conflict: true, flag: 'تعارض: الصورة بـ GPS في الإسكندرية قبل المنشور بـ 28 دقيقة. إما المنشور كذب متعمد، أو الحساب بيتدار من أكتر من شخص.' },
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
    note: 'الأرقام دي تجريبية للواجهة. التقييم الحقيقي هيقارن إجاباتك بالـ ground truth لكل حالة.'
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
