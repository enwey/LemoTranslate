// QuickTranslate Content Script (Chrome & Edge MV3)
// Implements:
// 1. 劃詞翻譯 (Text selection translation with Shadow DOM floating icon & card)
// 2. 輸入框即時翻譯 (In-page input/textarea/contenteditable translation via Triple-Space or Alt+T)

(() => {
  // Bail out cleanly in sandboxed iframes or invalidated contexts where chrome.runtime is unavailable
  if (typeof chrome === "undefined" || !chrome.runtime || !chrome.runtime.id) {
    return;
  }

  // Support clean hot re-injection when the extension is updated/reloaded without refreshing tabs
  const INSTANCE_ID = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  try {
    // Cross-isolated-world cleanup signal so previous extension instances cleanly tear down
    document.dispatchEvent(new CustomEvent("lemon-translate-cleanup", { detail: { instanceId: INSTANCE_ID } }));
  } catch {
    // ignore
  }
  if (typeof window.__LEMON_TRANSLATE_CLEANUP__ === "function") {
    try {
      window.__LEMON_TRANSLATE_CLEANUP__();
    } catch {
      // ignore cleanup error from previous context
    }
  }
  document.querySelectorAll("#quicktranslate-shadow-host").forEach((el) => el.remove());

  window.__QUICK_TRANSLATE_LOADED__ = true;
  const instanceAbort = new AbortController();
  const listenerSignal = instanceAbort.signal;

  document.addEventListener("lemon-translate-cleanup", (e) => {
    if (e?.detail?.instanceId === INSTANCE_ID) return;
    if (typeof window.__LEMON_TRANSLATE_CLEANUP__ === "function") {
      try {
        window.__LEMON_TRANSLATE_CLEANUP__();
      } catch {
        // ignore
      }
    }
  }, { signal: listenerSignal });

  function isExtensionContextValid() {
    try {
      return typeof chrome !== "undefined" && Boolean(chrome.runtime && chrome.runtime.id);
    } catch {
      return false;
    }
  }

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

  function resolveUiLocale(settingValue) {
    if (settingValue === "zh-CN" || settingValue === "zh-TW" || settingValue === "en") {
      return settingValue;
    }
    return SYSTEM_TARGET_LANG === "zh-TW" ? "zh-TW" : SYSTEM_TARGET_LANG === "en" ? "en" : "zh-CN";
  }

  let currentUiLocale = resolveUiLocale("auto");

  const I18N = {
    "zh-CN": {
      auto: "自动",
      detecting: "检测中...",
      translating: "正在翻译...",
      error: "错误",
      emptyInput: "请输入要翻译的内容",
      placeholder: "输入或修改内容，按 Enter 翻译",
      triggerTitle: "翻译选中文字",
      closeTitle: "关闭 (Esc)",
      retranslateTitle: "翻译 (Enter)",
      speakTitle: "朗读译文",
      copyTitle: "复制译文",
      copiedTitle: "已复制",
      favAddTitle: "收藏",
      favRemoveTitle: "取消收藏",
      aiRefineTitle: "用 AI 重新精翻",
      shareCardTitle: "生成分享卡片图片",
      shareTagline: "会表情互动、懂黑话潜台词、还能无痛记单词的浏览器翻译插件",
      shareBadges: ["划词/双击秒译", "4种整页模式", "潜台词 & 黑话解密", "输入框3种语气", "反向偷换词复习"],
      shareCopiedToast: "已生成分享卡片并复制到剪贴板！",
      shareDownloadedToast: "已生成并下载分享卡片图片！",
      slowSpeakToast: "慢速跟读 (0.7x)",
      toneFormal: "💼 职场",
      toneCasual: "⚡ 口语",
      toneSpicy: "🍋 微酸",
      toneRewriting: "正在切换语气...",
      toneDone: "已切换语气",
      miniBubbleHint: "点击展开讲解",
      explainTitle: "词句讲解",
      subtextTitle: "潜台词雷达",
      slangTitle: "黑话 / 缩写解密",
      softenBtn: "柔化语气",
      softenedToast: "已切换为更礼貌自然的表达",
      swapTipHint: "收藏词复习 · 点击切回中文",
      pageBtnTitle: "整页翻译（可拖动）",
      pageBtnActiveTitle: "点击还原原文（可拖动）",
      pageModeTitle: "整页翻译模式",
      modeReplace: "纯译文显示",
      modeBilingual: "原文 + 译文",
      modeHoverIcon: "右侧图标悬停译",
      modeHoverWord: "Ctrl + 悬停查词",
      pageRestore: "还原原文",
      pageActiveToast: "已开启整页翻译",
      hoverWordActiveToast: "已开启：按住 Ctrl 键 + 鼠标悬停单词即可查词",
      pageRestoredToast: "已还原为原文",
      vocabLabel: "核心词汇",
      altLabel: "其他表达",
      exampleLabel: "使用示例",
      settingsTitle: "设置",
      copyFailed: "复制失败，请手动复制",
      inputTranslating: "正在翻译输入框内容...",
      inputTranslatedPrefix: "已翻译为 ",
      inputEmpty: "翻译结果为空",
      inputFailedPrefix: "翻译失败：",
      undoBtn: "还原 (Alt+Z)",
      reverted: "已还原原内容",
      disconnected: "插件连接中断，请刷新页面",
      noResponse: "未收到翻译响应",
      failed: "翻译失败",
      cachedTag: "缓存",
      brandName: "柠檬翻译",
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
      auto: "自動",
      detecting: "偵測中...",
      translating: "正在翻譯...",
      error: "錯誤",
      emptyInput: "請輸入要翻譯的內容",
      placeholder: "輸入或修改內容，按 Enter 翻譯",
      triggerTitle: "翻譯選取文字",
      closeTitle: "關閉 (Esc)",
      retranslateTitle: "翻譯 (Enter)",
      speakTitle: "朗讀譯文",
      copyTitle: "複製譯文",
      copiedTitle: "已複製",
      favAddTitle: "收藏",
      favRemoveTitle: "取消收藏",
      aiRefineTitle: "用 AI 重新精翻",
      shareCardTitle: "生成分享卡片圖片",
      shareTagline: "會表情互動、懂黑話潛台詞、還能無痛記單字的瀏覽器翻譯插件",
      shareBadges: ["劃詞/雙擊秒譯", "4種整頁模式", "潛台詞 & 黑話解密", "輸入框3種語氣", "反向偷換詞複習"],
      shareCopiedToast: "已生成分享卡片並複製到剪貼簿！",
      shareDownloadedToast: "已生成並下載分享卡片圖片！",
      slowSpeakToast: "慢速跟讀 (0.7x)",
      toneFormal: "💼 職場",
      toneCasual: "⚡ 口語",
      toneSpicy: "🍋 微酸",
      toneRewriting: "正在切換語氣...",
      toneDone: "已切換語氣",
      miniBubbleHint: "點擊展開講解",
      explainTitle: "詞句講解",
      subtextTitle: "潛台詞雷達",
      slangTitle: "黑話 / 縮寫解密",
      softenBtn: "柔化語氣",
      softenedToast: "已切換為更禮貌自然的表達",
      swapTipHint: "收藏詞複習 · 點擊切回中文",
      pageBtnTitle: "整頁翻譯（可拖動）",
      pageBtnActiveTitle: "點擊還原原文（可拖動）",
      pageModeTitle: "整頁翻譯模式",
      modeReplace: "純譯文顯示",
      modeBilingual: "原文 + 譯文",
      modeHoverIcon: "右側圖標懸停譯",
      modeHoverWord: "Ctrl + 懸停查詞",
      pageRestore: "還原原文",
      pageActiveToast: "已開啟整頁翻譯",
      hoverWordActiveToast: "已開啟：按住 Ctrl 鍵 + 滑鼠懸停單字即可查詞",
      pageRestoredToast: "已還原為原文",
      vocabLabel: "核心詞彙",
      altLabel: "其他表達",
      exampleLabel: "使用示例",
      settingsTitle: "設定",
      copyFailed: "複製失敗，請手動複製",
      inputTranslating: "正在翻譯輸入框內容...",
      inputTranslatedPrefix: "已翻譯為 ",
      inputEmpty: "翻譯結果為空",
      inputFailedPrefix: "翻譯失敗：",
      undoBtn: "還原 (Alt+Z)",
      reverted: "已還原原本內容",
      disconnected: "插件連線中斷，請重新整理頁面",
      noResponse: "未收到翻譯回應",
      failed: "翻譯失敗",
      cachedTag: "緩存",
      brandName: "檸檬翻譯",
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
      auto: "Auto",
      detecting: "Detecting...",
      translating: "Translating...",
      error: "Error",
      emptyInput: "Please enter text to translate",
      placeholder: "Edit text and press Enter to translate",
      triggerTitle: "Translate selection",
      closeTitle: "Close (Esc)",
      retranslateTitle: "Translate (Enter)",
      speakTitle: "Read aloud",
      copyTitle: "Copy translation",
      copiedTitle: "Copied",
      favAddTitle: "Save to favorites",
      favRemoveTitle: "Remove from favorites",
      aiRefineTitle: "Re-translate with AI",
      shareCardTitle: "Copy shareable card image",
      shareTagline: "Expressive browser translator with slang decoder & effortless review",
      shareBadges: ["Select & Dbl-Click", "4 Full-Page Modes", "Subtext & Slang", "3-Tone Rewrite", "Word-Swap Review"],
      shareCopiedToast: "Share card copied to clipboard!",
      shareDownloadedToast: "Share card image downloaded!",
      slowSpeakToast: "Slow speed (0.7x)",
      toneFormal: "💼 Formal",
      toneCasual: "⚡ Casual",
      toneSpicy: "🍋 Spicy",
      toneRewriting: "Rewriting tone...",
      toneDone: "Tone updated",
      miniBubbleHint: "Click for full note",
      explainTitle: "Study Note",
      subtextTitle: "Subtext Radar",
      slangTitle: "Slang & Acronym Decoder",
      softenBtn: "Soften Tone",
      softenedToast: "Updated to a politer tone",
      swapTipHint: "Saved word review · Click to toggle",
      pageBtnTitle: "Translate Page (Draggable)",
      pageBtnActiveTitle: "Restore Original (Draggable)",
      pageModeTitle: "Page Translate Mode",
      modeReplace: "Translated Only",
      modeBilingual: "Bilingual",
      modeHoverIcon: "Hover Icon (Right)",
      modeHoverWord: "Ctrl + Hover Word",
      pageRestore: "Restore Original",
      pageActiveToast: "Page translation enabled",
      hoverWordActiveToast: "Enabled: Hold Ctrl + hover over any word to translate",
      pageRestoredToast: "Restored to original",
      vocabLabel: "Key Words",
      altLabel: "Alternatives",
      exampleLabel: "Example",
      settingsTitle: "Settings",
      copyFailed: "Copy failed",
      inputTranslating: "Translating input...",
      inputTranslatedPrefix: "Translated to ",
      inputEmpty: "Empty translation result",
      inputFailedPrefix: "Translation failed: ",
      undoBtn: "Undo (Alt+Z)",
      reverted: "Reverted to original text",
      disconnected: "Extension disconnected, please reload page",
      noResponse: "No translation response",
      failed: "Translation failed",
      cachedTag: "Cached",
      brandName: "Lemon Translate",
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

  function safeGetRuntimeUrl(path) {
    try {
      return chrome?.runtime?.getURL ? chrome.runtime.getURL(path) : "";
    } catch {
      return "";
    }
  }

  const LEMON_ICON_URL = safeGetRuntimeUrl("icons/icon128.png");
  const LEMON_MOOD_URLS = {
    default: LEMON_ICON_URL,
    shocked: safeGetRuntimeUrl("icons/lemon_shocked.png"),
    detective: safeGetRuntimeUrl("icons/lemon_detective.png"),
    love: safeGetRuntimeUrl("icons/lemon_love.png")
  };

  function createKawaiiLemonSvg(idPrefix = "qtLemon") {
    const bodyGradId = `${idPrefix}BodyGrad`;
    const leafGradId = `${idPrefix}LeafGrad`;
    return `<svg class="qt-lemon-svg" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="${bodyGradId}" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stop-color="#FEF9C3"/>
          <stop offset="48%" stop-color="#FDE047"/>
          <stop offset="100%" stop-color="#F59E0B"/>
        </radialGradient>
        <linearGradient id="${leafGradId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#86EFAC"/>
          <stop offset="100%" stop-color="#22C55E"/>
        </linearGradient>
      </defs>
      <!-- Stem & Leaf -->
      <path d="M32 19 C32 15.5 30.8 13.2 29.8 12" stroke="#92400E" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M32.4 18.2 C33.5 11.2 40.5 8.5 45.8 10.6 C44.5 16.8 38.6 20 32.4 18.2 Z" fill="url(#${leafGradId})"/>
      <path d="M34 16.8 C36.8 14.8 40 13.4 42.8 12.4" stroke="#15803D" stroke-width="1.2" stroke-linecap="round" opacity="0.55"/>
      <!-- Chubby Lemon Body with two cute nubs -->
      <path d="M8.5 36.5 C8.5 33.4 11.2 31.8 12.8 29.5 C16.2 22.8 23.4 18.5 32 18.5 C40.6 18.5 47.8 22.8 51.2 29.5 C52.8 31.8 55.5 33.4 55.5 36.5 C55.5 39.6 52.8 41.2 51.2 43.5 C47.8 50.2 40.6 54.5 32 54.5 C23.4 54.5 16.2 50.2 12.8 43.5 C11.2 41.2 8.5 39.6 8.5 36.5 Z" fill="url(#${bodyGradId})"/>
      <!-- Glossy Highlight -->
      <path d="M18.2 27.6 C20.4 24.4 23.8 22.5 27.2 21.8" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" opacity="0.62"/>
      <circle cx="15.8" cy="31.2" r="1.5" fill="#FFFFFF" opacity="0.55"/>
      <!-- Accessories (unlocked via Vitamin C drops) -->
      <g class="qt-acc qt-acc-bow">
        <path d="M23 16 L17 12 L18 19 Z" fill="#FB7185"/>
        <path d="M23 16 L29 12 L28 19 Z" fill="#FB7185"/>
        <circle cx="23" cy="16" r="2.2" fill="#F43F5E"/>
      </g>
      <g class="qt-acc qt-acc-headphones">
        <path d="M12.5 34 C12.5 18 51.5 18 51.5 34" stroke="#334155" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        <rect x="8.5" y="30" width="5.5" height="11" rx="2.5" fill="#6366F1"/>
        <rect x="50" y="30" width="5.5" height="11" rx="2.5" fill="#6366F1"/>
      </g>
      <g class="qt-acc qt-acc-crown">
        <path d="M22 18 L24 10 L29 14 L32 8 L35 14 L40 10 L42 18 Z" fill="#FBBF24" stroke="#B45309" stroke-width="1.2" stroke-linejoin="round"/>
      </g>
      <!-- Face group (turns naturally together toward cursor) -->
      <g class="qt-face">
        <!-- Rosy Cheeks -->
        <ellipse cx="19.5" cy="40.2" rx="3.8" ry="2.2" fill="#FDA4AF" opacity="0.82"/>
        <ellipse cx="44.5" cy="40.2" rx="3.8" ry="2.2" fill="#FDA4AF" opacity="0.82"/>
        <!-- Happy :3 Smile -->
        <g class="qt-mouth-happy">
          <path d="M28.2 38.8 C29 40.5 31.1 40.5 32 39 C32.9 40.5 35 40.5 35.8 38.8" stroke="#451A03" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M29.6 39.8 C30.1 42.6 33.9 42.6 34.4 39.8 Z" fill="#FB7185" stroke="#451A03" stroke-width="1.2" stroke-linejoin="round"/>
        </g>
        <!-- Shocked O Mouth -->
        <ellipse class="qt-mouth-shock" cx="32" cy="41.2" rx="2.8" ry="3.4" fill="#FB7185" stroke="#451A03" stroke-width="1.6"/>
        <!-- Normal Eyes -->
        <g class="qt-eyes qt-eyes-normal">
          <circle cx="23.5" cy="35.2" r="3.9" fill="#451A03"/>
          <circle cx="40.5" cy="35.2" r="3.9" fill="#451A03"/>
          <g class="qt-eye-sparkles">
            <circle cx="22.1" cy="33.8" r="1.4" fill="#FFFFFF"/>
            <circle cx="25.0" cy="36.6" r="0.7" fill="#FFFFFF" opacity="0.9"/>
            <circle cx="39.1" cy="33.8" r="1.4" fill="#FFFFFF"/>
            <circle cx="42.0" cy="36.6" r="0.7" fill="#FFFFFF" opacity="0.9"/>
          </g>
        </g>
        <!-- Love Heart Eyes -->
        <g class="qt-eyes-love">
          <path d="M23.5 38.5 C23.5 38.5 19.2 35.8 19.2 33.4 C19.2 32.1 20.3 31.2 21.5 31.2 C22.4 31.2 23.1 31.7 23.5 32.4 C23.9 31.7 24.6 31.2 25.5 31.2 C26.7 31.2 27.8 32.1 27.8 33.4 C27.8 35.8 23.5 38.5 23.5 38.5 Z" fill="#F43F5E"/>
          <path d="M40.5 38.5 C40.5 38.5 36.2 35.8 36.2 33.4 C36.2 32.1 37.3 31.2 38.5 31.2 C39.4 31.2 40.1 31.7 40.5 32.4 C40.9 31.7 41.6 31.2 42.5 31.2 C43.7 31.2 44.8 32.1 44.8 33.4 C44.8 35.8 40.5 38.5 40.5 38.5 Z" fill="#F43F5E"/>
        </g>
        <!-- Sunglasses (Detective expression OR Sunglasses accessory) -->
        <g class="qt-glasses">
          <rect x="17.2" y="31.5" width="12.2" height="7.4" rx="3" fill="#1E293B"/>
          <rect x="34.6" y="31.5" width="12.2" height="7.4" rx="3" fill="#1E293B"/>
          <line x1="29.4" y1="34.6" x2="34.6" y2="34.6" stroke="#1E293B" stroke-width="2"/>
          <line x1="19.5" y1="33.5" x2="22.5" y2="33.5" stroke="#94A3B8" stroke-width="1.3" stroke-linecap="round"/>
          <line x1="36.9" y1="33.5" x2="39.9" y2="33.5" stroke="#94A3B8" stroke-width="1.3" stroke-linecap="round"/>
        </g>
      </g>
    </svg>`;
  }

  const ICONS = {
    lemonImg: `<img class="qt-lemon-img" src="${LEMON_ICON_URL}" alt="Lemon" draggable="false" />`,
    kawaiiLemonSvg: createKawaiiLemonSvg("qtTrigger"),
    translateBadge: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.87 15.07l-2.54-2.51.03-.03A17.52 17.52 0 0014.07 6H17V4h-7V2H8v2H1v2h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z"/></svg>`,
    speak: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
    copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
    heartOutline: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
    heartFilled: `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
    sparkle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 3l.7 1.8L21.5 5.5l-1.8.7L19 8l-.7-1.8-1.8-.7 1.8-.7L19 3z"/></svg>`,
    camera: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
    settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    translate: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`
  };

  const LANGUAGES = [
    { code: "zh-CN", label: "简体中文" },
    { code: "zh-TW", label: "繁體中文" },
    { code: "en", label: "English" },
    { code: "ja", label: "日本語" },
    { code: "ko", label: "한국어" },
    { code: "fr", label: "Français" },
    { code: "de", label: "Deutsch" },
    { code: "es", label: "Español" },
    { code: "ru", label: "Русский" },
    { code: "vi", label: "Tiếng Việt" },
    { code: "th", label: "ไทย" }
  ];

  const LANG_LABEL_MAP = {
    "auto": t.auto,
    ...Object.fromEntries(LANGUAGES.map((l) => [l.code, l.label]))
  };

  let settings = {
    uiLanguage: "auto",
    enabledSelection: true,
    enabledExplanation: true,
    enabledSubtextRadar: true,
    enabledSlangDecoder: true,
    enabledWordSwap: true,
    enabledPageTranslateBtn: true,
    pageTranslateMode: "bilingual",
    enabledDblClickBubble: true,
    speechAccent: "en-US",
    triggerFollowMouse: true,
    autoTranslateSelection: false,
    enabledInputTranslate: true,
    inputTriggerTripleSpace: true,
    inputTriggerAltT: true,
    selectionTargetLang: SYSTEM_TARGET_LANG,
    inputTargetLang: SYSTEM_TARGET_LANG === "en" ? "zh-CN" : "en",
    engine: "youdao"
  };

  function applyContentLocale(uiLanguageSetting) {
    currentUiLocale = resolveUiLocale(uiLanguageSetting);
    t = I18N[currentUiLocale];
    LANG_LABEL_MAP.auto = t.auto;
    if (typeof triggerBtn !== "undefined") {
      triggerBtn.title = t.triggerTitle;
      brandTextEl.textContent = t.brandName;
      if (sourceAutoOption) sourceAutoOption.textContent = t.auto;
      closeBtn.title = t.closeTitle;
      sourceInput.placeholder = t.placeholder;
      retranslateBtn.title = t.retranslateTitle;
      retranslateBtn.setAttribute("aria-label", t.retranslateTitle);
      speakBtn.title = t.speakTitle;
      speakBtn.setAttribute("aria-label", t.speakTitle);
      copyBtn.title = t.copyTitle;
      copyBtn.setAttribute("aria-label", t.copyTitle);
      favBtn.title = isCurrentFavorited ? t.favRemoveTitle : t.favAddTitle;
      favBtn.setAttribute("aria-label", favBtn.title);
      aiRefineBtn.title = t.aiRefineTitle;
      aiRefineBtn.setAttribute("aria-label", t.aiRefineTitle);
      shareBtn.title = t.shareCardTitle;
      shareBtn.setAttribute("aria-label", t.shareCardTitle);
      settingsBtn.title = t.settingsTitle;
      settingsBtn.setAttribute("aria-label", t.settingsTitle);
      if (typeof updatePageFabLabels === "function") {
        updatePageFabLabels();
      }
    }
  }

  // Load initial settings & watch for updates
  function loadSettings() {
    try {
      chrome.runtime.sendMessage({ type: "GET_SETTINGS" }, (resp) => {
        if (chrome.runtime.lastError) return;
        if (resp?.ok && resp.data) {
          settings = { ...settings, ...resp.data };
          applyContentLocale(settings.uiLanguage);
          if (typeof syncPageFabVisibility === "function") {
            syncPageFabVisibility();
          }
        }
      });
    } catch {
      // Extension context may be invalidated
    }
  }

  loadSettings();

  if (chrome.storage?.onChanged) {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "sync") return;
      for (const [key, { newValue }] of Object.entries(changes)) {
        settings[key] = newValue;
      }
      if (changes.uiLanguage) {
        applyContentLocale(changes.uiLanguage.newValue);
      }
      if (changes.enabledWordSwap) {
        if (changes.enabledWordSwap.newValue === false) {
          restoreSwappedWords();
        } else {
          runReverseWordSwap();
        }
      }
      if (changes.enabledPageTranslateBtn && typeof syncPageFabVisibility === "function") {
        syncPageFabVisibility();
      }
      if (changes.pageTranslateMode && typeof handleExternalModeChange === "function") {
        handleExternalModeChange(changes.pageTranslateMode.newValue);
      }
    });
  }

  // ==================== Shadow DOM UI Setup ====================
  const SUPPORTS_POPOVER =
    typeof HTMLElement !== "undefined" && typeof HTMLElement.prototype.showPopover === "function";
  const host = document.createElement("div");
  host.id = "quicktranslate-shadow-host";
  if (SUPPORTS_POPOVER) {
    host.setAttribute("popover", "manual");
  }
  host.style.cssText =
    "all: initial !important; position: fixed !important; top: 0 !important; left: 0 !important; " +
    "right: auto !important; bottom: auto !important; width: 0 !important; height: 0 !important; " +
    "margin: 0 !important; padding: 0 !important; border: 0 !important; background: transparent !important; " +
    "overflow: visible !important; z-index: 2147483647 !important; pointer-events: none !important; " +
    "box-shadow: none !important; opacity: 1 !important; visibility: visible !important; transform: none !important;";

  const shadow = host.attachShadow({ mode: "open" });

  // Top-Layer & Modal-Dialog Layering Manager:
  // Keeps our Shadow DOM host above native <dialog>.showModal(), [popover], fullscreen,
  // and high z-index portals, while staying inside active modal dialogs so it is never inert.
  let isCleanedUp = false;
  let hostLayerRaf = null;
  let pendingForcePromote = false;
  const watchedDialogs = new WeakSet();

  function isModalDialog(el) {
    if (!el || el.nodeType !== 1 || el.tagName !== "DIALOG" || !el.isConnected) return false;
    try {
      return el.matches(":modal");
    } catch {
      return el.hasAttribute("open");
    }
  }

  function findModalDialogFromEvent(sourceEvent) {
    if (!sourceEvent) return null;
    if (isModalDialog(sourceEvent)) return sourceEvent;
    if (typeof sourceEvent.composedPath === "function") {
      try {
        const path = sourceEvent.composedPath();
        for (const node of path) {
          if (isModalDialog(node)) return node;
        }
      } catch {
        // ignore
      }
    }
    return null;
  }

  function getTargetHostParent(sourceEvent = null) {
    if (document.fullscreenElement && document.fullscreenElement.isConnected) {
      return document.fullscreenElement;
    }
    const modalFromEvent = findModalDialogFromEvent(sourceEvent);
    if (modalFromEvent) return modalFromEvent;
    try {
      const openModals = document.querySelectorAll("dialog:modal");
      for (let i = openModals.length - 1; i >= 0; i--) {
        if (openModals[i].isConnected) return openModals[i];
      }
    } catch {
      // :modal not supported in older browsers
    }
    return document.documentElement || document.body;
  }

  function ensureHostOnTop(forcePromote = false, sourceEvent = null) {
    if (isCleanedUp) return;
    if (!isExtensionContextValid()) {
      window.__LEMON_TRANSLATE_CLEANUP__?.();
      return;
    }
    const targetParent = getTargetHostParent(sourceEvent);
    if (!targetParent) return;

    const moved = host.parentNode !== targetParent;
    if (moved) {
      try {
        targetParent.appendChild(host);
      } catch {
        return;
      }
      if (targetParent.tagName === "DIALOG" && !watchedDialogs.has(targetParent)) {
        watchedDialogs.add(targetParent);
        targetParent.addEventListener("close", () => {
          scheduleHostLayerSync(true);
        }, { signal: listenerSignal });
      }
    }

    if (SUPPORTS_POPOVER) {
      let isOpen = false;
      try {
        isOpen = host.matches(":popover-open");
      } catch {
        isOpen = false;
      }
      const hasFocusInside = Boolean(shadow.activeElement);
      if (!isOpen) {
        try {
          host.showPopover();
        } catch {
          // ignore if host cannot enter top layer yet
        }
      } else if (forcePromote && !hasFocusInside) {
        try {
          host.hidePopover();
          host.showPopover();
        } catch {
          // ignore
        }
      }
    } else if (!moved && forcePromote && targetParent.lastElementChild !== host) {
      try {
        targetParent.appendChild(host);
      } catch {
        // ignore
      }
    }
  }

  function scheduleHostLayerSync(forcePromote = false) {
    if (isCleanedUp) return;
    if (!isExtensionContextValid()) {
      window.__LEMON_TRANSLATE_CLEANUP__?.();
      return;
    }
    if (forcePromote) pendingForcePromote = true;
    if (hostLayerRaf !== null) return;
    hostLayerRaf = requestAnimationFrame(() => {
      hostLayerRaf = null;
      const shouldForce = pendingForcePromote;
      pendingForcePromote = false;
      ensureHostOnTop(shouldForce);
    });
  }

  ensureHostOnTop(true);

  const hostLayerObserver = new MutationObserver((mutations) => {
    if (isCleanedUp) return;
    if (!isExtensionContextValid()) {
      window.__LEMON_TRANSLATE_CLEANUP__?.();
      return;
    }
    if (!host.isConnected) {
      ensureHostOnTop(true);
      return;
    }
    let needSync = false;
    for (const m of mutations) {
      if (m.type === "attributes") {
        if (m.target && m.target.tagName === "DIALOG") {
          needSync = true;
          break;
        }
      } else if (m.type === "childList" && m.addedNodes.length > 0) {
        for (const node of m.addedNodes) {
          if (node.nodeType !== 1 || node === host) continue;
          if (
            node.tagName === "DIALOG" ||
            node.hasAttribute("popover") ||
            node.getAttribute("role") === "dialog" ||
            node.getAttribute("aria-modal") === "true" ||
            (node.childElementCount > 0 && node.querySelector("dialog[open], [popover]"))
          ) {
            needSync = true;
            break;
          }
        }
        if (needSync) break;
      }
    }
    if (needSync) {
      scheduleHostLayerSync(true);
    }
  });

  if (document.documentElement) {
    hostLayerObserver.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["open"]
    });
  }

  document.addEventListener("fullscreenchange", () => {
    ensureHostOnTop(true);
  }, { signal: listenerSignal });

  document.addEventListener("toggle", (e) => {
    if (e.target !== host) {
      scheduleHostLayerSync(true);
    }
  }, { capture: true, signal: listenerSignal });

  // Prevent pointer/mouse clicks inside Lemon Translate UI from bubbling out to webpage
  // modals (e.g. Radix UI / MUI / Headless UI outside-click dismiss handlers).
  for (const evtName of ["pointerdown", "mousedown", "mouseup", "click"]) {
    host.addEventListener(evtName, (e) => {
      if (evtName === "mousedown" && typeof pageFabWrap !== "undefined" && typeof pageMenu !== "undefined") {
        if (!e.composedPath().includes(pageFabWrap)) {
          pageMenu.classList.remove("qt-open");
          pageFabWrap.classList.remove("qt-docked-open");
        }
      }
      e.stopPropagation();
    }, { signal: listenerSignal });
  }

  window.__LEMON_TRANSLATE_CLEANUP__ = () => {
    isCleanedUp = true;
    try {
      hostLayerObserver.disconnect();
    } catch {
      // ignore
    }
    if (hostLayerRaf !== null) {
      cancelAnimationFrame(hostLayerRaf);
      hostLayerRaf = null;
    }
    try {
      if (typeof stopPageTranslation === "function") stopPageTranslation();
    } catch {
      // ignore
    }
    try {
      instanceAbort.abort();
    } catch {
      // ignore
    }
    host.remove();
  };

  const style = document.createElement("style");
  style.textContent = `
    :host {
      all: initial;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang TC", "Microsoft JhengHei", Roboto, sans-serif;
    }

    :host(:popover-open) {
      display: block !important;
      inset: 0 auto auto 0 !important;
      width: 0 !important;
      height: 0 !important;
      margin: 0 !important;
      padding: 0 !important;
      border: 0 !important;
      background: transparent !important;
      overflow: visible !important;
    }

    :host::backdrop {
      display: none !important;
      background: transparent !important;
      backdrop-filter: none !important;
      pointer-events: none !important;
    }

    * {
      box-sizing: border-box;
    }

    .qt-trigger {
      position: fixed;
      z-index: 2147483647;
      pointer-events: auto;
      display: none;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      border: 1.5px solid #fde68a;
      background: #fffbeb;
      cursor: pointer;
      box-shadow: 0 4px 14px rgba(217, 119, 6, 0.2), 0 1px 4px rgba(0, 0, 0, 0.06);
      transition: box-shadow 0.18s ease, border-color 0.18s ease;
      padding: 0;
      overflow: visible;
      user-select: none;
      transform-origin: center center;
    }

    .qt-trigger.qt-jelly-in {
      animation: qtBgFadeIn 0.18s ease-out forwards;
    }

    .qt-trigger.qt-jelly-in .qt-lemon-svg {
      animation: qtJellyIn 0.62s linear forwards;
    }

    .qt-trigger.qt-jelly-out {
      pointer-events: none;
      animation: qtBgFadeOut 0.28s ease-in forwards;
    }

    .qt-trigger.qt-jelly-out .qt-lemon-svg {
      animation: qtJellyOut 0.28s ease-in-out forwards;
    }

    .qt-trigger:hover {
      border-color: #facc15;
      box-shadow: 0 6px 18px rgba(217, 119, 6, 0.3), 0 2px 6px rgba(0, 0, 0, 0.09);
    }

    .qt-trigger:hover .qt-lemon-svg {
      transform: scale(1.06);
    }

    .qt-trigger:active .qt-lemon-svg {
      transform: scale(0.95);
    }

    .qt-trigger-avatar {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .qt-lemon-svg {
      width: 38px;
      height: 38px;
      display: block;
      pointer-events: none;
      transform-origin: center 75%;
      transition: transform 0.12s ease;
    }

    .qt-face,
    .qt-eyes,
    .qt-eye-sparkles {
      transition: transform 0.08s ease-out;
    }

    /* Mascot Expressions & Accessories */
    .qt-mouth-shock,
    .qt-eyes-love,
    .qt-glasses,
    .qt-acc {
      display: none;
    }

    .qt-lemon-svg.qt-mood-shocked .qt-mouth-happy { display: none; }
    .qt-lemon-svg.qt-mood-shocked .qt-mouth-shock { display: block; }

    .qt-lemon-svg.qt-mood-love .qt-eyes-normal { display: none; }
    .qt-lemon-svg.qt-mood-love .qt-eyes-love { display: block; }

    .qt-lemon-svg.qt-mood-detective .qt-glasses { display: block; }

    .qt-lemon-svg.qt-equip-bow .qt-acc-bow { display: block; }
    .qt-lemon-svg.qt-equip-headphones .qt-acc-headphones { display: block; }
    .qt-lemon-svg.qt-equip-crown .qt-acc-crown { display: block; }
    .qt-lemon-svg.qt-equip-sunglasses .qt-glasses { display: block; }

    .qt-brand-avatar {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 30px;
      height: 30px;
      flex-shrink: 0;
    }

    .qt-brand-avatar .qt-lemon-img {
      width: 30px;
      height: 30px;
      border-radius: 8px;
      object-fit: cover;
      border: 1px solid #fde68a;
      display: block;
    }

    .qt-mood-pill {
      position: absolute;
      top: -6px;
      right: -7px;
      min-width: 16px;
      height: 16px;
      padding: 0 3px;
      border-radius: 999px;
      background: #ffffff;
      border: 1px solid #fde68a;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.14);
      font-size: 10px;
      line-height: 14px;
      display: none;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      animation: qtMoodPop 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .qt-brand-avatar.qt-has-mood .qt-mood-pill {
      display: inline-flex;
    }

    .qt-brand-avatar.qt-anim-shake .qt-lemon-img {
      animation: qtAvatarShake 0.42s ease-in-out;
    }

    .qt-brand-avatar.qt-anim-bounce .qt-lemon-img {
      animation: qtAvatarBounce 0.42s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .qt-page-fab-acc {
      position: absolute;
      top: -6px;
      right: -4px;
      font-size: 14px;
      line-height: 1;
      pointer-events: none;
      filter: drop-shadow(0 1px 2px rgba(15, 23, 42, 0.25));
      display: none;
    }

    @keyframes qtMoodPop {
      0% { opacity: 0; transform: scale(0.3) translateY(4px); }
      70% { opacity: 1; transform: scale(1.2) translateY(-1px); }
      100% { opacity: 1; transform: scale(1) translateY(0); }
    }

    @keyframes qtAvatarShake {
      0%, 100% { transform: rotate(0deg); }
      20% { transform: rotate(-14deg) scale(1.08); }
      45% { transform: rotate(14deg) scale(1.08); }
      70% { transform: rotate(-8deg); }
    }

    @keyframes qtAvatarBounce {
      0%, 100% { transform: scale(1); }
      40% { transform: scale(1.22, 0.86); }
      70% { transform: scale(0.92, 1.12); }
    }

    /* Double-click ultra-compact mini bubble */
    .qt-mini-bubble {
      position: fixed;
      pointer-events: auto;
      display: none;
      align-items: center;
      gap: 6px;
      max-width: 300px;
      padding: 5px 10px;
      border-radius: 999px;
      background: #0f172a;
      color: #f8fafc;
      font-size: 12.5px;
      line-height: 1.35;
      box-shadow: 0 8px 22px rgba(15, 23, 42, 0.24);
      cursor: pointer;
      z-index: 2147483647;
      animation: qtFadeIn 0.12s ease-out;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .qt-mini-bubble:hover {
      background: #1e293b;
    }

    .qt-mini-phonetic {
      color: #a5b4fc;
      font-size: 11px;
      font-style: italic;
    }

    .qt-mini-meaning {
      color: #fde047;
      font-weight: 600;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .qt-trigger-badge {
      position: absolute;
      right: -1px;
      bottom: -1px;
      width: 15px;
      height: 15px;
      border-radius: 50%;
      background: linear-gradient(145deg, #4ade80, #22c55e);
      color: #ffffff;
      border: 1.5px solid #fffbeb;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 1px 3px rgba(21, 128, 61, 0.28);
      pointer-events: none;
    }

    .qt-trigger-badge svg {
      width: 9px;
      height: 9px;
    }

    @keyframes qtBgFadeIn {
      0%   { opacity: 0; transform: scale(0.86); }
      100% { opacity: 1; transform: scale(1); }
    }

    @keyframes qtBgFadeOut {
      0%   { opacity: 1; transform: scale(1); }
      55%  { opacity: 1; transform: scale(1); }
      100% { opacity: 0; transform: scale(0.86); }
    }

    @keyframes qtJellyIn {
      0%   { transform: scale(0.35, 0.35); }
      22%  { transform: scale(1.26, 0.74); }
      40%  { transform: scale(0.84, 1.22); }
      56%  { transform: scale(1.13, 0.89); }
      72%  { transform: scale(0.94, 1.06); }
      86%  { transform: scale(1.03, 0.97); }
      100% { transform: scale(1, 1); }
    }

    @keyframes qtJellyOut {
      0%   { transform: scale(1, 1); }
      32%  { transform: scale(1.22, 0.76); }
      62%  { transform: scale(0.78, 1.2); }
      100% { transform: scale(0.35, 0.35); }
    }

    @keyframes qtJellySquish {
      0%   { transform: scale(1, 1); }
      22%  { transform: scale(1.2, 0.82); }
      44%  { transform: scale(0.88, 1.14); }
      66%  { transform: scale(1.08, 0.93); }
      84%  { transform: scale(0.97, 1.03); }
      100% { transform: scale(1, 1); }
    }

    .qt-card {
      position: fixed;
      z-index: 2147483647;
      pointer-events: auto;
      display: none;
      flex-direction: column;
      width: 360px;
      max-width: calc(100vw - 24px);
      max-height: 440px;
      background: #ffffff;
      color: #1e293b;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      box-shadow: 0 16px 40px rgba(15, 23, 42, 0.16), 0 4px 12px rgba(15, 23, 42, 0.08);
      overflow: hidden;
      font-size: 14px;
      line-height: 1.55;
      animation: qtFadeIn 0.14s ease-out;
    }

    .qt-card.qt-shutter-pulse {
      animation: qtShutterPulse 0.34s ease-out;
    }

    .qt-shutter-flash {
      position: absolute;
      inset: 0;
      background: #ffffff;
      opacity: 0;
      pointer-events: none;
      z-index: 20;
    }

    .qt-shutter-flash.qt-flash-go {
      animation: qtCameraFlash 0.38s ease-out forwards;
    }

    @keyframes qtCameraFlash {
      0%   { opacity: 0; }
      22%  { opacity: 0.9; }
      100% { opacity: 0; }
    }

    @keyframes qtShutterPulse {
      0%   { transform: scale(1); }
      30%  { transform: scale(0.975); }
      100% { transform: scale(1); }
    }

    .qt-btn.qt-share-snap svg {
      animation: qtCameraSnap 0.32s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    @keyframes qtCameraSnap {
      0%   { transform: scale(1); }
      35%  { transform: scale(0.75) rotate(-10deg); }
      75%  { transform: scale(1.22) rotate(6deg); }
      100% { transform: scale(1) rotate(0deg); }
    }

    @keyframes qtFadeIn {
      from { opacity: 0; transform: translateY(4px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    .qt-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 10px 12px;
      background: #ffffff;
      border-bottom: 1px solid #f1f5f9;
      flex-shrink: 0;
    }

    .qt-brand {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      font-weight: 600;
      color: #0f172a;
      letter-spacing: -0.01em;
      white-space: nowrap;
    }

    .qt-brand .qt-lemon-img {
      width: 22px;
      height: 22px;
      border-radius: 7px;
      object-fit: cover;
      flex-shrink: 0;
      border: 1px solid #fde68a;
    }

    .qt-lang-bar {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 4px 3px 9px;
      border-radius: 999px;
      background: #f1f5f9;
      font-size: 12px;
      color: #64748b;
      max-width: 100%;
      flex-shrink: 0;
    }

    .qt-lang-bar.qt-has-source-select {
      padding-left: 4px;
    }

    .qt-detected {
      max-width: 70px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-weight: 500;
      color: #64748b;
      cursor: pointer;
      padding: 2px 4px;
      border-radius: 6px;
      transition: background 0.12s ease, color 0.12s ease;
    }

    .qt-detected:hover {
      background: rgba(255, 255, 255, 0.75);
      color: #0f172a;
    }

    .qt-source-select {
      appearance: none;
      background: transparent;
      border: 1px solid transparent;
      border-radius: 999px;
      padding: 2px 17px 2px 7px;
      font-size: 12px;
      font-weight: 500;
      color: #475569;
      cursor: pointer;
      outline: none;
      font-family: inherit;
      max-width: 82px;
      text-overflow: ellipsis;
      transition: background 0.14s ease, color 0.14s ease;
    }

    .qt-source-select:hover {
      background: rgba(255, 255, 255, 0.75);
      color: #0f172a;
    }

    .qt-source-select:focus {
      border-color: #6366f1;
      background: #ffffff;
    }

    .qt-source-chevron {
      position: absolute;
      right: 5px;
      pointer-events: none;
      display: inline-flex;
      align-items: center;
      color: #94a3b8;
    }

    .qt-source-chevron svg {
      width: 10px;
      height: 10px;
    }

    .qt-lang-arrow {
      display: inline-flex;
      align-items: center;
      color: #94a3b8;
      flex-shrink: 0;
    }

    .qt-lang-arrow svg {
      width: 12px;
      height: 12px;
    }

    .qt-select-wrap {
      position: relative;
      display: inline-flex;
      align-items: center;
      flex-shrink: 0;
    }

    .qt-select-wrap.qt-source-select-wrap {
      display: none;
    }

    .qt-lang-bar.qt-has-source-select .qt-detected {
      display: none;
    }

    .qt-lang-bar.qt-has-source-select .qt-select-wrap.qt-source-select-wrap {
      display: inline-flex;
    }

    .qt-select {
      appearance: none;
      background: #ffffff;
      border: 1px solid rgba(15, 23, 42, 0.06);
      border-radius: 999px;
      padding: 2px 20px 2px 8px;
      font-size: 12px;
      font-weight: 500;
      color: #0f172a;
      cursor: pointer;
      outline: none;
      font-family: inherit;
      max-width: 90px;
      text-overflow: ellipsis;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.05);
      transition: border-color 0.14s ease, background 0.14s ease;
    }

    .qt-select:hover {
      border-color: #cbd5e1;
    }

    .qt-select:focus {
      border-color: #6366f1;
    }

    .qt-select-chevron {
      position: absolute;
      right: 7px;
      pointer-events: none;
      display: inline-flex;
      align-items: center;
      color: #64748b;
    }

    .qt-select-chevron svg {
      width: 11px;
      height: 11px;
    }

    .qt-close {
      background: transparent;
      border: none;
      color: #94a3b8;
      cursor: pointer;
      width: 26px;
      height: 26px;
      border-radius: 7px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      transition: background 0.12s ease, color 0.12s ease;
      flex-shrink: 0;
    }

    .qt-close svg {
      width: 14px;
      height: 14px;
    }

    .qt-close:hover {
      background: #f1f5f9;
      color: #334155;
    }

    .qt-source-wrap {
      padding: 10px 12px 8px;
      background: #ffffff;
      flex-shrink: 0;
    }

    .qt-input-box {
      display: flex;
      align-items: flex-end;
      gap: 6px;
      padding: 5px 5px 5px 10px;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      background: #f8fafc;
      transition: border-color 0.16s ease, background 0.16s ease, box-shadow 0.16s ease;
    }

    .qt-input-box:focus-within {
      border-color: #6366f1;
      background: #ffffff;
      box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.12);
    }

    .qt-source-input {
      flex: 1;
      border: none;
      background: transparent;
      color: #334155;
      font-size: 13px;
      line-height: 1.45;
      padding: 4px 0;
      resize: none;
      outline: none;
      font-family: inherit;
      min-height: 26px;
      max-height: 88px;
      overflow-y: auto;
      scrollbar-width: none;
      -ms-overflow-style: none;
    }

    .qt-source-input::-webkit-scrollbar {
      display: none;
      width: 0;
      height: 0;
    }

    .qt-source-input:focus {
      color: #0f172a;
    }

    .qt-source-input::placeholder {
      color: #94a3b8;
    }

    .qt-retranslate-btn {
      flex: 0 0 auto;
      width: 28px;
      height: 28px;
      padding: 0;
      border: none;
      border-radius: 7px;
      background: #4f46e5;
      color: #ffffff;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background 0.15s ease, transform 0.12s ease, opacity 0.15s ease;
    }

    .qt-retranslate-btn:hover {
      background: #4338ca;
    }

    .qt-retranslate-btn:active {
      transform: scale(0.94);
    }

    .qt-retranslate-btn:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }

    .qt-retranslate-btn svg {
      width: 15px;
      height: 15px;
    }

    .qt-body {
      flex: 1 1 auto;
      min-height: 0;
      padding: 6px 14px 12px;
      overflow-y: auto;
      word-break: break-word;
      scrollbar-width: none;
      -ms-overflow-style: none;
    }

    .qt-body::-webkit-scrollbar {
      display: none;
      width: 0;
      height: 0;
    }

    .qt-result {
      font-size: 15px;
      font-weight: 500;
      color: #0f172a;
      white-space: pre-wrap;
    }

    .qt-phonetic {
      margin-top: 6px;
      font-size: 12px;
      color: #6366f1;
      font-style: italic;
    }

    .qt-dict {
      margin-top: 10px;
      padding-top: 8px;
      border-top: 1px solid #f1f5f9;
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 12px;
      color: #475569;
    }

    .qt-subtext {
      margin-top: 10px;
      padding: 9px 11px;
      border-radius: 10px;
      background: #fff7ed;
      border: 1px solid #fed7aa;
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 12px;
      line-height: 1.5;
    }

    .qt-subtext-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }

    .qt-subtext-title {
      font-size: 11px;
      font-weight: 700;
      color: #c2410c;
    }

    .qt-subtext-tag {
      font-size: 10.5px;
      font-weight: 600;
      color: #ea580c;
      background: #ffedd5;
      padding: 1px 7px;
      border-radius: 999px;
    }

    .qt-subtext-body {
      color: #7c2d12;
      font-size: 12px;
    }

    .qt-slang {
      margin-top: 10px;
      padding: 9px 11px;
      border-radius: 10px;
      background: #ecfdf5;
      border: 1px solid #a7f3d0;
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 12px;
      line-height: 1.5;
    }

    .qt-slang-title {
      font-size: 11px;
      font-weight: 700;
      color: #047857;
    }

    .qt-slang-item {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .qt-slang-head {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    .qt-slang-term {
      background: #d1fae5;
      color: #065f46;
      font-weight: 700;
      font-size: 11.5px;
      padding: 1px 6px;
      border-radius: 5px;
    }

    .qt-slang-expand {
      font-size: 11.5px;
      color: #059669;
      font-weight: 500;
    }

    .qt-slang-meaning {
      color: #064e3b;
      font-size: 12px;
    }

    .qt-swap-tip {
      position: fixed;
      pointer-events: none;
      display: none;
      flex-direction: column;
      gap: 2px;
      background: #0f172a;
      color: #f8fafc;
      padding: 7px 10px;
      border-radius: 9px;
      font-size: 12px;
      line-height: 1.45;
      max-width: 240px;
      box-shadow: 0 8px 22px rgba(15, 23, 42, 0.25);
      z-index: 2147483647;
    }

    .qt-swap-tip-orig {
      font-weight: 600;
      color: #fde047;
    }

    .qt-swap-tip-sub {
      font-size: 11px;
      color: #94a3b8;
    }

    /* Draggable Full-Page Translate Floating Widget */
    .qt-page-fab-wrap {
      position: fixed;
      pointer-events: auto;
      display: none;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      z-index: 2147483646;
      user-select: none;
      touch-action: none;
      transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.2s ease;
    }

    .qt-page-fab-wrap.qt-docked-right {
      transform: translateX(12px) rotate(-14deg);
      opacity: 0.92;
    }

    .qt-page-fab-wrap.qt-docked-left {
      transform: translateX(-12px) rotate(14deg);
      opacity: 0.92;
    }

    .qt-page-fab-wrap.qt-docked-right:hover,
    .qt-page-fab-wrap.qt-docked-right.qt-docked-open {
      transform: translateX(-4px) rotate(0deg) scale(1.05);
      opacity: 1;
    }

    .qt-page-fab-wrap.qt-docked-left:hover,
    .qt-page-fab-wrap.qt-docked-left.qt-docked-open {
      transform: translateX(4px) rotate(0deg) scale(1.05);
      opacity: 1;
    }

    .qt-page-fab-wrap.qt-docked-right:not(:hover):not(.qt-docked-open) .qt-page-mode-btn,
    .qt-page-fab-wrap.qt-docked-left:not(:hover):not(.qt-docked-open) .qt-page-mode-btn {
      opacity: 0;
      pointer-events: none;
    }

    .qt-page-fab {
      position: relative;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      border: 1.5px solid #fde68a;
      background: #fffbeb;
      box-shadow: 0 4px 14px rgba(217, 119, 6, 0.2), 0 1px 4px rgba(0, 0, 0, 0.06);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: grab;
      padding: 0;
      overflow: visible;
      transform-origin: center center;
      transition: box-shadow 0.18s ease, border-color 0.18s ease, transform 0.14s ease;
    }

    .qt-page-fab.qt-jelly-in {
      animation: qtBgFadeIn 0.18s ease-out forwards;
    }

    .qt-page-fab.qt-jelly-in .qt-lemon-svg {
      animation: qtJellyIn 0.62s linear forwards;
    }

    .qt-page-fab.qt-jelly-squish .qt-lemon-svg {
      animation: qtJellySquish 0.48s linear forwards;
    }

    .qt-page-fab:hover {
      border-color: #facc15;
      box-shadow: 0 6px 18px rgba(217, 119, 6, 0.3), 0 2px 6px rgba(0, 0, 0, 0.09);
    }

    .qt-page-fab:hover .qt-lemon-svg {
      transform: scale(1.06);
    }

    .qt-page-fab:active .qt-lemon-svg {
      transform: scale(0.95);
    }

    .qt-page-fab.qt-dragging {
      cursor: grabbing;
      transform: scale(1.06);
      box-shadow: 0 12px 28px rgba(15, 23, 42, 0.24);
    }

    .qt-page-fab.qt-active {
      border-color: #22c55e;
      box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.22), 0 6px 18px rgba(15, 23, 42, 0.16);
    }

    .qt-page-fab-badge {
      position: absolute;
      right: -1px;
      bottom: -1px;
      width: 15px;
      height: 15px;
      border-radius: 50%;
      background: linear-gradient(145deg, #4ade80, #22c55e);
      color: #ffffff;
      border: 1.5px solid #fffbeb;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 1px 3px rgba(21, 128, 61, 0.28);
      pointer-events: none;
    }

    .qt-page-fab-badge svg {
      width: 9px;
      height: 9px;
    }

    .qt-page-mode-btn {
      width: 26px;
      height: 16px;
      border-radius: 999px;
      border: 1px solid #e2e8f0;
      background: rgba(255, 255, 255, 0.94);
      color: #64748b;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      padding: 0;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.1);
      transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease;
    }

    .qt-page-mode-btn:hover {
      background: #ffffff;
      color: #0f172a;
      border-color: #cbd5e1;
    }

    .qt-page-mode-btn svg {
      width: 11px;
      height: 11px;
    }

    .qt-page-menu {
      position: absolute;
      top: 0;
      right: 50px;
      width: 176px;
      background: #ffffff;
      color: #1e293b;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 6px;
      box-shadow: 0 12px 32px rgba(15, 23, 42, 0.16), 0 2px 8px rgba(15, 23, 42, 0.08);
      display: none;
      flex-direction: column;
      gap: 3px;
      animation: qtFadeIn 0.14s ease-out;
    }

    .qt-page-menu.qt-menu-right {
      right: auto;
      left: 50px;
    }

    .qt-page-menu.qt-open {
      display: flex;
    }

    .qt-page-menu-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding: 2px 2px 3px 8px;
    }

    .qt-page-menu-title {
      font-size: 11px;
      font-weight: 600;
      color: #94a3b8;
    }

    .qt-page-menu-settings-btn {
      width: 24px;
      height: 24px;
      border: none;
      background: transparent;
      color: #64748b;
      border-radius: 6px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      padding: 0;
      flex-shrink: 0;
      transition: background 0.12s ease, color 0.12s ease;
    }

    .qt-page-menu-settings-btn:hover {
      background: #f1f5f9;
      color: #0f172a;
    }

    .qt-page-menu-settings-btn svg {
      width: 14px;
      height: 14px;
    }

    .qt-page-menu-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      width: 100%;
      border: none;
      background: transparent;
      color: #334155;
      font-size: 12.5px;
      font-family: inherit;
      padding: 7px 9px;
      border-radius: 8px;
      cursor: pointer;
      text-align: left;
      transition: background 0.12s ease, color 0.12s ease;
    }

    .qt-page-menu-item:hover {
      background: #f1f5f9;
      color: #0f172a;
    }

    .qt-page-menu-item.qt-selected {
      background: #eef2ff;
      color: #4f46e5;
      font-weight: 600;
    }

    .qt-page-menu-divider {
      height: 1px;
      background: #f1f5f9;
      margin: 3px 4px;
    }

    .qt-page-menu-restore {
      color: #dc2626;
    }

    .qt-page-menu-restore:hover {
      background: #fef2f2;
      color: #b91c1c;
    }

    /* Mode 3 Hover Translation Card */
    .qt-hover-card {
      position: fixed;
      pointer-events: auto;
      display: none;
      flex-direction: column;
      gap: 6px;
      width: 320px;
      max-width: calc(100vw - 24px);
      max-height: 240px;
      overflow-y: auto;
      background: #ffffff;
      color: #0f172a;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 10px 13px;
      font-size: 13.5px;
      line-height: 1.55;
      box-shadow: 0 12px 32px rgba(15, 23, 42, 0.16), 0 3px 10px rgba(15, 23, 42, 0.08);
      z-index: 2147483647;
      scrollbar-width: none;
      animation: qtFadeIn 0.12s ease-out;
    }

    .qt-hover-card::-webkit-scrollbar {
      display: none;
    }

    .qt-hover-card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 11px;
      font-weight: 600;
      color: #94a3b8;
    }

    .qt-hover-card-text {
      white-space: pre-wrap;
      word-break: break-word;
      color: #0f172a;
    }

    .qt-hover-word-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .qt-hover-word-title {
      font-size: 14px;
      font-weight: 700;
      color: #0f172a;
    }

    .qt-hover-word-actions {
      display: flex;
      align-items: center;
      gap: 2px;
    }

    .qt-word-highlight {
      position: fixed;
      pointer-events: none;
      display: none;
      border-radius: 4px;
      background: rgba(254, 240, 138, 0.45);
      border-bottom: 1.5px solid #eab308;
      z-index: 2147483645;
    }

    .qt-explain {
      margin-top: 12px;
      padding: 10px 12px;
      border-radius: 10px;
      background: #fafafa;
      border: 1px solid #f1f5f9;
      display: flex;
      flex-direction: column;
      gap: 9px;
      font-size: 12px;
      line-height: 1.5;
      color: #334155;
    }

    .qt-explain-section {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .qt-explain-section + .qt-explain-section {
      padding-top: 8px;
      border-top: 1px solid #f1f5f9;
    }

    .qt-explain-title {
      font-size: 11px;
      font-weight: 600;
      color: #94a3b8;
      letter-spacing: 0.02em;
    }

    .qt-explain-note {
      white-space: pre-wrap;
      color: #334155;
      font-size: 12.5px;
    }

    .qt-explain-kw {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .qt-kw-item {
      display: flex;
      align-items: baseline;
      gap: 7px;
      font-size: 12px;
    }

    .qt-kw-word {
      display: inline-block;
      background: #eef2ff;
      color: #4f46e5;
      border-radius: 5px;
      padding: 1px 6px;
      font-weight: 600;
      font-size: 11.5px;
      flex-shrink: 0;
    }

    .qt-kw-meaning {
      color: #475569;
      min-width: 0;
    }

    .qt-alt-list {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .qt-alt-item {
      color: #334155;
      font-size: 12px;
      padding-left: 8px;
      border-left: 2px solid #cbd5e1;
    }

    .qt-explain-example {
      font-size: 12px;
      color: #475569;
      line-height: 1.55;
    }

    .qt-btn.qt-ai-btn {
      display: none;
      color: #6366f1;
    }

    .qt-btn.qt-ai-btn:hover {
      background: #eef2ff;
      color: #4f46e5;
    }

    .qt-btn.qt-favorited {
      color: #f43f5e;
      background: #fff1f2;
    }

    .qt-btn.qt-favorited:hover {
      background: #ffe4e6;
      color: #e11d48;
    }

    .qt-btn.qt-fav-pop svg {
      animation: qtHeartPop 0.34s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    @keyframes qtHeartPop {
      0%   { transform: scale(0.7); }
      55%  { transform: scale(1.28); }
      100% { transform: scale(1); }
    }

    .qt-loading {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #64748b;
      font-size: 13px;
      padding: 8px 0;
    }

    .qt-spinner {
      width: 15px;
      height: 15px;
      border: 2px solid #e2e8f0;
      border-top-color: #4f46e5;
      border-radius: 50%;
      animation: qtSpin 0.7s linear infinite;
    }

    @keyframes qtSpin {
      to { transform: rotate(360deg); }
    }

    .qt-error {
      color: #dc2626;
      font-size: 13px;
      background: #fef2f2;
      border: 1px solid #fecaca;
      border-radius: 8px;
      padding: 8px 10px;
    }

    .qt-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 12px;
      background: #f8fafc;
      border-top: 1px solid #e2e8f0;
      flex-shrink: 0;
    }

    .qt-actions {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .qt-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      border: none;
      background: transparent;
      color: #64748b;
      border-radius: 7px;
      padding: 0;
      cursor: pointer;
      transition: background 0.12s ease, color 0.12s ease;
    }

    .qt-btn svg {
      width: 16px;
      height: 16px;
    }

    .qt-btn:hover {
      background: #e2e8f0;
      color: #0f172a;
    }

    .qt-btn.qt-success {
      background: #dcfce7;
      color: #16a34a;
    }

    .qt-footer-right {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .qt-engine-tag {
      font-size: 11px;
      font-weight: 500;
      padding: 2px 8px;
      border-radius: 999px;
      background: #f1f5f9;
      color: #64748b;
      line-height: 1.4;
      white-space: nowrap;
    }

    .qt-engine-tag.qt-engine-ai {
      background: linear-gradient(135deg, #eef2ff, #f3e8ff);
      color: #4f46e5;
      border: 1px solid #c7d2fe;
      font-weight: 600;
    }

    .qt-engine-tag.qt-engine-free {
      background: #f0fdf4;
      color: #15803d;
      border: 1px solid #bbf7d0;
    }

    .qt-toast {
      position: fixed;
      z-index: 2147483647;
      right: 20px;
      bottom: 20px;
      pointer-events: auto;
      display: none;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px 10px;
      background: rgba(15, 23, 42, 0.94);
      backdrop-filter: blur(8px);
      color: #f8fafc;
      padding: 9px 13px;
      border-radius: 12px;
      border: 1px solid rgba(148, 163, 184, 0.18);
      font-size: 12.5px;
      line-height: 1.4;
      box-shadow: 0 12px 30px rgba(15, 23, 42, 0.3);
      animation: qtFadeIn 0.16s ease-out;
      max-width: min(520px, calc(100vw - 32px));
    }

    .qt-toast-msg {
      color: #f8fafc;
      font-weight: 500;
      line-height: 1.4;
      word-break: break-word;
    }

    .qt-toast-actions {
      display: inline-flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      margin-left: auto;
    }

    .qt-toast-undo {
      background: rgba(255, 255, 255, 0.13);
      color: #ffffff;
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 7px;
      padding: 4px 9px;
      font-size: 12px;
      line-height: 1.3;
      white-space: nowrap;
      flex-shrink: 0;
      cursor: pointer;
      font-family: inherit;
      transition: background 0.14s ease, border-color 0.14s ease, transform 0.12s ease;
    }

    .qt-toast-undo:hover {
      background: rgba(255, 255, 255, 0.24);
      border-color: rgba(255, 255, 255, 0.25);
    }

    .qt-toast-undo:active {
      transform: scale(0.96);
    }

    /* Card Skeleton Loading State */
    .qt-loading-skeleton {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 4px 0 2px;
    }

    .qt-loading-head {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #64748b;
      font-size: 12.5px;
      font-weight: 500;
    }

    .qt-skel-lines {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .qt-skel-line {
      height: 12px;
      border-radius: 6px;
      background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
      background-size: 200% 100%;
      animation: qtShimmer 1.25s ease-in-out infinite;
    }

    .qt-skel-line.qt-skel-lg { width: 92%; height: 14px; }
    .qt-skel-line.qt-skel-md { width: 74%; }
    .qt-skel-line.qt-skel-sm { width: 46%; height: 10px; }

    @keyframes qtShimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }

    /* In-page Input Translating Indicator */
    .qt-input-loading-ring {
      position: fixed;
      z-index: 2147483646;
      pointer-events: none;
      display: none;
      border: 1.5px solid rgba(245, 158, 11, 0.85);
      box-shadow: 0 0 0 3px rgba(250, 204, 21, 0.22), inset 0 0 0 1px rgba(255, 255, 255, 0.35);
      background: linear-gradient(90deg, rgba(254, 249, 195, 0.06) 0%, rgba(250, 204, 21, 0.16) 50%, rgba(254, 249, 195, 0.06) 100%);
      background-size: 200% 100%;
      animation: qtShimmer 1.3s ease-in-out infinite;
    }

    .qt-input-loading-pill {
      position: fixed;
      z-index: 2147483647;
      pointer-events: none;
      display: none;
      align-items: center;
      gap: 6px;
      padding: 3px 9px;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.9);
      color: #fef9c3;
      border: 1px solid rgba(250, 204, 21, 0.4);
      box-shadow: 0 4px 14px rgba(15, 23, 42, 0.22);
      font-size: 11.5px;
      font-weight: 500;
      line-height: 1.3;
      white-space: nowrap;
      animation: qtFadeIn 0.12s ease-out;
    }

    .qt-input-loading-pill .qt-spinner {
      width: 11px;
      height: 11px;
      border-width: 1.8px;
      border-color: rgba(254, 240, 138, 0.28);
      border-top-color: #facc15;
    }

    @media (prefers-color-scheme: dark) {
      .qt-card {
        background: #1e293b;
        color: #f1f5f9;
        border-color: #334155;
        box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45);
      }
      .qt-header {
        background: #1e293b;
        border-color: #334155;
      }
      .qt-footer {
        background: #0f172a;
        border-color: #334155;
      }
      .qt-brand {
        color: #f8fafc;
      }
      .qt-lang-bar {
        background: #0f172a;
        color: #94a3b8;
      }
      .qt-detected {
        color: #94a3b8;
      }
      .qt-detected:hover {
        background: rgba(30, 41, 59, 0.9);
        color: #f8fafc;
      }
      .qt-loading-head {
        color: #94a3b8;
      }
      .qt-skel-line {
        background: linear-gradient(90deg, #334155 25%, #475569 50%, #334155 75%);
        background-size: 200% 100%;
      }
      .qt-source-select {
        color: #cbd5e1;
      }
      .qt-source-select:hover {
        background: rgba(30, 41, 59, 0.9);
        color: #f8fafc;
      }
      .qt-source-select:focus {
        background: #1e293b;
      }
      .qt-source-select option,
      .qt-select option {
        background: #1e293b;
        color: #f1f5f9;
      }
      .qt-select {
        background: #1e293b;
        border-color: #334155;
        color: #f1f5f9;
      }
      .qt-select:hover {
        border-color: #475569;
      }
      .qt-select-chevron {
        color: #94a3b8;
      }
      .qt-source-wrap {
        background: #1e293b;
      }
      .qt-input-box {
        background: #0f172a;
        border-color: #334155;
      }
      .qt-input-box:focus-within {
        border-color: #818cf8;
        background: #0f172a;
        box-shadow: 0 0 0 3px rgba(129, 140, 248, 0.18);
      }
      .qt-source-input {
        color: #e2e8f0;
      }
      .qt-source-input:focus {
        color: #f8fafc;
      }
      .qt-retranslate-btn {
        background: #6366f1;
      }
      .qt-retranslate-btn:hover {
        background: #818cf8;
      }
      .qt-result {
        color: #f8fafc;
      }
      .qt-dict {
        border-color: #334155;
        color: #cbd5e1;
      }
      .qt-dict-pos {
        background: rgba(99, 102, 241, 0.2);
        color: #a5b4fc;
      }
      .qt-btn {
        color: #94a3b8;
      }
      .qt-btn:hover {
        background: #334155;
        color: #f8fafc;
      }
      .qt-btn.qt-success {
        background: rgba(22, 163, 74, 0.2);
        color: #4ade80;
      }
      .qt-btn.qt-ai-btn {
        color: #a5b4fc;
      }
      .qt-btn.qt-ai-btn:hover {
        background: rgba(99, 102, 241, 0.22);
        color: #c7d2fe;
      }
      .qt-btn.qt-favorited {
        background: rgba(244, 63, 94, 0.18);
        color: #fb7185;
      }
      .qt-engine-tag.qt-engine-ai {
        background: rgba(99, 102, 241, 0.2);
        color: #a5b4fc;
        border-color: rgba(129, 140, 248, 0.35);
      }
      .qt-engine-tag.qt-engine-free {
        background: rgba(22, 163, 74, 0.16);
        color: #4ade80;
        border-color: rgba(74, 222, 128, 0.28);
      }
      .qt-subtext {
        background: rgba(251, 146, 60, 0.12);
        border-color: rgba(251, 146, 60, 0.3);
      }
      .qt-subtext-title,
      .qt-subtext-tag {
        color: #fdba74;
      }
      .qt-subtext-tag {
        background: rgba(251, 146, 60, 0.2);
      }
      .qt-subtext-body {
        color: #fed7aa;
      }
      .qt-slang {
        background: rgba(16, 185, 129, 0.12);
        border-color: rgba(16, 185, 129, 0.3);
      }
      .qt-slang-title,
      .qt-slang-expand {
        color: #6ee7b7;
      }
      .qt-slang-term {
        background: rgba(16, 185, 129, 0.22);
        color: #a7f3d0;
      }
      .qt-slang-meaning {
        color: #d1fae5;
      }
      .qt-explain {
        background: #0f172a;
        border-color: #334155;
        color: #e2e8f0;
      }
      .qt-explain-section + .qt-explain-section {
        border-color: #1e293b;
      }
      .qt-explain-title {
        color: #94a3b8;
      }
      .qt-explain-note,
      .qt-alt-item {
        color: #e2e8f0;
      }
      .qt-alt-item {
        border-color: #475569;
      }
      .qt-kw-word {
        background: rgba(99, 102, 241, 0.22);
        color: #a5b4fc;
      }
      .qt-kw-meaning,
      .qt-explain-example {
        color: #cbd5e1;
      }
      .qt-close:hover {
        background: #334155;
        color: #f8fafc;
      }
      .qt-page-mode-btn {
        background: rgba(30, 41, 59, 0.94);
        border-color: #475569;
        color: #cbd5e1;
      }
      .qt-page-menu,
      .qt-hover-card {
        background: #1e293b;
        color: #f8fafc;
        border-color: #334155;
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.45);
      }
      .qt-page-menu-item {
        color: #e2e8f0;
      }
      .qt-page-menu-item:hover,
      .qt-page-menu-settings-btn:hover {
        background: #334155;
        color: #ffffff;
      }

      .qt-page-menu-settings-btn {
        color: #94a3b8;
      }
      .qt-page-menu-item.qt-selected {
        background: rgba(99, 102, 241, 0.22);
        color: #a5b4fc;
      }
      .qt-page-menu-divider {
        background: #334155;
      }
      .qt-hover-card-text,
      .qt-hover-word-title {
        color: #f8fafc;
      }
    }
  `;
  shadow.appendChild(style);

  // Floating trigger button
  const triggerBtn = document.createElement("button");
  triggerBtn.className = "qt-trigger";
  triggerBtn.title = t.triggerTitle;
  triggerBtn.setAttribute("draggable", "false");
  triggerBtn.addEventListener("dragstart", (e) => e.preventDefault());
  triggerBtn.innerHTML = `
    <span class="qt-trigger-avatar">${ICONS.kawaiiLemonSvg}</span>
    <span class="qt-trigger-badge" aria-hidden="true">${ICONS.translateBadge}</span>
  `;
  shadow.appendChild(triggerBtn);

  const lemonFaceEl = triggerBtn.querySelector(".qt-face");
  const lemonEyesEl = triggerBtn.querySelector(".qt-eyes");
  const lemonSparklesEl = triggerBtn.querySelector(".qt-eye-sparkles");

  // Translation result card
  const card = document.createElement("div");
  card.className = "qt-card";
  card.innerHTML = `
    <div class="qt-shutter-flash" aria-hidden="true"></div>
    <div class="qt-header">
      <div class="qt-brand">
        <span class="qt-brand-avatar">${ICONS.lemonImg}<span class="qt-mood-pill" aria-hidden="true"></span></span>
        <span class="qt-brand-text">${t.brandName}</span>
      </div>
      <div class="qt-lang-bar">
        <span class="qt-detected" title="${t.auto}">${t.auto}</span>
        <span class="qt-select-wrap qt-source-select-wrap">
          <select class="qt-source-select" aria-label="Source Language">
            <option value="auto">${t.auto}</option>
            ${LANGUAGES.map((l) => `<option value="${l.code}">${l.label}</option>`).join("")}
          </select>
          <span class="qt-source-chevron" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
          </span>
        </span>
        <span class="qt-lang-arrow" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="13 6 19 12 13 18"/></svg>
        </span>
        <span class="qt-select-wrap">
          <select class="qt-select" aria-label="Target Language">
            ${LANGUAGES.map((l) => `<option value="${l.code}">${l.label}</option>`).join("")}
          </select>
          <span class="qt-select-chevron" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
          </span>
        </span>
      </div>
      <button class="qt-close" title="${t.closeTitle}" aria-label="${t.closeTitle}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div class="qt-source-wrap">
      <div class="qt-input-box">
        <textarea class="qt-source-input" rows="1" placeholder="${t.placeholder}"></textarea>
        <button class="qt-retranslate-btn" title="${t.retranslateTitle}" aria-label="${t.retranslateTitle}">${ICONS.translate}</button>
      </div>
    </div>
    <div class="qt-body"></div>
    <div class="qt-footer">
      <div class="qt-actions">
        <button class="qt-btn qt-speak-btn" title="${t.speakTitle}" aria-label="${t.speakTitle}">${ICONS.speak}</button>
        <button class="qt-btn qt-copy-btn" title="${t.copyTitle}" aria-label="${t.copyTitle}">${ICONS.copy}</button>
        <button class="qt-btn qt-fav-btn" title="${t.favAddTitle}" aria-label="${t.favAddTitle}">${ICONS.heartOutline}</button>
        <button class="qt-btn qt-ai-btn" title="${t.aiRefineTitle}" aria-label="${t.aiRefineTitle}">${ICONS.sparkle}</button>
        <button class="qt-btn qt-share-btn" title="${t.shareCardTitle}" aria-label="${t.shareCardTitle}">${ICONS.camera}</button>
      </div>
      <div class="qt-footer-right">
        <span class="qt-engine-tag"></span>
        <button class="qt-btn qt-settings-btn" title="${t.settingsTitle}" aria-label="${t.settingsTitle}">${ICONS.settings}</button>
      </div>
    </div>
  `;
  shadow.appendChild(card);

  // Toast notification for in-page input translation
  const toast = document.createElement("div");
  toast.className = "qt-toast";
  shadow.appendChild(toast);

  // In-page input translating status overlay (ring + pill anchored to active input)
  const inputLoadingRing = document.createElement("div");
  inputLoadingRing.className = "qt-input-loading-ring";
  shadow.appendChild(inputLoadingRing);

  const inputLoadingPill = document.createElement("div");
  inputLoadingPill.className = "qt-input-loading-pill";
  shadow.appendChild(inputLoadingPill);

  // Mini tooltip for reverse word-swap review
  const swapTip = document.createElement("div");
  swapTip.className = "qt-swap-tip";
  shadow.appendChild(swapTip);

  // Mode 3 & 4 hover translation tooltip card + word highlight overlay
  const hoverCard = document.createElement("div");
  hoverCard.className = "qt-hover-card";
  shadow.appendChild(hoverCard);

  const wordHighlightEl = document.createElement("div");
  wordHighlightEl.className = "qt-word-highlight";
  shadow.appendChild(wordHighlightEl);

  // Double-click mini word bubble
  const miniBubbleEl = document.createElement("div");
  miniBubbleEl.className = "qt-mini-bubble";
  shadow.appendChild(miniBubbleEl);

  // Draggable Full-Page Translate Floating Widget (top frame only)
  const pageFabWrap = document.createElement("div");
  pageFabWrap.className = "qt-page-fab-wrap";
  pageFabWrap.innerHTML = `
    <button class="qt-page-fab" type="button" title="${t.pageBtnTitle}" aria-label="${t.pageBtnTitle}">
      <span class="qt-trigger-avatar">${createKawaiiLemonSvg("qtPageFab")}</span>
      <span class="qt-page-fab-badge" aria-hidden="true">${ICONS.translateBadge}</span>
    </button>
    <button class="qt-page-mode-btn" type="button" title="${t.pageModeTitle}" aria-label="${t.pageModeTitle}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
    </button>
    <div class="qt-page-menu" role="menu">
      <div class="qt-page-menu-header">
        <div class="qt-page-menu-title">${t.pageModeTitle}</div>
        <button class="qt-page-menu-settings-btn" type="button" title="${t.settingsTitle}" aria-label="${t.settingsTitle}">${ICONS.settings}</button>
      </div>
      <button class="qt-page-menu-item" data-mode="replace" role="menuitem"><span class="qt-mode-label">${t.modeReplace}</span><span class="qt-mode-check"></span></button>
      <button class="qt-page-menu-item" data-mode="bilingual" role="menuitem"><span class="qt-mode-label">${t.modeBilingual}</span><span class="qt-mode-check"></span></button>
      <button class="qt-page-menu-item" data-mode="hover-icon" role="menuitem"><span class="qt-mode-label">${t.modeHoverIcon}</span><span class="qt-mode-check"></span></button>
      <button class="qt-page-menu-item" data-mode="hover-word" role="menuitem"><span class="qt-mode-label">${t.modeHoverWord}</span><span class="qt-mode-check"></span></button>
      <div class="qt-page-menu-divider qt-restore-divider" style="display:none"></div>
      <button class="qt-page-menu-item qt-page-menu-restore" data-action="restore" style="display:none" role="menuitem">${t.pageRestore}</button>
    </div>
  `;
  if (window.self === window.top) {
    shadow.appendChild(pageFabWrap);
  }

  const pageFabBtn = pageFabWrap.querySelector(".qt-page-fab");
  const pageModeBtn = pageFabWrap.querySelector(".qt-page-mode-btn");
  const pageMenu = pageFabWrap.querySelector(".qt-page-menu");
  const pageMenuTitle = pageFabWrap.querySelector(".qt-page-menu-title");
  const pageMenuSettingsBtn = pageFabWrap.querySelector(".qt-page-menu-settings-btn");
  const pageMenuItems = pageFabWrap.querySelectorAll(".qt-page-menu-item[data-mode]");
  const pageRestoreDivider = pageFabWrap.querySelector(".qt-restore-divider");
  const pageRestoreBtn = pageFabWrap.querySelector(".qt-page-menu-restore");

  const shutterFlashEl = card.querySelector(".qt-shutter-flash");
  const brandAvatarEl = card.querySelector(".qt-brand-avatar");
  const brandAvatarImgEl = card.querySelector(".qt-brand-avatar .qt-lemon-img");
  const brandMoodPillEl = card.querySelector(".qt-mood-pill");
  const pageFabLemonSvg = pageFabBtn.querySelector(".qt-lemon-svg");
  const pageFabFaceEl = pageFabBtn.querySelector(".qt-face");
  const pageFabEyesEl = pageFabBtn.querySelector(".qt-eyes");
  const pageFabSparklesEl = pageFabBtn.querySelector(".qt-eye-sparkles");
  const triggerLemonSvg = triggerBtn.querySelector(".qt-lemon-svg");
  const brandTextEl = card.querySelector(".qt-brand-text");
  const langBarEl = card.querySelector(".qt-lang-bar");
  const detectedEl = card.querySelector(".qt-detected");
  const sourceSelect = card.querySelector(".qt-source-select");
  const sourceAutoOption = sourceSelect.querySelector('option[value="auto"]');
  const targetSelect = card.querySelector(".qt-select");
  const closeBtn = card.querySelector(".qt-close");
  const sourceInput = card.querySelector(".qt-source-input");
  const retranslateBtn = card.querySelector(".qt-retranslate-btn");
  const bodyEl = card.querySelector(".qt-body");
  const speakBtn = card.querySelector(".qt-speak-btn");
  const copyBtn = card.querySelector(".qt-copy-btn");
  const favBtn = card.querySelector(".qt-fav-btn");
  const aiRefineBtn = card.querySelector(".qt-ai-btn");
  const shareBtn = card.querySelector(".qt-share-btn");
  const settingsBtn = card.querySelector(".qt-settings-btn");
  const engineTag = card.querySelector(".qt-engine-tag");

  // ==================== State ====================
  let currentSelectionText = "";
  let currentSelectionRect = null;
  let currentTranslatedText = "";
  let currentPhonetic = "";
  let currentExplanation = null;
  let currentExplanationSummary = "";
  let currentSubtext = null;
  let currentSlang = [];
  let currentSourceLang = "auto";
  let currentTargetLang = settings.selectionTargetLang;
  let isCurrentFavorited = false;
  let lastSpeakAt = 0;
  let lastSpeakSlow = false;
  let lastDblClickAt = 0;
  let activeAccessory = "none";
  let toastTimer = null;

  const ACC_EMOJI_MAP = {
    bow: "🎀",
    headphones: "🎧",
    sunglasses: "🕶️",
    crown: "👑"
  };

  function applyAccessoryToSvgs(acc) {
    activeAccessory = acc || "none";
    const classes = ["qt-equip-bow", "qt-equip-headphones", "qt-equip-sunglasses", "qt-equip-crown"];
    for (const svgEl of [triggerLemonSvg, pageFabLemonSvg]) {
      if (!svgEl) continue;
      svgEl.classList.remove(...classes);
      if (activeAccessory && activeAccessory !== "none") {
        svgEl.classList.add(`qt-equip-${activeAccessory}`);
      }
    }
  }

  function setCardMascotMood(mood) {
    if (!brandAvatarEl || !brandAvatarImgEl || !brandMoodPillEl) return;
    brandAvatarEl.classList.remove("qt-has-mood", "qt-anim-shake", "qt-anim-bounce");
    void brandAvatarEl.offsetWidth;

    if (mood === "shocked") {
      brandAvatarImgEl.src = LEMON_MOOD_URLS.shocked;
      brandMoodPillEl.textContent = "";
      brandAvatarEl.classList.add("qt-anim-shake");
    } else if (mood === "detective") {
      brandAvatarImgEl.src = LEMON_MOOD_URLS.detective;
      brandMoodPillEl.textContent = "";
      brandAvatarEl.classList.add("qt-anim-bounce");
    } else if (mood === "love") {
      brandAvatarImgEl.src = LEMON_MOOD_URLS.love;
      brandMoodPillEl.textContent = "";
      brandAvatarEl.classList.add("qt-anim-bounce");
    } else {
      brandAvatarImgEl.src = activeAccessory === "sunglasses" ? LEMON_MOOD_URLS.detective : LEMON_MOOD_URLS.default;
      const accIcon = activeAccessory === "sunglasses" ? "" : (ACC_EMOJI_MAP[activeAccessory] || "");
      if (accIcon) {
        brandMoodPillEl.textContent = accIcon;
        brandAvatarEl.classList.add("qt-has-mood");
      } else {
        brandMoodPillEl.textContent = "";
      }
    }
  }

  function loadActiveAccessory() {
    try {
      chrome.runtime.sendMessage({ type: "GET_STATS" }, (resp) => {
        if (!chrome.runtime.lastError && resp?.ok && resp.data) {
          applyAccessoryToSvgs(resp.data.activeAccessory || "none");
        }
      });
    } catch {
      // ignore
    }
  }
  loadActiveAccessory();

  if (chrome.storage?.onChanged) {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === "local" && changes.lemonStats?.newValue) {
        applyAccessoryToSvgs(changes.lemonStats.newValue.activeAccessory || "none");
      }
    });
  }
  const lastOriginalMap = new WeakMap(); // element -> previous text for undo

  // ==================== Helpers ====================
  function sendTranslateRequest(payload) {
    return new Promise((resolve, reject) => {
      try {
        chrome.runtime.sendMessage({ type: "TRANSLATE", payload }, (resp) => {
          if (chrome.runtime.lastError) {
            reject(new Error(t.disconnected));
            return;
          }
          if (!resp) {
            reject(new Error(t.noResponse));
            return;
          }
          if (resp.ok) {
            resolve(resp.data);
          } else {
            reject(new Error(resp.error || t.failed));
          }
        });
      } catch (err) {
        reject(err);
      }
    });
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function clampPosition(left, top, width, height) {
    const margin = 12;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let x = left;
    let y = top;
    if (x + width > vw - margin) x = vw - width - margin;
    if (x < margin) x = margin;
    if (y + height > vh - margin) y = vh - height - margin;
    if (y < margin) y = margin;
    return { x, y };
  }

  let triggerInTimer = null;
  let triggerHideTimer = null;
  let isTriggerVisible = false;

  function hideTrigger(immediate = false) {
    if (triggerInTimer) {
      clearTimeout(triggerInTimer);
      triggerInTimer = null;
    }
    if (triggerHideTimer) {
      clearTimeout(triggerHideTimer);
      triggerHideTimer = null;
    }
    if (!isTriggerVisible && triggerBtn.style.display === "none") return;
    isTriggerVisible = false;

    if (immediate) {
      triggerBtn.classList.remove("qt-jelly-in", "qt-jelly-out");
      triggerBtn.style.display = "none";
      return;
    }

    triggerBtn.classList.remove("qt-jelly-in");
    void triggerBtn.offsetWidth;
    triggerBtn.classList.add("qt-jelly-out");
    triggerHideTimer = setTimeout(() => {
      if (!isTriggerVisible) {
        triggerBtn.style.display = "none";
        triggerBtn.classList.remove("qt-jelly-out");
      }
      triggerHideTimer = null;
    }, 280);
  }

  function hideCard() {
    card.style.display = "none";
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }

  function hideAllSelectionUI() {
    hideTrigger();
    hideCard();
    miniBubbleEl.style.display = "none";
  }

  function showToast(message, { duration = 3500, undoTarget = null, softenAction = null, extraButtons = null } = {}) {
    if (toastTimer) clearTimeout(toastTimer);
    toast.innerHTML = "";

    const msgSpan = document.createElement("span");
    msgSpan.className = "qt-toast-msg";
    msgSpan.textContent = message;
    toast.appendChild(msgSpan);

    const hasActions = (Array.isArray(extraButtons) && extraButtons.length > 0) || Boolean(softenAction) || Boolean(undoTarget);
    const actionsWrap = hasActions ? document.createElement("div") : null;
    if (actionsWrap) {
      actionsWrap.className = "qt-toast-actions";
      toast.appendChild(actionsWrap);
    }

    if (Array.isArray(extraButtons)) {
      for (const b of extraButtons) {
        const btn = document.createElement("button");
        btn.className = "qt-toast-undo";
        btn.textContent = b.label;
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          b.onClick();
        });
        actionsWrap.appendChild(btn);
      }
    }

    if (softenAction) {
      const softenBtn = document.createElement("button");
      softenBtn.className = "qt-toast-undo";
      softenBtn.textContent = t.softenBtn;
      softenBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        softenAction();
      });
      actionsWrap.appendChild(softenBtn);
    }

    if (undoTarget) {
      const undoBtn = document.createElement("button");
      undoBtn.className = "qt-toast-undo";
      undoBtn.textContent = t.undoBtn;
      undoBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        revertInputTranslation(undoTarget);
      });
      actionsWrap.appendChild(undoBtn);
    }

    ensureHostOnTop(true);
    toast.style.display = "flex";
    if (duration > 0) {
      toastTimer = setTimeout(() => {
        toast.style.display = "none";
      }, duration);
    }
  }

  // ==================== Feature 1: 劃詞翻譯 ====================
  function updateLemonMascotEyes(containerEl, faceEl, eyesEl, sparklesEl, clientX, clientY) {
    if (!containerEl || !faceEl) return;
    const rect = containerEl.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);

    if (dist < 1) {
      faceEl.style.transform = "translate(0px, 0px)";
      if (eyesEl) eyesEl.style.transform = "translate(0px, 0px)";
      if (sparklesEl) sparklesEl.style.transform = "translate(0px, 0px)";
      return;
    }

    const strength = Math.min(1, dist / 95);
    const angle = Math.atan2(dy, dx);
    // Whole face (cheeks + mouth + eyes) turns naturally toward cursor
    const faceX = Math.cos(angle) * 2.2 * strength;
    const faceY = Math.sin(angle) * 1.6 * strength;
    faceEl.style.transform = `translate(${faceX.toFixed(2)}px, ${faceY.toFixed(2)}px)`;

    // Subtle extra parallax on eyes & sparkles for lively depth
    if (eyesEl) {
      const eyeX = Math.cos(angle) * 0.7 * strength;
      const eyeY = Math.sin(angle) * 0.5 * strength;
      eyesEl.style.transform = `translate(${eyeX.toFixed(2)}px, ${eyeY.toFixed(2)}px)`;
    }
    if (sparklesEl) {
      const spX = Math.cos(angle) * 0.45 * strength;
      const spY = Math.sin(angle) * 0.35 * strength;
      sparklesEl.style.transform = `translate(${spX.toFixed(2)}px, ${spY.toFixed(2)}px)`;
    }
  }

  function updateLemonEyes(clientX, clientY) {
    if (isTriggerVisible) {
      updateLemonMascotEyes(triggerBtn, lemonFaceEl, lemonEyesEl, lemonSparklesEl, clientX, clientY);
    }
    if (window.self === window.top && pageFabWrap.style.display !== "none") {
      updateLemonMascotEyes(pageFabBtn, pageFabFaceEl, pageFabEyesEl, pageFabSparklesEl, clientX, clientY);
    }
  }

  document.addEventListener("mousemove", (e) => {
    if (isTriggerVisible || (window.self === window.top && pageFabWrap.style.display !== "none")) {
      updateLemonEyes(e.clientX, e.clientY);
    }
  }, { passive: true, signal: listenerSignal });

  function showTriggerAt(x, y, mouseX, mouseY, sourceEvent = null) {
    ensureHostOnTop(true, sourceEvent);
    if (triggerInTimer) {
      clearTimeout(triggerInTimer);
      triggerInTimer = null;
    }
    if (triggerHideTimer) {
      clearTimeout(triggerHideTimer);
      triggerHideTimer = null;
    }
    isTriggerVisible = true;
    const pos = clampPosition(x, y, 42, 42);
    triggerBtn.style.left = `${pos.x}px`;
    triggerBtn.style.top = `${pos.y}px`;
    triggerBtn.classList.remove("qt-jelly-in", "qt-jelly-out");
    triggerBtn.style.display = "flex";
    void triggerBtn.offsetWidth; // trigger reflow so jelly animation replays cleanly
    triggerBtn.classList.add("qt-jelly-in");
    triggerInTimer = setTimeout(() => {
      triggerBtn.classList.remove("qt-jelly-in");
      triggerInTimer = null;
    }, 640);
    if (typeof mouseX === "number" && typeof mouseY === "number") {
      updateLemonEyes(mouseX, mouseY);
    }
  }

  function autoResizeSourceInput() {
    sourceInput.style.height = "auto";
    sourceInput.style.height = `${Math.min(Math.max(sourceInput.scrollHeight, 26), 88)}px`;
  }

  function setFavButtonState(favorited, animate = false) {
    isCurrentFavorited = Boolean(favorited);
    favBtn.classList.toggle("qt-favorited", isCurrentFavorited);
    favBtn.innerHTML = isCurrentFavorited ? ICONS.heartFilled : ICONS.heartOutline;
    favBtn.title = isCurrentFavorited ? t.favRemoveTitle : t.favAddTitle;
    favBtn.setAttribute("aria-label", favBtn.title);
    if (animate) {
      favBtn.classList.remove("qt-fav-pop");
      void favBtn.offsetWidth;
      favBtn.classList.add("qt-fav-pop");
    }
  }

  function syncFavoriteState(source, targetLang) {
    try {
      chrome.runtime.sendMessage({ type: "GET_FAVORITES" }, (resp) => {
        if (chrome.runtime.lastError || !resp?.ok || !Array.isArray(resp.data)) return;
        const key = `${(source || "").trim().toLowerCase()}__${targetLang || ""}`;
        const exists = resp.data.some((f) => `${(f.source || "").trim().toLowerCase()}__${f.targetLang || ""}` === key);
        setFavButtonState(exists, false);
      });
    } catch {
      // ignore
    }
  }

  function buildExplanationSummary(explain) {
    if (!explain) return "";
    const parts = [];
    if (explain.note) parts.push(explain.note);
    if (Array.isArray(explain.keywords) && explain.keywords.length > 0) {
      parts.push(explain.keywords.map((k) => `${k.word}: ${k.meaning}`).join("；"));
    }
    return parts.join(" | ").slice(0, 260);
  }

  let activeTranslateReqId = 0;

  async function openCardAndTranslate(text, rect, explicitTargetLang = null, keepPosition = false, explicitSourceLang = null, forceAi = false, bypassCache = false) {
    hideTrigger(true);
    const cleaned = (text || "").trim();
    if (!cleaned) {
      bodyEl.innerHTML = `<div class="qt-error">${escapeHtml(t.emptyInput)}</div>`;
      return;
    }

    const reqId = ++activeTranslateReqId;
    currentSelectionText = cleaned;
    currentSelectionRect = rect;
    currentTranslatedText = "";
    currentPhonetic = "";
    currentExplanation = null;
    currentExplanationSummary = "";
    setFavButtonState(false, false);
    aiRefineBtn.style.display = "none";

    if (sourceInput.value !== cleaned) {
      sourceInput.value = cleaned;
    }

    const sourceLang = explicitSourceLang || (keepPosition ? sourceSelect.value : "auto");
    const targetLang = explicitTargetLang || settings.selectionTargetLang || SYSTEM_TARGET_LANG;
    sourceSelect.value = sourceLang;
    if (sourceAutoOption) {
      sourceAutoOption.textContent = t.auto;
    }
    if (sourceLang === "auto") {
      langBarEl.classList.remove("qt-has-source-select");
      detectedEl.textContent = t.detecting;
    } else {
      langBarEl.classList.add("qt-has-source-select");
    }
    targetSelect.value = targetLang;
    engineTag.textContent = "";
    engineTag.className = "qt-engine-tag";
    copyBtn.classList.remove("qt-success");
    copyBtn.innerHTML = ICONS.copy;
    copyBtn.title = t.copyTitle;
    retranslateBtn.disabled = true;

    bodyEl.innerHTML = `
      <div class="qt-loading-skeleton">
        <div class="qt-loading-head">
          <div class="qt-spinner"></div>
          <span>${escapeHtml(t.translating)}</span>
        </div>
        <div class="qt-skel-lines" aria-hidden="true">
          <div class="qt-skel-line qt-skel-lg"></div>
          <div class="qt-skel-line qt-skel-md"></div>
          <div class="qt-skel-line qt-skel-sm"></div>
        </div>
      </div>
    `;

    let pos;
    if (keepPosition && card.style.display === "flex") {
      pos = {
        x: parseFloat(card.style.left) || 12,
        y: parseFloat(card.style.top) || 12
      };
      autoResizeSourceInput();
    } else {
      ensureHostOnTop(true);
      const baseLeft = rect ? rect.left : window.innerWidth / 2 - 180;
      const baseTop = rect ? rect.bottom + 10 : 80;
      card.style.display = "flex";
      autoResizeSourceInput();
      const initialRect = card.getBoundingClientRect();
      pos = clampPosition(baseLeft, baseTop, initialRect.width || 360, initialRect.height || 220);
      card.style.left = `${pos.x}px`;
      card.style.top = `${pos.y}px`;
    }

    try {
      const pageContext = `${window.location.hostname || ""} ${(document.title || "").slice(0, 60)}`.trim();
      const res = await sendTranslateRequest({
        text: cleaned,
        sourceLang,
        targetLang,
        smartSwap: !explicitTargetLang && sourceLang === "auto",
        includeExplanation: settings.enabledExplanation !== false,
        pageContext,
        forceAi,
        bypassCache
      });

      if (reqId !== activeTranslateReqId) return;

      currentTranslatedText = res.translatedText;
      currentPhonetic = res.phonetic || "";
      currentSourceLang = res.detectedLang || sourceLang;
      currentTargetLang = res.targetLang;
      currentExplanation = res.explanation || null;
      currentExplanationSummary = buildExplanationSummary(res.explanation);
      currentSubtext = res.subtext || null;
      currentSlang = Array.isArray(res.slang) ? res.slang : [];
      targetSelect.value = res.targetLang;
      syncFavoriteState(cleaned, res.targetLang);
      aiRefineBtn.style.display = (res.aiAvailable && res.engine !== "openai") ? "inline-flex" : "none";

      // Update mascot expression based on translation mood
      if (res.subtext) {
        setCardMascotMood("detective");
      } else if (/\b(wtf|wth|omg|rekt|lmao)\b/i.test(cleaned) || /!{2,}/.test(cleaned)) {
        setCardMascotMood("shocked");
      } else {
        setCardMascotMood("default");
      }

      if (sourceLang === "auto") {
        const detectionSucceeded = Boolean(res.detectedLang && res.detectedLang !== "auto");
        if (detectionSucceeded) {
          langBarEl.classList.remove("qt-has-source-select");
          detectedEl.textContent = t.auto;
        } else {
          langBarEl.classList.add("qt-has-source-select");
        }
      } else {
        langBarEl.classList.add("qt-has-source-select");
      }
      const baseEngineLabel = t.engines[res.engine] || res.engine || "";
      engineTag.textContent = res.fromCache
        ? `${baseEngineLabel ? `${baseEngineLabel} · ` : ""}⚡ ${t.cachedTag}`
        : baseEngineLabel;
      engineTag.className = res.engine === "openai"
        ? "qt-engine-tag qt-engine-ai"
        : "qt-engine-tag qt-engine-free";

      let html = `<div class="qt-result">${escapeHtml(res.translatedText)}</div>`;

      if (res.phonetic) {
        html += `<div class="qt-phonetic">/${escapeHtml(res.phonetic)}/</div>`;
      }

      if (res.subtext && settings.enabledSubtextRadar !== false) {
        html += `<div class="qt-subtext">` +
          `<div class="qt-subtext-head"><span class="qt-subtext-title">🍋 ${escapeHtml(t.subtextTitle)}</span><span class="qt-subtext-tag">${escapeHtml(res.subtext.tag)}</span></div>` +
          `<div class="qt-subtext-body">${escapeHtml(res.subtext.meaning)}</div>` +
          `</div>`;
      }

      if (Array.isArray(res.slang) && res.slang.length > 0 && settings.enabledSlangDecoder !== false) {
        html += `<div class="qt-slang">` +
          `<div class="qt-slang-title">🔍 ${escapeHtml(t.slangTitle)}</div>` +
          res.slang.map((s) =>
            `<div class="qt-slang-item">` +
            `<div class="qt-slang-head"><span class="qt-slang-term">${escapeHtml(s.term)}</span><span class="qt-slang-expand">${escapeHtml(s.expand)}</span></div>` +
            `<div class="qt-slang-meaning">${escapeHtml(s.meaning)}</div>` +
            `</div>`
          ).join("") +
          `</div>`;
      }

      if (res.explanation && settings.enabledExplanation !== false) {
        const exp = res.explanation;
        const hasKeywords = Array.isArray(exp.keywords) && exp.keywords.length > 0;
        const hasAlts = Array.isArray(exp.alternatives) && exp.alternatives.length > 0;
        const hasContent = exp.note || hasKeywords || hasAlts || exp.example;
        if (hasContent) {
          html += `<div class="qt-explain">`;
          if (exp.note) {
            html += `<div class="qt-explain-section"><div class="qt-explain-title">${escapeHtml(t.explainTitle)}</div><div class="qt-explain-note">${escapeHtml(exp.note)}</div></div>`;
          }
          if (hasKeywords) {
            html += `<div class="qt-explain-section"><div class="qt-explain-title">${escapeHtml(t.vocabLabel)}</div><div class="qt-explain-kw">` +
              exp.keywords.map((k) =>
                `<div class="qt-kw-item"><span class="qt-kw-word">${escapeHtml(k.word)}</span><span class="qt-kw-meaning">${escapeHtml(k.meaning)}</span></div>`
              ).join("") +
              `</div></div>`;
          }
          if (hasAlts) {
            html += `<div class="qt-explain-section"><div class="qt-explain-title">${escapeHtml(t.altLabel)}</div><div class="qt-alt-list">` +
              exp.alternatives.map((a) => `<div class="qt-alt-item">${escapeHtml(a)}</div>`).join("") +
              `</div></div>`;
          }
          if (exp.example) {
            html += `<div class="qt-explain-section"><div class="qt-explain-title">${escapeHtml(t.exampleLabel)}</div><div class="qt-explain-example">${escapeHtml(exp.example)}</div></div>`;
          }
          html += `</div>`;
        }
      } else if (Array.isArray(res.dict) && res.dict.length > 0) {
        html += `<div class="qt-dict">` +
          res.dict.map((d) =>
            `<div><span class="qt-dict-pos">${escapeHtml(d.pos)}</span>${escapeHtml(d.terms.join("、"))}</div>`
          ).join("") +
          `</div>`;
      }

      bodyEl.innerHTML = html;
      bodyEl.scrollTop = 0;

      // Re-clamp after content height is known
      const cardRect = card.getBoundingClientRect();
      const adjusted = clampPosition(pos.x, pos.y, cardRect.width, cardRect.height);
      card.style.left = `${adjusted.x}px`;
      card.style.top = `${adjusted.y}px`;
    } catch (err) {
      if (reqId !== activeTranslateReqId) return;
      langBarEl.classList.add("qt-has-source-select");
      if (sourceAutoOption) sourceAutoOption.textContent = t.auto;
      bodyEl.innerHTML = `<div class="qt-error">${escapeHtml(err.message || t.failed)}</div>`;
    } finally {
      if (reqId === activeTranslateReqId) {
        retranslateBtn.disabled = false;
      }
    }
  }

  triggerBtn.addEventListener("mousedown", (e) => {
    e.preventDefault();
    e.stopPropagation();
  });

  triggerBtn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (currentSelectionText) {
      openCardAndTranslate(currentSelectionText, currentSelectionRect);
    }
  });

  closeBtn.addEventListener("click", () => hideCard());

  detectedEl.addEventListener("click", () => {
    langBarEl.classList.add("qt-has-source-select");
    sourceSelect.focus();
  });

  sourceSelect.addEventListener("change", () => {
    const edited = sourceInput.value.trim() || currentSelectionText;
    if (edited) {
      openCardAndTranslate(edited, currentSelectionRect, targetSelect.value, true, sourceSelect.value);
    }
  });

  targetSelect.addEventListener("change", () => {
    const edited = sourceInput.value.trim() || currentSelectionText;
    if (edited) {
      openCardAndTranslate(edited, currentSelectionRect, targetSelect.value, true, sourceSelect.value);
    }
  });

  function triggerRetranslateFromInput() {
    const edited = sourceInput.value.trim();
    if (!edited) return;
    openCardAndTranslate(edited, currentSelectionRect, targetSelect.value, true, sourceSelect.value, false, true);
  }

  retranslateBtn.addEventListener("click", (e) => {
    e.preventDefault();
    triggerRetranslateFromInput();
  });

  sourceInput.addEventListener("input", autoResizeSourceInput);

  sourceInput.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      hideCard();
      return;
    }
    // Prevent host page hotkeys from hijacking typing inside our card
    e.stopPropagation();
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      triggerRetranslateFromInput();
    }
  });

  sourceInput.addEventListener("keyup", (e) => e.stopPropagation());
  sourceInput.addEventListener("keypress", (e) => e.stopPropagation());

  copyBtn.addEventListener("click", async () => {
    if (!currentTranslatedText) return;
    try {
      await navigator.clipboard.writeText(currentTranslatedText);
      copyBtn.classList.add("qt-success");
      copyBtn.innerHTML = ICONS.check;
      copyBtn.title = t.copiedTitle;
      setTimeout(() => {
        copyBtn.classList.remove("qt-success");
        copyBtn.innerHTML = ICONS.copy;
        copyBtn.title = t.copyTitle;
      }, 1500);
    } catch {
      showToast(t.copyFailed);
    }
  });

  favBtn.addEventListener("click", () => {
    if (!currentSelectionText || !currentTranslatedText) return;
    try {
      chrome.runtime.sendMessage({
        type: "TOGGLE_FAVORITE",
        payload: {
          source: currentSelectionText,
          translation: currentTranslatedText,
          phonetic: currentPhonetic,
          explanation: currentExplanation,
          explanationSummary: currentExplanationSummary,
          sourceLang: currentSourceLang,
          targetLang: currentTargetLang
        }
      }, (resp) => {
        if (chrome.runtime.lastError || !resp?.ok) return;
        setFavButtonState(resp.data?.favorited, true);
        if (resp.data?.favorited) {
          setCardMascotMood("love");
          chrome.runtime.sendMessage({ type: "ADD_DROPS", payload: { amount: 2 } }, () => {});
        } else {
          setCardMascotMood("default");
        }
      });
    } catch {
      // ignore
    }
  });

  aiRefineBtn.addEventListener("click", () => {
    const edited = sourceInput.value.trim() || currentSelectionText;
    if (!edited) return;
    openCardAndTranslate(edited, currentSelectionRect, targetSelect.value, true, sourceSelect.value, true);
  });

  // Feature 7: Canvas Share Card Generator (0 Token)
  function wrapCanvasText(ctx, text, maxWidth) {
    const lines = [];
    for (const para of String(text || "").split(/\r?\n/)) {
      // Tokenize keeping English words + trailing punctuation together so words never break mid-word
      const tokens = para.match(/[a-zA-Z0-9'’-]+[.,!?;:]*\s*|[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af][，。！？、；：]*|\s+|./g) || [];
      let line = "";
      for (const tok of tokens) {
        const test = line + tok;
        if (ctx.measureText(test).width > maxWidth && line.trim()) {
          lines.push(line.trimEnd());
          line = tok.trimStart();
        } else {
          line = test;
        }
      }
      if (line.trim()) lines.push(line.trimEnd());
    }
    return lines;
  }

  function loadImageForCanvas(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  async function generateShareCardImage() {
    if (!currentSelectionText || !currentTranslatedText) return;
    const W = 760;
    const cardMargin = 28;
    const cardX = cardMargin;
    const cardY = cardMargin;
    const cardW = W - cardMargin * 2;
    const padX = cardX + 34;
    const innerW = cardW - 68;
    const scale = 2;
    const fontFamily = "'PingFang SC', 'Microsoft JhengHei', 'Segoe UI', -apple-system, sans-serif";

    // Load actual brand logo (matches current mood expression!)
    const logoSrc = brandAvatarImgEl?.src || LEMON_ICON_URL;
    const logoImg = await loadImageForCanvas(logoSrc);

    const tempCanvas = document.createElement("canvas");
    const tCtx = tempCanvas.getContext("2d");

    tCtx.font = `500 20px ${fontFamily}`;
    const srcLines = wrapCanvasText(tCtx, currentSelectionText.slice(0, 240), innerW - 44).slice(0, 5);

    tCtx.font = `700 27px ${fontFamily}`;
    const tgtLines = wrapCanvasText(tCtx, currentTranslatedText.slice(0, 280), innerW - 4).slice(0, 6);

    // Extra insight callout: Subtext > Slang > Study Note
    let insightKind = "";
    let insightTitle = "";
    let insightBody = "";
    if (currentSubtext) {
      insightKind = "subtext";
      insightTitle = `${t.subtextTitle} · ${currentSubtext.tag}`;
      insightBody = currentSubtext.meaning || "";
    } else if (currentSlang.length > 0) {
      insightKind = "slang";
      insightTitle = t.slangTitle;
      insightBody = currentSlang.map((s) => `${s.term} (${s.expand})：${s.meaning}`).join("  ");
    } else if (currentExplanation && currentExplanation.note) {
      insightKind = "explain";
      insightTitle = t.explainTitle;
      insightBody = currentExplanation.note;
    }

    tCtx.font = `500 17.5px ${fontFamily}`;
    const insightLines = insightBody ? wrapCanvasText(tCtx, insightBody, innerW - 42).slice(0, 3) : [];

    const hasPhonetic = Boolean(currentPhonetic && currentPhonetic.trim());
    const headerH = 82;
    const srcBoxH = srcLines.length * 30 + (hasPhonetic ? 58 : 34);
    const tgtBlockH = 26 + tgtLines.length * 40;
    const insightBoxH = insightLines.length > 0 ? 44 + insightLines.length * 26 + 14 : 0;
    const footerH = 116;

    const cardH = headerH + srcBoxH + 26 + tgtBlockH + (insightBoxH ? 22 + insightBoxH : 0) + 28 + footerH;
    const H = cardH + cardMargin * 2;

    const canvas = document.createElement("canvas");
    canvas.width = W * scale;
    canvas.height = H * scale;
    const ctx = canvas.getContext("2d");
    ctx.scale(scale, scale);

    const drawRoundRect = (x, y, w, h, r) => {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
    };

    // 1. Rich Atmospheric Mesh Gradient Background
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#FEF9C3");
    bg.addColorStop(0.45, "#FFFDF5");
    bg.addColorStop(0.78, "#ECFDF5");
    bg.addColorStop(1, "#EEF2FF");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Decorative soft glowing radial bokeh orbs
    const drawOrb = (cx, cy, r, c0, c1) => {
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, c0);
      g.addColorStop(1, c1);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    };
    drawOrb(90, 70, 210, "rgba(250, 204, 21, 0.34)", "rgba(250, 204, 21, 0)");
    drawOrb(W - 60, 110, 200, "rgba(74, 222, 128, 0.22)", "rgba(74, 222, 128, 0)");
    drawOrb(W - 90, H - 60, 230, "rgba(99, 102, 241, 0.20)", "rgba(99, 102, 241, 0)");

    // Subtle decorative dot pattern in top-right & bottom-left corners
    ctx.fillStyle = "rgba(180, 83, 9, 0.08)";
    for (let dx = 0; dx < 5; dx++) {
      for (let dy = 0; dy < 4; dy++) {
        ctx.beginPath();
        ctx.arc(W - 18 - dx * 12, 16 + dy * 12, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Floating Main White Card with Soft Layered Shadow
    ctx.save();
    ctx.shadowColor = "rgba(15, 23, 42, 0.11)";
    ctx.shadowBlur = 32;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 12;
    drawRoundRect(cardX, cardY, cardW, cardH, 24);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.restore();

    // Clip card interior for top accent ribbon & cream footer band
    ctx.save();
    drawRoundRect(cardX, cardY, cardW, cardH, 24);
    ctx.clip();

    // Top 5px signature brand gradient ribbon (Lemon -> Leaf -> Indigo)
    const ribbon = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY);
    ribbon.addColorStop(0, "#FACC15");
    ribbon.addColorStop(0.5, "#4ADE80");
    ribbon.addColorStop(1, "#6366F1");
    ctx.fillStyle = ribbon;
    ctx.fillRect(cardX, cardY, cardW, 5);

    // Cream footer band background inside bottom of card
    const footerTop = cardY + cardH - footerH;
    const footerBg = ctx.createLinearGradient(cardX, footerTop, cardX + cardW, cardY + cardH);
    footerBg.addColorStop(0, "#FFFDF4");
    footerBg.addColorStop(1, "#FEFCE8");
    ctx.fillStyle = footerBg;
    ctx.fillRect(cardX, footerTop, cardW, footerH);

    // Subtle divider above footer band
    ctx.beginPath();
    ctx.moveTo(cardX, footerTop);
    ctx.lineTo(cardX + cardW, footerTop);
    ctx.strokeStyle = "#FEF08A";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();

    // Outer crisp card border
    drawRoundRect(cardX, cardY, cardW, cardH, 24);
    ctx.strokeStyle = "rgba(253, 224, 71, 0.75)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 3. Header Bar: Real Brand Avatar + Name + Right Language Pair Pill
    const headY = cardY + 26;
    if (logoImg) {
      ctx.save();
      ctx.shadowColor = "rgba(234, 179, 8, 0.25)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 3;
      drawRoundRect(padX, headY, 40, 40, 11);
      ctx.fillStyle = "#FEF9C3";
      ctx.fill();
      ctx.restore();

      ctx.save();
      drawRoundRect(padX, headY, 40, 40, 11);
      ctx.clip();
      ctx.drawImage(logoImg, padX, headY, 40, 40);
      ctx.restore();

      drawRoundRect(padX, headY, 40, 40, 11);
      ctx.strokeStyle = "#FDE047";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    const titleX = logoImg ? padX + 52 : padX;
    ctx.font = `800 20px ${fontFamily}`;
    ctx.fillStyle = "#0F172A";
    ctx.fillText(t.brandName, titleX, headY + 19);

    ctx.font = `600 11px ${fontFamily}`;
    ctx.fillStyle = "#94A3B8";
    ctx.fillText("LEMON TRANSLATE", titleX, headY + 35);

    // Right side: Language pair pill + Date
    const srcLangLabel = (detectedEl?.textContent || t.auto || "Auto").trim();
    const tgtLangLabel = LANG_LABEL_MAP[currentTargetLang] || currentTargetLang || "简体中文";
    const langPillText = `${srcLangLabel} → ${tgtLangLabel}`;
    ctx.font = `600 12.5px ${fontFamily}`;
    const pillTextW = ctx.measureText(langPillText).width;
    const pillW = pillTextW + 22;
    const pillH = 26;
    const pillX = cardX + cardW - 34 - pillW;
    const pillY = headY + 7;

    drawRoundRect(pillX, pillY, pillW, pillH, 13);
    ctx.fillStyle = "#F8FAFC";
    ctx.fill();
    ctx.strokeStyle = "#E2E8F0";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = "#475569";
    ctx.fillText(langPillText, pillX + 11, pillY + 17.5);

    // 4. Editorial Quote Source Block (with left lemon accent stripe & subtle quote mark)
    let y = cardY + headerH;
    drawRoundRect(padX, y, innerW, srcBoxH, 16);
    ctx.fillStyle = "#F8FAFC";
    ctx.fill();
    ctx.strokeStyle = "#EEF2F6";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Left vertical lemon accent bar
    drawRoundRect(padX + 12, y + 14, 4, srcBoxH - 28, 2);
    ctx.fillStyle = "#FACC15";
    ctx.fill();

    // Subtle decorative quote watermark in top-right of source box
    ctx.font = "700 56px Georgia, serif";
    ctx.fillStyle = "rgba(250, 204, 21, 0.22)";
    ctx.fillText("”", padX + innerW - 38, y + 50);

    ctx.font = `500 20px ${fontFamily}`;
    ctx.fillStyle = "#475569";
    srcLines.forEach((line, i) => {
      ctx.fillText(line, padX + 28, y + 34 + i * 30);
    });

    if (hasPhonetic) {
      const phText = `/${currentPhonetic.trim()}/`;
      ctx.font = `600 13.5px ${fontFamily}`;
      const phW = ctx.measureText(phText).width + 18;
      const phY = y + srcLines.length * 30 + 18;
      drawRoundRect(padX + 28, phY, phW, 24, 12);
      ctx.fillStyle = "#EEF2FF";
      ctx.fill();
      ctx.fillStyle = "#4F46E5";
      ctx.fillText(phText, padX + 37, phY + 16.5);
    }

    y += srcBoxH + 26;

    // 5. Hero Translation Block
    const transLabel = currentUiLocale === "en" ? "TRANSLATION" : currentUiLocale === "zh-TW" ? "譯文" : "译文";
    ctx.font = `700 11.5px ${fontFamily}`;
    ctx.fillStyle = "#6366F1";
    ctx.fillText(transLabel, padX + 2, y + 12);

    ctx.font = `700 27px ${fontFamily}`;
    ctx.fillStyle = "#0F172A";
    tgtLines.forEach((line, i) => {
      ctx.fillText(line, padX + 2, y + 44 + i * 40);
    });
    y += tgtBlockH;

    // 6. Optional Insight Callout Card (Subtext / Slang / Study Note)
    if (insightBoxH > 0) {
      y += 22;
      const themes = {
        subtext: { bg: "#FFF7ED", border: "#FED7AA", accent: "#F97316", title: "#C2410C", text: "#9A3412" },
        slang:   { bg: "#ECFDF5", border: "#A7F3D0", accent: "#10B981", title: "#047857", text: "#065F46" },
        explain: { bg: "#F5F3FF", border: "#DDD6FE", accent: "#6366F1", title: "#4338CA", text: "#3730A3" }
      };
      const th = themes[insightKind] || themes.explain;

      drawRoundRect(padX, y, innerW, insightBoxH, 14);
      ctx.fillStyle = th.bg;
      ctx.fill();
      ctx.strokeStyle = th.border;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      drawRoundRect(padX + 12, y + 13, 4, insightBoxH - 26, 2);
      ctx.fillStyle = th.accent;
      ctx.fill();

      ctx.font = `700 13px ${fontFamily}`;
      ctx.fillStyle = th.title;
      ctx.fillText(insightTitle, padX + 26, y + 27);

      ctx.font = `500 17.5px ${fontFamily}`;
      ctx.fillStyle = th.text;
      insightLines.forEach((line, i) => {
        ctx.fillText(line, padX + 26, y + 52 + i * 26);
      });
    }

    // 7. Branded Footer Band (Tagline + Multi-Color Pastel Feature Pills + Browser Badge)
    const extBadge = "Chrome · Edge";
    ctx.font = `600 11.5px ${fontFamily}`;
    const extW = ctx.measureText(extBadge).width + 18;
    const extX = cardX + cardW - 34 - extW;

    ctx.font = `700 14px ${fontFamily}`;
    ctx.fillStyle = "#1E293B";
    ctx.fillText(`${t.brandName} · ${t.shareTagline}`, padX, footerTop + 32, extX - padX - 14);

    // Browser compatibility pill on the right of footer
    ctx.font = `600 11.5px ${fontFamily}`;
    drawRoundRect(extX, footerTop + 15, extW, 24, 12);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = "#B45309";
    ctx.fillText(extBadge, extX + 9, footerTop + 31);

    // Colorful harmonious pastel feature pills
    const pillPalette = [
      { bg: "#FEF9C3", border: "#FDE047", text: "#A16207" },
      { bg: "#ECFDF5", border: "#A7F3D0", text: "#047857" },
      { bg: "#EEF2FF", border: "#C7D2FE", text: "#4338CA" },
      { bg: "#FFF1F2", border: "#FECDD3", text: "#BE123C" },
      { bg: "#F0F9FF", border: "#BAE6FD", text: "#0369A1" }
    ];
    const badges = Array.isArray(t.shareBadges) ? t.shareBadges : [];
    ctx.font = `600 12px ${fontFamily}`;
    let bx = padX;
    const by = footerTop + 56;
    const bh = 26;
    badges.forEach((label, idx) => {
      const tw = ctx.measureText(label).width;
      const bw = tw + 18;
      if (bx + bw > cardX + cardW - 34) return;
      const pal = pillPalette[idx % pillPalette.length];
      drawRoundRect(bx, by, bw, bh, 13);
      ctx.fillStyle = pal.bg;
      ctx.fill();
      ctx.strokeStyle = pal.border;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = pal.text;
      ctx.fillText(label, bx + 9, by + 17);
      bx += bw + 8;
    });

    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const markShareDone = (toastMsg) => {
        shareBtn.classList.add("qt-success");
        shareBtn.innerHTML = ICONS.check;
        showToast(toastMsg, { duration: 2400 });
        setTimeout(() => {
          shareBtn.classList.remove("qt-success");
          shareBtn.innerHTML = ICONS.camera;
        }, 1600);
      };

      try {
        if (navigator.clipboard && window.ClipboardItem) {
          await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
          markShareDone(t.shareCopiedToast);
          return;
        }
      } catch {
        // Fallback to download
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `lemon-translate-${Date.now()}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      markShareDone(t.shareDownloadedToast);
    }, "image/png");
  }

  shareBtn.addEventListener("click", () => {
    if (!currentSelectionText || !currentTranslatedText) return;
    // Play camera shutter flash + tactile snap animation immediately
    shutterFlashEl.classList.remove("qt-flash-go");
    card.classList.remove("qt-shutter-pulse");
    shareBtn.classList.remove("qt-share-snap");
    void shutterFlashEl.offsetWidth;
    shutterFlashEl.classList.add("qt-flash-go");
    card.classList.add("qt-shutter-pulse");
    shareBtn.classList.add("qt-share-snap");

    generateShareCardImage();
  });

  settingsBtn.addEventListener("click", () => {
    try {
      chrome.runtime.sendMessage({ type: "OPEN_SETTINGS" });
    } catch {
      // ignore
    }
  });

  speakBtn.addEventListener("click", () => {
    if (!currentTranslatedText || !window.speechSynthesis) return;
    const now = Date.now();
    const useSlow = (now - lastSpeakAt < 2500) ? !lastSpeakSlow : false;
    lastSpeakAt = now;
    lastSpeakSlow = useSlow;

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(currentTranslatedText);
    const isEn = (currentTargetLang || "").toLowerCase().startsWith("en");
    utter.lang = isEn ? (settings.speechAccent || "en-US") : (currentTargetLang || "zh-CN");
    utter.rate = useSlow ? 0.7 : 1.0;
    window.speechSynthesis.speak(utter);
    if (useSlow) {
      showToast(t.slowSpeakToast, { duration: 1400 });
    }
  });

  // Feature 8: Double-Click Single Word Mini Bubble (0 Token)
  document.addEventListener("dblclick", (e) => {
    if (!isExtensionContextValid()) return;
    if (!settings.enabledDblClickBubble || !settings.enabledSelection) return;
    if (e.composedPath().includes(host)) return;
    const active = document.activeElement;
    if (active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.isContentEditable)) return;

    const sel = window.getSelection();
    const word = sel ? sel.toString().trim() : "";
    if (!word || !/^[a-zA-Z]+(?:['-][a-zA-Z]+)?$/.test(word) || word.length < 2 || word.length > 32) return;

    lastDblClickAt = Date.now();
    hideTrigger(true);

    let rect = { left: e.clientX, right: e.clientX, top: e.clientY, bottom: e.clientY };
    if (sel.rangeCount > 0) {
      const r = sel.getRangeAt(0).getBoundingClientRect();
      if (r.width > 0 || r.height > 0) rect = r;
    }

    const targetLang = settings.selectionTargetLang || SYSTEM_TARGET_LANG;
    ensureHostOnTop(true, e);
    miniBubbleEl.innerHTML = `<span>🍋</span><span>${escapeHtml(t.translating)}</span>`;
    miniBubbleEl.style.display = "flex";
    const initPos = clampPosition(rect.left, rect.top - 36, 180, 32);
    miniBubbleEl.style.left = `${initPos.x}px`;
    miniBubbleEl.style.top = `${initPos.y}px`;
    miniBubbleEl.title = t.miniBubbleHint;

    miniBubbleEl.onclick = (ev) => {
      ev.stopPropagation();
      miniBubbleEl.style.display = "none";
      openCardAndTranslate(word, rect);
    };

    sendTranslateRequest({
      text: word,
      sourceLang: "auto",
      targetLang,
      smartSwap: true,
      includeExplanation: true
    }).then((res) => {
      if (miniBubbleEl.style.display !== "flex") return;
      const pho = res.phonetic ? `<span class="qt-mini-phonetic">/${escapeHtml(res.phonetic)}/</span>` : "";
      miniBubbleEl.innerHTML = `<span>🍋</span>${pho}<span class="qt-mini-meaning">${escapeHtml(res.translatedText)}</span>`;
      const br = miniBubbleEl.getBoundingClientRect();
      const pos = clampPosition(rect.left, rect.top - br.height - 8, br.width, br.height);
      miniBubbleEl.style.left = `${pos.x}px`;
      miniBubbleEl.style.top = `${pos.y}px`;
    }).catch(() => {
      miniBubbleEl.style.display = "none";
    });
  });

  // Track whether mousedown began inside our own UI or whether selection actually changed
  let mouseDownStartedInHost = false;
  let selectionChangedSinceMouseDown = false;
  let mouseDownSelectionText = "";

  document.addEventListener("mousedown", (e) => {
    mouseDownStartedInHost = e.composedPath().includes(host);
    selectionChangedSinceMouseDown = false;
    const sel = window.getSelection();
    mouseDownSelectionText = sel ? sel.toString().trim() : "";
  }, { capture: true, signal: listenerSignal });

  function hasNonEmptyPageSelection() {
    const active = document.activeElement;
    if (active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA")) {
      try {
        const start = active.selectionStart;
        const end = active.selectionEnd;
        if (typeof start === "number" && typeof end === "number") {
          return end > start && (active.value || "").slice(start, end).trim().length > 0;
        }
      } catch {
        // fallback to window.getSelection for input types without selectionStart
      }
    }
    const sel = window.getSelection();
    return Boolean(sel && sel.toString().trim().length > 0);
  }

  document.addEventListener("selectionchange", () => {
    selectionChangedSinceMouseDown = true;
    if (isTriggerVisible && !shadow.activeElement && !hasNonEmptyPageSelection()) {
      hideTrigger();
    }
  }, { signal: listenerSignal });

  // Hide selection trigger immediately if user deletes, cuts, or edits text in a webpage input
  document.addEventListener("input", (e) => {
    if (!isTriggerVisible) return;
    if (e.composedPath().includes(host)) return;
    hideTrigger();
  }, { capture: true, signal: listenerSignal });

  // Listen for mouseup to detect text selection
  document.addEventListener("mouseup", (e) => {
    if (!isExtensionContextValid()) return;
    if (e.button !== 0) return;
    const startedInHost = mouseDownStartedInHost;
    mouseDownStartedInHost = false;
    // Ignore clicks/drags that started or ended inside our own shadow UI
    if (startedInHost || e.composedPath().includes(host)) return;
    const modalFromEvent = findModalDialogFromEvent(e);

    setTimeout(() => {
      if (!settings.enabledSelection) return;
      if (Date.now() - lastDblClickAt < 260) return;

      const active = document.activeElement;
      if (active && active.tagName === "INPUT" && active.type === "password") {
        hideAllSelectionUI();
        return;
      }

      const sel = window.getSelection();
      const text = sel ? sel.toString().trim() : "";

      if (!text || text.length > 3000) {
        hideTrigger();
        return;
      }

      // Do not reposition or re-trigger the icon if the selection did not actually change
      if (!selectionChangedSinceMouseDown && text === mouseDownSelectionText) {
        return;
      }

      let rect = null;
      if (sel.rangeCount > 0) {
        const rangeRect = sel.getRangeAt(0).getBoundingClientRect();
        if (rangeRect.width > 0 || rangeRect.height > 0) {
          rect = rangeRect;
        }
      }
      if (!rect) {
        rect = { left: e.clientX, right: e.clientX, top: e.clientY, bottom: e.clientY };
      }

      currentSelectionText = text;
      currentSelectionRect = rect;

      if (settings.autoTranslateSelection) {
        ensureHostOnTop(true, modalFromEvent);
        openCardAndTranslate(text, rect);
      } else if (settings.triggerFollowMouse !== false) {
        showTriggerAt(e.clientX + 10, e.clientY + 12, e.clientX, e.clientY, modalFromEvent);
      } else {
        showTriggerAt(rect.right + 6, rect.bottom + 6, e.clientX, e.clientY, modalFromEvent);
      }
    }, 10);
  });

  // Hide UI on outside click or Escape
  document.addEventListener("mousedown", (e) => {
    if (e.composedPath().includes(host)) return;
    hideAllSelectionUI();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      hideAllSelectionUI();
    }
  });

  // Context menu message from background
  if (chrome.runtime?.onMessage?.addListener) {
    chrome.runtime.onMessage.addListener((message) => {
      if (message?.type === "CONTEXT_MENU_TRANSLATE" && message.text) {
        const sel = window.getSelection();
        let rect = null;
        if (sel && sel.rangeCount > 0) {
          const r = sel.getRangeAt(0).getBoundingClientRect();
          if (r.width > 0 || r.height > 0) rect = r;
        }
        openCardAndTranslate(message.text, rect);
      }
    });
  }

  // ==================== Feature 2: 網頁輸入框即時翻譯 ====================
  function isTranslatableEditable(el) {
    if (!el || el === document.body) return false;
    if (el.tagName === "TEXTAREA") {
      return !el.readOnly && !el.disabled;
    }
    if (el.tagName === "INPUT") {
      const allowedTypes = new Set(["text", "search", "url", "email", ""]);
      return allowedTypes.has((el.type || "").toLowerCase()) && !el.readOnly && !el.disabled;
    }
    if (el.isContentEditable) {
      return true;
    }
    return false;
  }

  function getEditableText(el) {
    if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
      return el.value || "";
    }
    return el.innerText || el.textContent || "";
  }

  function setEditableText(el, newText) {
    if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
      const proto = el.tagName === "TEXTAREA"
        ? window.HTMLTextAreaElement.prototype
        : window.HTMLInputElement.prototype;
      const descriptor = Object.getOwnPropertyDescriptor(proto, "value");
      if (descriptor && descriptor.set) {
        descriptor.set.call(el, newText);
      } else {
        el.value = newText;
      }
      el.dispatchEvent(new InputEvent("input", { bubbles: true, data: newText, inputType: "insertReplacementText" }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return;
    }

    if (el.isContentEditable) {
      el.focus();
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(el);
      selection.removeAllRanges();
      selection.addRange(range);

      const inserted = document.execCommand && document.execCommand("insertText", false, newText);
      if (!inserted) {
        el.textContent = newText;
        el.dispatchEvent(new InputEvent("input", { bubbles: true, data: newText }));
      }
    }
  }

  function revertInputTranslation(el) {
    if (!el || !lastOriginalMap.has(el)) return;
    const prev = lastOriginalMap.get(el);
    setEditableText(el, prev);
    lastOriginalMap.delete(el);
    showToast(t.reverted, { duration: 1800 });
  }

  let translatingInput = false;
  let activeInputLoadingEl = null;

  function positionInputLoadingOverlay() {
    if (!activeInputLoadingEl || !activeInputLoadingEl.isConnected) {
      hideInputLoadingOverlay();
      return;
    }
    const r = activeInputLoadingEl.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) {
      inputLoadingRing.style.display = "none";
      inputLoadingPill.style.display = "none";
      return;
    }
    let radius = "8px";
    try {
      const cs = window.getComputedStyle(activeInputLoadingEl);
      if (cs && cs.borderRadius && cs.borderRadius !== "0px") {
        radius = cs.borderRadius;
      }
    } catch {
      // ignore
    }
    inputLoadingRing.style.left = `${r.left}px`;
    inputLoadingRing.style.top = `${r.top}px`;
    inputLoadingRing.style.width = `${r.width}px`;
    inputLoadingRing.style.height = `${r.height}px`;
    inputLoadingRing.style.borderRadius = radius;
    inputLoadingRing.style.display = "block";

    inputLoadingPill.style.display = "inline-flex";
    const pr = inputLoadingPill.getBoundingClientRect();
    // Place pill neatly inside right edge of the input; if input is narrow/short, float cleanly above its top-right corner
    const fitsInside = r.width >= pr.width + 24 && r.height >= pr.height + 8;
    const rawX = fitsInside ? (r.right - pr.width - 8) : (r.right - pr.width);
    const rawY = fitsInside
      ? (r.height > 54 ? r.bottom - pr.height - 8 : r.top + (r.height - pr.height) / 2)
      : (r.top - pr.height - 6);
    const clamped = clampPosition(rawX, rawY, pr.width, pr.height);
    inputLoadingPill.style.left = `${clamped.x}px`;
    inputLoadingPill.style.top = `${clamped.y}px`;
  }

  function showInputLoadingOverlay(el, labelText) {
    activeInputLoadingEl = el;
    ensureHostOnTop(true);
    inputLoadingPill.innerHTML = `<span class="qt-spinner" aria-hidden="true"></span><span>${escapeHtml(labelText)}</span>`;
    positionInputLoadingOverlay();
  }

  function hideInputLoadingOverlay() {
    activeInputLoadingEl = null;
    inputLoadingRing.style.display = "none";
    inputLoadingPill.style.display = "none";
  }

  window.addEventListener("scroll", () => {
    if (activeInputLoadingEl) positionInputLoadingOverlay();
  }, { capture: true, passive: true, signal: listenerSignal });

  window.addEventListener("resize", () => {
    if (activeInputLoadingEl) positionInputLoadingOverlay();
  }, { passive: true, signal: listenerSignal });

  async function translateInputElement(el, stripTrailingSpaces = false) {
    if (translatingInput || !isTranslatableEditable(el)) return;

    const rawText = getEditableText(el);
    const cleanedText = stripTrailingSpaces ? rawText.replace(/\s+$/, "") : rawText.trim();
    if (!cleanedText) return;

    translatingInput = true;
    showInputLoadingOverlay(el, t.inputTranslating);

    try {
      const targetLang = settings.inputTargetLang || "en";
      const res = await sendTranslateRequest({
        text: cleanedText,
        sourceLang: "auto",
        targetLang,
        smartSwap: false
      });

      if (res.translatedText) {
        lastOriginalMap.set(el, cleanedText);
        setEditableText(el, res.translatedText);
        const langName = LANG_LABEL_MAP[res.targetLang] || res.targetLang;

        const isEnTarget = (res.targetLang || "").toLowerCase().startsWith("en");
        const makeToneBtn = (toneKey, label) => ({
          label,
          onClick: () => {
            if (!isExtensionContextValid()) {
              showToast(t.disconnected, { duration: 2600 });
              return;
            }
            showInputLoadingOverlay(el, t.toneRewriting);
            try {
              chrome.runtime.sendMessage({
                type: "REWRITE_TONE",
                payload: { text: getEditableText(el), tone: toneKey }
              }, (rwResp) => {
                hideInputLoadingOverlay();
                if (!chrome.runtime.lastError && rwResp?.ok && rwResp.data?.text) {
                  setEditableText(el, rwResp.data.text);
                  showToast(`${t.toneDone} (${label})`, { duration: 3200, undoTarget: el });
                } else {
                  showToast(rwResp?.error || t.failed, { duration: 2400, undoTarget: el });
                }
              });
            } catch {
              hideInputLoadingOverlay();
              showToast(t.disconnected, { duration: 2600 });
            }
          }
        });

        const toneButtons = isEnTarget
          ? [
              makeToneBtn("formal", t.toneFormal),
              makeToneBtn("casual", t.toneCasual),
              makeToneBtn("spicy", t.toneSpicy)
            ]
          : null;

        const msg = (res.toneHint && settings.enabledSubtextRadar !== false)
          ? `${t.inputTranslatedPrefix}${langName} · 🍋 ${res.toneHint.tip}`
          : `${t.inputTranslatedPrefix}${langName}`;

        showToast(msg, {
          duration: isEnTarget ? 7500 : 4000,
          undoTarget: el,
          extraButtons: toneButtons
        });
      } else {
        showToast(t.inputEmpty, { duration: 2200 });
      }
    } catch (err) {
      showToast(`${t.inputFailedPrefix}${err.message || t.failed}`, { duration: 3500 });
    } finally {
      hideInputLoadingOverlay();
      translatingInput = false;
    }
  }

  // Track triple-space & keyboard shortcuts inside editable elements
  let spaceTimestamps = [];
  let lastSpaceTarget = null;

  document.addEventListener("keydown", (e) => {
    if (!isExtensionContextValid()) return;
    if (!settings.enabledInputTranslate) return;
    if (e.composedPath().includes(host)) return;

    const target = e.target;
    if (!isTranslatableEditable(target)) return;

    // Alt + T: translate input immediately
    if (settings.inputTriggerAltT && e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === "t") {
      e.preventDefault();
      e.stopPropagation();
      translateInputElement(target, false);
      return;
    }

    // Alt + Z: undo last input translation
    if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === "z" && lastOriginalMap.has(target)) {
      e.preventDefault();
      e.stopPropagation();
      revertInputTranslation(target);
      return;
    }

    // Triple Space within 650ms
    if (settings.inputTriggerTripleSpace && e.key === " " && !e.ctrlKey && !e.altKey && !e.metaKey && !e.isComposing) {
      const now = Date.now();
      if (lastSpaceTarget !== target) {
        spaceTimestamps = [];
        lastSpaceTarget = target;
      }
      spaceTimestamps = spaceTimestamps.filter((t) => now - t <= 650);
      spaceTimestamps.push(now);

      if (spaceTimestamps.length >= 3) {
        spaceTimestamps = [];
        e.preventDefault();
        translateInputElement(target, true);
      }
    } else if (e.key !== "Shift" && e.key !== "Control" && e.key !== "Alt" && e.key !== "Meta") {
      spaceTimestamps = [];
    }
  }, true);

  // ==================== Feature 3: 反向偷换词 (Reverse Word-Swap on Chinese Pages) ====================
  const swappedElements = [];
  let wordSwapDone = false;

  function ensureWordSwapStyle() {
    if (document.getElementById("lemon-word-swap-style")) return;
    const s = document.createElement("style");
    s.id = "lemon-word-swap-style";
    s.textContent = `
      .lemon-word-swap {
        display: inline;
        background: rgba(254, 240, 138, 0.42);
        border-bottom: 1.5px dashed #eab308;
        border-radius: 4px;
        padding: 0 3px;
        cursor: pointer;
        transition: background 0.15s ease;
      }
      .lemon-word-swap:hover {
        background: rgba(254, 240, 138, 0.78);
      }
      .lemon-word-swap.lemon-revealed {
        background: transparent;
        border-bottom-color: #cbd5e1;
      }
    `;
    (document.head || document.documentElement).appendChild(s);
  }

  function restoreSwappedWords() {
    while (swappedElements.length > 0) {
      const span = swappedElements.pop();
      if (span && span.parentNode) {
        const textNode = document.createTextNode(span.dataset.orig || span.textContent || "");
        span.parentNode.replaceChild(textNode, span);
      }
    }
    swapTip.style.display = "none";
    wordSwapDone = false;
  }

  function extractSwapPairsFromFavorites(favorites) {
    const pairs = [];
    const seenZh = new Set();

    const addPair = (zhRaw, enRaw) => {
      const zh = (zhRaw || "").trim();
      const en = (enRaw || "").trim();
      if (!zh || !en) return;
      if (!/^[\u4e00-\u9fff]{2,6}$/.test(zh)) return;
      if (!/^[a-zA-Z][a-zA-Z\s-]{1,22}$/.test(en)) return;
      if (seenZh.has(zh)) return;
      seenZh.add(zh);
      pairs.push({ zh, en });
    };

    for (const fav of favorites) {
      const src = (fav.source || "").trim();
      const tgt = (fav.translation || "").trim();
      if (/^[a-zA-Z][a-zA-Z\s-]{1,22}$/.test(src)) {
        const cleanZh = tgt.replace(/[，。！？、；：（）()]/g, " ").trim().split(/\s+/)[0];
        addPair(cleanZh, src);
      }
      if (/^[\u4e00-\u9fff]{2,6}$/.test(src)) {
        addPair(src, tgt);
      }
      if (Array.isArray(fav.explanation?.keywords)) {
        for (const kw of fav.explanation.keywords) {
          const zhMatches = (kw.meaning || "").match(/[\u4e00-\u9fff]{2,4}/g) || [];
          if (zhMatches[0]) {
            addPair(zhMatches[0], kw.word);
          }
        }
      }
      if (pairs.length >= 16) break;
    }
    return pairs;
  }

  function isChineseWebpage() {
    const lang = (document.documentElement.lang || "").toLowerCase();
    if (lang.startsWith("zh")) return true;
    const sample = (document.body?.innerText || "").slice(0, 1200);
    const cjkCount = (sample.match(/[\u4e00-\u9fff]/g) || []).length;
    return cjkCount >= 60;
  }

  const WORD_SWAP_SKIP_HOSTS = new Set([
    "x.com", "twitter.com", "mobile.twitter.com",
    "github.com", "gist.github.com",
    "discord.com", "mail.google.com", "docs.google.com", "drive.google.com",
    "notion.so", "notion.site", "figma.com", "youtube.com",
    "slack.com", "linear.app", "web.whatsapp.com", "web.telegram.org",
    "chatgpt.com", "claude.ai"
  ]);

  function isDynamicSpaWebApp() {
    const host = (window.location.hostname || "").toLowerCase().replace(/^www\./, "");
    if (WORD_SWAP_SKIP_HOSTS.has(host)) return true;
    for (const h of WORD_SWAP_SKIP_HOSTS) {
      if (host.endsWith(`.${h}`)) return true;
    }
    // Avoid mutating React/Next/Nuxt/Vue SPA roots where replaceChild can trigger ErrorBoundary crashes
    if (
      document.getElementById("react-root") ||
      document.getElementById("__next") ||
      document.getElementById("__nuxt") ||
      document.querySelector("[data-reactroot]")
    ) {
      return true;
    }
    return false;
  }

  function runReverseWordSwap() {
    if (window.self !== window.top) return;
    if (wordSwapDone || settings.enabledWordSwap === false) return;
    if (!document.body || isDynamicSpaWebApp() || !isChineseWebpage()) return;

    try {
      chrome.runtime.sendMessage({ type: "GET_FAVORITES" }, (resp) => {
        if (chrome.runtime.lastError || !resp?.ok || !Array.isArray(resp.data) || resp.data.length === 0) return;
        const pairs = extractSwapPairsFromFavorites(resp.data);
        if (pairs.length === 0) return;

        wordSwapDone = true;
        ensureWordSwapStyle();

        const ALLOWED_ARTICLE_TAGS = new Set(["P", "LI", "BLOCKQUOTE", "DD", "FIGCAPTION"]);
        const SKIP_TAGS = new Set([
          "SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "INPUT", "SELECT", "OPTION",
          "CODE", "PRE", "A", "BUTTON", "SVG", "CANVAS", "IFRAME", "HEADER", "NAV", "FORM"
        ]);
        const MAX_SWAPS = 4;
        let swapCount = 0;
        const usedZh = new Set();

        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
          acceptNode(node) {
            if (!node.nodeValue || node.nodeValue.trim().length < 4) return NodeFilter.FILTER_REJECT;
            const p = node.parentElement;
            if (!p || SKIP_TAGS.has(p.tagName) || p.isContentEditable) return NodeFilter.FILTER_REJECT;
            if (!ALLOWED_ARTICLE_TAGS.has(p.tagName)) return NodeFilter.FILTER_REJECT;
            if (p.hasAttribute("data-testid") || p.hasAttribute("aria-live")) return NodeFilter.FILTER_REJECT;
            if (p.closest("#quicktranslate-shadow-host, .lemon-word-swap, a, button, code, pre, form, [role='dialog'], [role='menu'], [role='textbox']")) {
              return NodeFilter.FILTER_REJECT;
            }
            return NodeFilter.FILTER_ACCEPT;
          }
        });

        const candidateNodes = [];
        let n;
        while ((n = walker.nextNode()) && candidateNodes.length < 300) {
          candidateNodes.push(n);
        }

        for (const textNode of candidateNodes) {
          if (swapCount >= MAX_SWAPS) break;
          const text = textNode.nodeValue;
          if (!text) continue;

          for (const pair of pairs) {
            if (usedZh.has(pair.zh)) continue;
            const idx = text.indexOf(pair.zh);
            if (idx === -1) continue;

            const before = document.createTextNode(text.slice(0, idx));
            const after = document.createTextNode(text.slice(idx + pair.zh.length));
            const span = document.createElement("span");
            span.className = "lemon-word-swap";
            span.textContent = pair.en;
            span.dataset.orig = pair.zh;
            span.dataset.en = pair.en;
            span.dataset.revealed = "0";

            span.addEventListener("mouseenter", (e) => {
              ensureHostOnTop(true, e);
              const r = span.getBoundingClientRect();
              swapTip.innerHTML = `<div class="qt-swap-tip-orig">🍋 ${escapeHtml(pair.zh)} · ${escapeHtml(pair.en)}</div><div class="qt-swap-tip-sub">${escapeHtml(t.swapTipHint)}</div>`;
              swapTip.style.display = "flex";
              const tipRect = swapTip.getBoundingClientRect();
              const pos = clampPosition(r.left, r.top - tipRect.height - 8, tipRect.width, tipRect.height);
              swapTip.style.left = `${pos.x}px`;
              swapTip.style.top = `${pos.y}px`;
            });

            span.addEventListener("mouseleave", () => {
              swapTip.style.display = "none";
            });

            span.addEventListener("click", (ev) => {
              ev.stopPropagation();
              const revealed = span.dataset.revealed === "1";
              if (revealed) {
                span.textContent = span.dataset.en;
                span.dataset.revealed = "0";
                span.classList.remove("lemon-revealed");
              } else {
                span.textContent = span.dataset.orig;
                span.dataset.revealed = "1";
                span.classList.add("lemon-revealed");
              }
            });

            const parent = textNode.parentNode;
            if (parent) {
              parent.insertBefore(before, textNode);
              parent.insertBefore(span, textNode);
              parent.insertBefore(after, textNode);
              parent.removeChild(textNode);
              swappedElements.push(span);
              usedZh.add(pair.zh);
              swapCount++;
              break;
            }
          }
        }
      });
    } catch {
      // ignore
    }
  }

  setTimeout(runReverseWordSwap, 1500);

  // ==================== Feature 4: Full-Page Translation (Draggable Button + 3 Modes) ====================
  let isPageTranslating = false;
  let activePageMode = settings.pageTranslateMode || "bilingual";
  const pageTransCache = new Map(); // normalized source text -> translated text
  const blockOrigHtmlMap = new WeakMap(); // element -> original innerHTML (for Mode 1 restore)
  const trackedBlocks = new Set(); // elements modified in current session
  let pageIntersectionObserver = null;
  let pageMutationObserver = null;
  let mutationThrottleTimer = null;
  let batchQueue = [];
  let batchFlushTimer = null;
  let hoverHideTimer = null;

  function ensurePageTranslateStyle() {
    if (document.getElementById("lemon-page-translate-style")) return;
    const s = document.createElement("style");
    s.id = "lemon-page-translate-style";
    s.textContent = `
      .lemon-page-trans-block {
        display: block;
        margin-top: 4px;
        padding: 2px 0 2px 8px;
        border-left: 2.5px solid #facc15;
        font-size: 0.92em;
        line-height: 1.55;
        opacity: 0.86;
        font-weight: 400;
      }
      .lemon-page-trans-inline {
        display: inline;
        margin-left: 4px;
        font-size: 0.86em;
        opacity: 0.78;
        font-weight: 400;
        white-space: nowrap;
      }
      .lemon-compact-pair {
        display: inline-flex;
        flex-direction: column;
        align-items: flex-start;
        justify-content: center;
        line-height: 1.18;
        vertical-align: middle;
      }
      header .lemon-compact-pair,
      nav .lemon-compact-pair,
      button .lemon-compact-pair {
        align-items: center;
      }
      .lemon-compact-orig {
        line-height: 1.18;
      }
      .lemon-compact-trans {
        font-size: 0.72em;
        line-height: 1.18;
        font-weight: 400;
        opacity: 0.82;
        margin-top: 1px;
        white-space: nowrap;
      }
      .lemon-page-trans-loading {
        opacity: 0.45;
        font-size: 0.85em;
      }
      .lemon-hover-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 18px;
        height: 18px;
        margin-left: 6px;
        vertical-align: middle;
        border-radius: 5px;
        background: rgba(254, 240, 138, 0.55);
        border: 1px solid rgba(234, 179, 8, 0.45);
        color: #a16207;
        cursor: pointer;
        opacity: 0.78;
        transition: opacity 0.14s ease, background 0.14s ease, transform 0.14s ease;
        user-select: none;
      }
      .lemon-hover-badge:hover {
        opacity: 1;
        background: rgba(254, 240, 138, 0.95);
        transform: scale(1.1);
      }
      .lemon-hover-badge svg {
        width: 11px;
        height: 11px;
        pointer-events: none;
      }
    `;
    (document.head || document.documentElement).appendChild(s);
  }

  function updatePageFabLabels() {
    pageFabBtn.title = isPageTranslating ? t.pageBtnActiveTitle : t.pageBtnTitle;
    pageFabBtn.setAttribute("aria-label", pageFabBtn.title);
    pageModeBtn.title = t.pageModeTitle;
    pageMenuTitle.textContent = t.pageModeTitle;
    if (pageMenuSettingsBtn) {
      pageMenuSettingsBtn.title = t.settingsTitle;
      pageMenuSettingsBtn.setAttribute("aria-label", t.settingsTitle);
    }
    pageRestoreBtn.textContent = t.pageRestore;

    const labelMap = {
      "replace": t.modeReplace,
      "bilingual": t.modeBilingual,
      "hover-icon": t.modeHoverIcon,
      "hover-word": t.modeHoverWord
    };
    pageMenuItems.forEach((btn) => {
      const m = btn.dataset.mode;
      const isSel = m === (settings.pageTranslateMode || activePageMode);
      btn.classList.toggle("qt-selected", isSel);
      btn.querySelector(".qt-mode-label").textContent = labelMap[m] || m;
      btn.querySelector(".qt-mode-check").textContent = isSel ? "✓" : "";
    });
    const showRestore = isPageTranslating ? "block" : "none";
    pageRestoreDivider.style.display = showRestore;
    pageRestoreBtn.style.display = showRestore;
    pageFabBtn.classList.toggle("qt-active", isPageTranslating);
  }

  function getViewportWidth() {
    return document.documentElement?.clientWidth || window.innerWidth;
  }

  function positionPageFab(left, top, applyDock = true) {
    const vw = getViewportWidth();
    const maxL = Math.max(0, vw - 44);
    const maxT = Math.max(10, window.innerHeight - 68);
    const x = Math.min(Math.max(0, left), maxL);
    const y = Math.min(Math.max(10, top), maxT);
    pageFabWrap.style.left = `${x}px`;
    pageFabWrap.style.top = `${y}px`;
    pageMenu.classList.toggle("qt-menu-right", x < vw / 2);

    if (applyDock) {
      pageFabWrap.classList.remove("qt-docked-left", "qt-docked-right");
      if (x <= 24) {
        pageFabWrap.style.left = "0px";
        pageFabWrap.classList.add("qt-docked-left");
      } else if (x >= vw - 66) {
        pageFabWrap.style.left = `${vw - 44}px`;
        pageFabWrap.classList.add("qt-docked-right");
      }
    }
  }

  function initPageFabPosition() {
    if (window.self !== window.top) return;
    const vw = getViewportWidth();
    const defaultLeft = vw - 44;
    const defaultTop = Math.max(80, window.innerHeight - 160);
    positionPageFab(defaultLeft, defaultTop, true);

    try {
      chrome.storage.local.get(["pageFabPos"], (res) => {
        if (chrome.runtime.lastError) return;
        const saved = res?.pageFabPos;
        if (saved && typeof saved.xRatio === "number" && typeof saved.yRatio === "number") {
          positionPageFab(saved.xRatio * getViewportWidth(), saved.yRatio * window.innerHeight, true);
        }
      });
    } catch {
      // ignore
    }
  }

  let pageFabAnimTimer = null;

  function playPageFabJelly(animClass = "qt-jelly-squish", durationMs = 500) {
    if (pageFabAnimTimer) {
      clearTimeout(pageFabAnimTimer);
      pageFabAnimTimer = null;
    }
    pageFabBtn.classList.remove("qt-jelly-in", "qt-jelly-squish");
    void pageFabBtn.offsetWidth;
    pageFabBtn.classList.add(animClass);
    pageFabAnimTimer = setTimeout(() => {
      pageFabBtn.classList.remove(animClass);
      pageFabAnimTimer = null;
    }, durationMs);
  }

  function syncPageFabVisibility() {
    if (window.self !== window.top) return;
    const wasHidden = pageFabWrap.style.display === "none" || !pageFabWrap.style.display;
    const shouldShow = settings.enabledPageTranslateBtn !== false;
    pageFabWrap.style.display = shouldShow ? "flex" : "none";
    updatePageFabLabels();
    if (shouldShow && wasHidden) {
      playPageFabJelly("qt-jelly-in", 640);
    }
  }

  if (window.self === window.top) {
    initPageFabPosition();
    syncPageFabVisibility();

    window.addEventListener("resize", () => {
      const curL = parseFloat(pageFabWrap.style.left);
      const curT = parseFloat(pageFabWrap.style.top);
      if (!Number.isNaN(curL) && !Number.isNaN(curT)) {
        positionPageFab(curL, curT);
      }
    });

    // Pointer drag + click support for pageFabBtn
    let dragActive = false;
    let dragMoved = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let fabStartLeft = 0;
    let fabStartTop = 0;

    pageFabBtn.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      dragActive = true;
      dragMoved = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      const parsedL = parseFloat(pageFabWrap.style.left);
      const parsedT = parseFloat(pageFabWrap.style.top);
      fabStartLeft = Number.isNaN(parsedL) ? (getViewportWidth() - 44) : parsedL;
      fabStartTop = Number.isNaN(parsedT) ? (window.innerHeight - 160) : parsedT;
      pageFabBtn.setPointerCapture(e.pointerId);
      e.stopPropagation();
    });

    pageFabBtn.addEventListener("pointermove", (e) => {
      if (!dragActive) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      if (!dragMoved && Math.hypot(dx, dy) > 5) {
        dragMoved = true;
        pageMenu.classList.remove("qt-open");
        pageFabBtn.classList.add("qt-dragging");
      }
      if (dragMoved) {
        pageFabWrap.classList.remove("qt-docked-left", "qt-docked-right");
        positionPageFab(fabStartLeft + dx, fabStartTop + dy, false);
      }
    });

    pageFabBtn.addEventListener("pointerup", (e) => {
      if (!dragActive) return;
      dragActive = false;
      pageFabBtn.classList.remove("qt-dragging");
      if (pageFabBtn.hasPointerCapture(e.pointerId)) {
        pageFabBtn.releasePointerCapture(e.pointerId);
      }

      if (dragMoved) {
        const parsedRawX = parseFloat(pageFabWrap.style.left);
        const parsedRawY = parseFloat(pageFabWrap.style.top);
        const rawX = Number.isNaN(parsedRawX) ? 0 : parsedRawX;
        const rawY = Number.isNaN(parsedRawY) ? 10 : parsedRawY;
        positionPageFab(rawX, rawY, true);
        playPageFabJelly("qt-jelly-squish", 500);
        const finalX = parseFloat(pageFabWrap.style.left);
        const finalY = parseFloat(pageFabWrap.style.top);
        try {
          chrome.storage.local.set({
            pageFabPos: {
              xRatio: (Number.isNaN(finalX) ? 0 : finalX) / Math.max(1, getViewportWidth()),
              yRatio: (Number.isNaN(finalY) ? 10 : finalY) / Math.max(1, window.innerHeight)
            }
          });
        } catch {
          // ignore
        }
      } else {
        pageMenu.classList.remove("qt-open");
        playPageFabJelly("qt-jelly-squish", 500);
        if (isPageTranslating) {
          stopPageTranslation();
        } else {
          startPageTranslation(settings.pageTranslateMode || "bilingual");
        }
      }
    });

    pageModeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      updatePageFabLabels();
      const willOpen = !pageMenu.classList.contains("qt-open");
      if (willOpen) ensureHostOnTop(true, e);
      pageMenu.classList.toggle("qt-open", willOpen);
      pageFabWrap.classList.toggle("qt-docked-open", willOpen);
    });

    pageMenuItems.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const mode = btn.dataset.mode;
        settings.pageTranslateMode = mode;
        try {
          chrome.storage.sync.set({ pageTranslateMode: mode });
        } catch {
          // ignore
        }
        pageMenu.classList.remove("qt-open");
        startPageTranslation(mode);
      });
    });

    pageRestoreBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      pageMenu.classList.remove("qt-open");
      stopPageTranslation();
    });

    if (pageMenuSettingsBtn) {
      pageMenuSettingsBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        pageMenu.classList.remove("qt-open");
        try {
          chrome.runtime.sendMessage({ type: "OPEN_SETTINGS" });
        } catch {
          // ignore
        }
      });
    }

    document.addEventListener("mousedown", (e) => {
      if (!e.composedPath().includes(pageFabWrap)) {
        pageMenu.classList.remove("qt-open");
        pageFabWrap.classList.remove("qt-docked-open");
      }
    });
  }

  function sendBatchTranslateRequest(texts, targetLang) {
    return new Promise((resolve, reject) => {
      try {
        chrome.runtime.sendMessage({
          type: "TRANSLATE_BATCH",
          payload: { texts, targetLang }
        }, (resp) => {
          if (chrome.runtime.lastError) {
            reject(new Error(t.disconnected));
            return;
          }
          if (resp?.ok && Array.isArray(resp.data)) {
            resolve(resp.data);
          } else {
            reject(new Error(resp?.error || t.failed));
          }
        });
      } catch (err) {
        reject(err);
      }
    });
  }

  function isAlreadyInTargetLang(text, targetLang) {
    const isZhTarget = targetLang === "zh-CN" || targetLang === "zh-TW";
    const cjk = (text.match(/[\u4e00-\u9fff]/g) || []).length;
    const latin = (text.match(/[a-zA-Z]/g) || []).length;
    if (isZhTarget) {
      return cjk > 0 && cjk >= latin * 1.2;
    }
    if (targetLang === "en") {
      return latin > 0 && cjk === 0;
    }
    return false;
  }

  function extractCleanBlockText(el) {
    // Clone and strip our own injected badges/blocks before reading original text
    const clone = el.cloneNode(true);
    clone.querySelectorAll(".lemon-page-trans-block, .lemon-hover-badge").forEach((n) => n.remove());
    return (clone.innerText || clone.textContent || "").replace(/\s+/g, " ").trim();
  }

  const PAGE_BLOCK_SELECTOR = [
    "p", "h1", "h2", "h3", "h4", "h5", "h6",
    "li", "blockquote", "td", "th", "dt", "dd",
    "figcaption", "caption", "label", "legend", "summary",
    "a", "button", '[data-testid="tweetText"]', "div", "span"
  ].join(", ");

  const BLOCK_SKIP_ANCESTOR = "#quicktranslate-shadow-host, script, style, noscript, code, pre, textarea, input, select, option, svg, canvas, .lemon-page-trans-block, .lemon-page-trans-inline, .lemon-compact-pair, .lemon-hover-badge";

  function shouldUseInlineBilingual(el, text) {
    const tag = el.tagName;
    if (tag === "A" || tag === "BUTTON" || tag === "SPAN") return true;
    if (el.closest("header, nav")) return true;
    const cs = getComputedStyle(el);
    if (cs.display.includes("flex") || cs.display.includes("grid") || cs.display === "inline" || cs.display === "inline-block") {
      return true;
    }
    if (text.length <= 24 && cs.whiteSpace === "nowrap") return true;
    return false;
  }

  function hasDirectMeaningfulText(el) {
    for (const child of el.childNodes) {
      if (child.nodeType === Node.TEXT_NODE) {
        const s = (child.nodeValue || "").trim();
        if (s.length >= 2 && /[a-zA-Z\u3040-\u30ff\uac00-\ud7af\u0400-\u04ff\u0e00-\u0e7f\u4e00-\u9fff]/.test(s)) {
          return true;
        }
      }
    }
    return false;
  }

  function collectTranslatableBlocks(targetLang) {
    const nodes = Array.from(document.querySelectorAll(PAGE_BLOCK_SELECTOR));
    const result = [];
    const selectedSet = new Set();

    const SEMANTIC_BLOCKS = new Set([
      "P", "H1", "H2", "H3", "H4", "H5", "H6",
      "LI", "BLOCKQUOTE", "TD", "TH", "DT", "DD",
      "FIGCAPTION", "CAPTION", "LABEL", "LEGEND", "SUMMARY",
      "A", "BUTTON"
    ]);

    for (const el of nodes) {
      if (el.dataset.lemonPageBound === activePageMode) {
        selectedSet.add(el);
        continue;
      }
      if (el.closest(BLOCK_SKIP_ANCESTOR)) continue;
      if (el.isContentEditable) continue;
      if (el.offsetParent === null && getComputedStyle(el).position !== "fixed") continue;

      // Skip if an ancestor is already selected to prevent duplicate translations
      let ancestorSelected = false;
      let p = el.parentElement;
      while (p && p !== document.body) {
        if (selectedSet.has(p)) {
          ancestorSelected = true;
          break;
        }
        p = p.parentElement;
      }
      if (ancestorSelected) continue;

      const tag = el.tagName;
      const isTweet = el.getAttribute("data-testid") === "tweetText";

      if (!isTweet) {
        // For generic DIV / SPAN, only pick leaf-like elements that directly contain text
        if (tag === "DIV" || tag === "SPAN") {
          if (!hasDirectMeaningfulText(el)) continue;
          // Skip if it contains block-level children that will be handled individually
          if (el.querySelector("p, h1, h2, h3, h4, h5, h6, li, blockquote, table, form, div, section, article")) {
            continue;
          }
        } else if (tag === "LI" || tag === "TD" || tag === "TH") {
          // If <li>/<td> wraps a <p>/<h1>/<div>/<a> with all its text, let the inner element handle it
          if (el.querySelector("p, h1, h2, h3, h4, h5, h6, div, a, button, label") && !hasDirectMeaningfulText(el)) {
            continue;
          }
        } else if (tag === "A" || tag === "BUTTON") {
          if (el.querySelector("p, h1, h2, h3, h4, h5, h6, div") && !hasDirectMeaningfulText(el)) {
            continue;
          }
        } else if (SEMANTIC_BLOCKS.has(tag)) {
          if (el.querySelector("p, h1, h2, h3, h4, h5, h6, li, blockquote, table")) {
            continue;
          }
        }
      }

      const text = extractCleanBlockText(el);
      if (text.length < 2 || text.length > 1800) continue;
      if (/^[\d\s.,:%$€£¥+\-*/=<>()[\]{}|\\/_@#!?~`^&]+$/.test(text)) continue;
      if (/^https?:\/\/\S+$/i.test(text)) continue;
      if (/^\S+@\S+\.\S+$/.test(text)) continue; // skip email addresses
      if (/^[A-Z]{2,3}$/.test(text)) continue; // skip short language/country codes like ZH, EN, HK
      if (isAlreadyInTargetLang(text, targetLang)) continue;

      selectedSet.add(el);
      result.push({ el, text });
    }
    return result;
  }

  function isCompactNavOrButton(el) {
    if (el.tagName === "BUTTON") return true;
    if (el.closest("header, nav")) return true;
    return false;
  }

  function replaceElementTextPreservingIcons(el, newText) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    const textNodes = [];
    let n;
    while ((n = walker.nextNode())) {
      if (n.nodeValue && n.nodeValue.trim().length > 0) {
        textNodes.push(n);
      }
    }
    if (textNodes.length === 0) {
      el.textContent = newText;
      return;
    }
    textNodes[0].nodeValue = newText;
    for (let i = 1; i < textNodes.length; i++) {
      textNodes[i].nodeValue = "";
    }
  }

  function wrapTextNodeWithCompactBilingual(el, origText, translatedText) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    let targetNode = null;
    let n;
    while ((n = walker.nextNode())) {
      if (n.nodeValue && n.nodeValue.trim().length > 0) {
        targetNode = n;
        break;
      }
    }
    if (!targetNode || !targetNode.parentNode) return false;

    const pair = document.createElement("span");
    pair.className = "lemon-compact-pair";
    const origSpan = document.createElement("span");
    origSpan.className = "lemon-compact-orig";
    origSpan.textContent = targetNode.nodeValue.trim();
    const transSpan = document.createElement("span");
    transSpan.className = "lemon-compact-trans";
    transSpan.textContent = translatedText;
    pair.appendChild(origSpan);
    pair.appendChild(transSpan);

    targetNode.parentNode.replaceChild(pair, targetNode);
    return true;
  }

  function applyTranslationToBlock(el, origText, translatedText, mode) {
    if (!translatedText || !el.isConnected) return;
    // Skip if translation is identical to original (e.g. brand names, emails)
    if (translatedText.trim().toLowerCase() === origText.trim().toLowerCase()) {
      const stale = el.querySelector(":scope > .lemon-page-trans-loading");
      if (stale) stale.remove();
      return;
    }

    if (mode === "replace") {
      if (!blockOrigHtmlMap.has(el)) {
        blockOrigHtmlMap.set(el, el.innerHTML);
      }
      replaceElementTextPreservingIcons(el, translatedText);
      el.dataset.lemonPageBound = "replace";
      trackedBlocks.add(el);
    } else if (mode === "bilingual") {
      // For header/nav/button/flex/inline elements, stack original + smaller translation vertically
      // right on the text node so both languages are ALWAYS shown without widening horizontal navbars!
      if (isCompactNavOrButton(el) || shouldUseInlineBilingual(el, origText)) {
        if (!blockOrigHtmlMap.has(el)) {
          blockOrigHtmlMap.set(el, el.innerHTML);
        }
        const ok = wrapTextNodeWithCompactBilingual(el, origText, translatedText);
        if (ok) {
          el.dataset.lemonPageBound = "bilingual";
          trackedBlocks.add(el);
          return;
        }
      }

      let transEl = el.querySelector(":scope > .lemon-page-trans-block");
      if (!transEl) {
        transEl = document.createElement("span");
        el.appendChild(transEl);
      }
      transEl.className = "lemon-page-trans-block";
      transEl.textContent = translatedText;
      el.dataset.lemonPageBound = "bilingual";
      trackedBlocks.add(el);
    }
  }

  function enqueueBlockForBatch(el, origText, targetLang, mode) {
    const cacheKey = `${targetLang}::${origText}`;
    if (pageTransCache.has(cacheKey)) {
      applyTranslationToBlock(el, origText, pageTransCache.get(cacheKey), mode);
      return;
    }

    if (mode === "bilingual" && !shouldUseInlineBilingual(el, origText)) {
      let transEl = el.querySelector(":scope > .lemon-page-trans-block");
      if (!transEl) {
        transEl = document.createElement("span");
        transEl.className = "lemon-page-trans-block lemon-page-trans-loading";
        transEl.textContent = "...";
        el.appendChild(transEl);
        trackedBlocks.add(el);
      }
    }

    batchQueue.push({ el, origText, targetLang, mode, cacheKey });
    if (batchFlushTimer) clearTimeout(batchFlushTimer);
    batchFlushTimer = setTimeout(flushBatchQueue, 90);
  }

  async function flushBatchQueue() {
    batchFlushTimer = null;
    if (!isPageTranslating || batchQueue.length === 0) return;

    const currentItems = batchQueue.splice(0, batchQueue.length);
    // Split into chunks of max 8 items or 1100 chars
    const chunks = [];
    let chunk = [];
    let charSum = 0;
    for (const item of currentItems) {
      if (chunk.length >= 8 || (chunk.length > 0 && charSum + item.origText.length > 1100)) {
        chunks.push(chunk);
        chunk = [];
        charSum = 0;
      }
      chunk.push(item);
      charSum += item.origText.length;
    }
    if (chunk.length > 0) chunks.push(chunk);

    for (const group of chunks) {
      if (!isPageTranslating) break;
      const targetLang = group[0].targetLang;
      const texts = group.map((g) => g.origText);
      try {
        const translations = await sendBatchTranslateRequest(texts, targetLang);
        group.forEach((item, idx) => {
          const translated = translations[idx];
          if (translated) {
            pageTransCache.set(item.cacheKey, translated);
            if (isPageTranslating && activePageMode === item.mode) {
              applyTranslationToBlock(item.el, item.origText, translated, item.mode);
            }
          }
        });
      } catch {
        // Remove loading indicator on failure
        group.forEach((item) => {
          const loadingEl = item.el.querySelector(":scope > .lemon-page-trans-loading");
          if (loadingEl) loadingEl.remove();
        });
      }
    }
  }

  function showHoverCardForBadge(badge, origText, targetLang) {
    if (hoverHideTimer) {
      clearTimeout(hoverHideTimer);
      hoverHideTimer = null;
    }

    const r = badge.getBoundingClientRect();
    const cacheKey = `${targetLang}::${origText}`;

    const renderCard = (contentHtml) => {
      ensureHostOnTop(true);
      hoverCard.innerHTML = `<div class="qt-hover-card-head"><span>🍋 ${escapeHtml(t.brandName)}</span><span>${escapeHtml(LANG_LABEL_MAP[targetLang] || targetLang)}</span></div>${contentHtml}`;
      hoverCard.style.display = "flex";
      const cardRect = hoverCard.getBoundingClientRect();
      const pos = clampPosition(r.left, r.bottom + 8, cardRect.width, cardRect.height);
      hoverCard.style.left = `${pos.x}px`;
      hoverCard.style.top = `${pos.y}px`;
    };

    if (pageTransCache.has(cacheKey)) {
      renderCard(`<div class="qt-hover-card-text">${escapeHtml(pageTransCache.get(cacheKey))}</div>`);
      return;
    }

    renderCard(`<div class="qt-loading"><div class="qt-spinner"></div><span>${escapeHtml(t.translating)}</span></div>`);
    sendBatchTranslateRequest([origText], targetLang)
      .then((arr) => {
        const translated = arr?.[0] || "";
        if (translated) {
          pageTransCache.set(cacheKey, translated);
          if (hoverCard.style.display === "flex") {
            renderCard(`<div class="qt-hover-card-text">${escapeHtml(translated)}</div>`);
          }
        }
      })
      .catch((err) => {
        if (hoverCard.style.display === "flex") {
          renderCard(`<div class="qt-error">${escapeHtml(err?.message || t.failed)}</div>`);
        }
      });
  }

  function scheduleHideHoverCard() {
    if (hoverHideTimer) clearTimeout(hoverHideTimer);
    hoverHideTimer = setTimeout(() => {
      hoverCard.style.display = "none";
      wordHighlightEl.style.display = "none";
      lastHoveredWordKey = "";
      hoverHideTimer = null;
    }, 220);
  }

  hoverCard.addEventListener("mouseenter", () => {
    if (hoverHideTimer) {
      clearTimeout(hoverHideTimer);
      hoverHideTimer = null;
    }
  });
  hoverCard.addEventListener("mouseleave", scheduleHideHoverCard);

  // ==================== Mode 4: Hover-Word Lookup (with Teaching) ====================
  const wordHoverCache = new Map();
  let wordHoverTimer = null;
  let lastHoveredWordKey = "";
  let wordHoverListenerBound = false;
  let lastPointerX = -1;
  let lastPointerY = -1;

  function getWordAtPoint(x, y) {
    if (!document.caretRangeFromPoint) return null;
    const range = document.caretRangeFromPoint(x, y);
    if (!range || !range.startContainer || range.startContainer.nodeType !== Node.TEXT_NODE) {
      return null;
    }
    const textNode = range.startContainer;
    const parentEl = textNode.parentElement;
    if (!parentEl || parentEl.closest(BLOCK_SKIP_ANCESTOR) || parentEl.isContentEditable) {
      return null;
    }

    const str = textNode.nodeValue || "";
    const offset = range.startOffset;
    if (!str || offset > str.length) return null;

    // Match English word around cursor (letters, hyphen, apostrophe)
    const isWordChar = (ch) => /[a-zA-Z'-]/.test(ch);
    let idx = offset;
    if (idx === str.length || !isWordChar(str[idx])) {
      if (idx > 0 && isWordChar(str[idx - 1])) {
        idx = idx - 1;
      } else {
        return null;
      }
    }

    let start = idx;
    let end = idx;
    while (start > 0 && isWordChar(str[start - 1])) start--;
    while (end < str.length && isWordChar(str[end])) end++;

    const rawWord = str.slice(start, end).replace(/^['-]+|['-]+$/g, "");
    if (!rawWord || rawWord.length < 2 || rawWord.length > 36 || !/[a-zA-Z]/.test(rawWord)) {
      return null;
    }

    const wordRange = document.createRange();
    wordRange.setStart(textNode, start);
    wordRange.setEnd(textNode, end);
    const rect = wordRange.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return null;

    // Verify cursor is actually near this word's bounding box (not empty margin)
    const pad = 6;
    if (x < rect.left - pad || x > rect.right + pad || y < rect.top - pad || y > rect.bottom + pad) {
      return null;
    }

    return { word: rawWord, rect };
  }

  function buildHoverWordBodyHtml(word, res) {
    let html = `
      <div class="qt-hover-word-top">
        <span class="qt-hover-word-title">${escapeHtml(word)}</span>
        <div class="qt-hover-word-actions">
          <button class="qt-btn qt-hw-speak" title="${escapeHtml(t.speakTitle)}">${ICONS.speak}</button>
          <button class="qt-btn qt-hw-fav" title="${escapeHtml(t.favAddTitle)}">${ICONS.heartOutline}</button>
        </div>
      </div>
      <div class="qt-result" style="font-size:14px">${escapeHtml(res.translatedText)}</div>
    `;

    if (res.phonetic) {
      html += `<div class="qt-phonetic" style="margin-top:0">/${escapeHtml(res.phonetic)}/</div>`;
    }

    if (Array.isArray(res.slang) && res.slang.length > 0 && settings.enabledSlangDecoder !== false) {
      html += `<div class="qt-slang" style="margin-top:4px">` +
        `<div class="qt-slang-title">🔍 ${escapeHtml(t.slangTitle)}</div>` +
        res.slang.map((s) =>
          `<div class="qt-slang-item"><div class="qt-slang-head"><span class="qt-slang-term">${escapeHtml(s.term)}</span><span class="qt-slang-expand">${escapeHtml(s.expand)}</span></div><div class="qt-slang-meaning">${escapeHtml(s.meaning)}</div></div>`
        ).join("") +
        `</div>`;
    }

    if (res.explanation) {
      const exp = res.explanation;
      const hasKw = Array.isArray(exp.keywords) && exp.keywords.length > 0;
      const hasAlts = Array.isArray(exp.alternatives) && exp.alternatives.length > 0;
      if (exp.note || hasKw || hasAlts || exp.example) {
        html += `<div class="qt-explain" style="margin-top:4px">`;
        if (exp.note) {
          html += `<div class="qt-explain-section"><div class="qt-explain-title">${escapeHtml(t.explainTitle)}</div><div class="qt-explain-note">${escapeHtml(exp.note)}</div></div>`;
        }
        if (hasKw) {
          html += `<div class="qt-explain-section"><div class="qt-explain-title">${escapeHtml(t.vocabLabel)}</div><div class="qt-explain-kw">` +
            exp.keywords.map((k) => `<div class="qt-kw-item"><span class="qt-kw-word">${escapeHtml(k.word)}</span><span class="qt-kw-meaning">${escapeHtml(k.meaning)}</span></div>`).join("") +
            `</div></div>`;
        }
        if (hasAlts) {
          html += `<div class="qt-explain-section"><div class="qt-explain-title">${escapeHtml(t.altLabel)}</div><div class="qt-alt-list">` +
            exp.alternatives.map((a) => `<div class="qt-alt-item">${escapeHtml(a)}</div>`).join("") +
            `</div></div>`;
        }
        if (exp.example) {
          html += `<div class="qt-explain-section"><div class="qt-explain-title">${escapeHtml(t.exampleLabel)}</div><div class="qt-explain-example">${escapeHtml(exp.example)}</div></div>`;
        }
        html += `</div>`;
      }
    }
    return html;
  }

  function showHoverWordCard(word, rect) {
    if (hoverHideTimer) {
      clearTimeout(hoverHideTimer);
      hoverHideTimer = null;
    }

    const targetLang = settings.selectionTargetLang || SYSTEM_TARGET_LANG;
    const cacheKey = `${targetLang}::${word.toLowerCase()}`;

    ensureHostOnTop(true);
    wordHighlightEl.style.left = `${rect.left - 2}px`;
    wordHighlightEl.style.top = `${rect.top - 1}px`;
    wordHighlightEl.style.width = `${rect.width + 4}px`;
    wordHighlightEl.style.height = `${rect.height + 2}px`;
    wordHighlightEl.style.display = "block";

    const mountContent = (html, resForActions = null) => {
      hoverCard.innerHTML = html;
      hoverCard.style.display = "flex";
      const cardRect = hoverCard.getBoundingClientRect();
      const pos = clampPosition(rect.left, rect.bottom + 8, cardRect.width, cardRect.height);
      hoverCard.style.left = `${pos.x}px`;
      hoverCard.style.top = `${pos.y}px`;

      if (resForActions) {
        const hwSpeak = hoverCard.querySelector(".qt-hw-speak");
        const hwFav = hoverCard.querySelector(".qt-hw-fav");
        if (hwSpeak) {
          hwSpeak.addEventListener("click", (e) => {
            e.stopPropagation();
            if (!window.speechSynthesis) return;
            window.speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(word);
            u.lang = "en-US";
            window.speechSynthesis.speak(u);
          });
        }
        if (hwFav) {
          const favTargetLang = resForActions.targetLang || targetLang;
          const applyHwFavState = (isFav) => {
            hwFav.classList.toggle("qt-favorited", isFav);
            hwFav.innerHTML = isFav ? ICONS.heartFilled : ICONS.heartOutline;
            hwFav.title = isFav ? t.favRemoveTitle : t.favAddTitle;
            hwFav.setAttribute("aria-label", hwFav.title);
          };

          try {
            chrome.runtime.sendMessage({ type: "GET_FAVORITES" }, (resp) => {
              if (chrome.runtime.lastError || !resp?.ok || !Array.isArray(resp.data)) return;
              const key = `${(word || "").trim().toLowerCase()}__${favTargetLang || ""}`;
              const exists = resp.data.some(
                (f) => `${(f.source || "").trim().toLowerCase()}__${f.targetLang || ""}` === key
              );
              if (hwFav.isConnected) {
                applyHwFavState(exists);
              }
            });
          } catch {
            // ignore
          }

          hwFav.addEventListener("click", (e) => {
            e.stopPropagation();
            if (!isExtensionContextValid()) {
              showToast(t.disconnected, { duration: 2600 });
              return;
            }
            try {
              chrome.runtime.sendMessage({
                type: "TOGGLE_FAVORITE",
                payload: {
                  source: word,
                  translation: resForActions.translatedText,
                  phonetic: resForActions.phonetic || "",
                  explanation: resForActions.explanation || null,
                  explanationSummary: buildExplanationSummary(resForActions.explanation),
                  sourceLang: resForActions.detectedLang || "en",
                  targetLang: favTargetLang
                }
              }, (resp) => {
                if (chrome.runtime.lastError || !resp?.ok) return;
                applyHwFavState(Boolean(resp.data?.favorited));
              });
            } catch {
              showToast(t.disconnected, { duration: 2600 });
            }
          });
        }
      }
    };

    if (wordHoverCache.has(cacheKey)) {
      const cached = wordHoverCache.get(cacheKey);
      mountContent(buildHoverWordBodyHtml(word, cached), cached);
      return;
    }

    mountContent(`
      <div class="qt-hover-word-top"><span class="qt-hover-word-title">${escapeHtml(word)}</span></div>
      <div class="qt-loading"><div class="qt-spinner"></div><span>${escapeHtml(t.translating)}</span></div>
    `);

    const pageContext = `${window.location.hostname || ""} ${(document.title || "").slice(0, 60)}`.trim();
    sendTranslateRequest({
      text: word,
      sourceLang: "auto",
      targetLang,
      smartSwap: true,
      includeExplanation: true,
      pageContext
    })
      .then((res) => {
        wordHoverCache.set(cacheKey, res);
        if (isPageTranslating && activePageMode === "hover-word" && lastHoveredWordKey === cacheKey) {
          mountContent(buildHoverWordBodyHtml(word, res), res);
        }
      })
      .catch((err) => {
        if (isPageTranslating && activePageMode === "hover-word" && lastHoveredWordKey === cacheKey) {
          mountContent(`<div class="qt-hover-word-top"><span class="qt-hover-word-title">${escapeHtml(word)}</span></div><div class="qt-error">${escapeHtml(err?.message || t.failed)}</div>`);
        }
      });
  }

  function triggerWordHoverAt(x, y) {
    if (!isPageTranslating || activePageMode !== "hover-word") return;
    if (x < 0 || y < 0) return;
    const hit = getWordAtPoint(x, y);
    if (!hit) {
      if (hoverCard.style.display === "flex") {
        scheduleHideHoverCard();
      }
      return;
    }
    const targetLang = settings.selectionTargetLang || SYSTEM_TARGET_LANG;
    const key = `${targetLang}::${hit.word.toLowerCase()}`;
    if (key === lastHoveredWordKey && hoverCard.style.display === "flex") {
      if (hoverHideTimer) {
        clearTimeout(hoverHideTimer);
        hoverHideTimer = null;
      }
      return;
    }
    lastHoveredWordKey = key;
    showHoverWordCard(hit.word, hit.rect);
  }

  function handleWordHoverMouseMove(e) {
    if (!isPageTranslating || activePageMode !== "hover-word") return;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    if (e.composedPath().includes(host)) return;

    // Only trigger when holding Ctrl (or Command on macOS) to save tokens & prevent accidental popups
    if (!e.ctrlKey && !e.metaKey) {
      if (wordHoverTimer) {
        clearTimeout(wordHoverTimer);
        wordHoverTimer = null;
      }
      if (hoverCard.style.display === "flex" && !hoverHideTimer) {
        const wr = wordHighlightEl.getBoundingClientRect();
        const onWord = e.clientX >= wr.left - 8 && e.clientX <= wr.right + 8 && e.clientY >= wr.top - 8 && e.clientY <= wr.bottom + 8;
        if (!onWord) {
          scheduleHideHoverCard();
        }
      }
      return;
    }

    if (wordHoverTimer) clearTimeout(wordHoverTimer);
    const x = e.clientX;
    const y = e.clientY;
    wordHoverTimer = setTimeout(() => {
      wordHoverTimer = null;
      triggerWordHoverAt(x, y);
    }, 140);
  }

  function handleWordHoverKeyDown(e) {
    if (!isPageTranslating || activePageMode !== "hover-word") return;
    if (e.repeat) return;
    if (e.key === "Control" || e.key === "Meta") {
      // If pointer is already resting on a word, look it up immediately upon pressing Ctrl
      if (lastPointerX >= 0 && lastPointerY >= 0) {
        triggerWordHoverAt(lastPointerX, lastPointerY);
      }
    }
  }

  function attachHoverBadgeToBlock(el, origText, targetLang) {
    if (el.querySelector(":scope > .lemon-hover-badge")) return;
    const badge = document.createElement("span");
    badge.className = "lemon-hover-badge";
    badge.setAttribute("role", "button");
    badge.title = t.triggerTitle;
    badge.innerHTML = ICONS.translateBadge;

    badge.addEventListener("mouseenter", () => showHoverCardForBadge(badge, origText, targetLang));
    badge.addEventListener("mouseleave", scheduleHideHoverCard);
    badge.addEventListener("click", (e) => {
      e.stopPropagation();
      e.preventDefault();
      showHoverCardForBadge(badge, origText, targetLang);
    });

    el.appendChild(badge);
    el.dataset.lemonPageBound = "hover-icon";
    trackedBlocks.add(el);
  }

  function scanAndApplyPageTranslation() {
    if (!isPageTranslating) return;
    if (activePageMode === "hover-word") {
      if (!wordHoverListenerBound) {
        document.addEventListener("mousemove", handleWordHoverMouseMove, { passive: true });
        document.addEventListener("keydown", handleWordHoverKeyDown, { passive: true });
        wordHoverListenerBound = true;
      }
      return;
    }
    const targetLang = settings.selectionTargetLang || SYSTEM_TARGET_LANG;
    const blocks = collectTranslatableBlocks(targetLang);

    if (activePageMode === "hover-icon") {
      for (const { el, text } of blocks) {
        attachHoverBadgeToBlock(el, text, targetLang);
      }
      return;
    }

    if (!pageIntersectionObserver) {
      pageIntersectionObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target;
          pageIntersectionObserver.unobserve(el);
          const text = el.dataset.lemonOrigText;
          if (text && isPageTranslating) {
            enqueueBlockForBatch(el, text, targetLang, activePageMode);
          }
        }
      }, { rootMargin: "220px 0px" });
    }

    for (const { el, text } of blocks) {
      el.dataset.lemonOrigText = text;
      el.dataset.lemonPageBound = activePageMode;
      pageIntersectionObserver.observe(el);
    }
  }

  function clearPageTranslationArtifacts() {
    if (pageIntersectionObserver) {
      pageIntersectionObserver.disconnect();
      pageIntersectionObserver = null;
    }
    if (pageMutationObserver) {
      pageMutationObserver.disconnect();
      pageMutationObserver = null;
    }
    if (batchFlushTimer) {
      clearTimeout(batchFlushTimer);
      batchFlushTimer = null;
    }
    if (wordHoverTimer) {
      clearTimeout(wordHoverTimer);
      wordHoverTimer = null;
    }
    if (wordHoverListenerBound) {
      document.removeEventListener("mousemove", handleWordHoverMouseMove);
      document.removeEventListener("keydown", handleWordHoverKeyDown);
      wordHoverListenerBound = false;
    }
    batchQueue = [];
    lastHoveredWordKey = "";
    hoverCard.style.display = "none";
    wordHighlightEl.style.display = "none";

    for (const el of trackedBlocks) {
      if (el.isConnected) {
        if (blockOrigHtmlMap.has(el)) {
          el.innerHTML = blockOrigHtmlMap.get(el);
          blockOrigHtmlMap.delete(el);
        }
        if (el.dataset.lemonAddedTitle === "1") {
          el.removeAttribute("title");
          delete el.dataset.lemonAddedTitle;
        }
        el.querySelectorAll(":scope > .lemon-page-trans-block, :scope > .lemon-page-trans-inline, :scope > .lemon-hover-badge").forEach((n) => n.remove());
      }
      delete el.dataset.lemonPageBound;
      delete el.dataset.lemonOrigText;
    }
    trackedBlocks.clear();

    // Also clear any observed-but-not-yet-translated elements
    document.querySelectorAll("[data-lemon-page-bound]").forEach((el) => {
      delete el.dataset.lemonPageBound;
      delete el.dataset.lemonOrigText;
    });
  }

  function startPageTranslation(mode) {
    clearPageTranslationArtifacts();
    ensurePageTranslateStyle();
    activePageMode = mode || settings.pageTranslateMode || "bilingual";
    isPageTranslating = true;
    updatePageFabLabels();
    scanAndApplyPageTranslation();

    // Watch dynamic SPA additions (e.g. X/Twitter infinite scroll)
    pageMutationObserver = new MutationObserver(() => {
      if (!isPageTranslating) return;
      if (mutationThrottleTimer) return;
      mutationThrottleTimer = setTimeout(() => {
        mutationThrottleTimer = null;
        scanAndApplyPageTranslation();
      }, 700);
    });
    pageMutationObserver.observe(document.body, { childList: true, subtree: true });
    showToast(activePageMode === "hover-word" ? t.hoverWordActiveToast : t.pageActiveToast, { duration: 2600 });
  }

  function stopPageTranslation() {
    isPageTranslating = false;
    clearPageTranslationArtifacts();
    updatePageFabLabels();
    showToast(t.pageRestoredToast, { duration: 1800 });
  }

  function handleExternalModeChange(newMode) {
    if (!newMode) return;
    activePageMode = newMode;
    updatePageFabLabels();
    if (isPageTranslating) {
      startPageTranslation(newMode);
    }
  }
})();
