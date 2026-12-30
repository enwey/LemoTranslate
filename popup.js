// QuickTranslate Popup Script (Chrome & Edge MV3)

function detectSystemTargetLang() {
  try {
    const raw = (chrome.i18n?.getUILanguage?.() || navigator.language || "").toLowerCase();
    if (!raw) return "zh-CN";
    if (raw.startsWith("zh-tw") || raw.startsWith("zh-hk") || raw.startsWith("zh-mo") || raw.includes("hant")) {
      return "zh-TW";
    }
    if (raw.startsWith("zh")) return "zh-CN";
    if (raw.startsWith("en")) return "en";
    if (raw.startsWith("ja")) return "ja";
    if (raw.startsWith("ko")) return "ko";
    if (raw.startsWith("fr")) return "fr";
    if (raw.startsWith("de")) return "de";
    if (raw.startsWith("es")) return "es";
    if (raw.startsWith("ru")) return "ru";
    if (raw.startsWith("vi")) return "vi";
    if (raw.startsWith("th")) return "th";
    return "zh-CN";
  } catch {
    return "zh-CN";
  }
}

const SYSTEM_TARGET_LANG = detectSystemTargetLang();
let currentUiLocale = SYSTEM_TARGET_LANG === "zh-TW" ? "zh-TW" : SYSTEM_TARGET_LANG === "en" ? "en" : "zh-CN";

function resolveUiLocale(settingValue) {
  if (settingValue === "zh-CN" || settingValue === "zh-TW" || settingValue === "en") {
    return settingValue;
  }
  return SYSTEM_TARGET_LANG === "zh-TW" ? "zh-TW" : SYSTEM_TARGET_LANG === "en" ? "en" : "zh-CN";
}

