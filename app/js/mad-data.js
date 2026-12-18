export const MAD = {
  "module": {
    "id": "arabic-long-vowels-cinema",
    "title": "حروف المد الطويلة (ا، و، ي)",
    "subtitle": "وحدة تعليمية سينمائية وتفاعلية للأطفال",
    "locale": "ar-SA",
    "direction": "rtl",
    "totalVowels": 3,
    "cinemaDefaults": {
      "defaultLighting": "warm-gold",
      "lightingOptions": ["night-calm", "warm-gold", "twilight"],
      "autoPlayIntervalMs": 5000,
      "speechLocale": "ar-SA",
      "showSyllableBreakdown": true,
      "keyboardShortcuts": {
        "prev": "ArrowRight",
        "next": "ArrowLeft",
        "speak": "Space",
        "exitCinema": "Escape"
      }
    }
  },
  "storyIntro": {
    "title": "قصة حروف المد الثلاثة",
    "narrative": "في مدينة الأصوات، تسكن ثلاث أخوات يحببن الغناء والامتداد: الألف الممدودة تحب الفتحة، والواو الممدودة تحب الضمة، والياء الممدودة تحب الكسرة. لا يضعن فوق رؤوسهن حركة ولا يقبلن أن يسبقن بحرف مخالف لصوتهن."
  },
  "goldenRules": [
    {
      "id": "no-diacritics-on-mad",
      "title": "حرف المد لا يقبل الحركات",
      "summary": "المد الطويل يكون خاليًا من الفتحة والضمة والكسرة والسكون في موضع المد."
    },
    {
      "id": "matching-vowel",
      "title": "تجانس الحركات (المفتاح الذهبي)",
      "summary": "مدّ الألف يسبقه فتحة، ومدّ الواو تسبقه ضمة، ومدّ الياء تسبقه كسرة."
    },
    {
      "id": "not-at-start",
      "title": "لا يأتي في أول الكلمة",
      "summary": "حرف المد لا يبدأ به الكلام؛ لأنه يحتاج إلى حرف ممدود يسبقه ليمدّ صوته."
    },
    {
      "id": "short-vs-long",
      "title": "الفرق بين الحركة والمد",
      "summary": "الحركة القصيرة نبضة سريعة (بَ)، والمد الطويل امتداد مضاعف (بَا)."
    }
  ],
  "commonPitfalls": [
    {
      "id": "consonant-waw-yaa",
      "title": "الواو والياء الساكنتان غير المديتين",
      "examples": ["بَيْت", "حَوْض", "نَوْم"],
      "explanation": "إذا سبقت الواو أو الياء بفتحة (مثل بَيْت) فهما حرفا لين وليسا مدًا طويلًا."
    },
    {
      "id": "hamza-on-vowel",
      "title": "الهمزة على الألف أو الواو أو الياء",
      "examples": ["سَأَلَ", "مُؤْمِن", "بِئْر"],
      "explanation": "وجود الهمزة يخرج الحرف عن كونه حرف مد خالصًا في هذا الموضع."
    },
    {
      "id": "tanween-confusion",
      "title": "ألف التنوين بالفتح",
      "examples": ["كِتَابًا", "قَلَمًا"],
      "explanation": "الألف في آخر الكلمة المنونة بالفتح تُكتب للرسم والتنوين ولا تُعدّ مدًا طبيعيًا في أصل الكلمة."
    }
  ],
  "vowels": [
    {
      "order": 1,
      "id": "mad-alif",
      "glyph": "ا",
      "name": "المد بالألف",
      "matchingShortVowel": {
        "name": "الفتحة",
        "mark": "ـَ",
        "shortSample": "بَ",
        "longSample": "بَا"
      },
      "conditions": [
        "خالية من الحركات والسكون",
        "يسبقها حرف مفتوح (ممدود بالفتحة)",
        "لا تقع في أول الكلمة"
      ],
      "cinemaScene": {
        "hook": "شعاع شمس يمتد أفقيًا فوق الرمال الدافئة.",
        "lightingHint": "warm-gold",
        "stageCue": "يبدأ الصوت بفتحة قصيرة ثم يمتد شريط ذهبي لقياس زمن المد."
      },
      "examples": [
        {
          "word": "كِتَاب",
          "mamdood": "تَ",
          "syllables": ["كِـ", "تَا", "بُ"],
          "meaning": "شيء نقرأ فيه ونتعلم"
        },
        {
          "word": "بَاب",
          "mamdood": "بَ",
          "syllables": ["بَا", "بُ"],
          "meaning": "مدخل البيت أو الغرفة"
        },
        {
          "word": "فَرَاشَة",
          "mamdood": "رَ",
          "syllables": ["فَـ", "رَا", "شَـ", "ةُ"],
          "meaning": "حشرة ملونة تطير بين الأزهار"
        },
        {
          "word": "قِطَار",
          "mamdood": "طَ",
          "syllables": ["قِـ", "طَا", "رُ"],
          "meaning": "وسيلة نقل تسير على السكة"
        },
        {
          "word": "سَحَاب",
          "mamdood": "حَ",
          "syllables": ["سَـ", "حَا", "بُ"],
          "meaning": "غيم يجمع المطر في السماء"
        }
      ]
    },
    {
      "order": 2,
      "id": "mad-waw",
      "glyph": "و",
      "name": "المد بالواو",
      "matchingShortVowel": {
        "name": "الضمة",
        "mark": "ـُ",
        "shortSample": "نُ",
        "longSample": "نُو"
      },
      "conditions": [
        "خالية من الحركات والسكون",
        "يسبقها حرف مضموم (ممدود بالضمة)",
        "لا تقع في أول الكلمة"
      ],
      "cinemaScene": {
        "hook": "موجة ليلية تستدير وتطيل نغمة الضمة.",
        "lightingHint": "night-calm",
        "stageCue": "تتكون حلقة ضم مضيئة ثم تمتد بهدوء مع إشارة الشفتين."
      },
      "examples": [
        {
          "word": "نُور",
          "mamdood": "نُ",
          "syllables": ["نُو", "رُ"],
          "meaning": "ضوء يبدد الظلام"
        },
        {
          "word": "عُصْفُور",
          "mamdood": "فُ",
          "syllables": ["عُصْـ", "فُو", "رُ"],
          "meaning": "طائر صغير يغرد"
        },
        {
          "word": "زُهُور",
          "mamdood": "هُ",
          "syllables": ["زُ", "هُو", "رُ"],
          "meaning": "ورود جميلة بألوان متعددة"
        },
        {
          "word": "صُنْدُوق",
          "mamdood": "دُ",
          "syllables": ["صُنْـ", "دُو", "قُ"],
          "meaning": "وعاء لحفظ الأشياء"
        },
        {
          "word": "لَيْمُون",
          "mamdood": "مُ",
          "syllables": ["لَيْـ", "مُو", "نُ"],
          "meaning": "فاكهة صفراء حامضة"
        }
      ]
    },
    {
      "order": 3,
      "id": "mad-yaa",
      "glyph": "ي",
      "name": "المد بالياء",
      "matchingShortVowel": {
        "name": "الكسرة",
        "mark": "ـِ",
        "shortSample": "بِ",
        "longSample": "بِي"
      },
      "conditions": [
        "خالية من الحركات والسكون",
        "يسبقها حرف مكسور (ممدود بالكسرة)",
        "لا تقع في أول الكلمة"
      ],
      "cinemaScene": {
        "hook": "جدول ماء صافٍ ينساب تحت السطر بنقطتين.",
        "lightingHint": "twilight",
        "stageCue": "تلمع الكسرة أسفل الحرف ثم يمتد خط الياء بسلاسة."
      },
      "examples": [
        {
          "word": "طَبِيب",
          "mamdood": "بِ",
          "syllables": ["طَـ", "بِي", "بُ"],
          "meaning": "من يعالج المرضى"
        },
        {
          "word": "حَدِيقَة",
          "mamdood": "دِ",
          "syllables": ["حَـ", "دِيـ", "قَـ", "ةُ"],
          "meaning": "مكان واسع مليء بالأشجار"
        },
        {
          "word": "عَصِير",
          "mamdood": "صِ",
          "syllables": ["عَـ", "صِي", "رُ"],
          "meaning": "مشروب طبيعي من الفاكهة"
        },
        {
          "word": "سَرِير",
          "mamdood": "رِ",
          "syllables": ["سَـ", "رِي", "رُ"],
          "meaning": "مكان مريح للنوم"
        },
        {
          "word": "نَشِيد",
          "mamdood": "شِ",
          "syllables": ["نَـ", "شِي", "دُ"],
          "meaning": "أغنية تعليمية جميلة"
        }
      ]
    }
  ],
  "comparisons": [
    {
      "pair": ["بَ", "بَا"],
      "type": "fatha-vs-alif",
      "tip": "الفرق في زمن النطق؛ الأولى خاطفة والثانية ممدودة."
    },
    {
      "pair": ["نُ", "نُو"],
      "type": "damma-vs-waw",
      "tip": "حافظ على ضم الشفتين طوال فترة المد."
    },
    {
      "pair": ["بِ", "بِي"],
      "type": "kasra-vs-yaa",
      "tip": "أبقِ نغمة الكسر ممتدة دون قطع."
    }
  ],
  "interactiveGames": [
    {
      "id": "stretch-meter",
      "title": "مقياس المد (قصير أم طويل؟)",
      "mechanic": "يستمع الطفل للكلمة ويختار إن كانت تحتوي على حركة قصيرة أو مد طويل."
    },
    {
      "id": "match-twin",
      "title": "وصّل المد بصديقه",
      "mechanic": "ربط الألف بالفتحة، والواو بالضمة، والياء بالكسرة."
    },
    {
      "id": "spot-the-trap",
      "title": "صائد الفخ الإملائي",
      "mechanic": "تمييز الكلمات التي فيها مد حقيقي عن كلمات اللين مثل «بَيْت» و«حَوْض»."
    }
  ],
  "quizBank": [
    {
      "id": "q1",
      "word": "كِتَاب",
      "hasMad": true,
      "madType": "alif",
      "mamdood": "تَ",
      "reason": "الألف خالية من الحركات ويسبقها حرف التاء المفتوح."
    },
    {
      "id": "q2",
      "word": "بَيْت",
      "hasMad": false,
      "madType": null,
      "mamdood": null,
      "reason": "الياء ساكنة وقبلها فتحة؛ فهي حرف لين وليست مدًا طويلًا."
    },
    {
      "id": "q3",
      "word": "نُور",
      "hasMad": true,
      "madType": "waw",
      "mamdood": "نُ",
      "reason": "الواو خالية من الحركات ويسبقها النون المضموم."
    },
    {
      "id": "q4",
      "word": "طَبِيب",
      "hasMad": true,
      "madType": "yaa",
      "mamdood": "بِ",
      "reason": "الياء ساكنة بعد كسرة واضحة على الباء."
    },
    {
      "id": "q5",
      "word": "حَوْض",
      "hasMad": false,
      "madType": null,
      "mamdood": null,
      "reason": "الواو مسبوقة بفتحة وليست ضمة."
    }
  ]
};
