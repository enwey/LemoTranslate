// QuickTranslate Background Service Worker (Chrome & Edge MV3)

function detectSystemTargetLang() {
  try {
    const raw = (chrome.i18n?.getUILanguage?.() || (typeof navigator !== "undefined" ? navigator.language : "") || "").toLowerCase();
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

const SYSTEM_DEFAULT_TARGET = detectSystemTargetLang();

const DEFAULT_SETTINGS = {
  settingsVersion: 4,
  uiLanguage: "auto", // "auto" | "zh-CN" | "zh-TW" | "en"
  enabledSelection: true,
  enabledExplanation: true,
  enabledSubtextRadar: true,
  enabledSlangDecoder: true,
  enabledWordSwap: true,
  enabledPageTranslateBtn: true,
  pageTranslateMode: "bilingual", // "replace" | "bilingual" | "hover-icon" | "hover-word"
  enabledDblClickBubble: true,
  speechAccent: "en-US", // "en-US" | "en-GB"
  autoTranslateSelection: false,
  triggerFollowMouse: true,
  enabledInputTranslate: true,
  inputTriggerTripleSpace: true,
  inputTriggerAltT: true,
  selectionTargetLang: SYSTEM_DEFAULT_TARGET,
  inputTargetLang: SYSTEM_DEFAULT_TARGET === "en" ? "zh-CN" : "en",
  engine: "youdao", // "youdao" | "microsoft" | "google" | "youdao-official" | "mymemory" | "openai"
  youdaoAppKey: "",
  youdaoAppSecret: "",
  openaiEndpoint: "https://api.openai.com/v1/chat/completions",
  openaiApiKey: "",
  openaiModel: "gpt-4o-mini",
  smartAiRouting: true
};

const LANG_NAME_MAP = {
  "auto": "自動偵測",
  "zh-TW": "繁體中文",
  "zh-CN": "簡體中文",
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

function updateContextMenu(uiLanguageSetting) {
  const resolved = uiLanguageSetting && uiLanguageSetting !== "auto"
    ? uiLanguageSetting
    : detectSystemTargetLang();
  const menuTitle = resolved === "en"
    ? "Translate \"%s\" with Lemon Translate"
    : resolved === "zh-TW"
      ? "使用 檸檬翻譯 翻譯「%s」"
      : "使用 柠檬翻译 翻译「%s」";

  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: "quicktranslate-selection",
      title: menuTitle,
      contexts: ["selection"]
    });
  });
}

// Initialize default settings and context menu on install/update
chrome.runtime.onInstalled.addListener(async (details) => {
  const existing = await chrome.storage.sync.get(Object.keys(DEFAULT_SETTINGS));
  const toSet = {};
  const prevVer = Number(existing.settingsVersion || 0);

  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) {
    if (existing[k] === undefined) {
      toSet[k] = v;
    }
  }
  if (prevVer < 2) {
    toSet.selectionTargetLang = detectSystemTargetLang();
    toSet.inputTargetLang = toSet.selectionTargetLang === "en" ? "zh-CN" : "en";
  }
  if (prevVer < 3) {
    toSet.enabledExplanation = true;
  }
  if (prevVer < 4) {
    toSet.enabledSubtextRadar = true;
    toSet.enabledSlangDecoder = true;
    toSet.enabledWordSwap = true;
    toSet.settingsVersion = 4;
  }
  if (Object.keys(toSet).length > 0) {
    await chrome.storage.sync.set(toSet);
  }

  updateContextMenu(existing.uiLanguage || DEFAULT_SETTINGS.uiLanguage);

  // Open minimalist onboarding / usage guide automatically on fresh install
  if (details?.reason === "install") {
    chrome.tabs.create({ url: chrome.runtime.getURL("welcome.html") });
  }

  // Hot-inject updated content.js into already-open tabs so users don't need to manually refresh
  if (details?.reason === "install" || details?.reason === "update") {
    reinjectContentScriptsToOpenTabs();
  }
});

async function reinjectContentScriptsToOpenTabs() {
  if (!chrome.scripting?.executeScript || !chrome.tabs?.query) return;
  try {
    const tabs = await chrome.tabs.query({ url: ["http://*/*", "https://*/*"] });
    await Promise.allSettled(
      tabs
        .filter((tab) => tab.id && !tab.discarded)
        .map((tab) =>
          chrome.scripting.executeScript({
            target: { tabId: tab.id, allFrames: true },
            files: ["content.js"]
          })
        )
    );
  } catch {
    // Ignore restricted pages or unavailable tabs
  }
}

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && changes.uiLanguage) {
    updateContextMenu(changes.uiLanguage.newValue);
  }
});

// Context menu click handler
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "quicktranslate-selection" && info.selectionText && tab?.id) {
    chrome.tabs.sendMessage(tab.id, {
      type: "CONTEXT_MENU_TRANSLATE",
      text: info.selectionText.trim()
    }).catch(() => {
      // Ignore if content script is not injected on restricted pages (chrome://, edge://)
    });
  }
});

// Message listener
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === "TRANSLATE") {
    handleTranslate(message.payload)
      .then((result) => sendResponse({ ok: true, data: result }))
      .catch((err) => sendResponse({ ok: false, error: err?.message || "翻译失败，请稍后再试" }));
    return true; // keep channel open for async response
  }

  if (message?.type === "TRANSLATE_BATCH") {
    handleTranslateBatch(message.payload)
      .then((results) => sendResponse({ ok: true, data: results }))
      .catch((err) => sendResponse({ ok: false, error: err?.message || "批量翻译失败" }));
    return true;
  }

  if (message?.type === "GET_SETTINGS") {
    getSettings()
      .then((settings) => sendResponse({ ok: true, data: settings }))
      .catch((err) => sendResponse({ ok: false, error: err?.message }));
    return true;
  }

  if (message?.type === "OPEN_SETTINGS") {
    chrome.runtime.openOptionsPage();
    sendResponse({ ok: true });
    return false;
  }

  if (message?.type === "GET_FAVORITES") {
    getFavorites()
      .then((list) => sendResponse({ ok: true, data: list }))
      .catch((err) => sendResponse({ ok: false, error: err?.message }));
    return true;
  }

  if (message?.type === "TOGGLE_FAVORITE") {
    toggleFavorite(message.payload)
      .then((res) => sendResponse({ ok: true, data: res }))
      .catch((err) => sendResponse({ ok: false, error: err?.message }));
    return true;
  }

  if (message?.type === "DELETE_FAVORITE") {
    deleteFavorite(message.payload?.id)
      .then((list) => sendResponse({ ok: true, data: list }))
      .catch((err) => sendResponse({ ok: false, error: err?.message }));
    return true;
  }

  if (message?.type === "GET_STATS") {
    getLemonStats()
      .then((stats) => sendResponse({ ok: true, data: stats }))
      .catch((err) => sendResponse({ ok: false, error: err?.message }));
    return true;
  }

  if (message?.type === "ADD_DROPS") {
    addVitaminDrops(message.payload?.amount || 1)
      .then((stats) => sendResponse({ ok: true, data: stats }))
      .catch((err) => sendResponse({ ok: false, error: err?.message }));
    return true;
  }

  if (message?.type === "SET_ACCESSORY") {
    setActiveAccessory(message.payload?.accessory || "none")
      .then((stats) => sendResponse({ ok: true, data: stats }))
      .catch((err) => sendResponse({ ok: false, error: err?.message }));
    return true;
  }

  if (message?.type === "REWRITE_TONE") {
    handleRewriteTone(message.payload)
      .then((res) => sendResponse({ ok: true, data: res }))
      .catch((err) => sendResponse({ ok: false, error: err?.message || "语气改写失败" }));
    return true;
  }

  if (message?.type === "GET_CACHE_STATS") {
    getTranslationCacheStats()
      .then((stats) => sendResponse({ ok: true, data: stats }))
      .catch((err) => sendResponse({ ok: false, error: err?.message }));
    return true;
  }

  if (message?.type === "CLEAR_TRANSLATION_CACHE") {
    clearTranslationCache()
      .then((stats) => sendResponse({ ok: true, data: stats }))
      .catch((err) => sendResponse({ ok: false, error: err?.message }));
    return true;
  }

  if (message?.type === "TEST_AI_CONNECTION") {
    handleTestAiConnection(message.payload)
      .then((res) => sendResponse({ ok: true, data: res }))
      .catch((err) => sendResponse({ ok: false, error: err?.message || "连接测试失败" }));
    return true;
  }

  return false;
});

async function getSettings() {
  const stored = await chrome.storage.sync.get(Object.keys(DEFAULT_SETTINGS));
  return { ...DEFAULT_SETTINGS, ...stored };
}

// ==================== Favorites Storage ====================
async function getFavorites() {
  const res = await chrome.storage.local.get(["favorites"]);
  return Array.isArray(res.favorites) ? res.favorites : [];
}

function normalizeFavKey(source, targetLang) {
  return `${(source || "").trim().toLowerCase()}__${targetLang || ""}`;
}

async function toggleFavorite(item) {
  const list = await getFavorites();
  const key = normalizeFavKey(item.source, item.targetLang);
  const idx = list.findIndex((f) => normalizeFavKey(f.source, f.targetLang) === key);

  if (idx >= 0) {
    list.splice(idx, 1);
    await chrome.storage.local.set({ favorites: list });
    return { favorited: false, favorites: list };
  }

  const entry = {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    source: (item.source || "").trim(),
    translation: (item.translation || "").trim(),
    phonetic: item.phonetic || "",
    explanation: item.explanation || null,
    explanationSummary: item.explanationSummary || "",
    sourceLang: item.sourceLang || "auto",
    targetLang: item.targetLang || "zh-CN",
    createdAt: Date.now()
  };

  list.unshift(entry);
  if (list.length > 500) list.length = 500;
  await chrome.storage.local.set({ favorites: list });
  return { favorited: true, entry, favorites: list };
}

async function deleteFavorite(id) {
  const list = await getFavorites();
  const next = list.filter((f) => f.id !== id);
  await chrome.storage.local.set({ favorites: next });
  return next;
}

// ==================== Feature: Vitamin C Stats & Accessories ====================
function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function getYesterdayKey() {
  const d = new Date(Date.now() - 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

async function getLemonStats() {
  const res = await chrome.storage.local.get(["lemonStats"]);
  const today = getTodayKey();
  const base = {
    totalDrops: 0,
    todayDrops: 0,
    todayDate: today,
    streakDays: 0,
    activeAccessory: "none"
  };
  const s = { ...base, ...(res.lemonStats || {}) };
  if (s.todayDate !== today) {
    s.todayDrops = 0;
  }
  return s;
}

async function addVitaminDrops(amount = 1) {
  const s = await getLemonStats();
  const today = getTodayKey();
  const yesterday = getYesterdayKey();

  if (s.todayDate !== today) {
    s.streakDays = s.todayDate === yesterday ? (s.streakDays || 0) + 1 : 1;
    s.todayDate = today;
    s.todayDrops = 0;
  } else if (!s.streakDays) {
    s.streakDays = 1;
  }

  s.todayDrops += amount;
  s.totalDrops += amount;
  await chrome.storage.local.set({ lemonStats: s });
  return s;
}

async function setActiveAccessory(accessory) {
  const s = await getLemonStats();
  s.activeAccessory = accessory || "none";
  await chrome.storage.local.set({ lemonStats: s });
  return s;
}

// ==================== Feature: 3-Tone Rewrite (Formal / Casual / Spicy Lemon) ====================
async function handleRewriteTone({ text, tone = "formal" }) {
  const cleaned = (text || "").trim();
  if (!cleaned) throw new Error("内容为空");
  const settings = await getSettings();
  const hasKey = Boolean((settings.openaiApiKey || "").trim());

  // If user has configured an LLM key and explicitly clicks a tone button, use LLM for natural rewrite
  if (hasKey) {
    const toneGuide = tone === "casual"
      ? "Rewrite into super natural, concise, friendly casual English like a native speaker chatting on Slack/Discord."
      : tone === "spicy"
        ? "Rewrite into polite yet subtly sarcastic, witty British/corporate 'lemon-sour' English (courteous on the surface, playfully sharp underneath)."
        : "Rewrite into polished, polite, professional workplace English suitable for emails or clients.";

    const { apiKey, endpoint, model } = normalizeOpenAIConfig(settings);

    try {
      const resp = await fetchWithTimeout(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model,
          temperature: 0.5,
          messages: [
            {
              role: "system",
              content: `${toneGuide} Output ONLY the rewritten English text without quotes or explanations.`
            },
            { role: "user", content: cleaned }
          ]
        })
      }, 4500);

      if (resp.ok) {
        const data = await safeParseJson(resp, "AI 语气改写");
        const out = data?.choices?.[0]?.message?.content?.trim();
        if (out) {
          return { text: out, usedAi: true };
        }
      }
    } catch {
      // Fall through to free local tone rewrite
    }
  }

  // Zero-token local tone rewrite fallback
  const body = cleaned.replace(/[.!?]+$/, "");
  const lowerFirst = body.charAt(0).toLowerCase() + body.slice(1);

  if (tone === "formal") {
    const soft = detectInputToneSuggestion(cleaned, "en");
    if (soft?.softerText) return { text: soft.softerText, usedAi: false };
    return {
      text: `Could you please assist with the following: ${lowerFirst}? Thank you for your help.`,
      usedAi: false
    };
  }

  if (tone === "casual") {
    const stripped = cleaned
      .replace(/^Could you please\s+/i, "Hey, can you ")
      .replace(/^Would you mind\s+/i, "Hey, mind ")
      .replace(/^Please\s+/i, "Hey, ")
      .replace(/Thank you very much\.?/i, "Thanks a ton!");
    return {
      text: stripped === cleaned ? `Hey, ${lowerFirst} — thanks!` : stripped,
      usedAi: false
    };
  }

  // "spicy" (微酸柠檬风 🍋)
  const spicyTemplates = [
    `Just a gentle reminder — ${lowerFirst}.`,
    `As previously noted, ${lowerFirst}.`,
    `I'm sure it slipped your mind, so just circling back: ${lowerFirst}.`
  ];
  const pick = spicyTemplates[cleaned.length % spicyTemplates.length];
  return { text: pick, usedAi: false };
}