const I18N = {
  "zh-CN": {
    brandName: "柠檬翻译",
    tabTranslate: "翻译",
    tabFavorites: "收藏",
    tabSettings: "设置",
    autoDetect: "自动检测",
    autoShort: "自动",
    swapTitle: "交换语言",
    placeholder: "在此输入要翻译的内容... (Ctrl + Enter 快速翻译)",
    charSuffix: " 字",
    clearTitle: "清空",
    translateTitle: "翻译 (Ctrl+Enter)",
    speakTitle: "朗读译文",
    copyTitle: "复制译文",
    copiedTitle: "已复制",
    favAddTitle: "收藏",
    favRemoveTitle: "取消收藏",
    favSearchPlaceholder: "搜索收藏的词句...",
    favBack: "返回列表",
    favEmpty: "还没有收藏内容，点击译文旁的爱心即可收藏",
    explainTitle: "词句讲解",
    subtextTitle: "潜台词雷达",
    slangTitle: "黑话 / 缩写解密",
    vocabLabel: "核心词汇",
    altLabel: "其他表达",
    exampleLabel: "使用示例",
    emptyError: "请先输入要翻译的内容",
    translating: "正在翻译...",
    genericError: "翻译发生错误，请稍后重试",
    copyError: "复制失败，请手动复制",
    tipHtml: "网页输入框内 <strong>连按 3 次空格键</strong> 或按 <strong>Alt + T</strong> 可即时就地翻译",
    groupGeneral: "通用设置",
    uiLanguageLabel: "界面语言",
    uiLangAuto: "跟随系统（默认简中）",
    speechAccentLabel: "英文朗读口音（连点 0.7x 慢速）",
    accentUS: "美式英语 (US)",
    accentGB: "英式英语 (UK)",
    guideRowLabel: "使用与配置教学",
    openGuideBtn: "打开欢迎页",
    cacheRowLabel: "本地翻译缓存",
    cacheCountTemplate: "本地翻译缓存（{count} 条）",
    clearCacheBtn: "清除缓存",
    cacheClearedBtn: "已清除",
    cachedTag: "缓存",
    reviewTitle: "🍋 随机回顾",
    reviewReveal: "点击揭晓译文",
    vitTodayLabel: "今日 {today} 滴",
    vitStreakLabel: "连续 {streak} 天",
    vitNextUnlock: "{total}/{need} 滴解锁{name}",
    vitAllUnlocked: "已解锁全部装扮",
    vitActivePrefix: "装扮：{name}",
    accLockPrefix: "{name} · 累计 {need} 滴解锁（当前 {total} 滴）",
    accNames: {
      none: "原味小柠檬",
      bow: "蝴蝶结",
      headphones: "音乐耳机",
      sunglasses: "酷炫墨镜",
      crown: "黄金皇冠"
    },
    groupSelection: "划词翻译",
    enableSelection: "启用网页划词翻译",
    enableDblClickBubble: "双击单词秒弹迷你气泡",
    enableExplanation: "启用词句讲解（教学模式）",
    enableSubtextRadar: "启用潜台词雷达（语气与隐含意思）",
    enableSlangDecoder: "启用黑话 / 缩写 / 梗解密",
    enableWordSwap: "反向偷换词（中文网页无痛复习收藏词）",
    groupPageTranslate: "整页翻译",
    enablePageBtn: "显示页面可拖动翻译按钮",
    pageModeLabel: "默认显示模式",
    modeReplace: "纯译文显示",
    modeBilingual: "原文 + 译文",
    modeHoverIcon: "右侧图标悬停译",
    modeHoverWord: "Ctrl + 悬停查词",
    followMouse: "划词图标跟随鼠标位置",
    autoSelection: "划词后直接弹出译文（略过小图标）",
    defaultTarget: "默认目标语言",
    groupInput: "网页输入框即时翻译",
    enableInput: "启用网页输入框翻译",
    tripleSpace: "连按三次空格键触发",
    altT: "快捷键 Alt + T 触发（Alt + Z 还原）",
    inputTarget: "输入框翻译目标语言",
    groupEngine: "翻译引擎",
    engineLabel: "引擎选择",
    engYoudao: "有道翻译（免费免密钥）",
    engMicrosoft: "微软翻译（免费免密钥）",
    engGoogle: "Google 翻译（免费）",
    engYoudaoOfficial: "有道智云官方 API",
    engMyMemory: "MyMemory（备用）",
    engOpenAI: "OpenAI 兼容 API",
    modelLabel: "模型名称",
    testAiBtn: "测试连接",
    testAiTesting: "测试中...",
    testAiOk: "✓ 连接成功",
    smartAiRouting: "智慧省 Token（普通句走免费，黑话/潜台词自动用 AI）",
    saved: "✓ 设置已自动保存",
    engines: {
      "youdao": "免费 · 有道",
      "youdao-fallback-ms": "免费 · 微软",
      "youdao-official": "有道智云",
      "microsoft": "免费 · 微软",
      "google": "免费 · Google",
      "mymemory": "免费 · MyMemory",
      "openai": "✨ AI 大模型"
    }
  },
  "zh-TW": {
    brandName: "檸檬翻譯",
    tabTranslate: "翻譯",
    tabFavorites: "收藏",
    tabSettings: "設定",
    autoDetect: "自動偵測",
    autoShort: "自動",
    swapTitle: "交換語言",
    placeholder: "在此輸入要翻譯的內容... (Ctrl + Enter 快速翻譯)",
    charSuffix: " 字",
    clearTitle: "清除",
    translateTitle: "翻譯 (Ctrl+Enter)",
    speakTitle: "朗讀譯文",
    copyTitle: "複製譯文",
    copiedTitle: "已複製",
    favAddTitle: "收藏",
    favRemoveTitle: "取消收藏",
    favSearchPlaceholder: "搜尋收藏的詞句...",
    favBack: "返回列表",
    favEmpty: "還沒有收藏內容，點擊譯文旁的愛心即可收藏",
    explainTitle: "詞句講解",
    subtextTitle: "潛台詞雷達",
    slangTitle: "黑話 / 縮寫解密",
    vocabLabel: "核心詞彙",
    altLabel: "其他表達",
    exampleLabel: "使用示例",
    emptyError: "請先輸入要翻譯的內容",
    translating: "正在翻譯...",
    genericError: "翻譯發生錯誤，請稍後再試",
    copyError: "複製失敗，請手動複製",
    tipHtml: "網頁輸入框內 <strong>連按 3 次空白鍵</strong> 或按 <strong>Alt + T</strong> 可即時就地翻譯",
    groupGeneral: "通用設定",
    uiLanguageLabel: "介面語言",
    uiLangAuto: "跟隨系統（預設簡中）",
    speechAccentLabel: "英文朗讀口音（連點 0.7x 慢速）",
    accentUS: "美式英語 (US)",
    accentGB: "英式英語 (UK)",
    guideRowLabel: "使用與配置教學",
    openGuideBtn: "打開歡迎頁",
    cacheRowLabel: "本地翻譯緩存",
    cacheCountTemplate: "本地翻譯緩存（{count} 筆）",
    clearCacheBtn: "清除緩存",
    cacheClearedBtn: "已清除",
    cachedTag: "緩存",
    reviewTitle: "🍋 隨機回顧",
    reviewReveal: "點擊揭曉譯文",
    vitTodayLabel: "今日 {today} 滴",
    vitStreakLabel: "連續 {streak} 天",
    vitNextUnlock: "{total}/{need} 滴解鎖{name}",
    vitAllUnlocked: "已解鎖全部裝扮",
    vitActivePrefix: "裝扮：{name}",
    accLockPrefix: "{name} · 累計 {need} 滴解鎖（目前 {total} 滴）",
    accNames: {
      none: "原味小檸檬",
      bow: "蝴蝶結",
      headphones: "音樂耳機",
      sunglasses: "酷炫墨鏡",
      crown: "黃金皇冠"
    },
    groupSelection: "劃詞翻譯",
    enableSelection: "啟用網頁劃詞翻譯",
    enableDblClickBubble: "雙擊單字秒彈迷你氣泡",
    enableExplanation: "啟用詞句講解（教學模式）",
    enableSubtextRadar: "啟用潛台詞雷達（語氣與隱含意思）",
    enableSlangDecoder: "啟用黑話 / 縮寫 / 梗解密",
    enableWordSwap: "反向偷換詞（中文網頁無痛複習收藏詞）",
    groupPageTranslate: "整頁翻譯",
    enablePageBtn: "顯示頁面可拖動翻譯按鈕",
    pageModeLabel: "預設顯示模式",
    modeReplace: "純譯文顯示",
    modeBilingual: "原文 + 譯文",
    modeHoverIcon: "右側圖標懸停譯",
    modeHoverWord: "Ctrl + 懸停查詞",
    followMouse: "劃詞圖標跟隨鼠標位置",
    autoSelection: "劃詞後直接彈出譯文（略過小圖示）",
    defaultTarget: "預設目標語言",
    groupInput: "網頁輸入框即時翻譯",
    enableInput: "啟用網頁輸入框翻譯",
    tripleSpace: "連按三次空白鍵觸發",
    altT: "快捷鍵 Alt + T 觸發（Alt + Z 還原）",
    inputTarget: "輸入框翻譯目標語言",
    groupEngine: "翻譯引擎",
    engineLabel: "引擎選擇",
    engYoudao: "有道翻譯（免費免金鑰）",
    engMicrosoft: "微軟翻譯（免費免金鑰）",
    engGoogle: "Google 翻譯（免費）",
    engYoudaoOfficial: "有道智雲官方 API",
    engMyMemory: "MyMemory（備用）",
    engOpenAI: "OpenAI 相容 API",
    modelLabel: "模型名稱",
    testAiBtn: "測試連線",
    testAiTesting: "測試中...",
    testAiOk: "✓ 連線成功",
    smartAiRouting: "智慧省 Token（普通句走免費，黑話/潛台詞自動用 AI）",
    saved: "✓ 設定已自動儲存",
    engines: {
      "youdao": "免費 · 有道",
      "youdao-fallback-ms": "免費 · 微軟",
      "youdao-official": "有道智雲",
      "microsoft": "免費 · 微軟",
      "google": "免費 · Google",
      "mymemory": "免費 · MyMemory",
      "openai": "✨ AI 大模型"
    }
  },
  "en": {
    brandName: "Lemon Translate",
    tabTranslate: "Translate",
    tabFavorites: "Saved",
    tabSettings: "Settings",
    autoDetect: "Auto Detect",
    autoShort: "Auto",
    swapTitle: "Swap languages",
    placeholder: "Enter text to translate... (Ctrl + Enter)",
    charSuffix: " chars",
    clearTitle: "Clear",
    translateTitle: "Translate (Ctrl+Enter)",
    speakTitle: "Read aloud",
    copyTitle: "Copy translation",
    copiedTitle: "Copied",
    favAddTitle: "Save to favorites",
    favRemoveTitle: "Remove from favorites",
    favSearchPlaceholder: "Search saved items...",
    favBack: "Back",
    favEmpty: "No saved items yet. Click the heart icon to save.",
    explainTitle: "Study Note",
    subtextTitle: "Subtext Radar",
    slangTitle: "Slang & Acronym Decoder",
    vocabLabel: "Key Words",
    altLabel: "Alternatives",
    exampleLabel: "Example",
    emptyError: "Please enter text to translate",
    translating: "Translating...",
    genericError: "Translation failed, please try again",
    copyError: "Copy failed",
    tipHtml: "Press <strong>Space × 3</strong> or <strong>Alt + T</strong> in any webpage input to translate in-place",
    groupGeneral: "General",
    uiLanguageLabel: "Interface Language",
    uiLangAuto: "Follow System (Default zh-CN)",
    speechAccentLabel: "English voice (double-click 0.7x)",
    accentUS: "American (US)",
    accentGB: "British (UK)",
    guideRowLabel: "Usage & Setup Guide",
    openGuideBtn: "Open Guide",
    cacheRowLabel: "Local Translation Cache",
    cacheCountTemplate: "Local Cache ({count} items)",
    clearCacheBtn: "Clear Cache",
    cacheClearedBtn: "Cleared",
    cachedTag: "Cached",
    reviewTitle: "🍋 Quick Review",
    reviewReveal: "Click to reveal translation",
    vitTodayLabel: "{today} drops today",
    vitStreakLabel: "{streak}d streak",
    vitNextUnlock: "{total}/{need} to unlock {name}",
    vitAllUnlocked: "All unlocked",
    vitActivePrefix: "Look: {name}",
    accLockPrefix: "{name} · Unlock at {need} drops ({total} now)",
    accNames: {
      none: "Classic Lemon",
      bow: "Ribbon Bow",
      headphones: "Headphones",
      sunglasses: "Sunglasses",
      crown: "Royal Crown"
    },
    groupSelection: "Selection Translation",
    enableSelection: "Enable selection translation",
    enableDblClickBubble: "Double-click word mini bubble",
    enableExplanation: "Show word & sentence study notes",
    enableSubtextRadar: "Enable Subtext & Tone Radar",
    enableSlangDecoder: "Enable Slang & Acronym Decoder",
    enableWordSwap: "Reverse Word-Swap (review saved words on ZH pages)",
    groupPageTranslate: "Full-Page Translation",
    enablePageBtn: "Show draggable page translate button",
    pageModeLabel: "Default display mode",
    modeReplace: "Translated Only",
    modeBilingual: "Bilingual",
    modeHoverIcon: "Hover Icon (Right)",
    modeHoverWord: "Ctrl + Hover Word",
    followMouse: "Selection icon follows mouse cursor",
    autoSelection: "Translate immediately on select (skip icon)",
    defaultTarget: "Default target language",
    groupInput: "In-page Input Translation",
    enableInput: "Enable in-page input translation",
    tripleSpace: "Trigger with Triple Space",
    altT: "Trigger with Alt + T (Alt + Z to undo)",
    inputTarget: "Input target language",
    groupEngine: "Translation Engine",
    engineLabel: "Engine",
    engYoudao: "Youdao (Free)",
    engMicrosoft: "Microsoft (Free)",
    engGoogle: "Google Translate (Free)",
    engYoudaoOfficial: "Youdao Cloud API",
    engMyMemory: "MyMemory (Fallback)",
    engOpenAI: "OpenAI-Compatible API",
    modelLabel: "Model",
    testAiBtn: "Test Connection",
    testAiTesting: "Testing...",
    testAiOk: "✓ Connected",
    smartAiRouting: "Smart token-saver (free for normal text, AI for slang/subtext)",
    saved: "✓ Settings saved",
    engines: {
      "youdao": "Free · Youdao",
      "youdao-fallback-ms": "Free · Microsoft",
      "youdao-official": "Youdao Cloud",
      "microsoft": "Free · Microsoft",
      "google": "Free · Google",
      "mymemory": "Free · MyMemory",
      "openai": "✨ AI Model"
    }
  }
};

