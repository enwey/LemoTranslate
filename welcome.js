// Lemon Translate Welcome Page Script

function detectLocale() {
  try {
    const raw = (chrome.i18n?.getUILanguage?.() || navigator.language || "").toLowerCase();
    if (raw.startsWith("zh-tw") || raw.startsWith("zh-hk") || raw.startsWith("zh-mo") || raw.includes("hant")) {
      return "zh-TW";
    }
    if (raw.startsWith("en")) return "en";
    return "zh-CN";
  } catch {
    return "zh-CN";
  }
}

// Exact same flat SVG icons used inside Lemon Translate (content.js / popup.html)
const TOOL_ICONS = {
  camera: `<span class="ui-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg></span>`,
  heart: `<span class="ui-icon heart" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg></span>`,
  settings: `<span class="ui-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg></span>`,
  sparkle: `<span class="ui-icon sparkle" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 3l.7 1.8L21.5 5.5l-1.8.7L19 8l-.7-1.8-1.8-.7 1.8-.7L19 3z"/></svg></span>`,
  lemon: `<img class="ui-lemon-inline" src="icons/icon48.png" alt="" />`
};

const I18N = {
  "zh-CN": {
    pageTitle: "欢迎使用 柠檬翻译",
    heroTitle: "欢迎使用 柠檬翻译",
    heroSub: "懂语境、解黑话、会教学的浏览器翻译插件 —— 默认免费，装好就能用",
    btnSettings: "打开插件设置",
    btnConfigGuide: "查看大模型省流配置",
    usageTitle: "4 个核心用法，1 分钟上手",
    u1Title: "划词翻译 & 双击秒查",
    u1Desc: `在网页选中任意文字，点击弹出的小柠檬即可查看译文、词句讲解、潜台词雷达与黑话解密；<strong>双击英文单词</strong>会秒弹迷你气泡，点 ${TOOL_ICONS.camera} 还能拍高颜值分享卡。`,
    u2Title: "整页翻译（4 种模式）",
    u2Desc: "点击页面边缘可拖动的小柠檬球（拖到左右边缘会自动半身贴边偷看），点下方小箭头可自由切换：<strong>纯译文 / 原文+译文 / 右侧图标悬停 / Ctrl+悬停查词</strong>。",
    u3Title: "输入框打字秒变英文",
    u3Desc: `在邮件、GitHub、Discord 等任意输入框打中文后，<strong>连按 3 次空格键</strong> 或按 <strong>Alt + T</strong> 立刻就地翻成英文，还能一键切换 职场 / 口语 / ${TOOL_ICONS.lemon}微酸 3 种语气（Alt + Z 还原）。`,
    u4Title: "收藏 & 无痛复习",
    u4Desc: `点 ${TOOL_ICONS.heart} 收藏词句后，刷中文网页时会自动悄悄「反向偷换词」帮你复习；打开插件弹窗还有每日随机抽句回顾，攒维他命 C 解锁小柠檬专属配件。`,
    configTitle: "翻译引擎配置指南（免费 vs 大模型）",
    badgeFree: "默认已开启 · 0 配置",
    c1Title: "方案 A：免费开箱即用（推荐日常）",
    c1Desc: "默认使用免费有道翻译（自动预展开常见缩写）+ Google / MyMemory 备援，无需注册账号、无需填写任何 API Key，安装完刷新网页即可直接使用。",
    badgeAi: "进阶地道 · 智慧省 Token",
    c2Title: "方案 B：填入自己的大模型 Key（读推特/长文超顺畅）",
    c2s1: `点击上方「打开插件设置」（或翻译卡片右下角 ${TOOL_ICONS.settings} 设置按钮）。`,
    c2s2: "在「翻译引擎」选择 <strong>OpenAI 兼容 API</strong>，点一下 <strong>DeepSeek / Gemini / Groq / 硅基流动 / OpenAI</strong> 快捷按钮，自动填好接口地址与模型名。",
    c2s3: `粘贴你的 API Key 即可生效。默认开启 <strong>「智慧省 Token」</strong>：普通句子依然走免费有道（0 消耗），遇到黑话/潜台词或点击卡片 ${TOOL_ICONS.sparkle} 按钮时才调用大模型。`,
    pinTip: "<strong>小贴士：</strong>点击浏览器右上角的「扩展程序」图标，把 <strong>柠檬翻译</strong> 固定（Pin）到工具栏，随时打开收藏夹与设置更方便。已打开的旧网页刷新一次即可生效！"
  },
  "zh-TW": {
    pageTitle: "歡迎使用 檸檬翻譯",
    heroTitle: "歡迎使用 檸檬翻譯",
    heroSub: "懂語境、解黑話、會教學的瀏覽器翻譯插件 —— 預設免費，裝好就能用",
    btnSettings: "開啟插件設定",
    btnConfigGuide: "查看大模型省流配置",
    usageTitle: "4 個核心用法，1 分鐘上手",
    u1Title: "劃詞翻譯 & 雙擊秒查",
    u1Desc: `在網頁選中任意文字，點擊彈出的小檸檬即可查看譯文、詞句講解、潛台詞雷達與黑話解密；<strong>雙擊英文單字</strong>會秒彈迷你氣泡，點 ${TOOL_ICONS.camera} 還能拍高顏值分享卡。`,
    u2Title: "整頁翻譯（4 種模式）",
    u2Desc: "點擊頁面邊緣可拖動的小檸檬球（拖到左右邊緣會自動半身貼邊偷看），點下方小箭頭可自由切換：<strong>純譯文 / 原文+譯文 / 右側圖標懸停 / Ctrl+懸停查詞</strong>。",
    u3Title: "輸入框打字秒變英文",
    u3Desc: `在郵件、GitHub、Discord 等任意輸入框打中文後，<strong>連按 3 次空白鍵</strong> 或按 <strong>Alt + T</strong> 立刻就地翻成英文，還能一鍵切換 職場 / 口語 / ${TOOL_ICONS.lemon}微酸 3 種語氣（Alt + Z 還原）。`,
    u4Title: "收藏 & 無痛複習",
    u4Desc: `點 ${TOOL_ICONS.heart} 收藏詞句後，刷中文網頁時會自動悄悄「反向偷換詞」幫你複習；打開插件彈窗還有每日隨機抽句回顧，攢維他命 C 解鎖小檸檬專屬配件。`,
    configTitle: "翻譯引擎配置指南（免費 vs 大模型）",
    badgeFree: "預設已開啟 · 0 配置",
    c1Title: "方案 A：免費開箱即用（推薦日常）",
    c1Desc: "預設使用免費有道翻譯（自動預展開常見縮寫）+ Google / MyMemory 備援，無須註冊帳號、無須填寫任何 API Key，安裝完重新整理網頁即可直接使用。",
    badgeAi: "進階地道 · 智慧省 Token",
    c2Title: "方案 B：填入自己的大模型 Key（讀推特/長文超順暢）",
    c2s1: `點擊上方「開啟插件設定」（或翻譯卡片右下角 ${TOOL_ICONS.settings} 設定按鈕）。`,
    c2s2: "在「翻譯引擎」選擇 <strong>OpenAI 相容 API</strong>，點一下 <strong>DeepSeek / Gemini / Groq / 矽基流動 / OpenAI</strong> 快捷按鈕，自動填好介面網址與模型名。",
    c2s3: `貼上你的 API Key 即可生效。預設開啟 <strong>「智慧省 Token」</strong>：普通句子依然走免費有道（0 消耗），遇到黑話/潛台詞或點擊卡片 ${TOOL_ICONS.sparkle} 按鈕時才呼叫大模型。`,
    pinTip: "<strong>小貼士：</strong>點擊瀏覽器右上角的「擴充功能」圖標，把 <strong>檸檬翻譯</strong> 釘選（Pin）到工具列，隨時打開收藏夾與設定更方便。已開啟的舊網頁重新整理一次即可生效！"
  },
  "en": {
    pageTitle: "Welcome to Lemon Translate",
    heroTitle: "Welcome to Lemon Translate",
    heroSub: "Context-aware, slang-decoding browser translator with study notes — free out of the box.",
    btnSettings: "Open Settings",
    btnConfigGuide: "AI Engine Setup Guide",
    usageTitle: "4 Core Features in 1 Minute",
    u1Title: "Select & Double-Click Lookup",
    u1Desc: `Highlight any text and click the floating lemon for translations, study notes, subtext radar, and slang decoding. <strong>Double-click any English word</strong> for an instant mini bubble, or click ${TOOL_ICONS.camera} to copy a shareable card.`,
    u2Title: "Full-Page Translate (4 Modes)",
    u2Desc: "Click the draggable lemon button on the edge of the page (it peeks from the edge when docked). Switch between <strong>Translated Only / Bilingual / Hover Icon / Ctrl+Hover Word</strong>.",
    u3Title: "In-Page Input Translate + 3 Tones",
    u3Desc: `Type in any webpage input box and press <strong>Space × 3</strong> or <strong>Alt + T</strong> to translate in-place, then switch between Formal / Casual / ${TOOL_ICONS.lemon}Spicy tones (Alt + Z to undo).`,
    u4Title: "Favorites & Effortless Review",
    u4Desc: `Save words with ${TOOL_ICONS.heart} to review via daily random quizzes in the popup and subtle reverse word-swaps on Chinese pages, while earning Vitamin C drops to unlock cute lemon accessories.`,
    configTitle: "Engine Setup (Free vs Your Own AI Key)",
    badgeFree: "Enabled by Default · Zero Setup",
    c1Title: "Option A: Free Out of the Box",
    c1Desc: "Works immediately with free engines + acronym pre-expansion and automatic fallback. No account or API key needed — just refresh open tabs and start translating.",
    badgeAi: "Optional · Smart Token-Saver",
    c2Title: "Option B: Bring Your Own AI Key (DeepSeek / Gemini / Groq / OpenAI)",
    c2s1: `Click 'Open Settings' above (or the ${TOOL_ICONS.settings} settings icon on any translation card).`,
    c2s2: "Choose <strong>OpenAI-Compatible API</strong> and click a 1-click preset (<strong>DeepSeek / Gemini / Groq / SiliconFlow / OpenAI</strong>) to auto-fill the endpoint and model.",
    c2s3: `Paste your API Key. <strong>Smart Token-Saver</strong> stays ON by default: simple text uses free engines (0 tokens), while slang, subtext, or clicking ${TOOL_ICONS.sparkle} uses your AI model.`,
    pinTip: "<strong>Tip:</strong> Click the Extensions icon in your browser toolbar and <strong>Pin Lemon Translate</strong> for quick access to Favorites, Random Review, and Settings. Refresh existing tabs to activate!"
  }
};

const locale = detectLocale();
const dict = I18N[locale] || I18N["zh-CN"];
document.documentElement.lang = locale;
document.title = dict.pageTitle;

document.querySelectorAll("[data-i18n]").forEach((el) => {
  const key = el.getAttribute("data-i18n");
  if (key && dict[key]) {
    el.innerHTML = dict[key];
  }
});

document.getElementById("openSettingsBtn").addEventListener("click", () => {
  if (chrome.runtime?.openOptionsPage) {
    chrome.runtime.openOptionsPage();
  } else {
    window.location.href = "popup.html?tab=settings";
  }
});