/**
 * Determine smart target language when user translates text that is already in the target language.
 */
function resolveTargetLang(text, sourceLang, targetLang, smartSwap = false) {
  if (!smartSwap || sourceLang !== "auto") {
    return targetLang;
  }
  const hasCJK = /[\u4e00-\u9fff]/.test(text);
  const isTargetZh = targetLang === "zh-TW" || targetLang === "zh-CN";
  if (hasCJK && isTargetZh) {
    return "en";
  }
  return targetLang;
}

function shouldRouteToAi(cleaned, sourceLang, finalTarget, slangItems, subtext) {
  // Only auto-upgrade to LLM when free engines genuinely struggle:
  // 1) Slang / acronyms / internet memes detected
  // 2) Workplace subtext / sarcasm / polite understatement detected
  // 3) Language pair not natively supported by Youdao free
  if (slangItems.length > 0 || subtext) return true;
  const roughSrc = detectRoughSourceLang(cleaned, sourceLang);
  if (roughSrc !== finalTarget && !mapYoudaoFreeType(cleaned, sourceLang, finalTarget)) {
    return true;
  }
  return false;
}

// ==================== Shared Local Translation Cache (L1 Memory + L2 storage.local LRU) ====================
const TRANSLATION_CACHE_STORAGE_KEY = "translationCache";
const TRANSLATION_CACHE_MAX = 800;
const TRANSLATION_CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const TRANSLATION_CACHE_MAX_TEXT_LEN = 300;

const translationCacheMem = new Map();
let translationCacheLoaded = false;
let translationCacheLoadPromise = null;
let translationCachePersistTimer = null;