let t = I18N[currentUiLocale];

const ICONS = {
  speak: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>`,
  copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
  heartOutline: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`,
  heartFilled: `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`
};

const LANG_LABEL_MAP = {
  "auto": t.autoShort,
  "zh-CN": "简体中文",
  "zh-TW": "繁體中文",
  "en": "English",
  "ja": "日本語",
  "ko": "한국어",
  "fr": "Français",
  "de": "Deutsch",
  "es": "Español",
  "ru": "Русский",
  "vi": "Tiếng Việt",
  "th": "ไทย"
};

let lastVitaminStats = null;

function applyI18n(localeOverride = null) {
  if (localeOverride) {
    currentUiLocale = resolveUiLocale(localeOverride);
  }
  t = I18N[currentUiLocale];
  LANG_LABEL_MAP.auto = t.autoShort;

  document.documentElement.lang = currentUiLocale;
  document.title = t.brandName;
  document.getElementById("brandName").textContent = t.brandName;
  document.getElementById("inputText").placeholder = t.placeholder;
  document.getElementById("swapBtn").title = t.swapTitle;
  document.getElementById("clearBtn").title = t.clearTitle;
  document.getElementById("translateBtn").title = t.translateTitle;
  document.getElementById("speakBtn").title = t.speakTitle;
  document.getElementById("copyBtn").title = t.copyTitle;
  document.getElementById("favBtn").title = t.favAddTitle;
  document.getElementById("favSearch").placeholder = t.favSearchPlaceholder;
  document.getElementById("tipBar").innerHTML = t.tipHtml;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key && t[key]) {
      el.textContent = t[key];
    }
  });
  if (lastVitaminStats) {
    renderVitaminBar(lastVitaminStats);
  }
}

applyI18n();

// Tabs
const tabs = document.querySelectorAll(".tab");
const panels = {
  translate: document.getElementById("panel-translate"),
  favorites: document.getElementById("panel-favorites"),
  settings: document.getElementById("panel-settings")
};

function activateTab(target) {
  tabs.forEach((item) => {
    const isActive = item.dataset.tab === target;
    item.classList.toggle("active", isActive);
    item.setAttribute("aria-selected", String(isActive));
  });
  Object.entries(panels).forEach(([key, panel]) => {
    panel.classList.toggle("active", key === target);
  });
  if (target === "favorites") {
    showFavListView();
    loadFavorites();
  }
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => activateTab(tab.dataset.tab));
});

// If opened as full options page (?tab=settings), switch directly to Settings tab
const urlParams = new URLSearchParams(window.location.search);
if (urlParams.get("tab") === "settings") {
  document.body.classList.add("options-page");
  activateTab("settings");
}

// Translate elements
const sourceLangEl = document.getElementById("sourceLang");
const targetLangEl = document.getElementById("targetLang");
const swapBtn = document.getElementById("swapBtn");
const inputTextEl = document.getElementById("inputText");
const charCountEl = document.getElementById("charCount");
const clearBtn = document.getElementById("clearBtn");
const translateBtn = document.getElementById("translateBtn");
const resultBox = document.getElementById("resultBox");
const resultLoading = document.getElementById("resultLoading");
const resultActions = resultBox.querySelector(".result-actions");
const detectedMeta = document.getElementById("detectedMeta");
const resultText = document.getElementById("resultText");
const phoneticText = document.getElementById("phoneticText");
const subtextBox = document.getElementById("subtextBox");
const slangBox = document.getElementById("slangBox");
const explainBox = document.getElementById("explainBox");
const dictBox = document.getElementById("dictBox");
const speakBtn = document.getElementById("speakBtn");
const copyBtn = document.getElementById("copyBtn");
const favBtn = document.getElementById("favBtn");
const errorBox = document.getElementById("errorBox");

// Favorites elements
const favListView = document.getElementById("favListView");
const favDetailView = document.getElementById("favDetailView");
const favBackBtn = document.getElementById("favBackBtn");
const favDetailSpeak = document.getElementById("favDetailSpeak");
const favDetailCopy = document.getElementById("favDetailCopy");
const favDetailDel = document.getElementById("favDetailDel");
const favDetailBody = document.getElementById("favDetailBody");
const favSearchEl = document.getElementById("favSearch");
const favCountEl = document.getElementById("favCount");
const favListEl = document.getElementById("favList");
const favEmptyEl = document.getElementById("favEmpty");
let activeFavItem = null;

// Random review & Vitamin C elements
const reviewCardEl = document.getElementById("reviewCard");
const reviewSourceEl = document.getElementById("reviewSource");
const reviewAnswerEl = document.getElementById("reviewAnswer");
const reviewSpeakBtn = document.getElementById("reviewSpeakBtn");
const reviewNextBtn = document.getElementById("reviewNextBtn");
const vitSummaryEl = document.getElementById("vitSummary");
const vitProgressFillEl = document.getElementById("vitProgressFill");
const vitProgressTextEl = document.getElementById("vitProgressText");
const vitActiveLabelEl = document.getElementById("vitActiveLabel");
const accPickerEl = document.getElementById("accPicker");
let currentReviewItem = null;
let lastPopupSpeakAt = 0;
let lastPopupSpeakSlow = false;

// Settings elements
const settingInputs = {
  uiLanguage: document.getElementById("uiLanguage"),
  speechAccent: document.getElementById("speechAccent"),
  enabledSelection: document.getElementById("enabledSelection"),
  enabledDblClickBubble: document.getElementById("enabledDblClickBubble"),
  enabledExplanation: document.getElementById("enabledExplanation"),
  enabledSubtextRadar: document.getElementById("enabledSubtextRadar"),
  enabledSlangDecoder: document.getElementById("enabledSlangDecoder"),
  enabledWordSwap: document.getElementById("enabledWordSwap"),
  enabledPageTranslateBtn: document.getElementById("enabledPageTranslateBtn"),
  pageTranslateMode: document.getElementById("pageTranslateMode"),
  triggerFollowMouse: document.getElementById("triggerFollowMouse"),
  autoTranslateSelection: document.getElementById("autoTranslateSelection"),
  selectionTargetLang: document.getElementById("selectionTargetLang"),
  enabledInputTranslate: document.getElementById("enabledInputTranslate"),
  inputTriggerTripleSpace: document.getElementById("inputTriggerTripleSpace"),
  inputTriggerAltT: document.getElementById("inputTriggerAltT"),
  inputTargetLang: document.getElementById("inputTargetLang"),
  engine: document.getElementById("engine"),
  youdaoAppKey: document.getElementById("youdaoAppKey"),
  youdaoAppSecret: document.getElementById("youdaoAppSecret"),
  openaiEndpoint: document.getElementById("openaiEndpoint"),
  openaiApiKey: document.getElementById("openaiApiKey"),
  openaiModel: document.getElementById("openaiModel"),
  smartAiRouting: document.getElementById("smartAiRouting")
};

const youdaoOfficialFields = document.getElementById("youdaoOfficialFields");
const openaiFields = document.getElementById("openaiFields");
const saveStatus = document.getElementById("saveStatus");

let lastSource = "";
let lastTranslated = "";
let lastPhonetic = "";
let lastExplanation = null;
let lastExplainSummary = "";
let lastSourceLang = "auto";
let lastTargetLang = SYSTEM_TARGET_LANG;
let allFavorites = [];
let saveStatusTimer = null;

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function updateCharCount() {
  charCountEl.textContent = `${inputTextEl.value.length}${t.charSuffix}`;
}

updateCharCount();
inputTextEl.addEventListener("input", updateCharCount);

inputTextEl.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    e.preventDefault();
    runTranslate();
  }
});

