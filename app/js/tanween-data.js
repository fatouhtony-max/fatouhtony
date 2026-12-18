export const TANWEEN = {
  "module": {
    "id": "arabic-tanween-cinema-extended",
    "title": "التنوين (بالفتح، بالضم، بالكسر) — النسخة الموسّعة",
    "subtitle": "وحدة سينمائية وتفاعلية مع وضع المعلّم (إضافة / تعديل / إلغاء)",
    "locale": "ar-SA",
    "direction": "rtl",
    "teacherMode": {
      "enabled": true,
      "storageKey": "tanween_teacher_custom_data_v1",
      "actions": ["add", "edit", "delete", "cancel", "exportJson", "resetDefault"]
    },
    "cinemaDefaults": {
      "defaultLighting": "night-calm",
      "lightingOptions": ["night-calm", "warm-gold", "twilight"],
      "autoPlayIntervalMs": 5000,
      "speechLocale": "ar-SA",
      "keyboardShortcuts": {
        "prev": "ArrowRight",
        "next": "ArrowLeft",
        "speak": "Space",
        "exitCinema": "Escape"
      }
    }
  },
  "tanweenColorCoding": {
    "enabledByDefault": true,
    "roles": {
      "target": { "label": "الحرف المنوّن", "color": "#EF4444" },
      "extra": { "label": "ألف التنوين / العلامة المضافة", "color": "#3B82F6" },
      "rest": { "label": "بقية الكلمة", "color": "#E5E7EB" }
    }
  },
  "storyIntro": {
    "title": "قصة النون الخفية وأصدقائها",
    "narrative": "تزور «النون الخفية» آخر الأسماء النكرة فتُسمع في الأذن (نْ) لكنها تختفي من القلم وتترك حركتين: فتحتين، ضمتين، أو كسرتين. في تنوين الفتح تطلب «ألفًا مساعدة» تحملها معها، إلا عند الأقوياء الأربعة: التاء المربوطة (ةً)، الهمزة بعد ألف المد (اءً)، الهمزة على الألف (أً)، والألف المقصورة (ىً)."
  },
  "goldenRules": [
    {
      "id": "noun-only",
      "title": "التنوين يختص بالأسماء فقط",
      "summary": "لا يأتي التنوين في الأفعال (يكتب، ذهب) ولا في الحروف (في، من)."
    },
    {
      "id": "no-al-with-tanween",
      "title": "لا يجتمع (الـ) مع التنوين",
      "summary": "إما أن نقول «الْكِتَابُ» أو نقول «كِتَابٌ»، ولا يجتمعان في كلمة واحدة."
    },
    {
      "id": "fath-alif-exceptions",
      "title": "الحالات الأربع التي لا تُزاد فيها ألف بعد تنوين الفتح",
      "summary": "1) التاء المربوطة (مَدْرَسَةً). 2) الهمزة بعد ألف مد (سَمَاءً). 3) الهمزة على الألف (مَلْجَأً). 4) الألف المقصورة (فَتًى، هُدًى)."
    },
    {
      "id": "seat-of-tanween",
      "title": "أين نكتب الفتحتين مع ألف التنوين؟",
      "summary": "الأصح وضع الفتحتين على الحرف الذي قبل الألف (قَلَمًا) لأنه هو الحرف المنوّن."
    }
  ],
  "types": [
    {
      "order": 1,
      "id": "tanween-fath",
      "glyph": "ـً",
      "name": "تنوين الفتح",
      "soundHint": "نطق (ـَنْ) في آخر الاسم",
      "examples": [
        {
          "id": "tf-1",
          "word": "كِتَابًا",
          "needsAlif": true,
          "ruleNote": "تُزاد ألف التنوين بعد الباء.",
          "syllables": ["كِـ", "تَا", "بَنْ"],
          "segments": [
            { "text": "كِتَا", "role": "rest" },
            { "text": "بً", "role": "target" },
            { "text": "ا", "role": "extra" }
          ]
        },
        {
          "id": "tf-2",
          "word": "قَلَمًا",
          "needsAlif": true,
          "ruleNote": "تُزاد ألف التنوين بعد الميم.",
          "syllables": ["قَـ", "لَـ", "مَنْ"],
          "segments": [
            { "text": "قَلَـ", "role": "rest" },
            { "text": "مً", "role": "target" },
            { "text": "ا", "role": "extra" }
          ]
        },
        {
          "id": "tf-3",
          "word": "بَابًا",
          "needsAlif": true,
          "ruleNote": "تُزاد ألف التنوين بعد الباء.",
          "syllables": ["بَا", "بَنْ"],
          "segments": [
            { "text": "بَا", "role": "rest" },
            { "text": "بً", "role": "target" },
            { "text": "ا", "role": "extra" }
          ]
        },
        {
          "id": "tf-4",
          "word": "جُزْءًا",
          "needsAlif": true,
          "ruleNote": "الهمزة المتطرفة غير مسبوقة بألف فتُزاد بعدها ألف التنوين.",
          "syllables": ["جُزْ", "ءَنْ"],
          "segments": [
            { "text": "جُزْ", "role": "rest" },
            { "text": "ءً", "role": "target" },
            { "text": "ا", "role": "extra" }
          ]
        },
        {
          "id": "tf-5",
          "word": "مَدْرَسَةً",
          "needsAlif": false,
          "ruleNote": "تاء مربوطة: لا تُزاد ألف.",
          "syllables": ["مَدْ", "رَ", "سَـ", "تَنْ"],
          "segments": [
            { "text": "مَدْرَسَـ", "role": "rest" },
            { "text": "ةً", "role": "target" }
          ]
        },
        {
          "id": "tf-6",
          "word": "شَجَرَةً",
          "needsAlif": false,
          "ruleNote": "تاء مربوطة: لا تُزاد ألف.",
          "syllables": ["شَـ", "جَـ", "رَ", "تَنْ"],
          "segments": [
            { "text": "شَجَرَ", "role": "rest" },
            { "text": "ةً", "role": "target" }
          ]
        },
        {
          "id": "tf-7",
          "word": "سَمَاءً",
          "needsAlif": false,
          "ruleNote": "همزة بعد ألف مد: لا تُزاد ألف أخرى.",
          "syllables": ["سَـ", "مَا", "ءَنْ"],
          "segments": [
            { "text": "سَمَا", "role": "rest" },
            { "text": "ءً", "role": "target" }
          ]
        },
        {
          "id": "tf-8",
          "word": "مَلْجَأً",
          "needsAlif": false,
          "ruleNote": "همزة فوق الألف: لا تُزاد ألف أخرى.",
          "syllables": ["مَلْـ", "جَـ", "أَنْ"],
          "segments": [
            { "text": "مَلْجَـ", "role": "rest" },
            { "text": "أً", "role": "target" }
          ]
        },
        {
          "id": "tf-9",
          "word": "فَتًى",
          "needsAlif": false,
          "ruleNote": "ألف مقصورة: التنوين على الحرف قبلها دون زيادة ألف.",
          "syllables": ["فَـ", "تَنْ"],
          "segments": [
            { "text": "فَـ", "role": "rest" },
            { "text": "تً", "role": "target" },
            { "text": "ى", "role": "extra" }
          ]
        }
      ]
    },
    {
      "order": 2,
      "id": "tanween-damm",
      "glyph": "ـٌ",
      "name": "تنوين الضم",
      "soundHint": "نطق (ـُنْ) في آخر الاسم",
      "examples": [
        {
          "id": "td-1",
          "word": "بَيْتٌ",
          "needsAlif": false,
          "ruleNote": "ضمتان على التاء المفتوحة.",
          "syllables": ["بَيْـ", "تُنْ"],
          "segments": [
            { "text": "بَيْـ", "role": "rest" },
            { "text": "تٌ", "role": "target" }
          ]
        },
        {
          "id": "td-2",
          "word": "شَمْسٌ",
          "needsAlif": false,
          "ruleNote": "ضمتان على السين.",
          "syllables": ["شَمْـ", "سُنْ"],
          "segments": [
            { "text": "شَمْـ", "role": "rest" },
            { "text": "سٌ", "role": "target" }
          ]
        },
        {
          "id": "td-3",
          "word": "زَهْرَةٌ",
          "needsAlif": false,
          "ruleNote": "ضمتان على التاء المربوطة.",
          "syllables": ["زَهْـ", "رَ", "تُنْ"],
          "segments": [
            { "text": "زَهْرَ", "role": "rest" },
            { "text": "ةٌ", "role": "target" }
          ]
        },
        {
          "id": "td-4",
          "word": "نَهْرٌ",
          "needsAlif": false,
          "ruleNote": "ضمتان على الراء.",
          "syllables": ["نَهْـ", "رُنْ"],
          "segments": [
            { "text": "نَهْـ", "role": "rest" },
            { "text": "رٌ", "role": "target" }
          ]
        },
        {
          "id": "td-5",
          "word": "طَالِبٌ",
          "needsAlif": false,
          "ruleNote": "ضمتان على الباء.",
          "syllables": ["طَا", "لِـ", "بُنْ"],
          "segments": [
            { "text": "طَالِـ", "role": "rest" },
            { "text": "بٌ", "role": "target" }
          ]
        },
        {
          "id": "td-6",
          "word": "هَوَاءٌ",
          "needsAlif": false,
          "ruleNote": "ضمتان على الهمزة المتطرفة.",
          "syllables": ["هَـ", "وَا", "ءُنْ"],
          "segments": [
            { "text": "هَوَا", "role": "rest" },
            { "text": "ءٌ", "role": "target" }
          ]
        }
      ]
    },
    {
      "order": 3,
      "id": "tanween-kasr",
      "glyph": "ـٍ",
      "name": "تنوين الكسر",
      "soundHint": "نطق (ـِنْ) في آخر الاسم",
      "examples": [
        {
          "id": "tk-1",
          "word": "مَدِينَةٍ",
          "needsAlif": false,
          "ruleNote": "كسرتان تحت التاء المربوطة.",
          "syllables": ["مَـ", "دِيـ", "نَـ", "تِنْ"],
          "segments": [
            { "text": "مَدِيـنَـ", "role": "rest" },
            { "text": "ةٍ", "role": "target" }
          ]
        },
        {
          "id": "tk-2",
          "word": "قِطَارٍ",
          "needsAlif": false,
          "ruleNote": "كسرتان تحت الراء.",
          "syllables": ["قِـ", "طَا", "رِنْ"],
          "segments": [
            { "text": "قِطَا", "role": "rest" },
            { "text": "رٍ", "role": "target" }
          ]
        },
        {
          "id": "tk-3",
          "word": "نَجْمٍ",
          "needsAlif": false,
          "ruleNote": "كسرتان تحت الميم.",
          "syllables": ["نَجْـ", "مِنْ"],
          "segments": [
            { "text": "نَجْـ", "role": "rest" },
            { "text": "مٍ", "role": "target" }
          ]
        },
        {
          "id": "tk-4",
          "word": "مَاءٍ",
          "needsAlif": false,
          "ruleNote": "كسرتان تحت الهمزة.",
          "syllables": ["مَا", "ءِنْ"],
          "segments": [
            { "text": "مَا", "role": "rest" },
            { "text": "ءٍ", "role": "target" }
          ]
        },
        {
          "id": "tk-5",
          "word": "بَحْرٍ",
          "needsAlif": false,
          "ruleNote": "كسرتان تحت الراء.",
          "syllables": ["بَحْـ", "رِنْ"],
          "segments": [
            { "text": "بَحْـ", "role": "rest" },
            { "text": "رٍ", "role": "target" }
          ]
        },
        {
          "id": "tk-6",
          "word": "عُصْفُورٍ",
          "needsAlif": false,
          "ruleNote": "كسرتان تحت الراء.",
          "syllables": ["عُصْـ", "فُو", "رِنْ"],
          "segments": [
            { "text": "عُصْفُو", "role": "rest" },
            { "text": "رٍ", "role": "target" }
          ]
        }
      ]
    }
  ],
  "quizBank": [
    {
      "id": "tq-1",
      "word": "كِتَابًا",
      "type": "fath",
      "reason": "تنوين فتح على الباء مع ألف مساعدة."
    },
    {
      "id": "tq-2",
      "word": "مَدْرَسَةً",
      "type": "fath",
      "reason": "تنوين فتح على التاء المربوطة دون ألف."
    },
    {
      "id": "tq-3",
      "word": "شَمْسٌ",
      "type": "damm",
      "reason": "تنوين ضم على السين."
    },
    {
      "id": "tq-4",
      "word": "قِطَارٍ",
      "type": "kasr",
      "reason": "تنوين كسر تحت الراء."
    },
    {
      "id": "tq-5",
      "word": "سَمَاءً",
      "type": "fath",
      "reason": "همزة بعد ألف مد فلا تُزاد ألف أخرى."
    },
    {
      "id": "tq-6",
      "word": "جُزْءًا",
      "type": "fath",
      "reason": "همزة غير مسبوقة بألف فتُزاد بعدها ألف التنوين."
    },
    {
      "id": "tq-7",
      "word": "مَلْجَأً",
      "type": "fath",
      "reason": "همزة على الألف فلا تُزاد بعدها ألف."
    },
    {
      "id": "tq-8",
      "word": "فَتًى",
      "type": "fath",
      "reason": "تنوين فتح على الحرف السابق للألف المقصورة."
    }
  ]
};
