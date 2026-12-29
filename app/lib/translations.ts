export type Lang = "ar" | "en";

// ─── UI Strings ───────────────────────────────────────────────────────────────
export const t = {
  ar: {
    navShops:        "الورش",
    navMap:          "الخريطة",
    navAbout:        "من نحن",
    navRegisterCta:  "سجّل ورشتك",
    backToHome:      "العودة للرئيسية",
    workshopsTitle:  "ورش السيارات",
    workshopsSubtitle: "تصفح أفضل الورش المتخصصة في القاهرة",
    workshopsSearch: "ابحث عن ورشة أو خدمة...",
    allCategories:   "الكل",
    shopUnit:        "ورشة",
    noResults:       "لا توجد نتائج — جرب كلمة بحث أخرى",
    topRated:        "الأعلى تقييماً",
    btnView:         "عرض",
    btnMessage:      "تواصل",
    btnCall:         "اتصال",
    mapListHeading:  "الورش القريبة",
    catHeading:      "تصفح حسب التخصص",
    featuredHeading: "ورش مميزة",
    viewAll:         "عرض الكل",
    howHeading:      "إزاي الموقع بيشتغل؟",
    howSubhead:      "ثلاث خطوات بسيطة توصلك لأقرب ورشة متخصصة",
    footerCtaH:      "صاحب ورشة؟ انضم مجاناً",
    footerCtaBody:   "سجّل ورشتك على المنصة واوصل لآلاف العملاء في منطقتك — مجاناً خلال فترة البيتا.",
    footerCtaBtn:    "سجّل ورشتك",
    footerCopy:      " 2026 ورشة. جميع الحقوق محفوظة.",

    // App-wide
    appName:         "ورشة",
    reviewUnit:      "تقييم",
    btnWhatsApp:     "واتساب",
    lang:            "EN",

    // Map page
    mapPageTitle:    "خريطة الورش",
    mapPageSubtitle: "ابحث عن ورشة قريبة منك على الخريطة",

    // Category/shop pages
    shopsFoundSuffix: "ورشة",
    shopNotFound:     "الورشة غير موجودة",
    backToCategory:   "العودة إلى قسم",
    getDirections:    "الاتجاهات",
    servicesOffered:  "الخدمات المقدمة",
    aboutShop:        "عن الورشة",
    aboutShopBody:    "تعرّف على خدمات الورشة وتواصل معها مباشرة.",
    noShopsYet:      "لا توجد ورش في هذا القسم حالياً",

    // About page
    aboutTitle:         "من نحن",
    aboutMissionBody:   "ورشة هي منصة مصرية بتربط أصحاب السيارات بأفضل الورش المتخصصة في القاهرة — بسهولة وشفافية.",
    aboutWhyTitle:      "ليه ورشة؟",
    aboutWhyBody:       "صعب تلاقي ورشة موثوقة؟ إحنا بنحل المشكلة دي — كل الورش معروضة بتقييمات حقيقية وعناوين واضحة.",
    aboutHowTitle:      "إزاي بيشتغل؟",
    aboutTeamTitle:     "الفريق",
    aboutTeamBody:      "بنيناه في القاهرة لخدمة القاهرة.",
    aboutContact:  "تواصل معنا",
    aboutContactBody:   "لأي استفسار أو شراكة تواصل معنا على واتساب.",

    // Services page
    servicesTitle:    "خدماتنا",
    servicesSubtitle: "تخصصات متعددة في مكان واحد",

    // List-shop / form page
    formNote:          "مجاناً خلال فترة البيتا",
    listShopTitle:     "سجّل ورشتك",
    listShopSubtitle:  "انضم لآلاف العملاء اللي بيدوّروا على ورشة موثوقة كل يوم.",
    listShopBenefits:  "ليه تنضم؟",
    listShopFormTitle: "بيانات الورشة",
    listingsTitle:     "الورش المسجلة",
    listingsSubtitle:  "الورش اللي سجّلت نفسها على المنصة",
    formName:          "اسم الورشة",
    formOwner:         "اسم صاحب الورشة",
    formPhone:         "رقم الموبايل",
    formArea:          "المنطقة",
    formCategory:      "التخصص",
    formDesc:          "وصف الخدمات (اختياري)",
    formSubmit:        "سجّل الورشة",
    formSuccess:       " تم استلام طلبك! هنتواصل معاك قريباً.",

    // Auth page
    title:    "إنشاء حساب",
    sub:      "انضم لمنصة ورشة",
    roleLabel:"نوع الحساب",
    carTitle: "صاحب سيارة",
    carDesc:  "بدوّر على ورشة موثوقة",
    shopTitle:"صاحب ورشة",
    shopDesc: "سجّل ورشتك واوصل لعملاء جدد",
    name:     "الاسم",
    phone:    "رقم الموبايل",
    email:    "البريد الإلكتروني",
    pass:     "كلمة المرور",
    passHint: "(٨ أحرف على الأقل)",
    loading:  "جاري التسجيل...",
    btn:      "إنشاء حساب",
    have:     "عندك حساب؟",
    login:    "تسجيل الدخول",
    noAcc:    "مش عندك حساب؟",
    reg:      "إنشاء حساب",

    suggestions: [
      "تغيير زيت",
      "تكييف السيارة",
      "إطارات",
      "كهرباء سيارات",
      "دهان وسمكرة",
      "غسيل وتلميع",
      "فحص شامل",
      "فلتر هواء",
      "بطارية",
      "جير بوكس",
      "شكمان",
      "ديناميك وفرامل",
    ],
    steps: [
      { step: "1", icon: "", title: "ابحث عن خدمة",   body: "اكتب المشكلة أو الخدمة اللي محتاجها وهنلاقيلك أقرب الورش المتخصصة." },
      { step: "2", icon: "", title: "اختار الورشة",    body: "شوف التقييمات والمراجعات واختار الورشة اللي تناسبك وقريبة منك." },
      { step: "3", icon: "", title: "تواصل مباشرة",   body: "تواصل مع الورشة على واتساب وحدد موعدك بكل سهولة." },
      { step: "4", icon: "", title: "سلّم عربيتك",    body: "روح الورشة وسلّم العربية وتابع الشغل بكل راحة." },
    ],
  },
  en: {
    navShops:        "Workshops",
    navMap:          "Map",
    navAbout:        "About",
    navRegisterCta:  "List your shop",
    backToHome:      "Back to home",
    workshopsTitle:  "Car Workshops",
    workshopsSubtitle: "Browse the best specialised workshops in Cairo",
    workshopsSearch: "Search for a workshop or service...",
    allCategories:   "All",
    shopUnit:        "workshops",
    noResults:       "No results — try a different search",
    topRated:        "Top rated",
    btnView:         "View",
    btnMessage:      "Message",
    btnCall:         "Call",
    mapListHeading:  "Nearby workshops",
    catHeading:      "Browse by specialisation",
    featuredHeading: "Featured Workshops",
    viewAll:         "View all",
    howHeading:      "How does it work?",
    howSubhead:      "Three simple steps to find the nearest specialist workshop",
    footerCtaH:      "Own a workshop? Join for free",
    footerCtaBody:   "List your workshop on the platform and reach thousands of customers in your area — free during the beta period.",
    footerCtaBtn:    "List your shop",
    footerCopy:      " 2026 Warsha. All rights reserved.",

    // App-wide
    appName:         "Warsha",
    reviewUnit:      "reviews",
    btnWhatsApp:     "WhatsApp",
    lang:            "عربي",

    // Map page
    mapPageTitle:    "Workshop Map",
    mapPageSubtitle: "Find a workshop near you on the map",

    // Category/shop pages
    shopsFoundSuffix: "workshops",
    shopNotFound:     "Workshop not found",
    backToCategory:   "Back to category",
    getDirections:    "Get directions",
    servicesOffered:  "Services offered",
    aboutShop:        "About this workshop",
    aboutShopBody:    "Explore the workshop's services and contact it directly.",
    noShopsYet:      "No workshops in this category yet",

    // About page
    aboutTitle:         "About Us",
    aboutMissionBody:   "Warsha is an Egyptian platform connecting car owners with the best specialist workshops in Cairo — easily and transparently.",
    aboutWhyTitle:      "Why Warsha?",
    aboutWhyBody:       "Finding a trusted workshop is hard. We solve that — every workshop listed with real ratings and clear locations.",
    aboutHowTitle:      "How it works",
    aboutTeamTitle:     "The team",
    aboutTeamBody:      "Built in Cairo, for Cairo.",
    aboutContact:  "Contact us",
    aboutContactBody:   "For enquiries or partnerships reach us on WhatsApp.",

    // Services page
    servicesTitle:    "Our Services",
    servicesSubtitle: "Multiple specialisations in one place",

    // List-shop / form page
    formNote:          "Free during the beta period",
    listShopTitle:     "List your shop",
    listShopSubtitle:  "Join thousands of customers looking for a trusted workshop every day.",
    listShopBenefits:  "Why join?",
    listShopFormTitle: "Shop details",
    listingsTitle:     "Listed workshops",
    listingsSubtitle:  "Workshops that have registered on the platform",
    formName:          "Shop name",
    formOwner:         "Owner name",
    formPhone:         "Mobile number",
    formArea:          "Area",
    formCategory:      "Specialisation",
    formDesc:          "Service description (optional)",
    formSubmit:        "List my shop",
    formSuccess:       " Request received! We'll be in touch soon.",

    // Auth page
    title:    "Create account",
    sub:      "Join the Warsha platform",
    roleLabel:"Account type",
    carTitle: "Car owner",
    carDesc:  "Looking for a trusted workshop",
    shopTitle:"Workshop owner",
    shopDesc: "List your shop and reach new customers",
    name:     "Full name",
    phone:    "Mobile number",
    email:    "Email address",
    pass:     "Password",
    passHint: "(at least 8 characters)",
    loading:  "Creating account...",
    btn:      "Create account",
    have:     "Already have an account?",
    login:    "Sign in",
    noAcc:    "Don't have an account?",
    reg:      "Create account",

    suggestions: [
      "Oil change",
      "AC repair",
      "Tyres",
      "Auto electrician",
      "Body & paint",
      "Car wash & detail",
      "Full inspection",
      "Air filter",
      "Battery",
      "Gearbox",
      "Exhaust",
      "Brakes",
    ],
    steps: [
      { step: "1", icon: "", title: "Search for a service", body: "Type the problem or service you need and we'll find the nearest specialist workshops." },
      { step: "2", icon: "", title: "Choose a workshop",    body: "Browse ratings and reviews and choose the workshop that suits you best." },
      { step: "3", icon: "", title: "Contact directly",     body: "Message the workshop on WhatsApp and book your appointment easily." },
      { step: "4", icon: "", title: "Drop off your car",    body: "Head to the workshop, drop off your car and track the work stress-free." },
    ],
  },
};