clearBtn.addEventListener("click", () => {
  inputTextEl.value = "";
  updateCharCount();
  resultBox.classList.add("hidden");
  errorBox.classList.add("hidden");
  lastTranslated = "";
  loadVitaminStats();
  chrome.runtime.sendMessage({ type: "GET_FAVORITES" }).then((favResp) => {
    if (favResp?.ok && Array.isArray(favResp.data)) {
      allFavorites = favResp.data;
      pickRandomReview();
    }
  }).catch(() => {});

  inputTextEl.focus();
});

swapBtn.addEventListener("click", () => {
  const src = sourceLangEl.value;
  const tgt = targetLangEl.value;
  if (src === "auto") {
    sourceLangEl.value = tgt;
    targetLangEl.value = tgt === "en" ? "zh-CN" : "en";
  } else {
    sourceLangEl.value = tgt;
    targetLangEl.value = src;
  }
  if (lastTranslated) {
    inputTextEl.value = lastTranslated;
    updateCharCount();
    runTranslate();
  }
});

translateBtn.addEventListener("click", runTranslate);

let popupTranslateReqId = 0;

async function runTranslate() {
  const text = inputTextEl.value.trim();
  if (!text) {
    errorBox.textContent = t.emptyError;
    errorBox.classList.remove("hidden");
    return;
  }

  const reqId = ++popupTranslateReqId;
  errorBox.classList.add("hidden");
  translateBtn.disabled = true;

  // Show result window immediately with spinner + shimmer skeleton
  detectedMeta.innerHTML = `<span class="popup-loading-head"><span class="popup-spinner" aria-hidden="true"></span><span>${escapeHtml(t.translating)}</span></span>`;
  if (resultActions) resultActions.classList.add("hidden");
  if (resultLoading) resultLoading.classList.remove("hidden");
  resultText.textContent = "";
  resultText.classList.add("hidden");
  phoneticText.classList.add("hidden");
  subtextBox.classList.add("hidden");
  slangBox.classList.add("hidden");
  explainBox.classList.add("hidden");
  dictBox.classList.add("hidden");
  resultBox.classList.remove("hidden");

  try {
    const resp = await chrome.runtime.sendMessage({
      type: "TRANSLATE",
      payload: {
        text,
        sourceLang: sourceLangEl.value,
        targetLang: targetLangEl.value,
        smartSwap: false,
        includeExplanation: settingInputs.enabledExplanation.checked
      }
    });

    if (reqId !== popupTranslateReqId) return;

    if (!resp?.ok) {
      throw new Error(resp?.error || t.genericError);
    }

    const data = resp.data;
    lastSource = text;
    lastTranslated = data.translatedText;
    lastPhonetic = data.phonetic || "";
    lastSourceLang = data.detectedLang || sourceLangEl.value;
    lastTargetLang = data.targetLang;
    lastExplanation = data.explanation || null;
    lastExplainSummary = "";

    const srcName = LANG_LABEL_MAP[data.detectedLang] || data.detectedLang || t.autoShort;
    const tgtName = LANG_LABEL_MAP[data.targetLang] || data.targetLang;
    const engineLabel = t.engines[data.engine] || data.engine || "";
    const cacheSuffix = data.fromCache ? ` · ⚡ ${t.cachedTag}` : "";
    const badgeClass = data.engine === "openai" ? "engine-pill ai" : "engine-pill free";
    detectedMeta.innerHTML = `${escapeHtml(srcName)} → ${escapeHtml(tgtName)} <span class="${badgeClass}">${escapeHtml(engineLabel + cacheSuffix)}</span>`;

    if (resultLoading) resultLoading.classList.add("hidden");
    if (resultActions) resultActions.classList.remove("hidden");
    resultText.textContent = data.translatedText;
    resultText.classList.remove("hidden");

    if (data.phonetic) {
      phoneticText.textContent = `/${data.phonetic}/`;
      phoneticText.classList.remove("hidden");
    } else {
      phoneticText.classList.add("hidden");
    }

    if (data.subtext && settingInputs.enabledSubtextRadar.checked) {
      subtextBox.innerHTML = `<div class="subtext-head"><span>🍋 ${escapeHtml(t.subtextTitle)}</span><span class="subtext-tag">${escapeHtml(data.subtext.tag)}</span></div><div>${escapeHtml(data.subtext.meaning)}</div>`;
      subtextBox.classList.remove("hidden");
    } else {
      subtextBox.classList.add("hidden");
    }

    if (Array.isArray(data.slang) && data.slang.length > 0 && settingInputs.enabledSlangDecoder.checked) {
      slangBox.innerHTML = `<div class="slang-title">🔍 ${escapeHtml(t.slangTitle)}</div>` +
        data.slang.map((s) => `<div><span class="slang-term">${escapeHtml(s.term)}</span><strong>${escapeHtml(s.expand)}</strong> — ${escapeHtml(s.meaning)}</div>`).join("");
      slangBox.classList.remove("hidden");
    } else {
      slangBox.classList.add("hidden");
    }

    if (data.explanation && settingInputs.enabledExplanation.checked) {
      const exp = data.explanation;
      const summaryParts = [];
      let expHtml = "";
      if (exp.note) {
        summaryParts.push(exp.note);
        expHtml += `<div class="explain-title">${escapeHtml(t.explainTitle)}</div><div>${escapeHtml(exp.note)}</div>`;
      }
      if (Array.isArray(exp.keywords) && exp.keywords.length > 0) {
        summaryParts.push(exp.keywords.map((k) => `${k.word}: ${k.meaning}`).join("；"));
        expHtml += `<div class="explain-title" style="margin-top:4px">${escapeHtml(t.vocabLabel)}</div>` +
          exp.keywords
            .map((k) => `<div class="explain-kw-row"><span class="explain-kw-word">${escapeHtml(k.word)}</span><span>${escapeHtml(k.meaning)}</span></div>`)
            .join("");
      }
      if (Array.isArray(exp.alternatives) && exp.alternatives.length > 0) {
        expHtml += `<div class="explain-title" style="margin-top:4px">${escapeHtml(t.altLabel)}</div>` +
          exp.alternatives.map((a) => `<div>· ${escapeHtml(a)}</div>`).join("");
      }
      if (exp.example) {
        expHtml += `<div class="explain-example">${escapeHtml(t.exampleLabel)}：${escapeHtml(exp.example)}</div>`;
      }
      lastExplainSummary = summaryParts.join(" | ").slice(0, 260);
      explainBox.innerHTML = expHtml;
      explainBox.classList.remove("hidden");
      dictBox.classList.add("hidden");
    } else {
      explainBox.classList.add("hidden");
      if (Array.isArray(data.dict) && data.dict.length > 0) {
        dictBox.innerHTML = data.dict
          .map((d) => `<div><span class="dict-pos">${escapeHtml(d.pos)}</span>${escapeHtml(d.terms.join("、"))}</div>`)
          .join("");
        dictBox.classList.remove("hidden");
      } else {
        dictBox.classList.add("hidden");
      }
    }

    syncPopupFavoriteIcon();
    loadVitaminStats();
    refreshCacheStats();
  } catch (err) {
    if (reqId !== popupTranslateReqId) return;
    if (resultLoading) resultLoading.classList.add("hidden");
    resultBox.classList.add("hidden");
    errorBox.textContent = err?.message || t.genericError;
    errorBox.classList.remove("hidden");
  } finally {
    if (reqId === popupTranslateReqId) {
      translateBtn.disabled = false;
    }
  }
}

copyBtn.addEventListener("click", async () => {
  if (!lastTranslated) return;
  try {
    await navigator.clipboard.writeText(lastTranslated);
    copyBtn.classList.add("success");
    copyBtn.innerHTML = ICONS.check;
    copyBtn.title = t.copiedTitle;
    setTimeout(() => {
      copyBtn.classList.remove("success");
      copyBtn.innerHTML = ICONS.copy;
      copyBtn.title = t.copyTitle;
    }, 1500);
  } catch {
    errorBox.textContent = t.copyError;
    errorBox.classList.remove("hidden");
  }
});

