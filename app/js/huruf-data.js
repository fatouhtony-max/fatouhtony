export const HURUF = {
  "module": {
    "id": "arabic-letters-cinema-28",
    "title": "الحروف الهجائية العربية (28 حرفًا)",
    "subtitle": "وحدة تعليمية سينمائية للأطفال",
    "locale": "ar-SA",
    "direction": "rtl",
    "totalLetters": 28,
    "cinemaDefaults": {
      "defaultLighting": "night-calm",
      "lightingOptions": ["night-calm", "warm-gold", "twilight"],
      "autoPlayIntervalMs": 4500,
      "speechLocale": "ar-SA",
      "keyboardShortcuts": {
        "prev": "ArrowRight",
        "next": "ArrowLeft",
        "speak": "Space",
        "exitCinema": "Escape"
      }
    }
  },
  "similarityGroups": [
    {
      "id": "dish-dots",
      "title": "مجموعة الصحن والنقاط",
      "letters": ["ب", "ت", "ث"],
      "rule": "نفس القاعدة؛ الفرق في العدد والمكان (نقطة تحت، نقطتان فوق، ثلاث نقاط فوق)."
    },
    {
      "id": "mountain-shadow",
      "title": "مجموعة الجبل والظل",
      "letters": ["ج", "ح", "خ"],
      "rule": "ح خالية، ج في بطنها نقطة، خ فوق رأسها نقطة."
    },
    {
      "id": "waves",
      "title": "مجموعة الأمواج",
      "letters": ["س", "ش"],
      "rule": "س بدون نقاط، ش بثلاث نقاط."
    },
    {
      "id": "dome",
      "title": "مجموعة القبة",
      "letters": ["ص", "ض"],
      "rule": "ص بدون نقاط، ض بنقطة."
    },
    {
      "id": "flag",
      "title": "مجموعة العلم",
      "letters": ["ط", "ظ"],
      "rule": "ط بدون نقاط، ظ بنقطة."
    },
    {
      "id": "crescent",
      "title": "مجموعة الهلال",
      "letters": ["ع", "غ"],
      "rule": "ع بدون نقاط، غ بنقطة."
    },
    {
      "id": "eyes",
      "title": "مجموعة العيون",
      "letters": ["ف", "ق"],
      "rule": "ف بنقطة واحدة ورقبة قصيرة، ق بنقطتين وعمق تحت السطر."
    },
    {
      "id": "disconnected",
      "title": "الحروف المنفصلة",
      "letters": ["أ", "د", "ذ", "ر", "ز", "و"],
      "rule": "لا تتصل بما بعدها."
    }
  ],
  "goldenRules": [
    {
      "id": "short-vs-long",
      "title": "الفرق بين الحركة والمد",
      "summary": "الفتحة صوت قصير، والمد بالألف صوت طويل يمدّ الحرف ضعفين."
    },
    {
      "id": "taa-vs-haa",
      "title": "التاء المربوطة والهاء",
      "summary": "اختبرها بالوصل والتنوين؛ «مَدْرَسَةٌ» تظهر تاءً، و«كِتَابُهُ» تبقى هاءً."
    },
    {
      "id": "writing-path",
      "title": "القاعدة البصرية في الكتابة",
      "summary": "ابدأ دائمًا من نقطة البداية المحددة واتبع السطر الأفقي دون قفزات عشوائية."
    }
  ],
  "letters": [
    {
      "order": 1,
      "id": "alif",
      "glyph": "أ",
      "name": "ألف",
      "lamType": "moon",
      "isConnector": false,
      "similarityGroupId": "disconnected",
      "cinemaScene": {
        "hook": "أرنب يقفز في الحديقة.",
        "lightingHint": "warm-gold",
        "stageCue": "يبدأ المشهد بظهور الألف والهمزة في منتصف المسرح ثم قفزة صوتية واضحة."
      },
      "forms": {
        "isolated": "أ",
        "initial": "أَـ",
        "medial": "ـأـ",
        "final": "ـأ"
      },
      "vowels": {
        "fatha": { "mark": "أَ", "example": "أَسَد" },
        "damma": { "mark": "أُ", "example": "أُذُن" },
        "kasra": { "mark": "إِ", "example": "إِبْرَة" },
        "sukoon": { "mark": "أْ", "example": "رَأْس" }
      },
      "longVowels": {
        "alif": { "mark": "آ", "example": "آمَال" },
        "waw": { "mark": "أُو", "example": "أُوتَار" },
        "ya": { "mark": "أِي", "example": "إِيمَان" }
      }
    },
    {
      "order": 2,
      "id": "baa",
      "glyph": "ب",
      "name": "باء",
      "lamType": "moon",
      "isConnector": true,
      "similarityGroupId": "dish-dots",
      "cinemaScene": {
        "hook": "بالون يطير بنقطة واحدة تحته.",
        "lightingHint": "night-calm",
        "stageCue": "تضيء النقطة أسفل الصحن أولًا ثم يرتفع البالون مع نطق الباء."
      },
      "forms": {
        "isolated": "ب",
        "initial": "بـ",
        "medial": "ـبـ",
        "final": "ـب"
      },
      "vowels": {
        "fatha": { "mark": "بَ", "example": "بَاب" },
        "damma": { "mark": "بُ", "example": "بُرْتُقَال" },
        "kasra": { "mark": "بِ", "example": "بِنْت" },
        "sukoon": { "mark": "بْ", "example": "حَبْل" }
      },
      "longVowels": {
        "alif": { "mark": "بَا", "example": "بَاب" },
        "waw": { "mark": "بُو", "example": "بُومَة" },
        "ya": { "mark": "بِي", "example": "طَبِيب" }
      }
    },
    {
      "order": 3,
      "id": "taa",
      "glyph": "ت",
      "name": "تاء",
      "lamType": "sun",
      "isConnector": true,
      "similarityGroupId": "dish-dots",
      "cinemaScene": {
        "hook": "تفاحة حمراء بنقطتين فوقها.",
        "lightingHint": "warm-gold",
        "stageCue": "تتوهج النقطتان أعلى الصحن كعيني تفاحة مبتسمة."
      },
      "forms": {
        "isolated": "ت",
        "initial": "تـ",
        "medial": "ـتـ",
        "final": "ـت"
      },
      "vowels": {
        "fatha": { "mark": "تَ", "example": "تَمْر" },
        "damma": { "mark": "تُ", "example": "تُفَّاح" },
        "kasra": { "mark": "تِ", "example": "تِمْسَاح" },
        "sukoon": { "mark": "تْ", "example": "بِنْت" }
      },
      "longVowels": {
        "alif": { "mark": "تَا", "example": "كِتَاب" },
        "waw": { "mark": "تُو", "example": "تُوت" },
        "ya": { "mark": "تِي", "example": "تِين" }
      }
    },
    {
      "order": 4,
      "id": "thaa",
      "glyph": "ث",
      "name": "ثاء",
      "lamType": "sun",
      "isConnector": true,
      "similarityGroupId": "dish-dots",
      "cinemaScene": {
        "hook": "ثعلب ماكر بثلاث نقاط فوقه.",
        "lightingHint": "twilight",
        "stageCue": "تظهر النقاط الثلاث بالتتابع لتذكير الطفل بإخراج طرف اللسان."
      },
      "forms": {
        "isolated": "ث",
        "initial": "ثـ",
        "medial": "ـثـ",
        "final": "ـث"
      },
      "vowels": {
        "fatha": { "mark": "ثَ", "example": "ثَعْلَب" },
        "damma": { "mark": "ثُ", "example": "ثُعْبَان" },
        "kasra": { "mark": "ثِ", "example": "ثِيَاب" },
        "sukoon": { "mark": "ثْ", "example": "مِثْل" }
      },
      "longVowels": {
        "alif": { "mark": "ثَا", "example": "مِثَال" },
        "waw": { "mark": "ثُو", "example": "ثُوم" },
        "ya": { "mark": "ثِي", "example": "كَثِير" }
      }
    },
    {
      "order": 5,
      "id": "jeem",
      "glyph": "ج",
      "name": "جيم",
      "lamType": "moon",
      "isConnector": true,
      "similarityGroupId": "mountain-shadow",
      "cinemaScene": {
        "hook": "جمل يحمل نجمة في بطنه.",
        "lightingHint": "warm-gold",
        "stageCue": "تنزل النقطة إلى بطن الجيم لتثبيت موقعها البصري."
      },
      "forms": {
        "isolated": "ج",
        "initial": "جـ",
        "medial": "ـجـ",
        "final": "ـج"
      },
      "vowels": {
        "fatha": { "mark": "جَ", "example": "جَمَل" },
        "damma": { "mark": "جُ", "example": "جُبْن" },
        "kasra": { "mark": "جِ", "example": "جِسْر" },
        "sukoon": { "mark": "جْ", "example": "فَجْر" }
      },
      "longVowels": {
        "alif": { "mark": "جَا", "example": "دَجَاج" },
        "waw": { "mark": "جُو", "example": "نُجُوم" },
        "ya": { "mark": "جِي", "example": "عَجِيب" }
      }
    },
    {
      "order": 6,
      "id": "haa-major",
      "glyph": "ح",
      "name": "حاء",
      "lamType": "moon",
      "isConnector": true,
      "similarityGroupId": "mountain-shadow",
      "cinemaScene": {
        "hook": "حصان سريع بلا نقاط.",
        "lightingHint": "night-calm",
        "stageCue": "يمر الحصان على السطر بصفاء دون أي نقطة تعيقه."
      },
      "forms": {
        "isolated": "ح",
        "initial": "حـ",
        "medial": "ـحـ",
        "final": "ـح"
      },
      "vowels": {
        "fatha": { "mark": "حَ", "example": "حَدِيقَة" },
        "damma": { "mark": "حُ", "example": "حُوت" },
        "kasra": { "mark": "حِ", "example": "حِذَاء" },
        "sukoon": { "mark": "حْ", "example": "بَحْر" }
      },
      "longVowels": {
        "alif": { "mark": "حَا", "example": "تُفَّاح" },
        "waw": { "mark": "حُو", "example": "حُوت" },
        "ya": { "mark": "حِي", "example": "حِيتَان" }
      }
    },
    {
      "order": 7,
      "id": "khaa",
      "glyph": "خ",
      "name": "خاء",
      "lamType": "moon",
      "isConnector": true,
      "similarityGroupId": "mountain-shadow",
      "cinemaScene": {
        "hook": "خبز دافئ وفوقه نقطة.",
        "lightingHint": "warm-gold",
        "stageCue": "تسطع النقطة فوق الخاء كأنها بخار دافئ يتصاعد."
      },
      "forms": {
        "isolated": "خ",
        "initial": "خـ",
        "medial": "ـخـ",
        "final": "ـخ"
      },
      "vowels": {
        "fatha": { "mark": "خَ", "example": "خَرُوف" },
        "damma": { "mark": "خُ", "example": "خُضَار" },
        "kasra": { "mark": "خِ", "example": "خِيَام" },
        "sukoon": { "mark": "خْ", "example": "نَخْل" }
      },
      "longVowels": {
        "alif": { "mark": "خَا", "example": "خَاتَم" },
        "waw": { "mark": "خُو", "example": "خُوخ" },
        "ya": { "mark": "خِي", "example": "نَخِيل" }
      }
    },
    {
      "order": 8,
      "id": "dal",
      "glyph": "د",
      "name": "دال",
      "lamType": "sun",
      "isConnector": false,
      "similarityGroupId": "disconnected",
      "cinemaScene": {
        "hook": "دراجة تقف عند خط البداية (لا تتصل بما بعدها).",
        "lightingHint": "night-calm",
        "stageCue": "تتوقف إشارة الاتصال بعد الدال ليلاحظ الطفل انفصالها."
      },
      "forms": {
        "isolated": "د",
        "initial": "د",
        "medial": "ـد",
        "final": "ـد"
      },
      "vowels": {
        "fatha": { "mark": "دَ", "example": "دَرَّاجَة" },
        "damma": { "mark": "دُ", "example": "دُبّ" },
        "kasra": { "mark": "دِ", "example": "دِيك" },
        "sukoon": { "mark": "دْ", "example": "بَدْر" }
      },
      "longVowels": {
        "alif": { "mark": "دَا", "example": "دَار" },
        "waw": { "mark": "دُو", "example": "دُودَة" },
        "ya": { "mark": "دِي", "example": "حَدِيقَة" }
      }
    },
    {
      "order": 9,
      "id": "dhal",
      "glyph": "ذ",
      "name": "ذال",
      "lamType": "sun",
      "isConnector": false,
      "similarityGroupId": "disconnected",
      "cinemaScene": {
        "hook": "ذئب يلمح نقطة فوقه (لا تتصل بما بعدها).",
        "lightingHint": "twilight",
        "stageCue": "تومض النقطة فوق الدال لتتحول إلى ذال منفصلة."
      },
      "forms": {
        "isolated": "ذ",
        "initial": "ذ",
        "medial": "ـذ",
        "final": "ـذ"
      },
      "vowels": {
        "fatha": { "mark": "ذَ", "example": "ذَهَب" },
        "damma": { "mark": "ذُ", "example": "ذُبَابَة" },
        "kasra": { "mark": "ذِ", "example": "ذِرَاع" },
        "sukoon": { "mark": "ذْ", "example": "جِذْع" }
      },
      "longVowels": {
        "alif": { "mark": "ذَا", "example": "أُسْتَاذ" },
        "waw": { "mark": "ذُو", "example": "جُذُور" },
        "ya": { "mark": "ذِي", "example": "لَذِيذ" }
      }
    },
    {
      "order": 10,
      "id": "raa",
      "glyph": "ر",
      "name": "راء",
      "lamType": "sun",
      "isConnector": false,
      "similarityGroupId": "disconnected",
      "cinemaScene": {
        "hook": "رمانة تنزلق على السطر (لا تتصل بما بعدها).",
        "lightingHint": "warm-gold",
        "stageCue": "ينزلق ذيل الراء تحت السطر مع إيقاف الربط اللاحق."
      },
      "forms": {
        "isolated": "ر",
        "initial": "ر",
        "medial": "ـر",
        "final": "ـر"
      },
      "vowels": {
        "fatha": { "mark": "رَ", "example": "رُمَّان" },
        "damma": { "mark": "رُ", "example": "رُكْبَة" },
        "kasra": { "mark": "رِ", "example": "رِسَالَة" },
        "sukoon": { "mark": "رْ", "example": "بَرْق" }
      },
      "longVowels": {
        "alif": { "mark": "رَا", "example": "فَرَاشَة" },
        "waw": { "mark": "رُو", "example": "سُرُور" },
        "ya": { "mark": "رِي", "example": "سَرِير" }
      }
    },
    {
      "order": 11,
      "id": "zay",
      "glyph": "ز",
      "name": "زاي",
      "lamType": "sun",
      "isConnector": false,
      "similarityGroupId": "disconnected",
      "cinemaScene": {
        "hook": "زهرة تبتسم وفوقها نقطة (لا تتصل بما بعدها).",
        "lightingHint": "night-calm",
        "stageCue": "تظهر النقطة فوق الراء لتصبح زايًا مضيئة."
      },
      "forms": {
        "isolated": "ز",
        "initial": "ز",
        "medial": "ـز",
        "final": "ـز"
      },
      "vowels": {
        "fatha": { "mark": "زَ", "example": "زَهْرَة" },
        "damma": { "mark": "زُ", "example": "زُجَاج" },
        "kasra": { "mark": "زِ", "example": "زِرّ" },
        "sukoon": { "mark": "زْ", "example": "مَزْرَعَة" }
      },
      "longVowels": {
        "alif": { "mark": "زَا", "example": "غَزَال" },
        "waw": { "mark": "زُو", "example": "زُورَق" },
        "ya": { "mark": "زِي", "example": "حَزِين" }
      }
    },
    {
      "order": 12,
      "id": "seen",
      "glyph": "س",
      "name": "سين",
      "lamType": "sun",
      "isConnector": true,
      "similarityGroupId": "waves",
      "cinemaScene": {
        "hook": "سمكة تسبح بين ثلاث موجات هادئة.",
        "lightingHint": "night-calm",
        "stageCue": "تتموج الأسنان الثلاثة بلطف دون نقاط."
      },
      "forms": {
        "isolated": "س",
        "initial": "سـ",
        "medial": "ـسـ",
        "final": "ـس"
      },
      "vowels": {
        "fatha": { "mark": "سَ", "example": "سَمَك" },
        "damma": { "mark": "سُ", "example": "سُحُب" },
        "kasra": { "mark": "سِ", "example": "سِنْجَاب" },
        "sukoon": { "mark": "سْ", "example": "شَمْس" }
      },
      "longVowels": {
        "alif": { "mark": "سَا", "example": "لِسَان" },
        "waw": { "mark": "سُو", "example": "سُور" },
        "ya": { "mark": "سِي", "example": "عَصِير" }
      }
    },
    {
      "order": 13,
      "id": "sheen",
      "glyph": "ش",
      "name": "شين",
      "lamType": "sun",
      "isConnector": true,
      "similarityGroupId": "waves",
      "cinemaScene": {
        "hook": "شمس مشرقة بثلاث نقاط تتلألأ.",
        "lightingHint": "warm-gold",
        "stageCue": "تشتعل النقاط الثلاث فوق الأمواج مع صوت الشين."
      },
      "forms": {
        "isolated": "ش",
        "initial": "شـ",
        "medial": "ـشـ",
        "final": "ـش"
      },
      "vowels": {
        "fatha": { "mark": "شَ", "example": "شَمْس" },
        "damma": { "mark": "شُ", "example": "شُرْطِي" },
        "kasra": { "mark": "شِ", "example": "شِتَاء" },
        "sukoon": { "mark": "شْ", "example": "عُشّ" }
      },
      "longVowels": {
        "alif": { "mark": "شَا", "example": "شَارِع" },
        "waw": { "mark": "شُو", "example": "قُشُور" },
        "ya": { "mark": "شِي", "example": "نَشِيد" }
      }
    },
    {
      "order": 14,
      "id": "saad",
      "glyph": "ص",
      "name": "صاد",
      "lamType": "sun",
      "isConnector": true,
      "similarityGroupId": "dome",
      "cinemaScene": {
        "hook": "صاروخ ينطلق بقبة صافية.",
        "lightingHint": "twilight",
        "stageCue": "تبرز القبة المفخمة مع صوت تفخيم واضح."
      },
      "forms": {
        "isolated": "ص",
        "initial": "صـ",
        "medial": "ـصـ",
        "final": "ـص"
      },
      "vowels": {
        "fatha": { "mark": "صَ", "example": "صَارُوخ" },
        "damma": { "mark": "صُ", "example": "صُنْدُوق" },
        "kasra": { "mark": "صِ", "example": "صِنِّيَّة" },
        "sukoon": { "mark": "صْ", "example": "قَصْر" }
      },
      "longVowels": {
        "alif": { "mark": "صَا", "example": "صَابُون" },
        "waw": { "mark": "صُو", "example": "صُورَة" },
        "ya": { "mark": "صِي", "example": "رَصِيف" }
      }
    },
    {
      "order": 15,
      "id": "daad",
      "glyph": "ض",
      "name": "ضاد",
      "lamType": "sun",
      "isConnector": true,
      "similarityGroupId": "dome",
      "cinemaScene": {
        "hook": "ضفدع يقفز بنقطة تميّز لغة الضاد.",
        "lightingHint": "warm-gold",
        "stageCue": "تضيء نقطة الضاد كشارة فخر بحرف العربية المميز."
      },
      "forms": {
        "isolated": "ض",
        "initial": "ضـ",
        "medial": "ـضـ",
        "final": "ـض"
      },
      "vowels": {
        "fatha": { "mark": "ضَ", "example": "ضَوْء" },
        "damma": { "mark": "ضُ", "example": "ضُيُوف" },
        "kasra": { "mark": "ضِ", "example": "ضِلْع" },
        "sukoon": { "mark": "ضْ", "example": "أَرْض" }
      },
      "longVowels": {
        "alif": { "mark": "ضَا", "example": "بَيْضَاء" },
        "waw": { "mark": "ضُو", "example": "وُضُوء" },
        "ya": { "mark": "ضِي", "example": "مُضِيء" }
      }
    },
    {
      "order": 16,
      "id": "taa-emphatic",
      "glyph": "ط",
      "name": "طاء",
      "lamType": "sun",
      "isConnector": true,
      "similarityGroupId": "flag",
      "cinemaScene": {
        "hook": "طائرة تحلق وعصاها مستقيمة.",
        "lightingHint": "night-calm",
        "stageCue": "ترسم القبة أولًا ثم تهبط العصا العمودية بثبات."
      },
      "forms": {
        "isolated": "ط",
        "initial": "طـ",
        "medial": "ـطـ",
        "final": "ـط"
      },
      "vowels": {
        "fatha": { "mark": "طَ", "example": "طَائِرَة" },
        "damma": { "mark": "طُ", "example": "طُيُور" },
        "kasra": { "mark": "طِ", "example": "طِفْل" },
        "sukoon": { "mark": "طْ", "example": "قِطَّة" }
      },
      "longVowels": {
        "alif": { "mark": "طَا", "example": "قِطَار" },
        "waw": { "mark": "طُو", "example": "خُطُوط" },
        "ya": { "mark": "طِي", "example": "بَطِيء" }
      }
    },
    {
      "order": 17,
      "id": "dhaa-emphatic",
      "glyph": "ظ",
      "name": "ظاء",
      "lamType": "sun",
      "isConnector": true,
      "similarityGroupId": "flag",
      "cinemaScene": {
        "hook": "ظبي رشيق يرفع عصاه ونقطته.",
        "lightingHint": "twilight",
        "stageCue": "تظهر النقطة بجانب العصا لتفريق الظاء عن الطاء."
      },
      "forms": {
        "isolated": "ظ",
        "initial": "ظـ",
        "medial": "ـظـ",
        "final": "ـظ"
      },
      "vowels": {
        "fatha": { "mark": "ظَ", "example": "ظَبْي" },
        "damma": { "mark": "ظُ", "example": "ظُفُر" },
        "kasra": { "mark": "ظِ", "example": "ظِلّ" },
        "sukoon": { "mark": "ظْ", "example": "عَظْم" }
      },
      "longVowels": {
        "alif": { "mark": "ظَا", "example": "نَظَّارَة" },
        "waw": { "mark": "ظُو", "example": "مَحْظُوظ" },
        "ya": { "mark": "ظِي", "example": "عَظِيم" }
      }
    },
    {
      "order": 18,
      "id": "ayn",
      "glyph": "ع",
      "name": "عين",
      "lamType": "moon",
      "isConnector": true,
      "similarityGroupId": "crescent",
      "cinemaScene": {
        "hook": "عصفور يغرد على غصن.",
        "lightingHint": "warm-gold",
        "stageCue": "ينحني الهلال الصغير ثم الكبير مع نغمة العين."
      },
      "forms": {
        "isolated": "ع",
        "initial": "عـ",
        "medial": "ـعـ",
        "final": "ـع"
      },
      "vowels": {
        "fatha": { "mark": "عَ", "example": "عَصْفُور" },
        "damma": { "mark": "عُ", "example": "عُشّ" },
        "kasra": { "mark": "عِ", "example": "عِنَب" },
        "sukoon": { "mark": "عْ", "example": "شَمْعَة" }
      },
      "longVowels": {
        "alif": { "mark": "عَا", "example": "عَادِل" },
        "waw": { "mark": "عُو", "example": "عُود" },
        "ya": { "mark": "عِي", "example": "سَعِيد" }
      }
    },
    {
      "order": 19,
      "id": "ghayn",
      "glyph": "غ",
      "name": "غين",
      "lamType": "moon",
      "isConnector": true,
      "similarityGroupId": "crescent",
      "cinemaScene": {
        "hook": "غيمة تمطر ونقطتها في السماء.",
        "lightingHint": "twilight",
        "stageCue": "تتوهج النقطة فوق العين لتتحول إلى غين."
      },
      "forms": {
        "isolated": "غ",
        "initial": "غـ",
        "medial": "ـغـ",
        "final": "ـغ"
      },
      "vowels": {
        "fatha": { "mark": "غَ", "example": "غَيْمَة" },
        "damma": { "mark": "غُ", "example": "غُرَاب" },
        "kasra": { "mark": "غِ", "example": "غِطَاء" },
        "sukoon": { "mark": "غْ", "example": "مَغْرِب" }
      },
      "longVowels": {
        "alif": { "mark": "غَا", "example": "غَابَة" },
        "waw": { "mark": "غُو", "example": "غُروب" },
        "ya": { "mark": "غِي", "example": "صَغِير" }
      }
    },
    {
      "order": 20,
      "id": "faa",
      "glyph": "ف",
      "name": "فاء",
      "lamType": "moon",
      "isConnector": true,
      "similarityGroupId": "eyes",
      "cinemaScene": {
        "hook": "فراشة بأجنحة ونقطة واحدة.",
        "lightingHint": "night-calm",
        "stageCue": "تظهر الرقبة القصيرة على السطر مع نقطة واحدة."
      },
      "forms": {
        "isolated": "ف",
        "initial": "فـ",
        "medial": "ـفـ",
        "final": "ـف"
      },
      "vowels": {
        "fatha": { "mark": "فَ", "example": "فَرَاشَة" },
        "damma": { "mark": "فُ", "example": "فُلّ" },
        "kasra": { "mark": "فِ", "example": "فِيل" },
        "sukoon": { "mark": "فْ", "example": "قُفْل" }
      },
      "longVowels": {
        "alif": { "mark": "فَا", "example": "فَانُوس" },
        "waw": { "mark": "فُو", "example": "عُصْفُور" },
        "ya": { "mark": "فِي", "example": "رَفِيق" }
      }
    },
    {
      "order": 21,
      "id": "qaaf",
      "glyph": "ق",
      "name": "قاف",
      "lamType": "moon",
      "isConnector": true,
      "similarityGroupId": "eyes",
      "cinemaScene": {
        "hook": "قلم يكتب بنقطتين عميقتين.",
        "lightingHint": "warm-gold",
        "stageCue": "يهبط قوس القاف تحت السطر وتضيء نقطتان."
      },
      "forms": {
        "isolated": "ق",
        "initial": "قـ",
        "medial": "ـقـ",
        "final": "ـق"
      },
      "vowels": {
        "fatha": { "mark": "قَ", "example": "قَلَم" },
        "damma": { "mark": "قُ", "example": "قُفْل" },
        "kasra": { "mark": "قِ", "example": "قِطَار" },
        "sukoon": { "mark": "قْ", "example": "صَقْر" }
      },
      "longVowels": {
        "alif": { "mark": "قَا", "example": "قَارِب" },
        "waw": { "mark": "قُو", "example": "نُقُود" },
        "ya": { "mark": "قِي", "example": "دَقِيق" }
      }
    },
    {
      "order": 22,
      "id": "kaaf",
      "glyph": "ك",
      "name": "كاف",
      "lamType": "moon",
      "isConnector": true,
      "similarityGroupId": null,
      "cinemaScene": {
        "hook": "كتاب مفتوح وفي داخله كاف صغيرة.",
        "lightingHint": "night-calm",
        "stageCue": "تتكوّن الكاف بخطوط واضحة ثم تظهر الهمزة المصغرة داخلها."
      },
      "forms": {
        "isolated": "ك",
        "initial": "كـ",
        "medial": "ـكـ",
        "final": "ـك"
      },
      "vowels": {
        "fatha": { "mark": "كَ", "example": "كَلْب" },
        "damma": { "mark": "كُ", "example": "كُرَة" },
        "kasra": { "mark": "كِ", "example": "كِتَاب" },
        "sukoon": { "mark": "كْ", "example": "مَكْتَب" }
      },
      "longVowels": {
        "alif": { "mark": "كَا", "example": "دُكَّان" },
        "waw": { "mark": "كُو", "example": "كُوب" },
        "ya": { "mark": "كِي", "example": "حَكِيم" }
      }
    },
    {
      "order": 23,
      "id": "laam",
      "glyph": "ل",
      "name": "لام",
      "lamType": "sun",
      "isConnector": true,
      "similarityGroupId": null,
      "cinemaScene": {
        "hook": "ليمونة صفراء تضيء السطر.",
        "lightingHint": "warm-gold",
        "stageCue": "تنزل العصا الطويلة وتلتف على السطر مع تنبيه للامين عند التعريف."
      },
      "forms": {
        "isolated": "ل",
        "initial": "لـ",
        "medial": "ـلـ",
        "final": "ـل"
      },
      "vowels": {
        "fatha": { "mark": "لَ", "example": "لَيْمُون" },
        "damma": { "mark": "لُ", "example": "لُعْبَة" },
        "kasra": { "mark": "لِ", "example": "لِسَان" },
        "sukoon": { "mark": "لْ", "example": "قَلْب" }
      },
      "longVowels": {
        "alif": { "mark": "لَا", "example": "هِلَال" },
        "waw": { "mark": "لُو", "example": "بَالُون" },
        "ya": { "mark": "لِي", "example": "جَمِيل" }
      }
    },
    {
      "order": 24,
      "id": "meem",
      "glyph": "م",
      "name": "ميم",
      "lamType": "moon",
      "isConnector": true,
      "similarityGroupId": null,
      "cinemaScene": {
        "hook": "مدرسة تستقبل الطلاب بابتسامة.",
        "lightingHint": "night-calm",
        "stageCue": "تغلق الدائرة الصغيرة ثم ينزل الذيل المستقيم."
      },
      "forms": {
        "isolated": "م",
        "initial": "مـ",
        "medial": "ـمـ",
        "final": "ـم"
      },
      "vowels": {
        "fatha": { "mark": "مَ", "example": "مَدْرَسَة" },
        "damma": { "mark": "مُ", "example": "مُعَلِّم" },
        "kasra": { "mark": "مِ", "example": "مِظَلَّة" },
        "sukoon": { "mark": "مْ", "example": "شَمْس" }
      },
      "longVowels": {
        "alif": { "mark": "مَا", "example": "مَاء" },
        "waw": { "mark": "مُو", "example": "لَيْمُون" },
        "ya": { "mark": "مِي", "example": "تِلْمِيذ" }
      }
    },
    {
      "order": 25,
      "id": "noon",
      "glyph": "ن",
      "name": "نون",
      "lamType": "sun",
      "isConnector": true,
      "similarityGroupId": null,
      "cinemaScene": {
        "hook": "نجمة تلمع في سماء الليل.",
        "lightingHint": "twilight",
        "stageCue": "تتألق النقطة داخل الكأس المنحنية."
      },
      "forms": {
        "isolated": "ن",
        "initial": "نـ",
        "medial": "ـنـ",
        "final": "ـن"
      },
      "vowels": {
        "fatha": { "mark": "نَ", "example": "نَجْم" },
        "damma": { "mark": "نُ", "example": "نُور" },
        "kasra": { "mark": "نِ", "example": "نِظَام" },
        "sukoon": { "mark": "نْ", "example": "بِنْت" }
      },
      "longVowels": {
        "alif": { "mark": "نَا", "example": "مَنَارَة" },
        "waw": { "mark": "نُو", "example": "نُور" },
        "ya": { "mark": "نِي", "example": "أَغَانِي" }
      }
    },
    {
      "order": 26,
      "id": "haa-minor",
      "glyph": "هـ",
      "name": "هاء",
      "lamType": "moon",
      "isConnector": true,
      "similarityGroupId": null,
      "cinemaScene": {
        "hook": "هلال وهواء عليل.",
        "lightingHint": "night-calm",
        "stageCue": "يتحول شكل الهاء حسب الموقع لإبراز مرونتها."
      },
      "forms": {
        "isolated": "هـ",
        "initial": "هـ",
        "medial": "ـهـ",
        "final": "ـه"
      },
      "vowels": {
        "fatha": { "mark": "هَ", "example": "هَوَاء" },
        "damma": { "mark": "هُ", "example": "هُدْهُد" },
        "kasra": { "mark": "هِ", "example": "هِلَال" },
        "sukoon": { "mark": "هْ", "example": "نَهْر" }
      },
      "longVowels": {
        "alif": { "mark": "هَا", "example": "هَاتِف" },
        "waw": { "mark": "هُو", "example": "زُهُور" },
        "ya": { "mark": "هِي", "example": "شَهِيد" }
      }
    },
    {
      "order": 27,
      "id": "waaw",
      "glyph": "و",
      "name": "واو",
      "lamType": "moon",
      "isConnector": false,
      "similarityGroupId": "disconnected",
      "cinemaScene": {
        "hook": "وردة جميلة (لا تتصل بما بعدها).",
        "lightingHint": "warm-gold",
        "stageCue": "تستقر رأس الواو وينزلق ذيلها دون ربط لاحق."
      },
      "forms": {
        "isolated": "و",
        "initial": "و",
        "medial": "ـو",
        "final": "ـو"
      },
      "vowels": {
        "fatha": { "mark": "وَ", "example": "وَرْدَة" },
        "damma": { "mark": "وُ", "example": "وُجُوه" },
        "kasra": { "mark": "وِ", "example": "وِسَادَة" },
        "sukoon": { "mark": "وْ", "example": "حَوْض" }
      },
      "longVowels": {
        "alif": { "mark": "وَا", "example": "وَادٍ" },
        "waw": { "mark": "وُو", "example": "طَاوُوس" },
        "ya": { "mark": "وِي", "example": "قَوِيّ" }
      }
    },
    {
      "order": 28,
      "id": "yaa",
      "glyph": "ي",
      "name": "ياء",
      "lamType": "moon",
      "isConnector": true,
      "similarityGroupId": null,
      "cinemaScene": {
        "hook": "ينبوع ماء صافٍ بنقطتين تحت.",
        "lightingHint": "night-calm",
        "stageCue": "تضيء النقطتان أسفل القوس كقطرات ماء نقية."
      },
      "forms": {
        "isolated": "ي",
        "initial": "يـ",
        "medial": "ـيـ",
        "final": "ـي"
      },
      "vowels": {
        "fatha": { "mark": "يَ", "example": "يَد" },
        "damma": { "mark": "يُ", "example": "يُوسُف" },
        "kasra": { "mark": "يِ", "example": "يَمَامَة" },
        "sukoon": { "mark": "يْ", "example": "بَيْت" }
      },
      "longVowels": {
        "alif": { "mark": "يَا", "example": "خَيَال" },
        "waw": { "mark": "يُو", "example": "طُيُور" },
        "ya": { "mark": "يِي", "example": "عَصِير" }
      }
    }
  ]
};
