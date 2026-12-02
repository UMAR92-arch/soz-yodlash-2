export type Language = 'uz' | 'en';

export interface TranslationSet {
  brandMain: string;
  brandAccent: string;
  avgAccuracyHeader: string;
  firestoreActive: string;
  firestoreSyncing: string;
  firestoreError: string;
  signalOnline: string;

  heroTitle: string;
  heroSubtitle: string;
  newTestBtn: string;

  tabDatabases: string;
  tabDiagnostics: string;

  swapTitle: string;
  swapDescZero: string;
  swapDescFull: string;
  swapDescCustom: (pct: number) => string;
  swapHint: string;

  emptyLists: string;
  wordsCount: (n: number) => string;
  lastScoreTag: string;
  bestScoreTag: string;
  runsTag: string;
  playBtn: string;
  editBtn: string;
  renameBtn: string;
  mergeBtn: string;
  mergedBadge: string;
  largestBadge: string;
  bestResultBadge: string;
  starredBadge: string;
  starBtnTitle: string;
  searchPlaceholder: string;
  filterBestResult: string;
  filterLargest: string;
  filterStarred: string;
  clearFiltersBtn: string;
  noSearchResults: string;
  createdAtLabel: string;
  testHudTitle: string;
  streakLabel: (n: number) => string;
  topLeaderLabel: string;
  noActiveTags: string;
  selectAllBtn: string;
  cancelSelectionBtn: string;
  selectedCountLabel: (n: number) => string;
  renamePrompt: string;
  deleteTitle: string;

  hardwareTitle: string;
  hwLogs: string[];

  aiHeader: string;
  aiInterfaceLabel: string;
  aiInitial: string;
  aiStatusMsg: (words: number, lists: number, tests: number) => string;
  aiAccuracyMsg: (acc: number) => string;
  aiTipSwap: string;
  aiTipDaily: string;

  statsTitle: string;
  accuracyGaugeLabel: string;
  statTotalWords: string;
  statSavedLists: string;
  statTestsCompleted: string;
  statCorrectAnswers: string;
  statBestLast: string;
  todayActivityTitle: string;
  todayActivityActive: (tests: number, words: number, acc: number) => string;
  todayActivityIdle: (lastScore: number) => string;
  todayActivityEmpty: string;

  editModalTitle: string;
  createModalTitle: string;
  statusCompiling: string;
  editModalDesc: string;
  createModalDesc: string;
  modeBatch: string;
  modeManual: string;
  batchPlaceholder: string;
  compilerChecks: (n: number) => string;
  manualSourcePlaceholder: string;
  manualTargetPlaceholder: string;
  injectBtn: string;
  manualEmpty: string;
  bridgeLabel: string;
  langOptions: Record<'Uzbek' | 'English' | 'Russian', string>;
  cancelBtn: string;
  cloudSaveBtn: string;
  saveAndStartBtn: (n: number) => string;
  startNewBtn: (n: number) => string;

  testHeaderTitle: string;
  elapsedLabel: string;
  progressLabel: string;
  nodePrefix: string;
  inputPlaceholder: string;
  shortcutHint: string;
  submitTestBtn: string;

  scoreLabel: string;
  resultCompleteTitle: string;
  totalAnalyzedLabel: string;
  timeTakenLabel: string;
  correctCountLabel: string;
  wrongCountLabel: string;
  progressTitle: string;
  xpGainedLabel: (xp: number) => string;
  avgSpeedLabel: string;
  secPerWord: string;
  overallAvgLabel: string;
  levelLabel: (lvl: number) => string;
  correctSectionTitle: string;
  noCorrectWords: string;
  wrongSectionTitle: string;
  mismatchTag: string;
  submittedValueLabel: string;
  emptyAnswer: string;
  correctSolutionLabel: string;
  allCorrectBanner: string;
  retryBtn: string;
  reEditBtn: string;
  goHomeBtn: string;

  untitledList: string;
  defaultListPrefix: string;
}