speakBtn.addEventListener("click", () => {
  if (!lastTranslated || !window.speechSynthesis) return;
  const now = Date.now();
  const useSlow = (now - lastPopupSpeakAt < 2500) ? !lastPopupSpeakSlow : false;
  lastPopupSpeakAt = now;
  lastPopupSpeakSlow = useSlow;

  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(lastTranslated);
  const isEn = (lastTargetLang || "").toLowerCase().startsWith("en");
  utter.lang = isEn ? (settingInputs.speechAccent.value || "en-US") : (lastTargetLang || "zh-CN");
  utter.rate = useSlow ? 0.7 : 1.0;
  window.speechSynthesis.speak(utter);
});

// ==================== Feature: Random Review & Vitamin C Stats ====================
const STREAK_FLAME_SVG = `<svg class="vit-streak-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <path d="M12.6 2.5C12.6 2.5 17.5 6.8 17.5 12.2C17.5 15.8 15 19.5 11.8 19.5C8.5 19.5 6.5 16.9 6.5 13.7C6.5 11.1 7.9 8.7 9.4 7.4C9.1 9.1 10.1 10.3 11 10.7C10.4 7.6 12.6 2.5 12.6 2.5Z" fill="#F97316"/>
  <path d="M12 11.2C12 11.2 14.3 13.2 14.3 15.6C14.3 17.3 13.2 18.6 11.8 18.6C10.4 18.6 9.5 17.4 9.5 15.9C9.5 14.4 10.7 12.5 12 11.2Z" fill="#FDE047"/>
</svg>`;

const LOCK_BADGE_SVG = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <rect x="3.5" y="7.2" width="9" height="6.3" rx="1.6"/>
  <path d="M5.5 7.2V5.3a2.5 2.5 0 0 1 5 0v1.9"/>
</svg>`;

const ACCESSORIES = [
  {
    id: "none",
    need: 0,
    svg: `<svg class="acc-svg" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 7.2C12 5.9 11.5 5 11.1 4.5" stroke="#92400E" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M12.2 6.9C12.8 4.1 15.6 3.1 17.7 4C17.1 6.5 14.7 7.7 12.2 6.9Z" fill="#22C55E"/>
      <path d="M3.4 13.8C3.4 12.6 4.4 11.9 5.1 11C6.4 8.4 9.1 6.9 12 6.9C14.9 6.9 17.6 8.4 18.9 11C19.6 11.9 20.6 12.6 20.6 13.8C20.6 15 19.6 15.7 18.9 16.6C17.6 19.2 14.9 20.7 12 20.7C9.1 20.7 6.4 19.2 5.1 16.6C4.4 15.7 3.4 15 3.4 13.8Z" fill="#FDE047" stroke="#EAB308" stroke-width="0.9"/>
      <path d="M7.1 10.6C8 9.3 9.3 8.6 10.6 8.3" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" opacity="0.75"/>
      <circle cx="9.2" cy="13.6" r="1.35" fill="#451A03"/>
      <circle cx="14.8" cy="13.6" r="1.35" fill="#451A03"/>
      <circle cx="8.8" cy="13.1" r="0.48" fill="#FFFFFF"/>
      <circle cx="14.4" cy="13.1" r="0.48" fill="#FFFFFF"/>
      <path d="M10.8 15.2C11.2 16 12.8 16 13.2 15.2" stroke="#451A03" stroke-width="1.15" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: "bow",
    need: 5,
    svg: `<svg class="acc-svg" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M10.5 12L4.2 7.4C3.5 9.1 3.5 14.9 4.2 16.6L10.5 12Z" fill="#FB7185" stroke="#E11D48" stroke-width="0.9" stroke-linejoin="round"/>
      <path d="M13.5 12L19.8 7.4C20.5 9.1 20.5 14.9 19.8 16.6L13.5 12Z" fill="#FB7185" stroke="#E11D48" stroke-width="0.9" stroke-linejoin="round"/>
      <path d="M10.4 13.6L7.6 19.2L10.6 18.2L11.6 14.2Z" fill="#F43F5E"/>
      <path d="M13.6 13.6L16.4 19.2L13.4 18.2L12.4 14.2Z" fill="#F43F5E"/>
      <circle cx="12" cy="12" r="2.6" fill="#F43F5E" stroke="#E11D48" stroke-width="0.9"/>
      <circle cx="11.3" cy="11.2" r="0.7" fill="#FFE4E6" opacity="0.85"/>
    </svg>`
  },
  {
    id: "headphones",
    need: 15,
    svg: `<svg class="acc-svg" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4.8 13.2V11.8C4.8 7.7 8 4.5 12 4.5C16 4.5 19.2 7.7 19.2 11.8V13.2" stroke="#334155" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="3.2" y="12.2" width="3.8" height="7.2" rx="1.8" fill="#6366F1" stroke="#4338CA" stroke-width="0.8"/>
      <rect x="17" y="12.2" width="3.8" height="7.2" rx="1.8" fill="#6366F1" stroke="#4338CA" stroke-width="0.8"/>
      <line x1="4.7" y1="14" x2="4.7" y2="17.4" stroke="#C7D2FE" stroke-width="1" stroke-linecap="round"/>
      <line x1="18.5" y1="14" x2="18.5" y2="17.4" stroke="#C7D2FE" stroke-width="1" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: "sunglasses",
    need: 30,
    svg: `<svg class="acc-svg" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2.6" y="8.2" width="8.1" height="6.2" rx="2.3" fill="#1E293B" stroke="#0F172A" stroke-width="0.9"/>
      <rect x="13.3" y="8.2" width="8.1" height="6.2" rx="2.3" fill="#1E293B" stroke="#0F172A" stroke-width="0.9"/>
      <path d="M10.7 10.7H13.3" stroke="#0F172A" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M4.5 10.2L6.6 10.2" stroke="#94A3B8" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M15.2 10.2L17.3 10.2" stroke="#94A3B8" stroke-width="1.2" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: "crown",
    need: 50,
    svg: `<svg class="acc-svg" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3.6 17.6L5 8.4L9.2 12.2L12 6.2L14.8 12.2L19 8.4L20.4 17.6H3.6Z" fill="#FBBF24" stroke="#B45309" stroke-width="1" stroke-linejoin="round"/>
      <rect x="4.2" y="17.4" width="15.6" height="2.2" rx="1" fill="#F59E0B" stroke="#B45309" stroke-width="0.8"/>
      <circle cx="12" cy="14.2" r="1.2" fill="#EF4444"/>
      <circle cx="7.8" cy="14.8" r="0.9" fill="#3B82F6"/>
      <circle cx="16.2" cy="14.8" r="0.9" fill="#22C55E"/>
    </svg>`
  }
];

function renderVitaminBar(stats) {
  if (!stats) return;
  lastVitaminStats = stats;

  const today = stats.todayDrops || 0;
  const streak = stats.streakDays || 0;
  const total = stats.totalDrops || 0;
  const active = stats.activeAccessory || "none";

  const todayHtml = escapeHtml(t.vitTodayLabel).replace(
    "{today}",
    `<span class="vit-num">${today}</span>`
  );
  const streakHtml = escapeHtml(t.vitStreakLabel).replace(
    "{streak}",
    `<span class="vit-num">${streak}</span>`
  );
  vitSummaryEl.innerHTML = `<span>${todayHtml}</span><span class="vit-dot">·</span><span>${STREAK_FLAME_SVG}${streakHtml}</span>`;

  const nextLocked = ACCESSORIES.find((a) => total < a.need);
  if (vitProgressFillEl && vitProgressTextEl) {
    if (nextLocked) {
      const pct = Math.min(100, Math.max(4, Math.round((total / nextLocked.need) * 100)));
      const nextName = t.accNames?.[nextLocked.id] || nextLocked.id;
      vitProgressFillEl.style.width = `${pct}%`;
      vitProgressTextEl.textContent = t.vitNextUnlock
        .replace("{total}", String(total))
        .replace("{need}", String(nextLocked.need))
        .replace("{name}", nextName);
    } else {
      vitProgressFillEl.style.width = "100%";
      vitProgressTextEl.textContent = t.vitAllUnlocked;
    }
  }

  if (vitActiveLabelEl) {
    const activeName = t.accNames?.[active] || active;
    vitActiveLabelEl.textContent = t.vitActivePrefix.replace("{name}", activeName);
  }

  accPickerEl.innerHTML = "";

  for (const acc of ACCESSORIES) {
    const unlocked = total >= acc.need;
    const accName = t.accNames?.[acc.id] || acc.id;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `acc-btn${active === acc.id ? " active" : ""}`;
    btn.innerHTML = unlocked ? acc.svg : `${acc.svg}<span class="acc-lock" aria-hidden="true">${LOCK_BADGE_SVG}</span>`;
    btn.disabled = !unlocked;
    btn.setAttribute("aria-label", accName);
    btn.title = unlocked
      ? accName
      : t.accLockPrefix
          .replace("{name}", accName)
          .replace("{need}", String(acc.need))
          .replace("{total}", String(total));
    btn.addEventListener("click", async () => {
      const resp = await chrome.runtime.sendMessage({ type: "SET_ACCESSORY", payload: { accessory: acc.id } });
      if (resp?.ok && resp.data) {
        renderVitaminBar(resp.data);
      }
    });
    accPickerEl.appendChild(btn);
  }
}