// ─── Categories ───────────────────────────────────────────────────────────────
export type Subcategory = { id: string; ar: string; en: string; icon: string };

export const CATEGORIES = [
  {
    id: "mechanical", ar: "ميكانيكا", en: "Mechanical", icon: "",
    count: { ar: "٢٠+", en: "20+" }, accent: "#E8730A",
    description: { ar: "إصلاح المحرك، الفرامل، والتعليق", en: "Engine, brakes, suspension & more" },
    subcategories: [
      { id: "engine",       ar: "المحرك",      en: "Engine",       icon: "" },
      { id: "suspension",   ar: "التعليق",     en: "Suspension",   icon: "" },
      { id: "brakes",       ar: "الفرامل",     en: "Brakes",       icon: "" },
      { id: "transmission", ar: "ناقل الحركة", en: "Transmission", icon: "" },
    ] as Subcategory[],
  },
  {
    id: "interior", ar: "تشطيب داخلي", en: "Interior", icon: "",
    count: { ar: "٥+", en: "5+" }, accent: "#3B82F6",
    description: { ar: "صوتيات، إضاءة، شاشات، جلد مقاعد وإكسسوارات", en: "Audio, lighting, screens, leather seats & accessories" },
    subcategories: [
      { id: "sound_system",   ar: "نظام الصوت",       en: "Sound system",       icon: "" },
      { id: "led_lighting",   ar: "إضاءة LED",        en: "LED lighting",       icon: "" },
      { id: "steering_wheel", ar: "الدركسيون",        en: "Steering wheel",     icon: "" },
      { id: "screens",        ar: "الشاشات",          en: "Screens",            icon: "" },
      { id: "interior_acc",   ar: "إكسسوارات داخلية", en: "Interior accessories", icon: "" },
    ] as Subcategory[],
  },
  {
    id: "exterior", ar: "تشطيب خارجي", en: "Exterior", icon: "",
    count: { ar: "٣+", en: "3+" }, accent: "#10B981",
    description: { ar: "سبويلر، سبليتر، بودي كيت وإكسسوارات خارجية", en: "Spoilers, splitters, body kits & exterior accessories" },
    subcategories: [
      { id: "spoiler",       ar: "سبويلر",              en: "Spoiler",              icon: "" },
      { id: "splitter",      ar: "سبليتر",              en: "Splitter",             icon: "" },
      { id: "side_skirt",    ar: "سايد سكيرت",         en: "Side skirts",          icon: "▬" },
      { id: "body_kit",      ar: "بودي كيت",           en: "Body kit",             icon: "" },
      { id: "exterior_acc",  ar: "إكسسوارات خارجية",   en: "Exterior accessories", icon: "" },
    ] as Subcategory[],
  },
  {
    id: "performance", ar: "أداء وتيونينج", en: "Performance", icon: "",
    count: { ar: "٣+", en: "3+" }, accent: "#EF4444",
    description: { ar: "تيونينج، شكمان، وبرمجة ECU", en: "Tuning, exhaust & ECU programming" },
    subcategories: [
      { id: "tuning",      ar: "تيونينج عام",      en: "General tuning",    icon: "" },
      { id: "air_intake",  ar: "فلتر هواء رياضي",  en: "Air intake",        icon: "" },
      { id: "exhaust",     ar: "الشكمان",          en: "Exhaust",           icon: "" },
      { id: "ecu",         ar: "برمجة ECU",        en: "ECU tuning",        icon: "" },
      { id: "spark_plugs", ar: "بوجيهات رياضية",  en: "Sport spark plugs", icon: "" },
    ] as Subcategory[],
  },
  {
    id: "diagnostics", ar: "دياجنوستيك", en: "Diagnostics", icon: "",
    count: { ar: "٣+", en: "3+" }, accent: "#06B6D4",
    description: { ar: "فحص كمبيوتر وأعطال السيارة", en: "Computer diagnostics & fault codes" },
    subcategories: [] as Subcategory[],
  },
  {
    id: "tires", ar: "إطارات وجنوط", en: "Tyres & Rims", icon: "",
    count: { ar: "٧+", en: "7+" }, accent: "#F59E0B",
    description: { ar: "تركيب، ضبط زوايا، وصبغ جنوط", en: "Fitting, alignment & rim painting" },
    subcategories: [
      { id: "tyre_fitting", ar: "تركيب إطارات", en: "Tyre fitting",    icon: "" },
      { id: "alignment",    ar: "ضبط الزوايا",  en: "Wheel alignment", icon: "" },
      { id: "rim_painting", ar: "صبغ الجنوط",   en: "Rim painting",    icon: "" },
      { id: "balancing",    ar: "موازنة العجل", en: "Wheel balancing", icon: "" },
    ] as Subcategory[],
  },
  {
    id: "paint_wrap", ar: "دهان وتغليف", en: "Paint & Wrap", icon: "",
    count: { ar: "٣+", en: "3+" }, accent: "#EC4899",
    description: { ar: "دهان، تغليف، وتلوين كاليبر", en: "Full paint, wrap & caliper coating" },
    subcategories: [
      { id: "full_paint",     ar: "دهان كامل ودوكو",      en: "Full paint job",        icon: "" },
      { id: "car_wrap",       ar: "تغليف السيارة",        en: "Car wrap",              icon: "" },
      { id: "caliper_wrap",   ar: "تلوين كاليبر الفرامل", en: "Brake caliper coating", icon: "" },
      { id: "interior_wrap",  ar: "تغليف داخلي",          en: "Interior wrap",         icon: "" },
      { id: "colour_accents", ar: "تلوين وإضافات لونية",  en: "Colour accents",        icon: "" },
    ] as Subcategory[],
  },
  {
    id: "car_protection", ar: "حماية السيارة", en: "Car protection", icon: "",
    count: { ar: "٥+", en: "5+" }, accent: "#8B5CF6",
    description: { ar: "سيراميك، تغليف حماية PPF، ونانو", en: "Ceramic coating, PPF & nano protection" },
    subcategories: [
      { id: "ceramic_coating", ar: "سيراميك",          en: "Ceramic coating",       icon: "" },
      { id: "ppf",             ar: "تغليف حماية PPF",  en: "Paint protection film", icon: "" },
      { id: "window_tint",     ar: "تظليل الزجاج",     en: "Window tinting",        icon: "" },
      { id: "undercoating",    ar: "حماية تحت الشاسيه", en: "Undercoating",         icon: "" },
    ] as Subcategory[],
  },
  {
    id: "car_wash", ar: "غسيل وتفصيل", en: "Car wash & detailing", icon: "",
    count: { ar: "٧+", en: "7+" }, accent: "#0EA5E9",
    description: { ar: "غسيل، تلميع، تفصيل كامل، وتنظيف داخلي وخارجي", en: "Wash, polish, full detailing & interior cleaning" },
    subcategories: [
      { id: "hand_wash",             ar: "غسيل يدوي",           en: "Hand wash",               icon: "" },
      { id: "foam_wash",             ar: "غسيل فوم",            en: "Foam wash",               icon: "" },
      { id: "interior_vac",          ar: "شفط وتنظيف داخلي",    en: "Interior vacuum & clean", icon: "" },
      { id: "full_detail",           ar: "تفصيل وتلميع كامل",   en: "Full detail & polish",    icon: "" },
      { id: "headlight_restoration", ar: "تجديد الكشافات",      en: "Headlight restoration",   icon: "" },
      { id: "engine_bay",            ar: "تنظيف غرفة المحرك",   en: "Engine bay cleaning",     icon: "" },
    ] as Subcategory[],
  },
  {
    id: "glass_repair", ar: "زجاج السيارات", en: "Auto glass", icon: "",
    count: { ar: "٢+", en: "2+" }, accent: "#64748B",
    description: { ar: "تغيير وإصلاح كسور زجاج السيارة", en: "Windscreen replacement & repair" },
    subcategories: [
      { id: "windscreen",   ar: "زجاج أمامي",       en: "Windscreen",   icon: "" },
      { id: "side_windows", ar: "زجاج جانبي",       en: "Side windows", icon: "" },
      { id: "crack_repair", ar: "إصلاح شروخ",       en: "Crack repair", icon: "" },
      { id: "tint_removal", ar: "إزالة تظليل قديم", en: "Tint removal", icon: "" },
    ] as Subcategory[],
  },
  {
    id: "car_ac", ar: "تكييف السيارات", en: "Car A/C", icon: "",
    count: { ar: "١+", en: "1+" }, accent: "#38BDF8",
    description: { ar: "صيانة وتركيب تكييف السيارة", en: "A/C service, installation & repair" },
    subcategories: [
      { id: "ac_service",   ar: "صيانة دورية", en: "Regular service",   icon: "" },
      { id: "gas_recharge", ar: "شحن فريون",    en: "Gas recharge",      icon: "" },
      { id: "compressor",   ar: "كمبروسور",     en: "Compressor",        icon: "" },
      { id: "ac_install",   ar: "تركيب وحدات", en: "Unit installation", icon: "" },
    ] as Subcategory[],
  },
  {
    id: "auto_electric", ar: "كهرباء السيارات", en: "Auto electrics", icon: "",
    count: { ar: "٢+", en: "2+" }, accent: "#EAB308",
    description: { ar: "بطاريات، دينامو، أسلاك، وإلكترونيات السيارة", en: "Batteries, alternator, wiring & car electronics" },
    subcategories: [
      { id: "battery",      ar: "بطاريات",            en: "Batteries",            icon: "" },
      { id: "alternator",   ar: "دينامو وسلف",         en: "Alternator & starter", icon: "" },
      { id: "wiring",       ar: "عزل وتوصيلات",        en: "Wiring & insulation",  icon: "" },
      { id: "ecu_electric", ar: "كمبيوتر وإلكترونيات", en: "ECU & electronics",    icon: "" },
      { id: "lights",       ar: "إضاءة السيارة",       en: "Car lighting",         icon: "" },
    ] as Subcategory[],
  },
];// ─── Shops ────────────────────────────────────────────────────────────────────
export const SHOPS = [

  // ── MECHANICAL — Madinaty / Sherouk ──────────────────────────────────────
  { id: 105,  name: "AutoLube Express",                   area: { ar: "مدينة الشروق",              en: "Sherouk City" },                   rating: 4.5, reviews: 12, category: "mechanical",     subcategory: "engine",          tags: { ar: ["تغيير زيت", "زيوت وفلاتر"],                                     en: ["Oil change", "Oils & filters"] },                                  lat: 30.1602077, lng: 31.658392,   phone: null },
  { id: 106,  name: "German Kraft",                       area: { ar: "كرافت زون — مدينتي",        en: "Craft Zone — Madinaty" },          rating: 4.6, reviews: 0,  category: "mechanical",     subcategory: "engine",          tags: { ar: ["صيانة مرسيدس", "قطع غيار أصلية"],                              en: ["Mercedes service", "Original spare parts"] },                      lat: 30.0768131, lng: 31.6753053,  phone: null },
  { id: 107,  name: "American Land Car Service",          area: { ar: "كرافت زون — مدينتي",        en: "Craft Zone — Madinaty" },          rating: 4.5, reviews: 0,  category: "mechanical",     subcategory: "engine",          tags: { ar: ["صيانة عامة", "تغيير زيت"],                                     en: ["General service", "Oil change"] },                                  lat: 30.0722409, lng: 31.6736938,  phone: null },
  { id: 108,  name: "المتحدة لصيانة السيارات",           area: { ar: "كرافت زون — مدينتي",        en: "Craft Zone — Madinaty" },          rating: 4.5, reviews: 0,  category: "mechanical",     subcategory: "engine",          tags: { ar: ["صيانة عامة", "كهرباء سيارات", "فرامل"],                        en: ["General maintenance", "Auto electrics", "Brakes"] },               lat: 30.0723825, lng: 31.6724746,  phone: null },
  { id: 109,  name: "100 Plus",                           area: { ar: "كرافت زون — مدينتي",        en: "Craft Zone — Madinaty" },          rating: 4.5, reviews: 0,  category: "mechanical",     subcategory: "engine",          tags: { ar: ["صيانة متخصصة", "قطع غيار"],                                    en: ["Specialist service", "Spare parts"] },                              lat: 30.0723706, lng: 31.6717233,  phone: null },
  { id: 110,  name: "AlHabiba Auto MG Service Center",    area: { ar: "كرافت زون — مدينتي",        en: "Craft Zone — Madinaty" },          rating: 4.6, reviews: 0,  category: "mechanical",     subcategory: "engine",          tags: { ar: ["صيانة MG", "مركز خدمة معتمد"],                                 en: ["MG service center", "Authorized service"] },                        lat: 30.072364,  lng: 31.6715279,  phone: null },
  { id: 111,  name: "C.S Mercedes Benz Service Center",   area: { ar: "كرافت زون — مدينتي",        en: "Craft Zone — Madinaty" },          rating: 4.7, reviews: 0,  category: "mechanical",     subcategory: "engine",          tags: { ar: ["صيانة مرسيدس", "خدمة معتمدة"],                                 en: ["Mercedes Benz service", "Certified center"] },                      lat: 30.0723819, lng: 31.6704331,  phone: null },
  { id: 112,  name: "El Saba Auto Service",               area: { ar: "مدينة الشروق",              en: "Sherouk City" },                   rating: 4.5, reviews: 0,  category: "mechanical",     subcategory: "engine",          tags: { ar: ["صيانة عامة", "كهرباء سيارات"],                                 en: ["General service", "Auto electrics"] },                              lat: 30.1648122, lng: 31.6210379,  phone: null },
  { id: 113,  name: "European Service Center",            area: { ar: "مدينة الشروق",              en: "Sherouk City" },                   rating: 4.6, reviews: 0,  category: "mechanical",     subcategory: "engine",          tags: { ar: ["صيانة سيارات أوروبية", "فحص إلكتروني"],                        en: ["European car service", "Electronic diagnostics"] },                 lat: 30.1648487, lng: 31.6238271,  phone: null },
  { id: 114,  name: "MATIC AUTO — ŠKODA Service",         area: { ar: "مدينة الشروق",              en: "Sherouk City" },                   rating: 4.7, reviews: 0,  category: "mechanical",     subcategory: "engine",          tags: { ar: ["صيانة سكودا", "مركز خدمة معتمد"],                              en: ["ŠKODA service", "Authorized service"] },                            lat: 30.1630018, lng: 31.6150887,  phone: null },
  { id: 115,  name: "KIA Al Shorouk",                     area: { ar: "مدينة الشروق",              en: "Sherouk City" },                   rating: 4.6, reviews: 0,  category: "mechanical",     subcategory: "engine",          tags: { ar: ["صيانة كيا", "مركز خدمة معتمد"],                                en: ["KIA service center", "Authorized service"] },                       lat: 30.164368,  lng: 31.621078,   phone: null },
  { id: 116,  name: "Nacita Auto Care",                   area: { ar: "كرافت زون — مدينتي",        en: "Craft Zone — Madinaty" },          rating: 4.7, reviews: 0,  category: "mechanical",     subcategory: "engine",          tags: { ar: ["صيانة شاملة", "إطارات", "غسيل"],                               en: ["Full service", "Tyres", "Car wash"] },                              lat: 30.0724,    lng: 31.6715,     phone: "19725" },
  { id: 117,  name: "صيانة رينو مدينتي — EIM",           area: { ar: "مدينتي",                    en: "Madinaty" },                       rating: 4.6, reviews: 0,  category: "mechanical",     subcategory: "engine",          tags: { ar: ["صيانة رينو", "مركز خدمة معتمد"],                               en: ["Renault service", "Authorized center"] },                           lat: 30.1041237, lng: 31.6049483,  phone: null },

  // ── TYRES & RIMS ──────────────────────────────────────────────────────────
  { id: 601,  name: "Ghataty — Michelin Tyres & Services",area: { ar: "كرافت زون بلوك ١ — مدينتي", en: "Craft Zone Block 1 — Madinaty" }, rating: 5.0, reviews: 5,  category: "tires",          subcategory: "tyre_fitting",    tags: { ar: ["ميشلان", "هانكوك", "بطاريات VARTA", "تركيب وموازنة"],          en: ["Michelin", "Hankook", "VARTA batteries", "Fitting & balancing"] },  lat: 30.07236,   lng: 31.66902,    phone: "+201066046551" },
  { id: 602,  name: "ACDelco — مؤسسة أشرف أبو إسماعيل", area: { ar: "كرافت زون — مدينتي",        en: "Craft Zone — Madinaty" },          rating: 4.5, reviews: 0,  category: "tires",          subcategory: "tyre_fitting",    tags: { ar: ["إطارات ACDelco", "بطاريات", "تركيب"],                          en: ["ACDelco tyres", "Batteries", "Fitting"] },                          lat: 30.0722604, lng: 31.6703279,  phone: null },
  { id: 603,  name: "Fit & Fix Madinaty 2",               area: { ar: "كرافت زون — مدينتي",        en: "Craft Zone — Madinaty" },          rating: 4.6, reviews: 0,  category: "tires",          subcategory: "tyre_fitting",    tags: { ar: ["بريدجستون", "تركيب إطارات", "ضبط زوايا"],                      en: ["Bridgestone", "Tyre fitting", "Wheel alignment"] },                  lat: 30.0724375, lng: 31.6701875,  phone: null },
  { id: 604,  name: "ElAggar Auto Tires",                  area: { ar: "كرافت زون — مدينتي",        en: "Craft Zone — Madinaty" },          rating: 4.5, reviews: 0,  category: "tires",          subcategory: "tyre_fitting",    tags: { ar: ["إطارات", "موازنة", "ضبط زوايا"],                               en: ["Tyres", "Balancing", "Alignment"] },                                lat: 30.0723795, lng: 31.6706798,  phone: null },
  { id: 605,  name: "Kandil Tires — قنديل للإطارات",     area: { ar: "كرافت زون محل ١٤ — مدينتي", en: "Craft Zone Shop 14 — Madinaty" }, rating: 4.5, reviews: 0,  category: "tires",          subcategory: "tyre_fitting",    tags: { ar: ["إطارات", "تركيب", "موازنة عجل"],                               en: ["Tyres", "Fitting", "Wheel balancing"] },                            lat: 30.072372,  lng: 31.6712423,  phone: null },
  { id: 606,  name: "Elzamlout Tire & Auto Service",      area: { ar: "كرافت زون — مدينتي",        en: "Craft Zone — Madinaty" },          rating: 4.5, reviews: 0,  category: "tires",          subcategory: "tyre_fitting",    tags: { ar: ["إطارات", "صيانة سيارات", "ضبط زوايا"],                         en: ["Tyres", "Auto service", "Alignment"] },                             lat: 30.0722696, lng: 31.672394,   phone: null },
  { id: 607,  name: "Ashrafco Madinaty",                   area: { ar: "مدينتي",                    en: "Madinaty" },                       rating: 4.7, reviews: 0,  category: "tires",          subcategory: "tyre_fitting",    tags: { ar: ["إطارات", "جنوط رياضية", "بطاريات"],                            en: ["Tyres", "Sport rims", "Batteries"] },                               lat: 30.1042348, lng: 31.604333,   phone: "15021" },

  // ── CAR WASH & DETAILING ──────────────────────────────────────────────────
  { id: 901,  name: "212 Car Wash",                        area: { ar: "مدينتي",                    en: "Madinaty" },                       rating: 4.5, reviews: 0,  category: "car_wash",       subcategory: "foam_wash",       tags: { ar: ["غسيل فوم", "غسيل خارجي", "تلميع"],                             en: ["Foam wash", "Exterior wash", "Polish"] },                           lat: 30.0723947, lng: 31.6700663,  phone: null },
  { id: 902,  name: "Wash Box",                            area: { ar: "مدينتي",                    en: "Madinaty" },                       rating: 4.6, reviews: 0,  category: "car_wash",       subcategory: "full_detail",     tags: { ar: ["غسيل كامل", "شفط داخلي", "تلميع"],                             en: ["Full wash", "Interior vacuum", "Polish"] },                         lat: 30.0732445, lng: 31.6752871,  phone: null },
  { id: 903,  name: "AUTO TIME",                           area: { ar: "كرافت زون — مدينتي",        en: "Craft Zone — Madinaty" },          rating: 4.5, reviews: 0,  category: "car_wash",       subcategory: "foam_wash",       tags: { ar: ["غسيل سيارات", "تلميع"],                                        en: ["Car wash", "Polishing"] },                                          lat: 30.0722649, lng: 31.6718219,  phone: null },
  { id: 904,  name: "Oreo Car Detailing",                  area: { ar: "كرافت زون بلوك ٩ — مدينتي", en: "Craft Zone Block 9 — Madinaty" }, rating: 4.7, reviews: 0,  category: "car_wash",       subcategory: "full_detail",     tags: { ar: ["تلميع", "سيراميك نانو", "حماية PPF"],                          en: ["Polishing", "Nano ceramic", "PPF protection"] },                    lat: 30.0724,    lng: 31.6753,     phone: "+201092221382" },

  // ── CAR PROTECTION ────────────────────────────────────────────────────────
  { id: 701,  name: "Ceramic Pro Madinaty",                area: { ar: "كرافت زون — مدينتي",        en: "Craft Zone — Madinaty" },          rating: 4.8, reviews: 0,  category: "car_protection", subcategory: "ceramic_coating", tags: { ar: ["سيراميك برو", "تغليف PPF", "حماية طلاء"],                      en: ["Ceramic Pro", "PPF wrapping", "Paint protection"] },                lat: 30.0722905, lng: 31.673427,   phone: null },
  { id: 702,  name: "EXOTICA Nano Ceramic",                area: { ar: "كرافت زون — مدينتي",        en: "Craft Zone — Madinaty" },          rating: 4.6, reviews: 0,  category: "car_protection", subcategory: "ceramic_coating", tags: { ar: ["سيراميك نانو", "تلميع", "حماية طلاء"],                         en: ["Nano ceramic", "Polishing", "Paint protection"] },                   lat: 30.0723486, lng: 31.6722368,  phone: null },

  // ── AUTO GLASS ────────────────────────────────────────────────────────────
  { id: 1001, name: "Dr. Khaled Autoglass — Madinaty",    area: { ar: "كرافت زون — مدينتي",        en: "Craft Zone — Madinaty" },          rating: 4.7, reviews: 0,  category: "glass_repair",   subcategory: "windscreen",      tags: { ar: ["تغيير زجاج أمامي", "إصلاح شروخ"],                              en: ["Windscreen replacement", "Crack repair"] },                         lat: 30.072364,  lng: 31.6693188,  phone: null },
  { id: 1002, name: "Dr. Khaled Autoglass — الشروق",     area: { ar: "مدينة الشروق",              en: "Sherouk City" },                   rating: 4.7, reviews: 0,  category: "glass_repair",   subcategory: "windscreen",      tags: { ar: ["تغيير زجاج أمامي", "إصلاح شروخ"],                              en: ["Windscreen replacement", "Crack repair"] },                         lat: 30.1642611, lng: 31.6202034,  phone: null },
  { id: 1003, name: "DR.Khaled Autoglass",               area: { ar: "القاهرة",                   en: "Cairo" },                           rating: 0,   reviews: 0,  category: "glass_repair",   subcategory: "windscreen",      tags: { ar: ["زجاج سيارات", "تغيير زجاج", "إصلاح شروخ"],                     en: ["Auto glass", "Glass replacement", "Crack repair"] },                 lat: 30.084683,  lng: 31.3278202, phone: "01006316063" },

  // ── CAR A/C ───────────────────────────────────────────────────────────────
  { id: 1101, name: "Brothercond For Air Conditioning",   area: { ar: "كرافت زون — مدينتي",        en: "Craft Zone — Madinaty" },          rating: 4.7, reviews: 0,  category: "car_ac",         subcategory: "ac_service",      tags: { ar: ["صيانة تكييف", "شحن فريون", "تركيب وحدات"],                     en: ["A/C maintenance", "Gas recharge", "Unit installation"] },           lat: 30.072347,  lng: 31.6730658,  phone: "+201222211310" },

  // ── PAINT & WRAP ──────────────────────────────────────────────────────────
  { id: 401,  name: "French Motors Service — Body & Paint",area: { ar: "مدينة الشروق",              en: "Sherouk City" },                   rating: 4.6, reviews: 0,  category: "paint_wrap",     subcategory: "full_paint",      tags: { ar: ["دهان كامل", "إصلاح هيكل"],                                     en: ["Full respray", "Body repair"] },                                    lat: 30.1635603, lng: 31.6151848,  phone: null },

  // ── INTERIOR ──────────────────────────────────────────────────────────────
  { id: 1201, name: "المصرية لكماليات السيارات",          area: { ar: "كرافت زون — مدينتي",        en: "Craft Zone — Madinaty" },          rating: 4.6, reviews: 0,  category: "interior",       subcategory: "interior_acc",    tags: { ar: ["إكسسوارات داخلية", "إكسسوارات خارجية"],                        en: ["Interior accessories", "Exterior accessories"] },                   lat: 30.0757013, lng: 31.6753169,  phone: null },
  { id: 1202, name: "محسن الباشا لرفاهية السيارات",      area: { ar: "كرافت زون — مدينتي",        en: "Craft Zone — Madinaty" },          rating: 4.6, reviews: 0,  category: "interior",       subcategory: "interior_acc",    tags: { ar: ["إكسسوارات فاخرة", "تجهيزات داخلية"],                           en: ["Luxury accessories", "Interior fittings"] },                        lat: 30.0721834, lng: 31.6716504,  phone: null },

  // ── AUTO ELECTRICS ────────────────────────────────────────────────────────
  { id: 1301, name: "صيانة كهرباء السيارات — مدينتي",   area: { ar: "كرافت زون — مدينتي",        en: "Craft Zone — Madinaty" },          rating: 4.5, reviews: 0,  category: "auto_electric",  subcategory: "wiring",          tags: { ar: ["كهرباء عامة", "عزل أسلاك", "تشخيص"],                          en: ["General electrics", "Wiring", "Diagnostics"] },                     lat: 30.0724,    lng: 31.6720,     phone: null },
  { id: 1302, name: "بطاريات وكهرباء السيارات — مدينتي",area: { ar: "كرافت زون — مدينتي",        en: "Craft Zone — Madinaty" },          rating: 4.5, reviews: 0,  category: "auto_electric",  subcategory: "battery",         tags: { ar: ["بطاريات VARTA", "بطاريات Bosch", "شحن وتركيب"],               en: ["VARTA batteries", "Bosch batteries", "Installation"] },             lat: 30.0723,    lng: 31.6715,     phone: null },

  // ── NEW CAIRO — PROTECTION ─────────────────────────────────────────────────
  { id: 1401, name: "Diamond Cover - Car Paint Protection",area: { ar: "القاهرة الجديدة",          en: "New Cairo" },                      rating: 4.7, reviews: 0,  category: "car_protection", subcategory: "ppf",             tags: { ar: ["حماية طلاء", "PPF", "تغليف حماية"],                            en: ["Paint protection", "PPF", "Car wrap"] },                            lat: 30.020305,  lng: 31.422305,   phone: null },
  { id: 1402, name: "Protect Me Egypt",                    area: { ar: "القاهرة الجديدة",          en: "New Cairo" },                      rating: 4.6, reviews: 0,  category: "car_protection", subcategory: "ppf",             tags: { ar: ["حماية PPF", "تغليف حماية", "سيراميك"],                         en: ["PPF protection", "Ceramic coating", "Paint protection"] },           lat: 29.974352,  lng: 31.481993,   phone: null },
  { id: 1403, name: "Dr Nano Protection",                  area: { ar: "القاهرة الجديدة",          en: "New Cairo" },                      rating: 4.7, reviews: 0,  category: "car_protection", subcategory: "ceramic_coating", tags: { ar: ["نانو سيراميك", "حماية طلاء", "تلميع"],                         en: ["Nano ceramic", "Paint protection", "Polishing"] },                   lat: 29.973874,  lng: 31.480521,   phone: null },
  { id: 1431, name: "Diamond Cover - New Cairo 2",         area: { ar: "القاهرة الجديدة",          en: "New Cairo" },                      rating: 4.7, reviews: 0,  category: "car_protection", subcategory: "ppf",             tags: { ar: ["حماية طلاء", "PPF", "تغليف حماية"],                            en: ["Paint protection", "PPF", "Car wrap"] },                            lat: 30.019554,  lng: 31.422423,   phone: null },

  // ── NEW CAIRO — MECHANICAL ─────────────────────────────────────────────────
  { id: 1404, name: "Car Guide Garage",                    area: { ar: "القاهرة الجديدة",          en: "New Cairo" },                      rating: 4.5, reviews: 0,  category: "mechanical",     subcategory: "engine",          tags: { ar: ["صيانة عامة", "إصلاح سيارات", "تشخيص"],                        en: ["General service", "Car repair", "Diagnostics"] },                   lat: 29.971738,  lng: 31.482366,   phone: null },
  { id: 1407, name: "XCAR Elite Automobile Services",      area: { ar: "القاهرة الجديدة",          en: "New Cairo" },                      rating: 4.7, reviews: 0,  category: "mechanical",     subcategory: "engine",          tags: { ar: ["صيانة سيارات", "ميكانيكا", "قطع غيار"],                        en: ["Car service", "Mechanical", "Spare parts"] },                       lat: 29.973483,  lng: 31.480607,   phone: null },
  { id: 1408, name: "Mansco Peugeot - New Cairo",          area: { ar: "القاهرة الجديدة",          en: "New Cairo" },                      rating: 4.6, reviews: 0,  category: "mechanical",     subcategory: "engine",          tags: { ar: ["صيانة بيجو", "خدمة معتمدة", "قطع غيار أصلية"],                en: ["Peugeot service", "Authorized service", "Original parts"] },         lat: 29.973222,  lng: 31.480696,   phone: null },
  { id: 1409, name: "The Mechanics Shop",                  area: { ar: "القاهرة الجديدة",          en: "New Cairo" },                      rating: 4.5, reviews: 0,  category: "mechanical",     subcategory: "engine",          tags: { ar: ["ميكانيكا عامة", "صيانة", "إصلاح"],                             en: ["General mechanical", "Maintenance", "Repair"] },                    lat: 29.972171,  lng: 31.481292,   phone: null },
  { id: 1411, name: "ROSSO Auto Service",                  area: { ar: "القاهرة الجديدة",          en: "New Cairo" },                      rating: 4.6, reviews: 0,  category: "mechanical",     subcategory: "engine",          tags: { ar: ["صيانة عامة", "ميكانيكا", "خدمة سيارات"],                       en: ["General service", "Mechanical", "Car service"] },                   lat: 29.971571,  lng: 31.485338,   phone: null },
  { id: 1412, name: "Al Selmy Jeep Service",               area: { ar: "القاهرة الجديدة",          en: "New Cairo" },                      rating: 4.6, reviews: 0,  category: "mechanical",     subcategory: "engine",          tags: { ar: ["صيانة جيب", "خدمة معتمدة", "4x4"],                             en: ["Jeep service", "4x4 specialist", "Mechanical"] },                   lat: 29.971140,  lng: 31.484074,   phone: null },
  { id: 1413, name: "Auto-Shift Egypt",                    area: { ar: "القاهرة الجديدة",          en: "New Cairo" },                      rating: 4.5, reviews: 0,  category: "mechanical",     subcategory: "transmission",    tags: { ar: ["إصلاح جيربوكس", "ناقل حركة", "صيانة"],                        en: ["Gearbox repair", "Transmission", "Maintenance"] },                  lat: 29.972321,  lng: 31.486031,   phone: null },
  { id: 1414, name: "Macchin Plus",                        area: { ar: "القاهرة الجديدة",          en: "New Cairo" },                      rating: 4.5, reviews: 0,  category: "mechanical",     subcategory: "engine",          tags: { ar: ["ميكانيكا", "صيانة سيارات", "إصلاح"],                          en: ["Mechanical", "Car maintenance", "Repair"] },                        lat: 29.972847,  lng: 31.485737,   phone: null },
  { id: 1416, name: "Opel Garage Service Center",          area: { ar: "القاهرة الجديدة",          en: "New Cairo" },                      rating: 4.5, reviews: 0,  category: "mechanical",     subcategory: "engine",          tags: { ar: ["صيانة أوبل", "خدمة معتمدة", "قطع غيار"],                      en: ["Opel service", "Authorized service", "Spare parts"] },              lat: 29.968580,  lng: 31.479303,   phone: null },
  { id: 1420, name: "Fix Automotive Service Center",       area: { ar: "القاهرة الجديدة",          en: "New Cairo" },                      rating: 4.6, reviews: 0,  category: "mechanical",     subcategory: "engine",          tags: { ar: ["صيانة عامة", "ميكانيكا", "خدمة سيارات"],                       en: ["General service", "Mechanical", "Car service"] },                   lat: 30.050595,  lng: 31.320012,   phone: null },
  { id: 1421, name: "Khaled Mechanic",                     area: { ar: "القاهرة الجديدة",          en: "New Cairo" },                      rating: 4.4, reviews: 0,  category: "mechanical",     subcategory: "engine",          tags: { ar: ["ميكانيكا", "صيانة", "إصلاح"],                                  en: ["Mechanical", "Maintenance", "Repair"] },                            lat: 30.039062,  lng: 31.339981,   phone: null },
  { id: 1427, name: "360 Car Center",                      area: { ar: "القاهرة الجديدة",          en: "New Cairo" },                      rating: 4.6, reviews: 0,  category: "mechanical",     subcategory: "engine",          tags: { ar: ["صيانة شاملة", "تفصيل", "ميكانيكا"],                            en: ["Full service", "Detailing", "Mechanical"] },                        lat: 30.046118,  lng: 31.325042,   phone: null },

  // ── MOKATTAM — MECHANICAL ─────────────────────────────────────────────────
  { id: 1417, name: "Ibrahim Mechanic",                    area: { ar: "المقطم",                   en: "Mokattam" },                       rating: 4.4, reviews: 0,  category: "mechanical",     subcategory: "engine",          tags: { ar: ["ميكانيكا عامة", "صيانة", "إصلاح"],                             en: ["General mechanical", "Maintenance", "Repair"] },                    lat: 30.100259,  lng: 31.299204,   phone: null },
  { id: 1418, name: "Tamer Honda — ورشة ميكانيكي",       area: { ar: "المقطم",                   en: "Mokattam" },                       rating: 4.6, reviews: 0,  category: "mechanical",     subcategory: "engine",          tags: { ar: ["صيانة هوندا", "ميكانيكا هوندا", "قطع غيار هوندا"],             en: ["Honda service", "Honda mechanic", "Honda parts"] },                 lat: 30.101980,  lng: 31.296722,   phone: null },
  { id: 1419, name: "حافظ هوندا",                         area: { ar: "المقطم",                   en: "Mokattam" },                       rating: 4.5, reviews: 0,  category: "mechanical",     subcategory: "engine",          tags: { ar: ["صيانة هوندا", "ميكانيكا هوندا", "متخصص هوندا"],                en: ["Honda service", "Honda specialist", "Honda repair"] },              lat: 30.102333,  lng: 31.296152,   phone: null },

  // ── NEW CAIRO — DIAGNOSTICS ────────────────────────────────────────────────
  { id: 1405, name: "Car Clinic Tagamo3",                  area: { ar: "التجمع الخامس",            en: "New Cairo - Tagamo3" },            rating: 4.6, reviews: 0,  category: "diagnostics",    subcategory: null,              tags: { ar: ["فحص سيارات", "تشخيص", "كشف أعطال"],                           en: ["Vehicle inspection", "Diagnostics", "Fault detection"] },           lat: 30.079523,  lng: 31.398386,   phone: null },
  { id: 1415, name: "ESOTICA AUTO",                        area: { ar: "القاهرة الجديدة",          en: "New Cairo" },                      rating: 4.7, reviews: 0,  category: "diagnostics",    subcategory: null,              tags: { ar: ["دياجنوستيك", "تشخيص", "فحص كمبيوتر", "ميكانيكا"],             en: ["Diagnostics", "Computer scan", "Mechanical", "Performance"] },      lat: 29.974219,  lng: 31.483003,   phone: null },

  // ── NEW CAIRO — PERFORMANCE ────────────────────────────────────────────────
  { id: 1410, name: "Real Performance Garage",             area: { ar: "القاهرة الجديدة",          en: "New Cairo" },                      rating: 4.8, reviews: 0,  category: "performance",    subcategory: "tuning",          tags: { ar: ["تيونينج", "بيرفورمانس", "تعديلات سيارات"],                    en: ["Tuning", "Performance", "Car modifications"] },                     lat: 29.970706,  lng: 31.485138,   phone: null },
  { id: 1422, name: "Gemy Mechanic and Tuning - RevLimit", area: { ar: "القاهرة الجديدة",          en: "New Cairo" },                      rating: 4.8, reviews: 0,  category: "performance",    subcategory: "tuning",          tags: { ar: ["تيونينج", "بيرفورمانس", "ميكانيكا رياضية", "ECU"],            en: ["Tuning", "Performance", "Sport mechanical", "ECU"] },               lat: 30.043643,  lng: 31.376234,   phone: null },

  // ── NEW CAIRO — WRAPPING ───────────────────────────────────────────────────
  { id: 1406, name: "Carprogini",                          area: { ar: "القاهرة الجديدة",          en: "New Cairo" },                      rating: 4.6, reviews: 0,  category: "paint_wrap",     subcategory: "car_wrap",        tags: { ar: ["تغليف سيارات", "تغليف فينيل", "تغليف كروم"],                   en: ["Car wrapping", "Vinyl wrap", "Chrome wrap"] },                      lat: 29.974301,  lng: 31.480827,   phone: null },

  // ── NEW CAIRO — INTERIOR & ACCESSORIES ───────────────────────────────────
  { id: 1423, name: "Car Accessories Shop - New Cairo",    area: { ar: "القاهرة الجديدة",          en: "New Cairo" },                      rating: 4.5, reviews: 0,  category: "interior",       subcategory: "sound_system",    tags: { ar: ["إكسسوارات سيارات", "شاشات", "سبيكرات", "حساسات ركن", "LED"], en: ["Car accessories", "Screens", "Speakers", "Parking sensors", "LED"] }, lat: 30.050613,  lng: 31.345131,   phone: null },
  { id: 1425, name: "Jeans Car",                           area: { ar: "القاهرة الجديدة",          en: "New Cairo" },                      rating: 4.6, reviews: 0,  category: "interior",       subcategory: "interior_acc",    tags: { ar: ["تغيير جلد مقاعد", "تشطيب داخلي", "خياطة جلد"],                en: ["Leather seats", "Interior upholstery", "Leather stitching"] },      lat: 30.054116,  lng: 31.328257,   phone: null },
  { id: 1428, name: "Almasa Car Accessories",              area: { ar: "القاهرة الجديدة",          en: "New Cairo" },                      rating: 4.7, reviews: 0,  category: "interior",       subcategory: "interior_acc",    tags: { ar: ["إكسسوارات سيارات", "كاربون فايبر", "إضاءة أمبيانس", "سبويلر"],en: ["Car accessories", "Carbon fiber", "Ambient lights", "Spoilers"] },  lat: 30.037921,  lng: 31.343468,   phone: null },

  // ── NEW CAIRO — CAR WASH & DETAILING ─────────────────────────────────────
  { id: 1424, name: "X Car Care",                          area: { ar: "القاهرة الجديدة",          en: "New Cairo" },                      rating: 4.7, reviews: 0,  category: "car_wash",       subcategory: "full_detail",     tags: { ar: ["تفصيل سيارات", "تلميع", "غسيل احترافي"],                       en: ["Car detailing", "Polishing", "Professional wash"] },                lat: 30.057304,  lng: 31.334004,   phone: null },
  { id: 1426, name: "Friend Car Care and Car Protection",  area: { ar: "القاهرة الجديدة",          en: "New Cairo" },                      rating: 4.6, reviews: 0,  category: "car_wash",       subcategory: "full_detail",     tags: { ar: ["غسيل سيارات", "حماية طلاء", "تلميع"],                          en: ["Car wash", "Paint protection", "Polishing"] },                      lat: 30.059135,  lng: 31.358145,   phone: null },
  { id: 1429, name: "Barakat Car Wash",                    area: { ar: "القاهرة الجديدة",          en: "New Cairo" },                      rating: 4.5, reviews: 0,  category: "car_wash",       subcategory: "foam_wash",       tags: { ar: ["غسيل سيارات", "غسيل فوم", "تنظيف خارجي"],                     en: ["Car wash", "Foam wash", "Exterior cleaning"] },                     lat: 30.044397,  lng: 31.496115,   phone: null },

  // ── NEWLY ADDED WORKSHOPS ─────────────────────────────────────────────────
  { id: 1501, name: "القبطان لكماليات السيارات", area: { ar: "القاهرة", en: "Cairo" }, rating: 0, reviews: 0, category: "interior", subcategory: "interior_acc", tags: { ar: ["كماليات سيارات", "إكسسوارات داخلية", "تنجيد مقاعد"], en: ["Car accessories", "Interior accessories", "Seat upholstery"] }, lat: 30.095025, lng: 31.322752, phone: "01061190006" },
  { id: 1502, name: "الحاج محمود لكماليات السيارات", area: { ar: "القاهرة", en: "Cairo" }, rating: 0, reviews: 0, category: "interior", subcategory: "interior_acc", tags: { ar: ["كماليات سيارات", "إكسسوارات داخلية", "تنجيد مقاعد", "تظليل زجاج"], en: ["Car accessories", "Interior accessories", "Seat upholstery", "Window tint"] }, lat: 30.0717149, lng: 31.2714856, phone: "01063006378" },
  { id: 1503, name: "الحاج محمد كهرباء السيارات", area: { ar: "القاهرة", en: "Cairo" }, rating: 0, reviews: 0, category: "auto_electric", subcategory: "wiring", tags: { ar: ["كهرباء السيارات", "أسلاك", "صيانه كهرباء"], en: ["Car electronics", "Wiring", "Electrical repair"] }, lat: 30.068579, lng: 31.268986, phone: null },
  { id: 1504, name: "زجاج سيارات الهاشم | جريش | العبور", area: { ar: "العبور", en: "Obour" }, rating: 0, reviews: 0, category: "glass_repair", subcategory: "windscreen", tags: { ar: ["زجاج سيارات", "تغيير زجاج", "إصلاح شروخ"], en: ["Auto glass", "Glass replacement", "Crack repair"] }, lat: 30.1941874, lng: 31.448484, phone: "01222258858" },
  { id: 1505, name: "دكتور جريش العبور زجاج سيارات Dr Greiche Automotive Glass", area: { ar: "العبور", en: "Obour" }, rating: 0, reviews: 0, category: "glass_repair", subcategory: "windscreen", tags: { ar: ["زجاج سيارات", "تغيير زجاج", "إصلاح شروخ"], en: ["Automotive glass", "Glass replacement", "Crack repair"] }, lat: 30.1957126, lng: 31.4532213, phone: "01012000456" },
  { id: 1506, name: "أشرفكو - Ashrafco فرع الرحاب", area: { ar: "الرحاب", en: "Rehab" }, rating: 0, reviews: 0, category: "tires", subcategory: "tyre_fitting", tags: { ar: ["إطارات", "جنوط", "تركيب إطارات"], en: ["Tyres", "Rims", "Tyre fitting"] }, lat: 30.0704198, lng: 31.5200887, phone: "0233312723" },
  { id: 1507, name: "Jeep City - El Tantawy", area: { ar: "الرحاب", en: "Rehab" }, rating: 0, reviews: 0, category: "mechanical", subcategory: "engine", tags: { ar: ["إصلاح سيارات", "صيانة ميكانيكا", "خدمة سيارات"], en: ["Mechanic repair", "Mechanical service", "Car maintenance"] }, lat: 30.0703675, lng: 31.5199779, phone: "01100045555" },
  { id: 1508, name: "ALSHARQ", area: { ar: "الرحاب", en: "Rehab" }, rating: 0, reviews: 0, category: "mechanical", subcategory: "engine", tags: { ar: ["إصلاح سيارات", "صيانة دورية", "ميكانيكا"], en: ["Car repair", "Maintenance", "Mechanical service"] }, lat: 30.0702569, lng: 31.5199627, phone: "01286526571" },
  { id: 1509, name: "Auto Master", area: { ar: "الرحاب", en: "Rehab" }, rating: 0, reviews: 0, category: "car_wash", subcategory: "hand_wash", tags: { ar: ["غسيل سيارات", "تنظيف خارجي"], en: ["Car wash", "Exterior cleaning"] }, lat: 30.0702293, lng: 31.5199467, phone: null },
  { id: 1510, name: "Auto Spa Club", area: { ar: "الرحاب", en: "Rehab" }, rating: 0, reviews: 0, category: "car_wash", subcategory: "full_detail", tags: { ar: ["تفصيل وتلميع", "غسيل سيارات", "تنظيف داخلي"], en: ["Car detailing", "Polishing", "Interior cleaning"] }, lat: 30.0699789, lng: 31.5198423, phone: "01030001085" },
  { id: 1511, name: "دكتور جريش", area: { ar: "الرحاب", en: "Rehab" }, rating: 0, reviews: 0, category: "glass_repair", subcategory: "windscreen", tags: { ar: ["زجاج سيارات", "تغيير زجاج", "إصلاح شروخ"], en: ["Automotive glass", "Glass replacement", "Crack repair"] }, lat: 30.0699323, lng: 31.5198187, phone: "01070070200" },
  { id: 1512, name: "German Service Center (G.S.C) - Mercedes Repair", area: { ar: "الرحاب", en: "Rehab" }, rating: 0, reviews: 0, category: "mechanical", subcategory: "engine", tags: { ar: ["مركز صيانة ألماني", "صيانة مرسيدس", "خدمة سيارات"], en: ["German service center", "Mercedes repair", "Car service"] }, lat: 30.0700044, lng: 31.5195613, phone: "01099966671" },
  { id: 1513, name: "Porsche Exotics Service", area: { ar: "الرحاب", en: "Rehab" }, rating: 0, reviews: 0, category: "mechanical", subcategory: "engine", tags: { ar: ["خدمة سيارات بورشه", "خدمات سفر", "سائق خاص"], en: ["Porsche service", "Chauffeur service", "Premium car service"] }, lat: 30.0699473, lng: 31.5196178, phone: "01223746666" },
  { id: 1514, name: "Gearbox Automatic Service Egypt", area: { ar: "الرحاب", en: "Rehab" }, rating: 0, reviews: 0, category: "mechanical", subcategory: "transmission", tags: { ar: ["جير أوتوماتيك", "صيانة ناقل الحركة", "فحص جير"], en: ["Automatic gearbox", "Transmission repair", "Gearbox diagnostics"] }, lat: 30.0700509, lng: 31.519558, phone: "01015332565" },
  { id: 1515, name: "1 هانكوك لخدمات الإطارات - غطاطي الرحاب - Ghataty", area: { ar: "الرحاب", en: "Rehab" }, rating: 0, reviews: 0, category: "tires", subcategory: "tyre_fitting", tags: { ar: ["هانكوك", "إطارات", "تركيب وموازنة"], en: ["Hankook", "Tyres", "Fitting and balancing"] }, lat: 30.07027, lng: 31.51975, phone: "01007116006" },
  { id: 1516, name: "تويوتا الرحاب", area: { ar: "الرحاب", en: "Rehab" }, rating: 0, reviews: 0, category: "mechanical", subcategory: "engine", tags: { ar: ["صيانة تويوتا", "قطع غيار", "خدمة سيارات"], en: ["Toyota service", "Spare parts", "Car maintenance"] }, lat: 30.0697571, lng: 31.5193899, phone: "01150012289" },
  { id: 1517, name: "BMW Station - BMW Repair Shop", area: { ar: "الرحاب", en: "Rehab" }, rating: 0, reviews: 0, category: "mechanical", subcategory: "engine", tags: { ar: ["صيانة BMW", "إصلاح سيارات", "ميكانيكا"], en: ["BMW repair", "Auto repair", "Mechanical service"] }, lat: 30.0695115, lng: 31.5192809, phone: "01004995000" },
  { id: 1518, name: "بريدجستون - محل أيمن فاروق للإطارات والبطاريات", area: { ar: "القاهرة الجديدة", en: "New Cairo" }, rating: 0, reviews: 0, category: "tires", subcategory: "tyre_fitting", tags: { ar: ["بريدجستون", "إطارات", "بطاريات", "تركيب وموازنة"], en: ["Bridgestone", "Tyres", "Batteries", "Fitting and balancing"] }, lat: 30.0378367, lng: 31.3399836, phone: "01225474401" },
  { id: 1519, name: "ميشلان لخدمات الإطارات - غطاطي الرحاب 2 - Ghataty - Michelin Tyres & Services", area: { ar: "الرحاب ٢", en: "Rehab 2" }, rating: 0, reviews: 0, category: "tires", subcategory: "tyre_fitting", tags: { ar: ["ميشلان", "إطارات", "خدمات الإطارات"], en: ["Michelin", "Tyres", "Tyre services"] }, lat: 30.07683, lng: 31.50326, phone: "01066045591" },

  // ── PERFORMANCE, EXHAUST & SERVICE CENTRES ────────────────────────────────
  { id: 1601, name: "SENS Performance", area: { ar: "القاهرة الجديدة", en: "New Cairo" }, rating: 0, reviews: 0, category: "performance", subcategory: "exhaust", tags: { ar: ["بيرفورمانس", "شكمان", "تعديلات سيارات"], en: ["Performance", "Exhaust", "Car modifications"] }, lat: 29.9686237, lng: 31.4834551, phone: null },
  { id: 1602, name: "FT-Performance", area: { ar: "القاهرة الجديدة", en: "New Cairo" }, rating: 0, reviews: 0, category: "performance", subcategory: "exhaust", tags: { ar: ["بيرفورمانس", "شكمان", "تعديل سيارات"], en: ["Performance", "Exhaust", "Car tuning"] }, lat: 29.9710199, lng: 31.4887168, phone: "01226397777" },
  { id: 1603, name: "Nageeb Salem Service Center", area: { ar: "القاهرة الجديدة", en: "New Cairo" }, rating: 0, reviews: 0, category: "mechanical", subcategory: "engine", tags: { ar: ["مركز خدمة", "صيانة عامة", "إصلاح سيارات"], en: ["Service center", "General maintenance", "Car repair"] }, lat: 29.9597715, lng: 31.4922249, phone: "01061442052" },
  { id: 1604, name: "Exotic Car Services (EXOTIC CS) MH", area: { ar: "القاهرة الجديدة", en: "New Cairo" }, rating: 0, reviews: 0, category: "mechanical", subcategory: "engine", tags: { ar: ["إصلاح سيارات", "خدمة سيارات", "صيانة"], en: ["Car repair", "Car service", "Maintenance"] }, lat: 30.0174346, lng: 31.4641917, phone: "01282727927" },
  { id: 1605, name: "Adoda Exhausts", area: { ar: "القاهرة الجديدة", en: "New Cairo" }, rating: 0, reviews: 0, category: "performance", subcategory: "exhaust", tags: { ar: ["شكمان", "عادم", "لحام عادم"], en: ["Exhaust", "Muffler", "Exhaust welding"] }, lat: 30.039621, lng: 31.348634, phone: "01129273087" },
  { id: 1606, name: "Race Tech", area: { ar: "القاهرة الجديدة", en: "New Cairo" }, rating: 0, reviews: 0, category: "mechanical", subcategory: "engine", tags: { ar: ["إصلاح سيارات", "صيانة عامة", "ميكانيكا"], en: ["Auto repair", "General maintenance", "Mechanical service"] }, lat: 30.039621, lng: 31.348634, phone: "01500047888" },
  { id: 1607, name: "Wheel Pro", area: { ar: "القاهرة الجديدة", en: "New Cairo" }, rating: 0, reviews: 0, category: "performance", subcategory: "tuning", tags: { ar: ["بيرفورمانس", "إصلاح سيارات", "تيونينج"], en: ["Performance", "Auto repair", "Tuning"] }, lat: 30.0518378, lng: 31.3477373, phone: "01090004155" },
  { id: 1608, name: "Tune It Up", area: { ar: "القاهرة", en: "Cairo" }, rating: 0, reviews: 0, category: "performance", subcategory: "tuning", tags: { ar: ["بيرفورمانس", "تيونينج", "فلتر هواء رياضي"], en: ["Performance", "Tuning", "Cold air intake"] }, lat: 30.1413615, lng: 31.3867696, phone: "01011767376" },
  { id: 1609, name: "BMW Center Kattameya", area: { ar: "القطامية", en: "Kattameya" }, rating: 0, reviews: 0, category: "mechanical", subcategory: "engine", tags: { ar: ["مركز صيانة BMW", "خدمة سيارات", "قطع غيار"], en: ["BMW service center", "Car maintenance", "Spare parts"] }, lat: 29.9811486, lng: 31.3380692, phone: "0221223429" },
  { id: 1610, name: "زوزا لقطع غيار السيارات - ZoZa Spare Parts", area: { ar: "القاهرة", en: "Cairo" }, rating: 0, reviews: 0, category: "exterior", subcategory: "exterior_acc", tags: { ar: ["قطع غيار", "إكسسوارات خارجية", "إكسسوارات سيارات"], en: ["Spare parts", "Exterior accessories", "Car accessories"] }, lat: 30.1517725, lng: 31.3994311, phone: "01000022218" },
  { id: 1611, name: "Honda Egypt - Cairo Festival City", area: { ar: "القاهرة الجديدة", en: "New Cairo" }, rating: 0, reviews: 0, category: "mechanical", subcategory: "engine", tags: { ar: ["مركز صيانة هوندا", "خدمة معتمدة", "صيانة دورية"], en: ["Honda service center", "Authorized service", "Scheduled maintenance"] }, lat: 30.0303563, lng: 31.4046853, phone: "0226188500" },
];// ─── Derived exports used by home page ────────────────────────────────────────
export const FEATURED_SHOPS = SHOPS.filter(s => s.rating >= 4.7).slice(0, 6);