export const translations: Record<Language, TranslationSet> = {
  uz: {
    brandMain: 'NEURAL',
    brandAccent: 'VECTORS',
    avgAccuracyHeader: "O'RTACHA ANIQLIK",
    firestoreActive: 'FIRESTORE: FAOL',
    firestoreSyncing: 'FIRESTORE: ULANMOQDA',
    firestoreError: 'FIRESTORE: XATO',
    signalOnline: 'HOLAT: ONLAYN',

    heroTitle: 'FAOL XOTIRA TIZIMI',
    heroSubtitle: "SO'ZLARNI TEZKOR TAKRORLASH VA TARJIMA MASHQI PLATFORMASI",
    newTestBtn: '[ YANGI TEST YARATISH ]',

    tabDatabases: 'SAQLANGAN TESTLAR',
    tabDiagnostics: "TIZIM MA'LUMOTLARI",

    swapTitle: "SO'Z ↔ MA'NO ALMASHISH EHTIMOLLIGI",
    swapDescZero: "0% — Almashmaydi (faqat asl tartibda so'raladi)",
    swapDescFull: "100% — To'liq almashadi (barcha so'zlar ma'nosi bilan)",
    swapDescCustom: (pct: number) =>
      `${pct}% ehtimol bilan so'z va uning ma'nosi o'rin almashadi`,
    swapHint: "Test boshlanishidan oldin sozlanadi (test paytida o'zgarmaydi)",

    emptyLists:
      "Hozircha saqlangan testlar yo'q. Yangi so'zlar qo'shib birinchi testni yarating.",
    wordsCount: (n: number) => `${n} TA SO'Z`,
    lastScoreTag: 'OXIRGI',
    bestScoreTag: 'ENG YAXSHI',
    runsTag: 'YECHILGAN',
    playBtn: 'BOSHLASH',
    editBtn: 'TAHRIRLASH',
    renameBtn: 'NOMLASH',
    mergeBtn: 'BIRLASHTIRISH',
    mergedBadge: 'BIRLASHTIRILGAN',
    largestBadge: 'ENG KATTA',
    bestResultBadge: "ENG ZO'R NATIJA",
    starredBadge: 'YULDUZLI',
    starBtnTitle: "Yulduzcha qo'yish / olish",
    searchPlaceholder: "Test nomi yoki raqami bo'yicha qidirish...",
    filterBestResult: "Eng zo'r natija",
    filterLargest: 'Eng katta',
    filterStarred: 'Yulduzchalilar',
    clearFiltersBtn: 'Tozalash',
    noSearchResults: "Qidiruv yoki filtrlar bo'yicha test topilmadi.",
    createdAtLabel: 'Yaratilgan:',
    testHudTitle: 'TEST TAHLILI',
    streakLabel: (n: number) => `Ketma-ket zo'r: ${n} marta`,
    topLeaderLabel: 'Lider test:',
    noActiveTags: 'Oddiy test',
    selectAllBtn: 'BARCHASINI TANLASH',
    cancelSelectionBtn: 'BEKOR QILISH',
    selectedCountLabel: (n: number) => `TANLANDI: ${n} TA`,
    renamePrompt: 'Yangi nomni kiriting:',
    deleteTitle: "Testni o'chirish",

    hardwareTitle: "TIZIM TEXNIK MA'LUMOTLARI",
    hwLogs: [
      '> DVIGATEL: VITE ENGINE v8.0.x',
      '> ANIMATSIYA: FRAMER_MOTION v12.x',
      '> TEKSHIRUV TIZIMI: FUZZYMATCH_CORE 1.0',
      '> BAZAGA ULANISH: FIREBASE FIRESTORE',
      '> STATISTIKA SAQLASH: REAL VAQT + LOCAL STORAGE',
      '> INTERFEYS TILI: UZBEK / ENGLISH',
    ],

    aiHeader: 'NEURAL YORDAMCHI v2.0',
    aiInterfaceLabel: 'TIZIM XABARI:',
    aiInitial:
      "TIZIM TAYYOR: Faol tarjima mashqi uchun barcha bo'limlar ishga shay.",
    aiStatusMsg: (words: number, lists: number, tests: number) =>
      `HOLAT: Bazada ${lists} ta to'plamda ${words} ta so'z bor. Jami ${tests} ta test yakunlangan.`,
    aiAccuracyMsg: (acc: number) =>
      `TAHLIL: Umumiy o'rtacha aniqlik ko'rsatkichi ${acc}% ni tashkil etmoqda.`,
    aiTipSwap:
      "MASLAHAT: So'z va tarjimasini 50/50 yoki 100% almashtirish ikki tomonlama xotirani mustahkamlaydi.",
    aiTipDaily:
      "TAVSIYA: Har kuni kamida bitta test yechish so'zlarni uzoq muddatli xotiraga o'tkazadi.",

    statsTitle: 'REAL STATISTIKA',
    accuracyGaugeLabel: 'ANIQLIK',
    statTotalWords: "Jami so'zlar:",
    statSavedLists: 'Saqlangan testlar:',
    statTestsCompleted: 'Yechilgan testlar:',
    statCorrectAnswers: "To'g'ri javoblar:",
    statBestLast: 'Eng yaxshi / Oxirgi:',
    todayActivityTitle: 'BUGUNGI FAOLLIK',
    todayActivityActive: (tests: number, words: number, acc: number) =>
      `Bugun ${tests} ta test, ${words} ta so'z yechildi (${acc}% aniqlik).`,
    todayActivityIdle: (lastScore: number) =>
      `Bugun hali test yechilmadi. Oxirgi natija: ${lastScore}%.`,
    todayActivityEmpty:
      'Hali test yechilmagan. Birinchi testni boshlang!',

    editModalTitle: 'TESTNI TAHRIRLASH:',
    createModalTitle: 'YANGI TEST YARATISH',
    statusCompiling: 'HOLAT: TAYYORLANMOQDA',
    editModalDesc:
      "So'zlarni tahrirlang. O'zgarishlarni bulutga saqlashingiz yoki darhol testni boshlashingiz mumkin.",
    createModalDesc:
      "Ro'yxatni birdaniga kiriting yoki so'zlarni bitta-bitta qo'shing (masalan: apple - olma).",
    modeBatch: "[ RO'YXAT KIRITISH ]",
    modeManual: "[ BITTA-BITTA QO'SHISH ]",
    batchPlaceholder: 'olma - apple\nkitob = book\nrus tili - russian language',
    compilerChecks: (n: number) =>
      `Tekshiruv: ${n} ta so'z aniqlandi. Ajratuvchi belgilar: [-] yoki [=].`,
    manualSourcePlaceholder: "So'z (masalan: Kitob)",
    manualTargetPlaceholder: 'Tarjimasi (masalan: Book)',
    injectBtn: "QO'SHISH",
    manualEmpty:
      "Hali so'zlar qo'shilmagan. Yuqoridagi maydonlar orqali qo'shing.",
    bridgeLabel: "TARJIMA YO'NALISHINI BELGILANG",
    langOptions: {
      Uzbek: "O'zbekcha",
      English: 'Inglizcha',
      Russian: 'Ruscha',
    },
    cancelBtn: '[ BEKOR QILISH ]',
    cloudSaveBtn: '[ SAQLASH ]',
    saveAndStartBtn: (n: number) => `SAQLASH VA BOSHLASH (${n} TA)`,
    startNewBtn: (n: number) => `TESTNI BOSHLASH (${n} TA)`,

    testHeaderTitle: 'FAOL TEST JARAYONI',
    elapsedLabel: 'VAQT:',
    progressLabel: 'BAJARILDI:',
    nodePrefix: "SO'Z",
    inputPlaceholder: 'Tarjimasini yozing...',
    shortcutHint: 'Enter — keyingi qator  |  Ctrl + Enter — testni yakunlash',
    submitTestBtn: '[ TESTNI YAKUNLASH VA TEKSHIRISH ]',

    scoreLabel: 'NATIJA',
    resultCompleteTitle: 'TEST NATIJALARI',
    totalAnalyzedLabel: "JAMI SO'ZLAR:",
    timeTakenLabel: 'SARFLANGAN VAQT:',
    correctCountLabel: "TO'G'RI JAVOBLAR:",
    wrongCountLabel: 'XATO JAVOBLAR:',
    progressTitle: 'UMUMIY PROGRESS',
    xpGainedLabel: (xp: number) => `+${xp} XP QO'SHILDI`,
    avgSpeedLabel: "O'RTACHA TEZLIK:",
    secPerWord: "soniya / so'z",
    overallAvgLabel: "UMUMIY O'RTACHA:",
    levelLabel: (lvl: number) => `DARAJA ${lvl}`,
    correctSectionTitle: "TO'G'RI TOPILGAN SO'ZLAR",
    noCorrectWords: "To'g'ri javob topilmadi.",
    wrongSectionTitle: "XATO QILINGAN SO'ZLAR",
    mismatchTag: '[ XATO ]',
    submittedValueLabel: 'SIZNING JAVOBINGIZ:',
    emptyAnswer: '(kiritilmagan)',
    correctSolutionLabel: "TO'G'RI JAVOB:",
    allCorrectBanner:
      "[+] BARAKALLA! BARCHA SO'ZLAR 100% TO'G'RI TOPILDI.",
    retryBtn: '[ QAYTA YECHISH ]',
    reEditBtn: '[ TAHRIRLASH ]',
    goHomeBtn: '[ BOSH SAHIFA ]',

    untitledList: "Nomsiz Ro'yxat",
    defaultListPrefix: "Ro'yxat",
  },
  en: {
    brandMain: 'NEURAL',
    brandAccent: 'VECTORS',
    avgAccuracyHeader: 'AVG ACCURACY',
    firestoreActive: 'FIRESTORE: ACTIVE',
    firestoreSyncing: 'FIRESTORE: SYNCING',
    firestoreError: 'FIRESTORE: ERROR',
    signalOnline: 'SIGNAL: ONLINE',

    heroTitle: 'ACTIVE RECALL OVERLORD',
    heroSubtitle: 'DECRYPT, INJECT AND SYNCHRONIZE FOREIGN TERMINOLOGY',
    newTestBtn: '[ CREATE NEW TEST ]',

    tabDatabases: 'SAVED LISTS',
    tabDiagnostics: 'SYSTEM HARDWARE',

    swapTitle: 'WORD ↔ MEANING SWAP PROBABILITY',
    swapDescZero: '0% — Disabled (original order only)',
    swapDescFull: '100% — Full swap (all words reversed with meaning)',
    swapDescCustom: (pct: number) =>
      `${pct}% chance per word to swap with its translation`,
    swapHint: 'Configured before test starts (locked during test)',

    emptyLists:
      'No saved vocabulary sets found. Create a new test to get started.',
    wordsCount: (n: number) => `${n} WORDS`,
    lastScoreTag: 'LAST',
    bestScoreTag: 'BEST',
    runsTag: 'RUNS',
    playBtn: 'START',
    editBtn: 'RE-EDIT',
    renameBtn: 'RENAME',
    mergeBtn: 'MERGE',
    mergedBadge: 'MERGED',
    largestBadge: 'LARGEST',
    bestResultBadge: 'BEST RESULT',
    starredBadge: 'STARRED',
    starBtnTitle: 'Toggle star',
    searchPlaceholder: 'Search by test name or number...',
    filterBestResult: 'Best Result',
    filterLargest: 'Largest',
    filterStarred: 'Starred',
    clearFiltersBtn: 'Clear',
    noSearchResults: 'No tests match your search or filters.',
    createdAtLabel: 'Created:',
    testHudTitle: 'TEST TELEMETRY',
    streakLabel: (n: number) => `Consecutive >=80%: ${n}x`,
    topLeaderLabel: 'Top leader:',
    noActiveTags: 'Standard set',
    selectAllBtn: 'SELECT ALL',
    cancelSelectionBtn: 'CANCEL',
    selectedCountLabel: (n: number) => `SELECTED: ${n}`,
    renamePrompt: 'Enter new list name:',
    deleteTitle: 'Delete list',

    hardwareTitle: 'CENTRAL HARDWARE LOGS',
    hwLogs: [
      '> HOST SYSTEM: VITE ENGINE v8.0.x',
      '> GRAPHICS ENGINE: FRAMER_MOTION v12.x',
      '> MATCHING ENGINE: FUZZYMATCH_CORE 1.0',
      '> DATABASE SYNC: FIREBASE FIRESTORE',
      '> STATS ENGINE: REAL-TIME + LOCAL STORAGE',
      '> INTERFACE LANGUAGE: UZBEK / ENGLISH',
    ],

    aiHeader: 'NEURAL LIAISON v2.0',
    aiInterfaceLabel: 'AI INTERFACE:',
    aiInitial:
      'SYSTEM READY: Aligning neural pathways for active translation recall...',
    aiStatusMsg: (words: number, lists: number, tests: number) =>
      `STATUS: ${words} words stored across ${lists} lists. ${tests} tests completed total.`,
    aiAccuracyMsg: (acc: number) =>
      `DIAGNOSTIC: Overall average recall accuracy is currently ${acc}%.`,
    aiTipSwap:
      'TIP: Setting swap probability to 50% or 100% strengthens bidirectional recall.',
    aiTipDaily:
      'RECOMMENDATION: Complete at least one test daily for long-term retention.',

    statsTitle: 'REAL STATISTICS',
    accuracyGaugeLabel: 'ACCURACY',
    statTotalWords: 'Total Words:',
    statSavedLists: 'Saved Lists:',
    statTestsCompleted: 'Tests Completed:',
    statCorrectAnswers: 'Correct Answers:',
    statBestLast: 'Best / Last Score:',
    todayActivityTitle: "TODAY'S ACTIVITY",
    todayActivityActive: (tests: number, words: number, acc: number) =>
      `Today: ${tests} tests completed, ${words} words practiced (${acc}% accuracy).`,
    todayActivityIdle: (lastScore: number) =>
      `No tests completed today yet. Last score: ${lastScore}%.`,
    todayActivityEmpty: 'No tests completed yet. Start your first test!',

    editModalTitle: 'EDIT TEST:',
    createModalTitle: 'CREATE NEW TEST',
    statusCompiling: 'STATUS: COMPILING',
    editModalDesc:
      'Update word pairs below. Save changes to cloud Firestore or start the test.',
    createModalDesc:
      'Paste batch lists or add word pairs one by one (e.g. apple - olma).',
    modeBatch: '[ BATCH INPUT ]',
    modeManual: '[ ADD ONE BY ONE ]',
    batchPlaceholder: 'olma - apple\nkitob = book\nrussian language - rus tili',
    compilerChecks: (n: number) =>
      `Compiler check: ${n} words identified. Supported separators: [-] or [=].`,
    manualSourcePlaceholder: 'Word (e.g. Kitob)',
    manualTargetPlaceholder: 'Translation (e.g. Book)',
    injectBtn: 'ADD',
    manualEmpty: 'No words added yet. Use the fields above to populate.',
    bridgeLabel: 'SELECT TRANSLATION DIRECTION',
    langOptions: {
      Uzbek: 'Uzbek',
      English: 'English',
      Russian: 'Russian',
    },
    cancelBtn: '[ CANCEL ]',
    cloudSaveBtn: '[ CLOUD SAVE ]',
    saveAndStartBtn: (n: number) => `SAVE & START (${n} WORDS)`,
    startNewBtn: (n: number) => `START TEST (${n} WORDS)`,

    testHeaderTitle: 'ACTIVE TEST SESSION',
    elapsedLabel: 'ELAPSED:',
    progressLabel: 'COMPLETED:',
    nodePrefix: 'WORD',
    inputPlaceholder: 'Type translation...',
    shortcutHint: 'Enter — next input  |  Ctrl + Enter — finish test',
    submitTestBtn: '[ FINISH & CHECK TEST ]',

    scoreLabel: 'SCORE',
    resultCompleteTitle: 'TEST RESULTS',
    totalAnalyzedLabel: 'TOTAL WORDS:',
    timeTakenLabel: 'TIME TAKEN:',
    correctCountLabel: 'CORRECT ANSWERS:',
    wrongCountLabel: 'INCORRECT ANSWERS:',
    progressTitle: 'CUMULATIVE PROGRESS',
    xpGainedLabel: (xp: number) => `+${xp} XP EARNED`,
    avgSpeedLabel: 'AVG SPEED:',
    secPerWord: 's / word',
    overallAvgLabel: 'OVERALL AVG:',
    levelLabel: (lvl: number) => `LEVEL ${lvl}`,
    correctSectionTitle: 'CORRECT ANSWERS',
    noCorrectWords: 'No correct answers recorded.',
    wrongSectionTitle: 'INCORRECT ANSWERS',
    mismatchTag: '[ MISMATCH ]',
    submittedValueLabel: 'YOUR ANSWER:',
    emptyAnswer: '(empty)',
    correctSolutionLabel: 'CORRECT ANSWER:',
    allCorrectBanner: '[+] EXCELLENT! ALL WORDS MATCHED 100%.',
    retryBtn: '[ RETRY TEST ]',
    reEditBtn: '[ RE-EDIT ]',
    goHomeBtn: '[ HOME ]',

    untitledList: 'Untitled List',
    defaultListPrefix: 'List',
  },
};