async function loadVitaminStats() {
  const resp = await chrome.runtime.sendMessage({ type: "GET_STATS" });
  if (resp?.ok && resp.data) {
    renderVitaminBar(resp.data);
  }
}

function pickRandomReview() {
  if (!Array.isArray(allFavorites) || allFavorites.length === 0) {
    reviewCardEl.classList.add("hidden");
    currentReviewItem = null;
    return;
  }
  const idx = Math.floor(Math.random() * allFavorites.length);
  currentReviewItem = allFavorites[idx];
  reviewSourceEl.textContent = currentReviewItem.source;
  reviewAnswerEl.textContent = t.reviewReveal;
  reviewAnswerEl.classList.add("blurred");
  reviewCardEl.classList.remove("hidden");
}

reviewAnswerEl.addEventListener("click", async () => {
  if (!currentReviewItem) return;
  if (reviewAnswerEl.classList.contains("blurred")) {
    reviewAnswerEl.classList.remove("blurred");
    reviewAnswerEl.textContent = currentReviewItem.translation;
    const resp = await chrome.runtime.sendMessage({ type: "ADD_DROPS", payload: { amount: 2 } });
    if (resp?.ok && resp.data) renderVitaminBar(resp.data);
  } else {
    reviewAnswerEl.classList.add("blurred");
    reviewAnswerEl.textContent = t.reviewReveal;
  }
});

reviewNextBtn.addEventListener("click", pickRandomReview);

reviewSpeakBtn.addEventListener("click", () => {
  if (!currentReviewItem || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(currentReviewItem.source);
  u.lang = settingInputs.speechAccent.value || "en-US";
  window.speechSynthesis.speak(u);
});

// ==================== Favorites ====================
function setPopupFavButton(favorited) {
  favBtn.classList.toggle("favorited", Boolean(favorited));
  favBtn.innerHTML = favorited ? ICONS.heartFilled : ICONS.heartOutline;
  favBtn.title = favorited ? t.favRemoveTitle : t.favAddTitle;
}

async function syncPopupFavoriteIcon() {
  const resp = await chrome.runtime.sendMessage({ type: "GET_FAVORITES" });
  if (resp?.ok && Array.isArray(resp.data)) {
    allFavorites = resp.data;
    const key = `${lastSource.trim().toLowerCase()}__${lastTargetLang}`;
    const exists = allFavorites.some((f) => `${(f.source || "").trim().toLowerCase()}__${f.targetLang || ""}` === key);
    setPopupFavButton(exists);
  }
}

favBtn.addEventListener("click", async () => {
  if (!lastSource || !lastTranslated) return;
  const resp = await chrome.runtime.sendMessage({
    type: "TOGGLE_FAVORITE",
    payload: {
      source: lastSource,
      translation: lastTranslated,
      phonetic: lastPhonetic,
      explanation: lastExplanation,
      explanationSummary: lastExplainSummary,
      sourceLang: lastSourceLang,
      targetLang: lastTargetLang
    }
  });
  if (resp?.ok && resp.data) {
    allFavorites = resp.data.favorites || [];
    setPopupFavButton(resp.data.favorited);
  }
});

function renderFavExplanationHtml(item) {
  const exp = item.explanation;
  if (exp && (exp.note || (Array.isArray(exp.keywords) && exp.keywords.length > 0) || (Array.isArray(exp.alternatives) && exp.alternatives.length > 0) || exp.example)) {
    let html = `<div class="fav-explain">`;
    if (exp.note) {
      html += `<div class="fav-exp-sec"><div class="fav-exp-label">${escapeHtml(t.explainTitle)}</div><div class="fav-exp-text">${escapeHtml(exp.note)}</div></div>`;
    }
    if (Array.isArray(exp.keywords) && exp.keywords.length > 0) {
      html += `<div class="fav-exp-sec"><div class="fav-exp-label">${escapeHtml(t.vocabLabel)}</div>` +
        exp.keywords.map((k) => `<div class="explain-kw-row"><span class="explain-kw-word">${escapeHtml(k.word)}</span><span>${escapeHtml(k.meaning)}</span></div>`).join("") +
        `</div>`;
    }
    if (Array.isArray(exp.alternatives) && exp.alternatives.length > 0) {
      html += `<div class="fav-exp-sec"><div class="fav-exp-label">${escapeHtml(t.altLabel)}</div>` +
        exp.alternatives.map((a) => `<div class="fav-alt-item">${escapeHtml(a)}</div>`).join("") +
        `</div>`;
    }
    if (exp.example) {
      html += `<div class="fav-exp-sec"><div class="fav-exp-label">${escapeHtml(t.exampleLabel)}</div><div class="fav-exp-text">${escapeHtml(exp.example)}</div></div>`;
    }
    html += `</div>`;
    return html;
  }
  if (item.explanationSummary) {
    return `<div class="fav-meta">${escapeHtml(item.explanationSummary)}</div>`;
  }
  return "";
}

function showFavListView() {
  activeFavItem = null;
  favDetailView.classList.add("hidden");
  favListView.classList.remove("hidden");
}

function showFavDetailView(item) {
  activeFavItem = item;
  favDetailSpeak.title = t.speakTitle;
  favDetailCopy.title = t.copyTitle;
  favDetailCopy.innerHTML = ICONS.copy;
  favDetailCopy.classList.remove("success");
  favDetailDel.title = t.favRemoveTitle;

  favDetailBody.innerHTML = `
    <div class="fav-detail-source">${escapeHtml(item.source)}</div>
    <div class="fav-detail-translation">${escapeHtml(item.translation)}</div>
    ${item.phonetic ? `<div class="fav-meta">/${escapeHtml(item.phonetic)}/</div>` : ""}
    ${renderFavExplanationHtml(item)}
  `;

  favListView.classList.add("hidden");
  favDetailView.classList.remove("hidden");
}

favBackBtn.addEventListener("click", showFavListView);

favDetailSpeak.addEventListener("click", () => {
  if (!activeFavItem || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(activeFavItem.translation || activeFavItem.source);
  u.lang = activeFavItem.targetLang || "en";
  window.speechSynthesis.speak(u);
});

favDetailCopy.addEventListener("click", async () => {
  if (!activeFavItem) return;
  try {
    await navigator.clipboard.writeText(`${activeFavItem.source}\n${activeFavItem.translation}`);
    favDetailCopy.classList.add("success");
    favDetailCopy.innerHTML = ICONS.check;
    setTimeout(() => {
      favDetailCopy.classList.remove("success");
      favDetailCopy.innerHTML = ICONS.copy;
    }, 1200);
  } catch {
    // ignore
  }
});

favDetailDel.addEventListener("click", async () => {
  if (!activeFavItem) return;
  const resp = await chrome.runtime.sendMessage({ type: "DELETE_FAVORITE", payload: { id: activeFavItem.id } });
  if (resp?.ok && Array.isArray(resp.data)) {
    allFavorites = resp.data;
    showFavListView();
    renderFavorites();
  }
});

function renderFavorites() {
  const q = (favSearchEl.value || "").trim().toLowerCase();
  const filtered = q
    ? allFavorites.filter((item) =>
        (item.source || "").toLowerCase().includes(q) ||
        (item.translation || "").toLowerCase().includes(q) ||
        (item.explanationSummary || "").toLowerCase().includes(q) ||
        (item.explanation?.note || "").toLowerCase().includes(q)
      )
    : allFavorites;

  favCountEl.textContent = String(filtered.length);

  if (filtered.length === 0) {
    favListEl.innerHTML = "";
    favEmptyEl.classList.remove("hidden");
    return;
  }

  favEmptyEl.classList.add("hidden");
  favListEl.innerHTML = filtered.map((item) => `
    <div class="fav-card" data-id="${escapeHtml(item.id)}" role="button" tabindex="0">
      <div class="fav-card-main">
        <div class="fav-source">${escapeHtml(item.source)}</div>
        <div class="fav-translation">${escapeHtml(item.translation)}</div>
      </div>
      <div class="fav-card-actions">
        <button class="flat-icon-btn favorited fav-del" title="${escapeHtml(t.favRemoveTitle)}">${ICONS.heartFilled}</button>
        <span class="fav-chevron" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </span>
      </div>
    </div>
  `).join("");

  favListEl.querySelectorAll(".fav-card").forEach((cardEl) => {
    const id = cardEl.getAttribute("data-id");
    const item = filtered.find((f) => f.id === id);
    if (!item) return;

    cardEl.addEventListener("click", () => showFavDetailView(item));
    cardEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        showFavDetailView(item);
      }
    });

    cardEl.querySelector(".fav-del").addEventListener("click", async (e) => {
      e.stopPropagation();
      const resp = await chrome.runtime.sendMessage({ type: "DELETE_FAVORITE", payload: { id } });
      if (resp?.ok && Array.isArray(resp.data)) {
        allFavorites = resp.data;
        renderFavorites();
      }
    });
  });
}