function normalizeTextForCache(text) {
  const collapsed = (text || "").trim().replace(/\s+/g, " ");
  // Case-insensitive for single Latin/English words so "Hello" and "hello" share cache
  if (/^[a-zA-Z]+(?:['-][a-zA-Z]+)?$/.test(collapsed)) {
    return collapsed.toLowerCase();
  }
  return collapsed;
}

function buildTranslationCacheKey(text, sourceLang, targetLang, engine, includeExplanation) {
  const norm = normalizeTextForCache(text);
  return `${engine}::${sourceLang || "auto"}::${targetLang || ""}::${includeExplanation ? "1" : "0"}::${norm}`;
}

async function ensureTranslationCacheLoaded() {
  if (translationCacheLoaded) return;
  if (!translationCacheLoadPromise) {
    translationCacheLoadPromise = (async () => {
      try {
        const res = await chrome.storage.local.get([TRANSLATION_CACHE_STORAGE_KEY]);
        const entries = Array.isArray(res?.[TRANSLATION_CACHE_STORAGE_KEY]) ? res[TRANSLATION_CACHE_STORAGE_KEY] : [];
        const now = Date.now();
        for (const item of entries) {
          if (!item || typeof item.k !== "string" || !item.v || typeof item.t !== "number") continue;
          if (now - item.t > TRANSLATION_CACHE_TTL_MS) continue;
          translationCacheMem.set(item.k, { v: item.v, t: item.t });
        }
        // Trim to max size (keep newest at the end of Map)
        while (translationCacheMem.size > TRANSLATION_CACHE_MAX) {
          const oldestKey = translationCacheMem.keys().next().value;
          translationCacheMem.delete(oldestKey);
        }
      } catch {
        // ignore storage read error
      } finally {
        translationCacheLoaded = true;
      }
    })();
  }
  await translationCacheLoadPromise;
}

function schedulePersistTranslationCache() {
  if (translationCachePersistTimer) return;
  translationCachePersistTimer = setTimeout(async () => {
    translationCachePersistTimer = null;
    try {
      const serialized = [];
      for (const [k, entry] of translationCacheMem.entries()) {
        serialized.push({ k, v: entry.v, t: entry.t });
      }
      await chrome.storage.local.set({ [TRANSLATION_CACHE_STORAGE_KEY]: serialized });
    } catch {
      // ignore quota/storage error
    }
  }, 300);
}

async function getCachedTranslation(text, sourceLang, targetLang, engine, includeExplanation) {
  if (!text || text.length > TRANSLATION_CACHE_MAX_TEXT_LEN) return null;
  await ensureTranslationCacheLoaded();

  const keysToTry = [buildTranslationCacheKey(text, sourceLang, targetLang, engine, includeExplanation)];
  // If explanation is not requested, an existing entry WITH explanation can also serve it
  if (!includeExplanation) {
    keysToTry.push(buildTranslationCacheKey(text, sourceLang, targetLang, engine, true));
  }

  const now = Date.now();
  for (const key of keysToTry) {
    const entry = translationCacheMem.get(key);
    if (!entry) continue;
    if (now - entry.t > TRANSLATION_CACHE_TTL_MS) {
      translationCacheMem.delete(key);
      schedulePersistTranslationCache();
      continue;
    }
    // Refresh LRU order
    translationCacheMem.delete(key);
    translationCacheMem.set(key, { v: entry.v, t: now });
    return entry.v;
  }
  return null;
}

async function setCachedTranslation(text, sourceLang, targetLang, engine, includeExplanation, result) {
  if (!text || text.length > TRANSLATION_CACHE_MAX_TEXT_LEN || !result || !result.translatedText) return;
  await ensureTranslationCacheLoaded();

  const key = buildTranslationCacheKey(text, sourceLang, targetLang, engine, includeExplanation);
  const { fromCache: _ignore, ...toStore } = result;
  translationCacheMem.delete(key);
  translationCacheMem.set(key, { v: toStore, t: Date.now() });

  while (translationCacheMem.size > TRANSLATION_CACHE_MAX) {
    const oldestKey = translationCacheMem.keys().next().value;
    translationCacheMem.delete(oldestKey);
  }
  schedulePersistTranslationCache();
}

async function getTranslationCacheStats() {
  await ensureTranslationCacheLoaded();
  return { count: translationCacheMem.size };
}

async function clearTranslationCache() {
  if (translationCachePersistTimer) {
    clearTimeout(translationCachePersistTimer);
    translationCachePersistTimer = null;
  }
  translationCacheMem.clear();
  translationCacheLoaded = true;
  try {
    await chrome.storage.local.remove(TRANSLATION_CACHE_STORAGE_KEY);
  } catch {
    // ignore
  }
  return { count: 0 };
}

async function handleTranslate({ text, sourceLang = "auto", targetLang, engineOverride, smartSwap = false, includeExplanation = false, pageContext = "", forceAi = false, bypassCache = false }) {
  const cleaned = (text || "").trim();
  if (!cleaned) {
    throw new Error("请先输入或选中要翻译的内容");
  }

  const settings = await getSettings();
  const hasAiKey = Boolean((settings.openaiApiKey || "").trim());
  const uiLocale = settings.uiLanguage && settings.uiLanguage !== "auto"
    ? settings.uiLanguage
    : (SYSTEM_DEFAULT_TARGET === "zh-TW" ? "zh-TW" : SYSTEM_DEFAULT_TARGET === "en" ? "en" : "zh-CN");

  const finalTarget = resolveTargetLang(cleaned, sourceLang, targetLang || settings.selectionTargetLang, smartSwap);

  // Pre-detect subtext & slang first so smart routing knows whether this text needs AI
  const subtext = settings.enabledSubtextRadar !== false ? detectSubtext(cleaned, uiLocale) : null;
  const slangItems = settings.enabledSlangDecoder !== false ? decodeSlangAndAcronyms(cleaned, uiLocale) : [];

  let effectiveEngine = forceAi ? "openai" : (engineOverride || settings.engine || "youdao");
  if (!forceAi && effectiveEngine === "openai" && settings.smartAiRouting !== false) {
    const needsAi = shouldRouteToAi(cleaned, sourceLang, finalTarget, slangItems, subtext);
    if (!needsAi) {
      effectiveEngine = "youdao";
    }
  }

  const wantExplanation = Boolean(includeExplanation && settings.enabledExplanation !== false);

  // Check shared local cache first unless user explicitly requested a fresh / AI re-translation
  if (!bypassCache && !forceAi) {
    const cached = await getCachedTranslation(cleaned, sourceLang, finalTarget, effectiveEngine, wantExplanation);
    if (cached) {
      return {
        ...cached,
        aiAvailable: hasAiKey,
        fromCache: true
      };
    }
  }

  // Pre-expand common chat/workplace abbreviations before sending to free translation engines
  const roughSrc = detectRoughSourceLang(cleaned, sourceLang);
  const shouldPreExpand = effectiveEngine !== "openai" && roughSrc !== finalTarget;
  const textForEngine = shouldPreExpand ? preprocessAcronymsForTranslation(cleaned) : cleaned;

  let result;
  if (effectiveEngine === "youdao") {
    result = await translateWithYoudaoFree(textForEngine, sourceLang, finalTarget);
  } else if (effectiveEngine === "youdao-official") {
    result = await translateWithYoudaoOfficial(textForEngine, sourceLang, finalTarget, settings);
  } else if (effectiveEngine === "microsoft") {
    result = await translateWithMicrosoft(textForEngine, sourceLang, finalTarget);
  } else if (effectiveEngine === "openai") {
    try {
      result = await translateWithOpenAI(cleaned, sourceLang, finalTarget, settings, pageContext);
    } catch (aiErr) {
      // If AI was only auto-selected by smart routing (not forced by user), fall back smoothly to free engine
      if (!forceAi && settings.smartAiRouting !== false) {
        const fallbackText = roughSrc !== finalTarget ? preprocessAcronymsForTranslation(cleaned) : cleaned;
        result = await translateWithYoudaoFree(fallbackText, sourceLang, finalTarget);
        effectiveEngine = result.engine || "youdao";
      } else {
        throw aiErr;
      }
    }
  } else if (effectiveEngine === "mymemory") {
    result = await translateWithMyMemory(textForEngine, sourceLang, finalTarget);
  } else {
    result = await translateWithGoogle(textForEngine, sourceLang, finalTarget);
  }

  result.aiAvailable = hasAiKey;

  if (settings.enabledSubtextRadar !== false) {
    if (subtext) {
      result.subtext = subtext;
    }
    const toneHint = detectInputToneSuggestion(result.translatedText || cleaned, uiLocale);
    if (toneHint) {
      result.toneHint = toneHint;
    }
  }

  if (settings.enabledSlangDecoder !== false) {
    if (slangItems.length > 0) {
      result.slang = slangItems;
    } else if (includeExplanation) {
      try {
        const urbanItem = await lookupUrbanSlang(cleaned, uiLocale);
        if (urbanItem) {
          result.slang = [urbanItem];
        }
      } catch {
        // Never fail translation if Urban Dictionary is unreachable
      }
    }
  }

  // Attach teaching explanation if enabled & requested
  // Only spend AI tokens on explanation if AI was actually used for this translation
  if (includeExplanation && settings.enabledExplanation !== false) {
    try {
      const explainSettings = effectiveEngine === "openai"
        ? settings
        : { ...settings, engine: effectiveEngine };
      const explain = await buildExplanation(cleaned, result, explainSettings);
      if (explain) {
        result.explanation = explain;
        if (!result.phonetic && explain.phonetic) {
          result.phonetic = explain.phonetic;
        }
        if (explain.subtext && !result.subtext && settings.enabledSubtextRadar !== false) {
          result.subtext = explain.subtext;
        }
      }
    } catch {
      // Explanation is optional; never fail main translation
    }
  }

  // Save to shared local LRU cache
  setCachedTranslation(cleaned, sourceLang, finalTarget, effectiveEngine, wantExplanation, result).catch(() => {});

  // Increment Vitamin C drop count silently on every successful translation
  addVitaminDrops(1).catch(() => {});

  return result;
}

// ==================== Batch Translation for Full-Page Mode ====================
const BATCH_SEP_TOKEN = "[[[LMT_SEP]]]";

async function translateSingleForPage(text, targetLang, settings, effectiveEngine) {
  const cleaned = (text || "").trim();
  if (!cleaned) return "";
  const roughSrc = detectRoughSourceLang(cleaned, "auto");
  if (roughSrc === targetLang) return cleaned;

  const textForEngine = effectiveEngine !== "openai"
    ? preprocessAcronymsForTranslation(cleaned)
    : cleaned;

  let res;
  if (effectiveEngine === "openai") {
    res = await translateWithOpenAI(cleaned, "auto", targetLang, settings);
  } else if (effectiveEngine === "google") {
    res = await translateWithGoogle(textForEngine, "auto", targetLang);
  } else if (effectiveEngine === "mymemory") {
    res = await translateWithMyMemory(textForEngine, "auto", targetLang);
  } else if (effectiveEngine === "youdao-official") {
    res = await translateWithYoudaoOfficial(textForEngine, "auto", targetLang, settings);
  } else {
    res = await translateWithYoudaoFree(textForEngine, "auto", targetLang);
  }
  return res?.translatedText || "";
}

async function handleTranslateBatch({ texts = [], targetLang }) {
  if (!Array.isArray(texts) || texts.length === 0) return [];
  const settings = await getSettings();
  const finalTarget = targetLang || settings.selectionTargetLang || SYSTEM_DEFAULT_TARGET;

  // Respect smartAiRouting: for full-page batch translation, use free engine when smartAiRouting is ON to save tokens
  let effectiveEngine = settings.engine || "youdao";
  if (effectiveEngine === "openai" && settings.smartAiRouting !== false) {
    effectiveEngine = "youdao";
  }

  // Single item: translate directly
  if (texts.length === 1) {
    const t = await translateSingleForPage(texts[0], finalTarget, settings, effectiveEngine);
    return [t];
  }

  // Try batched translation with separator first (1 request for N paragraphs!)
  try {
    const joined = texts.map((s) => (s || "").replace(/\r?\n+/g, " ").trim()).join(`\n${BATCH_SEP_TOKEN}\n`);
    const joinedTranslated = await translateSingleForPage(joined, finalTarget, settings, effectiveEngine);
    const parts = joinedTranslated
      .split(/\s*\[\[\[\s*LMT_SEP\s*\]\]\]\s*/i)
      .map((p) => p.trim());

    if (parts.length === texts.length && parts.every((p) => p.length > 0)) {
      return parts;
    }
  } catch {
    // Fall through to per-item fallback
  }

  // Fallback: translate items individually with bounded concurrency (2 at a time)
  const out = new Array(texts.length).fill("");
  let cursor = 0;
  const workers = Array.from({ length: Math.min(2, texts.length) }, async () => {
    while (cursor < texts.length) {
      const idx = cursor++;
      try {
        out[idx] = await translateSingleForPage(texts[idx], finalTarget, settings, effectiveEngine);
      } catch {
        out[idx] = "";
      }
    }
  });
  await Promise.all(workers);
  return out;
}

// ==================== Feature: 潜台词雷达 (Subtext & Tone Radar) ====================
const SUBTEXT_PATTERNS = [
  {
    re: /\b(per my last email|as per my last email|as previously mentioned|as mentioned earlier|as i stated before)\b/i,
    tag: { "zh-CN": "隐性不耐烦", "zh-TW": "隱性不耐煩", "en": "Passive-Aggressive" },
    meaning: {
      "zh-CN": "对方其实有点不耐烦了，潜台词是“我上次早就说过了，请仔细看之前的邮件”。",
      "zh-TW": "對方其實有點不耐煩了，潛台詞是「我上次早就說過了，請仔細看之前的郵件」。",
      "en": "Polite corporate code for: 'I already told you this — please read my previous email.'"
    }
  },
  {
    re: /\b(that'?s an interesting (approach|idea|point|perspective)|quite brave|bold choice)\b/i,
    tag: { "zh-CN": "委婉反对", "zh-TW": "委婉反對", "en": "Polite Doubt" },
    meaning: {
      "zh-CN": "表面像在夸奖，但在欧美商务语境中常暗指“这个方案有点怪 / 我不太赞成 / 风险挺大”。",
      "zh-TW": "表面像在誇獎，但在歐美商務語境中常暗指「這個方案有點怪 / 我不太贊成 / 風險挺大」。",
      "en": "Often polite understatement meaning they are skeptical or quietly disagree."
    }
  },
  {
    re: /\b(with all due respect|no offense|not to be rude)\b/i,
    tag: { "zh-CN": "反驳预警", "zh-TW": "反駁預警", "en": "Bluntness Ahead" },
    meaning: {
      "zh-CN": "礼貌版开火前奏——说完这句，接下来通常就要直接反驳你或说比较尖锐的话了。",
      "zh-TW": "禮貌版開火前奏——說完這句，接下來通常就要直接反駁你或說比較尖銳的話了。",
      "en": "Classic prelude to a sharp disagreement or blunt criticism."
    }
  },
  {
    re: /\b(just circling back|friendly reminder|gentle reminder|bumping this|touching base)\b/i,
    tag: { "zh-CN": "礼貌催进度", "zh-TW": "禮貌催進度", "en": "Polite Nudge" },
    meaning: {
      "zh-CN": "表面轻松客气，实际是在催你快点回复、确认或把进度交出来。",
      "zh-TW": "表面輕鬆客氣，實際是在催你快點回覆、確認或把進度交出來。",
      "en": "A polite nudge meaning: 'You haven't replied yet — please follow up soon.'"
    }
  },
  {
    re: /\b(going forward|moving forward)\b/i,
    tag: { "zh-CN": "委婉纠偏", "zh-TW": "委婉糾偏", "en": "Soft Warning" },
    meaning: {
      "zh-CN": "职场委婉批评，意思通常是“这次算了，但以后千万别再这样做了”。",
      "zh-TW": "職場委婉批評，意思通常是「這次算了，但以後千萬別再這樣做了」。",
      "en": "Often implies: 'Please don't repeat that mistake next time.'"
    }
  },
  {
    re: /\b(let'?s take this offline|happy to discuss offline)\b/i,
    tag: { "zh-CN": "暂时叫停", "zh-TW": "暫時叫停", "en": "Pause Debate" },
    meaning: {
      "zh-CN": "潜台词是“别在群里/会上继续争论了，我们私下再聊”，常见于控场或降温。",
      "zh-TW": "潛台詞是「別在群裡/會上繼續爭論了，我們私下再聊」，常見於控場或降溫。",
      "en": "Means: 'Let's stop debating this in front of everyone and talk privately.'"
    }
  },
  {
    re: /\b(i'?ll think about it|we'?ll see|maybe next time|let me get back to you)\b/i,
    tag: { "zh-CN": "委婉推脱", "zh-TW": "委婉推託", "en": "Soft Decline" },
    meaning: {
      "zh-CN": "大概率是不太想答应，先给个礼貌缓冲，除非对方真的主动再联系你。",
      "zh-TW": "大機率是不太想答應，先給個禮貌緩衝，除非對方真的主動再聯繫你。",
      "en": "Frequently a polite way to say 'probably no' without direct rejection."
    }
  },
  {
    re: /\b(good luck with that|sure,? whatever|if you say so)\b/i,
    tag: { "zh-CN": "反讽/怀疑", "zh-TW": "反諷/懷疑", "en": "Sarcasm" },
    meaning: {
      "zh-CN": "带有明显反讽或看戏语气，潜台词是“我觉得这事悬 / 我懒得跟你争了”。",
      "zh-TW": "帶有明顯反諷或看戲語氣，潛台詞是「我覺得這事懸 / 我懶得跟你爭了」。",
      "en": "Sarcastic or skeptical tone meaning they doubt it will work."
    }
  },
  {
    re: /\b(not bad|could be worse|fair enough)\b/i,
    tag: { "zh-CN": "克制好评", "zh-TW": "克制好評", "en": "Understatement" },
    meaning: {
      "zh-CN": "英美式低调夸奖，尤其是英国人说“Not bad”，往往代表“其实很不错”。",
      "zh-TW": "英美式低調誇獎，尤其是英國人說「Not bad」，往往代表「其實很不錯」。",
      "en": "Understated approval — often means it's actually pretty good."
    }
  },
  {
    re: /(検討します|前向きに検討|ちょっと難しい|考えさせてください)/,
    tag: { "zh-CN": "日式婉拒", "zh-TW": "日式婉拒", "en": "Polite Refusal (JP)" },
    meaning: {
      "zh-CN": "日本职场经典委婉拒绝，字面说“考虑/有点困难”，实际大概率表示“不行”。",
      "zh-TW": "日本職場經典委婉拒絕，字面說「考慮/有點困難」，實際大機率表示「不行」。",
      "en": "Classic Japanese polite refusal — literally 'will consider', usually means 'no'."
    }
  }
];

function detectSubtext(text, uiLocale) {
  const loc = uiLocale === "zh-TW" ? "zh-TW" : uiLocale === "en" ? "en" : "zh-CN";
  for (const item of SUBTEXT_PATTERNS) {
    if (item.re.test(text)) {
      return {
        tag: item.tag[loc],
        meaning: item.meaning[loc]
      };
    }
  }
  return null;
}

function detectInputToneSuggestion(enText, uiLocale) {
  const trimmed = (enText || "").trim();
  if (!trimmed || !/[a-zA-Z]/.test(trimmed)) return null;
  const loc = uiLocale === "zh-TW" ? "zh-TW" : uiLocale === "en" ? "en" : "zh-CN";

  const rules = [
    {
      re: /^give me\s+(.+)/i,
      rewrite: (m) => `Could you please share ${m[1].replace(/\.$/, "")}?`,
      tip: { "zh-CN": "语气偏命令", "zh-TW": "語氣偏命令", "en": "Sounds commanding" }
    },
    {
      re: /^send me\s+(.+)/i,
      rewrite: (m) => `Could you please send me ${m[1].replace(/\.$/, "")}?`,
      tip: { "zh-CN": "语气偏直接", "zh-TW": "語氣偏直接", "en": "Sounds blunt" }
    },
    {
      re: /^you must\s+(.+)/i,
      rewrite: (m) => `Could you please make sure to ${m[1].replace(/\.$/, "")}?`,
      tip: { "zh-CN": "语气偏强硬", "zh-TW": "語氣偏強硬", "en": "Sounds too forceful" }
    },
    {
      re: /^i want you to\s+(.+)/i,
      rewrite: (m) => `Would you mind ${m[1].replace(/\.$/, "")}?`,
      tip: { "zh-CN": "语气偏生硬", "zh-TW": "語氣偏生硬", "en": "Sounds stiff" }
    },
    {
      re: /^why didn'?t you\s+(.+)/i,
      rewrite: (m) => `Could you help clarify the status on ${m[1].replace(/\?$/, "")}?`,
      tip: { "zh-CN": "语气带质问感", "zh-TW": "語氣帶質問感", "en": "Sounds accusatory" }
    },
    {
      re: /^(fix|check|update|do)\s+(.+)/i,
      rewrite: (m) => `Could you please ${m[1].toLowerCase()} ${m[2].replace(/\.$/, "")}?`,
      tip: { "zh-CN": "祈使句偏生硬", "zh-TW": "祈使句偏生硬", "en": "Imperative sounds abrupt" }
    }
  ];

  for (const r of rules) {
    const m = trimmed.match(r.re);
    if (m) {
      return {
        tip: r.tip[loc],
        softerText: r.rewrite(m)
      };
    }
  }
  return null;
}

// ==================== Feature: 网页黑话 / 缩写 / 梗解密 (Slang & Acronym Decoder) ====================
const SLANG_DICT = [
  { term: "LGTM", re: /\bLGTM\b/i, expand: "Looks Good To Me", zh: "我看没问题，可以通过合并。" },
  { term: "PTAL", re: /\bPTAL\b/i, expand: "Please Take A Look", zh: "麻烦帮我看一眼 / 审一下。" },
  { term: "WIP", re: /\bWIP\b/i, expand: "Work In Progress", zh: "还在开发中 / 半成品，暂未完成。" },
  { term: "TL;DR", re: /\bTL;?DR\b/i, expand: "Too Long; Didn't Read", zh: "太长不看，下面是一句话总结。" },
  { term: "AFAIK", re: /\bAFAIK\b/i, expand: "As Far As I Know", zh: "据我所知（留点余地，不把话说死）。" },
  { term: "IIRC", re: /\bIIRC\b/i, expand: "If I Recall Correctly", zh: "如果我没记错的话。" },
  { term: "IMO / IMHO", re: /\bIMH?O\b/i, expand: "In My (Humble) Opinion", zh: "依我个人浅见 / 我觉得。" },
  { term: "ICYMI", re: /\bICYMI\b/i, expand: "In Case You Missed It", zh: "以防你错过了，帮你同步一下。" },
  { term: "FWIW", re: /\bFWIW\b/i, expand: "For What It's Worth", zh: "仅供参考，不管有没有用先说一下。" },
  { term: "YMMV", re: /\bYMMV\b/i, expand: "Your Mileage May Vary", zh: "因人而异，具体效果视环境而定。" },
  { term: "SGTM", re: /\bSGTM\b/i, expand: "Sounds Good To Me", zh: "听起来不错，我同意。" },
  { term: "NIT", re: /\bNIT\b:?/i, expand: "Nitpick", zh: "吹毛求疵的小建议，改不改都不影响通过。" },
  { term: "EOD", re: /\bEOD\b/i, expand: "End Of Day", zh: "今天下班前。" },
  { term: "OOO", re: /\bOOO\b/i, expand: "Out Of Office", zh: "休假或外出中，暂时不在工位。" },
  { term: "ETA", re: /\bETA\b/i, expand: "Estimated Time of Arrival", zh: "预计完成或到达的时间。" },
  { term: "TBD / TBA", re: /\bTB[DA]\b/i, expand: "To Be Determined / Announced", zh: "待定 / 稍后公布。" },
  { term: "FYI", re: /\bFYI\b/i, expand: "For Your Information", zh: "供你参考、同步你一下（通常无需回复）。" },
  { term: "TBH", re: /\bTBH\b/i, expand: "To Be Honest", zh: "说实话 / 老实讲。" },
  { term: "NGL", re: /\bNGL\b/i, expand: "Not Gonna Lie", zh: "不骗你 / 说真的。" },
  { term: "RFC", re: /\bRFC\b/i, expand: "Request For Comments", zh: "征求大家意见的技术方案草案。" },
  { term: "bikeshedding", re: /\bbikeshed(ding)?\b/i, expand: "Parkinson's Law of Triviality", zh: "在无关紧要的小细节上争论半天，却忽略真正重要的核心问题。" },
  { term: "rubber ducking", re: /\brubber duck(ing)?\b/i, expand: "Rubber Duck Debugging", zh: "小黄鸭调试法：把代码一步步讲一遍，讲着讲着自己就发现问题了。" },
  { term: "ship it", re: /\bship it\b/i, expand: "Release / Deploy Now", zh: "没问题，直接发布上线。" },
  { term: "dogfooding", re: /\bdogfood(ing)?\b/i, expand: "Eating Your Own Dog Food", zh: "团队自己先日常使用自家产品，提前发现体验问题。" },
  { term: "yak shaving", re: /\byak shaving\b/i, expand: "Endless Side-Quests", zh: "为了完成主任务 A，被迫先修 B、装 C、改 D，结果陷入一堆支线琐事。" },
  { term: "footgun", re: /\bfootgun\b/i, expand: "Shoot Yourself in the Foot", zh: "极易让人误用、一不小心就搬石头砸自己脚的设计或 API。" },
  { term: "bus factor", re: /\bbus factor\b/i, expand: "Truck Factor", zh: "团队里少掉几个人项目就会瘫痪（系数为 1 表示全靠一个人撑着）。" },
  { term: "touch grass", re: /\btouch grass\b/i, expand: "Go Outside & Unplug", zh: "别整天泡网上了，出去走走接触现实吧。" },
  { term: "skill issue", re: /\bskill issue\b/i, expand: "Lack of Skill", zh: "菜就多练 / 这是技术问题（多用于调侃）。" },
  { term: "no cap", re: /\bno cap\b/i, expand: "No Lie / For Real", zh: "说真的 / 绝不吹牛。" },
  { term: "lowkey", re: /\blow-?key\b/i, expand: "Secretly / Quietly / Kind of", zh: "有点 / 悄悄地 / 其实挺……" },
  { term: "based", re: /\bbased\b/i, expand: "Bold & Respectable Opinion", zh: "说得太对了 / 敢说真话、很酷。" },
  { term: "red flag", re: /\bred flag\b/i, expand: "Warning Sign", zh: "危险信号 / 让人劝退的警示点。" },
  { term: "rabbit hole", re: /\brabbit hole\b/i, expand: "Deep Distraction / Complex Topic", zh: "一头扎进去越挖越深、停不下来的复杂深坑话题。" },
  { term: "silver bullet", re: /\bsilver bullet\b/i, expand: "Magical All-in-One Solution", zh: "能一招解决所有问题的万能方案（常说“没有银弹”）。" },
  { term: "low-hanging fruit", re: /\blow-hanging fruit\b/i, expand: "Easy Wins", zh: "最容易实现、投入少且见效快的目标。" },
  { term: "move the needle", re: /\bmove the needle\b/i, expand: "Make a Noticeable Impact", zh: "真正带来明显改变或实质性影响。" },
  { term: "ballpark", re: /\bballpark\b/i, expand: "Rough Estimate", zh: "大概范围 / 粗略估算（如 ballpark figure 大概数字）。" },
  // Everyday chat, social media & gaming abbreviations
  { term: "LFG", re: /\bLFG\b/i, expand: "Let's Fucking Go", zh: "太燃了！冲呀！表达极度兴奋或迫不及待开始。" },
  { term: "DM", re: /\bDM\b/i, expand: "Direct Message", zh: "私信 / 私聊（如 DM me 发我私信）。" },
  { term: "WTF", re: /\bWTF\b/i, expand: "What The Fuck", zh: "搞什么鬼 / 什么情况，表达震惊、困惑或无语。" },
  { term: "WTH", re: /\bWTH\b/i, expand: "What The Hell", zh: "怎么回事 / 搞什么，比 WTF 语气稍轻。" },
  { term: "OMG", re: /\bOMG\b/i, expand: "Oh My God", zh: "我的天哪 / 天呐。" },
  { term: "LOL", re: /\bLOL\b/i, expand: "Laugh Out Loud", zh: "哈哈大笑 / 笑死。" },
  { term: "LMAO", re: /\bLMAO\b/i, expand: "Laughing My Ass Off", zh: "笑死我了 / 笑疯了。" },
  { term: "ROFL", re: /\bROFL\b/i, expand: "Rolling On The Floor Laughing", zh: "笑到满地打滚。" },
  { term: "BRB", re: /\bBRB\b/i, expand: "Be Right Back", zh: "马上回来 / 稍等一下。" },
  { term: "AFK", re: /\bAFK\b/i, expand: "Away From Keyboard", zh: "暂时离开电脑 / 挂机中。" },
  { term: "GTG / G2G", re: /\bG[T2]G\b/i, expand: "Got To Go", zh: "我得先走了 / 有事先撤。" },
  { term: "TTYL", re: /\bTTYL\b/i, expand: "Talk To You Later", zh: "回头聊 / 晚点再聊。" },
  { term: "IDK", re: /\bIDK\b/i, expand: "I Don't Know", zh: "我不知道。" },
  { term: "IDC", re: /\bIDC\b/i, expand: "I Don't Care", zh: "我不在乎 / 无所谓。" },
  { term: "IKR", re: /\bIKR\b/i, expand: "I Know, Right?", zh: "是吧！我也这么觉得！（强烈赞同）" },
  { term: "BTW", re: /\bBTW\b/i, expand: "By The Way", zh: "顺便说一下。" },
  { term: "NVM", re: /\bNVM\b/i, expand: "Never Mind", zh: "算了 / 没关系，当我没说。" },
  { term: "SMH", re: /\bSMH\b/i, expand: "Shaking My Head", zh: "摇头叹气，表示无语或失望。" },
  { term: "OMW", re: /\bOMW\b/i, expand: "On My Way", zh: "在路上了。" },
  { term: "RN", re: /\bRN\b/i, expand: "Right Now", zh: "现在 / 马上。" },
  { term: "TYSM", re: /\bTYSM\b/i, expand: "Thank You So Much", zh: "非常感谢！" },
  { term: "THX", re: /\bTHX\b/i, expand: "Thanks", zh: "谢谢。" },
  { term: "NP", re: /\bNP\b/i, expand: "No Problem", zh: "没问题 / 不客气。" },
  { term: "JK", re: /\bJK\b/i, expand: "Just Kidding", zh: "开玩笑的 / 逗你玩的。" },
  { term: "IRL", re: /\bIRL\b/i, expand: "In Real Life", zh: "在现实生活中 / 线下。" },
  { term: "ASAP", re: /\bASAP\b/i, expand: "As Soon As Possible", zh: "尽快 / 越快越好。" },
  { term: "FOMO", re: /\bFOMO\b/i, expand: "Fear Of Missing Out", zh: "害怕错过的焦虑（怕错过热点、机会或活动）。" },
  { term: "GOAT", re: /\bGOAT\b/i, expand: "Greatest Of All Time", zh: "史上最强 / 永远的神。" },
  { term: "TMI", re: /\bTMI\b/i, expand: "Too Much Information", zh: "信息量太大了（有些细节其实不用说这么细）。" },
  { term: "NSFW", re: /\bNSFW\b/i, expand: "Not Safe For Work", zh: "上班或公共场合不宜观看。" },
  { term: "POV", re: /\bPOV\b/i, expand: "Point Of View", zh: "第一视角 / 站在某个角度来看。" },
  { term: "AMA", re: /\bAMA\b/i, expand: "Ask Me Anything", zh: "有问必答（常见于社区问答帖）。" },
  { term: "TIL", re: /\bTIL\b/i, expand: "Today I Learned", zh: "今天刚学到的冷知识。" },
  { term: "GG", re: /\bGG\b/i, expand: "Good Game", zh: "打得不错；也常用来表示“完了 / 结束了”。" },
  { term: "OP", re: /\bOP\b/i, expand: "Original Poster / Overpowered", zh: "楼主、原发帖人；游戏里也指强到离谱。" },
  { term: "OTC", re: /\bOTC\b/i, expand: "Over-The-Counter", zh: "场外交易（不通过公开交易所，买卖双方私下直接成交）。" },
  { term: "DYOR", re: /\bDYOR\b/i, expand: "Do Your Own Research", zh: "自己做好调研（常用于提醒投资需自行判断风险）。" },
  { term: "NFA", re: /\bNFA\b/i, expand: "Not Financial Advice", zh: "非投资建议 / 仅供讨论不构成理财建议。" },
  { term: "ATH", re: /\bATH\b/i, expand: "All-Time High", zh: "历史最高价 / 历史新高。" },
  { term: "FUD", re: /\bFUD\b/i, expand: "Fear, Uncertainty, and Doubt", zh: "恐慌、不确定与怀疑情绪（常指利空或唱空消息）。" },
  { term: "HODL", re: /\bHODL\b/i, expand: "Hold On for Dear Life", zh: "坚定持有 / 死拿不卖。" },
  { term: "vamp", re: /\bvamp(ing|ed)?\b/i, expand: "Vampire Attack", zh: "吸血盘 / 吸血攻击：发一个同题材仿盘，把原项目的热度和资金吸过来。" },
  { term: "rug / rug pull", re: /\brug(\s?pull|ged|ging)?\b/i, expand: "Rug Pull", zh: "跑路 / 撤池子割韭菜（项目方突然抽走资金卷款跑路）。" },
  { term: "jeet", re: /\bjeet(s|ed|ing)?\b/i, expand: "Panic Seller / Paper-hand Seller", zh: "格局小、一涨一点或一跌就急着砸盘卖飞的人。" },
  { term: "ape in", re: /\bape(d|ing)?\s+in\b/i, expand: "Buy Impulsively / Go All-In", zh: "无脑冲 / 不看基本面直接梭哈买入。" },
  { term: "degen", re: /\bdegen(s)?\b/i, expand: "Degenerate Trader", zh: "高风险土狗玩家 / 赌徒式激进交易者（常用于自嘲）。" },
  { term: "mcap", re: /\b(mcap|mc)\b/i, expand: "Market Cap", zh: "市值（代币当前总市值）。" },
  { term: "CA", re: /\bCA\b/, expand: "Contract Address", zh: "合约地址（代币在链上的唯一地址）。" },
  { term: "CT", re: /\bCT\b/, expand: "Crypto Twitter", zh: "加密推特圈（X 平台上的币圈讨论社区）。" },
  { term: "WAGMI", re: /\bWAGMI\b/i, expand: "We're All Gonna Make It", zh: "我们都会成功的 / 一起发财（互相打气用语）。" },
  { term: "NGMI", re: /\bNGMI\b/i, expand: "Not Gonna Make It", zh: "这波不行 / 格局不够要踏空或亏钱了。" },
  { term: "GM", re: /\bGM\b/, expand: "Good Morning", zh: "早安（社区日常打招呼用语）。" },
  { term: "rekt", re: /\brekt\b/i, expand: "Wrecked", zh: "爆仓 / 亏惨了 / 被按在地上摩擦。" },
  { term: "alpha", re: /\balpha\b/i, expand: "Early Insider / High-Value Info", zh: "一手高价值情报、早期财富密码或独家信息。" },
  { term: "shill", re: /\bshill(ing|ed|s)?\b/i, expand: "Promote Heavily", zh: "喊单 / 奶项目（大力吹捧某个币或产品想让别人接盘）。" },
  { term: "diamond hands", re: /\bdiamond hands\b/i, expand: "Strong Holder", zh: "钻石手：无论怎么暴跌都能死死拿住不卖。" },
  { term: "paper hands", re: /\bpaper hands\b/i, expand: "Weak Holder", zh: "纸手：心态不稳、稍微波动就慌忙割肉卖出。" },
  { term: "bagholder", re: /\bbag\s?holder(s)?\b/i, expand: "Stuck Holding Losing Asset", zh: "接盘侠 / 套牢者（手里死拿着已经暴跌的筹码）。" },
  { term: "pump", re: /\bpump(ing|ed)?\b/i, expand: "Price Surge / Pump.fun", zh: "拉盘暴涨；在 Solana 语境中也常指发币平台 Pump.fun。" },
  { term: "dump", re: /\bdump(ing|ed)?\b/i, expand: "Price Crash / Sell-off", zh: "砸盘暴跌 / 大量抛售。" },
  { term: "copium / hopium", re: /\b(copium|hopium)\b/i, expand: "Cope / Hope + Opium", zh: "精神鸦片 / 强行自我安慰或盲目乐观（画大饼给自己看）。" }
];

const PRE_EXPAND_RULES = [
  [/\bLGTM\b/gi, "looks good to me"],
  [/\bPTAL\b/gi, "please take a look"],
  [/\bWIP\b/gi, "work in progress"],
  [/\bTL;?DR\b/gi, "in summary"],
  [/\bAFAIK\b/gi, "as far as I know"],
  [/\bIIRC\b/gi, "if I recall correctly"],
  [/\bIMHO\b/gi, "in my humble opinion"],
  [/\bIMO\b/gi, "in my opinion"],
  [/\bICYMI\b/gi, "in case you missed the message"],
  [/\bFWIW\b/gi, "for what it's worth"],
  [/\bYMMV\b/gi, "your mileage may vary"],
  [/\bSGTM\b/gi, "sounds good to me"],
  [/\bEOD\b/gi, "end of day"],
  [/\bOOO\b/gi, "away on leave"],
  [/\bFYI\b/gi, "for your information"],
  [/\bTBH\b/gi, "to be honest"],
  [/\bNGL\b/gi, "not gonna lie"],
  [/\bLFG\b/gi, "let's go"],
  [/\bDM\b/gi, "direct message"],
  [/\bWTF\b/gi, "what the heck"],
  [/\bWTH\b/gi, "what the hell"],
  [/\bOMG\b/gi, "oh my god"],
  [/\bBRB\b/gi, "be right back"],
  [/\bAFK\b/gi, "away from keyboard"],
  [/\bG[T2]G\b/gi, "got to go"],
  [/\bTTYL\b/gi, "talk to you later"],
  [/\bIDK\b/gi, "I don't know"],
  [/\bIDC\b/gi, "I don't care"],
  [/\bIKR\b/gi, "I know right"],
  [/\bBTW\b/gi, "by the way"],
  [/\bNVM\b/gi, "never mind"],
  [/\bSMH\b/gi, "shaking my head"],
  [/\bOMW\b/gi, "on my way"],
  [/\bRN\b/gi, "right now"],
  [/\bTYSM\b/gi, "thank you so much"],
  [/\bTHX\b/gi, "thanks"],
  [/\bNP\b/gi, "no problem"],
  [/\bJK\b/gi, "just kidding"],
  [/\bIRL\b/gi, "in real life"],
  [/\bASAP\b/gi, "as soon as possible"],
  [/\bOTC\b/gi, "over-the-counter"],
  [/\bDYOR\b/gi, "do your own research"],
  [/\bNFA\b/gi, "not financial advice"],
  [/\bATH\b/gi, "all-time high"],
  [/\bHODL\b/gi, "hold on tight"],
  [/\bvamp(ing|ed)?\b/gi, "vampire copycat"],
  [/\brug(\s?pull|ged|ging)?\b/gi, "exit scam"],
  [/\bjeet(s|ed|ing)?\b/gi, "panic seller"],
  [/\bape(d|ing)?\s+in\b/gi, "buy impulsively"],
  [/\bdegen(s)?\b/gi, "high-risk trader"],
  [/\brekt\b/gi, "wiped out"],
  [/\bshill(ing|ed|s)?\b/gi, "aggressively promote"],
  [/\btouch grass\b/gi, "go outside"],
  [/\bskill issue\b/gi, "lack of skill"],
  [/\bno cap\b/gi, "for real"],
  [/\bship it\b/gi, "launch it"],
  [/\bcopium\b/gi, "self-deceiving comfort"],
  [/\bhopium\b/gi, "blind optimism"]
];

function preprocessAcronymsForTranslation(text) {
  let out = text;
  for (const [re, replacement] of PRE_EXPAND_RULES) {
    out = out.replace(re, replacement);
  }
  return out;
}

function decodeSlangAndAcronyms(text, uiLocale) {
  const matches = [];
  for (const item of SLANG_DICT) {
    if (item.re.test(text)) {
      matches.push({
        term: item.term,
        expand: item.expand,
        meaning: item.zh
      });
      if (matches.length >= 3) break;
    }
  }
  return matches;
}

// Free Urban Dictionary API lookup for fresh / unknown internet slang (no API key required)
async function lookupUrbanSlang(text, uiLocale) {
  const trimmed = (text || "").trim();
  if (!trimmed || trimmed.length > 28) return null;
  if (!/^[a-zA-Z0-9\s'-]+$/.test(trimmed)) return null;
  const words = trimmed.split(/\s+/);
  if (words.length > 3) return null;

  // Skip ordinary everyday single words that already exist in standard dictionary (case-insensitive!)
  if (words.length === 1 && /^[a-zA-Z]+$/.test(trimmed)) {
    const standard = await lookupYoudaoSuggest(trimmed.toLowerCase()).catch(() => null);
    if (standard) return null;
  }

  const url = `https://api.urbandictionary.com/v0/define?term=${encodeURIComponent(trimmed)}`;
  const res = await fetchWithTimeout(url, { method: "GET" }, 2200);
  if (!res.ok) return null;
  const data = await safeParseJson(res, "UrbanDictionary");
  const rawList = Array.isArray(data?.list) ? data.list : [];
  // Require exact term match (case-insensitive) so "Remarks" never matches "derogatory remarks"
  const list = rawList.filter((item) => item?.word && item.word.trim().toLowerCase() === trimmed.toLowerCase());
  if (list.length === 0) return null;

  // Pick top-rated entry
  list.sort((a, b) => ((b.thumbs_up || 0) - (b.thumbs_down || 0)) - ((a.thumbs_up || 0) - (a.thumbs_down || 0)));
  const top = list[0];
  if (!top?.definition) return null;

  let def = top.definition
    .replace(/[\[\]]/g, "")
    .replace(/\r?\n+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (def.length > 140) {
    def = def.slice(0, 140).replace(/\s+\S*$/, "") + "…";
  }

  // If UI is Chinese, translate the concise Urban Dictionary definition for instant readability
  let meaning = def;
  if (uiLocale !== "en") {
    try {
      const zhTarget = uiLocale === "zh-TW" ? "zh-TW" : "zh-CN";
      const tr = await translateWithYoudaoFree(def, "en", zhTarget);
      if (tr?.translatedText) {
        meaning = tr.translatedText;
      }
    } catch {
      // Keep English Urban Dictionary definition as fallback
    }
  }

  return {
    term: top.word || trimmed,
    expand: "Urban Dictionary",
    meaning
  };
}

// ==================== Teaching / Explanation Engine ====================
const EN_STOP_WORDS = new Set([
  "the", "a", "an", "and", "or", "but", "if", "in", "on", "at", "to", "for", "of", "with", "by", "from",
  "is", "am", "are", "was", "were", "be", "been", "being", "have", "has", "had", "do", "does", "did",
  "will", "would", "shall", "should", "can", "could", "may", "might", "must",
  "i", "you", "he", "she", "it", "we", "they", "me", "him", "her", "us", "them",
  "my", "your", "his", "its", "our", "their", "this", "that", "these", "those",
  "not", "no", "so", "as", "up", "out", "about", "into", "over", "after", "very", "just", "also", "then"
]);

async function fetchWithTimeout(url, options = {}, timeoutMs = 2500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function cleanDictMeaning(raw) {
  if (!raw) return "";
  let s = raw
    .replace(/[（(][^）)]*[）)]/g, "")
    .replace(/\s+/g, " ")
    .replace(/\.{2,}$|…$/g, "")
    .trim();
  const parts = s.split(/[;；]/).map((p) => p.trim()).filter(Boolean);
  s = parts.slice(0, 2).join("；");
  if (s.length > 34) {
    s = s.slice(0, 34).replace(/[，,、；;（(]+$/, "") + "…";
  }
  return s;
}

async function lookupYoudaoSuggest(word) {
  // Skip all-caps tickers/acronyms (e.g. GPRO, OTC) to avoid fuzzy mismatches
  if (/^[A-Z]{2,}$/.test(word)) return null;
  const url = `https://dict.youdao.com/suggest?num=5&ver=3.0&doctype=json&cache=false&le=en&q=${encodeURIComponent(word)}`;
  const res = await fetchWithTimeout(url, { method: "GET" }, 2200);
  if (!res.ok) return null;
  const data = await safeParseJson(res, "有道词典");
  const entries = Array.isArray(data?.data?.entries) ? data.data.entries : [];
  // Require strict exact match (case-insensitive) so Youdao never returns fuzzy guesses like GPRO -> group or running -> running change
  const exact = entries.find((e) => e?.entry && e.entry.trim().toLowerCase() === word.toLowerCase());
  if (!exact || !exact.explain) return null;
  const meaning = cleanDictMeaning(exact.explain);
  if (!meaning) return null;
  return {
    word: exact.entry.trim(),
    meaning
  };
}

async function lookupFreeEnglishDict(word) {
  const url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`;
  const res = await fetchWithTimeout(url, { method: "GET" }, 2200);
  if (!res.ok) return null;
  const data = await safeParseJson(res, "DictionaryAPI");
  const first = Array.isArray(data) ? data[0] : null;
  if (!first) return null;

  const phonetic = first.phonetic || first.phonetics?.find((p) => p.text)?.text || "";
  const meanings = [];
  const synonyms = [];
  let example = "";

  if (Array.isArray(first.meanings)) {
    for (const m of first.meanings.slice(0, 2)) {
      const defObj = m.definitions?.[0];
      if (defObj?.definition) {
        meanings.push({
          pos: m.partOfSpeech || "",
          def: defObj.definition
        });
      }
      if (!example && defObj?.example) {
        example = defObj.example;
      }
      if (Array.isArray(m.synonyms)) {
        for (const syn of m.synonyms) {
          if (syn && !synonyms.includes(syn) && synonyms.length < 3) {
            synonyms.push(syn);
          }
        }
      }
    }
  }

  return { phonetic: phonetic.replace(/^\/|\/$/g, ""), meanings, synonyms, example };
}

function buildSentenceStudyPack(text, translatedText, uiLocale) {
  const trimmed = text.trim();
  const lower = trimmed.toLowerCase();
  const isZhTW = uiLocale === "zh-TW";
  const isEn = uiLocale === "en";

  if (/^(thanks|thank you|best regards|kind regards|sincerely|warm regards|regards)/i.test(trimmed) || /(best regards|kind regards|warm regards)/i.test(lower)) {
    return {
      note: isEn ? "Polite email/business closing expression." : isZhTW ? "常見商務書信/郵件結尾用語，語氣禮貌得體。" : "常见商务书信/邮件结尾用语，语气礼貌得体。",
      alternatives: [
        "Thank you and kind regards.",
        "Many thanks and warm wishes.",
        "Thanks in advance, best,"
      ],
      example: isZhTW
        ? "Please find the report attached. Thanks and best regards!（請查收附件報告，感謝並致以誠摯問候！）"
        : isEn
          ? "Please find the report attached. Thanks and best regards!"
          : "Please find the report attached. Thanks and best regards!（请查收附件报告，感谢并致以诚挚问候！）"
    };
  }

  if (/(looking forward|let me know|feel free)/i.test(lower)) {
    return {
      note: isEn ? "Friendly workplace communication phrase." : isZhTW ? "職場高頻客套/跟進句型，語氣自然親切。" : "职场高频客套/跟进句型，语气自然亲切。",
      alternatives: [
        "Please keep me posted.",
        "Don't hesitate to reach out.",
        "I look forward to your reply."
      ],
      example: isZhTW
        ? "Please let me know if you have any questions.（如有任何問題請隨時告知。）"
        : isEn
          ? "Please let me know if you have any questions."
          : "Please let me know if you have any questions.（如有任何问题请随时告知。）"
    };
  }

  if (/(sorry|apologize|apologies|excuse me)/i.test(lower)) {
    return {
      note: isEn ? "Polite apology expression." : isZhTW ? "禮貌致歉表達，視場合可切換正式或口語說法。" : "礼貌致歉表达，视场合可切换正式或口语说法。",
      alternatives: [
        "I sincerely apologize for the inconvenience.",
        "Sorry about that!",
        "My apologies for the delay."
      ],
      example: isZhTW
        ? "My apologies for the late reply.（抱歉回覆晚了。）"
        : isEn
          ? "My apologies for the late reply."
          : "My apologies for the late reply.（抱歉回复晚了。）"
    };
  }

  if (trimmed.endsWith("?")) {
    return {
      note: isEn ? "Interrogative sentence used to ask or confirm." : isZhTW ? "疑問句結構，用於提問或向對方確認資訊。" : "疑问句结构，用于提问或向对方确认信息。",
      alternatives: [],
      example: ""
    };
  }

  if (/^(please|let's|do not|don't)\b/i.test(trimmed)) {
    return {
      note: isEn ? "Imperative/polite request structure." : isZhTW ? "祈使句/禮貌請求句型，用於提出建議或操作指示。" : "祈使句/礼貌请求句型，用于提出建议或操作指示。",
      alternatives: [],
      example: ""
    };
  }

  const wordCount = (trimmed.match(/[a-zA-Z]+/g) || []).length;
  if (wordCount <= 4) {
    return {
      note: isEn
        ? "Short phrase / collocation. Memorize it together with the key words below."
        : isZhTW
          ? "常見英文短語/固定搭配，建議結合下方核心詞彙整體記憶。"
          : "常见英文短语/固定搭配，建议结合下方核心词汇整体记忆。",
      alternatives: [],
      example: ""
    };
  }

  return {
    note: isEn
      ? "Declarative statement. Focus on the key words below to grasp the meaning."
      : isZhTW
        ? "陳述句結構，可結合下方核心詞彙理解整句語意。"
        : "陈述句结构，可结合下方核心词汇理解整句语义。",
    alternatives: [],
    example: ""
  };
}

function analyzeEnglishSentenceHint(text, uiLocale) {
  const trimmed = text.trim();
  const lower = trimmed.toLowerCase();
  const isZhTW = uiLocale === "zh-TW";
  const isEn = uiLocale === "en";

  if (trimmed.endsWith("?")) {
    return isEn ? "Interrogative sentence (question)." : isZhTW ? "疑問句結構，用於提問或請求確認。" : "疑问句结构，用于提问或请求确认。";
  }
  if (/^(thanks|thank you|best regards|kind regards|sincerely|warm regards|regards)/i.test(trimmed) || /(best regards|kind regards|looking forward|let me know)/i.test(lower)) {
    return isEn ? "Polite business/email expression, commonly used for greetings or closings." : isZhTW ? "常見禮貌書信/郵件用語，常用於商務溝通或結尾致意。" : "常见礼貌书信/邮件用语，常用于商务沟通或结尾致意。";
  }
  if (/^(please|let's|do not|don't)\b/i.test(trimmed)) {
    return isEn ? "Imperative/polite request structure." : isZhTW ? "祈使句/禮貌請求句型，用於提出建議或要求。" : "祈使句/礼貌请求句型，用于提出建议或要求。";
  }
  if (/\b(is|are|was|were|been|be)\s+[a-z]+(ed|en)\b/i.test(lower)) {
    return isEn ? "Contains passive voice (be + past participle)." : isZhTW ? "包含被動語態（be + 過去分詞），強調動作承受者。" : "包含被动语态（be + 过去分词），强调动作承受者。";
  }
  if (/\b(have|has|had)\s+[a-z]+(ed|en)\b/i.test(lower)) {
    return isEn ? "Uses perfect tense (have/has/had + past participle) for completed or ongoing actions." : isZhTW ? "使用完成時態（have/has + 過去分詞），表示已完成或持續至今的動作。" : "使用完成时态（have/has + 过去分词），表示已完成或持续至今的动作。";
  }
  if (/\b(if|unless|whether)\b/i.test(lower)) {
    return isEn ? "Conditional clause expressing a condition or hypothesis." : isZhTW ? "包含條件從句，用來表達假設或前提條件。" : "包含条件从句，用来表达假设或前提条件。";
  }
  if (/\b(although|though|however|but|yet)\b/i.test(lower)) {
    return isEn ? "Concessive/contrastive structure showing a turn in meaning." : isZhTW ? "包含轉折關係，前後語意形成對比。" : "包含转折关系，前后语意形成对比。";
  }
  if (/\b(because|since|therefore|so that)\b/i.test(lower)) {
    return isEn ? "Cause-and-effect structure explaining a reason or result." : isZhTW ? "包含因果關係，用於說明原因或推論結果。" : "包含因果关系，用于说明原因或推论结果。";
  }
  if (/\b(should|must|could|would|might|may)\b/i.test(lower)) {
    return isEn ? "Uses a modal verb to express advice, possibility, or polite tone." : isZhTW ? "包含情態動詞，用於表達建議、推測或委婉語氣。" : "包含情态动词，用于表达建议、推测或委婉语气。";
  }

  const wordCount = (trimmed.match(/[a-zA-Z]+/g) || []).length;
  if (wordCount <= 4) {
    return isEn
      ? "Common short phrase/collocation. Memorize it as a whole chunk."
      : isZhTW
        ? "常見英文短語/固定搭配，建議作為整體詞塊記憶並結合核心詞彙理解。"
        : "常见英文短语/固定搭配，建议作为整体词块记忆并结合核心词汇理解。";
  }
  return isEn
    ? "Declarative sentence. Focus on the key vocabulary below to grasp the full meaning."
    : isZhTW
      ? "英文陳述句結構，可先抓主幹再結合下方核心詞彙理解整句語意。"
      : "英文陈述句结构，可先抓主干再结合下方核心词汇理解整句语意。";
}

function getWordMorphologyHint(word, uiLocale) {
  const lower = word.toLowerCase();
  const isZhTW = uiLocale === "zh-TW";
  const isEn = uiLocale === "en";
  if (/(tion|sion|ment|ness|ity|ance|ence)$/.test(lower)) {
    return isEn ? "Common noun suffix (-tion/-ment/-ness/-ity)." : isZhTW ? "常見名詞字尾，通常表示抽象概念、狀態或行為結果。" : "常见名词后缀，通常表示抽象概念、状态或行为结果。";
  }
  if (/(able|ible|ful|less|ous|ive|al|ic)$/.test(lower)) {
    return isEn ? "Common adjective suffix describing a quality or feature." : isZhTW ? "常見形容詞字尾，用於描述性質、特徵或狀態。" : "常见形容词后缀，用于描述性质、特征或状态。";
  }
  if (lower.endsWith("ly") && lower.length > 4) {
    return isEn ? "Common adverb suffix (-ly) modifying a verb or adjective." : isZhTW ? "常見副詞字尾（-ly），用於修飾動詞、形容詞或整句。" : "常见副詞后缀（-ly），用于修饰动词、形容词或整句。";
  }
  return isEn ? "Core vocabulary word; pay attention to context and collocations." : isZhTW ? "常用詞彙，建議結合上下文與固定搭配記憶。" : "常用词汇，建议结合上下文与固定搭配记忆。";
}

async function buildExplanation(text, result, settings) {
  const uiLocale = settings.uiLanguage && settings.uiLanguage !== "auto"
    ? settings.uiLanguage
    : (SYSTEM_DEFAULT_TARGET === "zh-TW" ? "zh-TW" : SYSTEM_DEFAULT_TARGET === "en" ? "en" : "zh-CN");
  const isZhTW = uiLocale === "zh-TW";
  const isEn = uiLocale === "en";

  // If OpenAI engine is active and API key is set, get rich AI teaching note
  if (settings.engine === "openai" && settings.openaiApiKey) {
    try {
      const langPrompt = isEn ? "English" : isZhTW ? "Traditional Chinese" : "Simplified Chinese";
      const aiCfg = normalizeOpenAIConfig(settings);
      const aiRes = await fetchWithTimeout(aiCfg.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${aiCfg.apiKey}`
        },
        body: JSON.stringify({
          model: aiCfg.model,
          temperature: 0.3,
          messages: [
            {
              role: "system",
              content: `You are a concise language tutor. Explain the given word or sentence in ${langPrompt} in 2-3 short lines: core usage/nuance, key vocabulary or grammar point, and 1 short example if helpful. Be brief and clear.`
            },
            {
              role: "user",
              content: `Original: ${text}\nTranslation: ${result.translatedText}`
            }
          ]
        })
      }, 4500);

      if (aiRes.ok) {
        const aiData = await safeParseJson(aiRes, "AI 讲解");
        const note = aiData?.choices?.[0]?.message?.content?.trim();
        if (note) {
          return {
            type: "ai",
            note,
            keywords: [],
            example: "",
            phonetic: ""
          };
        }
      }
    } catch {
      // Fall through to free local/dictionary teaching note
    }
  }

  // Decide which text to analyze for English vocabulary/grammar:
  // Either the source text (if it contains English) or the translated text (e.g. Chinese -> English)
  const sourceEnWords = text.match(/[a-zA-Z]+(?:['’-][a-zA-Z]+)*/g) || [];
  const targetEnWords = (result.translatedText || "").match(/[a-zA-Z]+(?:['’-][a-zA-Z]+)*/g) || [];
  const analyzeSource = sourceEnWords.length > 0;
  const targetTextForAnalysis = analyzeSource ? text : (targetEnWords.length > 0 ? result.translatedText : "");
  const words = analyzeSource ? sourceEnWords : targetEnWords;

  if (words.length === 1) {
    const word = words[0];
    const [yd, enDict] = await Promise.all([
      lookupYoudaoSuggest(word).catch(() => null),
      lookupFreeEnglishDict(word).catch(() => null)
    ]);

    const keywords = [];
    if (yd?.meaning) {
      keywords.push({ word: yd.word, meaning: yd.meaning });
    }
    const enSummary = isEn
      ? (enDict?.meanings?.length
          ? enDict.meanings.slice(0, 1).map((m) => `${m.pos ? `[${m.pos}] ` : ""}${m.def}`).join("")
          : getWordMorphologyHint(word, uiLocale))
      : (keywords.length > 0
          ? getWordMorphologyHint(word, uiLocale)
          : (enDict?.meanings?.length
              ? enDict.meanings.slice(0, 1).map((m) => `${m.pos ? `[${m.pos}] ` : ""}${m.def}`).join("")
              : getWordMorphologyHint(word, uiLocale)));

    return {
      type: "word",
      note: enSummary,
      keywords,
      alternatives: enDict?.synonyms || [],
      example: enDict?.example || "",
      phonetic: enDict?.phonetic || ""
    };
  }

  if (words.length > 1) {
    const uniqueKeyWords = [];
    const seen = new Set();
    for (const w of words) {
      const lw = w.toLowerCase();
      if (lw.length >= 3 && !EN_STOP_WORDS.has(lw) && !seen.has(lw)) {
        seen.add(lw);
        uniqueKeyWords.push(w);
        if (uniqueKeyWords.length >= 3) break;
      }
    }

    const lookups = await Promise.all(
      uniqueKeyWords.map((w) => lookupYoudaoSuggest(w).catch(() => null))
    );
    const keywords = lookups.filter(Boolean);
    const pack = buildSentenceStudyPack(targetTextForAnalysis, result.translatedText, uiLocale);

    // If there are no matched keywords and no specific alternatives/example, skip generic boilerplate when slang/subtext already covers it
    const hasSpecificNote = pack.alternatives.length > 0 || Boolean(pack.example);
    if (keywords.length === 0 && !hasSpecificNote && (result.slang?.length > 0 || result.subtext)) {
      return null;
    }

    return {
      type: "sentence",
      note: keywords.length === 0 && !hasSpecificNote
        ? (isEn ? "Complete expression." : isZhTW ? "可結合語境與上方解密理解整句語意。" : "可结合语境与上方解密理解整句语义。")
        : pack.note,
      keywords,
      alternatives: pack.alternatives,
      example: pack.example,
      phonetic: ""
    };
  }

  if (Array.isArray(result.dict) && result.dict.length > 0) {
    return {
      type: "dict",
      note: "",
      keywords: result.dict.map((d) => ({ word: d.pos, meaning: d.terms.join("、") })),
      example: "",
      phonetic: ""
    };
  }

  // Universal fallback so teaching mode always gives a helpful note
  return {
    type: "general",
    note: isEn
      ? `Expression meaning "${result.translatedText}". Click the heart icon to save it for review.`
      : isZhTW
        ? `此詞句核心語意為「${result.translatedText}」，可點擊下方愛心收藏以便複習。`
        : `此词句核心语义为「${result.translatedText}」，可点击下方爱心收藏以便复习。`,
    keywords: [],
    example: "",
    phonetic: ""
  };
}

// Helper: safely parse JSON without throwing raw "Unexpected token '<'" errors
async function safeParseJson(response, label) {
  const raw = await response.text();
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith("<")) {
    throw new Error(`${label}回傳非 JSON 頁面（可能遭防爬蟲攔截或介面已停用）`);
  }
  try {
    return JSON.parse(trimmed);
  } catch {
    throw new Error(`${label}回應格式解析失敗`);
  }
}

// ==================== Youdao Free (No API Key) ====================
function detectRoughSourceLang(text, sourceLang) {
  if (sourceLang && sourceLang !== "auto") return sourceLang;
  if (/[\u3040-\u30ff]/.test(text)) return "ja";
  if (/[\uac00-\ud7af]/.test(text)) return "ko";
  if (/[\u0400-\u04ff]/.test(text)) return "ru";
  if (/[\u0e00-\u0e7f]/.test(text)) return "th";
  if (/[\u4e00-\u9fff]/.test(text)) return "zh-CN";
  return "en";
}

function mapYoudaoFreeType(text, sourceLang, targetLang) {
  const toCode = (code) => {
    if (code === "zh-TW" || code === "zh-CN") return "ZH_CN";
    if (code === "en") return "EN";
    if (code === "ja") return "JA";
    if (code === "ko") return "KR";
    if (code === "fr") return "FR";
    if (code === "ru") return "RU";
    if (code === "es") return "SP";
    return null;
  };

  const detectedSrc = detectRoughSourceLang(text, sourceLang);
  const src = toCode(detectedSrc);
  const tgt = toCode(targetLang);

  const supportedPairs = new Set([
    "ZH_CN2EN", "EN2ZH_CN",
    "ZH_CN2JA", "JA2ZH_CN",
    "ZH_CN2KR", "KR2ZH_CN",
    "ZH_CN2FR", "FR2ZH_CN",
    "ZH_CN2RU", "RU2ZH_CN",
    "ZH_CN2SP", "SP2ZH_CN"
  ]);

  if (src && tgt && supportedPairs.has(`${src}2${tgt}`)) {
    return `${src}2${tgt}`;
  }
  return null;
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

async function tryYoudaoLegacyJson(text, type) {
  const params = new URLSearchParams({
    doctype: "json",
    type,
    i: text
  });
  const response = await fetch(`https://fanyi.youdao.com/translate?${params.toString()}`, {
    method: "GET"
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const data = await safeParseJson(response, "有道简易接口");
  if (data.errorCode !== undefined && Number(data.errorCode) !== 0) {
    throw new Error(`errorCode ${data.errorCode}`);
  }
  if (!Array.isArray(data.translateResult)) {
    throw new Error("empty translateResult");
  }
  const translatedText = data.translateResult
    .map((para) => Array.isArray(para) ? para.map((seg) => seg?.tgt || "").join("") : "")
    .join("\n")
    .trim();
  if (!translatedText) {
    throw new Error("empty text");
  }
  const detectedLang = typeof data.type === "string" && data.type.startsWith("ZH_CN")
    ? "zh-CN"
    : typeof data.type === "string" && data.type.startsWith("EN")
      ? "en"
      : "auto";
  return { translatedText, detectedLang };
}

async function tryYoudaoMobileHtml(text, type) {
  const body = new URLSearchParams({
    inputtext: text,
    type
  });
  const response = await fetch("https://m.youdao.com/translate", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"
    },
    body: body.toString()
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const html = await response.text();
  const ulMatch = html.match(/<ul\s+id=["']translateResult["'][^>]*>([\s\S]*?)<\/ul>/i);
  if (!ulMatch) {
    throw new Error("no translateResult in mobile HTML");
  }
  const liMatches = [...ulMatch[1].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)];
  const lines = liMatches
    .map((m) => decodeHtmlEntities(m[1].replace(/<[^>]+>/g, "")).trim())
    .filter(Boolean);
  const translatedText = lines.join("\n").trim();
  if (!translatedText) {
    throw new Error("empty mobile result");
  }
  return { translatedText, detectedLang: "auto" };
}

async function translateWithFallbackChain(text, sourceLang, targetLang) {
  // 1. Try Google Translate (supports all languages including zh-TW, ja, ko, de, etc.)
  try {
    return await translateWithGoogle(text, sourceLang, targetLang);
  } catch {
    // Fall through to MyMemory (works globally without VPN)
  }
  return await translateWithMyMemory(text, sourceLang, targetLang);
}

async function translateWithYoudaoFree(text, sourceLang, targetLang) {
  const roughSrc = detectRoughSourceLang(text, sourceLang);

  // If source and target language are already the same (e.g., English -> English), return original text
  if (roughSrc === targetLang) {
    return {
      translatedText: text,
      detectedLang: roughSrc,
      targetLang,
      phonetic: "",
      dict: [],
      engine: "youdao"
    };
  }

  // For Traditional Chinese (zh-TW), try Google first for authentic Traditional Chinese,
  // and fall back to Youdao Free directly if Google is unreachable.
  if (targetLang === "zh-TW") {
    try {
      const gRes = await translateWithGoogle(text, sourceLang, "zh-TW");
      return gRes;
    } catch {
      // Continue with Youdao Free below
    }
  }

  const type = mapYoudaoFreeType(text, sourceLang, targetLang);

  // If Youdao free doesn't support this pair (e.g. EN->JA, DE, VI, TH), use Google -> MyMemory fallback
  if (!type) {
    return await translateWithFallbackChain(text, sourceLang, targetLang);
  }

  // 1. Try Youdao legacy GET JSON endpoint
  try {
    const res = await tryYoudaoLegacyJson(text, type);
    return {
      translatedText: res.translatedText,
      detectedLang: res.detectedLang === "auto" ? roughSrc : res.detectedLang,
      targetLang,
      phonetic: "",
      dict: [],
      engine: "youdao"
    };
  } catch {
    // Fall through to mobile endpoint
  }

  // 2. Try Youdao mobile web endpoint
  try {
    const res = await tryYoudaoMobileHtml(text, type);
    return {
      translatedText: res.translatedText,
      detectedLang: roughSrc,
      targetLang,
      phonetic: "",
      dict: [],
      engine: "youdao"
    };
  } catch {
    // Fall through to Google / MyMemory fallback
  }

  // 3. Automatic fallback so translation still succeeds
  try {
    return await translateWithFallbackChain(text, sourceLang, targetLang);
  } catch (err) {
    throw new Error(`有道免费接口目前受限：${err?.message || "请切换其他翻译引擎"}`);
  }
}

// ==================== Youdao Official API (ai.youdao.com) ====================
async function sha256Hex(str) {
  const buf = new TextEncoder().encode(str);
  const hashBuf = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hashBuf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function mapYoudaoOfficialLang(code) {
  if (!code || code === "auto") return "auto";
  if (code === "zh-TW") return "zh-CHT";
  if (code === "zh-CN") return "zh-CHS";
  return code;
}

async function translateWithYoudaoOfficial(text, sourceLang, targetLang, settings) {
  const appKey = (settings.youdaoAppKey || "").trim();
  const appSecret = (settings.youdaoAppSecret || "").trim();
  if (!appKey || !appSecret) {
    throw new Error("尚未填寫有道智雲 App Key 或 App Secret，請於插件設定中填寫");
  }

  const salt = crypto.randomUUID();
  const curtime = Math.floor(Date.now() / 1000).toString();
  const input = text.length <= 20
    ? text
    : `${text.slice(0, 10)}${text.length}${text.slice(-10)}`;
  const sign = await sha256Hex(`${appKey}${input}${salt}${curtime}${appSecret}`);

  const body = new URLSearchParams({
    q: text,
    from: mapYoudaoOfficialLang(sourceLang),
    to: mapYoudaoOfficialLang(targetLang),
    appKey,
    salt,
    sign,
    signType: "v3",
    curtime
  });

  const response = await fetch("https://openapi.youdao.com/api", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"
    },
    body: body.toString()
  });

  if (!response.ok) {
    throw new Error(`有道智雲請求失敗 (${response.status})`);
  }

  const data = await safeParseJson(response, "有道智雲");
  if (data.errorCode && String(data.errorCode) !== "0") {
    throw new Error(`有道智雲錯誤碼 ${data.errorCode}，請檢查 App Key / App Secret 或餘額`);
  }

  const translatedText = Array.isArray(data.translation) ? data.translation.join("\n").trim() : "";
  if (!translatedText) {
    throw new Error("有道智雲未回傳有效翻譯結果");
  }

  const phonetic = data.basic?.phonetic || data.basic?.["us-phonetic"] || "";
  const dict = Array.isArray(data.basic?.explains) && data.basic.explains.length > 0
    ? [{ pos: "釋義", terms: data.basic.explains.slice(0, 4) }]
    : [];

  return {
    translatedText,
    detectedLang: typeof data.l === "string" ? data.l.split("2")[0] : sourceLang,
    targetLang,
    phonetic,
    dict,
    engine: "youdao-official"
  };
}

// ==================== Microsoft Edge Translate (Free, No API Key) ====================
let msTokenCache = { token: "", expiresAt: 0 };

async function getMicrosoftEdgeToken() {
  const now = Date.now();
  if (msTokenCache.token && now < msTokenCache.expiresAt) {
    return msTokenCache.token;
  }
  const res = await fetch("https://edge.microsoft.com/translate/auth", { method: "GET" });
  if (!res.ok) {
    throw new Error(`微軟翻譯取得權杖失敗 (${res.status})`);
  }
  const token = (await res.text()).trim();
  msTokenCache = { token, expiresAt: now + 8 * 60 * 1000 };
  return token;
}

function mapMicrosoftLang(code) {
  if (code === "zh-TW") return "zh-Hant";
  if (code === "zh-CN") return "zh-Hans";
  return code;
}

async function translateWithMicrosoft(text, sourceLang, targetLang) {
  let token;
  try {
    token = await getMicrosoftEdgeToken();
  } catch {
    // Microsoft Edge free auth endpoint occasionally returns 404; seamlessly fall back to Google -> Youdao
    try {
      return await translateWithGoogle(text, sourceLang, targetLang);
    } catch {
      return await translateWithYoudaoFree(text, sourceLang, targetLang);
    }
  }
  const params = new URLSearchParams({
    "api-version": "3.0",
    to: mapMicrosoftLang(targetLang)
  });
  if (sourceLang && sourceLang !== "auto") {
    params.set("from", mapMicrosoftLang(sourceLang));
  }

  const response = await fetch(
    `https://api-edge.cognitive.microsofttranslator.com/translate?${params.toString()}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify([{ Text: text }])
    }
  );

  if (!response.ok) {
    if (response.status === 401) {
      msTokenCache = { token: "", expiresAt: 0 };
    }
    throw new Error(`微軟翻譯請求失敗 (${response.status})`);
  }

  const data = await safeParseJson(response, "微軟翻譯");
  const item = Array.isArray(data) ? data[0] : null;
  const translatedText = item?.translations?.[0]?.text?.trim() || "";
  if (!translatedText) {
    throw new Error("微軟翻譯未回傳有效內容");
  }

  const rawDetected = item?.detectedLanguage?.language || sourceLang;
  const detectedLang = rawDetected === "zh-Hant" ? "zh-TW" : rawDetected === "zh-Hans" ? "zh-CN" : rawDetected;

  return {
    translatedText,
    detectedLang,
    targetLang,
    phonetic: "",
    dict: [],
    engine: "microsoft"
  };
}

async function translateWithGoogle(text, sourceLang, targetLang) {
  const params = new URLSearchParams({
    client: "gtx",
    sl: sourceLang || "auto",
    tl: targetLang,
    dt: "t",
    q: text
  });
  // Add dictionary & romanization data
  const url = `https://translate.googleapis.com/translate_a/single?${params.toString()}&dt=bd&dt=rm`;

  const response = await fetch(url, { method: "GET" });
  if (!response.ok) {
    throw new Error(`Google 翻譯請求失敗 (${response.status})`);
  }

  const data = await safeParseJson(response, "Google 翻譯");
  let translatedText = "";
  let phonetic = "";

  if (Array.isArray(data[0])) {
    for (const seg of data[0]) {
      if (seg && typeof seg[0] === "string") {
        translatedText += seg[0];
      }
      if (seg && typeof seg[3] === "string" && !phonetic) {
        phonetic = seg[3];
      }
    }
  }

  // Extract dictionary entries if available (for single words)
  const dict = [];
  if (Array.isArray(data[1])) {
    for (const item of data[1].slice(0, 3)) {
      if (item && item[0] && Array.isArray(item[1])) {
        dict.push({
          pos: item[0],
          terms: item[1].slice(0, 4)
        });
      }
    }
  }

  const detectedLang = typeof data[2] === "string" ? data[2] : sourceLang;

  return {
    translatedText: translatedText.trim(),
    detectedLang,
    targetLang,
    phonetic,
    dict,
    engine: "google"
  };
}

async function translateWithMyMemory(text, sourceLang, targetLang) {
  const sl = sourceLang === "auto" ? (/[\u4e00-\u9fff]/.test(text) ? "zh-TW" : "en") : sourceLang;
  const langPair = `${sl}|${targetLang}`;
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(langPair)}`;

  const response = await fetch(url, { method: "GET" });
  if (!response.ok) {
    throw new Error(`MyMemory 請求失敗 (${response.status})`);
  }

  const data = await safeParseJson(response, "MyMemory");
  if (data.responseStatus && Number(data.responseStatus) !== 200) {
    throw new Error(data.responseDetails || "MyMemory 翻譯失敗");
  }

  return {
    translatedText: (data.responseData?.translatedText || "").trim(),
    detectedLang: sl,
    targetLang,
    phonetic: "",
    dict: [],
    engine: "mymemory"
  };
}

function normalizeOpenAIConfig(raw) {
  let apiKey = String(raw?.openaiApiKey || "").trim();
  // Strip accidental surrounding quotes or leading "Bearer "
  apiKey = apiKey.replace(/^["']+|["']+$/g, "").replace(/^bearer\s+/i, "").trim();

  let endpoint = String(raw?.openaiEndpoint || "").trim() || "https://api.openai.com/v1/chat/completions";
  let model = String(raw?.openaiModel || "").trim() || "gpt-4o-mini";

  const isDefaultOpenAI = /^https?:\/\/api\.openai\.com(\/|$)/i.test(endpoint);

  // Auto-correct obvious provider key prefix mismatch when endpoint is still default OpenAI
  if (isDefaultOpenAI && apiKey.startsWith("AIza")) {
    endpoint = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
    if (/^gpt-/i.test(model)) model = "gemini-2.5-flash";
  } else if (isDefaultOpenAI && apiKey.startsWith("gsk_")) {
    endpoint = "https://api.groq.com/openai/v1/chat/completions";
    if (/^gpt-/i.test(model)) model = "llama-3.3-70b-versatile";
  }

  // Normalize incomplete base URLs (e.g. https://api.deepseek.com or https://api.deepseek.com/v1)
  endpoint = endpoint.replace(/\/+$/, "");
  if (!/\/chat\/completions$/i.test(endpoint)) {
    if (/\/(v\d+|openai)$/i.test(endpoint)) {
      endpoint = `${endpoint}/chat/completions`;
    } else if (/^https?:\/\/[^/]+$/i.test(endpoint)) {
      endpoint = `${endpoint}/v1/chat/completions`;
    }
  }

  return { apiKey, endpoint, model };
}

function formatAiError(status, errText, endpoint, model) {
  const lower = (errText || "").toLowerCase();
  const isOpenAiHost = /api\.openai\.com/i.test(endpoint);
  const isDeepSeekHost = /deepseek\.com/i.test(endpoint);

  if (status === 401) {
    if (isOpenAiHost) {
      return "API Key 认证失败 (401)：请检查 Key 是否正确；如果你填的是 DeepSeek / 硅基流动 / Gemini 的 Key，请先在设置中点对应快捷按钮切换接口地址与模型";
    }
    return "API Key 认证失败 (401)：请检查 API Key 是否正确或已过期";
  }
  if (status === 402 || lower.includes("insufficient") || lower.includes("balance")) {
    return "API 账户余额不足 (402)：请充值后重试，或先切回免费翻译引擎";
  }
  if (status === 404 || lower.includes("model_not_found") || lower.includes("does not exist")) {
    if (isDeepSeekHost && !/deepseek/i.test(model)) {
      return `模型名称与 DeepSeek 接口不匹配 (404)：当前模型为 ${model}，请改为 deepseek-chat`;
    }
    return `接口地址或模型名称不存在 (404)：请检查 Endpoint 与模型名 (${model})`;
  }
  if (status === 429) {
    return "API 请求频率超限或额度不足 (429)：请稍后再试";
  }
  return `AI 翻译请求失败 (${status})${errText ? ": " + errText.slice(0, 100) : ""}`;
}

async function handleTestAiConnection(payload) {
  const cfg = normalizeOpenAIConfig(payload || {});
  if (!cfg.apiKey) {
    throw new Error("请先填写 API Key");
  }
  const t0 = Date.now();
  let response;
  try {
    response = await fetchWithTimeout(cfg.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${cfg.apiKey}`
      },
      body: JSON.stringify({
        model: cfg.model,
        max_tokens: 5,
        temperature: 0,
        messages: [{ role: "user", content: "Reply OK" }]
      })
    }, 10000);
  } catch (err) {
    if (err?.name === "AbortError") {
      throw new Error("连接超时 (10s)，请检查网络或代理设置");
    }
    throw new Error(`无法连接到接口：${err?.message || "网络错误"}`);
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(formatAiError(response.status, errText, cfg.endpoint, cfg.model));
  }

  const data = await safeParseJson(response, "AI 连接测试");
  if (!data?.choices?.[0]?.message) {
    throw new Error("接口返回格式异常，请确认其兼容 OpenAI Chat Completions 接口");
  }

  return {
    latencyMs: Date.now() - t0,
    endpoint: cfg.endpoint,
    model: cfg.model
  };
}

async function translateWithOpenAI(text, sourceLang, targetLang, settings, pageContext = "") {
  const { apiKey, endpoint, model } = normalizeOpenAIConfig(settings);

  if (!apiKey) {
    throw new Error("尚未填写 API Key，请在设置中填写，或切换回免费翻译引擎");
  }

  const targetName = LANG_NAME_MAP[targetLang] || targetLang;
  const sourceHint = sourceLang && sourceLang !== "auto"
    ? `from ${LANG_NAME_MAP[sourceLang] || sourceLang} `
    : "";
  const contextLine = pageContext ? `\nPage context (for domain accuracy only, do not translate this): ${pageContext}` : "";

  let response;
  try {
    response = await fetchWithTimeout(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        messages: [
          {
            role: "system",
            content: [
              "You are a native-level, culturally fluent translator.",
              "Translate accurately and idiomatically into natural everyday language — avoid stiff literal 'translationese'.",
              "Automatically understand typos, omitted words, internet slang, Twitter/X memes, crypto/Web3 jargon, tech/GitHub abbreviations, and workplace tone, and render them into authentic equivalent expressions in the target language.",
              "Preserve original tone, emotion, and line breaks. Output ONLY the translated text without explanations or surrounding quotes."
            ].join(" ")
          },
          {
            role: "user",
            content: `Translate ${sourceHint}into ${targetName}:${contextLine}\n\n${text}`
          }
        ]
      })
    }, 18000);
  } catch (err) {
    if (err?.name === "AbortError") {
      throw new Error("AI 翻译请求超时 (18s)，请检查网络或代理设置");
    }
    throw new Error(`AI 接口连接失败：${err?.message || "网络错误"}`);
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(formatAiError(response.status, errText, endpoint, model));
  }

  const data = await safeParseJson(response, "AI 翻譯");
  const translatedText = data?.choices?.[0]?.message?.content?.trim();
  if (!translatedText) {
    throw new Error("AI 翻譯未回傳有效內容");
  }

  return {
    translatedText,
    detectedLang: sourceLang,
    targetLang,
    phonetic: "",
    dict: [],
    engine: "openai"
  };
}
