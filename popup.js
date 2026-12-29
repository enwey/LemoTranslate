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
    reviewTitle: "🍋 随机回顾",
    reviewReveal: "点击揭晓译文",
    vitTemplate: "🍋 今日 {today} 滴 · 连续 {streak} 天",
    accLockPrefix: "累计 {need} 滴解锁",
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
    reviewTitle: "🍋 隨機回顧",
    reviewReveal: "點擊揭曉譯文",
    vitTemplate: "🍋 今日 {today} 滴 · 連續 {streak} 天",
    accLockPrefix: "累計 {need} 滴解鎖",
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
    reviewTitle: "🍋 Quick Review",
    reviewReveal: "Click to reveal translation",
    vitTemplate: "🍋 {today} drops today · {streak}d streak",
    accLockPrefix: "Unlock at {need} drops",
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

async function runTranslate() {
  const text = inputTextEl.value.trim();
  if (!text) {
    errorBox.textContent = t.emptyError;
    errorBox.classList.remove("hidden");
    return;
  }

  errorBox.classList.add("hidden");
  translateBtn.disabled = true;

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
    const badgeClass = data.engine === "openai" ? "engine-pill ai" : "engine-pill free";
    detectedMeta.innerHTML = `${escapeHtml(srcName)} → ${escapeHtml(tgtName)} <span class="${badgeClass}">${escapeHtml(engineLabel)}</span>`;

    resultText.textContent = data.translatedText;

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

    await syncPopupFavoriteIcon();
    resultBox.classList.remove("hidden");
  } catch (err) {
    resultBox.classList.add("hidden");
    errorBox.textContent = err?.message || t.genericError;
    errorBox.classList.remove("hidden");
  } finally {
    translateBtn.disabled = false;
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
const ACCESSORIES = [
  { id: "none", icon: "🍋", need: 0 },
  { id: "bow", icon: "🎀", need: 5 },
  { id: "headphones", icon: "🎧", need: 15 },
  { id: "sunglasses", icon: "🕶️", need: 30 },
  { id: "crown", icon: "👑", need: 50 }
];

function renderVitaminBar(stats) {
  if (!stats) return;
  vitSummaryEl.textContent = t.vitTemplate
    .replace("{today}", String(stats.todayDrops || 0))
    .replace("{streak}", String(stats.streakDays || 0));

  const total = stats.totalDrops || 0;
  const active = stats.activeAccessory || "none";
  accPickerEl.innerHTML = "";

  for (const acc of ACCESSORIES) {
    const unlocked = total >= acc.need;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `acc-btn${active === acc.id ? " active" : ""}`;
    btn.textContent = acc.icon;
    btn.disabled = !unlocked;
    btn.title = unlocked ? acc.icon : t.accLockPrefix.replace("{need}", String(acc.need));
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