async function loadFavorites() {
  const resp = await chrome.runtime.sendMessage({ type: "GET_FAVORITES" });
  if (resp?.ok && Array.isArray(resp.data)) {
    allFavorites = resp.data;
    renderFavorites();
  }
}

favSearchEl.addEventListener("input", renderFavorites);

const AI_PRESETS = {
  deepseek: {
    endpoint: "https://api.deepseek.com/v1/chat/completions",
    model: "deepseek-chat"
  },
  gemini: {
    endpoint: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    model: "gemini-2.5-flash"
  },
  groq: {
    endpoint: "https://api.groq.com/openai/v1/chat/completions",
    model: "llama-3.3-70b-versatile"
  },
  siliconflow: {
    endpoint: "https://api.siliconflow.cn/v1/chat/completions",
    model: "Qwen/Qwen2.5-7B-Instruct"
  },
  openai: {
    endpoint: "https://api.openai.com/v1/chat/completions",
    model: "gpt-4o-mini"
  }
};

const aiConfigHintEl = document.getElementById("aiConfigHint");
const testAiBtn = document.getElementById("testAiBtn");
const testAiStatusEl = document.getElementById("testAiStatus");

function syncPresetHighlight() {
  const ep = (settingInputs.openaiEndpoint.value || "").trim().toLowerCase();
  document.querySelectorAll(".preset-chip").forEach((btn) => {
    const preset = AI_PRESETS[btn.dataset.preset];
    const matchHost = preset?.endpoint ? new URL(preset.endpoint).hostname : "";
    btn.classList.toggle("active", Boolean(matchHost && ep.includes(matchHost)));
  });
}

function validateAiConfigUi(autoSwitchedName = "") {
  if (!aiConfigHintEl) return;
  const ep = (settingInputs.openaiEndpoint.value || "").trim().toLowerCase();
  const model = (settingInputs.openaiModel.value || "").trim();
  const key = (settingInputs.openaiApiKey.value || "").trim();

  if (autoSwitchedName) {
    aiConfigHintEl.textContent = currentUiLocale === "en"
      ? `Detected ${autoSwitchedName} key — auto-switched Endpoint & Model.`
      : `已自动识别为 ${autoSwitchedName} Key，并为你切换好接口地址与模型。`;
    aiConfigHintEl.className = "ai-config-hint info";
    return;
  }

  let warn = "";
  if (ep.includes("deepseek.com") && model && !/deepseek/i.test(model)) {
    warn = currentUiLocale === "en"
      ? `Endpoint is DeepSeek, but model "${model}" doesn't match. Try "deepseek-chat".`
      : `当前接口是 DeepSeek，但模型名「${model}」不匹配，建议改为 deepseek-chat。`;
  } else if (ep.includes("api.openai.com") && model && /^(deepseek|gemini|qwen|llama)/i.test(model)) {
    warn = currentUiLocale === "en"
      ? `Endpoint is OpenAI, but model "${model}" belongs to another provider. Click the preset chip above.`
      : `当前接口是 OpenAI，但模型名「${model}」属于其他平台，请点击上方对应快捷按钮。`;
  } else if (ep.includes("generativelanguage.googleapis.com") && model && !/gemini/i.test(model)) {
    warn = currentUiLocale === "en"
      ? `Endpoint is Gemini, but model "${model}" doesn't match. Try "gemini-2.5-flash".`
      : `当前接口是 Gemini，但模型名「${model}」不匹配，建议改为 gemini-2.5-flash。`;
  } else if (ep.includes("api.openai.com") && key && /^sk-[a-f0-9]{32}$/i.test(key)) {
    warn = currentUiLocale === "en"
      ? `This looks like a DeepSeek key (32-char hex). If it's DeepSeek, click the DeepSeek preset above.`
      : `检测到你填写的 Key 格式类似 DeepSeek（32位十六进制），如果是 DeepSeek 请先点上方「DeepSeek」快捷按钮。`;
  }

  if (warn) {
    aiConfigHintEl.textContent = warn;
    aiConfigHintEl.className = "ai-config-hint";
  } else {
    aiConfigHintEl.textContent = "";
    aiConfigHintEl.className = "ai-config-hint hidden";
  }
}

document.querySelectorAll(".preset-chip").forEach((btn) => {
  btn.addEventListener("click", () => {
    const preset = AI_PRESETS[btn.dataset.preset];
    if (!preset) return;
    settingInputs.openaiEndpoint.value = preset.endpoint;
    settingInputs.openaiModel.value = preset.model;
    syncPresetHighlight();
    validateAiConfigUi();
    if (testAiStatusEl) {
      testAiStatusEl.textContent = "";
      testAiStatusEl.className = "ai-test-status";
    }
    saveSettings();
    settingInputs.openaiApiKey.focus();
  });
});

if (testAiBtn) {
  testAiBtn.addEventListener("click", async () => {
    await saveSettings();
    testAiBtn.disabled = true;
    testAiStatusEl.className = "ai-test-status";
    testAiStatusEl.textContent = t.testAiTesting || "测试中...";
    try {
      const resp = await chrome.runtime.sendMessage({
        type: "TEST_AI_CONNECTION",
        payload: {
          openaiEndpoint: settingInputs.openaiEndpoint.value.trim(),
          openaiApiKey: settingInputs.openaiApiKey.value.trim(),
          openaiModel: settingInputs.openaiModel.value.trim()
        }
      });
      if (resp?.ok) {
        testAiStatusEl.className = "ai-test-status ok";
        testAiStatusEl.textContent = `${t.testAiOk || "✓ 连接成功"} (${resp.data?.latencyMs || 0}ms)`;
      } else {
        testAiStatusEl.className = "ai-test-status err";
        testAiStatusEl.textContent = resp?.error || "连接失败";
      }
    } catch (err) {
      testAiStatusEl.className = "ai-test-status err";
      testAiStatusEl.textContent = err?.message || "连接失败";
    } finally {
      testAiBtn.disabled = false;
    }
  });
}

const cacheStatsLabelEl = document.getElementById("cacheStatsLabel");
const clearCacheBtnEl = document.getElementById("clearCacheBtn");

async function refreshCacheStats() {
  if (!cacheStatsLabelEl) return;
  try {
    const resp = await chrome.runtime.sendMessage({ type: "GET_CACHE_STATS" });
    if (resp?.ok && resp.data) {
      cacheStatsLabelEl.textContent = t.cacheCountTemplate.replace("{count}", String(resp.data.count || 0));
    }
  } catch {
    // ignore
  }
}

