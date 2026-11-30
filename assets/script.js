(function () {
  "use strict";

  /* =========================================================================
     1. EMBEDDED FALLBACK REGISTRY (Used only when file:// blocks fetch)
     ========================================================================= */
  const DEFAULT_REGISTRY = {
    schemaVersion: 1,
    organization: "International Center for Strategic Studies (ICSS)",
    customDomain: "https://go.icss.ae",
    links: [
      {
        slug: "gulf-policy",
        lang: "en",
        target: "https://icss.ae/digital-media/view/the-role-of-american-institutions-and-research-centers-in-policymaking-regarding-the-arabian-gulf",
        title: "The Role of American Institutions and Research Centers in Policymaking Regarding the Arabian Gulf",
        description: "ICSS Digital Media publication on U.S. institutions and policymaking regarding the Arabian Gulf."
      },
      {
        slug: "سياسة-الخليج",
        lang: "ar",
        target: "https://icss.ae/",
        title: "سياسة الخليج — المركز الدولي للدراسات الاستراتيجية",
        description: "نموذج رابط مختصر عربي — يمكن استبدال رابط الوجهة برابط المقال العربي الفعلي عبر أداة التوليد."
      }
    ]
  };

  /* =========================================================================
     2. IN-MEMORY STATE (No LocalStorage, Cookies, or SessionStorage)
     ========================================================================= */
  const state = {
    uiLang: "en",
    theme: "light",
    wordLength: 2,
    registry: JSON.parse(JSON.stringify(DEFAULT_REGISTRY)),
    registrySource: "embedded",
    baseUrl: "",
    baseUrlConfigured: false,
    en: {
      active: false,
      targetUrl: "",
      title: "",
      section: "",
      extractedTitle: "",
      recommendedSlug: "",
      suggestions: [],
      status: "generated",
      hasConflict: false,
      conflictTarget: ""
    },
    ar: {
      active: false,
      targetUrl: "",
      title: "",
      section: "",
      extractedTitle: "",
      recommendedSlug: "",
      suggestions: [],
      status: "generated",
      hasConflict: false,
      conflictTarget: ""
    },
    generatedPackage: null,
    toastTimer: null
  };

  const RESERVED_SLUGS = new Set([
    "assets", "css", "js", "img", "images", "fonts", ".github", ".git",
    ".well-known", ".nojekyll", "index", "index.html", "generator",
    "generator.html", "redirects", "redirects.json", "readme", "readme.md",
    "cname", "404", "404.html", "robots.txt", "sitemap.xml", "favicon.ico",
    "admin", "api", "login", "static"
  ]);

  /* =========================================================================
     3. BILINGUAL UI TRANSLATIONS
     ========================================================================= */
  const I18N = {
    en: {
      portalTitle: "ICSS Smart Links",
      headerSubtitle: "International Center for Strategic Studies — Public Short Links",
      genTitle: "ICSS Smart URL Generator",
      genSubtitle: "Static GitHub Pages Short Link & Redirect Builder",
      navPortal: "Published Links",
      navGenerator: "URL Generator",
      langToggle: "العربية",
      themeDark: "Dark",
      themeLight: "Light",
      portalHeading: "Published Short Links Directory",
      portalDesc: "Verified static redirect links for ICSS articles, studies, workshops, and publications.",
      openGeneratorBtn: "Open Smart URL Generator",
      portalSearchPlaceholder: "Filter by short name, title, or URL...",
      portalAboutHeading: "How Public Redirects Work",
      portalAboutDesc: "Each short link maps to a static redirect directory hosted on GitHub Pages (or custom domain https://go.icss.ae/) with zero database or local server dependency.",
      socialNote: "Social media preview crawlers do not always follow HTML redirects. Published redirect pages include optional Open Graph metadata for cleaner sharing cards across Facebook, LinkedIn, X, WhatsApp, and Telegram.",
      portalEmpty: "No matching published short links found.",
      portalRegistryLive: "Live registry: {n} links",
      portalRegistryOffline: "Offline preview registry: {n} links",
      openLink: "Open Link",
      formHeading: "Generate Meaningful Short Links",
      formDesc: "Paste HTTPS icss.ae article URLs, refine the suggested short names, and prepare static GitHub Pages redirect files.",
      loadSample: "Load Example",
      enBadge: "English",
      arBadge: "Arabic / العربية",
      enUrlLabel: "Original English URL",
      arUrlLabel: "Original Arabic URL",
      enTitleLabel: "Optional English Article Title",
      arTitleLabel: "Optional Arabic Article Title",
      optional: "Optional",
      enUrlPlaceholder: "https://icss.ae/digital-media/view/the-role-of-american-institutions...",
      arUrlPlaceholder: "https://icss.ae/studies/view/...",
      enTitlePlaceholder: "Used for keyword suggestions & Open Graph preview title...",
      arTitlePlaceholder: "أدخل العنوان العربي لاستخراج الكلمات أو بطاقة المشاركة...",
      baseUrlLabel: "Published Site Base URL (GitHub Pages or https://go.icss.ae/)",
      registryLabel: "Existing Redirects Registry (Conflict Check)",
      loadRegistryBtn: "Load local redirects.json",
      registryLoadedChip: "{n} existing links",
      lengthLabel: "Short name length:",
      len2: "2 words",
      len3: "3 words",
      clearAll: "Clear All",
      generateBtn: "Generate Short Links",
      enResultsTitle: "English Short Link",
      arResultsTitle: "Arabic Short Link",
      primaryLabel: "Custom Short Name Editor",
      resetSlug: "Reset to suggested",
      copyLink: "Copy Link",
      copied: "Copied!",
      useBtn: "Use",
      altHeading: "Suggested Short Names",
      testLiveBtn: "Test Live Link",
      openLiveBtn: "Open Public URL",
      confirmOverwrite: "Confirm overwrite of existing redirect",
      undeployedNotice: "Local draft only. Deploy generated redirect files to GitHub Pages before sharing publicly.",
      readyNotice: "Redirect files prepared locally. Commit and deploy to GitHub Pages to activate this public link.",
      publishedNotice: "Slug exists in the loaded published registry. Test live link to confirm reachability.",
      verifiedNotice: "Public link verified live and confirmed redirecting to the expected ICSS destination.",
      failedNotice: "Live redirect check failed or destination mismatch. Verify deployment and URL.",
      builderHeading: "Static GitHub Pages Redirect Files",
      builderDesc: "Generate static <short-name>/index.html redirect pages and updated redirects.json, then export them to commit to GitHub.",
      generateRedirectsBtn: "Generate Redirect Files",
      exportRedirectsBtn: "Export Redirect Files (.zip)",
      downloadRegistryBtn: "Download redirects.json",
      copyRegistryBtn: "Copy redirects.json",
      downloadSingleFile: "Download file",
      copySingleFile: "Copy HTML",
      deployGuideHeading: "GitHub Pages Deployment & Custom Domain Instructions",
      deployGuideDesc: "Publish generated redirect folders without exposing any credentials or tokens in the browser.",
      step1: "Click Generate Redirect Files, then click Export Redirect Files (.zip) to download the redirect folders and updated redirects.json.",
      step2: "Extract the ZIP into the root of your GitHub repository (keeping folders such as gulf-policy/index.html and سياسة-الخليج/index.html alongside redirects.json).",
      step3: "Commit and push to main (or upload via GitHub's authenticated web UI). GitHub Actions (.github/workflows/deploy.yml) automatically deploys to GitHub Pages.",
      step4: "Once deployed, enter your GitHub Pages URL (or https://go.icss.ae/) above and click Test Live Link to verify the public redirect.",
      step5: "For custom domain https://go.icss.ae/: verify domain ownership via DNS TXT in GitHub Settings → Pages, add a DNS CNAME for go pointing to <username>.github.io, set go.icss.ae in Repository Settings → Pages, and enable Enforce HTTPS.",
      footerLeft: "ICSS Smart URL Shortener — Static GitHub Pages Architecture, Zero Tracking, Zero Secrets",
      footerTarget: "Official Destination Domain: https://icss.ae/",
      statusGenerated: "Generated",
      statusReady: "Ready to Deploy",
      statusPublished: "Published",
      statusVerified: "Verified",
      statusFailed: "Failed",
      decodedPrefix: "Decoded path: ",
      extractedPrefix: "Extracted title: ",
      sectionPrefix: "Section: ",
      sourceUrl: "From URL",
      sourceTitle: "From Title",
      sourceBoth: "URL + Title",
      detectedEn: "Detected: English",
      detectedAr: "Detected: Arabic",
      detectedMixed: "Detected: Mixed",
      errInvalidDomain: "Destination URL must belong to an approved icss.ae domain.",
      errRequireHttps: "Security policy requires HTTPS destination URLs (https://icss.ae/...).",
      errMalformedUrl: "The URL format appears invalid. Please check and try again.",
      errNoSlug: "No article title was found in this URL path. Enter a title manually in the Optional Title field.",
      errNothingToGenerate: "Please enter at least one HTTPS icss.ae URL.",
      errNeedTargetUrl: "An original icss.ae destination URL is required to build a redirect file (do not invent URLs).",
      errReservedSlug: "This short name is a reserved system path or invalid filename. Please choose another name.",
      errDuplicateEnAr: "English and Arabic short names cannot be identical.",
      errConflictExists: "Conflict: \"{slug}\" already redirects to {target}.",
      errOverwriteRequired: "Resolve or confirm overwrite for conflicting short names before generating redirect files.",
      errInvalidBaseUrl: "Base URL must start with https:// (e.g. https://username.github.io/icss-links/ or https://go.icss.ae/).",
      errInvalidRegistryFile: "Invalid redirects.json format. Expected an object with a links array.",
      errNoBaseForTest: "Enter your deployed https:// GitHub Pages or https://go.icss.ae/ URL above before testing a live link.",
      liveTesting: "Testing live link...",
      liveVerifiedMsg: "Verified (HTTP {status}): Public page redirects to the expected ICSS URL.",
      liveMismatchMsg: "Failed: Public page loaded but does not point to the expected ICSS URL.",
      liveNotFoundMsg: "Failed (HTTP {status}): Short link is not deployed at this base URL yet.",
      liveCorsNotice: "Cross-origin browser security (CORS) blocked automated inspection. Use 'Open Public URL' to test the live redirect directly in a new tab.",
      packageSummary: "{files} redirect file(s) + redirects.json ready for deployment",
      toastCopied: "Copied to clipboard.",
      toastCopyFallback: "Unable to access clipboard automatically. Please copy manually.",
      toastCleared: "All fields cleared.",
      toastEmptySlug: "Please enter a valid short name first.",
      toastExported: "Exported icss-redirect-bundle.zip.",
      toastRegistryLoaded: "Loaded {n} existing redirects from file."
    },
    ar: {
      portalTitle: "روابط ICSS الذكية",
      headerSubtitle: "المركز الدولي للدراسات الاستراتيجية — دليل الروابط المختصرة",
      genTitle: "مولّد الروابط المختصرة الذكي — ICSS",
      genSubtitle: "منشئ الروابط المختصرة وملفات التحويل الثابتة لـ GitHub Pages",
      navPortal: "الروابط المنشورة",
      navGenerator: "مولّد الروابط",
      langToggle: "English",
      themeDark: "داكن",
      themeLight: "فاتح",
      portalHeading: "دليل الروابط المختصرة المنشورة",
      portalDesc: "روابط تحويل ثابتة وموثقة لمقالات ودراسات وورش عمل وإصدارات المركز.",
      openGeneratorBtn: "فتح مولّد الروابط الذكي",
      portalSearchPlaceholder: "ابحث بالاسم المختصر أو العنوان أو الرابط...",
      portalAboutHeading: "آلية عمل الروابط العامة",
      portalAboutDesc: "يرتبط كل اسم مختصر بمجلد تحويل ثابت مستضاف على GitHub Pages (أو النطاق المخصص https://go.icss.ae/) دون الحاجة لقاعدة بيانات أو خادم محلي.",
      socialNote: "لا تتبع جميع زواحف منصات التواصل التحويلات البرمجية دائماً، لذا تتضمن صفحات التحويل بيانات Open Graph اختيارية لتحسين معاينة المشاركة على فيسبوك ولينكدإن وإكس وواتساب وتيليجرام.",
      portalEmpty: "لم يتم العثور على روابط مطابقة.",
      portalRegistryLive: "السجل المباشر: {n} رابط",
      portalRegistryOffline: "سجل المعاينة المحلي: {n} رابط",
      openLink: "فتح الرابط",
      formHeading: "إنشاء روابط مختصرة ذات معنى",
      formDesc: "الصق روابط icss.ae الآمنة (HTTPS)، وعدّل الأسماء المقترحة، وجهّز ملفات التحويل الثابتة للنشر على GitHub Pages.",
      loadSample: "تحميل مثال",
      enBadge: "الإنجليزية / English",
      arBadge: "العربية",
      enUrlLabel: "الرابط الإنجليزي الأصلي",
      arUrlLabel: "الرابط العربي الأصلي",
      enTitleLabel: "عنوان المقال الإنجليزي الاختياري",
      arTitleLabel: "عنوان المقال العربي الاختياري",
      optional: "اختياري",
      enUrlPlaceholder: "https://icss.ae/digital-media/view/the-role-of-american-institutions...",
      arUrlPlaceholder: "https://icss.ae/studies/view/...",
      enTitlePlaceholder: "يُستخدم لاقتراح الكلمات وعنوان معاينة المشاركة...",
      arTitlePlaceholder: "أدخل العنوان العربي لاستخراج الكلمات أو بطاقة المشاركة...",
      baseUrlLabel: "رابط الموقع المنشور (GitHub Pages أو https://go.icss.ae/)",
      registryLabel: "سجل التحويلات الحالي (فحص التعارضات)",
      loadRegistryBtn: "تحميل ملف redirects.json محلي",
      registryLoadedChip: "{n} رابط مسجل",
      lengthLabel: "طول الاسم المختصر:",
      len2: "كلمتان",
      len3: "3 كلمات",
      clearAll: "مسح الكل",
      generateBtn: "توليد الروابط المختصرة",
      enResultsTitle: "الرابط المختصر الإنجليزي",
      arResultsTitle: "الرابط المختصر العربي",
      primaryLabel: "محرر الاسم المختصر المخصص",
      resetSlug: "استعادة المقترح",
      copyLink: "نسخ الرابط",
      copied: "تم النسخ!",
      useBtn: "اعتماد",
      altHeading: "الأسماء المختصرة المقترحة",
      testLiveBtn: "اختبار الرابط المباشر",
      openLiveBtn: "فتح الرابط العام",
      confirmOverwrite: "تأكيد استبدال التحويل الحالي",
      undeployedNotice: "مسودة محلية فقط. يجب نشر ملفات التحويل على GitHub Pages قبل المشاركة العامة.",
      readyNotice: "تم تجهيز ملفات التحويل محلياً. قم برفعها ونشرها على GitHub Pages لتفعيل الرابط العام.",
      publishedNotice: "الاسم المختصر موجود في السجل المنشور. استخدم اختبار الرابط المباشر للتحقق.",
      verifiedNotice: "تم التحقق من الرابط العام وتأكيد تحويله إلى صفحة icss.ae المطلوبة.",
      failedNotice: "فشل اختبار الرابط المباشر أو عدم تطابق الوجهة. تحقق من النشر والرابط.",
      builderHeading: "ملفات التحويل الثابتة لـ GitHub Pages",
      builderDesc: "أنشئ صفحات التحويل <short-name>/index.html وملف redirects.json المحدّث ثم صدّرها لرفعها إلى GitHub.",
      generateRedirectsBtn: "توليد ملفات التحويل",
      exportRedirectsBtn: "تصدير ملفات التحويل (.zip)",
      downloadRegistryBtn: "تنزيل redirects.json",
      copyRegistryBtn: "نسخ redirects.json",
      downloadSingleFile: "تنزيل الملف",
      copySingleFile: "نسخ HTML",
      deployGuideHeading: "تعليمات النشر على GitHub Pages والنطاق المخصص",
      deployGuideDesc: "انشر مجلدات التحويل بأمان دون كشف أي مفاتيح أو رموز وصول في المتصفح.",
      step1: "انقر على «توليد ملفات التحويل»، ثم انقر على «تصدير ملفات التحويل (.zip)» لتنزيل مجلدات التحويل وملف redirects.json المحدّث.",
      step2: "فك ضغط الحزمة داخل المجلد الرئيسي لمستودع GitHub (مع الحفاظ على المجلدات مثل gulf-policy/index.html و سياسة-الخليج/index.html بجانب redirects.json).",
      step3: "اعمل Commit و Push إلى فرع main (أو ارفع الملفات عبر واجهة GitHub الموثقة). سيتولى GitHub Actions النشر تلقائياً.",
      step4: "بعد اكتمال النشر، أدخل رابط GitHub Pages (أو https://go.icss.ae/) أعلاه وانقر على «اختبار الرابط المباشر» للتحقق من التحويل.",
      step5: "لإعداد النطاق المخصص https://go.icss.ae/: وثّق ملكية النطاق عبر سجل DNS TXT من إعدادات GitHub Pages، ثم أضف سجل CNAME للنطاق الفرعي go يشير إلى <username>.github.io، وفعّل خيار Enforce HTTPS.",
      footerLeft: "مولّد روابط ICSS الذكي — بنية ثابتة على GitHub Pages دون تتبع أو أسرار",
      footerTarget: "نطاق الوجهة الرسمي: https://icss.ae/",
      statusGenerated: "تم التوليد",
      statusReady: "جاهز للنشر",
      statusPublished: "منشور",
      statusVerified: "تم التحقق",
      statusFailed: "فشل الاختبار",
      decodedPrefix: "المسار المفكك: ",
      extractedPrefix: "العنوان المستخرج: ",
      sectionPrefix: "القسم: ",
      sourceUrl: "من الرابط",
      sourceTitle: "من العنوان",
      sourceBoth: "الرابط + العنوان",
      detectedEn: "المحتوى: إنجليزي",
      detectedAr: "المحتوى: عربي",
      detectedMixed: "المحتوى: مختلط",
      errInvalidDomain: "يجب أن ينتمي رابط الوجهة إلى نطاق icss.ae المعتمد.",
      errRequireHttps: "تتطلب السياسة الأمنية استخدام روابط HTTPS فقط (https://icss.ae/...).",
      errMalformedUrl: "صيغة الرابط غير صالحة. يرجى التحقق والمحاولة مرة أخرى.",
      errNoSlug: "لم يتم العثور على عنوان مقال في مسار الرابط. أدخل العنوان يدوياً في حقل العنوان الاختياري.",
      errNothingToGenerate: "يرجى إدخال رابط HTTPS واحد على الأقل من icss.ae.",
      errNeedTargetUrl: "يلزم وجود رابط وجهة أصلي من icss.ae لإنشاء ملف تحويل (دون اختراع روابط).",
      errReservedSlug: "هذا الاسم المختصر محجوز للنظام أو غير صالح كاسم مجلد. يرجى اختيار اسم آخر.",
      errDuplicateEnAr: "لا يمكن أن يتطابق الاسم المختصر الإنجليزي والعربي.",
      errConflictExists: "تعارض: الاسم \"{slug}\" يحوّل حالياً إلى {target}.",
      errOverwriteRequired: "يرجى تغيير الاسم المتعارض أو تأكيد الاستبدال قبل توليد ملفات التحويل.",
      errInvalidBaseUrl: "يجب أن يبدأ رابط النشر بـ https:// (مثل https://username.github.io/icss-links/ أو https://go.icss.ae/).",
      errInvalidRegistryFile: "صيغة ملف redirects.json غير صالحة.",
      errNoBaseForTest: "أدخل رابط الموقع المنشور (https://) أعلاه قبل اختبار الرابط المباشر.",
      liveTesting: "جارٍ اختبار الرابط المباشر...",
      liveVerifiedMsg: "تم التحقق (HTTP {status}): الصفحة العامة تحوّل إلى رابط ICSS المطلوب.",
      liveMismatchMsg: "فشل: تم تحميل الصفحة العامة لكنها لا تشير إلى رابط ICSS المتوقع.",
      liveNotFoundMsg: "فشل (HTTP {status}): الرابط المختصر غير منشور على هذا النطاق بعد.",
      liveCorsNotice: "قيود المتصفح بين النطاقات (CORS) منعت الفحص التلقائي. استخدم \"فتح الرابط العام\" لاختباره مباشرة.",
      packageSummary: "{files} ملف تحويل + redirects.json جاهزة للنشر",
      toastCopied: "تم النسخ إلى الحافظة.",
      toastCopyFallback: "تعذر النسخ التلقائي إلى الحافظة. يرجى النسخ يدوياً.",
      toastCleared: "تم مسح جميع الحقول.",
      toastEmptySlug: "يرجى إدخال اسم مختصر صالح أولاً.",
      toastExported: "تم تصدير حزمة icss-redirect-bundle.zip.",
      toastRegistryLoaded: "تم تحميل {n} رابط من الملف."
    }
  };

  /* =========================================================================
     4. LINGUISTIC KNOWLEDGE BASES (ENGLISH & ARABIC)
     ========================================================================= */

  const EN_STOP_WORDS = new Set([
    "a", "an", "the", "and", "or", "but", "nor", "so", "yet",
    "of", "in", "on", "at", "to", "for", "with", "by", "from", "as",
    "into", "onto", "upon", "over", "under", "between", "among", "through",
    "during", "before", "after", "above", "below", "against", "toward",
    "towards", "within", "without", "via", "per", "vs", "versus",
    "about", "regarding", "concerning", "amid", "amidst", "across", "around",
    "is", "are", "was", "were", "be", "been", "being", "have", "has", "had",
    "do", "does", "did", "can", "could", "will", "would", "shall", "should",
    "may", "might", "must", "that", "this", "these", "those", "it", "its",
    "their", "his", "her", "our", "your", "they", "them", "we", "you",
    "who", "whom", "whose", "which", "what", "when", "where", "why", "how",
    "all", "both", "each", "few", "more", "most", "other", "some", "such",
    "no", "not", "only", "own", "same", "than", "too", "very", "just",
    "also", "even", "still", "well", "while", "if", "because", "although"
  ]);

  const EN_SCAFFOLD_WEAK = new Set([
    "role", "impact", "impacts", "effect", "effects", "influence",
    "study", "studies", "article", "articles", "review", "reviews",
    "assessment", "assessments", "insight", "insights", "overview",
    "introduction", "examination", "exploration", "understanding",
    "evaluation", "look", "view", "case", "cases", "question", "questions",
    "issue", "issues", "aspect", "aspects", "factor", "factors",
    "way", "ways", "means", "part", "chapter", "edition", "series",
    "paper", "brief", "briefing", "report", "reports", "analysis",
    "perspective", "perspectives", "new", "recent", "current", "modern",
    "contemporary", "changing", "shifting", "evolving", "growing",
    "rising", "emerging", "key", "major", "main", "important", "critical",
    "crucial", "vital", "beyond", "toward", "towards", "rethinking"
  ]);

  const EN_SCAFFOLD_MEDIUM = new Set([
    "institution", "institutions", "research", "researcher", "researchers",
    "center", "centers", "centre", "centres", "institute", "institutes",
    "organization", "organizations", "organisation", "organisations",
    "challenge", "challenges", "opportunity", "opportunities", "future",
    "prospect", "prospects", "implication", "implications", "trend", "trends",
    "dynamic", "dynamics", "dimension", "dimensions", "context", "framework",
    "approach", "approaches", "model", "models", "strategy", "strategies",
    "strategic", "global", "international", "regional", "national", "local"
  ]);

  const EN_PHRASES = [
    { pattern: ["arabian", "gulf"], concept: "gulf", forms: ["gulf", "arabian-gulf"], weight: 105, kind: "entity" },
    { pattern: ["persian", "gulf"], concept: "gulf", forms: ["gulf"], weight: 100, kind: "entity" },
    { pattern: ["gulf", "cooperation", "council"], concept: "gcc", forms: ["gcc", "gulf"], weight: 105, kind: "entity" },
    { pattern: ["gulf", "states"], concept: "gulf", forms: ["gulf", "gulf-states"], weight: 102, kind: "entity" },
    { pattern: ["united", "states", "america"], concept: "us", forms: ["us", "usa"], weight: 105, kind: "entity" },
    { pattern: ["united", "states"], concept: "us", forms: ["us", "usa"], weight: 105, kind: "entity" },
    { pattern: ["united", "arab", "emirates"], concept: "uae", forms: ["uae", "emirates"], weight: 105, kind: "entity" },
    { pattern: ["saudi", "arabia"], concept: "saudi", forms: ["saudi", "ksa"], weight: 105, kind: "entity" },
    { pattern: ["united", "kingdom"], concept: "uk", forms: ["uk", "britain"], weight: 100, kind: "entity" },
    { pattern: ["european", "union"], concept: "eu", forms: ["eu", "europe"], weight: 100, kind: "entity" },
    { pattern: ["united", "nations"], concept: "un", forms: ["un"], weight: 98, kind: "entity" },
    { pattern: ["middle", "east"], concept: "mideast", forms: ["middle-east", "mideast"], weight: 102, kind: "entity" },
    { pattern: ["north", "africa"], concept: "north-africa", forms: ["north-africa"], weight: 98, kind: "entity" },
    { pattern: ["red", "sea"], concept: "red-sea", forms: ["red-sea"], weight: 102, kind: "entity" },
    { pattern: ["horn", "africa"], concept: "horn-africa", forms: ["horn-africa"], weight: 98, kind: "entity" },
    { pattern: ["artificial", "intelligence"], concept: "ai", forms: ["ai", "artificial-intelligence"], weight: 96, kind: "topic" },
    { pattern: ["cyber", "security"], concept: "cyber", forms: ["cybersecurity", "cyber"], weight: 94, kind: "topic" },
    { pattern: ["climate", "change"], concept: "climate", forms: ["climate"], weight: 92, kind: "topic" },
    { pattern: ["foreign", "policy"], concept: "foreign-policy", forms: ["foreign-policy", "policy"], weight: 92, kind: "topic" },
    { pattern: ["national", "security"], concept: "security", forms: ["security", "national-security"], weight: 92, kind: "topic" },
    { pattern: ["energy", "transition"], concept: "energy-transition", forms: ["energy-transition", "energy"], weight: 90, kind: "topic" },
    { pattern: ["renewable", "energy"], concept: "renewable-energy", forms: ["clean-energy", "energy"], weight: 88, kind: "topic" },
    { pattern: ["international", "law"], concept: "law", forms: ["international-law", "law"], weight: 88, kind: "topic" },
    { pattern: ["human", "rights"], concept: "rights", forms: ["human-rights", "rights"], weight: 86, kind: "topic" },
    { pattern: ["supply", "chains"], concept: "supply-chains", forms: ["supply-chains"], weight: 86, kind: "topic" },
    { pattern: ["supply", "chain"], concept: "supply-chains", forms: ["supply-chain"], weight: 86, kind: "topic" },
    { pattern: ["belt", "road"], concept: "bri", forms: ["bri", "belt-road"], weight: 94, kind: "topic" },
    { pattern: ["digital", "media"], concept: "digital-media", forms: ["digital-media", "media"], weight: 76, kind: "topic" },
    { pattern: ["social", "media"], concept: "social-media", forms: ["social-media", "media"], weight: 84, kind: "topic" }
  ];

  const EN_CONCEPTS = {
    american: { concept: "us", forms: ["us", "american"], weight: 100, kind: "entity" },
    america: { concept: "us", forms: ["us", "america"], weight: 100, kind: "entity" },
    us: { concept: "us", forms: ["us"], weight: 102, kind: "entity" },
    usa: { concept: "us", forms: ["usa", "us"], weight: 102, kind: "entity" },
    washington: { concept: "us", forms: ["washington", "us"], weight: 96, kind: "entity" },
    gulf: { concept: "gulf", forms: ["gulf"], weight: 104, kind: "entity" },
    gcc: { concept: "gcc", forms: ["gcc", "gulf"], weight: 104, kind: "entity" },
    uae: { concept: "uae", forms: ["uae"], weight: 104, kind: "entity" },
    emirati: { concept: "uae", forms: ["uae", "emirati"], weight: 100, kind: "entity" },
    emirates: { concept: "uae", forms: ["uae", "emirates"], weight: 100, kind: "entity" },
    saudi: { concept: "saudi", forms: ["saudi"], weight: 100, kind: "entity" },
    arabia: { concept: "saudi", forms: ["saudi", "arabia"], weight: 85, kind: "entity" },
    china: { concept: "china", forms: ["china"], weight: 100, kind: "entity" },
    chinese: { concept: "china", forms: ["china", "chinese"], weight: 98, kind: "entity" },
    beijing: { concept: "china", forms: ["beijing", "china"], weight: 94, kind: "entity" },
    russia: { concept: "russia", forms: ["russia"], weight: 100, kind: "entity" },
    russian: { concept: "russia", forms: ["russia", "russian"], weight: 98, kind: "entity" },
    moscow: { concept: "russia", forms: ["moscow", "russia"], weight: 94, kind: "entity" },
    iran: { concept: "iran", forms: ["iran"], weight: 100, kind: "entity" },
    iranian: { concept: "iran", forms: ["iran", "iranian"], weight: 98, kind: "entity" },
    tehran: { concept: "iran", forms: ["tehran", "iran"], weight: 94, kind: "entity" },
    europe: { concept: "eu", forms: ["europe", "eu"], weight: 98, kind: "entity" },
    european: { concept: "eu", forms: ["eu", "european"], weight: 96, kind: "entity" },
    eu: { concept: "eu", forms: ["eu"], weight: 100, kind: "entity" },
    britain: { concept: "uk", forms: ["uk", "britain"], weight: 98, kind: "entity" },
    british: { concept: "uk", forms: ["uk", "british"], weight: 96, kind: "entity" },
    uk: { concept: "uk", forms: ["uk"], weight: 100, kind: "entity" },
    india: { concept: "india", forms: ["india"], weight: 98, kind: "entity" },
    indian: { concept: "india", forms: ["india", "indian"], weight: 96, kind: "entity" },
    turkey: { concept: "turkey", forms: ["turkey"], weight: 98, kind: "entity" },
    turkish: { concept: "turkey", forms: ["turkey", "turkish"], weight: 96, kind: "entity" },
    egypt: { concept: "egypt", forms: ["egypt"], weight: 98, kind: "entity" },
    egyptian: { concept: "egypt", forms: ["egypt", "egyptian"], weight: 96, kind: "entity" },
    israel: { concept: "israel", forms: ["israel"], weight: 98, kind: "entity" },
    israeli: { concept: "israel", forms: ["israel", "israeli"], weight: 96, kind: "entity" },
    palestine: { concept: "palestine", forms: ["palestine"], weight: 98, kind: "entity" },
    palestinian: { concept: "palestine", forms: ["palestine", "palestinian"], weight: 96, kind: "entity" },
    ukraine: { concept: "ukraine", forms: ["ukraine"], weight: 98, kind: "entity" },
    ukrainian: { concept: "ukraine", forms: ["ukraine", "ukrainian"], weight: 96, kind: "entity" },
    iraq: { concept: "iraq", forms: ["iraq"], weight: 98, kind: "entity" },
    syria: { concept: "syria", forms: ["syria"], weight: 98, kind: "entity" },
    yemen: { concept: "yemen", forms: ["yemen"], weight: 98, kind: "entity" },
    sudan: { concept: "sudan", forms: ["sudan"], weight: 98, kind: "entity" },
    libya: { concept: "libya", forms: ["libya"], weight: 98, kind: "entity" },
    africa: { concept: "africa", forms: ["africa"], weight: 95, kind: "entity" },
    african: { concept: "africa", forms: ["africa", "african"], weight: 92, kind: "entity" },
    asia: { concept: "asia", forms: ["asia"], weight: 95, kind: "entity" },
    asian: { concept: "asia", forms: ["asia", "asian"], weight: 92, kind: "entity" },
    nato: { concept: "nato", forms: ["nato"], weight: 100, kind: "entity" },
    brics: { concept: "brics", forms: ["brics"], weight: 100, kind: "entity" },
    opec: { concept: "opec", forms: ["opec"], weight: 100, kind: "entity" },
    policymaking: { concept: "policy", forms: ["policy", "policymaking"], weight: 95, kind: "topic" },
    policy: { concept: "policy", forms: ["policy"], weight: 95, kind: "topic" },
    policies: { concept: "policy", forms: ["policy", "policies"], weight: 92, kind: "topic" },
    geopolitics: { concept: "geopolitics", forms: ["geopolitics"], weight: 92, kind: "topic" },
    geopolitical: { concept: "geopolitics", forms: ["geopolitics", "geopolitical"], weight: 90, kind: "topic" },
    security: { concept: "security", forms: ["security"], weight: 92, kind: "topic" },
    diplomacy: { concept: "diplomacy", forms: ["diplomacy"], weight: 92, kind: "topic" },
    diplomatic: { concept: "diplomacy", forms: ["diplomacy", "diplomatic"], weight: 90, kind: "topic" },
    economy: { concept: "economy", forms: ["economy"], weight: 90, kind: "topic" },
    economic: { concept: "economy", forms: ["economy", "economic"], weight: 88, kind: "topic" },
    economics: { concept: "economy", forms: ["economics", "economy"], weight: 88, kind: "topic" },
    energy: { concept: "energy", forms: ["energy"], weight: 92, kind: "topic" },
    ai: { concept: "ai", forms: ["ai"], weight: 96, kind: "topic" },
    cybersecurity: { concept: "cyber", forms: ["cybersecurity", "cyber"], weight: 94, kind: "topic" },
    cyber: { concept: "cyber", forms: ["cyber"], weight: 92, kind: "topic" },
    climate: { concept: "climate", forms: ["climate"], weight: 90, kind: "topic" },
    governance: { concept: "governance", forms: ["governance"], weight: 88, kind: "topic" },
    nuclear: { concept: "nuclear", forms: ["nuclear"], weight: 92, kind: "topic" },
    maritime: { concept: "maritime", forms: ["maritime"], weight: 90, kind: "topic" },
    sanctions: { concept: "sanctions", forms: ["sanctions"], weight: 90, kind: "topic" },
    defense: { concept: "defense", forms: ["defense"], weight: 88, kind: "topic" },
    defence: { concept: "defense", forms: ["defense", "defence"], weight: 88, kind: "topic" },
    military: { concept: "military", forms: ["military"], weight: 88, kind: "topic" },
    trade: { concept: "trade", forms: ["trade"], weight: 88, kind: "topic" },
    investment: { concept: "investment", forms: ["investment"], weight: 86, kind: "topic" },
    investments: { concept: "investment", forms: ["investment", "investments"], weight: 84, kind: "topic" },
    technology: { concept: "tech", forms: ["tech", "technology"], weight: 86, kind: "topic" },
    technological: { concept: "tech", forms: ["tech", "technology"], weight: 84, kind: "topic" },
    digital: { concept: "digital", forms: ["digital"], weight: 82, kind: "topic" },
    media: { concept: "media", forms: ["media"], weight: 80, kind: "topic" },
    conflict: { concept: "conflict", forms: ["conflict"], weight: 88, kind: "topic" },
    conflicts: { concept: "conflict", forms: ["conflict", "conflicts"], weight: 86, kind: "topic" },
    stability: { concept: "stability", forms: ["stability"], weight: 85, kind: "topic" },
    cooperation: { concept: "cooperation", forms: ["cooperation"], weight: 84, kind: "topic" },
    competition: { concept: "competition", forms: ["competition"], weight: 84, kind: "topic" },
    alliance: { concept: "alliances", forms: ["alliances", "alliance"], weight: 84, kind: "topic" },
    alliances: { concept: "alliances", forms: ["alliances"], weight: 84, kind: "topic" },
    relations: { concept: "relations", forms: ["relations"], weight: 82, kind: "topic" },
    terrorism: { concept: "terrorism", forms: ["terrorism"], weight: 88, kind: "topic" },
    counterterrorism: { concept: "counterterrorism", forms: ["counterterrorism"], weight: 88, kind: "topic" },
    elections: { concept: "elections", forms: ["elections"], weight: 86, kind: "topic" },
    transition: { concept: "transition", forms: ["transition"], weight: 82, kind: "topic" },
    sustainability: { concept: "sustainability", forms: ["sustainability"], weight: 82, kind: "topic" },
    development: { concept: "development", forms: ["development"], weight: 82, kind: "topic" },
    water: { concept: "water", forms: ["water"], weight: 84, kind: "topic" },
    food: { concept: "food", forms: ["food"], weight: 84, kind: "topic" },
    space: { concept: "space", forms: ["space"], weight: 84, kind: "topic" },
    migration: { concept: "migration", forms: ["migration"], weight: 84, kind: "topic" },
    crisis: { concept: "crisis", forms: ["crisis"], weight: 85, kind: "topic" },
    oil: { concept: "oil", forms: ["oil"], weight: 86, kind: "topic" },
    gas: { concept: "gas", forms: ["gas"], weight: 85, kind: "topic" },
    hydrogen: { concept: "hydrogen", forms: ["hydrogen"], weight: 86, kind: "topic" },
    semiconductors: { concept: "semiconductors", forms: ["semiconductors", "chips"], weight: 88, kind: "topic" }
  };

  function normalizeArabicKey(word) {
    return word
      .replace(/[\u0640\u064B-\u065F\u0670]/g, "")
      .replace(/[أإآ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه");
  }

  const AR_STOP_NORM = new Set([
    "في", "من", "على", "الي", "عن", "مع", "بين", "حول", "بشان", "تجاه", "نحو",
    "ضد", "امام", "خلال", "عبر", "منذ", "حتي", "لدي", "عند", "وفق", "حسب",
    "دون", "بدون", "سوي", "غير", "كل", "بعض", "جميع", "اي", "هذا", "هذه",
    "هؤلاء", "ذلك", "تلك", "اولئك", "الذي", "التي", "الذين", "اللواتي",
    "ما", "ماذا", "كيف", "اين", "متي", "لماذا", "هل", "قد", "لقد",
    "كان", "كانت", "يكون", "تكون", "ليس", "ليست", "ان", "او", "ام", "ثم",
    "بل", "لكن", "و", "ف", "ل", "ب", "ك", "كما", "ايضا", "فقط", "جدا",
    "اكثر", "اقل", "مقابل", "بعد", "قبل", "تحت", "فوق", "عليه",
    "عليها", "منه", "منها", "فيه", "فيها", "له", "لها", "لهم", "بها", "به"
  ].map(normalizeArabicKey));

  const AR_SCAFFOLD_WEAK_NORM = new Set([
    "دور", "اثر", "تاثير", "تداعيات", "دراسة", "دراسات", "تقرير", "تقارير",
    "تحليل", "تحليلات", "مراجعة", "مراجعات", "تقدير", "تقديرات", "رؤية",
    "قراءة", "نظرة", "مقال", "مقالات", "ورقة", "بحث", "ابحاث", "استعراض",
    "تقييم", "اشكالية", "سياق", "اطار", "حالة", "جدل", "ملف", "الراهنة",
    "الجديدة", "الجديد", "الحديثة", "المعاصرة", "المتغيرة", "الكبري",
    "الرئيسية", "الاساسية", "نحو", "بشان", "حول"
  ].map(normalizeArabicKey));

  const AR_SCAFFOLD_MEDIUM_NORM = new Set([
    "مؤسسة", "مؤسسات", "المؤسسات", "مركز", "مراكز", "معهد", "معاهد",
    "منظمة", "منظمات", "المنظمات", "ابعاد", "افاق", "مستقبل", "تحديات",
    "فرص", "عوامل", "قضايا", "مسار", "مسارات", "تحولات", "اتجاهات",
    "تطورات", "مستجدات", "استراتيجية", "الاستراتيجية", "عالمي", "عالمية",
    "دولي", "دولية", "اقليمي", "اقليمية", "وطني", "وطنية", "صنع"
  ].map(normalizeArabicKey));

  const AR_PHRASES = [
    { pattern: ["الخليج", "العربي"], concept: "gulf", forms: ["الخليج", "الخليج-العربي"], weight: 105, kind: "entity" },
    { pattern: ["الولايات", "المتحدة"], concept: "us", forms: ["أمريكا", "واشنطن"], weight: 105, kind: "entity" },
    { pattern: ["الامارات", "العربية", "المتحدة"], concept: "uae", forms: ["الإمارات"], weight: 105, kind: "entity" },
    { pattern: ["المملكة", "العربية", "السعودية"], concept: "saudi", forms: ["السعودية"], weight: 105, kind: "entity" },
    { pattern: ["الشرق", "الاوسط"], concept: "mideast", forms: ["الشرق-الأوسط"], weight: 102, kind: "entity" },
    { pattern: ["شمال", "افريقيا"], concept: "north-africa", forms: ["شمال-أفريقيا"], weight: 98, kind: "entity" },
    { pattern: ["البحر", "الاحمر"], concept: "red-sea", forms: ["البحر-الأحمر"], weight: 102, kind: "entity" },
    { pattern: ["القرن", "الافريقي"], concept: "horn-africa", forms: ["القرن-الأفريقي"], weight: 98, kind: "entity" },
    { pattern: ["الاتحاد", "الاوروبي"], concept: "eu", forms: ["أوروبا", "الاتحاد-الأوروبي"], weight: 100, kind: "entity" },
    { pattern: ["الامم", "المتحدة"], concept: "un", forms: ["الأمم-المتحدة"], weight: 98, kind: "entity" },
    { pattern: ["مجلس", "التعاون"], concept: "gcc", forms: ["الخليج", "مجلس-التعاون"], weight: 102, kind: "entity" },
    { pattern: ["صنع", "السياسات"], concept: "policy", forms: ["سياسة", "سياسات", "السياسات"], weight: 96, kind: "topic" },
    { pattern: ["صنع", "السياسة"], concept: "policy", forms: ["سياسة", "السياسة"], weight: 96, kind: "topic" },
    { pattern: ["صناعة", "السياسات"], concept: "policy", forms: ["سياسة", "سياسات"], weight: 96, kind: "topic" },
    { pattern: ["السياسة", "الخارجية"], concept: "foreign-policy", forms: ["السياسة-الخارجية", "الدبلوماسية"], weight: 94, kind: "topic" },
    { pattern: ["الامن", "القومي"], concept: "security", forms: ["الأمن-القومي", "الأمن"], weight: 94, kind: "topic" },
    { pattern: ["الامن", "الوطني"], concept: "security", forms: ["الأمن-الوطني", "الأمن"], weight: 94, kind: "topic" },
    { pattern: ["الذكاء", "الاصطناعي"], concept: "ai", forms: ["الذكاء-الاصطناعي"], weight: 96, kind: "topic" },
    { pattern: ["الامن", "السيبراني"], concept: "cyber", forms: ["الأمن-السيبراني", "السيبراني"], weight: 94, kind: "topic" },
    { pattern: ["التغير", "المناخي"], concept: "climate", forms: ["المناخ"], weight: 92, kind: "topic" },
    { pattern: ["تغير", "المناخ"], concept: "climate", forms: ["المناخ"], weight: 92, kind: "topic" },
    { pattern: ["تحول", "الطاقة"], concept: "energy-transition", forms: ["تحول-الطاقة", "الطاقة"], weight: 90, kind: "topic" },
    { pattern: ["الطاقة", "المتجددة"], concept: "renewable-energy", forms: ["الطاقة-المتجددة", "الطاقة"], weight: 88, kind: "topic" },
    { pattern: ["القانون", "الدولي"], concept: "law", forms: ["القانون-الدولي"], weight: 88, kind: "topic" },
    { pattern: ["حقوق", "الانسان"], concept: "rights", forms: ["حقوق-الإنسان"], weight: 86, kind: "topic" },
    { pattern: ["الاعلام", "الرقمي"], concept: "digital-media", forms: ["الإعلام-الرقمي", "الإعلام"], weight: 78, kind: "topic" },
    { pattern: ["سلاسل", "الامداد"], concept: "supply-chains", forms: ["سلاسل-الإمداد"], weight: 86, kind: "topic" }
  ];

  const RAW_AR_CONCEPTS = {
    خليج: { concept: "gulf", forms: ["الخليج"], weight: 104, kind: "entity" },
    الخليج: { concept: "gulf", forms: ["الخليج"], weight: 104, kind: "entity" },
    خليجي: { concept: "gulf", forms: ["الخليج", "الخليجي"], weight: 100, kind: "entity" },
    الخليجي: { concept: "gulf", forms: ["الخليج", "الخليجي"], weight: 100, kind: "entity" },
    خليجية: { concept: "gulf", forms: ["الخليج", "الخليجية"], weight: 100, kind: "entity" },
    أمريكا: { concept: "us", forms: ["أمريكا"], weight: 102, kind: "entity" },
    الأمريكي: { concept: "us", forms: ["أمريكا", "الأمريكي"], weight: 100, kind: "entity" },
    الأمريكية: { concept: "us", forms: ["أمريكا", "الأمريكية"], weight: 100, kind: "entity" },
    أمريكي: { concept: "us", forms: ["أمريكا", "أمريكي"], weight: 100, kind: "entity" },
    أمريكية: { concept: "us", forms: ["أمريكا", "أمريكية"], weight: 100, kind: "entity" },
    واشنطن: { concept: "us", forms: ["واشنطن", "أمريكا"], weight: 98, kind: "entity" },
    الإمارات: { concept: "uae", forms: ["الإمارات"], weight: 104, kind: "entity" },
    إمارات: { concept: "uae", forms: ["الإمارات"], weight: 102, kind: "entity" },
    الإماراتي: { concept: "uae", forms: ["الإمارات", "الإماراتي"], weight: 100, kind: "entity" },
    الإماراتية: { concept: "uae", forms: ["الإمارات", "الإماراتية"], weight: 100, kind: "entity" },
    السعودية: { concept: "saudi", forms: ["السعودية"], weight: 102, kind: "entity" },
    السعودي: { concept: "saudi", forms: ["السعودية", "السعودي"], weight: 98, kind: "entity" },
    الصين: { concept: "china", forms: ["الصين"], weight: 100, kind: "entity" },
    الصيني: { concept: "china", forms: ["الصين", "الصيني"], weight: 96, kind: "entity" },
    الصينية: { concept: "china", forms: ["الصين", "الصينية"], weight: 96, kind: "entity" },
    بكين: { concept: "china", forms: ["بكين", "الصين"], weight: 94, kind: "entity" },
    روسيا: { concept: "russia", forms: ["روسيا"], weight: 100, kind: "entity" },
    الروسي: { concept: "russia", forms: ["روسيا", "الروسي"], weight: 96, kind: "entity" },
    الروسية: { concept: "russia", forms: ["روسيا", "الروسية"], weight: 96, kind: "entity" },
    موسكو: { concept: "russia", forms: ["موسكو", "روسيا"], weight: 94, kind: "entity" },
    إيران: { concept: "iran", forms: ["إيران"], weight: 100, kind: "entity" },
    الإيراني: { concept: "iran", forms: ["إيران", "الإيراني"], weight: 96, kind: "entity" },
    الإيرانية: { concept: "iran", forms: ["إيران", "الإيرانية"], weight: 96, kind: "entity" },
    طهران: { concept: "iran", forms: ["طهران", "إيران"], weight: 94, kind: "entity" },
    أوروبا: { concept: "eu", forms: ["أوروبا"], weight: 98, kind: "entity" },
    الأوروبي: { concept: "eu", forms: ["أوروبا", "الأوروبي"], weight: 96, kind: "entity" },
    الأوروبية: { concept: "eu", forms: ["أوروبا", "الأوروبية"], weight: 96, kind: "entity" },
    بريطانيا: { concept: "uk", forms: ["بريطانيا"], weight: 98, kind: "entity" },
    تركيا: { concept: "turkey", forms: ["تركيا"], weight: 98, kind: "entity" },
    التركي: { concept: "turkey", forms: ["تركيا", "التركي"], weight: 95, kind: "entity" },
    التركية: { concept: "turkey", forms: ["تركيا", "التركية"], weight: 95, kind: "entity" },
    الهند: { concept: "india", forms: ["الهند"], weight: 98, kind: "entity" },
    مصر: { concept: "egypt", forms: ["مصر"], weight: 98, kind: "entity" },
    إسرائيل: { concept: "israel", forms: ["إسرائيل"], weight: 98, kind: "entity" },
    فلسطين: { concept: "palestine", forms: ["فلسطين"], weight: 98, kind: "entity" },
    أوكرانيا: { concept: "ukraine", forms: ["أوكرانيا"], weight: 98, kind: "entity" },
    العراق: { concept: "iraq", forms: ["العراق"], weight: 98, kind: "entity" },
    سوريا: { concept: "syria", forms: ["سوريا"], weight: 98, kind: "entity" },
    اليمن: { concept: "yemen", forms: ["اليمن"], weight: 98, kind: "entity" },
    السودان: { concept: "sudan", forms: ["السودان"], weight: 98, kind: "entity" },
    ليبيا: { concept: "libya", forms: ["ليبيا"], weight: 98, kind: "entity" },
    لبنان: { concept: "lebanon", forms: ["لبنان"], weight: 98, kind: "entity" },
    الأردن: { concept: "jordan", forms: ["الأردن"], weight: 98, kind: "entity" },
    قطر: { concept: "qatar", forms: ["قطر"], weight: 98, kind: "entity" },
    البحرين: { concept: "bahrain", forms: ["البحرين"], weight: 98, kind: "entity" },
    الكويت: { concept: "kuwait", forms: ["الكويت"], weight: 98, kind: "entity" },
    عمان: { concept: "oman", forms: ["عمان"], weight: 98, kind: "entity" },
    أفريقيا: { concept: "africa", forms: ["أفريقيا"], weight: 95, kind: "entity" },
    آسيا: { concept: "asia", forms: ["آسيا"], weight: 95, kind: "entity" },
    الناتو: { concept: "nato", forms: ["الناتو"], weight: 98, kind: "entity" },
    بريكس: { concept: "brics", forms: ["بريكس"], weight: 98, kind: "entity" },
    أوبك: { concept: "opec", forms: ["أوبك"], weight: 98, kind: "entity" },
    سياسة: { concept: "policy", forms: ["سياسة"], weight: 95, kind: "topic" },
    السياسة: { concept: "policy", forms: ["السياسة", "سياسة"], weight: 95, kind: "topic" },
    سياسات: { concept: "policy", forms: ["سياسات", "سياسة"], weight: 94, kind: "topic" },
    السياسات: { concept: "policy", forms: ["سياسة", "سياسات", "السياسات"], weight: 94, kind: "topic" },
    أمن: { concept: "security", forms: ["أمن", "الأمن"], weight: 94, kind: "topic" },
    الأمن: { concept: "security", forms: ["الأمن", "أمن"], weight: 94, kind: "topic" },
    أمني: { concept: "security", forms: ["الأمن", "أمني"], weight: 88, kind: "topic" },
    أمنية: { concept: "security", forms: ["الأمن", "أمنية"], weight: 88, kind: "topic" },
    اقتصاد: { concept: "economy", forms: ["اقتصاد", "الاقتصاد"], weight: 92, kind: "topic" },
    الاقتصاد: { concept: "economy", forms: ["الاقتصاد", "اقتصاد"], weight: 92, kind: "topic" },
    اقتصادي: { concept: "economy", forms: ["اقتصاد", "اقتصادي"], weight: 88, kind: "topic" },
    اقتصادية: { concept: "economy", forms: ["اقتصاد", "اقتصادية"], weight: 88, kind: "topic" },
    دبلوماسية: { concept: "diplomacy", forms: ["دبلوماسية", "الدبلوماسية"], weight: 92, kind: "topic" },
    الدبلوماسية: { concept: "diplomacy", forms: ["الدبلوماسية", "دبلوماسية"], weight: 92, kind: "topic" },
    طاقة: { concept: "energy", forms: ["طاقة", "الطاقة"], weight: 93, kind: "topic" },
    الطاقة: { concept: "energy", forms: ["الطاقة", "طاقة"], weight: 93, kind: "topic" },
    مناخ: { concept: "climate", forms: ["مناخ", "المناخ"], weight: 90, kind: "topic" },
    المناخ: { concept: "climate", forms: ["المناخ", "مناخ"], weight: 90, kind: "topic" },
    تجارة: { concept: "trade", forms: ["تجارة", "التجارة"], weight: 89, kind: "topic" },
    التجارة: { concept: "trade", forms: ["التجارة", "تجارة"], weight: 89, kind: "topic" },
    استثمار: { concept: "investment", forms: ["استثمار", "الاستثمار"], weight: 87, kind: "topic" },
    الاستثمار: { concept: "investment", forms: ["الاستثمار", "استثمار"], weight: 87, kind: "topic" },
    تنمية: { concept: "development", forms: ["تنمية", "التنمية"], weight: 86, kind: "topic" },
    التنمية: { concept: "development", forms: ["التنمية", "تنمية"], weight: 86, kind: "topic" },
    نووي: { concept: "nuclear", forms: ["النووي", "نووي"], weight: 92, kind: "topic" },
    النووي: { concept: "nuclear", forms: ["النووي"], weight: 92, kind: "topic" },
    عقوبات: { concept: "sanctions", forms: ["العقوبات", "عقوبات"], weight: 90, kind: "topic" },
    العقوبات: { concept: "sanctions", forms: ["العقوبات"], weight: 90, kind: "topic" },
    دفاع: { concept: "defense", forms: ["دفاع", "الدفاع"], weight: 89, kind: "topic" },
    الدفاع: { concept: "defense", forms: ["الدفاع", "دفاع"], weight: 89, kind: "topic" },
    عسكري: { concept: "military", forms: ["عسكري", "العسكرية"], weight: 87, kind: "topic" },
    العسكرية: { concept: "military", forms: ["العسكرية"], weight: 87, kind: "topic" },
    حوكمة: { concept: "governance", forms: ["حوكمة", "الحوكمة"], weight: 88, kind: "topic" },
    الحوكمة: { concept: "governance", forms: ["الحوكمة", "حوكمة"], weight: 88, kind: "topic" },
    استقرار: { concept: "stability", forms: ["استقرار", "الاستقرار"], weight: 86, kind: "topic" },
    الاستقرار: { concept: "stability", forms: ["الاستقرار", "استقرار"], weight: 86, kind: "topic" },
    بحري: { concept: "maritime", forms: ["البحري", "بحري"], weight: 88, kind: "topic" },
    البحري: { concept: "maritime", forms: ["البحري"], weight: 88, kind: "topic" },
    بحرية: { concept: "maritime", forms: ["البحرية", "بحرية"], weight: 88, kind: "topic" },
    ملاحة: { concept: "maritime", forms: ["الملاحة", "ملاحة"], weight: 89, kind: "topic" },
    الملاحة: { concept: "maritime", forms: ["الملاحة"], weight: 89, kind: "topic" },
    تكنولوجيا: { concept: "tech", forms: ["التكنولوجيا", "تكنولوجيا"], weight: 86, kind: "topic" },
    التكنولوجيا: { concept: "tech", forms: ["التكنولوجيا"], weight: 86, kind: "topic" },
    تقنية: { concept: "tech", forms: ["التقنية", "تقنية"], weight: 86, kind: "topic" },
    التقنية: { concept: "tech", forms: ["التقنية"], weight: 86, kind: "topic" },
    سيبراني: { concept: "cyber", forms: ["سيبراني", "السيبراني"], weight: 90, kind: "topic" },
    السيبراني: { concept: "cyber", forms: ["السيبراني"], weight: 90, kind: "topic" },
    رقمي: { concept: "digital", forms: ["رقمي", "الرقمي"], weight: 83, kind: "topic" },
    الرقمية: { concept: "digital", forms: ["الرقمية"], weight: 83, kind: "topic" },
    إعلام: { concept: "media", forms: ["إعلام", "الإعلام"], weight: 82, kind: "topic" },
    الإعلام: { concept: "media", forms: ["الإعلام"], weight: 82, kind: "topic" },
    صراع: { concept: "conflict", forms: ["صراع", "الصراع"], weight: 88, kind: "topic" },
    الصراع: { concept: "conflict", forms: ["الصراع"], weight: 88, kind: "topic" },
    أزمة: { concept: "crisis", forms: ["أزمة", "الأزمة"], weight: 86, kind: "topic" },
    الأزمة: { concept: "crisis", forms: ["الأزمة"], weight: 86, kind: "topic" },
    أزمات: { concept: "crisis", forms: ["أزمات", "الأزمات"], weight: 86, kind: "topic" },
    انتخابات: { concept: "elections", forms: ["انتخابات", "الانتخابات"], weight: 86, kind: "topic" },
    الانتخابات: { concept: "elections", forms: ["الانتخابات"], weight: 86, kind: "topic" },
    تعاون: { concept: "cooperation", forms: ["تعاون", "التعاون"], weight: 84, kind: "topic" },
    التعاون: { concept: "cooperation", forms: ["التعاون"], weight: 84, kind: "topic" },
    تنافس: { concept: "competition", forms: ["تنافس", "التنافس"], weight: 85, kind: "topic" },
    التنافس: { concept: "competition", forms: ["التنافس"], weight: 85, kind: "topic" },
    علاقات: { concept: "relations", forms: ["علاقات", "العلاقات"], weight: 83, kind: "topic" },
    العلاقات: { concept: "relations", forms: ["العلاقات"], weight: 83, kind: "topic" },
    جيوسياسي: { concept: "geopolitics", forms: ["جيوسياسي"], weight: 88, kind: "topic" },
    جيوسياسية: { concept: "geopolitics", forms: ["جيوسياسية"], weight: 88, kind: "topic" },
    نفط: { concept: "oil", forms: ["نفط", "النفط"], weight: 86, kind: "topic" },
    النفط: { concept: "oil", forms: ["النفط"], weight: 86, kind: "topic" },
    غاز: { concept: "gas", forms: ["غاز", "الغاز"], weight: 85, kind: "topic" },
    الغاز: { concept: "gas", forms: ["الغاز"], weight: 85, kind: "topic" },
    مياه: { concept: "water", forms: ["مياه", "المياه"], weight: 85, kind: "topic" },
    المياه: { concept: "water", forms: ["المياه"], weight: 85, kind: "topic" },
    غذاء: { concept: "food", forms: ["غذاء", "الغذاء"], weight: 84, kind: "topic" },
    فضاء: { concept: "space", forms: ["فضاء", "الفضاء"], weight: 84, kind: "topic" },
    هجرة: { concept: "migration", forms: ["هجرة", "الهجرة"], weight: 84, kind: "topic" },
    تحالفات: { concept: "alliances", forms: ["تحالفات", "التحالفات"], weight: 85, kind: "topic" }
  };

  const AR_CONCEPTS_NORM = Object.create(null);
  Object.keys(RAW_AR_CONCEPTS).forEach(function (k) {
    AR_CONCEPTS_NORM[normalizeArabicKey(k)] = RAW_AR_CONCEPTS[k];
  });

  const ROUTING_SEGMENTS = new Set([
    "view", "show", "read", "detail", "details", "post", "item",
    "page", "print", "pdf", "download", "index", "home", "en", "ar",
    "tag", "tags", "category", "categories", "author", "archive"
  ]);

  /* =========================================================================
     5. SECURITY, SANITIZATION & URL VALIDATION
     ========================================================================= */

  function stripControlAndDangerousChars(str) {
    if (typeof str !== "string") return "";
    return str
      .replace(/[\u0000-\u001F\u007F-\u009F]/g, " ")
      .replace(/[\u200B-\u200F\u202A-\u202E\uFEFF]/g, "")
      .replace(/[<>`"'\\]/g, "")
      .trim();
  }

  function escapeHtmlAttr(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeJsStringLiteral(str) {
    return JSON.stringify(String(str || ""))
      .replace(/</g, "\\u003c")
      .replace(/>/g, "\\u003e")
      .replace(/&/g, "\\u0026")
      .replace(/\u2028/g, "\\u2028")
      .replace(/\u2029/g, "\\u2029");
  }

  function safeDecodeSegment(segment) {
    if (!segment) return "";
    try {
      return decodeURIComponent(segment);
    } catch (err) {
      return segment.replace(/(%[0-9A-Fa-f]{2})+/g, function (seq) {
        try {
          return decodeURIComponent(seq);
        } catch (innerErr) {
          return seq;
        }
      });
    }
  }

  function detectTextLanguage(text) {
    if (!text) return "none";
    const arMatches = text.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g) || [];
    const enMatches = text.match(/[A-Za-z]/g) || [];
    if (arMatches.length === 0 && enMatches.length === 0) return "none";
    if (arMatches.length > 0 && enMatches.length === 0) return "ar";
    if (enMatches.length > 0 && arMatches.length === 0) return "en";
    if (arMatches.length >= enMatches.length * 0.45 && arMatches.length >= 3) {
      return enMatches.length >= 6 ? "mixed" : "ar";
    }
    return arMatches.length > enMatches.length ? "ar" : "en";
  }

  function validateAndExtractUrl(rawInput) {
    const cleaned = stripControlAndDangerousChars(rawInput);
    if (!cleaned) return { empty: true };

    if (/^(javascript|data|vbscript|file):/i.test(cleaned)) {
      return { valid: false, errorKey: "errMalformedUrl" };
    }

    let candidate = cleaned;
    if (/^http:\/\//i.test(candidate)) {
      return { valid: false, errorKey: "errRequireHttps" };
    }

    if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(candidate)) {
      if (/^(www\.)?icss\.ae(\/|$|\?|#)/i.test(candidate) || /^[a-z0-9-]+\.icss\.ae(\/|$|\?|#)/i.test(candidate)) {
        candidate = "https://" + candidate;
      } else {
        return { valid: false, errorKey: "errInvalidDomain" };
      }
    }

    let parsed;
    try {
      parsed = new URL(candidate);
    } catch (e) {
      return { valid: false, errorKey: "errMalformedUrl" };
    }

    if (parsed.protocol !== "https:") {
      return { valid: false, errorKey: "errRequireHttps" };
    }

    const host = parsed.hostname.toLowerCase();
    const isIcssDomain = host === "icss.ae" || host.endsWith(".icss.ae");
    if (!isIcssDomain) {
      return { valid: false, errorKey: "errInvalidDomain" };
    }

    // Preserve safe canonical HTTPS destination URL (keep query if non-tracking, or preserve exact URL!)
    // Section 3: "Preserve the original destination URL." & "Remove unnecessary tracking parameters when extracting keywords."
    const preservedTarget = parsed.href;

    const rawSegments = parsed.pathname.split("/").filter(Boolean);
    const decodedSegments = rawSegments.map(function (seg) {
      return stripControlAndDangerousChars(safeDecodeSegment(seg));
    }).filter(Boolean);

    const decodedPath = "/" + decodedSegments.join("/");

    const cleanSegments = decodedSegments.map(function (seg, idx) {
      if (idx === decodedSegments.length - 1) {
        return seg.replace(/\.(html?|php|aspx?|jsp|cfm)$/i, "");
      }
      return seg;
    });

    const viewIndex = cleanSegments.findIndex(function (seg) {
      const l = seg.toLowerCase();
      return l === "view" || l === "details" || l === "detail";
    });

    let sectionName = "";
    const meaningfulSegments = [];

    for (let i = 0; i < cleanSegments.length; i++) {
      const seg = cleanSegments[i];
      const lower = seg.toLowerCase();
      if (/^\d+$/.test(seg)) continue;
      if (ROUTING_SEGMENTS.has(lower)) continue;

      if (i === 0 && cleanSegments.length >= 2) {
        sectionName = seg.replace(/[-_]+/g, " ");
      }
      meaningfulSegments.push({ index: i, raw: seg });
    }

    let titleSegment = "";
    let candidates = meaningfulSegments;
    if (viewIndex !== -1) {
      const afterView = meaningfulSegments.filter(function (item) {
        return item.index > viewIndex;
      });
      if (afterView.length > 0) candidates = afterView;
    }

    if (candidates.length === 1) {
      titleSegment = candidates[0].raw;
    } else if (candidates.length > 1) {
      const lastSeg = candidates[candidates.length - 1].raw;
      const lastWordCount = lastSeg.split(/[-_\s]+/).filter(Boolean).length;
      if (lastWordCount >= 2) {
        titleSegment = lastSeg;
      } else {
        let best = lastSeg;
        let bestCount = lastWordCount;
        for (let j = 0; j < candidates.length; j++) {
          const wc = candidates[j].raw.split(/[-_\s]+/).filter(Boolean).length;
          if (wc > bestCount) {
            bestCount = wc;
            best = candidates[j].raw;
          }
        }
        titleSegment = best;
      }
    }

    const extractedTitle = titleSegment.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
    const detectedLang = detectTextLanguage(extractedTitle || decodedPath);

    return {
      valid: true,
      empty: false,
      targetUrl: preservedTarget,
      host: host,
      decodedPath: decodedPath,
      section: sectionName,
      extractedTitle: extractedTitle,
      detectedLang: detectedLang
    };
  }

  function sanitizeEnSlug(raw, trimEdges) {
    let s = stripControlAndDangerousChars(raw || "").toLowerCase();
    s = s
      .replace(/[\s_]+/g, "-")
      .replace(/[^a-z0-9-]/g, "")
      .replace(/-{2,}/g, "-");
    s = trimEdges ? s.replace(/^-+|-+$/g, "") : s.replace(/^-+/, "");
    return s.slice(0, 90);
  }

  function sanitizeArSlug(raw, trimEdges) {
    let s = stripControlAndDangerousChars(raw || "");
    s = s.replace(/[\u0640\u064B-\u065F\u0670\u06D6-\u06ED]/g, "");
    s = s
      .replace(/[\s_]+/g, "-")
      .replace(/[^\u0621-\u064A\u0660-\u0669A-Za-z0-9-]/g, "")
      .replace(/-{2,}/g, "-");
    s = trimEdges ? s.replace(/^-+|-+$/g, "") : s.replace(/^-+/, "");
    return s.slice(0, 90);
  }

  function isReservedOrInvalidSlug(slug) {
    if (!slug) return true;
    const lower = slug.toLowerCase();
    if (RESERVED_SLUGS.has(lower)) return true;
    if (lower.startsWith(".") || lower.includes("..") || lower.includes("/") || lower.includes("\\")) return true;
    if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(lower)) return true;
    return false;
  }

  /* =========================================================================
     6. KEYWORD EXTRACTION & SLUG GENERATION ENGINE
     ========================================================================= */

  function countSlugWords(slug) {
    return slug ? slug.split("-").filter(Boolean).length : 0;
  }

  function extractEnglishConcepts(text) {
    const cleaned = stripControlAndDangerousChars(text)
      .toLowerCase()
      .replace(/['’]s\b/g, "")
      .replace(/[^a-z0-9\s-]/g, " ")
      .replace(/-/g, " ");

    const rawTokens = cleaned.split(/\s+/).filter(Boolean);
    const contentTokens = rawTokens.filter(function (t) {
      if (/^\d+$/.test(t) && (t.length === 4 || t.length <= 2)) return false;
      if (t.length <= 1) return false;
      return !EN_STOP_WORDS.has(t);
    });

    const concepts = [];
    const usedConcepts = new Set();
    let i = 0;

    while (i < contentTokens.length) {
      let matchedPhrase = null;
      let matchedLen = 0;

      for (let p = 0; p < EN_PHRASES.length; p++) {
        const phrase = EN_PHRASES[p];
        const len = phrase.pattern.length;
        if (i + len <= contentTokens.length) {
          let ok = true;
          for (let k = 0; k < len; k++) {
            if (contentTokens[i + k] !== phrase.pattern[k]) {
              ok = false;
              break;
            }
          }
          if (ok) {
            matchedPhrase = phrase;
            matchedLen = len;
            break;
          }
        }
      }

      if (matchedPhrase) {
        if (!usedConcepts.has(matchedPhrase.concept)) {
          usedConcepts.add(matchedPhrase.concept);
          concepts.push({
            concept: matchedPhrase.concept,
            forms: matchedPhrase.forms.slice(),
            weight: matchedPhrase.weight,
            kind: matchedPhrase.kind,
            pos: i
          });
        }
        i += matchedLen;
        continue;
      }

      const token = contentTokens[i];
      if (EN_CONCEPTS[token]) {
        const entry = EN_CONCEPTS[token];
        if (!usedConcepts.has(entry.concept)) {
          usedConcepts.add(entry.concept);
          concepts.push({
            concept: entry.concept,
            forms: entry.forms.slice(),
            weight: entry.weight,
            kind: entry.kind,
            pos: i
          });
        } else {
          const existing = concepts.find(function (c) { return c.concept === entry.concept; });
          if (existing) {
            entry.forms.forEach(function (f) {
              if (existing.forms.indexOf(f) === -1) existing.forms.push(f);
            });
          }
        }
      } else {
        let weight = 62;
        let kind = "topic";
        if (EN_SCAFFOLD_WEAK.has(token)) {
          weight = 8;
          kind = "scaffold";
        } else if (EN_SCAFFOLD_MEDIUM.has(token)) {
          weight = 28;
          kind = "scaffold";
        } else if (token.length >= 6) {
          weight = 68;
        } else if (token.length <= 2) {
          weight = 40;
        }
        const cid = "tok:" + token;
        if (!usedConcepts.has(cid)) {
          usedConcepts.add(cid);
          concepts.push({ concept: cid, forms: [token], weight: weight, kind: kind, pos: i });
        }
      }
      i++;
    }
    return concepts;
  }

  function generateEnglishSlugs(text, targetWords) {
    const concepts = extractEnglishConcepts(text);
    if (concepts.length === 0) return [];

    const ranked = concepts.slice().sort(function (a, b) {
      if (b.weight !== a.weight) return b.weight - a.weight;
      return a.pos - b.pos;
    });

    const strong = ranked.filter(function (c) { return c.weight >= 20; });
    const pool = strong.length >= 2 ? strong : ranked;

    if (pool.length === 1) {
      return pool[0].forms.map(function (f) { return sanitizeEnSlug(f, true); })
        .filter(function (s) { return s && !isReservedOrInvalidSlug(s); })
        .slice(0, 5);
    }

    const results = [];
    const seen = new Set();

    function addSlug(parts) {
      const joined = sanitizeEnSlug(parts.join("-"), true);
      if (!joined || seen.has(joined) || isReservedOrInvalidSlug(joined)) return;
      seen.add(joined);
      results.push(joined);
    }

    const entities = pool.filter(function (c) { return c.kind === "entity"; });
    const topics = pool.filter(function (c) { return c.kind === "topic"; });

    function orderEnPair(c1, c2, form1, form2) {
      if (c1.kind === "entity" && c2.kind === "topic") return [form1, form2];
      if (c2.kind === "entity" && c1.kind === "topic") return [form2, form1];
      return c1.pos <= c2.pos ? [form1, form2] : [form2, form1];
    }

    if (targetWords === 2) {
      if (entities.length >= 1 && topics.length >= 1) {
        addSlug([entities[0].forms[0], topics[0].forms[0]]);
      } else {
        addSlug(orderEnPair(pool[0], pool[1], pool[0].forms[0], pool[1].forms[0]));
      }

      if (entities.length >= 2) {
        const ePair = entities[0].pos <= entities[1].pos
          ? [entities[0].forms[0], entities[1].forms[0]]
          : [entities[1].forms[0], entities[0].forms[0]];
        addSlug(ePair);
      }

      if (entities.length >= 1 && topics.length >= 1 && topics[0].forms.length > 1) {
        addSlug([entities[0].forms[0], topics[0].forms[1]]);
      }

      if (entities.length >= 2 && topics.length >= 1) {
        const e2 = entities[1];
        const e2Form = e2.forms.length > 1 ? e2.forms[1] : e2.forms[0];
        addSlug([e2Form, topics[0].forms[0]]);
      } else if (entities.length >= 1 && topics.length >= 1 && entities[0].forms.length > 1) {
        addSlug([entities[0].forms[1], topics[0].forms[0]]);
      }

      for (let a = 0; a < Math.min(pool.length, 5) && results.length < 5; a++) {
        for (let b = a + 1; b < Math.min(pool.length, 5) && results.length < 5; b++) {
          const ca = pool[a];
          const cb = pool[b];
          if (countSlugWords(ca.forms[0]) + countSlugWords(cb.forms[0]) <= 3) {
            addSlug(orderEnPair(ca, cb, ca.forms[0], cb.forms[0]));
          }
        }
      }

      for (let a = 0; a < Math.min(pool.length, 4) && results.length < 4; a++) {
        for (let b = a + 1; b < Math.min(pool.length, 4) && results.length < 4; b++) {
          for (let fa = 0; fa < pool[a].forms.length && results.length < 4; fa++) {
            for (let fb = 0; fb < pool[b].forms.length && results.length < 4; fb++) {
              addSlug(orderEnPair(pool[a], pool[b], pool[a].forms[fa], pool[b].forms[fb]));
            }
          }
        }
      }
    } else {
      if (pool.length === 2) {
        addSlug([pool[0].forms[0], pool[1].forms[0]]);
        if (pool[0].forms[1]) addSlug([pool[0].forms[1], pool[1].forms[0]]);
        if (pool[1].forms[1]) addSlug([pool[0].forms[0], pool[1].forms[1]]);
      } else {
        const top3 = pool.slice(0, 3).sort(function (a, b) { return a.pos - b.pos; });
        addSlug([top3[0].forms[0], top3[1].forms[0], top3[2].forms[0]]);

        if (entities.length >= 2 && topics.length >= 1) {
          addSlug([entities[0].forms[0], entities[1].forms[0], topics[0].forms[0]]);
          if (entities[1].forms[1]) addSlug([entities[1].forms[1], entities[0].forms[0], topics[0].forms[0]]);
          if (topics[0].forms[1]) addSlug([entities[0].forms[0], entities[1].forms[0], topics[0].forms[1]]);
        }

        for (let a = 0; a < Math.min(pool.length, 5) && results.length < 5; a++) {
          for (let b = a + 1; b < Math.min(pool.length, 5) && results.length < 5; b++) {
            for (let c = b + 1; c < Math.min(pool.length, 5) && results.length < 5; c++) {
              const triple = [pool[a], pool[b], pool[c]].sort(function (x, y) { return x.pos - y.pos; });
              addSlug([triple[0].forms[0], triple[1].forms[0], triple[2].forms[0]]);
            }
          }
        }
      }
    }

    return results.slice(0, 5);
  }

  function cleanArabicToken(token) {
    let t = token.replace(/[\u0640\u064B-\u065F\u0670]/g, "");
    const norm = normalizeArabicKey(t);
    if (norm.startsWith("وال") && norm.length >= 6 && !/^(والد|والده|والدي|والي)/.test(norm)) {
      t = t.slice(1);
    } else if (norm.startsWith("بال") && norm.length >= 6 && !/^(بالغ|بالون)/.test(norm)) {
      t = t.slice(1);
    } else if (norm.startsWith("كال") && norm.length >= 6) {
      t = t.slice(1);
    } else if (norm.startsWith("و") && norm.length >= 5) {
      const restNorm = norm.slice(1);
      if (AR_STOP_NORM.has(restNorm) || AR_SCAFFOLD_WEAK_NORM.has(restNorm) || AR_SCAFFOLD_MEDIUM_NORM.has(restNorm) || AR_CONCEPTS_NORM[restNorm]) {
        t = t.slice(1);
      }
    }
    return t;
  }

  function extractArabicConcepts(text) {
    const cleaned = stripControlAndDangerousChars(text)
      .replace(/[\u0640\u064B-\u065F\u0670]/g, "")
      .replace(/[^\u0621-\u064A0-9\s-]/g, " ")
      .replace(/-/g, " ");

    const rawTokens = cleaned.split(/\s+/).filter(Boolean);
    const tokens = [];

    for (let idx = 0; idx < rawTokens.length; idx++) {
      const cleanTok = cleanArabicToken(rawTokens[idx]);
      const normTok = normalizeArabicKey(cleanTok);
      if (!cleanTok || cleanTok.length <= 1) continue;
      if (/^\d+$/.test(cleanTok) && (cleanTok.length === 4 || cleanTok.length <= 2)) continue;
      if (AR_STOP_NORM.has(normTok)) continue;
      tokens.push({ raw: cleanTok, norm: normTok });
    }

    const concepts = [];
    const usedConcepts = new Set();
    let i = 0;

    while (i < tokens.length) {
      let matchedPhrase = null;
      let matchedLen = 0;

      for (let p = 0; p < AR_PHRASES.length; p++) {
        const phrase = AR_PHRASES[p];
        const len = phrase.pattern.length;
        if (i + len <= tokens.length) {
          let ok = true;
          for (let k = 0; k < len; k++) {
            if (tokens[i + k].norm !== normalizeArabicKey(phrase.pattern[k])) {
              ok = false;
              break;
            }
          }
          if (ok) {
            matchedPhrase = phrase;
            matchedLen = len;
            break;
          }
        }
      }

      if (matchedPhrase) {
        if (!usedConcepts.has(matchedPhrase.concept)) {
          usedConcepts.add(matchedPhrase.concept);
          concepts.push({
            concept: matchedPhrase.concept,
            forms: matchedPhrase.forms.slice(),
            weight: matchedPhrase.weight,
            kind: matchedPhrase.kind,
            pos: i
          });
        }
        i += matchedLen;
        continue;
      }

      const tok = tokens[i];
      if (AR_CONCEPTS_NORM[tok.norm]) {
        const entry = AR_CONCEPTS_NORM[tok.norm];
        if (!usedConcepts.has(entry.concept)) {
          usedConcepts.add(entry.concept);
          const formsCopy = entry.forms.slice();
          if (formsCopy.indexOf(tok.raw) === -1) formsCopy.push(tok.raw);
          concepts.push({
            concept: entry.concept,
            forms: formsCopy,
            weight: entry.weight,
            kind: entry.kind,
            pos: i
          });
        } else {
          const existing = concepts.find(function (c) { return c.concept === entry.concept; });
          if (existing) {
            entry.forms.forEach(function (f) {
              if (existing.forms.indexOf(f) === -1) existing.forms.push(f);
            });
            if (existing.forms.indexOf(tok.raw) === -1) existing.forms.push(tok.raw);
          }
        }
      } else {
        let weight = 62;
        let kind = "topic";
        if (AR_SCAFFOLD_WEAK_NORM.has(tok.norm)) {
          weight = 8;
          kind = "scaffold";
        } else if (AR_SCAFFOLD_MEDIUM_NORM.has(tok.norm)) {
          weight = 28;
          kind = "scaffold";
        } else if (tok.raw.length >= 5) {
          weight = 68;
        }
        const cid = "ar:" + tok.norm;
        if (!usedConcepts.has(cid)) {
          usedConcepts.add(cid);
          concepts.push({ concept: cid, forms: [tok.raw], weight: weight, kind: kind, pos: i });
        }
      }
      i++;
    }
    return concepts;
  }

  function generateArabicSlugs(text, targetWords) {
    const concepts = extractArabicConcepts(text);
    if (concepts.length === 0) return [];

    const ranked = concepts.slice().sort(function (a, b) {
      if (b.weight !== a.weight) return b.weight - a.weight;
      return a.pos - b.pos;
    });

    const strong = ranked.filter(function (c) { return c.weight >= 20; });
    const pool = strong.length >= 2 ? strong : ranked;

    if (pool.length === 1) {
      return pool[0].forms.map(function (f) { return sanitizeArSlug(f, true); })
        .filter(function (s) { return s && !isReservedOrInvalidSlug(s); })
        .slice(0, 5);
    }

    const results = [];
    const seen = new Set();

    function addSlug(parts) {
      const joined = sanitizeArSlug(parts.join("-"), true);
      if (!joined || seen.has(joined) || isReservedOrInvalidSlug(joined)) return;
      seen.add(joined);
      results.push(joined);
    }

    const entities = pool.filter(function (c) { return c.kind === "entity"; });
    const topics = pool.filter(function (c) { return c.kind === "topic"; });

    function orderArPair(c1, c2, form1, form2) {
      if (c1.kind === "topic" && c2.kind === "entity") return [form1, form2];
      if (c2.kind === "topic" && c1.kind === "entity") return [form2, form1];
      return c1.pos <= c2.pos ? [form1, form2] : [form2, form1];
    }

    if (targetWords === 2) {
      if (topics.length >= 1 && entities.length >= 1) {
        addSlug([topics[0].forms[0], entities[0].forms[0]]);
      } else {
        addSlug(orderArPair(pool[0], pool[1], pool[0].forms[0], pool[1].forms[0]));
      }

      if (entities.length >= 2) {
        const ePair = entities[0].pos <= entities[1].pos
          ? [entities[0].forms[0], entities[1].forms[0]]
          : [entities[1].forms[0], entities[0].forms[0]];
        addSlug(ePair);
      }

      if (topics.length >= 1 && entities.length >= 1 && topics[0].forms.length > 1) {
        addSlug([topics[0].forms[1], entities[0].forms[0]]);
      }

      if (entities.length >= 2 && topics.length >= 1) {
        const e2 = entities[1];
        const e2Form = e2.forms.length > 1 ? e2.forms[1] : e2.forms[0];
        const tForm = topics[0].forms.find(function (f) { return f.startsWith("ال"); }) || topics[0].forms[0];
        addSlug([tForm, e2Form]);
      } else if (topics.length >= 2) {
        addSlug(orderArPair(topics[0], topics[1], topics[0].forms[0], topics[1].forms[0]));
      }

      for (let a = 0; a < Math.min(pool.length, 5) && results.length < 5; a++) {
        for (let b = a + 1; b < Math.min(pool.length, 5) && results.length < 5; b++) {
          addSlug(orderArPair(pool[a], pool[b], pool[a].forms[0], pool[b].forms[0]));
        }
      }

      for (let a = 0; a < Math.min(pool.length, 4) && results.length < 4; a++) {
        for (let b = a + 1; b < Math.min(pool.length, 4) && results.length < 4; b++) {
          for (let fa = 0; fa < pool[a].forms.length && results.length < 4; fa++) {
            for (let fb = 0; fb < pool[b].forms.length && results.length < 4; fb++) {
              addSlug(orderArPair(pool[a], pool[b], pool[a].forms[fa], pool[b].forms[fb]));
            }
          }
        }
      }
    } else {
      if (pool.length === 2) {
        addSlug(orderArPair(pool[0], pool[1], pool[0].forms[0], pool[1].forms[0]));
        if (pool[0].forms[1]) addSlug(orderArPair(pool[0], pool[1], pool[0].forms[1], pool[1].forms[0]));
        if (pool[1].forms[1]) addSlug(orderArPair(pool[0], pool[1], pool[0].forms[0], pool[1].forms[1]));
      } else {
        if (topics.length >= 1 && entities.length >= 2) {
          const tForm = topics[0].forms.find(function (f) { return f.startsWith("ال"); }) || topics[0].forms[0];
          const adjForm = entities[1].forms.find(function (f) { return f.startsWith("ال"); }) || entities[1].forms[0];
          addSlug([tForm, adjForm, entities[0].forms[0]]);
          addSlug([topics[0].forms[0], entities[1].forms[0], entities[0].forms[0]]);
        }

        const top3 = pool.slice(0, 3).sort(function (a, b) { return a.pos - b.pos; });
        addSlug([top3[0].forms[0], top3[1].forms[0], top3[2].forms[0]]);

        for (let a = 0; a < Math.min(pool.length, 5) && results.length < 5; a++) {
          for (let b = a + 1; b < Math.min(pool.length, 5) && results.length < 5; b++) {
            for (let c = b + 1; c < Math.min(pool.length, 5) && results.length < 5; c++) {
              const triple = [pool[a], pool[b], pool[c]].sort(function (x, y) { return x.pos - y.pos; });
              addSlug([triple[0].forms[0], triple[1].forms[0], triple[2].forms[0]]);
            }
          }
        }
      }
    }

    return results.slice(0, 5);
  }

  /* =========================================================================
     7. STATIC REDIRECT FILE BUILDER & ZERO-DEPENDENCY UTF-8 ZIP EXPORTER
     ========================================================================= */

  function buildRedirectHtml(options) {
    const isAr = options.lang === "ar";
    const htmlLang = isAr ? "ar" : "en";
    const htmlDir = isAr ? "rtl" : "ltr";
    const safeTargetAttr = escapeHtmlAttr(options.targetUrl);
    const safeTargetText = escapeHtmlAttr(options.targetUrl);
    const safeTargetJs = safeJsStringLiteral(options.targetUrl);

    const rawTitle = stripControlAndDangerousChars(options.title) || options.slug.replace(/-/g, " ");
    const safeTitle = escapeHtmlAttr(rawTitle);
    const siteName = isAr
      ? "المركز الدولي للدراسات الاستراتيجية (ICSS)"
      : "International Center for Strategic Studies (ICSS)";
    const desc = stripControlAndDangerousChars(options.description) || (isAr
      ? "رابط مختصر رسمي صادر عن المركز الدولي للدراسات الاستراتيجية."
      : "Official short link to an International Center for Strategic Studies (ICSS) publication.");
    const safeDesc = escapeHtmlAttr(desc);

    const heading = isAr ? "جارٍ التحويل إلى مقال المركز الدولي للدراسات الاستراتيجية…" : "Redirecting to ICSS Article…";
    const subtext = isAr ? "سيتم نقلك تلقائياً خلال لحظات." : "You are being redirected to the International Center for Strategic Studies (ICSS).";
    const btnText = isAr ? "الانتقال إلى المقال" : "Continue to Article";
    const destLabel = isAr ? "الوجهة: " : "Destination: ";

    return [
      "<!DOCTYPE html>",
      '<html lang="' + htmlLang + '" dir="' + htmlDir + '">',
      "<head>",
      '  <meta charset="UTF-8" />',
      '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
      '  <meta http-equiv="refresh" content="0; url=' + safeTargetAttr + '" />',
      '  <meta name="robots" content="noindex, nofollow" />',
      "  <title>" + safeTitle + " — ICSS</title>",
      '  <meta property="og:type" content="article" />',
      '  <meta property="og:site_name" content="' + escapeHtmlAttr(siteName) + '" />',
      '  <meta property="og:title" content="' + safeTitle + '" />',
      '  <meta property="og:description" content="' + safeDesc + '" />',
      '  <meta property="og:url" content="' + safeTargetAttr + '" />',
      '  <meta name="twitter:card" content="summary" />',
      '  <meta name="twitter:title" content="' + safeTitle + '" />',
      '  <meta name="twitter:description" content="' + safeDesc + '" />',
      '  <link rel="canonical" href="' + safeTargetAttr + '" />',
      "  <style>",
      "    body{margin:0;min-height:100vh;display:grid;place-items:center;padding:1.5rem;font-family:'Segoe UI','Tahoma',system-ui,sans-serif;background:#f4f6fa;color:#0b1f3a}",
      "    .box{max-width:540px;width:100%;background:#fff;border:1px solid #d6dfec;border-top:4px solid #c59f4d;border-radius:12px;padding:1.5rem;box-shadow:0 8px 24px rgba(11,31,58,.08)}",
      "    h1{margin:0 0 .5rem;font-size:1.15rem}p{margin:.4rem 0;color:#435570;font-size:.94rem;line-height:1.55}",
      "    a.btn{display:inline-block;margin-top:.9rem;padding:.55rem 1.05rem;background:#0b1f3a;color:#fff;text-decoration:none;border-radius:6px;font-weight:600;font-size:.9rem}",
      "    .dest{margin-top:.75rem;font-size:.8rem;word-break:break-all;color:#657792;direction:ltr}",
      "  </style>",
      "  <script>",
      "    (function () {",
      "      var target = " + safeTargetJs + ";",
      "      try { window.location.replace(target); } catch (e) { window.location.href = target; }",
      "    })();",
      "  </" + "script>",
      "</head>",
      "<body>",
      '  <main class="box">',
      "    <h1>" + escapeHtmlAttr(heading) + "</h1>",
      "    <p>" + escapeHtmlAttr(subtext) + "</p>",
      '    <a class="btn" href="' + safeTargetAttr + '" rel="noopener noreferrer">' + escapeHtmlAttr(btnText) + "</a>",
      '    <p class="dest">' + escapeHtmlAttr(destLabel) + safeTargetText + "</p>",
      "  </main>",
      "</body>",
      "</html>",
      ""
    ].join("\n");
  }

  // Minimal CRC32 + Uncompressed PKZIP Store Builder (UTF-8 path flag 0x0800)
  const CRC_TABLE = (function () {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let j = 0; j < 8; j++) {
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      }
      t[i] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function createZipBlob(entries) {
    const encoder = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    entries.forEach(function (entry) {
      const nameBytes = encoder.encode(entry.path);
      const dataBytes = encoder.encode(entry.content);
      const crc = crc32(dataBytes);

      const localHeader = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(localHeader.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true); // UTF-8 filenames
      lv.setUint16(8, 0, true);      // STORE
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0x5421, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, dataBytes.length, true);
      lv.setUint32(22, dataBytes.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      localHeader.set(nameBytes, 30);

      localParts.push(localHeader, dataBytes);

      const centralHeader = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(centralHeader.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true); // UTF-8
      cv.setUint16(10, 0, true);     // STORE
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0x5421, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, dataBytes.length, true);
      cv.setUint32(24, dataBytes.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      centralHeader.set(nameBytes, 46);

      centralParts.push(centralHeader);
      offset += localHeader.length + dataBytes.length;
    });

    let centralSize = 0;
    centralParts.forEach(function (part) { centralSize += part.length; });

    const endRecord = new Uint8Array(22);
    const ev = new DataView(endRecord.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob(localParts.concat(centralParts, [endRecord]), { type: "application/zip" });
  }

  function triggerDownload(blobOrText, filename, mimeType) {
    const blob = blobOrText instanceof Blob ? blobOrText : new Blob([blobOrText], { type: mimeType || "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  /* =========================================================================
     8. SHARED UI UTILITIES
     ========================================================================= */

  function formatMsg(template, vars) {
    let out = template || "";
    if (!vars) return out;
    Object.keys(vars).forEach(function (k) {
      out = out.replace("{" + k + "}", String(vars[k]));
    });
    return out;
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("visible");
    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () {
      toast.classList.remove("visible");
    }, 2500);
  }

  function copyTextWithFallback(text, triggerBtn) {
    const t = I18N[state.uiLang];

    function markCopied() {
      showToast(t.toastCopied);
      if (triggerBtn) {
        const prev = triggerBtn.dataset.origLabel || triggerBtn.textContent;
        triggerBtn.dataset.origLabel = prev;
        triggerBtn.textContent = t.copied;
        triggerBtn.classList.add("copied");
        setTimeout(function () {
          triggerBtn.textContent = triggerBtn.dataset.origLabel || t.copyLink;
          triggerBtn.classList.remove("copied");
        }, 1600);
      }
    }

    function legacyCopy() {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (e) {
        ok = false;
      }
      document.body.removeChild(ta);
      if (ok) markCopied();
      else showToast(t.toastCopyFallback);
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function" && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(markCopied).catch(legacyCopy);
    } else {
      legacyCopy();
    }
  }

  function applyTheme() {
    const t = I18N[state.uiLang];
    document.documentElement.setAttribute("data-theme", state.theme);
    const iconEl = document.getElementById("themeToggleIcon");
    const labelEl = document.getElementById("themeToggleLabel");
    if (iconEl) iconEl.textContent = state.theme === "dark" ? "☀" : "☾";
    if (labelEl) labelEl.textContent = state.theme === "dark" ? t.themeLight : t.themeDark;
  }

  function applyTranslations() {
    const t = I18N[state.uiLang];
    document.documentElement.lang = state.uiLang;
    document.documentElement.dir = state.uiLang === "ar" ? "rtl" : "ltr";

    const langLabel = document.getElementById("langToggleLabel");
    if (langLabel) langLabel.textContent = t.langToggle;

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      const key = el.getAttribute("data-i18n");
      if (t[key]) el.textContent = t[key];
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      const key = el.getAttribute("data-i18n-placeholder");
      if (t[key]) el.setAttribute("placeholder", t[key]);
    });

    applyTheme();
  }

  function detectHostedBaseUrl() {
    if (window.location.protocol === "https:" || window.location.protocol === "http:") {
      const path = window.location.pathname;
      const dirPath = path.endsWith("/") ? path : path.slice(0, path.lastIndexOf("/") + 1);
      return window.location.origin + dirPath;
    }
    return "";
  }

  function loadRegistryFromHost(onDone) {
    if (window.location.protocol === "https:" || window.location.protocol === "http:") {
      fetch("./redirects.json", { cache: "no-store" })
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          return res.json();
        })
        .then(function (json) {
          if (json && Array.isArray(json.links)) {
            state.registry = json;
            state.registrySource = "live";
          }
          onDone();
        })
        .catch(function () {
          state.registrySource = "embedded";
          onDone();
        });
    } else {
      state.registrySource = "embedded";
      onDone();
    }
  }

  /* =========================================================================
     9. PUBLIC PORTAL PAGE (index.html)
     ========================================================================= */

  function initPortalPage() {
    const searchInput = document.getElementById("portalSearchInput");
    const grid = document.getElementById("portalLinksGrid");
    const emptyBanner = document.getElementById("portalEmptyBanner");
    const statusChip = document.getElementById("portalRegistryStatus");

    function renderPortal() {
      const t = I18N[state.uiLang];
      const links = (state.registry && Array.isArray(state.registry.links)) ? state.registry.links : [];
      const query = (searchInput ? searchInput.value : "").trim().toLowerCase();

      const chipTemplate = state.registrySource === "live" ? t.portalRegistryLive : t.portalRegistryOffline;
      if (statusChip) statusChip.textContent = formatMsg(chipTemplate, { n: links.length });

      const filtered = links.filter(function (item) {
        if (!query) return true;
        return (
          (item.slug || "").toLowerCase().includes(query) ||
          (item.title || "").toLowerCase().includes(query) ||
          (item.target || "").toLowerCase().includes(query)
        );
      });

      grid.textContent = "";
      if (filtered.length === 0) {
        emptyBanner.textContent = t.portalEmpty;
        emptyBanner.classList.remove("hidden");
        return;
      }
      emptyBanner.classList.add("hidden");

      const hostedBase = detectHostedBaseUrl();

      filtered.forEach(function (item) {
        const tile = document.createElement("article");
        tile.className = "link-tile";

        const head = document.createElement("div");
        head.className = "link-tile-head";

        const langBadge = document.createElement("span");
        langBadge.className = "lang-badge";
        langBadge.textContent = (item.lang || "en").toUpperCase();

        const statusBadge = document.createElement("span");
        statusBadge.className = state.registrySource === "live" ? "status-badge published" : "status-badge ready";
        statusBadge.textContent = state.registrySource === "live" ? t.statusPublished : t.statusReady;

        head.appendChild(langBadge);
        head.appendChild(statusBadge);

        const slugEl = document.createElement("div");
        slugEl.className = "link-tile-slug";
        slugEl.dir = item.lang === "ar" ? "rtl" : "ltr";
        slugEl.textContent = "/" + item.slug + "/";

        const titleEl = document.createElement("p");
        titleEl.className = "link-tile-title";
        titleEl.dir = item.lang === "ar" ? "rtl" : "ltr";
        titleEl.textContent = item.title || item.slug;

        const targetEl = document.createElement("div");
        targetEl.className = "link-tile-target";
        targetEl.textContent = item.target;

        const actions = document.createElement("div");
        actions.className = "link-tile-actions";

        const openAnchor = document.createElement("a");
        openAnchor.className = "mini-btn";
        openAnchor.href = encodeURI(item.slug) + "/index.html";
        openAnchor.textContent = t.openLink;

        const copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "mini-btn";
        copyBtn.textContent = t.copyLink;
        copyBtn.addEventListener("click", function () {
          const shareBase = hostedBase || ((state.registry.customDomain || "https://go.icss.ae").replace(/\/+$/, "") + "/");
          copyTextWithFallback(shareBase + item.slug + "/", copyBtn);
        });

        actions.appendChild(openAnchor);
        actions.appendChild(copyBtn);

        tile.appendChild(head);
        tile.appendChild(slugEl);
        tile.appendChild(titleEl);
        tile.appendChild(targetEl);
        tile.appendChild(actions);
        grid.appendChild(tile);
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", renderPortal);
    }

    document.getElementById("langToggleBtn").addEventListener("click", function () {
      state.uiLang = state.uiLang === "en" ? "ar" : "en";
      applyTranslations();
      renderPortal();
    });

    document.getElementById("themeToggleBtn").addEventListener("click", function () {
      state.theme = state.theme === "light" ? "dark" : "light";
      applyTheme();
    });

    applyTranslations();
    loadRegistryFromHost(renderPortal);
  }

  /* =========================================================================
     10. GENERATOR & REDIRECT BUILDER PAGE (generator.html)
     ========================================================================= */

  function initGeneratorPage() {
    const els = {
      enUrlInput: document.getElementById("enUrlInput"),
      arUrlInput: document.getElementById("arUrlInput"),
      enTitleInput: document.getElementById("enTitleInput"),
      arTitleInput: document.getElementById("arTitleInput"),
      enDecodedPreview: document.getElementById("enDecodedPreview"),
      arDecodedPreview: document.getElementById("arDecodedPreview"),
      enUrlError: document.getElementById("enUrlError"),
      arUrlError: document.getElementById("arUrlError"),
      enDetectedPill: document.getElementById("enDetectedPill"),
      arDetectedPill: document.getElementById("arDetectedPill"),

      baseUrlInput: document.getElementById("baseUrlInput"),
      baseUrlError: document.getElementById("baseUrlError"),
      registryFileInput: document.getElementById("registryFileInput"),
      registryCountChip: document.getElementById("registryCountChip"),

      len2Btn: document.getElementById("len2Btn"),
      len3Btn: document.getElementById("len3Btn"),
      loadSampleBtn: document.getElementById("loadSampleBtn"),
      clearAllBtn: document.getElementById("clearAllBtn"),
      generateBtn: document.getElementById("generateBtn"),
      globalAlert: document.getElementById("globalAlert"),

      resultsSection: document.getElementById("resultsSection"),
      resultsGrid: document.getElementById("resultsGrid"),

      enResultCard: document.getElementById("enResultCard"),
      enStatusBadge: document.getElementById("enStatusBadge"),
      enSourceMeta: document.getElementById("enSourceMeta"),
      enExtractedContext: document.getElementById("enExtractedContext"),
      enDomainPrefix: document.getElementById("enDomainPrefix"),
      enCustomSlugInput: document.getElementById("enCustomSlugInput"),
      enResetSlugBtn: document.getElementById("enResetSlugBtn"),
      enCopyPrimaryBtn: document.getElementById("enCopyPrimaryBtn"),
      enFullUrlPreview: document.getElementById("enFullUrlPreview"),
      enConflictBox: document.getElementById("enConflictBox"),
      enConflictText: document.getElementById("enConflictText"),
      enOverwriteWrap: document.getElementById("enOverwriteWrap"),
      enOverwriteCheck: document.getElementById("enOverwriteCheck"),
      enTestLiveBtn: document.getElementById("enTestLiveBtn"),
      enOpenLiveAnchor: document.getElementById("enOpenLiveAnchor"),
      enLiveResultBanner: document.getElementById("enLiveResultBanner"),
      enAltList: document.getElementById("enAltList"),
      enDeployNotice: document.getElementById("enDeployNotice"),

      arResultCard: document.getElementById("arResultCard"),
      arStatusBadge: document.getElementById("arStatusBadge"),
      arSourceMeta: document.getElementById("arSourceMeta"),
      arExtractedContext: document.getElementById("arExtractedContext"),
      arDomainPrefix: document.getElementById("arDomainPrefix"),
      arCustomSlugInput: document.getElementById("arCustomSlugInput"),
      arResetSlugBtn: document.getElementById("arResetSlugBtn"),
      arCopyPrimaryBtn: document.getElementById("arCopyPrimaryBtn"),
      arFullUrlPreview: document.getElementById("arFullUrlPreview"),
      arConflictBox: document.getElementById("arConflictBox"),
      arConflictText: document.getElementById("arConflictText"),
      arOverwriteWrap: document.getElementById("arOverwriteWrap"),
      arOverwriteCheck: document.getElementById("arOverwriteCheck"),
      arTestLiveBtn: document.getElementById("arTestLiveBtn"),
      arOpenLiveAnchor: document.getElementById("arOpenLiveAnchor"),
      arLiveResultBanner: document.getElementById("arLiveResultBanner"),
      arAltList: document.getElementById("arAltList"),
      arDeployNotice: document.getElementById("arDeployNotice"),

      generateRedirectsBtn: document.getElementById("generateRedirectsBtn"),
      exportRedirectsBtn: document.getElementById("exportRedirectsBtn"),
      builderAlert: document.getElementById("builderAlert"),
      generatedPackageArea: document.getElementById("generatedPackageArea"),
      packageSummaryChip: document.getElementById("packageSummaryChip"),
      downloadRegistryBtn: document.getElementById("downloadRegistryBtn"),
      copyRegistryBtn: document.getElementById("copyRegistryBtn"),
      filePreviewList: document.getElementById("filePreviewList")
    };

    function getActiveBasePrefix() {
      if (state.baseUrlConfigured && state.baseUrl) {
        return state.baseUrl;
      }
      return "https://go.icss.ae/";
    }

    function updateRegistryChip() {
      const t = I18N[state.uiLang];
      const count = (state.registry && Array.isArray(state.registry.links)) ? state.registry.links.length : 0;
      els.registryCountChip.textContent = formatMsg(t.registryLoadedChip, { n: count });
    }

    function findRegistryEntry(slug) {
      if (!slug || !state.registry || !Array.isArray(state.registry.links)) return null;
      const lower = slug.toLowerCase();
      return state.registry.links.find(function (item) {
        return (item.slug || "").toLowerCase() === lower;
      }) || null;
    }

    function updateClearButtons() {
      document.querySelectorAll(".clear-field-btn").forEach(function (btn) {
        const target = document.getElementById(btn.dataset.clear);
        if (target && target.value.trim().length > 0) btn.classList.remove("hidden");
        else btn.classList.add("hidden");
      });
    }

    function updateUrlLivePreview(inputEl, previewEl, pillEl) {
      const t = I18N[state.uiLang];
      const raw = inputEl.value.trim();
      if (!raw) {
        previewEl.classList.add("hidden");
        previewEl.textContent = "";
        pillEl.classList.add("hidden");
        pillEl.textContent = "";
        return;
      }
      const parsed = validateAndExtractUrl(raw);
      if (parsed.valid) {
        if (parsed.detectedLang === "ar") {
          pillEl.textContent = t.detectedAr;
          pillEl.classList.remove("hidden");
        } else if (parsed.detectedLang === "en") {
          pillEl.textContent = t.detectedEn;
          pillEl.classList.remove("hidden");
        } else if (parsed.detectedLang === "mixed") {
          pillEl.textContent = t.detectedMixed;
          pillEl.classList.remove("hidden");
        } else {
          pillEl.classList.add("hidden");
        }
        if (/%[0-9A-Fa-f]{2}/.test(raw) || parsed.detectedLang === "ar") {
          previewEl.textContent = t.decodedPrefix + parsed.decodedPath;
          previewEl.classList.remove("hidden");
        } else {
          previewEl.classList.add("hidden");
        }
      } else {
        pillEl.classList.add("hidden");
        previewEl.classList.add("hidden");
      }
    }

    function parseBaseUrlInput() {
      const t = I18N[state.uiLang];
      const raw = stripControlAndDangerousChars(els.baseUrlInput.value);
      els.baseUrlInput.classList.remove("is-invalid");
      els.baseUrlError.classList.add("hidden");
      els.baseUrlError.textContent = "";

      if (!raw) {
        state.baseUrl = "";
        state.baseUrlConfigured = false;
        return true;
      }

      let parsed;
      try {
        parsed = new URL(raw);
      } catch (e) {
        els.baseUrlInput.classList.add("is-invalid");
        els.baseUrlError.textContent = t.errInvalidBaseUrl;
        els.baseUrlError.classList.remove("hidden");
        state.baseUrlConfigured = false;
        return false;
      }

      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        els.baseUrlInput.classList.add("is-invalid");
        els.baseUrlError.textContent = t.errInvalidBaseUrl;
        els.baseUrlError.classList.remove("hidden");
        state.baseUrlConfigured = false;
        return false;
      }

      let href = parsed.origin + parsed.pathname;
      if (!href.endsWith("/")) href += "/";
      state.baseUrl = href;
      state.baseUrlConfigured = true;
      return true;
    }

    function setCardStatus(lang, statusKey) {
      const t = I18N[state.uiLang];
      const cardState = state[lang];
      cardState.status = statusKey;

      const badgeEl = lang === "en" ? els.enStatusBadge : els.arStatusBadge;
      const noticeEl = lang === "en" ? els.enDeployNotice : els.arDeployNotice;
      const openAnchor = lang === "en" ? els.enOpenLiveAnchor : els.arOpenLiveAnchor;
      const slugInput = lang === "en" ? els.enCustomSlugInput : els.arCustomSlugInput;
      const slug = lang === "en" ? sanitizeEnSlug(slugInput.value, true) : sanitizeArSlug(slugInput.value, true);

      const map = {
        generated: { cls: "generated", label: t.statusGenerated, notice: t.undeployedNotice },
        ready: { cls: "ready", label: t.statusReady, notice: t.readyNotice },
        published: { cls: "published", label: t.statusPublished, notice: t.publishedNotice },
        verified: { cls: "verified", label: t.statusVerified, notice: t.verifiedNotice },
        failed: { cls: "failed", label: t.statusFailed, notice: t.failedNotice }
      };

      const cfg = map[statusKey] || map.generated;
      badgeEl.className = "status-badge " + cfg.cls;
      badgeEl.textContent = cfg.label;
      noticeEl.textContent = cfg.notice;

      // Never display an undeployed URL as a working public link
      if ((statusKey === "published" || statusKey === "verified") && state.baseUrlConfigured && slug) {
        openAnchor.href = state.baseUrl + encodeURI(slug) + "/";
        openAnchor.classList.remove("hidden");
      } else {
        openAnchor.removeAttribute("href");
        openAnchor.classList.add("hidden");
      }
    }

    function evaluateSlugConflicts(lang) {
      const t = I18N[state.uiLang];
      const isEn = lang === "en";
      const slugInput = isEn ? els.enCustomSlugInput : els.arCustomSlugInput;
      const conflictBox = isEn ? els.enConflictBox : els.arConflictBox;
      const conflictText = isEn ? els.enConflictText : els.arConflictText;
      const overwriteWrap = isEn ? els.enOverwriteWrap : els.arOverwriteWrap;
      const overwriteCheck = isEn ? els.enOverwriteCheck : els.arOverwriteCheck;
      const cardState = state[lang];

      const slug = isEn ? sanitizeEnSlug(slugInput.value, true) : sanitizeArSlug(slugInput.value, true);
      const otherLang = isEn ? "ar" : "en";
      const otherInput = isEn ? els.arCustomSlugInput : els.enCustomSlugInput;
      const otherSlug = state[otherLang].active
        ? (otherLang === "en" ? sanitizeEnSlug(otherInput.value, true) : sanitizeArSlug(otherInput.value, true))
        : "";

      conflictBox.classList.add("hidden");
      overwriteWrap.classList.add("hidden");
      cardState.hasConflict = false;
      cardState.conflictTarget = "";

      if (!slug || isReservedOrInvalidSlug(slug)) {
        conflictText.textContent = t.errReservedSlug;
        conflictBox.classList.remove("hidden");
        cardState.hasConflict = true;
        return;
      }

      if (otherSlug && slug.toLowerCase() === otherSlug.toLowerCase()) {
        conflictText.textContent = t.errDuplicateEnAr;
        conflictBox.classList.remove("hidden");
        cardState.hasConflict = true;
        return;
      }

      const existing = findRegistryEntry(slug);
      if (existing) {
        const sameTarget = existing.target === cardState.targetUrl;
        if (sameTarget && state.registrySource === "live") {
          setCardStatus(lang, "published");
        } else {
          conflictText.textContent = formatMsg(t.errConflictExists, { slug: slug, target: existing.target });
          conflictBox.classList.remove("hidden");
          overwriteWrap.classList.remove("hidden");
          cardState.hasConflict = true;
          cardState.conflictTarget = existing.target;
          if (!overwriteCheck.checked) {
            return;
          }
        }
      }
    }

    function updateUrlPreviewForLang(lang) {
      const isEn = lang === "en";
      const prefix = getActiveBasePrefix();
      const prefixEl = isEn ? els.enDomainPrefix : els.arDomainPrefix;
      const slugInput = isEn ? els.enCustomSlugInput : els.arCustomSlugInput;
      const previewEl = isEn ? els.enFullUrlPreview : els.arFullUrlPreview;
      const slug = isEn ? sanitizeEnSlug(slugInput.value, true) : sanitizeArSlug(slugInput.value, true);

      prefixEl.textContent = prefix;
      previewEl.textContent = prefix + (slug ? slug + "/" : "");
    }

    function renderResultCard(lang, config) {
      const t = I18N[state.uiLang];
      const isEn = lang === "en";
      const card = isEn ? els.enResultCard : els.arResultCard;
      const sourceMeta = isEn ? els.enSourceMeta : els.arSourceMeta;
      const contextEl = isEn ? els.enExtractedContext : els.arExtractedContext;
      const customInput = isEn ? els.enCustomSlugInput : els.arCustomSlugInput;
      const resetBtn = isEn ? els.enResetSlugBtn : els.arResetSlugBtn;
      const altList = isEn ? els.enAltList : els.arAltList;
      const overwriteCheck = isEn ? els.enOverwriteCheck : els.arOverwriteCheck;
      const liveBanner = isEn ? els.enLiveResultBanner : els.arLiveResultBanner;

      liveBanner.classList.add("hidden");
      overwriteCheck.checked = false;

      if (!config || config.suggestions.length === 0) {
        state[lang].active = false;
        card.classList.add("hidden");
        return false;
      }

      const primarySlug = config.suggestions[0];
      state[lang].active = true;
      state[lang].targetUrl = config.targetUrl;
      state[lang].title = config.title;
      state[lang].section = config.section;
      state[lang].extractedTitle = config.displayText;
      state[lang].recommendedSlug = primarySlug;
      state[lang].suggestions = config.suggestions;

      sourceMeta.textContent = config.sourceLabel;

      contextEl.textContent = "";
      contextEl.dir = state.uiLang === "ar" ? "rtl" : "ltr";
      if (config.section) {
        const secStrong = document.createElement("strong");
        secStrong.textContent = t.sectionPrefix;
        contextEl.appendChild(secStrong);
        const secSpan = document.createElement("span");
        secSpan.dir = "auto";
        secSpan.textContent = config.section;
        contextEl.appendChild(secSpan);
        contextEl.appendChild(document.createTextNode("  |  "));
      }
      const titleStrong = document.createElement("strong");
      titleStrong.textContent = t.extractedPrefix;
      contextEl.appendChild(titleStrong);
      const titleSpan = document.createElement("span");
      titleSpan.dir = isEn ? "ltr" : "rtl";
      titleSpan.style.unicodeBidi = "isolate";
      titleSpan.textContent = config.displayText;
      contextEl.appendChild(titleSpan);
      contextEl.classList.remove("hidden");

      customInput.value = primarySlug;
      resetBtn.classList.add("hidden");
      updateUrlPreviewForLang(lang);
      setCardStatus(lang, "generated");

      altList.textContent = "";
      const alts = config.suggestions.length > 1 ? config.suggestions.slice(1) : config.suggestions;
      const prefix = getActiveBasePrefix();

      alts.forEach(function (slug) {
        const li = document.createElement("li");
        li.className = "alt-item";

        const urlSpan = document.createElement("span");
        urlSpan.className = "alt-url";
        urlSpan.textContent = prefix + slug + "/";

        const actions = document.createElement("div");
        actions.className = "alt-actions";

        const useBtn = document.createElement("button");
        useBtn.type = "button";
        useBtn.className = "mini-btn";
        useBtn.textContent = t.useBtn;
        useBtn.addEventListener("click", function () {
          customInput.value = slug;
          updateUrlPreviewForLang(lang);
          resetBtn.classList.toggle("hidden", slug === state[lang].recommendedSlug);
          setCardStatus(lang, "generated");
          evaluateSlugConflicts(lang);
          if (state[otherLang(lang)].active) evaluateSlugConflicts(otherLang(lang));
        });

        const copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "mini-btn";
        copyBtn.textContent = t.copyLink;
        copyBtn.addEventListener("click", function () {
          copyTextWithFallback(getActiveBasePrefix() + slug + "/", copyBtn);
        });

        actions.appendChild(useBtn);
        actions.appendChild(copyBtn);
        li.appendChild(urlSpan);
        li.appendChild(actions);
        altList.appendChild(li);
      });

      evaluateSlugConflicts(lang);
      card.classList.remove("hidden");
      return true;
    }

    function otherLang(lang) {
      return lang === "en" ? "ar" : "en";
    }

    function clearValidation() {
      els.enUrlInput.classList.remove("is-invalid");
      els.arUrlInput.classList.remove("is-invalid");
      els.enUrlError.classList.add("hidden");
      els.arUrlError.classList.add("hidden");
      els.globalAlert.classList.add("hidden");
      els.builderAlert.classList.add("hidden");
    }

    function showBanner(el, type, msg) {
      el.textContent = msg;
      el.className = "alert-banner " + type;
    }

    function handleGenerate(silent) {
      const t = I18N[state.uiLang];
      clearValidation();
      parseBaseUrlInput();

      // Invalidate previously built package when regenerating links
      state.generatedPackage = null;
      els.exportRedirectsBtn.disabled = true;
      els.generatedPackageArea.classList.add("hidden");

      const rawEnUrl = els.enUrlInput.value.trim();
      const rawArUrl = els.arUrlInput.value.trim();
      const rawEnTitle = stripControlAndDangerousChars(els.enTitleInput.value);
      const rawArTitle = stripControlAndDangerousChars(els.arTitleInput.value);

      if (!rawEnUrl && !rawArUrl) {
        els.resultsSection.classList.add("hidden");
        if (!silent) showBanner(els.globalAlert, "error", t.errNothingToGenerate);
        return;
      }

      const parsedEn = rawEnUrl ? validateAndExtractUrl(rawEnUrl) : { empty: true };
      const parsedAr = rawArUrl ? validateAndExtractUrl(rawArUrl) : { empty: true };

      let hasUrlError = false;
      if (!parsedEn.empty && !parsedEn.valid) {
        els.enUrlInput.classList.add("is-invalid");
        els.enUrlError.textContent = t[parsedEn.errorKey];
        els.enUrlError.classList.remove("hidden");
        hasUrlError = true;
      }
      if (!parsedAr.empty && !parsedAr.valid) {
        els.arUrlInput.classList.add("is-invalid");
        els.arUrlError.textContent = t[parsedAr.errorKey];
        els.arUrlError.classList.remove("hidden");
        hasUrlError = true;
      }

      let enConfig = null;
      let arConfig = null;

      // Never invent destination URLs: each language card uses only its provided destination URL
      if (parsedEn.valid) {
        const kwText = rawEnTitle
          ? (parsedEn.extractedTitle ? rawEnTitle + " " + parsedEn.extractedTitle : rawEnTitle)
          : parsedEn.extractedTitle;
        if (!kwText) {
          els.enUrlError.textContent = t.errNoSlug;
          els.enUrlError.classList.remove("hidden");
        } else {
          const isArInEnBox = !rawEnTitle && parsedEn.detectedLang === "ar";
          const suggestions = isArInEnBox
            ? generateArabicSlugs(kwText, state.wordLength)
            : generateEnglishSlugs(kwText, state.wordLength);
          const cfg = {
            suggestions: suggestions,
            targetUrl: parsedEn.targetUrl,
            title: rawEnTitle || parsedEn.extractedTitle,
            section: parsedEn.section,
            displayText: rawEnTitle || parsedEn.extractedTitle,
            sourceLabel: rawEnTitle ? t.sourceBoth : t.sourceUrl
          };
          if (isArInEnBox && !parsedAr.valid) arConfig = cfg;
          else enConfig = cfg;
        }
      }

      if (parsedAr.valid) {
        const kwText = rawArTitle
          ? (parsedAr.extractedTitle ? rawArTitle + " " + parsedAr.extractedTitle : rawArTitle)
          : parsedAr.extractedTitle;
        if (!kwText) {
          els.arUrlError.textContent = t.errNoSlug;
          els.arUrlError.classList.remove("hidden");
        } else {
          const isEnInArBox = !rawArTitle && parsedAr.detectedLang === "en";
          const suggestions = isEnInArBox
            ? generateEnglishSlugs(kwText, state.wordLength)
            : generateArabicSlugs(kwText, state.wordLength);
          const cfg = {
            suggestions: suggestions,
            targetUrl: parsedAr.targetUrl,
            title: rawArTitle || parsedAr.extractedTitle,
            section: parsedAr.section,
            displayText: rawArTitle || parsedAr.extractedTitle,
            sourceLabel: rawArTitle ? t.sourceBoth : t.sourceUrl
          };
          if (isEnInArBox && !enConfig) enConfig = cfg;
          else arConfig = cfg;
        }
      }

      const enShown = renderResultCard("en", enConfig);
      const arShown = renderResultCard("ar", arConfig);

      if (enShown || arShown) {
        els.resultsSection.classList.remove("hidden");
        els.resultsGrid.classList.toggle("single-col", !(enShown && arShown));
      } else {
        els.resultsSection.classList.add("hidden");
        if (!hasUrlError && !silent && !els.enUrlError.textContent && !els.arUrlError.textContent) {
          showBanner(els.globalAlert, "error", t.errNoSlug);
        }
      }
    }

    function handleGenerateRedirects() {
      const t = I18N[state.uiLang];
      els.builderAlert.classList.add("hidden");

      const activeLangs = [];
      if (state.en.active) activeLangs.push("en");
      if (state.ar.active) activeLangs.push("ar");

      if (activeLangs.length === 0) {
        showBanner(els.builderAlert, "error", t.errNothingToGenerate);
        return;
      }

      // Re-verify conflicts & overwrite confirmations
      let blocked = false;
      activeLangs.forEach(function (lang) {
        evaluateSlugConflicts(lang);
        const overwriteCheck = lang === "en" ? els.enOverwriteCheck : els.arOverwriteCheck;
        if (state[lang].hasConflict) {
          if (state[lang].conflictTarget && overwriteCheck.checked) {
            return; // explicitly confirmed overwrite
          }
          blocked = true;
        }
      });

      if (blocked) {
        showBanner(els.builderAlert, "error", t.errOverwriteRequired);
        return;
      }

      const files = [];
      const updatedLinks = (state.registry && Array.isArray(state.registry.links))
        ? state.registry.links.slice()
        : [];

      activeLangs.forEach(function (lang) {
        const isEn = lang === "en";
        const slugInput = isEn ? els.enCustomSlugInput : els.arCustomSlugInput;
        const slug = isEn ? sanitizeEnSlug(slugInput.value, true) : sanitizeArSlug(slugInput.value, true);
        slugInput.value = slug;
        const cardState = state[lang];

        const htmlContent = buildRedirectHtml({
          lang: lang,
          slug: slug,
          targetUrl: cardState.targetUrl,
          title: cardState.title || cardState.extractedTitle,
          description: ""
        });

        files.push({
          path: slug + "/index.html",
          content: htmlContent
        });

        const newRecord = {
          slug: slug,
          lang: lang,
          target: cardState.targetUrl,
          title: cardState.title || cardState.extractedTitle || slug,
          description: lang === "ar"
            ? "رابط مختصر صادر عن المركز الدولي للدراسات الاستراتيجية (ICSS)."
            : "Official short link to an ICSS publication."
        };

        const idx = updatedLinks.findIndex(function (item) {
          return (item.slug || "").toLowerCase() === slug.toLowerCase();
        });
        if (idx !== -1) updatedLinks[idx] = newRecord;
        else updatedLinks.push(newRecord);

        setCardStatus(lang, "ready");
      });

      const updatedRegistryObj = {
        schemaVersion: (state.registry && state.registry.schemaVersion) || 1,
        organization: (state.registry && state.registry.organization) || "International Center for Strategic Studies (ICSS)",
        customDomain: (state.registry && state.registry.customDomain) || "https://go.icss.ae",
        links: updatedLinks
      };
      const registryJson = JSON.stringify(updatedRegistryObj, null, 2) + "\n";

      state.generatedPackage = {
        files: files,
        registryJson: registryJson,
        updatedRegistryObj: updatedRegistryObj
      };

      els.exportRedirectsBtn.disabled = false;
      els.packageSummaryChip.textContent = formatMsg(t.packageSummary, { files: files.length });

      // Render file previews safely
      els.filePreviewList.textContent = "";
      files.forEach(function (f) {
        const item = document.createElement("div");
        item.className = "file-preview-item";

        const head = document.createElement("div");
        head.className = "file-preview-head";

        const pathSpan = document.createElement("span");
        pathSpan.className = "file-path-code";
        pathSpan.textContent = f.path;

        const btnGroup = document.createElement("div");
        btnGroup.className = "head-actions";

        const copyFileBtn = document.createElement("button");
        copyFileBtn.type = "button";
        copyFileBtn.className = "mini-btn";
        copyFileBtn.textContent = t.copySingleFile;
        copyFileBtn.addEventListener("click", function () {
          copyTextWithFallback(f.content, copyFileBtn);
        });

        const dlFileBtn = document.createElement("button");
        dlFileBtn.type = "button";
        dlFileBtn.className = "mini-btn";
        dlFileBtn.textContent = t.downloadSingleFile;
        dlFileBtn.addEventListener("click", function () {
          triggerDownload(f.content, f.path.replace("/", "-"), "text/html;charset=utf-8");
        });

        btnGroup.appendChild(copyFileBtn);
        btnGroup.appendChild(dlFileBtn);
        head.appendChild(pathSpan);
        head.appendChild(btnGroup);

        const pre = document.createElement("pre");
        pre.className = "code-preview";
        pre.textContent = f.content;

        item.appendChild(head);
        item.appendChild(pre);
        els.filePreviewList.appendChild(item);
      });

      els.generatedPackageArea.classList.remove("hidden");
    }

    function handleTestLiveLink(lang) {
      const t = I18N[state.uiLang];
      const isEn = lang === "en";
      const slugInput = isEn ? els.enCustomSlugInput : els.arCustomSlugInput;
      const bannerEl = isEn ? els.enLiveResultBanner : els.arLiveResultBanner;
      const slug = isEn ? sanitizeEnSlug(slugInput.value, true) : sanitizeArSlug(slugInput.value, true);

      if (!parseBaseUrlInput() || !state.baseUrlConfigured || !state.baseUrl) {
        showBanner(bannerEl, "warning", t.errNoBaseForTest);
        return;
      }

      if (!slug || isReservedOrInvalidSlug(slug)) {
        showBanner(bannerEl, "error", t.errReservedSlug);
        return;
      }

      const testUrl = state.baseUrl + encodeURI(slug) + "/";
      showBanner(bannerEl, "warning", t.liveTesting);

      fetch(testUrl, { method: "GET", cache: "no-store" })
        .then(function (res) {
          if (!res.ok) {
            setCardStatus(lang, "failed");
            showBanner(bannerEl, "error", formatMsg(t.liveNotFoundMsg, { status: res.status }));
            return null;
          }
          return res.text().then(function (body) {
            const expected = state[lang].targetUrl;
            if (body && expected && body.indexOf(expected) !== -1) {
              setCardStatus(lang, "verified");
              showBanner(bannerEl, "success", formatMsg(t.liveVerifiedMsg, { status: res.status }));
            } else {
              setCardStatus(lang, "failed");
              showBanner(bannerEl, "error", t.liveMismatchMsg);
            }
          });
        })
        .catch(function () {
          // Cross-origin CORS error on file:// or custom domain: keep honest status & offer manual tab open
          const anchor = isEn ? els.enOpenLiveAnchor : els.arOpenLiveAnchor;
          anchor.href = testUrl;
          anchor.classList.remove("hidden");
          showBanner(bannerEl, "warning", t.liveCorsNotice);
        });
    }

    // Event bindings
    els.langToggleBtn = document.getElementById("langToggleBtn");
    els.themeToggleBtn = document.getElementById("themeToggleBtn");

    els.langToggleBtn.addEventListener("click", function () {
      state.uiLang = state.uiLang === "en" ? "ar" : "en";
      applyTranslations();
      updateRegistryChip();
      updateUrlLivePreview(els.enUrlInput, els.enDecodedPreview, els.enDetectedPill);
      updateUrlLivePreview(els.arUrlInput, els.arDecodedPreview, els.arDetectedPill);
      if (!els.resultsSection.classList.contains("hidden")) {
        handleGenerate(true);
      }
    });

    els.themeToggleBtn.addEventListener("click", function () {
      state.theme = state.theme === "light" ? "dark" : "light";
      applyTheme();
    });

    [els.len2Btn, els.len3Btn].forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.wordLength = Number(btn.dataset.length);
        els.len2Btn.setAttribute("aria-pressed", state.wordLength === 2 ? "true" : "false");
        els.len3Btn.setAttribute("aria-pressed", state.wordLength === 3 ? "true" : "false");
        if (!els.resultsSection.classList.contains("hidden")) handleGenerate(true);
      });
    });

    els.generateBtn.addEventListener("click", function () { handleGenerate(false); });

    [els.enUrlInput, els.enTitleInput, els.arUrlInput, els.arTitleInput].forEach(function (inp) {
      inp.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          handleGenerate(false);
        }
      });
      inp.addEventListener("input", function () {
        updateClearButtons();
        if (inp === els.enUrlInput) updateUrlLivePreview(els.enUrlInput, els.enDecodedPreview, els.enDetectedPill);
        if (inp === els.arUrlInput) updateUrlLivePreview(els.arUrlInput, els.arDecodedPreview, els.arDetectedPill);
      });
    });

    els.baseUrlInput.addEventListener("input", function () {
      parseBaseUrlInput();
      if (state.en.active) {
        updateUrlPreviewForLang("en");
        setCardStatus("en", state.en.status);
      }
      if (state.ar.active) {
        updateUrlPreviewForLang("ar");
        setCardStatus("ar", state.ar.status);
      }
    });

    els.registryFileInput.addEventListener("change", function (e) {
      const t = I18N[state.uiLang];
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        try {
          const parsed = JSON.parse(String(reader.result || ""));
          if (!parsed || !Array.isArray(parsed.links)) throw new Error("bad");
          state.registry = parsed;
          state.registrySource = "file";
          updateRegistryChip();
          showToast(formatMsg(t.toastRegistryLoaded, { n: parsed.links.length }));
          if (state.en.active) evaluateSlugConflicts("en");
          if (state.ar.active) evaluateSlugConflicts("ar");
        } catch (err) {
          showBanner(els.globalAlert, "error", t.errInvalidRegistryFile);
        }
      };
      reader.readAsText(file, "UTF-8");
    });

    document.querySelectorAll(".clear-field-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const target = document.getElementById(btn.dataset.clear);
        if (target) {
          target.value = "";
          target.focus();
          updateClearButtons();
          if (target === els.enUrlInput) updateUrlLivePreview(els.enUrlInput, els.enDecodedPreview, els.enDetectedPill);
          if (target === els.arUrlInput) updateUrlLivePreview(els.arUrlInput, els.arDecodedPreview, els.arDetectedPill);
        }
      });
    });

    els.clearAllBtn.addEventListener("click", function () {
      els.enUrlInput.value = "";
      els.enTitleInput.value = "";
      els.arUrlInput.value = "";
      els.arTitleInput.value = "";
      state.en.active = false;
      state.ar.active = false;
      state.generatedPackage = null;
      els.exportRedirectsBtn.disabled = true;
      els.generatedPackageArea.classList.add("hidden");
      els.resultsSection.classList.add("hidden");
      els.enResultCard.classList.add("hidden");
      els.arResultCard.classList.add("hidden");
      clearValidation();
      updateClearButtons();
      updateUrlLivePreview(els.enUrlInput, els.enDecodedPreview, els.enDetectedPill);
      updateUrlLivePreview(els.arUrlInput, els.arDecodedPreview, els.arDetectedPill);
      showToast(I18N[state.uiLang].toastCleared);
    });

    els.loadSampleBtn.addEventListener("click", function () {
      els.enUrlInput.value = "https://icss.ae/digital-media/view/the-role-of-american-institutions-and-research-centers-in-policymaking-regarding-the-arabian-gulf";
      els.arUrlInput.value = "https://icss.ae/studies/view/%D8%AF%D9%88%D8%B1-%D8%A7%D9%84%D9%85%D8%A4%D8%B3%D8%B3%D8%A7%D8%AA-%D9%88%D9%85%D8%B1%D8%A7%D9%83%D8%B2-%D8%A7%D9%84%D8%A3%D8%A8%D8%AD%D8%A7%D8%AB-%D8%A7%D9%84%D8%A3%D9%85%D8%B1%D9%8A%D9%83%D9%8A%D8%A9-%D9%81%D9%8A-%D8%B5%D9%86%D8%B9-%D8%A7%D9%84%D8%B3%D9%8A%D8%A7%D8%B3%D8%A7%D8%AA-%D8%AA%D8%AC%D8%A7%D9%87-%D8%A7%D9%84%D8%AE%D9%84%D9%8A%D8%AC-%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A";
      els.enTitleInput.value = "";
      els.arTitleInput.value = "";
      updateClearButtons();
      updateUrlLivePreview(els.enUrlInput, els.enDecodedPreview, els.enDetectedPill);
      updateUrlLivePreview(els.arUrlInput, els.arDecodedPreview, els.arDetectedPill);
      handleGenerate(false);
    });

    function wireSlugEditor(lang) {
      const isEn = lang === "en";
      const input = isEn ? els.enCustomSlugInput : els.arCustomSlugInput;
      const resetBtn = isEn ? els.enResetSlugBtn : els.arResetSlugBtn;
      const copyBtn = isEn ? els.enCopyPrimaryBtn : els.arCopyPrimaryBtn;
      const overwriteCheck = isEn ? els.enOverwriteCheck : els.arOverwriteCheck;
      const testBtn = isEn ? els.enTestLiveBtn : els.arTestLiveBtn;
      const sanitizeFn = isEn ? sanitizeEnSlug : sanitizeArSlug;

      input.addEventListener("input", function () {
        const s = sanitizeFn(input.value, false);
        if (input.value !== s) input.value = s;
        const trimmed = sanitizeFn(s, true);
        updateUrlPreviewForLang(lang);
        resetBtn.classList.toggle("hidden", trimmed === state[lang].recommendedSlug);
        setCardStatus(lang, "generated");
        evaluateSlugConflicts(lang);
        if (state[otherLang(lang)].active) evaluateSlugConflicts(otherLang(lang));
        state.generatedPackage = null;
        els.exportRedirectsBtn.disabled = true;
      });

      input.addEventListener("blur", function () {
        input.value = sanitizeFn(input.value, true);
        updateUrlPreviewForLang(lang);
        evaluateSlugConflicts(lang);
      });

      resetBtn.addEventListener("click", function () {
        input.value = state[lang].recommendedSlug;
        updateUrlPreviewForLang(lang);
        resetBtn.classList.add("hidden");
        setCardStatus(lang, "generated");
        evaluateSlugConflicts(lang);
      });

      copyBtn.addEventListener("click", function () {
        const slug = sanitizeFn(input.value, true);
        if (!slug) {
          showToast(I18N[state.uiLang].toastEmptySlug);
          return;
        }
        input.value = slug;
        updateUrlPreviewForLang(lang);
        copyTextWithFallback(getActiveBasePrefix() + slug + "/", copyBtn);
      });

      overwriteCheck.addEventListener("change", function () {
        els.builderAlert.classList.add("hidden");
      });

      testBtn.addEventListener("click", function () {
        handleTestLiveLink(lang);
      });
    }

    wireSlugEditor("en");
    wireSlugEditor("ar");

    els.generateRedirectsBtn.addEventListener("click", handleGenerateRedirects);

    els.exportRedirectsBtn.addEventListener("click", function () {
      if (!state.generatedPackage) return;
      const entries = state.generatedPackage.files.slice();
      entries.push({ path: "redirects.json", content: state.generatedPackage.registryJson });
      const zipBlob = createZipBlob(entries);
      triggerDownload(zipBlob, "icss-redirect-bundle.zip", "application/zip");
      showToast(I18N[state.uiLang].toastExported);
    });

    els.downloadRegistryBtn.addEventListener("click", function () {
      if (!state.generatedPackage) return;
      triggerDownload(state.generatedPackage.registryJson, "redirects.json", "application/json;charset=utf-8");
    });

    els.copyRegistryBtn.addEventListener("click", function () {
      if (!state.generatedPackage) return;
      copyTextWithFallback(state.generatedPackage.registryJson, els.copyRegistryBtn);
    });

    // Auto-populate base URL if hosted on HTTP/HTTPS
    const hostedBase = detectHostedBaseUrl();
    if (hostedBase) {
      els.baseUrlInput.value = hostedBase;
      state.baseUrl = hostedBase;
      state.baseUrlConfigured = true;
    }

    applyTranslations();
    loadRegistryFromHost(function () {
      updateRegistryChip();
    });
  }

  /* =========================================================================
     11. BOOTSTRAP
     ========================================================================= */

  const page = document.body ? document.body.getAttribute("data-page") : "";
  if (page === "portal") {
    initPortalPage();
  } else if (page === "generator") {
    initGeneratorPage();
  }
})();