clearCacheBtnEl?.addEventListener("click", async () => {
  try {
    const resp = await chrome.runtime.sendMessage({ type: "CLEAR_TRANSLATION_CACHE" });
    if (resp?.ok) {
      cacheStatsLabelEl.textContent = t.cacheCountTemplate.replace("{count}", "0");
      clearCacheBtnEl.textContent = t.cacheClearedBtn;
      setTimeout(() => {
        clearCacheBtnEl.textContent = t.clearCacheBtn;
      }, 1400);
    }
  } catch {
    // ignore
  }
});

refreshCacheStats();

document.getElementById("openWelcomeBtn")?.addEventListener("click", () => {
  chrome.tabs.create({ url: chrome.runtime.getURL("welcome.html") });
});

// ==================== Settings Sync ====================
function toggleEngineFields() {
  const val = settingInputs.engine.value;
  youdaoOfficialFields.classList.toggle("hidden", val !== "youdao-official");
  openaiFields.classList.toggle("hidden", val !== "openai");
}

function showSaved() {
  if (saveStatusTimer) clearTimeout(saveStatusTimer);
  saveStatus.textContent = t.saved;
  saveStatusTimer = setTimeout(() => {
    saveStatus.textContent = "";
  }, 1800);
}

async function saveSettings() {
  const payload = {
    uiLanguage: settingInputs.uiLanguage.value,
    speechAccent: settingInputs.speechAccent.value,
    enabledSelection: settingInputs.enabledSelection.checked,
    enabledDblClickBubble: settingInputs.enabledDblClickBubble.checked,
    enabledExplanation: settingInputs.enabledExplanation.checked,
    enabledSubtextRadar: settingInputs.enabledSubtextRadar.checked,
    enabledSlangDecoder: settingInputs.enabledSlangDecoder.checked,
    enabledWordSwap: settingInputs.enabledWordSwap.checked,
    enabledPageTranslateBtn: settingInputs.enabledPageTranslateBtn.checked,
    pageTranslateMode: settingInputs.pageTranslateMode.value,
    triggerFollowMouse: settingInputs.triggerFollowMouse.checked,
    autoTranslateSelection: settingInputs.autoTranslateSelection.checked,
    selectionTargetLang: settingInputs.selectionTargetLang.value,
    enabledInputTranslate: settingInputs.enabledInputTranslate.checked,
    inputTriggerTripleSpace: settingInputs.inputTriggerTripleSpace.checked,
    inputTriggerAltT: settingInputs.inputTriggerAltT.checked,
    inputTargetLang: settingInputs.inputTargetLang.value,
    engine: settingInputs.engine.value,
    youdaoAppKey: settingInputs.youdaoAppKey.value.trim(),
    youdaoAppSecret: settingInputs.youdaoAppSecret.value.trim(),
    openaiEndpoint: settingInputs.openaiEndpoint.value.trim(),
    openaiApiKey: settingInputs.openaiApiKey.value.trim(),
    openaiModel: settingInputs.openaiModel.value.trim(),
    smartAiRouting: settingInputs.smartAiRouting.checked
  };

  await chrome.storage.sync.set(payload);
  showSaved();
}

async function init() {
  const resp = await chrome.runtime.sendMessage({ type: "GET_SETTINGS" });
  if (resp?.ok && resp.data) {
    const s = resp.data;
    settingInputs.uiLanguage.value = s.uiLanguage || "auto";
    settingInputs.speechAccent.value = s.speechAccent || "en-US";
    applyI18n(settingInputs.uiLanguage.value);
    updateCharCount();

    settingInputs.enabledSelection.checked = Boolean(s.enabledSelection);
    settingInputs.enabledDblClickBubble.checked = s.enabledDblClickBubble !== false;
    settingInputs.enabledExplanation.checked = s.enabledExplanation !== false;
    settingInputs.enabledSubtextRadar.checked = s.enabledSubtextRadar !== false;
    settingInputs.enabledSlangDecoder.checked = s.enabledSlangDecoder !== false;
    settingInputs.enabledWordSwap.checked = s.enabledWordSwap !== false;
    settingInputs.enabledPageTranslateBtn.checked = s.enabledPageTranslateBtn !== false;
    settingInputs.pageTranslateMode.value = s.pageTranslateMode || "bilingual";
    settingInputs.triggerFollowMouse.checked = s.triggerFollowMouse !== false;
    settingInputs.autoTranslateSelection.checked = Boolean(s.autoTranslateSelection);
    settingInputs.selectionTargetLang.value = s.selectionTargetLang || SYSTEM_TARGET_LANG;
    settingInputs.enabledInputTranslate.checked = Boolean(s.enabledInputTranslate);
    settingInputs.inputTriggerTripleSpace.checked = Boolean(s.inputTriggerTripleSpace);
    settingInputs.inputTriggerAltT.checked = Boolean(s.inputTriggerAltT);
    settingInputs.inputTargetLang.value = s.inputTargetLang || (SYSTEM_TARGET_LANG === "en" ? "zh-CN" : "en");
    settingInputs.engine.value = (s.engine === "microsoft" ? "youdao" : s.engine) || "youdao";
    settingInputs.youdaoAppKey.value = s.youdaoAppKey || "";
    settingInputs.youdaoAppSecret.value = s.youdaoAppSecret || "";
    settingInputs.openaiEndpoint.value = s.openaiEndpoint || "https://api.openai.com/v1/chat/completions";
    settingInputs.openaiApiKey.value = s.openaiApiKey || "";
    settingInputs.openaiModel.value = s.openaiModel || "gpt-4o-mini";
    settingInputs.smartAiRouting.checked = s.smartAiRouting !== false;

    // Sync popup default target lang with selection target lang
    targetLangEl.value = s.selectionTargetLang || SYSTEM_TARGET_LANG;
    toggleEngineFields();
    syncPresetHighlight();
    validateAiConfigUi();
  }

  let textSaveTimer = null;
  const textFieldKeys = new Set(["youdaoAppKey", "youdaoAppSecret", "openaiEndpoint", "openaiApiKey", "openaiModel"]);

  for (const [key, el] of Object.entries(settingInputs)) {
    el.addEventListener("change", () => {
      if (el === settingInputs.engine) toggleEngineFields();
      if (el === settingInputs.uiLanguage) {
        applyI18n(settingInputs.uiLanguage.value);
        updateCharCount();
      }
      syncPresetHighlight();
      validateAiConfigUi();
      saveSettings();
    });

    if (textFieldKeys.has(key)) {
      el.addEventListener("input", () => {
        // Auto-detect Gemini / Groq keys if endpoint is still default OpenAI
        let autoSwitched = "";
        if (el === settingInputs.openaiApiKey) {
          const val = el.value.trim();
          const curEp = settingInputs.openaiEndpoint.value.trim();
          const isDefaultEp = !curEp || /^https?:\/\/api\.openai\.com(\/|$)/i.test(curEp);
          if (isDefaultEp && val.startsWith("AIza")) {
            settingInputs.openaiEndpoint.value = AI_PRESETS.gemini.endpoint;
            settingInputs.openaiModel.value = AI_PRESETS.gemini.model;
            autoSwitched = "Gemini";
          } else if (isDefaultEp && val.startsWith("gsk_")) {
            settingInputs.openaiEndpoint.value = AI_PRESETS.groq.endpoint;
            settingInputs.openaiModel.value = AI_PRESETS.groq.model;
            autoSwitched = "Groq";
          }
        }
        syncPresetHighlight();
        validateAiConfigUi(autoSwitched);
        if (textSaveTimer) clearTimeout(textSaveTimer);
        textSaveTimer = setTimeout(() => {
          saveSettings();
        }, 300);
      });
    }
  }

  loadVitaminStats();
  chrome.runtime.sendMessage({ type: "GET_FAVORITES" }).then((favResp) => {
    if (favResp?.ok && Array.isArray(favResp.data)) {
      allFavorites = favResp.data;
      pickRandomReview();
    }
  }).catch(() => {});

  inputTextEl.focus();
}

init();
